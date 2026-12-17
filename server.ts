import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import zlib from 'node:zlib';
import express, { Request, Response, NextFunction } from 'express';
import contactHandler from './api/contact.js';
import chatHandler from './api/chat.js';
import { createAffiliateRouter } from './server/router.js';

const THEME_SCRIPT_HASH = 'sha256-z4gV2Sr3/wH1pcHIM37iNkbZVFKNvlkPyHiPE8No5VE=';

const COMPRESSIBLE_EXTS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const compressedCache = new Map<string, { br: Buffer; gz: Buffer; contentType: string }>();

function sendCompressedFile(req: Request, res: Response, filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = COMPRESSIBLE_EXTS[ext];
  if (!contentType || !fs.existsSync(filePath)) return false;

  const stat = fs.statSync(filePath);
  if (!stat.isFile()) return false;

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const supportsBr = /\bbr\b/i.test(acceptEncoding);
  const supportsGzip = /\bgzip\b/i.test(acceptEncoding);
  if (!supportsBr && !supportsGzip) return false;

  const cacheKey = `${filePath}:${stat.mtimeMs}`;
  let entry = compressedCache.get(cacheKey);
  if (!entry) {
    const raw = fs.readFileSync(filePath);
    entry = {
      br: zlib.brotliCompressSync(raw, {
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
      }),
      gz: zlib.gzipSync(raw, { level: 6 }),
      contentType,
    };
    compressedCache.set(cacheKey, entry);
  }

  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Vary', 'Accept-Encoding');
  if (filePath.includes(`${path.sep}assets${path.sep}`)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (ext === '.html') {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  }

  if (supportsBr) {
    res.setHeader('Content-Encoding', 'br');
    res.end(entry.br);
  } else {
    res.setHeader('Content-Encoding', 'gzip');
    res.end(entry.gz);
  }
  return true;
}

function securityHeadersMiddleware(isProd: boolean) {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), interest-cohort=()'
    );

    if (isProd) {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=63072000; includeSubDomains; preload'
      );
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader(
        'Content-Security-Policy',
        `default-src 'self'; script-src 'self' '${THEME_SCRIPT_HASH}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.supabase.co https://api.resend.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`
      );
    }

    next();
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware(isProd));

  // Existing contact endpoint
  app.post('/api/contact', express.json({ limit: '256kb' }), async (req, res) => {
    await contactHandler(
      { method: req.method, body: req.body },
      {
        setHeader: (name, value) => res.setHeader(name, value),
        status: (code) => ({
          json: (payload) => res.status(code).json(payload),
        }),
      }
    );
  });

  // FAQ & visitor conversion chatbot endpoint
  app.post('/api/chat', express.json({ limit: '128kb' }), async (req, res) => {
    await chatHandler(
      { method: req.method, body: req.body },
      {
        setHeader: (name, value) => res.setHeader(name, value),
        status: (code) => ({
          json: (payload) => res.status(code).json(payload),
        }),
      }
    );
  });

  // Affiliate & CO 418a commission endpoints
  app.use('/api/affiliate', createAffiliateRouter());

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');

    // Serve pre-compressed Brotli / Gzip responses for text assets & prerendered routes
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const cleanPath = req.path === '/' ? '/index.html' : req.path;
      const directFile = path.resolve(distDir, cleanPath.replace(/^\/+/, ''));
      if (directFile.startsWith(distDir) && sendCompressedFile(req, res, directFile)) {
        return;
      }
      const prerenderedIndex = path.resolve(
        distDir,
        req.path.replace(/^\/+/, ''),
        'index.html'
      );
      if (
        prerenderedIndex.startsWith(distDir) &&
        sendCompressedFile(req, res, prerenderedIndex)
      ) {
        return;
      }
      next();
    });

    app.use(
      express.static(distDir, {
        maxAge: '1y',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          }
        },
      })
    );

    app.get('/{*splat}', (req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (sendCompressedFile(req, res, indexPath)) return;
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kreativalab server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});

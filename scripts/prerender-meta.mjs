import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SITEMAP_PATH = path.join(ROOT_DIR, 'public/sitemap.xml');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractItalianRoutes(sitemapXml) {
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].trim()
  );
  const routes = new Set();

  for (const loc of locs) {
    try {
      const url = new URL(loc);
      const langParam = url.searchParams.get('lang');
      if (langParam && langParam !== 'it') continue;
      const pathname =
        url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '');
      routes.add(pathname);
    } catch {
      // Skip malformed URLs
    }
  }

  return [...routes];
}

const MAIN_NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/prodotti', label: 'Prodotti SaaS' },
  { href: '/lavori', label: 'Lavori e Casi Studio' },
  { href: '/servizi', label: 'Servizi Web, SEO e AI' },
  { href: '/chi-siamo', label: 'Chi siamo' },
  { href: '/contatti', label: 'Contatti' },
  { href: '/editorial-policy', label: 'Policy Editoriale' },
];

function buildStaticRootHtml(seo, localPage) {
  const heading = localPage
    ? localPage.h1
    : seo.title.split('|')[0].split('—')[0].trim() || seo.title;

  const navLinksHtml = MAIN_NAV_LINKS.map(
    (link) =>
      `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`
  ).join('');

  if (localPage) {
    const sectionsHtml = (localPage.sections || [])
      .map((sec) => {
        const paragraphsHtml = (sec.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('');
        return `<section><h2>${escapeHtml(sec.h2)}</h2>${paragraphsHtml}</section>`;
      })
      .join('');

    const faqsHtml =
      localPage.faqs && localPage.faqs.length > 0
        ? `<section><h2>Domande frequenti</h2>${localPage.faqs
            .map(
              (faq) =>
                `<article><h3>${escapeHtml(faq.q)}</h3><p>${escapeHtml(faq.a)}</p></article>`
            )
            .join('')}</section>`
        : '';

    return `<main><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(seo.description)}</p><p>${escapeHtml(localPage.intro)}</p>${sectionsHtml}${faqsHtml}<nav aria-label="Pagine principali"><ul>${navLinksHtml}</ul></nav></main>`;
  }

  return `<main><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(seo.description)}</p><nav aria-label="Pagine principali"><ul>${navLinksHtml}</ul></nav></main>`;
}

function applySeoToHtml(templateHtml, seo, localPage) {
  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeCanonical = escapeHtml(seo.canonicalUrl);
  const safeRobots = escapeHtml(seo.robots || 'index, follow');

  let html = templateHtml;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${safeTitle}</title>`
  );

  html = html.replace(
    /<meta\s+name=["']description["'][\s\S]*?\/?>/i,
    () => `<meta name="description" content="${safeDesc}" />`
  );

  html = html.replace(
    /<meta\s+name=["']robots["'][\s\S]*?\/?>/i,
    () => `<meta name="robots" content="${safeRobots}" />`
  );

  html = html.replace(
    /<link\s+rel=["']canonical["'][\s\S]*?\/?>/i,
    () => `<link rel="canonical" href="${safeCanonical}" />`
  );

  html = html.replace(
    /<meta\s+property=["']og:title["'][\s\S]*?\/?>/i,
    () => `<meta property="og:title" content="${safeTitle}" />`
  );

  html = html.replace(
    /<meta\s+property=["']og:description["'][\s\S]*?\/?>/i,
    () => `<meta property="og:description" content="${safeDesc}" />`
  );

  html = html.replace(
    /<meta\s+property=["']og:url["'][\s\S]*?\/?>/i,
    () => `<meta property="og:url" content="${safeCanonical}" />`
  );

  html = html.replace(
    /<meta\s+name=["']twitter:title["'][\s\S]*?\/?>/i,
    () => `<meta name="twitter:title" content="${safeTitle}" />`
  );

  html = html.replace(
    /<meta\s+name=["']twitter:description["'][\s\S]*?\/?>/i,
    () => `<meta name="twitter:description" content="${safeDesc}" />`
  );

  if (Array.isArray(seo.hreflangs) && seo.hreflangs.length > 0) {
    const hreflangTags = seo.hreflangs
      .map(
        (h) =>
          `<link rel="alternate" hreflang="${escapeHtml(h.hreflang)}" href="${escapeHtml(h.href)}" data-seo-managed="true" />`
      )
      .join('\n    ');
    html = html.replace(
      /(?:\s*<link\s+rel=["']alternate["'][^>]*data-seo-managed=["']true["'][^>]*\/?>)+/i,
      () => `\n    ${hreflangTags}`
    );
  }

  if (seo.jsonLd) {
    const safeJsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
    html = html.replace(
      /<script\s+id=["']kreativalab-jsonld["'][\s\S]*?<\/script>/i,
      () => `<script id="kreativalab-jsonld" type="application/ld+json">${safeJsonLd}</script>`
    );
  }

  const staticRootHtml = buildStaticRootHtml(seo, localPage);
  html = html.replace(
    /<div\s+id=["']root["']\s*>[\s\S]*?<\/div>/i,
    () => `<div id="root">${staticRootHtml}</div>`
  );

  return html;
}

async function run() {
  const unregister = register();
  try {
    const indexHtmlPath = path.join(DIST_DIR, 'index.html');
    if (!fs.existsSync(indexHtmlPath)) {
      throw new Error(`Missing build output: ${indexHtmlPath}`);
    }
    if (!fs.existsSync(SITEMAP_PATH)) {
      throw new Error(`Missing sitemap: ${SITEMAP_PATH}`);
    }

    const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf8');
    const routes = extractItalianRoutes(sitemapXml);

    const { resolveSeoMetadata } = await import('../src/utils/seo.ts');
    const { LOCAL_PAGES } = await import('../src/data/localPages.ts');

    let count = 0;
    for (const routePath of routes) {
      const seo = resolveSeoMetadata({
        path: routePath,
        lang: 'it',
        city: 'lugano',
      });
      const localPage = LOCAL_PAGES.find(
        (p) => routePath === `/servizi/${p.slug}` || routePath === `/${p.slug}`
      );
      const renderedHtml = applySeoToHtml(templateHtml, seo, localPage);

      const targetPath =
        routePath === '/'
          ? indexHtmlPath
          : path.join(DIST_DIR, routePath.replace(/^\/+/, ''), 'index.html');

      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.writeFileSync(targetPath, renderedHtml, 'utf8');
      count += 1;
    }

    console.log(`Prerendered SEO meta tags for ${count} IT routes in dist/.`);
  } finally {
    unregister();
  }
}

run().catch((err) => {
  console.error('prerender-meta failed:', err);
  process.exit(1);
});

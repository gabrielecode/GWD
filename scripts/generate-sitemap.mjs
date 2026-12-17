import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SITE_URL = (process.env.VITE_SITE_URL || 'https://www.kreativalab.ch').replace(/\/$/, '');
const LANGS = ['it', 'de', 'fr', 'en'];
const FALLBACK_LASTMOD = '2026-12-17';

const lastModCache = new Map();
function getGitLastMod(relFile) {
  if (lastModCache.has(relFile)) return lastModCache.get(relFile);
  let date = FALLBACK_LASTMOD;
  try {
    const out = execSync(`git log -1 --format=%cs -- ${relFile}`, {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) {
      date = out;
    }
  } catch {
    date = FALLBACK_LASTMOD;
  }
  lastModCache.set(relFile, date);
  return date;
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildLangUrl(routePath, lang) {
  const normalized = routePath === '/' ? '/' : routePath.replace(/\/$/, '');
  if (lang === 'it') return `${SITE_URL}${normalized}`;
  return `${SITE_URL}${normalized}?lang=${lang}`;
}

function extractProjects() {
  const source = fs.readFileSync(path.join(ROOT_DIR, 'src/data/projects.ts'), 'utf8');
  const matches = [...source.matchAll(/slug:\s*'([^']+)'[\s\S]{1,120}?engine:\s*'(saas|agency)'/g)];
  return matches.map((m) => ({ slug: m[1], engine: m[2] }));
}

function extractServicesAndCities() {
  const source = fs.readFileSync(path.join(ROOT_DIR, 'src/data/services.ts'), 'utf8');
  const servicesSection = source.split('export const TICINO_CITIES')[0] || '';
  const citiesSection = source.split('export const TICINO_CITIES')[1] || '';

  const serviceSlugs = [...servicesSection.matchAll(/^\s*slug:\s*'([^']+)'/gm)].map((m) => m[1]);
  const citySlugs = [...citiesSection.matchAll(/^\s*slug:\s*'([^']+)'/gm)].map((m) => m[1]);

  return { serviceSlugs, citySlugs };
}

function extractLocalPages() {
  try {
    const source = fs.readFileSync(path.join(ROOT_DIR, 'src/data/localPages.ts'), 'utf8');
    const matches = [...source.matchAll(/^\s*slug:\s*['"]([^'"]+)['"]/gm)];
    return matches.map((m) => m[1]);
  } catch {
    return [];
  }
}

function generateSitemap() {
  const projects = extractProjects();
  const { serviceSlugs, citySlugs } = extractServicesAndCities();
  const localPageSlugs = extractLocalPages();

  const routes = [
    { path: '/', changefreq: 'weekly', priority: '1.0', sourceFile: 'src/data/translations.ts' },
    { path: '/prodotti', changefreq: 'weekly', priority: '0.9', sourceFile: 'src/data/projects.ts' },
    ...projects
      .filter((p) => p.engine === 'saas')
      .map((p) => ({
        path: `/prodotti/${p.slug}`,
        changefreq: 'monthly',
        priority: '0.8',
        sourceFile: 'src/data/projects.ts',
      })),
    { path: '/lavori', changefreq: 'weekly', priority: '0.9', sourceFile: 'src/data/projects.ts' },
    ...projects
      .filter((p) => p.engine === 'agency')
      .map((p) => ({
        path: `/lavori/${p.slug}`,
        changefreq: 'monthly',
        priority: '0.8',
        sourceFile: 'src/data/projects.ts',
      })),
    { path: '/servizi', changefreq: 'weekly', priority: '0.9', sourceFile: 'src/data/services.ts' },
    ...serviceSlugs.map((slug) => ({
      path: `/servizi/${slug}`,
      changefreq: 'monthly',
      priority: '0.85',
      sourceFile: 'src/data/services.ts',
    })),
    ...citySlugs.map((slug) => ({
      path: `/servizi/${slug}`,
      changefreq: 'monthly',
      priority: '0.85',
      sourceFile: 'src/data/services.ts',
    })),
    ...localPageSlugs.map((slug) => ({
      path: `/servizi/${slug}`,
      changefreq: 'monthly',
      priority: '0.85',
      onlyIt: true,
      sourceFile: 'src/data/localPages.ts',
    })),
    { path: '/chi-siamo', changefreq: 'monthly', priority: '0.7', sourceFile: 'src/data/translations.ts' },
    { path: '/editorial-policy', changefreq: 'monthly', priority: '0.6', sourceFile: 'src/data/translations.ts' },
    { path: '/contatti', changefreq: 'monthly', priority: '0.8', sourceFile: 'src/data/translations.ts' },
  ];

  const urlBlocks = routes.flatMap((route) => {
    const langsToUse = route.onlyIt ? ['it'] : LANGS;
    const lastmod = getGitLastMod(route.sourceFile);
    return langsToUse.map((currentLang) => {
      const loc = escapeXml(buildLangUrl(route.path, currentLang));
      const alternates = route.onlyIt
        ? `    <xhtml:link rel="alternate" hreflang="it" href="${loc}" />`
        : [
            `    <xhtml:link rel="alternate" hreflang="${currentLang}" href="${loc}" />`,
            ...LANGS.filter((lang) => lang !== currentLang).map(
              (lang) =>
                `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(
                  buildLangUrl(route.path, lang)
                )}" />`
            ),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(
              buildLangUrl(route.path, 'it')
            )}" />`,
          ].join('\n');

      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <changefreq>${route.changefreq}</changefreq>`,
        `    <priority>${currentLang === 'it' ? route.priority : (Math.max(0.2, parseFloat(route.priority) - 0.1)).toFixed(1)}</priority>`,
        alternates,
        '  </url>',
      ].join('\n');
    });
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlBlocks,
    '</urlset>',
    '',
  ].join('\n');

  const outPath = path.join(ROOT_DIR, 'public/sitemap.xml');
  fs.writeFileSync(outPath, xml, 'utf8');
  console.log(`Generated ${outPath} with ${urlBlocks.length} URLs across ${routes.length} routes (${LANGS.join(', ')}, x-default).`);
}

generateSitemap();

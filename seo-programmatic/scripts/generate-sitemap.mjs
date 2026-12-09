#!/usr/bin/env node
/**
 * Generate a hreflang-aware sitemap for the 110 programmatic pages.
 *
 * Usage:
 *   node seo-programmatic/scripts/generate-sitemap.mjs
 *   node seo-programmatic/scripts/generate-sitemap.mjs --out dist/sitemap-programmatic.xml
 *
 * Default output: seo-programmatic/sitemap-programmatic.xml
 * It never overwrites dist/sitemap.xml unless you pass that path explicitly.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const PLAN = resolve(ROOT, 'seo-master-plan.json');

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const OUT = outIdx >= 0 ? resolve(process.cwd(), args[outIdx + 1])
                       : resolve(ROOT, 'sitemap-programmatic.xml');

const plan = JSON.parse(readFileSync(PLAN, 'utf8'));
const today = new Date().toISOString().slice(0, 10);

const HUBS = [
  { loc: `${plan.brand.domain}/locations/`, priority: '0.8' },
  { loc: `${plan.brand.domain}/industries/`, priority: '0.8' },
  { loc: `${plan.brand.domain}/ar/`,        priority: '0.8' },
  { loc: `${plan.brand.domain}/courses/`,   priority: '0.8' },
];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

const urls = [];

for (const hub of HUBS) {
  urls.push(`  <url>
    <loc>${esc(hub.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${hub.priority}</priority>
  </url>`);
}

for (const p of plan.pages) {
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="${esc(p.locale)}" href="${esc(p.canonical)}"/>`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(p.canonical)}"/>`,
  ].join('\n');
  urls.push(`  <url>
    <loc>${esc(p.canonical)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
${alternates}
  </url>`);
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;

writeFileSync(OUT, xml, 'utf8');
console.log(`wrote ${OUT} (${plan.pages.length} pages + ${HUBS.length} hubs)`);
if (existsSync(resolve(ROOT, '..', 'dist'))) {
  console.log('Tip: merge into the live sitemap with --out dist/sitemap-programmatic.xml');
}
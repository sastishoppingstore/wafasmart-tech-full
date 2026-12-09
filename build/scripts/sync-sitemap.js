"use strict";

const fs = require("node:fs");
const path = require("node:path");

const dist = path.resolve(__dirname, "../../dist");
const origin = "https://wafasmart.tech";
const sitemap = path.join(dist, "sitemap.xml");
const languages = ["en", "ur"];
const attributes = tag => Object.fromEntries(
  [...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]])
);
const pages = new Map();

function pageAt(url) {
  if (pages.has(url)) return pages.get(url);
  const { pathname } = new URL(url);
  const filename = [pathname, pathname.replace(/\/?$/, "/index.html"), pathname + ".html"]
    .map(route => path.join(dist, route))
    .find(file => fs.statSync(file, { throwIfNoEntry: false })?.isFile());
  if (!filename) throw new Error("Missing sitemap page: " + url);

  const html = fs.readFileSync(filename, "utf8");
  const head = html.slice(0, html.indexOf("</head>"));
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag));
  const robots = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag));
  const page = {
    canonical: links.find(link => link.rel === "canonical")?.href,
    noindex: robots.some(meta => ["robots", "googlebot"].includes(meta.name) &&
      /\b(?:noindex|none)\b/i.test(meta.content ?? "")),
    language: attributes(html.match(/<html\b[^>]*>/i)?.[0] ?? "").lang,
    alternates: Object.fromEntries(links.filter(link => link.rel === "alternate" && link.hreflang)
      .map(link => [link.hreflang, link.href])),
  };
  pages.set(url, page);
  return page;
}

function syncSitemap() {
  const original = fs.readFileSync(sitemap, "utf8");
  const entries = [...original.matchAll(/<url>[^]*?<\/url>/g)];
  if (!entries.length) throw new Error("The sitemap has no URLs");

  const canonicalEntries = new Map();
  for (const [entry] of entries) {
    const url = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!url || new URL(url).origin !== origin) throw new Error("Invalid sitemap URL: " + url);
    const page = pageAt(url);
    if (page.noindex) continue;

    const canonical = page.canonical;
    if (!canonical || new URL(canonical).origin !== origin ||
        pageAt(canonical).canonical !== canonical || pageAt(canonical).noindex) {
      throw new Error("Invalid canonical URL for " + url + ": " + canonical);
    }
    if (!canonicalEntries.has(canonical) || url === canonical) {
      canonicalEntries.set(canonical, url);
    }
  }

  let localized = 0;
  const emitted = new Set();
  const xml = original.replace(/^[ \t]*<url>[^]*?<\/url>\n?/gm, block => {
    const url = block.match(/<loc>([^<]+)<\/loc>/)[1];
    const canonical = pageAt(url).canonical;
    if (canonicalEntries.get(canonical) !== url || emitted.has(canonical)) return "";
    emitted.add(canonical);

    const page = pageAt(canonical);
    const { en, ur } = page.alternates;
    const reciprocal = en && ur && en !== ur && languages.every(language => {
      const target = page.alternates[language];
      if (!canonicalEntries.has(target)) return false;
      const alternate = pageAt(target);
      return alternate.language === language &&
        alternate.alternates.en === en && alternate.alternates.ur === ur;
    });

    let alternates = "";
    if (reciprocal) {
      const pairs = { en, ur };
      if (pageAt(en).alternates["x-default"] === en && pageAt(ur).alternates["x-default"] === en) {
        pairs["x-default"] = en;
      }
      alternates = Object.entries(pairs).map(([language, target]) =>
        `<xhtml:link rel="alternate" hreflang="${language}" href="${target}"/>`).join("");
      localized++;
    }
    return block.replace(/^[ \t]*<xhtml:link\b[^>]*\/>[ \t]*\n|<xhtml:link\b[^>]*\/>/gm, "")
      .replace(/<loc>[^<]+<\/loc>/, `<loc>${canonical}</loc>${alternates}`);
  });

  if (process.argv.includes("--check")) {
    if (original !== xml) throw new Error("Sitemap needs synchronization");
  } else {
    fs.writeFileSync(sitemap, xml);
  }
  console.log(`Sitemap: ${canonicalEntries.size} canonical URLs, ${localized} localized entries`);
}

if (require.main === module) syncSitemap();
module.exports = syncSitemap;

#!/usr/bin/env node
"use strict";
/* WAFA Smart Tech /tools static generator (ADDITIVE ONLY).
   Reads layout (header/footer/environment) from the already-built dist/services.html,
   splices in the "Free Tools" links for the tools pages, and writes pre-rendered HTML
   into dist/tools/. It never writes to any existing file.
   Usage: node build/tools-build.js            → build hub + every tool with built:true
          node build/tools-build.js <slug...>  → also rebuild specific pages
          node build/tools-build.js --report    → print per-page weight report + content audit */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { CATS, LIBS, TOOLS, HUB, BRAND } = require("./src/tools/tools.config.js");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SRC = path.join(__dirname, "src", "tools");
const OUT = path.join(DIST, "tools");
const BASE = BRAND.url;
const LASTMOD = "2026-10-30";

/* per-tool content lives in src/tools/content/<slug>.js — presence marks the tool as built */
fs.readdirSync(path.join(SRC, "content")).forEach(f => {
  if (!/\.js$/.test(f) || f.startsWith("_")) return;
  const slug = f.replace(/\.js$/, "");
  const c = require(path.join(SRC, "content", f));
  const t = TOOLS.find(x => x.slug === slug);
  if (!t) { console.error("content file without catalog entry: " + slug); process.exit(1); }
  Object.assign(t, c, { built: true });
});

const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = slug => slug === "index" ? BASE + "/tools" : `${BASE}/tools/${slug}`;
/* /tools/assets/** is served with a one-year immutable cache, so every URL carries a content hash */
function asset(rel) {
  let h = "1";
  try { h = crypto.createHash("md5").update(fs.readFileSync(path.join(OUT, "assets", rel))).digest("hex").slice(0, 8); } catch (e) { }
  return "/tools/assets/" + rel + "?v=" + h;
}
/* the index-only stylesheet + script live beside the home sources, not in dist/tools/assets.
   `file` is the hashed basename so the copy below and the link in the HTML always agree —
   writing the unhashed name while linking the hashed one 404s the index stylesheet. */
function toolSrcAsset(rel) {
  let h = "1";
  try { h = crypto.createHash("md5").update(fs.readFileSync(path.join(__dirname, "src", rel))).digest("hex").slice(0, 8); } catch (e) { }
  const flat = rel.replace(/\//g, "-");
  const ext = flat.split(".").pop();
  const base = flat.replace(/\.(css|js)$/, "") + "." + h + "." + ext;
  return { url: "/assets/" + (/\.css$/.test(flat) ? "css/" : "js/") + base, file: base };
}

/* ---------- per-tool PWA ----------
   Each tool page links its own manifest, so "install app" on the speed test puts the
   speed test on the home screen — alone, with its own name and its own start_url.
   Distinct "id" values are what make Chrome treat them as separate applications;
   scope stays /tools/ so the installed window can still reach the hub and the
   category pages without leaving the app. */
const SHORT_NAME = {
  "internet-speed-test": "Speed Test", "image-to-pdf": "Img→PDF", "compress-image": "Compress",
  "remove-bg-image": "Remove BG", "pdf-page-picker": "Pick Pages", "extract-pdf-pages": "Extract",
  "delete-pdf-pages": "Del Pages", "split-pdf": "Split PDF", "merge-pdf": "Merge PDF",
  "word-counter": "Words", "password-generator": "Password", "qr-code-generator": "QR Code",
  "json-formatter": "JSON", "lorem-ipsum-generator": "Lorem", "gym-calculator": "Gym Calc",
  "age-calculator": "Age", "zakat-calculator": "Zakat", "khums-calculator": "Khums",
  "building-material-calculator": "Material Calc",
  "percentage-calculator": "Percent", "ideal-weight-calculator": "Ideal kg",
  "remove-duplicate-lines": "De-dupe", "add-watermark": "Watermark", "jpg-to-png": "JPG→PNG",
  "png-to-jpg": "PNG→JPG", "crop-image": "Crop", "resize-image": "Resize", "image-to-base64": "Img→B64",
  "base64-to-image": "B64→Img", "text-to-speech": "Speak", "speech-to-text": "Dictate",
  "uppercase-lowercase": "aA Case", "slug-generator": "Slug", "uuid-generator": "UUID",
  "hash-generator": "Hash", "color-picker": "Colour", "contrast-checker": "Contrast",
  "unit-converter": "Convert", "file-converter": "File Conv", "heic-to-jpg": "HEIC→JPG",
  "webp-to-jpg": "WebP→JPG", "jpg-to-webp": "JPG→WebP", "pdf-to-image": "PDF→Img",
  "image-to-base64-generator": "Img→B64", "text-diff": "Diff", "csv-to-json": "CSV→JSON",
  "pdf-to-text": "PDF→Text", "text-to-pdf": "Text→PDF", "invoice-calculator": "Invoice",
  "image-size-adjuster": "Resize KB", "pakistan-salary-tax-calculator": "Salary Tax",
  "passport-size-photo-maker": "Passport", "resize-compress-image": "Resize Kit",
  "rotate-flip-image": "Rotate/Flip", "pdf-to-images": "PDF→Images", "image-resizer": "Resize"
};
function shortName(t) {
  if (SHORT_NAME[t.slug]) return SHORT_NAME[t.slug];
  const n = (t.name || t.slug).replace(/\s*(generator|converter|calculator|tool)$/i, "").trim();
  return n.length <= 12 ? n : n.slice(0, 12).trim();
}
function toolManifest(t) {
  return {
    id: "/tools/" + t.slug, name: t.name + " — " + BRAND.name, short_name: shortName(t),
    description: t.desc || t.short || t.name,
    start_url: "/tools/" + t.slug, scope: "/tools/", display: "standalone",
    orientation: "any", lang: "en", dir: "ltr", background_color: "#050d20", theme_color: "#050d20",
    categories: ["utilities", "productivity"], prefer_related_applications: false,
    icons: [
      { src: "/assets/img/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/assets/img/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/assets/img/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ],
    shortcuts: [{ name: "All free tools", short_name: "All tools", url: "/tools/",
      icons: [{ src: "/assets/img/icon-192.png", sizes: "192x192", type: "image/png" }] }]
  };
}

/* ---------- layout capture from existing pages (read-only) ----------
   The single-tool and category pages keep the pre-2026 site chrome, which this build
   has always lifted out of dist/services.html. redesign-home.js now rewrites that file
   with the new shell, so when the legacy markup is gone the identical chrome is read
   back out of an already-built tool page instead — those pages stay byte-for-byte
   unchanged either way, and nothing here writes outside dist/tools/. */
const LEGACY_HDR = /<header class="hdr">[\s\S]*?<\/header>/;
const LEGACY_FOOT = /<footer>[\s\S]*?<\/footer>/;
const SAMPLE_TOOL = "age-calculator";
function layout() {
  const h = fs.readFileSync(path.join(DIST, "services.html"), "utf8");
  let env = (h.match(/<body[^>]*>(.*?)<header/i) || [ , ""])[1];
  let bodyAttrs = (h.match(/<body([^>]*)>/i) || [ , ' dir="ltr"'])[1];
  let hdr = (h.match(LEGACY_HDR) || [""])[0];
  let foot = (h.match(LEGACY_FOOT) || [""])[0];
  if (!hdr || !foot) {
    /* services.html was redesigned: fall back to a tools page built from it earlier */
    const sample = path.join(OUT, SAMPLE_TOOL + ".html");
    if (fs.existsSync(sample)) {
      const p = fs.readFileSync(sample, "utf8");
      hdr = (p.match(LEGACY_HDR) || [""])[0];
      foot = (p.match(LEGACY_FOOT) || [""])[0];
      bodyAttrs = (p.match(/<body([^>]*)>/i) || [ , ' dir="ltr"'])[1];
      env = (p.match(/<body[^>]*>([\s\S]*?)<header/i) || [ , ""])[1];
    }
  }
  if (!hdr || !foot) throw new Error("Could not find header/footer in dist/services.html — is dist built?");
  return { env, bodyAttrs, hdr, foot };
}

function toolsHeader(hdrBase, activeHub) {
  let h = hdrBase
    .replace('<button class="lang-btn" id="lang-toggle" type="button">اردو</button>',
             '<button class="lang-btn" id="lang-toggle" type="button" aria-pressed="false">اردو</button>');
  /* idempotent: services.html may already contain the Free Tools nav item */
  if (!/data-i18n="nav\.tools"/.test(h)) {
    h = h.replace('<li><a href="/contact.html"',
      '<li><a href="/tools/index.html" data-i18n="nav.tools">Free Tools</a></li><li><a href="/contact.html"');
  }
  if (activeHub) {
    h = h.replace(/(<a\b[^>]*href="\/tools\/index\.html"[^>]*)(>)/, (m, a, close) => {
      if (/\bclass=/.test(a)) return a.replace(/class="([^"]*)"/, 'class="$1 active"') + ' aria-current="page"' + close;
      return a + ' class="active" aria-current="page"' + close;
    });
  }
  if (!/data-i18n="nav\.tools"/.test(h)) throw new Error("nav splice failed — header markup changed in dist/services.html");
  return h;
}
function toolsFooter(footBase) {
  let f = footBase.replace(/<button class="btn btn-sm btn-wa"[^>]*data-quote>[\s\S]*?<\/button>/, "");
  if (!f.includes('/tools/index.html')) {
    f = f.replace('<a href="/contact.html"', '<a href="/tools/index.html">Free Tools</a></li><li><a href="/contact.html"');
  }
  if (!f.includes('/tools/index.html')) throw new Error("footer splice failed — footer markup changed in dist/services.html");
  return f;
}

/* ---------- shared head ----------
   opts.shell is used by the tools INDEX page only: it links the hashed home CSS +
   JS named in src/home2026/asset-manifest.json plus build/src/tools2026/tools-index.css,
   and skips the stylesheets that exist for the single-tool UI (tools.css, tools-3d.css). */
function metaHead({ title, desc, keywords, canonical, page, ogType = "website", manifest, appTitle, shell }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${shell ? `<script>document.documentElement.classList.add("js")</script>\n` : ""}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${canonical}"><link rel="alternate" hreflang="ur" href="${canonical}"><link rel="alternate" hreflang="x-default" href="${canonical}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${esc(BRAND.name)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${BRAND.og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${BRAND.og}">
<meta name="theme-color" content="${shell ? "#070B16" : "#050d20"}"><meta name="format-detection" content="telephone=no">
<meta name="author" content="${esc(BRAND.name)}, Lahore">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="${manifest || "/manifest.webmanifest"}">
${appTitle ? `<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${esc(appTitle)}"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">` : ""}
${shell
    ? `<link rel="preload" href="${esc(HOME_MANIFEST.css)}" as="style"><link rel="stylesheet" href="${esc(HOME_MANIFEST.css)}">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin><link rel="dns-prefetch" href="https://cdn.jsdelivr.net"><link rel="dns-prefetch" href="https://cdnjs.cloudflare.com">
<link rel="stylesheet" href="${toolSrcAsset("tools2026/tools-index.css").url}">`
    : `<link rel="preload" href="/assets/css/styles.css" as="style"><link rel="stylesheet" href="/assets/css/styles.css">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin><link rel="dns-prefetch" href="https://cdn.jsdelivr.net"><link rel="dns-prefetch" href="https://cdnjs.cloudflare.com">
<link rel="stylesheet" href="${asset("tools.css")}">
<link rel="stylesheet" href="${asset("tools-3d.css")}">`}`;
}

const ldWebApp = t => ({ "@context": "https://schema.org", "@type": "WebApplication", name: t.name + " — " + BRAND.name,
  url: url(t.slug), applicationCategory: t.appCategory || "UtilitiesApplication", operatingSystem: "Any",
  browserRequirements: "Requires a browser with JavaScript", inLanguage: ["en", "ur"],
  isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: t.priceCurrency || "PKR" },
  featureList: t.features, description: t.desc, publisher: { "@type": "Organization", name: BRAND.name, url: BRAND.url } });
const ldFaq = t => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
const ldHowTo = t => t.steps && t.steps.length ? ({ "@context": "https://schema.org", "@type": "HowTo",
  name: "How to use the " + t.name, description: t.desc, totalTime: "PT1M",
  step: t.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })) }) : null;
const ldCrumb = (t, pageName) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
  { "@type": "ListItem", position: 1, name: "Home", item: BASE + "/index.html" },
  { "@type": "ListItem", position: 2, name: "Free Tools", item: url("index") },
  { "@type": "ListItem", position: 3, name: pageName, item: url(t ? t.slug : "index") }] });
const ldScripts = arr => arr.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n");

const PRIVACY_SVG = `<p class="privacy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5.5V11c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5.5Z"/><path d="m9 12 2 2 4-4"/></svg> ${esc(BRAND.privacy)}</p>`;

/* ---------- docs block (unique content below the tool) ---------- */
function sectionBlock(s) {
  const table = s.table ? `<div class="tbl-wrap"><table class="tbl"><thead><tr>${s.table.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  return `<h2 id="${esc(s.id || "")}">${esc(s.h2)}</h2>
<div class="t3d-textbox">${(s.paras || []).map(p => `<p>${esc(p)}</p>`).join("")}${table}</div>`;
}
function docsBlock(t) {
  const sections = (t.sections || []).map(sectionBlock).join("\n");
  return `<section class="t-docs">
<div class="t-hero-img"><img src="/tools/assets/img/tool-${t.cat === 'pdf' ? 'pdf' : t.cat === 'calc' ? 'calc' : t.cat === 'text' ? 'text' : 'image-compress'}.webp" alt="${esc(t.name)} interface preview" width="1200" height="800" loading="lazy" decoding="async"></div>
<h2 id="about">What this tool does</h2>
<div class="t3d-textbox">${t.intro.map(p => `<p>${esc(p)}</p>`).join("")}</div>
${t.guide ? `<p class="hint" style="margin-top:10px"><a href="${esc(t.guide)}"><b>Read the full guide:</b> ${esc(t.guideTitle || "step-by-step guide")} →</a></p>` : ""}
${sections}
${t.sources && t.sources.length ? `<h2 id="sources">Research &amp; sources</h2>
<div class="t3d-textbox"><ul>${t.sources.map(([u, label]) => `<li><a href="${esc(u)}" rel="nofollow noopener" target="_blank">${esc(label)}</a></li>`).join("")}</ul></div>` : ""}
<h2 id="how-to-use">How to use the ${esc(t.name)} <span style="color:var(--cy)">| Step by Step Guide</span></h2>
<div class="howto"><ol>${t.steps.map(s => `<li><span>${esc(s)}</span></li>`).join("")}</ol></div>
<div class="t3d-textbox ru" data-ru lang="ros"><p>${esc(t.ur)}</p></div>
<h2 id="features">Features</h2>
<div class="t3d-textbox"><ul class="feat-list">${t.features.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
<h2 id="tips">Tips</h2>
<div class="t3d-textbox"><ul>${t.tips.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
<h2 id="faq">Frequently asked questions</h2>
${t.faqs.map(f => `<details><summary>${esc(f.q)}</summary><div class="t3d-textbox"><p>${esc(f.a)}</p></div></details>`).join("\n")}
<h2 id="related">Related tools <span style="color:var(--cy)">— Try more free tools</span></h2>
<div class="related-grid">${t.related.map(([sl, lb]) => `<a class="rel-card" href="/tools/${sl === "index" ? "index.html" : sl + ".html"}"><span class="rel-ic">⚡</span><span><b>${esc(lb)}</b><small>Free, private and no upload</small></span></a>`).join("")}</div>
<div class="t3d-textbox">${PRIVACY_SVG.replace('<p class="privacy">','<p>').replace('</p>','</p>')}</div>
</section>`;
}

/* ---------- tool page ---------- */
function toolPage(t, L) {
  /* All pinned libraries are advertised on every tool page. They still load only on
     first use via T.cdn(), so this costs ~1 KB of inline JSON and fixes HEIC/PDF
     actions on tools whose config did not list the library explicitly. */
  const libJson = JSON.stringify(Object.fromEntries(Object.keys(LIBS).map(k => [k, { url: LIBS[k].url, sri: LIBS[k].sri, global: LIBS[k].global }])));
  const libCfg = `<script>window.WST_T=window.WST_T||{};WST_T.LIBS=${libJson};</script>`;
  const heroBlock = `<div class="wrap tool-hero">
  <span class="eyebrow">${esc(CATS[t.cat])} · free · no upload</span>
  <h1>${esc(t.h1)}</h1>
  <p class="sub">${esc(t.short || t.desc)}</p>
  ${PRIVACY_SVG}
</div>`;
  const toolBlock = `<div class="wrap${t.uiFirst ? " tool-first" : ""}" role="region" aria-label="${esc(t.name)} tool">
${t.ui}
</div>`;
  const body = `${L.env}${L.hdr}<main id="main" class="tools-main" data-slug="${t.slug}" data-cat="${t.cat}">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/tools/index.html">Free Tools</a><span aria-hidden="true">›</span><span>${esc(t.name)}</span></nav></div>
${t.uiFirst ? toolBlock + heroBlock : heroBlock + toolBlock}
<div class="wrap">
${docsBlock(t)}
</div>
</main>`;
  return `<!doctype html>
<html lang="en" dir="ltr" data-page="tools/${t.slug}.html">
<head>
${metaHead({ title: t.title, desc: t.desc, keywords: (t.kw || []).join(", "), canonical: url(t.slug), manifest: `/tools/${t.slug}.webmanifest`, appTitle: shortName(t) })}
${ldScripts([ldWebApp(t), ldFaq(t), ldHowTo(t), ldCrumb(t, t.name)].filter(Boolean))}
${libCfg}
</head>
<body${L.bodyAttrs}>${body}
${L.foot}
<script src="/assets/js/main.js" defer></script>
<script src="${asset("tools.js")}" defer></script>
<script src="${asset("tools-3d.js")}" defer></script>
${t.built ? `<script src="${asset("t/" + t.slug + ".js")}" defer></script>` : ""}
</body></html>
`;
}

/* ---------- tools INDEX page: 2026 home design (index only) ----------
   The hub is restyled to match build/redesign-home.js. It reuses the home shell
   (tokens, sticky header, drawer, footer, language toggle, reveal-on-scroll) by
   linking the hashed home assets named in src/home2026/asset-manifest.json, then
   adds one index-only stylesheet. Single-tool pages, category landing pages and
   every other page keep the markup and shared assets they already had. */
const HOME_MANIFEST = (() => {
  try { return require(path.join(__dirname, "src", "home2026", "asset-manifest.json")); }
  catch (e) { return { css: "/assets/css/home2026.css", js: "/assets/js/home2026.js" }; }
})();
const SITE = require(path.join(__dirname, "src", "data", "site.js"));
const WA_HOME = "https://wa.me/" + SITE.contact.whatsapp;
const waHome = msg => WA_HOME + "?text=" + encodeURIComponent(msg);

const ICON2 = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
  plane: '<path d="M10.5 13.5 3 11l1.5-2 5.5 1 4-4.5a2 2 0 0 1 3 3l-4.5 4 1 5.5-2 1.5-2.5-7.5Z"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-2 6-2 6-2s0 3-2 6l-7 7-4-4Z"/><circle cx="15" cy="9" r="1.6"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  shield: '<path d="M12 2 4 5.5V11c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5.5Z"/><path d="m9 12 2 2 4-4"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  phonecall: '<path d="M6.5 3h3l1.5 5-2 1.5a13 13 0 0 0 5 5l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 4.5 5a2 2 0 0 1 2-2Z"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5"/>',
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.4 12.5a2 2 0 0 0 2 1.5h8.2a2 2 0 0 0 2-1.6L21 7H6"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18.5h8"/>',
  news: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h6"/>',
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5-1.3A10 10 0 1 0 12 2Z"/><path d="M8.5 8.5c.3-.8 2 1 2.3 1.6.2.5-.6 1-.8 1.3-.1.3 1 2 2.3 2.7.5.3 1-.6 1.4-.6.4 0 1.8 1 1.6 1.5-.3.7-1.4 1-2.2.9-2.2-.4-4.4-2.6-4.9-4.6-.2-.8.1-1.9.8-2.8Z"/>'
};
function ic(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON2[name] || ICON2.layers}</svg>`;
}
/* bilingual leaf span — matches redesign-home.js so the home language toggle can
   swap textContent on LEAF nodes only and never wipe markup */
const bl = (en, ur) => `<span data-en="${esc(en)}" data-ur="${esc(ur || en)}">${esc(en)}</span>`;

const NAV_HOME = [
  ["/", "Home", "ہوم"],
  ["/about.html", "About", "تعارف"],
  ["/services.html", "Services", "سروسز"],
  ["/#industries", "Industries", "صنعتیں"],
  ["/portfolio.html", "Our Work", "ہمارا کام"],
  ["/demos.html", "Demos", "ڈیمو"],
  ["/contact.html", "Contact", "رابطہ"]
];
function homeAnnounce() {
  return `<div class="w-announce">
  <div class="w-wrap"><div class="in"><span class="dot" aria-hidden="true"></span>${bl("Your Digital Ideas. Our Technology. Real Business Solutions.", "آپ کے ڈیجیٹل آئیڈیاز۔ ہماری ٹیکنالوجی۔ حقیقی کاروباری حل۔")}</div></div>
</div>`;
}
function homeHeader(active) {
  const link = ([href, en, ur]) => `<a href="${esc(href)}"${href === active ? ' aria-current="page"' : ""}>${bl(en, ur)}</a>`;
  return `<header class="w-header">
  <div class="w-wrap">
    <a class="w-logo" href="/">
      <img src="/assets/img/logo-mark.webp" alt="" width="36" height="36">
      <span class="lw"><b>WAFA<i>.</i>SMART</b><small>TECH</small></span>
    </a>
    <nav class="w-nav" aria-label="Primary">${NAV_HOME.map(link).join("")}</nav>
    <div class="w-actions">
      <button class="w-lang" type="button" data-lang-toggle title="Switch language / زبان بدلیں">اردو</button>
      <a class="w-btn w-btn-gold w-btn-sm" href="/demos.html">${ic("play")}${bl("Free Demo", "فری ڈیمو")}</a>
      <a class="w-btn w-btn-cyan w-btn-sm" href="/contact.html">${ic("rocket")}${bl("Start Your Project", "اپنا پروجیکٹ شروع کریں")}</a>
      <button class="w-burger" type="button" aria-label="Open menu" aria-controls="w-drawer" aria-expanded="false"><span></span></button>
    </div>
  </div>
</header>
<div class="w-drawer" id="w-drawer" aria-hidden="true">
  <div class="veil"></div>
  <div class="panel">
    <button class="x" type="button" aria-label="Close menu">${ic("close")}</button>
    ${NAV_HOME.map(link).join("")}
    <button class="w-lang w-lang-drawer" type="button" data-lang-toggle>اردو</button>
    <a class="w-btn w-btn-cyan" style="margin-top:10px" href="/contact.html">${ic("rocket")}${bl("Start Your Project", "پروجیکٹ شروع کریں")}</a>
    <a class="w-btn w-btn-wa" style="margin-top:4px" href="${esc(waHome("Assalam o Alaikum Wafa Smart Tech! I want a project quote."))}" target="_blank" rel="noopener">${ic("whatsapp")}${bl("WhatsApp us", "واٹس ایپ کریں")}</a>
  </div>
</div>`;
}
function homeFooter() {
  const year = new Date().getFullYear();
  const E = SITE.contact.email, P = SITE.contact.phoneRaw.replace(/\s/g, ""), D = SITE.contact.whatsappDisplay, M = SITE.contact.mapQuery;
  return `<footer class="w-footer">
  <div class="w-wrap">
    <div class="w-foot-grid">
      <div class="w-foot-about">
        <a class="w-logo" href="/"><img src="/assets/img/logo-mark.webp" alt="" width="36" height="36"><span class="lw"><b>WAFA<i>.</i>SMART</b><small>TECH</small></span></a>
        <p>${bl("Building intelligent digital experiences, business software and AI-powered solutions.", "ذہین ڈیجیٹل تجربات، بزنس سوفٹ ویئر اور اے آئی سے چلنے والے حل تیار کرنا۔")}</p>
        <div class="w-social">
          <a href="${esc(waHome("Assalam o Alaikum Wafa Smart Tech!"))}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic("whatsapp")}</a>
          <a href="mailto:${esc(E)}" aria-label="Email">${ic("mail")}</a>
          <a href="tel:${esc(P)}" aria-label="Call">${ic("phonecall")}</a>
        </div>
      </div>
      <div>
        <h2 class="w-foot-h">${bl("Company", "کمپنی")}</h2>
        <a href="/about.html">${bl("About", "تعارف")}</a>
        <a href="/portfolio.html">${bl("Our Work", "ہمارا کام")}</a>
        <a href="/#industries">${bl("Industries", "صنعتیں")}</a>
        <a href="/blog.html">${bl("Guides", "گائیڈز")}</a>
        <a href="/contact.html">${bl("Contact", "رابطہ")}</a>
      </div>
      <div>
        <h2 class="w-foot-h">${bl("Services", "سروسز")}</h2>
        <a href="/website-design.html">${bl("Web Development", "ویب ڈیولپمنٹ")}</a>
        <a href="/management-system.html">${bl("ERP & CRM", "ERP اور CRM")}</a>
        <a href="/pos-billing.html">${bl("POS Systems", "POS سسٹمز")}</a>
        <a href="/travel-agency.html">${bl("Travel Portals", "ٹریول پورٹلز")}</a>
        <a href="/ai-agents.html">${bl("AI Solutions", "اے آئی حل")}</a>
      </div>
      <div>
        <h2 class="w-foot-h">${bl("Resources", "ریسورسز")}</h2>
        <a href="/demos.html">${bl("Live Demos", "لائیو ڈیمو")}</a>
        <a href="/tools/index.html">${bl("Free Tools", "فری ٹولز")}</a>
        <a href="/pricing.html">${bl("Pricing", "قیمتیں")}</a>
        <a href="/sitemap.xml">${bl("Sitemap", "سائٹ میپ")}</a>
      </div>
      <div class="w-foot-contact">
        <h2 class="w-foot-h">${bl("Contact", "رابطہ")}</h2>
        <a href="${esc(WA_HOME)}" target="_blank" rel="noopener">${ic("whatsapp")} ${esc(D)}</a>
        <a href="mailto:${esc(E)}">${ic("mail")} ${esc(E)}</a>
        <a href="https://maps.google.com/?q=${encodeURIComponent(M)}" target="_blank" rel="noopener">${ic("pin")} ${bl("Lahore, Pakistan", "لاہور، پاکستان")}</a>
        <a href="/contact.html">${ic("clock")} ${bl("Mon – Sat · 10:00 – 20:00", "پیر – ہفتہ · ۱۰ تا ۲۰ بجے")}</a>
      </div>
    </div>
    <div class="w-foot-bottom">
      <span>© ${year} ${esc(SITE.brand.name)}. ${bl("All rights reserved.", "جملہ حقوق محفوظ ہیں۔")}</span>
      <div class="links">
        <a href="/privacy.html">${bl("Privacy Policy", "پرائیویسی پالیسی")}</a>
        <a href="/terms.html">${bl("Terms & Conditions", "شرائط و ضوابط")}</a>
        <a href="#top" data-backtop>${bl("Back to top", "اوپر جائیں")} ↑</a>
      </div>
    </div>
  </div>
</footer>
<button class="w-top" type="button" aria-label="Back to top">${ic("arrow")}</button>
<a class="w-fab" href="${esc(waHome("Assalam o Alaikum Wafa Smart Tech! I need help with a website or software."))}" target="_blank" rel="noopener" aria-label="Chat now on WhatsApp">${ic("whatsapp")}<span>${bl("Chat now", "چیٹ کریں")}</span></a>`;
}

/* ---------- icons ---------- */
const ICONS = {
  image: '<path d="M4 5h16v14H4z"/><path d="m5 17 5-6 3 3.5L16 11l3 6"/><circle cx="9" cy="9" r="1.3"/>',
  pdf: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4"/><path d="M10 13h4M10 17h4"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2m3 0h3M8 16h2m3 0h3"/>',
  text: '<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
  def: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>'
};
const CARD_BLURB = {
  "image-to-pdf": "Photos into one A4/Letter PDF, reorder & margins",
  "jpg-to-png": "Lossless PNG output, one file or a batch",
  "add-watermark": "Corner mark or full diagonal tile, opacity control",
  "lorem-ipsum-generator": "Placeholder paragraphs, sentences or words",
  "remove-duplicate-lines": "De-duplicate, trim, sort and clean a list",
  "percentage-calculator": "Three modes: %, of, and percentage change",
  "word-counter": "Words, characters, reading time and Urdu-aware count",
  "password-generator": "crypto-grade random, copy or save as text",
  "qr-code-generator": "URL, text, WhatsApp or WiFi as PNG + SVG",
  "json-formatter": "Prettify, minify and validate with line numbers",
  "ideal-weight-calculator": "Four clinical formulas side by side",
  "crop-image": "Drag a box, lock 1:1 / story / passport ratio",
  "compress-image": "Hit an exact 20/50/100/200 KB target",
  "building-material-calculator": "Bricks, cement, steel, sand & city cost",
};
function blurbOf(t) {
  const s = (t.short || "").split(/ — |;|\u2014 /)[0];
  if (s.length <= 62) return s;
  const cut = s.slice(0, 60);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), cut.lastIndexOf(","))) + "…";
}
/* the Roman-Urdu line published in the tools config is shown as-is in the Urdu view;
   no English gloss is invented for it, since HUB.intro already covers that copy */
const CAT_UR = { image: "امیج ٹولز", pdf: "پی ڈی ایف ٹولز", calc: "کیلکولیٹرز", text: "ٹیکسٹ اینڈ یوٹیلیٹیز" };
/* index-only copy — the English halves restate HUB.h1 / HUB.intro / the privacy
   line from the tools config, the Urdu halves translate them */
const COPY = {
  eyebrow: ["Free · private · in your browser", "مفت · نجی · آپ کے براؤزر میں"],
  leadEn: "Every tool on this page runs entirely inside your browser — no upload, no account, no watermark and nothing to install. Search below, or browse Image tools, PDF tools, Calculators and Text & utilities.",
  leadUr: "اس صفحے کا ہر ٹول مکمل طور پر آپ کے براؤزر میں چلتا ہے — کوئی اپلوڈ نہیں، کوئی اکاؤنٹ نہیں، کوئی واٹر مارک نہیں اور کچھ انسٹال کرنے کی ضرورت نہیں۔ نیچے تلاش کریں، یا امیج ٹولز، پی ڈی ایف ٹولز، کیلکولیٹرز اور ٹیکسٹ اینڈ یوٹیلیٹیز دیکھیں۔",
  privacyUr: "آپ کی فائلیں آپ کے ڈیوائس سے باہر نہیں جاتیں — ہر کام آپ کے براؤزر میں مقامی طور پر ہوتا ہے۔",
  searchPh: "Search: compress, pdf, qr, bmi, zakat…",
  searchPhUr: "تلاش: کمپریس، پی ڈی ایف، کیو آر، بی ایم آئی، زکوٰۃ…",
  searchLabel: ["Search tools", "ٹولز تلاش کریں"],
  countAll: n => `${n} tools`, countAllUr: n => `${n} ٹولز`,
  countOne: "1 tool matches", countOneUr: "۱ ٹول ملا",
  countMany: "{n} tools match", countManyUr: "{n} ٹولز ملے",
  countZeroUr: "کوئی ٹول نہیں ملا",
  hintEn: "Type to narrow the list — every card opens its own tool page.",
  hintUr: "لسٹ چھوٹی کرنے کے لیے ٹائپ کریں — ہر کارڈ اپنے ٹول صفحے پر کھلتا ہے۔",
  noResEn: "No tools match that search yet — try “pdf”, “image” or “calc”.",
  noResUr: "اس تلاش سے کوئی ٹول نہیں ملا — “پی ڈی ایف”، “امیج” یا “کیلک” آزما کر دیکھیں۔",
  clear: ["Clear search", "تلاش صاف کریں"],
  allTools: ["All Free Tools", "تمام فری ٹولز"],
  allCat: (n, c) => `All ${n} ${c.toLowerCase()}`,
  allCatUr: (n, c) => `${n} ${CAT_UR[c]} — سب دیکھیں`,
  skip: ["Skip to content", "مواد پر جائیں"]
};
const TOOL_IC = {
  "image-to-pdf": "layers", "pdf-to-images": "layers", "merge-pdf": "layers", "split-pdf": "layers",
  "delete-pdf-pages": "layers", "extract-pdf-pages": "layers",
  "image-resizer": "search", "compress-image": "search", "jpg-to-png": "search", "png-to-jpg": "search",
  "webp-to-jpg": "search", "heic-to-jpg": "search", "crop-image": "search", "rotate-flip-image": "search",
  "add-watermark": "shield", "image-to-base64": "news", "passport-size-photo-maker": "shield",
  "image-size-adjuster": "search", "resize-compress-image": "search",
  "bmi-calculator": "calculator", "calorie-calculator": "calculator", "water-intake-calculator": "calculator",
  "ideal-weight-calculator": "calculator", "age-calculator": "clock", "percentage-calculator": "calculator",
  "discount-calculator": "cart", "emi-loan-calculator": "calculator", "gpa-cgpa-calculator": "calculator",
  "zakat-calculator": "calculator", "khums-calculator": "calculator", "uae-vat-calculator": "calculator",
  "pakistan-salary-tax-calculator": "calculator", "gym-calculator": "calculator",
  "building-material-calculator": "building",
  "word-counter": "news", "case-converter": "news", "remove-duplicate-lines": "news",
  "lorem-ipsum-generator": "news", "qr-code-generator": "search", "password-generator": "shield",
  "json-formatter": "layers", "unit-converter": "calculator", "internet-speed-test": "play"
};
const CAT_ACC = { image: "gold", pdf: "blue", calc: "violet", text: "cyan" };

/* ---------- tools index body ---------- */
const CAT_KICKER = { image: "Picture work", pdf: "Document work", calc: "Everyday maths", text: "Text & utilities" };
const CAT_KICKER_UR = { image: "تصویری کام", pdf: "دستاویزی کام", calc: "روزمرہ حساب", text: "ٹیکسٹ اینڈ یوٹیلیٹیز" };
const HUB_H1_UR = "فری آن لائن ٹولز — کوئی اپلوڈ نہیں، کوئی سائن اپ نہیں";

function hubPage() {
  const built = TOOLS.filter(t => t.built);
  const total = built.length;
  const byCat = {};
  built.forEach(t => (byCat[t.cat] = byCat[t.cat] || []).push(t));
  const card = t => {
    const icn = ic(TOOL_IC[t.slug] || "layers");
    const term = esc((t.name + " " + (t.kw || []).join(" ")).toLowerCase());
    return `<a class="wt-card ${t.cat} w-reveal" href="/tools/${esc(t.slug)}" data-search="${term}" data-cat="${t.cat}"><span class="wt-ic">${icn}</span><span class="wt-txt"><b lang="en">${esc(t.name)}</b><small>${esc(CARD_BLURB[t.slug] || blurbOf(t))}</small></span>${ic("arrow").replace("<svg ", '<svg class="wt-go" ')}</a>`;
  };
  const secs = Object.keys(CATS).filter(c => byCat[c]).map((c, i) => {
    const list = byCat[c], n = list.length, cp = CATPAGES[c];
    return `<section class="w-sec wt-cat${i === 0 ? " first" : ""}" id="${esc(c)}-tools" data-cat="${c}" data-count="${n}">
  <div class="w-wrap">
    <div class="wt-cat-head">
      <div class="wt-titles">
        <span class="w-kicker">${bl(CAT_KICKER[c], CAT_KICKER_UR[c])}</span>
        <h2 lang="en">${esc(CATS[c])}</h2>
      </div>
      ${cp ? `<a class="wt-cat-all" href="/tools/${esc(cp.file)}.html">${bl(COPY.allCat(n, CATS[c]), COPY.allCatUr(n, c))}${ic("arrow")}</a>` : ""}
    </div>
    <div class="wt-grid">
${list.map(card).join("\n")}
    </div>
  </div>
</section>`;
  }).join("\n");
  const body = `<a class="w-skip" href="#main">${bl(...COPY.skip)}</a>
<div class="w-bg" aria-hidden="true"><span class="w-orb o1"></span><span class="w-orb o2"></span><span class="w-orb o3"></span></div>
${homeAnnounce()}
${homeHeader("/tools/index.html")}
<main id="main" class="tools-main">
<section class="wt-hero">
  <div class="w-wrap">
    <span class="w-eyebrow">${ic("shield")}${bl(...COPY.eyebrow)}</span>
    <h1>${bl(HUB.h1, HUB_H1_UR)}</h1>
    <p class="wt-lead">${bl(COPY.leadEn, COPY.leadUr)}</p>
    <p class="wt-note">${ic("shield")}${bl(BRAND.privacy, COPY.privacyUr)}</p>
    <p class="wt-ur" lang="ur-PK" hidden>${esc(HUB.ur)}</p>
    <div class="hub-search wt-search">
      <label class="w-sr" for="q">${bl(...COPY.searchLabel)}</label>
      ${ic("search").replace("<svg ", '<svg class="wt-mag" ')}
      <input type="search" id="q" name="q" class="wt-q" placeholder="${esc(COPY.searchPh)}" data-ph-en="${esc(COPY.searchPh)}" data-ph-ur="${esc(COPY.searchPhUr)}" data-total="${total}" autocomplete="off" aria-describedby="q-hint">
      <button class="wt-clear" type="button" id="q-clear" aria-label="${esc(COPY.clear[0])}" data-al-en="${esc(COPY.clear[0])}" data-al-ur="${esc(COPY.clear[1])}" hidden>${ic("close")}</button>
      <span class="wt-count" id="q-count" role="status" aria-live="polite"><span data-en="${esc(COPY.countAll(total))}" data-one-en="${esc(COPY.countOne)}" data-many-en="${esc(COPY.countMany)}" data-ur="${esc(COPY.countAllUr(total))}" data-one-ur="${esc(COPY.countOneUr)}" data-many-ur="${esc(COPY.countManyUr)}" data-zero-ur="${esc(COPY.countZeroUr)}">${esc(COPY.countAll(total))}</span></span>
    </div>
    <p class="wt-hint" id="q-hint">${bl(COPY.hintEn, COPY.hintUr)}</p>
  </div>
</section>
${secs}
<div class="w-wrap"><p class="wt-empty" id="no-res" hidden><span data-en="${esc(COPY.noResEn)}" data-ur="${esc(COPY.noResUr)}">${esc(COPY.noResEn)}</span></p></div>
</main>`;
  const toolListLd = { "@context": "https://schema.org", "@type": "ItemList", name: "Free Online Tools — " + BRAND.name, itemListElement: built.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: url(t.slug) })) };
  return `<!doctype html>
<html lang="en" dir="ltr" data-page="tools/index.html">
<head>
${metaHead({ title: HUB.title, desc: HUB.desc, keywords: HUB.kw, canonical: url("index"), shell: true })}
${ldScripts([ldCrumb(null, "index"), toolListLd])}
</head>
<body class="w-body" id="top">
${body}
${homeFooter()}
<script src="${esc(HOME_MANIFEST.js)}" defer></script>
${HOME_MANIFEST.fx ? `<script src="${esc(HOME_MANIFEST.fx)}" defer></script>` : ""}
<script src="${asset("tools.js")}" defer></script>
<script src="${toolSrcAsset("tools2026/tools-index.js").url}" defer></script>
</body></html>
`;
}

/* ---------- category landing pages (one per catalog category) ---------- */
const CATPAGES = require(path.join(SRC, "catpages.js"));
function catCards(cat) {
  const ACC = { image: "var(--t3d-gold)", pdf: "var(--t3d-blue)", calc: "var(--t3d-purple)", text: "var(--t3d-cyan)" };
  const list = TOOLS.filter(t => t.cat === cat && t.built);
  return list.map(t => {
    const ic = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[t.cat] || ICONS.def}</svg>`;
    return `<a class="t3d-card" style="--t3d-acc:${ACC[cat] || "var(--t3d-gold)"}" href="/tools/${t.slug}" data-search="${esc((t.name + " " + (t.kw || []).join(" ")).toLowerCase())}"><span class="t3d-ic">${ic}</span><span class="t3d-txt"><b>${esc(t.name)}</b><small>${esc(CARD_BLURB[t.slug] || blurbOf(t))}</small></span></a>`;
  }).join("\n");
}
function catPage(cat, L) {
  const c = CATPAGES[cat];
  const name = CATS[cat];
  const list = TOOLS.filter(t => t.cat === cat && t.built);
  const others = Object.keys(CATPAGES).filter(k => k !== cat);
  const body = `${L.env}${L.hdr}<main id="main" data-cat="${cat}" data-count="${list.length}">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/tools/index.html">Free Tools</a><span aria-hidden="true">›</span><span>${esc(name)}</span></nav></div>
<div class="wrap tool-hero">
  <span class="eyebrow">${esc(c.eyebrow)}</span>
  <h1>${esc(c.h1)}</h1>
  <p class="sub">${esc(c.sub)}</p>
  ${PRIVACY_SVG}
  <span class="ru" data-ru lang="ros">${esc(c.ur)}</span>
</div>
<div class="wrap" role="region" aria-label="${esc(name)} list">
  <div class="t3d-persp"><div class="t3d-hub-grid">${catCards(cat)}</div></div>
  <p class="hint">${list.length} ${esc(name.toLowerCase())} · ${c.kw.slice(0, 4).join(", ")} · all free, all in-browser</p>
</div>
<div class="wrap">
<section class="t-docs">
<h2 id="about">What these ${esc(name.toLowerCase())} do</h2>
<div class="t3d-textbox">${c.intro.map(p => `<p>${esc(p)}</p>`).join("")}</div>
<h2 id="how-to-use">How to use the ${esc(name.toLowerCase())} <span style="color:var(--cy)">| Step by Step Guide</span></h2>
<div class="howto"><ol>${c.how.map(s => `<li><span>${esc(s)}</span></li>`).join("")}</ol></div>
<div class="t3d-textbox ru" data-ru lang="ros"><p>${esc(c.ur)}</p></div>
<h2 id="features">Features <span style="color:var(--cy)">— ${list.length} tools on this page</span></h2>
<div class="t3d-textbox"><ul class="feat-list">${c.features.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
<h2 id="tips">Tips</h2>
<div class="t3d-textbox"><ul>${c.tips.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
<h2 id="faq">Frequently asked questions</h2>
${c.faqs.map(f => `<details><summary>${esc(f.q)}</summary><div class="t3d-textbox"><p>${esc(f.a)}</p></div></details>`).join("\n")}
<h2 id="more">Other tool categories <span style="color:var(--cy)">— keep browsing</span></h2>
<div class="related-grid">${others.map(k => `<a class="rel-card" href="/tools/${CATPAGES[k].file}.html"><span class="rel-ic">⚡</span><span><b>${esc(CATS[k])}</b><small>${TOOLS.filter(t => t.cat === k && t.built).length} free in-browser tools</small></span></a>`).join("")}
<a class="rel-card" href="/tools/index.html"><span class="rel-ic">⚡</span><span><b>All Free Tools</b><small>Search the complete ${TOOLS.length}-tool list</small></span></a></div>
<div class="t3d-textbox">${PRIVACY_SVG.replace('<p class="privacy">', "<p>").replace("</p>", "</p>")}</div>
</section>
</div>
</main>`;
  const crumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: BASE + "/index.html" },
    { "@type": "ListItem", position: 2, name: "Free Tools", item: url("index") },
    { "@type": "ListItem", position: 3, name: name, item: BASE + "/tools/" + c.file } ] };
  const itemList = { "@context": "https://schema.org", "@type": "ItemList", name: name + " — " + BRAND.name, itemListElement: list.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: url(t.slug) })) };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return `<!doctype html>
<html lang="en" dir="ltr" data-page="tools/${c.file}.html">
<head>
${metaHead({ title: c.title, desc: c.desc, keywords: (c.kw || []).join(", "), canonical: BASE + "/tools/" + c.file + ".html" })}
${ldScripts([crumb, itemList, faq])}
</head>
<body${L.bodyAttrs}>${body}
${L.foot}
<script src="/assets/js/main.js" defer></script>
<script src="${asset("tools.js")}" defer></script>
<script src="${asset("tools-3d.js")}" defer></script>
</body></html>
`;
}

/* ---------- write ---------- */
function ensure(d) { fs.mkdirSync(d, { recursive: true }); }
function build(slugs) {
  ensure(OUT); ensure(path.join(OUT, "assets", "t"));
  fs.copyFileSync(path.join(SRC, "tools.css"), path.join(OUT, "assets", "tools.css"));
  fs.copyFileSync(path.join(SRC, "tools.js"), path.join(OUT, "assets", "tools.js"));
  fs.copyFileSync(path.join(SRC, "tools-3d.css"), path.join(OUT, "assets", "tools-3d.css"));
  fs.copyFileSync(path.join(SRC, "tools-3d.js"), path.join(OUT, "assets", "tools-3d.js"));
  const CFGD = path.join(SRC, "config");
  if (fs.existsSync(CFGD)) {
    ensure(path.join(OUT, "assets", "config"));
    fs.readdirSync(CFGD).filter(f => f.endsWith(".json")).forEach(f => fs.copyFileSync(path.join(CFGD, f), path.join(OUT, "assets", "config", f)));
  }
  const L = layout();
  /* publish the index-only stylesheet next to the home assets (hashed name, same cache
     rules); no other page links it, so the shared tools.css stays untouched */
  ensure(path.join(DIST, "assets", "css"));
  ensure(path.join(DIST, "assets", "js"));
  fs.copyFileSync(path.join(__dirname, "src", "tools2026", "tools-index.css"),
    path.join(DIST, "assets", "css", toolSrcAsset("tools2026/tools-index.css").file));
  fs.copyFileSync(path.join(__dirname, "src", "tools2026", "tools-index.js"),
    path.join(DIST, "assets", "js", toolSrcAsset("tools2026/tools-index.js").file));
  /* the index page renders its own home-style shell — this is the only output of a
     plain run that changes; everything below keeps the chrome it already had */
  fs.writeFileSync(path.join(OUT, "index.html"), hubPage());
  /* B is the legacy chrome for single-tool + category pages; those paths are only
     rewritten when their slugs/files are named on the command line, so a plain run
     leaves every one of them exactly as it was. */
  const B = { ...L, hdr: toolsHeader(L.hdr, false), foot: toolsFooter(L.foot) };
  const rebuild = new Set(slugs);
  Object.keys(CATPAGES).forEach(cat => {
    if (!slugs.length || rebuild.has(CATPAGES[cat].file)) {
      const html = catPage(cat, B);
      fs.writeFileSync(path.join(OUT, CATPAGES[cat].file + ".html"), html);
      fs.writeFileSync(path.join(OUT, CATPAGES[cat].file), html);
    }
  });

  const list = TOOLS.filter(t => t.built && (!slugs.length || slugs.includes(t.slug)));
  list.forEach(t => {
    const mod = t.module || t.slug;
    const srcT = path.join(SRC, "t", mod + ".js");
    if (fs.existsSync(srcT)) fs.copyFileSync(srcT, path.join(OUT, "assets", "t", t.slug + ".js"));
    else console.error("missing module: t/" + mod + ".js for " + t.slug);
    fs.writeFileSync(path.join(OUT, t.slug + ".html"), toolPage(t, B));
    /* extensionless twin (same HTML, canonical points at .html) so /tools/<slug> serves without a rewrite */
    fs.writeFileSync(path.join(OUT, t.slug), fs.readFileSync(path.join(OUT, t.slug + ".html")));
    /* this tool alone, installable as its own app */
    fs.writeFileSync(path.join(OUT, t.slug + ".webmanifest"), JSON.stringify(toolManifest(t), null, 1));
  });
  console.log("built: tools/index.html + " + list.map(t => t.slug).join(", "));
  updateSitemap();
}

/* ---------- sitemap.xml: the tools block is regenerated between markers, nothing else is touched ---------- */
function updateSitemap() {
  const p = path.join(DIST, "sitemap.xml");
  if (!fs.existsSync(p)) { console.error("sitemap: dist/sitemap.xml missing — run build/build.js first"); return; }
  let h = fs.readFileSync(p, "utf8");
  h = h.replace(/\n {0,2}<!-- TOOLS -->[\s\S]*?<!-- \/TOOLS -->/, "");
  const files = ["index", ...Object.keys(CATPAGES).map(k => CATPAGES[k].file), ...TOOLS.filter(t => t.built).map(t => t.slug)];
  const loc = f => f === "index" ? BASE + "/tools" : BASE + "/tools/" + f + ".html";
  const block = "\n  <!-- TOOLS -->\n" + files.map(f =>
    `  <url><loc>${loc(f)}</loc><lastmod>${LASTMOD}</lastmod><changefreq>monthly</changefreq><priority>${f === "index" ? "0.9" : "0.8"}</priority></url>`
  ).join("\n") + "\n  <!-- /TOOLS -->\n";
  if (h.indexOf("</urlset>") === -1) { console.error("sitemap: no </urlset> in dist/sitemap.xml — left untouched"); return; }
  fs.writeFileSync(p, h.replace("</urlset>", block + "</urlset>"));
  console.log("sitemap: " + files.length + " tool urls between the TOOLS markers");
}

/* ---------- report + content audit ---------- */
function report() {
  const zlib = require("zlib");
  const rows = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|css|js)$/.test(e.name)) rows.push(p);
  });
  walk(OUT);
  const dup = new Map(), wordTotals = [];
  rows.sort().forEach(p => {
    const buf = fs.readFileSync(p);
    const gz = zlib.gzipSync(buf).length;
    if (p.endsWith(".html")) {
      const h = buf.toString("utf8");
      const un = s => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      const t = un((h.match(/<title>([^<]*)/) || [ , ""])[1]);
      const d = un((h.match(/name="description" content="([^"]*)"/) || [ , ""])[1]);
      const words = (h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) || []).length;
      wordTotals.push([path.relative(DIST, p), words]);
      (h.match(/<p>([^<]{80,})<\/p>/g) || []).forEach(s => dup.set(s, (dup.get(s) || 0) + 1));
      console.log(`${String(gz).padStart(7)} gz  ${t.length}t/${d.length}d  ${path.relative(DIST, p)}`);
    } else console.log(`${String(gz).padStart(7)} gz  ${path.relative(DIST, p)}`);
  });
  const dups = [...dup.entries()].filter(([, n]) => n > 1);
  console.log("\ncontent audit: pages=" + wordTotals.length + " duplicate-paragraphs=" + dups.length);
  dups.forEach(([s, n]) => console.log("  DUP×" + n + ": " + s.slice(3, 90)));
  const titles = {};
  wordTotals.forEach(([f]) => { const h = fs.readFileSync(path.join(DIST, f), "utf8"); const t = (h.match(/<title>([^<]*)/) || [ , ""])[1]; if (titles[t]) console.log("TITLE COLLISION: " + t); titles[t] = 1; });
}

const argv = process.argv.slice(2);
if (argv[0] === "--report") report();
else build(argv.filter(a => !a.startsWith("--")));

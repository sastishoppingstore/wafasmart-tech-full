"use strict";
/* Generates the five 2026 PM Digital Health Card pages.
   Usage: node build/health-card-pages.js
   Reads build/health-card/content-*.js and the article shell, writes
   dist/blog/<slug>.html, adds sitemap entries, cross-links and blog-index cards.
   Idempotent: existing injected blocks are replaced, not duplicated. */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "dist");
const BLOG = path.join(OUT, "blog");
const BASE = "https://wafasmart.tech";
const BRAND = "Wafa Smart Tech";
const TODAY = "2026-12-05";
const IMG = "/assets/img/health-card";

const pages = [
  require("./health-card/content-en-pillar.js"),
  require("./health-card/content-en-check.js"),
  require("./health-card/content-en-sehat.js"),
  require("./health-card/content-ur-guide.js"),
  require("./health-card/content-ur-check.js")
];

/* language partner for hreflang */
const pairOf = {
  "pm-digital-health-card-complete-guide": "pm-digital-health-card-urdu",
  "pm-digital-health-card-urdu": "pm-digital-health-card-complete-guide",
  "pm-health-card-check-online-cnic": "health-card-online-check-urdu",
  "health-card-online-check-urdu": "pm-health-card-check-online-cnic",
  "sehat-card-check-online-2026": null
};

/* second, inline photo per page (local WebP, generated earlier) */
const inlinePhoto = {
  "pm-digital-health-card-complete-guide": { img: "health-card-lab", alt: "Hospital laboratory where tests are covered under an approved health card admission", w: 880, h: 495 },
  "pm-health-card-check-online-cnic": { img: "health-card-reception", alt: "Hospital reception desk where staff verify health card eligibility", w: 880, h: 495 },
  "sehat-card-check-online-2026": { img: "health-card-ward", alt: "Hospital ward where admitted Sehat Card patients receive treatment", w: 880, h: 495 },
  "pm-digital-health-card-urdu": { img: "health-card-pharmacy", alt: "اسپتال کی فارمیسی جہاں منظور شدہ علاج کی دوائیں دی جاتی ہیں", w: 880, h: 495 },
  "health-card-online-check-urdu": { img: "health-card-phone", alt: "موبائل فون پر ہیلتھ کارڈ کی اہلیت چیک کرتے ہوئے", w: 880, h: 495 }
};

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const json = o => JSON.stringify(o).replace(/</g, "\\u003c");

function heroBlock(img, alt) {
  return `<div class="wrap" style="max-width:1000px;border-radius:22px;overflow:hidden;border:1px solid var(--w3d-line,#243)"><img src="${IMG}/${img}.webp" srcset="${IMG}/${img}-640.webp 640w, ${IMG}/${img}-960.webp 960w, ${IMG}/${img}.webp 1200w" sizes="(max-width:620px) 94vw, 1000px" alt="${esc(alt)}" loading="eager" fetchpriority="high" decoding="async" width="1200" height="675"></div>`;
}

function inlineBlock(p) {
  const ph = inlinePhoto[p.slug];
  if (!ph) return "";
  return `<figure style="margin:30px 0">
<img src="${IMG}/${ph.img}.webp" srcset="${IMG}/${ph.img}-640.webp 640w, ${IMG}/${ph.img}.webp 880w" sizes="(max-width:620px) 94vw, 780px" alt="${esc(ph.alt)}" loading="lazy" decoding="async" width="${ph.w}" height="${ph.h}" style="width:100%;height:auto;border-radius:16px;border:1px solid var(--line,#243)">
<figcaption class="hint" style="margin-top:8px;font-size:.82rem">Photo: Unsplash, stored locally on wafasmart.tech. Illustrative image, not a government office.</figcaption>
</figure>`;
}

function head(p) {
  const url = `${BASE}/blog/${p.slug}.html`;
  const partner = pairOf[p.slug];
  const isUr = p.lang === "ur";
  const ogLocale = isUr ? "ur_PK" : "en_PK";
  const ogAlt = isUr ? "en_PK" : "ur_PK";
  let alt = `<link rel="alternate" hreflang="${isUr ? "ur" : "en"}" href="${url}">`;
  if (partner) {
    alt += `<link rel="alternate" hreflang="${isUr ? "en" : "ur"}" href="${BASE}/blog/${partner}.html">`;
  }
  alt += `<link rel="alternate" hreflang="x-default" href="${url}">`;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.h1,
    description: p.desc,
    datePublished: p.date,
    dateModified: p.date,
    inLanguage: isUr ? "ur-PK" : "en-PK",
    image: [`${BASE}${IMG}/${p.image}.webp`],
    author: { "@type": "Organization", name: BRAND, url: BASE },
    publisher: { "@type": "Organization", name: BRAND, logo: { "@type": "ImageObject", url: `${BASE}/assets/img/logo.png` } },
    mainEntityOfPage: url,
    articleSection: p.category,
    keywords: p.kw.split(",").map(s => s.trim()),
    isPartOf: { "@id": `${BASE}/blog.html` }
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
  };
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BASE}/index.html` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE}/blog.html` },
      { "@type": "ListItem", position: 3, name: p.h1, item: url }
    ]
  };

  return `<!doctype html>
<html lang="${isUr ? "ur" : "en"}" dir="ltr" data-page="blog/${p.slug}.html">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preload" as="image" href="${IMG}/${p.image}.webp" imagesrcset="${IMG}/${p.image}-640.webp 640w, ${IMG}/${p.image}-960.webp 960w, ${IMG}/${p.image}.webp 1200w" imagesizes="(max-width:620px) 94vw, 1000px" fetchpriority="high">
<title>${esc(p.title)} | ${BRAND}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
${alt}
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(p.title)} | ${BRAND}"><meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}${IMG}/${p.image}.webp"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="675"><meta property="og:image:type" content="image/webp"><meta property="og:locale" content="${ogLocale}"><meta property="og:locale:alternate" content="${ogAlt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)} | ${BRAND}"><meta name="twitter:description" content="${esc(p.desc)}"><meta name="twitter:image" content="${BASE}${IMG}/${p.image}.webp">
<meta property="article:published_time" content="${p.date}"><meta property="article:modified_time" content="${p.date}">
<meta property="article:section" content="${esc(p.category)}">
<meta name="theme-color" content="#071a16"><meta name="format-detection" content="telephone=no">
<meta name="author" content="${BRAND}, Lahore">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/css/styles.css" as="style"><link rel="stylesheet" href="/assets/css/styles.css">
<link rel="stylesheet" href="/assets/css/3d.css">
<script type="application/ld+json">${json({ "@context": "https://schema.org", "@type": "Organization", name: BRAND, url: BASE, logo: `${BASE}/assets/img/logo.png`, email: "devcommunitypk@gmail.com", description: "Wafa Smart Tech, Lahore — web development, SEO, AI agents and free browser tools. Fixed website packages and a free domain with site services.", address: { "@type": "PostalAddress", addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" }, contactPoint: [{ "@type": "ContactPoint", telephone: "+92 324 6627054", contactType: "sales", areaServed: "PK", availableLanguage: ["en", "ur"] }], sameAs: [BASE] })}</script>
<script type="application/ld+json">${json({ "@context": "https://schema.org", "@type": "WebSite", name: BRAND, url: BASE, inLanguage: ["en", "ur"], publisher: { "@type": "Organization", name: BRAND, url: BASE } })}</script>
<script type="application/ld+json">${json(articleLd)}</script>
<script type="application/ld+json">${json(faqLd)}</script>
<script type="application/ld+json">${json(crumbLd)}</script>
<script>window.WST_CFG={wa:"923246627054",brand:"Wafa Smart Tech",price:14000,url:"${url}"};</script>
</head>`;
}

function mainBlock(p) {
  const isUr = p.lang === "ur";
  const bodyParts = p.body.split(/\n\n(?=<h2)/);
  let body = p.body;
  if (bodyParts.length > 1) {
    body = bodyParts[0] + "\n\n" + inlineBlock(p) + "\n\n" + bodyParts.slice(1).join("\n\n");
  }
  const metaLine = isUr
    ? `${p.category} · ${p.date} · ${p.read} منٹ مطالعہ`
    : `${p.category} · ${p.date} · ${p.read} min read`;
  return `<main id="main">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">${isUr ? "ہوم" : "Home"}</a><span aria-hidden="true">›</span><a href="/blog.html">${isUr ? "بلاگ" : "Blog"}</a><span aria-hidden="true">›</span><span>${esc(p.category)}</span></nav></div>
<div class="wrap page-head" style="text-align:center">
 <span class="eyebrow">${esc(metaLine)}</span>
 <h1>${p.h1}</h1>
 <p class="muted" style="max-width:760px;margin-inline:auto">${esc(p.desc)}</p>
</div>
${heroBlock(p.image, p.imageAlt)}
<div class="wrap article-body"${isUr ? ' dir="rtl" lang="ur" style="text-align:right"' : ""}>
${body}
</div>
</main>`;
}

function build() {
  const shell = fs.readFileSync(path.join(__dirname, "blog", "_shell-article.html"), "utf8");
  const mainStart = shell.indexOf('<main id="main">');
  const mainEnd = shell.indexOf("</main>") + "</main>".length;
  const prefix = shell.slice(0, shell.indexOf("<!doctype"));
  const afterMain = shell.slice(mainEnd);
  const bodyStart = afterMain.indexOf("<body");
  const bodyPrefix = afterMain.slice(0, shell.indexOf("</main>") > -1 ? 0 : 0);
  // keep the original body/header/footer from <body> onwards
  const shellBodyTag = shell.slice(shell.indexOf("<body"), mainStart);
  let bodyAttrs = shellBodyTag.slice(0, shellBodyTag.indexOf(">") + 1);
  if (pages.some(p => p.lang === "ur")) {
    bodyAttrs = bodyAttrs.replace(/dir="ltr"/, 'dir="ltr"');
  }
  const tail = shell.slice(mainEnd);

  for (const p of pages) {
    const html = head(p) + "\n" + shellBodyTag + "\n" + mainBlock(p) + "\n" + tail;
    fs.writeFileSync(path.join(BLOG, `${p.slug}.html`), html);
    console.log("wrote", `dist/blog/${p.slug}.html`, (html.length / 1024).toFixed(1) + "kb");
  }
  return shell;
}

function sitemap() {
  const p = path.join(OUT, "sitemap.xml");
  let xml = fs.readFileSync(p, "utf8");
  xml = xml.replace(/<!-- health-card:start -->[\s\S]*?<!-- health-card:end -->\n?/g, "");
  const entries = pages.map(pg => {
    const url = `${BASE}/blog/${pg.slug}.html`;
    const partner = pairOf[pg.slug];
    let links = `\n    <xhtml:link rel="alternate" hreflang="${pg.lang}" href="${url}"/>`;
    if (partner) links += `\n    <xhtml:link rel="alternate" hreflang="${pg.lang === "ur" ? "en" : "ur"}" href="${BASE}/blog/${partner}.html"/>`;
    links += `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url}"/>`;
    return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>${links}\n  </url>`;
  }).join("\n");
  const block = `<!-- health-card:start -->\n${entries}\n<!-- health-card:end -->\n`;
  xml = xml.replace("</urlset>", block + "</urlset>");
  fs.writeFileSync(p, xml);
  console.log("sitemap: added", pages.length, "urls");
}

function crossLink() {
  const target = path.join(BLOG, "punjab-sehat-card-check-online.html");
  if (!fs.existsSync(target)) return;
  let html = fs.readFileSync(target, "utf8");
  html = html.replace(/<!-- health-card-cross:start -->[\s\S]*?<!-- health-card-cross:end -->\n?/g, "");
  const block = `<!-- health-card-cross:start -->
<div class="wrap article-body" style="margin-top:34px">
<div class="box3d box3d--blue" style="padding:18px 20px;border-radius:18px;border:1px solid;margin:0 0 8px">
<h2 style="margin-top:0">New for 2026: the digital health card guides</h2>
<p>The Sehat Card is now described as the PM Digital Health Card, and the federal programme was relaunched in January 2026. These new guides cover the whole method.</p>
<ul>
<li><a href="/blog/pm-digital-health-card-complete-guide.html">PM Digital Health Card 2026: complete guide</a></li>
<li><a href="/blog/pm-health-card-check-online-cnic.html">PM Health Card check online by CNIC</a></li>
<li><a href="/blog/sehat-card-check-online-2026.html">Sehat Card check online 2026: region by region</a></li>
<li><a href="/blog/pm-digital-health-card-urdu.html">پی ایم ڈیجیٹل ہیلتھ کارڈ: مکمل اردو رہنمائی</a></li>
<li><a href="/blog/health-card-online-check-urdu.html">ہیلتھ کارڈ آن لائن چیک (اردو)</a></li>
</ul>
</div>
</div>
<!-- health-card-cross:end -->
`;
  if (html.includes("<!-- health-card-cross:start -->")) {
    html = html.replace(/<!-- health-card-cross:start -->[\s\S]*?<!-- health-card-cross:end -->\n?/, block);
  } else {
    html = html.replace("</main>", block + "</main>");
  }
  fs.writeFileSync(target, html);
  console.log("cross-linked", "dist/blog/punjab-sehat-card-check-online.html");
}

function indexCards() {
  const target = path.join(OUT, "blog.html");
  let html = fs.readFileSync(target, "utf8");
  html = html.replace(/<!-- health-card-cards:start -->[\s\S]*?<!-- health-card-cards:end -->/g, "");
  const cards = pages.map(p => {
    const isUr = p.lang === "ur";
    return `<a class="bi-card w-reveal" data-tilt data-g="gov" data-t="${esc(p.title.toLowerCase())}" href="/blog/${p.slug}.html">
 <span class="bi-media"><img src="${IMG}/${p.image}-640.webp" alt="" width="640" height="360" loading="lazy" decoding="async"><span class="bi-ribbon"><span class="dot" aria-hidden="true"></span><span>${isUr ? "اردو گائیڈ" : "New · 2026"}</span></span></span>
 <span class="bi-body">
 <span class="bi-meta"><span>Topic gov</span><span class="read">${p.read} ${isUr ? "منٹ" : "min read"}</span></span>
 <b class="bi-title">${esc(p.title)}</b>
 <small class="bi-sum">${esc(p.desc)}</small>
 <span class="bi-go"><span>${isUr ? "گائیڈ پڑھیں" : "Read guide"}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
 </span>
 </a>`;
  }).join("\n");
  const block = `<!-- health-card-cards:start -->${cards}<!-- health-card-cards:end -->`;
  const section = `<!-- health-card-section:start -->
<section class="bi w-sec tight" id="health-card-guides">
 <div class="w-wrap">
 <div class="w-head left w-reveal"><span class="w-kicker">Health card · 2026</span><h2>PM Digital Health Card guides</h2></div>
 <div class="bi-grid">${block}</div>
 </div>
</section>
<!-- health-card-section:end -->
`;
  html = html.replace(/<!-- health-card-section:start -->[\s\S]*?<!-- health-card-section:end -->\n?/g, "");
  const trending = html.indexOf('<section class="bi-group bi" data-bi-group="trending"');
  if (trending > -1) {
    html = html.slice(0, trending) + section + html.slice(trending);
  } else {
    html = html.replace("</main>", section + "</main>");
  }
  fs.writeFileSync(target, html);
  console.log("blog index: inserted", pages.length, "cards");
}

build();
sitemap();
crossLink();
indexCards();

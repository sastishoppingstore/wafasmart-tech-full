"use strict";
/* Builds 22 SEO blog articles + the blog index + sitemap entries.
   Usage: node build/blog-build.js
   Re-runnable: it reads dist/blog.html for the shared header/footer shell. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "dist");
const BLOG = path.join(OUT, "blog");
const BASE = "https://wafasmart.tech";
const BRAND = "Wafa Smart Tech";
const TODAY = "2026-11-24";

const articles = [
  ...require("./blog/data-uae.js"),
  ...require("./blog/data-pakistan.js"),
  ...require("./blog/data-hosting.js"),
  ...require("./blog/data-construction.js"),
  ...require("./blog/data-info-sim.js"),
  ...require("./blog/data-info-bisp.js"),
  ...require("./blog/data-info-schemes.js"),
  ...require("./blog/data-info-docs.js"),
  ...require("./blog/data-trending-2026.js"),
  ...require("./blog/data-recovery-2026.js"),
  ...require("./blog/data-outlook-2026.js"),
  ...require("./blog/data-citizen-2026.js"),
  ...require("./blog/data-citizen-2026-b.js"),
  ...require("./blog/data-money-2026.js"),
  ...require("./blog/data-life-2026.js"),
  ...require("./blog/data-dev-2026-a.js"),
  ...require("./blog/data-dev-2026-b.js"),
  ...require("./blog/data-dev-2026-c.js"),
  ...require("./blog/data-realestate-2026.js"),
  ...require("./blog/data-travel-2026.js"),
  ...require("./blog/data-retail-2026.js"),
  ...require("./blog/data-ai-2026.js"),
  ...require("./blog/data-seo-2026.js")
];

/* measured section heights so off-screen groups can be skipped without shifting */
let SEC_H = {};
try { SEC_H = require("./src/home2026/section-heights.json"); } catch (e) {}
let BG_IDX = 0;

/* topic cover for every article (one cover per topic) */
const IMAGE_MAP = require("./blog/image-map.js");
articles.forEach(a => { const t = IMAGE_MAP[a.slug]; if (t) a.image = "blog-" + t; });

/* hashed premium stylesheet produced by redesign-home.js */
let PREMIUM_CSS = "/assets/css/home2026.css";
let PREMIUM_JS = "/assets/js/home2026.js";
let FX_JS = "/assets/js/celebrate.js";
try {
  const man = require("./src/home2026/asset-manifest.json");
  PREMIUM_CSS = man.css;
  PREMIUM_JS = man.js;
  FX_JS = man.fx || FX_JS;
} catch (e) {}
/* one site-wide effect tag, injected before </body> without touching layout */
const withFX = html => html.indexOf(FX_JS) > -1 ? html
  : html.replace(/<\/body>/i, `<script src="${FX_JS}" defer></script>\n</body>`);

/* Index-only stylesheet/script: built from build/src/blog2026 into hashed
   assets that ONLY dist/blog.html links. Article pages keep using
   blog-themes.css untouched, so a guide page can never pick up index rules
   and the index never drags in article rules. */
const BI_SRC = path.join(__dirname, "src", "blog2026");
const hashOf = buf => crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8);
function emitIndexAssets() {
  const out = {};
  const dir = path.join(OUT, "assets", "css");
  const jdir = path.join(OUT, "assets", "js");
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(jdir, { recursive: true });
  const read = f => { try { return fs.readFileSync(path.join(BI_SRC, f), "utf8"); } catch (e) { return ""; } };
  const cssSrc = read("blog-index.css");
  const jsSrc = read("blog-index.js");
  if (cssSrc) {
    const name = "blog-index." + hashOf(cssSrc) + ".css";
    fs.writeFileSync(path.join(dir, name), cssSrc);
    out.css = "/assets/css/" + name;
    fs.readdirSync(dir).forEach(f => {
      if (/^blog-index(\..*)?\.css$/.test(f) && f !== name) { try { fs.unlinkSync(path.join(dir, f)); } catch (e) {} }
    });
  }
  if (jsSrc) {
    const name = "blog-index." + hashOf(jsSrc) + ".js";
    fs.writeFileSync(path.join(jdir, name), jsSrc);
    out.js = "/assets/js/" + name;
    fs.readdirSync(jdir).forEach(f => {
      if (/^blog-index(\..*)?\.js$/.test(f) && f !== name) { try { fs.unlinkSync(path.join(jdir, f)); } catch (e) {} }
    });
  }
  return out;
}
let INDEX_ASSETS = { css: "", js: "" };

const featured = [
  {
    slug: "ai-receptionist-pakistan-price",
    title: "AI Receptionist in Pakistan: Real Prices & Numbers (2026)",
    h1: "AI Receptionist in Pakistan: Real Prices & Numbers (2026)",
    desc: "Fixed PKR 25,000 at Wafa Smart Tech — here is exactly what the AI receptionist answers, how booking works, and BrightSmile's real numbers.",
    category: "AI & Earning",
    date: "2026-10-08",
    read: 6,
    image: "service-receptionist",
    imageAlt: "AI receptionist in Pakistan pricing guide"
  },
  {
    slug: "ghar-beth-kamai-portal",
    title: "Ghar Bethan Kamai: Build Your Own Job & Earning Portal",
    h1: "Ghar Bethan Kamai: Build Your Own Job & Earning Portal",
    desc: "A PKR 20,000 MVP portal with four income streams — featured posts, subscriptions, verified passes and referrals — plus the trust features that keep you legal.",
    category: "AI & Earning",
    date: "2026-09-21",
    read: 7,
    image: "service-job-portal",
    imageAlt: "Build a work-from-home job and earning portal"
  }
];

const esc = s => String(s)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

const urlFor = a => `${BASE}/blog/${a.slug}.html`;
const imgFor = (a, size) => `${BASE}/assets/img/${a.image}-${size}.webp`;

/* Time-sensitive facts are never invented: the data files carry
   "[VERIFY: what is needed]" placeholders for the owner to fill in. They must
   stay in the source but must never render, so the build drops each bracket
   and repairs the punctuation it leaves behind. */
const stripVerify = s => s
  .replace(/<td>\s*\[VERIFY[^\]]*\]\s*<\/td>/g, "<td>Confirm</td>")
  .replace(/[ \t]*\[VERIFY[^\]]*\]/g, "")
  .replace(/ ([,.;:!?])/g, "$1")
  .replace(/ {2,}/g, " ")
  .replace(/([.!?]) +\1/g, "$1");

/* Canonical official portals per guide. A few PK government sites block
   overseas connections, so some links may not open from outside Pakistan. */
const OFFICIAL = {
  "police-character-certificate-punjab-online": [["Punjab Police (character certificate)", "https://punjabpolice.gov.pk/"]],
  "punjab-land-record-fard-online-check": [["Punjab Land Records (PLRA)", "https://plra.punjab.gov.pk/"], ["Punjab Zameen (Arazi)", "https://punjab-zameen.gov.pk/"]],
  "vehicle-registration-check-punjab-mtmis": [["Punjab Excise (MTMIS)", "https://mtmis.excise.punjab.gov.pk/"]],
  "nadra-marriage-certificate-registration": [["NADRA", "https://www.nadra.gov.pk/"]],
  "nts-roll-number-slip-check": [["National Testing Service", "https://www.nts.org.pk/"]],
  "ocas-punjab-college-admission-online": [["OCAS Punjab", "https://ocas.punjab.gov.pk/"]],
  "fbr-iris-registration-online": [["FBR IRIS", "https://iris.fbr.gov.pk/"]],
  "nicop-card-online-apply": [["NADRA", "https://www.nadra.gov.pk/"], ["NADRA e-Services (NICOP/POC)", "https://id.nadra.gov.pk/"]],
  "oec-overseas-employment-online-apply": [["Overseas Employment Corporation", "https://www.oec.gov.pk/"]],
  "akhuwat-loan-apply-online": [["Akhuwat Foundation", "https://akhuwat.org.pk/"]],
  "send-money-to-pakistan-from-uae": [["State Bank of Pakistan (remittances)", "https://www.sbp.org.pk/"], ["Central Bank of the UAE", "https://www.centralbank.ae/"]],
  "secp-company-registration-online": [["SECP eServices", "https://eservices.secp.gov.pk/"]],
  "ptv-sports-live-streaming-apps": [["PTV Sports", "https://sports.ptv.com.pk/"]],
  "matric-result-check-bise-online": [["BISE Lahore", "https://www.biselahore.com/"]],
  "pakistan-passport-online-apply": [["DGIP (passports)", "https://www.dgip.gov.pk/"], ["Passport online application", "https://onlinemrp.dgip.gov.pk/"]],
  "mobile-phone-tax-check-imei-dirbs": [["PTA DIRBS", "https://dirbs.pta.gov.pk/"]],
  /* Developer guides cite vendor documentation instead of government portals. */
  "wordpress-site-keeps-getting-hacked-hardening": { lead: "Reference material for this guide, straight from the standards bodies and the PHP project. We are not affiliated with them.", links: [["MDN — Website security", "https://developer.mozilla.org/en-US/docs/Web/Security"], ["MDN — HTTP Strict Transport Security", "https://developer.mozilla.org/en-US/docs/Web/Security/HTTP_strict_transport_security"]] },
  "error-establishing-database-connection-fix": { lead: "Reference material for this guide, straight from the PHP project. We are not affiliated with them.", links: [["PHP — PDO error handling", "https://www.php.net/manual/en/pdo.error-handling.php"], ["PHP documentation index", "https://www.php.net/docs.php"]] },
  "white-screen-of-death-php-error-fix": { lead: "Reference material for this guide, straight from the PHP project and MDN. We are not affiliated with them.", links: [["PHP documentation index", "https://www.php.net/docs.php"], ["MDN — HTTP response status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status"]] },
  "internal-server-error-500-fix": { lead: "Reference material for this guide, straight from MDN and the IANA registry. We are not affiliated with them.", links: [["MDN — 500 Internal Server Error", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/500"], ["MDN — 503 Service Unavailable", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/503"], ["IANA — HTTP status code registry", "https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml"]] },
  "html-template-to-live-website": { lead: "Reference material for this guide, straight from MDN. We are not affiliated with them.", links: [["MDN — Your first website", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website"], ["MDN — HTML", "https://developer.mozilla.org/en-US/docs/Web/HTML"]] }
};

const GOV_LEAD = "Open these government or provider portals directly. We are not affiliated with them, and a site that asks for a fee to \"check\" something for you is usually a copycat.";

function officialBox(slug) {
  const e = OFFICIAL[slug];
  if (!e) return "";
  const links = Array.isArray(e) ? e : e.links;
  const lead = Array.isArray(e) ? GOV_LEAD : e.lead;
  const items = links
    .map(([label, url]) => `<li><a href="${esc(url)}" rel="noopener nofollow" target="_blank">${esc(label)} <span class="bt-ext" aria-hidden="true">&#8599;</span></a><span class="bt-url">${esc(url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span></li>`)
    .join("");
  return `<h2 id="official-links">Official websites</h2>
<div class="bt-official">
  <p class="bt-official-lead">${lead}</p>
  <ul class="bt-official-list">${items}</ul>
</div>`;
}

function imageSet(a, alt, sizes) {
  return `<img src="/assets/img/${a.image}-640.webp" srcset="/assets/img/${a.image}-320.webp 320w, /assets/img/${a.image}-480.webp 480w, /assets/img/${a.image}-640.webp 640w, /assets/img/${a.image}-880.webp 880w" sizes="${sizes}" alt="${esc(alt)}" decoding="async" width="880" height="880">`;
}

/* The info cluster uses branded hero images. Per-article images are generated
   by build/blog-images.js as blog-<slug>.webp; older SVG heroes stay as a
   fallback. Resolve the real extension at build time. */
const IMG_CREDITS = (() => {
  try { return require("./blog/image-credits.json"); } catch { return {}; }
})();

function heroName(a) {
  const per = "blog-" + a.slug;
  if (fs.existsSync(path.join(OUT, "assets", "img", per + ".webp"))) return per;
  return a.image;
}
function infoExt(name) {
  for (const e of [".webp", ".jpg", ".png", ".svg"]) {
    if (fs.existsSync(path.join(OUT, "assets", "img", name + e))) return e;
  }
  return ".svg";
}
function infoImg(a, alt, hero = false, sizes = "(max-width:620px) 92vw,(max-width:900px) 46vw,560px") {
  const name = heroName(a);
  const ext = infoExt(name);
  const base = `/assets/img/${name}`;
  const altAttr = esc(alt || a.imageAlt || a.h1);
  const set = ext === ".webp"
    ? ` srcset="${base}-640.webp 640w, ${base}-960.webp 960w, ${base}.webp 1200w" sizes="${sizes}"`
    : "";
  const load = hero
    ? `loading="eager" fetchpriority="high"`
    : `loading="lazy"`;
  return `<img src="${base}${ext}"${set} alt="${altAttr}" ${load} decoding="async" width="1200" height="675">`;
}
function creditLine(a) {
  const c = IMG_CREDITS[a.slug];
  if (!c) return "";
  const src = c.source ? ` · <a href="${c.source}" target="_blank" rel="noopener noreferrer nofollow">source</a>` : "";
  return `<p class="hint" style="max-width:1000px;margin:8px auto 0;text-align:right;font-size:.72rem">${esc(c.credit)}${src}</p>`;
}

const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND,
  url: BASE,
  logo: `${BASE}/assets/img/logo.png`,
  email: "devcommunitypk@gmail.com",
  description: "Wafa Smart Tech, Lahore — web development, SEO, AI agents and free browser tools. Fixed website packages and a free domain with site services.",
  address: { "@type": "PostalAddress", addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" },
  contactPoint: [{ "@type": "ContactPoint", telephone: "+92 324 6627054", contactType: "sales", areaServed: "PK", availableLanguage: ["en", "ur"] }],
  sameAs: [BASE]
};
const siteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: BRAND,
  url: BASE,
  inLanguage: ["en", "ur"],
  publisher: { "@type": "Organization", name: BRAND, url: BASE }
};

function head({ title, desc, kw, canonical, type = "article", image, ogWidth = 880, ogHeight = 880, ogImage: ogImageIn, ogType, published, modified, section, articleLd, faqLd, crumbLd, listLd, preloadImage, legacy = true }) {
  const ogImage = ogImageIn || (image === "og-cover" ? `${BASE}/assets/img/og-cover.jpg` : (image ? `${BASE}/assets/img/${image}-880.webp` : `${BASE}/assets/img/og-cover.jpg`));
  const ogImgType = ogType || (image === "og-cover" ? "image/jpeg" : "image/webp");
  const preload = preloadImage
    ? `<link rel="preload" as="image" href="${preloadImage.href}"${preloadImage.srcset ? ` imagesrcset="${preloadImage.srcset}" imagesizes="${preloadImage.sizes}"` : ""} fetchpriority="high">\n`
    : "";
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${preload}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${canonical}"><link rel="alternate" hreflang="ur" href="${canonical}"><link rel="alternate" hreflang="x-default" href="${canonical}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="${esc(BRAND)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${ogImage}"><meta property="og:image:width" content="${ogWidth}"><meta property="og:image:height" content="${ogHeight}"><meta property="og:image:type" content="${ogImgType}"><meta property="og:locale" content="en_PK"><meta property="og:locale:alternate" content="ur_PK">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${ogImage}">
${published ? `<meta property="article:published_time" content="${published}"><meta property="article:modified_time" content="${modified || published}">` : ""}
${section ? `<meta property="article:section" content="${esc(section)}">` : ""}
<meta name="theme-color" content="#071a16"><meta name="format-detection" content="telephone=no">
<meta name="author" content="Wafa Smart Tech, Lahore">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-latin-var.woff2" as="font" type="font/woff2" crossorigin>
${legacy ? `<link rel="preload" href="/assets/css/styles.css" as="style"><link rel="stylesheet" href="/assets/css/styles.css">
<link rel="stylesheet" href="/assets/css/3d.css">` : `<link rel="preload" href="${PREMIUM_CSS}" as="style"><link rel="stylesheet" href="${PREMIUM_CSS}">`}
<script type="application/ld+json">${JSON.stringify(orgLd)}</script>
<script type="application/ld+json">${JSON.stringify(siteLd)}</script>
${articleLd ? `<script type="application/ld+json">${JSON.stringify(articleLd)}</script>` : ""}
${faqLd ? `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>` : ""}
${crumbLd ? `<script type="application/ld+json">${JSON.stringify(crumbLd)}</script>` : ""}
${listLd ? `<script type="application/ld+json">${JSON.stringify(listLd)}</script>` : ""}
<script>window.WST_CFG={wa:"923246627054",brand:"Wafa Smart Tech",price:14000,url:${JSON.stringify(canonical)}};</script>`;
}

function articleHead(a) {
  const canonical = urlFor(a);
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.h1,
    description: a.desc,
    datePublished: a.date,
    dateModified: a.date,
    image: [imgFor(a, 880)],
    author: { "@type": "Organization", name: BRAND, url: BASE },
    publisher: { "@type": "Organization", name: BRAND, logo: { "@type": "ImageObject", url: `${BASE}/assets/img/logo.png` } },
    mainEntityOfPage: canonical,
    articleSection: a.category,
    keywords: a.kw.split(",").map(s => s.trim()),
    isPartOf: { "@id": `${BASE}/blog.html` }
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: a.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
  };
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BASE}/index.html` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE}/blog.html` },
      { "@type": "ListItem", position: 3, name: a.h1, item: canonical }
    ]
  };
  const isInfo = a.cluster === "info";
  const imgName = isInfo ? heroName(a) : a.image;
  const imgExt = isInfo ? infoExt(imgName) : ".webp";
  const ogTypeForExt = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
  const preloadImage = isInfo ? {
    href: `/assets/img/${imgName}${imgExt}`,
    srcset: imgExt === ".webp" ? `/assets/img/${imgName}-640.webp 640w, /assets/img/${imgName}-960.webp 960w, /assets/img/${imgName}.webp 1200w` : "",
    sizes: "(max-width:620px) 94vw, 1000px"
  } : undefined;
  return head({
    title: `${a.title} | ${BRAND}`,
    desc: a.desc,
    kw: a.kw,
    canonical,
    type: "article",
    image: imgName,
    ogImage: isInfo ? `${BASE}/assets/img/${imgName}${imgExt}` : undefined,
    ogType: isInfo ? ogTypeForExt[imgExt] : undefined,
    ogWidth: isInfo ? 1200 : 880,
    ogHeight: isInfo ? 675 : 880,
    published: a.date,
    modified: a.date,
    section: a.category,
    articleLd,
    faqLd,
    crumbLd,
    preloadImage
  }) + (a.theme ? `\n<link rel="stylesheet" href="/assets/css/blog-themes.css">` : "");
}

/* The newer themed guides carry wide comparison tables. A scroll container
   keeps them inside the mobile viewport without restyling the table itself;
   unthemed (older) pages are emitted exactly as before. */
const scrollTables = a => a.theme
  ? String(a.body).replace(/<table[\s\S]*?<\/table>/g, m => `<div class="bt-scroll">${m}</div>`)
  : a.body;

function articleMain(a) {
  const faq = a.faqs.map(f => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n");
  const related = a.related.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("\n");
  const themed = a.theme ? ` class="bt" data-theme="${esc(a.theme)}"` : "";
  const band = a.theme
    ? `<div class="bt-band"><span class="bt-dot" aria-hidden="true"></span><span>${esc(a.themeLabel || a.category)}</span><span class="bt-hint">${esc(a.themeHint || "")}</span></div>`
    : "";
  return `<div${themed}><div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/blog.html">Blog</a><span aria-hidden="true">›</span><span>${esc(a.category)}</span></nav></div>
<article class="wrap" style="padding-top:16px">
  ${band}
  <div class="sec-head"><span class="eyebrow">${esc(a.category)} · ${a.date} · ${a.read} min read</span>
  <h1>${esc(a.h1)}</h1><p class="muted" style="max-width:720px;margin-inline:auto">${esc(a.desc)}</p></div>
  <div style="border-radius:24px;overflow:hidden;border:1px solid var(--line);margin-bottom:34px">${imageSet(a, a.imageAlt, "(max-width:960px) 92vw,1000px")}</div>
  <div class="article-body">
    <p><b>Short answer:</b> ${esc(a.intro)}</p>
    ${scrollTables(a)}
    ${officialBox(a.slug)}
    <h2 id="faq">Frequently asked questions</h2>
    ${faq}
    <div class="cta-band" style="margin:40px 0"><h2 style="font-size:1.35rem">${esc(a.cta.h)}</h2><p class="muted">${esc(a.cta.p)}</p><div class="hero-cta" style="justify-content:center"><a class="btn btn-wa btn-lg" href="${a.cta.href}">${esc(a.cta.label)}</a><a class="btn btn-lg btn-ghost" href="/tools/index.html">Browse free tools</a></div></div>
    <h2 id="related">Related guides</h2>
    <ul>${related}</ul>
    <p class="hint">Published ${a.date} by ${BRAND}, Lahore. This is general information, not legal, tax or financial advice. Confirm current rules with the relevant authority or a qualified professional.</p>
  </div>
</article></div>`;
}

/* The info cluster shares the blog shell but gets a stronger 3D treatment:
   a "short answer" box, an official-links box, an accordion FAQ and a
   branded CTA that always points back to Wafa Smart Tech. */
function infoMain(a) {
  const official = (a.official || []).map(([l, u]) =>
    `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${esc(l)}</a></li>`).join("");
  const faq = a.faqs.map(f =>
    `<details class="faq3d"><summary>${esc(f.q)}</summary><div class="faq3d-a">${esc(f.a)}</div></details>`).join("\n");
  const related = a.related.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("\n");
  const wa = "https://wa.me/923246627054?text=" + encodeURIComponent("Assalam o Alaikum Wafa Smart Tech — mujhe website, tools ya services ke bare me maloomat chahiye.");
  return `<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/blog.html">Blog</a><span aria-hidden="true">›</span><span>${esc(a.category)}</span></nav></div>
<div class="wrap page-head" style="text-align:center">
  <span class="eyebrow">${esc(a.category)} · ${a.date} · ${a.read} min read</span>
  <h1>${esc(a.h1)}</h1>
  <p class="muted" style="max-width:760px;margin-inline:auto">${esc(a.desc)}</p>
</div>
<div class="wrap" style="max-width:1000px;border-radius:22px;overflow:hidden;border:1px solid var(--w3d-line,#243)">${infoImg(a, a.imageAlt, true, "(max-width:620px) 94vw, 1000px")}</div>
${creditLine(a)}
<div class="wrap" style="max-width:820px;margin-top:26px">
  <div class="box3d box3d--green" style="padding:16px 18px;border-radius:18px;border:1px solid"><p style="margin:0"><b style="color:#7ff0ae">Short answer:</b> ${esc(a.intro)}</p></div>
</div>
<article class="wrap article-body" style="margin-top:24px">
  ${a.body}
  ${official ? `<div class="box3d box3d--blue" style="padding:16px 18px;border-radius:16px;border:1px solid;margin:24px 0"><h2 id="provider-links" style="margin-top:0">Official websites</h2><ul style="margin:0;padding-inline-start:22px">${official}</ul><p class="hint" style="margin:10px 0 0">Always confirm on the official site — this is general information, not a government service.</p></div>` : ""}
  <h2 id="faq">Frequently asked questions</h2>
  <div class="faq3d">${faq}</div>
  <h2 id="related">Related guides</h2>
  <ul>${related}</ul>
  <div class="cta3d" style="margin:32px 0">
    <h2>${esc(a.cta.h)}</h2>
    <p>${esc(a.cta.p)}</p>
    <div class="btn3d-row">
      <a class="btn3d btn3d--gold" href="${a.cta.href}">${esc(a.cta.label)}</a>
      <a class="btn3d btn3d--green" href="${wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a class="btn3d btn3d--ghost" href="/index.html">wafasmart.tech</a>
    </div>
    <p style="margin:14px 0 0;font-size:.78rem;color:#8b99b6">Yeh guide <b style="color:#ffd166">Wafa Smart Tech</b> (Lahore) ne publish ki hai. Website design, SEO, AI chatbot aur 36+ free online tools ke liye <a href="/index.html" style="color:#ffd166">wafasmart.tech</a> par jayein.</p>
  </div>
  <p class="hint">Published ${a.date} by ${BRAND}, Lahore. General information only — raqam aur rules badalte rehte hain. Confirm current details on the official portal.</p>
</article>
<script>(function(){var d=document,h=d.querySelector(".hdr"),b=d.querySelector(".burger"),n=d.querySelector(".nav-links"),t=false;function s(){if(t)return;t=true;requestAnimationFrame(function(){if(h)h.classList.toggle("scrolled",window.scrollY>24);var e=d.documentElement;e.style.setProperty("--sp",(e.scrollTop/(e.scrollHeight-e.clientHeight)*100)+"%");t=false;});}window.addEventListener("scroll",s,{passive:true});s();if(b&&n){b.addEventListener("click",function(){b.classList.toggle("on");n.classList.toggle("open");});n.addEventListener("click",function(e){if(e.target.closest("a")){b.classList.remove("on");n.classList.remove("open");}});}d.querySelectorAll("[data-wa-msg]").forEach(function(a){var m=a.getAttribute("data-wa-msg");if(!m)return;var num=a.getAttribute("data-wa")||"923246627054";a.href="https://wa.me/"+num+"?text="+encodeURIComponent(m.replace("{page}",location.pathname));a.target="_blank";a.rel="noopener";});d.querySelectorAll(".faq3d").forEach(function(w){var x=[].slice.call(w.querySelectorAll("details"));x.forEach(function(y){y.addEventListener("toggle",function(){if(!y.open)return;x.forEach(function(o){if(o!==y)o.open=false;});});});});})();</script>`;
}

function card(a) {
  const href = `/blog/${a.slug}.html`;
  const pic = a.cluster === "info"
    ? infoImg(a, a.imageAlt)
    : imageSet(a, a.imageAlt, "(max-width:620px) 92vw,(max-width:900px) 46vw,560px").replace('decoding="async"', 'loading="lazy" decoding="async"');
  return `<a class="svc-card" style="display:block" href="${href}" data-tilt="7"><div class="svc-shine"></div><div class="svc-img">${pic}<span class="svc-badge">${esc(a.category)} · ${a.date} · ${a.read} min</span></div><div class="svc-body"><h3>${esc(a.h1)}</h3><p class="svc-desc">${esc(a.desc)}</p><span class="kb">Read article →</span></div></a>`;
}

function group(title, items) {
  return `<h2 style="margin:34px 0 14px">${esc(title)}</h2><div class="grid c2">${items.map(card).join("")}</div>`;
}

/* ---------- premium blog index (index-only markup: .bi-* + home tokens) ---------- */
const UR = {
  /* hero */
  "Guides & numbers": "گائیڈز اور اعداد و شمار",
  "updated": "اپ ڈیٹ",
  "Practical 2026 guides for Pakistan's schemes, bills and business software.": "پاکستان کی اسکیموں، بلوں اور بزنس سوفٹ ویئر کے عملی ۲۰۲۶ گائیڈز۔",
  "Every guide tells you exactly what to do, what it costs and which official portal to check yourself. New articles are added every week.": "ہر گائیڈ بالکل بتاتی ہے کہ کیا کرنا ہے، کتنی لاگت ہے اور خود چیک کرنے کے لیے کون سا سرکاری پورٹل کھولنا ہے۔ ہر ہفتے نئے مضمون شامل ہوتے ہیں۔",
  "Search all guides": "تمام گائیڈز تلاش کریں",
  "Search": "تلاش",
  "Guides published": "گائیڈز شائع شدہ",
  "Clear": "صاف کریں",
  "topics": "عنوانات",
  "guides": "گائیڈز",
  "min read": "منٹ مطالعہ",
  "Latest": "تازہ ترین",
  "Read guide": "گائیڈ پڑھیں",
  "Topic": "عنوان",
  "All guides": "تمام گائیڈز",
  "Browse by topic": "عنوان کے لحاظ سے دیکھیں",
  "Open this topic": "یہ عنوان کھولیں",
  "Show all topics": "تمام عنوانات دکھائیں",
  "results": "نتائج",
  "result": "نتیجہ",
  "for": "کے لیے",
  "No guide matches": "کوئی گائیڈ میل نہیں کھاتی",
  "Try a shorter word like bisp, solar or POS.": "چھوٹا لفظ آزمائیں جیسے bisp، solar یا POS۔",
  "Grouped by topic": "عنوان کے حساب سے گروپ شدہ",
  "Need a specific guide?": "کیا آپ کو کسی خاص گائیڈ کی ضرورت ہے؟",
  "Tell us what you are stuck on.": "بتائیں آپ کنفیوز کہاں ہیں۔",
  "Send the question on WhatsApp. If it is useful to other people we publish it as a guide — and if you need it solved today, we can build the tool or site instead.": "سوال واٹس ایپ پر بھیجیں۔ اگر وہ دوسروں کے کام آئے تو ہم اسے گائیڈ کی صورت شائع کرتے ہیں — اور اگر آج ہی حل چاہیے تو ہم ٹول یا ویب سائٹ بنا دیتے ہیں۔",
  "Ask for a guide": "گائیڈ کی درخواست کریں",
  "Browse services": "سروسز دیکھیں",
  /* group titles */
  "Trending in Pakistan 2026": "پاکستان میں مقبول ۲۰۲۶",
  "Business software buying guides": "بزنس سوفٹ ویئر خریداری گائیڈز",
  "Hacked website recovery": "ہیک شدہ ویب سائٹ بحالی",
  "Government schemes & welfare cards": "سرکاری اسکیمیں اور وظیفہ کارڈز",
  "BISP & Ehsaas payments": "بِسپ اور احسان ادائیگیاں",
  "Citizen services": "شہری خدمات",
  "Bills & documents": "بل اور دستاویزات",
  "SIM & mobile network checks": "سیم اور موبائل نیٹ ورک چیک",
  "Web, hosting & freelancer guides": "ویب، ہوسٹنگ اور فریلنسرز گائیڈز",
  "Money, jobs & earning": "پیسہ، روزگار اور کمائی",
  "Pakistan tools & calculators": "پاکستان ٹولز اور کیلکولیٹرز",
  "UAE VAT guides": "متحدہ عرب امارات کی ویٹ گائیڈز",
  "Construction & materials": "تعمیر اور سامان",
  "Sports & apps": "کھیل اور ایپس",
  "AI assistants and earning guides": "اے آئی اسسٹنٹ اور کمائی گائیڈز",
  "Real estate digital growth": "رِیل اسٹیٹ ڈیجیٹل گروتھ",
  "Travel & booking systems": "ٹریول اور بکنگ سسٹمز",
  "Retail, e-commerce & ERP": "ریٹیل، ای کامرس اور اے آر پی",
  "AI agents & automation": "اے آئی ایجنٹس اور آٹومیشن",
  "Web, SEO & ads strategy": "ویب، اِس ای او اور اے ڈز اسٹریٹیجی",
  /* kickers */
  "Updated this month": "اس ماہ اپ ڈیٹ",
  "Buy with confidence": "اطمینان سے خریدیں",
  "Site security": "سائٹ سیکیورٹی",
  "Government programmes": "سرکاری پروگرام",
  "Cash transfers": "نقد منتقلی",
  "Official procedures": "سرکاری طریقہ کار",
  "Pay & verify": "ادائیگی اور تصدیق",
  "Telecom": "ٹیلی کام",
  "Domains & hosting": "ڈومین اور ہوسٹنگ",
  "Money & work": "پیسہ اور کام",
  "Everyday tools": "روزمرہ ٹولز",
  "UAE compliance": "یو اے ای تعمیل",
  "Build & cost": "تعمیر اور لاگت",
  "Watch & install": "دیکھیں اور انسٹال کریں",
  "AI & earning": "اے آئی اور کمائی",
  "Digital growth": "ڈیجیٹل گروتھ",
  "Travel systems": "ٹریول سسٹم",
  "Run the counter": "کانٹر چلائیں",
  "Automate the repeat": "دہرائیں والے کام خودکار کریں",
  "Reach & rank": "پہنچ اور رینکنگ",
  "Fresh": "تازہ",
  /* featured cards keep their own English copy; only chrome strings switch */
  "Free Demo": "فری ڈیمو",
  "Start Your Project": "اپنا پروجیکٹ شروع کریں"
};
const L = (en, ur) => `<span data-en="${esc(en)}" data-ur="${esc(ur || UR[en] || en)}">${esc(en)}</span>`;
/* plain text for attributes: the home bundle applies the saved language to
   [data-en]/[data-ur] but not to placeholders, so mirror it when a stored
   preference is visible at build time (a normal Node run has no localStorage) */
const escAttr = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const SAVED_LANG = typeof localStorage !== "undefined" && localStorage.getItem ? (localStorage.getItem("wafa_lang_2026") || "en") : "en";
const LT = (en, ur) => escAttr(SAVED_LANG === "ur" ? (ur || UR[en] || en) : en);
const BI_ICON = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M8 7h8M8 11h6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>'
};
const biIcon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BI_ICON[n]}</svg>`;

/* one cover per topic, so an article page's hero image never appears here */
const biCover = a => "blog-" + (IMAGE_MAP[a.slug] || "gov-scheme");
/* index-side accent: reuse the article theme when the guide declares one */
const biTopic = a => a.theme || ({
  "Business Software": "software",
  "Website Recovery": "security",
  "Web & Hosting": "web",
  "Free Domain & Hosting": "web",
  "Construction & Materials": "build",
  "UAE VAT": "tax"
}[a.category] || "gov");
/* search haystack: title, keywords, category, topic — nothing invented */
const biHay = a => [a.h1, a.kw, a.category, biTopic(a), a.slug.replace(/-/g, " ")].join(" ").toLowerCase();

function biCard(a) {
  const img = biCover(a);
  const topic = biTopic(a);
  return `<a class="bi-card w-reveal" data-tilt data-g="${esc(topic)}" data-t="${esc(a.h1.toLowerCase())}" data-k="${esc(biHay(a))}" href="/blog/${a.slug}.html">
    <span class="bi-media"><img src="/assets/img/${img}-480.webp" srcset="/assets/img/${img}-320.webp 320w, /assets/img/${img}-480.webp 480w, /assets/img/${img}-640.webp 640w" fetchpriority="low" sizes="(max-width:620px) 90vw,(max-width:1000px) 46vw,360px" alt="" width="480" height="300" loading="lazy" decoding="async"><span class="bi-ribbon"><span class="dot" aria-hidden="true"></span>${L(a.category)}</span></span>
    <span class="bi-body">
      <span class="bi-meta"><span>${L("Topic")} ${esc(topic)}</span><span class="read">${biIcon("clock")}${a.read} ${L("min read")}</span></span>
      <b class="bi-title">${esc(a.h1)}</b>
      <small class="bi-sum">${esc(a.desc)}</small>
      <span class="bi-go">${L("Read guide")}${biIcon("arrow")}</span>
    </span>
  </a>`;
}

function biGroup(id, kicker, title, list) {
  if (!list.length) return "";
  const topic = biTopic(list[0]);
  const cv = SEC_H["bgroup-" + id];
  return `<section class="bi-group bi" data-bi-group="${id}" data-topic="${esc(topic)}"${cv ? ` data-cv style="--ci-h:${cv}px"` : ""}>
  <div class="bi-ghead">
    <div><span class="w-kicker">${L(kicker)}</span><h2>${L(title)}</h2></div>
    <span class="bi-gcount"><span class="dot" aria-hidden="true"></span>${list.length} ${L("guides")}</span>
  </div>
  <div class="bi-grid">${list.map(biCard).join("")}</div>
</section>`;
}

function blogMain() {
  const by = cat => articles.filter(a => a.category === cat);
  const groups = [
    ["trending", "Updated this month", "Trending in Pakistan 2026", by("Trending 2026")],
    ["software", "Buy with confidence", "Business software buying guides", by("Business Software")],
    ["recovery", "Site security", "Hacked website recovery", by("Website Recovery")],
    ["schemes", "Government programmes", "Government schemes & welfare cards", by("Govt Schemes")],
    ["bisp", "Cash transfers", "BISP & Ehsaas payments", by("BISP & Ehsaas")],
    ["citizen", "Official procedures", "Citizen services", by("Citizen Services")],
    ["bills", "Pay & verify", "Bills & documents", by("Bills & Documents")],
    ["sim", "Telecom", "SIM & mobile network checks", by("SIM & Telecom").concat(by("Telecom & Mobile"))],
    ["web", "Domains & hosting", "Web, hosting & freelancer guides", by("Web & Hosting").concat(by("Free Domain & Hosting"))],
    ["money", "Money & work", "Money, jobs & earning", by("Money & Jobs")],
    ["pak", "Everyday tools", "Pakistan tools & calculators", by("Pakistan Tools")],
    ["uae", "UAE compliance", "UAE VAT guides", by("UAE VAT")],
    ["build", "Build & cost", "Construction & materials", by("Construction & Materials")],
    ["apps", "Watch & install", "Sports & apps", by("Sports & Apps")],
    ["realty", "Digital growth", "Real estate digital growth", by("Real Estate Digital Growth")],
    ["trav", "Travel systems", "Travel & booking systems", by("Travel & Booking Systems")],
    ["retail", "Run the counter", "Retail, e-commerce & ERP", by("Retail, E-Commerce & ERP")],
    ["agents", "Automate the repeat", "AI agents & automation", by("AI Agents & Automation")],
    ["ads", "Reach & rank", "Web, SEO & ads strategy", by("Web, SEO & Ads Strategy")]
  ].filter(g => g[3].length);
  /* the two standing AI/earning features are part of the index, not a category */
  const aiGroup = ["ai", "AI & earning", "AI assistants and earning guides", featured];
  const allGroups = groups.concat([aiGroup]);
  const total = articles.length + featured.length;
  const chips = [["all", "All guides", "gov"]].concat(allGroups.map(g => {
    const topic = g[0] === "ai" ? "jobs" : biTopic(g[3][0]);
    return [g[0], g[2], topic];
  }));
  const latest = articles.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 6);
  const q = QUERY.q;
  const searching = !!q;
  const activeTopic = searching ? "all" : (QUERY.topic || "all");
  const chipHTML = chips.map(([id, label, topic]) => {
    const count = id === "all" ? total : (id === "ai" ? featured.length : (groups.find(g => g[0] === id) || [, , , []])[3].length);
    const on = activeTopic === id;
    return `<a class="bi-chip${on ? " on" : ""}" data-topic="${esc(topic)}" data-bi-filter="${id}" href="?topic=${id}" role="button" aria-pressed="${on ? "true" : "false"}"><span class="dot" aria-hidden="true"></span>${L(label)}<em>${count}</em></a>`;
  }).join("");
  const hitList = searching
    ? articles.concat(featured).filter(a => biHay(a).indexOf(q) > -1)
    : [];
  const hitsPanel = `<div class="bi-hits" id="bi-hits"${searching ? "" : " hidden"}>
  <div class="bi-ghead">
    <div><span class="w-kicker">${L("Search")}</span><h2>${hitList.length} ${hitList.length === 1 ? L("result") : L("results")}</h2></div>
    <span class="bi-gcount"><span class="dot" aria-hidden="true"></span>&quot;${esc(q)}&quot;</span>
  </div>
  <div class="bi-grid" id="bi-hit-grid">${hitList.map(biCard).join("")}</div>
  <p class="bi-empty" id="bi-empty"${hitList.length ? " hidden" : ""}>${L("No guide matches")} — ${L("Try a shorter word like bisp, solar or POS.")}</p>
</div>`;
  return `<section class="bi bi-hero w-page-hero" data-topic="gov">
  <div class="w-wrap">
    <span class="w-eyebrow w-lcp">${L("Guides & numbers")} · ${L("updated")} ${esc(TODAY)}</span>
    <h1 class="w-lcp">${L("Practical 2026 guides for Pakistan's schemes, bills and business software.")}</h1>
    <p class="bi-lead w-float w-reveal">${L("Every guide tells you exactly what to do, what it costs and which official portal to check yourself. New articles are added every week.")}</p>
    <ul class="bi-stats w-reveal">
      <li>${biIcon("book")}<b>${articles.length}</b>${L("guides")}</li>
      <li>${biIcon("layers")}<b>${allGroups.length}</b>${L("topics")}</li>
      <li>${biIcon("clock")}${L("updated")} ${esc(TODAY)}</li>
    </ul>
    <div class="bi-tools">
      <form class="bi-search" id="bi-search-form" action="/blog.html" method="get" role="search">
        <span class="si">${biIcon("search")}</span>
        <label class="w-sr" for="bi-q">${L("Search all guides")}</label>
        <input id="bi-q" name="q" type="search" inputmode="search" autocomplete="off" maxlength="80" placeholder="${LT("Search all guides")}" value="${esc(q)}">
        <button class="bi-clear" id="bi-clear" type="reset">${L("Clear")}</button>
        <noscript><button class="bi-clear" type="submit">${L("Search")}</button></noscript>
      </form>
      <p class="bi-count" id="bi-count">${L("Guides published")} · ${total} ${L("guides")} · ${allGroups.length} ${L("topics")}</p>
      <nav class="bi-chips" aria-label="${LT("Browse by topic")}">
        <span class="w-sr">${L("Grouped by topic")}</span>
        ${chipHTML}
      </nav>
    </div>
  </div>
</section>

<section class="bi w-sec tight" id="bi-latest"${searching ? " hidden" : ""}>
  <div class="w-wrap">
    <div class="w-head left w-reveal"><span class="w-kicker">${L("Fresh")}</span><h2>${L("Latest")} ${L("guides")}</h2></div>
    <div class="bi-grid">${latest.map(biCard).join("")}</div>
  </div>
</section>

<section class="bi w-sec tight">
  <div class="w-wrap">
    ${hitsPanel}
    ${allGroups.map(g => biGroup(g[0], g[1], g[2], g[3])).join("\n    ")}
  </div>
</section>

<section class="bi w-sec tight">
  <div class="w-wrap">
    <div class="w-recover w-reveal">
      <div class="w-recover-grid">
        <div>
          <span class="w-kicker">${L("Need a specific guide?")}</span>
          <h3>${L("Tell us what you are stuck on.")}</h3>
          <p class="w-float">${L("Send the question on WhatsApp. If it is useful to other people we publish it as a guide — and if you need it solved today, we can build the tool or site instead.")}</p>
          <div class="w-cta-row" style="justify-content:flex-start">
            <a class="w-btn w-btn-gold" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20I%20need%20a%20guide%20on%20...">${L("Ask for a guide")}</a>
            <a class="w-btn w-btn-ghost" href="/services.html">${L("Browse services")}</a>
          </div>
        </div>
        <div class="w-recover-list">
          <a href="/blog/hacked-website-recovery-pakistan.html"><span class="ri">!</span><div><b>Website hacked?</b><span>Clean it, secure it and bring your rankings back.</span></div></a>
          <a href="/blog/pos-software-price-pakistan-2026.html"><span class="ri">POS</span><div><b>What POS software really costs</b><span>Fixed prices and what to avoid paying for.</span></div></a>
          <a href="/blog/erp-software-small-business-pakistan-2026.html"><span class="ri">ERP</span><div><b>ERP for small businesses</b><span>When an ERP pays for itself — and when it does not.</span></div></a>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

function blogHead() {
  const noLegacy = true;
  const all = [...articles, ...featured];
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Wafa Smart Tech guides",
    itemListElement: all.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a.h1, url: `${BASE}/blog/${a.slug}.html` }))
  };
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BASE}/index.html` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE}/blog.html` }
    ]
  };
  const h = head({
    legacy: false,
    title: "Blog — Trending Schemes, POS/ERP & Web Guides 2026 | Wafa Smart Tech",
    desc: "2026 Pakistan guides: Rs10,000 scheme, fuel subsidy, Sehat Card and laptop checks, POS, ERP, school and travel software prices, hosting and freelancing.",
    kw: "maryam nawaz 10000 scheme, pm fuel relief scheme, petrol subsidy check, sehat card check, punjab laptop scheme, pos software price pakistan, erp software pakistan, travel agency website, school management software, free vs paid hosting, sim number check code, bisp 8171 check, kisan card check, electricity bill check, free domain guide",
    canonical: `${BASE}/blog.html`,
    type: "website",
    image: "og-cover",
    ogWidth: 1200,
    ogHeight: 630,
    listLd,
    crumbLd
  });
  /* Index-only head tweaks (article pages never see these):
     · the home theme colour so the browser chrome matches the new design
     · noindex on a ?q=/&topic= view so filtered copies cannot dilute the index
     · the js class so reveal animations stay JS-gated (no-JS shows everything)
     · the index-only stylesheet, linked after the home sheet it extends       */
  return h
    .replace('<meta name="theme-color" content="#071a16">', '<meta name="theme-color" content="#070B16">')
    .replace('<meta name="robots" content="index,follow,max-image-preview:large">',
      `<meta name="robots" content="${QUERY.q || QUERY.topic ? "noindex,follow,max-image-preview:large" : "index,follow,max-image-preview:large"}">`)
    + `\n<script>document.documentElement.classList.add("js")</script>\n`
    + (INDEX_ASSETS.css ? `<link rel="stylesheet" href="${INDEX_ASSETS.css}">\n` : "");
}

function writePage(file, headHtml, mainHtml, shell) {
  headHtml = stripVerify(headHtml);
  mainHtml = stripVerify(mainHtml);
  const bodyStart = shell.indexOf("<body");
  const mainStart = shell.indexOf('<main id="main">');
  const mainEnd = shell.indexOf("</main>") + "</main>".length;
  const bodyPrefix = shell.slice(bodyStart, mainStart);
  const bodySuffix = shell.slice(mainEnd);
  const html = `<!doctype html>
<html lang="en" dir="ltr" data-page="${file}">
<head>
${headHtml}
</head>
${bodyPrefix}<main id="main">
${mainHtml}
</main>${bodySuffix}`;
  fs.writeFileSync(path.join(OUT, file), html);
}

function updateSitemap() {
  const p = path.join(OUT, "sitemap.xml");
  let xml = fs.readFileSync(p, "utf8");

  // Drop any previously generated block (indented or not).
  xml = xml.replace(/[ \t]*<!-- BLOG-GUIDES -->[\s\S]*?<!-- \/BLOG-GUIDES -->\n?/, "");

  // The deployed sitemap may not contain the TOOLS marker, so make the
  // insertion point explicit: before </urlset> when no marker is found.
  const urls = articles.map(urlFor);
  const wanted = new Set(urls);

  // Remove existing <url> entries for these slugs so the generated block is
  // the single source of truth (prevents duplicates on re-runs).
  xml = xml.replace(/[ \t]*<url>[\s\S]*?<\/url>\n?/g, (entry) => {
    const loc = (entry.match(/<loc>([^<]+)<\/loc>/) || [])[1];
    return loc && wanted.has(loc) ? "" : entry;
  });

  const block = `  <!-- BLOG-GUIDES -->\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${u}"/><xhtml:link rel="alternate" hreflang="ur" href="${u}"/><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join("\n")}\n  <!-- /BLOG-GUIDES -->\n`;

  if (xml.includes("  <!-- TOOLS -->")) {
    xml = xml.replace("  <!-- TOOLS -->", block + "  <!-- TOOLS -->");
  } else {
    xml = xml.replace(/<\/urlset>\s*$/, block + "</urlset>\n");
  }

  xml = xml.replace(/<loc>https:\/\/wafasmart\.tech\/blog\.html<\/loc><lastmod>[^<]+<\/lastmod>/, `<loc>${BASE}/blog.html</loc><lastmod>${TODAY}</lastmod>`);
  fs.writeFileSync(p, xml);

  const missing = urls.filter(u => !xml.includes(`<loc>${u}</loc>`));
  if (missing.length) throw new Error(`sitemap missing ${missing.length} blog URLs, e.g. ${missing[0]}`);
}

/* The blog index is also written for filtered views (blog/search/<slug>.html)
   so the hero search box and the topic chips stay real links when JavaScript
   is off. Nothing here touches an article page. */
const argv = process.argv.slice(2);
const argOf = name => {
  const i = argv.indexOf(name);
  return i > -1 && argv[i + 1] !== undefined ? argv[i + 1] : "";
};
const QUERY = (() => {
  const raw = argOf("--query") || "";
  const params = new URLSearchParams(raw.includes("=") ? raw : "q=" + raw);
  const q = String(params.get("q") || "").trim().toLowerCase().slice(0, 60);
  const topic = String(params.get("topic") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30);
  return { q, topic };
})();

function build() {
  fs.mkdirSync(BLOG, { recursive: true });
  INDEX_ASSETS = emitIndexAssets();
  const THEME_CSS = path.join(__dirname, "src", "blog-themes.css");
  if (fs.existsSync(THEME_CSS)) {
    fs.mkdirSync(path.join(OUT, "assets", "css"), { recursive: true });
    fs.copyFileSync(THEME_CSS, path.join(OUT, "assets", "css", "blog-themes.css"));
  }
  // Read the shell from a pristine snapshot so repeated runs stay stable while
  // still allowing per-page script tweaks below.
  const SHELL = path.join(__dirname, "blog", "_shell.html");
  const shell = fs.readFileSync(fs.existsSync(SHELL) ? SHELL : path.join(OUT, "blog.html"), "utf8");
  /* Only the blog index is inside the home-redesign scope. Article pages keep
     the pre-redesign header/footer snapshot in _shell-article.html so their
     design is untouched by the index work. */
  const ART_SHELL = path.join(__dirname, "blog", "_shell-article.html");
  const artShell = withFX(fs.existsSync(ART_SHELL) ? fs.readFileSync(ART_SHELL, "utf8") : shell);

  // Info pages are CSS-only 3D. main.js / 3d.js are unused there and were the
  // main long tasks on mobile, so drop them. i18n.js is only needed when the
  // visitor switches to Urdu, so lazy-load it on demand (or immediately when
  // Urdu was saved) with a tiny inline loader.
  const I18N_LOADER = `<script>(function(){function go(){if(window.__wstI18nOn)return;window.__wstI18nOn=1;var s=document.createElement("script");s.src="/assets/js/i18n.js";s.onload=function(){var f=window.__wstI18nThen;window.__wstI18nThen=null;if(f)f();};document.head.appendChild(s);}var l=null;try{l=localStorage.getItem("wst.lang");}catch(e){}if(l==="ur"){go();return;}var b=document.querySelector("#lang-toggle");if(b){b.addEventListener("click",function(e){if(window.__wstI18nOn)return;window.__wstI18nThen=function(){var q=document.querySelector("#lang-toggle");if(q)q.click();};e.preventDefault();e.stopImmediatePropagation();go();},true);}})();</script>`;
  const infoShell = artShell
    .replace(/\s*<script src="\/assets\/js\/3d\.js"[^>]*><\/script>/, "")
    .replace(/\s*<script src="\/assets\/js\/main\.js"[^>]*><\/script>/, "")
    .replace(/\s*<script src="\/assets\/js\/i18n\.js"[^>]*><\/script>/, "\n" + I18N_LOADER);

  // The blog index needs nav + scroll + WhatsApp links + reveal + tilt, but not
  // the canvas/counters/slider work in main.js, and not 3d.js. Use a tiny inline
  // script instead of main.js, and lazy-load i18n.js like the info pages.
  const INDEX_SCRIPT = `<script>(function(){var D=document,W=window,h=D.querySelector(".hdr"),sc=false;function onScroll(){if(sc)return;sc=true;requestAnimationFrame(function(){if(h)h.classList.toggle("scrolled",W.scrollY>24);var e=D.documentElement;e.style.setProperty("--sp",(e.scrollTop/(e.scrollHeight-e.clientHeight)*100)+"%");sc=false;});}W.addEventListener("scroll",onScroll,{passive:true});onScroll();var b=D.querySelector(".burger"),n=D.querySelector(".nav-links");if(b&&n){b.addEventListener("click",function(){b.classList.toggle("on");n.classList.toggle("open");});n.addEventListener("click",function(e){if(e.target.closest("a")){b.classList.remove("on");n.classList.remove("open");}});}D.querySelectorAll("[data-wa-msg]").forEach(function(a){var m=a.getAttribute("data-wa-msg");if(!m)return;var num=a.getAttribute("data-wa")||"923246627054";a.href="https://wa.me/"+num+"?text="+encodeURIComponent(m.replace("{page}",D.title));a.target="_blank";a.rel="noopener";});var rv=D.querySelectorAll(".rv");if("IntersectionObserver"in W){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);}});},{threshold:.12,rootMargin:"0px 0px -40px 0px"});rv.forEach(function(e){io.observe(e);});}else rv.forEach(function(e){e.classList.add("in");});var bf=document.querySelectorAll("[data-bfilter]"),bg=document.querySelectorAll("[data-bgroup]");if(bf.length){bf.forEach(function(b){b.addEventListener("click",function(){bf.forEach(function(x){x.classList.remove("on")});b.classList.add("on");var f=b.getAttribute("data-bfilter");bg.forEach(function(g){g.hidden=!(f==="all"||g.getAttribute("data-bgroup")===f)});var lat=document.getElementById("latest");if(lat)lat.hidden=f!=="all";});});}if(W.matchMedia&&W.matchMedia("(hover:hover) and (pointer:fine)").matches){D.querySelectorAll(".svc-card,.pf-card").forEach(function(c){var k=parseFloat(c.dataset.tilt||"7");c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty("--ry",(x*k)+"deg");c.style.setProperty("--rx",(-y*k)+"deg");});c.addEventListener("pointerleave",function(){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg");});});}})();</script>`;
  const indexShell = (shell.indexOf("main.js") > -1
    ? shell
        .replace(/\s*<script src="\/assets\/js\/3d\.js"[^>]*><\/script>/, "")
        .replace(/\s*<script src="\/assets\/js\/main\.js"[^>]*><\/script>/, "\n" + INDEX_SCRIPT)
        .replace(/\s*<script src="\/assets\/js\/i18n\.js"[^>]*><\/script>/, "\n" + I18N_LOADER)
        /* the main.js variant carries the old data-bfilter / #latest logic and
           an .svc-card tilt loop — neither exists on the new index, so drop
           those two blocks and let blog-index.js own the filtering          */
        .replace(/var bf=document\.querySelectorAll\("\[data-bfilter\]"\)[\s\S]*?if\(lat\)lat\.hidden=f!=="all";\}\);\}/g, "")
        .replace(/if\(W\.matchMedia&&W\.matchMedia\("\(hover:hover\) and \(pointer:fine\)"\)\.matches\)\{D\.querySelectorAll\("\.svc-card,\.pf-card"\)[\s\S]*?\}\}\)\(\);/g, "})();")
    /* the premium shell has no main.js: it carries no legacy script at all, so
       nothing is injected — home2026.js + blog-index.js own the behaviour     */
    : shell)
    /* The premium index needs none of that legacy script: it selects .hdr,
       .burger, .nav-links, .rv and [data-bfilter] — classes the new design
       does not use. home2026.js plus blog-index.js do the real work, so drop
       it here (article shells keep theirs untouched).                     */
    .replace(/<script>\(function\)\{var D=document,W=window,h=D\.querySelector\("\.hdr"\)[\s\S]*?<\/script>/g, "")
    /* Index-only chrome, applied to a local copy so article pages keep the
       shared shell byte-for-byte:
       · mark the footer "Guides" link as the current page (Blog is not in the
         primary nav) and give the skip-link target a tab stop
       · drop the dead legacy i18n loader and load the home bundle's hashed JS
       · append the index-only behaviour script next to the home bundle.       */
    .replace('<a href="/blog.html"><span data-en="Guides"', '<a href="/blog.html" aria-current="page"><span data-en="Guides"')
    /* the shell's own empty <main id="main"> anchor is replaced by writePage,
       so it must not be marked up here — doing so left a stray "</html<main" */
    .replace(/<script>\(function\)\{function go\(\)\{if\(window\.__wstI18nOn[\s\S]*?<\/script>/, "")
    .replace(/<script src="\/assets\/js\/home2026(?:\.[0-9a-f]{8})?\.js" defer><\/script>/,
      `<script src="${PREMIUM_JS}" defer></script>`)
    .replace("</body>", (INDEX_ASSETS.js ? `\n<script src="${INDEX_ASSETS.js}" defer></script>` : "") + "\n</body>");

  for (const a of articles) {
    writePage(`blog/${a.slug}.html`, articleHead(a), a.cluster === "info" ? infoMain(a) : articleMain(a), a.cluster === "info" ? infoShell : artShell);
  }
  writePage("blog.html", blogHead(), blogMain(), withFX(indexShell));
  /* no-JS fallback views: /blog/search/?q=&topic=. They carry a robots noindex
     (set in blogHead from QUERY) so only /blog.html is canonical. */
  if (QUERY.q || QUERY.topic) {
    const dir = path.join(BLOG, "search");
    fs.mkdirSync(dir, { recursive: true });
    writePage(path.join("blog", "search", "index.html"), blogHead(), blogMain(), indexShell);
  }
  updateSitemap();
  console.log(`built ${articles.length} blog articles + blog.html`);
  console.log(`sitemap updated: ${articles.length} guide URLs`);
}

build();

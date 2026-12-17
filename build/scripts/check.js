// QA gate: SEO coverage, duplicate titles, thin content, link integrity,
// secret leaks. Exits non-zero on failure.
// Sample/preview builds (demo*, previews/, fileen/, school1-2) are excluded
// from SEO gates — they are design templates, not indexed pages.
"use strict";
const fs = require("fs"), path = require("path");
const DIST = path.join(__dirname, "..", "..", "dist");
const { LANDING } = require(path.join(__dirname, "..", "src/data/landing.js"));
const { COURSES } = require(path.join(__dirname, "..", "src/data/courses.js"));

const htmls = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (p.endsWith(".html")) htmls.push(p); } })(DIST);

const SEO_SLUGS = new Set([...LANDING.map(x => x.slug), ...COURSES.map(x => x.slug)]);
const isSample = rel => /^(demo\d*\/|demo\d+.*\.html$|previews\/|fileen\/|school[12]\.html$)/.test(rel);
const isUtil = rel => /(^|\/)(404|offline|admin)\.html$/.test(rel);

const problems = [];
const stats = { links: 0, imgs: 0, jsonld: 0, ur: 0, checked: 0 };
const titles = new Map();
const descs = new Map();

function mainWords(html) {
  const m = html.match(/<main[\s\S]*?<\/main>/i);
  const src = m ? m[0] : html;
  return src
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim().split(" ").filter(Boolean).length;
}

for (const f of htmls) {
  const html = fs.readFileSync(f, "utf8");
  const rel = path.relative(DIST, f).replace(/\\/g, "/");
  const sample = isSample(rel);
  const util = isUtil(rel);
  const slug = rel.replace(/\.html$/, "");
  const seo = SEO_SLUGS.has(slug);

  if (!sample && !util) {
    stats.checked++;
    // SEO essentials
    for (const need of ["<title>", "name=\"description\"", "rel=\"canonical\"", "og:title", "og:image", "application/ld+json"]) {
      if (!html.includes(need)) problems.push(`${rel}: missing ${need}`);
    }
    const tm = html.match(/<title>([\s\S]*?)<\/title>/);
    const title = tm ? tm[1] : "";
    if (!title || title.length < 12 || title.length > 86) problems.push(`${rel}: title length ${title.length}`);
    if (seo && title.length > 60) problems.push(`${rel}: SEO title >60 (${title.length})`);
    if (title) {
      if (titles.has(title)) problems.push(`${rel}: duplicate title (also ${titles.get(title)})`);
      else titles.set(title, rel);
    }
    const md = html.match(/name="description" content="([^"]*)"/);
    if (!md) problems.push(`${rel}: missing meta description`);
    else {
      const d = md[1];
      if (d.length < 60 || d.length > (seo ? 155 : 200)) problems.push(`${rel}: desc length ${d.length}`);
      if (d) {
        if (descs.has(d)) problems.push(`${rel}: duplicate description (also ${descs.get(d)})`);
        else descs.set(d, rel);
      }
    }
    // one H1 per page (ignore code samples, editors and embedded templates)
    const h1src = html.replace(/<(script|style|pre|code|textarea|template)[\s\S]*?<\/\1>/gi, " ");
    const h1s = (h1src.match(/<h1[\s>]/g) || []).length;
    if (h1s !== 1) problems.push(`${rel}: H1 count ${h1s}`);
    // keywords meta is retired
    if (/<meta\s+name=["']keywords["']/i.test(html)) problems.push(`${rel}: legacy meta keywords present`);
    // thin content on landing + course pages
    if (seo) {
      const w = mainWords(html);
      if (w < 450) problems.push(`${rel}: thin content ${w} words (<450)`);
    }
    // structural sanity
    const bodySrc = html.replace(/<(script|style|pre|code|textarea|template)[\s\S]*?<\/\1>/gi, " ");
    if ((bodySrc.match(/<body/g) || []).length !== 1) problems.push(`${rel}: body count`);
    const prose = html.replace(/<(script|style|pre|code)[\s\S]*?<\/\1>/gi, " ");
    if (/>undefined</.test(prose) || prose.includes("[object")) problems.push(`${rel}: template leak (undefined/[object])`);
    // internal links + assets
    for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*?)(?:[#?][^"]*)?"/g)) {
      const u = m[1]; stats.links++;
      if (!fs.existsSync(path.join(DIST, u))) problems.push(`${rel}: broken → ${u}`);
    }
  }

  for (const m of html.matchAll(/<img[^>]*>/g)) {
    const tag = m[0]; stats.imgs++;
    if (!sample && !util && !/alt=/.test(tag)) problems.push(`${rel}: img missing alt`);
  }
  if (!sample && !util) stats.jsonld += (html.match(/application\/ld\+json/g) || []).length;
  stats.ur += (html.match(/data-ur=/g) || []).length;
}

// assets referenced from JS that must exist
for (const a of ["assets/js/main.js", "assets/js/i18n.js", "assets/js/admin.js", "assets/css/styles.css", "manifest.webmanifest", "sw.js", "sitemap.xml", "robots.txt", "llms.txt", "llms-full.txt", "assets/img/logo.webp", "assets/img/hero-ai-1280.webp", "assets/img/og-cover.jpg", "assets/data/content.json"])
  if (!fs.existsSync(path.join(DIST, a))) problems.push(`root: missing ${a}`);

// GEO / LLMO layer
(function geo() {
  // every JSON-LD block must be valid JSON; FAQPage at most one per page;
  // home + pricing must carry the ProfessionalService/OfferCatalog offer.
  for (const f of htmls) {
    const rel = path.relative(DIST, f).replace(/\\/g, "/");
    if (isSample(rel) || isUtil(rel)) continue;
    const html = fs.readFileSync(f, "utf8");
    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    let faq = 0, okCount = 0;
    for (const m of blocks) {
      let j = null;
      try { j = JSON.parse(m[1]); okCount++; } catch (e) { problems.push(`${rel}: invalid JSON-LD`); continue; }
      const types = Array.isArray(j["@type"]) ? j["@type"] : [j["@type"]];
      if (types.includes("FAQPage")) faq++;
    }
    if (faq > 1) problems.push(`${rel}: duplicate FAQPage (${faq})`);
    if (okCount === 0) problems.push(`${rel}: no valid JSON-LD`);
    if (rel === "index.html" || rel === "pricing.html") {
      const joined = JSON.stringify(blocks.map(m => { try { return JSON.parse(m[1]); } catch (e) { return null; } }));
      if (!joined.includes("#wsa-service")) problems.push(`${rel}: missing ProfessionalService/OfferCatalog GEO block`);
      if (!joined.includes('"priceCurrency":"PKR"')) problems.push(`${rel}: GEO offers missing PKR prices`);
      if (!html.includes('id="ai-pricing"')) problems.push(`${rel}: missing AI-quotable pricing section`);
    }
  }
  // llms.txt / llms-full.txt facts + internal link targets
  const llms = fs.readFileSync(path.join(DIST, "llms.txt"), "utf8");
  const llmsFull = fs.readFileSync(path.join(DIST, "llms-full.txt"), "utf8");
  for (const [name, txt, needs] of [
    ["llms.txt", llms, ["PKR 14,000", "PKR 20,000", "PKR 25,000", "llms-full.txt", "0324 6627054", "wafasmart.tech/sitemap.xml"]],
    ["llms-full.txt", llmsFull, ["PKR 12,000", "PKR 14,000", "PKR 20,000", "PKR 25,000", "50% advance", "terms.html", "https://fileen.store/", "https://masarumrahtaxi.com/"]]
  ]) {
    for (const n of needs) if (!txt.includes(n)) problems.push(`${name}: missing fact "${n}"`);
  }
  for (const m of llmsFull.matchAll(/\]\((https:\/\/wafasmart\.tech\/[^)#\s]*)\)/g)) {
    const u = new URL(m[1]);
    const p = u.pathname;
    if (p === "/") continue;
    if (!fs.existsSync(path.join(DIST, p))) problems.push(`llms-full.txt: broken link ${p}`);
  }
  // robots.txt AI-crawler allowlist
  const rb = fs.readFileSync(path.join(DIST, "robots.txt"), "utf8");
  for (const bot of ["GPTBot", "OAI-SearchBot", "Google-Extended", "ClaudeBot", "PerplexityBot", "Applebot-Extended"])
    if (!new RegExp("User-agent: " + bot + "\\b").test(rb)) problems.push(`robots.txt: missing ${bot} rule`);
  if (!rb.includes("llms.txt")) problems.push("robots.txt: missing llms.txt reference");
})();

// no Firehose credential may ship to the browser
(function scanSecrets(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { scanSecrets(p); continue; }
    if (!/\.(html|js|json|txt|xml)$/i.test(f.name)) continue;
    const txt = fs.readFileSync(p, "utf8");
    if (/\bfhm_[A-Za-z0-9_-]{12,}/.test(txt) || /\bfh_[A-Za-z0-9_-]{20,}/.test(txt))
      problems.push(`${path.relative(DIST, p)}: leaked Firehose credential`);
  }
})(DIST);

// ---------------- 90-page pillar cluster strict gates ----------------
(function pillars() {
  const { PILLARS } = require(path.join(__dirname, "..", "src/data/pillars.js"));
  const hub = "services-directory.html";
  // exactly the 90 pillar files exist
  const files = PILLARS.map(p => p.slug + ".html");
  for (const f of files) if (!fs.existsSync(path.join(DIST, f))) problems.push(`pillar: missing file ${f}`);
  if (files.length !== 90) problems.push(`pillar: expected 90 entries, got ${files.length}`);
  const pTitles = new Map(), pDescs = new Map(), pH1s = new Map();
  for (const p of PILLARS) {
    const rel = p.slug + ".html";
    const html = fs.readFileSync(path.join(DIST, rel), "utf8");
    // visible word count from <main>
    const w = mainWords(html);
    if (w < 3200) problems.push(`${rel}: pillar words ${w} < 3200`);
    // canonical must be the exact wafasmart.tech URL of this file
    const cm = html.match(/rel="canonical" href="([^"]+)"/);
    if (!cm || cm[1] !== "https://wafasmart.tech/" + rel) problems.push(`${rel}: canonical wrong/missing: ${cm && cm[1]}`);
    // title / desc / h1 uniqueness site-wide (within the pillar set)
    const t = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
    if (t) { if (pTitles.has(t)) problems.push(`${rel}: pillar title dup (${pTitles.get(t)})`); pTitles.set(t, rel); }
    const d = (html.match(/name="description" content="([^"]*)"/) || [])[1];
    if (d) { if (pDescs.has(d)) problems.push(`${rel}: pillar desc dup (${pDescs.get(d)})`); pDescs.set(d, rel); }
    const h1 = (html.replace(/<(script|style|pre|code|textarea|template)[\s\S]*?<\/\1>/gi, " ").match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
    if (h1) { const hh = h1.replace(/<[^>]+>/g, "").trim(); if (pH1s.has(hh)) problems.push(`${rel}: pillar H1 dup (${pH1s.get(hh)})`); pH1s.set(hh, rel); }
    // required pillar sections
    for (const id of ["market", "build", "pricing", "use-cases", "stack", "compliance", "method", "roi", "faq", "more"])
      if (!html.includes(`id="${id}"`)) problems.push(`${rel}: missing pillar section #${id}`);
    // per-region currency present in the pricing table
    const R = require(path.join(__dirname, "..", "src/data/pillar-meta.js")).REGIONS[p.region];
    if (!html.includes(R.currency)) problems.push(`${rel}: region currency ${R.currency} missing`);
  }
  // hub page: 90 pillar links resolve
  const hubPath = path.join(DIST, hub);
  if (!fs.existsSync(hubPath)) problems.push("pillar: missing " + hub);
  else {
    const hh = fs.readFileSync(hubPath, "utf8");
    let found = 0;
    for (const p of PILLARS) if (hh.includes(`href="/${p.slug}.html"`)) found++;
    if (found !== 90) problems.push(`pillar: hub links ${found}/90`);
    const cm = hh.match(/rel="canonical" href="([^"]+)"/);
    if (!cm || cm[1] !== "https://wafasmart.tech/services-directory.html") problems.push("pillar: hub canonical wrong");
  }
  // sitemap: 90 pillar URLs at priority 0.85
  const sm = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
  let smCount = 0;
  for (const p of PILLARS) {
    const re = new RegExp("<loc>https://wafasmart\\.tech/" + p.slug + "\\.html</loc>[\\s\\S]*?0\\.85</priority>");
    if (re.test(sm)) smCount++;
  }
  if (smCount !== 90) problems.push(`pillar: sitemap entries with 0.85 priority ${smCount}/90`);
})();

// sitemap covers all indexable pages
const sm = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
for (const f of htmls) {
  const rel = path.relative(DIST, f).replace(/\\/g, "/");
  if (isUtil(rel) || isSample(rel)) continue;
  const head = fs.readFileSync(f, "utf8").split("</head>", 1)[0];
  if (/<meta name="(?:robots|googlebot)" content="[^"]*\b(?:noindex|none)\b/i.test(head)) continue;
  const canonical = head.match(/rel="canonical" href="([^"]+)"/)?.[1];
  const url = canonical || "https://wafasmart.tech/" + rel;
  if (!sm.includes(`<loc>${url}</loc>`)) problems.push(`sitemap: missing ${rel}`);
}
// robots.txt must point at the exact sitemap
const rb = fs.readFileSync(path.join(DIST, "robots.txt"), "utf8");
if (!rb.includes("Sitemap: https://wafasmart.tech/sitemap.xml")) problems.push("robots.txt: sitemap line missing/wrong");

// performance budget — keep the site lightweight
const imgDir = path.join(DIST, "assets/img");
let imgBytes = 0, bigImgs = [];
for (const f of fs.readdirSync(imgDir)) {
  const sz = fs.statSync(path.join(imgDir, f)).size;
  imgBytes += sz;
  if (sz > 400 * 1024 && !/og-cover|icon-512/.test(f)) bigImgs.push(`${f} ${(sz / 1024).toFixed(0)}KB`);
}
if (imgBytes > 40 * 1024 * 1024) problems.push(`budget: images ${(imgBytes / 1e6).toFixed(1)}MB > 40MB`);
bigImgs.forEach(x => problems.push(`budget: oversized image ${x}`));
const distBytes = (function walk(d) { let n = 0; for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); n += f.isDirectory() ? walk(p) : fs.statSync(p).size; } return n; })(DIST);
if (distBytes > 100 * 1024 * 1024) problems.push(`budget: dist ${(distBytes / 1e6).toFixed(1)}MB > 100MB`);

console.log(`pages=${htmls.length} seo-checked=${stats.checked} links=${stats.links} imgs=${stats.imgs} jsonld-blocks=${stats.jsonld} data-ur nodes=${stats.ur} images=${(imgBytes / 1e6).toFixed(1)}MB dist=${(distBytes / 1e6).toFixed(1)}MB`);
if (problems.length) { console.log("❌ PROBLEMS (" + problems.length + "):"); problems.forEach(p => console.log("   " + p)); process.exit(1); }
console.log("✅ QA GATE PASSED — unique titles, canonicals, H1s, no key leak, no broken links, no thin pages");

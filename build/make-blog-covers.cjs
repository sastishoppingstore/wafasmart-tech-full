/* Builds topic cover images for every blog article.
   Each cover is rendered in headless Chromium (SVG + gradients + our own icon
   set) so all 87 article covers share one visual language with the site and
   contain no AI-generated nonsense text.

   Writes: dist/assets/img/blog-<topic>-{320,480,640,880}.webp

   Usage: node build/make-blog-covers.cjs
*/
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const IMG = path.join(DIST, "assets", "img");
const TMP = "/tmp/opencode/covers";

/* ---------- icon paths (same Lucide-style set the site uses) ---------- */
const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
  plane: '<path d="M10.5 13.5 3 11l1.5-2 5.5 1 4-4.5a2 2 0 0 1 3 3l-4.5 4 1 5.5-2 1-2.5-7.5Z"/>',
  code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
  phone: '<path d="M6.5 3h3l1.5 5-2 1.5a13 13 0 0 0 5 5l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 4.5 5a2 2 0 0 1 2-2Z"/>',
  cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.4 12.5a2 2 0 0 0 2 1.5h8.2a2 2 0 0 0 2-1.6L21 7H6"/>',
  hotel: '<path d="M3 21V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15M16 9h3a2 2 0 0 1 2 2v10M2 21h20M7 8h2M7 12h2M11 8h2M11 12h2"/>',
  school: '<path d="M12 3 2 8l10 5 10-5-10-5ZM6 10.5V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-5.5"/>',
  hospital: '<path d="M4 21V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14M2 21h20M10 9h4M12 7v4M8 15h8"/>',
  home: '<path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3M10 10h4v4h-4z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  truck: '<path d="M2 5h11v11H2zM13 9h4l4 3v4h-8z"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',
  dumbbell: '<path d="M6.5 6.5 3 10l1.5 1.5M17.5 6.5 21 10l-1.5 1.5M4 14l6-6M8 18l6-6M9 9l6 6"/>',
  car: '<path d="M5 17h14M4 17l1.5-6h13L20 17M6 11l2-4h8l2 4"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>',
  book: '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3Z"/><path d="M18 4h2v16h-2M4 17h14"/>',
  heart: '<path d="M12 21S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 21 12 21Z"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  shield: '<path d="M12 2 4 5.5V11c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5.5Z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="m12 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5-1.3A10 10 0 1 0 12 2Z"/><path d="M8.5 8.5c.3-.8 2 1 2.3 1.6.2.5-.6 1-.8 1.3-.1.3 1 2 2.3 2.7.5.3 1-.6 1.4-.6.4 0 1.8 1 1.6 1.5-.3.7-1.4 1-2.2.9-2.2-.4-4.4-2.6-4.9-4.6-.2-.8.1-1.9.8-2.8Z"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 2 3 6.5 7 .9-5 4.8 1.3 7L12 18l-6.3 3.2L7 14.2 2 9.4l7-.9L12 2Z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M17 14c2.3.3 4 2.4 4 5"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-2 6-2 6-2s0 3-2 6l-7 7-4-4Z"/><circle cx="15" cy="9" r="1.6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18.5h8"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M8.5 12h.01M15.5 12h.01M9 16h6M2 12H4M20 12h2"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2Zm16 0a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2Z"/>',
  workflow: '<rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v5a2 2 0 0 0 2 2H14"/><path d="M14 19H9"/>',
  database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  cloud: '<path d="M7 18a4 4 0 0 1 .6-7.96A5 5 0 0 1 17.9 9.4 3.5 3.5 0 0 1 17.5 18Z"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0Z"/><path d="M12 17v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7 2 14h6ZM19 7l-3 7h6Z"/>',
  factory: '<path d="M3 21V10l5 3V10l5 3V8l8 5v8ZM3 21h18M8 17h.01M13 17h.01"/>',
  utensils: '<path d="M6 3v8a3 3 0 0 0 6 0V3M9 11v10M17 3c-1.5 1-2 3-2 5s.5 3 2 3v10"/>',
  chartup: '<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  gem: '<path d="m6 3 6 0 6 0 3 5-9 13L3 8Z"/><path d="M3 8h18M9 3 7 8l5 13 5-13-2-5"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  news: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h6"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1.5 8 5-3 5 3-1.5-8"/>'
};

/* ---------- topics: slug -> { icon, a, b } (gradient stops) ---------- */
const TOPICS = {
  "gov-scheme":    { icon: "award",     a: "#25E6D5", b: "#438BFF" },
  "gov-welfare":  { icon: "heart",     a: "#25E6D5", b: "#7FE3C2" },
  "gov-solar":    { icon: "spark",     a: "#F2C879", b: "#25E6D5" },
  "gov-laptop":   { icon: "book",      a: "#438BFF", b: "#825BFF" },
  "gov-farmer":   { icon: "calendar",  a: "#F2C879", b: "#E8B25A" },
  "gov-housing":  { icon: "home",      a: "#25E6D5", b: "#438BFF" },
  "gov-youth-loan": { icon: "rocket",  a: "#825BFF", b: "#25E6D5" },
  "bisp-payment": { icon: "wallet",    a: "#25E6D5", b: "#4FC3F7" },
  "bisp-registration": { icon: "users", a: "#438BFF", b: "#25E6D5" },
  "edu-stipend":  { icon: "school",    a: "#F2C879", b: "#438BFF" },
  "hunar-skills": { icon: "dumbbell",  a: "#F2C879", b: "#25E6D5" },
  "documents-id": { icon: "search",    a: "#25E6D5", b: "#A7B1C5" },
  "certificates": { icon: "award",     a: "#F2C879", b: "#C9A227" },
  "utility-bills":{ icon: "plug",      a: "#25E6D5", b: "#4FC3F7" },
  "tax-fbr":      { icon: "scale",     a: "#438BFF", b: "#25E6D5" },
  "sim-network":  { icon: "phone",     a: "#25E6D5", b: "#438BFF" },
  "mobile-codes": { icon: "phonecall", a: "#F2C879", b: "#25E6D5" },
  "erp":          { icon: "layers",    a: "#25E6D5", b: "#438BFF" },
  "pos":          { icon: "calculator",a: "#F2C879", b: "#25E6D5" },
  "crm-web":      { icon: "chart",     a: "#825BFF", b: "#25E6D5" },
  "school-soft":  { icon: "school",    a: "#25E6D5", b: "#4FC3F7" },
  "travel":       { icon: "plane",     a: "#F2C879", b: "#25E6D5" },
  "property":     { icon: "home",      a: "#F2C879", b: "#E8B25A" },
  "hosting":      { icon: "cloud",     a: "#438BFF", b: "#825BFF" },
  "security":     { icon: "shield",    a: "#25E6D5", b: "#F2C879" },
  "construction": { icon: "factory",   a: "#F2C879", b: "#C98F3B" },
  "jobs":         { icon: "briefcase", a: "#25E6D5", b: "#438BFF" },
  "finance":      { icon: "users",     a: "#F2C879", b: "#E8B25A" },
  "calculators":  { icon: "chartup",   a: "#25E6D5", b: "#4FC3F7" },
  "uae-vat":      { icon: "globe",     a: "#F2C879", b: "#438BFF" },
  "sports":       { icon: "play",      a: "#25E6D5", b: "#825BFF" },
  "pdf-tools":    { icon: "news",      a: "#A7B1C5", b: "#438BFF" },
  "automation":   { icon: "workflow",  a: "#825BFF", b: "#25E6D5" },
  "ai":           { icon: "bot",       a: "#25E6D5", b: "#825BFF" },
  "mobile-tax":   { icon: "lock",      a: "#438BFF", b: "#25E6D5" },
  "email":        { icon: "mail",      a: "#25E6D5", b: "#438BFF" },
  "vehicle":      { icon: "car",       a: "#F2C879", b: "#438BFF" },
  "company":      { icon: "building",  a: "#25E6D5", b: "#A7B1C5" },
  "fuel":         { icon: "plug",      a: "#F2C879", b: "#E8B25A" }
};
TOPICS["wallet"] = TOPICS["bisp-payment"]; // alias handled below
ICONS["wallet"] = '<path d="M3 7h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 0 2-2h13"/><path d="M17 12h.01"/>';

function coverHTML(topic) {
  const t = TOPICS[topic];
  const icon = ICONS[t.icon] || ICONS.spark;
  const gid = "g" + topic.replace(/[^a-z]/g, "");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1024px;height:1024px;overflow:hidden;background:#070B16}
  .c{position:relative;width:1024px;height:1024px;overflow:hidden;
     background:
       radial-gradient(760px 620px at 18% 12%, ${t.a}33, transparent 62%),
       radial-gradient(680px 560px at 86% 88%, ${t.b}2e, transparent 64%),
       linear-gradient(150deg,#0B1224 0%,#070B16 55%,#0A1120 100%);}
  .grid{position:absolute;inset:0;opacity:.5;
     background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);
     background-size:64px 64px;
     -webkit-mask-image:radial-gradient(circle at 50% 50%,#000 18%,transparent 78%);}
  .ring{position:absolute;border-radius:50%;border:1px solid ${t.a}2e}
  .r1{width:640px;height:640px;left:-160px;top:-120px}
  .r2{width:420px;height:420px;right:-90px;bottom:-80px;border-color:${t.b}33;border-style:dashed}
  .r3{width:250px;height:250px;right:110px;top:120px;border-color:${t.a}1f}
  .glow{position:absolute;left:50%;top:50%;width:420px;height:420px;transform:translate(-50%,-50%);
     background:radial-gradient(circle,${t.a}26,transparent 66%);filter:blur(8px)}
  .icon{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:430px;height:430px;
     filter:drop-shadow(0 0 42px ${t.a}55)}
  .icon svg{width:100%;height:100%;fill:none;stroke:url(#${gid});stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round}
  .bar{position:absolute;left:96px;right:96px;bottom:104px;height:3px;border-radius:3px;
     background:linear-gradient(90deg,transparent,${t.a},${t.b},transparent);opacity:.75}
  .dots{position:absolute;left:96px;top:96px;display:flex;gap:14px}
  .dots i{width:9px;height:9px;border-radius:50%;background:${t.a};opacity:.5}
  .dots i:nth-child(2){background:${t.b};opacity:.4}
  .dots i:nth-child(3){background:#fff;opacity:.16}
  </style></head><body><div class="c">
    <div class="grid"></div><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
    <div class="glow"></div>
    <div class="icon"><svg viewBox="0 0 24 24"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.a}"/><stop offset="100%" stop-color="${t.b}"/></linearGradient></defs>${icon}</svg></div>
    <div class="dots"><i></i><i></i><i></i></div>
    <div class="bar"></div>
  </div></body></html>`;
}

(async () => {
  let pw = null;
  try { pw = require("playwright"); } catch (e) {}
  if (!pw) { console.log("playwright missing"); process.exit(1); }
  fs.mkdirSync(TMP, { recursive: true });
  fs.mkdirSync(IMG, { recursive: true });
  const exe = "/home/ubuntu/.cache/ms-playwright/chromium-1187/chrome-linux/chrome";
  const browser = await pw.chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  const names = Object.keys(TOPICS);
  for (const topic of names) {
    const html = coverHTML(topic);
    await page.setContent(html, { waitUntil: "load" });
    await page.waitForTimeout(120);
    const file = path.join(TMP, topic + ".png");
    await page.screenshot({ path: file });
    process.stdout.write(".");
  }
  console.log("\nrendered " + names.length + " covers");
  await browser.close();
})();

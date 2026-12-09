/* ============================================================
   WAFA SMART TECH — 2026 premium 3D homepage + demo universe
   Implements the "MASTER DEVELOPMENT PROMPT" (18 home sections
   + a dedicated full-size /demos.html).

   Writes:
     dist/index.html
     dist/demos.html
     dist/privacy.html
     dist/terms.html
     dist/assets/css/home2026.css   (copied from build/src/home2026)
     dist/assets/js/home2026.js     (copied from build/src/home2026)

   Run:  node build/redesign-home.js
   Does NOT touch build/build.js or build/home.js.
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");
const S = require(path.join(__dirname, "src", "data", "site.js"));
const MINI = require(path.join(__dirname, "src", "home2026", "minisites.js"));
let SEC_H = {};
try { SEC_H = require(path.join(__dirname, "src", "home2026", "section-heights.json")); } catch (e) { SEC_H = {}; }
/* sections that are never used as an anchor target may be skipped while
   off-screen; the reserved height is measured at build time so the page
   never shifts and anchor links keep working */
const CV_OK = ["about", "services", "ecosystem", "ai", "clients", "demo-gateway", "recovery", "industries", "process", "stack", "founder", "reviews", "faq"];
const cvAttr = id => (CV_OK.indexOf(id) > -1 && SEC_H[id] ? ` data-cv style="--ci-h:${SEC_H[id]}px"` : "");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SRC = path.join(__dirname, "src", "home2026");
const BASE = S.brand.url;
const BRAND = S.brand.name;
const WA = "https://wa.me/" + S.contact.whatsapp;
const WA_DISPLAY = S.contact.whatsappDisplay;
const PK_AREA = [{ "@type": "Country", name: "Pakistan" }, { "@type": "Country", name: "Saudi Arabia" }, { "@type": "Country", name: "United Arab Emirates" }];

const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const a = s => esc(s).replace(/"/g, "&quot;");
const wa = msg => WA + "?text=" + encodeURIComponent(msg);

/* bilingual leaf span — only ever used on LEAF nodes so the language
   toggle can safely replace textContent without wiping markup. */
const L = (en, ur) => `<span data-en="${a(en)}" data-ur="${a(ur || en)}">${esc(en)}</span>`;

/* Pages that get a pre-rendered Urdu twin under /ur/. Anything else stays on
   the English path so a language switch can never point at a 404. */
const UR_PAGES = ["/", "/about.html", "/services.html", "/expertise.html", "/team.html",
  "/portfolio.html", "/demos.html", "/contact.html", "/pricing.html", "/privacy.html",
  "/terms.html", "/blog.html"];
function urHref(path, pre) {
  if (!pre) return path;
  if (path === "/") return pre + "/";
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path.split("#")[0];
  const hash = path.slice(clean.length);
  if (UR_PAGES.indexOf(clean) > -1 || clean.indexOf("/services/") === 0) return pre + clean + hash;
  return path;
}

/* ---------------- icon set (stroke, Lucide-like) ---------------- */
const ICON = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
  plane: '<path d="M10.5 13.5 3 11l1.5-2 5.5 1 4-4.5a2 2 0 0 1 3 3l-4.5 4 1 5.5-2 1.5-2.5-7.5Z"/>',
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
  palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/><path d="M12 21c-1.5-2 0-3 1.5-3H16a3 3 0 0 0 3-3"/>',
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
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15L2 22l5-1.3A10 10 0 1 0 12 2Z"/><path d="M8.5 8.5c.3-.8 2 1 2.3 1.6.2.5-.6 1-.8 1.3-.1.3 1 2 2.3 2.7.5.3 1-.6 1.4-.6.4 0 1.8 1 1.6 1.5-.3.7-1.4 1-2.2.9-2.2-.4-4.4-2.6-4.9-4.6-.2-.8.1-1.9.8-2.8Z"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="m12 2 3 6.5 7 .9-5 4.8 1.3 7L12 18l-6.3 3.2 1.3-7-5-4.8 7-.9Z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M17 14c2.3.3 4 2.4 4 5"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-2 6-2 6-2s0 3-2 6l-7 7-4-4Z"/><circle cx="15" cy="9" r="1.6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  lockopen: '<path d="M12 17a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/><path d="M8 11h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  phonecall: '<path d="M6.5 3h3l1.5 5-2 1.5a13 13 0 0 0 5 5l1.5-2 5 1.5v3a2 2 0 0 1-2 2A17 17 0 0 1 4.5 5a2 2 0 0 1 2-2Z"/>',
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
  briefcasecheck: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M9 14l2 2 4-4"/>',
  chartup: '<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  gem: '<path d="m6 3 6 0 6 0 3 5-9 13L3 8Z"/><path d="M3 8h18M9 3 7 8l5 13 5-13-2-5"/>',
  clock2: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  news: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h6"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1.5 8 5-3 5 3-1.5-8"/>'
};
function icon(name, cls) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ""} aria-hidden="true">${ICON[name] || ICON.spark}</svg>`;
}

/* ---------------- reusable dashboard mockup ---------------- */
function dashboard(o) {
  o = o || {};
  const cards = (o.cards || [["Revenue", "PKR 4.2M"], ["Orders", "1,284"], ["Active", "96%"]]);
  const cardHTML = cards.map(([s, b]) =>
    `<div class="mk-card"><small>${esc(s)}</small><b>${esc(b)}</b></div>`).join("");
  const rows = Array.from({ length: o.rows || 4 }, (_, i) =>
    `<div class="mk-row"><span></span><span></span><span class="${i % 2 ? "g" : ""}"></span></div>`).join("");
  const side = Array.from({ length: o.side || 6 }, (_, i) =>
    `<i class="${i === (o.sideOn || 0) ? "on" : ""}"></i>`).join("");
  const path = o.path || "M0 44 L40 36 L80 40 L120 24 L160 28 L200 12 L240 16 L280 6";
  return `<div class="mk"${o.id ? ` id="${a(o.id)}"` : ""} role="img" aria-label="${a(o.label || "Product dashboard demonstration")}">
    <div class="mk-top"><span class="dots"><i></i><i></i><i></i></span><span class="addr"></span></div>
    <div class="mk-body">
      <div class="mk-side">${side}</div>
      <div class="mk-main">
        <div class="mk-cards">${cardHTML}</div>
        <div class="mk-chart"><svg viewBox="0 0 280 54" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="#25E6D5" stroke-width="2"/></svg></div>
        <div class="mk-table">${rows}</div>
      </div>
    </div>
  </div>`;
}

/* ---------------- header / footer / head ---------------- */
const NAV = [
  ["/", "Home", "ہوم"],
  ["/about.html", "About", "تعارف"],
  ["/services.html", "Services", "سروسز"],
  ["/expertise.html", "Expertise", "مہارت"],
  ["/team.html", "Team", "ٹیم"],
  ["/portfolio.html", "Our Work", "ہمارا کام"],
  ["/demos.html", "Demos", "ڈیمو"],
  ["/contact.html", "Contact", "رابطہ"]
];

function headerHTML(active, prefix) {
  const pre = prefix || "";
  const links = NAV.map(([href, en, ur]) => {
    const h = pre + href;
    const cur = h === active ? ' aria-current="page"' : "";
    return `<a href="${h}"${cur}>${L(en, ur)}</a>`;
  }).join("");
  return `<header class="w-header">
  <div class="w-wrap">
    <a class="w-logo" href="${pre || ""}/">
      <img src="/assets/img/logo-mark.webp" alt="" width="36" height="36" fetchpriority="high">
      <span class="lw"><b>WAFA<i>.</i>SMART</b><small>TECH</small></span>
    </a>
    <nav class="w-nav" aria-label="Primary">${links}</nav>
    <div class="w-actions">
      <button class="w-lang" type="button" data-lang-toggle title="Switch language">${pre ? "EN" : "اردو"}</button>
      <a class="w-btn w-btn-gold w-btn-sm" href="${pre}/demos.html">${icon("play")}${L("Free Demo", "فری ڈیمو")}</a>
      <a class="w-btn w-btn-cyan w-btn-sm" href="${pre}/contact.html">${icon("rocket")}${L("Start Your Project", "اپنا پروجیکٹ شروع کریں")}</a>
      <button class="w-burger" type="button" aria-label="Open menu" aria-controls="w-drawer" aria-expanded="false"><span></span></button>
    </div>
  </div>
</header>
<div class="w-drawer" id="w-drawer" aria-hidden="true">
  <div class="veil"></div>
  <div class="panel">
    <button class="x" type="button" aria-label="Close menu">${icon("close")}</button>
    ${NAV.map(([href, en, ur]) => `<a href="${pre}${href}">${L(en, ur)}</a>`).join("")}
    <button class="w-lang w-lang-drawer" type="button" data-lang-toggle>${pre ? "EN" : "اردو"}</button>
    <a class="w-btn w-btn-cyan" style="margin-top:10px" href="${pre}/contact.html">${icon("rocket")}${L("Start Your Project", "پروجیکٹ شروع کریں")}</a>
    <a class="w-btn w-btn-wa" style="margin-top:4px" href="${wa("Assalam o Alaikum Wafa Smart Tech! I want a project quote.")}" target="_blank" rel="noopener">${icon("whatsapp")}${L("WhatsApp us", "واٹس ایپ کریں")}</a>
  </div>
</div>`;
}

function footerHTML(active, prefix) {
  const year = new Date().getFullYear();
  const pre = prefix || "";
  const u = p => urHref(p, pre);
  return `<footer class="w-footer">
  <div class="w-wrap">
    <div class="w-foot-grid">
      <div class="w-foot-about">
        <a class="w-logo" href="${pre || ""}/"><img src="/assets/img/logo-mark.webp" alt="" width="36" height="36"><span class="lw"><b>WAFA<i>.</i>SMART</b><small>TECH</small></span></a>
        <p>${L("Building intelligent digital experiences, business software and AI-powered solutions.", "ذہین ڈیجیٹل تجربات، بزنس سوفٹ ویئر اور اے آئی سے چلنے والے حل تیار کرنا۔")}</p>
        <div class="w-social">
          <a href="${wa("Assalam o Alaikum Wafa Smart Tech!")}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("whatsapp")}</a>
          <a href="mailto:${a(S.contact.email)}" aria-label="Email">${icon("mail")}</a>
          <a href="tel:${a(S.contact.phoneRaw.replace(/\s/g, ""))}" aria-label="Call">${icon("phonecall")}</a>
        </div>
      </div>
      <div>
        <h2 class="w-foot-h">${L("Company", "کمپنی")}</h2>
        <a href="${u("/about.html")}">${L("About", "تعارف")}</a>
        <a href="${u("/team.html")}">${L("Our Team", "ہماری ٹیم")}</a>
        <a href="${u("/expertise.html")}">${L("Expertise", "مہارت")}</a>
        <a href="${u("/portfolio.html")}">${L("Our Work", "ہمارا کام")}</a>
        <a href="${u("/#industries")}">${L("Industries", "صنعتیں")}</a>
        <a href="${u("/blog.html")}">${L("Guides", "گائیڈز")}</a>
        <a href="${u("/contact.html")}">${L("Contact", "رابطہ")}</a>
      </div>
      <div>
        <h2 class="w-foot-h">${L("Services", "سروسز")}</h2>
        <a href="${u("/services/web-development-pakistan")}">${L("Web Development", "ویب ڈیولپمنٹ")}</a>
        <a href="${u("/services/ecommerce-development-pakistan")}">${L("E-Commerce", "ای کامرس")}</a>
        <a href="${u("/services/erp-software-pakistan")}">${L("ERP Software", "ERP سوفٹ ویئر")}</a>
        <a href="${u("/services/crm-development-pakistan")}">${L("CRM Development", "CRM ڈیولپمنٹ")}</a>
        <a href="${u("/services/pos-software-pakistan")}">${L("POS Systems", "POS سسٹمز")}</a>
        <a href="${u("/services/travel-booking-portal-pakistan")}">${L("Travel Portals", "ٹریول پورٹلز")}</a>
        <a href="${u("/services/ai-voice-chat-agents-pakistan")}">${L("AI Voice & Chat Agents", "اے آئی وائس اور چیٹ ایجنٹس")}</a>
        <a href="${u("/services/zatca-erp-saudi-arabia")}">${L("ZATCA ERP (Saudi Arabia)", "زاتکا ERP (سعودی عرب)")}</a>
      </div>
      <div>
        <h2 class="w-foot-h">${L("Resources", "ریسورسز")}</h2>
        <a href="${u("/demos.html")}">${L("Live Demos", "لائیو ڈیمو")}</a>
        <a href="/tools/index.html">${L("Free Tools", "فری ٹولز")}</a>
        <a href="${u("/#faq")}">${L("FAQs", "سوالات")}</a>
        <a href="${u("/portfolio.html")}">${L("Our Work", "ہمارا کام")}</a>
        <a href="${u("/pricing.html")}">${L("Pricing", "قیمتیں")}</a>
      </div>
      <div class="w-foot-contact">
        <h2 class="w-foot-h">${L("Contact", "رابطہ")}</h2>
        <a href="${WA}" target="_blank" rel="noopener">${icon("whatsapp")} ${esc(WA_DISPLAY)}</a>
        <a href="mailto:${a(S.contact.email)}">${icon("mail")} ${esc(S.contact.email)}</a>
        <a href="https://maps.google.com/?q=${encodeURIComponent(S.contact.mapQuery)}" target="_blank" rel="noopener">${icon("pin")} ${L("Lahore, Pakistan", "لاہور، پاکستان")}</a>
        <a href="${u("/contact.html")}">${icon("clock")} ${L("Mon – Sat · 10:00 – 20:00", "پیر – ہفتہ · ۱۰ تا ۲۰ بجے")}</a>
      </div>
    </div>
    <div class="w-foot-bottom">
      <span>© ${year} ${esc(BRAND)}. ${L("All rights reserved.", "جملہ حقوق محفوظ ہیں۔")}</span>
      <div class="links">
        <a href="${u("/privacy.html")}">${L("Privacy Policy", "پرائیویسی پالیسی")}</a>
        <a href="${u("/terms.html")}">${L("Terms & Conditions", "شرائط و ضوابط")}</a>
        <a href="/sitemap.xml">Sitemap</a>
        <button class="w-btn w-btn-ghost w-btn-sm" type="button" data-motion-toggle aria-pressed="false">${L("Pause motion", "حرکت روکیں")}</button>
        <a href="#top" data-backtop>${L("Back to top", "اوپر جائیں")} ↑</a>
      </div>
    </div>
  </div>
</footer>
<button class="w-top" type="button" aria-label="Back to top">${icon("arrow", "up")}</button>
<a class="w-fab" href="${wa("Assalam o Alaikum Wafa Smart Tech! I need help with a website or software.")}" target="_blank" rel="noopener" aria-label="Chat now on WhatsApp">${icon("whatsapp")}<span>${L("Chat now", "چیٹ کریں")}</span></a>`;
}

/* Google Maps widget shown immediately before the footer on Wafa Smart pages.
   The short link is the canonical location; the embed uses the same address so
   the map renders without an API key. */
function mapWidgetHTML() {
  const short = "https://maps.app.goo.gl/3FeEcQ9P57eWiwHk9";
  const embed = "https://maps.google.com/maps?q=" + encodeURIComponent(S.contact.mapQuery) + "&z=15&output=embed";
  return `<section class="w-sec tight" id="visit-us" aria-labelledby="visit-us-title">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Visit our studio", "ہمارے اسٹوڈیو پر آئیں")}</span>
      <h2 id="visit-us-title">${L("Find Wafa Smart Tech in Lahore.", "لاہور میں وفا سمارٹ ٹیک کو تلاش کریں۔")}</h2>
      <p class="w-float">${L(S.contact.address + " · Mon–Sat, 10:00–20:00.", S.contact.addressUr + " · پیر–ہفتہ، ۱۰ تا ۲۰ بجے۔")}</p>
    </div>
    <div class="w-map-widget w-reveal">
      <iframe src="${a(embed)}" title="${a("Wafa Smart Tech location — Google Maps")}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
    </div>
    <div class="w-cta-row" style="justify-content:center;margin-top:18px">
      <a class="w-btn w-btn-gold" href="${short}" target="_blank" rel="noopener">${icon("pin")}${L("Open in Google Maps", "گوگل میپس میں کھولیں")}</a>
      <a class="w-btn w-btn-ghost" href="${wa("Assalam o Alaikum Wafa Smart Tech! I need directions to your studio.")}" target="_blank" rel="noopener">${icon("whatsapp")}${L("Ask for directions", "ہدایات مانگیں")}</a>
    </div>
  </div>
</section>`;
}

function headHTML(opts) {
  const o = opts || {};
  const lang = o.lang === "ur" ? "ur" : "en";
  const pathEn = o.path || "/";
  const title = o.title || `${BRAND} — Web Development, ERP, CRM, POS & AI Solutions`;
  const desc = o.desc || S.brand.desc;
  /* English is the source path; Urdu mirrors it under /ur/. x-default points at
     the English page, which is what a crawler with no language preference gets. */
  const altEn = BASE + (pathEn === "/" ? "/" : pathEn);
  const altUr = BASE + "/ur" + (pathEn === "/" ? "/" : pathEn);
  const canonical = o.canonical || (lang === "ur" ? altUr : altEn);
  const og = o.og || BASE + "/assets/img/og-cover.jpg";
  const jsonld = o.jsonld || [];
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ur" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>document.documentElement.classList.add("js")</script>
<title>${esc(title)}</title>
<meta name="description" content="${a(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${a(canonical)}">
<link rel="alternate" hreflang="en" href="${a(altEn)}">
<link rel="alternate" hreflang="ur" href="${a(altUr)}">
<link rel="alternate" hreflang="x-default" href="${a(altEn)}">
<meta name="theme-color" content="#070B16">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${a(BRAND)}">
<meta property="og:title" content="${a(title)}">
<meta property="og:description" content="${a(desc)}">
<meta property="og:url" content="${a(canonical)}">
<meta property="og:image" content="${a(og)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${a(title)}">
<meta name="twitter:description" content="${a(desc)}">
<meta name="twitter:image" content="${a(og)}">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/inter-latin-567244.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/manrope-latin-var.woff2" crossorigin>
${o.inlineCss ? `<style>${CSS_MIN}</style>` : `<link rel="stylesheet" href="/assets/css/${CSS_FILE}">`}
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>
<body class="w-body" id="top">
<a class="w-skip" href="#main">Skip to content</a>`;
}

function bgHTML() {
  return `<div class="w-bg" aria-hidden="true"><span class="w-orb o1"></span><span class="w-orb o2"></span><span class="w-orb o3"></span></div>`;
}

/* ---------------- content data ---------------- */

/* SECTION 06 — exactly 16 core services */
/* img = build/src/img16/<img>.jpg through build/home-service-images.js
   u = Urdu title, used by the hero cube faces as they cycle the 16 services */
const SERVICES16 = [
  { i: "globe", t: "Web Development", u: "ویب ڈیولپمنٹ", d: "Corporate websites, business sites, landing pages, responsive web apps and progressive web apps — fast, SEO-ready and built to convert.", href: "/services/web-development-pakistan", img: "svc-website" },
  { i: "cart", t: "E-Commerce Development", u: "ای کامرس ڈیولپمنٹ", d: "Complete online stores with product management, shopping carts, payment integrations, COD flows and full order management.", href: "/services/ecommerce-development-pakistan", img: "svc-ecommerce" },
  { i: "code", t: "Custom Software & SaaS", u: "کسٹم سوفٹ ویئر اور SaaS", d: "Custom business platforms, web applications and SaaS products built around the exact workflow your team already follows.", href: "/management-system.html", img: "svc-saas" },
  { i: "layers", t: "ERP Development", u: "ERP ڈیولپمنٹ", d: "Accounts, purchases, inventory, HR, reporting and multi-department operations connected inside one dependable system.", href: "/services/erp-software-pakistan", img: "svc-erp" },
  { i: "users", t: "CRM Development", u: "CRM ڈیولپمنٹ", d: "Leads, customers, sales pipelines, follow-ups and staff activity — one place to track every deal right through to closing.", href: "/services/crm-development-pakistan", img: "svc-crm" },
  { i: "calculator", t: "POS Systems", u: "POS سسٹمز", d: "Point-of-sale billing, cash management, inventory, barcode operations and daily sales reports that never stop at the counter.", href: "/services/pos-software-pakistan", img: "svc-pos" },
  { i: "plane", t: "Travel Agency Websites", u: "ٹریول ایجنسی ویب سائٹس", d: "Modern travel company websites with destination pages, tour packages and an enquiry system that captures every lead.", href: "/travel-agency.html", img: "svc-travel" },
  { i: "search", t: "Travel Booking Portals", u: "ٹریول بکنگ پورٹلز", d: "Advanced booking portals with search-to-book workflows, supplier integrations, travel agent dashboards and booking management.", href: "/services/travel-booking-portal-pakistan", img: "svc-booking" },
  { i: "school", t: "School &amp; Academy Management", u: "سکول اور اکیڈمی مینجمنٹ", d: "Admissions, students, teachers, attendance, fees, examinations and parent communication delivered in a single school system.", href: "/school-website.html", img: "svc-school" },
  { i: "hospital", t: "Hospital &amp; Clinic Management", u: "ہسپتال اور کلینک مینجمنٹ", d: "Patient registration, appointments, doctors, billing, medical records and day-to-day administrative operations.", href: "/hospital-website.html", img: "svc-hospital" },
  { i: "home", t: "Real Estate &amp; Property Portals", u: "ریل اسٹیٹ اور پراپرٹی پورٹلز", d: "Property listings, agent dashboards, search filters, inquiries and complete property management in one platform.", href: "/property-portal.html", img: "svc-property" },
  { i: "truck", t: "Logistics &amp; Delivery Management", u: "لاجسٹکس اور ڈیلیوری مینجمنٹ", d: "Shipment management, dispatch, live tracking, delivery records, fleet operations and management reporting.", href: "/courier-logistics.html", img: "svc-logistics" },
  { i: "bot", t: "AI Business Agents", u: "اے آئی بزنس ایجنٹس", d: "Intelligent agents that complete defined business tasks, retrieve knowledge and execute approved workflows on their own.", href: "/services/ai-voice-chat-agents-pakistan", img: "svc-aiagents" },
  { i: "chat", t: "AI Chat Agents", u: "اے آئی چیٹ ایجنٹس", d: "Website chat assistants and support bots that answer FAQs, capture leads and connect to your own knowledge base.", href: "/services/ai-voice-chat-agents-pakistan", img: "svc-chat" },
  { i: "headphones", t: "AI Voice Agents", u: "اے آئی وائس ایجنٹس", d: "Voice-based AI assistants for inbound call handling, appointment workflows and natural conversational support.", href: "/services/ai-voice-chat-agents-pakistan", img: "svc-voice" },
  { i: "workflow", t: "Business Automation &amp; API Integration", u: "بزنس آٹومیشن اور API انٹیگریشن", d: "Automated workflows, cross-platform integrations, notifications, scheduled operations and end-to-end process automation.", href: "/ai-automation-lahore.html", img: "svc-automation" }
];

/* ---------------- per-service detail sheets (opened from each card) ----------------
   p  = published rate, pn = how the final rate is confirmed
   inc = what is actually delivered, shown as the card's detail view
   The full card is re-stated below SVC_DETAIL in SVC_RATE. Amounts are PKR
   unless stated. */
const SVC_PRICE = {
  site: { p: "PKR 14,000", was: "PKR 70,000", pn: "Any website at this rate — free shared hosting for the first year included." },
  build: { p: "PKR 25,000", was: "PKR 125,000", pn: "Priced per module or phase, so you can go live step by step. Confirmed after a free requirement review." }
};

const SVC_DETAIL = {
  "svc-website": Object.assign({}, SVC_PRICE.site, { inc: [
    "Up to 6 pages — Home, About, Services, Portfolio, Blog listing and Contact",
    "Mobile-first responsive layout tested on phones, tablets and desktops",
    "On-page SEO: titles, meta descriptions, heading structure, alt text and schema markup",
    "WhatsApp, call and enquiry-form buttons wired straight to your number",
    "Speed tuning — hashed assets, WebP images, lazy media, no page-builder bloat",
    "Google Analytics, Search Console and sitemap submitted for indexing",
    "Local business profile setup for Lahore searches",
    "Content handover plus deployment to your own hosting"
  ] }),
  "svc-ecommerce": Object.assign({}, SVC_PRICE.build, { inc: [
    "Product catalogue with categories, variants, stock levels and galleries",
    "Cart and checkout with COD, bank transfer and JazzCash / EasyPaisa / NICOP gateways",
    "Order management: statuses, invoices, packing slips and customer history",
    "Delivery rules by city, weight or order value, with courier-ready export",
    "Admin dashboard for sales, top products, low stock and abandoned carts",
    "Product and category pages built for Google shopping keywords",
    "Meta pixel and WhatsApp order notifications for remarketing"
  ] }),
  "svc-saas": Object.assign({}, SVC_PRICE.build, { inc: [
    "Requirement workshop, screen list and data model before the first line of code",
    "Role-based accounts, permissions and a full audit trail",
    "Management dashboard with the reports your team actually reads",
    "Documented REST API and webhooks for future integrations",
    "Multi-company or multi-tenant structure and subscription billing where needed",
    "Staging environment, versioned deploys and one-click rollback",
    "Source-code handover or a hosted plan with scheduled backups"
  ] }),
  "svc-erp": Object.assign({}, SVC_PRICE.build, { inc: [
    "Core modules — accounts, purchases, inventory, HR/payroll and sales — live one at a time",
    "Multi-branch and multi-warehouse stock with indents and transfers",
    "Voucher-level accounts with tax heads, closing and audit-ready reports",
    "Approval workflow per document, with role limits and undo-safe entry",
    "Excel import of opening balances, items, parties and staff",
    "MIS dashboard: receivables, payables, margin, wastage and dead stock",
    "User training with written SOPs for each department"
  ] }),
  "svc-crm": Object.assign({}, SVC_PRICE.build, { inc: [
    "Leads from website forms, WhatsApp, Facebook and manual entry in one inbox",
    "Pipeline stages with deal value, probability and expected close",
    "Automatic follow-up reminders and assignment rules per salesperson",
    "Customer timeline: calls, meetings, quotations, invoices and support notes",
    "Reports per rep, per source and per month with one-click export",
    "Editable WhatsApp and email notification templates",
    "Mobile-friendly screens for field and remote staff"
  ] }),
  "svc-pos": Object.assign({}, SVC_PRICE.build, { inc: [
    "Fast billing screen with barcode scanning, held bills, returns and exchanges",
    "Cash, card, credit and split payments with daily Z-report and cash drawer log",
    "Inventory with re-order levels, batch/expiry and stock-take tools",
    "Multi-counter and multi-outlet billing on one central price list",
    "Customer ledger with credit limit and WhatsApp receipts",
    "Discount and void permissions per role, with a theft-safe audit log",
    "80mm print-ready slips plus A4 invoice export"
  ] }),
  "svc-travel": Object.assign({}, SVC_PRICE.site, { inc: [
    "Destination and package pages with itinerary, inclusions and price bands",
    "Umrah, Hajj and tour category pages built around the terms travellers search",
    "Enquiry form and WhatsApp click-to-chat that carry the package name along",
    "Photo galleries, visa information pages and branch/contact details",
    "Blog section for seasonal packages and visa rule updates",
    "Local business schema and Google search visibility for your city",
    "Every enquiry pushed to your email, WhatsApp or CRM"
  ] }),
  "svc-booking": Object.assign({}, SVC_PRICE.build, { inc: [
    "Flight, hotel and tour search with supplier, consolidator or GDS API integration",
    "Live availability, markup rules and multi-currency quoting",
    "Sub-agent portal with commission, wallet and credit-limit control",
    "Booking lifecycle — hold, confirm, ticket, cancel, refund — with status history",
    "Automatic invoice, e-ticket and voucher delivery by email and WhatsApp",
    "Payment gateway with a reconciliation report per transaction",
    "Admin control over fare rules, taxes and cancellation policies"
  ] }),
  "svc-school": Object.assign({}, SVC_PRICE.build, { inc: [
    "Admissions, student records, sections, fee structure and discount rules",
    "Daily and monthly attendance with SMS or WhatsApp alerts to parents",
    "Online fee vouchers, bank/gateway collection and instant receipts",
    "Exams, marks entry, grading, card generation and result checking by roll number",
    "Teacher profiles, timetable, payroll and leave management",
    "Parent portal, notice board, events and transport route records",
    "School website with an admission form that writes into the same database"
  ] }),
  "svc-hospital": Object.assign({}, SVC_PRICE.build, { inc: [
    "Patient registration with MR number, CNIC search and visit history",
    "OPD token queue, appointment scheduling and doctor rosters",
    "Billing with package rates, lab and radiology orders, insurance/TPP slabs",
    "IPD admission, beds, wards, OT notes and discharge summary",
    "Pharmacy stock with prescription-linked dispensing and expiry alerts",
    "Laboratory and radiology workflow with report approval and printing",
    "Role-limited access and a full audit trail on every patient record"
  ] }),
  "svc-property": Object.assign({}, SVC_PRICE.build, { inc: [
    "Listing engine for plots, houses and apartments with map, area, price and filters",
    "Agent and builder dashboards with their own listings and lead inbox",
    "File records, booking forms and instalment tracking per plot",
    "Per-listing WhatsApp and call tracking so you know which ad converts",
    "Featured listing slots, commission rules and deal-closure stages",
    "Location and category pages built for “property in <city>” searches",
    "Site-visit appointment scheduling with follow-up reminders"
  ] }),
  "svc-logistics": Object.assign({}, SVC_PRICE.build, { inc: [
    "Consignment entry with AWB or barcode scanning and label printing",
    "Hub, route and rider assignment with proof-of-delivery photo or signature",
    "Live AWB tracking page for customers plus SMS/WhatsApp status alerts",
    "COD collection, remittance and rider settlement sheets",
    "Failed delivery, return-to-origin and resale handling",
    "Zone pricing, weight slabs and per-kilometre charge rules",
    "Daily executive report: dispatched, delivered, pending and COD outstanding"
  ] }),
  "svc-aiagents": Object.assign({}, SVC_PRICE.build, { inc: [
    "Task agents for quoting, follow-ups, data entry, report drafting and ticket triage",
    "Grounded on your own documents, price lists and past tickets (retrieval augmented)",
    "Tool calls into WhatsApp, email, Google Sheets, CRM or ERP APIs",
    "Guardrails: approval required before any write action, with a full transcript log",
    "Human handover when confidence drops or the customer asks for a person",
    "Usage dashboard — cost per conversation, resolution rate, escalations",
    "Deployed on your hosting or ours, with monitoring and alerts"
  ] }),
  "svc-chat": Object.assign({}, SVC_PRICE.build, { inc: [
    "Website and WhatsApp assistant answering your FAQs around the clock in English and Urdu",
    "Trained on your knowledge base, service list and published price policy",
    "Lead capture with name, number and requirement pushed to your CRM or WhatsApp",
    "Booking flows — demo request, table, visit or consultation slot",
    "Escalation to staff with the full chat summary attached",
    "Tone rules and fallback answers approved by you before launch",
    "Report of asked-but-unanswered questions so the bot keeps improving"
  ] }),
  "svc-voice": Object.assign({}, SVC_PRICE.build, { inc: [
    "Inbound voice agent that answers, qualifies and books without a hold queue",
    "Live transfer to staff with a spoken summary and a written transcript",
    "Appointment confirmation, reminder and reschedule handling on the call",
    "English and Urdu conversation with pause-aware turn taking",
    "Custom greeting, script and rejection rules per business",
    "Recordings, transcripts, dispositions and a daily call report",
    "Telephony and number options reviewed with you before rollout"
  ] }),
  "svc-automation": Object.assign({}, SVC_PRICE.build, { inc: [
    "Workflow automation across WhatsApp, email, Sheets, CRM, ERP and accounting tools",
    "Two-way API integration with retry, idempotency and a dead-letter log",
    "Scheduled jobs — morning reports, payment reminders, expiry and stock alerts",
    "Document automation: invoices, offers and receipts generated and dispatched",
    "Rule screens your own staff can edit without a developer",
    "Monitoring dashboard with instant alerting when a sync fails",
    "Security review of every stored credential, token and webhook scope"
  ] })
};

/* Published rate card — the limited-time offer. Every website is a fixed
   Rs 14,000 and carries free shared hosting for the first year; travel portal
   20,000, school management 20,000, voice agent 25,000, ERP 20,000 and every
   other build 25,000. Those are 80% off the standard rate, so the full figure
   beside each price is always the offer price multiplied by OFF.
   Applied over SVC_DETAIL so the card, the sheet and the JSON-LD read the same
   numbers. Amounts are PKR unless stated. */
const OFF = 5;
const PKR = n => "PKR " + Number(n).toLocaleString("en-US");
const rate = (n, note) => ({ p: PKR(n), was: PKR(n * OFF), pn: note });
const HOST = "Flat rate — FREE shared hosting for the first year is included.";
const HOST_NOTE = "Free shared hosting included";
/* Category A — websites (PKR 14,000 · was PKR 70,000)
   Category B — management systems & portals (PKR 20,000 · was PKR 100,000)
   Category C — custom software, AI & automation (PKR 25,000 · was PKR 125,000) */
const SVC_RATE = {
  /* A */
  "svc-website":   rate(14000, HOST),
  "svc-ecommerce": rate(14000, HOST),
  "svc-travel":    rate(14000, HOST),
  /* B */
  "svc-erp":       rate(20000, "Multi-department ERP — accounts, inventory, HR, purchases and reporting."),
  "svc-crm":       rate(20000, "CRM with pipeline, follow-ups and staff reporting."),
  "svc-pos":       rate(20000, "POS billing with inventory, returns and day-close reports."),
  "svc-booking":   rate(20000, "Travel booking portal with search-to-book workflow and supplier feeds."),
  "svc-school":    rate(20000, "School and academy management system, admissions to results."),
  "svc-hospital":  rate(20000, "Hospital or clinic system: patients, appointments, billing."),
  "svc-property":  rate(20000, "Property portal with listings, agents, filters and enquiries."),
  "svc-logistics": rate(20000, "Courier and delivery platform with tracking and fleet records."),
  /* C */
  "svc-saas":      rate(25000, "Custom software or SaaS module. Scope confirmed in a free review."),
  "svc-aiagents":  rate(25000, "AI business agent built on your own workflow and data."),
  "svc-chat":      rate(25000, "Website and WhatsApp chat agent trained on your content."),
  "svc-voice":     rate(25000, "AI voice agent with inbound call handling and booking flow."),
  "svc-automation":rate(25000, "Automation and API integration package per process.")
};
Object.keys(SVC_RATE).forEach(k => {
  const d = SVC_DETAIL[k], r = SVC_RATE[k];
  if (d) { d.p = r.p; d.was = r.was; d.pn = r.pn; d.host = true; }
});
/* Every card carries the free-hosting pill — including the apps and add-ons. */
const HOST_PILL = "🎁 Free Shared Hosting Included";

const SVC_ADDONS = [
  ["SEO package", 15000, 50000, "Audit, keyword build-out, content, technical fixes and monthly reporting."],
  ["Hacked website recovery", 7000, 20000, "Any platform, any cause — malware removal, database repair, re-index and hardening."],
  ["Website & software security", 50, 100, "Malware scanning, patched updates, firewall rules, off-site backups and a monthly report.", "USD", " / month"],
  ["Android app", 20000, 20000, "Play Store release, APK build, push notifications and store listing."],
  ["Windows app", 17000, 17000, "Desktop installer, offline mode and updates delivered to your PC."]
].map(([t, lo, hi, d, cur, suffix]) => ({
  t, d,
  p: (cur === "USD" ? "$" : "Rs ") + (lo === hi ? lo.toLocaleString("en-US") : lo.toLocaleString("en-US") + " – " + (cur === "USD" ? "$" : "Rs ") + hi.toLocaleString("en-US")) + (suffix || ""),
  was: (cur === "USD" ? "$" : "Rs ") + (lo === hi ? (lo * OFF).toLocaleString("en-US") : (lo * OFF).toLocaleString("en-US") + " – " + (cur === "USD" ? "$" : "Rs ") + (hi * OFF).toLocaleString("en-US")) + (suffix || "")
}));

/* ---------------- 8 dedicated, indexable service routes ----------------
   Each route is a standalone page rendered in English and Urdu. The matching
   cards in SERVICES16, the hero cards and the footer point here instead of
   repeating a handful of legacy anchors. */
const SERVICE_ROUTES = [
  {
    slug: "web-development-pakistan", img: "svc-website", price: 14000, market: "pk",
    related: ["ecommerce-development-pakistan", "erp-software-pakistan", "crm-development-pakistan"],
    en: {
      name: "Web Development",
      title: "Web Development Pakistan — Websites From PKR 14,000",
      desc: "Wafa Smart Tech builds fast, SEO-ready business websites in Pakistan from PKR 14,000 with free shared hosting, 3 free demos and full source-code ownership.",
      h1: "Web Development in Pakistan — High-Converting Websites From PKR 14,000",
      intro: "From a five-page company profile to a complex web application, we design, build, launch and hand over the whole project. Every website is mobile-first, technically SEO-ready and wired to WhatsApp so enquiries reach you the moment they arrive.",
      includedHeading: "What every web development project includes",
      included: [
        "Responsive, mobile-first layout tested on phones, tablets and desktops",
        "On-page SEO: titles, meta descriptions, heading structure, alt text and schema",
        "WhatsApp, call and enquiry-form buttons connected to your number",
        "Speed tuning with WebP images, lazy loading and hashed assets",
        "Google Analytics, Search Console and sitemap submission",
        "Free shared hosting for the first year and source-code handover"
      ],
      whyHeading: "Why businesses choose our web development",
      why: [
        ["Fixed published price", "You see the full cost before work starts — PKR 14,000 for any business website, with no surprise invoices."],
        ["Built to convert", "Clear calls to action, fast pages and WhatsApp-first enquiry flows turn visitors into real conversations."],
        ["Yours to own", "Domain, hosting, admin access and source code are handed over in your name when the project goes live."]
      ],
      faqHeading: "Web development questions",
      faqs: [
        ["How much does a business website cost in Pakistan?", "A complete business website is a fixed PKR 14,000 at Wafa Smart Tech, including free shared hosting for the first year, three free demo designs, on-page SEO and source-code handover."],
        ["How long does a website take to build?", "Most business websites go live in 7 to 14 working days after the content and advance are received. Larger web applications are delivered in agreed phases."],
        ["Do I own the website and the code?", "Yes. The domain, hosting account, admin access and the full source code are registered and handed over in your name."]
      ]
    },
    ur: {
      name: "ویب ڈیولپمنٹ",
      title: "پاکستان میں ویب ڈیولپمنٹ — ویب سائٹس ۱۴,۰۰۰ روپے سے",
      desc: "وفا سمارٹ ٹیک پاکستان میں تیز اور SEO کے لیے تیار بزنس ویب سائٹس ۱۴,۰۰۰ روپے میں بناتی ہے — فری شیڈ ہوسٹنگ، تین مفت ڈیمو اور مکمل سورس کوڈ کے ساتھ۔",
      h1: "پاکستان میں ویب ڈیولپمنٹ — زیادہ کنورژن دینے والی ویب سائٹس ۱۴,۰۰۰ روپے سے",
      intro: "پانچ صفحوں کے تعارفی سائٹ سے لے کر پیچیدہ ویب ایپلیکیشن تک، ہم پورا پروجیکٹ ڈیزائن، تعمیر، لانچ اور حوالے کرتے ہیں۔ ہر ویب سائٹ موبائل فرسٹ، تکنیکی طور پر SEO کے لیے تیار اور واٹس ایپ سے منسلک ہوتی ہے تاکہ ہر انکوائری فوراً آپ تک پہنچے۔",
      includedHeading: "ہر ویب ڈیولپمنٹ پروجیکٹ میں کیا شامل ہے",
      included: [
        "موبائل فرسٹ ریسپانسیو لے آؤٹ، فون، ٹیبلٹ اور ڈیسک ٹاپ پر ٹیسٹ شدہ",
        "آن پیج SEO: ٹائٹل، میٹا ڈسکرپشن، ہیڈنگ اسٹرکچر، آلٹ ٹیکسٹ اور اسکیما",
        "واٹس ایپ، کال اور انکوائری فارم کے بٹن آپ کے نمبر سے منسلک",
        "WebP تصاویر، لیزی لوڈنگ اور ہیشڈ اثاثوں کے ساتھ اسپیڈ ٹیوننگ",
        "گوگل اینالیٹکس، سرچ کنسول اور سائٹ میپ جمع کرانا",
        "پہلے سال فری شیڈ ہوسٹنگ اور مکمل سورس کوڈ کی حوالگی"
      ],
      whyHeading: "کاروبار ہماری ویب ڈیولپمنٹ کیوں چنتے ہیں",
      why: [
        ["مقررہ شائع شدہ قیمت", "کام شروع ہونے سے پہلے پوری لاگت نظر آتی ہے — کسی بھی بزنس ویب سائٹ کے لیے ۱۴,۰۰۰ روپے، کوئی چھپا بل نہیں۔"],
        ["کنورژن کے لیے بنی", "واضح کال ٹو ایکشن، تیز صفحات اور واٹس ایپ فرسٹ انکوائری فلو وزٹرز کو حقیقی گفتگو میں بدلتے ہیں۔"],
        ["آپ کی ملکیت", "ڈومین، ہوسٹنگ، ایڈمن رسائی اور سورس کوڈ لانچ کے وقت آپ کے نام پر حوالے کیے جاتے ہیں۔"]
      ],
      faqHeading: "ویب ڈیولپمنٹ کے سوالات",
      faqs: [
        ["پاکستان میں بزنس ویب سائٹ کی قیمت کتنی ہے؟", "وفا سمارٹ ٹیک پر مکمل بزنس ویب سائٹ ۱۴,۰۰۰ روپے مقررہ ہے، جس میں پہلے سال فری شیڈ ہوسٹنگ، تین مفت ڈیمو ڈیزائن، آن پیج SEO اور سورس کوڈ شامل ہے۔"],
        ["ویب سائٹ بننے میں کتنا وقت لگتا ہے؟", "مواد اور ایڈوانس ملنے کے بعد زیادہ تر بزنس ویب سائٹس ۷ سے ۱۴ کاروباری دنوں میں لائیو ہو جاتی ہیں۔ بڑی ایپلیکیشنز طے شدہ مراحل میں دی جاتی ہیں۔"],
        ["کیا ویب سائٹ اور کوڈ میری ملکیت ہوں گے؟", "جی ہاں۔ ڈومین، ہوسٹنگ اکاؤنٹ، ایڈمن رسائی اور مکمل سورس کوڈ آپ کے نام پر رجسٹر اور حوالے کیے جاتے ہیں۔"]
      ]
    }
  },
  {
    slug: "ecommerce-development-pakistan", img: "svc-ecommerce", price: 14000, market: "pk",
    related: ["web-development-pakistan", "pos-software-pakistan", "crm-development-pakistan"],
    en: {
      name: "E-Commerce Development",
      title: "E-Commerce Development Pakistan — Stores From PKR 14,000",
      desc: "Launch a complete online store in Pakistan from PKR 14,000 — product catalogue, cart, COD and card checkout, order admin and free shared hosting included.",
      h1: "E-Commerce Development in Pakistan — Online Stores From PKR 14,000",
      intro: "We build the whole store, not just a pretty homepage: catalogue, cart, checkout, courier-ready order management and a dashboard that shows what is selling. Cash-on-delivery, bank transfer and card or wallet gateways are configured for how Pakistani shoppers actually pay.",
      includedHeading: "What your online store includes",
      included: [
        "Product catalogue with categories, variants, stock levels and galleries",
        "Cart and checkout with COD, bank transfer and JazzCash or EasyPaisa",
        "Order management with statuses, invoices and customer history",
        "Delivery rules by city, weight or order value, ready for couriers",
        "Admin dashboard for sales, top products, low stock and abandoned carts",
        "Meta pixel, WhatsApp order alerts and free shared hosting for one year"
      ],
      whyHeading: "Why our e-commerce builds sell more",
      why: [
        ["Checkout built for Pakistan", "COD, bank transfer and local wallets sit next to card payments, so no customer is lost at the last step."],
        ["Orders, not just visits", "Every product page is written and structured for search, and WhatsApp follow-ups recover abandoned carts."],
        ["One dashboard", "Stock, orders, customers and sales reports live in one admin area your team can run without a developer."]
      ],
      faqHeading: "E-commerce questions",
      faqs: [
        ["How much does an online store cost in Pakistan?", "A complete e-commerce store is a fixed PKR 14,000 at Wafa Smart Tech, including the product catalogue, cart, COD and wallet checkout, order admin, free shared hosting and source-code handover."],
        ["Can the store accept cash on delivery?", "Yes. COD is configured by default, alongside bank transfer, JazzCash, EasyPaisa and card gateways when you have merchant accounts."],
        ["Will the store be ready for Facebook and Instagram ads?", "Yes. We install the Meta pixel, product feeds and WhatsApp order notifications so paid traffic can be measured and followed up."]
      ]
    },
    ur: {
      name: "ای کامرس ڈیولپمنٹ",
      title: "پاکستان میں ای کامرس ڈیولپمنٹ — اسٹورز ۱۴,۰۰۰ روپے سے",
      desc: "پاکستان میں مکمل آن لائن اسٹور ۱۴,۰۰۰ روپے میں شروع کریں — پروڈکٹ کیٹلاگ، کارٹ، COD اور کارڈ چیک آؤٹ، آرڈر ایڈمن اور فری شیڈ ہوسٹنگ شامل۔",
      h1: "پاکستان میں ای کامرس ڈیولپمنٹ — آن لائن اسٹورز ۱۴,۰۰۰ روپے سے",
      intro: "ہم صرف خوبصورت ہوم پیج نہیں، پورا اسٹور بناتے ہیں: کیٹلاگ، کارٹ، چیک آؤٹ، کوریئر کے لیے تیار آرڈر مینجمنٹ اور ایسا ڈیش بورڈ جو بتاتا ہے کیا بک رہا ہے۔ کیش آن ڈیلیوری، بینک ٹرانسفر اور کارڈ یا والٹ گیٹ ویز پاکستانی خریداروں کے طریقے کے مطابق ترتیب دیے جاتے ہیں۔",
      includedHeading: "آپ کے آن لائن اسٹور میں کیا شامل ہے",
      included: [
        "پروڈکٹ کیٹلاگ: کیٹیگریز، ویریئنٹس، اسٹاک لیول اور گیلریاں",
        "کارٹ اور چیک آؤٹ: COD، بینک ٹرانسفر اور جاز کیش یا ایزی پیسہ",
        "آرڈر مینجمنٹ: اسٹیٹس، انوائس اور کسٹمر ہسٹری",
        "شہر، وزن یا آرڈر ویلیو کے مطابق ڈیلیوری رولز، کوریئر کے لیے تیار",
        "ایڈمن ڈیش بورڈ: سیلز، ٹاپ پروڈکٹس، کم اسٹاک اور چھوڑے ہوئے کارٹس",
        "میٹا پکسل، واٹس ایپ آرڈر الرٹس اور ایک سال فری شیڈ ہوسٹنگ"
      ],
      whyHeading: "ہماری ای کامرس کیوں زیادہ بکتی ہے",
      why: [
        ["پاکستان کے لیے چیک آؤٹ", "COD، بینک ٹرانسفر اور مقامی والٹس کارڈ پیمنٹس کے ساتھ ہیں، اس لیے کوئی کسٹمر آخری قدم پر نہیں رکتا۔"],
        ["صرف وزٹ نہیں، آرڈرز", "ہر پروڈکٹ صفحہ سرچ کے لیے لکھا اور ترتیب دیا جاتا ہے اور واٹس ایپ فالو اپ چھوڑے ہوئے کارٹ واپس لاتا ہے۔"],
        ["ایک ڈیش بورڈ", "اسٹاک، آرڈرز، کسٹمرز اور سیلز رپورٹس ایک ایڈمن ایریا میں، جسے آپ کی ٹیم ڈیولپر کے بغیر چلا سکتی ہے۔"]
      ],
      faqHeading: "ای کامرس کے سوالات",
      faqs: [
        ["پاکستان میں آن لائن اسٹور کی قیمت کتنی ہے؟", "وفا سمارٹ ٹیک پر مکمل ای کامرس اسٹور ۱۴,۰۰۰ روپے مقررہ ہے، جس میں پروڈکٹ کیٹلاگ، کارٹ، COD اور والٹ چیک آؤٹ، آرڈر ایڈمن، فری شیڈ ہوسٹنگ اور سورس کوڈ شامل ہے۔"],
        ["کیا اسٹور کیش آن ڈیلیوری لے سکتا ہے؟", "جی ہاں۔ COD پہلے سے ترتیب دیا جاتا ہے، ساتھ بینک ٹرانسفر، جاز کیش، ایزی پیسہ اور مرچنٹ اکاؤنٹ ہونے پر کارڈ گیٹ ویز بھی۔"],
        ["کیا اسٹور فیس بک اور انسٹاگرام اشتہارات کے لیے تیار ہوگا؟", "جی ہاں۔ ہم میٹا پکسل، پروڈکٹ فیڈز اور واٹس ایپ آرڈر الرٹس لگاتے ہیں تاکہ ادا شدہ ٹریفک کی پیمائش اور فالو اپ ہو سکے۔"]
      ]
    }
  },
  {
    slug: "erp-software-pakistan", img: "svc-erp", price: 20000, market: "pk",
    related: ["crm-development-pakistan", "pos-software-pakistan", "zatca-erp-saudi-arabia"],
    en: {
      name: "ERP Software",
      title: "ERP Software Pakistan — Custom ERP From PKR 20,000",
      desc: "Custom ERP software in Pakistan from PKR 20,000: accounts, inventory, purchases, HR, payroll and multi-branch reporting in one connected, role-based system.",
      h1: "ERP Software Development in Pakistan — From PKR 20,000",
      intro: "Most businesses do not need every ERP module on day one. We start with the department that hurts most — accounts, inventory or purchases — and add modules as your team settles in. You get one database, one login and reports that finally agree with each other.",
      includedHeading: "ERP modules you can switch on",
      included: [
        "Accounts with vouchers, tax heads, receivables and payables",
        "Inventory with multi-warehouse stock, indents and transfers",
        "Purchases, suppliers, purchase orders and goods receipt",
        "HR, payroll, attendance and employee records",
        "Approval workflows, role-based limits and a full audit trail",
        "MIS dashboard with margin, wastage, dead stock and branch reports"
      ],
      whyHeading: "Why custom ERP beats off-the-shelf software",
      why: [
        ["Fits your workflow", "We model the way your team already works instead of forcing months of process changes."],
        ["Start small, grow safely", "Go live with the module that matters first, then add the next one without rebuilding the system."],
        ["No per-user tax", "You own the source code and the hosting, so adding staff does not add licence fees every month."]
      ],
      faqHeading: "ERP questions",
      faqs: [
        ["How much does ERP software cost in Pakistan?", "A custom ERP starts at a fixed PKR 20,000 for the first working module, with accounts, inventory, purchases, HR and reporting added in agreed phases at the published rate."],
        ["Can it handle more than one branch or warehouse?", "Yes. Multi-branch and multi-warehouse stock, transfers, branch-level reporting and role limits are part of the system."],
        ["Will my staff need training?", "Yes, and it is included. We train each department, provide written SOPs and stay available for support after launch."]
      ]
    },
    ur: {
      name: "ERP سوفٹ ویئر",
      title: "پاکستان میں ERP سوفٹ ویئر — کسٹم ERP ۲۰,۰۰۰ روپے سے",
      desc: "پاکستان میں کسٹم ERP سوفٹ ویئر ۲۰,۰۰۰ روپے سے: اکاؤنٹس، انوینٹری، خریداری، HR، پے رول اور ملٹی برانچ رپورٹنگ ایک منسلک، رول بیسڈ سسٹم میں۔",
      h1: "پاکستان میں ERP سوفٹ ویئر ڈیولپمنٹ — ۲۰,۰۰۰ روپے سے",
      intro: "زیادہ تر کاروبار کو پہلے دن ERP کے تمام ماڈیولز کی ضرورت نہیں ہوتی۔ ہم اسی شعبے سے شروع کرتے ہیں جہاں سب سے زیادہ مسئلہ ہو — اکاؤنٹس، انوینٹری یا خریداری — اور ٹیم کے ساتھ ساتھ ماڈیولز بڑھاتے ہیں۔ آپ کو ایک ڈیٹابیس، ایک لاگ ان اور ایسی رپورٹس ملتی ہیں جو آخرکار ایک دوسرے سے میل کھاتی ہیں۔",
      includedHeading: "ERP ماڈیولز جو آپ آن کر سکتے ہیں",
      included: [
        "اکاؤنٹس: واؤچرز، ٹیکس ہیڈز، وصولیاں اور ادائیگیاں",
        "انوینٹری: ملٹی ویئر ہاؤس اسٹاک، انڈنٹس اور ٹرانسفرز",
        "خریداری: سپلائرز، پرچیز آرڈر اور گڈز رسید",
        "HR، پے رول، حاضری اور ملازمین کے ریکارڈ",
        "منظوری کے ورک فلو، رول کی حدیں اور مکمل آڈٹ ٹریل",
        "MIS ڈیش بورڈ: مارجن، ضیاع، ڈیڈ اسٹاک اور برانچ رپورٹس"
      ],
      whyHeading: "کسٹم ERP ریڈی میڈ سوفٹ ویئر سے بہتر کیوں ہے",
      why: [
        ["آپ کے طریقے کے مطابق", "ہم آپ کی ٹیم کے موجودہ طریقے کو ماڈل کرتے ہیں، مہینوں کی تبدیلی پر مجبور نہیں کرتے۔"],
        ["چھوٹے سے شروع، محفوظ ترقی", "پہلے اہم ماڈیول لائیو کریں، پھر سسٹم دوبارہ بنائے بغیر اگلا شامل کریں۔"],
        ["فی صارف فیس نہیں", "سورس کوڈ اور ہوسٹنگ آپ کی ملکیت ہے، اس لیے عملہ بڑھانے پر ہر ماہ لائسنس فیس نہیں لگتی۔"]
      ],
      faqHeading: "ERP کے سوالات",
      faqs: [
        ["پاکستان میں ERP سوفٹ ویئر کی قیمت کتنی ہے؟", "کسٹم ERP پہلے کام کرنے والے ماڈیول کے لیے ۲۰,۰۰۰ روپے مقررہ سے شروع ہوتا ہے، اکاؤنٹس، انوینٹری، خریداری، HR اور رپورٹنگ طے شدہ مراحل میں شائع شدہ ریٹ پر شامل ہوتے ہیں۔"],
        ["کیا یہ ایک سے زیادہ برانچ یا ویئر ہاؤس سنبھال سکتا ہے؟", "جی ہاں۔ ملٹی برانچ اور ملٹی ویئر ہاؤس اسٹاک، ٹرانسفرز، برانچ رپورٹنگ اور رول حدود سسٹم کا حصہ ہیں۔"],
        ["کیا میرے عملے کو تربیت کی ضرورت ہوگی؟", "جی ہاں، اور یہ شامل ہے۔ ہم ہر شعبے کو تربیت دیتے ہیں، تحریری SOPs دیتے ہیں اور لانچ کے بعد سپورٹ کے لیے دستیاب رہتے ہیں۔"]
      ]
    }
  },
  {
    slug: "crm-development-pakistan", img: "svc-crm", price: 20000, market: "pk",
    related: ["erp-software-pakistan", "web-development-pakistan", "ai-voice-chat-agents-pakistan"],
    en: {
      name: "CRM Development",
      title: "CRM Development Pakistan — Sales CRM From PKR 20,000",
      desc: "Custom CRM development in Pakistan from PKR 20,000 — leads, pipelines, follow-ups, WhatsApp and email automation plus staff performance reporting in one place.",
      h1: "CRM Development in Pakistan — Close More Deals From PKR 20,000",
      intro: "If leads live in WhatsApp, notebooks and three different phones, deals leak every week. We put every enquiry, call, quotation and follow-up in one CRM that your sales team can actually use from a phone, with reminders that fire before a deal goes cold.",
      includedHeading: "What your CRM includes",
      included: [
        "Leads from website forms, WhatsApp, Facebook and manual entry in one inbox",
        "Pipeline stages with deal value, probability and expected close date",
        "Automatic follow-up reminders and assignment rules per salesperson",
        "Customer timeline: calls, meetings, quotations, invoices and notes",
        "Reports per rep, per source and per month with one-click export",
        "Editable WhatsApp and email templates plus mobile-friendly screens"
      ],
      whyHeading: "Why a custom CRM beats a spreadsheet",
      why: [
        ["Nothing leaks", "Every lead is owned, dated and reminded, so a busy week does not quietly bury a hot deal."],
        ["Your sales process", "Stages, fields and approvals match how you actually sell instead of a rigid foreign template."],
        ["WhatsApp first", "Follow-ups and templates work where Pakistani buyers already reply — WhatsApp and a phone call."]
      ],
      faqHeading: "CRM questions",
      faqs: [
        ["How much does a custom CRM cost in Pakistan?", "CRM development starts at a fixed PKR 20,000 at Wafa Smart Tech, including leads, pipeline stages, follow-up reminders, staff reports, WhatsApp templates and source-code handover."],
        ["Can it connect to our website and WhatsApp?", "Yes. Website forms, WhatsApp enquiries, Facebook leads and email can all write into the same CRM inbox."],
        ["Can each salesperson only see their own leads?", "Yes. Role-based access lets each rep see their own pipeline while managers see the full team and export reports."]
      ]
    },
    ur: {
      name: "CRM ڈیولپمنٹ",
      title: "پاکستان میں CRM ڈیولپمنٹ — سیلز CRM ۲۰,۰۰۰ روپے سے",
      desc: "پاکستان میں کسٹم CRM ڈیولپمنٹ ۲۰,۰۰۰ روپے سے — لیڈز، پائپ لائن، فالو اپ، واٹس ایپ اور ای میل آٹومیشن کے ساتھ اسٹاف پرفارمنس رپورٹنگ۔",
      h1: "پاکستان میں CRM ڈیولپمنٹ — زیادہ ڈیلز ۲۰,۰۰۰ روپے سے",
      intro: "اگر لیڈز واٹس ایپ، کاپیوں اور تین مختلف فونز میں پڑی ہیں تو ہر ہفتے ڈیلز ضائع ہوتی ہیں۔ ہم ہر انکوائری، کال، کوٹیشن اور فالو اپ ایک CRM میں لاتے ہیں جسے آپ کی سیلز ٹیم فون سے استعمال کر سکے، اور ڈیل ٹھنڈی ہونے سے پہلے یاد دہانیاں چلیں۔",
      includedHeading: "آپ کے CRM میں کیا شامل ہے",
      included: [
        "ویب سائٹ فارم، واٹس ایپ، فیس بک اور دستی اندراج سے لیڈز ایک ان باکس میں",
        "پائپ لائن مراحل: ڈیل ویلیو، امکان اور متوقع کلوزنگ تاریخ",
        "خودکار فالو اپ یاد دہانیاں اور ہر سیلز پرسن کے لیے اسائنمنٹ رولز",
        "کسٹمر ٹائم لائن: کالز، میٹنگز، کوٹیشنز، انوائسز اور نوٹس",
        "ہر ریپ، ہر ذریعہ اور ہر ماہ کی رپورٹس، ایک کلک ایکسپورٹ",
        "قابل ترمیم واٹس ایپ اور ای میل ٹیمپلیٹس اور موبائل فرینڈلی اسکرینیں"
      ],
      whyHeading: "کسٹم CRM اسپریڈ شیٹ سے بہتر کیوں ہے",
      why: [
        ["کچھ ضائع نہیں ہوتا", "ہر لیڈ کی ذمہ داری، تاریخ اور یاد دہانی ہوتی ہے، اس لیے مصروف ہفتہ گرم ڈیل کو خاموشی سے نہیں دباتا۔"],
        ["آپ کا سیلز عمل", "مراحل، فیلڈز اور منظوریاں آپ کے طریقے کے مطابق، کسی سخت غیر ملکی ٹیمپلیٹ کے مطابق نہیں۔"],
        ["واٹس ایپ پہلے", "فالو اپ اور ٹیمپلیٹس وہاں کام کرتے ہیں جہاں پاکستانی خریدار جواب دیتے ہیں — واٹس ایپ اور کال۔"]
      ],
      faqHeading: "CRM کے سوالات",
      faqs: [
        ["پاکستان میں کسٹم CRM کی قیمت کتنی ہے؟", "وفا سمارٹ ٹیک پر CRM ڈیولپمنٹ ۲۰,۰۰۰ روپے مقررہ سے شروع ہوتی ہے، جس میں لیڈز، پائپ لائن مراحل، فالو اپ یاد دہانیاں، اسٹاف رپورٹس، واٹس ایپ ٹیمپلیٹس اور سورس کوڈ شامل ہے۔"],
        ["کیا یہ ہماری ویب سائٹ اور واٹس ایپ سے جڑ سکتا ہے؟", "جی ہاں۔ ویب سائٹ فارم، واٹس ایپ انکوائریاں، فیس بک لیڈز اور ای میل سب ایک ہی CRM ان باکس میں آ سکتے ہیں۔"],
        ["کیا ہر سیلز پرسن صرف اپنی لیڈز دیکھ سکتا ہے؟", "جی ہاں۔ رول بیسڈ رسائی سے ہر ریپ اپنی پائپ لائن دیکھتا ہے جبکہ مینیجر پوری ٹیم دیکھ کر رپورٹ ایکسپورٹ کر سکتا ہے۔"]
      ]
    }
  },
  {
    slug: "pos-software-pakistan", img: "svc-pos", price: 20000, market: "pk",
    related: ["erp-software-pakistan", "ecommerce-development-pakistan", "crm-development-pakistan"],
    en: {
      name: "POS Software",
      title: "POS Software Pakistan — Billing & Stock From PKR 20,000",
      desc: "POS software in Pakistan from PKR 20,000: fast billing, barcode scanning, stock control, multi-counter sales, returns and daily Z-report reconciliation.",
      h1: "POS Software in Pakistan — Billing, Stock & Reports From PKR 20,000",
      intro: "A queue at the counter costs sales. Our POS keeps billing fast, protects stock with barcode-level control and gives you an honest day-close report every night, across one counter or several branches.",
      includedHeading: "What your POS includes",
      included: [
        "Fast billing with barcode scanning, held bills, returns and exchanges",
        "Cash, card, credit and split payments with daily Z-report and drawer log",
        "Inventory with re-order levels, batch or expiry and stock-take tools",
        "Multi-counter and multi-outlet billing on one central price list",
        "Customer ledger with credit limits and WhatsApp receipts",
        "Discount and void permissions per role plus 80mm and A4 printing"
      ],
      whyHeading: "Why shops switch to our POS",
      why: [
        ["Speed at the counter", "Keyboard shortcuts, barcode scanning and held bills keep the queue moving at peak hours."],
        ["Stock you can trust", "Every sale, return and transfer updates stock, so re-order levels reflect reality, not guesswork."],
        ["Reports that reconcile", "Cash drawer, card totals and credit sales are separated so day-close takes minutes, not hours."]
      ],
      faqHeading: "POS questions",
      faqs: [
        ["How much does POS software cost in Pakistan?", "POS software starts at a fixed PKR 20,000 at Wafa Smart Tech, including billing, barcode stock control, returns, customer ledger, Z-reports and source-code handover."],
        ["Can it run on more than one counter?", "Yes. Multi-counter and multi-outlet billing runs on one central price list, with role permissions per counter."],
        ["Does it work if the internet is down?", "The POS is built to keep billing locally and sync when the connection returns, so a brief outage does not stop sales."]
      ]
    },
    ur: {
      name: "POS سوفٹ ویئر",
      title: "پاکستان میں POS سوفٹ ویئر — بلنگ اور اسٹاک ۲۰,۰۰۰ سے",
      desc: "پاکستان میں POS سوفٹ ویئر ۲۰,۰۰۰ روپے سے: تیز بلنگ، بارکوڈ اسکیننگ، اسٹاک کنٹرول، ملٹی کاؤنٹر سیلز، واپسی اور روزانہ Z-رپورٹ۔",
      h1: "پاکستان میں POS سوفٹ ویئر — بلنگ، اسٹاک اور رپورٹس ۲۰,۰۰۰ روپے سے",
      intro: "کاؤنٹر پر قطار سیلز ضائع کرتی ہے۔ ہمارا POS بلنگ تیز رکھتا ہے، بارکوڈ سطح کے کنٹرول سے اسٹاک محفوظ کرتا ہے اور ہر رات ایماندار ڈے کلوز رپورٹ دیتا ہے — ایک کاؤنٹر ہو یا کئی برانچیں۔",
      includedHeading: "آپ کے POS میں کیا شامل ہے",
      included: [
        "تیز بلنگ: بارکوڈ اسکیننگ، ہیلڈ بلز، واپسی اور ایکسچینج",
        "کیش، کارڈ، کریڈٹ اور اسپلٹ پیمنٹس، روزانہ Z-رپورٹ اور ڈراور لاگ",
        "انوینٹری: ری آرڈر لیول، بیچ یا ایکسپائری اور اسٹاک ٹیک",
        "ایک مرکزی قیمت کی فہرست پر ملٹی کاؤنٹر اور ملٹی آؤٹ لیٹ بلنگ",
        "کسٹمر لیجر: کریڈٹ لمٹ اور واٹس ایپ رسیدیں",
        "فی رول ڈسکاؤنٹ اور ووئڈ اجازت، 80mm اور A4 پرنٹنگ"
      ],
      whyHeading: "دکانیں ہمارے POS پر کیوں آتی ہیں",
      why: [
        ["کاؤنٹر پر رفتار", "کی بورڈ شارٹ کٹس، بارکوڈ اسکیننگ اور ہیلڈ بلز مصروف اوقات میں قطار چلاتے رہتے ہیں۔"],
        ["قابل اعتماد اسٹاک", "ہر سیل، واپسی اور ٹرانسفر اسٹاک اپ ڈیٹ کرتا ہے، اس لیے ری آرڈر لیول حقیقت دکھاتا ہے۔"],
        ["میل کھاتی رپورٹس", "کیش ڈراور، کارڈ ٹوٹل اور کریڈٹ سیل الگ ہوتے ہیں، اس لیے ڈے کلوز منٹوں میں ہوتا ہے۔"]
      ],
      faqHeading: "POS کے سوالات",
      faqs: [
        ["پاکستان میں POS سوفٹ ویئر کی قیمت کتنی ہے؟", "وفا سمارٹ ٹیک پر POS سوفٹ ویئر ۲۰,۰۰۰ روپے مقررہ سے شروع ہوتا ہے، جس میں بلنگ، بارکوڈ اسٹاک کنٹرول، واپسی، کسٹمر لیجر، Z-رپورٹس اور سورس کوڈ شامل ہے۔"],
        ["کیا یہ ایک سے زیادہ کاؤنٹر پر چل سکتا ہے؟", "جی ہاں۔ ملٹی کاؤنٹر اور ملٹی آؤٹ لیٹ بلنگ ایک مرکزی قیمت کی فہرست پر چلتی ہے، ہر کاؤنٹر کے لیے رول اجازت کے ساتھ۔"],
        ["اگر انٹرنیٹ بند ہو تو کیا ہوگا؟", "POS مقامی طور پر بلنگ جاری رکھنے اور کنکشن آنے پر سنک کرنے کے لیے بنایا جاتا ہے، اس لیے مختصر بندش سیلز نہیں روکتی۔"]
      ]
    }
  },
  {
    slug: "travel-booking-portal-pakistan", img: "svc-booking", price: 20000, market: "pk",
    related: ["web-development-pakistan", "erp-software-pakistan", "ai-voice-chat-agents-pakistan"],
    en: {
      name: "Travel Booking Portal",
      title: "Travel Booking Portal Pakistan — From PKR 20,000",
      desc: "Build a travel booking portal in Pakistan from PKR 20,000 — flight and hotel search, supplier feeds, agent wallets, markup rules and full booking management.",
      h1: "Travel Booking Portal Development in Pakistan — From PKR 20,000",
      intro: "A travel agency website should do more than list packages. We build portals that search, quote, hold, confirm and ticket — with agent wallets, markup rules and invoices — while keeping a fast, WhatsApp-friendly website in front for direct enquiries.",
      includedHeading: "What your travel portal includes",
      included: [
        "Flight, hotel and tour search with supplier, consolidator or GDS feeds",
        "Live availability, markup rules and multi-currency quoting",
        "Sub-agent portal with commission, wallet and credit-limit control",
        "Booking lifecycle: hold, confirm, ticket, cancel and refund history",
        "Automatic invoice, e-ticket and voucher delivery by email and WhatsApp",
        "Payment gateway with reconciliation plus admin control of fare rules"
      ],
      whyHeading: "Why agencies choose our portal",
      why: [
        ["Sell while you sleep", "Search-to-book flows and instant vouchers let customers and sub-agents transact outside office hours."],
        ["Control every margin", "Markup rules, commissions and wallet limits are set by you per supplier, route or agent."],
        ["One source of truth", "Bookings, payments, tickets and refunds stay in one ledger instead of scattered spreadsheets."]
      ],
      faqHeading: "Travel portal questions",
      faqs: [
        ["How much does a travel booking portal cost in Pakistan?", "A travel booking portal starts at a fixed PKR 20,000 at Wafa Smart Tech, including search-to-book flows, agent management, invoices, WhatsApp delivery and source-code handover."],
        ["Can it connect to a GDS or consolidator?", "Yes. We connect supplier, consolidator or GDS APIs where you have credentials, and design fallback flows where you do not."],
        ["Can sub-agents log in and book?", "Yes. The portal supports sub-agent accounts with commission, wallet balance and credit limits controlled by the admin."]
      ]
    },
    ur: {
      name: "ٹریول بکنگ پورٹل",
      title: "پاکستان میں ٹریول بکنگ پورٹل — ۲۰,۰۰۰ روپے سے",
      desc: "پاکستان میں ٹریول بکنگ پورٹل ۲۰,۰۰۰ روپے سے بنوائیں — فلائٹ اور ہوٹل سرچ، سپلائر فیڈز، ایجنٹ والٹ، مارک اپ رولز اور مکمل بکنگ مینجمنٹ۔",
      h1: "پاکستان میں ٹریول بکنگ پورٹل ڈیولپمنٹ — ۲۰,۰۰۰ روپے سے",
      intro: "ٹریول ایجنسی کی ویب سائٹ صرف پیکجز کی فہرست نہیں ہونی چاہیے۔ ہم ایسے پورٹل بناتے ہیں جو سرچ، کوٹ، ہولڈ، کنفرم اور ٹکٹ کرتے ہیں — ایجنٹ والٹ، مارک اپ رولز اور انوائسز کے ساتھ — جبکہ سامنے براہ راست انکوائری کے لیے تیز، واٹس ایپ فرینڈلی ویب سائٹ رہتی ہے۔",
      includedHeading: "آپ کے ٹریول پورٹل میں کیا شامل ہے",
      included: [
        "فلائٹ، ہوٹل اور ٹور سرچ، سپلائر، کنسولیڈیٹر یا GDS فیڈز کے ساتھ",
        "لائیو دستیابی، مارک اپ رولز اور ملٹی کرنسی کوٹنگ",
        "سب ایجنٹ پورٹل: کمیشن، والٹ اور کریڈٹ لمٹ کنٹرول",
        "بکنگ لائف سائیکل: ہولڈ، کنفرم، ٹکٹ، کینسل اور ریفنڈ ہسٹری",
        "خودکار انوائس، ای ٹکٹ اور واؤچر ای میل اور واٹس ایپ پر",
        "پیمنٹ گیٹ وے کے ساتھ ری کنسیلیشن اور فیئر رولز کا ایڈمن کنٹرول"
      ],
      whyHeading: "ایجنسیاں ہمارا پورٹل کیوں چنتی ہیں",
      why: [
        ["آپ کے سونے کے دوران سیل", "سرچ ٹو بک فلو اور فوری واؤچرز کسٹمرز اور سب ایجنٹس کو دفتری اوقات کے بعد بھی لین دین دیتے ہیں۔"],
        ["ہر مارجن پر کنٹرول", "مارک اپ، کمیشن اور والٹ حدود آپ ہر سپلائر، روٹ یا ایجنٹ کے لیے طے کرتے ہیں۔"],
        ["ایک سچا ریکارڈ", "بکنگز، پیمنٹس، ٹکٹس اور ریفنڈز ایک لیجر میں رہتے ہیں، بکھری اسپریڈ شیٹس میں نہیں۔"]
      ],
      faqHeading: "ٹریول پورٹل کے سوالات",
      faqs: [
        ["پاکستان میں ٹریول بکنگ پورٹل کی قیمت کتنی ہے؟", "وفا سمارٹ ٹیک پر ٹریول بکنگ پورٹل ۲۰,۰۰۰ روپے مقررہ سے شروع ہوتا ہے، جس میں سرچ ٹو بک فلو، ایجنٹ مینجمنٹ، انوائسز، واٹس ایپ ڈیلیوری اور سورس کوڈ شامل ہے۔"],
        ["کیا یہ GDS یا کنسولیڈیٹر سے جڑ سکتا ہے؟", "جی ہاں۔ جہاں آپ کے پاس اسناد ہوں ہم سپلائر، کنسولیڈیٹر یا GDS APIs جوڑتے ہیں، اور جہاں نہ ہوں وہاں متبادل فلو ڈیزائن کرتے ہیں۔"],
        ["کیا سب ایجنٹ لاگ ان کر کے بک کر سکتے ہیں؟", "جی ہاں۔ پورٹل سب ایجنٹ اکاؤنٹس، کمیشن، والٹ بیلنس اور ایڈمن کے کنٹرول کردہ کریڈٹ لمٹس کو سپورٹ کرتا ہے۔"]
      ]
    }
  },
  {
    slug: "ai-voice-chat-agents-pakistan", img: "svc-voice", price: 25000, market: "pk",
    related: ["crm-development-pakistan", "travel-booking-portal-pakistan", "web-development-pakistan"],
    en: {
      name: "AI Voice & Chat Agents",
      title: "AI Voice & Chat Agents Pakistan — From PKR 25,000",
      desc: "AI voice and chat agents for Pakistani businesses from PKR 25,000 — answer calls, qualify leads, book appointments and hand over to staff 24 hours a day.",
      h1: "AI Voice & Chat Agents in Pakistan — From PKR 25,000",
      intro: "Your customers call after office hours and message at midnight. Our AI agents answer in English and Urdu, qualify the enquiry, book the appointment and hand a clean summary to your team — on the phone, on WhatsApp or on the website.",
      includedHeading: "What your AI agent includes",
      included: [
        "Inbound voice agent that answers, qualifies and books without a hold queue",
        "Website and WhatsApp chat trained on your services, prices and FAQs",
        "Appointment confirmation, reminders and reschedules handled automatically",
        "English and Urdu conversation with natural turn taking",
        "Human handover with a spoken and written summary when needed",
        "Transcripts, dispositions, a daily report and source-code handover"
      ],
      whyHeading: "Why AI agents pay for themselves",
      why: [
        ["No missed lead", "Every call and message gets an instant, useful reply, even at 2am or during Eid holidays."],
        ["Staff on high-value work", "Routine questions, timings, prices and bookings are handled before a human picks up the phone."],
        ["Grounded in your business", "Answers come from your own documents, price list and policies, with an approval step before any write action."]
      ],
      faqHeading: "AI agent questions",
      faqs: [
        ["How much does an AI voice agent cost in Pakistan?", "AI voice and chat agents start at a fixed PKR 25,000 at Wafa Smart Tech, including the conversation design, knowledge base, integrations, dashboard and source-code handover."],
        ["Does it speak Urdu?", "Yes. The agents handle English and Urdu conversation, including natural turn taking and common Roman Urdu inputs."],
        ["What happens when the AI cannot answer?", "It hands over to a human with the full transcript and summary, or takes a message and creates a follow-up task in your CRM."]
      ]
    },
    ur: {
      name: "اے آئی وائس اور چیٹ ایجنٹس",
      title: "پاکستان میں اے آئی وائس اور چیٹ ایجنٹس — ۲۵,۰۰۰ سے",
      desc: "پاکستان میں کاروبار کے لیے اے آئی وائس اور چیٹ ایجنٹس ۲۵,۰۰۰ روپے سے — کالز کا جواب، لیڈ کوالیفائی، اپائنٹمنٹ بکنگ اور چوبیس گھنٹے اسٹاف کو حوالگی۔",
      h1: "پاکستان میں اے آئی وائس اور چیٹ ایجنٹس — ۲۵,۰۰۰ روپے سے",
      intro: "آپ کے کسٹمر دفتری اوقات کے بعد کال کرتے ہیں اور آدھی رات کو پیغام بھیجتے ہیں۔ ہمارے اے آئی ایجنٹ انگریزی اور اردو میں جواب دیتے ہیں، انکوائری کوالیفائی کرتے ہیں، اپائنٹمنٹ بک کرتے ہیں اور صاف خلاصہ آپ کی ٹیم کو دیتے ہیں — فون، واٹس ایپ یا ویب سائٹ پر۔",
      includedHeading: "آپ کے اے آئی ایجنٹ میں کیا شامل ہے",
      included: [
        "ان باؤنڈ وائس ایجنٹ جو بغیر ہولڈ قطار جواب، کوالیفائی اور بکنگ کرتا ہے",
        "ویب سائٹ اور واٹس ایپ چیٹ، آپ کی سروسز، قیمتوں اور FAQs پر تربیت یافتہ",
        "اپائنٹمنٹ کنفرمیشن، یاد دہانی اور ری شیڈول خودکار",
        "انگریزی اور اردو گفتگو، قدرتی باری کے ساتھ",
        "ضرورت پر انسانی حوالگی، بولی اور تحریری خلاصے کے ساتھ",
        "ٹرانسکرپٹس، ڈسپوزیشنز، روزانہ رپورٹ اور سورس کوڈ کی حوالگی"
      ],
      whyHeading: "اے آئی ایجنٹ اپنی لاگت کیوں پوری کرتے ہیں",
      why: [
        ["کوئی لیڈ نہیں چھوٹتی", "ہر کال اور پیغام کو فوری، مفید جواب ملتا ہے، چاہے رات دو بجے ہو یا عید کی چھٹیاں۔"],
        ["اسٹاف اہم کام پر", "روٹین سوالات، اوقات، قیمتیں اور بکنگز انسان کے فون اٹھانے سے پہلے نمٹ جاتے ہیں۔"],
        ["آپ کے کاروبار پر مبنی", "جوابات آپ کی دستاویزات، قیمت کی فہرست اور پالیسیوں سے آتے ہیں، کسی بھی تبدیلی سے پہلے منظوری کے ساتھ۔"]
      ],
      faqHeading: "اے آئی ایجنٹ کے سوالات",
      faqs: [
        ["پاکستان میں اے آئی وائس ایجنٹ کی قیمت کتنی ہے؟", "وفا سمارٹ ٹیک پر اے آئی وائس اور چیٹ ایجنٹس ۲۵,۰۰۰ روپے مقررہ سے شروع ہوتے ہیں، جس میں گفتگو کا ڈیزائن، نالج بیس، انٹیگریشنز، ڈیش بورڈ اور سورس کوڈ شامل ہے۔"],
        ["کیا یہ اردو بولتا ہے؟", "جی ہاں۔ ایجنٹ انگریزی اور اردو گفتگو سنبھالتے ہیں، قدرتی باری اور عام رومن اردو ان پٹس کے ساتھ۔"],
        ["جب اے آئی جواب نہ دے سکے تو کیا ہوتا ہے؟", "یہ مکمل ٹرانسکرپٹ اور خلاصے کے ساتھ انسان کو حوالہ کرتا ہے، یا پیغام لے کر آپ کے CRM میں فالو اپ ٹاسک بناتا ہے۔"]
      ]
    }
  },
  {
    slug: "zatca-erp-saudi-arabia", img: "svc-erp", price: 20000, market: "sa",
    related: ["erp-software-pakistan", "crm-development-pakistan", "web-development-pakistan"],
    en: {
      name: "ZATCA ERP Saudi Arabia",
      title: "ZATCA ERP Saudi Arabia — Phase 2 E-Invoicing",
      desc: "ZATCA-compliant ERP for Saudi Arabia: Phase 2 e-invoicing, QR invoices, VAT reports and Arabic/English workflows built by Wafa Smart Tech with role access.",
      h1: "ZATCA-Compliant ERP for Saudi Arabia — Phase 2 E-Invoicing",
      intro: "Saudi Arabia's ZATCA Phase 2 rules are strict about invoice format, QR codes and real-time clearance. We build ERP and invoicing workflows that generate compliant invoices, keep Arabic and English records in step and give your finance team a clean VAT trail.",
      includedHeading: "What the ZATCA ERP includes",
      included: [
        "ZATCA Phase 2 e-invoices with the required QR code and XML payload",
        "Arabic and English invoice layouts with VAT breakdown per line",
        "Real-time clearance and reporting integration with ZATCA endpoints",
        "VAT returns, input/output tax reports and audit-ready ledgers",
        "Accounts, inventory, purchases and customer records in one system",
        "Role-based access, audit trail and source-code handover"
      ],
      whyHeading: "Why Saudi businesses choose this build",
      why: [
        ["Compliance first", "Invoices are structured around ZATCA Phase 2 fields, so finance is not fixing rejected invoices every week."],
        ["Bilingual by design", "Arabic and English appear on the same invoice and in the same reports, not as an afterthought."],
        ["One team, two markets", "The same studio supports your Pakistan operations and your Saudi compliance build, which keeps costs and handovers simple."]
      ],
      faqHeading: "ZATCA ERP questions",
      faqs: [
        ["What is ZATCA Phase 2 e-invoicing?", "ZATCA Phase 2 requires Saudi businesses to issue structured electronic invoices, include a QR code, and integrate with ZATCA for clearance or reporting depending on turnover."],
        ["Do you build ZATCA-compliant invoices into the ERP?", "Yes. The ERP generates the invoice, QR code and XML payload, and connects to the ZATCA integration endpoints for clearance and reporting."],
        ["Can the ERP run in Arabic and English?", "Yes. Invoices, screens and reports are available in both Arabic and English, with the same data underneath."]
      ]
    },
    ur: {
      name: "زاتکا ERP سعودی عرب",
      title: "سعودی عرب میں زاتکا ERP — فیز ۲ ای انوائسنگ",
      desc: "سعودی عرب کے لیے زاتکا کمپلائنٹ ERP: فیز ۲ ای انوائسنگ، QR انوائسز، VAT رپورٹس اور عربی/انگریزی ورک فلو، وفا سمارٹ ٹیک کی جانب سے۔",
      h1: "سعودی عرب کے لیے زاتکا کمپلائنٹ ERP — فیز ۲ ای انوائسنگ",
      intro: "سعودی عرب کے زاتکا فیز ۲ قواعد انوائس فارمیٹ، QR کوڈز اور ریئل ٹائم کلیئرنس پر سخت ہیں۔ ہم ایسے ERP اور انوائسنگ ورک فلو بناتے ہیں جو کمپلائنٹ انوائسز بنائیں، عربی اور انگریزی ریکارڈ ساتھ رکھیں اور آپ کی فنانس ٹیم کو صاف VAT ٹریل دیں۔",
      includedHeading: "زاتکا ERP میں کیا شامل ہے",
      included: [
        "زاتکا فیز ۲ ای انوائسز، مطلوبہ QR کوڈ اور XML پے لوڈ کے ساتھ",
        "عربی اور انگریزی انوائس لے آؤٹس، ہر لائن پر VAT تفصیل کے ساتھ",
        "زاتکا اینڈ پوائنٹس کے ساتھ ریئل ٹائم کلیئرنس اور رپورٹنگ انٹیگریشن",
        "VAT ریٹرنز، ان پٹ/آؤٹ پٹ ٹیکس رپورٹس اور آڈٹ کے لیے تیار لیجرز",
        "اکاؤنٹس، انوینٹری، خریداری اور کسٹمر ریکارڈ ایک ہی سسٹم میں",
        "رول بیسڈ رسائی، آڈٹ ٹریل اور سورس کوڈ کی حوالگی"
      ],
      whyHeading: "سعودی کاروبار یہ بلڈ کیوں چنتے ہیں",
      why: [
        ["پہلے کمپلائنس", "انوائسز زاتکا فیز ۲ فیلڈز کے گرد ترتیب دی جاتی ہیں، اس لیے فنانس کو ہر ہفتے مسترد انوائسز ٹھیک نہیں کرنی پڑتیں۔"],
        ["ڈیزائن سے دو لسانی", "عربی اور انگریزی ایک ہی انوائس اور ایک ہی رپورٹس میں آتے ہیں، بعد کی سوچ کے طور پر نہیں۔"],
        ["ایک ٹیم، دو مارکیٹیں", "وہی اسٹوڈیو آپ کے پاکستان آپریشنز اور سعودی کمپلائنس بلڈ دونوں سنبھالتا ہے، جس سے لاگت اور حوالگی آسان رہتی ہے۔"]
      ],
      faqHeading: "زاتکا ERP کے سوالات",
      faqs: [
        ["زاتکا فیز ۲ ای انوائسنگ کیا ہے؟", "زاتکا فیز ۲ سعودی کاروبار سے مطالبہ کرتا ہے کہ وہ ساختی الیکٹرانک انوائسز جاری کریں، QR کوڈ شامل کریں اور ٹرن اوور کے مطابق کلیئرنس یا رپورٹنگ کے لیے زاتکا سے مربوط ہوں۔"],
        ["کیا آپERP میں زاتکا کمپلائنٹ انوائسز بناتے ہیں؟", "جی ہاں۔ ERP انوائس، QR کوڈ اور XML پے لوڈ بناتا ہے اور کلیئرنس و رپورٹنگ کے لیے زاتکا انٹیگریشن اینڈ پوائنٹس سے جڑتا ہے۔"],
        ["کیا ERP عربی اور انگریزی میں چل سکتا ہے؟", "جی ہاں۔ انوائسز، اسکرینیں اور رپورٹس عربی اور انگریزی دونوں میں دستیاب ہیں، نیچے ایک ہی ڈیٹا کے ساتھ۔"]
      ]
    }
  }
];

/* Render one bilingual service page. lang = "en" | "ur". */
function serviceRouteHTML(route, lang) {
  const ur = lang === "ur";
  const d = ur ? route.ur : route.en;
  const pre = ur ? "/ur" : "";
  const pathname = "/services/" + route.slug;
  const canonical = BASE + pre + pathname;
  const r = SVC_RATE[route.img] || SVC_RATE["svc-website"];
  const area = route.market === "sa" ? { "@type": "Country", name: "Saudi Arabia" } : { "@type": "Country", name: "Pakistan" };
  const related = route.related.map(s => SERVICE_ROUTES.find(x => x.slug === s)).filter(Boolean);
  const relatedHTML = related.map(s => {
    const sd = ur ? s.ur : s.en;
    return `<a class="w-case w-reveal" data-tilt href="${pre}/services/${s.slug}">
      <span class="w-case-body">
        <span class="w-kicker">${esc(sd.name)}</span>
        <h3 class="w-case-h">${esc(sd.title)}</h3>
        <p style="color:var(--txt2);font-size:.9rem;margin-top:8px">${esc(sd.desc)}</p>
        <span class="w-btn w-btn-goldline w-btn-sm" style="margin-top:14px">${ur ? "سروس دیکھیں" : "View service"} ${icon("arrow")}</span>
      </span>
    </a>`;
  }).join("");
  const included = d.included.map((f, i) => `<div class="w-feat w-reveal"><span class="num">0${i + 1}</span><div><h3>${esc(f)}</h3></div></div>`).join("");
  const why = d.why.map(([t, x]) => `<div class="w-feat w-reveal"><span class="num">${icon("check")}</span><div><h3>${esc(t)}</h3><p>${esc(x)}</p></div></div>`).join("");
  const faqs = d.faqs.map(([q, ans], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><div class="fa">${esc(ans)}</div></details>`).join("");
  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": canonical + "#service",
      name: d.name,
      serviceType: d.name + (route.market === "sa" ? " in Saudi Arabia" : " in Pakistan"),
      description: d.desc,
      url: canonical,
      provider: { "@id": BASE + "/#organization" },
      areaServed: area,
      offers: {
        "@type": "Offer",
        price: route.price,
        priceCurrency: "PKR",
        url: canonical,
        availability: "https://schema.org/InStock",
        priceValidUntil: "2026-12-31"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: ur ? "ہوم" : "Home", item: BASE + (ur ? "/ur/" : "/") },
        { "@type": "ListItem", position: 2, name: ur ? "سروسز" : "Services", item: BASE + pre + "/services.html" },
        { "@type": "ListItem", position: 3, name: d.name, item: canonical }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: d.faqs.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } }))
    }
  ];
  const cta = ur ? "اپنا پروجیکٹ شروع کریں" : "Start your project";
  const waMsg = ur
    ? `السلام علیکم وفا سمارٹ ٹیک! مجھے ${d.name} کے بارے میں معلومات چاہیے۔`
    : `Assalam o Alaikum Wafa Smart Tech! I need a quote for ${d.name}.`;
  const html = `${headHTML({
    title: d.title,
    desc: d.desc,
    canonical,
    path: pathname,
    lang: ur ? "ur" : "en",
    inlineCss: true,
    jsonld
  })}
${bgHTML()}
${announcementHTML()}
${headerHTML(canonical.replace(BASE, ""), pre)}
<main id="main">
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${esc(d.name)} · ${ur ? "پاکستان" : (route.market === "sa" ? "Saudi Arabia" : "Pakistan")}</span>
      <h1 class="w-lcp">${esc(d.h1)}</h1>
      <p class="w-lead w-float w-reveal">${esc(d.intro)}</p>
      <div class="w-cta-row">
        <a class="w-btn w-btn-gold w-btn-lg" href="${pre}/contact.html">${icon("rocket")}${cta}</a>
        <a class="w-btn w-btn-wa w-btn-lg" href="${wa(waMsg)}" target="_blank" rel="noopener">${icon("whatsapp")}${ur ? "واٹس ایپ کریں" : "WhatsApp us"}</a>
      </div>
      <p class="w-pkg-price"><em class="w-off" dir="auto">80% OFF</em><del dir="auto">${esc(r.was)}</del><b dir="auto">${esc(r.p)}</b><span class="w-host" dir="auto">🎁 ${ur ? "پہلے سال فری شیڈ ہوسٹنگ شامل" : "Free shared hosting for the first year"}</span></p>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${ur ? "شامل خدمات" : "What is included"}</span>
        <h2>${esc(d.includedHeading)}</h2>
      </div>
      <div class="w-feats" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${included}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${ur ? "ہم کیوں" : "Why us"}</span>
        <h2>${esc(d.whyHeading)}</h2>
      </div>
      <div class="w-feats" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${why}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-case w-reveal" style="max-width:860px;margin:0 auto">
        <div class="w-case-body">
          <span class="w-kicker">${ur ? "مقررہ قیمت" : "Fixed price"}</span>
          <h2 class="w-case-h">${esc(d.name)}</h2>
          <p class="w-pkg-price"><em class="w-off" dir="auto">80% OFF</em><del dir="auto">${esc(r.was)}</del><b dir="auto">${esc(r.p)}</b></p>
          <p class="w-host" dir="auto">🎁 ${ur ? "پہلے سال فری شیڈ ہوسٹنگ شامل" : "Free shared hosting for the first year"}</p>
          <p class="w-pkg-note">${ur ? "معمول کی شرح کٹی ہوئی، ادائیگی آفر ریٹ پر۔ ۵۰٪ ایڈوانس، ۵۰٪ ڈیلیوری پر۔" : "Standard rate struck through; you pay the offer rate. 50% advance, 50% on delivery."}</p>
          <div class="acts">
            <a class="w-btn w-btn-gold" href="${pre}/contact.html">${icon("calendar")}${ur ? "ابھی بک کریں" : "Book now"}</a>
            <a class="w-btn w-btn-ghost" href="${pre}/pricing.html">${icon("calculator")}${ur ? "پوری قیمت دیکھیں" : "See full pricing"}</a>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${ur ? "سوالات" : "FAQ"}</span>
        <h2>${esc(d.faqHeading)}</h2>
      </div>
      <div class="w-faq">${faqs}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${ur ? "متعلقہ سروسز" : "Related services"}</span>
        <h2>${ur ? "اگلا قدم" : "Keep exploring"}</h2>
      </div>
      <div class="w-case-grid">${relatedHTML}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <a class="w-btn w-btn-gold w-btn-lg" href="${pre}/contact.html">${icon("rocket")}${cta}</a>
      <a class="w-btn w-btn-ghost w-btn-lg" href="${pre}/demos.html">${icon("play")}${ur ? "لائیو ڈیمو دیکھیں" : "See live demos"}</a>
    </div>
  </section>
</main>
${mapWidgetHTML()}
${footerHTML(canonical.replace(BASE, ""), pre)}
<script src="/assets/js/${JS_FILE}" defer></script>
</body>
</html>`;
  return ur ? toUrdu(html, pathname) : html;
}

/* Re-render an English page as its pre-rendered Urdu twin under /ur/. The
   bilingual leaf spans carry both strings, so the Urdu text is already in the
   markup — this swaps it in and points every internal link at its Urdu URL. */
function toUrdu(html, enPath) {
  const urPath = "/ur" + (enPath === "/" ? "/" : enPath);
  let h = html;
  h = h.replace(/<html lang="en" dir="ltr">/, '<html lang="ur" dir="rtl">');
  h = h.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${BASE}${urPath}">`);
  h = h.replace(/<link rel="alternate" hreflang="en" href="[^"]*">/, `<link rel="alternate" hreflang="en" href="${BASE}${enPath}">`);
  h = h.replace(/<link rel="alternate" hreflang="ur" href="[^"]*">/, `<link rel="alternate" hreflang="ur" href="${BASE}${urPath}">`);
  h = h.replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${BASE}${enPath}">`);
  h = h.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${BASE}${urPath}">`);
  h = h.replace(/<body class="w-body" id="top">/, '<body class="w-body" id="top" lang="ur" dir="rtl">');
  h = h.replace(/(<button[^>]*data-lang-toggle[^>]*>)اردو(<\/button>)/g, "$1EN$2");
  h = h.replace(/<span data-en="([^"]*)" data-ur="([^"]*)">[\s\S]*?<\/span>/g,
    (m, en, ur) => `<span data-en="${en}" data-ur="${ur}">${ur}</span>`);
  h = h.replace(/href="(\/[^"]*)"/g, (m, p) => {
    if (/^\/(assets|sitemap\.xml|llms)/.test(p)) return m;
    const clean = p.split("#")[0];
    const hash = p.slice(clean.length);
    if (UR_PAGES.indexOf(clean) > -1 || clean.indexOf("/services/") === 0) {
      return `href="/ur${clean === "/" ? "/" : clean}${hash}"`;
    }
    return m;
  });
  return h;
}

/* SECTION 12 — industries we serve */
const INDUSTRIES12 = [
  { i: "scale", t: "Legal", d: "Case intake, consultation booking and a credible profile that wins client trust." },
  { i: "plane", t: "Travel &amp; Tourism", d: "Package pages, itineraries and booking enquiries routed straight to WhatsApp." },
  { i: "school", t: "Education", d: "Online admissions, fee structures, notice boards and parent communication." },
  { i: "hospital", t: "Healthcare", d: "OPD appointments, doctor profiles, billing and secure patient records." },
  { i: "home", t: "Real Estate", d: "Listings with maps and filters, agent dashboards and enquiry funnels." },
  { i: "cart", t: "Retail", d: "POS billing, inventory control, barcodes and daily sales reporting." },
  { i: "building", t: "Construction", d: "Project showcases, stage timelines and B2B material or plot enquiries." },
  { i: "truck", t: "Logistics", d: "Dispatch, live tracking, proof of delivery and fleet-wide reporting." },
  { i: "hotel", t: "Hospitality", d: "Direct room and table bookings, digital menus and offer management." },
  { i: "factory", t: "Manufacturing", d: "Production, inventory, costing and multi-department ERP operations." },
  { i: "briefcasecheck", t: "Professional Services", d: "Service pages, appointment booking, client portals and automated follow-ups." },
  { i: "globe", t: "E-Commerce", d: "Stores with cart, COD or gateway checkout and full order management." }
];

/* SECTION 09 — 15 industry / demo project cards (clearly labelled as concepts) */
const CLIENTS15 = [
  { i: "scale", t: "Advocate &amp; Law Firm", href: "/law-firm.html" },
  { i: "plane", t: "Travel Agency", href: "/travel-agency.html" },
  { i: "school", t: "School &amp; Academy", href: "/school-website.html" },
  { i: "hospital", t: "Hospital &amp; Clinic", href: "/hospital-website.html" },
  { i: "home", t: "Real Estate", href: "/property-portal.html" },
  { i: "building", t: "Construction Company", href: "/property-portal.html" },
  { i: "truck", t: "Logistics &amp; Courier", href: "/courier-logistics.html" },
  { i: "car", t: "Chauffeur &amp; Car Rental", href: "/car-dealer.html" },
  { i: "cart", t: "Fashion &amp; E-Commerce", href: "/ecommerce-store.html" },
  { i: "gem", t: "Furniture &amp; Home Decor", href: "/ecommerce-store.html" },
  { i: "utensils", t: "Hotel &amp; Restaurant", href: "/hotel-website.html" },
  { i: "chart", t: "Accounting &amp; Tax Services", href: "/services.html" },
  { i: "factory", t: "Manufacturing &amp; Industrial", href: "/management-system.html" },
  { i: "heart", t: "NGO &amp; Nonprofit", href: "/donation-platform.html" },
  { i: "briefcase", t: "Corporate &amp; Consultancy", href: "/services.html" }
];

/* SECTION 07 — software ecosystem panels */
const ECOSYSTEM = [
  {
    key: "erp", i: "layers", t: "ERP System", sub: "Finance · Inventory · HR · Reporting",
    mock: { label: "ERP dashboard demonstration", cards: [["Revenue", "PKR 4.2M"], ["Stock SKUs", "8,940"], ["Departments", "6"]], rows: 4, side: 6, sideOn: 0 },
    href: "/management-system.html", demo: "/demo20/", demoLabel: "View ERP Demo"
  },
  {
    key: "crm", i: "users", t: "CRM System", sub: "Leads · Pipeline · Follow-ups",
    mock: { label: "CRM dashboard demonstration", cards: [["Open deals", "312"], ["Win rate", "64%"], ["Follow-ups", "48"]], rows: 4, side: 6, sideOn: 1, path: "M0 40 L40 30 L80 34 L120 20 L160 26 L200 14 L240 20 L280 8" },
    href: "/management-system.html", demo: "/demos.html", demoLabel: "View CRM Demo"
  },
  {
    key: "pos", i: "calculator", t: "POS System", sub: "Sales · Billing · Stock Control",
    mock: { label: "POS dashboard demonstration", cards: [["Today", "PKR 186K"], ["Bills", "412"], ["Returns", "7"]], rows: 4, side: 6, sideOn: 2, path: "M0 46 L40 42 L80 30 L120 36 L160 22 L200 26 L240 12 L280 14" },
    href: "/pos-billing.html", demo: "/demos.html", demoLabel: "View POS Demo"
  },
  {
    key: "travel", i: "plane", t: "Travel Management", sub: "Bookings · Suppliers · Agents",
    mock: { label: "Travel portal dashboard demonstration", cards: [["Bookings", "1,046"], ["Agents", "58"], ["Commission", "PKR 320K"]], rows: 4, side: 6, sideOn: 3, path: "M0 42 L40 38 L80 44 L120 26 L160 32 L200 18 L240 24 L280 10" },
    href: "/travel-agency.html", demo: "/demo4/", demoLabel: "View Travel Demo"
  }
];

/* SECTION 10 — case studies (our own demo builds, honestly labelled) */
const CASES = [
  {
    badge: "Travel", img: "demo-travel", live: "/demo4/", title: "Wafa Travel &amp; Tours — Booking Website",
    industry: "Travel & Umrah",
    challenge: "An agency was losing every after-hours flight and Umrah enquiry because booking depended on phone calls.",
    solution: "We shipped a fast travel site with one-way and return flight search, Umrah and Hajj group pages, hotel cards and a booking form that writes the whole enquiry straight into WhatsApp.",
    feats: ["Flight search", "Umrah & Hajj groups", "Hotel cards", "WhatsApp booking form"]
  },
  {
    badge: "ERP", img: "demo-erp-en", live: "/demo20/", title: "Fuel Station ERP — Management System",
    industry: "Retail & Fuel",
    challenge: "Daily fuel readings, cash, bank and expenses were tracked on loose paper, so per-litre profit was never known on time.",
    solution: "A PIN-protected ERP records each pump's meter, cash and bank ledger, expenses and per-litre profit on one dashboard — with a full right-to-left Urdu version for staff.",
    feats: ["Meter-based entry", "Cash & bank ledger", "Per-litre profit", "Urdu RTL version"]
  },
  {
    badge: "Property", img: "demo-realestate", live: "/demo40/", title: "NEXORA — Construction &amp; Development Site",
    industry: "Real Estate / Construction",
    challenge: "An off-plan developer needed a credible corporate face and a single enquiry funnel for every project.",
    solution: "A corporate site with project showcases, unit availability, a construction-stage timeline and an enquiry funnel that qualifies buyers before a sales call.",
    feats: ["Project showcase", "Unit availability", "Stage timeline", "Enquiry funnel"]
  }
];

/* SECTION 11 — demo gateway panels */
const GATEWAY = [
  { t: "ERP Demo", sub: "Management system", img: "demo-erp-en", href: "/demo20/" },
  { t: "CRM Demo", sub: "Sales pipeline", mock: { id: "mock-gate-crm", label: "CRM demonstration", cards: [["Leads", "312"], ["Won", "64%"], ["Tasks", "48"]], rows: 3, side: 5, sideOn: 1 }, href: "/demos.html" },
  { t: "POS Demo", sub: "Counter billing", mock: { id: "mock-gate-pos", label: "POS demonstration", cards: [["Sales", "PKR 186K"], ["Bills", "412"], ["Stock", "8,940"]], rows: 3, side: 5, sideOn: 2 }, href: "/demos.html" },
  { t: "Travel Portal Demo", sub: "Booking engine", img: "demo-travel", href: "/demo4/" }
];

/* SECTION 13 — five-stage process */
const PROCESS5 = [
  { n: "01", t: "Discover", d: "Understand your goals, users and business requirements before anything is built." },
  { n: "02", t: "Plan", d: "Define structure, features and the technical architecture the project needs." },
  { n: "03", t: "Design", d: "Create user-friendly, premium interface designs and agree on a direction." },
  { n: "04", t: "Develop", d: "Build, integrate and test the solution with regular progress updates." },
  { n: "05", t: "Launch &amp; Support", d: "Deploy, monitor and provide the support we agreed — then stay reachable." }
];

/* SECTION 14 — technology stack (only technologies genuinely used) */
/* SECTION 15 — expertise and technology stack (mirrored on /expertise.html) */
const EXPERTISE = [
  { i: "code", t: ["Frontend Development", "فرنٹ اینڈ ڈیولپمنٹ"], items: ["Next.js", "React", "Vite", "JavaScript", "TypeScript", "HTML5", "CSS3"], href: "/website-design.html" },
  { i: "layers", t: ["Backend & APIs", "بیک اینڈ اور APIs"], items: ["PHP", "Laravel", "REST APIs"], href: "/management-system.html" },
  { i: "grid", t: ["Database Management", "ڈیٹابیس مینجمنٹ"], items: ["MySQL"], href: "/management-system.html" },
  { i: "cart", t: ["CMS & E-Commerce", "CMS اور ای کامرس"], items: ["WordPress", "WooCommerce", "Shopify"], href: "/ecommerce-store.html" },
  { i: "bot", t: ["AI & Automation", "اے آئی اور آٹومیشن"], items: ["AI Automation", "AI Voice Agents", "AI Chat & Business Agents", "Workflow Integration"], href: "/ai-agents.html" },
  { i: "rocket", t: ["Digital Marketing & Paid Ads", "ڈیجیٹل مارکیٹنگ اور اشتہارات"], items: ["Meta Ads (Facebook & Instagram)", "Google Ads (PPC & Search)", "TikTok Ads"], href: "/ai-automation-lahore.html" },
  { i: "search", t: ["SEO & Search Growth", "SEO اور سرچ گروتھ"], items: ["Technical SEO", "On-Page SEO", "Website Performance Optimization", "Search Visibility"], href: "/website-design.html" },
  { i: "cloud", t: ["Cloud & DevOps", "کلاؤڈ اور DevOps"], items: ["AWS (Amazon Web Services)", "Google Cloud"], href: "/services.html" }
];

const STACK = EXPERTISE.map(e => ({ i: e.i, t: e.t[0], tags: e.items }));

const EXPERTISE_NOTE = [
  "Marketing sites, online stores and dashboards built on Next.js and React — Core Web Vitals first, because speed is a ranking factor and a sales factor.",
  "PHP and Laravel back ends with documented REST APIs, so the system can talk to WhatsApp, payment gateways, SMS and any tool you already use.",
  "MySQL schemas designed around your reporting needs — ledgers, inventory, students, patients, bookings — with backups and migrations tested.",
  "WordPress, WooCommerce and Shopify when a client genuinely needs them: editing, products, coupons and payments that non-technical staff can run.",
  "AI voice agents for inbound calls, chat agents for WhatsApp and website leads, and workflow automation that removes the manual copying between systems.",
  "Meta, Google and TikTok campaigns run on conversion tracking, with creative, audiences and budgets reviewed weekly rather than set and forgotten.",
  "Technical SEO, on-page optimisation and performance work that moves high-intent Pakistan searches, plus Search Console reporting you can read.",
  "Deployment and hosting on AWS and Google Cloud, with free shared hosting for the first year on every website we build."
];

/* SECTION 15 — certification cards. Exact names/dates/IDs are intentionally
   not invented; the note tells visitors they are available on request. */
const CERTS = [
  { i: "cloud", k: "Issuer · Amazon Web Services", t: "AWS Certification", d: "Amazon Web Services certified team member — cloud infrastructure and deployment.", note: "Exact certification name &amp; credential link shared on request." },
  { i: "spark", k: "Issuer · Google", t: "Google Certification", d: "Google certified — Google Cloud and Workspace tooling.", note: "Exact certification name &amp; credential link shared on request." },
  { i: "book", k: "Qualification", t: "Software Engineering Degree", d: "Software engineering education and applied engineering practice.", note: "Qualification &amp; institution shared from authentic records on request." },
  { i: "search", k: "Expertise", t: "SEO Engineering Expertise", d: "Technical SEO, on-page SEO and site performance engineering.", note: "Verified skills &amp; work samples available on request." }
];

/* SECTION 17 — FAQ, exactly the eight questions requested */
const FAQ8 = [
  { q: "What types of websites does Wafa Smart Tech develop?", a: "Business and corporate websites, landing pages, e-commerce stores, travel agency and booking sites, school, hospital, real-estate, restaurant, salon, gym, courier and pharmacy sites — plus membership, donation and job portals. Every website is responsive, SEO-ready and includes a free domain for the first year." },
  { q: "Do you develop custom ERP and CRM systems?", a: "Yes. We build ERP and CRM systems covering accounts, purchases, inventory, HR, reporting, leads, sales pipelines and follow-ups, with role-based access and dashboards. We also deliver a fully Urdu, right-to-left interface where teams need it." },
  { q: "Can you build travel booking portals?", a: "Yes. We build travel agency websites and full booking portals with destination and package pages, search-to-book workflows, supplier integrations, travel-agent dashboards and booking management." },
  { q: "Do you develop POS and inventory systems?", a: "Yes. Our POS and billing systems handle barcode and keyboard billing, cash management, inventory, returns, customer ledgers, tax slabs, day-close reports and offline mode with automatic sync." },
  { q: "Can you build AI agents and voice assistants?", a: "Yes. We build AI business agents, chat agents and voice agents that handle defined tasks, answer questions from your knowledge base, capture leads, book appointments and hand over to a human with a transcript." },
  { q: "Do you provide custom business automation?", a: "Yes. We automate workflows across your tools with REST APIs and webhooks — notifications, scheduled operations, data sync and end-to-end process automation." },
  { q: "Can you redesign an existing website?", a: "Yes. We audit the current site, keep what works, and redesign the rest for speed, clarity and conversions. If a website has been hacked or is serving spam, we also offer fixed-rate recovery and hardening." },
  { q: "How do we start a project?", a: "Send the brief through the form on this page or on WhatsApp. We reply with a fixed price, a delivery timeline and the next step. No obligation and no hidden charges." }
];

/* ---------------- homepage sections ---------------- */

function announcementHTML() {
  return `<div class="w-announce">
  <div class="w-wrap"><div class="in"><span class="dot" aria-hidden="true"></span><strong class="w-off" dir="auto">80% OFF</strong>${L("Flat 80% off + FREE Domain + FREE Shared Hosting for a limited time: any website PKR 14,000, ERP/CRM/POS and portals PKR 20,000, custom software and AI agents PKR 25,000. Websites, software, SEO and Meta, Google & TikTok Ads from one Lahore team.", "محدود مدت کے لیے فلیٹ ۸۰٪ رعایت + فری ڈومین + فری شیڈ ہوسٹنگ: ہر ویب سائٹ ۱۴،۰۰۰، ERP/CRM/POS اور پورٹلز ۲۰،۰۰۰، کسٹم سوفٹ ویئر اور اے آئی ایجنٹس ۲۵،۰۰۰ روپے۔ ویب سائٹ، سوفٹ ویئر، SEO اور میٹا، گوگل اور ٹک ٹاک ایڈز ایک لاہور ٹیم سے۔")}</div></div>
</div>`;
}

function heroNexusHTML() {
  const left = [
    { cls: "l1", ic: "users", t: "CRM System", svc: 4, list: ["Customer Management", "Sales Pipeline", "Business Analytics"] },
    { cls: "l2", ic: "layers", t: "ERP System", svc: 3, list: ["Finance", "Inventory", "HR Management"] },
    { cls: "l3", ic: "bot", t: "AI Agents", svc: 12, list: ["Intelligent Business Operations"] }
  ];
  const right = [
    { cls: "r1", ic: "calculator", t: "POS System", svc: 5, list: ["Sales", "Billing", "Stock Control"] },
    { cls: "r2", ic: "plane", t: "Travel Portal", svc: 6, list: ["Flight Booking", "Hotel Booking", "Travel Management"] },
    { cls: "r3", ic: "workflow", t: "AI Automation", svc: 15, list: ["Workflow", "API Integration", "Task Automation"] }
  ];
  const ROUTE_FOR = {
    "CRM System": "/services/crm-development-pakistan",
    "ERP System": "/services/erp-software-pakistan",
    "AI Agents": "/services/ai-voice-chat-agents-pakistan",
    "POS System": "/services/pos-software-pakistan",
    "Travel Portal": "/services/travel-booking-portal-pakistan",
    "AI Automation": "/services/ai-voice-chat-agents-pakistan"
  };
  const cardHTML = c => `<div class="w-pcard ${c.cls}" data-tilt data-svc-orbit="${c.svc}" tabindex="0">
      <div class="pc-top"><span class="pc-ico">${icon(c.ic)}</span><p class="pc-t"><a href="${ROUTE_FOR[c.t] || "/services.html"}">${esc(c.t)}</a></p></div>
      <ul class="pc-list">${c.list.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      ${heroOffer(c.t)}
    </div>`;
  const nodes = ["Website Development", "E-Commerce", "Custom Software", "Voice AI", "Chat Agents"];
  const nodeIcons = ["globe", "cart", "code", "headphones", "chat"];

  /* Connection lines run from each product card's icon row to the cube edge.
     .w-lines is stretched to var(--nh) with preserveAspectRatio="none", so SVG
     geometry attributes cannot use calc() — these are viewBox units measured
     from the rendered stage (card inner edge 232 / 848, cube edge 420 / 660). */
  const cy = [45, 223, 401];
  const ey = [170, 210, 250];
  const lines = [
    [232, cy[0], 420, ey[0]], [232, cy[1], 420, ey[1]], [232, cy[2], 420, ey[2]],
    [848, cy[0], 660, ey[0]], [848, cy[1], 660, ey[1]], [848, cy[2], 660, ey[2]]
  ];
  const paths = lines.map(([x1, y1, x2, y2], i) =>
    `<path d="M${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}"${i % 2 ? ' class="v"' : ""}/><circle cx="${x1}" cy="${y1}" r="2.6"/>`
  ).join("");

  /* the svg box is exactly var(--nh) tall and its viewBox height matches, so
     every y in the path data below is a real pixel offset */
  return `<div class="w-nexus w-reveal">
    <svg class="w-lines" viewBox="0 0 1080 430" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
    <div class="w-cube-stage" aria-hidden="true">
      <div class="w-cube" data-cycle="${esc(JSON.stringify(SERVICES16.map(s => [s.img, s.t.replace(/&amp;/g, "&"), s.u]))).replace(/"/g, "&quot;")}">
        <div class="cf cf-ceo f">
          <img src="/assets/img/founder-112.webp" srcset="/assets/img/founder-112.webp 112w, /assets/img/founder-160.webp 160w" sizes="95px" alt="" width="112" height="112" decoding="async">
          <b>Jamshaid Rana</b><small>${L("Founder & Technical Lead", "بانی اور ٹیکنیکل لیڈ")}</small>
        </div>
        <div class="cf r" data-cube-face="0" data-svc-idx="0">
          <img src="/assets/img/${SERVICES16[0].img}-320.webp" alt="" width="320" height="180" decoding="async">
          <b>${L(SERVICES16[0].t, SERVICES16[0].u)}</b><small>01</small>
        </div>
        <div class="cf b" data-cube-face="1" data-svc-idx="6">
          <img src="/assets/img/${SERVICES16[6].img}-320.webp" alt="" width="320" height="180" decoding="async">
          <b>${L(SERVICES16[6].t, SERVICES16[6].u)}</b><small>07</small>
        </div>
        <div class="cf l" data-cube-face="2" data-svc-idx="12">
          <img src="/assets/img/${SERVICES16[12].img}-320.webp" alt="" width="320" height="180" decoding="async">
          <b>${L(SERVICES16[12].t, SERVICES16[12].u)}</b><small>13</small>
        </div>
        <div class="cf cf-cap t"><span class="cf-ico">${icon("spark")}</span><b>WAFA</b><small>Smart Tech</small></div>
        <div class="cf cf-cap bt"><span class="cf-ico">${icon("spark")}</span><b>WAFA</b><small>Smart Tech</small></div>
      </div>
    </div>
    <div class="w-nexus-cards">${left.map(cardHTML).join("")}${right.map(cardHTML).join("")}</div>
    <div class="w-nodes">${nodes.map((n, i) => `<span class="w-node">${icon(nodeIcons[i])}${esc(n)}</span>`).join("")}</div>
  </div>`;
}

function trustStripHTML() {
  const tech = ["React", "Vite", "JavaScript", "TypeScript", "PHP", "Laravel", "MySQL", "WordPress", "WooCommerce", "Shopify", "REST APIs", "Cloud Platforms", "SEO", "AI Integrations"];
  const items = tech.map(t => `<span>${esc(t)}</span>`).join("");
  return `<div class="w-truststrip">
  <div class="w-wrap">
    <div class="w-strip">
      <button class="w-strip-btn" type="button" data-strip-pause aria-pressed="false" aria-label="Pause technology strip">${icon("play")}</button>
      <div class="w-marquee" aria-hidden="true"><div class="track">${items}${items}</div></div>
    </div>
  </div>
</div>`;
}

function aboutHTML() {
  const feats = [
    ["01", "Strategy First", "We start with your business goals, not with a template — so the build solves a real problem."],
    ["02", "Built Around Your Business", "Every screen, workflow and report is shaped around how your team actually works."],
    ["03", "Technology With Purpose", "We choose modern, dependable technology that stays fast, supportable and yours to own."]
  ].map(([n, t, d]) => `<div class="w-feat"><span class="num">${n}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join("");
  return `<section class="w-sec" id="about" data-cv style="--ci-h:841px">
  <div class="w-wrap">
    <div class="w-about-grid">
      <div class="w-about-copy w-reveal">
        <span class="w-kicker">${L("About Wafa Smart Tech", "وفا سمارٹ ٹیک کے بارے میں")}</span>
        <h2>${L("More Than a Development Company.", "محض ایک ڈیولپمنٹ کمپنی سے بڑھ کر۔")}</h2>
        <p class="w-float">${L("Wafa Smart Tech turns business ideas into complete digital experiences. We design, develop and integrate websites, business management systems, custom software and AI-powered solutions that simplify operations and create opportunities for growth.", "وفا سمارٹ ٹیک کاروباری آئیڈیاز کو مکمل ڈیجیٹل تجربات میں بدلتی ہے۔ ہم ویب سائٹس، بزنس مینجمنٹ سسٹمز، کسٹم سوفٹ ویئر اور اے آئی حل ڈیزائن، ڈیولپ اور انٹیگریٹ کرتے ہیں جو کام آسان بناتے اور ترقی کے مواقع پیدا کرتے ہیں۔")}</p>
        <div class="w-feats">${feats}</div>
      </div>
      <div class="w-about-visual w-reveal" aria-hidden="true" data-nosnippet role="presentation">
        <span class="chip a">const build = 'wafa'</span>
        <span class="chip b">&lt;/&gt; deploy_ready</span>
        <span class="chip c">SEO ✓ 96/100</span>
        <div class="code">
          <div class="bar"><i></i><i></i><i></i></div>
          <div class="code-pre" aria-hidden="true"><span class="kw">function</span> <span class="fn">buildSolution</span>(idea) {
  <span class="kw">const</span> plan = design(idea);
  <span class="kw">return</span> develop({
    stack: [<span class="st">'web'</span>, <span class="st">'erp'</span>, <span class="st">'ai'</span>],
    owner: <span class="st">'client'</span>
  });
}</div>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

function servicesHTML() {
  const cards = SERVICES16.map(svcCard).join("");
  return `<section class="w-sec" id="services" data-cv style="--ci-h:1981px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Our 16 Core Services", "ہماری ۱۶ بنیادی سروسز")}</span>
      <h2>${L("Everything Your Business Needs, Under One Roof.", "آپ کے کاروبار کی ہر ضرورت، ایک ہی چھت کے نیچے۔")}</h2>
      <p class="w-float">${L("Sixteen specialist services — from business websites and e-commerce to ERP, CRM, POS, travel portals, AI agents and business automation.", "سولہ مخصوص سروسز — بزنس ویب سائٹس اور ای کامرس سے لے کر ERP، CRM، POS، ٹریول پورٹل، اے آئی ایجنٹ اور بزنس آٹومیشن تک۔")}</p>
    </div>
    <div class="w-svc-grid">${cards}</div>
  </div>
  ${svcDetailHTML()}
</section>`;
}

/* One service card: supplied artwork as the preview + the same file as the
   badge (the inline SVG icons went out with the 16-image set, which also
   removed ~140 nodes from the home-page DOM). */
function svcCard(s, k) {
  const name = s.t.replace(/&amp;/g, "&");
  const det = SVC_DETAIL[s.img] || SVC_PRICE.build;
  return `<article class="w-svc w-reveal" data-tilt data-svc="${k}">
    <span class="svc-media"><img src="/assets/img/${a(s.img)}-640.webp" srcset="/assets/img/${a(s.img)}-320.webp 320w, /assets/img/${a(s.img)}-640.webp 640w" sizes="(min-width:1000px) 360px, (min-width:640px) 480px, 90vw" alt="${esc(name)} services in Pakistan by Wafa Smart Tech" width="640" height="360" loading="lazy" decoding="async"></span>
    <div class="svc-body">
      <span class="si" aria-hidden="true"><img src="/assets/img/${a(s.img)}-96-sq.webp" alt="" width="96" height="96" decoding="async"></span>
      <h3 class="svc-h"><a href="${a(s.href)}">${s.t}</a></h3>
      <p>${esc(s.d)}</p>
      <div class="svc-acts">
        <button class="w-btn w-btn-gold w-btn-sm" type="button" data-svc-open="${k}">${L("What's included", "تفصیل دیکھیں")}</button>
        <a class="w-btn w-btn-goldline w-btn-sm" href="/contact.html">${L("Book Now", "ابھی بک کریں")}</a>
      </div>
      <span class="svc-price"><em class="w-off" dir="auto">80% OFF</em><del dir="auto">${esc(det.was || "")}</del><b dir="auto">${esc(det.p)}</b></span>
      <span class="w-host" dir="auto">🎁 Free Shared Hosting Included</span>
    </div>
  </article>`;
}

/* Detail sheet + the machine-readable copy the sheet is built from. Hidden with
   [hidden] so it costs nothing until a card is opened. */
function svcDetailHTML() {
  const data = SERVICES16.map(s => {
    const d = SVC_DETAIL[s.img] || SVC_PRICE.build;
    return { t: s.t.replace(/&amp;/g, "&"), u: s.u, img: s.img, href: s.href, p: d.p, was: d.was, pn: d.pn, inc: d.inc };
  });
  /* dir=auto keeps the Latin rate strings reading left-to-right when the page
     is switched to Urdu (otherwise the bidi algorithm moves the punctuation). */
  const addons = SVC_ADDONS.map(a => `<li><b dir="auto">${esc(a.t)}</b><span dir="auto"><del>${esc(a.was)}</del>${esc(a.p)}</span><small dir="auto">${esc(a.d)}</small></li>`).join("");
  return `<div class="w-svc-sheet" id="svc-sheet" role="dialog" aria-modal="true" aria-labelledby="svc-sheet-title" tabindex="-1" hidden>
  <div class="w-svc-sheet-in">
    <button class="w-svc-sheet-x" type="button" data-svc-close aria-label="Close service details">&times;</button>
    <img class="w-svc-sheet-img" alt="" width="640" height="360" decoding="async">
    <div>
      <h3 class="svc-sheet-kicker" id="svc-sheet-title"></h3>
      <p class="svc-sheet-price"><em class="w-off" dir="auto">80% OFF</em><del dir="auto"></del><b dir="auto"></b><span dir="auto"></span></p>
      <p class="w-host" dir="auto">🎁 Free Shared Hosting Included</p>
      <ul class="svc-sheet-inc"></ul>
      <h4 class="svc-sheet-sub">${L("Also from Wafa Smart Tech", "اس کے علاوہ")}</h4>
      <ul class="svc-sheet-addons">${addons}</ul>
      <p class="svc-sheet-cta">
        <a class="w-btn w-btn-gold w-btn-sm" href="/contact.html">${icon("calendar")}${L("Get a fixed quote", "مقررہ کوٹیشن لیں")}</a>
        <a class="w-btn w-btn-goldline w-btn-sm" href="${a(SERVICES16[0].href)}" data-svc-page>${icon("play")}${L("Full service page", "مکمل سروس صفحہ")}</a>
      </p>
    </div>
  </div>
</div>
<script type="application/json" id="svc-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function ecosystemHTML() {
  const panels = ECOSYSTEM.map(p => `<div class="w-panel w-reveal">
    <div class="phead">
      <span class="pi">${icon(p.i)}</span>
      <div><b>${esc(p.t)}</b><small>${esc(p.sub)}</small></div>
    </div>
    <div class="pbody">
      ${dashboard(p.mock)}
      <div class="pacts">
        <a class="w-btn w-btn-ghost w-btn-sm" href="${a(p.href)}">${L("Explore Solution", "حل دیکھیں")}</a>
        <a class="w-btn w-btn-cyan w-btn-sm" href="${a(p.demo)}"${p.demo.includes("demos.html") ? "" : ' target="_blank" rel="noopener"'}>${icon("play")}${L(p.demoLabel, "ڈیمو دیکھیں")}</a>
      </div>
    </div>
  </div>`).join("");
  return `<section class="w-sec" id="ecosystem" data-cv style="--ci-h:1354px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Software Ecosystem", "سوفٹ ویئر ایکو سسٹم")}</span>
      <h2>${L("One Technology Partner. Multiple Business Systems.", "ایک ٹیکنالوجی پارٹنر۔ کئی بزنس سسٹمز۔")}</h2>
      <p class="w-float">${L("Flagship product categories, each built like real working software — sidebar navigation, summary cards, charts, tables and clear status indicators.", "ہر پروڈکٹ کیٹیگری اصلی سوفٹ ویئر کی طرح بنائی گئی — سائیڈ بار، سمری کارڈز، چارٹس، ٹیبل اور واضح اسٹیٹس۔")}</p>
    </div>
    <div class="w-eco-grid">${panels}</div>
    <p class="w-cred" style="text-align:center;margin-top:22px">${L("Interface mockups shown are demonstrations of our software layouts.", "دکھائے گئے انٹرفیس ہمارے سوفٹ ویئر لے آؤٹ کی مظاہرہ تصویریں ہیں۔")}</p>
  </div>
</section>`;
}

function aiLabHTML() {
  return `<section class="w-sec" id="ai" data-cv style="--ci-h:1068px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("AI Innovation Lab", "اے آئی انوویشن لیب")}</span>
      <h2>${L("Make Your Business Smarter With AI.", "اپنے کاروبار کو اے آئی سے زیادہ ذہین بنائیں۔")}</h2>
      <p class="w-float">${L("Four focused AI experiences. Every interface below is clearly labelled as a demonstration — no fake operational claims.", "چار مرکوز اے آئی تجربات۔ نیچے ہر انٹرفیس واضح طور پر ڈیمو کے طور پر لیبل شدہ ہے — کوئی جعلی دعویٰ نہیں۔")}</p>
    </div>
    <div class="w-ai-grid">
      <div class="w-ai-card w-reveal">
        <h3>${icon("bot")}${L("AI Agent", "اے آئی ایجنٹ")}</h3>
        <span class="tag">${L("Demonstration", "مظاہرہ")}</span>
        <div class="w-ai-vis">
          <div class="agent">
            <div class="task done"><span class="ck">✓</span>${L("Received request: new booking enquiry", "درخواست موصول: نئی بکنگ انکوائری")}</div>
            <div class="task done"><span class="ck">✓</span>${L("Qualified budget & timeline", "بجٹ اور وقت کی تصدیق")}</div>
            <div class="task run"><span class="ck">•</span>${L("Drafting reply and booking slot…", "جواب اور سلاٹ تیار ہو رہی ہے…")}</div>
            <div class="task"><span class="ck"> </span>${L("Hand over to human with summary", "خلاصے کے ساتھ انسان کو سونپیں")}</div>
          </div>
        </div>
      </div>
      <div class="w-ai-card w-reveal">
        <h3>${icon("chat")}${L("AI Chat Agent", "اے آئی چیٹ ایجنٹ")}</h3>
        <span class="tag">${L("Demonstration", "مظاہرہ")}</span>
        <div class="w-ai-vis">
          <div class="chat">
            <div class="msg usr">${L("Do you build travel booking portals?", "کیا آپ ٹریول بکنگ پورٹل بناتے ہیں؟")}</div>
            <div class="msg bot">${L("Yes — package pages, search-to-book and agent dashboards. Want a fixed quote?", "جی ہاں — پیکج صفحات، سرچ ٹو بک اور ایجنٹ ڈیش بورڈ۔ مقررہ کوٹیشن چاہیے؟")}</div>
            <div class="msg usr">${L("Yes please.", "جی ہاں، براہِ کرم۔")}</div>
            <div class="typing"><i></i><i></i><i></i></div>
          </div>
        </div>
      </div>
      <div class="w-ai-card w-reveal">
        <h3>${icon("headphones")}${L("AI Voice Agent", "اے آئی وائس ایجنٹ")}</h3>
        <span class="tag">${L("Demonstration", "مظاہرہ")}</span>
        <div class="w-ai-vis">
          <div class="wave" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="animation-delay:${(i * 0.08).toFixed(2)}s"></i>`).join("")}</div>
          <div class="w-transcript">
            <span><b>${L("Caller", "کالر")}:</b> ${L("I need an appointment tomorrow.", "مجھے کل اپائنٹمنٹ چاہیے۔")}</span>
            <span><b>${L("Agent", "ایجنٹ")}:</b> ${L("Sure — 11:30 AM is open. Shall I book it?", "بالکل — ۱۱:۳۰ خالی ہے۔ بک کر دوں؟")}</span>
          </div>
        </div>
      </div>
      <div class="w-ai-card w-reveal">
        <h3>${icon("workflow")}${L("Business Automation", "بزنس آٹومیشن")}</h3>
        <span class="tag">${L("Demonstration", "مظاہرہ")}</span>
        <div class="w-ai-vis">
          <div class="flow">
            <div class="step"><b>${L("Trigger", "ٹرگر")}</b>${L("New form", "نیا فارم")}</div>
            <span class="ar">→</span>
            <div class="step"><b>${L("Logic", "لاجک")}</b>${L("AI / rules", "اے آئی / رولز")}</div>
            <span class="ar">→</span>
            <div class="step"><b>${L("Action", "ایکشن")}</b>${L("WhatsApp", "واٹس ایپ")}</div>
          </div>
          <div class="flow" style="margin-top:8px">
            <div class="step"><b>${L("Result", "نتیجہ")}</b>${L("Lead saved", "لیڈ محفوظ")}</div>
            <span class="ar">→</span>
            <div class="step"><b>${L("Report", "رپورٹ")}</b>${L("CRM log", "CRM لاگ")}</div>
            <span class="ar">→</span>
            <div class="step"><b>${L("Done", "مکمل")}</b>${L("Notify", "اطلاع")}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

/* SECTION 09 — our work wall: 15 real project / business names in 3D cards */
const CLIENT_WALL = [
  { t: "SastaCart", s: "Fashion E-commerce", cat: "E-commerce", img: "service-website", href: "/ecommerce-store.html", r: "Johar Town, Lahore" },
  { t: "ZaraiLink", s: "Work-from-home portal", cat: "Portal", img: "service-job-portal", href: "/job-portal.html", r: "Remote, Pakistan" },
  { t: "BrightSmile", s: "AI reception & booking", cat: "AI", img: "service-receptionist", href: "/ai-receptionist.html", r: "DHA Phase 5, Lahore" },
  { t: "GlobeTrek", s: "Umrah & tours website", cat: "Travel", img: "service-travel", href: "/travel-agency.html", r: "Gulberg, Lahore" },
  { t: "Serene Hotels", s: "Direct booking website", cat: "Hospitality", img: "service-hotel", href: "/hotel-website.html", r: "Murree Rd, Lahore" },
  { t: "Beacon Kids", s: "Admission portal", cat: "Education", img: "service-school", href: "/school-website.html", r: "Bahria Town, Lahore" },
  { t: "CityCare Hospital", s: "OPD & patient records", cat: "Healthcare", img: "service-hospital", href: "/hospital-website.html", r: "Township, Lahore" },
  { t: "LahoreEstate", s: "Property listing portal", cat: "Property", img: "service-property", href: "/property-portal.html", r: "DHA, Lahore" },
  { t: "SwiftStock", s: "Management ERP + POS", cat: "ERP", img: "service-management", href: "/management-system.html", r: "Shah Alam Market" },
  { t: "TruckRoute", s: "Fleet & dispatch suite", cat: "Logistics", img: "service-windows", href: "/courier-logistics.html", r: "Kashmir Rd, Lahore" },
  { t: "GymFlow", s: "Membership app + voice AI", cat: "App + AI", img: "service-android", href: "/ai-agents.html", r: "Model Town, Lahore" },
  { t: "PakProperty", s: "CMS & listing upgrade", cat: "CMS", img: "service-cms", href: "/services.html", r: "Faisal Town, Lahore" },
  { t: "Wafa Travel & Tours", s: "Booking engine + WhatsApp", cat: "Travel", img: "demo-travel", href: "/demo4/", r: "Live build" },
  { t: "NEXORA", s: "Construction & development", cat: "Construction", img: "demo-realestate", href: "/demo40/", r: "Live build" },
  { t: "Sterlix Surgical", s: "Instruments export site", cat: "Manufacturing", img: "demo-surgical-a", href: "/demo30/", r: "Live build" }
];

function clientsHTML() {
  const cards = CLIENT_WALL.map((c) => `<a class="w-cw w-reveal" data-tilt href="${a(c.href)}">
    <span class="cw-media"><img src="/assets/img/${a(c.img)}-640.webp" alt="${esc(c.t)} — ${esc(c.s)} by Wafa Smart Tech" width="640" height="640" loading="lazy" decoding="async"></span>
    <span class="cw-body">
      <span class="cw-tag">${L(c.cat, c.cat)} · ${L("Industry solution", "انڈسٹری حل")}</span>
      <b>${esc(c.t)}</b>
      <small>${esc(c.s)} · ${esc(c.r)}</small>
      <span class="cw-go">${L("View project", "پروجیکٹ دیکھیں")}${icon("arrow")}</span>
    </span>
  </a>`).join("");
  return `<section class="w-sec" id="clients" data-cv style="--ci-h:1821px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Our Work Wall", "ہمارا کام")}</span>
      <h2>${L("15 Businesses We Build For.", "ہمارے لیے بنائے گئے 15 کاروبار۔")}</h2>
      <p class="w-float">${L("Fifteen project and business names from our work and demo library — each card opens the matching service, project or live build.", "ہماری کام اور ڈیمو لائبریری سے پندرہ پروجیکٹ اور کاروبار کے نام — ہر کارڈ متعلقہ سروس، پروجیکٹ یا لائیو بلڈ کھولتا ہے۔")}</p>
    </div>
    <div class="w-cw-grid">${cards}</div>
    <p class="w-cred" style="text-align:center;margin-top:22px">${L("Project names shown are our own demo builds and delivered solutions — no invented client logos or endorsements.", "دکھائے گئے نام ہماری اپنی ڈیمو بلڈز اور ڈیلیور شدہ حل ہیں — کوئی جعلی کلائنٹ لوگو یا تصدیق نہیں۔")}</p>
  </div>
</section>`;
}

/* SECTION 11 — side-sliding demo carousel (live builds + concept previews) */
const CAROUSEL = [
  { id: "travel", kind: "live", tag: "Live build", name: "Wafa Travel & Tours", img: "demo-travel", live: "/demo4/",
    desc: "Flight search, Umrah and Hajj group pages and a booking form that writes into WhatsApp." },
  { id: "school", kind: "concept", tag: "Concept preview", name: "School & Academy System", preview: "school",
    desc: "Admissions, attendance, fees, examinations and parent communication in one school system." },
  { id: "commerce", kind: "concept", tag: "Concept preview", name: "E-Commerce Store", preview: "commerce",
    desc: "Product discovery, cart, checkout, COD flow and complete order management." },
  { id: "clinic", kind: "concept", tag: "Concept preview", name: "Hospital & Clinic System", preview: "clinic",
    desc: "Patient records, appointments, doctor profiles, billing and clinic administration." },
  { id: "realestate", kind: "live", tag: "Live build", name: "NEXORA Construction", img: "demo-realestate", live: "/demo40/",
    desc: "Project showcase, unit availability, a construction-stage timeline and a qualified enquiry funnel." },
  { id: "pos", kind: "mock", tag: "Interface demo", name: "POS & Billing System", live: null,
    mock: { label: "POS billing interface demonstration", cards: [["Today", "PKR 186K"], ["Bills", "412"], ["Stock", "8,940"]], rows: 4, side: 6, sideOn: 2, path: "M0 46 L40 42 L80 30 L120 36 L160 22 L200 26 L240 12 L280 14" },
    desc: "Barcode and keyboard billing, cash management, inventory, returns and a day-close report." },
  { id: "crm", kind: "mock", tag: "Interface demo", name: "CRM System", live: null,
    mock: { label: "CRM pipeline interface demonstration", cards: [["Open deals", "312"], ["Win rate", "64%"], ["Follow-ups", "48"]], rows: 4, side: 6, sideOn: 1, path: "M0 40 L40 30 L80 34 L120 20 L160 26 L200 14 L240 20 L280 8" },
    desc: "Leads, customers, sales pipeline and follow-ups — every deal tracked through to closing." }
];

function carouselSlide(c) {
  let screen;
  if (c.kind === "live") {
    screen = `<img src="/assets/img/${a(c.img)}-960.webp" srcset="/assets/img/${a(c.img)}-640.webp 640w, /assets/img/${a(c.img)}-960.webp 960w, /assets/img/${a(c.img)}-1280.webp 1280w" sizes="(max-width:760px) 92vw, 620px" alt="${esc(c.name)} — live project screenshot" width="960" height="600" loading="lazy" decoding="async">`;
  } else if (c.kind === "concept") {
    screen = `<iframe src="/previews/${a(c.preview)}.html" title="${esc(c.name)} concept preview" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
  } else {
    screen = dashboard(c.mock);
  }
  const tag = c.kind === "live" ? "car-tag live" : "car-tag";
  return `<article class="w-car-slide w-reveal" data-slide>
    <div class="car-card">
      <div class="car-screen${c.kind === "mock" ? " mock-screen" : ""}">
        <span class="${tag}">${c.tag}</span>
        ${screen}
      </div>
      <div class="car-body">
        <b>${esc(c.name)}</b>
        <p>${esc(c.desc)}</p>
        <div class="car-foot">
          <a class="w-btn w-btn-ghost w-btn-sm" href="/demos.html">${icon("grid")}${L("Open in demos", "ڈیمو میں دیکھیں")}</a>
          ${c.live ? `<a class="w-btn w-btn-gold w-btn-sm" href="${a(c.live)}" target="_blank" rel="noopener">${icon("play")}${L("Visit live", "لائیو دیکھیں")}</a>`
                   : `<a class="w-btn w-btn-gold w-btn-sm" href="/contact.html">${icon("calendar")}${L("Book a build", "بکنگ کروائیں")}</a>`}
        </div>
      </div>
    </div>
  </article>`;
}

function gatewayHTML() {
  const slides = CAROUSEL.map(carouselSlide).join("");
  return `<section class="w-sec" id="demo-gateway" data-cv style="--ci-h:1091px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Demo Gateway", "ڈیمو گیٹ وے")}</span>
      <h2>${L("Experience Our Solutions Before You Choose.", "انتخاب سے پہلے ہمارے حل کا تجربہ کریں۔")}</h2>
      <p class="w-float">${L("Explore our software interfaces, website projects and digital business solutions — live builds and clearly labelled concept previews.", "ہمارے سوفٹ ویئر انٹرفیس، ویب سائٹ پروجیکٹ اور ڈیجیٹل بزنس حل دیکھیں — لائیو بلڈز اور واضح طور پر لیبل شدہ تصوراتی پیش منظر۔")}</p>
    </div>
    <div class="w-car reveal">
      <div class="w-car-track" data-car-track tabindex="0" aria-label="Demo previews — scroll sideways">${slides}</div>
      <div class="w-car-nav">
        <button class="car-arrow" type="button" data-car-prev aria-label="Previous demo preview">${icon("arrow", "flip")}</button>
        <div class="car-dots" data-car-dots role="group" aria-label="Choose demo preview"></div>
        <button class="car-arrow" type="button" data-car-next aria-label="Next demo preview">${icon("arrow")}</button>
      </div>
      <p class="w-car-hint">${L("Slides automatically · hover or focus to hold", "خودکار سلائیڈ ہوتی ہے · روکنے کے لیے ہوور یا فوکس کریں")}</p>
    </div>
    <div style="text-align:center;margin-top:28px"><a class="w-btn w-btn-gold w-btn-lg" href="/demos.html">${icon("grid")}${L("Explore All Demos", "تمام ڈیمو دیکھیں")}</a></div>
  </div>
</section>`;
}

/* SECTION 11b — emergency recovery band + 3 recovery guides */
const RECOVERY_ARTICLES = [
  { href: "/blog/hacked-website-recovery-pakistan.html", t: "Hacked Website Recovery in Pakistan (2026)", d: "What a real cleanup involves, what it costs and how to stop it happening again." },
  { href: "/blog/wordpress-malware-removal-cleanup.html", t: "WordPress Malware Removal Checklist", d: "Step-by-step cleanup for injected PHP, fake admin users and malicious plugins." },
  { href: "/blog/seo-spam-injection-google-rankings.html", t: "SEO Spam Injection &amp; Ranking Recovery", d: "How spam pages get indexed, how they are removed and how rankings are restored." },
  { href: "/blog/wordpress-site-keeps-getting-hacked-hardening.html", t: "Site Keeps Getting Hacked? Hardening Order", d: "The exact sequence that stops repeat infections: keys, permissions, login surface, monitoring." },
  { href: "/blog/white-screen-of-death-php-error-fix.html", t: "White Screen of Death: PHP Fix and Recovery", d: "Turn PHP errors back on, find the failing file, and recover the site if it was broken on purpose." },
  { href: "/blog/internal-server-error-500-fix.html", t: "Internal Server Error 500: 15-Minute Diagnosis", d: "Permissions, .htaccess, limits and logs — plus when a 500 is actually a break-in." },
  { href: "/blog/error-establishing-database-connection-fix.html", t: "Database Connection Error: Cause and Repair", d: "Credentials, dead MySQL, exhausted limits or wiped data — four different fixes, one order." }
];

function recoveryHTML() {
  const list = RECOVERY_ARTICLES.map((a) => `<a href="${a.href}">
    <span class="ri">${icon("shield")}</span>
    <div><b>${a.t}</b><span>${a.d}</span></div>
  </a>`).join("");
  return `<section class="w-sec" id="recovery" data-cv style="--ci-h:599px">
  <div class="w-wrap">
    <div class="w-recover w-reveal">
      <div class="w-recover-grid">
        <div>
          <span class="w-kicker">${L("Emergency recovery", "ایمرجنسی ریکوری")}</span>
          <h3>${L("Website hacked? We clean it and lock it down.", "ویب سائٹ ہیک ہو گئی؟ ہم صاف اور محفوظ کرتے ہیں۔")}</h3>
          <p class="w-float">${L("Spam pages, injected PHP, stolen logins and defaced pages are removed, the cause is traced, and the site is hardened so it does not happen again. Fixed rate, free inspection first, proof of ownership required.", "اسپام صفحات، انجیکٹڈ PHP، چوری ہوئے لاگ این اور بدلی ہوئی صفحات ہٹائی جاتی ہیں، اصل وجہ تلاش کی جاتی ہے اور سائٹ کو محفوظ کیا جاتا ہے تاکہ یہ دوبارہ نہ ہو۔ مقررہ ریٹ، پہلے مفت معائنہ، ملکیت کا ثبوت ضروری۔")}</p>
          <div class="w-cta-row" style="justify-content:flex-start;margin-top:20px">
            <a class="w-btn w-btn-gold" href="/recovery.html">${icon("shield")}${L("Recovery service", "ریکوری سروس")}</a>
            <a class="w-btn w-btn-ghost" href="${wa("Assalam o Alaikum! My website is hacked and I need help.")}" target="_blank" rel="noopener">${icon("whatsapp")}${L("WhatsApp now", "ابھی واٹس ایپ کریں")}</a>
          </div>
        </div>
        <div class="w-recover-list">${list}</div>
      </div>
    </div>
  </div>
</section>`;
}

function industriesHTML() {
  const items = INDUSTRIES12.map(x => `<div class="w-ind w-reveal">
    <span class="ii">${icon(x.i)}</span>
    <h3>${x.t}</h3>
    <p>${esc(x.d)}</p>
  </div>`).join("");
  return `<section class="w-sec" id="industries" data-cv style="--ci-h:884px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Industries We Serve", "ہم جن صنعتوں کی خدمت کرتے ہیں")}</span>
      <h2>${L("Software Shaped by Your Sector.", "آپ کے شعبے کے مطابق سوفٹ ویئر۔")}</h2>
      <p class="w-float">${L("Each industry has different needs. Here is what we build for the sectors we know best.", "ہر صنعت کی ضرورت مختلف ہے۔ یہ وہ حل ہیں جو ہم اپنے جانتے شعبوں کے لیے بناتے ہیں۔")}</p>
    </div>
    <div class="w-ind-grid">${items}</div>
  </div>
</section>`;
}

function processHTML() {
  const steps = PROCESS5.map(s => `<div class="w-tl w-reveal">
    <div class="dot">${s.n}</div>
    <h3>${s.t}</h3>
    <p>${esc(s.d)}</p>
  </div>`).join("");
  return `<section class="w-sec" id="process" data-cv style="--ci-h:619px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Our Development Process", "ہمارا ڈیولپمنٹ عمل")}</span>
      <h2>${L("From Idea to Intelligent Digital Product.", "آئیڈیا سے ذہین ڈیجیٹل پروڈکٹ تک۔")}</h2>
      <p class="w-float">${L("A clear five-stage process, with the right checkpoint at every step.", "پانچ مراحل کا واضح عمل، ہر قدم پر صحیح چیک پوائنٹ کے ساتھ۔")}</p>
    </div>
    <div class="w-timeline">${steps}</div>
  </div>
</section>`;
}

/* Offer strip reused by the hero product cards and the service cards. */
function heroOffer(title) {
  const key = {
    "Website Development": "svc-website", "E-Commerce": "svc-ecommerce", "Voice AI": "svc-voice",
    "Chat Agents": "svc-chat", "CRM System": "svc-crm", "ERP System": "svc-erp", "AI Agents": "svc-aiagents",
    "POS System": "svc-pos", "Travel Portal": "svc-booking", "AI Automation": "svc-automation",
    "Custom Software": "svc-saas"
  }[title];
  const r = SVC_RATE[key];
  if (!r) return "";
  return `<p class="pc-off"><em class="w-off" dir="auto">80% OFF</em><del dir="auto">${esc(r.was)}</del><b dir="auto">${esc(r.p)}</b><span dir="auto">🎁 Free Shared Hosting Included</span></p>`;
}

function expertiseHTML() {
  const cards = EXPERTISE.map((e, k) => `<article class="w-xp w-reveal" data-tilt>
    <h3><span class="xi">${icon(e.i)}</span>${L(e.t[0], e.t[1])}</h3>
    <ul class="w-xp-list">${e.items.map(x => `<li dir="auto">${esc(x)}</li>`).join("")}</ul>
    <a class="w-xp-link" href="${a(e.href)}">${L("Related service", "متعلقہ سروس")} ${icon("arrow")}</a>
  </article>`).join("");
  return `<section class="w-sec" id="stack" data-cv style="--ci-h:813px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Expertise & Technology Stack", "مہارت اور ٹیکنالوجی اسٹیک")}</span>
      <h2>${L("What We Are Expert In.", "ہم کس میں ماہر ہیں۔")}</h2>
      <p class="w-float">${L("Frontend, backend, databases, CMS and e-commerce, AI and automation, paid ads, SEO and cloud — the exact stack our developers and marketers use for Pakistani businesses.", "فرنٹ اینڈ، بیک اینڈ، ڈیٹابیس، CMS اور ای کامرس، اے آئی اور آٹومیشن،پیڈ اشتہارات، SEO اور کلاؤڈ — وہی اسٹیک جو ہماری ٹیم پاکستانی کاروباروں کے لیے استعمال کرتی ہے۔")}</p>
      <div class="w-cta-row" style="justify-content:center;margin-top:14px">
        <a class="w-btn w-btn-ghost" href="/expertise.html">${icon("layers")}${L("Full expertise page", "مکمل مہارت صفحہ")}</a>
        <a class="w-btn w-btn-goldline" href="/team.html">${icon("users")}${L("Meet the team", "ٹیم سے ملیں")}</a>
      </div>
    </div>
    <div class="w-xp-grid">${cards}</div>
  </div>
</section>`;
}

/* SECTION 16 — leadership: engineering + sales/marketing, each in its own card */
/* SECTION 16 — leadership: four named specialists. wa/phone drive the
   consultation CTA; the founder card carries the supplied photo, the others a
   3D monogram disc. `exp` is the personal expert stack shown on each card. */
const CONSULT = {
  company: { display: S.contact.whatsappDisplay, raw: S.contact.phoneRaw, wa: S.contact.whatsapp },
  ahsan: { display: "0324 5841789", raw: "+923245841789", wa: "923245841789" }
};
const TEAM = [
  {
    name: "JAMSHAID RANA", initials: "JR", photo: "founder-320.webp",
    badge: ["CEO & Founder", "سی ای او اور بانی"],
    role: ["Software Engineer · SEO Engineer", "سافٹ ویئر انجینئر · ایس او انجینئر"],
    bio: ["Founder and technical lead of Wafa Smart Tech. Builds the business software the company is known for — ERP, CRM, POS, travel portals and practical AI — on an SEO engineering foundation, so every release is crawlable from day one.",
      "وفا سمارٹ ٹیک کے بانی اور ٹیکنیکل لیڈ۔ کمپنی کی معروف بزنس سوفٹ ویئر — ERP، CRM، POS، ٹریول پورٹل اور عملی اے آئی — SEO انجینئرنگ بنیاد پر بناتے ہیں، تاکہ ہر ریلیز پہلے دن سے کروالبل ہو۔"],
    exp: ["PHP", "Laravel", "REST APIs", "Next.js", "MySQL", "JavaScript"],
    tags: ["Software Engineering", "Business Software", "SEO Engineering", "AI Automation"],
    ask: "Assalam o Alaikum Jamshid! I would like to discuss a software or website project with Wafa Smart Tech.",
    tel: CONSULT.company, mail: S.contact.email
  },
  {
    name: "AHSAN RAJPOOT", initials: "AR",
    badge: ["Marketing Expert & Sales Head", "مارکیٹنگ ماہر اور ہیڈ سیلز"],
    role: ["Meta Ads · Google Ads · TikTok Ads", "میٹا ایڈز · گوگل ایڈز · ٹک ٹاک ایڈز"],
    bio: ["Heads sales and marketing at Wafa Smart Tech. Runs paid acquisition for clients in Pakistan, Saudi Arabia and the UAE — Meta, Google and TikTok campaigns, lead generation, conversion tracking and client growth from first enquiry to repeat business.",
      "وفا سمارٹ ٹیک میں سیلز اور مارکیٹنگ کے ہیڈ۔ پاکستان، سعودی عرب اور متحدہ عرب امارات کے صارفین کے لیے میٹا، گوگل اور ٹک ٹاک مہمات، لیڈ جنریشن، کنورژن ٹریکنگ اور پہلی انکوائری سے دہرائے جانے والے کاروبار تک چلاتے ہیں۔"],
    exp: ["Meta Ads", "Google Ads", "TikTok Ads", "Lead Generation", "Conversion Tracking"],
    tags: ["Lead Generation", "Client Growth", "WhatsApp Marketing", "Client Consulting"],
    ask: "Assalam o Alaikum Ahsan! I would like to talk about Meta Ads, Google Ads and TikTok Ads for my business.",
    tel: CONSULT.ahsan, mail: S.contact.email
  },
  {
    name: "FAZEELAT GULSHAIR RANA", initials: "FG",
    badge: ["SEO Expert", "ایس او ای ماہر"],
    role: ["Technical SEO · On-Page Optimisation", "ٹیکنیکل SEO · آن پیج آپٹیمائزیشن"],
    bio: ["Leads search growth at Wafa Smart Tech. Handles technical audits, on-page optimisation, content mapping and local rankings so client pages rise for high-intent Pakistani searches and stay there after Google updates.",
      "وفا سمارٹ ٹیک میں سرچ گروتھ کی ذمہ دار۔ ٹیکنیکل آڈٹ، آن پیج آپٹیمائزیشن، کنٹینٹ میپنگ اور مقامی رینکنگ — تاکہ صارف کے صفحات پاکستان کی ہائی انٹینٹ سرچز میں اوپر جائیں اور گوگل اپڈیٹس کے بعد بھی قائم رہیں۔"],
    exp: ["Technical SEO", "On-Page SEO", "Search Visibility", "Google Ranking", "Core Web Vitals"],
    tags: ["Technical SEO", "On-Page Optimisation", "Search Visibility", "Google Ranking"],
    ask: "Assalam o Alaikum Fazeelat! I would like an SEO review of my website.",
    tel: CONSULT.company, mail: S.contact.email
  },
  {
    name: "RANA ALI HASSAN", initials: "RA",
    badge: ["Web Development Expert", "ویب ڈیولپمنٹ ماہر"],
    role: ["Full-Stack Web Architecture", "فل اسٹاک ویب آرکیٹیکچر"],
    bio: ["Builds and maintains client websites at Wafa Smart Tech — full-stack architecture in PHP, Laravel and Next.js, from marketing sites and online stores to portal back-ends, with performance and security designed in rather than bolted on.",
      "وفا سمارٹ ٹیک میں صارف کی ویب سائٹس بناتے اور دیکھ بھال کرتے ہیں — PHP، Laravel اور Next.js میں فل اسٹاک آرکیٹیکچر، مارکیٹنگ سائٹس اور آن لائن اسٹورز سے لے کر پورٹل بیک اینڈز تک، کارکردگی اور سیکیورٹی شروع سے ساتھ رکھ کر۔"],
    exp: ["PHP", "Laravel", "Next.js", "React", "REST APIs", "MySQL"],
    tags: ["Full-Stack Web Architecture", "PHP", "Laravel", "Next.js", "Scalable Web Applications"],
    ask: "Assalam o Alaikum Ali Hassan! I would like to discuss a website build.",
    tel: CONSULT.company, mail: S.contact.email
  }
];

/* Person nodes for the leadership cards — used on the home page and /team.html. */
const personJSONLD = () => TEAM.map(m => ({
  "@context": "https://schema.org", "@type": "Person", name: m.name.replace(/&amp;/g, "&"),
  jobTitle: m.badge[0], worksFor: { "@id": BASE + "/#organization" },
  description: m.bio[0], knowsAbout: m.exp,
  telephone: m.tel.raw, email: m.mail,
  url: BASE + "/team.html#" + m.name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")
}));


const founderHTML = () => teamSectionHTML({
  id: "founder",
  kicker: ["Founder, Expertise & Certifications", "بانی، مہارت اور سرٹیفیکیشنز"],
  h2: ["Engineering Experience With a Business-First Mindset.", "انجینئرنگ تجربہ، کاروبار کو سامنے رکھنے والے انداز کے ساتھ۔"],
  ci: 828
});

/* One leader card: photo when we have one, a 3D monogram disc when we don't.
   The name is extruded in CSS 3D (data-text drives the two depth layers). */
function teamCard(m) {
  const face = m.photo
    ? `<figure class="w-founder-photo"><img src="/assets/img/${a(m.photo)}" alt="${esc(m.name)} — Wafa Smart Tech" width="320" height="320" loading="lazy" decoding="async"></figure>`
    : `<span class="w-mono3d" aria-hidden="true"><i>${esc(m.initials)}</i></span>`;
  const tel = m.tel ? `<p class="w-member-tel">
        <a class="w-btn w-btn-gold w-btn-sm" href="https://wa.me/${a(m.tel.wa)}?text=${encodeURIComponent(m.ask)}" target="_blank" rel="noopener">${icon("calendar")}${L("Book a consultation", "مشاورت بک کریں")}</a>
        <a class="w-btn w-btn-goldline w-btn-sm" href="tel:${a(m.tel.raw.replace(/\s/g, ""))}">${esc(m.tel.display)}</a>
      </p>` : "";
  return `<div class="w-founder-card w-reveal" data-tilt id="${a(m.name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""))}">
        ${face}
        <h3 class="w-name3d" data-text="${a(m.name)}">${esc(m.name)}</h3>
        <p class="w-role">${L(m.badge[0], m.badge[1])}</p>
        <p class="role">${L(m.role[0], m.role[1])}</p>
        <p class="bio">${L(m.bio[0], m.bio[1])}</p>
        ${m.exp ? `<p class="w-expert"><span class="w-expert-k">${L("Expert stack", "ماہر ٹیک")}</span>${m.exp.map(t => `<b dir="auto">${esc(t)}</b>`).join("")}</p>` : ""}
        <div class="tags">${m.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
        ${tel}
      </div>`;
}

function teamSectionHTML(o) {
  const certs = CERTS.map(c => `<div class="w-cert w-reveal">
    <span class="ci">${icon(c.i)}${c.k}</span>
    <b>${c.t}</b>
    <p>${esc(c.d)}</p>
    <p class="note">${c.note}</p>
  </div>`).join("");
  return `<section class="w-sec${o.tight ? " tight" : ""}" id="${a(o.id)}" data-cv style="--ci-h:${o.ci}px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L(o.kicker[0], o.kicker[1])}</span>
      <h2>${L(o.h2[0], o.h2[1])}</h2>
    </div>
    <div class="w-founder">
      <div class="w-team">${TEAM.map(teamCard).join("")}</div>
      <div class="w-certs">${certs}</div>
    </div>
  </div>
</section>`;
}

function reviewsHTML() {
  const picks = (S.testimonials || []).slice(0, 3);
  const cards = picks.map(t => `<div class="w-rev w-reveal">
    <span class="stars" aria-label="${t.s || 5} out of 5">${"★".repeat(t.s || 5)}</span>
    <p>“${esc(t.qEn || t.q || "")}”</p>
    <div class="who"><span class="av">${esc((t.n || "W").charAt(0))}</span><div><b>${esc(t.n || "Client")}</b><small>${esc(t.r || "")}</small></div></div>
  </div>`).join("");
  return `<section class="w-sec" id="reviews" data-cv style="--ci-h:654px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("Client Reviews", "کلائنٹ تبصرے")}</span>
      <h2>${L("What Our Clients Say.", "ہمارے کلائنٹس کیا کہتے ہیں۔")}</h2>
      <p class="w-float">${L("Feedback shared by clients on projects we have delivered.", "ان پروجیکٹس پر کلائنٹس کے تبصرے جو ہم نے مکمل کیے۔")}</p>
    </div>
    <div class="w-rev-grid">${cards}</div>
    <p class="w-rev-cta">${L("Your project could be next — ", "آپ کا پروجیکٹ اگلا ہو سکتا ہے — ")}<b>${L("Let's Create Your Next Success Story.", "آئیے آپ کی اگلی کامیابی کی کہانی لکھیں۔")}</b> <a href="${wa("Assalam o Alaikum! I would like to start my project with Wafa Smart Tech.")}" target="_blank" rel="noopener" style="color:var(--cyan)">${L("Start on WhatsApp →", "واٹس ایپ پر شروع کریں →")}</a></p>
  </div>
</section>`;
}

function faqFormHTML() {
  const faqs = FAQ8.map((f, i) => `<details${i === 0 ? " open" : ""}>
    <summary>${esc(f.q)}</summary>
    <div class="fa">${esc(f.a)}</div>
  </details>`).join("");

  const serviceOptions = ["Business Website", "E-Commerce Store", "Custom Software / SaaS", "ERP System", "CRM System", "POS / Billing", "Travel Agency Website", "Travel Booking Portal", "School / Academy System", "Hospital / Clinic System", "Real Estate Portal", "Logistics / Courier System", "AI Business Agent", "AI Chat Agent", "AI Voice Agent", "Business Automation", "Other"]
    .map(s => `<option>${esc(s)}</option>`).join("");

  return `<section class="w-sec" id="faq" data-cv style="--ci-h:1126px">
  <div class="w-wrap">
    <div class="w-head w-reveal">
      <span class="w-kicker">${L("FAQ & Contact", "سوالات اور رابطہ")}</span>
      <h2>${L("Have a Business Idea? Let's Build It.", "کاروباری آئیڈیا ہے؟ آئیے اسے بنائیں۔")}</h2>
      <p class="w-float">${L("Answers to the most common questions — and a direct line to our team.", "عام سوالات کے جوابات — اور ہماری ٹیم تک براہِ راست رسائی۔")}</p>
    </div>
    <div class="w-faqcontact">
      <div class="w-faq w-reveal" id="faqs">${faqs}</div>
      <form class="w-form w-reveal" data-inquiry data-wa="${a(S.contact.whatsapp)}" novalidate>
        <h3>${L("Start Your Project", "اپنا پروجیکٹ شروع کریں")}</h3>
        <p class="sub">${L("Tell us what you need. We reply on WhatsApp with a fixed price and timeline.", "بتائیں کیا چاہیے۔ ہم واٹس ایپ پر مقررہ قیمت اور وقت کے ساتھ جواب دیں گے۔")}</p>
        <div class="grid">
          <div class="w-field"><label for="f-name">${L("Name", "نام")} <span class="req">*</span></label><input id="f-name" name="name" type="text" autocomplete="name" required><span class="err">${L("Please enter your name.", "براہِ کرم نام لکھیں۔")}</span></div>
          <div class="w-field"><label for="f-company">${L("Company", "کمپنی")}</label><input id="f-company" name="company" type="text" autocomplete="organization"><span class="err"></span></div>
          <div class="w-field"><label for="f-email">${L("Email", "ای میل")} <span class="req">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="err">${L("Please enter a valid email.", "درست ای میل لکھیں۔")}</span></div>
          <div class="w-field"><label for="f-phone">${L("Phone / WhatsApp", "فون / واٹس ایپ")} <span class="req">*</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" required><span class="err">${L("Please enter a valid phone number.", "درست فون نمبر لکھیں۔")}</span></div>
          <div class="w-field full"><label for="f-service">${L("Required Service", "مطلوبہ سروس")} <span class="req">*</span></label><select id="f-service" name="service" required><option value="">${L("Select a service", "سروس منتخب کریں")}</option>${serviceOptions}</select><span class="err">${L("Please choose a service.", "سروس منتخب کریں۔")}</span></div>
          <div class="w-field full"><label for="f-budget">${L("Project Budget (optional)", "پروجیکٹ بجٹ (اختیاری)")}</label><input id="f-budget" name="budget" type="text" placeholder="PKR 14,000 – 25,000"><span class="err"></span></div>
          <div class="w-field full"><label for="f-details">${L("Project Details", "پروجیکٹ کی تفصیل")} <span class="req">*</span></label><textarea id="f-details" name="details" required placeholder="${a("Describe your project, goals and any deadlines.")}"></textarea><span class="err">${L("Please tell us a little about the project.", "پروجیکٹ کے بارے میں کچھ بتائیں۔")}</span></div>
        </div>
        <div class="submit">
          <button class="w-btn w-btn-cyan w-btn-lg" type="submit">${icon("rocket")}${L("Send Project Inquiry", "پروجیکٹ انکوائری بھیجیں")}</button>
          <a class="w-btn w-btn-ghost" href="${wa("Assalam o Alaikum Wafa Smart Tech!")}" target="_blank" rel="noopener">${icon("whatsapp")}${L("Or WhatsApp us", "یا واٹس ایپ کریں")}</a>
        </div>
        <p class="privacy">${L("We use your details only to respond to this inquiry. Nothing is stored on this website — the form opens WhatsApp with your message ready to send.", "ہم آپ کی تفصیلات صرف اس انکوائری کے جواب کے لیے استعمال کرتے ہیں۔ اس ویب سائٹ پر کچھ محفوظ نہیں ہوتا — فارم آپ کا پیغام تیار کر کے واٹس ایپ کھولتا ہے۔")}</p>
        <div class="status" role="status" aria-live="polite"></div>
      </form>
    </div>
  </div>
</section>`;
}

function homeJSONLD() {
  return [
    { "@context": "https://schema.org", "@type": "Organization", "@id": BASE + "/#organization", name: BRAND, url: BASE + "/", logo: BASE + "/assets/img/logo.png", email: S.contact.email, telephone: S.contact.phoneRaw, description: "Wafa Smart Tech is a Pakistan software house building high-converting websites, custom software, ERP, CRM, POS, travel portals, AI voice agents and Meta, Google and TikTok ad campaigns.", areaServed: PK_AREA, founder: { "@type": "Person", name: "Jamshid Rana", jobTitle: "CEO & Founder", url: BASE + "/team.html#jamshid-rana" }, employee: personJSONLD(), address: { "@type": "PostalAddress", addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" }, sameAs: [] },
    { "@context": "https://schema.org", "@type": "WebSite", name: BRAND, url: BASE + "/" },
    { "@context": "https://schema.org", "@type": ["LocalBusiness", "ProfessionalService"], "@id": BASE + "/#wsa-service", name: BRAND, image: BASE + "/assets/img/og-cover.jpg", url: BASE + "/", telephone: S.contact.phoneRaw, email: S.contact.email, founder: { "@type": "Person", name: "Jamshaid Rana", jobTitle: "CEO & Founder" }, address: { "@type": "PostalAddress", streetAddress: S.contact.address, addressLocality: "Lahore", addressRegion: "Punjab", addressCountry: "PK" }, priceRange: "PKR 5,000 - PKR 35,000", areaServed: PK_AREA, openingHours: "Mo-Sa 10:00-20:00", hasOfferCatalog: { "@type": "OfferCatalog", name: "Fixed-rate web development and software packages", itemListElement: [
      { "@type": "Offer", name: "Business Website", price: 14000, priceCurrency: "PKR", url: BASE + "/services/web-development-pakistan", availability: "https://schema.org/InStock", priceValidUntil: "2026-12-31" },
      { "@type": "Offer", name: "E-commerce Website", price: 14000, priceCurrency: "PKR", url: BASE + "/services/ecommerce-development-pakistan", availability: "https://schema.org/InStock", priceValidUntil: "2026-12-31" },
      { "@type": "Offer", name: "ERP / CRM / POS Software", price: 20000, priceCurrency: "PKR", url: BASE + "/services/erp-software-pakistan", availability: "https://schema.org/InStock", priceValidUntil: "2026-12-31" },
      { "@type": "Offer", name: "AI Voice & Chat Agents", price: 25000, priceCurrency: "PKR", url: BASE + "/services/ai-voice-chat-agents-pakistan", availability: "https://schema.org/InStock", priceValidUntil: "2026-12-31" },
      { "@type": "AggregateOffer", name: "Mobile & Desktop Apps", lowPrice: 30000, highPrice: 35000, priceCurrency: "PKR", offerCount: 3, url: BASE + "/services.html", availability: "https://schema.org/InStock" }
    ] } },
    { "@context": "https://schema.org", "@type": "Service", serviceType: "Web development, custom software development, ERP CRM POS software, AI voice agent development, SEO services and Meta Google TikTok ads in Pakistan", provider: { "@id": BASE + "/#organization" }, areaServed: { "@type": "Country", name: "Pakistan" }, hasOfferCatalog: { "@type": "OfferCatalog", name: "Core services", itemListElement: SERVICES16.map(s => { const d = SVC_DETAIL[s.img] || SVC_PRICE.build; return { "@type": "Offer", name: s.t.replace(/&amp;/g, "&"), url: BASE + s.href, price: d.p.replace(/[^0-9]/g, ""), priceCurrency: "PKR", availability: "https://schema.org/InStock", item: { "@type": "Service", name: s.t.replace(/&amp;/g, "&"), description: s.d } }; }) } },
    ...personJSONLD(),
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ8.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: BASE + "/" }] }
  ];
}

function homeHTML() {
  return `${headHTML({
    title: "Best Web Development Company in Pakistan | Wafa Smart Tech",
    desc: "Wafa Smart Tech builds high-converting websites, custom software, ERP, CRM, POS and AI agents in Pakistan — flat 80% off, free shared hosting included.",
    keywords: "best web development company in Pakistan, software house in Pakistan, custom software development Pakistan, Next.js Laravel developers Pakistan, AI voice agent development Pakistan, affordable website design Pakistan, ERP CRM POS software Pakistan, ecommerce website development with free hosting Pakistan, SEO services in Pakistan, Meta and TikTok ads agency Pakistan",
    canonical: BASE + "/",
    path: "/",
    inlineCss: true,
    jsonld: homeJSONLD()
  })}
${bgHTML()}
${announcementHTML()}
${headerHTML("/")}
<main id="main">
  <!-- SECTION 03 · SIGNATURE 3D HERO NEXUS -->
  <section class="w-hero">
    <div class="w-wrap">
      <div class="w-hero-copy">
        <p class="w-offer w-float" dir="auto">🔥 LIMITED-TIME OFFER: FLAT 80% OFF + FREE DOMAIN + FREE SHARED HOSTING</p>
        <h1 class="w-lcp">${L("Build High-Converting Websites, Custom Software & AI Agents", "ہائی کنورٹنگ ویب سائٹس، کسٹم سوفٹ ویئر اور اے آئی ایجنٹس بنائیں")} <span class="w-grad">${L("— Now at 80% OFF", "— اب ۸۰٪ رعایت پر")}</span></h1>
        <p class="w-lead w-float w-reveal">${L("From custom websites, ERP/CRM systems, and Next.js applications to AI Voice Agents, Technical SEO, and ROI-driven Meta, Google & TikTok Ads — Wafa Smart Tech scales your business with FREE Domain + FREE Shared Hosting for a limited time.", "کسٹم ویب سائٹس، ERP/CRM سسٹمز اور Next.js ایپلیکیشنز سے لے کر AI Voice Agents، Technical SEO اور ROI پر مبنی Meta، Google و TikTok Ads تک — Wafa Smart Tech آپ کے کاروبار کو بڑھاتا ہے، محدود مدت کے لیے فری ڈومین + فری شیڈ ہوسٹنگ کے ساتھ۔")}</p>
        <div class="w-cta-row w-reveal">
          <a class="w-btn w-btn-cyan w-btn-lg" href="#services">${icon("grid")}${L("Explore Our Services", "ہماری سروسز دیکھیں")}</a>
          <a class="w-btn w-btn-ghost w-btn-lg" href="/demos.html">${icon("play")}${L("View Live Demos", "لائیو ڈیمو دیکھیں")}</a>
        </div>
        <p class="w-cred w-reveal">${L("Web Development", "ویب ڈیولپمنٹ")} &bull; ${L("Business Software", "بزنس سوفٹ ویئر")} &bull; ${L("SEO", "ایس او ای")} &bull; ${L("Google & Meta Ads", "گوگل اور میٹا ایڈز")} &bull; ${L("AI Automation", "اے آئی آٹومیشن")}</p>
      </div>
      ${heroNexusHTML()}
    </div>
  </section>

  <!-- SECTION 04 · TECHNOLOGY TRUST STRIP -->
  ${trustStripHTML()}

  <!-- SECTION 05 · ABOUT -->
  ${aboutHTML()}

  <!-- SECTION 06 · 16 CORE SERVICES -->
  ${servicesHTML()}

  <!-- SECTION 07 · SOFTWARE ECOSYSTEM -->
  ${ecosystemHTML()}

  <!-- SECTION 08 · AI INNOVATION LAB -->
  ${aiLabHTML()}

  <!-- SECTION 09 · CLIENT / INDUSTRY SHOWCASE -->
  ${clientsHTML()}

  <!-- SECTION 11 · DEDICATED DEMO PAGE PREVIEW -->
  ${gatewayHTML()}

  <!-- SECTION 11b · EMERGENCY RECOVERY -->
  ${recoveryHTML()}

  <!-- SECTION 12 · INDUSTRIES WE SERVE -->
  ${industriesHTML()}

  <!-- SECTION 13 · OUR DEVELOPMENT PROCESS -->
  ${processHTML()}

  <!-- SECTION 14 · TECHNOLOGY STACK -->
  ${expertiseHTML()}

  <!-- SECTION 15 · FOUNDER, EXPERTISE & CERTIFICATIONS -->
  ${founderHTML()}

  <!-- SECTION 16 · CLIENT REVIEWS -->
  ${reviewsHTML()}

  <!-- SECTION 17 · FAQ AND PROJECT CONTACT -->
  ${faqFormHTML()}
</main>
${mapWidgetHTML()}
${footerHTML("/")}
<script src="/assets/js/${JS_FILE}" defer></script>
</body>
</html>`;
}

/* ---------------- dedicated demo page ---------------- */
const DEMOS = [
  {
    id: "erp", cats: "erp", name: "Sarwar Khan Filling Station — ERP", kind: "Petrol-pump management system",
    desc: "Daily fuel-meter entry against each pump, cash and bank ledger, expenses, per-litre profit and a weekly chart — the whole day on one screen. Opens on a PIN board (owner 1111).",
    img: "demo-erp-en", live: "/demo20/",
    feats: ["Meter-based entry", "Cash &amp; bank ledger", "Per-litre profit", "Weekly charts", "PIN roles"]
  },
  {
    id: "erp-ur", cats: "erp", name: "Fuel Station ERP — Urdu (RTL)", kind: "Same ERP, full Urdu interface",
    desc: "The identical system rebuilt right-to-left in Urdu for staff who think in Urdu — same dashboards, same charts, same reports.",
    img: "demo-erp-ur", live: "/demo21/",
    feats: ["Full RTL layout", "Urdu dashboards", "Same reports", "No login needed"]
  },
  {
    id: "crm", cats: "crm", name: "CRM System", kind: "Leads, pipeline & follow-ups",
    desc: "A sales workspace for leads, customers, pipelines and follow-ups. Every deal tracked to closing, with staff activity and reporting.",
    mock: { label: "CRM interface demonstration", cards: [["Open deals", "312"], ["Win rate", "64%"], ["Follow-ups", "48"]], rows: 4, side: 6, sideOn: 1, path: "M0 40 L40 30 L80 34 L120 20 L160 26 L200 14 L240 20 L280 8" },
    live: null,
    feats: ["Leads &amp; customers", "Sales pipeline", "Follow-up reminders", "Staff activity", "Reports"]
  },
  {
    id: "pos", cats: "pos", name: "POS &amp; Billing System", kind: "Counter billing & inventory",
    desc: "Barcode or keyboard billing, cash management, inventory, returns, customer credit and a day-close report that never stops at the counter.",
    mock: { label: "POS interface demonstration", cards: [["Today", "PKR 186K"], ["Bills", "412"], ["Stock", "8,940"]], rows: 4, side: 6, sideOn: 2, path: "M0 46 L40 42 L80 30 L120 36 L160 22 L200 26 L240 12 L280 14" },
    live: null,
    feats: ["Barcode billing", "Cash &amp; credit", "Inventory", "Returns", "Z-report &amp; printing"]
  },
  {
    id: "travel", cats: "travel", name: "Wafa Travel &amp; Tours", kind: "Travel & Umrah booking site",
    desc: "One-way and return flight search, Umrah and Hajj group pages, hotel cards and a booking form that writes the entire enquiry into WhatsApp.",
    img: "demo-travel", live: "/demo4/",
    feats: ["Flight search", "Umrah &amp; Hajj groups", "Hotel cards", "WhatsApp booking", "Agent enquiries"]
  },
  {
    id: "surgical-a", cats: "website", name: "Sterlix Surgical — Demo A", kind: "Classic Blue · instruments export",
    desc: "One brief, three complete designs. Demo A is the corporate cut: quiet blue-slate palette, product table first, catalogue enquiry on every section.",
    img: "demo-surgical-a", live: "/demo30/",
    feats: ["Corporate palette", "Product table", "Catalogue enquiry", "Export-ready"]
  },
  {
    id: "surgical-b", cats: "website", name: "Sterlix Surgical — Demo B", kind: "Golden Luxe · instruments export",
    desc: "Demo B goes dark and premium — near-black canvas, large display type and cinematic spacing for a laboratory-grade feel.",
    img: "demo-surgical-b", live: "/demo31/",
    feats: ["Dark premium look", "Large display type", "Cinematic spacing", "Brand-led"]
  },
  {
    id: "surgical-c", cats: "website", name: "Sterlix Surgical — Demo C", kind: "Modern Minimal · instruments export",
    desc: "Demo C is the airy one: Inter type, generous whitespace and motion on scroll — built for catalogues with many SKUs.",
    img: "demo-surgical-c", live: "/demo32/",
    feats: ["Minimal layout", "Motion on scroll", "Readable grid", "Fastest of three"]
  },
  {
    id: "realestate", cats: "website", name: "NEXORA — Construction &amp; Development", kind: "Real estate / builder corporate site",
    desc: "Project showcase, unit availability, a construction-stage timeline and an enquiry funnel for a developer selling off-plan.",
    img: "demo-realestate", live: "/demo40/",
    feats: ["Project showcase", "Unit availability", "Stage timeline", "Enquiry funnel"]
  },
  {
    id: "group-a", cats: "website", name: "SP Group — English build", kind: "Builder brand site (English)",
    desc: "Deep-green corporate treatment: services, ongoing projects and a plot enquiry form.",
    img: "demo-group-a", live: "/demo41/",
    feats: ["Corporate services", "Ongoing projects", "Plot enquiry", "English UI"]
  },
  {
    id: "group-b", cats: "website", name: "SP Group — Roman Urdu build", kind: "Builder brand site (Roman Urdu)",
    desc: "The same company pitched in the language customers actually type into Google in Lahore.",
    img: "demo-group-b", live: "/demo42/",
    feats: ["Roman Urdu tone", "Same layout", "Local SEO copy", "Plot enquiry"]
  },
  {
    id: "ai", cats: "ai", name: "AI Agent Suite", kind: "Chat, voice & automation",
    desc: "AI business agents, chat agents, voice agents and workflow automation. Every interface below is a clearly labelled demonstration.",
    mock: { label: "AI agent interface demonstration", cards: [["Handled", "1,820"], ["Booked", "214"], ["Handover", "38%"]], rows: 3, side: 6, sideOn: 4, path: "M0 42 L40 34 L80 38 L120 22 L160 30 L200 16 L240 22 L280 10" },
    live: null,
    feats: ["AI business agents", "Chat agents", "Voice agents", "Workflow automation", "Human handover"]
  }
];

const DEMO_FILTERS = [
  ["all", "All Demos"], ["erp", "ERP"], ["crm", "CRM"], ["pos", "POS"],
  ["travel", "Travel Portals"], ["website", "Business Websites"], ["ai", "AI Solutions"]
];

function demoCard(d, i) {
  const preview = d.img
    ? `<img src="/assets/img/${a(d.img)}-960.webp" srcset="/assets/img/${a(d.img)}-640.webp 640w, /assets/img/${a(d.img)}-960.webp 960w, /assets/img/${a(d.img)}-1280.webp 1280w" sizes="(max-width:1100px) 92vw, 1180px" alt="${a(d.name.replace(/&amp;/g, "&"))} — preview" width="960" height="600" loading="${i < 2 ? "eager" : "lazy"}" decoding="async">`
    : `<div class="mockdemo">${dashboard(d.mock)}</div>`;
  const id = "screen-" + d.id;
  const lb = d.img
    ? `<button class="w-btn w-btn-ghost w-btn-sm" type="button" data-lb-img="/assets/img/${a(d.img)}-1280.webp" data-lb-alt="${a(d.name.replace(/&amp;/g, "&"))} full-size preview">${L("Full-size preview", "مکمل سائز پیش منظر")}</button>`
    : `<button class="w-btn w-btn-ghost w-btn-sm" type="button" data-lb-mock="#${a(id)}-mock">${L("Full-size preview", "مکمل سائز پیش منظر")}</button>`;
  return `<article class="w-demo w-reveal" data-cat="${a(d.cats)}">
    <div class="dhead">
      <div class="t"><b>${d.name}</b><p>${esc(d.desc)}</p></div>
      <div class="dacts">
        <span class="w-devices" role="group" aria-label="Preview device">
          <button type="button" data-device="desktop" class="on" aria-pressed="true">DESKTOP</button>
          <button type="button" data-device="tablet" aria-pressed="false">TABLET</button>
          <button type="button" data-device="mobile" aria-pressed="false">MOBILE</button>
        </span>
        ${lb}
        ${d.live ? `<button class="w-btn w-btn-ghost w-btn-sm" type="button" data-demo-url="${a(d.live)}">${L("Load live preview", "لائیو پیش منظر")}</button>` : ""}
        ${d.live ? `<a class="w-btn w-btn-cyan w-btn-sm" href="${a(d.live)}" target="_blank" rel="noopener">${icon("play")}${L("Open Live Project", "لائیو پروجیکٹ کھولیں")}</a>` : `<a class="w-btn w-btn-cyan w-btn-sm" href="/contact.html">${L("Request a demo", "ڈیمو طلب کریں")}</a>`}
      </div>
    </div>
    <div class="w-frame">
      <div class="w-screen desktop${d.mock ? " mock-screen" : ""}" id="${a(id)}"${d.mock ? ` aria-label="${a(d.mock.label)}"` : ""}>${d.mock ? `<div id="${a(id)}-mock">${dashboard(d.mock)}</div>` : preview}</div>
    </div>
    <div class="w-features">${d.feats.map(f => `<span>${f}</span>`).join("")}</div>
    ${d.mock ? `<p class="simnote">${L("Demonstration interface — not a live backend.", "مظاہرہ انٹرفیس — لائیو بیک اینڈ نہیں۔")}</p>` : ""}
  </article>`;
}

function demosHTML() {
  const chips = DEMO_FILTERS.map(([k, l], i) => `<button class="w-chip${i === 0 ? " on" : ""}" type="button" data-filter="${a(k)}">${esc(l)}</button>`).join("");
  const cards = DEMOS.map(demoCard).join("");
  return `${headHTML({
    title: `Live Demos — ERP, CRM, POS, Travel Portals & AI | ${BRAND}`,
    desc: "Explore full-size, sharp previews of Wafa Smart Tech software and websites: ERP, CRM, POS, travel booking portals, business websites and AI solutions. Switch desktop, tablet and mobile views.",
    canonical: BASE + "/demos.html",
    path: "/demos.html",
    jsonld: [
      { "@context": "https://schema.org", "@type": "CollectionPage", name: "Live demos — Wafa Smart Tech", url: BASE + "/demos.html", description: "Full-size previews of ERP, CRM, POS, travel portals, business websites and AI solutions built by Wafa Smart Tech." },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: BASE + "/" }, { "@type": "ListItem", position: 2, name: "Live demos", item: BASE + "/demos.html" }] }
    ]
  })}
${bgHTML()}
${announcementHTML()}
${headerHTML("/demos.html")}
<main id="main">
  <section class="w-dhero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Product Universe", "پروڈکٹ کائنات")}</span>
      <h1 class="w-lcp">${L("Explore the Wafa Smart Tech Product Universe.", "وفا سمارٹ ٹیک پروڈکٹ یونیورس ملاحظہ کریں۔")}</h1>
      <p class="w-float w-reveal">${L("Experience how our business systems, digital platforms and custom solutions can work.", "دیکھیں کہ ہمارے بزنس سسٹمز، ڈیجیٹل پلیٹ فارمز اور کسٹم حل کیسے کام کر سکتے ہیں۔")}</p>
      <div class="w-filters w-reveal" role="group" aria-label="Filter demos">${chips}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-demo-list">${cards}</div>
      <div class="w-cta" style="text-align:center;margin-top:44px">
        <h2 style="font-size:clamp(1.5rem,3vw,2.1rem)">${L("Like a demo? Get the same build.", "ڈیمو پسند آیا؟ ویسا ہی کام لیں۔")}</h2>
        <p style="color:var(--txt2);margin-top:10px">${L("Tell us which demo you like and we will build it with your name, content and colours — fixed rate, free domain and source code.", "بتائیں کون سا ڈیمو پسند ہے اور ہم اسے آپ کے نام، مواد اور رنگوں کے ساتھ بنائیں گے — مقررہ ریٹ، فری ڈومین اور سورس کوڈ۔")}</p>
        <div class="w-cta-row"><a class="w-btn w-btn-wa w-btn-lg" href="${wa("I like one of your demos and want the same build.")}" target="_blank" rel="noopener">${icon("whatsapp")}${L("Chat on WhatsApp", "واٹس ایپ پر بات کریں")}</a><a class="w-btn w-btn-ghost w-btn-lg" href="/pricing.html">${L("See pricing", "قیمتیں دیکھیں")}</a></div>
      </div>
    </div>
  </section>
</main>
${mapWidgetHTML()}
${footerHTML("/demos.html")}
<div class="w-lightbox" role="dialog" aria-modal="true" aria-label="Full-size preview" aria-hidden="true">
  <button class="lb-x" type="button" aria-label="Close preview">${icon("close")}</button>
  <div class="lb-body"></div>
</div>
<script src="/assets/js/${JS_FILE}" defer></script>
</body>
</html>`;
}

/* ---------------- privacy + terms ---------------- */
function legalHTML(kind) {
  const isPrivacy = kind === "privacy";
  const title = isPrivacy ? "Privacy Policy" : "Terms & Conditions";
  const titleUr = isPrivacy ? "پرائیویسی پالیسی" : "شرائط و ضوابط";
  const canonical = BASE + "/" + kind + ".html";
  const updated = "14 November 2026";
  const privacy = `
    <h2>1. Who we are</h2>
    <p>Wafa Smart Tech ("we", "us") builds websites, business software, ERP, CRM, POS, travel portals and AI solutions. Our office is in Lahore, Pakistan. You can contact us at ${esc(S.contact.email)} or ${esc(WA_DISPLAY)}.</p>
    <h2>2. Information you share</h2>
    <p>The project inquiry form on this website does not store your data on a server. When you submit it, your details are formatted into a message and your own WhatsApp app is opened so you can review and send it. Until you press send, no information leaves your device.</p>
    <h2>3. How we use your details</h2>
    <p>When you contact us by WhatsApp, phone, email or this form, we use your details only to respond to your inquiry, prepare a quote and, if you engage us, deliver the project. We do not sell or rent your information.</p>
    <h2>4. Cookies and analytics</h2>
    <p>This website does not set marketing or tracking cookies. If we add privacy-friendly, aggregate analytics in future, this policy will be updated first.</p>
    <h2>5. Third-party platforms</h2>
    <p>If you choose to open WhatsApp, it is operated by Meta and governed by its own privacy terms. Embedded demo previews that load a live demo open pages we host ourselves.</p>
    <h2>6. Your choices</h2>
    <p>You can ask us to correct or delete the information you sent us by emailing ${esc(S.contact.email)}. We will act on a reasonable request.</p>
    <h2>7. Contact</h2>
    <p>Questions about this policy? Email ${esc(S.contact.email)} or message ${esc(WA_DISPLAY)}.</p>`;
  const terms = `
    <h2>1. Agreement</h2>
    <p>By engaging Wafa Smart Tech you agree to these terms. A written quote, scope and delivery timeline always form part of the agreement for a specific project.</p>
    <h2>2. Fixed rates &amp; scope</h2>
    <p>We work from a published rate card: any website at PKR 14,000 with free shared hosting for the first year, management systems and portals — ERP, CRM, POS, travel, school, hospital, real estate, logistics — PKR 20,000, and custom software, AI agents and automation PKR 25,000. The quoted scope is what is delivered. Additional features are quoted separately and agreed before work starts.</p>
    <h2>3. Payments</h2>
    <p>Unless agreed otherwise, projects run on 50% advance and 50% on delivery. Payments are accepted via JazzCash, EasyPaisa, bank transfer or cash at our Lahore office.</p>
    <h2>4. Demo designs</h2>
    <p>Where offered, we present three complete demo designs of your project before build. You choose one direction and we complete the project in that style.</p>
    <h2>5. Your content &amp; ownership</h2>
    <p>You are responsible for having the right to use any text, logos and images you supply. On full payment, the delivered source code, domain and hosting accounts registered for you are handed over and belong to you.</p>
    <h2>6. Support</h2>
    <p>Projects include an agreed support window after launch. Ongoing maintenance is available as a monthly care plan. Emergency recovery work (for example hacked websites) has its own fixed rates and requires proof of ownership.</p>
    <h2>7. Limitation</h2>
    <p>We deliver the scope we agree and test it before handover. We are not liable for third-party service outages, changes made by others after handover, or losses beyond the fees paid for the project.</p>
    <h2>8. Contact</h2>
    <p>Questions about these terms? Email ${esc(S.contact.email)} or message ${esc(WA_DISPLAY)}.</p>`;

  return `${headHTML({
    title: `${title} | ${BRAND}`,
    desc: isPrivacy
      ? "How Wafa Smart Tech handles the information you share through this website, WhatsApp, phone and email."
      : "The terms that apply when you engage Wafa Smart Tech for websites, business software, ERP, CRM, POS, travel portals and AI solutions.",
    canonical,
    path: "/" + kind + ".html",
    jsonld: [{
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      url: canonical,
      description: isPrivacy
        ? "Privacy policy for wafasmart.tech — what we collect, how we use it and how to contact us."
        : "Terms and conditions for projects delivered by Wafa Smart Tech, Lahore.",
      isPartOf: { "@id": BASE + "/#business" },
      inLanguage: "en"
    }]
  })}
${bgHTML()}
${announcementHTML()}
${headerHTML("")}
<main id="main">
  <section class="w-dhero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Legal", "قانونی")} · ${L("Updated", "اپڈیٹ")} ${esc(updated)}</span>
      <h1 class="w-reveal">${L(title, titleUr)}</h1>
      <p class="w-reveal">${isPrivacy ? L("How we handle the information you share with us.", "ہم آپ کی فراہم کردہ معلومات کا کیسے خیال رکھتے ہیں۔") : L("The terms that apply to projects we deliver.", "ہمارے مکمل کیے گئے پروجیکٹس پر لاگو شرائط۔")}</p>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap" style="max-width:820px">
      <div class="w-about-copy" style="color:var(--txt2);font-size:.96rem">${isPrivacy ? privacy : terms}</div>
      <div style="margin-top:26px"><a class="w-btn w-btn-ghost" href="/">${icon("arrow")}${L("Back to home", "واپس ہوم")}</a></div>
    </div>
  </section>
</main>
${mapWidgetHTML()}
${footerHTML("")}
<script src="/assets/js/${JS_FILE}" defer></script>
</body>
</html>`;
}

/* ---------------- leadership page: /team.html ---------------- */
function teamCardsHTML() {
  return `<div class="w-team w-team-page">${TEAM.map(teamCard).join("")}</div>`;
}

function pageTeamHTML() {
  const certs = CERTS.map(c => `<div class="w-cert w-reveal">
    <span class="ci">${icon(c.i)}${c.k}</span><b>${c.t}</b><p>${esc(c.d)}</p><p class="note">${c.note}</p></div>`).join("");
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Leadership & Team", " قیادت اور ٹیم")}</span>
      <h1 class="w-lcp">${L("The Web Development & Software Team Behind Every Build", "ہر بلڈ کے پیچھے ویب ڈیولپمنٹ اور سافٹ ویئر ٹیم")} <span class="w-grad">${L("in Pakistan", "پاکستان میں")}</span></h1>
      <p class="w-lead w-float w-reveal">${L("Four specialists run Wafa Smart Tech: engineering, paid ads, SEO and web development. You deal directly with the people who build and market your project — no account handlers, no handovers, no hidden charges.", "وفا سمارٹ ٹیک چار ماہر چلاتے ہیں: انجینئرنگ، پیڈ اشتہارات، SEO اور ویب ڈیولپمنٹ۔ آپ انہی لوگوں سے بات کرتے ہیں جو آپ کا پروجیکٹ بناتے اور مارکیٹ کرتے ہیں — کوئی اکاؤنٹ ہینڈلر نہیں، کوئی پوشیدہ چارجز نہیں۔")}</p>
      <div class="w-cta-row">
        <a class="w-btn w-btn-gold w-btn-lg" href="${wa("Assalam o Alaikum Wafa Smart Tech! I would like a consultation with the team.")}" target="_blank" rel="noopener">${icon("whatsapp")}${L("Book a free consultation", "مفت مشاورت بک کریں")}</a>
        <a class="w-btn w-btn-ghost w-btn-lg" href="/expertise.html">${icon("layers")}${L("See our expertise", "ہماری مہارت دیکھیں")}</a>
      </div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${L("Who does what", "کون کیا کرتا ہے")}</span>
        <h2>${L("Leadership you can call directly.", "قیادت جسے آپ براہِ راست کال کر سکتے ہیں۔")}</h2>
      </div>
      ${teamCardsHTML()}
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${L("Experience", "تجربہ")}</span>
        <h2>${L("What the team is qualified to deliver.", "ٹیم کس کام کے لیے ماہر ہے۔")}</h2>
      </div>
      <div class="w-certs">${certs}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-recover w-reveal">
        <div class="w-recover-grid">
          <div>
            <span class="w-kicker">${L("Work with the team", "ٹیم کے ساتھ کام")}</span>
            <h3>${L("Software, websites, SEO and ads from one Lahore team.", "لاہور کی ایک ٹیم سے سوفٹ ویئر، ویب سائٹس، SEO اور اشتہارات۔")}</h3>
            <p class="w-float">${L("Send the brief and the same team that reads it will quote it, build it and market it. Fixed rates, free 3 demo designs and free shared hosting for the first year on every website.", "بریف بھیجیں — وہی ٹیم جو اسے پڑھے گی، کوٹ کرے گی، بنائے گی اور مارکیٹ کرے گی۔ مقررہ قیمتیں، تین مفت ڈیمو ڈیزائنز اور ہر ویب سائٹ پر پہلے سال فری شیڈ ہوسٹنگ۔")}</p>
            <div class="w-cta-row" style="justify-content:flex-start">
              <a class="w-btn w-btn-gold" href="/services.html">${icon("grid")}${L("All 16 services", "تمام ۱۶ سروسز")}</a>
              <a class="w-btn w-btn-ghost" href="/expertise.html">${icon("rocket")}${L("Expertise & stack", "مہارت اور اسٹیک")}</a>
              <a class="w-btn w-btn-goldline" href="/pricing.html">${icon("calculator")}${L("Fixed prices", "مقررہ قیمتیں")}</a>
            </div>
          </div>
          <div class="w-recover-list">
            <a href="/website-design.html"><span class="ri">${icon("globe")}</span><div><b>Web Development</b><span>PKR 14,000 · <del>PKR 70,000</del> · 🎁 free hosting</span></div></a>
            <a href="/management-system.html"><span class="ri">${icon("layers")}</span><div><b>ERP, CRM & POS</b><span>PKR 20,000 · <del>PKR 100,000</del> · 🎁 free hosting</span></div></a>
            <a href="/ai-agents.html"><span class="ri">${icon("bot")}</span><div><b>Custom software & AI</b><span>PKR 25,000 · <del>PKR 125,000</del> · 🎁 free hosting</span></div></a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
  return pageShell({
    slug: "team",
    title: "Best Web Development Team in Pakistan | Wafa Smart Tech",
    desc: "Meet the Wafa Smart Tech team in Pakistan: founder Jamshid Rana, sales head Ahsan Rajpoot, SEO expert Fazeelat Gulshair Rana and developer Rana Ali Hassan.",
    keywords: "best web development company in Pakistan, Next.js Laravel developers Pakistan, SEO services in Pakistan, Meta and TikTok ads agency Pakistan, software house in Pakistan team, AI voice agent development Pakistan",
    body,
    jsonld: personJSONLD(), crumb: "Team"
  });
}

/* ---------------- expertise page: /expertise.html ---------------- */
function pageExpertiseHTML() {
  const groups = EXPERTISE.map((e, k) => `<article class="w-xp w-reveal" data-tilt>
    <h2><span class="xi">${icon(e.i)}</span>${L(e.t[0], e.t[1])}</h2>
    <ul class="w-xp-list">${e.items.map(x => `<li dir="auto">${esc(x)}</li>`).join("")}</ul>
    <p class="w-xp-note">${esc(EXPERTISE_NOTE[k])}</p>
    <a class="w-xp-link" href="${a(e.href)}">${L("Related service", "متعلقہ سروس")} ${icon("arrow")}</a>
  </article>`).join("");
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Expertise & Technology Stack", "مہارت اور ٹیکنالوجی اسٹیک")}</span>
      <h1 class="w-lcp">${L("Next.js & Laravel Developers, AI Agents, SEO and Ads in Pakistan", "پاکستان میں Next.js اور Laravel ڈیولپرز، اے آئی ایجنٹس، SEO اور اشتہارات")}</h1>
      <p class="w-lead w-float w-reveal">${L("Eight practice areas, one team: frontend and backend engineering, databases, CMS and e-commerce, AI and automation, paid ads, SEO and cloud. Everything below is something we ship for clients, not something we list.", "آٹھ شعبے، ایک ٹیم: فرنٹ اینڈ اور بیک اینڈ انجینئرنگ، ڈیٹابیس، CMS اور ای کامرس، اے آئی اور آٹومیشن، پیڈ اشتہارات، SEO اور کلاؤڈ۔ نیچے ہر چیز ہم نے صارفین کے لیے شپ کی ہے، صرف لسٹ نہیں کی۔")}</p>
      <div class="w-cta-row">
        <a class="w-btn w-btn-gold w-btn-lg" href="/contact.html">${icon("rocket")}${L("Start Your Project", "اپنا پروجیکٹ شروع کریں")}</a>
        <a class="w-btn w-btn-ghost w-btn-lg" href="/team.html">${icon("users")}${L("Meet the experts", "ماہرین سے ملیں")}</a>
      </div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-xp-grid">${groups}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${L("What this buys you", "اس سے آپ کو کیا ملتا ہے")}</span>
        <h2>${L("Affordable Website Design in Pakistan, Built to Convert.", "پاکستان میں سستا ویب ڈیزائن، کنورژن کے لیے بنایا گیا۔")}</h2>
        <p class="w-float">${L("Flat rates at 80% off — PKR 14,000 for any website, PKR 20,000 for management systems and portals, PKR 25,000 for custom software and AI — each with free shared hosting for the first year.", "۸۰٪ رعایت پر مقررہ شرح — ہر ویب سائٹ ۱۴،۰۰۰، مینجمنٹ سسٹمز اور پورٹلز ۲۰،۰۰۰، کسٹم سوفٹ ویئر اور اے آئی ۲۵،۰۰۰ روپے — ہر ایک کے ساتھ پہلے سال فری شیڈ ہوسٹنگ۔")}</p>
      </div>
      <div class="w-cta-row" style="justify-content:center">
        <a class="w-btn w-btn-gold" href="/pricing.html">${icon("calculator")}${L("See the full rate card", "مکمل ریٹ کارڈ دیکھیں")}</a>
        <a class="w-btn w-btn-ghost" href="/services.html">${icon("grid")}${L("All services", "تمام سروسز")}</a>
        <a class="w-btn w-btn-goldline" href="/demos.html">${icon("play")}${L("Free Demo builds", "فری ڈیمو")}</a>
      </div>
    </div>
  </section>`;
  return pageShell({
    slug: "expertise",
    title: "Custom Software Development Pakistan — Next.js & Laravel | Wafa Smart Tech",
    desc: "Next.js and Laravel developers in Pakistan: MySQL, WordPress, Shopify, AI voice agents, Meta, Google and TikTok ads, technical SEO and AWS cloud.",
    keywords: "custom software development Pakistan, Next.js Laravel developers Pakistan, AI voice agent development Pakistan, SEO services in Pakistan, Meta and TikTok ads agency Pakistan, ERP CRM POS software Pakistan, affordable website design Pakistan, ecommerce website development with free hosting Pakistan",
    body,
    jsonld: [
      { "@context": "https://schema.org", "@type": "ItemList", name: "Wafa Smart Tech expertise and technology stack", itemListElement: EXPERTISE.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.t[0], itemListElement: e.items.map(x => ({ "@type": "DefinedTerm", name: x })) })) }
    ],
    crumb: "Expertise"
  });
}

/* ---------------- premium inner pages (contact, about, pricing, portfolio, services) ---------------- */
function pageShell(o) {
  const pathname = o.path || ("/" + o.slug + ".html");
  const title = o.title, desc = o.desc;
  const canonical = o.canonical || (BASE + pathname);
  const jsonld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: BASE + "/" },
    { "@type": "ListItem", position: 2, name: o.crumb || o.slug.charAt(0).toUpperCase() + o.slug.slice(1), item: canonical }]
  }].concat(o.jsonld || []);
  return `${headHTML({ title, desc, canonical, path: pathname, lang: o.lang, keywords: o.keywords, jsonld, inlineCss: o.inlineCss })}
${bgHTML()}
${announcementHTML()}
${headerHTML(pathname, o.prefix || "")}
<main id="main">
${o.body}
</main>
${mapWidgetHTML()}
${footerHTML(pathname, o.prefix || "")}
<script src="/assets/js/${JS_FILE}" defer></script>
</body>
</html>`;
}

function quickCardsHTML() {
  const rows = [
    { i: "whatsapp", t: "WhatsApp", v: WA_DISPLAY, d: "Fastest reply", href: wa("Assalam o Alaikum Wafa Smart Tech! I would like to talk about a project."), ext: true },
    { i: "phonecall", t: "Call the studio", v: S.contact.phoneRaw, d: "Mon – Sat, 10:00 – 20:00", href: "tel:" + S.contact.phoneRaw.replace(/\s/g, "") },
    { i: "mail", t: "Email", v: S.contact.email, d: "Send a brief", href: "mailto:" + S.contact.email },
    { i: "pin", t: "Studio", v: "Lahore, Pakistan", d: "PKR · SAR · AED workflows", href: "https://maps.google.com/?q=" + encodeURIComponent(S.contact.mapQuery), ext: true }
  ];
  return `<div class="w-quick">${rows.map(r => `<a href="${a(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ""}>
    <span class="qi">${icon(r.i)}</span><b>${esc(r.t)}</b><span>${esc(r.v)}</span><span>${esc(r.d)}</span></a>`).join("")}</div>`;
}

function inquiryFormHTML() {
  const serviceOptions = ["Business Website", "E-Commerce Store", "Custom Software / SaaS", "ERP System", "CRM System", "POS / Billing", "Travel Agency Website", "Travel Booking Portal", "School / Academy System", "Hospital / Clinic System", "Real Estate Portal", "Logistics / Courier System", "AI Business Agent", "AI Chat Agent", "AI Voice Agent", "Business Automation", "Hacked Site Recovery", "Other"]
    .map(s => `<option>${esc(s)}</option>`).join("");
  return `<form class="w-form w-reveal" data-inquiry data-wa="${a(S.contact.whatsapp)}" novalidate>
    <h2 class="w-form-h">${L("Tell us what you need", "بتائیں آپ کو کیا چاہیے")}</h2>
    <p class="sub">${L("We reply with a fixed price and a delivery timeline — usually within one working day.", "ہم مقررہ قیمت اور وقت کے ساتھ جواب دیتے ہیں — اکثر ایک کاروباری دن میں۔")}</p>
    <div class="w-formgrid">
      <div class="w-field"><label for="f-name">${L("Name", "نام")} <span class="req">*</span></label><input id="f-name" name="name" type="text" autocomplete="name" required><span class="err">${L("Please enter your name.", "براہِ کرم نام لکھیں۔")}</span></div>
      <div class="w-field"><label for="f-company">${L("Company", "کمپنی")}</label><input id="f-company" name="company" type="text" autocomplete="organization"><span class="err"></span></div>
      <div class="w-field"><label for="f-email">${L("Email", "ای میل")} <span class="req">*</span></label><input id="f-email" name="email" type="email" autocomplete="email" required><span class="err">${L("Please enter a valid email.", "درست ای میل لکھیں۔")}</span></div>
      <div class="w-field"><label for="f-phone">${L("Phone / WhatsApp", "فون / واٹس ایپ")} <span class="req">*</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel" required><span class="err">${L("Please enter a valid phone number.", "درست فون نمبر لکھیں۔")}</span></div>
      <div class="w-field full"><label for="f-service">${L("Required Service", "مطلوبہ سروس")} <span class="req">*</span></label><select id="f-service" name="service" required><option value="">${L("Select a service", "سروس منتخب کریں")}</option>${serviceOptions}</select><span class="err">${L("Please choose a service.", "سروس منتخب کریں۔")}</span></div>
      <div class="w-field full"><label for="f-budget">${L("Budget (optional)", "بجٹ (اختیاری)")}</label><input id="f-budget" name="budget" type="text" placeholder="PKR 14,000 – 25,000"><span class="err"></span></div>
      <div class="w-field full"><label for="f-details">${L("Project details", "پروجیکٹ کی تفصیل")} <span class="req">*</span></label><textarea id="f-details" name="details" required placeholder="${a("What are you building, and by when?")}"></textarea><span class="err">${L("Please tell us a little about the project.", "پروجیکٹ کے بارے میں کچھ بتائیں۔")}</span></div>
    </div>
    <div class="submit">
      <button class="w-btn w-btn-gold w-btn-lg" type="submit">${icon("rocket")}${L("Send project inquiry", "پروجیکٹ انکوائری بھیجیں")}</button>
      <a class="w-btn w-btn-ghost w-btn-lg" href="${wa("Assalam o Alaikum Wafa Smart Tech! I want a free demo.")}" target="_blank" rel="noopener">${icon("play")}${L("Ask for a free demo", "فری ڈیمو مانگیں")}</a>
    </div>
    <p class="privacy">${L("Nothing is stored on this website — your brief opens WhatsApp ready to send, and we use it only to reply.", "اس ویب سائٹ پر کچھ محفوظ نہیں ہوتا — آپ کا بریف واٹس ایپ میں تیار کھلتا ہے اور ہم اسے صرف جواب دینے کے لیے استعمال کرتے ہیں۔")}</p>
    <div class="status" role="status" aria-live="polite"></div>
  </form>`;
}

function faqBlockHTML() {
  const items = FAQ8.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><div class="fa">${esc(f.a)}</div></details>`).join("");
  return `<div class="w-faq w-reveal" id="faqs">${items}</div>`;
}

function pageContactHTML() {
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Contact", "رابطہ")}</span>
      <h1 class="w-lcp">${L("Let's Build Something Real.", "آئیے کچھ حقیقی بنائیں۔")}</h1>
      <p class="w-lead w-float w-reveal">${L("Send the brief, the deadline or just the idea. You will get a fixed price, a delivery timeline and the next step — no obligation, no hidden charges.", "بریف، ڈیڈ لائن یا بس خیال بھیجیں۔ آپ کو مقررہ قیمت، وقت اور اگلا قدم ملے گا — کوئی پابندی نہیں، کوئی پوشیدہ فیس نہیں۔")}</p>
      ${quickCardsHTML()}
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-faqcontact">
        ${faqBlockHTML()}
        ${inquiryFormHTML()}
      </div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-recover w-reveal">
        <div class="w-recover-grid">
          <div>
            <span class="w-kicker">${L("Free demo", "فری ڈیمو")}</span>
            <h3>${L("See a live build before you spend anything.", "کچھ بھی خریدے سے پہلے لائیو بلڈ دیکھیں۔")}</h3>
            <p class="w-float">${L("Our demo library covers ERP, CRM, POS, travel booking, school, clinic, e-commerce and real estate. Open the ones closest to your business and judge the quality yourself.", "ہماری ڈیمو لائبریری میں ERP، CRM، POS، ٹریول بکنگ، سکول، کلینک، ای کامرس اور ریل اسٹیٹ ہیں۔ اپنے کاروبار سے ملنے والی ڈیمو کھولیں اور خود فیصلہ کریں۔")}</p>
            <div class="w-cta-row" style="justify-content:flex-start">
              <a class="w-btn w-btn-gold" href="/demos.html">${icon("grid")}${L("Open live demos", "لائیو ڈیمو کھولیں")}</a>
              <a class="w-btn w-btn-ghost" href="/pricing.html">${icon("calculator")}${L("See fixed prices", "مقررہ قیمتیں دیکھیں")}</a>
            </div>
          </div>
          <div class="w-recover-list">
            <a href="/demo20/"><span class="ri">${icon("layers")}</span><div><b>ERP — fuel station management</b><span>${L("Ledger, expenses, per-litre profit, Urdu RTL", "لیجر، اخراجات، فی لیٹر منافع، اردو آر ٹی ال")}</span></div></a>
            <a href="/demo4/"><span class="ri">${icon("plane")}</span><div><b>Travel &amp; Umrah booking site</b><span>${L("Flight search, groups, WhatsApp enquiry", "فلائٹ سرچ، گروپس، واٹس ایپ انکوائری")}</span></div></a>
            <a href="/demo40/"><span class="ri">${icon("home")}</span><div><b>Construction &amp; property site</b><span>${L("Projects, units, stage timeline", "پروجیکٹس، یونٹس، مرحلہ وار ٹائم لائن")}</span></div></a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
  return pageShell({
    slug: "contact",
    title: "Contact Wafa Smart Tech — Fixed Prices, Fast Replies | Lahore",
    desc: "Talk to Wafa Smart Tech in Lahore. Send your project brief and get a fixed price, a delivery timeline and the next step — WhatsApp, phone or email.",
    body,
    jsonld: [{ "@context": "https://schema.org", "@type": "ContactPage", name: "Contact Wafa Smart Tech", url: BASE + "/contact.html", description: "Contact Wafa Smart Tech in Lahore for websites, ERP, CRM, POS, travel portals and AI solutions." }]
  });
}

function pageAboutHTML() {
  const feats = [
    ["01", "Strategy first", "We start with the business goal, not a template — so the build solves a real problem."],
    ["02", "Built around your team", "Every screen, workflow and report follows how your people actually work."],
    ["03", "Yours to own", "Source code, domain, hosting and admin accounts are handed over in your name."]
  ].map(([n, t, d]) => `<div class="w-feat"><span class="num">${n}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join("");
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("About", "تعارف")}</span>
      <h1 class="w-lcp">${L("More Than a Development Company.", "محض ایک ڈیولپمنٹ کمپنی سے بڑھ کر۔")}</h1>
      <p class="w-lead w-float w-reveal">${L("Wafa Smart Tech turns business ideas into working digital products — websites, business software and AI that people actually use.", "وفا سمارٹ ٹیک کاروباری آئیڈیاز کو چلنے والے ڈیجیٹل پروڈکٹ میں بدلتی ہے — ویب سائٹس، بزنس سوفٹ ویئر اور اے آئی۔")}</p>
      ${quickCardsHTML()}
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-about-grid">
        <div class="w-about-copy w-reveal">
          <span class="w-kicker">${L("Our approach", "ہمارا طریقہ")}</span>
          <h2>${L("Built to be used, not just admired.", "صرف دیکھنے کے لیے نہیں، استعمال کے لیے بنائے گئے۔")}</h2>
          <p class="w-float">${L("Every project starts with your real workflow. We design, build, integrate and test until the software does the job without babysitting — then we hand it over with the keys.", "ہر پروجیکٹ آپ کے اصل کام سے شروع ہوتا ہے۔ ہم ڈیزائن، تعمیر، انٹیگریشن اور ٹیسٹنگ کرتے ہیں یہاں تک کہ سافٹ ویئر بغیر نگہبانی کے کام کرے — پھر چابیاں آپ کو دے دیتے ہیں۔")}</p>
          <div class="w-feats">${feats}</div>
        </div>
        <div class="w-about-visual w-reveal" aria-hidden="true" data-nosnippet role="presentation">
          <div class="code">
            <div class="bar"><i></i><i></i><i></i></div>
            <div class="code-pre" aria-hidden="true"><span class="kw">function</span> <span class="fn">buildSolution</span>(idea) {
  <span class="kw">const</span> plan = design(idea);
  <span class="kw">return</span> develop({
    stack: [<span class="st">'web'</span>, <span class="st">'erp'</span>, <span class="st">'ai'</span>],
    owner: <span class="st">'client'</span>
  });
}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
  ${teamSectionHTML({
    id: "team", tight: true, ci: 828,
    kicker: ["Our People", "ہماری ٹیم"],
    h2: ["Engineering Experience, Business-First Thinking.", "انجینئرنگ تجربہ، کاروبار کو سامنے رکھنے والا انداز۔"]
  })}
      </div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <a class="w-btn w-btn-gold w-btn-lg" href="/contact.html">${icon("rocket")}${L("Start your project", "اپنا پروجیکٹ شروع کریں")}</a>
      <a class="w-btn w-btn-ghost w-btn-lg" href="/demos.html">${icon("play")}${L("See live demos", "لائیو ڈیمو دیکھیں")}</a>
    </div>
  </section>`;
  return pageShell({
    slug: "about",
    title: "About Wafa Smart Tech — Software, ERP, POS & AI Studio in Lahore",
    desc: "Wafa Smart Tech builds websites, business software and AI solutions for businesses in Pakistan — led by software engineer Jamshaid Rana from Lahore.",
    body
  });
}

function pagePricingHTML() {
  const cards = S.packages.map(p => `<div class="w-case w-reveal" style="grid-template-columns:1fr;margin-bottom:0">
    <div class="w-case-body">
      <span class="w-kicker">${esc(p.tag)}</span>
      <h2 class="w-case-h">${esc(p.n)}</h2>
      <p class="w-pkg-price"><em class="w-off" dir="auto">80% OFF</em><del dir="auto">PKR ${(p.price * OFF).toLocaleString("en-US")}</del><b dir="auto">PKR ${Number(p.price).toLocaleString("en-US")}</b></p>
      <p class="w-host" dir="auto">🎁 Free Shared Hosting Included</p>
      <p class="w-pkg-note">${L("Standard rate struck through — the offer rate is what you pay.", "سٹرائیک والی معمول کی شرح، یہاں ادائیگی آفر شرح پر ہوتی ہے۔")}</p>
      <p style="margin-top:8px">${esc(p.desc)}</p>
      <div class="feat">${p.items.map(it => `<span>${esc(it[0])}</span>`).join("")}</div>
      <div class="acts">
        <a class="w-btn w-btn-gold w-btn-sm" href="/contact.html">${icon("calendar")}${L("Book Now", "ابھی بک کریں")}</a>
        <a class="w-btn w-btn-ghost w-btn-sm" href="/demos.html">${icon("play")}${L("Free Demo", "فری ڈیمو")}</a>
      </div>
    </div>
  </div>`).join("");
  const wasOf = str => String(str).replace(/[\d,]+/g, m => (Number(m.replace(/,/g, "")) * OFF).toLocaleString("en-US"));
  const addons = S.addons.map(([t, p, cur]) => `<div class="w-feat w-reveal"><span class="num">${cur || "PKR"}</span><div><h3 dir="auto">${esc(t)}</h3><p dir="auto"><em class="w-off" dir="auto">80% OFF</em><del>${wasOf(p)}</del>${esc(p)}</p></div></div>`).join("");
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Pricing", "قیمتیں")}</span>
      <h1 class="w-lcp">${L("Fixed Prices.", "مقررہ قیمتیں۔")} <span class="w-grad">${L("80% OFF This Month.", "اس مہینے ۸۰٪ رعایت۔")}</span></h1>
      <p class="w-lead w-float w-reveal">${L("Every project starts from a published rate card, and this month every rate is 80% off the standard price — the struck figure is what the same scope costs normally. Any website Rs 14,000 with free shared hosting for one year. 50% advance, 50% on delivery, source code handed over.", "ہر پروجیکٹ شایع شدہ ریٹ کارڈ سے شروع ہوتا ہے اور اس مہینے ہر شرح معمول کی قیمت سے ۸۰٪ کم ہے — کٹی ہوئی رقم وہی کام عام شرح پر ہے۔ ہر ویب سائٹ ۱۴،۰۰۰ روپے میں، ساتھ ایک سال فری شیڈ ہوسٹنگ۔ ۵۰٪ ایڈوانس، ۵۰٪ ڈیلیوری پر، سورس کوڈ آپ کو۔")}</p>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-case-grid" style="grid-template-columns:repeat(auto-fill,minmax(330px,1fr))">${cards}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head w-reveal">
        <span class="w-kicker">${L("Add-ons", "ایڈ اونز")}</span>
        <h2>${L("Optional extras", "اختیاری اضافی چیزیں")}</h2>
      </div>
      <div class="w-feats" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">${addons}</div>
      <div style="text-align:center;margin-top:30px">
        <a class="w-btn w-btn-gold w-btn-lg" href="/contact.html">${icon("rocket")}${L("Get a fixed quote", "مقررہ کوٹیشن لیں")}</a>
      </div>
    </div>
  </section>`;
  return pageShell({
    slug: "pricing",
    title: "Fixed Prices at 80% OFF — Website 14,000 · ERP 20,000",
    desc: "80% off rate card: websites PKR 14,000, ERP CRM POS and portals PKR 20,000, custom software and AI agents PKR 25,000 — free shared hosting included.",
    body
  });
}

function pagePortfolioHTML() {
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Our work", "ہمارا کام")}</span>
      <h1 class="w-lcp">${L("Fifteen Businesses, One Standard.", "پندرہ کاروبار، ایک معیار۔")}</h1>
      <p class="w-lead w-float w-reveal">${L("Real builds across travel, ERP, education, healthcare, property, logistics, hospitality and commerce — open any card to see the matching project, service or live demo.", "ٹریول، ERP، تعلیم، ہیلتھ کیئر، پراپرٹی، لاگسٹکس، ہسپتالٹی اور کامرس میں اصل بلڈز — کوئی بھی کارڈ کھولیں اور متعلقہ پروجیکٹ یا لائیو ڈیمو دیکھیں۔")}</p>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-cw-grid">${CLIENT_WALL.map(c => `<a class="w-cw w-reveal" data-tilt href="${a(c.href)}">
        <span class="cw-media"><img src="/assets/img/${a(c.img)}-640.webp" alt="${esc(c.t)} — ${esc(c.s)} by Wafa Smart Tech" width="640" height="640" loading="lazy" decoding="async"></span>
        <span class="cw-body">
          <span class="cw-tag">${L(c.cat, c.cat)} · ${L("Industry solution", "انڈسٹری حل")}</span>
          <b>${esc(c.t)}</b>
          <small>${esc(c.s)} · ${esc(c.r)}</small>
          <span class="cw-go">${L("View project", "پروجیکٹ دیکھیں")}${icon("arrow")}</span>
        </span>
      </a>`).join("")}</div>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <a class="w-btn w-btn-gold w-btn-lg" href="/contact.html">${icon("rocket")}${L("Start your project", "اپنا پروجیکٹ شروع کریں")}</a>
      <a class="w-btn w-btn-ghost w-btn-lg" href="/demos.html">${icon("play")}${L("See live demos", "لائیو ڈیمو دیکھیں")}</a>
    </div>
  </section>`;
  return pageShell({
    slug: "portfolio",
    title: "Our Work — 15 Business Websites, ERP, POS & AI Builds | Wafa Smart Tech",
    desc: "Explore 15 business websites and software builds by Wafa Smart Tech — travel booking, ERP, school portals, hospital systems, property portals, POS and AI agents.",
    body
  });
}

function pageServicesHTML() {
  const cards = SERVICES16.map(svcCard).join("");
  const body = `
  <section class="w-page-hero">
    <div class="w-wrap">
      <span class="w-eyebrow w-reveal">${L("Services", "سروسز")}</span>
      <h1 class="w-lcp">${L("Sixteen Capabilities, One Partner.", "سولہ صلاحیتیں، ایک شریک۔")}</h1>
      <p class="w-lead w-float w-reveal">${L("From a first business website to connected ERP, CRM, POS, travel portals and AI agents — pick the capability you need and see a working demo before you commit.", "پہلی بزنس ویب سائٹ سے لے کر لنک شدہ ERP، CRM، POS، ٹریول پورٹل اور اے آئی ایجنٹس تک — جو صلاحیت چاہیے وہ چنیں اور آگے بڑھنے سے پہلے کام کرتا ڈیمو دیکھیں۔")}</p>
    </div>
  </section>
  <section class="w-sec tight">
    <div class="w-wrap"><div class="w-svc-grid">${cards}</div></div>
    ${svcDetailHTML()}
  </section>
  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <a class="w-btn w-btn-gold w-btn-lg" href="/contact.html">${icon("rocket")}${L("Get a fixed quote", "مقررہ کوٹیشن لیں")}</a>
      <a class="w-btn w-btn-ghost w-btn-lg" href="/pricing.html">${icon("calculator")}${L("See prices", "قیمتیں دیکھیں")}</a>
      <a class="w-btn w-btn-goldline w-btn-lg" href="/expertise.html">${icon("layers")}${L("Our expertise", "ہماری مہارت")}</a>
      <a class="w-btn w-btn-goldline w-btn-lg" href="/team.html">${icon("users")}${L("Meet the team", "ٹیم سے ملیں")}</a>
    </div>
  </section>`;
  return pageShell({
    slug: "services",
    inlineCss: true,
    title: "Services — Web, E-Commerce, ERP, CRM, POS, Travel Portals & AI | Wafa Smart Tech",
    desc: "16 services from Wafa Smart Tech: business websites, e-commerce, custom software, ERP, CRM, POS, travel booking portals, school, hospital, property, logistics and AI agents.",
    body
  });
}

/* ---------------- premium shell for the blog (header/footer of the new design) ---------------- */
function blogShellHTML() {
  return `<body class="w-body" id="top">
<a class="w-skip" href="#main">Skip to content</a>
${bgHTML()}
${announcementHTML()}
${headerHTML("/blog.html")}
<main id="main">
</main>
${footerHTML("/blog.html")}
<script src="/assets/js/home2026.js" defer></script>
</body>
</html>`;
}
/* the shell is written after the asset names are known, so the hashed file
   names can be injected here */
function blogShellHTMLFinal() {
  return blogShellHTML()
    .replace("/assets/js/home2026.js", "/assets/js/" + JS_FILE);
}

/* ---------------- write everything ---------------- */
fs.mkdirSync(path.join(DIST, "assets", "css"), { recursive: true });
fs.mkdirSync(path.join(DIST, "assets", "js"), { recursive: true });
function minifyCSS(css) {
  let out = "", i = 0, str = null;
  while (i < css.length) {
    const c = css[i];
    if (str) { out += c; if (c === "\\") { out += css[++i] || ""; } else if (c === str) str = null; i++; continue; }
    if (c === '"' || c === "'") { str = c; out += c; i++; continue; }
    if (c === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2); i = e < 0 ? css.length : e + 2; continue; }
    out += c; i++;
  }
  return out.replace(/\s+/g, " ").replace(/\s*([{};:,>])\s*/g, "$1").replace(/;}/g, "}").trim();
}
/* sanity-check the stylesheet before shipping: unbalanced quotes/parens/braces
   silently make browsers DROP every rule after the broken one */
function validateCSS(css) {
  let depth = 0, paren = 0, str = null;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (str) { if (c === "\\") i++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'") { str = c; continue; }
    if (c === "/" && css[i + 1] === "*") { const e = css.indexOf("*/", i + 2); i = e < 0 ? css.length : e + 1; continue; }
    if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth < 0) throw new Error("CSS: unbalanced } at " + i); }
    else if (c === "(") paren++;
    else if (c === ")") { paren--; if (paren < 0) throw new Error("CSS: unbalanced ) at " + i); }
  }
  if (depth !== 0) throw new Error("CSS: unclosed { (depth " + depth + ")");
  if (paren !== 0) throw new Error("CSS: unclosed ( (count " + paren + ")");
  if (str) throw new Error("CSS: unclosed string");
  return css;
}
const CSS_SRC = validateCSS(fs.readFileSync(path.join(SRC, "home.css"), "utf8"));
const CSS_MIN = minifyCSS(CSS_SRC);

/* Critical CSS: the rules that paint the first viewport. Inlined in the head so
   the headline paints on the first frame; the rest of the sheet loads async. */
const CRITICAL_TOKENS = ["@font-face", ":root", "html", "body", "w-body", "*", ":where",
  "w-wrap", "w-skip", "w-bg", "w-orb", "w-announce", "w-header", "w-logo", "w-nav", "w-actions",
  "w-btn", "w-lang", "w-burger", "w-hero", "w-eyebrow", "w-lead", "w-cred", "w-cta", "w-grad",
  "w-float", "w-lcp", "w-reveal", "w-nexus", "w-cube", "w-pcard", "w-node",
  "w-top", "w-fab", "w-drawer", "w-lines", "w-page-hero"];
function criticalCSS(css) {
  let out = "", i = 0, depth = 0, buf = "", inStr = null, inComment = false;
  const rules = [];
  while (i < css.length) {
    const c = css[i];
    if (inComment) { if (c === "*" && css[i + 1] === "/") { inComment = false; i += 2; continue; } i++; continue; }
    if (inStr) { buf += c; if (c === "\\") { buf += css[++i] || ""; } else if (c === inStr) inStr = null; i++; continue; }
    if (!inComment && c === "/" && css[i + 1] === "*") { inComment = true; i += 2; continue; }
    if (!inComment && (c === '"' || c === "'")) { inStr = c; buf += c; i++; continue; }
    if (c === "{") { depth++; buf += c; i++; continue; }
    if (c === "}") {
      depth--; buf += c; i++;
      if (depth === 0) { rules.push(buf); buf = ""; }
      continue;
    }
    if (depth === 0 && c === "}") { rules.push(buf); buf = ""; i++; continue; }
    buf += c; i++;
  }
  if (buf.trim()) rules.push(buf);
  const keep = rules.filter(r => {
    const sel = (r.split("{")[0] || "").trim();
    if (!sel) return false;
    if (sel.startsWith("@media") || sel.startsWith("@supports")) return false;
    return CRITICAL_TOKENS.some(t => sel.indexOf(t) > -1);
  });
  return keep.join("").replace(/\s+/g, " ").replace(/\s*([{};:,>])\s*/g, "$1").replace(/;}/g, "}").trim();
}
const CSS_CRIT = criticalCSS(CSS_SRC);
const JS_SRC = fs.readFileSync(path.join(SRC, "home.js"), "utf8");
const crypto = require("crypto");
const tag = buf => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 8);
const CSS_FILE = "home2026." + tag(CSS_MIN) + ".css";
const JS_FILE = "home2026." + tag(JS_SRC) + ".js";
const CELEB_SRC = fs.readFileSync(path.join(ROOT, "build", "src", "js", "celebrate.js"), "utf8");
const CELEB_FILE = "celebrate." + tag(CELEB_SRC) + ".js";
/* the flower/fireworks layer is site-wide, so it rides along with every page
   this generator writes — injected once, right before </body> */
const withFX = html => html.includes(CELEB_FILE) ? html
  : html.replace(/<\/body>/i, `<script src="/assets/js/${CELEB_FILE}" defer></script>\n</body>`);
fs.writeFileSync(path.join(DIST, "assets", "css", CSS_FILE), CSS_MIN);
fs.writeFileSync(path.join(ROOT, "build", "src", "home2026", "asset-manifest.json"),
  JSON.stringify({ css: "/assets/css/" + CSS_FILE, js: "/assets/js/" + JS_FILE, fx: "/assets/js/" + CELEB_FILE }, null, 2));
fs.writeFileSync(path.join(DIST, "assets", "js", JS_FILE), JS_SRC);
fs.writeFileSync(path.join(DIST, "assets", "js", CELEB_FILE), CELEB_SRC);
/* drop stale asset versions so the deployed folder only carries the current
   build (old hashed files would otherwise linger in the CDN) */
[["css", CSS_FILE, /^home2026(\..*)?\.css$/], ["js", JS_FILE, /^home2026(\..*)?\.js$/], ["js", CELEB_FILE, /^celebrate(\..*)?\.js$/]].forEach(([dir, keep, rx]) => {
  const d = path.join(DIST, "assets", dir);
  fs.readdirSync(d).forEach(f => {
    if (rx.test(f) && f !== keep) {
      try { fs.unlinkSync(path.join(d, f)); } catch (e) {}
    }
  });
});
["founder-560.webp", "founder-320.webp", "founder-160.webp", "founder-112.webp"].forEach(f => {
  const srcImg = path.join(SRC, f);
  if (fs.existsSync(srcImg)) fs.copyFileSync(srcImg, path.join(DIST, "assets", "img", f));
});

/* sitemap.xml is maintained in place: every page this builder writes must have a
   <url> entry, and pages it no longer writes are left alone (blog/tools blocks). */
function syncSitemap() {
  const file = path.join(DIST, "sitemap.xml");
  if (!fs.existsSync(file)) { console.log("sitemap: dist/sitemap.xml missing"); return; }
  let xml = fs.readFileSync(file, "utf-8");
  const today = new Date().toISOString().slice(0, 10);
  let added = 0;
  const addLoc = (loc, enLoc, urLoc, priority, freq) => {
    if (xml.indexOf("<loc>" + loc + "</loc>") > -1) return;
    xml = xml.replace("</urlset>", `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${enLoc}"/>
    <xhtml:link rel="alternate" hreflang="ur" href="${urLoc}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${enLoc}"/>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>
</urlset>`);
    added++;
  };
  const addPair = (enPath, priority, freq) => {
    const enLoc = BASE + enPath;
    const urLoc = BASE + "/ur" + (enPath === "/" ? "/" : enPath);
    addLoc(enLoc, enLoc, urLoc, priority, freq);
    addLoc(urLoc, enLoc, urLoc, priority, freq);
  };
  // core pages (English + Urdu twin)
  addPair("/", "1.0", "weekly");
  ["/about.html", "/services.html", "/expertise.html", "/team.html", "/portfolio.html",
    "/pricing.html", "/contact.html", "/demos.html", "/privacy.html", "/terms.html"].forEach(p => addPair(p, "0.8", "monthly"));
  if (fs.existsSync(path.join(DIST, "blog.html"))) addPair("/blog.html", "0.7", "weekly");
  // 8 dedicated service routes (English + Urdu twin)
  SERVICE_ROUTES.forEach(r => addPair("/services/" + r.slug, "0.9", "monthly"));
  fs.writeFileSync(file, xml);
  console.log("sitemap: " + added + " URL(s) added (EN + UR)");
}

const write = (name, html) => fs.writeFileSync(path.join(DIST, name), withFX(html));
const writeAt = (rel, html) => {
  const f = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, withFX(html));
};
try {
  fs.mkdirSync(path.join(ROOT, "build", "blog"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "build", "blog", "_shell.html"), withFX(blogShellHTMLFinal()));
} catch (e) { console.log("shell write skipped:", e.message); }
fs.mkdirSync(path.join(DIST, "previews"), { recursive: true });
Object.keys(MINI).forEach(k => write(path.join("previews", k + ".html"), MINI[k].html));
write("index.html", homeHTML());
write("demos.html", demosHTML());
write("privacy.html", legalHTML("privacy"));
write("terms.html", legalHTML("terms"));
write("contact.html", pageContactHTML());
write("about.html", pageAboutHTML());
write("pricing.html", pagePricingHTML());
write("portfolio.html", pagePortfolioHTML());
write("services.html", pageServicesHTML());
write("team.html", pageTeamHTML());
write("expertise.html", pageExpertiseHTML());

/* Dedicated service routes — English and pre-rendered Urdu twins. */
SERVICE_ROUTES.forEach(r => {
  writeAt("services/" + r.slug + "/index.html", serviceRouteHTML(r, "en"));
  writeAt("ur/services/" + r.slug + "/index.html", serviceRouteHTML(r, "ur"));
});

/* Pre-rendered /ur/ twins for every page the redesign owns. The Urdu strings
   already ship in the data-en/data-ur spans, so no runtime JS is required for
   Google to read the Urdu content. */
const EN_FILES = [
  ["/", "index.html"], ["/demos.html", "demos.html"], ["/privacy.html", "privacy.html"],
  ["/terms.html", "terms.html"], ["/contact.html", "contact.html"], ["/about.html", "about.html"],
  ["/pricing.html", "pricing.html"], ["/portfolio.html", "portfolio.html"],
  ["/services.html", "services.html"], ["/team.html", "team.html"], ["/expertise.html", "expertise.html"],
  ["/blog.html", "blog.html"]
];
EN_FILES.forEach(([enPath, file]) => {
  const src = path.join(DIST, file);
  if (!fs.existsSync(src)) return;
  const html = fs.readFileSync(src, "utf8");
  const outRel = "ur/" + (file === "index.html" ? "index.html" : file);
  writeAt(outRel, toUrdu(html, enPath));
});

syncSitemap();

const kb = n => (n / 1024).toFixed(1) + " KB";
["index.html", "demos.html", "contact.html", "about.html", "services.html", "pricing.html", "portfolio.html", "team.html", "expertise.html", "privacy.html", "terms.html", "assets/css/" + CSS_FILE, "assets/js/" + JS_FILE].forEach(f => {
  console.log(f.padEnd(28), kb(fs.statSync(path.join(DIST, f)).size));
});
console.log("Sections: 18 | services: " + SERVICES16.length + " | industries: " + INDUSTRIES12.length + " | client cards: " + CLIENTS15.length + " | demos: " + DEMOS.length);

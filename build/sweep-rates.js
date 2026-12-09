/* Applies the current published rate card to the pages that are not regenerated
   by redesign-home.js (the ~190 legacy service/city pages, tool pages and guide
   articles). Only strings that state OUR own rates are touched — market-price
   ranges inside guide articles ("PKR 14,000 to 35,000") are left alone. */
const fs = require("fs");
const path = require("path");
const DIST = path.join(__dirname, "..", "dist");

/* Our own published rates only. Market ranges quoted inside guide articles
   ("PKR 150,000 or more", "PKR 20,000 to 40,000") are left alone. */
const COMMON = [
  /* the long fixed-rate boilerplate (footer + trust + FAQ) — replace whole */
  ["websites PKR 14,000, website + management 25,000, AI and voice agents 25,000, Android 20,000, Windows 17,000, iOS 25,000, full ERP 150,000",
   "websites PKR 14,000, ERP/CRM/POS and portals PKR 20,000, custom software and AI agents PKR 25,000, Android 20,000, Windows 17,000, iOS 25,000"],
  ["any website PKR 14,000 with free shared hosting, website + management 25,000, AI and voice agents 25,000, travel portal 23,000, school system 20,000, Android 20,000, Windows 17,000, ERP 150,000",
   "any website PKR 14,000 with free shared hosting, management systems and portals PKR 20,000, custom software and AI agents PKR 25,000, Android 20,000, Windows 17,000, iOS 25,000"],
  ["ویب سائٹ + مینجمنٹ ۲۵,۰۰۰، اے آئی/وائس ۲۵,۰۰۰، اینڈرائیڈ ۲۰,۰۰۰، ونڈوز ۱۷,۰۰۰، آئی او ایس ۲۵,۰۰۰، مکمل ای آر پی ۱۵۰,۰۰۰۔",
   "ERP/CRM/POS اور پورٹلز ۲۰,۰۰۰، کسٹم سوفٹ ویئر اور اے آئی ایجنٹس ۲۵,۰۰۰، اینڈرائیڈ ۲۰,۰۰۰، ونڈوز ۱۷,۰۰۰، آئی او ایس ۲۵,۰۰۰۔"],
  ["مکمل ای آر پی ۱۵۰,۰۰۰", "ای آر پی ہر ماڈیول ۲۰,۰۰۰"],
  ["ٹریول پورٹل ۲۳,۰۰۰", "ٹریول پورٹل ۲۰,۰۰۰"], ["ٹریول پورٹل ۲۵,۰۰۰", "ٹریول پورٹل ۲۰,۰۰۰"],
  ["ERP PKR 150,000", "ERP PKR 20,000 per module"], ["full ERP 150,000", "ERP modules from PKR 20,000"],
  ["full ERP PKR 150,000", "ERP modules PKR 20,000 each"], ["mukammal ERP PKR 150,000", "ERP module PKR 20,000"],
  ["website + management 25,000", "management systems and portals 20,000"],
  ["Website + management 25,000", "Website + management 20,000"],
  ["A travel portal at PKR 25,000", "A travel portal at PKR 20,000"],
  ["travel portal PKR 25,000", "travel portal PKR 20,000"],
  ["POS and management systems from PKR 25,000", "POS and management systems from PKR 20,000"],
  ["apps from PKR 30,000", "apps from PKR 17,000"],
  ["AI agents &amp; voice 23,000, Android/Windows apps 30,000, iOS 35,000", "AI and voice agents 25,000, Android 20,000, Windows 17,000, iOS 25,000, ERP modules 20,000"],
  ["AI agents & voice 23,000, Android/Windows apps 30,000, iOS 35,000", "AI and voice agents 25,000, Android 20,000, Windows 17,000, iOS 25,000, ERP modules 20,000"],
  ["website + management 20,000", "website + management 25,000"],
  ["Website + management 20,000", "Website + management 25,000"],
  ["website + management PKR 20,000", "website + management PKR 25,000"],
  ["management systems PKR 20,000", "management systems PKR 25,000"],
  ["management systems from PKR 20,000", "management systems from PKR 25,000"],
  ["management system PKR 20,000", "management system PKR 25,000"],
  ["admin panel / ERP / POS PKR 20,000", "admin panel / POS / custom software PKR 25,000"],
  ["Alag admin panel / ERP / POS PKR 20,000", "Alag admin panel / POS / custom software PKR 25,000"],
  ["AI agent, voice, receptionist ya WhatsApp bot PKR 23,000", "AI agent, voice, receptionist ya WhatsApp bot PKR 25,000"],
  ["Android ya Windows app PKR 30,000 · iOS app PKR 35,000", "Android app PKR 20,000 · Windows app PKR 17,000 · iOS app PKR 25,000 · ERP PKR 20,000 per module"],
  ["AI/voice 23,000 · apps 30,000/35,000", "AI/voice 25,000 · Android 20,000 · Windows 17,000 · iOS 25,000 · ERP 20,000"],
  ["AI PKR 23,000 · apps PKR 30,000+", "AI PKR 25,000 · apps PKR 17,000+"],
  ["AI 23,000", "AI 25,000"], ["ai 23,000", "ai 25,000"],
  ["PKR 23,000", "PKR 25,000"], ["pkr 23,000", "pkr 25,000"], ["Rs 23,000", "Rs 25,000"],
  ["23,000 fixed", "25,000 fixed"], ["fixed 23,000", "fixed 25,000"], ["Fixed 23,000", "Fixed 25,000"],
  ["23,000, koi hidden", "25,000, koi hidden"], ["\"p\":\"From Rs 23,000\"", "\"p\":\"Rs 25,000\""],
  ["تئیس ہزار", "پچیس ہزار"], ["۲۳,۰۰۰", "۲۵,۰۰۰"], ["23000", "25000"]
];

/* Our own app and portal rates (guide articles quote third-party market ranges,
   so those files only get the COMMON pass). */
const RATES = [
  ["Fixed PKR 30,000 for Android/Windows, PKR 35,000 for iOS", "PKR 20,000 for Android, PKR 17,000 for Windows and PKR 25,000 for iOS"],
  ["Android/Windows from PKR 30,000, iOS from PKR 35,000", "Android PKR 20,000, Windows PKR 17,000, iOS PKR 25,000"],
  ["Android or Windows apps start at PKR 30,000 fixed; iOS starts at PKR 35,000", "Android apps start at PKR 20,000 fixed, Windows apps at PKR 17,000 and iOS apps at PKR 25,000"],
  ["Android &amp; iOS from PKR 30,000", "Android &amp; iOS from PKR 20,000"],
  ["Android & iOS from PKR 30,000", "Android & iOS from PKR 20,000"],
  ["Android, iOS &amp; Windows, store submission", "Android PKR 20,000, Windows PKR 17,000, iOS PKR 25,000 — store submission"],
  ["PKR 30,000 fixed | Wafa Smart Tech", "PKR 20,000 fixed | Wafa Smart Tech"],
  ["PKR 30,000 Fixed | Wafa Smart Tech", "PKR 20,000 Fixed | Wafa Smart Tech"],
  ["PKR 35,000 fixed | Wafa Smart Tech", "PKR 25,000 fixed | Wafa Smart Tech"],
  ["PKR 30,000+ · 3 demo designs free", "PKR 17,000+ · 3 demo designs free"],
  ["PKR 30,000 for the base scope", "PKR 20,000 for the base scope"],
  ["PKR 30,000; extended scope", "PKR 20,000; extended scope"],
  ["PKR 35,000 fixed. Order confirm", "PKR 25,000 fixed. Order confirm"],
  ["PKR 35,000 fixed · iOS app", "PKR 25,000 fixed · iOS app"],
  ["PKR 35,000 me order karna hai", "PKR 25,000 me order karna hai"],
  ["PKR 35,000, source code included", "PKR 25,000, source code included"],
  ["PKR 35,000 — 3 demo designs", "PKR 25,000 — 3 demo designs"],
  ["PKR 30,000 — 3 demo designs", "PKR 20,000 — 3 demo designs"],
  ["تیس ہزار", "بیس ہزار"], ["۳۰,۰۰۰", "۲۰,۰۰۰"], ["۳۵,۰۰۰", "۲۵,۰۰۰"], ["پینتیس ہزار", "پچیس ہزار"]
];

let touched = 0, hits = 0;
(function walk(d) {
  fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); return; }
    if (!/\.(html|xml|json|js|webmanifest)$/.test(e.name)) return;
    const rel = path.relative(DIST, p).replace(/\\/g, "/");
    /* generated pages own their copy — sweeping them would fight the builder */
    if (/^(index|demos|about|contact|services|pricing|portfolio|privacy|terms|team|expertise|blog)\.html$/.test(rel)
      || rel === "tools/index.html" || rel.startsWith("assets/css/") || rel.startsWith("assets/js/")) return;
    let txt = fs.readFileSync(p, "utf8"), out = txt;
    const rules = COMMON.concat(rel.startsWith("blog/") ? [] : RATES);
    rules.forEach(([a, b]) => {
      if (a === b || out.indexOf(a) < 0) return;
      const n = out.split(a).length - 1;
      out = out.split(a).join(b);
      if (out.indexOf(a) > -1 && process.env.SWEEP_DEBUG) console.log("loop rule: " + a + " => " + b);
      hits += n;
    });
    if (out !== txt) { fs.writeFileSync(p, out); touched++; }
  });
})(DIST);
console.log(`${touched} files updated · ${hits} replacements`);

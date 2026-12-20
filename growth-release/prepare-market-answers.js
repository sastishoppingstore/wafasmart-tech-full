"use strict";

const fs = require("node:fs");
const path = require("node:path");

const MARKER = 'data-wafa-market-comparison="v1"';
const STYLE_MARKER = "wafa-market-comparison-css";
const marketPages = {
  "web-development-lahore.html": {
    h1: "Web Development in Lahore from PKR 12,000",
    intro: "WAFA Smart Tech builds websites for Lahore businesses from PKR 12,000 for 5–10 pages, with first-year hosting during the published offer; domain registration is separate. We work remotely from Dhamke, Pakistan. If your team also needs appointment management, stock records or a booking system, request a separate software scope in writing.",
    anchor: "areas",
    heading: "Which website package fits my Lahore business?",
    caption: "Compare Lahore website and software options",
    rows: [
      ["Starter website", "Choose this if customers mainly need your services, opening hours and a way to contact you."],
      ["Business website", "Choose this for a larger page list, such as separate departments, services or tour pages. Check domain eligibility in the package details."],
      ["Website + management", "Choose this if staff need a separate workflow as well as public pages. Ask what the system tracks and who can use it."],
      ["Website + ERP + Windows app", "Consider this when staff need a Windows app too. Confirm the devices, data and access required before you agree to the scope."],
    ],
    links: [
      ["/pricing.html", "Compare approved prices and package terms"],
      ["/contact.html", "Request a written quote for Lahore"],
    ],
    headings: {
      "Give customers a clearer next step": "What should a Lahore business website help customers do?",
      "What to include in your enquiry": "What should I include in my enquiry?",
      "See examples before requesting a quote": "Where can I see examples before requesting a quote?",
      "Common questions": "What else should I know before ordering?",
    },
  },
  "website-design-saudi-arabia.html": {
    h1: "Website design and business software for Saudi Arabia",
    intro: "WAFA Smart Tech builds Arabic and English websites, travel enquiry sites and custom business software for Saudi companies. We deliver remotely from Dhamke, Pakistan. Tell us whether the priority is a public website or an internal workflow. We quote the agreed scope in writing.",
    anchor: "quote",
    heading: "Do I need a Saudi business website, a travel enquiry site or ERP?",
    caption: "Compare website and software project types for Saudi Arabia",
    rows: [
      ["Arabic or bilingual website", "Publish services or products in Arabic, with English pages where needed. Agree who maintains each language before the build."],
      ["Travel or Umrah enquiry site", "Collect trip dates and group size for staff follow-up. An enquiry does not confirm a booking, show live fares or issue tickets."],
      ["Custom business software", "Start with one workflow, such as stock receiving or staff approvals. Scope e-invoicing and any Fatoora integration separately."],
    ],
    links: [
      ["#example", "See the Fileen Store example"],
      ["#quote", "Get a written quote for Saudi Arabia"],
    ],
    headings: {
      "Choose what you need first": "Which services are available to Saudi businesses?",
      "Start from a real Saudi storefront": "Where can I see a Saudi storefront example?",
      "What we need to quote your project": "What should I send to get a written quote?",
      "Questions before you get started": "What else should a Saudi business check before starting?",
    },
    ar: [
      ["هل يمكن تطوير موقع بالعربية والإنجليزية؟", "نعم. نتفق على الصفحات المطلوبة بكل لغة، ونختبر عرض النصوص العربية من اليمين إلى اليسار."],
      ["هل يشمل الموقع الربط مع فاتورة؟", "ليس تلقائيًا. نحدّد نطاق الفوترة الإلكترونية والربط مع «فاتورة» ونختبرهما بشكل مستقل عن الموقع التعريفي."],
    ],
  },
  "web-development-company-dubai-uae.html": {
    h1: "Web development for Dubai and UAE businesses",
    intro: "WAFA Smart Tech develops business websites, tourism enquiry sites and custom management software for Dubai and other UAE markets. We work remotely from Dhamke, Pakistan. For a written quote, share your emirate, service area, website languages and the customer or staff task you need to support.",
    anchor: "quote",
    heading: "Which type of website or software fits my UAE business?",
    caption: "Compare website and software project types for UAE businesses",
    rows: [
      ["Service website", "Explain coverage by emirate and give customers the right next step on their phones. Agree which staff will update pages."],
      ["Tourism or transfer enquiry site", "Show pickup areas, trip options and inclusions. Your team confirms availability and price, and handles any booking."],
      ["Custom business software", "Define a workflow such as quote handoff or stock across locations. Scope data import, staff permissions and any payment or accounting connection separately."],
    ],
    links: [
      ["#example", "See the travel enquiry demo"],
      ["#quote", "Get a written quote for the UAE"],
    ],
    headings: {
      "Choose what you need first": "Which services are available to UAE businesses?",
      "See how a travel enquiry can work": "How does a tourism enquiry work?",
      "What we need to quote your project": "What should I send to get a written quote?",
      "Questions before you get started": "What else should a UAE business check before starting?",
    },
    ar: [
      ["هل تخدمون شركات خارج دبي؟", "نعم. نعمل عن بُعد مع الشركات في دبي وبقية الإمارات من فريقنا في باكستان."],
      ["ما المعلومات المطلوبة للحصول على عرض سعر؟", "أرسلوا الإمارة ونوع النشاط واللغات المطلوبة والصفحات أو إجراءات العمل التي تحتاجونها. نوضّح النطاق والتكلفة في العرض المكتوب."],
    ],
  },
};

const CSS = `<style id="${STYLE_MARKER}">
  [data-wafa-market-comparison] .market-comparison-table { border-collapse: collapse; inline-size: 100%; table-layout: fixed; }
  [data-wafa-market-comparison] caption { text-align: start; padding: 0 0 .65rem; }
  [data-wafa-market-comparison] th, [data-wafa-market-comparison] td { padding: .62rem .55rem; text-align: start; vertical-align: top; overflow-wrap: anywhere; border-block-end: 1px solid currentColor; }
  [data-wafa-market-comparison] th:first-child { inline-size: 33%; }
  [data-wafa-market-comparison] .btn3d-row { margin-block-start: 1rem; }
  .w3d-main #example, .w3d-main #quote { scroll-margin-block-start: 5rem; }
  @media (max-width: 420px) {
    .w3d-main .btn3d { max-inline-size: 100%; min-inline-size: 0; white-space: normal; overflow-wrap: anywhere; text-align: center; }
  }
</style>`;

function esc(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function once(html, needle, replacement, route) {
  const i = html.indexOf(needle);
  if (i < 0 || html.indexOf(needle, i + needle.length) !== -1) {
    throw new Error(`Market answer anchor missing or ambiguous in ${route}: ${needle}`);
  }
  return html.slice(0, i) + replacement + html.slice(i + needle.length);
}

function table(data) {
  const rows = data.rows.map(([option, scope]) => `<tr><th scope="row">${esc(option)}</th><td>${esc(scope)}</td></tr>`).join("\n");
  const links = data.links.map(([href, label]) => `<a class="btn3d btn3d--ghost" href="${esc(href)}">${esc(label)}</a>`).join("\n");
  return `<section class="w3d-section" id="compare-market-options" aria-labelledby="compare-market-title" ${MARKER}><div class="w3d-wrap">
  <div class="w3d-head"><h2 id="compare-market-title">${esc(data.heading)}</h2></div>
  <table class="market-comparison-table"><caption>${esc(data.caption)}</caption>
    <thead><tr><th scope="col">Option</th><th scope="col">What to plan for</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="btn3d-row">${links}</div>
</div></section>\n`;
}

function transform(html, route) {
  const data = marketPages[route];
  if (!data || html.includes(MARKER)) return html;
  const h1 = `<h1>${esc(data.h1)}</h1>`;
  const h1pos = html.indexOf(h1);
  const match = h1pos >= 0 && html.slice(h1pos + h1.length).match(/^\s*<p>[^<>]+<\/p>/);
  if (!match) throw new Error(`Expected first buyer paragraph in ${route}`);
  html = once(html, h1 + match[0], h1 + `<p>${esc(data.intro)}</p>`, route);
  for (const [from, to] of Object.entries(data.headings)) {
    html = once(html, `<h2>${esc(from)}</h2>`, `<h2>${esc(to)}</h2>`, route);
  }
  const section = `<section class="w3d-section" id="${data.anchor}">`;
  html = once(html, section, table(data) + section, route);
  if (data.ar) {
    const arabic = '<section class="w3d-section" id="arabic" lang="ar" dir="rtl">';
    const start = html.indexOf(arabic);
    const end = html.indexOf("</section>", start);
    if (start < 0 || end < 0) throw new Error(`Expected Arabic section in ${route}`);
    const lastDiv = html.lastIndexOf("</div></div>", end);
    if (lastDiv < start) throw new Error(`Expected Arabic section closing wrapper in ${route}`);
    const questions = data.ar.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("\n");
    html = html.slice(0, lastDiv) + questions + html.slice(lastDiv);
  }
  return once(html, "</head>", CSS + "\n</head>", route);
}

function prepareMarketAnswers(dist) {
  // Compute all outputs before writing: an unexpected input does not leave a partial set.
  const files = Object.keys(marketPages).map(route => {
    const file = path.join(dist, route);
    const original = fs.readFileSync(file, "utf8");
    return { file, original, modified: transform(original, route) };
  });
  for (const { file, original, modified } of files) {
    if (modified !== original) fs.writeFileSync(file, modified);
  }
}

module.exports = prepareMarketAnswers;
module.exports.transform = transform;

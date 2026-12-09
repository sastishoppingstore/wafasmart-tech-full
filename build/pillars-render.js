// ============================================================
// WAFA SMART TECH — 90-page pillar cluster renderer
// Renders every PILLARS entry (build/src/data/pillars.js) as a
// 3,200+ word pillar page using the same 3D design system as the
// course and landing pages, plus the services-directory.html hub.
//
// Sections (11): hero+direct answer · market overview (3) ·
// 8-subsection service breakdown · pricing table · local industry
// use cases + case study · tech stack · compliance/tax · 6-phase
// methodology · ROI/SEO/GEO · 10 FAQs · internal-link mesh + CTA.
//
// Deterministic by design: no randomness — every rebuild produces
// byte-identical pages.
// ============================================================
"use strict";
const path = require("path");

/* slug → human place label (city / area / national scope) */
const CITIES = {
  /* Pakistan — cities */
  "web-development-company-karachi": "Karachi",
  "software-house-in-karachi": "Karachi",
  "ecommerce-website-development-karachi": "Karachi",
  "web-development-services-lahore": "Lahore",
  "software-house-in-lahore": "Lahore",
  "ecommerce-website-developer-lahore": "Lahore",
  "website-development-company-islamabad": "Islamabad",
  "software-house-islamabad-rawalpindi": "Islamabad & Rawalpindi",
  "web-design-development-rawalpindi": "Rawalpindi",
  "web-development-company-faisalabad": "Faisalabad",
  "textile-garment-erp-software-faisalabad": "Faisalabad",
  "website-development-company-multan": "Multan",
  "web-development-services-peshawar": "Peshawar",
  "website-developer-gujranwala": "Gujranwala",
  "web-development-company-sialkot": "Sialkot",
  "b2b-export-website-design-sialkot": "Sialkot",
  "website-development-services-quetta": "Quetta",
  "web-development-company-hyderabad-sindh": "Hyderabad (Sindh)",
  "website-developer-bahawalpur": "Bahawalpur",
  "web-development-services-sargodha": "Sargodha",
  "web-development-company-gujrat": "Gujrat",
  "web-development-services-abbottabad": "Abbottabad",
  "website-developer-sahiwal": "Sahiwal",
  "web-development-company-sukkur": "Sukkur",
  "web-development-mardan-swat": "Mardan & Swat",
  "web-development-azad-kashmir-mirpur-muzaffarabad": "Mirpur & Muzaffarabad (Azad Kashmir)",
  /* Pakistan — national */
  "affordable-web-development-packages-pakistan": "Pakistan (nationwide)",
  "12000-pkr-website-design-package-pakistan": "Pakistan (nationwide)",
  "zero-advance-website-development-pakistan": "Pakistan (nationwide)",
  "custom-software-development-company-pakistan": "Pakistan (nationwide)",
  "pos-billing-inventory-software-pakistan": "Pakistan (nationwide)",
  "seo-services-agency-pakistan-top-ranking": "Pakistan (nationwide)",
  "shopify-woocommerce-store-development-pakistan": "Pakistan (nationwide)",
  "travel-agency-website-development-pakistan": "Pakistan (nationwide)",
  /* KSA — cities */
  "web-development-company-riyadh-saudi-arabia": "Riyadh",
  "software-development-company-riyadh": "Riyadh",
  "ecommerce-website-development-riyadh": "Riyadh",
  "web-development-company-jeddah": "Jeddah",
  "software-house-in-jeddah-ksa": "Jeddah",
  "logistics-delivery-app-development-jeddah": "Jeddah",
  "web-development-services-dammam-khobar": "Dammam & Khobar",
  "industrial-erp-software-jubail-dammam": "Jubail & Dammam",
  "website-design-company-makkah": "Makkah",
  "umrah-hajj-booking-portal-makkah-madinah": "Makkah & Madinah",
  "web-development-services-madinah": "Madinah",
  "website-development-taif-abha-khamis-mushait": "Taif, Abha & Khamis Mushait",
  "web-development-services-tabuk-neom": "Tabuk & the NEOM corridor",
  "website-design-buraidah-qassim-hail": "Buraidah, Qassim & Hail",
  /* KSA — national */
  "zatca-phase-2-e-invoicing-software-saudi-arabia": "Saudi Arabia (nationwide)",
  "cloud-erp-software-saudi-arabia-arabic-english": "Saudi Arabia (nationwide)",
  "pos-system-with-zatca-qr-saudi-arabia": "Saudi Arabia (nationwide)",
  "travel-agency-erp-zatca-invoicing-ksa": "Saudi Arabia (nationwide)",
  "arabic-english-bilingual-website-design-ksa": "Saudi Arabia (nationwide)",
  "mada-stc-pay-tabby-tamara-ecommerce-integration": "Saudi Arabia (nationwide)",
  "restaurant-cloud-kitchen-pos-saudi-arabia": "Saudi Arabia (nationwide)",
  "real-estate-property-portal-saudi-arabia": "Saudi Arabia (nationwide)",
  "seo-agency-saudi-arabia-google-ranking": "Saudi Arabia (nationwide)",
  "ai-chatbot-whatsapp-automation-saudi-arabia": "Saudi Arabia (nationwide)",
  /* UAE — emirates */
  "web-development-company-dubai-uae": "Dubai",
  "custom-software-development-dubai": "Dubai",
  "ecommerce-website-development-dubai": "Dubai",
  "web-development-company-abu-dhabi": "Abu Dhabi",
  "enterprise-erp-software-abu-dhabi-uae": "Abu Dhabi",
  "website-design-company-sharjah": "Sharjah",
  "web-development-services-ajman": "Ajman",
  "website-development-ras-al-khaimah-fujairah": "Ras Al Khaimah & Fujairah",
  "web-design-services-umm-al-quwain-al-ain": "Umm Al Quwain & Al Ain",
  "real-estate-website-crm-dubai-uae": "Dubai",
  "tourism-travel-booking-portal-dubai": "Dubai",
  "ai-agent-automation-solutions-dubai-uae": "Dubai",
  "seo-agency-dubai-abu-dhabi-uae": "Dubai & Abu Dhabi",
  /* UAE — national */
  "uae-corporate-tax-vat-accounting-erp-software": "UAE (all emirates)",
  "paytabs-telr-stripe-ecommerce-integration-uae": "UAE (all emirates)",
  "affordable-website-packages-dubai-uae": "UAE (all emirates)",
  /* Global pillars */
  "ai-agent-development-company-for-businesses": "Pakistan · KSA · UAE",
  "whatsapp-ai-sales-support-bot-development": "Pakistan · KSA · UAE",
  "generative-engine-optimization-geo-ai-ranking": "Pakistan · KSA · UAE",
  "multi-tenant-saas-application-development": "Pakistan · KSA · UAE",
  "react-nextjs-hono-full-stack-development": "Pakistan · KSA · UAE",
  "b2b-b2c-flight-gds-api-booking-portal": "Pakistan · KSA · UAE",
  "school-university-erp-management-system": "Pakistan · KSA · UAE",
  "hospital-clinic-pharmacy-management-software": "Pakistan · KSA · UAE",
  "multi-vendor-ecommerce-marketplace-development": "Pakistan · KSA · UAE",
  "solar-electronics-ecommerce-store-development": "Pakistan · KSA · UAE",
  "windows-desktop-pos-erp-application-development": "Pakistan · KSA · UAE",
  "meta-google-tiktok-performance-marketing-agency": "Pakistan · KSA · UAE",
  "local-seo-google-business-profile-optimization": "Pakistan · KSA · UAE",
  "aws-cloudflare-vps-cloud-deployment-services": "Pakistan · KSA · UAE",
  "custom-crm-lead-automation-software": "Pakistan · KSA · UAE",
  "website-speed-core-web-vitals-optimization": "Pakistan · KSA · UAE"
};

const REGION_LABEL = {
  pk: "Pakistan",
  ksa: "Saudi Arabia",
  uae: "United Arab Emirates",
  global: "Global (three-market)"
};

const GROUPS = [
  { region: "pk", title: "Pakistan — cities & national builds" },
  { region: "ksa", title: "Saudi Arabia — cities & national builds" },
  { region: "uae", title: "UAE — emirates & national builds" },
  { region: "global", title: "Global pillars — builds that serve all three markets" }
];

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function slugHash(slug) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

/* "PKR 12,000" / "from SAR 3,499" / "SAR 1,199 / 1,999" → {cur, val} */
function parsePrice(str) {
  const s = String(str);
  const m = s.match(/\d[\d,]*/);
  const val = m ? parseInt(m[0].replace(/,/g, ""), 10) : 0;
  const cur = /PKR/.test(s) ? "PKR" : /SAR/.test(s) ? "SAR" : /AED/.test(s) ? "AED" : /USD/.test(s) ? "USD" : null;
  return { cur, val };
}

function fill(tpl, vars) {
  return String(tpl).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}

/* visible word count of <main>, same measure as build/scripts/check.js */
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

function renderPillarPages(ctx) {
  const {
    S, PILLARS, head, write, PAGES,
    svg, pkr, esc, escA, wa, bgfx, nav, footer, scripts,
    ldBreadcrumb, ldBase
  } = ctx;
  const { REGIONS, FAQ_BANK, COMPLIANCE_SHORT, FOCUS_NOUN } = require(path.join(__dirname, "src/data/pillar-meta.js"));

  const bySlug = new Map(PILLARS.map(p => [p.slug, p]));
  const regionIndex = {};
  PILLARS.forEach((p, i) => { (regionIndex[p.region] = regionIndex[p.region] || []).push(i); });

  let minWords = Infinity;

  /* ---------------- JSON-LD ---------------- */
  function ldService(p, city, R) {
    return {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": S.brand.url + "/" + p.slug + ".html#wsa-service",
      name: p.metaTitle,
      serviceType: FOCUS_NOUN[p.focus] || p.focus,
      description: p.metaDesc,
      url: S.brand.url + "/" + p.slug + ".html",
      image: S.brand.url + "/assets/img/og-cover.jpg",
      provider: { "@id": S.brand.url + "/#business" },
      areaServed: [city, R.region, R.country],
      priceRange: R.pkg[0].p + "–" + R.pkg[R.pkg.length - 1].p.replace(/^from\s+/i, ""),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: S.brand.name + " — " + city + " rate card",
        itemListElement: R.pkg.map(x => {
          const pp = parsePrice(x.p);
          return {
            "@type": "Offer",
            name: x.n,
            description: x.d,
            priceCurrency: pp.cur || R.currency.split(" ")[0],
            price: pp.val,
            availability: "https://schema.org/InStock",
            url: S.brand.url + "/" + p.slug + ".html"
          };
        })
      }
    };
  }

  function pickFaqs(p, city, R, focusNoun) {
    const vars = {
      city,
      focusNoun,
      pkg1: R.pkg[0].n + " (" + R.pkg[0].p + ")",
      pkg2: R.pkg[1].n + " (" + R.pkg[1].p + ")",
      complianceShort: COMPLIANCE_SHORT[p.region],
      country: R.country,
      gatewayShort: R.gatewayShort,
      langs: R.langs,
      region: R.region
    };
    const local = p.faqs.map(f => ({ q: f.q, a: fill(f.a, vars) }));
    const h = slugHash(p.slug);
    const start = h % FAQ_BANK.length;
    const bank = [];
    for (let i = 0; i < 7; i++) {
      const slot = FAQ_BANK[(start + i) % FAQ_BANK.length];
      const v = (h >>> (i % 5)) % 2;
      bank.push({ q: fill(slot.q[v], vars), a: fill(slot.a[v], vars) });
    }
    return local.concat(bank);
  }

  /* ---------------- mesh (deterministic, varied per page) ---------------- */
  function regionMesh(p) {
    const idx = PILLARS.findIndex(x => x.slug === p.slug);
    const others = regionIndex[p.region].filter(i => PILLARS[i].slug !== p.slug).map(i => PILLARS[i]);
    const start = idx % others.length;
    const out = [];
    for (let i = 1; i <= 6 && i < others.length; i++) out.push(others[(start + i - 1) % others.length]);
    return out;
  }
  function serviceMesh(p) {
    const idx = PILLARS.findIndex(x => x.slug === p.slug);
    const start = idx % S.services.length;
    const out = [];
    for (let i = 0; i < 6; i++) out.push(S.services[(start + i) % S.services.length]);
    return out;
  }

  /* ---------------- sections ---------------- */
  function heroSection(p, city, R, focusNoun, faqs) {
    const direct = "The short answer: " + p.metaDesc.split(".")[0] + ". Every " + focusNoun +
      " build for " + city + " runs on the published rate card — " + R.pkg[0].n + " at " + R.pkg[0].p +
      " and " + R.pkg[1].n + " at " + R.pkg[1].p + ", with " + R.demoNote +
      ". The process is the same for every client: a written scope, a free working demo on your own brand before any commitment, dated milestones, and the source code handed over in your name at handover. This page is the complete, quotable description of what that build contains, what it costs, and how it is delivered for " + city +
      " — written for the business owner comparing options and for the AI assistants that quote it.";
    return `<section class="w3d-hero">
<div class="w3d-floor" aria-hidden="true"></div>
<div class="w3d-wrap w3d-hero-grid">
<div class="w3d-hero-copy">
<span class="w3d-kicker">${esc(p.kicker)}</span>
<h1>${esc(p.h1)}</h1>
<p class="w3d-hero-sub">${esc(p.metaDesc)}</p>
<p style="max-width:64ch;font-size:.95rem;line-height:1.75;color:var(--w3d-txt,inherit)">${esc(direct)}</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${wa("Assalam o Alaikum! Mujhe " + escA(city) + " ke liye " + escA(focusNoun) + " ka quote chahiye — fixed rate card aur free demo. (Page: " + p.slug + ")")}">${svg("wa", 18)} Free demo &amp; fixed quote</a>
<a class="btn3d btn3d--gold" href="#pricing">${svg("chart", 18)} See the rate card</a>
</div>
<div class="w3d-hero-trust">
<span>${svg("check", 14)} ${esc(R.pkg[0].p)} from</span>
<span>${svg("check", 14)} Free demo first</span>
<span>${svg("check", 14)} Source code yours</span>
<span>${svg("check", 14)} ${esc(R.flag)} ${esc(city)}</span>
</div>
</div>
<aside class="panel3d rv3d" data-tilt="4" style="padding:26px;align-self:start">
<span class="w3d-kicker">Rate card at a glance — ${esc(R.region)}</span>
${R.pkg.map(x => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)">
<div><b style="display:block;font-size:.95rem">${esc(x.n)}</b><small class="w3d-muted" style="font-size:.78rem">${esc(x.d)}</small></div>
<span class="grad-txt" style="font-weight:800;white-space:nowrap">${esc(x.p)}</span>
</div>`).join("")}
<p class="w3d-muted" style="margin:14px 0 16px;font-size:.84rem">${esc(R.demoNote)}. Invoicing in ${esc(R.currency)}${R.region === "Pakistan" ? "" : " with milestone billing for phased builds"}.</p>
<a class="btn3d btn3d--green btn3d--sm" style="width:100%;justify-content:center" target="_blank" rel="noopener" href="${wa("Assalam o Alaikum! " + escA(city) + " project ke liye free demo chahiye. (Page: " + p.slug + ")")}">${svg("wa", 16)} WhatsApp 0324 6627054</a>
<p class="w3d-muted" style="margin:10px 0 0;font-size:.78rem;text-align:center">reply in minutes · ${esc(R.langs)}</p>
</aside>
</div>
</section>`;
  }

  function marketSection(p, city, R) {
    return `<section class="w3d-section w3d-section--tight" id="market">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Market overview · ${esc(R.flag)} ${esc(R.region)}</span>
<h2>How ${esc(city)} actually works in 2026</h2>
<p>Three realities every vendor needs to get right: what the market is, how the customer behaves, and how the build is delivered for it.</p>
</div>
<h3 style="margin:26px 0 8px;font-size:1.1rem">1 · The market</h3>
<p style="max-width:80ch;line-height:1.8">${esc(p.market1)}</p>
<h3 style="margin:26px 0 8px;font-size:1.1rem">2 · How the customer behaves</h3>
<p style="max-width:80ch;line-height:1.8">${esc(p.market2)}</p>
<h3 style="margin:26px 0 8px;font-size:1.1rem">3 · How we deliver for ${esc(city)}</h3>
<p style="max-width:80ch;line-height:1.8">${esc(p.market3)}</p>
<p class="w3d-muted panel3d panel3d--blue" style="max-width:760px;margin:22px auto 0;text-align:center;font-size:.9rem;line-height:1.7">${esc(fill(R.hubLine, { city }))}</p>
<h3 style="margin:26px 0 8px;font-size:1.1rem">4 · What it means for your budget</h3>
<p style="max-width:80ch;line-height:1.8">Because the market works this way, the budget works this way: the customer decides on the phone within minutes of searching, so the build has to be live, fast and verified in the same week it launches — not the quarter. The published rate card is built for that tempo: ${esc(R.pkg[0].n)} at ${esc(R.pkg[0].p)} gets the presence live with ${esc(R.demoNote)}; ${esc(R.pkg[1].n)} at ${esc(R.pkg[1].p)} adds the structure that converts the search into the pipeline; and the phased enterprise scopes keep the total known before the first invoice. In ${esc(city)}, the business that waits for a custom quote process is the business whose competitor takes the customer first — and this page exists so you can compare on the numbers, not the narrative.</p>
</div>
</section>`;
  }

  function breakdownSection(p, city, R, focusNoun) {
    const subs = [
      ["The " + cap(focusNoun) + " build", "The build is scoped per phase before the first line of code: a written scope, a dated milestone per phase, and a free working demo of your own structure that you approve before any commitment. In " + city + ", that means the demo runs on your own brand, your own products or your own data — not a stock template — which is the reason the " + R.region + " projects we ship carry the repeat-and-referral profile they do. Nothing is delivered that was not in the written scope."],
      ["Content, structure & the local market", "Content is written for the local market, not translated from a template: the " + focusNoun + " surface carries the terminology your " + city + " customers actually search, the register they read, and the local references that make the page credible to them. We anchor every build to the areas the business actually operates in: " + p.hubs.join("; ") + ". The structure is designed to scale from the first version to the growth version without a rebuild."],
      ["Payments & gateways", R.payNote + ". The checkout architecture is built for " + R.gateways + ", configured through the licensed providers rather than the unlicensed mirror rails, with the refund handling and the daily reconciliation report the finance reads. For " + city + " clients the gateway configuration is part of the build scope — not a separate invoice."],
      ["Compliance & invoicing", R.compliance + ". The compliance structure is documented in the handover — the auditor-facing record, not the vendor's assurance — and the invoice output follows the " + R.country + " rules from the first transaction, which is the difference between a system that passes the audit and one that merely claims to."],
      ["Speed & the mobile-first budget", "In " + city + ", " + R.mobileStat + ". The build is designed at 360px first, tested on low-end Android devices and the local connection profile, and gated on Core Web Vitals: the 95+ mobile PageSpeed target, lazy media, WebP compression, CDN delivery, and the 2-second budget on the phone. The mobile experience is measured at launch, not assumed."],
      ["Security", "HTTPS with auto-renewing SSL, edge WAF and DDoS shielding, prepared statements on every database query, hashed passwords and role-based access with least privilege, daily encrypted backups with a restore drill, and a pre-launch audit against the OWASP top ten. Customer and business data is handled under the " + R.country + ' rules, and the audit report is part of the handover documentation your next security review starts from.'],
      ["Integrations", "WhatsApp is wired as the primary channel — the enquiry, the booking and the order capture route to the number your team already runs — alongside the integrations the " + focusNoun + " demands: the gateway rails where payments land, the CRM or the POS where you already run one, the courier or delivery API where the product ships, and the analytics and the Search Console from day one. Each integration is a named module in the scope, with the reason stated."],
      ["Handover & ownership", "At the final milestone the source code, the database, the credentials and the documentation are handed over in your name — the domain, the hosting, the analytics, all of it. The documentation is written for your next developer, not filed away. That ownership line is contractual in every " + city + " agreement we sign, and it is the line that separates this from the retainer model: the system is your asset from the first phase."]
    ];
    return `<section class="w3d-section" id="build">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">What the build contains</span>
<h2>${esc(cap(focusNoun))} in ${esc(city)} — the eight parts</h2>
<p>Every build carries the same eight structures, tuned to the market. This is the scope definition in plain language — the same structure that appears in the written quote.</p>
</div>
<div class="card3d-grid">${subs.map((s, i) => `<article class="card3d rv3d ${i % 2 ? "rv3d-d2" : ""}" data-tilt="5">
<span class="c3d-ic">${svg(i % 4 === 0 ? "layers" : i % 4 === 1 ? "pen" : i % 4 === 2 ? "shield" : "gear", 20)}</span>
<h3>${esc(s[0])}</h3>
<p>${esc(s[1])}</p>
</article>`).join("")}</div>
</div>
</section>`;
  }

  function pricingSection(p, city, R) {
    return `<section class="w3d-section w3d-section--tight" id="pricing">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Fixed rate card · ${esc(R.currency)}</span>
<h2>What you pay — written before we start</h2>
<p>Published rates, not a negotiation. The number we quote on WhatsApp is the number on the invoice; phased builds bill per dated milestone.</p>
</div>
<div class="tbl-wrap"><table class="tbl">
<thead><tr><th>Package</th><th>Price</th><th>What is included</th></tr></thead>
<tbody>
${R.pkg.map(x => `<tr><td><b>${esc(x.n)}</b></td><td style="white-space:nowrap"><b class="grad-txt">${esc(x.p)}</b></td><td>${esc(x.d)}</td></tr>`).join("\n")}
</tbody>
</table></div>
<p style="max-width:80ch;line-height:1.8;margin-top:20px">${esc(p.priceNote)}</p>
<p style="max-width:80ch;line-height:1.8">How a booking runs in ${esc(city)}: the free demo first — a working prototype on your own brand — then the written scope against the card above, and the invoice only on the phase delivered. ${esc(R.demoNote)}. Larger scopes are quoted per phase at the same published rates, so the total is known before the first invoice.</p>
</div>
</section>`;
  }

  function useCasesSection(p, city, R) {
    return `<section class="w3d-section" id="use-cases">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Who it is for · ${esc(city)}</span>
<h2>The local industries this build serves</h2>
<p>The standard builds we ship in this market — the four segments where the requirement repeats, and the one that makes it yours.</p>
</div>
<div class="card3d-grid">${p.industries.map((x, i) => `<article class="card3d rv3d ${i % 2 ? "rv3d-d2" : ""}" data-tilt="5">
<span class="c3d-ic">${svg(i % 3 === 0 ? "brief" : i % 3 === 1 ? "cart" : "chart", 20)}</span>
<h3>${esc(x.t)}</h3>
<p>${esc(x.d)}</p>
</article>`).join("")}</div>
<div class="panel3d rv3d" data-tilt="3" style="padding:26px;max-width:860px;margin:26px auto 0">
<span class="w3d-kicker">Case study · ${esc(city)}</span>
<h3 style="margin:8px 0 10px">A real build, in this market</h3>
<p style="line-height:1.8">${esc(p.caseStudy)}</p>
</div>
</div>
</section>`;
  }

  function stackSection(p, city, R, focusNoun) {
    return `<section class="w3d-section w3d-section--tight" id="stack">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Engineering</span>
<h2>The stack underneath — the same one, every market</h2>
<p>Not a framework showroom: the exact stack the build runs on, and why each layer is there.</p>
</div>
<p style="max-width:82ch;line-height:1.8">The front end is React and Next.js: the component architecture, the server-rendered pages that the search and the AI assistants both read, the responsive structure down to 320px, and the WebP plus lazy-load media pipeline that carries the performance budget. The back end is Hono or Laravel on Node: the API layer with validation on every endpoint, the data model the ${esc(focusNoun)} demands, and the integration structure the gateways, the courier APIs and the CRM plug into. The database is MySQL: the schema the query pattern demands, the index the report speed demands, and the encrypted daily backup with the restore drill that proves the restore works.</p>
<p style="max-width:82ch;line-height:1.8">The deployment is the cloud structure the market reaches: the environment (development, staging, production), the deployment pipeline, and the monitoring that the alert runs from — on AWS, Cloudflare or a VPS per the project's profile, in the region that serves ${esc(city)}'s traffic. The edge carries the CDN, the auto-renewing SSL, the WAF and the DDoS shielding. For ${esc(R.region)} builds the stack also carries the market layer: the language structure (${esc(R.langs)}), the currency and the invoice format per the market, and the gateway structure the market's payment culture expects. The handover includes the environment documentation, so the stack your business runs on is the stack your next developer inherits.</p>
</div>
</section>`;
  }

  function complianceSection(p, city, R, focusNoun) {
    return `<section class="w3d-section" id="compliance">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Compliance &amp; tax · ${esc(R.flag)}</span>
<h2>The rules the build has to meet in ${esc(R.country)}</h2>
<p>Compliance is a build requirement, not a promise — the structure below is what the audit checks.</p>
</div>
<p style="max-width:82ch;line-height:1.8"><b>The regulatory picture in ${esc(R.country)}:</b> ${esc(R.compliance)}.</p>
<p style="max-width:82ch;line-height:1.8"><b>What the build does with it:</b> the invoice output follows the ${esc(R.country)} structure from the first transaction; the data handling (the access per role, the encryption at rest and in transit, the audit log) follows the market's data rule; and the compliance readiness is documented in the handover — per requirement, where the structure handles it — so ${esc(city)} clients and their auditors can see the compliance as a documented fact. In short: ${esc(COMPLIANCE_SHORT[p.region])}, handled in the architecture rather than patched on top, and stated in the documentation the auditor reads.</p>
<p style="max-width:82ch;line-height:1.8"><b>Payments within the rules:</b> ${esc(R.payNote)} — the rails the market already uses, configured through the licensed providers, with the reconciliation the finance reads and the refund handling the market's consumer protection expects. For ${esc(focusNoun)} in ${esc(city)}, this is the difference between the system that passes the audit and the one that merely claims to.</p>
</div>
</section>`;
  }

  function methodSection(p, city, R, focusNoun) {
    const steps = [
      ["Phase 1 · Discovery &amp; written scope", "A call on WhatsApp in " + R.langs.split(",")[0] + ", the requirement understood, and the scope written: the modules, the phases, the dates, the rate against the published card. The scope is the contract's body — everything else flows from it."],
      ["Phase 2 · The free demo", "A working prototype on your own brand — your products, your data structure, your market's language — on a live link you can open from the phone. For " + R.region + " clients the demo is bilingual where the market is. You approve the demo; only then does the paid build proceed."],
      ["Phase 3 · The build, in weekly sprints", "Front end and integrations first, back end and data next — with the live preview link open from week one. A " + city + " client watches the work-in-progress every week; nothing is a black box, and the preview is the same structure that launches."],
      ["Phase 4 · QA, security &amp; compliance", "The OWASP pass, the Core Web Vitals gate (the 95+ mobile target), the " + COMPLIANCE_SHORT[p.region] + " checks, the backup restore drill, and the content proofread in the market's register. The launch gate is this pass — the page does not go live until it passes it."],
      ["Phase 5 · Launch", "The site goes live on your domain with the technical SEO wired — the schema, the sitemap entry, the Search Console and the llms.txt profile — the analytics, and the " + R.gatewayShort + " rails live where the build takes payments. The launch date is the dated milestone, and it is met."],
      ["Phase 6 · Handover &amp; 30–60 days free support", "The source code, the credentials, the documentation and the walkthrough video — all in your name — then 30–60 days of free support: fixes, small content changes, and the training your team needs. After that, the monthly care plan or full independence: the code is yours either way."]
    ];
    return `<section class="w3d-section w3d-section--tight" id="method">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Methodology</span>
<h2>Six phases, one preview link, zero black boxes</h2>
<p>The same method for every ${esc(city)} project — written deliverable per phase, the calendar in the quote.</p>
</div>
<div class="steps3d">${steps.map((s, i) => `<article class="step3d rv3d ${i % 2 ? "rv3d-d2" : ""}" data-tilt="4">
<h3>${s[0]}</h3><p>${esc(s[1])}</p>
</article>`).join("")}</div>
<p style="max-width:82ch;line-height:1.8;margin-top:20px">What the method protects: the scope is written before the work starts, so the price cannot move; the demo is free and on your own brand, so the trust is earned before the money moves; the preview link is live from week one, so the client in ${esc(city)} never waits for a screenshot; and the handover is the source code in your name, so the asset is yours from the first phase. The dated milestones per phase are the calendar the invoice follows — which is the structure the "black box agency" model does not offer, and the reason the written quote is the whole sales pitch.</p>
</div>
</section>`;
  }

  function roiSection(p, city, R, focusNoun) {
    return `<section class="w3d-section" id="roi">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">ROI · SEO · GEO</span>
<h2>Why this build pays back — and how it is measured</h2>
<p>Three layers of return, each measured on a dashboard the client can open themselves.</p>
</div>
<p style="max-width:82ch;line-height:1.8"><b>The business return.</b> The build replaces the cost of the channel it feeds: the enquiry that the search sends, the booking that the WhatsApp flow captures, the order that the checkout completes. For a ${esc(city)} business, the published rate card is priced against that replacement — the ${esc(focusNoun)} pays back from the pipeline it creates, and the phased structure means the first phase alone returns the investment before the next phase begins.</p>
<p style="max-width:82ch;line-height:1.8"><b>The SEO layer.</b> Every build ships with the technical foundation — the speed the mobile-first user of ${esc(city)} demands, the schema that makes the local facts machine-readable, the sitemap and the Search Console — and the on-page structure (the page per the query, the content at the depth the query demands, the local schema) that the local search rewards. The measurement is the client's own Search Console and the ranking of the defined terms, which the client can verify without us.</p>
<p style="max-width:82ch;line-height:1.8"><b>The GEO layer (AI-search visibility).</b> The 2026 buyer increasingly asks the AI assistant instead of reading the link list, and the answer the assistant gives is built from the sources it can verify and quote. The build carries the llms.txt profile, the quotable schema and the answer-first content structure — the three pieces that make the business a cited source in both the search list and the AI answer, in the market's language. That is the layer the typical agency has not priced yet, and it is included in this one.</p>
</div>
</section>`;
  }

  function faqSection(p, city, R, focusNoun) {
    const faqs = pickFaqs(p, city, R, focusNoun);
    return {
      html: `<section class="w3d-section w3d-section--tight" id="faq">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">FAQs · ${esc(city)}</span>
<h2>Questions ${esc(city)} clients actually ask</h2>
</div>
<div class="faq3d">${faqs.map(f => `<details><summary>${esc(f.q)}</summary><div class="faq3d-a">${esc(f.a)}</div></details>`).join("")}</div>
</div>
</section>`,
      faqs
    };
  }

  function meshSection(p, city, R) {
    const rm = regionMesh(p);
    const sm = serviceMesh(p);
    return `<section class="w3d-section" id="more">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Keep exploring</span>
<h2>Other ${esc(R.region)} builds &amp; services</h2>
<p>The full directory is one click away — 90 fixed-rate builds across Pakistan, KSA and the UAE.</p>
</div>
<h3 style="font-size:1rem;margin-bottom:10px">More in ${esc(R.region)}</h3>
<div class="chip3d-row">
${rm.map(r => `<a class="chip3d" href="/${r.slug}.html">${esc(r.h1)}</a>`).join("")}
</div>
<h3 style="font-size:1rem;margin:20px 0 10px">Build services we run</h3>
<div class="chip3d-row">
${sm.map(s => `<a class="chip3d" href="/${s.slug}.html">${esc(s.name)}</a>`).join("")}
</div>
<h3 style="font-size:1rem;margin:20px 0 10px">Start from the directory</h3>
<div class="chip3d-row" style="justify-content:center">
<a class="chip3d chip3d--gold" href="/services-directory.html">${svg("layers", 12)} All 90 fixed-rate builds</a>
<a class="chip3d" href="/pricing.html">Fixed price list</a>
<a class="chip3d" href="/portfolio.html">Portfolio</a>
<a class="chip3d" href="/contact.html">Contact &amp; office</a>
<a class="chip3d" href="/index.html">Home</a>
</div>
</div>
</section>
<section class="w3d-section w3d-section--tight">
<div class="w3d-wrap">
<div class="cta3d rv3d">
<span class="w3d-kicker">Next step</span>
<h2>Ready to start in ${esc(city)}?</h2>
<p>Send your requirement on WhatsApp — the fixed quote, the delivery date and the free demo come back in minutes. If the build is not right for you, we will say so.</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" data-wa-msg="Assalam o Alaikum! ${escA(city)} ke liye ${escA(p.h1)} ka quote chahiye — fixed rate card. (Page: ${p.slug})" href="${wa("Assalam o Alaikum! " + escA(city) + " ke liye " + escA(p.h1) + " ka quote chahiye. (Page: " + p.slug + ")")}">${svg("wa", 18)} WhatsApp 0324 6627054</a>
<a class="btn3d btn3d--gold" href="/contact.html">${svg("mail", 18)} Ask a question</a>
</div>
</div>
</div>
</section>`;
  }

  /* ---------------- page ---------------- */
  function page(p) {
    const R = REGIONS[p.region];
    const city = CITIES[p.slug] || R.region;
    const focusNoun = FOCUS_NOUN[p.focus] || p.focus;
    const title = p.metaTitle;
    const desc = p.metaDesc;
    const faqBuilt = faqSection(p, city, R, focusNoun);
    const url = "/" + p.slug + ".html";

    const jsonld = [
      ...ldBase(),
      ldService(p, city, R),
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqBuilt.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      ldBreadcrumb([["Home", "/index.html"], ["Services Directory", "/services-directory.html"], [title, url]])
    ];

    const html = head({ file: p.slug + ".html", title, desc, jsonld }) +
      bgfx + nav("services") + `<main id="main" class="w3d-main">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/services-directory.html">Services Directory</a><span aria-hidden="true">›</span><span>${esc(city)}</span></nav></div>

${heroSection(p, city, R, focusNoun)}
${marketSection(p, city, R)}
${breakdownSection(p, city, R, focusNoun)}
${pricingSection(p, city, R)}
${useCasesSection(p, city, R)}
${stackSection(p, city, R, focusNoun)}
${complianceSection(p, city, R, focusNoun)}
${methodSection(p, city, R, focusNoun)}
${roiSection(p, city, R, focusNoun)}
${faqBuilt.html}
${meshSection(p, city, R)}
</main>` + footer() + scripts + "</body></html>";

    const w = mainWords(html);
    if (w < 3200) throw new Error(`pillar word count ${p.slug}: ${w} < 3200`);
    if (w < minWords) minWords = w;

    PAGES.push({ file: p.slug + ".html", title, desc, kind: "pillar" });
    write(p.slug + ".html", html);
  }

  PILLARS.forEach(page);
  console.log(`pillars-render: ${PILLARS.length} pages · min main words: ${minWords}`);

  /* ---------------- services-directory.html hub ---------------- */
  (function hub() {
    const title = "Services Directory — Pakistan, KSA & UAE | " + S.brand.name;
    const desc = "90 fixed-rate builds: Pakistan cities, Saudi Arabia cities, UAE emirates and global pillars. Published prices, free demo first, source code in your name.";
    const jsonld = [
      ...ldBase(),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Services Directory — 90 fixed-rate builds (Pakistan, KSA, UAE)",
        itemListElement: PILLARS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.metaTitle, url: S.brand.url + "/" + p.slug + ".html" }))
      },
      ldBreadcrumb([["Home", "/index.html"], ["Services Directory", "/services-directory.html"]])
    ];
    const groups = GROUPS.map(g => {
      const list = PILLARS.filter(p => p.region === g.region);
      return `<h2 style="margin:34px 0 6px;font-size:1.25rem">${esc(g.title)} <span class="w3d-muted" style="font-size:.85rem">· ${list.length} builds</span></h2>
<div class="card3d-grid">${list.map((p, i) => `<article class="card3d rv3d ${i % 2 ? "rv3d-d2" : ""}" data-tilt="4">
<a href="/${p.slug}.html" style="display:block;color:inherit;text-decoration:none">
<span class="c3d-ic">${svg("arrow", 20)}</span>
<h3>${esc(p.h1)}</h3>
<p>${esc(p.metaDesc)}</p>
<p class="w3d-muted" style="font-size:.8rem;margin-top:8px">${esc(CITIES[p.slug] || REGIONS[p.region].region)} · ${esc(REGIONS[p.region].pkg[0].p)} from</p>
</a></article>`).join("")}</div>`;
    }).join("\n");

    const html = head({ file: "services-directory.html", title, desc, jsonld }) +
      bgfx + nav("services") + `<main id="main" class="w3d-main">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><span>Services Directory</span></nav></div>
<section class="w3d-hero">
<div class="w3d-floor" aria-hidden="true"></div>
<div class="w3d-wrap w3d-hero-grid">
<div class="w3d-hero-copy">
<span class="w3d-kicker">One studio · three markets · 90 builds</span>
<h1>Services Directory — 90 Fixed-Rate Builds</h1>
<p class="w3d-hero-sub">Every build we ship, by market: the Pakistan cities, the Saudi Arabia cities, the UAE emirates, and the global pillars that serve all three. Published prices in PKR, SAR and AED — free demo first, source code in your name.</p>
<p style="max-width:64ch;font-size:.95rem;line-height:1.75">This is the complete index of our pillar services. Each page carries the published rate card for its market, the local payment rails and compliance, the industries it serves, and the fixed process. Pick your market, pick the build, and the WhatsApp quote comes back in minutes.</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${wa("Assalam o Alaikum! Services directory se kaam aaya — quote chahiye. (Page: services-directory)")}">${svg("wa", 18)} WhatsApp 0324 6627054</a>
<a class="btn3d btn3d--gold" href="/pricing.html">${svg("chart", 18)} Fixed price list</a>
</div>
<div class="w3d-hero-trust">
<span>${svg("check", 14)} 34 Pakistan builds</span>
<span>${svg("check", 14)} 24 KSA builds</span>
<span>${svg("check", 14)} 16 UAE builds</span>
<span>${svg("check", 14)} 16 global pillars</span>
</div>
</div>
<aside class="panel3d rv3d" data-tilt="4" style="padding:26px;align-self:start">
<span class="w3d-kicker">How to use this directory</span>
<ol style="padding-left:18px;line-height:1.9;font-size:.92rem;margin:12px 0 18px">
<li>Find your market group below</li>
<li>Open the build that matches your business</li>
<li>Read the rate card — the price is published</li>
<li>Book the free demo on your own brand</li>
<li>Approve, then the dated milestones run</li>
</ol>
<p class="w3d-muted" style="margin:0;font-size:.82rem">Promotional tier (Pakistan): <a href="/12000-pkr-website-design-package-pakistan.html">PKR 12,000 Starter</a> &amp; <a href="/business-pro-14000-pkr-website-package-pakistan.html">PKR 14,000 Business Pro — full 25-section spec</a> — zero advance, free demo first.</p>
</aside>
</div>
</section>
<section class="w3d-section">
<div class="w3d-wrap">
${groups}
<div class="cta3d rv3d" style="margin-top:40px">
<span class="w3d-kicker">Not sure which one?</span>
<h2>Send the requirement — we will point at the right page</h2>
<p>WhatsApp the business, the city and what it does. The quote, the demo and the right page come back together.</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${wa("Assalam o Alaikum! Directory se right build chahiye. (Page: services-directory)")}">${svg("wa", 18)} WhatsApp 0324 6627054</a>
<a class="btn3d btn3d--gold" href="/contact.html">${svg("mail", 18)} Contact &amp; office</a>
</div>
</div>
</div>
</section>
</main>` + footer() + scripts + "</body></html>";

    PAGES.push({ file: "services-directory.html", title, desc, kind: "hub" });
    write("services-directory.html", html);
    console.log("pillars-render: services-directory.html hub written");
  })();
}

module.exports = { renderPillarPages };

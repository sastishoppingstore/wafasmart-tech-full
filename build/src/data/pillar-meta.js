// ============================================================
// WAFA SMART TECH — 90-page pillar cluster · REGION metadata
// Region facts used by build/pillars-render.js so every page
// carries authentic local payment rails, compliance and currency.
// ============================================================
"use strict";

const money = (cur, n) => cur + " " + n.toLocaleString("en-US");

const REGIONS = {
  pk: {
    region: "Pakistan",
    country: "Pakistan",
    flag: "🇵🇰",
    currency: "PKR",
    money: n => money("PKR", n),
    gateways: "JazzCash, Easypaisa, Raast, bank transfer, NICOP cards and cash-on-delivery via TCS, Leopards and Call Courier",
    gatewayShort: "JazzCash / Easypaisa / Raast / COD",
    compliance: "FBR registration (NTN and sales-tax where applicable), SRB software-house recognition for export billing, PRA-regulated payment rails, and COD courier APIs (TCS / Leopards) for every store we ship",
    demoNote: "zero-advance booking on the promotional 12,000 and 14,000 packages — free demo first",
    pkg: [
      { n: "Starter Website", p: "PKR 12,000", d: "5-page business website · free shared hosting year 1 · zero-advance booking" },
      { n: "Business Pro Website", p: "PKR 14,000", d: "Full website · FREE domain 1 year · WhatsApp ordering · on-page SEO + schema" },
      { n: "Website + Management", p: "PKR 20,000", d: "Site + role-based admin panel, orders, records, reports" },
      { n: "AI Agent / Voice", p: "PKR 25,000", d: "24/7 WhatsApp + call AI agent with lead handover" }
    ],
    pkgLine: "Pakistan packages start at a promotional PKR 12,000 (Starter, free shared hosting) and PKR 14,000 (Business Pro, free domain + hosting) — booked with zero advance after the free demo. Management systems and portals are PKR 20,000, AI agents PKR 25,000.",
    mobileStat: "more than 80% of Pakistani business traffic now starts on a mobile phone, usually on 4G or a low-end Android device",
    channels: "WhatsApp, Facebook and Google are the three channels Pakistani buyers actually use — a business that is invisible on all three is invisible full stop",
    payNote: "Payments run through JazzCash, Easypaisa, Raast, bank transfer or COD — the rails your customers already trust",
    hubLine: "Our Lahore studio (Lahore-Sharqpur Road) serves clients in {city} remotely with WhatsApp-first updates, and visits on request",
    langs: "English, Urdu and Roman Urdu"
  },
  ksa: {
    region: "Saudi Arabia",
    country: "Saudi Arabia",
    flag: "🇸🇦",
    currency: "SAR",
    money: n => money("SAR", n),
    gateways: "Mada (every Saudi bank card), STC Pay, Tabby and Tamara buy-now-pay-later, Apple Pay, and SADAD for B2B invoices",
    gatewayShort: "Mada / STC Pay / Tabby / Tamara",
    compliance: "ZATCA Phase-1 and Phase-2 e-invoicing (tamper-evident, QR-coded invoices with portal submission), 15% VAT, SDAIA data-handling guidance, Arabic-first UI with full RTL, and Mada/STC Pay/Tabby/Tamara payment compliance",
    demoNote: "free demo first — a working bilingual prototype before contract signature",
    pkg: [
      { n: "KSA Starter Web", p: "SAR 1,199", d: "5-page Arabic/English business site · hosting year 1 · ZATCA-ready invoice page" },
      { n: "KSA Business Pro", p: "SAR 1,999", d: "Full bilingual RTL site · Mada/STC Pay checkout · on-page + Arabic SEO" },
      { n: "ZATCA POS / e-Invoicing", p: "from SAR 3,499", d: "POS with ZATCA Phase-2 QR, VAT invoices, NCR handling" },
      { n: "Enterprise / Custom", p: "from SAR 9,999", d: "ERP, portals, AI agents — scoped per phase, milestone invoicing" }
    ],
    pkgLine: "KSA packages start at SAR 1,199 (Starter, Arabic/English, hosting year 1) and SAR 1,999 (Business Pro with Mada/STC Pay checkout); ZATCA-compliant POS and e-invoicing from SAR 3,499; enterprise and ERP projects from SAR 9,999 with milestone invoicing.",
    mobileStat: "Saudi consumers are among the world's most mobile-first: national digital-transformation targets, the Absher and Tawakkalna ecosystems and a mobile payment culture where Mada works everywhere",
    channels: "Google, WhatsApp and Instagram are where Saudi customers discover and verify businesses — an English/Arabic web presence is no longer optional, it is the proof of legitimacy",
    payNote: "Payments run on Mada, STC Pay, Tabby and Tamara — the rails Saudi customers already use by default",
    hubLine: "We deliver for {city} from our Lahore studio with Saudi working hours overlap (Riyadh/Lahore is 4 hours apart), remote onboarding in Arabic and English, and on-site visits during our KSA travel windows",
    langs: "Arabic (primary, RTL), English"
  },
  uae: {
    region: "United Arab Emirates",
    country: "United Arab Emirates",
    flag: "🇦🇪",
    currency: "AED",
    money: n => money("AED", n),
    gateways: "PayTabs, Telr, Network International and Stripe, plus Apple Pay and Tabby UAE for buy-now-pay-later",
    gatewayShort: "PayTabs / Telr / Stripe / Tabby",
    compliance: "5% VAT compliant invoicing (FTA), 9% Corporate Tax record-keeping from the 2023/24 financial year, DED or free-zone licence alignment, UAE Data Protection Law (PDPL) for customer data, and Arabic/English bilingual readiness",
    demoNote: "free demo first — a working prototype before any commitment",
    pkg: [
      { n: "UAE Starter Web", p: "AED 1,999", d: "5-page business site (English/Arabic) · hosting year 1" },
      { n: "UAE Business Pro", p: "AED 3,499", d: "Full bilingual site · PayTabs/Telr checkout · SEO + GBP setup" },
      { n: "Enterprise / Multi-currency", p: "from AED 9,999", d: "CRM, ERP, portals, AI agents — scoped per phase" },
      { n: "AI Agent / Automation", p: "from AED 4,500", d: "WhatsApp + web AI agent, lead qualification, CRM handoff" }
    ],
    pkgLine: "UAE packages start at AED 1,999 (Starter, English/Arabic, hosting year 1) and AED 3,499 (Business Pro with PayTabs/Telr checkout); enterprise, multi-currency and AI projects from AED 9,999 with phased delivery.",
    mobileStat: "the UAE runs on its phone: near-universal 5G, a cash-light payment culture and a population that compares, reviews and books almost entirely from mobile",
    channels: "Google, Instagram and WhatsApp are the discovery stack for Dubai, Sharjah and the northern emirates — search visibility plus a same-day WhatsApp response is the local winning formula",
    payNote: "Payments run on PayTabs, Telr, Network International and Stripe with Tabby UAE BNPL where the customer base is retail — the gateway mix your bank will already understand",
    hubLine: "We deliver for {city} from our Lahore studio with Gulf working-hours overlap, remote onboarding in English and Arabic, and on-site visits during our UAE travel windows",
    langs: "English (primary), Arabic"
  },
  global: {
    region: "Pakistan · KSA · UAE",
    country: "Pakistan, Saudi Arabia and the UAE (remote-first)",
    flag: "🌐",
    currency: "PKR / SAR / AED / USD",
    money: n => money("USD", n) + " equivalent",
    gateways: "region-specific: JazzCash/Easypaisa/Raast in Pakistan, Mada/STC Pay/Tabby/Tamara in KSA, PayTabs/Telr/Stripe in the UAE, plus Stripe for USD billing",
    gatewayShort: "JazzCash · Mada · PayTabs · Stripe",
    compliance: "FBR in Pakistan, ZATCA Phase-2 + 15% VAT in Saudi Arabia, 5% VAT + 9% Corporate Tax in the UAE — we ship the correct invoice, QR and data rules per market instead of one global template",
    demoNote: "free demo first — working prototype before contract, in every market we serve",
    pkg: [
      { n: "Pakistan Starter", p: "PKR 12,000", d: "Starter website · free shared hosting year 1" },
      { n: "Pakistan Business Pro", p: "PKR 14,000", d: "Full site · free domain 1yr · SEO + WhatsApp ordering" },
      { n: "KSA Starter / Pro", p: "SAR 1,199 / 1,999", d: "Bilingual RTL site · Mada + STC Pay · ZATCA-ready" },
      { n: "UAE Starter / Pro", p: "AED 1,999 / 3,499", d: "Bilingual site · PayTabs/Telr · VAT-ready invoicing" },
      { n: "Enterprise (multi-market)", p: "from USD 1,200", d: "ERP, SaaS, AI agents, marketplaces — phased, milestone-billed" }
    ],
    pkgLine: "One vendor, three market price cards: PKR 12,000 / 14,000 in Pakistan, SAR 1,199 / 1,999 in KSA, AED 1,999 / 3,499 in the UAE, and USD-billed enterprise from USD 1,200 — same stack, correct local compliance in each.",
    mobileStat: "across Pakistan, KSA and the UAE the traffic story is identical: mobile-first, WhatsApp-heavy, and impatient with slow pages",
    channels: "the discovery stack that matters in all three markets is Google + WhatsApp + social proof (reviews, ratings, recent posts)",
    payNote: "we integrate the gateway set your market actually uses — JazzCash/Easypaisa in Pakistan, Mada/Tabby/Tamara in KSA, PayTabs/Telr/Stripe in the UAE",
    hubLine: "One Lahore studio, three working-time zones, one codebase — clients in {city} work with the same senior team on WhatsApp, with on-site visits scheduled per market",
    langs: "English, Urdu, Arabic (RTL)"
  }
};

/* ---------------- shared FAQ bank (10 slots × 2 variants) ----------------
   The renderer fills {vars} per page. Each entry also carries 3 hand-written
   local FAQs, so at most 7 of 10 FAQs per page come from this bank.        */
const FAQ_BANK = [
  {
    slot: "cost",
    q: [
      "How much does {focusNoun} cost in {city}?",
      "What is the price range for {focusNoun} in {city} in 2026?"
    ],
    a: [
      "It depends on scope, but our published starting point is {pkg1} for a standard build, with {pkg2} covering the professional tier. You get a written fixed quote within one WhatsApp message — the number we quote is the number you pay, and the free demo shows the exact scope before any commitment.",
      "Our transparent starting rate is {pkg1} for a standard project; larger scopes are quoted per phase so you never face a 300,000 mystery estimate. The quote is written, dated, and tied to the demo you approve — that is how {city} clients compare us with local agencies."
    ]
  },
  {
    slot: "timeline",
    q: [
      "How long does a {focusNoun} project take to deliver?",
      "What is a realistic timeline for this build?"
    ],
    a: [
      "A standard {focusNoun} build runs 2–4 weeks from approved demo to launch: week one for front-end and integrations, week two for back-end and data, week three for QA, security checks and {complianceShort}, week four for launch, analytics and handover. Larger portal or ERP scopes are phased with a date on every phase.",
      "Most projects we ship for {city} clients finish in 2–4 weeks because the design system and integrations are already built. Complex ERP or marketplace scopes are split into dated phases, and the delivery calendar is written into the quote — not promised verbally."
    ]
  },
  {
    slot: "demo",
    q: [
      "Do I get to see a demo before I commit to paying?",
      "How does your free demo process work?"
    ],
    a: [
      "Yes — that is our core rule. We build working demo designs of your actual project before the final build, and on our promotional packages the booking itself carries zero advance: you approve the demo, then we finish it. For KSA and UAE clients the demo is bilingual (Arabic/English) where relevant.",
      "Yes. You get a free demo first: a working prototype using your brand, your products or your data structure — not a stock template screenshot. You pick the direction you like, and only then does the paid build proceed. That is why repeat and referral clients dominate our {city} work."
    ]
  },
  {
    slot: "payment",
    q: [
      "What are the payment terms and accepted methods?",
      "How do payments work, especially for clients outside Pakistan?"
    ],
    a: [
      "In Pakistan: {gatewayShort}. For KSA and UAE clients we invoice in SAR or AED with milestone billing — a standard pattern for our {city} projects is deposit-free demo, then milestone payments per phase. Bank transfer, Wise and Payoneer all work for international clients.",
      "Promotional packages can be booked with zero advance after the free demo; standard rates run 50% to start and 50% at delivery, or milestone billing for phased projects. Accepted rails: {gatewayShort} locally, plus international bank transfer and Wise/Payoneer for {country} and Gulf clients."
    ]
  },
  {
    slot: "maintenance",
    q: [
      "Do you provide maintenance and support after launch?",
      "What happens after the website or system goes live?"
    ],
    a: [
      "Every build includes 30–60 days of free support: fixes, small content changes, and a handover video so your own team can edit. After that, most clients take our monthly care plan — updates, backups, monitoring and small feature asks — or go fully independent, because the source code is yours.",
      "Yes. Post-launch we run 30–60 days of free support plus an optional monthly care plan: hosting monitoring, security updates, backups, analytics reviews and small improvements. The handover includes credentials, documentation and a walkthrough, so you are never locked into us."
    ]
  },
  {
    slot: "source",
    q: [
      "Will I own the source code and all credentials?",
      "Is there any lock-in after the project?"
    ],
    a: [
      "100% ownership. Source code, admin panels, hosting, domain and analytics accounts are handed over in your name, with a written handover list and a walkthrough video. If you ever switch teams, everything transfers — that is a contractual line in every {city} agreement we sign.",
      "Yes, fully. The source code is written to be portable: clean structure, documented environments, no proprietary locks. Domain, hosting, database and analytics all end up under your ownership at handover, and we leave behind documentation your next developer can actually read."
    ]
  },
  {
    slot: "mobile",
    q: [
      "Will it work properly on mobile phones and slow connections?",
      "How much mobile traffic can the build handle?"
    ],
    a: [
      "Mobile-first is the default, not an option: we design at 360px first, test on low-end Android devices and 4G-class connections, and target 95+ on Google's mobile PageSpeed. In {city} the majority of your traffic will be phone-based, so that is where we spend the performance budget.",
      "Yes — every build is responsive down to 320px and tuned for the network reality of {city}: compressed WebP images, lazy loading, minimal JavaScript on first paint, and CDN delivery. We gate launches on Core Web Vitals, so the mobile experience is measured, not assumed."
    ]
  },
  {
    slot: "security",
    q: [
      "How is my business data and customer data protected?",
      "What security measures are included?"
    ],
    a: [
      "HTTPS everywhere with auto-renewing SSL, WAF and DDoS protection at the edge, prepared statements for every database query, hashed passwords and role-based access, automatic daily backups with restore drills, and a security checklist before launch. Customer data follows {complianceShort} rules in the market it lives in.",
      "Security is part of the build, not an add-on: edge WAF + DDoS shielding, least-privilege roles, input validation on every endpoint, encrypted backups, and a pre-launch audit against the OWASP top ten. For KSA and UAE clients we also apply {complianceShort} to data handling and invoicing."
    ]
  },
  {
    slot: "languages",
    q: [
      "Do you support Arabic, Urdu and English on the same website?",
      "Can the site or system be bilingual with proper RTL?"
    ],
    a: [
      "Yes. We ship true multilingual builds — separate content pipelines for English, Urdu and Arabic with correct RTL layout for Arabic, not a mirrored mirror. Currency, phone formats and date formats follow the market. For {city} clients this usually means English + Arabic (KSA/UAE) or English + Urdu (Pakistan) on one codebase.",
      "Yes — full i18n architecture: per-language routes, RTL layouts that are designed (not flipped), translation-ready UI strings, and per-market number and date formats. A single codebase serves {langs} without performance penalties, which is exactly what our {city} clients ask for."
    ]
  },
  {
    slot: "process",
    q: [
      "What is the step-by-step process from first message to launch?",
      "How does a project actually run with you?"
    ],
    a: [
      "Six phases: (1) free discovery call on WhatsApp with a written scope, (2) UI/UX prototype and the free demo, (3) full-stack build in weekly sprints with a live preview link, (4) QA plus security and {complianceShort} checks, (5) launch with SEO, schema and analytics wired, (6) 30–60 days of free support. You see the work-in-progress every week.",
      "Discovery → free demo → build in weekly sprints → QA/security/compliance pass → launch with technical SEO and analytics → 30–60 days free support. Every phase has a written deliverable, and the preview link is live from the first week, so a {city} client is never watching a black box."
    ]
  }
];

/* per-region compliance short phrases used inside FAQ answers */
const COMPLIANCE_SHORT = {
  pk: "FBR and SRB compliance",
  ksa: "ZATCA Phase-2 and 15% VAT compliance",
  uae: "5% VAT and Corporate Tax record-keeping",
  global: "the correct market's compliance (FBR / ZATCA / UAE VAT & CT)"
};

/* focus noun used in FAQ questions */
const FOCUS_NOUN = {
  web: "web development",
  software: "custom software development",
  ecom: "e-commerce website development",
  erp: "ERP / POS software",
  travel: "travel booking portal development",
  seo: "SEO services",
  ai: "AI agent development",
  geo: "AI-search (GEO) optimization",
  stack: "full-stack application development",
  saas: "multi-tenant SaaS development",
  payments: "payment gateway integration",
  compliance: "ZATCA / tax-compliant software",
  market: "multi-vendor marketplace development",
  edu: "school & education ERP",
  health: "hospital & clinic management software",
  realestate: "real estate portal development",
  logistics: "logistics & delivery app development",
  pkg: "a web development package",
  deploy: "cloud deployment services",
  marketing: "performance marketing campaigns",
  speed: "website speed optimization"
};

module.exports = { REGIONS, FAQ_BANK, COMPLIANCE_SHORT, FOCUS_NOUN, money };

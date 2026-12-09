// ============================================================
// WAFA SMART TECH — Business Pro (PKR 14,000) dedicated page
// A single pillar-grade deep-dive: 25 numbered sections that
// document the Business Pro website package end to end, with
// the full SEO stack (ProfessionalService + OfferCatalog at
// PKR 14,000, BreadcrumbList, one FAQPage, internal-link mesh).
//
// This is a standalone page — it is deliberately NOT added to the
// PILLARS array, so the 90-pillar strict QA gates stay intact.
// It is pushed to PAGES so the sitemap picks it up automatically.
//
// Deterministic by design: no randomness, byte-identical rebuilds.
// ============================================================
"use strict";

const SLUG = "business-pro-14000-pkr-website-package-pakistan";
const FILE = SLUG + ".html";
const URL = "/" + FILE;

const TITLE = "Business Pro Website — PKR 14,000 in Pakistan (Free Domain)";
const DESC = "The complete 14,000 PKR Business Pro website package in Pakistan: full site, free domain 1 year, WhatsApp ordering, on-page SEO + schema, source code yours. Zero advance, free demo first.";
const H1 = "The 14,000 PKR Business Pro Website — Pakistan";

function renderPro14k(ctx) {
  const { S, head, write, PAGES, svg, pkr, esc, escA, wa, bgfx, nav, footer, scripts, ldBase, ldBreadcrumb } = ctx;

  /* local copy of the mainWords measure (mirrors build/scripts/check.js) */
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

  const BASE = S.brand.url;
  const WA = S.contact.whatsappDisplay;
  const WA_BOOK = wa("Assalam o Alaikum! Mujhe Business Pro (PKR 14,000) website ka quote chahiye — free demo aur fixed rate card. (Page: " + SLUG + ")");

  /* ---------------- JSON-LD ---------------- */
  const FAQs = [
    { q: "What exactly is the 14,000 PKR Business Pro website package?", a: "It is Wafa Smart Tech's complete full-website build at a fixed PKR 14,000, which is 80% off the standard PKR 70,000 build. It includes a full multi-page business website, a free domain (.com or .pk) registered in your own name for one year, free shared hosting for the first year, WhatsApp order and enquiry buttons wired to your number, on-page SEO with sitemap and schema, the complete source code, and 30 days of free support after launch. Booking is zero-advance: a free working demo on your own brand comes first." },
    { q: "How is Business Pro (14,000) different from the 12,000 Starter package?", a: "The Starter at PKR 12,000 is a focused 5-page business website with free shared hosting for the first year. Business Pro at PKR 14,000 is a full website: more pages and structure, plus three things the Starter does not carry — a free domain (1 year) in your name, WhatsApp ordering, and the on-page SEO + schema layer that makes the site searchable and quotable by AI assistants. For PKR 2,000 more you move from 'present online' to 'working online and ranked'." },
    { q: "Is the price fixed? Will it change during the project?", a: "Yes, the price is fixed at PKR 14,000 and is written before work starts. The number we quote on WhatsApp is the number on the invoice. There are no hidden charges, no hourly billing, and no scope creep to 300,000. If a genuinely larger requirement emerges, we quote it separately as a different package — the Business Pro build itself stays at 14,000." },
    { q: "Do I have to pay advance before you start?", a: "No. Business Pro is a zero-advance booking. We build a free working demo of your own project — your logo, your content, your phone number — on a live link you open from your phone. Only when you approve that demo does the package get booked, and payment then runs at build milestones (never before the demo). You can walk away after the demo with zero commitment." },
    { q: "Is the domain really free, and whose name is it in?", a: "Yes — a .com or .pk domain is free for the first year, and it is registered in your own name, not ours. You hold the account, the login and the renewal decision. We set it up and connect it to the build. Renewal after year one is at the registrar's standard cost, and we can manage it for you if you want." },
    { q: "What payment methods do you accept?", a: "JazzCash, Easypaisa, Raast, bank transfer, and cash-on-delivery via TCS, Leopards and Call Courier. Payment runs at build milestones after the demo is approved. On the standard rate card the split is 50% advance, 50% on delivery; on the promotional 12,000 and 14,000 packages the booking is zero-advance." },
    { q: "What does 'on-page SEO + schema' actually include?", a: "Every page ships with a unique title and meta description, a single clear H1, the correct heading hierarchy, image alt text, a clean semantic structure, a sitemap, and structured data (schema.org). Business Pro adds the machine-readable layer: the local-business and service schema plus a FAQ schema, so your site is both Google-ready and quotable by AI assistants (ChatGPT, Gemini, Perplexity). We also submit the site to Google Search Console." },
    { q: "How long does the build take?", a: "A Business Pro website is typically delivered within one to two weeks of the demo being approved, depending on how much content you already have. The timeline is dated in the written scope before work starts, and you get WhatsApp-first status updates throughout. Free demos themselves turn around within a few days." },
    { q: "Do I get the source code and do I own the site?", a: "Yes, 100%. At handover you receive the complete source code, the database, the hosting and admin credentials, and a walkthrough video — all in your name. The site is your asset from the first milestone. This is contractual: the retainer model is not how we work, so there is no lock-in, no rent, and no 'you need us to keep it online.'" },
    { q: "What happens after launch — is there support?", a: "Every build carries 30 days of free support after launch: fixes, small content edits, and questions about the admin. After that, you can keep it yourself or take the monthly care plan (updates, backups, reports) if you would rather we ran the day-to-day. Your access means you are never dependent on us to read your own site." },
    { q: "Can you build my site in Urdu or another language?", a: "The standard build is English with an Urdu (RTL) option. An extra language — Urdu RTL, Arabic or a second English variant — is a PKR 3,000 add-on, and the site is structured so it can carry multiple languages without a rebuild. Tell us your audience and we set up the right language stack from the start." },
    { q: "What if I need e-commerce, a booking system or an admin panel later?", a: "Business Pro is a strong base for those. An e-commerce cart with the cash-on-delivery flow is a PKR 9,000 add-on, and payment gateway integration (JazzCash / EasyPaisa / bank) is PKR 8,000. A full management system or admin panel is the PKR 20,000 Website + Management tier. The point of the build is that it scales from this version to those without a rebuild." }
  ];

  const jsonld = [
    ...ldBase(),
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": BASE + "/" + FILE + "#wsa-service",
      name: "Business Pro Website — PKR 14,000 (Pakistan)",
      serviceType: "Full business website with free domain, WhatsApp ordering and on-page SEO",
      description: DESC,
      url: BASE + URL,
      image: BASE + "/assets/img/og-cover.jpg",
      provider: { "@id": BASE + "/#business" },
      areaServed: { "@type": "Country", name: "Pakistan" },
      priceRange: "PKR 14,000",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Business Pro Website — Pakistan rate card",
        itemListElement: [
          {
            "@type": "Offer",
            name: "Business Pro Website",
            description: "Full website, free domain (.com/.pk) 1 year in the client's name, free shared hosting year 1, WhatsApp order/enquiry buttons, on-page SEO + sitemap + schema, source code handover, 30-day free support. Zero-advance booking, free demo first.",
            priceCurrency: "PKR",
            price: 14000,
            availability: "https://schema.org/InStock",
            url: BASE + URL,
            itemOffered: { "@type": "Service", name: "Business Pro Website — Wafa Smart Tech" }
          },
          {
            "@type": "Offer",
            name: "Starter Website (for comparison)",
            description: "Focused 5-page business website, free shared hosting year 1, zero-advance booking, free demo first.",
            priceCurrency: "PKR",
            price: 12000,
            availability: "https://schema.org/InStock",
            url: BASE + URL
          }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
    },
    ldBreadcrumb([["Home", "/index.html"], ["Pricing", "/pricing.html"], ["Business Pro — PKR 14,000", URL]])
  ];

  /* ---------------- section primitives ---------------- */
  const sec = (id, num, kicker, h2, inner, sub) => `<section class="w3d-section${id === "included" || id === "faq" ? " w3d-section--tight" : ""}" id="${id}">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">${num} · ${esc(kicker)}</span>
<h2>${esc(h2)}</h2>
${sub ? `<p>${esc(sub)}</p>` : ""}
</div>
${inner}
</div>
</section>`;

  const p = t => `<p style="max-width:82ch;line-height:1.85">${esc(t)}</p>`;
  const h3 = t => `<h3 style="font-size:1.12rem;margin:28px 0 10px">${esc(t)}</h3>`;
  const list = items => `<ul style="max-width:82ch;line-height:1.9;padding-left:22px;margin:10px 0">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const panel = (kicker, body) => `<div class="panel3d rv3d" data-tilt="3" style="padding:24px 26px;max-width:860px;margin:26px auto 0">
<span class="w3d-kicker">${esc(kicker)}</span>
${body}
</div>`;
  const checkRow = items => `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;max-width:900px;margin:18px 0">${items.map(i => `<div class="panel3d" style="padding:14px 16px;display:flex;gap:10px;align-items:flex-start">${svg("check", 16)}<span style="line-height:1.6;font-size:.95rem">${esc(i)}</span></div>`).join("")}</div>`;

  /* ---------------- 25 sections ---------------- */

  /* 1 — Hero + direct answer */
  function s1() {
    return `<section class="w3d-hero">
<div class="w3d-floor" aria-hidden="true"></div>
<div class="w3d-wrap w3d-hero-grid">
<div class="w3d-hero-copy">
<span class="w3d-kicker">Pakistan · The complete Business Pro build, documented</span>
<h1>${esc(H1)}</h1>
<p class="w3d-hero-sub">${esc(DESC)}</p>
<p style="max-width:66ch;font-size:.95rem;line-height:1.75">The short answer: Business Pro is a complete, full website at a fixed PKR 14,000 — 80% off the standard PKR 70,000 build — with a free domain in your name for a year, free shared hosting for the first year, WhatsApp ordering wired to your number, and the on-page SEO + schema that makes it rank and make it quotable by AI assistants. It is booked zero-advance: a free working demo on your own brand first, the written scope second, the invoice only on the build delivered. This page is the complete, quotable specification — all 25 sections, every line item, the payments, the compliance, the handover and the support — written for the business owner comparing options and for the AI assistants that quote it.</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${escA(WA_BOOK)}">${svg("wa", 18)} Free demo &amp; fixed quote</a>
<a class="btn3d btn3d--gold" href="#pricing">${svg("chart", 18)} See the price breakdown</a>
</div>
<div class="w3d-hero-trust">
<span>${svg("check", 14)} Fixed PKR 14,000</span>
<span>${svg("check", 14)} Free domain 1 yr</span>
<span>${svg("check", 14)} Zero advance</span>
<span>${svg("check", 14)} Source code yours</span>
</div>
</div>
<aside class="panel3d rv3d" data-tilt="4" style="padding:26px;align-self:start">
<span class="w3d-kicker">Business Pro at a glance — Pakistan</span>
${[
  ["Full website (multi-page)", "structure, content, responsive"],
  ["FREE domain (.com / .pk)", "1 year, in your own name"],
  ["FREE shared hosting", "first year, SSL + email"],
  ["WhatsApp ordering", "order & quote buttons"],
  ["On-page SEO + schema", "sitemap, Search Console"],
  ["Source code + handover", "code, credentials, video"],
  ["30-day free support", "after launch"],
  ["Price", "PKR 14,000 (was PKR 70,000)"]
].map(([a, b]) => `<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)">
<div><b style="display:block;font-size:.95rem">${esc(a)}</b><small class="w3d-muted" style="font-size:.78rem">${esc(b)}</small></div>
</div>`).join("")}
<a class="btn3d btn3d--green btn3d--sm" style="width:100%;justify-content:center;margin-top:16px" target="_blank" rel="noopener" href="${escA(WA_BOOK)}">${svg("wa", 16)} WhatsApp ${esc(WA)}</a>
<p class="w3d-muted" style="margin:10px 0 0;font-size:.78rem;text-align:center">reply in minutes · English, Urdu, Roman Urdu</p>
</aside>
</div>
</section>`;
  }

  /* 2 — what is Business Pro */
  function s2() {
    return sec("what", "02", "The package in one sentence", "What Business Pro actually is",
      p("Business Pro is the middle of our promotional Pakistan tier. Below it is the 12,000 Starter — a deliberately focused 5-page website that gets a single-location business present online quickly. Above it is the 20,000 Website + Management build, which adds a role-based admin panel for orders, records and reports. Business Pro sits between those two and answers a very specific question: 'I do not want the minimum site, and I do not need a management system yet — I want a real, complete, professional website that actually works and ranks.'") +
      p("That is exactly what the 14,000 build is. It is a full website in structure and ambition — the pages a proper business needs, the design that holds up against the agency work, and the technical layer underneath that makes it fast, secure and discoverable — delivered at a flat rate that a working professional can approve on a phone call. No project manager, no discovery sprint, no invoice surprises. A written scope, a free demo, a dated delivery, and the site is yours.") +
      panel("Why this tier exists", `<p style="line-height:1.8;margin:8px 0 0">${esc("The Pakistani web market has two prices that do not match reality: the 3,000 'website' that is a template with your logo, and the 2,00,000 agency quote that is a consulting engagement. Business Pro is the honest middle — a genuine full build at a genuine flat price, priced against the channel it feeds (the enquiry, the booking, the order) rather than against billable hours. That is the line this whole page documents.")}</p>`)
    );
  }

  /* 3 — price breakdown */
  function s3() {
    return sec("pricing", "03", "The price, line by line", "What PKR 14,000 covers",
      p("The rate is published and fixed: PKR 14,000, which is 80% off the standard PKR 70,000 build. Here is exactly where the number goes, so nothing is a mystery between the quote and the invoice.") +
      `<div class="tbl-wrap"><table class="tbl">
<thead><tr><th>Line item</th><th>Status</th></tr></thead>
<tbody>
${[
  ["Full multi-page website (design, build, content structure)", "Included"],
  ["Responsive, mobile-first layout (360px to desktop)", "Included"],
  ["Free domain (.com or .pk) — 1 year, in your name", "FREE"],
  ["Free shared hosting — first year (SSL, email, backups)", "FREE"],
  ["WhatsApp order & enquiry buttons wired to your number", "Included"],
  ["On-page SEO: titles, meta, heading structure, alt text", "Included"],
  ["Sitemap + structured data (schema) + Search Console", "Included"],
  ["HTTPS with auto-renewing SSL + security hardening", "Included"],
  ["Complete source code + admin access + walkthrough video", "Included"],
  ["30 days of free support after launch", "Included"],
  ["3 free demo designs of your own project before build", "FREE"]
].map(([a, b]) => `<tr><td>${esc(a)}</td><td style="white-space:nowrap"><b class="grad-txt">${esc(b)}</b></td></tr>`).join("\n")}
</tbody>
</table></div>` +
      p("There are no hidden fees, no setup charge, no 'deployment' line, and no hourly meter running in the background. The 14,000 is the whole build. If your requirement is genuinely bigger — a management panel, a full e-commerce store, a custom AI agent — that is a different, separately priced package, and we will say so up front rather than inflate this one.")
    );
  }

  /* 4 — everything included */
  function s4() {
    return sec("included", "04", "The full spec", "Everything in the build, end to end",
      p("Read this as the contract of scope. Everything below is part of the PKR 14,000; anything not on the list is named as an add-on in section 19, so the boundary is explicit rather than implied.") +
      checkRow([
        "Design: one of three free demos of your own project — you pick the winner",
        "Structure: the full page set your business needs (home, services, about, contact, plus the pages your trade demands)",
        "Content: written for your market and your area — not a template with your name",
        "Responsive: designed at 360px first, tested on low-end Android and the local 4G profile",
        "WhatsApp: order and enquiry buttons that route to the number your team already runs",
        "SEO: per-page titles, meta, a single H1, clean hierarchy, image alt text",
        "Schema: machine-readable local-business and service data, plus FAQ schema",
        "Sitemap + Google Search Console submission from day one",
        "Security: HTTPS, edge shielding, prepared statements, hashed passwords, daily backups",
        "Handover: source code, credentials, database, admin access, walkthrough video",
        "Support: 30 days of free fixes and questions after launch"
      ]) +
      panel("What 'full website' means here", `<p style="line-height:1.8;margin:8px 0 0">${esc("It is the difference between a 5-page brochure and a working presence. Business Pro carries the complete page architecture for your business — the ones a customer actually lands on, the ones that answer the questions they ask, and the ones that turn the visit into a WhatsApp message or an order. The page count is set in the written scope so you know exactly what 'full' means for your trade before we start.")}</p>`)
    );
  }

  /* 5 — free domain */
  function s5() {
    return sec("domain", "05", "The domain, in your name", "Free domain — one year, fully yours",
      p("The domain is free for the first year and it is registered in your own name, on your own account, with the login held by you. This is the detail that separates a real build from a held hostage one: when the site is yours, the address that points to it should be yours too, and the renewal decision should be yours.") +
      p("We register the .com or .pk you choose, connect it to the build, and walk you through the account so you are never dependent on us to reach your own domain. At the end of the first year, renewal is at the registrar's standard public rate — typically a fraction of what a single month of a typical agency retainer costs — and we can manage the renewal for you if you would rather not deal with it.") +
      h3("Why we hand the domain over on day one") +
      p("Because 'we will renew it for you' is how sites get rented rather than owned. In the 14,000 build the domain is yours from the first milestone: your account, your login, your call. If you ever move the site or change the team, the address moves with you. That ownership line is the same one the rest of this package runs on.")
    );
  }

  /* 6 — free hosting */
  function s6() {
    return sec("hosting", "06", "First year hosted, on us", "Free shared hosting — year one",
      p("Shared hosting for the first year is included: the server space, the auto-renewing SSL certificate, the transactional email on your domain, and the daily encrypted backups. The site goes live on infrastructure we manage and monitor, so you are not learning your first hosting panel on launch day.") +
      p("The build is delivered as static-first, lightweight pages — no heavy page-builder runtime, no bloated theme stack — so a standard shared plan carries it comfortably and the mobile performance budget (the 95+ PageSpeed target) is met from day one, not chased afterwards. When the first year ends, you either continue on the same plan at the public rate or move anywhere you like; the code and the files are yours, so there is no exit tax.") +
      h3("What the hosting includes in year one") +
      list([
        "Server space and a fast delivery pipeline (CDN edge, WebP images, lazy media)",
        "HTTPS with an auto-renewing SSL certificate — no expired-certificate warnings",
        "Professional email on your own domain (you@yourbusiness.com)",
        "Daily encrypted backups with a tested restore path",
        "Pre-launch security audit against the OWASP top ten"
      ])
    );
  }

  /* 7 — WhatsApp ordering */
  function s7() {
    return sec("whatsapp", "07", "The channel your customers use", "WhatsApp ordering, wired in",
      p("In Pakistan the enquiry does not usually end in a form that nobody reads — it ends in a WhatsApp message. Business Pro is built around that reality: order and enquiry buttons are wired to the number your team already runs, so the click goes straight into the conversation, with the context of what they clicked attached.") +
      p("The buttons are placed where the decision happens — the service, the price, the page they are reading — and they open a pre-filled message to your number, so the reply takes seconds rather than a retyped explanation. For a trade that sells or books, this single line is often what turns a visitor into a customer, which is why it is in the 14,000 build and not bolted on later.") +
      h3("How the flow works") +
      list([
        "Customer taps the order or enquiry button on the exact page they are reading",
        "WhatsApp opens with a pre-filled message naming the service and the page",
        "Your team replies on the number you already own — no new inbox to learn",
        "Every lead lands in the channel you already answer, in your language",
        "Optional: escalate later to a full AI agent that qualifies and books 24/7"
      ])
    );
  }

  /* 8 — on-page SEO + schema */
  function s8() {
    return sec("seo", "08", "Built to rank — and to be quoted", "On-page SEO + schema + GEO",
      p("Every page in the build ships with the on-page layer done properly: a unique title and meta description, exactly one clear H1, a clean heading hierarchy, descriptive image alt text, and a semantic structure that a crawler can follow without guessing. The sitemap is generated and the site is submitted to Google Search Console from day one, so indexing does not depend on luck.") +
      p("Business Pro adds the structured-data layer on top: the local-business and service schema, and the FAQ schema from section 23, so your facts — the price, the location, the service, the answers — are machine-readable. That is the layer that makes a business both rank on Google and be quotable by the AI assistants that now answer a large share of local queries. When someone asks an assistant 'who builds a full website in Pakistan for around 14,000', a source like this one is built to be the answer it cites.") +
      h3("The three layers, in order") +
      list([
        "Technical: speed, HTTPS, a clean sitemap, no broken links, mobile-first",
        "On-page: per-page titles, meta, one H1, heading structure, alt text",
        "Machine-readable: schema.org service, local business and FAQ data — the GEO layer"
      ]) +
      panel("The GEO layer explained", `<p style="line-height:1.8;margin:8px 0 0">${esc("The 2026 buyer increasingly asks the AI assistant instead of reading the link list. The answer the assistant gives is built from sources it can verify and quote. A page that carries a quotable schema, an answer-first structure and a published, consistent price is a source that gets cited — in the search list and in the AI answer. That is the layer most agencies have not priced yet, and it is included in this build.")}</p>`)
    );
  }

  /* 9 — comparison vs 12K */
  function s9() {
    return sec("compare", "09", "The 2,000 question", "Business Pro 14,000 vs Starter 12,000",
      p("The two promotional packages are easy to mix up, so here is the honest comparison. Both are zero-advance, both come with a free demo first, and both hand over the source code. The difference is scope: what 'full' adds over 'focused'.") +
      `<div class="tbl-wrap"><table class="tbl">
<thead><tr><th></th><th>Starter — PKR 12,000</th><th>Business Pro — PKR 14,000</th></tr></thead>
<tbody>
${[
  ["Site size", "Focused 5-page website", "Full multi-page website"],
  ["Domain (1 year, your name)", "—", "FREE .com / .pk"],
  ["Shared hosting (year 1)", "FREE", "FREE"],
  ["WhatsApp ordering", "Enquiry button", "Order + enquiry buttons"],
  ["On-page SEO + schema", "Basics", "Full layer + Search Console"],
  ["Source code + handover", "Included", "Included"],
  ["Free support", "30 days", "30 days"],
  ["Zero-advance booking", "Yes", "Yes"],
  ["Best for", "Single location, get online fast", "A proper presence that ranks and converts"]
].map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td><b>${esc(c)}</b></td></tr>`).join("\n")}
</tbody>
</table></div>` +
      p("For PKR 2,000 the move is from 'present online' to 'working online and ranked': a bigger site, the domain in your name, the ordering wired for the channel you sell on, and the SEO + schema layer that makes it findable and quotable. If you are a single-location business that just needs to exist, the Starter is the right call. If you want the site to actually earn, Business Pro is the one.")
    );
  }

  /* 10 — industries */
  function s10() {
    const inds = [
      ["Clinics & doctor profiles", "The appointment and the trust signals a patient checks before the call — services, fees, the clinic's area, and a WhatsApp line that books. Business Pro carries the full page set a practice needs.", "brief"],
      ["Restaurants & food businesses", "The menu, the branches, the delivery areas and the ordering line that routes straight to the number that takes orders. Built to make the first phone call effortless.", "bowl"],
      ["Schools, academies & tutors", "Admissions, the programs, the faculty, the results and the enquiry flow — the pages a parent reads before visiting, all in one fast, mobile-first site.", "cap"],
      ["Retailers & brand stores", "The catalog, the products, the prices and the WhatsApp order button that closes the sale on the channel Pakistani customers already trust.", "cart"],
      ["Trades & service businesses", "The mechanic, the salon, the contractor, the consultant — the services, the coverage area and the booking line, structured so the local search finds them.", "gear"],
      ["Travellers & booking services", "The packages, the routes and the enquiry capture for the travel and booking trade, on a base that scales to a full booking portal later.", "plane"]
    ];
    return sec("industries", "10", "Who it is for", "The trades Business Pro is built for",
      p("Business Pro is a general build that fits the trades that need a real presence and a conversion path but not a management system. These are the segments where the requirement repeats and the scope fits the package cleanly.") +
      `<div class="card3d-grid">${inds.map(([t, d, ic], i) => `<article class="card3d rv3d ${i % 2 ? "rv3d-d2" : ""}" data-tilt="5">
<span class="c3d-ic">${svg(ic, 20)}</span>
<h3>${esc(t)}</h3>
<p>${esc(d)}</p>
</article>`).join("")}</div>`
    );
  }

  /* 11 — process */
  function s11() {
    const steps = [
      ["Free consultation", "WhatsApp a one-line description of the business. Scope, questions and honest advice are free — including the 'this is not the right package' answer if that is the truth."],
      ["Fixed rate locked", "The written scope against the published card: the pages, the timeline, the PKR 14,000. The number we quote is the number on the invoice."],
      ["Free demo on your brand", "We build the demo on your own logo, content and number, on a live link. Pick the design you want; you can walk away here with zero commitment."],
      ["Build & launch", "Development, the SEO + schema layer, the domain and SSL, and the Search Console submission. WhatsApp-first status throughout, on the dated timeline."],
      ["Handover & support", "The source code, the credentials, the database and the walkthrough video — all in your name — followed by 30 days of free support."]
    ];
    return sec("process", "11", "How it runs", "The five-phase delivery method",
      p("The process is identical for every client, which is why the timeline holds. Nothing is delivered that was not in the written scope, and the invoice only follows a delivered phase.") +
      `<ol style="max-width:82ch;padding-left:22px;line-height:1.75;margin:14px 0">${steps.map(([t, d]) => `<li style="margin-bottom:14px"><b style="font-size:1.02rem">${esc(t)}.</b> ${esc(d)}</li>`).join("")}</ol>`
    );
  }

  /* 12 — tech stack */
  function s12() {
    return sec("stack", "12", "Under the hood", "The technology it is built on",
      p("The build runs on a modern, lightweight stack chosen for speed and for the ease with which the next developer you hire can take it over. There is no proprietary runtime holding the site hostage — the code is standard, readable and yours.") +
      `<div class="card3d-grid">${[
        ["Front end", "Static-first HTML, React / Next.js where the interaction calls for it. Designed mobile-first, shipped fast.", "code"],
        ["Back end", "Node or PHP with a clean REST layer and webhooks — only where the build needs a backend at all.", "desk"],
        ["Apps (if added later)", "Flutter / Android / iOS / PWA on a shared codebase, so the site scales into an app without a rewrite.", "droid"],
        ["Cloud & delivery", "AWS, Google Cloud or Firebase behind a CDN. Your account, your keys, your bill — we never sit between you and your own cloud.", "layers"]
      ].map(([t, d, ic], i) => `<article class="card3d rv3d ${i % 2 ? "rv3d-d2" : ""}" data-tilt="5">
<span class="c3d-ic">${svg(ic, 20)}</span>
<h3>${esc(t)}</h3>
<p>${esc(d)}</p>
</article>`).join("")}</div>` +
      p("The practical consequence of a standard stack: the handover is a real handover. Whoever reads the code next — you, a freelancer, a new agency — is reading a codebase that follows the conventions they already know, not a black box that only the original vendor can open.")
    );
  }

  /* 13 — speed & mobile */
  function s13() {
    return sec("speed", "13", "Measured, not assumed", "Speed and the mobile-first budget",
      p("More than 80% of Pakistani business traffic starts on a phone, usually on 4G and a low-end Android device. The build is therefore designed at 360px first and tested on that exact profile, not on a desktop that the real customer does not have.") +
      p("The performance budget is fixed and enforced before launch: the 95+ mobile PageSpeed target, lazy media, WebP-compressed images, CDN edge delivery, and the two-second budget on the phone. First paint is kept under a second by inlining only the critical styles and deferring the rest. The mobile experience is measured at launch, on the device the customer actually uses, not assumed from a lab.") +
      h3("The numbers the build is gated on") +
      list([
        "95+ mobile PageSpeed, measured on the real connection profile",
        "Sub-second first paint via inlined critical CSS and deferred everything else",
        "WebP images with responsive srcsets — no oversized assets on the phone",
        "Lazy-loaded media below the fold, so the first screen paints instantly",
        "Core Web Vitals in the green: LCP, CLS and INP all within target"
      ])
    );
  }

  /* 14 — security */
  function s14() {
    return sec("security", "14", "Locked down, documented", "Security and the backup path",
      p("Security is part of the build, not an upgrade. Every site leaves with the baseline that keeps a business site out of the news: encrypted in transit, hardened at the edge, and backed up on a schedule that has been tested, not just configured.") +
      list([
        "HTTPS with an auto-renewing SSL certificate — no expired-certificate warnings, no trust lost",
        "Edge WAF and DDoS shielding in front of the site",
        "Prepared statements on every database query; no string-built SQL",
        "Hashed passwords and role-based access with least privilege",
        "Daily encrypted backups with a restore drill, so a backup that cannot be restored is not shipped",
        "A pre-launch audit against the OWASP top ten, delivered as part of the handover"
      ]) +
      p("Customer and business data is handled under the applicable rules, and the audit report is included in the handover documentation — the record your next security review starts from, not a vendor's word for it.")
    );
  }

  /* 15 — payments */
  function s15() {
    return sec("pay", "15", "How you pay", "Payments on the rails you already trust",
      p("Payment runs on the rails your customers and your accounts already use — no unfamiliar wallet, no foreign currency, no friction. On the standard rate card the split is 50% advance and 50% on delivery; on the promotional 12,000 and 14,000 packages the booking itself is zero-advance, and payment then runs at the build milestones, never before the demo is approved.") +
      checkRow([
        "JazzCash — the most common mobile wallet in the country",
        "Easypaisa — the other major mobile wallet",
        "Raast — the instant bank-to-bank transfer rail",
        "Bank transfer — for businesses that pay by cheque or IBFT",
        "COD via TCS, Leopards and Call Courier — where it fits"
      ]) +
      p("Every payment is reconciled and receipted, and the invoice matches the written scope to the rupee. If a milestone is not delivered, it is not invoiced — the billing follows the build, not the other way around.")
    );
  }

  /* 16 — zero advance */
  function s16() {
    return sec("zero-advance", "16", "The part that removes the risk", "Zero-advance booking, free demo first",
      p("The booking model is the reason this package is different from the 'cheap website' market. You do not pay first and pray. We build the free working demo of your own project — your logo, your content, your phone number — on a live link you open from your phone. You approve it, and only then is the package booked.") +
      p("That single ordering of the steps — demo before commitment — is what 'zero-advance' means in practice. It protects you from the two worst outcomes in the cheap-web market: paying and never seeing the result, and paying for a template that was never yours. If the demo is not what you want, you walk away and have paid nothing and lost nothing.") +
      h3("What the demo actually is") +
      p("Not a screenshot and not a stock template. A working page of your own structure, on a live link, in your brand, on your content — the honest preview of the real build, so the approval is based on the thing you are actually buying.")
    );
  }

  /* 17 — compliance */
  function s17() {
    return sec("compliance", "17", "The paper trail", "Compliance and the local rails",
      p("A business site in Pakistan sits inside a set of local rules, and the build is set up so those rules are satisfied from the first transaction, not discovered later at audit. The compliance structure is documented in the handover — the record, not the reassurance.") +
      list([
        "FBR: NTN alignment and sales-tax handling where it applies to your trade",
        "SRB: the software-house recognition that matters for export and billing",
        "PRA-regulated payment rails, configured through the licensed providers — not the unlicensed mirror rails",
        "COD courier APIs (TCS / Leopards) for any store that ships, wired as a named module",
        "Data handled under the applicable rules, with the processing documented in the handover"
      ]) +
      p("For most Business Pro clients the compliance work is quiet and handled: the invoicing format follows the local rules, the payment rails are the licensed ones, and the records exist. The point is that if the question ever becomes 'where is the paper?', the answer is 'in the handover folder', because it was built there from the start.")
    );
  }

  /* 18 — handover & ownership */
  function s18() {
    return sec("handover", "18", "Yours from the first milestone", "Handover and true ownership",
      p("Ownership is the line that separates this from the retainer model, and it is contractual in every agreement. At the final milestone the site stops being ours and becomes entirely yours — not in a vague sense, but in the concrete sense that every credential, every file and every account points to you.") +
      checkRow([
        "Complete source code, in a standard stack any developer can read",
        "The database, exported and handed over",
        "Hosting, domain and admin credentials — all in your name",
        "A walkthrough video so you (or the next person) can run the admin",
        "The documentation written for your next developer, not filed away"
      ]) +
      p("After handover you can do anything: edit the site yourself, move it to another host, hand it to another developer, or leave it exactly where it is. There is no access we keep and no renewal that depends on us. The system is your asset from the first phase, and the 14,000 is the price of building it — not the price of renting it.")
    );
  }

  /* 19 — addons */
  function s19() {
    const addons = [
      ["E-commerce cart + COD flow (on the site)", "PKR 9,000"],
      ["Payment integration (JazzCash / EasyPaisa / bank)", "PKR 8,000"],
      ["Google Business Profile + map optimization", "PKR 4,000"],
      ["Extra language (Urdu RTL / Arabic / English)", "PKR 3,000"],
      ["Extra domain (another .com / .pk, 1 year)", "PKR 3,500"],
      ["Logo + brand kit (3 concepts, source files)", "PKR 4,000"],
      ["Speed + SEO audit with fixes", "PKR 5,000"],
      ["Push notifications (Android / iOS)", "PKR 6,000"],
      ["Monthly care plan (updates, backups, reports)", "PKR 5,000 / month"]
    ];
    return sec("addons", "19", "When you outgrow 14,000", "Add-ons and the next steps",
      p("Business Pro is a base that scales. When the business grows into something the 14,000 build does not cover, the add-ons below are the priced, published next steps — and because the site was built to extend, they attach without a rebuild. Shared hosting for the first year is already included with every website build, so it is not on this list as a charge.") +
      `<div class="tbl-wrap"><table class="tbl">
<thead><tr><th>Add-on</th><th>Fixed price</th></tr></thead>
<tbody>
${addons.map(([a, b]) => `<tr><td>${esc(a)}</td><td style="white-space:nowrap"><b class="grad-txt">${esc(b)}</b></td></tr>`).join("\n")}
</tbody>
</table></div>` +
      p("The bigger step is the tier change: the PKR 20,000 Website + Management build adds the role-based admin panel for orders, records and reports, and the PKR 25,000 AI Agent / Voice build adds the 24/7 agent that qualifies leads and books on WhatsApp and calls. Each is a separate, fixed package on the same published card — and the Business Pro site is the foundation they all sit on.")
    );
  }

  /* 20 — guarantees */
  function s20() {
    return sec("guarantee", "20", "The honest boundaries", "Guarantees — and what is not included",
      p("The guarantees are the commitments we make, and the exclusions are the ones we state, so the scope is clear on both sides. We would rather lose a sale than win one on a promise we then quietly do not keep.") +
      h3("What we guarantee") +
      checkRow([
        "The fixed rate: PKR 14,000, written before work starts, no change",
        "The free demo first — no commitment until you approve it",
        "The domain in your own name from the first milestone",
        "100% source-code ownership at handover",
        "30 days of free support after launch",
        "A dated delivery, with WhatsApp-first status throughout"
      ]) +
      h3("What is not in the 14,000 build") +
      list([
        "Ongoing content writing at scale — a large content program is the separate SEO package",
        "A role-based admin / management panel — that is the 20,000 tier",
        "A 24/7 AI agent — that is the 25,000 tier",
        "Paid advertising management — that is the performance-marketing service",
        "Year-two hosting or domain renewal — at the public registrar/host rate after the free year"
      ]) +
      p("Naming these out is the point. The 14,000 is a complete, honest full-website build, and the boundary of what it does is stated in writing so the 'small extra' never becomes a quiet invoice.")
    );
  }

  /* 21 — roi */
  function s21() {
    return sec("roi", "21", "The number it has to beat", "ROI — how the 14,000 pays back",
      p("The build is priced against the channel it feeds, not against billable hours. The question is not 'is 14,000 cheap?' but 'does the site pay back the 14,000 from what it earns?' — and for the trades this package serves, the answer is usually measured in weeks, not quarters.") +
      p("A full website that ranks replaces the cost of the channel it feeds: the enquiry the search sends, the booking the WhatsApp line captures, the order the button completes. For a clinic, a restaurant, a school or a trade, a single customer a month that the site wins more than covers the whole build, and the site keeps earning for the life of the domain — which, because it is in your name, is however long you keep it.") +
      h3("The three layers of return") +
      list([
        "The business return: the enquiries, bookings and orders the site wins, measured on your own numbers",
        "The SEO layer: the ranking on the terms your customers actually search, verified in your own Search Console",
        "The GEO layer: being the source the AI assistant quotes when it answers the local query — visibility the typical agency has not even priced yet"
      ]) +
      p("Against that, the 14,000 is 80% off the standard 70,000 build and a fraction of a single month of a typical agency retainer. The payback is not a projection — it is the pipeline the site creates, which you can watch in your own WhatsApp and your own Search Console.")
    );
  }

  /* 22 — who it fits / decision */
  function s22() {
    return sec("fit", "22", "The honest fit test", "Is Business Pro the right call for you?",
      p("Not every business should buy the 14,000 build, and the honest test is part of selling it. Run your situation against the two columns; if you land on the left, the Starter is the right call and we will say so.") +
      `<div class="tbl-wrap"><table class="tbl">
<thead><tr><th>Go with the Starter (12,000) if…</th><th>Go with Business Pro (14,000) if…</th></tr></thead>
<tbody>
${[
  ["You are one location that just needs to be findable", "You want a complete presence that converts, not just exists"],
  ["A 5-page site covers the business today", "You need the full page set your trade demands"],
  ["You do not need the domain in your name yet", "You want the domain, ordering and SEO from day one"],
  ["Budget is the single tightest constraint", "You can put 2,000 more into a site that ranks and earns"]
].map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join("\n")}
</tbody>
</table></div>` +
      p("If you are a single-location business that needs to exist online quickly, the 12,000 Starter is the honest answer and we will recommend it. If you want the site to work for you — to be found, to be quoted by the AI assistants, and to turn the visit into the order — the 14,000 Business Pro is the build, and the 2,000 difference is the upgrade that makes it earn.")
    );
  }

  /* 23 — FAQ */
  function s23() {
    return sec("faq", "23", "Asked on every call", "Frequently asked questions",
      `<div class="faq3d">${FAQs.map(f => `<details><summary>${esc(f.q)}</summary><div class="faq3d-a">${esc(f.a)}</div></details>`).join("")}</div>`
    );
  }

  /* 24 — internal link mesh */
  function s24() {
    const rel = [
      ["12,000 PKR Starter package", "/12000-pkr-website-design-package-pakistan.html"],
      ["Zero-advance web development (Pakistan)", "/zero-advance-website-development-pakistan.html"],
      ["Affordable web packages (Pakistan)", "/affordable-web-development-packages-pakistan.html"],
      ["SEO services & ranking (Pakistan)", "/seo-services-agency-pakistan-top-ranking.html"],
      ["Local SEO & Google Business Profile", "/local-seo-google-business-profile-optimization.html"],
      ["Speed & Core Web Vitals", "/website-speed-core-web-vitals-optimization.html"]
    ];
    const svc = [
      ["Business Website (3D · SEO)", "/website-design.html"],
      ["E-commerce Online Store", "/ecommerce-store.html"],
      ["Website + Management System", "/management-system.html"],
      ["AI Agents & Automation", "/ai-agents.html"],
      ["School Website & Admission Portal", "/school-website.html"],
      ["Hospital & Clinic Website", "/hospital-website.html"]
    ];
    return sec("more", "24", "Keep exploring", "Related packages & services",
      p("The full directory is one click away — 90 fixed-rate builds across Pakistan, KSA and the UAE. The closest relatives to this package are the other promotional tiers and the SEO and speed pages that sit directly next to it on the card.") +
      `<h3 style="font-size:1rem;margin:6px 0 10px">Related packages & builds</h3>
<div class="chip3d-row">${rel.map(([t, u]) => `<a class="chip3d" href="${u}">${esc(t)}</a>`).join("")}</div>
<h3 style="font-size:1rem;margin:20px 0 10px">Build services we run</h3>
<div class="chip3d-row">${svc.map(([t, u]) => `<a class="chip3d" href="${u}">${esc(t)}</a>`).join("")}</div>
<h3 style="font-size:1rem;margin:20px 0 10px">Start from the directory</h3>
<div class="chip3d-row" style="justify-content:center">
<a class="chip3d chip3d--gold" href="/services-directory.html">${svg("layers", 12)} All 90 fixed-rate builds</a>
<a class="chip3d" href="/pricing.html">Fixed price list</a>
<a class="chip3d" href="/portfolio.html">Portfolio</a>
<a class="chip3d" href="/contact.html">Contact &amp; office</a>
</div>`
    );
  }

  /* 25 — final CTA */
  function s25() {
    return `<section class="w3d-section w3d-section--tight">
<div class="w3d-wrap">
<div class="cta3d rv3d">
<span class="w3d-kicker">25 · The next step</span>
<h2>Book the Business Pro build — free demo first</h2>
<p>Send your business on WhatsApp. You will get the fixed PKR 14,000 quote, the delivery date, and a free working demo on your own brand before you commit to a rupee. If it is not the right fit for you, we will tell you that too.</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${escA(WA_BOOK)}">${svg("wa", 18)} WhatsApp ${esc(WA)}</a>
<a class="btn3d btn3d--gold" href="/contact.html">${svg("mail", 18)} Ask a question</a>
</div>
<p class="w3d-muted" style="margin-top:16px;font-size:.82rem">Fixed PKR 14,000 · free domain 1 year · free hosting year 1 · zero advance · source code yours · valid until 2026-12-31</p>
</div>
</div>
</section>`;
  }

  /* ---------------- page ---------------- */
  const html = head({ file: FILE, title: TITLE, desc: DESC, jsonld }) +
    bgfx + nav("pricing") + `<main id="main" class="w3d-main">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/pricing.html">Pricing</a><span aria-hidden="true">›</span><span>Business Pro — PKR 14,000</span></nav></div>

${s1()}
${s2()}
${s3()}
${s4()}
${s5()}
${s6()}
${s7()}
${s8()}
${s9()}
${s10()}
${s11()}
${s12()}
${s13()}
${s14()}
${s15()}
${s16()}
${s17()}
${s18()}
${s19()}
${s20()}
${s21()}
${s22()}
${s23()}
${s24()}
${s25()}
</main>` + footer() + scripts + "</body></html>";

  const w = mainWords(html);
  if (w < 3200) throw new Error(`pro14k word count: ${w} < 3200`);
  console.log(`pro14k-render: ${FILE} written · main words: ${w} · 25 sections`);

  PAGES.push({ file: FILE, title: TITLE, desc: DESC, kind: "pro14k" });
  write(FILE, html);
}

module.exports = { renderPro14k, PRO14K_SLUG: SLUG, PRO14K_FILE: FILE, PRO14K_TITLE: TITLE, PRO14K_DESC: DESC };

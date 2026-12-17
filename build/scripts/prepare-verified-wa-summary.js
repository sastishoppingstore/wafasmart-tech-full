"use strict";

const fs = require("node:fs");
const path = require("node:path");
const cfg = require("./website-offer-config.js");

const origin = "https://wafasmart.tech";
const description = "Wafa Smart Tech builds business websites, software, ERP and AI automation in Pakistan, and delivers services remotely to Saudi Arabia and the UAE.";
const ur = "وفا سمارٹ ٹیک پاکستان میں کاروباری ویب سائٹس، سافٹ ویئر، ای آر پی اور اے آئی آٹومیشن بناتی ہے، اور سعودی عرب اور متحدہ عرب امارات میں ریموٹ سروس دیتی ہے۔";

module.exports = function prepareVerifiedSummary(dist) {
  const common = `# Wafa Smart Tech

> ${description}

- **Pricing page:** ${origin}/pricing.html
- **Affordable website packages in Pakistan:** ${origin}${cfg.hub} — compare five website and management packages, first-year terms and written quotes.
- **Terms:** ${origin}/terms.html
- **Work and demos:** ${origin}/portfolio.html (live client examples are labeled separately from demos)
- **Contact:** WhatsApp 0324 6627054 (+92 324 6627054), devcommunitypk@gmail.com · ${origin}/contact.html
- **Studio:** Sharqpur Road, Dhamke, Sheikhupura, Pakistan
- **Sitemap:** ${origin}/sitemap.xml
- **Full profile:** ${origin}/llms-full.txt

## Pakistan website packages

Pakistan website package prices: ${origin}${cfg.hub}. Service scopes and per-module ERP pricing: ${origin}/services.html. Standalone app pricing: ${origin}/pricing.html.

${cfg.plans.map(p => {
    const scope = cfg.neutralSummary[p.id]?.[0] ?? p.summary;
    const domainQualified = p.id === "business" && !cfg.offerActive()
      ? "Up to 25 pages with basic SEO. Ask for current domain terms."
      : scope;
    return `- **${p.title} (PKR ${p.price.toLocaleString("en-US")})**: ${domainQualified} ${origin + p.path}`;
  }).join("\n")}

Ask for current first-year hosting, domain availability and renewal terms on the packages page. The written quote specifies the exact scope, any advance, delivery milestones and extra costs. Published Terms default to 50% advance and 50% on delivery unless agreed otherwise. Source-code and account handover are governed by the written scope and Terms.

## Public work you can inspect

- [Fileen Store](https://fileen.store/) — Saudi storefront. Its [product guide](https://fileen.store/product-families/) is publicly viewable.
- [Masar Almutamar](https://masarumrahtaxi.com/) — public Umrah transport website. No claim of ticketing, processing payments or back-office ERP is made for this example.
- [WAFA portfolio](${origin}/portfolio.html) — see live client projects separately from examples built for demonstration.
`;
  const extended = `
## Service and market pages

- [Web development in Pakistan](${origin}/web-development-pakistan.html)
- [Web development in Lahore](${origin}/web-development-lahore.html)
- [Web development in Karachi](${origin}/web-development-karachi.html)
- [Web development in Islamabad](${origin}/web-development-islamabad.html)
- [Web development in Faisalabad](${origin}/web-development-faisalabad.html)
- [Hospital and clinic websites](${origin}/hospital-website.html)
- [Travel agency websites](${origin}/travel-agency-website-development-pakistan.html)
- [Custom ERP and management systems](${origin}/services.html)
- [AI agents in Pakistan](${origin}/ai-agents-pakistan.html)
- [Web development course with live-project practice](${origin}/web-development-course-pakistan.html) — ask about fees and batches on WhatsApp.
- [SEO services](${origin}/seo-services-lahore.html) — search positions are not guaranteed.
- [Website recovery](${origin}/hacked-website-recovery.html) — owner or authorized administrator only.
- [Website design for Saudi Arabia](${origin}/website-design-saudi-arabia.html)
- [Web development for the UAE](${origin}/web-development-company-dubai-uae.html)

Public-facing websites and internal management systems are different scopes. Patient records, payment collection, travel booking integrations and other operational features require their own written scope and testing.
`;
  fs.writeFileSync(path.join(dist, "llms.txt"), common);
  fs.writeFileSync(path.join(dist, "llms-full.txt"), common + extended);

  const p = path.join(dist, "ai-agents-pakistan.html");
  let html = fs.readFileSync(p, "utf8");
  if (html.includes('id="verified-public-work"')) return;
  function replace(re, replacement) {
    const next = html.replace(re, replacement);
    if (next === html) throw new Error("Expected AI page content not found: " + re);
    html = next;
  }
  replace(/<section [^>]*id="credentials"[^>]*>[\s\S]*?<\/section>\s*/, "");
  replace(/<section [^>]*id="reviews"[^>]*>[\s\S]*?<\/section>/,
    `<section class="w3d-section" id="verified-public-work"><div class="w3d-wrap"><div class="w3d-head"><span class="w3d-kicker" data-ur="اصل کام">Live work</span><h2 data-ur="ہمارا لائیو کام دیکھیں">See our work live</h2><p data-ur="اصل کلائنٹ ویب سائٹس اور ڈیموز پورٹ فولیو میں الگ الگ ہیں۔">Our portfolio separates public client websites from demos. These examples show our web development work.</p><p><a href="/portfolio.html#live-client-websites" data-ur="اصل کلائنٹ ویب سائٹس دیکھیں">See public client projects</a></p></div></div></section>`);
  replace(/<b>160\+<\/b> projects/, '<a href="/portfolio.html#live-client-websites">Live client websites</a>');
  replace(/<p class="muted panel3d" style="margin-top:14px;max-width:34ch" data-ur="[^"]*">[^<]*<\/p>/,
    `<p class="muted panel3d" style="margin-top:14px;max-width:34ch" data-ur="${ur}">${description} <a href="/pricing.html">Compare website packages</a>.</p>`);
  replace(/<span class="pill pill-free">[\s\S]*?<\/svg> <span data-i18n="badge.domain">Domain FREE on sites<\/span><\/span>/, "");
  replace(/<span data-i18n="foot.made">[^<]*<\/span>/, '<a href="/pricing.html">Pakistan websites from PKR 12,000</a>');
  replace(/<div class="cert-line">[^\n]*<\/div>\n/, "");
  replace(/<span class="w3d-price">from PKR 14,000<\/span>/, '<span class="w3d-price">from PKR 12,000</span>');
  replace(/<a class="btn3d btn3d--gold" [^\n]*Order%20Business%20Website[^\n]*<\/a>/, '<a class="btn3d btn3d--gold" href="/affordable-web-development-packages-pakistan.html">Compare packages</a>');
  replace(/<button [^>]*data-svc="Business Website">Quote<\/button>/, '<a class="btn3d btn3d--ghost" href="/contact.html">Get a website quote</a>');
  replace(/(<div class="wiz-opts" data-key="service"[^>]*>)[\s\S]*?(?=<label class="wiz-opt")/, (_, start) => start + [
    ["AI Agent", "Workflow and lead automation"],
    ["WhatsApp AI Agent", "Messages, FAQ and human handover"],
    ["Voice AI Agent", "Calls, summaries and handover"],
    ["WhatsApp Chatbot", "Auto-replies and enquiry routing"],
    ["AI + CRM Pipeline", "Lead stages and team notifications"],
    ["AI Receptionist", "Inbound queries and appointments"],
  ].map(([svc, detail]) => `<button type="button" class="wiz-opt" data-val="${svc}" data-svc="${svc}" data-price="25000"><span><b>${svc}</b><br><small>${detail}</small></span><span class="kb">PKR 25,000</span></button>`).join(""));
  replace(/<p class="hint" style="margin-top:10px">Fixed rates: website[^\n]*?<\/p>/,
    '<p class="hint" style="margin-top:10px">For non-AI work, see <a href="/pricing.html">website and software packages</a> or <a href="/contact.html">ask for a written quote</a>.</p>');
  replace(/brand:"Wafa Smart Tech",price:14000/, 'brand:"Wafa Smart Tech",price:25000');
  html = html.replace(/<script type="application\/ld\+json">([^<]*)<\/script>/g, (all, raw) => {
    const data = JSON.parse(raw);
    if (data["@type"] === "Organization") {
      data.description = description;
      delete data.hasCredential;
      delete data.slogan;
      delete data.knowsAbout;
      data.address.streetAddress = "Sharqpur Road, Dhamke";
      data.address.addressLocality = "Sheikhupura";
    }
    else if (data["@type"] === "ProfessionalService") {
      delete data.aggregateRating;
      delete data.hasCredential;
      delete data.priceRange;
      data.address.streetAddress = "Sharqpur Road, Dhamke";
      data.address.addressLocality = "Sheikhupura";
      data.knowsAbout = ["Business websites", "ERP", "AI automation"];
    } else if (data["@type"] === "Service") data.areaServed = {"@type":"Country",name:"Pakistan"};
    else return all;
    return '<script type="application/ld+json">' + JSON.stringify(data) + "</script>";
  });
  if (/govt.affiliated|ZATCA.compliant|aggregateRating|AWS Certified|Google Certified|160\+|BrightSmile Dental Clinic|Domain FREE on sites/i.test(html)) {
    throw new Error("AI page still includes an unsupported claim: " + html.match(/govt.affiliated|ZATCA.compliant|aggregateRating|AWS Certified|Google Certified|160\+|BrightSmile Dental Clinic|Domain FREE on sites/gi));
  }
  fs.writeFileSync(p, html);
};

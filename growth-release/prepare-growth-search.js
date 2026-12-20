"use strict";

const fs = require("node:fs");
const path = require("node:path");
const offers = require("../build/scripts/website-offer-config.js");
const origin = "https://wafasmart.tech";
const entity = origin + "/#organization";
const seoIdentity = Object.freeze({
  "@type": "Organization",
  "@id": entity,
  name: "WAFA Smart Tech",
  url: origin + "/",
  telephone: "+92 324 6627054",
  email: "devcommunitypk@gmail.com",
  description: "Website development, custom software, ERP and business automation from Pakistan, with remote delivery for Saudi Arabia and the UAE.",
  areaServed: ["Pakistan", "Saudi Arabia", "United Arab Emirates"],
  // Official social profiles are intentionally deferred pending owner confirmation.
  sameAs: [],
});
const privatePaths = ["/admin.html", "/offline.html"];
const managedBots = new Set(["*", "googlebot", "bingbot", "gptbot", "oai-searchbot",
  "google-extended", "claudebot", "claude-searchbot", "claude-user", "perplexitybot", "applebot-extended"]);

function robots(input) {
  return input.trimEnd().split(/\n\s*\n/).map(group => {
    const agents = [...group.matchAll(/^\s*User-agent:\s*([^\s#]+)/gmi)].map(m => m[1].toLowerCase());
    if (!agents.length || !agents.every(a => managedBots.has(a))) return group;
    const lines = group.split("\n");
    const sitemapIndex = lines.findIndex(line => /^\s*Sitemap:/i.test(line));
    const missing = privatePaths.filter(entry => !lines.some(line => line.trim().toLowerCase() === ("disallow: " + entry)));
    lines.splice(sitemapIndex < 0 ? lines.length : sitemapIndex, 0, ...missing.map(entry => "Disallow: " + entry));
    return lines.join("\n");
  }).join("\n\n") + "\n";
}

const linkedPages = [
  ["Website design and development", "/website-design.html"],
  ["Website development in Pakistan", "/web-development-pakistan.html"],
  ["Saudi Arabia website design", "/website-design-saudi-arabia.html"],
  ["Dubai and UAE web development", "/web-development-company-dubai-uae.html"],
  ["Compare Pakistan website packages", "/affordable-web-development-packages-pakistan.html"],
  ["Pricing and service scope", "/pricing.html"],
  ["Service directory", "/services.html"],
  ["Verified work and clearly labeled demos", "/portfolio.html"],
  ["Written terms", "/terms.html"],
  ["Contact and request a written quote", "/contact.html"],
  ["Sitemap", "/sitemap.xml"],
];
function aiSummary(dist, extended) {
  const links = linkedPages.filter(([, url]) => fs.existsSync(path.join(dist, url)));
  return [
    "# WAFA Smart Tech",
    "",
    "> WAFA Smart Tech builds websites, custom software, mobile apps, enterprise management systems and automation. Based in Pakistan and serving businesses remotely in Saudi Arabia and the UAE.",
    "",
    "## Packages in Pakistan",
    "",
    ...offers.plans.map(item => {
      const detail = offers.neutralSummary[item.id]?.[0] ??
        (item.id === "management" ? "30–40 pages plus an ERP for one business." : "Website, management system and Windows app.");
      const target = fs.existsSync(path.join(dist, item.path)) ? " " + origin + item.path : "";
      return "- " + item.title + ": PKR " + item.price.toLocaleString("en-PK") + ". " + detail + target;
    }),
    "",
    "First-year hosting and eligible-domain promotions have published conditions. Check the pricing page for current availability, renewal terms and the offer cutoff. Domain registration is separate on Starter. API, payment integrations, advanced SEO and other custom work are quoted in writing.",
    "For Saudi Arabia and the UAE, request a written quote for your scope and currency. This does not imply a local office.",
    "",
    "## Find verified information",
    "",
    ...links.map(([label, url]) => "- [" + label + "](" + origin + url + ")"),
    ...(extended ? ["", "## What to include when requesting a quote", "",
      "Share your market, language, site type, page count, admin needs and any booking, integrations or reporting requirements. Ask for a written breakdown of deliverables, exclusions, setup and renewal costs. A demo illustrates a workflow and is not proof of a production integration."] :
      ["- [Extended business summary](" + origin + "/llms-full.txt)"]),
    "",
    "Studio: Wafa Technology, 20 km Lahore–Sharqpur Road, Dhamke, Lahore, Pakistan.",
    "WhatsApp: https://wa.me/" + offers.phone,
    "Email: " + seoIdentity.email,
    "",
  ].join("\n");
}

function normalizeEntity(html) {
  const end = html.search(/<\/head>/i);
  if (end < 0) return html;
  let hasOrg = false;
  let head = html.slice(0, end).replace(/(<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,
    (whole, open, raw, close) => {
      let graph;
      try { graph = JSON.parse(raw); } catch { return whole; }
      let changed = false;
      const visit = n => {
        if (Array.isArray(n)) { n.forEach(visit); return; }
        if (!n || typeof n !== "object") return;
        if (n["@graph"]) visit(n["@graph"]);
        for (const field of ["provider", "publisher", "about"]) {
          const ref = n[field];
          if (ref && typeof ref === "object" && !Array.isArray(ref) &&
              Object.keys(ref).length === 1 && ref["@id"] === origin + "/#business") {
            ref["@id"] = entity;
            changed = true;
          }
        }
        const types = [n["@type"]].flat();
        const company = [entity, origin + "/#business"].includes(n["@id"]) ||
          (types.includes("Organization") && /^wafa smart tech$/i.test(n.name ?? ""));
        if (!company || !types.includes("Organization")) return;
        hasOrg = true;
        for (const [key, value] of Object.entries(seoIdentity)) {
          if (key === "@type" || key === "sameAs") continue;
          if (JSON.stringify(n[key]) !== JSON.stringify(value)) { n[key] = value; changed = true; }
        }
        if (Array.isArray(n.sameAs)) {
          const kept = n.sameAs.filter(link => typeof link === "string" && !/^https?:\/\/(?:www\.)?wafasmart\.tech\/?$/i.test(link));
          if (kept.length !== n.sameAs.length) {
            if (kept.length) n.sameAs = kept; else delete n.sameAs;
            changed = true;
          }
        }
      };
      visit(graph);
      return changed ? open + JSON.stringify(graph).replaceAll("<", "\\u003c") + close : whole;
    });
  if (!hasOrg && !head.includes('id="wafa-search-organization"')) {
    const { sameAs, ...identity } = seoIdentity;
    head += '<script type="application/ld+json" id="wafa-search-organization">' +
      JSON.stringify({ "@context":"https://schema.org", ...identity }).replaceAll("<", "\\u003c") + "</script>\n";
  }
  return head + html.slice(end);
}

function removeUnverifiedComparison(html) {
  // Keep the actual listed price and layout, but remove unsubstantiated reference prices.
  return html.replace(/(<p class="w-pkg-price">)\s*<em class="w-off"[^>]*>[^<]*<\/em>\s*<del[^>]*>[^<]*<\/del>/gi, "$1")
    .replace(/ \(flat 80% off the standard PKR [0-9,]+\)/gi, "");
}

function prepareGrowthSearch(dist) {
  const robotsFile = path.join(dist, "robots.txt");
  fs.writeFileSync(robotsFile, robots(fs.readFileSync(robotsFile, "utf8")));
  for (const [file, extended] of [["llms.txt", false], ["llms-full.txt", true]]) {
    fs.writeFileSync(path.join(dist, file), aiSummary(dist, extended), "utf8");
  }
  for (const url of ["index.html", "about.html", "contact.html", "pricing.html", "ur/pricing.html", "ur/contact.html", "ur/about.html", "ur/index.html", "website-design-saudi-arabia.html",
    "web-development-company-dubai-uae.html", "web-development-lahore.html", "web-development-company-riyadh-saudi-arabia.html"]) {
    const filename = path.join(dist, url);
    if (!fs.existsSync(filename)) continue;
    const html = fs.readFileSync(filename, "utf8");
    if (/<meta\b[^>]*name=["']robots["'][^>]*\bnoindex\b/i.test(html)) continue;
    const updated = normalizeEntity(url.endsWith("pricing.html") ? removeUnverifiedComparison(html) : html);
    if (updated !== html) fs.writeFileSync(filename, updated, "utf8");
  }
}
module.exports = Object.assign(prepareGrowthSearch, { robots, normalizeEntity, aiSummary, removeUnverifiedComparison });

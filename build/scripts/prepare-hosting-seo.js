"use strict";

const fs = require("node:fs");
const path = require("node:path");
const syncSitemap = require("./sync-sitemap.js");
const prepareSearchLinks = require("./prepare-search-links.js");

const dist = path.resolve(__dirname, "../../dist");
const prepareWebsiteOffer = require("./prepare-website-offer.js");
const packageLink = '<a href="/affordable-web-development-packages-pakistan.html">Compare affordable website packages in Pakistan</a>';

function addPackageLink(relativePath, sectionClass) {
  const file = path.join(dist, relativePath);
  const html = fs.readFileSync(file, "utf8");
  if (html.includes(packageLink)) return;
  const section = `<section class="${sectionClass}" aria-label="Website package comparison"><p>${packageLink}</p></section>\n`;
  if (!html.includes("</main>")) throw new Error("The service page is missing its main section: " + relativePath);
  fs.writeFileSync(file, html.replace("</main>", section + "</main>"));
}

function ensureSearchCrawlerRules() {
  const file = path.join(dist, "robots.txt");
  const original = fs.readFileSync(file, "utf8");
  const groups = [["Bingbot"], ["Claude-SearchBot", "Claude-User"]];
  const missingGroups = groups.map(group => group.filter(agent =>
    !original.split("\n").some(line => line.trim().toLowerCase() === "user-agent: " + agent.toLowerCase())
  )).filter(group => group.length);
  if (!missingGroups.length) return;
  const blocks = missingGroups.map(group => [
    ...group.map(agent => "User-agent: " + agent),
    "Allow: /",
    "Disallow: /admin.html",
    "Disallow: /offline.html",
  ].join("\n"));
  fs.writeFileSync(file, original.trimEnd() + "\n\n" + blocks.join("\n\n") + "\n");
}

function fixSharedLanguageUrl(head) {
  const localized = [...head.matchAll(/<link\b[^>]*\bhreflang="([^"]+)"[^>]*>/gi)];
  const href = ([tag]) => tag.match(/\bhref="([^"]+)"/)?.[1];
  const english = localized.find(([, language]) => language === "en");
  const urdu = localized.find(([, language]) => language === "ur");
  if (!english || !urdu || !href(english) || href(english) !== href(urdu)) return head;
  return head.replace(urdu[0], "");
}

function prepareDirectory(directory, indexable) {
  let count = 0;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "assets") count += prepareDirectory(file, indexable);
      continue;
    }
    const route = "https://wafasmart.tech/" + path.relative(dist, file).split(path.sep).join("/");
    if (!entry.isFile() || (!file.endsWith(".html") && !indexable.has(route))) continue;
    const html = fs.readFileSync(file, "utf8");
    const headEnd = html.indexOf("</head>");
    const head = html.slice(0, headEnd);
    const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (headEnd < 0 || !indexable.has(canonical)) continue;
    const corrected = fixSharedLanguageUrl(head);
    const prepared=prepareWebsiteOffer.reconcileAnnouncement(corrected+html.slice(headEnd));
    if (prepared !== html) fs.writeFileSync(file, prepared);
    if (corrected !== head) count++;
  }
  return count;
}

function main() {
  addPackageLink("services/web-development-pakistan/index.html", "w-sec tight w-wrap");
  addPackageLink("website-design.html", "sec wrap");
  ensureSearchCrawlerRules();
  prepareSearchLinks();
  prepareWebsiteOffer(dist);
  const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
  const indexable = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url));
  const fixed = prepareDirectory(dist, indexable);
  require("./prepare-wafa-clarity")(dist);
  require("./prepare-unified-wafa-header")(dist);
  require("./prepare-pricing-card-links")(dist);
  require("./prepare-verified-wa-summary")(dist);
  require("./prepare-app-enquiries")(dist);
  syncSitemap();
  console.log(`Hosting SEO: corrected invalid Urdu alternates in ${fixed} files and checked the Pakistan packages page`);
}

main();

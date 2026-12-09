"use strict";

const fs = require("node:fs");
const path = require("node:path");
const syncSitemap = require("./sync-sitemap.js");
const prepareSearchLinks = require("./prepare-search-links.js");

const dist = path.resolve(__dirname, "../../dist");
const packagePage = path.join(dist, "affordable-web-development-packages-pakistan.html");
const packageUrl = "https://wafasmart.tech/affordable-web-development-packages-pakistan.html";
const packageTitle = "Affordable Website Packages in Pakistan | Wafa Smart Tech";
const packageDescription = "Compare Wafa Smart Tech’s Starter and Business Pro websites for Pakistani businesses. Check what is included, renewal costs and how to get a written quote.";
const quickGuide = `<section class="w3d-section w3d-section--tight" id="compare-website-packages">
<div class="w3d-wrap">
<div class="w3d-head">
<h2>Which website package should I choose?</h2>
<p>Wafa Smart Tech builds websites remotely for businesses across Pakistan. Start with the package that fits the work you need the site to do.</p>
</div>
<ul>
<li><a href="/12000-pkr-website-design-package-pakistan.html">Starter website package</a> for a business that needs a mobile-friendly site with its services and contact details.</li>
<li><a href="/business-pro-14000-pkr-website-package-pakistan.html">Business Pro website package</a> for a business that needs a larger site, WhatsApp ordering or more detailed search setup.</li>
<li><a href="/services/ecommerce-development-pakistan">Ecommerce development</a> for catalogues, checkout and order management. Request a quote that lists the payment and delivery integrations you use.</li>
</ul>
<p>Before booking, ask for a written quote that lists the pages, domain ownership, what hosting includes, renewal charges, delivery dates and post-launch support. The package price and payment terms in your quote apply to the scope you agree.</p>
<p><a href="/demos.html">See website demos</a> · <a href="/contact.html">Request a written quote</a></p>
</div>
</section>
`;

function updatePackagePage(html) {
  const headEnd = html.indexOf("</head>");
  if (headEnd === -1) throw new Error("Could not find the package page head");
  const head = html.slice(0, headEnd);
  const description = /(<meta (?:name="description"|(?:name|property)="(?:og|twitter):description") content=")[^"]*(")/g;
  const socialTitle = /(<meta (?:name|property)="(?:og|twitter):title" content=")[^"]*(")/g;
  if (!/<title>[^<]+<\/title>/.test(head) || [...head.matchAll(description)].length !== 3 ||
      [...head.matchAll(socialTitle)].length !== 2) {
    throw new Error("The package page metadata format changed");
  }
  const section = '<section class="w3d-section w3d-section--tight" id="market">';
  let body = html.slice(headEnd);
  if (!body.includes('id="compare-website-packages"')) {
    if (!body.includes(section)) throw new Error("Could not find the package comparison insertion point");
    body = body.replace(section, quickGuide + section);
  }
  return head.replace(/<title>[^<]+<\/title>/, `<title>${packageTitle}</title>`)
    .replace(socialTitle, (_, start, end) => start + packageTitle + end)
    .replace(description, (_, start, end) => start + packageDescription + end) + body;
}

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
    if (corrected === head) continue;
    fs.writeFileSync(file, corrected + html.slice(headEnd));
    count++;
  }
  return count;
}

function main() {
  const sitemapPath = path.join(dist, "sitemap.xml");
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  const indexable = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url));
  if (!indexable.has(packageUrl)) throw new Error("The Pakistan package page is missing from the sitemap");
  const current = fs.readFileSync(packagePage, "utf8");
  const improved = updatePackagePage(current);
  if (current !== improved) fs.writeFileSync(packagePage, improved);

  addPackageLink("services/web-development-pakistan/index.html", "w-sec tight w-wrap");
  addPackageLink("website-design.html", "sec wrap");
  ensureSearchCrawlerRules();
  prepareSearchLinks();
  const fixed = prepareDirectory(dist, indexable);
  syncSitemap();
  console.log(`Hosting SEO: corrected invalid Urdu alternates in ${fixed} files and checked the Pakistan packages page`);
}

main();

"use strict";

const fs = require("node:fs");
const path = require("node:path");

const dist = path.resolve(__dirname, "../../dist");
const packagePath = "/affordable-web-development-packages-pakistan.html";
const origin = "https://wafasmart.tech";

const links = [
  ["recovery.html", "sec wrap", "/hacked-website-recovery.html", "Website and WordPress recovery service"],
  ["expertise.html", "w-sec tight w-wrap", "/paid-ads-management.html", "Meta, Google and TikTok ads management"],
  ["tools/index.html", "wrap", "/tools/html-to-pdf", "Convert HTML to PDF"],
  ["services/zatca-erp-saudi-arabia/index.html", "w-sec tight w-wrap", "/custom-erp-zatca.html", "Custom ERP and ZATCA e-invoicing options"],
];

function update(file, transform) {
  const filename = path.join(dist, file);
  const current = fs.readFileSync(filename, "utf8");
  const updated = transform(current);
  if (updated !== current) fs.writeFileSync(filename, updated);
}

function normalizeUrduHome() {
  for (const file of ["index.html", "ur/index.html"]) {
    update(file, html => {
      const end = html.indexOf("</head>");
      if (end < 0) throw new Error("Missing homepage head: " + file);
      const head = html.slice(0, end).replaceAll(origin + '/ur/"', origin + '/ur"');
      return head + html.slice(end);
    });
  }
}

function addRelatedLinks() {
  for (const [file, sectionClass, url, title] of links) {
    update(file, html => {
      const tag = `<a href="${url}">${title}</a>`;
      if (html.includes(tag)) return html;
      if (!html.includes("</main>")) throw new Error("Missing page main section: " + file);
      const paragraph = `<section class="${sectionClass}" aria-label="Related page"><p>${tag}</p></section>\n`;
      return html.replace("</main>", paragraph + "</main>");
    });
  }
}

function addPackageReference() {
  update("llms.txt", text => {
    const entry = `- **Affordable website packages in Pakistan:** ${origin}${packagePath} — compare Starter and Business Pro websites, scope, renewal questions and written quotes.\n`;
    if (text.includes(entry.trimEnd())) return text;
    const nextEntry = "- **Pricing page:**";
    if (!text.includes(nextEntry)) throw new Error("Missing pricing section in llms.txt");
    return text.replace(nextEntry, entry + nextEntry);
  });
}

module.exports = function prepareSearchLinks() {
  normalizeUrduHome();
  addRelatedLinks();
  addPackageReference();
};

"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const prepare = require("./prepare-growth-search.js");

test("crawler groups inherit intended private exclusions without changing unrelated rules", () => {
  const before = "User-agent: Googlebot\nAllow: /\n\nUser-agent: Other\nDisallow: /\n\nUser-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: https://wafasmart.tech/sitemap.xml\n";
  const out = prepare.robots(before);
  assert.equal(prepare.robots(out), out);
  assert.match(out, /Googlebot\nAllow: \/\nDisallow: \/admin.html\nDisallow: \/offline.html/);
  assert.match(out, /User-agent: Other\nDisallow: \/\n\n/);
  assert.equal(out.match(/Disallow: \/admin.html/g).length, 2);
});

test("canonical organization and provider are consistent, without rewriting visible HTML", () => {
  const input = '<head><script type="application/ld+json">{"@graph":[{"@type":"Organization","name":"Wafa Smart Tech","sameAs":["https://wafasmart.tech"]},{"@type":"Service","provider":{"@id":"https://wafasmart.tech/#business"}}]}</script></head><main data-effect="3d">Original</main>';
  const output = prepare.normalizeEntity(input);
  assert.equal(prepare.normalizeEntity(output), output);
  const graph = JSON.parse(output.match(/json">([^<]+)/)[1])["@graph"];
  assert.equal(graph[0]["@id"], "https://wafasmart.tech/#organization");
  assert.equal(graph[1].provider["@id"], graph[0]["@id"]);
  assert.equal(graph[0].sameAs, undefined);
  assert.ok(output.endsWith('<main data-effect="3d">Original</main>'));
});

test("profiles are valid for pages without their own organization", () => {
  const result = prepare.normalizeEntity('<head><title>Contact</title></head><main>Contact</main>');
  assert.equal(result.match(/#organization/g).length, 1);
  assert.equal(prepare.normalizeEntity(result), result);
});

test("AI summaries separate the two PKR20k packages, avoid false claims and missing routes", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wafa-search-"));
  try {
    fs.writeFileSync(path.join(dir, "pricing.html"), "");
    const summary = prepare.aiSummary(dir, true);
    assert.match(summary, /40-Page Website: PKR 20,000/);
    assert.match(summary, /Website \+ Management System: PKR 20,000/);
    assert.match(summary, /Domain registration is separate on Starter/);
    assert.match(summary, /https:\/\/wafasmart.tech\/pricing.html/);
    assert.doesNotMatch(summary, /ZATCA|certified|80%|zero advance|\/contact.html/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("compare-at badges removed without changing actual package price", () => {
  const source = '<p class="w-pkg-price"><em class="w-off" dir="auto">80% OFF</em><del dir="auto">PKR 125,000</del><b>PKR 25,000</b></p>';
  assert.equal(prepare.removeUnverifiedComparison(source), '<p class="w-pkg-price"><b>PKR 25,000</b></p>');
});

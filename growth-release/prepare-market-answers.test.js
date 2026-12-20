"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const prepare = require("./prepare-market-answers");
const fixtureDir = process.env.WAFA_MARKET_SOURCE || path.join(__dirname, "fixture");
const pages = ["web-development-lahore.html", "website-design-saudi-arabia.html", "web-development-company-dubai-uae.html"];

const source = route => fs.readFileSync(path.join(fixtureDir, route), "utf8");
const allMatches = (input, re) => [...input.matchAll(re)].map(([match]) => match);
const stableParts = [
  /<h1\b[^>]*>[^]*?<\/h1>/g,
  /<link rel="canonical"[^>]*>/g,
  /<link rel="alternate"[^>]*>/g,
  /<script\b[^>]*>[^]*?<\/script>/g,
  /<details\b[^>]*>[^]*?<\/details>/g,
  /href="https:\/\/wa\.me\/[^"]+"/g,
  /<header\b[^>]*>[^]*?<\/header>/g,
  /<footer\b[^>]*>[^]*?<\/footer>/g,
  /<article class="price3d"[^>]*>[^]*?<\/article>/g,
  /<img\b[^>]*>/g,
];
for (const route of pages) {
  test(`${route} adds an accessible comparison without changing existing controls or pricing cards`, () => {
    const input = source(route);
    const output = prepare.transform(input, route);
    assert.notEqual(output, input);
    assert.equal(allMatches(output, /<table\b/g).length, allMatches(input, /<table\b/g).length + 1);
    assert.equal(allMatches(output, /id="compare-market-options"/g).length, 1);
    assert.match(output, /<h2 id="compare-market-title">[^<]+\?<\/h2>/);
    assert.match(output, /<caption>[^<]+<\/caption>/);
    assert.equal(allMatches(output, /scope="col"/g).length - allMatches(input, /scope="col"/g).length, 2);
    assert.ok(allMatches(output, /scope="row"/g).length - allMatches(input, /scope="row"/g).length >= 3);
    assert.match(output, /<h1>[^<]+<\/h1><p>WAFA Smart Tech/);
    assert.equal(prepare.transform(output, route), output);
    for (const expression of stableParts) assert.deepEqual(allMatches(output, expression), allMatches(input, expression), String(expression));
    if (route.includes("lahore")) {
      assert.match(output, /PKR 12,000 for 5–10 pages, with first-year hosting during the published offer; domain registration is separate/);
    } else {
      const insertedArabic = output.match(/<section class="w3d-section" id="arabic" lang="ar" dir="rtl">[^]*?<\/section>/)[0];
      assert.ok((insertedArabic.match(/<h3>/g) || []).length >= 2);
      assert.equal(allMatches(output, /\b(?:SAR|AED)\s*\d/g).length, allMatches(input, /\b(?:SAR|AED)\s*\d/g).length);
    }
  });
}

test("unknown and private routes are left byte-identical", () => {
  const input = '<!DOCTYPE html><html lang="en"><h1>Private demo</h1></html>';
  for (const route of ["index.html", "admin.html", "demo4/index.html", "ar/index.html"]) {
    assert.equal(prepare.transform(input, route), input);
  }
});

test("changes are preflighted before writing any file", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wafa-market-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const page of pages) fs.writeFileSync(path.join(dir, page), source(page));
  const badFile = path.join(dir, pages[2]);
  fs.writeFileSync(badFile, "no expected anchor");
  assert.throws(() => prepare(dir), /Expected first buyer paragraph/);
  assert.equal(fs.readFileSync(path.join(dir, pages[0]), "utf8"), source(pages[0]));
  fs.writeFileSync(badFile, source(pages[2]));
  prepare(dir);
  const first = fs.readFileSync(badFile, "utf8");
  prepare(dir);
  assert.equal(fs.readFileSync(badFile, "utf8"), first);
});

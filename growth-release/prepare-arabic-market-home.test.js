"use strict";
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const prepare = require("./prepare-arabic-market-home");
const root = process.env.WAFA_MARKET_SOURCE;
if (!root) throw new Error("Set WAFA_MARKET_SOURCE to the exact pre-change public dist directory");
const source = fs.readFileSync(path.join(root, "ar", "index.html"), "utf8");

test("Arabic landing retains existing real card URLs and help scripts", () => {
  const html = prepare.transform(source);
  assert.match(html, /<html lang="ar" dir="rtl">/);
  assert.match(html, /<body dir="rtl">/);
  assert.doesNotMatch(html, /src="\/assets\/js\/i18n.js"/);
  assert.match(html, /src="\/assets\/js\/main.js"/);
  assert.match(html, /src="\/assets\/js\/3d.js"/);
  const addresses = body => [...body.matchAll(/href="(\/ar\/[^"/]+\/[^"]+\.html)"/g)].map(x=>x[1]);
  assert.deepEqual(addresses(html), addresses(source));
  assert.match(html, /aria-label="التنقّل الرئيسي"/);
  assert.equal(prepare.transform(html), html);
});

test("Arabic landing no longer promises blanket prices or compliance", () => {
  const html = prepare.transform(source);
  assert.doesNotMatch(html, /أسعار ثابتة|متوافق مع ZATCA|3 نماذج مجانية/);
  assert.match(html, /نعمل عن بُعد من باكستان/);
  const links = [...html.matchAll(/href="(https:\/\/wa\.me\/923246627054\?text=[^"]+)"/g)].map(x=>new URL(x[1]));
  assert.ok(links.length && links.every(x => x.searchParams.get("text").startsWith("السلام عليكم")));
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  for (const [, json] of blocks) assert.doesNotThrow(() => JSON.parse(json));
});

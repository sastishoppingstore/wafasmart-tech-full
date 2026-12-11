"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const make = require("./offer-pages.js");
const cfg = require("./website-offer-config.js");
const dir = process.argv[2] || path.resolve(__dirname,"../../dist");
const read = s => fs.readFileSync(path.join(dir,s),"utf8");
const paths = [cfg.hub,...cfg.plans.map(p=>p.path)];
const origin = "https://wafasmart.tech";
const xml=read("sitemap.xml");
for (const route of paths) {
  const html=read(route);
  assert(html.includes('<link rel="canonical" href="'+origin+route+'">'),route);
  const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(urls.filter(u=>u===origin+route).length,1,route);
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) JSON.parse(m[1]);
}
for (const f of ["index.html","ur/index.html","pricing.html","ur/pricing.html"]) {
  const h=read(f);
  const segment=h.match(/<section class="w-sec tight wa-packs"[^]*?<\/section>/)?.[0];
  assert(segment && (h.match(/id="website-packages"/g)||[]).length===1,f);
  assert(!/Every website is responsive, SEO-ready and includes a free domain/i.test(h),f);
  assert(!h.includes('id="ai-pricing"'),f);
  assert(segment.includes(".online, .store, .site, .shop, .pro"), f);
  assert(segment.includes("1 February 2027"),f);
  for (const p of cfg.plans) {
    assert(segment.includes('href="'+p.path+'"'),p.title);
    const draft = [...segment.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(m=>new URL(m[1]))
      .find(u=>u.searchParams.get("text")?.includes(p.title+" package"));
    assert(draft && draft.pathname==="/"+cfg.phone,p.title);
    assert(draft.searchParams.get("text").includes(p.price.toLocaleString("en-PK")),p.title);
  }
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),"wafa-offer-test-"));
try {
  const files=make(tmp,{...cfg,today:"2027-02-01"});
  assert.equal(files.length,6);
  const starter=fs.readFileSync(path.join(tmp,cfg.plans[0].path),"utf8");
  assert(/Domain not included|Domain registration is separate/i.test(starter));
  const business=()=>fs.readFileSync(path.join(tmp,cfg.plans[1].path),"utf8");
  assert(business().includes(".com"));
  assert(business().includes("2,000"));
  make(tmp,{...cfg,today:"2027-02-02"});
  assert(/ended|current hosting and domain/i.test(business()));
  assert(!/\.com costs PKR 2,000/.test(business()));
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
console.log("PASS: 6 package pages, 4 localized entry pages, 5 distinct quote drafts, sitemap and offer cutoff");

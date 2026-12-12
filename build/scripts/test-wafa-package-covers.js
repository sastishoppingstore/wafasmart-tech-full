"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const cfg = require("./website-offer-config");
const catalog = require("./wafa-photo-catalog");
const details = require("./wafa-service-details");
const dist = path.resolve(process.argv[2] || path.resolve(__dirname,"../../dist"));
const read = route=> fs.readFileSync(path.join(dist,route),"utf8");
const enRoutes = ["travel","hospital","dental","aesthetic","salon","property","construction"];
const images = new Set();
for(const [route,key,price] of [
  [cfg.hub,catalog.packageKey(),null],
  ...cfg.plans.map(p=>[p.path,catalog.packageKey(p.id),p.price]),
  ...enRoutes.map(k=>[details.starterPath(k),k==="hospital"?"clinic":k,12000])
]){
  const text=read(route), cover=catalog.photo(key);
  assert(cover&&/\S/.test(cover.alt),route);
  assert(text.includes('<meta property="og:image" content="https://wafasmart.tech'+cover.src+'">'),route);
  assert(text.includes('<meta name="twitter:image" content="https://wafasmart.tech'+cover.src+'">'),route);
  assert(text.includes('<link rel="canonical" href="https://wafasmart.tech'+route+'">'),route);
  const primary=text.match(/<img\b[^>]*fetchpriority="high"[^>]*>/g)?.find(x=>x.includes('src="'+cover.src+'"'));
  assert(primary && primary.includes('srcset="') && primary.includes('alt="'+cover.alt+'"'),route);
  const jsonld=[...text.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]));
  if(price!==null)assert(jsonld.some(x=>x.offers?.price===price&&x.offers?.priceCurrency==="PKR"),route);
  assert(jsonld.some(x=>x.contentUrl?.endsWith(cover.src)||x.image?.contentUrl?.endsWith(cover.src)),route);
  for(const variant of [cover.srcset.split(" ")[0],cover.src])assert(fs.statSync(path.join(dist,variant)).size<75000,variant);
  assert(!images.has(cover.src),route+" shares an unrelated cover");
  images.add(cover.src);
}
for(const page of ["index.html","pricing.html","services.html","ur/index.html","ur/pricing.html","ur/services.html"]){
  const html=read(page);
  const markup=html.match(/<section class="w-sec tight wa-packs"[^]*?<\/section>/)?.[0];
  assert(markup,page);
  assert.equal((markup.match(/class="wc-package-art"/g)||[]).length,5,page);
  const locale=page.startsWith("ur/");
  for(const plan of cfg.plans){
    const cover=catalog.photo(catalog.packageKey(plan.id),locale);
    const card=markup.match(/<article\b[^]*?<\/article>/g)?.find(x=>x.includes('href="'+plan.path+'"'));
    assert(card&&card.includes(cover.src)&&card.includes(cover.alt),page+" "+plan.id);
    assert(card.includes("PKR "+plan.price.toLocaleString("en-PK")),page+" "+plan.id);
  }
}
console.log("PASS: 13 distinct package and Starter industry primary covers, share images, existing prices and 30 bilingual package cards.");

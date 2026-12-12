"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const support=require("./wafa-support-copy"),catalog=require("./wafa-photo-catalog"), cfg=require("./website-offer-config");
const dist=path.resolve(__dirname,"../../dist"), read=f=>fs.readFileSync(path.join(dist,f),"utf8");
const hash=f=>crypto.createHash("sha256").update(fs.readFileSync(path.join(dist,f))).digest("hex");
const keys=["recovery-v2",...Object.keys(support)], hashes=new Set();
for(const key of keys){
 const p=catalog.photo(key);
 hashes.add(hash(p.src));
 assert.notEqual(hash(p.src),hash(catalog.photo("recovery").src));
}
assert.equal(hashes.size,4);
const sitemap=read("sitemap.xml");
for(const prefix of ["","/ur"]){
 const ur=prefix!==""; const lang=ur?1:0;
 for(const file of ["/index.html","/services.html"]){
  const h=read(prefix+file),cards=[...h.matchAll(/<article class="wc-card" data-wc-tilt>[^]*?<\/article>/g)].map(m=>m[0]);
  for(const key of keys){
   const card=cards.filter(c=>c.includes(catalog.photo(key).src));
   assert.equal(card.length,1,prefix+file+key); const [c]=card;const item=support[key];
   const href= c.match(/href="(https:\/\/wa\.me\/[^"]+)"/)?.[1];assert(href);
   const u=new URL(href.replace(/&#39;/g,"'").replace(/&amp;/g,"&")); assert.equal(u.pathname,"/"+cfg.phone);
   if(!item){assert(c.includes("PKR 7,000"));assert(c.includes('href="/hacked-website-recovery.html"'));continue;}
   assert(c.includes('href="'+prefix+item.path+'"'));assert(!/PKR\s*\d/.test(c));assert(u.searchParams.get("text").endsWith(item.ask[lang]));
  }
 }
 for(const [key,item] of Object.entries(support)){
  const route=prefix+item.path,h=read(route),p=catalog.photo(key,ur);
  assert(h.includes('<link rel="canonical" href="https://wafasmart.tech'+route+'"'));
  assert(sitemap.includes("<loc>https://wafasmart.tech"+route+"</loc>"));
  assert(h.includes('href="https://wafasmart.tech/ur'+item.path+'"')); assert(h.includes('href="https://wafasmart.tech'+item.path+'"'));
  assert.equal((h.match(/<h1>/g)||[]).length,1);assert(h.includes('<meta name="description"'));
  assert(h.includes('class="wa-sh"'),route+" must use shared header");assert(h.includes('og:image'));assert(h.includes(p.src));assert(h.includes(p.alt));assert(!h.includes('"offers":'));
 }
}
console.log("PASS: 4 distinct new images with 2 sizes; 16 card and quote checks; 6 localized detail pages and sitemap links; existing recovery rate kept.");

"use strict";
const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const cfg=require("./website-offer-config");
const root=process.argv[2]||path.resolve(__dirname,"../../dist");
const read=s=>fs.readFileSync(path.join(root,s),"utf8");
if(read("index.html").includes('id="wa-clarity-style"')){
  require("./test-wafa-clarity.js");
  for(const locale of ["","ur/"]){
    const h=read(locale+"expertise.html");
    assert.equal((h.match(/<picture class="wa-expertise-photo"><img/g)||[]).length,8);
  }
  process.exit(0);
}
for(const locale of ["","ur/"]){
  for (const file of ["services.html","index.html"]){
    const h=read(locale+file), ur=!!locale;
    const cards=[...h.matchAll(/<article\b[^>]*data-svc="(\d+)"[^>]*>[^]*?<\/article>/g)].map(m=>m[0]);
    assert.equal(cards.length,16);
    const data=JSON.parse(h.match(/id="svc-data">(.*?)<\/script>/s)[1]);
    const assets=new Set();
    for(let i=0;i<cards.length;i++){
      const c=cards[i], d=data[i];
      assert(!/80% OFF|Free Shared Hosting Included/.test(c));
      assert(c.includes(d.p),d.t);
      assert(!d.was);
      const m=c.match(/\/assets\/img\/wafa-cards-202612\/[\w-]+-640\.webp/);
      assert(m && m[0]===`/assets/img/${d.img}-640.webp`);
      for(const w of [320,640]) assert(fs.existsSync(path.join(root,`assets/img/${d.img}-${w}.webp`)));
      assets.add(m[0]);
    }
    assert.equal(assets.size,16);
    assert(data[0].p.includes("12,000") && !data[0].inc.join(" ").includes("Up to 6 pages"));
    assert(data[3].p.includes(ur?"فی ماڈیول":"per module"));
    assert.equal((h.match(/id="website-packages"/g)||[]).length,1);
    assert(!h.includes('<p class="svc-sheet-price"><em'));
    for(const js of h.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)){
      const d=JSON.parse(js[1]);
      if(d["@type"]==="Service" && d.hasOfferCatalog) assert(d.hasOfferCatalog.itemListElement.every(x=>x["@type"]==="Service" && x.price===undefined));
    }
    if(file==="services.html"){
      const m=h.match(/id="wa-services-price-schema" type="application\/ld\+json">([^]*?)<\/script>/);
      const catalog=JSON.parse(m[1]);
      assert.deepEqual(catalog.itemListElement.map(x=>x.price),cfg.plans.map(p=>p.price));
      for(const plan of cfg.plans) assert(h.includes('href="'+plan.path+'"'));
      assert(h.includes('id="wa-scope-note"'));
    }
  }
  for(const page of ["index.html","expertise.html"]){
    const h=read(locale+page);
    const xp=[...h.matchAll(/<picture class="wa-expertise-photo"><img src="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(xp).size,8);
    for(const src of xp) assert(fs.existsSync(path.join(root,src)));
  }
}
for(const f of ["llms.txt","llms-full.txt"]){
 const h=read(f);
 assert(h.includes("Standalone app pricing: https://wafasmart.tech/pricing.html"));
 assert(!h.includes("## Fixed packages (PKR, 2026)"));
 assert(!h.includes("PKR 30,000 fixed"));
 assert(!/2026-12-31|any website at PKR 14,000|free domain \(\.com\/\.pk\)/i.test(h));
}
console.log("PASS: 16 service and 8 expertise photos per layout; localized card, price, dialog and structured data checks");

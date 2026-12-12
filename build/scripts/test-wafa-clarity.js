"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {rows,clients}=require("./prepare-wafa-clarity");
const dist=process.argv[2]||path.join(__dirname,"../../dist");
const read=f=>fs.readFileSync(path.join(dist,f),"utf8");
const heads=["studio-home","services","website-packages","about","why-choose-us","expertise","team","demos","clients","reviews","tools","contact"];
for(const loc of ["","ur/"]){
 const home=read(loc+"index.html"),services=read(loc+"services.html");
 for(const h of [home,services]){
  assert(h.includes('id="wa-sh-header"') || /<header class="wa-sh"/.test(h));
  assert(h.includes('hreflang="ur"'));
  assert.equal((h.match(/class="wc-package-art"/g)||[]).length,5);
  assert.equal((h.match(/id="website-packages"/g)||[]).length,1);
  assert(!h.replace(/<script[^]*?<\/script>/g,"").includes("The first-year promotion has ended")||new Date()>new Date("2027-02-01T19:00:00Z"));
  const main=h.match(/<main id="main"[^>]*>([^]*?)<\/main>/)[1];
  for(const c of main.matchAll(/<article class="wc-card"[^]*?<\/article>/g))assert(/<img src="\/assets\/img\/wafa-(?:work-v4|editorial-v5|client-previews-v4)\/[^"]+"[^>]* alt="[^"]+"/.test(c[0]));
 }
 let offset=-1;
 for(const id of heads){const i=home.indexOf('id="'+id+'"');assert(i>offset,id);offset=i}
 const demos=home.match(/<section class="wc-zone" id="demos">[^]*?<\/section>/)?.[0];
 assert(demos && ["/demo4/","/demo30/","/demo40/"].every(link=>demos.includes('href="'+link+'"')));
 assert.equal((home.match(/class="wh-person"/g)||[]).length,4);
 assert(home.includes('href="/'+loc+'team.html#jamshaid-rana"'));
 assert(!/best rated|5 out of 5|Founder of (?:BrightSmile|Raza Traders)/i.test(home.match(/id="reviews"[^]*?<\/section>/)?.[0]||""));
 assert(home.includes('id="wh-home-sections"')&&!services.includes('id="wh-home-sections"'));
 const clientSection=home.match(/<section class="wc-zone" id="clients">[^]*?<\/section>/)?.[0];
 assert(clientSection && !clientSection.includes('id="demos"')&&!clientSection.includes("<img"),"real clients must remain live, not screenshots");
 assert.equal((services.match(/<article class="wc-card"/g)||[]).length,rows.length);
 assert.equal((home.match(/class="wc-card wc-client-card"/g)||[]).length,7);
 assert.equal((home.match(/data-wc-client-preview="https:/g)||[]).length,4);
 assert(!home.includes("wafa-client-previews-v4"));
 assert.equal((home.match(/wc-btn wc-full-card-link/g)||[]).length,rows.length);
 for(const [key,name,,, ,url] of clients){
  assert(home.includes('href="'+url+'"'),name);
  assert(home.includes('href="'+url+'" target="_blank"'),name);
 }
}
for(const f of ["tools/index.html","tools/age-calculator.html","tools/merge-pdf.html","services/ecommerce-development-pakistan/index.html","12000-pkr-hospital-website-pakistan.html","12000-pkr-dental-clinic-website-pakistan.html"]){
 const h=read(f);assert(/<header class="wa-sh"/.test(h),f);
 if(f.startsWith("services/")) assert(h.includes('id="wc-product-image"'),f);
}
assert(!read("demo4/index.html").includes('id="wa-sh-style"'));
console.log("PASS: ordered home in both languages, all service covers, 5 package images/quotes, 7 live sites, and shared tool navigation");
const location=require("./wafa-location");
for (const loc of ["","ur/"]){
 for (const page of ["index.html","services.html","contact.html"]){
  const f=loc+page,h=read(f);
  assert(!h.includes("Lahore-Sharqpur%20Road%20near%2020%20km"),f);
  assert(!h.includes("3FeEcQ9P57eWiwHk9"),f);
  assert(h.includes('href="'+location.listing+'"'),f);
  assert.equal((h.match(/src="https:\/\/www\.google\.com\/maps\/embed\?pb=/g)||[]).length,1,f);
  assert(h.includes(loc ? location.addressUr : location.addressEn),f);
  if(page==="index.html"){
   assert(h.includes('"hasMap":"'+location.listing+'"'),f);
   assert(h.includes('"postalCode":"39461"'),f);
   assert(!h.includes('id="visit-us"'),f);
  }
 }
}

const {starterPath,industries}=require("./wafa-service-details");
const urls=new Set(rows.map(r=>r[6]));
assert.equal(urls.size,rows.length);
const sitemap=read("sitemap.xml");
for(const row of rows){
 const url=row[6],f=fs.existsSync(path.join(dist,url)) && fs.statSync(path.join(dist,url)).isFile()?url:url+"/index.html";
 const h=read(f);assert(h.includes('<link rel="canonical" href="https://wafasmart.tech'+url+'"'),url);
 assert(/<header class="wa-sh"/.test(h),url);
 assert(/<meta name="description" content="[^"]+"/.test(h),url);
 assert(/og:image:alt" content="[^"]+"/.test(h),url);
 assert(h.includes(require("./wafa-cover-art").cover(row[0])),url);
 if(!url.startsWith("/12000-pkr-")&&!require("./wafa-support-copy")[row[0]]) assert(h.includes('id="wc-product-image"'),url);
}
for(const key of Object.keys(industries)){
 const url=starterPath(key),h=read(url);
 assert(h.includes("PKR 12,000")&&h.includes("Domain registration is not included"),key);
 assert(h.includes("Frequently asked questions"),key);
 assert(sitemap.includes("<loc>https://wafasmart.tech"+url+"</loc>"),key);
 assert(read("12000-pkr-website-design-package-pakistan.html").includes('href="'+url+'"'),key);
}
console.log("PASS: "+rows.length+" unique service destinations and covers, seven sector-specific Starter pages, exact bilingual Dhamke listing, seven live client links");

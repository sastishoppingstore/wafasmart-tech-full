"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {rows,clients}=require("./prepare-wafa-clarity");
const dist=process.argv[2]||path.join(__dirname,"../../dist");
const read=f=>fs.readFileSync(path.join(dist,f),"utf8");
const heads=["studio-home","services","website-packages","about","why-choose-us","expertise","team","clients","reviews","tools","contact"];
for(const loc of ["","ur/"]){
 const home=read(loc+"index.html"),services=read(loc+"services.html");
 for(const h of [home,services]){
  assert(h.includes('id="wa-sh-header"') || /<header class="wa-sh"/.test(h));
  assert(h.includes('hreflang="ur"'));
  assert.equal((h.match(/class="wc-package-art"/g)||[]).length,5);
  assert.equal((h.match(/id="website-packages"/g)||[]).length,1);
  assert(!h.replace(/<script[^]*?<\/script>/g,"").includes("The first-year promotion has ended")||new Date()>new Date("2027-02-01T19:00:00Z"));
  const main=h.match(/<main id="main"[^>]*>([^]*?)<\/main>/)[1];
  for(const c of main.matchAll(/<article class="wc-card"[^]*?<\/article>/g))assert(/<img src="\/assets\/img\/wafa-(?:work-v4|client-previews-v4)\/[^"]+"[^>]* alt="[^"]+"/.test(c[0]));
 }
 let offset=-1;
 for(const id of heads){const i=home.indexOf('id="'+id+'"');assert(i>offset,id);offset=i}
 assert.equal((services.match(/<article class="wc-card"/g)||[]).length,rows.length);
 assert.equal((home.match(/Homepage screenshot/g)||[]).length>=7,true);
 for(const [key,name,,, ,url] of clients){
  assert(home.includes('href="'+url+'"'),name);
  assert(fs.existsSync(path.join(dist,"assets/img/wafa-client-previews-v4/"+key+".webp")),name);
 }
}
for(const f of ["tools/index.html","tools/age-calculator.html","tools/merge-pdf.html","services/ecommerce-development-pakistan/index.html","hospital-website.html","industries/dental-centers.html"]){
 const h=read(f);assert(/<header class="wa-sh"/.test(h),f);
 if(!f.startsWith("tools/")) assert(h.includes('id="wc-product-image"'),f);
}
assert(!read("demo4/index.html").includes('id="wa-sh-style"'));
console.log("PASS: ordered home in both languages, 17 service covers, 5 package images/quotes, 7 real screenshots, and shared tool navigation");

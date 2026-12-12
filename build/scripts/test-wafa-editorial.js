"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const art=require("./wafa-cover-art"), catalog=require("./wafa-photo-catalog");
const dist=path.resolve(__dirname,"../../dist");
for(const key of Object.keys(catalog.rows)){
 const en=art.visual(key),ur=art.visual(key,true);
 assert(en.editorial&&ur.editorial && /\p{Script=Arabic}/u.test(ur.alt),key);
 assert(en.alt!==ur.alt&&en.description!==ur.description,key);
 assert.equal(art.cover(key),en.src);
 for(const [name,width,height] of [[en.srcset.split(" ")[0],320,180],[en.src,640,360]]){
  const img=fs.readFileSync(path.join(dist,name.slice(1)));
  assert(img.length<75000,key+" exceeds 75KB");
  assert.equal(img.toString("ascii",0,4),"RIFF",key);
  assert.equal(img.toString("ascii",8,12),"WEBP",key);
  // All assets in the delivery use the regular lossy WebP bitstream.
  assert.equal(img.toString("ascii",12,16),"VP8 ",key);
  assert.equal(img.readUInt16LE(26)&0x3fff,width,key);
  assert.equal(img.readUInt16LE(28)&0x3fff,height,key);
 }
}
for(const h of ["index.html","ur/index.html","services.html","ur/services.html"]){
 const html=fs.readFileSync(path.join(dist,h),"utf8");
 const regex=/<img src="\/assets\/img\/wafa-editorial-v5\/[^\"]+"[^>]+data-wafa-editorial[^>]*>/g;
 const pics=html.match(regex)||[];
 assert(pics.length>=23,h+" has fewer than 23 responsive service photos");
 assert(pics.every(i=>i.includes("srcset=")&&i.includes("loading=\"lazy\"")),h);
 const meta=html.match(/<script id="wc-image-catalog" type="application\/ld\+json">([^<]+)<\/script>/);
 const summaries=JSON.parse(meta[1]).itemListElement.map(x=>x.item);
 const travel=summaries.find(x=>x.contentUrl.endsWith("/travel-640.webp"));
 assert(travel && travel.description!==travel.name,h);
 if(h.startsWith("ur/"))assert(/\p{Script=Arabic}/u.test(travel.description),h);
}
console.log(`PASS: ${Object.keys(catalog.rows).length} original art concepts; ${Object.keys(catalog.rows).length*2} optimized WebP files; bilingual home/services and metadata.`);

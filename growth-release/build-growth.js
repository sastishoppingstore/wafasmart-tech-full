"use strict";
const path=require("node:path");
const dist=path.resolve(process.argv[2]??"");
if(!process.argv[2])throw new Error("Usage: node build-growth.js /path/to/copy-of-verified-dist");
for(const name of ["prepare-localized-metadata","prepare-market-answers","prepare-arabic-market-home","prepare-riyadh-quote",
 "prepare-growth-search","prepare-arabic-buyers","prepare-portfolio-cases","prepare-studio-performance","prepare-canonical-navigation"]){
  require("./"+name)(dist);
}

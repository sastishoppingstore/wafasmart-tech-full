"use strict";
const fs=require("node:fs");
const path=require("node:path");
module.exports=function prepareStudioPerformance(dist){
 // The full critical CSS for the existing homepage studio costs 9 KB raw.
 // Inlining saves the serial HTML -> CSS request without changing selectors or animation.
 const css=fs.readFileSync(path.join(dist,"studio-v1.css"),"utf8");
 if(!css.includes(".st-stage")||css.length>15000||/<\/style|url\(/i.test(css)) throw Error("Unexpected studio stylesheet; verify relative assets before inlining");
 for(const rel of ["index.html","ur/index.html"]){
   const p=path.join(dist,rel);
   const html=fs.readFileSync(p,"utf8");
   if(html.includes('id="wafa-studio-critical"'))continue;
   const link=/<link\b[^>]*\bhref="\/studio-v1\.css"[^>]*>/;
   if(!link.test(html))throw Error("Studio stylesheet not found: "+rel);
   fs.writeFileSync(p,html.replace(link,()=>'<style id="wafa-studio-critical">\n'+css+'\n</style>'),"utf8");
 }
};

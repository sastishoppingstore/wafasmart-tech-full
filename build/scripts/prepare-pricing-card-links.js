const fs=require("node:fs");
const path=require("node:path");
const {cards,css}=require("./wafa-pricing-card-links.json");
const stylePattern=/<style id="wa-pricing-card-click">[\s\S]*?<\/style>\s*/g;
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const regex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

function linkPricing(src,ur,resolveDetail,fullPricing=true) {
 const main=src.match(/<main\b[^>]*>[\s\S]*?<\/main>/);
 if (!main) throw new Error("Pricing main section not found");
 // Predeploy may retain a prior run's unrelated card body, while regenerating plan cards.
 let section=main[0].replace(/\bwa-pricing-hit /g,"");
 section=section.replace(/<(h[23])([^>]*)><a class="wa-primary" href="[^"]*">([\s\S]*?)<\/a><\/\1>/g,"<$1$2>$3</$1>");
 section=section.replace(/class="wa-primary /g,'class="');
 let packages=0;
 section=section.replace(/<article class="wa-pack-card[^"]*">[\s\S]*?<\/article>/g,block=>{
   const i=block.indexOf('class="wa-pack-links"'); if(i<0)return block;
   const end=block.slice(i).replace(/<a class="/,'<a class="wa-primary ');
   if(end===block.slice(i))throw new Error("Pricing package primary link missing");
   packages++;
   return (block.slice(0,i)+end).replace('class="wa-pack-card','class="wa-pricing-hit wa-pack-card');
 });
 if (packages!==5)throw new Error("Expected 5 core pricing packages, got "+packages);
 for (const c of fullPricing ? cards : []) {
   const re=new RegExp("<"+c.tag+"\\b([^>]*)>("+regex(esc(c.title))+"|"+regex(c.title)+")<\\/"+c.tag+">","g");
   const found=[...section.matchAll(re)];
   if (found.length!==1)throw new Error("Expected one price card title: "+c.title);
   const hit=found[0];
   const marker=section.lastIndexOf('class="'+c.kind+' w-reveal"',hit.index);
   if(marker<0)throw new Error("Price card container missing: "+c.title);
   const url=(ur?"/ur":"")+c.url;
   resolveDetail(url);
   section=section.slice(0,hit.index)+"<"+c.tag+hit[1]+"><a class=\"wa-primary\" href=\""+url+"\">"+hit[2]+"</a></"+c.tag+">"+section.slice(hit.index+hit[0].length);
   section=section.slice(0,marker)+section.slice(marker).replace('class="','class="wa-pricing-hit ');
 }
 return (src.slice(0,main.index)+section+src.slice(main.index+main[0].length))
   .replace(stylePattern,"").replace("</head>",css+"\n</head>");
}
function linkDemos(src, resolveDetail) {
 let count=0;
 const output=src.replace(/<article class="(?:wa-pricing-hit )?w-demo[^"]*"[^>]*>[\s\S]*?<\/article>/g,block=>{
  const match=block.match(/<a\b[^>]*href="(\/demo[0-9]+\/)"[^>]*>/);
  if(!match)return block; // "Request a demo" cards do not have a public destination.
  resolveDetail(match[1]);
  count++;
  const anchor=match[0].replace(/class="(?:wa-primary )?/, 'class="wa-primary ');
  if(anchor===match[0]&&!anchor.includes('class="wa-primary '))throw new Error("Demo anchor lacks a class");
  return block.replace(/class="(?:wa-pricing-hit )?w-demo/,'class="wa-pricing-hit w-demo').replace(match[0],anchor);
 });
 if(count!==9)throw new Error("Unexpected count of public demo cards: "+count);
 return output.replace(stylePattern,"").replace("</head>",css+"\n</head>");
}
const fallback=`<script id="wa-card-click-fallback">(()=>{const main=document.querySelector("#main");if(!main)return;
main.addEventListener("click",e=>{if(e.defaultPrevented||e.button!==0||!(e.target instanceof Element)||e.target.closest("a,button,summary,details,input,textarea,select,label,[role=button]"))return;
if(window.getSelection()?.toString())return;
const card=e.target.closest(".wc-card,.wa-pricing-hit"), primary=card?.querySelector(".wc-full-card-link,.wc-single-card-link,.wa-primary");if(!primary)return;
const clickable=Array.from(card.querySelectorAll("summary,a[href]:not(.wc-card-hit-overlay)")).find(a=>{const r=a.getBoundingClientRect();return r.width&&r.height&&e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;});
const link=clickable||primary;e.preventDefault();
if(link.tagName==="SUMMARY"){link.click();return;}
if(e.metaKey||e.ctrlKey){window.open(link.href,"_blank","noopener");return;}link.click();});})();</script>`;
function addFallback(src){return src.replace(/<script id="wa-card-click-fallback">[\s\S]*?<\/script>\s*/g,"").replace("</body>",fallback+"\n</body>");}
function linkClarityCards(src){
 return src.replace(/<article class="wc-card(?: [^"]*)?"[^>]*>[\s\S]*?<\/article>/g,block=>{
  block=block.replace(/<a class="wc-card-hit-overlay"[^>]*><\/a>/g,"");
  let primary=block.match(/<a\b[^>]*class="[^"]*wc-(?:full|single)-card-link[^"]*"[^>]*>/)?.[0];
  if(!primary){
    const anchors=[...block.matchAll(/<a\b[^>]*>/g)];
    if(anchors.length!==1||!anchors[0][0].includes('class="wc-btn'))return block;
    primary=anchors[0][0].replace('class="wc-btn','class="wc-btn wc-single-card-link');
    block=block.replace(anchors[0][0],primary);
  }
  const href=primary.match(/href="([^"]+)"/)?.[1];
  if(!href||!href.startsWith("/")&&!/^https:\/\//.test(href))return block;
  const external=primary.includes('target="_blank"')?' target="_blank" rel="noopener noreferrer"':"";
  return block.replace(/<\/article>$/,'<a class="wc-card-hit-overlay" aria-hidden="true" tabindex="-1" href="'+href+'"'+external+'></a></article>');
 }).replace(/(document\.querySelectorAll\("\[data-wc-tilt\]"\)\.forEach\(card=>\{)(?!\s*if\(card\.querySelector)/,
 '$1\n if(card.querySelector(".wc-full-card-link,.wc-single-card-link"))return;');
}
module.exports=function preparePricingCardLinks(dist) {
 for(const ur of [false,true]) for (const name of ["index.html","services.html","pricing.html","demos.html"]) {
   const pricing=path.join(dist,(ur?"ur/":"")+name);
   const before=fs.readFileSync(pricing,"utf8");
   const resolver=url=>{
     if(!fs.existsSync(path.join(dist,url.slice(1),url.endsWith("/")?"index.html":"")))throw new Error("Pricing detail route missing: "+url);
   };
   const after=name==="demos.html"?linkDemos(before,resolver):linkPricing(before,ur,resolver,name==="pricing.html");
   const output=addFallback(name==="index.html"||name==="services.html"?linkClarityCards(after):after);
   if(before!==output)fs.writeFileSync(pricing,output);
 }
};
module.exports.linkPricing=linkPricing;

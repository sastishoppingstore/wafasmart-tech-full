"use strict";
const fs = require("node:fs");
const path = require("node:path");
const origin = "https://wafasmart.tech";
const aliases = {
  "/index.html": "/",
  "/ur/": "/ur",
  "/tools/index.html": "/tools",
};
const twitter = ["industries/index.html","ar/index.html","courses/index.html","locations/index.html"];

function canonicalRoutes(dist) {
  return [...fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8").matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([,s])=>new URL(s)).map(url=>{
      if(url.origin!==origin || url.search || url.hash) throw Error("Noncanonical sitemap input");
      return url.pathname;
    });
}
function pageFile(dist, url) {
  return [url,url.replace(/\/?$/,"/index.html"),url+".html"]
   .map(p=>path.resolve(dist,"."+p))
   .find(file=>file.startsWith(dist+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile());
}
function updateNav(html) {
  // Exact-link attributes only. No script, canonical or href fragment changes.
  return html.replace(/<a\b[^>]*>/gi,tag=>tag.replace(/\bhref=(["'])([^"']+)\1/i,(old,quote,target)=>{
    const hasOrigin=target.startsWith(origin+"/");
    const pathname=hasOrigin?target.slice(origin.length):target;
    return Object.hasOwn(aliases,pathname) ? "href="+quote+(hasOrigin?origin:"")+aliases[pathname]+quote:old;
  }));
}
function pairedBlog(dist) {
  const en=origin+"/blog.html", ur=origin+"/ur/blog.html";
  const file=path.join(dist,"blog.html");
  let html=fs.readFileSync(file,"utf8");
  const urPage=fs.readFileSync(path.join(dist,"ur/blog.html"),"utf8");
  if (!urPage.includes('hreflang="en" href="'+en+'"') || !urPage.includes('hreflang="ur" href="'+ur+'"')) throw Error("Urdu blog alternate mismatch");
  if (!html.includes('hreflang="ur" href="'+ur+'"')) {
    html=html.replace(/<\/head>/i,'<link rel="alternate" hreflang="ur" href="'+ur+'">\n</head>');
    fs.writeFileSync(file,html);
  }
  const sitemap=path.join(dist,"sitemap.xml");
  let xml=fs.readFileSync(sitemap,"utf8");
  for(const url of [en,ur]) {
    xml=xml.replace(/<url>[^]*?<\/url>/g,entry=>{
      const tag="<loc>"+url+"</loc>";
      if(!entry.includes(tag)||entry.includes('<xhtml:link')) return entry;
      return entry.replace(tag,tag+`<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="ur" href="${ur}"/><xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`);
    });
  }
  fs.writeFileSync(sitemap,xml);
}
function twitterFromOpenGraph(html) {
  const end=html.search(/<\/head>/i);
  if(end<0) return html;
  const h=html.slice(0,end);
  if(/(?:name|property)="twitter:card"/i.test(h)) return html;
  const tags=["title","description","image"].map(key=>{
    const og=[...h.matchAll(/<meta\b[^>]+>/gi)].map(x=>x[0]).find(x=>x.includes('property="og:'+key+'"'));
    const value=og?.match(/\bcontent="([^"]*)"/)?.[1];
    return value ? '<meta name="twitter:'+key+'" content="'+value+'">' : "";
  });
  return h+'<meta name="twitter:card" content="'+(tags[2] ? "summary_large_image" : "summary")+'">\n'+tags.filter(Boolean).join("\n")+"\n"+html.slice(end);
}
module.exports = function prepareCanonicalNavigation(dist) {
  pairedBlog(dist);
  const allowed = new Set(canonicalRoutes(dist));
  if(!Object.values(aliases).every(p=>allowed.has(p))) throw Error("Canonical navigation targets missing");
  for(const url of allowed) {
    if(/(?:^|\/)(?:admin|demo[^/]*|customer|driver|restaurant|fileen|rehmat)(?:[./]|$)/i.test(url) && url!=="/demos.html" && url!=="/ur/demos.html") continue;
    const file=pageFile(dist,url);
    if(!file) throw Error("Missing canonical file for "+url);
    const original=fs.readFileSync(file,"utf8");
    let html=updateNav(original);
    if(twitter.includes(path.relative(dist,file))) html=twitterFromOpenGraph(html);
    if(html!==original)fs.writeFileSync(file,html,"utf8");
  }
};
module.exports.updateNav=updateNav;

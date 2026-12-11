"use strict";
const fs = require("node:fs");
const path = require("node:path");
const origin = "https://wafasmart.tech";
const whatsapp = "https://wa.me/923246627054?text=" + encodeURIComponent("Assalam o Alaikum Wafa Smart Tech! I want a project quote.");
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pages = [
  ["/","Home","ہوم"],["/services.html","Services","سروسز"],["/pricing.html","Packages","پیکیجز"],
  ["/portfolio.html","Work","ہمارا کام"],["/expertise.html","Expertise","مہارتیں"],
  ["/tools","Free tools","مفت ٹولز"],["/about.html","About","تعارف"],["/team.html","Team","ٹیم"],
  ["/demos.html","Demos","ڈیموز"],["/blog.html","Blog","بلاگ"],["/contact.html","Contact","رابطہ"]
];
const css=`<style id="wa-sh-style">
.wa-sh{position:sticky;inset-block-start:0;z-index:79;background:#08141df5;color:#ebf6fa;border-block-end:1px solid #26424c;font-family:inherit;font-size:14px;isolation:isolate}
.wa-sh *{box-sizing:border-box}.wa-sh [hidden]{display:none!important}
.wa-sh a,.wa-sh button{font:inherit;text-decoration:none!important;letter-spacing:0;color:#eaf8fb!important}
.wa-sh a:focus-visible,.wa-sh summary:focus-visible,.wa-sh button:focus-visible{outline:2px solid #ffe1a2!important;outline-offset:3px}
.wa-sh-row{max-width:1270px;padding:10px max(16px,env(safe-area-inset-left));margin:auto;min-height:68px;display:flex;align-items:center;gap:12px}
.wa-sh .wa-sh-logo{display:inline-flex;align-items:center;gap:9px;flex:none;white-space:nowrap;direction:ltr;font-family:system-ui,sans-serif;font-weight:870;line-height:1.12}
.wa-sh-logo img{width:34px;height:34px;display:block;object-fit:contain}.wa-sh-logo b{font-weight:900}.wa-sh-logo i{font-style:normal;color:#98f1dd}.wa-sh-logo small{display:block;color:#c4d8df;font-size:.61em;letter-spacing:.2em}
.wa-sh-desktop{display:flex;justify-content:center;align-items:center;flex:1;gap:3px;margin:0}
.wa-sh-desktop a,.wa-sh-actions a,.wa-sh-actions button,.wa-sh-menu summary{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 11px;border-radius:9px;white-space:nowrap}
.wa-sh a[aria-current="page"],.wa-sh a:hover,.wa-sh summary:hover{background:#172e38}.wa-sh-actions{margin-inline-start:auto;display:flex;align-items:center;gap:6px;flex:none}
.wa-sh-actions .wa-sh-switch,.wa-sh-menu summary{border:1px solid #46616d;background:#142430!important;cursor:pointer}
.wa-sh-actions .wa-sh-demo,.wa-sh-menu summary{color:#e9f8fc!important}.wa-sh-actions .wa-sh-quote{background:#a9f2dd!important;color:#071d21!important;font-weight:850;border:1px solid #a9f2dd}
.wa-sh-menu{position:relative}.wa-sh-menu summary{list-style:none}.wa-sh-menu summary::-webkit-details-marker{display:none}
.wa-sh-menu summary svg{width:18px;height:18px}.wa-sh-menu nav{display:grid;gap:3px;position:absolute;inset-block-start:calc(100% + 9px);inset-inline-end:0;width:min(285px,calc(100vw - 32px));max-height:70dvh;overflow:auto;margin:0;padding:8px;background:#0d1c26;border:1px solid #456574;border-radius:12px;box-shadow:0 20px 42px #0008}
.wa-sh-menu:not([open]) nav{display:none}.wa-sh-menu nav a{display:flex;align-items:center;padding:7px 11px;min-height:44px;border-radius:7px;line-height:1.4}
.wa-sh-menu .wa-sh-menu-quote{background:#a9f2dd!important;color:#071d21!important;font-weight:850}
@media(max-width:1080px){.wa-sh-desktop{display:none}.wa-sh-actions .wa-sh-demo{display:none}}
@media(max-width:590px){.wa-sh-row{gap:5px}.wa-sh-logo img{width:29px;height:29px}.wa-sh-actions{gap:5px}.wa-sh-actions .wa-sh-quote{display:none}.wa-sh-actions .wa-sh-switch,.wa-sh-menu summary{padding-inline:9px}}
@media(prefers-reduced-motion:reduce){.wa-sh *{transition:none!important}}
</style>`;
const menuScript=`<script id="wa-sh-script">(()=>{const h=document.querySelector(".wa-sh"),d=h?.querySelector("details"),s=d?.querySelector("summary");if(!d||!s)return;document.addEventListener("keydown",e=>{if(d.open&&e.key==="Escape"){d.open=false;s.focus();}});document.addEventListener("click",e=>{if(d.open&&!h.contains(e.target))d.open=false;});d.addEventListener("click",e=>{if(e.target.closest("a"))d.open=false;});})();</script>`;
const title=(en,ur,rtl,two=true)=>two?`<span data-en="${esc(en)}" data-ur="${esc(ur)}">${esc(rtl?ur:en)}</span>`:esc(rtl?ur:en);
const canonical = html => html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
const alternate=(html,lang)=>html.match(new RegExp('<link[^>]*hreflang="'+lang+'"[^>]*href="([^"]+)"','i'))?.[1];
const norm=u=>u.replace(/\/index\.html$/,"/").replace(/\/$/,"")||"/";
function localUrl(url){
 try{const u=new URL(url,origin);return u.origin===origin?u.pathname:null;}catch{return null;}
}
function makeHeader(html, canonicalPath, indexable){
 const rtl=canonicalPath==="/ur"||canonicalPath.startsWith("/ur/");
 const modern=html.includes('src="/assets/js/home2026.');
 const legacyLanguage=html.includes('src="/assets/js/i18n.js')&&html.includes('id="lang-toggle"');
 const hrefFor=(route)=>rtl&&indexable.has(norm("/ur"+route))?norm("/ur"+route):route;
 const desktop=pages.filter((_,i)=>i<6);
 const link=([route,en,ur])=>{
  const href=hrefFor(route);
  return `<a href="${href}"${norm(href)===norm(canonicalPath)?' aria-current="page"':""}>${title(en,ur,rtl)}</a>`;
 };
 const transUrl=localUrl(alternate(html,rtl?"en":"ur"));
 const otherUrl=transUrl&&norm(transUrl)!==norm(canonicalPath)&&indexable.has(norm(transUrl))?transUrl:null;
 const langLabel=rtl?"English":"اردو";
 let language;
 if(otherUrl)language=`<a class="wa-sh-switch" href="${esc(otherUrl)}" lang="${rtl?"en":"ur"}">${langLabel}</a>`;
 else if(modern)language='<button class="wa-sh-switch" type="button" data-lang-toggle aria-label="Switch language / زبان بدلیں">اردو</button>';
 else if(legacyLanguage)language='<button class="wa-sh-switch" type="button" id="lang-toggle">اردو</button>';
 else language='<a class="wa-sh-switch" href="/ur" lang="ur" aria-label="Urdu homepage">اردو</a>';
 return `<header class="wa-sh" data-wafa-header="1">
 <div class="wa-sh-row">
   <a class="wa-sh-logo" href="${hrefFor("/")}" aria-label="WAFA Smart Tech"><img src="/assets/img/logo-mark.webp" alt="" width="34" height="34"><span><b>WAFA<i>.</i>SMART</b><small>TECH</small></span></a>
   <nav class="wa-sh-desktop" aria-label="${rtl?"مرکزی مینو":"Primary navigation"}">${desktop.map(link).join("")}</nav>
   <div class="wa-sh-actions">${language}<a class="wa-sh-demo" href="${hrefFor("/demos.html")}">${title("Free demo","مفت ڈیمو",rtl)}</a><a class="wa-sh-quote" href="${hrefFor("/contact.html")}">${title("Start a project","پروجیکٹ شروع کریں",rtl)}</a>
   <details class="wa-sh-menu">
    <summary aria-label="${rtl?"مینو":"Menu"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></summary>
    <nav aria-label="${rtl?"تمام صفحات":"All navigation links"}">${pages.map(link).join("")}<a class="wa-sh-menu-quote" href="${hrefFor("/contact.html")}">${title("Start a project","پروجیکٹ شروع کریں",rtl)}</a><a href="${whatsapp}">${title("Chat on WhatsApp","واٹس ایپ پر رابطہ",rtl)}</a></nav>
   </details>
  </div>
 </div></header>`;
}
const agencies = new Set(["tools","ur","services","blog","ar","locations","industries","courses"]);
function eligible(rel){
 const seg=rel.split("/");
 if(seg.length===1)return rel.endsWith(".html")&&!/^(404|admin|offline)\.html$/i.test(rel);
 if(!agencies.has(seg[0]))return false;
 if(seg[0]==="tools")return seg.length===2&&!rel.endsWith(".webmanifest");
 return rel.endsWith(".html");
}
function apply(html, route, indexable){
 if(html.includes('data-wafa-header="1"'))return html;
 if(!html.includes("</head>"))return html;
 const pattern=/<header\s+class="(?:w-header|hdr|bar)"[^>]*>[\s\S]*?<\/header>/i;
 if(!pattern.test(html))return html;
 // Modern shell's original menu drawer sits immediately after the header.
 html=html.replace(/<div class="w-drawer" id="w-drawer"[^>]*>[\s\S]*?<\/div>\s*<\/div>(?=\s*<main\b)/,"");
 return html.replace(pattern,()=>makeHeader(html,route,indexable)).replace("</head>",css+"\n</head>").replace("</body>",menuScript+"\n</body>");
}
module.exports=function unifyWafaHeader(dist){
 const sitemap=fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8");
 const indexable=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>localUrl(m[1])).filter(Boolean).map(norm));
 let changed=0,tools=0;
 function visit(dir){
  for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
   const f=path.join(dir,ent.name),rel=path.relative(dist,f).split(path.sep).join("/");
   if(ent.isDirectory()){
    const seg=rel.split("/");
    if(agencies.has(seg[0])&&!seg.includes("assets"))visit(f);
    continue;
   }
   if(!ent.isFile()||!eligible(rel))continue;
   const html=fs.readFileSync(f,"utf8"), route=localUrl(canonical(html));
   if(!route||!indexable.has(norm(route)))continue;
   const next=apply(html,route,indexable);
   if(next!==html){fs.writeFileSync(f,next);changed++;if(rel.startsWith("tools/"))tools++;}
  }
 }
 visit(dist);
 console.log(`Shared WAFA header: ${changed} first-party HTML files (${tools} tool pages and aliases)`);
 return {changed,tools};
};
module.exports.apply=apply;

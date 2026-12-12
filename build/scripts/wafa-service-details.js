"use strict";
const fs=require("node:fs"),path=require("node:path");
const art=require("./wafa-cover-art"),cfg=require("./website-offer-config");
const origin="https://wafasmart.tech";
const support=require("./wafa-support-copy");
const starter=cfg.plans.find(p=>p.id==="starter");
const rate="PKR "+starter.price.toLocaleString("en-PK");
const industries={
 travel:["travel-agency","travel","Travel agency"],
 hospital:["hospital","clinic","Hospital"],
 dental:["dental-clinic","dental","Dental clinic"],
 aesthetic:["aesthetic-clinic","aesthetic","Aesthetic clinic"],
 salon:["beauty-parlour","salon","Beauty parlour"],
 property:["property-agency","property","Property agency"],
 construction:["construction-company","construction","Construction company"]
};
const starterPath=key=>"/12000-pkr-"+industries[key][0]+"-website-pakistan.html";
const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const json=o=>JSON.stringify(o).replace(/</g,"\\u003c");
const lookup=(dist,url)=>[url,url+"/index.html"].map(x=>path.join(dist,x)).find(f=>fs.statSync(f,{throwIfNoEntry:false})?.isFile());
const quote=(name)=>"https://wa.me/"+cfg.phone+"?text="+encodeURIComponent("Assalam o Alaikum WAFA Smart Tech! Please confirm the written scope for "+name+".");
const button=(url,txt,extra="")=>`<a class="wc-btn ${extra}" href="${e(url)}">${e(txt)} <span aria-hidden="true">↗</span></a>`;
const picture=(key,alt,desc,ur=false,priority=false)=>{
 const a=art.visual(key,ur);
 return `<figure class="wc-feature"><img src="${e(a.src)}"${a.srcset?` srcset="${e(a.srcset)}" sizes="(min-width:880px) 50vw, calc(100vw - 40px)" data-wafa-editorial`:""} alt="${e(a.editorial?a.alt:alt)}" title="${e(a.title)}" width="${a.width}" height="${a.height}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"><figcaption>${e(a.editorial?a.description:desc)}</figcaption></figure>`;
};
const imageData=(key,title,desc,ur=false)=>{const a=art.visual(key,ur);return {"@type":"ImageObject",contentUrl:origin+a.src,name:a.editorial?a.alt:title,description:a.editorial?a.description:desc,width:a.width,height:a.height};};
const extraCss=`
body.wa-detail{margin:0;font:16px/1.65 system-ui,sans-serif;color:#eaf5f9;background:#080f18}
.wa-detail .w-wrap{width:min(1180px,calc(100% - 40px));margin:auto}
.wa-detail main{display:block}.wa-detail p,.wa-detail li{color:#b8cfd8}
.wa-detail h1{font-size:clamp(32px,5.5vw,60px);line-height:1.07;margin:.34em 0}
.wa-detail h2{font-size:clamp(24px,3.4vw,37px);line-height:1.19;margin:.3em 0 .65em}
.wa-detail a{color:#bff9e6}.wa-detail .wc-btn{color:#07151c}.wa-detail .wc-btn-plain{color:#f0faf9}
.wa-detail ul{padding-inline-start:1.35rem}.wa-detail details{border-bottom:1px solid #365367;padding:1rem 0}
.wa-detail summary{font-weight:700;cursor:pointer}.wa-detail footer{padding:1.5rem 0;background:#101e2b}
.wa-starter-options{display:flex;flex-wrap:wrap;gap:10px}.wa-starter-options li{list-style:none}
.wc-detail-intro{padding:clamp(28px,6vw,74px) 0}
`;
function terms(){
 const active=cfg.offerActive();
 const live="First-year hosting is included for orders through 1 February 2027 (Pakistan time).";
 const ended="Ask for current hosting terms in your written quote.";
 if(!active)return ended;
 return `<span id="wa-starter-hosting">${live}</span><script>(()=>{const d=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Karachi"}).format(new Date());if(d>"2027-02-01")document.getElementById("wa-starter-hosting").textContent=${json(ended)};})();</script>`;
}
function starterList(exclude){
 return `<ul class="wa-starter-options">${Object.entries(industries).filter(([k])=>k!==exclude).map(([k,[,,label]])=>`<li>${button(starterPath(k),label,"wc-btn-plain")}</li>`).join("")}</ul>`;
}
function starterHtml(key,data,css){
 const [,artKey,label]=industries[key];
 const url=origin+starterPath(key),title=`${label} website in Pakistan: ${rate} | WAFA Smart Tech`;
 const desc=data.meta,alt=art.visual(artKey).alt;
 const coverDesc=`Original WAFA Smart Tech interface concept for a ${label.toLowerCase()} website, showing the visitor's route from information to an enquiry.`;
 const offer={"@type":"Offer",price:starter.price,priceCurrency:"PKR",url,
  priceSpecification:{"@type":"PriceSpecification",price:starter.price,priceCurrency:"PKR"},
  description:"Starter informational website. Domain registration not included. Confirm scope and hosting terms before ordering."};
 const ld={"@context":"https://schema.org","@type":"Service",name:`${label} Starter Website`,description:desc,url,areaServed:"Pakistan",
  provider:{"@type":"Organization",name:"WAFA Smart Tech",url:origin},image:imageData(artKey,alt,coverDesc),offers:offer};
 const sections=data.sections.map(({title,body,bullets=[]})=>`<section class="wc-zone"><div class="w-wrap"><h2>${e(title)}</h2>${body.map(x=>`<p>${e(x)}</p>`).join("")}${bullets.length?`<ul>${bullets.map(b=>`<li>${e(b)}</li>`).join("")}</ul>`:""}</div></section>`).join("");
 const faqs=data.faq.map(({question,answer})=>`<details><summary>${e(question)}</summary><p>${e(answer)}</p></details>`).join("");
 return `<!doctype html>
<html lang="en-PK"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><meta name="robots" content="index, follow"><link rel="canonical" href="${url}">
<link rel="icon" href="/assets/img/logo-mark.webp">
<meta property="og:type" content="website"><meta property="og:site_name" content="WAFA Smart Tech"><meta property="og:url" content="${url}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${origin+art.cover(artKey)}"><meta property="og:image:alt" content="${e(alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${origin+art.cover(artKey)}"><meta name="twitter:image:alt" content="${e(alt)}">
<script type="application/ld+json">${json(ld)}</script><style>${css}\n${extraCss}</style></head>
<body class="w-body wa-clarity wa-detail"><header class="w-header"><nav><a href="/">WAFA Smart Tech</a> · <a href="/services.html">Services</a></nav></header>
<main id="main"><section class="wc-zone"><div class="w-wrap"><div class="wc-split"><div>
  <p class="wc-kicker">STARTER WEBSITE / PAKISTAN</p><h1>${e(data.title)}</h1><p>${e(data.intro)}</p>
  <h2>${rate}</h2><p>Informational website. Domain registration is not included. ${terms()} Page count and content responsibilities are confirmed in writing.</p>
  <div class="wc-art-links">${button(quote(data.title+" at "+rate),"Get a written quote")}${button(starter.path,"See Starter Website terms","wc-btn-plain")}</div>
</div>${picture(artKey,alt,coverDesc,false,true)}</div></div></section>
${sections}
<section class="wc-zone"><div class="w-wrap"><h2>Frequently asked questions</h2>${faqs}</div></section>
<section class="wc-zone"><div class="w-wrap"><h2>Explore other Starter websites</h2>${starterList(key)}<p>${button(cfg.hub,"Compare all five packages")}</p></div></section></main>
<footer><div class="w-wrap"><a href="/contact.html">Contact WAFA Smart Tech</a> · <a href="/services.html">Services</a> · <a href="/terms.html">Terms</a></div></footer></body></html>`;
}
function updateExisting(dist, [key,englishName,urduName,englishBrief,urduBrief,,url], css, ur=false){
 const name=ur?urduName:englishName, brief=ur?urduBrief:englishBrief;
 if(Object.keys(industries).some(k=>url===starterPath(k)))return;
 const localizedUrl=ur ? "/ur"+url : url;
 const file=lookup(dist,localizedUrl);
 if(!file){if(ur)return;throw Error("Missing service detail "+url);}
 let h=fs.readFileSync(file,"utf8");
 if(h.includes('id="wafa-vertical-concept"'))return;
 const a=art.visual(key,ur),alt=a.alt,desc=a.description;
 const concept=`<section id="wafa-vertical-concept" class="wc-vertical wc-detail-intro"><div class="wc-split"><div><p class="wc-kicker">WAFA / SERVICE STUDIO</p><h2>${e(ur?name+" کا ڈیزائن نمونہ":"See the "+name.toLowerCase()+" concept")}</h2><p>${e(brief)}</p><div class="wc-art-links">${button(cfg.hub,ur?"ویب سائٹ پیکیجز کا موازنہ":"Compare website packages","wc-btn-plain")}${button(quote(name),ur?"اس سروس کے بارے میں پوچھیں":"Ask about this service")}</div></div>${picture(key,alt,desc,ur)}</div></section>`;
 const main=/<main\b[^>]*>/i;
 if(!main.test(h))throw Error("Missing detail main "+url);
 // Keep existing titles, canonical and pricing markup; set unique cover/social metadata.
 const tags=`<meta property="og:image" content="${origin+art.cover(key)}"><meta property="og:image:alt" content="${e(alt)}"><meta name="twitter:image" content="${origin+art.cover(key)}"><meta name="twitter:image:alt" content="${e(alt)}"><script id="wc-product-image" type="application/ld+json">${json({"@context":"https://schema.org",...imageData(key,alt,desc,ur)})}</script>`;
 const cssTag=h.includes('id="wa-clarity-style"')?"":`<style id="wa-clarity-style">${css}\n.wc-detail-intro{--wc-mint:#acf2df;--wc-ink:#eaf5f9;--wc-muted:#aec0cf;--wc-line:#436171;padding:clamp(28px,6vw,74px) 0}</style>`;
 const afterHero=/(<main\b[^>]*>(?:(?!<\/main>)[\s\S])*?<\/section>)/i;
 h=h.replace(afterHero.test(h)?afterHero:main,x=>x+concept)
  .replace(/<meta\b[^>]*(?:property|name)="(?:og|twitter):image(?::alt)?"[^>]*>\s*/gi,"")
  .replace(/<\/head>/i,x=>cssTag+tags+( /<meta\b[^>]*name="description"/i.test(h)?"":`<meta name="description" content="${e(brief)}">`)+x);
 fs.writeFileSync(file,h);
}
function supportHtml(key, service, css, ur){
 const loc=ur?1:0, t=pair=>pair[loc], lang=ur?"ur-PK":"en-PK", prefix=ur?"/ur":"";
 const url=origin+prefix+service.path, en=origin+service.path, pk=origin+"/ur"+service.path;
 const a=art.visual(key,ur), social=origin+a.src, title=t(service.title)+" | WAFA Smart Tech", desc=t(service.brief);
 const wa="https://wa.me/"+cfg.phone+"?text="+encodeURIComponent(t(["Assalam o Alaikum WAFA Smart Tech! ","السلام علیکم وفا سمارٹ ٹیک! "])+t(service.ask));
 const ld={"@context":"https://schema.org","@type":"Service",name:t(service.title),description:desc,url,provider:{"@type":"Organization",name:"WAFA Smart Tech",url:origin},image:imageData(key,a.alt,a.description,ur)};
 const recovery=key==="web-security"?button("/hacked-website-recovery.html",t(["Hacked Website Recovery","ہیک شدہ ویب سائٹ کی بحالی"]),"wc-btn-plain"):"";
 return `<!doctype html>
<html lang="${lang}" dir="${ur?"rtl":"ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(desc)}"><meta name="robots" content="index, follow"><link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-PK" href="${en}"><link rel="alternate" hreflang="ur-PK" href="${pk}"><link rel="alternate" hreflang="x-default" href="${en}">
<link rel="icon" href="/assets/img/logo-mark.webp">
<meta property="og:type" content="website"><meta property="og:site_name" content="WAFA Smart Tech"><meta property="og:url" content="${url}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${social}"><meta property="og:image:alt" content="${e(a.alt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${social}"><meta name="twitter:image:alt" content="${e(a.alt)}">
<script type="application/ld+json">${json(ld)}</script><style>${css}\n${extraCss}</style></head>
<body class="w-body wa-clarity wa-detail"><header class="w-header"><nav><a href="${prefix}/">WAFA Smart Tech</a> · <a href="${prefix}/services.html">${t(["Services","سروسز"])}</a></nav></header>
<main id="main"><section class="wc-zone"><div class="w-wrap"><div class="wc-split"><div>
<p class="wc-kicker">WAFA SMART TECH / SERVICES</p><h1>${e(t(service.title))}</h1><p>${e(desc)}</p>
<p><strong>${t(["Written quote after scope review","کام کی تفصیل دیکھنے کے بعد تحریری کوٹ"])}</strong></p>
<div class="wc-art-links">${button(wa,t(["Get a WhatsApp quote","واٹس ایپ پر کوٹ لیں"]))}${button(ur?service.path:"/ur"+service.path,ur?"English":"اردو","wc-btn-plain")}</div>
</div>${picture(key,a.alt,a.description,ur,true)}</div></div></section>
<section class="wc-zone"><div class="w-wrap"><h2>${t(["What you can include","سروس میں کیا شامل ہو سکتا ہے؟"])}</h2><ul>${service.scope.map(line=>`<li>${e(t(line))}</li>`).join("")}</ul></div></section>
<section class="wc-zone"><div class="w-wrap"><h2>${t(["What to share for a quote","کوٹ کے لیے کیا بتائیں؟"])}</h2><p>${e(t(service.note))}</p>
<details><summary>${e(t(service.qa[0]))}</summary><p>${e(t(service.qa[1]))}</p></details><p>${recovery}</p>
<div class="wc-art-links">${button(wa,t(["Open WhatsApp quote draft","واٹس ایپ کوٹ کا ڈرافٹ کھولیں"]))}${button(prefix+"/services.html",t(["All services","تمام سروسز"]),"wc-btn-plain")}</div>
</div></section></main>
<footer><div class="w-wrap"><a href="${prefix}/contact.html">${t(["Contact WAFA Smart Tech","وفا سمارٹ ٹیک سے رابطہ"])}</a> · <a href="${prefix}/services.html">${t(["Services","سروسز"])}</a></div></footer></body></html>`;
}
function prepare(dist,rows,css){
 const copy=require("./wafa-industry-copy");
 const sitemap=path.join(dist,"sitemap.xml");
 let xml=fs.readFileSync(sitemap,"utf8");
 let missing="";
 for(const key of Object.keys(industries)){
  const dest=starterPath(key), url=origin+dest;
  fs.writeFileSync(path.join(dist,dest),starterHtml(key,copy[key],css));
  if(!xml.includes(`<loc>${url}</loc>`))missing+=`  <url><loc>${url}</loc></url>\n`;
 }
 for(const [key, service] of Object.entries(support))for(const ur of [false,true]){
  const dest=(ur?"/ur":"")+service.path, url=origin+dest;
  fs.writeFileSync(path.join(dist,dest),supportHtml(key,service,css,ur));
  if(!xml.includes(`<loc>${url}</loc>`))missing+=`  <url><loc>${url}</loc></url>\n`;
 }
 if(missing)fs.writeFileSync(sitemap,xml.replace("</urlset>",missing+"</urlset>"));
 const starterFile=lookup(dist,starter.path);
 let starterHTML=fs.readFileSync(starterFile,"utf8");
 if(!starterHTML.includes('id="industry-starter-sites"')){
  starterHTML=starterHTML.replace("</main>",`<section id="industry-starter-sites" class="w-wrap w-sec"><h2>Choose a Starter website for your industry</h2><p>Each example is for an informational website scope. Domain registration is separate.</p>${starterList()}</section></main>`)
   .replace("</head>",`<style>${css}\n${extraCss}</style></head>`);
  fs.writeFileSync(starterFile,starterHTML);
 }
 for(const row of rows)if(!support[row[0]])for(const ur of [false,true])updateExisting(dist,row,css,ur);
}
module.exports={starterPath,prepare,industries};

"use strict";
const fs=require("node:fs"),path=require("node:path");
const cfg=require("./website-offer-config"),art=require("./wafa-cover-art");
const location=require("./wafa-location");
const servicePages=require("./wafa-service-details");
const clientPreview=require("./wafa-client-preview");
const homeSections=require("./wafa-home-sections");
const support=require("./wafa-support-copy");
const origin="https://wafasmart.tech";
const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const j=o=>JSON.stringify(o).replace(/</g,"\\u003c");
const l=(a,b)=>[a,b];
const choose=(p,ur)=>p[ur?1:0];
const tr=(p,ur)=>`<span data-en="${e(p[0])}" data-ur="${e(p[1])}">${e(choose(p,ur))}</span>`;
const rs=id=>"PKR "+cfg.plans.find(p=>p.id===id).price.toLocaleString("en-PK");
const quote=l("Written quote","تحریری کوٹ");
const from=l(`Website packages from ${rs("starter")}`,`ویب سائٹ پیکیجز ${rs("starter")} سے`);
const quoteURL=text=>`https://wa.me/${cfg.phone}?text=${encodeURIComponent(text)}`;
const starterURL="/services/web-development-pakistan";
const starterRate=l(rs("starter")+" · Starter Website",rs("starter")+"، اسٹارٹر ویب سائٹ");
const managementURL=cfg.plans.find(p=>p.id==="management").path;
const detail=l("View details","تفصیل دیکھیں");
const rows=[
 ["website","Website design & development","ویب سائٹ ڈیزائن اور ڈیولپمنٹ","Plan a business website with clear page limits and direct contact options.","صفحات اور رابطے کے واضح آپشنز کے ساتھ بزنس ویب سائٹ۔",from,starterURL],
 ["travel","Travel agency websites","ٹریول ایجنسی ویب سائٹس","Tour and Umrah pages with an enquiry flow; live supplier booking is a separate scope.","عمرہ، ٹورز اور انکوائری کے صفحات۔ لائیو بکنگ الگ کام ہے۔",starterRate,servicePages.starterPath("travel")],
 ["clinic","Hospital websites & OPD","ہسپتال ویب سائٹ اور او پی ڈی","Show departments, doctor timings and reception confirmed appointment requests.","شعبے، ڈاکٹروں کے اوقات اور استقبالیہ کے ذریعے اپائنٹمنٹ درخواست۔",starterRate,servicePages.starterPath("hospital")],
 ["dental","Dental clinic websites","ڈینٹل کلینک ویب سائٹس","Present treatments and clinic hours, with enquiry and follow-up options.","علاج، کلینک کے اوقات، رابطے اور فالو اپ کی سہولت دکھائیں۔",starterRate,servicePages.starterPath("dental")],
 ["property","Property websites & portals","پراپرٹی ویب سائٹس اور پورٹل","List properties and collect enquiries; add agent tools if needed.","پراپرٹی لسٹنگ اور انکوائری، ضرورت پر ایجنٹ ٹولز کے ساتھ۔",starterRate,servicePages.starterPath("property")],
 ["aesthetic","Aesthetic clinic websites","ایستھیٹک کلینک ویب سائٹس","Show treatments and practitioners and receive consultation enquiries.","علاج اور معالجین دکھائیں اور مشاورت کی درخواستیں لیں۔",starterRate,servicePages.starterPath("aesthetic")],
 ["salon","Beauty salon websites","بیوٹی پارلر ویب سائٹس","Show bridal packages, salon services and an appointment enquiry link.","برائیڈل پیکیجز، پارلر سروسز اور اپائنٹمنٹ کا رابطہ۔",starterRate,servicePages.starterPath("salon")],
 ["construction","Construction company websites","تعمیراتی کمپنی ویب سائٹس","Showcase completed projects and collect project enquiries.","مکمل منصوبوں کی نمائش اور نئے پروجیکٹس کی انکوائری۔",starterRate,servicePages.starterPath("construction")],
 ["ecommerce","E-commerce websites","ای کامرس ویب سائٹس","Plan the catalogue, cart, order workflow and the payment options you need.","کیٹلاگ، کارٹ، آرڈر مینجمنٹ اور مطلوبہ پیمنٹ کے طریقے۔",quote,"/services/ecommerce-development-pakistan"],
 ["software","Website + management system","ویب سائٹ اور مینجمنٹ سسٹم","One website and a management system for the workflow agreed in your quote.","ویب سائٹ اور تحریری کوٹ میں طے شدہ روزمرہ کام کا مینجمنٹ سسٹم۔",l(rs("management")+" · agreed scope",rs("management")+"، طے شدہ کام"),managementURL],
 ["erp","ERP development","ای آر پی ڈیولپمنٹ","Start with the accounts, stock or operations module your team needs first.","اکاؤنٹس، اسٹاک یا آپریشنز کے ضروری ماڈیول سے آغاز کریں۔",l("PKR 20,000 per module","PKR 20,000 فی ماڈیول"),"/services/erp-software-pakistan"],
 ["ai-business","AI agents & automation","اے آئی ایجنٹس اور آٹومیشن","Handle repeat questions and route enquiries to people when needed.","بار بار کے سوالات خودکار کریں اور ضرورت پر ٹیم سے ملائیں۔",l("PKR 25,000 · standard agent","PKR 25,000، معیاری ایجنٹ"),"/services/ai-voice-chat-agents-pakistan"],
 ["crm","CRM systems","سی آر ایم سسٹمز","Manage leads, follow-ups and sales pipeline handoffs.","لیڈز، فالو اپ اور سیلز پائپ لائن منظم کریں۔",quote,"/services/crm-development-pakistan"],
 ["pos","POS & inventory","پی او ایس اور انوینٹری","Connect billing, returns and stock to the counter workflow.","بلنگ، ریٹرن اور اسٹاک کو کاؤنٹر کے ساتھ جوڑیں۔",quote,"/services/pos-software-pakistan"],
 ["booking","Travel booking portal","ٹریول بکنگ پورٹل","Standard booking workflow; supplier integration and fees are separate.","معیاری بکنگ کا نظام؛ سپلائر انٹیگریشن اور فیس الگ ہیں۔",l("PKR 20,000 · standard package","PKR 20,000، معیاری پیکیج"),"/services/travel-booking-portal-pakistan"],
 ["school","School management","اسکول مینجمنٹ","Standard attendance, admissions and fee workflows.","داخلے، حاضری اور فیس کی معیاری سہولت۔",l("PKR 20,000 · standard package","PKR 20,000، معیاری پیکیج"),"/school-website.html"],
 ["logistics","Delivery & logistics","ڈیلیوری اور لاجسٹکس","Organize dispatch, tracking and daily delivery records.","ڈسپیچ، ٹریکنگ اور ڈیلیوری کا روزمرہ ریکارڈ۔",quote,"/courier-logistics.html"],
 ["ai-chat","AI chat agents","اے آئی چیٹ ایجنٹس","Standard chat agent setup; confirm usage and extra integrations in writing.","معیاری چیٹ ایجنٹ؛ استعمال اور انٹیگریشن کا خرچ تحریری کوٹ میں۔",l("PKR 25,000 · standard agent","PKR 25,000، معیاری ایجنٹ"),"/ai-agents.html"],
 ["ai-voice","AI voice agents","اے آئی وائس ایجنٹس","Standard voice agent setup; call charges and integrations can be separate.","معیاری وائس ایجنٹ؛ کال اور انٹیگریشن کے اخراجات الگ ہوسکتے ہیں۔",l("PKR 25,000 · standard agent","PKR 25,000، معیاری ایجنٹ"),"/voice-agents.html"],
 ["integration","Automation & integrations","آٹومیشن اور انٹیگریشن","Connect data and tasks between tools you already use.","موجودہ ٹولز کے درمیان معلومات اور کام کو جوڑیں۔",quote,"/custom-crm-lead-automation-software.html"],
 ["seo","SEO services","ایس ای او سروسز","Improve site structure and search visibility; track qualified enquiries.","سائٹ کی ساخت اور تلاش میں رسائی بہتر کریں اور اصل انکوائریز دیکھیں۔",quote,"/seo-services-agency-pakistan-top-ranking.html"],
 ["mobile","Mobile app development","موبائل ایپ ڈیولپمنٹ","Plan Android and iOS features, testing and delivery scope.","اینڈرائیڈ اور iOS کے فیچرز، ٹیسٹنگ اور ڈیلیوری طے کریں۔",quote,"/mobile-app-development-lahore.html"],
 ["recovery-v2","Hacked website recovery","ہیک شدہ ویب سائٹ کی بحالی","Restore your authorised website and verify that core pages work again.","اپنی ویب سائٹ کی بحالی اور بنیادی صفحات کی جانچ۔",l("PKR 7,000 · standard recovery","PKR 7,000، معیاری بحالی"),"/hacked-website-recovery.html"],
 ...Object.entries(support).map(([key,v])=>[key,...v.title,...v.brief,quote,v.path])
];
const clients=[
 ["al-syed","Al-Syed International Travels","Al-Syed International Travels","Travel agency","ٹریول ایجنسی","https://alsyedtravels.pk/","travel"],
 ["yasco-erp","YASCO ERP","YASCO ERP","Business software","بزنس سافٹ ویئر","https://yasco.tech/","erp"],
 ["yafco","YAFCO Construction","YAFCO Construction","Construction company","تعمیراتی کمپنی","https://yafco.tech/","property"],
 ["fileen","Fileen","Fileen","Online home décor store","آن لائن ہوم ڈیکور اسٹور","https://fileen.store/","ecommerce"],
 ["bright-news","Bright News PK","Bright News PK","News website","نیوز ویب سائٹ","https://brightnewspk.online/","website"],
 ["qureshi-job-hunter","Qureshi Job Hunter","Qureshi Job Hunter","Jobs website","جابز ویب سائٹ","https://qureshijobhunter.online/","software"],
 ["masar-umrah-taxi","Masar Umrah Taxi","Masar Umrah Taxi","Umrah transport","عمرہ ٹرانسپورٹ","https://masarumrahtaxi.com/","booking"]
];
const team=[
 ["Jamshaid Rana","جمشید رانا","Founder & technical lead","بانی اور ٹیکنیکل لیڈ","Software architecture and business systems.","سافٹ ویئر ڈیزائن اور بزنس سسٹمز۔"],
 ["Ahsan Rajpoot","احسن راجپوت","Marketing & sales","مارکیٹنگ اور سیلز","Business enquiries and marketing.","بزنس انکوائری اور مارکیٹنگ۔"],
 ["Fazeelat Gulshair Rana","فضیلت گل شیر رانا","SEO specialist","ایس ای او اسپیشلسٹ","Search visibility and technical SEO.","گوگل پر رسائی اور ٹیکنیکل ایس ای او۔"],
 ["Rana Ali Hassan","رانا علی حسن","Web development specialist","ویب ڈیولپمنٹ اسپیشلسٹ","Responsive websites and full-stack development.","ریسپانسیو ویب سائٹس اور فل اسٹیک ڈیولپمنٹ۔"]
];
const toolRows=[
 ["image","Image compressor","امیج کمپریسر","Reduce image file size in your browser.","براؤزر میں تصویر کا سائز کم کریں۔","/tools/compress-image"],
 ["pdf","Merge PDFs","پی ڈی ایف فائلیں جوڑیں","Combine multiple documents in one PDF.","کئی فائلیں ایک پی ڈی ایف میں جوڑیں۔","/tools/merge-pdf"],
 ["calculator","Percentage calculator","فیصد کیلکولیٹر","Work out a percentage or percentage change.","فیصد یا فیصد کی تبدیلی معلوم کریں۔","/tools/percentage-calculator"]
];
const image=(src,alt,ur=/[\u0600-\u06ff]/u.test(alt))=>{
 const photo=art.fromSrc(src,ur);if(!photo)return `<img src="${e(src)}" width="640" height="360" alt="${e(alt)}" title="${e(alt)}" loading="lazy" decoding="async">`;
 return `<img src="${e(photo.src)}" srcset="${e(photo.srcset)}" sizes="(min-width:1000px) 380px, (min-width:720px) 50vw, calc(100vw - 40px)" width="${photo.width}" height="${photo.height}" alt="${e(photo.alt)}" title="${e(photo.title)}" data-wafa-editorial loading="lazy" decoding="async">`;
};
const button=(url,words,ur,plain=false,external=false)=>`<a class="wc-btn${plain?" wc-btn-plain":""}" href="${e(url)}"${external?' rel="noopener noreferrer"':""}>${tr(words,ur)}<span aria-hidden="true">↗</span></a>`;
const head=(k,title,description,ur,h="h2")=>`<div class="wc-title"><span class="wc-kicker">${tr(k,ur)}</span><${h}>${tr(title,ur)}</${h}>${description?`<p>${tr(description,ur)}</p>`:""}</div>`;
const section=(id,inner)=>`<section class="wc-zone" id="${id}"><div class="w-wrap">${inner}</div></section>`;
const grid=x=>`<div class="wc-grid">${x.join("")}</div>`;
const priceCopy=l("Fixed prices apply to the named package only. Custom features and third-party charges are confirmed in writing.","مقررہ قیمت صرف درج شدہ پیکیج کی ہے۔ کسٹم فیچرز اور تھرڈ پارٹی اخراجات تحریری کوٹ میں طے ہوں گے۔");
function card(title,desc,source,alt,actions,ur,rate,mark){
 return `<article class="wc-card" data-wc-tilt><figure>${image(source,alt)}</figure><div class="wc-card-body">${mark?`<span class="wc-kicker">${tr(mark,ur)}</span>`:""}<h3>${tr(title,ur)}</h3>${rate?`<b class="wc-rate">${tr(rate,ur)}</b>`:""}<p>${tr(desc,ur)}</p><div class="wc-card-footer">${actions}</div></div></article>`;
}
function serviceCard(row,ur){
 const [key,en,u,desc,du,rate,url]=row;
 const label=choose(l(`WAFA Smart Tech ${en} interface concept`,`وفا سمارٹ ٹیک کا ${u} انٹرفیس نمونہ`),ur);
 const detailURL=ur&&support[key] ? "/ur"+url : url;
 const draft=support[key] ? choose(support[key].ask,ur) : `Please send a written quote for ${en}.`;
 return card(l(en,u),l(desc,du),art.cover(key),label,button(detailURL,detail,ur).replace('class="wc-btn"','class="wc-btn wc-full-card-link"')+button(quoteURL(`Assalam o Alaikum WAFA Smart Tech! ${draft}`),l("WhatsApp quote","واٹس ایپ کوٹ"),ur,true,true),ur,rate);
}
function feature(key,caption,ur){return `<figure class="wc-feature">${image(art.cover(key),choose(caption,ur))}<figcaption>${tr(caption,ur)}</figcaption></figure>`;}
function split(a,b){return `<div class="wc-split"><div>${a}</div>${b}</div>`;}
const motion=`<script id="wc-motion">(()=>{
 const fine=matchMedia("(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)");
 document.querySelectorAll("[data-wc-tilt]").forEach(card=>{
 let raf=0;const reset=()=>{cancelAnimationFrame(raf);card.style.removeProperty("--wc-x");card.style.removeProperty("--wc-y")};
 card.addEventListener("pointermove",ev=>{if(!fine.matches||ev.pointerType!=="mouse")return;const r=card.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{card.style.setProperty("--wc-x",(-y*5).toFixed(2)+"deg");card.style.setProperty("--wc-y",(x*7).toFixed(2)+"deg")})},{passive:true});
 card.addEventListener("pointerleave",reset);card.addEventListener("focusin",reset);
 });
})();</script>`;
function priceBlock(html,ur){
 const p=html.match(/<section class="w-sec tight wa-packs"[^]*?<\/section>/)?.[0];if(!p)throw Error("Existing package cards missing");
 return p;
}
function main(html,dist,ur,isHome){
 const existing=priceBlock(html,ur), title=head(l("01 / SERVICES","۰۱ / خدمات"),l("Find the right service and price.","اپنی ضرورت کی سروس اور قیمت دیکھیں۔"),priceCopy,ur,isHome?"h2":"h1");
 const catalogue=section("services",title+grid(rows.map(row=>serviceCard(row,ur)))+
  (isHome?`<div class="wc-more">${button(ur?"/ur/services.html":"/services.html",l("See all services","تمام سروسز دیکھیں"),ur)}</div>`:"")+
  existing);
 if(!isHome)return catalogue;
 const hero=html.match(/<section class="wa-studio-hero"[^]*?<\/section>/)?.[0];
 if(!hero)throw Error("Studio hero missing");
 const heroArt=[l("WAFA Smart Tech design concept showing a responsive website on desktop and phone","وفا سمارٹ ٹیک کا ڈیسک ٹاپ اور موبائل ویب سائٹ ڈیزائن"),l("WAFA Smart Tech business dashboard concept for inventory and operations","وفا سمارٹ ٹیک کا اسٹاک اور کاروباری آپریشنز ڈیش بورڈ نمونہ"),l("WAFA Smart Tech concept showing connected AI chat and automation steps","وفا سمارٹ ٹیک چیٹ اور آٹومیشن کے مراحل کا نمونہ")];
 let heroIndex=0;
 const shorterHero=hero.replace(/\s*<div class="w-wrap ws-paths"[^]*?(?=\s*<\/section>)/,"")
  .replace(/(<a class="ws-btn ws-btn-alt" href=")\/demos\.html(">)<span[^]*?<\/span>/,
   (_all,a,b)=>a+"#clients"+b+tr(l("See client websites","کلائنٹس کی ویب سائٹس"),ur))
  .replace(/(<img src="[^"]+"[^>]* alt=")"/g,(_all,a)=>a+e(choose(heroArt[heroIndex++],ur))+'"');
 const editorial=homeSections.render({ur,art,location,clients,team,toolRows,clientPreview,head,tr,section,split,grid,card,button,quoteURL});
 const contact=section("contact",head(l("WAFA SMART TECH", "وفا سمارٹ ٹیک"),l("Tell us what you want to build.","بتائیں آپ کیا بنوانا چاہتے ہیں۔"),null,ur)+`<div class="wc-art-links">${button("/contact.html",l("Project enquiry","پروجیکٹ انکوائری"),ur)}${button(quoteURL("Assalam o Alaikum WAFA Smart Tech! I want to discuss a project."),l("WhatsApp","واٹس ایپ"),ur,true,true)}${button(location.listing,l("Open in Google Maps","گوگل میپس میں کھولیں"),ur,false,true)}</div><p class="wc-location">${tr(l(location.addressEn,location.addressUr),ur)}</p><div class="w-map-widget">${location.frame(ur)}</div>`);
 return shorterHero+catalogue+editorial+contact;
}
function setDescription(html,text){
 return html.replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*(")/g,(_q,a,b)=>a+e(text)+b);
}
function writeMain(dist,ur,isHome,css){
 const file=path.join(dist,ur?"ur":"",isHome?"index.html":"services.html");
 let html=fs.readFileSync(file,"utf8");
 if(html.includes('class="w-body wa-clarity')||html.includes('class="w-body wa-studio-home wa-clarity'))return;
 const m=/(<main id="main"[^>]*>)[^]*?(<\/main>)/;
 if(!m.test(html))throw Error("Main marker missing "+file);
 const content=main(html,dist,ur,isHome);
 html=html.replace(m,(_all,a,b)=>a+content+b)
  .replace(/<body class="w-body( wa-studio-home)?"/,(_m,a="")=>`<body class="w-body${a||""} wa-clarity"`)
  .replace(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g,(all,json)=>{const q=JSON.parse(json);return (q["@type"]==="FAQPage"||(isHome&&q["@type"]==="Service"&&q.hasOfferCatalog))?"":all;})
  .replace("</head>",`<style id="wa-clarity-style">${css}</style>${isHome?clientPreview.style+homeSections.style:""}\n</head>`)
  .replace("</body>",motion+(isHome?clientPreview.script:"")+"\n</body>");
 const desc=isHome?choose(l("WAFA Smart Tech designs websites, business systems and AI workflows. Compare Pakistan package prices and explore real client websites and free tools.","وفا سمارٹ ٹیک کی ویب سائٹس، بزنس سسٹمز اور اے آئی سروسز۔ پاکستان کے پیکیجز، اصل کلائنٹ ویب سائٹس اور مفت ٹولز دیکھیں۔"),ur):choose(l("Compare website, travel, hospital, dental, property and ecommerce services from WAFA Smart Tech. Find published Pakistan packages and request a written quote.","وفا سمارٹ ٹیک کی ویب سائٹ، ٹریول، ہسپتال، ڈینٹل، پراپرٹی اور ای کامرس سروسز۔ قیمتیں دیکھیں اور تحریری کوٹ لیں۔"),ur);
 html=setDescription(html,desc);
 const socialAlt=choose(l("WAFA Smart Tech product studio: website design and software interface concept","وفا سمارٹ ٹیک ویب سائٹ اور سافٹ ویئر اسٹوڈیو کا انٹرفیس نمونہ"),ur);
 const og=`<meta property="og:image:alt" content="${e(socialAlt)}"><meta name="twitter:image:alt" content="${e(socialAlt)}">`;
 html=html.replace(/<meta (?:name|property)="(?:og:|twitter:)image:alt"[^>]*>/g,"")
   .replace(/(<meta (?:name|property)="(?:og:|twitter:)image" content=")[^"]*(")/g,(_m,a,b)=>a+origin+art.cover("website")+b)
   .replace("</head>",og+"\n</head>");
 const cards=[...content.matchAll(/<img src="([^"]+)"[^>]* alt="([^"]+)"/g)];
 const imageList={"@context":"https://schema.org","@type":"ItemList",name:"WAFA Smart Tech site visuals",itemListElement:cards.map(([_,url,alt],i)=>({"@type":"ListItem",position:i+1,item:{"@type":"ImageObject",contentUrl:origin+url,name:art.fromSrc(url,ur)?.alt||alt,description:art.fromSrc(url,ur)?.description||alt}}))};
 html=html.replace("</head>",`<script id="wc-image-catalog" type="application/ld+json">${j(imageList)}</script>\n</head>`);
 fs.writeFileSync(file,html);
}
module.exports=function(dist){
 const css=fs.readFileSync(path.join(__dirname,"clarity-home.css"),"utf8")+`
.wa-clarity figure:has(>img[data-wafa-editorial]){position:relative}
.wa-clarity figure:has(>img[data-wafa-editorial])::after{content:"WAFA / STUDIO";position:absolute;inset-inline-start:10px;top:10px;z-index:1;padding:6px 8px;border:1px solid #ffffff45;border-radius:7px;background:#0c1426db;color:#fff;font:700 9px/1.1 system-ui,sans-serif;letter-spacing:.09em;pointer-events:none}
.wa-clarity .wc-package-art img[data-wafa-editorial]{display:block;width:100%;height:auto;object-fit:cover}
`;
 art.writeCovers(dist);
 for(const ur of [false,true])for(const isHome of [true,false]) writeMain(dist,ur,isHome,css);
 servicePages.prepare(dist,rows,css);
 location.updateLocation(dist);
};
module.exports.rows=rows;
module.exports.clients=clients;

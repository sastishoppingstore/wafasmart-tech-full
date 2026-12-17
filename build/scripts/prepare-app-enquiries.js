"use strict";
const fs=require("node:fs"), path=require("node:path");
const brand="Wafa Smart Tech", root="https://wafasmart.tech", app="/mobile-app-development-lahore.html";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wa=s=>"https://wa.me/923246627054?text="+encodeURIComponent(s);
const btn=(href,label,kind="gold")=>`<a class="btn3d btn3d--${kind}" href="${esc(href)}">${esc(label)}</a>`;
const draft=(market,flow="mobile app")=>wa(`Assalam o Alaikum, I would like a written quote for a ${flow} for ${market}. Business/city: __. Who will use it: __. Android, iOS or web: __. Must-have features: __. For delivery: one business or multiple vendors, cash or online payment, and manual rider assignment or live GPS: __.`);
const block=(id,title,body,lang="")=>`<section class="w3d-section" id="${id}" ${lang}><div class="w3d-wrap"><div class="w3d-head"><h2>${title}</h2></div>${body}</div></section>`;
const card=(title,body)=>`<article class="card3d"><h3>${title}</h3><p>${body}</p></article>`;
const fields=(h,title,description)=>{
  h=h.replace(/<title>[^<]*<\/title>/,()=>`<title>${esc(title)}</title>`);
  return h.replace(/(<meta (?:name|property)="((?:og:|twitter:)?(?:description|title))" content=")[^"]*(")/g,(_m,a,k,b)=>a+esc(k.endsWith("title")?title:description)+b);
};
const schema=o=>`<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org",...o}).replace(/</g,"\\u003c")}</script>`;
const faq=[
 ["Can I start with a small Android app?","Yes. Start with one user group and one job, such as allowing customers to browse a menu and place cash-on-delivery orders. We confirm the included screens, roles and delivery stages in writing."],
 ["Does a Foodpanda-style marketplace cost the same as one restaurant app?","No. Separate customer, restaurant and rider apps share a backend and require more work than a single ordering app. Confirm the admin tools, dispatch, payment handling and store releases before a final quote."],
 ["Can you build for a business in the UAE or Saudi Arabia?","Yes. We work remotely from Pakistan. Tell us your city, whether you need Arabic or English and which services or integrations are required."],
 ["Are hosting, app store accounts, payments and GPS included?","The written quote lists inclusions. Store accounts, hosting, payment processing, SMS and maps may have their own costs. We confirm what is needed before work starts."]
];
const provider={"@id":root+"/#business"};
const org={"@type":"Organization",...provider,name:brand,url:root+"/",telephone:"+923246627054",description:"Pakistan-based website, mobile app and business software development; services delivered remotely in Pakistan, Saudi Arabia and the UAE."};
function appPage(h){
 const title="Mobile App Development in Lahore | Android & iOS | Wafa Smart Tech";
 const description="Request a written quote for an Android or iOS app, restaurant ordering or a multi-vendor delivery platform. Serving Lahore, Pakistan, UAE and Saudi Arabia remotely.";
 h=fields(h,title,description);
 h=h.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,"");
 const json=[org,{"@type":"Service",name:"Mobile app development in Lahore and remotely for UAE and Saudi Arabia",serviceType:"Android, iOS and scoped multi-vendor app development",provider,url:root+app,description,areaServed:["Pakistan","United Arab Emirates","Saudi Arabia"].map(name=>({"@type":"Country",name}))},{"@type":"FAQPage",mainEntity:faq.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))}].map(schema).join("\n");
 if(!h.includes('id="wa-app-enquiry-style"')) h=h.replace("</head>",json+`<style id="wa-app-enquiry-style">.wa-app-enquiry .wa-app-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(20px,4vw,56px);align-items:center}.wa-app-enquiry figure{margin:0}.wa-app-enquiry img{width:100%;height:auto;border-radius:24px}.wa-app-enquiry figcaption{margin-top:.5em}.wa-app-enquiry .wa-app-actions{display:flex;flex-wrap:wrap;gap:12px;margin:20px 0}.wa-app-enquiry a:focus-visible{outline:2px solid #ffdd91;outline-offset:3px}.wa-app-enquiry details{padding:12px 0;border-bottom:1px solid #687c714f}.wa-app-enquiry summary{cursor:pointer;padding:6px 0}.wa-app-enquiry .card3d p,.wa-app-enquiry details p{margin:.5em 0}@media(max-width:760px){.wa-app-enquiry .wa-app-hero{grid-template-columns:minmax(0,1fr)}.wa-app-enquiry .wa-app-actions a{white-space:normal;text-align:center;max-width:100%}}</style></head>`);
 else h=h.replace('<style id="wa-app-enquiry-style">',json+'<style id="wa-app-enquiry-style">');
 const main=`<main id="main" class="w3d-main wa-app-enquiry"><div class="w3d-wrap"><nav class="crumbs3d" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><a href="/services.html">Services</a><span aria-hidden="true">›</span><span>Mobile app development</span></nav></div>
 <section class="w3d-section"><div class="w3d-wrap wa-app-hero"><div class="w3d-head"><span class="w3d-kicker">Android · iOS · Web admin</span><h1>Mobile app development for Lahore businesses</h1><p>Build an ordering, booking or staff app around what your business needs to do first. We serve Lahore and other Pakistani cities, and work remotely with businesses in the UAE and Saudi Arabia.</p><div class="wa-app-actions">${btn(draft("Lahore or Pakistan"),"Request an app quote","green")}${btn("#delivery","Compare delivery app options")}</div><p><a href="#urdu" lang="ur" dir="rtl">اردو میں معلومات</a></p></div><figure><img src="/assets/img/wafa-editorial-v5/mobile-640.webp" width="640" height="360" alt="Illustration of a mobile app interface beside a business dashboard" fetchpriority="high"><figcaption>Illustration: app and admin workspace.</figcaption></figure></div></section>
 ${block("delivery","Restaurant ordering or a delivery marketplace?",`<div class="card3d-grid">${card("One restaurant or brand","Start with menus, cart, cash on delivery, order status and simple order management. The website can show the menu or accept orders, depending on the agreed scope.")}${card("Multi-restaurant marketplace","Scope customer ordering, restaurant menus and order acceptance, rider dispatch and the admin dashboard together. Decide whether each role needs a separate app or can use one app or a web panel.")}${card("Business app or management system","For booking, stock, attendance or approvals, tell us which staff should see and change records. We can quote an app, web dashboard or integration with existing software.")}</div><div class="wa-app-actions">${btn(draft("Lahore or Pakistan","restaurant ordering or delivery platform"),"Get a delivery app quote","green")}${btn("/portfolio.html","See public work and demos")}</div>`)}
 ${block("markets","Request a quote for your market",`<div class="card3d-grid">${card("Pakistan","Lahore and remote delivery for businesses across Pakistan. " + btn("/web-development-pakistan.html","Pakistan website services"))}${card("United Arab Emirates","Tell us your emirate and what you need in Arabic or English. Remote delivery from Pakistan. " + btn(draft("Dubai or the UAE"),"Ask for a UAE app quote"))}${card("Saudi Arabia","Tell us your city, preferred language and any accounting or payment integrations. Remote delivery from Pakistan. " + btn(draft("Saudi Arabia"),"Ask for a Saudi app quote"))}</div><p>See also <a href="/web-development-company-dubai-uae.html">UAE website services</a> and <a href="/website-design-saudi-arabia.html">Saudi website services</a>.</p>`)}
 ${block("quote","What to include in your brief",`<p class="w3d-head">Tell us the city, who uses the app, the devices they use, what must work on day one, and which website or admin functions you need. For delivery, include payment type and whether riders are assigned manually or tracked live. Do not send passwords, customer records or payment details.</p><p class="w3d-head">We quote after scope is clear. The written quote sets out the deliverables, advance, testing, handover, store submission and any third-party costs.</p>${btn(draft("my business"),"Open editable WhatsApp enquiry","green")}`)}
 ${block("urdu","لاہور، پاکستان، سعودی عرب اور یو اے ای کے لیے ایپ ڈیولپمنٹ",`<p>اینڈرائیڈ یا آئی فون ایپ، ریسٹورنٹ آرڈرنگ، رائیڈر ایپ اور ایڈمن پینل کے لیے اپنے شہر اور ضروری فیچرز بتائیں۔ ایک ریسٹورنٹ کی ایپ اور کئی ریسٹورنٹس کے پلیٹ فارم کا کام الگ ہے۔ فیس اور ڈیلیوری کا وقت فیچرز طے ہونے کے بعد تحریری طور پر بتاتے ہیں۔</p>${btn(wa("السلام علیکم، مجھے موبائل ایپ کا تحریری کوٹ چاہیے۔ میرا شہر اور کاروبار: __۔ مجھے یہ فیچرز چاہییں: __۔"),"واٹس ایپ پر کوٹ مانگیں","green")}`, 'lang="ur" dir="rtl"')}
 ${block("faq","Mobile app questions",faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n"))}</main>`;
 const changed=h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>main);
 if(!/<main\b[^>]*>[\s\S]*?<\/main>/.test(h))throw Error("Missing primary app main");
 return changed;
}
function marketPage(h,market,id,body,arabic){
 if(h.includes('id="app-development"'))return h;
 const position='<section class="w3d-section" id="example">';
 if(!h.includes(position))throw Error("Missing market example anchor "+id);
 return h.replace(position,()=>block("app-development","Mobile app development for "+market,`<p class="w3d-head">${body}</p><p class="w3d-head" lang="ar" dir="rtl">${arabic}</p><p>${btn(draft(market),"Request a local-market app quote","green")} ${btn(app+"#delivery","Compare customer, restaurant and rider apps")}</p>`)+position);
}
function androidPage(h){
 if(h.includes('id="custom-app-scope"'))return h;
 const marker='<section class="sec" id="price">';
 if(!h.includes(marker))throw Error("Missing Android price section");
 return h.replace(marker,()=>`<section class="sec-tight" id="custom-app-scope"><div class="wrap"><h2>Simple Android launch tier or a custom multi-role app?</h2><p>The launch tier below is for a scoped Android app. If you need separate customer, restaurant and rider apps, a custom admin panel, live maps or payment integrations, get a written quote for that scope instead.</p><p><a class="btn btn-lg" href="${app}#delivery">Compare custom delivery app options</a></p></div></section>`+marker);
}
module.exports=function(dist){
 const jobs=[
 ["mobile-app-development-lahore.html",appPage],
 ["android-app.html",androidPage],
 ["web-development-company-dubai-uae.html",h=>marketPage(h,"Dubai and the UAE","uae","We develop Android and iOS apps for UAE businesses from Pakistan, including service bookings, customer ordering and staff workflows. Specify your emirate, languages and third-party integrations. Payments, delivery dispatch and store publishing are scoped separately.","نطوّر تطبيقات أندرويد وآيفون للحجوزات والطلبات وإدارة العمل عن بُعد. اذكر الإمارة واللغات وطريقة الدفع المطلوبة.")],
 ["website-design-saudi-arabia.html",h=>marketPage(h,"Saudi Arabia","sa","We develop Android and iOS apps for Saudi businesses from Pakistan, including tourism enquiries, local ordering and internal management. Arabic and English interfaces can be scoped. Live bookings, payments and fiscal integrations require separate confirmation.","نطوّر تطبيقات أندرويد وآيفون للطلبات والاستفسارات وإدارة الأعمال عن بُعد. حدّد المدينة واللغة والخصائص المطلوبة.")]
 ];
 for(const [slug,run] of jobs){
   const f=path.join(dist,slug), h=fs.readFileSync(f,"utf8"), next=run(h);
   if(next!==h)fs.writeFileSync(f,next);
 }
};

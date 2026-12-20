"use strict";
const fs=require("node:fs");
const path=require("node:path");
const slug="web-development-company-riyadh-saudi-arabia.html";
const url="https://wafasmart.tech/"+slug;
const description="Arabic and English websites, ecommerce and custom software for Riyadh businesses. Remote delivery from Pakistan and a written project quote in SAR.";
const intro="WAFA Smart Tech develops Arabic and English websites and custom software for businesses in Riyadh. We work remotely from Pakistan. Ask for a written quote in SAR based on your page count, languages, admin needs and integrations.";
const rows=[
 ["Company website","Service pages in Arabic and English, location coverage, project galleries and an enquiry flow. Agree hosting and editor access before launch."],
 ["Online store","A product catalog, inventory rules and fulfillment. Payment setup depends on your merchant account and chosen provider; scope and test it separately."],
 ["Internal software","Define staff roles, reporting and data import before development. E-invoicing integrations are separately scoped and tested, not included in a public site by default."],
];
const questions=[
 ["How much does a website cost in Riyadh?","Request a written quote in SAR. Include the number of pages, whether you need Arabic and English, and the details of any catalog, booking workflow or integrations."],
 ["Does WAFA have a Riyadh office?","WAFA delivers Riyadh projects remotely from Pakistan. We schedule requirements and handover calls for a time that suits both teams."],
 ["Does a company website include FATOORA or payments?","No. A company website can collect enquiries without processing payments or issuing invoices. Payment or FATOORA needs a separately scoped implementation and the relevant merchant or taxpayer setup."],
 ["Can I update the site after delivery?","If you need to edit services, products or articles yourself, request an admin panel in the written scope. We agree access and handover before the build."],
];
const quote="https://wa.me/923246627054?text="+encodeURIComponent("Hello WAFA Smart Tech, I'd like a written quote for a Riyadh project.\nPage: "+url+"\nBusiness and needs:");
const json=o=>JSON.stringify(o).replaceAll("<","\\u003c");
function update(html){
 if(html.includes('id="wafa-riyadh-quote-v1"'))return html;
 const start=html.indexOf('<section class="w3d-hero">'), last=html.indexOf("</main>",start);
 if(start<0||last<0)throw Error("Unexpected Riyadh layout");
 const title="Website Development for Riyadh Businesses | WAFA Smart Tech";
 let prefix=html.slice(0,start).replace(/<title>[^]*?<\/title>/i,"<title>"+title+"</title>")
  .replace(/<meta\b[^>]+>/gi,t=>{
    const k=t.match(/\b(?:property|name)="([^"]+)"/i)?.[1];
    if(["description","og:description","twitter:description"].includes(k))return t.replace(/\bcontent="[^"]*"/i,'content="'+description+'"');
    if(["og:title","twitter:title"].includes(k))return t.replace(/\bcontent="[^"]*"/i,'content="'+title+'"');
    return t;
  });
 // Rebuild the old page-specific schema from the actual visible copy, without credentials, rates or affiliations.
 prefix=prefix.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[^]*?<\/script>\s*/gi,"");
 const graph={"@context":"https://schema.org","@graph":[
  {"@type":"WebPage","@id":url+"#page",name:title,url,inLanguage:"en",description},
  {"@type":"Service","@id":url+"#service",name:"Website Development for Riyadh Businesses",url,description,areaServed:{"@type":"City",name:"Riyadh"},provider:{"@id":"https://wafasmart.tech/#organization"}},
  {"@type":"FAQPage",mainEntity:questions.map(([name,text])=>({"@type":"Question",name,acceptedAnswer:{"@type":"Answer",text}}))},
 ]};
 prefix=prefix.replace("</head>",'<script type="application/ld+json">'+json(graph)+"</script>\n"+
 '<style>#wafa-riyadh-quote-v1{overflow:hidden;overflow:clip}#wafa-riyadh-quote-v1 .btn3d{white-space:normal;overflow-wrap:anywhere}#pricing .tbl-wrap{max-width:100%;overflow-x:auto}#pricing .tbl{width:100%;min-width:0;table-layout:fixed}#pricing .tbl th,#pricing .tbl td{overflow-wrap:anywhere}#pricing .tbl th[scope=row]{width:34%}</style>\n</head>');
 const body=`<section class="w3d-hero" id="wafa-riyadh-quote-v1"><div class="w3d-floor" aria-hidden="true"></div><div class="w3d-wrap w3d-hero-grid">
 <div class="w3d-hero-copy"><span class="w3d-kicker">Riyadh · Remote development</span><h1>Website development for Riyadh businesses</h1><p class="w3d-hero-sub">${intro}</p>
 <div class="btn3d-row"><a class="btn3d btn3d--green" rel="noopener" href="${quote}">Get a written quote in SAR</a><a class="btn3d btn3d--gold" href="#pricing">Compare scopes</a></div></div>
 <aside class="panel3d" style="padding:1.5rem"><h2>Help us quote the right project</h2><ul><li>Service area and customer languages</li><li>Pages and staff editing needs</li><li>Bookings, checkout or systems to connect</li></ul><a href="/ar/riyadh/web.html" lang="ar" dir="rtl">تصميم مواقع في الرياض</a></aside></div></section>
 <section class="w3d-section" id="market"><div class="w3d-wrap"><h2>Which Riyadh workflow are you improving?</h2><p>A contractor’s site needs project photos, sectors served and a way to send an enquiry. A retailer needs product options, delivery terms and a clear handoff to fulfillment. A services firm may need different Arabic and English landing pages for the same enquiry flow.</p></div></section>
 <section class="w3d-section" id="pricing"><div class="w3d-wrap"><h2>What should be in your written quote?</h2><div class="tbl-wrap"><table class="tbl"><caption>Compare three common scopes</caption><thead><tr><th scope="col">Project type</th><th scope="col">Scope to agree</th></tr></thead><tbody>${rows.map(([a,b])=>`<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("")}</tbody></table></div><p>No rate is quoted here before requirements are clear. Ask for separate details on development, hosting renewals and third-party charges.</p></div></section>
 <section class="w3d-section" id="faq"><div class="w3d-wrap"><h2>Questions about Riyadh web development</h2><div class="faq3d">${questions.map(([q,a])=>`<details><summary>${q}</summary><div class="faq3d-a">${a}</div></details>`).join("")}</div></div></section>
 <section class="w3d-section" id="more"><div class="w3d-wrap"><h2>Next steps</h2><p><a href="/website-design-saudi-arabia.html">Saudi Arabia services</a> · <a href="/portfolio.html">See work and demos</a> · <a href="/contact.html">Contact WAFA</a></p></div></section>
 `;
 const suffix=html.slice(last).replace(/<b>(?:(?!<\/b>)[\s\S])*?<\/b>/g,b=>
   /AWS Certified|Google Certified|Saudi Arabia Registered|ZATCA-Compliant Software/i.test(b)? "" : b);
 return prefix+body+suffix;
}
module.exports=function prepareRiyadh(dist){
 const file=path.join(dist,slug);
 fs.writeFileSync(file,update(fs.readFileSync(file,"utf8")));
};
module.exports.update=update;

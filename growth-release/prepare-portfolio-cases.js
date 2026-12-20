"use strict";
const fs=require("node:fs");
const path=require("node:path");
const origin="https://wafasmart.tech";
const cases=[
 ["fileen-store","Fileen Store","https://fileen.store/","Saudi Arabia","Bilingual décor storefront","A Saudi décor shop needs buyers to recognize similar foam products and compare shapes and sizes without asking the same questions repeatedly.","The public storefront organizes products into catalog categories, shows size-specific listings, provides Arabic and English navigation, and displays delivery information and a WhatsApp enquiry path.","Browse two similar items and compare their dimensions. Check delivery information before opening a product enquiry.","/ecommerce-website-development-karachi.html"],
 ["yasco-erp","YASCO ERP","https://yasco.tech/","Saudi Arabia","Business software website","A business software buyer needs to understand the available modules and compare plans before requesting access.","The public YASCO site presents industry use cases, module descriptions and subscription plans in Arabic and English, with a separate route into the application.","Compare the public pricing options and look at the industry descriptions. This case study concerns the public website, not tax clearance, ERP performance or private customer records.","/services/erp-software-pakistan"],
 ["yafco-construction","YAFCO Construction","https://yafco.tech/","Saudi Arabia","Construction company website","A contractor needs a public website that gives prospective clients a fast way to understand what it does and where it operates.","The live site presents YAFCO as a Saudi building contractor. The public identity and construction focus give visitors a place to start before discussing an individual project.","Check the company identity and construction content on the live site. Job records and internal contractor software are outside this public preview.","/website-design-saudi-arabia.html"],
 ["masar-almutamar","Masar Almutamar","https://masarumrahtaxi.com/","Saudi Arabia","Umrah transport website","Pilgrims arranging transport need to recognize the provider and communicate their route and vehicle requirements clearly.","The live transport website presents Umrah transport around Jeddah, Makkah and Madinah. Its public flow helps visitors move from reviewing transport options to making an enquiry.","Check the transport areas and open the enquiry path without submitting. Online payment and confirmed bookings are not implied by the public site.","/services/travel-booking-portal-pakistan"],
];
const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
module.exports=function prepareCases(dist){
 const dir=path.join(dist,"case-studies");fs.mkdirSync(dir,{recursive:true});
 let xml=fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8");
 const links=[];
 for(const [slug,name,live,country,industry,challenge,solution,check,related] of cases){
  const route="/case-studies/"+slug+".html";
  const url=origin+route;
  const title=name+" public website case study | WAFA Smart Tech";
  const desc=name+": a closer look at the public "+industry.toLowerCase()+", the buyer's needs and the site features visitors can verify.";
  const quote="https://wa.me/923246627054?text="+encodeURIComponent("Hello WAFA Smart Tech, I’m looking for a website similar to "+name+".\nReference: "+url+"\nMy business and requirements:");
  const schema=JSON.stringify({"@context":"https://schema.org","@type":"WebPage","@id":url+"#page",url,name:title,description:desc,about:{"@id":origin+"/#organization"},inLanguage:"en"}).replaceAll("<","\\u003c");
  fs.writeFileSync(path.join(dist,route),`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin}/assets/img/og-cover.jpg"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/assets/img/logo-mark.webp"><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/3d.css">
<style>
.wafa-case{margin:0;background:#090f20;color:#e9f5ff;font:1rem/1.7 system-ui,sans-serif}.wafa-case a{color:#84edff}.wafa-case :focus-visible{outline:3px solid #f6cc72;outline-offset:5px}.wafa-case header,.wafa-case main,.wafa-case footer{max-width:64rem;margin:auto;padding:clamp(1rem,4vw,2.5rem)}.wafa-case nav{display:flex;gap:1rem;flex-wrap:wrap}.wafa-case section{border:1px solid #344768;background:linear-gradient(140deg,#162748,#10172b);margin-block:1rem;border-radius:1.25rem;padding:clamp(1rem,3vw,2.1rem);box-shadow:0 1rem 2rem #02061380}.wafa-case h1{font-size:clamp(2.2rem,6vw,4.5rem);line-height:1.1}.wafa-case h2{font-size:1.3rem}.wafa-case .actions{display:flex;gap:1rem;flex-wrap:wrap}.wafa-case .actions a{border:1px solid #55728d;padding:.6rem .95rem;border-radius:.75rem}
</style><script type="application/ld+json">${schema}</script></head>
<body class="wafa-case"><header><nav aria-label="Breadcrumb"><a href="/">WAFA Smart Tech</a><a href="/portfolio.html">Portfolio</a><span>${esc(name)}</span></nav></header>
<main><section><p>${esc(industry)} · ${esc(country)} · Live public project</p><h1>${esc(name)}</h1><p>${esc(desc)}</p><div class="actions"><a href="${live}" rel="noopener">View live website</a><a href="${quote}" rel="noopener">Request a similar website</a></div></section>
<section><h2>What the business needed</h2><p>${esc(challenge)}</p><h2>How the public site addresses it</h2><p>${esc(solution)}</p><h2>What you can verify on mobile and desktop</h2><p>${esc(check)}</p></section>
<section><h2>Planning a similar project?</h2><p>Send us your site goals, languages and the tasks you want your customers or team to complete. We can quote the website and any optional back-office tools separately.</p><div class="actions"><a href="${related}">See the related service</a><a href="${quote}" rel="noopener">Get a written quote on WhatsApp</a></div></section></main>
<footer><a href="/portfolio.html">Back to portfolio</a> · <a href="/contact.html">Contact WAFA Smart Tech</a></footer></body></html>
`);
  links.push(`<li><a href="${route}">${esc(name)}: ${esc(industry)}</a></li>`);
  if(!xml.includes("<loc>"+url+"</loc>"))xml=xml.replace("</urlset>","  <url><loc>"+url+"</loc></url>\n</urlset>");
 }
 const portfolio=path.join(dist,"portfolio.html");
 const html=fs.readFileSync(portfolio,"utf8");
 if(!html.includes('id="wafa-public-case-studies"')){
  const block='<section class="w-sec w-wrap" id="wafa-public-case-studies"><h2>Read the live project case studies</h2><ul>'+links.join("")+'</ul></section>';
  if(!html.includes("</main>"))throw Error("Portfolio case-study slot unavailable");
  fs.writeFileSync(portfolio,html.replace("</main>",block+"</main>"));
 }
 fs.writeFileSync(path.join(dist,"sitemap.xml"),xml,"utf8");
};

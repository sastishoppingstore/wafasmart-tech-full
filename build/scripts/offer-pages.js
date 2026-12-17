"use strict";

const fs = require("node:fs");
const path = require("node:path");
const covers = require("./wafa-photo-catalog");

const SITE = "https://wafasmart.tech";
const OVERVIEW = "/affordable-web-development-packages-pakistan.html";
const neutralSummaries = {starter:"A 5–10 page website for a business with a small set of services.",business:"Up to 25 website pages with basic SEO.",growth:"Up to 40 website pages for a wider service or product range.",management:"A 30–40 page website and a management system (ERP) for one business.",windows:"A website and management system with a Windows desktop app."};
const DETAILS = {
  starter: {
    label: "Starter website",
    title: "PKR 12,000 Starter Website in Pakistan | Wafa Smart Tech",
    heading: "Start with a website and hosting",
    desc: "A PKR 12,000 starter website with 5–10 pages for Pakistani businesses. First-year hosting is included during the offer; domain registration is separate.",
    intro: "Start with 5–10 pages for your services, business details and customer enquiries. Bring a domain you own or arrange one separately.",
    sections: [
      ["A good fit for", "Service providers and small teams that need a place to explain what they do and how customers can reach them."],
      ["Decide what goes on the site", "Send your business name, services, contact details and any approved photos. We'll agree the page list in your written quote."],
      ["Already have a domain?", "Tell us the address you own and who manages it. We can discuss connecting it to the new site. Starter does not include a new domain."],
    ],
  },
  business: {
    label: "25-page website + SEO",
    title: "PKR 14,000 Website in Pakistan: Up to 25 Pages | Wafa Smart Tech",
    heading: "25-page business website with basic SEO",
    desc: "Buy a business website with up to 25 pages and basic SEO for PKR 14,000. First-year hosting and an eligible domain are included in the current offer.",
    intro: "Give important services their own pages. For this package, the included first-year domain must be an available .store, .online, .shop or .pro costing up to PKR 1,000. Confirm availability in your written quote.",
    sections: [
      ["Give each offer its own page", "Use the extra space for individual services, product categories, project examples and answers to common questions, alongside home and contact."],
      ["Basic SEO on the site", "Give key pages descriptive titles, summaries and headings, with links between related pages. Search rankings are not guaranteed."],
      ["Bring your own information", "Share a service list, contact details and approved photos. Confirm the exact page list and preferred domain in the written quote."],
    ],
  },
  growth: {
    label: "40-page website",
    title: "PKR 20,000 Website in Pakistan: Up to 40 Pages | Wafa Smart Tech",
    heading: "A business website with room for 40 pages",
    desc: "A PKR 20,000 website with up to 40 pages for larger service lists or catalogues. The current offer includes first-year hosting and an eligible domain.",
    intro: "Choose this package when the website itself needs more room: a wider product range, more services, or several departments that need to be easy to find.",
    sections: [
      ["When 25 pages aren't enough", "Map your main product or service categories first. List the content customers need in each category, so they can find it in a few taps."],
      ["Agree the page list", "Ask for a written scope showing the pages to publish, who supplies their copy and images, and which enquiries each page should direct."],
      ["Need to run operations as well?", "This is the larger website package. If your priority is managing enquiries, billing or other staff workflows, compare the separate website + management system package."],
    ],
  },
  management: {
    label: "Website + management",
    title: "PKR 20,000 Website + Management System in Pakistan | Wafa Smart Tech",
    heading: "A website for customers and a system for your team",
    desc: "A 30–40 page website and a management system (ERP) for one business at PKR 20,000. Confirm the workflow in writing.",
    intro: "Give your customers a 30–40 page website and your staff a separate management system (ERP) for the agreed day-to-day workflow of one business.",
    sections: [
      ["Start with one clear workflow", "Tell us which work you need to manage: for example, appointment follow-ups for a clinic, stock and orders for a shop, or records and fees for a school."],
      ["Agree who does what", "Before the build, list who will use the system, which information they need, and which screens or reports matter. Management features are agreed for your business; this is not every system bundled together."],
      ["Choose a browser or Windows setup", "Start with this package if staff don't need a dedicated Windows app. If they do, compare the Windows bundle and agree the required desktop functions in writing."],
    ],
  },
  windows: {
    label: "Website + management + Windows",
    title: "PKR 25,000 Website, Management & Windows App in Pakistan | Wafa Smart Tech",
    heading: "Website, management system and a Windows app",
    desc: "A PKR 25,000 bundle with a website, an agreed management system and a Windows app. The current offer includes first-year hosting and an eligible domain.",
    intro: "Keep the public website for customers and add a Windows app for the agreed work staff do from their PCs, such as at a counter or in an office.",
    sections: [
      ["Decide what belongs on Windows", "Tell us what staff need to do on a Windows PC and what should stay in the main management system. Both are scoped before the build."],
      ["Check the working setup", "Share the Windows versions and equipment your staff use. If printing, local storage, offline use or synchronization matters, ask for that to be included in the written scope."],
      ["Walk through a real workday", "List a typical start-to-finish task with fictional data, so the handoff can check the steps your staff actually use."],
    ],
  },
};

function esc(x) {
  return String(x).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function json(x) { return JSON.stringify(x).replace(/</g, "\\u003c"); }
function price(x) { return "PKR " + new Intl.NumberFormat("en-PK").format(x); }
function formatDate(iso) {
  return new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(iso+"T00:00:00Z"));
}
function whats(config, plan, domainNote=false) {
  const scope = plan ? DETAILS[plan.id].label : "website and management packages";
  return "https://wa.me/" + config.phone + "?text=" + encodeURIComponent(
    "Assalam-o-Alaikum WAFA Smart Tech, please send me a written quote for your " + scope +
    " (Pakistan package page)." + (domainNote ? " Please confirm my domain options and any charges." : ""));
}
function promo(config, active, hasDomain) {
  const until = formatDate(config.expires);
  const option = config.tlds.map(esc).join(", ");
  const end = '<time datetime="'+esc(config.expires)+'">'+esc(until)+'</time>';
  const scope = hasDomain === false
    ? "First-year hosting is included through " + end + " (Pakistan time). The Starter package does not include a domain."
    : "Through " + end + " (Pakistan time), eligible packages include first-year hosting and one available domain from " + option + ". A .com domain costs " + esc(price(config.comExtra)) + " extra. Starter includes hosting only.";
  return '<p class="offer-terms" data-offer-status data-expires="'+esc(config.expires)+'">'+
    (active ? scope : "The first-year promotion ended on " + end + ". Ask for the current hosting and domain terms in your written quote.")+'</p>';
}
const css = `
:root{color-scheme:dark;--bg:#070b16;--panel:#101a2c;--panel2:#132137;--ink:#f5f8ff;--sub:#c2cfe2;--accent:#70f2d3;--edge:#304460;--max:74rem}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.6 system-ui,sans-serif}a{color:var(--accent)}a:focus-visible,summary:focus-visible{outline:3px solid #fbcc73;outline-offset:4px}a:hover{text-decoration-thickness:.15em}h1,h2,h3,p{margin:0}p+p{margin-top:.85rem}h1,h2,h3{line-height:1.15;letter-spacing:-.026em}h1{font-size:clamp(2.75rem,7vw,5.5rem);margin:.75rem 0 1.1rem;max-width:13ch}h2{font-size:clamp(1.65rem,4vw,2.75rem);margin:.25rem 0 1rem}h3{font-size:1.2rem}p,li,small{color:var(--sub)}ul{margin:.6rem 0;padding-left:1.25rem}
.wrap{width:min(calc(100% - 2rem),var(--max));margin-inline:auto}.stack{display:grid;gap:1rem}.skip{position:absolute;inset:auto auto auto 1rem;transform:translateY(-110%);padding:.55rem 1rem;background:var(--ink);color:var(--bg);z-index:2}.skip:focus{transform:translateY(0)}.bar{background:#0a101e;border-bottom:1px solid var(--edge)}.bar .wrap{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding-block:.8rem;flex-wrap:wrap}.brand{text-decoration:none;color:var(--ink);font-weight:780;letter-spacing:.07em}.brand b{color:var(--accent)}.nav{display:flex;flex-wrap:wrap;gap:.65rem 1rem}.nav a{color:var(--sub);font-size:.9rem;text-underline-offset:.22em}
.hero{padding:clamp(2.75rem,7vw,6rem) 0;background:radial-gradient(ellipse at 90% 10%,#194b54 0,transparent 54%),linear-gradient(150deg,#0d1931,#090e1e 66%);border-bottom:1px solid var(--edge)}.hero-grid{display:grid;grid-template-columns:1.4fr 1fr;gap:clamp(1.25rem,5vw,4rem);align-items:center}.hero-lede{font-size:clamp(1rem,2vw,1.18rem);max-width:59ch}.eyebrow{color:var(--accent);font-size:.82rem;font-weight:800;letter-spacing:.13em;text-transform:uppercase}.buttonrow{display:flex;flex-wrap:wrap;gap:.65rem;margin-top:1.4rem}.button{min-height:2.75rem;display:inline-flex;align-items:center;justify-content:center;padding:.65rem 1rem;border-radius:.7rem;background:var(--accent);color:#061a16;text-decoration:none;font-weight:750;line-height:1.3}.button.alt{color:var(--ink);background:#101e30;border:1px solid var(--edge)}.panel,.card{background:linear-gradient(145deg,var(--panel2),var(--panel));border:1px solid var(--edge);border-radius:1.05rem;padding:clamp(1rem,3vw,1.65rem)}.panel>.figure{margin-top:.65rem}.figure{display:block;font-size:clamp(1.65rem,3vw,2.5rem);color:var(--ink);font-weight:850;line-height:1.2}.offer-terms{padding:1rem 1.15rem;background:#102731;border:1px solid #35666b;border-radius:.8rem;margin-top:1.3rem;max-width:77ch}.hero .offer-terms{margin-top:1.45rem}
section.content{padding:clamp(2.4rem,6vw,4.4rem) 0}section.content+section.content{border-top:1px solid var(--edge)}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr));gap:.9rem}.card{display:flex;flex-direction:column;gap:.8rem}.card .button{margin-top:auto;align-self:flex-start}.card ul{margin:0 0 .35rem}.card a{font-weight:700}.body-copy{max-width:66ch}.two{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.question{border-top:1px solid var(--edge);padding:.75rem 0}.question summary{cursor:pointer;font-weight:750}.question p{margin-top:.5rem}.footer{border-top:1px solid var(--edge);padding:1.6rem 0}.footer .wrap{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}.crumb{margin-bottom:1.4rem}.crumb a{color:var(--sub);text-underline-offset:.2em}
 .hero .hero-grid{grid-template-areas:"intro media" "actions price";column-gap:clamp(1.25rem,5vw,4rem);row-gap:1.1rem}.hero-intro{grid-area:intro;min-width:0}.hero-media{grid-area:media;min-width:0}.hero-actions{grid-area:actions;align-self:start;min-width:0}.hero-price{grid-area:price;align-self:start;min-width:0}.package-art{margin:0;min-width:0}.package-art img{display:block;aspect-ratio:16/9;width:100%;height:auto;border-radius:.85rem;border:1px solid var(--edge);background:#14232a}.package-art figcaption{color:var(--sub);font-size:.86rem;margin:.45rem 0 0}
 .package-art img{box-shadow:0 16px 40px #0008,0 1px 0 #faf0cb24 inset}.offer-package-card{position:relative;box-shadow:0 1px 0 #d9f8f027 inset,0 12px 24px #0006;transform-style:preserve-3d}
@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.offer-package-card{transition:transform .25s ease,box-shadow .25s ease}.offer-package-card:hover{transform:perspective(880px) translateY(-4px) rotateX(2deg);box-shadow:0 1px 0 #d9f8f027 inset,0 16px 30px #0008}.offer-package-card .package-art{transform:translateZ(11px)}}
@media(max-width:48rem){.hero-grid,.two{grid-template-columns:1fr}.hero .hero-grid{grid-template-areas:"intro" "media" "price" "actions";row-gap:.9rem}.hero h1{font-size:clamp(2rem,9vw,3.5rem)}.hero .crumb{margin-bottom:.85rem}.hero-actions .buttonrow{margin-top:.15rem}.bar .wrap{align-items:flex-start}.hero h1{max-width:16ch}.hero{padding-top:2.35rem}}
@media(max-width:26rem){.buttonrow .button{width:100%;justify-content:center}}
`;

function packageArt(id, priority=false) {
  const img=covers.photo(covers.packageKey(id));
  return '<figure class="package-art"><img src="'+esc(img.src)+'" srcset="'+esc(img.srcset)+'" sizes="'+(priority?'(min-width: 48rem) 46vw, calc(100vw - 2rem)':'(min-width: 74rem) 260px, (min-width: 40rem) 34vw, calc(100vw - 4rem)')+'" width="'+img.width+'" height="'+img.height+'" alt="'+esc(img.alt)+'" '+(priority?'fetchpriority="high"':'loading="lazy"')+' decoding="async">'+(priority?'<figcaption>WAFA Smart Tech design concept. Not a client screenshot.</figcaption>':'')+'</figure>';
}
function compareCards(config, active) {
  return '<div class="tiles">'+config.plans.map(plan =>
    '<article class="card offer-package-card">'+packageArt(plan.id)+'<h3>'+esc(plan.title)+'</h3><p class="figure">'+esc(price(plan.price))+
    '</p><p data-neutral-summary="'+esc(neutralSummaries[plan.id])+'">'+esc(active?plan.summary:neutralSummaries[plan.id])+'</p>'+
    (active ? '<p class="promo-inclusions">'+esc(plan.domain?"Hosting and eligible domain for year one.":"Hosting for year one; domain not included.")+'</p>' : '')+
    '<a class="button alt" aria-label="'+esc("View "+plan.title)+'" href="'+esc(plan.path)+'">Package details</a></article>').join("")+'</div>';
}
function about(config, plan, active) {
  const source=plan ? (plan.items || []) : [];
  const safe=source.filter(item=> !/hosting|domain|\.com/i.test(item));
  const body=plan ? DETAILS[plan.id].sections.map(([h,d])=>'<article class="card"><h3>'+esc(h)+'</h3><p>'+esc(d)+'</p></article>').join("") :
    '<article class="card"><h3>Pick by page count</h3><p>If customers need separate pages for more services or products, compare the 25-page and 40-page builds.</p></article>'+
    '<article class="card"><h3>Pick by staff workflow</h3><p>If staff need to manage records or jobs behind the scenes, consider the management bundle rather than the larger website alone.</p></article>'+
    '<article class="card"><h3>Know the first-year terms</h3><p>Tell us whether you own a domain, need a bundle, or want to add a .com. Get page scope and renewal terms in the written quote.</p></article>';
  return '<section class="content"><div class="wrap"><p class="eyebrow">Before your quote</p><h2>'+
    (plan?'Is this package right for you?':'How to choose your website package')+
    '</h2><div class="tiles">'+body+'</div></div></section>'+
    (plan && safe.length ? '<section class="content"><div class="wrap"><h2>What this package covers</h2><ul>'+safe.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul></div></section>' : '');
}
function questions(config, plan, active) {
  const shared = [
    ["What happens after the first year?", "Ask for hosting and domain renewal terms in your written quote. The first-year promotion does not set a year-two price."],
    ["How do I start?", "Open a WhatsApp draft for the package you're considering. Add your page list and preferred domain. The draft is editable and nothing is sent until you press Send."],
  ];
  if (!plan || plan.domain) shared.unshift(["Can I choose a .com domain?", active
    ? "Yes, subject to availability. A .com costs " + price(config.comExtra) + " extra during the current offer. It is not one of the included extensions."
    : "Ask for the current pricing and availability for a .com in your written quote."]);
  else shared.unshift(["Does Starter include a domain?", "No. You can bring a domain you own or ask about registration separately." ]);
  return '<section class="content"><div class="wrap two"><div><p class="eyebrow">Good to know</p><h2>Common questions</h2></div><div>'+
    shared.map(([q,a])=>'<details class="question"'+(/\.com domain/.test(q)?' data-com-faq':'')+'><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join("")+'</div></div></section>';
}
function structured(config, plan, slug, d) {
  const item = p => ({
    "@type":"Offer", name:p.title, url:SITE+p.path, price:p.price, priceCurrency:"PKR",
    itemOffered:{"@type":"Service",name:p.title,areaServed:{"@type":"Country",name:"Pakistan"}},
  });
  return [
    {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
      {"@type":"ListItem",position:1,name:"Home",item:SITE+"/"},
      {"@type":"ListItem",position:2,name:"Website packages in Pakistan",item:SITE+OVERVIEW},
      ...(plan ? [{"@type":"ListItem",position:3,name:plan.title,item:SITE+slug}] : []),
    ]},
    plan ? {"@context":"https://schema.org","@type":"Service",name:plan.title,
      description:d.desc,url:SITE+slug,provider:{"@type":"Organization",name:"Wafa Smart Tech",url:SITE},
      areaServed:{"@type":"Country",name:"Pakistan"},offers:item(plan)}
      : {"@context":"https://schema.org","@type":"OfferCatalog",name:"WAFA Smart Tech website packages in Pakistan",url:SITE+slug,itemListElement:config.plans.map(item)},
  ].map(obj=>'<script type="application/ld+json">'+json(obj)+'</script>').join("\n");
}
function renderPage(config, plan, active) {
  const d=plan?DETAILS[plan.id]:{
    title:"Affordable Website Packages in Pakistan | Wafa Smart Tech",
    heading:"Website packages for Pakistani businesses",
    desc:"Compare Wafa Smart Tech website packages from PKR 12,000. Choose a 25-page or 40-page website, a management system, or the Windows app bundle.",
    intro:"Start with a website and hosting, or choose extra pages, an eligible domain, a management system or a Windows app. See what’s included before you ask for a quote.",
  };
  const slug=plan?plan.path:OVERVIEW;
  const canonical=SITE+slug;
  const blurb = active ? d.desc : d.desc.split(".").filter(s=> !/first-year|first year|current offer/i.test(s)).join(".").trim().replace(/\.$/,"")+".";
  const image=covers.photo(covers.packageKey(plan?.id));
  const escapedTitle=esc(d.title);
  const escapedDesc=esc(blurb==="."?d.intro:blurb);
  const packageInfo=plan ? '<span class="figure">'+esc(price(plan.price))+'</span><ul>'+
    (plan.items||[]).filter(item=>! /hosting|domain/i.test(item)).map(item=>'<li>'+esc(item)+'</li>').join("")+'</ul>' :
    '<span class="figure">From PKR 12,000</span><p>Compare five packages for different needs.</p><ul><li>Website only or up to 25 or 40 pages</li><li>Website + management system</li><li>Website + management + Windows app</li></ul>';
  const browserExpiry=active ? `<script>(()=>{const e=document.querySelector("[data-expires]");if(!e)return;const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());if(day<=e.dataset.expires)return;const t=e.querySelector("time");e.replaceChildren("The first-year promotion ended on ",t,". Ask for current hosting and domain terms in your written quote.");document.querySelectorAll(".promo-inclusions").forEach(x=>x.remove());document.querySelectorAll("[data-neutral-summary]").forEach(x=>x.textContent=x.dataset.neutralSummary);const a=document.querySelector("[data-com-faq] p");if(a)a.textContent="Ask for current pricing and availability for a .com in your written quote.";})();</script>` : "";
  const schemaDetail = {...d,desc:blurb==="."?d.intro:blurb};
  return `<!doctype html>
<html lang="en-PK">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapedTitle}</title>
<meta name="description" content="${escapedDesc}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#070b16">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Wafa Smart Tech">
<meta property="og:title" content="${escapedTitle}">
<meta property="og:description" content="${escapedDesc}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE+esc(image.src)}">
<meta property="og:image:alt" content="${esc(image.alt)}">
<meta property="og:image:width" content="${image.width}">
<meta property="og:image:height" content="${image.height}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapedTitle}">
<meta name="twitter:description" content="${escapedDesc}">
<meta name="twitter:image" content="${SITE+esc(image.src)}">
<meta name="twitter:image:alt" content="${esc(image.alt)}">
<link rel="icon" href="/assets/img/favicon-32.png">
<style>${css}</style>
${structured(config,plan,slug,schemaDetail)}
<script type="application/ld+json">${json({"@context":"https://schema.org","@type":"ImageObject",contentUrl:SITE+image.src,caption:image.alt,description:image.description,width:image.width,height:image.height})}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><div class="wrap"><a class="brand" href="/" aria-label="Wafa Smart Tech home">WAFA<b>.</b>SMARTTECH</a>
<nav class="nav" aria-label="Main"><a href="/">Home</a><a href="${OVERVIEW}"${plan ? "" : ' aria-current="page"'}>Website packages</a><a href="/pricing.html">Other services &amp; pricing</a><a href="/contact.html">Contact</a></nav></div></header>
<main id="main">
<section class="hero"><div class="wrap hero-grid"><div class="hero-intro">
${plan?'<nav class="crumb" aria-label="Breadcrumb"><a href="'+OVERVIEW+'">All website packages</a> / <span>'+esc(plan.title)+'</span></nav>':""}
<p class="eyebrow">Pakistan · WAFA Smart Tech</p>
<h1>${esc(d.heading)}</h1><p class="hero-lede">${esc(d.intro)}</p></div>
<div class="hero-media">${packageArt(plan?.id,true)}</div><aside class="panel hero-price" aria-label="Package overview"><p class="eyebrow">${plan?"Build price":"Website packages"}</p>${packageInfo}</aside>
<div class="hero-actions"><div class="buttonrow"><a class="button" href="${esc(whats(config,plan,!!plan?.domain))}">Request a written quote</a><a class="button alt" href="${plan?OVERVIEW:"#compare-website-packages"}">Compare packages</a></div>
${promo(config,active,plan?.domain)}
</div></div></section>
${plan?about(config,plan,active):''}
<section class="content" id="compare-website-packages"><div class="wrap"><p class="eyebrow">Package comparison</p><h2>${plan?"Compare with other packages":"Compare the five packages"}</h2>${compareCards(config,active)}</div></section>
${plan?'':about(config,plan,active)}
${questions(config,plan,active)}
<section class="content"><div class="wrap"><div class="panel"><p class="eyebrow">Start with a written scope</p><h2>Tell us what you need built</h2><p class="body-copy">Share your business type, the pages you need, and whether staff will use a management system or Windows app. We'll confirm package scope and payment terms in writing.</p><div class="buttonrow"><a class="button" href="${esc(whats(config,plan))}">Open WhatsApp draft</a><a class="button alt" href="/demos.html">See website demos</a></div></div></div></section>
</main>
<footer class="footer"><div class="wrap"><p>WAFA Smart Tech · Lahore, Pakistan</p><nav class="nav" aria-label="Footer"><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a><a href="tel:+${esc(config.phone)}">Call WAFA</a></nav></div></footer>
${browserExpiry}
</body>
</html>
`;
}
function offerPages(dist, config) {
  const ids=Object.keys(DETAILS);
  if (!Array.isArray(config.plans)||config.plans.length!==ids.length||!/^\d{4}-\d{2}-\d{2}$/.test(config.expires)||
      !/^92\d{10}$/.test(config.phone)||!Array.isArray(config.tlds) || !Number.isInteger(config.comExtra)) throw new Error("Invalid WAFA package configuration");
  if (new Set(config.plans.map(x=>x.id)).size!==ids.length || new Set(config.plans.map(x=>x.path)).size!==ids.length ||
    config.plans.some(x=>!ids.includes(x.id)||!/^\/[a-z0-9-]+\.html$/.test(x.path)||x.path===OVERVIEW||
      !Number.isInteger(x.price)||x.price<=0||!Array.isArray(x.items)||typeof x.title!=="string" || typeof x.summary!=="string" || typeof x.domain!=="boolean"))
    throw new Error("Invalid or repeated WAFA package route");
  const active = require("./website-offer-config.js").offerActive(config.today, config.expires);
  const pages=[[OVERVIEW,renderPage(config,undefined,active)]].concat(
    config.plans.map(plan=>[plan.path,renderPage(config,plan,active)]));
  for(const [slug,html] of pages) {
    const destination=path.join(dist,slug.slice(1));
    if(!fs.existsSync(destination)||fs.readFileSync(destination,"utf8")!==html) fs.writeFileSync(destination,html);
  }
  return pages.map(([slug])=>slug.slice(1));
}
module.exports=offerPages;
module.exports.overview=OVERVIEW;
module.exports.renderPage=renderPage;

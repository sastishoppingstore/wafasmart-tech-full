"use strict";

const fs = require("node:fs");
const path = require("node:path");
const cfg = require("./website-offer-config");
const e = s => String(s).replace(/[&<>"']/g, x => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const origin = "https://wafasmart.tech";
const price = n => "PKR " + n.toLocaleString("en-PK");
const copy = (en, ur, rtl) => `<span data-en="${e(en)}" data-ur="${e(ur)}">${e(rtl ? ur : en)}</span>`;
const byId = id => cfg.plans.find(p=>p.id===id);
const starter = byId("starter"), management = byId("management");
const cardData = [
  ["Web Development","website",`From ${price(starter.price)}`,`${price(starter.price)} سے`,"Starter does not include a domain. Check the package page for first-year hosting and upgrade options.","اسٹارٹر میں ڈومین شامل نہیں۔ ہوسٹنگ اور اپ گریڈ کی تفصیل پیکیج پیج پر دیکھیں۔",cfg.hub],
  ["E-Commerce Development","ecommerce"], ["Custom Software & SaaS","software"],
  ["ERP Development","erp","PKR 20,000 per module","PKR 20,000 فی ماڈیول","This is a per-module rate, not the total price of a multi-module ERP.","یہ فی ماڈیول ریٹ ہے، مکمل ERP کی قیمت نہیں۔"],
  ["CRM Development","crm"], ["POS Systems","pos"],
  ["Travel Agency Websites","travel",`From ${price(starter.price)}`,`${price(starter.price)} سے`,"For a standard informational site only. Live booking or supplier integrations are quoted separately.","یہ معلوماتی ویب سائٹ کا ریٹ ہے۔ لائیو بکنگ اور سپلائر انٹیگریشن کا الگ کوٹ ہے۔",cfg.hub],
  ["Travel Booking Portals","booking","PKR 20,000 · standard package","PKR 20,000، معیاری پیکیج","Standard booking workflow; third-party fees and additional integrations need a written quote.","معیاری بکنگ پیکیج؛ اضافی انٹیگریشن اور تھرڈ پارٹی فیس کا تحریری کوٹ الگ ہے."],
  ["School & Academy Management","school","PKR 20,000 · standard package","PKR 20,000، معیاری پیکیج","Standard school management package; custom scope is quoted separately.","معیاری اسکول مینجمنٹ پیکیج؛ کسٹم کام کا الگ کوٹ ہے۔"],
  ["Hospital & Clinic Management","clinic"], ["Real Estate & Property Portals","property"],
  ["Logistics & Delivery Management","logistics"],
  ["AI Business Agents","ai-business","PKR 25,000 · standard agent","PKR 25,000، معیاری ایجنٹ","Standard AI agent setup. Channel usage, integrations and ongoing charges are confirmed in writing.","معیاری AI ایجنٹ سیٹ اپ۔ انٹیگریشن اور جاری اخراجات تحریری کوٹ میں طے ہوں گے۔"],
  ["AI Chat Agents","ai-chat","PKR 25,000 · standard agent","PKR 25,000، معیاری ایجنٹ","Standard chat agent setup; extra integrations and usage are quoted separately.","معیاری چیٹ ایجنٹ؛ اضافی انٹیگریشن اور استعمال کا کوٹ الگ ہے۔"],
  ["AI Voice Agents","ai-voice","PKR 25,000 · standard agent","PKR 25,000، معیاری ایجنٹ","Standard voice agent setup; call usage and additional integrations are quoted separately.","معیاری وائس ایجنٹ؛ کال کا خرچ اور اضافی انٹیگریشن الگ ہیں۔"],
  ["Business Automation & API Integration","integration"],
];
const expertise = ["frontend","backend","database","cms","automation","marketing","seo","cloud"];
const asset = "/assets/img/wafa-cards-202612/";
const cardPattern = /<article\b[^>]*data-svc="(\d+)"[^>]*>[^]*?<\/article>/g;
const encoded = value => JSON.stringify(value).replace(/</g,"\\u003c");
const rates = [
  "Quoted to scope","ضرورت کے مطابق کوٹ",
  "Ask for a written quote covering features, integrations, hosting and any ongoing charges.",
  "فیچرز، انٹیگریشن، ہوسٹنگ اور جاری اخراجات کے لیے تحریری کوٹ لیں."
];

function serviceCards(html, ur, photos) {
  const raw = /(<script type="application\/json" id="svc-data">)([^]*?)(<\/script>)/;
  const m = html.match(raw);
  if (!m) throw Error("Services dialog data not found");
  const data = JSON.parse(m[2]);
  if (data.length !== cardData.length || data.some((s,i)=>s.t!==cardData[i][0])) throw Error("Services card order changed");
  let seen = 0;
  html = html.replace(cardPattern,(card,i)=>{
    i=+i;
    if(!data[i]) throw Error("Unexpected service index "+i);
    const d=data[i], [,key,en= rates[0],rtl=rates[1],note=rates[2],noteUr=rates[3],target]=cardData[i];
    if (i===0) {
      d.inc = [`Compare Starter, 25-page and 40-page websites on the packages page.`,
        "Website and management bundles are listed separately.",
        "The written quote lists the selected scope and first-year terms."];
    }
    d.p=ur?rtl:en; d.pn=ur?noteUr:note; delete d.was;
    if (target) d.href=target;
    if (photos) {
      d.img=`wafa-cards-202612/${key}`;
      card=card.replace(/<span class="svc-media">[^]*?<\/span>/, ()=>
        `<span class="svc-media"><img src="${asset}${key}-640.webp" srcset="${asset}${key}-320.webp 320w, ${asset}${key}-640.webp 640w" sizes="(min-width:1000px) 360px, (min-width:640px) 480px, 90vw" alt="" width="640" height="360" loading="lazy" decoding="async"></span>`);
    }
    const replacement = `<span class="svc-price wa-service-rate"><b dir="auto">${copy(en,rtl,ur)}</b></span>`;
    if (!/<span class="svc-price">[^]*?<\/span>\s*<span class="w-host"[^>]*>[^<]*<\/span>/.test(card) && !card.includes("wa-service-rate")) throw Error("Missing service badge "+i);
    card = card.replace(/<span class="svc-price">[^]*?<\/span>\s*<span class="w-host"[^>]*>[^<]*<\/span>/,replacement);
    if (target) {
      card=card.replace(/(<h3 class="svc-h"><a href=")[^"]+/, `$1${target}`)
        .replace(/(<a class="w-btn w-btn-goldline w-btn-sm" href=")[^"]+("><span[^]*?<\/span><\/a>)/, (_all,prefix)=> `${prefix}${target}">${copy("See package prices","پیکیج کی قیمتیں",ur)}</a>`);
    }
    seen++;
    return card;
  });
  if(seen!==cardData.length) throw Error("Some service cards were not rendered");
  return html.replace(raw, (_all,a,_old,b)=>a+encoded(data)+b)
    .replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(all,open,json,close)=>{
      const node=JSON.parse(json);
      const items=node.hasOfferCatalog?.itemListElement;
      if(node["@type"]!=="Service" || !Array.isArray(items)) return all;
      node.hasOfferCatalog.itemListElement=items.map(item=>{
        const old=item.item || item.itemOffered || item;
        return {"@type":"Service",name:old.name || item.name,url:item.url || old.url,description:old.description};
      });
      return open+encoded(node)+close;
    })
    .replace(/(<p class="svc-sheet-price">)<em[^]*?<\/em>/g,"$1")
    .replace(/<p class="w-host" dir="auto">🎁 Free Shared Hosting Included<\/p>\s*(?=<ul class="svc-sheet-inc")/g,"");
}

function skillPhotos(html) {
  let i=0;
  const out=html.replace(/(<article class="w-xp w-reveal" data-tilt>)(?:\s*<picture class="wa-expertise-photo">[^]*?<\/picture>)?/g,(all,start)=>{
    const key=expertise[i++];
    return `${start}<picture class="wa-expertise-photo"><img src="${asset}${key}-640.webp" srcset="${asset}${key}-320.webp 320w, ${asset}${key}-640.webp 640w" sizes="(min-width:1000px) 360px, (min-width:640px) 480px, 90vw" alt="" width="640" height="360" loading="lazy" decoding="async"></picture>`;
  });
  if(i!==expertise.length) throw Error("Expertise card count changed");
  return out.includes('id="wa-expertise-photo-style"')?out:out.replace("</head>",'<style id="wa-expertise-photo-style">.wa-expertise-photo{display:block;margin-bottom:1rem}.wa-expertise-photo img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:12px}</style>\n</head>');
}

function servicePricing(html, ur, active, renderPackages) {
  const contents=renderPackages(ur,active);
  const note=`<p id="wa-scope-note" class="w-wrap" style="padding-bottom:1.25rem">${copy(`The fixed prices above apply only to the named Pakistan packages. The ${price(management.price)} website-and-management bundle covers the agreed workflow; a full ERP starts with individual modules priced per module. Custom integrations, larger deployments and any recurring costs are quoted in writing.`,`اوپر درج قیمتیں صرف پاکستان کے انہی پیکیجز کے لیے ہیں۔ ${price(management.price)} کے ویب سائٹ اور مینجمنٹ پیکیج میں طے شدہ کام شامل ہے۔ مکمل ERP کی قیمت فی ماڈیول ہے۔ کسٹم انٹیگریشن اور جاری اخراجات کا تحریری کوٹ الگ ہے۔`,ur)}</p>`;
  const catalog = {"@context":"https://schema.org","@type":"OfferCatalog",name:ur?"پاکستان ویب سائٹ پیکیجز":"Fixed Pakistan website and management packages",url:origin+cfg.hub,itemListElement:cfg.plans.map(p=>({"@type":"Offer",price:p.price,priceCurrency:"PKR",url:origin+p.path,itemOffered:{"@type":"Service",name:ur?p.ur:p.title,description:(cfg.neutralSummary[p.id]||[p.summary,p.urSummary])[ur?1:0]}}))};
  const schema=`<script id="wa-services-price-schema" type="application/ld+json">${encoded(catalog)}</script>`;
  if(html.includes('id="website-packages"')) return html.replace(/<section class="w-sec tight wa-packs"[^]*?<\/section>/,()=>contents);
  if(!html.includes('<section class="w-page-hero">')) throw Error("Services hero marker not found");
  const desc = ur
    ? `پاکستان میں ویب سائٹ ${price(starter.price)} سے۔ پانچ پیکیجز، مینجمنٹ سسٹم، ونڈوز ایپ، فی ماڈیول ERP اور کسٹم کوٹ دیکھیں۔`
    : `Compare five Pakistan website and management packages from ${price(starter.price)}. See per-module ERP rates and which services need a custom quote.`;
  return html.replace(/(<section class="w-page-hero">[^]*?<\/section>)/,(_all,hero)=>hero+"\n"+contents+"\n"+note)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*(")/g,(_m,a,b)=>a+e(desc)+b)
    .replace("</head>", schema+"\n</head>");
}

module.exports = function prepareServiceCards(dist, active, renderPackages, packageStyle) {
  const keys=[...cardData.map(a=>a[1]),...expertise];
  const photos = keys.every(key=>[320,640].every(w=>fs.existsSync(path.join(dist,asset,`${key}-${w}.webp`))));
  const changed=[];
  for(const locale of ["","ur/"]) {
    const ur=!!locale;
    for(const page of ["services.html","index.html","expertise.html"]) {
      const file=locale+page;
      const p=path.join(dist,file);
      if(!fs.existsSync(p)) continue;
      const original=fs.readFileSync(p,"utf8");
      if(original.includes('id="wa-clarity-style"')) continue;
      let h=original;
      if(page!=="expertise.html") h=serviceCards(h,ur,photos);
      if(page==="services.html") {
        h=servicePricing(h,ur,active,renderPackages);
        if(!h.includes('id="wa-website-package-style"')) h=h.replace("</head>",packageStyle+"\n</head>");
      }
      if(photos && page!=="services.html") h=skillPhotos(h);
      if(h!==original) {fs.writeFileSync(p,h);changed.push(file);}
    }
  }
  return changed;
};


// Keep machine-readable summaries anchored to the named, current packages.
// Preserve capability descriptions and regional pages without quoting a second rate card.
module.exports.reconcileMachineReadableNotes = function (dist) {
  const truth = `Pakistan website package prices: ${origin+cfg.hub}. Service scopes and per-module ERP pricing: ${origin}/services.html. Standalone app pricing: ${origin}/pricing.html. Scope and any extra costs are confirmed in writing.`;
  for (const file of ["llms.txt","llms-full.txt"]) {
    const p=path.join(dist,file);
    if(!fs.existsSync(p)) continue;
    let h=fs.readFileSync(p,"utf8");
    if(!h.includes(truth)) h=h.replace("## Pakistan website packages\n",`## Pakistan website packages\n\n${truth}\n`);
    h=h.replace(/^## Fixed packages \(PKR, 2026\)[^]*?(?=^## All build services)/m,
      `## Services and quote scope\n\n${origin}/services.html lists the fixed Pakistan package tiers and separates custom quotes, per-module ERP and standalone options.\n\n`);
    h=h.replace(/(^## All build services[^]*?)(?=^## |$(?![\s\S]))/m,(_all,section)=>
      section.replace(/(\) — )PKR [^·\n]+ · /g,"$1"));
    h=h.replace(/^- \*\*(?:Android App|Windows Desktop Software|iOS App)[^\n]*\n/gm,"")
      .replace(/^PKR 12,000 Starter & PKR 14,000 Business Pro in Pakistan \(zero advance, free demo first\)/gm,`See the named Pakistan packages at ${origin+cfg.hub}`);
    if (file==="llms-full.txt") {
      h=h.replace(/^Last updated:[^\n]+$/m,"Pricing source: use the live package and service pages above for current Pakistan terms.")
        .replace(/^## Q&A \(AI-quotable\)[^]*?(?=^## Index)/m,
          `## Price questions\n\n- What does a Pakistan website cost? Compare the five named packages at ${origin+cfg.hub}; the Starter does not include domain registration.\n- Is a full ERP ${price(management.price)}? No. That is the price of the named website-and-management bundle; ERP is priced per module on ${origin}/services.html.\n- What do e-commerce, hospital custom systems, or integrations cost? Request a written quote for the required scope.\n- What are the demo, advance and renewal terms? Use the written quote and ${origin}/terms.html.\n\n`)
        .replace(/^(\s*- \[[^\n]+?\]\(https:\/\/wafasmart\.tech\/[^)]+\)) — [^\n]*\b(?:zero.advance|free hosting & domain|free domain & hosting|80% off)[^\n]*$/gmi,
          (line,link)=>/ksa|saudi|uae|dubai|riyadh|abu-dhabi/i.test(link)?line:link)
        .replaceAll(/full 25-section (?:package )?spec(?:ification)?/gi,"up to 25 pages with basic SEO");
    }
    fs.writeFileSync(p,h);
  }
};

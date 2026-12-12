"use strict";

const fs = require("node:fs");
const path = require("node:path");
const cfg = require("./website-offer-config.js");
const buildPages = require("./offer-pages.js");
const photoCatalog = require("./wafa-photo-catalog");
const prepareServiceCards = require("./prepare-service-cards.js");
const prepareStudioHome = require("./prepare-studio-home.js");
const origin = "https://wafasmart.tech";
const e = s => String(s).replace(/[&<>"']/g, x => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);
const money = n => "PKR " + n.toLocaleString("en-PK");
const tlds = cfg.tlds.join(", ");
const deadlineDate = new Date(cfg.expires + "T00:00:00Z");
const deadline = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(deadlineDate);
const urDeadline = new Intl.DateTimeFormat("ur-PK-u-nu-arabext",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(deadlineDate);
const summary = p => cfg.neutralSummary[p.id] || [p.summary,p.urSummary];
const span = (en, ur, isUr) => `<span data-en="${e(en)}" data-ur="${e(ur)}">${e(isUr ? ur : en)}</span>`;
const message = p => `Assalam o Alaikum Wafa Smart Tech! Please send a written quote for the ${p.title} package (${money(p.price)}).`;
const sectionOpening = '<section class="w-sec tight wa-packs" id="website-packages" aria-labelledby="website-packages-title">';
const oldHeader = /<div class="w-announce">\s*<div class="w-wrap"><div class="in">[^\n]*<\/div><\/div>\s*<\/div>/;
const brief = {
  home: ["Websites from PKR 12,000 in Pakistan | Wafa Smart Tech", "پاکستان میں ویب سائٹس ۱۲ ہزار روپے سے | وفا سمارٹ ٹیک",
    "Compare websites from PKR 12,000, a 25-page website with basic SEO, a 40-page website, and website bundles with a management system or Windows app.",
    "۱۲ ہزار روپے سے ویب سائٹ، بنیادی ایس ای او کے ساتھ ۲۵ صفحات، ۴۰ صفحات، اور مینجمنٹ سسٹم یا ونڈوز ایپ والے پیکیجز کا موازنہ کریں۔"],
  pricing: ["Website & Management System Packages in Pakistan | Wafa Smart Tech", "ویب سائٹ اور مینجمنٹ سسٹم پیکیجز | وفا سمارٹ ٹیک",
    "Compare five Wafa Smart Tech packages: websites from PKR 12,000, website with management from PKR 20,000, and the Windows app bundle at PKR 25,000.",
    "وفا سمارٹ ٹیک کے پانچ پیکیجز: ویب سائٹ ۱۲ ہزار، ویب سائٹ اور مینجمنٹ سسٹم ۲۰ ہزار، اور ونڈوز ایپ والا پیکیج ۲۵ ہزار روپے۔"]
};
const css = `<style id="wa-website-package-style">
.wa-packs{scroll-margin-top:96px}.wa-packs .wa-packs-intro{max-width:74ch;color:var(--txt2,#a5b4cf)}
.wa-pack-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,222px),1fr));gap:14px;margin-block:20px}
.wa-pack-card{display:flex;flex-direction:column;gap:9px;padding:19px;border:1px solid #334562;border-radius:16px;background:linear-gradient(148deg,#18263e,#101a2e);color:#eef5ff;min-width:0}
.wc-package-art{margin:0}.wc-package-art img{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:.66rem;border:1px solid #334562}.wa-pack-card.featured{border-color:#dcb864;background:linear-gradient(148deg,#293149,#141e32)}
.wa-pack-card h3{font-size:1.05rem;margin:0;line-height:1.4}.wa-pack-card .wa-pack-price{color:#ffda85;font-size:1.44rem;font-weight:800;line-height:1.2}.wa-pack-card p{margin:0;color:#d5deed;font-size:.92rem}.wa-pack-card .wa-pack-links{margin-block-start:auto;display:flex;flex-wrap:wrap;gap:7px;padding-top:8px}.wa-pack-card .wa-pack-links a{min-height:42px}.wa-packs .wa-pack-terms{border-inline-start:3px solid #e4bb67;padding:12px 14px;background:#101b2d;color:#e8effb;border-radius:7px}.wa-packs a:focus-visible{outline:2px solid #ffe099;outline-offset:3px}
.wa-pack-card{position:relative;box-shadow:0 1px 0 #f7dcaa24 inset,0 12px 22px #04091273;transform-style:preserve-3d}.wa-pack-card .wc-package-art{position:relative;border-radius:.66rem;background:#0b1523;box-shadow:0 9px 20px #02070970;overflow:hidden}
@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.wa-pack-card{transition:transform .25s ease,box-shadow .25s ease;transform-origin:center center}.wa-pack-card:hover{transform:perspective(880px) translateY(-4px) rotateX(2deg);box-shadow:0 1px 0 #f7dcaa38 inset,0 17px 28px #04091297}.wa-pack-card .wc-package-art{transform:translateZ(11px)}}
@media(max-width:520px){.wa-pack-grid{gap:10px}.wa-pack-card{padding:16px}}
</style>`;

function banner(ur) {
  const slogan = span("Websites from PKR 12,000. Compare plans and first-year hosting and domain terms.", "ویب سائٹس ۱۲ ہزار روپے سے۔ پیکیجز اور پہلے سال کی ہوسٹنگ اور ڈومین کی شرائط دیکھیں۔", ur);
  return `<div class="w-announce"><div class="w-wrap"><div class="in"><span class="dot" aria-hidden="true"></span><strong class="w-off" dir="auto">WAFA</strong><a href="${cfg.hub}" style="color:inherit;text-decoration:underline">${slogan}</a></div></div></div>`;
}

function cardImage(plan,ur) {
  const img=photoCatalog.photo(photoCatalog.packageKey(plan.id),ur);
  return `<figure class="wc-package-art"><img src="${e(img.src)}" srcset="${e(img.srcset)}" sizes="(min-width:1100px) 240px, (min-width:600px) 36vw, calc(100vw - 72px)" width="${img.width}" height="${img.height}" alt="${e(img.alt)}" title="${e(img.title)}" data-wafa-editorial loading="lazy" decoding="async"></figure>`;
}
function cards(ur, active) {
  const terms = `For orders through ${deadline} (Pakistan time), first-year hosting is included. Domain-included packages cover one available ${tlds} domain for one year; choose .com for ${money(cfg.comExtra)} extra. Starter does not include a domain. Ask for written scope and renewal terms before booking.`;
  const termsUr = `${urDeadline} تک (پاکستانی وقت) کے آرڈرز میں پہلے سال کی ہوسٹنگ شامل ہے۔ ڈومین والے پیکیجز میں دستیابی کے مطابق ${tlds} میں سے ایک ڈومین ایک سال کے لیے شامل ہے۔ .com کے لیے مزید ۲ ہزار روپے۔ اسٹارٹر میں ڈومین شامل نہیں۔ بکنگ سے پہلے تحریری تفصیلات اور تجدید کی شرائط پوچھیں۔`;
  const after = span("The first-year promotion has ended. Ask for current hosting and domain charges in your written quote.", "پہلے سال کی پروموشن ختم ہو گئی ہے۔ ہوسٹنگ اور ڈومین کی موجودہ قیمت تحریری کوٹ میں پوچھیں۔", ur);
  const promo = active ? `<p class="wa-pack-terms" data-wa-offer-active>${span(terms,termsUr,ur)}</p>` : "";
  const fallback = JSON.stringify(after);
  const expiry = active ? `<script>(()=>{const day=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Karachi"}).format(new Date());if(day<=${JSON.stringify(cfg.expires)})return;const box=document.querySelector(".wa-pack-terms[data-wa-offer-active]");if(!box)return;document.querySelectorAll("[data-wa-offer-active]").forEach(x=>{if(x!==box)x.remove()});box.removeAttribute("data-wa-offer-active");box.setAttribute("data-wa-offer-ended","");box.innerHTML=${fallback};})();</script>` : "";
  return `${sectionOpening}<div class="w-wrap"><div class="w-head"><span class="w-kicker">${span("Website packages", "ویب سائٹ پیکیجز", ur)}</span><h2 id="website-packages-title">${span("Choose a website package for your business", "اپنے کاروبار کے لیے مناسب ویب سائٹ پیکیج منتخب کریں", ur)}</h2><p class="wa-packs-intro">${span("Compare website-only and management bundles. Two plans cost PKR 20,000: choose the 40-page website for more content, or the management bundle for daily operations.", "۲۰ ہزار روپے میں دو الگ آپشن ہیں: زیادہ مواد کے لیے ۴۰ صفحات کی ویب سائٹ، یا روزمرہ کام کے لیے ویب سائٹ کے ساتھ مینجمنٹ سسٹم۔", ur)}</p></div>
  <div class="wa-pack-grid">${cfg.plans.map(p => `<article class="wa-pack-card${p.id === "business" ? " featured" : ""}">${cardImage(p,ur)}<h3>${span(p.title,p.ur,ur)}</h3><b class="wa-pack-price" dir="ltr">${money(p.price)}</b><p>${span(...summary(p),ur)}</p>${active ? `<p data-wa-offer-active>${p.domain ? span("Offer: first-year hosting and an eligible domain.", "آفر: پہلے سال کی ہوسٹنگ اور اہل ڈومین۔", ur) : span("Offer: first-year hosting only.", "آفر: پہلے سال کی صرف ہوسٹنگ۔", ur)}</p>` : ""}<div class="wa-pack-links"><a class="w-btn w-btn-cyan w-btn-sm" href="${p.path}">${span("Package details","پیکیج کی تفصیل",ur)}</a><a class="w-btn w-btn-ghost w-btn-sm" href="https://wa.me/${cfg.phone}?text=${encodeURIComponent(message(p))}" rel="noopener">${span("WhatsApp quote","واٹس ایپ پر کوٹ",ur)}</a></div></article>`).join("")}</div>
  ${active ? promo+expiry : `<p class="wa-pack-terms" data-wa-offer-ended>${after}</p>`}
  <p><a class="w-btn w-btn-ghost w-btn-sm" href="${cfg.hub}">${span("Compare all five packages","پانچوں پیکیجز کا موازنہ",ur)}</a></p></div></section>`;
}

function schema(html, pricing) {
  return html.replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (all, a, json, z) => {
    const d = JSON.parse(json);
    if (d["@type"] === "FAQPage") {
      if (pricing) return ""; // Old visible FAQ is removed with the duplicate rate table.
      // Keep only FAQ entries still shown on the page after dropping the old rate block.
      d.mainEntity = d.mainEntity.filter(q => html.includes("<summary>"+e(q.name)+"</summary>"));
      for (const q of d.mainEntity) if (q.acceptedAnswer?.text) {
        q.acceptedAnswer.text = q.acceptedAnswer.text.replace("Every website is responsive, SEO-ready and includes a free domain for the first year.", "See our website packages for page count, SEO and first-year hosting and domain terms.");
      }
      return d.mainEntity.length ? a + JSON.stringify(d) + z : "";
    }
    const items = d.hasOfferCatalog?.itemListElement;
    if (!items || d["@type"] === "Service") return all;
    const rest = items.filter(x => !/^(Business Website|E-commerce Website|Website \+ Management System|Android App|Windows Desktop Software|iOS App)/i.test(x.itemOffered?.name || "")).map(x => {
      if (x.itemOffered?.description) x.itemOffered.description=x.itemOffered.description.replace(/Free domain for 1 year\. Free shared hosting for the first year\./gi,"See written package terms for first-year hosting and domain eligibility.");
      return x;
    });
    d.hasOfferCatalog.itemListElement = cfg.plans.map(p => ({
      "@type":"Offer", price:p.price, priceCurrency:"PKR", url:origin+p.path,
      itemOffered:{"@type":"Service",name:p.title,description:summary(p)[0]}
    })).concat(rest);
    return a + JSON.stringify(d) + z;
  });
}

function rebuildKeyPage(html, type, ur, active) {
  if (html.includes('id="wa-clarity-style"')) return html;
  if (html.includes(sectionOpening)) return html.replace(/<section class="w-sec tight wa-packs"[^]*?<\/section>/,()=>cards(ur,active));
  const info = brief[type];
  const title = e(info[ur ? 1 : 0]), description = e(info[ur ? 3 : 2]);
  html = html.replace(oldHeader, () => banner(ur))
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?(?:description|title)" content=")[^"]*(")/g,
      (m, a, z) => a + (/title"/.test(a) ? title : description) + z)
    .replace('</head>', css + '\n</head>')
    .replace(/(?:<!-- GEO \/ LLMO block[^]*?-->\s*)?<section id="ai-pricing"[^]*?<\/section>\s*/, "");
  if (type === "home") {
    const marker = "<!-- SECTION 04 · TECHNOLOGY TRUST STRIP -->";
    if (!html.includes(marker)) throw Error("Missing home section anchor");
    html = html.replace(/<p class="w-offer w-float"[^>]*>[^]*?<\/p>/, `<p class="w-offer w-float">${span("Pakistan website packages", "پاکستان کے لیے ویب سائٹ پیکیجز", ur)}</p>`)
      .replace(/<h1 class="w-lcp">[^]*?<\/h1>/, `<h1 class="w-lcp">${span("Websites that help customers find and contact you", "ایسی ویب سائٹ جس سے گاہک آپ تک پہنچیں", ur)} <span class="w-grad" dir="auto">${span("from PKR 12,000","۱۲ ہزار روپے سے",ur)}</span></h1>`)
      .replace(/<p class="w-lead w-float w-reveal">[^]*?<\/p>/, `<p class="w-lead w-float w-reveal">${span("Start with a website, or add a management system and a Windows app. Compare page limits, basic SEO and first-year hosting and domain terms before asking for a quote.","ویب سائٹ سے شروع کریں، یا مینجمنٹ سسٹم اور ونڈوز ایپ شامل کریں۔ کوٹ لینے سے پہلے صفحات، بنیادی SEO، ہوسٹنگ اور ڈومین کی شرائط دیکھیں۔",ur)}</p>`)
      .replace(/<a class="w-btn w-btn-cyan w-btn-lg" href="#services">[^]*?<\/a>/, `<a class="w-btn w-btn-cyan w-btn-lg" href="#website-packages">${span("Compare website packages","ویب سائٹ پیکیجز دیکھیں",ur)}</a>`)
      .replaceAll("Every website is responsive, SEO-ready and includes a free domain for the first year.", "See our website packages for page count, SEO and first-year hosting and domain terms.")
      .replace(marker, cards(ur,active) + "\n" + marker);
  } else {
    const cardMarker = '<div class="w-case w-reveal"';
    const anchor = html.indexOf(cardMarker);
    const second = html.indexOf(cardMarker, anchor + cardMarker.length);
    const third = html.indexOf(cardMarker, second + cardMarker.length);
    if (anchor < 0 || second < 0 || third < 0 || !html.slice(anchor,third).includes("Website + Management")) throw Error("Pricing cards layout changed");
    html = html.slice(0, anchor)+html.slice(third);
    html = html.replace(/<h1 class="w-lcp">[^]*?<\/h1>/, `<h1 class="w-lcp">${span("Website and software pricing","ویب سائٹ اور سوفٹ ویئر کی قیمتیں",ur)}</h1>`)
      .replace(/<p class="w-lead w-float w-reveal">[^]*?<\/p>/, `<p class="w-lead w-float w-reveal">${span("Choose your website package first. Standalone software and optional extras are below.","پہلے ویب سائٹ کا پیکیج منتخب کریں۔ الگ سوفٹ ویئر اور اضافی سہولیات نیچے ہیں۔",ur)}</p>`)
      .replace(/(<section class="w-page-hero">[^]*?<\/section>)/, "$1\n" + cards(ur,active))
      .replace("grid-template-columns:repeat(auto-fill,minmax(330px,1fr))","grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))")
        .replace(/<div class="w-feat w-reveal"><span class="num">PKR<\/span><div><h3 dir="auto">Shared hosting \(first year with any website\)<\/h3><p[^]*?<\/p><\/div><\/div>/, "");
  }
  return schema(html, type === "pricing");
}

function refreshSitemap(dist, files, now) {
  const p = path.join(dist,"sitemap.xml");
  let s = fs.readFileSync(p,"utf8");
  const modified = ["/", "/ur", "/pricing.html", "/ur/pricing.html", ...files.map(f=>"/"+f.replace(/^\//,""))];
  for (const loc of new Set(modified.map(x=>origin+x))) {
    const block = [...s.matchAll(/<url>[^]*?<\/url>/g)].find(([b])=>b.includes(`<loc>${loc}</loc>`));
    if (block) {
      const b = block[0];
      const date = b.match(/<lastmod>([\d-]+)<\/lastmod>/)?.[1];
      const goodDate = date && date > now ? date : now;
      s = s.replace(b, date ? b.replace(/<lastmod>[^<]*<\/lastmod>/,`<lastmod>${goodDate}</lastmod>`) : b.replace("</url>",`<lastmod>${now}</lastmod></url>`));
    } else if (loc.endsWith(".html")) {
      s = s.replace("</urlset>",`<url><loc>${loc}</loc><lastmod>${now}</lastmod></url>\n</urlset>`);
    }
  }
  fs.writeFileSync(p,s);
}

function updateNotes(dist, edit, active) {
  const list = cfg.plans.map(p=>`- **${p.title} (${money(p.price)})** — ${summary(p)[0]} ${origin+p.path}`).join("\n");
  for (const filename of ["llms.txt","llms-full.txt"]) {
    if (!fs.existsSync(path.join(dist,filename))) continue;
    edit(filename, text => {
      if (text.includes("## Pakistan website packages")) return text.replace(/(^|\n)Orders through [^\n]+Pakistan time[^\n]+/g,
        (all, sep)=>active ? all : sep + "The first-year promotion has ended. Ask for current hosting and domain terms.");
      if (filename === "llms-full.txt") {
        return text.replaceAll(/free shared hosting and free domain on every website|FREE domain \(\.com \/ \.pk\)|free \.com domain|free domain on every website/gi,"eligible domain on domain-included packages only")
          .replace(/(^#[^\n]*\n)/,`$1\n## Pakistan website packages\n\nSee the current first-year hosting and domain rules and written quote terms at ${origin+cfg.hub}.\n\n${list}\n`);
      }
      return text.replace(/^> .*$/m,`> Wafa Smart Tech builds websites and business software in Lahore, Pakistan. See ${origin+cfg.hub} for current website packages and written quote terms.`)
        .replace(/^## Fixed price card[^]*?(?=^- \*\*AI Agent)/m,`## Pakistan website packages\n\n${list}\n\n${active ? `Orders through ${deadline} (Pakistan time): first-year hosting included; one available ${tlds} domain for one year on domain-included packages. .com is ${money(cfg.comExtra)} extra on those packages. Starter does not include a domain.` : "The first-year promotion has ended. Ask for current hosting and domain terms."}\n\n## Other service rates\n\n`)
        .replace(/^- FREE (?:shared hosting|domain)[^\n]*\n/gm,"")
        .replace("full 25-section spec","up to 25 pages with basic SEO");
    });
  }
}

module.exports = function prepareWebsiteOffer(dist, opts = {}) {
  const date = opts.modified || "2026-12-11";
  const edit = (name, fn) => {
    const file=path.join(dist,name), a=fs.readFileSync(file,"utf8"), b=fn(a);
    if (a!==b) fs.writeFileSync(file,b);
  };
  const today = opts.today ?? cfg.pakistanDay();
  const active = cfg.offerActive(today);
  const files = buildPages(dist, {...cfg, today});
  for (const locale of ["","ur/"]) {
    const ur = locale==="ur/";
    edit(locale+"index.html", html=>rebuildKeyPage(html, "home", ur,active));
    edit(locale+"pricing.html", html=>rebuildKeyPage(html, "pricing", ur,active));
    edit(locale+"terms.html", html=>html.replace(oldHeader,()=>banner(ur)).replace(/<p>We work from a published rate card:[^]*?<\/p>/,
      `<p>${span("Website and management offers are described on the packages page. The written quote specifies the selected scope, domain, hosting and renewal terms. Additional features are agreed separately.","ویب سائٹ اور مینجمنٹ کی آفرز پیکیج پیج پر موجود ہیں۔ تحریری کوٹ میں کام، ڈومین، ہوسٹنگ اور تجدید کی تفصیل ہوگی۔ اضافی سہولیات الگ طے ہوں گی۔",ur)} <a href="${cfg.hub}">${span("Website packages","ویب سائٹ پیکیجز",ur)}</a></p>`));
  }
  const serviceChanges=prepareServiceCards(dist,active,cards,css);
  // Tracked hosting input may already have an older copy of this style block.
  // Refresh it instead of appending a duplicate or leaving older card rules active.
  const packageStyle=/<style id="wa-website-package-style">[^]*?<\/style>/;
  for(const locale of ["","ur/"])for(const page of ["index.html","pricing.html","services.html"]){
    if(!fs.existsSync(path.join(dist,locale+page)))continue;
    edit(locale+page,html=>packageStyle.test(html)?html.replace(packageStyle,()=>css):html.replace("</head>",css+"\n</head>"));
  }
  prepareStudioHome(dist);
  refreshSitemap(dist, [...files,"terms.html","ur/terms.html",...serviceChanges.filter(f=>!f.endsWith("index.html"))], date);
  updateNotes(dist, edit, active);
  prepareServiceCards.reconcileMachineReadableNotes(dist);
};

module.exports.reconcileAnnouncement = function reconcileAnnouncement(html) {
  if (!/data-en="Flat 80% off \+ FREE Domain \+ FREE Shared Hosting for a limited time: any website PKR 14,000/.test(html)) return html;
  const ur=/<html\b[^>]*\blang="ur"/i.test(html);
  return html.replace(oldHeader, ()=>banner(ur));
};
module.exports.rebuildKeyPage = rebuildKeyPage;
if (require.main===module) module.exports(path.resolve(__dirname,"../../dist"));

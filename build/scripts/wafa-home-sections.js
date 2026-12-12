"use strict";

// Bilingual editorial homepage. Service prices and client iframe rules are
// intentionally owned by the existing catalogue and client-preview modules.
const e = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const L = (en, ur) => [en, ur];
const more = (path, ur) => (ur ? "/ur" : "") + path;
const why = [
 ["01", L("Get the scope in writing","تحریری اسکوپ حاصل کریں"), L("See page limits, included features and renewal terms before you approve any work.","منظوری سے پہلے صفحات کی حد، شامل فیچرز اور تجدید کی شرائط دیکھیں۔")],
 ["02", L("Try the journey on a phone","موبائل پر تجربہ دیکھیں"), L("Open a working demo, find the key action and see how a customer would use it.","کام کرتا ڈیمو کھولیں، اہم بٹن دیکھیں اور سمجھیں کہ صارف اسے کیسے استعمال کرے گا۔")],
 ["03", L("Agree on the handover","ہینڈ اوور پہلے طے کریں"), L("Decide who will edit content, which accounts you’ll need and how support will work.","طے کریں مواد کون اپڈیٹ کرے گا، کن اکاؤنٹس کی ضرورت ہوگی اور سپورٹ کیسے ملے گی۔")]
];
const expertise = [
 ["website",L("Web design & development","ویب ڈیزائن اور ڈیولپمنٹ"),L("Responsive layouts, enquiry flows and manageable content.","ریسپانسیو لے آؤٹ، انکوائری اور آسان مواد کی اپڈیٹ۔"),"/services/web-development-pakistan"],
 ["ecommerce",L("E-commerce","ای کامرس"),L("Catalogue, checkout and a clear view of each order.","کیٹلاگ، چیک آؤٹ اور ہر آرڈر کی واضح تفصیل۔"),"/services/ecommerce-development-pakistan"],
 ["erp",L("ERP & business systems","ای آر پی اور بزنس سسٹمز"),L("Inventory, sales and reporting in one connected workspace.","اسٹاک، سیلز اور رپورٹس ایک مربوط نظام میں۔"),"/services/erp-software-pakistan"],
 ["booking",L("Booking & travel workflows","بکنگ اور ٹریول ورک فلو"),L("Package discovery, enquiry forms and staff-confirmed handoffs.","پیکیجز، انکوائری فارم اور عملے کی تصدیق کے ساتھ رابطہ۔"),"/services/travel-booking-portal-pakistan"],
 ["ai-business",L("AI assistants & automation","اے آئی اسسٹنٹس اور آٹومیشن"),L("Route requests, remove repetitive steps and hand exceptions to people.","درخواستوں کو آگے بھیجیں، تکراری کام کم کریں اور خاص کیسز عملے کو دیں۔"),"/services/ai-voice-chat-agents-pakistan"],
 ["seo",L("SEO & search visibility","ایس ای او اور سرچ پر رسائی"),L("Technical search foundations, performance checks and useful landing pages.","ٹیکنیکل سرچ بنیاد، کارکردگی کی جانچ اور مفید لینڈنگ پیجز۔"),"/seo-services-agency-pakistan-top-ranking.html"]
];
const demos = [
 ["travel",L("WAFA Travel & Tours","وفا ٹریول اینڈ ٹورز"),L("See how a travel site presents tours and Umrah packages, then leads into an enquiry.","دیکھیں ٹریول ویب سائٹ ٹورز اور عمرہ پیکیجز دکھا کر انکوائری تک کیسے لے جاتی ہے۔"),"/demo4/"],
 ["clinic",L("Sterlix surgical catalogue","سٹرلکس سرجیکل کیٹلاگ"),L("Browse a product-led catalogue designed for quote requests and repeat visitors.","پروڈکٹ کیٹلاگ دیکھیں جس میں کوٹ مانگنا اور دوبارہ مصنوعات تلاش کرنا آسان ہے۔"),"/demo30/"],
 ["construction",L("NEXORA construction showcase","نیکسورا تعمیراتی شوکیس"),L("Explore a developer’s project portfolio, availability and enquiry flow.","ڈیولپر کے پروجیکٹس، دستیابی اور انکوائری کا طریقہ دیکھیں۔"),"/demo40/"]
];
const specialties = [
 ["JR","jamshaid-rana",["PHP","Laravel","REST APIs","ERP"],"#f2c378"],
 ["AR","ahsan-rajpoot",["Meta Ads","Google Ads","Lead Generation"],"#8ae1ca"],
 ["FG","fazeelat-gulshair-rana",["Technical SEO","On-page SEO","Core Web Vitals"],"#d0afff"],
 ["RA","rana-ali-hassan",["PHP","Laravel","Next.js","React"],"#82bbff"]
];

function render({ur, art, location, clients, team, toolRows, clientPreview, head, tr, section, split, grid, card, button, quoteURL}) {
 const homeCard = (row, words, mark, localizedURL = false) => {
  const [key,title,desc,url] = row;
  const v = typeof art.visual === "function" ? art.visual(key,ur) : null;
  const alt = v?.alt || (ur ? title[1] + " کا تصوراتی ڈیزائن، وفا سمارٹ ٹیک" : title[0] + " design concept by WAFA Smart Tech");
  const html = card(title,desc,v?.src || art.cover(key),alt,button(localizedURL && url.startsWith("/services/") ? more(url,ur) : url,words,ur),ur,null,mark);
  return v?.srcset ? html.replace(/(<img src="[^"]+")/, '$1 srcset="'+e(v.srcset)+'" sizes="(max-width: 610px) 94vw, (max-width: 930px) 46vw, 32vw"') : html;
 };
 const feature = (preferred, fallback, caption) => {
  const v = typeof art.visual === "function" ? art.visual(preferred,ur) : null;
  const label = caption[ur ? 1 : 0];
  return '<figure class="wc-feature wh-feature"><img src="'+e(v?.src || art.cover(fallback))+'" '+(v?.srcset?'srcset="'+e(v.srcset)+'" sizes="(max-width: 660px) 94vw, 47vw" ':'')+'width="'+(v?.width || 640)+'" height="'+(v?.height || 360)+'" alt="'+e(v?.alt || label)+'" title="'+e(v?.title || label)+'" loading="lazy" decoding="async"><figcaption>'+tr(caption,ur)+'</figcaption></figure>';
 };
 const buttons=(...parts)=>'<div class="wc-art-links">'+parts.join("")+'</div>';
 const about = section("about",
  split(head(L("02 / STUDIO","۰۲ / اسٹوڈیو"),L("A software house for the way you work.","آپ کے کام کے طریقے کے مطابق سافٹ ویئر ہاؤس۔"),L("WAFA Smart Tech designs websites, develops business systems and connects tools your team already uses. Start with a useful first release, then add what your business needs next.","وفا سمارٹ ٹیک ویب سائٹس اور بزنس سسٹمز بناتی ہے اور آپ کی ٹیم کے موجودہ ٹولز کو جوڑتی ہے۔ پہلے کارآمد ورژن سے آغاز کریں، پھر ضرورت کے مطابق آگے بڑھیں۔"),ur)+buttons(
    button(more("/about.html",ur),L("Get to know WAFA","وفا کو جانیں"),ur),
    button("#demos",L("Try a demo","ڈیمو آزمائیں"),ur,true)),
   feature("team","team",L("WAFA studio design concept. Not a team photograph.","وفا اسٹوڈیو کا تخیلاتی منظر۔ یہ ٹیم کی اصل تصویر نہیں ہے۔"))));
 const whyUs = section("why-choose-us",
  split(head(L("03 / WHY WAFA","۰۳ / وفا کیوں"),L("Know what you’re getting before work starts.","کام شروع ہونے سے پہلے جانیں کیا ملے گا۔"),null,ur)+
   '<ol class="wh-steps">'+why.map(([n,title,body])=>'<li><span class="wh-step-no" aria-hidden="true">'+n+'</span><div><h3>'+tr(title,ur)+'</h3><p>'+tr(body,ur)+'</p></div></li>').join("")+'</ol>',
   feature("workflow","integration",L("WAFA project workflow concept: scope, preview and handover.","وفا پروجیکٹ ورک فلو کا نمونہ: اسکوپ، پری ویو اور ہینڈ اوور۔"))));
 const xp = section("expertise",
  head(L("04 / EXPERTISE","۰۴ / مہارت"),L("Design, engineering and search.","ڈیزائن، انجینئرنگ اور سرچ۔"),L("Explore the capabilities behind our websites, business systems and marketing work.","ہماری ویب سائٹس، بزنس سسٹمز اور مارکیٹنگ کے پیچھے مہارتیں دیکھیں۔"),ur)+
   grid(expertise.map(row=>homeCard(row,L("Explore service","سروس دیکھیں"),null,true)))+
   buttons(button(more("/expertise.html",ur),L("See all expertise","تمام مہارتیں دیکھیں"),ur,true)));
 const people = section("team",
  head(L("05 / THE TEAM","۰۵ / ٹیم"),L("Meet the people behind the work.","کام کرنے والی ٹیم سے ملیں۔"),L("Choose the expertise you need to discuss your next build, campaign or search project.","اپنی ویب سائٹ، مہم یا سرچ پروجیکٹ کے لیے متعلقہ ماہر سے ملیں۔"),ur)+
  '<div class="wh-team">'+team.map(([en,u,roleEn,roleUr,descEn,descUr],i)=>{
    const [initials,id,tags,hue]=specialties[i];
    const portrait=i===0
     ? '<img src="/assets/img/founder-320.webp" class="wh-person-photo" width="96" height="96" alt="'+e(ur ? u+"، وفا سمارٹ ٹیک" : en+", WAFA Smart Tech")+'" loading="lazy" decoding="async">'
     : '<span class="wh-monogram" aria-hidden="true">'+initials+'</span>';
    return '<article class="wh-person" style="--wh-person-accent:'+hue+'">'+portrait+'<div><h3>'+tr(L(en,u),ur)+'</h3><p class="wh-role">'+tr(L(roleEn,roleUr),ur)+'</p><p>'+tr(L(descEn,descUr),ur)+'</p><ul class="wh-tags">'+tags.map(tag=>'<li dir="auto">'+e(tag)+'</li>').join("")+'</ul>'+button(more("/team.html",ur)+"#"+id,L("View profile","پروفائل دیکھیں"),ur,true)+'</div></article>';
  }).join("")+'</div>');
 const demo = section("demos",
  head(L("06 / INTERACTIVE DEMOS","۰۶ / انٹرایکٹو ڈیموز"),L("Try a working example before you decide.","فیصلے سے پہلے کام کرتا نمونہ دیکھیں۔"),L("These are WAFA demonstrations, separate from the live client websites below. The card artwork is a design concept.","یہ وفا کے ڈیموز ہیں، نیچے موجود اصل کلائنٹ ویب سائٹس سے الگ۔ کارڈ کی تصویر تخیلاتی ڈیزائن ہے۔"),ur)+
  grid(demos.map(row=>homeCard(row,L("Open working demo","کام کرتا ڈیمو کھولیں"),L("WAFA DEMO","وفا ڈیمو"))))+
  buttons(button(more("/demos.html",ur),L("See all demos","تمام ڈیموز دیکھیں"),ur,true)));
 const portfolio=section("clients",
  head(L("07 / LIVE CLIENT WORK","۰۷ / لائیو کلائنٹ کام"),L("Open real client websites.","اصل کلائنٹ ویب سائٹس دیکھیں۔"),L("Scroll the real homepage where embedding is supported, or open any of these client websites in a new tab.","جہاں ممکن ہو اصل ہوم پیج یہاں اسکرول کریں، یا کسی بھی کلائنٹ کی ویب سائٹ نئے ٹیب میں کھولیں۔"),ur)+grid(clients.map(r=>clientPreview.render(r,ur))));
 const reviews=section("reviews",
  split(head(L("08 / CLIENT REVIEWS & REFERENCES","۰۸ / کلائنٹ ریویوز اور ریفرنس"),L("Read feedback where it was posted.","فیڈ بیک اسی جگہ پڑھیں جہاں شیئر کیا گیا۔"),L("Open our Google business listing to see any published reviews. If you’d like a reference for a similar project, ask us and we’ll share one only with the client’s permission.","شائع شدہ ریویوز کے لیے گوگل بزنس لسٹنگ کھولیں۔ اسی طرح کے پروجیکٹ کا ریفرنس چاہیے تو پوچھیں، ہم کلائنٹ کی اجازت سے شیئر کریں گے۔"),ur)+buttons(
    button(location.listing,L("Open Google business listing","گوگل بزنس لسٹنگ کھولیں"),ur,false,true),
    button(quoteURL("Assalam o Alaikum WAFA Smart Tech! Could you share an approved client reference for my type of project?"),L("Ask for a client reference","کلائنٹ ریفرنس مانگیں"),ur,true,true)),
    feature("review","review",L("WAFA feedback illustration, not a customer review or rating.","وفا فیڈ بیک کا خاکہ، یہ کلائنٹ کا ریویو یا ریٹنگ نہیں۔"))));
 const tools=section("tools",
  head(L("09 / FREE TOOLS","۰۹ / مفت ٹولز"),L("Useful tools for everyday work.","روزمرہ کام کے لیے مفید ٹولز۔"),L("Compress an image, combine documents or check a percentage without leaving your browser.","براؤزر میں تصویر کا سائز کم کریں، دستاویزات جوڑیں یا فیصد معلوم کریں۔"),ur)+
  grid(toolRows.map(([key,en,u,x,y,url])=>homeCard([key,L(en,u),L(x,y),url],L("Open free tool","مفت ٹول کھولیں"),null)))+
  buttons(button("/tools",L("Browse free tools","تمام مفت ٹولز"),ur,true)));
 return about+whyUs+xp+people+demo+portfolio+reviews+tools;
}

const style = '<style id="wh-home-sections">'+
 '.wh-feature{box-shadow:0 20px 54px #050c15a8;isolation:isolate}.wh-feature figcaption{line-height:1.5}'+
 '.wh-steps{margin:1rem 0 0;padding:0;list-style:none;display:grid;gap:.8rem}.wh-steps li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.8rem;padding:.8rem 1rem;border:1px solid #4466768a;border-radius:14px;background:linear-gradient(128deg,#193544,#11222f)}'+
 '.wh-step-no{display:grid;align-items:center;place-items:center;width:2.25rem;height:2.25rem;border-radius:9px;background:#1c484a;color:#bdffed;font-weight:780}.wh-steps h3,.wh-person h3{font-size:1.14rem;color:var(--wc-ink);margin:0;line-height:1.32}.wh-steps p,.wh-person p{color:var(--wc-muted);font-size:.9rem;line-height:1.55;margin:.2rem 0 0}'+
 '.wh-team{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(12px,2vw,22px)}.wh-person{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;gap:clamp(11px,2vw,22px);min-width:0;border-radius:16px;border:1px solid #456b7c;background:linear-gradient(143deg,#1a3543,#101a27 72%);padding:clamp(12px,2vw,23px);box-shadow:0 14px 24px #07131b62}'+
 '.wh-monogram,.wh-person-photo{display:grid;place-items:center;width:clamp(46px,9vw,96px);height:auto;aspect-ratio:1;object-fit:cover;border:1px solid var(--wh-person-accent);border-radius:17px;background:linear-gradient(145deg,#25334e,#172438);color:var(--wh-person-accent);font-weight:820;font-size:clamp(1rem,3vw,2rem)}.wh-person .wh-role{font-weight:750;color:var(--wh-person-accent)}'+
 '.wh-tags{display:flex;flex-wrap:wrap;list-style:none;gap:.4rem;padding:0;margin:.75rem 0}.wh-tags li{border-radius:5px;border:1px solid #577283;background:#162b3a;padding:.16rem .35rem;color:#e8f4f9;font-size:.69rem;line-height:1.35}.wh-person .wc-btn{width:fit-content}'+
 '@media(max-width:690px){.wh-team{grid-template-columns:minmax(0,1fr)}}'+
 '@media(max-width:660px){#about .wc-split,#why-choose-us .wc-split,#reviews .wc-split{grid-template-columns:minmax(0,1fr)}}'+
 '</style>';

module.exports = {render,style,expertise,demos};

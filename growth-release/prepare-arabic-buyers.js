"use strict";
const fs = require("node:fs");
const path = require("node:path");
const host = "https://wafasmart.tech";
const targets = [
  {
    slug: "website-design-saudi-arabia",
    country: "Saudi Arabia",
    title: "تصميم مواقع للشركات في السعودية | وفا سمارٹ تك",
    heading: "تصميم مواقع وبرامج للشركات في السعودية",
    desc: "تطوير مواقع بالعربية والإنجليزية وبرامج إدارة حسب احتياج الشركات في السعودية. تنفيذ عن بُعد من باكستان، وعرض سعر مكتوب.",
    intro: "نطوّر للشركات في السعودية مواقع عربي وإنجليزي، ومتاجر إلكترونية، وبرامج إدارة حسب العمل المطلوب. التنفيذ عن بُعد من باكستان. نحدد نطاق المشروع والتكلفة كتابةً بعد مراجعة المتطلبات.",
    tasks:[
      ["موقع شركة أو مقاولات","اعرض الأعمال السابقة والخدمات والمناطق التي تغطيها. خصّص نموذجًا لطلب عرض سعر حسب نوع المشروع بدل الاكتفاء بنموذج تواصل عام."],
      ["متجر إلكتروني","نبدأ بالكتالوج والمقاسات والمخزون والشحن. بوابة الدفع تُحدَّد وتُختبر بعد تأكيد حساب التاجر والمزوّد الذي يدعم نشاطك."],
      ["نظام لإدارة العمل","إذا كان المطلوب ترتيب الطلبات أو إدارة المخزون أو متابعة دفعات المشاريع، نحدد أدوار الموظفين والتقارير واستيراد البيانات قبل التسعير."]
    ],
    qa:[
      ["كم يكلف تصميم موقع في السعودية؟","تعتمد التكلفة على عدد الصفحات واللغات، وعلى ما إذا كنت تحتاج لوحة إدارة أو دفعًا أو ربطًا خارجيًا. نرسل عرضًا مكتوبًا بالريال عند تحديد النطاق."],
      ["هل الموقع يشمل الربط مع فاتورة؟","لا يشمل الموقع التعريفي هذا الربط تلقائيًا. الفوترة الإلكترونية مشروع مستقل له متطلبات واختبارات منفصلة."],
      ["هل يمكن إعداد نسخة عربية وإنجليزية؟","نعم. نتفق على الصفحات التي تحتاج ترجمة في كل نسخة ونختبر اتجاه النص العربي وتجربة الجوال."],
    ],
    links:[["/ar/riyadh/web.html","تصميم المواقع في الرياض"],["/ar/jeddah/web.html","تصميم المواقع في جدة"],["/portfolio.html","شاهد أعمالنا"]],
  },
  {
    slug: "web-development-company-dubai-uae",
    country: "United Arab Emirates",
    title: "تصميم مواقع للشركات في دبي والإمارات | وفا سمارٹ تك",
    heading: "تصميم مواقع وبرامج للشركات في دبي والإمارات",
    desc:"مواقع للشركات ومواقع لاستقبال طلبات السياحة والنقل وبرامج إدارة مخصصة في الإمارات. تنفيذ عن بُعد وعرض سعر مكتوب.",
    intro:"نصمّم مواقع للشركات ومواقع لاستقبال استفسارات السياحة والنقل، ونطوّر برامج لإدارة العمل في دبي وبقية الإمارات. ننفّذ المشروع عن بُعد من باكستان ونرسل عرض سعر مكتوبًا حسب المطلوب.",
    tasks:[
      ["موقع لخدمات الشركة","وضّح خدماتك حسب الإمارة وامنح زائر الجوال طريقة مباشرة لإرسال الطلب. نتفق على صلاحيات الموظفين الذين سيحدّثون المحتوى."],
      ["موقع لاستفسارات السياحة أو النقل","اعرض مناطق الالتقاء والرحلات والخدمات المشمولة. يؤكد فريقك التوافر والسعر؛ الحجز الفوري أو الدفع يحتاجان نطاقًا منفصلًا."],
      ["برنامج إدارة مخصص","اختَر المهمة التي تستهلك وقت فريقك، مثل متابعة عروض الأسعار أو المخزون بين الفروع. نتفق على الصلاحيات والربط ونقل البيانات قبل التنفيذ."]
    ],
    qa:[
      ["هل يلزم أن يكون النشاط في دبي؟","لا. نخدم الشركات في دبي وأبوظبي والشارقة وغيرها من الإمارات عن بُعد."],
      ["كم يكلف المشروع؟","أرسل الإمارة ونوع النشاط واللغات وعدد الصفحات وما إذا كان المطلوب موقعًا أو برنامجًا. نوضح التكلفة ونطاق الدعم في عرض سعر مكتوب."],
      ["هل يمكن تحديث الموقع بعد التسليم؟","نحدد قبل البدء الصفحات أو المنتجات التي ترغب في تحديثها بنفسك ونضيف لوحة إدارة إذا كانت ضمن النطاق المكتوب."],
    ],
    links:[["/ar/dubai/web.html","تصميم المواقع في دبي"],["/ar/abu-dhabi/web.html","تصميم المواقع في أبوظبي"],["/portfolio.html","شاهد أعمالنا"]],
  },
];
const e=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
const localized=(en,ar)=>[['en',en],['ar',ar],['x-default',en]];
function tagLinks(en,ar,prefix="") {
 return localized(en,ar).map(([lang,url])=>`<${prefix}link rel="alternate" hreflang="${lang}" href="${url}"${prefix?"/":""}>`).join("\n");
}
function json(value){return JSON.stringify(value).replaceAll("<","\\u003c");}
module.exports=function prepareArabicBuyers(dist) {
 let xml=fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8");
 for(const d of targets){
   const en=host+"/"+d.slug+".html", ar=host+"/ar/"+d.slug+".html";
   const original=path.join(dist,d.slug+".html");
   const enHtml=fs.readFileSync(original,"utf8");
   const end=enHtml.search(/<\/head>/i);
   if(end<0)throw Error("Missing English entry "+d.slug);
   const englishHead=enHtml.slice(0,end).replace(/<link\b[^>]*\bhreflang=["'][^"']+["'][^>]*>\s*/gi,"");
   const link='<a href="/ar/'+d.slug+'.html" lang="ar" dir="rtl" data-wafa-arabic-pair>العربية</a>';
   const englishBody=enHtml.slice(end);
   const withLabel=englishBody.includes('data-wafa-arabic-pair') ? englishBody :
     englishBody.replace(/(<nav class="crumbs3d"[^>]*>)([\s\S]*?)(<\/nav>)/i,"$1$2 · "+link+"$3");
   if(!withLabel.includes('data-wafa-arabic-pair'))throw Error("Missing breadcrumb slot");
   fs.writeFileSync(original,englishHead+tagLinks(en,ar)+"\n"+withLabel);
   const liveLinks=d.links.filter(([href])=>fs.existsSync(path.join(dist,href)));
   const quote='https://wa.me/923246627054?text='+encodeURIComponent("السلام عليكم، أحتاج عرض سعر مكتوب لهذا المشروع: "+ar+"\nالنشاط والمدينة:\nالمطلوب:");
   const graph={"@context":"https://schema.org","@graph":[
     {"@type":"WebPage","@id":ar+"#page",url:ar,name:d.heading,description:d.desc,inLanguage:"ar",about:{"@id":host+"/#organization"}},
     {"@type":"Organization","@id":host+"/#organization",name:"WAFA Smart Tech",url:host+"/",telephone:"+92 324 6627054"},
     {"@type":"Service",name:d.heading,url:ar,provider:{"@id":host+"/#organization"},areaServed:{"@type":"Country",name:d.country}},
   ]};
   const page=`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(d.title)}</title><meta name="description" content="${e(d.desc)}"><link rel="canonical" href="${ar}">
${tagLinks(en,ar)}
<meta property="og:title" content="${e(d.title)}"><meta property="og:description" content="${e(d.desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${ar}"><meta property="og:image" content="${host}/assets/img/og-cover.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/logo-mark.webp"><link rel="stylesheet" href="/assets/css/styles.css"><link rel="stylesheet" href="/assets/css/3d.css">
<style>
.ar-buyer {background:#090f20;color:#edf4ff;font-family:system-ui,sans-serif;margin:0;line-height:1.9}
.ar-buyer a{color:#6ce2f5}.ar-buyer main,.ar-buyer header,.ar-buyer footer{max-width:70rem;margin:auto;padding:clamp(1rem,3vw,2.25rem)}
.ar-nav{display:flex;gap:1rem;flex-wrap:wrap}.ar-hero,.ar-card,.ar-faq{border:1px solid #355174;background:linear-gradient(145deg,#17284a,#10172b);border-radius:1.15rem;padding:clamp(1rem,3vw,2rem)}
.ar-hero{box-shadow:0 1rem 2rem #0206158c}.ar-hero h1{font-size:clamp(1.95rem,5vw,3.5rem);line-height:1.3}.ar-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem}
.ar-card h3{color:#8be5f3}.ar-faq{margin:.7rem 0}.ar-faq summary{cursor:pointer;font-weight:700}.ar-buyer a:focus-visible,.ar-faq summary:focus-visible{outline:3px solid #72e1f3;outline-offset:4px}
.ar-cta{display:inline-block;font-weight:800;background:#6ce2f5;color:#071727!important;border-radius:1.1rem;padding:.6rem 1.25rem;margin-block:.5rem}.ar-cta:focus-visible{outline-color:white!important}
</style><script type="application/ld+json">${json(graph)}</script></head>
<body class="ar-buyer"><header><nav class="ar-nav" aria-label="روابط الموقع"><a href="/ar/index.html">وفا سمارٹ تك</a><a href="${en}" lang="en" dir="ltr">English</a><a href="/contact.html">تواصل معنا</a></nav></header>
<main><div class="ar-hero"><p>وفا سمارٹ تك</p><h1>${e(d.heading)}</h1><p>${e(d.intro)}</p><a class="ar-cta" rel="noopener" href="${quote}">اطلب عرض سعر مكتوب</a></div>
<section><h2>ما الذي تحتاجه شركتك؟</h2><div class="ar-options">${d.tasks.map(([h,p])=>'<article class="ar-card"><h3>'+e(h)+'</h3><p>'+e(p)+'</p></article>').join("")}</div></section>
<section><h2>ماذا يحدث بعد إرسال الطلب؟</h2><p>نراجع الهدف واللغات والصفحات المطلوبة. ثم نحدد ما يشمله العرض وما يحتاج خدمة إضافية، ونراجع معاينة الجوال قبل الإطلاق.</p></section>
<section><h2>أسئلة قبل البدء</h2>${d.qa.map(([q,a])=>'<details class="ar-faq"><summary>'+e(q)+'</summary><p>'+e(a)+'</p></details>').join("")}</section>
<section><h2>صفحات ذات صلة</h2><ul>${liveLinks.map(([href,title])=>'<li><a href="'+href+'">'+e(title)+'</a></li>').join("")}</ul></section></main>
<footer><a href="${quote}" rel="noopener">واتساب: <bdi dir="ltr">+92 324 6627054</bdi></a> · <a href="mailto:devcommunitypk@gmail.com">البريد الإلكتروني</a></footer></body></html>
`;
   fs.writeFileSync(path.join(dist,"ar",d.slug+".html"),page,"utf8");
   const tags=tagLinks(en,ar,"xhtml:").replaceAll("\n","");
   xml=xml.replace(/<url>[^]*?<\/url>/g,entry=>{
     const loc="<loc>"+en+"</loc>";
     if(!entry.includes(loc))return entry;
     return entry.replace(/<xhtml:link[^>]*\/>/g,"").replace(loc,loc+tags);
   });
   if(!xml.includes("<loc>"+ar+"</loc>")) xml=xml.replace("</urlset>","  <url><loc>"+ar+"</loc>"+tags+"</url>\n</urlset>");
 }
 fs.writeFileSync(path.join(dist,"sitemap.xml"),xml,"utf8");
};

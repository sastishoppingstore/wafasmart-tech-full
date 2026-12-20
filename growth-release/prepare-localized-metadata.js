"use strict";
const fs = require("node:fs");
const path = require("node:path");
const entries = {
  "demos.html": ["Website and Software Demos | WAFA Smart Tech", "Explore demonstration screens for websites, ERP, POS, CRM, travel portals and business automation. Demos are labeled separately from live client websites."],
  "about.html": ["About WAFA Smart Tech | Websites, Software and ERP", "Meet the Dhamke-based WAFA Smart Tech studio. We build websites, business software and ERP for Pakistan and work remotely with Saudi and UAE businesses."],
  "team.html": ["Web Development and Software Team | WAFA Smart Tech", "Meet the engineers and specialists behind WAFA Smart Tech’s website, software, cloud, database and cybersecurity work."],
  "contact.html": ["Contact WAFA Smart Tech | Request a Written Quote", "Contact WAFA Smart Tech by WhatsApp, phone or email. Share your website or software scope to request a written quotation and delivery estimate."],
  "services/web-development-pakistan/index.html": ["Business Website Development Packages | WAFA Smart Tech", "Compare business website packages in Pakistan for 5–10, 25 or up to 40 pages. See package terms, optional business software and written quotations."],
  "ur/about.html": ["وفا سمارٹ ٹیک کا تعارف | ویب سائٹس، سافٹ ویئر اور ای آر پی", "دھمکے میں قائم وفا سمارٹ ٹیک پاکستان، سعودی عرب اور متحدہ عرب امارات کے کاروباروں کے لیے ویب سائٹس اور سافٹ ویئر بناتی ہے۔"],
  "ur/contact.html": ["وفا سمارٹ ٹیک سے رابطہ | تحریری کوٹیشن حاصل کریں", "ویب سائٹ یا سافٹ ویئر کی ضروریات واٹس ایپ، فون یا ای میل پر بتائیں اور قیمت، کام کی تفصیل اور مدت کا تحریری اندازہ لیں۔"],
  "ur/demos.html": ["ویب سائٹس اور بزنس سافٹ ویئر کے ڈیمو | وفا سمارٹ ٹیک", "کاروباری ویب سائٹس، ای آر پی، پوائنٹ آف سیل، ٹریول پورٹل اور دیگر سافٹ ویئر کے ڈیمو دیکھیں۔ اصل کلائنٹ منصوبے الگ دکھائے گئے ہیں۔"],
  "ur/team.html": ["ویب اور سافٹ ویئر ٹیم | وفا سمارٹ ٹیک", "وفا سمارٹ ٹیک کی ویب ڈیولپمنٹ، سافٹ ویئر انجینئرنگ، ڈیٹابیس، کلاؤڈ اور سائبر سکیورٹی ٹیم کا تعارف۔"],
  "ur/expertise.html": ["ویب، اے آئی اور سافٹ ویئر کی مہارتیں | وفا سمارٹ ٹیک", "Next.js، Laravel، ای کامرس، اے آئی ایجنٹس اور سرچ آپٹیمائزیشن میں وفا سمارٹ ٹیک کی مہارتوں کے بارے میں جانیں۔"],
  "ur/blog.html": ["کاروباری سافٹ ویئر اور پاکستانی آن لائن گائیڈز | وفا سمارٹ ٹیک", "کاروباری ویب سائٹس، ای آر پی، پوائنٹ آف سیل اور پاکستانی آن لائن خدمات سے متعلق وفا سمارٹ ٹیک کی عملی رہنمائی۔"],
  "ur/privacy.html": ["رازداری کی پالیسی | وفا سمارٹ ٹیک", "جانیں کہ ویب سائٹ، واٹس ایپ، فون یا ای میل سے بھیجی گئی معلومات کو وفا سمارٹ ٹیک کیسے استعمال کرتی ہے۔"],
  "ur/terms.html": ["کام کی شرائط و ضوابط | وفا سمارٹ ٹیک", "ویب سائٹ، ای آر پی، ٹریول پورٹل اور دیگر سافٹ ویئر منصوبوں کے دائرۂ کار، ادائیگی اور حوالگی کی شرائط ملاحظہ کریں۔"],
};
const escapeAttr = s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
function update(html, title, description, ur) {
  const end = html.search(/<\/head>/i);
  if (end < 0) throw new Error("Page lacks a HEAD element");
  let head = html.slice(0,end).replace(/<title>[^]*?<\/title>/i, "<title>"+escapeAttr(title)+"</title>");
  head = head.replace(/<meta\b[^>]+>/gi, tag => {
    const key = tag.match(/\b(?:name|property)="([^"]+)"/i)?.[1]?.toLowerCase();
    if (["og:title","twitter:title","description","og:description","twitter:description"].includes(key)) {
      const value = key.endsWith("title") ? title : description;
      return tag.replace(/\bcontent="[^"]*"/i,'content="'+escapeAttr(value)+'"');
    }
    return tag;
  });
  if (ur) head = head.replace(/<html\b[^>]*>/i, tag => tag
    .replace(/\blang="[^"]*"/i,'lang="ur"')
    .replace(/\bdir="[^"]*"/i,'dir="rtl"'));
  return head+html.slice(end);
}
module.exports = function prepareLocalizedMetadata(dist) {
  for (const [file,[title,description]] of Object.entries(entries)) {
    const filename=path.join(dist,file);
    const html=fs.readFileSync(filename,"utf8");
    // The Urdu blog is already RTL via styles, but the root element had an English language declaration.
    const next=update(html,title,description,file==="ur/blog.html");
    if(next!==html)fs.writeFileSync(filename,next,"utf8");
  }
};

"use strict";
// Original WAFA product photography concepts. No client screenshots or stock.
// Each key has matching 320w & 640w WebP files in the public editorial directory.
const root="/assets/img/wafa-editorial-v5/";
const rows={
  "pack-hub":["Website consultant beside desktop and phone previews of WAFA website packages", "ویب کنسلٹنٹ کے ساتھ ڈیسک ٹاپ اور فون پر وفا ویب سائٹ پیکیجز کے نمونے"],
  "pack-windows":["Software professional with a Windows management app and website preview", "سافٹ ویئر پروفیشنل کے ساتھ ونڈوز مینجمنٹ ایپ اور ویب سائٹ کا نمونہ"],
  "pack-growth":["Creative lead with an expanded website portfolio on desktop and phone", "کری ایٹو لیڈ کے ساتھ ڈیسک ٹاپ اور فون پر وسیع ویب سائٹ پورٹ فولیو"],
  "pack-business":["Business owner with a multi-page website concept on desktop and phone", "بزنس مالک کے ساتھ ڈیسک ٹاپ اور فون پر متعدد صفحات کی ویب سائٹ کا نمونہ"],
  "website":["Business owner beside a desktop and phone showing a Starter Website concept", "بزنس مالک کے ساتھ ڈیسک ٹاپ اور فون پر اسٹارٹر ویب سائٹ کا نمونہ"],
  "ecommerce":["Shop owner with an online homeware storefront preview on desktop and phone", "دکاندار کے ساتھ ڈیسک ٹاپ اور فون پر گھریلو اشیا کے آن لائن اسٹور کا نمونہ"],
  "software":["Operations manager with a website and management dashboard on screen", "آپریشنز مینیجر کے ساتھ اسکرین پر ویب سائٹ اور مینجمنٹ ڈیش بورڈ"],
  "erp":["Operations lead with inventory, purchasing and finance screens", "آپریشنز لیڈ کے ساتھ انوینٹری، خریداری اور مالیات کی اسکرینیں"],
  "travel":["Travel consultant beside a desktop and phone showing a travel website concept", "ٹریول کنسلٹنٹ کے ساتھ ڈیسک ٹاپ اور فون پر ٹریول ویب سائٹ کا نمونہ"],
  "booking":["Travel operations specialist alongside a booking portal with itinerary and request status", "ٹریول آپریشنز اسپیشلسٹ کے ساتھ سفر کی تفصیل اور درخواست کی حیثیت والا بکنگ پورٹل"],
  "clinic":["Hospital physician beside a website concept with doctors, departments and appointments", "معالج کے ساتھ ڈاکٹروں، شعبوں اور اپائنٹمنٹس کی ہسپتال ویب سائٹ کا نمونہ"],
  "property":["Property professional beside a listings website concept on desktop and phone", "پراپرٹی اسپیشلسٹ کے ساتھ ڈیسک ٹاپ اور فون پر پراپرٹی لسٹنگ کا نمونہ"],
  "crm":["Sales lead with a CRM pipeline and follow-up dashboard on desktop and phone", "سیلز لیڈ کے ساتھ ڈیسک ٹاپ اور فون پر CRM پائپ لائن اور فالو اپ"],
  "pos":["Retail owner beside a checkout terminal with products, stock and receipt preview", "ریٹیل مالک کے ساتھ چیک آؤٹ ٹرمینل پر مصنوعات، اسٹاک اور رسید کا نمونہ"],
  "school":["School administrator beside an admissions and attendance dashboard", "اسکول ایڈمن کے ساتھ داخلوں اور حاضری کا ڈیش بورڈ"],
  "logistics":["Dispatch supervisor beside a delivery dashboard with route map and queue", "ڈسپیچ سپروائزر کے ساتھ روٹ میپ اور ڈیلیوری قطار کا ڈیش بورڈ"],
  "ai-business":["Business owner with an AI assistant concept showing enquiry routing", "بزنس مالک کے ساتھ انکوائری ترتیب دینے والے اے آئی اسسٹنٹ کا نمونہ"],
  "ai-chat":["Support lead alongside a desktop conversation inbox and phone chat preview", "سپورٹ لیڈ کے ساتھ ڈیسک ٹاپ ان باکس اور فون چیٹ کا نمونہ"],
  "ai-voice":["Support specialist with a headset and voice-assistant routing display", "ہیڈسیٹ اور وائس اسسٹنٹ کی روٹنگ اسکرین کے ساتھ سپورٹ اسپیشلسٹ"],
  "integration":["Software specialist beside an integration workflow and task timeline", "سافٹ ویئر اسپیشلسٹ کے ساتھ انٹیگریشن ورک فلو اور ٹاسک ٹائم لائن"],
  team:["Studio collaborators reviewing a software interface together","اسٹوڈیو میں سافٹ ویئر انٹرفیس پر ساتھ کام کرتے افراد"],
  workflow:["Laptop and phone displaying the same layout during a design check","ڈیزائن کی جانچ میں لیپ ٹاپ اور فون پر ایک ہی لے آؤٹ"],
  expertise:["Design and engineering desk with bilingual layouts and paper mockups","دو لسانی لے آؤٹ اور پیپر نمونوں کے ساتھ ڈیزائن اور انجینئرنگ کی میز"],
  tools:["Phone and laptop with utility cards beside a desktop calculator","کیلکولیٹر کے ساتھ فون اور لیپ ٹاپ پر روزمرہ کے ٹولز"],
  "dental":["Dental professional beside a website concept with services and appointment enquiry", "ڈینٹل معالج کے ساتھ سروسز اور اپائنٹمنٹ انکوائری کی ویب سائٹ کا نمونہ"],
  "aesthetic":["Aesthetic practitioner beside a website concept with treatment cards and consultation options", "ایستھیٹک معالج کے ساتھ علاج اور مشاورت کی ویب سائٹ کا نمونہ"],
  "salon":["Salon owner with a booking website concept on desktop and phone", "سیلون مالک کے ساتھ ڈیسک ٹاپ اور فون پر اپائنٹمنٹ ویب سائٹ کا نمونہ"],
  "construction":["Construction lead beside a website concept with project images and quote requests", "تعمیراتی لیڈ کے ساتھ پروجیکٹ گیلری اور کوٹ کی ویب سائٹ کا نمونہ"],
  "seo":["Search strategist beside a search performance dashboard and phone preview", "سرچ اسپیشلسٹ کے ساتھ سرچ کارکردگی کا ڈیش بورڈ اور فون نمونہ"],
  "mobile":["App designer beside mobile interface previews and a desktop prototype", "ایپ ڈیزائنر کے ساتھ موبائل انٹرفیس اور ڈیسک ٹاپ کا نمونہ"],
  "recovery":["Website technician beside a restoration progress and verification display", "ویب سائٹ بحالی کی پیش رفت اور تصدیقی اسکرین کے ساتھ ٹیکنیشن"],
  "recovery-v2":["Technician at a workstation beside a concept display of a restored website", "ٹیکنیشن کے ساتھ اسکرین پر بحال شدہ ویب سائٹ کا تخلیقی نمونہ"],
  "web-security":["Software specialist beside a security overview with an amber shield", "سافٹ ویئر اسپیشلسٹ کے ساتھ سکیورٹی اسکرین اور سنہری شیلڈ"],
  "web-maintenance":["Support engineer reviewing a website and maintenance queue on desktop", "سپورٹ انجینئر ویب سائٹ اور دیکھ بھال کی فہرست کا جائزہ لیتے ہوئے"],
  "social-management":["Creative lead editing a social content calendar beside a mobile post preview", "کری ایٹو لیڈ کے ساتھ سوشل میڈیا کیلنڈر اور موبائل پوسٹ کا نمونہ"],
  review:["Project collaborators reviewing anonymized design feedback at a table","میز پر نام ظاہر کیے بغیر ڈیزائن فیڈبیک دیکھتے افراد"],
  image:["Laptop presenting an image compression preview beside photographic prints","فوٹو پرنٹس کے ساتھ لیپ ٹاپ پر تصویر کمپریس کرنے کا نمونہ"],
  pdf:["Printed documents beside a laptop showing selected PDF pages","کاغذی دستاویزات کے ساتھ لیپ ٹاپ پر منتخب پی ڈی ایف صفحات"],
  calculator:["A phone calculator next to a physical calculator and notebook","نوٹ بک اور عام کیلکولیٹر کے ساتھ فون پر کیلکولیٹر"],
  contact:["Reception workstation with a contact form and conceptual map on screen","استقبالیہ میں اسکرین پر رابطہ فارم اور نقشے کا نمونہ"]
};
function photo(key,ur=false){
  if(!Object.hasOwn(rows,key))return null;
  const wide=root+key+"-640.webp",compact=root+key+"-320.webp",alt=rows[key][ur?1:0];
  return {src:wide,srcset:compact+" 320w, "+wide+" 640w",width:640,height:360,alt,title:ur?"وفا سمارٹ ٹیک کا تخلیقی نمونہ":"WAFA Smart Tech editorial concept",description:alt+(ur?"۔ وفا سمارٹ ٹیک کا تخلیقی نمونہ؛ کسی کلائنٹ کی اصل تصویر نہیں۔":". Original WAFA Smart Tech editorial concept, not a photograph of client work."),editorial:true};
}
function fromSrc(src,ur=false){
  if(!String(src).startsWith(root))return null;
  const m=String(src).slice(root.length).match(/^([\w-]+)-(?:320|640)\.webp$/);
  return m?photo(m[1],ur):null;
}
const packageKeys=Object.freeze({starter:"website",business:"pack-business",growth:"pack-growth",management:"software",windows:"pack-windows"});
const packageKey=id=> id ? packageKeys[id] : "pack-hub";
module.exports={photo,fromSrc,rows,root,packageKey};

"use strict";

const services = {
  "web-security": {
    path: "/website-software-security.html",
    title: ["Website & software security", "ویب سائٹ اور سافٹ ویئر سکیورٹی"],
    brief: ["Protect your website and apps with agreed security checks, safer access and a plan for updates and backups.", "طے شدہ سکیورٹی جانچ، محفوظ رسائی، اپ ڈیٹس اور بیک اپ کے ذریعے اپنی ویب سائٹ اور سافٹ ویئر کو بہتر تحفظ دیں۔"],
    scope: [
      ["Review the website or software you own or are authorised to manage, and agree what we can access.", "اپنی ویب سائٹ یا مجاز سافٹ ویئر کا جائزہ اور درکار رسائی پہلے طے کریں۔"],
      ["Check account permissions, software versions, backup coverage and restore readiness.", "اکاؤنٹ کی اجازتیں، سافٹ ویئر ورژن، بیک اپ اور بحالی کی تیاری چیک کریں۔"],
      ["Get a prioritised list of improvements, with implementation and optional ongoing monitoring quoted separately.", "ترجیحی اصلاحات کی فہرست حاصل کریں۔ عمل درآمد اور اضافی نگرانی کا کوٹ الگ ہوگا۔"],
    ],
    note: ["Share your website URL or software type and the concern. Do not send passwords, keys or customer data on WhatsApp.", "ویب سائٹ کا لنک یا سافٹ ویئر کی قسم اور مسئلہ بتائیں۔ واٹس ایپ پر پاس ورڈ، کیز یا صارفین کا ڈیٹا نہ بھیجیں۔"],
    qa: [["Is this the same as hacked website recovery?", "کیا یہ ہیک شدہ ویب سائٹ کی بحالی والی سروس ہے؟"], ["No. Security work reduces future risk. If a website is already affected, start with Hacked Website Recovery.", "نہیں، یہ سروس مستقبل کا خطرہ کم کرنے کے لیے ہے۔ اگر ویب سائٹ پہلے ہی متاثر ہے تو بحالی کی سروس منتخب کریں۔"]],
    ask: ["I'd like a written quote for website and software security. My website or software type is:", "ویب سائٹ اور سافٹ ویئر سکیورٹی کا تحریری کوٹ چاہیے۔ میری ویب سائٹ یا سافٹ ویئر کی قسم:"],
  },
  "web-maintenance": {
    path: "/website-software-maintenance.html",
    title: ["Website & software maintenance", "ویب سائٹ اور سافٹ ویئر کی دیکھ بھال"],
    brief: ["Keep your existing website or software running with agreed updates, backups, routine checks and support.", "موجودہ ویب سائٹ یا سافٹ ویئر کو طے شدہ اپ ڈیٹس، بیک اپ، معمول کی جانچ اور سپورٹ کے ساتھ چلتا رکھیں۔"],
    scope: [
      ["Choose routine content edits, software and plugin updates, and agreed support for bugs within the existing setup.", "موجودہ نظام میں معمول کی تبدیلیاں، سافٹ ویئر اور پلگ اِن کی اپ ڈیٹس اور خرابیوں کی سپورٹ منتخب کریں۔"],
      ["Agree who manages hosting and backups, the update frequency, and the response window before work starts.", "کام سے پہلے ہوسٹنگ اور بیک اپ کی ذمہ داری، اپ ڈیٹ کی مدت اور جواب دینے کا وقت طے کریں۔"],
      ["Request a one-off task or a recurring plan. New features, hosting renewals and vendor fees are listed separately when relevant.", "ایک بار کا کام یا باقاعدہ پلان منتخب کریں۔ نئے فیچرز، ہوسٹنگ کی تجدید اور دوسری فیس الگ درج ہوگی۔"],
    ],
    note: ["Share the site URL or software name, what needs handling, and how often you want help.", "ویب سائٹ کا لنک یا سافٹ ویئر کا نام، ضروری کام اور سپورٹ کی مدت بتائیں۔"],
    qa: [["Can you maintain an existing website?", "کیا موجودہ ویب سائٹ کی دیکھ بھال ہو سکتی ہے؟"], ["Yes. We review the current setup and quote based on the work it needs.", "جی، موجودہ نظام دیکھ کر ضروری کام کے مطابق کوٹ دیتے ہیں۔"]],
    ask: ["I'd like a written quote for ongoing website or software maintenance. My setup and support needs are:", "ویب سائٹ یا سافٹ ویئر کی دیکھ بھال کا تحریری کوٹ چاہیے۔ میرا موجودہ نظام اور ضروری سپورٹ:"],
  },
  "social-management": {
    path: "/social-media-management.html",
    title: ["Social media management", "سوشل میڈیا مینجمنٹ"],
    brief: ["Plan, create and schedule approved social content, with clear account responsibilities and reporting.", "سوشل میڈیا کے لیے منظور شدہ مواد کی منصوبہ بندی، ڈیزائن اور شیڈولنگ، واضح ذمہ داریوں اور رپورٹس کے ساتھ۔"],
    scope: [
      ["Choose the platforms, audience and content themes, then agree a calendar for posts or reels.", "پلیٹ فارم، آڈینس اور موضوعات منتخب کریں، پھر پوسٹس یا ریلز کا کیلنڈر طے کریں۔"],
      ["Approve captions and designs before publishing. Agree whether comment and inbox support are included.", "پبلش سے پہلے کیپشن اور ڈیزائن منظور کریں۔ کمنٹس اور ان باکس کی سپورٹ پہلے طے کریں۔"],
      ["Review content and enquiry reports. Paid ad management and ad spend are quoted separately unless included in writing.", "مواد اور انکوائریز کی رپورٹس دیکھیں۔ تحریری شمولیت کے بغیر اشتہارات کا خرچ اور مینجمنٹ الگ ہیں۔"],
    ],
    note: ["Share public page links, posting goals and the platforms to manage. Keep passwords private.", "عوامی پیج لنکس، مقاصد اور مطلوبہ پلیٹ فارمز شیئر کریں۔ پاس ورڈ نہ بھیجیں۔"],
    qa: [["Can I approve posts before they go live?", "کیا پوسٹ لائیو ہونے سے پہلے منظور کر سکتا ہوں؟"], ["Yes. The proposal sets the review and approval process before scheduling.", "جی، شیڈولنگ سے پہلے جائزے اور منظوری کا طریقہ تحریری کوٹ میں طے ہوگا۔"]],
    ask: ["I'd like a written quote for social media management. My business and page links are:", "سوشل میڈیا مینجمنٹ کا تحریری کوٹ چاہیے۔ میرا کاروبار اور عوامی پیج لنکس:"],
  }
};
module.exports = services;

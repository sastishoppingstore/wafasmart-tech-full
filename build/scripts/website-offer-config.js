"use strict";

const common = { expires: "2027-02-01", tlds: [".online", ".store", ".site", ".shop", ".pro"], comExtra: 2000, phone: "923246627054" };
const pakistanDay = (at = new Date()) => new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Asia/Karachi"}).format(at);
const offerActive = (today = pakistanDay(), expires = common.expires) => today <= expires;
const neutralSummary = {
  starter: ["5–10 pages for a business website. Domain registration is separate.", "بزنس ویب سائٹ کے ۵ سے ۱۰ صفحات۔ ڈومین کی رجسٹریشن الگ ہے۔"],
  business: ["Up to 25 pages with basic SEO. Included domain: eligible .store, .online, .shop or .pro costing up to PKR 1,000.", "بنیادی SEO کے ساتھ ۲۵ صفحات تک۔ شامل ڈومین: اہل .store، .online، .shop یا .pro جس کی قیمت ۱۰۰۰ روپے تک ہو۔"],
  growth: ["Up to 40 website pages.", "ویب سائٹ کے ۴۰ صفحات تک۔"],
};
const plan = (id, title, ur, price, path, summary, urSummary, items, domain) =>
  ({ id, title, ur, price, path: "/" + path + ".html", summary, urSummary, items, domain });

module.exports = {
  ...common, pakistanDay, offerActive, neutralSummary,
  hub: "/affordable-web-development-packages-pakistan.html",
  plans: [
    plan("starter", "Starter Website", "اسٹارٹر ویب سائٹ", 12000, "12000-pkr-website-design-package-pakistan",
      "5–10 pages with first-year hosting. Domain not included.", "۵ سے ۱۰ صفحات اور پہلے سال کی ہوسٹنگ۔ ڈومین شامل نہیں۔",
      ["5–10 website pages", "First-year hosting under the offer", "Domain not included"], false),
    plan("business", "25-Page Business Website", "۲۵ صفحات کی بزنس ویب سائٹ", 14000, "business-pro-14000-pkr-website-package-pakistan",
      "Up to 25 pages, basic SEO, hosting and an eligible domain.", "۲۵ صفحات تک، بنیادی SEO، ہوسٹنگ اور اہل ڈومین۔",
      ["Up to 25 website pages", "Basic SEO", "First-year hosting and eligible domain under the offer"], true),
    plan("growth", "40-Page Website", "۴۰ صفحات کی ویب سائٹ", 20000, "20000-pkr-40-page-website-pakistan",
      "Up to 40 pages, hosting and an eligible domain.", "۴۰ صفحات تک، ہوسٹنگ اور اہل ڈومین۔",
      ["Up to 40 website pages", "First-year hosting and eligible domain under the offer"], true),
    plan("management", "Website + Management System", "ویب سائٹ + مینجمنٹ سسٹم", 20000, "website-management-system-package-pakistan",
      "30–40 website pages plus a management system (ERP) for one business.", "ویب سائٹ کے ۳۰ سے ۴۰ صفحات اور ایک کاروبار کا مینجمنٹ سسٹم (ERP)۔",
      ["30–40 website pages", "Management system (ERP) for one business", "First-year hosting and eligible domain under the offer"], true),
    plan("windows", "Website + Management + Windows App", "ویب سائٹ + مینجمنٹ سسٹم + ونڈوز ایپ", 25000, "website-management-windows-app-package-pakistan",
      "A website and management system with a Windows desktop app.", "ویب سائٹ، مینجمنٹ سسٹم اور ونڈوز ڈیسک ٹاپ ایپ۔",
      ["Business website", "Management system for the agreed workflow", "Windows desktop app", "First-year hosting and eligible domain under the offer"], true),
  ]
};

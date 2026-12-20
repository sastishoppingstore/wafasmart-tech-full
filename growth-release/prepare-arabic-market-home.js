"use strict";

const fs = require("node:fs");
const path = require("node:path");

const marker = 'id="wafa-ar-market-layout"';
const description = "وفا سمارت تك تطوّر مواقع عربية وإنجليزية وبرامج إدارة مخصّصة للشركات في السعودية والإمارات، عن بُعد من باكستان. اطلب عرضًا مكتوبًا وفق متطلبات مشروعك.";
const intro = "تطوّر وفا سمارت تك مواقع عربية وإنجليزية وأنظمة أعمال مخصّصة للشركات في السعودية والإمارات. نعمل عن بُعد من باكستان. أخبرنا بمدينتك والصفحات أو إجراءات العمل المطلوبة، ونحدّد النطاق والتكلفة والمدة في عرض مكتوب.";
const metaText = value => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const labels = {
  About:"عن الشركة", Blog:"المقالات", "Chat on WhatsApp":"تواصل عبر واتساب", Contact:"تواصل معنا",
  Demos:"النماذج", Expertise:"خبراتنا", "Free demo":"شاهد النماذج", "Free tools":"أدوات مجانية",
  Home:"الرئيسية", Packages:"الباقات", Services:"الخدمات", "Start a project":"ابدأ مشروعك",
  Team:"الفريق", Work:"أعمالنا",
};
const cardDescriptions = {
  ai:"حدّد المهام التي تريد أتمتتها، والبيانات التي يمكن للنظام استخدامها، ومتى تُحال المحادثة إلى فريقك.",
  erp:"نحدّد طريقة إدارة المخزون أو المبيعات والصلاحيات والتقارير بحسب إجراءات عمل فريقك.",
  fta:"تُحدّد احتياجات الفوترة والتكاملات في الإمارات وتُختبر حسب نطاق المشروع، دون افتراض اعتماد حكومي.",
  industrial:"راجع احتياجات المصنع من المخزون والإنتاج والتقارير قبل تحديد ما يدخل في النظام.",
  travel:"اعرض الرحلات وخدمات العمرة واجمع الاستفسارات. يؤكّد فريقك الأسعار والتوفّر والحجوزات بشكل منفصل.",
  web:"موقع يعرض خدماتك أو منتجاتك بالعربية والإنجليزية حسب الحاجة، مع وسيلة واضحة لاستقبال الاستفسارات.",
  zatca:"يُحدّد نطاق الفوترة والربط مع فاتورة ويُختبر لكل مشروع. لا يتضمّن ذلك ضمان الاعتماد أو المطابقة.",
};

function transform(html) {
  if (html.includes(marker)) return html;
  if (!html.includes('<html lang="ar">') || !html.includes('<main id="main" class="w3d-main">')) {
    throw new Error("Arabic Gulf landing page structure changed");
  }
  const mutator = '<script src="/assets/js/i18n.js" defer></script>';
  if (!html.includes(mutator)) throw new Error("Arabic Gulf landing page language mutator not found");
  html = html.replace('<html lang="ar">', '<html lang="ar" dir="rtl">').replace(mutator, "");
  html = html.replace('</head>', `<style ${marker}>
  .w3d-hero { overflow: hidden; overflow: clip; }
  .w3d-main .btn3d { max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere; }
  .w3d-main :target { scroll-margin-block-start: 5rem; }
</style>\n</head>`);
  html = html.replace(/<meta (name="description"|property="og:description"|name="twitter:description") content="[^"]*">/g,
    (_, name) => `<meta ${name} content="${metaText(description)}">`);
  html = html.replace(/(<script\b[^>]*\btype="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (original, head, json, close) => {
    if (!json.includes("أسعار ثابتة بالريال والدرهم")) return original;
    const payload = JSON.parse(json);
    function reconcile(item) {
      if (Array.isArray(item)) item.forEach(reconcile);
      else if (item !== null && typeof item === "object") {
        if (typeof item.description === "string" && item.description.includes("أسعار ثابتة بالريال والدرهم")) item.description = description;
        Object.values(item).forEach(reconcile);
      }
    }
    reconcile(payload);
    return head + JSON.stringify(payload).replace(/</g, "\\u003c") + close;
  });
  // Keep the generated shared header markup, navigation URLs, styles, and keyboard behavior.
  html = html.replace(/<header\b[^>]*data-wafa-header="1"[^>]*>[\s\S]*?<\/header>/, header =>
    header
      .replace(/<span data-en="([^"]+)" data-ur="[^"]+">[^<]*<\/span>/g, (original, en) => labels[en] ? `<span>${labels[en]}</span>` : original)
      .replace('aria-label="Primary navigation"', 'aria-label="التنقّل الرئيسي"')
      .replace('aria-label="All navigation links"', 'aria-label="روابط التنقّل"')
      .replace('aria-label="Menu"', 'aria-label="القائمة"')
      .replace('aria-label="Urdu homepage"', 'aria-label="الصفحة بالأردية"'));
  html = html.replace(/<main id="main" class="w3d-main">[\s\S]*?<\/main>/, main => {
    let cards = 0;
    const updated = main.replace(/aria-label="Breadcrumb"/, 'aria-label="مسار التنقّل"')
      .replace(/(<p class="w3d-hero-sub">)[\s\S]*?<\/p>/, `$1${intro}</p>`)
      .replace("السعودية والإمارات · أسعار بالريال والدرهم · فريق يعمل بالعربية", "السعودية والإمارات · خدمة عن بُعد · تواصل بالعربية")
      .replace("المملكة العربية السعودية — بالريال السعودي", "خدمات للشركات في السعودية")
      .replace("الإمارات العربية المتحدة — بالدرهم الإماراتي", "خدمات للشركات في الإمارات")
      .replace(/(<a\b[^>]*class="card3d[^"]*"[^>]*href="\/ar\/[^"/]+\/([a-z]+)\.html"[^>]*>[\s\S]*?<p class="w3d-muted"[^>]*>)[\s\S]*?(<\/p><\/a>)/g,
        (original, open, kind, close) => {
          if (!cardDescriptions[kind]) return original;
          cards++;
          return open + cardDescriptions[kind] + close;
        });
    if (cards < 20 || updated === main) throw new Error("Expected Arabic market cards were not found");
    return updated;
  });
  const wa = 'https://wa.me/923246627054?text=' + encodeURIComponent(
    "السلام عليكم، أود الحصول على عرض مكتوب من وفا سمارت تك. بلدي ومدينتي: ___؛ ونشاطي والخدمة المطلوبة: ___؛ صفحة الخدمة: https://wafasmart.tech/ar/index.html");
  html = html.replace(/href="https:\/\/wa\.me\/923246627054\?text=[^"]*"/g, 'href="' + wa + '"')
    .replace('aria-label="WhatsApp us"', 'aria-label="تواصل معنا عبر واتساب"');
  return html;
}

function prepareArabicMarketHome(dist) {
  const file = path.join(dist, "ar", "index.html");
  const source = fs.readFileSync(file, "utf8");
  const result = transform(source);
  if (source !== result) fs.writeFileSync(file, result);
}

module.exports = prepareArabicMarketHome;
module.exports.transform = transform;

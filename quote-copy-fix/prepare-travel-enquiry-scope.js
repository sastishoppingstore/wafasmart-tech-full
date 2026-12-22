"use strict";

// Run after the WAFA hosting and search-review builds, on the final static dist.
// A route/card mismatch must stop the publish instead of silently retaining a stale promise.
const fs = require("node:fs");
const path = require("node:path");
const version = '<!-- wafa-travel-enquiry-scope:v1 -->';
const service = 'services/travel-booking-portal-pakistan/index.html';
const detail = 'pricing-details/travel-booking-portal.html';
const phone = '923246627054';
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text = {
  en: {
    short: 'Travel enquiries · Umrah and tours',
    rate: 'PKR 20,000 · starter enquiry portal',
    label: 'Starter travel enquiry portal',
    intro: 'The PKR 20,000 starter portal is for enquiries: show Umrah and tour packages and collect requests through WhatsApp. It does not confirm availability, issue tickets or take payments.',
    separate: 'Live supplier or GDS feeds, bookings and PNR management, ticket issuance, agent modules and online payments require a separate written quote. It sets out any third-party charges, hosting and payment milestones.',
    meta: 'A travel enquiry portal for PKR 20,000. List Umrah and tour packages and receive WhatsApp enquiries. Live supplier feeds, PNR and ticketing are quoted separately.',
    entry: ['Umrah and tour package listings', 'WhatsApp enquiry flow', 'Manual follow-up by your agency'],
    contact: 'Request a written quote',
    whatsapp: 'WhatsApp quote',
    demos: 'See demos',
    draft: 'Assalam o Alaikum, please send a written quote for a travel portal. Agency and city: __. I need a starter enquiry portal / live supplier feed, PNR, ticketing or payments: __. Please list optional integrations and supplier fees separately.',
    optionsTitle: 'Optional modules • quoted separately',
    featureKicker: 'Separate written scope',
    featureTitle: 'Advanced modules to discuss before booking',
    features: ['Live availability and supplier, consolidator or GDS feeds', 'Live fares, markup rules and multi-currency quoting', 'Sub-agent accounts with wallets, commissions and credit limits', 'Booking holds, PNR, ticket issuance, cancellations and refunds', 'Invoicing, vouchers and e-ticket delivery', 'Online payments, reconciliation and fare-rule administration'],
    benefits: [['Keep enquiries organised','Start with a clear way for travellers to contact your team. A WhatsApp message is a request, not a confirmed booking.'],['Plan supplier access','Agree any live inventory, agent roles or payment integration after checking the accounts and permissions you have.'],['Know what you are buying','Agree modules, any provider fees, delivery and payment milestones in a written quote.']],
    answers: ['PKR 20,000 is for the starter enquiry portal. Live inventory, PNR, ticketing, agent modules and payments are quoted separately.', 'Supplier, consolidator or GDS integrations require approved access and a separate written quote. The starter enquiry portal does not need a live feed.', 'Sub-agent accounts, permissions, commissions, wallets and credit limits are optional modules. Agree their scope and price in writing.'],
  },
  ur: {
    short: 'ٹریول انکوائری · عمرہ اور ٹورز',
    rate: 'PKR 20,000، ابتدائی انکوائری پورٹل',
    label: 'ابتدائی ٹریول انکوائری پورٹل',
    intro: '۲۰،۰۰۰ روپے کا ابتدائی پورٹل انکوائری کے لیے ہے: عمرہ اور ٹور پیکیجز دکھائیں اور واٹس ایپ پر درخواستیں لیں۔ اس میں دستیابی کی تصدیق، ٹکٹ جاری کرنا یا ادائیگی وصول کرنا شامل نہیں۔',
    separate: 'لائیو سپلائر یا GDS فیڈ، بکنگ اور PNR کا انتظام، ٹکٹ جاری کرنا، ایجنٹ ماڈیولز اور آن لائن ادائیگیاں الگ تحریری کوٹ میں طے ہوں گی۔ اسی میں سپلائر فیس، ہوسٹنگ اور ادائیگی کی شرائط بھی واضح ہوں گی۔',
    meta: '۲۰،۰۰۰ روپے میں ٹریول انکوائری پورٹل: عمرہ اور ٹور پیکیجز دکھائیں اور واٹس ایپ پر درخواستیں لیں۔ لائیو سپلائر فیڈ، PNR اور ٹکٹنگ کا الگ کوٹ ہے۔',
    entry: ['عمرہ اور ٹور پیکیجز کی فہرست', 'واٹس ایپ پر انکوائری', 'درخواست پر ایجنسی کی طرف سے رابطہ'],
    contact: 'تحریری کوٹ لیں',
    whatsapp: 'واٹس ایپ پر کوٹ',
    demos: 'ڈیمو دیکھیں',
    draft: 'السلام علیکم، مجھے ٹریول پورٹل کا تحریری کوٹ چاہیے۔ ایجنسی اور شہر: __۔ ضرورت: ابتدائی انکوائری پورٹل یا لائیو سپلائر فیڈ، PNR، ٹکٹنگ یا ادائیگی: __۔ براہ کرم اختیاری انٹیگریشن اور سپلائر فیس الگ لکھیں۔',
    optionsTitle: 'اختیاری ماڈیولز · الگ تحریری کوٹ',
    featureKicker: 'الگ تحریری کوٹ',
    featureTitle: 'ضرورت کے مطابق شامل ہونے والی سہولیات',
    features: ['لائیو دستیابی اور سپلائر، کنسولیڈیٹر یا GDS فیڈز', 'لائیو کرایے، مارک اپ اور مختلف کرنسیوں میں کوٹ', 'سب ایجنٹ اکاؤنٹس، والٹ، کمیشن اور کریڈٹ لمٹ', 'بکنگ ہولڈ، PNR، ٹکٹ جاری کرنا، منسوخی اور ریفنڈ', 'انوائس، واؤچر اور ای ٹکٹ بھیجنا', 'آن لائن ادائیگیاں، حساب کی تصدیق اور کرایوں کا انتظام'],
    benefits: [['انکوائری کا واضح راستہ','مسافروں کو اپنی ایجنسی سے رابطے کا آسان طریقہ دیں۔ واٹس ایپ پر درخواست بکنگ کی تصدیق نہیں ہے۔'],['سپلائر رسائی پہلے طے کریں','لائیو دستیابی، ایجنٹ رسائی اور ادائیگی کا نظام اپنے موجودہ اکاؤنٹس اور اجازتوں کے مطابق طے کریں۔'],['کام کی تفصیل پہلے جانیں','ماڈیولز، سپلائر فیس، تکمیل کی تاریخ اور ادائیگی کی شرائط تحریری کوٹ میں طے کریں۔']],
    answers: ['۲۰،۰۰۰ روپے ابتدائی انکوائری پورٹل کے لیے ہیں۔ لائیو دستیابی، PNR، ٹکٹنگ، ایجنٹ ماڈیول اور ادائیگی کا الگ کوٹ ہوگا۔', 'سپلائر، کنسولیڈیٹر یا GDS انٹیگریشن کے لیے منظور شدہ رسائی اور الگ تحریری کوٹ درکار ہے۔ ابتدائی انکوائری پورٹل کے لیے لائیو فیڈ ضروری نہیں۔', 'سب ایجنٹ اکاؤنٹس، اجازتیں، کمیشن، والٹ اور کریڈٹ لمٹ اختیاری ماڈیول ہیں۔ ان کا کام اور قیمت تحریری طور پر طے کریں۔'],
  },
};
function replaceOne(html, pattern, replacement, name) {
  const re = new RegExp(pattern.source, pattern.flags.replace(/g/g,'') + 'g');
  const hits = Array.from(html.matchAll(re));
  if (hits.length !== 1) throw Error(name + ': expected one match, got ' + hits.length);
  return html.replace(pattern, replacement);
}
function duo(en, ur, lang) {
  return '<span data-en="' + escape(en) + '" data-ur="' + escape(ur) + '">' + escape(lang === 'ur' ? ur : en) + '</span>';
}
function draft(lang) {
  return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text[lang].draft);
}
function scopedMain(html, adjust) {
  return replaceOne(html, /<main\b[^>]*>[^]*?<\/main>/, adjust, 'main');
}
function metaDescription(html, value, social = true) {
  let out = replaceOne(html, /(<meta\s+name="description"\s+content=")[^"]*(")/i, (_, a, b) => a + escape(value) + b, 'page description');
  if (!social) return out;
  for (const name of ['og:description','twitter:description']) {
    const re = new RegExp('(<meta\\s+(?:name|property)="' + name + '"\\s+content=")[^"]*(")', 'i');
    out = replaceOne(out, re, (_, a, b) => a + escape(value) + b, name);
  }
  return out;
}
function pricing(html, lang) {
  return scopedMain(html, main => {
    const pattern = /(<div class="w-case-body">\s*)<span class="w-kicker">[^<]*<\/span>(\s*<h[23] class="w-case-h">(?:<a[^>]*>)?Travel Booking Portal(?:<\/a>)?<\/h[23]>\s*)<p class="w-pkg-price">[^]*?(?=<\/div>\s*<\/div>\s*<\/div>)/;
    return replaceOne(main, pattern, (_, prefix, heading) => {
      const loc = lang === 'ur' ? '/ur' : '';
      return prefix + version + '<span class="w-kicker">' + duo(text.en.short,text.ur.short,lang) + '</span>' + heading.replace('>Travel Booking Portal<','>'+duo('Travel Booking Portal','ٹریول بکنگ پورٹل',lang)+'<') +
        '<p class="w-pkg-price"><b dir="auto">PKR 20,000</b></p>' +
        '<p class="w-pkg-note">' + duo(text.en.intro,text.ur.intro,lang) + '</p>' +
        '<div class="feat">' + text.en.entry.map((v,i)=>duo(v,text.ur.entry[i],lang)).join('') + '</div>' +
        '<p>' + duo(text.en.separate,text.ur.separate,lang) + '</p>' +
        '<div class="acts"><a class="w-btn w-btn-gold w-btn-sm" href="' + draft(lang) + '" rel="noopener">' + duo(text.en.contact,text.ur.contact,lang) + '</a>' +
        '<a class="w-btn w-btn-ghost w-btn-sm" href="' + loc + '/demos.html">' + duo(text.en.demos,text.ur.demos,lang) + '</a>';
    }, 'travel price card');
  });
}
function travelDetail(html, lang) {
  const l = text[lang];
  return scopedMain(metaDescription(html, l.meta, false), m =>
    replaceOne(m, /(<article class="panel">\s*<p>WAFA Smart Tech<\/p>\s*<h1>[^<]+<\/h1>)[^]*?<\/article>/,
    (_, header) => header + version + '<h2>' + escape(l.label) + ' <bdi>PKR 20,000</bdi></h2><p>' + escape(l.intro) + '</p><ul>' +
    l.entry.map(s=>'<li>'+escape(s)+'</li>').join('') + '</ul><h2>' + escape(l.optionsTitle) + '</h2><p>' + escape(l.separate) +
    '</p><div class="row"><a href="' + (lang === 'ur' ? '/ur' : '') + '/contact.html">' + escape(l.contact) +
    '</a><a rel="noopener" href="' + draft(lang) + '">' + escape(l.whatsapp) + '</a></div></article>', 'travel detail panel'));
}
function travelService(html, lang) {
  const l = text[lang];
  let updatedFaqs = 0;
  let updatedOffers = 0;
  let out = metaDescription(html,l.meta).replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g, (whole,start,data,end) => {
    const info = JSON.parse(data);
    if (info['@type'] === 'FAQPage' && info['@context'] === 'https://schema.org' && info.mainEntity?.[0]?.name?.match(/travel booking portal|ٹریول بکنگ پورٹل/i)) {
      if (info.mainEntity.length !== l.answers.length) throw Error('travel FAQ schema shape changed');
      for (const [i,q] of info.mainEntity.entries()) q.acceptedAnswer.text = l.answers[i];
      updatedFaqs++;
    } else if (info['@type'] === 'Service' && info['@id']?.includes('travel-booking-portal-pakistan#service') && info.offers?.price === 20000) {
      info.description = l.meta;
      info.offers.description = l.intro;
      delete info.offers.availability; // commissioned work, not stocked inventory
      updatedOffers++;
    } else {
      return whole;
    }
    return start + JSON.stringify(info) + end;
  });
  if (updatedOffers !== 1 || updatedFaqs !== 1) throw Error('travel FAQ/offer schema missing');
  return scopedMain(out, main => {
    const div = (name, content) => '<'+name+'>'+escape(content)+'</'+name+'>';
    let m = replaceOne(main, /(<p class="w-lead w-float w-reveal">)[^]*?<\/p>/, (_, start) => version + start + escape(l.intro) + '</p><p>' + escape(l.separate) + '</p>', 'travel lead');
    m = m.replace(/(href=")https:\/\/wa\.me\/923246627054\?text=[^"]+(")/g, (_, start,end) => start + draft(lang) + end);
    m = replaceOne(m, /<span class="w-kicker">(?:What is included|شامل خدمات)<\/span>\s*<h2>(?:What your travel portal includes|Standard booking workflow and separately scoped options|آپ کے ٹریول پورٹل میں کیا شامل ہے)<\/h2>/, '<span class="w-kicker">' + escape(l.featureKicker) + '</span>' + div('h2',l.featureTitle), 'travel feature section');
    let features = 0;
    m = m.replace(/(<span class="num">0[1-6]<\/span><div><h3>)[^<]+(<\/h3>)/g, (_,a,b) => a + escape(l.features[features++] || '') + b);
    if (features !== l.features.length) throw Error('travel feature list shape changed');
    let benefits = 0;
    m = m.replace(/<h3>(?:Sell while you sleep|Control every margin|One source of truth|آپ کے سونے کے دوران سیل|ہر مارجن پر کنٹرول|ایک سچا ریکارڈ)<\/h3><p>[^<]*<\/p>/g, () => {
      const [h,p] = l.benefits[benefits++];
      return div('h3',h) + div('p',p);
    });
    if (benefits !== l.benefits.length) throw Error('travel feature benefits shape changed');
    m = m.replace(/<span class="w-kicker">(?:Fixed price|Standard scope|مقررہ قیمت)<\/span>/g, '<span class="w-kicker">'+escape(l.label)+'</span>');
    m = replaceOne(m, /(<h2 class="w-case-h">(?:Travel Booking Portal|ٹریول بکنگ پورٹل)<\/h2>)[^]*?(<div class="acts">)/,
      (_,heading,acts) => heading+'<p class="w-pkg-price"><b dir="auto">PKR 20,000</b></p><p>'+escape(l.intro)+'</p><p class="w-pkg-note">'+escape(l.separate)+'</p>'+acts, 'travel service package');
    m = m.replace(/<p class="w-pkg-price">(?:<em[^>]*>[^<]*<\/em><del[^>]*>[^<]*<\/del>)?<b dir="auto">PKR 20,000<\/b><span class="w-host"[^>]*>[^<]*<\/span><\/p>/g,'<p class="w-pkg-price"><b dir="auto">PKR 20,000</b></p>');
    m = m.replace(/<\/svg>(?:Book now|ابھی بک کریں)<\/a>/g,'</svg>'+escape(l.contact)+'</a>');
    const faqStart = m.indexOf('<div class="w-faq">');
    if (faqStart < 0) throw Error('travel FAQ container missing');
    let faqEnd = faqStart;
    for (const _ of l.answers) {
      const closing = m.indexOf('</details>',faqEnd);
      if (closing < 0) throw Error('travel FAQ item missing');
      faqEnd = closing + '</details>'.length;
    }
    let answers = 0;
    const faq = m.slice(faqStart,faqEnd).replace(/(<div class="fa">)[^]*?(<\/div>\s*<\/details>)/g, (_,a,b) => a+escape(l.answers[answers++]||'')+b);
    if (answers !== l.answers.length) throw Error('travel visible FAQ shape changed');
    return m.slice(0,faqStart) + faq + m.slice(faqEnd);
  });
}
function prepareTravelEnquiryScope(dist) {
  const edits = [];
  for (const lang of ['en','ur']) {
    const locale = lang === 'ur' ? 'ur/' : '';
    for (const [route,fn] of [['pricing.html',pricing],[detail,travelDetail],[service,travelService]]) {
      const file = path.join(dist, locale + route);
      const html = fs.readFileSync(file, 'utf8');
      if (html.includes(version)) continue;
      try {
        const revised = fn(html,lang);
        if (!revised.includes(version)) throw Error('missing rewrite marker');
        edits.push([file,revised]);
      } catch(err) {
        throw Error(locale + route + ': ' + err.message, {cause:err});
      }
    }
  }
  for (const [file,html] of edits) fs.writeFileSync(file,html);
  return edits.length;
}
module.exports = {prepareTravelEnquiryScope,pricing,travelDetail,travelService,text,draft};
if (require.main === module) {
  if (!process.argv[2]) throw Error('Pass the final static dist path.');
  console.log('WAFA Travel enquiry scope: ' + prepareTravelEnquiryScope(path.resolve(process.argv[2])) + ' pages aligned');
}

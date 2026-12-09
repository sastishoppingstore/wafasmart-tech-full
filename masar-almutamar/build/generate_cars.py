#!/usr/bin/env python3
"""Generate the seven vehicle detail pages from public/vehicles.json.

Run from the project root:  python3 build/generate_cars.py
The pages are static (good for SEO) and site.js then hydrates price text,
photo and WhatsApp links from vehicles.json so admin edits still apply.
"""
import json
import os
import html
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

with open(os.path.join(PUBLIC, "vehicles.json"), encoding="utf-8") as f:
    DATA = json.load(f)

COMPANY = DATA["company"]
VEHICLES = DATA["vehicles"]
WA = re.sub(r"\D", "", str(COMPANY.get("whatsapp", "966543221471")))
PHONE = COMPANY.get("phoneDisplay", "+966 54 322 1471")
EMAIL = COMPANY.get("email", "masaralmutamar@gmail.com")

AR_INQUIRY = "السلام عليكم، أرغب في حجز نقل عمرة مع شركه مسار المعتمر للنقل البري .هل يمكنكم إرسال عرض السعر؟"
EN_INQUIRY = "Assalamu Alaikum, I would like to book Umrah transportation with Masar Almutamar Land Transport Company. Could you please send me a price quote?"


def e(text):
    return html.escape(str(text or ""), quote=True)


def image_size(path, fallback=(1500, 1000)):
    try:
        from PIL import Image
        with Image.open(os.path.join(PUBLIC, path)) as im:
            return im.size
    except Exception:
        return fallback


def wa(msg):
    from urllib.parse import quote
    return "https://wa.me/%s?text=%s" % (WA, quote(msg))


def mailto(subject, body):
    from urllib.parse import quote
    return "mailto:%s?subject=%s&body=%s" % (EMAIL, quote(subject), quote(body))


MAIL_ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
             'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>')


PAGE = """<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} — {category} | Masar Almutamar Land Transport Company</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0a1f19">
<link rel="canonical" href="https://masarumrahtaxi.com/cars/{slug}.html">
<meta property="og:type" content="website">
<meta property="og:title" content="{title} — {category} | Masar Almutamar Land Transport Company">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://masarumrahtaxi.com/cars/{slug}.html">
<meta property="og:image" content="https://masarumrahtaxi.com/{image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Manrope:wght@400;500;600;700;800&family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/site.css?v=20261202d">
<script type="application/ld+json">
{{"@context":"https://schema.org","@type":"Service","name":"{name}","serviceType":"Umrah Taxi & Private Chauffeur Service","description":"{desc}","image":"https://masarumrahtaxi.com/{image}","url":"https://masarumrahtaxi.com/cars/{slug}.html","provider":{{"@type":"LocalBusiness","name":"Masar Almutamar Land Transport Company","url":"https://masarumrahtaxi.com/","telephone":"+966543221471","email":"masaralmutamar@gmail.com","image":"https://masarumrahtaxi.com/assets/img/hero/og.jpg"}},"areaServed":[{{"@type":"Country","name":"Saudi Arabia"}},{{"@type":"City","name":"Jeddah"}},{{"@type":"City","name":"Makkah"}},{{"@type":"City","name":"Madinah"}},{{"@type":"City","name":"Taif"}}]}}
</script>
<script>try{{var l=localStorage.getItem('masar:lang');if(l==='ar'){{document.documentElement.lang='ar';document.documentElement.dir='rtl';}}}}catch(e){{}}</script>
</head>
<body data-page="car" data-base="../" data-vehicle="{slug}" data-title-en="{name} — {category} | Masar Almutamar Land Transport Company" data-title-ar="{name_ar} — {category_ar} | شركه مسار المعتمر للنقل البري" data-desc-en="{desc}" data-desc-ar="{desc_ar}">
<a class="skip" href="#main" data-en="Skip to content" data-ar="تخطَّ إلى المحتوى">Skip to content</a>
<div id="siteHeader"></div>

<main id="main">
  <div class="wrap crumbs" data-aria-en="Breadcrumb" data-aria-ar="مسار التنقل" aria-label="Breadcrumb">
    <a href="../index.html" data-en="Home" data-ar="الرئيسية">Home</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
    <a href="../index.html#fleet" data-en="Fleet" data-ar="الأسطول">Fleet</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
    <span data-en="{name}" data-ar="{name_ar}">{name}</span>
  </div>

  <section class="car-hero">
    <div class="wrap car-top">
      <div class="car-photo reveal">
        {badge}
        <img data-car-photo src="../{image}" alt="{name} — {category}" width="{iw}" height="{ih}" fetchpriority="high">
        <span class="ph-count"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19v-2m12 2v-2M5 13V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6"/><rect x="4" y="13" width="16" height="4" rx="1.6"/></svg>{seats} <span data-en="seats" data-ar="مقعداً">seats</span></span>
      </div>

      <div class="car-info reveal">
        <span class="ci-cat" data-en="{category}" data-ar="{category_ar}">{category}</span>
        <h1 id="carName" data-en="{name}" data-ar="{name_ar}">{name}</h1>
        <p class="ci-desc" id="carDesc" data-en="{desc}" data-ar="{desc_ar}">{desc}</p>

        <div class="spec-grid">
          <div class="spec">
            <span class="si"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19v-2m12 2v-2M5 13V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6"/><rect x="4" y="13" width="16" height="4" rx="1.6"/></svg></span>
            <div><b>{seats}</b><span data-en="Passenger seats" data-ar="مقاعد للركاب">Passenger seats</span></div>
          </div>
          <div class="spec">
            <span class="si"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="7" width="14" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M9 11v5m6-5v5"/></svg></span>
            <div><b>{bags}</b><span data-en="Suitcases" data-ar="حقائب">Suitcases</span></div>
          </div>
          <div class="spec">
            <span class="si"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18"/></svg></span>
            <div><b data-en="Saudi Arabia" data-ar="السعودية">Saudi Arabia</b><span data-en="All cities in Saudi Arabia" data-ar="كل مدن السعودية">All cities in Saudi Arabia</span></div>
          </div>
          <div class="spec">
            <span class="si"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1M8 4l4 3 4-3M8 20l4-3 4 3M4 8l3 4-3 4M20 8l-3 4 3 4"/></svg></span>
            <div><b data-en="Air conditioned" data-ar="مكيفة">Air conditioned</b><span data-en="All rows" data-ar="جميع الصفوف">All rows</span></div>
          </div>
        </div>

        <div class="wifi-pill">
          <span class="wp-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8.5a15 15 0 0 1 19 0"/><path d="M5.5 12a10.5 10.5 0 0 1 13 0"/><path d="M8.5 15.5a6 6 0 0 1 7 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/></svg></span>
          <span class="wp-main" data-en="Free WiFi" data-ar="واي فاي مجاني">واي فاي مجاني</span>
          <span class="wp-label" data-en="On board" data-ar="داخل المركبة">On board</span>
        </div>

        <div class="price-box">
          <div>
            <span class="pb-label" data-en="Price" data-ar="السعر">Price</span>
            <div class="pb-value"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Z"/></svg><span data-car-price data-en="{price_en}" data-ar="{price_ar}">{price_en}</span></div>
          </div>
          <div class="pb-actions">
            <a class="btn wa" data-wa="car" data-wa-arg="{slug}" href="{wa_book}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Z"/></svg><span data-en="Book on WhatsApp" data-ar="احجز على واتساب">Book on WhatsApp</span></a>
            <a class="btn mail" data-car-mail="{slug}" href="{mail_book}">{mail_icon}<span data-en="Book via Email" data-ar="احجز عبر البريد الإلكتروني">Book via Email</span></a>
          </div>
        </div>

        <div class="car-cta">
          <a class="btn dark" data-wa="car" data-wa-arg="{slug}" href="{wa_book}" data-en="Book this vehicle" data-ar="احجز هذه المركبة">Book this vehicle</a>
          <a class="btn mail" data-car-mail="{slug}" href="{mail_book}">{mail_icon}<span data-en="Book via Email" data-ar="احجز عبر البريد الإلكتروني">Book via Email</span></a>
          <a class="btn outline" href="../index.html#routes" data-en="Ask about routes" data-ar="اسأل عن المسارات">Ask about routes</a>
        </div>

        <div class="assure">
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span data-en="Price agreed in advance" data-ar="سعر متفق عليه مسبقاً">Price agreed in advance</span></span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span data-en="Professional driver" data-ar="سائق محترف">Professional driver</span></span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span data-en="24/7 WhatsApp support" data-ar="دعم واتساب 24/7">24/7 WhatsApp support</span></span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span data-en="VIP ride available" data-ar="رحلة VIP متاحة">VIP ride available</span></span>
          <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span data-en="Bank · card · cash · wallet" data-ar="بنك · بطاقة · نقد · محفظة">Bank · card · cash · wallet</span></span>
        </div>
      </div>
    </div>
  </section>

  <section class="wrap car-sections">
    <div class="panel reveal">
      <h2 data-en="About this vehicle" data-ar="عن هذه المركبة">About this vehicle</h2>
      <p id="carAbout" data-en="{desc}" data-ar="{desc_ar}">{desc}</p>

      <h3 style="margin-top:24px" data-en="What is included" data-ar="ما تشمله الخدمة">What is included</h3>
      <div class="included" id="carFeatures">
        {features}
      </div>

      <h3 style="margin-top:24px" data-en="Best for" data-ar="الأنسب لـ">Best for</h3>
      <div class="chips" id="carIdeal">
        {ideal}
      </div>
    </div>

    <aside class="sticky-book reveal">
      <h3 data-en="Book this vehicle" data-ar="احجز هذه المركبة">Book this vehicle</h3>
      <p data-en="Tell us your route and date. We reply with the best price for this vehicle." data-ar="أخبرنا بالمسار والتاريخ. نرد بأفضل سعر لهذه المركبة.">Tell us your route and date. We reply with the best price for this vehicle.</p>
      <a class="btn wa" data-wa="car" data-wa-arg="{slug}" href="{wa_book}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Z"/></svg><span data-en="WhatsApp for price" data-ar="واتساب للسعر">WhatsApp for price</span></a>
      <a class="btn ghost" data-car-mail="{slug}" href="{mail_book}">{mail_icon}<span data-en="Book via Email" data-ar="احجز عبر البريد الإلكتروني">Book via Email</span></a>
      <a class="btn ghost" href="tel:+{wa}" style="border-color:rgba(255,255,255,.3)"><span data-en="Call" data-ar="اتصل">Call</span> <span dir="ltr" class="phone-num">{phone}</span></a>
      <div class="sb-note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span data-en="Replies usually within minutes" data-ar="الرد عادة خلال دقائق">Replies usually within minutes</span></div>
    </aside>
  </section>

  <section class="wrap">
    <div class="panel reveal svc-info">
      <h2 data-en="Service details for this vehicle" data-ar="تفاصيل الخدمة لهذه المركبة">Service details for this vehicle</h2>
      <p data-en="This vehicle is available on every Masar Almutamar Land Transport Company service — airport transfers, Makkah and Madinah journeys, Ziyarat tours and VIP rides — 24/7, anywhere in Saudi Arabia, at the lowest rates. Choose any payment method." data-ar="هذه المركبة متاحة في جميع خدمات شركه مسار المعتمر للنقل البري — نقل المطار، رحلات مكة والمدينة، جولات الزيارة ورحلات VIP — على مدار الساعة، في أي مكان في المملكة، بأقل الأسعار. اختر طريقة الدفع التي تناسبك.">This vehicle is available on every Masar Almutamar Land Transport Company service — airport transfers, Makkah and Madinah journeys, Ziyarat tours and VIP rides — 24/7, anywhere in Saudi Arabia, at the lowest rates. Choose any payment method.</p>
      <div class="svc-info-grid">
        <div class="si-item"><span class="si-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><div><b data-en="24/7 service" data-ar="خدمة على مدار الساعة">24/7 service</b><small data-en="Day and night, every day, across Saudi Arabia." data-ar="ليلًا ونهارًا، كل يوم، في جميع أنحاء المملكة.">Day and night, every day, across Saudi Arabia.</small></div></div>
        <div class="si-item"><span class="si-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 9 11l4 4 8-8"/><path d="M15 7h6v6"/></svg></span><div><b data-en="Lowest rates in Saudi Arabia" data-ar="أقل الأسعار في المملكة">Lowest rates in Saudi Arabia</b><small data-en="WhatsApp or email for our discounted price — a fixed total agreed before you travel." data-ar="واتساب أو البريد لمعرفة سعرنا المخفض — إجمالي ثابت متفق عليه قبل السفر.">WhatsApp or email for our discounted price — a fixed total agreed before you travel.</small></div></div>
        <div class="si-item"><span class="si-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-3l2-5a2 2 0 0 1 1.9-1.3h8.2A2 2 0 0 1 18 8l2 5v3"/><path d="M3 16h18v2.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V18H6.5v.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V16Z"/></svg></span><div><b data-en="VIP ride available" data-ar="رحلة VIP متاحة">VIP ride available</b><small data-en="Mercedes S500 chauffeur on any route." data-ar="سائق مرسيدس S500 على أي مسار.">Mercedes S500 chauffeur on any route.</small></div></div>
        <div class="si-item"><span class="si-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h4"/></svg></span><div><b data-en="All payment methods" data-ar="جميع طرق الدفع">All payment methods</b><small data-en="Bank transfer, card machine, cash and mobile wallets." data-ar="تحويل بنكي، ماكينة بطاقات، نقدًا ومحافظ رقمية.">Bank transfer, card machine, cash and mobile wallets.</small></div></div>
      </div>
      <h3 style="margin:0 0 10px" data-en="Payment methods" data-ar="طرق الدفع">Payment methods</h3>
      <div class="pay-grid">
        <div class="pay-item"><span class="pay-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M5 10v9m14-9v9M3 19h18M9 19v-5h6v5"/></svg></span><div><b data-en="Bank transfer" data-ar="تحويل بنكي">Bank transfer</b><span data-en="Details on WhatsApp" data-ar="البيانات على واتساب">Details on WhatsApp</span></div></div>
        <div class="pay-item"><span class="pay-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h4"/></svg></span><div><b data-en="Card machine (POS)" data-ar="ماكينة بطاقات">Card machine (POS)</b><span data-en="Visa · Mastercard" data-ar="فيزا · ماستركارد">Visa · Mastercard</span></div></div>
        <div class="pay-item"><span class="pay-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/></svg></span><div><b data-en="Cash" data-ar="نقدًا">Cash</b><span data-en="Saudi riyal (SAR)" data-ar="الريال السعودي">Saudi riyal (SAR)</span></div></div>
        <div class="pay-item"><span class="pay-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10 18.5h4"/></svg></span><div><b data-en="Apple Pay / Google Pay" data-ar="أبل باي / جوجل باي">Apple Pay / Google Pay</b><span data-en="On request" data-ar="عند الطلب">On request</span></div></div>
      </div>
      <p style="margin:20px 0 0;font-size:12.5px" data-en="No online payment — the method and the discounted price are confirmed on WhatsApp before your trip." data-ar="لا دفع عبر الإنترنت — تُؤكد طريقة الدفع والسعر المخفض على واتساب قبل رحلتك.">No online payment — the method and the discounted price are confirmed on WhatsApp before your trip.</p>
    </div>
  </section>

  <section class="wrap related">
    <h2 id="relatedTitle" data-en="Other vehicles" data-ar="مركبات أخرى">Other vehicles</h2>
    <div class="fleet-grid" id="relatedGrid"></div>
  </section>

  <section class="wrap" id="vehicle-reviews" data-reviews-vehicle="{slug}">
    <div class="panel reveal">
      <div class="section-head" style="text-align:start;margin:0 0 18px">
        <span class="eyebrow" data-en="Customer reviews" data-ar="تقييمات العملاء">Customer reviews</span>
        <h2 style="margin:6px 0 0" data-en="What passengers say about this vehicle" data-ar="ماذا يقول المسافرون عن هذه المركبة">What passengers say about this vehicle</h2>
      </div>
      <div class="rv-vehicle-head">
        <div class="rv-score">
          <div class="rv-score-top"><strong data-rv-avg>0.0</strong><span class="rv-outof">/ 5</span></div>
          <div class="rv-stars rv-stars-lg" data-rv-avg-stars aria-hidden="true"></div>
          <small><b data-rv-total>0</b> <span data-en="reviews" data-ar="تقييم">reviews</span></small>
        </div>
        <div class="rv-vehicle-bars"><div class="rv-bars" data-rv-bars></div></div>
        <button class="btn dark sm rv-write" type="button" data-rv-open="{slug}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.9-5.2 2.9 1-5.9L3.5 9.2l5.9-.8L12 3Z"/></svg>
          <span data-en="Rate &amp; review" data-ar="أضف تقييم">Rate &amp; review</span>
        </button>
      </div>
      <div class="rv-list" data-rv-list></div>
    </div>
  </section>

  <section class="section tight">
    <div class="wrap">
      <div class="cta-band reveal">
        <div>
          <h2 data-en="Questions about this vehicle?" data-ar="أسئلة عن هذه المركبة؟">Questions about this vehicle?</h2>
          <p data-en="Message us on WhatsApp — luggage, child seats, routes and pricing, answered directly." data-ar="راسلنا على واتساب — الأمتعة ومقاعد الأطفال والمسارات والأسعار، بإجابة مباشرة.">Message us on WhatsApp — luggage, child seats, routes and pricing, answered directly.</p>
        </div>
        <div class="cta-actions">
          <a class="btn wa" data-wa="car" data-wa-arg="{slug}" href="{wa_book}" data-en="Ask on WhatsApp" data-ar="اسأل على واتساب">Ask on WhatsApp</a>
        </div>
      </div>
    </div>
  </section>
</main>

<div id="siteFooter"></div>
<noscript><style>.reveal{{opacity:1!important;transform:none!important}}</style></noscript>
<script src="../assets/js/site.js?v=20261202c" defer></script>
</body>
</html>
"""


def feature_html(items):
    return "\n".join(
        '<div class="inc"><span class="ii"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span><span>%s</span></div>' % e(f)
        for f in items
    )


def ideal_html(items):
    return "\n".join("<span>%s</span>" % e(i) for i in items)


def main():
    out_dir = os.path.join(PUBLIC, "cars")
    os.makedirs(out_dir, exist_ok=True)

    for v in VEHICLES:
        slug = v["slug"]
        name = v["name"]
        category = v["category"]
        desc = v["desc"]
        price_en = v.get("priceText") or COMPANY.get("priceText") or "WhatsApp for discounted price"
        price_ar = v.get("priceTextAr") or COMPANY.get("priceTextAr") or "واتساب لمعرفة السعر المخفض"
        badge = v.get("badge")
        badge_ar = v.get("badgeAr") or badge
        badge_html = ('<span class="ph-badge" data-en="%s" data-ar="%s">%s</span>' % (e(badge), e(badge_ar), e(badge))) if badge else ""
        book_msg = EN_INQUIRY + (
            "\nVehicle: %s (%s seats)\nDate: \nPickup: \nDrop-off: \nPassengers: " % (name, v["seats"])
        )
        mail_book = mailto(
            "Booking Inquiry - %s" % name,
            EN_INQUIRY + ("\nVehicle: %s\nName: \nPickup: \nDrop-off: \nDate & time: \nPassengers: " % name),
        )
        page = PAGE.format(
            slug=slug,
            title=e(name),
            name=e(name),
            name_ar=e(v.get("nameAr") or name),
            category=e(category),
            category_ar=e(v.get("categoryAr") or category),
            desc=e(desc),
            desc_ar=e(v.get("descAr") or desc),
            image=e(v["image"]),
            seats=v["seats"],
            bags=v["bags"],
            badge=badge_html,
        iw=image_size(v["image"])[0],
        ih=image_size(v["image"])[1],
            features=feature_html(v.get("features") or []),
            ideal=ideal_html(v.get("ideal") or []),
            price_en=e(price_en),
            price_ar=e(price_ar),
            wa_book=e(wa(book_msg)),
            mail_book=e(mail_book),
            mail_icon=MAIL_ICON,
            wa=WA,
            phone=e(PHONE),
        )
        with open(os.path.join(out_dir, slug + ".html"), "w", encoding="utf-8") as f:
            f.write(page)
        print("wrote cars/%s.html" % slug)

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Build 3 new wafasmart.tech landing pages by reusing recovery.html boilerplate."""
import json, os

ROOT = "/home/ubuntu/wafa-smart-tech"
S = open(os.path.join(ROOT, "dist/recovery.html"), encoding="utf-8").read()
HEAD = S[: S.find("</head>") + len("</head>")]
BODY_OPEN = S[S.find("</head>") + len("</head>"): S.find('<main id="main">')]
TAIL = S[S.find("</main>") + len("</main>"):]

ORG = {"@type": "Organization", "@id": "https://wafasmart.tech/#organization", "name": "Wafa Smart Tech", "url": "https://wafasmart.tech/"}
PS = {"@context": "https://schema.org", "@type": "ProfessionalService", "@id": "https://wafasmart.tech/#wsa-service", "name": "Wafa Smart Tech", "image": "https://wafasmart.tech/assets/img/og-cover.jpg", "url": "https://wafasmart.tech/", "telephone": "+92 324 6627054", "email": "devcommunitypk@gmail.com", "priceRange": "PKR 5,000 - 35,000", "areaServed": {"@type": "Country", "name": "Pakistan"}, "address": {"@type": "PostalAddress", "streetAddress": "Lahore-Sharqpur Road, near 20 km, Lahore, Punjab, Pakistan", "addressLocality": "Lahore", "addressRegion": "Punjab", "addressCountry": "PK"}, "openingHours": "Mo-Sa 10:00-20:00"}
WA = {"@context": "https://schema.org", "@type": "Service", "serviceType": "Hacked Website / WordPress / PHP Emergency Recovery", "provider": ORG, "areaServed": {"@type": "Country", "name": "Pakistan"}, "url": "https://wafasmart.tech/hacked-website-recovery.html", "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Hacked Website Recovery - fixed emergency rates", "itemListElement": [{"@type": "Offer", "name": "Hacked Website / WordPress / PHP Recovery", "priceCurrency": "PKR", "price": 7000, "availability": "https://schema.org/InStock", "itemOffered": {"@type": "Service", "name": "Hacked Website / WordPress / PHP Emergency Recovery", "provider": ORG, "areaServed": {"@type": "Country", "name": "Pakistan"}, "description": "Hacked Website / WordPress / PHP Emergency Recovery at fixed PKR 7,000. Free inspection before any payment."}}]}}
FAQS = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
 {"@type": "Question", "name": "How much does hacked website recovery cost in Pakistan?", "acceptedAnswer": {"@type": "Answer", "text": "Hacked website, WordPress or Laravel/PHP cleanup is fixed at PKR 7,000. Hacked WhatsApp recovery assistance is fixed at PKR 5,000. A free inspection is done before any payment is taken."}},
 {"@type": "Question", "name": "How fast do you clean a hacked website?", "acceptedAnswer": {"@type": "Answer", "text": "The cleanup SLA is 24-48 hours from confirmed scope and payment. The same fixed rate covers WordPress malware removal, Laravel/PHP backdoor cleanup, spam redirect removal, Google Search Console and Safe Browsing cleanup and hardening."}},
 {"@type": "Question", "name": "Do you remove Google blacklist warnings?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. After the fix we verify Google Search Console and Google Safe Browsing status, request review where required and confirm the site serves real content again."}},
 {"@type": "Question", "name": "What if the site gets re-infected?", "acceptedAnswer": {"@type": "Answer", "text": "Every recovery includes a clean backup and a 30-day free re-clean guarantee with the same fixed price - no new invoice for reinfections covered by the guarantee."}},
 {"@type": "Question", "name": "Do you help with hacked WhatsApp accounts?", "acceptedAnswer": {"@type": "Answer", "text": "Yes - fixed PKR 5,000 for hacked WhatsApp recovery assistance: official recovery flow, 2FA, linked-device cleanup, SIM/OTP guidance, Business profile restore and a staff scam-protection checklist. We never ask for your OTP or password."}}
]}
BC = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://wafasmart.tech/index.html"}, {"@type": "ListItem", "position": 2, "name": "Services", "item": "https://wafasmart.tech/services.html"}, {"@type": "ListItem", "position": 3, "name": "Hacked Website Recovery", "item": "https://wafasmart.tech/hacked-website-recovery.html"}]}
ADS = {"@context": "https://schema.org", "@type": "Service", "serviceType": "Paid Ads Management (Meta, Google, TikTok)", "provider": ORG, "areaServed": {"@type": "Country", "name": "Pakistan"}, "url": "https://wafasmart.tech/paid-ads-management.html", "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Paid Ads Management", "itemListElement": [{"@type": "Offer", "name": "Meta, Google & TikTok Ads Management", "priceCurrency": "PKR", "price": 25000, "availability": "https://schema.org/InStock", "itemOffered": {"@type": "Service", "name": "Paid Ads Management (Meta, Google, TikTok)", "provider": ORG, "areaServed": {"@type": "Country", "name": "Pakistan"}, "description": "Meta, Google and TikTok ads management with mandatory Pixel, Conversions API, GTM and WhatsApp lead tracking. Ad spend paid directly to the ad platform; fixed management fee."}}]}}
ADSF = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
 {"@type": "Question", "name": "Do you manage Meta, Google and TikTok ads?", "acceptedAnswer": {"@type": "Answer", "text": "Yes - Meta, Google and TikTok ads management across Pakistan, Saudi Arabia and the UAE with mandatory Pixel, Conversions API, GTM and WhatsApp lead tracking."}},
 {"@type": "Question", "name": "Is ad spend paid through you?", "acceptedAnswer": {"@type": "Answer", "text": "No. Ad spend is paid directly to Meta / Google / TikTok. Our management fee is fixed and written before the campaign starts."}},
 {"@type": "Question", "name": "What does the ads management fee include?", "acceptedAnswer": {"@type": "Answer", "text": "Strategy, creative ops, tracking QA, launch, optimisation and reporting. Fixed per market and creative stage, quoted before work starts."}}
]}
ERPP = {"@context": "https://schema.org", "@type": "Service", "serviceType": "Custom ERP & ZATCA E-Invoicing", "provider": ORG, "areaServed": {"@type": "Country", "name": "Pakistan"}, "url": "https://wafasmart.tech/custom-erp-zatca.html", "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Custom ERP & ZATCA", "itemListElement": [{"@type": "Offer", "name": "Full ERP System", "priceCurrency": "PKR", "price": 150000, "availability": "https://schema.org/InStock", "itemOffered": {"@type": "Service", "name": "Full ERP System", "provider": ORG, "areaServed": {"@type": "Country", "name": "Pakistan"}, "description": "Full multi-module ERP - accounts, inventory, HR, purchases, reporting. Fixed PKR 150,000. Source-code ownership."}}]}}
ERPF = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
 {"@type": "Question", "name": "Do you build custom ERPs for Pakistani SMEs?", "acceptedAnswer": {"@type": "Answer", "text": "Yes - full multi-module ERP and module-level builds with source-code ownership, no per-user SaaS rent."}},
 {"@type": "Question", "name": "Is ZATCA e-invoicing included?", "acceptedAnswer": {"@type": "Answer", "text": "Yes - ZATCA Phase 2 e-invoicing, QR codes and tax slabs are part of the build scope."}}
]}

def j(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))

def build_head(title, desc, url, jsonlds, page_id):
    jd = "\n".join('<script type="application/ld+json" data-geo="wsa">' + j(x) + "</script>" for x in jsonlds)
    return (
        "<!doctype html>\n<html lang=\"en\" dir=\"ltr\" data-page=\"" + page_id + "\">\n<head>\n"
        "<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n"
        "<title>" + title + "</title>\n<meta name=\"description\" content=\"" + desc + "\">\n"
        '<link rel="canonical" href="' + url + '">\n'
        '<link rel="alternate" hreflang="en" href="' + url + '"><link rel="alternate" hreflang="x-default" href="' + url + '">\n'
        '<meta name="robots" content="index,follow,max-image-preview:large">\n'
        '<meta property="og:type" content="website"><meta property="og:site_name" content="Wafa Smart Tech">\n'
        '<meta property="og:title" content="' + title + '"><meta property="og:description" content="' + desc + '">\n'
        '<meta property="og:url" content="' + url + '"><meta property="og:image" content="https://wafasmart.tech/assets/img/og-cover.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:locale" content="en_PK">\n'
        '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + title + '"><meta name="twitter:description" content="' + desc + '"><meta name="twitter:image" content="https://wafasmart.tech/assets/img/og-cover.jpg">\n'
        '<meta name="theme-color" content="#071a16"><meta name="format-detection" content="telephone=no">\n'
        '<meta name="author" content="Wafa Smart Tech, Lahore">\n'
        '<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-192.png" sizes="192x192">\n'
        '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
        '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Sora:wght@500;600;700;800&display=swap" rel="stylesheet">\n'
        '<script type="application/ld+json" data-geo="wsa">' + j(PS) + '</script>\n' + jd + "\n</head>\n"
    )

def assemble(title, desc, url, page_id, h1, h1ur, lede, jsonlds, main_inner):
    return build_head(title, desc, url, jsonlds, page_id) + BODY_OPEN + '<main id="main">\n' + main_inner + '\n</main>' + TAIL

def write(path, html):
    open(path, "w", encoding="utf-8").write(html)
    print("WROTE", path, len(html))

H1 = 'Hacked website, WordPress &amp; PHP? <span class="grad-txt">We recover it.</span>'
H1UR = 'ہیک ویب سائٹ، ویب پرس یا پی ایچ پی؟ <span class="grad-txt">ہم ریکوری کرتے ہیں۔</span>'
LEDE = "Hacked, defaced or redirecting to spam? We clean malware and PHP/WP backdoors, restore cPanel/admin access, remove Google blacklist warnings, patch the entry point and harden the site. Fixed PKR 7,000 — free inspection first. Proof of ownership required."

M1 = '''
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">&#8250;</span><a href="/services.html">Services</a><span aria-hidden="true">&#8250;</span><span>Hacked Website Recovery</span></nav></div>
<div class="wrap page-head rec-head">
  <span class="eyebrow rec-eyebrow">Emergency recovery · same-day response</span>
  <h1>__H1__<br><span class="grad-txt">__H1UR__</span></h1>
  <p class="muted" style="max-width:70ch">__LEDE__</p>
  <p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-wa btn-lg" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Main%20wafasmart.tech%20ko%20inform%20karta%20hoon%20ki%20meri%20website%20hacked%20hai." target="_blank" rel="noopener">&#128683; WhatsApp Emergency Intake</a> <a class="btn btn-ghost btn-lg" href="tel:+923246627054">&#128222; +92 324 6627054</a></p>
</div>

<div class="wrap">
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        <div class="w-card glass"><span class="eyebrow">The offer</span><h3>Hacked Website / PHP</h3><p class="w-price">PKR 7,000 <span class="muted">fixed</span></p><p class="muted">Malware, spam redirect, PHP backdoor, WordPress or Laravel/PHP cleanup.</p></div>
        <div class="w-card glass"><span class="eyebrow">WhatsApp variant</span><h3>Hacked WhatsApp</h3><p class="w-price">PKR 5,000 <span class="muted">fixed</span></p><p class="muted">Account recovery, 2FA, linked-device cleanup, Business profile restore.</p></div>
        <div class="w-card glass"><span class="eyebrow">SLA</span><h3>24&ndash;48 hour cleanup</h3><p class="w-price">48h <span class="muted">from confirmed scope</span></p><p class="muted">WordPress + Laravel/PHP manual cleanup, GSC + Safe Browsing cleanup included.</p></div>
        <div class="w-card glass"><span class="eyebrow">Guarantee</span><h3>30-day re-clean</h3><p class="w-price">30 <span class="muted">days free</span></p><p class="muted">Free re-clean within 30 days after launch if the same issue recurs.</p></div>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Transparent fixed pricing</span><h2>No PKR 0, no PKR 60,000 &mdash; one honest number</h2><p class="muted">Every recovery starts from a published fixed rate. No quotes, no discovery theatre, no surprise line items.</p></div>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass">
          <h3>Hacked Website / WordPress / PHP</h3>
          <p class="w-price" style="font-size:2rem">PKR 7,000 <span class="muted">fixed</span></p>
          <p class="muted" style="margin:0 0 12px">Covers: malware + spam redirect + PHP/WP backdoor cleanup &middot; cPanel, admin &amp; hosting access recovery &middot; Google Search Console + Safe Browsing blacklist removal &middot; WordPress &amp; Laravel/PHP manual cleanup &middot; patch entry point + firewall &amp; 2FA hardening &middot; clean backup + 30-day re-clean guarantee.</p>
          <p style="margin:0"><a class="btn btn-wa" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20hacked%20hai.%20Recovery%20PKR%207000%20chahiye." target="_blank" rel="noopener">Start recovery on WhatsApp</a></p>
        </div>
        <div class="w-card glass">
          <h3>Hacked WhatsApp Business / Personal Account</h3>
          <p class="w-price" style="font-size:2rem">PKR 5,000 <span class="muted">fixed</span></p>
          <p class="muted" style="margin:0 0 12px">Covers: official WhatsApp recovery assistance &middot; 2FA / PIN / linked-device cleanup &middot; SIM &amp; OTP guidance &middot; WhatsApp Business profile restore &middot; staff scam-protection checklist. We never ask for your OTP or password.</p>
          <p style="margin:0"><a class="btn btn-wa" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20WhatsApp%20hacked%20hai.%20Recovery%20PKR%205000%20chahiye." target="_blank" rel="noopener">Start WhatsApp recovery</a></p>
        </div>
      </div>
      <p class="hint" style="margin-top:14px">Payment: 50% advance before cleanup starts &middot; 50% on completion. For site recovery, proof of ownership is required; inspection is always free.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">The 24&ndash;48 hour SLA</span><h2>What one recovery day actually includes</h2></div>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>1 &middot; Clean &amp; secure</h3><ul class="w-ul"><li>Malware, spam redirect and PHP / WordPress backdoor cleanup</li><li>Laravel / PHP manual cleanup (no generic plugin-only fixes)</li><li>cPanel, admin and hosting access recovery</li><li>Firewall + 2FA hardening, entry point patched</li></ul></div>
        <div class="w-card glass"><h3>2 &middot; Clear Google warnings</h3><ul class="w-ul"><li>Google Safe Browsing / blacklist status checked and cleaned</li><li>Google Search Console property re-validated &amp; warnings reviewed</li><li>Content verified real before review submission</li><li>Monitoring watch configured post-cleanup</li></ul></div>
        <div class="w-card glass"><h3>3 &middot; Verify &amp; hand over</h3><ul class="w-ul"><li>Site serves real content again, speed re-checked</li><li>Clean backup restored / created</li><li>Written report: what was infected, what changed, what to monitor</li><li>30-day free re-clean guarantee</li></ul></div>
      </div>
      <p class="hint">Manual cleanup means a human reviews the infection chain &mdash; from entry point to payload &mdash; rather than applying a one-click generic fix. That is why fixed rates are honest: the scope is written, the SLA is 24-48h, and the price does not move.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Guarantees</span><h2>Verified metrics, never zero-counter bugs</h2>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>Verified metrics, never zero-counter bugs</h3><p class="muted">Recovery is verified with real signals: clean malware scan before/after, Safe Browsing status, Search Console indexing state, uptime probe and a live content check &mdash; never a zero-counter read that can mask a reinfection.</p></div>
        <div class="w-card glass"><h3>30-day free re-clean guarantee</h3><p class="muted">If the same infection class or a related breach is detected within 30 days, the re-clean is free &mdash; same fixed price, no new invoice.</p></div>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Process</span><h2>Three steps, one fixed price</h2></div>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
        <div class="w-card glass"><h3>1 &middot; Free inspection</h3><p class="muted">Send your URL + proof of ownership. We confirm infection, scope and SLA &mdash; before any advance.</p></div>
        <div class="w-card glass"><h3>2 &middot; Clean &amp; secure</h3><p class="muted">Fixed work: cleanup, blacklist removal, hardening. 50% advance, 50% on completion.</p></div>
        <div class="w-card glass"><h3>3 &middot; Verify &amp; hand over</h3><p class="muted">Google re-check, clean backup, written report, 30-day free re-clean guarantee.</p></div>
      </div>
      <p class="hint">WhatsApp is the emergency intake: one click, message pre-filled, team responds inside the SLA window. For site recovery proof of ownership is required; for WhatsApp recovery we only guide the official flow and never ask for OTP or password.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">FAQ</span><h2>Recovery questions</h2></div>
      <div class="w-list">
        <details class="w-acc"><summary>How much does hacked website recovery cost in Pakistan?</summary><p>Hacked website, WordPress or Laravel/PHP cleanup is fixed at <b>PKR 7,000</b>. Hacked WhatsApp recovery assistance is fixed at <b>PKR 5,000</b>. Free inspection before any payment.</p></details>
        <details class="w-acc"><summary>How fast do you clean a hacked website?</summary><p>24&ndash;48 hour SLA from confirmed scope and payment. Includes WordPress malware removal, Laravel/PHP backdoor cleanup, spam redirect removal, Google Search Console and Safe Browsing cleanup, plus hardening.</p></details>
        <details class="w-acc"><summary>Do you remove Google blacklist warnings?</summary><p>Yes - Safe Browsing / blacklist status is checked and cleaned, then Google Search Console is re-validated and reviewed where required.</p></details>
        <details class="w-acc"><summary>What if the site gets re-infected?</summary><p>Every recovery includes a clean backup and a 30-day free re-clean guarantee at the same fixed price.</p></details>
        <details class="w-acc"><summary>Do you help with hacked WhatsApp accounts?</summary><p>Yes - fixed PKR 5,000. Official recovery flow, 2FA, linked-device cleanup, SIM/OTP guidance, Business profile restore, staff scam checklist. We never ask for OTP or password.</p></details>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <span class="eyebrow">Emergency intake</span>
      <h2>Hacked right now? One WhatsApp click.</h2>
      <p class="muted" style="max-width:60ch;margin:0 auto 18px">Send the URL and a screenshot of the issue. The recovery team replies inside the 24-48h SLA window with scope and the fixed price. Free inspection first.</p>
      <a class="btn btn-wa btn-lg" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20hacked%20hai.%20Emergency%20intake%20ke%20liye%20ready." target="_blank" rel="noopener">&#128683; WhatsApp Emergency: +92 324 6627054</a>
    </div>
  </section>
</div>
'''

M2 = '''
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">&#8250;</span><a href="/services.html">Services</a><span aria-hidden="true">&#8250;</span><span>Paid Ads Management</span></nav></div>
<div class="wrap page-head">
  <span class="eyebrow">Paid ads · Meta · Google · TikTok</span>
  <h1>Ads managed. <span class="grad-txt">Ad spend paid directly.</span></h1>
  <p class="muted" style="max-width:70ch">We run Meta, Google and TikTok ads for Pakistan, Saudi Arabia and the UAE — with mandatory Pixel, Conversions API, GTM and WhatsApp lead tracking. Your ad spend goes straight to Meta or Google; our management fee is fixed and written before we start.</p>
  <p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-wa btn-lg" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20ke%20liye%20ads%20management%20chahiye." target="_blank" rel="noopener">&#128203; Start Ads Management</a> <a class="btn btn-ghost btn-lg" href="tel:+923246627054">&#128222; +92 324 6627054</a></p>
</div>

<div class="wrap">
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Ad spend vs management fee</span><h2>Two numbers. No confusion.</h2><p class="muted">Ad spend is paid directly to Meta / Google / TikTok by the client. The management fee is fixed &mdash; it covers strategy, creative ops, tracking, optimisation and reporting. The comparison below is per market and creative stage.</p></div>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>Ad spend</h3><p class="w-price" style="font-size:2rem">PKR <span id="adspend">0</span></p><p class="muted">Paid directly to Meta / Google / TikTok. Never routed through Wafa Smart Tech.</p></div>
        <div class="w-card glass"><h3>Management fee</h3><p class="w-price" style="font-size:2rem">PKR <span id="admgmt">0</span></p><p class="muted">Fixed monthly fee &mdash; strategy, creative, tracking, optimisation, reporting.</p></div>
      </div>
      <p class="hint">Use the quote wizard or WhatsApp to get the fixed management fee for your market and creative stage.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Mandatory tracking stack</span><h2>Pixel &middot; Conversions API &middot; GTM &middot; WhatsApp</h2>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
        <div class="w-card glass"><h3>Meta Pixel + Conversions API</h3><p class="muted">Server-side events, offline conversions from WhatsApp leads.</p></div>
        <div class="w-card glass"><h3>Google Ads &middot; GA4 + Conversions API</h3><p class="muted">Enhanced conversions, lead import from CRM / WhatsApp.</p></div>
        <div class="w-card glass"><h3>TikTok Pixel + Events API</h3><p class="muted">Server-side events, Creative Center workflows.</p></div>
        <div class="w-card glass"><h3>GTM + WhatsApp lead capture</h3><p class="muted">One tag plan, WhatsApp Business API lead flow into ad accounts.</p></div>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Eight parts</span><h2>What the managed build covers</h2></div>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>1 &middot; Market &amp; offer</h3><p class="muted">Geo targeting Pakistan / KSA / UAE, offer ladder, audience research.</p></div>
        <div class="w-card glass"><h3>2 &middot; Creative</h3><p class="muted">UGC-style ad creative ops, hook library, 15s / 30s variants.</p></div>
        <div class="w-card glass"><h3>3 &middot; Tracking</h3><p class="muted">Pixel + CAPI + GTM + WhatsApp lead ingestion, QA before spend.</p></div>
        <div class="w-card glass"><h3>4 &middot; Launch</h3><p class="muted">Soft launch, conversion review, budget ramp.</p></div>
        <div class="w-card glass"><h3>5 &middot; Optimise</h3><p class="muted">Daily/weekly optimisation, creative refreshes, bid strategy.</p></div>
        <div class="w-card glass"><h3>6 &middot; Report</h3><p class="muted">Weekly spend + ROAS reporting in local currency, WhatsApp-readable.</p></div>
      </div>
      <p class="hint">Six phases, one preview link, zero black boxes. Reporting is plain numbers, not vanity metrics.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">FAQ</span><h2>Ads management questions</h2></div>
      <div class="w-list">
        <details class="w-acc"><summary>Is ad spend paid through you?</summary><p>No. Ad spend is paid directly to Meta / Google / TikTok. Our management fee is fixed and written before the campaign starts.</p></details>
        <details class="w-acc"><summary>What does the management fee include?</summary><p>Strategy, creative ops, tracking QA, launch, optimisation and reporting. Fixed per market and creative stage, quoted before work starts.</p></details>
        <details class="w-acc"><summary>Do you require Pixel + Conversions API?</summary><p>Yes &mdash; mandatory. Pixel, Conversions API, GTM and WhatsApp lead capture are part of the managed stack before any spend.</p></details>
        <details class="w-acc"><summary>Which markets do you manage?</summary><p>Pakistan, Saudi Arabia and UAE &mdash; with localised creative, compliance and reporting.</p></details>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <span class="eyebrow">Ready</span>
      <h2>Put the ad budget where the work is.</h2>
      <p class="muted" style="max-width:60ch;margin:0 auto 18px">Tell us your market, offer and current tracking state. We reply with the fixed management fee and the ad-spend vs management comparison.</p>
      <a class="btn btn-wa btn-lg" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20ke%20liye%20Meta%20Google%20TikTok%20ads%20management%20chahiye." target="_blank" rel="noopener">&#128203; WhatsApp: Meta &middot; Google &middot; TikTok Ads</a>
    </div>
  </section>
</div>
'''

M3 = '''
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">&#8250;</span><a href="/services.html">Services</a><span aria-hidden="true">&#8250;</span><span>Custom ERP &amp; ZATCA</span></nav></div>
<div class="wrap page-head">
  <span class="eyebrow">ERP · ZATCA e-invoicing · SaaS alternative</span>
  <h1>Your own ERP, <span class="grad-txt">not a USD-per-user SaaS.</span></h1>
  <p class="muted" style="max-width:70ch">Pakistani and KSA SMEs looking for an alternative to opaque USD-per-user SaaS ERPs and agency quotes. We build the ERP on your own stack, with live sandbox demos, ZATCA e-invoicing compliance and full source-code handover.</p>
  <p style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-wa btn-lg" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Mera%20ERP%20build%20chahiye." target="_blank" rel="noopener">&#128640; Start ERP Build</a> <a class="btn btn-ghost btn-lg" href="tel:+923246627054">&#128222; +92 324 6627054</a></p>
</div>

<div class="wrap">
  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Live sandbox demos</span><h2>See the ERP before you buy</h2><p class="muted">Two live builds on this platform you can open right now &mdash; the same system in English and in full Urdu right-to-left.</p></div>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>Fuel Station ERP &mdash; English</h3><p class="muted">Daily fuel-meter entry against each pump, cash and bank ledger, expenses, per-litre profit and weekly charts on one screen. PIN-board access: owner 1111, manager 2222, operator 3333.</p><p style="margin:0"><a class="btn btn-ghost" href="/demo20/index.html">Open live demo &rarr;</a></p></div>
        <div class="w-card glass"><h3>Fuel Station ERP &mdash; Urdu (RTL)</h3><p class="muted">The identical system rebuilt right-to-left in Urdu &mdash; same dashboards, charts and reports. Proof that the admin panel speaks your language, not ours.</p><p style="margin:0"><a class="btn btn-ghost" href="/demo21/index.html">Open Urdu demo &rarr;</a></p></div>
      </div>
      <p class="hint">More demos: travel booking, surgical exports, real-estate builder, group builds &mdash; see /demos.html.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">ZATCA compliance</span><h2>E-invoicing built in, not bolted on</h2>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>ZATCA Phase 2 e-invoicing</h3><p class="muted">QR-code invoicing, FBR/SEC reporting flows and validation for Saudi Arabia and UAE markets.</p></div>
        <div class="w-card glass"><h3>GST / VAT slabs</h3><p class="muted">Per-item tax heads, buyer type slabs, treasury reconciliation.</p></div>
        <div class="w-card glass"><h3>Audit-ready ledgers</h3><p class="muted">Voucher-level accounts, closing reports, approval workflows.</p></div>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">Pricing</span><h2>Fixed prices. No per-user SaaS rent.</h2>
      <div class="w-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        <div class="w-card glass"><h3>Full ERP &mdash; PKR 150,000</h3><p class="muted">Multi-module ERP: accounts, purchases, inventory, HR, production, management reporting in one system.</p></div>
        <div class="w-card glass"><h3>ERP module &mdash; PKR 20,000</h3><p class="muted">One module live at a time, source-code ownership included.</p></div>
        <div class="w-card glass"><h3>Custom portal / SaaS module</h3><p class="muted">Quoted from scope &mdash; fixed, written before build, source-code handover.</p></div>
      </div>
      <p class="hint">100% source-code ownership &middot; zero per-user monthly fees &middot; hosted or self-hosted option.</p>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap">
      <div class="w-head"><span class="eyebrow">FAQ</span><h2>ERP &amp; ZATCA questions</h2></div>
      <div class="w-list">
        <details class="w-acc"><summary>Why build your own ERP instead of a USD-per-user SaaS?</summary><p>Ownership, data sovereignty, ZATCA compliance, no per-seat monthly rent, and the ability to encode your own workflows.</p></details>
        <details class="w-acc"><summary>What does the full ERP cost?</summary><p>Fixed PKR 150,000 for the full multi-module ERP; PKR 20,000 per module for module-level builds. Source-code handover included.</p></details>
        <details class="w-acc"><summary>Is ZATCA e-invoicing included?</summary><p>Yes &mdash; ZATCA Phase 2 e-invoicing, QR codes and tax slabs are part of the build scope.</p></details>
      </div>
    </div>
  </section>

  <section class="w-sec tight">
    <div class="w-wrap" style="text-align:center">
      <span class="eyebrow">Start</span>
      <h2>Bring the workflow. We ship the system.</h2>
      <p class="muted" style="max-width:60ch;margin:0 auto 18px">Send the process map, the modules you need and the compliance markets. We reply with a fixed quote and a sandbox plan.</p>
      <a class="btn btn-wa btn-lg" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Mera%20ERP%20ZATCA%20build%20chahiye." target="_blank" rel="noopener">&#128640; WhatsApp: Custom ERP &amp; ZATCA</a>
    </div>
  </section>
</div>
'''

def resolve(body, h1, h1ur, lede):
    return body.replace("__H1__", h1).replace("__H1UR__", h1ur).replace("__LEDE__", lede)

B1 = resolve(M1, H1, H1UR, LEDE)
B2 = resolve(M2, 'Ads managed. <span class="grad-txt">Ad spend paid directly.</span>', 'ایڈز مینجڈ۔ <span class="grad-txt">ایڈ اسپین براہِ راست۔</span>', "We run Meta, Google and TikTok ads for Pakistan, Saudi Arabia and the UAE — with mandatory Pixel, Conversions API, GTM and WhatsApp lead tracking. Your ad spend goes straight to Meta or Google; our management fee is fixed and written before we start.")
B3 = resolve(M3, 'Your own ERP, <span class="grad-txt">not a USD-per-user SaaS.</span>', 'آپ کا اپنا ERP — <span class="grad-txt">کوئی USD پیر صارف سافٹ ویئر نہیں۔</span>', "Pakistani and KSA SMEs looking for an alternative to opaque USD-per-user SaaS ERPs and agency quotes. We build the ERP on your own stack, with live sandbox demos, ZATCA e-invoicing compliance and full source-code handover.")

page1 = assemble(
    "Hacked Website, WordPress &amp; PHP Recovery — Fixed PKR 7,000 | Wafa Smart Tech",
    "Hacked website, WordPress or Laravel/PHP? Fixed recovery: website & PHP PKR 7,000, WhatsApp PKR 5,000. 24-48h SLA, Google Search Console + Safe Browsing cleanup, 30-day free re-clean guarantee.",
    "https://wafasmart.tech/hacked-website-recovery.html",
    "hacked-website-recovery.html",
    H1, H1UR, LEDE,
    [WA, FAQS, BC],
    B1,
)
page2 = assemble(
    "Meta, Google & TikTok Ads Management — Ad Spend Paid Directly | Wafa Smart Tech",
    "Meta, Google and TikTok ads management with mandatory Pixel, Conversions API, GTM and WhatsApp lead tracking. Ad spend paid directly to Meta/Google; fixed management fee.",
    "https://wafasmart.tech/paid-ads-management.html",
    "paid-ads-management.html",
    'Ads managed. <span class="grad-txt">Ad spend paid directly.</span>',
    'ایڈز مینجڈ۔ <span class="grad-txt">ایڈ اسپین براہِ راست۔</span>',
    "We run Meta, Google and TikTok ads for Pakistan, Saudi Arabia and the UAE — with mandatory Pixel, Conversions API, GTM and WhatsApp lead tracking. Your ad spend goes straight to Meta or Google; our management fee is fixed and written before we start.",
    [ADS, ADSF, {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://wafasmart.tech/index.html"}, {"@type": "ListItem", "position": 2, "name": "Services", "item": "https://wafasmart.tech/services.html"}, {"@type": "ListItem", "position": 3, "name": "Paid Ads Management", "item": "https://wafasmart.tech/paid-ads-management.html"}]}],
    B2,
)
page3 = assemble(
    "Custom ERP & ZATCA E-Invoicing — Own-System Alternative to SaaS ERPs | Wafa Smart Tech",
    "Custom ERP for Pakistani and KSA SMEs — own system, live sandbox demos, ZATCA e-invoicing, source-code handover. Fixed PKR 150,000 full ERP.",
    "https://wafasmart.tech/custom-erp-zatca.html",
    "custom-erp-zatca.html",
    'Your own ERP, <span class="grad-txt">not a USD-per-user SaaS.</span>',
    'آپ کا اپنا ERP — <span class="grad-txt">کوئی USD پیر صارف سافٹ ویئر نہیں۔</span>',
    "Pakistani and KSA SMEs looking for an alternative to opaque USD-per-user SaaS ERPs and agency quotes. We build the ERP on your own stack, with live sandbox demos, ZATCA e-invoicing compliance and full source-code handover.",
    [ERPP, ERPF, {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": "https://wafasmart.tech/index.html"}, {"@type": "ListItem", "position": 2, "name": "Services", "item": "https://wafasmart.tech/services.html"}, {"@type": "ListItem", "position": 3, "name": "Custom ERP & ZATCA", "item": "https://wafasmart.tech/custom-erp-zatca.html"}]}],
    B3,
)

write("/home/ubuntu/wafa-smart-tech/dist/hacked-website-recovery.html", page1)
write("/home/ubuntu/wafa-smart-tech/dist/paid-ads-management.html", page2)
write("/home/ubuntu/wafa-smart-tech/dist/custom-erp-zatca.html", page3)

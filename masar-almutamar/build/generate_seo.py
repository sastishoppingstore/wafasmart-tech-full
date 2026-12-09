#!/usr/bin/env python3
"""Generate the 40 SEO content pages (services, routes, cities, guides, company).

Run from project root:  python3 build/generate_seo.py
Each page is static (SEO-friendly), bilingual EN/AR, with JSON-LD, FAQ schema,
breadcrumbs and internal links. Content lives in seo_pages_part1.py / part2.py.
"""
import json
import os
import html
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PUBLIC = os.path.join(ROOT, "public")

from seo_pages_part1 import SERVICES, ROUTES, CITIES
from seo_pages_part2 import ROUTES2, GUIDES, COMPANY_PAGES
from saudi_cities import AREA_SERVED

with open(os.path.join(PUBLIC, "vehicles.json"), encoding="utf-8") as f:
    DATA = json.load(f)

COMPANY = DATA["company"]
WA = re.sub(r"\D", "", str(COMPANY.get("whatsapp", "966543221471")))
PHONE = COMPANY.get("phoneDisplay", "+966 54 322 1471")
EMAIL = COMPANY.get("email", "masaralmutamar@gmail.com")
BASE_URL = "https://masarumrahtaxi.com"

AR_INQUIRY = "السلام عليكم، أرغب في حجز نقل عمرة مع شركه مسار المعتمر للنقل البري .هل يمكنكم إرسال عرض السعر؟"
EN_INQUIRY = "Assalamu Alaikum, I would like to book Umrah transportation with Masar Almutamar Land Transport Company. Could you please send me a price quote?"
OG_IMAGE = "assets/img/hero/og.jpg"

ALL_PAGES = []
for _list in (SERVICES, ROUTES, ROUTES2, CITIES, GUIDES, COMPANY_PAGES):
    for _p in _list:
        _p["path"] = "%s/%s.html" % (_p["dir"], _p["slug"])
        ALL_PAGES.append(_p)

BY_SLUG = {p["slug"]: p for p in ALL_PAGES}
CAR_BY_SLUG = {v["slug"]: v for v in DATA["vehicles"]}


def e(text):
    return html.escape(str(text or ""), quote=True)


def wa(msg):
    from urllib.parse import quote
    return "https://wa.me/%s?text=%s" % (WA, quote(msg))


def related_links(page, n=6):
    """Pick related internal links: prefer declared related, fill with siblings."""
    chosen = []
    seen = {page["slug"]}
    for s in page.get("related", []):
        if s in BY_SLUG and s not in seen:
            chosen.append(BY_SLUG[s])
            seen.add(s)
    for other in ALL_PAGES:
        if len(chosen) >= n:
            break
        if other["slug"] not in seen and other["dir"] == page["dir"]:
            chosen.append(other)
            seen.add(other["slug"])
    return chosen[:n]


PAGE = """<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0a1f19">
<title>@@TITLE@@</title>
<meta name="description" content="@@DESC@@">
<link rel="canonical" href="@@BASE@@/@@PATH@@">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Masar Almutamar Land Transport Company">
<meta property="og:title" content="@@TITLE@@">
<meta property="og:description" content="@@DESC@@">
<meta property="og:url" content="@@BASE@@/@@PATH@@">
<meta property="og:image" content="@@BASE@@/@@OG@@">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="@@TITLE@@">
<meta name="twitter:description" content="@@DESC@@">
<link rel="icon" href="../assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Manrope:wght@400;500;600;700;800&family=Marcellus&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/site.css?v=20261202d">
<style>.seo-hero{position:relative;padding:74px 0 46px;background:linear-gradient(160deg,#081712 0%,#0b2c22 55%,#0e3b2c 100%);color:#fff;overflow:hidden}
.seo-hero::after{content:"";position:absolute;inset:0;background:radial-gradient(700px 300px at 85% 0%,rgba(196,154,58,.16),transparent 60%);pointer-events:none}
.seo-hero .eyebrow{color:var(--gold-2)}
.seo-hero h1{color:#fff;font-size:clamp(30px,4.2vw,50px);margin:14px 0 12px;max-width:820px}
.seo-hero .lead{color:#cfe0d7;max-width:760px;font-size:clamp(15px,1.3vw,17.5px);line-height:1.75}
.seo-hero .seo-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:26px}
.seo-hero .btn.ghost{border-color:rgba(255,255,255,.35);color:#fff}
.seo-body{padding:56px 0 8px}
.seo-block{background:var(--paper);border:1px solid var(--line-2);border-radius:var(--r);box-shadow:var(--shadow-sm);padding:clamp(20px,3vw,34px);margin-bottom:22px}
.seo-block h2{font-size:clamp(20px,2.4vw,26px);margin:0 0 12px}
.seo-block p{margin:0;font-size:14.5px;color:var(--ink-2);line-height:1.8}
.seo-faq{padding:40px 0 10px}
.seo-faq .section-head{margin-bottom:34px}
.seo-related{padding:26px 0 30px}
.seo-related h2{font-size:clamp(20px,2.4vw,26px);margin:0 0 18px}
.rel-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.rel-card{display:block;background:var(--paper);border:1px solid var(--line-2);border-radius:var(--r-sm);padding:16px 18px;text-decoration:none;color:var(--ink);transition:transform .2s var(--ease),box-shadow .2s var(--ease)}
.rel-card:hover{transform:translateY(-2px);box-shadow:var(--shadow-sm)}
.rel-card small{display:block;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.rel-card b{font-size:14px;line-height:1.45;font-weight:600;display:block}
.rel-card span{display:block;margin-top:8px;font-size:12.5px;color:var(--em-2);font-weight:600}
.seo-cta{padding:30px 0 60px}
</style>
<script type="application/ld+json">
@@JSONLD@@
</script>
<script>try{var l=localStorage.getItem('masar:lang');if(l==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl';}}catch(e){}</script>
</head>
<body data-page="seo" data-base="../" data-title-en="@@TITLE@@" data-title-ar="@@TITLE_AR@@" data-desc-en="@@DESC@@" data-desc-ar="@@DESC_AR@@">
<a class="skip" href="#main" data-en="Skip to content" data-ar="تخطَّ إلى المحتوى">Skip to content</a>
<div id="siteHeader"></div>

<main id="main">
  <nav class="wrap crumbs" data-aria-en="Breadcrumb" data-aria-ar="مسار التنقل" aria-label="Breadcrumb">
    <a href="../index.html" data-en="Home" data-ar="الرئيسية">Home</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
    <a href="../index.html#@@HOME_ANCHOR@@" data-en="@@CRUMB_LABEL_EN@@" data-ar="@@CRUMB_LABEL_AR@@">@@CRUMB_LABEL_EN@@</a>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
    <span data-en="@@H1_EN@@" data-ar="@@H1_AR@@">@@H1_EN@@</span>
  </nav>

  <section class="seo-hero">
    <div class="wrap">
      <span class="eyebrow" data-en="@@EYEBROW_EN@@" data-ar="@@EYEBROW_AR@@">@@EYEBROW_EN@@</span>
      <h1 data-en="@@H1_EN@@" data-ar="@@H1_AR@@">@@H1_EN@@</h1>
      <p class="lead" data-en="@@INTRO_EN@@" data-ar="@@INTRO_AR@@">@@INTRO_EN@@</p>
      <div class="seo-cta">
        <a class="btn wa" data-wa="seo" href="@@WA_LINK@@" target="_blank" rel="noopener" data-msg-en="@@WA_MSG_EN@@" data-msg-ar="@@WA_MSG_AR@@">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Z"/></svg>
          <span><span data-en="WhatsApp:" data-ar="واتساب:">WhatsApp:</span> <span dir="ltr" class="phone-num">@@PHONE@@</span></span>
        </a>
        <a class="btn ghost" href="../index.html#fleet" data-en="See the fleet" data-ar="شاهد الأسطول">See the fleet</a>
      </div>
    </div>
  </section>

  <div class="wrap seo-body">
@@BLOCKS@@
  </div>

  <section class="wrap seo-faq">
    <div class="section-head">
      <span class="eyebrow center" data-en="FAQ" data-ar="الأسئلة الشائعة">FAQ</span>
      <h2 data-en="@@FAQ_TITLE_EN@@" data-ar="@@FAQ_TITLE_AR@@">@@FAQ_TITLE_EN@@</h2>
    </div>
    <div class="faq-wrap">
@@FAQS@@
    </div>
  </section>

  <section class="wrap seo-related">
    <h2 data-en="Explore more" data-ar="استكشف المزيد">Explore more</h2>
    <div class="rel-grid">
@@RELATED@@
    </div>
  </section>

  <section class="seo-cta">
    <div class="wrap">
      <div class="cta-band reveal">
        <div>
          <h2 data-en="Ready when you are." data-ar="جاهزون عندما تكون جاهزاً.">Ready when you are.</h2>
          <p data-en="Message us on WhatsApp with your dates and route — we reply with the vehicle and the discounted price." data-ar="راسلونا على واتساب بالتواريخ والمسار — نرد بالمركبة والسعر المخفض.">Message us on WhatsApp with your dates and route — we reply with the vehicle and the discounted price.</p>
        </div>
        <div class="cta-actions">
          <a class="btn wa" data-wa="seo" href="@@WA_LINK@@" target="_blank" rel="noopener" data-msg-en="@@WA_MSG_EN@@" data-msg-ar="@@WA_MSG_AR@@" data-en="Book on WhatsApp" data-ar="احجز على واتساب">Book on WhatsApp</a>
          <a class="btn ghost" href="tel:+@@WA_DIG@@"><span data-en="Call" data-ar="اتصل">Call</span> <span dir="ltr" class="phone-num">@@PHONE@@</span></a>
        </div>
      </div>
    </div>
  </section>
</main>

<div id="siteFooter"></div>
<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>
<script src="../assets/js/site.js?v=20261202c" defer></script>
</body>
</html>
"""

CRUMB = {
    "services": ("Services", "الخدمات", "services"),
    "routes": ("Routes", "المسارات", "routes"),
    "cities": ("Cities", "المدن", "ziyarat"),
    "guides": ("Guides", "الأدلة", "faq"),
    "company": ("About", "عن الشركة", "contact"),
}


def jsonld_for(page):
    base_obj = {
        "@context": "https://schema.org",
        "@type": page.get("jsonld", "Article"),
        "name": page["title"].rsplit("|", 1)[0].strip(),
        "description": page["desc"],
        "url": "%s/%s" % (BASE_URL, page["path"]),
        "image": "%s/%s" % (BASE_URL, OG_IMAGE),
    }
    if page.get("jsonld") == "Service":
        base_obj["provider"] = {"@type": "Organization", "name": COMPANY["name"], "telephone": "+%s" % WA, "email": EMAIL}
        base_obj["areaServed"] = AREA_SERVED
        base_obj["serviceType"] = page["h1_en"]
        base_obj["availableChannel"] = {"@type": "ServiceChannel", "servicePhone": {"@type": "ContactPoint", "telephone": "+%s" % WA, "contactType": "customer service"}}
    elif page.get("jsonld") == "TouristTrip":
        base_obj["operator"] = {"@type": "LocalBusiness", "name": COMPANY["name"], "telephone": "+%s" % WA}
        base_obj["touristType"] = "Umrah transport"
    elif page.get("jsonld") == "Organization":
        base_obj["@type"] = "AboutPage"
        base_obj["about"] = {"@type": "Organization", "name": COMPANY["name"], "telephone": "+%s" % WA, "email": EMAIL}
    else:
        base_obj["author"] = {"@type": "Organization", "name": COMPANY["name"]}
        base_obj["publisher"] = {"@type": "Organization", "name": COMPANY["name"], "logo": {"@type": "ImageObject", "url": "%s/assets/img/logo.png" % BASE_URL}}
    if page.get("faqs"):
        base_obj["mainEntity"] = {
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": q[0], "acceptedAnswer": {"@type": "Answer", "text": q[2]}}
                for q in page["faqs"]
            ],
        }
    breadcrumb = {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE_URL + "/"},
            {"@type": "ListItem", "position": 2, "name": CRUMB[page["dir"]][0], "item": BASE_URL + "/index.html#" + CRUMB[page["dir"]][2]},
            {"@type": "ListItem", "position": 3, "name": page["h1_en"]},
        ],
    }
    return json.dumps([base_obj, breadcrumb], ensure_ascii=False)


def main():
    for page in ALL_PAGES:
        blocks = []
        for (t_en, t_ar, b_en, b_ar) in page["sections"]:
            blocks.append(
                '    <section class="seo-block reveal">\n'
                '      <h2 data-en="%s" data-ar="%s">%s</h2>\n'
                '      <p data-en="%s" data-ar="%s">%s</p>\n'
                '    </section>' % (e(t_en), e(t_ar), e(t_en), e(b_en), e(b_ar), e(b_en))
            )
        faqs = []
        for (q_en, q_ar, a_en, a_ar) in page["faqs"]:
            faqs.append(
                '      <details class="faq reveal"><summary><span data-en="%s" data-ar="%s">%s</span><span class="plus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></summary>'
                '<p data-en="%s" data-ar="%s">%s</p></details>' % (e(q_en), e(q_ar), e(q_en), e(a_en), e(a_ar), e(a_en))
            )
        rel_html = []
        for rp in related_links(page):
            rel_html.append(
                '      <a class="rel-card" href="../%s"><small>%s</small><b>%s</b><span data-en="Read more" data-ar="اقرأ المزيد">Read more</span></a>'
                % (e(rp["path"]), e(CRUMB[rp["dir"]][0]), e(rp["title"].rsplit("|", 1)[0].strip()))
            )
        crumb_en, crumb_ar, home_anchor = CRUMB[page["dir"]]
        faq_title_en = page.get("faq_title_en") or ("Questions about " + page["h1_en"].lower())
        faq_title_ar = page.get("faq_title_ar") or "أسئلة حول " + page["h1_ar"]
        desc_ar = re.sub(r"\s+", " ", page["intro_ar"]).strip()
        if len(desc_ar) > 155:
            cut = desc_ar[:155]
            space = cut.rfind(" ")
            desc_ar = (cut[:space] if space > 90 else cut).rstrip("،,. ") + "…"
        html_out = PAGE
        repl = {
            'TITLE': e(page["title"]),
            'TITLE_AR': e(page["h1_ar"] + " | شركه مسار المعتمر للنقل البري"),
            'DESC': e(page["desc"]),
            'DESC_AR': e(desc_ar),
            'BASE': BASE_URL,
            'PATH': e(page["path"]),
            'OG': OG_IMAGE,
            'JSONLD': jsonld_for(page),
            'H1_EN': e(page["h1_en"]),
            'H1_AR': e(page["h1_ar"]),
            'EYEBROW_EN': e(crumb_en),
            'EYEBROW_AR': e(crumb_ar),
            'INTRO_EN': e(page["intro_en"]),
            'INTRO_AR': e(page["intro_ar"]),
            'WA_LINK': e(wa(EN_INQUIRY + "\nService: " + page["h1_en"])),
            'WA_MSG_EN': e(EN_INQUIRY + "\nService: " + page["h1_en"]),
            'WA_MSG_AR': e(AR_INQUIRY + "\nالخدمة: " + page["h1_ar"]),
            'PHONE': e(PHONE),
            'WA_DIG': WA,
            'CRUMB_LABEL_EN': e(crumb_en),
            'CRUMB_LABEL_AR': e(crumb_ar),
            'HOME_ANCHOR': home_anchor,
            'BLOCKS': "\n".join(blocks),
            'FAQ_TITLE_EN': e(faq_title_en),
            'FAQ_TITLE_AR': e(faq_title_ar),
            'FAQS': "\n".join(faqs),
            'RELATED': "\n".join(rel_html),
        }
        for k, v in repl.items():
            html_out = html_out.replace('@@' + k + '@@', v)
        out = os.path.join(PUBLIC, page["dir"])
        os.makedirs(out, exist_ok=True)
        with open(os.path.join(out, page["slug"] + ".html"), "w", encoding="utf-8") as f:
            f.write(html_out)
        print("wrote %s" % page["path"])

    # ---- regenerate sitemap with ALL pages ----
    urls = [BASE_URL + "/"]
    urls += [BASE_URL + "/cars/%s.html" % v["slug"] for v in DATA["vehicles"]]
    urls += [BASE_URL + "/" + p["path"] for p in ALL_PAGES]
    # credits.html is intentionally noindex,follow — do not submit it in the sitemap.
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sitemap.append('  <url><loc>%s</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>' % u)
    sitemap.append("</urlset>")
    with open(os.path.join(PUBLIC, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(sitemap) + "\n")
    print("sitemap: %d urls" % len(urls))

    with open(os.path.join(PUBLIC, "robots.txt"), "w", encoding="utf-8") as f:
        f.write("User-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: https://masarumrahtaxi.com/sitemap.xml\n")
    print("done: %d pages" % len(ALL_PAGES))


if __name__ == "__main__":
    main()

# -*- coding: utf-8 -*-
"""Generate 4 hub pages (locations/industries/ar/courses) from the plan JSON."""
import json, os, re, sys
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DIST = os.path.join(ROOT, "dist")
sys.path.insert(0, HERE)
os.chdir(HERE)
from render_core import esc, WA, WA_ICO, PHONE_DISPLAY

doc = json.load(open(os.path.join(HERE, "..", "seo-master-plan.json"), encoding="utf-8"))
pages = {p["id"]: p for p in doc["pages"]}


def head_block(title, desc, url, hreflangs, is_ar=False):
    alts = "".join(f'<link rel="alternate" hreflang="{h[0]}" href="{h[1]}">' for h in hreflangs)
    lang = "ar" if is_ar else "en"
    font_ar = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" '
               'href="https://fonts.gstatic.com" crossorigin><link '
               'href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" '
               'rel="stylesheet">') if is_ar else ""
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
{alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Wafa Smart Tech">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://wafasmart.tech/assets/img/og-cover.jpg">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/sora-latin-var.woff2" as="font" type="font/woff2" crossorigin>
{font_ar}
<link rel="preload" href="/assets/css/styles.css" as="style"><link rel="stylesheet" href="/assets/css/styles.css">
<link rel="stylesheet" href="/assets/css/3d.css">
"""


def item_cards(plist, is_ar=False):
    cards = []
    for p in plist:
        url = p["url"]
        label = p["primary_keyword"]
        cards.append(f'<a class="card3d rv3d" style="display:block;padding:16px 18px;text-decoration:none;color:inherit" data-tilt="3" href="{url}">'
                     f'<h3 style="margin:0 0 6px;font-size:1rem">{esc(label)}</h3>'
                     f'<p class="w3d-muted" style="margin:0;font-size:.84rem">{esc(p["meta_description"][:150])}</p></a>')
    return "".join(cards)


def footer():
    return """<footer><div class="wrap">
<div class="foot-grid">
  <div><a class="logo" href="/index.html"><img src="/assets/img/logo-mark.webp" alt="Wafa Smart Tech" width="38" height="38"><span>WAFA<i class="dot">.</i>SMART<span class="grad-txt">TECH</span></span></a>
  <p class="muted panel3d" style="margin-top:14px;max-width:34ch">Wafa Smart Tech, Lahore — AWS &amp; Google certified team, Engr. Jamshaid Rana. Fixed rates: any website PKR 14,000 with free shared hosting year one, website + management and ERP-POS modules PKR 20,000, AI agents PKR 25,000. 3 free demo designs before build. 100% source-code handover.</p>
  <div class="pill-row"><span class="pill pill-free">Domain FREE on sites</span><span class="pill pill-demo">3 Demo Designs</span><span class="pill pill-free">Zero Advance</span></div></div>
  <div><h4>Explore</h4><ul><li><a href="/locations/index.html">Pakistan Cities</a></li><li><a href="/industries/index.html">Industry Builds</a></li><li><a href="/ar/index.html">Saudi Arabia &amp; UAE</a></li><li><a href="/courses/index.html">Courses &amp; Guides</a></li><li><a href="/website-development-under-14000.html">Website under PKR 14,000</a></li></ul></div>
  <div><h4>Services</h4><ul><li><a href="/website-design.html">Business Website</a></li><li><a href="/ai-agents.html">AI Agents &amp; Automation</a></li><li><a href="/pricing.html">Pricing</a></li><li><a href="/services-directory.html">All Services</a></li></ul></div>
  <div><h4>Contact</h4><ul><li><a href="https://wa.me/923246627054" target="_blank" rel="noopener">WhatsApp +92 324 6627054</a></li><li><a href="mailto:devcommunitypk@gmail.com">devcommunitypk@gmail.com</a></li><li><a href="/contact.html">Contact page</a></li></ul></div>
</div>
<div class="foot-bottom"><p>&copy; Wafa Smart Tech · wafasmart.tech — All rights reserved. Built in Lahore · fixed rates from PKR 14,000, domain free, yours forever.</p></div>
</div></footer>"""


def wa_float(ar_text=False):
    tip = "دردش على واتساب — رد فوري" if ar_text else "Chat on WhatsApp — instant reply"
    return (f'<div class="wa-float"><div class="wa-tip">{tip}</div>'
            f'<a class="wa-btn" aria-label="WhatsApp us" target="_blank" rel="noopener" '
            f'href="https://wa.me/{WA}?text={quote("Assalam o Alaikum! I saw wafasmart.tech and need a quote.")}">{WA_ICO.format(w=30)}</a></div>')


def hub_body(kicker, h1, lead, is_ar, card_groups):
    """card_groups: list of (group_title, [pages])"""
    dir_attr = "rtl" if is_ar else "ltr"
    out = [f'<body dir="{dir_attr}">',
           '<div class="bg-fx" aria-hidden="true"></div><div class="bg-grid" aria-hidden="true"></div>',
           '<div class="orb orb-1" aria-hidden="true"></div><div class="orb orb-2" aria-hidden="true"></div>',
           '<div class="progress" aria-hidden="true"></div>']
    out.append(HEADER_NAV)
    out.append(f'<main id="main" class="w3d-main"><div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb">'
               f'<a href="/index.html">{"الرئيسية" if is_ar else "Home"}</a><span aria-hidden="true">›</span>'
               f'<span>{esc(h1.split("|")[0].strip()[:40])}</span></nav></div>')
    out.append(f"""<section class="w3d-hero">
<div class="w3d-floor" aria-hidden="true"></div>
<div class="w3d-wrap w3d-hero-grid">
<div class="w3d-hero-copy">
<span class="w3d-kicker">{esc(kicker)}</span>
<h1>{esc(h1)}</h1>
<p class="w3d-hero-sub">{esc(lead)}</p>
</div>
</div>
</section>""")
    for title, plist in card_groups:
        out.append(f"""<section class="w3d-section w3d-section--tight">
<div class="w3d-wrap">
<div class="w3d-head"><span class="w3d-kicker">{esc(title)}</span></div>
<div class="card3d-grid">{item_cards(plist, is_ar)}</div>
</div>
</section>""")
    out.append("</main>")
    out.append(footer())
    out.append(wa_float(is_ar))
    out.append('<script src="/assets/js/main.js" defer></script><script src="/assets/js/3d.js" defer></script><script src="/assets/js/i18n.js" defer></script></body></html>')
    return "\n".join(out)


HEADER_NAV = """<header class="hdr"><nav class="nav" aria-label="Main">
<a class="logo" href="/index.html" aria-label="Wafa Smart Tech home"><img src="/assets/img/logo-mark.webp" alt="Wafa Smart Tech logo" width="42" height="42" fetchpriority="high"><span>WAFA<i class="dot">.</i><span class="grad-txt logo-more">SMART</span><span class="logo-more">TECH</span></span></a>
<ul class="nav-links" id="nav-links"><li><a href="/index.html">Home</a></li><li><a href="/services.html" class="active" aria-current="page">Services</a></li><li><a href="/pricing.html">Pricing</a></li><li><a href="/portfolio.html">Portfolio</a></li><li><a href="/about.html">About</a></li><li><a href="/contact.html">Contact</a></li></ul>
<div class="nav-cta">
<a class="btn btn-sm btn-wa" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20I%20saw%20wafasmart.tech%20and%20need%20a%20quote." target="_blank" rel="noopener">{WA_ICO.format(w=16)} WhatsApp</a>
<button class="burger" type="button" aria-label="Menu" aria-expanded="false"><span></span></button></div></nav></header>""".replace("{WA_ICO.format(w=16)}", WA_ICO.format(w=16))


def by_silo(s):
    return [p for p in doc["pages"] if p["silo"] == s]


def write_hub(path, title, desc, url, h1, kicker, lead, is_ar, groups, bcrumb_name):
    h = head_block(title, desc, url, [("en", url) if not is_ar else ("ar", url), ("x-default", url)], is_ar)
    # breadcrumb ld
    bld = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList",
                      "itemListElement": [
                          {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://wafasmart.tech/"},
                          {"@type": "ListItem", "position": 2, "name": bcrumb_name, "item": url}]},
                     ensure_ascii=False, separators=(",", ":"))
    old = json.dumps({"@context": "https://schema.org", "@type": "Organization", "name": "Wafa Smart Tech",
                      "url": "https://wafasmart.tech",
                      "description": "Wafa Smart Tech, Lahore — fixed-rate website and software development. " + desc[:200]},
                     ensure_ascii=False, separators=(",", ":"))
    h += f'<script type="application/ld+json">{old}</script>\n<script type="application/ld+json">{bld}</script>\n'
    h += f'<script>window.WST_CFG={{wa:"{WA}",brand:"Wafa Smart Tech",price:14000,url:"{url}"}};</script>\n</head>\n'
    html = h + hub_body(kicker, h1, lead, is_ar, groups)
    op = os.path.join(DIST, path)
    os.makedirs(os.path.dirname(op), exist_ok=True)
    open(op, "w", encoding="utf-8").write(html)
    return op


def main():
    s1 = by_silo(1)
    s2 = by_silo(2)
    s3 = by_silo(3)
    s4 = by_silo(4)
    # group silo1 by theme
    g1 = [("Website development", [p for p in s1 if p["theme"] == "web"]),
          ("ERP / accounting", [p for p in s1 if p["theme"] == "erp"]),
          ("POS systems", [p for p in s1 if p["theme"] == "pos"]),
          ("AI agents & automation", [p for p in s1 if p["theme"] == "ai"])]
    # silo2 groups: split by tiers loosely — just two groups
    half = len(s2) // 2
    g2 = [("Business systems — part 1", s2[:half]), ("Business systems — part 2", s2[half:])]
    # silo3: KSA vs UAE
    g3 = [("المملكة العربية السعودية — بالريال السعودي", [p for p in s3 if p["locale"] == "ar-SA"]),
          ("الإمارات العربية المتحدة — بالدرهم الإماراتي", [p for p in s3 if p["locale"] == "ar-AE"])]
    # silo4: EN vs AR
    g4 = [("English — courses & build guides", [p for p in s4 if p["dir"] == "ltr"]),
          ("Arabic — integration guides (KSA/UAE)", [p for p in s4 if p["dir"] == "rtl"])]
    D = "https://wafasmart.tech"
    results = [
        write_hub("locations/index.html",
                  "Web, ERP, POS & AI Builds by City | Wafa Smart Tech",
                  "Fixed-rate website, ERP, POS and AI-agent builds for 30 Pakistani cities — one written quote, 3 free demo designs, source code yours. Wafa Smart Tech, Lahore.",
                  D + "/locations/index.html",
                  "Pakistan City Builds — Web, ERP, POS & AI",
                  "Locations · 30 cities · one rate card",
                  "Every city page carries the same rules: a fixed written rate, 3 free demo designs on your own brand before any build, weekly live preview links, and 100% source-code handover. Pick your city to see its rate card, coverage and the compliance notes that apply to it.",
                  False, g1, "Pakistan City Builds"),
        write_hub("industries/index.html",
                  "Industry-Specific Software Builds for Pakistan | Wafa Smart Tech",
                  "Purpose-built software for 25 Pakistani industries — clinics, schools, travel, supermarkets, factories and more. Fixed rates, free demos, source code handover. Wafa Smart Tech.",
                  D + "/industries/index.html",
                  "Industry Builds — 25 Verticals",
                  "Industries · 25 verticals · one method",
                  "Each vertical page is built around that industry's actual workflow — its reports, its compliance and the way it pays — not a generic template. Fixed PKR rates per module, a free demo on data shaped like yours, and the full source code at handover.",
                  False, g2, "Industry Builds"),
        write_hub("ar/index.html",
                  "الخدمات التقنية في السعودية والإمارات — وفا سمارت تك",
                  "تصميم المواقع وبرامج المحاسبة والفوترة الإلكترونية ZATCA/FTA في السعودية والإمارات: أسعار ثابتة بالريال والدرهم، 3 نماذج مجانية، تسليم كامل للكود. وفا سمارت تك.",
                  D + "/ar/index.html",
                  "أسواق الخليج — السعودية والإمارات",
                  "السعودية والإمارات · أسعار بالريال والدرهم · فريق يعمل بالعربية",
                  "فريق يعمل بالعربية يخدم العملاء في الرياض وجدة والدمام ومكة والمدينة والجبيل وتبوك، وفي دبي وأبوظبي والشارقة وعجمان. أسعار ثابتة معلنة بالريال السعودي والدرهم الإماراتي، عرض تجريبي مجاني على بيانات مشابهة لبياناتك، وتسليم كامل لكود المصدر باسمك.",
                  True, g3, "أسواق الخليج"),
        write_hub("courses/index.html",
                  "Courses & Technical Guides — Pakistan, KSA & UAE | Wafa Smart Tech",
                  "Project-based courses (AI agents, WhatsApp, Laravel ERP, Next.js SEO, POS) and integration guides (ZATCA, Mada, PayTabs). Fixed written fees, live online or on-campus in Lahore.",
                  D + "/courses/index.html",
                  "Courses & Technical Guides",
                  "Learning · 20 tracks · deployed work first",
                  "Every track ends with deployed work in your portfolio: a live agent, a working POS, a passing Search Console report. Fees are fixed and written before the first class; classes run live online from anywhere in Pakistan or the Gulf, or on-campus in Lahore.",
                  False, g4, "Courses & Guides"),
    ]
    for r in results:
        print("wrote", os.path.relpath(r, ROOT), f"{os.path.getsize(r)//1024}KB")
    # sanity
    import re as _re
    for r in results:
        s = open(r, encoding="utf-8").read()
        assert s.count("<h1>") == 1, r
        assert "ld+json" in s and "WST_CFG" in s, r
        assert not _re.findall(r"\{[a-z_]+\}", s), r
    print("hub sanity OK (4 pages)")


if __name__ == "__main__":
    main()

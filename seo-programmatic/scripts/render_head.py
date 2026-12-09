# -*- coding: utf-8 -*-
"""Head + body section renderers (design-system clone)."""
from render_core import esc, wa_link, wa_link_ar, WA_ICO, ICONS, ICON_MAP, DOMAIN, WA, PHONE_DISPLAY


def head(p, c, is_ar, hreflangs):
    crumb = page_crumb(p, c)
    font_ar = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" '
               'href="https://fonts.gstatic.com" crossorigin><link '
               'href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" '
               'rel="stylesheet">') if is_ar else ""
    alts = "".join(f'<link rel="alternate" hreflang="{h[0]}" href="{h[1]}">' for h in hreflangs)
    lang = "ar" if is_ar else "en"
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(p['meta_title'])}</title>
<meta name="description" content="{esc(p['meta_description'])}">
<link rel="canonical" href="{p['canonical']}">
{alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Wafa Smart Tech">
<meta property="og:title" content="{esc(p['meta_title'])}">
<meta property="og:description" content="{esc(p['meta_description'])}">
<meta property="og:url" content="{p['canonical']}">
<meta property="og:image" content="{DOMAIN}/assets/img/og-cover.jpg">
<meta property="og:locale" content="{'ar_SA' if is_ar else 'en_PK'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(p['meta_title'])}">
<meta name="twitter:description" content="{esc(p['meta_description'])}">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32"><link rel="icon" href="/assets/img/favicon-16.png" sizes="16x16">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/assets/fonts/manrope-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/sora-latin-var.woff2" as="font" type="font/woff2" crossorigin>
{font_ar}
<link rel="preload" href="/assets/css/styles.css" as="style"><link rel="stylesheet" href="/assets/css/styles.css">
<link rel="stylesheet" href="/assets/css/3d.css">
"""


def page_crumb(p, c):
    from render_schema import page_crumb_names
    names = page_crumb_names(p)
    return names


def hero(p, c, is_ar):
    msg = p["whatsapp_message"]
    wa = wa_link_ar(msg) if is_ar else wa_link(msg)
    trust = trust_items(p, c, is_ar)
    panel = rate_panel(p, c, is_ar)
    return f"""
<header class="hdr"><nav class="nav" aria-label="Main">
<a class="logo" href="/index.html" aria-label="Wafa Smart Tech home"><img src="/assets/img/logo-mark.webp" alt="Wafa Smart Tech logo" width="42" height="42" fetchpriority="high"><span>WAFA<i class="dot">.</i><span class="grad-txt logo-more">SMART</span><span class="logo-more">TECH</span></span></a>
<ul class="nav-links" id="nav-links"><li><a href="/index.html">Home</a></li><li><a href="/services.html" aria-current="page">Services</a></li><li><a href="/pricing.html">Pricing</a></li><li><a href="/portfolio.html">Portfolio</a></li><li><a href="/about.html">About</a></li><li><a href="/contact.html">Contact</a></li></ul>
<div class="nav-cta">
<a class="btn btn-sm btn-wa" href="https://wa.me/{WA}?text={quote_msg('Assalam o Alaikum! I saw wafasmart.tech and need a quote.')}" target="_blank" rel="noopener">{WA_ICO.format(w=16)} WhatsApp</a>
<button class="burger" type="button" aria-label="Menu" aria-expanded="false"><span></span></button></div></nav></header><main id="main" class="w3d-main">
<div class="wrap"><nav class="bcrumbs" aria-label="Breadcrumb">{crumbs_html(p, c)}</nav></div>

<section class="w3d-hero">
<div class="w3d-floor" aria-hidden="true"></div>
<div class="w3d-wrap w3d-hero-grid">
<div class="w3d-hero-copy">
<span class="w3d-kicker">{esc(kicker(p, c))}</span>
<h1>{esc(c['h1'])}</h1>
<p class="w3d-hero-sub">{esc(p['meta_description'])}</p>
<p class="aeo-box" style="max-width:64ch;font-size:.95rem;line-height:1.75;color:var(--w3d-txt,inherit)"><b>{('الجواب المختصر' if is_ar else 'The short answer')}:</b> {esc(c['aeo_answer'])}</p>
<p style="max-width:64ch;font-size:.95rem;line-height:1.8">{esc(c['intro'])}</p>
<div class="btn3d-row">
{wa}
<a class="btn3d btn3d--gold" href="#pricing">{WA_ICO.format(w=18).replace('btn3d--green','')} {('شاهد بطاقة الأسعار' if is_ar else 'See the rate card')}</a>
</div>
<div class="w3d-hero-trust">
{trust}
</div>
</div>
{panel}
</div>
</section>"""


def quote_msg(s):
    from urllib.parse import quote
    return quote(s, safe="")


def crumbs_html(p, c):
    from render_schema import page_crumb_names
    names = page_crumb_names(p)
    parts = ['<a href="/index.html">' + ('الرئيسية' if not p['meta_title'].isascii() else 'Home') + '</a>']
    for i, n in enumerate(names[1:-1]):
        parts.append('<span aria-hidden="true">›</span>')
        parts.append(f'<a href="{hub_href(p)}">{esc(n)}</a>')
    parts.append('<span aria-hidden="true">›</span>')
    parts.append(f'<span>{esc(names[-1])}</span>')
    return "".join(parts)


def hub_href(p):
    s = p["silo"]
    return {1: "/locations/index.html", 2: "/industries/index.html", 3: "/ar/index.html", 4: "/courses/index.html"}[s]


def kicker(p, c):
    is_ar = not p["meta_title"].isascii()
    s = p["silo"]
    if s == 1:
        return f"{p.get('city','')} · {p.get('districts','')}"[:120]
    if s == 2:
        return f"Industry build · {p.get('industry','Pakistan')}"
    if s == 3:
        return f"{p.get('city','')} · {'المملكة' if p['locale']=='ar-SA' else 'الإمارات'}"
    return "الدورات والأدلة التقنية · وفا سمارت تك" if is_ar else "Courses & Guides · Wafa Smart Tech"


def trust_items(p, c, is_ar):
    a = 'ar' if is_ar else 'en'
    items = [
        (c['pricing'][0]['price'] + ('+' if not c['pricing'][0]['price'].isdecimal() else '')),
        ('3 نماذج مجانية' if is_ar else '3 free demos'),
        ('كود المصدر لك' if is_ar else 'Source code yours'),
        ('دعم 30 يوم' if is_ar else '30 days support'),
    ]
    out = []
    for it in items:
        out.append(f'<span>{ICONS["check"]} {esc(it)}</span>')
    return "\n".join(out)


def rate_panel(p, c, is_ar):
    rows = []
    for t in c["pricing"]:
        inc = t["includes"]
        small = esc(inc[0] if isinstance(inc, list) else inc)[:90]
        rows.append(f"""<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)">
<div><b style="display:block;font-size:.95rem">{esc(t['tier'])}</b><small class="w3d-muted" style="font-size:.78rem">{small}</small></div>
<span class="grad-txt" style="font-weight:800;white-space:nowrap">{esc(t['price'])}</span>
</div>""")
    note = c.get("pricing_note", "")
    wa_msg = p["whatsapp_message"]
    return f"""<aside class="panel3d rv3d" data-tilt="4" style="padding:26px;align-self:start">
<span class="w3d-kicker">{('بطاقة الأسعار' if is_ar else 'Rate card at a glance')}</span>
{''.join(rows)}
<p class="w3d-muted" style="margin:14px 0 16px;font-size:.84rem">{esc(note[:220])}</p>
<a class="btn3d btn3d--green btn3d--sm" style="width:100%;justify-content:center" target="_blank" rel="noopener" href="https://wa.me/{WA}?text={quote_msg(wa_msg)}">{WA_ICO.format(w=16)} WhatsApp {esc(PHONE_DISPLAY)}</a>
<p class="w3d-muted" style="margin:10px 0 0;font-size:.78rem;text-align:center">{('رد خلال دقائق · دعم بالعربية' if is_ar else 'reply in minutes')}</p>
</aside>"""

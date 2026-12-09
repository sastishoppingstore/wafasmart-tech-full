# -*- coding: utf-8 -*-
"""Body sections, part 2: process, comparison, local, faq, cta, footer."""
from render_core import esc, wa_link, wa_link_ar, WA_ICO, WA, PHONE_DISPLAY
from render_body1 import sec_head


def process_sec(c, is_ar):
    steps = []
    for i, s in enumerate(c["process"]):
        d = f' rv3d-d{i % 3}' if i else ""
        steps.append(f"""<article class="step3d rv3d{d}" data-tilt="4">
<h3>{esc(s['step'])}</h3>
<p>{esc(s['desc'])}</p>
</article>""")
    h2 = "The method — one preview link, zero black boxes" if not is_ar else "المنهجية — رابط معاينة واحد، لا صناديق سوداء"
    k = "Methodology" if not is_ar else "المنهجية"
    return f'<section class="w3d-section w3d-section--tight" id="method"><div class="w3d-wrap">{sec_head(k, h2, "", is_ar)}<div class="steps3d">{"".join(steps)}</div></div></section>'


def compare_sec(c, is_ar):
    cmp_ = c["comparison"]
    cols = cmp_["columns"]
    head_cells = "".join(f"<th>{esc(x)}</th>" for x in cols)
    rows = []
    for r in cmp_["rows"]:
        cells = f"<td><b>{esc(r['label'])}</b></td>" + "".join(f"<td>{esc(r[k])}</td>" for k in ("wafa", "freelancer", "agency"))
        rows.append(f"<tr>{cells}</tr>")
    h2 = "Wafa Smart Tech vs the alternatives" if not is_ar else "وفا سمارت تك مقابل البدائل"
    k = "Comparison" if not is_ar else "المقارنة"
    return f"""<section class="w3d-section" id="compare"><div class="w3d-wrap">
{sec_head(k, h2, "", is_ar)}
<div class="tbl-wrap"><table class="tbl"><thead><tr>{head_cells}</tr></thead><tbody>{''.join(rows)}</tbody></table></div>
</div></section>"""


def local_sec(c, is_ar):
    lb = c.get("local_block")
    if not lb:
        return ""
    panel_class = "panel3d--blue" if not is_ar else "panel3d--gold"
    return f"""<section class="w3d-section w3d-section--tight" id="local"><div class="w3d-wrap">
{sec_head(("محلي" if is_ar else "Local"), esc(lb['title']), "", is_ar)}
<p style="max-width:80ch;line-height:1.8">{esc(lb['text'])}</p>
<p class="w3d-muted {panel_class}" style="max-width:760px;margin:16px auto 0;text-align:center;font-size:.9rem;line-height:1.7;padding:14px 18px">{esc(lb['note'])}</p>
</div></section>"""


def extra_sections(c, is_ar):
    """assurance / delivery / expansion / need — generic item grids."""
    out = []
    for key in ("assurance", "delivery", "expansion", "need"):
        if key not in c:
            continue
        sec = c[key]
        cards = []
        for i, it in enumerate(sec["items"]):
            cards.append(f"""<div class="panel3d" style="padding:16px 18px;margin-bottom:12px">
<p style="font-weight:700;margin:0 0 6px">{esc(it['title'])}</p>
<p class="w3d-muted" style="margin:0;font-size:.9rem;line-height:1.7">{esc(it['desc'])}</p>
</div>""")
        tid = key
        out.append(f'<section class="w3d-section{" " if key in ("assurance","expansion") else " w3d-section--tight"}" id="{tid}"><div class="w3d-wrap">{sec_head("", esc(sec["title"]), "", is_ar)}<div class="card3d-grid">{"".join(cards)}</div></div></section>')
    return "".join(out)


def faq_sec(c, is_ar):
    items = []
    for f in c["faqs"]:
        items.append(f'<details><summary>{esc(f["q"])}</summary><div class="faq3d-a">{esc(f["a"])}</div></details>')
    h2 = "Questions clients actually ask" if not is_ar else "أسئلة يسألها العملاء فعليًا"
    k = "FAQs"
    return f'<section class="w3d-section w3d-section--tight" id="faq"><div class="w3d-wrap">{sec_head(k, h2, "", is_ar)}<div class="faq3d">{"".join(items)}</div></div></section>'


def cta_sec(p, c, is_ar):
    msg = p["whatsapp_message"]
    h2, sub = c["cta"]
    wa = wa_link_ar(msg) if is_ar else wa_link(msg)
    return f"""<section class="w3d-section" id="cta"><div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">{('الخطوة التالية' if is_ar else 'Next step')}</span>
<h2>{esc(h2)}</h2>
<p>{esc(sub)}</p>
</div>
<div class="btn3d-row" style="justify-content:center">
{wa}
<a class="btn3d btn3d--gold" href="/contact.html">{('استمارة التواصل' if is_ar else 'Contact form')}</a>
</div>
</div></section>"""


def more_sec(p, c, is_ar):
    links = c.get("internal_links", [])
    if not links:
        return ""
    ar_labels = {
        "/web-development-course-pakistan.html": "دورة تطوير المواقع",
        "/services-directory.html": "دليل الخدمات",
        "/contact.html": "صفحة التواصل",
        "/pricing.html": "بطاقة الأسعار",
        "/index.html": "الرئيسية",
    }
    chips = []
    for l in links:
        if is_ar:
            label = ar_labels.get(l["href"]) or l.get("label") or l["href"].split("/")[-1].replace(".html", "")
        else:
            label = l.get("label") or l["href"].split("/")[-1].replace(".html", "")
        chips.append(f'<a class="chip3d" href="{esc(l["href"])}">{esc(label)}</a>')
    h2 = "Keep exploring" if not is_ar else "استمر في الاستكشاف"
    k = "Related" if not is_ar else "مرتبط"
    return f'<section class="w3d-section w3d-section--tight" id="more"><div class="w3d-wrap">{sec_head(k, h2, "", is_ar)}<div class="chip3d-row">{"".join(chips)}</div></div></section>'


FOOTER = """<footer><div class="wrap">
<div class="foot-grid">
  <div><a class="logo" href="/index.html"><img src="/assets/img/logo-mark.webp" alt="Wafa Smart Tech" width="38" height="38"><span>WAFA<i class="dot">.</i>SMART<span class="grad-txt">TECH</span></span></a>
  <p class="muted panel3d" style="margin-top:14px;max-width:34ch">Wafa Smart Tech, Lahore — AWS &amp; Google certified team, Engr. Jamshaid Rana. Fixed rates: any website PKR 14,000 with free shared hosting year one, website + management and ERP-POS modules PKR 20,000, AI agents PKR 25,000. 3 free demo designs before build. 100% source-code handover.</p>
  <div class="pill-row"><span class="pill pill-free">Domain FREE on sites</span><span class="pill pill-demo">3 Demo Designs</span><span class="pill pill-free">Zero Advance</span></div></div>
  <div><h4>Services</h4><ul><li><a href="/website-design.html">Business Website</a></li><li><a href="/ai-agents.html">AI Agents &amp; Automation</a></li><li><a href="/voice-agents.html">Voice AI Agents</a></li><li><a href="/travel-agency.html">Travel &amp; Umrah Portal</a></li><li><a href="/services-directory.html">All Services</a></li></ul></div>
  <div><h4>Explore</h4><ul><li><a href="/locations/index.html">Pakistan Cities</a></li><li><a href="/industries/index.html">Industry Builds</a></li><li><a href="/ar/index.html">Saudi Arabia &amp; UAE</a></li><li><a href="/courses/index.html">Courses &amp; Guides</a></li><li><a href="/website-development-under-14000.html">Website under PKR 14,000</a></li></ul></div>
  <div><h4>Contact</h4><ul><li><a href="https://wa.me/923246627054" target="_blank" rel="noopener">WhatsApp +92 324 6627054</a></li><li><a href="mailto:devcommunitypk@gmail.com">devcommunitypk@gmail.com</a></li><li><a href="/contact.html">Contact page</a></li><li><a href="/about.html">About us</a></li></ul></div>
</div>
<div class="foot-bottom"><p>&copy; Wafa Smart Tech · wafasmart.tech — All rights reserved. Built in Lahore · fixed rates from PKR 14,000, domain free, yours forever.</p></div>
</div></footer>"""

WA_FLOAT = f"""<div class="wa-float"><div class="wa-tip">Chat on WhatsApp — instant reply</div>
<a class="wa-btn" aria-label="WhatsApp us" target="_blank" rel="noopener" href="https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20I%20saw%20wafasmart.tech%20and%20need%20a%20quote.">{WA_ICO.format(w=30)}</a></div>"""

# -*- coding: utf-8 -*-
"""Body sections, part 1: pains, features, pricing."""
from render_core import esc, ICONS, ICON_MAP


def sec_head(kicker, h2, sub, is_ar):
    sub_h = f'<p>{esc(sub)}</p>' if sub else ""
    return f"""<div class="w3d-head">
<span class="w3d-kicker">{esc(kicker)}</span>
<h2>{esc(h2)}</h2>
{sub_h}
</div>"""


def pains_sec(c, is_ar):
    rows = []
    for i, pr in enumerate(c["pains"]):
        rows.append(f"""<div class="panel3d" style="padding:16px 18px;margin-bottom:12px">
<p style="font-weight:700;margin:0 0 6px">{esc(pr['problem'])}</p>
<p class="w3d-muted" style="margin:0;font-size:.9rem;line-height:1.7">{esc(pr['solution'])}</p>
</div>""")
    h2 = "The gaps this build closes" if not is_ar else "الفجوات التي يسدّها هذا البناء"
    k = "Pain points" if not is_ar else "نقاط الألم"
    return f'<section class="w3d-section" id="pains"><div class="w3d-wrap">{sec_head(k, h2, "", is_ar)}<div class="card3d-grid">{"".join(rows)}</div></div></section>'


def features_sec(c, is_ar):
    cards = []
    for i, f in enumerate(c["features"]):
        ico = ICON_MAP[i % len(ICON_MAP)]
        cards.append(f"""<article class="card3d rv3d" data-tilt="5">
<span class="c3d-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{ICONS[ico]}</svg></span>
<h3>{esc(f['title'])}</h3>
<p>{esc(f['desc'])}</p>
</article>""")
    h2 = "What the build contains" if not is_ar else "ماذا يشمل البناء"
    k = "Scope" if not is_ar else "النطاق"
    return f'<section class="w3d-section w3d-section--tight" id="build"><div class="w3d-wrap">{sec_head(k, h2, "", is_ar)}<div class="card3d-grid">{"".join(cards)}</div></div></section>'


def pricing_sec(c, is_ar):
    rows = []
    for t in c["pricing"]:
        inc = t["includes"]
        inc_html = esc(inc) if isinstance(inc, str) else " · ".join(esc(x) for x in inc)
        rows.append(f"""<tr>
<td><b>{esc(t['tier'])}</b></td>
<td style="white-space:nowrap"><b class="grad-txt">{esc(t['price'])}</b></td>
<td>{inc_html}</td>
</tr>""")
    h2 = "What you pay — written before we start" if not is_ar else "ما تدفعه — مكتوب قبل البدء"
    k = "بطاقة أسعار ثابتة" if is_ar else "Fixed rate card"
    note = c.get("pricing_note", "")
    return f"""<section class="w3d-section" id="pricing"><div class="w3d-wrap">
{sec_head(k, h2, "", is_ar)}
<div class="tbl-wrap"><table class="tbl"><thead><tr>
<th>{('الباقة' if is_ar else 'Package')}</th><th>{('السعر' if is_ar else 'Price')}</th><th>{('ما هو مضمّن' if is_ar else 'What is included')}</th>
</tr></thead><tbody>{''.join(rows)}</tbody></table></div>
<p class="w3d-muted" style="max-width:760px;margin:18px auto 0;text-align:center;font-size:.9rem;line-height:1.7">{esc(note)}</p>
</div></section>"""


def scope_sec(c, is_ar):
    if "scope" not in c:
        return ""
    sc = c["scope"]
    items = []
    for i, it in enumerate(sc["items"]):
        ico = ICON_MAP[(i + 1) % len(ICON_MAP)]
        items.append(f"""<article class="card3d rv3d" data-tilt="4">
<span class="c3d-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{ICONS[ico]}</svg></span>
<h3>{esc(it['title'])}</h3>
<p>{esc(it['desc'])}</p>
</article>""")
    return f'<section class="w3d-section w3d-section--tight" id="scope"><div class="w3d-wrap">{sec_head(("مشمول" if is_ar else "Included"), esc(sc["title"]), "", is_ar)}<div class="card3d-grid">{"".join(items)}</div></div></section>'

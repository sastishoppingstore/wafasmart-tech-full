# -*- coding: utf-8 -*-
"""Main renderer: 110 plan pages -> dist HTML (design-system clone).
Run: python3 seo-programmatic/scripts/render_pages.py
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
os.chdir(HERE)

from render_core import esc, WA, DOMAIN, parse_pkr
from render_head import head, hero
from render_body1 import pains_sec, features_sec, pricing_sec, scope_sec
from render_body2 import (process_sec, compare_sec, local_sec, extra_sections,
                          faq_sec, cta_sec, more_sec, FOOTER, WA_FLOAT)
from render_schema import page_ld_blocks, mprice

PLAN = os.path.join(HERE, "..", "seo-master-plan.json")
CONTENT = os.path.join(HERE, "..", "content")
DIST = os.path.join(ROOT, "dist")


def build_page(p, c, hreflangs):
    is_ar = p["dir"] == "rtl"
    # head + JSON-LD
    h = head(p, c, is_ar, hreflangs)
    h += page_ld_blocks(p, c)
    # WST_CFG
    first_price = None
    for t in c["pricing"]:
        mp = mprice(t["price"])
        if mp:
            first_price = mp[1]
            break
    cfg_price = first_price or 14000
    h += (f'<script>window.WST_CFG={{wa:"{WA}",brand:"Wafa Smart Tech",'
          f'price:{cfg_price},url:"{p["canonical"]}"}};</script>')
    h += "\n</head>\n"
    # body
    dir_attr = "rtl" if is_ar else "ltr"
    body = [f'<body dir="{dir_attr}" >',
            '<div class="bg-fx" aria-hidden="true"></div><div class="bg-grid" aria-hidden="true"></div>',
            '<div class="orb orb-1" aria-hidden="true"></div><div class="orb orb-2" aria-hidden="true"></div>',
            '<div class="progress" aria-hidden="true"></div>']
    body.append(hero(p, c, is_ar))
    body.append(pains_sec(c, is_ar))
    body.append(features_sec(c, is_ar))
    body.append(scope_sec(c, is_ar))
    body.append(pricing_sec(c, is_ar))
    body.append(process_sec(c, is_ar))
    body.append(compare_sec(c, is_ar))
    body.append(extra_sections(c, is_ar))
    body.append(local_sec(c, is_ar))
    body.append(faq_sec(c, is_ar))
    body.append(cta_sec(p, c, is_ar))
    body.append(more_sec(p, c, is_ar))
    body.append("</main>")
    body.append(FOOTER)
    wa_float = WA_FLOAT.replace("Chat on WhatsApp — instant reply",
                                "دردش على واتساب — رد فوري" if is_ar else "Chat on WhatsApp — instant reply")
    body.append(wa_float)
    body.append('<script src="/assets/js/main.js" defer></script>'
                '<script src="/assets/js/3d.js" defer></script>'
                '<script src="/assets/js/i18n.js" defer></script></body></html>')
    return h + "\n".join(body)


def hreflangs_for(p, all_pages):
    """Canonical + self alternate. New pages are standalone (no EN<->AR pairs),
    so each page self-references its own language."""
    lang = "ar" if p["dir"] == "rtl" else "en"
    return [(lang, p["canonical"]), ("x-default", p["canonical"])]


def main():
    doc = json.load(open(PLAN, encoding="utf-8"))
    pages = doc["pages"]
    os.makedirs(DIST, exist_ok=True)
    written = []
    for p in pages:
        c = json.load(open(os.path.join(CONTENT, p["id"] + ".json"), encoding="utf-8"))
        html = build_page(p, c, hreflangs_for(p, pages))
        out_path = os.path.join(DIST, p["slug"] + ".html")
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html)
        written.append((p["id"], out_path, len(html)))
    print(f"wrote {len(written)} HTML pages")
    for w in written[:5]:
        print("  ", w[0], os.path.relpath(w[1], DIST), f"{w[2]//1024}KB")
    # sanity: every page parses as has h1, canonical, 1+ ld+json
    import re
    bad = []
    for pid, path, size in written:
        s = open(path, encoding="utf-8").read()
        if s.count("<h1>") != 1:
            bad.append((pid, "h1:" + str(s.count("<h1>"))))
        if 'rel="canonical"' not in s:
            bad.append((pid, "no canonical"))
        if "ld+json" not in s:
            bad.append((pid, "no ld+json"))
        if "WST_CFG" not in s:
            bad.append((pid, "no WST_CFG"))
    if bad:
        for b in bad:
            print("BAD:", b)
        raise SystemExit(f"{len(bad)} render issues")
    print("render sanity OK (h1/canonical/ld+json/WST_CFG all 110)")


if __name__ == "__main__":
    main()

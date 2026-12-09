# -*- coding: utf-8 -*-
"""Renderer: plan JSON + content JSON -> 110 dist HTML pages + 4 hubs + landing page.
Clones the live design system (w3d-* / 3d.css / styles.css, WST_CFG, wa-float, footer).
Run: python3 seo-programmatic/scripts/render_pages.py
"""
import html
import json
import os
import re
import sys
from datetime import date
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PLAN = os.path.join(HERE, "..", "seo-master-plan.json")
CONTENT = os.path.join(HERE, "..", "content")
DIST = os.path.join(ROOT, "dist")

BRAND = json.load(open(PLAN, encoding="utf-8"))["brand"]
DOMAIN = BRAND["domain"]
WA = BRAND["wa"]
PHONE_DISPLAY = BRAND["phone_display"]
WA_ICO = ('<svg width="{w}" height="{w}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
          '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 13.7c-.2.6-1.2 1.2-1.7 1.2'
          '-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.5-2.6-1.1-4.3-3.7-4.5-3.9-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.1'
          'c.2-.3.5-.3.7-.3h.5c.2 0 .4-.1.6.4l.9 2c.1.2.1.4 0 .6l-.4.5c-.1.2-.3.3-.1.6.1.3.6 1.1 1.4 1.8'
          ' 1 .9 1.8 1.1 2 1.2.3.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.3.1.1.1.5 0 1Z"/></svg>')

ICONS = {
    "layers": '<path d="M12 2 1.8 7.5 12 13l10.2-5.5Zm-8 9.4L2 12.5 12 18l10-5.5-2-1.1L12 15.7Zm0 4.6L2 17.1 12 22.6l10-5.5-2-1.1-8 4.3Z"/>',
    "check": '<path d="M9.6 16.2 5.4 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7Z"/>',
    "chart": '<path d="M4 20V10h3v10Zm6.5 0V4h3v16ZM17 20v-7h3v7ZM3 22h18v1.6H3Z"/>',
    "shield": '<path d="M12 2 4 5.5V11c0 5 3.4 9.3 8 10.5 4.6-1.2 8-5.5 8-10.5V5.5Zm-1.2 13.6-3.2-3.2 1.3-1.3 1.9 1.9 4.3-4.3 1.3 1.3Z"/>',
    "star": '<path d="M12 2l1.8 5.6L19.5 9l-5.7 1.4L12 16.5l-1.8-6.1L4.5 9l5.7-1.4ZM19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9Z"/>',
}
ICON_MAP = ["layers", "chart", "shield", "check", "star"]


def esc(s):
    return html.escape(str(s), quote=True)


def wa_link(msg, size=18):
    return (f'<a class="btn3d btn3d--green" target="_blank" rel="noopener" '
            f'href="https://wa.me/{WA}?text={quote(msg, safe="")}">{WA_ICO.format(w=size)} Free demo &amp; fixed quote</a>')


def wa_link_ar(msg, size=18):
    return (f'<a class="btn3d btn3d--green" target="_blank" rel="noopener" '
            f'href="https://wa.me/{WA}?text={quote(msg, safe="")}">{WA_ICO.format(w=size)} عرض مجاني واقتباس ثابت</a>')


def price_of(t):
    return t["price"]


def parse_pkr(s):
    m = re.search(r"([0-9][0-9,]*)", str(s))
    return int(m.group(1).replace(",", "")) if m else None

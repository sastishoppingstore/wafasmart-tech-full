#!/usr/bin/env python3
"""Add a centralized verified-client showcase to wafasmart.tech/portfolio.html ONLY.
Adds 6 real client links with industry tags + CreativeWork/ItemList JSON-LD.
No footer edits. No client-site audit/modification. Backs up the file first."""
import os, re, shutil, json

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TARGET = os.path.join(ROOT, "dist", "portfolio.html")
BACKUP = os.path.join(ROOT, "seo-audit", "backups", "dist", "portfolio.html.projects")

CLIENTS = [
    ("YASCO ERP", "https://yasco.tech/", "ERP · Accounting · Inventory · POS", "ERP, accounting, inventory, POS and ZATCA e-invoicing software.", "ERP / ZATCA"),
    ("YAFCO", "https://yafco.tech/", "Custom business website", "Custom business website and digital solution.", "Business website"),
    ("Al Syed Travels", "https://alsyedtravels.pk/", "Travel & tours booking portal", "Travel and tours booking portal with online enquiry flow.", "Travel portal"),
    ("Al Najaf Digital Property", "https://alnajafdigitalproperty.com/", "Real estate & property portal", "Real estate and property listing portal.", "Property portal"),
    ("Masar Umrah Taxi", "https://masarumrahtaxi.com/", "Umrah transport & airport transfers", "Umrah transport and airport transfer booking platform.", "Transport platform"),
    ("Fileen Store", "https://www.fileen.store/", "Arabic e-commerce store", "Arabic-language e-commerce store with catalog and ordering.", "E-commerce"),
]

ARROW = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>')


def cards():
    out = []
    for name, url, tag, desc, industry in CLIENTS:
        out.append(
            '<a class="w-cw w-reveal" data-tilt href="%s" target="_blank" rel="noopener noreferrer">\n'
            '<span class="cw-body">\n'
            '  <span class="cw-tag">%s · Verified client project</span>\n'
            '  <b>%s</b>\n'
            '  <small>%s</small>\n'
            '  <span class="cw-go">%s Visit live project %s</span>\n'
            '</span>\n'
            '</a>' % (url, industry, name, desc, ARROW, "")
        )
    return "\n".join(out)


def schema():
    org = {"@type": "Organization", "name": "Wafa Smart Tech", "url": "https://wafasmart.tech/"}
    items = []
    for i, (name, url, tag, desc, industry) in enumerate(CLIENTS, 1):
        items.append({
            "@type": "CreativeWork", "@id": url + "#project", "name": name, "url": url,
            "description": desc, "genre": industry, "creator": org,
            "isPartOf": {"@type": "CollectionPage", "url": "https://wafasmart.tech/portfolio.html"},
        })
    data = {"@context": "https://schema.org", "@type": "ItemList",
            "name": "Verified client projects by Wafa Smart Tech",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "item": it}
                                for i, it in enumerate(items)]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + '</script>'


def main():
    s = open(TARGET, encoding="utf-8").read()
    if "id=\"verified-clients\"" in s:
        print("already applied")
        return
    os.makedirs(os.path.dirname(BACKUP), exist_ok=True)
    shutil.copyfile(TARGET, BACKUP)
    # 1) JSON-LD after existing BreadcrumbList block in head
    first = re.search(r'<script type="application/ld\+json">.*?</script>', s, re.S)
    assert first, "no JSON-LD block found"
    s = s[:first.end()] + "\n" + schema() + s[first.end():]
    # 2) showcase section before the final CTA section
    anchor = '<section class="w-sec tight">\n    <div class="w-wrap" style="text-align:center">'
    assert anchor in s, "CTA anchor not found"
    section = (
        '<section class="w-sec tight" id="verified-clients">\n'
        '    <div class="w-wrap">\n'
        '      <div style="max-width:760px;margin:0 0 22px"><h2 style="font-size:clamp(26px,3vw,38px);margin:0 0 10px">Projects live on the web</h2>'
        '<p style="line-height:1.7;margin:0">Six real client platforms we built — each link opens the client\'s own live website. '
        'These are independent client properties, not Wafa Smart Tech subdomains.</p></div>\n'
        '      <div class="w-cw-grid">\n' + cards() + '\n      </div>\n'
        '    </div>\n  </section>\n  '
    )
    s = s.replace(anchor, section + anchor, 1)
    open(TARGET, "w", encoding="utf-8").write(s)
    print("portfolio showcase added |", os.path.getsize(TARGET), "bytes | backup:", BACKUP)


if __name__ == "__main__":
    main()

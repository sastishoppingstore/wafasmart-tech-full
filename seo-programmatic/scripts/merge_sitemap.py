# -*- coding: utf-8 -*-
"""Merge existing dist/sitemap.xml with the 110 programmatic pages + 4 hubs + 1 landing.
Writes to dist/sitemap.xml (backing up the original to dist/sitemap.xml.bak first).
"""
import os, re, shutil, json
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DIST = os.path.join(ROOT, "dist")
SMAP = os.path.join(DIST, "sitemap.xml")
BACKUP = SMAP + ".bak"
PLAN = os.path.join(HERE, "..", "seo-master-plan.json")

TODAY = date.today().isoformat()
D = "https://wafasmart.tech"


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;").replace("'", "&apos;"))


def parse_existing(smap_path):
    """Return list of (loc, full_url_block)."""
    s = open(smap_path, encoding="utf-8").read()
    urls = re.findall(r"<url>.*?</url>", s, re.S)
    out = []
    for u in urls:
        m = re.search(r"<loc>(.*?)</loc>", u, re.S)
        loc = m.group(1) if m else None
        out.append((loc, u.strip()))
    return out


def main():
    if not os.path.exists(BACKUP):
        shutil.copyfile(SMAP, BACKUP)
        print("backed up existing sitemap ->", os.path.basename(BACKUP))
    existing = parse_existing(SMAP)
    existing_locs = {loc for loc, _ in existing if loc}

    doc = json.load(open(PLAN, encoding="utf-8"))
    new_entries = []

    def entry(loc, prio, freq="monthly", hreflang=None, lastmod=TODAY):
        alts = ""
        if hreflang:
            lang, url = hreflang
            alts = (f'\n    <xhtml:link rel="alternate" hreflang="{esc(lang)}" href="{esc(url)}"/>'
                    f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{esc(url)}"/>')
        return (f"  <url>\n    <loc>{esc(loc)}</loc>\n    <lastmod>{lastmod}</lastmod>\n"
                f"    <changefreq>{freq}</changefreq>\n    <priority>{prio}</priority>{alts}\n  </url>")

    # 4 hubs
    for hub, name in [
        (D + "/locations/", "0.8"), (D + "/industries/", "0.8"),
        (D + "/ar/", "0.8"), (D + "/courses/", "0.8")]:
        if hub not in existing_locs:
            new_entries.append(entry(hub, name, "weekly"))

    # 110 pages
    for p in doc["pages"]:
        loc = p["canonical"]
        if loc in existing_locs:
            continue
        lang = "ar" if p["dir"] == "rtl" else "en"
        new_entries.append(entry(loc, "0.7", "monthly", (lang, loc)))

    # landing page
    land = D + "/website-development-under-14000.html"
    if land not in existing_locs:
        new_entries.append(entry(land, "0.9", "monthly", ("en", land)))

    # Combine: existing <url> blocks (raw strings) + new entry strings
    existing_blocks = [u for _, u in existing]
    all_blocks = existing_blocks + new_entries
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
           '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
           + "\n".join(all_blocks)
           + "\n</urlset>\n")
    open(SMAP, "w", encoding="utf-8").write(xml)
    total = len(all_blocks)
    print(f"merged sitemap: {total} URLs (existing {len(existing)} + new {len(new_entries)})")
    print("wrote", SMAP)


if __name__ == "__main__":
    main()

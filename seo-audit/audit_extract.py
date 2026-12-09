#!/usr/bin/env python3
"""Phase 1 extractor for wafasmart.tech audit.

Reads dist/ (static build of https://wafasmart.tech) and sitemap.xml,
extracts on-page fields into seo-audit/_extract.json for later CSV/report
generation. READ-ONLY on dist/ — never modifies site files.
"""
import os
import re
import json
import glob

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DIST = os.path.join(ROOT, "dist")
OUT = os.path.join(os.path.dirname(__file__), "_extract.json")
DOMAIN = "https://wafasmart.tech"


def txt(val):
    if not val:
        return ""
    val = re.sub(r"<[^>]+>", " ", val)
    val = val.replace("&amp;", "&").replace("&quot;", '"').replace("&#39;", "'")
    val = val.replace("&lt;", "<").replace("&gt;", ">").replace("&nbsp;", " ")
    return re.sub(r"\s+", " ", val).strip()


def extract(path):
    s = open(path, encoding="utf-8", errors="replace").read()
    head = re.search(r"<head.*?</head>", s, re.S | re.I)
    head = head.group(0) if head else ""
    body = s[len(head):] if head else s

    def first(pat, src=s, flags=re.S | re.I):
        m = re.search(pat, src, flags)
        return txt(m.group(1)) if m else ""

    canonical = first(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\']([^"\']+)')
    if not canonical:
        canonical = first(r'<link[^>]+href=["\']([^"\']+)["\'][^>]+rel=["\']canonical')
    robots = first(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\']([^"\']+)')
    title = first(r"<title[^>]*>(.*?)</title>")
    desc = first(r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']+)')
    h1s = re.findall(r"<h1[^>]*>(.*?)</h1>", body, re.S | re.I)
    h1 = txt(h1s[0]) if h1s else ""
    # visible text (strip script/style/nav/footer for word count)
    clean = re.sub(r"<script.*?</script>|<style.*?</style>|<noscript.*?</noscript>", " ", body, flags=re.S | re.I)
    clean = re.sub(r"<[^>]+>", " ", clean)
    words = len(clean.split())
    links = re.findall(r'href=["\']([^"\']+)["\']', body)
    internal = [a for a in links if a.startswith("/") or a.startswith(DOMAIN) or a.startswith("#") or a.startswith("../") or a.startswith("./") or (not re.match(r"^[a-z]+:", a))]
    ld = re.findall(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', s, re.S | re.I)
    types = []
    for b in ld:
        try:
            d = json.loads(b)
            def collect(x):
                if isinstance(x, dict):
                    if "@type" in x:
                        t = x["@type"]
                        types.extend(t if isinstance(t, list) else [t])
                    for v in x.values():
                        collect(v)
                elif isinstance(x, list):
                    for v in x:
                        collect(v)
            collect(d)
        except Exception:
            types.append("INVALID_JSONLD")
    price_hits = sorted(set(re.findall(r"\b(?:PKR|Rs\.?|SAR|AED)\s?(?:[\d,]{4,7})", s, re.I)))
    advance = []
    if re.search(r"zero advance|no advance|advance.*free", s, re.I):
        advance.append("ZERO_ADVANCE")
    if re.search(r"50%\s*advance", s, re.I):
        advance.append("50PCT_ADVANCE")
    return {
        "title": title, "meta_description": desc, "h1": h1, "word_count": words,
        "canonical": canonical, "robots_meta": robots, "internal_links": len(internal),
        "h1_count": len(h1s), "schema_types": sorted(set(types)), "ld_blocks": len(ld),
        "price_hits": price_hits[:12], "advance_claims": advance,
        "bytes": len(s.encode("utf-8")),
    }


def main():
    files = sorted(glob.glob(os.path.join(DIST, "**", "*.html"), recursive=True))
    sm = open(os.path.join(DIST, "sitemap.xml"), encoding="utf-8").read()
    sitemap = [u.strip() for u in re.findall(r"<loc>(.*?)</loc>", sm)]
    sitemap_set = set(sitemap)
    records = []
    for f in files:
        rel = os.path.relpath(f, DIST).replace(os.sep, "/")
        url = DOMAIN + "/" + rel
        # canonical wins for URL identity only if it is our own domain
        rec = extract(f)
        rec["file"] = rel
        rec["url_from_path"] = url
        rec["url"] = rec["canonical"] if rec["canonical"].startswith(DOMAIN) else url
        rec["in_sitemap"] = rec["url"] in sitemap_set or rec["url_from_path"] in sitemap_set
        rec["source"] = "dist"
        records.append(rec)
    # sitemap URLs without a physical file
    have = {r["url"] for r in records} | {r["url_from_path"] for r in records}
    for u in sitemap:
        if u not in have:
            records.append({"file": "", "url": u, "url_from_path": u, "in_sitemap": True,
                            "source": "sitemap_only", "title": "", "meta_description": "",
                            "h1": "", "word_count": 0, "canonical": "", "robots_meta": "",
                            "internal_links": 0, "h1_count": 0, "schema_types": [], "ld_blocks": 0,
                            "price_hits": [], "advance_claims": [], "bytes": 0})
    json.dump({"records": records, "sitemap": sitemap}, open(OUT, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print("extracted", len(records), "URLs ->", OUT)
    print("sitemap:", len(sitemap), "| physical html:", len(files))


if __name__ == "__main__":
    main()

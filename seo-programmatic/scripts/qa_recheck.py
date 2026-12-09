# -*- coding: utf-8 -*-
"""Triple-recheck QA: all 115 new URLs against plan, content, sitemap, robots, llms.txt.
Run: python3 seo-programmatic/scripts/qa_recheck.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DIST = os.path.join(ROOT, "dist")
doc = json.load(open(os.path.join(HERE, "..", "seo-master-plan.json"), encoding="utf-8"))
D = "https://wafasmart.tech"

issues = []
def chk(cond, msg):
    if not cond:
        issues.append(msg)

# ---- verified price allow-lists per silo ----
PKR_OK = {"PKR 14,000", "PKR 20,000", "PKR 25,000", "PKR 12,000", "PKR 17,000",
          "PKR 7,000", "PKR 5,000", "PKR 8,000", "PKR 30,000", "PKR 70,000"}
SAR_OK = {"SAR 1,199", "SAR 1,999", "SAR 3,499", "SAR 9,999"}
AED_OK = {"AED 1,999", "AED 3,499", "AED 4,500", "AED 9,999"}

# ---- 1) every plan page exists in dist, checks per page ----
for p in doc["pages"]:
    f = os.path.join(DIST, p["slug"] + ".html")
    chk(os.path.exists(f), f"MISSING FILE {p['slug']}")
    if not os.path.exists(f):
        continue
    s = open(f, encoding="utf-8").read()
    pid = p["id"]
    # head basics
    chk(s.count("<h1>") == 1, f"{pid}: h1 count {s.count('<h1>')}")
    chk(f'<link rel="canonical" href="{p["canonical"]}">' in s, f"{pid}: canonical wrong")
    t = re.search(r"<title>(.*?)</title>", s).group(1)
    chk(t.strip() == p["meta_title"].strip(), f"{pid}: title != plan meta_title")
    chk(f'content="{p["meta_description"]}"' in s, f"{pid}: meta description mismatch")
    md = p["meta_description"]
    chk(50 <= len(md) <= 170, f"{pid}: meta desc len {len(md)}")
    # lang/dir
    is_ar = p["dir"] == "rtl"
    chk(f'lang="{"ar" if is_ar else "en"}"' in s, f"{pid}: html lang wrong")
    chk(f'dir="{"rtl" if is_ar else "ltr"}"' in s, f"{pid}: body dir wrong")
    chk(("Cairo" in s) == is_ar, f"{pid}: Cairo font presence wrong")
    # JSON-LD valid
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
    ok = True
    types = []
    for b in blocks:
        try:
            d = json.loads(b)
            types.append(d.get("@type"))
        except Exception as e:
            ok = False
    chk(ok, f"{pid}: bad JSON-LD")
    need = set(p["schema_types"]) | {"BreadcrumbList"}
    missing = need - set(types)
    chk(not missing, f"{pid}: schema missing {missing} (have {types})")
    chk("Organization" in types and "WebSite" in types, f"{pid}: base org/website schema missing")
    # prices (normalize commas: "PKR 20,000" -> "PKR 20000")
    joined = {m[0] + " " + m[1].replace(",", "")
              for m in re.findall(r"\b(PKR|SAR|AED)\s*([0-9][0-9,]{2,})\b", s)}
    PKR_OK_NS = {x.replace(" ", "").replace(",", "") for x in
                 ["PKR 14,000", "PKR 20,000", "PKR 25,000", "PKR 12,000", "PKR 17,000",
                  "PKR 7,000", "PKR 5,000", "PKR 8,000", "PKR 30,000", "PKR 70,000"]}
    SAR_OK_NS = {x.replace(" ", "").replace(",", "") for x in ["SAR 1,199", "SAR 1,999", "SAR 3,499", "SAR 9,999"]}
    AED_OK_NS = {x.replace(" ", "").replace(",", "") for x in ["AED 1,999", "AED 3,499", "AED 4,500", "AED 9,999"]}
    if p["silo"] in (1, 2, 4):
        for pr in joined:
            if pr.startswith("PKR"):
                chk(pr.replace(" ", "") in PKR_OK_NS, f"{pid}: unverified PKR price {pr}")
    if p["silo"] == 3:
        for pr in joined:
            if pr.startswith("SAR"):
                chk(pr.replace(" ", "") in SAR_OK_NS, f"{pid}: unverified SAR price {pr}")
            if pr.startswith("AED"):
                chk(pr.replace(" ", "") in AED_OK_NS, f"{pid}: unverified AED price {pr}")
    # wa links
    chk("wa.me/923246627054" in s, f"{pid}: no wa.me link")
    chk(not re.search(r"wa\.me/(?!923246627054)\d+", s), f"{pid}: wrong wa number")
    # no placeholders (incl. un-evaluated f-string helpers like {WA_ICO.format(...)})
    chk(not re.findall(r"\{[a-z_]{2,20}\}", s), f"{pid}: unformatted placeholder")
    chk("WA_ICO.format" not in s, f"{pid}: literal WA_ICO.format leaked")
    # h1 contains primary keyword (case-insensitive, ar allowed fuzzy)
    h1 = re.search(r"<h1>(.*?)</h1>", s, re.S).group(1).strip()
    chk(p["primary_keyword"].lower() in h1.lower(), f"{pid}: h1 != primary keyword ({h1[:50]} vs {p['primary_keyword'][:50]})")
    # internal links resolve
    for l in set(re.findall(r'href="/([^"?]+\.html)"', s)):
        chk(os.path.exists(os.path.join(DIST, l)), f"{pid}: broken internal link /{l}")
    # WST_CFG
    chk("WST_CFG" in s, f"{pid}: no WST_CFG")
    # aeo box present
    chk("aeo-box" in s, f"{pid}: no aeo box")
    # faq schema count == visible faq count
    faq_block = next((b for b in blocks if "FAQPage" in b), None)
    if faq_block:
        n_schema = faq_block.count('"Question"')
        n_visible = s.count("<details>")
        chk(n_schema == n_visible, f"{pid}: faq schema {n_schema} vs visible {n_visible}")

# ---- 2) hubs + landing ----
extras = ["locations/index.html", "industries/index.html", "ar/index.html", "courses/index.html",
          "website-development-under-14000.html"]
for f in extras:
    path = os.path.join(DIST, f)
    chk(os.path.exists(path), f"MISSING {f}")
    if not os.path.exists(path):
        continue
    s = open(path, encoding="utf-8").read()
    chk(s.count("<h1>") == 1, f"{f}: h1 count")
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
    for b in blocks:
        try:
            json.loads(b)
        except Exception:
            chk(False, f"{f}: bad JSON-LD")
    for l in set(re.findall(r'href="/([^"?]+\.html)"', s)):
        chk(os.path.exists(os.path.join(DIST, l)), f"{f}: broken internal link /{l}")
    chk(not re.findall(r"\{[a-z_]{2,20}\}", s), f"{f}: placeholder")

# ---- 3) sitemap ----
sm = open(os.path.join(DIST, "sitemap.xml"), encoding="utf-8").read()
locs = set(re.findall(r"<loc>(.*?)</loc>", sm))
for p in doc["pages"]:
    chk(p["canonical"] in locs, f"sitemap missing {p['id']}")
for u in [D + "/locations/", D + "/industries/", D + "/ar/", D + "/courses/",
          D + "/website-development-under-14000.html"]:
    chk(u in locs, f"sitemap missing hub/landing {u}")
# every sitemap url exists on disk (relative)
miss = []
for l in locs:
    rel = l.replace(D + "/", "")
    if rel in ("", "index.html"):
        rel = "index.html" if rel == "" else rel
    if not os.path.exists(os.path.join(DIST, rel)):
        miss.append(l)
chk(not miss, f"sitemap urls not on disk: {miss[:5]}...({len(miss)})")

# ---- 4) robots ----
rb = open(os.path.join(DIST, "robots.txt"), encoding="utf-8").read()
chk("Sitemap: https://wafasmart.tech/sitemap.xml" in rb, "robots: sitemap line missing")
chk("GPTBot" in rb and "PerplexityBot" in rb and "ClaudeBot" in rb, "robots: AI crawlers missing")

# ---- 5) llms.txt ----
lm = open(os.path.join(DIST, "llms.txt"), encoding="utf-8").read()
for u in ["/locations/", "/industries/", "/ar/", "/courses/", "/website-development-under-14000.html"]:
    chk(u in lm, f"llms.txt missing {u}")

# ---- 6) 404 ----
chk(os.path.exists(os.path.join(DIST, "404.html")), "no dist/404.html")

# ---- 7) no duplicate primary keywords across NEW pages ----
from collections import Counter
pk = Counter(p["primary_keyword"].lower() for p in doc["pages"])
dups = [k for k, v in pk.items() if v > 1]
chk(not dups, f"duplicate primary keywords: {dups}")

print(f"QA done. issues: {len(issues)}")
for i in issues[:60]:
    print("  -", i)
if len(issues) > 60:
    print(f"  ... and {len(issues)-60} more")
sys.exit(1 if issues else 0)

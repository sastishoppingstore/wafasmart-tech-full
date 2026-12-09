#!/usr/bin/env python3
"""Phase 1 classifier + CSV/report data generator (read-only on site files)."""
import os, re, json, csv, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
EX = json.load(open(os.path.join(HERE, "_extract.json"), encoding="utf-8"))
LIVE = json.load(open(os.path.join(HERE, "_live.json"), encoding="utf-8"))
DOMAIN = "https://wafasmart.tech"
CSV_PATH = os.path.join(HERE, "wafasmart-450-audit.csv")

try:
    PLAN = json.load(open(os.path.join(ROOT, "seo-programmatic", "seo-master-plan.json"), encoding="utf-8"))
    KEYWORDS = {p["url"]: p["primary_keyword"] for p in PLAN["pages"]}
except Exception:
    KEYWORDS = {}

OFFTOPIC = re.compile(
    r"bisp|nadra|(?:^|[-/])sim-|sim-owner|cnic|passport|domicile|ehsaas|kisan-card|himmat-card|"
    r"ptcl|jazz-sim|zong-sim|ufone-sim|telenor-sim|scheme|qist|laptop-scheme|"
    r"fuel-relief|apna-ghar|bmi-calculator|salary-tax|zakat-calculator|driving-licence|"
    r"balance-data-check|case-converter|lorem-ipsum|word-counter|age-calculator|"
    r"gpa-cgpa|calorie-calculator|water-intake|percentage-calculator|emi-loan|"
    r"image-resizer|compress-image|remove-vat|watermark|pdf-|crop-image|webp-to-jpg|"
    r"jpg-to-png|png-to-jpg|heic-to-jpg|qr-code|internet-speed|json-formatter|"
    r"house-construction-cost|building-material-cost", re.I)

G_SLUGS = re.compile(
    r"^/(?:pricing\.html|services-directory\.html|contact\.html|"
    r"business-pro-14000-pkr-website-package-pakistan\.html|"
    r"12000-pkr-website-design-package-pakistan\.html|"
    r"website-development-under-14000\.html|affordable-web-development-packages-pakistan\.html|"
    r"affordable-website-packages-dubai-uae\.html|website-design\.html|ai-agents\.html|"
    r"voice-agents\.html|ai-receptionist\.html|whatsapp-bot\.html|"
    r"web-development-(?:lahore|karachi|islamabad|faisalabad|rawalpindi|multan)\.html|"
    r"website-design-(?:lahore|saudi-arabia)\.html|"
    r"recovery\.html|website-management\.html|management-system\.html|"
    r"android-app\.html|windows-app\.html|ios-app\.html|ecommerce-store\.html|"
    r"travel-agency\.html|hotel-website\.html|school-website\.html|hospital-website\.html|"
    r"seo-services-lahore\.html|arabic-english-bilingual-website-design-ksa\.html)$", re.I)

H_PAT = re.compile(r"^/(?:tools/|demo\d|fileen/|404\.html|admin\.html|offline\.html|credits\.html|privacy|terms)", re.I)


def norm(s):
    return re.sub(r"\W+", " ", (s or "").lower()).strip()


def classify(r, dup_map):
    path = r["url"].replace(DOMAIN, "")
    live = LIVE.get(r["url"], {})
    status = live.get("http", "000")
    wc = r["word_count"]
    title = r["title"]
    robots = r["robots_meta"].lower()

    if status in ("000", "ERR") or "noindex" in robots:
        return "H" if "noindex" in robots else "D", ("Noindex / unreachable — exclude from sitemap" if "noindex" in robots
                else "Broken URL with spaces or fetch failure — encode or remove"), ""
    if H_PAT.search(path):
        return "H", "Utility/demo/tool page — no commercial keyword; exclude from main sitemap", ""
    if OFFTOPIC.search(path):
        return "F", "Off-topic traffic play (schemes/SIM/CNIC/generic tools) — dilutes topical authority; prune or noindex", ""
    if path in ("/", "") or G_SLUGS.search(path):
        return "G", "Priority commercial pillar/service page — upgrade with schema, tiers, CTAs", ""
    if dup_map.get(r["url"]):
        return "C", "Duplicate/overlapping title+description — consolidate into canonical target", dup_map[r["url"]]
    if r["source"] == "sitemap_only":
        return "H", "Sitemap URL without physical file — verify or remove", ""
    if "index.html" in path and path not in ("/index.html",):
        return "C", "Directory index duplicate — prefer the clean hub URL", path.replace("index.html", "")
    if wc < 450:
        return "D", "Thin content (<450 words) — expand or consolidate", ""
    if re.search(r"2024|2025", title, re.I):
        return "E", "Outdated year in title — refresh or retire", ""
    if re.search(r"^/(?:locations|industries|ar|courses)/", path):
        if wc >= 950 and r["in_sitemap"] and r["h1_count"] == 1:
            return "A", "Programmatic page with unique keyword, compliant structure — keep, monitor", ""
        return "B", "Programmatic page with thin/weak structure — enrich before pushing", ""
    if re.search(r"^/blog/", path):
        return "B", "Supporting informational content — internal-link into pillars, monitor", ""
    if wc >= 900 and r["in_sitemap"]:
        return "A", "Strong unique content — keep and internally link from pillar", ""
    return "B", "Supporting page — low ranking value, keep but de-prioritise", ""


def intent(r):
    p = r["url"].replace(DOMAIN, "")
    if re.search(r"pricing|package|business-pro|under-14000|12000|affordable|contact", p, re.I):
        return "Commercial / Transactional"
    if re.search(r"^/(?:services|locations|industries|ar|courses)/", p) or G_SLUGS.search(p):
        return "Commercial Investigation"
    if re.search(r"^/blog/", p):
        return "Informational"
    if re.search(r"^/tools/|^/demo|^/fileen|admin|404|offline", p, re.I):
        return "Utility / Navigational"
    return "Navigational / Brand"


def main():
    recs = EX["records"]
    # exact duplicate title+description groups
    groups = collections.defaultdict(list)
    for r in recs:
        key = (norm(r["title"]), norm(r["meta_description"]))
        if key[0]:
            groups[key].append(r["url"])
    dup_map = {}
    for key, urls in groups.items():
        if len(urls) > 1:
            for u in urls[1:]:
                dup_map[u] = urls[0]
    rows = []
    for r in recs:
        live = LIVE.get(r["url"], {})
        code, action, target = classify(r, dup_map)
        reason = action
        if live.get("redirects", 0) > 0:
            reason += " | SITEMAP URL REDIRECTS (trailing slash) -> " + live.get("final", "")
        if code == "C" and target:
            reason += " | Target: " + target
        kw = KEYWORDS.get(r["url"]) or KEYWORDS.get(r["url_from_path"]) or r["h1"][:70] or r["title"][:70]
        rows.append({
            "URL": r["url"],
            "Page_Type": ("Pillar/Commercial" if code == "G" else "Programmatic" if re.search(r"^/(locations|industries|ar|courses)/", r["url"]) else "Blog" if "/blog/" in r["url"] else "Utility" if code == "H" else "Service/Support"),
            "HTTP_Status": live.get("http", "000"),
            "Indexability": ("noindex" if "noindex" in r["robots_meta"].lower() else "indexable" if live.get("http") == "200" else "unreachable"),
            "Canonical_URL": r["canonical"],
            "In_Sitemap": "yes" if r["in_sitemap"] else "no",
            "Title": r["title"],
            "Meta_Description": r["meta_description"],
            "H1": r["h1"],
            "Word_Count": r["word_count"],
            "Internal_Links": r["internal_links"],
            "Keyword_Target": kw,
            "Search_Intent": intent(r),
            "Impressions": "PENDING_GSC_EXPORT",
            "Clicks": "PENDING_GSC_EXPORT",
            "CTR": "PENDING_GSC_EXPORT",
            "Average_Position": "PENDING_GSC_EXPORT",
            "Classification_Code": code,
            "Recommended_Action": action,
            "Reason_And_Target_URL": reason,
        })
    cols = list(rows[0].keys())
    with open(CSV_PATH, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        w.writerows(rows)
    print("wrote", CSV_PATH, "rows:", len(rows))
    print("classification:", dict(collections.Counter(x["Classification_Code"] for x in rows)))
    print("redirected sitemap URLs:", len([x for x in rows if "REDIRECT" in x["Reason_And_Target_URL"]]))
    print("noindex URLs:", len([x for x in rows if x["Indexability"] == "noindex"]))
    # pricing conflict data
    conflict = collections.defaultdict(list)
    for r in recs:
        ph = " ".join(r["price_hits"])
        claims = r["advance_claims"]
        if "12,000" in ph or "12000" in ph:
            conflict["PKR_12_000_claim"].append(r["url"])
        if claims == ["ZERO_ADVANCE", "50PCT_ADVANCE"] or (len(claims) > 1):
            conflict["MIXED_ADVANCE_CLAIMS"].append(r["url"])
    js = {k: len(v) for k, v in conflict.items()}
    js["sample_12k"] = conflict["PKR_12_000_claim"][:6]
    js["sample_mixed_advance"] = conflict["MIXED_ADVANCE_CLAIMS"][:6]
    json.dump(js, open(os.path.join(HERE, "_conflicts.json"), "w", encoding="utf-8"), indent=1)
    print("pricing conflicts:", js)


if __name__ == "__main__":
    main()

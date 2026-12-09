#!/usr/bin/env python3
"""Audit the live dist site and write seo-programmatic/EXISTING-COVERAGE.md.

Helps the next agent avoid cannibalisation by showing what wafasmart.tech already owns.

Run: python3 seo-programmatic/scripts/audit_existing.py
"""
import os
import re
import json
import glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
REPO = os.path.abspath(os.path.join(ROOT, ".."))
DIST = os.path.join(REPO, "dist")
OUT = os.path.join(ROOT, "EXISTING-COVERAGE.md")
PLAN = os.path.join(ROOT, "seo-master-plan.json")

BUCKETS = [
    ("AI / automation", r"(ai-|-ai|ai-|whatsapp|voice|chatbot|automation|receptionist)"),
    ("ERP / POS / CRM", r"(erp|pos|billing|inventory|crm|management-system|hospital-clinic|school-university)"),
    ("Courses", r"(course|bootcamp|training|learn-|-course)"),
    ("SEO / GEO", r"(seo|geo|generative|local-seo|speed|core-web)"),
    ("KSA", r"(saudi|riyadh|jeddah|dammam|khobar|makkah|madinah|jubail|tabuk|neom|qassim|buraidah|taif|abha|zatca|mada|umrah)"),
    ("UAE", r"(dubai|abu-dhabi|sharjah|ajman|fujairah|ras-al-khaimah|umm-al-quwain|al-ain|paytabs|telr)"),
    ("Pakistan cities", r"(lahore|karachi|islamabad|rawalpindi|faisalabad|multan|peshawar|sialkot|gujranwala|quetta|hyderabad|bahawalpur|sargodha|sahiwal|swat|mardan|abbottabad|gujrat|sheikhupura|kasur|okara|rahim-yar|dera-ghazi|larkana|sukkur|mirpur|muzaffarabad|gilgit|wah|jhelum)"),
]


def bucket(name):
    for label, rx in BUCKETS:
        if re.search(rx, name, re.I):
            return label
    return "Other / core"


def main():
    if not os.path.isdir(DIST):
        raise SystemExit("dist/ not found")
    pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(DIST, "*.html")))
    sitemap = os.path.join(DIST, "sitemap.xml")
    sm_urls = 0
    if os.path.exists(sitemap):
        sm_urls = open(sitemap, encoding="utf-8").read().count("<loc>")

    groups = {}
    for f in pages:
        groups.setdefault(bucket(f), []).append(f)

    plan = json.load(open(PLAN, encoding="utf-8"))
    existing_slugs = set(os.path.splitext(f)[0] for f in pages if f != "index.html")

    lines = [
        "# Existing coverage audit — wafasmart.tech",
        "",
        f"- Top-level HTML pages: **{len(pages)}**",
        f"- URLs in `dist/sitemap.xml`: **{sm_urls}**",
        f"- New programmatic pages planned: **{plan['total_pages']}**",
        "",
        "> Use this file before publishing. If a new page's primary keyword is already",
        "> covered here, change the angle or merge + 301 instead of creating a duplicate.",
        "",
        "## Pages grouped by theme",
        "",
    ]
    for label in sorted(groups):
        lines.append(f"### {label} ({len(groups[label])})")
        lines.append("")
        for f in groups[label]:
            lines.append(f"- `{f}`")
        lines.append("")

    lines += [
        "## New URLs (from seo-master-plan.json)",
        "",
    ]
    for p in plan["pages"]:
        lines.append(f"- `{p['url']}` — {p['primary_keyword']} ({p['locale']})")
    lines += [
        "",
        "## Suggested manual check",
        "",
        "1. Search the new `primary_keyword` in Google with `site:wafasmart.tech`.",
        "2. If an existing page is the top result for that intent, retarget the new page.",
        "3. Add a reciprocal internal link from the existing page to the new page.",
    ]

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines).rstrip() + "\n")
    print("wrote", OUT)
    print("pages:", len(pages), "| sitemap urls:", sm_urls, "| plan:", plan["total_pages"])
    for label in sorted(groups):
        print(f"  {label}: {len(groups[label])}")


if __name__ == "__main__":
    main()
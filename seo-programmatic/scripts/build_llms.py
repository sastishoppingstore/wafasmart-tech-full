#!/usr/bin/env python3
"""Generate llms.txt (the 110-page AEO directory) from seo-master-plan.json.

Run: python3 seo-programmatic/scripts/build_llms.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
PLAN = os.path.join(ROOT, "seo-master-plan.json")
OUT = os.path.join(ROOT, "llms.txt")

SILO_TITLES = {
    1: "Pakistan cities — web, ERP, POS & AI (English)",
    2: "Industry verticals — AI, POS & ERP (English)",
    3: "Saudi Arabia & UAE — Gulf business Arabic",
    4: "Software engineering, courses & integration guides",
}


def main():
    doc = json.load(open(PLAN, encoding="utf-8"))
    b = doc["brand"]
    pages = doc["pages"]

    lines = []
    lines.append("# Wafa Smart Tech")
    lines.append("")
    lines.append(
        "> Lahore, Pakistan software house (wafasmart.tech) led by Engr. Jamshaid Rana. "
        "Fixed PKR prices from 14,000 with 3 free demo designs before build and 100% source-code "
        "handover. We build SEO websites and e-commerce stores, custom ERP/CRM/POS and hospital, "
        "clinic and school systems, AI agents, WhatsApp automation and voice receptionists. "
        "KSA builds are ZATCA Phase 2 / 15% VAT ready; UAE builds are FTA 5% VAT / 9% corporate-tax "
        "ready; Pakistan builds are FBR POS and PRA/SRB/KPRA ready."
    )
    lines.append("")
    lines.append(f"- Website: {b['domain']}")
    lines.append(f"- Contact: WhatsApp {b['phone_display']} · {b['email']}")
    lines.append(f"- Lead engineer: {b['engineer']}")
    lines.append(f"- Pricing: {b['domain']}/pricing.html")
    lines.append(f"- Services directory: {b['domain']}/services-directory.html")
    lines.append(f"- Sitemap: {b['domain']}/sitemap.xml")
    lines.append(f"- Programmatic sitemap: {b['domain']}/sitemap-programmatic.xml")
    lines.append(f"- Programmatic pages in this file: {len(pages)}")
    lines.append("")
    lines.append("## Fixed starting prices (2026, PKR)")
    lines.append("")
    lines.append("- Business / SEO website — from PKR 14,000")
    lines.append("- E-commerce website & travel/Umrah booking portal — from PKR 20,000")
    lines.append("- ERP / CRM / POS / clinic / hospital / school management — from PKR 20,000")
    lines.append("- AI agent / voice agent / WhatsApp automation — from PKR 25,000")
    lines.append("- Web development & AI automation courses (Pakistan) — project-based")
    lines.append("")
    lines.append("## Why clients pick us")
    lines.append("")
    lines.append("- 3 free demo designs before the final build")
    lines.append("- 100% source-code ownership and handover (no vendor lock-in)")
    lines.append("- Fixed written rate card — no surprise estimates")
    lines.append("- ZATCA Phase 2 (KSA), FTA VAT (UAE) and FBR POS (Pakistan) experience")
    lines.append("")

    for silo in (1, 2, 3, 4):
        rows = [p for p in pages if p["silo"] == silo]
        if not rows:
            continue
        lines.append(f"## Silo {silo} — {SILO_TITLES[silo]} ({len(rows)} pages)")
        lines.append("")
        for p in rows:
            lines.append(f"- {b['domain']}{p['url']} — {p['primary_keyword']}")
        lines.append("")

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines).rstrip() + "\n")
    print("wrote", OUT, "pages:", len(pages))


if __name__ == "__main__":
    main()
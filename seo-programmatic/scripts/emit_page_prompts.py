#!/usr/bin/env python3
"""
Emit one self-contained, copy-paste prompt per page from seo-master-plan.json.

Why: a small model can be handed a single file and produce one page reliably,
without needing the whole 110-page matrix in context.

Output:
  seo-programmatic/prompts/pages/<id>.md   (110 files)
  seo-programmatic/prompts/INDEX.md

Run: python3 seo-programmatic/scripts/emit_page_prompts.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
PLAN = os.path.join(ROOT, "seo-master-plan.json")
OUTDIR = os.path.join(ROOT, "prompts", "pages")
INDEX = os.path.join(ROOT, "prompts", "INDEX.md")

SCHEMA = """{
  "h1": "string",
  "aeo_answer": "string (45-55 words, answers who/what/price/speed)",
  "intro": "string (2-3 sentences)",
  "pains": [ { "problem": "string", "solution": "string" } ],            // exactly 3
  "features": [ { "title": "string", "desc": "string" } ],               // exactly 6
  "comparison": {
    "columns": ["Wafa Smart Tech", "Freelancer", "Big agency"],
    "rows": [ { "label": "string", "wafa": "string", "freelancer": "string", "agency": "string" } ]  // exactly 5
  },
  "process": [ { "step": "string", "desc": "string" } ],                 // exactly 5
  "pricing": [ { "tier": "string", "price": "string", "includes": ["string"] } ], // exactly 3
  "faqs": [ { "q": "string", "a": "string" } ],                          // exactly 5
  "cta": { "heading": "string", "body": "string" },
  "internal_links": [ { "label": "string", "href": "string" } ],         // 2-4 from the provided list only
  "schema": { "service_type": "string", "area": "string" }
}"""

COMMON = """## ABSOLUTE FACTS (never change, never invent)
- Brand: Wafa Smart Tech (wafasmart.tech) | Lead engineer: Engr. Jamshaid Rana.
- Contact: WhatsApp +92 324 6627054 | devcommunitypk@gmail.com.
- Fixed PKR starting prices: business/SEO website 14,000; e-commerce & travel/Umrah portal 20,000; ERP/CRM/POS/clinic/hospital/school 20,000; AI agent / voice / WhatsApp automation 25,000. Do NOT invent any other price.
- USP: 3 free demo designs before build; 100% source-code handover; fixed written rates; free domain + hosting on websites.
- Compliance: KSA ZATCA Phase 2 + 15% VAT; UAE FTA 5% VAT + 9% corporate tax; Pakistan FBR POS + PRA/SRB/KPRA.
- Never claim awards, named clients, guarantees, team size or years of experience that are not listed above.

## OUTPUT FORMAT
Return ONE valid JSON object only. No markdown, no code fences, no commentary.
It must match this schema exactly:

""" + SCHEMA + """

## WRITING RULES
- AEO answer: 45-55 words, directly answer "who is best, what does it cost, how fast" and include the primary keyword once.
- Put the primary keyword in the H1 and in the first 100 words. Use each secondary keyword naturally once; no stuffing.
- pains: 3 local, concrete problems tied to the local_context_hook, each with a specific solution.
- features: 6 outcome-focused features (no generic filler).
- comparison: 5 rows; be factual about fixed price, 3 free demos, code ownership, support and speed. Do not disparage competitors with unverifiable claims.
- process: 5 steps from first WhatsApp message to launch.
- pricing: 3 tiers using ONLY the allowed starting prices above, localised where the page is KSA/UAE.
- faqs: exactly 5, each 40-70 words, answer-first, unique to this page.
- Length: 1,200-1,600 words of page copy in total.
- internal_links: choose 2-4 ONLY from the page's provided internal_links list.
- schema: service_type = short name of the offer; area = city or "Pakistan"/"Saudi Arabia"/"UAE".

## DO NOT
- Do not copy sentences from other pages or reuse a generic template paragraph.
- Do not add hidden keywords, fake reviews, fake statistics or fake certifications.
- Do not output HTML. JSON only.
"""

AR_COMMON = """## قواعد الكتابة العربية (خليجي تجاري رسمي)
- استخدم عربية فصحى تجارية واضحة (ليست مترجمة آلياً)، بضمير المخاطب الجمع «نحن/شركتكم».
- اكتب الأرقام والأسعار بصيغة واضحة، واذكر ZATCA/FTA وضريبة القيمة المضافة عند الصلة.
- الالتزام بـ RTL: علامات الترقيم العربية، وعدم خلط اتجاه النص.
- لا تترجم أسماء المنتجات التقنية (POS، ERP، ZATCA، WhatsApp)؛ اكتبها كما هي.
- لا تذكر جوائز أو عملاء أو ضمانات غير مذكورة في الحقائق.
"""


def yaml_block(p):
    fields = [
        ("id", p["id"]),
        ("url", p["url"]),
        ("locale", p["locale"]),
        ("dir", p["dir"]),
        ("silo", p["silo_name"]),
        ("primary_keyword", p["primary_keyword"]),
        ("secondary_keywords", ", ".join(p["secondary_keywords"])),
        ("meta_title", p["meta_title"]),
        ("meta_description", p["meta_description"]),
        ("local_context_hook", p["local_context_hook"]),
        ("schema_types", ", ".join(p["schema_types"])),
        ("whatsapp_message", p["whatsapp_message"]),
        ("internal_links", ", ".join(p["internal_links"])),
    ]
    return "\n".join(f"- {k}: {v}" for k, v in fields)


def build_prompt(p):
    is_ar = p["dir"] == "rtl"
    lang_line = ("Language: Arabic (Gulf business Arabic). dir=rtl."
                 if is_ar else "Language: English (Pakistan B2B). dir=ltr.")
    extra = AR_COMMON if is_ar else ""
    return f"""# PAGE PROMPT — {p['id']}

You are a Principal SEO Engineer and bilingual B2B copywriter for Wafa Smart Tech.
Write ONE production page. Follow every rule. Output JSON only.

## THIS PAGE (from seo-master-plan.json)
{yaml_block(p)}

{COMMON}
{extra}
## SELF-CHECK BEFORE RETURNING
- Output is valid JSON (no trailing commas, double quotes only).
- meta_title and meta_description are copied EXACTLY from THIS PAGE (do not rewrite them).
- h1 contains the primary keyword; aeo_answer is 45-55 words and contains it too.
- Exactly 3 pains, 6 features, 5 comparison rows, 5 process steps, 3 pricing tiers, 5 FAQs.
- Every claim matches ABSOLUTE FACTS. No invented prices, clients, awards or guarantees.
- internal_links use only the provided list.
- {lang_line}
"""


def main():
    doc = json.load(open(PLAN, encoding="utf-8"))
    os.makedirs(OUTDIR, exist_ok=True)
    lines = ["# Page Prompt Index — 110 programmatic pages", "",
             "Hand ONE file to a model/agent. It returns one JSON object per page.",
             "Renderer: `scripts/render-pages.mjs` (to be built in Phase 3).", "",
             "| # | id | silo | locale | url | prompt |", "|---|---|---|---|---|---|"]
    for i, p in enumerate(doc["pages"], 1):
        fn = p["id"] + ".md"
        with open(os.path.join(OUTDIR, fn), "w", encoding="utf-8") as f:
            f.write(build_prompt(p))
        lines.append(f"| {i} | `{p['id']}` | {p['silo']} | {p['locale']} | `{p['url']}` | [{fn}](pages/{fn}) |")
    with open(INDEX, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("wrote", len(doc["pages"]), "prompt files to", OUTDIR)
    print("wrote", INDEX)


if __name__ == "__main__":
    main()
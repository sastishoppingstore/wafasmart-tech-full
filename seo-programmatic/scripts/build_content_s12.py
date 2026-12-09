# -*- coding: utf-8 -*-
"""Build content JSON for Silo 1 (PK cities) and Silo 2 (industries)."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "content"))
from content_helpers import cmp_wafa
from data_en_cities import CITIES as CITY_COLOR
from data_en_themes import THEMES
from data_tiers import TIER_SETS
from data_en_industries_a import PART_A
from data_en_industries_b import PART_B
from data_en_scope import EN_THEME_SCOPE, EN_INDUSTRY_SCOPE

WST = "Wafa Smart Tech"
WA = "+92 324 6627054"
DOMAIN = "https://wafasmart.tech"

IND = dict(PART_A); IND.update(PART_B)


def aeo_city(p, t, city):
    from_price = t["price_from"]
    return (
        f"{city} businesses choose {WST} for {t['short']}: fixed PKR rates from {from_price}, "
        f"3 free demo designs before any build, and 100% source-code handover. Delivery runs in "
        f"weekly sprints with a live preview link, and support is WhatsApp-first. "
        f"WhatsApp {WA} for the written quote."
    )


def build_silo1(p, out):
    t = THEMES[p["theme"]]
    cc = CITY_COLOR.get(p["slug"].split("/")[1], {})
    city = cc.get("name", p["city"])
    districts = p.get("districts", "")
    tax = p.get("tax_body", "FBR")
    gateways = p.get("gateways", "JazzCash and EasyPaisa")
    color = cc.get("color", f"{city}'s commercial areas run on phone orders, paper invoices and manual stock.")
    pk = p["primary_keyword"]
    h1 = pk
    intro = (
        f"{color} Most of them already have a phone number and a Facebook page; what they do not have "
        f"is the system that answers, books, bills and reports while the owner is away. "
        f"{WST} builds {t['short']} for {city} from Lahore on a fixed written rate card — "
        f"no discovery sprint, no invoice surprises, and a free demo on your own brand before any money moves."
    )
    feats = [(a.format(city=city, districts=districts, tax=tax, gateways=gateways),
              b.format(city=city, districts=districts, tax=tax, gateways=gateways)) for a, b in t["features"]]
    pains = [(a, b.format(city=city, districts=districts, tax=tax, gateways=gateways)) for a, b in t["pains"]]
    tiers = [{"tier": a, "price": b, "includes": c} for a, b, c in t["tiers"]]
    steps = [(a, b.format(city=city, districts=districts, tax=tax, gateways=gateways)) for a, b in t["steps"]]
    price_para = t["price_intro"].format(city=city) + " " + t["process_note"]
    faqs = city_faqs(p, t, city, tax, gateways, districts)
    out[p["id"]] = {
        "h1": h1, "aeo_answer": aeo_city(p, t, city), "intro": intro,
        "pains": [{"problem": a, "solution": b} for a, b in pains],
        "features": [{"title": a, "desc": b} for a, b in feats],
        "comparison": {"columns": ["Wafa Smart Tech", "Freelancer", "Big agency"], "rows": cmp_wafa()},
        "process": [{"step": a, "desc": b} for a, b in steps],
        "pricing": tiers, "pricing_note": price_para,
        "faqs": [{"q": a, "a": b} for a, b in faqs],
        "cta": cta_city(city),
        "internal_links": [{"label": l.split("/")[-1].replace(".html", "") or l, "href": l} for l in p["internal_links"]],
        "schema": {"service_type": t["label"], "area": city},
        "local_block": {"title": f"How we serve {city}", "text": p["local_context_hook"],
                        "note": f"Our Lahore studio serves {city} remotely with WhatsApp-first updates, and visits on request for meetings, hardware setup or handover."},
        "scope": {"title": "What the build includes",
                  "items": [{"title": a, "desc": b.format(city=city, districts=districts, tax=tax, gateways=gateways)}
                            for a, b in EN_THEME_SCOPE[p["theme"]]]},
    }


def city_faqs(p, t, city, tax, gateways, districts):
    from_price = t["price_from"]
    return [
        (f"Do you work with {city}-based clients?",
         f"Yes — we serve {city} from our Lahore studio with WhatsApp-first project management, weekly live preview "
         f"links and on-site visits to {districts.split(',')[0] if districts else 'your area'} or your office when the "
         f"project needs it. Most {city} clients start with a free demo built on their own brand, then approve the build from their phone."),
        (f"Which {city} areas do you cover?",
         f"Our build system serves all of {city} remotely; for meetings, on-site setup or handover we cover {districts} "
         f"and the surrounding commercial belt. Everything else runs on WhatsApp and video calls, which is how most "
         f"{city} projects are actually managed end to end."),
        (f"Can the system handle {gateways}?",
         f"Yes — billing, payments and order flows are configured for {gateways}, plus bank transfer and cash-on-delivery "
         f"where the market uses it. Gateway setup is part of the build scope, not a separate invoice."),
        (f"How is {tax} compliance handled?",
         f"Where it applies to your business, invoicing and reporting are structured for {tax} — the format of the "
         f"invoice, the sales summaries and the period-end numbers are built so month-end filing is a review, not a crisis. "
         f"We state the compliance scope in the written quote so nothing is assumed."),
        (f"How much does it cost and how fast is delivery?",
         f"Published fixed rates, not a negotiation: this build type starts at {from_price} in PKR. A standard scope "
         f"runs in weekly sprints with dated milestones in the written quote — the number we quote on WhatsApp is the "
         f"number on the invoice, and you see the free demo before committing."),
    ]


def cta_city(city):
    return ("Ready to start in " + city + "?",
            "Send your requirement on WhatsApp — the fixed quote, the delivery date and the free demo come back in minutes. "
            "If the build is not right for your business in " + city + ", we will say so.")


def aeo_ind(p, ind):
    tk = TIER_SETS[ind["tier_key"]]
    from_price = tk[0][1]
    return (
        f"{ind['name']} in Pakistan choose {WST} for {ind['service_type']}: fixed PKR rates from {from_price}, "
        f"3 free demo screens before any build, and 100% source-code handover at the end. We build on your "
        f"actual workflow, train your staff in Urdu/English, and hand over the full system. WhatsApp {WA}."
    )


def build_silo2(p, out):
    ind = IND[p["slug"].split("/")[-1]]
    name = ind["name"]
    pk = p["primary_keyword"]
    tk = TIER_SETS[ind["tier_key"]]
    intro = (
        f"{ind['note']} That is the gap a proper system fills. {WST} builds {ind['service_type']} for "
        f"{name.lower()} across Pakistan — fixed written rates, a free demo on data shaped like yours, "
        f"and the full source code handed over at the end."
    )
    tiers = [{"tier": a, "price": b, "includes": c} for a, b, c in tk]
    price_note = (
        f"Builds for {name.lower()} start at {tk[0][1]} on the published rate card; two-module bundles run {tk[1][1]}, "
        f"and larger multi-module scopes are quoted per dated milestone with a fixed total before the first invoice. "
        f"The written quote is the final number."
    )
    faqs = ind_faqs(ind, tk)
    out[p["id"]] = {
        "h1": pk, "aeo_answer": aeo_ind(p, ind), "intro": intro,
        "pains": [{"problem": a, "solution": b} for a, b in ind["pains"]],
        "features": [{"title": a, "desc": b} for a, b in ind["features"]],
        "comparison": {"columns": ["Wafa Smart Tech", "Freelancer", "Big agency"], "rows": cmp_wafa()},
        "process": [{"step": a, "desc": b} for a, b in steps_ind(ind)],
        "pricing": tiers, "pricing_note": price_note,
        "faqs": [{"q": a, "a": b} for a, b in faqs],
        "cta": (ind["cta_heading"],
                f"Tell us how your {name.lower()} operates today — the workflow, the pain and the must-haves. "
                f"We reply with a written scope, the fixed rate and a free demo built on data shaped like yours."),
        "internal_links": [{"label": l.split("/")[-1].replace(".html", "") or l, "href": l} for l in p["internal_links"]],
        "schema": {"service_type": ind["service_type"], "area": "Pakistan"},
        "local_block": {"title": f"What {name} get in Pakistan",
                        "text": p["local_context_hook"],
                        "note": "Pakistan builds include FBR POS/e-invoicing where applicable, PRA/SRB/KPRA sales-tax views, JazzCash/EasyPaisa/Raast payments and Urdu/English UI with staff training."},
        "scope": {"title": "What the build includes",
                  "items": [{"title": a, "desc": b} for a, b in EN_INDUSTRY_SCOPE]},
    }


def steps_ind(ind):
    name = ind["name"].lower()
    return [
        ("Workflow walkthrough", f"One WhatsApp call and a short survey of how your {name} bills, stocks or books today — we map the workflow before touching code."),
        ("Free demo on your data shape", "You see working screens with data shaped like yours before committing — the rule, not the exception."),
        ("Build in weekly sprints", "One module per sprint with a live preview link; your staff test with real data each week."),
        ("Data migration + training", "Existing records are imported and reconciled with you; staff are trained in Urdu/English with a written manual."),
        ("Go-live + handover", "Launch, 30 days of free support and the full source code handed over to you."),
    ]


def ind_faqs(ind, tk):
    name = ind["name"].lower()
    st = ind["service_type"]
    return [
        (f"Is {st} the right fit for a {name}?",
         f"It is built for {name} operations: {ind['note'].capitalize().rstrip('.')} If your operation is simpler, "
         f"we will say so and scope a smaller module set — the written scope decides before any build."),
        ("What exactly is included in the build?",
         f"The core scope: {ind['features'][0][0].lower()} plus the modules your workflow needs, dated milestones, "
         f"staff training in Urdu/English, a written manual and the full source code at handover. "
         f"Anything extra is added as a written module, never discovered mid-project."),
        (f"Can it work in {name} conditions — slow internet, small screens?",
         "Yes — the system is mobile-first, works on low-end Android devices and keeps core functions usable on slow "
         "connections; offline-tolerant flows are built where the field reality demands them."),
        ("How is my data protected?",
         "Role-based access with audit trails, prepared statements for every query, hashed passwords, automatic daily "
         "backups and a security checklist before launch. Your data stays in your accounts, in your name."),
        (f"How much does it cost and how fast?",
         f"Published fixed rates: this build type starts at {tk[0][1]} in PKR per core module, with bundles at "
         f"{tk[1][1]} and multi-module scopes quoted per dated milestone with a fixed total before the first invoice. "
         f"Standard modules run 2–4 weeks; you see the free demo before any commitment."),
    ]

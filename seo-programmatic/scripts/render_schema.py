# -*- coding: utf-8 -*-
"""JSON-LD builders for programmatic pages (plan schema_types driven)."""
import re

DOMAIN = "https://wafasmart.tech"
OG = DOMAIN + "/assets/img/og-cover.jpg"


def jld(obj):
    import json
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + '</script>'


def base_org(url):
    return {
        "@context": "https://schema.org", "@type": "Organization", "name": "Wafa Smart Tech",
        "url": DOMAIN, "logo": DOMAIN + "/assets/img/logo.png",
        "description": "Wafa Smart Tech, Lahore — AWS & Google certified team, Engr. Jamshaid Rana. Fixed rates: website PKR 14,000 with free shared hosting year one, website + management and ERP-POS modules PKR 20,000, AI agents PKR 25,000. 3 free demo designs before build, 100% source-code handover.",
        "email": "devcommunitypk@gmail.com", "foundingDate": "2023",
        "address": {"@type": "PostalAddress", "addressLocality": "Lahore", "addressRegion": "Punjab", "addressCountry": "PK"},
        "contactPoint": [{"@type": "ContactPoint", "telephone": "+92 324 6627054", "contactType": "sales", "areaServed": "PK"}],
    }


def base_website():
    return {"@context": "https://schema.org", "@type": "WebSite", "name": "Wafa Smart Tech",
            "url": DOMAIN, "inLanguage": ["en", "ar"]}


def mprice(s):
    """'PKR 14,000' / 'SAR 1,199' -> (currency, number)."""
    m = re.match(r"([A-Z]{3})\s*([0-9][0-9,]*)", str(s).strip())
    if not m:
        return None
    return m.group(1), int(m.group(2).replace(",", ""))


def service_ld(p, c):
    schema = c.get("schema", {})
    obj = {
        "@context": "https://schema.org", "@type": "Service", "@id": p["canonical"] + "#service",
        "name": p["primary_keyword"] + " | Wafa Smart Tech",
        "serviceType": schema.get("service_type", p["primary_keyword"]),
        "description": c["aeo_answer"],
        "url": p["canonical"], "image": OG,
        "provider": {"@id": DOMAIN + "/#organization"},
    }
    area = schema.get("area", "Pakistan")
    obj["areaServed"] = [{"@type": "Place", "name": a} for a in (area if isinstance(area, list) else [area])]
    offers = []
    for t in c["pricing"]:
        mp = mprice(t["price"])
        if mp:
            offers.append({"@type": "Offer", "name": t["tier"], "priceCurrency": mp[0], "price": str(mp[1]),
                           "url": p["canonical"]})
    if offers:
        obj["hasOfferCatalog"] = {"@type": "OfferCatalog", "name": "Wafa Smart Tech rate card",
                                  "itemListElement": offers}
    return obj


def localbusiness_ld(p, c):
    area = c.get("schema", {}).get("area", "")
    return {
        "@context": "https://schema.org", "@type": "LocalBusiness", "@id": DOMAIN + "/#business",
        "name": "Wafa Smart Tech", "url": DOMAIN, "image": OG,
        "telephone": "+92 324 6627054", "email": "devcommunitypk@gmail.com",
        "address": {"@type": "PostalAddress", "streetAddress": "Lahore-Sharqpur Road",
                    "addressLocality": "Lahore", "addressRegion": "Punjab", "addressCountry": "PK"},
        "areaServed": [{"@type": "Place", "name": area or "Pakistan"}],
        "priceRange": price_range(c), "openingHoursSpecification": [
            {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday",
             "Thursday", "Friday", "Saturday", "Sunday"], "opens": "00:00", "closes": "23:59"}],
    }


def price_range(c):
    nums = [mprice(t["price"])[1] for t in c["pricing"] if mprice(t["price"])]
    ccy = next((mprice(t["price"])[0] for t in c["pricing"] if mprice(t["price"])), "PKR")
    if not nums:
        return ccy
    lo, hi = min(nums), max(nums)
    return f"{ccy} {lo:,} - {ccy} {hi:,}" if lo != hi else f"{ccy} {lo:,}"


def faq_ld(p, c):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}}
        for f in c["faqs"]]}


def course_ld(p, c):
    obj = {
        "@context": "https://schema.org", "@type": "Course", "@id": p["canonical"] + "#course",
        "name": p["primary_keyword"], "description": c["aeo_answer"],
        "url": p["canonical"], "image": OG,
        "provider": {"@type": "Organization", "name": "Wafa Smart Tech", "url": DOMAIN},
        "coursePrerequisites": c.get("need", {}).get("title", "") or "",
        "hasCourseInstance": {"@type": "CourseInstance",
                              "courseMode": "https://schema.org/OnlineMode",
                              "inLanguage": "en" if c["h1"].isascii() else "ar"},
    }
    objs = []
    for i, f in enumerate(c["features"][:6], 1):
        objs.append({"@type": "LearningResource", "name": f"Module {i}: " + f["title"],
                     "description": f["desc"]})
    if objs:
        obj["teaches"] = objs
    return obj


def article_ld(p, c):
    return {"@context": "https://schema.org", "@type": "Article", "@id": p["canonical"] + "#article",
            "headline": p["meta_title"], "description": c["aeo_answer"],
            "url": p["canonical"], "image": OG,
            "inLanguage": "ar" if not c["h1"].isascii() else "en",
            "author": {"@type": "Organization", "name": "Wafa Smart Tech", "url": DOMAIN},
            "publisher": {"@type": "Organization", "name": "Wafa Smart Tech", "url": DOMAIN,
                          "logo": {"@type": "ImageObject", "url": DOMAIN + "/assets/img/logo.png"}}}


def howto_ld(p, c):
    steps = [{"@type": "HowToStep", "name": s["step"], "text": s["desc"]} for s in c["process"]]
    return {"@context": "https://schema.org", "@type": "HowTo", "@id": p["canonical"] + "#howto",
            "name": p["primary_keyword"], "description": c["aeo_answer"],
            "inLanguage": "ar" if not c["h1"].isascii() else "en",
            "step": steps}


def breadcrumb_ld(p, crumb_names):
    items = [{"@type": "ListItem", "position": i + 1, "name": n} for i, n in enumerate(crumb_names[:-1])]
    last = len(crumb_names) - 1
    items.append({"@type": "ListItem", "position": last + 1, "name": crumb_names[last], "item": p["canonical"]})
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}


def page_ld_blocks(p, c):
    """Full <script> block string for the page head, per plan schema_types."""
    blocks = [base_org(p["canonical"]), base_website()]
    for t in p.get("schema_types", []):
        if t == "Service":
            blocks.append(service_ld(p, c))
        elif t == "LocalBusiness":
            blocks.append(localbusiness_ld(p, c))
        elif t == "FAQPage":
            blocks.append(faq_ld(p, c))
        elif t == "Course":
            blocks.append(course_ld(p, c))
        elif t == "Article":
            blocks.append(article_ld(p, c))
        elif t == "HowTo":
            blocks.append(howto_ld(p, c))
    blocks.append(breadcrumb_ld(p, page_crumb_names(p)))
    return "\n".join(jld(b) for b in blocks)


def page_crumb_names(p):
    s = p["silo"]
    ar = p["dir"] == "rtl"
    if s == 1:
        return ["Home", "Locations", p.get("city") or p["primary_keyword"]]
    if s == 2:
        return ["Home", "Industries", p.get("industry") or p["primary_keyword"]]
    if s == 3:
        return ["الرئيسية", "أسواق الخليج", p.get("city") or p["primary_keyword"]] if ar else ["Home", "Gulf Markets", p.get("city") or p["primary_keyword"]]
    if ar:
        return ["الرئيسية", "الدورات والأدلة", p["primary_keyword"]]
    return ["Home", "Courses & Guides", p["primary_keyword"]]

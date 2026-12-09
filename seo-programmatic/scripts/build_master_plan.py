#!/usr/bin/env python3
"""
Build seo-master-plan.json — the 110-URL programmatic SEO matrix for wafasmart.tech.

Design goals
- 1 primary commercial keyword per URL (zero cannibalisation)
- Gap-based: every new URL targets an angle NOT already owned by the 175 existing pages
- Silos: /locations/ (PK), /industries/ (PK), /ar/ (KSA+UAE), /courses/ + /ar/guides/
- Deterministic and re-runnable. Output is the single source of truth for the page prompts.

Run:  python3 seo-programmatic/scripts/build_master_plan.py
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
OUT = os.path.join(ROOT, "seo-master-plan.json")

BRAND = {
    "name": "Wafa Smart Tech",
    "name_ar": "وفا سمارت تك",
    "domain": "https://wafasmart.tech",
    "phone_display": "+92 324 6627054",
    "wa": "923246627054",
    "email": "devcommunitypk@gmail.com",
    "engineer": "Engr. Jamshaid Rana",
}

# ---------------------------------------------------------------------------
# helpers
# ---------------------------------------------------------------------------

def fit(candidates, maxlen):
    """Return first candidate within maxlen, else trim the shortest at a word boundary."""
    for c in candidates:
        if len(c) <= maxlen:
            return c
    shortest = min(candidates, key=len)
    cut = shortest[: maxlen - 1]
    if " " in cut:
        cut = cut.rsplit(" ", 1)[0]
    return cut.rstrip(" ,.;:،") + "…"


def wa_en(primary):
    return ("Hello Wafa Smart Tech, I need " + primary +
            " for my business. Please share fixed pricing and a free demo.")


def wa_ar(primary):
    return ("مرحباً وفا سمارت تك، أحتاج " + primary +
            " لشركتي. أرجو إرسال الأسعار الثابتة وعرض تجريبي مجاني.")


# ---------------------------------------------------------------------------
# SILO 1 — 30 Pakistan cities (en-PK)
# theme is assigned to the angle NOT already covered by existing city pages
# ---------------------------------------------------------------------------
# (city, slug, theme, districts, regulator, gateways)
PK_CITIES = [
    ("Lahore", "lahore", "erp", "Gulberg, DHA and Johar Town", "Punjab Revenue Authority (PRA)", "JazzCash, EasyPaisa and Raast"),
    ("Karachi", "karachi", "erp", "Clifton, Saddar and Shahrah-e-Faisal", "Sindh Revenue Board (SRB)", "Raast, bank transfer and card"),
    ("Islamabad", "islamabad", "erp", "Blue Area, F-7 and I-9", "FBR", "Raast, card and bank transfer"),
    ("Rawalpindi", "rawalpindi", "ai", "Saddar, Bahria Town and Gulraiz", "PRA", "JazzCash and EasyPaisa"),
    ("Faisalabad", "faisalabad", "erp", "D Ground, Peoples Colony and Sargodha Road", "FBR", "JazzCash and bank transfer"),
    ("Multan", "multan", "pos", "Bosan Road, Gulgasht and Cantt", "PRA", "JazzCash and EasyPaisa"),
    ("Peshawar", "peshawar", "ai", "University Road, Hayatabad and Saddar", "Khyber Pakhtunkhwa Revenue Authority (KPRA)", "JazzCash and bank transfer"),
    ("Sialkot", "sialkot", "erp", "Paris Road, Cantt and Sialkot Export Processing Zone", "FBR", "bank transfer and card"),
    ("Gujranwala", "gujranwala", "pos", "GT Road, Satellite Town and Model Town", "PRA", "JazzCash and EasyPaisa"),
    ("Quetta", "quetta", "erp", "Jinnah Road, Cantt and Airport Road", "Balochistan Revenue Authority (BRA)", "bank transfer and cash"),
    ("Hyderabad", "hyderabad", "ai", "Saddar, Latifabad and Qasimabad", "SRB", "JazzCash and Raast"),
    ("Bahawalpur", "bahawalpur", "erp", "Circular Road, Model Town and Cantt", "PRA", "JazzCash and bank transfer"),
    ("Sargodha", "sargodha", "pos", "Katchery Road, Satellite Town and Cantt", "PRA", "JazzCash and EasyPaisa"),
    ("Sahiwal", "sahiwal", "ai", "High Street, Farid Town and Cantt", "PRA", "JazzCash and Raast"),
    ("Swat", "swat", "erp", "Mingora, Saidu Sharif and Kalam Road", "KPRA", "JazzCash and bank transfer"),
    ("Mardan", "mardan", "pos", "Bank Road, Sheikh Maltoon and Cantt", "KPRA", "JazzCash and EasyPaisa"),
    ("Abbottabad", "abbottabad", "ai", "Supply Bazaar, Jinnah Road and Mandian", "KPRA", "JazzCash and bank transfer"),
    ("Gujrat", "gujrat", "erp", "GT Road, Bhimber Road and Cantt", "PRA", "JazzCash and EasyPaisa"),
    ("Sheikhupura", "sheikhupura", "web", "Lahore Road, Jinnah Park and City Centre", "PRA", "JazzCash and Raast"),
    ("Kasur", "kasur", "web", "Railway Road, Mustafa Town and Cantt", "PRA", "JazzCash and EasyPaisa"),
    ("Okara", "okara", "web", "GT Road, Model Town and Cantt", "PRA", "JazzCash and bank transfer"),
    ("Rahim Yar Khan", "rahim-yar-khan", "web", "Abbasia Town, Satellite Town and Cantt", "PRA", "JazzCash and EasyPaisa"),
    ("Dera Ghazi Khan", "dera-ghazi-khan", "web", "Jampur Road, Model Town and Cantt", "PRA", "bank transfer and cash"),
    ("Larkana", "larkana", "web", "Station Road, Latifabad and Residency Road", "SRB", "JazzCash and Raast"),
    ("Sukkur", "sukkur", "erp", "Barrage Road, Military Road and Rohri", "SRB", "JazzCash and bank transfer"),
    ("Mirpur", "mirpur", "pos", "Sector F-1, Allama Iqbal Road and Bhimber Road", "AJK Revenue", "JazzCash and EasyPaisa"),
    ("Muzaffarabad", "muzaffarabad", "ai", "Bank Road, Chatter and Upper Adda", "AJK Revenue", "JazzCash and bank transfer"),
    ("Gilgit", "gilgit", "web", "Jutial, River View Road and City Centre", "GB Revenue", "bank transfer and cash"),
    ("Wah Cantt", "wah-cantt", "web", "Askari Road, Lalarukh and Taxila Road", "PRA", "JazzCash and Raast"),
    ("Jhelum", "jhelum", "web", "GT Road, Civil Lines and Cantt", "PRA", "JazzCash and EasyPaisa"),
]

PK_THEME = {
    "web": {
        "primary": "Web Development Company in {city}",
        "service_short": "SEO websites and e-commerce",
        "service_long": "SEO-ready websites, e-commerce stores and online booking portals",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pains": [
            "A website that looks good but never shows up on Google",
            "Slow pages that lose mobile customers before they call",
            "No WhatsApp ordering, no online payments and no lead tracking",
        ],
    },
    "erp": {
        "primary": "ERP Software Company in {city}",
        "service_short": "custom ERP and CRM",
        "service_long": "custom ERP, CRM, inventory and accounting systems",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pains": [
            "Stock, sales and accounts spread across disconnected spreadsheets",
            "No real-time view of cash, inventory or receivables",
            "Manual reporting that delays every business decision",
        ],
    },
    "pos": {
        "primary": "POS Software in {city}",
        "service_short": "FBR-ready POS software",
        "service_long": "FBR-ready POS, billing and inventory software",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pains": [
            "Manual bills, missing inventory and cash leakage at the counter",
            "No FBR POS invoice QR and no daily sales reconciliation",
            "Queues at peak hours because billing is slow",
        ],
    },
    "ai": {
        "primary": "AI Automation Agency in {city}",
        "service_short": "AI WhatsApp and voice agents",
        "service_long": "AI WhatsApp agents, voice receptionists and workflow automation",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pains": [
            "Missed WhatsApp inquiries after business hours",
            "Staff repeating the same answers instead of selling",
            "Leads lost because nobody follows up on time",
        ],
    },
}


def build_silo1():
    out = []
    for city, slug, theme, districts, regulator, gateways in PK_CITIES:
        t = PK_THEME[theme]
        primary = t["primary"].format(city=city)
        pid = "pk-" + slug + "-" + theme
        title = fit([primary + " | Wafa Smart Tech", primary], 60)
        desc = fit([
            f"{city} businesses choose Wafa Smart Tech for {t['service_short']}. Fixed PKR rates, 3 free demos, full source code. WhatsApp {BRAND['phone_display']}.",
            f"{city}: {t['service_short']} by Wafa Smart Tech. Fixed PKR rates, 3 free demos, 100% code ownership. WhatsApp {BRAND['phone_display']}.",
            f"{city} {t['service_short']} from Wafa Smart Tech. Fixed rates, 3 free demos, full code. WhatsApp {BRAND['phone_display']}.",
        ], 155)
        secondary = [
            f"best {primary.lower()}",
            f"{theme} software {city}",
            f"{t['service_short']} {city}",
            f"custom software company {city}",
            f"{city} software house price",
        ]
        hook = (f"{city} ({districts}): {regulator} compliance, local {gateways} payments, "
                f"Urdu/English staff training and on-site onboarding.")
        out.append({
            "id": pid,
            "silo": 1,
            "silo_name": "Pakistan Cities",
            "locale": "en-PK",
            "dir": "ltr",
            "districts": districts,
            "tax_body": regulator,
            "gateways": gateways,
            "slug": f"locations/{slug}/{theme}",
            "url": f"/locations/{slug}/{theme}.html",
            "canonical": f"{BRAND['domain']}/locations/{slug}/{theme}.html",
            "hreflang_group": pid,
            "primary_keyword": primary,
            "secondary_keywords": secondary,
            "meta_title": title,
            "meta_description": desc,
            "local_context_hook": hook,
            "theme": theme,
            "city": city,
            "industry": None,
            "schema_types": t["schema"],
            "whatsapp_message": wa_en(primary),
            "internal_links": [
                "/services-directory.html",
                "/pricing.html",
                "/software-house-pakistan.html",
                "/contact.html",
            ],
        })
    return out


# ---------------------------------------------------------------------------
# SILO 2 — 25 industry verticals (en-PK)
# angle chosen to sit NEXT TO existing generic industry pages (AI/POS/ERP focus)
# ---------------------------------------------------------------------------
# (industry, slug, primary, service_short, pain)
INDUSTRIES = [
    ("Clinics", "clinics", "AI Receptionist for Clinics in Pakistan", "AI WhatsApp receptionist", "missed appointments and after-hours calls"),
    ("Hospitals", "hospitals", "AI Patient Booking Agent for Hospitals in Pakistan", "AI patient booking agent", "call-centre overload and patient no-shows"),
    ("Dental Centers", "dental-centers", "Dental Clinic Management Software in Pakistan", "dental clinic software", "double bookings and paper records"),
    ("Pharmacies", "pharmacies", "Pharmacy POS Software in Pakistan", "pharmacy POS software", "expiry tracking and manual stock counts"),
    ("Real Estate Agencies", "real-estate-agencies", "Real Estate CRM Software in Pakistan", "real estate CRM", "leads lost across WhatsApp and Facebook"),
    ("Travel and Umrah Agencies", "travel-umrah-agencies", "Umrah Travel Agency ERP Software in Pakistan", "travel agency ERP", "manual bookings and agent reconciliation"),
    ("Schools", "schools", "AI Admission Agent for Schools in Pakistan", "AI admission agent", "slow admissions and parent follow-ups"),
    ("Colleges", "colleges", "College ERP Management Software in Pakistan", "college ERP", "fees, attendance and exams in spreadsheets"),
    ("Academies", "academies", "Academy Management Software in Pakistan", "academy management software", "batch scheduling and fee recovery"),
    ("Supermarkets", "supermarkets", "Supermarket POS Software in Pakistan", "supermarket POS", "queue times and stock-outs"),
    ("Restaurants", "restaurants", "Restaurant POS Software in Pakistan", "restaurant POS", "order errors and delivery chaos"),
    ("Garment and Textile Factories", "textile-factories", "Garment Factory ERP Software in Pakistan", "garment factory ERP", "production tracking and export documentation"),
    ("Construction Companies", "construction-companies", "Construction ERP Software in Pakistan", "construction ERP", "site costs and material theft"),
    ("Logistics and Courier Firms", "logistics-courier", "Courier Logistics Software in Pakistan", "courier logistics software", "manual dispatching and COD reconciliation"),
    ("Law Firms", "law-firms", "Law Firm Management Software in Pakistan", "law firm management software", "case files, hearings and billing"),
    ("E-commerce Brands", "ecommerce-brands", "E-commerce Automation Software in Pakistan", "e-commerce automation", "manual order processing and stock sync"),
    ("Hotels", "hotels", "Hotel Management Software in Pakistan", "hotel management software", "OTA sync and overbooking"),
    ("Car Rentals", "car-rentals", "Car Rental Management Software in Pakistan", "car rental software", "vehicle availability and deposit tracking"),
    ("Gyms", "gyms", "Gym Management Software in Pakistan", "gym management software", "membership renewals and attendance"),
    ("Salons", "salons", "Salon Booking Software in Pakistan", "salon booking software", "no-shows and double bookings"),
    ("Distributors", "distributors", "Distributor ERP Software in Pakistan", "distributor ERP", "route sales and credit control"),
    ("Wholesale Traders", "wholesale-traders", "Wholesale POS Software in Pakistan", "wholesale POS", "credit ledgers and bulk pricing"),
    ("Accounting Firms", "accounting-firms", "Accounting Firm ERP Software in Pakistan", "accounting firm ERP", "client deadlines and reconciliations"),
    ("Solar Companies", "solar-companies", "Solar Company CRM Software in Pakistan", "solar company CRM", "lead follow-ups and site surveys"),
    ("NGOs", "ngos", "NGO Management Software in Pakistan", "NGO management software", "donor reporting and project tracking"),
]


def build_silo2():
    out = []
    for industry, slug, primary, service_short, pain in INDUSTRIES:
        pid = "pk-industry-" + slug
        title = fit([primary + " | Wafa Smart Tech", primary], 60)
        desc = fit([
            f"{primary} by Wafa Smart Tech. Fixed PKR pricing, 3 free demos, FBR-ready billing and 100% source-code ownership. WhatsApp {BRAND['phone_display']}.",
            f"{industry} in Pakistan: {service_short} from Wafa Smart Tech. Fixed PKR rates, 3 free demos, full code ownership. WhatsApp {BRAND['phone_display']}.",
            f"{service_short} for {industry.lower()} in Pakistan by Wafa Smart Tech. Fixed rates, free demo, full code. WhatsApp {BRAND['phone_display']}.",
        ], 155)
        secondary = [
            f"best {primary.lower()}",
            f"{industry.lower()} software Pakistan",
            f"{industry.lower()} automation Pakistan",
            f"custom {industry.lower()} software",
            f"{service_short} price Pakistan",
        ]
        hook = (f"{industry}: solves {pain}. Pakistan context — FBR POS/e-invoicing where relevant, "
                f"PRA/SRB/KPRA sales tax, JazzCash/EasyPaisa/Raast, Urdu/English UI and staff training.")
        out.append({
            "id": pid,
            "silo": 2,
            "silo_name": "Industry Verticals",
            "locale": "en-PK",
            "dir": "ltr",
            "slug": f"industries/{slug}",
            "url": f"/industries/{slug}.html",
            "canonical": f"{BRAND['domain']}/industries/{slug}.html",
            "hreflang_group": pid,
            "primary_keyword": primary,
            "secondary_keywords": secondary,
            "meta_title": title,
            "meta_description": desc,
            "local_context_hook": hook,
            "theme": "industry",
            "city": None,
            "industry": industry,
            "schema_types": ["Service", "LocalBusiness", "FAQPage"],
            "whatsapp_message": wa_en(primary),
            "internal_links": [
                "/services-directory.html",
                "/pricing.html",
                "/ai-agents.html",
                "/pos-billing-inventory-software-pakistan.html",
                "/contact.html",
            ],
        })
    return out


# ---------------------------------------------------------------------------
# SILO 3 — 35 KSA + UAE pages (ar-SA / ar-AE)
# ---------------------------------------------------------------------------
AR_CITIES = {
    "riyadh": ("الرياض", "ar-SA", "العليا، الملقا، حي الأعمال", "ZATCA", "مدى وSTC Pay وتابي وتمارا"),
    "jeddah": ("جدة", "ar-SA", "الروضة، الحمراء، طريق الملك", "ZATCA", "مدى وSTC Pay"),
    "dammam": ("الدمام", "ar-SA", "الفيصلية، الشاطئ، طريق الملك فهد", "ZATCA", "مدى وSTC Pay"),
    "khobar": ("الخبر", "ar-SA", "العقربية، الحزام الذهبي", "ZATCA", "مدى وSTC Pay"),
    "makkah": ("مكة المكرمة", "ar-SA", "العزيزية، الششة، المسفلة", "ZATCA", "مدى وSTC Pay"),
    "madinah": ("المدينة المنورة", "ar-SA", "قباء، العوالي، المنطقة المركزية", "ZATCA", "مدى وSTC Pay"),
    "jubail": ("الجبيل", "ar-SA", "الجبيل الصناعية، حي الفاتح", "ZATCA", "مدى وSTC Pay"),
    "tabuk": ("تبوك", "ar-SA", "العزيزية، حي الورود، المهرجان", "ZATCA", "مدى وSTC Pay"),
    "dubai": ("دبي", "ar-AE", "Business Bay، DIFC، ديرة", "FTA", "PayTabs وTelr وStripe"),
    "abu-dhabi": ("أبوظبي", "ar-AE", "المركزية، الخالدية، جزيرة الريم", "FTA", "PayTabs وTelr"),
    "sharjah": ("الشارقة", "ar-AE", "الخان، المجاز، الممزر", "FTA", "PayTabs وTelr"),
    "ajman": ("عجمان", "ar-AE", "الراشدية، النعيمية، كورنيش عجمان", "FTA", "PayTabs وTelr"),
}

AR_THEMES = {
    "web": {
        "primary": "تصميم مواقع إلكترونية في {city}",
        "service": "تصميم المواقع وتطوير المتاجر الإلكترونية",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "موقع بطيء لا يظهر في بحث جوجل ولا يحوّل الزوار إلى عملاء",
    },
    "erp": {
        "primary": "برنامج محاسبة ومخازن في {city}",
        "service": "برنامج المحاسبة والمخازن ونقاط البيع POS",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "الحسابات والمخزون موزعة على ملفات إكسل منفصلة بلا رؤية لحظية",
    },
    "zatca": {
        "primary": "برنامج الفوترة الإلكترونية ZATCA في {city}",
        "service": "الفوترة الإلكترونية المتوافقة مع المرحلة الثانية من ZATCA",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "فواتير غير متوافقة مع المرحلة الثانية من ZATCA وتعرض للغرامات",
    },
    "ai": {
        "primary": "وكلاء الذكاء الاصطناعي في {city}",
        "service": "وكلاء الذكاء الاصطناعي وأتمتة الواتساب والمكالمات",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "استفسارات واتساب ومكالمات كثيرة تضيع خارج ساعات العمل",
    },
    "travel": {
        "primary": "برنامج إدارة شركات السفر والعمرة في {city}",
        "service": "نظام إدارة الحجوزات والعمرة وشركات السفر",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "حجوزات يدوية وتسوية عمولات الوكلاء تستغرق ساعات",
    },
    "clinic": {
        "primary": "برنامج إدارة العيادات في {city}",
        "service": "نظام إدارة العيادات والمستشفيات والمواعيد",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "مواعيد مزدوجة وملفات مرضى ورقية وسوء متابعة",
    },
    "industrial": {
        "primary": "برنامج ERP للمصانع في {city}",
        "service": "نظام ERP للمصانع والإنتاج والمخازن",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "إنتاج ومخزون وتكاليف بلا تتبع لحظي على أرض المصنع",
    },
    "fta": {
        "primary": "برنامج الفوترة الإلكترونية في {city}",
        "service": "الفوترة الإلكترونية وإدارة ضريبة القيمة المضافة",
        "schema": ["Service", "LocalBusiness", "FAQPage"],
        "pain": "فواتير ضريبية غير متوافقة مع متطلبات FTA وضريبة الشركات",
    },
}

# (city_slug, theme) — 35 total
AR_ALLOC = [
    # KSA — 22
    ("riyadh", "web"), ("riyadh", "erp"), ("riyadh", "zatca"), ("riyadh", "ai"),
    ("jeddah", "web"), ("jeddah", "erp"), ("jeddah", "zatca"), ("jeddah", "ai"),
    ("dammam", "web"), ("dammam", "erp"), ("dammam", "zatca"),
    ("khobar", "web"), ("khobar", "ai"),
    ("makkah", "web"), ("makkah", "travel"), ("makkah", "ai"),
    ("madinah", "web"), ("madinah", "travel"),
    ("jubail", "industrial"), ("jubail", "zatca"),
    ("tabuk", "web"), ("tabuk", "ai"),
    # UAE — 13
    ("dubai", "web"), ("dubai", "erp"), ("dubai", "fta"), ("dubai", "ai"),
    ("abu-dhabi", "web"), ("abu-dhabi", "erp"), ("abu-dhabi", "ai"),
    ("sharjah", "web"), ("sharjah", "erp"), ("sharjah", "ai"),
    ("ajman", "web"), ("ajman", "erp"), ("ajman", "ai"),
]


def build_silo3():
    out = []
    for city_slug, theme in AR_ALLOC:
        city_ar, locale, districts, tax_body, gateways = AR_CITIES[city_slug]
        t = AR_THEMES[theme]
        primary = t["primary"].format(city=city_ar)
        pid = "ar-" + city_slug + "-" + theme
        title = fit([primary + " | وفا سمارت تك", primary], 60)
        desc = fit([
            f"{primary} من وفا سمارت تك: أسعار ثابتة، 3 نماذج مجانية، تسليم سريع، كود المصدر كامل ومتوافق مع {tax_body}. واتساب {BRAND['phone_display']}.",
            f"{t['service']} في {city_ar} مع وفا سمارت تك. أسعار ثابتة، 3 عروض مجانية، كود المصدر كامل. واتساب {BRAND['phone_display']}.",
            f"{t['service']} في {city_ar}: أسعار ثابتة، عرض تجريبي مجاني، دعم عربي. وفا سمارت تك — واتساب {BRAND['phone_display']}.",
        ], 155)
        secondary = [
            f"أفضل {t['service']} في {city_ar}",
            f"شركة {t['service']} {city_ar}",
            f"{t['service']} للشركات في {city_ar}",
            f"أسعار {t['service']} في {city_ar}",
            f"نظام {t['service']} {city_ar}",
        ]
        if locale == "ar-SA":
            hook = (f"{city_ar} ({districts}): متوافق مع المرحلة الثانية من ZATCA، ضريبة القيمة المضافة 15%، "
                    f"مدفوعات {gateways}، وواجهة عربية RTL ودعم فني بالعربية.")
        else:
            hook = (f"{city_ar} ({districts}): متوافق مع متطلبات FTA، ضريبة القيمة المضافة 5% وضريبة الشركات 9%، "
                    f"مدفوعات {gateways}، وواجهة عربية RTL.")
        out.append({
            "id": pid,
            "silo": 3,
            "silo_name": "Gulf Markets",
            "locale": locale,
            "dir": "rtl",
            "districts": districts,
            "tax_body": tax_body,
            "gateways": gateways,
            "slug": f"ar/{city_slug}/{theme}",
            "url": f"/ar/{city_slug}/{theme}.html",
            "canonical": f"{BRAND['domain']}/ar/{city_slug}/{theme}.html",
            "hreflang_group": pid,
            "primary_keyword": primary,
            "secondary_keywords": secondary,
            "meta_title": title,
            "meta_description": desc,
            "local_context_hook": hook,
            "theme": theme,
            "city": city_ar,
            "industry": None,
            "schema_types": t["schema"],
            "whatsapp_message": wa_ar(primary),
            "internal_links": [
                "/ar/index.html",
                "/services-directory.html",
                "/pricing.html",
                "/contact.html",
            ],
        })
    return out


# ---------------------------------------------------------------------------
# SILO 4 — 20 software-engineering guides & courses (EN + AR)
# ---------------------------------------------------------------------------
# (slug, locale, primary, angle, schema)
ENG_PAGES = [
    ("courses/ai-agent-development-course-pakistan", "en-PK", "AI Agent Development Course in Pakistan", "Build WhatsApp + voice AI agents with real projects and deployment.", ["Course", "FAQPage"]),
    ("courses/whatsapp-automation-course-pakistan", "en-PK", "WhatsApp Automation Course in Pakistan", "WhatsApp Cloud API, templates, chatbots and CRM handover.", ["Course", "FAQPage"]),
    ("courses/laravel-erp-development-course", "en-PK", "Laravel ERP Development Course", "Architect multi-module ERP with Laravel, MySQL and role-based access.", ["Course", "FAQPage"]),
    ("courses/nextjs-seo-course", "en-PK", "Next.js SEO Course", "App Router, metadata, Core Web Vitals and structured data for ranking.", ["Course", "FAQPage"]),
    ("courses/pos-hardware-setup-pakistan", "en-PK", "POS Hardware Setup Guide for Pakistan", "Thermal printers, cash drawers, barcode scanners and FBR POS setup.", ["Article", "HowTo", "FAQPage"]),
    ("courses/ai-voice-agent-development-course", "en-PK", "AI Voice Agent Development Course", "Telephony, speech-to-text, LLM prompts and call logging.", ["Course", "FAQPage"]),
    ("courses/full-stack-ai-bootcamp-pakistan", "en-PK", "Full-Stack AI Bootcamp in Pakistan", "React, Next.js, APIs and production AI agent deployment.", ["Course", "FAQPage"]),
    ("courses/react-dashboard-erp-course", "en-PK", "React Dashboard Course for ERP", "Build admin dashboards, charts, tables and auth for ERP products.", ["Course", "FAQPage"]),
    ("courses/php-mysql-pos-course", "en-PK", "PHP MySQL Course for POS Systems", "Billing, inventory, receipts and reporting with PHP and MySQL.", ["Course", "FAQPage"]),
    ("courses/whatsapp-cloud-api-course", "en-PK", "WhatsApp Cloud API Integration Course", "Meta Cloud API, webhooks, media messages and compliance.", ["Course", "FAQPage"]),
    ("courses/n8n-automation-course", "en-PK", "n8n Automation Course for Business", "Connect WhatsApp, Sheets, CRM and payments with n8n workflows.", ["Course", "FAQPage"]),
    ("courses/erp-architecture-course", "en-PK", "ERP Architecture Course", "Modules, data model, permissions, audit logs and scaling.", ["Course", "FAQPage"]),
    ("courses/fbr-pos-integration-guide", "en-PK", "FBR POS Integration Guide", "FBR invoice QR, POS ID registration and daily reporting.", ["Article", "HowTo", "FAQPage"]),
    ("ar/guides/mada-integration-guide", "ar-SA", "دليل ربط الدفع بمدى", "تكامل مدى و3-D Secure والاسترداد في المتاجر السعودية.", ["Article", "HowTo", "FAQPage"]),
    ("ar/guides/zatca-phase-2-integration", "ar-SA", "دليل تكامل الفوترة الإلكترونية ZATCA المرحلة الثانية", "XML وQR والتوقيع الرقمي والربط مع منصة فاتورة.", ["Article", "HowTo", "FAQPage"]),
    ("ar/guides/paytabs-integration-guide", "ar-AE", "دليل ربط الدفع مع PayTabs", "تكامل PayTabs وTelr و3-D Secure للمتاجر الإماراتية.", ["Article", "HowTo", "FAQPage"]),
    ("courses/clinic-management-system-build-guide", "en-PK", "Clinic Management System Build Guide", "Appointments, EMR, billing and AI reminders end to end.", ["Article", "HowTo", "FAQPage"]),
    ("courses/travel-umrah-portal-build-guide", "en-PK", "Travel and Umrah Portal Build Guide", "Packages, bookings, payments and agent commissions.", ["Article", "HowTo", "FAQPage"]),
    ("courses/ai-receptionist-build-guide", "en-PK", "AI Receptionist Build Guide", "24/7 WhatsApp and voice receptionist with human handover.", ["Article", "HowTo", "FAQPage"]),
    ("courses/multi-tenant-saas-course", "en-PK", "Multi-Tenant SaaS Course", "Tenant isolation, billing, onboarding and scaling on Next.js.", ["Course", "FAQPage"]),
]


def build_silo4():
    out = []
    for slug, locale, primary, angle, schema in ENG_PAGES:
        is_ar = locale.startswith("ar")
        pid = ("ar-eng-" if is_ar else "pk-eng-") + re.sub(r"[^a-z0-9]+", "-", slug.split("/")[-1]).strip("-")
        if is_ar:
            title = fit([primary + " | وفا سمارت تك", primary], 60)
            desc = fit([
                f"{primary} من وفا سمارت تك: دليل عملي بالعربية خطوة بخطوة مع أمثلة كود ومشروع تطبيقي. واتساب {BRAND['phone_display']}.",
                f"{primary}: دليل عملي من وفا سمارت تك بأمثلة كود ومشروع كامل. واتساب {BRAND['phone_display']}.",
            ], 155)
            secondary = [
                f"{primary} 2026",
                f"شرح {primary}",
                f"تكامل {primary}",
                f"دليل {primary}",
                f"مثال {primary}",
            ]
            hook = (f"{angle} السعودية/الإمارات: ZATCA/FTA، مدى/PayTabs، واجهة عربية RTL وأمثلة كود جاهزة.")
            wa = wa_ar(primary)
        else:
            title = fit([primary + " | Wafa Smart Tech", primary], 60)
            desc = fit([
                f"{primary} from Wafa Smart Tech: step-by-step lessons, real code and a deployable project. WhatsApp {BRAND['phone_display']}.",
                f"{primary}: practical, project-based training by Wafa Smart Tech. Real code and deployment. WhatsApp {BRAND['phone_display']}.",
                f"Learn {primary.lower()} with Wafa Smart Tech. Real projects, code reviews and deployment. WhatsApp {BRAND['phone_display']}.",
            ], 155)
            secondary = [
                f"{primary.lower()} 2026",
                f"{primary.lower()} fee",
                f"{primary.lower()} syllabus",
                f"best {primary.lower()}",
                f"{primary.lower()} online",
            ]
            hook = (f"Pakistan: {angle} FBR/PRA/SRB context where relevant, JazzCash/EasyPaisa/Raast, "
                    f"Urdu/English instruction and freelance/agency career tracks.")
            wa = wa_en(primary)
        out.append({
            "id": pid,
            "silo": 4,
            "silo_name": "Engineering and Courses",
            "locale": locale,
            "dir": "rtl" if is_ar else "ltr",
            "angle": angle,
            "slug": slug,
            "url": f"/{slug}.html",
            "canonical": f"{BRAND['domain']}/{slug}.html",
            "hreflang_group": pid,
            "primary_keyword": primary,
            "secondary_keywords": secondary,
            "meta_title": title,
            "meta_description": desc,
            "local_context_hook": hook,
            "theme": "course",
            "city": None,
            "industry": None,
            "schema_types": schema,
            "whatsapp_message": wa,
            "internal_links": [
                "/web-development-course-pakistan.html",
                "/services-directory.html",
                "/contact.html",
            ],
        })
    return out


def main():
    pages = build_silo1() + build_silo2() + build_silo3() + build_silo4()

    # integrity checks
    assert len(build_silo1()) == 30, len(build_silo1())
    assert len(build_silo2()) == 25, len(build_silo2())
    assert len(build_silo3()) == 35, len(build_silo3())
    assert len(build_silo4()) == 20, len(build_silo4())
    assert len(pages) == 110, len(pages)

    ids = [p["id"] for p in pages]
    urls = [p["url"] for p in pages]
    primaries = [p["primary_keyword"].lower() for p in pages]
    assert len(set(ids)) == 110, "duplicate id"
    assert len(set(urls)) == 110, "duplicate url"
    assert len(set(primaries)) == 110, "duplicate primary keyword"

    over_title = [p["id"] for p in pages if len(p["meta_title"]) > 60]
    over_desc = [p["id"] for p in pages if len(p["meta_description"]) > 155]
    if over_title:
        print("WARN title>60:", over_title)
    if over_desc:
        print("WARN desc>155:", [(i, len(p["meta_description"])) for i, p in [(p["id"], p) for p in pages] if len(p["meta_description"]) > 155])

    doc = {
        "brand": BRAND,
        "generated_by": "seo-programmatic/scripts/build_master_plan.py",
        "version": "1.0.0",
        "total_pages": len(pages),
        "silos": {
            "1": {"name": "Pakistan Cities", "count": len(build_silo1()), "locale": "en-PK", "prefix": "/locations/"},
            "2": {"name": "Industry Verticals", "count": len(build_silo2()), "locale": "en-PK", "prefix": "/industries/"},
            "3": {"name": "Gulf Markets", "count": len(build_silo3()), "locale": "ar-SA / ar-AE", "prefix": "/ar/"},
            "4": {"name": "Engineering and Courses", "count": len(build_silo4()), "locale": "en-PK / ar", "prefix": "/courses/ and /ar/guides/"},
        },
        "pages": pages,
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=2)
    print("wrote", OUT, "pages:", len(pages))


if __name__ == "__main__":
    main()
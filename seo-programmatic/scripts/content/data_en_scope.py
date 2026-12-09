# -*- coding: utf-8 -*-
"""Genuine expansion sections for EN pages (Silo 1, 2, 4).
Each item: (title, 1-2 sentence factual body). No filler, no invented facts.
"""

# Silo 1 — per-theme "what the build includes" (4 items each)
EN_THEME_SCOPE = {
    "web": [
        ("The pages your business needs", "Home, services, about, contact and the pages the business needs to sell — built as real pages with real content, not placeholders."),
        ("WhatsApp ordering built in", "Order and enquiry flows that land on your WhatsApp with the customer, item and total in the first message."),
        ("SEO and schema included", "Titles, meta, structured data and clean URLs configured per page so search and AI engines read the site correctly."),
        ("Free domain and hosting, year one", "Domain registered in your name and shared hosting for the first year, wired and secured with auto-renewing SSL."),
    ],
    "erp": [
        ("Modules built in delivery order", "The core modules ship in the order your business needs them first, each with its own dated milestone in the written quote."),
        ("The reports the owner reads", "Cash position, top sellers, stock movement and staff performance on one screen, viewable from a phone each morning."),
        ("Data migration, reconciled with you", "Existing ledgers, stock and customer lists are imported line by line and reconciled with your team before go-live."),
        ("A written manual and training", "Staff are trained in Urdu/English and get a written manual, so the system runs after we leave."),
    ],
    "pos": [
        ("The counter flow, first", "Billing, barcode and receipt layout are built around your counter's actual items and peak hours, not a generic demo."),
        ("Stock that moves on every sale", "Every sale deducts stock automatically; purchases and adjustments are logged so the shelf and the screen agree."),
        ("FBR-ready invoice structure", "The invoice format follows FBR POS requirements where your business is covered, with the POS ID wiring included in scope."),
        ("Hardware setup at cost", "Thermal printer, scanner and cash drawer are selected and installed at cost price — no margin added on hardware."),
    ],
    "ai": [
        ("The knowledge base, built with you", "Prices, services, hours, locations and your top questions are captured in a structured knowledge base you own."),
        ("24/7 front on WhatsApp and phone", "The agent answers in Urdu, English and Roman Urdu around the clock, on your own business number."),
        ("Handoff rules that protect sales", "Urgent and high-value conversations transfer to a human with a summary, so the sale is not lost in the bot."),
        ("The daily operator report", "Leads captured, bookings made, escalations and misses arrive on WhatsApp each morning — the operator view, not a log."),
    ],
}

# Silo 2 — universal "what the build includes" for industry systems (all 25 verticals)
EN_INDUSTRY_SCOPE = [
    ("Modules in the order your work needs them", "The core modules ship in the order your workflow needs them first, each with its own dated milestone in the written quote — nothing is discovered mid-project."),
    ("The reports the owner actually reads", "The numbers that drive decisions — cash, stock, receivables or performance — on one screen, viewable from a phone each morning, not a monthly PDF."),
    ("Your data, migrated and reconciled", "Existing records are imported line by line and reconciled with your team before go-live, so day one starts from real numbers, not an empty system."),
    ("Training in Urdu/English and a written manual", "Your staff are trained in the language they work in, and get a written manual — the system keeps running after we leave."),
]

# Silo 4 — delivery details (EN courses & guides)
EN_COURSE_DELIVERY = [
    ("How the classes run", "Live online from anywhere in Pakistan or the Gulf, or on-campus on Lahore-Sharqpur Road. Recordings are shared after every class, and you can ask between sprints on WhatsApp."),
    ("The project you take home", "The course ends with deployed work in your portfolio: real code, a live link or a running system — the same standard we hold on client builds."),
    ("How fees work", "The fee for your track is fixed and written before the first class, with the schedule and milestones in the same message. No surprise module fees after you start."),
]

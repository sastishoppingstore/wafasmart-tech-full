# -*- coding: utf-8 -*-
"""Pricing tier sets used by Silo 1 (via themes) and Silo 2 (via tier_key).
Only approved published rates: 14,000 / 20,000 / 25,000 PKR + Custom.
"""

TIER_SETS = {
    "website": [
        ("Business Pro Website", "PKR 14,000",
         ["Full website with on-page SEO and schema", "Free domain and shared hosting for 1 year",
          "WhatsApp ordering, gallery and contact forms", "Mobile-first, tested on 4G"]),
        ("E-Commerce / Booking Portal", "PKR 20,000",
         ["Product catalog, cart and order management", "COD + JazzCash, EasyPaisa and Raast ordering",
          "Courier handoff sheet (TCS/Leopards/Call)", "Daily order report on WhatsApp"]),
        ("Website + Management Panel", "PKR 20,000",
         ["Role-based admin: orders, records, reports", "Content you can edit without developers",
          "Backup and security hardening included", "30 days of free post-launch support"]),
    ],
    "software": [
        ("Core System (per module)", "PKR 20,000",
         ["Start with the module your business needs most", "Role-based logins for your staff",
          "Daily and monthly reports on one screen", "Built in 2–4 weeks per module"]),
        ("Two-Module Bundle", "PKR 25,000",
         ["Two core modules on one data set and one login", "WhatsApp alerts for the events that matter",
          "Urdu/English staff training included", "Written manual and 30 days of support"]),
        ("Full Multi-Module Build", "Custom",
         ["All modules: records, billing, staff, reports", "Custom dashboards for the owner",
          "Dated milestones and a fixed total before start", "Full source-code handover at the end"]),
    ],
    "pos": [
        ("Counter POS (1 terminal)", "PKR 20,000",
         ["Fast billing, barcode support, thermal receipts", "Stock deducted automatically on every sale",
          "FBR-ready invoice structure", "Daily sales close report"]),
        ("POS + Inventory", "PKR 25,000",
         ["Everything in Counter, plus purchase and stock management", "Expiry and low-stock alerts",
          "Supplier and batch tracking", "Multi-shop comparison reports"]),
        ("Multi-Outlet POS", "Custom",
         ["All outlets on one central dashboard", "Central stock transfer between outlets",
          "Owner app: sales on your phone, any time", "Cashier roles with permissions"]),
    ],
    "ai": [
        ("AI WhatsApp Agent", "PKR 25,000",
         ["Answers enquiries 24/7 in Urdu/English/Roman Urdu", "Qualifies the lead and books the appointment",
          "Handoff to your human when it is a big deal", "Daily lead summary report"]),
        ("AI Voice Receptionist", "PKR 25,000",
         ["Answers phone calls day and night", "Answers your top questions from your data",
          "Call summaries on WhatsApp", "Transfers urgent calls to you"]),
        ("Full Automation Bundle", "Custom",
         ["WhatsApp agent + voice receptionist + internal alerts", "Automated follow-ups for every lead",
          "Reports: missed leads, response times, bookings", "Monthly tuning included"]),
    ],
}

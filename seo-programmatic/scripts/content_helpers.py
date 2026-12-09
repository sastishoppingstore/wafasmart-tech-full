# -*- coding: utf-8 -*-
"""Common helpers for content builders (all 4 silos)."""

def cmp_wafa():
    return [
        ("Starting price", "Published fixed rate, written before we start", "Quoted per project — often rises mid-build", "Retainer-heavy; quotes take weeks"),
        ("Demo before you pay", "3 free demo designs on your own brand", "Rarely offered; portfolio only", "Sometimes — on a long sales cycle"),
        ("Source code", "100% handover, yours in your name", "Usually held by the freelancer", "Often licensed, not owned"),
        ("Delivery commitment", "Dated milestones in the written quote", "Depends on one person's schedule", "Phases, but with change-order risk"),
        ("Support after launch", "30 days free + WhatsApp-first", "Often none after handover", "Paid support contracts only"),
    ]

def steps_default(local_note):
    return [
        ("Discovery on WhatsApp", "You message your requirement; we reply with a written scope and the fixed rate for your build type. " + local_note),
        ("3 free demo designs", "You see working designs on your own brand before paying anything — that is the rule, not an exception."),
        ("Build in weekly sprints", "Front end and integrations first, then data and reports, with a live preview link you open from your phone each week."),
        ("QA + compliance pass", "Security hardening, mobile testing, SEO and schema checks, plus the market's compliance checks where they apply."),
        ("Launch + handover", "Hosting, analytics and the full source code handed over to you, plus 30 days of free support."),
    ]

def cta_default(heading, primary, city):
    where = (" in " + city) if city else ""
    return (heading,
            "Send your requirement on WhatsApp — the fixed quote, the delivery date and the free demo come back in minutes. "
            "If the build is not right for your business" + where + ", we will say so.")

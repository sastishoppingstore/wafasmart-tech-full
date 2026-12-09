# -*- coding: utf-8 -*-
"""Silo 4 course content — part 3 of 4."""

C3 = {
"n8n-automation-course": {
  "label": "n8n Automation Course for Business",
  "blurb": "Connect WhatsApp, Google Sheets, CRM and payments with n8n workflows — the practical automation businesses actually run after hours.",
  "lessons": ["n8n fundamentals: nodes, workflows and self-hosting", "WhatsApp triggers: new message, new lead, new order", "Google Sheets, CRM and the data layer between tools", "Payments and webhooks: when money moves, the workflow runs", "Error handling, retries and monitoring in production"],
  "outcomes": ["You build working n8n workflows from a blank canvas", "You wire WhatsApp messages into leads, sheets and orders", "You connect payments and webhooks so money triggers work", "You handle errors, retries and monitoring properly", "You self-host n8n securely for a business", "You deliver a finished automation for a real business"],
  "pains": ["Automation tutorials that never touch real business tools", "No error handling — it breaks silently", "No self-hosting or security coverage"],
  "faqs": [
    ("Do I need coding experience for n8n?", "Basic comfort with JSON and the idea of an API is enough; n8n is visual-first and the course focuses on building working business flows."),
    ("Will I automate a real business process?", "Yes — the course builds flows like new-lead intake, order handoff and daily reporting, ending with a finished automation for a real business."),
    ("Is n8n free to use?", "n8n has a free self-hosted option the course covers, along with the security steps that make it safe to run for a business."),
    ("Can I sell automations to businesses after this?", "Yes — the final module covers scoping and pricing business automations in Pakistan, which is a growing service line."),
    ("Is the course online or in Lahore?", "Live online from anywhere in Pakistan or the Gulf, or on-campus in Lahore, with recordings after every class."),
  ],
  "cta": ("Start the n8n course", "Message us on WhatsApp for the syllabus, schedule and the fixed fee — the fee is written before the first class."),
},
"erp-architecture-course": {
  "label": "ERP Architecture Course",
  "blurb": "The thinking behind ERP systems: modules, data model, permissions, audit logs and the scaling decisions that separate a tool from a product.",
  "lessons": ["Module boundaries: what belongs where and why", "The data model: entities, relationships and the ledger", "Permissions, roles and multi-tenant design", "Audit logs and the trust layer of a business system", "Scaling: performance, queues and the deployment shape"],
  "outcomes": ["You draw module boundaries that survive a growing business", "You design a data model with a correct ledger at its core", "You build role-based permissions and multi-tenant isolation", "You add audit trails that make the system defensible", "You make scaling and deployment decisions with confidence", "You scope real ERP projects from first principles"],
  "pains": ["ERPs built as one giant blob", "Permissions added as an afterthought", "No audit layer — disputes are unresolvable"],
  "faqs": [
    ("Is this a coding course or an architecture course?", "It is architecture-first with enough implementation to make it concrete — you will build the data model and key patterns, not just diagrams."),
    ("Do I need to know a specific framework?", "No — the concepts are framework-neutral, with examples in the Laravel/PHP and Node stacks most teams in Pakistan actually use."),
    ("Will I be able to scope an ERP project?", "Yes — the course maps directly to how modules are priced and scheduled, so you can quote a real project from the architecture."),
    ("Is it online or in Lahore?", "Live online from anywhere in Pakistan or the Gulf, or on-campus in Lahore, with recordings after every class."),
    ("How is this different from the Laravel ERP course?", "The Laravel ERP course builds the system in one stack; this course teaches the architecture that makes any stack produce a product, not a prototype."),
  ],
  "cta": ("Start the ERP architecture course", "Message us on WhatsApp for the syllabus, schedule and the fixed fee — the fee is written before the first class."),
},
"fbr-pos-integration-guide": {
  "label": "FBR POS Integration Guide",
  "blurb": "What FBR POS actually requires in Pakistan: POS ID registration, the invoice QR, daily reporting and the integration points, explained step by step.",
  "lessons": ["Who is covered: sectors, thresholds and the current rules", "POS ID registration with FBR, step by step", "The invoice QR: structure, content and placement", "Data reporting: the daily summary and the portal", "Integration points: how a POS system meets each requirement"],
  "outcomes": ["You know exactly whether your business is covered", "You complete POS ID registration without confusion", "You generate the correct invoice QR from your system", "You produce the daily reporting FBR expects", "You map each requirement to a real integration point", "You keep the system compliant as the rules update"],
  "pains": ["Rules that are quoted differently by every vendor", "QR and reporting that do not match FBR's spec", "No integration map — requirements stay abstract"],
  "faqs": [
    ("Is FBR POS mandatory for my business?", "It applies to defined sectors and thresholds; the guide walks through the current coverage so you can check your business against the actual rules."),
    ("What exactly is the invoice QR?", "The guide explains the QR's structure, what data it carries and where it appears on the invoice, against FBR's published specification."),
    ("How do I register a POS ID?", "Step by step: the documents, the FBR portal, the device and outlet details, and the follow-up steps after submission."),
    ("Does the guide cover the software side?", "Yes — the integration points module maps each requirement (QR, daily report, data format) to where it is implemented in a POS system."),
    ("Is this a course or a document?", "Both: a structured guide you can follow, and a course format for teams that want to walk through it with the instructor."),
  ],
  "cta": ("Get the FBR POS guide", "Message us on WhatsApp for the guide, schedule and the fixed fee — we also build the POS integration if you want it done."),
},
"clinic-management-system-build-guide": {
  "label": "Clinic Management System Build Guide",
  "blurb": "How a clinic system is built end to end: appointments, patient records, billing and the AI reminders that cut no-shows — the full map, module by module.",
  "lessons": ["The clinic data model: patients, visits, prescriptions, bills", "Appointments and the no-show problem, solved with reminders", "Patient records: the file that follows the patient", "Billing: fees, packages and payment reminders", "The AI layer: reception, reminders and escalation"],
  "outcomes": ["You design the clinic data model from first principles", "You build appointments with confirmation and reminders", "You structure patient records that scale across visits", "You implement billing with fees, packages and reminders", "You add the AI reception and escalation layer", "You map the build to a real delivery plan and quote"],
  "pains": ["Clinic software that is a generic form builder", "No reminder layer — no-shows stay high", "No path from the idea to a delivered system"],
  "faqs": [
    ("Is this a build or a course?", "A build guide: the full map of a clinic system, module by module, with the delivery plan you would follow to actually build it."),
    ("Does it cover the AI part?", "Yes — the reception, reminder and escalation layer is a full module, because that is where clinics recover their no-show revenue."),
    ("Can a small team build from this guide?", "The guide is structured for a small team: each module has a scope, a data model and a delivery order, so work can be scheduled realistically."),
    ("Is it specific to Pakistan clinics?", "It is built around the workflows Pakistani clinics run — Urdu/English, WhatsApp-first reminders, fee and package billing in local practice."),
    ("Do you also build clinic systems?", "Yes — this guide is the same structure we deliver as a build; if you want the system built, we scope it against this map on WhatsApp."),
  ],
  "cta": ("Get the clinic system guide", "Message us on WhatsApp for the guide, schedule and the fixed fee — or ask for the system to be built for your clinic."),
},
}

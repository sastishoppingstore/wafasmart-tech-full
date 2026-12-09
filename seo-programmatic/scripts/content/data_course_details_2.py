# -*- coding: utf-8 -*-
"""Silo 4 EN — per-course depth: part 2 (6 courses)."""

D2 = {
"full-stack-ai-bootcamp-pakistan": {
  "audience": "For developers with basic coding who want to become production-ready across the full stack plus AI in one focused bootcamp. Complete beginners are pointed to the web development course first.",
  "project": "You ship a complete product: a React/Next.js front end, an API and data layer, and a live AI agent on a real number — deployed, monitored, and in your portfolio.",
  "modules": [
    "You build a production front end with React and Next.js: routing, data fetching and the state that keeps it fast.",
    "You design the API, auth and data layer that holds real users and real records, not a demo dataset.",
    "You add the AI layer: an agent on a real WhatsApp number and phone, grounded on the product's own data.",
    "You wire the plumbing — databases, queues, background jobs — so the product behaves under real usage.",
    "You deploy safely: the pipeline, monitoring, rollback, and the first week of watching real usage.",
  ],
},
"react-dashboard-erp-course": {
  "audience": "For React developers who want to build the admin dashboards that ERP and SaaS products live on. Comfortable with components, props and hooks is the entry point.",
  "project": "You build a full admin dashboard: layout, auth, data tables with real pagination and filters, live charts and admin forms. It is structured to become a real ERP module you can reuse.",
  "modules": [
    "You set the dashboard architecture: layout, routing and role-based auth as the foundation, not an afterthought.",
    "You build data tables that survive real data — pagination, filters, search and bulk actions that do not break past 50 rows.",
    "You render charts from live data without jank, and pick the numbers an owner actually reads.",
    "You manage state across connected screens cleanly, so a change in one panel updates the rest correctly.",
    "You build the admin forms that survive real user input: validation, editing and the confirmations that prevent mistakes.",
  ],
},
"php-mysql-pos-course": {
  "audience": "For PHP developers and business owners who want a POS in the stack most Pakistani counters already run on. Basic PHP and SQL help; the course builds the fundamentals as it goes.",
  "project": "You build a working counter system: billing with split and partial payments, inventory that moves on every sale, correct receipts on the thermal printer, and the daily close report the owner trusts.",
  "modules": [
    "You design the POS data model: items, stock, sales and shifts, and the ledger that ties them together.",
    "You build the billing engine: the cart, payments, split and partial, and the edge cases a real counter hits.",
    "You generate the receipt and wire it to the thermal printer, verifying every field prints correctly.",
    "You manage inventory: purchases, adjustments and stock counts that reconcile with the shelf.",
    "You write the daily close report — cash, card, digital and tax — that the owner reads every morning.",
  ],
},
"whatsapp-cloud-api-course": {
  "audience": "For developers and agency owners who need the official Meta Cloud API, done properly and compliantly. No prior API experience is required; basic comfort with code is.",
  "project": "You connect a business number to the official Cloud API and build a working integration: incoming messages through webhooks, outgoing text and media, approved templates, and the scaling layer. The integration is deliverable to a client.",
  "modules": [
    "You set up the Meta Cloud API account, verify the business and connect the number without unofficial middleware.",
    "You build the webhook: receiving, validating the signature and handling incoming messages securely.",
    "You send text, media, buttons and approved templates, and handle each response state correctly.",
    "You pass business verification and keep the number safe under Meta's rules and usage windows.",
    "You scale it: rate limits, queues, retries and the monitoring that keeps delivery reliable.",
  ],
},
"n8n-automation-course": {
  "audience": "For developers and business operators who want to automate real business processes with n8n. Basic comfort with JSON and the idea of an API is enough — n8n is visual-first.",
  "project": "You build working automations for a real business: new-lead intake from WhatsApp, order handoff, and a daily report — self-hosted, error-handled, and monitored. The finished automation is yours to deliver.",
  "modules": [
    "You learn n8n from a blank canvas: nodes, workflows, and how to self-host it securely for a business.",
    "You build WhatsApp triggers: new message, new lead, new order, and the actions each one fires.",
    "You connect the data layer — Google Sheets, a CRM — so the automation has somewhere to land the result.",
    "You wire payments and webhooks so that when money moves, the workflow runs on its own.",
    "You add error handling, retries and monitoring so it does not break silently in production.",
  ],
},
"erp-architecture-course": {
  "audience": "For developers and technical leads who want to design business software that survives a growing company. Framework-neutral, with examples in the stacks Pakistani teams actually use.",
  "project": "You design an ERP from first principles: the module boundaries, the data model with a correct ledger, role-based permissions, the audit layer, and the scaling plan. You can scope and quote a real ERP project from it.",
  "modules": [
    "You draw module boundaries that survive a growing business, and decide what data crosses each one.",
    "You design the data model with a correct ledger at its core, so the numbers hold when the business scales.",
    "You build role-based permissions and multi-tenant isolation that do not leak between clients.",
    "You add the audit trail that makes the system defensible when a dispute or an auditor appears.",
    "You make the scaling and deployment decisions with confidence: performance, queues and the shape of the release.",
  ],
},
}

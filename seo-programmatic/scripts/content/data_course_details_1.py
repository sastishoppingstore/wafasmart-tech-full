# -*- coding: utf-8 -*-
"""Silo 4 EN — per-course depth: audience, project, module expansions (2 sentences each)."""

D1 = {
"ai-agent-development-course-pakistan": {
  "audience": "For developers and technical business owners who want to build and sell AI agents, not just chat with them. Basic comfort with one programming language is the only entry requirement.",
  "project": "You deploy a WhatsApp agent on a real business number, grounded on real business content, with a voice companion and human handoff. The deployment, the prompts and the code are yours to show a client the next day.",
  "modules": [
    "An agent is a loop: a prompt, tools, memory and guardrails. You build the loop from scratch and see where each part fails when removed.",
    "You create the Meta Cloud account, register the number, send and receive your first message and set the webhook that starts everything.",
    "Voice is the same loop with telephony and speech attached. You connect a phone line, wire speech-to-text and build the pause-and-answer rhythm that keeps calls calm.",
    "You take a real business's prices and FAQ and structure it so the agent answers from it, with a fallback that admits it does not know instead of inventing.",
    "You test against a question list, watch the first real conversations and tune the prompts. Then you write the monitoring routine that tells you when it drifts.",
  ],
},
"whatsapp-automation-course-pakistan": {
  "audience": "For developers, agency owners and business operators who want WhatsApp automation that is compliant and theirs to own. No prior API experience is needed, only basic comfort with code.",
  "project": "You automate a real business number: a chatbot that answers and books, timed follow-ups for cold leads, and a daily lead report. The number, the bot and the code are handed to you at the end.",
  "modules": [
    "You set up the official Cloud API, verify the business and connect a number without the unofficial tools that risk the account.",
    "Webhooks are where messages arrive. You build the receiver, validate the signature and route each message to the right flow.",
    "You design a flow that answers, qualifies and books — the same flow Pakistani clinics and shops actually pay for.",
    "Broadcasts and follow-ups have rules: template approval, usage windows, opt-out handling. You implement each and keep the number safe.",
    "You wire the bot's output into a Google Sheet or management system so the lead lands somewhere a human can act on it the same hour.",
  ],
},
"laravel-erp-development-course": {
  "audience": "For PHP/Laravel developers who want to move from site building to business software. You should be comfortable writing PHP; the course builds the large-system patterns on top.",
  "project": "You build the core modules of a real ERP: the data model, role-based access, audit logs, the owner's reports and a safe deployment. The result is a working module set, structured the way production ERPs are structured.",
  "modules": [
    "An ERP is modules with boundaries. You draw the boundaries for a real business, decide what data crosses them, and design the data model around it.",
    "Large Laravel systems live on services, jobs and queues. You restructure a naive app into that shape and see the difference under load.",
    "You build role-based access and audit logs as first-class features, so every entry is dated, owned and checkable when a dispute appears.",
    "The screens owners read are built from the data model, not from a dashboard template. You write the cash, stock and performance views.",
    "You handle migrations, backups and a deployment you can roll back — the operations layer that separates a demo from a product.",
  ],
},
"nextjs-seo-course": {
  "audience": "For React developers whose sites do not rank and do not know why. Basic React is the entry point; the SEO and performance layers are the course.",
  "project": "You take a Next.js site to the line where it is technically ready to rank: correct metadata, passing Core Web Vitals, valid structured data, and a programmatic page system. You verify all of it in Search Console, not in a dashboard guess.",
  "modules": [
    "The App Router decides what gets served and when. You build routes and layouts the way search engines expect to read them.",
    "You configure titles, descriptions, Open Graph and hreflang per route with the metadata API, so every page tells the engines what it is.",
    "LCP, CLS and INP are measured on the real site. You find the offenders in the waterfall and fix them, then re-measure until they pass.",
    "You add Service, FAQ and Course structured data and validate it, because this is the layer AI engines quote from.",
    "You build a page system from a data source — the programmatic pattern — with the canonical and duplicate rules that keep it safe.",
  ],
},
"pos-hardware-setup-pakistan": {
  "audience": "For business owners buying their first POS hardware, and for technicians who set it up for clients. It is a hands-on guide, not a theory course.",
  "project": "You configure a working counter: printer with the correct receipt layout, scanner paired across product types, cash drawer and the FBR POS wiring where it applies. You leave with a written setup sheet for the counter.",
  "modules": [
    "You compare hardware tiers against a real Pakistani counter budget and choose the set that fits the volume, not the showroom.",
    "You set up the thermal paper, the driver and the receipt layout, then print a live invoice and verify every field.",
    "You pair USB and Bluetooth scanners, test across barcode types and set the counter's quick keys for the top sellers.",
    "You connect the cash drawer and the card-plus-COD flow, so the end-of-day split matches what actually happened.",
    "You register the POS ID, generate the invoice QR and run the daily reporting path, checking each step against the FBR requirement.",
  ],
},
"ai-voice-agent-development-course": {
  "audience": "For developers who want to add voice to their agent work, and for business owners who want a 24/7 receptionist they actually understand. Basic API comfort helps; telephony experience is not required.",
  "project": "You put a voice agent on a live phone number that answers in Urdu, English and Roman Urdu, answers from your own content and hands urgent calls to a human with a summary. The call logs are yours to review and improve.",
  "modules": [
    "You draw the loop: telephony in, speech-to-text, the model, speech out — and see the latency budget each hop gets.",
    "You set up the calling platform, port or buy the number, and make the first two-way call through your own pipeline.",
    "You configure speech-to-text for the three registers Pakistani callers actually use and test with real recorded calls.",
    "You write prompts for calls: short answers, calm pacing, one question at a time. You hear the difference live.",
    "You define the handoff rules — which calls transfer, what the human sees before transfer — and test the transfer end to end.",
  ],
},
}

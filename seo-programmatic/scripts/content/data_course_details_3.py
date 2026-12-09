# -*- coding: utf-8 -*-
"""Silo 4 — per-page depth: part 3 (5 EN guides + 3 AR guides)."""

D3 = {
"fbr-pos-integration-guide": {
  "audience": "For business owners who need to know exactly what FBR POS requires, and for the developers who will implement it. It is a structured guide you can follow, and a course format for teams.",
  "project": "You map your business against the current coverage rules, complete the POS ID registration steps, and produce the invoice QR and daily reporting from your system — each requirement tied to a concrete integration point.",
  "modules": [
    "You check who is covered: the sectors, the thresholds and the current rules, applied to your business specifically.",
    "You walk the POS ID registration: the documents, the FBR portal, the device and outlet details, and the follow-up after submission.",
    "You learn the invoice QR: its structure, the data it carries and where it sits on the invoice, against FBR's published spec.",
    "You build the daily reporting path: the summary, the portal submission and the records you must keep.",
    "You map each requirement to an integration point in a POS system, so the build has a checklist, not a guess.",
  ],
},
"clinic-management-system-build-guide": {
  "audience": "For clinic owners who want to understand the system before buying it, and for the small teams that will build it. It is the full map, module by module, with the delivery plan attached.",
  "project": "You get the complete structure of a clinic system: the data model, the appointment and reminder flow that cuts no-shows, the patient record, billing and the AI reception layer — ordered for a real delivery plan.",
  "modules": [
    "You design the clinic data model: patients, visits, prescriptions and bills, and the relationships between them.",
    "You build appointments with confirmation and automatic reminders — the layer that actually reduces no-shows.",
    "You structure the patient record that follows the patient across visits, searchable in seconds.",
    "You implement billing: fees, packages and payment reminders that recover the due without the awkward call.",
    "You add the AI layer: the reception, the reminders and the escalation rules, with the daily report on top.",
  ],
},
"travel-umrah-portal-build-guide": {
  "audience": "For travel and Umrah agencies that want to understand the portal before they build it, and for the teams that will build it. It is the full structure from requirement to launch.",
  "project": "You get the complete portal structure: the data model for packages, bookings and agents, the booking flow with deposits and installments, the payment reconciliation, and the per-passenger document tracking — with the delivery order.",
  "modules": [
    "You design the portal data model: packages, bookings, passengers and agents, and how they relate.",
    "You build the booking flow: availability, deposits and installments, the way Umrah groups actually pay.",
    "You wire the payments: COD, bank, JazzCash/EasyPaisa and the daily reconciliation that keeps the money straight.",
    "You automate agent commission per trip, so the end-of-trip reconciliation is a report, not a week of work.",
    "You track documents and visas per passenger, so nothing is missing when the group boards.",
  ],
},
"ai-receptionist-build-guide": {
  "audience": "For business owners deciding whether an AI receptionist fits them, and for the teams that will build one. It is the complete structure with the delivery plan, including the free demo before any build.",
  "project": "You get the full structure of a 24/7 receptionist: the WhatsApp and voice front, the knowledge base built from real content, the intent routing, the handoff rules that protect the sale, and the daily operator report.",
  "modules": [
    "You design the receptionist architecture: the WhatsApp front, the voice front and the shared brain behind both.",
    "You build the knowledge base from the business's real content, structured so the agent answers instead of guesses.",
    "You set the intent routing: what the bot answers and what goes to a human, decided in the first exchange.",
    "You implement the handoff and escalation rules that protect the sale when a call or message is urgent.",
    "You build the daily report: leads, bookings, escalations and misses — the operator view, not a raw log.",
  ],
},
"multi-tenant-saas-course": {
  "audience": "For production web developers who want to build a SaaS that serves many businesses safely. Production web development experience is the baseline; the multi-tenant layer is the course.",
  "project": "You build a SaaS module with real tenant isolation, cross-tenant auth, billing with plans and subscriptions, and an onboarding flow — structured to serve real tenants without leaking data between them.",
  "modules": [
    "You design tenant isolation: the data model, the boundaries and the test that proves one tenant cannot see another.",
    "You build cross-tenant authentication and role management that stays correct as tenants and roles grow.",
    "You implement billing: plans, subscriptions and the money model that keeps the revenue ledger straight.",
    "You create the onboarding flow that makes a tenant stay, because first-run is where churn starts.",
    "You plan the scaling and deployment architecture: data, performance and the release shape for many tenants.",
  ],
},
}

# Arabic integration guides — depth (audience, project, 5 module lines)
AR_D = {
"mada-integration-guide": {
  "audience": "للمطورين وأصحاب المتاجر في المملكة الذين يريدون ربط الدفع ببطاقات مدى بشكل صحيح وآمن. لا يشترط خبرة سابقة في بوابات الدفع؛ يشرح الدليل كل خطوة.",
  "project": "تربط متجرك بمدى عبر مزود مرخّص: الإعداد، الـ 3-D Secure، صفحة الدفع الآمنة، معالجة الردود والاسترداد والتسوية اليومية. التسليم متجر يعمل بالبطاقات فعليًا.",
  "modules": [
    "تُعدّ حساب التاجر والمزود المرخّص، وتُوثّق المتطلبات البنكية للسعودية خطوة بخطوة.",
    "تفعّل الـ 3-D Secure وتضبط التحقق من البطاقة لتقليل الرفض وحماية التاجر والمشتري.",
    "تبني صفحة الدفع الآمنة وتربطها بالسلة مع تشفير المعايير المطلوبة.",
    "تعامل مع كل حالات الرد برمجياً: نجاح، فشل، استثناء، وحالات ما بين الدفع والتأكيد.",
    "تنفّذ الاسترداد والتقارير اليومية والتسوية، وهي أكثر النقاط التي تُخطأ في الربط.",
  ],
},
"zatca-phase-2-integration": {
  "audience": "للمطوريين وأصحاب الأعمال المشمولين بالمرحلة الثانية من ZATCA. الدليل يشرح المتطلبات ثم ينفذها خطوة بخطوة مع أمثلة كود.",
  "project": "تتكامل مع المرحلة الثانية: توليد XML بالتواصفة، التوقيع الرقمي SHA-256، رمز QR، الإرسال للمنصة والاحتفاظ. التسليم نظام فواتير متوافق مع اختبارات ZATCA.",
  "modules": [
    "تفهم متطلبات المرحلة الثانية وحدود التكامل المباشر وغير المباشر حسب حجم ونوع النشاط.",
    "تولّد فاتورة XML مطابقة لمواصفة ZATCA حقلًا بحقل.",
    "تطبّق التوقيع الرقمي SHA-256 بشكل صحيح على كل فاتورة.",
    "تولّد رمز QR بالمحتوى المطلوب وتضعه في مكانه الصحيح على الفاتورة.",
    "ترسل الفاتورة للمنصة وتحفظها وفق متطلبات الأرشفة مع التسوية اليومية.",
  ],
},
"paytabs-integration-guide": {
  "audience": "للمطورين وأصحاب المتاجر في الإمارات الذين يريدون ربط الدفع عبر PayTabs بشكل صحيح وآمن. يشرح الدليل الإعداد والـ 3-D Secure ومعالجة الردود والاسترداد.",
  "project": "تربط متجرك بـ PayTabs: الإعداد، الـ 3-D Secure للبطاقات الإماراتية، صفحة الدفع، معالجة الردود والاسترداد والتقارير. التسليم متجر يعمل بالدفع فعليًا في الإمارات.",
  "modules": [
    "تُعدّ حساب التاجر مع PayTabs وتوثّق المتطلبات البنكية للإمارات.",
    "تفعّل الـ 3-D Secure وتضبط التحقق لتقليل الرفض.",
    "تبني صفحة الدفع الآمنة وتربطها بالسلة.",
    "تعامل مع كل حالات الرد برمجياً: نجاح، فشل، استثناء.",
    "تنفّذ الاسترداد والتقارير اليومية والتسوية.",
  ],
},
}

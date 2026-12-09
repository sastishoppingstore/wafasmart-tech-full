# -*- coding: utf-8 -*-
# -*- coding: utf-8 -*-
"""Silo 4 course content — part 4 of 4 (5 EN + 3 AR guides)."""

C4 = {
"travel-umrah-portal-build-guide": {
  "label": "Travel and Umrah Portal Build Guide",
  "blurb": "How a travel and Umrah booking portal is built: packages, bookings, payments and agent commissions — the full map from requirement to launch.",
  "lessons": ["The portal data model: packages, bookings, passengers, agents", "Booking flow: availability, deposits and installments", "Payments: COD, bank, JazzCash/EasyPaisa and the reconciliation", "Agent commissions and the reconciliation report", "Documents and visas: tracking per passenger to departure"],
  "outcomes": ["You design the portal data model for real travel operations", "You build the booking flow with deposits and installments", "You wire payments and the daily money reconciliation", "You automate agent commission per trip", "You track documents and visas per passenger", "You map the build to a delivery plan with dated milestones"],
  "pains": ["Travel portals that cannot handle installments", "Commission reconciliation by hand at the end of every trip", "Documents tracked in a spreadsheet that breaks at peak"],
  "faqs": [
    ("Is this a course or a build guide?", "A build guide: the full structure of a travel/Umrah portal, module by module, with the delivery order you would follow to build it."),
    ("Does it cover the payment side for Pakistan?", "Yes — COD, bank transfer, JazzCash and EasyPaisa with the daily reconciliation, which is where most portals lose accuracy."),
    ("Can it handle Umrah group bookings?", "Group and per-seat allocation, agent attribution and per-passenger documents are all in the data model, so group Umrah flows are covered."),
    ("Do you also build these portals?", "Yes — this guide is the structure we deliver as a build; we scope a portal against this map on WhatsApp with a fixed rate."),
    ("Is it online or in Lahore?", "Live online from anywhere in Pakistan or the Gulf, or on-campus in Lahore, with recordings after every session."),
  ],
  "cta": ("Get the travel portal guide", "Message us on WhatsApp for the guide, schedule and the fixed fee — or ask for the portal to be built for your agency."),
},
"ai-receptionist-build-guide": {
  "label": "AI Receptionist Build Guide",
  "blurb": "How a 24/7 AI receptionist is built: the WhatsApp and voice front, the knowledge base, the handoff rules and the daily report — end to end.",
  "lessons": ["The receptionist architecture: WhatsApp, voice and the shared brain", "Building the knowledge base from your real content", "Intent routing: what the bot answers vs what goes to a human", "Handoff and escalation: the rules that protect the sale", "The daily report: leads, bookings, misses and next actions"],
  "outcomes": ["You design the receptionist architecture for a real business", "You build a knowledge base from real business content", "You set intent routing so only real work reaches a human", "You implement handoff and escalation that protect sales", "You read the daily report like an operator, not a log", "You map the build to a delivery plan with a live demo first"],
  "pains": ["Chatbots that trap the customer in a loop", "No handoff — the sale dies with the bot", "No report — nobody knows what was lost"],
  "faqs": [
    ("Is this a course or a build guide?", "A build guide: the complete structure of a 24/7 AI receptionist, with the delivery plan including the free demo before any build."),
    ("Does it cover both WhatsApp and voice?", "Yes — both fronts share one knowledge base, and the guide covers the handoff between them and to a human."),
    ("How is the knowledge base built?", "From the business's real content: prices, services, hours, locations and the top questions — structured so the agent answers, not guesses."),
    ("What does the daily report show?", "Leads captured, bookings made, conversations escalated, misses and the next actions — the operator view, not a raw log."),
    ("Do you build receptionists for businesses?", "Yes — this guide is the structure we deliver; you get a free demo receptionist on a test number before committing."),
  ],
  "cta": ("Get the receptionist guide", "Message us on WhatsApp for the guide, schedule and the fixed fee — the demo receptionist is free to test first."),
},
"multi-tenant-saas-course": {
  "label": "Multi-Tenant SaaS Course",
  "blurb": "Build a SaaS that serves many businesses safely: tenant isolation, billing, onboarding and scaling on Next.js — the architecture that makes it a product.",
  "lessons": ["Tenant isolation: the models and the boundaries", "Authentication and roles across tenants", "Billing: plans, subscriptions and the money model", "Onboarding: the first-run that makes a tenant stay", "Scaling: data, performance and the deployment shape"],
  "outcomes": ["You design tenant isolation that does not leak data", "You build cross-tenant auth and role management", "You implement billing with plans and subscriptions", "You create an onboarding flow that reduces churn", "You plan the scaling and deployment architecture", "You ship a SaaS module that serves real tenants"],
  "pains": ["Tenant data leaking between customers", "Billing added as an afterthought", "Onboarding that loses the tenant before week one"],
  "faqs": [
    ("Do I need SaaS experience to join?", "Production web development experience is the baseline; the course builds the multi-tenant layer on top of skills you already have."),
    ("Is tenant isolation covered properly?", "It is the first module: the data model, the boundaries and the testing that proves one tenant cannot see another."),
    ("Which stack does the course use?", "Next.js for the front end and a production back end pattern; the architecture lessons carry to other stacks as well."),
    ("Will I have something to show?", "You ship a working SaaS module with real tenant isolation and billing — a portfolio piece that demonstrates product thinking."),
    ("Is it online or in Lahore?", "Live online from anywhere in Pakistan or the Gulf, or on-campus in Lahore, with recordings after every class."),
  ],
  "cta": ("Start the SaaS course", "Message us on WhatsApp for the syllabus, schedule and the fixed fee — the fee is written before the first class."),
},
}

# Arabic integration guides (Silo 4, ar)
AR_GUIDES = {
"mada-integration-guide": {
  "label": "دليل ربط الدفع بمدى",
  "blurb": "دليل عملي بالعربية لربط متجرك في المملكة بمدي: إعداد البوابة، الـ 3-D Secure، المعالجة والاسترداد — خطوة بخطوة مع أمثلة كود.",
  "lessons": ["إعداد حساب البوابة والتجار مع مزود المدفوعات", "إعداد الـ 3-D Secure وتفعيل التحقق من بطاقة مدى", "بناء صفحة الدفع الآمنة وربطها بالسلة", "معالجة الردود: نجاح، فشل، استثناء", "الاسترداد والتسويات اليومية"],
  "outcomes": ["تربط متجرك بمدي عبر مزود مدفوعات مرخّص", "تفعّل الـ 3-D Secure بشكل صحيح لتقليل الرفض", "تبني صفحة دفع آمنة متوافقة مع معايير PCI", "تعامل مع كل حالات الرد برمجياً", "تنفّذ الاسترداد والتسوية اليومية بثقة", "تسلّم متجرًا جاهزاً لقبول الدفع ببطاقات مدى"],
  "pains": ["ربط غير صحيح يقود لرفض معاملات", "لا فهم للـ 3-D Secure فتفقد الثقة", "لا تسوية يومية واضحة"],
  "faqs": [
    ("هل أحتاج حساب بنكي في السعودية؟", "نعم — يحتاج التاجر حسابًا تجاريًا لدى بنك سعودي ليتم ربطه عبر مزود المدفوعات المرخّص، والدليل يوضح المتطلبات خطوة بخطوة."),
    ("ما الـ 3-D Secure ولماذا هو مهم؟", "نظام تحقق إضافي يقي التاجر والمشتري من الاحتيال ويقلل رفض المعاملات؛ يشرح الدليل تفعيله وضبطه في المتجر."),
    ("هل الدليل يشمل الاسترداد؟", "نعم — خطوات الاسترداد آليًا والتسوية اليومية، وهي من أكثر نقاط الربط التي تُخطأ."),
    ("هل يمكنكم بناء الربط لمتجري؟", "نعم — الدليل هو نفسه البنية التي نسلّمها كخدمة؛ نربط متجرك بمدى ونسلّمه جاهزًا مع التسوية اليومية."),
    ("هل الدعم بالعربية؟", "نعم — الدعم الفني بالعربية، والدليل مكتوب بالعربية مع أمثلة كود جاهزة."),
  ],
  "cta": ("احصل على دليل مدى", "راسلنا على واتساب للحصول على الدليل والجدول والسعر الثابت — الربط نفسه متاح كخدمة."),
},
"zatca-phase-2-integration": {
  "label": "دليل تكامل الفوترة الإلكترونية ZATCA المرحلة الثانية",
  "blurb": "دليل عملي بالعربية لتكامل نظامك مع المرحلة الثانية من ZATCA: إنشاء الفاتورة XML، التوقيع الرقمي، الـ QR، والإرسال والتسوية.",
  "lessons": ["متطلبات المرحلة الثانية: الاندماج المباشر والرقمية", "بنية الفاتورة XML كما تحددها ZATCA", "التوقيع الرقمي SHA-256 وكيف يُطبَّق", "الـ QR Code على الفاتورة: المحتوى والموقع", "الإرسال إلى المنصة والاحتفاظ والتسوية"],
  "outcomes": ["تفهم متطلبات المرحلة الثانية وتطبقها على نظامك", "تولّد فاتورة XML متوافقة مع مواصفة ZATCA", "تطبّق التوقيع الرقمي بشكل صحيح", "تولّد الـ QR على الفاتورة بالمحتوى المطلوب", "تُرسل الفاتورة للمنصة وتحفظها وفق المتطلبات", "تسلّم نظام فوترة متوافقًا مع المرحلة الثانية"],
  "pains": ["فواتير لا تطابق مواصفة ZATCA", "لا فهم للتوقيع الرقمي والـ QR", "لا أرشفة ولا تسوية صحيحة"],
  "faqs": [
    ("من يلزمه التكامل مع المرحلة الثانية؟", "المشتركون في المرحلة الثانية من ZATCA حسب حجم الأعمال ونوع النشاط؛ يوضح الدليل الحدود ومتى ينتقل النظام من التكامل غير المباشر إلى المباشر."),
    ("ما شكل الفاتورة المطلوبة؟", "فاتورة XML بمواصفة محددة، مع توقيع رقمي SHA-256 ورمز QR يحمل بيانات الفاتورة، ويشرح الدليل كل حقل من الحقول."),
    ("هل أحتاج خبير أمان للتوقيع؟", "الدليل يشرح التوقيع الرقمي خطوة بخطوة مع أمثلة كود، بحيث يمكن مطور النظام تنفيذه دون الحاجة لخبير أمان منفصل."),
    ("هل يمكنكم بناء التكامل لنظامنا؟", "نعم — ننفّذ التكامل الكامل مع المرحلة الثانية لنظام الفوترة أو ERP الخاص بك، ونسلّمه متوافقًا مع اختبارات ZATCA."),
    ("هل الدعم والفوترة بالعربية؟", "نعم — الدعم الفني بالعربية، والنظام يعمل بواجهة عربية مع دعم RTL كامل."),
  ],
  "cta": ("احصل على دليل ZATCA", "راسلنا على واتساب للحصول على الدليل والجدول والسعر الثابت — التكامل نفسه متاح كخدمة."),
},
"paytabs-integration-guide": {
  "label": "دليل ربط الدفع مع PayTabs",
  "blurb": "دليل عملي بالعربية لربط متجرك في الإمارات مع PayTabs: الإعداد، الـ 3-D Secure، حالات الرد والاسترداد — خطوة بخطوة مع أمثلة كود.",
  "lessons": ["إعداد حساب التاجر مع PayTabs", "ربط السلة وبناء صفحة الدفع", "تفعيل الـ 3-D Secure للبطاقات الإماراتية", "معالجة الردود: نجاح، فشل، استثناء", "الاسترداد والتقارير والتسوية"],
  "outcomes": ["تربط متجرك مع PayTabs بشكل صحيح", "تفعّل الـ 3-D Secure لتقليل الرفض", "تبني صفحة دفع آمنة ومتوافقة", "تعامل مع كل حالات الرد برمجياً", "تنفّذ الاسترداد والتقارير اليومية", "تسلّم متجرًا جاهزًا لقبول الدفع في الإمارات"],
  "pains": ["ربط غير صحيح يقود لرفض الدفعات", "لا فهم لحالات الرد فتضيع مبيعات", "لا استرداد ولا تسوية واضحة"],
  "faqs": [
    ("هل أحتاج حسابًا تجاريًا في الإمارات؟", "نعم — يحتاج التاجر حسابًا لدى بنك إماراتي أو عبر مزود المدفوعات ليتم ربطه بـ PayTabs، والدليل يوضح المتطلبات."),
    ("ما الـ 3-D Secure في PayTabs؟", "طبقة تحقق إضافية للبطاقات تقي من الاحتيال وتقلل الرفض؛ يشرح الدليل تفعيله وضبطه في المتجر."),
    ("هل الدليل يشمل الاسترداد؟", "نعم — خطوات الاسترداد والتقارير اليومية والتسوية، وهي أكثر نقاط الربط خطئًا."),
    ("هل يمكنكم بناء الربط لمتجري؟", "نعم — الدليل هو نفس البنية التي نسلّمها كخدمة؛ نربط متجرك بـ PayTabs ونسلّمه جاهزًا مع التسوية."),
    ("هل الدعم بالعربية؟", "نعم — الدعم الفني بالعربية، والدليل مكتوب بالعربية مع أمثلة كود جاهزة."),
  ],
  "cta": ("احصل على دليل PayTabs", "راسلنا على واتساب للحصول على الدليل والجدول والسعر الثابت — الربط نفسه متاح كخدمة."),
},
}

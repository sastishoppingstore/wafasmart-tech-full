# -*- coding: utf-8 -*-
"""Build content JSON for Silo 3 (KSA/UAE Arabic) and Silo 4 (courses/guides)."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "content"))
from data_ar_cities import CITY_NAME as AR_CITY, CITY_COLOR as AR_CITY_COLOR, KSA_TIERS, UAE_TIERS
from data_ar_themes import THEMES as AR_THEMES
from data_ar_scope import AR_THEME_SCOPE
from data_courses_1 import C1
from data_courses_2 import C2
from data_courses_3 import C3
from data_courses_4 import C4, AR_GUIDES
from data_course_details_1 import D1 as CD1
from data_course_details_2 import D2 as CD2
from data_course_details_3 import D3 as CD3, AR_D
from data_en_scope import EN_COURSE_DELIVERY
from data_ar_scope import AR_GUIDE_DELIVERY
from data_ar_assurance_1 import AR_ASSURANCE_1
from data_ar_assurance_2 import AR_ASSURANCE_2
from data_ar_general import AR_GENERAL_EXPANSION
from data_ar_guide_expansion import AR_GUIDE_EXPANSION

AR_ASSURANCE = {}; AR_ASSURANCE.update(AR_ASSURANCE_1); AR_ASSURANCE.update(AR_ASSURANCE_2)

COURSE_DETAILS = {}; COURSE_DETAILS.update(CD1); COURSE_DETAILS.update(CD2); COURSE_DETAILS.update(CD3)

WST = "Wafa Smart Tech"
WST_AR = "وفا سمارت تك"
WA = "+92 324 6627054"

AR_SVC_SHORT = {
    "web": "تصميم المواقع والمتاجر",
    "erp": "برنامج المحاسبة والمخازن POS",
    "zatca": "الفوترة الإلكترونية ZATCA",
    "ai": "وكلاء الذكاء الاصطناعي وأتمتة واتساب",
    "travel": "نظام إدارة السفر والعمرة",
    "clinic": "نظام إدارة العيادات",
    "industrial": "نظام ERP للمصانع",
    "fta": "الفوترة الإلكترونية وضريبة القيمة المضافة",
}

# Per-theme market note (added to the intro for AR pages)
AR_MARKET_NOTE = {
    "web": "في {city}، القرار يتخذ على الهاتف: الزائر يفتح الموقع من جواله، يقارن خلال دقائق، ويراسل عبر واتساب. لذلك يكون الموقع سريعًا وواضحًا وبممر مباشر إلى واتساب أو الطلب — لا صفحات زينة بلا مسار.",
    "erp": "أنظمة المحاسبة والمخازن في {city} تُبنى على سير العمل الفعلي: الفوترة، المخزون، الذمم والإقفال الشهري. نرسم سير العمل أولًا ثم نهيّئ الوحدات عليه، حتى تكون الأرقام مصدرًا واحدًا بدل ملفات متعددة.",
    "zatca": "المرحلة الثانية من ZATCA ليست خيارًا للتجار المشمولين بل التزام: فاتورة XML موقّعة ورمز QR وإرسال للمنصة. الفجوة تُرصد قبل أن تصبح غرامة، ويُختبر كل مسار (إصدار، إلغاء، تصحيح) قبل التسليم.",
    "ai": "في {city}، معظم الاستفسارات تصل في المساء، والعرض الذي يرد في الثواني الأولى هو العرض الذي يكسب العميل. الوكيل يجيب بالعربية والإنجليزية على مدار الساعة، ويحوّل العاجل إلى بشرٍ مع ملخص.",
    "travel": "موسم العمرة والسفر في {city} لا يرحم الخطأ: المقاعد، الوثائق، العمولات والأقساط تتداخل، وكل تأخير يكلف رحلة أو سمعة. النظام يحوّل هذا التعقيد إلى شاشة واحدة صباحية.",
    "clinic": "إيراد العيادة في {city} يبدأ بالموعد: الموعد المحجوز والمتذكّر هو الإيراد، والمقعد الفارغ خسارة. الجدولة والتذكير وسجل المريض يتحدّون في نظام واحد بالعربية.",
    "industrial": "البيئة الصناعية في {city} تُدار بالأرقام اللحظية: الإنتاج، المخزون، الخامات والتكاليف. النظام يتابع كل طلب من الحجز إلى الشحن، حتى يصبح الجواب على «أين هذا الطلب؟» مباشرًا.",
    "fta": "متطلبات FTA في {city} واضحة لكن تطبيقها المختلف: فواتير ضريبية صحيحة، إقرارات جاهزة، وهيكل أرقام يدعم ضريبة الشركات. الفجوات تُعالج قبل الموعد لا بعده.",
}

COURSES = {}; COURSES.update(C1); COURSES.update(C2); COURSES.update(C3); COURSES.update(C4)

def feat_title(o):
    """Short feature title from an outcome sentence."""
    s = o.strip()
    if s.lower().startswith("you "):
        s = s[4:]
    part = s.split(",")[0].split(" — ")[0].strip().rstrip(".")
    return part[:58]


def need_block(p, is_ar):
    """Prerequisites / setup items for courses and integration guides."""
    if is_ar:
        return {
            "title": "ما تحتاجه قبل البدء",
            "items": [
                ("وصول إلى النظام", "وصول مطور إلى نظام الفوترة أو المتجر الذي سيتم ربطه، أو بيئة تطوير تجريبية مماثلة."),
                ("حسابات البوابة", "حساب التاجر لدى مزود المدفوعات أو منصة ZATCA حسب الدليل، مع الصلاحيات الاختبارية."),
                ("جهاز ومتصفح", "جهاز يعمل VS Code ومتصفح حديث، واتصال إنترنت مستقر للجلسات المباشرة."),
            ],
        }
    return {
        "title": "What you need before you start",
        "items": [
            ("A working laptop", "A laptop that runs VS Code and a modern browser, with a stable internet connection for the live sessions."),
            ("Basic entry point", "The entry skill for the track (stated on the syllabus); where the track starts from fundamentals, we build it up as we go."),
            ("Access where it matters", "Where the course or guide deploys something real — a number, a store or a system — you need the access to it, and we help you set it up in the first session."),
        ],
    }

def cmp_ar():
    return [
        ("السعر", "سعر ثابت معلَن، مكتوب قبل البدء", "يُقدَّر لكل مشروع — وغالبًا يرتفع", "عقود سنوية؛ الاقتباس يأخذ أسابيع"),
        ("نماذج قبل الدفع", "3 نماذج تصميم مجانية على علامتك", "نادرًا؛ معرض أعمال فقط", "أحيانًا — في دورة مبيعات طويلة"),
        ("كود المصدر", "تسليم 100% باسمك", "يبقى غالبًا لدى المستقل", "ترخيص غالبًا، لا ملكية"),
        ("الالتزام بالمواعيد", "مواعيد موقوتة في العرض المكتوب", "تعتمد على جدول شخص واحد", "مراحل — لكن مع مخاطر التعديلات"),
        ("الدعم بعد الإطلاق", "30 يوم مجاني + دعم واتساب", "غالبًا لا شيء بعد التسليم", "عقود دعم مدفوعة فقط"),
    ]

def build_silo3(p, out):
    t = AR_THEMES[p["theme"]]
    city = AR_CITY[p["slug"].split("/")[1]]
    locale = p["locale"]
    districts = p.get("districts", "")
    tax = p.get("tax_body", "ZATCA")
    gateways = p.get("gateways", "مدى وSTC Pay")
    tiers = KSA_TIERS if locale == "ar-SA" else UAE_TIERS
    cf = "SAR 1,199" if locale == "ar-SA" else "AED 1,999"
    if p["theme"] == "erp":
        cf = "SAR 3,499" if locale == "ar-SA" else "AED 3,499"
    if p["theme"] == "industrial":
        cf = "SAR 9,999" if locale == "ar-SA" else "AED 9,999"
    t2 = dict(t)
    t2["price_from"] = cf
    # Arabic price tiers with labels
    tier_rows = [
        {"tier": tiers["starter"][1], "price": tiers["starter"][0],
         "includes": ["موقع أو نظام أساسي على جدول الأسعار المعلَن", "تصميم سريع ومتجاوب مع الجوال", "دعم واتساب بالعربية"]},
        {"tier": tiers["pro"][1], "price": tiers["pro"][0],
         "includes": ["نسخة احترافية مع SEO مبدئي", "3 نماذج تصميم مجانية قبل البدء", "تسليم كامل للكود"]},
        {"tier": tiers["enterprise"][1], "price": tiers["enterprise"][0],
         "includes": ["نظام مخصص متعدد الوحدات", "مواعيد موقوتة وإجمالي ثابت قبل البدء", "تدريب الطاقم ودعم 30 يومًا"]},
    ]
    if "ai" in tiers:
        tier_rows[1]["includes"].append("وحدات أتمتة وذكاء اصطناعي عند الحاجة")
    aeo = (
        f"تختار شركات {city} {AR_SVC_SHORT[p['theme']]} من {WST_AR}: أسعار ثابتة تبدأ من {cf}، "
        f"3 نماذج مجانية قبل البناء، وتسليم كامل لكود المصدر. التسليم على أسبوعيات برابط معاينة مباشر، "
        f"والامتثال لمتطلبات {tax} ضمن النطاق. راسلنا واتساب {WA}."
    )
    intro = (
        f"{AR_CITY_COLOR[p['slug'].split('/')[1]]} "
        f"{AR_MARKET_NOTE[p['theme']].format(city=city)} "
        f"{WST_AR} تبني {t['service']} لعملاء {city} بفريق يعمل بالعربية، "
        f"وعرض تجريبي مجاني على بيانات مشابهة لبياناتك قبل أي التزام."
    )
    _fmt = lambda s: s.format(city=city, districts=districts, tax=tax, gateways=gateways, service=t["service"])
    feats = [(_fmt(a), _fmt(b)) for a, b in t["features"]]
    pains = [(_fmt(a), _fmt(b)) for a, b in t["pains"]]
    steps = [(a, b.format(city=city, districts=districts, tax=tax, gateways=gateways)) for a, b in t["steps"]]
    price_intro = t["price_intro"].format(city=city, price_from=cf, aecom=tiers["ai"][0] if "ai" in tiers else tiers["enterprise"][0])
    faqs = ar_faqs(p, t, city, tax, gateways, cf, locale)
    out[p["id"]] = {
        "h1": p["primary_keyword"], "aeo_answer": aeo, "intro": intro,
        "pains": [{"problem": a, "solution": b} for a, b in pains],
        "features": [{"title": a, "desc": b} for a, b in feats],
        "comparison": {"columns": [WST_AR, "مستقل", "وكالة كبيرة"], "rows": cmp_ar()},
        "process": [{"step": a, "desc": b} for a, b in steps],
        "pricing": tier_rows,
        "pricing_note": price_intro + " " + t["process_note"],
        "faqs": [{"q": a, "a": b} for a, b in faqs],
        "cta": ("جاهز تبدأ في " + city + "؟",
                "أرسل طلبك عبر واتساب — الاقتباس الثابت وموعد التسليم والعرض المجاني تعود إليك خلال دقائق. "
                "إذا لم يكن النظام مناسبًا لمشروعك في " + city + "، سنعلمك بذلك."),
        "internal_links": [{"label": l.split("/")[-1].replace(".html", ""), "href": l} for l in p["internal_links"]],
        "schema": {"service_type": t["service"], "area": city},
        "local_block": {"title": f"كيف نخدم {city}", "text": p["local_context_hook"],
                        "note": "الفريق يعمل بالعربية، والدعم على واتساب بالعربية، والفوترة بالريال السعودي أو الدرهم الإماراتي حسب السوق."},
        "scope": {"title": "ماذا يشمل البناء",
                  "items": [{"title": a, "desc": b.format(city=city, districts=districts, tax=tax, gateways=gateways, service=t["service"])}
                            for a, b in AR_THEME_SCOPE[p["theme"]]]},
        "assurance": {"title": "ما الذي يميز هذا البناء",
                      "items": [{"title": a, "desc": b} for a, b in AR_ASSURANCE[p["theme"]]]},
        "delivery": AR_GENERAL_EXPANSION,
    }

def ar_faqs(p, t, city, tax, gateways, cf, locale):
    svc = t["service"]
    cur = "ريال سعودي (SAR)" if locale == "ar-SA" else "درهم إماراتي (AED)"
    return [
        (f"هل تخدمون عملاء في {city}؟",
         f"نعم — نخدم {city} من فريقنا مع إدارة المشروع عبر واتساب، ورابط معاينة مباشر كل أسبوع، "
         f"وزيارات عند الحاجة للقاء أو الإعداد أو التسليم. معظم عملاء {city} يبدأون بعرض مجاني مبني على علامتهم التجارية."),
        (f"هل يتوافق النظام مع متطلبات {tax}؟",
         f"نعم — الفوترة والتقارير مبنية على متطلبات {tax} السارية، ونوضح نطاق الامتثال في العرض المكتوب "
         f"قبل البدء حتى لا يكون هناك أي افتراض."),
        (f"هل يدعم النظام {gateways}؟",
         f"نعم — الدفعات والطلبات مربوطة مع {gateways} وبنية دفع آمنة، وإعداد البوابة ضمن نطاق البناء وليس فاتورة منفصلة."),
        (f"ما العملة والفوترة في {city}؟",
         f"الفوترة تتم بـ{cur} على جدول الأسعار المعلَن، والسعر المكتوب هو السعر النهائي — لا مفاجآت بعد الاتفاق."),
        (f"كم التكلفة ومتى التسليم؟",
         f"أسعار ثابتة معلنة: تبدأ هذه الخدمة من {cf}. النطاق القياسي يتم على أسبوعيات بمواعيد موقوتة في العرض المكتوب؛ "
         f"الرقم الذي نقتبه على واتساب هو الرقم في الفاتورة، وترى العرض المجاني قبل أي التزام."),
    ]

def build_silo4(p, out):
    slug = p["slug"]
    is_ar = p["dir"] == "rtl"
    if is_ar:
        c = AR_GUIDES[slug.split("/")[-1]]
        aeo = (
            f"دليل {c['label']} من {WST_AR}: خطوات عملية بالعربية مع أمثلة كود جاهزة، يغطي الإعداد والتكامل "
            f"والحالات الحدّية والتسوية اليومية. الدليل متاح كوثيقة أو كدورة مباشرة، وننفذ التكامل نفسه كخدمة "
            f"بسعر ثابت مكتوب قبل البدء مع تسليم كامل لكود المصدر. راسلنا واتساب {WA} للاقتباس والجدول."
        )
        intro = c["blurb"] + " مكتوب للعربية، مبني على مشاريع فعلية نُسلّمها في السعودية والإمارات."
        lessons = c["lessons"]
        outcomes = c["outcomes"]
        pains = c["pains"]
        faqs = c["faqs"]
        cta = c["cta"]
        price_note = ("السعر ثابت ومكتوب قبل البدء. الدليل متاح كوثيقة منفصلة أو كدورة مباشرة مع المدرب؛ "
                      "والتكامل نفسه متاح كخدمة تسليم كامل للكود.")
        local_note = "النطاق: السعودية والإمارات — ZATCA/FTA، مدى/PayTabs، واجهة عربية RTL وأمثلة كود جاهزة."
        area = "Saudi Arabia / UAE"
        st = c["label"]
    else:
        c = COURSES[slug.split("/")[-1]]
        aeo = (
            f"{c['label']} from {WST}: project-based training where you finish with deployed work in your "
            f"portfolio. Live online from Pakistan or the Gulf, or on-campus in Lahore, with a fixed written "
            f"fee and 30-day WhatsApp support. WhatsApp {WA} for the syllabus and schedule."
        )
        intro = (
            f"{c['blurb']} The course is project-based: you leave with deployed work in your portfolio, "
            f"the patterns that survive real clients, and a clear path to take on paid projects in Pakistan's market."
        )
        lessons = c["lessons"]
        outcomes = c["outcomes"]
        pains = c["pains"]
        faqs = c["faqs"]
        cta = c["cta"]
        price_note = ("Fees follow the published course rate card (from PKR 8,000 for beginner tracks up to "
                      "PKR 30,000 for the 12-week full-stack course). The fee for your track is fixed and "
                      "written before the first class.")
        local_note = ("Pakistan delivery: live online from anywhere in the country or the Gulf, or on-campus on "
                      "Lahore-Sharqpur Road; instruction in English and Roman Urdu, with the freelance and "
                      "agency career tracks built in.")
        area = "Pakistan"
        st = c["label"]
        det = COURSE_DETAILS[slug.split("/")[-1]]
        audience = det["audience"]
        project = det["project"]
        module_descs = det["modules"]
        scope_title = "Who the course is for and what you finish with"
        scope_items = [
            ("Who it is for", audience),
            ("What you finish with", project),
        ] + list(EN_COURSE_DELIVERY)
    if is_ar:
        det = AR_D[slug.split("/")[-1]]
        audience = det["audience"]
        project = det["project"]
        module_descs = det["modules"]
        scope_title = "لمن هذا الدليل وماذا تنتهي به"
        scope_items = [
            ("لمن هذا الدليل", audience),
            ("ماذا تنتهي به", project),
        ] + list(AR_GUIDE_DELIVERY)
    # features = 6 outcomes, process = 5 lessons (expanded), pains = 3
    feats = [{"title": feat_title(o), "desc": o.rstrip('.')} for o in outcomes]
    sols = (["الدورة تعالج هذا مباشرة: الوحدة مبنية على المشكلة نفسها، مع مشروع حقيقي تنجزه في النهاية.",
             "نبني هذه الفجوة في المنهج — الخطوة نفسها وحدة كاملة وليست نصيحة عابرة.",
             "تنهي الدورة والقطعة الناقصة تعمل في محفظتك، لا مجرد شرح."] if is_ar else
            ["The course fixes this directly: the module is built around the problem, with a real project you deploy at the end.",
             "We build the gap into the syllabus — the exact step is a full module, not a tip.",
             "You finish with the missing piece working in your own portfolio, not just explained."])
    out[p["id"]] = {
        "h1": p["primary_keyword"], "aeo_answer": aeo, "intro": intro,
        "pains": [{"problem": pr, "solution": so} for pr, so in zip(pains, sols)],
        "features": feats,
        "comparison": {"columns": ([WST_AR, "دروس مكتوبة ذاتية", "دورة فيديو طويلة"] if is_ar
                                   else [WST, "Self-taught tutorials", "Long video course"]),
                       "rows": (
                           [("المشروع الذي تأخذه معك", "مشروع حقيقي منشور يعمل في ملفك", "لقطات شاشة كحد أقصى", "فيديو لا بناء"),
                            ("الملاءمة للسوق", "مبني لواقع النشر في باكستان/السعودية/الإمارات", "عام وغالبًا غير محلي", "عام"),
                            ("الرسوم", "ثابتة ومكتوبة قبل أول حصة", "متغيرة وغالبًا تُكتشف متأخرًا", "اشتراك أو ثابتة"),
                            ("الدعم", "واتساب أولًا بين الوحدات", "منتدى فقط", "بريد، بطيء"),
                            ("مسار المهنة", "تسعير المشاريع المستقلة والوكالات يُشرح في الوحدة الأخيرة", "غير مغطى", "غير مغطى")]
                           if is_ar else [
                            ("Project you take home", "A deployed, working project in your portfolio", "Screenshots at best", "A video, not a build"),
                            ("Market fit", "Built for Pakistan/KSA/UAE deployment realities", "Generic, rarely local", "Generic"),
                            ("Fee", "Fixed and written before the first class", "Varies, often discovered late", "Subscription or fixed"),
                            ("Support", "WhatsApp-first between sprints", "Forum only", "Email, slow"),
                            ("Career path", "Freelance/agency scoping taught in the final module", "Not covered", "Not covered"),
                       ])},
        "process": [{"step": ("الوحدة " if is_ar else "Module ") + str(i + 1),
                     "desc": l + ". " + module_descs[i]} for i, l in enumerate(lessons)],
        "scope": {"title": scope_title, "items": [{"title": a, "desc": b} for a, b in scope_items]},
        "need": need_block(p, is_ar),
        **({"expansion": {"title": "عمق الدليل: من الإعداد إلى التسوية",
                          "items": [{"title": a, "desc": b}
                                    for a, b in AR_GUIDE_EXPANSION[slug.split("/")[-1]]]}}
           if is_ar else {}),
        "pricing": [
            {"tier": "مباشر أونلاين" if is_ar else "Live online",
             "price": "حسب بطاقة أسعار الدورات" if is_ar else "Per the course rate card",
             "includes": (["حصص مباشرة من أي مكان في باكستان أو الخليج",
                           "تسجيلات بعد كل حصة",
                           "دعم واتساب بين الوحدات"] if is_ar else
                          ["Live classes from anywhere in Pakistan or the Gulf",
                           "Recordings after every class",
                           "WhatsApp support between sprints"])},
            {"tier": "حضوري (لاهور)" if is_ar else "On-campus (Lahore)",
             "price": "حسب بطاقة أسعار الدورات" if is_ar else "Per the course rate card",
             "includes": (["حصص حضورية على طريق لاهور شرقبور",
                           "برمجة مشتركة مع المدرب",
                           "مكتبة التسجيلات نفسها"] if is_ar else
                          ["In-person sessions on Lahore-Sharqpur Road",
                           "Pair programming with the instructor",
                           "Same recorded library"])},
            {"tier": "مشروع الختام" if is_ar else "Final project",
             "price": "ضمن رسوم الدورة" if is_ar else "Included in the fee",
             "includes": (["مشروع منشور يعمل في ملفك التعريفي",
                           "مراجعة كود من المدرب",
                           "شرح تسعير المشاريع المستقلة/للوكالات"] if is_ar else
                          ["A deployed project in your portfolio",
                           "Code review from the instructor",
                           "Freelance/agency scoping walkthrough"])},
        ],
        "pricing_note": price_note,
        "faqs": [{"q": a, "a": b} for a, b in faqs],
        "cta": cta,
        "internal_links": [{"label": l.split("/")[-1].replace(".html", ""), "href": l} for l in p["internal_links"]],
        "schema": {"service_type": st, "area": area},
        "local_block": {"title": "كيف تعمل الدورة والدليل" if is_ar else "How the course runs",
                        "text": p["local_context_hook"],
                        "note": ("التسليم: مباشر أونلاين من أي مكان في باكستان أو الخليج، أو حضوري على طريق لاهور شرقبور — "
                                  "بالعربية والإنجليزية، مع مسار المهنة المستقلة والوكالات مدمج في المنهج.")
                                 if is_ar else local_note},
    }

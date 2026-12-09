# Master SEO + AEO Plan — wafasmart.tech
### 110-page programmatic architecture for Google Search, ChatGPT, Gemini & Perplexity
**Brand:** Wafa Smart Tech · **Lead engineer:** Engr. Jamshaid Rana
**Markets:** Pakistan (English) · Saudi Arabia & UAE (Arabic)
**Version:** 1.0 · generated from `seo-master-plan.json`

---

## 0. TL;DR

- The site already has **175 top-level HTML pages and 346 sitemap URLs** (incl. a 90-page fixed-price pillar directory). A naive "110 more pages" would cannibalise them.
- This plan adds **110 NEW URLs in four silos** that target **gaps**, not duplicates:
  1. `/locations/{city}/{theme}` — 30 Pakistan cities (ERP / POS / AI / web gaps)
  2. `/industries/{industry}` — 25 verticals (AI, POS, ERP angles that sit next to existing generic pages)
  3. `/ar/{city}/{theme}` — 35 KSA + UAE pages in Gulf business Arabic (ZATCA / FTA / POS / AI)
  4. `/courses/…` + `/ar/guides/…` — 20 engineering guides & courses
- Every URL has **one primary commercial keyword**, 5 secondary keywords, a ≤60-char title, a ≤155-char description and a **local context hook** (districts, regulator, payment rails).
- The system is built so **any agent — even a small model — can produce one page at a time** from a single self-contained prompt file in `prompts/pages/`.
- Technical + AEO layers: `robots.txt`, `llms.txt`, a hreflang-aware sitemap generator, and JSON-LD (`Service`, `LocalBusiness`, `FAQPage`, `Course`, `BreadcrumbList`).

**What is built now (Phase 1 + 2 + prompt pack):** the matrix, the prompts, the content schema, robots/llms/sitemap. **Paused before Phase 3** (the 110 rendered HTML pages).

---

## 1. Current-state audit (why the plan is gap-based)

| Signal | Value |
|---|---|
| Top-level HTML pages | **175** |
| URLs in `dist/sitemap.xml` | **346** |
| Existing pillar directory | `services-directory.html` (≈90 fixed-rate builds) |
| Existing AI-crawler policy | `dist/robots.txt` already allows GPTBot, OAI-SearchBot, Google-Extended, ClaudeBot, PerplexityBot, Applebot-Extended |
| Existing LLM profile | `dist/llms.txt` (rich, already machine-readable) |

### Already-owned clusters (do **not** duplicate)
- **Pakistan cities / web dev:** Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Sialkot, Gujranwala, Quetta, Hyderabad, Bahawalpur, Sargodha, Sahiwal, Swat/Mardan, Abbottabad, Gujrat, Sukkur, Mirpur/Muzaffarabad (in several page forms).
- **Industries:** hospital/clinic/pharmacy, travel/umrah, school/university, restaurant, textile, real estate, courier, law, hotel, salon, gym, pharmacy, NGO/donation, job portal.
- **KSA/UAE:** Riyadh, Jeddah, Dubai, Abu Dhabi, Dammam/Khobar, Makkah, Madinah, Tabuk/Neom, Sharjah, Ajman, RAK/Fujairah, UAQ/Al Ain, Buraidah/Qassim/Hail, Taif/Abha/Khamis.
- **Courses:** full-stack, web development, JavaScript, PHP/MySQL, React, HTML/CSS, WordPress, freelancing.
- **Compliance:** ZATCA Phase 2, FBR POS, Mada/STC Pay/Tabby/Tamara, PayTabs/Telr.

### The four real gaps this plan fills
1. **City × non-web service angles** (ERP / POS / AI) that the existing city pages do not own.
2. **Industry × AI/POS/ERP angles** that sit beside the existing generic industry pages.
3. **Arabic KSA/UAE commercial pages** (the current Arabic footprint is thin relative to English).
4. **New engineering/course topics** (AI agents, WhatsApp Cloud API, n8n, ZATCA/Mada/PayTabs developer guides).

> **Rule:** before publishing any new page, check `seo-master-plan.json` + `seo-programmatic/EXISTING-COVERAGE.md` (to be generated) and confirm the primary keyword is not already the H1 of a live page. If it is, change the angle — never publish two pages for the same primary keyword.

---

## 2. The 110-page architecture

| Silo | Pages | Locale | URL prefix | Primary intent |
|---|---|---|---|---|
| 1 — Pakistan cities | 30 | `en-PK` (ltr) | `/locations/{city}/{theme}.html` | ERP, POS, AI, web gaps per city |
| 2 — Industry verticals | 25 | `en-PK` (ltr) | `/industries/{industry}.html` | AI receptionists, POS, ERP per vertical |
| 3 — Gulf markets | 35 | `ar-SA` / `ar-AE` (rtl) | `/ar/{city}/{theme}.html` | Arabic commercial: web, ERP/POS, ZATCA/FTA, AI, travel, clinic, industrial |
| 4 — Engineering & courses | 20 | `en-PK` / `ar` | `/courses/…`, `/ar/guides/…` | Courses + technical guides |
| **Total** | **110** | 72 EN / 24 ar-SA / 14 ar-AE | | |

### URL taxonomy (why folders, not flat files)
- Folder silos create clean topical clusters and let the hub pages (`/locations/`, `/industries/`, `/ar/`, `/courses/`) pass authority down.
- They avoid collisions with the 175 existing flat `.html` files.
- Static-friendly: `dist/locations/lahore/erp.html` → `https://wafasmart.tech/locations/lahore/erp.html` (Firebase `cleanUrls:false`).

### Locale & hreflang
- Each page declares `locale` and `dir`. Arabic pages are `rtl`.
- New pages are **single-locale**, so hreflang is **self-referential**:
  `<link rel="alternate" hreflang="{locale}" href="{url}">` + `hreflang="x-default"` → same URL.
- If a true translation is later created, set `alternates` on both rows in the JSON and the sitemap generator will emit reciprocal links.

---

## 3. Cannibalisation rules (non-negotiable)

1. **One primary keyword = one URL.** The generator already asserts 110 unique `primary_keyword` values.
2. Existing pages keep their keywords. New pages must choose a different **angle** (ERP vs web; AI vs software house; POS vs billing).
3. For every new page, add **2–4 internal links** from the provided list, and add a reciprocal link from the most relevant existing page (e.g., existing `web-development-company-{city}.html` → new `/locations/{city}/erp.html`).
4. If an existing page is genuinely redundant (same keyword, weaker content), **merge + 301** instead of competing.
5. Never let two pages share the same `meta_title` shape **and** primary keyword. The JSON is the source of truth.

---

## 4. Technical SEO

### Crawl & index
- Keep `dist/robots.txt` AI-friendly (already correct); ship the proposed `seo-programmatic/robots.txt` after review.
- Add the 110 URLs to `dist/sitemap.xml` via `scripts/generate-sitemap.mjs` (or a sitemap index).
- Canonical = the page's own absolute URL (`canonical` field).
- `lastmod` = deploy date; `changefreq` monthly; `priority` 0.7–0.8.
- Ensure `404.html` returns a real 404 and no soft-404s.

### Core Web Vitals
- Static HTML + a shared CSS/JS shell (reuse the existing `dist/assets` system).
- LCP: hero image `fetchpriority="high"`, explicit width/height, WebP.
- CLS: reserve space for cards, avoid late font swap (preconnect + `display=swap` already used).
- INP: no heavy JS on these pages; interactive widgets (comparison, FAQ accordion) must be CSS-first or tiny JS.
- Target: LCP < 2.5 s on 4G, CLS < 0.1, INP < 200 ms.

### Structured data
Per page emit JSON-LD:
- `Service` (name, areaServed, provider, offers with priceRange)
- `LocalBusiness` (Pakistan city pages; NAP = Wafa Smart Tech, Lahore, phone, email)
- `FAQPage` (the 5 unique Q&As)
- `Course` (course pages only) with `provider` + `offers`
- `BreadcrumbList` (Home → Silo → Page)

### International
- `lang`/`dir` on `<html>` per locale.
- Arabic pages: RTL CSS, Arabic fonts (Cairo/Noto Naskh), mirrored layout, Arabic numerals where natural.
- Currency: PKR for `en-PK`, SAR for `ar-SA`, AED for `ar-AE`.

---

## 5. AEO / GEO (AI search)

AI engines reward **extractable, factual, entity-rich** pages more than keyword density.

1. **Answer-first block** on every page: the 45–55-word `aeo_answer`, placed immediately under the H1 in a visible box. It must state: who (Wafa Smart Tech), what (the offer), price (starting PKR/SAR/AED), speed (delivery window).
2. **`llms.txt`** at `/llms.txt`: short, factual, link-rich. Append the new silo directory (see `seo-programmatic/llms.txt`).
3. **Q&A pairs** as plain text + `FAQPage` schema. Each answer 40–70 words, no fluff.
4. **Comparison table** rendered as real HTML `<table>` (not images) so LLMs can read it.
5. **Entity consistency:** same brand name, phone, email, address, prices across every page and external profile.
6. **Citations / corroboration:** Google Business Profile, LinkedIn, Clutch/GoodFirms, GitHub, Stack Overflow, guest posts — AI models cross-check facts.
7. **Freshness:** update pricing/compliance facts quarterly; keep `dateModified` current.

---

## 6. Content blueprint (per page)

The prompt asks the model for a JSON object; the renderer turns it into this page order:

1. **Hero** — H1, one-line subhead, WhatsApp CTA.
2. **AEO answer box** — `aeo_answer` (visible, highlighted).
3. **Intro** — `intro`.
4. **Problem → Solution matrix** — 3 `pains`.
5. **Features grid** — 6 `features` (3D-card style).
6. **Comparison table** — Wafa Smart Tech vs Freelancer vs Big agency (5 rows).
7. **Process** — 5 steps.
8. **Pricing** — 3 tiers (fixed starting prices only).
9. **FAQ** — 5 Q&As (accordion + `FAQPage` schema).
10. **Local proof / context** — `local_context_hook` (districts, regulator, payment rails).
11. **CTA band** — pre-filled WhatsApp message from the plan.
12. **Internal links** — 2–4 contextual links.
13. **JSON-LD** — Service/LocalBusiness/Course + FAQPage + BreadcrumbList.

**Word count target:** 1,200–1,600 words of body copy.
**Tone:** confident, factual, local; no hype, no fake numbers.

---

## 7. Internal linking architecture

```
Home
 ├── /locations/            (hub)
 │    ├── /locations/lahore/erp.html
 │    ├── /locations/karachi/erp.html
 │    └── … 30
 ├── /industries/           (hub)
 │    ├── /industries/clinics.html
 │    └── … 25
 ├── /ar/                   (Arabic hub)
 │    ├── /ar/riyadh/zatca.html
 │    └── … 35
 ├── /courses/              (hub)
 │    ├── /courses/nextjs-seo-course.html
 │    └── … 20
 └── existing pillars (services-directory, pricing, web-development-*, software-house-*)
```

Rules:
- Each silo hub links to **all** its children (one line each, grouped by city/industry/theme).
- Each child links **up** to its hub + **sideways** to 2 sibling pages + **across** to `/pricing.html` and `/contact.html`.
- Existing high-authority pages link **down** to the closest new page (e.g., `web-development-company-lahore.html` → `/locations/lahore/erp.html`).
- Anchor text = the target page's primary keyword (varied slightly).

---

## 8. Local SEO (Pakistan / KSA / UAE)

- **Google Business Profile:** one verified profile per real office (Lahore). Add services, photos, Q&A, weekly posts. Do not create fake city addresses.
- **Citations / NAP consistency:** Clutch, GoodFirms, DesignRush, LinkedIn, Facebook, Pakistan business directories; KSA/UAE: Google Maps, Bayt, LinkedIn, local chambers.
- **City pages:** reference real districts (already in `local_context_hook`) and local payment rails; add a map embed only where a real office exists.
- **Arabic pages:** Arabic GBP description, Arabic service names, SAR/AED pricing, ZATCA/FTA wording.
- **Reviews:** request reviews after delivery; reply in the page's language.

---

## 9. Off-page / digital PR (feeds both Google and AI)

1. Publish the engineering guides on Dev.to / Hashnode / Medium with canonical back to `wafasmart.tech`.
2. Open-source 1–2 small tools (POS CSV importer, ZATCA XML validator) on GitHub with README links.
3. Answer real questions on Stack Overflow / Reddit (r/PakistaniTech, r/SaudiBusiness) linking only when genuinely helpful.
4. Get listed in "best software house Pakistan / Saudi Arabia" roundups.
5. Build 3–5 linkable assets: pricing calculator, ZATCA readiness checklist, WhatsApp-agent ROI calculator.
6. Digital PR: pitch data stories (e.g., "cost of a website in Pakistan 2026") to local tech media.

---

## 10. Measurement & KPIs

| Layer | Tool | KPI |
|---|---|---|
| Search | Google Search Console | impressions, clicks, avg position per silo; index coverage |
| Analytics | GA4 | organic sessions, WhatsApp clicks, form leads |
| Rankings | rank tracker | top-3 for the 110 primary keywords |
| AI visibility | manual + Brandwatch/Profound | brand cited in ChatGPT/Gemini/Perplexity answers |
| Technical | PageSpeed / CrUX | LCP, CLS, INP |
| Business | CRM | leads and closed deals per silo |

Targets (12 months): 60% of the 110 keywords in top 10; 20% in top 3; +150% organic clicks; brand cited in ≥10 AI answers/month.

---

## 11. Execution roadmap

**Week 1–2 (this package):** matrix + prompts + schema + robots/llms/sitemap. ✅
**Week 3–4 (Phase 3):** build the renderer + shared template; render 10 pilot pages (1 per silo theme); QA.
**Month 2:** render the remaining 100 pages in batches of 10; internal linking pass; submit sitemaps.
**Month 3:** technical audit, Core Web Vitals, schema validation, GBP + citations.
**Month 4–6:** content refresh, backlinks, AI-visibility tracking, merge/301 any cannibalised pages.

---

## 12. Risk & guardrails

- **Cannibalisation** → enforced by unique primary keywords + pre-publish check.
- **Hallucinated facts** → the prompt hard-codes facts and forbids invented prices/clients/awards.
- **Thin/duplicate pages** → each page has unique pains, hook, FAQs and comparison; QA rejects near-duplicates.
- **Arabic quality** → Gulf business Arabic rules + human review for the 38 RTL pages.
- **Compliance claims** → only ZATCA/FTA/FBR facts already approved; no legal guarantees.
- **Scaling** → batch by silo, checkpoint in `prompts/INDEX.md`, never publish unreviewed batches.

---

## 13. How to use this package

```
seo-programmatic/
├── MASTER-PLAN.md              ← this file
├── PROMPT-PACK.md              ← all higher-level prompts + handoff prompt
├── seo-master-plan.json        ← 110 pages (single source of truth)
├── seo-content.schema.json     ← output contract for each page
├── robots.txt                  ← proposed (review before deploy)
├── llms.txt                    ← 110-page LLM directory (merge with existing)
├── scripts/
│   ├── build_master_plan.py    ← regenerates the JSON
│   ├── emit_page_prompts.py    ← regenerates the 110 prompt files
│   └── generate-sitemap.mjs    ← hreflang-aware sitemap
└── prompts/
    ├── INDEX.md                ← all 110 with links
    └── pages/<id>.md           ← one self-contained prompt per page
```

**To generate a page:** give a model exactly one file, e.g.
`seo-programmatic/prompts/pages/pk-lahore-erp.md`
and ask it to return the JSON. Then validate against `seo-content.schema.json` and render.

**To continue with another agent:** paste the **HANDOFF PROMPT** from `PROMPT-PACK.md` §0.
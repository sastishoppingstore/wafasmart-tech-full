# Phase 1 — Master SEO / GEO Audit Report
**Site:** `https://wafasmart.tech/` ONLY · **Date:** 2026-12-03 · **Status:** AUDIT DELIVERABLES — NO SITE CHANGES MADE
**Gate:** Existing URLs, sitemap, robots, firebase.json, dist pages aur koi bhi live file **nabhi chhui gayi**. Approval ke baad hi Phase 2/3 me modifications honge.
**Out of scope (untouched):** `masarumrahtaxi.com`, `masar-almutamar/`, `masar-mobile/` — is audit me shamil nahi.

## Deliverables is folder me
| File | Contents |
|---|---|
| `wafasmart-450-audit.csv` | 525-row URL inventory (all required 21 columns; 461 sitemap + physical HTML). GSC columns = `PENDING_GSC_EXPORT` |
| `PHASE1-MASTER-REPORT.md` | Ye report |
| `llms.txt.draft` | Review ke liye naya AI-crawler profile draft |
| `llms-full.txt.draft` | Review ke liye detailed machine-readable profile draft |
| `audit_extract.py`, `audit_live_check.py`, `audit_classify.py` | Reproducible read-only audit scripts |

**Important:** koi bhi GSC metrics nahi ghade gaye. `gsc-sa.json` ek **service-account credential** hai, GSC export nahi — isse data nahi nikaala gaya (aur is file ko repo se hatana/rotate karna security team ke approval par hai; is audit ne usse touch nahi kiya).

## 1. Inventory snapshot
| Metric | Value |
|---|---|
| Physical HTML files in `dist/` | 521 |
| `<loc>` entries in `sitemap.xml` | 461 (unique, XML valid) |
| Sitemap URLs with no physical file | 4 (the 4 hub trailing-slash URLs) |
| Live HTTP 200 | 521 / 525 (4 space-containing filenames needed URL-encoding; encoded requests = 200) |
| Classification | **A 241**, **B 92**, **C 11**, **D 12**, **E 0**, **F 37**, **G 35**, **H 97** |
| Canonical missing | 63 (all demo/clinic/fileen/preview/admin + 4 hubs — no canonical on hub *files*, sitemap points to slash variants) |
| Canonical mismatches among pages that have one | 0 |
| In-sitemap `noindex` pages | 0 |
| H1 count ≠ 1 | 16 pages |
| Missing title / description | 10 / 34 |
| Description > 160 chars | 17 |

Classification legend: **A** strong · **B** low-ranking value · **C** duplicate/overlap · **D** thin/repetitive · **E** outdated · **F** off-topic · **G** priority commercial · **H** technical/utility.

## 2. Technical findings (audit only — no fixes applied)
| # | Finding | Evidence | Risk | Proposed action (needs approval) |
|---|---|---|---|---|
| T1 | **4 sitemap URLs redirect** → GSC "Page with redirect" | `/locations/`, `/industries/`, `/ar/`, `/courses/` → final `/locations`, `/industries`, `/ar`, `/courses` (1 redirect each); `firebase.json` has `trailingSlash: false` | Crawl budget, lost signals | Sitemap `<loc>` ko canonical non-slash ya `/index.html` variant se replace karein (canonical file URLs already 200, 0 redirect) |
| T2 | **www aur non-www dono 200, koi redirect nahi** | `https://www.wafasmart.tech/` → 200, 0 redirects; `https://wafasmart.tech/` → 200 | Duplicate host versions, split signals | Ek canonical host choose karein (recommended non-www) + host redirect rule add karein; GSC me preferred domain set karein |
| T3 | HTTP→HTTPS 301 **correct** | `http://wafasmart.tech/` → `https://wafasmart.tech/` (1 redirect) | — | Koi action nahi |
| T4 | `/index.html` → `/` 301 **correct** (firebase redirect) | 1 redirect, final `/` | Sitemap me `/` hai — theek | Koi action nahi |
| T5 | 4 filenames with literal spaces (URL-encoded live) | `/demo2/index (3).html` etc. → `index%20%283%29.html` 200 | Brittle links, GSC parse issues | In demo URLs rename/encode ya sitemap se bahar rakhein (H-class) |
| T6 | `.html` vs clean URL duplicates via 35 rewrites | `/expertise` → `/expertise.html`, `/tools/:slug` → `/tools/:slug.html` etc.; `cleanUrls: false` | Potential duplicate URLs if both linked | Rewrite targets ko canonical maanke sirf ek variant link/sitemap me rakhein |
| T7 | **Global component bloat** | 521 pages: avg 8.8 `<script>`, 30.3 inline `style=""`, 4.1 `<details>`, 1.1 quote-wizard blocks; top: `demo3/index.html` 538KB/518 words, `fileen/{driver,admin,company}.html` ~340KB/2 words each, `/blog.html` 322KB, homepage 280KB/11 JSON-LD blocks | Slow LCP/INP, keyword dilution | Shared header/footer/quote-wizard ko single cached bundle me le aayein; demo/fileen ko `noindex` ya sitemap se hatayein |
| T8 | Schema coverage strong par distribution uneven | 458 BreadcrumbList, 442 FAQPage, 152 Service, 161 ProfessionalService, 132 Article, 91 LocalBusiness; only 0 schema on most demo/clinic/fileen | Rich-result inconsistencies | Pillars par consistent `Service`+`FAQPage`+`BreadcrumbList`; portfolio par `CreativeWork` |
| T9 | AI crawler access **already correct** | `robots.txt`: GPTBot, OAI-SearchBot, Google-Extended, ClaudeBot, PerplexityBot, Applebot-Extended allowed + Sitemap line | — | Koi action nahi; `/llms.txt` draft update karna hai (Phase 2) |
| T10 | **Security flag (no change made)** | `gsc-sa.json` (service-account private key) git-tracked in repo root | Credential exposure | Owner approval se rotate + repo se remove + `.gitignore` me add karein |

## 3. Pricing conflicts (flagged, NOT changed)
Exact lines from the live build:
- `dist/pricing.html` → **"50% advance"** (promotional site-wide rate card).
- `dist/llms.txt` → **"Promotional tier (80% off, zero advance, free demo first): Starter Website PKR 12,000 · Business Pro Website PKR 14,000"**.
- `dist/business-pro-14000-pkr-website-package-pakistan.html` + `dist/12000-pkr-website-design-package-pakistan.html` → **"Zero advance, free demo first."**

Additional conflict: **Windows Desktop Software** — global footer (494 pages) aur `llms-full.txt:172` me **PKR 17,000**, jabke `llms.txt:26`, `llms-full.txt:116,313` aur ~35 service pages me **PKR 30,000**. Owner verification required (OWNER_VERIFY) — dono numbers live hain, AI engines ko mixed quote mil raha hai.

Counts: **63 pages** mention `PKR 12,000`; **37 pages** contain mixed advance claims (both zero and 50% in same page context). Naya 14,000 landing page bhi 12,000/14,000 dono ka zikr karta hai. Recommended resolution (approval ke baad): ek single canonical rate-card source likhein — promo packages (12k/14k) = zero advance; standard builds = 50% advance — aur usse `pricing.html`, `llms*.txt` aur package pages me一致 (consistent) karein. Ye conflict GSC ko price-rich-result confusion aur AI engines ko galat quotes deta hai.

## 4. Off-topic / prune list (Classification F = 37 URLs)
Yeh government-scheme / SIM/CNIC / generic-calculator blog pages hain — Wafa ke core services (web, ERP, AI, recovery, ads) se off-topic; topical authority dilute karti hain. **Sabhi ko noindex/remove karne se pehle approval chahiye.**

`blog/bisp-13500-qist-status-check.html`, `blog/bisp-8171-check-online-cnic.html`, `blog/bisp-complaint-helpline-0800-26477.html`, `blog/bisp-eligibility-check-2026.html`, `blog/bisp-new-qist-november-2026.html`, `blog/bisp-registration-online-2026.html`, `blog/building-material-cost-dubai-sharjah-2026.html`, `blog/cm-punjab-apna-ghar-scheme-2026.html`, `blog/cm-punjab-solar-panel-scheme-check.html`, `blog/cm-punjab-youth-loan-scheme-2026.html`, `blog/compress-image-to-50kb-pakistan.html`, `blog/domicile-certificate-check-online-punjab.html`, `blog/driving-licence-check-online-punjab.html`, `blog/ehsaas-program-check-online.html`, `blog/himmat-card-check-online-2026.html`, `blog/house-construction-cost-lahore-karachi-2026.html`, `blog/jazz-sim-number-check-code.html`, `blog/kisan-card-check-online-punjab.html`, `blog/maryam-nawaz-10000-scheme-check-online-2026.html`, `blog/mobile-balance-data-check-codes-pakistan.html`, `blog/nadra-cnic-status-check-online.html`, `blog/nadra-marriage-certificate-registration.html`, `blog/pakistan-bmi-calculator-guide.html`, `blog/pakistan-passport-online-apply.html`, `blog/pakistan-salary-tax-calculator-guide.html`, `blog/pakistan-zakat-calculator-guide.html`, `blog/passport-tracking-online-pakistan.html`, `blog/pdf-tools-for-pakistani-students.html`, `blog/pm-fuel-relief-scheme-2026-registration.html`, `blog/ptcl-internet-bill-check-online.html`, `blog/punjab-laptop-scheme-2026-eligibility.html`, `blog/punjab-laptop-scheme-check-2026.html`, `blog/remove-vat-from-price-uae.html`, `blog/sim-owner-details-check-cnic-pakistan.html`, `blog/telenor-sim-number-check-code.html`, `blog/ufone-sim-number-check-code.html`, `blog/zong-sim-number-check-code.html`.

Poora list CSV me `Classification_Code = F` ke saath hai. (Ek typo upar: `bisp-complaint-helpline-0804...` — CSV me sahi `0800-26477` hai; CSV authoritative hai.)

Recommendation: in 37 ko 301 → closest relevant service pillar ya noindex,follow; blog index se remove; internal links se cleans karein. **Destructive action nahi — approval wait.**

## 5. Portfolio showcase status (before Phase 2)
| Client | Live URL | Ab kahan hai |
|---|---|---|
| YASCO ERP | https://yasco.tech/ | sirf `dist/demos.html` |
| YAFCO | https://yafco.tech/ | sirf `dist/demos.html` |
| Al Syed Travels | https://alsyedtravels.pk/ | sirf `dist/demos.html` |
| Al Najaf Digital Property | https://alnajafdigitalproperty.com/ | sirf `dist/demos.html` |
| Masar Umrah Taxi | https://masarumrahtaxi.com/ | **kahi nahi** (external site — sirf link karna hai, audit/modify nahi) |
| Fileen Store | https://www.fileen.store/ | **kahi nahi** |

Koi dedicated portfolio/case-study section nahi, `CreativeWork` schema nahi, aur global footer me 6 links **nahi** hain — ye theek hai (footer spam rule follow). Phase 2 me ek centralized showcase + contextual service-page cards add karne honge, 6 `CreativeWork` entities ke saath. External client sites ko **audit ya modify nahi** karna — sirf unki live links showcase karni hain.

## 6. GSC / data export checklist (no invented numbers)
Har CSV row me `Impressions`, `Clicks`, `CTR`, `Average_Position` = **`PENDING_GSC_EXPORT`** (sab 525 rows).
Owner se mangne wale exports:
1. GSC → Performance → **Search results** → last 16 months → export CSV (Queries + Pages).
2. GSC → **Pages** report (indexing status, "Page with redirect" / "Duplicate, Google chose different canonical" / "Excluded by noindex").
3. GSC → **Core Web Vitals** (field/CrUX data) — is audit me sirf static proxies (bytes, script/details counts) hain; **lab/field CWV = PENDING_CrUX_EXPORT**.
4. GSC → **Enhancements** → structured data errors (Product/FAQ/Service).
5. Bing Webmaster Tools → crawl + index report.
6. Ranking guarantee nahi diya jata — ye audit sirf technical/structural readiness measure karta hai.

## 7. Phase 2 preview — 6 commercial pillars (design only, NOT built yet)
| # | Pillar (target URL) | Target tiers | Must-have |
|---|---|---|---|
| P1 | Web Development & Custom Websites | PKR 14k / 20k / 25k / 30k / 40k / 50k / 100k+ | Tier comparison table, scope matrix, `Service`+`FAQPage`, WhatsApp + fast-quote CTA |
| P2 | Software, ERP, POS, CRM & Portals | 20k / 30k / custom | ERP/POS/Portal/module breakdown, ZATCA note, portfolio links (YASCO, Al Syed, Al Najaf) |
| P3 | AI Agents & Workflow Automation | 25k+ | WhatsApp/voice agents, lead capture, automation flows, `Service`+`FAQPage` |
| P4 | Hacked Website & WordPress Malware Recovery | scope-based quote | **Authorized cleanup only**: malware/backdoor removal, blacklist warning removal, hardening. No "guaranteed hack" claims |
| P5 | Hacked Meta & Google Ads Account Recovery | scope-based quote | **Authorized account recovery/security restoration only**; compliant with Google Ads & Meta policies |
| P6 | Meta Ads & Google Ads Management | monthly/retainer | Lead gen, pixel/conversion tracking, ROI reporting — no fake ROAS promises |

Pricing note: PKR 40k/50k/100k+ tiers aapke command se aaye hain; live published rate card abhi 14k/20k/25k/30k tak hi dikhta hai. In tiers ko publish karne se pehle owner confirmation chahiye (OWNER_VERIFY) taake AI engines ko galat numbers na milein.

## 8. 30 / 60 / 90-day rollout plan — AWAITING APPROVAL
**Phase 0 (approval gate — ab yahi ruk gaya hoon):** aap CSV + is report + dono `llms*.txt.draft` review karein. Koi existing URL, redirect, noindex ya page tabdeeli approval ke bina nahi.

**Days 1–30 — Foundation (read-only → low-risk writes after approval)**
1. GSC exports above collect karein; CSV ke `PENDING_GSC_EXPORT` cells fill karein (real data, no estimates).
2. T1 fix: sitemap me 4 hub URLs ko canonical (non-redirecting) versions se replace; resubmit; verify "Page with redirect" clear.
3. T2 fix: canonical host decide (non-www recommended) + host-level 301 + GSC preferred domain.
4. Pricing consistency: ek rate-card source of truth publish; 63 conflicting pages me conflicting snippet update; `llms*.txt` ko usi se align.
5. Portfolio showcase: 6 real client links + `CreativeWork` schema centralized section me (footer me nahi).
6. Naye `llms.txt`/`llms-full.txt` root me deploy (draft ready).

**Days 31–60 — Architecture (moderate changes)**
7. 6 pillar pages ko upgrade/extend (H1/H2, scope, tiers, FAQ, Service schema, CTAs) — existing high-value URLs ko same URL par improve karein (redirect nahi).
8. F-class 37 off-topic pages: noindex/301 plan execute (priority order from CSV), internal-link cleanup.
9. C-class 11 duplicates consolidate; D-class 12 thin pages expand ya merge.
10. Global components: quote-wizard/footer/scripts ko cached shared bundle me move; `demo*`/`fileen*` ko utility/noindex classification ke hisaab se treat; Lighthouse/CrUX baseline record karein.

**Days 61–90 — Authority & AI search**
11. Programmatic A-class 241 pages par internal linking from pillars; FAQ/Service schema consistency audit.
12. AI visibility: `llms.txt`, `llms-full.txt`, `robots.txt`, Bing/GSC resubmission; brand mentions consistency for 6 services + 6 portfolio projects.
13. Measurement: real GSC numbers se before/after compare (impressions, clicks, avg position), CWV field data, crawl errors. **Koi ranking guarantee nahi.**

## 9. Approval checklist (reply with go/no-go per item)
- [ ] A1 — Sitemap 4 hub URLs fix (T1)
- [ ] A2 — Canonical host / www redirect (T2)
- [ ] A3 — Pricing conflict resolution across 63+ pages
- [ ] A4 — Portfolio showcase + CreativeWork schema (6 links)
- [ ] A5 — New `llms.txt` + `llms-full.txt` deploy
- [ ] A6 — 37 F-class pages noindex/redirect
- [ ] A7 — 11 C + 12 D class consolidation
- [ ] A8 — 6 pillar page upgrades (including 40k/50k/100k+ tier confirmation)
- [ ] A9 — Global component/DOM bloat cleanup
- [ ] A10 — `gsc-sa.json` credential rotate/remove (security)

**Abhi status: sirf deliverables banaye gaye hain. Site par koi change nahi kiya — approval ka intezaar hai.**

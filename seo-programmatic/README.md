# seo-programmatic — README / runbook
110-page programmatic SEO + AEO build for **wafasmart.tech**.

This folder is **self-contained**. It does not modify the live site by itself.
Nothing is deployed from here until you explicitly render + deploy.

---

## What is in here

| File | Purpose |
|---|---|
| `MASTER-PLAN.md` | Strategy: audit, silos, cannibalisation rules, technical SEO, AEO/GEO, internal links, KPIs, roadmap |
| `PROMPT-PACK.md` | All higher-level prompts + the **HANDOFF PROMPT** (§0) for the next agent |
| `seo-master-plan.json` | **110 pages** — single source of truth (unique primary keyword per URL) |
| `seo-content.schema.json` | JSON contract every generated page must satisfy |
| `prompts/pages/<id>.md` | **110 self-contained per-page prompts** (one file = one page) |
| `prompts/INDEX.md` | Index of all 110 with status column |
| `EXISTING-COVERAGE.md` | Audit of the 175 live pages / 346 sitemap URLs + all new URLs |
| `robots.txt` | Proposed AI-crawler-friendly robots (review before deploy) |
| `llms.txt` | 110-page LLM directory (merge with the existing `dist/llms.txt`) |
| `sitemap-programmatic.xml` | Generated hreflang-aware sitemap (110 pages + 4 hubs) |
| `scripts/build_master_plan.py` | Regenerates `seo-master-plan.json` |
| `scripts/emit_page_prompts.py` | Regenerates the 110 prompt files |
| `scripts/build_llms.py` | Regenerates `llms.txt` |
| `scripts/generate-sitemap.mjs` | Regenerates the sitemap |
| `scripts/audit_existing.py` | Regenerates `EXISTING-COVERAGE.md` |

---

## The 110 pages

| Silo | Pages | Locale | URL prefix |
|---|---|---|---|
| 1 — Pakistan cities | 30 | `en-PK` (ltr) | `/locations/{city}/{theme}.html` |
| 2 — Industry verticals | 25 | `en-PK` (ltr) | `/industries/{industry}.html` |
| 3 — KSA + UAE | 35 | `ar-SA` / `ar-AE` (rtl) | `/ar/{city}/{theme}.html` |
| 4 — Engineering & courses | 20 | `en-PK` / `ar` | `/courses/…`, `/ar/guides/…` |
| **Total** | **110** | 72 EN / 24 ar-SA / 14 ar-AE | |

Every entry has: `id, silo, locale, dir, slug, url, canonical, hreflang_group,
primary_keyword, secondary_keywords(5), meta_title(≤60), meta_description(≤155),
local_context_hook, schema_types, whatsapp_message, internal_links`.

---

## Regenerate everything

```bash
cd /home/ubuntu/wafa-smart-tech
python3 seo-programmatic/scripts/build_master_plan.py   # JSON
python3 seo-programmatic/scripts/emit_page_prompts.py   # 110 prompts
python3 seo-programmatic/scripts/build_llms.py          # llms.txt
node    seo-programmatic/scripts/generate-sitemap.mjs   # sitemap
python3 seo-programmatic/scripts/audit_existing.py      # coverage audit
```

The scripts are deterministic and safe to re-run.

---

## How to generate a page (small-model friendly)

1. Pick a page from `prompts/INDEX.md`.
2. Give a model **only** `prompts/pages/<id>.md` with the instruction:
   *"Follow this prompt and return the JSON."*
3. Validate the returned JSON against `seo-content.schema.json`.
4. Render it with the Phase 3 renderer (`scripts/render-pages.mjs`, to be built).
5. QA with `PROMPT-PACK.md` §6, update the status in `prompts/INDEX.md`.

**Why this works with a small model**
- One page per call, fixed JSON schema, pre-baked facts, pre-written meta, automatic validation.

---

## Phase status

- ✅ **Phase 1** — 110-URL keyword/URL matrix (`seo-master-plan.json`).
- ✅ **Phase 2** — `robots.txt`, `llms.txt`, hreflang sitemap generator.
- ✅ **Prompt pack** — system / phase / per-page / QA / Arabic / JSON-LD + handoff.
- ⏸️ **Phase 3** — renderer + template + the 110 rendered pages. **Paused for confirmation.**

---

## Important notes

- **Do not overwrite** `dist/llms.txt` blindly. The live file is richer; append the
  "Programmatic pages (110)" sections from `seo-programmatic/llms.txt` instead.
- **Do not overwrite** `dist/robots.txt` blindly either — compare first; the live one is
  already AI-friendly. The proposed file adds `ChatGPT-User`, `Bingbot` and the new sitemap.
- **Cannibalisation:** read `EXISTING-COVERAGE.md` before publishing. If a primary keyword
  is already owned by a live page, retarget or merge + 301.
- **Nothing here is deployed.** Rendering and deployment are Phase 3.

---

## Handoff

Paste `PROMPT-PACK.md` **§0 HANDOFF PROMPT** into any new agent. It contains the repo,
what is done, what is not, the hard rules and the first action.
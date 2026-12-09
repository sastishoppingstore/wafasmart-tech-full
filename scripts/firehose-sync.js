#!/usr/bin/env node
/* ============================================================
   WAFA SMART TECH — Firehose real-time web-monitoring sync
   ----------------------------------------------------------
   Firehose (https://api.firehose.com) is a LIVE web-monitoring
   stream, not a "trends" REST endpoint. The flow:

     1. mgmt key (fhm_)  -> GET/POST /v1/taps      (manage taps)
     2. tap token (fh_)  -> POST    /v1/rules      (Lucene queries)
     3. tap token (fh_)  -> GET     /v1/stream     (SSE, live + 24h replay)

   This script:
     - reads FIREHOSE_API_KEY from .env (never from anywhere else)
     - reuses (or creates) a single tap named by TAP_NAME
     - ensures one rule per niche (Lucene query, tagged by niche)
     - opens the stream with since=24h&limit=N and collects matches
     - scores + dedupes them into data/firehose-insights.json
       (grouped by niche, newest first, with a fetched_at stamp)

   The BUILD only READS data/firehose-insights.json — it never calls
   the API, so builds are fast and never hit rate limits.

   Usage:
     node scripts/firehose-sync.js            # full sync (default)
     node scripts/firehose-sync.js --minutes 240   # max wait (min)
     node scripts/firehose-sync.js --limit 100     # max matches
     FIREHOSE_API_KEY=fhm_... node scripts/firehose-sync.js
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIST_DATA = path.join(ROOT, "data");
const OUT = path.join(DIST_DATA, "firehose-insights.json");
const BASE = "https://api.firehose.com";
const TAP_NAME = "wafa-seo-trends";

/* ---- tiny .env loader (no dependency; .env is git-ignored) ---- */
function loadEnv() {
  const p = path.join(ROOT, ".env");
  if (!fs.existsSync(p)) return {};
  const out = {};
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}
const env = { ...loadEnv(), ...process.env };
const KEY = (env.FIREHOSE_API_KEY || "").trim();

/* ---- arg parsing ---- */
const argv = process.argv.slice(2);
const getArg = (name, dflt) => {
  const i = argv.indexOf("--" + name);
  return i !== -1 && argv[i + 1] ? Number(argv[i + 1]) : dflt;
};
const MINUTES = Math.max(1, Math.min(getArg("minutes", 20), 24)); // hard cap 24 (stream replay window)
const LIMIT = Math.max(10, Math.min(getArg("limit", 800), 10000));
const MAX_MATCHES = Math.max(20, Math.min(getArg("matches", 400), 1200));

/* ---- niche -> Lucene rules (Lucene-compatible Firehose query syntax) ----
   Each rule is TAGGED so a match can be routed to a niche below.
   Quality filter is ON by default (last 7 days, no pagination/tag URLs). */
const NICHES = [
  {
    key: "webdev",
    label: "Web Development",
    query: 'title:("web development" OR "website development" OR "web design" OR "website design") AND language:en AND dr:[30 TO 100] AND (Pakistan OR Lahore OR Karachi OR Rawalpindi OR Islamabad OR "Saudi Arabia") AND recent:7d',
  },
  {
    key: "saas",
    label: "Custom SaaS / ERP",
    query: '("software house" OR "custom software" OR SaaS OR "ERP software" OR "business software") AND language:en AND dr:[30 TO 100] AND (Pakistan OR "Saudi Arabia") AND recent:7d',
  },
  {
    key: "ecom",
    label: "E-commerce",
    query: '("e-commerce" OR ecommerce OR "online store" OR "online shopping" OR Shopify OR WooCommerce) AND language:en AND dr:[30 TO 100] AND (Pakistan OR "Saudi Arabia") AND recent:7d',
  },
  {
    key: "ai",
    label: "AI Agents",
    query: '("AI agent" OR "AI agents" OR "AI chatbot" OR "voice agent" OR "AI receptionist" OR "AI automation") AND language:en AND dr:[30 TO 100] AND (Pakistan OR "Saudi Arabia") AND recent:7d',
  },
  {
    key: "marketing",
    label: "Digital Marketing",
    query: '("digital marketing" OR "SEO services" OR "Google Ads" OR "Meta Ads" OR "social media marketing") AND language:en AND dr:[30 TO 100] AND (Pakistan OR "Saudi Arabia") AND recent:7d',
  },
];

/* ---- relevance gate ----------------------------------------------------
   A live stream is noisy: job boards, freelancer profiles, foreign shops and
   unrelated news all match broad Lucene queries. These filters keep only
   items that are genuinely about the niche, in English/Urdu, on a real
   publication-like domain. The build re-applies a light version of this so a
   stale cache can never leak junk into the pages. */
const BLOCK_DOMAINS = [
  "olx.com.pk", "truelancer.com", "freelancer.com", "upwork.com", "fiverr.com",
  "freelancermap.de", "foundit.in", "careerjoin.com", "remoteleaf.com",
  "remoteanywherejob.com", "pulsjob.com", "nvoidai.com", "indeed.com",
  "glassdoor.com", "linkedin.com", "bayt.com", "naukri.com", "rozee.pk",
  "kameraone.com", "inkrich.com", "accio.com", "pkh-vkh.de", "lagen.se",
  "blogorama.com", "infoatlasworld.com", "allpakalerts.com", "allapkgames.com.pk",
  "uptodown.com", "apkpure.com", "apkmirror.com", "youtube.com", "facebook.com",
  "instagram.com", "tiktok.com", "pinterest.com", "x.com", "twitter.com",
  "reddit.com", "quora.com", "medium.com", "substack.com", "wordpress.com",
  "blogspot.com", "wixsite.com", "weebly.com", "godaddysites.com",
];
const BLOCK_RE = new RegExp("(^|\\.)(" + BLOCK_DOMAINS.map(d => d.replace(/\./g, "\\.")).join("|") + ")$", "i");
const NEGATIVE = /\b(jobs?|vacanc(?:y|ies)|hiring|careers?|salary|salaries|internships?|walk[- ]?in|resume|cv|freelancers?|for hire|apply now|recruitment|aspirants?|exam|result|admit card|sarkari)\b/i;
const POSITIVE = {
  webdev: /\b(web ?site|web ?design(?:er|ing)?|web ?development|web developer|front[- ]?end|landing page|wordpress|shopify|woocommerce|e-?commerce (?:site|store|website)|ui\/ux)\b/i,
  saas: /\b(software house|custom software|saas|erp|crm|pos system|business software|inventory|accounting software|automation platform)\b/i,
  ecom: /\b(e-?commerce|online store|online shopping|shopify|woocommerce|retail tech|marketplace|d2c|checkout|payment gateway)\b/i,
  ai: /\b(ai agents?|chatbots?|voice agents?|ai receptionist|ai automation|conversational ai|llm|generative ai|customer service ai)\b/i,
  marketing: /\b(digital marketing|seo|search engine optimisation|search engine optimization|google ads|meta ads|social media marketing|content marketing|performance marketing)\b/i,
};
const DOMAIN_BONUS = [
  "dawn.com", "tribune.com.pk", "thenews.com.pk", "brecorder.com", "businessrecorder.com",
  "propakistani.pk", "techjuice.pk", "express.pk", "geo.tv", "arynews.tv", "samaa.tv",
  "arabnews.com", "saudigazette.com.sa", "zawya.com", "gulfnews.com", "khaleejtimes.com",
  "arabianbusiness.com", "gulfbusiness.com", "techcrunch.com", "venturebeat.com",
  "thenextweb.com", "wired.com", "forbes.com", "zdnet.com", "cio.com", "informationweek.com",
  "economictimes.indiatimes.com", "livemint.com", "yourstory.com", "inc42.com",
];

function cleanTitle(t) {
  return String(t || "")
    .replace(/\s*[-|–—:]\s*(?:Other Services|FreeListing\w*|Jobs?|Careers?|Latest.*)\s*$/i, "")
    .replace(/\s*[-|–—]\s*\d{6,}\s*$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
function host(url) {
  try { return new URL(url).hostname.replace(/^www\./, "").toLowerCase(); } catch (e) { return ""; }
}
function classify(m) {
  const hay = `${m.title || ""} ${m.snippet || ""}`.replace(/\s+/g, " ");
  let best = "other", bestHits = 0;
  for (const n of NICHES) {
    const hits = (hay.match(new RegExp(POSITIVE[n.key].source, "gi")) || []).length;
    if (hits > bestHits) { bestHits = hits; best = n.key; }
  }
  return bestHits ? best : "other";
}
function isRelevant(m) {
  if (!m || !m.url || !/^https?:\/\//i.test(m.url)) return false;
  const h = host(m.url);
  if (!h || BLOCK_RE.test(h)) return false;
  const title = cleanTitle(m.title);
  if (title.length < 18 || title.length > 190) return false;
  if (m.lang && !/^(en|ur)$/i.test(m.lang)) return false;
  if (NEGATIVE.test(title)) return false;
  const hay = `${title} ${m.snippet || ""}`;
  if (!/[\u0600-\u06FF]/.test(hay) && (hay.match(/[A-Za-z]/g) || []).length < 20) return false;
  const niche = classify(m);
  if (niche === "other") return false;
  return POSITIVE[niche].test(hay);
}

/* helper: fire a JSON request with a bearer token */
async function api(method, urlPath, token, body) {
  const res = await fetch(BASE + urlPath, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(body ? {} : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (e) { /* SSE / html */ }
  return { status: res.status, json, text };
}

/* ensure the tap exists (idempotent: reuse by name) */
async function ensureTap(key) {
  const list = await api("GET", "/v1/taps", key);
  if (list.status === 200 && list.json && Array.isArray(list.json.data)) {
    const existing = list.json.data.find(t => t.name === TAP_NAME);
    if (existing) {
      console.log(`[tap] reused existing tap ${existing.id} (token ${existing.token_prefix}...)`);
      return existing;
    }
  }
  const created = await api("POST", "/v1/taps", key, { name: TAP_NAME });
  if (created.status !== 201 || !created.json) {
    throw new Error(`could not create tap: ${created.status} ${created.text.slice(0, 200)}`);
  }
  console.log(`[tap] created new tap ${created.json.id} (token ${created.json.token_prefix}...)`);
  return created.json;
}

/* ensure one rule per niche (idempotent: reuse by tag) */
async function ensureRules(tapToken) {
  const list = await api("GET", "/v1/rules", tapToken);
  const current = (list.json && Array.isArray(list.json.data)) ? list.json.data : [];
  const byTag = new Map(current.map(r => [r.tag, r]));
  for (const n of NICHES) {
    if (byTag.has(n.key)) {
      console.log(`[rule] ${n.key} already present`);
      continue;
    }
    const res = await api("POST", "/v1/rules", tapToken, { value: n.query, tag: n.key });
    if (res.status !== 201) {
      console.warn(`[rule] ${n.key} -> ${res.status} ${res.text.slice(0, 160)}`);
    } else {
      console.log(`[rule] ${n.key} added`);
    }
  }
}

/* pull the SSE stream; collect matches until `end`, limit, or timeout */
async function pullStream(tapToken, since, limit, maxMatches, minutes) {
  const url = `${BASE}/v1/stream?timeout=${Math.max(1, Math.min(300, minutes * 60))}&since=${since}m&limit=${limit}`;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), (minutes + 1) * 60000);
  const matches = [];
  const tagToNiche = new Map(NICHES.map(n => [n.key, n.key]));
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${tapToken}`, Accept: "text/event-stream" },
      signal: ctl.signal,
    });
    if (!res.ok || !res.body) {
      throw new Error(`stream ${res.status}`);
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf("\n\n")) !== -1) {
        const raw = buf.slice(0, idx); buf = buf.slice(idx + 2);
        let type = "", data = "";
        for (const ln of raw.split("\n")) {
          if (ln.startsWith("event:")) type = ln.slice(6).trim();
          else if (ln.startsWith("data:")) data += (data ? " " : "") + ln.slice(5).trim();
        }
        if (type === "end") { await reader.cancel().catch(() => {}); break; }
        if (type === "error") { console.warn("[stream] error event:", data.slice(0, 160)); }
        if (type === "update" && data) {
          let j; try { j = JSON.parse(data); } catch (e) { continue; }
          const d = j.document || {};
          const chunkText = (d.diff && Array.isArray(d.diff.chunks)) ? d.diff.chunks.map(c => c.text).join(" ") : "";
          const title = cleanTitle(d.title || "");
          const snippet = String(chunkText || "").replace(/[#*_>`]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 320);
          const m = {
            at: j.matched_at || d.publish_time || null,
            niche: "other",
            url: d.url || null,
            title: title.slice(0, 190),
            domain: host(d.url || ""),
            dr: typeof d.domain_rating === "number" ? d.domain_rating : null,
            lang: d.language || null,
            category: (Array.isArray(d.page_category) && d.page_category[0]) || null,
            snippet,
          };
          m.niche = classify(m);
          matches.push(m);
          if (matches.length >= maxMatches) { try { await reader.cancel(); } catch (e) {} break; }
        }
      }
      if (matches.length >= maxMatches) break;
    }
  } finally {
    clearTimeout(timer);
  }
  return matches;
}

/* relevance + authority score so the best editorial items surface first */
function score(m) {
  let s = 0;
  const title = m.title || "";
  if (m.dr != null) s += Math.min(m.dr, 100) / 30;              // authority (0..3.3)
  if (title.length >= 32) s += 1;
  if (m.snippet && m.snippet.length > 80) s += 1;
  if (m.lang === "en") s += 0.5;
  if (DOMAIN_BONUS.includes(m.domain)) s += 2.5;
  if (m.niche && POSITIVE[m.niche] && POSITIVE[m.niche].test(title)) s += 2;
  if (/\b(2025|2026|2027)\b/.test(title)) s += 0.4;
  if (/\b(guide|how to|trends?|report|market|cost|price|launch|growth|hiring|smarter|faster)\b/i.test(title)) s += 0.4;
  return Math.round(s * 100) / 100;
}

function normalize(m) {
  const niche = classify(m);
  return { ...m, niche, title: cleanTitle(m.title), domain: m.domain || host(m.url), score: score({ ...m, niche }) };
}

/* merge with previous cache so items persist across runs */
function mergeCache(prev, fresh) {
  const now = new Date().toISOString();
  const byUrl = new Map();
  const prevAll = (prev && Array.isArray(prev.matches) ? prev.matches : []);
  for (const raw of prevAll) {
    if (!raw || !raw.url) continue;
    const m = normalize(raw);
    if (isRelevant(m)) byUrl.set(m.url, m);
  }
  for (const raw of fresh) {
    if (!raw || !raw.url) continue;
    const m = normalize(raw);
    if (!isRelevant(m)) continue;
    const existing = byUrl.get(m.url);
    if (existing) { existing.at = m.at || existing.at; existing.score = Math.max(existing.score || 0, m.score || 0); }
    else byUrl.set(m.url, m);
  }
  // keep last 400 by recency
  let all = [...byUrl.values()].sort((a, b) => (b.at || "").localeCompare(a.at || ""));
  all = all.slice(0, 400);
  // group by niche, best score first, top 12 each
  const groups = {};
  for (const n of NICHES) groups[n.key] = [];
  for (const m of all) (groups[m.niche] || (groups[m.niche] = [])).push(m);
  const niches = {};
  for (const n of NICHES) {
    niches[n.key] = {
      label: n.label,
      query: n.query,
      count: (groups[n.key] || []).length,
      items: (groups[n.key] || []).sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 12),
    };
  }
  niches.other = { label: "Other", count: (groups.other || []).length, items: (groups.other || []).slice(0, 8) };
  return {
    provider: "firehose",
    base_url: BASE,
    fetched_at: now,
    window_minutes: MINUTES,
    total: all.length,
    matches: all,
    note: "Live web-monitoring matches (Firehose stream), relevance-filtered. Source pages are third-party; link as outbound references only.",
    niches,
  };
}

(async () => {
  if (!KEY || !KEY.startsWith("fhm_")) {
    console.error("❌ FIREHOSE_API_KEY missing or not an fhm_ management key. Put it in .env (git-ignored).");
    process.exit(2);
  }
  console.log("[sync] Firehose sync starting");
  const tap = await ensureTap(KEY);
  const tapToken = tap.token;
  if (!tapToken) throw new Error("no tap token returned");
  await ensureRules(tapToken);
  console.log(`[sync] pulling stream since=${MINUTES}m limit=${LIMIT} max=${MAX_MATCHES}`);
  const fresh = await pullStream(tapToken, MINUTES, LIMIT, MAX_MATCHES, MINUTES);
  console.log(`[sync] collected ${fresh.length} live matches`);

  let prev = null;
  try { prev = JSON.parse(fs.readFileSync(OUT, "utf8")); } catch (e) { /* first run */ }
  const out = mergeCache(prev, fresh);

  fs.mkdirSync(DIST_DATA, { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(`[sync] wrote ${path.relative(ROOT, OUT)} — total=${out.total}, niches=${Object.keys(out.niches).join(",")}`);
  for (const k of Object.keys(out.niches)) {
    console.log(`   ${k}: ${out.niches[k].count} total, ${out.niches[k].items.length} kept`);
  }
  console.log("[sync] done ✅");
})().catch(e => { console.error("❌ sync failed:", e.message); process.exit(1); });

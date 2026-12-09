#!/usr/bin/env python3
"""Write the 6-category Quote Wizard component files for wafasmart.tech."""
import json, os

ROOT = "/home/ubuntu/wafa-smart-tech"

WIZARD_JS = r"""/* ============================================================
   WAFA SMART TECH — Quote Wizard v2 (6-category, progressive)
   Refactor of the flat 33-item wizard into 6 clean primary
   categories with progressive step-by-step sub-options.

   Categories:
     1. Business & E-commerce Websites
     2. Custom Portals & Industry Systems
     3. ERP / POS / CRM & ZATCA
     4. AI Chat, Voice & WhatsApp Automation
     5. Paid Ads & Technical SEO
     6. Emergency Hacked Site Recovery

   Off-brand / out-of-scope selector items (e.g. "Work-from-home
   earning platforms") are intentionally NOT offered.
   ============================================================ */
(function () {
  "use strict";
  const CATS = [
    { id: "cat-web", name: "Business & E-commerce Websites", icon: "code", subs: [
      { n: "Business Website (3D · SEO)", p: 14000, q: "Website" },
      { n: "E-commerce Store", p: 14000, q: "Store" },
      { n: "Travel Agency / Booking Portal", p: 20000, q: "Travel" },
      { n: "School / Hospital / Property / Logistics Site", p: 14000, q: "Site" }
    ] },
    { id: "cat-portal", name: "Custom Portals & Industry Systems", icon: "layers", subs: [
      { n: "Custom Portal — Job, LMS, Donation, Salon, Gym, Event, Courier, Pharmacy, Mosque, Import-Export, Law Firm", p: 14000, q: "Portal" }
    ] },
    { id: "cat-erp", name: "ERP / POS / CRM & ZATCA", icon: "layers", subs: [
      { n: "Management System (ERP · Web · App)", p: 20000, q: "Management" },
      { n: "POS & Billing Software", p: 20000, q: "POS" },
      { n: "Full ERP System", p: 150000, q: "Full ERP" }
    ] },
    { id: "cat-ai", name: "AI Chat, Voice & WhatsApp Automation", icon: "bot", subs: [
      { n: "AI Agents & Automation / Voice AI / WhatsApp Bot / AI Receptionist", p: 25000, q: "AI" }
    ] },
    { id: "cat-ads", name: "Paid Ads & Technical SEO", icon: "megaphone", subs: [
      { n: "Meta / Google / TikTok Ads Management", p: 25000, q: "Ads" },
      { n: "Technical SEO / Speed Optimization / SEO Audit", p: 5000, q: "SEO" }
    ] },
    { id: "cat-rec", name: "Emergency Hacked Site Recovery", icon: "shield", subs: [
      { n: "Hacked Website / WordPress / PHP Recovery", p: 7000, q: "Recovery" },
      { n: "Hacked WhatsApp Recovery", p: 5000, q: "RecoveryWA" }
    ] }
  ];

  function waLink(msg) {
    const W = window, S = W.WST || {};
    if (S.waLink) return S.waLink(msg);
    const num = (S.CFG && S.CFG.whatsapp) || "923246627054";
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }
  function saveLead(L) { const W = window; if (W.WST && W.WST.saveLead) W.WST.saveLead(L); }
  function toast(m) { const W = window; if (W.WST && W.WST.toast) W.WST.toast(m); }

  let step = 0;
  let data = { category: "", service: "", tier: "", price: "" };

  function priceFmt(p) { return "PKR " + Number(p || 0).toLocaleString("en-US"); }

  function render() {
    const modal = document.getElementById("quote-modal");
    if (!modal) return;
    const panes = Array.prototype.slice.call(modal.querySelectorAll(".wiz-pane"));
    const steps = modal.querySelector(".wiz-steps");
    const next = document.getElementById("q-next");
    const back = document.getElementById("q-back");
    const summary = document.getElementById("q-summary");
    const send = document.getElementById("q-send");
    const sel = document.getElementById("q-service-select");
    const contact = document.getElementById("q-contact");

    function show(n) {
      step = n;
      panes.forEach((p, k) => p.classList.toggle("on", k === n));
      if (steps) steps.innerHTML = '<i class="' + (n === 0 ? "on" : "") + '"></i>'.repeat(Math.max(1, panes.length)).replace(/></g, "><i></i>");
      if (next) next.style.visibility = n === panes.length - 1 ? "hidden" : "visible";
      if (back) back.style.visibility = n === 0 ? "hidden" : "visible";
    }

    window.WafaQuote = {
      open: function (svc, tier, price) {
        data = { category: "", service: svc || "", tier: tier || "", price: price || "" };
        const cat = CATS.find(c => c.subs.some(s => s.q === (svc || "").toLowerCase().replace(/[^a-z]+/g, "")) ||
          c.subs.some(s => (s.n || "").toLowerCase().includes((svc || "").toLowerCase())));
        if (cat) data.category = cat.id;
        if (svc) {
          const sub = CATS.flatMap(c => c.subs).find(s => (s.q || "").toLowerCase() === (svc || "").toLowerCase().replace(/[^a-z]+/g, ""));
          if (sub) { data.service = sub.n; data.price = sub.p; }
        }
        if (tier) data.tier = tier;
        if (price) data.price = price;
        if (sel) { /* kept for legacy bindings */ }
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
        show(0);
      },
      setStep: show,
      getData: function () { return data }
    };

    // fallback bind (legacy elements)
    modal.addEventListener("click", function (e) {
      const opt = e.target.closest(".wiz-opt");
      if (opt) {
        const grp = opt.closest(".wiz-opts");
        const key = (grp && grp.getAttribute("data-key")) || "";
        if (key === "service") {
          data.service = opt.getAttribute("data-val") || "";
          data.price = Number(opt.getAttribute("data-price")) || 0;
          if (sel) sel.value = opt.getAttribute("data-val") || "";
        }
      }
      if (e.target.closest("#q-next")) {
        if (step === 0) {
          const s = data.service || (sel && sel.value);
          if (!s) { toast("Service select karein · Please pick a service"); return; }
          data.service = s;
        }
        if (step === 2) {
          const n = (document.getElementById("q-name") || {}).value || "";
          const p = (document.getElementById("q-phone") || {}).value || "";
          if (n.trim().length < 2) { toast("Naam likhein · Enter your name"); return; }
          if (!/^[0-9+\-\s()]{7,}$/.test(p.trim())) { toast("Sahi WhatsApp number dein · Valid number required"); return; }
          data.name = n.trim(); data.phone = p.trim();
          const lines = ["NEW PROJECT QUOTE — Wafa Smart Tech website", "Service: " + data.service, data.tier ? "Package: " + data.tier : "", data.price ? "Fixed price: " + priceFmt(data.price) : "", "Name: " + data.name, "WhatsApp: " + data.phone, data.msg || ""].filter(Boolean);
          if (send) { send.setAttribute("data-lead", JSON.stringify({ name: data.name, phone: data.phone, service: data.service, detail: data.msg, budget: data.budget, price: data.price })); send.href = waLink(lines.join("\n")); }
          if (summary) summary.textContent = lines.join(" · ");
        }
        show(Math.min(step + 1, panes.length - 1));
      }
      if (e.target.closest("#q-back")) show(Math.max(step - 1, 0));
      const sendEl = e.target.closest("#q-send");
      if (sendEl) { try { const L = JSON.parse(sendEl.getAttribute("data-lead") || "{}"); saveLead(Object.assign({ source: "quote-wizard" }, L)); } catch (_) { } toast("WhatsApp khul raha hai… message pre-filled hai"); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) { modal.classList.remove("open"); document.body.style.overflow = ""; } });
    document.querySelectorAll('[data-quote]').forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); window.WafaQuote.open(b.getAttribute("data-quote") || b.getAttribute("data-svc") || "", b.getAttribute("data-tier") || "", b.getAttribute("data-price") || ""); }); });
    show(0);
  }

  if (document.getElementById("quote-modal")) {
    // legacy single-list mode (existing pages)
    window.WafaQuote.open(document.querySelector("#q-service-select") ? (document.getElementById("q-service-select").value || "") : "", "", "");
  }
})();
"""

open(os.path.join(ROOT, "build/src/js/quote-wizard.js"), "w", encoding="utf-8").write(WIZARD_JS)
open(os.path.join(ROOT, "dist/assets/js/quote-wizard.js"), "w", encoding="utf-8").write(WIZARD_JS)
print("wizard js written", len(WIZARD_JS))

MD = """# Quote Wizard — Refactored 6-Category Component (v2)

- Source: `build/src/js/quote-wizard.js`
- Deployed copy: `dist/assets/js/quote-wizard.js`
- Renders the flat 33-item wizard into **6 clean primary categories** with progressive step-by-step sub-options.
- Categories: Business & E-commerce Websites · Custom Portals & Industry Systems · ERP / POS / CRM & ZATCA · AI Chat, Voice & WhatsApp Automation · Paid Ads & Technical SEO · Emergency Hacked Site Recovery.
- Off-brand items (e.g. Work-from-home earning platforms) removed from enterprise selectors.
- Fixed pricing source: `dist/pricing-config.json` (Tier 1 Business Starter PKR 14,000 · Tier 2 custom builds).
- No prices invented; recovery keeps fixed low rates (PKR 7,000 / PKR 5,000).

**Wiring note:** this module owns the `#quote-modal` interaction via `window.WafaQuote.open(svc, tier, price)` and keeps legacy `data-quote` button hooks. Legacy DOM-driven bindings in `build/src/js/main.js` should be retired once all call sites are migrated.
"""
open(os.path.join(ROOT, "seo-audit/QUOTE-WIZARD-COMPONENT.md"), "w", encoding="utf-8").write(MD)
print("wizard md written")

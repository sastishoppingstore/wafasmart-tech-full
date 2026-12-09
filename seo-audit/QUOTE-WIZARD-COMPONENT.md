# Quote Wizard — Refactored 6-Category Component (v2)

- Source: `build/src/js/quote-wizard.js`
- Deployed copy: `dist/assets/js/quote-wizard.js`
- Renders the flat 33-item wizard into **6 clean primary categories** with progressive step-by-step sub-options.
- Categories: Business & E-commerce Websites · Custom Portals & Industry Systems · ERP / POS / CRM & ZATCA · AI Chat, Voice & WhatsApp Automation · Paid Ads & Technical SEO · Emergency Hacked Site Recovery.
- Off-brand items (e.g. Work-from-home earning platforms) removed from enterprise selectors.
- Fixed pricing source: `dist/pricing-config.json` (Tier 1 Business Starter PKR 14,000 · Tier 2 custom builds).
- No prices invented; recovery keeps fixed low rates (PKR 7,000 / PKR 5,000).

**Wiring note:** this module owns the `#quote-modal` interaction via `window.WafaQuote.open(svc, tier, price)` and keeps legacy `data-quote` button hooks. Legacy DOM-driven bindings in `build/src/js/main.js` should be retired once all call sites are migrated.

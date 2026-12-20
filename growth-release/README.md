# WAFA Smart Tech growth release, 21 December 2026

Scope: only wafasmart.tech public pages. No changes to client demos, admin, ERP, Sahl, tenant invoices, DNS or unrelated projects. Social account links are intentionally deferred at the owner's instruction. This branch is non-deploying and does not alter main.

## Reproduce and verify

Use a fresh checkout of this branch with Node.js, Python 3, unzip and sha256sum. Run:

```sh
bash growth-release/reconstruct.sh /tmp/wafa-reviewed-build
```

This rebuilds the prior reviewed SEO and 3D release (including its SHA-256 manifest), copies it into an independent candidate, runs unit tests, produces before/after URL inventories and proves that protected paths are unchanged. The base is derived from exact production-lineage commit `3d486752160d442d159852077f5a6149092da807`, not the older main branch. Selected live samples, including home, contact, pricing, Rehmat, Markhor and demo4, matched the reconstructed baseline byte-for-byte. The publicly deployed guest Wi-Fi content is not copied, rebuilt with a real password or published by this change.

## Deployment and rollback

Use the authorized account and project-specific Firebase Hosting access. Do **not** run a full `firebase deploy` from main or overwrite the live distribution with an extracted static ZIP. The existing live version contains independently released demo files.

The exact overlay runner has three modes:
- `python3 growth-release/publish-exact.py /tmp/wafa-reviewed-build/base /tmp/wafa-reviewed-build/candidate --local-check` validates only local scope.
- With an authorized Firebase Hosting access token set **privately** as `WAFA_HOSTING_ACCESS_TOKEN`, the same command without flags checks the real Firebase manifest and all affected public URL fingerprints. It makes no changes.
- Add `--publish` only after reviewing the checks and recording the previous version. The script keeps the full unchanged file manifest and existing serving settings, checks for changes to live during the operation, publishes only the explicit overlay, then checks public files. If the verification fails and that new version is still live, it releases the original version back onto the WAFA site. If an unexpected result occurs, use Hosting > Release history to roll back to the logged original version; do not recreate an old full deploy.

Post-release: rerun GEO, Grow My Website and PageSpeed on the canonical homepage and core pages. Click visible navigation, package cards and FAQ states, and open a dummy WhatsApp draft without sending. Validate Search Console URLs and ensure client demo checks still match. No real forms, payments or outbound messages during QA.

## Evidence so far

- Live baseline: 475 distinct sitemap URLs confirmed HTTP 200. Homepage Grow My Website 100; GEO homepage 98, Contact 95, Lahore 82, Saudi Arabia 90, Dubai/UAE 90, Riyadh 86, Pricing 98.
- Candidate: 481 sitemap URLs (two full Arabic buyer pages and four portfolio cases). Zero duplicate titles/descriptions, missing canonical mappings, multiple/missing H1s, missing img alt attributes or invalid JSON-LD syntax in the local canonical inventory. Syntax is not equivalent to Google's Rich Results Test.
- Corrected duplicate Urdu metadata, blog language reciprocity, crawler-group exceptions, stale Organization joins, navigation canonical targets and directory social-card metadata. Kept listed prices and removed unsupported compare-at strikes on the two main pricing pages. Existing first-year offer still has an Asia/Karachi cutoff. No changes to PAID offer terms or promotional packages.
- Reworked the Riyadh buyer page to remove unverified fixed rates, certifications and on-site promises; native Arabic Gulf home and new buyer pages use RTL. Business maps and social profile ownership were not assumed. No changes to YASCO or client domains. Only public features are represented in case studies.
- Matched-baseline and compressed local Lighthouse: homepage mobile 95→95, desktop 100→100; SEO, Accessibility and Best Practices 100/100 in those runs. Mobile LCP approximately 2.6s, so the 2.5s objective is **not verified**; desktop 0.5s and CLS 0. Lighthouse is laboratory evidence. No production INP or field Core Web Vitals claim.
- Automated browser checks cover six key routes and three buyer routes at 11 widths (320, 360, 375, 390, 412, 430, 768, 1024, 1366, 1440, 1920). The original Arabic landing overflow and post-load language reset were corrected. No claim that 481 pages each passed a manual browser test.
- A consent-gated analytics event adapter and privacy tests are provided but not loaded; supply a verified GA4 property and consent rules before enabling it. Counting a click as a lead or sale is prohibited.

## External and remaining verification

- Check live GEO, PageSpeed/CrUX, Google's Rich Results Test and actual form receiving after release. Current SEO baseline cannot be used as the release score. Use valid Organization profiles after the user supplies them; do not add sameAs placeholders.
- Search Console: validate URL Inspection on the root, pricing, Lahore, English/Arabic Saudi and UAE, and recently changed portfolio routes; submit the canonical sitemap; selectively request indexing on key validated pages; watch canonical and noindex reports. Do not claim current search snippets have updated until checked.
- Domain: HTTPS www currently serves the same homepage with an apex canonical; changing to a one-hop apex redirect requires the verified domain owner’s edge configuration and should not touch DNS used by mail or other sites.
- Audit long-tail legacy translations and price/authority claims as a separate editorial rollout against approved offers. New case studies cover four verifiable public sites. Al Syed's public response was not verifiable; Qureshi returned a small SPA shell without enough feature evidence for a substantive case study. Don't invent screenshots, implementation stacks, metrics or claims for either.
- Verify official address placement and hours before modifying Maps or business listings. Preserve remote service wording for Pakistan-to-KSA/UAE coverage. No profiles or backlinks were published.

## 90-day practical growth plan

**Days 1–30:** Verify Search Console coverage and site data. Improve the three service-to-enquiry paths with actual impressions: website cost in Pakistan, travel agency websites and hospital/clinic software. Publish one substantive package guide, a travel portal requirements guide and a hospital/clinic modules guide with separate public-site versus software scopes. Record qualified written-quote submissions separately from clicks. Keep approved package conditions consistent.

**Days 31–60:** Refresh the Saudi and UAE pages using questions from real leads. Publish ERP vs accounting, school software price factors, and Arabic website launch checklists. Ask clients for permission before publishing screenshots or attribution; add verified case studies and cross-links. Use Google Business Profile categories, real service areas, photos and reviews only after verifying ownership and location.

**Days 61–90:** Compare search impressions, indexed canonicals, organic written enquiries and top entry pages against the first 30-day baseline. Improve pages with impressions but few qualified enquiries. Address field LCP/INP if CrUX coverage exists. Add guides for online stores, maintenance, WhatsApp automation and POS based on buyer demand. Never buy links, promise rankings or turn a demo into a performance claim.

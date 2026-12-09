# Wafa Smart Tech — Complete Workspace Map

Generated 2026-12-09 for cloning onto another machine. This repository contains the **whole working folder** (nothing is git-ignored), including `dist/`, all build sources, demos, backups, Firebase config, and helper scripts.

## 1. Main website (production)
- **Deployed root:** `dist/` — Firebase Hosting serves this folder.
- **Live domain:** https://wafasmart.tech
- **Firebase project:** `wafasmart-tech` (`.firebaserc`)
- **Firebase config:** `firebase.json` (public: `dist`, cleanUrls false, rewrites/redirects/headers)
- **Firebase CLI login:** `sastishopping.store@gmail.com`
- **Deploy command:** `firebase deploy --only hosting --project wafasmart-tech`
- **Site contact email:** `devcommunitypk@gmail.com`

### Key source files
- `build/redesign-home.js` — live homepage + redesigned inner pages + `/services/*` routes + `/ur/*` pages + sitemap entries.
- `build/geo.js` — GEO/LLMO layer, schema injection, `llms.txt`, `llms-full.txt`, AI Q&A section. Runs **last**.
- `build/src/home2026/home.js` and `home.css` — front-end interactions and styles (language toggle, 3D cards, tilt, reveal).
- `build/src/data/site.js` — canonical site data (contact, packages, services, FAQs).
- `build/build.js` — legacy/static generator (writes many legacy pages, robots.txt, base sitemap).
- `build/blog-build.js`, `build/tools-build.js`, `build/health-card-pages.js`, `build/pillars-render.js`, `build/pro14k-render.js`, `build/courses-render.js` — section generators.

### Build order (safe full rebuild)
```
node build/build.js
node build/blog-build.js
node build/tools-build.js
node build/redesign-home.js
node build/geo.js
node build/health-card-pages.js   # restores health-card section/cross-links after blog rebuild
```
Then deploy with the Firebase command above.

## 2. Which files are the website vs demos
- **Production website:** `dist/index.html`, `dist/about.html`, `dist/services.html`, `dist/pricing.html`, `dist/contact.html`, `dist/ur/`, `dist/services/*/index.html`, plus all legacy service/industry/blog/tool pages listed in `dist/sitemap.xml`.
- **Guide/blog pages:** `dist/blog/*.html` and `dist/blog.html`.
- **Free tools:** `dist/tools/` and `dist/tools/index.html`.
- **Health-card guides:** `dist/blog/pm-digital-health-card-*.html` (5 pages).
- **Demo / standalone project pages:** every directory in `dist/` that starts with `demo` or `asma`, plus `dist/clinic1`–`clinic5`, `dist/hospital`, `dist/hospital1`, `dist/noor1`, `dist/noor2`, `dist/arooj1`–`arooj3`, `dist/rayyan*` style one-off HTML files. These are independent designs, not part of the main navigation.
- **Allied Hospital rebranded demos:** `hospital1`, `hospital`, `clinic1`, `noor2`, `noor1`, `asma2`, `asma1` (report: `ALLIED-REBRAND-REPORT.md`; backups in `backup-allied-2026-12-08/`).
- **AL AROOJ pages:** `dist/arooj1/`, `dist/arooj2/`, `dist/arooj3/` (separate designs; arooj2 and arooj3 are the same compact version).

### Top-level HTML files in dist (179)
- 12000-pkr-website-design-package-pakistan.html
- 404.html
- about.html
- admin.html
- affordable-web-development-packages-pakistan.html
- affordable-website-packages-dubai-uae.html
- ai-agent-automation-solutions-dubai-uae.html
- ai-agent-development-company-for-businesses.html
- ai-agents-pakistan.html
- ai-agents.html
- ai-automation-lahore.html
- ai-chatbot-whatsapp-automation-saudi-arabia.html
- ai-receptionist.html
- android-app.html
- arabic-english-bilingual-website-design-ksa.html
- aws-cloudflare-vps-cloud-deployment-services.html
- b2b-b2c-flight-gds-api-booking-portal.html
- b2b-export-website-design-sialkot.html
- banquet-hall.html
- blog.html
- business-pro-14000-pkr-website-package-pakistan.html
- car-dealer.html
- cloud-erp-software-saudi-arabia-arabic-english.html
- contact.html
- courier-logistics.html
- custom-crm-lead-automation-software.html
- custom-erp-zatca.html
- custom-software-development-company-pakistan.html
- custom-software-development-dubai.html
- demos.html
- design-studio.html
- donation-platform.html
- ecommerce-store.html
- ecommerce-website-developer-lahore.html
- ecommerce-website-development-dubai.html
- ecommerce-website-development-karachi.html
- ecommerce-website-development-riyadh.html
- ecommerce-website-lahore.html
- enterprise-erp-software-abu-dhabi-uae.html
- event-wedding.html
- expertise.html
- food-restaurant.html
- freelancing-course-pakistan.html
- full-stack-web-development-course.html
- generative-engine-optimization-geo-ai-ranking.html
- gym-fitness.html
- hacked-website-recovery.html
- hospital-clinic-pharmacy-management-software.html
- hospital-website.html
- hotel-website.html
- html-css-course-lahore.html
- import-export.html
- index.html
- industrial-erp-software-jubail-dammam.html
- ios-app.html
- javascript-course-pakistan.html
- job-portal.html
- law-firm.html
- lms-platform.html
- local-seo-google-business-profile-optimization.html
- logistics-delivery-app-development-jeddah.html
- mada-stc-pay-tabby-tamara-ecommerce-integration.html
- management-system.html
- meta-google-tiktok-performance-marketing-agency.html
- mobile-app-development-lahore.html
- mosque-website.html
- multi-tenant-saas-application-development.html
- multi-vendor-ecommerce-marketplace-development.html
- offline.html
- online-web-development-course.html
- paid-ads-management.html
- paytabs-telr-stripe-ecommerce-integration-uae.html
- pharmacy-store.html
- php-mysql-course-pakistan.html
- portfolio.html
- pos-billing-inventory-software-pakistan.html
- pos-billing.html
- pos-system-with-zatca-qr-saudi-arabia.html
- pricing.html
- privacy.html
- property-portal.html
- react-course-lahore.html
- react-nextjs-hono-full-stack-development.html
- real-estate-property-portal-saudi-arabia.html
- real-estate-website-crm-dubai-uae.html
- recovery.html
- restaurant-cloud-kitchen-pos-saudi-arabia.html
- salon-booking.html
- school-university-erp-management-system.html
- school-website.html
- seo-agency-dubai-abu-dhabi-uae.html
- seo-agency-saudi-arabia-google-ranking.html
- seo-services-agency-pakistan-top-ranking.html
- seo-services-lahore.html
- services-directory.html
- services.html
- shopify-woocommerce-store-development-pakistan.html
- software-development-company-riyadh.html
- software-house-in-jeddah-ksa.html
- software-house-in-karachi.html
- software-house-in-lahore.html
- software-house-islamabad-rawalpindi.html
- software-house-lahore.html
- software-house-pakistan.html
- software-house-rawalpindi.html
- solar-electronics-ecommerce-store-development.html
- team.html
- terms.html
- textile-garment-erp-software-faisalabad.html
- tourism-travel-booking-portal-dubai.html
- travel-agency-erp-zatca-invoicing-ksa.html
- travel-agency-website-development-pakistan.html
- travel-agency.html
- uae-corporate-tax-vat-accounting-erp-software.html
- umrah-hajj-booking-portal-makkah-madinah.html
- voice-agents.html
- web-design-development-rawalpindi.html
- web-design-services-umm-al-quwain-al-ain.html
- web-designing-company-lahore.html
- web-designing-lahore.html
- web-development-azad-kashmir-mirpur-muzaffarabad.html
- web-development-company-abu-dhabi.html
- web-development-company-dubai-uae.html
- web-development-company-faisalabad.html
- web-development-company-hyderabad-sindh.html
- web-development-company-jeddah.html
- web-development-company-karachi.html
- web-development-company-pakistan.html
- web-development-company-riyadh-saudi-arabia.html
- web-development-company-sialkot.html
- web-development-company-sukkur.html
- web-development-course-lahore.html
- web-development-course-pakistan.html
- web-development-dubai.html
- web-development-faisalabad.html
- web-development-gujranwala.html
- web-development-hyderabad.html
- web-development-islamabad.html
- web-development-karachi.html
- web-development-lahore.html
- web-development-mardan-swat.html
- web-development-multan.html
- web-development-pakistan.html
- web-development-peshawar.html
- web-development-rawalpindi.html
- web-development-services-abbottabad.html
- web-development-services-ajman.html
- web-development-services-dammam-khobar.html
- web-development-services-lahore.html
- web-development-services-madinah.html
- web-development-services-peshawar.html
- web-development-services-sargodha.html
- web-development-services-tabuk-neom.html
- website-design-buraidah-qassim-hail.html
- website-design-company-makkah.html
- website-design-company-sharjah.html
- website-design-lahore.html
- website-design-saudi-arabia.html
- website-design.html
- website-developer-bahawalpur.html
- website-developer-gujranwala.html
- website-developer-sahiwal.html
- website-development-company-gujrat.html
- website-development-company-islamabad.html
- website-development-company-multan.html
- website-development-ras-al-khaimah-fujairah.html
- website-development-services-quetta.html
- website-development-taif-abha-khamis-mushait.html
- website-development-under-14000.html
- website-management.html
- website-speed-core-web-vitals-optimization.html
- whatsapp-ai-sales-support-bot-development.html
- whatsapp-bot.html
- whatsapp-chatbot-pakistan.html
- windows-app.html
- windows-desktop-pos-erp-application-development.html
- wordpress-course-lahore.html
- zatca-phase-2-e-invoicing-software-saudi-arabia.html
- zero-advance-website-development-pakistan.html

### Directories in dist (53)
- ar
- arooj1
- arooj2
- arooj3
- asma1
- asma2
- assets
- blog
- clinic1
- clinic2
- clinic3
- clinic4
- clinic5
- courses
- demo1
- demo101
- demo102
- demo103
- demo2
- demo20
- demo21
- demo3
- demo30
- demo31
- demo32
- demo4
- demo40
- demo41
- demo42
- demo43
- demo44
- demo45
- demo60
- demo70
- demo71
- demo72
- demo73
- demo85
- demo86
- demo87
- demo88
- fileen
- hospital
- hospital1
- images
- industries
- locations
- noor1
- noor2
- previews
- services
- tools
- ur

## 3. Umrah Taxi project (separate repository)
The Umrah taxi site lives as three standalone demo pages:
- `dist/demo101/index.html` — "WAFA MRA TAXI | Premium Umrah Transportation"
- `dist/demo102/index.html` — "WAFA Umrah Taxi | وفاء تاكسي العمرة"
- `dist/demo103/index.html` — "WAFA Umrah Taxi | وافا تاكسي العمرة"

A clean copy of these three folders is in `umrah-taxi-site/` in this workspace and is pushed to the separate repo **wafasmart-umrah-taxi**. All images/assets are remote URLs inside the HTML; there are no local asset files.

## 4. Build scripts (31)
- anc.js
- blog-build.js
- blog-images.js
- blog-test.tmp.js
- browser-audit.js
- build.js
- courses-render.js
- fetch-images.js
- geo.js
- guide-link-mobile.tmp.js
- health-card-pages.js
- home-service-images.js
- home.js
- html-to-pdf.js
- info-images.js
- mcheck.js
- patch-existing.js
- pillars-render.js
- pro14k-render.js
- redesign-home.js
- rules.js
- rules2.js
- rules3.js
- rules4.js
- speedtest-check.js
- sweep-rates.js
- tools-audit.js
- tools-browser-test.js
- tools-build.js
- tools-smoke.js
- wire-celebrate.js

## 5. Notes for a new machine
1. Clone this repo: `git clone https://github.com/sastishoppingstore/wafasmart-tech-full.git`
2. Install Firebase CLI and login with the Firebase account above (`firebase login`).
3. Run `npm install` only for the Playwright dev dependency if browser tests are needed.
4. Edit build sources under `build/`, regenerate, then deploy.
5. `.env`, `.env.seo`, `gsc-sa.json` and similar config files are included because you asked for nothing to be ignored. Treat them as sensitive — rotate any exposed keys before making the repo public.
6. Do not paste GitHub tokens into files; use a local credential helper or environment variable for pushes.

## 6. New GitHub repositories created for this handover
- **Whole workspace:** https://github.com/sastishoppingstore/wafasmart-tech-full (branch `main`)
- **Umrah Taxi site only:** https://github.com/sastishoppingstore/wafasmart-umrah-taxi (branch `main`)

Both are new repositories. Nothing is git-ignored in either — every file from the working folder is included so a fresh clone can build and deploy without missing assets or config.

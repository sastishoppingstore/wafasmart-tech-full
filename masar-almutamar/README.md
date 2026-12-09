# Masar Almutamar Land Transport Company — شركه مسار المعتمر للنقل البري

Bilingual (EN/AR) Umrah-transport website on Firebase Hosting site `masar-almutamar`
in project `wafasmart-tech`. The existing `wafa-smart-tech` site is not modified.

Live: **https://masar-almutamar.web.app**
Admin: **https://masar-almutamar.web.app/admin.html** (passcode `masar2026`)

## Layout

```
masar-almutamar/
├── firebase.json        # hosting site + Firestore rules config
├── firestore.rules      # live content rules (path masar_almutamar/vehicles)
├── .firebaserc          # project wafasmart-tech
├── build/
│   └── generate_cars.py # regenerates cars/*.html, sitemap.xml, robots.txt
└── public/
    ├── index.html       # homepage
    ├── admin.html       # plain-HTML content manager
    ├── vehicles.json    # fallback seed data (used only if cloud is unreachable)
    ├── cars/*.html      # generated static detail pages
    ├── credits.html
    ├── 404.html
    └── assets/          # css, js, images, logo
```

## Edit content — no redeploy needed ✅

The live content is one Firestore document:
`masar_almutamar/vehicles` → `{ data: "<JSON string>", updatedAt: <ms> }`.

1. Open `admin.html` and enter the passcode (`masar2026` by default).
2. Edit company details, price text, descriptions, seats, or upload a vehicle photo.
   Photos are resized in the browser (1200 px page / 640 px card) and embedded as
   JPEG data URLs in the JSON.
3. Press **Save & publish**. The page writes straight to Firestore and the whole
   website shows the change on the next page load. **No build, file copy or
   `firebase deploy` is required.**
4. **Download vehicles.json** is only a backup / manual seed, not part of publishing.

To check an unpublished draft, open any page with `?preview=1` appended. Drafts are
kept in `localStorage` under `masar:vehicles` in the browser that made them.

> A Firestore document is limited to 1 MB. The admin refuses to publish if the data
> exceeds ~900 KB — upload fewer/smaller photos if that happens.

> **Security note:** the passcode and the Firestore write rule are browser-side only.
> Do not store secrets in the content document — it is public.

## Local preview

```bash
cd masar-almutamar
python3 -m http.server 8123 --directory public
# http://localhost:8123/
```

Local pages also read the live Firestore document, so testing there uses the same data.

## Regenerate car pages

Car pages are static for SEO and hydrated at runtime by `assets/js/site.js`. Only
regenerate them if the page structure changes or a vehicle slug is added manually:

```bash
cd masar-almutamar
python3 build/generate_cars.py
```

## Deploy the site itself (only needed for code/design changes)

```bash
cd /home/ubuntu/wafa-smart-tech/masar-almutamar
firebase deploy --only hosting --project wafasmart-tech
```

The `site` field in `firebase.json` targets only `masar-almutamar`, so the existing
`wafasmart-tech` site is untouched. Firestore rules are separate:
`firebase deploy --only firestore:rules --project wafasmart-tech`.

## Content notes

- WhatsApp / phone: `+966 54 322 1471` (`966543221471` in `vehicles.json`).
  The old Pakistani number is no longer used anywhere.
- Email: `masaralmutamar@gmail.com`.
- No numeric prices anywhere — every price is "WhatsApp for discounted price"
  / «واتساب لمعرفة السعر المخفض».
- Every service card opens a detail panel with 24/7 service, lowest rates in Saudi
  Arabia, VIP rides and all payment methods. The same panel is on every vehicle page.
- Payment methods: bank transfer, card machine (POS), cash (SAR), mobile wallets
  (Apple Pay / Google Pay) on request — all confirmed on WhatsApp.
- Only these seven vehicles exist: GMC Yukon, Mercedes S500, Camry, Staria, Coaster,
  Hiace and Big Bus, each using only its own image.

# Allied Hospital & Maternity Home Khanewal — 7-site branding update (2026-12-08)

## Identity applied everywhere
- **Name:** Allied Hospital & Maternity Home Khanewal
- **Phone:** +92 308 0080111 · `tel:+923080080111` · display `0308 0080111`
- **WhatsApp:** https://wa.me/923080080111
- **Address:** 7WWJ+7RM, Chak Shahana Road, Khanewal, Pakistan.
- **Hours:** 24 Hours / Open 24/7
- **Doctors:** Dr. Qurat and Dr. Iqra Qamar — MBBS, MCPS, DGO (only these two used; no additional names/qualifications invented)

## Updated URLs and status

| # | URL | Original design | HTTP | Old branding | New phone/address | Call | WhatsApp |
|---|-----|-----------------|------|--------------|-------------------|------|----------|
| 1 | https://wafasmart.tech/hospital1 | Preserved (CSS + image URLs byte-identical) | 200 | None left | Present | ✅ | ✅ |
| 2 | https://wafasmart.tech/hospital | Preserved | 200 | None left | Present | ✅ | ✅ |
| 3 | https://wafasmart.tech/clinic1 | Preserved | 200 | None left | Present | ✅ | ✅ |
| 4 | https://wafasmart.tech/noor2 | Preserved | 200 | None left | Present | ✅ | ✅ |
| 5 | https://wafasmart.tech/noor1 | Preserved | 200 | None left (image seed is not visible branding) | Present | ✅ | ✅ |
| 6 | https://wafasmart.tech/asma2 | Preserved | 200 | None left | Present | ✅ | ✅ (button added in existing `.btn` style; page had none) |
| 7 | https://wafasmart.tech/asma1 | Preserved | 200 | None left | Present | ✅ | ✅ |

## Safety / scope
- Backups of all seven original directories: `backup-allied-2026-12-08/{hospital1,hospital,clinic1,noor2,noor1,asma2,asma1}`.
- No source generators existed for these standalone pages; `dist/` is the source of truth. No unrelated site was modified.
- `<style>` blocks and all image URLs are byte-for-byte identical to the backups for all seven pages. Only identity, contact, hours, doctor and description text changed.
- No official Allied logo file or email address was supplied; per instruction, images were not changed. Old demo emails were replaced with the official phone number.
- Firebase deploy completed: `firebase deploy --only hosting --project wafasmart-tech`.

## Verification performed
- All seven URLs return HTTP 200 and contain the full hospital name, phone, address and 24/7 hours.
- Automated scan across the seven directories found no remaining old names, clinic names, phone numbers, WhatsApp numbers or addresses.
- Browser-level mobile/desktop screenshot comparison could not be run (Playwright browser binary not installed in this environment); design preservation was verified structurally by identical CSS and identical image URLs.

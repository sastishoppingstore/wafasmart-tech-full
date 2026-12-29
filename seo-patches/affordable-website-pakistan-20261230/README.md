# WAFA Smart Tech: affordable website development SEO (30 Dec 2026)

Scope: exactly four public pages of wafasmart.tech. Existing buyer-intent package page targets affordable website development, low-cost website design and small-business website pricing. Its approved real package prices, offer end date, canonical URL, existing branding, all existing CSS, WhatsApp recipient and links remain unchanged. Add three buyer questions, structured service/FAQ data that matches visible copy, and descriptive internal links from the homepage, pricing page and Pakistan web development service. No duplicate city/keyword pages.

The current live HTML at the apex and www host was verified 200; canonical points to apex. The sitemap contains 481 URLs and the existing affordable page is already listed. Free homepage basic scan 100/100 is not a ranking guarantee. The search result index showed old wording and prices; actual live pages use current approved prices. No claim of ranking improvement or query volume.

## Safe deployment

This is deliberately a selective patch: the files in the repository's ordinary dist directory differ substantially from the currently deployed Firebase Hosting site (including out-of-date pricing). DO NOT deploy the ordinary branch's complete dist, merge to main, or run the outdated predeploy generator.

1. Obtain and back up the exact currently working Firebase Hosting release's full source/hosting tree for project wafasmart-tech. Verify every existing route remains present. Never overwrite any other Firebase site or the YASCO/Alif ERP.
2. Use an isolated copy of that exact deployed source. Run python3 seo-patches/affordable-website-pakistan-20261230/apply.py /path/to/current-dist. The script checks every original SHA-256 and all new SHA-256s before writing. If a file was changed, STOP and report; do not force overwrite.
3. Confirm the diff touches only the four listed HTML pages. Test the existing homepage and pricing links, existing package CTA, mobile layout, canonical, indexability and JSON-LD. Preserve all other URLs, Firebase config/rewrites, assets, and existing services.
4. Deploy only the verified complete merged Hosting tree, after creating a rollback backup and smoke testing. Verify the exact new copies at the public URLs; check Search Console URL inspection and request indexing for the dedicated package page and the Pakistan service page if access allows. Do not request indexing repeatedly or promise a particular ranking.

Local verification: original bytes captured from public HTTPS; no CSS changes, all 4 canonical URLs and H1 counts preserved; JSON-LD parses; patch output matches manifest byte-exact. No actual live deployment or Search Console indexing request performed yet.

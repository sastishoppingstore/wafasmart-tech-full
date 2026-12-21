# WAFA search review

Run from a clean full Git checkout with Node 22, Python 3.11+, lxml, Git and unzip. Use an unused directory outside the checkout.

    bash search-review/rebuild.sh /tmp/wafa-review

The historical build is pinned because its overlay manifests require exact input bytes. The new final pass reads only sitemap-listed marketing pages and the two AI summaries. It skips demo routes and preserves the earlier payment terms correction. The prior directory remains untouched. The review directory is a local candidate. review.csv records the changed paths and before/after hashes. inventory.csv is the sitemap audit. Only use the changed files after checking the current production hashes. Never deploy the whole reconstructed directory over the separately maintained live demos. Roll back only changed paths from the matching prior snapshot after checking the current hashes.

The review workflow has read-only permissions and never publishes. The build preserves published address wording and PostalAddress markup; no Maps or address change is part of this update. Existing case studies and the Fileen product guide remain accessible. Six client references come from the approved home and portfolio. The other two sites without detailed evidence are links, not invented case studies. Saudi pricing remains by written quotation pending an approved rate source. No social identities or analytics identifiers are added.

The local partial check uses the saved growth hosting overlay with the later public update applied on top. It omits pages absent from that snapshot. Never use --partial for a release. Live crawler scores, Core Web Vitals, Search Console indexing and received leads must be checked separately after approved deployment.

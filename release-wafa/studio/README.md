# WAFA studio preview

Base commit 2f46b3841a5ed333b87f239859671ceadcc9ca09 on release/wafa-verified-seo-20261219. Hosting reference run 50368819235. The verified SEO archive has SHA-256 931c9f1f707c4de67b0b1931c3c9ad5494f6852018a0256acece3150c8f81ba5.

Apply the Git patch in a clean checkout of that release. Use the original workflow to prepare the site up through the SEO overlay verification. For a local design preview the separate guest Wi-Fi generation step can be omitted. The guest page must use the original protected workflow for production.

After the original release has been prepared and verified, run from the repository root with APPROVED_DIR set to the extracted approved archive folder containing change-manifest.csv.

    cp -a dist preview-dist
    python3 release-wafa/studio/apply.py dist preview-dist "$APPROVED_DIR/change-manifest.csv"
    python3 -m http.server 8051 --directory preview-dist --bind 127.0.0.1

Open / and /ur/ locally. The script checks all 496 original hashes, then changes the main shared footer pages in the copy. It must run after the SEO build. Running the original site generator on top of the new output can undo the changes. There is no auto-deployment step in this patch.

After approval, use only the reviewed output with the existing production safeguards and the original Hosting site. Confirm the previous Hosting release is available for rollback before publishing. Do not replace the complete site with the partial overlay. Retain the original Firebase and DNS settings. Verify the live domain, both languages, offers and navigation after release. Roll back in Hosting to the preceding verified version if critical checks fail.

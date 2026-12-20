#!/usr/bin/env bash
# Run from a fresh checkout of the dedicated growth branch, not a deployed site.
set -euo pipefail
root=$(git rev-parse --show-toplevel)
cd "$root"
out=$(realpath -m "${1:?pass an unused output directory}")
test ! -e "$out"
mkdir -p "$out"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
node build/scripts/prepare-hosting-seo.js
cat release-wafa/approved-*.part > "$work/approved.zip"
echo "931c9f1f707c4de67b0b1931c3c9ad5494f6852018a0256acece3150c8f81ba5  $work/approved.zip" | sha256sum --check
unzip -q "$work/approved.zip" -d "$work/prior"
git apply --check "$work/prior/WAFA-SEO-GEO-verified.patch"
git apply "$work/prior/WAFA-SEO-GEO-verified.patch"
python3 release-wafa/verify.py "$work/prior" after
cp -a dist "$out/base"
python3 release-wafa/studio/apply.py dist "$out/base" "$work/prior/change-manifest.csv"
(cd "$out/base" && sha256sum --quiet -c "$root/release-wafa/studio.sha256")
cp -a "$out/base" "$out/candidate"
WAFA_MARKET_SOURCE="$out/base" node --test growth-release/*.test.js growth-release/test-growth-search.js
node growth-release/build-growth.js "$out/candidate"
python3 growth-release/audit-local.py "$out/base" "$out/before.csv"
python3 growth-release/audit-local.py "$out/candidate" "$out/after.csv"
python3 growth-release/publish-exact.py "$out/base" "$out/candidate" --local-check

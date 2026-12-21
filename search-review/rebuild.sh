#!/usr/bin/env bash
# No publishing. The historical hash checks require their exact source revision.
set -euo pipefail
root=$(realpath -m "${1:?Choose an unused output directory}")
test ! -e "$root"
here=$(git rev-parse --show-toplevel)
cd "$here"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone -q --local --no-checkout "$here" "$tmp/release"
cd "$tmp/release"
git checkout -q --detach 2cc69bcfafa6e4b334b06285d063a760e2cec2da
bash growth-release/reconstruct.sh "$root"
cp -a "$root/candidate" "$root/followup"
python3 buyer-content/apply-overlay.py "$root/candidate" "$root/followup"
cp -a "$root/followup" "$root/published-copy"
python3 published-copy/align-legacy.py "$root/followup" "$root/published-copy" "$root/scope-manifest.csv"
cmp published-copy/scope-manifest.csv "$root/scope-manifest.csv"
cp -a "$root/published-copy" "$root/prior"
python3 service-comparisons/compare-services.py "$root/published-copy" "$root/prior" "$root/comparisons.csv"
cmp service-comparisons/scope.csv "$root/comparisons.csv"
cd "$here"
python3 search-review/build.py "$root/prior" "$root/review"
python3 search-review/check.py "$root/prior" "$root/review"
node search-review/estimate.test.cjs "$root/review/pricing.html"
python3 growth-release/audit-local.py "$root/review" "$root/inventory.csv"

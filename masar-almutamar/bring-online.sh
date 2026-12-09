#!/usr/bin/env bash
# ---------------------------------------------------------------
# Masar Almutamar — SINGLE CLICK se site wapas LIVE
# Bas ek baar chalana hai:   ./bring-online.sh
# (wafa-smart-tech site par asar nahi hota)
# ---------------------------------------------------------------
set -e
cd "$(dirname "$0")"
PROJECT=wafasmart-tech
URL=https://masar-almutamar.web.app/index.html

echo "Deploying 'masar-almutamar' (deploy se site wapas live hoti hai) ..."
firebase deploy --only hosting --project "$PROJECT"

sleep 6
code=$(curl -s -o /dev/null -w "%{http_code}" "$URL" || true)
echo "Live check: HTTP $code"

if [ "$code" = "200" ]; then
  echo ""
  echo "DONE ✅  Site live hai: https://masar-almutamar.web.app"
else
  echo ""
  echo "WARNING ⚠️  Site abhi 200 nahi de rahi (HTTP $code). Thodi der baad dobara check karein."
  exit 1
fi

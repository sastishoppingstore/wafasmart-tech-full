#!/usr/bin/env bash
# ---------------------------------------------------------------
# Masar Almutamar — site ko TEMPORARILY OFFLINE kar deta hai
# (wafa-smart-tech site par asar nahi hota).
# Dobara live karne ke liye:  ./bring-online.sh
# ---------------------------------------------------------------
set -e
cd "$(dirname "$0")"
SITE=masar-almutamar
PROJECT=wafasmart-tech

echo "Disabling hosting for '$SITE' ..."
firebase hosting:disable --site "$SITE" --project "$PROJECT" --force

code=$(curl -s -o /dev/null -w "%{http_code}" https://masar-almutamar.web.app/ || true)
echo ""
echo "Site ab OFFLINE hai (HTTP $code = disabled page)."
echo "Dobara live karne ke liye:  ./bring-online.sh"

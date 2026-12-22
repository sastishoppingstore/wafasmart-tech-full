"""Rebuild only reviewed WAFA pages from their exact, public prior bytes."""
import concurrent.futures
import hashlib
import json
import subprocess
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parent
assert root.name == "quote-copy-fix"
repo = root.parent
scope = json.loads((root / "manifest.json").read_text())
data = scope["changes"]
allowed = {
    "pricing.html": "/pricing.html", "ur/pricing.html": "/ur/pricing.html",
    "pricing-details/travel-booking-portal.html": "/pricing-details/travel-booking-portal.html",
    "ur/pricing-details/travel-booking-portal.html": "/ur/pricing-details/travel-booking-portal.html",
    "services/travel-booking-portal-pakistan/index.html": "/services/travel-booking-portal-pakistan",
    "ur/services/travel-booking-portal-pakistan/index.html": "/ur/services/travel-booking-portal-pakistan",
}
assert set(data) == {"/assets/js/main.js", "/sw.js"} | {"/" + p for p in allowed}

def stage(relative):
    item = data["/" + relative]
    assert item["route"] == allowed[relative]
    assert item["candidate"] == "quote-copy-fix/pages/" + relative
    with urlopen(Request("https://wafasmart.tech" + item["route"],
                        headers={"Cache-Control": "no-cache", "User-Agent": "WAFA-Quote-Release/1"}), timeout=40) as response:
        assert response.status == 200
        assert response.url.startswith("https://wafasmart.tech/")
        body = response.read(2_000_001)
    assert hashlib.sha256(body).hexdigest() == item["before"], "Live page changed before release: " + relative
    out = repo / item["candidate"]
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(body)

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as group:
    list(group.map(stage, allowed))
subprocess.run(["node", str(root / "prepare-travel-enquiry-scope.js"), str(root / "pages")], check=True)
subprocess.run(["python3", str(root / "publish.py"), "--local-check"], check=True)

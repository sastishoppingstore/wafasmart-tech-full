"""Browser regression for three touched sections on exact repository fixtures."""
import functools
import json
import os
import shutil
import subprocess
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WIDTHS = [320, 360, 375, 390, 412, 430, 768, 1024, 1366, 1440, 1920]
ROUTES = ["web-development-lahore", "website-design-saudi-arabia", "web-development-company-dubai-uae"]

BASELINE = Path(os.getenv("WAFA_MARKET_BASELINE", str(HERE / "fixture"))).resolve()
INTEGRATED = os.getenv("WAFA_MARKET_CANDIDATE")

class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with tempfile.TemporaryDirectory() as root:
    shutil.copytree(Path(INTEGRATED) if INTEGRATED else BASELINE, root, dirs_exist_ok=True)
    for route in ROUTES:
        shutil.copyfile(BASELINE / f"{route}.html", Path(root) / f"base-{route}.html")
    if not INTEGRATED:
        subprocess.run(["node", "-e", "require('./prepare-market-answers')(process.argv[1])", root], cwd=HERE, check=True)
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietServer, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}/"
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("WAFA_CHROMIUM", "/tmp/chromium"), args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"])
        page = browser.new_page(reduced_motion="reduce", service_workers="block")
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
        for name in ROUTES:
            for width in WIDTHS:
                page.set_viewport_size({"width": width, "height": 900})
                page.set_default_timeout(6000)
                page.goto(f"{origin}base-{name}.html", wait_until="domcontentloaded")
                base = page.evaluate("document.documentElement.scrollWidth")
                page.goto(f"{origin}{name}.html", wait_until="domcontentloaded")
                compartment = page.locator("#compare-market-options")
                table = compartment.get_by_role("table")
                assert table.count() == 1
                r = table.bounding_box()
                assert r and r["x"] >= -1 and r["x"] + r["width"] <= width + 1, (name, width, r)
                measured = page.evaluate("document.documentElement.scrollWidth")
                assert measured <= width + 1, (name, width, measured, base)
                for link in compartment.get_by_role("link").all():
                    href = link.get_attribute("href")
                    if href.startswith("#"):
                        assert page.locator(href).count() == 1
                        if width in [390, 1440]:
                            link.click()
                            assert page.evaluate("location.hash") == href
                if "lahore" not in name:
                    assert page.locator("#arabic").evaluate("(el) => getComputedStyle(el).direction") == "rtl"
                details = page.locator("#faq details").first
                details.locator("summary").click()
                assert details.get_attribute("open") is not None
                if width in [390, 1440]:
                    compartment.screenshot(path=HERE / f"{name}-{width}-comparison.png", animations="disabled")
                report.append({"route":name, "width":width, "baseline_scroll_width":base, "updated_scroll_width":measured, "comparison_within_viewport":True})
        browser.close()
    print(json.dumps(report, indent=2))
    server.shutdown()

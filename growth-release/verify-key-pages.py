"""Public website smoke assertions; all requests stay on a local release copy."""
import functools
import json
import os
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright

DIST = Path(sys.argv[1]).resolve()
OUTPUT = Path(sys.argv[2]).resolve()
OUTPUT.mkdir(parents=True, exist_ok=True)
ROUTES = {"home":"/", "contact":"/contact.html", "pricing":"/pricing.html", "portfolio":"/portfolio.html", "arabic":"/ar/", "services":"/services.html"}
WIDTHS = [320, 360, 375, 390, 412, 430, 768, 1024, 1366, 1440, 1920]

class QuietServer(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try: super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError): pass
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietServer, directory=DIST))
threading.Thread(target=server.serve_forever, daemon=True).start()
origin = f"http://127.0.0.1:{server.server_port}"
report = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("WAFA_CHROMIUM", "/tmp/chromium"), args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"])
    page = browser.new_page(reduced_motion="reduce", service_workers="block")
    page.set_default_timeout(4500)
    page.route("**/*", lambda request: request.continue_() if request.request.url.startswith(origin + "/") else request.abort())
    page.add_init_script("window.__testOpen = []; window.open = (u) => { window.__testOpen.push(u); return null; };")
    exceptions = []
    page.on("pageerror", lambda err: exceptions.append(str(err)))
    ready = set()
    for view_name, route in ROUTES.items():
        for width in WIDTHS:
            page.set_viewport_size({"width": width, "height": 900})
            exceptions.clear()
            response = page.goto(origin + route, wait_until="load")
            if response.status != 200:
                raise AssertionError((route, response.status))
            h1 = page.locator("h1").count()
            assert h1 == 1, (route, h1)
            effective_width = page.evaluate("document.documentElement.scrollWidth")
            test = {"route": route, "viewport": width, "scroll_width": effective_width, "h1_count":h1, "runtime_errors":list(exceptions)}
            if view_name == "home" and width in [390,1440]:
                menu = page.locator("details.wa-sh-menu")
                if menu.is_visible():
                    menu.locator("summary").click()
                    assert menu.get_attribute("open") is not None
                    menu.locator("summary").click()
                    test["mobile_menu"] = "passed"
                faq = page.locator("details.st-question").first
                faq.locator("summary").click()
                assert faq.get_attribute("open") is not None
                test["home_faq"] = "passed"
                faq.locator("summary").click()
            if view_name == "arabic" and width in [390,1440]:
                test["arabic_rtl"] = page.locator("html").evaluate("(el) => ({ lang:el.lang, htmlDir:el.dir, computed:getComputedStyle(el).direction, body:getComputedStyle(document.body).direction })")
            if view_name == "pricing" and width in [390,1440]:
                wa_links = page.locator('main a[href^="https://wa.me/923246627054?text="]')
                expected = []
                for raw in wa_links.evaluate_all("(els) => els.map(e=>e.href)"):
                    parsed = urlparse(raw)
                    expected.extend(parse_qs(parsed.query).get("text", []))
                for value in ["12,000","14,000","20,000","25,000"]:
                    assert any(value in text for text in expected), value
                test["price_whatsapp_drafts"] = "passed"
            if view_name == "contact" and width in [390,1440]:
                form = page.locator("form[data-inquiry]")
                submit = form.locator('[type="submit"]')
                submit.click()
                assert "complete the highlighted" in form.locator(".status").inner_text()
                form.locator("#f-name").fill("Synthetic test")
                form.locator("#f-email").fill("synthetic@example.invalid")
                form.locator("#f-phone").fill("03000000000")
                form.locator("#f-service").select_option(label="Business Website")
                form.locator("#f-details").fill("Synthetic test; do not send.")
                submit.click()
                drafts = page.evaluate("window.__testOpen")
                assert len(drafts) == 1, drafts
                url = urlparse(drafts[0])
                assert url.netloc == "wa.me" and url.path == "/923246627054"
                assert "Business Website" in parse_qs(url.query)["text"][0]
                assert form.locator(".status a").get_attribute("href") == drafts[0]
                test["contact_form_draft_only"] = "passed"
                form.evaluate("(form) => form.reset()")
                form.locator(".status").evaluate("(el) => { el.textContent=''; }")
            if width in [390,1440]:
                page.evaluate("scrollTo(0,0)")
                page.screenshot(path=OUTPUT / f"{view_name}-{width}.png", animations="disabled")
                ready.add((view_name,width))
            report.append(test)
    browser.close()
(OUTPUT / "browser-report.json").write_text(json.dumps(report, indent=2))
print(f"{len(report)} page/viewports verified; {len(ready)} screenshots saved")
server.shutdown()

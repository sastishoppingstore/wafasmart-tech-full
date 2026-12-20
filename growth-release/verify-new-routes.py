import sys,json,threading
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
srv=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{srv.server_port}"
routes=["/","/ar/","/web-development-company-riyadh-saudi-arabia.html","/ar/website-design-saudi-arabia.html","/ar/web-development-company-dubai-uae.html","/portfolio.html"]+[f"/case-studies/{x}.html" for x in ["fileen-store","yasco-erp","yafco-construction","masar-almutamar"]]
rows=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=sys.argv[3],args=["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"])
 for w in [320,390,768,1440]:
  page=b.new_page(viewport={"width":w,"height":900},reduced_motion="reduce")
  errors=[]; page.on("pageerror",lambda err:errors.append(str(err)))
  page.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base+"/") or route.request.url.startswith("data:") else route.abort())
  for r in routes:
   errors.clear()
   response=page.goto(base+r,wait_until="load",timeout=20000)
   assert response and response.status==200,r
   assert page.locator("h1").count()==1,r
   if r.startswith("/ar/"):
    assert page.locator("html").get_attribute("lang")=="ar",r
    assert page.evaluate("getComputedStyle(document.body).direction")=="rtl",r
   viewport,scroll=page.evaluate("()=>[innerWidth,document.documentElement.scrollWidth]")
   assert scroll <= viewport+1,(r,w,scroll)
   boxes=page.locator("details summary").all()
   if "case-studies" not in r and r not in ["/","/ar/","/portfolio.html"] and boxes:
    case=page.locator("main details summary").first
    if case.count() and case.is_visible():
     case.click();assert case.locator("..").get_attribute("open") is not None
   assert not errors,(r,w,errors)
   if w in [390,1440] and r in ["/","/ar/website-design-saudi-arabia.html","/case-studies/fileen-store.html"]:
    page.screenshot(path=out / ((r.strip("/").replace("/","-").replace(".html","") or "home")+f"-{w}px.png"))
   rows.append({"path":r,"viewport":w,"scrollWidth":scroll,"http":response.status,"uncaughtErrors":len(errors)})
  page.close()
 b.close()
(out/"new-routes-report.json").write_text(json.dumps(rows,indent=2))
print("Passed",len(rows),"route and viewport checks")
srv.shutdown()

"""WAFA-only exact Hosting overlay. Default is preflight (no release writes)."""
import argparse,concurrent.futures,gzip,hashlib,json,os,re,time
from pathlib import Path
from urllib.error import HTTPError,URLError
from urllib.parse import urlencode,urlsplit
from urllib.request import Request,urlopen,build_opener,HTTPRedirectHandler
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl): return None
no_redirect=build_opener(NoRedirect())
from xml.etree import ElementTree

ORIGIN="https://wafasmart.tech"
SITE="sites/wafasmart-tech"
API="https://firebasehosting.googleapis.com/v1beta1/"
sha=lambda b:hashlib.sha256(b).hexdigest()
parser = argparse.ArgumentParser()
parser.add_argument("--local-check", type=Path)
parser.add_argument("--publish", action="store_true")
args = parser.parse_args()
assert not (args.local_check and args.publish)
root = Path(__file__).resolve().parent
layout={"/index.html":"/","/ur/index.html":"/ur/","/portfolio.html":"/portfolio.html","/ur/portfolio.html":"/ur/portfolio.html"}
record=json.loads((root/"manifest.json").read_text())
htmlkeys={k.lstrip("/") for k in layout}
assert htmlkeys <= set(record)
assetkeys=set(record)-htmlkeys
assert all(re.fullmatch(r"assets/img/client-preview-20261230/[a-z0-9-]+[.]jpg",k) for k in assetkeys)
assert len(assetkeys)<=8
for k in assetkeys: layout["/"+k]="/"+k
delta, routes={},{}
for k,route in layout.items():
    row=record[k.lstrip("/")]
    assert set(row)=={"before_sha256","after_sha256"}
    assert row["before_sha256"]!=row["after_sha256"]
    assert re.fullmatch(r"[a-f0-9]{64}",row["after_sha256"])
    assert (row["before_sha256"] is None and k.lstrip("/") in assetkeys) or (isinstance(row["before_sha256"],str) and re.fullmatch(r"[a-f0-9]{64}",row["before_sha256"]) and k.lstrip("/") in htmlkeys)
    routes[k],delta[k]=route,(row["before_sha256"],row["after_sha256"])
controls= json.loads((root/"controls.json").read_text())
assert set(controls)=={"/sitemap.xml","/robots.txt","/services.html","/demos.html","/pricing.html","/web-development-pakistan.html","/affordable-web-development-packages-pakistan.html"}
assert all(re.fullmatch(r"[a-f0-9]{64}",v) for v in controls.values())
import tempfile, subprocess, shutil
temp=tempfile.TemporaryDirectory(prefix="wafa-verified-clients-")
working=Path(temp.name)
if not args.local_check and not args.publish: raise SystemExit("Specify local-check or publish.")
for k,route in routes.items():
    if k.lstrip("/") in assetkeys:
        srcasset=root/"assets"/Path(k).name
        blob=srcasset.read_bytes()
        assert blob[:2]==bytes.fromhex("ffd8") and len(blob)<300000
        dest=working/k.lstrip("/")
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(blob)
        continue
    if args.local_check:
        blob=(args.local_check/k.lstrip("/")).read_bytes()
    else:
        req=Request(ORIGIN+route,headers={"Cache-Control":"no-cache","User-Agent":"WAFA-SEO-release/1","Accept-Encoding":"identity"})
        with urlopen(req,timeout=30) as resp:
            assert resp.status==200 and urlsplit(resp.geturl()).hostname=="wafasmart.tech"
            blob=resp.read()
    assert sha(blob)==delta[k][0], "Live source differs; no files changed: "+k
    (working/k.lstrip("/")).parent.mkdir(parents=True,exist_ok=True)
    (working/k.lstrip("/")).write_bytes(blob)
subprocess.run(["python3",str(root/"apply.py"),str(working),str(root/"preview-modes.json")],check=True)
cand={k:working/k.lstrip("/") for k in layout}
assert all(sha(v.read_bytes())==delta[k][1] for k,v in cand.items())
print("Exact WAFA scope:",len(delta),"changed files, no manifest removals.",flush=True)
if args.local_check: raise SystemExit(0)
token=os.environ.pop("WAFA_HOSTING_ACCESS_TOKEN","")
assert token and not any(x.isspace() for x in token),"Sign into Google Cloud for the scoped WAFA Hosting project first."
def api(route,method="GET",payload=None):
 url=route if route.startswith("https://") else API+route
 assert urlsplit(url).hostname in {"firebasehosting.googleapis.com","upload-firebasehosting.googleapis.com"}
 body=payload if isinstance(payload,bytes) or payload is None else json.dumps(payload).encode()
 h={"Authorization":"Bearer "+token}
 if body is not None:h["Content-Type"]="application/octet-stream" if isinstance(payload,bytes) else "application/json"
 try:
  with no_redirect.open(Request(url,body,h,method=method),timeout=90) as r:return json.loads(r.read() or b"{}")
 except HTTPError as e:
  raise RuntimeError(f"Firebase {method} returned HTTP {e.code}; stopped") from None
def current():
 version=api(SITE+"/channels/live/releases?pageSize=1")["releases"][0]["version"]["name"]
 assert re.fullmatch(re.escape(SITE)+r"/versions/[-\w]+",version)
 return version
def manifest(ver):
 out={};page=""
 while True:
  result=api(ver+"/files?"+urlencode({"pageSize":1000,"pageToken":page}))
  for f in result.get("files",[]):
   assert f["path"].startswith("/") and f.get("status","ACTIVE")=="ACTIVE"
   assert f["path"] not in out and re.fullmatch(r"[a-f0-9]{64}",f["hash"])
   out[f["path"]]=f["hash"]
  page=result.get("nextPageToken","")
  if not page:return out
def public(pair):
 route,digest=pair
 for retry in range(4):
  try:
   req=Request(ORIGIN+route,headers={"Cache-Control":"no-cache","User-Agent":"Wafa-Smart-Tech-Release-Verification/1"})
   with urlopen(req,timeout=20) as resp:
    if digest is not None and resp.status==200 and urlsplit(resp.geturl()).hostname=="wafasmart.tech" and sha(resp.read())==digest:return None
  except HTTPError as e:
   if e.code==404 and digest is None:return None
   if e.code!=429 and e.code<500:return route
  except (TimeoutError,URLError):pass
  time.sleep(2*(retry+1))
 return route
def verify(rows):
 with concurrent.futures.ThreadPoolExecutor(8) as pool:
  failures=[x for x in pool.map(public,rows) if x is not None]
 if failures:raise RuntimeError("Public fingerprint mismatch or unavailable URL: "+", ".join(failures[:20]))
def release(dest,message):
 return api(SITE+"/channels/live/releases?"+urlencode({"versionName":dest}),"POST",{"message":message})
src=current()
assert src=="sites/wafasmart-tech/versions/69a17d8534c85b7f","Live Hosting release changed; review new baseline before publish."
old=api(src)
start=manifest(src)
assert old["status"]=="FINALIZED" and int(old["fileCount"])==len(start)
assert len(start)>100 and all(k in start for k in ["/index.html","/pricing.html","/sitemap.xml","/robots.txt","/services.html","/demos.html"])
assert all((k in start)==(v[0] is not None) for k,v in delta.items())
verify([(routes[k],v[0]) for k,v in delta.items() if v[0] is not None] + list(controls.items()))
assert current()==src,"Production changed during preflight"
print("Preflight verified",src,len(start),"files.",flush=True)
if not args.publish:raise SystemExit(0)
cfg=old["config"]
assert isinstance(cfg,dict)
dst=api(SITE+"/versions","POST",{"config":cfg})["name"]
assert dst.startswith(SITE+"/versions/") and dst!=src
payloads={}
next_manifest=dict(start)
for k in delta:
 blob=gzip.compress(cand[k].read_bytes(),compresslevel=9,mtime=0)
 digest=sha(blob);payloads[digest]=blob;next_manifest[k]=digest
entries=list(next_manifest.items())
for i in range(0,len(entries),1000):
 r=api(dst+":populateFiles","POST",{"files":dict(entries[i:i+1000])})
 for digest in r.get("uploadRequiredHashes",[]):
  assert digest in payloads,"Unexpected upload request for unchanged production data"
  api(r["uploadUrl"].rstrip("/")+"/"+digest,"POST",payloads[digest])
api(dst+"?updateMask=status","PATCH",{"status":"FINALIZED"})
final=api(dst)
assert final["status"]=="FINALIZED" and final["config"]==cfg and manifest(dst)==next_manifest
assert current()==src,"Production changed since preflight"
assert release(dst,"WAFA public clients portfolio and verified homepage previews")["version"]["name"]==dst
assert current()==dst
print("Released",dst,"rollback",src,flush=True)
try:
 verify([(routes[k],v[1]) for k,v in delta.items()] + list(controls.items()))
except RuntimeError:
 if current()==dst:
  assert release(src,"Rollback WAFA portfolio previews after failed verification")["version"]["name"]==src
  assert current()==src
  print("Rolled back to",src,flush=True)
 raise
print("All changed public URLs and protected sample demos match tested bytes.",flush=True)


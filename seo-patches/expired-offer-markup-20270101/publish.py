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
import base64
records=json.loads((root/"patch-bundle.json").read_text())
assert len(records)==59 and len({r["route"] for r in records})==len(records)
controls=json.loads((root/"controls.json").read_text())
assert controls and all(re.fullmatch(r"[a-f0-9]{64}",v) for v in controls.values())
routes,delta,cand={},{},{}
for r in records:
 route=r["route"]
 assert route.startswith("/") and not route.startswith("//") and ".." not in route and "?" not in route and "#" not in route
 assert all(re.fullmatch(r"[a-f0-9]{64}",r[x]) for x in ("before_sha256","after_sha256"))
 if args.local_check:
  original=(args.local_check/(route.strip("/").replace("/","___") or "index.html")).read_bytes()
 else:
  req=Request(ORIGIN+route,headers={"Cache-Control":"no-cache","User-Agent":"WAFA-SEO-release/1","Accept-Encoding":"identity"})
  with urlopen(req,timeout=30) as resp:
   assert resp.status==200 and urlsplit(resp.geturl()).hostname=="wafasmart.tech"
   original=resp.read()
 assert sha(original)==r["before_sha256"],("Live source changed",route)
 lines=original.decode("utf-8").splitlines(keepends=True)
 edits=json.loads(gzip.decompress(base64.b64decode(r["ops"],validate=True)))
 previous=len(lines)
 for i,j,replacement in reversed(edits):
  assert 0<=i<=j<=previous and isinstance(replacement,str),(route,i,j,previous)
  lines[i:j]=[replacement];previous=i
 blob="".join(lines).encode("utf-8")
 assert sha(blob)==r["after_sha256"] and r["before_sha256"]!=r["after_sha256"]
 routes[route]=route;delta[route]=(r["before_sha256"],r["after_sha256"]);cand[route]=blob
if args.local_check:
 for route, v in delta.items():
  p=args.local_check / (route.strip("/").replace("/","___") or "index.html")
  assert sha(p.read_bytes())==v[0],route
 print("Verified all",len(delta),"record hashes; no deployment in local check.")
 raise SystemExit(0)
if not args.publish: raise SystemExit("Specify local-check or publish.")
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
old=api(src)
start=manifest(src)
assert old["status"]=="FINALIZED" and int(old["fileCount"])==len(start)
assert len(start)>100 and all(k in start for k in ["/index.html","/pricing.html","/sitemap.xml","/robots.txt","/services.html","/demos.html"])
# Resolve each public route to its one exact Firebase physical file, never guess a rewrite.
physical={}
for route in delta:
 candidates=["/index.html"] if route=="/" else [route] if route.endswith((".html",".txt",".xml")) else [route,route+".html",route.rstrip("/")+"/index.html"]
 valid=[p for p in candidates if p in start]
 assert len(valid)==1,(route,valid)
 physical[route]=valid[0]
assert len(set(physical.values()))==len(physical)
verify([(routes[k],v[0]) for k,v in delta.items()] + list(controls.items()))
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
 blob=gzip.compress(cand[k],compresslevel=9,mtime=0)
 digest=sha(blob);payloads[digest]=blob;next_manifest[physical[k]]=digest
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
assert release(dst,"WAFA expired offer structured-data cleanup")["version"]["name"]==dst
assert current()==dst
print("Released",dst,"rollback",src,flush=True)
try:
 verify([(routes[k],v[1]) for k,v in delta.items()] + list(controls.items()))
except RuntimeError:
 if current()==dst:
  assert release(src,"Rollback WAFA expired offer markup cleanup after failed verification")["version"]["name"]==src
  assert current()==src
  print("Rolled back to",src,flush=True)
 raise
print("All changed public URLs and protected sample demos match tested bytes.",flush=True)


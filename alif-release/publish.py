"""Publish only the screened /alif site; preserve all existing Hosting files."""
import concurrent.futures,copy,gzip,hashlib,json,os,re,time
from pathlib import Path
from urllib.error import HTTPError,URLError
from urllib.parse import urlencode,urlsplit
from urllib.request import Request,urlopen
ORIGIN="https://wafasmart.tech"
SITE="sites/wafasmart-tech"
API="https://firebasehosting.googleapis.com/v1beta1/"
sha=lambda b:hashlib.sha256(b).hexdigest()
root=Path("alif-local-candidate")
data=json.loads((root/"manifest.json").read_text())
assert len(data)==88 and sum(p.endswith(".html") for p in data)==39 and "alif/index.html" in data
cand={}
for p,d in data.items():
 assert re.fullmatch(r"alif/(?:[a-z0-9-]+\.html|assets/[a-f0-9]{20}\.(?:webp|ttf))",p) and p!="alif/admin.html"
 f=root/"files"/p
 assert f.is_file() and not f.is_symlink() and sha(f.read_bytes())==d
 cand["/"+p]=f
control_routes=["/","/pricing.html","/Rehmat","/customer","/driver","/restaurant"]
def public_bytes(route):
 req=Request(ORIGIN+route,headers={"Cache-Control":"no-cache","User-Agent":"Wafa-Smart-Tech-Release-Verification/1"})
 with urlopen(req,timeout=20) as r:
  assert r.status==200
  return sha(r.read())
token=os.environ.pop("WAFA_HOSTING_ACCESS_TOKEN","")
assert token and not any(x.isspace() for x in token),"Sign into Google Cloud for the scoped WAFA Hosting project first."
def api(route,method="GET",payload=None):
 url=route if route.startswith("https://") else API+route
 assert urlsplit(url).hostname in {"firebasehosting.googleapis.com","upload-firebasehosting.googleapis.com"}
 body=payload if isinstance(payload,bytes) or payload is None else json.dumps(payload).encode()
 h={"Authorization":"Bearer "+token}
 if body is not None:h["Content-Type"]="application/octet-stream" if isinstance(payload,bytes) else "application/json"
 try:
  with urlopen(Request(url,body,h,method=method),timeout=90) as r:return json.loads(r.read() or b"{}")
 except HTTPError as e:
  raise RuntimeError(f"Firebase {method} returned HTTP {e.code}; stopped") from None
def current():
 version=api(SITE+"/releases?pageSize=1")["releases"][0]["version"]["name"]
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
 for retry in range(3):
  try:
   req=Request(ORIGIN+route,headers={"Cache-Control":"no-cache","User-Agent":"Wafa-Smart-Tech-Release-Verification/1"})
   with urlopen(req,timeout=20) as resp:
    if digest is None or resp.status!=200 or sha(resp.read())!=digest:return route
    return None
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
 return api(SITE+"/releases?"+urlencode({"versionName":dest}),"POST",{"message":message})

src=current()
old=api(src)
start=manifest(src)
assert old["status"]=="FINALIZED" and int(old["fileCount"])==len(start) and len(start)>100
assert all(k in start for k in ["/index.html","/pricing.html","/Rehmat.html","/customer.html"])
assert not any(p in ("/alif.html","/alif") or p.startswith("/alif/") for p in start)
with concurrent.futures.ThreadPoolExecutor(6) as pool:
 controls=list(zip(control_routes,pool.map(public_bytes,control_routes)))
verify([("/alif",None),("/alif/index.html",None),*controls])
assert current()==src,"Production changed during preflight"
print("Verified production baseline",src,len(start),"files",flush=True)
cfg=copy.deepcopy(old["config"])
assert not any(r.get("glob")=="/alif" or r.get("path")=="/alif/index.html" for r in cfg.get("rewrites",[]))
cfg["rewrites"]=[{"glob":"/alif","path":"/alif/index.html"},*cfg.get("rewrites",[])]
dst=api(SITE+"/versions","POST",{"config":cfg})["name"]
assert dst.startswith(SITE+"/versions/") and dst!=src
payloads={}
expected=dict(start)
for path,f in cand.items():
 blob=gzip.compress(f.read_bytes(),compresslevel=9,mtime=0)
 digest=sha(blob)
 payloads[digest]=blob
 expected[path]=digest
entries=list(expected.items())
for i in range(0,len(entries),1000):
 r=api(dst+":populateFiles","POST",{"files":dict(entries[i:i+1000])})
 def put(d):
  assert d in payloads,"Unexpected upload request for unchanged data"
  return api(r["uploadUrl"].rstrip("/")+"/"+d,"POST",payloads[d])
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  list(pool.map(put,r.get("uploadRequiredHashes",[])))
api(dst+"?updateMask=status","PATCH",{"status":"FINALIZED"})
final=api(dst)
assert final["status"]=="FINALIZED" and final["config"]==cfg and manifest(dst)==expected
assert current()==src,"Production changed before release"
assert release(dst,"Publish Alif Venture website only")["version"]["name"]==dst
try:
 assert current()==dst
 verify([("/"+p,d) for p,d in data.items()]+[("/alif",data["alif/index.html"]),("/alif/admin.html",None),*controls])
except Exception:
 if current()==dst:
  assert release(src,"Rollback Alif publish after verification failure")["version"]["name"]==src
  assert current()==src
  print("Rolled back",src,flush=True)
 raise
print("Released",dst,"rollback",src,"39 pages and 49 assets verified; control pages unchanged.",flush=True)

"""WAFA-only exact Hosting overlay. Default is preflight (no release writes)."""
import argparse,concurrent.futures,gzip,hashlib,json,os,re,time
from pathlib import Path
from urllib.error import HTTPError,URLError
from urllib.parse import urlencode,urlsplit
from urllib.request import Request,urlopen
from xml.etree import ElementTree

ORIGIN="https://wafasmart.tech"
SITE="sites/wafasmart-tech"
API="https://firebasehosting.googleapis.com/v1beta1/"
sha=lambda b:hashlib.sha256(b).hexdigest()
parser=argparse.ArgumentParser()
parser.add_argument("base",type=Path);parser.add_argument("candidate",type=Path)
parser.add_argument("--local-check",action="store_true")
parser.add_argument("--publish",action="store_true")
args=parser.parse_args()
assert not (args.local_check and args.publish)
def all_files(root):
 return {"/"+str(f.relative_to(root)):f for f in root.rglob("*") if f.is_file() and not f.is_symlink()}
def canonical_files(root):
 result={}
 for loc in ElementTree.parse(root/"sitemap.xml").findall(".//{*}loc"):
  u=urlsplit(loc.text)
  assert u.hostname=="wafasmart.tech" and u.scheme=="https" and not(u.query or u.fragment or u.username)
  stem=u.path.rstrip("/")
  match=next((x for x in [u.path,stem+"/index.html",stem+".html"] if (root/x.lstrip("/")).is_file()),None)
  assert match,"Missing canonical route"
  assert match not in result,"Duplicate canonical file "+match
  result[match]=u.path
 return result
base,cand=all_files(args.base),all_files(args.candidate)
routes=canonical_files(args.candidate)
assert set(base)<=set(cand),"Release would remove files"
delta={k:(sha(base[k].read_bytes()) if k in base else None,sha(f.read_bytes())) for k,f in cand.items() if k not in base or base[k].read_bytes()!=f.read_bytes()}
txts={"/llms.txt","/llms-full.txt","/robots.txt","/sitemap.xml"}
assert delta and len(delta)<=490
for k,(old,new) in delta.items():
 assert k in txts or k in routes, "Path outside canonical site: "+k
 assert not re.match(r"^/(?:admin|wifi|rehmat|driver|customer|restaurant|fileen|demo[0-9]+)(?:/|\.html$|$)",k,re.I), "Protected path: "+k
 if old is None:
  assert re.fullmatch(r"/(?:ar/(?:website-design-saudi-arabia|web-development-company-dubai-uae)|case-studies/(?:fileen-store|yasco-erp|yafco-construction|masar-almutamar))\.html",k), "Unexpected new path "+k
 assert re.fullmatch(r"[a-f0-9]{64}",new)
print("Checked",len(cand),"files; exact changed allowlist:",len(delta),"; added:",sum(v[0] is None for v in delta.values()),flush=True)
if args.local_check:raise SystemExit(0)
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
assert old["status"]=="FINALIZED" and int(old["fileCount"])==len(start)
assert len(start)>100 and all(k in start for k in ["/index.html","/pricing.html","/Rehmat.html","/customer.html","/admin.html"])
assert all((k in start)==(v[0] is not None) for k,v in delta.items())
verify([(routes.get(k,k),v[0]) for k,v in delta.items()])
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
assert release(dst,"WAFA first-party SEO and bilingual release, exact manifest")["version"]["name"]==dst
assert current()==dst
print("Released",dst,"rollback",src,flush=True)
try:
 verify([(routes.get(k,k),v[1]) for k,v in delta.items()] + [
  ("/Rehmat",sha(base["/Rehmat.html"].read_bytes())),
  ("/customer",sha(base["/customer.html"].read_bytes())),
 ])
except RuntimeError:
 if current()==dst:
  assert release(src,"Rollback WAFA SEO candidate after failed verification")["version"]["name"]==src
  assert current()==src
  print("Rolled back to",src,flush=True)
 raise
print("All changed public URLs and protected sample demos match tested bytes.",flush=True)

import argparse, gzip, hashlib, json, os, re, subprocess, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path

SITE="sites/wafasmart-tech"
API="https://firebasehosting.googleapis.com/v1beta1/"
TARGET="/Rehmat.html"
EXPECTED="fada419915fa6edcf92bdef7be9ac3e12f7f760779f650cb456eda15fde971a8"

def api(path, method="GET", data=None):
    dest=path if path.startswith("https://") else API+path
    assert urllib.parse.urlparse(dest).hostname in {"firebasehosting.googleapis.com","upload-firebasehosting.googleapis.com"}, "Unexpected API origin"
    headers={"Authorization":"Bearer "+token}
    if data is not None:
        headers["Content-Type"]="application/octet-stream" if isinstance(data,bytes) else "application/json"
    body=data if isinstance(data,bytes) or data is None else json.dumps(data).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(dest,body,headers,method=method),timeout=90) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Firebase {method} {urllib.parse.urlparse(dest).path} returned {e.code}. No further action attempted.") from None

def current():
    v=api(SITE+"/releases?pageSize=1")["releases"][0]["version"]["name"]
    assert re.fullmatch(re.escape(SITE)+r"/versions/[a-zA-Z0-9_-]+",v)
    return v

def files(version):
    result={}
    page=""
    while True:
        q=urllib.parse.urlencode({"pageSize":1000,"pageToken":page})
        d=api(version+"/files?"+q)
        for row in d.get("files",[]):
            assert row["path"].startswith("/") and re.fullmatch(r"[a-f0-9]{64}",row["hash"])
            assert row.get("status","ACTIVE")=="ACTIVE"
            assert row["path"] not in result, "Duplicate version path"
            result[row["path"]]=row["hash"]
        page=d.get("nextPageToken","")
        if not page:return result

def verify_page(url,digest):
    request=urllib.request.Request(url,headers={"Cache-Control":"no-cache"})
    with urllib.request.urlopen(request,timeout=30) as response:
        assert response.status==200
        assert hashlib.sha256(response.read()).hexdigest()==digest, "Live response not the tested artifact"

parser=argparse.ArgumentParser()
parser.add_argument("html",type=Path)
parser.add_argument("--resume-version",default="",help="Verify and release an existing finalized Rehmat candidate")
parser.add_argument("--publish",action="store_true",help="Release the verified addition to the live site")
args=parser.parse_args()
artifact=args.html.read_bytes()
assert hashlib.sha256(artifact).hexdigest()==EXPECTED,"Untested HTML bytes"
token=os.environ.pop("REHMAT_HOSTING_ACCESS_TOKEN", "") or subprocess.check_output(["gcloud","auth","print-access-token"],text=True,stderr=subprocess.DEVNULL).strip()
assert token and not any(c.isspace() for c in token), "Cloud Shell authentication required"
src=current()
old=api(src)
m=files(src)
print("Live baseline:",src,"files:",len(m),flush=True)
assert old["status"]=="FINALIZED" and len(m)==int(old["fileCount"]) and len(m)>30
assert not any(x.casefold() in {"/rehmat","/rehmat.html","/rehmat/index.html"} for x in m),"Existing Rehmat content; stop before changing it"
assert all(x in m for x in ["/index.html","/pricing.html","/customer.html","/driver.html"])
cfg=json.loads(json.dumps(old["config"]))
rewrite={"glob":"/Rehmat{,/}","path":TARGET}
header={"glob":"/Rehmat{,.html,/}","headers":{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive"}}
assert not any("rehmat" in (r.get("glob","")+r.get("regex","")).lower() for k in ("rewrites","redirects","headers") for r in cfg.get(k,[]))
cfg["rewrites"]=[rewrite]+cfg.get("rewrites",[])
cfg["headers"]=cfg.get("headers",[])+[header]
if not args.publish:
 print("Read-only preflight passed. No Hosting version or release created.")
 sys.exit(0)
archive=gzip.compress(artifact,compresslevel=9,mtime=0)
digest=hashlib.sha256(archive).hexdigest()
manifest=dict(m,**{TARGET:digest})
if args.resume_version:
    assert re.fullmatch(r"[a-zA-Z0-9_-]+",args.resume_version)
    dest=SITE+"/versions/"+args.resume_version
    print("Resuming candidate:",dest,flush=True)
else:
    dest=api(SITE+"/versions","POST",{"config":cfg})["name"]
    print("Candidate:",dest,flush=True)
    assert dest.startswith(SITE+"/versions/") and dest!=src
    items=list(manifest.items())
    for begin in range(0,len(items),1000):
        d=api(dest+":populateFiles","POST",{"files":dict(items[begin:begin+1000])})
        needed=d.get("uploadRequiredHashes",[])
        assert set(needed).issubset({digest}), "Unexpected requests for existing file bytes; no release"
        if digest in needed:api(d["uploadUrl"].rstrip("/")+"/"+digest,"POST",archive)
    api(dest+"?updateMask=status","PATCH",{"status":"FINALIZED"})
final=api(dest)
assert final["status"]=="FINALIZED", "Candidate must be finalized before release"
actual=files(dest)
assert actual==manifest and int(final.get("fileCount",len(actual)))==len(manifest),"Candidate file manifest differs from the planned one-file addition"
seen=final["config"]
assert seen==cfg,"Candidate serving config differs from the planned two rules"
assert current()==src,"Live version changed in the meantime. Candidate was not released."
rel=api(SITE+"/releases?"+urllib.parse.urlencode({"versionName":dest}),"POST",{"message":"Add isolated Rehmat customer/admin demo; preserve all current live files"})
assert rel.get("version",{}).get("name")==dest and current()==dest
print("Released:",dest,"rollback:",src,flush=True)
verify_page("https://wafasmart.tech/Rehmat?deploy-verification="+digest[:12],EXPECTED)
print("Confirmed /Rehmat HTTP 200 and exact tested Demo bytes.")

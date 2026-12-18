import csv, hashlib, pathlib, sys, urllib.request
folder=pathlib.Path(sys.argv[1])
phase=sys.argv[2]
rows=list(csv.DictReader(open(folder/'change-manifest.csv')))
assert len(rows)==496
for row in rows:
 path=row['repository_path']
 p=pathlib.Path(path)
 assert not p.is_absolute() and '..' not in p.parts and p.parts[0] in ('dist','build')
 assert not p.is_symlink()
 before=row['baseline_sha256']
 expect=before if phase=='before' else row['candidate_sha256']
 if not expect:
  assert not p.exists(),path
 else:
  assert hashlib.sha256(p.read_bytes()).hexdigest()==expect,path
 if phase=='before' and path in ('dist/index.html','dist/pricing.html','dist/contact.html'):
  req=urllib.request.Request(row['url'],headers={'Cache-Control':'no-cache','User-Agent':'WAFA authorized deployment validation'})
  with urllib.request.urlopen(req,timeout=20) as r:
   assert r.geturl()==row['url']
   assert hashlib.sha256(r.read()).hexdigest()==before, path+' live baseline mismatch'
print(f'All {len(rows)} {phase} fingerprints match.')

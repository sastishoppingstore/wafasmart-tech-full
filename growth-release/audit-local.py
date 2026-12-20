"""Inventory the canonical sitemap, checking files in the reconstructed Hosting build."""
import argparse,csv,collections,hashlib,json,re
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
from pathlib import Path
from xml.etree import ElementTree
ap=argparse.ArgumentParser()
ap.add_argument("root",type=Path);ap.add_argument("report",type=Path)
args=ap.parse_args()
domain="https://wafasmart.tech"
class Scan(HTMLParser):
 def __init__(self):
  super().__init__();self.a=[]; self.links=[];self.robots=[];self.h=collections.Counter()
  self.meta={}; self.title='';self.tag='';self.words=[];self.nested=[]; self.images=0;self.missing=0;self.empty=0
  self.schemas=[];self.ld=None;self.lang='';self.canonical='';self.h1=[];self.current_h1=False
 def handle_starttag(self,tag,attrs):
  d=dict(attrs);self.tag=tag
  if tag in ['script','style','noscript','svg']: self.nested.append(tag)
  if tag=='html':self.lang=d.get('lang','')
  if tag=='h1':self.current_h1=True
  if re.fullmatch('h[1-6]',tag):self.h[tag]+=1
  if tag=='meta':self.meta[d.get('name','').lower()]=d.get('content','')
  if tag=='link' and d.get('rel')=='canonical': self.canonical=d.get('href','')
  if tag=='a' and d.get('href'):self.links.append(d['href'])
  if tag=='img':
   self.images+=1;self.missing+='alt' not in d;self.empty+=d.get('alt',None)==''
  if tag=='script' and d.get('type','').casefold()=='application/ld+json':self.ld=''
 def handle_endtag(self,tag):
  if tag=='script' and self.ld is not None:
   try:
    obj=json.loads(self.ld)
    def visit(o):
     if isinstance(o,dict):
      t=o.get('@type')
      if isinstance(t,str):self.schemas.append(t)
      if isinstance(t,list):self.schemas.extend(x for x in t if isinstance(x,str))
      for v in o.values():visit(v)
     elif isinstance(o,list):
      for x in o:visit(x)
    visit(obj)
   except (json.JSONDecodeError,TypeError):self.schemas.append('INVALID_JSON')
   self.ld=None
  if self.nested and tag==self.nested[-1]:self.nested.pop()
  if tag=='h1':self.current_h1=False
  if tag==self.tag:self.tag=''
 def handle_data(self,data):
  if self.ld is not None:self.ld+=data
  if self.tag=='title':self.title+=data
  if self.current_h1 and not self.nested:self.h1.append(data.strip())
  if not self.nested:self.words.extend(data.split())
def file_for(url):
 path=unquote(urlsplit(url).path).lstrip('/')
 for p in (args.root/path,args.root/path/'index.html',args.root/(path+'.html')):
  if p.is_file() and p.resolve().is_relative_to(args.root.resolve()):return p
 return None
tree=ElementTree.parse(args.root/'sitemap.xml')
urls=[x.text for x in tree.findall('.//{*}loc') if x.text]
incoming=collections.Counter()
rows=[]
for url in urls:
 f=file_for(url); s=Scan()
 if f:s.feed(f.read_text('utf-8',errors='replace'))
 links={urljoin(url,l).split('#')[0].split('?')[0] for l in s.links if l and not l.startswith(('#','mailto:','tel:','javascript:'))}
 same={l for l in links if urlsplit(l).netloc in {'wafasmart.tech','www.wafasmart.tech'} and l!=url}
 incoming.update(same)
 # Missing local targets are candidates, not HTTP failures: Hosting rewrites and external redirects need live confirmation.
 missing={l for l in same if not file_for(l)}
 rows.append(dict(url=url,local_file=str(f.relative_to(args.root)) if f else '',canonical=s.canonical,canonical_self=s.canonical==url,lang=s.lang,robots=s.meta.get('robots',''),viewport=bool(s.meta.get('viewport')),title=s.title.strip(),description=s.meta.get('description',''),h1_count=s.h['h1'],h1=' '.join(s.h1),headings=json.dumps(s.h,sort_keys=True),words=len(s.words),images=s.images,no_alt=s.missing,empty_alt=s.empty,structured_types=';'.join(sorted(set(s.schemas))),internal_link_count=len(same),unresolved_local_links=' '.join(sorted(missing)),body_fingerprint=hashlib.sha256(' '.join(s.words).encode()).hexdigest()))
for key in ['title','description','body_fingerprint']:
 counts=collections.Counter(row[key] for row in rows if row[key])
 for row in rows:row[key+'_occurrences']=counts[row[key]]
for row in rows:row['incoming_from_sitemap_pages']=incoming[row['url']]
args.report.parent.mkdir(parents=True,exist_ok=True)
with args.report.open('w',encoding='utf-8',newline='') as fh:
 writer=csv.DictWriter(fh,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
print(json.dumps(dict(total=len(rows),found=sum(bool(r['local_file']) for r in rows),
 non_self=sum(not r['canonical_self'] for r in rows),h1_not_one=sum(r['h1_count']!=1 for r in rows),
 articles_with_no_alt=sum(r['no_alt']>0 for r in rows),missing_alt_total=sum(r['no_alt'] for r in rows),
 invalid_jsonld=sum('INVALID_JSON' in r['structured_types'] for r in rows),
 duplicates_title=sum(r['title_occurrences']>1 for r in rows),duplicates_description=sum(r['description_occurrences']>1 for r in rows),duplicates_body=sum(r['body_fingerprint_occurrences']>1 for r in rows),
 missing_title=sum(not r['title'] for r in rows),missing_description=sum(not r['description'] for r in rows),missing_viewport=sum(not r['viewport'] for r in rows)),indent=2))

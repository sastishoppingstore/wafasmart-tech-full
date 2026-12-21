"""Align reviewed legacy copy patterns without changing published package amounts."""
import argparse,csv,json,re
from pathlib import Path
from xml.etree import ElementTree
from urllib.parse import urlsplit
parser=argparse.ArgumentParser()
parser.add_argument("baseline",type=Path)
parser.add_argument("candidate",type=Path)
parser.add_argument("manifest",type=Path)
args=parser.parse_args()
import hashlib
def sha(b):return hashlib.sha256(b).hexdigest()
root=args.baseline
scoped = { 'terms.html','ur/terms.html','pricing.html','ur/pricing.html' }
manual_exclusions={'zero-advance-website-development-pakistan.html','recovery.html','blog/hacked-website-recovery-pakistan.html'}
do_not_include=re.compile(r'^(admin|wifi|demo\d*|rehmat|customer|driver|restaurant)(/|\.|$)',re.I)
changes=[]
patched=[]
for node in ElementTree.parse(root/'sitemap.xml').findall('.//{*}loc'):
 u=urlsplit(node.text)
 assert u.hostname=='wafasmart.tech' and u.scheme=='https' and not(u.query or u.fragment)
 rel=u.path.lstrip('/')
 p=next((v for v in (rel,(rel.rstrip('/')+'/index.html').lstrip('/'),rel+'.html') if (root/v).is_file()),None)
 assert p,u
 if do_not_include.match(p) or p in manual_exclusions:continue
 s=(root/p).read_bytes().decode(); v=s
 v=v.replace('Unless agreed otherwise, projects run on 50% advance and 50% on delivery.','Your written quote specifies the advance, payment milestones and due dates before work begins.')
 v=v.replace('fixed price · 50% advance, 50% on delivery · 3 demos, source code and 30-day support','Agreed scope · payment milestones in your written quote · 3 demos, source code and 30-day support')
 v=v.replace('مقررہ قیمت، سب کچھ شامل — ڈومین فری، تین ڈیمو، سورس کوڈ','طے شدہ کام، ادائیگی کے مراحل تحریری کوٹیشن میں، تین ڈیمو اور سورس کوڈ')
 v=v.replace('FREE domain (.com / .pk) registered in YOUR name, 1 year','Domain eligibility and first-year terms are confirmed in your written quote')
 v=re.sub(r'<tr><td>Advance</td><td><b>50% \(PKR [\d,]+\)</b></td></tr>', '<tr><td>Payment milestones</td><td><b>Confirmed in your written quote</b></td></tr>',v)
 v=v.replace('Three clear options. No hidden charges, 50% advance, 3 demo designs and full source-code handover on every build.', 'Compare the options, then confirm deliverables, payment milestones and handover in your written quote.')
 v=v.replace('Written quote, delivery date and 50% advance. No hidden charges.','Written quote, delivery milestones and payment schedule agreed before work starts.')
 v=v.replace('50% advance to start, 50% on handover.','Your written quote confirms the payment milestones before work starts.')
 if p=='software-house-lahore.html':v=v.replace('after the 50% advance and content','after the agreed kickoff requirements and content are received')
 v=v.replace('Standard rate struck through; you pay the offer rate. 50% advance, 50% on delivery.','The written quote confirms scope, payment milestones and any supplier or third-party charges.')
 v=re.sub(r'<em class="w-off" dir="auto">80% OFF</em><del(?: dir="auto")?>[^<]+</del>(?=<b dir="auto">(?:PKR|SAR|AED))','',v)
 def rewrite_schema(m):
  doc=json.loads(m[2]); changed=False
  def walk(o):
   nonlocal changed
   if isinstance(o,list):
    for x in o:walk(x)
   if isinstance(o,dict):
    if o.get('@type')=='Offer' and isinstance(o.get('description'),str):
     w=o['description']
     n=re.sub(r' \(flat 80% off the standard PKR [\d,]+\)','',w)
     if n!=w:n=n.replace('Free domain for 1 year.','Domain eligibility is confirmed in writing.')
     n=n.replace(', 50% advance.', '. Payment milestones are confirmed in writing.')
     if n!=w:changed=True;o['description']=n
    for x in o.values():walk(x)
  walk(doc)
  return m[1]+json.dumps(doc,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+m[3] if changed else m[0]
 v=re.sub(r'(<script\b[^>]*type="application/ld\+json"[^>]*>)(.*?)(</script>)',rewrite_schema,v,flags=re.S|re.I)
 if p=='ur/services/travel-booking-portal-pakistan/index.html':
  key='<h2 class="w-case-h">'
  assert v.count(key)==1
  # Keep the published offer; make the boundary explicit in the local language.
  pos=v.index('</h2>',v.index(key))+5
  v=v[:pos]+'<p>معیاری بکنگ ورک فلو کی قیمت ۲۰،۰۰۰ روپے ہے۔ لائیو کرایوں، ٹکٹ جاری کرنے اور آن لائن ادائیگی کی سہولت کی قیمت الگ تحریری کوٹیشن میں طے ہوگی۔</p>'+v[pos:]
 if p=='services/zatca-erp-saudi-arabia/index.html':
  v=v.replace('ZATCA-compliant ERP for Saudi Arabia','ERP and e-invoicing integration for Saudi Arabia')
  v=v.replace('ZATCA-Compliant ERP for Saudi Arabia','ERP and E-Invoicing Integration for Saudi Arabia')
  v=v.replace('generate compliant invoices','prepare invoice data for project-specific validation')
  v=v.replace('Do you build ZATCA-compliant invoices into the ERP?','How do you scope Phase 2 e-invoicing?')
  v=v.replace('Yes. The ERP generates the invoice, QR code and XML payload, and connects to the ZATCA integration endpoints for clearance and reporting.','We scope invoice data, QR and XML generation, then validate the applicable clearance or reporting workflow during implementation. This page does not claim ZATCA approval or certification.')
 if p=='ur/services/zatca-erp-saudi-arabia/index.html':
  v=v.replace('زاتکا کمپلائنٹ ERP','زاتکا ای انوائسنگ انٹیگریشن کے لیے ERP')
  key='id="main"'
  # Preserve existing layout: attach the clarification immediately after the main heading.
  m=re.search(r'<h1\b[^>]*>.*?</h1>',v,re.S)
  assert m
  pos=m.end()
  v=v[:pos]+'<p>فیز ۲ کے لیے انوائس، کیو آر کوڈ اور کلیئرنس یا رپورٹنگ کی جانچ ہر منصوبے کے دائرہ کار کے مطابق طے ہوگی۔ یہ زاتکا منظوری یا سرٹیفیکیشن کا دعویٰ نہیں ہے۔</p>'+v[pos:]
 if p in {'blog.html','ur/blog.html','expertise.html','ur/expertise.html'}:
  en='Pakistan website packages: Starter PKR 12,000 and Business Pro PKR 14,000. See the pricing page for hosting, eligible domains and written scope.'
  ur='پاکستان میں ویب سائٹ پیکیج: اسٹارٹر ۱۲،۰۰۰ روپے اور بزنس پرو ۱۴،۰۰۰ روپے۔ ہوسٹنگ، اہل ڈومین اور طے شدہ کام کی تفصیل قیمتوں کے صفحے پر دیکھیں۔'
  def new_banner(m):
   return f'<span data-en="{en}" data-ur="{ur}">'+(ur if p.startswith('ur/') else en)+'</span>'
  v,n=re.subn(r'(?:<strong class="w-off" dir="auto">80% OFF</strong>)?<span data-en="Flat (?:rates at )?80% off[^"]*" data-ur="[^"]*">[^<]*</span>',new_banner,v)
  assert n==1,p
 if p in {'pricing.html','ur/pricing.html'}:
  v=re.sub(r'<em class="w-off" dir="auto">80% OFF</em><del>[^<]+</del>(?=[0-9])','',v)
 if v==s:continue
 a=s.encode(); b=v.encode()
 assert p.endswith('.html') and (args.candidate/p).read_bytes()==a
 assert not any(x in v and x not in s for x in ('googletagmanager.com','sameAs','G-ANALYTICS'))
 assert re.findall(r'<b dir="auto">(?:PKR|SAR|AED) [\d,]+</b>',s)==re.findall(r'<b dir="auto">(?:PKR|SAR|AED) [\d,]+</b>',v)
 changes.append((p,sha(a),sha(b)))
 patched.append((p,b))
assert 30<=len(patched)<=90
for p,b in patched:(args.candidate/p).write_bytes(b)
with args.manifest.open('w',newline='') as f:
 w=csv.writer(f);w.writerow(('path','before_sha256','after_sha256'));w.writerows(changes)
print(f'{len(patched)} pages aligned; social links and price values unchanged')

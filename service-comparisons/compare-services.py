import argparse,hashlib,csv
from pathlib import Path
from html import escape
p=argparse.ArgumentParser()
p.add_argument('base',type=Path);p.add_argument('candidate',type=Path);p.add_argument('out',type=Path)
a=p.parse_args()
plans={
 'hospital-clinic-pharmacy-management-software.html':('faqs-and-scope','Compare hospital and clinic software scopes',('Workflow','Standard scope discussion','Separate requirements'),[
  ('Clinic reception','Registration, appointments and billing','Patient portal, reminders and data migration'),
  ('Hospital operations','OPD, ward and billing requirements based on the facility','Clinical record access, inter-department integration and audit requirements'),
  ('Pharmacy operations','Item catalogue, stock and dispensing workflow','Barcodes, branch transfers and accounting integration'),
 ]),
 'travel-agency-website-development-pakistan.html':('pricing','Travel agency website package comparison',('Package','Website scope','Price'),[
  ('Starter','5–10 public pages; first-year hosting; domain separate','PKR 12,000'),
  ('Business','Up to 25 pages; first-year hosting and eligible first-year domain','PKR 14,000'),
  ('Website + management','30–40 pages and single-business ERP within agreed scope','PKR 20,000'),
  ('Website + ERP + Windows app','Page count and features confirmed in writing','PKR 25,000'),
 ])}
mods=[]
for file,(_,title,heads,rows) in plans.items():
 src=(a.base/file).read_bytes()
 dst=a.candidate/file
 assert src==dst.read_bytes()
 s=src.decode()
 if file.startswith('hospital-'):
  old='Plan a system around how your front desk, billing team and pharmacy work. Staff software is scoped and quoted separately from a public website.'
  new='WAFA Smart Tech builds staff software for hospitals, clinics and pharmacies. A first release can connect patient registration, billing and pharmacy stock around one agreed workflow. Your written quote confirms which modules, integrations and data migration are included. A public hospital website is a separate project.'
  assert s.count(old)==1
  s=s.replace(old,new)
  old_ur='او پی ڈی، بلنگ اور فارمیسی کے لیے اسٹاف سافٹ ویئر کا کام اور قیمت پبلک ویب سائٹ سے الگ طے ہوتی ہے۔'
  new_ur='وافا اسمارٹ ٹیک ہسپتالوں، کلینکس اور فارمیسیوں کے لیے اسٹاف سافٹ ویئر بناتی ہے۔ ابتدائی نظام میں رجسٹریشن، بلنگ اور فارمیسی اسٹاک شامل ہو سکتے ہیں۔ ماڈیولز اور ڈیٹا منتقلی کا دائرہ تحریری کوٹیشن میں طے ہوتا ہے۔ پبلک ویب سائٹ الگ پروجیکٹ ہے۔'
  assert s.count(old_ur)==1
  s=s.replace(old_ur,new_ur)
 marker='</div></section>\n</main>'
 assert s.count(marker)==1
 table='<div role="region" aria-label="'+escape(title)+'" tabindex="0" style="max-width:100%;overflow-x:auto;margin-block:1.5rem"><table style="width:100%;border-collapse:separate;border-spacing:.5rem;text-align:start;overflow-wrap:anywhere"><caption style="text-align:start;font-weight:bold;font-size:1.15rem">'+escape(title)+'</caption><thead><tr>'+''.join('<th scope="col">'+escape(h)+'</th>' for h in heads)+'</tr></thead><tbody>'
 for x,y,z in rows:
  table+='<tr><th scope="row">'+escape(x)+'</th><td>'+escape(y)+'</td><td>'+escape(z)+'</td></tr>'
 table+='</tbody></table></div>'
 data=s.replace(marker,table+marker).encode()
 mods.append((dst,data,(file,hashlib.sha256(src).hexdigest(),hashlib.sha256(data).hexdigest())))
for f,b,_ in mods:f.write_bytes(b)
with a.out.open('w',newline='') as f:
 c=csv.writer(f);c.writerow(('path','before_sha256','after_sha256'));c.writerows(v for _,_,v in mods)

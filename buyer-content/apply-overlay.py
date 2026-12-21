import argparse,base64,gzip,hashlib,json
from pathlib import Path
parser=argparse.ArgumentParser()
parser.add_argument("baseline",type=Path); parser.add_argument("candidate",type=Path)
args=parser.parse_args()
root=Path(__file__).parent
parts=sorted(root.glob('part-*'))
assert len(parts)==3, 'Incomplete reviewed overlay'
rows=json.loads(gzip.decompress(base64.b64decode(''.join(p.read_text().strip() for p in parts),validate=True)))
allowed={'android-app.html','contact.html','hospital-clinic-pharmacy-management-software.html','hospital-website.html',
'management-system.html','online-web-development-course.html','privacy.html','react-course-lahore.html',
'school-university-erp-management-system.html','services/erp-software-pakistan/index.html',
'services/travel-booking-portal-pakistan/index.html','terms.html','travel-agency-website-development-pakistan.html',
'ur/contact.html','ur/privacy.html','web-development-course-lahore.html','web-development-dubai.html',
'website-design-saudi-arabia.html','whatsapp-chatbot-pakistan.html'}
assert set(rows)==allowed
def sha(b):return hashlib.sha256(b).hexdigest()
files=[]
for p,(old,new,items) in rows.items():
 base=args.baseline/p
 dest=args.candidate/p
 assert base.is_file() and dest.is_file() and not dest.is_symlink(),p
 data=base.read_bytes()
 assert sha(data)==old and dest.read_bytes()==data, 'Baseline drift: '+p
 pos=0
 pieces=[]
 for a,b,txt in items:
  assert pos<=a<=b<=len(data),p
  pieces.extend([data[pos:a],base64.b64decode(txt,validate=True)])
  pos=b
 value=b''.join(pieces+[data[pos:]])
 assert sha(value)==new and new!=old,p
 files.append((dest,value))
for p,data in files:p.write_bytes(data)
print(f"Exact hashes checked and {len(files)} reviewed public pages applied")

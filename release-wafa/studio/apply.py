"""Apply once to the verified SEO release output, after release-wafa/verify.py."""
from pathlib import Path
import re,sys,shutil,csv,hashlib
here=Path(__file__).resolve().parent
source,out=map(Path,sys.argv[1:3])
for r in csv.DictReader(open(sys.argv[3])):
 p=source.parent/r['repository_path']
 assert (hashlib.sha256(p.read_bytes()).hexdigest() if p.exists() else '')==r['candidate_sha256'],p
assert source.resolve()!=out.resolve()
for f in here.glob('studio-*'):shutil.copy(f,out/f.name)
for p in sorted(source.rglob('*.html')):
 path=p.relative_to(source)
 if len(path.parts)>1 and path.parts[0] not in ['ur','services','tools','pricing-details','blog']:continue
 s=p.read_text(errors='replace')
 if 'w-foot-grid' not in s:continue
 if 'wa-sh-logo' not in s:continue
 ur='lang="ur"' in s[:200]
 def t(a,b):return b if ur else a
 if str(path) in ['index.html','ur/index.html']:
  m=re.search(r'<section class="wa-studio-hero".*?</section>',s,re.S)
  old=m[0]
  s=re.sub(r'<script [^>]*src="/assets/js/celebrate[^>]*></script>',"",s)
  links=re.findall('<a [^>]*href="([^"]+)"',old)
  if ur:links[0]="/ur/contact.html"
  lead=re.search('<p class="ws-lead">(.*?)</p>',old,re.S)[1]
  title=t('Websites &amp; software <em>for Pakistan</em>','ویب سائٹس اور سافٹ ویئر <em>پاکستان کے لیے</em>')
  hero=f'''<section id="studio-home" aria-labelledby="ws-title"><div class="st-stage">
  <div class="st-art"><img width="1536" height="1024" fetchpriority="high" src="/studio-800.webp" srcset="/studio-480.webp 480w, /studio-800.webp 800w, /studio-1200.webp 1200w, /studio-1536.webp 1536w" sizes="(max-width:760px) 100vw, 55vw" alt="{t('Studio concept with two models, a property website, travel app and ERP dashboard','دو ماڈلز کے ساتھ پراپرٹی ویب سائٹ، ٹریول ایپ اور ای آر پی ڈیش بورڈ کا تصور')}"><button hidden type="button" id="st-pause"></button></div>
  <div class="st-copy"><div class="st-label">{t('WAFA DIGITAL STUDIO','وفا ڈیجیٹل اسٹوڈیو')}</div><h1 id="ws-title">{title}</h1>
  <div class="st-line">{t('Websites from PKR 12,000. Custom apps, ERP and AI automation for your business.','ویب سائٹس ۱۲،۰۰۰ روپے سے۔ آپ کے کاروبار کے لیے ایپس، ای آر پی اور اے آئی آٹومیشن۔')}</div>
  <div class="st-actions"><a href="{links[0]}">{t('Get a quote','قیمت پوچھیں')} ↗</a><a href="{links[3]}">WhatsApp ↗</a></div>
  <div class="st-links"><a href="{links[2]}">{t('Compare plans','پیکیجز دیکھیں')} ↓</a><a href="{links[1]}">{t('Client work','ہمارا کام')} ↓</a></div></div></div></section>'''
  s=s.replace(old,hero)
  # The lead is a tagline. Put the full introduction inside the Services disclosure.
  s=re.sub(r'(<section class="wc-zone" id="services">.*?</h2>)<p>(.*?)</p>', r'\1<div class="st-scope">\2</div>',s,count=1,flags=re.S)
  s=re.sub('<script id="wa-studio-motion">.*?</script>','',s,flags=re.S)
  s=s.replace('<section class="w-sec tight wa-packs" id="website-packages"', '</div></section><section class="w-sec tight wa-packs" id="website-packages"',1)
  s=s.replace('</section></div></section><section class="wc-zone" id="about">','</section><section class="wc-zone" id="about">',1)
  s=s.replace('<div class="wc-grid">','<details class="st-terms"><summary>'+t('Starter price & first-year terms','اسٹارٹر قیمت اور پہلے سال کی شرائط')+'</summary><p>'+lead+'</p></details><div class="wc-grid">',1)
  s=s.replace('Find the right service and price.','Explore our services').replace('Choose a website package for your business','Website packages')
  s=s.replace('id="main"','id="main" class="st-home"',1)
  s=re.sub(r'</main>\s*(<section [^>]*id="faq".*?</section>)',r'\1</main>',s,flags=re.S)
  assert 'id="main" class="st-home"' in s
 def faq(m):
  return re.sub(r'<h3[^>]*>(.*?)</h3>\s*<p[^>]*>(.*?)</p>',r'<details class="st-question"><summary><h3>\1</h3></summary><p>\2</p></details>',m[0],flags=re.S)
 s=re.sub(r'<section [^>]*id="faq".*?</section>',faq,s,flags=re.S)
 s=s.replace('</head>','<link rel="stylesheet" href="/studio-v1.css"><script defer src="/studio-v1.js"></script></head>',1)
 (out/path).write_text(s)
 print('dist/'+str(path))

# The standalone package guide has its own template.
guide = Path("affordable-web-development-packages-pakistan.html")
html = (source / guide).read_text()
for old, new in [
    ("Compare the five packages", "What does each website package cost?"),
    ("How to choose your website package", "Which package fits your business?"),
    ("Pick by page count", "How many pages do you need?"),
    ("Pick by staff workflow", "Will staff manage records or jobs?"),
    ("Know the first-year terms", "What should your quote include?"),
]:
    assert html.count(">" + old + "<") == 1
    html = html.replace(">" + old + "<", ">" + new + "<")
(out / guide).write_text(html)

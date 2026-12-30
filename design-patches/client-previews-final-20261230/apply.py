from pathlib import Path
from html import escape
from urllib.parse import quote
import sys,re,json
clients=[
 ("Najam Al Harmain Travels","نجم الحرمین ٹریولز","Travel agency","ٹریول ایجنسی","najamalharmain.com","Browse Umrah packages and contact the travel agency.","عمرہ پیکیجز دیکھیں اور ٹریول ایجنسی سے رابطہ کریں۔"),
 ("The Galleria","دی گیلریا","Saudi e-commerce store","سعودی آن لائن اسٹور","thegalleriaksa.com","Explore the online store for lifestyle, beauty and electronics products.","لائف اسٹائل، بیوٹی اور الیکٹرانکس کی مصنوعات آن لائن دیکھیں۔")
]
paths={"index.html":"/","ur/index.html":"/ur/","portfolio.html":"/portfolio.html","ur/portfolio.html":"/ur/portfolio.html"}
def esc(s):return escape(s,quote=True)
def bi(en,ur,is_ur):
 return '<span data-en="'+esc(en)+'" data-ur="'+esc(ur)+'">'+esc(ur if is_ur else en)+'</span>'
def home_card(c,is_ur):
 n,nu,kind,ku,host,desc,du=c
 u=f"https://{host}/"
 return '<article class="wc-card wc-client-card"><div class="wc-card-body"><span class="wc-kicker">'+bi("Real client website","اصل کلائنٹ ویب سائٹ",is_ur)+'</span><h3>'+bi(n,nu,is_ur)+'</h3><p>'+bi(kind,ku,is_ur)+' <span aria-hidden="true">·</span> <bdi dir="ltr">'+host+'</bdi></p><p class="wc-client-note">'+bi(desc,du,is_ur)+'</p><div class="wc-card-footer"><a class="wc-btn wc-single-card-link" href="'+u+'" target="_blank" rel="noopener noreferrer">'+bi("Open live site (new tab)","اصل سائٹ نئے ٹیب میں کھولیں",is_ur)+' <span aria-hidden="true">↗</span></a></div></div><a class="wc-card-hit-overlay" aria-hidden="true" tabindex="-1" href="'+u+'" target="_blank" rel="noopener noreferrer"></a></article>'
def en_card(c):
 n,nu,kind,ku,host,desc,du=c
 msg="I would like a "+kind.lower()+" website. My reference is "+n+". Please quote my scope. https://wafasmart.tech/portfolio.html"
 wa='https://wa.me/923246627054?text='+quote(msg,safe="")
 return '<article><small>'+esc(kind)+'</small><h3>'+esc(n)+'</h3><a href="https://'+host+'/">'+host+'</a><p>'+esc(desc)+'</p><p><a href="'+wa+'">Request a similar website on WhatsApp</a></p></article>'
def en_row(c):
 n,nu,kind,ku,host,desc,du=c
 return '<tr><th scope="row"><a href="https://'+host+'/">'+esc(n)+'</a></th><td>'+esc(kind)+'</td><td>'+esc(desc)+'</td></tr>'
def ur_card(c):
 n,nu,kind,ku,host,desc,du=c
 return '<article class="w-cw"><div class="cw-body"><span class="cw-tag">'+bi(kind,ku,True)+'</span><h3>'+bi(n,nu,True)+'</h3><p>'+bi(desc,du,True)+'</p><p><a class="w-btn w-btn-cyan w-btn-sm" href="https://'+host+'/" target="_blank" rel="noopener noreferrer">'+bi("Open live website","لائیو ویب سائٹ کھولیں",True)+'</a></p></div></article>'
def exactly(s,old,new):
 assert s.count(old)==1, "Expected one exact anchor"
 return s.replace(old,new,1)
def apply_text(path,s):
 assert all(c[4] not in s for c in clients), "Client already present"
 section="clients" if path.endswith("index.html") else "live-client-websites"
 mark=re.search(r'<section\b[^>]*\bid="'+section+r'"[^>]*>',s)
 assert mark is not None
 end=s.index("</section>",mark.end())+len("</section>")
 block=s[mark.start():end]
 prior=block
 if path.endswith("index.html"):
  anchor='</article></div></div></section>'
  block=exactly(block,anchor,'</article>'+''.join(home_card(c,path.startswith("ur/")) for c in clients)+'</div></div></section>')
 elif path=="portfolio.html":
  anchor='</article></div>\n<h2>How do these projects compare?</h2>'
  block=exactly(block,anchor,'</article>'+''.join(en_card(c) for c in clients)+'</div>\n<h2>How do these projects compare?</h2>')
  anchor='</tbody></table>'
  block=exactly(block,anchor,''.join(en_row(c) for c in clients)+anchor)
 else:
  anchor='</article></div><p><a href="/ur/contact.html">'
  block=exactly(block,anchor,'</article>'+''.join(ur_card(c) for c in clients)+'</div><p><a href="/ur/contact.html">')
 assert block!=prior
 s=s[:mark.start()]+block+s[end:]
 if path=="portfolio.html":
  assert s.count("Compare six public projects")==2
  s=s.replace("Compare six public projects","Compare eight public projects")
  anchor='{"@type":"ListItem","position":6,"item":{"@type":"CreativeWork","name":"Qureshi Job Hunter","url":"https://qureshijobhunter.online/"}}'
  addition=','.join(json.dumps({"@type":"ListItem","position":i,"item":{"@type":"CreativeWork","name":c[0],"url":"https://"+c[4]+"/"}},ensure_ascii=False,separators=(",",":")) for i,c in enumerate(clients,7))
  s=exactly(s,anchor,anchor+','+addition)
 return s


ALL=[
 ("Fileen Store","فلین اسٹور","Décor shop","ڈیکور اسٹور","fileen.store","Compare products and sizes in Arabic or English.","عربی یا انگریزی میں مصنوعات اور سائز کا موازنہ کریں۔"),
 ("Masar Almutamar","مسار المعتمر","Umrah transport","عمرہ ٹرانسپورٹ","masarumrahtaxi.com","Review travel routes before asking for a vehicle.","گاڑی کی بکنگ سے پہلے سفری روٹس دیکھیں۔"),
 ("YASCO ERP","یاسکو ای آر پی","Business software","بزنس سافٹ ویئر","yasco.tech","Explore the business software website.","بزنس سافٹ ویئر کی ویب سائٹ دیکھیں۔"),
 ("YAFCO Construction","یافکو کنسٹرکشن","Construction","تعمیرات","yafco.tech","Explore the contractor and its services.","تعمیراتی کمپنی اور اس کی خدمات دیکھیں۔"),
 ("Al-Syed International Travels","السید انٹرنیشنل ٹریولز","Travel agency","ٹریول ایجنسی","alsyedtravels.pk","Explore travel services and agency information.","ٹریول سروسز اور ایجنسی کی معلومات دیکھیں۔"),
 ("Qureshi Job Hunter","قریشی جاب ہنٹر","Recruitment","ملازمتیں","qureshijobhunter.online","Browse the recruitment website.","ملازمتوں کی ویب سائٹ دیکھیں۔")
]+clients

ASSET_PREFIX="/assets/img/client-preview-20261230/"
STYLE='<style id="wafa-work-preview-style">.wc-client-details{border:1px solid #67959188;border-radius:8px;overflow:hidden;margin:.65rem 0}.wc-client-details summary{display:list-item;cursor:pointer;min-height:44px;padding:.65rem .7rem;line-height:1.45;background:#173d42;color:#e5fff6;font-weight:720;font-size:.87rem}.wc-client-details summary:hover{background:#23525b}.wc-client-details summary:focus-visible{outline:2px solid #f4d499;outline-offset:-2px}.wc-client-viewport{width:100%;background:#fff}.wc-client-viewport iframe{display:block;width:100%;height:clamp(220px,55vh,440px);border:0}.wc-client-details .wc-client-note,.wc-client-details noscript{display:block;padding:.65rem;font-size:.88rem}.wc-client-details img{display:block;width:100%;height:auto;max-width:100%}</style>'
SCRIPT='<script id="wafa-work-preview-script">for(const d of document.querySelectorAll("details[data-wc-client-preview]")){const v=d.querySelector(".wc-client-viewport");const update=()=>{if(!d.open){v.replaceChildren();return}if(v.firstChild)return;const f=document.createElement("iframe");f.title=d.dataset.wcClientTitle;f.loading="lazy";f.referrerPolicy="no-referrer";f.setAttribute("sandbox","allow-scripts allow-same-origin");f.src=d.dataset.wcClientPreview;v.append(f)};d.addEventListener("toggle",update);update()}</script>'

def details(c,is_ur,modes):
 n,nu,kind,ku,host,desc,du=c
 m=modes[host]
 if m["mode"]=="frame":
  title=nu+" کا اصل ہوم پیج" if is_ur else n+" live homepage"
  return '<details class="wc-client-details" data-wc-client-preview="https://'+host+'/" data-wc-client-title="'+esc(title)+'"><summary>'+bi("Open scrollable preview","اسکرول والا پری ویو کھولیں",is_ur)+'</summary><div class="wc-client-viewport"></div><p class="wc-client-note">'+bi("Scroll the real homepage inside this panel. If it does not load, open the live website link.","اصل ہوم پیج یہاں اسکرول کریں۔ اگر نہ کھلے تو اصل ویب سائٹ کا لنک کھولیں۔",is_ur)+'</p><noscript>'+bi("Open the live website link.","اصل ویب سائٹ کا لنک کھولیں۔",is_ur)+'</noscript></details>'
 elif m["mode"]=="screenshot":
  filename=host.replace(".","-")+".jpg"
  assert m["asset"]==ASSET_PREFIX+filename
  date=m["date"]
  caption_en=("Homepage visual rendered from current public page and images on "+date+". Open the live website for the interactive version.") if m.get("render")=="public-fixture" else ("Actual homepage screenshot captured "+date+". Open the live website for the interactive version.")
  caption_ur=("اصل ویب سائٹ کے موجودہ مواد اور تصاویر کا نظارہ، "+date+"۔ انٹرایکٹو سائٹ کے لیے اصل لنک کھولیں۔") if m.get("render")=="public-fixture" else ("اصل ہوم پیج کی تصویر، "+date+"۔ انٹرایکٹو سائٹ کے لیے اصل لنک کھولیں۔")
  if m.get("render")=="public-hero":
   caption_en="Actual hero image from the current public homepage, "+date+". Open the live website for the full homepage."
   caption_ur="اصل ہوم پیج کی نمایاں تصویر، "+date+"۔ مکمل ویب سائٹ اصل لنک پر کھولیں۔"
  return '<details class="wc-client-details" data-wa-screenshot="'+host+'"><summary>'+bi("Open homepage visual preview","ہوم پیج کا نظارہ دیکھیں",is_ur)+'</summary><div class="wc-client-viewport"><img src="'+m["asset"]+'" width="'+str(m.get("width",1000))+'" height="'+str(m.get("height",640))+'" alt="'+esc((nu+" کا اصل ہوم پیج") if is_ur else n+" homepage visual preview")+'" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;max-width:100%"></div><p class="wc-client-note">'+bi(caption_en,caption_ur,is_ur)+'</p></details>'
 else: raise ValueError("Unverified client preview: "+host)

def enlarge(path,s,modes):
 is_ur=path.startswith("ur/")
 if path=="ur/portfolio.html":
  # Existing two cards plus missing four original English Work projects.
  mark=re.search(r'<section\b[^>]*\bid="live-client-websites"[^>]*>',s)
  end=s.index("</section>",mark.end())+len("</section>")
  section=s[mark.start():end]
  section=exactly(section,ur_card(clients[0]),''.join(ur_card(c) for c in ALL[2:6])+ur_card(clients[0]))
  s=s[:mark.start()]+section+s[end:]
 section="clients" if path.endswith("index.html") else "live-client-websites"
 mark=re.search(r'<section\b[^>]*\bid="'+section+r'"[^>]*>',s)
 end=s.index("</section>",mark.end())+len("</section>")
 block=s[mark.start():end]
 expected=clients if path.endswith("index.html") else ALL
 # Add each preview only within its own visible client card; preserve all previous content.
 def add(m):
  card=m.group(0)
  matches=[c for c in expected if 'href="https://'+c[4]+'/"' in card]
  if not matches:return card
  assert len(matches)==1
  c=matches[0]
  assert "data-wa-screenshot" not in card and "data-wc-client-preview" not in card
  if path.endswith("index.html"):
   anchor='<div class="wc-card-footer">'
   card=exactly(card,anchor,details(c,is_ur,modes)+anchor)
  elif path=="portfolio.html":
   # Visible plain article; append after existing contents, before close.
   card=exactly(card,"</article>",details(c,is_ur,modes)+"</article>")
  else:
   anchor='</div></article>'
   card=exactly(card,anchor,details(c,is_ur,modes)+anchor)
  return card
 block=re.sub(r'<article\b[^>]*>[\s\S]*?</article>',add,block)
 for c in expected:
  m=modes[c[4]]
  flag='data-wc-client-preview="https://'+c[4]+'/"' if m["mode"]=="frame" else 'data-wa-screenshot="'+c[4]+'"'
  assert block.count(flag)==1, (path,c[4])
 s=s[:mark.start()]+block+s[end:]
 if path.endswith("portfolio.html"):
  assert "wafa-work-preview-style" not in s
  s=exactly(s,"</head>",STYLE+"</head>")
  s=exactly(s,"</body>",SCRIPT+"</body>")
 return s

if __name__=="__main__":
 root=Path(sys.argv[1]);modes=json.loads(Path(sys.argv[2]).read_text())
 assert set(modes)=={c[4] for c in ALL}
 for p in paths:
  f=root/p
  old=f.read_bytes().decode("utf-8")
  new=enlarge(p,apply_text(p,old),modes)
  f.write_bytes(new.encode("utf-8"))

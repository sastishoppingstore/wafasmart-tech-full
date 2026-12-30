"""WAFA public-client addition, exact existing blocks only."""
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

if __name__=="__main__":
 root=Path(sys.argv[1])
 for p in paths:
  f=root/p
  old=f.read_bytes().decode("utf-8")
  new=apply_text(p,old)
  f.write_bytes(new.encode("utf-8"))

"""Final, non-deploying pass over WAFA's reconstructed public release."""
import csv, hashlib, json, re, shutil, sys
from pathlib import Path
from urllib.parse import quote
from xml.etree import ElementTree as ET
from html import escape as e, unescape

ROOT = 'https://wafasmart.tech'
ENTITY = ROOT + '/#organization'
ADDRESS = dict(streetAddress='20 km Lahore–Sharqpur Road, Dhamke',
               addressLocality='Sheikhupura', addressRegion='Punjab', addressCountry='PK')
ORG = {'@type':'Organization','@id':ENTITY,'name':'WAFA Smart Tech','url':ROOT+'/',
       'telephone':'+92 324 6627054','email':'devcommunitypk@gmail.com',
       'logo':ROOT+'/assets/img/logo.png','areaServed':['Pakistan','Saudi Arabia','United Arab Emirates'],
       'address':{'@type':'PostalAddress',**ADDRESS},
       'contactPoint':{'@type':'ContactPoint','contactType':'sales','telephone':'+92 324 6627054'}}
PROJECTS = [
 ('Fileen Store','fileen.store','Décor shop','Compare products and sizes in Arabic or English.','fileen-store'),
 ('Masar Almutamar','masarumrahtaxi.com','Umrah transport','Review travel routes before asking for a vehicle.','masar-almutamar'),
 ('YASCO ERP','yasco.tech','Business software','Compare software modules and subscription options.','yasco-erp'),
 ('YAFCO Construction','yafco.tech','Construction','Introduce a contractor and its services.','yafco-construction'),
 ('Al-Syed International Travels','alsyedtravels.pk','Travel agency','Help travellers identify the agency before discussing a trip.',None),
 ('Qureshi Job Hunter','qureshijobhunter.online','Recruitment','Give job seekers a starting point for their search.',None)]
PORTFAQ = [
 ('Which projects can I visit?', 'Use the website links in the comparison table to open public client sites. The separate industry demos illustrate possible layouts.'),
 ('Which example shows an Arabic catalogue?', 'Fileen Store shows how customers can compare similar products and check sizes in Arabic or English.'),
 ('Which project should a travel company review?', 'Compare Masar Almutamar for transport enquiries with Al-Syed International Travels for a travel agency website.'),
 ('Can I see a working ERP account?', 'The YASCO link opens the public product website. Ask for a demonstration with sample records to review an internal workflow.'),
 ('Can you build a site for my industry?', 'Send your business type, the task your visitor needs to complete and one project that illustrates your idea. We can then suggest a page list.'),
 ('Can I request a different design?', 'Yes. Share your colours, logo, preferred language and the features you need. We plan the layout around your own brand.'),
 ('What determines the price?', 'The page count, languages, content tools and integrations affect the quote. Identify any staff-only screens separately.'),
 ('How can I request a similar website?', 'Choose a project and open its WhatsApp draft. Add your city, priorities and preferred launch date, then review and send it yourself.')]
LAHORE = [
 ('Is domain registration included?', 'Starter covers hosting for the first year under the published offer. The domain is separate. Business includes an eligible first-year domain up to PKR 1,000, subject to availability.'),
 ('What does the PKR 14,000 package cover?', 'The Business website supports up to 25 pages. Send a list of services or departments so we can check the page count.'),
 ('How long will development take?', 'Share your content, languages and integrations. We confirm a delivery schedule with the written scope before work begins.'),
 ('Can I see a demo first?', 'Request a demo for your industry and tell us which task you want to try on a phone.'),
 ('Can staff manage orders or appointments?', 'Yes, if the agreed scope includes the workflow. Specify the staff roles, fields and reports you need.'),
 ('Can I update content myself?', 'Ask for an editing dashboard and list the content you need to change, such as fees, tours or opening hours.'),
 ('What should I confirm about ongoing support?', 'Ask for the support period, renewal costs and the process for requesting changes in your written quote.')]
SAUDI = [
 ('How can I compare prices in Saudi riyals?', 'Request a written SAR quote with separate lines for design, translation, hosting, domain renewal and any integrations.'),
 ('Can I review a bilingual store?', 'Open Fileen Store to compare Arabic and English catalogue navigation before deciding which product fields need translation.'),
 ('What should a contractor send?', 'Share your service areas, project categories and approved photographs. Specify whether a visitor needs a quotation form or a direct contact link.')]
STYLE = """<style id="ws-review-css">
.ws-review{box-sizing:border-box;max-width:72rem;margin:1.5rem auto;padding:clamp(1rem,3vw,2rem);background:#0c1730;color:#eff6ff;border:1px solid #304569;border-radius:1.4rem;font:1rem/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
.ws-review *{box-sizing:border-box}.ws-review :is(h2,h3,summary){color:#fff;line-height:1.35}
.ws-review a{color:#85edff;text-decoration:underline;text-underline-offset:.2em}
.ws-review :focus-visible{outline:3px solid #ffda8a;outline-offset:3px}
.ws-review table{border-collapse:collapse;width:100%;font:inherit;color:inherit;min-width:35rem}
.ws-review :is(td,th){text-align:start;padding:.7rem;border-bottom:1px solid #415476;background:#0c1730;color:#eff6ff}
.ws-review .ws-scroll{overflow:auto}.ws-review details{border-bottom:1px solid #354b6b;padding:.85rem 0}
.ws-review summary{cursor:pointer;font-weight:600}.ws-review p{color:#d2def2}
.ws-review .ws-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:1rem}
.ws-grid article{padding:1rem;background:linear-gradient(140deg,#193560,#0d1e3d);border-radius:1rem;box-shadow:0 .7rem 1rem #02081566;border:1px solid #315182}
@media(hover:hover) and (prefers-reduced-motion:no-preference){.ws-grid article{transition:transform .2s}.ws-grid article:hover{transform:perspective(800px) rotateX(3deg) translateY(-3px)}}
</style>"""
LD = re.compile(r'(<script\b[^>]*type=["\x27]application/ld\+json["\x27][^>]*>)(.*?)(</script>)',re.S|re.I)

def encode(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')

def once(s,old,new):
    if s.count(old)!=1:
        raise ValueError('Unexpected predecessor: '+old[:80])
    return s.replace(old,new)

def inject(s, graph):
    return once(s,'</head>', '<script type="application/ld+json">'+encode({'@context':'https://schema.org','@graph':graph})+'</script></head>')

def questions(pairs):
    return [{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in pairs]

def details(pairs):
    return ''.join(f'<details><summary>{e(q)}</summary><div class="faq3d-a"><p>{e(a)}</p></div></details>' for q,a in pairs)

def draft(message):
    return 'https://wa.me/923246627054?text='+quote(message,safe='')

def portfolio(s):
    start='Open the public client examples below.'
    intro='WAFA Smart Tech builds websites for retailers, contractors, software providers, recruiters and travel companies. Compare six public projects below, open a live site or read a case study to plan your own enquiry. The industry demos are separate design examples.'
    s=re.sub(re.escape(start)+r'[^"<]*?client case studies\.',intro,s)
    rows=[]; cards=[]; items=[]
    for i,(name,host,industry,task,slug) in enumerate(PROJECTS,1):
        live='https://'+host+'/'
        case=f'<a href="/case-studies/{slug}.html">Read case study</a>' if slug else ''
        rows.append(f'<tr><th scope="row"><a href="{live}">{name}</a></th><td>{industry}</td><td>{task}</td></tr>')
        url=draft(f'I would like a {industry.lower()} website. My reference is {name}. Please quote my scope. {ROOT}/portfolio.html')
        cards.append(f'<article><small>{industry}</small><h3>{name}</h3><a href="{live}">{host}</a><p>{task}</p>{case}<p><a href="{url}">Request a similar website on WhatsApp</a></p></article>')
        items.append({'@type':'ListItem','position':i,'item':{'@type':'CreativeWork','name':name,'url':live}})
    page=ROOT+'/portfolio.html'
    graph=[ORG,{'@type':'CollectionPage','url':page,'name':'WAFA Smart Tech portfolio','publisher':{'@id':ENTITY},'mainEntity':{'@type':'ItemList','itemListElement':items}},
           {'@type':'FAQPage','mainEntity':questions(PORTFAQ)}]
    block=f"""<section class="ws-review" id="live-client-websites" aria-labelledby="live-client-title">
<h2 id="live-client-title">Which website fits your business?</h2>
<div class="ws-grid">{''.join(cards)}</div>
<h2>How do these projects compare?</h2>
<div class="ws-scroll" tabindex="0" role="region" aria-label="Client project comparison">
<table><caption>Public websites by industry and customer task</caption><thead><tr><th scope="col">Live project</th><th scope="col">Industry</th><th scope="col">Customer task</th></tr></thead><tbody>{''.join(rows)}</tbody></table></div>
<p><a href="/pricing.html">Compare packages</a> · <a href="/contact.html">Request a written quote</a></p></section>"""
    old=re.search(r'<section [^>]*id="live-client-websites".*?</section>',s,re.S)[0]
    for href in re.findall(r'href="(https://fileen.store/[^"]+)"',old):
        block=block.replace('</section>',f'<a href="{href}">Fileen product guide</a></section>')
    s=once(s,old,block)
    s=once(s,'</main>',f'<section class="ws-review" id="faq"><h2>Frequently asked questions</h2>{details(PORTFAQ)}</section></main>')
    return inject(once(s,'</head>',STYLE+'</head>'),graph)

def market(s,saudi):
    heading='What else should a Saudi business check before starting?' if saudi else 'What else should I know before ordering?'
    s=once(s,'<h2>'+heading+'</h2>','<h2>Frequently asked questions</h2>')
    pairs=SAUDI if saudi else LAHORE
    pos=s.index('</details>',s.index('id="faq"'))+len('</details>')
    s=s[:pos]+details(pairs)+s[pos:]
    def update(m):
        obj=json.loads(m[2])
        if obj.get('@type')!='FAQPage':return m[0]
        obj['mainEntity'][1:1]=questions(pairs)
        return m[1]+encode(obj)+m[3]
    s=LD.sub(update,s)
    if saudi:
        link=draft('Please send a written quote in SAR for a Saudi website. My preferred languages and pages are: ')
        label=f'<p><a class="btn3d" href="{link}">Request an itemised quote in SAR</a></p>'
        pos=s.index('</section>',s.index('id="quote"'))
        s=s[:pos]+label+s[pos:]
    return s

def estimator(s):
    plans=re.findall(r'<th scope="row"><span data-en="([^"]+)"[^>]*>[^<]+</span></th><td>([0-9,]+)</td>',s)
    extras=re.findall(r'<a class="wa-primary" href="/pricing-details/(?:logo-brand-kit|extra-website-language).html">([^<]+)</a></h3><p dir="auto">([0-9,]+)</p>',s)
    if len(plans)!=5 or len(extras)!=2:raise ValueError('Recheck published price list')
    def attrs(label,price):
        return f'value="{int(price.replace(",",""))}" data-label="{e(label)}"'
    opts=''.join(f'<option {attrs(n,p)}>{e(n)} · PKR {p}</option>' for n,p in plans)
    add=''.join(f'<label style="display:block;padding:.4rem"><input type="checkbox" {attrs(n,p)}> {e(n)} · PKR {p}</label>' for n,p in extras)
    block=Path(__file__).with_name('estimate.html').read_text().replace('OPTIONS',opts).replace('EXTRAS',add)
    pos=s.index('</section>',s.index('</table>'))+len('</section>')
    return once(s[:pos]+block+s[pos:],'</head>',STYLE+'</head>')

def arabic(s):
    s=once(s,'<h2>أسئلة قبل البدء</h2>','<h2>الأسئلة الشائعة</h2>')
    pair=('كيف أقارن عروض الأسعار بالريال السعودي؟','اطلب تفصيل تكلفة التصميم والترجمة والاستضافة وتجديد النطاق والربط مع الأنظمة الأخرى. حدّد عدد الصفحات واللغات المطلوبة قبل المقارنة.')
    pos=s.index('</section>',s.index('<h2>الأسئلة الشائعة'))
    s=s[:pos]+f'<details class="ar-faq"><summary>{pair[0]}</summary><p>{pair[1]}</p></details>'+s[pos:]
    pairs=re.findall(r'<details class="ar-faq"><summary>([^<]+)</summary><p>([^<]+)</p>',s)
    if len(pairs)!=4:raise ValueError('Arabic FAQ format changed')
    return inject(s,[{'@type':'FAQPage','inLanguage':'ar','mainEntity':questions(pairs)}])

def identity(s):
    s=s.replace('Dhamke, Lahore, Pakistan','Dhamke, Sheikhupura, Pakistan').replace('دھمکے، لاہور، پاکستان','دھمکے، شیخوپورہ، پاکستان')
    def visit(obj):
        if isinstance(obj,list):
            for child in obj:visit(child)
        if not isinstance(obj,dict):return
        name=str(obj.get('name','')).lower()
        if obj.get('@id')==ENTITY or name in ('wafa smart tech','wafa technology'):
            address=obj.get('address')
            if isinstance(address,dict) and address.get('addressCountry')=='PK' and address.get('addressLocality')=='Lahore':
                address.update(ADDRESS)
            if obj.get('@type')=='Organization' and obj.get('url',ROOT).rstrip('/')==ROOT:
                obj.setdefault('@id',ENTITY)
                if obj.get('@id')==ENTITY:
                    for key in ('logo','contactPoint','address','areaServed'):
                        obj.setdefault(key,ORG[key])
        for child in obj.values():visit(child)
    def update(m):
        obj=json.loads(m[2])
        before=encode(obj)
        visit(obj)
        after=encode(obj)
        return m[1]+after+m[3] if after!=before else m[0]
    return LD.sub(update,s)

def pages(base):
    locs=ET.parse(base/'sitemap.xml').findall('./{*}url/{*}loc')
    for loc in locs:
        url=loc.text
        if not url.startswith(ROOT+'/'): raise ValueError(url)
        rel=url[len(ROOT)+1:]
        if '..' in rel or not re.fullmatch(r'[a-zA-Z0-9/_.-]*',rel) or rel.startswith('/'): raise ValueError(rel)
        if re.search(r'^(?:ur/)?(?:admin|login|app|customer|restaurant|driver|wifi|rehmat|demos?|demo\d+)(?:[./]|$)',rel,re.I):continue
        stem=rel.rstrip('/')
        # Firebase also serves extensionless files directly (for example tools/image-to-pdf).
        candidates=[base/rel, base/stem/'index.html', base/(stem+'.html')] if stem else [base/'index.html']
        path=next((candidate for candidate in candidates if candidate.is_file()), candidates[0])
        if not path.resolve().is_relative_to(base.resolve()):raise ValueError(path)
        yield url,path

def build(base,out,partial=False):
    if out.exists() or out.resolve().is_relative_to(base.resolve()): raise ValueError('Use a fresh sibling output directory')
    shutil.copytree(base,out,symlinks=True)
    changes=[]
    def write(path,s):
        b=path.read_bytes()
        data=s.encode()
        if b==data:return
        rel=path.relative_to(base)
        target=out/rel
        if target.is_symlink() or not target.resolve().is_relative_to(out.resolve()):raise ValueError(rel)
        target.write_bytes(data)
        changes.append([str(rel),hashlib.sha256(b).hexdigest(),hashlib.sha256(data).hexdigest()])
    for url,p in pages(base):
        if partial and not p.is_file():continue
        s=p.read_text()
        if f'<link rel="canonical" href="{url}"' not in s:raise ValueError(str(p)+' canonical mismatch')
        s=identity(s)
        rel=p.relative_to(base).as_posix()
        if rel=='pricing.html':s=estimator(s)
        if rel=='portfolio.html':s=portfolio(s)
        if rel in ('web-development-lahore.html','website-design-saudi-arabia.html'):s=market(s,'saudi' in rel)
        if rel=='ar/website-design-saudi-arabia.html':s=arabic(s)
        if rel.startswith('case-studies/'):
            s=inject(s,[ORG,{'@type':'Article','@id':url+'#article','headline':re.search('<h1>(.*?)</h1>',s)[1]+' website case study','mainEntityOfPage':url,'publisher':{'@id':ENTITY},'author':{'@id':ENTITY}}])
        write(p,s)
    for name in ['llms.txt','llms-full.txt']:
        p=base/name
        write(p,identity(p.read_text()))
    with out.with_suffix('.csv').open('x') as f:
        writer=csv.writer(f)
        writer.writerow(['path','before_sha256','after_sha256'])
        writer.writerows(changes)
    print('Changed files:',len(changes))

if __name__=='__main__':
    build(Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3:]==['--partial'])

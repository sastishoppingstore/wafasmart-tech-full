"""Run on the generated candidate. Requires lxml."""
import json,sys,re,csv
from pathlib import Path
from lxml import html
from build import pages,ROOT,PROJECTS,LD
from collections import Counter

base,out=map(Path,sys.argv[1:3])
counts=Counter()
titles=Counter()
descs=Counter()
for url,path in pages(base):
    if not path.exists() and '--partial' in sys.argv:continue
    rel=path.relative_to(base).as_posix()
    old=path.read_text()
    s=(out/rel).read_text()
    d=html.fromstring(s)
    counts['pages']+=1
    assert d.xpath('//link[@rel="canonical"]/@href')==[url],rel
    titles[d.findtext('.//title')]+=1
    descs[d.xpath('string(//meta[@name="description"]/@content)')]+=1
    if len(d.xpath('//h1'))!=1:counts['heading warnings']+=1
    counts['images without alt']+=len(d.xpath('//img[not(@alt)]'))
    for phrase in ('Dhamke, Lahore, Pakistan','دھمکے، لاہور، پاکستان','Dhamke, Sheikhupura, Pakistan','دھمکے، شیخوپورہ، پاکستان'):
        assert s.count(phrase)==old.count(phrase), (rel,phrase)
    def addresses(source):
        result=[]
        def visit(obj):
            if isinstance(obj,dict):
                if obj.get('@type')=='PostalAddress':result.append(obj)
                for val in obj.values():visit(val)
            elif isinstance(obj,list):
                for val in obj:visit(val)
        for m in LD.finditer(source):visit(json.loads(m[2]))
        return result
    assert addresses(s)==addresses(old),rel
    assert old.count('sameAs')==s.count('sameAs'),rel
    assert old.count('<img')==s.count('<img') and old.count('<form')==s.count('<form'),rel
    schemas=[]
    for match in LD.finditer(s):
        obj=json.loads(match[2])
        schemas.extend(obj.get('@graph',[obj]))
    if rel in ('web-development-lahore.html','website-design-saudi-arabia.html','ar/website-design-saudi-arabia.html','portfolio.html'):
        faq,=[o for o in schemas if o.get('@type')=='FAQPage']
        text=' '.join(d.xpath('//main')[0].text_content().split())
        for item in faq['mainEntity']:
            for value in [item['name'],item['acceptedAnswer']['text']]:
                assert ' '.join(value.split()) in text,(rel,value[:90])
            counts['FAQ pairs']+=1
    if rel=='portfolio.html':
        assert len(d.xpath('//*[@id="live-client-websites"]//tbody/tr'))==6
        for _,host,_,_,slug in PROJECTS:
            assert 'https://'+host+'/' in d.xpath('//main//a/@href')
            if slug:assert (out/'case-studies'/(slug+'.html')).is_file()
        assert len(d.xpath('//*[@id="live-client-websites"]//a[starts-with(@href,"https://wa.me/923246627054?text=")]'))==6
    if rel=='pricing.html':
        assert d.xpath('//*[@id="website-estimate"]//option/@value')==['12000','14000','20000','20000','25000']
        assert d.xpath('//*[@id="website-estimate"]//input/@value')==['4000','3000']
for item in ('sitemap.xml','robots.txt','demos.html','ur/demos.html'):
    if (base/item).exists():assert (base/item).read_bytes()==(out/item).read_bytes()
allowed={path.relative_to(base).as_posix() for _,path in pages(base)}|{'llms.txt','llms-full.txt'}
for row in csv.DictReader(out.with_suffix('.csv').open()):
    assert row['path'] in allowed,row['path']
print(dict(counts),'duplicate title groups',sum(i>1 for i in titles.values()),'duplicate descriptions',sum(i>1 for i in descs.values()))

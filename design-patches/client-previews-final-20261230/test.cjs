const {chromium}=require("playwright");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const base="https://wafasmart.tech";
const paths={"/":"index.html","/ur/":"ur/index.html","/portfolio.html":"portfolio.html","/ur/portfolio.html":"ur/portfolio.html"};
const modes=JSON.parse(fs.readFileSync(path.join(__dirname,"preview-modes.json"),"utf8"));
const all=["fileen.store","masarumrahtaxi.com","yasco.tech","yafco.tech","alsyedtravels.pk","qureshijobhunter.online","najamalharmain.com","thegalleriaksa.com"];
const newhosts=all.slice(6);
const before=Object.fromEntries(Object.entries(paths).map(([p,f])=>[p,fs.readFileSync(path.join(__dirname,"before",f),"utf8")]));
const after=Object.fromEntries(Object.entries(paths).map(([p,f])=>[p,fs.readFileSync(path.join(__dirname,"after",f),"utf8")]));
function lockedCode(s){
 return [...s.matchAll(/<(?:style|script)\b[^>]*id="(?:wafa-door-intro-[^"]+|[^"]*(?:hero|burn|transition)[^"]*)"[^>]*>[\s\S]*?<\/(?:style|script)>/gi)].map(x=>x[0])
}
assert.deepEqual(lockedCode(after["/"]),lockedCode(before["/"]));
assert.deepEqual(lockedCode(after["/ur/"]),lockedCode(before["/ur/"]));
const targetURLs=new Set(all.map(h=>"https://"+h+"/"));
const assetPaths=new Map(Object.entries(modes).filter(([,m])=>m.mode==="screenshot").map(([,m])=>[m.asset,fs.readFileSync(path.join(__dirname,"assets",path.basename(m.asset)))]));
async function main(){
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
  for(const [mode,options] of [["desktop",{viewport:{width:1440,height:900},reducedMotion:"reduce"}],["mobile",{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce"}]]){
   const ctx=await browser.newContext(options);
   let version=before;let navigations=[];
   // Test actual local HTML plus existing public first-party static assets; no third-party form or customer request.
   await ctx.route("**/*",async r=>{
    const req=r.request(),u=new URL(req.url());
    if(req.isNavigationRequest()&&u.origin===base&&version[u.pathname])return r.fulfill({contentType:"text/html; charset=utf-8",body:version[u.pathname]});
    if(u.origin===base&&assetPaths.has(u.pathname))return r.fulfill({contentType:"image/jpeg",body:assetPaths.get(u.pathname)});
    if(req.isNavigationRequest()&&targetURLs.has(u.href)){let isChildFrame=false;try{isChildFrame=req.frame().parentFrame()!=null}catch(e){if(!String(e).includes("Frame for this navigation request is not available"))throw e}navigations.push({href:u.href,frame:isChildFrame});return r.fulfill({contentType:"text/html",body:"<!doctype html><html><title>QA verified target</title><body style='height:1200px'>Read-only navigation fixture</body></html>"});}
    if(u.origin===base&&["stylesheet","script","image","font"].includes(req.resourceType()))return r.continue();
    return r.abort();
   });
   for(const url of Object.keys(paths)){
    const p=await ctx.newPage();version=before;
    await p.goto(base+url,{waitUntil:"domcontentloaded"});
    const sec=url.endsWith("portfolio.html")?"#live-client-websites":"#clients";
    const old=await p.locator(sec+" article").evaluateAll(els=>els.map(e=>({h:e.querySelector("h3").textContent,links:[...e.querySelectorAll("a")].map(a=>a.getAttribute("href"))})));
    const oldTitle=await p.title();version=after;await p.reload({waitUntil:"domcontentloaded"});
    await p.locator(sec).waitFor();
    await p.evaluate(()=>document.fonts?.ready);
    assert.equal(await p.title(),oldTitle);
    const current=await p.locator(sec+" article").evaluateAll(els=>els.map(e=>({h:e.querySelector("h3").textContent,links:[...e.querySelectorAll("a")].map(a=>a.getAttribute("href"))})));
    assert.equal(current.length,url.endsWith("portfolio.html")?8:9,url+" client counts");
    assert.deepEqual(current.slice(0,old.length),old,url+" preserve prior card links/headings");
    const list=url.endsWith("portfolio.html")?all:newhosts;
    for(const host of list){
     console.log("Checking",mode,url,host);
     const href="https://"+host+"/",card=p.locator(sec+" article").filter({has:p.locator('a[href="'+href+'"]')});
     assert.equal(await card.count(),1,url+" expected one card "+host);
     const direct=card.locator('a[href="'+href+'"]:not(.wc-card-hit-overlay)').first();
     assert.ok(await direct.isVisible(),host+" direct link visible");
     const details=card.locator("details").last();
     assert.equal(await details.count(),1);
     const summary=details.locator("summary");
     await summary.scrollIntoViewIfNeeded();
     assert.ok(await summary.isVisible());
     assert.equal(await details.getAttribute("open"),null,"collapsed lazy preview");
     assert.equal(await details.locator("iframe").count(),0,"no hidden iframe loads");
     await summary.click();
     assert.equal(await details.evaluate(e=>e.open),true,"summary opens");
     if(modes[host].mode==="frame"){
      await details.locator("iframe").waitFor({state:"attached"});
      assert.equal(await details.locator("iframe").getAttribute("src"),href);
      assert.equal(await details.locator("iframe").getAttribute("sandbox"),"allow-scripts allow-same-origin");
      assert.ok(await details.locator("iframe").isVisible());
     }else{
      const img=details.locator("img");
      assert.equal(await img.getAttribute("src"),modes[host].asset);
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(e=>e.decode());
      assert.ok(await img.isVisible());
     }
     if(await details.evaluate(e=>e.open))await summary.click();
     assert.equal(await details.evaluate(e=>e.open),false);
     await details.locator("iframe").waitFor({state:"detached",timeout:5000});
     assert.equal(await details.locator("iframe").count(),0,"frame released after close");
     await direct.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
     const hit=await direct.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))});
     assert.equal(hit,true,url+" clickable direct link "+host);
     assert.equal(await direct.getAttribute("href"),href);
     // Exercise both new links through browser UI. A public link opens either a new view or the same view.
     if(newhosts.includes(host)){
      const count=navigations.filter(x=>!x.frame&&x.href===href).length;
      const click=()=>mode==="mobile"?direct.tap():direct.click();
      const target=await direct.getAttribute("target");
      if(target==="_blank"){
       const [popup]=await Promise.all([p.waitForEvent("popup",{timeout:12000}),click()]);
       await popup.waitForURL(href,{timeout:12000});assert.equal(popup.url(),href);await popup.close();
      }else{
       await Promise.all([p.waitForURL(href,{timeout:12000}),click()]);
       await p.goto(base+url,{waitUntil:"domcontentloaded"});
      }
      assert.equal(navigations.filter(x=>!x.frame&&x.href===href).length,count+1,"actual direct target");
     }
    }
    await p.locator(sec+" article").last().scrollIntoViewIfNeeded();
    await p.screenshot({path:path.join(__dirname,mode+"-"+paths[url].replaceAll("/","-").replace(".html","")+"-clients.png"),animations:"disabled"});
    console.log("PASS",mode,url,old.length+"→"+current.length,"clients; verified frame/screenshot open+close and direct links");
    await p.close();
   }
   await ctx.close();
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exit(1)});

const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const base="https://wafasmart.tech";
const paths={"/":"index.html","/ur/":"ur/index.html","/portfolio.html":"portfolio.html","/ur/portfolio.html":"ur/portfolio.html"};
const targets=["https://najamalharmain.com/","https://thegalleriaksa.com/"];
const before=Object.fromEntries(Object.entries(paths).map(([p,f])=>[p,fs.readFileSync(path.join(__dirname,"before",f),"utf8")]));
const after=Object.fromEntries(Object.entries(paths).map(([p,f])=>[p,fs.readFileSync(path.join(__dirname,"after",f),"utf8")]));
const sections={"\/":"#clients","/ur/":"#clients","/portfolio.html":"#live-client-websites","/ur/portfolio.html":"#live-client-websites"};
function door(s){return [...s.matchAll(/<script id="wafa-door-intro-script">[\s\S]*?<\/script>/g)].map(m=>m[0])}
assert.deepEqual(door(before["/"]),door(after["/"]));
assert.equal(door(after["/"]).length,1);
async function run(){
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
  for(const [mode,options] of [["desktop",{viewport:{width:1440,height:900},reducedMotion:"reduce"}],["mobile",{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce"}]]){
   const ctx=await browser.newContext(options);
   let version=before;let opened=[];
   await ctx.route("**/*",async route=>{
    let u=new URL(route.request().url());
    if(route.request().isNavigationRequest()&&u.origin===base&&version[u.pathname])return route.fulfill({contentType:"text/html; charset=utf-8",body:version[u.pathname]});
    if(route.request().isNavigationRequest()&&targets.includes(u.href)){opened.push(u.href);return route.fulfill({contentType:"text/html",body:"<html><body>QA navigation destination</body></html>"});}
    return route.abort();
   });
   for(const url of Object.keys(paths)){
    const p=await ctx.newPage();
    version=before;await p.goto(base+url,{waitUntil:"domcontentloaded"});
    const sec=sections[url];
    const old=await p.locator(sec+" article").evaluateAll(els=>els.map(e=>({h:e.querySelector("h3").textContent,links:[...e.querySelectorAll("a")].map(a=>a.getAttribute("href"))})));
    const oldTitle=await p.title();version=after;
    await p.reload({waitUntil:"domcontentloaded"});
    assert.equal(await p.title(),oldTitle);
    const current=await p.locator(sec+" article").evaluateAll(els=>els.map(e=>({h:e.querySelector("h3").textContent,links:[...e.querySelectorAll("a")].map(a=>a.getAttribute("href"))})));
    assert.equal(current.length,old.length+2,url+" counts");
    assert.deepEqual(current.slice(0,old.length),old,url+" preserve prior cards");
    for(let i=0;i<2;i++){
     assert.ok(current[old.length+i].links.includes(targets[i]),url+" card links");
     const card=p.locator(sec+" article").nth(old.length+i);
     const a=card.locator('a[href="'+targets[i]+'"]').first();
     assert.ok(await a.isVisible());
     await card.scrollIntoViewIfNeeded();
     assert.ok((await card.boundingBox()).width <= options.viewport.width+1);
     const external=opened.length;
     if(await a.getAttribute("target")==="_blank"){
      const [popup]=await Promise.all([p.waitForEvent("popup"),a.click()]);
      await popup.waitForURL(targets[i]);assert.equal(popup.url(),targets[i]);await popup.close();
     }else{
      await Promise.all([p.waitForURL(targets[i]),a.click()]);
      await p.goto(base+url,{waitUntil:"domcontentloaded"});
     }
     assert.equal(opened.length,external+1,"actual link navigation not intercepted by overlay");
    }
    await p.locator(sec+" article").last().scrollIntoViewIfNeeded();
    if(url.includes("portfolio.html"))await p.screenshot({path:path.join(__dirname,mode+(url.startsWith("/ur/")?"-ur":"-en")+"-clients.png")});
    console.log("PASS",mode,url,old.length+"→"+current.length,"client cards and both actual link targets");
    await p.close();
   }
   await ctx.close();
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exit(1)});

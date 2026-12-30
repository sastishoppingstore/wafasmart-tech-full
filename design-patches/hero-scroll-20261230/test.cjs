const {chromium}=require("playwright");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=__dirname,base="https://wafasmart.tech";
const story=fs.readFileSync(path.join(root,"studio-original.js"),"utf8");
const langs=[["/","index.html"],["/ur/","ur/index.html"]];
for(const [route,file] of langs){
 const old=fs.readFileSync(path.join(root,"before",file),"utf8");
 const next=fs.readFileSync(path.join(root,"after",file),"utf8");
 assert.equal(next.replace(/<!-- WAFA scroll transition enhancement:[\s\S]*?<\/style>\n\n/,"").replace(/<script id="wafa-scroll-transition-script">[\s\S]*?<\/script>\n\n/,""),old,"only CSS/JS insertions");
}
const profiles=[{viewport:{width:1440,height:900}},{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}];
async function scroll(page,y){
 await page.evaluate(y=>window.scrollTo({top:y,left:0,behavior:"instant"}),y);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
}
async function get(page){return page.evaluate(()=>{
 const hero=document.querySelector("#studio-home"),svc=document.querySelector("#services"),h=hero.getBoundingClientRect(),s=svc.getBoundingClientRect(),hdr=document.querySelector("header.wa-sh").getBoundingClientRect(),title=svc.querySelector(".wc-title"),cards=[...svc.querySelectorAll(".wc-grid>.wc-card")];
 return {scrollY,viewport:innerHeight,heroTop:h.top,heroBottom:h.bottom,servicesTop:s.top,headerBottom:hdr.bottom,heroPos:getComputedStyle(hero).position,servicePos:getComputedStyle(svc).position,headingAnimation:getComputedStyle(title).animationName,progress:parseFloat(hero.style.getPropertyValue("--wafa-burn-edge"))||0,active:hero.classList.contains("wa-burn-active"),count:cards.length,style:cards.map(c=>["--wa-in-x","--wa-in-y","--wa-in-r","--wa-in-s","--wa-in-clip","--wa-out-r"].map(k=>getComputedStyle(c).getPropertyValue(k)).join("|")),scrollWidth:document.documentElement.scrollWidth,innerWidth};
 })}
async function run(){
 const b=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
 for(const [route,file] of langs)for(const profile of profiles){
   const ctx=await b.newContext(profile);
   const content=fs.readFileSync(path.join(root,"after",file),"utf8");
   // Exact staged document and existing scroll source; assets continue through normal view only.
   await ctx.route("**/*",r=>{
     const url=new URL(r.request().url());
     if(url.hostname!=="wafasmart.tech") return r.abort();
     if(r.request().isNavigationRequest()&&url.pathname===route)return r.fulfill({contentType:"text/html",body:content});
     if(url.pathname==="/studio-v1.js")return r.fulfill({contentType:"application/javascript",body:story});
     // Inline CSS and intrinsic dimensions are sufficient for layout QA, avoid external traffic.
     return r.abort();
   });
   const p=await ctx.newPage();await p.goto(base+route,{waitUntil:"domcontentloaded"});
   await p.locator("#studio-home .wa-burn-edge").waitFor({state:"attached"});
   await p.locator("#wafa-door-intro").waitFor({state:"detached",timeout:3500});
   await scroll(p,0);
   let initial=await get(p);
   assert.equal(initial.heroPos,"relative");assert.equal(initial.servicePos,"relative");
   assert.equal(initial.headingAnimation,"none");assert.equal(initial.count,26);
   assert.equal(new Set(initial.style).size,26,"all service cards have distinct parameters");
   assert.equal(initial.active,false);
   const h=p.locator("#studio-home");let heroHeight=await h.evaluate(e=>e.offsetHeight);
   let baseTop=initial.heroTop+initial.scrollY;let middle=baseTop+heroHeight-initial.viewport*.5;
   let seenBurn=false;
   for(let y of [Math.max(0,middle-initial.viewport*.1),Math.max(0,middle),Math.max(0,middle+initial.viewport*.15),baseTop+heroHeight+300]){
     await scroll(p,y);let state=await get(p);
     assert.ok(state.heroBottom-state.servicesTop<2,"hero/service boxes never overlap");
     assert.ok(state.scrollWidth<=state.innerWidth+2,"no horizontal overflow");
     if(state.active&&state.progress>5){seenBurn=true;if(state.progress>15&&state.progress<85)await p.screenshot({path:path.join(root,`burn-${file.includes('ur/')?'ur':'en'}-${profile.viewport.width}.png`)});}
   }
   assert.ok(seenBurn,"burn effect active on intermediate scroll");
   let card=p.locator("#services .wc-grid>.wc-card").nth(0);await card.scrollIntoViewIfNeeded();let anim=await card.evaluate(c=>getComputedStyle(c).animationName);assert.match(anim,/wafa-scroll-card/);
   // Keyboard focus always restores readable card and CTA.
   let a=card.locator("a").first();await a.focus();assert.equal(await card.evaluate(c=>getComputedStyle(c).animationName),"none");
   const state=await get(p);assert.ok(!state.active);
   assert.ok(await a.isVisible());
   // Verify visible primary heading and service title on reverse scroll.
   await a.blur();await scroll(p,0);assert.equal((await get(p)).active,false);assert.ok(await p.locator("#studio-home h1").isVisible());
   await p.emulateMedia({reducedMotion:"reduce"});await scroll(p,middle);assert.equal((await get(p)).active,false);assert.equal(await card.evaluate(c=>getComputedStyle(c).animationName),"none");
   console.log("PASS",route,profile.viewport.width,"no overlap, 26 distinct effects, scroll burn, focus, reduced motion");
   await ctx.close();
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exit(1)});

const { chromium } = require("playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const base="https://wafasmart.tech/";
const content=fs.readFileSync(path.join(__dirname,"after/index.html"),"utf8");
const previous=fs.readFileSync(path.join(__dirname,"before/index.html"),"utf8");
const original=previous.replace(/<!-- WAFA: optional entry effect[\s\S]*?<\/style>\n\n/,"").replace(/\n<script id="wafa-door-intro-script">[\s\S]*?<\/script>\n/,"");
const before=content.replace(/<!-- WAFA: optional entry effect[\s\S]*?<\/style>\n\n/,"").replace(/\n<script id="wafa-door-intro-script">[\s\S]*?<\/script>\n/,"");
assert.equal(before,original,"Only exact intro insertions");
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});
 await ctx.route("**/*",route=>route.request().isNavigationRequest()&&new URL(route.request().url()).hostname==="wafasmart.tech"?route.fulfill({contentType:"text/html",body:content}):route.abort());
 const page=await ctx.newPage();
 await page.goto(base,{waitUntil:"commit"});
 await page.locator("#wafa-door-intro").waitFor({state:"attached"});
 assert.equal(await page.locator("#wafa-door-intro").evaluate(e=>getComputedStyle(e).position),"fixed");
 assert.equal(await page.locator("#wafa-door-intro .wd-title").textContent(),"Your Future Starts Here.");
 await page.screenshot({path:path.join(__dirname,"desktop-closed.png")});
 await page.locator("#wafa-door-intro").waitFor({state:"detached",timeout:3000});
 await page.locator("h1").first().waitFor({state:"visible"});
 await page.mouse.wheel(0,700);
 await page.waitForFunction(()=>scrollY>100);
 assert.equal(await page.locator("html").evaluate(e=>getComputedStyle(e).overflowY)!=="hidden",true);
 await page.screenshot({path:path.join(__dirname,"desktop-scroll.png")});
 await page.reload({waitUntil:"commit"});
 await page.locator("#wafa-door-intro button").waitFor();
 await page.locator("#wafa-door-intro button").click({force:true});
 await page.locator("#wafa-door-intro").waitFor({state:"detached"});
 // Covered CTA click is consumed by the overlay, never dispatched to the actual link.
 await page.reload({waitUntil:"commit"});await page.locator("#wafa-door-intro").waitFor();
 await page.evaluate(()=>scrollTo(0,0));const link=page.locator(`.wa-sh-desktop a[href="/pricing.html"]`);
 const point=await link.boundingBox();assert.ok(point);
 let actualClicks=0;
 await page.exposeFunction("qaCoveredClick",()=>{actualClicks++});
 await link.evaluate(e=>e.addEventListener("click",()=>window.qaCoveredClick()));
 await page.mouse.click(point.x+point.width/2,point.y+point.height/2);
 await page.locator("#wafa-door-intro").waitFor({state:"detached"});assert.equal(actualClicks,0);
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await mobile.route("**/*",r=>r.request().isNavigationRequest()&&new URL(r.request().url()).hostname==="wafasmart.tech"?r.fulfill({contentType:"text/html",body:content}):r.abort());
 const mp=await mobile.newPage();
 await mp.goto(base,{waitUntil:"commit"});await mp.locator("#wafa-door-intro").waitFor();
 await mp.screenshot({path:path.join(__dirname,"mobile-closed.png")});
 await mp.locator("#wafa-door-intro").waitFor({state:"detached",timeout:3000});
 assert.equal(await mp.locator("#main").count(),1);
 assert.equal(await mp.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
 await mp.reload({waitUntil:"commit"});await mp.locator("#wafa-door-intro").waitFor();await mp.touchscreen.tap(20,200);await mp.locator("#wafa-door-intro").waitFor({state:"detached"});
 // Real Chromium mobile touch gesture: ensure scrolling begins as doors dismiss.
 await mp.reload({waitUntil:"commit"});await mp.locator("#wafa-door-intro").waitFor();
 const cdp=await mobile.newCDPSession(mp);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:180,y:700}]});
 for(const y of [660,600,540,460,360,260]){await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:180,y}]});}
 await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await mp.locator("#wafa-door-intro").waitFor({state:"detached"});
 await mp.waitForFunction(()=>scrollY>30,{},{timeout:3500});
 let reduced=await browser.newContext({reducedMotion:"reduce"});await reduced.route("**/*",r=>r.request().isNavigationRequest()?r.fulfill({contentType:"text/html",body:content}):r.abort());
 const rp=await reduced.newPage();await rp.goto(base,{waitUntil:"domcontentloaded"});assert.equal(await rp.locator("#wafa-door-intro").count(),0);assert.ok(await rp.locator("h1").first().isVisible());
 const nojs=await browser.newContext({javaScriptEnabled:false});await nojs.route("**/*",r=>r.request().isNavigationRequest()?r.fulfill({contentType:"text/html",body:content}):r.abort());const np=await nojs.newPage();await np.goto(base);assert.equal(await np.locator("#wafa-door-intro").count(),0);assert.equal(await np.locator('title').textContent(),await rp.locator('title').textContent());
 await page.goto(base+"#services",{waitUntil:"domcontentloaded"});assert.equal(await page.locator("#wafa-door-intro").count(),0);
 console.log("PASS: exact original page preserved, desktop auto-opening + scroll, skip, mobile automatic + touch skip + real swipe, covered CTA protection, reduced motion, no JS, deep links.");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

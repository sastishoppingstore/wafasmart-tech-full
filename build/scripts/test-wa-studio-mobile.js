"use strict";

// Run after node build/scripts/prepare-hosting-seo.js.
// Usage: node build/scripts/test-wa-studio-mobile.js [dist]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium, webkit } = require("playwright");
const dist = path.resolve(process.argv[2] || path.join(__dirname, "../../dist"));
const engine = process.env.WAFA_ENGINE === "webkit" ? webkit : chromium;
const mime = {".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".webp":"image/webp",".svg":"image/svg+xml",".woff2":"font/woff2"};
const server = http.createServer((req, res) => {
  const name = path.resolve(dist, "." + new URL(req.url,"http://localhost").pathname);
  if (name !== dist && !name.startsWith(dist + path.sep)) return res.writeHead(403).end();
  const file = fs.existsSync(name) && fs.statSync(name).isDirectory() ? path.join(name,"index.html") : name;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200,{"content-type":mime[path.extname(file)] || "application/octet-stream"});
  fs.createReadStream(file).pipe(res);
});
const layout = page => page.evaluate(() => {
  const viewport = document.documentElement.clientWidth;
  const box = e => {
    const r = e.getBoundingClientRect();
    return [r.left,r.right,r.top,r.bottom];
  };
  const fit = [...document.querySelectorAll(".wa-sh-row,.wa-sh-logo,.wa-sh-actions,.wa-studio-hero .ws-copy,.ws-actions a,.ws-links a,.ws-surface,.ws-switch button,.ws-cube-field")]
    .filter(e=>e.getClientRects().length)
    .map(e=>[e.className, ...box(e)]).filter(([,left,right])=>left < -2 || right > viewport + 2);
  const cube = document.querySelector(".ws-cube");
  return {
    width:viewport,
    scroll:document.documentElement.scrollWidth,
    bodyScroll:document.body.scrollWidth,
    zoom:window.visualViewport?.scale ?? 1,
    meta:[...document.querySelectorAll('meta[name=viewport]')].map(m=>m.content),
    fit,
    cube:box(cube),
    cubeFaces:cube.childElementCount,
    animation:getComputedStyle(cube).animationName,
    play:getComputedStyle(cube).animationPlayState,
    transform:getComputedStyle(cube).transform,
    dir:document.documentElement.dir
  };
});
async function check(browser, origin, address, width, reduced) {
  const mobile = width <= 768;
  const context = await browser.newContext({viewport:{width,height:850},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,reducedMotion:reduced?"reduce":"no-preference",serviceWorkers:"block"});
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    await page.goto(origin+address,{waitUntil:"domcontentloaded"});
    await page.locator(".ws-cube").waitFor({state:"visible"});
    await page.locator(".ws-cube-field").scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.body.classList.contains("wa-studio-in-view"));
    const s=await layout(page), label=address+" "+width+(reduced?" reduced":"");
    assert.equal(s.width,width,label+" layout viewport");
    assert(s.scroll<=width+1 && s.bodyScroll<=width+1, label+" horizontal overflow: "+JSON.stringify(s));
    assert(Math.abs(s.zoom-1) < .035,label+" initial viewport scale");
    assert.equal(s.meta.length,1,label+" one viewport declaration");
    assert.match(s.meta[0],/width=device-width/);
    assert.doesNotMatch(s.meta[0],/user-scalable\s*=\s*(?:0|no)|maximum-scale\s*=\s*1(?:[\s,;]|$)/i,label+" must allow manual zoom");
    assert.deepEqual(s.fit,[],label+" clipped header or hero actions");
    assert.equal(s.cubeFaces,6,label+" actual cube geometry");
    assert(s.cube[1]>s.cube[0]+55 && s.cube[3]>s.cube[2]+55,label+" visible cube");
    assert.equal(s.dir,address==="/ur/"?"rtl":"ltr",label+" page direction");
    assert.equal(s.animation,reduced?"none":"ws-cube-orbit",label+" motion preference");
    if(!reduced) {
      assert.equal(s.play,"running",label+" on-screen motion");
      await page.waitForFunction(original=>getComputedStyle(document.querySelector(".ws-cube")).transform!==original,s.transform);
      const toggle=page.locator("[data-ws-motion]");
      await toggle.click();
      assert.equal(await toggle.getAttribute("aria-pressed"),"true",label+" manual pause");
      assert.equal((await layout(page)).play,"paused",label+" cube paused");
      await toggle.click();
      assert.equal(await toggle.getAttribute("aria-pressed"),"false",label+" manual resume");
    } else {
      assert.equal(await page.locator("[data-ws-motion]").isVisible(),false,label+" hide unneeded motion control");
      assert.notEqual(s.transform,"none",label+" static 3D tilt");
    }
    await page.locator('[data-ws-mode="1"]').click();
    assert.equal(await page.locator('[data-ws-mode="1"]').getAttribute("aria-pressed"), "true",label+" preview switch");
    assert.equal(await page.locator('[data-ws-slide="1"]').isVisible(),true,label+" selected preview");
    assert.equal(await page.locator('[data-ws-slide="0"]').isVisible(),false,label+" previous preview hidden");
    await page.locator('.wa-sh-menu summary').click();
    assert.equal(await page.locator('.wa-sh-menu').getAttribute('open'),"",label+" working menu");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator('.wa-sh-menu').getAttribute('open'),null,label+" Escape closes menu");
    if(width===390&&!reduced) {
      const preview=page.locator(".wc-client-details").first();
      assert.equal(await page.locator(".wc-client-card").count(),7,label+" seven client cards");
      assert.equal(await page.locator(".wc-client-details").count(),4,label+" four embeddable client options");
      const origin=await preview.getAttribute("data-wc-client-preview");
      await preview.locator("summary").click();
      const frame=preview.locator("iframe");
      assert.equal(await frame.getAttribute("src"),origin,label+" real client URL");
      assert.equal(await frame.getAttribute("sandbox"),"allow-scripts allow-same-origin",label+" isolated external frame");
      const frameFits=await frame.evaluate(el=>{const r=el.getBoundingClientRect();return r.width>100&&r.left>=-1&&r.right<=document.documentElement.clientWidth+1});
      assert(frameFits,label+" embedded preview fits the mobile layout");
      await preview.locator("summary").click();
      await frame.waitFor({state:"detached"});
    }
    assert.deepEqual(errors,[],label+" script errors");
    console.log("PASS "+label);
  } finally { await context.close(); }
}

(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const origin="http://127.0.0.1:"+server.address().port;
  let browser;
  try {
    const executablePath=process.env.WAFA_CHROMIUM_PATH || (engine===chromium&&fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
    browser=await engine.launch({headless:true,executablePath});
    for (const address of ["/","/ur/"]) {
      for (const width of [320,360,390,430,768,1024,1100,1440]) await check(browser,origin,address,width,false);
      await check(browser,origin,address,390,true);
    }
  } finally { await browser?.close(); server.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});

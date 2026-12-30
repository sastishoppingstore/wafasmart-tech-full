const {chromium}=require("playwright");
const fs=require("fs"),path=require("path"),assert=require("node:assert/strict");
const targets=[
 {host:"fileen.store",title:/فلين|fileen/i},
 {host:"masarumrahtaxi.com",title:/masar|umrah|المعتمر/i},
 {host:"yasco.tech",title:/yasco|ياسكو/i,blocked:true},
 {host:"yafco.tech",title:/yafco|construction/i,blocked:true},
 {host:"alsyedtravels.pk",title:/al.s(y|i)ed|travels/i},
 {host:"qureshijobhunter.online",title:/qureshi|job hunter/i},
 {host:"najamalharmain.com",title:/najam|الحرمین|الحرمين/i}
];
const captureDate="2026-12-30";
const assetWeb="/assets/img/client-preview-20261230/";
const out=path.join(__dirname,"evidence");
fs.mkdirSync(out,{recursive:true});
const modes={};
async function tryPreview(ctx,t){
 const page=await ctx.newPage();
 try{
  const marker="https://wafasmart.tech/__qa_client_preview__";
  const url="https://"+t.host+"/";
  await page.route(marker,r=>r.fulfill({contentType:"text/html",body:'<!doctype html><meta name="viewport" content="width=device-width"><title>WAFA frame QA</title><iframe title="Client homepage" style="width:100%;height:540px;border:0" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer" src="'+url+'"></iframe>'}));
  await page.goto(marker,{waitUntil:"domcontentloaded",timeout:30000});
  // Wait for the real browser child frame and check the page document, not a successful network fetch alone.
  const child=await page.locator("iframe").elementHandle();
  const frame=await child.contentFrame();
  if(!frame)return false;
  await frame.waitForLoadState("domcontentloaded",{timeout:30000});
  await frame.waitForFunction(()=>document.body&&document.body.innerText.trim().length>35,{},{timeout:18000});
  const state=await frame.evaluate(()=>({href:location.href,title:document.title,text:document.body.innerText.trim().slice(0,600),height:document.documentElement.scrollHeight,width:document.documentElement.clientWidth}));
  if(!state.href.startsWith("https://")||new URL(state.href).hostname.replace(/^www\./,"")!==t.host||!t.title.test(state.title)||/access denied|just a moment|captcha|forbidden|chrome-error/i.test(state.text)||state.height<200||state.width<200)return false;
  await page.screenshot({path:path.join(out,"frame-"+t.host.replaceAll(".","-")+".jpg"),type:"jpeg",quality:52,timeout:10000,animations:"disabled"});
  console.log("LIVE FRAME",t.host,JSON.stringify({title:state.title,height:state.height,width:state.width}));
  return true;
 }catch(e){console.log("Frame not verified",t.host,e?.message?.split("\n")[0]);return false}finally{await page.close()}
}
async function capture(ctx,t){
 const page=await ctx.newPage();
 try{
  const url="https://"+t.host+"/";
  const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:35000});
  assert(response&&response.ok(),t.host+" public status "+response?.status());
  await page.waitForFunction(()=>document.body&&document.body.innerText.trim().length>35,{},{timeout:18000});
  // Let the public page settle; no interaction, login or personal information.
  await page.waitForLoadState("load",{timeout:15000}).catch(()=>{});
  const state=await page.evaluate(()=>({href:location.href,title:document.title,text:document.body.innerText.trim().slice(0,900)}));
  assert(new URL(state.href).hostname.replace(/^www\./,"")===t.host,t.host+" unexpected hostname");
  assert(t.title.test(state.title),t.host+" unexpected public title "+state.title);
  assert(!/access denied|just a moment|verify you are human|captcha required|chrome-error/i.test(state.text),t.host+" error/challenge");
  const filename=t.host.replaceAll(".","-")+".jpg";
  await page.screenshot({path:path.join(out,filename),type:"jpeg",quality:60,timeout:20000,animations:"disabled"});
  console.log("ACTUAL SCREENSHOT",t.host,state.title,fs.statSync(path.join(out,filename)).size);
  return {mode:"screenshot",asset:assetWeb+filename,date:captureDate,title:state.title};
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{
  // Use clean non-signed-in contexts and public URLs only. Separate contexts also isolate client cookies.
  const settled=await Promise.allSettled(targets.map(async t=>{
   const ctx=await browser.newContext({viewport:{width:1000,height:640},deviceScaleFactor:1,reducedMotion:"reduce",locale:"en-US"});
   try{
    if(!t.blocked&&await tryPreview(ctx,t))modes[t.host]={mode:"frame"};
    else modes[t.host]=await capture(ctx,t);
   }finally{await ctx.close()}
  }));
  for(let i=0;i<settled.length;i++)if(settled[i].status==="rejected")console.log("Capture error",targets[i].host,String(settled[i].reason));
  fs.writeFileSync(path.join(out,"preview-modes.json"),JSON.stringify(modes,null,2)+"\n");
  console.log("Preview decisions",JSON.stringify(modes));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

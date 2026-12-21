const {chromium}=require('playwright'); const fs=require('node:fs'); const path=require('node:path');
const {execFileSync}=require('node:child_process'); const assert=require('node:assert/strict');
const paths=execFileSync('find',['after','-type','f'],{encoding:'utf8'}).trim().split('\n').map(x=>'/'+path.relative('after',x));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox']});
let total=0;
for(const width of [320,390,1440]){
 const ctx=await b.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
 await ctx.route('**/*',async r=>{
 const u=new URL(r.request().url()); if(!['wafasmart.tech','www.wafasmart.tech'].includes(u.hostname))return r.abort();
 const chosen=paths.includes(u.pathname)?u.pathname:u.pathname.replace(/\/$/,'')+'/index.html';const file='after'+chosen;if(paths.includes(chosen))return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(file)});
 return r.continue();
 });
 const page=await ctx.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 for(const p of paths){errors.length=0; await page.goto('https://wafasmart.tech'+p.replace(/\/index\.html$/,''),{waitUntil:'domcontentloaded',timeout:25000});
   const hero=page.locator('h1'); assert.equal(await hero.count(),1,p);
   if(fs.readFileSync('after'+p,'utf8').includes('id="buyer-rollout-checklist"')){
    const section=page.locator('#buyer-rollout-checklist');
    await section.scrollIntoViewIfNeeded(); await section.locator('h2').waitFor({state:'visible'});
    assert.equal(await section.locator('h3').count(),3,p);
    assert(await page.locator('main').evaluate(e=>e.scrollWidth <= e.clientWidth+4),p+' main overflow at '+width);
   }
   assert.deepEqual(errors,[],p+' JS errors '+width); total++;
 }
 await ctx.close();
}
console.log(total+' page-viewport checks passed'); await b.close();})().catch(e=>{console.error(e);process.exit(1)});

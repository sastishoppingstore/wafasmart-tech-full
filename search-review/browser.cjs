const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage();
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8096/')?route.continue():route.abort());
  for(const path of ['portfolio','pricing','web-development-lahore','website-design-saudi-arabia','ar/website-design-saudi-arabia']){
   await page.goto('http://127.0.0.1:8096/'+path+'.html');
   for(const width of [320,360,375,390,412,430,768,1024,1366,1440,1920]){
    await page.setViewportSize({width,height:850});
    const selector=path==='pricing'?'#website-estimate':path==='portfolio'?'#live-client-websites':path.startsWith('ar/')?'.ar-faq':'#faq';
    const part=page.locator(selector).first();
    await part.scrollIntoViewIfNeeded();
    assert(await part.evaluate(el=>el.scrollWidth<=el.clientWidth+2),path+' '+width);
    if(width===390||width===1440)await part.screenshot({path:'checks/'+path.replace('/','-')+'-'+width+'.png',animations:'disabled'});
   }
   if(path==='pricing'){
    await page.selectOption('#website-estimate select',{index:4});
    await page.locator('#website-estimate input').first().check();
    assert.equal(await page.textContent('#website-estimate output'),'PKR 29,000');
    assert.match(await page.getAttribute('#website-estimate a','href'),/wa.me\/923246627054/);
   } else {
    const detail=page.locator(path.startsWith('ar/')?'.ar-faq':'#faq details').first();
    await detail.locator('summary').click();
    assert(await detail.evaluate(el=>el.open));
   }
  }
 } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

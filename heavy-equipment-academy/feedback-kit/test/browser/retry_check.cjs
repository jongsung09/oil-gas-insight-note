const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]+'?fast=1');await p.waitForTimeout(800);
await p.click('[data-testid=start-btn]');await p.click('[data-testid=zone-1]');
for(let i=0;i<5;i++){await p.click('[data-testid=discover-next]');await p.waitForTimeout(250);}
for(let i=0;i<30;i++){ if(await p.locator('[data-testid=result-fail],[data-testid=result-pass]').count())break;
  if(await p.locator('[data-testid=next-btn]').count()){await p.click('[data-testid=next-btn]');await p.waitForTimeout(250);continue}
  const ch=p.locator('[data-testid^=choice-]:not(.choice-oops)');if(await ch.count()){await ch.first().click();await p.waitForTimeout(450)}else await p.waitForTimeout(200)}
console.log('fail screen:',await p.locator('[data-testid=result-fail]').count(),'sheet on fail:',await p.locator('#fb-sheet').count());
await p.click('[data-testid=retry-btn]');await p.waitForTimeout(500);
const ev=await p.evaluate(()=>window.__fb.getEvents().map(e=>e.type));console.log(JSON.stringify(ev));
await p.click('[data-testid=home-btn]').catch(()=>{});await p.waitForTimeout(300);
console.log('errors',JSON.stringify(errs));await b.close()})();

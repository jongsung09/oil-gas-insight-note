const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]+'?fast=1');await p.waitForTimeout(800);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(300);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(400);
for(let i=0;i<30&&!(await p.locator('[data-testid=quiz]').count());i++){
 for(const t of ['discover-next','next-btn']) if(await p.locator('[data-testid='+t+']').count()){await p.click('[data-testid='+t+']');}
 const go=p.locator('button.btn-go');if(await go.count())await go.first().click();
 await p.waitForTimeout(250);}
const target=await p.evaluate(()=>{const q=document.querySelector('[data-testid=quiz]');const i=[...q.querySelectorAll('[data-testid^=equipment-image-]')].filter(e=>!e.closest('[data-testid^=choice-]'))[0];return i?i.dataset.testid.replace('equipment-image-',''):null});
console.log('target',target);
await p.locator('[data-testid^=choice-]:not([data-testid=choice-'+target+'])').first().click();await p.waitForTimeout(500);
console.log('wrong react:',await p.locator('#fb-react.fb-sad').count(),await p.locator('#fb-react .fb-msg').innerText().catch(()=>''));
await p.screenshot({path:'react_wrong.png'});await p.waitForTimeout(2200);
await p.locator('[data-testid=choice-'+target+']').click();await p.waitForTimeout(600);
console.log('right react:',await p.locator('#fb-react:not(.fb-sad)').count(),await p.locator('#fb-react .fb-msg').innerText().catch(()=>''));
await p.screenshot({path:'react_right.png'});
console.log('errors',errs);await b.close()})()

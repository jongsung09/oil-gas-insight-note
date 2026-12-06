const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:430,height:860},hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const file=process.argv[2];
await p.goto('file://'+file+'?fast=1');await p.waitForTimeout(1000);
const ev=()=>p.evaluate(()=>window.__fb&&window.__fb.getEvents());
console.log('bridge loaded:',await p.evaluate(()=>!!window.__fb));
await p.click('[data-testid=start-btn]');await p.waitForTimeout(400);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(500);
// 한 번 일부러 틀려 보기 위해 첫 선택은 무조건 첫 번째 보기
let first=true;
for(let i=0;i<60;i++){
  if(await p.locator('[data-testid=result-pass]').count())break;
  if(await p.locator('[data-testid=discover-next]').count()){await p.click('[data-testid=discover-next]');await p.waitForTimeout(300);continue;}
  if(await p.locator('[data-testid=next-btn]').count()){await p.click('[data-testid=next-btn]');await p.waitForTimeout(300);continue;}
  if(await p.locator('[data-testid=quiz]').count()){
    // 정답 찾기: 문제 그림(보기 밖의 큰 그림)이 있으면 그 장비가 정답, 없으면 보기를 차례로 시도
    const target=await p.evaluate(()=>{const q=document.querySelector('[data-testid=quiz]');const imgs=[...q.querySelectorAll('[data-testid^=equipment-image-]')].filter(e=>!e.closest('[data-testid^=choice-]'));return imgs[0]?imgs[0].dataset.testid.replace('equipment-image-',''):null});
    let clicked=false;
    if(target&&first===false&&await p.locator('[data-testid=choice-'+target+']').count()){await p.click('[data-testid=choice-'+target+']');clicked=true}
    if(!clicked){const ch=p.locator('[data-testid^=choice-]:not(.choice-oops)');const n=await ch.count();if(n){await ch.nth(0).click();clicked=true}}
    first=false;await p.waitForTimeout(450);continue;
  }
  const go=p.locator('button.btn-go');if(await go.count()){await go.first().click();await p.waitForTimeout(300);continue}
  await p.waitForTimeout(200);
}
console.log('result-pass:',await p.locator('[data-testid=result-pass]').count());
await p.waitForTimeout(400);
console.log('sheet visible:',await p.locator('#fb-sheet').count(),'faces:',await p.locator('#fb-sheet .fb-face').count());
await p.screenshot({path:'play_sheet.png'});
await p.click('#fb-sheet .fb-face[data-value="3"]');await p.waitForTimeout(1400);
console.log('sheet after:',await p.locator('#fb-sheet').count());
const e1=await ev();console.log('types:',JSON.stringify(e1.map(e=>e.type+(e.type==='question_answer'?(e.correct?':ok':':x'):'')+(e.value?':'+e.value:''))));
// 부모 화면
await p.goto('file://'+file+'?fast=1');await p.waitForTimeout(800);
if(await p.locator('[data-testid=start-btn]').count()){await p.click('[data-testid=start-btn]');await p.waitForTimeout(400);}
console.log('screen:',await p.evaluate(()=>[...document.querySelectorAll('[data-testid]')].map(e=>e.dataset.testid).filter(x=>/^(welcome|map|stage|parent)/.test(x)).join(',')));
const pl=p.locator('[data-testid=parent-link]');await pl.scrollIntoViewIfNeeded();const bb=await pl.boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(400);
const q=await p.textContent('[data-testid=gate-question]');console.log('gate:',q.trim());
const nums=(q.match(/\d+/g)||[]).map(Number);const ans=q.includes('-')?nums[0]-nums[1]:q.includes('×')?nums[0]*nums[1]:nums[0]+nums[1];
await p.fill('[data-testid=gate-input]',String(ans));await p.click('[data-testid=gate-submit]');await p.waitForTimeout(500);
console.log('dashboard:',await p.locator('[data-testid=parent-dashboard]').count(),'panel:',await p.locator('#fb-panel').count());
await p.screenshot({path:'play_parent.png',fullPage:true});
if(await p.locator('#fb-panel').count()){
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#fb-csv')]);await dl.saveAs('exported.csv');console.log('csv downloaded');
 await p.click('#fb-copy');console.log('textarea:',await p.locator('#fb-out textarea').count());
}
console.log('errors:',JSON.stringify(errs));await b.close()})();

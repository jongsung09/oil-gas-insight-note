// 정답 뒤 말 순서·간격, 다음 문제로 넘어가는 시점을 확인한다. (fast 모드가 아닌 실제 속도로 실행)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__log=[];const t0=Date.now();const ss=window.speechSynthesis;
 ss.getVoices=()=>[];ss.cancel=()=>{};
 ss.speak=u=>{window.__log.push({t:Date.now()-t0,text:u.text});setTimeout(()=>u.onend&&u.onend({}),900)};});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(300);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(500);
for(let i=0;i<40&&!(await p.locator('[data-testid=quiz]').count());i++){
 for(const t of ['discover-next','next-btn']) if(await p.locator('[data-testid='+t+']').count())await p.click('[data-testid='+t+']');
 const go=p.locator('button.btn-go');if(await go.count())await go.first().click();await p.waitForTimeout(250);}
const idx=()=>p.locator('[data-testid=quiz]').getAttribute('data-index');
const target=await p.evaluate(()=>{const q=document.querySelector('[data-testid=quiz]');const i=[...q.querySelectorAll('[data-testid^=equipment-image-]')].filter(e=>!e.closest('[data-testid^=choice-]'))[0];return i?i.dataset.testid.replace('equipment-image-',''):null});
await p.waitForTimeout(1500);
const i0=await idx();const mark=await p.evaluate(()=>window.__log.length);
const tc=Date.now();await p.click('[data-testid=choice-'+target+']');
let advancedAt=null;for(let i=0;i<200;i++){await p.waitForTimeout(100);const n=await p.locator('[data-testid=quiz]').getAttribute('data-index').catch(()=>null);if(n!==null&&n!==i0){advancedAt=Date.now()-tc;break}}
await p.waitForTimeout(1500);
const log=(await p.evaluate(()=>window.__log)).slice(mark);
console.log(JSON.stringify(log.map(x=>({dt:x.t-log[0].t,text:x.text.slice(0,30)}))));
console.log('다음 문제로 넘어간 시점(ms):',advancedAt,'| 첫 말:',log[0]&&log[0].text);
const ok=log.length>=2&&/정답|맞혔/.test(log[0].text)&&!/^맞아요/.test(log[1].text)&&(log[1].t-log[0].t)>=1400&&advancedAt>=2400;
console.log(ok?'PASS':'FAIL','errors',errs);await b.close();process.exit(ok?0:1)})()

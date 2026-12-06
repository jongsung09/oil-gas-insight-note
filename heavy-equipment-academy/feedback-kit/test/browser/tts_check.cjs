// Claude 음성(tts)이 있을 때: 정답 뒤 말 순서·음성 이름·옵션, 실패 시 기기 음성 대체를 확인한다.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__tts=[];window.__dev=[];const t0=Date.now();
 window.claude={use:async n=>n==='tts'?{speak:(t,o)=>{window.__tts.push({t:Date.now()-t0,text:t,voice:o.voice,lang:o.language});return new Promise(r=>setTimeout(r,900))},stop(){}}:null};
 const ss=window.speechSynthesis;ss.getVoices=()=>[];ss.cancel=()=>{};ss.speak=u=>{window.__dev.push(u.text)};});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(300);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(500);
for(let i=0;i<40&&!(await p.locator('[data-testid=quiz]').count());i++){
 for(const t of ['discover-next','next-btn']) if(await p.locator('[data-testid='+t+']').count())await p.click('[data-testid='+t+']');
 const go=p.locator('button.btn-go');if(await go.count())await go.first().click();await p.waitForTimeout(250);}
const target=await p.evaluate(()=>{const q=document.querySelector('[data-testid=quiz]');const i=[...q.querySelectorAll('[data-testid^=equipment-image-]')].filter(e=>!e.closest('[data-testid^=choice-]'))[0];return i?i.dataset.testid.replace('equipment-image-',''):null});
await p.waitForTimeout(1500);const m=await p.evaluate(()=>window.__tts.length);
await p.click('[data-testid=choice-'+target+']');await p.waitForTimeout(5000);
const log=(await p.evaluate(()=>window.__tts)).slice(m);const dev=await p.evaluate(()=>window.__dev);
console.log(JSON.stringify(log.map(x=>({dt:x.t-log[0].t,voice:x.voice,lang:x.lang,text:x.text.slice(0,24)}))),'기기음성 호출:',dev.length);
const ok=log.length>=2&&/정답|맞혔/.test(log[0].text)&&log[0].voice==='airy'&&log[0].lang==='ko'&&(log[1].t-log[0].t)>=1400&&dev.length===0;
console.log(ok?'PASS':'FAIL','errors',errs);await b.close();process.exit(ok?0:1)})()

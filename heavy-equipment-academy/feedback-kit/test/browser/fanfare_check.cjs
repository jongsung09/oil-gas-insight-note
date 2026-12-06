// 정답이면 팡파르(효과음)가 먼저 울리고, 그 뒤에 말이 시작되는지 확인한다. (AudioContext 를 흉내 내어 기록)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__osc=[];window.__sp=[];const t0=()=>Date.now();window.__t=t0();
 class G{constructor(){this.gain={value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}}}connect(){}}
 class O{constructor(){this.frequency={value:0}}connect(){}start(){window.__osc.push({t:Date.now()-window.__t,f:this.frequency.value})}stop(){}}
 window.AudioContext=class{constructor(){this.currentTime=0;this.destination={}}createOscillator(){return new O}createGain(){return new G}resume(){}};
 const ss=window.speechSynthesis;ss.getVoices=()=>[];ss.cancel=()=>{};ss.speak=u=>{window.__sp.push({t:Date.now()-window.__t,text:u.text});setTimeout(()=>u.onend&&u.onend({}),600)};});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(300);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(500);
for(let i=0;i<40&&!(await p.locator('[data-testid=quiz]').count());i++){
 for(const t of ['discover-next','next-btn']) if(await p.locator('[data-testid='+t+']').count())await p.click('[data-testid='+t+']');
 const go=p.locator('button.btn-go');if(await go.count())await go.first().click();await p.waitForTimeout(250);}
const target=await p.evaluate(()=>{const q=document.querySelector('[data-testid=quiz]');const i=[...q.querySelectorAll('[data-testid^=equipment-image-]')].filter(e=>!e.closest('[data-testid^=choice-]'))[0];return i?i.dataset.testid.replace('equipment-image-',''):null});
await p.waitForTimeout(1500);const o0=await p.evaluate(()=>window.__osc.length),s0=await p.evaluate(()=>window.__sp.length);
const tc=await p.evaluate(()=>Date.now()-window.__t);await p.click('[data-testid=choice-'+target+']');await p.waitForTimeout(5000);
const osc=(await p.evaluate(()=>window.__osc)).slice(o0),sp=(await p.evaluate(()=>window.__sp)).slice(s0);
console.log('음 개수:',osc.length,'첫 음',osc[0]&&osc[0].t-tc,'ms | 첫 말',sp[0]&&sp[0].t-tc,'ms |',sp[0]&&sp[0].text.slice(0,16));
const ok=osc.length>=10&&sp.length>=1&&(sp[0].t-tc)>=1100&&/정답|맞혔/.test(sp[0].text);
console.log(ok?'PASS':'FAIL','errors',errs);await b.close();process.exit(ok?0:1)})()

const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__u=[];const fake=[{name:'Microsoft InJoon',lang:'ko-KR'},{name:'Yuna',lang:'ko-KR'},{name:'Alex',lang:'en-US'}];
 const ss=window.speechSynthesis;ss.getVoices=()=>fake;ss.speak=u=>{window.__u.push({v:u.voice&&u.voice.name,p:u.pitch,r:u.rate})};});
await p.goto('file://'+process.argv[2]+'?fast=1');await p.waitForTimeout(800);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(300);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(500);
await p.evaluate(()=>{const u=new SpeechSynthesisUtterance('테스트');speechSynthesis.speak(u)});
console.log(JSON.stringify(await p.evaluate(()=>window.__u)),errs);await b.close()})()

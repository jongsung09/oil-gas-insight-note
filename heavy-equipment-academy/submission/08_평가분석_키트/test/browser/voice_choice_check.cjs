// 단독 HTML(아티팩트 밖)에서 읽어 주는 목소리를 여러 개 고를 수 있는지 확인한다.
// 기기 음성 3개(한국어)+영어 1개를 흉내 내고, 보호자 화면의 선택 버튼 수와 선택 결과(목소리·높낮이)를 본다.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__u=[];const fake=[{name:'Microsoft InJoon',lang:'ko-KR',voiceURI:'inj'},{name:'Yuna',lang:'ko-KR',voiceURI:'yuna'},{name:'Google 한국의',lang:'ko-KR',voiceURI:'gko'},{name:'Alex',lang:'en-US',voiceURI:'alex'}];
 window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;this.voice=null;this.pitch=1;this.rate=1}};   // 가짜 음성 객체를 그대로 받도록 대체
 const ss=window.speechSynthesis;ss.getVoices=()=>fake;ss.speak=u=>{window.__u.push({v:u.voice&&u.voice.name,p:u.pitch,r:u.rate});setTimeout(()=>u.onend&&u.onend({}),50)};});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(400);
const pl=p.locator('[data-testid=parent-link]');await pl.scrollIntoViewIfNeeded();const bb=await pl.boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(400);
const q=await p.textContent('[data-testid=gate-question]');const nums=(q.match(/\d+/g)||[]).map(Number);
const ans=q.includes('-')?nums[0]-nums[1]:q.includes('×')?nums[0]*nums[1]:nums[0]+nums[1];
await p.fill('[data-testid=gate-input]',String(ans));await p.click('[data-testid=gate-submit]');await p.waitForTimeout(600);
const ids=await p.evaluate(()=>[...document.querySelectorAll('#fb-voices [data-voice]')].map(e=>e.dataset.voice));
console.log('선택지',ids.length,ids.join(' | '));
const say=async(id)=>{await p.evaluate(()=>{window.__u.length=0});await p.click('#fb-voices [data-voice="'+id+'"]');await p.waitForTimeout(2500);return (await p.evaluate(()=>window.__u))[0]};
const a=await say('dev:inj'),c=await say('tone:deep'),d=await say('dev:yuna');
console.log('inj',JSON.stringify(a),'deep',JSON.stringify(c),'yuna',JSON.stringify(d));
const ok=ids.length>=8&&a&&a.v==='Microsoft InJoon'&&c&&c.p===0.75&&d&&d.v==='Yuna'&&!errs.length;
console.log(ok?'PASS':'FAIL','errors',errs);await b.close();process.exit(ok?0:1)})()

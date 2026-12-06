// 정답을 맞힌 뒤 다음 문제로 넘어가면, 앞 문제에서 커졌던 보기 카드가 그대로 남아 있지 않은지 확인한다.
// 사용: node next_question_check.cjs <게임.html>   (카드 폭이 서로 비슷하고, 진행 중인 확대 애니메이션이 없어야 통과)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:430,height:860}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(900);
await p.click('[data-testid=start-btn]').catch(()=>{});await p.waitForTimeout(300);
await p.click('[data-testid=zone-1]');await p.waitForTimeout(500);
for(let i=0;i<40&&!(await p.locator('[data-testid=quiz]').count());i++){
 for(const t of ['discover-next','next-btn']) if(await p.locator('[data-testid='+t+']').count())await p.click('[data-testid='+t+']');
 const go=p.locator('button.btn-go');if(await go.count())await go.first().click();await p.waitForTimeout(250);}
const target=()=>p.evaluate(()=>{const q=document.querySelector('[data-testid=quiz]');if(!q)return null;const i=[...q.querySelectorAll('[data-testid^=equipment-image-]')].filter(e=>!e.closest('[data-testid^=choice-]'))[0];return i?i.dataset.testid.replace('equipment-image-',''):null});
const state=()=>p.evaluate(()=>{const cs=[...document.querySelectorAll('[data-testid^=choice-]')].filter(e=>e.getAnimations&&true);
 return {w:cs.map(c=>Math.round(c.getBoundingClientRect().width)),anims:cs.reduce((n,c)=>n+c.getAnimations().filter(a=>!(a instanceof CSSAnimation)&&!(a instanceof CSSTransition)).length,0)}});
let ok=true;
for(let q=1;q<=3;q++){
 await p.waitForTimeout(1200);
 const t=await target();if(!t){console.log('문제를 찾지 못함',q);ok=false;break}
 await p.click('[data-testid=choice-'+t+']');
 // 다음 문제로 바뀌는 바로 그 순간을 잡아서 확인한다 (타이머로 풀리는 경우를 가리지 않도록)
 let first=null;
 for(let k=0;k<80;k++){await p.waitForTimeout(100);const t2=await target();if(t2&&t2!==t){first=await state();break}if(!t2&&!(await p.locator('[data-testid=quiz]').count()))break}
 if(first){const sp0=Math.max(...first.w)-Math.min(...first.w);console.log('문제',q,'넘어간 직후 카드 폭',first.w.join(','),'애니메이션',first.anims);if(first.anims>0||sp0>Math.max(...first.w)*0.12)ok=false}
 await p.waitForTimeout(3000);
 const quiz=await p.locator('[data-testid=quiz]').count();
 if(!quiz){console.log('문제',q,'다음 화면으로 넘어감(퀴즈 종료)');break}
 const s=await state();const spread=Math.max(...s.w)-Math.min(...s.w);
 console.log('문제',q,'다음 문제 카드 폭',s.w.join(','),'애니메이션',s.anims);
 if(s.anims>0||spread>Math.max(...s.w)*0.12) ok=false;
}
console.log(ok?'PASS':'FAIL','errors',errs);await b.close();process.exit(ok?0:1)})()

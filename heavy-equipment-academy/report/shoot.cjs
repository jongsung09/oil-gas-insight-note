const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const dir=process.argv[2];const names=JSON.parse(fs.readFileSync(path.join(dir,'pages.json')));
const b=await chromium.launch();const ctx=await b.newContext({deviceScaleFactor:1.5});
for(const n of names){const p=await ctx.newPage();await p.goto('file://'+path.resolve(dir,n+'.html'));await p.waitForTimeout(400);
 const el=await p.$('#c');await el.screenshot({path:path.join(dir,n+'.png')});await p.close();}
await b.close();console.log('shot',names.length);})();

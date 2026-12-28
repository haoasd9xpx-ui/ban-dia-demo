const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=customer]');await p.waitForTimeout(500);
const no=await p.textContent('.mcno');console.log('card',no);await p.locator('.mcard').first().screenshot({path:(OUT+'card.png')});
await p.click('[data-a=cardBig]');await p.waitForTimeout(200);await p.screenshot({path:(OUT+'card-big.png')});
// decode QR with BarcodeDetector? check svg exists
console.log('svg',await p.$$eval('.mcq svg',x=>x.length));
await p.evaluate(()=>document.getElementById('dlg').close());
await p.click('.who .ava');await p.click('#umenu [data-a=logout]');await p.click('[data-a=quick][data-r=staff]');await p.goto(U+'#ban');await p.waitForTimeout(300);
await p.click('[data-a=scan]');await p.waitForTimeout(300);await p.fill('#scT',no.toLowerCase());await p.press('#scT','Enter');await p.waitForTimeout(200);console.log('res',(await p.textContent('#scR')).replace(/\s+/g,' ').slice(0,200));
await p.screenshot({path:(OUT+'scan.png')});
await p.click('[data-a=scanUse]');await p.waitForTimeout(300);console.log('picked',(await p.textContent('#v-ban')).includes('Lê Quang Huy'));
await p.click('[data-a=posClear]').catch(()=>{});await p.waitForTimeout(200);
const code=await p.evaluate(()=>{const c=JSON.parse(localStorage['ban-dia-demo-v15']).cus.find(x=>x.id==='c1');return `HNCS:${c.id}:${c.tok}`});
await p.fill('#posQ',code);await p.waitForTimeout(300);console.log('typed scan',await p.textContent('#toast'));
console.log(errs);await b.close()})();

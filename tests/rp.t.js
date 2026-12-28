const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];const U=(APP+'');const p=await b.newPage({viewport:{width:1400,height:900},acceptDownloads:true});p.on('pageerror',e=>E.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(300);
await p.click('.rvbtn');await p.waitForTimeout(500);console.log('hash',await p.evaluate(()=>location.hash));
const t=await p.evaluate(()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.offsetParent);return (f&&f.contentDocument?f.contentDocument.body.innerText:document.querySelector('.paper')?.innerText||'')});console.log(t.slice(0,1500));
await p.screenshot({path:'rp.png'});
// excel
const dl=p.waitForEvent('download');await p.goto(U+'#chu');await p.waitForTimeout(300);await p.evaluate(()=>{const x=document.createElement('button');x.dataset.a='csvSales';document.body.appendChild(x);x.click()});const d=await dl;await d.saveAs('t.xlsx');console.log('file',d.suggestedFilename());
// dialog
await p.goto(U+'#nhan-vien');await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.waitForTimeout(400);console.log('vis',await p.isVisible('#nvQ'));await p.fill('#nvQ','0912');await p.waitForTimeout(400);await p.click('#v-nhan-vien [data-a=pick] >> nth=0');await p.waitForTimeout(200);
console.log('wgun',await p.locator('.wgun').innerText().catch(()=>'-'));
await p.click('#v-nhan-vien [data-a=open]');await p.waitForTimeout(300);console.log('opts',await p.$$eval('#xG option',o=>o.map(x=>x.textContent+(x.disabled?'[x]':'')+(x.selected?'*':''))));
console.log(await p.$$eval('.wbx',o=>o.map(x=>x.textContent)));await p.screenshot({path:'dlg.png'});
console.log('ERR',E);await b.close()})();

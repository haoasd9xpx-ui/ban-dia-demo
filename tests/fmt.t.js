const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>E.push(e.message));p.on('console',m=>{if(m.type()==='error')E.push(m.text())});
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(300);
await p.goto(U+'#chu');await p.waitForTimeout(400);
await p.click('[data-a=chuGrp][data-id="Văn bản & dữ liệu"]');await p.waitForTimeout(300);
console.log('tab con:',await p.$$eval('#chunav [data-a=chuGo]',x=>x.map(e=>e.textContent)));
console.log('thẻ phiếu:',await p.locator('.fmc:visible').count());
await p.click('[data-a=fmR][data-id=tk]');await p.waitForTimeout(200);console.log('thủ kho:',await p.locator('.fmc:visible').count());
await p.fill('#fmQ','kiểm');await p.waitForTimeout(200);console.log('tìm "kiểm":',await p.locator('.fmc:visible').count());
await p.click('[data-a=fmR][data-id=""]');await p.fill('#fmQ','');await p.waitForTimeout(200);
await p.screenshot({path:(OUT+'fm-cat.png')});
// xem mẫu + in
await p.click('.fmc [data-a=pfOpen][data-f=bm12]');await p.waitForTimeout(600);await p.click('#dlg [data-a=pfPrint]').catch(()=>{});await p.waitForTimeout(300);await p.click('#dlg [data-a=pfPrint]');await p.waitForTimeout(300);
await p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
await p.click('.fmc [data-a=pfOpen][data-f=bm16]');await p.waitForTimeout(600);await p.click('#dlg [data-a=pfDl]');await p.waitForTimeout(400);await p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
const lg=await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).prlog.slice(0,3).map(x=>[x.o.f,x.act,x.n]));console.log('prlog:',JSON.stringify(lg));
await p.click('[data-a=chuGo][data-id="Lịch sử phiếu"]');await p.waitForTimeout(300);
console.log('lịch sử:',(await p.locator('#v-chu .box:visible .lr').count()),'dòng');
console.log((await p.locator('#v-chu .box:visible .lst').innerText()).split('\n').slice(0,6).join(' | '));
await p.selectOption('#prF','bm12');await p.waitForTimeout(300);console.log('lọc bm12:',await p.locator('#v-chu .box:visible .lr').count());
await p.screenshot({path:(OUT+'fm-his.png')});
await p.click('#v-chu .box:visible [data-a=prRe]');await p.waitForTimeout(500);console.log('in lại mở:',await p.evaluate(()=>document.querySelector('#dlgf h3')?.textContent));
await p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
// lịch sử từ danh mục
await p.click('[data-a=chuGo][data-id="Danh mục giấy tờ"]');await p.waitForTimeout(300);await p.click('.fmc [data-a=fmHis][data-id=bm16]');await p.waitForTimeout(300);
console.log('từ danh mục → lịch sử bm16:',await p.locator('#v-chu .box:visible .lr').count(),await p.inputValue('#prF'));
await p.setViewportSize({width:390,height:860});await p.waitForTimeout(300);console.log('mobile cuộn ngang:',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));await p.screenshot({path:(OUT+'fm-ph.png')});
console.log('ERR',E);await b.close()})();

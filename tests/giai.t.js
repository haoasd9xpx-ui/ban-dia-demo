const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U=(APP+'');const E=[];
const p=await (await b.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>E.push(e.message));await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();
await p.click('[data-a=quick][data-r=owner]');await p.goto(U+'#giai');await p.waitForTimeout(400);
console.log('list:',(await p.innerText('#v-giai')).slice(0,300).replace(/\n+/g,' | '));
await p.screenshot({path:(OUT+'giai-list.png'),fullPage:true});
await p.click('[data-a=tOpen]');await p.waitForTimeout(300);await p.screenshot({path:(OUT+'giai-t1.png'),fullPage:true});
// tạo giải mới
await p.click('[data-a=tBack]');await p.click('[data-a=tNew]');await p.waitForTimeout(300);
await p.fill('#tDi','10');await p.dispatchEvent('#tDi','change');await p.waitForTimeout(100);await p.fill('#tRo','3');await p.dispatchEvent('#tRo','change');await p.waitForTimeout(100);
await p.fill('#tFe','200.000');await p.dispatchEvent('#tFe','change');await p.waitForTimeout(100);
await p.click('[data-a=tDivP][data-id=gt]');await p.waitForTimeout(100);
const opts=await p.$$eval('#teC option',o=>o.map(x=>x.value).filter(Boolean));
for(let i=0;i<3;i++){await p.selectOption('#teC',opts[i]);await p.selectOption('#teD',i<2?'Nam':'Nữ');await p.click('[data-f=tEnt] button.pri');await p.waitForTimeout(150)}
await p.fill('#teN','Khách ngoài A');await p.selectOption('#teD','Nam');await p.click('[data-f=tEnt] button.pri');await p.waitForTimeout(150);
// nhập điểm loạt 1 bằng Enter
const first=p.locator('input.tsc[data-k="0"]').first();await first.click();
for(const v of ['8','9','7','9']){await p.keyboard.type(v);await p.keyboard.press('Enter');await p.waitForTimeout(150)}
await p.locator('input.tsc[data-k="1"]').first().fill('9');await p.keyboard.press('Tab');await p.waitForTimeout(150);
await p.locator('input.tsc[data-k="1"]').nth(1).fill('15');await p.keyboard.press('Tab');await p.waitForTimeout(200);console.log('toast sai:',await p.textContent('#toast'));
const sc=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const t=o.tours.find(x=>x.id===o.me.tSel);return t.ents.map(e=>[e.name||e.cus,e.div,JSON.stringify(e.sc)])});console.log(sc);
console.log('BXH:',(await p.innerText('.tdiv')).slice(0,200).replace(/\n+/g,' | '));
// lệ phí
await p.click('[data-a=tPay]');await p.click('#dOk');await p.waitForTimeout(200);
const cash=await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).cash.filter(c=>c.cat==='Lệ phí giải đấu').map(c=>c.amt+' '+c.note));console.log('quỹ:',cash);
await p.screenshot({path:(OUT+'giai-new.png'),fullPage:true});
await p.click('[data-a=tPr][data-f=gd2]');await p.waitForTimeout(300);console.log('GĐ-02:',(await p.innerText('.paper')).slice(150,450).replace(/\s+/g,' '));await p.screenshot({path:(OUT+'gd2.png')});await p.keyboard.press('Escape');
await p.click('[data-a=tEnd]');await p.click('#dOk');await p.waitForTimeout(200);console.log('khóa:',await p.locator('input.tsc').count());
// khách xem
await p.click('.who .ava');await p.click('#umenu [data-a=logout]');await p.click('[data-a=quick][data-r=customer]');await p.waitForTimeout(300);
console.log('khách:',(await p.innerText('#v-khach')).match(/Giải đấu của bạn[\s\S]{0,160}/)?.[0].replace(/\n+/g,' | '));
// nhân viên
await p.click('.who .ava');await p.click('#umenu [data-a=logout]');await p.click('[data-a=quick][data-r=staff]');await p.goto(U+'#giai');await p.waitForTimeout(300);console.log('NV vào giải:',await p.evaluate(()=>!document.getElementById('v-giai').hidden));
console.log('ERR',E);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U=(APP+'');const E=[];
const p=await (await b.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>E.push(e.message));await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();
await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(300);
console.log('alerts:',await p.$$eval('.alerts .al span',x=>x.map(e=>e.textContent)));
// nhân viên kết thúc lượt thiếu vỏ
await p.click('.who .ava');await p.click('#umenu [data-a=logout]');await p.click('[data-a=quick][data-r=staff]');await p.waitForTimeout(300);
await p.goto(U+'#nhan-vien');await p.waitForTimeout(400);
const cl=p.locator('[data-a=close]').first();console.log('có lượt đang bắn',await cl.count());await cl.click();await p.waitForTimeout(200);
await p.fill('#xV','15');await p.dispatchEvent('#xV','input');await p.waitForTimeout(100);
console.log('cảnh báo hiện:',await p.isVisible('#xLyW'),await p.textContent('#xLyW .vtn'));
await p.fill('#xLy','Vỏ văng ra ngoài lưới');await p.click('#dOk');await p.waitForTimeout(800);
console.log('mẫu in tự mở:',await p.textContent('.pfdlg h3'));const t=await p.innerText('.paper');console.log(t.includes('BIÊN BẢN THIẾU VỎ ĐẠN'),t.includes('Vỏ văng ra ngoài lưới'),t.match(/SỐ VỎ ĐẠN THIẾU[^\n]*\n?[^\n]*/)[0].replace(/\s+/g,' '));
await p.screenshot({path:(OUT+'bm13.png')});await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.goto(U+'#tq');await p.waitForTimeout(300);console.log('NV thấy nhắc:',await p.$$eval('.alerts .al span',x=>x.map(e=>e.textContent)));
await p.click('.alerts [data-a=goto]');await p.waitForTimeout(400);console.log('bấm in:',await p.textContent('.pfdlg h3'));await p.keyboard.press('Escape');
// quản lý nhận
await p.click('.who .ava');await p.click('#umenu [data-a=logout]');await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(300);
console.log('QL alerts:',await p.$$eval('.alerts .al span',x=>x.map(e=>e.textContent)));
await p.click('.alerts [data-id="chu:Biên bản thiếu vỏ"]');await p.waitForTimeout(500);
console.log('box:',(await p.innerText('#v-chu')).includes('Chưa nộp'));await p.locator('#v-chu [data-a=vtNop]').first().scrollIntoViewIfNeeded();await p.screenshot({path:(OUT+'vtbox.png')});
const n0=await p.locator('#v-chu [data-a=vtNop]').count();await p.locator('#v-chu [data-a=vtNop]').first().click();await p.check('#vtK',{force:true});await p.click('#dOk');await p.waitForTimeout(300);
console.log('chưa nộp còn',n0,'→',await p.locator('#v-chu [data-a=vtNop]').count());
await p.goto(U+'#chu');await p.click('[data-a=chuGo][data-id="Biên bản thiếu vỏ"]').catch(()=>{});await p.click('[data-a=pfOpen][data-f=bm14]');await p.waitForTimeout(300);console.log('BM14:',(await p.innerText('.paper')).slice(0,200).replace(/\s+/g,' '));
console.log('ERR',E);await b.close()})();

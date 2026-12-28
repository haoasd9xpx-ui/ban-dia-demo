const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));
const LS=()=>p.evaluate(()=>JSON.parse(localStorage['ban-dia-demo-v15']));const close=()=>p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
const chu=async id=>{await p.goto(U+'#chu');await p.evaluate(t=>{const x=document.createElement("button");x.dataset.a="chuGo";x.dataset.id=t;document.body.appendChild(x);x.click();x.remove()},id);await p.waitForTimeout(200)};
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();
// staff: sell rental + item, end shift with cash
await p.click('[data-a=quick][data-r=staff]');await p.goto(U+'#ban');await p.fill('#posQ','0987');await p.waitForTimeout(250);await p.click('#v-ban [data-a=pick]');
await p.fill('#le_dan','5');await p.click('[data-a=posLe][data-id=dan]');await p.click('[data-a=posPayNow]');await p.waitForTimeout(500);await close();
await p.goto(U+'#nhan-vien');await p.waitForTimeout(200);console.log('rent box',await p.$$eval('#v-nhan-vien [data-a=rentBack]',x=>x.length));
await p.click('#v-nhan-vien [data-a=rentBack]');await p.waitForTimeout(100);console.log('rent after',await p.$$eval('#v-nhan-vien [data-a=rentBack]',x=>x.length));
await p.click('[data-a=endShift]');await p.waitForTimeout(200);await p.fill('#esC','100000');await p.click('#dOk');await p.waitForTimeout(600);
console.log('ca print',(await p.textContent('#dlg .sheet')).replace(/\s+/g,' ').match(/Chênh lệch.{0,30}/)?.[0]);await close();
let D=await LS();console.log('shift',JSON.stringify(D.shifts.slice(-1).map(x=>({cash:x.t.cash,got:x.got,diff:x.diff}))));
// owner
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(300);
console.log('alerts',(await p.$$eval('.alerts .al',x=>x.map(e=>e.textContent.trim().slice(0,70)))));
await chu('Hủy phiếu thu');const vb=await p.$$('#v-chu [data-a=voidBill]:not([disabled])');console.log('void buttons',vb.length,'disabled',await p.$$eval('#v-chu [data-a=voidBill][disabled]',x=>x.length));
const n0=(await LS()).buys.length,bal0=await p.evaluate(()=>0);await vb[0].click();await p.waitForTimeout(200);await p.click('#dOk');await p.waitForTimeout(200);console.log('need reason still open',await p.$eval('#dlg',d=>d.open));
await p.fill('#vW','Bán nhầm');await p.click('#dOk');await p.waitForTimeout(300);D=await LS();console.log('buys',n0,'->',D.buys.length,'voids',D.voids.length);
await chu('Lãi lỗ');await p.fill('[data-e=cost][data-k=dan] >> nth=0','12000');await p.press('[data-e=cost][data-k=dan] >> nth=0','Tab');await p.waitForTimeout(200);
await p.fill('#exA','5000000');await p.click('form[data-f=exp] .pri');await p.waitForTimeout(200);console.log('pl',(await p.textContent('#v-chu .qsum')).replace(/\s+/g,' ').slice(0,400));
await chu('Báo giá cho đoàn');await p.fill('#qO','Công ty ABC');await p.press('#qO','Tab');await p.fill('#qN','20');await p.press('#qN','Tab');await p.waitForTimeout(200);await p.click('[data-a=qtPrint]');await p.waitForTimeout(600);
console.log('bg',(await p.textContent('#dlg .sheet')).replace(/\s+/g,' ').match(/Tổng cộng.{0,30}/)?.[0]);await p.locator('#dlg .sheet').screenshot({path:(OUT+'bg.png')});await close();
await p.goto(U+'#kho');await p.click('[data-a=khoTab][data-id=dan]');await p.click('#v-kho [data-a=kSub][data-id=vo],#nav [data-a=kSub][data-id=vo]:visible >> nth=0').catch(async()=>{await p.evaluate(()=>{const x=document.createElement('button');x.dataset.a='kSub';x.dataset.id='vo';document.body.appendChild(x);x.click();x.remove()})});await p.waitForTimeout(200);
await p.fill('#shQ','30');await p.fill('#shW','Cơ sở thu mua phế liệu X');await p.fill('#shM','150000');await p.click('form[data-f=shell] .pri');await p.waitForTimeout(600);console.log('bm11',(await p.textContent('#dlg .sheet')).includes('XỬ LÝ VỎ'));await close();
await p.click('[data-a=khoTab][data-id=sung]');await p.waitForTimeout(200);console.log('gun shots',await p.$$eval('.shotc b',x=>x.map(e=>e.textContent)));
await p.click('[data-a=gunSvc] >> nth=0');await p.fill('#gsN','Vệ sinh nòng');await p.click('#dOk');await p.waitForTimeout(200);
await chu('Đặt lịch');const tm=await p.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return d.toISOString().slice(0,10)});await p.fill('#offD',tm);await p.fill('#offW','Bảo trì');await p.click('[data-a=offAdd]');await p.waitForTimeout(200);
D=await LS();console.log('off',JSON.stringify(D.cfg.off),'cancelled',D.books.filter(x=>x.offWhy).length);
await chu('Nhật ký thao tác');console.log('audit',(await LS()).audit.slice(0,12).map(x=>x.act+' | '+x.d).join('\n  '));
// customer c1 rates
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.click('[data-a=quick][data-r=customer]');await p.waitForTimeout(800);
console.log('rate box',!!await p.$('.ratebox'),'off note',(await p.textContent('#v-khach')).includes('đã bị hủy'));
if(await p.$('.ratebox')){await p.click('[data-a=rv][data-id="2"]');await p.fill('#rvC','Chờ lâu');await p.click('.ratebox .pri');await p.waitForTimeout(200)}
await p.goto(U+'#lich');await p.waitForTimeout(200);console.log('off day btn',await p.$$eval('.days button.off',x=>x.length));
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.click('[data-a=quick][data-r=owner]');await chu('Đánh giá của khách');console.log('rates',(await p.textContent('#v-chu .kpi')).replace(/\s+/g,' '));
console.log(errs);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U=(APP+'');const E=[];
const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>E.push(e.message));await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();
const LS=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')));const ok=()=>p.click('#dOk');const W=t=>p.waitForTimeout(t||200);
const out=async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]');await W()};
// NV
await p.click('[data-a=quick][data-r=staff]');await W();
console.log('NV tq alert:',(await p.innerText('main section:not([hidden])')).match(/Chưa kiểm tra an toàn[^\n]*/)?.[0],'| attbar:',await p.locator('.attbar').count());
await p.click('[data-a=attIn]');await W();console.log('vào ca:',await p.textContent('#toast'));
await p.goto(U+'#antoan');await W();const n=await p.locator('[data-sf]').count();for(let i=0;i<n-1;i++)await p.check(`[data-sf="${i}"]`);await p.fill('#sfN','Thiếu bình chữa cháy');await p.click('[data-f=sfDo] button.pri');await W();console.log('kiểm tra:',await p.textContent('#toast'));
await p.click('[data-a=incNew]');await p.selectOption('#icT',{index:2});await p.fill('#icS','3');await p.selectOption('#icC',{index:2});await p.fill('#icX','Khách quay súng về phía người khác');await p.fill('#icA','Nhắc nhở, thu súng');await p.check('#icB');await ok();await W(500);
console.log('BM-15:',(await p.innerText('.paper')).replace(/\s+/g,' ').slice(0,400));await p.keyboard.press('Escape');await W();
let D=await LS();const banned=D.cus.find(c=>c.ban);console.log('cấm:',banned&&banned.name,banned&&banned.ban.why);
// mở lượt khách bị cấm
await p.goto(U+'#nhan-vien');await W();
await p.evaluate(id=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.me.pick=id;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))},banned.id);await p.reload();await W(300);await p.goto(U+'#nhan-vien');await W();
const openB=p.locator('[data-a=open]').first();console.log('nút mở lượt:',await openB.count());if(await openB.count()){await openB.click();await W();console.log('chặn:',(await p.innerText('#dlg')).slice(0,80).replace(/\n/g,' '));await p.keyboard.press('Escape')}
// khách mới chưa hướng dẫn
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const c=o.cus.find(c=>!c.ban&&c.id!=='walkin'&&!o.ses.some(s=>s.cus===c.id&&!s.end));delete c.sf;o.me.pick=c.id;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});await p.reload();await W(300);
if(await p.locator('[data-a=open]').count()){await p.locator('[data-a=open]').first().click();await W();console.log('HD:',(await p.innerText('#dlg')).slice(0,60).replace(/\n/g,' '));await p.check('#sfK');await ok();await W(500);console.log('sau HD mở dlg:',(await p.innerText('#dlg')).slice(0,40).replace(/\n/g,' '),await p.evaluate(()=>document.getElementById('dlg').open));await p.keyboard.press('Escape')}
await p.click('[data-a=attOut]').catch(()=>{});
await out();
// QL
await p.click('[data-a=quick][data-r=owner]');await W();
const tq=await p.innerText('main section:not([hidden])');console.log('QL alerts:',['không đạt','sinh nhật','sự cố'].map(k=>tq.includes(k)));
await p.goto(U+'#antoan');await W();console.log('AT page:',(await p.innerText('#v-antoan')).slice(0,300).replace(/\n+/g,' | '));
// báo nghỉ
await p.click('[data-a=wxOff]');const tm=await p.evaluate(()=>{const d=new Date(Date.now()+864e5);return d.toISOString().slice(0,10)});
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return o.books.filter(b=>b.status==='booked').map(b=>b.date)}).then(x=>console.log('ngày có lịch:',[...new Set(x)].slice(0,4)));
const bd=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const b=o.books.find(b=>b.status==='booked');return b&&b.date});await p.fill('#wxD',bd||tm);await ok();await W();console.log('nghỉ:',await p.textContent('#toast'));
console.log('wx list:',(await p.innerText('#v-antoan')).match(/Nghỉ [^\n]*/)?.[0]);
// chấm công
await p.goto(U+'#chu');await W();await p.evaluate(t=>{const x=document.createElement("button");x.dataset.a="chuGo";x.dataset.id=t;document.body.appendChild(x);x.click();x.remove()},"Chấm công & lương");await W();console.log('công:',(await p.innerText('#v-chu')).match(/Chấm công[\s\S]{0,300}/)?.[0].replace(/\n+/g,' | '));
await p.fill('[data-a=attW][data-k=wage] >> nth=0','30.000');await p.dispatchEvent('[data-a=attW][data-k=wage] >> nth=0','change');await W();
console.log('lương:',(await p.innerText('#v-chu')).match(/Tuấn[^\n]*\n?[^\n]*/)?.[0]);await p.click('[data-a=chuGo] >> nth=0');await W();console.log('tỷ lệ thiếu col:',(await p.innerText('#v-chu')).includes('Tỷ lệ thiếu'));
// khách: sinh nhật, giới thiệu
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const d=new Date();const c=o.cus.find(c=>c.id==='c2');c.dob='1990-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});await p.reload();
await p.goto(U+'#kh');await W();await p.click('[data-a=kf][data-id=bd]');await W();console.log('lọc SN:',(await p.innerText('.khl')).slice(0,100).replace(/\n/g,' '));
await p.click('[data-a=kSel][data-id=c2]');await W();console.log('khsafe:',(await p.innerText('.khsafe')).replace(/\n+/g,' | '));
const b0=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return o.buys.filter(b=>b.cus==='c2').length});
await p.click('[data-a=bdGift]');await ok();await W();D=await LS();console.log('quà SN:',JSON.stringify(D.buys.filter(b=>b.cus==='c2').slice(-1)[0]).slice(0,140));
await p.click('[data-a=refSet]');const ph=D.cus.find(c=>c.id==='c1').phone;await p.fill('#rfP',ph);await ok();await W();console.log('ref:',await p.textContent('#toast'));
console.log('refPay btn:',await p.locator('[data-a=refPay]').count());if(await p.locator('[data-a=refPay]').count()){await p.click('[data-a=refPay]');await ok();await W();D=await LS();console.log('thưởng:',D.buys.filter(b=>b.bonus).map(b=>b.cus+':'+b.bonus+' '+b.nd))}

console.log('ví ledger:',(await p.innerText('.khp')).match(/Quà sinh nhật[^\n]*/)?.[0]);
// báo cáo ngày không tính quà
console.log('ERR',E);await b.close()})();

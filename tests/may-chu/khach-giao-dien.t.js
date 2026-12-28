require('fs').mkdirSync(__dirname+'/out',{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];const U='http://localhost:8788';
const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(8000);p.on('pageerror',e=>E.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))E.push(m.text())});
await p.goto(U+'/khach');await p.waitForTimeout(500);await p.screenshot({path:(__dirname+'/out/k-reg.png')});
const ph='09'+String(Date.now()).slice(-8);
await p.click('#rgA');await p.fill('#rN','Trần Văn Khách');await p.fill('#rP',ph);await p.fill('#rD','1992-03-04');await p.fill('#rW','abc123');await p.fill('#rW2','abc123');await p.click('#b');await p.waitForTimeout(3000);
console.log('sau đăng ký:',new URL(p.url()).pathname,'| role',await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('ban-dia-demo-v15')).me.role}catch(e){return'?'}}));
console.log('màn hình:',(await p.innerText('main')).replace(/\s+/g,' ').slice(0,200));
await p.screenshot({path:(__dirname+'/out/k-home.png')});
await p.fill('#pA','Cầu Giấy, Hà Nội');await p.check('#pOk',{force:true});await p.click('form[data-f=myprof] button.pri, form[data-f=myprof] button[type=submit]').catch(async()=>{await p.evaluate(()=>document.querySelector('form[data-f=myprof]').requestSubmit())});await p.waitForTimeout(2500);
console.log('hồ sơ:',(await p.innerText('main')).replace(/\s+/g,' ').slice(0,120));
// mua gói
await p.evaluate(()=>location.hash='mua');await p.waitForTimeout(800);
console.log('mua:',(await p.innerText('main')).replace(/\s+/g,' ').slice(0,160));
const pick=await p.$('[data-a=pickPk]');if(pick){await pick.click();await p.waitForTimeout(300)}
const co=await p.$('[data-a=checkout]');if(co){await co.click();await p.waitForTimeout(400);const pd=await p.$('[data-a=paid]');if(pd){await pd.click();await p.waitForTimeout(2500)}}
console.log('sau báo CK:',(await p.innerText('main')).replace(/\s+/g,' ').slice(0,160));
// đặt lịch
await p.evaluate(()=>location.hash='lich');await p.waitForTimeout(800);
const t=await p.$('[data-a=bkTime]:not([disabled])');if(t){await t.click();await p.waitForTimeout(300);const sv=await p.$('[data-a=bkSave]');if(sv){await sv.click();await p.waitForTimeout(2500)}}
console.log('lịch:',(await p.innerText('main')).replace(/\s+/g,' ').slice(0,200));
await p.reload();await p.waitForTimeout(2500);console.log('F5 role',await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).me.role),new URL(p.url()).pathname);
// quản lý thấy
const q=await b.newPage();await q.goto(U+'/quanly');await q.fill('#ph','0988123456');await q.fill('#pw','matkhau123');await q.click('#b');await q.waitForTimeout(3000);
console.log('QL thấy pend:',await q.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return [(o.pend||[]).length,o.books.filter(x=>x.status==='booked').length,o.cus.length]}));
console.log('ERR',E);await b.close()})();

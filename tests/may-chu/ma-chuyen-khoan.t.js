require('fs').mkdirSync(__dirname+'/out',{recursive:true});
const {chromium}=require('playwright');const U='http://localhost:8788';(async()=>{const b=await chromium.launch();const E=[];
const mk=async(path,ph,pw,w=1280)=>{const p=await (await b.newContext({viewport:{width:w,height:900}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>E.push(e.message));await p.goto(U+path);await p.fill('#ph',ph);await p.fill('#pw',pw);await p.click('#b');await p.waitForTimeout(3000);return p};
const go=(p,a,id)=>p.evaluate(([a,id])=>{const x=document.createElement('button');x.type='button';x.dataset.a=a;x.dataset.id=id;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},[a,id]);
const q=await mk('/quanly','0988123456','matkhau123');await go(q,'goto','chu');await go(q,'chuGo','Chuyển khoản & đối soát');await q.waitForTimeout(400);
await q.selectOption('#bkBin','970422');await q.fill('#bkAcc','9999888877');await q.fill('#bkName','HN CLAY');await q.click('form[data-f=bankCfg] .pri');await q.waitForTimeout(2500);
// nhân viên thử đổi tài khoản nhận tiền
const n=await mk('/nhanvien','0911000111','nv123456');
console.log('NV đổi STK:',await n.evaluate(async()=>{const s=await(await fetch('api/state')).json();s.data.cfg.bank={bin:'970436',acc:'000111',name:'KE GIAN'};await fetch('api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({base:s.rev,data:s.data})});return JSON.stringify((await(await fetch('api/state')).json()).data.cfg.bank)}));
// khách báo đã chuyển khoản (đăng ký mới + hồ sơ)
const k=await (await b.newContext({viewport:{width:390,height:844}})).newPage();k.setDefaultTimeout(8000);k.on('pageerror',e=>E.push(e.message));await k.goto(U+'/khach');await k.click('#rgA');
await k.fill('#rN','Khách CK');await k.fill('#rP','09'+String(Date.now()).slice(-8));await k.fill('#rD','1990-02-02');await k.fill('#rW','abc123');await k.fill('#rW2','abc123');await k.click('#b');await k.waitForTimeout(3000);
await k.fill('#pA','Hà Nội');await k.check('#pOk',{force:true});await k.evaluate(()=>document.querySelector('form[data-f=myprof]').requestSubmit());await k.waitForTimeout(2500);
await go(k,'goto','mua');await k.waitForTimeout(400);await k.locator('[data-a=pickPk]').first().click();await k.locator('[data-a=checkout]').click();await k.waitForTimeout(400);
const ref=(await k.innerText('.qr')).match(/HNC[A-Z0-9]{6}/)[0];console.log('khách thấy:',(await k.innerText('.qr .vqr small')).replace(/\s+/g,' '),'| mã',ref);
await k.click('[data-a=paid]');await k.waitForTimeout(3000);
// quầy: dán sao kê → xác nhận
await n.reload();await n.waitForTimeout(3000);await go(n,'goto','ban');await n.waitForTimeout(500);
await n.fill('#ckQ1',`+300,000VND tu NGUYEN VAN A ND: ${ref} FT2612`);await n.waitForTimeout(300);console.log('quầy tra:',(await n.innerText('#ckQ1R')).replace(/\s+/g,' ').slice(0,200));
await n.locator('#ckQ1R [data-a=pdOk]').click();await n.waitForTimeout(400);await n.click('#dOk');await n.waitForTimeout(3000);
await n.fill('#ckQ1',ref);await n.waitForTimeout(300).catch(()=>{});
const after=await n.evaluate(async r=>{const s=await(await fetch('api/state')).json();return JSON.stringify(s.data.buys.filter(b=>b.ref===r).map(b=>[b.n,b.total,b.pay]))+' pendDone '+(s.data.pendDone||[]).filter(x=>x.ref===r).map(x=>x.st)},ref);console.log('sau xác nhận trên máy chủ:',after);
console.log('ERR',E);await b.close()})();

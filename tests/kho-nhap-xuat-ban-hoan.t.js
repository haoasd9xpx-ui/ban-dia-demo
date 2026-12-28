const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U=(APP+'');const E=[];
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>E.push(e.message));p.on('console',m=>{if(m.type()==='error')E.push(m.text())});
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(400);
const go=id=>p.evaluate(i=>{const x=document.createElement('button');x.type='button';x.dataset.a='goto';x.dataset.id=i;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},id);
const st=()=>p.evaluate(()=>{const D=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const s=t=>D.moves.filter(m=>m.type===t).reduce((a,m)=>(a[m.kind]=(a[m.kind]||0)+m.qty,a),{});return{inn:s('in'),iss:s('issue'),ret:s('return'),buys:D.buys.length,imv:D.imoves.length,me:D.me.role,pr:(D.prlog||[]).map(x=>x.f||x.k).slice(-3)}});
const shut=async()=>{await p.waitForTimeout(400);for(let i=0;i<3;i++){if(await p.locator('dialog[open]').count()){await p.keyboard.press('Escape');await p.waitForTimeout(200)}}};
const ov=async()=>(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],.pf,.prv,#pf')].filter(e=>e.offsetParent!==null||e.open).map(e=>(e.id||e.className)+':'+e.innerText.slice(0,60).replace(/\s+/g,' '))));
console.log('đầu',JSON.stringify(await st()));
// 1. Nhập đạn
await go('kho:dan:nhap');await p.waitForTimeout(400);
console.log('hash',await p.evaluate(()=>location.hash),'| kSub nút',await p.locator('[data-a=kSub]').count());const ok=await p.locator('[data-a=kSub][data-id=nhap]').count();if(ok)await p.click('[data-a=kSub][data-id=nhap]');console.log('tab nhập',ok);await p.waitForTimeout(300);
await p.fill('#rQ','200');await p.fill('#rNote','HĐ test 01');await p.click('form[data-f=rec] .pri');await p.waitForTimeout(600);
console.log('toast',await p.textContent('#toast'),'| hộp mở:',JSON.stringify(await ov()));await shut();
console.log('sau nhập',JSON.stringify(await st()));
// 2. Xuất kho
await go('xh:xuat');await p.waitForTimeout(500);
const q=await p.$$('form[data-f=issue2] .i2q');console.log('ô xuất',q.length);await q[0].fill('40');await q[q.length-1].fill('30');
await p.click('form[data-f=issue2] .pri');await p.waitForTimeout(800);console.log('toast',await p.textContent('#toast'),'| hộp mở:',JSON.stringify(await ov()));await shut();
console.log('sau xuất',JSON.stringify(await st()));
// xuất quá kho
await go('xh:xuat');await p.waitForTimeout(400);const q2=await p.$$('form[data-f=issue2] .i2q');await q2[0].fill('999999');await p.click('form[data-f=issue2] .pri');await p.waitForTimeout(400);console.log('xuất quá kho:',await p.textContent('#toast'));await q2[0].fill('');
// 3. Bán hàng
await p.evaluate(()=>location.hash='ban');await p.waitForTimeout(500);
console.log('POS nút:',await p.evaluate(()=>[...new Set([...document.querySelectorAll('main [data-a]')].map(e=>e.dataset.a))].join(',')));

const items0=await p.evaluate(()=>{const D=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return D.imoves.length});
console.log('ô nhập POS:',await p.evaluate(()=>[...document.querySelectorAll('main input')].map(e=>e.id+'/'+e.placeholder).join(' | ')));await p.fill('#posQ','0987111222');await p.waitForTimeout(500);await p.locator('[data-a=pick]:not([data-id=walkin])').first().click();await p.waitForTimeout(300);
const cid=await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).me.pick||'');
console.log('khách chọn',cid,'| ví trước',await p.evaluate(c=>{const D=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return D.buys.filter(b=>b.cus===c).reduce((a,b)=>a+(b.n||0),0)},cid));
await p.locator('[data-a=posAdd]').first().click();await p.waitForTimeout(200);
const cats=await p.locator('[data-a=posCat]').count();for(let i=0;i<cats&&!(await p.locator('[data-a=posItem]').count());i++){await p.locator('[data-a=posCat]').nth(i).click();await p.waitForTimeout(200)}
const it=p.locator('[data-a=posItem]');console.log('món hàng',await it.count());if(await it.count())await it.first().click();await p.waitForTimeout(200);
console.log('giỏ:',(await p.innerText('main')).match(/Tổng[^\n]*\n?[^\n]*/)?.[0]?.replace(/\s+/g,' '));
console.log('nút thu tiền:',await p.innerText('[data-a=posPayNow]'));await p.click('[data-a=posPayNow]');await p.waitForTimeout(700);console.log('toast',await p.textContent('#toast'),'| hộp mở:',JSON.stringify(await ov()));await shut();
console.log('sau bán',JSON.stringify(await st()),'ví sau',await p.evaluate(c=>{const D=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return D.buys.filter(b=>b.cus===c).reduce((a,b)=>a+(b.n||0),0)},cid));
// 4. Hoàn kho
await go('xh:het');await p.waitForTimeout(500);
const open=await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).ses.filter(x=>!x.end).length);console.log('lượt đang bắn',open);
const st0=await p.evaluate(()=>{const D=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const it=D.items.find(i=>i.track);return [it.name,D.buys.filter(b=>b.kind==='item'&&b.item===it.id).reduce((a,b)=>a+(b.qty||0),0)]});console.log('đồ bán (món có theo dõi kho, tổng đã bán):',JSON.stringify(st0));
if(open){await go('nhan-vien');await p.waitForTimeout(500);const cb=p.locator('main [data-a=close]');console.log('nút kết thúc lượt',await cb.count());if(await cb.count()){await cb.first().click();await p.waitForTimeout(400);if(await p.locator('#dlg[open] #dOk').count()){console.log('hộp:',(await p.innerText('#dlg')).replace(/\s+/g,' ').slice(0,120));console.log('ô trong hộp:',await p.evaluate(()=>[...document.querySelectorAll('#dlg input,#dlg select')].map(e=>e.id+'='+e.value+(e.required?'*':'')).join(' ')));await p.fill('#xV','20');await p.click('#dOk');await p.waitForTimeout(400);console.log('toast:',await p.textContent('#toast'),'| hộp còn mở:',await p.locator('#dlg[open]').count())}await p.waitForTimeout(600);await shut()}
console.log('còn lượt đang bắn',await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).ses.filter(x=>!x.end).length));await go('xh:het');await p.waitForTimeout(500)}
const c2=await p.$$('form[data-f=count2] .c2q');console.log('ô đếm',c2.length,await Promise.all(c2.map(x=>x.inputValue())));
if(c2.length){await c2[0].fill(String(Math.max(0,+(await c2[0].inputValue())-2)));const w=await p.$('#c2W');if(w)await w.fill('Thử: hụt 2 viên');
await p.click('form[data-f=count2] .pri');await p.waitForTimeout(800);console.log('toast',await p.textContent('#toast'),'| hộp mở:',JSON.stringify(await ov()));await shut();}
console.log('sau hoàn',JSON.stringify(await st()));
console.log('kho tổng tính lại',await p.evaluate(()=>{const D=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));const s=(t,k)=>D.moves.filter(m=>m.type===t&&m.kind===k).reduce((a,m)=>a+m.qty,0);return ['dan','dia'].map(k=>k+' '+(s('in',k)-s('issue',k)+s('return',k)))}));
await go('kho:dan:tq');await p.waitForTimeout(400);console.log('trang kho:',(await p.innerText('main .kpi')).replace(/\s+/g,' '));
await b.close();console.log('ERR',E)})();

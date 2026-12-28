require('fs').mkdirSync(__dirname+'/out',{recursive:true});
const {chromium}=require('playwright');const U='http://localhost:8788';(async()=>{const b=await chromium.launch();const E=[];
const p=await (await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>E.push(e.message));p.on('dialog',d=>d.accept());
const go=(a,id)=>p.evaluate(([a,id])=>{const x=document.createElement('button');x.type='button';x.dataset.a=a;x.dataset.id=id;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},[a,id]);
await p.goto(U+'/quanly');await p.fill('#ph','0988123456');await p.fill('#pw','matkhau123');await p.click('#b');await p.waitForTimeout(3000);
await go('goto','chu');await p.waitForTimeout(400);await go('chuGo','Hóa đơn điện tử');await p.waitForTimeout(600);
console.log('tab:',(await p.innerText('.einv')).replace(/\s+/g,' ').slice(0,160));
await p.check('#evOn');await p.fill('#evMstS','0101234567');await p.fill('#evTpl','1/001');await p.fill('#evSer','c26taa');await p.selectOption('#evVat','8');await p.selectOption('#evMode','ph');
await p.click('form[data-f=einvCfg] .pri');await p.waitForTimeout(500);console.log('lưu cài đặt:',await p.textContent('#toast'));
await p.waitForTimeout(2500);
// trỏ API sang máy giả lập Viettel (chỉ để thử)
console.log('đổi url thử:',await p.evaluate(async()=>{const s=await (await fetch('api/state')).json();s.data.einv.url='http://localhost:8799';const r=await fetch('api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({base:s.rev,data:s.data})});return r.status}));
await p.reload();await p.waitForTimeout(3000);await go('goto','chu');await p.waitForTimeout(300);await go('chuGo','Hóa đơn điện tử');await p.waitForTimeout(1500);
console.log('trạng thái TK:',await p.innerText('#evSt'));
await p.fill('#evU','api_hn');await p.fill('#evP','sai');await p.click('form[data-f=einvSec] .pri');await p.waitForTimeout(800);await p.click('[data-a=evTest]');await p.waitForTimeout(1500);console.log('test sai mk:',await p.textContent('#toast'));
await p.fill('#evU','api_hn');await p.fill('#evP','Ok123456');await p.click('form[data-f=einvSec] .pri');await p.waitForTimeout(1200);console.log('lưu TK:',await p.textContent('#toast'),'|',await p.innerText('#evSt'));
await p.click('[data-a=evTest]');await p.waitForTimeout(1500);console.log('test đúng:',await p.textContent('#toast'));
// bán hàng
await go('goto','ban');await p.waitForTimeout(400);console.log('hồ sơ thử:',await p.evaluate(async()=>{const s=await(await fetch('api/state')).json();const c=s.data.cus.find(c=>c.id==='cT0');Object.assign(c,{dob:'1990-01-01',addr:'Cầu Giấy, Hà Nội',consent:true,mt:'le',sf:{ts:Date.now(),by:'test'}});delete c.unverified;const r=await fetch('api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({base:s.rev,data:s.data})});return r.status}));
await p.reload();await p.waitForTimeout(3000);await go('goto','ban');await p.waitForTimeout(400);
await p.fill('#posQ','0977000000');await p.waitForTimeout(400);await p.locator('[data-a=pick]:not([data-id=walkin])').first().click();await p.waitForTimeout(300);
await p.locator('[data-a=posAdd]').first().click();await p.locator('[data-a=posAdd]').first().click();await p.waitForTimeout(200);console.log('nút thu:',await p.innerText('[data-a=posPayNow]'));await p.click('[data-a=posPayNow]');await p.waitForTimeout(800);
for(let i=0;i<3&&await p.locator('dialog[open]').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(150)}
await p.waitForTimeout(2500);// chờ đồng bộ lên máy chủ
const eb=p.locator('main [data-a=evGo]');console.log('nút xuất sau bán:',await eb.count());await eb.first().click();await p.waitForTimeout(400);
await p.check('input[name=evT][value=co]');await p.fill('#evMst','0109999999');await p.fill('#evCn','Công ty TNHH Thử Nghiệm');await p.fill('#evAd','1 Láng Hạ, Hà Nội');await p.fill('#evEm','ketoan@example.com');
console.log('hộp:',(await p.innerText('#dlg')).replace(/\s+/g,' ').slice(0,420));
await p.click('#dOk');await p.waitForTimeout(3000);console.log('kết quả:',await p.textContent('#toast'),'| sau bán:',(await p.innerText('main .box.ok')).replace(/\s+/g,' ').slice(0,160));
const L=JSON.parse(require('fs').readFileSync(__dirname+'/out/vtmock.log','utf8')),inv=L.filter(x=>/createInvoice\/|createOrUpdateInvoiceDraft/.test(x.u)).pop();
console.log('Viettel nhận:',inv.u,JSON.stringify(inv.j.generalInvoiceInfo),JSON.stringify(inv.j.buyerInfo),JSON.stringify(inv.j.itemInfo),JSON.stringify(inv.j.summarizeInfo));
// tải PDF + chặn hủy + chặn gửi lại
await go('goto','chu');await p.waitForTimeout(300);await go('chuGo','Hóa đơn điện tử');await go('evF','xong');await p.waitForTimeout(600);
console.log('danh sách đã xuất:',(await p.innerText('.einv .xrl')).replace(/\s+/g,' ').slice(0,200));
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.locator('.einv [data-a=evPdf]').first().click()]);console.log('tải PDF:',dl?dl.suggestedFilename():'không', dl?require('fs').readFileSync(await dl.path(),'utf8').slice(0,8):'');
await go('chuGo','Hủy phiếu thu');await p.waitForTimeout(400);console.log('hủy phiếu:',(await p.innerText('#v-chu')).match(/Không hủy được: Đã xuất hóa đơn[^\n]*/)?.[0]);
const k=await p.evaluate(async()=>{const s=await(await fetch('api/state')).json();const b=s.data.buys.find(x=>x.einv&&!x.einv.draft);return b.ts+'|'+b.cus});
console.log('gửi lại:',await p.evaluate(async k=>{const r=await fetch('api/einv/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:k,payload:{generalInvoiceInfo:{transactionUuid:'00000000-0000-4000-a000-000000000000',templateCode:'1/001',invoiceSeries:'C26TAA'},summarizeInfo:{totalAmountWithTax:1},itemInfo:[{}]}})});return r.status+' '+(await r.json()).err},k));
// staff: sửa cài đặt + gửi số tiền giả
const s2=await (await b.newContext()).newPage();await s2.goto(U+'/nhanvien');await s2.fill('#ph','0911000111');await s2.fill('#pw','nv123456');await s2.click('#b');await s2.waitForTimeout(2500);
console.log('NV:',await s2.evaluate(async()=>{const s=await(await fetch('api/state')).json();s.data.einv={...s.data.einv,url:'https://evil.example.com',mst:'999'};await fetch('api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({base:s.rev,data:s.data})});const t=(await(await fetch('api/state')).json()).data.einv;
 const b=t&&s.data.buys.find(x=>!x.einv&&x.total>0);const r=await fetch('api/einv/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:b.ts+'|'+b.cus,payload:{generalInvoiceInfo:{transactionUuid:'11111111-1111-4111-a111-111111111111',templateCode:'1/001',invoiceSeries:'C26TAA'},summarizeInfo:{totalAmountWithTax:5},itemInfo:[{}]}})});
 return 'url sau khi NV sửa: '+t.url+' mst '+t.mst+' | gửi số tiền giả: '+r.status+' '+(await r.json()).err}));
console.log('ERR',E);await b.close()})();

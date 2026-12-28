const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');const jsQR=require('jsqr');const {PNG}=require('pngjs');const fs=require('fs');
// kiểm CRC chuẩn CCITT-FALSE
const src=fs.readFileSync(require('path').resolve(__dirname,'../index.html'),'utf8');const _crc=eval('('+src.match(/function _crc\(s\)\{[\s\S]*?padStart\(4,'0'\)\}/)[0].replace('function _crc','function')+')');console.log('CRC "123456789" =',_crc('123456789'),'(chuẩn 29B1)');
const tlv=s=>{const o={};let i=0;while(i<s.length){const id=s.substr(i,2),n=+s.substr(i+2,2);o[id]=s.substr(i+4,n);i+=4+n}return o};
const dec=async(p,sel)=>{const buf=await p.locator(sel).first().screenshot();const png=PNG.sync.read(buf);const r=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);if(!r)return'không đọc được';const t=tlv(r.data),m=tlv(t['38']||''),b=tlv(m['01']||''),ad=tlv(t['62']||'');const ok=_crc(r.data.slice(0,-4))===r.data.slice(-4);return`NH ${b['00']} TK ${b['01']} tiền ${t['54']||'-'} ND ${ad['08']||'-'} CRC ${ok?'đúng':'SAI'}`};
(async()=>{const b=await chromium.launch();const E=[];const p=await (await b.newContext({viewport:{width:1280,height:900},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>E.push(e.message));p.setDefaultTimeout(6000);
const go=(a,id,ex={})=>p.evaluate(([a,id,ex])=>{const x=document.createElement('button');x.type='button';x.dataset.a=a;x.dataset.id=id;Object.assign(x.dataset,ex);x.hidden=true;document.body.appendChild(x);x.click();x.remove()},[a,id,ex]);
const login=async r=>{await p.goto((APP+''));await p.evaluate(()=>{});await p.locator('[data-a=quick]').filter({hasText:r}).first().click();await p.waitForTimeout(400)};
await p.goto((APP+''));await p.evaluate(()=>localStorage.clear());await login('Quản lý');
await go('goto','chu');await go('chuGo','Chuyển khoản & đối soát');await p.waitForTimeout(400);
await p.selectOption('#bkBin','970436');await p.fill('#bkAcc','0123456789');await p.fill('#bkName','Công ty Đỉnh Cao');await p.click('form[data-f=bankCfg] .pri');await p.waitForTimeout(400);console.log('lưu TK:',await p.textContent('#toast'));
console.log('QR thử:',await dec(p,'.ckprev .vqr svg'));await p.locator('.ckbox').screenshot({path:(OUT+'ck-cfg.png')});
// khách mua online
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.me.role=null;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});await login('Khách hàng');
await go('goto','mua');await p.waitForTimeout(300);await p.locator('[data-a=pickPk]').nth(1).click();await p.locator('[data-a=checkout]').click();await p.waitForTimeout(400);
const ref=(await p.innerText('.qr')).match(/HNC[A-Z0-9]{6}/)[0];console.log('mã của khách:',ref,'| QR khách:',await dec(p,'.qr .vqr svg'));await p.locator('.qr').screenshot({path:(OUT+'ck-khach.png')});
await p.click('[data-a=paid]');await p.waitForTimeout(400);
// quầy chuyển khoản
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.me.role=null;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});await login('Nhân viên');
await go('goto','ban');await p.fill('#posQ','0987111222');await p.waitForTimeout(400);await p.locator('[data-a=pick]:not([data-id=walkin])').first().click();await p.locator('[data-a=posAdd]').first().click();await go('posPay','Chuyển khoản');await p.waitForTimeout(300);
const pref=await p.innerText('.ckref');console.log('mã quầy:',pref,'| QR quầy:',await dec(p,'.posqr .vqr svg'));await p.locator('.posqr').screenshot({path:(OUT+'ck-pos.png')});
await p.click('[data-a=posPayNow]');await p.waitForTimeout(500);for(let i=0;i<3&&await p.locator('dialog[open]').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(100)}
// tra mã
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.me.role=null;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});await login('Quản lý');
await go('goto','chu');await go('chuGo','Chuyển khoản & đối soát');await p.waitForTimeout(300);
await p.fill('#ckQ2',`MBVCB.123456.${ref.slice(0,3)} ${ref.slice(3)} chuyen tien.CT tu 0123 toi 0123456789\nND: ${pref.toLowerCase()} thanh toan\nND: HNCZZZZZZ`);await p.waitForTimeout(300);
console.log('tra mã:\n '+(await p.innerText('#ckQ2R')).replace(/\n+/g,'\n ').slice(0,700));
await p.locator('.ckbox').screenshot({path:(OUT+'ck-tra.png')});
console.log('danh sách 30 ngày:',(await p.innerText('.ckbox .xrl')).replace(/\s+/g,' ').slice(0,200));
await p.locator('#ckQ2R [data-a=pfOpen]').first().click();await p.waitForTimeout(500);console.log('phiếu thu có mã:',/Mã CK/.test(await p.innerText('#dlg')));
console.log('ERR',E);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));
const U=(APP+'');const txt=async()=>(await p.textContent('#toast')).trim();
const out=async()=>{await p.evaluate(()=>{document.getElementById('umenu').hidden=false});await p.click('#umenu [data-a=logout]');await p.waitForTimeout(150)};
const login=async(ph,pw)=>{await p.fill('#kPhone',ph);await p.fill('#kPw',pw);await p.click('[data-f=login] .pri');await p.waitForTimeout(200)};
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.screenshot({path:'pw0.png'});
await login('0912345678','sai');console.log('1',await txt());
await login('0912345678','123456');console.log('2',await p.evaluate(()=>location.hash),await txt());await out();
for(let i=0;i<5;i++)await login('0901000001','x');console.log('3',await txt());await login('0901000001','123456');console.log('4',await txt());
await login('0999999999','123456');console.log('5',await txt());
// register
await p.click('[data-f=login] [data-a=regT]');await p.fill('#rN','Nguyễn Test');await p.fill('#rP','0977000111');await p.fill('#rW1','abc123');await p.fill('#rW2','abc123');await p.click('[data-f=reg] .pri');await p.waitForTimeout(200);console.log('6',await txt(),await p.evaluate(()=>location.hash));
// change pw
await p.evaluate(()=>{document.getElementById('umenu').hidden=false});await p.click('#umenu [data-a=myPw]');await p.fill('#oP','abc123');await p.fill('#nP1','xyz789');await p.fill('#nP2','xyz789');await p.click('#dlg .pri');await p.waitForTimeout(150);console.log('7',await txt());await out();
await login('0977000111','abc123');console.log('8',await txt());await login('0977000111','xyz789');console.log('9',await txt());await out();
// owner verifies & resets PIN
await login('0900000000','123456');await p.goto(U+'#kh');await p.waitForTimeout(200);await p.click('[data-a=kf][data-id=unv]');console.log('10',await p.$$eval('.khr b',x=>x.map(e=>e.textContent)));
await p.click('.khr >> nth=0');await p.click('.khp [data-a=verifyCus]');await p.waitForTimeout(100);console.log('11 unv left',await p.$$eval('.khp .unvbox',x=>x.length));
await p.click('[data-a=kTab][data-id=hs]');await p.click('[data-a=pwReset]');await p.waitForTimeout(150);const pin=(await p.textContent('#dlg .pinbig')).trim();console.log('12 pin',pin);await p.screenshot({path:'pw1.png'});await p.keyboard.press('Escape');await p.keyboard.press('Escape');await out();
await login('0977000111',pin);console.log('13 must',await p.$$eval('[data-f=chgpw]',x=>x.length));await p.screenshot({path:'pw2.png'});
await p.fill('#nP1','newpw1');await p.fill('#nP2','newpw1');await p.click('[data-f=chgpw] .pri');await p.waitForTimeout(150);console.log('14',await txt(),await p.evaluate(()=>location.hash));await out();
// new customer at POS => PIN in BM01
await login('0901000002','123456');await p.goto(U+'#ban');await p.waitForTimeout(200);
console.log('15 staff ok',await p.$$eval('#nav a',x=>x.length));await p.click('[data-a=newCus]');await p.waitForTimeout(150);console.log('dlg new',await p.evaluate(()=>document.getElementById('dlg').open));await p.keyboard.press('Escape');
// staff new in owner
await out();await login('0900000000','123456');await p.goto(U+'#chu');await p.waitForTimeout(200);await p.click('[data-a=chuGo][data-id="Tài khoản nhân viên"]');await p.waitForTimeout(200);await p.fill('#stN','NV mới');await p.fill('#stP','0966111222');await p.click('[data-f=staff] button');await p.waitForTimeout(150);const sp=(await p.textContent('#dlg .pinbig')).trim();await p.keyboard.press('Escape');await out();await login('0966111222',sp);console.log('16 staff must',await p.$$eval('[data-f=chgpw]',x=>x.length));
console.log(errs);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));const close=()=>p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=lang]');await p.waitForTimeout(300);await p.screenshot({path:(OUT+'en-login.png')});
await p.click('[data-a=quick][data-r=customer]');await p.waitForTimeout(900);await p.screenshot({path:(OUT+'en-home.png')});
await p.goto(U+'#mua');await p.waitForTimeout(300);await p.screenshot({path:(OUT+'en-buy.png')});
await p.click('[data-a=checkout]');await p.click('[data-a=paid]');await p.waitForTimeout(300);console.log('toast',await p.textContent('#toast'));
await p.goto(U+'#lich');await p.waitForTimeout(300);if(await p.locator('[data-a=bkTime]:not([disabled])').count()<3)await p.locator('[data-a=bkDay]').nth(1).click(),await p.waitForTimeout(300);await p.click('[data-a=bkTime]:not([disabled]) >> nth=2');await p.click('[data-a=bkSave]');await p.waitForTimeout(300);console.log('toast2',await p.textContent('#toast'));await p.screenshot({path:(OUT+'en-book.png')});
// back to VI via menu
await p.click('[data-a=umenu] >> nth=0');await p.waitForTimeout(200);await p.click('#umenu [data-a=lang]');await p.waitForTimeout(300);console.log('vi back',(await p.textContent('#v-lich')).includes('Đặt lịch bắn'));
await p.click('[data-a=umenu] >> nth=0');await p.click('#umenu [data-a=lang]');await p.waitForTimeout(200);
// staff sells to c1 -> bilingual BM01
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.waitForTimeout(200);console.log('login in EN?',(await p.textContent('#v-login')).includes('Log in'));
await p.click('[data-a=quick][data-r=staff]');await p.waitForTimeout(300);console.log('staff VI',(await p.textContent('#nav')).includes('Bán hàng'));
await p.goto(U+'#ban');await p.fill('#posQ','0912');await p.waitForTimeout(250);await p.click('#v-ban [data-a=pick]');await p.click('[data-a=posAdd] >> nth=0');await p.click('[data-a=posPayNow]');await p.waitForTimeout(500);
const nb=await p.textContent('.nextbm');console.log('next',nb);await p.click('.nextbm');await p.waitForTimeout(300);await p.locator('#dlg .sheet').screenshot({path:(OUT+'en-bm01.png')});
console.log(errs);await b.close()})();

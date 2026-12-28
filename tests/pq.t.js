const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const LS=()=>p.evaluate(()=>JSON.parse(localStorage['ban-dia-demo-v15']));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');
await p.goto(U+'#chu');await p.waitForTimeout(300);
// find staff tab
const tabs=await p.$$eval('#nav .nsub, .chunav button',x=>x.map(e=>e.textContent.trim()));console.log(tabs.join('|'));
const st=p.locator('#nav [data-a=chuGo]',{hasText:'Tài khoản nhân viên'}).first();if(await st.count())await st.click();else await p.locator('[data-a=chuGo]:visible',{hasText:'HLV'}).first().click();await p.waitForTimeout(300);
console.log('perm boxes',await p.$$eval('[data-e=perm]',x=>x.length));
// Tuấn (u2): turn off tram, on kho
await p.locator('[data-e=perm][data-id=u2][data-k=tram]').uncheck({force:true});await p.waitForTimeout(200);await p.locator('[data-e=perm][data-id=u2][data-k=kho]').check({force:true});await p.waitForTimeout(200);
let D=await LS();console.log('perm u2',JSON.stringify(D.staff[1].perm));
// quỹ
await p.goto(U+'#quy');await p.waitForTimeout(300);console.log((await p.textContent('#v-quy')).replace(/\s+/g,' ').slice(0,400));
await p.click('[data-a=qDir][data-id=thu]');await p.fill('#qfA','500000');await p.fill('#qfN','cọc đoàn');await p.click('[data-f=qAdd] button.pri');await p.waitForTimeout(200);console.log(await p.textContent('#toast'));
await p.click('[data-a=qTab][data-id=ncc]');await p.waitForTimeout(200);await p.fill('#poQ','1000');await p.fill('#poP','9000');await p.fill('#poPd','4000000');await p.click('[data-f=po] button.pri');await p.waitForTimeout(200);console.log(await p.textContent('#toast'));
await p.fill('#spA','1000000');await p.click('[data-f=spay] button');await p.waitForTimeout(200);console.log(await p.textContent('#toast'));
await p.click('[data-a=supSel] >> nth=0');await p.waitForTimeout(200);await p.screenshot({path:(OUT+'ncc.png'),fullPage:true});
await p.click('[data-a=qTab][data-id=quy]');await p.waitForTimeout(200);await p.screenshot({path:(OUT+'quy.png'),fullPage:true});console.log((await p.textContent('#v-quy .kpi')).replace(/\s+/g,' '));
// staff Tuấn login
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.click('[data-a=quick][data-r=staff]');await p.waitForTimeout(300);console.log('nav',await p.$$eval('#nav a',x=>x.map(e=>e.getAttribute('href')).join(' ')));
await p.goto(U+'#kho');await p.waitForTimeout(300);console.log('kho tabs',await p.$$eval('.ktabs button',x=>x.map(e=>e.textContent).join('|')));
await p.goto(U+'#nhan-vien');await p.waitForTimeout(200);console.log('view',await p.evaluate(()=>location.hash),await p.$eval('section:not([hidden])',e=>e.id));
console.log(errs);await b.close()})();

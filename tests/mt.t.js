const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');
for(const v of ['chu','kho','quy','kh']){await p.goto(U+'#'+v);await p.waitForTimeout(300);const h=await p.$('section:not([hidden]) .mddh');console.log(v,h?(await h.innerText()).replace(/\s+/g,' '):'none', 'rows visible:',await p.$$eval('.chunav,.ktabs,.subtabs',x=>x.filter(e=>e.offsetParent).length))}
await p.goto(U+'#chu');await p.waitForTimeout(300);await p.locator('.mddh:visible').click();await p.waitForTimeout(150);await p.screenshot({path:(OUT+'mdd-open.png')});
await p.locator('.mddl .mdi',{hasText:'Báo cáo &'}).click();await p.waitForTimeout(300);console.log('after',(await p.locator('.mddh:visible').innerText()).replace(/\s+/g,' '),await p.$$eval('.mdd.open:not([hidden])',x=>x.length));
await p.goto(U+'#kho');await p.waitForTimeout(300);await p.locator('.mddh:visible').click();await p.locator('.mddl .mdi',{hasText:'Kho đạn'}).first().click();await p.waitForTimeout(300);await p.locator('.mddh:visible').click();await p.waitForTimeout(150);await p.screenshot({path:(OUT+'mdd-kho.png')});
console.log(errs);await b.close()})();

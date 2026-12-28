const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
for(const [w,h,tag] of [[1280,900,'d'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=customer]');await p.waitForTimeout(300);
console.log(tag,'notes',await p.$$eval('.notes .nt b',x=>x.map(e=>e.textContent)),'badge',await p.$eval('.nbad',e=>e.textContent).catch(()=>'-'));
await p.screenshot({path:`nt-${tag}.png`});console.log('ov',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await p.click('[data-a=noteRead]').catch(()=>console.log('no read btn'));await p.waitForTimeout(150);console.log('after read badge',await p.$eval('.nbad',e=>e.textContent).catch(()=>'-'));
await p.reload();await p.waitForTimeout(200);console.log('persist',await p.$eval('.nbad',e=>e.textContent).catch(()=>'-'));
await p.close()}console.log(errs);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
for(const [w,h,tag] of [[1280,900,'d'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.goto(U+'#kh');await p.waitForTimeout(300);
console.log(tag,'init',await p.inputValue('#cpF'),await p.inputValue('#cpT'));
await p.fill('#cpF','2026-12-20');await p.$eval('#cpF',e=>e.dispatchEvent(new Event('change',{bubbles:true})));await p.waitForTimeout(150);
console.log('after',await p.inputValue('#cpF'),await p.inputValue('#cpT'),(await p.textContent('#v-kh .kpi')).replace(/\s+/g,' ').slice(0,120));
await p.click('[data-a=cp][data-id="lmonth"]');await p.waitForTimeout(100);console.log('lmonth',await p.inputValue('#cpF'),await p.inputValue('#cpT'));
await p.click('[data-a=cp][data-id="7d"]');await p.waitForTimeout(100);console.log('7d',await p.inputValue('#cpF'),await p.inputValue('#cpT'));
await p.screenshot({path:`cpd-${tag}.png`});console.log('ov',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.close()}
console.log(errs);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
for(const w of [390,800,1000,1280]){const p=await b.newPage({viewport:{width:w,height:700}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.goto(U+'#chu');await p.waitForTimeout(400);
console.log(w,'nsubs vis',await p.$$eval('#nav .nsubs',x=>x.filter(e=>e.offsetParent).length),'mdd vis',await p.$$eval('#v-chu .mdd',x=>x.filter(e=>e.offsetParent).length),'rows vis',await p.$$eval('#v-chu .chunav',x=>x.filter(e=>e.offsetParent).length));
if(w===1000){await p.locator('#v-chu .mddh').click();await p.waitForTimeout(150);await p.screenshot({path:(OUT+'rail.png')})}await p.close()}
console.log(errs);await b.close()})();

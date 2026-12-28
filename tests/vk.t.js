const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
for(const [w,h,n] of [[1280,900,'d'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.goto(U+'#kho');await p.waitForTimeout(300);
if(n==='m'){await p.locator('section:not([hidden]) .mddh').click();await p.locator('section:not([hidden]) .mddl button',{hasText:'Ví đạn khách'}).click()}else await p.locator('[data-a=khoTab][data-id=vi]:visible').first().click();await p.waitForTimeout(300);
if(n==='d'){console.log((await p.textContent('#v-kho')).replace(/\s+/g,' ').slice(0,900));await p.fill('#viQ','Huy');await p.waitForTimeout(300);console.log('focus',await p.evaluate(()=>document.activeElement.id),await p.$$eval('#v-kho table.rdt tbody tr',x=>x.length));await p.fill('#viQ','');await p.waitForTimeout(200)}
await p.screenshot({path:`ui/vk-${n}.png`,fullPage:n==='d'});await p.close()}
console.log(errs);await b.close()})();

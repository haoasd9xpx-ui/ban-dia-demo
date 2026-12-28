const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,tag] of [[1280,900,'d'],[860,800,'n'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto((APP+''));await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.goto((APP+'#kh'));await p.waitForTimeout(300);
await p.click('.khr >> nth=1');await p.waitForTimeout(150);await p.screenshot({path:'kp-'+tag+'.png'});
await p.click('.khhero');await p.waitForTimeout(100);console.log(tag,'stays',await p.$$eval('.khp',x=>x.length));
await p.click('[data-a=kTab][data-id=mua]');await p.waitForTimeout(100);console.log('mua rows',await p.$$eval('.khbody .lr',x=>x.length));
await p.click('[data-a=kTab][data-id=hs]');await p.click('.khact [data-a=prof]');await p.waitForTimeout(150);console.log('dlg',await p.evaluate(()=>document.getElementById('dlg').open));await p.keyboard.press('Escape');await p.waitForTimeout(100);console.log('after esc dlg, panel',await p.$$eval('.khp',x=>x.length));
await p.keyboard.press('Escape');await p.waitForTimeout(100);console.log('esc closes',await p.$$eval('.khp',x=>x.length));
await p.click('.khr >> nth=0');await p.mouse.click(w-5,5);await p.waitForTimeout(100);console.log('backdrop closes',await p.$$eval('.khp',x=>x.length));
await p.click('.khr >> nth=0');await p.click('.khx');console.log('x closes',await p.$$eval('.khp',x=>x.length));
console.log('ov',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.close()}
console.log(errs);await b.close()})();

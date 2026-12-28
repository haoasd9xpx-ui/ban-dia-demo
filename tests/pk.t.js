const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];const U=(APP+'');const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>E.push(e.message));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');
await p.goto(U+'#nhan-vien');await p.waitForTimeout(300);await p.fill('#nvQ','Trần');await p.waitForTimeout(250);await p.click('.res [data-a=pick] >> nth=0');await p.waitForTimeout(200);
const has=async()=>await p.locator('#v-nhan-vien [data-a=open]').count();console.log('chọn khách → hiện:',await has());
await p.goto(U+'#tq');await p.waitForTimeout(200);await p.goto(U+'#nhan-vien');await p.waitForTimeout(300);console.log('quay lại → hiện:',await has());
await p.goto(U+'#ban');await p.waitForTimeout(300);await p.fill('#posQ','0912');await p.waitForTimeout(200);await p.click('#v-ban .res [data-a=pick]');await p.click('[data-a=posGun] >> nth=0');await p.click('.ptile >> nth=0');await p.click('[data-a=posPayNow]');await p.waitForTimeout(500);await p.evaluate(()=>{const d=document.getElementById("dlg");if(d.open)d.close()});
await p.goto(U+'#nhan-vien');await p.waitForTimeout(300);console.log('vừa mua rồi sang quầy → hiện:',await has(),(await p.innerText('#v-nhan-vien')).includes('Lê Quang Huy'));
console.log('ERR',E);await b.close()})();

const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];
for(const vw of [1440,390]){const p=await (await b.newContext({viewport:{width:vw,height:900}})).newPage();p.on('pageerror',e=>E.push(e.message));p.on('dialog',d=>d.accept());
const go=(a,id)=>p.evaluate(([a,id])=>{const x=document.createElement('button');x.type='button';x.dataset.a=a;x.dataset.id=id;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},[a,id]);
await p.goto((APP+''));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);await p.locator('[data-a=quick]').filter({hasText:'Quản lý'}).first().click();await p.waitForTimeout(400);
await go('goto','chu');await go('chuGo','Hóa đơn điện tử');await p.waitForTimeout(500);
if(vw===1440){await p.screenshot({path:(OUT+'einv-cfg.png'),fullPage:false})}
// chưa bật mà bấm xuất
await p.locator('.einv [data-a=evGo]').first().click();await p.waitForTimeout(300);console.log(vw,'chưa bật:',await p.textContent('#toast'));
await p.check('#evOn');await p.click('form[data-f=einvCfg] .pri');await p.waitForTimeout(300);console.log(vw,'thiếu:',await p.textContent('#toast'));
await p.fill('#evMstS','0101234567');await p.fill('#evTpl','1/001');await p.fill('#evSer','C26TAA');await p.click('form[data-f=einvCfg] .pri');await p.waitForTimeout(300);
await p.locator('.einv [data-a=evGo]').first().click();await p.waitForTimeout(400);if(vw===390)await p.screenshot({path:(OUT+'einv-dlg-m.png')});
await p.click('#dOk');await p.waitForTimeout(500);console.log(vw,'demo gửi:',await p.textContent('#toast'));
console.log(vw,'tràn ngang:',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
await go('pfOpen','x').catch(()=>{});
}
console.log('ERR',E);await b.close()})();

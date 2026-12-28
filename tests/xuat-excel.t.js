const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];const p=await (await b.newContext({acceptDownloads:true,viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>E.push(e.message));
await p.goto((APP+''));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);await p.locator('[data-a=quick]').filter({hasText:'Quản lý'}).first().click();await p.waitForTimeout(300);
for(const a of ['accXlsx','csvQuy','csvVi','csvDay','csvMain','csvRev','csvKh','csvSales','csvFed']){const [d]=await Promise.all([p.waitForEvent('download',{timeout:4000}).catch(()=>null),p.evaluate(a=>{const x=document.createElement('button');x.type='button';x.dataset.a=a;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},a)]);
 if(d){const f=OUT+a+'.xlsx';await d.saveAs(f);console.log(a,'→',d.suggestedFilename())}else console.log(a,'→ không tải (có thể cần chọn mục trước)')}
console.log('ERR',E);await b.close()})();

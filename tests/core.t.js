const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:1280,height:900},acceptDownloads:true});p.on('pageerror',e=>errs.push(e.message));const close=()=>p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
const LS=()=>p.evaluate(()=>JSON.parse(localStorage['ban-dia-demo-v15']));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.goto(U+'#kho');await p.waitForTimeout(300);
await p.click('[data-a=khoTab][data-id=xh]');await p.click('[data-a=xSub][data-id=xuat]');await p.waitForTimeout(200);
let D=await LS();const m0=D.moves.length,g0=(D.gmv||[]).length;
await p.fill('.i2q[data-ty="dan|td1"]','40');await p.check('.i2g >> nth=0');await p.click('form[data-f=issue2] .pri');await p.waitForTimeout(500);
console.log('print open',await p.$eval('#dlg',d=>d.open),(await p.textContent('#dlg .sheet')).includes('PHIẾU'));await close();
D=await LS();console.log('moves +',D.moves.length-m0,'gun moves +',(D.gmv||[]).length-g0);
await p.click('[data-a=xSub][data-id=het]');await p.waitForTimeout(300);
const has=await p.$('form[data-f=count2]');console.log('count form',!!has);
if(has){await p.evaluate(()=>{const k='ban-dia-demo-v15',D=JSON.parse(localStorage.getItem(k));D.ses.forEach(s=>{if(!s.end)s.end=Date.now()});localStorage.setItem(k,JSON.stringify(D))});await p.reload();await p.waitForTimeout(400);await p.click('form[data-f=count2] .pri');await p.waitForTimeout(600);console.log('hk print',(await p.textContent('#dlg .sheet')).includes('HOÀN KHO'));await close()}
D=await LS();console.log('counts today',JSON.stringify(Object.keys(D.counts||{}).slice(-1)),'gun back',(D.gmv||[]).filter(x=>x.type==='in').length);
await p.click('[data-a=xSub][data-id=phieu]');await p.waitForTimeout(200);console.log('phieu list',await p.$$eval('#v-kho .prh .lr',x=>x.length));
await p.goto(U+'#chu');await p.evaluate(t=>{const x=document.createElement("button");x.dataset.a="chuGo";x.dataset.id=t;document.body.appendChild(x);x.click();x.remove()},"Dữ liệu & sao lưu");
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=bkDown]')]);await dl.saveAs('bk2.json');console.log('backup',require('fs').statSync('bk2.json').size);
await p.evaluate(()=>{const k='ban-dia-demo-v15',o=JSON.parse(localStorage.getItem(k));o.cus.push({id:'zz',name:'TEST XOA',phone:'0999'});localStorage.setItem(k,JSON.stringify(o))});await p.reload();await p.goto(U+'#chu');await p.evaluate(t=>{const x=document.createElement("button");x.dataset.a="chuGo";x.dataset.id=t;document.body.appendChild(x);x.click();x.remove()},"Dữ liệu & sao lưu");
p.once('dialog',d=>d.accept());await p.setInputFiles('[data-a=bkUp]',require('path').resolve('bk2.json'));await p.waitForTimeout(800);
const dlgOpen=await p.$eval('#dlg',d=>d.open);if(dlgOpen){await p.click('#dOk');await p.waitForTimeout(600)}
D=await LS();console.log('restored, TEST XOA gone:',!D.cus.some(c=>c.id==='zz'));
// types: add a dia type
await p.evaluate(t=>{const x=document.createElement("button");x.dataset.a="chuGo";x.dataset.id=t;document.body.appendChild(x);x.click();x.remove()},"Loại đạn, loại đĩa");const n0=(await LS()).types?.dia?.length;await p.click('[data-a=tyAdd][data-k=dia]');await p.waitForTimeout(200);console.log('types dia',n0,'->',(await LS()).types?.dia?.length);
console.log(errs);await b.close()})();

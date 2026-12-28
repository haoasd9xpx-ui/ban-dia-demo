const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U=(APP+'');const E=[];
const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();p.on('pageerror',e=>E.push(e.message));await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();
const LS=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')));const set=async f=>{await p.evaluate(f);await p.reload();await p.waitForTimeout(200)};
await p.click('[data-a=quick][data-r=customer]');await p.waitForTimeout(200);
await set(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.cfg.real=1;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});
console.log('title:',await p.title());
const cid=(await LS()).me.uid;const w0=(await LS()).buys.filter(x=>x.cus===cid).length;
await p.goto(U+'#mua');await p.waitForTimeout(200);await p.click('[data-a=pickPk] >> nth=0');
const gsel=await p.$$('select[data-a=bGun], select[id^=bG]');for(const g of gsel){const o=await g.$$eval('option',x=>x.map(y=>y.value).filter(Boolean));if(o[0])await g.selectOption(o[0])}
await p.click('[data-a=checkout]');await p.waitForTimeout(200);console.log('nút:',await p.textContent('[data-a=paid]'));await p.click('[data-a=paid]');await p.waitForTimeout(200);
let D=await LS();console.log('toast:',await p.textContent('#toast'),'| pend',D.pend.length,'| buys tăng',D.buys.filter(x=>x.cus===cid).length-w0);
// thuê HLV
await p.goto(U+'#hlv');await p.waitForTimeout(200);const hb=await p.$('[data-a=hCheckout],[data-a=hPay],[data-a=hireGo]');console.log('hlv btn',!!hb);
// quản lý xác nhận
await set(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.me={...o.me,role:'owner',uid:'u1',name:'Anh Hải'};localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});
await p.goto(U+'#tq');await p.waitForTimeout(200);console.log('cảnh báo:',(await p.innerText('main section:not([hidden])')).match(/\d+ khách báo đã chuyển khoản[^\n]*/)?.[0]);
await p.goto(U+'#ban');await p.waitForTimeout(200);console.log('box:',(await p.innerText('#v-ban')).slice(0,200).replace(/\n+/g,' | '));
await p.click('[data-a=pdOk]');await p.click('#dOk');await p.waitForTimeout(200);D=await LS();const nb=D.buys.filter(x=>x.cus===cid);console.log('toast:',await p.textContent('#toast'),'| pend',D.pend.length,'| buys tăng',nb.length-w0,'| last',JSON.stringify(nb[nb.length-1]).slice(0,200),'| me',D.me.uid,D.me.role);
console.log('ERR',E);await b.close()})();

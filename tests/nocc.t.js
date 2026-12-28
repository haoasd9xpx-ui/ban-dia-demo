const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const E=[];const U=(APP+'');
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>E.push(e.message));
// dữ liệu cũ có CCCD
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=owner]');await p.waitForTimeout(300);
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));o.cus[0].cccd='001090012345';o.cus[1].cccd='B1234567';delete o.cfg.noCccd;localStorage.setItem('ban-dia-demo-v15',JSON.stringify(o))});await p.reload();await p.waitForTimeout(400);
const st=await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ban-dia-demo-v15'));return [o.cus.filter(c=>'cccd' in c).length,o.cus[1].lang,o.cus[0].lang]});console.log('còn cccd:',st[0],'khách hộ chiếu → lang',st[1],'khách VN',st[2]);
// tạo khách mới
await p.goto(U+'#nhan-vien');await p.waitForTimeout(400);await p.click('#v-nhan-vien [data-a=newCus]');await p.waitForTimeout(300);
const f=await p.innerText('#dlg');console.log('form có CCCD:',/CCCD/.test(f),'| có ngày sinh:',/Ngày tháng năm sinh/.test(f),'| có bản cam kết:',/Bản cam kết/.test(f));
await p.fill('#pN','Nguyễn Test');await p.fill('#pP','0911222333');await p.fill('#pD','1992-07-15');await p.fill('#pA','Hà Đông');await p.check('#pOk',{force:true});
await p.click('#dlg button.pri');await p.waitForTimeout(400);
const c=await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).cus.find(x=>x.phone==='0911222333'));console.log('khách mới:',JSON.stringify(c&&{dob:c.dob,lang:c.lang,cccd:c.cccd}));
// tìm theo ngày sinh
await p.goto(U+'#nhan-vien');await p.waitForTimeout(300);await p.fill('#nvQ','15/07/1992');await p.waitForTimeout(400);console.log('tìm theo ngày sinh:',(await p.innerText('#v-nhan-vien')).includes('Nguyễn Test'));
// BM-01 khách mới
await p.evaluate(id=>{const x=document.createElement('button');x.dataset.a='pfOpen';x.dataset.f='bm01';x.dataset.cus=id;document.querySelector('main').appendChild(x);x.click()},c.id);await p.waitForTimeout(800);
let t=await p.innerText('#dlg');console.log('BM-01:',/CCCD|Hộ chiếu/i.test(t)?'CÒN CCCD':'không CCCD',t.includes('15/07/1992'),t.includes('0911222333'));await p.keyboard.press('Escape');
// khách nước ngoài -> song ngữ
const fid=await p.evaluate(()=>JSON.parse(localStorage.getItem('ban-dia-demo-v15')).cus[1].id);
await p.evaluate(id=>{const x=document.createElement('button');x.dataset.a='pfOpen';x.dataset.f='bm01';x.dataset.cus=id;document.querySelector('main').appendChild(x);x.click()},fid);await p.waitForTimeout(800);
t=await p.innerText('#dlg');console.log('khách nước ngoài:',t.includes('Full name')?'song ngữ':'tiếng Việt');await p.keyboard.press('Escape');
await p.screenshot({path:(OUT+'nocc.png')});
console.log('ERR',E);await b.close()})();

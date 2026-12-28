require('fs').mkdirSync(__dirname+'/out',{recursive:true});
const U='http://localhost:8788/';const ck={};const F=async(w,p,o={})=>{const r=await fetch(U+p,{...o,redirect:'manual',headers:{'Content-Type':'application/json',cookie:ck[w]||''}});const sc=r.headers.get('set-cookie');if(sc)ck[w]=sc.split(';')[0];const t=await r.text();let j=null;try{j=JSON.parse(t)}catch(e){}return{st:r.status,j,t,loc:r.headers.get('location')}};
(async()=>{
const ph='09'+String(Date.now()).slice(-8);
let r=await F('K','api/register',{method:'POST',body:JSON.stringify({name:'Khách Thử',phone:ph,dob:'1990-05-05',pw:'abc123'})});console.log('đăng ký',r.st,JSON.stringify(r.j));
console.log('trùng số:',(await F('X','api/register',{method:'POST',body:JSON.stringify({name:'A',phone:ph,dob:'1990-05-05',pw:'abc123'})})).st);
console.log('/ →',(await F('K','')).loc,' /quanly →',(await F('K','quanly')).loc);
let s=(await F('K','api/state')).j;const d=s.data;
console.log('khách thấy: cus',d.cus.length,'buys',d.buys.length,'ses',d.ses.length,'books',d.books.length,'(khác:',d.books.filter(b=>b.cus==='x').length,') staff',JSON.stringify(d.staff[0]),'pw keys',Object.keys(d.pw),'moves',d.moves.length,'cash',d.cash.length,'coach phone',d.coaches.map(c=>c.phone));
const me=(await F('K','api/me')).j;console.log('me',JSON.stringify(me));
// thử gian lận: tự cộng gói, đổi hạng, xóa khách khác
const bad=JSON.parse(JSON.stringify(d));bad.buys.push({id:'hack',cus:me.uid,n:1000,nd:1000,total:0,ch:'online',ts:Date.now()});bad.cus[bad.cus.findIndex(c=>c.id===me.uid)].mt='ld';bad.cus[bad.cus.findIndex(c=>c.id===me.uid)].name='Tên Mới';
bad.books.push({id:'bk1',cus:me.uid,date:'2027-01-05',time:'09:00',note:'thử',status:'booked'});bad.books.push({id:'bk2',cus:'c2',date:'2027-01-05',time:'10:00',status:'booked'});
bad.pend.push({id:'pd1',k:'paid',cus:me.uid,total:550000,ref:'DBX'});
r=await F('K','api/state',{method:'PUT',body:JSON.stringify({base:0,data:bad})});console.log('PUT',r.st,'rev',r.j.rev);
const O=await F('A','api/login',{method:'POST',body:JSON.stringify({phone:'0988123456',pw:'matkhau123'})});const full=(await F('A','api/state')).j.data;
const c=full.cus.find(x=>x.id===me.uid);console.log('trên máy chủ: hack buy',full.buys.some(b=>b.id==='hack'),'mt',c.mt,'name',c.name,'bk1',full.books.some(b=>b.id==='bk1'),'bk2 giả',full.books.some(b=>b.id==='bk2'),'pend',full.pend.some(p=>p.id==='pd1'),'số khách',full.cus.length);
// hủy lịch
const v=(await F('K','api/state')).j.data;v.books.find(b=>b.id==='bk1').status='cancel';await F('K','api/state',{method:'PUT',body:JSON.stringify({base:0,data:v})});
console.log('hủy:',(await F('A','api/state')).j.data.books.find(b=>b.id==='bk1').status);
// redeem sai
console.log('redeem sai:',(await F('K','api/redeem',{method:'POST',body:JSON.stringify({code:'QT-XXXX'})})).st);
console.log('backup:',(await F('K','api/backup')).st,'sessions:',(await F('K','api/sessions')).st);
// đăng nhập lại bằng mật khẩu
const L=await F('K2','api/login',{method:'POST',body:JSON.stringify({phone:ph,pw:'abc123'})});console.log('login khách',L.st,JSON.stringify(L.j));
})();

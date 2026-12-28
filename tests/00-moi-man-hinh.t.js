const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
const VP={pc:{viewport:{width:1440,height:900}},tab:{viewport:{width:820,height:1180},hasTouch:true,isMobile:true},dt:{viewport:{width:390,height:844},hasTouch:true,isMobile:true}};
(async()=>{const b=await chromium.launch();const R=[];
for(const [vn,vo] of Object.entries(VP)){
  const ctx=await b.newContext(vo);const p=await ctx.newPage();p.setDefaultTimeout(4000);let E=[];
  p.on('pageerror',e=>E.push('JS: '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|ERR_FILE|net::/.test(m.text()))E.push('console: '+m.text().slice(0,150))});
  p.on('dialog',d=>d.dismiss());
  await p.goto((APP+''));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
  const quick=await p.evaluate(()=>[...document.querySelectorAll('[data-a=quick]')].map(e=>({r:e.dataset.r,id:e.dataset.id,t:e.innerText.trim().slice(0,30)})));
  for(const q of quick){
    await p.goto((APP+'#'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
    const btn=p.locator(`[data-a=quick][data-r="${q.r}"]`).filter({hasText:q.t.split('\n')[0]});if(!await btn.count()){R.push([vn,q.t,'-','không thấy nút đăng nhập nhanh']);continue}
    await btn.first().click({force:true});await p.waitForTimeout(500);
    if(await p.locator('form[data-f=chgpw]').count()){R.push([vn,q.t,'-','bắt đổi mật khẩu']);continue}
    const views=await p.evaluate(()=>[...document.querySelectorAll('#nav a')].map(a=>a.getAttribute('href').slice(1)));
    for(const v of views){
      E=[];await p.evaluate(h=>location.hash=h,v);await p.waitForTimeout(350);
      const chk=async(lbl)=>{const o=await p.evaluate(()=>{const w=document.documentElement.scrollWidth-window.innerWidth;let bad='';if(w>2){const el=[...document.querySelectorAll('main *')].find(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>window.innerWidth+2&&!e.closest('.scroll,table,.chips,.subtabs,[style*=overflow]')});bad=el?(el.tagName+'.'+el.className).slice(0,60):''}return{w,bad,txt:document.querySelector('main').innerText.length}});
        if(o.w>2)R.push([vn,q.t,lbl,'tràn ngang '+o.w+'px '+o.bad]);if(o.txt<20)R.push([vn,q.t,lbl,'trang trống']);if(E.length){R.push([vn,q.t,lbl,[...new Set(E)].join(' | ')]);E=[]}};
      await chk(v);
      // các tab con
      const subs=await p.evaluate(()=>[...document.querySelectorAll('main [data-a=kSub],main [data-a=kTab],main [data-a=khoTab],main [data-a=posSub],main [data-a=qTab],main [data-a=xSub],main [data-a=chuGrp],main [data-a=chuGo],aside [data-a=chuGo],aside [data-a=chuGrp]')].map(e=>({a:e.dataset.a,id:e.dataset.id||''})));
      const seen=new Set();
      for(const s of subs){const k=s.a+':'+s.id;if(seen.has(k))continue;seen.add(k);
        await p.evaluate(h=>{if(location.hash.slice(1)!==h)location.hash=h},v);await p.waitForTimeout(150);
        const ok=await p.evaluate(s=>{const x=document.createElement('button');x.type='button';x.dataset.a=s.a;x.dataset.id=s.id;x.hidden=true;document.body.appendChild(x);x.click();x.remove();return 1},s).catch(e=>{E.push('click '+e.message)});
        await p.waitForTimeout(200);await chk(v+'›'+s.id);
        // mở thêm các tab con cấp 2 của chu
        if(s.a==='chuGrp'){const L=await p.evaluate(()=>[...document.querySelectorAll('[data-a=chuGo]')].map(e=>e.dataset.id));for(const id of [...new Set(L)]){if(seen.has('chuGo:'+id))continue;seen.add('chuGo:'+id);await p.evaluate(id=>{const x=document.createElement('button');x.type='button';x.dataset.a='chuGo';x.dataset.id=id;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},id);await p.waitForTimeout(200);await chk(v+'›'+id)}}
      }
    }
    R.push([vn,q.t,'OK',views.length+' trang']);
  }
  await ctx.close();
}
const ok=R.filter(r=>r[2]==='OK'),bad=R.filter(r=>r[2]!=='OK');
console.log('ĐÃ ĐI QUA:');ok.forEach(r=>console.log(' ',r[0],r[1],r[3]));console.log('VẤN ĐỀ ('+bad.length+'):');bad.forEach(r=>console.log(' ',r.join(' · ')));await b.close()})();

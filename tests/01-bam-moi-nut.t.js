const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');const role=process.argv[2]||'Quản lý',vw=+process.argv[3]||1440;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:vw,height:900}});const p=await ctx.newPage();p.setDefaultTimeout(2500);
let E=[];const R=[];p.on('pageerror',e=>E.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|net::|ERR_FILE/.test(m.text()))E.push('console '+m.text().slice(0,120))});p.on('dialog',d=>d.dismiss());
await ctx.route('**/*',r=>r.request().url().startsWith('file:')||r.request().url().startsWith('data:')?r.continue():r.abort());
const start=async()=>{await p.goto((APP+'#'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);await p.locator('[data-a=quick]').filter({hasText:role}).first().click();await p.waitForTimeout(300)};
await start();const views=await p.evaluate(()=>[...document.querySelectorAll('#nav a')].map(a=>a.getAttribute('href').slice(1)));
const SKIP=/^(reset2|logout|lang|umenu|quick|pfPrint|pfDl|dl|scan|print|srv|cfg|pwEye|regT|hintT)$/;let n=0;
for(const v of views){await start();await p.evaluate(h=>location.hash=h,v);await p.waitForTimeout(300);
  const L=await p.evaluate(()=>{const seen=new Set();return[...document.querySelectorAll('main [data-a]')].filter(e=>e.offsetParent!==null&&!e.disabled).map(e=>({a:e.dataset.a,id:e.dataset.id||'',t:(e.innerText||'').trim().slice(0,25)})).filter(x=>{const k=x.a+'|'+x.id;if(seen.has(k))return false;seen.add(k);return true})});
  for(const x of L){if(SKIP.test(x.a))continue;
    E=[];await p.evaluate(h=>{if(location.hash.slice(1)!==h)location.hash=h},v);await p.waitForTimeout(80);
    const el=p.locator(`main [data-a="${x.a}"]`+(x.id?`[data-id="${x.id.replace(/"/g,'\\"')}"]`:'')).first();
    if(!await el.count()||!await el.isVisible().catch(()=>false))continue;
    await el.click({timeout:1500}).catch(()=>{});n++;await p.waitForTimeout(150);
    if(await p.locator('dialog[open]').count()){const ok=p.locator('dialog[open] #dOk');if(await ok.count()&&await ok.isVisible()){await ok.click({timeout:1000}).catch(()=>{});await p.waitForTimeout(120)}for(let i=0;i<3&&await p.locator('dialog[open]').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(80)}}
    if(E.length)R.push(`${v} › ${x.a}${x.id?'('+x.id+')':''} "${x.t}": ${[...new Set(E)].join(' | ')}`);
  }}
console.log(role,vw+'px','đã bấm',n,'nút · lỗi',R.length);R.forEach(r=>console.log('  ',r));await b.close()})();

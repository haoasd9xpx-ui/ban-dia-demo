const APP=process.env.APP_URL||'file://'+require('path').resolve(__dirname,'../index.html'),OUT=__dirname+'/out/';require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U=(APP+'');
const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1280,height:900}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());const close=()=>p.evaluate(()=>{const d=document.getElementById('dlg');if(d.open)d.close()});
const LS=()=>p.evaluate(()=>JSON.parse(localStorage['ban-dia-demo-v15']));
await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=quick][data-r=staff]');
await p.goto(U+'#ban');await p.fill('#posQ','0987');await p.waitForTimeout(250);await p.click('#v-ban [data-a=pick]');
await p.locator('[data-a=posCat][data-id=gift]:visible').first().click();await p.waitForTimeout(200);
await p.click('[data-a=posGift] >> nth=1');await p.click('[data-a=posGift] >> nth=1');
console.log('cart',await p.$$eval('#v-ban .cl',x=>x.map(e=>e.innerText.replace(/\s+/g,' '))));
await p.click('[data-a=posPayNow]');await p.waitForTimeout(500);await close();
let D=await LS();console.log('gifts',D.gifts.map(g=>g.code+':'+g.n).join(' '),'buy',JSON.stringify(D.buys.slice(-1)[0]).slice(0,200));
await p.click('.box.ok [data-f=gc]');await p.waitForTimeout(400);await p.locator('#dlg .sheet').first().screenshot({path:(OUT+'gc.png')});await close();
// redeem for c1 at POS
await p.click('[data-a=posClear]');await p.fill('#posQ','0912');await p.waitForTimeout(250);await p.click('#v-ban [data-a=pick]');await p.locator('[data-a=posCat][data-id=gift]:visible').first().click();
const bal0=(await p.textContent('#v-ban')).match(/Ví còn (\d+)/);await p.fill('#gcIn',D.gifts[0].code.toLowerCase());await p.click('[data-a=gcRedeem]');await p.waitForTimeout(200);console.log(await p.textContent('#toast'));
await p.fill('#gcIn',D.gifts[0].code);await p.click('[data-a=gcRedeem]');await p.waitForTimeout(200);console.log('again:',await p.textContent('#toast'));
// customer online redeem second + buy gift online
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.click('[data-a=quick][data-r=customer]');await p.goto(U+'#mua');await p.waitForTimeout(300);
await p.fill('#gcMe',D.gifts[1].code);await p.click('[data-a=gcRedeemMe]');await p.waitForTimeout(200);console.log(await p.textContent('#toast'));
await p.check('[data-a=buyGift]',{force:true});await p.waitForTimeout(200);await p.fill('#gTo','Anh Nam');await p.fill('#gMsg','Chúc mừng!');await p.click('[data-a=checkout]');await p.click('[data-a=paid]');await p.waitForTimeout(300);console.log(await p.textContent('#toast'));
await p.screenshot({path:(OUT+'mua-gift.png'),fullPage:true});
// rating
await p.goto(U+'#khach');await p.waitForTimeout(300);const rb=await p.$('.ratebox');if(rb){await p.click('[data-a=rv][data-id="4"]');await p.click('[data-a=rh][data-id="5"]');await p.click('.ratebox button.pri');await p.waitForTimeout(200);D=await LS();console.log('rate',JSON.stringify(D.ses.find(x=>x.rate&&x.rate.h).rate))}
// owner excel
await (async()=>{await p.click('.who .ava');await p.click('#umenu [data-a=logout]')})();await p.click('[data-a=quick][data-r=owner]');await p.goto(U+'#quy');await p.waitForTimeout(300);
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=accXlsx]')]);await dl.saveAs((OUT+'kt.xlsx'));console.log('xlsx',dl.suggestedFilename());
await p.goto(U+'#chu');await p.waitForTimeout(300);console.log('giftAdm',(await p.textContent('#v-chu')).includes('Thẻ đã bán'));
console.log(errs);await b.close()})();

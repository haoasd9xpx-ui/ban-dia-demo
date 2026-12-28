require('fs').mkdirSync(__dirname+'/out',{recursive:true});
const http=require('http');const log=[];let n=100;
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const j=b?JSON.parse(b):{};log.push({u:q.url,h:{cookie:q.headers.cookie},j});require('fs').writeFileSync(__dirname+'/out/vtmock.log',JSON.stringify(log,null,1));
 const R=(o,st=200)=>{r.writeHead(st,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(q.url==='/auth/login')return j.username==='api_hn'&&j.password==='Ok123456'?R({access_token:'TOK123',expires_in:600}):R({error:'invalid_grant',error_description:'Sai tài khoản'},401);
 if(q.headers.cookie!=='access_token=TOK123')return R({errorCode:'401',description:'Unauthorized'},401);
 if(q.url.includes('/InvoiceWS/createInvoice/')){const s=j.summarizeInfo||{};if(!j.generalInvoiceInfo||!j.itemInfo)return R({errorCode:'BAD',description:'Thiếu dữ liệu'});n++;return R({errorCode:null,description:null,result:{supplierTaxCode:q.url.split('/').pop(),invoiceNo:j.generalInvoiceInfo.invoiceSeries+n,transactionID:'TX'+n,reservationCode:'RC'+n}})}
 if(q.url.includes('/InvoiceWS/createOrUpdateInvoiceDraft/'))return R({errorCode:null,description:null,result:null});
 if(q.url.includes('getInvoiceRepresentationFile'))return R({errorCode:null,fileName:'inv.pdf',fileToBytes:Buffer.from('%PDF-1.4 test').toString('base64')});
 R({errorCode:'404',description:'no'},404)})}).listen(8799,()=>console.log('mock on'));

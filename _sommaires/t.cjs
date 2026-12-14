const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
(async()=>{for(const app of ['h','s']){
 const srv=http.createServer((q,r)=>{const f=path.join(__dirname,app,decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':q.url.slice(1));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.json')?'application/json':'image/webp'});r.end(b)})}).listen(0);
 const port=srv.address().port;const b=await chromium.launch();
 for(const [w,hh,n] of [[1280,900,'d'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:hh}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1200);
 await p.screenshot({path:`${app}_${n}.png`});
 if(n==='d'){await p.click('#onlyNew');await p.waitForTimeout(300);console.log(app,'new:',await p.textContent('#count'));await p.click('#onlyNew');
  const tabs=await p.$$('#maptabs button');if(tabs.length>2){await tabs[2].click();await p.waitForTimeout(500);await p.screenshot({path:`${app}_d2.png`});}
  await p.fill('#q','interdioc');await p.waitForTimeout(300);console.log(app,'interdio:',await p.textContent('#count'));}
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth);console.log(app,n,'errs',errs,'sw',sw);await p.close();}
 await b.close();srv.close();}})();

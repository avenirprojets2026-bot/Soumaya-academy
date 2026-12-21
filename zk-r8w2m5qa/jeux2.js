/* Trois jeux: range les wagons, plus long/plus court, memory (code original, emojis systeme) */
(function(){
const g=$('#ugrid');
function mkScreen(id,bg,inner){const css=document.createElement('style');css.textContent='#'+id+'{flex-direction:column;gap:12px;padding:56px 10px 12px;background:'+bg+';color:#222;font:800 22px system-ui;text-align:center;align-items:center}#'+id+' .say{width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b}#'+id+' .cd{border:0;border-radius:22px;background:#fff;box-shadow:0 6px 0 #0004}#'+id+' .no{animation:cshake .4s}';document.head.append(css);const s=document.createElement('div');s.className='screen';s.id=id;s.innerHTML='<button class="say" id="'+id+'say">🔊 Écouter</button>'+inner;document.body.append(s)}
function card(emo,label,id,fn){if(!g)return;const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">'+emo+'</div>'+label;b.onclick=()=>{show(id,'univers');fn()};g.append(b)}
const done=(msg,restart)=>{S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(restart,3500)};

/* 1. Range les wagons */
mkScreen('rng','linear-gradient(#5b86b8,#dbe8f5)','<div id="rgmsg" style="min-height:30px"></div><div id="rgtr" style="display:flex;gap:6px;align-items:flex-end;justify-content:center;min-height:130px;width:min(96vw,440px);border-bottom:6px dashed #fff8"></div><div id="rgbx" style="display:flex;gap:14px;align-items:flex-end;justify-content:center;flex-wrap:wrap;min-height:150px"></div><div id="rgpr" style="font-size:26px;min-height:34px"></div>');
let r=null;window.__rg=()=>r;
const SZ=[34,50,66,84];
function rstart(){r={i:0,tot:4,fail:false};rnext()}
function rnext(){if(r.i>=r.tot){$('#rgmsg').textContent='Bravo Zakaria !';$('#rgbx').innerHTML='';done('',rstart);return}
 r.fail=false;const up=r.i%2===0;r.up=up;r.exp=0;const e=pick(['🎄','⛄','🎁','🚂']);
 $('#rgmsg').textContent=up?'Du plus petit au plus grand !':'Du plus grand au plus petit !';$('#rgtr').innerHTML='';$('#rgpr').textContent='●'.repeat(r.i)+'○'.repeat(r.tot-r.i);
 const order=(up?[0,1,2,3]:[3,2,1,0]);const bx=$('#rgbx');bx.innerHTML='';
 shuf([0,1,2,3]).forEach(k=>{const b=document.createElement('button');b.className='cd';b.style.cssText='font-size:'+SZ[k]+'px;padding:6px 10px';b.textContent=e;b.onclick=()=>{
  if(k===order[r.exp]){const s=document.createElement('span');s.style.fontSize=SZ[k]+'px';s.textContent=e;$('#rgtr').append(s);b.remove();r.exp++;if(!r.fail){S.stars+=0}if(r.exp>=4){S.stars++;save();const p=pick(PRAISE);papa(p[0],p[1]);r.i++;setTimeout(rnext,2500)}}
  else{r.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};bx.append(b)});
 tts($('#rgmsg').textContent)}
$('#rngsay').onclick=()=>{if(r)tts($('#rgmsg').textContent)};
card('🎄⛄','Range du petit au grand','rng',rstart);

/* 2. Plus long / plus court */
mkScreen('lng','linear-gradient(#ffd89b,#f6a85c)','<div id="lgq" style="font:900 28px system-ui;background:#4aa8e8;color:#fff;border-radius:18px;padding:10px 22px;min-height:50px"></div><div id="lgbx" style="display:flex;flex-direction:column;gap:14px;width:min(96vw,440px)"></div><div id="lgpr" style="font-size:26px;min-height:34px"></div>');
let l=null;window.__lg=()=>l;
const pencil=(w,c)=>'<svg viewBox="0 0 '+(w+30)+' 28" width="'+(w+30)+'" height="28"><rect x="0" y="4" width="'+w+'" height="20" rx="3" fill="'+c+'"/><polygon points="'+w+',4 '+(w+28)+',14 '+w+',24" fill="#f3d3a0"/><polygon points="'+(w+18)+',10 '+(w+28)+',14 '+(w+18)+',18" fill="#333"/></svg>';
function lstart(){l={i:0,tot:6,fail:false};lnext()}
function lnext(){if(l.i>=l.tot){$('#lgq').textContent='Bravo Zakaria !';$('#lgbx').innerHTML='';done('',lstart);return}
 l.fail=false;const long=l.i%2===0;l.long=long;const a=60+Math.floor(Math.random()*40),d=40+Math.floor(Math.random()*50),big=a+d;const wag=Math.random()<.5;
 const items=wag?[2+Math.floor(Math.random()*2)]:null;let A,B,na,nb;
 if(wag){na=2+Math.floor(Math.random()*2);nb=na+1+Math.floor(Math.random()*3);A=['🚃'.repeat(na)];B=['🚃'.repeat(nb)]}
 const c=pick(['#e0242b','#1f4fd8','#1fa64a','#f28a1c','#8a3fd1']);
 const small={h:wag?A[0]:pencil(a,c),n:wag?na:a},large={h:wag?B[0]:pencil(big,c),n:wag?nb:big};
 const noun=wag?'train':'crayon';$('#lgq').textContent='Quel '+noun+' est '+(long?'plus long':'plus court')+' ?';$('#lgpr').textContent='●'.repeat(l.i)+'○'.repeat(l.tot-l.i);
 const bx=$('#lgbx');bx.innerHTML='';shuf([[small,0],[large,1]]).forEach(o=>{const b=document.createElement('button');b.className='cd';b.style.cssText='padding:14px;font-size:'+(wag?'40px':'20px')+';display:flex;justify-content:center;align-items:center;min-height:80px';b.innerHTML=o[0].h;b.onclick=()=>{
  if((o[1]===1)===long){if(!l.fail){S.stars++;save()}b.style.background='#9ff0b8';tts('Bravo !');const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1200);l.i++;setTimeout(lnext,2800)}
  else{l.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};bx.append(b)});
 tts($('#lgq').textContent)}
$('#lngsay').onclick=()=>{if(l)tts($('#lgq').textContent)};
card('✏️🚃','Plus long, plus court','lng',lstart);

/* 3. Memory */
mkScreen('mem','linear-gradient(#8fd3ff,#9be28f)','<div id="mmmsg" style="min-height:30px">Trouve les cartes identiques !</div><div id="mmgr" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(96vw,420px)"></div><div id="mmpr" style="font-size:26px;min-height:34px"></div>');
let m=null;window.__mm=()=>m;
const ME=['🐸','🦷','🐜','✏️','🧜‍♀️','🪥','🐞','🍄','🌟','🐙'];
function mstart(){const e=shuf(ME.slice()).slice(0,4);m={cards:shuf(e.concat(e)),open:[],lock:false,found:0};const gr=$('#mmgr');gr.innerHTML='';
 m.cards.forEach((c,k)=>{const b=document.createElement('button');b.className='cd';b.style.cssText='height:92px;font-size:52px;background:repeating-linear-gradient(45deg,#f6d93d 0 10px,#c79cf0 10px 20px)';b.onclick=()=>{if(m.lock||b.dataset.f)return;b.textContent=c;b.style.background='#fff';b.dataset.f=1;m.open.push([b,c]);
  if(m.open.length===2){m.lock=true;const[x,y]=m.open;if(x[1]===y[1]){m.found++;m.open=[];m.lock=false;S.stars++;save();tts('Bravo !');if(m.found>=4){const p=pick(PRAISE);papa(p[0],p[1]);done('',mstart)}}
   else{const p=pick(OOPS);setTimeout(()=>{[x,y].forEach(o=>{o[0].textContent='';o[0].style.background='repeating-linear-gradient(45deg,#f6d93d 0 10px,#c79cf0 10px 20px)';delete o[0].dataset.f});m.open=[];m.lock=false},1100)}}};gr.append(b)});
 tts('Trouve les cartes identiques !')}
$('#memsay').onclick=()=>tts('Trouve les cartes identiques !');
card('🐸🦷','Trouve les paires','mem',mstart);
})();

/* Trouve la lettre : le tapis roulant (idee de mecanique, dessins et code originaux) */
(function(){
const LET='abdmoprstu'.split('');
const FONTS=['system-ui,sans-serif','Georgia,serif','"Comic Sans MS","Segoe Print",cursive'];
const css=document.createElement('style');css.textContent='#lettres{flex-direction:column;gap:12px;padding:56px 10px 12px;background:#7a4a18;color:#fff;font:800 22px system-ui;text-align:center}#lettres .big{font:900 92px system-ui;background:#fff;color:#7a4a18;border-radius:28px;width:150px;height:130px;line-height:130px;margin:0 auto;box-shadow:0 6px 0 #0004}#lettres .belt{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;width:min(96vw,420px);background:#5a3410;border-radius:20px;padding:14px;margin:0 auto;border-bottom:10px solid #3b2208}#lettres .box{width:min(26vw,100px);height:min(26vw,100px);background:#d9a05b;border:4px solid #a8641a;border-radius:12px;font:900 54px system-ui;color:#2b1a08;box-shadow:0 5px 0 #0004;animation:lbin .5s both}#lettres .box.ok{background:#3ddc84;border-color:#1e9e57;transform:scale(.9)}#lettres .box.no{animation:lsh .4s}@keyframes lbin{from{transform:translateX(120px);opacity:0}to{transform:none;opacity:1}}@keyframes lsh{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='lettres';
scr.innerHTML='<button class="say" id="lsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="lmsg" style="min-height:30px"></div><div class="big" id="lbig"></div><div class="belt" id="lbelt"></div><div id="lprog" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__lt=()=>st;
const R=n=>Math.floor(Math.random()*n);
function start(){st={i:0,tot:3,fail:false};next()}
function next(){
 if(st.i>=st.tot){$('#lbelt').innerHTML='';$('#lbig').textContent='⭐';$('#lmsg').textContent='🎉 Bravo Zakaria !';$('#lprog').textContent='⭐⭐⭐';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;const t=LET[R(LET.length)];st.t=t;
 const others=shuf(LET.filter(x=>x!==t)).slice(0,5),cells=[];
 for(let k=0;k<3;k++)cells.push({l:t,up:k===1,f:k%3,good:true});
 others.forEach((o,k)=>cells.push({l:o,up:k%2===1,f:k%3,good:false}));
 st.left=3;$('#lbig').textContent=t;$('#lprog').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);
 st.q='Touche toutes les lettres '+t;$('#lmsg').textContent='Touche toutes les lettres « '+t+' »';
 const belt=$('#lbelt');belt.innerHTML='';
 shuf(cells).forEach((c,k)=>{const b=document.createElement('button');b.className='box';b.style.animationDelay=(k*0.12)+'s';b.style.fontFamily=FONTS[c.f];b.textContent=c.up?c.l.toUpperCase():c.l;
  b.onclick=()=>{if(b.classList.contains('ok'))return;
   if(c.good){b.classList.add('ok');tts(c.l);if(--st.left===0){if(!st.fail){S.stars++;save()}const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),700);st.i++;setTimeout(next,2400)}}
   else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};belt.append(b)});
 tts(st.q);
}
document.getElementById('lsay').onclick=()=>{if(st)tts(st.q)};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🔤📦</div>Trouve la lettre';b.onclick=()=>{show('lettres','univers');start()};g.append(b)}
})();

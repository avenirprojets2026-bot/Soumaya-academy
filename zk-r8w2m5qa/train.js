/* Le train des lettres : touche toutes les formes de la lettre (code original) */
(function(){
const L='abcdefghijklmnopqrstuvwxyz'.split('');
const F=['Arial','Georgia','"Brush Script MT",cursive','"Comic Sans MS",system-ui'];
const css=document.createElement('style');css.textContent='#trn{flex-direction:column;gap:10px;padding:56px 8px 10px;background:#b7c81f;color:#222;font:800 22px system-ui;text-align:center;align-items:center}#trn .tg{font:900 70px Georgia;background:#fff;border-radius:22px;padding:0 26px;box-shadow:0 5px 0 #0003;min-height:92px;letter-spacing:6px}#trn .fld{position:relative;width:min(96vw,460px);height:340px;background:#cfe9a8;border-radius:22px;overflow:hidden}#trn .wg{position:absolute;border:0;border-radius:12px;width:74px;height:68px;font-size:46px;color:#fff;box-shadow:0 5px 0 #0004;transition:left .5s,top .5s,transform .4s}#trn .rail{position:absolute;left:0;right:0;bottom:10px;display:flex;gap:4px;padding-left:76px}#trn .loc{position:absolute;left:4px;bottom:8px;font-size:60px}#trn .rail div{width:52px;height:48px;border-radius:8px;color:#fff;font-size:32px;line-height:48px}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='trn';
scr.innerHTML='<button class="say" id="trsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="trmsg" style="min-height:30px"></div><div class="tg" id="trtg"></div><div class="fld" id="trfld"></div><div id="trpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
const COL=['#e0457b','#3d8bff','#f39c12','#7d4cdb','#1fa67a','#d9534f'];
let st=null;window.__tr=()=>st;
function mk(letter){const items=[];const forms=[[letter,0],[letter.toUpperCase(),1],[letter,2],[letter.toUpperCase(),2]];
 forms.forEach(f=>items.push({t:f[0],f:F[f[1]],ok:1}));
 const o=shuf(L.filter(x=>x!==letter));for(let k=0;k<5;k++)items.push({t:Math.random()<.5?o[k]:o[k].toUpperCase(),f:F[k%4],ok:0});return shuf(items)}
function start(){st={r:0,tot:3,found:0,need:4};round()}
function round(){const letter=pick(L.filter(x=>'abcdeimnoprstu'.includes(x)));st.letter=letter;st.found=0;st.items=mk(letter);
 $('#trtg').textContent=letter+' '+letter.toUpperCase();$('#trmsg').textContent='Touche tous les « '+letter+' » !';
 $('#trpr').textContent='●'.repeat(st.r)+'○'.repeat(st.tot-st.r);
 const f=$('#trfld');f.innerHTML='<div class="loc">🚂</div><div class="rail"></div>';
 st.items.forEach((it,k)=>{const b=document.createElement('button');b.className='wg';b.style.background=COL[k%6];b.style.fontFamily=it.f;b.textContent=it.t;
  b.style.left=(14+(k%3)*118)+'px';b.style.top=(12+Math.floor(k/3)*84)+'px';b.dataset.ok=it.ok;
  b.onclick=()=>tap(b,it);f.append(b)});
 tts('Touche toutes les lettres '+letter)}
function tap(b,it){if(b.disabled)return;
 if(it.ok){b.disabled=1;st.found++;S.stars++;save();const r=$('#trfld .rail');const w=document.createElement('div');w.style.background=b.style.background;w.style.fontFamily=it.f;w.textContent=it.t;r.append(w);b.style.transform='scale(0)';
  if(st.found>=st.need){st.r++;const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(()=>{if(st.r>=st.tot){$('#trfld').innerHTML='<div style="font-size:90px;padding-top:80px">🎉</div>';$('#trmsg').textContent='Bravo Zakaria !';S.stars+=2;save();setTimeout(start,3500)}else round()},1800)}}
 else{b.classList.add('no');b.style.transform='rotate(12deg)';setTimeout(()=>b.style.transform='',400);const p=pick(OOPS);papa(p[0],p[1])}}
$('#trsay').onclick=()=>{if(st)tts('Touche toutes les lettres '+st.letter)};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🚂🅰️</div>Le train des lettres';b.onclick=()=>{show('trn','univers');start()};g.append(b)}
})();

/* Formes : tri d'objets en cercle / triangle / rectangle (dessins originaux) */
(function(){
const SH={cercle:{n:'cercle',art:'le',col:'#ff8a3d',svg:'<circle cx="50" cy="50" r="38" fill="#fff" stroke="#fff" stroke-width="4"/>'},
triangle:{n:'triangle',art:'le',col:'#3dbb6e',svg:'<polygon points="50,12 90,82 10,82" fill="#fff"/>'},
rectangle:{n:'rectangle',art:'le',col:'#3d8bff',svg:'<rect x="12" y="26" width="76" height="48" rx="3" fill="#fff"/>'}};
const O=[
{k:'cercle',say:'Le ballon',n:'le ballon',svg:'<clipPath id="bb"><circle cx="50" cy="50" r="38"/></clipPath><g clip-path="url(#bb)"><rect width="100" height="100" fill="#fff"/><path d="M50 0C30 30 30 70 50 100L70 100C52 70 52 30 70 0Z" fill="#e8453c"/><path d="M0 30C30 36 60 36 100 30V50C60 56 30 56 0 50Z" fill="#3d8bff"/><path d="M0 62C30 68 60 68 100 62V80H0Z" fill="#ffd54a"/></g><circle cx="50" cy="50" r="38" fill="none" stroke="#222" stroke-width="4"/>'},
{k:'cercle',say:'Le biscuit',n:'le biscuit',svg:'<circle cx="50" cy="50" r="38" fill="#d9a05b" stroke="#7a4a18" stroke-width="4"/><circle cx="36" cy="38" r="5" fill="#5a3410"/><circle cx="62" cy="44" r="5" fill="#5a3410"/><circle cx="46" cy="64" r="5" fill="#5a3410"/><circle cx="68" cy="66" r="4" fill="#5a3410"/>'},
{k:'cercle',say:'L’horloge',n:'l’horloge',svg:'<circle cx="50" cy="50" r="38" fill="#fff" stroke="#222" stroke-width="5"/><path d="M50 50V26M50 50l16 10" stroke="#222" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#222"/>'},
{k:'cercle',say:'La roue',n:'la roue',svg:'<circle cx="50" cy="50" r="38" fill="#444" stroke="#111" stroke-width="3"/><circle cx="50" cy="50" r="22" fill="#cfd8dc" stroke="#111" stroke-width="3"/><circle cx="50" cy="50" r="5" fill="#111"/>'},
{k:'triangle',say:'La tente',n:'la tente',svg:'<polygon points="50,14 92,84 8,84" fill="#e8873a" stroke="#7a3b10" stroke-width="4"/><polygon points="50,44 64,84 36,84" fill="#7a3b10"/>'},
{k:'triangle',say:'La part de pizza',n:'la part de pizza',svg:'<polygon points="50,90 10,22 90,22" fill="#f4c25a" stroke="#a8641a" stroke-width="4"/><circle cx="40" cy="36" r="6" fill="#d9372b"/><circle cx="62" cy="38" r="6" fill="#d9372b"/><circle cx="50" cy="58" r="6" fill="#d9372b"/>'},
{k:'triangle',say:'Le sapin',n:'le sapin',svg:'<polygon points="50,8 82,50 18,50" fill="#2f8f4e"/><polygon points="50,30 90,76 10,76" fill="#277a42"/><rect x="43" y="76" width="14" height="14" fill="#7a4a18"/>'},
{k:'triangle',say:'La voile',n:'la voile',svg:'<polygon points="50,10 50,70 14,70" fill="#fff" stroke="#2a5f9e" stroke-width="4"/><path d="M12 78h76l-10 12H22z" fill="#d9372b" stroke="#7a1d16" stroke-width="3"/>'},
{k:'rectangle',say:'Le livre',n:'le livre',svg:'<rect x="16" y="14" width="62" height="72" rx="3" fill="#3d8bff" stroke="#1a4a9e" stroke-width="4"/><rect x="26" y="26" width="40" height="14" fill="#fff"/><rect x="78" y="18" width="8" height="64" fill="#fff" stroke="#1a4a9e" stroke-width="3"/>'},
{k:'rectangle',say:'La porte',n:'la porte',svg:'<rect x="26" y="8" width="48" height="84" rx="2" fill="#b5763a" stroke="#6b3f14" stroke-width="4"/><circle cx="64" cy="52" r="4" fill="#ffd54a"/><rect x="34" y="18" width="32" height="26" fill="none" stroke="#6b3f14" stroke-width="3"/>'},
{k:'rectangle',say:'La télé',n:'la télé',svg:'<rect x="8" y="20" width="84" height="52" rx="4" fill="#222"/><rect x="14" y="26" width="72" height="40" fill="#6fd0ff"/><rect x="38" y="76" width="24" height="8" fill="#222"/>'},
{k:'rectangle',say:'La tablette de chocolat',n:'la tablette de chocolat',svg:'<rect x="14" y="18" width="72" height="64" rx="3" fill="#6b3a1a" stroke="#3b1d08" stroke-width="3"/><path d="M38 18v64M62 18v64M14 40h72M14 61h72" stroke="#3b1d08" stroke-width="3"/>'}];
const css=document.createElement('style');css.textContent='#formes{flex-direction:column;gap:10px;padding:56px 10px 12px;background:#0b2a4a;color:#fff;font:800 20px system-ui;text-align:center}#formes .fobj{width:min(46vw,190px);aspect-ratio:1;background:#fff;border-radius:26px;border:0;box-shadow:0 6px 0 #0004;padding:10px;cursor:pointer}#formes .fobj svg{width:100%;height:100%}#formes .fobj.sel{outline:6px solid #ffd54a}#formes .frow{display:flex;gap:10px;width:min(96vw,640px);justify-content:center}#formes .fsh{flex:1;max-width:200px;border:0;border-radius:24px;padding:10px 4px;color:#fff;font:900 18px system-ui;box-shadow:0 6px 0 #0004;cursor:pointer}#formes .fsh svg{width:min(18vw,80px);display:block;margin:0 auto 4px}#formes .fsh.no{animation:fno .4s}@keyframes fno{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}#formes .fobj.done{opacity:.25;pointer-events:none}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='formes';
scr.innerHTML='<button class="say" id="fsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="fmsg" style="min-height:28px">Touche un objet</div><button class="fobj" id="fobj"></button><div class="frow" id="fsh"></div><div id="fprog" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__fm=()=>st;
function svg(inner){return '<svg viewBox="0 0 100 100">'+inner+'</svg>'}
function start(){
  const by=k=>shuf(O.filter(o=>o.k===k));
  const items=shuf([].concat(by('cercle').slice(0,2),by('triangle').slice(0,2),by('rectangle').slice(0,2)));
  st={items,i:0,fail:false,sel:false};
  const row=$('#fsh');row.innerHTML='';
  Object.keys(SH).forEach(k=>{const b=document.createElement('button');b.className='fsh';b.dataset.k=k;b.style.background=SH[k].col;b.innerHTML=svg(SH[k].svg)+SH[k].n;b.onclick=()=>pickShape(k,b);row.append(b)});
  next();
}
function next(){
  if(st.i>=st.items.length){$('#fobj').style.display='none';$('#fmsg').textContent='🎉 Bravo Zakaria !';$('#fprog').textContent='⭐⭐⭐';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
  const o=st.items[st.i];st.fail=false;st.sel=false;
  const b=$('#fobj');b.style.display='';b.className='fobj';b.innerHTML=svg(o.svg);
  $('#fmsg').textContent='Touche l’objet : '+o.n;$('#fprog').textContent='●'.repeat(st.i)+'○'.repeat(st.items.length-st.i);
  b.onclick=()=>{st.sel=true;b.classList.add('sel');tts(o.say);$('#fmsg').textContent='Quelle forme ? 👇'};
  tts(o.say+'. Quelle forme ?');
}
document.getElementById('fsay').onclick=()=>{const o=st&&st.items[st.i];if(o)tts(o.say+'. Quelle forme ?')};
function pickShape(k,btn){
  const o=st.items[st.i];if(!o)return;
  if(k===o.k){
    if(!st.fail){S.stars++;save()}
    tts(o.say+' est un '+SH[k].n+' !');const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1400);
    $('#fobj').classList.add('done');st.i++;setTimeout(next,2800);
  }else{
    st.fail=true;btn.classList.add('no');setTimeout(()=>btn.classList.remove('no'),500);
    const p=pick(OOPS);papa(p[0],p[1]);
  }
}
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🔺🟠🟦</div>Les formes';b.onclick=()=>{show('formes','univers');start()};g.append(b)}
})();

/* Compter : "Où y en a-t-il le plus ?" et "Combien de doigts ?" (dessins originaux) */
(function(){
const ITEMS=[
{n:'pommes',svg:'<circle cx="50" cy="56" r="30" fill="#e8453c"/><path d="M50 28c0-10 6-14 12-16" stroke="#5a3410" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="22" rx="9" ry="5" fill="#3dbb6e"/>'},
{n:'étoiles',svg:'<polygon points="50,8 61,38 92,38 67,57 76,88 50,70 24,88 33,57 8,38 39,38" fill="#ffd54a" stroke="#c99a00" stroke-width="4" stroke-linejoin="round"/>'},
{n:'ballons',svg:'<ellipse cx="50" cy="42" rx="26" ry="32" fill="#3d8bff"/><path d="M50 74l-5 8h10z" fill="#3d8bff"/><path d="M50 82c-8 6 8 8 0 14" stroke="#555" stroke-width="3" fill="none"/>'},
{n:'poissons',svg:'<ellipse cx="44" cy="50" rx="30" ry="20" fill="#ff8a3d"/><polygon points="70,50 94,30 94,70" fill="#ff8a3d"/><circle cx="32" cy="44" r="4" fill="#222"/>'},
{n:'fleurs',svg:'<g fill="#ff6fa8"><circle cx="50" cy="26" r="14"/><circle cx="74" cy="50" r="14"/><circle cx="50" cy="74" r="14"/><circle cx="26" cy="50" r="14"/></g><circle cx="50" cy="50" r="12" fill="#ffd54a"/>'},
{n:'voitures',svg:'<rect x="8" y="46" width="84" height="30" rx="8" fill="#3dbb6e"/><path d="M26 46l10-18h28l10 18z" fill="#6fd0ff"/><circle cx="28" cy="78" r="9" fill="#222"/><circle cx="72" cy="78" r="9" fill="#222"/>'}];
const FING=[[26,60,-18],[38,48,-6],[50,44,0],[62,48,6],[74,62,18]];
function hand(n){let s='<rect x="26" y="62" width="52" height="34" rx="14" fill="#f2b98d"/>';
 const f=[[28,16,34],[42,10,40],[56,10,40],[70,16,34]];
 f.forEach((p,i)=>{s+='<rect x="'+p[0]+'" y="'+(i<Math.min(n,4)?p[1]:48)+'" width="12" height="'+(i<Math.min(n,4)?p[2]+20:14)+'" rx="6" fill="#f2b98d" stroke="#c98a5e" stroke-width="2"/>'});
 s+='<rect x="'+(n>=5?8:34)+'" y="'+(n>=5?46:58)+'" width="12" height="'+(n>=5?34:14)+'" rx="6" fill="#f2b98d" stroke="#c98a5e" stroke-width="2" transform="rotate(-35 '+(n>=5?14:40)+' 70)"/>';
 return '<svg viewBox="0 0 100 100">'+s+'</svg>'}
function hands(n){return n<=5?hand(n):hand(5)+hand(n-5)}
const css=document.createElement('style');css.textContent='#compter{flex-direction:column;gap:10px;padding:56px 10px 12px;background:#2a1b5c;color:#fff;font:800 22px system-ui;text-align:center}#compter .cg{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-content:center;background:#fff;border-radius:26px;border:0;box-shadow:0 6px 0 #0004;padding:10px;width:min(44vw,200px);height:min(44vw,200px);cursor:pointer}#compter .cg svg{width:34%;height:34%}#compter .row{display:flex;gap:14px;justify-content:center}#compter .cg.no{animation:cshake .4s}#compter .cg.yes{outline:7px solid #3ddc84}#compter .hh{display:flex;gap:6px;background:#fff;border-radius:26px;padding:10px;width:min(90vw,380px);height:150px;justify-content:center}#compter .hh svg{height:100%;width:auto}#compter .nb{width:92px;height:92px;border-radius:50%;border:0;background:#ff8a3d;color:#fff;font:900 46px system-ui;box-shadow:0 6px 0 #0004}#compter .nb.no{animation:cshake .4s;background:#d9534f}#compter .nb.yes{background:#2fae6a}@keyframes cshake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='compter';
scr.innerHTML='<button class="say" id="csay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="cmsg" style="min-height:30px"></div><div id="cbody"></div><div id="cprog" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__cp=()=>st;
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function start(){st={i:0,tot:6,fail:false,mode:'plus'};next()}
function grp(it,k){const d=document.createElement('button');d.className='cg';d.innerHTML=('<svg viewBox="0 0 100 100">'+it.svg+'</svg>').repeat(k);return d}
function next(){
 if(st.i>=st.tot){$('#cbody').innerHTML='';$('#cmsg').textContent='🎉 Bravo Zakaria !';$('#cprog').textContent='⭐⭐⭐';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;st.mode=st.i%2?'doigts':'plus';$('#cprog').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);
 const body=$('#cbody');body.innerHTML='';
 if(st.mode==='plus'){
  const it=ITEMS[R(0,ITEMS.length-1)],a=R(2,6);let b=R(2,6);if(b===a)b=a<6?a+1:a-1;
  st.q='Touche le groupe où il y a le plus de '+it.n;st.ans=a>b?0:1;
  const row=document.createElement('div');row.className='row';const g1=grp(it,a),g2=grp(it,b);[g1,g2].forEach((g,k)=>{g.onclick=()=>ans(k===st.ans,g,k===st.ans?g:[g1,g2][st.ans]);row.append(g)});body.append(row);
 }else{
  const n=R(1,10);let ch=[n];while(ch.length<3){const c=R(1,10);if(ch.indexOf(c)<0)ch.push(c)}ch=shuf(ch);
  st.q='Combien de doigts ?';st.ans=n;
  const h=document.createElement('div');h.className='hh';h.innerHTML=hands(n);body.append(h);
  const row=document.createElement('div');row.className='row';row.style.marginTop='14px';
  ch.forEach(c=>{const b=document.createElement('button');b.className='nb';b.textContent=c;b.onclick=()=>{tts(String(c));ans(c===n,b,null)};row.append(b)});body.append(row);
 }
 $('#cmsg').textContent=st.q;tts(st.q);
}
function ans(ok,el){
 if(ok){el.classList.add('yes');if(!st.fail){S.stars++;save()}
  const t=st.mode==='doigts'?'Oui ! '+st.ans+' doigts !':'Bravo !';tts(t);const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1200);st.i++;setTimeout(next,2600)}
 else{st.fail=true;el.classList.add('no');setTimeout(()=>el.classList.remove('no'),500);const p=pick(OOPS);papa(p[0],p[1])}
}
document.getElementById('csay').onclick=()=>{if(st)tts(st.q)};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🍎🖐️</div>Compter';b.onclick=()=>{show('compter','univers');start()};g.append(b)}
})();

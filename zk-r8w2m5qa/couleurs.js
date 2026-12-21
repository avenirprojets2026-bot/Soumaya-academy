/* Couleurs : "Colorie l'animal" et "Copie le modele" (dessins originaux) */
(function(){
const COL={rouge:'#e8453c',jaune:'#ffd54a',vert:'#3dbb6e',bleu:'#3d8bff',rose:'#ff6fa8',orange:'#ff8a3d'};
const AN=[
{n:'le poisson',svg:'<ellipse id="f" cx="44" cy="50" rx="32" ry="22"/><polygon id="g" points="70,50 94,28 94,72"/><circle cx="30" cy="44" r="4" fill="#222"/>',ids:['f','g']},
{n:'l’escargot',svg:'<circle id="f" cx="46" cy="44" r="26"/><path id="g" d="M10 80h70c10 0 12-10 8-22l-4-18c-4 8-4 14-14 14H20c-8 0-14 12-6 26z"/><circle cx="46" cy="44" r="10" fill="none" stroke="#222" stroke-width="3"/>',ids:['f','g']},
{n:'l’oiseau',svg:'<ellipse id="f" cx="46" cy="56" rx="30" ry="22"/><circle id="g" cx="72" cy="36" r="15"/><polygon points="84,34 98,40 84,44" fill="#ff8a3d"/><circle cx="76" cy="33" r="3" fill="#222"/>',ids:['f','g']},
{n:'la tortue',svg:'<path id="f" d="M14 66a36 34 0 0 1 72 0z"/><circle id="g" cx="90" cy="60" r="10"/><rect x="22" y="66" width="10" height="14" rx="4" fill="#555"/><rect x="62" y="66" width="10" height="14" rx="4" fill="#555"/><circle cx="93" cy="57" r="2.5" fill="#222"/>',ids:['f','g']}];
const PIX=[
{n:'le cœur',g:['.....','rr.rr','rrrrr','.rrr.','..r..'.replace('..r..','..r..')]},
{n:'la maison',g:['..r..','.rrr.','yyyyy','yy.yy','yy.yy']},
{n:'le sapin',g:['..v..','.vvv.','vvvvv','..m..','..m..']}];
const PC={r:'rouge',y:'jaune',v:'vert',m:'orange'};
const PH={r:COL.rouge,y:COL.jaune,v:COL.vert,m:'#a8641a'};
const css=document.createElement('style');css.textContent='#couleurs{flex-direction:column;gap:10px;padding:56px 10px 12px;background:#1f6f4a;color:#fff;font:800 22px system-ui;text-align:center}#couleurs .pal{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#couleurs .sw{width:62px;height:62px;border-radius:50%;border:5px solid #fff;box-shadow:0 5px 0 #0004}#couleurs .sw.sel{outline:6px solid #ffd54a;transform:scale(1.1)}#couleurs .an{width:min(60vw,240px);background:#fff;border-radius:28px;padding:10px;border:0;box-shadow:0 6px 0 #0004;margin:0 auto}#couleurs .an svg{width:100%}#couleurs .an.no{animation:cshake .4s}.pgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;background:#555;padding:3px;border-radius:10px;width:min(44vw,170px);margin:0 auto}.pgrid i{aspect-ratio:1;background:#fff;display:block;border:0}.pgrid button.pc{aspect-ratio:1;background:#fff;border:0;padding:0}#couleurs .prow{display:flex;gap:16px;justify-content:center;align-items:flex-start}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='couleurs';
scr.innerHTML='<button class="say" id="osay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="omsg" style="min-height:56px"></div><div id="obody"></div><div class="pal" id="opal"></div><div id="oprog" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__co=()=>st;
const R=n=>Math.floor(Math.random()*n);
function start(){st={i:0,tot:6,fail:false,cur:null};next()}
function pal(keys){const p=$('#opal');p.innerHTML='';keys.forEach(k=>{const b=document.createElement('button');b.className='sw';b.dataset.k=k;b.style.background=COL[k]||PH[k];b.onclick=()=>{st.cur=k;[...p.children].forEach(x=>x.classList.toggle('sel',x===b));if(COL[k])tts(k)};p.append(b)})}
function next(){
 if(st.i>=st.tot){$('#obody').innerHTML='';$('#opal').innerHTML='';$('#omsg').textContent='🎉 Bravo Zakaria !';$('#oprog').textContent='⭐⭐⭐';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;st.cur=null;$('#oprog').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);
 if(st.i%2===0)animal();else pixel();
 tts(st.q);
}
function animal(){
 const a=AN[R(AN.length)],ck=Object.keys(COL),c=ck[R(ck.length)];
 st.q='Colorie '+a.n+' en '+c;$('#omsg').textContent=st.q;
 const b=document.createElement('button');b.className='an';b.innerHTML='<svg viewBox="0 0 100 100"><g fill="#fff" stroke="#333" stroke-width="3">'+a.svg+'</g></svg>';
 $('#obody').innerHTML='';$('#obody').append(b);pal(ck);
 b.onclick=()=>{if(!st.cur){tts('Choisis une couleur');return}
  if(st.cur===c){b.querySelectorAll('#f,#g').forEach(e=>e.setAttribute('fill',COL[c]));tts('Bravo ! '+a.n+' est '+(c));if(!st.fail){S.stars++;save()}const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1200);st.i++;setTimeout(next,2600)}
  else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};
}
function pixel(){
 const m=PIX[R(PIX.length)];st.q='Copie le modèle : '+m.n;$('#omsg').textContent=st.q;
 const body=$('#obody');body.innerHTML='';
 const mk=(g,play)=>{const d=document.createElement('div');d.className='pgrid';g.forEach((row,y)=>[...row].forEach((ch,x)=>{const c=document.createElement(play?'button':'i');if(play)c.className='pc';else if(ch!=='.')c.style.background=PH[ch];d.append(c);if(play)c.onclick=()=>{if(!st.cur){tts('Choisis une couleur');return}c.style.background=PH[st.cur];c.dataset.v=st.cur;chk()}}));return d};
 const wrap=document.createElement('div');wrap.className='prow';const mw=document.createElement('div');mw.innerHTML='<div>Modèle</div>';mw.append(mk(m.g,false));const pw=document.createElement('div');pw.innerHTML='<div>À toi</div>';const pg=mk(m.g,true);pw.append(pg);wrap.append(mw,pw);body.append(wrap);
 const used=[...new Set(m.g.join('').replace(/\./g,''))];pal(used);
 function chk(){const cells=[...pg.children];let ok=true;m.g.forEach((row,y)=>[...row].forEach((ch,x)=>{const v=cells[y*5+x].dataset.v;if((ch==='.'&&v)||(ch!=='.'&&v!==ch))ok=false;if(ch!=='.'&&!v)ok=false}));
  if(ok){tts('Bravo ! Tu as copié '+m.n);S.stars++;save();const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1200);st.i++;setTimeout(next,2800)}}
}
document.getElementById('osay').onclick=()=>{if(st)tts(st.q)};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🎨🐢</div>Couleurs';b.onclick=()=>{show('couleurs','univers');start()};g.append(b)}
})();

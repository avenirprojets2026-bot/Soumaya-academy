/* Trace la lettre (code original) */
(function(){
function arc(cx,cy,r,a0,a1,n){const o=[];for(let k=0;k<=n;k++){const a=(a0+(a1-a0)*k/n)*Math.PI/180;o.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return o}
function ln(x0,y0,x1,y1,n){const o=[];for(let k=0;k<=n;k++)o.push([x0+(x1-x0)*k/n,y0+(y1-y0)*k/n]);return o}
const L={
c:arc(50,60,28,-40,-320,30),
o:arc(50,60,28,-90,-450,36),
a:arc(50,60,28,-45,-360,30).concat(ln(78,60,78,90,8)),
d:arc(50,60,28,-45,-360,30).concat(ln(78,60,78,12,12)),
l:ln(50,10,50,90,20),
i:ln(50,38,50,90,14),
t:ln(50,10,50,86,18).concat(ln(50,86,50,86,1)),
u:ln(25,38,25,66,8).concat(arc(50,66,25,180,0,18),ln(75,66,75,38,8)),
e:ln(22,60,78,60,12).concat(arc(50,60,28,0,-320,32)),
n:ln(28,38,28,88,10).concat(ln(28,88,28,58,6),arc(50,58,22,180,360,16),ln(72,58,72,88,8))
};
const keys=['c','o','a','d','l','i','u','e','t','n'];
const css=document.createElement('style');css.textContent='#trc{flex-direction:column;gap:12px;padding:56px 10px 12px;background:linear-gradient(#7fd18b,#3fa060);color:#222;font:800 22px system-ui;text-align:center;align-items:center}#trc .bd{width:min(86vw,330px);height:min(86vw,330px);background:#fff;border-radius:26px;box-shadow:0 6px 0 #0004;touch-action:none;user-select:none;-webkit-user-select:none}#trc svg{width:100%;height:100%;display:block}#trc .sel{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:380px}#trc .sel button{width:40px;height:40px;border:0;border-radius:12px;font:900 22px system-ui;background:#fff}#trc .sel button.on{background:#ffd34d}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='trc';
scr.innerHTML='<button class="say" id="trsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="trmsg">Suis le chemin avec ton doigt</div><div class="bd" id="trbd"></div><div class="sel" id="trsel"></div>';
document.body.append(scr);
let st=null;window.__tr=()=>st;
function pts(k){return L[k]}
let tm=0;function load(k){clearTimeout(tm);st={k:k,p:L[k],i:0,down:false,done:false};
 document.querySelectorAll('#trsel button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 const P=st.p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
 $('#trbd').innerHTML='<svg viewBox="0 0 100 100"><polyline points="'+P+'" fill="none" stroke="#dfe6ee" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+P+'" fill="none" stroke="#f3a6c8" stroke-width="1.2" stroke-dasharray="2 3"/><polyline id="trpa" points="" fill="none" stroke="#2b7de9" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle id="trst" cx="'+st.p[0][0]+'" cy="'+st.p[0][1]+'" r="6" fill="#4caf50" stroke="#fff" stroke-width="2"/><text x="'+st.p[0][0]+'" y="'+(st.p[0][1]+2.2)+'" font-size="7" text-anchor="middle" fill="#fff" font-weight="900">1</text></svg>';
 $('#trmsg').textContent='Suis le chemin avec ton doigt';say()}
function say(){tts('Trace la lettre '+st.k+'.')}
function upd(){const s=st.p.slice(0,st.i+1).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');$('#trpa').setAttribute('points',s)}
function pos(e){const r=$('#trbd').getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]}
function move(e){if(!st||!st.down||st.done)return;const q=pos(e);let g=0;
 while(st.i<st.p.length-1&&g<6){const n=st.p[st.i+1];if(Math.hypot(n[0]-q[0],n[1]-q[1])<13){st.i++;g++}else break}
 upd();$('#trst').setAttribute('cx',st.p[st.i][0]);$('#trst').setAttribute('cy',st.p[st.i][1]);
 if(st.i>=st.p.length-1){st.done=true;$('#trpa').setAttribute('stroke','#f2b705');S.stars+=2;save();$('#trmsg').textContent='Bravo Zakaria ! 🎉';tts('Bravo ! La lettre '+st.k);const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),2200);tm=setTimeout(()=>{const n=keys[(keys.indexOf(st.k)+1)%keys.length];load(n)},4500)}}
document.addEventListener('DOMContentLoaded',()=>{});
const bd=$('#trbd');bd.addEventListener('pointerdown',e=>{if(st){st.down=true;bd.setPointerCapture&&bd.setPointerCapture(e.pointerId);move(e)}});bd.addEventListener('pointermove',move);['pointerup','pointercancel'].forEach(n=>bd.addEventListener(n,()=>{if(st)st.down=false}));
keys.forEach(k=>{const b=document.createElement('button');b.dataset.k=k;b.textContent=k;b.onclick=()=>load(k);$('#trsel').append(b)});
$('#trsay').onclick=()=>{if(st)say()};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">✏️🔤</div>Trace la lettre';b.onclick=()=>{show('trc','univers');load('c')};g.append(b)}
})();

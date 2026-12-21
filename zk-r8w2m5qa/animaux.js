/* Animaux : terrestre ou aquatique ? / qui mange quoi ? (emojis systeme, code original) */
(function(){
const TA=[['🦘','le kangourou',0],['🐍','le serpent',0],['🐘','l’éléphant',0],['🦁','le lion',0],['🐄','la vache',0],['🦈','le requin',1],['🦀','le crabe',1],['🐋','la baleine',1],['🐙','la pieuvre',1],['🐟','le poisson',1]];
const EAT=[['🐇','le lapin','🥕','la carotte'],['🐭','la souris','🧀','le fromage'],['🐒','le singe','🍌','la banane'],['🐧','le pingouin','🐟','le poisson'],['🐝','l’abeille','🌸','la fleur'],['🐄','la vache','🌿','l’herbe'],['🐶','le chien','🦴','l’os']];
const css=document.createElement('style');css.textContent='#animaux{flex-direction:column;gap:12px;padding:56px 10px 12px;background:#0b5f8a;color:#fff;font:800 22px system-ui;text-align:center}#animaux .em{font-size:96px;background:#fff;border-radius:28px;width:150px;height:150px;line-height:150px;margin:0 auto;box-shadow:0 6px 0 #0004}#animaux .two{display:flex;gap:10px;justify-content:center;width:min(96vw,440px);margin:0 auto}#animaux .ch{flex:1;border:0;border-radius:22px;padding:14px 4px;font:900 22px system-ui;color:#fff;background:#3d8bff;box-shadow:0 6px 0 #0004}#animaux .ch.t{background:#3dbb6e}#animaux .ch.big{font-size:54px;padding:10px 0;background:#fff;color:#000}#animaux .ch.no{animation:cshake .4s;background:#d9534f}#animaux .ch.yes{background:#2fae6a}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='animaux';
scr.innerHTML='<button class="say" id="asay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="amsg" style="min-height:60px"></div><div id="abody"></div><div id="aprog" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__an=()=>st;
const R=n=>Math.floor(Math.random()*n);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function start(){st={i:0,tot:6,fail:false};next()}
function next(){
 if(st.i>=st.tot){$('#abody').innerHTML='';$('#amsg').textContent='🎉 Bravo Zakaria !';$('#aprog').textContent='⭐⭐⭐';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;$('#aprog').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);const body=$('#abody');body.innerHTML='';
 const row=document.createElement('div');row.className='two';let ok;
 if(st.i%2===0){const a=TA[R(TA.length)];st.q=cap(a[1])+' vit sur la terre ou dans l’eau ?';st.say=cap(a[1])+' est un animal '+(a[2]?'aquatique':'terrestre')+' !';
  body.innerHTML='<div class="em">'+a[0]+'</div>';
  [['Terre 🌍',0,'t'],['Eau 🌊',1,'']].forEach(o=>{const b=document.createElement('button');b.className='ch '+o[2];b.textContent=o[0];b.onclick=()=>pickA(o[1]===a[2],b);row.append(b)});body.append(row)}
 else{const e=EAT[R(EAT.length)];st.q=cap(e[1])+' : qu’est-ce qu’il mange ou aime ?';st.say=cap(e[1])+' aime '+e[3]+' !';
  body.innerHTML='<div class="em">'+e[0]+'</div>';
  const others=EAT.filter(x=>x[2]!==e[2]).sort(()=>Math.random()-.5).slice(0,2);
  [e].concat(others).sort(()=>Math.random()-.5).forEach(o=>{const b=document.createElement('button');b.className='ch big';b.textContent=o[2];b.onclick=()=>{tts(o[3]);pickA(o[2]===e[2],b)};row.append(b)});body.append(row)}
 $('#amsg').textContent=st.q;tts(st.q);
}
function pickA(ok,b){
 if(ok){b.classList.add('yes');if(!st.fail){S.stars++;save()}tts(st.say);const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1500);st.i++;setTimeout(next,3000)}
 else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}
}
document.getElementById('asay').onclick=()=>{if(st)tts(st.q)};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🦘🐋</div>Les animaux';b.onclick=()=>{show('animaux','univers');start()};g.append(b)}
})();

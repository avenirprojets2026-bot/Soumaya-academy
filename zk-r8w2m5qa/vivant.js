/* Vivant ou non vivant ? (code original, emojis systeme) */
(function(){
const V=[['🐊','Un crocodile',1],['🌳','Un arbre',1],['🐱','Un chat',1],['🌻','Une fleur',1],['🐟','Un poisson',1],['🐝','Une abeille',1],['🐶','Un chien',1],['🦋','Un papillon',1],['👞','Des chaussures',0],['🪨','Des cailloux',0],['🤖','Un robot',0],['🚗','Une voiture',0],['⚽','Un ballon',0],['🪑','Une chaise',0],['📖','Un livre',0],['🧸','Un nounours',0]];
const css=document.createElement('style');css.textContent='#viv{flex-direction:column;gap:14px;padding:56px 10px 12px;background:#2f8f4e;color:#fff;font:800 22px system-ui;text-align:center;align-items:center}#viv .em{font-size:100px;line-height:150px;background:#fff;border-radius:30px;width:170px;height:150px;box-shadow:0 6px 0 #0004}#viv .nm{font:900 34px system-ui;background:#fff;color:#222;border-radius:18px;padding:8px 22px}#viv .two{display:flex;gap:10px;width:min(96vw,440px)}#viv .ch{flex:1;border:0;border-radius:22px;padding:18px 4px;font:900 26px system-ui;color:#222;background:#fff;box-shadow:0 6px 0 #0004}#viv .ch.no{animation:cshake .4s;background:#f8c8c4}#viv .ch.yes{background:#9ff0b8}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='viv';
scr.innerHTML='<button class="say" id="vvsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="vvmsg" style="min-height:30px">Vivant ou non vivant ?</div><div class="em" id="vvem"></div><div class="nm" id="vvnm"></div><div class="two" id="vvch"></div><div id="vvpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__vv=()=>st;
function start(){st={q:shuf(V.slice()).slice(0,8),i:0,fail:false};next()}
function next(){if(st.i>=st.q.length){$('#vvem').textContent='🎉';$('#vvnm').textContent='Bravo Zakaria !';$('#vvch').innerHTML='';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;const q=st.q[st.i];$('#vvem').textContent=q[0];$('#vvnm').textContent=q[1];$('#vvpr').textContent='●'.repeat(st.i)+'○'.repeat(st.q.length-st.i);
 const row=$('#vvch');row.innerHTML='';[['Vivant 🌱',1],['Non vivant 🧱',0]].forEach(o=>{const b=document.createElement('button');b.className='ch';b.textContent=o[0];b.onclick=()=>{
  if(o[1]===q[2]){b.classList.add('yes');if(!st.fail){S.stars++;save()}tts(q[1]+(q[2]?', c’est vivant !':', ce n’est pas vivant !'));const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),2200);st.i++;setTimeout(next,3800)}
  else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};row.append(b)});
 tts(q[1]+'. Vivant ou non vivant ?')}
$('#vvsay').onclick=()=>{if(st)tts(st.q[st.i][1]+'. Vivant ou non vivant ?')};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🌳🤖</div>Vivant ou pas ?';b.onclick=()=>{show('viv','univers');start()};g.append(b)}
})();

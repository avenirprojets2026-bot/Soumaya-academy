/* Domestique ou sauvage ? (code original, emojis systeme) */
(function(){
const A=[['🐱','Un chat',1],['🐶','Un chien',1],['🐰','Un lapin',1],['🐄','Une vache',1],['🐴','Un cheval',1],['🐑','Un mouton',1],['🐔','Une poule',1],['🦆','Un canard',1],['🦍','Un gorille',0],['🐯','Un tigre',0],['🦓','Un zèbre',0],['🐘','Un éléphant',0],['🦁','Un lion',0],['🐻','Un ours',0],['🐺','Un loup',0],['🦊','Un renard',0]];
const css=document.createElement('style');css.textContent='#sau{flex-direction:column;gap:14px;padding:56px 10px 12px;background:linear-gradient(#6fc3ff,#5fbf5f);color:#222;font:800 22px system-ui;text-align:center;align-items:center}#sau .em{font-size:100px;line-height:150px;background:#fff;border-radius:30px;width:170px;height:150px;box-shadow:0 6px 0 #0004}#sau .nm{font:900 32px system-ui;background:#fff;border-radius:18px;padding:8px 22px}#sau .two{display:flex;gap:10px;width:min(96vw,440px)}#sau .ch{flex:1;border:0;border-radius:22px;padding:18px 4px;font:900 24px system-ui;color:#fff;background:#d0642b;box-shadow:0 6px 0 #0004}#sau .ch.s{background:#2e7d4f}#sau .ch.no{animation:cshake .4s;background:#d9534f}#sau .ch.yes{outline:6px solid #fff}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='sau';
scr.innerHTML='<button class="say" id="sasay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="samsg" style="min-height:30px">Domestique ou sauvage ?</div><div class="em" id="saem"></div><div class="nm" id="sanm"></div><div class="two" id="sach"></div><div id="sapr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__sa=()=>st;
function start(){st={q:shuf(A.slice()).slice(0,8),i:0,fail:false};next()}
function next(){if(st.i>=st.q.length){$('#saem').textContent='🎉';$('#sanm').textContent='Bravo Zakaria !';$('#sach').innerHTML='';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;const q=st.q[st.i];$('#saem').textContent=q[0];$('#sanm').textContent=q[1];$('#sapr').textContent='●'.repeat(st.i)+'○'.repeat(st.q.length-st.i);
 const row=$('#sach');row.innerHTML='';[['Domestique 🏡',1,''],['Sauvage 🌴',0,'s']].forEach(o=>{const b=document.createElement('button');b.className='ch '+o[2];b.textContent=o[0];b.onclick=()=>{
  if(o[1]===q[2]){b.classList.add('yes');if(!st.fail){S.stars++;save()}tts(q[1]+(q[2]?', c’est un animal domestique !':', c’est un animal sauvage !'));const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),2400);st.i++;setTimeout(next,4000)}
  else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};row.append(b)});
 tts(q[1]+'. Domestique ou sauvage ?')}
$('#sasay').onclick=()=>{if(st)tts(st.q[st.i][1]+'. Domestique ou sauvage ?')};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🐶🦁</div>Domestique ou sauvage';b.onclick=()=>{show('sau','univers');start()};g.append(b)}
})();

/* Un, une ou des ? (code et dessins originaux) */
(function(){
const N=[['🎈','ballon','un'],['🍎','pomme','une'],['🌸','fleurs','des'],['🐱','chat','un'],['🚗','voiture','une'],['👟','chaussures','des'],['✈️','avion','un'],['🏠','maison','une'],['🐦','oiseaux','des'],['🎂','gâteau','un'],['🍌','banane','une'],['✏️','crayons','des']];
const css=document.createElement('style');css.textContent='#art{flex-direction:column;gap:14px;padding:56px 10px 12px;background:#f7b6a0;color:#222;font:800 22px system-ui;text-align:center;align-items:center}#art .em{font-size:84px;line-height:130px;background:#fff;border-radius:30px;min-width:160px;height:130px;padding:0 14px;box-shadow:0 6px 0 #0003}#art .bd{background:#fde6c8;border:6px solid #e0752d;border-radius:20px;padding:18px 20px;font:900 38px system-ui;width:min(92vw,440px)}#art .bd b{color:#1fa64a}#art .two{display:flex;gap:10px;width:min(96vw,440px)}#art .ch{flex:1;border:0;border-radius:22px;padding:18px 4px;font:900 30px system-ui;color:#fff;background:#d0642b;box-shadow:0 6px 0 #0004}#art .ch.no{animation:cshake .4s;background:#d9534f}#art .ch.yes{background:#2fae6a}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='art';
scr.innerHTML='<button class="say" id="arsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div class="em" id="arem"></div><div class="bd" id="arbd"></div><div class="two" id="arch"></div><div id="arpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__ar=()=>st;
const full=q=>(q[2]==='un'?'Un ':q[2]==='une'?'Une ':'Des ')+q[1]+'.';
function start(){st={q:shuf(N.slice()).slice(0,6),i:0,fail:false};next()}
function next(){if(st.i>=st.q.length){$('#arem').textContent='🎉';$('#arbd').textContent='Bravo Zakaria !';$('#arch').innerHTML='';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;const q=st.q[st.i];$('#arem').textContent=q[2]==='des'?q[0]+q[0]+q[0]:q[0];$('#arbd').textContent='… '+q[1]+'.';$('#arpr').textContent='●'.repeat(st.i)+'○'.repeat(st.q.length-st.i);
 const row=$('#arch');row.innerHTML='';['un','une','des'].forEach(w=>{const b=document.createElement('button');b.className='ch';b.textContent=w.charAt(0).toUpperCase()+w.slice(1);b.onclick=()=>{
  if(w===q[2]){b.classList.add('yes');$('#arbd').innerHTML='<b>'+full(q).split(' ')[0]+'</b> '+q[1]+'.';if(!st.fail){S.stars++;save()}tts(full(q));const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1400);st.i++;setTimeout(next,3000)}
  else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};row.append(b)});
 tts('Un, une ou des ? '+q[1])}
$('#arsay').onclick=()=>{if(st)tts('Un, une ou des ? '+st.q[st.i][1])};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🎈🍎</div>Un, une, des';b.onclick=()=>{show('art','univers');start()};g.append(b)}
})();

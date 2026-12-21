/* Combien y en a-t-il ? jusqu'a 10 (code original, emojis systeme) */
(function(){
const E=['🍎','🍋','🍐','🍉','🍏','🍓','⭐','🐟','🎈','🌸'];
const css=document.createElement('style');css.textContent='#cmb{flex-direction:column;gap:14px;padding:56px 10px 12px;background:#ffd98a;color:#222;font:800 22px system-ui;text-align:center;align-items:center}#cmb .fr{background:#fff;border:8px solid #e8452f;border-radius:24px;width:min(92vw,400px);min-height:210px;padding:14px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-content:center;font-size:52px;line-height:62px}#cmb .two{display:flex;gap:10px;width:min(96vw,420px)}#cmb .ch{flex:1;border:0;border-radius:22px;padding:14px 0;font:900 56px system-ui;color:#e8452f;background:#fff;border:6px solid #e8452f;box-shadow:0 6px 0 #0004}#cmb .ch.no{animation:cshake .4s;background:#f8c8c4}#cmb .ch.yes{background:#9ff0b8}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='cmb';
scr.innerHTML='<button class="say" id="cbsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="cbmsg" style="min-height:30px">Combien y en a-t-il ?</div><div class="fr" id="cbfr"></div><div class="two" id="cbch"></div><div id="cbpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__cb=()=>st;
function start(){st={i:0,tot:6,fail:false};next()}
function next(){if(st.i>=st.tot){$('#cbfr').innerHTML='<span style="font-size:90px">🎉</span>';$('#cbch').innerHTML='';$('#cbmsg').textContent='Bravo Zakaria !';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;const n=2+Math.floor(Math.random()*9),e=pick(E);st.n=n;$('#cbfr').textContent=e.repeat(n);$('#cbmsg').textContent='Combien y en a-t-il ?';$('#cbpr').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);
 const o=new Set([n]);while(o.size<3){const v=1+Math.floor(Math.random()*10);if(Math.abs(v-n)<=3)o.add(v)}
 const row=$('#cbch');row.innerHTML='';shuf([...o]).forEach(v=>{const b=document.createElement('button');b.className='ch';b.textContent=v;b.onclick=()=>{tts(NW[v]);
  if(v===n){b.classList.add('yes');if(!st.fail){S.stars++;save()}setTimeout(()=>tts(NW[n]),700);const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),2200);st.i++;setTimeout(next,3600)}
  else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);setTimeout(()=>papa(p[0],p[1]),700)}};row.append(b)});
 tts('Combien y en a-t-il ?')}
$('#cbsay').onclick=()=>tts('Combien y en a-t-il ?');
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🍎🍎🍎</div>Combien ?';b.onclick=()=>{show('cmb','univers');start()};g.append(b)}
})();

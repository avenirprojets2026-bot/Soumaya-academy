/* Bowling des couleurs + objet de la bonne couleur (code et dessins originaux) */
(function(){
const C=[['Rouge','#e0242b'],['Bleu','#1f4fd8'],['Vert','#1fa64a'],['Jaune','#f6d51f'],['Orange','#f28a1c'],['Rose','#f78fc0'],['Violet','#8a3fd1'],['Noir','#222'],['Blanc','#f3f3f3'],['Gris','#8a8f98'],['Marron','#8b5a2b']];
const css=document.createElement('style');css.textContent='#bwl{flex-direction:column;gap:12px;padding:56px 10px 12px;background:linear-gradient(#b48ad6,#e8a05a);color:#fff;font:800 22px system-ui;text-align:center;align-items:center}#bwl .tg{font:900 44px system-ui;background:#fff;border-radius:18px;padding:6px 26px;box-shadow:0 5px 0 #0004}#bwl .pins{font-size:34px;letter-spacing:2px;min-height:200px;width:200px;transition:transform .6s,opacity .6s}#bwl .pins.down{transform:translateY(-60px) rotate(40deg) scale(.6);opacity:.2}#bwl .two{display:flex;gap:14px;justify-content:center;width:min(96vw,440px)}#bwl .it{border:0;border-radius:50%;width:100px;height:100px;box-shadow:0 6px 0 #0004,inset -10px -10px 0 #0003;transition:transform .8s,opacity .8s}#bwl .it.sq{border-radius:24px;width:120px;height:100px;font-size:60px;background:#a77f66}#bwl .it.go{transform:translateY(-200px) scale(.4)}#bwl .it.no{animation:cshake .4s}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='bwl';
scr.innerHTML='<button class="say" id="bwsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div class="tg" id="bwtg"></div><div class="pins" id="bwpn"></div><div class="two" id="bwch"></div><div id="bwpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__bw=()=>st;
const balloon=c=>'<svg viewBox="0 0 60 80" width="70" height="90"><ellipse cx="30" cy="30" rx="24" ry="28" fill="'+c+'"/><path d="M30 58l-5 8h10z" fill="'+c+'"/><path d="M30 66c-6 6 6 8 0 14" stroke="#555" fill="none" stroke-width="2"/><ellipse cx="20" cy="20" rx="6" ry="9" fill="#fff6"/></svg>';
const pin='<svg viewBox="0 0 20 44" width="22" height="48"><ellipse cx="10" cy="26" rx="8" ry="16" fill="#fff" stroke="#bbb"/><circle cx="10" cy="8" r="6" fill="#fff" stroke="#bbb"/><rect x="3" y="14" width="14" height="3" fill="#e0242b"/></svg>';
function pins(){return [1,2,3,4].map(n=>'<div style="display:flex;justify-content:center;gap:6px">'+pin.repeat(n)+'</div>').join('')}
function start(){st={i:0,tot:6,fail:false,lock:false};next()}
function next(){if(st.i>=st.tot){$('#bwtg').textContent='🎉 Bravo Zakaria !';$('#bwpn').innerHTML='';$('#bwch').innerHTML='';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;st.lock=false;const bowl=st.i%2===0,n=bowl?3:2,cs=shuf(C.slice()).slice(0,n),t=cs[0];st.t=t[0];
 const g=$('#bwtg');g.textContent=t[0];g.style.color=t[0]==='Blanc'?'#888':t[1];$('#bwpn').className='pins';$('#bwpn').innerHTML=bowl?pins():'';$('#bwpr').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);
 const row=$('#bwch');row.innerHTML='';shuf(cs).forEach(c=>{const b=document.createElement('button');b.className='it'+(bowl?'':' sq');
  if(bowl){b.style.background='radial-gradient(circle at 35% 30%,#fff8,'+c[1]+' 55%)'}else{b.innerHTML=balloon(c[1])}
  b.onclick=()=>{if(st.lock)return;if(c[0]===t[0]){st.lock=true;b.classList.add('go');if(bowl)setTimeout(()=>$('#bwpn').classList.add('down'),600);if(!st.fail){S.stars++;save()}tts(t[0]+' ! Bravo !');const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1500);st.i++;setTimeout(next,3200)}
   else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};row.append(b)});
 tts('Touche la couleur '+t[0].toLowerCase())}
$('#bwsay').onclick=()=>{if(st)tts('Touche la couleur '+st.t.toLowerCase())};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🎳🎈</div>Bowling des couleurs';b.onclick=()=>{show('bwl','univers');start()};g.append(b)}
})();

/* Observer : solide ou liquide ? / plus grand, plus petit... (dessins et phrases originaux) */
(function(){
const LS=[
{n:'le jus',liq:1,svg:'<path d="M26 18h48l-6 70H32z" fill="#fff" stroke="#555" stroke-width="4"/><path d="M29 40h42l-3 48H32z" fill="#ff9d2e"/>'},
{n:'l’eau',liq:1,svg:'<path d="M26 18h48l-6 70H32z" fill="#fff" stroke="#555" stroke-width="4"/><path d="M29 40h42l-3 48H32z" fill="#6fd0ff"/>'},
{n:'le lait',liq:1,svg:'<path d="M26 18h48l-6 70H32z" fill="#fff" stroke="#555" stroke-width="4"/><path d="M29 40h42l-3 48H32z" fill="#f4f4f4"/>'},
{n:'l’huile',liq:1,svg:'<path d="M40 10h20v16c14 6 20 18 20 34v28H20V60c0-16 6-28 20-34z" fill="#e8b923" stroke="#8a6a00" stroke-width="4"/>'},
{n:'le caillou',liq:0,svg:'<path d="M14 72c-4-24 14-44 36-44s40 16 34 44z" fill="#8a8f98" stroke="#555" stroke-width="4"/>'},
{n:'le livre',liq:0,svg:'<rect x="16" y="14" width="62" height="72" rx="3" fill="#3d8bff" stroke="#1a4a9e" stroke-width="4"/><rect x="26" y="26" width="40" height="14" fill="#fff"/>'},
{n:'le ballon',liq:0,svg:'<circle cx="50" cy="50" r="38" fill="#e8453c" stroke="#7a1d16" stroke-width="4"/><path d="M12 50h76" stroke="#fff" stroke-width="5"/>'},
{n:'la chaise',liq:0,svg:'<rect x="30" y="10" width="14" height="46" fill="#b5763a"/><rect x="30" y="46" width="44" height="12" fill="#b5763a"/><rect x="30" y="58" width="8" height="30" fill="#b5763a"/><rect x="66" y="58" width="8" height="30" fill="#b5763a"/>'}];
const CP=[
['🐘','🐭','L’éléphant est … que la souris.','plus grand','plus petit',0],
['🐢','🐇','La tortue est … que le lapin.','plus lent','plus rapide',0],
['🚂','🚗','Le train est … que la voiture.','plus long','plus court',0],
['🐻','🐱','L’ours est … que le chat.','plus gros','plus mince',0],
['🪨','🪶','La pierre est … que la plume.','plus lourde','plus légère',0],
['🦒','🐶','La girafe est … que le chien.','plus grande','plus petite',0],
['🐅','🐢','Le tigre est … que la tortue.','plus rapide','plus lent',0],
['🐌','🐘','L’escargot est … que l’éléphant.','plus petit','plus grand',0],
['👧','👩','La fille est … que sa maman.','plus jeune','plus vieille',0]];
const css=document.createElement('style');css.textContent='#observer{flex-direction:column;gap:12px;padding:56px 10px 12px;background:#14506b;color:#fff;font:800 22px system-ui;text-align:center}#observer .card{width:min(50vw,200px);aspect-ratio:1;background:#fff;border-radius:28px;margin:0 auto;padding:10px;box-shadow:0 6px 0 #0004}#observer .card svg{width:100%;height:100%}#observer .two{display:flex;gap:12px;justify-content:center;width:min(94vw,420px);margin:0 auto}#observer .ch{flex:1;border:0;border-radius:22px;padding:16px 6px;font:900 24px system-ui;color:#fff;background:#ff8a3d;box-shadow:0 6px 0 #0004}#observer .ch:nth-child(2){background:#3d8bff}#observer .ch.no{animation:cshake .4s;background:#d9534f}#observer .ch.yes{background:#2fae6a}#observer .em{font-size:64px;background:#fff;border-radius:24px;padding:10px 18px;display:inline-block;margin:4px}#observer .sen{font-size:24px;min-height:70px}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='observer';
scr.innerHTML='<button class="say" id="bsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="bmsg" class="sen"></div><div id="bbody"></div><div id="bprog" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__ob=()=>st;
function start(){st={i:0,tot:6,fail:false};next()}
function next(){
 if(st.i>=st.tot){$('#bbody').innerHTML='';$('#bmsg').textContent='🎉 Bravo Zakaria !';$('#bprog').textContent='⭐⭐⭐';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500);return}
 st.fail=false;$('#bprog').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);const body=$('#bbody');body.innerHTML='';
 let opts;
 if(st.i%2===0){const it=LS[Math.floor(Math.random()*LS.length)];st.mode='ls';st.q=it.n.charAt(0).toUpperCase()+it.n.slice(1)+' : solide ou liquide ?';st.ans=it.liq?'liquide':'solide';st.say=it.n+' est '+st.ans;
  const c=document.createElement('div');c.className='card';c.innerHTML='<svg viewBox="0 0 100 100">'+it.svg+'</svg>';body.append(c);opts=['solide','liquide']}
 else{const c=CP[Math.floor(Math.random()*CP.length)];st.mode='cp';const sw=Math.random()<.5;st.sentence=c[2];opts=sw?[c[4],c[3]]:[c[3],c[4]];st.ans=c[3];st.q=c[2].replace('…','...');st.say=c[2].replace('…',c[3]);
  const e=document.createElement('div');e.innerHTML='<span class="em">'+c[0]+'</span><span class="em">'+c[1]+'</span>';body.append(e)}
 $('#bmsg').textContent=st.q;
 const row=document.createElement('div');row.className='two';
 opts.forEach(o=>{const b=document.createElement('button');b.className='ch';b.textContent=o;b.onclick=()=>pickO(o===st.ans,b,o);row.append(b)});body.append(row);
 tts(st.q.replace('...','…'));
}
function pickO(ok,b,o){
 if(ok){b.classList.add('yes');if(!st.fail){S.stars++;save()}tts(st.say);const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1500);st.i++;setTimeout(next,3000)}
 else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}
}
document.getElementById('bsay').onclick=()=>{if(st)tts(st.q.replace('...','…'))};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🧊💧</div>Observer';b.onclick=()=>{show('observer','univers');start()};g.append(b)}
})();

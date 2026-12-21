/* Jungle des nombres (Number Jungle, app Android tierce) : jeu recompense.
   5 bonnes reponses -> 10 min de jeu ; rejouer apres 1 h ; code parent 2025. */
(function(){
const URL_JEU='https://play.google.com/store/apps/details?id=com.zahlendschungel.app',CODE='2025',BONNES=5,DUREE=600000,ATTENTE=3600000,KEY='jungle-zakaria';
const E=['🍌','🍎','🐒','🦜','🌴','⭐','🐸','🍪','⚽','🚗'];
const lire=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const ecrire=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'};
const css=document.createElement('style');css.textContent='#jng{flex-direction:column;gap:12px;padding:56px 10px 12px;background:#bfe9a8;color:#1d3b12;font:800 22px system-ui;text-align:center;align-items:center}#jng .fr{background:#fff;border:8px solid #2f8f3a;border-radius:24px;width:min(92vw,400px);min-height:190px;padding:14px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-content:center;font-size:50px;line-height:60px}#jng .two{display:flex;gap:10px;width:min(96vw,420px)}#jng .ch{flex:1;border-radius:22px;padding:14px 0;font:900 56px system-ui;color:#2f8f3a;background:#fff;border:6px solid #2f8f3a;box-shadow:0 6px 0 #0004}#jng .ch.no{animation:cshake .4s;background:#f8c8c4}#jng .ch.yes{background:#9ff0b8}#jng .big{display:inline-block;text-decoration:none;border-radius:26px;padding:20px 26px;font:900 26px system-ui;color:#fff;background:#2f8f3a;box-shadow:0 6px 0 #0004}#jng .par{margin-top:auto;font-size:15px;font-weight:600;opacity:.85}#jng .par input{font:700 18px system-ui;width:7em;text-align:center;padding:8px;border-radius:12px;border:2px solid #2f8f3a}#jng .par button{font:800 16px system-ui;padding:9px 14px;border-radius:12px;border:2px solid #2f8f3a;background:#fff;color:#2f8f3a}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='jng';
scr.innerHTML='<button class="say" id="jnsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div id="jnmsg" style="min-height:30px"></div><div id="jnzone" style="display:flex;flex-direction:column;align-items:center;gap:12px;width:100%"></div><div class="par">🔑 Papa ou Maman ? <input id="jncode" type="password" inputmode="numeric" maxlength="8" placeholder="Code" aria-label="Code parent"> <button id="jnok">OK</button><div id="jnerr" style="color:#b3261e;min-height:1.2em"></div></div>';
document.body.append(scr);
let consigne='',voix=null,tick=null,st=null;
const stop=()=>{if(tick){clearInterval(tick);tick=null}};
const dire=(t,v)=>{consigne=t;voix=v||null;$('#jnmsg').textContent=t};
/* Seules les phrases deja enregistrees sont lues (la voix de synthese ne marche pas partout). */
const ecoute=()=>{if(!voix)return;if(voix.papa)return papa(voix.papa[0],voix.papa[1]);if(voix.seq)return ttsSeq(voix.seq,voix.seq.join(' '),'fr-FR');tts(voix.t)};
$('#jnsay').onclick=ecoute;
function lancer(){const endsAt=Date.now()+DUREE;ecrire({endsAt});jeu(endsAt)}
$('#jnok').onclick=()=>{const i=$('#jncode');if(i.value.trim()===CODE){i.value='';$('#jnerr').textContent='';lancer()}else{$('#jnerr').textContent='Code incorrect.';i.value=''}};
$('#jncode').addEventListener('keydown',e=>{if(e.key==='Enter')$('#jnok').onclick()});
function questions(){st={ok:0,fail:false};suivante()}
function suivante(){
 const z=$('#jnzone');
 if(st.ok>=BONNES){z.innerHTML='<span style="font-size:90px">🎉</span>';dire('Bravo Zakaria ! La jungle est ouverte !',{seq:['Bravo !','On y va, super Zakaria !']});ecoute();S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(lancer,3000);return}
 st.fail=false;const n=1+Math.floor(Math.random()*10),e=pick(E);st.n=n;dire('Combien y en a-t-il ?',{t:'Combien y en a-t-il ?'});
 const o=new Set([n]);while(o.size<3){const v=1+Math.floor(Math.random()*10);if(Math.abs(v-n)<=3)o.add(v)}
 z.innerHTML='<div class="fr">'+e.repeat(n)+'</div><div class="two" id="jnch"></div><div style="font-size:26px">'+'🌴'.repeat(st.ok)+'○'.repeat(BONNES-st.ok)+'</div>';
 shuf([...o]).forEach(v=>{const b=document.createElement('button');b.className='ch';b.textContent=v;b.onclick=()=>{tts(NW[v]);
  if(v===n){b.classList.add('yes');if(!st.fail){S.stars++;save()}st.ok++;const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),700);setTimeout(suivante,2600)}
  else{st.fail=true;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);setTimeout(()=>papa(p[0],p[1]),700)}};$('#jnch').append(b)});
}
function jeu(endsAt){stop();const z=$('#jnzone');
 z.innerHTML='<div>⏳ Temps restant : <b id="jnt"></b></div><a class="big" href="'+URL_JEU+'" target="_blank" rel="noopener">🌴 Ouvrir la Jungle</a><div style="font-size:15px;font-weight:600">Le jeu s’ouvre dans le Play Store. Reviens ici pour voir le temps.</div>';
 dire('Tu as gagné 10 minutes dans la jungle des nombres !',{seq:['Bravo !','On y va, super Zakaria !']});
 const maj=()=>{const r=endsAt-Date.now();if(r<=0){stop();z.innerHTML='<span style="font-size:80px">⏰</span>';dire('C’est fini pour maintenant ! Tu pourras rejouer dans une heure.',{papa:[9,'Je suis fier de toi.']})}else{const t=$('#jnt');if(t)t.textContent=mmss(r)}};maj();tick=setInterval(maj,1000)}
function attente(fin){stop();const z=$('#jnzone');z.innerHTML='<span style="font-size:80px">😴</span><div>Tu pourras rejouer dans <b id="jnt"></b></div>';dire('La jungle se repose. Tu pourras rejouer bientôt !',{papa:[9,'Je suis fier de toi.']});
 const maj=()=>{const r=fin-Date.now();if(r<=0){stop();ouvrir()}else{const t=$('#jnt');if(t)t.textContent=mmss(r)}};maj();tick=setInterval(maj,1000)}
function ouvrir(){stop();const s=lire(),now=Date.now();
 if(s.endsAt&&now<s.endsAt)return jeu(s.endsAt);
 if(s.endsAt&&now<s.endsAt+ATTENTE)return attente(s.endsAt+ATTENTE);
 questions()}
window.__jn=ouvrir;
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🌴🐒</div>Jungle des nombres';b.onclick=()=>{show('jng','univers');ouvrir()};g.append(b)}
})();

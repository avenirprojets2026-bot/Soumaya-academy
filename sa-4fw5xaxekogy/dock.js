// Confort téléphone : sac 🎒 qui regroupe les petits boutons, mode portrait, décors hors ligne, image de secours
(function(){
var IDS=['fam-btn','pz-btn','mem-btn','sv-btn','jn-btn','alb-btn','aav-btn'];
var SCENES=["assets/scenes/arbre.webp", "assets/scenes/archives_n.webp", "assets/scenes/armoire.webp", "assets/scenes/at_architectes.webp", "assets/scenes/at_genies.webp", "assets/scenes/at_geometrie.webp", "assets/scenes/at_labo.webp", "assets/scenes/at_phare.webp", "assets/scenes/at_temps.webp", "assets/scenes/atelier2.webp", "assets/scenes/atelier_n.webp", "assets/scenes/biblio_nouvelle.webp", "assets/scenes/biblio_nuit.webp", "assets/scenes/bn_gare.webp", "assets/scenes/bn_pixels.webp", "assets/scenes/bn_ville.webp", "assets/scenes/bos.webp", "assets/scenes/bouclier_numerique.webp", "assets/scenes/carte_v2.webp", "assets/scenes/chateau.webp", "assets/scenes/cite.webp", "assets/scenes/donnees.webp", "assets/scenes/examens.webp", "assets/scenes/fleuve.webp", "assets/scenes/foret_n.webp", "assets/scenes/foret_vivante.webp", "assets/scenes/galerie.webp", "assets/scenes/gare_europe.webp", "assets/scenes/globe_map.webp", "assets/scenes/gr_palais.webp", "assets/scenes/gr_tresor.webp", "assets/scenes/hall_hiver.webp", "assets/scenes/hall_nouveau.webp", "assets/scenes/hall_nuit.webp", "assets/scenes/hall_printemps.webp", "assets/scenes/horloge_cadran.webp", "assets/scenes/jardin_philosophes.webp", "assets/scenes/kiosque_poemes.webp", "assets/scenes/labo_etats.webp", "assets/scenes/maison_anglais.webp", "assets/scenes/maison_neerlandais.webp", "assets/scenes/moulin_ailes.webp", "assets/scenes/mr_bijoux.webp", "assets/scenes/mr_carnaval.webp", "assets/scenes/mr_chateaux.webp", "assets/scenes/mr_chevaux.webp", "assets/scenes/mr_vitraux.webp", "assets/scenes/nl_hikma.webp", "assets/scenes/observatoire_n.webp", "assets/scenes/observatoire_stars.webp", "assets/scenes/ocean.webp", "assets/scenes/ordi_papa.webp", "assets/scenes/palais_miroirs.webp", "assets/scenes/paperia.webp", "assets/scenes/papeterie.webp", "assets/scenes/pp_jo.webp", "assets/scenes/pp_labo.webp", "assets/scenes/pp_parc.webp", "assets/scenes/rabat.webp", "assets/scenes/salle_maths.webp", "assets/scenes/sanctuaire.webp", "assets/scenes/sous.webp", "assets/scenes/statistica.webp", "assets/scenes/theatre.webp", "assets/scenes/tour.webp", "assets/scenes/vallee.webp", "assets/scenes/village.webp", "assets/scenes/vl_balcon.webp", "assets/scenes/vl_relief.webp", "assets/scenes/vl_saisons.webp"];
var css=document.createElement('style');css.textContent=
'#dk-btn{position:fixed;left:calc(50% + 52px);bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:linear-gradient(#a66cff,#6b3fd1);font-size:24px;box-shadow:0 4px 14px #0007;color:#fff}'+
'#dk-pan{position:fixed;inset:0;z-index:61;background:#120a2acc;display:none;align-items:center;justify-content:center;padding:16px}#dk-pan.on{display:flex}'+
'#dk-box{max-height:92vh;overflow:auto;background:linear-gradient(160deg,#2b1a5e,#1a1040);border:2px solid #ffd76b;border-radius:22px;padding:16px;width:min(420px,94vw);color:#fff;font:600 15px system-ui,sans-serif;text-align:center}'+
'#dk-box h3{margin:0 0 12px;font-size:20px;color:#ffd76b}#dk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}'+
'#dk-grid button,.dk-wide{border:0;border-radius:16px;background:#ffffff18;color:#fff;padding:10px 4px;font:700 13px system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:4px}#dk-grid button b{font-size:28px}'+
'.dk-wide{flex-direction:row;justify-content:center;width:100%;margin-top:10px;padding:12px;font-size:15px}.dk-x{background:#ffd76b!important;color:#4a2a00!important}'+
'body.dk-on #'+IDS.join(',body.dk-on #')+'{display:none!important}'+
'#dk-rot{position:fixed;inset:0;z-index:70;background:linear-gradient(#2b1a5e,#120a2a);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;font:700 20px system-ui,sans-serif;padding:24px}'+
'#dk-rot .ph{font-size:72px;animation:dkr 2s ease-in-out infinite}@keyframes dkr{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}'+
'#dk-rot button{border:0;border-radius:16px;padding:10px 18px;background:#ffffff22;color:#fff;font:700 15px system-ui,sans-serif}'+
'@media (orientation:portrait) and (max-width:600px){body.dk-rotask:not(.dk-rotok) #dk-rot{display:flex}}';
document.head.appendChild(css);
var LBL={'fam-btn':'Histoires','pz-btn':'Puzzles','mem-btn':'Mémoire','sv-btn':'Swingverse','jn-btn':'Jungle','alb-btn':'Album','aav-btn':'Jeux'};
function build(){
  if(document.getElementById('dk-btn'))return;
  document.body.classList.add('dk-on','dk-rotask');
  try{if(sessionStorage.getItem('dk-rotok'))document.body.classList.add('dk-rotok')}catch(e){}
  var b=document.createElement('button');b.id='dk-btn';b.type='button';b.textContent='🎒';b.setAttribute('aria-label','Mon sac : jeux et activités');document.body.appendChild(b);
  var p=document.createElement('div');p.id='dk-pan';p.innerHTML='<div id="dk-box"><h3>🎒 Mon sac</h3><div id="dk-grid"></div><button class="dk-wide" id="dk-off">📥 Préparer le jeu hors ligne</button><div id="dk-st" style="font-size:13px;opacity:.85;margin-top:6px"></div><button class="dk-wide dk-x" id="dk-close">Fermer</button></div>';document.body.appendChild(p);
  var g=p.querySelector('#dk-grid');
  IDS.forEach(function(id){var o=document.getElementById(id);if(!o)return;var x=document.createElement('button');x.type='button';x.innerHTML='<b>'+(o.textContent||'').trim().slice(0,2)+'</b>'+(LBL[id]||'');x.onclick=function(){p.classList.remove('on');o.click();};g.appendChild(x);});
  b.onclick=function(){p.classList.add('on')};p.querySelector('#dk-close').onclick=function(){p.classList.remove('on')};p.onclick=function(e){if(e.target===p)p.classList.remove('on')};
  try{if(localStorage.getItem('dk-offline-ok'))p.querySelector('#dk-st').textContent='✅ Les décors sont déjà sur le téléphone.'}catch(e){}
  p.querySelector('#dk-off').onclick=function(){var st=p.querySelector('#dk-st'),n=0,ok=0;st.textContent='Téléchargement… 0 / '+SCENES.length;
    var i=0;function next(){if(i>=SCENES.length){st.textContent=ok===SCENES.length?'✅ Prêt ! Les décors marchent maintenant sans Internet.':'⚠️ '+ok+' / '+SCENES.length+' décors. Réessaie en Wi-Fi.';if(ok===SCENES.length)try{localStorage.setItem('dk-offline-ok','1')}catch(e){}return;}
      var u=SCENES[i++];fetch(u).then(function(r){if(r.ok){ok++;if(window.caches)return caches.keys().then(function(k){var v=k.filter(function(x){return x.indexOf('soumaya-')===0})[0];if(v)return caches.open(v).then(function(c){return c.put(u,r)})})}}).catch(function(){}).then(function(){n++;st.textContent='Téléchargement… '+n+' / '+SCENES.length;next();});}
    next();next();next();};
  var r=document.createElement('div');r.id='dk-rot';r.innerHTML='<div class="ph">📱</div><div>Tourne ton téléphone<br>pour mieux voir le château ✨</div><button type="button">Continuer comme ça</button>';document.body.appendChild(r);
  r.querySelector('button').onclick=function(){document.body.classList.add('dk-rotok');try{sessionStorage.setItem('dk-rotok','1')}catch(e){}};
}
// image de décor qui ne charge pas : on réessaie, sinon un fond de secours
document.addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!=='IMG'||!/assets\/scenes\//.test(t.src||''))return;
  if(!t.dataset.dkRetry){t.dataset.dkRetry='1';setTimeout(function(){t.src=t.src.split('?')[0]+'?r='+Date.now()},1500);return;}
  t.style.background='radial-gradient(ellipse at 50% 30%,#5a3fa8,#241554 70%)';t.removeAttribute('src');},true);
var tries=0;(function w(){if(document.getElementById('aav-btn')||tries>40){build();return;}tries++;setTimeout(w,250)})();
})();

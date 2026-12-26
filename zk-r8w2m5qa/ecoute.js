/* Mode écoute des réponses (pour Zakaria qui ne lit pas encore)
   1) Toucher une réponse écrite : la voix la lit et le bouton brille (👂).
      Toucher encore le même bouton : c'est choisi.
   2) Après « Écouter », la voix lit aussi chaque réponse avec sa couleur
      (« bouton orange : plus long ») pendant que le bouton brille.
   Ne s'applique qu'aux boutons de réponse qui contiennent des mots. */
(function () {
  const css = document.createElement('style');
  css.textContent = `
  .ec-arm{position:relative;outline:5px solid #fff !important;box-shadow:0 0 0 9px #ffd84a,0 0 26px #ffd84a !important;animation:ecPulse .8s ease-in-out infinite}
  .ec-arm:after{content:'👆 encore';position:absolute;left:50%;top:-34px;transform:translateX(-50%);font:900 18px system-ui;color:#fff;background:#0009;border-radius:12px;padding:2px 10px;white-space:nowrap;pointer-events:none}
  .ec-glow{outline:5px solid #fff !important;box-shadow:0 0 0 8px #ffffffaa,0 0 30px #fff !important;transform:scale(1.08) !important;transition:transform .2s}
  @keyframes ecPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}`;
  document.head.append(css);

  const lettres = (t) => (String(t || '').match(/[a-zA-Zàâçéèêëîïôûùüÿœ]/g) || []).length;
  const estReponse = (b) => b && b.tagName === 'BUTTON' && !b.closest('.ucard') && !b.classList.contains('say') && !/say/i.test(b.id || '') &&
    (b.matches('.ch, #qch button, .two button')) && lettres(b.textContent) >= 2;

  function nomCouleur(el) {
    const m = getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g); if (!m) return '';
    const [r, g, b] = m.map(Number), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (mx < 60) return 'noir'; if (d < 25) return mx > 200 ? 'blanc' : 'gris';
    let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360;
    if (h < 15 || h >= 345) return 'rouge'; if (h < 45) return 'orange'; if (h < 70) return 'jaune'; if (h < 170) return 'vert';
    if (h < 255) return 'bleu'; if (h < 290) return 'violet'; return 'rose';
  }
  try { speechSynthesis.getVoices(); } catch (e) { /* précharge la liste des voix */ }
  const parle = (t) => { try { if (typeof tts === 'function') tts(t, 'fr-FR'); else if (typeof say2 === 'function') say2(t, 'fr-FR'); } catch (e) { /* pas de voix */ } };

  // 1) Toucher pour entendre, toucher encore pour choisir
  let arme = null, quand = 0;
  const desarmer = () => { if (arme) arme.classList.remove('ec-arm'); arme = null; };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (!estReponse(b)) return;
    if (arme === b && Date.now() - quand < 8000) { desarmer(); return; } // 2e toucher : on laisse choisir
    e.stopImmediatePropagation(); e.preventDefault();
    desarmer(); arme = b; quand = Date.now(); b.classList.add('ec-arm');
    parle(b.textContent.trim());
  }, true);
  // Une nouvelle question efface la sélection
  new MutationObserver(() => { if (arme && !document.body.contains(arme)) arme = null; }).observe(document.body, { childList: true, subtree: true });

  // 2) Après « Écouter », lire les réponses avec leur couleur
  let tok = 0;
  document.addEventListener('click', (e) => {
    const s = e.target.closest && e.target.closest('button');
    if (!s || !(s.classList.contains('say') || /say/i.test(s.id || '') || /Écouter/.test(s.textContent))) return;
    const ecran = s.closest('.screen') || document;
    if (ecran.id === 'quiz') return; // le quiz lit déjà ses réponses
    const reps = [...ecran.querySelectorAll('button')].filter((b) => estReponse(b) && b.offsetParent);
    if (reps.length < 2) return;
    const q = (ecran.querySelector('h2,h3,.q,[id$="q"],[id$="txt"]') || {}).textContent || '';
    const debut = Math.max(2200, q.length * 80), mon = ++tok;
    reps.forEach((b, i) => setTimeout(() => {
      if (mon !== tok || !b.offsetParent) return;
      reps.forEach((x) => x.classList.remove('ec-glow')); b.classList.add('ec-glow');
      const c = nomCouleur(b);
      parle((i ? 'ou ' : '') + (c ? 'bouton ' + c + ' : ' : '') + b.textContent.trim());
      setTimeout(() => b.classList.remove('ec-glow'), 1500);
    }, debut + i * 2100));
  }, true);
})();

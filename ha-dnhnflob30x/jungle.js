// Jungle des nombres (Number Jungle, app Android tierce) : jeu récompense (10 bonnes réponses -> 10 min de jeu ; rejouer après 1 h ; code parent).
(() => {
  const URL_JEU = 'https://play.google.com/store/apps/details?id=com.zahlendschungel.app', CODE = '2025', BONNES = 10, DUREE = 600000, ATTENTE = 3600000;
  const KEY = 'jungle-' + (document.title.toLowerCase().includes('hajar') ? 'hajar' : 'soumaya');
  const lire = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const ecrire = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ignoré */ } };
  const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } e.append(...kids.filter((x) => x != null)); return e; };
  let tick = null, overlay = null;
  const stop = () => { if (tick) { clearInterval(tick); tick = null; } };
  const fermer = () => { stop(); if (overlay) { overlay.remove(); overlay = null; } };
  const btn = 'font:inherit;font-weight:700;padding:10px 16px;border-radius:14px;border:2px solid #f6dc92;background:linear-gradient(#ffe9a8,#f3b83c);color:#2a1d5c;cursor:pointer';
  const C = () => window.__game.C;
  function questions() {
    const pool = C().db().questions.filter((q) => q.type === 'qcm' && q.subject === 'maths' && !q.flag && q.domain !== 'religion' && !q.passage && !q.visual && !q.calc && Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.length <= 4 && String(q.prompt).length < 180);
    return C().shuffle(pool);
  }
  function cadre(titre, ...kids) {
    fermer();
    const box = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Jungle des nombres', style: 'position:relative;width:min(720px,100%);max-height:94dvh;overflow:auto;background:linear-gradient(165deg,#2c2070f4,#140f40f7);border:2px solid #f6dc92;border-radius:26px 26px 0 0;border-bottom:0;padding:18px 18px 24px;color:#fff;font-family:inherit' },
      h('button', { type: 'button', 'aria-label': 'Fermer', onclick: fermer, style: 'position:absolute;right:12px;top:12px;font-size:20px;width:44px;height:44px;border-radius:14px;border:2px solid #f6dc92;background:#ffffff18;color:#fff' }, '✕'),
      h('h2', { style: 'margin:0 0 10px;padding-right:50px' }, titre), ...kids);
    overlay = h('div', { style: 'position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:#000a' }, box);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) fermer(); });
    document.body.append(overlay);
  }
  function codeParent(onOk) {
    const inp = h('input', { type: 'password', inputmode: 'numeric', maxlength: '8', placeholder: 'Code parent', 'aria-label': 'Code parent', style: 'padding:10px;border-radius:12px;border:2px solid #f6dc92;font-size:18px;width:9em;text-align:center' });
    const msg = h('div', { style: 'min-height:1.4em;color:#ffb3b3;margin-top:6px' });
    const ok = () => { if (inp.value.trim() === CODE) onOk(); else { msg.textContent = 'Code incorrect.'; inp.value = ''; } };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok(); });
    return h('div', { style: 'margin-top:16px;padding-top:12px;border-top:1px solid #f6dc9255;text-align:center' },
      h('div', { style: 'opacity:.8;margin-bottom:8px' }, '🔑 Parent ? Entre ton code pour ouvrir le jeu directement.'), inp, ' ', h('button', { type: 'button', style: btn, onclick: ok }, 'Valider'), msg);
  }
  const lancer = () => { const endsAt = Date.now() + DUREE; ecrire({ endsAt }); jeu(endsAt); };
  function barriere() {
    const qs = questions(); let i = 0, bonnes = 0;
    const zone = h('div'), fill = h('div', { style: 'height:100%;width:0;background:linear-gradient(90deg,#ffd45a,#ff8a3d);transition:width .3s' });
    const barre = h('div', { style: 'height:12px;border-radius:8px;background:#ffffff22;overflow:hidden;margin:8px 0 14px' }, fill);
    const compteur = h('div', { style: 'text-align:center;font-weight:700' });
    const maj = () => { compteur.textContent = `⭐ ${bonnes} / ${BONNES} bonnes réponses`; fill.style.width = `${(bonnes / BONNES) * 100}%`; };
    const suivante = () => {
      if (!overlay) return;
      if (bonnes >= BONNES) return lancer();
      const q = C().prepare(qs[i++ % qs.length]);
      zone.innerHTML = '';
      zone.append(h('div', { 'data-sv-q': '1', style: 'font-size:1.15em;margin:10px 0 12px;line-height:1.35' }, q.prompt));
      const fb = h('div', { style: 'min-height:1.6em;margin-top:8px;text-align:center' });
      q.choices.forEach((c, k) => zone.append(h('button', { type: 'button', 'data-sv-c': '1', style: btn + ';display:block;width:100%;margin:6px 0;text-align:left', onclick: (ev) => {
        zone.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        const juste = C().checkAnswer(q, k);
        if (juste) { bonnes++; ev.currentTarget.style.outline = '3px solid #6be58a'; fb.textContent = '✅ Bravo !'; }
        else { ev.currentTarget.style.outline = '3px solid #ff7b7b'; fb.textContent = `❌ Pas tout à fait. Bonne réponse : ${q.choices[q.answer]}`; }
        maj(); setTimeout(suivante, juste ? 700 : 1700);
      } }, c)));
      zone.append(fb);
    };
    cadre('🌴 Jungle des nombres', h('p', { style: 'text-align:center' }, `Réponds juste à ${BONNES} questions pour débloquer le jeu : 10 minutes de calcul dans la jungle !`), compteur, barre, zone, codeParent(lancer));
    maj(); suivante();
  }
  function attente(fin) {
    const t = h('b'); const maj = () => { const r = fin - Date.now(); if (r <= 0) { stop(); ouvrir(); } else t.textContent = mmss(r); };
    cadre('🌴 Jungle des nombres', h('p', { style: 'text-align:center;font-size:1.1em' }, 'Tu as déjà joué ! Tu pourras rejouer dans ', t, '. 😊'), codeParent(lancer));
    maj(); tick = setInterval(maj, 1000);
  }
  function jeu(endsAt) {
    const t = h('b');
    const fin = () => { ecrire({ endsAt }); cadre('🌴 Jungle des nombres', h('p', { style: 'text-align:center;font-size:1.1em' }, '⏰ Temps écoulé ! Tu pourras rejouer dans 1 heure.'), h('div', { style: 'text-align:center' }, h('button', { type: 'button', style: btn, onclick: fermer }, 'Fermer')), codeParent(lancer)); };
    cadre('🌴 Jungle des nombres', h('div', { style: 'text-align:center;margin-bottom:8px' }, '⏳ Temps restant : ', t),
      h('div', { style: 'text-align:center;padding:26px 0' }, h('a', { href: URL_JEU, target: '_blank', rel: 'noopener', style: btn + ';display:inline-block;text-decoration:none;font-size:1.3em;padding:18px 28px' }, '🌴 Ouvrir sur le Play Store')),
      h('div', { style: 'text-align:center;margin-top:8px' }, h('a', { href: URL_JEU, target: '_blank', rel: 'noopener', style: 'color:#ffe9a8' }, 'Le jeu s’ouvre dans le Play Store (installe-le la première fois) : reviens ici pour voir le temps restant.')));
    const maj = () => { const r = endsAt - Date.now(); if (r <= 0) { stop(); fin(); } else t.textContent = mmss(r); };
    maj(); tick = setInterval(maj, 1000);
  }
  function ouvrir() {
    stop(); const st = lire(), now = Date.now();
    if (st.endsAt && now < st.endsAt) return jeu(st.endsAt);
    if (st.endsAt && now < st.endsAt + ATTENTE) return attente(st.endsAt + ATTENTE);
    return barriere();
  }
  window.__jn = ouvrir;
})();

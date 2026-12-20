// Palais du corps humain (édition S51) : portail, hall au cœur 3D, organes, voyage miniature, instruments.
// Module autonome : aucun changement des activités existantes. Ouvert depuis le Laboratoire (stéthoscope qui brille).
(() => {
  const A = 'assets/';
  const KEY = 'palais51-' + (document.title.toLowerCase().includes('hajar') ? 'hajar' : 'soumaya');
  const lire = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const ecrire = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ignoré */ } };
  const h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v);
    }
    kids.flat().forEach((c) => e.append(c instanceof Node ? c : document.createTextNode(c)));
    return e;
  };
  const img = (src, style, cls) => h('img', { src: A + src, alt: '', draggable: 'false', style: style || '', class: cls || '' });
  const CSS = `
  #p51{position:fixed;inset:0;z-index:99990;background:#0a0d24;color:#fdf6e3;font-family:Nunito,system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none}
  #p51 .p5-bg{position:absolute;inset:0;background-size:cover;background-position:center;transition:opacity .8s}
  #p51 .p5-btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(15px,2.2vw,19px);padding:12px 20px;border:0;border-radius:16px;box-shadow:0 4px 14px #0007;cursor:pointer;min-height:46px}
  #p51 .p5-btn.p5-b{background:#7fd6ff}#p51 .p5-btn.p5-w{background:#fff}#p51 .p5-btn:disabled{opacity:.5}
  #p51 .p5-top{position:absolute;left:0;right:0;top:0;display:flex;gap:10px;align-items:center;padding:12px 14px;background:linear-gradient(#0a0d24ee,#0a0d2400);z-index:6}
  #p51 .p5-ttl{font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:clamp(18px,3vw,26px);flex:1}
  #p51 .p5-bar{position:absolute;left:12px;right:12px;bottom:12px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;z-index:6}
  #p51 .p5-say{position:absolute;left:50%;top:70px;transform:translateX(-50%);max-width:min(640px,92vw);background:#0b1030ee;border:2px solid #3b4a86;border-radius:16px;padding:10px 16px;font-weight:700;text-align:center;z-index:6;font-size:clamp(14px,2vw,18px)}
  #p51 .p5-qbox{position:absolute;inset:0;background:#05081acc;display:flex;align-items:center;justify-content:center;z-index:20;padding:12px}
  #p51 .p5-q{background:#0b1030;border:2px solid #ffd166;border-radius:20px;padding:18px;max-width:560px;width:100%;box-shadow:0 10px 40px #000a}
  #p51 .p5-q h3{margin:0 0 12px;font-size:clamp(18px,3vw,24px);line-height:1.3}
  #p51 .p5-q button{display:block;width:100%;margin:8px 0;text-align:left}
  #p51 .p5-fb{min-height:1.6em;margin-top:8px;font-weight:800}
  @keyframes p51beat{0%,100%{transform:scale(1)}12%{transform:scale(1.06)}24%{transform:scale(1)}36%{transform:scale(1.04)}}
  @keyframes p51bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes p51pulse{0%,100%{opacity:.5}50%{opacity:1}}
  #p51 .p5-beat{animation:p51beat 1.5s infinite}#p51 .p5-bob{animation:p51bob 3s ease-in-out infinite}#p51 .p5-pulse{animation:p51pulse 1.8s ease-in-out infinite}
  @media (prefers-reduced-motion:reduce){#p51 *{animation:none!important}}`;

  let root = null, raf = 0, actx = null, stopAudio = null;
  const etat = () => Object.assign({ q: [false, false, false], organes: false, voyage: false, ecoute: false }, lire());
  const sauve = (k, v) => { const e = etat(); e[k] = v; ecrire(e); };

  // ---- audio : battement « toum-ta »
  function battement(n = 6) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + .05;
      for (let i = 0; i < n; i++) [[0, 70, .5], [.28, 55, .35]].forEach(([dt, f, g]) => {
        const o = actx.createOscillator(), a = actx.createGain(), t = t0 + i * .9 + dt;
        o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .12);
        a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .02); a.gain.exponentialRampToValueAtTime(.001, t + .25);
        o.connect(a).connect(actx.destination); o.start(t); o.stop(t + .3);
      });
    } catch (e) { /* audio indisponible */ }
  }
  function chime() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [660, 880, 1100].forEach((f, i) => { const o = actx.createOscillator(), a = actx.createGain(), t = actx.currentTime + i * .12; o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(.001, t); a.gain.linearRampToValueAtTime(.18, t + .02); a.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(a).connect(actx.destination); o.start(t); o.stop(t + .55); });
    } catch (e) { /* ignoré */ }
  }

  // ---- question corrigée (bonne réponse affichée après une erreur)
  function question(idx, prompt, choices, bonne, indice, explic, apres) {
    const box = h('div', { class: 'p5-qbox' });
    const fb = h('div', { class: 'p5-fb' });
    let essais = 0;
    const q = h('div', { class: 'p5-q' }, h('h3', {}, prompt));
    choices.forEach((c, k) => q.append(h('button', { type: 'button', class: 'p5-btn p5-w', onclick: (ev) => {
      const b = ev.currentTarget;
      if (k === bonne) {
        q.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        b.style.outline = '4px solid #6be58a'; fb.textContent = '✅ Bravo ! ' + explic; chime();
        const e = etat(); e.q[idx] = true; ecrire(e);
        setTimeout(() => { box.remove(); apres && apres(); majTop(); }, 2600);
      } else {
        essais++; b.disabled = true; b.style.outline = '4px solid #ff7b7b';
        if (essais === 1) fb.textContent = '❌ Pas tout à fait. Indice : ' + indice;
        else {
          q.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          fb.textContent = '❌ La bonne réponse est : ' + choices[bonne] + '. ' + explic;
          setTimeout(() => { box.remove(); apres && apres(); majTop(); }, 3600);
        }
      }
    } }, c)));
    q.append(fb); box.append(q); root.append(box);
  }
  const Q = [
    (apres) => question(0, 'Quel organe propulse le sang dans tout le corps ?', ['Les poumons', 'Le cœur', 'L’estomac'], 1, 'Il bat « toum-ta, toum-ta » sans jamais s’arrêter.', 'Le cœur est une pompe qui envoie le sang partout.', apres),
    (apres) => question(1, 'Quels organes te permettent de respirer ?', ['Les poumons', 'Le foie', 'Les reins'], 0, 'Ils se gonflent quand tu inspires.', 'Les poumons prennent l’air et l’oxygène dont le corps a besoin.', apres),
    (apres) => question(2, 'Quel instrument écoute les bruits du cœur ?', ['Le thermomètre', 'La loupe', 'Le stéthoscope'], 2, 'Le docteur le pose sur la poitrine.', 'Le stéthoscope amplifie les bruits du cœur et des poumons.', apres)
  ];

  // ---- barre du haut
  let topInfo = null;
  function majTop() { if (!topInfo) return; const e = etat(); const n = e.q.filter(Boolean).length; topInfo.textContent = `⭐ ${n} / 3`; if (n === 3 && !e.diplome) { sauve('diplome', true); setTimeout(diplome, 400); } }
  function diplome() {
    const box = h('div', { class: 'p5-qbox' }, h('div', { class: 'p5-q', style: 'text-align:center;background:#f3e4bd;color:#4a3515;border-color:#c98f2b' },
      h('div', { style: 'font-family:Fredoka,sans-serif;font-size:30px' }, 'DIPLÔME'), h('div', { style: 'font-weight:800;margin:6px 0 10px' }, 'Petite Médecin du Palais'),
      img('sprites/soumaya/bravo.webp', 'height:200px;margin:4px 0'), h('div', {}, 'Tu as répondu à toutes les questions du Palais du corps humain. Bravo Soumaya !'),
      h('button', { type: 'button', class: 'p5-btn', style: 'margin-top:12px;width:auto', onclick: () => box.remove() }, 'Merci !')));
    root.append(box); chime();
  }
  function entete(titre, retour) {
    topInfo = h('span', { style: 'font-weight:800;background:#0b1030cc;border-radius:12px;padding:6px 10px' });
    const t = h('div', { class: 'p5-top' }, retour ? h('button', { type: 'button', class: 'p5-btn p5-b', onclick: retour }, '← Hall') : '', h('div', { class: 'p5-ttl' }, titre), topInfo,
      h('button', { type: 'button', class: 'p5-btn', 'aria-label': 'Fermer', onclick: fermer }, '✕'));
    majTop(); return t;
  }
  function ecran(nodes) { cancelAnimationFrame(raf); stopAudio && stopAudio(); root.replaceChildren(...nodes.flat()); }

  // ---- 1. portail
  function portail() {
    const e = etat();
    const bg = h('div', { class: 'p5-bg', style: `background-image:url(${A}scenes/pp_labo.webp)` });
    const lueur = h('div', { class: 'p5-pulse', style: 'position:absolute;left:30%;top:62%;width:120px;height:120px;margin:-60px;border-radius:50%;background:radial-gradient(#ffe9a8,#ffe9a800 70%)' });
    const arche = h('div', { style: 'position:absolute;left:62%;top:14%;width:15%;height:44%;border:4px solid #ffe29a;border-radius:999px 999px 10px 10px;overflow:hidden;opacity:0;box-shadow:0 0 40px #ffe29a;transition:opacity 1.4s' },
      h('div', { class: 'p5-bg', style: `background-image:url(${A}corps/coeur_hall.webp)` }));
    const sou = img('sprites/soumaya/marche_3.webp', 'position:absolute;height:46%;left:12%;bottom:6%;transition:left 4s cubic-bezier(.45,.05,.4,1),bottom 4s cubic-bezier(.45,.05,.4,1),height 4s cubic-bezier(.45,.05,.4,1);filter:drop-shadow(0 8px 10px #0007)');
    const mim = img('sprites/mimi/noir-bleu/repos.webp', 'position:absolute;height:10%;left:6%;bottom:6%;transition:left 4.4s cubic-bezier(.45,.05,.4,1),bottom 4.4s cubic-bezier(.45,.05,.4,1);filter:drop-shadow(0 6px 8px #0007)');
    const dit = h('div', { class: 'p5-say' }, 'Oh ! Ce stéthoscope brille… 🩺');
    const passer = h('button', { type: 'button', class: 'p5-btn', style: 'position:absolute;right:14px;bottom:14px;z-index:8', onclick: () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); hall(); } }, 'Passer ▶');
    ecran([bg, lueur, arche, sou, mim, dit, h('div', { class: 'p5-top' }, h('div', { class: 'p5-ttl' }, 'Le Palais du corps humain'), h('button', { type: 'button', class: 'p5-btn', 'aria-label': 'Fermer', onclick: fermer }, '✕')), passer]);
    chime();
    const t1 = setTimeout(() => { sou.style.left = '52%'; sou.style.height = '34%'; sou.style.bottom = '22%'; mim.style.left = '47%'; mim.style.bottom = '20%'; dit.textContent = 'Allons voir ce que le Palais cache !'; }, 1400);
    const t2 = setTimeout(() => { arche.style.opacity = '1'; dit.textContent = 'Le Palais du corps humain s’ouvre à toi…'; chime(); }, 5200);
    const t3 = setTimeout(hall, 8200);
  }

  // ---- 2. hall : cœur 3D qui tourne
  function hall() {
    const e = etat();
    const bg = h('div', { class: 'p5-bg', style: `background-image:url(${A}corps/coeur_hall.webp);filter:brightness(.75)` });
    let ry = -18, vit = 0, drag = false, lx = 0;
    const cœur = img('labo/o_heart.webp', 'position:absolute;left:50%;top:50%;height:46%;transform:translate(-50%,-50%);filter:drop-shadow(0 0 28px #ffe08a);pointer-events:none');
    const piste = h('div', { style: 'position:absolute;left:50%;top:44%;width:40%;height:46%;transform:translate(-50%,-50%);cursor:grab;display:flex;align-items:center;justify-content:center;perspective:800px', 'aria-label': 'Fais tourner le cœur' }, cœur);
    cœur.style.position = 'static'; cœur.style.transform = 'rotateY(-18deg)'; cœur.style.height = '86%'; cœur.style.maxWidth = '100%';
    piste.onpointerdown = (ev) => { drag = true; lx = ev.clientX; vit = 0; piste.setPointerCapture(ev.pointerId); piste.style.cursor = 'grabbing'; };
    piste.onpointermove = (ev) => { if (!drag) return; vit = (ev.clientX - lx) * .5; ry += vit; lx = ev.clientX; };
    piste.onpointerup = piste.onpointercancel = () => { drag = false; piste.style.cursor = 'grab'; };
    const boucle = (t) => { if (!drag) { vit *= .95; ry += vit + Math.sin(t / 900) * .06; } ry = Math.max(-75, Math.min(75, ry)); const beat = 1 + Math.max(0, Math.sin(t / 240)) ** 8 * .05; cœur.style.transform = `rotateY(${ry}deg) scale(${beat})`; raf = requestAnimationFrame(boucle); };
    const sou = img('sprites/soumaya/ecoute.webp', 'position:absolute;height:44%;left:5%;bottom:11%;filter:drop-shadow(0 8px 10px #0007);pointer-events:none');
    const mim = img('sprites/mimi/noir-bleu/joie.webp', 'position:absolute;height:11%;right:6%;bottom:13%;filter:drop-shadow(0 6px 8px #0007);pointer-events:none', 'p5-bob');
    const dit = h('div', { class: 'p5-say' }, 'Glisse le cœur pour le faire tourner. Écoute-le, puis choisis une activité !');
    const mk = (txt, cls, f, ok) => h('button', { type: 'button', class: 'p5-btn ' + (cls || ''), onclick: f }, txt + (ok ? ' ✅' : ''));
    const bar = h('div', { class: 'p5-bar' },
      mk('🔊 Écouter', 'p5-b', () => { battement(5); sauve('ecoute', true); }),
      mk('❓ Question du cœur', '', () => Q[0](hall), e.q[0]),
      mk('🫁 Les organes', '', organes, e.organes),
      mk('🫀 Le voyage', '', voyage, e.voyage),
      mk('🩺 Les instruments', '', instruments, e.q[2]));
    ecran([bg, piste, dit, bar, entete('Le hall du cœur', null)]);
    raf = requestAnimationFrame(boucle);
  }

  // ---- 3. organes à glisser
  function organes() {
    const bg = h('div', { class: 'p5-bg', style: `background-image:url(${A}corps/coeur_hall.webp);filter:brightness(.4)` });
    const corps = h('div', { style: 'position:absolute;left:50%;top:78px;bottom:96px;aspect-ratio:420/941;transform:translateX(-50%)' }, img('labo/body.webp', 'width:100%;height:100%;filter:drop-shadow(0 0 24px #7fd6ff);pointer-events:none'));
    // cibles en % de la silhouette
    const org = [
      { id: 'lungs', nom: 'Poumons', cx: .5, cy: .26, w: .52, src: 'labo/o_lungs.webp', depart: [.08, .2] },
      { id: 'heart', nom: 'Cœur', cx: .56, cy: .31, w: .26, src: 'labo/o_heart.webp', depart: [.08, .52] },
      { id: 'liver', nom: 'Foie', cx: .42, cy: .42, w: .3, src: 'labo/o_liver.webp', depart: [.84, .2] },
      { id: 'stomach', nom: 'Estomac', cx: .6, cy: .42, w: .26, src: 'labo/o_stomach.webp', depart: [.84, .5] }
    ];
    const dit = h('div', { class: 'p5-say' }, 'Glisse chaque organe à sa place dans le corps.');
    let places = 0;
    const cibles = org.map((o) => { const c = h('div', { style: `position:absolute;left:${o.cx * 100}%;top:${o.cy * 100}%;width:${o.w * 100}%;aspect-ratio:1;transform:translate(-50%,-50%);border:3px dashed #ffd16699;border-radius:50%` }); corps.append(c); return c; });
    const scene = h('div', { style: 'position:absolute;inset:0' }, bg, corps);
    org.forEach((o, i) => {
      const w = Math.min(120, innerWidth * .16);
      const el = img(o.src, `position:absolute;width:${w}px;left:${o.depart[0] * 100}%;top:${o.depart[1] * 100}%;touch-action:none;cursor:grab;z-index:5;filter:drop-shadow(0 6px 10px #000a);transition:transform .2s`);
      el.setAttribute('aria-label', o.nom);
      let dx = 0, dy = 0, on = false;
      el.onpointerdown = (ev) => { if (el.dataset.ok) return; on = true; const r = el.getBoundingClientRect(); dx = ev.clientX - r.left; dy = ev.clientY - r.top; el.setPointerCapture(ev.pointerId); el.style.transition = 'none'; el.style.zIndex = 9; };
      el.onpointermove = (ev) => { if (!on) return; el.style.left = ev.clientX - dx + 'px'; el.style.top = ev.clientY - dy + 'px'; };
      el.onpointerup = () => {
        if (!on) return; on = false; el.style.transition = 'all .45s cubic-bezier(.3,1.4,.5,1)';
        const r = el.getBoundingClientRect(), c = cibles[i].getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - (c.left + c.width / 2), r.top + r.height / 2 - (c.top + c.height / 2));
        if (d < Math.max(70, c.width * .8)) {
          el.dataset.ok = '1'; const cw = c.width * (o.id === 'lungs' ? 1 : 1.1);
          el.style.width = cw + 'px'; el.style.left = c.left + c.width / 2 - cw / 2 + 'px'; el.style.top = c.top + c.height / 2 - cw * (r.height / r.width) / 2 + 'px';
          el.style.filter = 'drop-shadow(0 0 18px #ffe08a)'; cibles[i].style.opacity = '0'; chime(); places++;
          dit.textContent = `✨ ${o.nom} : bien placé ! (${places}/${org.length})`;
          if (places === org.length) { sauve('organes', true); setTimeout(() => Q[1](hall), 1200); }
        } else { dit.textContent = `Essaie encore : ${o.nom}. Regarde les cercles en pointillés.`; el.style.left = o.depart[0] * 100 + '%'; el.style.top = o.depart[1] * 100 + '%'; }
      };
      scene.append(el);
    });
    ecran([scene, dit, entete('Les organes', hall)]);
  }

  // ---- 4. voyage miniature (circulation simplifiée)
  function voyage() {
    const bg = h('div', { class: 'p5-bg', style: `background-image:url(${A}labo/m_sang.webp);background-size:130%;filter:brightness(.8) saturate(1.1)` });
    const voile = h('div', { style: 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#2a001033,#2a0010dd 90%)' });
    const bulle = h('div', { style: 'position:absolute;width:clamp(110px,22vmin,190px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6,#9fe3ff33);border:3px solid #fffa;box-shadow:0 0 36px #7fd6ff99;display:flex;align-items:center;justify-content:center;overflow:hidden;will-change:transform' },
      img('sprites/soumaya/joie.webp', 'height:92%;pointer-events:none'));
    const haltes = [
      { x: .78, y: .22, nom: 'Le cœur', src: 'labo/o_heart.webp', txt: 'Le cœur pompe le sang : toum-ta, toum-ta ! Il l’envoie dans tout le corps.' },
      { x: .8, y: .66, nom: 'Les poumons', src: 'labo/o_lungs.webp', txt: 'Dans les poumons, le sang prend l’oxygène de l’air que tu respires.' },
      { x: .24, y: .62, nom: 'Le corps', src: 'labo/body.webp', txt: 'Le sang livre l’oxygène partout : aux muscles, au cerveau… puis il retourne au cœur.' }
    ];
    const depart = { x: .14, y: .3 };
    const pts = [depart, ...haltes];
    const marq = haltes.map((a) => img(a.src, `position:absolute;left:${a.x * 100}%;top:${a.y * 100}%;height:clamp(70px,16vmin,120px);transform:translate(-50%,-50%);filter:drop-shadow(0 0 16px #ffe08a)`));
    const dit = h('div', { class: 'p5-say' }, 'Voyage simplifié (fiction pédagogique) : appuie sur « Avancer » !');
    let k = 0, pos = { x: depart.x, y: depart.y }, anim = false;
    const place = () => { bulle.style.left = `calc(${pos.x * 100}% - ${bulle.offsetWidth / 2}px)`; bulle.style.top = `calc(${pos.y * 100}% - ${bulle.offsetHeight / 2}px)`; };
    const bt = h('button', { type: 'button', class: 'p5-btn' }, 'Avancer ▶');
    bt.onclick = () => {
      if (anim) return;
      if (k >= haltes.length) { sauve('voyage', true); return hall(); }
      anim = true; bt.disabled = true; const a = { ...pos }, b = haltes[k], t0 = performance.now(), D = 2600;
      const cx = (a.x + b.x) / 2 + (k % 2 ? .08 : -.08), cy = (a.y + b.y) / 2 + .12;
      const f = (t) => {
        const u = Math.min(1, (t - t0) / D), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, v = 1 - e;
        pos.x = v * v * a.x + 2 * v * e * cx + e * e * b.x; pos.y = v * v * a.y + 2 * v * e * cy + e * e * b.y; place();
        bg.style.backgroundPosition = `${50 - e * 12 - k * 10}% ${50 + e * 6}%`;
        if (u < 1) raf = requestAnimationFrame(f);
        else { anim = false; bt.disabled = false; dit.textContent = `🫀 ${b.nom} — ${b.txt}`; chime(); k++; bt.textContent = k >= haltes.length ? 'Terminer ✅' : 'Avancer ▶'; }
      };
      dit.textContent = 'On y va…'; raf = requestAnimationFrame(f);
    };
    ecran([bg, voile, ...marq, bulle, dit, h('div', { class: 'p5-bar' }, bt), entete('Le voyage dans le corps', hall)]);
    place(); window.addEventListener('resize', place, { once: true });
  }

  // ---- 5. instruments : stéthoscope
  function instruments() {
    const bg = h('div', { class: 'p5-bg', style: `background-image:url(${A}corps/coeur_bureau.webp);filter:brightness(.55)` });
    const patient = h('div', { style: 'position:absolute;left:50%;top:80px;bottom:110px;aspect-ratio:420/941;transform:translateX(-50%)' }, img('labo/body.webp', 'width:100%;height:100%;filter:drop-shadow(0 0 20px #7fd6ff);pointer-events:none'));
    const poitrine = h('div', { style: 'position:absolute;left:56%;top:31%;width:26%;aspect-ratio:1;transform:translate(-50%,-50%);border:3px dashed #ffd166aa;border-radius:50%' });
    patient.append(poitrine);
    const ecg = h('canvas', { width: 360, height: 110, style: 'position:absolute;left:14px;top:84px;width:min(46vw,300px);height:auto;background:#0a1b26dd;border:2px solid #3b6a86;border-radius:12px;z-index:5' });
    const ctx = ecg.getContext('2d'); let ph = 0, ecoute = false;
    const dessin = (t) => { ctx.clearRect(0, 0, 360, 110); ctx.strokeStyle = '#7fe0a8'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x < 360; x++) { const u = ((x + t / 6) % 120) / 120; let y = 60; if (ecoute) { if (u > .1 && u < .16) y -= (u - .1) * 400; else if (u >= .16 && u < .22) y += (u - .16) * 600 - 24; else if (u >= .22 && u < .27) y = 60 + 36 - (u - .22) * 720; } ctx.lineTo(x, y); } ctx.stroke();
      ctx.fillStyle = '#9fe6bd'; ctx.font = '700 15px Nunito,sans-serif'; ctx.fillText(ecoute ? 'Écoute : toum-ta, toum-ta…' : 'Pose le stéthoscope sur la poitrine', 10, 18); raf = requestAnimationFrame(dessin); };
    const steth = h('div', { style: 'position:absolute;right:8%;top:48%;width:clamp(90px,16vmin,140px);cursor:grab;z-index:8;touch-action:none;filter:drop-shadow(0 0 16px #ffe29a)' });
    steth.innerHTML = '<svg viewBox="-60 -90 140 190"><path d="M-38 -70 C-44 -20 -20 0 0 0 C20 0 44 -20 38 -70" stroke="#2a3550" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M0 0 L0 30 C0 56 30 56 36 34" stroke="#2a3550" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-38" cy="-74" r="6" fill="#e9c46a"/><circle cx="38" cy="-74" r="6" fill="#e9c46a"/><circle cx="38" cy="36" r="17" fill="#e9c46a" stroke="#8a5f14" stroke-width="3"/><circle cx="38" cy="36" r="9" fill="#e9eef8"/></svg>';
    const dit = h('div', { class: 'p5-say' }, 'Glisse le stéthoscope sur la poitrine du patient.');
    const home = { r: '8%', t: '48%' };
    let dx = 0, dy = 0, on = false;
    steth.onpointerdown = (ev) => { on = true; const r = steth.getBoundingClientRect(); dx = ev.clientX - r.left; dy = ev.clientY - r.top; steth.setPointerCapture(ev.pointerId); steth.style.right = 'auto'; };
    steth.onpointermove = (ev) => { if (on) { steth.style.left = ev.clientX - dx + 'px'; steth.style.top = ev.clientY - dy + 'px'; } };
    steth.onpointerup = () => {
      on = false; const r = steth.getBoundingClientRect(), c = poitrine.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width * .75 - (c.left + c.width / 2), r.top + r.height * .75 - (c.top + c.height / 2));
      if (d < Math.max(60, c.width)) { ecoute = true; dit.textContent = '🩺 Tu entends le cœur : toum-ta, toum-ta !'; battement(6); setTimeout(() => Q[2](hall), 5200); }
      else { steth.style.left = 'auto'; steth.style.right = home.r; steth.style.top = home.t; dit.textContent = 'Presque ! Pose-le sur le cercle en pointillés, du côté du cœur.'; }
    };
    ecran([bg, patient, ecg, steth, dit, entete('Les instruments', hall)]);
    raf = requestAnimationFrame(dessin);
  }

  function fermer() { cancelAnimationFrame(raf); if (root) { root.remove(); root = null; } topInfo = null; }
  function ouvrir() {
    if (root) return;
    if (!document.getElementById('p51-css')) document.head.append(h('style', { id: 'p51-css' }, CSS));
    root = h('div', { id: 'p51', role: 'dialog', 'aria-label': 'Le Palais du corps humain' });
    document.body.append(root);
    etat().ecoute || etat().q.some(Boolean) ? hall() : portail();
  }
  window.__p51 = ouvrir;
})();

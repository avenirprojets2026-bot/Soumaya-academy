// La Chasse au trésor de la Crique des Sirènes (6 étapes, 3 niveaux : P4, P4 avancé, Pré-P5).
// Module autonome : ouvert depuis la carte des mondes. Aucune activité existante n'est modifiée.
(() => {
  const A = 'assets/tresor13/';
  const KEY = 'tresor13-soumaya';
  const lire = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const ecrire = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ignoré */ } };
  const h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v);
    }
    kids.flat().forEach((c) => c != null && e.append(c instanceof Node ? c : document.createTextNode(c)));
    return e;
  };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
  const num = (s) => { const t = String(s || '').replace(/\s/g, '').replace(',', '.').replace(/[€a-z]+$/i, ''); const n = parseFloat(t); return isNaN(n) ? null : n; };
  // heure « 10:50 », « 10h50 », « 10 h 50 », « 10h » → minutes
  const heure = (s) => { const m = String(s || '').toLowerCase().replace(/\s/g, '').match(/^(\d{1,2})(?:[h:.](\d{0,2}))?(?:min)?$/); if (!m) return null; return (+m[1]) * 60 + (+(m[2] || 0)); };
  const dire = (t) => { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* pas de voix */ } };

  const CSS = `
  #tr13{position:fixed;inset:0;z-index:2147483000;background:#070a1e;color:#fdf6e3;font-family:Nunito,system-ui,sans-serif;overflow:hidden;user-select:none}
  #tr13 .st{position:absolute;left:50%;top:50%;width:min(100vw,177.8vh);aspect-ratio:16/9;transform:translate(-50%,-50%);overflow:hidden}
  #tr13 .bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;animation:tr13cam 22s ease-in-out infinite alternate}
  @keyframes tr13cam{from{transform:scale(1) translate(0,0)}to{transform:scale(1.06) translate(-1.5%,-1%)}}
  #tr13 .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000a,#0000);z-index:3}
  #tr13 .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #tr13 .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,18px);padding:10px 16px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #tr13 .btn.sec{background:#2a2f6b;color:#fff;box-shadow:0 4px 0 #14173a}
  #tr13 .btn.on{outline:3px solid #fff}
  #tr13 .card{position:absolute;right:2%;bottom:3%;width:min(46%,560px);max-height:78%;overflow:auto;background:#0d1238ee;border:2px solid #ffd16655;border-radius:18px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #tr13 .card.tab{max-height:42%}
  @media (min-aspect-ratio:1/1){#tr13 .card.tab{left:2%;right:auto;width:min(60%,700px)}}
  #tr13 .say{position:absolute;left:2%;top:13%;max-width:44%;background:#fffbe9;color:#2b2140;border-radius:16px;padding:10px 14px;font-weight:700;font-size:clamp(13px,1.9vw,18px);z-index:3;pointer-events:none}
  #tr13 .say.bas{top:auto;bottom:3%;left:auto;right:2%;max-width:34%}
  #tr13 .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
  #tr13 .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:7px 10px}
  #tr13 h3{margin:4px 0 8px;font-size:clamp(16px,2.3vw,22px);color:#ffd166}
  #tr13 .q{font-size:clamp(14px,2vw,19px);line-height:1.4;margin:6px 0}
  #tr13 input{font-size:clamp(16px,2.2vw,20px);padding:8px 10px;border-radius:10px;border:2px solid #8b93ff;background:#fff;color:#1b1240;width:min(240px,60%)}
  #tr13 .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #tr13 .chips.rose{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,44px);gap:6px;background:radial-gradient(circle,#ffd16633 0 22px,transparent 23px);width:max-content}
  #tr13 .chip{background:#24306f;color:#fff;border:2px solid #6d7cff;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}
  #tr13 .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #tr13 .fb{margin-top:8px;font-weight:700;min-height:1.4em}
  #tr13 .ok{color:#7dffb1}#tr13 .ko{color:#ffb3b3}#tr13 .hint{color:#ffe6a3}
  #tr13 .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e8e2ff;font-size:clamp(13px,1.7vw,16px)}
  #tr13 .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  #tr13 .bd{position:absolute;display:flex;align-items:center;justify-content:center;background:#0e1230e6;border-radius:6px;color:#ffce5c;font-weight:800;font-size:clamp(9px,1.6vw,22px);letter-spacing:.5px;cursor:pointer;z-index:2;opacity:0;animation:tr13flip .5s forwards}
  #tr13 .bd.hl{outline:3px solid #7dffb1}
  @keyframes tr13flip{from{opacity:0;transform:rotateX(90deg)}to{opacity:1;transform:none}}
  #tr13 .plq{position:absolute;left:24.4%;top:28.4%;width:9.4%;height:25.6%;display:flex;align-items:center;justify-content:center;font:900 clamp(26px,6vw,92px) Georgia,serif;color:#7a4a14;text-shadow:0 0 6px #ffe2a0;opacity:0;transition:opacity 1.2s;z-index:2}
  #tr13 .star{position:absolute;width:2.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#fff6c8,#ffd166 45%,#ffd16600 70%);opacity:.15;transition:opacity .6s,transform .6s;z-index:2}
  #tr13 .star.lit{opacity:1;transform:scale(1.5)}
  #tr13 .map{display:flex;gap:6px;flex-wrap:wrap}
  #tr13 .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(#3b1f7aee,#070a1eee);z-index:5;text-align:center;padding:20px}
  @media (max-aspect-ratio:1/1){#tr13 .st{top:0;transform:translateX(-50%)}#tr13 .card,#tr13 .card.tab{left:2%;right:2%;width:auto;bottom:2%;max-height:calc(98vh - 56.25vw - 8px)}#tr13 .say{max-width:90%}}
  `;

  const NIV = [['n1', '🟢 Niveau 1 · P4'], ['n2', '⭐ Niveau 2 · P4 avancé'], ['n3', '🟣 Niveau 3 · Pré-P5 (facultatif)']];

  // Types : t (texte), n (nombre), h (heure), c (choix unique), m (choix multiple), o (ordre), b (ligne du tableau)
  const ETAPES = [
    { id: 't0', titre: '1 · L’arrivée dans la Crique des Sirènes', dit: 'Une bouteille ! Il y a une carte déchirée dedans… Muezza, le trésor existe !', rose: true, q: {
      n1: [{ q: 'Soumaya regarde vers le nord. Elle fait un quart de tour vers la droite. Vers où regarde-t-elle ? Touche la rose des vents.', t: 'c', ch: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], r: 'E', rose: true, ind: ['Un quart de tour à droite depuis le nord…'], c: 'Vers l’est (E).' }],
      n2: [{ q: 'Consigne : 3 pas vers le nord, 2 pas vers l’est, 3 pas vers le sud. Dans quelle direction est Soumaya par rapport à son départ ?', t: 'c', ch: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], r: 'E', rose: true, ind: ['Les pas vers le nord et vers le sud s’annulent.'], c: 'À l’est : les 3 pas nord et les 3 pas sud s’annulent, il reste 2 pas vers l’est.' },
           { q: 'À combien de pas de son départ est-elle ?', t: 'n', r: 2, ind: ['Seuls les pas vers l’est comptent.'], c: '2 pas.' }],
      n3: [{ q: 'Face au nord, Soumaya fait un demi-tour puis un quart de tour à gauche. Vers où regarde-t-elle ?', t: 'c', ch: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], r: 'E', rose: true, ind: ['Demi-tour : elle regarde le sud.', 'Depuis le sud, un quart de tour à gauche…'], c: 'Demi-tour : sud ; quart de tour à gauche depuis le sud : est.' }] } },
    { id: 't1', titre: '2 · La carte au trésor quadrillée', dit: 'La croix rouge est sur la carte… et chaque carreau vaut 10 mètres !', q: {
      n1: [{ q: 'Le phare est dans la colonne C et la ligne 2. Écris sa case (ex. B4).', t: 't', r: ['c2', 'c 2'], ind: ['On écrit la lettre puis le chiffre.'], c: 'C2.' }],
      n2: [{ q: '1 carreau = 10 m. Du bateau au trésor : 4 carreaux vers l’est puis 3 vers le nord. Combien de mètres en tout ?', t: 'n', r: 70, ind: ['4 + 3 carreaux.', '7 × 10 m.'], c: '7 carreaux × 10 m = 70 m.' }],
      n3: [{ q: 'Chemin A : 6 puis 5 carreaux. Chemin B : 9 carreaux. 1 carreau = 10 m. De combien de mètres le chemin le plus court est-il plus court ?', t: 'n', r: 20, ind: ['A = 11 carreaux = 110 m ; B = 90 m.'], c: 'A = 110 m, B = 90 m : B est plus court de 20 m.' }] } },
    { id: 't2', titre: '3 · L’épave du bateau pirate', dit: 'Le coffre a un code à 4 chiffres. La réponse du problème, c’est le code !', q: {
      n1: [{ q: 'Le pirate avait 3 sacs de 125 pièces. Combien de pièces en tout ?', t: 'n', r: 375, ind: ['125 + 125 + 125.'], c: '3 × 125 = 375 pièces.' }],
      n2: [{ q: 'Code = 3 sacs de 248 pièces, moins 6 pièces perdues. Quel est le code ? (écris le nombre)', t: 'n', r: 738, ind: ['3 × 248 = ?', '744 − 6.'], c: '3 × 248 = 744 ; 744 − 6 = 738 → code 0738.' }],
      n3: [{ q: 'Le capitaine partage 1 260 pièces entre 4 marins, puis garde le double d’une part. Combien de pièces garde-t-il ?', t: 'n', r: 630, ind: ['1 260 ÷ 4 = ?', 'Puis multiplie par 2.'], c: '1 260 ÷ 4 = 315 ; 315 × 2 = 630 pièces.' }] } },
    { id: 't3', titre: '4 · La grotte des cristaux et la marée', dit: 'La mer monte ! Il faut sortir avant la marée haute !', q: {
      n1: [{ q: 'Il est 17 h 40. La marée haute est à 18 h 15. Combien de minutes reste-t-il ?', t: 'n', r: 35, ind: ['17 h 40 → 18 h 00 : 20 min.'], c: '20 + 15 = 35 minutes.' }],
      n2: [{ q: 'L’eau monte de 4 cm toutes les 5 minutes. De combien de centimètres monte-t-elle en 35 minutes ?', t: 'n', r: 28, ind: ['Combien de fois 5 minutes dans 35 ?', '7 × 4 cm.'], c: '35 ÷ 5 = 7 ; 7 × 4 = 28 cm.' }],
      n3: [{ q: 'Marée basse à 11 h 55, marée haute à 18 h 07. Combien de temps entre les deux ? (ex. 5h20)', t: 'h', r: 372, ind: ['11 h 55 → 12 h 00 : 5 min.', 'Puis 12 h → 18 h 07.'], c: '5 min + 6 h 07 = 6 h 12.' }] } },
    { id: 't4', titre: '5 · Le phare et le message secret', dit: 'Chaque nombre cache une lettre… A vaut 1, B vaut 2 !', q: {
      n1: [{ q: 'Code : A = 1, B = 2, C = 3… Quelle lettre vaut 5 ?', t: 't', r: ['e'], ind: ['A, B, C, D…'], c: 'E.' }],
      n2: [{ q: 'Décode le message : 16 – 8 – 1 – 18 – 5.', t: 't', r: ['phare'], ind: ['16 = P.', 'P, H, A…'], c: 'P – H – A – R – E : PHARE.' }],
      n3: [{ q: '« Le trésor dort là où l’ombre du phare touche le sable à midi. » À midi, en Belgique, vers où est tournée l’ombre ?', t: 'c', ch: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], r: 'N', rose: true, ind: ['À midi, le Soleil est au sud.'], c: 'Vers le nord : le Soleil est au sud, l’ombre part à l’opposé.' }] } },
    { id: 't5', titre: '6 · Le trésor découvert', dit: 'Waouh ! Muezza, on l’a trouvé ! Il faut le partager équitablement !', q: {
      n1: [{ q: 'Il y a 12 perles pour 3 enfants. Combien chacun en reçoit-il ?', t: 'n', r: 4, ind: ['12 ÷ 3.'], c: '4 perles.' }],
      n2: [{ q: 'Soumaya garde 1/4 des 48 pièces d’or. Combien de pièces garde-t-elle ?', t: 'n', r: 12, ind: ['Un quart, c’est diviser par 4.'], c: '48 ÷ 4 = 12 pièces.' }],
      n3: [{ q: 'Sur 60 coquillages, 1/3 sont roses et 1/4 sont bleus. Combien ne sont ni roses ni bleus ?', t: 'n', r: 25, ind: ['Roses : 60 ÷ 3 ; bleus : 60 ÷ 4.', '60 − 20 − 15.'], c: 'Roses 20, bleus 15 ; 60 − 35 = 25 coquillages.' }] } },
  ];
  const FICHES = {};
  const ROSE = { N: [1, 0], NE: [2, 0], E: [2, 1], SE: [2, 2], S: [1, 2], SO: [0, 2], O: [0, 1], NO: [0, 0] };
  const roseStyle = (x) => { const p = ROSE[x]; return p ? `grid-column:${p[0] + 1};grid-row:${p[1] + 1};justify-self:center` : ''; };
  let root, st, etat;

  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }

  function ouvrir() {
    if (!document.getElementById('tr13css')) document.head.append(h('style', { id: 'tr13css' }, CSS));
    fermer();
    const sv = lire();
    etat = { i: 0, niv: sv.niv || 'n2', etoiles: sv.etoiles || 0 };
    root = h('div', { id: 'tr13', role: 'dialog', 'aria-label': 'La Chasse au trésor' });
    st = h('div', { class: 'st' });
    root.append(st);
    document.body.append(root);
    etape(0);
  }

  function barre(titre) {
    return h('div', { class: 'top' },
      h('b', null, '🏴‍☠️ ' + titre), h('span', { class: 'cnt', style: 'font-weight:800;color:#ffd166' }, '⭐ ' + etat.etoiles + '/12'),
      h('button', { class: 'btn sec', type: 'button', onclick: () => etape(Math.max(0, etat.i - 1)), 'aria-label': 'Étape précédente' }, '◀'),
      h('button', { class: 'btn sec', type: 'button', onclick: () => etape(Math.min(ETAPES.length - 1, etat.i + 1)), 'aria-label': 'Étape suivante' }, '▶'),
      h('button', { class: 'btn', type: 'button', onclick: fermer }, '✖ Fermer'));
  }

  function etape(i) {
    etat.i = i; etat.qi = 0;
    const E = ETAPES[i];
    root.querySelectorAll('.card').forEach((c) => c.remove());
    st.replaceChildren(h('img', { class: 'bg', src: A + E.id + '.webp', alt: '' }), barre(E.titre), h('div', { class: 'say' + (E.tableau ? ' bas' : '') }, '💬 ' + E.dit));
    dire(E.dit);
    if (false) TABLEAU0.forEach((row, r) => row.forEach((txt, c) => {
      const b = h('div', { class: 'bd', 'data-row': r, style: `left:${COLS[c][0] * 100}%;width:${(COLS[c][1] - COLS[c][0]) * 100}%;top:${(LIGNES_Y[r] - 0.026) * 100}%;height:5.2%;animation-delay:${(r * 3 + c) * 0.12}s` }, txt);
      b.onclick = () => etat.surLigne && etat.surLigne(r);
      st.append(b);
    }));
    if (E.porte) {
      st.append(h('div', { class: 'plq', id: 'tr13plq' }, '13'));
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        st.append(h('div', { class: 'star' + (k < etat.etoiles ? ' lit' : ''), 'data-k': k, style: `left:${(29.1 + Math.cos(a) * 7.2 - 1.1)}%;top:${(41.2 + Math.sin(a) * 23.5 - 2)}%` }));
      }
    }
    carte();
  }

  function allumer() {
    etat.etoiles = Math.min(12, etat.etoiles + 1);
    ecrire({ niv: etat.niv, etoiles: etat.etoiles });
    st.querySelectorAll('.star').forEach((s) => s.classList.toggle('lit', +s.dataset.k < etat.etoiles));
    const cn = st.querySelector('.cnt'); if (cn) cn.textContent = '⭐ ' + etat.etoiles + '/12';
  }

  function carte() {
    const E = ETAPES[etat.i];
    const liste = E.q[etat.niv];
    const Q = liste[etat.qi];
    const old = root.querySelector('.card'); if (old) old.remove();
    const lv = h('div', { class: 'lv' }, NIV.map(([k, t]) => h('button', { class: 'btn sec' + (etat.niv === k ? ' on' : ''), type: 'button', onclick: () => { etat.niv = k; etat.qi = 0; ecrire({ niv: k, etoiles: etat.etoiles }); carte(); } }, t)));
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    let essais = 0, ind = 0, fini = false;
    let zone, lireRep;
    st.querySelectorAll('.bd').forEach((b) => b.classList.remove('hl'));
    etat.surLigne = null;
    if (Q.t === 't' || Q.t === 'n' || Q.t === 'h') {
      const inp = h('input', { type: 'text', inputmode: Q.t === 't' ? 'text' : 'decimal', 'aria-label': 'Ta réponse', autocomplete: 'off' });
      inp.onkeydown = (e) => { if (e.key === 'Enter') valider(); };
      zone = inp; lireRep = () => inp.value;
    } else if (Q.t === 'f') {
      const vus = new Set(); let choix = null;
      const fiche = h('div', { class: 'corr' });
      const rep = h('div', { class: 'chips' });
      let tabs;
      const montre = (n) => { vus.add(n); const F = FICHES[n]; const ex = h('div', { class: 'q ok', style: 'display:none' }, F[3]);
        fiche.replaceChildren(h('b', null, n === F[0] ? n : n + ' · ' + F[0]), h('div', null, F[1]), h('div', { class: 'q' }, '❓ ' + F[2]), h('button', { class: 'btn sec', type: 'button', onclick: () => { ex.style.display = 'block'; } }, 'Afficher l’explication'), ex);
        tabs.querySelectorAll('.chip').forEach((b) => b.classList.toggle('sel', b.textContent === n));
        if (vus.size === 3 && !rep.childElementCount) { rep.append(h('div', { class: 'q', style: 'width:100%' }, 'Ta réponse :'), ...Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { choix = x; rep.querySelectorAll('.chip').forEach((y) => y.classList.toggle('sel', y === b)); }; return b; })); } };
      tabs = h('div', { class: 'chips' }, Q.ch.map((n) => h('button', { class: 'chip', type: 'button', onclick: () => montre(n) }, n)));
      zone = h('div', null, tabs, fiche, rep); montre(Q.ch[0]);
      lireRep = () => (vus.size < 3 ? '' : choix);
    } else if (Q.t === 'k') {
      let m = 12 * 60;
      const NS = 'http://www.w3.org/2000/svg';
      const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 200 200'); sv.setAttribute('width', '150'); sv.setAttribute('height', '150');
      let inner = '<circle cx="100" cy="100" r="94" fill="#10164a" stroke="#ffd166" stroke-width="6"/>';
      for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; inner += `<text x="${100 + Math.sin(a) * 74}" y="${100 - Math.cos(a) * 74 + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#ffe6a3" font-family="Georgia,serif">${k}</text>`; }
      for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, r1 = k % 5 ? 88 : 84; inner += `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * 91}" y2="${100 - Math.cos(a) * 91}" stroke="#ffd166" stroke-width="${k % 5 ? 1 : 2.5}"/>`; }
      inner += '<line id="hh" x1="100" y1="100" x2="100" y2="52" stroke="#ffd166" stroke-width="8" stroke-linecap="round"/><line id="mm" x1="100" y1="100" x2="100" y2="26" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="7" fill="#ffd166"/>';
      sv.innerHTML = inner;
      const lab = h('div', { class: 'q', style: 'font-weight:800' });
      const maj = () => { const hh = Math.floor(m / 60) % 24, mi = m % 60; sv.querySelector('#hh').setAttribute('transform', `rotate(${(hh % 12) * 30 + mi / 2} 100 100)`); sv.querySelector('#mm').setAttribute('transform', `rotate(${mi * 6} 100 100)`); lab.textContent = 'Horloge : ' + String(hh).padStart(2, '0') + ' h ' + String(mi).padStart(2, '0'); };
      const bt = (t, d) => h('button', { class: 'chip', type: 'button', onclick: () => { m = (m + d + 1440) % 1440; maj(); } }, t);
      zone = h('div', { style: 'display:flex;gap:12px;align-items:center;flex-wrap:wrap' }, sv, h('div', null, lab, h('div', { class: 'chips' }, bt('− 1 h', -60), bt('+ 1 h', 60), bt('− 5 min', -5), bt('+ 5 min', 5))));
      maj(); lireRep = () => m;
    } else if (Q.t === 'c' || Q.t === 'm') {
      const sel = new Set();
      zone = h('div', { class: 'chips' + (Q.rose ? ' rose' : '') }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button', style: Q.rose ? roseStyle(x) : '' }, x); b.onclick = () => { if (Q.t === 'c') { sel.clear(); zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } if (sel.has(x)) { sel.delete(x); b.classList.remove('sel'); } else { sel.add(x); b.classList.add('sel'); } }; return b; }));
      lireRep = () => [...sel];
    } else if (Q.t === 'o') {
      const ordre = [];
      const aff = h('div', { class: 'q' }, 'Ton ordre : —');
      zone = h('div', null, h('div', { class: 'chips' }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { if (ordre.includes(x)) return; ordre.push(x); b.classList.add('sel'); aff.textContent = 'Ton ordre : ' + ordre.join(' > '); }; return b; })), aff,
        h('button', { class: 'btn sec', type: 'button', onclick: () => { ordre.length = 0; aff.textContent = 'Ton ordre : —'; zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } }, '↺ Recommencer'));
      lireRep = () => ordre;
    } else if (Q.t === 'b') {
      let choix = null;
      zone = h('div', { class: 'q hint' }, '👆 Touche une ligne du tableau.');
      etat.surLigne = (r) => { choix = r; st.querySelectorAll('.bd').forEach((b) => b.classList.toggle('hl', +b.dataset.row === r)); zone.textContent = '👉 Ligne choisie : ' + ''; };
      lireRep = () => choix;
    }
    const juste = (v) => {
      if (Q.t === 't') return Q.r.includes(norm(v));
      if (Q.t === 'n') { const n = num(v); return n !== null && Math.abs(n - Q.r) < 0.001; }
      if (Q.t === 'h') { const m = heure(v); if (m !== null) return m === Q.r; const n = num(v); return n !== null && Math.abs(n * 60 - Q.r) < 0.5; }
      if (Q.t === 'c') return v.length === 1 && v[0] === Q.r;
      if (Q.t === 'm') return v.length === Q.r.length && Q.r.every((x) => v.includes(x));
      if (Q.t === 'o') return v.length === Q.r.length && Q.r.every((x, k) => v[k] === x);
      if (Q.t === 'b') return v === Q.r;
      if (Q.t === 'k') return v === Q.r;
      if (Q.t === 'f') return v === Q.r;
      return false;
    };
    const vide = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
    const corr = h('div');
    const suite = h('div', { class: 'row' });
    function montrerSuite() {
      const dern = etat.qi >= liste.length - 1;
      suite.replaceChildren(h('button', { class: 'btn', type: 'button', onclick: () => { if (!dern) { etat.qi++; carte(); } else if (etat.i < ETAPES.length - 1) etape(etat.i + 1); else finale(); } }, dern ? (etat.i < ETAPES.length - 1 ? 'Étape suivante ▶' : 'Ouvrir le trésor 💎') : 'Question suivante ▶'));
    }
    function valider() {
      if (fini) return;
      const v = lireRep();
      if (vide(v)) { fb.className = 'fb hint'; fb.textContent = Q.t === 'f' ? 'Ouvre d’abord les trois fiches, puis choisis ta réponse.' : 'Écris ou choisis une réponse d’abord.'; return; }
      if (juste(v)) {
        fini = true; fb.className = 'fb ok'; fb.textContent = '✅ Bravo, c’est juste !'; dire('Bravo !');
        corr.replaceChildren(h('div', { class: 'corr' }, '📘 ' + Q.c)); allumer(); montrerSuite();
      } else {
        essais++;
        fb.className = 'fb ko'; fb.textContent = essais < 2 ? '❌ Pas encore. Relis bien et réessaie.' : '❌ Ce n’est pas encore ça.';
        if (essais >= 2) { fini = true; corr.replaceChildren(h('div', { class: 'corr' }, '📘 Correction : ' + Q.c)); montrerSuite(); }
      }
    }
    const btnInd = h('button', { class: 'btn sec', type: 'button', onclick: () => { if (ind < Q.ind.length) { fb.className = 'fb hint'; fb.textContent = '💡 Indice ' + (ind + 1) + ' : ' + Q.ind[ind]; ind++; } else { fb.className = 'fb hint'; fb.textContent = '💡 Plus d’indice : essaie !'; } } }, '💡 Indice');
    const card = h('div', { class: 'card' }, h('h3', null, E.titre), lv,
      h('div', { class: 'q' }, `Question ${etat.qi + 1}/${liste.length} — ${Q.q}`),
      h('button', { class: 'btn sec', type: 'button', onclick: () => dire(Q.q), style: 'margin:4px 0' }, '🔊 Écouter'),
      zone, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: valider }, 'Valider'), btnInd), fb, corr, suite);
    if (E.tableau) card.classList.add('tab');
    root.append(card);
  }

  function finale() {
    root.querySelectorAll('.card').forEach((c) => c.remove());
    const p = st.querySelector('#tr13plq'); if (p) p.style.opacity = '1';
    while (etat.etoiles < 12) allumer();
    dire('Le trésor est à toi ! Bravo Soumaya, tu es une vraie chasseuse de trésor.');
    setTimeout(() => {
      st.append(h('div', { class: 'end' },
        h('div', { style: 'font-size:clamp(40px,8vw,90px)' }, '✨💎✨'),
        h('h2', { style: 'margin:0;color:#ffd166;font-size:clamp(22px,4vw,40px)' }, 'Le trésor de la Crique des Sirènes !'),
        h('p', { style: 'max-width:640px;font-size:clamp(15px,2.2vw,20px)' }, 'Bravo Soumaya ! Rose des vents, carte quadrillée, code du coffre, marées, message secret et partage du trésor : tu as tout résolu. Les 12 étoiles brillent pour toi !'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: () => { etat.etoiles = 0; ecrire({ niv: etat.niv, etoiles: 0 }); etape(0); } }, '🔁 Refaire le voyage'),
          h('button', { class: 'btn sec', type: 'button', onclick: fermer }, '✖ Fermer'))));
    }, 1400);
  }

  window.__tr13 = ouvrir;
})();

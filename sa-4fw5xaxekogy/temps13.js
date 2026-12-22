// Archives du Temps — « Le grand voyage dans le temps » (6 étapes, 3 niveaux : P4, P4 avancé, Pré-P5).
// Module autonome : ouvert depuis les Archives (hotspot « Le grand voyage dans le temps »). Aucune activité existante n'est modifiée.
(() => {
  const A = 'assets/temps13/';
  const KEY = 'temps13-soumaya';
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
  #t13{position:fixed;inset:0;z-index:2147483000;background:#070a1e;color:#fdf6e3;font-family:Nunito,system-ui,sans-serif;overflow:hidden;user-select:none}
  #t13 .st{position:absolute;left:50%;top:50%;width:min(100vw,177.8vh);aspect-ratio:16/9;transform:translate(-50%,-50%);overflow:hidden}
  #t13 .bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;animation:t13cam 22s ease-in-out infinite alternate}
  @keyframes t13cam{from{transform:scale(1) translate(0,0)}to{transform:scale(1.06) translate(-1.5%,-1%)}}
  #t13 .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000a,#0000);z-index:3}
  #t13 .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #t13 .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,18px);padding:10px 16px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #t13 .btn.sec{background:#2a2f6b;color:#fff;box-shadow:0 4px 0 #14173a}
  #t13 .btn.on{outline:3px solid #fff}
  #t13 .card{position:absolute;right:2%;bottom:3%;width:min(46%,560px);max-height:78%;overflow:auto;background:#0d1238ee;border:2px solid #ffd16655;border-radius:18px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #t13 .card.tab{max-height:42%}
  @media (min-aspect-ratio:1/1){#t13 .card.tab{left:2%;right:auto;width:min(60%,700px)}}
  #t13 .say{position:absolute;left:2%;top:13%;max-width:44%;background:#fffbe9;color:#2b2140;border-radius:16px;padding:10px 14px;font-weight:700;font-size:clamp(13px,1.9vw,18px);z-index:3;pointer-events:none}
  #t13 .say.bas{top:auto;bottom:3%;left:auto;right:2%;max-width:34%}
  #t13 .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
  #t13 .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:7px 10px}
  #t13 h3{margin:4px 0 8px;font-size:clamp(16px,2.3vw,22px);color:#ffd166}
  #t13 .q{font-size:clamp(14px,2vw,19px);line-height:1.4;margin:6px 0}
  #t13 input{font-size:clamp(16px,2.2vw,20px);padding:8px 10px;border-radius:10px;border:2px solid #8b93ff;background:#fff;color:#1b1240;width:min(240px,60%)}
  #t13 .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #t13 .chips.rose{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,44px);gap:6px;background:radial-gradient(circle,#ffd16633 0 22px,transparent 23px);width:max-content}
  #t13 .chip{background:#24306f;color:#fff;border:2px solid #6d7cff;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}
  #t13 .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #t13 .fb{margin-top:8px;font-weight:700;min-height:1.4em}
  #t13 .ok{color:#7dffb1}#t13 .ko{color:#ffb3b3}#t13 .hint{color:#ffe6a3}
  #t13 .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e8e2ff;font-size:clamp(13px,1.7vw,16px)}
  #t13 .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  #t13 .bd{position:absolute;display:flex;align-items:center;justify-content:center;background:#0e1230e6;border-radius:6px;color:#ffce5c;font-weight:800;font-size:clamp(9px,1.6vw,22px);letter-spacing:.5px;cursor:pointer;z-index:2;opacity:0;animation:t13flip .5s forwards}
  #t13 .bd.hl{outline:3px solid #7dffb1}
  @keyframes t13flip{from{opacity:0;transform:rotateX(90deg)}to{opacity:1;transform:none}}
  #t13 .plq{position:absolute;left:24.4%;top:28.4%;width:9.4%;height:25.6%;display:flex;align-items:center;justify-content:center;font:900 clamp(26px,6vw,92px) Georgia,serif;color:#7a4a14;text-shadow:0 0 6px #ffe2a0;opacity:0;transition:opacity 1.2s;z-index:2}
  #t13 .star{position:absolute;width:2.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#fff6c8,#ffd166 45%,#ffd16600 70%);opacity:.15;transition:opacity .6s,transform .6s;z-index:2}
  #t13 .star.lit{opacity:1;transform:scale(1.5)}
  #t13 .map{display:flex;gap:6px;flex-wrap:wrap}
  #t13 .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(#3b1f7aee,#070a1eee);z-index:5;text-align:center;padding:20px}
  @media (max-aspect-ratio:1/1){#t13 .st{top:0;transform:translateX(-50%)}#t13 .card,#t13 .card.tab{left:2%;right:2%;width:auto;bottom:2%;max-height:calc(98vh - 56.25vw - 8px)}#t13 .say{max-width:90%}}
  `;

  const NIV = [['n1', '🟢 Niveau 1 · P4'], ['n2', '⭐ Niveau 2 · P4 avancé'], ['n3', '🟣 Niveau 3 · Pré-P5 (facultatif)']];

  // Types : t (texte), n (nombre), h (heure), c (choix unique), m (choix multiple), o (ordre), b (ligne du tableau)
  const ETAPES = [
    { id: 'a0', titre: '1 · La Grande Horloge s’éveille', dit: 'Écoute… dong ! dong ! L’horloge nous appelle !', q: {
      n1: [{ q: 'Règle l’horloge sur 3 h 45.', t: 'k', r: 225, ind: ['La petite aiguille est entre le 3 et le 4.', '45 minutes : la grande aiguille est sur le 9.'], c: '3 h 45 : la grande aiguille sur le 9, la petite presque sur le 4.' },
           { q: 'Il est 3 h 45. Combien de minutes manque-t-il pour arriver à 4 h ?', t: 'n', r: 15, ind: ['Une heure = 60 minutes.'], c: '60 − 45 = 15 minutes.' }],
      n2: [{ q: 'Règle l’horloge sur 16 h 25 (heure de l’après-midi).', t: 'k', r: 985, ind: ['16 h, c’est 4 h de l’après-midi.', '25 minutes : la grande aiguille sur le 5.'], c: '16 h 25 = 4 h 25 de l’après-midi : grande aiguille sur le 5.' },
           { q: 'Soumaya part à 13 h 50 et revient à 16 h 25. Combien de temps est-elle partie ? (ex. 2h10)', t: 'h', r: 155, ind: ['De 13 h 50 à 14 h 00 : 10 min.', 'Puis de 14 h à 16 h 25.'], c: '10 min + 2 h + 25 min = 2 h 35.' }],
      n3: [{ q: 'L’horloge prend 4 minutes de retard par jour. Combien de retard après 3 semaines ? (ex. 1h05)', t: 'h', r: 84, ind: ['3 semaines = 21 jours.', '21 × 4 minutes, puis convertis en heures.'], c: '21 × 4 = 84 min = 1 h 24.' }] } },
    { id: 'a1', titre: '2 · La sphère du temps', dit: 'Les anneaux tournent… on part dans le passé !', q: {
      n1: [{ q: 'Touche les époques de la plus ancienne à la plus récente.', t: 'o', ch: ['Moyen Âge', 'Aujourd’hui', 'Préhistoire', 'Antiquité'], r: ['Préhistoire', 'Antiquité', 'Moyen Âge', 'Aujourd’hui'], ind: ['La Préhistoire, c’est avant l’écriture.'], c: 'Préhistoire → Antiquité → Moyen Âge → aujourd’hui.' }],
      n2: [{ q: 'En quel siècle se trouve l’année 1302 ? (écris le nombre)', t: 'n', r: 14, ind: ['L’année 1302 est après 1300.', 'Les années 1301 à 1400 forment le 14e siècle.'], c: '1302 est au XIVe siècle (14e).' },
           { q: 'Écris 14 en chiffres romains.', t: 't', r: ['xiv'], ind: ['X = 10, V = 5, I = 1.', '4 s’écrit IV.'], c: 'XIV (10 + 4).' }],
      n3: [{ q: 'La Belgique est devenue indépendante en 1830. Combien d’années se sont écoulées jusqu’en 2026 ?', t: 'n', r: 196, ind: ['2026 − 1830.'], c: '2026 − 1830 = 196 ans, soit presque deux siècles.' },
           { q: 'En quel siècle se trouve 1830 ? Écris-le en chiffres romains.', t: 't', r: ['xix'], ind: ['1801 à 1900 : le 19e siècle.', '19 = 10 + 9 = X + IX.'], c: 'XIXe siècle.' }] } },
    { id: 'a2', titre: '3 · Au Moyen Âge, devant le château', dit: 'Muezza, regarde ! Un vrai château fort, avec des douves !', q: {
      n1: [{ q: 'À quoi servaient les douves et le pont-levis ?', t: 'c', ch: ['À protéger le château', 'À décorer l’entrée', 'À pêcher des poissons'], r: 'À protéger le château', ind: ['Pense aux attaques.'], c: 'L’eau empêche d’approcher ; on relève le pont-levis pour fermer l’entrée.' }],
      n2: [{ q: 'Sélectionne tout ce que faisait le paysan au Moyen Âge.', t: 'm', ch: ['cultiver la terre', 'vivre au château', 'donner une partie de sa récolte au seigneur', 'commander les chevaliers', 'élever des animaux'], r: ['cultiver la terre', 'donner une partie de sa récolte au seigneur', 'élever des animaux'], ind: ['Le seigneur vit au château et commande.'], c: 'Le paysan cultive la terre, élève des animaux et donne une partie de sa récolte au seigneur, qui le protège.' }],
      n3: [{ q: 'Sélectionne les sources qui aident un historien à connaître le Moyen Âge.', t: 'm', ch: ['les châteaux et les églises', 'les objets des fouilles', 'les manuscrits', 'un dessin animé récent', 'les tapisseries'], r: ['les châteaux et les églises', 'les objets des fouilles', 'les manuscrits', 'les tapisseries'], ind: ['Une source vient de l’époque elle-même.'], c: 'Bâtiments, objets des fouilles, manuscrits et tapisseries datent du Moyen Âge. Un dessin animé récent n’est pas une source de l’époque.' }] } },
    { id: 'a3', titre: '4 · Le grimoire des Grands Explorateurs', dit: 'Le livre s’ouvre… et un navire en sort !', q: {
      n1: [{ q: 'Pourquoi les explorateurs utilisaient-ils une boussole ?', t: 'c', ch: ['Pour trouver le nord', 'Pour mesurer la vitesse', 'Pour connaître l’heure'], r: 'Pour trouver le nord', ind: ['Son aiguille montre toujours la même direction.'], c: 'L’aiguille de la boussole indique le nord : on ne se perd pas en mer.' }],
      n2: [{ q: 'En 1492, Christophe Colomb traverse l’océan Atlantique. Sur quel continent arrive-t-il ?', t: 't', r: ['amerique', 'l amerique'], ind: ['Ce n’est pas l’Asie, même s’il le croyait.'], c: 'En Amérique ; il pensait atteindre l’Asie (les Indes) en allant vers l’ouest.' },
           { q: 'Combien d’années séparent 1492 de 2026 ?', t: 'n', r: 534, ind: ['2026 − 1492.'], c: '2026 − 1492 = 534 ans.' }],
      n3: [{ q: 'Le navire parcourt 150 km par jour. Combien de jours pour 4 500 km ?', t: 'n', r: 30, ind: ['4 500 ÷ 150.', 'Combien de fois 150 dans 450 ?'], c: '4 500 ÷ 150 = 30 jours, soit environ 4 semaines et 2 jours.' }] } },
    { id: 'a4', titre: '5 · La carte de Belgique et la rose des vents', dit: 'La carte se soulève ! On voit la mer, les plaines et les Ardennes !', rose: true, q: {
      n1: [{ q: 'Quelle région de Belgique est la plus haute ?', t: 'c', ch: ['La côte', 'Les Ardennes', 'La Campine'], r: 'Les Ardennes', ind: ['Pense aux forêts et aux collines au sud-est.'], c: 'Les Ardennes, au sud-est : collines et forêts.' }],
      n2: [{ q: 'Depuis Bruxelles, dans quelle direction se trouve la mer du Nord ? Touche la rose des vents.', t: 'c', ch: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], r: 'NO', rose: true, ind: ['La côte est à l’ouest de la Belgique…', '… et un peu vers le nord.'], c: 'Au nord-ouest (NO).' },
           { q: 'Muezza part de Bruxelles vers le sud-est. Où arrive-t-il plutôt ?', t: 'c', ch: ['Dans les Ardennes', 'À la mer du Nord', 'Aux Pays-Bas'], r: 'Dans les Ardennes', ind: ['Le sud-est est à l’opposé du nord-ouest.'], c: 'Dans les Ardennes : la mer est au nord-ouest, les Ardennes au sud-est.' }],
      n3: [{ q: 'Sur la carte, 1 cm représente 20 km. Entre Bruxelles et Liège, il y a 4,5 cm. Quelle est la distance réelle (en km) ?', t: 'n', r: 90, ind: ['4,5 × 20.'], c: '4,5 × 20 = 90 km.' }] } },
    { id: 'a5', titre: '6 · Le juke-box de l’époque de Papa', dit: 'Papa avait des cassettes ! Comment ça marchait ?', q: {
      n1: [{ q: 'Aujourd’hui, qu’est-ce qui remplace la cassette ?', t: 'c', ch: ['La musique en ligne', 'Le téléphone à fil', 'La lettre'], r: 'La musique en ligne', ind: ['La cassette servait à écouter de la musique.'], c: 'La musique en ligne (sur un téléphone ou un ordinateur).' }],
      n2: [{ q: 'Papa avait 9 ans en 1995. En quelle année est-il né ?', t: 'n', r: 1986, ind: ['1995 − 9.'], c: '1995 − 9 = 1986.' },
           { q: 'Quel âge a-t-il en 2026 ?', t: 'n', r: 40, ind: ['2026 − 1986.'], c: '2026 − 1986 = 40 ans.' }],
      n3: [{ q: 'Sélectionne les avantages du téléphone d’aujourd’hui par rapport à celui de 1995.', t: 'm', ch: ['on peut appeler partout', 'il ne faut jamais le recharger', 'on peut envoyer des photos', 'il ne coûte rien', 'on peut chercher une information'], r: ['on peut appeler partout', 'on peut envoyer des photos', 'on peut chercher une information'], ind: ['Attention aux phrases qui sont fausses.'], c: 'On peut appeler partout, envoyer des photos et s’informer. Mais il faut le recharger, il coûte cher et on peut y passer trop de temps.' }] } },
  ];
  const ROSE = { N: [1, 0], NE: [2, 0], E: [2, 1], SE: [2, 2], S: [1, 2], SO: [0, 2], O: [0, 1], NO: [0, 0] };
  const roseStyle = (x) => { const p = ROSE[x]; return p ? `grid-column:${p[0] + 1};grid-row:${p[1] + 1};justify-self:center` : ''; };
  let root, st, etat;

  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }

  function ouvrir() {
    if (!document.getElementById('t13css')) document.head.append(h('style', { id: 't13css' }, CSS));
    fermer();
    const sv = lire();
    etat = { i: 0, niv: sv.niv || 'n2', etoiles: sv.etoiles || 0 };
    root = h('div', { id: 't13', role: 'dialog', 'aria-label': 'Le grand voyage dans le temps' });
    st = h('div', { class: 'st' });
    root.append(st);
    document.body.append(root);
    etape(0);
  }

  function barre(titre) {
    return h('div', { class: 'top' },
      h('b', null, '🕰️ ' + titre),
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
      st.append(h('div', { class: 'plq', id: 't13plq' }, '13'));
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
      return false;
    };
    const vide = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
    const corr = h('div');
    const suite = h('div', { class: 'row' });
    function montrerSuite() {
      const dern = etat.qi >= liste.length - 1;
      suite.replaceChildren(h('button', { class: 'btn', type: 'button', onclick: () => { if (!dern) { etat.qi++; carte(); } else if (etat.i < ETAPES.length - 1) etape(etat.i + 1); else finale(); } }, dern ? (etat.i < ETAPES.length - 1 ? 'Étape suivante ▶' : 'Ouvrir le portail du temps ✨') : 'Question suivante ▶'));
    }
    function valider() {
      if (fini) return;
      const v = lireRep();
      if (vide(v)) { fb.className = 'fb hint'; fb.textContent = 'Écris ou choisis une réponse d’abord.'; return; }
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
    const p = st.querySelector('#t13plq'); if (p) p.style.opacity = '1';
    while (etat.etoiles < 12) allumer();
    dire('Le portail du temps s’ouvre ! Bravo Soumaya, tu es une vraie exploratrice du temps.');
    setTimeout(() => {
      st.append(h('div', { class: 'end' },
        h('div', { style: 'font-size:clamp(40px,8vw,90px)' }, '✨🕰️✨'),
        h('h2', { style: 'margin:0;color:#ffd166;font-size:clamp(22px,4vw,40px)' }, 'Le portail du temps est ouvert !'),
        h('p', { style: 'max-width:640px;font-size:clamp(15px,2.2vw,20px)' }, 'Bravo Soumaya ! Tu as voyagé dans le temps : les heures, les siècles, le Moyen Âge, les grands explorateurs, la carte de Belgique et l’époque de Papa. Prochaine destination : l’Observatoire !'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: () => { etat.etoiles = 0; ecrire({ niv: etat.niv, etoiles: 0 }); etape(0); } }, '🔁 Refaire le voyage'),
          h('button', { class: 'btn sec', type: 'button', onclick: fermer }, '✖ Fermer'))));
    }, 1400);
  }

  window.__t13 = ouvrir;
})();

// Gare des Étoiles d'Europe — « Le grand voyage en train » (5 étapes, 3 niveaux : P4, P4 avancé, Pré-P5).
// Module autonome : ouvert depuis la Gare (hotspot « Le grand voyage en train »). Aucune activité existante n'est modifiée.
(() => {
  const A = 'assets/gare13/';
  const KEY = 'gare13-soumaya';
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
  #g13{position:fixed;inset:0;z-index:2147483000;background:#070a1e;color:#fdf6e3;font-family:Nunito,system-ui,sans-serif;overflow:hidden;user-select:none}
  #g13 .st{position:absolute;left:50%;top:50%;width:min(100vw,177.8vh);aspect-ratio:16/9;transform:translate(-50%,-50%);overflow:hidden}
  #g13 .bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;animation:g13cam 22s ease-in-out infinite alternate}
  @keyframes g13cam{from{transform:scale(1) translate(0,0)}to{transform:scale(1.06) translate(-1.5%,-1%)}}
  #g13 .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000a,#0000);z-index:3}
  #g13 .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #g13 .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,18px);padding:10px 16px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #g13 .btn.sec{background:#2a2f6b;color:#fff;box-shadow:0 4px 0 #14173a}
  #g13 .btn.on{outline:3px solid #fff}
  #g13 .card{position:absolute;right:2%;bottom:3%;width:min(46%,560px);max-height:78%;overflow:auto;background:#0d1238ee;border:2px solid #ffd16655;border-radius:18px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #g13 .card.tab{max-height:42%}
  @media (min-aspect-ratio:1/1){#g13 .card.tab{left:2%;right:auto;width:min(60%,700px)}}
  #g13 .say{position:absolute;left:2%;top:13%;max-width:44%;background:#fffbe9;color:#2b2140;border-radius:16px;padding:10px 14px;font-weight:700;font-size:clamp(13px,1.9vw,18px);z-index:3;pointer-events:none}
  #g13 .say.bas{top:auto;bottom:3%;left:auto;right:2%;max-width:34%}
  #g13 .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
  #g13 .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:7px 10px}
  #g13 h3{margin:4px 0 8px;font-size:clamp(16px,2.3vw,22px);color:#ffd166}
  #g13 .q{font-size:clamp(14px,2vw,19px);line-height:1.4;margin:6px 0}
  #g13 input{font-size:clamp(16px,2.2vw,20px);padding:8px 10px;border-radius:10px;border:2px solid #8b93ff;background:#fff;color:#1b1240;width:min(240px,60%)}
  #g13 .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #g13 .chip{background:#24306f;color:#fff;border:2px solid #6d7cff;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}
  #g13 .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #g13 .fb{margin-top:8px;font-weight:700;min-height:1.4em}
  #g13 .ok{color:#7dffb1}#g13 .ko{color:#ffb3b3}#g13 .hint{color:#ffe6a3}
  #g13 .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e8e2ff;font-size:clamp(13px,1.7vw,16px)}
  #g13 .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  #g13 .bd{position:absolute;display:flex;align-items:center;justify-content:center;background:#0e1230e6;border-radius:6px;color:#ffce5c;font-weight:800;font-size:clamp(9px,1.6vw,22px);letter-spacing:.5px;cursor:pointer;z-index:2;opacity:0;animation:g13flip .5s forwards}
  #g13 .bd.hl{outline:3px solid #7dffb1}
  @keyframes g13flip{from{opacity:0;transform:rotateX(90deg)}to{opacity:1;transform:none}}
  #g13 .plq{position:absolute;left:24.4%;top:28.4%;width:9.4%;height:25.6%;display:flex;align-items:center;justify-content:center;font:900 clamp(26px,6vw,92px) Georgia,serif;color:#7a4a14;text-shadow:0 0 6px #ffe2a0;opacity:0;transition:opacity 1.2s;z-index:2}
  #g13 .star{position:absolute;width:2.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#fff6c8,#ffd166 45%,#ffd16600 70%);opacity:.15;transition:opacity .6s,transform .6s;z-index:2}
  #g13 .star.lit{opacity:1;transform:scale(1.5)}
  #g13 .map{display:flex;gap:6px;flex-wrap:wrap}
  #g13 .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(#3b1f7aee,#070a1eee);z-index:5;text-align:center;padding:20px}
  @media (max-aspect-ratio:1/1){#g13 .st{top:0;transform:translateX(-50%)}#g13 .card,#g13 .card.tab{left:2%;right:2%;width:auto;bottom:2%;max-height:calc(98vh - 56.25vw - 8px)}#g13 .say{max-width:90%}}
  `;

  const NIV = [['n1', '🟢 Niveau 1 · P4'], ['n2', '⭐ Niveau 2 · P4 avancé'], ['n3', '🟣 Niveau 3 · Pré-P5 (facultatif)']];

  // Types : t (texte), n (nombre), h (heure), c (choix unique), m (choix multiple), o (ordre), b (ligne du tableau)
  const ETAPES = [
    { id: 'g0', titre: '1 · La gare en mouvement', dit: 'Écoute… la gare se réveille ! Chaque train part vers un pays différent.', q: {
      n1: [{ q: 'Le train part pour l’Espagne. Quelle est la capitale de l’Espagne ?', t: 't', r: ['madrid'], ind: ['Elle se trouve au centre du pays.', 'Elle commence par M…'], c: 'Madrid.' },
           { q: 'Et la capitale de l’Italie ?', t: 't', r: ['rome'], ind: ['C’est la ville du Colisée.'], c: 'Rome.' }],
      n2: [{ q: 'Combien de pays voisins la Belgique a-t-elle ?', t: 'n', r: 4, ind: ['Pense à la France au sud…', 'Compte aussi le plus petit d’entre eux !'], c: '4 : la France, les Pays-Bas, l’Allemagne et le Luxembourg.' },
           { q: 'Deux trains partent pour l’Allemagne et l’Italie. Lequel va vers un voisin direct de la Belgique ?', t: 'c', ch: ['Allemagne', 'Italie'], r: 'Allemagne', ind: ['Regarde la frontière à l’est de la Belgique.'], c: 'L’Allemagne touche la Belgique à l’est ; l’Italie n’a pas de frontière avec la Belgique.' }],
      n3: [{ q: 'Le Benelux réunit la Belgique, les Pays-Bas et… ?', t: 't', r: ['luxembourg', 'le luxembourg'], ind: ['Le « lux » de Benelux…'], c: 'Le Luxembourg. Ces trois voisins se sont unis très tôt (1944) et ont participé à la naissance de l’Union européenne.' },
           { q: 'Combien de pays font partie de l’Union européenne en 2026 ?', t: 'n', r: 27, ind: ['C’est entre 25 et 30.'], c: '27 pays.' }] } },
    { id: 'g1', titre: '2 · Soumaya monte dans le train', dit: 'Le contrôleur : « Ton billet, s’il te plaît ! » Soumaya : « Le voici ! »', q: {
      n1: [{ q: 'Le train part à 9 h 15. Le voyage dure 45 minutes. À quelle heure arrive-t-il ? (ex. 10h20)', t: 'h', r: 600, ind: ['9 h 15 + 45 min : combien de minutes jusqu’à 10 h ?'], c: '9 h 15 + 45 min = 10 h 00.' },
           { q: 'Le billet coûte 12,40 €. Soumaya donne 20 €. Combien lui rend-on ?', t: 'n', r: 7.6, ind: ['Complète : 12,40 € + … = 20 €.'], c: '20 − 12,40 = 7,60 €.' }],
      n2: [{ q: 'Départ 8 h 47. Le train roule 1 h 38 min puis attend 25 min en gare. À quelle heure repart-il ?', t: 'h', r: 650, ind: ['Fais d’abord 8 h 47 + 1 h 38.', '8 h 47 + 1 h 38 = 10 h 25. Ajoute encore 25 min.'], c: '8 h 47 + 1 h 38 = 10 h 25 ; + 25 min = 10 h 50.' },
           { q: 'Un billet enfant coûte 12,40 €. Combien paient 3 enfants ?', t: 'n', r: 37.2, ind: ['12,40 × 3 = 12 × 3 + 0,40 × 3.'], c: '3 × 12,40 = 37,20 €.' }],
      n3: [{ q: 'Billet enfant : 12,40 €. Billet adulte : le double moins 3,60 €. Combien paie une famille de 2 adultes et 3 enfants ?', t: 'n', r: 79.6, ind: ['Prix adulte : 2 × 12,40 − 3,60.', 'Adulte = 21,20 €. Calcule 2 × 21,20 + 3 × 12,40.'], c: 'Adulte : 24,80 − 3,60 = 21,20 €. Total : 42,40 + 37,20 = 79,60 €.' }] } },
    { id: 'g2', titre: '3 · Le tableau des départs', dit: 'Le tableau change tout seul ! Je dois trouver le bon train.', tableau: true, q: {
      n1: [{ q: 'Touche sur le tableau le train qui part le premier.', t: 'b', r: 0, ind: ['Compare les heures : laquelle est la plus petite ?'], c: 'Amsterdam, à 09:50.' },
           { q: 'Il est 9 h 40. Dans combien de minutes part le train pour Paris ?', t: 'n', r: 25, ind: ['De 9 h 40 à 10 h 00, puis jusqu’à 10 h 05.'], c: '20 min jusqu’à 10 h 00, + 5 min = 25 minutes.' }],
      n2: [{ q: 'Pour Rome : le direct (11:30) roule 12 h. Le train avec correspondance (10:15) roule 8 h 20, attend 1 h 05, puis roule 3 h 10. Touche le train qui arrive le premier à Rome.', t: 'b', r: 2, ind: ['Direct : 11 h 30 + 12 h = ?', 'Correspondance : 10 h 15 + 8 h 20 + 1 h 05 + 3 h 10 = ?'], c: 'Direct : 23 h 30. Correspondance : 10 h 15 + 8 h 20 = 18 h 35 ; + 1 h 05 = 19 h 40 ; + 3 h 10 = 22 h 50. La correspondance arrive la première.' },
           { q: 'Le train de Berlin (11:00) roule 9 h 45 min. À quelle heure arrive-t-il ?', t: 'h', r: 1245, ind: ['11 h + 9 h = 20 h. Ajoute 45 min.'], c: '11 h 00 + 9 h 45 = 20 h 45.' }],
      n3: [{ q: 'Un train roule à 240 km/h. Combien de temps met-il pour 600 km ? (ex. 2h15)', t: 'h', r: 150, ind: ['600 ÷ 240 = ? heures.', '2,5 h = 2 h et une demi-heure.'], c: '600 ÷ 240 = 2,5 h = 2 h 30.' },
           { q: 'Le direct pour Rome parcourt 1 560 km en 12 h. Quelle est sa vitesse moyenne en km/h ?', t: 'n', r: 130, ind: ['Divise la distance par la durée.'], c: '1 560 ÷ 12 = 130 km/h.' }] } },
    { id: 'g3', titre: '4 · Dans le wagon avec Muezza', dit: 'Regarde Muezza, on traverse un pays toutes les heures !', q: {
      n1: [{ q: 'Sélectionne les 4 pays voisins de la Belgique.', t: 'm', ch: ['France', 'Pays-Bas', 'Espagne', 'Allemagne', 'Suisse', 'Luxembourg'], r: ['France', 'Pays-Bas', 'Allemagne', 'Luxembourg'], ind: ['Un au sud, un au nord, un à l’est… et un tout petit au sud-est.'], c: 'France, Pays-Bas, Allemagne, Luxembourg.' }],
      n2: [{ q: 'Par la fenêtre : un pays très plat, avec des moulins et des canaux. Lequel ?', t: 'c', ch: ['Pays-Bas', 'Suisse', 'Espagne'], r: 'Pays-Bas', ind: ['Une grande partie de ce pays est sous le niveau de la mer.'], c: 'Les Pays-Bas : plats, avec des moulins, des canaux et des polders.' },
           { q: 'Puis de hautes montagnes enneigées et des lacs. Lequel ?', t: 'c', ch: ['Suisse', 'Pays-Bas', 'Belgique'], r: 'Suisse', ind: ['Pense aux Alpes.'], c: 'La Suisse : les Alpes, des lacs et des chalets.' }],
      n3: [{ q: 'Touche ces pays du plus grand au plus petit (superficie).', t: 'o', ch: ['Belgique', 'Luxembourg', 'France', 'Allemagne'], r: ['France', 'Allemagne', 'Belgique', 'Luxembourg'], ind: ['La France est le plus grand pays de l’Union européenne.'], c: 'France > Allemagne > Belgique > Luxembourg. Attention : l’Allemagne a pourtant plus d’habitants que la France !' }] } },
    { id: 'g4', titre: '5 · Le wagon 13', dit: 'Ce wagon n’est sur aucun plan… Chaque bonne réponse allume une étoile.', porte: true, q: {
      n1: [{ q: 'Combien d’étoiles y a-t-il sur le drapeau européen ?', t: 'n', r: 12, ind: ['Compte les étoiles autour de la plaque.'], c: '12 étoiles en cercle : le cercle représente l’union entre les peuples d’Europe.' },
           { q: 'Quelle est la monnaie de la Belgique ?', t: 't', r: ['euro', 'l euro', 'euros'], ind: ['Son symbole est €.'], c: 'L’euro (€).' }],
      n2: [{ q: '21 des 27 pays de l’Union utilisent l’euro. Est-ce plus que la moitié ?', t: 'c', ch: ['Oui', 'Non'], r: 'Oui', ind: ['La moitié de 27, c’est 13,5.'], c: 'Oui : 21 > 13,5. La fraction est 21/27.' },
           { q: 'Combien de pays de l’Union n’utilisent pas l’euro ?', t: 'n', r: 6, ind: ['27 − 21.'], c: '27 − 21 = 6 pays.' }],
      n3: [{ q: 'Énigme : je suis un pays de l’Union, voisin de la Belgique, et ma capitale porte le même nom que moi. Qui suis-je ?', t: 't', r: ['luxembourg', 'le luxembourg'], ind: ['C’est le plus petit des voisins.'], c: 'Le Luxembourg, dont la capitale s’appelle aussi Luxembourg.' }] } },
  ];
  const TABLEAU = [['AMSTERDAM', '09:50', 'Quai 2'], ['PARIS', '10:05', 'Quai 4'], ['ROME · corresp.', '10:15', 'Quai 7'], ['BERLIN', '11:00', 'Quai 1'], ['ROME (direct)', '11:30', 'Quai 5']];
  const LIGNES_Y = [0.149, 0.229, 0.308, 0.388, 0.467];
  const COLS = [[0.227, 0.371], [0.375, 0.615], [0.62, 0.724]];

  let root, st, etat;

  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }

  function ouvrir() {
    if (!document.getElementById('g13css')) document.head.append(h('style', { id: 'g13css' }, CSS));
    fermer();
    const sv = lire();
    etat = { i: 0, niv: sv.niv || 'n2', etoiles: sv.etoiles || 0 };
    root = h('div', { id: 'g13', role: 'dialog', 'aria-label': 'Le grand voyage en train' });
    st = h('div', { class: 'st' });
    root.append(st);
    document.body.append(root);
    etape(0);
  }

  function barre(titre) {
    return h('div', { class: 'top' },
      h('b', null, '🚂 ' + titre),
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
    if (E.tableau) TABLEAU.forEach((row, r) => row.forEach((txt, c) => {
      const b = h('div', { class: 'bd', 'data-row': r, style: `left:${COLS[c][0] * 100}%;width:${(COLS[c][1] - COLS[c][0]) * 100}%;top:${(LIGNES_Y[r] - 0.026) * 100}%;height:5.2%;animation-delay:${(r * 3 + c) * 0.12}s` }, txt);
      b.onclick = () => etat.surLigne && etat.surLigne(r);
      st.append(b);
    }));
    if (E.porte) {
      st.append(h('div', { class: 'plq', id: 'g13plq' }, '13'));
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
    } else if (Q.t === 'c' || Q.t === 'm') {
      const sel = new Set();
      zone = h('div', { class: 'chips' }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { if (Q.t === 'c') { sel.clear(); zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } if (sel.has(x)) { sel.delete(x); b.classList.remove('sel'); } else { sel.add(x); b.classList.add('sel'); } }; return b; }));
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
      etat.surLigne = (r) => { choix = r; st.querySelectorAll('.bd').forEach((b) => b.classList.toggle('hl', +b.dataset.row === r)); zone.textContent = '👉 Ligne choisie : ' + TABLEAU[r][0] + ' ' + TABLEAU[r][1]; };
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
      return false;
    };
    const vide = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
    const corr = h('div');
    const suite = h('div', { class: 'row' });
    function montrerSuite() {
      const dern = etat.qi >= liste.length - 1;
      suite.replaceChildren(h('button', { class: 'btn', type: 'button', onclick: () => { if (!dern) { etat.qi++; carte(); } else if (etat.i < ETAPES.length - 1) etape(etat.i + 1); else finale(); } }, dern ? (etat.i < ETAPES.length - 1 ? 'Étape suivante ▶' : 'Ouvrir le wagon 13 ✨') : 'Question suivante ▶'));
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
    const p = st.querySelector('#g13plq'); if (p) p.style.opacity = '1';
    while (etat.etoiles < 12) allumer();
    dire('Le wagon 13 s’ouvre ! Bravo Soumaya, tu es une vraie voyageuse européenne.');
    setTimeout(() => {
      st.append(h('div', { class: 'end' },
        h('div', { style: 'font-size:clamp(40px,8vw,90px)' }, '✨🚂✨'),
        h('h2', { style: 'margin:0;color:#ffd166;font-size:clamp(22px,4vw,40px)' }, 'Le wagon 13 est ouvert !'),
        h('p', { style: 'max-width:640px;font-size:clamp(15px,2.2vw,20px)' }, 'Bravo Soumaya ! Tu as voyagé à travers l’Europe : capitales, horaires, prix, cartes et monnaie. Les 12 étoiles brillent pour toi. Prochaine destination : les Archives du Temps !'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: () => { etat.etoiles = 0; ecrire({ niv: etat.niv, etoiles: 0 }); etape(0); } }, '🔁 Refaire le voyage'),
          h('button', { class: 'btn sec', type: 'button', onclick: fermer }, '✖ Fermer'))));
    }, 1400);
  }

  window.__g13 = ouvrir;
})();

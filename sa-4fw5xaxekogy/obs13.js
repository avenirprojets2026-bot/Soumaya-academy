// Observatoire — « Les 12 explorations » (8 étapes, 3 niveaux : P4, P4 avancé, Pré-P5).
// Module autonome : ouvert depuis l'Observatoire (hotspot « Les 12 explorations »). Aucune activité existante n'est modifiée.
(() => {
  const A = 'assets/obs13/';
  const KEY = 'obs13-soumaya';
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
  #o13{position:fixed;inset:0;z-index:2147483000;background:#070a1e;color:#fdf6e3;font-family:Nunito,system-ui,sans-serif;overflow:hidden;user-select:none}
  #o13 .st{position:absolute;left:50%;top:50%;width:min(100vw,177.8vh);aspect-ratio:16/9;transform:translate(-50%,-50%);overflow:hidden}
  #o13 .bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;animation:o13cam 22s ease-in-out infinite alternate}
  @keyframes o13cam{from{transform:scale(1) translate(0,0)}to{transform:scale(1.06) translate(-1.5%,-1%)}}
  #o13 .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000a,#0000);z-index:3}
  #o13 .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #o13 .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,18px);padding:10px 16px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #o13 .btn.sec{background:#2a2f6b;color:#fff;box-shadow:0 4px 0 #14173a}
  #o13 .btn.on{outline:3px solid #fff}
  #o13 .card{position:absolute;right:2%;bottom:3%;width:min(46%,560px);max-height:78%;overflow:auto;background:#0d1238ee;border:2px solid #ffd16655;border-radius:18px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #o13 .card.tab{max-height:42%}
  @media (min-aspect-ratio:1/1){#o13 .card.tab{left:2%;right:auto;width:min(60%,700px)}}
  #o13 .say{position:absolute;left:2%;top:13%;max-width:44%;background:#fffbe9;color:#2b2140;border-radius:16px;padding:10px 14px;font-weight:700;font-size:clamp(13px,1.9vw,18px);z-index:3;pointer-events:none}
  #o13 .say.bas{top:auto;bottom:3%;left:auto;right:2%;max-width:34%}
  #o13 .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
  #o13 .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:7px 10px}
  #o13 h3{margin:4px 0 8px;font-size:clamp(16px,2.3vw,22px);color:#ffd166}
  #o13 .q{font-size:clamp(14px,2vw,19px);line-height:1.4;margin:6px 0}
  #o13 input{font-size:clamp(16px,2.2vw,20px);padding:8px 10px;border-radius:10px;border:2px solid #8b93ff;background:#fff;color:#1b1240;width:min(240px,60%)}
  #o13 .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #o13 .chips.rose{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,44px);gap:6px;background:radial-gradient(circle,#ffd16633 0 22px,transparent 23px);width:max-content}
  #o13 .chip{background:#24306f;color:#fff;border:2px solid #6d7cff;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}
  #o13 .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #o13 .fb{margin-top:8px;font-weight:700;min-height:1.4em}
  #o13 .ok{color:#7dffb1}#o13 .ko{color:#ffb3b3}#o13 .hint{color:#ffe6a3}
  #o13 .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e8e2ff;font-size:clamp(13px,1.7vw,16px)}
  #o13 .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  #o13 .bd{position:absolute;display:flex;align-items:center;justify-content:center;background:#0e1230e6;border-radius:6px;color:#ffce5c;font-weight:800;font-size:clamp(9px,1.6vw,22px);letter-spacing:.5px;cursor:pointer;z-index:2;opacity:0;animation:o13flip .5s forwards}
  #o13 .bd.hl{outline:3px solid #7dffb1}
  @keyframes o13flip{from{opacity:0;transform:rotateX(90deg)}to{opacity:1;transform:none}}
  #o13 .plq{position:absolute;left:24.4%;top:28.4%;width:9.4%;height:25.6%;display:flex;align-items:center;justify-content:center;font:900 clamp(26px,6vw,92px) Georgia,serif;color:#7a4a14;text-shadow:0 0 6px #ffe2a0;opacity:0;transition:opacity 1.2s;z-index:2}
  #o13 .star{position:absolute;width:2.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#fff6c8,#ffd166 45%,#ffd16600 70%);opacity:.15;transition:opacity .6s,transform .6s;z-index:2}
  #o13 .star.lit{opacity:1;transform:scale(1.5)}
  #o13 .map{display:flex;gap:6px;flex-wrap:wrap}
  #o13 .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(#3b1f7aee,#070a1eee);z-index:5;text-align:center;padding:20px}
  @media (max-aspect-ratio:1/1){#o13 .st{top:0;transform:translateX(-50%)}#o13 .card,#o13 .card.tab{left:2%;right:2%;width:auto;bottom:2%;max-height:calc(98vh - 56.25vw - 8px)}#o13 .say{max-width:90%}}
  `;

  const NIV = [['n1', '🟢 Niveau 1 · P4'], ['n2', '⭐ Niveau 2 · P4 avancé'], ['n3', '🟣 Niveau 3 · Pré-P5 (facultatif)']];

  // Types : t (texte), n (nombre), h (heure), c (choix unique), m (choix multiple), o (ordre), b (ligne du tableau)
  const ETAPES = [
    { id: 'o0', titre: '1 · Le télescope', dit: 'Saturne ! On voit vraiment ses anneaux !', q: {
      n1: [{ q: 'Saturne produit-elle sa propre lumière comme une étoile ?', t: 'c', ch: ['Oui', 'Non'], r: 'Non', ind: ['Une planète ne brille pas toute seule.'], c: 'Non : Saturne réfléchit la lumière du Soleil.' }],
      n2: [{ q: 'Touche ces planètes de la plus proche à la plus éloignée du Soleil.', t: 'o', ch: ['Saturne', 'Terre', 'Jupiter', 'Mars'], r: ['Terre', 'Mars', 'Jupiter', 'Saturne'], ind: ['Mars est la voisine de la Terre, plus loin du Soleil.'], c: 'Terre → Mars → Jupiter → Saturne. Saturne paraît petite car elle est très loin.' }],
      n3: [{ q: 'Un télescope grossit 50 fois : la Lune semble 50 fois plus proche. Elle est à 384 000 km. À quelle distance semble-t-elle (en km) ?', t: 'n', r: 7680, ind: ['384 000 ÷ 50.', '384 000 ÷ 100 = 3 840, puis × 2.'], c: '384 000 ÷ 50 = 7 680 km.' }] } },
    { id: 'o1', titre: '2 · Le globe et les heures', dit: 'Quand il fait jour à Bruxelles, il fait nuit de l’autre côté de la Terre !', q: {
      n1: [{ q: 'En combien d’heures la Terre fait-elle un tour sur elle-même ?', t: 'n', r: 24, ind: ['C’est la durée d’un jour.'], c: 'Environ 24 heures.' }],
      n2: [{ q: 'Pourquoi y a-t-il le jour et la nuit ?', t: 'c', ch: ['La Terre tourne sur elle-même', 'Le Soleil s’éteint la nuit', 'La Lune cache le Soleil'], r: 'La Terre tourne sur elle-même', ind: ['Le Soleil brille toujours.'], c: 'La Terre tourne autour de son axe : la moitié tournée vers le Soleil est éclairée (jour), l’autre est dans l’ombre (nuit).' },
           { q: 'Il est 14 h à Bruxelles. À Tokyo, il est 8 heures de plus. Quelle heure est-il à Tokyo ? (ex. 21h)', t: 'h', r: 1320, ind: ['14 + 8.'], c: '14 h + 8 h = 22 h.' }],
      n3: [{ q: 'Il est 14 h à Bruxelles et 6 heures de moins à New York. Quelle heure est-il à New York ? (ex. 9h)', t: 'h', r: 480, ind: ['14 − 6.'], c: '8 h du matin : le Soleil n’éclaire pas tous les endroits en même temps.' }] } },
    { id: 'o2', titre: '3 · Les constellations', dit: 'Si je relie ces sept étoiles… c’est la Grande Ourse !', q: {
      n1: [{ q: 'Combien d’étoiles brillantes forment la Grande Ourse (la « casserole ») ?', t: 'n', r: 7, ind: ['4 pour la casserole, et le manche.'], c: '7 étoiles : 4 pour la casserole et 3 pour le manche.' }],
      n2: [{ q: 'À quoi servait l’étoile Polaire aux voyageurs ?', t: 'c', ch: ['À trouver le nord', 'À éclairer la route', 'À connaître la date'], r: 'À trouver le nord', ind: ['Elle reste presque immobile dans le ciel.'], c: 'Elle indique le nord. On la trouve en prolongeant environ 5 fois le bord de la « casserole ».' }],
      n3: [{ q: 'Pendant la nuit, les constellations semblent tourner. Pourquoi ?', t: 'c', ch: ['Parce que la Terre tourne sur elle-même', 'Parce que les étoiles se déplacent vite', 'Parce que la Lune les pousse'], r: 'Parce que la Terre tourne sur elle-même', ind: ['Qui bouge vraiment : nous ou les étoiles ?'], c: 'C’est la Terre qui tourne : le ciel semble tourner autour de l’étoile Polaire.' }] } },
    { id: 'o3', titre: '4 · Lune, Saturne ou étoile ?', dit: 'Qui brille par lui-même ? Je dois bien observer ces trois astres.', q: {
      n1: [{ q: 'Ouvre les trois fiches, puis réponds : lequel brille par lui-même ?', t: 'f', ch: ['Lune', 'Saturne', 'Étoile'], r: 'Étoile', ind: ['Lis « Afficher l’explication » dans chaque fiche.'], c: 'L’étoile (comme le Soleil) produit sa lumière. La Lune et Saturne la réfléchissent.' }],
      n2: [{ q: 'Ouvre les trois fiches, puis réponds : lequel est un satellite ?', t: 'f', ch: ['Lune', 'Saturne', 'Étoile'], r: 'Lune', ind: ['Un satellite tourne autour d’une planète.'], c: 'La Lune : elle tourne autour de la Terre.' },
           { q: 'Pourquoi la Lune change-t-elle de forme pendant le mois ?', t: 'c', ch: ['On voit plus ou moins sa partie éclairée par le Soleil', 'Elle grossit puis rétrécit', 'Des nuages la cachent'], r: 'On voit plus ou moins sa partie éclairée par le Soleil', ind: ['La moitié de la Lune est toujours éclairée.'], c: 'La Lune est toujours à moitié éclairée ; selon sa position autour de la Terre, on en voit plus ou moins.' }],
      n3: [{ q: 'Vrai ou faux : « Les étoiles sont plus petites que les planètes. »', t: 'c', ch: ['Vrai', 'Faux'], r: 'Faux', ind: ['Le Soleil est une étoile…'], c: 'Faux : la plupart des étoiles sont bien plus grandes ; elles paraissent petites car elles sont très loin.' }] } },
    { id: 'o4', titre: '5 · Le microscope', dit: 'Dans une seule goutte d’eau, il y a des êtres vivants !', q: {
      n1: [{ q: 'La paramécie est-elle vivante ?', t: 'c', ch: ['Oui', 'Non'], r: 'Oui', ind: ['Elle bouge et se nourrit.'], c: 'Oui : elle se déplace, se nourrit et grandit.' }],
      n2: [{ q: 'Comment la paramécie se déplace-t-elle ?', t: 'c', ch: ['Avec ses cils qui battent', 'Avec des pattes', 'Elle ne bouge pas'], r: 'Avec ses cils qui battent', ind: ['Regarde les petits poils autour d’elle.'], c: 'Grâce à ses cils : de tout petits poils qui battent comme des rames.' }],
      n3: [{ q: 'Le microscope grossit 400 fois. La paramécie mesure 0,2 mm. Quelle taille paraît-elle avoir (en mm) ?', t: 'n', r: 80, ind: ['0,2 × 400.', '0,2 × 400 = 2 × 40.'], c: '0,2 × 400 = 80 mm, soit 8 cm.' }] } },
    { id: 'o5', titre: '6 · De l’infiniment grand à l’infiniment petit', dit: 'Du télescope au microscope… quel voyage !', q: {
      n1: [{ q: 'Qui est le plus grand ?', t: 'c', ch: ['Le Soleil', 'La Terre'], r: 'Le Soleil', ind: ['Le Soleil est une étoile.'], c: 'Le Soleil : on pourrait y mettre plus d’un million de Terres.' }],
      n2: [{ q: 'Touche du plus grand au plus petit.', t: 'o', ch: ['cellule', 'Terre', 'galaxie', 'goutte d’eau', 'Système solaire'], r: ['galaxie', 'Système solaire', 'Terre', 'goutte d’eau', 'cellule'], ind: ['La galaxie contient des milliards d’étoiles.'], c: 'Galaxie → Système solaire → Terre → goutte d’eau → cellule.' }],
      n3: [{ q: 'Quelle unité choisir pour la distance Terre-Lune ?', t: 'c', ch: ['le kilomètre', 'le millimètre', 'le mètre'], r: 'le kilomètre', ind: ['C’est une très grande distance.'], c: 'Le kilomètre : 384 000 km. Pour une cellule, on utilise le millième de millimètre (micromètre).' }] } },
    { id: 'o6', titre: '7 · L’escalier vers la terrasse secrète', dit: 'Encore quelques marches… et tout le ciel est à nous !', q: {
      n1: [{ q: 'Comment s’appelle notre galaxie ?', t: 't', r: ['voie lactee', 'la voie lactee'], ind: ['Son nom parle de lait.'], c: 'La Voie lactée.' }],
      n2: [{ q: 'L’escalier a 96 marches réparties en 4 paliers égaux. Combien de marches par palier ?', t: 'n', r: 24, ind: ['96 ÷ 4.'], c: '96 ÷ 4 = 24 marches.' },
           { q: 'Soumaya a monté les 3/4 de l’escalier. Combien de marches lui reste-t-il ?', t: 'n', r: 24, ind: ['Il reste 1/4 de 96.'], c: 'Il reste 1/4 : 96 ÷ 4 = 24 marches.' }],
      n3: [{ q: 'Pourquoi voit-on mieux les étoiles loin des villes ?', t: 'c', ch: ['Moins de lumière artificielle', 'Les étoiles sont plus proches', 'Il fait plus chaud'], r: 'Moins de lumière artificielle', ind: ['Pense aux lampadaires.'], c: 'Loin des villes, il y a moins de pollution lumineuse : le ciel est plus noir.' }] } },
    { id: 'o7', titre: '8 · Le Vaisseau des Douze Étoiles', dit: 'Chaque exploration réussie allume une étoile du vaisseau !', q: {
      n1: [{ q: '9 étoiles du vaisseau sont allumées sur 12. Combien en reste-t-il à allumer ?', t: 'n', r: 3, ind: ['12 − 9.'], c: '12 − 9 = 3.' }],
      n2: [{ q: 'La Lune met environ 27 jours pour faire le tour de la Terre. Combien de tours complets fait-elle environ en un an (365 jours) ?', t: 'n', r: 13, ind: ['365 ÷ 27 ≈ ?', '27 × 13 = 351 ; 27 × 14 = 378.'], c: '365 ÷ 27 ≈ 13,5 : environ 13 tours complets.' }],
      n3: [{ q: 'Le vaisseau vole à 3 000 km/h. Combien d’heures pour atteindre la Lune (384 000 km) ?', t: 'n', r: 128, ind: ['384 000 ÷ 3 000 = 384 ÷ 3.'], c: '384 000 ÷ 3 000 = 128 h, soit 5 jours et 8 heures.' }] } },
  ];
  const FICHES = { Lune: ['Satellite', 'La Lune tourne autour de la Terre. Elle n’a pas de lumière : elle renvoie celle du Soleil.', 'La Lune brille-t-elle toute seule ?', 'Non. Elle est éclairée par le Soleil.'], Saturne: ['Planète', 'C’est une géante gazeuse entourée d’anneaux faits surtout de glace.', 'Saturne produit-elle sa propre lumière ?', 'Non. Elle réfléchit la lumière du Soleil.'], 'Étoile': ['Étoile', 'Une étoile est une énorme boule de gaz très chaude. Le Soleil est l’étoile la plus proche de nous.', 'Une étoile produit-elle sa lumière ?', 'Oui. Elle fabrique sa propre lumière et sa chaleur.'] };
  const ROSE = { N: [1, 0], NE: [2, 0], E: [2, 1], SE: [2, 2], S: [1, 2], SO: [0, 2], O: [0, 1], NO: [0, 0] };
  const roseStyle = (x) => { const p = ROSE[x]; return p ? `grid-column:${p[0] + 1};grid-row:${p[1] + 1};justify-self:center` : ''; };
  let root, st, etat;

  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }

  function ouvrir() {
    if (!document.getElementById('o13css')) document.head.append(h('style', { id: 'o13css' }, CSS));
    fermer();
    const sv = lire();
    etat = { i: 0, niv: sv.niv || 'n2', etoiles: sv.etoiles || 0 };
    root = h('div', { id: 'o13', role: 'dialog', 'aria-label': 'Les 12 explorations' });
    st = h('div', { class: 'st' });
    root.append(st);
    document.body.append(root);
    etape(0);
  }

  function barre(titre) {
    return h('div', { class: 'top' },
      h('b', null, '🔭 ' + titre), h('span', { class: 'cnt', style: 'font-weight:800;color:#ffd166' }, '⭐ ' + etat.etoiles + '/12'),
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
      st.append(h('div', { class: 'plq', id: 'o13plq' }, '13'));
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
      suite.replaceChildren(h('button', { class: 'btn', type: 'button', onclick: () => { if (!dern) { etat.qi++; carte(); } else if (etat.i < ETAPES.length - 1) etape(etat.i + 1); else finale(); } }, dern ? (etat.i < ETAPES.length - 1 ? 'Étape suivante ▶' : 'Faire décoller le vaisseau 🚀') : 'Question suivante ▶'));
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
    const p = st.querySelector('#o13plq'); if (p) p.style.opacity = '1';
    while (etat.etoiles < 12) allumer();
    dire('Les douze étoiles brillent ! Le vaisseau décolle. Bravo Soumaya, tu es une vraie exploratrice de l’Univers.');
    setTimeout(() => {
      st.append(h('div', { class: 'end' },
        h('div', { style: 'font-size:clamp(40px,8vw,90px)' }, '✨🚀✨'),
        h('h2', { style: 'margin:0;color:#ffd166;font-size:clamp(22px,4vw,40px)' }, 'Le Vaisseau des Douze Étoiles décolle !'),
        h('p', { style: 'max-width:640px;font-size:clamp(15px,2.2vw,20px)' }, 'Bravo Soumaya ! Du télescope au microscope, tu as exploré l’Univers : planètes, jour et nuit, constellations, Lune et étoiles, êtres vivants minuscules. Les 12 étoiles brillent pour toi !'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: () => { etat.etoiles = 0; ecrire({ niv: etat.niv, etoiles: 0 }); etape(0); } }, '🔁 Refaire le voyage'),
          h('button', { class: 'btn sec', type: 'button', onclick: fermer }, '✖ Fermer'))));
    }, 1400);
  }

  window.__o13 = ouvrir;
})();

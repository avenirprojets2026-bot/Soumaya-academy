// Hajar Academy — aventures du Royaume des Nuages, du Palais des Étoiles et du Cinéma des Étoiles (3 niveaux : P2, P2 avancé, Pré-P3).
// Module autonome : ouvert depuis chaque monde (hotspot « L'aventure … »). Aucune activité existante n'est modifiée.
(() => {
  const A = 'assets/h13/';
  const KEY = 'h13-hajar';
  const lire = () => { try { return JSON.parse(localStorage.getItem(KEY + '-' + MONDE)) || {}; } catch (e) { return {}; } };
  const ecrire = (o) => { try { localStorage.setItem(KEY + '-' + MONDE, JSON.stringify(o)); } catch (e) { /* ignoré */ } };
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
  #h13{position:fixed;inset:0;z-index:2147483000;background:#070a1e;color:#fdf6e3;font-family:Nunito,system-ui,sans-serif;overflow:hidden;user-select:none}
  #h13 .st{position:absolute;left:50%;top:50%;width:min(100vw,177.8vh);aspect-ratio:16/9;transform:translate(-50%,-50%);overflow:hidden}
  #h13 .bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;animation:h13cam 22s ease-in-out infinite alternate}
  @keyframes h13cam{from{transform:scale(1) translate(0,0)}to{transform:scale(1.06) translate(-1.5%,-1%)}}
  #h13 .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000a,#0000);z-index:3}
  #h13 .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #h13 .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,18px);padding:10px 16px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #h13 .btn.sec{background:#2a2f6b;color:#fff;box-shadow:0 4px 0 #14173a}
  #h13 .btn.on{outline:3px solid #fff}
  #h13 .card{position:absolute;right:2%;bottom:3%;width:min(46%,560px);max-height:78%;overflow:auto;background:#0d1238ee;border:2px solid #ffd16655;border-radius:18px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #h13 .card.tab{max-height:42%}
  @media (min-aspect-ratio:1/1){#h13 .card.tab{left:2%;right:auto;width:min(60%,700px)}}
  #h13 .say{position:absolute;left:2%;top:13%;max-width:44%;background:#fffbe9;color:#2b2140;border-radius:16px;padding:10px 14px;font-weight:700;font-size:clamp(13px,1.9vw,18px);z-index:3;pointer-events:none}
  #h13 .say.bas{top:auto;bottom:3%;left:auto;right:2%;max-width:34%}
  #h13 .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
  #h13 .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:7px 10px}
  #h13 h3{margin:4px 0 8px;font-size:clamp(16px,2.3vw,22px);color:#ffd166}
  #h13 .q{font-size:clamp(14px,2vw,19px);line-height:1.4;margin:6px 0}
  #h13 input{font-size:clamp(16px,2.2vw,20px);padding:8px 10px;border-radius:10px;border:2px solid #8b93ff;background:#fff;color:#1b1240;width:min(240px,60%)}
  #h13 .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #h13 .chips.rose{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,44px);gap:6px;background:radial-gradient(circle,#ffd16633 0 22px,transparent 23px);width:max-content}
  #h13 .chip{background:#24306f;color:#fff;border:2px solid #6d7cff;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}
  #h13 .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #h13 .fb{margin-top:8px;font-weight:700;min-height:1.4em}
  #h13 .ok{color:#7dffb1}#h13 .ko{color:#ffb3b3}#h13 .hint{color:#ffe6a3}
  #h13 .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e8e2ff;font-size:clamp(13px,1.7vw,16px)}
  #h13 .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  #h13 .bd{position:absolute;display:flex;align-items:center;justify-content:center;background:#0e1230e6;border-radius:6px;color:#ffce5c;font-weight:800;font-size:clamp(9px,1.6vw,22px);letter-spacing:.5px;cursor:pointer;z-index:2;opacity:0;animation:h13flip .5s forwards}
  #h13 .bd.hl{outline:3px solid #7dffb1}
  @keyframes h13flip{from{opacity:0;transform:rotateX(90deg)}to{opacity:1;transform:none}}
  #h13 .plq{position:absolute;left:24.4%;top:28.4%;width:9.4%;height:25.6%;display:flex;align-items:center;justify-content:center;font:900 clamp(26px,6vw,92px) Georgia,serif;color:#7a4a14;text-shadow:0 0 6px #ffe2a0;opacity:0;transition:opacity 1.2s;z-index:2}
  #h13 .star{position:absolute;width:2.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#fff6c8,#ffd166 45%,#ffd16600 70%);opacity:.15;transition:opacity .6s,transform .6s;z-index:2}
  #h13 .star.lit{opacity:1;transform:scale(1.5)}
  #h13 .map{display:flex;gap:6px;flex-wrap:wrap}
  #h13 .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(#3b1f7aee,#070a1eee);z-index:5;text-align:center;padding:20px}
  @media (max-aspect-ratio:1/1){#h13 .st{top:0;transform:translateX(-50%)}#h13 .card,#h13 .card.tab{left:2%;right:2%;width:auto;bottom:2%;max-height:calc(98vh - 56.25vw - 8px)}#h13 .say{max-width:90%}}
  `;

  const NIV = [['n1', '🟢 Niveau 1 · P2'], ['n2', '⭐ Niveau 2 · P2 avancé'], ['n3', '🟣 Niveau 3 · Pré-P3 (facultatif)']];

  // Types : t (texte), n (nombre), h (heure), c (choix unique), m (choix multiple), o (ordre), b (ligne du tableau)
  const MONDES = {
    nuages: { titre: 'Le Royaume des Nuages', ico: '☁️', fin: 'Le château des nuages s’illumine, fenêtre après fenêtre ! Bravo Hajar !', ETAPES: [
      { id: 'n1', titre: '1 · Le vol à dos de licorne', dit: 'Papaaa ! La licorne m’attend ! Muezza, accroche-toi !', q: {
        n1: [{ q: 'La licorne traverse les anneaux en comptant de 2 en 2 : 2, 4, 6, 8… Quel est le prochain anneau ?', t: 'n', r: 10, ind: ['Ajoute 2 à 8.'], c: '8 + 2 = 10.' }],
        n2: [{ q: 'On compte de 2 en 2 : 14, 16, 18… Quels sont les deux nombres suivants ? Écris le dernier.', t: 'n', r: 22, ind: ['18 + 2 = 20, puis encore + 2.'], c: '20 puis 22.' }],
        n3: [{ q: 'On compte de 5 en 5 à partir de 35. Combien de bonds faut-il pour arriver à 60 ?', t: 'n', r: 5, ind: ['35, 40, 45… compte les bonds.'], c: '40, 45, 50, 55, 60 : 5 bonds.' }] } },
      { id: 'n2', titre: '2 · La cascade qui se transforme', dit: 'Des étoiles avec des nombres ! 5, 10, 15, 20… et la suivante ?', q: {
        n1: [{ q: '5, 10, 15, 20… Quelle étoile vient ensuite ?', t: 'c', ch: ['21', '25', '30'], r: '25', ind: ['On ajoute 5 à chaque fois.'], c: '20 + 5 = 25.' }],
        n2: [{ q: '30, 40, 50, … , 70. Quel nombre manque ?', t: 'n', r: 60, ind: ['On compte de 10 en 10.'], c: '60.' }],
        n3: [{ q: '100, 90, 80, … Quel est le 6e nombre de la suite ?', t: 'n', r: 50, ind: ['On enlève 10 à chaque fois : 100 est le 1er.'], c: '100, 90, 80, 70, 60, 50 : le 6e est 50.' }] } },
      { id: 'n3', titre: '3 · Le pont arc-en-ciel', dit: 'Chaque couleur s’allume quand je donne la bonne réponse !', q: {
        n1: [{ q: 'Combien de couleurs a un arc-en-ciel ?', t: 'n', r: 7, ind: ['Rouge, orange, jaune, vert…'], c: '7 : rouge, orange, jaune, vert, bleu, indigo, violet.' }],
        n2: [{ q: 'Quelle forme a 4 côtés égaux et 4 coins ?', t: 'c', ch: ['le carré', 'le triangle', 'le rond'], r: 'le carré', ind: ['Ses côtés ont tous la même longueur.'], c: 'Le carré : 4 côtés égaux et 4 angles droits.' }],
        n3: [{ q: 'Le pont a 7 dalles. Hajar a déjà allumé 4 dalles. Combien en reste-t-il ?', t: 'n', r: 3, ind: ['7 − 4.'], c: '7 − 4 = 3 dalles.' }] } },
      { id: 'n4', titre: '4 · Le marché des nuages', dit: 'Ces chaussures roses avec ce petit sac… j’ai assez de pièces ?', q: {
        n1: [{ q: 'Les chaussures coûtent 8 € et le sac 5 €. Combien en tout ?', t: 'n', r: 13, ind: ['8 + 5 : passe par 10.'], c: '8 + 5 = 13 €.' }],
        n2: [{ q: 'Hajar a 20 €. Elle achète les chaussures (8 €) et le sac (5 €). Combien lui reste-t-il ?', t: 'n', r: 7, ind: ['Calcule d’abord le total : 13 €.', '20 − 13.'], c: '8 + 5 = 13 € ; 20 − 13 = 7 €.' }],
        n3: [{ q: 'Une robe coûte 24 €. Hajar paie avec deux billets de 20 €. Combien lui rend-on ?', t: 'n', r: 16, ind: ['Deux billets de 20 € = 40 €.'], c: '40 − 24 = 16 €.' }] } },
      { id: 'n5', titre: '5 · Le passage secret', dit: 'Il y a une grotte cachée ! Ma lanterne-étoile va nous guider.', q: {
        n1: [{ q: 'Touche les cristaux du plus petit au plus grand.', t: 'o', ch: ['moyen', 'tout petit', 'géant', 'grand'], r: ['tout petit', 'moyen', 'grand', 'géant'], ind: ['Commence par le tout petit.'], c: 'Tout petit → moyen → grand → géant.' }],
        n2: [{ q: 'Suite de couleurs : rouge, bleu, rouge, bleu, rouge… Quelle couleur vient ensuite ?', t: 'c', ch: ['rouge', 'bleu', 'vert'], r: 'bleu', ind: ['Les couleurs reviennent deux par deux.'], c: 'Bleu : la suite répète « rouge, bleu ».' }],
        n3: [{ q: 'Suite : rouge, bleu, bleu, rouge, bleu, bleu, … Quelle est la 9e couleur ?', t: 'c', ch: ['rouge', 'bleu'], r: 'bleu', ind: ['Le motif « rouge, bleu, bleu » a 3 couleurs.', '9 = 3 × 3 : c’est la dernière couleur du motif.'], c: 'Le motif a 3 couleurs ; la 9e est la 3e du motif : bleu.' }] } },
      { id: 'n6', titre: '6 · Le château illuminé', dit: 'On a réussi ! Le château s’allume fenêtre après fenêtre !', q: {
        n1: [{ q: 'Le château a 3 étages de 4 fenêtres. Compte : combien de fenêtres ?', t: 'n', r: 12, ind: ['4 + 4 + 4.'], c: '4 + 4 + 4 = 12 fenêtres.' }],
        n2: [{ q: 'Le château a 5 rangées de 2 fenêtres. Combien de fenêtres ?', t: 'n', r: 10, ind: ['5 fois 2.'], c: '5 × 2 = 10.' }],
        n3: [{ q: 'Il y a 18 fenêtres. 9 sont allumées. Quelle fraction est allumée ?', t: 'c', ch: ['la moitié', 'le quart', 'le tiers'], r: 'la moitié', ind: ['9 + 9 = 18.'], c: 'La moitié : 9 est la moitié de 18.' }] } },
    ] },
    palais: { titre: 'Le Palais des Étoiles', ico: '👑', fin: 'L’Étoile du Cœur s’ouvre ! Hajar est couronnée princesse des Étoiles !', ETAPES: [
      { id: 'p1', titre: '1 · L’horloge des saisons', dit: 'Papaaa ! L’horloge ne tourne plus ! Muezza, on doit retrouver les quatre saisons !', q: {
        n1: [{ q: 'Remets les saisons dans l’ordre, en commençant par le printemps.', t: 'o', ch: ['hiver', 'été', 'printemps', 'automne'], r: ['printemps', 'été', 'automne', 'hiver'], ind: ['Après le printemps vient la saison chaude.'], c: 'Printemps → été → automne → hiver.' }],
        n2: [{ q: 'En quelle saison est le mois de décembre ?', t: 'c', ch: ['l’hiver', 'l’été', 'le printemps'], r: 'l’hiver', ind: ['C’est le mois de Noël et du froid.'], c: 'L’hiver (il commence le 21 décembre).' }],
        n3: [{ q: 'Combien de mois y a-t-il dans une année ? Et dans une saison, à peu près ? Écris le nombre de mois par saison.', t: 'n', r: 3, ind: ['12 mois pour 4 saisons.'], c: '12 ÷ 4 = environ 3 mois par saison.' }] } },
      { id: 'p2', titre: '2 · Le lustre de Muezza', dit: 'Regarde, Muezza saute sur les étoiles du sol !', q: {
        n1: [{ q: 'On relie 3 étoiles. Quelle forme obtient-on ?', t: 'c', ch: ['un triangle', 'un carré', 'un rond'], r: 'un triangle', ind: ['Tri = trois.'], c: 'Un triangle : 3 côtés et 3 coins.' }],
        n2: [{ q: 'Combien de côtés a un rectangle ?', t: 'n', r: 4, ind: ['Comme une porte.'], c: '4 côtés : 2 longs et 2 courts.' }],
        n3: [{ q: 'Muezza relie 2 triangles. Combien de côtés en tout ?', t: 'n', r: 6, ind: ['3 + 3.'], c: '3 + 3 = 6 côtés.' }] } },
      { id: 'p3', titre: '3 · Le grand télescope', dit: 'Je vois Saturne ! Et ses anneaux !', q: {
        n1: [{ q: 'Qu’est-ce qu’on voit la nuit et qui tourne autour de la Terre ?', t: 'c', ch: ['la Lune', 'le Soleil', 'Saturne'], r: 'la Lune', ind: ['On la voit parfois en croissant.'], c: 'La Lune tourne autour de la Terre.' }],
        n2: [{ q: 'Quelle planète a de grands anneaux ?', t: 'c', ch: ['Saturne', 'la Terre', 'Mars'], r: 'Saturne', ind: ['Hajar vient de la voir dans le télescope.'], c: 'Saturne.' }],
        n3: [{ q: 'Le Soleil est-il une planète ou une étoile ?', t: 'c', ch: ['une étoile', 'une planète'], r: 'une étoile', ind: ['Il brille tout seul.'], c: 'Une étoile : il produit sa propre lumière.' }] } },
      { id: 'p4', titre: '4 · Le carrosse de cristal', dit: 'En route pour la forêt enneigée !', q: {
        n1: [{ q: 'Règle l’horloge sur 3 h et demie.', t: 'k', r: 210, ind: ['Et demie : la grande aiguille sur le 6.'], c: '3 h 30 : petite aiguille entre 3 et 4, grande aiguille sur le 6.' }],
        n2: [{ q: 'Le carrosse part à 2 h et roule 1 h 30. À quelle heure arrive-t-il ? Règle l’horloge.', t: 'k', r: 210, ind: ['2 h + 1 h = 3 h, puis + 30 min.'], c: '3 h 30.' }],
        n3: [{ q: 'Le carrosse part à 4 h 15 et roule 45 minutes. Règle l’horloge sur l’heure d’arrivée.', t: 'k', r: 300, ind: ['4 h 15 + 45 min : il faut 45 min pour arriver à 5 h.'], c: '4 h 15 + 45 min = 5 h 00.' }] } },
      { id: 'p5', titre: '5 · La fontaine d’étoiles', dit: '3 + 4… ça fait 7 ! J’attrape l’étoile 7 !', q: {
        n1: [{ q: 'Attrape l’étoile qui donne 6 + 5.', t: 'c', ch: ['10', '11', '12'], r: '11', ind: ['6 + 4 = 10, puis + 1.'], c: '6 + 5 = 11.' }],
        n2: [{ q: 'Combien font 27 + 8 ?', t: 'n', r: 35, ind: ['27 + 3 = 30, puis + 5.'], c: '27 + 8 = 35.' }],
        n3: [{ q: 'Combien font 63 − 28 ?', t: 'n', r: 35, ind: ['63 − 20 = 43, puis − 8.'], c: '63 − 28 = 35.' }] } },
      { id: 'p6', titre: '6 · Les marches vers le trône', dit: 'Chaque marche s’allume quand je réussis !', q: {
        n1: [{ q: 'Le trône est en haut de 10 marches. Hajar en a monté 6. Combien en reste-t-il ?', t: 'n', r: 4, ind: ['6 + ? = 10.'], c: '10 − 6 = 4 marches.' }],
        n2: [{ q: 'Range ces nombres du plus petit au plus grand.', t: 'o', ch: ['56', '15', '65', '51'], r: ['15', '51', '56', '65'], ind: ['Regarde d’abord le chiffre des dizaines.'], c: '15 < 51 < 56 < 65.' }],
        n3: [{ q: 'Quel est le double de 35 ?', t: 'n', r: 70, ind: ['35 + 35.'], c: '35 + 35 = 70.' }] } },
      { id: 'p7', titre: '7 · L’Étoile du Cœur', dit: 'Une étoile en forme de cœur… elle s’ouvre !', q: {
        n1: [{ q: 'Combien de jours y a-t-il dans une semaine ?', t: 'n', r: 7, ind: ['Lundi, mardi…'], c: '7 jours.' }],
        n2: [{ q: 'Quel jour vient après mercredi ?', t: 't', r: ['jeudi'], ind: ['Lundi, mardi, mercredi…'], c: 'Jeudi.' }],
        n3: [{ q: 'Aujourd’hui c’est vendredi. Quel jour serons-nous dans 3 jours ?', t: 't', r: ['lundi'], ind: ['Samedi, dimanche…'], c: 'Samedi, dimanche, lundi : lundi.' }] } },
    ] },
    cinema: { titre: 'Le Cinéma des Étoiles', ico: '🎬', fin: 'L’écran devient un portail… Hajar et Muezza entrent dans le film !', ETAPES: [
      { id: 'c1', titre: '1 · Le guichet', dit: 'Un billet pour la séance de 13 h 30, s’il vous plaît ! Ça fait combien ?', q: {
        n1: [{ q: 'Le billet coûte 6 €. Hajar donne un billet de 10 €. Combien lui rend-on ?', t: 'n', r: 4, ind: ['6 + ? = 10.'], c: '10 − 6 = 4 €.' }],
        n2: [{ q: 'Un billet enfant coûte 7 €. Combien coûtent 3 billets ?', t: 'n', r: 21, ind: ['7 + 7 + 7.'], c: '7 + 7 + 7 = 21 €.' }],
        n3: [{ q: '2 billets enfant à 7 € et 1 billet adulte à 12 €. Combien en tout ?', t: 'n', r: 26, ind: ['7 + 7 = 14, puis + 12.'], c: '14 + 12 = 26 €.' }] } },
      { id: 'c2', titre: '2 · Les fauteuils numérotés', dit: 'Mon billet dit fauteuil 4… il est entre le 3 et le 5 !', q: {
        n1: [{ q: 'Quel fauteuil est entre le 7 et le 9 ?', t: 'n', r: 8, ind: ['7, …, 9.'], c: 'Le 8.' }],
        n2: [{ q: 'Muezza ne veut que les fauteuils pairs. Lequel peut-elle choisir ?', t: 'c', ch: ['13', '16', '21'], r: '16', ind: ['Un nombre pair se termine par 0, 2, 4, 6 ou 8.'], c: '16 est pair (il finit par 6).' }],
        n3: [{ q: 'Une rangée a 10 fauteuils. Le fauteuil 27 est dans quelle rangée ?', t: 'n', r: 3, ind: ['Rangée 1 : 1 à 10, rangée 2 : 11 à 20…'], c: 'Rangée 3 (fauteuils 21 à 30).' }] } },
      { id: 'c3', titre: '3 · L’horloge des séances', dit: 'Le film commence à 13 h 30 et finit à 14 h 15. Il dure combien de temps ?', q: {
        n1: [{ q: 'Règle l’horloge sur 2 h.', t: 'k', r: 120, ind: ['La grande aiguille sur le 12.'], c: '2 h 00 : petite aiguille sur le 2, grande aiguille sur le 12.' }],
        n2: [{ q: 'Règle l’horloge sur 1 h et quart.', t: 'k', r: 75, ind: ['Et quart : la grande aiguille sur le 3.'], c: '1 h 15 : grande aiguille sur le 3.' }],
        n3: [{ q: 'Le film commence à 13 h 30 et finit à 14 h 15. Combien de minutes dure-t-il ?', t: 'n', r: 45, ind: ['De 13 h 30 à 14 h : 30 min.', 'Puis de 14 h à 14 h 15.'], c: '30 + 15 = 45 minutes.' }] } },
      { id: 'c4', titre: '4 · Le projecteur', dit: 'Je tourne la manivelle… et l’histoire commence !', q: {
        n1: [{ q: 'Remets l’histoire dans l’ordre.', t: 'o', ch: ['Muezza mange les graines', 'Hajar plante une graine', 'Une fleur pousse'], r: ['Hajar plante une graine', 'Une fleur pousse', 'Muezza mange les graines'], ind: ['D’abord on plante…'], c: 'On plante, la fleur pousse, puis Muezza mange les graines de la fleur.' }],
        n2: [{ q: 'Remets les moments de la journée dans l’ordre.', t: 'o', ch: ['le soir', 'le matin', 'la nuit', 'l’après-midi'], r: ['le matin', 'l’après-midi', 'le soir', 'la nuit'], ind: ['On commence quand on se lève.'], c: 'Matin → après-midi → soir → nuit.' }],
        n3: [{ q: 'Dans une histoire, comment s’appelle la partie où tout se termine ?', t: 'c', ch: ['la fin', 'le début', 'le milieu'], r: 'la fin', ind: ['Début, milieu, …'], c: 'La fin.' }] } },
      { id: 'c5', titre: '5 · Le stand de pop-corn', dit: 'Deux pop-corn et un jus, ça fait combien ?', q: {
        n1: [{ q: 'Un pop-corn coûte 3 €. Combien coûtent 2 pop-corn ?', t: 'n', r: 6, ind: ['3 + 3.'], c: '3 + 3 = 6 €.' }],
        n2: [{ q: '2 pop-corn à 3 € et un jus à 2 €. Combien en tout ?', t: 'n', r: 8, ind: ['6 + 2.'], c: '3 + 3 + 2 = 8 €.' }],
        n3: [{ q: 'Hajar paie ces 8 € avec un billet de 20 €. Combien lui rend-on ?', t: 'n', r: 12, ind: ['20 − 8.'], c: '20 − 8 = 12 €.' }] } },
      { id: 'c6', titre: '6 · Entrer dans le film', dit: 'Muezza, l’écran bouge… on peut entrer dans le film !', q: {
        n1: [{ q: 'Il y a 5 rangées de 2 enfants. Combien d’enfants dans la salle ?', t: 'n', r: 10, ind: ['2, 4, 6…'], c: '2 + 2 + 2 + 2 + 2 = 10 enfants.' }],
        n2: [{ q: 'Il y a 4 rangées de 5 fauteuils. Combien de fauteuils ?', t: 'n', r: 20, ind: ['5, 10, 15…'], c: '5 + 5 + 5 + 5 = 20 fauteuils.' }],
        n3: [{ q: '20 fauteuils, 13 sont occupés. Combien de fauteuils libres ?', t: 'n', r: 7, ind: ['13 + ? = 20.'], c: '20 − 13 = 7 fauteuils.' }] } },
    ] },
  };
  let ETAPES = MONDES.nuages.ETAPES, MONDE = 'nuages';
  const FICHES = {};
  const ROSE = { N: [1, 0], NE: [2, 0], E: [2, 1], SE: [2, 2], S: [1, 2], SO: [0, 2], O: [0, 1], NO: [0, 0] };
  const roseStyle = (x) => { const p = ROSE[x]; return p ? `grid-column:${p[0] + 1};grid-row:${p[1] + 1};justify-self:center` : ''; };
  let root, st, etat;

  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }

  function ouvrir(w) {
    MONDE = MONDES[w] ? w : 'nuages'; ETAPES = MONDES[MONDE].ETAPES;
    if (!document.getElementById('h13css')) document.head.append(h('style', { id: 'h13css' }, CSS));
    fermer();
    const sv = lire();
    etat = { i: 0, niv: sv.niv || 'n2', etoiles: sv.etoiles || 0 };
    root = h('div', { id: 'h13', role: 'dialog', 'aria-label': MONDES[MONDE].titre });
    st = h('div', { class: 'st' });
    root.append(st);
    document.body.append(root);
    etape(0);
  }

  function barre(titre) {
    return h('div', { class: 'top' },
      h('b', null, MONDES[MONDE].ico + ' ' + titre), h('span', { class: 'cnt', style: 'font-weight:800;color:#ffd166' }, '⭐ ' + etat.etoiles + '/12'),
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
      st.append(h('div', { class: 'plq', id: 'h13plq' }, '13'));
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
      if (Q.t === 'k') return v % 720 === Q.r % 720;
      if (Q.t === 'f') return v === Q.r;
      return false;
    };
    const vide = (v) => v == null || v === '' || (Array.isArray(v) && !v.length);
    const corr = h('div');
    const suite = h('div', { class: 'row' });
    function montrerSuite() {
      const dern = etat.qi >= liste.length - 1;
      suite.replaceChildren(h('button', { class: 'btn', type: 'button', onclick: () => { if (!dern) { etat.qi++; carte(); } else if (etat.i < ETAPES.length - 1) etape(etat.i + 1); else finale(); } }, dern ? (etat.i < ETAPES.length - 1 ? 'Étape suivante ▶' : 'Voir la fin ✨') : 'Question suivante ▶'));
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
    const p = st.querySelector('#h13plq'); if (p) p.style.opacity = '1';
    while (etat.etoiles < 12) allumer();
    dire(MONDES[MONDE].fin);
    setTimeout(() => {
      st.append(h('div', { class: 'end' },
        h('div', { style: 'font-size:clamp(40px,8vw,90px)' }, '✨' + MONDES[MONDE].ico + '✨'),
        h('h2', { style: 'margin:0;color:#ffd166;font-size:clamp(22px,4vw,40px)' }, 'Bravo Hajar !'),
        h('p', { style: 'max-width:640px;font-size:clamp(15px,2.2vw,20px)' }, MONDES[MONDE].fin),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: () => { etat.etoiles = 0; ecrire({ niv: etat.niv, etoiles: 0 }); etape(0); } }, '🔁 Refaire le voyage'),
          h('button', { class: 'btn sec', type: 'button', onclick: fermer }, '✖ Fermer'))));
    }, 1400);
  }

  window.__h13 = ouvrir;
})();

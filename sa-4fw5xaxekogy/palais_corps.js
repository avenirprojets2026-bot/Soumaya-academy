// Le Palais du corps humain — monde complet (6 salles), niveau P4 : explorer, découvrir, imaginer, créer + le diplôme de petite médecin.
// Ouvert par window.__pa('pa-…') depuis les scènes « palais_m » et « pa_* » d'app.js.
(() => {
  const A = 'assets/palais_m/', L = 'assets/labo/';
  const KEY = 'palais-m-soumaya';
  const S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  S.p = S.p || {}; S.f = S.f || {}; S.o = S.o || {}; S.c = S.c || {}; S.comp = S.comp || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* */ } };
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } kids.flat().forEach((c) => c != null && e.append(c instanceof Node ? c : document.createTextNode(c))); return e; };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
  const num = (s) => { const t = String(s || '').replace(/\s/g, '').replace(',', '.').replace(/[€a-z]+$/i, ''); const n = parseFloat(t); return isNaN(n) ? null : n; };
  const heure = (s) => { const m = String(s || '').toLowerCase().replace(/\s/g, '').match(/^(\d{1,2})(?:[h:.](\d{0,2}))?(?:min)?$/); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : null; };
  const dire = (t) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 0.95; const v = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang)); if (v.length) u.voice = v.find((x) => /google/i.test(x.name)) || v[0]; speechSynthesis.speak(u); } catch (e) { /* */ } };
  const tone = (f, d = 0.15) => { try { const C = tone.c || (tone.c = new (window.AudioContext || window.webkitAudioContext)()); const o = C.createOscillator(), g = C.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.12, C.currentTime); g.gain.exponentialRampToValueAtTime(0.001, C.currentTime + d); o.connect(g).connect(C.destination); o.start(); o.stop(C.currentTime + d); } catch (e) { /* */ } };
  const yay = () => { tone(784); setTimeout(() => tone(988), 110); setTimeout(() => tone(1318, 0.3), 220); };
  const LIEUX = { hall: ['❤️', 'Le hall du cœur', 'p0'], bureau: ['🩺', 'Le bureau du médecin', 'p1'], os: ['🦴', 'La galerie des os', 'p2'], sens: ['👁️', 'La salle des sens', 'p3'], souffle: ['🫁', 'Le jardin du souffle', 'p4'], labo: ['🔬', 'Le laboratoire', 'p5'] };
  const COMP = { gr: 'Grandeurs : durées, longueurs, capacités, températures', nu: 'Numération et opérations', do: 'Données : tableaux et graphiques', li: 'Lire : comprendre et déduire', ec: 'Écrire : raconter un voyage', ev: 'Éveil : le corps humain et la santé' };

  // ---------- les défis (niveau P4) ----------
  const DEFIS = {
    'coeur': { lieu: 'hall', comp: 'nu', titre: '❤️ Le rythme du cœur', dit: 'Pose la main sur ta poitrine : toum-ta, toum-ta… Comptons les battements !', q: {
      p4: [{ q: 'Le cœur bat 70 fois par minute. Combien de fois bat-il en 3 minutes ?', t: 'n', r: 210, ind: ['C’est 3 fois 70.', '3 × 7 = 21, donc 3 × 70 = …'], c: '3 × 70 = 210 battements.' },
        { q: 'Au repos, le cœur de Soumaya bat 72 fois par minute. Après la course : 120 fois. De combien de battements a-t-il augmenté ?', t: 'n', r: 48, ind: ['On cherche la différence : 120 − 72.', 'De 72 à 80, il y a 8. De 80 à 120, il y a…'], c: '120 − 72 = 48 battements de plus.' },
        { q: 'Au repos, 72 battements par minute : combien en 10 minutes ?', t: 'n', r: 720, ind: ['Multiplie par 10.'], c: '72 × 10 = 720 battements.' }] } },
    'bureau-ordonnance': { lieu: 'bureau', piece: true, comp: 'li', titre: '📋 L’ordonnance du médecin', dit: 'Le médecin a écrit une ordonnance pour Léo, qui tousse. Lis-la bien !', texte: 'Léo tousse depuis trois jours. Le médecin lui prescrit une cuillère de sirop le matin et une cuillère le soir, pendant 5 jours. Léo doit boire beaucoup d’eau et se reposer. S’il a encore de la fièvre vendredi, ses parents rappelleront le médecin.', q: {
      p4: [{ q: 'Pourquoi Léo est-il allé chez le médecin ?', t: 'c', ch: ['il s’est cassé le bras', 'il tousse', 'il a mal aux dents'], r: 'il tousse', ind: ['Relis la première phrase.'], c: 'Léo tousse depuis trois jours.' },
        { q: 'Combien de cuillères de sirop Léo prendra-t-il en tout ?', t: 'n', r: 10, ind: ['Combien de cuillères en une journée ?', '2 cuillères par jour pendant 5 jours.'], c: '2 × 5 = 10 cuillères.' },
        { q: 'Que feront les parents si Léo a encore de la fièvre vendredi ?', t: 'c', ch: ['ils rappelleront le médecin', 'ils doubleront le sirop', 'ils iront à la piscine'], r: 'ils rappelleront le médecin', ind: ['Relis la dernière phrase.'], c: 'Ils rappelleront le médecin. On ne change jamais une dose sans son avis !' }] } },
    'bureau-temperature': { lieu: 'bureau', comp: 'gr', titre: '🌡️ Le thermomètre', dit: 'La température normale du corps est d’environ 37 °C.', q: {
      p4: [{ q: 'Le thermomètre indique 38,5 °C. Combien de degrés de plus que 37 °C ? (ex. 0,5)', t: 'n', r: 1.5, ind: ['De 37 à 38, il y a 1 degré.', 'Ajoute encore 0,5.'], c: '38,5 − 37 = 1,5 °C de plus : c’est de la fièvre.' },
        { q: 'Range ces températures de la plus basse à la plus haute.', t: 'o', ch: ['38,2 °C', '36,9 °C', '39 °C', '37,5 °C'], r: ['36,9 °C', '37,5 °C', '38,2 °C', '39 °C'], ind: ['Compare d’abord les nombres avant la virgule.'], c: '36,9 < 37,5 < 38,2 < 39.' },
        { q: 'Le rendez-vous commence à 15 h 40 et dure 25 minutes. À quelle heure finit-il ? (ex. 14h00)', t: 'h', r: 965, ind: ['De 15 h 40 à 16 h, il y a 20 minutes.', 'Il reste 5 minutes à ajouter.'], c: '15 h 40 + 20 min = 16 h ; + 5 min = 16 h 05.' }] } },
    'os-squelette': { lieu: 'os', piece: true, comp: 'nu', titre: '🦴 Compter les os', dit: 'Sans squelette, tu serais toute molle comme une méduse !', q: {
      p4: [{ q: 'Un bébé a environ 300 os. Un adulte en a 206, car certains os se soudent en grandissant. Combien d’os de moins a l’adulte ?', t: 'n', r: 94, ind: ['300 − 206.', 'De 206 à 210, il y a 4. De 210 à 300, il y a…'], c: '300 − 206 = 94 os de moins.' },
        { q: 'Chaque main contient 27 os. Combien d’os pour les deux mains ?', t: 'n', r: 54, ind: ['C’est le double de 27.'], c: '2 × 27 = 54 os : plus d’un quart de tous tes os !' },
        { q: 'Range ces os de haut en bas du corps.', t: 'o', ch: ['le bassin', 'le crâne', 'le tibia', 'les côtes'], r: ['le crâne', 'les côtes', 'le bassin', 'le tibia'], ind: ['Commence par la tête.', 'Les côtes protègent le cœur et les poumons ; le tibia est dans la jambe.'], c: 'Le crâne → les côtes → le bassin → le tibia.' }] } },
    'os-articulations': { lieu: 'os', comp: 'gr', titre: '💪 Os, muscles et articulations', dit: 'Plie ton bras : os, muscles et articulation travaillent ensemble !', q: {
      p4: [{ q: 'Qu’est-ce que le coude ?', t: 'c', ch: ['un muscle', 'une articulation', 'un organe'], r: 'une articulation', ind: ['C’est l’endroit où deux parties du bras se rejoignent.'], c: 'Une articulation : elle permet au bras de se plier.' },
        { q: 'L’os de la cuisse (le fémur) de Soumaya mesure 34 cm et son tibia 28 cm. Quelle longueur font-ils ensemble (en cm) ?', t: 'n', r: 62, ind: ['34 + 28.', '30 + 20 = 50 et 4 + 8 = 12.'], c: '34 + 28 = 62 cm.' },
        { q: 'Soumaya mesure 1 m 34. Combien de centimètres cela fait-il ?', t: 'n', r: 134, ind: ['1 m = 100 cm.'], c: '100 + 34 = 134 cm.' }] } },
    'sens-organes': { lieu: 'sens', piece: true, comp: 'ev', titre: '👁️ Les cinq sens', dit: 'Cinq miroirs, cinq sens… Chacun a son organe !', q: {
      p4: [{ q: 'Touche TOUS les organes des sens.', t: 'm', ch: ['l’œil', 'le genou', 'l’oreille', 'la langue', 'le foie', 'le nez', 'la peau'], r: ['l’œil', 'l’oreille', 'la langue', 'le nez', 'la peau'], ind: ['Il y en a cinq.', 'Avec quoi vois-tu, entends-tu, sens-tu, goûtes-tu et touches-tu ?'], c: 'L’œil, l’oreille, le nez, la langue et la peau.' },
        { q: 'Quel sens utilises-tu pour savoir si une couverture est douce ?', t: 'c', ch: ['l’ouïe', 'le goût', 'le toucher'], r: 'le toucher', ind: ['C’est ta peau qui te renseigne.'], c: 'Le toucher, grâce à la peau.' },
        { q: 'Quel organe reçoit les messages des cinq sens ?', t: 'c', ch: ['le cerveau', 'l’estomac', 'le cœur'], r: 'le cerveau', ind: ['Il est protégé par le crâne.'], c: 'Le cerveau reçoit et comprend tous les messages.' }] } },
    'sens-sondage': { lieu: 'sens', comp: 'do', titre: '📊 Le sondage des sens', dit: 'Les 24 élèves de la classe ont voté pour leur sens préféré.', texte: 'Résultats : la vue, 8 votes · l’ouïe, 6 votes · le goût, 5 votes · l’odorat, 2 votes. Les autres élèves ont choisi le toucher.', q: {
      p4: [{ q: 'Combien d’élèves ont choisi le toucher ?', t: 'n', r: 3, ind: ['Additionne d’abord les votes connus.', '8 + 6 + 5 + 2 = 21. Il y a 24 élèves.'], c: '8 + 6 + 5 + 2 = 21 ; 24 − 21 = 3 élèves.' },
        { q: 'Quelle fraction de la classe a choisi la vue ?', t: 'c', ch: ['la moitié', 'un tiers', 'un quart'], r: 'un tiers', ind: ['8 élèves sur 24.', 'Combien de fois 8 dans 24 ?'], c: '24 ÷ 3 = 8 : c’est un tiers de la classe.' }] } },
    'souffle-air': { lieu: 'souffle', piece: true, comp: 'ev', titre: '🫁 Le chemin de l’air', dit: 'Inspire… expire… Suivons l’air dans le jardin des poumons !', q: {
      p4: [{ q: 'Remets le chemin de l’air dans l’ordre quand tu inspires.', t: 'o', ch: ['les bronches', 'le nez', 'les poumons', 'la trachée'], r: ['le nez', 'la trachée', 'les bronches', 'les poumons'], ind: ['L’air entre par le nez.', 'La trachée est un tuyau qui se divise en deux bronches.'], c: 'Le nez → la trachée → les bronches → les poumons.' },
        { q: 'Quand tu inspires, tes poumons…', t: 'c', ch: ['se gonflent', 'se vident', 'ne bougent pas'], r: 'se gonflent', ind: ['Mets tes mains sur tes côtes et inspire.'], c: 'Ils se gonflent : l’air entre.' },
        { q: 'Quel gaz de l’air le sang transporte-t-il des poumons vers tout le corps ?', t: 'c', ch: ['le dioxyde de carbone', 'le dioxygène', 'la vapeur d’eau'], r: 'le dioxygène', ind: ['On l’appelle souvent « oxygène ».'], c: 'Le dioxygène, souvent appelé oxygène.' }] } },
    'souffle-calcul': { lieu: 'souffle', comp: 'gr', titre: '🌬️ Compter les respirations', dit: 'Écoute ton souffle : lent au repos, rapide après la course.', q: {
      p4: [{ q: 'Au repos, Soumaya respire 20 fois par minute. Combien de fois en un quart d’heure ?', t: 'n', r: 300, ind: ['Un quart d’heure = 15 minutes.', '10 × 20 = 200 et 5 × 20 = 100.'], c: '15 × 20 = 300 respirations.' },
        { q: 'À chaque respiration calme, environ un quart de litre d’air entre dans ses poumons. Combien de respirations pour 2 litres ?', t: 'n', r: 8, ind: ['Combien de quarts de litre dans 1 litre ?', '4 quarts dans 1 litre, donc dans 2 litres…'], c: '4 quarts dans 1 litre ; 2 × 4 = 8 respirations.' }] } },
    'labo-digestion': { lieu: 'labo', piece: true, comp: 'ev', titre: '🍎 Le voyage d’une pomme', dit: 'Croc ! Où va cette bouchée de pomme ?', q: {
      p4: [{ q: 'Remets le voyage de la pomme dans l’ordre.', t: 'o', ch: ['l’estomac', 'la bouche', 'le gros intestin', 'l’œsophage', 'l’intestin grêle'], r: ['la bouche', 'l’œsophage', 'l’estomac', 'l’intestin grêle', 'le gros intestin'], ind: ['On commence par mâcher.', 'L’œsophage est le tuyau qui descend vers l’estomac.'], c: 'La bouche → l’œsophage → l’estomac → l’intestin grêle → le gros intestin.' },
        { q: 'L’intestin grêle d’un adulte mesure environ 6 m. Combien de centimètres ?', t: 'n', r: 600, ind: ['1 m = 100 cm.'], c: '6 × 100 = 600 cm. Il est replié dans le ventre !' },
        { q: 'Le repas arrive dans l’estomac à 12 h 30 et y reste 3 heures. À quelle heure en sort-il ? (ex. 14h00)', t: 'h', r: 930, ind: ['12 h 30 + 3 h.'], c: '12 h 30 + 3 h = 15 h 30.' }] } },
    'labo-eau': { lieu: 'labo', comp: 'gr', titre: '💧 L’eau du corps', dit: 'Ton corps est fait en grande partie d’eau : il faut boire !', q: {
      p4: [{ q: 'Un verre contient 25 cl. Combien de verres faut-il pour 1 litre ?', t: 'n', r: 4, ind: ['1 litre = 100 cl.', '25 + 25 + 25 + 25 = …'], c: '4 × 25 cl = 100 cl = 1 litre.' },
        { q: 'Soumaya boit 1,5 litre par jour. Combien de litres en 2 jours ?', t: 'n', r: 3, ind: ['1,5 + 1,5.'], c: '1,5 + 1,5 = 3 litres.' },
        { q: 'Combien de verres de 25 cl pour boire 1,5 litre ?', t: 'n', r: 6, ind: ['4 verres font 1 litre.', 'Et un demi-litre, c’est 2 verres.'], c: '4 + 2 = 6 verres.' }] } },
    'final': { lieu: 'hall', piece: true, comp: 'ev', titre: '🎓 L’examen de petite médecin', dit: 'Tu as tous les badges ! Voici la dernière épreuve, au pied du grand cœur.', q: {
      p4: [{ q: 'Le cœur pompe environ 5 litres de sang par minute. Combien de litres en 10 minutes ?', t: 'n', r: 50, ind: ['5 × 10.'], c: '5 × 10 = 50 litres.' },
        { q: 'Quel instrument le médecin utilise-t-il pour écouter le cœur et les poumons ?', t: 'c', ch: ['le thermomètre', 'le stéthoscope', 'le microscope'], r: 'le stéthoscope', ind: ['Il le porte souvent autour du cou.'], c: 'Le stéthoscope.' },
        { q: 'Touche TOUT ce qui aide ton corps à rester en bonne santé.', t: 'm', ch: ['bien dormir', 'bouger chaque jour', 'ne jamais boire d’eau', 'se laver les mains', 'manger des légumes'], r: ['bien dormir', 'bouger chaque jour', 'se laver les mains', 'manger des légumes'], ind: ['Il y a quatre bonnes réponses.'], c: 'Dormir, bouger, se laver les mains et manger des légumes. Et bien sûr, boire de l’eau !' },
        { q: 'Soumaya s’endort à 20 h 30 et dort 10 heures et demie. À quelle heure se réveille-t-elle ? (ex. 6h00)', t: 'h', r: 420, ind: ['De 20 h 30 à minuit, il y a 3 h 30.', '10 h 30 − 3 h 30 = 7 heures après minuit.'], c: '3 h 30 jusqu’à minuit, puis encore 7 h : elle se réveille à 7 h.' }] } },
  };
  S.niv = 'p4';
  // ---------- fiches « Le sais-tu ? » ----------
  const FICHES = {
    coeur: ['❤️ Le cœur et le sang', 'Le cœur est un muscle, à peu près gros comme ton poing. Il pompe le sang et l’envoie dans tout le corps par des tuyaux : les vaisseaux sanguins. Le sang apporte aux organes le dioxygène et ce dont ils ont besoin pour vivre.', 'Le cœur est…', ['un os', 'un muscle', 'un tuyau'], 'un muscle', 'p0'],
    hygiene: ['🧼 L’hygiène', 'Les microbes sont si petits qu’on ne les voit pas. Pour les éviter, on se lave les mains avec du savon avant de manger et après être allé aux toilettes. On se brosse aussi les dents deux fois par jour.', 'Quand faut-il se laver les mains ?', ['seulement le dimanche', 'avant de manger', 'seulement si elles sont noires'], 'avant de manger', 'p1'],
    squelette: ['🦴 Le squelette', 'Le squelette soutient le corps et protège les organes : le crâne protège le cerveau, les côtes protègent le cœur et les poumons. Les os sont vivants : ils grandissent et peuvent se réparer après une fracture.', 'Quel os protège le cerveau ?', ['le crâne', 'le tibia', 'le bassin'], 'le crâne', 'p2'],
    sens: ['👁️ Les cinq sens', 'La vue, l’ouïe, l’odorat, le goût et le toucher te renseignent sur le monde. Les organes des sens envoient des messages au cerveau par les nerfs, et le cerveau les comprend.', 'Par où passent les messages vers le cerveau ?', ['par les nerfs', 'par les os', 'par les cheveux'], 'par les nerfs', 'p3'],
    poumons: ['🫁 Les poumons', 'Tu as deux poumons. Quand tu inspires, ils se remplissent d’air et donnent du dioxygène au sang. Quand tu expires, ils rejettent le dioxyde de carbone, un gaz dont le corps n’a plus besoin.', 'Quel gaz rejettes-tu quand tu expires ?', ['le dioxyde de carbone', 'seulement du dioxygène', 'aucun gaz'], 'le dioxyde de carbone', 'p4'],
    digestion: ['🍎 La digestion', 'Les dents écrasent les aliments, puis l’estomac les transforme en bouillie. Dans l’intestin grêle, les parties utiles, les nutriments, passent dans le sang. Le reste est rejeté.', 'Où les nutriments passent-ils dans le sang ?', ['dans la bouche', 'dans l’intestin grêle', 'dans l’œsophage'], 'dans l’intestin grêle', 'p5'],
  };
  // instruments cachés dans les salles du Palais
  const OBJETS = {
    loupe: ['🔍', 'Une loupe', 'Elle grossit les détails : une écharde, un bouton, une petite coupure.', 'p0'],
    radio: ['🩻', 'Une radiographie', 'Les rayons X montrent les os à l’intérieur du corps, comme une photo.', 'p2'],
    stethoscope: ['🩺', 'Un stéthoscope', 'Il permet d’écouter le cœur et les poumons. Il a été inventé en France en 1816.', 'p1'],
    thermometre: ['🌡️', 'Un thermomètre', 'Il mesure la température du corps : environ 37 °C quand on est en bonne santé.', 'p1'],
    platre: ['🦵', 'Un plâtre', 'Il garde l’os cassé immobile pendant qu’il se répare.', 'p2'],
    lunettes: ['👓', 'Des lunettes', 'Leurs verres corrigent la vue de ceux qui voient flou de près ou de loin.', 'p3'],
    ballon: ['🎈', 'Un ballon', 'Souffler dans un ballon montre l’air qui sort de tes poumons.', 'p4'],
    brosse: ['🪥', 'Une brosse à dents', 'On se brosse les dents deux fois par jour, pendant deux minutes.', 'p5'],
  };

  // ---------- interface ----------
  const CSS = `#cq{position:fixed;inset:0;z-index:2147483000;background:#061423;color:#f2fbff;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
  #cq .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.55) blur(1px);transform:scale(1.04)}
  #cq .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;background:linear-gradient(#000b,#0000);z-index:3}
  #cq .top b{flex:1;font-size:clamp(15px,2.4vw,22px)}
  #cq .pc{display:flex;gap:3px;background:#fff3dccc;color:#5a3a12;border-radius:14px;padding:3px 8px;font-weight:800}#cq .pc i{font-style:normal;opacity:.3}#cq .pc i.on{opacity:1}
  #cq .btn{background:#ffd166;color:#241a05;font-weight:800;font-size:clamp(14px,2vw,17px);padding:9px 14px;border:0;border-radius:14px;cursor:pointer;box-shadow:0 4px 0 #b8860b}
  #cq .btn.sec{background:#164a6e;color:#fff;box-shadow:0 4px 0 #0b2638}#cq .btn.on{outline:3px solid #fff}
  #cq .card{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);width:min(680px,94vw);max-height:84vh;overflow:auto;background:#0b2238f0;border:2px solid #8fe3ff66;border-radius:20px;padding:14px 16px;z-index:3;box-shadow:0 10px 30px #000a}
  #cq h3{margin:4px 0 8px;font-size:clamp(17px,2.4vw,23px);color:#8fe3ff}
  #cq .say{background:#fffbe9;color:#173048;border-radius:14px;padding:8px 12px;font-weight:700;margin-bottom:8px}
  #cq .txt{background:#fff8e6;color:#3a2a10;border-radius:12px;padding:10px 12px;font-family:Georgia,serif;line-height:1.5;margin:6px 0}
  #cq .lv{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}#cq .lv .btn{font-size:clamp(12px,1.6vw,15px);padding:6px 10px}
  #cq .q{font-size:clamp(15px,2vw,19px);line-height:1.4;margin:6px 0}
  #cq input,#cq textarea{font-size:clamp(16px,2.2vw,19px);padding:8px 10px;border-radius:10px;border:2px solid #8fe3ff;background:#fff;color:#102030;width:min(260px,70%)}
  #cq textarea{width:100%;min-height:140px;font-family:Georgia,serif;line-height:1.5}
  #cq .chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
  #cq .chip{background:#14476b;color:#fff;border:2px solid #4fc3f7;border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:clamp(13px,1.8vw,17px)}#cq .chip.sel{background:#ffd166;color:#241a05;border-color:#ffd166}
  #cq .fb{margin-top:8px;font-weight:700;min-height:1.4em}#cq .ok{color:#7dffb1}#cq .ko{color:#ffb3b3}#cq .hint{color:#ffe6a3}
  #cq .corr{margin-top:6px;padding:8px 10px;border-radius:10px;background:#ffffff14;color:#e2f4ff}
  #cq .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
  #cq table{width:100%;border-collapse:collapse;font-size:14px}#cq td,#cq th{border-bottom:1px solid #ffffff22;padding:6px;text-align:left}
  #cq canvas{background:#f6e7cf;border-radius:50%;touch-action:none;max-width:100%}
  #cq .pal{display:flex;gap:6px;flex-wrap:wrap}#cq .pal button{font-size:24px;background:#ffffff18;border:2px solid transparent;border-radius:12px;padding:4px 8px;cursor:pointer}#cq .pal button.sel{border-color:#ffd166}
  #cq .opt{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}#cq .opt button{background:#14476b;color:#fff;border:2px solid #4fc3f7;border-radius:14px;padding:8px;font-weight:700;cursor:pointer}#cq .opt button.sel{background:#ffd166;color:#241a05}
  #cq .boat{font-size:64px;text-align:center;margin:6px 0}
  #cq .fly{position:absolute;left:50%;top:50%;font-size:60px;z-index:5;animation:cqf 1.6s ease-in forwards;pointer-events:none}@keyframes cqf{0%{transform:translate(-50%,-50%) scale(.5)}40%{transform:translate(-50%,-60%) scale(1.4)}100%{transform:translate(40vw,-45vh) scale(.4);opacity:.2}}
  #cq .corps{position:relative;width:min(210px,52vw);aspect-ratio:420/941;margin:0 auto;background:center/100% 100% no-repeat}
  #cq .corps img{position:absolute;pointer-events:none}
  #cq .corps button{position:absolute;transform:translate(-50%,-50%);width:36px;height:36px;border-radius:50%;border:3px solid #fff;background:#ffd166;color:#241a05;font-weight:800;font-size:16px;cursor:pointer;z-index:9}
  #cq .duo{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:center}#cq .duo>div:last-child{flex:1 1 240px}
  #cq .barres{display:flex;align-items:flex-end;gap:18px;height:170px;border-left:2px solid #8fe3ff;border-bottom:2px solid #8fe3ff;padding:0 14px;margin:10px 0 28px}
  #cq .barres div{flex:0 1 90px;border-radius:8px 8px 0 0;position:relative;text-align:center;font-weight:800;color:#241a05}#cq .barres span{position:absolute;left:-10px;right:-10px;bottom:-25px;color:#fff;font-size:13px}
  #cq .dipl{background:#fff6dc;color:#4a3515;border:4px double #c98f2b;border-radius:16px;padding:14px;text-align:center}#cq .dipl b{display:block;font-size:clamp(20px,3.4vw,30px);color:#9c2f55}`;
  let root, cur;
  const pieces = () => Object.keys(LIEUX).filter((k) => S.p[k]).length;
  function fermer() { try { speechSynthesis.cancel(); } catch (e) { /* */ } if (root) root.remove(); root = null; }
  function shell(img, titre) {
    if (!document.getElementById('cqcss')) document.head.append(h('style', { id: 'cqcss' }, CSS));
    fermer();
    root = h('div', { id: 'cq', role: 'dialog', 'aria-label': titre });
    const pc = h('span', { class: 'pc', title: 'Badges du Palais' }, '🏅 ', Object.keys(LIEUX).map((k) => h('i', { class: S.p[k] ? 'on' : '' }, '◆')));
    root.append(h('img', { class: 'bg', src: A + img + '.webp', alt: '' }), h('div', { class: 'top' }, h('b', null, titre), pc, h('button', { class: 'btn', type: 'button', onclick: fermer }, '✖ Fermer')));
    cur = h('div', { class: 'card' }); root.append(cur); document.body.append(root);
    return cur;
  }
  function gagnePiece(lieu) {
    if (!LIEUX[lieu] || S.p[lieu]) return;
    S.p[lieu] = 1; save(); yay();
    root.append(h('div', { class: 'fly' }, '🏅'));
    root.querySelectorAll('.pc i').forEach((e, i) => e.classList.toggle('on', !!S.p[Object.keys(LIEUX)[i]]));
    const n = pieces();
    const N = Object.keys(LIEUX).length; dire(n < N ? `Un nouveau badge du Palais ! Il en reste ${N - n}.` : 'Tous les badges du Palais sont réunis !');
  }

  // moteur de défi
  function defi(id) {
    const D = DEFIS[id];
    const autres = Object.keys(LIEUX).filter((k) => k !== 'hall' && !S.p[k]);
    if (id === 'final' && autres.length) { const c = shell('p0', '🎓 Le diplôme de petite médecin'); c.append(h('h3', null, 'Encore un peu de patience…'), h('div', { class: 'say' }, `Il te manque ${autres.length} badge${autres.length > 1 ? 's' : ''}. Visite ces salles du Palais : ${autres.map((k) => LIEUX[k][1]).join(', ')}.`), listeLieux()); return; }
    const card = shell(LIEUX[D.lieu][2], D.titre);
    let qi = 0;
    const draw = () => {
      const Q = D.q[S.niv][qi];
      card.replaceChildren();
      card.append(h('h3', null, D.titre), h('div', { class: 'say' }, '💬 ' + D.dit));
      if (D.texte) card.append(h('div', { class: 'txt' }, D.texte));
      card.append(h('div', { class: 'lv' }, h('span', { class: 'chip sel', style: 'cursor:default' }, 'Niveau P4'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire((D.texte ? D.texte + ' ' : '') + Q.q + (Q.t === 'c' || Q.t === 'm' || Q.t === 'o' ? ' ' + Q.ch.join(', ') + '.' : '')) }, '🔊 Écouter')));
      card.append(h('div', { class: 'q' }, `${qi + 1}/${D.q[S.niv].length} · ${Q.q}`));
      let zone, lire;
      if (Q.t === 'n' || Q.t === 't' || Q.t === 'h') { const inp = h('input', { type: 'text', inputmode: Q.t === 't' ? 'text' : 'decimal', autocomplete: 'off', 'aria-label': 'Ta réponse' }); inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); }; zone = inp; lire = () => inp.value; }
      else if (Q.t === 'c' || Q.t === 'm') { const sel = new Set(); zone = h('div', { class: 'chips' }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { if (Q.t === 'c') { sel.clear(); zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } if (sel.has(x)) { sel.delete(x); b.classList.remove('sel'); } else { sel.add(x); b.classList.add('sel'); } }; return b; })); lire = () => [...sel]; }
      else if (Q.t === 'o') { const ord = []; const aff = h('div', { class: 'q' }, 'Ton ordre : —'); zone = h('div', null, h('div', { class: 'chips' }, Q.ch.map((x) => { const b = h('button', { class: 'chip', type: 'button' }, x); b.onclick = () => { if (ord.includes(x)) return; ord.push(x); b.classList.add('sel'); aff.textContent = 'Ton ordre : ' + ord.join(' → '); }; return b; })), aff, h('button', { class: 'btn sec', type: 'button', onclick: () => { ord.length = 0; aff.textContent = 'Ton ordre : —'; zone.querySelectorAll('.chip').forEach((y) => y.classList.remove('sel')); } }, '↺ Recommencer')); lire = () => ord; }
      const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
      let essais = 0, fini = false;
      const juste = (v) => { if (Q.t === 'n') { const n = num(v); return n != null && Math.abs(n - Q.r) < 1e-6; } if (Q.t === 't') return Q.r.map(norm).includes(norm(v)); if (Q.t === 'h') return heure(v) === Q.r; if (Q.t === 'c') return v.length === 1 && v[0] === Q.r; if (Q.t === 'm') return v.length === Q.r.length && Q.r.every((x) => v.includes(x)); if (Q.t === 'o') return v.join('|') === Q.r.join('|'); return false; };
      const suiv = h('button', { class: 'btn', type: 'button', style: 'display:none', onclick: () => { qi++; if (qi < D.q[S.niv].length) draw(); else fin(); } }, 'Suivant ▶');
      let vus = 0; // indices progressifs : un par clic, et un après la première erreur
      const bInd = h('button', { class: 'btn sec', type: 'button', onclick: () => indice() }, '💡 Indice');
      const indice = () => { if (fini) return; vus = Math.min(vus + 1, Q.ind.length); fb.className = 'fb hint'; fb.textContent = Q.ind.slice(0, vus).map((x) => '💡 ' + x).join(' '); };
      function ok() {
        if (fini) return; const v = lire(); if (v === '' || (Array.isArray(v) && !v.length)) { fb.className = 'fb hint'; fb.textContent = 'Écris ou choisis une réponse.'; return; }
        if (juste(v)) { fini = true; bInd.style.display = 'none'; yay(); fb.className = 'fb ok'; fb.textContent = '✅ Bravo !'; card.append(h('div', { class: 'corr' }, '✏️ ' + Q.c)); suiv.style.display = ''; S.comp[D.comp] = (S.comp[D.comp] || 0) + 1; save(); return; }
        essais++; tone(220, 0.25);
        if (essais === 1) { indice(); }
                else { fini = true; bInd.style.display = 'none'; fb.className = 'fb ko'; fb.textContent = 'Regarde la correction, puis continue.'; card.append(h('div', { class: 'corr' }, '✏️ Correction : ' + Q.c)); suiv.style.display = ''; }
      }
      card.append(zone, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: ok }, 'Valider ✔'), bInd, suiv), fb);
      dire(Q.q);
    };
    const fin = () => {
      card.replaceChildren(h('h3', null, '🎉 Défi réussi !'));
      if (D.piece) { const deja = S.p[D.lieu]; gagnePiece(D.lieu); card.append(h('div', { class: 'say' }, deja ? 'Tu avais déjà le badge de cette salle. Bravo pour l’entraînement !' : `Un nouveau badge ! ${pieces()} / ${Object.keys(LIEUX).length}`)); }
      if (id === 'final') return finale();
      card.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { qi = 0; draw(); } }, '↺ Rejouer'), h('button', { class: 'btn sec', type: 'button', onclick: fermer }, 'Continuer l’exploration')));
    };
    draw();
  }
  function diplome() {
    return h('div', { class: 'dipl' }, h('div', { style: 'font-size:40px' }, '🎓'), h('b', null, 'Diplôme de petite médecin'), h('div', null, 'remis à '), h('b', null, 'Soumaya'), h('div', null, 'pour avoir visité les six salles du Palais du corps humain et réussi l’examen du grand cœur.'), h('div', { style: 'margin-top:8px;font-weight:800' }, '❤️ 🩺 🦴 👁️ 🫁 🔬'));
  }
  function finale() {
    const c = shell('p0', '🎓 Bravo, docteure Soumaya !');
    S.c.diplome = 1; save(); yay(); setTimeout(yay, 500);
    c.append(h('div', { class: 'say' }, 'Le grand cœur s’illumine : tu as réussi l’examen !'), diplome(), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: carnet }, '📔 Ouvrir le carnet')));
    dire('Félicitations ! Tu reçois le diplôme de petite médecin du Palais du corps humain !');
  }
  function listeLieux() { return h('div', { class: 'chips' }, Object.entries(LIEUX).map(([k, [ic, n]]) => h('span', { class: 'chip' + (S.p[k] ? ' sel' : '') }, (S.p[k] ? '✅ ' : ic + ' ') + n))); }

  function fiche(id) {
    const F = FICHES[id]; const c = shell(F[5], '📖 Le sais-tu ?');
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    c.append(h('h3', null, F[0]), h('div', { class: 'txt' }, F[1]), h('div', { class: 'q' }, '❓ ' + F[2]),
      h('div', { class: 'chips' }, F[3].map((x) => h('button', { class: 'chip', type: 'button', onclick: (e) => { if (x === F[4]) { e.target.classList.add('sel'); fb.className = 'fb ok'; fb.textContent = '✅ Fiche ajoutée à ton atlas du corps !'; if (!S.f[id]) { S.f[id] = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); } yay(); } else { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Relis le texte.'; } } }, x))), fb,
      h('button', { class: 'btn sec', type: 'button', onclick: () => dire(F[1] + ' ' + F[2] + ' ' + F[3].join(', ') + '.') }, '🔊 Écouter'));
    dire(F[0] + '. ' + F[1]);
  }
  function objet(id) {
    const O = OBJETS[id]; const nouveau = !S.o[id]; S.o[id] = 1; save();
    const N = Object.keys(OBJETS).length, n = Object.keys(OBJETS).filter((k) => S.o[k]).length;
    const c = shell(O[3], '🔍 Objet trouvé !');
    c.append(h('div', { style: 'font-size:64px;text-align:center' }, O[0]), h('h3', null, O[1]), h('div', { class: 'txt' }, '📖 ' + O[2]), h('div', { class: 'say' }, `Objets trouvés : ${n} / ${N}` + (n === N ? ' 🎉 Tu as tout trouvé !' : ' · Il y en a dans toutes les salles.')), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: fermer }, 'Continuer'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(O[1] + '. ' + O[2]) }, '🔊 Écouter')));
    if (nouveau) yay(); dire(O[1] + '. ' + O[2]);
  }

  // ---------- explorer : placer les organes ([nom, phrase, centre x, haut, largeur, plan, hauteur/largeur] sur un corps de 300 × 672) ----------
  const ORG = { brain: ['le cerveau', 'Il commande tout le corps.', 150, 30, 74, 1, .9], lungs: ['les poumons', 'Ils font entrer l’air.', 150, 170, 118, 1, 1.1], heart: ['le cœur', 'Il pompe le sang.', 158, 200, 46, 3, 1.37], liver: ['le foie', 'Il nettoie le sang et aide à digérer.', 136, 262, 84, 2, .71], stomach: ['l’estomac', 'Il transforme les aliments en bouillie.', 170, 262, 56, 3, 1.01], intestines: ['les intestins', 'Les nutriments y passent dans le sang.', 150, 322, 96, 2, 1.03] };
  function organes() {
    const c = shell('p0', '🧍 Placer les organes');
    const K = Object.keys(ORG); let pris = null; const poses = new Set();
    const PT = { brain: [150, 62], lungs: [104, 232], heart: [160, 222], liver: [118, 288], stomach: [184, 292], intestines: [150, 372] };
    const corps = h('div', { class: 'corps', style: `background-image:url(${L}body.webp)` });
    const fb = h('div', { class: 'fb hint', 'aria-live': 'polite' }, 'Touche un organe, puis le rond où il se place.');
    const chips = h('div', { class: 'chips' }, K.slice().sort(() => Math.random() - 0.5).map((k) => { const b = h('button', { class: 'chip', type: 'button', style: 'display:flex;align-items:center;gap:6px;border-radius:16px' }, h('img', { src: `${L}o_${k}.webp`, alt: '', style: 'height:34px' }), ORG[k][0]); b.onclick = () => { pris = k; chips.querySelectorAll('.chip').forEach((x) => x.classList.toggle('sel', x === b)); dire(ORG[k][0]); }; b.dataset.k = k; return b; }));
    K.forEach((k) => {
      const [x, y] = PT[k]; const b = h('button', { type: 'button', 'aria-label': 'Emplacement', style: `left:${x / 3}%;top:${y / 6.72}%` }, '?');
      b.onclick = () => {
        if (!pris) { fb.className = 'fb hint'; fb.textContent = 'Choisis d’abord un organe.'; return; }
        const [nom, info, cx, top, w, z, ra] = ORG[k];
        if (pris !== k) { tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = '💡 Ce n’est pas la place de cet organe. ' + ORG[pris][1]; return; }
        corps.append(h('img', { src: `${L}o_${k}.webp`, alt: nom, style: `left:${(cx - w / 2) / 3}%;top:${top / 6.72}%;width:${w / 3}%;height:${w * ra / 6.72}%;z-index:${z}` }));
        b.remove(); chips.querySelector(`[data-k=${k}]`).remove(); pris = null; poses.add(k); tone(784);
        fb.className = 'fb ok'; fb.textContent = `✅ ${nom[0].toUpperCase() + nom.slice(1)} : ${info}`; dire(info);
        if (poses.size === K.length) { yay(); fb.textContent = '🎉 Bravo ! Tous les organes sont à leur place.'; S.c.organes = 1; S.comp.ev = (S.comp.ev || 0) + 1; save(); }
      };
      corps.append(b);
    });
    c.append(h('h3', null, 'Remets chaque organe à sa place'), h('div', { class: 'duo' }, h('div', null, corps), h('div', null, chips, fb, h('div', { class: 'row' }, h('button', { class: 'btn sec', type: 'button', onclick: organes }, '↺ Recommencer')))));
    dire('Remets chaque organe à sa place.');
  }

  // ---------- créer ----------
  function recit() {
    const c = shell('p0', '✍️ Le voyage d’un globule rouge');
    const ta = h('textarea', { 'aria-label': 'Ton récit' }); ta.value = S.c.recit || '';
    const cnt = h('span', { class: 'hint', 'aria-live': 'polite' }); const mots = () => (ta.value.match(/[\p{L}\d]+/gu) || []).length;
    const maj = () => { const n = mots(); cnt.textContent = n + ' mots' + (n >= 40 ? ' ✅' : ' (vise au moins 40 mots)'); }; ta.oninput = maj; maj();
    const aides = ['Je m’appelle … et je suis un globule rouge.', 'D’abord, le cœur me pousse vers …', 'Dans les poumons, je prends …', 'Ensuite, je traverse … pour arriver dans …', 'Enfin, je reviens au cœur et …'];
    const consigne = 'Imagine que tu es un minuscule globule rouge. Raconte ton voyage dans le corps, étape par étape : le cœur, les poumons, un muscle ou le cerveau, puis le retour.';
    c.append(h('h3', null, 'Tu es un globule rouge !'), h('div', { class: 'say' }, consigne),
      h('div', { class: 'chips' }, aides.map((d) => h('button', { class: 'chip', type: 'button', onclick: () => { ta.value += (ta.value && !/\s$/.test(ta.value) ? '\n' : '') + d; ta.focus(); maj(); } }, d))),
      h('div', { class: 'q' }, 'Mots à utiliser : cœur · poumons · dioxygène · vaisseaux · muscle · cerveau'), ta, cnt,
      h('div', { class: 'corr' }, '🔎 Relis-toi : ☐ au moins 3 étapes ☐ d’abord, ensuite, enfin ☐ au moins 3 mots de la liste ☐ des majuscules et des points'),
      h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { const deja = (S.c.recit || '').length > 0; S.c.recit = ta.value; if (!deja && mots() >= 40) S.comp.ec = (S.comp.ec || 0) + 1; save(); yay(); cnt.textContent = '💾 Récit rangé dans ton carnet !'; } }, '💾 Enregistrer'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(consigne) }, '🔊 Écouter'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(ta.value || 'Ton récit est vide.') }, '🔊 Relire')));
  }
  // familles : f = fruits et légumes, c = céréales et féculents, l = produits laitiers, p = protéines, e = eau, s = sucreries
  const REPAS = {
    '🌅 Petit déjeuner': [['🍞 Pain complet', 'c'], ['🥣 Flocons d’avoine', 'c'], ['🥛 Lait', 'l'], ['🍓 Fraises', 'f'], ['🍌 Banane', 'f'], ['🍫 Barre chocolatée', 's'], ['💧 Eau', 'e']],
    '☀️ Dîner (midi)': [['🍗 Poulet', 'p'], ['🐟 Poisson', 'p'], ['🍚 Riz', 'c'], ['🥔 Pommes de terre', 'c'], ['🥕 Carottes', 'f'], ['🥦 Brocoli', 'f'], ['💧 Eau', 'e'], ['🥤 Limonade', 's']],
    '🧺 Goûter': [['🍎 Pomme', 'f'], ['🍊 Clémentine', 'f'], ['🥜 Noix', 'p'], ['🧀 Fromage', 'l'], ['🧇 Gaufre', 's'], ['💧 Eau', 'e']],
    '🌙 Souper': [['🍲 Soupe de légumes', 'f'], ['🥚 Œuf', 'p'], ['🫘 Lentilles', 'p'], ['🍞 Pain complet', 'c'], ['🥗 Salade', 'f'], ['🥛 Yaourt', 'l'], ['💧 Eau', 'e']],
  };
  function menu() {
    const c = shell('p5', '🍽️ Mon menu équilibré');
    const choix = new Set((S.c.menu || []).filter((x) => { const [r, n] = x.split('|'); return (REPAS[r] || []).some((y) => y[0] === n); }));
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
    const blocs = Object.entries(REPAS).map(([r, L2]) => h('div', null, h('h3', null, r), h('div', { class: 'chips' }, L2.map(([n]) => { const k = r + '|' + n; const b = h('button', { class: 'chip' + (choix.has(k) ? ' sel' : ''), type: 'button' }, n); b.onclick = () => { if (choix.has(k)) choix.delete(k); else choix.add(k); b.classList.toggle('sel', choix.has(k)); }; return b; }))));
    const verifier = () => {
      const N = { f: 0, c: 0, l: 0, p: 0, e: 0, s: 0 }; const conseils = [];
      Object.entries(REPAS).forEach(([r, L2]) => { const pris = L2.filter(([n]) => choix.has(r + '|' + n)); if (!pris.length) conseils.push(`Le repas « ${r.replace(/^\S+ /, '')} » est encore vide.`); pris.forEach(([, f]) => { N[f]++; }); });
      if (N.f < 5) conseils.push(`Il y a ${N.f} fruit${N.f > 1 ? 's' : ''} ou légume${N.f > 1 ? 's' : ''} : vise 5 dans la journée.`);
      if (N.c < 2) conseils.push('Ajoute des céréales ou des féculents : ils donnent de l’énergie.');
      if (N.l < 1) conseils.push('Ajoute un produit laitier pour des os solides.');
      if (N.p < 1) conseils.push('Ajoute un aliment pour les muscles : poisson, œuf, lentilles…');
      if (N.e < 3) conseils.push('Pense à boire de l’eau à chaque repas.');
      if (N.s > 1) conseils.push('Garde un seul plaisir sucré pour la journée.');
      if (conseils.length) { tone(330, 0.2); fb.className = 'fb hint'; fb.textContent = '💡 ' + conseils.slice(0, 2).join(' '); dire(conseils.slice(0, 2).join(' ')); return; }
      const deja = S.c.menu; S.c.menu = [...choix]; if (!deja) S.comp.ev = (S.comp.ev || 0) + 1; save(); yay(); fb.className = 'fb ok'; fb.textContent = '✅ Bravo ! Ton menu est varié et équilibré. Il est rangé dans ton carnet.'; dire('Bravo ! Ton menu est varié et équilibré.');
    };
    const consigne = 'Choisis des aliments pour chaque repas de la journée. Il faut de tout : des fruits et des légumes, des céréales, un produit laitier, un aliment pour les muscles, et de l’eau.';
    c.append(h('h3', null, 'Compose le menu d’une journée'), h('div', { class: 'say' }, consigne), ...blocs, fb, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: verifier }, 'Vérifier et enregistrer ✔'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(consigne) }, '🔊 Écouter')));
  }
  function barres(P) {
    const M = Math.max(160, P.repos, P.effort);
    return h('div', { class: 'barres', role: 'img', 'aria-label': `Graphique : ${P.repos} battements par minute au repos, ${P.effort} après l’effort` }, [['Au repos', P.repos, '#7fd6ff'], ['Après l’effort', P.effort, '#ff9db5']].map(([n, v, col]) => h('div', { style: `height:${Math.round(100 * v / M)}%;background:${col}` }, String(v), h('span', null, n))));
  }
  function pouls() {
    const P = { repos: 0, effort: 0 };
    let c, minuteur;
    const consigne = 'Pose deux doigts sur ton poignet ou sur ton cou. Appuie sur le bouton et compte les battements pendant 15 secondes. Ensuite, multiplie par 4 pour avoir une minute.';
    const etape = (k) => {
      clearInterval(minuteur);
      c = shell('p1', '💓 Mon carnet de santé');
      const fb = h('div', { class: 'fb', 'aria-live': 'polite' });
      const chrono = h('div', { class: 'boat', style: 'font-size:40px' }, '⏱️ 15');
      const go = h('button', { class: 'btn', type: 'button', onclick: () => { let t = 15; go.disabled = true; chrono.textContent = '⏱️ 15'; tone(880); clearInterval(minuteur); minuteur = setInterval(() => { t--; if (!chrono.isConnected) { clearInterval(minuteur); return; } chrono.textContent = t ? '⏱️ ' + t : '✋ Stop !'; if (!t) { clearInterval(minuteur); go.disabled = false; yay(); } }, 1000); } }, '▶ Démarrer 15 secondes');
      const b = h('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'Battements comptés', style: 'width:90px' }), m = h('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'Battements par minute', style: 'width:110px' });
      let essais = 0;
      const ok = () => {
        const x = num(b.value), y = num(m.value);
        if (x == null || y == null) { fb.className = 'fb hint'; fb.textContent = 'Remplis les deux cases.'; return; }
        if (x < 8 || x > 55 || x % 1) { fb.className = 'fb hint'; fb.textContent = '💡 Ce nombre est surprenant. Recommence la mesure pendant 15 secondes.'; return; }
        if (y !== x * 4) { essais++; tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = essais === 1 ? '💡 Multiplie par 2, puis encore par 2.' : `✏️ Correction : ${x} × 4 = ${x * 4}. Écris ${x * 4}.`; return; }
        P[k] = y; yay(); if (k === 'repos') etape('effort'); else bilan();
      };
      c.append(h('h3', null, k === 'repos' ? '1. Mon pouls au repos' : '2. Mon pouls après l’effort'), h('div', { class: 'say' }, k === 'repos' ? 'Assieds-toi calmement pendant une minute. ' + consigne : 'Saute 20 fois sur place, puis mesure tout de suite ton pouls, de la même façon.'), chrono, h('div', { style: 'text-align:center' }, go),
        h('div', { class: 'row q' }, 'J’ai compté ', b, ' battements. × 4 = ', m, ' par minute.'), fb,
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: ok }, 'Valider ✔'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(k === 'repos' ? consigne : 'Saute vingt fois sur place, puis mesure tout de suite ton pouls.') }, '🔊 Écouter')));
      dire(k === 'repos' ? 'Mesure ton pouls au repos.' : 'Saute vingt fois, puis mesure ton pouls.');
    };
    const bilan = () => {
      c = shell('p1', '💓 Mon carnet de santé');
      const dif = Math.abs(P.effort - P.repos); let essais = 0; const inp = h('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'Différence' }), fb = h('div', { class: 'fb', 'aria-live': 'polite' });
      const deja = S.c.pouls; S.c.pouls = { ...P }; save();
      const q = 'Regarde ton graphique : quelle est la différence entre les deux mesures ?';
      const ok = () => { if (num(inp.value) === dif) { yay(); if (!deja) S.comp.do = (S.comp.do || 0) + 1; save(); fb.className = 'fb ok'; fb.textContent = P.effort > P.repos ? `✅ Bravo ! ${dif} battements de plus : tes muscles ont besoin de plus de dioxygène, alors le cœur accélère.` : '✅ Bravo ! D’habitude, le cœur bat plus vite après un effort. Tu peux refaire la mesure en sautant plus longtemps.'; } else { essais++; tone(220, 0.25); fb.className = 'fb hint'; fb.textContent = essais === 1 ? '💡 Fais une soustraction : le plus grand moins le plus petit.' : `✏️ Correction : ${Math.max(P.effort, P.repos)} − ${Math.min(P.effort, P.repos)} = ${dif}.`; } };
      c.append(h('h3', null, '3. Mon graphique (battements par minute)'), barres(P), h('div', { class: 'q' }, q), inp, fb, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: ok }, 'Valider ✔'), h('button', { class: 'btn sec', type: 'button', onclick: () => dire(q) }, '🔊 Écouter'), h('button', { class: 'btn sec', type: 'button', onclick: pouls }, '↺ Refaire les mesures')));
      dire(q);
    };
    etape('repos');
  }
  function carnet() {
    const c = shell('p0', '📔 Mon carnet de petite médecin');
    const nO = Object.keys(OBJETS).filter((x) => S.o[x]).length, nF = Object.keys(FICHES).filter((x) => S.f[x]).length;
    const crea = [S.c.organes && '🧍 Organes placés', S.c.recit && '✍️ Voyage d’un globule rouge', S.c.menu && '🍽️ Menu équilibré', S.c.pouls && '💓 Carnet de santé'].filter(Boolean);
    if (S.c.diplome) c.append(diplome());
    c.append(h('h3', null, 'Badges du Palais : ' + pieces() + ' / ' + Object.keys(LIEUX).length), listeLieux(),
      h('div', { class: 'q' }, `🔍 Objets trouvés : ${nO} / ${Object.keys(OBJETS).length} · 📖 Fiches de l’atlas du corps : ${nF} / ${Object.keys(FICHES).length}`),
      h('h3', null, 'Tableau des compétences'), h('table', null, h('tr', null, h('th', null, 'Compétence'), h('th', null, 'Réussites')), Object.entries(COMP).map(([k, t]) => h('tr', null, h('td', null, t), h('td', null, '⭐'.repeat(Math.min(5, S.comp[k] || 0)) || '—')))),
      h('h3', null, 'Mes créations'), h('div', { class: 'q' }, crea.join(' · ') || 'Pas encore de création !'));
    if (S.c.pouls) c.append(barres(S.c.pouls));
    if (S.c.recit) c.append(h('div', { class: 'txt', style: 'white-space:pre-wrap' }, S.c.recit));
  }

  window.__pa = (p) => {
    const id = String(p || '').replace(/^pa-/, '');
    if (DEFIS[id]) return defi(id);
    if (id.startsWith('fiche-')) return fiche(id.slice(6));
    if (id.startsWith('obj-')) return objet(id.slice(4));
    const f = { organes, recit, menu, pouls, carnet }[id]; if (f) f();
  };
})();

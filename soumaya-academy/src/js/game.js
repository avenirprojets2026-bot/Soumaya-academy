// Flux du jeu : navigation entre salles, missions, examens, récompenses.
import * as RB from './rabat.js';
import * as PP from './papeterie.js';
import { asset } from './asset.js';
import * as OC from './ocean.js';
import * as CLIMAT from './climat.js';
import * as Sfx from './sfx.js';
import * as S from './save.js';
import * as C from './content.js';
import * as UI from './ui.js';
import { h } from './ui.js';
import { Room } from './world.js';
import { SCENES, ROOM_SUBJECT } from './scenes.js';
import { checkBadges, pagesRestored } from './rewards.js';
import * as Mimi from './mimi.js';
import * as Voice from './voice.js';
import * as BE from './belgium.js';
import * as SOL from './solar.js';
import * as ABQ from './abacus.js';
import * as CC from './circle.js';
import * as SKY from './sky.js';
import * as TL from './timeline.js';
import * as LIB from './library.js';
import * as WS from './workshop.js';
import * as QS from './quest.js';
import * as MI from './micro.js';
import * as DR from './drawing.js';
import * as DC from './decimals.js';
import * as AB from './abaque.js';
import * as BDS from './bd.js';
import * as AG from './grandeurs.js';
import * as OM from './omtrek.js';
import * as FL from './fluence.js';
import * as INF from './infinitif.js';
import * as CAH from './cahier.js';
import * as EXA from './examens.js';
import * as IDIO from './interdio.js';
import * as XB from './examblanc.js';
import * as SR from './search.js';
import * as LDN from './londres.js';
import * as LBOS from './leesbos.js';
import * as TH from './theatre.js';
import * as NU from './numerique.js';
import * as VI from './vivant.js'
import * as LV from './livre.js';
import * as DA from './donnees.js';
import * as Papa from './papa.js';
import * as CO from './corps.js';
import * as VG from './village.js';
import * as PA from './paysages.js';
import * as AT from './atlas.js';
import * as EC from './echelles.js';
import * as JB from './jardin.js';
import * as IA from './ia.js';
import * as AC from './actus.js';
import * as HO from './horloge.js';
import * as AR from './armoire.js';
import * as LB from './labo.js';
import * as CONC from './concert.js';
import * as TBL from './tables.js';
import * as EAU from './eau.js';
import * as SOLEIL from './soleil.js';
import * as PLUR from './pluriels.js';
import * as ETATS from './etats.js';
import * as EUR from './europe.js';
import * as NL from './neerlandais.js';
import * as EN from './anglais.js';
import * as PHILO from './philo.js';
import * as BOUC from './bouclier.js';
import * as POEM from './poemes.js';
import * as MANDRIN from './mandrin.js';
import * as ESC from './escales.js';
import * as ESC2 from './escales2.js';
import * as ESC3 from './escales3.js';
import * as JT from './jt.js';
import * as CHANT from './chant.js';
import * as URGP from './urgences.js';
import * as PALAIS from './palais.js';
import * as GH from './grandhall.js';
import * as FM from './foretmots.js';
import * as MD from './mdonnees.js';
import * as BB from './bibenchant.js';
import * as GR from './galroyale.js';
import * as PP2 from './papeterie2.js';
import * as MR from './miroirs2.js';
import * as COEUR from './coeur.js';
import * as JUKE from './juke.js';
import * as NEIGE from './neige.js';
import * as INV from './inventrice.js';
import * as PASSAGES from './passages.js';
import * as BN2 from './bouclier2.js';
import * as VB2 from './vallee2.js';
import { SANS_VOIX } from './escales_scenes3.js';
import { ES as ESC_ST } from './escales_kit.js';
import * as ORDI from './ordi.js';
import * as CH from './chemin.js';
AC.injectSpots(SCENES); // actualités : points de découverte discrets dans les décors

let room = null;
let sceneId = null;
let hintTimer = null;
const stage = () => document.getElementById('stage');

function gl3d() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
export function boot() {
  S.load();
  Sfx.arm(() => SHIFT[sceneId] || 0);
  document.addEventListener('settings:changed', () => { Sfx.ambient(SHIFT[sceneId] || 0); Sfx.oceanFx(sceneId === 'ocean'); });
  S.onChange(updateHud);
  updateHud();
  try { if (!sessionStorage.getItem('sa-welcome')) document.addEventListener('pointerdown', () => { try { sessionStorage.setItem('sa-welcome', '1'); } catch (e) {} setTimeout(() => Voice.say('bienvenue'), 400); }, { once: true }); } catch (e) { /* ignoré */ }
  document.getElementById('btn-home').addEventListener('click', () => { UI.closeDialog(); goScene(sceneId === 'carnet' ? 'map' : 'carnet'); });
  document.getElementById('btn-menu').addEventListener('click', () => UI.passport());
  // Muezza réagit aux réponses et au lien d'amitié
  document.addEventListener('quiz:answered', (e) => { e.detail.ok ? Sfx.ok() : Sfx.ko(); if (!e.detail.exam) { streak = e.detail.ok ? streak + 1 : 0; if (e.detail.ok && [3, 5, 8, 12].includes(streak)) Voice.say('streak', { delay: 300 }); else Voice.say(e.detail.ok ? 'ok' : 'ko', { chance: e.detail.ok ? 0.45 : 0.65, delay: 300 }); } if (!e.detail.exam) room && room.mimiReact(e.detail.ok ? 'ok' : 'ko'); });
  document.addEventListener('menu:open', (e) => { if (e.detail === 'interdio') IDIO.open(); else if (e.detail === 'examblanc') XB.open(); else if (e.detail === 'search') SR.open(); });
  { const bs = document.getElementById('btn-search'); if (bs) bs.addEventListener('click', () => SR.open()); }
  document.addEventListener('mimi:petted', () => Voice.say('calin', { chance: 0.4, delay: 500 }));
  armIdle(); document.addEventListener('pointerdown', () => armIdle(), true);
  document.addEventListener('mimi:levelup', (e) => { Sfx.levelup(); Voice.say('mimi_up', { delay: 900 });
    const b = e.detail.bow;
    UI.toast(`💗 Amitié avec Muezza : ${e.detail.name} !${b ? ' Nouveau nœud : ' + b.name + ' 🎀' : ''}`);
    room && room.hearts(6); checkBadges();
  });
  // scène de fond pour l'écran-titre
  enterScene('hall', { quiet: true });
  titleScreen();
  window.__game = { openPanel: (p) => handleAct({ type: 'panel', panel: p }),  goScene, get scene() { return sceneId; }, get room() { return room; }, S, C, OM };
}

function updateHud() {
  const s = S.get();
  document.getElementById('hud-stars').textContent = `⭐ ${S.totalStars() + (s.bonusStars || 0)}`;
  document.getElementById('hud-coins').textContent = `🪙 ${s.coins}`;
}

// ---------- écran-titre et histoire ----------
function titleScreen() {
  document.getElementById('app').dataset.screen = 'title';
  document.getElementById('hud').hidden = true;
  const has = S.get().stats.missions > 0 || S.get().introSeen;
  UI.openDialog(h('div', { class: 'title-card' },
    h('div', { class: 'logo' }, h('span', { class: 'logo-a' }, 'Soumaya'), h('span', { class: 'logo-b' }, 'Academy')),
    h('p', { class: 'tagline' }, 'Le château des savoirs · P4'),
    h('img', { class: 'title-avatar', src: 'assets/portraits/soumaya.webp', alt: 'Soumaya, l’héroïne' }),
    h('div', { class: 'actions col' },
      h('button', { class: 'btn primary big', type: 'button', 'data-testid': 'play', 'data-autofocus': true, onclick: () => { UI.closeDialog(); has ? begin() : story(0); } }, has ? '▶ Continuer l’aventure' : '▶ Jouer'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => UI.settings() }, '⚙️ Réglages et sauvegarde')),
    h('p', { class: 'build-tag' }, 'Version du ' + (typeof __BUILD__ !== 'undefined' ? __BUILD__ : '?') + ' · 3D : ' + (gl3d() ? 'active' : 'non disponible'))),
  { kind: 'title', closable: false, label: 'Soumaya Academy' });
}

const STORY = [
  ['Un matin, le Grimoire des Savoirs s’est éteint. Ses dix pages se sont envolées dans le château !', 'soumaya'],
  ['Je m’appelle Soumaya, et voici Muezza, mon petit chat tigré. Avec toi, je vais retrouver chaque page.', 'soumaya'],
  ['Explore les salles, touche les objets qui brillent et relève les défis. Chaque réussite rallume une page !', 'soumaya'],
];
function story(k) {
  const last = k >= STORY.length - 1;
  UI.openDialog(h('div', { class: 'panel story' },
    h('img', { class: 'story-portrait', src: 'assets/portraits/soumaya.webp', alt: '' }),
    UI.bubble(STORY[k][0]),
    h('div', { class: 'actions' },
      h('button', { class: 'btn primary', type: 'button', 'data-testid': 'story-next', 'data-autofocus': true, onclick: () => { UI.closeDialog(); last ? begin() : story(k + 1); } }, last ? 'C’est parti !' : 'Suivant →'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { UI.closeDialog(); begin(); } }, 'Passer'))),
  { kind: 'story', closable: false, label: 'Histoire' });
}

function begin() {
  S.get().introSeen = true; S.save();
  document.getElementById('app').dataset.screen = 'game';
  document.getElementById('hud').hidden = false;
  Papa.init(() => room);
  document.addEventListener('muezza:jump', () => { if (room && room.mimiReact) room.mimiReact('win'); });
  goScene('carnet');
  if (!ESC_ST().introVu) setTimeout(() => ESC.intro(), 900);
}

// ---------- scènes ----------
let backStack = [], arriveVia = null, actPending = false;
export function goScene(id, { via = null, back = false } = {}) {
  // « Salle surprise » : une salle du château tirée au hasard (jamais la carte ni la salle actuelle)
  if (id === 'random') { const cur = window.__game && window.__game.room && window.__game.room.def && window.__game.room.def.id; const L = Object.keys(SCENES).filter((k) => k !== 'map' && k !== cur && SCENES[k].hotspots && SCENES[k].img); id = L[Math.floor(Math.random() * L.length)] || 'hall'; }
  const fade = document.getElementById('app');
  fade.classList.add('fading');
  // pile des salles visitées pour le bouton ↩ Retour (sans la carte ni le hasard)
  if (back) backStack.pop(); else if (sceneId && sceneId !== 'map' && sceneId !== id) { backStack.push(sceneId); if (backStack.length > 30) backStack.shift(); }
  arriveVia = via;
  fade.classList.toggle('pass-fade', !!via);
  setTimeout(() => { enterScene(id); setTimeout(() => fade.classList.remove('fading', 'pass-fade'), via ? 200 : 60); }, via ? 420 : 280);
}

const SHIFT = { ocean: -3, hall: 0, galerie: 2, map: 0, biblio: -2, foret: 4, atelier: 5, nombres: 7, archives: -5, observatoire: 9 }; // tonalité légère par salle
function enterScene(id, { quiet = false } = {}) {
  clearTimeout(hintTimer);
  window.__sceneAt = Date.now();
  Voice.hush(); // la voix du monde précédent s'éteint en fondu (plus de coupure sèche ni de chevauchement)
  if (room) room.destroy();
  Sfx.ambient(SHIFT[id] || 0);
  Sfx.oceanFx(id === 'ocean');
  if (!quiet && SCENES[id] && id !== 'ocean' && !SANS_VOIX.has(id) && !String(id).startsWith('ldn-')) Voice.say('room_' + id, { once: true, delay: arriveVia ? 2200 : 1800 });
  if (id === 'ocean') oceanWonder();
  const def = SCENES[id];
  const prevScene = sceneId;
  sceneId = id;
  const ch = S.get().chemin || {};
  const prevId = backStack[backStack.length - 1];
  const back = prevId && SCENES[prevId] && id !== 'map' ? { scene: prevId, icon: '↩️' } : null;
  actPending = false;
  room = new Room(stage(), CH.withChain(def), { motion: S.get().settings.motion, onAct: handleAct, onSpot: (h) => Papa.spot(h.id), back, arrive: arriveVia, passOpen: id === 'hall' || !!ch[id], onActivity: () => activityDone() });
  arriveVia = null;
  if (id === 'hall' && prevScene && prevScene !== 'hall' && !quiet) Papa.event('retour');
  document.getElementById('hud-title').textContent = def.title;
  document.getElementById('btn-home').textContent = id === 'carnet' ? '🏰' : '📖';
  document.getElementById('btn-home').setAttribute('aria-label', id === 'carnet' ? 'Aller aux mondes du château' : 'Ouvrir le carnet de voyage');
  if (!quiet) S.visitRoom(id);
  decorate();
  if (!quiet) scheduleHint();
  if (!quiet) { const w = checkBadges(); if (w.length) UI.toast(`🎖️ Nouveau badge : ${w[0].name}`); }
}

function decorate() {
  if (!room) return;
  const st = S.get();
  room.decorate((hs) => {
    const a = hs.act;
    if (sceneId === 'map' && hs.subject) {
      const subj = hs.subject;
      return { text: `Niv. ${S.currentLevel(subj)}`, done: false };
    }
    if (a.type === 'mission') return { text: `Niv. ${S.currentLevel(a.subject)}` };
    return null;
  });
  if (sceneId === 'map') {
    // suggestion : la matière la moins avancée
    const low = S.SUBJECTS.slice().sort((a, b) => S.currentLevel(a) - S.currentLevel(b))[0];
    const node = SCENES.map.hotspots.find((x) => x.subject === low);
    room.suggest(node && node.id);
  }
}

function scheduleHint() {
  hintTimer = setTimeout(() => {
    if (!room || UI.isOpen() || sceneId === 'map') return;
    const cand = SCENES[sceneId].hotspots.find((x) => x.act.type === 'mission');
    cand && room.suggest(cand.id);
  }, 9000);
}

// ---------- actions ----------
// une activité terminée dans la salle ouvre le passage vers la salle suivante (une fois pour toutes)
function activityDone() {
  if (!room || !sceneId || sceneId === 'map') return;
  const b = S.get(); b.chemin = b.chemin || {}; const first = !b.chemin[sceneId]; b.chemin[sceneId] = true; S.save();
  if (first || (room.passEl && room.passEl.classList.contains('locked'))) setTimeout(() => room && room.unlockPassage(true), 700);
}
document.addEventListener('dlg:closed', () => { if (actPending) { actPending = false; activityDone(); } });
function handleAct(act) {
  switch (act.type) {
    case 'go': goScene(act.scene, { via: act.via || null, back: !!act.back }); break;
    case 'panel': actPending = true; openPanel(act.panel); break;
    case 'mission': actPending = true; startMission(act); break;
    case 'open': openTask(act); break;
    default: break;
  }
}

function openPanel(p) {
  if (p === 'passport') UI.passport();
  else if (p === 'gallery') UI.gallery();
  else if (p === 'mimi') UI.mimiPanel();
  else if (p === 'exams') examHub();
  else if (p === 'explorations') explorations();
  else if (p === 'doc2025') doc2025();
  else if (p === 'doc2026') doc2026();
  else if (p === 'belgique') BE.open();
  else if (p === 'solaire') SOL.open();
  else if (p === 'boulier') ABQ.open();
  else if (p === 'cercle') CC.open();
  else if (p === 'ciel') SKY.open();
  else if (p === 'frise') TL.open();
  else if (p === 'plume') LIB.plume();
  else if (p === 'verbes') LIB.escalier();
  else if (p === 'lecture') LIB.lecture();
  else if (p === 'alchimiste') WS.alchimiste();
  else if (p === 'balance') WS.balance();
  else if (p === 'solides') WS.solides();
  else if (p === 'fractions') WS.chaudron();
  else if (p === 'porte') QS.porte();
  else if (p === 'contour-deplie') QS.porte({ contour: true });
  else if (p === 'potion') QS.mission();
  else if (p === 'micro') MI.open();
  else if (p === 'dessin') DR.open();
  else if (p.startsWith('dessin-')) DR.open(p.slice(7));
  else if (p === 'decimaux') DC.open();
  else if (p === 'bd-francais') BDS.openSet('📖 Les BD de français', BD_FR);
  else if (p === 'bd-operations') BDS.openSet('➕ Les BD des opérations', BD_OPS);
  else if (p === 'abaque-nombres') AB.open();
  else if (p === 'abaque-grandeurs') AG.open();
  else if (p === 'omtrek') OM.open();
  else if (p === 'vlot-lezen') FL.open();
  else if (p === 'nl-omtrek') OM.open(null, 'nl');
  else if (p === 'abaque-grandeurs-eval') AG.open('eval');
  else if (p === 'abaque-grandeurs-evall') AG.open('evall');
  else if (p === 'abaque-grandeurs-masses') AG.open('masses');
  else if (p === 'infinitif') INF.open();
  else if (p === 'cahier') CAH.open();
  else if (p === 'examens-amis') EXA.amis();
  else if (p === 'examens-surveillante') EXA.surveillante();
  else if (p === 'examens-tableau') EXA.tableau();
  else if (p === 'interdio') IDIO.open();
  else if (p === 'examblanc') XB.open();
  else if (p === 'fractions-simples') XB.open('fractions');
  else if (p === 'leesbos') LBOS.open();
  else if (p === 'probleme') DC.open('probleme');
  else if (p.startsWith('theatre-')) TH.open(p.slice(8));
  else if (p.startsWith('num-')) NU.open(p.slice(4));
  else if (p === 'livre') LV.open();
  else if (p.startsWith('vivant-')) VI.open(p.slice(7));
  else if (p.startsWith('donnees-')) DA.open(p.slice(8));
  else if (p.startsWith('corps-')) CO.open(p.slice(6));
  else if (p.startsWith('ocean-')) OC.open(p.slice(6));
  else if (p.startsWith('climat-')) CLIMAT.open(p.slice(7));
  else if (p.startsWith('rabat-')) RB.open(p.slice(6));
  else if (p.startsWith('papeterie-')) PP.open(p.slice(10));
  else if (p.startsWith('village-')) VG.open(p.slice(8));
  else if (p.startsWith('vallee-')) PA.open(p.slice(7));
  else if (p === 'atlas') AT.open();
  else if (p === 'echelles') EC.open();
  else if (p === 'jardin') JB.open();
  else if (p === 'ia') IA.open();
  else if (p === 'grande-horloge') HO.open();
  else if (p === 'armoire') AR.open();
  else if (p === 'enigme') HO.openEnigme();
  else if (p === 'labo') LB.open();
  else if (p === 'stetho') LB.stetho();
  else if (p === 'tables') TBL.open();
  else if (p === 'eau-riviere') EAU.open('riviere');
  else if (p === 'soleil') SOLEIL.open();
  else if (p.startsWith('pluriels-')) PLUR.open(p.slice(9));
  else if (p.startsWith('etats-')) ETATS.open(p.slice(6));
  else if (p.startsWith('europe-')) EUR.open(p.slice(7));
  else if (p === 'expose-fr') NL.openExpose('fr');
  else if (p === 'nl-molen') UI.openDialog(h('div', { class: 'panel be-panel ws-panel es-panel pg-panel' }, UI.closeButton(), h('h2', null, '🏡 Het geheim van de molen'), h('iframe', { class: 'pg-frame', src: 'assets/molen/index.html', title: 'Le secret du moulin', allow: 'microphone' })), { label: 'Le secret du moulin' });
  else if (p.startsWith('nl-')) NL.open(p.slice(3));
  else if (p.startsWith('en-')) EN.open(p.slice(3));
  else if (p.startsWith('philo-')) PHILO.open(p.slice(6));
  else if (p.startsWith('bouclier-')) BOUC.open(p.slice(9));
  else if (p.startsWith('poemes-')) POEM.open(p.slice(7));
  else if (p.startsWith('mandrin')) MANDRIN.open(p.slice(8) || 'film');
  else if (p === 'escales-intro') ESC.intro(() => goScene('carnet'));
  else if (p.startsWith('escales2-')) ESC2.open(p.slice(9));
  else if (p.startsWith('ldn-')) LDN.open(p.slice(4));
  else if (p.startsWith('escales3-')) ESC3.open(p.slice(9));
  else if (p.startsWith('escales-')) ESC.open(p.slice(8));
  else if (p === 'jt') JT.open();
  else if (p.startsWith('chant-')) CHANT.open(p.slice(6));
  else if (p.startsWith('urgences-papa')) URGP.open(p.slice(14) || 'film');
  else if (p === 'palais' || p.startsWith('palais-')) PALAIS.open(p.slice(7) || 'accueil');
  else if (p.startsWith('hall-')) GH.open(p.slice(5));
  else if (p.startsWith('salle-')) GH.open(p);
  else if (p.startsWith('foretm-')) FM.open(p.slice(7));
  else if (p.startsWith('mdon-')) MD.open(p.slice(5));
  else if (p.startsWith('bibe-')) BB.open(p.slice(5));
  else if (p.startsWith('gr-')) GR.open(p.slice(3));
  else if (p.startsWith('pp2-')) PP2.open(p.slice(4));
  else if (p.startsWith('mr-')) MR.open(p.slice(3));
  else if (p === 'coeur-cache') COEUR.open();
  else if (p === 'juke' || p.startsWith('juke-')) JUKE.open(p.slice(5));
  else if (p === 'cle-neiges') NEIGE.open();
  else if (p.startsWith('iv-')) INV.open(p.slice(3));
  else if (p === 'passages') PASSAGES.open();
  else if (p.startsWith('bn-')) BN2.open(p.slice(3));
  else if (p.startsWith('vb-')) VB2.open(p.slice(3));
  else if (p === 'ordi') ORDI.open();
  else if (p === 'eau-littoral') EAU.open('littoral');
  else if (p === 'concert') CONC.open(window.__game && window.__game.room);
  else if (p.startsWith('actu-')) AC.open(p.slice(5));
  else if (p === 'atlas-japon') AT.japon();
  else if (p === 'ciel-globe') SKY.open('globe');
}

function buildFor(act, level) {
  let m = null;
  if (act.mode === 'passage') m = C.buildPassageMission(level, { domain: act.domain, subject: act.subject });
  if (!m) m = C.buildMission(act.subject, level, { domains: act.domains || (act.domain ? [act.domain] : null) });
  if (m.questions.length < 3) m = C.buildMission(act.subject, level, {}); // repli : toute la matière
  return m;
}

function startMission(act) {
  UI.missionIntro({
    title: act.title, subject: act.subject, mode: act.mode, domains: act.domains,
    onStart: (level) => runMission(act, level),
  });
}

let streak = 0, idleN = 0, idleT = null;
function armIdle() {
  clearTimeout(idleT);
  idleT = setTimeout(() => { if (idleN < 2 && !document.hidden && !UI.isOpen()) { idleN++; Voice.say('idle'); } armIdle(); }, 90000);
}

function runMission(act, level) {
  streak = 0;
  const mission = buildFor(act, level);
  if (mission.questions.length < 1) { UI.toast('Les exercices de ce niveau arrivent bientôt !'); return; }
  Voice.say('mission_' + act.subject, { once: true, delay: 500 }) || Voice.say('debut', { chance: 0.7, delay: 500 });
  UI.runQuiz(mission, {
    title: `${UI.SUBJECT_ICON[act.subject]} ${act.title} · Niv. ${level}`,
    onQuit: () => { Voice.say('quit', { chance: 0.6 }); },
    onDone: ({ correct, total }) => {
      const pagesBefore = pagesRestored();
      const res = S.recordMission(act.subject, level, correct, total);
      const badges = checkBadges();
      const pageNow = pagesRestored() > pagesBefore ? pagesRestored() : 0;
      decorate();
      if (res.stars > 0) { Sfx.win(); room && room.mimiReact('win'); Mimi.addBond(3); if (badges && badges.length) Voice.say('badge', { delay: 900 }); else Voice.say('bravo', { delay: 900 }); if (res.stars === 3) Papa.event('reussi'); } else Voice.say('courage', { delay: 900 }); checkBadges();
      UI.resultView({
        subject: act.subject, level, correct, total, res, badges, pageNow,
        onReplay: () => runMission(act, level),
        onNext: () => runMission(act, Math.min(S.LEVELS, level + 1)),
        onBack: () => {},
      });
    },
  });
}

// ---------- productions libres ----------
const OPEN_DEFAULT = {
  expression: [
    { id: 'o-def-1', prompt: 'Imagine que tu découvres une clé magique dans le jardin. Écris entre 5 et 8 phrases : où es-tu, que découvres-tu, que fais-tu et comment finit ton histoire ?', rubric: ['Mon histoire a un début, un événement et une fin.', 'J’ai écrit entre 5 et 8 phrases.', 'Chaque phrase commence par une majuscule et finit par un point.', 'J’ai relu les accords des verbes et des noms.'] },
    { id: 'o-def-2', prompt: 'Décris ton animal préféré en 5 phrases : son aspect, ce qu’il mange, où il vit et pourquoi tu l’aimes.', rubric: ['J’ai utilisé au moins deux adjectifs.', 'J’ai écrit 5 phrases complètes.', 'J’ai relu ma ponctuation.'] },
  ],
  creatif: [
    { id: 'o-def-3', prompt: 'Invente un problème de mathématiques avec des prix (en euros) et donne sa solution. Un adulte pourra le vérifier avec toi.', rubric: ['Mon problème a une question claire.', 'Les nombres sont cohérents.', 'J’ai écrit le calcul et la réponse avec l’unité.'] },
    { id: 'o-def-4', prompt: 'Dessine sur une feuille un pont de 12 mètres divisé en 4 parties égales. Écris la longueur d’une partie.', rubric: ['J’ai fait le dessin.', 'J’ai écrit le calcul 12 ÷ 4.', 'Ma réponse est avec l’unité : mètres.'] },
  ],
};

function openTask(act) {
  const fromDb = C.db().openTasks.filter((t) => t.subject === act.subject && (!act.domain || t.domain === act.domain));
  const list = fromDb.length ? fromDb : OPEN_DEFAULT[act.domain] || OPEN_DEFAULT.expression;
  const done = S.get().openDone || (S.get().openDone = {});
  const t = list.find((x) => !done[x.id]) || list[Math.floor(Math.random() * list.length)];
  const ta = h('textarea', { class: 'field area', rows: 6, maxlength: 3000, placeholder: 'Écris ici…', 'aria-label': 'Ta production', 'data-autofocus': true, 'data-testid': 'open-text' });
  const checks = (t.rubric || []).map((r) => h('label', { class: 'check' }, h('input', { type: 'checkbox' }), r));
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(),
    h('h2', null, act.domain === 'creatif' ? '🎨 Atelier créatif' : '🪶 Atelier d’écriture'),
    h('p', { class: 'prompt' }, t.prompt), ta,
    h('h3', null, 'Ma grille de relecture'), ...checks,
    h('p', { class: 'muted' }, 'Ces productions ne sont pas corrigées par l’ordinateur : relis-les avec un adulte.'),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'open-done', onclick: () => {
      const first = !done[t.id]; done[t.id] = Date.now();
      if (first) { S.get().coins += 15; }
      S.save(); UI.closeDialog(); UI.toast(first ? 'Atelier terminé : +15 🪙' : 'Atelier terminé !'); room && room.celebrate();
    } }, 'J’ai terminé'))), { label: 'Atelier' });
}

// ---------- examens blancs ----------
const SESSIONS = [
  { id: 'nombres', icon: '🔢', title: 'La Tour des Nombres', desc: 'Opérations, fractions, numération, problèmes' },
  { id: 'grandeurs', icon: '📏', title: 'Le Laboratoire des Grandeurs', desc: 'Longueurs, masses, durées, périmètres' },
  { id: 'francais', icon: '📚', title: 'La Bibliothèque Enchantée', desc: 'Orthographe, grammaire, conjugaison, vocabulaire' },
  { id: 'mixte', icon: '🏰', title: 'Le Grand Défi', desc: 'Français, mathématiques et éveil' },
];
const BANDS = ['Explorateur', 'Aventurier', 'Expert'];

function examHub() {
  const hist = S.get().exams.slice(-4).reverse();
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(),
    h('h2', null, '🏰 Grand Défi P4 — examens blancs'),
    h('p', { class: 'muted' }, 'Dix questions, sans explications pendant l’épreuve : la correction détaillée arrive à la fin. Exercices originaux d’entraînement, inspirés des compétences de P4.'),
    h('div', { class: 'sessions' }, SESSIONS.map((s) => h('div', { class: 'session' },
      h('div', { class: 'sname' }, `${s.icon} ${s.title}`), h('small', null, s.desc),
      h('div', { class: 'actions wrap' }, BANDS.map((b, k) => h('button', { class: 'btn small', type: 'button', 'data-testid': `exam-${s.id}-${k}`, onclick: () => runExam(s, k) }, b)))))),
    hist.length ? h('div', null, h('h3', null, 'Derniers résultats'), ...hist.map((e) => h('p', { class: 'muted' }, `${e.title} · ${BANDS[e.band]} : ${e.score}/${e.total}`))) : null),
  { label: 'Examens blancs' });
}

function runExam(session, band) {
  const mission = C.buildExam(session.id, band);
  if (mission.questions.length < 5) { UI.toast('Cette épreuve sera bientôt disponible.'); return; }
  Voice.say('exam_start', { delay: 400 });
  UI.runQuiz(mission, {
    title: `${session.icon} ${session.title} · ${BANDS[band]}`, examMode: true,
    onQuit: () => {},
    onDone: ({ correct, total, answers }) => {
      S.get().exams.push({ title: session.title, band, score: correct, total, date: Date.now() });
      S.get().coins += correct * 3; S.save();
      const badges = checkBadges();
      Voice.say(correct / Math.max(1, total) >= 0.6 ? 'exam_fin_bon' : 'exam_fin_moyen', { delay: 700 });
      examReview(session, band, mission, answers, correct, total, badges);
    },
  });
}

function examReview(session, band, mission, answers, correct, total, badges) {
  const items = mission.questions.map((q, i) => {
    const a = answers[i]; const ok = a && a.ok;
    const given = q.type === 'saisie' ? a.given : q.choices[a.given];
    const right = q.type === 'saisie' ? q.accepted[0] : q.choices[q.answer];
    return h('div', { class: `rev ${ok ? 'ok' : 'ko'}` }, h('p', { class: 'prompt' }, `${i + 1}. ${q.prompt}`),
      h('p', null, ok ? `✓ ${given}` : `✗ Ta réponse : ${given} · Attendu : ${right}`), h('small', null, q.explanation));
  });
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(),
    h('h2', null, `🎓 ${correct} / ${total}`), h('p', { class: 'muted' }, `${session.title} · ${BANDS[band]}`),
    UI.bubble(correct >= 8 ? 'Quelle championne ! Continue comme ça.' : correct >= 5 ? 'Bon travail ! Relis les corrections pour progresser.' : 'Courage ! Chaque épreuve t’aide à progresser.'),
    ...badges.map((b) => h('div', { class: 'badge-win' }, h('span', { class: 'bi' }, b.icon), h('div', null, h('strong', null, 'Nouveau badge : ' + b.name)))),
    h('div', { class: 'review' }, items),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, 'data-testid': 'exam-end', onclick: UI.closeDialog }, 'Terminer'))), { label: 'Correction' });
}

// ---------- explorations ----------
const explo = () => S.get().explo || (S.get().explo = {});
function explorations() {
  const list = C.db().explorations || [];
  const done = explo();
  const body = list.map((e) => h('button', { class: `card-btn${done[e.id] ? ' done' : ''}`, type: 'button', 'data-testid': 'exploration', 'data-id': e.id, onclick: () => openExploration(e) },
    h('span', { class: 'ci' }, e.emoji || (e.stages ? '🌐' : '🌍')), h('strong', null, e.title), h('small', null, e.theme || ''),
    done[e.id] ? h('small', { class: 'ok' }, `✓ ${done[e.id].best}/${done[e.id].total}`) : null));
  const n = Object.keys(done).length;
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(), h('h2', null, '🌍 Explorations'),
    h('p', { class: 'muted' }, `Une histoire, des mots nouveaux, un défi : ${n} / ${list.length} terminées.`), h('div', { class: 'cards' }, body)), { label: 'Explorations' });
}

function openExploration(e) {
  if (e.stages) return openWorld(e);
  const pages = e.story && e.story.length ? e.story : [];
  const say = (t) => UI.speakText(t);
  let k = 0;
  const draw = () => {
    const lastPage = k >= pages.length - 1;
    UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(), h('h2', null, `${e.emoji || '🌍'} ${e.title}`),
      e.fact ? h('p', { class: 'muted' }, e.fact) : null,
      pages.length ? h('div', { class: 'story-page', 'data-testid': 'story-page' }, h('p', { class: 'passage-text' }, pages[k]),
        h('div', { class: 'row' }, Voice.available() ? h('button', { class: 'btn ghost small', type: 'button', onclick: () => say(pages[k]) }, '🔊 Écouter') : null, h('span', { class: 'muted' }, `${k + 1} / ${pages.length}`))) : null,
      h('div', { class: 'actions' },
        k > 0 ? h('button', { class: 'btn', type: 'button', onclick: () => { k--; draw(); } }, '← Avant') : null,
        !lastPage ? h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, 'data-testid': 'story-more', onclick: () => { k++; draw(); } }, 'Suite →')
          : h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, 'data-testid': 'to-lexicon', onclick: () => lexicon(e) }, 'Les mots de l’exploration →'))),
    { label: e.title });
  };
  pages.length ? draw() : lexicon(e);
}

function lexicon(e) {
  const lex = Object.entries(e.lexicon || {});
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(), h('h2', null, '📖 Les mots à retenir'),
    h('dl', { class: 'lex' }, lex.map(([w, d]) => [h('dt', null, w), h('dd', null, d)])),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, 'data-testid': 'to-challenge', onclick: () => exploChallenge(e) }, 'Relever le défi →'))), { label: 'Lexique' });
}

function exploChallenge(e, stage) {
  const qs = (stage ? stage.qs : e.qs).map((q) => C.prepare(q));
  UI.runQuiz({ kind: 'quiz', subject: 'eveil', level: 4, questions: qs, passage: e.passage ? null : null }, {
    title: stage ? stage.name : e.title, onQuit: () => {},
    onDone: ({ correct, total }) => {
      const rec = explo()[e.id] || { best: 0, total: 0 };
      if (!stage) { explo()[e.id] = { best: Math.max(rec.best, correct), total }; }
      else { const st = rec.stages || {}; st[stage.name] = Math.max(st[stage.name] || 0, correct); const sum = Object.values(st).reduce((a, b) => a + b, 0); explo()[e.id] = { best: sum, total: e.stages.reduce((a, x) => a + x.qs.length, 0), stages: st }; }
      S.get().coins += correct * 4; S.save();
      const ok = (e.activities && !stage) ? () => exploActivities(e, correct, total) : () => UI.toast(`${correct}/${total} — bien joué !`);
      ok(); room && room.celebrate();
    },
  });
}

function exploActivities(e, correct, total) {
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(), h('h2', null, `🌟 ${correct} / ${total}`),
    UI.bubble('Bravo, exploratrice ! Voici trois petits défis à faire à l’oral ou sur ton carnet.'),
    ...(e.activities || []).map((a, i) => h('details', { class: 'passage' }, h('summary', null, `${i + 1}. ${a.titre}`), h('p', null, a.consigne), h('details', null, h('summary', null, 'Voir la réponse'), h('p', null, a.corrige)))),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, onclick: () => { UI.closeDialog(); explorations(); } }, 'Autres explorations'))), { label: 'Défis' });
}

function openWorld(e) {
  const rec = explo()[e.id] || { stages: {} };
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(), h('h2', null, e.title), h('p', { class: 'muted' }, e.intro || ''),
    h('div', { class: 'sessions' }, e.stages.map((st) => h('div', { class: 'session' }, h('div', { class: 'sname' }, st.name),
      h('small', null, `${(rec.stages || {})[st.name] != null ? 'Meilleur : ' + rec.stages[st.name] + ' / ' + st.qs.length : st.qs.length + ' questions'}`),
      h('div', { class: 'actions wrap' }, h('button', { class: 'btn small', type: 'button', onclick: () => exploChallenge(e, st) }, 'Jouer')))))), { label: e.title });
}

function practice2025(key, title, ps, yr = '2025') {
  const F = 'exam' + yr, reopen = yr === '2026' ? doc2026 : doc2025;
  let mission;
  if (ps) {
    const seen = S.get().seen; const groups = ps.map((p) => ({ p, qs: C.db().questions.filter((q) => q.passage === p.id) })).filter((g) => g.qs.length);
    if (!groups.length) { UI.toast('Bientôt disponible.'); return; }
    const g = C.shuffle(groups).sort((a, b) => a.qs.filter((q) => seen[q.id]).length - b.qs.filter((q) => seen[q.id]).length)[0];
    mission = { kind: 'quiz', subject: g.p.subject, level: g.p.level, passage: g.p, questions: g.qs.map(C.prepare) };
  } else {
    const qs = C.shuffle(C.db().questions.filter((q) => q[F] === key && !q.passage)).slice(0, 10);
    mission = { kind: 'quiz', subject: qs[0].subject, level: qs[0].level, questions: qs.map(C.prepare) };
  }
  UI.closeDialog();
  UI.runQuiz(mission, {
    title: '📄 ' + title,
    onQuit: () => {},
    onDone: ({ correct, total }) => {
      const bk = yr === '2026' ? 'i26' : 'i25'; const b = S.get()[bk] || (S.get()[bk] = {}); const sc = `${correct}/${total}`;
      if (!b[key] || correct / total >= +b[key].split('/')[0] / +b[key].split('/')[1]) b[key] = sc;
      S.get().coins += correct * 2; S.save(); decorate();
      if (correct / Math.max(1, total) >= 0.6) { Sfx.win(); Voice.say('bravo', { delay: 500 }); } else Voice.say('courage', { delay: 500 });
      UI.toast(`${sc} · +${correct * 2} 🪙`); setTimeout(reopen, 400);
    },
  });
}
function openTask2025(tasks, yr = '2025') {
  const t = tasks[Math.floor(Math.random() * tasks.length)];
  const ta = h('textarea', { class: 'field area', rows: 6, maxlength: 3000, placeholder: 'Écris ici…', 'aria-label': 'Ta production', 'data-autofocus': true });
  UI.openDialog(h('div', { class: 'panel' }, UI.closeButton(), h('h2', null, '🪶 Atelier · examens ' + yr), h('p', { class: 'prompt' }, t.prompt), ta,
    h('h3', null, 'Ma grille de relecture'), ...(t.rubric || []).map((r) => h('label', { class: 'check' }, h('input', { type: 'checkbox' }), r)),
    h('p', { class: 'muted' }, 'Ces productions ne sont pas corrigées par l’ordinateur : relis-les avec un adulte.'),
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { UI.closeDialog(); UI.toast('Atelier terminé !'); setTimeout(yr === '2026' ? doc2026 : doc2025, 300); } }, 'J’ai terminé'))), { label: 'Atelier' });
}
const DOCS2025 = [
  ['doc01_formation_historique', 'Document 1 · Formation historique'],
  ['doc02_sciences', 'Document 2 · Sciences'],
  ['doc03_ecouter', 'Document 3 · Écouter'],
  ['doc04_epc', 'Document 4 · Éducation à la philosophie et à la citoyenneté'],
  ['doc05_statistique', 'Document 5 · De l’organisation des données à la statistique'],
  ['doc06_ecrire_parler', 'Document 6 · Écrire et parler'],
  ['doc07_geometrie_sciences', 'Document 7 · Géométrie et sciences'],
  ['doc08_lire_grandeurs', 'Document 8 · Lire et grandeurs'],
  ['doc09_ecrire_stat_fes', 'Document 9 · Écrire, statistique, formation économique et sociale'],
  ['doc10_arithmetique_algebre', 'Document 10 · De l’arithmétique à l’algèbre'],
  ['doc11_eca_fg_grandeurs', 'Document 11 · Éducation culturelle et artistique, formation géographique, grandeurs'],
  ['fmttn', 'Formation manuelle, technique, technologique et numérique'],
  ['religion', 'Religion'],
];

const DOCS2026 = [
  ['doc01', 'lire_dechets', 'Document 1 · Lire'], ['doc02', 'arithmetique_algebre', 'Document 2 · De l’arithmétique à l’algèbre'],
  ['doc03', 'fmtt', 'Document 3 · Formation manuelle et technique'], ['doc04', 'ecouter', 'Document 4 · Écouter'],
  ['doc05', 'geometrie', 'Document 5 · Des objets de l’espace à la géométrie'], ['doc06', 'formation_historique', 'Document 6 · Formation historique'],
  ['doc07', 'ecrire', 'Document 7 · Écrire'], ['doc08', 'formation_geographique', 'Document 8 · Formation géographique'],
  ['doc09', 'parler', 'Document 9 · Parler'], ['doc10', 'statistique', 'Document 10 · De l’organisation des données à la statistique'],
  ['doc11', 'sciences', 'Document 11 · Sciences'], ['doc12', 'grandeurs', 'Document 12 · Des grandeurs à la relation entre variables'],
  ['doc13', 'sciences_dis', 'Document 13 · Sciences (démarche d’investigation)'], ['doc14', 'fes', 'Document 14 · Formation économique et sociale'],
  ['doc15', 'epc', 'Document 15 · Éducation à la philosophie et à la citoyenneté'], ['doc16', 'eca', 'Document 16 · Éducation culturelle et artistique'],
  ['doc17', 'religion', 'Document 17 · Religion'],
];

const BD_OPS = [
  { tab: 'Les 4 opérations', img: 'assets/bd/comics4-operations.webp', title: 'Maths Comics 4 – Les opérations mathématiques', alt: 'BD : addition, soustraction, multiplication, division, vocabulaire, commutativité, associativité et priorité des opérations',
    lines: ['En quatrième, on maîtrise les quatre opérations : l’addition pour réunir, la soustraction pour enlever ou comparer, la multiplication pour répéter une même quantité, et la division pour partager équitablement.',
      'Le vocabulaire : la somme est le résultat d’une addition, la différence celui d’une soustraction, le produit celui d’une multiplication, et le quotient celui d’une division. Le dividende est le nombre que l’on partage, le diviseur le nombre de parts.',
      'La commutativité : on peut changer l’ordre des nombres sans changer le résultat, pour l’addition et la multiplication. 8 plus 5 égale 5 plus 8.',
      'L’associativité : on peut regrouper les nombres différemment sans changer le résultat, pour l’addition et la multiplication.',
      'La priorité des opérations : d’abord les parenthèses, ensuite les multiplications et les divisions, et en dernier les additions et les soustractions. 12 plus, entre parenthèses, 6 fois 4, moins 8 : 12 plus 24 moins 8, égale 28.'],
    question: ['Je m’entraîne : 50 − (7 × 4) ; (36 + 24) ÷ 6 ; 8 + 5 × 3 − 6.', '50 − 28 = 22 ; 60 ÷ 6 = 10 ; 8 + 15 − 6 = 17 (la multiplication d’abord !). Et : 345 + 267 = 612 ; 802 − 479 = 323 ; 36 × 7 = 252 ; 648 ÷ 8 = 81.'] },
  { tab: 'Les grands nombres', img: 'assets/bd/comics4-grands-nombres.webp', title: 'Maths Comics 4 – Calculer avec de grands nombres', alt: 'BD : l’addition 576 + 48, la soustraction 742 − 56 et la multiplication 23 × 14 en colonnes',
    lines: ['Pour calculer avec de grands nombres, on aligne bien les chiffres et on suit des étapes précises !',
      'L’addition 576 plus 48 : 6 plus 8, 14, on écrit 4 et on retient 1. 7 plus 4 plus 1, 12, on écrit 2 et on retient 1. 5 plus 1, 6. Donc 624.',
      'La soustraction 742 moins 56 : 2 moins 6, impossible, on emprunte une dizaine : 12 moins 6, 6. 3 moins 5, impossible, on emprunte une centaine : 13 moins 5, 8. Puis 6 moins 0, 6. Donc 686.',
      'La multiplication 23 fois 14 : 23 fois 4, 92. 23 fois 10, 230. On additionne : 230 plus 92, 322.'],
    question: ['Je m’entraîne : 458 + 37 ; 729 + 64 ; 387 + 89 ; 623 − 47 ; 812 − 56 ; 901 − 68 ; 26 × 12 ; 34 × 15 ; 47 × 13.', '495 ; 793 ; 476 ; 576 ; 756 ; 833 ; 312 ; 510 ; 611.'] },
];

const BD_FR = [
  { tab: 'La phrase', img: 'assets/bd/comics4-phrase.webp', title: 'Français Comics 4 – La phrase et ses compléments', alt: 'BD : déterminants définis et indéfinis, sujet, verbe, prédicat et adjectifs',
    lines: ['Une phrase est un groupe de mots qui a un sens. Elle est construite autour d’un verbe. Dans une phrase, on trouve un sujet et un prédicat : les mots sont reliés et ont chacun un rôle !',
      'Le sujet, c’est de qui ou de quoi on parle. Dans « Les petits élèves lisent un grand livre », le sujet est « Les petits élèves ». Pour le trouver, on peut l’encadrer par « C’est… qui » : C’est les petits élèves qui lisent.',
      'Le verbe indique l’action, ce que fait le sujet : « lisent ». Le prédicat, c’est ce qu’on dit du sujet : le verbe et ses compléments, « lisent un grand livre ».',
      'Le déterminant accompagne le nom. L’article défini désigne quelque chose de précis : le, la, l’, les. L’article indéfini désigne quelque chose de général : un, une, des.',
      'L’adjectif qualificatif donne une qualité du nom : sa couleur, sa forme, sa taille, son caractère. Un grand livre, une maison bleue, un chien gentil.',
      'Attention : trois, plusieurs et quelques ne sont pas des adjectifs, ce sont des déterminants. Ils indiquent une quantité : trois pommes, plusieurs enfants, quelques livres.'],
    note: 'Deux précisions avec les mots de la grammaire belge d’aujourd’hui. 1) Le sujet est tout le groupe « Les petits élèves » (pas seulement « élèves »), et le prédicat est « lisent un grand livre » (le verbe en fait partie). 2) « trois », « plusieurs », « quelques » sont des déterminants (numéral et indéfinis), pas des adjectifs : dans l’exercice 3, ils vont avec les déterminants.',
    question: ['Je m’entraîne : souligne le sujet, entoure le verbe : « Les chiens jouent dans le jardin. » « Une voiture roule sur la route. » « Le petit chat dort sur le canapé. » Puis D ou I : le vélo, une fleur, les crayons, un ballon, la forêt, des livres.', 'Sujets : Les chiens / Une voiture / Le petit chat. Verbes : jouent / roule / dort. Prédicats : jouent dans le jardin / roule sur la route / dort sur le canapé. Défini (D) : le vélo, les crayons, la forêt. Indéfini (I) : une fleur, un ballon, des livres. Adjectifs qualificatifs : rouge, grand, petite. Déterminants de quantité : trois, plusieurs, quelques.'] },
  { tab: 'La conjugaison', img: 'assets/bd/comics4-conjugaison.webp', title: 'Français Comics 4 – La conjugaison', alt: 'BD : le présent, le passé composé, l’imparfait et le futur simple, avec leurs terminaisons',
    lines: ['Conjuguer un verbe, c’est le mettre à la bonne forme selon le temps et la personne.',
      'Le présent dit ce qui se passe maintenant : j’aime, tu aimes, il aime, nous aimons, vous aimez, ils aiment.',
      'Le passé composé raconte une action terminée. Il se forme avec l’auxiliaire avoir ou être au présent, plus le participe passé : j’ai joué, tu as joué, il a joué, nous avons joué, vous avez joué, ils ont joué.',
      'L’imparfait décrit une action qui durait, une habitude ou un décor. Ses terminaisons sont toujours : ais, ais, ait, ions, iez, aient. Je regardais, nous regardions, ils regardaient.',
      'Le futur simple dit ce qui se passera plus tard. Ses terminaisons : ai, as, a, ons, ez, ont. Je partirai, tu partiras, il partira, nous partirons, vous partirez, ils partiront.',
      'Les participes passés : en é, comme parler, parlé. En i, comme finir, fini. En u, comme venir, venu, ou attendre, attendu. Et certains se terminent par t, comme faire, fait, ou écrire, écrit.'],
    note: 'Dans le rappel des participes passés, la ligne « En -t : attendre → attendu » est fausse : « attendu » se termine par -u. Des participes en -t, ce sont par exemple faire → fait, dire → dit, écrire → écrit.',
    question: ['Je m’entraîne : entoure le verbe et donne son temps ; puis conjugue : Nous (manger) au présent, Tu (finir) au passé composé, Il (regarder) à l’imparfait, Elles (venir) au futur.', 'Avons visité : passé composé. Lis : présent. Jouait : imparfait. Partiras : futur simple. Nous mangeons ; tu as fini ; il regardait ; elles viendront. Chanter : je chante / j’ai chanté / je chantais / je chanterai.'] },
];
// Juin 2026 : les épreuves les plus récentes, proposées en premier
function doc2026() {
  const single = typeof window !== 'undefined' && window.__ASSETS;
  const online = 'https://avenirprojets2026-bot.github.io/Soumaya-academy/sa-4fw5xaxekogy/';
  const url = (id, k) => (single ? online : '') + `assets/docs/p4_2026_${id}_${k}.pdf`;
  const link = (id, k, t) => h('a', { class: 'doc-link', href: url(id, k), target: '_blank', rel: 'noopener' }, h('span', { 'aria-hidden': 'true' }, '📄'), h('span', null, t));
  const best = S.get().i26 || {};
  const row = ([id, k, t]) => {
    const qs = C.db().questions.filter((q) => q.exam2026 === id && !q.passage);
    const ps = C.db().passages.filter((p) => p.exam2026 === id);
    const tasks = C.db().openTasks.filter((o) => o.exam2026 === id);
    return h('div', { class: 'doc-row' }, h('div', { class: 'sname' }, t.replace(/^Document \d+ · /, '')),
      h('div', { class: 'actions wrap' },
        qs.length ? h('button', { class: 'btn small', type: 'button', 'data-testid': 'i26-' + id, onclick: () => practice2025(id, t.replace(/^Document \d+ · /, ''), null, '2026') }, `🏆 Je relève le défi (${qs.length})${best[id] ? ' · ✓ ' + best[id] : ''}`) : null,
        ps.length ? h('button', { class: 'btn small', type: 'button', onclick: () => practice2025(id, t, ps, '2026') }, ps[0].domain === 'ecoute' ? '🎧 Écouter un texte' : '📖 Lire un texte') : null,
        tasks.length ? h('button', { class: 'btn small', type: 'button', onclick: () => { UI.closeDialog(); openTask2025(tasks, '2026'); } }, '🪶 Écrire / dire') : null,
        id === 'doc11' ? h('button', { class: 'btn small', type: 'button', 'data-testid': 'i26-doc11-bd', onclick: () => { UI.closeDialog(); setTimeout(() => CO.open('bd'), 80); } }, '📖 BD digestion') : null,
        id === 'doc08' ? h('button', { class: 'btn small', type: 'button', 'data-testid': 'i26-doc08-ateliers', onclick: () => { UI.closeDialog(); setTimeout(() => PA.open('photo'), 80); } }, '🖍️ Croquis et vallée') : null));
  };
  UI.openDialog(h('div', { class: 'panel gb-panel' }, UI.closeButton(), h('h2', null, '📘 Les Défis des Grands Explorateurs · Juin 2026'),
    h('p', { class: 'gb-intro' }, 'Les épreuves les plus récentes, sur le thème des déchets, de l’eau et de la lecture. Pas de chronomètre, pas de note : relève les défis à ton rythme !'),
    h('div', { class: 'doc-list' }, ...DOCS2026.map(row)),
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', 'data-testid': 'gb-2025', onclick: () => { UI.closeDialog(); setTimeout(doc2025, 80); } }, '📅 Juin 2025'), h('button', { class: 'btn', type: 'button', onclick: () => { UI.closeDialog(); setTimeout(() => IDIO.open(), 80); } }, '📅 2015, 2022 et 2024')),
    h('details', { class: 'ac-src gb-papa' }, h('summary', null, '📚 Pour Papa : les documents officiels'),
      h('p', { class: 'muted' }, 'Évaluations interdiocésaines P4 · juin 2026 — les 17 documents officiels, joints tels quels (à ouvrir ou imprimer). Les exercices du jeu sont des questions originales sur les mêmes compétences.'),
      h('div', { class: 'doc-list' }, ...DOCS2026.map(([id, k, t]) => link(id, k, t))),
      single ? h('p', { class: 'muted' }, 'Dans le fichier unique, les PDF s’ouvrent depuis la version en ligne (connexion Internet nécessaire).') : null)), { label: 'Les Défis des Grands Explorateurs · Juin 2026' });
}
function doc2025() {
  const single = typeof window !== 'undefined' && window.__ASSETS;
  const online = 'https://avenirprojets2026-bot.github.io/Soumaya-academy/sa-4fw5xaxekogy/';
  const url = (k) => (single ? online : '') + `assets/docs/p4_2025_${k}.pdf`;
  const link = (k, t, cls) => h('a', { class: 'doc-link' + (cls ? ' ' + cls : ''), href: url(k), target: '_blank', rel: 'noopener' }, h('span', { 'aria-hidden': 'true' }, '📄'), h('span', null, t));
  const best = S.get().i25 || {};
  const row = (k, t) => {
    const key = /^doc\d\d/.test(k) ? k.slice(0, 5) : k;
    const qs = C.db().questions.filter((q) => q.exam2025 === key && !q.passage);
    const ps = C.db().passages.filter((p) => p.exam2025 === key);
    const tasks = C.db().openTasks.filter((o) => o.exam2025 === key);
    return h('div', { class: 'doc-row' }, link(k, t),
      h('div', { class: 'actions wrap' },
        qs.length ? h('button', { class: 'btn small', type: 'button', 'data-testid': 'i25-' + key, onclick: () => practice2025(key, t, null) }, `🏆 Je relève le défi (${qs.length})${best[key] ? ' · ✓ ' + best[key] : ''}`) : null,
        ps.length ? h('button', { class: 'btn small', type: 'button', onclick: () => practice2025(key, t, ps) }, ps[0].domain === 'ecoute' ? '🎧 Écouter un texte' : '📖 Lire un texte') : null,
        tasks.length ? h('button', { class: 'btn small', type: 'button', onclick: () => { UI.closeDialog(); openTask2025(tasks); } }, '🪶 Écrire / dire') : null));
  };
  // « Les Défis des Grands Explorateurs » : le grimoire caché des Archives (4 chapitres à feuilleter, sans chronomètre ni note)
  const CH = [
    ['📖', 'Les secrets des mots', 'Lire, écouter, écrire et parler.', ['doc03', 'doc06', 'doc08']],
    ['🔢', 'Les mystères des nombres', 'Calculs, fractions, grandeurs, géométrie et statistiques.', ['doc05', 'doc07', 'doc10']],
    ['🔬', 'Les découvertes scientifiques', 'Terre, animaux, corps humain, expériences… et le monde qui nous entoure.', ['doc02', 'doc04', 'doc09', 'fmttn', 'religion']],
    ['🧭', 'Les voyages dans le temps', 'Histoire, géographie, cartes et chronologie.', ['doc01', 'doc11']],
  ];
  const docsOf = (keys) => DOCS2025.filter(([k]) => keys.some((x) => k.startsWith(x)));
  const pageEl = h('div', { class: 'gb-page' }), nav = h('div', { class: 'gb-nav' });
  let pg = 0;
  const show = (d = 0) => {
    const [ic, t, sub, keys] = CH[pg];
    pageEl.classList.remove('flip-l', 'flip-r'); void pageEl.offsetWidth; if (d) pageEl.classList.add(d > 0 ? 'flip-r' : 'flip-l');
    pageEl.replaceChildren(h('div', { class: 'gb-head' }, h('span', { class: 'gb-ic' }, ic), h('h3', null, t), h('p', { class: 'muted' }, sub)), h('div', { class: 'doc-list' }, ...docsOf(keys).map(([k, tt]) => row(k, tt.replace(/^Document \d+ · /, '')))));
    nav.replaceChildren(h('button', { class: 'btn small', type: 'button', disabled: pg === 0, 'aria-label': 'Page précédente', onclick: () => { pg--; Sfx.tap(); show(-1); } }, '‹'), h('span', null, `Page ${pg + 1} / ${CH.length}`), h('button', { class: 'btn small', type: 'button', disabled: pg === CH.length - 1, 'aria-label': 'Page suivante', onclick: () => { pg++; Sfx.tap(); show(1); } }, '›'));
  };
  UI.openDialog(h('div', { class: 'panel gb-panel' }, UI.closeButton(), h('h2', null, '📘 Les Défis des Grands Explorateurs'),
    h('p', { class: 'gb-intro' }, 'Une collection secrète d’anciens défis, cachée dans les Archives du Temps. Choisis un chapitre et relève les défis à ton rythme : pas de chronomètre, pas de note !'),
    pageEl, nav,
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'gb-2026', onclick: () => { UI.closeDialog(); setTimeout(doc2026, 80); } }, '🆕 Juin 2026 (les plus récents)'), h('button', { class: 'btn', type: 'button', 'data-testid': 'gb-autres', onclick: () => { UI.closeDialog(); setTimeout(() => IDIO.open(), 80); } }, '📅 Autres années : 2015, 2022 et 2024')),
    h('details', { class: 'ac-src gb-papa' }, h('summary', null, '📚 Pour Papa : les documents officiels'),
      h('p', { class: 'muted' }, 'Évaluations interdiocésaines P4 · juin 2025 — les 13 documents officiels, joints tels quels (à ouvrir ou imprimer).'),
      h('div', { class: 'doc-list' }, ...DOCS2025.map(([k, t]) => link(k, t))),
      h('div', { class: 'doc-list' }, link('fmttn_correctif', 'Correctif · Formation manuelle, technique, technologique et numérique', 'parent')),
      h('p', { class: 'muted' }, 'Autres années :'),
      h('div', { class: 'doc-list' }, h('a', { class: 'doc-link', href: (single ? online : '') + 'assets/docs/p4_2022_doc02_nombres_ecouter.pdf', target: '_blank', rel: 'noopener' }, h('span', null, '📄'), h('span', null, 'Juin 2022 · Document 2 · Les nombres et Écouter')), h('a', { class: 'doc-link', href: (single ? online : '') + 'assets/docs/p4_2024_doc08_ecrire_lire.pdf', target: '_blank', rel: 'noopener' }, h('span', null, '📄'), h('span', null, 'Juin 2024 · Document 8 · Écrire et Lire'))),
      single ? h('p', { class: 'muted' }, 'Dans le fichier unique, les PDF s’ouvrent depuis la version en ligne (connexion Internet nécessaire).') : null)), { label: 'Les Défis des Grands Explorateurs' });
  show();
}

// Cité sous l'Océan : à l'arrivée, l'héroïne s'émerveille (une phrase au hasard, avec sa voix)
const WONDER = [
  ['assets/voice/oc_wonder1.ogg', 'Waouh… on dirait qu’on nage dans un rêve !'],
  ['assets/voice/oc_wonder2.ogg', 'Regarde, une baleine géante ! Elle est plus grande que notre maison !'],
  ['assets/voice/oc_wonder4.ogg', 'C’est magique ! Des méduses qui brillent comme des lanternes !'],
  ['assets/voice/oc_wonder7.ogg', 'Je n’ai jamais rien vu d’aussi beau de toute ma vie !'],
  ['assets/voice/oc_wonder9.ogg', 'Hajar, regarde ! La baleine nous dit bonjour !'],
];
let lastWonder = -1;
function oceanWonder() {
  let k; do { k = Math.floor(Math.random() * WONDER.length); } while (k === lastWonder && WONDER.length > 1); lastWonder = k;
  const [src, txt] = WONDER[k];
  Voice.later(() => {
    if (sceneId !== 'ocean' || !room) return;
    try { room.heroPose && room.heroPose('joie', 2000); room.hsay && room.hsay(txt, 4200); } catch (e) { /* */ }
    // d'abord l'émerveillement, puis (quand il est fini) la présentation de la Cité : jamais deux voix en même temps
    const thenRoom = () => Voice.later(() => { if (sceneId === 'ocean') Voice.say('room_ocean', { once: true }); }, 700);
    if (Sfx.soundOn() && S.get().settings.voice !== false) { const el = Voice.playUrl(src); if (el) { el.addEventListener('ended', thenRoom, { once: true }); el.addEventListener('error', thenRoom, { once: true }); } else thenRoom(); } else thenRoom();
  }, 1400);
}

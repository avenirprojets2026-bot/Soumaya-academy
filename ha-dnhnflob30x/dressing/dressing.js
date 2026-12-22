// Le dressing magique de Hajar : essayage 3D (tenues = textures sur son modèle riggé, accessoires = objets 3D accrochés aux os)
// + boutique P2 (euros et centimes, budget, monnaie).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const A3D = '../../aventure-3d/models/';
const $ = (s) => document.querySelector(s);
const eur = (c) => (c % 100 ? (Math.floor(c / 100) + ',' + String(c % 100).padStart(2, '0')) : String(c / 100)) + ' €';

const TENUES = [
  { id: 't0', nom: "Ma tenue d'étoiles", prix: 0, c: '#c79bff', e: '⭐' },
  { id: 't1', nom: 'Robe de princesse', prix: 600, c: '#8fd0ff', e: '👑' },
  { id: 't2', nom: 'Robe de fête', prix: 550, c: '#ff9fd0', e: '🎀' },
  { id: 't3', nom: 'Tenue de gym', prix: 400, c: '#a58cff', e: '🤸' },
  { id: 't4', nom: "Robe d'été", prix: 350, c: '#ffe066', e: '🌼' },
  { id: 't5', nom: "Manteau d'hiver", prix: 700, c: '#f3f3f3', e: '❄️' },
  { id: 't6', nom: 'Caftan doré', prix: 800, c: '#1f9a8a', e: '✨' },
];
const ACC = [
  { id: 'sac', nom: 'Petit sac', prix: 250, c: '#ffc2e0', e: '👜' },
  { id: 'couronne', nom: 'Couronne', prix: 300, c: '#ffe08a', e: '👑' },
  { id: 'lunettes', nom: 'Lunettes cœur', prix: 150, c: '#ff8fc8', e: '🕶️' },
];

// ---------- son ----------
const VOIX = {}; let vCur = null;
function voix(n) { try { if (vCur) vCur.pause(); vCur = VOIX[n] || (VOIX[n] = new Audio('voix/v' + n + '.mp3')); vCur.currentTime = 0; vCur.play().catch(() => {}); } catch (e) {} }
let AC = null;
function ding(f = 880, d = 0.12) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.18, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} }
function sparks(n = 14, x = innerWidth / 2, y = innerHeight * 0.45) { for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'spark'; s.textContent = ['✨', '⭐', '💜', '💖'][i % 4]; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', (Math.random() - 0.5) * 320 + 'px'); s.style.setProperty('--dy', (Math.random() - 0.7) * 300 + 'px'); document.body.append(s); setTimeout(() => s.remove(), 1300); } }

// ---------- pièces ----------
const CK = 'hajar-dressing-coins';
let coins = +(localStorage.getItem(CK) || 0);
const showCoins = () => { $('#coins').textContent = '🪙 ' + coins; };
showCoins();

// ---------- scène ----------
const canvas = $('#c');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(innerWidth, innerHeight);
r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 50);
scene.add(new THREE.HemisphereLight(0xfff0ff, 0x9a7ab0, 1.6));
const key = new THREE.DirectionalLight(0xfff2e0, 2.2); key.position.set(2, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0xd8a8ff, 1.4); rim.position.set(-3, 3, -3); scene.add(rim);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: 0x3a1060, transparent: true, opacity: 0.28, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.005; shadow.scale.set(1, 0.7, 1); scene.add(shadow);
const hero = new THREE.Group(); scene.add(hero);

function frame() {
  const panelH = $('#panel').offsetHeight + 16, topH = 64;
  cam.aspect = innerWidth / innerHeight;
  const freeFrac = Math.max(0.3, (innerHeight - panelH - topH) / innerHeight);
  const H = 1.25 * 1.2; // Hajar + marge
  const tanh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  let d = (H / freeFrac) / (2 * tanh);
  const wNeed = 0.9 / (2 * tanh * cam.aspect); d = Math.max(d, wNeed);
  const Vh = 2 * d * tanh, fracTop = (topH + (innerHeight - panelH - topH) / 2) / innerHeight;
  const camY = 0.625 - (0.5 - fracTop) * Vh;
  cam.position.set(0, camY, d); cam.lookAt(0, camY, 0); cam.updateProjectionMatrix();
  r.setSize(innerWidth, innerHeight);
}
addEventListener('resize', frame);

// ---------- chargement ----------
async function loadB64(u) {
  const t = (await (await fetch(u)).text()).trim(); const bin = atob(t); const b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new Promise((res, rej) => new GLTFLoader().parse(b.buffer, '', res, rej));
}
const loadGLB = (u) => new Promise((res, rej) => new GLTFLoader().load(u, res, undefined, rej));
const tl = new THREE.TextureLoader();
const TEX = {};
let MASK = null, ORIG_IMG = null;
function buildMask(mesh) {
  // zones de la texture qui appartiennent à la tête, au cou et aux mains : on y garde la texture d'origine (même visage)
  const g = mesh.geometry, uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index; if (!uv || !si) return null;
  const keep = new Set(); mesh.skeleton.bones.forEach((b, i) => { if (/head|neck|hand|thumb|index|middle|ring|pinky/i.test(b.name)) keep.add(i); });
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#fff';
  const own = (v) => { let w = 0; for (let k = 0; k < 4; k++) if (keep.has(si.getComponent(v, k))) w += sw.getComponent(v, k); return w > 0.5; };
  const n = idx ? idx.count : uv.count;
  for (let t = 0; t < n; t += 3) {
    const a = idx ? idx.getX(t) : t, b = idx ? idx.getX(t + 1) : t + 1, cc = idx ? idx.getX(t + 2) : t + 2;
    if (!(own(a) && own(b) && own(cc))) continue;
    x.beginPath(); x.moveTo(uv.getX(a) * N, uv.getY(a) * N); x.lineTo(uv.getX(b) * N, uv.getY(b) * N); x.lineTo(uv.getX(cc) * N, uv.getY(cc) * N); x.closePath(); x.fill();
  }
  // léger élargissement pour éviter les coutures
  const c2 = document.createElement('canvas'); c2.width = c2.height = N; const x2 = c2.getContext('2d'); x2.filter = 'blur(2px)'; x2.drawImage(c, 0, 0); x2.filter = 'none'; x2.drawImage(c, 0, 0);
  return c2;
}
function tex(id) {
  if (TEX[id]) return TEX[id];
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace;
  const im = new Image(); im.onload = () => {
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, N, N);
    if (MASK && ORIG_IMG) { const m = document.createElement('canvas'); m.width = m.height = N; const mx = m.getContext('2d'); mx.drawImage(ORIG_IMG, 0, 0, N, N); mx.globalCompositeOperation = 'destination-in'; mx.drawImage(MASK, 0, 0); x.drawImage(m, 0, 0); }
    t.needsUpdate = true;
  }; im.src = 'tenues/' + id + '.webp';
  return (TEX[id] = t);
}

let HEAD = null, model, mats = [], mixer, acts = {}, bones = {}, headSize = 0.2, accObj = {};
const state = { tenue: 't0', acc: { sac: false, couronne: false, lunettes: false }, spin: 0, spinT: 0 };

function normClip(clip) {
  clip.tracks = clip.tracks.filter((t) => !t.name.endsWith('.position') || /hips/i.test(t.name));
  clip.tracks.forEach((t) => { if (t.name.endsWith('.position')) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } } });
  return clip;
}

async function init() {
  const g = await loadB64(A3D + 'hajar.glb.b64.txt');
  model = g.scene;
  model.traverse((o) => {
    if (o.isMesh) { o.frustumCulled = false; const m = o.material; if (m && m.map) { mats.push(m); m.userData.orig = m.map; } if (o.isSkinnedMesh && !MASK) { try { MASK = buildMask(o); } catch (e) {} } }
    if (o.isBone) { const n = o.name.toLowerCase(); if (!bones.head && /head/.test(n) && !/top|end|nub/.test(n)) bones.head = o; if (!bones.hand && /right.?hand|hand.?r\b|r.?hand/.test(n) && !/thumb|index|middle|ring|pinky|end/.test(n)) bones.hand = o; }
  });
  ORIG_IMG = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'tenues/t0.webp'; });
  const box = new THREE.Box3().setFromObject(model); const h = box.max.y - box.min.y; const s = 1.25 / h;
  model.scale.setScalar(s); model.position.y = -box.min.y * s; hero.add(model);
  mixer = new THREE.AnimationMixer(model);
  for (const k of ['win', 't1']) {
    try { const a = await loadB64(A3D + 'hajar_' + k + '.anim.b64.txt'); if (a.animations[0]) acts[k] = mixer.clipAction(normClip(a.animations[0])); } catch (e) {}
  }
  if (acts.t1) { acts.t1.setLoop(THREE.LoopOnce, 1); acts.t1.clampWhenFinished = false; }
  idle(); mixer.update(0); model.updateMatrixWorld(true);
  // recadrage sur la pose réelle (os des pieds → haut de la tête)
  { let ymin = Infinity; const bs = []; model.traverse((o) => { if (o.isBone) bs.push(o); });
    bs.forEach((b) => { const p = b.getWorldPosition(new THREE.Vector3()); ymin = Math.min(ymin, p.y); });
    const hb = bones.head, hp = hb.getWorldPosition(new THREE.Vector3()), pp = hb.parent.getWorldPosition(new THREE.Vector3());
    const top = hp.y + hp.distanceTo(pp) * 2.0, k = 1.25 / (top - ymin + 0.03);
    model.scale.multiplyScalar(k); model.updateMatrixWorld(true);
    let y2 = Infinity; bs.forEach((b) => { y2 = Math.min(y2, b.getWorldPosition(new THREE.Vector3()).y); }); model.position.y -= y2 - 0.03; model.userData.y0 = model.position.y; model.updateMatrixWorld(true); }
  // taille de la tête (distance tête ↔ cou)
  if (bones.head) { const hp = bones.head.getWorldPosition(new THREE.Vector3()); const pp = bones.head.parent ? bones.head.parent.getWorldPosition(new THREE.Vector3()) : null; headSize = pp ? hp.distanceTo(pp) * 2.2 : 0.2; }
  // vraie boîte de la tête (sommets pondérés sur l'os de la tête, pose actuelle)
  model.traverse((o) => { if (!o.isSkinnedMesh || HEAD) return; const hi = o.skeleton.bones.indexOf(bones.head); if (hi < 0) return; const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, v = new THREE.Vector3(), bx = new THREE.Box3();
    for (let i = 0; i < si.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hi) w += sw.getComponent(i, k); if (w > 0.6) { o.getVertexPosition(i, v); o.localToWorld(v); bx.expandByPoint(v); } }
    if (!bx.isEmpty()) HEAD = bx; });
  if (HEAD) headSize = HEAD.max.y - HEAD.min.y;
  await Promise.all(ACC.map(async (a) => { try { const g2 = await loadGLB('acc/' + a.id + '.glb'); accObj[a.id] = prepAcc(a.id, g2.scene); } catch (e) {} }));
  $('#load').remove(); renderItems(); frame(); setTimeout(frame, 300); voix(2); say('Choisis une tenue pour Hajar !');
}

function idle() {
  // pose de repos : début de l'animation de victoire figée + léger balancement calculé
  mixer.stopAllAction();
  if (acts.win) { acts.win.reset(); acts.win.setLoop(THREE.LoopRepeat, Infinity); acts.win.play(); acts.win.paused = true; acts.win.time = 0.02; }
}
function cheer() { if (!acts.win) return; acts.win.paused = false; acts.win.reset().play(); setTimeout(idle, 2600); }
function flip() { if (!acts.t1) return; acts.t1.reset().play(); if (acts.win) acts.win.stop(); setTimeout(idle, (acts.t1.getClip().duration * 1000) | 0); }

function prepAcc(id, obj) {
  const b = new THREE.Box3().setFromObject(obj), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
  const g = new THREE.Group(); obj.position.sub(c); g.add(obj);
  obj.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  const W = HEAD ? HEAD.max.x - HEAD.min.x : headSize; const target = id === 'couronne' ? W * 0.72 : id === 'lunettes' ? W * 0.82 : headSize * 0.45;
  g.scale.setScalar(target / Math.max(sz.x, sz.y, sz.z));
  if (id === 'sac') g.rotation.y = Math.PI / 2;
  g.visible = false; return g;
}
function placeAcc(id) {
  const g = accObj[id]; if (!g || g.parent) return;
  hero.rotation.y = 0; model.updateMatrixWorld(true);
  const hb = bones.head, hp = hb ? hb.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1.1, 0);
  const H = HEAD, cx = H ? (H.min.x + H.max.x) / 2 : hp.x, cz = H ? (H.min.z + H.max.z) / 2 : hp.z;
  if (id === 'couronne') g.position.set(cx, H ? H.max.y + headSize * 0.03 : hp.y + headSize * 0.8, cz - (H ? (H.max.z - H.min.z) * 0.08 : 0));
  else if (id === 'lunettes') g.position.set(cx, H ? H.min.y + headSize * 0.31 : hp.y + headSize * 0.4, H ? H.max.z + headSize * 0.02 : hp.z + headSize * 0.45);
  else { const hand = bones.hand ? bones.hand.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(-0.25, 0.6, 0); g.position.set(hand.x, hand.y - headSize * 0.25, hand.z + 0.04); }
  scene.add(g); g.updateMatrixWorld(true);
  const bone = id === 'sac' ? (bones.hand || bones.head) : bones.head; if (bone) bone.attach(g); else hero.attach(g);
}

function wear(id) {
  state.tenue = id; const t = id === 't0' ? null : tex(id);
  mats.forEach((m) => { m.map = t || m.userData.orig; m.needsUpdate = true; });
  sparks(); ding(988); ding(1318, 0.18);
  if (id !== 't0') { setTimeout(() => voix(3), 250); cheer(); }
  if (id === 't3') setTimeout(flip, 2700);
}
function toggleAcc(id) {
  state.acc[id] = !state.acc[id]; const g = accObj[id];
  if (g) { placeAcc(id); g.visible = state.acc[id]; }
  ding(state.acc[id] ? 1046 : 520); if (state.acc[id]) sparks(8);
}

// ---------- interface ----------
let tab = 'robes';
function say(t) { $('#msg').textContent = t; }
function card(o, on, sub) {
  const d = document.createElement('button'); d.className = 'it' + (on ? ' on' : ''); d.type = 'button';
  d.innerHTML = `<div class="sw" style="background:${o.c}">${o.e}</div>${o.nom}${sub ? `<span class="px">${sub}</span>` : ''}`; return d;
}
function renderItems() {
  const box = $('#items'); box.innerHTML = ''; $('#shop').classList.toggle('on', tab === 'shop'); box.style.display = tab === 'shop' ? 'none' : 'flex';
  if (tab === 'robes') TENUES.forEach((t) => { const d = card(t, state.tenue === t.id, t.prix ? eur(t.prix) : 'à moi'); d.onclick = () => { wear(t.id); renderItems(); say(t.nom + (t.prix ? ' — ' + eur(t.prix) : '')); }; box.append(d); });
  if (tab === 'acc') ACC.forEach((a) => { const d = card(a, state.acc[a.id], eur(a.prix)); d.onclick = () => { toggleAcc(a.id); renderItems(); say(a.nom + ' — ' + eur(a.prix)); }; box.append(d); });
  if (tab === 'shop') shopStart();
}
document.querySelectorAll('#tabs button').forEach((b) => b.onclick = () => { document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('on', x === b)); tab = b.dataset.t; renderItems(); });
$('#spin').onclick = () => { state.spinT = 1.2; cheer(); ding(784); };
$('#talk').onclick = () => { if (tab === 'shop') voix(6); else voix(2); };

// ---------- boutique P2 ----------
let shop = null;
function shopStart() {
  const budget = [700, 800, 900, 1000, 1100][Math.floor(Math.random() * 5)];
  shop = { budget, tenue: null, acc: null, step: 'pick' };
  voix(6); drawShop();
}
function total() { return (shop.tenue ? shop.tenue.prix : 0) + (shop.acc ? shop.acc.prix : 0); }
function drawShop() {
  const el = $('#shop'); el.innerHTML = '';
  const h = document.createElement('div'); h.style.cssText = 'text-align:center;font-weight:800;font-size:clamp(15px,3.8vw,19px);margin-bottom:6px';
  h.innerHTML = `Ton budget : <span style="color:#b0398a">${eur(shop.budget)}</span> — choisis 1 tenue et 1 accessoire`;
  el.append(h);
  if (shop.step === 'pick') {
    const row = document.createElement('div'); row.id = 'items'; row.style.display = 'flex';
    TENUES.slice(1).forEach((t) => { const d = card(t, shop.tenue === t, eur(t.prix)); d.onclick = () => { shop.tenue = t; wear(t.id); drawShop(); }; row.append(d); });
    ACC.forEach((a) => { const d = card(a, shop.acc === a, eur(a.prix)); d.onclick = () => { shop.acc = a; ACC.forEach((x) => { if (state.acc[x.id] !== (x === a)) toggleAcc(x.id); }); drawShop(); }; row.append(d); });
    el.append(row);
    const b = document.createElement('div'); b.className = 'row';
    const pay = document.createElement('button'); pay.className = 'btn'; pay.textContent = '💳 Payer'; pay.disabled = !(shop.tenue && shop.acc); pay.style.opacity = pay.disabled ? 0.5 : 1;
    pay.onclick = () => { shop.step = 'sum'; drawShop(); };
    b.append(pay); el.append(b);
    say(shop.tenue && shop.acc ? 'Prête ? Appuie sur Payer !' : 'Choisis une tenue et un accessoire.');
  } else if (shop.step === 'sum') {
    const t = total(); const q = document.createElement('div'); q.style.cssText = 'text-align:center;font-weight:800;font-size:clamp(16px,4vw,20px)';
    q.textContent = `${shop.tenue.nom} (${eur(shop.tenue.prix)}) + ${shop.acc.nom} (${eur(shop.acc.prix)}) = ?`; el.append(q);
    const opts = [...new Set([t, t + 100, Math.max(50, t - 50), t + 50])].slice(0, 3).sort(() => Math.random() - 0.5);
    if (!opts.includes(t)) opts[0] = t;
    const row = document.createElement('div'); row.className = 'row';
    opts.forEach((o) => { const b = document.createElement('button'); b.className = 'btn sec choice'; b.textContent = eur(o); b.onclick = () => {
      if (o !== t) { ding(220, 0.25); say('Pas tout à fait… recompte les euros puis les centimes !'); b.disabled = true; b.style.opacity = 0.4; return; }
      ding(1046); shop.step = 'budget'; drawShop(); }; row.append(b); });
    el.append(row); say('Combien ça coûte en tout ?');
  } else if (shop.step === 'budget') {
    const t = total(), ok = t <= shop.budget;
    const q = document.createElement('div'); q.style.cssText = 'text-align:center;font-weight:800;font-size:clamp(16px,4vw,20px)';
    q.textContent = `Total : ${eur(t)}. Ton budget : ${eur(shop.budget)}. Est-ce que ça suffit ?`; el.append(q);
    const row = document.createElement('div'); row.className = 'row';
    [['Oui ✅', true], ['Non ❌', false]].forEach(([lab, v]) => { const b = document.createElement('button'); b.className = 'btn sec choice'; b.textContent = lab; b.onclick = () => {
      if (v !== ok) { ding(220, 0.25); say(ok ? 'Regarde bien : le total est plus petit que le budget.' : 'Regarde bien : le total est plus grand que le budget.'); return; }
      if (!ok) { voix(5); say('Trop cher ! Change ta tenue ou ton accessoire.'); shop.step = 'pick'; setTimeout(drawShop, 1800); return; }
      shop.step = 'rendu'; drawShop(); }; row.append(b); });
    el.append(row); say('');
  } else if (shop.step === 'rendu') {
    const t = total(), m = shop.budget - t;
    const q = document.createElement('div'); q.style.cssText = 'text-align:center;font-weight:800;font-size:clamp(16px,4vw,20px)';
    q.textContent = `Tu paies avec ${eur(shop.budget)}. Combien la vendeuse te rend-elle ?`; el.append(q);
    const opts = [...new Set([m, m + 100, Math.max(0, m - 50) === m ? m + 50 : Math.max(0, m - 50)])].sort(() => Math.random() - 0.5);
    const row = document.createElement('div'); row.className = 'row';
    opts.forEach((o) => { const b = document.createElement('button'); b.className = 'btn sec choice'; b.textContent = eur(o); b.onclick = () => {
      if (o !== m) { ding(220, 0.25); say('Essaie encore : budget moins total.'); b.disabled = true; b.style.opacity = 0.4; return; }
      coins += 5; localStorage.setItem(CK, coins); showCoins(); voix(4); cheer(); sparks(22); say('Bravo ! +5 pièces 🪙');
      shop.step = 'fin'; setTimeout(drawShop, 900); }; row.append(b); });
    el.append(row);
  } else {
    const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = '🛍️ Nouveau défi'; b.onclick = shopStart; row.append(b); el.append(row);
  }
}

// ---------- rotation au doigt + boucle ----------
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, r: hero.rotation.y }; });
addEventListener('pointermove', (e) => { if (drag) hero.rotation.y = drag.r + (e.clientX - drag.x) * 0.012; });
addEventListener('pointerup', () => { drag = null; });
const clock = new THREE.Clock(); let t = 0;
function loop() {
  requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05); t += dt;
  if (mixer) mixer.update(dt);
  if (state.spinT > 0) { state.spinT -= dt; hero.rotation.y += dt * (Math.PI * 2 / 1.2); if (state.spinT <= 0) hero.rotation.y = Math.round(hero.rotation.y / (Math.PI * 2)) * Math.PI * 2; }
  else if (!drag) hero.rotation.y += (Math.sin(t * 0.6) * 0.18 - hero.rotation.y % (Math.PI * 2)) * 0.02;
  if (model) model.position.y = model.userData.y0 ?? (model.userData.y0 = model.position.y), model.position.y = model.userData.y0 + Math.sin(t * 2) * 0.004;
  r.render(scene, cam);
}
frame(); loop(); init().catch((e) => { $('#load').textContent = 'Oups, le dressing n\u2019a pas pu s\u2019ouvrir.'; console.error(e); });
window.__dress = { cam_: cam, THREE, accObj, wear, toggleAcc, state, bones: () => bones, acc: () => Object.fromEntries(Object.entries(accObj).map(([k, g]) => { const p = g.getWorldPosition(new THREE.Vector3()); return [k, [g.visible, +p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3), +g.getWorldScale(new THREE.Vector3()).x.toFixed(4)]]; })), cam: () => [cam.position.toArray().map(v=>+v.toFixed(3)), cam.fov, +cam.aspect.toFixed(3), document.querySelector('#panel').offsetHeight, innerHeight, +model.scale.x.toFixed(4), +model.position.y.toFixed(3)], head: () => bones.head.getWorldPosition(new THREE.Vector3()).toArray().map((v) => +v.toFixed(3)), hs: () => headSize };

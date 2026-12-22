// La Gym Academy — prototype jouable : l'enchaînement de Soumaya au praticable (3D, Three.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const A3D = '../../aventure-3d/models/';
const $ = (s) => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

// ---------- son, voix, effets ----------
let AC = null;
function tone(f = 880, d = 0.12, type = 'triangle', v = 0.15) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} }
const yay = () => { tone(784, 0.12); setTimeout(() => tone(988, 0.12), 110); setTimeout(() => tone(1318, 0.25), 220); };
const oops = () => tone(220, 0.25, 'sine', 0.2);
function speak(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, ' ')); u.lang = 'fr-FR'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {} }
function fx(n = 18, set = ['⭐', '✨', '💖', '🏅']) { for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'fx'; s.textContent = set[i % set.length]; s.style.left = innerWidth / 2 + 'px'; s.style.top = innerHeight * 0.4 + 'px'; s.style.setProperty('--dx', rnd(-220, 220) + 'px'); s.style.setProperty('--dy', rnd(-240, 140) + 'px'); document.body.append(s); setTimeout(() => s.remove(), 1350); } }
let sayT = 0; function say(t, ms = 3000) { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), ms); }
let stars = 0; try { stars = +localStorage.getItem('soumaya-gym3d-stars') || 0; } catch (e) {}
function addStars(n) { stars += n; $('#stars').textContent = '⭐ ' + stars; try { localStorage.setItem('soumaya-gym3d-stars', stars); } catch (e) {} }
addStars(0);

// ---------- rendu ----------
const r = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(innerWidth, innerHeight);
r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2a0f22); scene.fog = new THREE.Fog(0xf3dce8, 40, 90);
const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 300);
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); r.setSize(innerWidth, innerHeight); });
scene.add(new THREE.HemisphereLight(0xfff4fb, 0xc98a72, 1.6));
const sun = new THREE.DirectionalLight(0xfff0dc, 2.4); sun.position.set(-8, 18, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -0.0005; scene.add(sun);

function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
// parquet
const wood = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9925c'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 64; x < w + 128; x += 128) { const l = 150 + Math.random() * 40; g.fillStyle = `rgb(${l + 40},${l - 10},${l - 50})`; g.fillRect(x, y, 126, 30); g.fillStyle = 'rgba(80,40,20,.08)'; for (let k = 0; k < 6; k++) g.fillRect(x, y + Math.random() * 30, 126, 1); } }, [8, 6]);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.35, metalness: 0.05 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
// praticable 12 m × 12 m
const matTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#35c8c4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 20000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,60,70,.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(70, 70, w - 140, h - 140); });
const mat = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 12), [0, 0, new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.8 }), 0, 0, 0].map((m) => m || new THREE.MeshStandardMaterial({ color: 0xc2185b, roughness: 0.7 })));
mat.position.y = 0.05; mat.receiveShadow = true; scene.add(mat);
const border = new THREE.Mesh(new THREE.BoxGeometry(13, 0.08, 13), new THREE.MeshStandardMaterial({ color: 0xc2185b, roughness: 0.6 })); border.position.y = 0.04; border.receiveShadow = true; scene.add(border);
// mur du fond : grandes fenêtres sur les montagnes enneigées
const mountains = canvasTex(2048, 768, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#5ea8e8'); sky.addColorStop(0.6, '#bfe0f7'); sky.addColorStop(1, '#eef7ff'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(Math.random() * w, rnd(40, 220), rnd(60, 180), rnd(14, 30), 0, 0, 7); g.fill(); }
  const ridge = (base, amp, col, snow) => { g.beginPath(); g.moveTo(0, h); let pts = []; for (let x = 0; x <= w; x += 32) { const y = base - Math.abs(Math.sin(x * 0.004 + base) * amp) - Math.sin(x * 0.013) * amp * 0.3 - Math.random() * 12; pts.push([x, y]); g.lineTo(x, y); } g.lineTo(w, h); g.fillStyle = col; g.fill();
    if (snow) { g.fillStyle = '#ffffff'; pts.forEach(([x, y], i) => { if (i && y < base - amp * 0.55) { g.beginPath(); g.moveTo(x - 32, pts[i - 1][1]); g.lineTo(x, y); g.lineTo(x + 18, y + 40); g.lineTo(x - 40, y + 46); g.fill(); } }); } };
  ridge(520, 330, '#8aa3c4', true); ridge(600, 200, '#6e89ad', true); ridge(700, 80, '#2f5a46', false);
  g.fillStyle = '#1f4434'; for (let x = 0; x < w; x += 14) { const hh = rnd(40, 90); g.beginPath(); g.moveTo(x, h); g.lineTo(x + 7, h - hh - 30); g.lineTo(x + 14, h); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 5, h - hh - 20, 4, 3); g.fillStyle = '#1f4434'; }
});
const back = new THREE.Mesh(new THREE.PlaneGeometry(70, 26), new THREE.MeshBasicMaterial({ map: mountains, fog: false })); back.position.set(0, 9, -22); scene.add(back);
const frameMat = new THREE.MeshStandardMaterial({ color: 0xd9a85b, metalness: 0.6, roughness: 0.35 });
const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3c9dc, roughness: 0.8 });
for (let x = -16; x <= 16; x += 2.6) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 12, 0.2), frameMat); m.position.set(x, 6, -14); scene.add(m); }
for (let y = 1; y <= 12; y += 2.2) { const m = new THREE.Mesh(new THREE.BoxGeometry(34, 0.14, 0.2), frameMat); m.position.set(0, y, -14); scene.add(m); }
const sill = new THREE.Mesh(new THREE.BoxGeometry(34, 1, 0.6), wallMat); sill.position.set(0, 0.5, -14); scene.add(sill);
[-17, 17].forEach((x) => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.4, 14, 32), wallMat); w.position.set(x, 7, 2); w.receiveShadow = true; scene.add(w); const s = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.25, 32), new THREE.MeshStandardMaterial({ color: 0xc2185b })); s.position.set(x, 3, 2); scene.add(s); const s2 = s.clone(); s2.material = frameMat; s2.position.y = 3.35; scene.add(s2); });
// anneaux lumineux du plafond
[-5, 5].forEach((x) => { const t = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 12, 64), new THREE.MeshStandardMaterial({ color: 0xffe7b3, emissive: 0xffd98a, emissiveIntensity: 1.2, metalness: 0.5 })); t.rotation.x = Math.PI / 2; t.position.set(x, 11, -1); scene.add(t); const l = new THREE.PointLight(0xffe3b0, 18, 18); l.position.set(x, 10, -1); scene.add(l); });
// bannière, poutre, trampoline (décor)
const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xb0124f, side: THREE.DoubleSide, map: canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#b0124f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f5c96a'; g.lineWidth = 10; g.beginPath(); g.moveTo(60, 380); g.bezierCurveTo(120, 220, 200, 260, 150, 120); g.stroke(); g.beginPath(); g.arc(150, 100, 22, 0, 7); g.fillStyle = '#f5c96a'; g.fill(); g.beginPath(); g.moveTo(40, 470); g.lineTo(128, 510); g.lineTo(216, 470); g.lineTo(216, 0); g.lineTo(40, 0); }) }));
banner.position.set(-10, 7.5, -13.6); scene.add(banner);
{ const beam = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(5, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0xd8b48a, roughness: 0.9 })); top.position.y = 1.25; beam.add(top); [-1.8, 1.8].forEach((x) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.2), frameMat); l.position.set(x, 0.6, 0); beam.add(l); }); beam.position.set(-10, 0, -6); beam.rotation.y = 0.3; beam.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(beam);
  const tr = new THREE.Group(); const bed = new THREE.Mesh(new THREE.BoxGeometry(4, 0.08, 2.4), new THREE.MeshStandardMaterial({ color: 0x223355 })); bed.position.y = 1; tr.add(bed); const pad = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 3), new THREE.MeshStandardMaterial({ color: 0xc2185b })); pad.position.y = 0.95; tr.add(pad); bed.position.y = 1.06; tr.position.set(10, 0, -8); tr.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(tr); }

// ---------- personnages ----------
const loader = new GLTFLoader();
const glb = (u) => new Promise((res) => loader.load(u, res, undefined, () => res(null)));
async function b64(u) { try { const t = (await (await fetch(u)).text()).trim(); const bin = atob(t); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return await new Promise((res) => loader.parse(b.buffer, '', res, () => res(null))); } catch (e) { return null; } }
function normClip(c) { c.tracks = c.tracks.filter((t) => !t.name.endsWith('.position') || /hips/i.test(t.name)); c.tracks.forEach((t) => { if (t.name.endsWith('.position')) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } } }); return c; }

let soumaya, model, mixer, muezza; const acts = {}; let cur = null; const bones = {};
function play(name, { loop = true, fade = 0.25, speed = 1 } = {}) { const a = acts[name]; if (!a) return 0; a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = !loop; a.timeScale = speed; a.enabled = true; a.setEffectiveWeight(1); a.fadeIn(fade).play(); if (cur && cur !== a) cur.fadeOut(fade); cur = a; return a.getClip().duration / speed; }

// ---------- mouvements (la durée en secondes est celle du programme pédagogique) ----------
const MOVES = [
  { id: 'equilibre', ic: '🧘‍♀️', nom: 'Équilibre', s: 5 },
  { id: 'saut', ic: '⬆️', nom: 'Saut bras ouverts', s: 4 },
  { id: 'demitour', ic: '🔄', nom: 'Demi-tour', s: 3 },
  { id: 'ecart', ic: '✨', nom: 'Saut écart', s: 4 },
  { id: 'salto', ic: '🤸‍♀️', nom: 'Salto arrière', s: 3 },
  { id: 'appui', ic: '🙌', nom: 'Appui renversé', s: 3 },
];
const SALUT = 2;

async function build() {
  const g = await b64(A3D + 'soumaya.glb.b64.txt'); $('#lprog').textContent = '1 / 3';
  model = g.scene; const box = new THREE.Box3().setFromObject(model); const k = 1.35 / (box.max.y - box.min.y); model.scale.setScalar(k); model.position.y = -box.min.y * k;
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } if (o.isBone) bones[o.name] = o; });
  soumaya = new THREE.Group(); soumaya.add(model); scene.add(soumaya); mixer = new THREE.AnimationMixer(model);
  const add = (n, a) => { if (a && a.animations[0]) acts[n] = mixer.clipAction(normClip(a.animations[0])); };
  const L = await Promise.all(['marche', 'repos', 'demitour', 'saut', 'ecart', 'salut'].map((n) => glb('models/' + n + '.glb'))); $('#lprog').textContent = '2 / 3';
  ['marche', 'repos', 'demitour', 'saut', 'ecart', 'salut'].forEach((n, i) => add(n, L[i]));
  add('salto', await b64(A3D + 'soumaya_t1.anim.b64.txt')); add('appui', await b64(A3D + 'soumaya_t2.anim.b64.txt')); add('bravo', await b64(A3D + 'soumaya_win.anim.b64.txt'));
  const gm = await b64(A3D + 'muezza_bengal.glb.b64.txt'); $('#lprog').textContent = '3 / 3';
  if (gm) { const m = gm.scene; const bx = new THREE.Box3().setFromObject(m); const kk = 0.42 / (bx.max.y - bx.min.y); m.scale.setScalar(kk); m.position.y = -bx.min.y * kk; m.traverse((o) => { if (o.isMesh) o.castShadow = true; }); muezza = new THREE.Group(); muezza.add(m); muezza.position.set(3.4, 0, 6.6); muezza.rotation.y = -0.6; scene.add(muezza); }
  soumaya.position.set(0, 0.1, 5); soumaya.rotation.y = 0.25; az = 0.75; play('repos');
}

// ---------- caméra : orbite douce, glisser pour tourner ----------
const camT = new THREE.Vector3(0, 1, 4); let az = 0.35, el = 0.16, dist = 6, drag = null, autoOrbit = 0, lastDrag = -9;
addEventListener('pointerdown', (e) => { if (e.target.closest('#panel,#replay')) return; drag = { x: e.clientX, y: e.clientY, az, el }; });
addEventListener('pointermove', (e) => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.006; el = Math.min(0.9, Math.max(0.08, drag.el + (e.clientY - drag.y) * 0.004)); });
addEventListener('pointerup', () => { if (drag) lastDrag = T; drag = null; });
addEventListener('wheel', (e) => { dist = Math.min(18, Math.max(5, dist + e.deltaY * 0.01)); });

// ---------- panneau : construire le programme ----------
const box = $('#box'), panel = $('#panel'); let chosen = [];
function listenBtn(t) { return `<button class="listen" data-say="${t.replace(/"/g, '&quot;')}">🔊 Écouter</button>`; }
box.addEventListener('click', (e) => { const b = e.target.closest('.listen'); if (b) speak(b.dataset.say); });
function showBuilder() {
  chosen = []; panel.classList.remove('off'); $('#replay').style.display = 'none';
  const render = () => {
    const tot = chosen.reduce((s, id) => s + MOVES.find((m) => m.id === id).s, 0);
    box.innerHTML = `<h2>🤸‍♀️ Construis l'enchaînement de Soumaya ${listenBtn("Choisis trois mouvements. Le salut final de 2 secondes est ajouté à la fin.")}</h2>
      <div class="grid">${MOVES.map((m) => `<button class="mv ${chosen.includes(m.id) ? 'sel' : ''}" data-id="${m.id}"><span style="font-size:24px">${m.ic}</span><span><b>${m.nom}</b><small>${m.s} secondes</small></span><span class="n">${chosen.indexOf(m.id) + 1}</span></button>`).join('')}</div>
      <div class="prog">${chosen.map((id, i) => `<span class="chip">${i + 1}. ${MOVES.find((m) => m.id === id).nom}</span>`).join('')}${chosen.length === 3 ? '<span class="chip">+ Salut final (2 s)</span>' : ''}</div>
      <div class="row"><button class="btn" id="go" ${chosen.length === 3 ? '' : 'disabled'}>✅ Valider mon programme</button></div>`;
    box.querySelectorAll('.mv').forEach((b) => b.onclick = () => { const id = b.dataset.id; if (chosen.includes(id)) chosen = chosen.filter((x) => x !== id); else if (chosen.length < 3) { chosen.push(id); tone(660 + chosen.length * 120, 0.1); } render(); });
    const go = $('#go'); if (go) go.onclick = () => askDuration();
  };
  render();
}
function choices(title, q, opts, good, onOk, sayText) {
  box.innerHTML = `<h2>${title} ${listenBtn(sayText || q)}</h2><div class="q">${q}</div><div class="row">${opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>`;
  box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { if (opts[+b.dataset.i] === good) { yay(); onOk(); } else { oops(); b.classList.add('no'); b.disabled = true; say('Presque ! Recompte calmement.'); } });
}
function askDuration() {
  const parts = chosen.map((id) => MOVES.find((m) => m.id === id).s); const tot = parts.reduce((a, b) => a + b, 0) + SALUT;
  choices('⏱️ La durée du programme', `${parts.join(' s + ')} s + salut ${SALUT} s<br><b>Combien de secondes dure l'enchaînement ?</b>`, shuffle([tot, tot - 1, tot + 2]).map((x) => x + ' s'), tot + ' s', () => { addStars(1); askGeometry(); }, `${parts.join(' secondes plus ')} secondes, plus le salut de 2 secondes. Combien de secondes dure l'enchaînement ?`);
}
function askGeometry() {
  if (chosen.includes('demitour')) choices('📐 Le demi-tour', 'Un demi-tour, c\'est la moitié d\'un tour complet.<br><b>Combien de degrés fait un demi-tour ?</b>', shuffle(['90°', '180°', '360°']), '180°', () => { addStars(1); perform(); });
  else choices('📐 Le praticable', 'Le praticable est un carré de 12 m de côté.<br><b>Quel est son périmètre ?</b>', shuffle(['24 m', '48 m', '144 m']), '48 m', () => { addStars(1); perform(); }, 'Le praticable est un carré de 12 mètres de côté. Quel est son périmètre ?');
}

// ---------- exécution 3D de l'enchaînement ----------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let walking = null, poseEquilibre = 0, spin = null;
function walkTo(x, z) { return new Promise((res) => { const from = soumaya.position.clone(), to = new THREE.Vector3(x, 0.1, z); const d = from.distanceTo(to); if (d < 0.05) return res(); soumaya.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); play('marche', { speed: 1.35 }); walking = { from, to, t: 0, dur: d / 1.6, res }; }); }
async function doMove(id) {
  window.__gymState = id; const m = MOVES.find((x) => x.id === id); say(`${m.ic} ${m.nom} !`, 2200);
  if (id === 'equilibre') { play('repos'); poseEquilibre = 0.001; await wait(2600); poseEquilibre = -1; await wait(500); poseEquilibre = 0; return; }
  if (id === 'demitour') { const d = play('demitour', { loop: false }); const r0 = soumaya.rotation.y; spin = { r0, t: 0, dur: Math.max(1, d), amount: Math.PI }; await wait(Math.max(1, d) * 1000 + 150); spin = null; soumaya.rotation.y = r0 + Math.PI; return; }
  const d = play(id, { loop: false }); await wait(d * 1000 + 100);
}
const SPOTS = [[-2.5, 2.5], [2.5, 0.5], [-1.5, -2]];
function faceFront() { return new Promise((res) => { const r0 = soumaya.rotation.y, r1 = 0.25; let d = r1 - r0; d = Math.atan2(Math.sin(d), Math.cos(d)); spin = { r0, t: 0, dur: 0.35, amount: d }; setTimeout(() => { spin = null; soumaya.rotation.y = r0 + d; res(); }, 380); }); }
async function perform() {
  panel.classList.add('off'); autoOrbit = 1; say('Soumaya entre sur le praticable… 🎵', 2500); tone(523, 0.2);
  await walkTo(-2.5, 5);
  for (let i = 0; i < chosen.length; i++) { await walkTo(SPOTS[i][0], SPOTS[i][1]); await faceFront(); await doMove(chosen[i]); }
  await walkTo(0, 2); await faceFront();
  window.__gymState = 'salut'; say('🙇‍♀️ Salut final !', 2000); let d = play('salut', { loop: false }); await wait(d * 1000);
  window.__gymState = 'bravo'; d = play('bravo', { loop: false }); fx(26); yay(); addStars(3); hopT = 1.2; say('Bravo Soumaya ! +3 ⭐ — Muezza applaudit 🐱', 3500); await wait(d * 1000);
  play('repos'); autoOrbit = 0; $('#replay').style.display = 'block';
}
$('#replay').onclick = showBuilder;

// ---------- pose d'équilibre (faite en code, sur le squelette) ----------
const qTmp = new THREE.Quaternion(), eTmp = new THREE.Euler();
function applyEquilibre(w) {
  if (!w) return; const rot = (name, x, y, z) => { const b = bones[name]; if (!b) return; eTmp.set(x * w, y * w, z * w); qTmp.setFromEuler(eTmp); b.quaternion.multiply(qTmp); };
  rot('LeftUpLeg', 1.45, 0, 0); rot('LeftLeg', 0.75, 0, 0); rot('Spine', 0.55, 0, 0); rot('Spine01', 0.2, 0, 0);
  rot('LeftArm', 0, 0, 1.0); rot('RightArm', 0, 0, -1.0); rot('neck', -0.35, 0, 0);
}

// ---------- boucle ----------
const clock = new THREE.Clock(); let T = 0, eqW = 0, hopT = 0;
function loop() {
  requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05); T += dt;
  if (walking) { walking.t += dt; const k = Math.min(1, walking.t / walking.dur); soumaya.position.lerpVectors(walking.from, walking.to, k); if (k >= 1) { const res = walking.res; walking = null; play('repos', { fade: 0.2 }); res(); } }
  if (spin) { spin.t += dt; const k = Math.min(1, spin.t / spin.dur); soumaya.rotation.y = spin.r0 + spin.amount * (k * k * (3 - 2 * k)); }
  if (mixer) mixer.update(dt);
  // fondu de la pose d'équilibre
  const target = poseEquilibre > 0 ? 1 : 0; eqW += (target - eqW) * Math.min(1, dt * 4); if (poseEquilibre === 0 && eqW < 0.01) eqW = 0; applyEquilibre(eqW);
  if (muezza) { const base = 0; if (hopT > 0) { hopT -= dt; muezza.position.y = Math.abs(Math.sin(hopT * 10)) * 0.35; } else muezza.position.y = base; muezza.rotation.y = Math.atan2(soumaya ? soumaya.position.x - muezza.position.x : 0, soumaya ? soumaya.position.z - muezza.position.z : 1); }
  if (soumaya) { camT.lerp(new THREE.Vector3(soumaya.position.x, 0.85, soumaya.position.z), Math.min(1, dt * 2.5));
    if (!drag && T - lastDrag > 4) { const want = soumaya.rotation.y + (walking ? 1.9 : 0.5); let d = want - az; d = Math.atan2(Math.sin(d), Math.cos(d)); az += d * Math.min(1, dt * (walking ? 1.2 : 1.8)); } }
  cam.position.set(camT.x + Math.sin(az) * Math.cos(el) * dist, camT.y + Math.sin(el) * dist, camT.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(camT);
  r.render(scene, cam);
}
build().then(() => { $('#load').remove(); showBuilder(); say('Bienvenue à la Gym Academy ! Compose ton enchaînement 🤸‍♀️', 3500); }).catch((e) => { console.error(e); $('#load').textContent = 'Oups, la salle n\u2019a pas pu se charger.'; });
loop();
window.__gym = { MOVES, acts: () => Object.keys(acts), perform: (c) => { chosen = c; perform(); }, eq: (v) => { poseEquilibre = v; } };

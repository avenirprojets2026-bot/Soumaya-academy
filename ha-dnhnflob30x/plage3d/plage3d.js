// La Plage Enchantée de Hajar — Les Sept Secrets de l'Océan (3D, Three.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

const A3D = '../../aventure-3d/models/';
const $ = (s) => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const eur = (c) => (c % 100 ? Math.floor(c / 100) + ',' + String(c % 100).padStart(2, '0') : String(c / 100)) + ' €';

// ---------- son ----------
let AC = null;
function tone(f = 880, d = 0.12, type = 'triangle', v = 0.16) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} }
const yay = () => { tone(784, 0.12); setTimeout(() => tone(988, 0.12), 110); setTimeout(() => tone(1318, 0.25), 220); };
const oops = () => tone(220, 0.25, 'sine', 0.2);
let vCur = null;
function voix(n) { try { if (vCur) vCur.pause(); vCur = new Audio('voix/' + n + '.mp3'); vCur.play().catch(() => {}); } catch (e) {} }
function fx(n = 14, x = innerWidth / 2, y = innerHeight / 2, set = ['✨', '⭐', '💜', '🐚']) { for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'fx'; s.textContent = set[i % set.length]; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', rnd(-200, 200) + 'px'); s.style.setProperty('--dy', rnd(-220, 120) + 'px'); document.body.append(s); setTimeout(() => s.remove(), 1350); } }
let sayT = 0;
function say(t, ms = 3200) { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), ms); }

// ---------- sauvegarde des perles ----------
const SK = 'hajar-plage3d';
const save = (() => { try { return JSON.parse(localStorage.getItem(SK)) || { p: {} }; } catch (e) { return { p: {} }; } })();
const PERLES = ['chateau', 'porte', 'toboggan', 'gaufres', 'train', 'coquillages', 'crabe'];
function showPerles() { $('#perles').textContent = PERLES.map((k) => (save.p[k] ? '🦪' : '⚪')).join(''); if (window.__updArc) window.__updArc(); }
function gagne(k) { if (!save.p[k]) { save.p[k] = 1; try { localStorage.setItem(SK, JSON.stringify(save)); } catch (e) {} } showPerles(); fx(24, innerWidth / 2, innerHeight * 0.4, ['🦪', '✨', '⭐', '💖']); yay(); if (PERLES.every((x) => save.p[x])) setTimeout(finale, 1500); }

// ---------- rendu ----------
const canvas = $('#c');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(innerWidth, innerHeight);
r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfeaff, 60, 170);
const cam = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 400);
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); r.setSize(innerWidth, innerHeight); });
scene.add(new THREE.HemisphereLight(0xdff2ff, 0xf3d8a8, 1.5));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.position.set(18, 30, 14); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 }); sun.shadow.bias = -0.0006;
scene.add(sun, sun.target);

// ciel peint (panorama) sur un grand cylindre
const tl = new THREE.TextureLoader();
{
  const t = tl.load('fond.webp'); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.CylinderGeometry(150, 150, 120, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76);
  const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false });
  const sky = new THREE.Mesh(g, m); sky.position.set(0, 42, 0); sky.renderOrder = -2; scene.add(sky);
  scene.background = new THREE.Color(0x9fd6ff);
}

// sable (texture faite au code)
function sandTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f3d49a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? 'rgba(255,240,205,.5)' : v < 0.85 ? 'rgba(214,170,105,.35)' : 'rgba(255,255,255,.6)'; g.fillRect(Math.random() * 512, Math.random() * 512, 1.6, 1.6); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(205,160,95,.18)'; g.lineWidth = 2; g.beginPath(); const y = Math.random() * 512; g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 26); t.anisotropy = 4; return t;
}
const sand = new THREE.Mesh(new THREE.PlaneGeometry(140, 90, 1, 1), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 0.95 }));
sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, 18); sand.receiveShadow = true; scene.add(sand);

// mer animée
const seaU = { t: { value: 0 } };
const seaMat = new THREE.MeshStandardMaterial({ color: 0x3fc3e8, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.96 });
seaMat.onBeforeCompile = (sh) => {
  sh.uniforms.t = seaU.t;
  sh.vertexShader = 'uniform float t;\nvarying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vec4 w0 = modelMatrix * vec4(transformed,1.0);
    transformed.z += sin(w0.x*0.35 + t*1.3)*0.12 + cos(w0.z*0.5 + t*1.1)*0.1;
    vW = (modelMatrix * vec4(transformed,1.0)).xyz;`);
  sh.fragmentShader = 'uniform float t;\nvarying vec3 vW;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float shore = smoothstep(-26.0, -20.0, vW.z);
    vec3 deep = vec3(0.10,0.48,0.78), lag = vec3(0.35,0.86,0.92);
    diffuseColor.rgb = mix(deep, lag, smoothstep(-90.0, -22.0, vW.z));
    float foam = smoothstep(0.82, 1.0, sin(vW.z*2.2 - t*2.4 + sin(vW.x*0.3)*1.5)) * shore;
    float spark = pow(max(0.0, sin(vW.x*3.1+t*2.0)*sin(vW.z*2.7-t*1.7)), 18.0);
    diffuseColor.rgb += foam*0.75 + spark*0.6;`);
};
const sea = new THREE.Mesh(new THREE.PlaneGeometry(320, 160, 160, 60), seaMat);
sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.04, -100); scene.add(sea);
// bande d'écume sur le rivage
const foam = new THREE.Mesh(new THREE.PlaneGeometry(140, 2.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.02, -20.5); scene.add(foam);
// sable mouillé brillant au bord de l'eau
{ const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(140, 4.2), new THREE.MeshStandardMaterial({ color: 0xc99a5e, roughness: 0.22, metalness: 0.15, transparent: true, alphaMap: new THREE.CanvasTexture(c), depthWrite: false }));
  wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.012, -19.1); wet.receiveShadow = true; scene.add(wet); }
const foam2 = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }));
foam2.rotation.x = -Math.PI / 2; foam2.position.set(0, 0.03, -19.6); scene.add(foam2);
// mouettes
const gulls = []; { const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.18), wm), wr = wl.clone(); wl.geometry = wl.geometry.clone(); wl.geometry.translate(-0.45, 0, 0); wr.geometry = wr.geometry.clone(); wr.geometry.translate(0.45, 0, 0); g.add(wl, wr); g.userData = { wl, wr, r: rnd(14, 26), h: rnd(10, 15), sp: rnd(0.12, 0.22) * (i % 2 ? 1 : -1), a: rnd(0, 6.28), cz: rnd(-30, -18) }; scene.add(g); gulls.push(g); } }

// ---------- chargement ----------
const loader = new GLTFLoader();
const glb = (u) => new Promise((res) => loader.load(u, res, undefined, () => res(null)));
async function b64(u) { try { const t = (await (await fetch(u)).text()).trim(); const bin = atob(t); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return await new Promise((res) => loader.parse(b.buffer, '', res, () => res(null))); } catch (e) { return null; } }
function fit(obj, h, opts = {}) {
  const box = new THREE.Box3().setFromObject(obj), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const k = opts.w ? opts.w / Math.max(sz.x, sz.z) : h / sz.y;
  const g = new THREE.Group(); obj.position.set(-c.x, -box.min.y, -c.z); g.add(obj); g.scale.setScalar(k);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = opts.shadow !== false; o.receiveShadow = true; } });
  return g;
}
let nLoaded = 0, nTotal = 0;
async function load(name, h, opts) { nTotal++; const g = await glb('models/' + name + '.glb'); nLoaded++; $('#lprog').textContent = nLoaded + ' / ' + nTotal; return g ? fit(g.scene, h, opts) : null; }

const W = {}; // objets du monde
const zones = []; // zones d'activité
let hajar, mixer, acts = {}, curAct = null, muezza, crab, train, trainPath, shells = [], towers = [];
const OBS = []; // obstacles : {box:[x0,z0,x1,z1]} ou {c:[x,z,r]}
function obsBox(o, k = 0.82) { if (!o) return; const ry = o.rotation.y; o.rotation.y = 0; o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); o.rotation.y = ry; o.updateMatrixWorld(true); const cx = (b.min.x + b.max.x) / 2 - o.position.x, cz = (b.min.z + b.max.z) / 2 - o.position.z; const c = Math.cos(ry), sn = Math.sin(ry); OBS.push({ ob: [o.position.x + cx * c + cz * sn, o.position.z - cx * sn + cz * c, (b.max.x - b.min.x) / 2 * k, (b.max.z - b.min.z) / 2 * k, ry] }); }
function obsC(x, z, r) { OBS.push({ c: [x, z, r] }); }
function collide(p) { const R = 0.32; for (const o of OBS) { if (o.c) { const [x, z, r] = o.c, dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = r + R; if (d < m && d > 1e-4) { p.x = x + dx / d * m; p.z = z + dz / d * m; } } else if (o.ob) { const [cx, cz, hx, hz, ry] = o.ob, c = Math.cos(ry), sn = Math.sin(ry), dx = p.x - cx, dz = p.z - cz; let lx = dx * c - dz * sn, lz = dx * sn + dz * c; const ex = hx + R, ez = hz + R; if (Math.abs(lx) < ex && Math.abs(lz) < ez) { if (ex - Math.abs(lx) < ez - Math.abs(lz)) lx = Math.sign(lx || 1) * ex; else lz = Math.sign(lz || 1) * ez; p.x = cx + lx * c + lz * sn; p.z = cz - lx * sn + lz * c; } } else { const [x0, z0, x1, z1] = o.box; if (p.x > x0 - R && p.x < x1 + R && p.z > z0 - R && p.z < z1 + R) { const l = p.x - (x0 - R), r_ = (x1 + R) - p.x, t = p.z - (z0 - R), b = (z1 + R) - p.z, mn = Math.min(l, r_, t, b); if (mn === l) p.x = x0 - R; else if (mn === r_) p.x = x1 + R; else if (mn === t) p.z = z0 - R; else p.z = z1 + R; } } } }
const P = new THREE.Vector3(0, 0, 10), vel = new THREE.Vector3(); let face = Math.PI, busy = false, riding = false;

function play(name, fade = 0.25) { const a = acts[name]; if (!a || curAct === a) return; a.reset().fadeIn(fade).play(); if (a.userData && a.userData.freeze != null) { a.time = a.userData.freeze; a.paused = true; } if (curAct) curAct.fadeOut(fade); curAct = a; }
function normClip(c) { c.tracks = c.tracks.filter((t) => !t.name.endsWith('.position') || /hips/i.test(t.name)); c.tracks.forEach((t) => { if (t.name.endsWith('.position')) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } } }); return c; }

// ---------- décor procédural : rochers, fleurs, étoiles de mer ----------
function decor() {
  const rockM = new THREE.MeshStandardMaterial({ color: 0xb8a48a, roughness: 0.9, flatShading: true });
  [[-26, -19.2, 1.9], [-23, -20, 1.1], [-29, -17.5, 1.3], [27, -18.6, 1.7], [23.5, -19.6, 1.0], [30, -16.5, 1.2]].forEach(([x, z, s]) => { const g = new THREE.DodecahedronGeometry(s, 1); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * rnd(0.85, 1.15), a.getY(i) * rnd(0.6, 0.9), a.getZ(i) * rnd(0.85, 1.15)); g.computeVertexNormals(); const m = new THREE.Mesh(g, rockM); m.position.set(x, s * 0.3, z); m.rotation.y = rnd(0, 6); m.castShadow = m.receiveShadow = true; scene.add(m); obsC(x, z, s * 0.85); });
  const leafM = new THREE.MeshStandardMaterial({ color: 0x4f9a45, roughness: 0.8 }); const cols = [0xff8fc8, 0xc68cff, 0xffffff, 0xffc94d, 0xff6fa0];
  [[14.5, -5], [19.5, -4.5], [-24.5, 11.5], [22.5, 15.5], [-28.5, -8.5], [26.5, -2.5], [-10.5, 21], [12.5, 23], [-16, -9], [7, 13]].forEach(([x, z]) => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(0.3, 0.5), 0), leafM); b.position.set(rnd(-0.6, 0.6), 0.25, rnd(-0.6, 0.6)); b.castShadow = true; g.add(b); } for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: pick(cols), emissive: 0x221122, roughness: 0.5 })); f.position.set(rnd(-0.7, 0.7), rnd(0.45, 0.75), rnd(-0.7, 0.7)); g.add(f); } g.position.set(x, 0, z); scene.add(g); });
  // étoiles de mer qui gigotent quand on les touche
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.16 : 0.42; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2 });
  W.stars = [[-7, 6], [5, 2], [15, -12], [-19, 0], [9, 16]].map(([x, z], i) => { const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: [0xff8a4c, 0xff6f8a, 0xffb347][i % 3], roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.rotation.z = rnd(0, 6); m.position.set(x, 0.05, z); m.castShadow = true; m.userData.w = 0; scene.add(m); return m; });
  // les 7 perles dans le ciel, au-dessus du Palais des Marées
  const arc = new THREE.Group(); arc.position.set(0, 26, -128); W.arcP = [];
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.9; const m = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshStandardMaterial({ color: 0xbdb6cc, roughness: 0.3, transparent: true, opacity: 0.55, fog: false })); m.position.set(Math.sin(a) * 30, Math.cos(a) * 11, 0); arc.add(m); W.arcP.push(m); }
  scene.add(arc); W.arc = arc;
  window.__updArc = () => W.arcP.forEach((m, i) => { const on = !!save.p[PERLES[i]]; m.material.color.set(on ? 0xffffff : 0xbdb6cc); m.material.emissive = new THREE.Color(on ? 0xfff0ff : 0x000000); m.material.emissiveIntensity = on ? 0.9 : 0; m.material.opacity = on ? 1 : 0.55; });
  window.__updArc();
}

async function build() {
  const L = await Promise.all([
    load('chateau', 3.9), load('gaufrerie', 3.6), load('train', 2.0), load('piscine', 0, { w: 8.5 }), load('cabines', 3.4),
    load('parasol', 2.9), load('crabe', 0.42), load('coquillages', 0.4), load('palmier', 6),
  ]);
  const [chateau, gauf, trainM, pisc, cab, para, crabM, coq, palm] = L;
  if (chateau) { chateau.position.set(-5, 0, -6); scene.add(chateau); W.chateau = chateau; obsBox(chateau, 0.75); }
  if (gauf) { gauf.position.set(11, 0, 1); gauf.rotation.y = -0.7; scene.add(gauf); W.gauf = gauf; obsBox(gauf, 0.7); }
  if (pisc) { pisc.position.set(-14, 0, 5); pisc.rotation.y = 0.5; scene.add(pisc); W.pisc = pisc; obsBox(pisc, 0.78); }
  if (cab) { cab.position.set(17, 0, -8); cab.rotation.y = -1.0; scene.add(cab); obsBox(cab, 0.78); }
  if (para) [[4, -3, 0.3], [-2, 9, -0.4], [20, 6, 1.0], [-22, -6, 0.2]].forEach(([x, z, ry], i) => { const p = i ? para.clone(true) : para; p.position.set(x, 0, z); p.rotation.y = ry; scene.add(p); obsBox(p, 0.55); (W.paras = W.paras || []).push(p); });
  if (palm) [[-26, 10], [24, 14], [-30, -10], [28, -4], [-12, 20], [14, 22]].forEach(([x, z], i) => { const p = i ? palm.clone(true) : palm; p.position.set(x, 0, z); p.rotation.y = rnd(0, 6.28); p.scale.multiplyScalar(rnd(0.85, 1.15)); scene.add(p); obsC(x, z, 0.9); W.palms = (W.palms || []).concat(p); });
  if (coq) [[2, 4], [-9, 1], [7, -9], [-3, 13], [13, 9], [-17, -4]].forEach(([x, z], i) => { const s = i ? coq.clone(true) : coq; s.position.set(x, 0, z); s.rotation.y = rnd(0, 6.28); scene.add(s); shells.push({ o: s, got: false }); });
  if (crabM) { crab = crabM; crab.position.set(3, 0, -14); scene.add(crab); }
  decor();
  // rails du petit train le long de la mer
  trainPath = new THREE.CatmullRomCurve3([new THREE.Vector3(-34, 0, -16), new THREE.Vector3(-10, 0, -17), new THREE.Vector3(10, 0, -16.5), new THREE.Vector3(34, 0, -15)]);
  { const pts = trainPath.getSpacedPoints(120); const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.06, 6), new THREE.MeshStandardMaterial({ color: 0x9a7a5a, metalness: 0.5, roughness: 0.4 })); rail.position.y = 0.06; scene.add(rail); const r2 = rail.clone(); r2.position.z = 0.9; scene.add(r2); }
  if (trainM) { train = trainM; trainM.userData.u = 0.06; placeTrain(0.06); scene.add(trainM); }
  // gare : horloge
  { const g = new THREE.Group(); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 10), new THREE.MeshStandardMaterial({ color: 0x8a6ab0, metalness: 0.4 })); post.position.y = 1.3; g.add(post);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#8a5ac0'; x.stroke(); x.fillStyle = '#3b1f5c'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let h = 1; h <= 12; h++) { const a = h / 12 * Math.PI * 2; x.fillText(h, 128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); }
    const face_ = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); face_.position.set(0, 2.75, 0.05); g.add(face_);
    const hand = (len, w) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.02), new THREE.MeshBasicMaterial({ color: 0x3b1f5c })); m.geometry.translate(0, len / 2, 0); m.position.set(0, 2.75, 0.07); g.add(m); return m; };
    W.hh = hand(0.24, 0.05); W.mh = hand(0.36, 0.03); g.position.set(-1, 0, -13.2); scene.add(g); W.clock = g; obsC(-1, -13.2, 0.3); setClock(10, 0); }

  // Hajar (même modèle que le dressing et le jeu 3D)
  const gh = await b64(A3D + 'hajar.glb.b64.txt');
  if (gh) {
    const m = gh.scene; const box = new THREE.Box3().setFromObject(m); m.scale.setScalar(1.25 / (box.max.y - box.min.y)); m.position.y = -box.min.y * m.scale.x;
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    hajar = new THREE.Group(); hajar.add(m); scene.add(hajar); mixer = new THREE.AnimationMixer(m);
    if (gh.animations[0]) acts.run = mixer.clipAction(normClip(gh.animations[0]));
    const am = await glb('models/hajar_marche.glb'); if (am && am.animations[0]) acts.marche = mixer.clipAction(normClip(am.animations[0]));
    const w = await b64(A3D + 'hajar_win.anim.b64.txt');
    if (w && w.animations[0]) { const wc = normClip(w.animations[0]); acts.win = mixer.clipAction(wc); acts.win.setLoop(THREE.LoopOnce, 1); acts.win.clampWhenFinished = true;
      acts.repos = mixer.clipAction(wc.clone()); acts.repos.userData = { freeze: 0.02 }; }
    const ar = await glb('models/hajar_repos.glb'); if (ar && ar.animations[0]) acts.repos = mixer.clipAction(normClip(ar.animations[0]));
    const as = await glb('models/hajar_assis.glb'); if (as && as.animations[0]) acts.assis = mixer.clipAction(normClip(as.animations[0]));
    const sl = acts.assis ? null : await b64(A3D + 'hajar_slide.anim.b64.txt');
    if (sl && sl.animations[0]) { const c = normClip(sl.animations[0]); acts.assis = mixer.clipAction(c); acts.assis.userData = { freeze: c.duration * 0.45 }; }
    play(acts.repos ? 'repos' : 'run');
  }
  const gm = await b64(A3D + 'muezza_bengal.glb.b64.txt');
  if (gm) { muezza = fit(gm.scene, 0.42); muezza.position.set(1.2, 0, 11); scene.add(muezza); }

  // zones d'activité
  zones.push(
    { id: 'chateau', at: new THREE.Vector3(-5, 0, -2.6), r: 3.2, lab: '🏰 Construire le château', go: actChateau },
    { id: 'porte', at: new THREE.Vector3(-5, 0, -3.3), r: 2.2, lab: '🚪 Entrer dans le château', go: actPorte, need: 'chateau' },
    { id: 'toboggan', at: new THREE.Vector3(-12, 0, 2.5), r: 3.4, lab: '🛝 Glisser dans la piscine', go: actToboggan },
    { id: 'gaufres', at: new THREE.Vector3(9.4, 0, 2.6), r: 3, lab: '🧇 Tenir la gaufrerie', go: actGaufres },
    { id: 'train', at: new THREE.Vector3(-1, 0, -12.2), r: 3, lab: '🚂 Prendre le petit train', go: actTrain },
    { id: 'crabe', at: new THREE.Vector3(3, 0, -12.6), r: 2.6, lab: '🦀 Suivre le crabe', go: actCrabe, dyn: () => crab && crab.position },
  );
  showPerles();
}
function placeTrain(u) { if (!train) return; const p = trainPath.getPointAt(Math.min(0.999, Math.max(0, u))), t = trainPath.getTangentAt(Math.min(0.999, Math.max(0, u))); train.position.set(p.x, 0.08, p.z + 0.45); train.rotation.y = Math.atan2(t.x, t.z) - Math.PI / 2; }
function setClock(h, m) { if (!W.hh) return; W.hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; W.mh.rotation.z = -m / 60 * Math.PI * 2; }

// ---------- commandes : joystick + toucher le sable ----------
const joy = $('#joy'), knob = joy.querySelector('i'); let jv = { x: 0, y: 0 }, jid = null, target = null;
joy.addEventListener('pointerdown', (e) => { jid = e.pointerId; joy.setPointerCapture(jid); moveJ(e); });
joy.addEventListener('pointermove', (e) => { if (e.pointerId === jid) moveJ(e); });
const endJ = () => { jid = null; jv = { x: 0, y: 0 }; knob.style.transform = ''; };
joy.addEventListener('pointerup', endJ); joy.addEventListener('pointercancel', endJ);
function moveJ(e) { const b = joy.getBoundingClientRect(); let x = (e.clientX - b.left - b.width / 2) / (b.width / 2), y = (e.clientY - b.top - b.height / 2) / (b.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } jv = { x, y }; knob.style.transform = `translate(${x * 38}px,${y * 38}px)`; target = null; }
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
// caméra orbitale : glisser un doigt = tourner, pincer / molette = zoomer ; toucher = marcher ou faire réagir
let camYaw = 0, camDist = 8.2, camOv = null; const ptrs = new Map(); let pinch0 = 0, dist0 = 8.2, tap0 = null;
canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) tap0 = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
  if (ptrs.size === 2) { const [p1, p2] = [...ptrs.values()]; pinch0 = Math.hypot(p1.x - p2.x, p1.y - p2.y); dist0 = camDist; if (tap0) tap0.moved = true; } });
canvas.addEventListener('pointermove', (e) => { const q = ptrs.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x; q.x = e.clientX; q.y = e.clientY;
  if (ptrs.size === 2) { const [p1, p2] = [...ptrs.values()]; const d = Math.hypot(p1.x - p2.x, p1.y - p2.y); if (pinch0) camDist = Math.max(4.5, Math.min(13, dist0 * pinch0 / d)); return; }
  if (tap0 && Math.hypot(e.clientX - tap0.x, e.clientY - tap0.y) > 12) tap0.moved = true;
  if (tap0 && tap0.moved) camYaw -= dx * 0.008; });
const endP = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0;
  if (ptrs.size === 0 && tap0 && !tap0.moved && performance.now() - tap0.t < 500) doTap(e.clientX, e.clientY); if (ptrs.size === 0) tap0 = null; };
canvas.addEventListener('pointerup', endP); canvas.addEventListener('pointercancel', endP);
canvas.addEventListener('wheel', (e) => { camDist = Math.max(4.5, Math.min(13, camDist * (e.deltaY > 0 ? 1.08 : 0.93))); e.preventDefault(); }, { passive: false });
const hitAny = (objs) => { for (const o of objs) if (o && ray.intersectObject(o, true).length) return o; return null; };
function doTap(cx, cy) { if (busy) return; ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam);
  for (const s of shells) if (!s.got && ray.intersectObject(s.o, true).length) { if (s.o.position.distanceTo(P) < 4) { pickShell(s); return; } target = s.o.position.clone(); return; }
  if (crab && ray.intersectObject(crab, true).length) { crabWalk = (Math.random() < 0.5 ? -1 : 1) * 1.4; tone(1200, 0.06); setTimeout(() => tone(1400, 0.06), 90); sparkleAt(crab.position, 8, 0xffa060); return; }
  let o = hitAny(W.stars || []); if (o) { o.userData.w = 1.2; tone(880, 0.1, 'sine'); setTimeout(() => tone(1100, 0.12, 'sine'), 100); sparkleAt(o.position, 10); return; }
  o = hitAny(W.paras || []); if (o) { o.userData.spin = 9; tone(500, 0.3, 'sine', 0.08); return; }
  o = hitAny(W.palms || []); if (o) { o.userData.shake = 1; tone(300, 0.2, 'triangle', 0.08); return; }
  if (muezza && ray.intersectObject(muezza, true).length) { hop(muezza); tone(1200, 0.08); setTimeout(() => tone(900, 0.15), 80); say('Miaou ! 🐱', 1200); return; }
  if (hajar && ray.intersectObject(hajar, true).length) { play('win'); say('Coucou ! 👋', 1300); setTimeout(() => { if (!busy) play('repos'); }, 1800); return; }
  const hs = ray.intersectObject(sea)[0]; if (hs && hs.point.z < -20) { splash(hs.point.clone().setY(0.1)); return; }
  const h = ray.intersectObject(sand)[0]; if (h) { target = h.point.clone(); target.y = 0; } }
const keys = {}; addEventListener('keydown', (e) => { keys[e.key] = 1; }); addEventListener('keyup', (e) => { keys[e.key] = 0; });

// ---------- panneau d'activité ----------
const panel = $('#panel'), box = $('#box');
function open(html) { box.innerHTML = html; panel.classList.add('on'); busy = true; }
function close() { panel.classList.remove('on'); busy = false; }
function choices(title, q, opts, good, onOk, extra = '') {
  open(`<h2>${title}</h2>${extra}<div class="q">${q}</div><div class="row">${opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div><button class="btn" id="cl">Plus tard</button>`);
  box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (opts[i] === good) { yay(); onOk(); } else { oops(); b.classList.add('no'); b.disabled = true; } });
  $('#cl').onclick = close;
}

// 1. château de sable : un calcul P2 = une tour ; 3 tours → la porte, le coffre et la perle
let chRound = 0;
const LVS = [['p2', 'P2'], ['p2a', 'P2 avancé'], ['pre', 'Pré-P3']]; if (!save.lv) save.lv = 'p2a';
const RI = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function genQ(lv) {
  const t = pick(['a', 'b', 'c']);
  if (lv === 'p2') {
    if (t === 'a') { const a = RI(3, 9), b = RI(2, 9); return { q: `Hajar pose ${a} coquillages sur la tour, puis encore ${b}.`, e: `${a} + ${b}`, r: a + b, h: `Pars de ${a} et avance de ${b} sur tes doigts : ${a}… ${a + 1}, ${a + 2}…`, c: `${a} + ${b} = ${a + b}` }; }
    if (t === 'b') { const u = RI(1, 9); return { q: `Une tour a 10 coquillages. Muezza en ajoute ${u}.`, e: `10 + ${u}`, r: 10 + u, h: '10, c\u2019est 1 dizaine. Il suffit d\u2019ajouter les unités !', c: `10 + ${u} = ${10 + u} : 1 dizaine et ${u} unités.` }; }
    const a = RI(12, 19), b = RI(1, a - 10); return { q: `Il y a ${a} coquillages. Une vague en emporte ${b}.`, e: `${a} − ${b}`, r: a - b, h: `Recule de ${b} à partir de ${a}.`, c: `${a} − ${b} = ${a - b}` };
  }
  if (lv === 'p2a') {
    if (t === 'a') { const n = RI(2, 4), u = RI(1, 9); return { q: `Le château a ${n} tours. Chaque tour a 10 coquillages, et il en reste ${u} dans le seau.`, e: Array(n).fill('10').join(' + ') + ` + ${u}`, r: n * 10 + u, h: `Compte d\u2019abord les dizaines : ${Array.from({ length: n }, (_, i) => (i + 1) * 10).join(', ')}… puis ajoute ${u}.`, c: `${n} dizaines = ${n * 10}, et ${n * 10} + ${u} = ${n * 10 + u}.` }; }
    if (t === 'b') { const a1 = RI(1, 5), a2 = RI(1, 5), b1 = RI(1, 3), b2 = RI(1, 9 - a2); const a = a1 * 10 + a2, b = b1 * 10 + b2; return { q: `Hajar a ${a} coquillages. Muezza lui en apporte ${b}.`, e: `${a} + ${b}`, r: a + b, h: `Ajoute les dizaines ensemble (${a1 * 10} + ${b1 * 10}), puis les unités (${a2} + ${b2}).`, c: `${a1 * 10} + ${b1 * 10} = ${(a1 + b1) * 10} et ${a2} + ${b2} = ${a2 + b2}, donc ${a + b}.` }; }
    const a1 = RI(4, 9), a2 = RI(3, 9), b1 = RI(1, a1 - 1), b2 = RI(1, a2); const a = a1 * 10 + a2, b = b1 * 10 + b2; return { q: `Il y a ${a} coquillages. Hajar en utilise ${b} pour une tour.`, e: `${a} − ${b}`, r: a - b, h: `Enlève d\u2019abord les dizaines (${a} − ${b1 * 10}), puis les unités.`, c: `${a} − ${b1 * 10} = ${a - b1 * 10}, puis − ${b2} = ${a - b}.` };
  }
  if (t === 'a') { const k = pick([2, 5, 10]), n = RI(2, 6); return { q: `Hajar remplit ${n} seaux. Dans chaque seau, il y a ${k} coquillages.`, e: `${n} × ${k}`, r: n * k, h: `Compte de ${k} en ${k} : ${k}, ${2 * k}, ${3 * k}…`, c: `${n} × ${k} = ${n * k}` }; }
  if (t === 'b') { const a = RI(15, 48), b = RI(6, 9) + (a % 10 > 4 ? 0 : 3); const B = Math.min(b, 9); const bb = RI(1, 3) * 10 + B; return { q: `Hajar a ${a} coquillages. Elle en trouve encore ${bb}.`, e: `${a} + ${bb}`, r: a + bb, h: `Attention, les unités dépassent 10 ! ${a % 10} + ${B} = ${a % 10 + B}, on garde 1 dizaine de plus.`, c: `${a} + ${bb} = ${a + bb}` }; }
  const n = RI(3, 6), u = RI(1, 9); return { q: `Le château a ${n} tours de 10 coquillages et ${u} coquillages sur la porte.`, e: `${n} × 10 + ${u}`, r: n * 10 + u, h: `${n} × 10, c\u2019est ${n} dizaines.`, c: `${n} × 10 = ${n * 10}, et ${n * 10} + ${u} = ${n * 10 + u}.` };
}
function distract(r) { const sw = r > 9 && r % 10 && Math.floor(r / 10) < 10 ? (r % 10) * 10 + Math.floor(r / 10) : -1; const c = shuffle([sw, r + 10, r - 10, r + 1, r - 1, r + 2].filter((x) => x > 0 && x !== r)); return [...new Set(c)].slice(0, 2); }
function dire(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/−/g, ' moins ').replace(/×/g, ' fois ')); u.lang = 'fr-FR'; const v = speechSynthesis.getVoices().filter((x) => /^fr/i.test(x.lang)); if (v.length) u.voice = v.find((x) => /google/i.test(x.name)) || v[0]; u.rate = 0.92; speechSynthesis.speak(u); } catch (e) {} }
function actChateau() {
  if (chRound >= 3) { pearlSequence(); return; }
  if (chRound === 0 && towers.length) { towers.forEach((g) => scene.remove(g)); towers.length = 0; }
  const Q = genQ(save.lv), opts = shuffle([Q.r, ...distract(Q.r)]); let tries = 0;
  open(`<h2>🏰 Le château de sable — tour ${chRound + 1} / 3</h2>
    <div class="lvs">${LVS.map(([k, l]) => `<button data-lv="${k}" class="${k === save.lv ? 'on' : ''}">${l}</button>`).join('')}</div>
    <button class="listen" id="ls">🔊 Écouter</button>
    <div class="q">${Q.q}</div><div class="eq">🐚 ${Q.e} = ❓</div>
    <div class="row">${opts.map((o) => `<button class="opt shell" data-v="${o}">${o}</button>`).join('')}</div>
    <div id="hint"></div><button class="btn" id="cl">Plus tard</button>`);
  dire(Q.q + ' ' + Q.e + ' ?');
  $('#ls').onclick = () => dire(Q.q + ' ' + Q.e + ' ?');
  box.querySelectorAll('.lvs button').forEach((b) => b.onclick = () => { save.lv = b.dataset.lv; try { localStorage.setItem(SK, JSON.stringify(save)); } catch (e) {} close(); actChateau(); });
  $('#cl').onclick = close;
  box.querySelectorAll('.opt').forEach((b) => b.onclick = () => {
    if (+b.dataset.v === Q.r) { b.classList.add('good'); yay(); if (muezza) hop(muezza); setTimeout(() => { close(); chRound++; addTower(); play('win'); setTimeout(() => play('repos'), 1900);
        if (chRound < 3) say(`Bravo ! Une nouvelle tour 🏰 Encore ${3 - chRound} !`); else { say('Le château est fini ! La porte secrète s\u2019ouvre… ✨', 3000); setTimeout(pearlSequence, 1600); } }, 650); return; }
    oops(); b.classList.add('no'); b.disabled = true; tries++;
    if (tries === 1) { $('#hint').innerHTML = `<div class="hintbox">⭐ <b>Indice :</b> ${Q.h}</div>`; dire('Indice. ' + Q.h); }
    else { box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; if (+x.dataset.v === Q.r) x.classList.add('good'); }); $('#hint').innerHTML = `<div class="hintbox corr">✏️ <b>Correction :</b> ${Q.c}</div><button class="btn y" id="again">J\u2019ai compris, on recommence ! 💪</button>`; dire('Regarde bien. ' + Q.c); $('#again').onclick = () => { close(); actChateau(); }; }
  });
}
const tween = (ms, f) => new Promise((res) => { const t0 = performance.now(); const st = () => { const k = Math.min(1, (performance.now() - t0) / ms); f(k); k < 1 ? requestAnimationFrame(st) : res(); }; st(); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let pearlDone = false;
async function pearlSequence() {
  if (pearlDone || !W.chateau) return; pearlDone = true; busy = true; target = null; play('repos');
  P.set(-5, 0, -1.6); face = Math.PI;
  camOv = { pos: new THREE.Vector3(-2.2, 2.6, 1.6), look: new THREE.Vector3(-5, 0.8, -3.6) };
  glowDoor(); await wait(900);
  // le coffre
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.7 }), gold = new THREE.MeshStandardMaterial({ color: 0xffcf5a, metalness: 0.7, roughness: 0.3 });
  const chest = new THREE.Group(); const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 0.46), wood); base.position.y = 0.18; const band = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 0.48), gold); band.position.y = 0.3;
  const lid = new THREE.Group(); lid.position.set(0, 0.36, -0.23); const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.7, 16, 1, false, 0, Math.PI), wood); lm.rotation.z = Math.PI / 2; lm.position.z = 0.23; lid.add(lm);
  chest.add(base, band, lid); chest.traverse((o) => { if (o.isMesh) o.castShadow = true; }); chest.position.set(-5, 0, -3.3); chest.scale.setScalar(0.01); scene.add(chest);
  tone(520, 0.2); await tween(600, (k) => chest.scale.setScalar(Math.max(0.01, 1 - Math.pow(1 - k, 3))));
  await wait(300); tone(660, 0.3, 'sine'); await tween(800, (k) => { lid.rotation.x = -1.9 * k; });
  // la perle s'élève
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0ff, emissiveIntensity: 0.7, roughness: 0.12, metalness: 0.1 }));
  const pl = new THREE.PointLight(0xfff0ff, 5, 5); pearl.add(pl); pearl.position.set(-5, 0.35, -3.3); scene.add(pearl);
  [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.12), i * 180));
  await tween(1600, (k) => { pearl.position.y = 0.35 + 1.5 * (1 - Math.pow(1 - k, 2)); pearl.rotation.y = k * 6; if (Math.random() < 0.3) sparkleAt(pearl.position, 2, 0xfff6ff); });
  sparkleAt(pearl.position, 30); await wait(400);
  // elle vole jusqu'au compteur
  const v = pearl.position.clone().project(cam), sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; scene.remove(pearl);
  const dom = document.createElement('div'); dom.className = 'flyp'; document.body.append(dom); const tr = $('#perles').getBoundingClientRect(); const ex = tr.left + 14, ey = tr.top + tr.height / 2;
  await tween(1100, (k) => { const e = k * k * (3 - 2 * k); dom.style.left = sx + (ex - sx) * e + 'px'; dom.style.top = sy + (ey - sy) * e - Math.sin(k * Math.PI) * 80 + 'px'; dom.style.transform = `translate(-50%,-50%) scale(${1.4 - 0.7 * k})`; });
  dom.remove(); gagne('chateau'); play('win'); if (muezza) hop(muezza); camOv = null; say('Bravo Hajar ! La perle du château ! 🦪 — Miaou 🐱', 3000); await wait(2600);
  // plan sur l'horizon : les perles dans le ciel
  const n = PERLES.filter((k) => save.p[k]).length;
  camOv = { pos: new THREE.Vector3(P.x, 3, P.z + 4), look: new THREE.Vector3(0, 22, -128) }; play('repos');
  say(`${n} perle${n > 1 ? 's' : ''} sur 7 ✨ Le Palais des Marées se réveille…`, 3400); await wait(3600);
  camOv = null; busy = false; say('La porte secrète du château brille… Va voir ! 🚪', 3000);
  chRound = 0; pearlDone = false;
}
function addTower() { if (!W.chateau) return; const i = towers.length; const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ map: sand.material.map, color: 0xf0b866, roughness: 0.9 });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.4, 14), mat); cyl.position.y = 0.7; const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 14), mat); cone.position.y = 1.8;
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshStandardMaterial({ color: 0xa05ee0, side: THREE.DoubleSide })); flag.position.set(0.2, 2.45, 0); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6), new THREE.MeshStandardMaterial({ color: 0x6a4a2a })); pole.position.y = 2.35;
  g.add(cyl, cone, flag, pole); g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.position.set(-5 + [-4.6, 4.6, -6.2][i % 3], 0, -6 + [0.6, 0.6, -1.4][i % 3]); if (i < 3) obsC(g.position.x, g.position.z, 0.6); g.scale.setScalar(0.01); g.userData.grow = 0; scene.add(g); towers.push(g); sparkleAt(g.position); }
let doorGlow = null;
function glowDoor() { if (!W.chateau || doorGlow) return; doorGlow = new THREE.PointLight(0xffd76b, 6, 6); doorGlow.position.set(-5, 0.9, -4.2); scene.add(doorGlow); const s = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.85 })); s.position.set(-5, 0.7, -4.25); scene.add(s); W.doorDisc = s; }

// 2. porte secrète : gauche / droite
function actPorte() {
  const items = [['🗺️', 'la carte'], ['💎', 'le trésor'], ['🕯️', 'la bougie']]; const L = shuffle(items);
  const ask = pick([0, 2]); const good = ask === 0 ? 'À gauche' : 'À droite';
  choices('🚪 La salle secrète', `Dans la salle : <span class="big">${L.map((x) => x[0]).join('  ')}</span><br>Où est ${L[ask][1]} ?`, ['À gauche', 'Au milieu', 'À droite'], good, () => { close(); gagne('porte'); say('Tu as trouvé le secret du château ! 🦪'); });
}

// 3. toboggan + bouées numérotées (compter de 2 en 2)
function actToboggan() {
  busy = true; say('Wiiii ! 🛝', 2200); const start = new THREE.Vector3(-15.8, 2.6, 3.4), end = new THREE.Vector3(-12.6, 0.15, 6.6);
  let t = 0; const tick = () => { t += 0.016 / 1.6; const k = Math.min(1, t); P.lerpVectors(start, end, k); P.y = start.y * (1 - k) * (1 - k); if (k < 1) requestAnimationFrame(tick); else { splash(end); P.y = 0; setTimeout(buoys, 700); } };
  P.copy(start); play('assis'); tick();
}
function buoys() {
  const n0 = pick([2, 4]), seq = [n0, n0 + 2, n0 + 4, n0 + 6]; let k = 0;
  const draw = () => { const opts = shuffle([...new Set([seq[k], seq[k] + 1, seq[k] - 1, seq[k] + 3])]).slice(0, 3); if (!opts.includes(seq[k])) opts[0] = seq[k];
    choices('🛟 Le parcours de bouées', `Saute de bouée en bouée en comptant de 2 en 2 !<br><span class="big">${seq.slice(0, k).join(' → ') || '…'} → ❓</span>`, shuffle(opts).map((x) => '🛟 ' + x), '🛟 ' + seq[k], () => { k++; if (k < seq.length) draw(); else { close(); play('repos'); gagne('toboggan'); say('Bravo, parcours réussi ! 🦪'); } }); };
  busy = false; draw();
}

// 4. gaufrerie : rendre la monnaie
function actGaufres() {
  const menu = [['🧇 Gaufre', 400], ['🍦 Glace', 300], ['🥞 Crêpe', 200], ['🧃 Jus', 100]];
  const a = pick(menu), b = pick(menu.filter((x) => x !== a)), tot = a[1] + b[1], paid = tot < 500 ? 500 : 1000, m = paid - tot;
  choices('🧇 La gaufrerie « Chez Hajar »', `Muezza commande ${a[0]} (${eur(a[1])}) et ${b[0]} (${eur(b[1])}).<br>Total : <b>${eur(tot)}</b>. Muezza paie avec <b>${eur(paid)}</b>.<br>Combien Hajar rend-elle ?`, shuffle([m, m + 100, m > 100 ? m - 100 : m + 200]).map(eur), eur(m), () => { close(); gagne('gaufres'); say('Merci et à bientôt ! — Miaou 🐱'); if (muezza) hop(muezza); });
}

// 5. petit train : lire l'heure puis balade
function clockSVG(h, mm) { const a = ((h % 12) + mm / 60) / 12 * 360, b = mm / 60 * 360; return `<svg viewBox="0 0 100 100" width="90" height="90"><circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#8a5ac0" stroke-width="5"/>${[...Array(12)].map((_, i) => `<text x="${50 + Math.sin((i + 1) / 12 * 6.283) * 34}" y="${54 + -Math.cos((i + 1) / 12 * 6.283) * 34}" font-size="10" text-anchor="middle" fill="#3b1f5c" font-weight="700">${i + 1}</text>`).join('')}<line x1="50" y1="50" x2="${50 + Math.sin(a * Math.PI / 180) * 22}" y2="${50 - Math.cos(a * Math.PI / 180) * 22}" stroke="#3b1f5c" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${50 + Math.sin(b * Math.PI / 180) * 32}" y2="${50 - Math.cos(b * Math.PI / 180) * 32}" stroke="#b0398a" stroke-width="3" stroke-linecap="round"/></svg>`; }
function actTrain() {
  const h = pick([2, 3, 4, 5, 9, 10, 11]), mm = pick([0, 30]); const lab = (x, y) => `${x} h${y ? ' 30' : ''}`;
  const opts = shuffle([[h, mm], [h, mm ? 0 : 30], [(h % 12) + 1, mm]]);
  open(`<h2>🚂 Le petit train</h2><div class="q">Le train part à <b>${lab(h, mm)}</b>.<br>Quelle horloge montre la bonne heure ?</div><div class="row">${opts.map((o, i) => `<button class="opt" data-i="${i}">${clockSVG(o[0], o[1])}</button>`).join('')}</div><button class="btn" id="cl">Plus tard</button>`);
  box.querySelectorAll('.opt').forEach((b) => b.onclick = () => { const o = opts[+b.dataset.i]; if (o[0] === h && o[1] === mm) { yay(); setClock(h, mm); close(); ride(); } else { oops(); b.classList.add('no'); b.disabled = true; } });
  $('#cl').onclick = close;
}
function ride() {
  if (!train) { gagne('train'); return; } busy = true; riding = true; say('Tchou tchou ! 🚂 En voiture !', 2500); tone(660, 0.3, 'square', 0.08);
  let u = 0.06; train.userData.u = u; play('assis');
  const tick = () => { u += 0.0016; placeTrain(u); const p = train.position; P.set(p.x, 0.55, p.z + 0.2); face = train.rotation.y + Math.PI / 2;
    if (muezza) muezza.position.set(p.x - 0.9, 0.6, p.z + 0.2);
    if (u < 0.94) requestAnimationFrame(tick); else { riding = false; busy = false; P.set(p.x - 1, 0, p.z + 2.5); play('repos'); gagne('train'); say('Quelle belle balade le long de la mer ! 🦪'); setTimeout(() => { placeTrain(0.06); }, 4000); } };
  tick();
}

// 6. coquillages : ramasser puis compter
let got = 0;
function pickShell(s) { s.got = true; got++; tone(1046 + got * 60, 0.15); sparkleAt(s.o.position); s.o.visible = false; say(`Coquillage ${got} / ${shells.length} 🐚`, 1500);
  if (got === shells.length && !save.p.coquillages) setTimeout(() => {
    const a = pick([2, 3]), b = shells.length - a;
    choices('🐚 Les coquillages', `Tu as ramassé <b>${a}</b> coquillages roses et <b>${b}</b> coquillages blancs.<br>Combien en tout ?`, shuffle([shells.length, shells.length - 1, shells.length + 1]), shells.length, () => { close(); gagne('coquillages'); say('Et dedans… une perle ! 🦪'); });
  }, 700); }

// 7. crabe : gauche / droite
function actCrabe() {
  const dir = pick(['gauche', 'droite']); const sign = dir === 'gauche' ? -1 : 1; crabWalk = sign * 1.6;
  setTimeout(() => choices('🦀 Le petit crabe', 'Regarde bien le crabe… il marche de côté !<br>Vers où va-t-il ?', ['⬅️ À gauche', 'À droite ➡️'], dir === 'gauche' ? '⬅️ À gauche' : 'À droite ➡️', () => { close(); gagne('crabe'); say('Muezza a essayé de le suivre… raté ! 😹'); if (muezza) hop(muezza); }), 1700);
}
let crabWalk = 0;

// ---------- effets ----------
const parts = [];
function sparkleAt(p, n = 26, col = 0xffe27a) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), new THREE.MeshBasicMaterial({ color: pick([col, 0xff9ff0, 0xffffff]) })); m.position.copy(p).add(new THREE.Vector3(rnd(-0.6, 0.6), rnd(0.3, 2), rnd(-0.6, 0.6))); m.userData.v = new THREE.Vector3(rnd(-1, 1), rnd(1, 3), rnd(-1, 1)); m.userData.life = 1; scene.add(m); parts.push(m); } }
function splash(p) { for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(0.04, 0.09), 6, 4), new THREE.MeshBasicMaterial({ color: pick([0xffffff, 0xbff0ff, 0x7fdcff]) })); m.position.copy(p); m.userData.v = new THREE.Vector3(rnd(-3, 3), rnd(3, 6), rnd(-3, 3)); m.userData.life = 1.2; m.userData.g = 1; scene.add(m); parts.push(m); } tone(300, 0.4, 'sine', 0.2); }
let hopT = 0; function hop(o) { hopT = 0.8; }

function finale() {
  say('Les 7 perles réveillent le Palais des Marées ! ✨👑', 6000);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe3a0, transparent: true, opacity: 0.35, fog: false, depthWrite: false })); glow.position.set(-95, 30, -105); scene.add(glow); W.palace = glow;
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), new THREE.MeshStandardMaterial({ color: 0xfff6ff, emissive: 0xffe9ff, emissiveIntensity: 0.6, roughness: 0.15 })); p.position.set(-95 + (i - 3) * 4, 45 + Math.sin(i) * 2, -100); p.userData.pearl = i; scene.add(p); parts.push(Object.assign(p, { userData: { ...p.userData, life: 999, still: true } })); }
  play('win'); setTimeout(() => play('repos'), 3000); fx(40, innerWidth / 2, innerHeight / 2, ['🦪', '👑', '✨', '💖']);
}

// ---------- boucle ----------
const occRay = new THREE.Raycaster(); let faded = new Set();
function fadeOccluders() { // un palmier ou un parasol entre la caméra et Hajar devient transparent
  if (!hajar) return; const head = new THREE.Vector3(P.x, P.y + 0.9, P.z), dir = head.clone().sub(cam.position), dist = dir.length(); occRay.set(cam.position, dir.normalize()); occRay.far = dist - 0.4;
  const cand = (W.palms || []).concat(scene.children.filter((o) => o !== hajar && o !== muezza && o !== crab && o !== train && o.type === 'Group'));
  const hits = new Set(); for (const h of occRay.intersectObjects(cand, true)) { let o = h.object; if (o.isMesh && o.material) hits.add(o); }
  hits.forEach((m) => { if (!faded.has(m)) { if (!m.userData.mat0) { m.userData.mat0 = m.material; m.material = (Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone()); } [].concat(m.material).forEach((x) => { x.transparent = true; x.opacity = 0.25; x.depthWrite = false; }); } });
  faded.forEach((m) => { if (!hits.has(m) && m.userData.mat0) { m.material = m.userData.mat0; delete m.userData.mat0; } });
  faded = hits; }
const clock = new THREE.Clock(); let T = 0, near = null;
const actBtn = $('#act'); actBtn.onclick = () => { if (near && !busy) { actBtn.classList.remove('on'); near.go(); } };
const camPos = new THREE.Vector3(0, 6, 18), camLook = new THREE.Vector3(0, 1, 7);
function loop() {
  requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05); T += dt; seaU.t.value = T;
  if (hajar && !busy && !riding) {
    let jx = jv.x + (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.q || keys.a ? 1 : 0), jz = jv.y + (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.z || keys.w ? 1 : 0); const cy_ = Math.cos(camYaw), sy_ = Math.sin(camYaw); let mx = jx * cy_ + jz * sy_, mz = -jx * sy_ + jz * cy_;
    if (target && !mx && !mz) { const d = target.clone().sub(P); d.y = 0; const dl = d.length(); if (dl < 0.25 || (target.userData_last != null && Math.abs(target.userData_last - dl) < 0.002)) target = null; else { target.userData_last = dl; d.normalize(); mx = d.x; mz = d.z; } }
    const l = Math.hypot(mx, mz);
    if (l > 0.08) { const k = Math.min(1, l), sp = target ? 5.2 : 1.6 + 4.2 * k; vel.set(mx / l * sp, 0, mz / l * sp); P.addScaledVector(vel, dt); collide(P); P.x = Math.max(-30, Math.min(30, P.x)); P.z = Math.max(-19.5, Math.min(26, P.z)); face = Math.atan2(vel.x, vel.z); play(acts.marche ? 'marche' : 'run', 0.18); const a = acts.marche || acts.run; if (a) a.timeScale = Math.max(0.7, sp / 3.0); }
    else play(acts.repos ? 'repos' : 'run');
  }
  if (hajar) { hajar.position.copy(P); let d = face - hajar.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); hajar.rotation.y += d * Math.min(1, dt * 10); }
  if (mixer) mixer.update(dt);
  // Muezza suit Hajar en sautillant
  if (muezza && !riding) { const goal = P.clone().add(new THREE.Vector3(Math.sin(face + 2.2) * 1.1, 0, Math.cos(face + 2.2) * 1.1)); const d = goal.sub(muezza.position); d.y = 0; const dist = d.length(); if (dist > 0.3) { muezza.position.addScaledVector(d.normalize(), Math.min(dist, dt * 3.6)); muezza.rotation.y = Math.atan2(d.x, d.z); muezza.position.y = Math.abs(Math.sin(T * 12)) * 0.12; } else muezza.position.y *= 0.8;
    if (hopT > 0) { hopT -= dt; muezza.position.y = Math.sin((0.8 - hopT) / 0.8 * Math.PI) * 0.6; } }
  // crabe : petits pas de côté
  if (crab) { const base = crab.userData.x0 ?? (crab.userData.x0 = crab.position.x); if (crabWalk) { crab.position.x += Math.sign(crabWalk) * dt * 1.4; crabWalk -= Math.sign(crabWalk) * dt * 1.4; if (Math.abs(crabWalk) < 0.05) crabWalk = 0; } else crab.position.x = base + Math.sin(T * 0.7) * 1.2 * 0 + (crab.position.x - base) * 0.995; crab.position.y = Math.abs(Math.sin(T * 9)) * 0.03; }
  towers.forEach((g) => { if (g.userData.grow < 1) { g.userData.grow = Math.min(1, g.userData.grow + dt * 1.5); const k = 1 - Math.pow(1 - g.userData.grow, 3); g.scale.setScalar(Math.max(0.01, k)); } });
  if (W.doorDisc) W.doorDisc.material.opacity = 0.6 + Math.sin(T * 3) * 0.25;
  for (let i = parts.length - 1; i >= 0; i--) { const m = parts[i]; if (m.userData.still) { m.position.y += Math.sin(T * 2 + m.userData.pearl) * 0.01; continue; } m.userData.life -= dt; m.position.addScaledVector(m.userData.v, dt); m.userData.v.y -= (m.userData.g ? 12 : 3) * dt; m.rotation.x += dt * 4; if (m.userData.life <= 0) { scene.remove(m); parts.splice(i, 1); } }
  // zone la plus proche
  near = null; if (!busy && !riding) { let best = 1e9; for (const z of zones) { if (z.need && !save.p[z.need]) continue; if (save.p[z.id] && z.id !== 'train' && z.id !== 'toboggan' && z.id !== 'chateau') continue; const at = z.dyn ? z.dyn() : z.at; if (!at) continue; const d = Math.hypot(at.x - P.x, at.z - P.z); if (d < z.r && d < best) { best = d; near = z; } } }
  if (near) { actBtn.textContent = near.lab; actBtn.classList.add('on'); } else actBtn.classList.remove('on');
  // caméra derrière Hajar
  if (camOv) { camPos.lerp(camOv.pos, Math.min(1, dt * 2.2)); camLook.lerp(camOv.look, Math.min(1, dt * 2.5)); }
  else { const dd = riding ? 8 : camDist * (near ? 0.78 : 1); const want = new THREE.Vector3(P.x + Math.sin(camYaw) * dd, P.y + dd * 0.52 + 0.4, P.z + Math.cos(camYaw) * dd); camPos.lerp(want, Math.min(1, dt * 4)); camLook.lerp(new THREE.Vector3(P.x - Math.sin(camYaw) * 3, P.y + 1.1, P.z - Math.cos(camYaw) * 3), Math.min(1, dt * 6)); }
  cam.position.copy(camPos); cam.lookAt(camLook);
  // vie du décor
  foam.position.z = -20.5 + Math.sin(T * 0.9) * 0.45; foam.material.opacity = 0.45 + Math.sin(T * 0.9) * 0.15; foam2.position.z = -19.6 + Math.sin(T * 0.9 + 1.2) * 0.35;
  gulls.forEach((g) => { const u = g.userData; u.a += u.sp * dt; g.position.set(Math.cos(u.a) * u.r, u.h + Math.sin(T + u.r) * 0.6, u.cz + Math.sin(u.a) * u.r * 0.4); g.rotation.y = -u.a + (u.sp > 0 ? 0 : Math.PI); const f = Math.sin(T * 7 + u.r) * 0.5; u.wl.rotation.z = f; u.wr.rotation.z = -f; });
  (W.palms || []).forEach((p, i) => { const sk = p.userData.shake || 0; p.rotation.z = Math.sin(T * 0.9 + i) * 0.025 + Math.sin(T * 14) * sk * 0.08; if (sk) p.userData.shake = Math.max(0, sk - dt); });
  (W.paras || []).forEach((p) => { if (p.userData.spin) { p.rotation.z = Math.sin(T * 13) * 0.04 * p.userData.spin / 9; p.userData.spin = Math.max(0, p.userData.spin - dt * 6); if (!p.userData.spin) p.rotation.z = 0; } });
  (W.stars || []).forEach((m) => { if (m.userData.w > 0) { m.userData.w -= dt; m.rotation.z += Math.sin(T * 20) * 0.06; m.position.y = 0.05 + Math.abs(Math.sin(T * 10)) * 0.15 * m.userData.w; } });
  fadeOccluders();
  sun.position.set(P.x + 18, 30, P.z + 14); sun.target.position.set(P.x, 0, P.z);
  r.render(scene, cam);
}
build().then(() => { $('#load').remove(); say('Bienvenue sur la plage ! Trouve les 7 perles de l\u2019océan 🦪', 4500); }).catch((e) => { console.error(e); $('#load').textContent = 'Oups, la plage n\u2019a pas pu se charger.'; });
loop();
window.__plage = { P, save, zones, gagne, finale, acts: () => Object.keys(acts) };

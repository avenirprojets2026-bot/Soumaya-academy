// Maquette 3D « Le chemin des tulipes » — Three.js, même principe que la version 2.5D de Papa (consignes NL + 3 pistes).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import GLB from './soumaya.glb';
import CATGLB from './muezza.glb';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const $ = (s) => document.querySelector(s);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('#stage').append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fd3f0');
scene.fog = new THREE.Fog('#f8e6c6', 55, 230);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 70 : 55; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();

// ---------- lumière ----------
scene.add(new THREE.HemisphereLight('#fff4dc', '#6d8f3a', 0.75));
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
// ciel en dégradé (dôme) + soleil
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color('#4f9fe0') }, mid: { value: new THREE.Color('#9fd0f2') }, hor: { value: new THREE.Color('#fde7c4') }, sunDir: { value: new THREE.Vector3(0.45, 0.32, -0.83).normalize() } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; varying vec3 vP; void main(){ float h = max(vP.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.7, h)); float s = max(dot(vP, sunDir), 0.0); c += vec3(1.0,0.92,0.7) * (pow(s, 900.0) * 1.6 + pow(s, 12.0) * 0.25); gl_FragColor = vec4(c, 1.0); }' }));
sky.renderOrder = -1; scene.add(sky);
const sun = new THREE.DirectionalLight('#ffe2b0', 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
sun.shadow.bias = -0.0005; scene.add(sun, sun.target);

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const mesh = (g, m, cast = true, recv = false) => { const e = new THREE.Mesh(g, m); e.castShadow = cast; e.receiveShadow = recv; return e; };
const LEN = 380;
// textures peintes en canvas (aucun fichier externe)
function tex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (a, b) => a + Math.random() * (b - a);
const T_ROAD = tex(256, 256, (g, w, h) => { g.fillStyle = '#c98e62'; g.fillRect(0, 0, w, h); const bw = 32, bh = 16; for (let y = 0; y < h; y += bh) for (let x = -(y / bh % 2) * bw / 2; x < w; x += bw) { g.fillStyle = `hsl(${rnd(16, 26)},${rnd(38, 50)}%,${rnd(48, 60)}%)`; g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3); } }, 4, LEN / 4);
const T_GRASS = tex(256, 256, (g, w, h) => { g.fillStyle = '#86ad45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `hsla(${rnd(78, 100)},${rnd(35, 55)}%,${rnd(30, 52)}%,0.55)`; g.fillRect(rnd(0, w), rnd(0, h), 1.5, rnd(2, 5)); } }, 60, 120);
const T_BRICK = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8ddd0'; g.fillRect(0, 0, w, h); const bw = 32, bh = 12; for (let y = 0; y < h; y += bh) for (let x = -(y / bh % 2) * bw / 2; x < w; x += bw) { const l = rnd(78, 98); g.fillStyle = `hsl(20,${rnd(8, 18)}%,${l}%)`; g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3); } }, 1.5, 3);
const T_WICKER = tex(128, 128, (g, w, h) => { g.fillStyle = '#9a6634'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16 + y / 8) % 2 ? '#c99556' : '#b37d40'; g.beginPath(); g.ellipse(x + 8, y + 4, 7, 3.4, 0, 0, 7); g.fill(); } }, 4, 1);
const T_SHINGLE = tex(128, 128, (g, w, h) => { g.fillStyle = '#5a3d2b'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) for (let x = -(y / 10 % 2) * 8; x < w; x += 16) { g.fillStyle = `hsl(24,${rnd(25, 38)}%,${rnd(22, 34)}%)`; g.beginPath(); g.roundRect(x + 1, y, 14, 11, [0, 0, 6, 6]); g.fill(); } }, 4, 6);

// ---------- sol, chemin, canal ----------
const ground = mesh(new THREE.PlaneGeometry(220, LEN + 120), M('#ffffff', { map: T_GRASS, roughness: 0.95 }), false, true);
ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -LEN / 2 + 20); scene.add(ground);
const road = mesh(new THREE.PlaneGeometry(4, LEN + 60), M('#ffffff', { map: T_ROAD, roughness: 0.8 }), false, true);
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -LEN / 2 + 20); scene.add(road);
for (const x of [-2.05, 2.05]) { const b = mesh(new THREE.BoxGeometry(0.18, 0.08, LEN + 60), M('#f6dcae'), false, true); b.position.set(x, 0.04, -LEN / 2 + 20); scene.add(b); }
const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.1, 1), M('#fff6dc'), 2 * Math.ceil(LEN / 3));
let di = 0; for (let z = 10; z > -LEN; z -= 3) for (const x of [-0.55, 0.55]) { const o = new THREE.Object3D(); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.02, z); o.updateMatrix(); dash.setMatrixAt(di++, o.matrix); }
dash.count = di; scene.add(dash);
const water = mesh(new THREE.PlaneGeometry(5.4, LEN + 120), new THREE.MeshPhysicalMaterial({ color: '#3d9cc0', roughness: 0.06, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 }), false, true);
water.rotation.x = -Math.PI / 2; water.position.set(-5.55, 0.015, -LEN / 2 + 20); scene.add(water);
const quay = mesh(new THREE.BoxGeometry(0.5, 0.5, LEN + 120), M('#c9b9a6', { map: T_BRICK }), false, true); quay.position.set(-2.6, 0, -LEN / 2 + 20); scene.add(quay);
// garde-corps en bois
const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), M('#8a4f33'), 200);
let pi = 0; for (let z = 10; z > -LEN; z -= 2.2) { const o = new THREE.Object3D(); o.position.set(-2.45, 0.4, z); o.updateMatrix(); posts.setMatrixAt(pi++, o.matrix); }
posts.count = pi; posts.castShadow = true; scene.add(posts);
for (const y of [0.45, 0.75]) { const r = mesh(new THREE.BoxGeometry(0.06, 0.06, LEN + 20), M('#f3d6a3')); r.position.set(-2.45, y, -LEN / 2 + 5); scene.add(r); }

// ---------- maisons flamandes à pignons à gradins ----------
const BRICK = ['#c2603f', '#ab4436', '#e09862', '#8a523d', '#cf7349'];
const FRAME = M('#fbf3e2', { roughness: 0.6 }), GLASS = new THREE.MeshPhysicalMaterial({ color: '#2f4a5c', roughness: 0.08, metalness: 0.2, envMapIntensity: 1.6 }), DOOR = M('#2f5a4a', { roughness: 0.5 });
for (let i = 0, z = 6; z > -LEN - 40; i++, z -= 4.2) {
  const g = new THREE.Group(); const w = 3.6, hh = 5 + (i % 3) * 1.2; const m = M(BRICK[i % 5], { map: T_BRICK, roughness: 0.9 });
  const body = mesh(new THREE.BoxGeometry(2.6, hh, w), m, true, true); body.position.y = hh / 2; g.add(body);
  for (let k = 0; k < 4; k++) { const s = mesh(new THREE.BoxGeometry(2.6, 0.55, w - 0.8 * k - 0.6), m); s.position.y = hh + 0.27 + 0.55 * k; g.add(s); }
  for (let f = 0; f < Math.floor(hh / 1.6); f++) for (const wz of [-1, 0, 1]) {
    if (f === 0 && wz === 0) { const door = mesh(new THREE.BoxGeometry(0.08, 1.4, 0.7), DOOR, false); door.position.set(1.32, 0.7, 0); g.add(door); continue; }
    const fr = mesh(new THREE.BoxGeometry(0.06, 0.92, 0.66), FRAME, false); fr.position.set(1.32, 1 + f * 1.5, wz * 1.05); g.add(fr);
    const gl = mesh(new THREE.BoxGeometry(0.07, 0.76, 0.5), GLASS, false); gl.position.set(1.33, 1 + f * 1.5, wz * 1.05); g.add(gl);
    const mu = mesh(new THREE.BoxGeometry(0.08, 0.05, 0.5), FRAME, false); mu.position.set(1.34, 1 + f * 1.5, wz * 1.05); g.add(mu);
    if (f === 0) { const bx = mesh(new THREE.BoxGeometry(0.22, 0.14, 0.6), M('#6b3b26'), false); bx.position.set(1.42, 0.55 + 0.0, wz * 1.05); g.add(bx); for (let k = 0; k < 4; k++) { const fl = mesh(new THREE.SphereGeometry(0.06, 6, 5), M(['#f2304f', '#ff86a0', '#ffd21f', '#ff5a32', '#ffffff'][(i + k) % 5])); fl.position.set(1.45, 0.67, wz * 1.05 - 0.22 + k * 0.15); g.add(fl); } }
  }
  const cor = mesh(new THREE.BoxGeometry(2.7, 0.12, w + 0.1), FRAME, false); cor.position.y = hh; g.add(cor);
  g.position.set(-11.8, 0, z); scene.add(g);
}

// ---------- champs de tulipes (rangées de couleurs) ----------
const TCOL = ['#f2304f', '#ff86a0', '#ffd21f', '#ff5a32', '#b14bd0', '#ffffff'];
for (let r = 0; r < 26; r++) { const s = mesh(new THREE.PlaneGeometry(1.6, LEN + 60), M(TCOL[r % 6], { roughness: 0.9 }), false, true); s.rotation.x = -Math.PI / 2; s.position.set(14 + r * 2.2, 0.02, -LEN / 2 + 20); scene.add(s); }
const rows = 14, perRow = Math.ceil((LEN + 20) / 0.75);
const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 3), M('#3e7a3c'), rows * perRow);
const heads = new THREE.InstancedMesh(new THREE.LatheGeometry([[0, -0.1], [0.06, -0.09], [0.1, -0.04], [0.11, 0.03], [0.095, 0.09], [0.07, 0.12], [0.075, 0.08], [0.05, 0.11]].map(([a, b]) => new THREE.Vector2(a, b)), 7), M('#ffffff', { roughness: 0.45, side: THREE.DoubleSide }), rows * perRow);
const tmp = new THREE.Object3D(), col = new THREE.Color(); let ti = 0; const sway = [];
for (let r = 0; r < rows; r++) for (let k = 0; k < perRow; k++) {
  const x = 2.8 + r * 0.8 + Math.random() * 0.15, z = 10 - k * 0.75 + Math.random() * 0.2;
  if (Math.abs(z - (-LEN + 30)) < 5 && x > 3.2 && x < 9.8) continue;
  tmp.position.set(x, 0.25, z); tmp.rotation.set(0, 0, 0); tmp.scale.set(1, 1, 1); tmp.updateMatrix(); stems.setMatrixAt(ti, tmp.matrix);
  tmp.position.set(x, 0.58, z); tmp.scale.set(1, 1.2, 1); tmp.updateMatrix(); heads.setMatrixAt(ti, tmp.matrix);
  heads.setColorAt(ti, col.set(TCOL[Math.floor(r / 2) % 6])); ti++;
}
stems.count = heads.count = ti; stems.receiveShadow = heads.receiveShadow = true; heads.castShadow = true; scene.add(stems, heads);

// ---------- arbres et nuages ----------
for (let i = 0; i < 30; i++) {
  const t = new THREE.Group(); const tr = mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6), M('#7a4a2c')); tr.position.y = 0.8; t.add(tr);
  const cr = mesh(new THREE.IcosahedronGeometry(1.3, 1), M(['#4f8f3a', '#5ea443', '#3f7d35'][i % 3], { flatShading: true })); cr.position.y = 2.4; t.add(cr);
  t.position.set(-9.2 + Math.random() * 0.3, 0, -i * 13 - Math.random() * 4); scene.add(t);
}
const clouds = [];
for (let i = 0; i < 22; i++) {
  const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const p = mesh(new THREE.SphereGeometry(2 + Math.random() * 1.5, 10, 8), M('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 }), false); p.position.set(k * 2.4 - 3, Math.random(), Math.random()); p.scale.y = 0.55; c.add(p); }
  c.position.set(-60 + Math.random() * 140, 26 + Math.random() * 12, -Math.random() * LEN - 40); scene.add(c); clouds.push(c);
}

// ---------- le moulin ----------
const MILLZ = -LEN + 30;
const mill = new THREE.Group();
const tower = mesh(new THREE.CylinderGeometry(1.5, 2.6, 7.5, 8), M('#ffffff', { map: T_SHINGLE, flatShading: true }), true, true); tower.position.y = 3.75; mill.add(tower);
const base = mesh(new THREE.CylinderGeometry(3, 3.2, 1.4, 8), M('#b65a42', { map: T_BRICK, flatShading: true }), true, true); base.position.y = 0.7; mill.add(base);
const gallery = mesh(new THREE.TorusGeometry(2.25, 0.08, 6, 24), M('#f2d6a0')); gallery.rotation.x = Math.PI / 2; gallery.position.y = 2.6; mill.add(gallery);
const cap = mesh(new THREE.ConeGeometry(1.9, 2.2, 8), M('#3a3448', { flatShading: true })); cap.position.y = 8.6; mill.add(cap);
const door = mesh(new THREE.BoxGeometry(0.9, 1.5, 0.1), M('#3f2a22')); door.position.set(0, 0.8, 3.2); mill.add(door);
const blades = new THREE.Group(); blades.position.set(0, 7.4, 2.1);
for (let i = 0; i < 4; i++) {
  const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2;
  const spar = mesh(new THREE.BoxGeometry(0.16, 6, 0.16), M('#5a3324')); spar.position.y = 3; arm.add(spar);
  const sail = mesh(new THREE.BoxGeometry(1.1, 4.6, 0.04), M('#fff2cc', { side: THREE.DoubleSide })); sail.position.set(0.62, 3.5, 0); arm.add(sail);
  for (let j = 0; j < 8; j++) { const lat = mesh(new THREE.BoxGeometry(1.15, 0.05, 0.07), M('#a8733f')); lat.position.set(0.62, 1.4 + j * 0.6, 0.03); arm.add(lat); }
  blades.add(arm);
}
const hub = mesh(new THREE.SphereGeometry(0.3, 10, 8), M('#e9a043')); hub.position.copy(blades.position); mill.add(blades, hub);
mill.position.set(6.5, 0, MILLZ); scene.add(mill);

// ---------- Soumaya à vélo (silhouette 3D stylisée) ----------
const rider = new THREE.Group(); scene.add(rider);
const bike = new THREE.Group(); rider.add(bike); bike.scale.setScalar(0.8);
const teal = new THREE.MeshPhysicalMaterial({ color: '#1c8f86', roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }), dark = M('#26232c', { roughness: 0.9 });
const chrome = M('#e8e8ee', { metalness: 1, roughness: 0.18 }), creamB = new THREE.MeshPhysicalMaterial({ color: '#f6ecd6', roughness: 0.35, clearcoat: 0.8 }), leather = M('#6b3a24', { roughness: 0.55 });
const wheels = [];
for (const z of [0.62, -0.62]) {
  const w = new THREE.Group(); w.position.set(0, 0.36, z);
  const tire = mesh(new THREE.TorusGeometry(0.33, 0.045, 12, 40), dark); tire.rotation.y = Math.PI / 2; w.add(tire);
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.014, 8, 40), chrome); rim.rotation.y = Math.PI / 2; w.add(rim);
  const hub = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 12), chrome); hub.rotation.z = Math.PI / 2; w.add(hub);
  for (let s = 0; s < 12; s++) { const sp = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.6, 3), chrome, false); sp.rotation.x = s * Math.PI / 12; sp.position.x = (s % 2 ? 0.02 : -0.02); w.add(sp); }
  bike.add(w); wheels.push(w);
  const guard = mesh(new THREE.TorusGeometry(0.39, 0.022, 6, 24, 2.3), creamB); guard.rotation.set(0, Math.PI / 2, z > 0 ? 0.55 : 0.3); guard.position.set(0, 0.36, z); bike.add(guard);
}
const tube = (a, b, r = 0.03, m = teal) => { const v = new THREE.Vector3().subVectors(b, a); const c = mesh(new THREE.CylinderGeometry(r, r, v.length(), 10), m); c.position.copy(a).addScaledVector(v, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); bike.add(c); return c; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BB = V(0, 0.38, 0), RA = V(0, 0.36, -0.62), FA = V(0, 0.36, 0.62), SC = V(0, 0.8, -0.17), HT = V(0, 0.93, 0.43), HB = V(0, 0.72, 0.5);
tube(BB, HB, 0.034); tube(BB, SC, 0.03); tube(V(0, 0.62, -0.1), V(0, 0.76, 0.47), 0.026); tube(HB, HT, 0.036);
for (const x of [-0.045, 0.045]) { tube(V(x, 0.38, 0), V(x, 0.36, -0.62), 0.016); tube(V(x, 0.78, -0.17), V(x, 0.36, -0.62), 0.014); tube(V(0, 0.72, 0.5), V(x, 0.36, 0.62), 0.017, chrome); }
const guardC = mesh(new THREE.BoxGeometry(0.02, 0.1, 0.5), creamB); guardC.position.set(0.06, 0.42, -0.3); guardC.rotation.x = 0.03; bike.add(guardC);
// pédalier qui tourne
const crank = new THREE.Group(); crank.position.copy(BB); bike.add(crank);
const ring = mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 24), chrome); ring.rotation.y = Math.PI / 2; ring.position.x = 0.06; crank.add(ring);
for (const s of [-1, 1]) { const arm = mesh(new THREE.BoxGeometry(0.02, 0.16, 0.025), chrome); arm.position.set(s * 0.08, s * 0.08, 0); crank.add(arm); const pd = mesh(new THREE.BoxGeometry(0.1, 0.025, 0.06), dark); pd.position.set(s * 0.13, s * 0.16, 0); crank.add(pd); }
// selle, tige, guidon, sonnette, phare, porte-bagages
tube(SC, V(0, 0.88, -0.19), 0.016, chrome);
const saddle = mesh(new THREE.SphereGeometry(0.1, 16, 10), leather); saddle.scale.set(0.85, 0.32, 1.3); saddle.position.set(0, 0.9, -0.2); bike.add(saddle);
tube(HT, V(0, 1.0, 0.4), 0.018, chrome);
tube(V(-0.26, 1.03, 0.32), V(-0.12, 1.0, 0.4), 0.016, chrome); tube(V(-0.12, 1.0, 0.4), V(0.12, 1.0, 0.4), 0.016, chrome); tube(V(0.12, 1.0, 0.4), V(0.26, 1.03, 0.32), 0.016, chrome);
for (const s of [-1, 1]) { const gr = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), creamB); gr.rotation.z = Math.PI / 2; gr.position.set(s * 0.29, 1.035, 0.31); bike.add(gr); }
const bell = mesh(new THREE.SphereGeometry(0.025, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), chrome); bell.position.set(0.16, 1.02, 0.4); bike.add(bell);
const lamp = mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.07, 14), chrome); lamp.rotation.x = Math.PI / 2; lamp.position.set(0, 0.8, 0.56); bike.add(lamp);
const lens = mesh(new THREE.CircleGeometry(0.034, 16), M('#fff7d6', { emissive: '#fff2b0', emissiveIntensity: 0.8 })); lens.position.set(0, 0.8, 0.596); bike.add(lens);
for (const x of [-0.11, 0.11]) tube(V(x, 0.62, -0.75), V(x, 0.62, -0.32), 0.008, chrome);
tube(V(-0.11, 0.62, -0.75), V(0.11, 0.62, -0.75), 0.008, chrome); for (const x of [-0.11, 0.11]) tube(V(x, 0.62, -0.75), V(x * 0.4, 0.37, -0.62), 0.008, chrome);
// panier en osier
const basket = mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.22, 24, 1, true), M('#ffffff', { map: T_WICKER, side: THREE.DoubleSide, roughness: 0.9 })); basket.position.set(0, 1.0, 0.72); bike.add(basket);
const brim = mesh(new THREE.TorusGeometry(0.23, 0.018, 8, 32), M('#8a5a2b')); brim.rotation.x = Math.PI / 2; brim.position.set(0, 1.11, 0.72); bike.add(brim);
const bottom = mesh(new THREE.CircleGeometry(0.19, 24), M('#8a5a2b')); bottom.rotation.x = -Math.PI / 2; bottom.position.set(0, 0.9, 0.72); bike.add(bottom);
const bow = new THREE.Group(); for (const s of [-1, 1]) { const lp = mesh(new THREE.SphereGeometry(0.045, 10, 8), M('#e0306a', { roughness: 0.4 })); lp.scale.set(1.3, 0.7, 0.5); lp.position.x = s * 0.05; bow.add(lp); } bow.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), M('#e0306a'))); bow.position.set(0, 1.03, 0.95); bike.add(bow);
for (let k = 0; k < 6; k++) { const tl = mesh(new THREE.LatheGeometry([[0, -0.07], [0.04, -0.06], [0.065, -0.02], [0.07, 0.03], [0.05, 0.07], [0.055, 0.04]].map(([a, b]) => new THREE.Vector2(a, b)), 8), M(TCOL[k % 4], { side: THREE.DoubleSide })); tl.position.set(k % 2 ? 0.15 : -0.15, 1.12 + (k % 3) * 0.04, 0.6 + Math.floor(k / 2) * 0.06); bike.add(tl); }
// Muezza dans le panier
const cat = new THREE.Group(); cat.position.set(0.02, 1.2, 0.84);
const fur = M('#b08a5e'); const ch = mesh(new THREE.SphereGeometry(0.11, 12, 10), fur); cat.add(ch);
for (const s of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(0.035, 0.08, 4), fur); ear.position.set(s * 0.06, 0.1, 0); cat.add(ear); const eye = mesh(new THREE.SphereGeometry(0.016, 6, 5), M('#2c3b18')); eye.position.set(s * 0.04, 0.02, 0.1); cat.add(eye); }
bike.add(cat);
// Soumaya
const body = new THREE.Group(); rider.add(body);
const skin = M('#e8b088'), cream = M('#f4e6c8'), magenta = M('#b3164d'), hairM = M('#5a2f20', { roughness: 0.7 });
const torso = mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.55, 10), cream); torso.position.set(0, 1.25, -0.08); torso.rotation.x = 0.35; body.add(torso);
const skirt = mesh(new THREE.ConeGeometry(0.3, 0.32, 12, 1, true), cream); skirt.position.set(0, 0.98, -0.16); body.add(skirt);
const belt = mesh(new THREE.TorusGeometry(0.19, 0.025, 6, 16), magenta); belt.rotation.x = Math.PI / 2 - 0.35; belt.position.set(0, 1.07, -0.12); body.add(belt);
const head = new THREE.Group(); head.position.set(0, 1.68, 0.06); body.add(head);
head.add(mesh(new THREE.SphereGeometry(0.17, 16, 14), skin));
const hairBack = mesh(new THREE.SphereGeometry(0.19, 14, 12), hairM); hairBack.scale.set(1.05, 1.15, 0.8); hairBack.position.set(0, -0.03, -0.075); head.add(hairBack);
for (const s of [-1, 1]) { const ey = mesh(new THREE.SphereGeometry(0.022, 8, 6), M('#3a2418')); ey.position.set(s * 0.06, 0.01, 0.155); head.add(ey); const ck = mesh(new THREE.SphereGeometry(0.025, 8, 6), M('#f08c8c')); ck.position.set(s * 0.095, -0.05, 0.13); head.add(ck); }
const smile = mesh(new THREE.TorusGeometry(0.035, 0.008, 4, 10, Math.PI), M('#8a3030')); smile.rotation.z = Math.PI; smile.position.set(0, -0.06, 0.16); head.add(smile);
const helmet = mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#f06a96', { roughness: 0.35 })); helmet.position.y = 0.03; head.add(helmet);
for (let k = -2; k <= 2; k++) { const cr = mesh(new THREE.ConeGeometry(0.022, 0.07, 4), M('#ffd45a', { metalness: 0.6, roughness: 0.3 })); cr.position.set(k * 0.035, 0.24, 0.05); head.add(cr); }
// longues boucles qui volent
const hairLocks = [];
for (let k = 0; k < 7; k++) { const l = mesh(new THREE.CapsuleGeometry(0.055, 0.55, 4, 8), hairM); l.position.set(-0.18 + k * 0.06, 1.42, -0.3); l.rotation.x = 0.9; body.add(l); hairLocks.push(l); }
// cape (tissu animé)
const capeG = new THREE.PlaneGeometry(0.5, 0.85, 10, 14); capeG.translate(0, -0.45, 0);
const cape = mesh(capeG, M('#c21a56', { side: THREE.DoubleSide, roughness: 0.75 })); cape.position.set(0, 1.5, -0.2); body.add(cape);
const capeBase = capeG.attributes.position.array.slice();
// bras et jambes
const limb = (r, l, m) => { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(r, r * 0.85, l, 8), m); c.position.y = -l / 2; g.add(c); return g; };
const arms = [-1, 1].map((s) => { const a = limb(0.05, 0.55, cream); a.position.set(s * 0.2, 1.42, 0); a.rotation.set(-1.15, 0, s * -0.2); const hnd = mesh(new THREE.SphereGeometry(0.045, 8, 6), skin); hnd.position.y = -0.57; a.add(hnd); body.add(a); return a; });
const legs = [-1, 1].map((s) => { const up = limb(0.07, 0.42, M('#2d2a36')); up.position.set(s * 0.11, 0.98, -0.18); const lo = limb(0.06, 0.42, M('#2d2a36')); lo.position.y = -0.42; const boot = mesh(new THREE.BoxGeometry(0.11, 0.12, 0.2), M('#3a2418')); boot.position.set(0, -0.44, 0.05); lo.add(boot); up.add(lo); body.add(up); return [up, lo]; });


// ---------- la vraie Soumaya 3D (modèle riggé) ----------
const real = { ok: false, root: null, B: {}, rest: new Map() };
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _a = new THREE.Vector3();
function rotW(bone, ax, ang) { // rotation autour d'un axe du monde, quel que soit le repère local de l'os
  if (!bone || !ang) return; bone.updateWorldMatrix(true, false);
  bone.parent.getWorldQuaternion(_p); const w = bone.getWorldQuaternion(new THREE.Quaternion());
  _q.setFromAxisAngle(_a.set(...ax).applyQuaternion(rider.quaternion).normalize(), ang);
  bone.quaternion.copy(_p.invert().multiply(_q).multiply(w)); bone.updateMatrixWorld(true);
}
const PO = { sx: 0.14, th: -1.25, kn: 1.55, ar: -0.95, ai: 0.32, fa: -0.25, hd: -0.12 };
function poseReal(ph) {
  const B = real.B; real.rest.forEach((q, b) => b.quaternion.copy(q)); real.root.updateMatrixWorld(true);
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  rotW(B.Spine, X, PO.sx); rotW(B.Spine02, X, 0.05);
  for (const [s, k] of [['Left', 0], ['Right', 1]]) {
    const a = ph + k * Math.PI;
    rotW(B[s + 'UpLeg'], X, PO.th + Math.sin(a) * 0.32);
    rotW(B[s + 'Leg'], X, PO.kn + Math.cos(a) * 0.38);
    rotW(B[s + 'Foot'], X, -0.35);
    const sg = s === 'Left' ? 1 : -1; // bras vers le guidon
    rotW(B[s + 'Arm'], Z, -sg * 0.42); rotW(B[s + 'Arm'], X, PO.ar); rotW(B[s + 'Arm'], Y, sg * PO.ai * -1);
    rotW(B[s + 'ForeArm'], X, PO.fa);
  }
  rotW(B.Head, X, PO.hd);
}
const _cib = window.createImageBitmap; window.createImageBitmap = undefined;
new GLTFLoader().parse(GLB.buffer, '', (g) => {
  const m = g.scene; m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } if (o.isBone) { real.B[o.name] = o; real.rest.set(o, o.quaternion.clone()); } });
  real.root = m; rider.add(m); m.rotation.y = 0; real.ok = true; body.visible = false;
  poseReal(0); m.updateMatrixWorld(true);
  const hp = real.B.Hips.getWorldPosition(new THREE.Vector3()); rider.worldToLocal(hp);
  m.position.set(-hp.x, 0.74 - hp.y, -0.15 - hp.z);
}, (e) => console.error('glb', e));

window.createImageBitmap = undefined;
// Muezza 3D dans le panier
new GLTFLoader().parse(CATGLB.buffer, '', (g) => {
  const m = g.scene; m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const k = 0.42 / sz.y; m.scale.setScalar(k); m.position.set(-ctr.x * k, -box.min.y * k, -ctr.z * k);
  cat.clear(); cat.add(m); cat.position.set(0, 0.96, 0.76);
}, (e) => console.error('cat', e));
window.createImageBitmap = _cib;
// ---------- consignes / pistes ----------
const LANE = 1.15;
const PATCH = { r: '#f2304f', w: '#ffffff', y: '#ffd21f', p: '#ff86a0' };
const Q = [
  ['Fiets naar links.', 'Va à gauche.', -1, [['p', 3], ['p', 3], ['p', 3]]],
  ['Fiets naar rechts.', 'Va à droite.', 1, [['p', 3], ['p', 3], ['p', 3]]],
  ['Ga naar het midden.', 'Va au milieu.', 0, [['p', 3], ['p', 3], ['p', 3]]],
  ['Rijd naar de gele tulpen.', 'Va vers les tulipes jaunes.', 1, [['r', 3], ['w', 3], ['y', 3]]],
  ['Kies de rode tulpen.', 'Choisis les tulipes rouges.', -1, [['r', 3], ['y', 3], ['w', 3]]],
  ['Rijd naar de witte tulpen.', 'Va vers les tulipes blanches.', 0, [['y', 3], ['w', 3], ['r', 3]]],
  ['Rijd naar de twee roze tulpen.', 'Va vers les deux tulipes roses.', 1, [['p', 1], ['p', 3], ['p', 2]]],
];
const GATE0 = -45, GSTEP = 38;
Q.forEach(([, , , pt], i) => {
  const z = GATE0 - i * GSTEP;
  pt.forEach(([c, n], j) => {
    const x = (j - 1) * LANE; const pad = mesh(new THREE.CylinderGeometry(0.48, 0.5, 0.06, 24), M(c === 'w' ? '#2f8f7c' : c === 'y' ? '#e5a414' : c === 'r' ? '#b8243c' : '#d0567a'), false, true);
    pad.position.set(x, 0.03, z); scene.add(pad);
    for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * 0.28; const st = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), M('#3e7a3c')); st.position.set(x + a, 0.3, z); scene.add(st); const hd = mesh(new THREE.SphereGeometry(0.12, 10, 8), M(PATCH[c], { roughness: 0.5 })); hd.scale.y = 1.3; hd.position.set(x + a, 0.6, z); scene.add(hd); }
  });
});

// ---------- pétales ----------
const PN = 260, pg = new THREE.BufferGeometry(), pp = new Float32Array(PN * 3);
for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - 0.5) * 30; pp[i * 3 + 1] = Math.random() * 8; pp[i * 3 + 2] = -Math.random() * 40; }
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const petals = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ff9fb2', size: 0.12 })); scene.add(petals);

// ---------- son / voix ----------
let muted = false, actx = null;
function tone(f) { if (!actx || muted) return; const o = actx.createOscillator(), v = actx.createGain(); o.frequency.value = f; o.connect(v); v.connect(actx.destination); v.gain.value = 0.08; v.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.45); o.start(); o.stop(actx.currentTime + 0.5); }
function speak(t) { if (muted || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); const vs = speechSynthesis.getVoices(); u.voice = vs.find((v) => v.lang === 'nl-BE') || vs.find((v) => /^nl/.test(v.lang)) || null; u.lang = 'nl-BE'; u.rate = 0.83; speechSynthesis.speak(u); }
$('#sound').onclick = () => { muted = !muted; $('#sound').textContent = muted ? '🔇' : '🔊'; if (muted) speechSynthesis?.cancel(); };

// ---------- état du jeu ----------
let mode = 'menu', T = 1.3, intro = 0, z = 8, x = 0, lane = 0, speed = 0, n = 0, pedal = 0, stopped = false, endT = 0;
const ask = () => { $('#phrase').textContent = Q[n][0]; $('#hint').textContent = ''; $('#score').textContent = `✦ ${n} / ${Q.length}`; speak(Q[n][0]); };
function steer(i) { if (mode !== 'ride') return; lane = i; tone(330 + 80 * i); }
['l', 'm', 'r'].forEach((id, i) => { $('#' + id).onclick = () => steer(i - 1); });
addEventListener('keydown', (e) => { const i = ['ArrowLeft', 'ArrowUp', 'ArrowRight'].indexOf(e.key); if (i >= 0) steer(i - 1); });
renderer.domElement.addEventListener('pointerdown', (e) => steer(Math.max(-1, Math.min(1, Math.floor((e.clientX / innerWidth) * 3) - 1))));
$('#listen').onclick = () => speak(Q[n]?.[0] || 'Goed gedaan!');
$('#help').onclick = () => { if (Q[n]) $('#hint').textContent = '💡 ' + Q[n][1]; };
$('#go').onclick = () => { if (window.AudioContext) actx ??= new AudioContext(); $('section').hidden = true; mode = 'intro'; intro = 0; z = 8; x = 0; lane = 0; n = 0; speed = 0; };

const look = new THREE.Vector3();
function update(dt) {
  T += dt;
  blades.rotation.z -= dt * 0.9;
  // tulipes qui ondulent : léger balancement global du champ
  heads.position.x = Math.sin(T * 1.6) * 0.03;
  const P = pg.attributes.position.array; for (let i = 0; i < PN; i++) { P[i * 3 + 1] -= dt * (0.6 + (i % 5) * 0.1); P[i * 3] += Math.sin(T + i) * dt * 0.6; if (P[i * 3 + 1] < 0) { P[i * 3 + 1] = 8; P[i * 3 + 2] = z - Math.random() * 40; P[i * 3] = (Math.random() - 0.5) * 30; } }
  pg.attributes.position.needsUpdate = true;
  clouds.forEach((c, i) => { c.position.x += dt * (0.4 + (i % 3) * 0.2); if (c.position.x > 90) c.position.x = -70; });

  if (mode === 'ride' || mode === 'intro' || mode === 'end') {
    const gate = GATE0 - n * GSTEP;
    if (mode === 'ride') {
      const target = n < Q.length ? Q[n][2] : 0;
      stopped = n < Q.length && z <= gate + 2.6 && lane !== target;
      if (stopped && $('#hint').dataset.k !== String(n)) { $('#hint').textContent = '🙈 Nee… probeer opnieuw ! ' + Q[n][1]; $('#hint').dataset.k = n; tone(200); }
      speed += ((stopped ? 0 : 9) - speed) * Math.min(1, dt * (stopped ? 6 : 1.5));
      if (n < Q.length && z <= gate + 0.5 && lane === target) { tone(660); setTimeout(() => tone(880), 140); $('#hint').textContent = '✦ Goed zo ! ' + Q[n][1]; n++; $('#hint').dataset.k = ''; setTimeout(() => { if (n < Q.length) ask(); else { $('#phrase').textContent = 'Fiets naar de molen!'; $('#score').textContent = `✦ ${n} / ${Q.length}`; speak('Fiets naar de molen!'); } }, 900); }
      if (z <= MILLZ + 12) { mode = 'end'; endT = 0; $('#mission').hidden = true; $('footer').hidden = true; speak('Goed gedaan, Soumaya! Je bent bij de molen.'); tone(784); setTimeout(() => tone(988), 150); }
    } else if (mode === 'intro') { speed = 0; } else { speed *= 1 - Math.min(1, dt * 2); }
    z -= speed * dt; x += (lane * LANE - x) * Math.min(1, dt * 6);
  }
  // pose de Soumaya
  pedal += speed * dt * 1.9;
  rider.position.set(x, 0, z); rider.rotation.y = Math.PI; rider.rotation.z = (lane * LANE - x) * -0.18;
  wheels.forEach((w) => { w.rotation.x -= speed * dt / 0.29; }); crank.rotation.x = -pedal;
  if (real.ok) poseReal(pedal);
  legs.forEach(([up, lo], i) => { const ph = pedal + i * Math.PI; up.rotation.x = -1.0 + Math.sin(ph) * 0.45; lo.rotation.x = 1.1 + Math.cos(ph) * 0.35; });
  body.position.y = Math.sin(pedal * 2) * 0.012;
  const wind = 0.3 + Math.min(1, speed / 9);
  const cp = capeG.attributes.position.array;
  for (let i = 0; i < cp.length; i += 3) { const y0 = capeBase[i + 1], x0 = capeBase[i], d = -y0 / 0.9; cp[i + 2] = capeBase[i + 2] - d * d * 0.55 * wind - Math.sin(T * 9 + d * 5 + x0 * 4) * 0.06 * d * wind; cp[i + 1] = y0 + d * d * 0.18 * wind; }
  capeG.attributes.position.needsUpdate = true; capeG.computeVertexNormals();
  hairLocks.forEach((l, k) => { l.rotation.x = 0.75 + wind * 0.5 + Math.sin(T * 7 + k) * 0.12; });
  cat.rotation.y = Math.sin(T * 1.3) * 0.4;

  // caméra
  const back = new THREE.Vector3(x * 0.6, 1.65, z + 3.1);
  if (mode === 'menu') { const a = T * 0.15; camera.position.set(x + Math.sin(a) * 2.8, 1.35, z + Math.cos(a) * 2.8); look.set(x, 0.95, z); }
  else if (mode === 'intro') {
    intro += dt; const k = Math.min(1, intro / 5), a = (1 - k) * Math.PI * 1.25, e = k * k * (3 - 2 * k);
    const orb = new THREE.Vector3(x + Math.sin(a) * 2.6, 1.3 + e * 0.9, z + Math.cos(a) * 2.6);
    camera.position.copy(orb).lerp(back, e * e); look.set(x, 1.15, z - 6 * e);
    if (intro > 5) { mode = 'ride'; $('#mission').hidden = false; $('footer').hidden = false; ask(); }
  } else if (mode === 'ride') { camera.position.lerp(back, Math.min(1, dt * 4)); look.set(x * 0.8, 0.95, z - 5); camera.position.y += Math.sin(T * 2) * 0.004; }
  else if (mode === 'end') {
    endT += dt; const a = Math.min(1, endT / 4), e = a * a * (3 - 2 * a);
    camera.position.lerp(new THREE.Vector3(x - 5 * e, 2.2 + e * 2.2, z + 5 + e * 3), Math.min(1, dt * 2)); look.lerp(new THREE.Vector3(mill.position.x, 5, mill.position.z), Math.min(1, dt * 2));
    if (endT > 3.5 && $('section').hidden) { $('section').innerHTML = '<small>✦ MISSION ACCOMPLIE</small><h1>Goed gedaan !</h1><p>« Je bent bij de molen ! » — Tu es arrivée au moulin. Muezza saute du panier : le chaton t’attend derrière la grande porte…</p><button class=gold id=again>Rejouer ↻</button>'; $('section').hidden = false; $('#again').onclick = () => { $('section').hidden = true; mode = 'intro'; intro = 0; z = 8; x = 0; lane = 0; n = 0; }; }
  }
  if (mode !== 'debug') {} 
  sky.position.copy(camera.position);
  camera.lookAt(look);
  sun.position.set(x + 12, 22, z + 10); sun.target.position.set(x, 0, z - 4);
}
let last = performance.now();
function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); renderer.render(scene, camera); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
window.__m3d = { get mode() { return mode; }, get n() { return n; }, steer, get z() { return z; }, get real() { return real.ok; }, PO, view(a, d = 3, h = 1.2) { mode = 'debug'; camera.position.set(x + Math.sin(a) * d, h, z + Math.cos(a) * d); look.set(x, 0.9, z); } };

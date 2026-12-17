// Prototype 3D jouable « La porte de lune » — Soumaya Academy (hors jeu, sans crédits)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import GLB from './soumaya.glb';
import CATGLB from './muezza.glb';
import D_ARB from './deco_arbre.glb'; import D_BIB from './deco_biblio.glb'; import D_FEN from './deco_fenetre.glb'; import D_MIR from './deco_miroir.glb'; import D_TAP from './deco_tapis.glb'; import D_FAU from './deco_fauteuil.glb'; import D_LIV from './deco_livres.glb'; import D_BOU from './deco_bougeoir.glb'; import D_PLA from './deco_plante.glb';

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- rendu ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#stage').append(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a1636'); scene.fog = new THREE.Fog('#2a1f4a', 18, 48);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
let composer, bloom;
function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); if (composer) { composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); } camera.aspect = w / h; camera.fov = w < h ? 68 : 52; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
scene.add(new THREE.HemisphereLight('#ffe3b8', '#5a3b6e', 0.9));
const key = new THREE.DirectionalLight('#ffd9a0', 1.6); key.position.set(-6, 12, 8); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); key.shadow.bias = -0.0006;
scene.add(key, key.target);

// post-traitement premium : bloom doux + étalonnage chaud/froid + vignette + grain léger
{ const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.28, 0.6, 0.97); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D tDiffuse;uniform float t;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.12);c+=vec3(.035,.012,-.02)*smoothstep(.4,1.,l)+vec3(-.012,.0,.03)*(1.-smoothstep(0.,.5,l));float d=distance(v,vec2(.5));c*=1.-smoothstep(.38,.82,d)*.42;c+=(h(v*900.)-.5)*.018;gl_FragColor=vec4(c,1.);}' })); }
size();
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const GOLD = M('#e8b84a', { metalness: 0.85, roughness: 0.32 });
const mesh = (g, m, cast = true, recv = false) => { const e = new THREE.Mesh(g, m); e.castShadow = cast; e.receiveShadow = recv; return e; };
function tex(w, h, draw, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// ---------- géométrie de la salle ----------
const RW = 10; // rayon du mur
// sol : parquet en chevrons + rose des vents dorée
const T_PARQ = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#6b3f26'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { for (const d of [0, 1]) { g.save(); g.translate(x + 32, y + 16); g.rotate(d ? Math.PI / 4 : -Math.PI / 4); g.fillStyle = `hsl(${rnd(18, 28)},${rnd(45, 60)}%,${rnd(24, 36)}%)`; g.fillRect(-20, -5, 40, 10); g.strokeStyle = '#3d2214'; g.lineWidth = 1.5; g.strokeRect(-20, -5, 40, 10); g.restore(); } }
}, 6, 6);
const floor = mesh(new THREE.CircleGeometry(RW, 64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: T_PARQ, bumpMap: T_PARQ, bumpScale: 2.2, roughness: 0.34, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12 }), false, true);
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const T_ROSE = tex(1024, 1024, (g, w, h) => {
  g.translate(w / 2, h / 2); g.strokeStyle = '#ffd36a'; g.fillStyle = '#ffd36a'; g.shadowColor = '#ffb84a'; g.shadowBlur = 14;
  for (const r of [470, 440, 330]) { g.lineWidth = r === 440 ? 3 : 7; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? 300 : 440, W = i % 2 ? 26 : 44; g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -L); g.lineTo(W, 0); g.lineTo(0, 0); g.closePath(); g.fill(); g.globalAlpha = 0.55; g.beginPath(); g.moveTo(0, -L); g.lineTo(-W, 0); g.lineTo(0, 0); g.closePath(); g.fill(); g.restore(); }
  g.lineWidth = 3; for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24; g.beginPath(); g.moveTo(Math.cos(a) * 440, Math.sin(a) * 440); g.lineTo(Math.cos(a) * 470, Math.sin(a) * 470); g.stroke(); }
});
const rose = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ map: T_ROSE, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
rose.rotation.x = -Math.PI / 2; rose.position.set(0, 0.012, 0.2); scene.add(rose);

// mur circulaire + fenêtres d'aurore
const T_WALL = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a3868'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.01, 0.04)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(2, 20), rnd(1, 3)); } }, 8, 2);
const wall = mesh(new THREE.CylinderGeometry(RW + 0.6, RW + 0.6, 14, 64, 1, true), M('#ffffff', { map: T_WALL, side: THREE.BackSide, roughness: 0.9 }), false, true);
wall.position.y = 7; scene.add(wall);
const T_AURORA = tex(256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1fe0d0'); gr.addColorStop(0.5, '#4b6bff'); gr.addColorStop(1, '#b24dff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.3, 0.9)})`; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(0.6, 2), 0, 7); g.fill(); }
  g.strokeStyle = '#d9a44a'; g.lineWidth = 7; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(i * w / 3, 0); g.lineTo(i * w / 3, h); g.stroke(); } g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5); g.stroke();
});
const winShape = new THREE.Shape(); winShape.moveTo(-0.9, 0); winShape.lineTo(0.9, 0); winShape.lineTo(0.9, 3.2); winShape.absarc(0, 3.2, 0.9, 0, Math.PI, false); winShape.lineTo(-0.9, 0);
const winGeo = new THREE.ShapeGeometry(winShape); const uv = winGeo.attributes.uv, pos = winGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.9) / 1.8, pos.getY(i) / 4.1);
const winMat = new THREE.MeshBasicMaterial({ map: T_AURORA, toneMapped: false });
for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; if (Math.abs(Math.sin(a) + 1) < 0.18 || Math.abs(Math.cos(a) - 1) < 0.14) continue; // pas derrière la porte / le miroir
  for (const [y, sc] of [[2.4, 1], [7.2, 0.8]]) { const w = new THREE.Mesh(winGeo, winMat); w.position.set(Math.cos(a) * (RW + 0.55), y, Math.sin(a) * (RW + 0.55)); w.rotation.y = -a - Math.PI / 2; w.scale.setScalar(sc); scene.add(w);
    const fr = mesh(new THREE.TorusGeometry(0.95 * sc, 0.07, 6, 20, Math.PI), GOLD, false); fr.position.copy(w.position).add(new THREE.Vector3(0, 3.2 * sc, 0)); fr.position.x -= Math.cos(a) * 0.03; fr.position.z -= Math.sin(a) * 0.03; fr.rotation.y = w.rotation.y; scene.add(fr); } }

// rayons de lumière des fenêtres + poussière magique en suspension
const T_RAY = tex(32, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,235,190,.55)'); gr.addColorStop(1, 'rgba(255,235,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
const rays = [];
for (let i = 0; i < 7; i++) { const a = [0.9, 1.6, 2.4, 3.3, 4.0, 5.2, 5.9][i], r = RW - 0.3; const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd(1.4, 2.2), 11), new THREE.MeshBasicMaterial({ map: T_RAY, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, side: THREE.DoubleSide, color: '#ffe2a8' }));
  m.position.set(Math.cos(a) * r * 0.78, 6.6, Math.sin(a) * r * 0.78); m.lookAt(0, 6.6, 0); m.rotation.z = 0.28; m.userData.ph = rnd(0, 7); scene.add(m); rays.push(m); }
const dust = (() => { const n = 260, p = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { p[i * 3] = rnd(-9, 9); p[i * 3 + 1] = rnd(0.3, 9); p[i * 3 + 2] = rnd(-8, 9); v.push(rnd(0, 7)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.07, map: tex(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); pts.userData.v = v; scene.add(pts); return pts; })();

// ---------- l'arbre-porte ----------
const T_BARK = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a4630'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `hsla(${rnd(18, 30)},${rnd(30, 45)}%,${rnd(14, 38)}%,0.6)`; g.lineWidth = rnd(1, 4); g.beginPath(); const x = rnd(0, w); g.moveTo(x, 0); g.bezierCurveTo(x + rnd(-14, 14), h * 0.33, x + rnd(-14, 14), h * 0.66, x + rnd(-10, 10), h); g.stroke(); } }, 6, 3);
const TRUNK_C = new THREE.Vector3(0, 0, -13.4);
{ const g = new THREE.CylinderGeometry(3.1, 4.2, 15, 40, 16, true); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i); const k = 1 + 0.07 * Math.sin(a * 7 + y * 0.3) + 0.05 * Math.sin(a * 13) + Math.max(0, 0.5 - (y + 7.5) / 3) * (0.5 + 0.4 * Math.sin(a * 5)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals(); const t = mesh(g, M('#ffffff', { map: T_BARK, roughness: 0.95, side: THREE.DoubleSide }), true, true); t.position.set(TRUNK_C.x, 7.5, TRUNK_C.z); scene.add(t); }
// branches vers le plafond
const branchM = M('#6a4630', { map: T_BARK, roughness: 0.95 });
for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.42, R = 9 + rnd(-1, 1.5);
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 8 + rnd(0, 2), -10.5), new THREE.Vector3(Math.cos(a) * 3, 11 + rnd(0, 1), -8 + Math.sin(a) * 3 * 0.8), new THREE.Vector3(Math.cos(a) * R * 0.7, 13.2 + rnd(-0.5, 0.5), Math.sin(a) * R * 0.7 + 1), new THREE.Vector3(Math.cos(a) * R, 13 + rnd(-1, 1), Math.sin(a) * R)]);
  scene.add(mesh(new THREE.TubeGeometry(c, 24, 0.42 - i % 3 * 0.06, 8), branchM, false)); }
// feuillage lumineux + guirlandes de glycine
const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#2f6b3a', emissive: '#27421a', roughness: 0.8, flatShading: true }), 260);
const o = new THREE.Object3D(); for (let i = 0; i < 260; i++) { const a = rnd(0, 7), r = Math.sqrt(Math.random()) * 12; o.position.set(Math.cos(a) * r, 13.6 + rnd(-0.6, 1), Math.sin(a) * r); o.scale.set(rnd(1.4, 2.6), rnd(0.5, 0.9), rnd(1.4, 2.6)); o.rotation.set(rnd(0, 3), rnd(0, 3), 0); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix); } scene.add(leaf);
const wis = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 6, 5), new THREE.MeshStandardMaterial({ color: '#b98cf0', emissive: '#6b3fb0', emissiveIntensity: 0.6, roughness: 0.5 }), 900);
let wi = 0; for (let s = 0; s < 70; s++) { const a = rnd(0, 7), r = rnd(3, 9.6), len = rnd(5, 10), n = 14; for (let k = 0; k < n; k++) { const f = k / n; o.position.set(Math.cos(a) * r + rnd(-0.08, 0.08), 13 - f * len * 0.55, Math.sin(a) * r + rnd(-0.08, 0.08)); const sc = 1.3 - f * 0.9; o.scale.set(sc, sc * 1.2, sc); o.rotation.set(0, 0, 0); o.updateMatrix(); wis.setMatrixAt(wi++, o.matrix); } }
wis.count = wi; scene.add(wis);
// lumières féeriques
{ const n = 220, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(0, 7), r = Math.sqrt(Math.random()) * 10; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = rnd(3, 13); p[i * 3 + 2] = Math.sin(a) * r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); var fairy = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffe9a0', size: 0.2, map: tex(32, 32, (c) => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(fairy); }

// ---------- la porte de lune ----------
const DOOR_Z = -8.1, doorG = new THREE.Group(); doorG.position.set(0, 0, DOOR_Z); scene.add(doorG);
{ const back = mesh(new THREE.BoxGeometry(3.4, 4.9, 0.6), M('#4a2d1c', { roughness: 0.8 }), true, true); back.position.set(0, 2.45, -0.35); doorG.add(back); const lint = mesh(new THREE.BoxGeometry(3.6, 0.3, 0.7), GOLD, false); lint.position.set(0, 4.95, -0.3); doorG.add(lint); }
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.6), new THREE.MeshBasicMaterial({ map: tex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(1, '#ffc96b'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } }), toneMapped: false }));
sky.position.set(0, 1.8, -0.02); doorG.add(sky);
const leafM = M('#2f6d5c', { roughness: 0.5, metalness: 0.1 }); const leaves = [];
for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 1.15, 0, 0); const l = mesh(new THREE.BoxGeometry(1.15, 3.6, 0.14), leafM, true, true); l.position.set(-s * 0.575, 1.8, 0); piv.add(l);
  for (let k = 0; k < 3; k++) { const sw = mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 16, Math.PI * 1.5), GOLD, false); sw.position.set(-s * 0.55, 0.9 + k * 0.85, 0.08); sw.rotation.z = k * 1.7 * s; piv.add(sw); }
  doorG.add(piv); leaves.push([piv, s]); }
const arch = mesh(new THREE.TorusGeometry(1.3, 0.12, 8, 30, Math.PI), GOLD, false); arch.position.y = 3.6; doorG.add(arch);
for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.22, 3.7, 0.3), GOLD, false); c.position.set(s * 1.3, 1.85, 0); doorG.add(c); }
const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: tex(256, 400, (g, w, h) => {
  g.shadowColor = '#ffd36a'; g.shadowBlur = 16; g.fillStyle = '#ffd88a'; g.beginPath(); g.arc(w / 2, 120, 52, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w / 2 + 24, 108, 46, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = '#ffd88a'; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, 270, 34, 0, 7); g.stroke(); g.fillStyle = '#ffd88a'; g.beginPath(); g.arc(w / 2, 262, 10, 0, 7); g.fill(); g.fillRect(w / 2 - 5, 262, 10, 34); }) }));
decal.position.set(0, 1.8, 0.1); doorG.add(decal);
const doorLight = new THREE.PointLight('#ffcf7a', 0, 14); doorLight.position.set(0, 2, DOOR_Z + 1); scene.add(doorLight);
const keyhole = new THREE.PointLight('#ffd36a', 2.2, 6); keyhole.position.set(0, 1.9, DOOR_Z + 0.8); scene.add(keyhole);

// ---------- bibliothèque (à gauche) ----------
{ const g = new THREE.Group(); g.position.set(-9.15, 0, 0); g.rotation.y = Math.PI / 2; const wood = M('#5a3420', { roughness: 0.6 });
  { const bk = mesh(new THREE.BoxGeometry(6, 5.4, 0.5), wood, false, true); bk.position.set(0, 2.7, -0.1); g.add(bk); }
  const books = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.8, 0.5), M('#ffffff', { roughness: 0.6 }), 400); let bi = 0; const col = new THREE.Color();
  for (let r = 0; r < 5; r++) { let x = -2.8; while (x < 2.8 && bi < 400) { const w = rnd(0.7, 1.4); o.position.set(x, 0.65 + r * 1.0, 0.18); o.scale.set(w, rnd(0.8, 1.05), 1); o.rotation.set(0, 0, 0); o.updateMatrix(); books.setMatrixAt(bi, o.matrix); col.setHSL(rnd(0, 1), 0.45, rnd(0.25, 0.42)); books.setColorAt(bi++, col); x += 0.16 * w + 0.01; } }
  books.count = bi; g.add(books); for (let r = 0; r <= 5; r++) { const sh = mesh(new THREE.BoxGeometry(6, 0.08, 0.55), wood, false); sh.position.set(0, 0.2 + r * 1.0, 0.18); g.add(sh); }
  g.visible = false; scene.add(g); const pl = new THREE.PointLight('#ff9be0', 6, 7); pl.position.set(-7.8, 2.6, 0); scene.add(pl); }
// lanternes
const lanternPos = [[-3.2, -6.7], [3.2, -6.7], [-7.4, 3.5], [7.2, 4.6]];
for (const [x, z] of lanternPos) { const g = new THREE.Group(); g.position.set(x, 0, z); { const pole = mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.1, 8), GOLD); pole.position.y = 0.55; g.add(pole); }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.7, 8), new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false })); lamp.position.y = 1.5; g.add(lamp);
  const top = mesh(new THREE.ConeGeometry(0.34, 0.25, 8), GOLD, false); top.position.y = 1.97; g.add(top); const l = new THREE.PointLight('#ffb561', 2, 9); l.position.y = 1.6; g.add(l); scene.add(g); }

// ---------- escalier en colimaçon (14 marches) ----------
const SC = new THREE.Vector2(5.2, -5.8), SR = 3.2, PHI0 = 70 * Math.PI / 180, SWEEP = Math.PI, NST = 14, RISE = 0.28, LAND = 3; // LAND = marches-équivalents de palier
const phiOf = (u) => PHI0 - (u / NST) * SWEEP;
const stairPos = (u) => { const p = phiOf(u); return [SC.x + Math.cos(p) * SR, SC.y + Math.sin(p) * SR]; };
const heightOf = (u) => u <= 0 ? 0 : u >= NST ? NST * RISE : RISE * (Math.floor(u) + smooth(0, 0.35, u - Math.floor(u)));
const T_MARB = tex(256, 256, (g, w, h) => { g.fillStyle = '#efe4d0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${150 + rnd(0, 40)},${130 + rnd(0, 30)},${110 + rnd(0, 30)},${rnd(0.12, 0.35)})`; g.lineWidth = rnd(0.6, 2.2); g.beginPath(); let x = rnd(0, w), y = 0; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rnd(-28, 28); y += h / 8; g.lineTo(x, y); } g.stroke(); } }, 1, 1);
const marble = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: T_MARB, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.15 });
const stairSteps = [];
for (let s = 0; s < NST + LAND; s++) { const top = Math.min(s + 1, NST) * RISE, [x, z] = stairPos(s + 0.5), len = (SR * SWEEP / NST) * 1.03;
  const b = mesh(new THREE.BoxGeometry(2.2, top, len), s >= NST ? M('#d8c7a8', { roughness: 0.45 }) : marble, true, true); b.position.set(x, top / 2, z); b.rotation.y = -phiOf(s + 0.5); scene.add(b); b.userData.u = s + 0.5; stairSteps.push(b);
  if (s < NST) { const nose = mesh(new THREE.BoxGeometry(2.25, 0.04, 0.05), GOLD, false); nose.position.set(x, top + 0.005, z); nose.rotation.y = b.rotation.y; nose.translateZ(len / 2); scene.add(nose); } }
// rampes dorées ouvragées (extérieur + intérieur) : main courante épaisse, balustres tournés, volutes, boules d'angle
for (const [dr, rail] of [[1.08, 0.075], [-1.08, 0.06]]) { const pts = []; for (let k = 0; k <= 90; k++) { const u = (k / 90) * (NST + LAND), p = phiOf(u), r = SR + dr; pts.push(new THREE.Vector3(SC.x + Math.cos(p) * r, heightOf(u) + 1.02, SC.y + Math.sin(p) * r)); }
  scene.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, rail, 8), GOLD, false));
  const lo = pts.map((v) => v.clone().setY(v.y - 0.86)); scene.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lo), 140, 0.03, 6), GOLD, false));
  for (let s2 = 0; s2 < (NST + LAND) * 3; s2++) { const u = s2 / 3 + 0.17, p = phiOf(u), r = SR + dr, y0 = heightOf(u), x = SC.x + Math.cos(p) * r, z = SC.y + Math.sin(p) * r;
    const b = mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.92, 6), GOLD, false); b.position.set(x, y0 + 0.54, z); scene.add(b);
    if (s2 % 3 === 1) { const ball = mesh(new THREE.SphereGeometry(0.05, 8, 6), GOLD, false); ball.position.set(x, y0 + 0.5, z); scene.add(ball); const sc = mesh(new THREE.TorusGeometry(0.1, 0.012, 5, 14, Math.PI * 1.6), GOLD, false); sc.position.set(x, y0 + 0.78, z); sc.rotation.y = -p + Math.PI / 2; scene.add(sc); } }
  for (const u of [0, NST + LAND - 0.2]) { const p = phiOf(u), r = SR + dr; const nw = mesh(new THREE.SphereGeometry(0.13, 10, 8), GOLD, false); nw.position.set(SC.x + Math.cos(p) * r, heightOf(u) + 1.15, SC.y + Math.sin(p) * r); scene.add(nw); const pi = mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.1, 8), GOLD, false); pi.position.set(nw.position.x, heightOf(u) + 0.55, nw.position.z); scene.add(pi); } }
// repères d'or sur le palier intermédiaire (fin du 1er volet de 7 marches)
{ const [x, z] = stairPos(7); const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 32), new THREE.MeshBasicMaterial({ color: '#ffd36a', toneMapped: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 7 * RISE + 0.02, z); scene.add(ring); }
// marche qui s'allume au passage
const stepGlow = stairSteps.slice(0, NST).map(() => 0);

// ---------- miroir + Muezza ----------
const MIR = new THREE.Vector3(9.35, 0, -0.5), mirror = new THREE.Group(); mirror.position.copy(MIR); mirror.rotation.y = -Math.PI / 2; scene.add(mirror); // face vers -x
{ const f = mesh(new THREE.TorusGeometry(1, 0.12, 10, 40), GOLD, false); f.scale.set(0.95, 1.7, 1); f.position.y = 2.1; mirror.add(f);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshPhysicalMaterial({ color: '#7fc9d8', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.32, clearcoat: 1, envMapIntensity: 2 })); glass.scale.set(0.95, 1.7, 1); glass.position.set(0, 2.1, 0.01); mirror.add(glass);
  const niche = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: tex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1f5a'); gr.addColorStop(1, '#5a3b86'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(rnd(0, w), rnd(0, h), 2, 2); } }) })); niche.scale.set(0.93, 1.68, 1); niche.position.set(0, 2.1, -0.55); mirror.add(niche);
  const base = mesh(new THREE.BoxGeometry(2.6, 0.35, 0.7), GOLD, false); base.position.y = 0.17; mirror.add(base);
  for (const s of [-1, 1]) { const cu = mesh(new THREE.BoxGeometry(0.5, 5.6, 0.3), M('#6b1f58', { roughness: 0.9 })); cu.position.set(s * 1.65, 2.8, -0.1); mirror.add(cu); }
  const ml = new THREE.PointLight('#a8e8ff', 3, 6); ml.position.set(0, 2.2, 1); mirror.add(ml); }
const cat = new THREE.Group(); cat.position.set(MIR.x + 0.25, 0.35, MIR.z); cat.rotation.y = -Math.PI / 2; scene.add(cat); // regarde vers -x

// ---------- Soumaya ----------
const hero = new THREE.Group(); scene.add(hero);
const real = { ok: false, B: {}, rest: new Map(), model: null, scale: 1 };
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _w = new THREE.Quaternion(), _a = new THREE.Vector3();
function rotW(bone, ax, ang) { if (!bone || !ang) return; bone.updateWorldMatrix(true, false); bone.parent.getWorldQuaternion(_p); bone.getWorldQuaternion(_w);
  _q.setFromAxisAngle(_a.set(...ax).applyQuaternion(hero.quaternion).normalize(), ang); bone.quaternion.copy(_p.invert().multiply(_q).multiply(_w)); bone.updateMatrixWorld(true); }
const _cib = window.createImageBitmap; window.createImageBitmap = undefined;
new GLTFLoader().parse(GLB.buffer, '', (g) => { const m = g.scene;
  m.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.frustumCulled = false; } if (n.isBone) { real.B[n.name] = n; real.rest.set(n, n.quaternion.clone()); } });
  hero.add(m); real.model = m; const sp = hero.position.clone(), sr = hero.rotation.y; hero.position.set(0, 0, 0); hero.rotation.y = 0; hero.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(m, true), h = bb.max.y - bb.min.y; real.scale = 1.34 / h; m.scale.setScalar(real.scale); hero.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(m, true), c = b2.getCenter(new THREE.Vector3()); m.position.set(-c.x, -b2.min.y, -c.z); hero.position.copy(sp); hero.rotation.y = sr; real.ok = true; window.__bb = [bb.min.toArray(), bb.max.toArray()];
}, (e) => console.error('glb', e));
new GLTFLoader().parse(CATGLB.buffer, '', (g) => { const m = g.scene; m.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.frustumCulled = false; } });
  const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3()), k = 1.0 / sz.y; m.scale.setScalar(k); m.position.set(-c.x * k, -bb.min.y * k, -c.z * k); cat.add(m); }, (e) => console.error('cat', e));
// décor généré en 3D (Meshy) : mis à l'échelle par la hauteur voulue, posé au sol
function prop(buf, h, x, z, ry = 0, opt = {}) { new GLTFLoader().parse(buf.buffer, '', (g) => { const m = g.scene; m.traverse((n) => { if (n.isMesh) { n.castShadow = !opt.flat; n.receiveShadow = true; if (n.material) { n.material.envMapIntensity = 0.8; if (opt.emis) { n.material.emissive = new THREE.Color(opt.emis); n.material.emissiveMap = n.material.map; n.material.emissiveIntensity = 0.35; } } } });
    if (opt.flat) { const s0 = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()); if (s0.z < s0.y) { m.rotation.x = -Math.PI / 2; m.updateMatrixWorld(true); } }
    const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), k = (opt.w ? opt.w / Math.max(sz.x, sz.z) : h / sz.y), c = bb.getCenter(new THREE.Vector3()); m.scale.setScalar(k); m.position.set(-c.x * k, -bb.min.y * k + (opt.y || 0), -c.z * k);
    const G = new THREE.Group(); G.add(m); G.position.set(x, 0, z); G.rotation.y = ry; if (opt.flat) G.scale.y = 0.3; scene.add(G); if (opt.light) { const l = new THREE.PointLight('#ffb561', 1.6, 6); l.position.set(0, h * 0.9, 0); G.add(l); } if (opt.cb) opt.cb(G); }, (e) => console.error('deco', e)); }
const faceC = (x, z) => Math.atan2(-x, -z); // oriente vers le centre de la salle
prop(D_TAP, 0, -6.0, -0.2, 0.3, { w: 5.2, flat: true, y: 0.02 });
prop(D_FAU, 1.5, -7.2, 2.6, faceC(-7.2, 2.6) + 0.35);
prop(D_LIV, 0.9, -7.6, -3.0, 0.6);
prop(D_PLA, 2.0, -6.4, -5.6, 0); prop(D_PLA, 1.7, 6.2, 6.6, 1.2);
prop(D_BOU, 2.0, -1.9, -7.2, 0, { light: true, emis: '#ffcf7a' }); prop(D_BOU, 2.0, 1.9, -7.2, 0, { light: true, emis: '#ffcf7a' });
prop(D_MIR, 4.4, -3.6, 8.2, faceC(-3.6, 8.2), { light: false });
// pièces maîtresses générées depuis la maquette
// arbre Tripo non retenu (corps invisible en jeu)
prop(D_BIB, 5.6, -8.3, 0, 0);
for (const [x, z, ry] of [[-9.5, -6.5, 0], [-9.5, 6.5, 0], [9.5, 6.5, Math.PI]]) { prop(D_FEN, 6.2, x, z, ry, { cb: (G) => { const l = new THREE.PointLight('#8fb4ff', 2.2, 9); l.position.set(ry ? -1.2 : 1.2, 3.4, 0); G.add(l); } }); }
window.__prop = prop; window.__D = { D_MIR };
window.createImageBitmap = _cib;

const AX = [1, 0, 0], AY = [0, 1, 0], AZ = [0, 0, 1];
function pose(ph, amp, lean, climb, aim = 0) {
  if (!real.ok) return; const B = real.B; real.rest.forEach((q, b) => b.quaternion.copy(q)); real.model.updateMatrixWorld(true);
  rotW(B.Spine, AX, lean); rotW(B.Spine02, AX, 0.04);
  for (const [s, k] of [['Left', 0], ['Right', 1]]) { const a = ph + k * Math.PI, sg = s === 'Left' ? 1 : -1;
    rotW(B[s + 'UpLeg'], AX, -Math.sin(a) * 0.62 * amp - (climb ? 0.5 * Math.max(0, Math.sin(a)) : 0));
    rotW(B[s + 'Leg'], AX, Math.max(0, Math.cos(a)) * 1.0 * amp + 0.08 + (climb ? 0.6 * Math.max(0, Math.sin(a)) : 0));
    rotW(B[s + 'Foot'], AX, -0.1 * amp);
    rotW(B[s + 'Arm'], AZ, -sg * 1.3); rotW(B[s + 'Arm'], AX, Math.sin(a) * 0.55 * amp); rotW(B[s + 'ForeArm'], AX, -0.35 - amp * 0.5 * (1 + Math.sin(a)) * 0.5);
    if (aim > 0 && s === 'Right') { rotW(B.RightArm, AX, -(1.35 + 0.25) * aim); rotW(B.RightArm, AZ, 0.25 * aim); rotW(B.RightForeArm, AX, 0.4 * aim); } }
  rotW(B.Head, AX, -lean * 0.6);
}

const laterQ = []; function later(fn, ms) { laterQ.push({ t: ST.T + ms / 1000, fn }); }
// ---------- état ----------
const ST = { T: 0 };
const st = { aim: 0, x: 0, z: 6.2, y: 0, h: Math.PI, mode: 'floor', u: -1, path: [], speed: 0, ph: 0, step: -1, door: 0, keyVisible: false, hasKey: false, T: 0, busy: false };
hero.position.set(st.x, 0, st.z);
// obstacles au sol : arbre, escalier, mur
function pushOut(x, z) {
  let r = Math.hypot(x, z); if (r > 8.5) { x *= 8.5 / r; z *= 8.5 / r; }
  const dt = Math.hypot(x - TRUNK_C.x, z - TRUNK_C.z); if (dt < 5.7) { x = TRUNK_C.x + (x - TRUNK_C.x) * 5.7 / dt; z = TRUNK_C.z + (z - TRUNK_C.z) * 5.7 / dt; }
  const dx = x - SC.x, dz = z - SC.y, rr = Math.hypot(dx, dz), ph = Math.atan2(dz, dx); let rel = PHI0 - ph; rel = ((rel % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); // 0 = départ de l'escalier
  const inSweep = rel > 0.05 && rel < SWEEP * (NST + LAND) / NST + 0.2;
  if (inSweep && Math.abs(rr - SR) < 1.25) { const out = rr > SR; const R2 = out ? SR + 1.25 : SR - 1.25; x = SC.x + dx / rr * R2; z = SC.y + dz / rr * R2; }
  return [x, z];
}
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
function routeTo(hit) {
  const path = [];
  if (hit.stair != null) { const u = clamp(hit.stair, 0, NST + LAND - 0.3);
    if (st.mode === 'floor') { const [bx, bz] = stairPos(-0.5); path.push({ f: [bx, bz] }); }
    path.push({ u }); }
  else { if (st.mode === 'stair') path.push({ u: -0.4 }); path.push({ f: hit.f }); }
  st.path = path; st.run = hit.run;
}
let cam = { yaw: 0, pitch: 0.24, dist: 5.6, tx: 0, ty: 1, tz: 6 }, lastInput = 0;
function recenter() { cam.auto = true; }
$('#center').onclick = recenter;
// entrées : glisser = tourner, taper = marcher, pincer/molette = zoom
const ptrs = new Map(); let tapInfo = null, lastTap = 0;
const cv = renderer.domElement; cv.style.touchAction = 'none';
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); tapInfo = ptrs.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 } : null; });
cv.addEventListener('pointermove', (e) => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (ptrs.size === 1) { if (tapInfo) tapInfo.moved += Math.abs(dx) + Math.abs(dy); if (!tapInfo || tapInfo.moved > 9) { cam.yaw -= dx * 0.006; cam.pitch = clamp(cam.pitch + dy * 0.005, -0.1, 1.2); cam.auto = false; } }
  else if (ptrs.size === 2) { const o = [...ptrs.entries()].find(([id]) => id !== e.pointerId)[1]; const d0 = Math.hypot(p.x - o.x, p.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y); cam.dist = clamp(cam.dist * d0 / Math.max(d1, 1), 2.5, 16); cam.auto = false; }
  p.x = e.clientX; p.y = e.clientY; });
const up = (e) => { const had = ptrs.delete(e.pointerId); if (had && tapInfo && tapInfo.moved <= 9 && performance.now() - tapInfo.t < 450 && e.type === 'pointerup') tap(e.clientX, e.clientY); tapInfo = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', (e) => { cam.dist = clamp(cam.dist * (1 + e.deltaY * 0.001), 2.5, 16); e.preventDefault(); }, { passive: false });
function tap(cx, cy) {
  if (st.busy || st.step < 0 || SH.lock && !SH.on) return; ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); raycaster.setFromCamera(ndc, camera);
  const now = performance.now(), dbl = now - lastTap < 350; lastTap = now;
  if (SH.on) { const mh = raycaster.intersectObjects(moons, true); if (mh.length) { let o = mh[0].object; while (o && !o.userData.root) o = o.parent; if (o) { fire(o.userData.root); return; } } }
  const hs = raycaster.intersectObjects(stairSteps, false);
  const fh = raycaster.intersectObject(floor, false);
  let hit = null; if (hs.length && (!fh.length || hs[0].distance < fh[0].distance)) hit = { stair: hs[0].object.userData.u }; else if (fh.length) hit = { f: [fh[0].point.x, fh[0].point.z] };
  if (!hit) return; const from = new THREE.Vector2(st.x, st.z); const to = hit.f ? new THREE.Vector2(...hit.f) : new THREE.Vector2(...stairPos(hit.stair));
  hit.run = dbl || from.distanceTo(to) > 6.5; routeTo(hit); marker(hit); recenter && (cam.auto = true);
}
const mk = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 24), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, toneMapped: false, depthTest: false })); mk.rotation.x = -Math.PI / 2; mk.visible = false; mk.renderOrder = 9; scene.add(mk); let mkT = 0;
function marker(hit) { const [x, z] = hit.f || stairPos(hit.stair); mk.position.set(x, (hit.f ? 0 : heightOf(hit.stair)) + 0.05, z); mk.visible = true; mkT = 1; }

// ---------- clé ----------
const keyG = new THREE.Group(); { const ring = mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16), GOLD, false); ring.position.y = 0.2; keyG.add(ring); const shaft = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 6), GOLD, false); keyG.add(shaft);
  for (const y of [-0.15, -0.08]) { const t = mesh(new THREE.BoxGeometry(0.12, 0.04, 0.03), GOLD, false); t.position.set(0.06, y, 0); keyG.add(t); }
  const gl = new THREE.PointLight('#ffd36a', 3, 4); keyG.add(gl); const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,230,140,1)'); r.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, toneMapped: false, depthWrite: false })); halo.scale.setScalar(1.1); keyG.add(halo); }
keyG.visible = false; scene.add(keyG); let keyFall = 0; const KEY_LAND = new THREE.Vector3(8.1, 0.25, -1.4);

// étincelles à l'ouverture
const spark = { p: null, v: [], on: 0 }; { const n = 120, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); spark.p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff0b0', size: 0.12, transparent: true, toneMapped: false })); spark.p.visible = false; scene.add(spark.p); for (let i = 0; i < n; i++) spark.v.push(new THREE.Vector3(rnd(-1.5, 1.5), rnd(0.5, 3), rnd(0.5, 3))); }
function burst(x, y, z) { const P = spark.p.geometry.attributes.position.array; for (let i = 0; i < P.length / 3; i++) { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; } spark.p.geometry.attributes.position.needsUpdate = true; spark.p.visible = true; spark.on = 2; }


const FXN = 400, fxP = new Float32Array(FXN * 3), fxC = new Float32Array(FXN * 3), fxV = new Float32Array(FXN * 3), fxL = new Float32Array(FXN); let fxI = 0, shake = 0;
const fxG = new THREE.BufferGeometry(); fxG.setAttribute('position', new THREE.BufferAttribute(fxP, 3)); fxG.setAttribute('color', new THREE.BufferAttribute(fxC, 3));
const fxPts = new THREE.Points(fxG, new THREE.PointsMaterial({ size: 0.13, map: tex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); fxPts.frustumCulled = false; scene.add(fxPts);
for (let i = 0; i < FXN; i++) fxP[i * 3 + 1] = -50;
function emit(x, y, z, n, col, speed, life) { for (let k = 0; k < n; k++) { const i = fxI++ % FXN; fxP[i * 3] = x; fxP[i * 3 + 1] = y; fxP[i * 3 + 2] = z; const a = Math.random() * 6.28, b = Math.random() * 3.14 - 1.57, sp = speed * (0.3 + Math.random()); fxV[i * 3] = Math.cos(a) * Math.cos(b) * sp; fxV[i * 3 + 1] = Math.sin(b) * sp + speed * 0.3; fxV[i * 3 + 2] = Math.sin(a) * Math.cos(b) * sp; fxC[i * 3] = col[0]; fxC[i * 3 + 1] = col[1]; fxC[i * 3 + 2] = col[2]; fxL[i] = life * (0.6 + Math.random() * 0.6); } }
function fxStep(dt) { for (let i = 0; i < FXN; i++) { if (fxL[i] > 0) { fxL[i] -= dt; fxV[i * 3 + 1] -= 4 * dt; fxP[i * 3] += fxV[i * 3] * dt; fxP[i * 3 + 1] += fxV[i * 3 + 1] * dt; fxP[i * 3 + 2] += fxV[i * 3 + 2] * dt; const f = Math.max(0, Math.min(1, fxL[i] * 2)); fxC[i * 3] *= 1; if (fxL[i] <= 0) fxP[i * 3 + 1] = -50; else { fxC[i * 3 + 2] = fxC[i * 3 + 2]; } } } fxG.attributes.position.needsUpdate = true; fxG.attributes.color.needsUpdate = true; }

// ---------- son / voix ----------
let muted = false, actx = null; st.aim = 0;
function tone(f, d = 0.45) { if (!actx || muted) return; const o2 = actx.createOscillator(), v = actx.createGain(); o2.frequency.value = f; o2.type = 'triangle'; o2.connect(v); v.connect(actx.destination); v.gain.value = 0.07; v.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + d); o2.start(); o2.stop(actx.currentTime + d + 0.05); }
// musique d'ambiance : nappe douce (Am–F–C–G) + carillons pentatoniques, générée en direct
let musicOn = false, mus = null;
function startMusic() { if (!actx || musicOn) return; musicOn = true; mus = actx.createGain(); mus.gain.value = 0; mus.connect(actx.destination); mus.gain.linearRampToValueAtTime(0.5, actx.currentTime + 3);
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(mus);
  const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]; let ci = 0;
  const pad = () => { if (!musicOn) return; const t0 = actx.currentTime; for (const f of chords[ci++ % 4]) for (const dt of [-4, 4]) { const o = actx.createOscillator(), v = actx.createGain(); o.type = 'sine'; o.frequency.value = f; o.detune.value = dt; o.connect(v); v.connect(lp); v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(0.035, t0 + 2.2); v.gain.linearRampToValueAtTime(0, t0 + 6); o.start(t0); o.stop(t0 + 6.1); } setTimeout(pad, 5000); };
  const penta = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const chime = () => { if (!musicOn) return; if (!muted) { const f = penta[Math.floor(Math.random() * 6)], t0 = actx.currentTime, o = actx.createOscillator(), v = actx.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(v); v.connect(mus); v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(0.05, t0 + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2); o.start(t0); o.stop(t0 + 2.3); } setTimeout(chime, 1800 + Math.random() * 3200); };
  pad(); chime(); }
function setMusicMute() { if (mus) mus.gain.value = muted ? 0 : 0.5; }
function speak(t) { if (muted || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); const vs = speechSynthesis.getVoices(); u.voice = vs.find((v) => v.lang === 'nl-BE') || vs.find((v) => /^nl/.test(v.lang)) || null; u.lang = 'nl-BE'; u.rate = 0.83; speechSynthesis.speak(u); }
$('#sound').onclick = () => { muted = !muted; setMusicMute(); $('#sound').textContent = muted ? '🔇' : '🔊'; if (muted) speechSynthesis?.cancel(); };

// ---------- déroulé de la mission ----------
const MISSION = [
  ['Klim de trap tot boven.', 'Monte l’escalier jusqu’en haut (touche une marche).'],
  ['Muezza zit achter de spiegel. Loop naar de spiegel.', 'Muezza est derrière le miroir. Va en courant jusqu’au miroir (à droite).'],
  ['Pak de sleutel.', 'Ramasse la clé qui brille près du miroir.'],
  ['Loop naar de maanpoort.', 'Va jusqu’à la porte de lune, au fond.'],
];
function ask() { const m = MISSION[st.step]; $('#phrase').textContent = m[0]; $('#hint').textContent = ''; $('#score').textContent = `✦ ${st.step} / ${MISSION.length}`; speak(m[0]); }
function next() { st.step++; tone(660); later(() => tone(880), 140); if (st.step < MISSION.length) ask(); }

const ROUNDS = [
  { q: 'De trap heeft twee delen van zeven treden. Hoeveel treden samen? Schiet op het juiste monster!', fr: 'Deux volées de 7 marches : 7 + 7.', ok: 14, bad: [12, 21, 17] },
  { q: 'Muezza heeft vier manden met zes vissen. Hoeveel vissen zijn dat? Schiet!', fr: '4 paniers de 6 poissons : 4 × 6.', ok: 24, bad: [10, 18, 64] },
  { q: 'Hoeveel is honderd min zevenendertig? Schiet op het juiste monster!', fr: '100 − 37.', ok: 63, bad: [73, 67, 137] },
];
const moons = [], shots = [], MC = new THREE.Vector3(6.8, 1.55, -0.7), ROUND_T = 30;
function signTex(n, grey) { return tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 62); r.addColorStop(0, grey ? '#e3e5ec' : '#fffbe6'); r.addColorStop(0.75, grey ? '#a6abbb' : '#ffe08a'); r.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.fillStyle = grey ? '#555' : '#40254f'; g.font = 'bold 54px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 64, 68); }); }
const starTex = tex(64, 64, (g) => { g.translate(32, 32); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(-32, -32, 64, 64); g.fillStyle = '#fff6b0'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 7 : 16; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
const MCOL = ['#7ed957', '#ff8fb8', '#ffb347', '#6ec6ff', '#c58bff', '#ff6f61'];
const wht = M('#ffffff', { roughness: 0.3 }), blk = M('#1b1030', { roughness: 0.3 }), pinkM = M('#ff5f8a', { roughness: 0.5 }), mouthM = M('#4a1030', { roughness: 0.6 });
function makeMonster(n, k) {
  const g = new THREE.Group(), col = MCOL[k % MCOL.length], bm = M(col, { roughness: 0.55, flatShading: false, emissive: col, emissiveIntensity: 0.12 }), kind = k % 3;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 16), bm); body.castShadow = true; g.add(body); g.userData.body = body;
  const eyes = []; const mkEye = (x, y, r) => { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), wht); e.position.set(x, y, 0.42); const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 10, 8), blk); p.position.set(0, 0, r * 0.78); e.add(p); e.userData.p = p; g.add(e); eyes.push(e); };
  if (kind === 1) mkEye(0, 0.18, 0.28); else { mkEye(-0.2, 0.2, 0.17); mkEye(0.2, 0.2, 0.17); }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), mouthM); mouth.scale.set(1.1, 0.55, 0.4); mouth.position.set(0, -0.16, 0.5); g.add(mouth);
  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.22, 4, 8), pinkM); tongue.position.set(0, -0.34, 0.52); tongue.visible = false; g.add(tongue);
  for (const s2 of [-1, 1]) { if (kind === 0) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 8), M('#fff2c2')); h.position.set(s2 * 0.3, 0.55, 0); h.rotation.z = -s2 * 0.4; g.add(h); }
    if (kind === 2) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), bm); ear.scale.set(0.7, 1, 0.5); ear.position.set(s2 * 0.5, 0.35, 0); g.add(ear); }
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), bm); arm.position.set(s2 * 0.6, -0.05, 0.1); g.add(arm); const ft = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), bm); ft.scale.set(1, 0.6, 1.3); ft.position.set(s2 * 0.25, -0.58, 0.1); g.add(ft); }
  if (kind === 1) { const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5), blk); st2.position.set(0, 0.7, 0); g.add(st2); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), pinkM); bl.position.set(0, 0.95, 0); g.add(bl); }
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(n), transparent: true, toneMapped: false, depthWrite: false })); sign.scale.setScalar(0.95); sign.position.set(0, 1.15, 0); g.add(sign);
  g.userData.eyes = eyes; g.userData.tongue = tongue; g.userData.sign = sign; g.userData.mouth = mouth; g.userData.root = g; return g; }
const SH = { on: false, round: 0, combo: 0, lock: false, t: ROUND_T, total: 0, tries: 0, tick: 0 };
const chronoEl = $('#chrono'), cbar = $('#cbar');
function spawnMoons() { const R = ROUNDS[SH.round]; const nums = [R.ok, ...R.bad].sort(() => Math.random() - 0.5);
  nums.forEach((n, i) => { const g = makeMonster(n, (i + SH.round + SH.tries) | 0); g.scale.setScalar(0.01); Object.assign(g.userData, { n, i, ok: n === R.ok, t: 0, dead: 0, win: 0 }); scene.add(g); moons.push(g); });
  SH.t = ROUND_T; SH.lock = false; $('#phrase').textContent = R.q; $('#hint').textContent = ''; $('#score').textContent = `★ ${SH.round + 1} / ${ROUNDS.length}`; chronoEl.hidden = false; speak(R.q); }
function clearMoons() { moons.splice(0).forEach((o) => scene.remove(o)); }
function startShoot() { SH.on = true; SH.round = 0; SH.total = 0; SH.tries = 0; st.path = []; spawnMoons(); cam.auto = false; cam.yaw = -1.25; cam.pitch = 0.16; cam.dist = 6.4; tone(520); }
function fire(m) { if (SH.lock || m.userData.dead) return; const dx = m.position.x - st.x, dz = m.position.z - st.z; st.h = Math.atan2(dx, dz); st.aim = 0.6; st.path = [];
  const from = new THREE.Vector3(st.x + Math.sin(st.h) * 0.45, st.y + 1.1, st.z + Math.cos(st.h) * 0.45);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.7); s.position.copy(from); scene.add(s); shots.push({ s, from, m, t: 0 }); tone(900, 0.2); }
function confetti(p) { for (const c of [[1, 0.4, 0.5], [0.4, 1, 0.5], [0.4, 0.7, 1], [1, 0.9, 0.3]]) emit(p.x, p.y, p.z, 22, c, 4, 1.1); }
function hitMoon(m) { const p = m.position, u = m.userData;
  if (u.ok) { SH.lock = true; SH.combo++; confetti(p); emit(p.x, p.y, p.z, 40, [1, 1, 1], 5, 0.6); tone(784, 0.4); later(() => tone(988, 0.4), 120); later(() => tone(1319, 0.7), 240); cat.userData.jump = 1; shake = 0.35; u.win = 0.001;
    moons.forEach((o) => { if (o !== m && !o.userData.dead) o.userData.dead = 0.001; });
    later(() => { clearMoons(); SH.round++; if (SH.round >= ROUNDS.length) { SH.on = false; chronoEl.hidden = true; cbar.style.width = '0'; speak('Goed zo!'); $('#phrase').textContent = `Goed zo! ${SH.total.toFixed(0)} s ✦ ${stars()}`; dropKey(); } else spawnMoons(); }, 1300); }
  else { emit(p.x, p.y, p.z, 25, [0.8, 0.8, 1], 2, 0.6); tone(180, 0.2); later(() => tone(140, 0.25), 150); shake = 0.15; u.dead = 0.001; u.tongue = true; u.sign.material.map = signTex(u.n, true); u.tongue && (u.tongue2 = 1); m.userData.tongue.visible = true; $('#hint').textContent = '🤪 Hihi, mis ! — ' + ROUNDS[SH.round].fr; } }
const stars = () => (SH.total <= 50 ? '★★★' : SH.total <= 85 ? '★★☆' : '★☆☆');
$('#help').onclick = () => { if (SH.on) $('#hint').textContent = '💡 ' + ROUNDS[SH.round].fr; else if (MISSION[st.step]) $('#hint').textContent = '💡 ' + MISSION[st.step][1]; };
$('#listen').onclick = () => speak(SH.on ? ROUNDS[SH.round].q : (MISSION[st.step]?.[0] || 'Goed gedaan!'));
function timeUp() { SH.lock = true; SH.tries++; tone(200, 0.5); $('#hint').textContent = '⏰ Tijd om ! Les monstres rigolent… on recommence la manche.'; speak('Tijd om!'); moons.forEach((o) => { o.userData.dead = Math.max(o.userData.dead, 0.001); o.userData.tongue.visible = true; }); later(() => { clearMoons(); if (SH.on) spawnMoons(); }, 1400); }
function dropKey() { keyG.visible = true; keyFall = 0.001; tone(1046, 0.8); next(); }

// ---------- mise à jour ----------
const tmp = new THREE.Vector3();
function update(dt) {
  st.T += dt; ST.T = st.T;
  for (let i = laterQ.length - 1; i >= 0; i--) if (laterQ[i].t <= st.T) { const q = laterQ.splice(i, 1)[0]; q.fn(); }
  // chemin
  let moving = false, spd = 0;
  if (st.step >= 0 && !st.busy && st.path.length) { const w = st.path[0]; spd = st.run ? 4.4 : 2.1;
    if (st.mode === 'floor' && w.f) { const dx = w.f[0] - st.x, dz = w.f[1] - st.z, d = Math.hypot(dx, dz);
      if (d < 0.12) st.path.shift(); else { const s = Math.min(d, spd * dt); const [nx, nz] = pushOut(st.x + dx / d * s, st.z + dz / d * s); const moved = Math.hypot(nx - st.x, nz - st.z); st.x = nx; st.z = nz; st.h = lerpAngle(st.h, Math.atan2(dx, dz), Math.min(1, dt * 12)); moving = moved > 1e-4; if (moved < s * 0.2 && d < 1.2) st.path.shift(); } }
    else if (st.mode === 'floor' && w.u != null) { const [bx, bz] = stairPos(-0.4), dx = bx - st.x, dz = bz - st.z, d = Math.hypot(dx, dz);
      if (d < 0.35) { st.mode = 'stair'; st.u = -0.4; } else { const s = Math.min(d, spd * dt); st.x += dx / d * s; st.z += dz / d * s; st.h = lerpAngle(st.h, Math.atan2(dx, dz), Math.min(1, dt * 12)); moving = true; } }
    else if (st.mode === 'stair') { const tu = w.u != null ? w.u : -0.4, du = tu - st.u, sp = (spd * 0.8) / (SR * SWEEP / NST);
      if (Math.abs(du) < 0.05) { st.path.shift(); if (w.u != null && w.u <= -0.39) { st.mode = 'floor'; } } else { st.u += Math.sign(du) * Math.min(Math.abs(du), sp * dt); moving = true; const [x, z] = stairPos(st.u); const [x2, z2] = stairPos(st.u + Math.sign(du) * 0.2); st.x = x; st.z = z; st.h = lerpAngle(st.h, Math.atan2(x2 - x, z2 - z), Math.min(1, dt * 10)); }
      if (st.mode === 'stair' && st.u <= -0.39 && w.f) st.mode = 'floor'; } }
  if (st.mode === 'stair' && st.u <= -0.39 && st.path[0] && st.path[0].f) st.mode = 'floor';
  const targetY = st.mode === 'stair' ? heightOf(st.u) : 0; st.y += (targetY - st.y) * Math.min(1, dt * 18);
  st.speed += ((moving ? spd : 0) - st.speed) * Math.min(1, dt * 10); st.ph += st.speed * dt * (st.mode === 'stair' ? 2.6 : 1.9);
  const amp = clamp(st.speed / 4.4, 0, 1) * 0.55 + clamp(st.speed / 2.1, 0, 1) * 0.5;
  hero.position.set(st.x, st.y + (moving ? Math.abs(Math.sin(st.ph)) * 0.035 * (1 + amp) : 0), st.z); hero.rotation.y = st.h;
  pose(st.ph, Math.min(amp, 1.15), 0.04 + amp * 0.1, st.mode === 'stair', smooth(0, 0.25, st.aim)); hero.updateMatrixWorld(true);
  // lumière d'ombre qui suit
  key.position.set(st.x - 5, st.y + 12, st.z + 7); key.target.position.set(st.x, st.y, st.z);
  // marches qui s'allument
  if (st.mode === 'stair') for (let s = 0; s < NST; s++) if (st.u >= s && stepGlow[s] === 0) { stepGlow[s] = 1; tone(262 * Math.pow(2, ([0, 2, 4, 7, 9][s % 5] + 12 * Math.floor(s / 5)) / 12), 0.28); emit(st.x, st.y + 0.3, st.z, 8, [1, 0.85, 0.4], 1.5, 0.6); }
  stairSteps.slice(0, NST).forEach((b, s) => { if (stepGlow[s] > 0) { stepGlow[s] = Math.max(0.0001, stepGlow[s] - dt * 0.5); b.material.emissive?.set('#ffd36a'); b.material.emissiveIntensity = stepGlow[s] * 0.35; } });
  // étapes
  if (st.step === 0 && st.mode === 'stair' && st.u >= NST + 0.2) next();
  else if (st.step === 1 && st.mode === 'floor' && !SH.on && !SH.lock && Math.hypot(st.x - 7.9, st.z + 0.6) < 2.2 && !st.busy) { startShoot(); }
  else if (st.step === 2 && Math.hypot(st.x - KEY_LAND.x, st.z - KEY_LAND.z) < 1.1 && keyFall === 0) { keyG.visible = false; st.hasKey = true; tone(880); next(); }
  else if (st.step === 3 && Math.hypot(st.x - 0, st.z - (DOOR_Z + 0.55)) < 1.7 && !st.door) { st.door = 0.001; st.path = []; burst(0, 1.8, DOOR_Z + 0.6); tone(523, 1); later(() => tone(784, 1), 200); later(() => tone(1046, 1.2), 400); speak('Goed gedaan, Soumaya!'); }
  // clé qui tombe / flotte
  if (keyFall > 0) { keyFall += dt; const k = Math.min(1, keyFall / 1.1); keyG.position.set(MIR.x - 0.7 + (KEY_LAND.x - (MIR.x - 0.7)) * k, 3.3 + (KEY_LAND.y - 3.3) * k * k, MIR.z + (KEY_LAND.z - MIR.z) * k); keyG.rotation.y += dt * 6; if (k >= 1) keyFall = 0; }
  else if (keyG.visible) { keyG.position.set(KEY_LAND.x, KEY_LAND.y + 0.12 + Math.sin(st.T * 2.4) * 0.06, KEY_LAND.z); keyG.rotation.y += dt * 2; }
  // porte
  if (st.door > 0) { st.door = Math.min(1, st.door + dt * 0.28); const e = smooth(0, 1, st.door); leaves.forEach(([p, s]) => { p.rotation.y = s * 0 + (s < 0 ? 1 : -1) * e * 1.75; }); decal.material.opacity = 1 - e; doorLight.intensity = e * 14; if (st.door >= 1 && !st.fin) { st.fin = true; end(); } }
  keyhole.intensity = st.door ? 0 : 2 + Math.sin(st.T * 3) * 0.7;
  // étincelles
  if (spark.on > 0) { spark.on -= dt; const P = spark.p.geometry.attributes.position.array; for (let i = 0; i < spark.v.length; i++) { const v = spark.v[i]; P[i * 3] += v.x * dt; P[i * 3 + 1] += (v.y - (2 - spark.on) * 1.5) * dt; P[i * 3 + 2] += v.z * dt; } spark.p.geometry.attributes.position.needsUpdate = true; if (spark.on <= 0) spark.p.visible = false; }
  // petits décors vivants
  if (!(cat.userData.jump > 0)) cat.position.y = 0.35 + Math.sin(st.T * 2) * 0.01; cat.rotation.y = -Math.PI / 2 + Math.sin(st.T * 0.9) * 0.15;
  { const P = dust.geometry.attributes.position, V = dust.userData.v; for (let i = 0; i < V.length; i++) { V[i] += dt * 0.4; P.setY(i, P.getY(i) + Math.sin(V[i]) * dt * 0.08 + dt * 0.04); P.setX(i, P.getX(i) + Math.cos(V[i] * 0.7) * dt * 0.06); if (P.getY(i) > 9.5) P.setY(i, 0.3); } P.needsUpdate = true;
    for (const r of rays) r.material.opacity = 0.2 + 0.1 * Math.sin(st.T * 0.5 + r.userData.ph); composer.passes[3].uniforms.t.value = (st.T % 10) * 0.37; }
  fairy.rotation.y += dt * 0.01; if (mkT > 0) { mkT -= dt * 0.9; mk.scale.setScalar(1 + (1 - mkT) * 0.8); mk.material.opacity = Math.max(0, mkT); if (mkT <= 0) mk.visible = false; }

  // --- action : lunes qui tournent, étoiles filantes, particules ---
  st.aim = Math.max(0, st.aim - dt);
  if (SH.on && !SH.lock) { SH.t -= dt; SH.total += dt; if (SH.t <= 0) timeUp(); else if (SH.t < 6 && Math.floor(SH.t) !== SH.tick) { SH.tick = Math.floor(SH.t); tone(660, 0.1); } }
  if (SH.on) { chronoEl.textContent = '⏱ ' + Math.max(0, Math.ceil(SH.t)); chronoEl.style.background = SH.t < 6 ? '#b3203af0' : ''; cbar.style.width = Math.max(0, SH.t / ROUND_T * 100) + '%'; cbar.style.background = SH.t < 6 ? '#ff4d6d' : '#ffd36a'; }
  moons.forEach((m) => { const u = m.userData; u.t += dt; const ang = u.t * (0.7 + SH.round * 0.25) + u.i * Math.PI / 2, grow = smooth(0, 0.6, u.t);
    m.position.set(MC.x + Math.cos(ang) * 2.2, MC.y + Math.sin(ang * 1.7 + u.i) * 0.4, MC.z + Math.sin(ang) * 2.2);
    const wob = Math.sin(u.t * 6 + u.i * 2); let sx = 1 + wob * 0.06, sy = 1 - wob * 0.06; m.rotation.y = Math.sin(u.t * 2 + u.i) * 0.5 + Math.PI * 0.5 * 0 - 1.1; m.rotation.z = Math.sin(u.t * 3 + u.i) * 0.12;
    u.eyes.forEach((e, j) => { e.userData.p.position.x = Math.sin(u.t * 3 + j) * 0.04; e.userData.p.position.y = Math.cos(u.t * 2.3 + j) * 0.04; });
    u.mouth.scale.y = 0.5 + Math.abs(Math.sin(u.t * 4 + u.i)) * 0.25; let sc = grow;
    if (u.dead) { u.dead += dt; const sh = Math.sin(u.dead * 40) * 0.12 * Math.max(0, 1 - u.dead * 1.3); m.rotation.z += sh; sx *= 1 + Math.sin(u.dead * 18) * 0.1; if (u.dead > 0.7) { const f = u.dead - 0.7; m.position.y += f * f * 6; sc *= Math.max(0, 1 - f * 1.8); } if (u.dead > 1.4 && moons.includes(m)) { scene.remove(m); moons.splice(moons.indexOf(m), 1); } }
    if (u.win) { u.win += dt; m.rotation.y += u.win * 12; sc *= 1 + u.win * 0.5; if (u.win > 0.9) sc *= Math.max(0, 1 - (u.win - 0.9) * 6); }
    m.scale.set(Math.max(0.01, sc * sx * 0.95), Math.max(0.01, sc * sy * 0.95), Math.max(0.01, sc * 0.95)); });
  for (let i = shots.length - 1; i >= 0; i--) { const sh = shots[i]; sh.t += dt / 0.42; const k = Math.min(1, sh.t); sh.s.position.lerpVectors(sh.from, sh.m.position, k); sh.s.position.y += Math.sin(k * Math.PI) * 0.3; sh.s.material.rotation += dt * 12; emit(sh.s.position.x, sh.s.position.y, sh.s.position.z, 2, [1, 0.85, 0.4], 0.6, 0.45); if (k >= 1) { scene.remove(sh.s); shots.splice(i, 1); hitMoon(sh.m); } }
  if (st.speed > 3.2 && st.mode === 'floor') emit(st.x - Math.sin(st.h) * 0.2, 0.08, st.z - Math.cos(st.h) * 0.2, 1, [1, 0.8, 0.5], 0.7, 0.5);
  if (st.mode === 'stair' && st.speed > 0.5) emit(st.x, st.y + 0.05, st.z, 1, [1, 0.9, 0.5], 0.5, 0.5);
  fxStep(dt);
  if (cat.userData.jump > 0) { cat.userData.jump = Math.max(0, cat.userData.jump - dt * 1.4); const j = Math.sin((1 - cat.userData.jump) * Math.PI); cat.position.y = 0.35 + j * 0.9; cat.scale.setScalar(1 + j * 0.12); } else cat.scale.setScalar(1);
  camera.fov += (((innerWidth < innerHeight ? 68 : 52) + (st.speed > 3.2 ? 7 : 0)) - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
  // caméra orbitale
  if (cam.auto) { const goal = st.h + Math.PI; let d = goal - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.yaw += d * Math.min(1, dt * 3); cam.pitch += (0.24 - cam.pitch) * Math.min(1, dt * 3); cam.dist += (5.6 - cam.dist) * Math.min(1, dt * 3); if (Math.abs(d) < 0.02) cam.auto = st.speed > 0.1; }
  cam.tx += (st.x - cam.tx) * Math.min(1, dt * 6); cam.ty += (st.y + 1.35 - cam.ty) * Math.min(1, dt * 6); cam.tz += (st.z - cam.tz) * Math.min(1, dt * 6);
  const cp = Math.cos(cam.pitch); camera.position.set(cam.tx + Math.sin(cam.yaw) * cp * cam.dist, cam.ty + Math.sin(cam.pitch) * cam.dist, cam.tz + Math.cos(cam.yaw) * cp * cam.dist);
  const rr = Math.hypot(camera.position.x, camera.position.z); if (rr > 9.4) { camera.position.x *= 9.4 / rr; camera.position.z *= 9.4 / rr; }
  { const dx = camera.position.x - TRUNK_C.x, dz = camera.position.z - TRUNK_C.z, d = Math.hypot(dx, dz); if (d < 5.2 && camera.position.y < 14) { camera.position.x = TRUNK_C.x + dx / d * 5.2; camera.position.z = TRUNK_C.z + dz / d * 5.2; } }
  if (shake > 0) { shake = Math.max(0, shake - dt); camera.position.x += (Math.random() - 0.5) * shake * 0.4; camera.position.y += (Math.random() - 0.5) * shake * 0.4; }
  if (SH.on) camera.lookAt(cam.tx * 0.5 + MC.x * 0.5, cam.ty + 0.8, cam.tz * 0.5 + MC.z * 0.5); else camera.lookAt(cam.tx, cam.ty, cam.tz);
}
function lerpAngle(a, b, t) { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * t; }
function end() { $('#mission').hidden = true; const s = $('#panel'); s.hidden = false; $('#score').textContent = `✦ ${MISSION.length} / ${MISSION.length}`; s.innerHTML = `<small>✦ MISSION ACCOMPLIE</small><h1>Goed gedaan !</h1><p style="font-size:22px;margin:4px 0">⏱ ${SH.total.toFixed(0)} s &nbsp; ${stars()}</p><p>« De maanpoort is open ! » — La porte de lune s’ouvre sur la scène suivante…</p><button class=gold id=again>Rejouer ↻</button>`; $('#again').onclick = () => location.reload(); }
$('#go').onclick = () => { if (window.AudioContext) actx ??= new AudioContext(); startMusic(); $('#intro').hidden = true; $('#mission').hidden = false; st.step = 0; ask(); cam.auto = true; };

let last = performance.now();
function loop(now) { if (window.__manual) { last = now; requestAnimationFrame(loop); return; } const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); composer.render(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
window.__g = { frame: (dt) => { update(dt); composer.render(); }, SH, fire, moons, startShoot, timeUp, sim: (n) => { for (let i = 0; i < n; i++) update(0.05); }, st, cam, camera, scene, real, tap, routeTo, stairPos, pose, SC, SR, startGame: () => $('#go').click(), hero, cat, THREE };

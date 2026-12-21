// Academy Adventure Engine 3D — moteur commun (Three.js, sans étape de compilation)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KIDS, shuffle, R } from './content.js?v=7';
import { FlightZone } from './flight.js?v=6';
import { loadModel } from './loader.js?v=5';
import { buildDecor } from './decor.js?v=3';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const LANES = [-2.6, 0, 2.6];
const $ = (s) => document.querySelector(s);

// ---------- Sauvegarde (séparée par enfant) ----------
const Store = {
  key: (k) => 'aae3d_' + k,
  load(k) { try { return JSON.parse(localStorage.getItem(this.key(k))) || {}; } catch (e) { return {}; } },
  save(k, d) { try { localStorage.setItem(this.key(k), JSON.stringify(d)); } catch (e) {} },
};

// ---------- Audio (synthèse vocale locale + petits sons Web Audio) ----------
const Audio = {
  ctx: null, on: true,
  init() { if (!this.ctx) try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} },
  beep(f = 880, d = 0.12, type = 'sine', v = 0.15) {
    if (!this.on || !this.ctx) return; const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(this.ctx.destination);
    const t = this.ctx.currentTime; g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d);
  },
  good() { [660, 880, 1320].forEach((f, i) => setTimeout(() => this.beep(f, 0.18, 'triangle'), i * 90)); },
  bad() { this.beep(220, 0.25, 'sine', 0.12); },
  coin() { this.beep(1400, 0.08, 'square', 0.05); },
  say(t, lang = 'fr-BE') {
    if (!this.on || !window.speechSynthesis) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = lang; u.rate = 0.95;
    const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith('fr')); if (v) u.voice = v; speechSynthesis.speak(u);
  },
};

// ---------- Textures utilitaires ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function labelTex(text, opts = {}) {
  return canvasTex(512, 320, (g, w, h) => {
    g.fillStyle = 'rgba(20,12,45,.72)'; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 46); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (opts.count) { // étoiles dessinées (dénombrement)
      const n = opts.count, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min(380 / cols, 200 / rows);
      g.font = `${s * 0.82}px serif`;
      for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, cn = r === rows - 1 && rows > 1 ? n - cols : cols;
        g.fillText('⭐', w / 2 + (c - (cn - 1) / 2) * s, h / 2 + (r - (rows - 1) / 2) * s * 1.05); }
    } else { g.font = '900 150px "Trebuchet MS", system-ui'; g.fillText(String(text), w / 2, h / 2 + 8); }
  });
}

export class Game {
  constructor(kidKey) {
    this.k = kidKey; this.cfg = KIDS[kidKey]; this.save = Store.load(kidKey);
    this.quality = this.save.quality || (matchMedia('(max-width: 900px)').matches ? 'equilibre' : 'ultra');
    this.reduced = !!this.save.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.state = 'intro'; this.paused = false;
    this.lane = 1; this.laneX = 0; this.y = 0; this.vy = 0; this.slideT = 0; this.stumbleT = 0;
    this.score = 0; this.collected = 0; this.qDone = 0; this.qGood = 0; this.firstTry = 0; this.mistakes = [];
    this.objects = []; this.gate = null; this.dist = 0; this.nextSpawn = 30; this.nextGate = 70; this.flightT = 0;
    this.speedMul = 1; this.t = 0; this.speedX = this.save.speedX || 1;
  }

  async start() {
    this.initRenderer(); this.buildWorld(); this.bindInput();
    await this.loadHero();
    this.hud(); this.intro();
    this.clock = new THREE.Clock(); this.loop();
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.setPause(true); });
    this.r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.setPause(true); $('#msg').textContent = 'Le graphisme a été interrompu. Recharge la page.'; });
  }

  // ---------- Rendu ----------
  initRenderer() {
    const q = this.quality;
    const r = this.r = new THREE.WebGLRenderer({ antialias: q !== 'performance', powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, q === 'ultra' ? 2 : q === 'equilibre' ? 1.5 : 1));
    r.setSize(innerWidth, innerHeight); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = q !== 'performance'; r.shadowMap.type = THREE.PCFSoftShadowMap;
    $('#stage').append(r.domElement);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(innerWidth < innerHeight ? 64 : 52, innerWidth / innerHeight, 0.1, 400);
    // rendu cinéma : halo lumineux (bloom) sur cristaux, portails, lucioles
    if (q !== 'performance') { try { const c = this.composer = new EffectComposer(r); c.setPixelRatio(r.getPixelRatio()); c.setSize(innerWidth, innerHeight); c.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), q === 'ultra' ? 0.55 : 0.45, 0.5, 0.86); c.addPass(this.bloom); c.addPass(new OutputPass()); } catch (e) { this.composer = null; } }
    addEventListener('resize', () => { this.cam.aspect = innerWidth / innerHeight; this.cam.fov = innerWidth < innerHeight ? 64 : 52; this.cam.updateProjectionMatrix(); this.r.setSize(innerWidth, innerHeight); if (this.composer) this.composer.setSize(innerWidth, innerHeight); });
  }

  buildWorld() {
    const P = this.cfg.pal, S = this.scene;
    S.background = new THREE.Color(P.fog); S.fog = new THREE.Fog(P.fog, 22, 95);
    S.add(new THREE.HemisphereLight(P.sky, P.amb, 1.2));
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-6, 14, 8); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 40 }); S.add(sun, sun.target);
    // fond peint de l'académie (panorama)
    const bg = new THREE.TextureLoader().load(this.cfg.bg, (t) => { try { const im = t.image, c = document.createElement('canvas'); c.width = 32; c.height = 8; const g = c.getContext('2d'); g.drawImage(im, 0, im.height * 0.78, im.width, im.height * 0.22, 0, 0, 32, 8); const d = g.getImageData(0, 0, 32, 8).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; const col = new THREE.Color(r / n / 255, gg / n / 255, b / n / 255); col.convertSRGBToLinear(); S.fog.color.copy(col); S.background.copy(col); this.gndMat.color.copy(col).lerp(new THREE.Color(P.ground), 0.6); } catch (e) {} }); bg.colorSpace = THREE.SRGBColorSpace;
    const pano = new THREE.Mesh(new THREE.CylinderGeometry(110, 110, 120, 64, 1, true, Math.PI * 0.6, Math.PI * 0.8), new THREE.MeshBasicMaterial({ map: bg, side: THREE.BackSide, fog: false }));
    pano.position.set(0, 50, -6); S.add(pano);
    this.gndMat = new THREE.MeshStandardMaterial({ color: P.ground, roughness: 0.95 }); const gnd = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), this.gndMat);
    gnd.rotation.x = -Math.PI / 2; gnd.position.y = -0.06; gnd.receiveShadow = true; S.add(gnd);
    // piste défilante
    const tt = this.trackTex = canvasTex(512, 512, (g) => {
      for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = (x + y) % 2 ? P.tileA : P.tileB; g.fillRect(x * 86, y * 64, 86, 64); g.strokeStyle = 'rgba(0,0,0,.15)'; g.strokeRect(x * 86, y * 64, 86, 64); }
      g.fillStyle = P.lane; g.globalAlpha = 0.9; [170, 342].forEach((x) => g.fillRect(x - 3, 0, 6, 512)); });
    tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(1, 26); tt.anisotropy = 8;
    const trk = new THREE.Mesh(new THREE.PlaneGeometry(8, 220), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.6 }));
    trk.rotation.x = -Math.PI / 2; trk.position.z = -95; trk.receiveShadow = true; S.add(trk);
    [-4.2, 4.2].forEach((x) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 220), new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.4 })); b.position.set(x, 0.15, -95); b.receiveShadow = true; S.add(b);
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 220), new THREE.MeshBasicMaterial({ color: P.rim })); e.position.set(x, 0.32, -95); S.add(e);
    });
    // lanternes instanciées (défilent)
    const lg = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: P.gold }), 40);
    const pg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.11, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x2a2238, metalness: 0.7, roughness: 0.3 }), 40);
    this.lamps = { lg, pg, z: [] }; for (let i = 0; i < 40; i++) this.lamps.z.push(-(i >> 1) * 9);
    S.add(lg, pg);
    // massifs de végétation instanciés (forme irrégulière, couleurs du monde)
    const bgeo = new THREE.IcosahedronGeometry(1, 4); const bvp = bgeo.attributes.position;
    for (let i = 0; i < bvp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(bvp, i); const n = 1 + 0.16 * Math.sin(v.x * 3.1 + 1.3) * Math.cos(v.y * 2.7 + v.z * 2.3) + 0.06 * Math.sin(v.x * 9 + v.z * 7); v.multiplyScalar(n); v.y *= 0.8; bvp.setXYZ(i, v.x, v.y, v.z); }
    bgeo.computeVertexNormals();
    const NB = this.quality === 'performance' ? 40 : 90;
    const bush = new THREE.InstancedMesh(bgeo, new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: false }), NB);
    const bc = this.k === 'hajar' ? [0xf7a8d8, 0xc9a2ff, 0x9fd8a8, 0xffffff] : this.k === 'zakaria' ? [0x7fd36b, 0x5cbf5a, 0xffd34d, 0x6fc3ff] : [0x2f7a4a, 0x3f8f52, 0x5aa86a, 0xd98fd0];
    this.bushes = { m: bush, d: [] };
    for (let i = 0; i < NB; i++) { const side = i % 2 ? 1 : -1; this.bushes.d.push({ x: side * (5.6 + Math.random() * 6), z: -Math.random() * 120, s: 0.6 + Math.random() * 1.4 }); bush.setColorAt(i, new THREE.Color(bc[R(bc.length)])); }
    bush.castShadow = false; bush.receiveShadow = true; S.add(bush);
    // particules d'ambiance
    const n = this.quality === 'performance' ? 150 : 450, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 36; pos[i * 3 + 1] = Math.random() * 12; pos[i * 3 + 2] = -Math.random() * 120; }
    const pgm = new THREE.BufferGeometry(); pgm.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(pgm, new THREE.PointsMaterial({ color: P.gold, size: 0.1, transparent: true, opacity: 0.8 })); S.add(this.dust);
    // gerbe de réussite (pool)
    const bn = 120, bp = new Float32Array(bn * 3); const bgm = new THREE.BufferGeometry(); bgm.setAttribute('position', new THREE.BufferAttribute(bp, 3));
    this.burst = new THREE.Points(bgm, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0 })); this.burst.v = new Float32Array(bn * 3); S.add(this.burst);
    // matériaux partagés
    this.M = {
      coin: new THREE.MeshStandardMaterial({ color: P.gold, metalness: 1, roughness: 0.25, emissive: P.gold, emissiveIntensity: 0.35 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.7 }),
      glow: new THREE.MeshStandardMaterial({ color: P.rim, emissive: P.rim, emissiveIntensity: 1.3 }),
      post: new THREE.MeshStandardMaterial({ color: 0x3a2c50, roughness: 0.5 }),
    };
    const k = this.k;
    const wrap = canvasTex(256, 256, (g, w, h) => {
      if (k === 'soumaya') { const cols = ['#7a2a3a', '#2a4a7a', '#3a6a3a', '#6a4a2a', '#4a2a6a']; for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % 5]; g.fillRect(0, i * 32, w, 30); g.fillStyle = '#e8c86a'; g.fillRect(0, i * 32 + 6, w, 3); g.fillRect(0, i * 32 + 22, w, 3); } }
      else if (k === 'hajar') { g.fillStyle = '#ff9fd6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.55)'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) { g.beginPath(); g.arc(x * 32 + 16, y * 32 + 16, 6, 0, 7); g.fill(); } g.fillStyle = '#ffd36b'; g.fillRect(w / 2 - 14, 0, 28, h); g.fillRect(0, h / 2 - 14, w, 28); }
      else { g.fillStyle = '#4fb3ff'; g.fillRect(0, 0, w, h); g.font = '48px serif'; g.textAlign = 'center'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.fillText(['⭐', '1', '2', '3'][(x + y) % 4], x * 64 + 32, y * 64 + 48); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); }
    });
    this.M.wood = new THREE.MeshStandardMaterial({ map: wrap, roughness: 0.6 });
    try { this.decor = buildDecor(this); } catch (e) { this.decor = null; }
    this.G = { coin: this.cfg.collect === 'cristal' ? new THREE.OctahedronGeometry(0.36) : this.cfg.collect === 'sphère' ? new THREE.SphereGeometry(0.34, 20, 14) : new THREE.TorusGeometry(0.32, 0.11, 12, 24) };
  }

  async loadHero() {
    const tryLoad = loadModel;
    const g = await tryLoad(this.cfg.altModel && this.save.tenue === 'or' ? this.cfg.altModel : this.cfg.model);
    this.hero = new THREE.Group(); this.scene.add(this.hero);
    if (g) {
      const m = g.scene; m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
      const box = new THREE.Box3().setFromObject(m); const h = box.max.y - box.min.y; const s = 1.9 * (this.cfg.heightM / 1.35) / h;
      m.scale.setScalar(s); m.position.y = -box.min.y * s; m.rotation.y = Math.PI; this.body = m; this.hero.add(m);
      if (g.animations.length) {
        this.mixer = new THREE.AnimationMixer(m); this.run = this.mixer.clipAction(g.animations[0]); this.run.play(); this.acts = { run: this.run };
        const base = (this.cfg.altModel && this.save.tenue === 'or' ? this.cfg.altModel : this.cfg.model).replace('.glb.b64.txt', '');
        await Promise.all(['jump', 'slide', 'win', 't1', 't2', 't3'].map(async (k) => {
          const a = await tryLoad(`${base}_${k}.anim.b64.txt`); if (!a || !a.animations.length) return;
          const clip = a.animations[0]; clip.tracks = clip.tracks.filter((t) => !t.name.endsWith('.position') || /hips/i.test(t.name)); clip.tracks.forEach((t) => { if (t.name.endsWith('.position')) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } } });
          const act = this.mixer.clipAction(clip); act.setLoop(k === 'win' ? THREE.LoopRepeat : THREE.LoopOnce, k === 'win' ? Infinity : 1); act.clampWhenFinished = true; this.acts[k] = act;
        }));
        this.cur = 'run';
      }
      this.heroOk = true;
    } else {
      this.heroOk = false; // modèle absent : on ne remplace pas en silence
      const ph = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1, 6, 12), new THREE.MeshStandardMaterial({ color: 0x888888, wireframe: true })); ph.position.y = 0.9; this.hero.add(ph); this.body = ph;
    }
    if (this.cfg.companion) { const cg = await tryLoad(this.cfg.companion); if (cg) { const cm = cg.scene; cm.traverse((o) => { if (o.isMesh) o.castShadow = true; }); const bx = new THREE.Box3().setFromObject(cm); const cs = 0.55 / (bx.max.y - bx.min.y); cm.scale.setScalar(cs); cm.position.y = -bx.min.y * cs; cm.rotation.y = Math.PI; this.pet = new THREE.Group(); this.pet.add(cm); this.petModel = cm; this.scene.add(this.pet); this.petX = 1.3; } }
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; this.shadow = sh; this.scene.add(sh);
  }

  // ---------- Entrées ----------
  bindInput() {
    addEventListener('keydown', (e) => {
      const k = e.key; if (k === 'ArrowLeft' || k === 'q' || k === 'a') this.move(-1); if (k === 'ArrowRight' || k === 'd') this.move(1);
      if (k === 'ArrowUp' || k === ' ' || k === 'z' || k === 'w') this.jump(); if (k === 'ArrowDown' || k === 's') this.slide(); if (k === 'p' || k === 'Escape') this.setPause(!this.paused); if (k === 't' || k === 'Enter') this.trick();
    });
    let sx = 0, sy = 0, st = 0; const el = $('#stage');
    el.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = performance.now(); Audio.init(); }, { passive: true });
    el.addEventListener('touchend', (e) => { const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return; if (Math.abs(dx) > Math.abs(dy)) this.move(dx > 0 ? 1 : -1); else if (dy < 0) this.jump(); else this.slide(); }, { passive: true });
  }
  move(d) { if (this.fz && this.fz.active) { if (!this.paused) this.fz.input(d); return; } if (this.state !== 'run' || this.paused) return; this.lane = Math.max(0, Math.min(2, this.lane + d)); }
  jump() { if (this.fz && this.fz.active) { if (!this.paused) this.fz.vert(1); return; } if (this.state !== 'run' || this.paused || this.y > 0.01 || this.flightT > 0) return; this.vy = 7.2; this.slideT = 0; this.play('jump', 0.68); Audio.beep(520, 0.1, 'triangle', 0.08); }
  slide() { if (this.fz && this.fz.active) { if (!this.paused) this.fz.vert(-1); return; } if (this.state !== 'run' || this.paused || this.flightT > 0) return; if (this.y > 0.01) this.vy = -12; this.slideT = 0.75; this.play('slide', 0.75); }
  setPause(p) { if (this.state === 'end') return; this.paused = p; $('#pause').classList.toggle('show', p); }

  // ---------- Interface ----------
  hud() {
    const c = this.cfg;
    $('#name').textContent = c.name + ' · ' + c.world;
    const sb = $('#btnSpeed'), SP = [1, 2, 3, 5]; sb.textContent = '⚡×' + this.speedX;
    sb.onclick = () => { this.speedX = SP[(SP.indexOf(this.speedX) + 1) % SP.length]; sb.textContent = '⚡×' + this.speedX; this.save.speedX = this.speedX; Store.save(this.k, this.save); };
    $('#btnPause').onclick = () => this.setPause(!this.paused);
    $('#btnResume').onclick = () => this.setPause(false);
    $('#btnSound').onclick = () => { Audio.on = !Audio.on; $('#btnSound').textContent = Audio.on ? '🔊' : '🔇'; };
    $('#btnListen').onclick = () => { if (this.gate) Audio.say(this.gate.q.say, c.voice); };
    this.joy = { x: 0, y: 0, used: 0 };
    if (this.k === 'zakaria') { document.body.classList.add('joyon'); const J = $('#joy'), K = $('#knob'); J.style.display = ''; let id = null, prev = { x: 0, y: 0 };
      const setK = (e) => { const r = J.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2 - 20; let dx = e.clientX - cx, dy = e.clientY - cy; const L = Math.hypot(dx, dy); if (L > R) { dx *= R / L; dy *= R / L; } K.style.transform = `translate(${dx}px,${dy}px)`; this.joy.x = dx / R; this.joy.y = dy / R; this.joy.used = performance.now();
        if (!(this.fz && this.fz.active)) { if (Math.abs(this.joy.x) > 0.6 && Math.abs(prev.x) <= 0.6) this.move(Math.sign(this.joy.x)); if (this.joy.y < -0.6 && prev.y >= -0.6) this.jump(); if (this.joy.y > 0.6 && prev.y <= 0.6) this.slide(); } prev = { x: this.joy.x, y: this.joy.y }; };
      J.addEventListener('pointerdown', (e) => { id = e.pointerId; J.setPointerCapture(id); Audio.init(); setK(e); });
      J.addEventListener('pointermove', (e) => { if (e.pointerId === id) setK(e); });
      const up = (e) => { if (e.pointerId !== id) return; id = null; K.style.transform = ''; this.joy.x = this.joy.y = 0; prev = { x: 0, y: 0 }; }; J.addEventListener('pointerup', up); J.addEventListener('pointercancel', up); }
    $('#bL').onclick = () => this.move(-1); $('#bR').onclick = () => this.move(1); $('#bJ').onclick = () => this.jump(); $('#bS').onclick = () => this.slide(); const bt = $('#bT'); bt.textContent = this.k === 'zakaria' ? '⚽' : '🤸'; bt.onclick = () => { if (!(this.fz && this.fz.active)) this.trick(); }; bt.onpointerdown = () => { if (this.fz && this.fz.active) this.fz.charge(true); }; bt.onpointerup = bt.onpointerleave = () => { if (this.fz && this.fz.active) this.fz.charge(false); };
    $('#qual').value = this.quality; $('#qual').onchange = (e) => { this.save.quality = e.target.value; Store.save(this.k, this.save); location.reload(); };
    $('#rm').checked = this.reduced; $('#rm').onchange = (e) => { this.reduced = e.target.checked; this.save.reduced = this.reduced; Store.save(this.k, this.save); };
    if (c.altModel) { const t = $('#tenue'); t.parentElement.style.display = ''; t.value = this.save.tenue || 'lilas'; t.onchange = (e) => { this.save.tenue = e.target.value; Store.save(this.k, this.save); location.reload(); }; }
    if (!this.heroOk) $('#warn').textContent = '⚠️ Modèle 3D de ' + c.name + ' manquant : silhouette provisoire.';
  }
  updHud() { $('#score').textContent = '⭐ ' + this.score; $('#coll').textContent = this.collected + ' ' + this.cfg.collect + (this.collected > 1 ? 's' : ''); $('#prog').style.width = (this.qDone / this.cfg.questions * 100) + '%'; }
  intro() {
    const c = this.cfg; $('#introT').textContent = c.name; $('#introW').textContent = c.world + ' · ' + c.level;
    if (c.flight) { const fb = $('#goFly'); fb.style.display = ''; fb.onclick = () => { this.flyNow = true; $('#go').onclick(); }; }
    $('#go').onclick = () => { Audio.init(); $('#intro').classList.remove('show'); this.state = 'run'; this.introCam = 1.6;
      if (this.cfg.flight && (this.flyNow || new URLSearchParams(location.search).get('flight'))) { this.flewOnce = true; setTimeout(() => this.startFlight(), 300); }
      Audio.say(this.k === 'zakaria' ? 'C’est parti Zakaria !' : `C’est parti, ${c.name} ! Va dans le bon portail.`, c.voice); };
  }

  // ---------- Génération du parcours ----------
  spawnCoins(lane, z, n, y = 1) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.G.coin, this.M.coin); m.position.set(LANES[lane], y, z - i * 2.2); m.castShadow = this.quality === 'ultra'; this.scene.add(m); this.objects.push({ type: 'coin', m, lane, y }); } }
  spawnObstacle(lane, z, kind) {
    const G = new THREE.Group(); G.position.set(LANES[lane], 0, z);
    if (kind === 'low') { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.5), this.M.wood); b.position.y = 0.33; b.castShadow = true; G.add(b); const r = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.07, 0.55), this.M.glow); r.position.y = 0.68; G.add(r); }
    else if (kind === 'high') { const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 0.3), this.M.glow); bar.position.y = 1.35; G.add(bar); [-1.1, 1.1].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.45, 10), this.M.post); p.position.set(x, 0.72, 0); G.add(p); }); }
    else { const b = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 1.4, 1, 1, 1), this.M.wood); b.rotation.y = 0.08; b.position.y = 1; b.castShadow = true; G.add(b); const r = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.1, 1.05), this.M.glow); r.position.y = 2; G.add(r); }
    this.scene.add(G); this.objects.push({ type: 'obs', kind, m: G, lane });
  }
  spawnPattern() {
    const z = -85;
    const young = this.k === 'zakaria';
    const free = R(3);
    for (let l = 0; l < 3; l++) {
      if (l === free) { this.spawnCoins(l, z, young ? 4 : 5); continue; }
      const r = Math.random();
      if (young) { if (r < 0.35) this.spawnObstacle(l, z, 'low'); }
      else if (r < 0.33) this.spawnObstacle(l, z, 'low'); else if (r < 0.55) this.spawnObstacle(l, z, 'high'); else if (r < 0.7) this.spawnObstacle(l, z, 'block'); else this.spawnCoins(l, z - 3, 3, 1.9);
    }
  }
  spawnGate(retry) {
    const q = retry || this.cfg.gen(this.save.level || 1);
    if (retry) q.choices = shuffle(q.choices);
    const G = new THREE.Group(); G.position.z = -95;
    q.choices.forEach((v, i) => {
      const col = this.cfg.pal.portal[i];
      const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.3, metalness: 0.5, roughness: 0.25 });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.13, 14, 40, Math.PI), mat); arch.position.set(LANES[i], 1.75, 0); G.add(arch);
      [-1.15, 1.15].forEach((dx) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 1.75, 12), mat); p.position.set(LANES[i] + dx, 0.87, 0); G.add(p); });
      const veil = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.9), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.2, depthWrite: false })); veil.position.set(LANES[i], 1.45, 0); G.add(veil);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.375), new THREE.MeshBasicMaterial({ map: labelTex(v, { count: q.count ? v : 0 }), transparent: true, depthWrite: false }));
      lab.position.set(LANES[i], 3.55, 0); G.add(lab);
    });
    this.scene.add(G); this.gate = { G, q, shown: false, retry: !!retry };
  }

  // ---------- Boucle ----------
  loop() {
    requestAnimationFrame(() => this.loop());
    const ts = +new URLSearchParams(location.search).get('t') || 1; const dt = Math.min(this.clock.getDelta(), 0.05) * ts; this.t += dt;
    if (this.fz && this.fz.active) { if (!this.paused) this.fz.update(dt); if (this.fz.active) { this.r.render(this.fz.scene, this.fz.cam); return; } }
    if (!this.paused) this.update(dt);
    if (this.composer) this.composer.render(); else this.r.render(this.scene, this.cam);
  }
  update(dt) {
    const c = this.cfg;
    if (this.mixer) { if (this.run) this.run.timeScale = this.state === 'run' ? Math.min(2.4, Math.max(0.35, this.speedMul * this.speedX)) * 1.1 : 0.4; this.mixer.update(dt); }
    // vitesse : ralenti net pendant la question
    let target = 1;
    if (this.gate && this.gate.G.position.z > -48) target = c.slowFactor / this.speedX;
    if (this.stumbleT > 0) { this.stumbleT -= dt; target = Math.min(target, 0.35); }
    if (this.state !== 'run') target = 0;
    this.speedMul += (target - this.speedMul) * Math.min(1, dt * 3);
    const v = c.speed * this.speedX * this.speedMul * (1 + Math.min(this.dist / 2000, 0.25)), dz = v * dt;
    this.dist += dz;
    this.trackTex.offset.y += dz / 220 * 26 / 1;
    // lanternes
    const lamps = this.lamps, mtx = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) { lamps.z[i] += dz; if (lamps.z[i] > 10) lamps.z[i] -= 180; const x = i % 2 ? 4.55 : -4.55;
      mtx.makeTranslation(x, 2.35, lamps.z[i]); lamps.lg.setMatrixAt(i, mtx); mtx.makeTranslation(x, 1.1, lamps.z[i]); lamps.pg.setMatrixAt(i, mtx); }
    lamps.lg.instanceMatrix.needsUpdate = lamps.pg.instanceMatrix.needsUpdate = true;
    const B = this.bushes; const q4 = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    B.d.forEach((b, i) => { b.z += dz; if (b.z > 10) b.z -= 125; ps.set(b.x, b.s * 0.55, b.z); sc.setScalar(b.s); q4.setFromAxisAngle(ps.set(0, 1, 0), i * 1.7); ps.set(b.x, b.s * 0.55, b.z); mtx.compose(ps, q4, sc); B.m.setMatrixAt(i, mtx); }); B.m.instanceMatrix.needsUpdate = true;
    if (this.decor) this.decor.update(dz, dt);
    const dp = this.dust.geometry.attributes.position; for (let i = 0; i < dp.count; i++) { let z = dp.getZ(i) + dz * 0.5; if (z > 8) z -= 128; dp.setZ(i, z); } dp.needsUpdate = true;
    // génération
    if (this.state === 'run') {
      this.nextSpawn -= dz; this.nextGate -= dz;
      if (!this.gate && this.nextGate <= 0 && this.qDone < c.questions) this.spawnGate();
      else if (this.nextSpawn <= 0 && !(this.gate && this.gate.G.position.z > -100)) { this.spawnPattern(); this.nextSpawn = this.k === 'zakaria' ? 34 : 24; }
    }
    // personnage
    this.laneX += (LANES[this.lane] - this.laneX) * Math.min(1, dt * 12);
    if (this.flightT > 0) { this.flightT -= dt; const tgt = this.flightT > 0.8 ? 3.2 : 0; this.y += (tgt - this.y) * Math.min(1, dt * 3); if (this.flightT <= 0) { this.y = 0; $('#msg').textContent = ''; } }
    else { this.vy -= 22 * dt; this.y = Math.max(0, this.y + this.vy * dt); if (this.y === 0) this.vy = 0; }
    if (this.slideT > 0) this.slideT -= dt;
    if (this.trickT > 0) this.trickT -= dt;
    if (this.ball) { const B = this.ball, m = this.ballM; B.t += dt; B.vy -= 14 * dt; m.position.z += (B.vz + dz / Math.max(dt, 1e-4) * 0) * dt; m.position.y = Math.max(0.32, m.position.y + B.vy * dt); if (m.position.y <= 0.32 && B.vy < 0) B.vy = -B.vy * 0.55; m.rotation.x -= dt * 15;
      if (this.gate && m.position.z <= this.gate.G.position.z + 0.5) { this.lane = B.lane; this.scene.remove(m); this.ball = null; $('#msg').textContent = '⚽ BUT !'; this.answer(this.gate); }
      else if (B.t > 2.2) { this.scene.remove(m); this.ball = null; } }
    if (this.acts && this.state === 'run' && this.cur !== 'run' && this.celebT <= 0 && this.slideT <= 0 && this.trickT <= 0 && this.y === 0 && this.flightT <= 0) this.play('run');
    this.hero.position.set(this.laneX, this.y, 0);
    const lean = (LANES[this.lane] - this.laneX) * -0.12;
    this.hero.rotation.z = lean; this.hero.rotation.x = this.flightT > 0 ? -0.5 : 0;
    const sl = this.slideT > 0 && !(this.acts && this.acts.slide) ? 0.55 : 1; this.hero.scale.set(1, this.hero.scale.y + (sl - this.hero.scale.y) * Math.min(1, dt * 14), 1);
    if (this.celebT > 0) { this.celebT -= dt; if (!(this.acts && this.acts.win)) this.body.rotation.y = Math.PI + (1 - this.celebT / 0.8) * Math.PI * 2; else this.body.rotation.y += (0 - this.body.rotation.y) * Math.min(1, dt * 8); } else if (this.heroOk) this.body.rotation.y += (Math.PI - this.body.rotation.y) * Math.min(1, dt * 8);
    if (this.pet) { // Muezza suit Soumaya en petits bonds, du côté libre
      const side = this.lane === 2 ? -1.2 : 1.2; this.petX += (this.laneX + side - this.petX) * Math.min(1, dt * 4);
      const hop = this.state === 'run' ? Math.abs(Math.sin(this.t * 9 * Math.max(0.4, this.speedMul))) * 0.28 : 0;
      this.pet.position.set(this.petX, hop + (this.flightT > 0 ? this.y : 0), 0.6); this.petModel.rotation.x = -Math.cos(this.t * 9) * 0.12 * (this.state === 'run' ? 1 : 0);
      if (this.celebT > 0) this.pet.position.y += Math.sin((0.8 - this.celebT) / 0.8 * Math.PI) * 0.8;
    }
    this.shadow.position.set(this.laneX, 0.02, 0); this.shadow.scale.setScalar(1 / (1 + this.y * 0.4));
    this.sun.position.set(this.laneX - 6, 14, 8); this.sun.target.position.set(this.laneX, 0, -2);
    // objets
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const o = this.objects[i]; o.m.position.z += dz; const z = o.m.position.z;
      if (o.type === 'coin') { o.m.rotation.y += dt * 3; if (Math.abs(z) < 0.7 && o.lane === this.lane && Math.abs((this.y + 1) - o.y) < 1.1) { this.collect(o); this.objects.splice(i, 1); continue; } }
      if (o.type === 'obs' && !o.hit && Math.abs(z) < 0.5 && o.lane === this.lane && this.flightT <= 0) {
        const ok = this.trickT > 0 || (o.kind === 'low' && this.y > 0.55) || (o.kind === 'high' && this.slideT > 0);
        if (!ok) { o.hit = true; this.stumble(); }
      }
      if (z > 8) { this.scene.remove(o.m); this.objects.splice(i, 1); }
    }
    // portail pédagogique
    if (this.gate) {
      const g = this.gate; g.G.position.z += dz; const z = g.G.position.z;
      if (!g.shown && z > -70) { g.shown = true; this.showQuestion(g.q); }
      if (z > 0) this.answer(g);
    }
    // gerbe
    if (this.burst.material.opacity > 0) { const p = this.burst.geometry.attributes.position, V = this.burst.v; for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) + V[i * 3] * dt, p.getY(i) + V[i * 3 + 1] * dt, p.getZ(i) + V[i * 3 + 2] * dt); V[i * 3 + 1] -= 6 * dt; } p.needsUpdate = true; this.burst.material.opacity -= dt * 0.8; }
    // caméra de poursuite (douce)
    const portrait = innerWidth < innerHeight;
    const intro = this.introCam > 0 ? (this.introCam -= dt, this.introCam) : 0;
    const cx = this.laneX * 0.55 + intro * 2.5, cy = (portrait ? 3.6 : 3.1) + this.y * 0.55 + intro * 1.5, cz = (portrait ? 6.2 : 5.4) + intro * 2;
    const k = this.reduced ? 2 : 5;
    this.cam.position.x += (cx - this.cam.position.x) * Math.min(1, dt * k); this.cam.position.y += (cy - this.cam.position.y) * Math.min(1, dt * k); this.cam.position.z += (cz - this.cam.position.z) * Math.min(1, dt * k);
    this.cam.lookAt(this.laneX * 0.4, 1.2 + this.y * 0.4, -7);
    if (this.state === 'intro' && !this.camInit) { this.cam.position.set(4, 4, 9); this.camInit = true; }
  }

  trick() {
    if (this.state !== 'run' || this.paused || (this.fz && this.fz.active) || this.trickT > 0 || this.y > 0.01) return;
    const ks = ['t1', 't2', 't3'].filter((k) => this.acts && this.acts[k]); if (!ks.length) return;
    const k = ks[this.trickN = ((this.trickN || 0) + 1) % ks.length]; this.trickT = 1.15; this.vy = 8.2; this.slideT = 0; this.play(k, 1.15);
    const now = this.t; this.combo = now - (this.lastTrick || -9) < 3.5 ? (this.combo || 1) + 1 : 1; this.lastTrick = now;
    const pts = 25 * this.combo; this.score += pts; this.updHud(); this.fireBurst(); Audio.beep(780, 0.12, 'triangle', 0.1);
    const names = this.k === 'zakaria' ? { t1: '⚽ Frappe !', t2: '⚽ Volée !', t3: '⚽ Retourné !' } : { t1: '🤸 Salto !', t2: '🤸 Flip sur les mains !', t3: '🤸 Salto arrière !' };
    $('#msg').textContent = names[k] + ' +' + pts + (this.combo > 1 ? ' · combo ×' + this.combo : ''); clearTimeout(this.msgT); this.msgT = setTimeout(() => { $('#msg').textContent = ''; }, 1400);
    if (this.k === 'zakaria') this.kickBall();
  }
  kickBall() {
    if (!this.ballM) { const t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let i = 0; i < 10; i++) { const x = (i % 5) * 52 + 26 + (i > 4 ? 26 : 0), y = i > 4 ? 90 : 38; g.beginPath(); for (let a = 0; a < 5; a++) { const an = a / 5 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(an) * 14, y + Math.sin(an) * 14); } g.fill(); } });
      this.ballM = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); this.ballM.castShadow = true; }
    const b = this.ballM; this.scene.add(b); b.position.set(this.laneX, 0.6, -0.6); this.ball = { lane: this.lane, vz: -26, vy: 6, t: 0 };
  }
  say(t) { Audio.say(t, this.cfg.voice); }
  sfx(n) { Audio[n] && Audio[n](); }
  play(name, dur) {
    if (!this.acts || !this.acts[name] || this.cur === name) return;
    const next = this.acts[name], prev = this.acts[this.cur];
    next.reset(); if (dur) next.timeScale = next.getClip().duration / dur; else next.timeScale = 1;
    next.enabled = true; next.setEffectiveWeight(1); next.play(); if (prev) next.crossFadeFrom(prev, 0.12, true); this.cur = name;
  }
  collect(o) { this.scene.remove(o.m); this.collected++; this.score += 10; Audio.coin(); this.updHud(); }
  stumble() { this.stumbleT = 0.9; Audio.bad(); $('#msg').textContent = this.k === 'zakaria' ? 'Oups ! Pas grave 💪' : 'Oups ! Attention à l’obstacle.'; setTimeout(() => { if (this.flightT <= 0) $('#msg').textContent = ''; }, 1200); }
  showQuestion(q) {
    $('#qText').textContent = q.text; $('#qBox').classList.add('show'); $('#qHint').textContent = this.k === 'zakaria' ? '' : 'Va dans le bon portail — la course ralentit';
    Audio.say(q.say, this.cfg.voice);
  }
  answer(g) {
    const q = g.q, chosen = q.choices[this.lane], ok = chosen === q.ok;
    this.scene.remove(g.G); this.gate = null; $('#qBox').classList.remove('show');
    const s = this.save; s.skills = s.skills || {}; const sk = s.skills[q.skill] = s.skills[q.skill] || { tries: 0, ok: 0 }; sk.tries++;
    if (ok) {
      sk.ok++; this.qDone++; this.qGood++; if (!g.retry) this.firstTry++; this.score += g.retry ? 50 : 100;
      Audio.good(); this.celebT = this.acts && this.acts.win ? 1.3 : 0.8; this.play('win'); this.fireBurst();
      const praise = ['Bravo !', 'Super !', 'Génial !', 'Excellent !'][R(4)]; $('#msg').textContent = '✅ ' + praise; Audio.say(praise + ' ' + (this.k === 'zakaria' ? '' : q.explain), this.cfg.voice);
      setTimeout(() => { if (this.flightT <= 0) $('#msg').textContent = ''; }, 1600);
      if (this.cfg.flight && this.qGood === 1 && !this.flewOnce) { this.flewOnce = true; setTimeout(() => this.startFlight(), 1500); }
      this.nextGate = this.qDone >= this.cfg.questions ? 1e9 : (this.k === 'zakaria' ? 80 : 95);
      if (this.qDone >= this.cfg.questions) setTimeout(() => this.finish(), 2200);
    } else {
      Audio.bad(); this.stumbleT = 1.6; this.mistakes.push(q);
      $('#msg').innerHTML = '💡 ' + q.explain + '<br><small>On réessaie !</small>'; Audio.say('Ce n’est pas grave. ' + q.explain + ' On réessaie !', this.cfg.voice);
      setTimeout(() => { $('#msg').textContent = ''; }, 4200);
      this.nextGate = 1e9; setTimeout(() => this.spawnGate(q), 2500);
    }
    Store.save(this.k, s); this.updHud();
  }
  fireBurst() {
    const p = this.burst.geometry.attributes.position, V = this.burst.v;
    for (let i = 0; i < p.count; i++) { p.setXYZ(i, this.laneX, 1.4 + this.y, -0.5); const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4; V[i * 3] = Math.cos(a) * s; V[i * 3 + 1] = 3 + Math.random() * 5; V[i * 3 + 2] = Math.sin(a) * s * 0.5; }
    p.needsUpdate = true; this.burst.material.opacity = 1; this.burst.material.color.set(this.cfg.pal.gold);
  }
  startFlight() {
    this.fz = this.fz || new FlightZone(this); this.state = 'fly';
    this.objects.forEach((o) => this.scene.remove(o.m)); this.objects = []; if (this.gate) { this.scene.remove(this.gate.G); this.gate = null; }
    this.fz.start((done) => { this.qDone += done; this.firstTry += done; this.updHud(); this.state = 'run'; this.nextSpawn = 20; this.nextGate = 60; if (this.qDone >= this.cfg.questions) setTimeout(() => this.finish(), 800); });
  }
  finish() {
    this.state = 'end'; const c = this.cfg, s = this.save; this.celebT = 999; this.play('win');
    s.best = Math.max(s.best || 0, this.score); s.sessions = (s.sessions || 0) + 1;
    const stars = this.firstTry >= c.questions ? 3 : this.firstTry >= c.questions - 2 ? 2 : 1; s.stars = (s.stars || 0) + stars;
    if (this.firstTry >= c.questions - 1) s.level = Math.min(2, (s.level || 1) + 1);
    Store.save(this.k, s);
    $('#endStars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    $('#endScore').textContent = `${this.score} points · ${this.collected} ${c.collect}s · meilleur : ${s.best}`;
    $('#endSkills').innerHTML = `Réussi du premier coup : <b>${this.firstTry} / ${c.questions}</b>` + (this.mistakes.length ? '<br>À revoir : ' + [...new Set(this.mistakes.map((m) => m.text.replace(' = ?', '').replace(' !', '')))].slice(0, 4).join(' · ') : '<br>Aucune erreur, bravo !');
    $('#end').classList.add('show'); Audio.say(`Bravo ${c.name} ! Tu as gagné ${stars} étoile${stars > 1 ? 's' : ''} !`, c.voice);
    $('#again').onclick = () => location.reload();
  }
}

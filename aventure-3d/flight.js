// AAE3D — séquence de vol énergétique (Zakaria). Effets et décor originaux.
import * as THREE from 'three';
import { loadModel } from './loader.js?v=4';

// bruit de valeur lissé (déterministe)
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 5; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; }
const groundH = (x, z) => fbm(x * 0.004, z * 0.004) * 30 + fbm(x * 0.02 + 7, z * 0.02) * 4;

function glowTex(inner, outer) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function starLabel(n) { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d');
  g.fillStyle = 'rgba(15,20,60,.7)'; g.beginPath(); g.roundRect(10, 10, 492, 280, 60); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; g.stroke();
  const cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min(400 / cols, 200 / rows); g.font = `${s * 0.85}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), cc = i % cols, cn = r === rows - 1 && rows > 1 ? n - cols : cols; g.fillText('⭐', 256 + (cc - (cn - 1) / 2) * s, 150 + (r - (rows - 1) / 2) * s * 1.05); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export class FlightZone {
  constructor(game) { this.g = game; this.active = false; this.built = false; }

  build() {
    const S = this.scene = new THREE.Scene(); this.built = true;
    const sky = 0x6fb6ff; S.background = new THREE.Color(sky); S.fog = new THREE.Fog(0xbfe2ff, 120, 900);
    // ciel dégradé
    const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {},
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; void main(){ float h = clamp(p.y*1.4,0.,1.); vec3 c = mix(vec3(.80,.92,1.), vec3(.18,.45,.95), pow(h,.7)); gl_FragColor = vec4(c,1.); }' });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyM); S.add(this.sky);
    S.add(new THREE.HemisphereLight(0xdff0ff, 0x4a7a3a, 1.3));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.4); sun.position.set(-200, 300, 100); S.add(sun);
    // terrain
    const W = 900, L = 3600, seg = this.g.quality === 'performance' ? 90 : 160;
    const tg = new THREE.PlaneGeometry(W, L, seg, seg * 3); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -L / 2 + 150);
    const pos = tg.attributes.position, col = new Float32Array(pos.count * 3), cA = new THREE.Color(0x6fcf4f), cB = new THREE.Color(0x3f9a3a), cC = new THREE.Color(0xc98a4a), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = groundH(x, z); pos.setY(i, h);
      const n = fbm(x * 0.03, z * 0.03); tmp.copy(cA).lerp(cB, n); if (fbm(x * 0.008 + 3, z * 0.008) > 0.62) tmp.lerp(cC, 0.75); col.set([tmp.r, tmp.g, tmp.b], i * 3); }
    tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.computeVertexNormals();
    S.add(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
    // plateaux rocheux (mesas) — cylindres déformés, flancs ocre, sommet vert
    const mg = new THREE.CylinderGeometry(1, 1.25, 1, 18, 4); const mp = mg.attributes.position, mcol = new Float32Array(mp.count * 3);
    for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i), a = Math.atan2(z, x); const r = 1 + 0.18 * Math.sin(a * 5 + y * 3) + 0.08 * Math.sin(a * 13);
      mp.setXYZ(i, x * r, y, z * r); const top = y > 0.45; const c = top ? new THREE.Color(0x5cbf4a) : new THREE.Color(0xb5713a).lerp(new THREE.Color(0x8a5028), (y + 0.5)); mcol.set([c.r, c.g, c.b], i * 3); }
    mg.setAttribute('color', new THREE.BufferAttribute(mcol, 3)); mg.computeVertexNormals();
    const NM = 140, mesa = new THREE.InstancedMesh(mg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), NM), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
    for (let i = 0; i < NM; i++) { const x = (Math.random() - 0.5) * 700, z = 100 - Math.random() * 3300; const w = 8 + Math.random() * 26, h = 10 + Math.random() * 28; p3.set(x, groundH(x, z) + h / 2 - 2, z); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6); sc.set(w, h, w * (0.7 + Math.random() * 0.6)); m4.compose(p3, q, sc); mesa.setMatrixAt(i, m4); }
    S.add(mesa);
    // arbres (couronnes rondes + tronc)
    const NT = this.g.quality === 'performance' ? 250 : 600;
    const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x2f8a3a, roughness: 0.8, flatShading: true }), NT);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.25, 0.35, 1, 6), new THREE.MeshStandardMaterial({ color: 0x6a4a2a }), NT);
    for (let i = 0; i < NT; i++) { const x = (Math.random() - 0.5) * 800, z = 120 - Math.random() * 3400, y = groundH(x, z), s = 2 + Math.random() * 2.5;
      p3.set(x, y + s * 1.6, z); sc.setScalar(s); q.identity(); m4.compose(p3, q, sc); crown.setMatrixAt(i, m4); crown.setColorAt(i, new THREE.Color().setHSL(0.28 + Math.random() * 0.06, 0.55, 0.3 + Math.random() * 0.12));
      p3.set(x, y + s * 0.5, z); sc.set(s, s * 1.2, s); m4.compose(p3, q, sc); trunk.setMatrixAt(i, m4); }
    S.add(crown, trunk);
    // nuages (sprites doux)
    const ct = glowTex('rgba(255,255,255,.95)', 'rgba(255,255,255,.55)');
    for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, depthWrite: false, opacity: 0.85 })); s.position.set((Math.random() - 0.5) * 900, 90 + Math.random() * 90, 50 - Math.random() * 3300); s.scale.set(60 + Math.random() * 80, 25 + Math.random() * 25, 1); S.add(s); }
    // montagnes lointaines
    const mtn = new THREE.CylinderGeometry(1100, 1100, 160, 96, 1, true); const mtp = mtn.attributes.position;
    for (let i = 0; i < mtp.count; i++) if (mtp.getY(i) > 0) { const a = Math.atan2(mtp.getZ(i), mtp.getX(i)); mtp.setY(i, 80 * (0.3 + fbm(a * 3 + 10, 1.3)) ); }
    mtn.computeVertexNormals(); const mtnM = new THREE.Mesh(mtn, new THREE.MeshBasicMaterial({ color: 0x7fa6c8, side: THREE.BackSide, fog: false })); mtnM.position.y = 0; S.add(mtnM); this.mtn = mtnM;
    // effets du héros : aura, tourbillons de vent, lignes de vitesse, sphères
    this.aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,255,220,1)', 'rgba(255,200,60,.55)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); this.aura.scale.set(5, 5, 1);
    const swirlTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 4, 256, 24); const t = new THREE.CanvasTexture(c); return t; })();
    this.swirls = new THREE.Group(); this.fx = new THREE.Group(); S.add(this.fx);
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 2.2 + k * 2.1, r = 1.1 + t * 0.7; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, t * 5)); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.06 + k * 0.02, 6), new THREE.MeshBasicMaterial({ map: swirlTex, color: 0xffffff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      this.swirls.add(tube); }
    const NL = 70; this.lines = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), NL); this.lineD = [];
    for (let i = 0; i < NL; i++) this.lineD.push({ a: Math.random() * 6.28, r: 4 + Math.random() * 10, z: -Math.random() * 60 });
    S.add(this.lines);
    this.orbG = new THREE.SphereGeometry(0.9, 16, 12); this.orbM = new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0xff8a00, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.2 });
    this.orbs = []; this.rings = null;
    this.cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.5, 3000);
    this.dragons = [new Dragon(S, { body: 0xd23a2a, belly: 0xffc23a, phase: 0, len: 70, rad: 2.6, scale: 1.7 }), new Dragon(S, { body: 0x2a6ad2, belly: 0xdfe8ff, phase: 2.3, len: 60, rad: 2.2, scale: 1.45 }), new Dragon(S, { body: 0x2e9a5a, belly: 0xffe27a, phase: 4.1, len: 52, rad: 2.0, scale: 1.3 })];
    // Soumaya et Hajar volent avec Zakaria
    this.mates = [];
    const self = this;
    [['models/soumaya.glb.b64.txt', 'models/soumaya_win.anim.b64.txt', -8, 'rgba(255,120,200,.55)'], ['models/hajar.glb.b64.txt', 'models/hajar_win.anim.b64.txt', 8, 'rgba(190,140,255,.55)']].forEach(([mu, au, ox, ac]) => {
      loadModel(mu).then((gm) => { if (!gm) return; const m = gm.scene; m.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); const bx = new THREE.Box3().setFromObject(m); const s = 1.9 / (bx.max.y - bx.min.y) * 1.55; m.scale.setScalar(s); m.position.y = -bx.min.y * s; m.rotation.y = Math.PI;
        const grp = new THREE.Group(); grp.add(m); const au2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,255,255,1)', ac), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); au2.scale.set(8, 8, 1); au2.position.y = 1.7; grp.add(au2);
        const mate = { grp, ox, aura: au2, x: ox, ph: Math.random() * 6 }; S.add(grp); self.mates.push(mate);
        loadModel(au).then((ga) => { if (!ga) return; const mix = new THREE.AnimationMixer(m); const clip = ga.animations[0]; clip.tracks = clip.tracks.filter((t) => !t.name.endsWith('.position')); const act = mix.clipAction(clip); act.play(); mix.setTime(clip.duration * 0.32); act.paused = true; mate.mix = mix; });
      });
    });
    this.burst = new THREE.Mesh(new THREE.TorusGeometry(3, 0.5, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(this.burst);
  }

  start(onDone) {
    if (!this.built) this.build();
    const g = this.g; this.onDone = onDone; this.active = true; this.t = 0; this.z = 0; this.x = 0; this.alt = 70; this.col = 1; this.vx = 0; this.speed = 28; this.slow = 1; this.done = 0; this.need = 3; this.phase = 'takeoff';
    // le héros passe dans la scène de vol
    this.prevParent = g.hero.parent; this.scene.add(g.hero); this.fx.add(this.aura, this.swirls); this.swirls.position.set(0, 0, 0.5);
    g.hero.scale.set(2.6, 2.6, 2.6);
    // pose de vol : bras levés (clip victoire figé), corps à l'horizontale
    if (g.acts && g.acts.win) { this.pose = g.acts.win; g.mixer.stopAllAction(); this.pose.reset().play(); this.pose.paused = false; this.pose.time = this.pose.getClip().duration * 0.32; this.pose.paused = true; g.mixer.update(0); g.cur = 'win'; }
    g.body.rotation.y = Math.PI;
    for (let i = 0; i < 30; i++) this.addOrb(-60 - i * 18, (i % 3) - 1);
    this.ringAt = -260; this.spawnRings();
    this.flash(); document.getElementById('msg').textContent = 'Vol énergétique ! ⬅️ ➡️'; setTimeout(() => { if (this.active && document.getElementById('msg').textContent.startsWith('Vol')) document.getElementById('msg').textContent = ''; }, 3000);
    g.say('Zakaria s’envole ! Touche gauche ou droite pour voler !');
  }
  colX(c) { return (c - 1) * 16; }
  addOrb(z, c) { const m = new THREE.Mesh(this.orbG, this.orbM); m.position.set(this.colX(c + 1), this.alt + Math.sin(z * 0.05) * 2, z); this.scene.add(m); this.orbs.push(m); }
  spawnRings(retry) {
    const q = retry || this.g.cfg.gen(this.g.save.level || 1); if (retry) q.choices = q.choices.slice().sort(() => Math.random() - 0.5);
    const G = new THREE.Group(); G.position.z = this.z + this.ringAt;
    q.choices.forEach((n, i) => { const c = [0xffc43a, 0x3ad0ff, 0xff6fd0][i];
      const ring = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.55, 12, 48), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 })); ring.position.set(this.colX(i), this.alt, 0); G.add(ring);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,255,255,.9)', `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},.4)`), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); glow.scale.set(16, 16, 1); glow.position.copy(ring.position); G.add(glow);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.7), new THREE.MeshBasicMaterial({ map: starLabel(n), transparent: true, depthWrite: false })); lab.position.set(this.colX(i), this.alt + 9, 0); G.add(lab); });
    this.scene.add(G); this.rings = { G, q, shown: false, retry: !!retry };
  }
  input(d) { if (!this.active) return; this.col = Math.max(0, Math.min(2, this.col + d)); }
  flash() { const f = document.getElementById('flash'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = 'opacity .7s'; f.style.opacity = 0; }); }

  update(dt) {
    const g = this.g; this.t += dt;
    // ralenti pendant la question
    let target = 1; if (this.rings && this.rings.G.position.z - this.z > -110) target = 0.33; this.slow += (target - this.slow) * Math.min(1, dt * 3);
    const v = this.speed * this.slow * (this.slow > 0.9 ? this.g.speedX : 1), dz = v * dt; this.z -= dz;
    const tx = this.colX(this.col); this.vx = (tx - this.x) * 3; this.x += this.vx * dt;
    const bob = Math.sin(this.t * 2) * 0.6;
    const h = g.hero; h.position.set(this.x, this.alt + bob, this.z);
    h.rotation.set(-1.25, 0, -this.vx * 0.03); // corps à l'horizontale, inclinaison dans les virages
    this.fx.position.set(this.x, this.alt + bob + 0.6, this.z - 1.8);
    this.mates.forEach((m, i) => { const ox = m.ox * (innerWidth < innerHeight ? 0.42 : 1); m.x += (this.x + ox - m.x) * Math.min(1, dt * 2); const b2 = Math.sin(this.t * 2.2 + m.ph) * 0.8; m.grp.position.set(m.x, this.alt + 1.2 + b2, this.z - 2); m.grp.rotation.set(-1.25, 0, -this.vx * 0.03); m.aura.material.opacity = 0.5 + Math.sin(this.t * 10 + i) * 0.15; });
    this.dragons.forEach((d, i) => { const ph = d.o.phase, tt = this.t; d.update(dt, new THREE.Vector3(this.x * 0.5 + Math.sin(tt * 0.35 + ph) * (30 + i * 12), this.alt + 10 + Math.sin(tt * 0.6 + ph) * 7 + i * 5, this.z - 55 - i * 25 + Math.cos(tt * 0.27 + ph) * 20)); });
    this.aura.material.opacity = 0.55 + Math.sin(this.t * 12) * 0.15; const as = 7 + Math.sin(this.t * 9) * 0.7; this.aura.scale.set(as, as, 1);
    this.swirls.rotation.z = this.t * 6; this.swirls.children.forEach((s, i) => { s.material.opacity = (0.3 + 0.2 * Math.sin(this.t * 4 + i)) * this.slow; });
    // lignes de vitesse autour du héros
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1 + this.slow * 2), p = new THREE.Vector3();
    this.lineD.forEach((L, i) => { L.z += dz * 2.2; if (L.z > 10) { L.z -= 70; L.a = Math.random() * 6.28; } p.set(this.x + Math.cos(L.a) * L.r, this.alt + Math.sin(L.a) * L.r, this.z + L.z); m4.compose(p, q, sc); this.lines.setMatrixAt(i, m4); });
    this.lines.instanceMatrix.needsUpdate = true; this.lines.material.opacity = 0.15 + 0.4 * this.slow;
    // sphères
    for (let i = this.orbs.length - 1; i >= 0; i--) { const o = this.orbs[i]; o.rotation.y += dt * 3;
      if (o.position.distanceTo(h.position) < 4.5) { this.scene.remove(o); this.orbs.splice(i, 1); g.collected++; g.score += 10; g.sfx('coin'); g.updHud(); continue; }
      if (o.position.z > this.z + 20) { this.scene.remove(o); this.orbs.splice(i, 1); } }
    // anneaux pédagogiques
    const R = this.rings;
    if (R) { const rz = R.G.position.z;
      if (!R.shown && rz - this.z > -180) { R.shown = true; g.showQuestion(R.q); }
      if (this.z < rz) { const ok = R.q.choices[this.col] === R.q.ok; this.scene.remove(R.G); this.rings = null; document.getElementById('qBox').classList.remove('show');
        if (ok) { this.done++; g.qGood++; g.score += 100; g.sfx('good'); g.say(['Bravo !', 'Super !', 'Génial !'][this.done % 3] + ' Zakaria !'); this.boost(); document.getElementById('msg').textContent = '✅ Bravo !';
          if (this.done >= this.need) { this.phase = 'landing'; this.landT = 2.2; g.say('Bravo champion ! On atterrit !'); } else { this.ringAt = -300; setTimeout(() => this.active && this.spawnRings(), 900); for (let i = 0; i < 10; i++) this.addOrb(this.z - 80 - i * 16, (i % 3) - 1); } }
        else { g.sfx('bad'); g.say('Pas grave ! ' + R.q.explain + ' On réessaie !'); document.getElementById('msg').innerHTML = '💡 ' + R.q.explain; this.ringAt = -220; setTimeout(() => this.active && this.spawnRings(R.q), 1500); }
        setTimeout(() => { if (this.active) document.getElementById('msg').textContent = ''; }, 2500); } }
    // gerbe d'énergie (anneau qui s'agrandit)
    if (this.burst.material.opacity > 0) { this.burst.scale.multiplyScalar(1 + dt * 4); this.burst.material.opacity -= dt * 1.4; this.burst.position.set(this.x, this.alt, this.z - 2); }
    // caméra : derrière, au-dessus, regard plongeant vers l'avant (comme une vue aérienne)
    const camT = new THREE.Vector3(this.x * 0.85, this.alt + 4.2, this.z + 9.5);
    if (this.phase === 'takeoff' && this.t < 1.5) camT.add(new THREE.Vector3(6 * (1.5 - this.t), -4 * (1.5 - this.t), 6 * (1.5 - this.t)));
    this.cam.position.lerp(camT, Math.min(1, dt * (g.reduced ? 2 : 4))); this.cam.lookAt(this.x * 0.95, this.alt - 0.5, this.z - 25);
    this.cam.aspect = innerWidth / innerHeight; this.cam.fov = innerWidth < innerHeight ? 72 : 60; this.cam.updateProjectionMatrix();
    this.sky.position.set(this.x, 0, this.z); this.mtn.position.set(this.x, 0, this.z);
    if (this.phase === 'landing') { this.landT -= dt; if (this.landT <= 0) this.end(); }
  }
  boost() { this.burst.material.opacity = 0.9; this.burst.scale.setScalar(1); this.speed = 40; setTimeout(() => { this.speed = 28; }, 1200); }
  end() {
    const g = this.g; this.active = false; this.flash();
    this.prevParent.add(g.hero); g.hero.rotation.set(0, 0, 0); g.hero.scale.set(1, 1, 1);
    if (this.pose) { this.pose.paused = false; this.pose.stop(); } if (g.acts) { g.cur = null; g.play('run'); }
    this.orbs.forEach((o) => this.scene.remove(o)); this.orbs = []; if (this.rings) { this.scene.remove(this.rings.G); this.rings = null; }
    document.getElementById('msg').textContent = ''; if (this.onDone) this.onDone(this.done);
  }
}

// ---------- Dragon serpentin original (corps qui ondule en suivant la trace de sa tête) ----------
export class Dragon {
  constructor(scene, opts) {
    this.o = Object.assign({ body: 0xd23a2a, belly: 0xffc23a, len: 46, rad: 1.3, segs: 70, phase: 0 }, opts);
    const o = this.o, RS = 10; this.RS = RS;
    const g = this.geo = new THREE.BufferGeometry(); const n = (o.segs + 1) * RS;
    this.pos = new Float32Array(n * 3); const col = new Float32Array(n * 3), idx = [];
    const cb = new THREE.Color(o.body), cy = new THREE.Color(o.belly), tc = new THREE.Color();
    for (let i = 0; i <= o.segs; i++) for (let j = 0; j < RS; j++) { const a = j / RS * Math.PI * 2; tc.copy(cb).lerp(cy, Math.max(0, -Math.sin(a)) ** 1.5); if ((i + j) % 4 === 0) tc.multiplyScalar(0.88); col.set([tc.r, tc.g, tc.b], (i * RS + j) * 3); }
    for (let i = 0; i < o.segs; i++) for (let j = 0; j < RS; j++) { const a = i * RS + j, b = i * RS + (j + 1) % RS, c = (i + 1) * RS + j, d = (i + 1) * RS + (j + 1) % RS; idx.push(a, c, b, b, c, d); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.25 })); this.mesh.frustumCulled = false; scene.add(this.mesh);
    // tête
    const H = this.head = new THREE.Group(); const hm = new THREE.MeshStandardMaterial({ color: o.body, roughness: 0.4, metalness: 0.25 }), gm = new THREE.MeshStandardMaterial({ color: o.belly, roughness: 0.4, metalness: 0.5 });
    const skull = new THREE.Mesh(new THREE.SphereGeometry(1.7, 18, 14), hm); skull.scale.set(1, 0.85, 1.2); H.add(skull);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 2.6, 14), hm); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.3, -2.2); H.add(snout);
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 2.4, 14), gm); jaw.rotation.x = Math.PI / 2 + 0.25; jaw.position.set(0, -1, -1.9); H.add(jaw); this.jaw = jaw;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), hm); nose.position.set(0, -0.2, -3.5); nose.scale.set(1.1, 0.7, 0.8); H.add(nose);
    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff6a0, emissive: 0xffd000, emissiveIntensity: 0.8 })); eye.position.set(s * 0.95, 0.55, -0.9); H.add(eye);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0x111111 })); pup.position.set(s * 1.05, 0.6, -1.22); H.add(pup);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.2, 10), gm); horn.position.set(s * 0.9, 1.6, 0.9); horn.rotation.set(0.9, 0, s * -0.35); H.add(horn);
      const pts = []; for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(s * (1 + k * 0.45), -0.4 - Math.sin(k * 0.5) * 0.8, -3.2 + k * 0.5));
      const wh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07, 5), gm); H.add(wh);
    });
    // crinière (pics dorés le long du dos)
    this.spikes = new THREE.InstancedMesh(new THREE.ConeGeometry(0.35, 1.3, 6), gm, Math.floor(o.segs / 3)); scene.add(this.spikes);
    // pattes (4 petites griffes dorées)
    this.legs = []; for (let k = 0; k < 4; k++) { const L = new THREE.Mesh(new THREE.ConeGeometry(0.35 * (o.scale || 1), 2.2 * (o.scale || 1), 8), gm); scene.add(L); this.legs.push(L); }
    H.scale.setScalar(o.scale || 1); scene.add(H); this.trail = []; this.t = o.phase;
  }
  update(dt, headPos) {
    const o = this.o; this.t += dt;
    this.trail.unshift(headPos.clone()); if (this.trail.length > 600) this.trail.pop();
    // échantillonne la trace par distance (le corps suit le chemin de la tête)
    const step = o.len / o.segs, pts = [this.trail[0].clone()]; let k = 0, carry = 0, A = this.trail[0].clone();
    while (pts.length <= o.segs && k < this.trail.length - 1) {
      const Bp = this.trail[k + 1], d = A.distanceTo(Bp);
      if (carry + d >= step) { const f = (step - carry) / Math.max(d, 1e-6); A = A.clone().lerp(Bp, f); pts.push(A.clone()); carry = 0; }
      else { carry += d; k++; A = Bp.clone(); }
    }
    while (pts.length <= o.segs) { const l = pts[pts.length - 1], pl = pts[pts.length - 2] || l.clone().add(new THREE.Vector3(0, 0, -1)); pts.push(l.clone().add(l.clone().sub(pl).normalize().multiplyScalar(step))); }
    if (this.trail.length > 400) this.trail.length = 400;
    const up = new THREE.Vector3(0, 1, 0), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), v = new THREE.Vector3(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
    let si = 0;
    for (let i = 0; i <= o.segs; i++) {
      const p = pts[i], pn = pts[Math.min(i + 1, o.segs)], pp = pts[Math.max(i - 1, 0)]; T.subVectors(pn, pp).normalize(); if (T.lengthSq() < 1e-6) T.set(0, 0, 1);
      B.crossVectors(T, up).normalize(); N.crossVectors(B, T).normalize();
      const u = i / o.segs, r = o.rad * (u < 0.08 ? 0.8 + u * 2.5 : 1 - Math.pow(Math.max(0, u - 0.15) / 0.85, 1.4) * 0.92) * (1 + 0.06 * Math.sin(u * 40 - this.t * 6));
      for (let j = 0; j < this.RS; j++) { const a = j / this.RS * Math.PI * 2; v.copy(p).addScaledVector(N, Math.sin(a) * r).addScaledVector(B, Math.cos(a) * r); this.pos.set([v.x, v.y, v.z], (i * this.RS + j) * 3); }
      if (i % 3 === 1 && si < this.spikes.count) { v.copy(p).addScaledVector(N, r * 1.05); q.setFromUnitVectors(up, N.clone().addScaledVector(T, 0.6).normalize()); sc.setScalar(r / o.rad); m4.compose(v, q, sc); this.spikes.setMatrixAt(si++, m4); }
      if (i === 12 || i === 14 || i === 30 || i === 32) { const L = this.legs[[12, 14, 30, 32].indexOf(i)]; const s = i % 4 === 0 ? 1 : -1; L.position.copy(p).addScaledVector(B, s * r * 1.1).addScaledVector(N, -r * 0.8); L.quaternion.setFromUnitVectors(up, N.clone().negate().addScaledVector(T, 0.8).normalize()); }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); this.spikes.instanceMatrix.needsUpdate = true;
    const T0 = new THREE.Vector3().subVectors(pts[0], pts[2]).normalize(); this.head.position.copy(pts[0]); this.head.lookAt(pts[0].clone().sub(T0)); // le museau (-z local) regarde vers l'avant
    this.head.rotateY(Math.PI); this.jaw.rotation.x = Math.PI / 2 + 0.2 + 0.15 * Math.sin(this.t * 3);
  }
}

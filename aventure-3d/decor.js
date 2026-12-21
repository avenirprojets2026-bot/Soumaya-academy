// Décor premium procédural (sans crédits) : forêt stylisée, cristaux lumineux,
// lucioles, rayons de lumière et brume au sol. Tout défile avec la course.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadModel } from './loader.js?v=5';

const rnd = (a, b) => a + Math.random() * (b - a);

function softDot() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rayTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 64, 0);
  h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const THEMES = {
  soumaya: { leaf: [0x2f8a4e, 0x3fa35a, 0x1f6e43, 0x5bb86a], trunk: 0x5a3b26, crystal: [0x8ff0ff, 0xc79bff, 0x7dffc8], fly: 0xfff1a0, ray: 0xfff2c4, mist: 0xbfe8d0 },
  hajar: { leaf: [0xff9fd0, 0xffb8e0, 0xc9a2ff, 0xffd1ec], trunk: 0x8a5a6a, crystal: [0xff8fe0, 0xb48cff, 0xfff0a8], fly: 0xffe3fb, ray: 0xfff0fa, mist: 0xffe6f6 },
  zakaria: { leaf: [0x6fd35a, 0x8fe06a, 0x4fbf5a, 0xffd34d], trunk: 0x7a5232, crystal: [0x6fd0ff, 0xffe066, 0x8cffb0], fly: 0xfff6b0, ray: 0xffffff, mist: 0xe6f4ff },
};

export function buildDecor(game) {
  const S = game.scene, perf = game.quality === 'performance', T = THEMES[game.k] || THEMES.soumaya;
  const LOOP = 140, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const dot = softDot();

  // --- Arbres stylisés : tronc + 3 étages de feuillage arrondi ---
  const NT = perf ? 22 : 46;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.38, 3.2, 8), new THREE.MeshStandardMaterial({ color: T.trunk, roughness: 0.9 }), NT);
  let cg = new THREE.IcosahedronGeometry(1, 4); cg.deleteAttribute('normal'); cg.deleteAttribute('uv'); cg = mergeVertices(cg); const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { p.fromBufferAttribute(cp, i); p.multiplyScalar(1 + 0.12 * Math.sin(p.x * 4 + p.z * 3) * Math.cos(p.y * 5)); p.y *= 0.72; cp.setXYZ(i, p.x, p.y, p.z); }
  cg.computeVertexNormals();
  const crown = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ roughness: 0.8 }), NT * 3);
  const trees = [];
  for (let i = 0; i < NT; i++) {
    const side = i % 2 ? 1 : -1; trees.push({ x: side * rnd(7.5, 22), z: -rnd(0, LOOP), s: rnd(0.9, 1.9), r: rnd(0, 6.28) });
    for (let j = 0; j < 3; j++) crown.setColorAt(i * 3 + j, new THREE.Color(T.leaf[(i + j) % T.leaf.length]).multiplyScalar(0.85 + j * 0.12));
  }
  trunk.receiveShadow = crown.receiveShadow = true; S.add(trunk, crown);

  // --- Cristaux lumineux en grappes + halo ---
  const NC = perf ? 14 : 30;
  const cry = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.88 }), NC * 3);
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), NC);
  const crystals = [];
  for (let i = 0; i < NC; i++) {
    const side = i % 2 ? 1 : -1, col = new THREE.Color(T.crystal[i % T.crystal.length]);
    crystals.push({ x: side * rnd(5.2, 9), z: -rnd(0, LOOP), s: rnd(0.6, 1.3), r: rnd(0, 6.28), ph: rnd(0, 6.28) });
    for (let j = 0; j < 3; j++) cry.setColorAt(i * 3 + j, col); halo.setColorAt(i, col);
  }
  S.add(cry, halo);

  // --- Lucioles (scintillent, montent doucement) ---
  const NF = perf ? 120 : 320, fp = new Float32Array(NF * 3), fph = [];
  for (let i = 0; i < NF; i++) { fp[i * 3] = (Math.random() < 0.5 ? -1 : 1) * rnd(3, 16); fp[i * 3 + 1] = rnd(0.3, 6); fp[i * 3 + 2] = -rnd(0, LOOP); fph.push(rnd(0, 6.28)); }
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const fmat = new THREE.PointsMaterial({ color: T.fly, size: 0.32, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 });
  const flies = new THREE.Points(fgeo, fmat); S.add(flies);

  // --- Rayons de lumière (attachés à la caméra, ne défilent pas) ---
  const rays = new THREE.Group(), rt = rayTex();
  for (let i = 0; i < (perf ? 3 : 6); i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd(2.5, 5), 28), new THREE.MeshBasicMaterial({ map: rt, color: T.ray, transparent: true, opacity: rnd(0.07, 0.14), depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
    m.position.set(rnd(-14, 14), 9, -rnd(18, 40)); m.rotation.z = 0.38 + rnd(-0.08, 0.08); m.userData.base = m.material.opacity; m.userData.ph = rnd(0, 6.28);
    rays.add(m);
  }
  S.add(rays);

  // --- Brume au sol de chaque côté de la piste ---
  const mist = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dot, color: T.mist, transparent: true, opacity: 0.1, depthWrite: false }), perf ? 8 : 16);
  const mists = []; for (let i = 0; i < mist.count; i++) mists.push({ x: (i % 2 ? 1 : -1) * rnd(5, 14), z: -rnd(0, LOOP), s: rnd(5, 10) });
  S.add(mist);


  // --- Décors sculptés 3D (monde premium) ---
  const L = () => (Math.random() < 0.5 ? -1 : 1);
  // [fichier, nombre, placement -> [x, hauteur, y], intensité lumineuse, rôle]
  const PREM = {
    soumaya: { f: (n) => n, stone: [150, 45, -8, -22], gap: '#3d4a36', moss: 'rgba(70,130,60,.55)', grass: ['#2f6b33', '#3f8a3e', '#265a2b', '#6fb04f'], spec: [
      ['arbre', perf ? 6 : 10, () => [L() * rnd(9.5, 18), rnd(9, 13)], 0, 'tree'],
      ['cristaux', perf ? 4 : 8, () => [L() * rnd(5.4, 7.8), rnd(1.6, 2.6)], 0.9, 'side'],
      ['champis', perf ? 5 : 10, () => [L() * rnd(5.2, 8.5), rnd(0.9, 1.4)], 0.55, 'side'],
      ['ruines', perf ? 2 : 3, () => [L() * rnd(10, 14), rnd(4.5, 6)], 0, 'far'],
      ['coffre', 2, () => [L() * 5.6, 1.1], 0.25, 'face'],
      ['portail', 1, () => [0, 12.5], 0.45, 'arch']] },
    hajar: { f: (n) => 'hajar_' + n, stone: [228, 50, -12, -4], gap: '#e7b9d6', moss: 'rgba(255,170,220,.6)', grass: ['#9fd88f', '#b7e8a5', '#86c77a', '#f7b6dc'], spec: [
      ['arbre', perf ? 6 : 10, () => [L() * rnd(9.5, 18), rnd(8, 11)], 0, 'tree'],
      ['cristaux', perf ? 4 : 8, () => [L() * rnd(5.4, 7.8), rnd(1.5, 2.4)], 0.9, 'side'],
      ['fleurs', perf ? 5 : 10, () => [L() * rnd(5.2, 8.5), rnd(1.0, 1.5)], 0.5, 'side'],
      ['maison', perf ? 2 : 3, () => [L() * rnd(10, 14), rnd(4, 5.5)], 0.15, 'face'],
      ['doudou', 2, () => [L() * 6.4, 2.4], 0, 'face'],
      ['portail', 1, () => [0, 11.5], 0.4, 'arch']] },
    zakaria: { f: (n) => 'zakaria_' + n, stone: [215, 35, -5, -30], gap: '#8fcf7a', moss: 'rgba(120,200,90,.55)', grass: ['#56b84a', '#6fcf5c', '#44a03e', '#ffe066'], spec: [
      ['arbre', perf ? 6 : 10, () => [L() * rnd(9.5, 18), rnd(8, 11)], 0, 'tree'],
      ['blocs', perf ? 4 : 8, () => [L() * rnd(5.6, 8), rnd(1.4, 2.2)], 0.12, 'side'],
      ['etoiles', perf ? 5 : 10, () => [L() * rnd(5.2, 8.5), rnd(1.0, 1.5)], 0.8, 'side'],
      ['ile', perf ? 2 : 3, () => [L() * rnd(11, 16), rnd(4.5, 6), rnd(4, 7)], 0.1, 'far'],
      ['trophee', 2, () => [L() * 5.8, 1.7], 0.3, 'face'],
      ['but', 1, () => [0, 9.5], 0.45, 'arch']] },
  };
  const W = PREM[game.k];
  const props = [];
  if (W) (async () => {
    const D = 'models/deco/';
    const spec = W.spec;
    const box = new THREE.Box3(), sz = new THREE.Vector3(), ctr = new THREE.Vector3();
    for (const [name, n, place, glow, role] of spec) {
      const g = await loadModel(D + W.f(name) + '.glb.b64.txt'); if (!g) continue;
      const base = g.scene; base.updateMatrixWorld(true); box.setFromObject(base); box.getSize(sz); box.getCenter(ctr);
      base.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; const m = o.material; if (m && glow && m.map) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = glow; } if (m) m.needsUpdate = true; } });
      for (let i = 0; i < n; i++) {
        const [x, h, y0] = place(); const k = h / sz.y;
        const wrap = new THREE.Group(), inner = base.clone(true);
        inner.position.set(-ctr.x, -box.min.y, -ctr.z); wrap.add(inner); wrap.scale.setScalar(k);
        wrap.rotation.y = role === 'arch' ? 0 : role === 'face' ? (x < 0 ? Math.PI / 2 : -Math.PI / 2) : rnd(0, 6.28);
        const z = role === 'arch' ? -70 : -(LOOP / n) * i - rnd(0, LOOP / n);
        wrap.position.set(x, y0 || 0, z); S.add(wrap); props.push({ o: wrap, name, place, role, y0: y0 || 0 });
      }
    }
    // piste en pavés, herbe au sol, massifs simples retirés
    try { const Wd = W;
      if (game.bushes) game.bushes.m.visible = false;
      const tc = game.trackTex && game.trackTex.image;
      if (tc && tc.getContext) {
        const g = tc.getContext('2d'), W = tc.width, H = tc.height;
        g.fillStyle = Wd.gap; g.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 28) for (let x = -20; x < W; x += 0) {
          const w = rnd(34, 62), h = rnd(22, 27), sh = Wd.stone[0] + Math.random() * Wd.stone[1] | 0;
          g.fillStyle = `rgb(${sh},${Math.max(0, Math.min(255, sh + Wd.stone[2]))},${Math.max(0, Math.min(255, sh + Wd.stone[3]))})`; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(x + 4, y + 3, w - 10, 5, 3); g.fill();
          if (Math.random() < 0.35) { g.fillStyle = Wd.moss; g.beginPath(); g.ellipse(x + rnd(4, w - 4), y + rnd(3, h - 3), rnd(4, 10), rnd(3, 6), 0, 0, 7); g.fill(); }
          x += w;
        }
        g.globalAlpha = 0.85; g.fillStyle = '#ffd76b'; [170, 342].forEach((x) => { for (let y = 0; y < H; y += 32) { g.beginPath(); g.arc(x, y + 16, 4, 0, 7); g.fill(); } }); g.globalAlpha = 1;
        game.trackTex.needsUpdate = true;
      }
      if (game.gndMat) {
        const gt = document.createElement('canvas'); gt.width = gt.height = 256; const g2 = gt.getContext('2d');
        g2.fillStyle = Wd.grass[0]; g2.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 2600; i++) { const v = Math.random(); g2.strokeStyle = v < 0.5 ? Wd.grass[1] : v < 0.85 ? Wd.grass[2] : Wd.grass[3]; g2.beginPath(); const x = Math.random() * 256, y = Math.random() * 256; g2.moveTo(x, y); g2.lineTo(x + rnd(-2, 2), y - rnd(3, 8)); g2.stroke(); }
        const t2 = new THREE.CanvasTexture(gt); t2.colorSpace = THREE.SRGBColorSpace; t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(90, 90);
        game.gndMat.map = t2; game.gndMat.color.set(0xffffff); game.gndMat.needsUpdate = true;
      }
    } catch (e) {}
    // les arbres sculptés remplacent les arbres simples
    if (props.some((p) => p.role === 'tree')) { trunk.visible = crown.visible = false; }
  })();
  let t = 0;
  function update(dz, dt) {
    t += dt;
    trees.forEach((b, i) => {
      b.z += dz; if (b.z > 12) { b.z -= LOOP; b.x = (i % 2 ? 1 : -1) * rnd(7.5, 22); }
      q.setFromAxisAngle(up, b.r);
      p.set(b.x, 1.6 * b.s, b.z); s.set(b.s, b.s, b.s); m4.compose(p, q, s); trunk.setMatrixAt(i, m4);
      const sway = Math.sin(t * 0.8 + b.r) * 0.04;
      [[3.3, 1.9], [4.5, 1.5], [5.5, 1.0]].forEach(([h, r], j) => { p.set(b.x + sway * h, h * b.s, b.z); s.setScalar(r * b.s * 1.15); m4.compose(p, q, s); crown.setMatrixAt(i * 3 + j, m4); });
    });
    trunk.instanceMatrix.needsUpdate = crown.instanceMatrix.needsUpdate = true;

    const cam = game.cam;
    crystals.forEach((c, i) => {
      c.z += dz; if (c.z > 12) c.z -= LOOP;
      [[0, 1.0, 0], [0.45, 0.65, 0.5], [-0.4, 0.55, -0.6]].forEach(([ox, sc, tilt], j) => {
        q.setFromAxisAngle(p.set(Math.sin(c.r + j), 0, Math.cos(c.r + j)).normalize(), tilt * 0.6); const h = 0.9 * sc * c.s;
        s.set(0.55 * sc * c.s, 1.8 * sc * c.s, 0.55 * sc * c.s); p.set(c.x + ox * c.s, h, c.z + ox * 0.3); m4.compose(p, q, s); cry.setMatrixAt(i * 3 + j, m4);
      });
      const pulse = 2.6 + Math.sin(t * 2 + c.ph) * 0.4; p.set(c.x, 0.9 * c.s, c.z);
      q.copy(cam.quaternion); s.setScalar(pulse * c.s); m4.compose(p, q, s); halo.setMatrixAt(i, m4);
    });
    cry.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true;

    const a = fgeo.attributes.position;
    for (let i = 0; i < NF; i++) { let z = a.getZ(i) + dz * 0.8; if (z > 10) z -= LOOP; a.setZ(i, z); a.setY(i, a.getY(i) + Math.sin(t * 1.3 + fph[i]) * dt * 0.25); }
    a.needsUpdate = true; fmat.size = 0.28 + Math.sin(t * 3) * 0.05;

    rays.position.copy(cam.position); rays.position.y = 0; rays.children.forEach((m) => { m.material.opacity = m.userData.base * (0.75 + 0.25 * Math.sin(t * 0.6 + m.userData.ph)); });

    mists.forEach((m, i) => { m.z += dz; if (m.z > 12) m.z -= LOOP; q.setFromAxisAngle(p.set(1, 0, 0), -Math.PI / 2); p.set(m.x, 0.08 + i * 0.002, m.z); s.set(m.s, m.s * 0.6, 1); m4.compose(p, q, s); mist.setMatrixAt(i, m4); });
    mist.instanceMatrix.needsUpdate = true;
    for (const p of props) { p.o.position.z += dz; if (p.o.position.z > 14) { p.o.position.z -= LOOP; if (p.role !== 'arch' && p.role !== 'face') p.o.position.x = p.place()[0]; } if (p.role === 'arch') p.o.rotation.z = Math.sin(t * 0.3) * 0.02; if (p.y0) p.o.position.y = p.y0 + Math.sin(t * 0.6 + p.o.position.x) * 0.3; }
  }
  update(0, 0);
  return { update };
}

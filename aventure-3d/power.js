// AAE3D — transformations énergétiques de Zakaria (effets originaux, tout en code)
import * as THREE from 'three';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

export const LEVELS = [
  { name: 'Normal', hair: null, aura: 0xffe2a0, rim: 0x000000 },
  { name: 'Aura dorée', hair: 0xffd23a, aura: 0xffc02e, rim: 0xffb000 },
  { name: 'Aura bleue', hair: 0x4fd0ff, aura: 0x3aa8ff, rim: 0x2a8cff },
  { name: 'Aura argentée', hair: 0xf2f6ff, aura: 0xdfe8ff, rim: 0xcfe0ff },
  { name: 'Forme cosmique', hair: 'cosmic', aura: 0xc68aff, rim: 0xb070ff },
];

function glow(c1, c2) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, c1); gr.addColorStop(0.4, c2); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
function flameTex() { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(32, 128, 22, 126, 0, 0, 7); g.fill(); return new THREE.CanvasTexture(c); }

// longues mèches en pointes (cheveux d'énergie originaux), en unités « taille de tête »
function hairGeometry() {
  const parts = [], up = new THREE.Vector3(0, 1, 0);
  const add = (base, dir, len, rad) => {
    const g = new THREE.ConeGeometry(rad, len, 6, 1); g.translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    g.applyQuaternion(q); g.translate(base.x, base.y, base.z); parts.push(g.toNonIndexed());
  };
  // couronne de grandes pointes vers le haut et l'arrière
  for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.95 + (i / 10) * Math.PI * 1.9; const sx = Math.sin(a), cz = Math.cos(a);
    const base = new THREE.Vector3(sx * 0.42, 0.25 + Math.abs(cz) * 0.05, -cz * 0.42 * -1);
    const dir = new THREE.Vector3(sx * 0.9, 1.1, -0.9 + cz * 0.25);
    add(base, dir, 1.05 + Math.random() * 0.5 + (cz < 0 ? 0.35 : 0), 0.2 + Math.random() * 0.05); }
  // pointes du sommet
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; add(new THREE.Vector3(Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2 - 0.1), new THREE.Vector3(Math.cos(a) * 0.4, 1.4, -0.7 + Math.sin(a) * 0.2), 1.2 + Math.random() * 0.4, 0.22); }
  // longues mèches dans le dos
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.2; add(new THREE.Vector3(x, 0.15, -0.35), new THREE.Vector3(x * 0.8, -0.35, -1), 1.3 + Math.random() * 0.4, 0.18); }
  // mèches de devant
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.22; add(new THREE.Vector3(x, 0.35, 0.38), new THREE.Vector3(x * 0.6, -0.6, 0.9), 0.45 + Math.random() * 0.15, 0.1); }
  let n = 0; parts.forEach((p) => n += p.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  parts.forEach((p) => { pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); o += p.attributes.position.count; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
}

export class PowerFX {
  constructor(scene) {
    this.S = scene; this.level = 0; this.t = 0; this.U = { uHair: { value: new THREE.Color(0xffd23a) }, uHairAmt: { value: 0 }, uRim: { value: new THREE.Color(0) }, uRimAmt: { value: 0 }, uHairY: { value: 0.88 }, uBackY: { value: 0.74 }, uBackZ: { value: 0 }, uH: { value: 1 }, uMinY: { value: 0 } };
    // aura : halo + flammes
    this.group = new THREE.Group(); scene.add(this.group);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow('rgba(255,255,255,.9)', 'rgba(255,210,90,.35)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); this.halo.scale.set(5, 5, 1); this.group.add(this.halo);
    const ft = flameTex(); this.flames = [];
    for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { a: Math.random() * 6.28, r: 0.5 + Math.random() * 0.7, ph: Math.random() * 6, along: (Math.random() - 0.3) * 2.6 }; this.group.add(s); this.flames.push(s); }
    // éclairs
    this.boltGeo = new THREE.BufferGeometry(); this.boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 40), 3));
    this.bolts = new THREE.LineSegments(this.boltGeo, new THREE.LineBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); this.bolts.frustumCulled = false; this.group.add(this.bolts);
    // étincelles / étoiles
    const n = 160, p = new Float32Array(n * 3); this.sparkV = new Float32Array(n * 3); this.sparkL = new Float32Array(n);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.22, map: glow('rgba(255,255,255,1)', 'rgba(255,255,255,.4)'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: 0xffd23a })); this.sparks.frustumCulled = false; scene.add(this.sparks); this.sparkI = 0;
    // onde de choc
    this.shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(this.shock);
    this.ghosts = [];
  }

  // shader : cheveux recolorés + liseré lumineux, sur les matériaux du héros
  attach(model) {
    this.model = model; const U = this.U;
    const box = new THREE.Box3(); model.traverse((o) => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox); } });
    const H = box.max.y - box.min.y; U.uH.value = H; U.uMinY.value = box.min.y; U.uBackZ.value = (box.min.z + box.max.z) / 2;
    model.traverse((o) => {
      if (!o.isMesh || o.userData.powered) return; o.userData.powered = true; o.material = o.material.clone();
      o.material.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosM = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosM; uniform vec3 uHair; uniform float uHairAmt; uniform vec3 uRim; uniform float uRimAmt; uniform float uHairY; uniform float uBackY; uniform float uBackZ; uniform float uH; uniform float uMinY;')
          .replace('#include <map_fragment>', `#include <map_fragment>
            float hy = (vPosM.y - uMinY) / uH; float lum = dot(diffuseColor.rgb, vec3(.3,.59,.11));
            float hairZone = step(uHairY, hy) + step(uBackY, hy) * step(vPosM.z, uBackZ);
            float isHair = clamp(hairZone, 0., 1.) * step(lum, .32) * step(diffuseColor.b, diffuseColor.r + .02);
            float hairMix = isHair * uHairAmt;
            diffuseColor.rgb = mix(diffuseColor.rgb, uHair * (.55 + lum * 1.4), hairMix);`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            totalEmissiveRadiance += uHair * hairMix * .55;
            float fr = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.5);
            totalEmissiveRadiance += uRim * fr * uRimAmt;`);
      };
      o.material.needsUpdate = true;
    });
    // cheveux d'énergie accrochés à l'os de la tête
    try {
      let head = null; model.traverse((o) => { if (!head && o.isBone && /head/i.test(o.name) && !/top|end|nub/i.test(o.name)) head = o; });
      if (head) {
        model.updateMatrixWorld(true); const wb = new THREE.Box3().setFromObject(model); const hp = head.getWorldPosition(new THREE.Vector3());
        const mq = model.getWorldQuaternion(new THREE.Quaternion()); const mUp = new THREE.Vector3(0, 1, 0).applyQuaternion(mq);
        const pp = head.parent && head.parent.isBone ? head.parent.getWorldPosition(new THREE.Vector3()) : null; const hs = Math.max(0.01, pp ? hp.distanceTo(pp) * 2.2 : (wb.max.y - hp.y) * 0.95);
        const P = hp.clone().addScaledVector(mUp, hs * 0.55);
        this.hairBone = head; this.hairLocal = head.worldToLocal(P.clone()); this.hairSize = hs;
        this.hairQ = head.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(mq);
        this.hairMat = new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffd23a, emissiveIntensity: 0.7, roughness: 0.35, metalness: 0.1, flatShading: true });
        this.hair = new THREE.Mesh(hairGeometry(), this.hairMat); this.hair.visible = false; this.hair.frustumCulled = false; this.S.add(this.hair);
      }
    } catch (e) { this.hair = null; }
    // fantômes pour le flash (copies du héros)
    for (let i = 0; i < 4; i++) { const gh = skClone(model); gh.traverse((o) => { if (o.isMesh) { o.material = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }); o.frustumCulled = false; } }); gh.visible = false; this.S.add(gh); this.ghosts.push({ m: gh, life: 0 }); }
  }

  setLevel(l) {
    this.level = l; const L = LEVELS[l]; const U = this.U;
    U.uHairAmt.value = L.hair ? 1 : 0; if (L.hair && L.hair !== 'cosmic') U.uHair.value.set(L.hair);
    U.uRim.value.set(L.rim); U.uRimAmt.value = l ? 1.3 : 0;
    if (this.hair) { this.hair.visible = !!L.hair; if (L.hair && L.hair !== 'cosmic') { this.hairMat.color.set(L.hair); this.hairMat.emissive.set(L.hair); } this.hairPop = 0.35; }
    const ac = new THREE.Color(L.aura); this.halo.material.color.copy(ac); this.flames.forEach((f) => f.material.color.copy(ac)); this.sparks.material.color.copy(ac);
    this.bolts.material.color.set(l >= 2 ? 0xcfeeff : 0xffffff); this.ghosts.forEach((g) => g.m.traverse((o) => { if (o.isMesh) o.material.color.copy(ac); }));
  }

  burst(pos, n = 120, speed = 9) {
    const P = this.sparks.geometry.attributes.position, V = this.sparkV;
    for (let k = 0; k < n; k++) { const i = this.sparkI = (this.sparkI + 1) % P.count; P.setXYZ(i, pos.x, pos.y, pos.z); const a = Math.random() * 6.28, b = Math.acos(Math.random() * 2 - 1), s = speed * (0.4 + Math.random() * 0.6);
      V[i * 3] = Math.sin(b) * Math.cos(a) * s; V[i * 3 + 1] = Math.cos(b) * s; V[i * 3 + 2] = Math.sin(b) * Math.sin(a) * s; this.sparkL[i] = 1; }
  }
  shockwave(pos, axis) { this.shock.position.copy(pos); this.shock.scale.setScalar(0.5); this.shock.material.opacity = 1; this.shock.lookAt(pos.clone().add(axis || new THREE.Vector3(0, 0, 1))); }
  dash(model) { this.ghosts.forEach((g, i) => { g.m.visible = true; g.life = 0.35 + i * 0.12; g.delay = i * 0.06; g.m.position.copy(model.getWorldPosition(new THREE.Vector3())); g.m.quaternion.copy(model.getWorldQuaternion(new THREE.Quaternion())); g.m.scale.copy(model.getWorldScale(new THREE.Vector3()));
    const src = []; model.traverse((o) => { if (o.isBone) src.push(o); }); const dst = []; g.m.traverse((o) => { if (o.isBone) dst.push(o); }); dst.forEach((b, k) => { if (src[k]) b.quaternion.copy(src[k].quaternion); }); }); }

  update(dt, center, fwd, speed) {
    this.t += dt; const L = this.level, on = L > 0;
    if (LEVELS[L].hair === 'cosmic') this.U.uHair.value.setHSL((this.t * 0.25) % 1, 0.8, 0.65);
    if (this.hair && this.hair.visible) {
      const b = this.hairBone; b.updateWorldMatrix(true, false);
      this.hair.position.copy(b.localToWorld(this.hairLocal.clone())); this.hair.quaternion.copy(b.getWorldQuaternion(new THREE.Quaternion())).multiply(this.hairQ);
      if (LEVELS[L].hair === 'cosmic') { this.hairMat.color.setHSL((this.t * 0.25) % 1, 0.8, 0.6); this.hairMat.emissive.copy(this.hairMat.color); }
      this.hairPop = Math.max(0, (this.hairPop || 0) - dt);
      const k = this.hairSize * (1 + this.hairPop * 1.2); this.hair.scale.set(k, k * (1 + Math.sin(this.t * 18) * 0.04), k);
      this.hairMat.emissiveIntensity = 0.6 + Math.sin(this.t * 9) * 0.15 + this.hairPop;
    }
    this.group.position.copy(center);
    this.halo.material.opacity = on ? 0.55 + Math.sin(this.t * 14) * 0.12 : 0.25; const hs = on ? 5.5 + Math.sin(this.t * 11) * 0.5 : 3.8; this.halo.scale.set(hs, hs, 1);
    this.flames.forEach((f, i) => { const u = f.userData; u.ph += dt * (3 + i % 3); const k = (u.ph % 1); const r = u.r * (1 + 0.4 * Math.sin(u.ph * 2));
      f.position.set(Math.cos(u.a + this.t) * r, Math.sin(u.a + this.t) * r * 0.8, u.along + k * 2.2); f.material.opacity = on ? (1 - k) * (this.cine ? 0.75 : 0.35) : 0; if (this.cine) { f.position.set(Math.cos(u.a + this.t * 2) * r * 1.3, -1.6 + k * 4.5, Math.sin(u.a + this.t * 2) * r * 1.3); f.scale.set(0.6 + 0.3 * (1 - k), 2 + 2 * (1 - k), 1); } else f.scale.set(0.35 + 0.2 * (1 - k), 0.6 + 0.5 * (1 - k), 1); });
    // éclairs (aura bleue et au-delà)
    const bp = this.boltGeo.attributes.position; if (L >= 2 && Math.random() < 0.35) { let v = 0; for (let b = 0; b < 3; b++) { let p = new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3); for (let s = 0; s < 6 && v < 40; s++) { const q = p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.9)); bp.setXYZ(v * 2, p.x, p.y, p.z); bp.setXYZ(v * 2 + 1, q.x, q.y, q.z); p = q; v++; } } for (; v < 40; v++) { bp.setXYZ(v * 2, 0, 0, 0); bp.setXYZ(v * 2 + 1, 0, 0, 0); } bp.needsUpdate = true; this.bolts.material.opacity = 1; } else this.bolts.material.opacity *= 0.7;
    // étincelles
    const P = this.sparks.geometry.attributes.position, V = this.sparkV;
    if (on && Math.random() < 0.6) this.burst(center.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5, 1)), 2, 2.5);
    for (let i = 0; i < P.count; i++) { if (this.sparkL[i] <= 0) { P.setY(i, -9999); continue; } this.sparkL[i] -= dt * 0.9; P.setXYZ(i, P.getX(i) + V[i * 3] * dt, P.getY(i) + V[i * 3 + 1] * dt, P.getZ(i) + (V[i * 3 + 2] + speed * 0.6) * dt); V[i * 3] *= 0.97; V[i * 3 + 1] *= 0.97; V[i * 3 + 2] *= 0.97; }
    P.needsUpdate = true;
    if (this.shock.material.opacity > 0) { this.shock.scale.multiplyScalar(1 + dt * 5); this.shock.material.opacity -= dt * 1.3; }
    this.ghosts.forEach((g) => { if (!g.m.visible) return; if (g.delay > 0) { g.delay -= dt; return; } g.life -= dt; g.m.position.z += speed * 0.25 * dt; g.m.traverse((o) => { if (o.isMesh) o.material.opacity = Math.max(0, g.life) * 1.2; }); if (g.life <= 0) g.m.visible = false; });
  }
}

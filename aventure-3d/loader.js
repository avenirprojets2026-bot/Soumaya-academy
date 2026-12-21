// Chargement des modèles : GLB stocké en base64 dans un fichier texte (servi partout, sans URI data: à récupérer)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function loadModel(u) {
  try {
    const r = await fetch(u); if (!r.ok) return null;
    const b64 = (await r.text()).trim(); const bin = atob(b64); const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return await new Promise((res) => new GLTFLoader().parse(buf.buffer, '', res, (e) => { console.error('GLTF', u, e); res(null); }));
  } catch (e) { console.error('load', u, e); return null; }
}

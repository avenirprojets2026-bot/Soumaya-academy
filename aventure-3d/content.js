// AAE3D — contenus pédagogiques (générateurs déterministes, aucune IA distante)
export const R = (n) => Math.floor(Math.random() * n);
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Choisit 2 distracteurs distincts de la bonne réponse et entre eux
function pickDistractors(ok, cands) {
  const seen = new Set([String(ok)]);
  const out = [];
  for (const c of shuffle(cands)) { const k = String(c); if (!seen.has(k) && out.length < 2) { seen.add(k); out.push(c); } }
  return out;
}

// SOUMAYA P4 — tables de multiplication et divisions associées
export function genSoumaya(level = 1) {
  const a = 2 + R(level >= 2 ? 9 : 8), b = 2 + R(9), p = a * b;
  if (R(4) === 0) { // division
    const ok = b;
    const d = pickDistractors(ok, [b + 1, b - 1, b + 2, a, b * 2].filter((x) => x > 0));
    return { skill: 'division', text: `${p} ÷ ${a} = ?`, say: `${p} divisé par ${a}, ça fait combien ?`, ok, choices: shuffle([ok, ...d]),
      explain: `${p} ÷ ${a} = ${ok}, parce que ${a} × ${ok} = ${p}.` };
  }
  const ok = p;
  const d = pickDistractors(ok, [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, p + 10, p - 1].filter((x) => x > 0));
  return { skill: `table${Math.max(a, b)}`, text: `${a} × ${b} = ?`, say: `${a} fois ${b}, ça fait combien ?`, ok, choices: shuffle([ok, ...d]),
    explain: `${a} × ${b} = ${ok}. Astuce : ${b} fois ${a}, c’est pareil.` };
}

// HAJAR P2 — additions et soustractions jusqu’à 100
export function genHajar(level = 1) {
  if (R(2)) {
    const a = 10 + R(level >= 2 ? 70 : 40), b = 1 + R(level >= 2 ? 29 : 9), ok = a + b;
    const d = pickDistractors(ok, [ok + 1, ok - 1, ok + 10, ok - 10, a + b + 2].filter((x) => x >= 0 && x <= 110));
    return { skill: 'addition', text: `${a} + ${b} = ?`, say: `${a} plus ${b}, ça fait combien ?`, ok, choices: shuffle([ok, ...d]),
      explain: `${a} + ${b} = ${ok}. Compte d’abord les dizaines, puis les unités.` };
  }
  const a = 20 + R(level >= 2 ? 79 : 30), b = 1 + R(level >= 2 ? 19 : 9), ok = a - b;
  const d = pickDistractors(ok, [ok + 1, ok - 1, ok + 10, ok - 10, a + b].filter((x) => x >= 0 && x <= 110));
  return { skill: 'soustraction', text: `${a} − ${b} = ?`, say: `${a} moins ${b}, ça fait combien ?`, ok, choices: shuffle([ok, ...d]),
    explain: `${a} − ${b} = ${ok}. Tu peux recompter à l’envers depuis ${a}.` };
}

// ZAKARIA M3 — dénombrement 1 à 10 (illustrations, pas de lecture)
export function genZakaria(level = 1) {
  const max = level >= 2 ? 10 : 6;
  const ok = 1 + R(max);
  const d = pickDistractors(ok, [ok + 1, ok - 1, ok + 2, ok - 2, ok + 3].filter((x) => x >= 1 && x <= 10));
  return { skill: 'compter', count: true, text: `Trouve ${ok} étoile${ok > 1 ? 's' : ''} !`, say: `Zakaria, trouve le portail avec ${ok} étoile${ok > 1 ? 's' : ''} !`, ok, choices: shuffle([ok, ...d]),
    explain: `Regarde : ${'⭐'.repeat(ok)} — c’est ${ok} !` };
}

export const KIDS = {
  soumaya: {
    name: 'Soumaya', level: 'P4', world: 'La forêt enchantée', gen: genSoumaya,
    model: 'models/soumaya.glb.b64.txt', companion: 'models/muezza.glb.b64.txt', bg: 'img/foret_premium.webp', heightM: 1.35,
    speed: 11, questions: 6, slowFactor: 0.28,
    pal: { fog: 0x2b4a3a, ground: 0x24402e, tileA: '#3a5a3c', tileB: '#2f4d33', lane: '#ffd76b', rim: 0x9be8ff, gold: 0xffc94a, sky: 0xcfe8ff, amb: 0x4a6a50, portal: [0x4fd18b, 0x6ec8ff, 0xffb43a] },
    collect: 'cristal', voice: 'fr-BE',
  },
  hajar: {
    name: 'Hajar', level: 'P2', world: 'La forêt des doudous', gen: genHajar,
    model: 'models/hajar.glb.b64.txt', altModel: 'models/hajar_or.glb.b64.txt', bg: 'img/hajar_premium.webp', heightM: 1.22,
    speed: 9, questions: 6, slowFactor: 0.25,
    pal: { fog: 0xf0c8e6, ground: 0xe8c6dc, tileA: '#f6e3f1', tileB: '#ead0e4', lane: '#ff7ccf', rim: 0xff8fd6, gold: 0xffd36b, sky: 0xfff3fb, amb: 0xd6a8e0, portal: [0xff5fc1, 0xb18cff, 0xffb43a] },
    collect: 'étoile', voice: 'fr-BE',
  },
  zakaria: {
    name: 'Zakaria', level: 'M3', world: 'La planète des chiffres', gen: genZakaria,
    model: 'models/zakaria.glb.b64.txt', bg: 'img/zakaria_premium.webp', heightM: 1.05,
    speed: 6.5, questions: 6, slowFactor: 0.12, flight: true,
    pal: { fog: 0xbfe0f5, ground: 0xd8ecfa, tileA: '#e8f4ff', tileB: '#d2e6f8', lane: '#46b6ff', rim: 0x46d0ff, gold: 0xffcf3a, sky: 0xffffff, amb: 0xa8c8ff, portal: [0xffb43a, 0x37c3ff, 0xff5fc1] },
    collect: 'sphère', voice: 'fr-BE',
  },
};

// Tests automatiques des générateurs de questions (node tests.mjs)
import { genSoumaya, genHajar, genZakaria } from './content.js';
let fail = 0; const N = 5000;
function check(name, gen, rule) {
  for (let lv = 1; lv <= 2; lv++) for (let i = 0; i < N; i++) {
    const q = gen(lv); const c = q.choices;
    const bad = c.length !== 3 ? '3 choix' : new Set(c.map(String)).size !== 3 ? 'doublon' : c.filter((x) => x === q.ok).length !== 1 ? 'réponse unique' : rule(q, lv);
    if (bad) { fail++; if (fail < 10) console.log('ÉCHEC', name, bad, JSON.stringify(q)); }
  }
  console.log('ok', name, 2 * N, 'questions');
}
check('Soumaya P4', genSoumaya, (q) => { const m = q.text.match(/(\d+) ([×÷]) (\d+)/); const v = m[2] === '×' ? m[1] * m[3] : m[1] / m[3]; return v !== q.ok ? 'calcul faux' : !Number.isInteger(q.ok) ? 'non entier' : q.choices.some((x) => x <= 0) ? 'négatif' : ''; });
check('Hajar P2', genHajar, (q) => { const m = q.text.match(/(\d+) ([+−]) (\d+)/); const v = m[2] === '+' ? +m[1] + +m[3] : m[1] - m[3]; return v !== q.ok ? 'calcul faux' : q.choices.some((x) => x < 0 || x > 110) ? 'hors 0-110' : ''; });
check('Zakaria M3', genZakaria, (q, lv) => q.choices.some((x) => x < 1 || x > 10) ? 'hors 1-10' : q.ok > (lv >= 2 ? 10 : 6) ? 'trop grand' : '');
console.log(fail ? `❌ ${fail} échecs` : '✅ tous les tests passent'); process.exit(fail ? 1 : 0);

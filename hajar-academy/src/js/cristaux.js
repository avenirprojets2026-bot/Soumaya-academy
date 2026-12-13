// Panneau « La porte aux six cristaux » : montre les cristaux déjà gagnés et ce qu'il reste à découvrir.
import * as UI from './ui.js';
import { h } from './ui.js';
import * as Voice from './voice.js';
import { CRISTAUX, BESOIN, gagne, nbVus, complet } from './cristaux_etat.js';

export function open() {
  const n = CRISTAUX.filter(gagne).length;
  const say = h('div', { class: 'be-say cc-say', 'aria-live': 'polite' });
  const grid = h('div', { class: 'cx-grid' }, ...CRISTAUX.map((c) => {
    const ok = gagne(c), k = Math.min(nbVus(c), BESOIN);
    return h('div', { class: 'cx-card' + (ok ? ' ok' : '') },
      h('div', { class: 'cx-gem', style: `--c:${c.couleur}` }),
      h('b', null, c.nom[0].toUpperCase() + c.nom.slice(1)),
      h('small', null, c.monde),
      h('small', { class: 'muted' }, ok ? '✨ gagné : ' + c.qualite : `${k}/${BESOIN} scènes secrètes trouvées`));
  }));
  const msg = complet() ? 'Les six cristaux sont réunis ! Touche la porte pour l’ouvrir.' : `Tu as ${n} cristal${n > 1 ? 'aux' : ''} sur 6. Dans chaque monde, trouve ${BESOIN} scènes secrètes (les petites étoiles qui scintillent) pour gagner son cristal.`;
  UI.openDialog(h('div', { class: 'panel be-panel ws-panel cx-panel' }, UI.closeButton(), h('h2', null, '🔐 La porte aux six cristaux'), h('p', { class: 'prompt' }, msg), grid, say), { label: 'La porte aux six cristaux', onClose: () => Voice.stop() });
  say.textContent = msg; Voice.speak(msg);
}

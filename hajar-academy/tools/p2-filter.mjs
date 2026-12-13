// Hajar Academy (P2 / CE1) : ne garde que les questions adaptées à une élève de 2e primaire.
// Renvoie null si la question convient, sinon la raison du retrait.
const strip = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const has = (t, re) => re.test(t);

// nombres présents dans un texte (« 1 000 » et « 1000 » comptent pour mille)
function numbers(t) {
  const s = String(t).replace(/(\d)[   ](\d{3})\b/g, '$1$2');
  return (s.match(/\d+/g) || []).map(Number);
}

const MATHS_OUT = /(perimetre|\baire\b|angle|parallel|perpendic|millim|kilom|\bkm\b|tonne|hecto|deci|centil|\bcl\b|\bml\b|\bdm\b|\bdam\b|\bhm\b|siecle|millenaire|trapeze|parallelogramme|losange|\bpave\b|arete|diagonale|rayon|diametre|moyenne|pourcent|%|proportion|echelle|degre|divis|quotient|\breste\b|÷|:\s*\d|fraction|tiers|cinquieme|sixieme|huitieme|dixieme|centieme|millieme|decimal|virgule|romain|multiple|diviseur|premier|carre de|cube de|puissance|equation|inconnue|abaque|chiffre des (milliers|dizaines de mille|centaines de mille))/;
const FR_OUT = /(\b(finir|finissons|finissez|finissent|choisir|choisissons|grandir|grandissons|reussir|remplir|obeir|punir|reflechir|rougir|bondir|batir|guerir|nourrir|applaudir)\b|passe simple|plus-que-parfait|plus que parfait|conditionnel|subjonctif|imperatif|futur anterieur|passe anterieur|participe passe|complement d.objet|\bcod\b|\bcoi\b|complement circonstanciel|\bcc[lt]?\b|attribut|epithete|apposition|subordonnee|proposition|pronom relatif|pronom personnel complement|adverbe|preposition|conjonction|nature et fonction|fonction de|groupe verbal|sens figure|etymolog|registre|champ lexical|homonyme|paronyme|antonyme|synonyme de .{0,30} dans le texte|discours (in)?direct|narrateur|personnification|metaphore|comparaison|strophe|alexandrin|rime embrassee|accord du participe|deuxieme groupe|troisieme groupe|2e groupe|3e groupe|infinitif en -ir)/;
const HIST_OUT = /(siecle|millenaire|\b1\d{3}\b|\b20\d\d\b|moyen.age|antiquite|prehistoire|romain|gaulois|empereur|empire|roi |reine |revolution|guerre|chevalier|seigneur|feodal|renaissance|temps modernes|epoque contemporaine|epoque|independance|imprimerie|egypte|grec|celte|neolithique|paleolithique|ere |frise|chronolog|charlemagne|napoleon|leopold|congo|colon)/;
const GEO_OUT = /(province|region|chef-lieu|commune|fleuve|affluent|confluent|amont|aval|relief|plateau|plaine|altitude|latitude|longitude|meridien|equateur|hemisphere|tropique|climat|ardenne|campine|condroz|famenne|hesbaye|polders|meuse|escaut|sambre|demographie|population|densite|capitale de (la|l.)? ?(france|allemagne|pays-bas|luxembourg|italie|espagne)|frontiere|union europeenne|pays limitrophe|echelle|legende de la carte|coordonnee|rose des vents|nord-est|nord-ouest|sud-est|sud-ouest)/;
const SCI_OUT = /(photosynthese|cellule|molecule|atome|electr|circuit|aimant|magnet|energie|renouvelable|fossile|combustion|oxygene|dioxyde|carbone|gaz|evaporation|condensation|solidification|fusion|ebullition|degre|thermometre|celsius|microscope|bacterie|virus|vaccin|immunit|digestion|oesophage|intestin|estomac|poumon|sang|arteres?|veines?|globule|squelette|vertebr|articulation|tendon|neurone|cerveau|systeme|organe|reproduction|pollinisation|germination|metamorphose|chaine alimentaire|reseau trophique|ecosysteme|biodiversite|espece|herbivore|carnivore|omnivore|decomposeur|invertebre|mammifere|ovipare|vivipare|planete|satellite|orbite|rotation|revolution|eclipse|phase|galaxie|constellation|gravit|force|levier|poulie|engrenage|densite|flott|volume|masse volumique|recycl|pollution|developpement durable)/;
const SCI_KEEP = /(saison|printemps|ete\b|automne|hiver|jour|nuit|meteo|pluie|neige|soleil|lune|plante|graine|fleur|arbre|feuille|fruit|legume|animal|animaux|chat|chien|lapin|poule|oiseau|poisson|insecte|abeille|papillon|bebe|petit|corps|main|pied|dent|oeil|yeux|oreille|nez|bouche|cinq sens|toucher|gout|odorat|vue|ouie|hygiene|brosser|laver|manger|sante|sommeil|eau|glace|chaud|froid|ombre|vetement)/;

export function isP2(q, passage) {
  const t = strip([q.prompt, ...(q.choices || []), ...(q.accepted || [])].join(' | '));
  if (q.exam2025 || q.exam2026 || /^inspire_/.test(q.source || '')) return 'évaluation P4';
  if (q.level >= 7) return 'niveau P4 avancé';
  if (String(q.prompt).length > 230) return 'énoncé trop long';
  if (q.domain === 'religion' || q.domain === 'economie') return 'domaine P4';
  if (q.subject === 'maths') {
    if (has(t, MATHS_OUT)) return 'notion hors P2';
    if (/\d[,.]\d/.test(t)) return 'nombre décimal';
    const ns = numbers(t);
    if (ns.some((n) => n > 1000)) return 'nombre > 1000';
    const mult = [...String(q.prompt).matchAll(/(\d+)\s*[×x*]\s*(\d+)/g)];
    const TABLES = [1, 2, 3, 4, 5, 10];
    if (mult.some(([, a, b]) => !(TABLES.includes(+a) || TABLES.includes(+b)) || +a * +b > 100)) return 'multiplication hors tables';
    if (/(partag|chacun|par equipe|equipes egales|groupes de)/.test(t)) {
      const big = Math.max(0, ...ns);
      if (big > 50 || !ns.some((n) => [2, 3, 4, 5, 10].includes(n))) return 'partage trop difficile';
    }
    if (/\d+ ?h ?(\d\d)/.test(t) && [...t.matchAll(/\d+ ?h ?(\d\d)/g)].some(([, m]) => !['00', '15', '30', '45'].includes(m))) return 'lecture de l’heure à la minute';
    if (/(convert|minutes? passent|combien de minutes)/.test(t)) return 'conversion / durée P3';
    if (q.domain === 'fractions' && !/(moitie|demi|quart|1\/2|1\/4|½|¼)/.test(t)) return 'fraction';
    if (q.domain === 'problemes' && ns.filter((n) => n > 0).length > 4) return 'problème à étapes multiples';
    return null;
  }
  if (q.subject === 'francais') {
    if (has(t, FR_OUT)) return 'notion hors P2';
    if (passage) {
      const words = String(passage.text || passage.body || (passage.paragraphs || []).join(' ')).split(/\s+/).length;
      if (words > 180) return 'texte trop long';
    }
    return null;
  }
  // éveil
  if (q.domain === 'histoire') return has(t, HIST_OUT) || q.level > 3 ? 'histoire P4' : null;
  if (q.domain === 'geographie') return has(t, GEO_OUT) || q.level > 4 ? 'géographie P4' : null;
  if (q.domain === 'sciences') return has(t, SCI_OUT) || !has(t, SCI_KEEP) ? 'sciences P4' : null;
  if (/probabilit|hasard|statisti/.test(t)) return 'notion P4';
  if (q.domain === 'numerique') return q.level > 3 ? 'numérique P4' : null;
  return q.level > 4 ? 'éveil P4' : null;
}

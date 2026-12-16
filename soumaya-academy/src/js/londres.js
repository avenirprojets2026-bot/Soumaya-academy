// 🇬🇧 « Soumaya et le Londres invisible » (14e monde) : Soumaya doit comprendre et utiliser l'anglais pour avancer.
// Salon londonien (hub) → 7 passages secrets (7 clés d'or) : la cabine, l'école, Big Ben, le salon de thé, le bus volant,
// le dressing londonien, le jardin du palais. Bonus : la salle de gym (Simon says) et le laboratoire de prononciation.
// Secrets sans bouton apparent dans le salon, passeport à tampons, dictionnaire, et le Royal Sky Palace (diplôme + lettre de Papa).
import * as UI from './ui.js';
import { h, S, Sfx, Voice, burst, shuffle } from './escales_kit.js';
import { panneau } from './escales_kit.js';

// ---------- voix anglaise (britannique de préférence) ----------
export function speakEN(text, rate = 0.85) {
  try {
    if (!('speechSynthesis' in window) || !Sfx.soundOn()) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text);
    const v = speechSynthesis.getVoices().filter((x) => /^en/i.test(x.lang)).sort((a, b) => (/GB/i.test(b.lang) ? 1 : 0) - (/GB/i.test(a.lang) ? 1 : 0))[0];
    u.lang = v ? v.lang : 'en-GB'; if (v) u.voice = v; u.rate = rate; u.pitch = 1.05; speechSynthesis.speak(u);
  } catch (e) { /* sans voix */ }
}
const stopEN = () => { try { speechSynthesis.cancel(); } catch (e) { /* */ } };

// ---------- sauvegarde ----------
const L = () => { const b = S.get(); const l = b.londres || (b.londres = {}); l.keys = l.keys || {}; l.heard = l.heard || {}; l.secrets = l.secrets || {}; l.lab = l.lab || {}; return l; };
const star = (n = 1) => { const b = S.get(); b.bonusStars = (b.bonusStars || 0) + n; b.coins += 2 * n; S.save(); };
const nbKeys = () => Object.keys(L().keys).length;

// ---------- les 7 passages ----------
// words : [anglais, français, emoji] · dial : [réplique PNJ (en), [bonne réponse, …mauvaises], traduction] · quiz : {q, opts (0 = bonne), why, en?}
export const ROOMS = {
  cabine: { t: '📞 La cabine rouge', lieu: 'Le Londres miniature', theme: 'Se présenter et dialoguer', key: '🗝️ la clé de la cabine', who: 'Mr Brown, le standardiste',
    words: [['Hello!', 'Bonjour ! / Salut !', '👋'], ['My name is Soumaya.', 'Je m’appelle Soumaya.', '🙋‍♀️'], ['I am nine years old.', 'J’ai neuf ans.', '9️⃣'], ['I live in Belgium.', 'J’habite en Belgique.', '🇧🇪'], ['How are you?', 'Comment vas-tu ?', '🙂'], ['I’m fine, thank you.', 'Je vais bien, merci.', '😊'], ['What’s your name?', 'Comment t’appelles-tu ?', '❓'], ['Nice to meet you!', 'Enchantée !', '🤝'], ['Goodbye!', 'Au revoir !', '👋'], ['Please / Thank you', 'S’il te plaît / Merci', '🙏']],
    dial: [['Hello! Who is speaking, please?', ['Hello! My name is Soumaya.', 'Goodbye!', 'I am a cat.'], 'Bonjour ! Qui parle, s’il te plaît ?'],
      ['Nice to meet you, Soumaya! How old are you?', ['I am nine years old.', 'I am fine.', 'It is blue.'], 'Enchanté, Soumaya ! Quel âge as-tu ?'],
      ['Where do you live?', ['I live in Belgium.', 'I like apples.', 'Yes, please.'], 'Où habites-tu ?'],
      ['How are you today?', ['I’m fine, thank you!', 'I am nine.', 'It’s Monday.'], 'Comment vas-tu aujourd’hui ?'],
      ['London needs your help. Can you find the seven golden keys?', ['Yes, I can!', 'No, thank you.', 'I am hungry.'], 'Londres a besoin de toi. Peux-tu trouver les sept clés d’or ?']],
    quiz: [{ q: 'Comment dit-on « Je m’appelle Soumaya » ?', opts: ['My name is Soumaya.', 'I am Soumaya years.', 'Your name is Soumaya.'], why: '« My name is… » = « Je m’appelle… ».' },
      { q: '« How old are you? » veut dire…', opts: ['Quel âge as-tu ?', 'Comment vas-tu ?', 'Où habites-tu ?'], why: '« old » = âgé : « How old are you? » demande l’âge.', en: 'How old are you?' },
      { q: 'On te dit « How are you? ». Tu réponds :', opts: ['I’m fine, thank you.', 'I am nine.', 'My name is Hajar.'], why: '« I’m fine, thank you » = « Je vais bien, merci ».', en: 'How are you?' },
      { q: 'Pour dire au revoir en anglais :', opts: ['Goodbye!', 'Good morning!', 'Hello!'], why: '« Goodbye » = au revoir.' },
      { q: '« Nice to meet you! » veut dire…', opts: ['Enchanté(e) !', 'Bonne nuit !', 'Bon appétit !'], why: 'On le dit quand on rencontre quelqu’un.', en: 'Nice to meet you!' },
      { q: 'Comment dit-on « J’habite en Belgique » ?', opts: ['I live in Belgium.', 'I love Belgium.', 'I am Belgium.'], why: '« I live in… » = « J’habite à / en… ».' },
      { q: 'Le matin, on dit :', opts: ['Good morning!', 'Good night!', 'Good evening!'], why: 'morning = matin.' },
      { q: '« Thank you » veut dire…', opts: ['Merci', 'S’il te plaît', 'Pardon'], why: 'Thank you = merci ; please = s’il te plaît.', en: 'Thank you' }] },
  ecole: { t: '📚 L’école britannique', lieu: 'L’école britannique', theme: 'Fournitures et consignes', key: '🗝️ la clé de l’école', who: 'Miss Taylor, la maîtresse',
    words: [['a pencil', 'un crayon', '✏️'], ['a pen', 'un stylo', '🖊️'], ['a rubber', 'une gomme', '🧽'], ['a ruler', 'une latte (règle)', '📏'], ['scissors', 'des ciseaux', '✂️'], ['a glue stick', 'un bâton de colle', '🧴'], ['a book', 'un livre', '📘'], ['a school bag', 'un cartable', '🎒'], ['Open your book.', 'Ouvre ton livre.', '📖'], ['Sit down, please.', 'Assieds-toi, s’il te plaît.', '🪑'], ['Listen!', 'Écoute !', '👂'], ['Raise your hand.', 'Lève la main.', '✋']],
    dial: [['Good morning, class! Good morning, Soumaya!', ['Good morning, Miss Taylor!', 'Good night!', 'Goodbye, Miss!'], 'Bonjour la classe ! Bonjour Soumaya !'],
      ['Can you show me your ruler?', ['Here is my ruler.', 'I am a ruler.', 'No, I am six.'], 'Peux-tu me montrer ta latte ?'],
      ['Open your book at page ten, please.', ['OK, page ten!', 'I am hungry.', 'It’s raining.'], 'Ouvre ton livre à la page dix, s’il te plaît.'],
      ['Who knows the answer? Raise your hand!', ['Me! I know!', 'Goodbye!', 'My bag is red.'], 'Qui connaît la réponse ? Levez la main !'],
      ['Well done, Soumaya! Here is a golden key.', ['Thank you, Miss Taylor!', 'You’re welcome.', 'I am fine.'], 'Bravo Soumaya ! Voici une clé d’or.']],
    quiz: [{ q: '« a rubber », c’est…', opts: ['une gomme ✏️🧽', 'un ballon', 'un stylo'], why: 'En anglais britannique, une gomme = a rubber.', en: 'a rubber' },
      { q: 'La maîtresse dit « Sit down, please ». Tu…', opts: ['t’assieds', 'te lèves', 'chantes'], why: 'sit down = s’asseoir.', en: 'Sit down, please.' },
      { q: '« Raise your hand » veut dire…', opts: ['Lève la main', 'Ferme le livre', 'Range ton cartable'], why: 'raise = lever, hand = main.', en: 'Raise your hand.' },
      { q: 'Comment dit-on « des ciseaux » ?', opts: ['scissors', 'stickers', 'sisters'], why: 'scissors = ciseaux (sisters = sœurs !).' },
      { q: '« Open your book » →', opts: ['Ouvre ton livre', 'Lis ton livre', 'Donne ton livre'], why: 'open = ouvrir.', en: 'Open your book.' },
      { q: 'Quel objet sert à tracer un trait droit ?', opts: ['a ruler', 'a glue stick', 'a rubber'], why: 'a ruler = une latte, une règle.' },
      { q: '« Listen! » veut dire…', opts: ['Écoute !', 'Regarde !', 'Écris !'], why: 'listen = écouter.', en: 'Listen!' },
      { q: 'Ton cartable, en anglais :', opts: ['a school bag', 'a school bus', 'a pencil case'], why: 'bag = sac : a school bag = un cartable.' }] },
  bigben: { t: '🕰️ L’intérieur de Big Ben', lieu: 'L’intérieur de Big Ben', theme: 'Heures, jours et dates', key: '🗝️ la clé de Big Ben', who: 'Mr Tick-Tock, l’horloger',
    words: [['What time is it?', 'Quelle heure est-il ?', '⏰'], ['It’s three o’clock.', 'Il est trois heures.', '🕒'], ['It’s half past four.', 'Il est quatre heures et demie.', '🕟'], ['It’s quarter past two.', 'Il est deux heures et quart.', '🕑'], ['Monday', 'lundi', '1️⃣'], ['Tuesday', 'mardi', '2️⃣'], ['Wednesday', 'mercredi', '3️⃣'], ['Thursday', 'jeudi', '4️⃣'], ['Friday', 'vendredi', '5️⃣'], ['Saturday', 'samedi', '6️⃣'], ['Sunday', 'dimanche', '7️⃣'], ['My birthday is on the 8th of September.', 'Mon anniversaire est le 8 septembre.', '🎂']],
    dial: [['Tick-tock! Hello, young lady! What day is it today?', ['It’s Wednesday!', 'It’s three o’clock.', 'I am nine.'], 'Tic-tac ! Bonjour, jeune fille ! Quel jour sommes-nous ?'],
      ['And what time is it, please?', ['It’s five o’clock.', 'It’s Monday.', 'It’s blue.'], 'Et quelle heure est-il, s’il te plaît ?'],
      ['Five o’clock! It’s tea time in London! When is your birthday?', ['My birthday is on the 8th of September.', 'My birthday is red.', 'I like cake.'], 'Cinq heures ! C’est l’heure du thé à Londres ! Quand est ton anniversaire ?'],
      ['What day comes after Friday?', ['Saturday!', 'Thursday!', 'Sunday!'], 'Quel jour vient après vendredi ?'],
      ['Splendid! The clock opens… here is a golden key!', ['Thank you, Mr Tick-Tock!', 'Good night!', 'No, thank you.'], 'Splendide ! L’horloge s’ouvre… voici une clé d’or !']],
    quiz: [{ q: '« It’s half past four » =', opts: ['4 h 30', '4 h 15', '4 h 45'], why: 'half past = et demie.', en: 'It’s half past four.' },
      { q: '« It’s quarter past two » =', opts: ['2 h 15', '2 h 45', '2 h 30'], why: 'quarter past = et quart.', en: 'It’s quarter past two.' },
      { q: 'Quel jour vient après « Monday » ?', opts: ['Tuesday', 'Thursday', 'Sunday'], why: 'Monday (lundi) → Tuesday (mardi).' },
      { q: '« Wednesday », c’est…', opts: ['mercredi', 'mardi', 'jeudi'], why: 'Wednesday = mercredi (on ne prononce pas le premier d : « ouènzdé »).', en: 'Wednesday' },
      { q: 'Il est 3 h pile. On dit…', opts: ['It’s three o’clock.', 'It’s half past three.', 'It’s quarter to three.'], why: 'o’clock = heure pile.' },
      { q: 'Le week-end en anglais, ce sont…', opts: ['Saturday and Sunday', 'Monday and Friday', 'Tuesday and Thursday'], why: 'samedi et dimanche = Saturday and Sunday.' },
      { q: '« What time is it? » veut dire…', opts: ['Quelle heure est-il ?', 'Quel jour sommes-nous ?', 'Quel temps fait-il ?'], why: 'time = l’heure.', en: 'What time is it?' },
      { q: 'À Londres, « tea time » est vers…', opts: ['five o’clock (17 h)', 'midnight (minuit)', 'seven in the morning'], why: 'Le célèbre « five o’clock tea » !' }] },
  the: { t: '🫖 Le salon de thé de Hajar', lieu: 'Le salon de thé royal', theme: 'Nourriture et commandes', key: '🗝️ la clé de la théière', who: 'Hajar, la serveuse',
    words: [['a hot chocolate', 'un chocolat chaud', '☕'], ['a cup of tea', 'une tasse de thé', '🫖'], ['a cake', 'un gâteau', '🍰'], ['a scone', 'un scone (petit pain anglais)', '🧁'], ['a sandwich', 'un sandwich', '🥪'], ['orange juice', 'du jus d’orange', '🧃'], ['I’d like…, please.', 'Je voudrais…, s’il vous plaît.', '🙋‍♀️'], ['Would you like some cake?', 'Voudrais-tu du gâteau ?', '🍰'], ['Yes, please! / No, thank you.', 'Oui, s’il te plaît ! / Non, merci.', '👍'], ['It’s delicious!', 'C’est délicieux !', '😋'], ['How much is it?', 'Combien ça coûte ?', '💷']],
    dial: [['Hello! Welcome to the royal tea room! What would you like?', ['I’d like a hot chocolate, please.', 'I am a hot chocolate.', 'Goodbye!'], 'Bonjour ! Bienvenue au salon de thé royal ! Que voudrais-tu ?'],
      ['Would you like some cake?', ['Yes, please!', 'I am nine.', 'It’s Monday.'], 'Voudrais-tu du gâteau ?'],
      ['Oh no! The cake has disappeared! Who ate the cake?', ['Let’s look for clues!', 'I like trains.', 'Good morning!'], 'Oh non ! Le gâteau a disparu ! Qui a mangé le gâteau ?'],
      ['Zakaria says: “I didn’t eat the cake!” But… he has cream on his nose!', ['Zakaria ate the cake!', 'Muezza ate the cake!', 'Hajar ate the cake!'], 'Zakaria dit : « Je n’ai pas mangé le gâteau ! » Mais… il a de la chantilly sur le nez !'],
      ['Ha ha! Mystery solved! Here is your golden key. Is it delicious?', ['Yes, it’s delicious! Thank you!', 'No, I am a key.', 'It’s raining.'], 'Ha ha ! Mystère résolu ! Voici ta clé d’or. C’est délicieux ?']],
    quiz: [{ q: 'Pour commander poliment, tu dis :', opts: ['I’d like a cup of tea, please.', 'Give me tea!', 'Tea is me.'], why: '« I’d like…, please » = « Je voudrais…, s’il vous plaît ».' },
      { q: '« a scone », c’est…', opts: ['un petit pain anglais 🧁', 'une cuillère', 'une glace'], why: 'Le scone se mange avec de la crème et de la confiture.', en: 'a scone' },
      { q: '« Would you like some cake? » Tu en veux :', opts: ['Yes, please!', 'No, I am cake.', 'Goodbye!'], why: 'Yes, please = oui, s’il te plaît.', en: 'Would you like some cake?' },
      { q: '« orange juice » =', opts: ['du jus d’orange', 'une orange pressée par Juice', 'un gâteau orange'], why: 'juice = jus.' },
      { q: '« How much is it? » veut dire…', opts: ['Combien ça coûte ?', 'Combien de gâteaux ?', 'C’est bon ?'], why: 'How much = combien (pour un prix).', en: 'How much is it?' },
      { q: 'Muezza retrouve les miettes sous la chaise. Les miettes = …', opts: ['crumbs', 'cream', 'cups'], why: 'crumbs = miettes ; cream = crème.' },
      { q: '« It’s delicious! » =', opts: ['C’est délicieux !', 'C’est dégoûtant !', 'C’est chaud !'], why: 'delicious = délicieux.', en: 'It’s delicious!' },
      { q: 'Tu ne veux pas de thé. Tu dis :', opts: ['No, thank you.', 'Yes, please.', 'Hello!'], why: 'No, thank you = non, merci.' }] },
  bus: { t: '🚌 Le bus rouge volant', lieu: 'Le bus volant de Londres', theme: 'Directions et transports', key: '🗝️ la clé du bus', who: 'Mr Jones, le chauffeur',
    words: [['Where do you want to go?', 'Où veux-tu aller ?', '🗺️'], ['How many tickets do you need?', 'Combien de tickets te faut-il ?', '🎫'], ['Would you like to sit upstairs?', 'Veux-tu t’asseoir à l’étage ?', '⬆️'], ['Turn left.', 'Tourne à gauche.', '⬅️'], ['Turn right.', 'Tourne à droite.', '➡️'], ['Go straight on.', 'Va tout droit.', '⬆️'], ['Stop!', 'Arrête-toi !', '🛑'], ['a bus / a train / a taxi', 'un bus / un train / un taxi', '🚌'], ['a bridge', 'un pont', '🌉'], ['What can you see?', 'Que vois-tu ?', '👀'], ['I can see Big Ben.', 'Je vois Big Ben.', '🕰️']],
    dial: [['Hello, young traveller! Where do you want to go?', ['To Big Ben, please!', 'I am a bus.', 'It’s four o’clock.'], 'Bonjour, jeune voyageuse ! Où veux-tu aller ?'],
      ['How many tickets do you need?', ['Two tickets, please: one for me and one for Muezza!', 'Blue tickets.', 'Yes, I do.'], 'Combien de tickets te faut-il ?'],
      ['Would you like to sit upstairs?', ['Yes, please! I love the top deck!', 'I am upstairs.', 'Goodbye.'], 'Veux-tu t’asseoir à l’étage ?'],
      ['Look through the window! What can you see?', ['I can see Tower Bridge!', 'I can see my pencil.', 'I can eat a cake.'], 'Regarde par la fenêtre ! Que vois-tu ?'],
      ['To go to the palace, do I turn left or right? Look at the arrow ➡️', ['Turn right!', 'Turn left!', 'Stop!'], 'Pour aller au palais, je tourne à gauche ou à droite ? Regarde la flèche ➡️']],
    quiz: [{ q: '« Turn left » veut dire…', opts: ['Tourne à gauche ⬅️', 'Tourne à droite ➡️', 'Va tout droit ⬆️'], why: 'left = gauche.', en: 'Turn left.' },
      { q: '« Go straight on » veut dire…', opts: ['Va tout droit', 'Fais demi-tour', 'Arrête-toi'], why: 'straight = droit.', en: 'Go straight on.' },
      { q: 'Le chauffeur demande « How many tickets? ». Il veut savoir…', opts: ['combien de tickets', 'le prix', 'la couleur'], why: 'How many = combien (on compte).', en: 'How many tickets do you need?' },
      { q: '« upstairs » =', opts: ['à l’étage', 'dehors', 'derrière'], why: 'upstairs = en haut, à l’étage ; downstairs = en bas.', en: 'upstairs' },
      { q: '« a bridge » =', opts: ['un pont 🌉', 'une brique', 'un bracelet'], why: 'Tower Bridge = le pont de la Tour.' },
      { q: '« I can see Big Ben » =', opts: ['Je vois Big Ben', 'Je mange Big Ben', 'J’aime Big Ben'], why: 'see = voir.', en: 'I can see Big Ben.' },
      { q: 'Flèche ➡️ : on dit…', opts: ['Turn right', 'Turn left', 'Go back'], why: 'right = droite.' },
      { q: 'Comment dit-on « Arrête-toi ! » ?', opts: ['Stop!', 'Start!', 'Step!'], why: 'Stop = arrête-toi.' }] },
  dressing: { t: '👗 Le dressing londonien', lieu: 'Le dressing secret de Londres', theme: 'Vêtements, couleurs et prix en livres', key: '🗝️ la clé du dressing', who: 'le miroir magique',
    words: [['a jacket', 'une veste', '🧥'], ['a skirt', 'une jupe', '👗'], ['a dress', 'une robe', '👗'], ['trousers', 'un pantalon', '👖'], ['trainers', 'des baskets', '👟'], ['boots', 'des bottes', '👢'], ['a scarf', 'une écharpe', '🧣'], ['a hat', 'un chapeau', '👒'], ['a raincoat', 'un imperméable', '🧥'], ['a handbag', 'un sac à main', '👜'], ['pink / white / blue', 'rose / blanc / bleu', '🎨'], ['How much are these shoes?', 'Combien coûtent ces chaussures ?', '💷']],
    dial: [['Mirror, mirror… Hello, Soumaya! What would you like to wear today?', ['I’d like to wear my pink jacket.', 'I am a mirror.', 'It’s Tuesday.'], 'Miroir, miroir… Bonjour Soumaya ! Que veux-tu porter aujourd’hui ?'],
      ['It’s raining outside. What do you need?', ['A raincoat and boots!', 'A swimsuit!', 'Sunglasses!'], 'Il pleut dehors. De quoi as-tu besoin ?'],
      ['These shoes cost twelve pounds. Those trainers cost eight pounds. Which is cheaper?', ['The trainers are cheaper.', 'The shoes are cheaper.', 'They are pink.'], 'Ces chaussures coûtent 12 livres. Ces baskets coûtent 8 livres. Lesquelles sont moins chères ?'],
      ['Choose an outfit for a skiing holiday!', ['A warm coat, a hat and gloves!', 'A summer dress!', 'Sandals!'], 'Choisis une tenue pour des vacances au ski !'],
      ['You look wonderful! Here is your golden key.', ['Thank you, magic mirror!', 'No, I look a key.', 'Good night.'], 'Tu es magnifique ! Voici ta clé d’or.']],
    quiz: [{ q: '« trainers », ce sont…', opts: ['des baskets 👟', 'des trains', 'des bottes'], why: 'En anglais britannique, trainers = baskets.', en: 'trainers' },
      { q: '« a skirt » =', opts: ['une jupe', 'une chemise', 'une écharpe'], why: 'skirt = jupe ; shirt = chemise.', en: 'a skirt' },
      { q: 'Il pleut. Que mets-tu ?', opts: ['a raincoat', 'a swimsuit', 'sunglasses'], why: 'raincoat = imperméable (rain = pluie).' },
      { q: 'Un sac à 15 £ et un sac à 9 £. Le moins cher (the cheapest) coûte…', opts: ['9 £', '15 £', '24 £'], why: 'cheap = bon marché : le moins cher est à 9 £.' },
      { q: 'Une robe à 20 £ et une robe à 25 £. La plus chère (more expensive) coûte…', opts: ['25 £', '20 £', '5 £'], why: 'expensive = cher.' },
      { q: 'Tu achètes un chapeau à 6 £ et une écharpe à 4 £. Total :', opts: ['10 £', '2 £', '24 £'], why: '6 + 4 = 10 livres (pounds).' },
      { q: '« white » =', opts: ['blanc', 'jaune', 'violet'], why: 'white = blanc.', en: 'white' },
      { q: 'Pour le ski, il te faut…', opts: ['a warm coat and gloves', 'a summer dress', 'sandals'], why: 'Au froid : manteau chaud et gants.' }] },
  jardin: { t: '🐶 Le jardin secret du palais', lieu: 'Le jardin secret du palais', theme: 'Animaux, émotions et actions', key: '🗝️ la clé du jardin', who: 'Biscuit, le corgi',
    words: [['a dog / a puppy', 'un chien / un chiot', '🐶'], ['a cat', 'un chat', '🐱'], ['a rabbit', 'un lapin', '🐰'], ['a squirrel', 'un écureuil', '🐿️'], ['a fox', 'un renard', '🦊'], ['a duck / a swan', 'un canard / un cygne', '🦆'], ['a bird', 'un oiseau', '🐦'], ['happy', 'content(e)', '😊'], ['sad', 'triste', '😢'], ['scared', 'effrayé(e)', '😨'], ['tired', 'fatigué(e)', '🥱'], ['run / jump / swim / fly', 'courir / sauter / nager / voler', '🏃‍♀️']],
    dial: [['Woof! Hello! I’m Biscuit, the royal corgi. How do you feel today?', ['I’m happy!', 'I’m a corgi.', 'It’s Sunday.'], 'Ouaf ! Bonjour ! Je suis Biscuit, le corgi royal. Comment te sens-tu aujourd’hui ?'],
      ['Look! What animal is in the tree?', ['It’s a squirrel!', 'It’s a fish!', 'It’s a bus!'], 'Regarde ! Quel animal est dans l’arbre ?'],
      ['The little rabbit is crying. How does he feel?', ['He is sad.', 'He is happy.', 'He is blue.'], 'Le petit lapin pleure. Comment se sent-il ?'],
      ['Can ducks swim?', ['Yes, they can!', 'No, they can’t.', 'I am a duck.'], 'Les canards savent-ils nager ?'],
      ['Woof woof! You are clever! Here is the golden key.', ['Thank you, Biscuit!', 'Good morning, key!', 'I am tired.'], 'Ouaf ouaf ! Tu es maline ! Voici la clé d’or.']],
    quiz: [{ q: '« a squirrel » =', opts: ['un écureuil 🐿️', 'un renard', 'un lapin'], why: 'squirrel = écureuil.', en: 'a squirrel' },
      { q: '« happy » =', opts: ['content(e) 😊', 'triste', 'fatigué(e)'], why: 'happy = heureux, content.', en: 'happy' },
      { q: '« scared » =', opts: ['effrayé(e) 😨', 'en colère', 'endormi(e)'], why: 'scared = avoir peur.', en: 'scared' },
      { q: 'Quel animal sait voler (fly) ?', opts: ['a bird', 'a rabbit', 'a fox'], why: 'Les oiseaux volent : birds fly.' },
      { q: '« a fox » =', opts: ['un renard 🦊', 'une boîte', 'un loup'], why: 'fox = renard.', en: 'a fox' },
      { q: 'Il bâille et veut dormir. Il est…', opts: ['tired', 'happy', 'hungry'], why: 'tired = fatigué.' },
      { q: '« jump » =', opts: ['sauter', 'nager', 'manger'], why: 'jump = sauter.', en: 'jump' },
      { q: '« a puppy », c’est…', opts: ['un chiot', 'une poupée', 'un chaton'], why: 'puppy = bébé chien ; kitten = chaton.', en: 'a puppy' }] },
};
const KEYS = Object.keys(ROOMS);


// ---------- les films (15 s) ----------
const FILMS = { intro: 'ldn_intro', bus: 'ldn_bus', bigben: 'ldn_bigben', the: 'ldn_the', dressing: 'ldn_dressing', jardin: 'ldn_jardin', ecole: 'ldn_ecole', gym: 'ldn_gym', labo: 'ldn_labo', palais: 'ldn_palais', lettre: 'ldn_lettre', tableau: 'ldn_tableau' };
function film(host, k, onEnd) {
  const v = h('video', { class: 'ldn-film', src: 'assets/londres/' + FILMS[k] + '.webm', controls: '', playsinline: '', autoplay: '', 'data-testid': 'ldn-film' });
  if (onEnd) v.addEventListener('ended', onEnd);
  host.append(v); v.play().catch(() => {}); return v;
}

// ---------- 1. les mots (cartes qui parlent) ----------
function mots(r, body, talk) {
  const R = ROOMS[r], st = L();
  const n = h('small', { class: 'muted' }); const upd = () => { n.textContent = `${R.words.filter((w) => st.heard[w[0]]).length}/${R.words.length} mots écoutés`; };
  body.append(h('p', { class: 'prompt' }, `🗣️ ${R.theme} : touche une carte, écoute, puis répète à voix haute !`),
    h('div', { class: 'nl-grid ldn-grid' }, ...R.words.map(([en, fr, emo]) => { const c = h('button', { class: 'nl-card' + (st.heard[en] ? ' seen' : ''), type: 'button', 'data-testid': 'ldn-mot', onclick: () => {
      Voice.stop(); speakEN(en); c.classList.add('seen'); talk(`« ${en} » = « ${fr} ». À toi, répète !`, false);
      if (!st.heard[en]) { st.heard[en] = [fr, emo]; S.save(); upd(); if (R.words.every((w) => st.heard[w[0]])) { star(1); Sfx.win(); burst(body); talk('Bravo ! Tu as écouté tous les mots. Well done!', false); } }
    } }, h('span', { class: 'nl-emo' }, emo), h('b', null, en), h('small', null, fr), h('i', { class: 'nl-play' }, '🔊')); return c; })), n);
  upd();
}
// ---------- 2. écoute et trouve ----------
function ecoute(r, body, talk) {
  const R = ROOMS[r]; const tours = shuffle(R.words).slice(0, 6); let i = 0, ok = 0;
  const zone = h('div'); body.append(zone);
  const ask = () => {
    if (i >= tours.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🎧 ${ok} / ${tours.length} !`), h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { body.replaceChildren(); ecoute(r, body, talk); } }, '🔁 Encore'))); if (ok >= 5) { star(1); burst(body); } return; }
    const w = tours[i]; const opts = shuffle([w, ...shuffle(R.words.filter((x) => x !== w)).slice(0, 2)]);
    zone.replaceChildren(h('p', { class: 'prompt' }, `🎧 Écoute bien (${i + 1}/${tours.length}) et touche la bonne carte !`),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(w[0]) }, '🔊 Réécouter'), h('button', { class: 'btn', type: 'button', onclick: () => speakEN(w[0], 0.55) }, '🐢 Au ralenti')),
      h('div', { class: 'answers' }, ...opts.map((o) => h('button', { class: 'choice', type: 'button', 'data-ok': o === w ? '1' : '0', onclick: (e) => {
        zone.querySelectorAll('.answers button').forEach((b) => { b.disabled = true; });
        if (o === w) { ok++; e.currentTarget.classList.add('right'); Sfx.win(); talk(`Yes! « ${w[0]} » = ${w[1]}.`, false); } else { e.currentTarget.classList.add('wrong'); Sfx.tap(); talk(`Non, c’était « ${w[0]} » (${w[1]}).`, false); }
        i++; setTimeout(ask, 1900);
      } }, `${o[2]} ${o[1]}`))));
    setTimeout(() => speakEN(w[0]), 300);
  };
  ask();
}
// ---------- 3. dialogue ----------
function dialogue(r, body, talk) {
  const R = ROOMS[r]; let i = 0, ok = 0; const fil = h('div', { class: 'ldn-fil' }), rep = h('div', { class: 'answers' });
  body.append(h('p', { class: 'prompt' }, `💬 Discute avec ${R.who} : choisis la bonne réponse en anglais.`), fil, rep);
  const ask = () => {
    if (i >= R.dial.length) { rep.replaceChildren(h('p', { class: 'prompt' }, `💬 ${ok} / ${R.dial.length} bonnes réponses !`)); if (ok >= R.dial.length - 1) { star(1); burst(body); } return; }
    const [line, choix, fr] = R.dial[i];
    fil.append(h('div', { class: 'ldn-bulle pnj' }, h('b', null, line), h('small', null, fr))); fil.scrollTop = fil.scrollHeight; speakEN(line);
    rep.replaceChildren(...shuffle(choix.map((c, k) => [c, k])).map(([c, k]) => h('button', { class: 'choice', type: 'button', 'data-ok': k === 0 ? '1' : '0', onclick: (e) => {
      rep.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      if (k === 0) { ok++; e.currentTarget.classList.add('right'); Sfx.win(); } else { e.currentTarget.classList.add('wrong'); Sfx.tap(); talk(`La bonne réponse était : « ${choix[0]} ».`, false); }
      fil.append(h('div', { class: 'ldn-bulle moi' }, h('b', null, choix[0]))); speakEN(choix[0]); i++; setTimeout(ask, 2300);
    } }, c)));
  };
  ask();
}
// ---------- 4. la mission (la clé d'or) ----------
function mission(r, body, talk) {
  const R = ROOMS[r]; const Q = shuffle(R.quiz).slice(0, 6); let i = 0, ok = 0;
  const zone = h('div'); body.append(h('p', { class: 'prompt' }, `🗝️ Mission : réponds juste à 5 questions sur 6 pour gagner ${R.key} !`), zone);
  const ask = () => {
    if (i >= Q.length) {
      const st = L(); const gagne = ok >= 5;
      if (gagne && !st.keys[r]) { st.keys[r] = Date.now(); S.save(); star(3); }
      zone.replaceChildren(h('p', { class: 'prompt' }, gagne ? `🎉 ${ok}/6 ! Tu gagnes ${R.key} ! (${nbKeys()}/7 clés d’or)` : `${ok}/6… Il faut 5 bonnes réponses. Réessaie !`),
        gagne ? h('div', { class: 'ldn-cle' }, '🗝️') : '', h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { body.replaceChildren(); mission(r, body, talk); } }, '🔁 Recommencer')));
      if (gagne) { Sfx.win(); burst(body); talk(nbKeys() >= 7 ? 'Les sept clés d’or sont réunies ! Va au Royal Sky Palace !' : `Bravo ! Encore ${7 - nbKeys()} clé(s) à trouver.`, false); speakEN(nbKeys() >= 7 ? 'Amazing! You have all seven golden keys!' : 'Well done! You found a golden key!'); }
      return;
    }
    const it = Q[i];
    zone.replaceChildren(h('p', { class: 'prompt' }, `${i + 1}/6 · ${it.q}`), it.en ? h('div', { class: 'actions' }, h('button', { class: 'btn small', type: 'button', onclick: () => speakEN(it.en) }, '🔊 Écouter')) : '',
      h('div', { class: 'answers' }, ...shuffle(it.opts.map((o, k) => [o, k])).map(([o, k]) => h('button', { class: 'choice', type: 'button', 'data-ok': k === 0 ? '1' : '0', onclick: (e) => {
        zone.querySelectorAll('.answers button').forEach((b) => { b.disabled = true; });
        if (k === 0) { ok++; e.currentTarget.classList.add('right'); Sfx.win(); talk('Yes! ' + it.why, false); } else { e.currentTarget.classList.add('wrong'); Sfx.tap(); talk('Pas tout à fait. ' + it.why, false); }
        i++; setTimeout(ask, 2400);
      } }, o))));
    if (it.en) setTimeout(() => speakEN(it.en), 300);
  };
  ask();
}
// ---------- bonus du dressing : habille Soumaya selon la consigne ----------
const HABITS = [['a pink jacket', '🧥', 'veste rose'], ['a blue skirt', '👗', 'jupe bleue'], ['white trainers', '👟', 'baskets blanches'], ['a red scarf', '🧣', 'écharpe rouge'], ['black boots', '👢', 'bottes noires'], ['a yellow raincoat', '🧥', 'imperméable jaune'], ['a green hat', '👒', 'chapeau vert'], ['purple trousers', '👖', 'pantalon violet'], ['a white dress', '👗', 'robe blanche']];
function habille(body, talk) {
  const need = shuffle(HABITS).slice(0, 3), pris = new Set();
  const consigne = `Put on ${need[0][0]}, ${need[1][0]} and ${need[2][0]}.`;
  const grid = h('div', { class: 'ldn-habits' }, ...shuffle(HABITS).map((x) => { const b = h('button', { class: 'nl-card', type: 'button', 'data-k': x[0], onclick: () => { pris.has(x) ? pris.delete(x) : pris.add(x); b.classList.toggle('seen'); Sfx.tap(); } }, h('span', { class: 'nl-emo' }, x[1]), h('b', null, x[0])); return b; }));
  body.append(h('p', { class: 'prompt' }, '🪞 Le miroir magique te donne une consigne. Écoute et choisis les 3 bons vêtements !'),
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(consigne) }, '🔊 Écouter la consigne'), h('button', { class: 'btn', type: 'button', onclick: () => speakEN(consigne, 0.55) }, '🐢 Au ralenti')),
    grid, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'ldn-habille-ok', onclick: () => {
      const g = pris.size === 3 && need.every((x) => pris.has(x));
      if (g) { star(1); Sfx.win(); burst(body); talk(`Parfait ! « ${consigne} » = ${need.map((x) => x[2]).join(', ')}. Tu es magnifique !`, false); speakEN('You look wonderful!'); }
      else talk(`Pas tout à fait… La consigne était : ${need.map((x) => x[2]).join(', ')}. Réessaie !`, false);
      setTimeout(() => { body.replaceChildren(); habille(body, talk); }, g ? 3500 : 4000);
    } }, '✅ Je m’habille')));
  setTimeout(() => speakEN(consigne), 400);
}

// ---------- la salle de gym : Simon says ----------
const ORDRES = [['Jump three times.', 'Saute trois fois.', '🦘'], ['Touch your knees.', 'Touche tes genoux.', '🦵'], ['Raise your left hand.', 'Lève la main gauche.', '✋'], ['Stand on one foot.', 'Tiens-toi sur un pied.', '🦩'], ['Turn around slowly.', 'Tourne-toi lentement.', '🔄'], ['Clap your hands five times.', 'Tape cinq fois dans tes mains.', '👏'], ['Touch your nose.', 'Touche ton nez.', '👃'], ['Sit down.', 'Assieds-toi.', '🪑'], ['Run on the spot.', 'Cours sur place.', '🏃‍♀️'], ['Stretch your arms.', 'Étire tes bras.', '🙆‍♀️'], ['Close your eyes.', 'Ferme les yeux.', '🙈'], ['Shake your head.', 'Secoue la tête.', '🙅‍♀️']];
function simon(body, talk) {
  const tours = shuffle(ORDRES).slice(0, 8).map((o) => [o, Math.random() < 0.65]); let i = 0, ok = 0; const zone = h('div'); body.append(zone);
  const ask = () => {
    if (i >= tours.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `🤸 ${ok} / ${tours.length} ! ${ok >= 7 ? 'Champion !' : ''}`), h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { body.replaceChildren(); simon(body, talk); } }, '🔁 Rejouer'))); if (ok >= 7) { star(2); burst(body); } return; }
    const [[en, fr, emo], simonDit] = tours[i]; const phrase = (simonDit ? 'Simon says: ' : '') + en;
    const rep = (fais) => { zone.querySelectorAll('.answers button').forEach((b) => { b.disabled = true; }); const bon = fais === simonDit; if (bon) { ok++; Sfx.win(); } else Sfx.tap();
      talk(bon ? (simonDit ? `Bravo ! ${emo} ${fr} — fais-le pour de vrai !` : 'Bien vu ! Simon n’a rien dit, on ne bouge pas !') : (simonDit ? `Simon avait dit : ${fr} ${emo}` : 'Piège ! Simon n’avait pas dit « Simon says »…'), false); i++; setTimeout(ask, 2600); };
    zone.replaceChildren(h('p', { class: 'prompt' }, `🤸 Simon says (${i + 1}/${tours.length}) : écoute la professeure. Si elle dit « Simon says », fais le mouvement ! Sinon, ne bouge pas.`),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(phrase) }, '🔊 Réécouter')),
      h('div', { class: 'answers' }, h('button', { class: 'choice', type: 'button', 'data-ok': simonDit ? '1' : '0', onclick: () => rep(true) }, `${emo} Je le fais !`), h('button', { class: 'choice', type: 'button', 'data-ok': simonDit ? '0' : '1', onclick: () => rep(false) }, '🧍‍♀️ Je ne bouge pas')));
    setTimeout(() => speakEN(phrase), 300);
  };
  ask();
}
function consignes(body, talk) {
  const tours = shuffle(ORDRES).slice(0, 6); let i = 0, ok = 0; const zone = h('div'); body.append(zone);
  const ask = () => {
    if (i >= tours.length) { zone.replaceChildren(h('p', { class: 'prompt' }, `💪 ${ok} / ${tours.length} !`)); if (ok >= 5) { star(1); burst(body); } return; }
    const o = tours[i]; const opts = shuffle([o, ...shuffle(ORDRES.filter((x) => x !== o)).slice(0, 2)]);
    zone.replaceChildren(h('p', { class: 'prompt' }, `💪 (${i + 1}/${tours.length}) Écoute la consigne et choisis le bon geste.`), h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(o[0]) }, '🔊 Écouter')),
      h('div', { class: 'answers' }, ...opts.map((x) => h('button', { class: 'choice', type: 'button', 'data-ok': x === o ? '1' : '0', onclick: (e) => { zone.querySelectorAll('.answers button').forEach((b) => { b.disabled = true; });
        if (x === o) { ok++; e.currentTarget.classList.add('right'); Sfx.win(); talk(`Yes! ${o[2]} ${o[1]} À toi de le faire avec Hajar !`, false); } else { e.currentTarget.classList.add('wrong'); talk(`C’était : ${o[1]}`, false); } i++; setTimeout(ask, 2300); } }, `${x[2]} ${x[1]}`))));
    setTimeout(() => speakEN(o[0]), 300);
  };
  ask();
}

// ---------- le laboratoire de prononciation ----------
const PHRASES = [
  ['Hello, my name is Soumaya.', 'Bonjour, je m’appelle Soumaya.', 1], ['I am nine years old.', 'J’ai neuf ans.', 1], ['I like pink.', 'J’aime le rose.', 1], ['Thank you very much.', 'Merci beaucoup.', 1], ['Good morning, Miss Taylor!', 'Bonjour, Miss Taylor !', 1],
  ['I’d like a hot chocolate, please.', 'Je voudrais un chocolat chaud, s’il vous plaît.', 2], ['It’s half past four.', 'Il est quatre heures et demie.', 2], ['I live in Belgium with my family.', 'J’habite en Belgique avec ma famille.', 2], ['My sister is Hajar and my brother is Zakaria.', 'Ma sœur s’appelle Hajar et mon frère Zakaria.', 2], ['Turn left at the bridge.', 'Tourne à gauche au pont.', 2],
  ['Every new word opens a new door.', 'Chaque nouveau mot ouvre une nouvelle porte.', 3], ['Would you like to sit upstairs on the bus?', 'Veux-tu t’asseoir à l’étage du bus ?', 3], ['The corgi is happy because the sun is shining.', 'Le corgi est content parce que le soleil brille.', 3], ['My birthday is on the eighth of September.', 'Mon anniversaire est le 8 septembre.', 3], ['I am not afraid of making mistakes.', 'Je n’ai pas peur de faire des erreurs.', 3]];
function labo(body, talk) {
  const st = L(); const niv = st.lab.niv || 1; let rec = null, url = null;
  const liste = PHRASES.filter((p) => p[2] === niv);
  const zone = h('div', { class: 'ldn-labo' });
  const carte = (p) => {
    const fait = st.lab[p[0]]; const ecoute = h('audio', { controls: '', hidden: true });
    const btRec = h('button', { class: 'btn small', type: 'button', onclick: async () => {
      try {
        if (rec && rec.state === 'recording') { rec.stop(); return; }
        const s = await navigator.mediaDevices.getUserMedia({ audio: true }); const parts = []; rec = new MediaRecorder(s);
        rec.ondataavailable = (e) => parts.push(e.data); rec.onstop = () => { s.getTracks().forEach((t) => t.stop()); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(parts)); ecoute.src = url; ecoute.hidden = false; btRec.textContent = '🎙️ Me réenregistrer'; talk('Écoute-toi, puis compare avec la voix anglaise. Si c’est pareil, touche « J’ai réussi » !', false); };
        rec.start(); btRec.textContent = '⏹️ Stop'; setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, 6000);
      } catch (e) { talk('Le micro n’est pas disponible ici. Répète simplement à voix haute !', false); }
    } }, '🎙️ M’enregistrer');
    return h('div', { class: 'ldn-phrase' + (fait ? ' ok' : '') },
      h('b', null, p[0]), niv < 3 ? h('small', null, p[1]) : h('details', null, h('summary', null, 'Aide en français'), h('small', null, p[1])),
      h('div', { class: 'actions wrap' }, h('button', { class: 'btn small', type: 'button', onclick: () => speakEN(p[0]) }, '🔊 Écouter'), h('button', { class: 'btn small', type: 'button', onclick: () => speakEN(p[0], 0.5) }, '🐢 Ralenti'), btRec,
        h('button', { class: 'btn small primary', type: 'button', onclick: (e) => { if (!st.lab[p[0]]) { st.lab[p[0]] = 1; S.save(); star(1); } e.currentTarget.closest('.ldn-phrase').classList.add('ok'); Sfx.win();
          const tout = liste.every((x) => st.lab[x[0]]); if (tout && niv < 3) { st.lab.niv = niv + 1; S.save(); talk(`Bravo ! Niveau ${niv + 1} débloqué : des phrases plus longues, avec moins d’aide en français !`, false); setTimeout(() => { body.replaceChildren(); labo(body, talk); }, 2500); } } }, '✅ J’ai réussi')), ecoute);
  };
  zone.append(h('p', { class: 'prompt' }, `🎧 Laboratoire de prononciation · niveau ${niv}/3 : écoute la voix britannique, réécoute au ralenti, enregistre-toi et compare !`),
    h('div', { class: 'actions' }, ...[1, 2, 3].map((n) => h('button', { class: 'btn small' + (n === niv ? ' primary' : ''), type: 'button', disabled: n > (st.lab.max || niv) && n > niv ? '' : null, onclick: () => { st.lab.niv = n; S.save(); body.replaceChildren(); labo(body, talk); } }, `Niveau ${n}`))),
    ...liste.map(carte));
  st.lab.max = Math.max(st.lab.max || 1, niv); S.save();
  body.append(zone);
}

// ---------- passeport, dictionnaire, palais ----------
function passeport(body) {
  const st = L();
  body.append(h('div', { class: 'ldn-pass' }, h('h3', null, '🛂 Passport · Soumaya'), h('p', { class: 'muted' }, 'Young explorer of the Invisible London'),
    h('div', { class: 'ldn-tampons' }, ...KEYS.map((k) => h('div', { class: 'ldn-tampon' + (st.keys[k] ? ' on' : '') }, h('span', null, st.keys[k] ? '🗝️' : '🔒'), h('small', null, ROOMS[k].lieu)))),
    h('p', null, `${nbKeys()} / 7 clés d’or · ${Object.keys(st.secrets).length} secret(s) découvert(s)`)));
}
function dico(body) {
  const st = L(); const mots = Object.entries(st.heard);
  body.append(h('p', { class: 'prompt' }, `📖 Mon dictionnaire illustré : ${mots.length} mot(s) et phrase(s) appris.`),
    mots.length ? h('div', { class: 'nl-grid ldn-grid' }, ...mots.map(([en, [fr, emo]]) => h('button', { class: 'nl-card seen', type: 'button', onclick: () => speakEN(en) }, h('span', { class: 'nl-emo' }, emo), h('b', null, en), h('small', null, fr), h('i', { class: 'nl-play' }, '🔊'))))
      : h('p', { class: 'muted' }, 'Touche les cartes « Les mots » dans chaque salle : elles s’ajoutent ici.'));
}
const LETTRE_EN = 'My dear Soumaya, every new word you learn opens a new door to the world. Never be afraid to make mistakes. I am so proud of you. I love you. Dad.';
function palais(body, talk) {
  if (nbKeys() < 7) {
    body.append(h('p', { class: 'prompt' }, `👑 Le Royal Sky Palace s’ouvrira quand tu auras les 7 clés d’or. Tu en as ${nbKeys()} / 7.`)); passeport(body); return;
  }
  const b = S.get(); const prenom = b.name || 'Soumaya';
  film(body, 'palais'); body.append(h('div', { class: 'ldn-feu' }, h('span', null, `✨ ${prenom.toUpperCase()} ✨`)),
    h('div', { class: 'ldn-lettre' }, h('h3', null, '💌 Une lettre de Papa'),
      h('p', null, h('i', null, 'My dear Soumaya,')), h('p', null, 'Every new word you learn opens a new door to the world. Never be afraid to make mistakes. I am so proud of you.'), h('p', null, 'I love you. Dad. ❤️'),
      h('hr'), h('p', null, h('i', null, 'Ma chère Soumaya,')), h('p', null, 'Chaque nouveau mot que tu apprends ouvre une nouvelle porte sur le monde. N’aie jamais peur de faire des erreurs. Je suis tellement fier de toi.'), h('p', null, 'Je t’aime. Papa. ❤️'),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(LETTRE_EN, 0.8) }, '🔊 Écouter la lettre en anglais'), h('button', { class: 'btn', type: 'button', onclick: (e) => { const z = h('div'); e.currentTarget.closest('.ldn-lettre').append(z); film(z, 'lettre'); } }, '🎬 Le film de la lettre'))),
    h('div', { class: 'ldn-diplome' }, h('small', null, 'Royal Sky Palace · London'), h('h3', null, '🎓 Diploma'), h('b', null, `${prenom} — Young Ambassador of English`), h('p', null, 'For finding the seven golden keys of the Invisible London.'), h('p', null, `📅 ${new Date().toLocaleDateString('fr-BE')}`),
      h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => window.print() }, '🖨️ Imprimer mon diplôme'))));
  if (window.__game && window.__game.scene !== 'ldn-palais') body.prepend(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { UI.closeDialog(); window.__game.goScene('ldn-palais'); } }, '✨ Monter l’escalier de cristal vers le palais')));
  const st = L(); if (!st.diplome) { st.diplome = Date.now(); S.save(); star(5); }
  Sfx.win(); burst(body); setTimeout(() => burst(body), 700); talk(`Bravo ${prenom} ! Les sept clés ont ouvert Big Ben. Voici ton diplôme et la lettre de Papa !`, false);
}

// ---------- l'heure réelle de Londres ----------
export const nuit = () => { const hr = new Date().getHours(); return hr >= 18 || hr < 7; };
function heure(body) {
  const hr = new Date().getHours();
  const t = hr < 11 ? ['🍳 Good morning! C’est le matin à Londres : l’heure du « English breakfast » (œufs, toasts, haricots).', 'Good morning! It’s breakfast time in London!']
    : hr < 18 ? ['🛍️ Good afternoon! L’après-midi, Londres fait les boutiques… et à 17 h, c’est le « tea time » !', 'Good afternoon! Let’s go shopping in London!']
      : ['🌃 Good evening! Le soir, Londres s’illumine et de nouvelles portes secrètes apparaissent…', 'Good evening! London is shining tonight!'];
  body.append(h('p', { class: 'prompt' }, t[0]), h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(t[1]) }, '🔊 ' + t[1])));
  setTimeout(() => speakEN(t[1]), 300);
}

// ---------- les secrets du salon ----------
let nez = 0;
function secret(k, body, talk) {
  const st = L(); const neuf = !st.secrets[k]; st.secrets[k] = 1; S.save(); if (neuf) star(1);
  const S2 = {
    corgi: () => { nez++; if (nez < 3) { talk(`Tu touches le nez du corgi… (${nez}/3)`, false); body.append(h('p', { class: 'prompt' }, `🐶 *snif snif* … touche encore son nez ! (${nez}/3)`)); return; } nez = 0; const t = 'Woof! Hello Soumaya! I am Biscuit, the royal corgi. The seven golden keys are hidden in London. Good luck!'; body.append(h('p', { class: 'prompt' }, '🐶 Le corgi se met à parler anglais !'), h('p', null, h('b', null, t)), h('small', { class: 'muted' }, 'Ouaf ! Bonjour Soumaya ! Je suis Biscuit, le corgi royal. Les sept clés d’or sont cachées dans Londres. Bonne chance !')); speakEN(t); body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', 'data-testid': 'ldn-suivre-corgi', onclick: () => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-jardin'); } }, '🐶 Suivre Biscuit au jardin du palais'))); },
    horloge: () => { const sel = h('select', { class: 'sr-sel', 'data-testid': 'ldn-heure' }, ...Array.from({ length: 24 }, (_, i) => h('option', { value: i }, `${i} h`)));
      body.append(h('p', { class: 'prompt' }, '🕰️ Règle l’horloge : à quelle heure est le « tea time » ?'), sel, h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { if (+sel.value === 17) { Sfx.win(); burst(body); speakEN('It’s five o’clock! It’s tea time!'); talk('17 h : c’est l’heure du thé ! Un passage secret s’ouvre vers le salon de thé…', false); setTimeout(() => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-the'); }, 2200); } else talk('Non… Le thé anglais se prend à « five o’clock ».', false); } }, '✅ Régler'))); },
    vase: () => { body.append(h('p', { class: 'prompt' }, '🌹 Tu déplaces le vase de roses… une petite clé de cuivre brille dessous ! Elle ouvre le dernier tiroir de la commode.'), h('div', { class: 'ldn-cle' }, '🔑')); speakEN('A little key under the roses!'); },
    tiroir: () => { if (!st.secrets.vase) { body.append(h('p', { class: 'prompt' }, '🗄️ Le dernier tiroir est fermé à clé… Cherche la petite clé (sous quelque chose de fleuri ?).')); return; } body.append(h('p', { class: 'prompt' }, '🗄️ Le tiroir s’ouvre : ton passeport personnalisé !')); passeport(body); },
    tableau: () => { body.append(h('p', { class: 'prompt' }, '🖼️ Tu touches le tableau de Londres… il devient tout doux et tu entres dans la peinture !')); film(body, 'tableau', () => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-jardin'); }); body.append(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-jardin'); } }, '🌹 Entrer dans le jardin'))); },
    canape: () => { body.append(h('p', { class: 'prompt' }, '🐾 Muezza file sous le canapé… un tapis se déroule et le parquet devient une salle de gym lumineuse !')); setTimeout(() => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-gym'); }, 2000); },
    tasses: () => { const air = ['do', 'mi', 'sol', 'do'], notes = { do: 523, re: 587, mi: 659, fa: 698, sol: 784 }; let pos = 0;
      const jouer = (n) => { try { const A = window.__ldnAc || (window.__ldnAc = new (window.AudioContext || window.webkitAudioContext)()); const o = A.createOscillator(), g = A.createGain(); o.frequency.value = notes[n]; g.gain.setValueAtTime(0.25, A.currentTime); g.gain.exponentialRampToValueAtTime(0.001, A.currentTime + 0.6); o.connect(g).connect(A.destination); o.start(); o.stop(A.currentTime + 0.6); } catch (e) { /* */ } };
      body.append(h('p', { class: 'prompt' }, '🫖 Joue la mélodie secrète sur les tasses : do – mi – sol – do !'), h('div', { class: 'actions wrap' }, ...Object.keys(notes).map((n) => h('button', { class: 'btn', type: 'button', onclick: () => { jouer(n); if (n === air[pos]) { pos++; if (pos === air.length) { pos = 0; Sfx.win(); burst(body); talk(nbKeys() >= 7 ? 'Un ascenseur de verre apparaît… il monte vers le Royal Sky Palace !' : `Un ascenseur de verre apparaît… mais il lui faut les 7 clés d’or (tu en as ${nbKeys()}).`, false); if (nbKeys() >= 7) setTimeout(() => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-palais'); }, 2400); } } else pos = n === air[0] ? 1 : 0; } }, `☕ ${n}`)))); },
    livre: () => { body.append(h('p', { class: 'prompt' }, '📚 Tu tires le livre doré… la bibliothèque pivote : un escalier descend vers l’école britannique !')); setTimeout(() => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-ecole'); }, 2000); },
    casque: () => { body.append(h('p', { class: 'prompt' }, '🎧 Dans le tiroir de la bibliothèque, un casque doré… direction le laboratoire de prononciation !')); setTimeout(() => { UI.closeDialog(); window.__game && window.__game.goScene('ldn-labo'); }, 2000); },
  };
  (S2[k] || (() => {}))();
}

function intro(b, t) {
  const l = 'Hello, Soumaya! London needs your help. Can you find the seven golden keys?';
  b.append(h('p', { class: 'prompt' }, '☔ Il pleut sur Londres. La cheminée crépite. Soudain, la petite cabine rouge accrochée au mur se met à sonner… Muezza sursaute et fait tomber un livre ! Tu décroches :'),
    h('p', null, h('b', null, `📞 « ${l} »`)), h('small', { class: 'muted' }, '« Bonjour Soumaya ! Londres a besoin de ton aide. Peux-tu trouver les sept clés d’or ? »'),
    h('p', { class: 'prompt' }, `🗝️ Chaque objet du salon cache un passage secret vers un monde caché. Certains secrets n’ont même pas de bouton… observe bien ! Tu as ${nbKeys()} / 7 clés d’or.`),
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: () => speakEN(l) }, '🔊 Réécouter')));
  film(b, 'intro', () => speakEN(l)); t('Londres a besoin de toi ! Trouve les sept clés d’or. La cabine, c’est aussi ta première mission : parle avec Mister Brown !', false);
}

// ---------- ouverture des panneaux ----------
const PANEL = 'ldn-panel';
const TABS_SALLE = (r) => [...(r === 'cabine' ? [['intro', '📞 Allô ?', intro]] : []), ...(FILMS[r] ? [['film', '🎬 Le film', (b, t) => { film(b, r); t(`${ROOMS[r].lieu} : regarde le film, puis lance les activités !`, false); }]] : []), ['mots', '🗣️ Les mots', (b, t) => mots(r, b, t)], ['ecoute', '🎧 Écoute et trouve', (b, t) => ecoute(r, b, t)], ['dialogue', '💬 Dialogue', (b, t) => dialogue(r, b, t)], ['mission', '🗝️ Mission : la clé', (b, t) => mission(r, b, t)],
  ...(r === 'dressing' ? [['habille', '🪞 Habille-moi !', habille]] : []), ['pass', '🛂 Passeport', passeport]];
export function open(arg = '') {
  stopEN();
  const [a, tab] = arg.split('-');
  if (ROOMS[a]) { panneau(ROOMS[a].t, TABS_SALLE(a), { first: tab, sous: `${ROOMS[a].lieu} · ${ROOMS[a].theme}`, cls: PANEL, onClose: stopEN }); return; }
  if (a === 'gym') { panneau('🤸 La salle de gymnastique anglaise', [['film', '🎬 Le film', (b) => film(b, 'gym')], ['simon', '🎯 Simon says', simon], ['consignes', '💪 Les consignes', consignes]], { first: tab, sous: 'Écoute les consignes en anglais… et bouge avec Hajar !', cls: PANEL, onClose: stopEN }); return; }
  if (a === 'labo') { panneau('🎧 Le laboratoire de prononciation', [['film', '🎬 Le film', (b) => film(b, 'labo')], ['labo', '🎙️ Prononcer', labo], ['dico', '📖 Mon dictionnaire', dico]], { first: tab, sous: '3 niveaux : l’aide en français disparaît peu à peu', cls: PANEL, onClose: stopEN }); return; }
  if (a === 'palais') { panneau('👑 The Royal Sky Palace', [['palais', '👑 Le palais', palais], ['pass', '🛂 Passeport', passeport]], { cls: PANEL, onClose: stopEN }); return; }
  if (a === 'pass') { panneau('🛂 Mon passeport londonien', [['pass', '🛂 Passeport', passeport], ['dico', '📖 Dictionnaire', dico]], { first: tab, cls: PANEL, onClose: stopEN }); return; }
  if (a === 'heure') { panneau('🕰️ L’heure de Londres', [['h', 'Maintenant', heure]], { cls: PANEL, onClose: stopEN }); return; }
  if (a === 'secret') { panneau('✨ Un secret du salon', [['s', 'Secret', (b, t) => secret(tab, b, t)]], { cls: PANEL, onClose: stopEN }); return; }
  if (a === 'intro') { panneau('📞 Le téléphone sonne !', [['i', 'Allô ?', (b, t) => { const l = 'Hello, Soumaya! London needs your help. Can you find the seven golden keys?'; b.append(h('p', { class: 'prompt' }, '☔ Il pleut sur Londres. La cheminée crépite. Soudain, la petite cabine rouge accrochée au mur se met à sonner… Muezza sursaute et fait tomber un livre ! Tu décroches :'), h('p', null, h('b', null, `📞 « ${l} »`)), h('small', { class: 'muted' }, '« Bonjour Soumaya ! Londres a besoin de ton aide. Peux-tu trouver les sept clés d’or ? »'), h('p', { class: 'prompt' }, '🗝️ Chaque objet du salon cache un passage secret. Certains secrets n’ont même pas de bouton… observe bien !')); setTimeout(() => speakEN(l), 400); t('Londres a besoin de toi ! Trouve les sept clés d’or.', false); }]], { cls: PANEL, onClose: stopEN }); }
}

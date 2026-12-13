# Banque de questions P2 / CE1 pour Hajar Academy (maths générées, français et éveil rédigés).
# Écrit content-src/p2/p2-bank.json. Déterministe (graine fixe).
import json, random, os
R = random.Random(2026)
Q = []
PAS = []
def add(subject, domain, level, prompt, good, bad, expl, hint=''):
    bad = [b for b in dict.fromkeys(str(x) for x in bad) if b != str(good)][:3]
    ch = [str(good)] + bad
    R.shuffle(ch)
    Q.append({'id': f'p2-{len(Q)+1:04d}', 'subject': subject, 'domain': domain, 'level': max(1, min(10, level)), 'type': 'qcm',
              'prompt': prompt, 'choices': ch, 'answer': ch.index(str(good)), 'explanation': expl, 'hint': hint, 'passage': None, 'source': 'p2'})
def near(n, k=3, lo=0):
    s = set()
    for d in [1, -1, 2, -2, 10, -10, 5, -5]:
        if n + d >= lo: s.add(n + d)
        if len(s) >= k: break
    return list(s)
NOMS = ['Hajar', 'Soumaya', 'Zakaria', 'Muezza', 'Papa', 'Lina', 'Noé', 'Inès']
OBJ = [('billes', 'bille'), ('squishies', 'squishy'), ('autocollants', 'autocollant'), ('crayons', 'crayon'), ('fleurs', 'fleur'), ('cupcakes', 'cupcake'), ('perles', 'perle'), ('livres', 'livre')]

# ---------------- MATHS ----------------
UNITS = ['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf']
TENS = {20:'vingt',30:'trente',40:'quarante',50:'cinquante',60:'soixante'}
def lettres(n):
    if n < 20: return UNITS[n]
    if n < 70:
        t, u = n//10*10, n%10
        return TENS[t] + ('' if u == 0 else (' et un' if u == 1 else '-' + UNITS[u]))
    if n < 80: return 'soixante' + (' et onze' if n == 71 else '-' + UNITS[n-60])
    if n < 100: return 'quatre-vingt' + ('s' if n == 80 else '-' + UNITS[n-80])
    return str(n)
for i in range(40):
    lv = 1 + i % 10; top = 20 if lv <= 2 else 100 if lv <= 6 else 1000
    n = R.randint(5, top - 2)
    add('maths','numeration',lv,f'Quel nombre vient juste après {n} ?', n+1, [n-1, n+10, n+2], f'Après {n}, on compte {n+1}.')
    n = R.randint(5, top - 2)
    add('maths','numeration',lv,f'Quel nombre vient juste avant {n} ?', n-1, [n+1, n-10, n-2], f'Juste avant {n}, il y a {n-1}.')
for i in range(36):
    lv = 1 + i % 10; top = 20 if lv <= 2 else 100 if lv <= 6 else 1000
    a, b = R.sample(range(2, top), 2)
    big = max(a, b)
    add('maths','numeration',lv,f'Quel est le plus grand nombre : {a} ou {b} ?', big, [min(a,b)], f'{big} est plus grand que {min(a,b)}.')
    a, b = R.sample(range(2, top), 2)
    sign = '>' if a > b else '<'
    add('maths','numeration',lv,f'Quel signe faut-il mettre ? {a} … {b}', sign, ['<' if sign == '>' else '>', '='], f'{a} est {"plus grand" if a>b else "plus petit"} que {b}, on écrit {a} {sign} {b}.', 'La pointe du signe montre le plus petit nombre.')
for i in range(30):
    lv = 2 + i % 7
    d, u = R.randint(1, 9), R.randint(0, 9)
    n = d*10+u
    add('maths','numeration',lv,f'Quel nombre a {d} dizaines et {u} unités ?', n, [u*10+d if u else n+10, n+1, d+u], f'{d} dizaines = {d*10}, plus {u} unités : {n}.')
    add('maths','numeration',lv,f'Dans {n}, quel est le chiffre des dizaines ?', d, [u, n, d+1] if u != d else [d+1, n, 0], f'Dans {n}, le chiffre des dizaines est {d} (il vaut {d*10}).')
for i in range(18):
    lv = 7 + i % 4
    c, d, u = R.randint(1, 9), R.randint(0, 9), R.randint(0, 9)
    n = c*100+d*10+u
    add('maths','numeration',lv,f'Quel nombre a {c} centaines, {d} dizaines et {u} unités ?', n, [c*100+u*10+d, n+100, c*10+d+u], f'{c} centaines = {c*100}, {d} dizaines = {d*10}, {u} unités : {n}.')
for i in range(20):
    lv = 1 + i % 6
    n = R.randint(1, 20 if lv < 3 else 99)
    good = lettres(n)
    bads = [lettres(m) for m in near(n, 3, 1) if m < 100]
    add('maths','numeration',lv,f'Comment s’écrit {n} en lettres ?', good, bads, f'{n} s’écrit « {good} ».')
for i in range(16):
    lv = 2 + i % 6
    n = R.randint(2, 98)
    add('maths','numeration',lv,f'Le nombre {n} est-il pair ou impair ?', 'pair' if n % 2 == 0 else 'impair', ['impair' if n % 2 == 0 else 'pair'], f'{n} se termine par {n%10} : il est {"pair" if n%2==0 else "impair"}.', 'Un nombre pair se termine par 0, 2, 4, 6 ou 8.')
for step in [2, 5, 10, 2, 5, 10, 3, 4]:
    for i in range(3):
        st = R.randint(0, 6) * step
        seq = [st + k*step for k in range(4)]
        lv = {2:3, 5:4, 10:2, 3:7, 4:8}[step] + i
        add('maths','logique',lv,f'Quel nombre continue la suite : {", ".join(map(str, seq))}, … ?', seq[-1]+step, [seq[-1]+step+1, seq[-1]+step-1, seq[-1]+2*step], f'On avance de {step} en {step} : {seq[-1]} + {step} = {seq[-1]+step}.')
# opérations
def add_op(lv, a, b, op):
    r = a + b if op == '+' else a - b
    add('maths','operations',lv,f'Combien font {a} {op} {b} ?', r, [r+1, r-1, r+10] if r >= 10 else [r+1, r+2, abs(r-1)], f'{a} {op} {b} = {r}.')
for i in range(30): a, b = R.randint(1, 9), R.randint(1, 10); add_op(1 + i % 2, a, b, '+')
for i in range(30): a = R.randint(5, 20); b = R.randint(1, a); add_op(1 + i % 3, a, b, '-')
for i in range(30):
    a = R.randint(1, 8)*10 + R.randint(0, 4); b = R.randint(1, 4)*10 + R.randint(0, 5)
    if a + b < 100: add_op(3 + i % 2, a, b, '+')
for i in range(30):
    a = R.randint(3, 9)*10 + R.randint(5, 9); b = R.randint(1, 5)*10 + R.randint(0, 4)
    add_op(3 + i % 3, a, b, '-')
for i in range(30):
    u1 = R.randint(5, 9); u2 = R.randint(10 - u1, 9)
    a = R.randint(1, 6)*10 + u1; b = R.randint(0, 2)*10 + u2
    if a + b < 100:
        r = a + b
        add('maths','operations',5 + i % 2,f'Combien font {a} + {b} ? (passage de la dizaine)', r, [r-10, r+1, r-1], f'{a} + {b} = {r} : on complète d’abord jusqu’à la dizaine suivante, puis on ajoute le reste.', 'Passe par la dizaine : complète jusqu’à 10.')
for i in range(26):
    a = R.randint(2, 9)*10 + R.randint(0, 4); b = R.randint(5, 9)
    r = a - b
    add('maths','operations',6 + i % 2,f'Combien font {a} − {b} ?', r, [r+10, r+1, r-1], f'{a} − {b} = {r} : on recule jusqu’à la dizaine, puis on continue.', 'Recule d’abord jusqu’à la dizaine.')
for i in range(24):
    a = R.randint(1, 6)*100 + R.randint(0, 9)*10 + R.randint(0, 9); b = R.randint(1, 3)*100 + R.randint(0, 9)*10
    if a + b <= 1000:
        r = a + b
        add('maths','operations',8 + i % 3,f'Combien font {a} + {b} ?', r, [r+100, r-10, r+10], f'{a} + {b} = {r}.')
for t in [2, 5, 10, 2, 5, 10, 3, 4]:
    for k in R.sample(range(1, 11), 5):
        lv = {10:3, 2:4, 5:5, 3:7, 4:8}[t] + (k > 6)
        r = t*k
        add('maths','operations',lv,f'Combien font {k} × {t} ?', r, [r+t, r-t if r > t else r+1, r+1], f'{k} × {t} = {r} (table de {t}).')
for i in range(20):
    n = R.randint(1, 25 if i < 10 else 50)
    add('maths','operations',3 + i % 5,f'Quel est le double de {n} ?', 2*n, [2*n+1, n+2, 2*n-2], f'Le double de {n}, c’est {n} + {n} = {2*n}.')
    m = R.randint(1, 20 if i < 10 else 50) * 2
    add('maths','fractions',3 + i % 5,f'Quelle est la moitié de {m} ?', m//2, [m//2+1, m-2, m//2-1 if m > 2 else m], f'La moitié de {m}, c’est {m//2}, car {m//2} + {m//2} = {m}.')
for i in range(12):
    m = R.choice([4, 8, 12, 16, 20, 24, 40, 100])
    add('maths','fractions',5 + i % 4,f'Quel est le quart de {m} ?', m//4, [m//2, m//4+1, m//4+2], f'Le quart, c’est partager en 4 parts égales : {m} ÷ 4 = {m//4}.')
add('maths','fractions',3,'Une pizza est coupée en 2 parts égales. Comment s’appelle une part ?','une moitié',['un quart','un tiers'],'Deux parts égales : chaque part est une moitié.')
add('maths','fractions',5,'Une tarte est coupée en 4 parts égales. Comment s’appelle une part ?','un quart',['une moitié','un dixième'],'Quatre parts égales : chaque part est un quart.')
add('maths','fractions',6,'Combien de quarts faut-il pour faire une moitié ?','2',['3','4','1'],'Deux quarts font une moitié.')
add('maths','fractions',7,'Combien de quarts faut-il pour faire une tarte entière ?','4',['2','3','8'],'Quatre quarts font un tout.')
# partages simples
for i in range(14):
    k = R.choice([2, 5, 10, 2, 3, 4]); per = R.randint(2, 5 if k >= 5 else 8)
    tot = k*per; nom = R.choice(OBJ)
    add('maths','operations',5 + i % 4,f'On partage {tot} {nom[0]} entre {k} enfants. Combien chacun en reçoit-il ?', per, [per+1, per-1, tot-k], f'{k} parts égales de {per} font {tot}.')
# grandeurs : monnaie
for i in range(24):
    lv = 2 + i % 6
    coins = sorted(R.sample([1, 2, 5, 10, 20, 50] if lv > 4 else [1, 2, 5, 10], R.randint(2, 3)), reverse=True)
    tot = sum(coins)
    txt = ' + '.join(f'{c} €' for c in coins)
    add('maths','grandeurs',lv,f'Hajar a {txt}. Combien d’euros a-t-elle ?', f'{tot} €', [f'{tot+1} €', f'{tot-1} €', f'{tot+5} €'], f'{txt} = {tot} €.')
for i in range(16):
    prix = R.randint(2, 9); paye = 10 if i < 8 else 20
    if prix < paye:
        add('maths','grandeurs',5 + i % 4,f'Un squishy coûte {prix} €. Hajar paie avec un billet de {paye} €. Combien lui rend-on ?', f'{paye-prix} €', [f'{paye-prix+1} €', f'{paye-prix-1} €', f'{prix} €'], f'{paye} − {prix} = {paye-prix} €.')
# heure
H = [(h, m) for h in range(1, 13) for m in (0, 30)] + [(h, m) for h in range(1, 13) for m in (15, 45)]
def heure(h, m): return f'{h} h' if m == 0 else f'{h} h {m}'
for i in range(24):
    h, m = H[R.randrange(24 if i < 12 else len(H))]
    lv = 2 + (m != 0) + (m in (15, 45)) * 2 + i % 3
    if m == 0: phr = f'{h} heures'
    elif m == 30: phr = f'{h} heures et demie'
    elif m == 15: phr = f'{h} heures et quart'
    else: phr = f'{h+1 if h < 12 else 1} heures moins le quart'
    add('maths','grandeurs',lv,f'Comment écrit-on « {phr} » ?', heure(h, m), [heure(h, (m+30) % 60), heure(h % 12 + 1, m), heure(h, (m+15) % 60)], f'« {phr} » s’écrit {heure(h, m)}.')
for i in range(10):
    h = R.randint(7, 17); d = R.choice([1, 2])
    add('maths','grandeurs',4 + i % 4,f'Le cours de danse commence à {h} h et dure {d} heure{"s" if d > 1 else ""}. À quelle heure finit-il ?', f'{h+d} h', [f'{h+d+1} h', f'{h} h', f'{h+d-1} h' if d > 1 else f'{h+3} h'], f'{h} h + {d} h = {h+d} h.')
CAL = [('Combien y a-t-il de jours dans une semaine ?','7',['5','10','12'],'Lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche : 7 jours.',1),
       ('Combien y a-t-il de mois dans une année ?','12',['10','7','4'],'De janvier à décembre, il y a 12 mois.',2),
       ('Quel jour vient après mercredi ?','jeudi',['mardi','vendredi','dimanche'],'Mercredi, puis jeudi.',1),
       ('Quel mois vient après juin ?','juillet',['mai','août','janvier'],'Juin, puis juillet.',2),
       ('Combien de minutes y a-t-il dans une heure ?','60',['100','30','24'],'Une heure dure 60 minutes.',4),
       ('Combien d’heures y a-t-il dans une journée ?','24',['12','60','10'],'Une journée complète dure 24 heures.',5),
       ('Une demi-heure, c’est combien de minutes ?','30',['50','15','60'],'La moitié de 60 minutes, c’est 30 minutes.',4),
       ('Un quart d’heure, c’est combien de minutes ?','15',['25','30','45'],'Le quart de 60 minutes, c’est 15 minutes.',6)]
for p, g, b, e, lv in CAL: add('maths','grandeurs',lv,p,g,b,e)
# longueurs, masses, contenances
for i in range(14):
    a, b = R.sample(range(5, 99), 2)
    add('maths','grandeurs',3 + i % 4,f'Quel ruban est le plus long : {a} cm ou {b} cm ?', f'{max(a,b)} cm', [f'{min(a,b)} cm'], f'{max(a,b)} cm est plus long que {min(a,b)} cm.')
UNIT = [('Pour mesurer la longueur d’un crayon, on utilise…','des centimètres',['des litres','des kilogrammes'],'Un crayon est petit : on le mesure en centimètres.',3),
        ('Pour mesurer la longueur d’une classe, on utilise…','des mètres',['des centimètres','des litres'],'Une classe est grande : on la mesure en mètres.',4),
        ('Pour mesurer ce que contient une bouteille d’eau, on utilise…','des litres',['des mètres','des kilogrammes'],'On mesure un liquide en litres.',4),
        ('Pour peser un sac de pommes de terre, on utilise…','des kilogrammes',['des litres','des centimètres'],'On pèse avec des kilogrammes.',4),
        ('Combien de centimètres y a-t-il dans 1 mètre ?','100',['10','1000','50'],'1 mètre = 100 centimètres.',6),
        ('Quel instrument sert à mesurer une longueur ?','une règle',['une balance','une horloge'],'On mesure une longueur avec une règle ou un mètre.',2),
        ('Quel instrument sert à peser ?','une balance',['une règle','un thermomètre'],'La balance sert à peser.',2),
        ('Qu’est-ce qui est le plus lourd ?','un éléphant',['une souris','une plume'],'L’éléphant est l’animal le plus lourd de la liste.',1),
        ('Qu’est-ce qui contient le plus d’eau ?','une baignoire',['un verre','une tasse'],'Une baignoire contient beaucoup plus d’eau qu’un verre.',1)]
for p, g, b, e, lv in UNIT: add('maths','grandeurs',lv,p,g,b,e)
# géométrie
GEO = [('Combien de côtés a un triangle ?','3',['4','5','6'],'Tri veut dire trois : un triangle a 3 côtés.',1),
       ('Combien de côtés a un carré ?','4',['3','5','6'],'Un carré a 4 côtés de même longueur.',1),
       ('Quelle figure n’a aucun côté droit ?','le cercle',['le carré','le triangle','le rectangle'],'Le cercle est tout rond.',1),
       ('Quelle figure a 4 côtés de même longueur et 4 angles droits ?','le carré',['le rectangle','le triangle','le cercle'],'C’est le carré.',3),
       ('Un rectangle a combien de côtés ?','4',['3','5','6'],'Le rectangle a 4 côtés : 2 longs et 2 courts.',2),
       ('Combien de coins (sommets) a un triangle ?','3',['4','2','5'],'Un triangle a 3 sommets.',2),
       ('Combien de coins (sommets) a un rectangle ?','4',['3','5','8'],'Un rectangle a 4 sommets.',3),
       ('Quel solide roule comme un ballon ?','la boule',['le cube','la pyramide'],'La boule (sphère) roule dans tous les sens.',3),
       ('Un dé à jouer a la forme…','d’un cube',['d’une boule','d’un cylindre'],'Le dé est un cube.',3),
       ('Combien de faces a un cube ?','6',['4','8','12'],'Un cube a 6 faces carrées.',5),
       ('Une boîte de conserve a la forme…','d’un cylindre',['d’un cube','d’une pyramide'],'La boîte de conserve est un cylindre.',5),
       ('Un cornet de glace a la forme…','d’un cône',['d’un cube','d’une boule'],'Le cornet est un cône.',6),
       ('Quelle figure a 6 côtés ?','l’hexagone',['le pentagone','le carré'],'Hexa veut dire six.',7),
       ('Quelle figure a 5 côtés ?','le pentagone',['l’hexagone','le triangle'],'Penta veut dire cinq.',7),
       ('Une ligne qui ne tourne pas s’appelle…','une ligne droite',['une ligne courbe','une ligne brisée'],'Elle est droite.',2),
       ('Dans un miroir, un dessin symétrique est…','le même des deux côtés',['plus grand d’un côté','tout à l’envers'],'Une figure symétrique a deux moitiés pareilles.',6)]
for p, g, b, e, lv in GEO: add('maths','geometrie',lv,p,g,b,e)
# problèmes
for i in range(40):
    lv = 2 + i % 8; nom = R.choice(NOMS[:4] + NOMS[5:]); o = R.choice(OBJ)
    if i % 4 == 0:
        a, b = R.randint(3, 30 if lv < 6 else 60), R.randint(2, 20 if lv < 6 else 39)
        add('maths','problemes',lv,f'{nom} a {a} {o[0]}. On lui en donne {b}. Combien en a-t-il maintenant ?' if nom in ('Zakaria','Muezza','Papa','Noé') else f'{nom} a {a} {o[0]}. On lui en donne {b}. Combien en a-t-elle maintenant ?', a+b, [a+b+1, a-b if a > b else a+b+10, a+b-1], f'On ajoute : {a} + {b} = {a+b}.', 'On lui en donne : est-ce qu’il y en a plus ou moins ?')
    elif i % 4 == 1:
        a = R.randint(10, 40 if lv < 6 else 90); b = R.randint(2, a-1)
        pron = 'il' if nom in ('Zakaria','Muezza','Papa','Noé') else 'elle'
        add('maths','problemes',lv,f'{nom} a {a} {o[0]}. {pron.capitalize()} en perd {b}. Combien lui en reste-t-il ?', a-b, [a+b, a-b+1, a-b-1], f'On enlève : {a} − {b} = {a-b}.', 'Il en perd : il en reste moins.')
    elif i % 4 == 2:
        k = R.choice([2, 5, 10, 3, 4]); per = R.randint(2, 6)
        add('maths','problemes',lv+1,f'Il y a {k} boîtes de {per} {o[0]}. Combien de {o[0]} en tout ?', k*per, [k+per, k*per+per, k*per-1], f'{k} fois {per} : {k} × {per} = {k*per}.')
    else:
        a, b = R.randint(5, 20), R.randint(5, 20)
        add('maths','problemes',lv,f'Hajar a {a} {o[0]} et Soumaya en a {b}. Combien en ont-elles ensemble ?', a+b, [abs(a-b), a+b+1, a+b-1], f'Ensemble : {a} + {b} = {a+b}.')
# statistique simple
for i in range(10):
    vals = {f: R.randint(1, 9) for f in R.sample(['🍎 pommes', '🍌 bananes', '🍓 fraises', '🍐 poires'], 3)}
    txt = ', '.join(f'{k} : {v}' for k, v in vals.items())
    best = max(vals, key=vals.get)
    if list(vals.values()).count(vals[best]) == 1:
        add('maths','statistique',3 + i % 5,f'Dans le panier : {txt}. Quel fruit y a-t-il le plus ?', best, [k for k in vals if k != best], f'C’est {best} : il y en a {vals[best]}.')
        add('maths','statistique',4 + i % 5,f'Dans le panier : {txt}. Combien de fruits en tout ?', sum(vals.values()), [sum(vals.values())+1, sum(vals.values())-1, sum(vals.values())+2], f'On additionne : {" + ".join(map(str, vals.values()))} = {sum(vals.values())}.')

# ---------------- FRANÇAIS ----------------
PLU = [('un chat','des chats'),('une fleur','des fleurs'),('un ami','des amis'),('une princesse','des princesses'),('un doudou','des doudous'),('une licorne','des licornes'),('un papillon','des papillons'),('une étoile','des étoiles'),('un livre','des livres'),('une pomme','des pommes'),('un château','des châteaux'),('un gâteau','des gâteaux'),('un bateau','des bateaux'),('un oiseau','des oiseaux'),('un cadeau','des cadeaux'),('un chapeau','des chapeaux'),('un cheval','des chevaux'),('un journal','des journaux'),('un jeu','des jeux'),('un cheveu','des cheveux'),('une souris','des souris'),('un nez','des nez'),('un bijou','des bijoux'),('un hibou','des hiboux'),('un genou','des genoux')]
for i, (s, p) in enumerate(PLU):
    base = p.split()[1]
    wrong = [ 'des ' + s.split()[1], 'des ' + s.split()[1] + ('s' if not base.endswith('s') else 'x') ]
    lv = 1 if p.endswith('s') and p.split()[1][:-1] == s.split()[1] else 4 if 'eau' in s else 6
    add('francais','orthographe',lv,f'Mets au pluriel : « {s} »', p, wrong + ['des ' + s.split()[1] + 'e'], f'Au pluriel, on écrit « {p} ».', 'Au pluriel, beaucoup de mots prennent un s.')
FEM = [('un ami','une amie'),('un voisin','une voisine'),('un lion','une lionne'),('un chat','une chatte'),('un prince','une princesse'),('un roi','une reine'),('un boulanger','une boulangère'),('un chanteur','une chanteuse'),('petit','petite'),('grand','grande'),('joli','jolie'),('gentil','gentille'),('beau','belle'),('blanc','blanche')]
for i, (m, f) in enumerate(FEM):
    add('francais','orthographe',2 + i % 5,f'Quel est le féminin de « {m} » ?', f, [m + 'e' if not (m + 'e') == f else m + 'ne', m, f + 's'], f'Le féminin de « {m} » est « {f} ».')
HOMO = [('Hajar … une jolie robe.','a','à','On peut dire « avait » : on écrit a (verbe avoir).'),('Muezza va … la plage.','à','a','On ne peut pas dire « avait » : on écrit à.'),('Le ciel … bleu.','est','et','On peut dire « était » : on écrit est.'),('J’ai un chat … un lapin.','et','est','On peut dire « et puis » : on écrit et.'),('Ils … contents.','sont','son','On peut dire « étaient » : on écrit sont.'),('Zakaria joue avec … ballon.','son','sont','On peut dire « mon ballon » : on écrit son.'),('Papa … au travail.','est','et','On peut dire « était ».'),('Elle pense … sa sœur.','à','a','On ne peut pas dire « avait ».')]
for i, (p, g, b, e) in enumerate(HOMO): add('francais','orthographe',4 + i % 4,f'Complète : « {p} »', g, [b], e, 'Remplace par « avait », « était » ou « étaient » pour vérifier.')
SYL = [('chat',1),('lapin',2),('tomate',3),('papillon',3),('ballon',2),('pomme',1),('chocolat',3),('éléphant',3),('licorne',3),('crocodile',4),('maman',2),('vélo',2),('confiture',4),('soleil',2)]
for w, n in SYL: add('francais','orthographe',1 + (n > 2) + (n > 3),f'Combien de syllabes entends-tu dans « {w} » ?', n, [n+1, n-1 if n > 1 else n+2, n+2], f'« {w} » : {n} syllabe{"s" if n > 1 else ""}.', 'Tape dans tes mains à chaque syllabe.')
SON = [('Quel mot contient le son [ou] ?','loup',['lune','lapin'],1),('Quel mot contient le son [on] ?','ballon',['banane','bébé'],1),('Quel mot contient le son [an] ?','maman',['moto','mouton'],1),('Quel mot contient le son [ch] ?','chat',['sac','gâteau'],1),('Quel mot contient le son [in] ?','lapin',['lune','lait'],2),('Quel mot contient le son [oi] ?','roi',['rat','riz'],2),('Quel mot contient le son [gn] ?','montagne',['magie','girafe'],3),('Quel mot contient le son [é] ?','vélo',['vache','vol'],1),('Quel mot contient le son [eu] ?','feu',['four','fa'],3),('Quel mot contient le son [ill] ?','fille',['fil','film'],4)]
for p, g, b, lv in SON: add('francais','orthographe',lv,p,g,b,f'On entend le bon son dans « {g} ».')
PRON = ['je','tu','il','elle','nous','vous','ils','elles']
ETRE = ['suis','es','est','est','sommes','êtes','sont','sont']; AVOIR = ['ai','as','a','a','avons','avez','ont','ont']; ALLER = ['vais','vas','va','va','allons','allez','vont','vont']
ER = ['chanter','danser','jouer','manger','regarder','dessiner','parler','aimer','marcher','sauter','nager','écouter']
def er(v, i): r = v[:-2]; return [r+'e', r+'es', r+'e', r+'e', r+('eons' if r.endswith('g') else 'ons'), r+'ez', r+'ent', r+'ent'][i]
for verb, forms, lv in [('être', ETRE, 2), ('avoir', AVOIR, 2), ('aller', ALLER, 4)]:
    for i in range(8):
        p = PRON[i]; good = forms[i]
        disp = ("j’" if p == 'je' and good[0] in 'aeiou' else p + ' ')
        add('francais','conjugaison',lv + (i >= 4),f'Conjugue « {verb} » au présent : {disp}…', good, [f for f in forms if f != good][:3], f'Au présent : {disp}{good}.')
for k, v in enumerate(ER):
    for i in R.sample(range(8), 3):
        p = PRON[i]; good = er(v, i)
        disp = ("j’" if p == 'je' and good[0] in 'aeiouéè' else p + ' ')
        add('francais','conjugaison',3 + (i in (4, 5)) * 2 + k % 3,f'Conjugue « {v} » au présent : {disp}…', good, list({er(v, j) for j in range(8)} - {good})[:3], f'Au présent : {disp}{good}.', 'Les verbes en -er : e, es, e, ons, ez, ent.')
for i, v in enumerate(ER[:8]):
    p = R.choice(['je', 'nous', 'ils', 'tu'])
    al = dict(zip(PRON, ALLER))[p]
    add('francais','conjugaison',6 + i % 3,f'Futur proche : « {p} (aller) {v} demain. »', f'{"je" if p=="je" else p} {al} {v}', [f'{p} {er(v, PRON.index(p))}', f'{p} {al} {er(v, PRON.index(p))}'], f'Futur proche : verbe aller + infinitif : {p} {al} {v}.')
TPS = [('Hier, Hajar a dansé.','passé',['présent','futur']),('Aujourd’hui, Hajar danse.','présent',['passé','futur']),('Demain, Hajar va danser.','futur',['passé','présent']),('L’an dernier, nous avons visité Paris.','passé',['futur','présent']),('Maintenant, Muezza dort.','présent',['passé','futur']),('Bientôt, nous irons à la mer.','futur',['présent','passé'])]
for i, (p, g, b) in enumerate(TPS): add('francais','conjugaison',4 + i % 4,f'« {p} » : cette phrase parle du…', g, b, f'Les mots du temps (hier, aujourd’hui, demain…) nous aident : c’est le {g}.')
SENT = [('Hajar mange une pomme.','mange','Hajar'),('Le chat dort sur le lit.','dort','Le chat'),('Zakaria joue au ballon.','joue','Zakaria'),('Les oiseaux chantent.','chantent','Les oiseaux'),('Soumaya lit un livre.','lit','Soumaya'),('Muezza saute très haut.','saute','Muezza'),('Papa prépare le repas.','prépare','Papa'),('Les enfants dessinent.','dessinent','Les enfants')]
for i, (s, v, suj) in enumerate(SENT):
    mots = [m.strip('.') for m in s.split()]
    add('francais','grammaire',2 + i % 4,f'Dans « {s} », quel mot est le verbe ?', v, [m for m in mots if m != v and m not in ('Le', 'Les', 'le', 'la', 'un', 'une', 'au', 'sur', 'très')][:3] or ['le'], f'Le verbe dit ce que l’on fait : « {v} ».', 'Le verbe change quand on dit hier ou demain.')
    add('francais','grammaire',4 + i % 4,f'Dans « {s} », qui fait l’action (le sujet) ?', suj, ([m for m in mots if m not in suj.split() and m != v] + [v, suj.split()[-1].capitalize() + ' et ' + v])[:3], f'C’est {suj} qui fait l’action : c’est le sujet.', 'Pose la question : qui est-ce qui… ?')
NOMSC = [('Quel mot est un nom ?','table',['manger','joli','vite']),('Quel mot est un nom ?','chien',['courir','grand','avec']),('Quel mot est un verbe ?','courir',['maison','rouge','sous']),('Quel mot est un verbe ?','chanter',['chanson','belle','très']),('Quel mot est un adjectif ?','rouge',['robe','danser','dans']),('Quel mot est un adjectif ?','petit',['petitesse','jouer','avec'])]
for i, (p, g, b) in enumerate(NOMSC): add('francais','grammaire',3 + i % 4,p,g,b,f'« {g} » est la bonne réponse.')
PH = [('Où est Muezza','?'),('Quelle belle journée','!'),('Hajar va à l’école','.'),('Comment t’appelles-tu','?'),('Attention au chien','!'),('Le chat dort','.')]
for i, (p, g) in enumerate(PH): add('francais','grammaire',1 + i % 4,f'Quel signe mettre à la fin : « {p} … » ?', g, [x for x in ['.', '?', '!'] if x != g], f'Il faut « {g} ».', '? pour une question, ! pour une émotion forte.')
NEG = [('Hajar aime les épinards.','Hajar n’aime pas les épinards.'),('Muezza dort.','Muezza ne dort pas.'),('Il pleut.','Il ne pleut pas.'),('Je suis fatiguée.','Je ne suis pas fatiguée.')]
for i, (a, n) in enumerate(NEG): add('francais','grammaire',5 + i,f'Quelle est la phrase négative de « {a} » ?', n, [a, n.replace('ne ', '').replace('n’', ''), a.replace('.', ' pas.')], f'Pour dire non, on encadre le verbe avec ne … pas : {n}', 'Ne … pas encadre le verbe.')
ALPHA = [['banane','abricot','cerise'],['lion','chat','zèbre'],['moto','avion','vélo'],['rose','tulipe','iris'],['fraise','figue','pêche']]
for i, w in enumerate(ALPHA):
    first = sorted(w, key=lambda x: x.replace('è', 'e').replace('ê', 'e'))[0]
    add('francais','vocabulaire',2 + i,f'Quel mot vient en premier dans l’ordre alphabétique : {", ".join(w)} ?', first, [x for x in w if x != first], f'« {first} » commence par la lettre qui vient en premier dans l’alphabet.')
CONT = [('grand','petit'),('chaud','froid'),('jour','nuit'),('ouvrir','fermer'),('rapide','lent'),('content','triste'),('monter','descendre'),('plein','vide'),('lourd','léger'),('propre','sale')]
for i, (a, b) in enumerate(CONT):
    others = [y for x, y in CONT if y != b]
    add('francais','vocabulaire',1 + i % 5,f'Quel est le contraire de « {a} » ?', b, R.sample(others, 3), f'Le contraire de « {a} » est « {b} ».')
SYN = [('content','joyeux'),('maison','habitation'),('beau','joli'),('vite','rapidement'),('crier','hurler'),('petit','minuscule'),('commencer','débuter'),('regarder','observer')]
for i, (a, b) in enumerate(SYN):
    others = [y for x, y in SYN if y != b]
    add('francais','vocabulaire',4 + i % 5,f'Quel mot veut dire presque la même chose que « {a} » ?', b, R.sample(others, 3), f'« {a} » et « {b} » ont presque le même sens.')
CAT = [('Quel mot n’est pas un fruit ?','carotte',['pomme','poire','banane']),('Quel mot n’est pas un animal ?','table',['chat','lion','poule']),('Quel mot n’est pas une couleur ?','chaise',['rouge','bleu','vert']),('Quel mot n’est pas un vêtement ?','cuillère',['pull','robe','chaussette']),('Quel mot n’est pas un moyen de transport ?','arbre',['vélo','train','bus'])]
for i, (p, g, b) in enumerate(CAT): add('francais','vocabulaire',1 + i,p,g,b,f'« {g} » n’appartient pas à la même famille que les autres.')
FAM = [('Quel mot est de la même famille que « jardin » ?','jardinier',['jaune','jupe']),('Quel mot est de la même famille que « dent » ?','dentiste',['danse','dinde']),('Quel mot est de la même famille que « pain » ?','boulangerie',['paille','pin']),('Quel mot est de la même famille que « lait » ?','laitier',['laid','laine'])]
FAM[2] = ('Quel mot est de la même famille que « fleur » ?','fleuriste',['flèche','flou'])
for i, (p, g, b) in enumerate(FAM): add('francais','vocabulaire',4 + i,p,g,b,f'« {g} » contient le même mot de base.')
BEBE = [('chat','chaton'),('chien','chiot'),('vache','veau'),('poule','poussin'),('mouton','agneau'),('cheval','poulain'),('lapin','lapereau'),('canard','caneton')]
for i, (a, b) in enumerate(BEBE):
    others = [y for x, y in BEBE if y != b]
    add('eveil','sciences',1 + i % 4,f'Comment s’appelle le petit du {a} ?' if a not in ('vache', 'poule') else f'Comment s’appelle le petit de la {a} ?', b, R.sample(others, 3), f'Le petit {"de la" if a in ("vache","poule") else "du"} {a} s’appelle le {b}.')
# lecture : textes courts
TEXTES = [
 ('Le chat de Hajar', 'Hajar a un petit chat. Il s’appelle Muezza. Muezza a des taches brunes comme un léopard. Le matin, il boit du lait dans un bol rose. Ensuite, il joue avec une balle rouge. Le soir, il dort sur le lit de Hajar.',
  [('Comment s’appelle le chat ?','Muezza',['Soumaya','Zakaria']),('Que boit Muezza le matin ?','du lait',['de l’eau','du jus']),('Avec quoi joue-t-il ?','une balle rouge',['un ballon bleu','une souris']),('Où dort-il le soir ?','sur le lit de Hajar',['dans le jardin','sous la table'])]),
 ('La fête de Zakaria', 'Aujourd’hui, c’est l’anniversaire de Zakaria. Il a quatre ans. Papa a préparé un gâteau au chocolat. Soumaya a accroché des ballons bleus. Hajar offre à son frère un petit camion. Zakaria souffle les bougies et tout le monde chante.',
  [('Quel âge a Zakaria ?','quatre ans',['sept ans','neuf ans']),('Qui a préparé le gâteau ?','Papa',['Hajar','Soumaya']),('De quelle couleur sont les ballons ?','bleus',['rouges','verts']),('Quel cadeau offre Hajar ?','un petit camion',['une poupée','un livre'])]),
 ('À la plage', 'Il fait chaud. Hajar et Soumaya vont à la plage avec Papa. Hajar construit un château de sable avec quatre tours. Soumaya cherche des coquillages. Un petit crabe passe près du château. Hajar rit : le crabe veut habiter dans sa tour !',
  [('Quel temps fait-il ?','Il fait chaud.',['Il neige.','Il pleut.']),('Que construit Hajar ?','un château de sable',['une cabane','un bateau']),('Combien de tours a le château ?','quatre',['deux','dix']),('Quel animal passe près du château ?','un crabe',['un chien','une mouette'])]),
 ('Le potager', 'Au printemps, Papa et Hajar plantent des graines dans le potager. Ils arrosent la terre tous les jours. Après quelques semaines, de petites feuilles vertes sortent. En été, ils récoltent des tomates rouges et des fraises. Muezza, lui, préfère dormir au soleil.',
  [('En quelle saison plantent-ils les graines ?','au printemps',['en hiver','en automne']),('Que font-ils tous les jours ?','ils arrosent la terre',['ils coupent les fleurs','ils vont à la mer']),('Que récoltent-ils en été ?','des tomates et des fraises',['des pommes et des poires','des carottes']),('Que préfère faire Muezza ?','dormir au soleil',['arroser','manger des fraises'])]),
 ('La neige', 'Ce matin, tout est blanc dehors. Il a neigé pendant la nuit. Hajar met son bonnet, ses gants et ses bottes. Avec Zakaria, elle fait un bonhomme de neige. Il a une carotte pour le nez et deux cailloux pour les yeux. Muezza touche la neige et retire vite sa patte : c’est froid !',
  [('Pourquoi tout est blanc ?','Il a neigé.',['Il y a du brouillard.','Il a plu.']),('Que met Hajar pour sortir ?','un bonnet, des gants et des bottes',['un maillot','des sandales']),('Qu’est-ce qui fait le nez du bonhomme ?','une carotte',['un caillou','une pomme']),('Pourquoi Muezza retire-t-il sa patte ?','C’est froid.',['C’est chaud.','Il a peur du bonhomme.'])]),
 ('La bibliothèque', 'Le mercredi, Hajar va à la bibliothèque avec Soumaya. Elle choisit un livre sur les licornes. Soumaya préfère un livre sur l’espace. La dame de la bibliothèque leur dit de parler doucement. Elles rendront les livres dans deux semaines.',
  [('Quel jour vont-elles à la bibliothèque ?','le mercredi',['le lundi','le dimanche']),('Quel livre choisit Hajar ?','un livre sur les licornes',['un livre sur l’espace','un livre de cuisine']),('Que demande la dame ?','de parler doucement',['de courir','de chanter']),('Quand rendront-elles les livres ?','dans deux semaines',['demain','dans un an'])]),
]
for k, (titre, texte, qs) in enumerate(TEXTES):
    pid = f'p2-texte-{k+1}'
    PAS.append({'id': pid, 'title': titre, 'text': texte, 'subject': 'francais', 'domain': 'lecture', 'level': 1 + k, 'source': 'p2'})
    for j, (p, g, b) in enumerate(qs):
        before = len(Q)
        add('francais','lecture',1 + k + (j > 1),p,g,b,f'Relis le texte « {titre} » : la réponse est « {g} ».')
        Q[before]['passage'] = pid

# ---------------- ÉVEIL ----------------
EV = [
 ('sciences',1,'Avec quoi sent-on les odeurs ?','le nez',['les oreilles','les yeux'],'On sent les odeurs avec le nez.'),
 ('sciences',1,'Avec quoi entend-on ?','les oreilles',['le nez','la langue'],'On entend avec les oreilles.'),
 ('sciences',1,'Avec quoi voit-on ?','les yeux',['les mains','les pieds'],'On voit avec les yeux.'),
 ('sciences',2,'Avec quoi goûte-t-on ?','la langue',['les yeux','les cheveux'],'On goûte avec la langue.'),
 ('sciences',2,'Combien avons-nous de sens ?','5',['3','7','10'],'Vue, ouïe, odorat, goût et toucher : 5 sens.'),
 ('sciences',2,'Combien de doigts as-tu à une main ?','5',['4','6','10'],'Une main a 5 doigts.'),
 ('sciences',3,'Que faut-il faire après être allé aux toilettes ?','se laver les mains',['manger','courir'],'On se lave les mains pour enlever les microbes.'),
 ('sciences',3,'Combien de fois par jour faut-il se brosser les dents ?','au moins 2 fois',['jamais','une fois par semaine'],'Matin et soir au moins.'),
 ('sciences',3,'De quoi une plante a-t-elle besoin pour pousser ?','d’eau et de lumière',['de sucre','de chocolat'],'Une plante a besoin d’eau, de lumière et de terre.'),
 ('sciences',2,'Quelle partie de la plante est sous la terre ?','les racines',['les fleurs','les feuilles'],'Les racines sont dans le sol.'),
 ('sciences',4,'Que donne une fleur de pommier plus tard ?','une pomme',['une carotte','une noix de coco'],'La fleur devient un fruit : la pomme.'),
 ('sciences',3,'En quelle saison les feuilles des arbres tombent-elles ?','en automne',['au printemps','en été'],'En automne, les feuilles jaunissent et tombent.'),
 ('sciences',2,'En quelle saison fait-il le plus froid ?','en hiver',['en été','au printemps'],'L’hiver est la saison la plus froide.'),
 ('sciences',2,'Quelle saison vient après l’hiver ?','le printemps',['l’automne','l’été'],'Hiver, puis printemps.'),
 ('sciences',3,'Combien y a-t-il de saisons ?','4',['2','3','12'],'Printemps, été, automne, hiver.'),
 ('sciences',3,'Que devient l’eau quand il fait très froid ?','de la glace',['du sable','de la fumée'],'L’eau gèle et devient de la glace.'),
 ('sciences',4,'Que devient un glaçon au soleil ?','de l’eau',['de la neige','du bois'],'La glace fond et redevient de l’eau.'),
 ('sciences',3,'Quel animal pond des œufs ?','la poule',['la vache','le chien'],'La poule pond des œufs.'),
 ('sciences',3,'Quel animal vit dans l’eau ?','le poisson',['le lapin','le cheval'],'Le poisson vit dans l’eau.'),
 ('sciences',3,'Combien de pattes a une araignée ?','8',['6','4','10'],'Une araignée a 8 pattes.'),
 ('sciences',4,'Combien de pattes a un insecte ?','6',['8','4','2'],'Les insectes ont 6 pattes.'),
 ('sciences',4,'Que fabrique l’abeille ?','du miel',['du lait','du pain'],'L’abeille fabrique du miel.'),
 ('sciences',4,'La chenille devient…','un papillon',['une abeille','une araignée'],'La chenille se transforme en papillon.'),
 ('sciences',4,'Le têtard devient…','une grenouille',['un poisson','un serpent'],'Le têtard se transforme en grenouille.'),
 ('sciences',3,'Que mange la vache ?','de l’herbe',['de la viande','des poissons'],'La vache mange de l’herbe.'),
 ('sciences',4,'Quel animal dort tout l’hiver ?','la marmotte',['la poule','le chat'],'La marmotte hiberne en hiver.'),
 ('sciences',2,'Quand voit-on la Lune et les étoiles ?','la nuit',['le matin','à midi'],'On les voit la nuit.'),
 ('sciences',3,'Qui nous éclaire le jour ?','le Soleil',['la Lune','les étoiles'],'Le Soleil nous éclaire le jour.'),
 ('sciences',5,'Pour être en bonne santé, il faut…','bien dormir et bouger',['manger seulement des bonbons','ne jamais boire d’eau'],'Dormir, bouger, manger varié et boire de l’eau.'),
 ('sciences',5,'Quel aliment est un légume ?','la carotte',['la fraise','le fromage'],'La carotte est un légume.'),
 ('sciences',5,'Quel aliment est un fruit ?','la cerise',['le poireau','le pain'],'La cerise est un fruit.'),
 ('geographie',1,'Quelle est la capitale de la Belgique ?','Bruxelles',['Paris','Rabat'],'La capitale de la Belgique est Bruxelles.'),
 ('geographie',2,'Dans quel pays habite Hajar ?','la Belgique',['la France','le Japon'],'Hajar habite en Belgique.'),
 ('geographie',3,'Quelles sont les couleurs du drapeau belge ?','noir, jaune, rouge',['bleu, blanc, rouge','vert, blanc, rouge'],'Le drapeau belge est noir, jaune et rouge.'),
 ('geographie',4,'Quelle est la couleur du drapeau marocain ?','rouge avec une étoile verte',['bleu avec des étoiles','noir, jaune, rouge'],'Le drapeau du Maroc est rouge avec une étoile verte.'),
 ('geographie',3,'Sur quel continent se trouve la Belgique ?','l’Europe',['l’Afrique','l’Asie'],'La Belgique est en Europe.'),
 ('geographie',3,'Sur quel continent se trouve le Maroc ?','l’Afrique',['l’Europe','l’Amérique'],'Le Maroc est en Afrique.'),
 ('geographie',4,'Quel pays est voisin de la Belgique ?','la France',['l’Espagne','l’Italie'],'La France est une voisine de la Belgique.'),
 ('geographie',4,'Quelle mer borde la Belgique ?','la mer du Nord',['la mer Rouge','la mer Noire'],'La côte belge est sur la mer du Nord.'),
 ('geographie',2,'Où trouve-t-on beaucoup de sable et des vagues ?','à la mer',['à la montagne','en ville'],'À la plage, au bord de la mer.'),
 ('geographie',2,'Où trouve-t-on beaucoup d’immeubles et de magasins ?','en ville',['à la campagne','à la montagne'],'La ville a beaucoup de bâtiments.'),
 ('geographie',2,'Où trouve-t-on des champs et des fermes ?','à la campagne',['en ville','à la mer'],'Les champs et les fermes sont à la campagne.'),
 ('geographie',3,'Où trouve-t-on de hauts sommets et de la neige ?','à la montagne',['à la mer','en ville'],'Les montagnes sont hautes.'),
 ('geographie',3,'Un plan de la classe montre la classe…','vue d’en haut',['vue de côté','en couleur seulement'],'Un plan montre un lieu vu d’en haut.'),
 ('geographie',4,'Le Soleil se lève…','à l’est',['à l’ouest','au nord'],'Le Soleil se lève à l’est.'),
 ('geographie',5,'Quel symbole est le monument de Waterloo ?','le Lion',['la tour Eiffel','l’Atomium'],'À Waterloo, il y a la butte du Lion.'),
 ('geographie',5,'Quel monument se trouve à Bruxelles ?','l’Atomium',['la tour Eiffel','le Colisée'],'L’Atomium est à Bruxelles.'),
 ('histoire',1,'Quel jour vient juste après aujourd’hui ?','demain',['hier','avant-hier'],'Après aujourd’hui, c’est demain.'),
 ('histoire',1,'Quel jour était juste avant aujourd’hui ?','hier',['demain','après-demain'],'Avant aujourd’hui, c’était hier.'),
 ('histoire',2,'Quel est le premier jour de la semaine (à l’école) ?','lundi',['dimanche','jeudi'],'La semaine d’école commence le lundi.'),
 ('histoire',2,'Quel mois commence l’année ?','janvier',['décembre','septembre'],'L’année commence en janvier.'),
 ('histoire',3,'En quel mois fête-t-on Noël ?','décembre',['juillet','mars'],'Noël est le 25 décembre.'),
 ('histoire',3,'Autrefois, pour s’éclairer, on utilisait…','des bougies',['des lampes LED','des téléphones'],'Avant l’électricité, on s’éclairait avec des bougies.'),
 ('histoire',3,'Autrefois, pour voyager, on utilisait souvent…','le cheval',['l’avion','la trottinette électrique'],'Avant les voitures, on voyageait à cheval.'),
 ('histoire',4,'Range dans l’ordre : bébé, enfant, adulte. Qui vient en premier ?','le bébé',['l’adulte','l’enfant'],'On est d’abord bébé, puis enfant, puis adulte.'),
 ('histoire',4,'Qui est le plus âgé ?','le grand-père',['le bébé','l’enfant'],'Le grand-père est le plus âgé.'),
 ('histoire',4,'Les parents de Papa sont…','les grands-parents de Hajar',['les cousins de Hajar','les frères de Hajar'],'Les parents de Papa sont les grands-parents de Hajar.'),
 ('histoire',5,'Une photo de Papa quand il était petit, c’est un souvenir…','d’autrefois',['de demain','d’aujourd’hui'],'Elle montre le passé : autrefois.'),
 ('citoyennete',1,'Au feu rouge, le piéton doit…','s’arrêter',['traverser en courant','danser'],'Au rouge, on s’arrête.'),
 ('citoyennete',1,'Pour traverser la rue, on utilise…','le passage pour piétons',['le milieu de la route','le trottoir d’en face sans regarder'],'On traverse sur le passage pour piétons en regardant.'),
 ('citoyennete',2,'En classe, pour parler, on…','lève la main',['crie très fort','se lève sur la table'],'On lève la main et on attend son tour.'),
 ('citoyennete',2,'Où jette-t-on une bouteille en plastique ?','dans la poubelle des plastiques',['par terre','dans la rivière'],'On trie : les bouteilles vont avec les plastiques.'),
 ('citoyennete',3,'Si un ami tombe, que fais-tu ?','je l’aide et je préviens un adulte',['je me moque','je pars'],'On aide et on prévient un adulte.'),
 ('citoyennete',3,'Ton mot de passe, tu peux le dire…','à Papa seulement',['à tout le monde','à un inconnu'],'Un mot de passe est secret : seulement à tes parents.'),
 ('numerique',2,'Avec quoi écrit-on des lettres sur un ordinateur ?','le clavier',['la souris','l’écran'],'On tape les lettres sur le clavier.'),
 ('numerique',2,'Où voit-on les images d’un ordinateur ?','sur l’écran',['sur le clavier','dans la souris'],'Les images s’affichent sur l’écran.'),
 ('numerique',3,'Un inconnu te demande ton adresse sur Internet. Que fais-tu ?','je ne réponds pas et j’en parle à Papa',['je donne mon adresse','je donne mon école'],'On ne donne jamais ses informations : on en parle à un adulte.'),
 ('artistique',1,'Rouge + jaune donne…','orange',['vert','violet'],'Le rouge et le jaune mélangés donnent de l’orange.'),
 ('artistique',2,'Bleu + jaune donne…','vert',['orange','rose'],'Le bleu et le jaune mélangés donnent du vert.'),
 ('artistique',2,'Rouge + bleu donne…','violet',['vert','orange'],'Le rouge et le bleu mélangés donnent du violet.'),
 ('artistique',3,'Quel instrument a des touches noires et blanches ?','le piano',['la flûte','le tambour'],'Le piano a des touches noires et blanches.'),
 ('artistique',3,'Sur quel instrument tape-t-on avec des baguettes ?','le tambour',['le violon','la flûte'],'On tape le tambour avec des baguettes.'),
 ('artistique',4,'Dans quel instrument souffle-t-on ?','la flûte',['le piano','la harpe'],'On souffle dans la flûte.'),
 ('artistique',4,'Quel instrument a des cordes que l’on pince ?','la harpe',['la trompette','le tambour'],'On pince les cordes de la harpe.'),
]
for d, lv, p, g, b, e in EV: add('eveil', d, lv, p, g, b, e)

os.makedirs('content-src/p2', exist_ok=True)
json.dump({'questions': Q, 'passages': PAS}, open('content-src/p2/p2-bank.json', 'w'), ensure_ascii=False, indent=0)
import collections
print(len(Q), 'questions', len(PAS), 'textes')
print(collections.Counter((q['subject'], q['domain']) for q in Q))

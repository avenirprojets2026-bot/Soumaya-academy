import json,re,collections,os
d=json.load(open('raw_s.json'))
CT=json.load(open('/home/claude/work/soumaya-academy/content/content.json')); bank=CT['questions']
MAT={'F':'Français','M':'Maths','E':'Éveil','NL':'Néerlandais','EN':'Anglais','AR':'Arabe et Maroc','C':'Citoyenneté et numérique','A':'Arts et création','X':'Évaluations','V':'Vie quotidienne et jeux','R':'Récompenses'}
WD={'miroirs':'F','etats':'E','gare':'E','neerlandais':'NL','anglais':'EN','philo':'C','bouclier':'C','papeterie':'M','rabat':'AR','poemes':'F','ocean':'E','biblio':'F','foret':'F','atelier':'M','nombres':'M','archives':'E','observatoire':'E','theatre':'A','tour':'C','vivant':'E','donnees':'M','corps':'E','vallee':'E','village':'C','hall':'R','galerie':'R','examens':'X'}
# escales : clé lieu-onglet -> (matière, description)
ES={
'papeterie-rentree':('M','Une liste de rentrée et 75 € : choisir, additionner, rendre la monnaie.'),
'papeterie-comparer':('M','Comparer les prix de 3 papeteries et trouver la moins chère.'),
'papeterie-crayons':('M','Mesurer et ranger les crayons (mm, cm).'),
'papeterie-agenda':('M','Organiser son agenda : jours, heures, durées.'),
'papeterie-boite':('M','Le matériel de géométrie : équerre, compas, figures.'),
'papeterie-nl':('NL','Commander ses fournitures en néerlandais.'),
'papeterie-pub':('F','Écrire une publicité pour un autocollant.'),
'papeterie-magie':('V','Les fournitures japonaises à collectionner.'),
'avenue-lab':('A','Dessiner et colorier sa propre basket.'),
'avenue-revient':('M','Calculer un prix de revient et un bénéfice.'),
'avenue-promo':('M','Les promotions : −10 %, −25 %, moitié prix.'),
'avenue-budget':('M','Une tenue de sport sans dépasser le budget.'),
'avenue-sym':('M','Compléter des accessoires par symétrie.'),
'avenue-desc':('F','Décrire sa création avec les bons adjectifs.'),
'avenue-nl':('NL','Présenter sa collection en néerlandais.'),
'alpes-cabine':('M','Horaires et durées des télécabines.'),
'alpes-thermo':('E','Lire les températures, au-dessus et en dessous de zéro.'),
'alpes-plan':('M','Se repérer sur le plan des pistes, distances.'),
'alpes-forfait':('M','Choisir le forfait le plus avantageux pour la famille.'),
'alpes-eau':('E','Les états de l’eau : glace, eau, vapeur.'),
'alpes-resto':('M','Commander pour la famille et payer l’addition.'),
'alpes-glace':('V','La piste secrète du Palais de Glace.'),
'gym-angles':('M','Reconnaître les angles droits, aigus et obtus sur la poutre.'),
'gym-rot':('M','Les rotations : quart de tour, demi-tour.'),
'gym-sym':('M','Les figures symétriques du praticable.'),
'gym-scores':('M','Additionner les notes des juges (nombres décimaux).'),
'gym-class':('M','Établir le classement et lire un tableau.'),
'gym-corps':('E','Les muscles et les os qui travaillent pendant le saut.'),
'gym-choree':('A','Composer son enchaînement dans l’ordre.'),
'aeroport-voyage':('E','12 destinations en 6 étapes : météo, valise, billet, durée du vol, budget, découverte, puis un tampon dans le passeport.'),
'aeroport-passeport':('E','Le passeport et ses tampons de voyage.'),
'ile-glacier':('M','Composer et payer des glaces et des crêpes.'),
'ile-aqua':('M','Files d’attente, tailles et durées au parc aquatique.'),
'ile-souv':('M','Acheter des souvenirs avec un budget.'),
'ile-hotel':('NL','Soumaya directrice d’hôtel : accueillir les clients en néerlandais.'),
'ile-coucher':('V','Un moment calme au coucher du soleil.'),
'chalet-fiches':('V','Mes fiches de révision et les fournitures gagnées.'),
'chalet-dressing':('V','Préparer les tenues de la semaine selon la météo.'),
'chalet-jacuzzi':('V','La terrasse : pause détente.'),
'chalet-mur':('V','Le mur des souvenirs et des tampons gagnés.'),
'boutique':('M','Soumaya tient sa boutique : fixer les prix, servir les clients (Hajar en premier), rendre la monnaie.'),
'ecole-prof':('F','Soumaya institutrice : corriger les réponses des élèves par matière.'),
'ecole-tableau':('M','Le tableau magique : partager un gâteau en fractions.'),
'ecole-erreurs':('M','Trouver et réparer les erreurs, les lampes du labo s’allument.'),
'urgences-badge':('C','Recevoir son badge et découvrir les métiers de l’hôpital.'),
'urgences-echo':('E','L’échographie : reconnaître 5 organes.'),
'urgences-radio':('E','Les radiographies : les os, et même celle de Muezza.'),
'urgences-peluches':('E','Soigner les peluches et recevoir un diplôme.'),
'agence-carnet':('F','Enquête : 5 témoins, une chronologie, retrouver le carnet disparu.'),
'agence-manoir':('V','Le manoir aux 12 portes : une énigme par porte, la progression est gardée.'),
'souvenirs-livre':('F','Le livre de mes 9 ans, à imprimer.'),
'souvenirs-capsule':('F','La capsule temporelle : lettre, passions, rêves et photo, scellée pour 1 à 4 ans.'),
'chambre-journee':('M','Organiser sa journée : heures et durées.'),
'chambre-etoile':('E','La fenêtre de nuit : étoiles et vœux.'),
'chambre-cle':('V','Le coussin de Muezza cache une clé.'),
'studio-mag':('F','Écrire et composer son magazine.'),
}
OTH={'lecture':('F','Lecture'),'mimi':('R','Muezza'),'mandrin':('F','La complainte de Mandrin : exercices et film en 3D.'),'atlas':('E','L’atlas des voyages'),'stetho':('E','Écouter le cœur'),'actu-semaine':('C','L’actualité de la semaine'),'expose-fr':('F','Préparer un exposé oral'),'ia':('C','Comprendre l’intelligence artificielle'),'ciel-globe':('E','Le globe et le ciel'),'solaire':('E','Le système solaire'),'eau-riviere':('E','Le cycle de l’eau'),'escales-intro':('V','Le dimanche matin : l’histoire du carnet de voyage, avec Papa, Hajar, Zakaria et Muezza.')}
def mat(world,label,panel):
    s=(label+' '+(panel or '')).lower()
    if re.search(r'néerlandais|vlot|leesbos|omtrek|\bnl-',s): return 'NL'
    if re.search(r'\ben-',s) and world=='anglais': return 'EN'
    if re.search(r'chanson|danse|tambour',s): return 'A'
    if re.search(r'interdioc|évaluation|examen|contrôle',s): return 'X'
    return WD.get(world,'V')
DOM={'lecture':'Lecture','ecoute':'Écoute','vocabulaire':'Vocabulaire','orthographe':'Orthographe','grammaire':'Grammaire','conjugaison':'Conjugaison','expression':'Écriture','grandeurs':'Grandeurs et mesures','problemes':'Problèmes','geometrie':'Géométrie','operations':'Opérations','numeration':'Numération','fractions':'Fractions','logique':'Logique','histoire':'Histoire','geographie':'Géographie','sciences':'Sciences','creatif':'Création','statistique':'Tableaux et graphiques','artistique':'Éveil artistique','citoyennete':'Citoyenneté','numerique':'Numérique','religion':'Religion','economie':'Économie'}
cnt=collections.Counter(q['domain'] for q in bank); ex={}
for q in bank: ex.setdefault(q['domain'],q['prompt'])
parents=collections.defaultdict(list)
for k,s in d.items():
    for h in s['hs']:
        if h['type']=='go' and h['act'].get('scene'): parents[h['act']['scene']].append(s['title'])
def clean(t): return re.sub(r'\s+',' ',t or '').strip()
worlds={}
for k,s in d.items():
    if k in ('map','carnet2'): continue
    acts=[];secrets=[];goes=[]
    for h in s['hs']:
        a=h['act'] or {}; t=h['type']; p=a.get('panel') or ''
        if t in ('panel','open'):
            key=re.sub(r'^escales2?-','',p) if p.startswith('escales') else None
            if key and key in ES: m,dd=ES[key]; acts.append({'l':h['label'],'i':h.get('icon',''),'m':m,'d':dd,'new':1})
            elif p in OTH:
                m,dd=OTH[p]; it={'l':h['label'],'i':h.get('icon',''),'m':m}
                if k.startswith('es-') or k=='carnet' or p=='mandrin': it['new']=1
                if dd!=h['label'] and (p in ('mandrin','escales-intro')): it['d']=dd
                acts.append(it)
            else: acts.append({'l':h['label'],'i':h.get('icon',''),'m':mat(k,h['label'],p)})
        elif t=='mission':
            doms=[a['domain']] if a.get('domain') else a.get('domains',[])
            subj={'francais':'F','maths':'M','eveil':'E'}.get(a.get('subject'),'V')
            acts.append({'l':h['label'],'i':h.get('icon',''),'m':subj,'q':[DOM.get(x,x) for x in doms],'n':sum(cnt.get(x,0) for x in doms),'ex':ex.get(doms[0],'') if doms else ''})
        elif t=='action' and a.get('cine'):
            subs=[clean(x) for x in (h['subs'] or [])]
            secrets.append({'l':h['label'],'i':h.get('icon',''),'hid':h.get('cls')=='hs-secret','say':clean(a.get('say')),'after':clean(a.get('afterSay') or a.get('pauseSay')),'subs':subs})
        elif t=='go':
            goes.append(h['label'])
    if k=='examens':
        acts=[x for x in acts if 'tableau' not in x['l'].lower()]
        E=[('🧪','Évaluation : les contenances','8 questions · A / EA / NA','M'),('📏','Évaluation progressive : les longueurs','Mesurer, tracer, convertir','M'),('⚖️','Contrôle : les masses','Tonne, quintal, kg, g, mg','M'),('🔤','Contrôle : l’infinitif et les 3 groupes','Conjugaison','F'),('📊','Contrôle : les grands nombres','Placer, lire, décomposer','M'),('🌳','Leesbos : lecture en néerlandais','Compréhension de lecture','NL'),('📅','Interdiocésaines 2015, 2022 et 2024','Les épreuves officielles en version interactive, plus un entraînement « même type, nouveaux nombres » à chaque partie','X'),('📝','Examens blancs','Décimaux CM1 / CM2 · Mes réussites P1 → P4','X')]
        acts=[{'l':'Le tableau des évaluations : '+l,'i':i,'m':m,'d':dd} for i,l,dd,m in E]+[dict(x,m='X') for x in acts]
    worlds[k]={'t':s['title'],'acts':acts,'sec':secrets,'go':goes,'from':sorted(set(parents.get(k,[])))}
worlds['carnet']['t']='Le carnet de voyage'
worlds['defi']={'t':'Le Grand Défi P4 (interdiocésaines)','acts':[
 {'l':'Les Défis des Grands Explorateurs · juin 2026','i':'📘','m':'X','d':'Les 17 documents officiels des évaluations interdiocésaines P4 2026 (à ouvrir ou imprimer) et des exercices originaux sur les mêmes compétences.'},
 {'l':'Les Défis des Grands Explorateurs · juin 2025','i':'📘','m':'X','d':'Les 13 documents officiels des évaluations interdiocésaines P4 2025, à ouvrir ou imprimer.'}],'sec':[],'go':[],'from':['Carte des mondes']}
R=[('p1','Carnet · page 1','#ffd6a5',['carnet','es-chalet','es-papeterie','es-avenue','es-alpes','es-gym','es-campus','es-aeroport','es-ile']),
 ('p2','Carnet · page 2','#ffc2d9',['es-chambre','es-souvenirs','es-hopital','es-shopping','es-agence','es-studio','es-classe','es-futur']),
 ('lettres','Château · lettres et langues','#8fd36b',['foret','biblio','poemes','miroirs','neerlandais','anglais','rabat']),
 ('sciences','Château · sciences et monde','#9fd8ff',['observatoire','etats','corps','vivant','ocean','vallee','gare','archives']),
 ('nombres','Château · nombres et mesures','#ffd96a',['nombres','atelier','donnees','tour','papeterie']),
 ('cite','Château · arts et citoyenneté','#e0c3ff',['theatre','philo','bouclier','village','hall','galerie']),
 ('evals','Château · évaluations','#c9b8ff',['examens','defi'])]
regions=[{'id':a,'l':b,'c':c,'w':w} for a,b,c,w in R]
used={w for r in regions for w in r['w']}
print('missing',[k for k in worlds if k not in used], [w for w in used if w not in worlds])
reg_of={w:r for r in regions for w in r['w']}
def pins(scene,skip=()):
    out=[]
    for h in d[scene]['hs']:
        t=(h['act'] or {}).get('scene') or ({'exams':'defi','escales-intro':'carnet'}.get((h['act'] or {}).get('panel')))
        if t in worlds and t not in skip and h.get('x') is not None:
            out.append({'x':h['x'],'y':h['y'],'c':reg_of[t]['c'],'to':'w-'+t,'l':worlds[t]['t'],'i':h.get('icon','')})
    return out
maps=[{'img':'carnet1.webp','label':'Carnet · page 1','alt':'Page 1 du carnet des Escales de Soumaya','pins':pins('carnet',('hall',))},
      {'img':'carnet2.webp','label':'Carnet · page 2','alt':'Page 2 du carnet des Escales de Soumaya','pins':pins('carnet2',('carnet',))},
      {'img':'chateau.webp','label':'Les mondes du château','alt':'Carte des mondes du château','pins':pins('map')}]
for m in maps: print(m['label'],len(m['pins']))
bankstat=[{'s':{'francais':'F','maths':'M','eveil':'E'}.get(q,'V'),'d':DOM.get(dd,dd),'n':n,'ex':ex[dd]} for (q,dd),n in collections.Counter((x['subject'],x['domain']) for x in bank).most_common()]
out={'maps':maps,'mat':MAT,'regions':regions,'worlds':worlds,'bank':bankstat,'nq':len(bank),'np':len(CT['passages'])}
json.dump(out,open('s/guide.json','w'),ensure_ascii=False,separators=(',',':'))
print(os.path.getsize('s/guide.json'), sum(len(w['sec']) for w in worlds.values()), sum(len(w['acts']) for w in worlds.values()), len(worlds))

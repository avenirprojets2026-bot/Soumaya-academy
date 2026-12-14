import json,re,collections
B='/tmp/claude-0/-home-claude/53fcc39f-49fc-5303-baa9-92dfd9863ff3/scratchpad/ha/'
d=json.load(open('raw_h.json'))
CT=json.load(open('/home/claude/work/hajar-academy/content/content.json')); bank=CT['questions']
MAT={'F':'Français','M':'Maths','E':'Éveil','NL':'Néerlandais','EN':'Anglais','AR':'Arabe et Maroc','C':'Citoyenneté et numérique','A':'Arts et musique','V':'Jeux et vie quotidienne','R':'Récompenses'}
WD={'miroirs':'F','etats':'E','gare':'E','neerlandais':'NL','anglais':'EN','philo':'C','bouclier':'C','papeterie':'V','rabat':'AR','poemes':'F','ocean':'E','chambre':'V','studio':'A','plage':'V','foire':'V','tourarabe':'AR','nuages':'V','cabane':'F','palais':'E','fables':'F','cinema':'V','ski':'V','grandesalle':'R','jardinanimaux':'E','ecole':'F','placefete':'AR','biblio':'F','foret':'F','atelier':'M','nombres':'M','archives':'E','observatoire':'E','theatre':'A','tour':'C','vivant':'E','donnees':'M','corps':'E','vallee':'E','village':'C','hall':'R','galerie':'R','dressing':'V','chaussures':'M'}
def mat(world,label,panel):
    DR={'boutique':'M','paires':'M','couture':'M','motifs':'M','symetrie':'M','inventaire':'M','accords':'F','consignes':'F','etiquettes':'F','nl':'NL','meteo':'E','valise':'E','tenues':'R','album':'A','muezza':'R','collections':'V'}
    if panel and panel.startswith('dressing-'): return DR.get(panel[9:],'V')
    s=(label+' '+(panel or '')).lower()
    if re.search(r'néerlandais|vlot|leesbos|omtrek|\bnl-',s): return 'NL'
    if re.search(r'\ben-|hikma',s) and world=='anglais': return 'EN'
    if re.search(r'chanson|danse|tambour|scène de danse',s): return 'A'
    if world=='ecole':
        if 'maths' in s or 'nombre' in s: return 'M'
        if 'examen' in s: return 'F'
    if 'souk des nombres' in s: return 'M'
    if 'soleil et les points' in s: return 'E'
    if world=='placefete' and 'stands' in s: return 'V'
    return WD.get(world,'V')
DOM={'lecture':'Lecture','ecoute':'Écoute','vocabulaire':'Vocabulaire','orthographe':'Orthographe','grammaire':'Grammaire','conjugaison':'Conjugaison','expression':'Écriture','grandeurs':'Grandeurs et mesures','problemes':'Problèmes','geometrie':'Géométrie','operations':'Opérations','numeration':'Numération','fractions':'Fractions','logique':'Logique','histoire':'Histoire','geographie':'Géographie','sciences':'Sciences','creatif':'Création','statistique':'Tableaux et graphiques','artistique':'Éveil artistique','citoyennete':'Citoyenneté','numerique':'Numérique'}
cnt=collections.Counter(q['domain'] for q in bank)
ex={}
for q in bank:
    ex.setdefault(q['domain'],q['prompt'])
NEW={f'sec_v{i}.webm' for i in range(6,16)}|{f'dressing_{k}.webm' for k in ['miroir','chaussure','sac','styliste','couleurs','defile']}|{f'foret_{k}.webm' for k in ['hibou','lucioles','cascade','syllabes','facteur','motsdoux']}
NEWW={'vallee','dressing','chaussures'}
parents=collections.defaultdict(list)
for k,s in d.items():
    for h in s['hs']:
        if h['type']=='go' and h['act'].get('scene'): parents[h['act']['scene']].append(s['title'])
def clean(t): return re.sub(r'\s+',' ',t or '').strip()
worlds={}
for k,s in d.items():
    if k in ('map','examens'): continue
    acts=[];secrets=[];goes=[]
    for h in s['hs']:
        a=h['act'] or {}; t=h['type']
        if t in ('panel','open'):
            acts.append({'l':h['label'],'i':h.get('icon',''),'m':mat(k,h['label'],a.get('panel')),**({'new':1,'d':'Exercices sur la chanson (vocabulaire, compréhension, ordre des couplets) et un film en 3D en 3 plans.'} if a.get('panel')=='mandrin' else ({'new':1} if k in NEWW else {}))})
        elif t=='mission':
            doms=[a['domain']] if a.get('domain') else a.get('domains',[])
            subj={'francais':'F','maths':'M','eveil':'E'}.get(a.get('subject'),'V')
            acts.append({'l':h['label'],'i':h.get('icon',''),'m':subj,'q':[DOM.get(x,x) for x in doms],'n':sum(cnt.get(x,0) for x in doms),'ex':ex.get(doms[0],'') if doms else ''})
        elif t=='action' and a.get('cine'):
            f=a['cine'].split('/')[-1]
            subs=[clean(x) for x in (h['subs'] or [])]
            secrets.append({'l':h['label'],'i':h.get('icon',''),'hid':h.get('cls')=='hs-secret','say':clean(a.get('say')),'after':clean(a.get('afterSay') or a.get('pauseSay')),'subs':subs,'new':f in NEW,'long':f in ('sec_ya.webm','sec_sw.webm','sec_tapis.webm','sec_v6.webm','sec_v10.webm')})
        elif t=='go':
            goes.append(h['label'])
    if k=='dressing': acts.insert(0,{'l':'Le grand défilé','i':'✨','m':'A','new':1,'d':'Onglet du Dressing : Hajar choisit 3 tenues parmi 165 vêtements, défile sur 11 podiums, la présentatrice commente et la famille applaudit.'})
    worlds[k]={'t':s['title'],'acts':acts,'sec':secrets,'go':goes,'from':sorted(set(parents.get(k,[])))}
regions=[{'id':r['id'],'l':r['label'],'c':r['color'],'x':r['x'],'y':r['y'],'w':r['worlds']} for r in [
{'id': 'foret', 'label': 'Forêt des Mots', 'color': '#8fd36b', 'x': 0.2, 'y': 0.095, 'worlds': ['foret', 'fables', 'biblio', 'poemes', 'miroirs', 'anglais', 'neerlandais','cabane']},
{'id': 'palais', 'label': 'Palais des Étoiles', 'color': '#f3c8ff', 'x': 0.5, 'y': 0.335, 'worlds': ['hall','palais','dressing','chaussures', 'nuages', 'galerie', 'grandesalle', 'ecole', 'chambre','papeterie','rabat']},
{'id': 'sciences', 'label': 'Cimes des sciences', 'color': '#9fd8ff', 'x': 0.8, 'y': 0.085, 'worlds': ['observatoire', 'atelier', 'etats', 'corps', 'vivant', 'ski']},
{'id': 'nombres', 'label': 'Îles des nombres', 'color': '#ffd96a', 'x': 0.735, 'y': 0.43, 'worlds': ['nombres', 'donnees', 'tour', 'bouclier']},
{'id': 'arts', 'label': 'Quartier des arts', 'color': '#ff9fc4', 'x': 0.905, 'y': 0.53, 'worlds': ['theatre', 'studio', 'placefete', 'tourarabe']},
{'id': 'rivages', 'label': 'Rivages enchantés', 'color': '#7fe7e0', 'x': 0.075, 'y': 0.63, 'worlds': ['ocean', 'plage', 'jardinanimaux', 'cinema', 'foire']},
{'id': 'temps', 'label': 'Terres du temps', 'color': '#ffc58a', 'x': 0.6, 'y': 0.725, 'worlds': ['archives', 'vallee', 'gare', 'village', 'philo']}]]
used={w for r in regions for w in r['w']}
print('missing',[k for k in worlds if k not in used])
bankstat=[{'s':{'francais':'F','maths':'M','eveil':'E'}.get(q,'V'),'d':DOM.get(dd,dd),'n':n,'ex':ex[dd]} for (q,dd),n in collections.Counter((x['subject'],x['domain']) for x in bank).most_common()]
maps=[{'img':'carte.webp','label':'La carte des mondes','alt':'Carte des mondes de Hajar Academy','pins':[{'x':r['x'],'y':min(r['y']+0.06,0.92),'n':i+1,'c':r['c'],'to':'r-'+r['id'],'l':r['l']} for i,r in enumerate(regions)]}]
out={'maps':maps,'mat':MAT,'regions':regions,'worlds':worlds,'bank':bankstat,'nq':len(bank),'np':len(CT['passages'])}
json.dump(out,open('h/guide.json','w'),ensure_ascii=False,separators=(',',':'))
import os; print(os.path.getsize('h/guide.json'), sum(len(w['sec']) for w in worlds.values()), sum(len(w['acts']) for w in worlds.values()))

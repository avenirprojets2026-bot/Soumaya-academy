/* Ecoute et repete : phrases lues, mots qui s'allument (code et dessins originaux) */
(function(){
const P=[['👧','Je suis une fille.'],['👦','Je suis un garçon.'],['👨','C’est mon papa.'],['👩','C’est ma maman.'],['👵','C’est ma mamie.'],['👴','C’est mon papi.'],['👶','C’est mon bébé.'],['🐱','C’est mon chat.'],['🐶','C’est mon chien.'],['🏠','C’est ma maison.']];
const css=document.createElement('style');css.textContent='#phr{flex-direction:column;gap:14px;padding:56px 10px 12px;background:#ffc9ee;color:#222;font:800 22px system-ui;text-align:center;align-items:center}#phr .em{font-size:110px;line-height:130px;background:#fff;border-radius:30px;width:160px;height:160px;box-shadow:0 6px 0 #0003}#phr .bar{background:#fff9c4;border-radius:24px;padding:18px 14px;font:900 34px system-ui;width:min(94vw,460px);box-shadow:0 6px 0 #0003}#phr .bar span{display:inline-block;margin:0 4px;color:#222;transition:color .15s}#phr .bar span.on{color:#ff2fa0}#phr .row{display:flex;gap:14px}#phr .row button{border:0;border-radius:50%;width:74px;height:74px;font-size:34px;background:#5db4ff;color:#fff;box-shadow:0 6px 0 #0004}';document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='phr';
scr.innerHTML='<button class="say" id="phsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div class="em" id="phem"></div><div class="bar" id="phbar"></div><div class="row"><button id="phrep">▶️</button><button id="phnx">➡️</button></div><div id="phpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let order=[],i=0,timers=[];window.__ph=()=>({i});
function play(){timers.forEach(clearTimeout);timers=[];const ws=[...document.querySelectorAll('#phbar span')];ws.forEach(w=>w.classList.remove('on'));
 tts(P[order[i]][1]);let t=250;ws.forEach(w=>{timers.push(setTimeout(()=>{ws.forEach(x=>x.classList.remove('on'));w.classList.add('on')},t));t+=420+w.textContent.length*70});timers.push(setTimeout(()=>ws.forEach(x=>x.classList.remove('on')),t+300))}
function show1(){const p=P[order[i]];$('#phem').textContent=p[0];$('#phbar').innerHTML=p[1].split(' ').map(w=>'<span>'+w+'</span>').join(' ');$('#phpr').textContent='●'.repeat(i)+'○'.repeat(order.length-i);setTimeout(play,300)}
function start(){order=shuf([...P.keys()]).slice(0,6);i=0;show1()}
$('#phrep').onclick=play;$('#phsay').onclick=play;
$('#phnx').onclick=()=>{S.stars++;save();i++;if(i>=order.length){$('#phem').textContent='🎉';$('#phbar').textContent='Bravo Zakaria !';S.stars+=2;save();const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3500)}else show1()};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🗣️👧</div>Écoute et répète';b.onclick=()=>{show('phr','univers');start()};g.append(b)}
})();

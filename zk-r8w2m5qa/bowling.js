/* Bowling des couleurs + ballons de la bonne couleur (code et dessins originaux)
   Version dynamique : la boule roule sur la piste et renverse les quilles ; les ballons flottent et éclatent. */
(function(){
const C=[['Rouge','#e0242b'],['Bleu','#1f4fd8'],['Vert','#1fa64a'],['Jaune','#f6d51f'],['Orange','#f28a1c'],['Rose','#f78fc0'],['Violet','#8a3fd1'],['Noir','#222'],['Blanc','#f3f3f3'],['Gris','#8a8f98'],['Marron','#8b5a2b']];
const css=document.createElement('style');css.textContent=`
#bwl{flex-direction:column;gap:10px;padding:56px 10px 12px;background:linear-gradient(#3b2a6e,#b05fa8 55%,#e8a05a);color:#fff;font:800 22px system-ui;text-align:center;align-items:center;overflow:hidden}
#bwl .tg{font:900 44px system-ui;background:#fff;border-radius:18px;padding:6px 26px;box-shadow:0 5px 0 #0004}
#bwl .stage{position:relative;width:min(94vw,420px);height:min(46vh,330px)}
#bwl .gut{position:absolute;inset:0;background:linear-gradient(#2a1c10,#4a3020);clip-path:polygon(31% 0,69% 0,97% 100%,3% 100%)}#bwl .lane{position:absolute;inset:0;background:linear-gradient(#0004,#0000 40%),repeating-linear-gradient(90deg,#e9b97a 0 4%,#d9a463 4% 4.4%);clip-path:polygon(36% 0,64% 0,90% 100%,10% 100%)}
#bwl .lane:before{content:'';position:absolute;left:0;right:0;bottom:20%;height:3px;background:#b3242b}
#bwl .lane i{position:absolute;bottom:30%;width:0;height:0;border:9px solid transparent;border-bottom:16px solid #8a5a2b}
#bwl .pinz{position:absolute;left:50%;top:3%;width:110px;height:96px;transform:translateX(-50%);z-index:2}
#bwl .pn{position:absolute;width:22px;height:48px;transition:transform .9s cubic-bezier(.2,.7,.3,1),opacity .9s}
#bwl .ball{position:absolute;left:50%;bottom:4%;width:64px;height:64px;margin-left:-32px;border-radius:50%;z-index:3;box-shadow:inset -10px -10px 0 #0003,0 8px 10px #0005}
#bwl .ball b{position:absolute;width:9px;height:9px;border-radius:50%;background:#0006}
#bwl .ball.roll{transition:transform 1.15s cubic-bezier(.35,.1,.6,1);transform:translate(var(--dx,0),var(--dy,-200px)) scale(.38) rotate(900deg)}
#bwl .flash{position:absolute;left:0;right:0;top:30%;font:900 52px system-ui;color:#ffd84a;text-shadow:0 4px 0 #a14a00,0 0 18px #fff8;opacity:0;transform:scale(.3);pointer-events:none;z-index:4}
#bwl .flash.on{animation:bwpop 1.3s forwards}
@keyframes bwpop{0%{opacity:0;transform:scale(.3)}25%{opacity:1;transform:scale(1.25)}60%{transform:scale(1)}100%{opacity:0;transform:scale(1) translateY(-30px)}}
#bwl .two{display:flex;gap:14px;justify-content:center;width:min(96vw,440px);min-height:110px;align-items:center}
#bwl .it{border:0;border-radius:50%;width:96px;height:96px;box-shadow:0 6px 0 #0004,inset -10px -10px 0 #0003;animation:bwbob 1.6s ease-in-out infinite;position:relative}
#bwl .it:nth-child(2){animation-delay:.3s}#bwl .it:nth-child(3){animation-delay:.6s}
#bwl .it b{position:absolute;width:10px;height:10px;border-radius:50%;background:#0006}
#bwl .it.used{visibility:hidden}
#bwl .it.sq{border-radius:24px;width:110px;height:120px;background:transparent;box-shadow:none;animation:bwfloat 2.2s ease-in-out infinite}
#bwl .it.fly{animation:bwup 1s ease-in forwards}
#bwl .it.no{animation:bwshake .45s}
@keyframes bwbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes bwfloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-14px) rotate(4deg)}}
@keyframes bwup{to{transform:translateY(-260px) scale(1.15)}}
@keyframes bwshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-12px) rotate(-8deg)}40%{transform:translateX(12px) rotate(8deg)}60%{transform:translateX(-8px)}80%{transform:translateX(8px)}}
#bwl .cf{position:absolute;width:10px;height:14px;border-radius:3px;pointer-events:none;z-index:5;animation:bwcf 1.4s ease-out forwards}
@keyframes bwcf{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
`;document.head.append(css);
const scr=document.createElement('div');scr.className='screen';scr.id='bwl';
scr.innerHTML='<button class="say" id="bwsay" style="width:auto;height:auto;border-radius:34px;padding:12px 28px;font:900 26px system-ui;color:#0a3d6b">🔊 Écouter</button><div class="tg" id="bwtg"></div><div class="stage" id="bwst"></div><div class="two" id="bwch"></div><div id="bwpr" style="font-size:26px;min-height:34px"></div>';
document.body.append(scr);
let st=null;window.__bw=()=>st;
const balloon=c=>'<svg viewBox="0 0 60 80" width="80" height="104"><ellipse cx="30" cy="30" rx="24" ry="28" fill="'+c+'"/><path d="M30 58l-5 8h10z" fill="'+c+'"/><path d="M30 66c-6 6 6 8 0 14" stroke="#555" fill="none" stroke-width="2"/><ellipse cx="20" cy="20" rx="6" ry="9" fill="#fff6"/></svg>';
const pinSvg='<svg viewBox="0 0 20 44" width="22" height="48"><ellipse cx="10" cy="28" rx="8" ry="15" fill="#fff" stroke="#bbb"/><circle cx="10" cy="8" r="6" fill="#fff" stroke="#bbb"/><rect x="3" y="14" width="14" height="3" fill="#e0242b"/></svg>';
const holes='<b style="left:30%;top:26%"></b><b style="left:46%;top:20%"></b><b style="left:40%;top:38%"></b>';
const ballBg=c=>'radial-gradient(circle at 35% 30%,#fff9,'+c+' 55%,'+c+')';
// --- sons (Web Audio, sans fichier) ---
let ac=null;const AX=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}};
function noise(dur,f0,f1,vol){const a=AX();if(!a)return;const n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*dur,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(f0,a.currentTime);f.frequency.linearRampToValueAtTime(f1,a.currentTime+dur);const g=a.createGain();g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);n.connect(f);f.connect(g);g.connect(a.destination);n.start()}
const rumble=()=>noise(1.15,220,520,.35), crash=()=>{noise(.7,2600,700,.6);setTimeout(()=>noise(.4,1800,500,.35),120)}, pop=()=>noise(.18,3000,800,.7);
function fanfare(){const a=AX();if(!a)return;[523,659,784,1046].forEach((fq,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=fq;const t=a.currentTime+i*.11;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.4)})}
function confetti(x,y,n){const cols=['#ffd84a','#ff5d8f','#4fc3ff','#7dff8a','#fff','#c08bff'];for(let i=0;i<(n||26);i++){const c=document.createElement('div');c.className='cf';c.style.left=x+'px';c.style.top=y+'px';c.style.background=cols[i%cols.length];c.style.setProperty('--x',(Math.random()*320-160)+'px');c.style.setProperty('--y',(Math.random()*-240+40)+'px');c.style.setProperty('--r',(Math.random()*720-360)+'deg');scr.append(c);setTimeout(()=>c.remove(),1500)}}
// --- piste ---
const PINS=[[0,0],[-1,1],[1,1],[-2,2],[0,2],[2,2],[-3,3],[-1,3],[1,3],[3,3]];// 10 quilles en triangle (1-2-3-4)
function lane(){const s=$('#bwst');s.innerHTML='<div class="gut"></div><div class="lane"><i style="left:42%"></i><i style="left:48.5%"></i><i style="left:55%"></i></div><div class="pinz" id="bwpz"></div><div class="flash" id="bwfl">STRIKE !</div>';
 const pz=$('#bwpz');PINS.forEach(([x,r])=>{const p=document.createElement('div');p.className='pn';p.innerHTML=pinSvg;p.style.left=(44+x*12)+'px';p.style.top=(44-r*13)+'px';p.style.zIndex=10-r;p.style.transform='scale('+(1-r*.07)+')';pz.append(p)})}
function knock(){crash();const pz=$('#bwpz');if(!pz)return;pz.querySelectorAll('.pn').forEach((p,i)=>{const dx=(Math.random()*2-1)*120,dy=-40-Math.random()*90,r=(Math.random()*2-1)*540;setTimeout(()=>{p.style.transform='translate('+dx+'px,'+dy+'px) rotate('+r+'deg) scale(.7)';p.style.opacity='0'},i*25)});
 const f=$('#bwfl');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');fanfare();const R=$('#bwst').getBoundingClientRect(),S0=scr.getBoundingClientRect();confetti(R.left-S0.left+R.width/2,R.top-S0.top+R.height*.3,34)}
function rollBall(btn,col){btn.classList.add('used');const s=$('#bwst'),b=document.createElement('div');b.className='ball';b.innerHTML=holes;b.style.background=ballBg(col);
 const R=s.getBoundingClientRect(),B=btn.getBoundingClientRect();b.style.transition='none';b.style.transform='translate('+(B.left+B.width/2-(R.left+R.width/2))+'px,'+(B.top-R.bottom+60)+'px)';s.append(b);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.transition='transform .35s ease-out';b.style.transform='translate(0,0)';setTimeout(()=>{b.style.transition='';b.style.transform='';b.style.setProperty('--dx',(Math.random()*10-5)+'px');const PZ=$('#bwpz').getBoundingClientRect(),BB=b.getBoundingClientRect();b.style.setProperty('--dy',(PZ.top+PZ.height*.75-(BB.top+BB.height/2))+'px');b.classList.add('roll');rumble();setTimeout(()=>{knock();b.style.opacity='0';b.style.transition='opacity .3s'},1050)},380)}))}
function start(){st={i:0,tot:6,fail:false,lock:false};next()}
function next(){if(st.i>=st.tot){$('#bwtg').textContent='🎉 Bravo Zakaria !';$('#bwst').innerHTML='';$('#bwch').innerHTML='';S.stars+=2;save();fanfare();confetti(scr.clientWidth/2,scr.clientHeight/2,50);const p=pick(PRAISE);papa(p[0],p[1]);setTimeout(start,3800);return}
 st.fail=false;st.lock=false;const bowl=st.i%2===0,n=bowl?3:2,cs=shuf(C.slice()).slice(0,n),t=cs[0];st.t=t[0];
 const g=$('#bwtg');g.textContent=t[0];g.style.color=t[0]==='Blanc'?'#888':t[1];
 if(bowl)lane();else $('#bwst').innerHTML='';
 $('#bwpr').textContent='●'.repeat(st.i)+'○'.repeat(st.tot-st.i);
 const row=$('#bwch');row.innerHTML='';shuf(cs).forEach(c=>{const b=document.createElement('button');b.className='it'+(bowl?'':' sq');b.setAttribute('aria-label',c[0]);
  if(bowl){b.style.background=ballBg(c[1]);b.innerHTML=holes}else{b.innerHTML=balloon(c[1])}
  b.onclick=()=>{if(st.lock)return;AX();
   if(c[0]===t[0]){st.lock=true;if(!st.fail){S.stars++;save()}tts(t[0]+' ! Bravo !');
    if(bowl){rollBall(b,c[1])}else{b.classList.add('fly');setTimeout(()=>{pop();const B=b.getBoundingClientRect(),S0=scr.getBoundingClientRect();confetti(B.left-S0.left+B.width/2,B.top-S0.top+20,30);b.style.visibility='hidden'},900)}
    const p=pick(PRAISE);setTimeout(()=>papa(p[0],p[1]),1900);st.i++;setTimeout(next,bowl?4000:3200)}
   else{st.fail=true;b.classList.remove('no');void b.offsetWidth;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450);const p=pick(OOPS);papa(p[0],p[1])}};row.append(b)});
 tts('Touche la couleur '+t[0].toLowerCase())}
$('#bwsay').onclick=()=>{if(st)tts('Touche la couleur '+st.t.toLowerCase())};
const g=$('#ugrid');if(g){const b=document.createElement('button');b.className='ucard';b.innerHTML='<div style="font-size:56px;padding:14px 0">🎳🎈</div>Bowling des couleurs';b.onclick=()=>{show('bwl','univers');start()};g.append(b)}
})();

'use strict';
/* ---------- 🎵 La semaine en chanson + 🍂 Les saisons (Zakaria, M3) ---------- */
(function () {
  const JOURS = [
    ['Lundi', '#ff595e', '🌞', 'le premier jour'], ['Mardi', '#ff924c', '🎨', 'le deuxième jour'], ['Mercredi', '#ffb703', '🌳', 'le troisième jour'],
    ['Jeudi', '#8ac926', '🧩', 'le quatrième jour'], ['Vendredi', '#1ea7c9', '🕌', 'le cinquième jour'], ['Samedi', '#7b4fc9', '🎈', 'le sixième jour'], ['Dimanche', '#f72585', '🏖️', 'le septième jour']];
  const SAIS = [
    { n: 'Hiver', c: '#6fb7ff', bg: ['#cfe8ff', '#f4faff'], e: '⛄', mois: 'décembre, janvier, février', d: 'En hiver, il fait froid. La neige tombe, on met un bonnet et une écharpe !', items: ['⛄', '🧣', '🧤', '❄️'], p: 'snow' },
    { n: 'Printemps', c: '#ff7eb6', bg: ['#d8f6c8', '#fff4fb'], e: '🌸', mois: 'mars, avril, mai', d: 'Au printemps, les fleurs poussent et les oiseaux chantent. Il pleut un peu !', items: ['🌷', '🐦', '🐝', '☔'], p: 'petal' },
    { n: 'Été', c: '#ffb703', bg: ['#8fdcff', '#fff3b0'], e: '☀️', mois: 'juin, juillet, août', d: 'En été, il fait chaud. Le soleil brille, on va à la plage et on mange une glace !', items: ['🏖️', '🍦', '🕶️', '🍉'], p: 'sun' },
    { n: 'Automne', c: '#e8731a', bg: ['#ffd9a0', '#fff1dc'], e: '🍂', mois: 'septembre, octobre, novembre', d: 'En automne, les feuilles tombent des arbres. On sort les bottes et le parapluie !', items: ['🍂', '🍄', '🌰', '🧥'], p: 'leaf' }];
  const css = `
  #jours,#saisons{flex-direction:column;overflow:hidden;padding:56px 10px 10px;gap:10px;justify-content:flex-start}
  #jours{background:linear-gradient(#ffe9a8,#ffd1e8)}
  #saisons{background:linear-gradient(#7ad0ff,#fff3c4)}
  .tp-h{font:900 clamp(22px,5.5vw,34px) system-ui;color:#0a3d6b;text-align:center;margin:0}
  .tp-sub{font:800 clamp(16px,4.2vw,24px) system-ui;color:#c2185b;text-align:center;min-height:1.4em;margin:0}
  #jgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;width:min(100%,640px);flex:1;min-height:0;align-content:center}
  #jgrid button{border:5px solid #fff;border-radius:22px;color:#fff;font:900 clamp(22px,6vw,38px) system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;box-shadow:0 6px 0 #0004;text-shadow:0 2px 0 #0003;min-height:0;transition:transform .25s}
  #jgrid button b{font-size:1.5em}
  #jgrid button:last-child{grid-column:1/-1}
  #jord[hidden],#jsyl[hidden],#jch[hidden],#sch[hidden],#jgrid[hidden]{display:none!important}
  #jord,#jsyl{width:min(100%,640px);flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
  #jslots{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:100%}
  #jslots div{border:4px dashed #fff;border-radius:16px;min-height:clamp(40px,8vh,60px);display:flex;align-items:center;gap:8px;padding:0 10px;font:900 clamp(18px,4.6vw,28px) system-ui;color:#fff;background:#ffffff55}
  #jslots div i{font-style:normal;background:#fff;color:#0a3d6b;border-radius:50%;width:1.6em;height:1.6em;display:flex;align-items:center;justify-content:center;font-size:.8em;flex:none}
  #jslots div.f{border-style:solid;text-shadow:0 2px 0 #0003}
  #jtray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  #jtray button{border:4px solid #fff;border-radius:16px;color:#fff;font:900 clamp(18px,4.8vw,28px) system-ui;padding:10px 12px;cursor:pointer;box-shadow:0 4px 0 #0004}
  #jtray button.sh{animation:sh .35s}
  #jword{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
  #jword span{border-radius:18px;border:4px solid #fff;color:#fff;font:900 clamp(30px,9vw,60px) system-ui;padding:6px 14px;text-shadow:0 3px 0 #0003;box-shadow:0 5px 0 #0004;transition:transform .2s;background:#7b4fc9}
  #jword span.hl{transform:scale(1.2) translateY(-6px)}
  #jgrid button.hl{transform:scale(1.08) rotate(-2deg);box-shadow:0 0 0 6px #fff,0 0 28px 10px #fff9;z-index:2}
  .tp-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  .tp-bar button{background:#fff;color:#0a3d6b;border:4px solid #fff;border-radius:18px;font:900 clamp(15px,4.2vw,22px) system-ui;padding:9px 14px;cursor:pointer;box-shadow:0 4px 0 #0a3d6b44}
  .tp-bar button.on{border-color:#ffd93b;background:#fff7cf}
  #sstage{position:relative;display:flex;flex-direction:column;align-items:center;padding:10px 6px 10px;flex:1;min-height:0;width:min(100%,720px);border-radius:26px;overflow:hidden;border:5px solid #fff;box-shadow:0 8px 18px #0a3d6b44;transition:background .6s}
  #sstage canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  #sstage>*:not(canvas){position:relative;z-index:1}
  #sbig{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;font-size:clamp(60px,min(24vw,24vh),180px);line-height:1;filter:drop-shadow(0 8px 10px #0004);animation:sfl 3s ease-in-out infinite}
  @keyframes sfl{50%{transform:translateY(-6px) scale(1.04)}}
  #sitems{position:relative;display:flex;justify-content:center;gap:14px;font-size:clamp(30px,min(9vw,8vh),60px);line-height:1.1}
  #sitems span{animation:sfl2 2.4s ease-in-out infinite}
  #sitems span:nth-child(2){animation-delay:.3s}#sitems span:nth-child(3){animation-delay:.6s}#sitems span:nth-child(4){animation-delay:.9s}
  @keyframes sfl2{50%{transform:translateY(-10px)}}
  #sname{position:relative;text-align:center;font:900 clamp(26px,7vw,46px) system-ui;color:#0a3d6b;text-shadow:0 3px 0 #fff}
  #smois{position:relative;text-align:center;min-height:1.3em;font:800 clamp(14px,3.6vw,20px) system-ui;color:#0a3d6b;text-shadow:0 2px 0 #fff}
  #sch{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;width:min(100%,520px)}
  #sch button{border:4px solid #fff;border-radius:18px;color:#fff;font:900 clamp(20px,5.4vw,30px) system-ui;padding:12px 4px;cursor:pointer;box-shadow:0 5px 0 #0004}
  #sch button.ok{outline:6px solid #1f9d55}#sch button.bad{opacity:.35}
  @media (min-aspect-ratio:1/1){#jgrid{grid-template-columns:repeat(4,1fr)}#jgrid button:last-child{grid-column:auto}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ===== Notes (mélodie originale, pentatonique) ===== */
  let ac = null;
  function note(f, d) {
    try {
      if (S.set && S.set.mute) return;
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
      const t = ac.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.28, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d); o.start(t); o.stop(t + d + .05);
    } catch (e) {}
  }
  const MEL = [262, 294, 330, 392, 440, 392, 330]; // do ré mi sol la sol mi
  const mute = () => S.set && S.set.mute;
  const speak = t => { (window.__spk = window.__spk || []).push(t); tts(t, 'fr-FR'); };
  /* Voix de Zakaria : si voix/jour_N.mp3 (0=lundi…6=dimanche) existe, on la joue ; sinon voix du téléphone */
  const vcache = {};
  function sayDay(i, fallbackText) {
    if (mute()) return;
    try { if (cur) cur.pause(); } catch (e) {}
    if (vcache[i] === false) { speak(fallbackText || JOURS[i][0]); return; }
    const a = vcache[i] && vcache[i] !== true ? vcache[i] : new Audio('voix/jour_' + i + '.mp3');
    a.onerror = () => { vcache[i] = false; speak(fallbackText || JOURS[i][0]); };
    a.oncanplaythrough = () => { vcache[i] = a; };
    try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ===== 🎵 Jours ===== */
  const sj = document.createElement('div'); sj.className = 'screen'; sj.id = 'jours';
  sj.innerHTML = '<h2 class="tp-h">🎵 La semaine en chanson</h2><p class="tp-sub" id="jsub">Touche un jour, ou chante avec moi !</p><div id="jgrid"></div><div id="jord" hidden></div><div id="jsyl" hidden></div>' +
    '<div class="tp-bar"><button id="jsing">🎤 Chanter</button><button id="jquiz">🎯 Quel jour ?</button><button id="jordb">🔢 Dans l’ordre</button><button id="jsylb">👏 Syllabes</button></div><div id="jch" class="tp-bar" hidden></div>';
  document.body.appendChild(sj);
  const jg = sj.querySelector('#jgrid'), jsub = sj.querySelector('#jsub');
  JOURS.forEach((j, i) => { const b = document.createElement('button'); b.style.background = j[1]; b.innerHTML = '<b>' + j[2] + '</b>' + j[0]; b.onclick = () => { if (busy && sj.querySelector('#jch').hidden === false) return; token++; busy = 0; sj.querySelector('#jch').hidden = true; light(i); note(MEL[i], .5); jsub.textContent = '👆 ' + j[0] + ' !'; sayDay(i, j[0] + ', c’est ' + j[3] + ' de la semaine.'); }; jg.appendChild(b); });
  let busy = 0, token = 0;
  const light = i => jg.querySelectorAll('button').forEach((b, k) => b.classList.toggle('hl', k === i));
  async function sing() {
    const my = ++token; busy = 1; jsub.textContent = '🎶 Chantons !';
    const ok = () => my === token && sj.classList.contains('on');
    speak('Allez, on chante la semaine !'); await wait(2300);
    for (let r = 0; r < 2 && ok(); r++) {
      for (let i = 0; i < 7 && ok(); i++) { light(i); note(MEL[i], .7); jsub.textContent = '🎶 ' + JOURS[i][0] + ' !'; sayDay(i); await wait(1250); }
      if (!ok()) break; light(-1); jsub.textContent = '🎶 La semaine tourne, tourne, tourne !'; speak('La semaine tourne, tourne, tourne !'); [523, 440, 392, 330, 262].forEach((f, k) => setTimeout(() => note(f, .5), k * 300)); await wait(r ? 2600 : 2800);
    }
    if (ok()) { light(-1); jsub.textContent = '🎉 Bravo !'; S.stars++; save(); speak('Bravo Zakaria ! Tu connais les jours de la semaine !'); }
    if (my === token) busy = 0;
  }
  sj.querySelector('#jsing').onclick = () => { if (!busy) sing(); };
  let jq = 0, jcount = 0;
  function quiz() {
    if (busy) return; busy = 1; const my = ++token; jq = 0;
    const i = Math.floor(Math.random() * 7), nx = (i + 1) % 7, pre = Math.random() < .5;
    const ans = pre ? (i + 6) % 7 : nx; const word = pre ? 'avant' : 'après';
    jsub.textContent = 'Quel jour vient ' + word + ' ' + JOURS[i][0].toLowerCase() + ' ?'; speak(jsub.textContent); light(i);
    const opts = new Set([ans]); while (opts.size < 3) opts.add(Math.floor(Math.random() * 7));
    const ch = sj.querySelector('#jch'); ch.hidden = false; ch.innerHTML = '';
    [...opts].sort(() => Math.random() - .5).forEach(k => {
      const b = document.createElement('button'); b.textContent = JOURS[k][0]; b.style.background = JOURS[k][1]; b.style.color = '#fff';
      b.onclick = () => {
        if (my !== token) return;
        if (k === ans) { b.classList.add('on'); S.stars++; save(); speak('Bravo ! ' + JOURS[ans][0] + ' !'); jsub.textContent = '🎉 ' + JOURS[ans][0] + ' !'; light(ans); busy = 0; setTimeout(() => { if (my === token) { ch.hidden = true; light(-1); jsub.textContent = 'Encore ? Touche un jour ou rejoue !'; } }, 2400); }
        else { b.disabled = true; b.style.opacity = .35; if (++jq >= 2) { speak('C’est ' + JOURS[ans][0]); [...ch.children].forEach(x => { if (x.textContent === JOURS[ans][0]) x.classList.add('on'); }); light(ans); busy = 0; setTimeout(() => { if (my === token) { ch.hidden = true; light(-1); } }, 2600); } else speak('Essaie encore !'); }
      };
      ch.appendChild(b);
    });
  }
  sj.querySelector('#jquiz').onclick = quiz;
  function openJours(back) { token++; busy = 0; jg.hidden = false; jord.hidden = true; jsyl.hidden = true; show('jours', back); light(-1); sj.querySelector('#jch').hidden = true; jsub.textContent = 'Touche un jour, ou chante avec moi !'; speak('Les jours de la semaine ! Touche un jour, ou chante avec moi.'); }

  /* ===== Exercices : ordre + syllabes ===== */
  const jord = sj.querySelector('#jord'), jsyl = sj.querySelector('#jsyl');
  const SYL = [['Lun', 'di'], ['Mar', 'di'], ['Mer', 'cre', 'di'], ['Jeu', 'di'], ['Ven', 'dre', 'di'], ['Sa', 'me', 'di'], ['Di', 'man', 'che']];
  function area(k) { token++; busy = 0; jg.hidden = k !== 'g'; jord.hidden = k !== 'o'; jsyl.hidden = k !== 's'; sj.querySelector('#jch').hidden = true; light(-1); }
  function startOrd() {
    area('o'); const my = token; let next = 0;
    jord.innerHTML = '<div id="jslots"></div><div id="jtray"></div>';
    const sl = jord.querySelector('#jslots'), tr = jord.querySelector('#jtray');
    JOURS.forEach((j, i) => { const d = document.createElement('div'); d.innerHTML = '<i>' + (i + 1) + '</i><span></span>'; sl.appendChild(d); });
    sl.lastChild.style.gridColumn = '1/-1';
    jsub.textContent = 'Range les jours dans l’ordre !'; speak('Range les jours dans l’ordre. Quel jour est le premier ?');
    [...JOURS.keys()].sort(() => Math.random() - .5).forEach(k => {
      const b = document.createElement('button'); b.textContent = JOURS[k][0]; b.style.background = JOURS[k][1];
      b.onclick = () => {
        if (my !== token) return;
        if (k === next) { const d = sl.children[next]; d.classList.add('f'); d.style.background = JOURS[k][1]; d.querySelector('span').textContent = JOURS[k][0]; note(MEL[next % 7], .4); b.remove(); next++;
          if (next === 7) { S.stars += 3; save(); jsub.textContent = '🎉 Bravo ! La semaine est dans l’ordre !'; light(-1); speak('Bravo Zakaria ! Lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche !'); }
          else speak(JOURS[k][0] + ' !'); }
        else { b.classList.add('sh'); setTimeout(() => b.classList.remove('sh'), 400); speak(next === 0 ? 'Cherche lundi, le premier jour.' : 'Après ' + JOURS[next - 1][0] + ', quel jour vient ?'); }
      };
      tr.appendChild(b);
    });
  }
  function startSyl() {
    area('s'); const my = token; const i = Math.floor(Math.random() * 7), sy = SYL[i];
    jsyl.innerHTML = '<div id="jword"></div><div class="tp-bar"><button id="jlis">🔊 Écoute et tape</button></div><div id="jsc" class="tp-bar"></div>';
    const w = jsyl.querySelector('#jword'); sy.forEach(t => { const sp = document.createElement('span'); sp.textContent = t; sp.style.background = JOURS[i][1]; w.appendChild(sp); });
    jsub.textContent = 'Combien de syllabes dans « ' + JOURS[i][0] + ' » ?'; speak('Combien de syllabes dans ' + JOURS[i][0] + ' ?');
    let pl = 0;
    jsyl.querySelector('#jlis').onclick = async () => {
      if (pl) return; pl = 1;
      for (let k = 0; k < sy.length && my === token; k++) { w.children[k].classList.add('hl'); note(MEL[k + 1], .35); await wait(520); w.children[k].classList.remove('hl'); }
      if (my === token) { speak(JOURS[i][0]); } pl = 0;
    };
    const sc = jsyl.querySelector('#jsc'); let tries = 0;
    [1, 2, 3, 4].forEach(n => { const b = document.createElement('button'); b.textContent = n; b.style.cssText = 'font-size:clamp(28px,8vw,44px);min-width:70px;background:#fff';
      b.onclick = () => { if (my !== token) return;
        if (n === sy.length) { b.classList.add('on'); S.stars++; save(); jsub.textContent = '🎉 ' + sy.length + ' syllabes : ' + sy.join(' - ') + ' !'; speak('Bravo ! ' + JOURS[i][0] + ' a ' + sy.length + ' syllabes.'); [...sc.children].forEach(x => x.disabled = true); [...w.children].forEach((x, k) => setTimeout(() => { x.classList.add('hl'); note(MEL[k + 1], .3); }, k * 300)); setTimeout(() => { if (my === token) startSyl(); }, 4200); }
        else { b.disabled = true; b.style.opacity = .35; if (++tries >= 2) { speak('Écoute et tape : ' + sy.length + ' syllabes.'); jsyl.querySelector('#jlis').click(); } else speak('Essaie encore ! Écoute et compte.'); } };
      sc.appendChild(b); });
  }
  sj.querySelector('#jordb').onclick = startOrd; sj.querySelector('#jsylb').onclick = startSyl;
  sj.querySelector('#jsing').addEventListener('click', () => { area('g'); }, true);
  sj.querySelector('#jquiz').addEventListener('click', () => { if (jg.hidden) area('g'); }, true);

  /* ===== 🍂 Saisons ===== */
  const ss = document.createElement('div'); ss.className = 'screen'; ss.id = 'saisons';
  ss.innerHTML = '<h2 class="tp-h">🍂 Les 4 saisons</h2><div class="tp-bar" id="sbar"></div><div id="sstage"><canvas></canvas><div id="sname"></div><div id="smois"></div><div id="sbig"></div><div id="sitems"></div></div><div id="sch" hidden></div>' +
    '<div class="tp-bar"><button id="sq">🎯 Quelle saison ?</button><button id="ssay">🔊 Écouter</button></div>';
  document.body.appendChild(ss);
  const stg = ss.querySelector('#sstage'), cv = ss.querySelector('canvas'), cx = cv.getContext('2d'), sch = ss.querySelector('#sch');
  let cur_s = 0, parts = [], raf = 0, sqTok = 0, inQuiz = false, quizTxt = '';
  SAIS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.e + ' ' + s.n; b.onclick = () => setS(i, true); ss.querySelector('#sbar').appendChild(b); });
  function size() { const r = stg.getBoundingClientRect(); cv.width = Math.max(10, r.width); cv.height = Math.max(10, r.height); }
  function mk(k, init) {
    const W = cv.width, H = cv.height;
    const o = { x: Math.random() * W, y: init ? Math.random() * H : -20, s: 6 + Math.random() * 12, v: 40 + Math.random() * 60, a: Math.random() * 6.28, w: 20 + Math.random() * 40 };
    if (k === 'sun') { o.y = Math.random() * H; o.v = 0; o.s = 3 + Math.random() * 4; o.a = Math.random() * 6.28; }
    return o;
  }
  function setS(i, talk) {
    cur_s = i; const s = SAIS[i]; stg.style.background = 'linear-gradient(' + s.bg[0] + ',' + s.bg[1] + ')';
    ss.querySelector('#sname').textContent = s.n; ss.querySelector('#smois').textContent = s.mois;
    ss.querySelector('#sbig').textContent = s.e; ss.querySelector('#sitems').innerHTML = s.items.map(x => '<span>' + x + '</span>').join('');
    ss.querySelectorAll('#sbar button').forEach((b, k) => { b.classList.toggle('on', k === i); });
    size(); parts = []; for (let k = 0; k < (s.p === 'sun' ? 18 : 55); k++) parts.push(mk(s.p, true));
    sch.hidden = true; sqTok++; inQuiz = false;
    if (talk) { note([262, 330, 392, 523][i], .6); speak(s.n + ' ! ' + s.d); }
  }
  let last = 0;
  function frame(t) {
    raf = requestAnimationFrame(frame); if (!ss.classList.contains('on')) { return; }
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; const W = cv.width, H = cv.height, s = SAIS[cur_s]; cx.clearRect(0, 0, W, H);
    if (s.p === 'sun') {
      const g = cx.createRadialGradient(W * .8, H * .15, 5, W * .8, H * .15, W * .5); g.addColorStop(0, '#fff7a8cc'); g.addColorStop(1, '#fff7a800'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      parts.forEach(p => { p.a += dt * .6; const r = 20 + 12 * Math.sin(p.a * 2); cx.fillStyle = '#ffffffaa'; cx.beginPath(); cx.arc(p.x, (p.y + Math.sin(p.a) * 12), p.s * .5 + Math.sin(p.a) , 0, 6.28); cx.fill(); });
      return;
    }
    parts.forEach(p => {
      p.y += p.v * dt * (s.p === 'snow' ? .8 : 1); p.a += dt * (s.p === 'snow' ? 1 : 2); p.x += Math.sin(p.a) * p.w * dt;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } if (p.x < -30) p.x = W + 20; if (p.x > W + 30) p.x = -20;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a);
      if (s.p === 'snow') { cx.fillStyle = '#fff'; cx.globalAlpha = .9; cx.beginPath(); cx.arc(0, 0, p.s * .45, 0, 6.28); cx.fill(); }
      else if (s.p === 'petal') { cx.fillStyle = ['#ff9ac7', '#ffc2de', '#fff'][(p.w | 0) % 3]; cx.beginPath(); cx.ellipse(0, 0, p.s * .6, p.s * .3, 0, 0, 6.28); cx.fill(); }
      else { cx.fillStyle = ['#e8731a', '#c0392b', '#f2a20c', '#8a5a1a'][(p.w | 0) % 4]; cx.beginPath(); cx.moveTo(0, -p.s * .7); cx.quadraticCurveTo(p.s * .7, 0, 0, p.s * .7); cx.quadraticCurveTo(-p.s * .7, 0, 0, -p.s * .7); cx.fill(); }
      cx.restore();
    });
  }
  ss.querySelector('#ssay').onclick = () => speak(inQuiz ? 'Quelle saison est-ce ?' : SAIS[cur_s].n + ' ! ' + SAIS[cur_s].d);
  ss.querySelector('#sq').onclick = () => {
    const my = ++sqTok, k = Math.floor(Math.random() * 4), s = SAIS[k], tries = { n: 0 };
    inQuiz = true; ss.querySelectorAll('#sbar button').forEach(x => x.classList.remove('on')); sch.hidden = false; sch.innerHTML = ''; stg.style.background = 'linear-gradient(#eee,#fff)'; parts = [];
    ss.querySelector('#sname').textContent = 'Quelle saison ?'; ss.querySelector('#smois').textContent = ''; ss.querySelector('#sbig').textContent = s.items[0]; ss.querySelector('#sitems').innerHTML = s.items.slice(1).map(x => '<span>' + x + '</span>').join('');
    speak('Quelle saison est-ce ?');
    SAIS.forEach((z, i) => {
      const b = document.createElement('button'); b.textContent = z.e + ' ' + z.n; b.style.background = z.c;
      b.onclick = () => {
        if (my !== sqTok) return;
        if (i === k) { S.stars++; save(); b.classList.add('ok'); speak('Bravo ! C’est ' + z.n + ' !'); setTimeout(() => { if (my === sqTok) setS(k, false); }, 1800); }
        else { b.classList.add('bad'); b.disabled = true; if (++tries.n >= 2) { speak('C’est ' + s.n); sch.children[k].classList.add('ok'); setTimeout(() => { if (my === sqTok) setS(k, false); }, 2400); } else speak('Regarde bien. Essaie encore !'); }
      };
      sch.appendChild(b);
    });
  };
  function openSaisons(back) { show('saisons', back); size(); setS(cur_s, false); speak('Les quatre saisons ! Touche une saison.'); if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener('resize', () => { if (ss.classList.contains('on')) size(); });

  /* ===== Entrées de menu ===== */
  const menu = document.querySelector('#atelier .menu');
  function addM(emoji, label, fn) {
    if (menu) { const b = document.createElement('button'); b.innerHTML = '<b>' + emoji + '</b>' + label; b.onclick = () => fn('atelier'); menu.appendChild(b); }
    const ug = document.getElementById('ugrid');
    if (ug) { const b = document.createElement('button'); b.className = 'ucard'; b.innerHTML = '<div style="font-size:56px;padding:14px 0">' + emoji + '</div>' + label; b.onclick = () => fn('univers'); ug.appendChild(b); }
  }
  addM('🎵', 'Les jours', openJours); addM('🍂', 'Les saisons', openSaisons);
  window.__openJours = openJours; window.__openSaisons = openSaisons;
})();

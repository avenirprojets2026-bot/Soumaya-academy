'use strict';
/* ---------- 🕐 L'horloge de Zakaria : lire les heures pile et les demi-heures (M3) ---------- */
(function () {
  const COL = { 1: '#ff595e', 2: '#ff924c', 3: '#ffb703', 4: '#8ac926', 5: '#2db67c', 6: '#1ea7c9', 7: '#3a7bd5', 8: '#7b4fc9', 9: '#c2399b', 10: '#f72585', 11: '#ff7b00', 12: '#16a085' };
  const WORD = ['douze', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
  const css = `
#clock{background:linear-gradient(#7ad0ff,#d9f3ff 55%,#fff3c4);flex-direction:column;overflow:hidden;padding:52px 10px 10px}
#clock .cw{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;width:100%;height:100%}
#clk-face{width:min(94vw,calc(100dvh - 430px),620px);aspect-ratio:1;flex:none;touch-action:none;filter:drop-shadow(0 12px 14px #0a3d6b55)}
#clk-face svg{width:100%;height:100%;display:block;touch-action:none}
#clock .cp{display:flex;flex-direction:column;align-items:center;gap:8px;width:min(100%,560px)}
#clk-digi{background:#0a3d6b;color:#9dffb0;border:5px solid #fff;border-radius:22px;padding:2px 22px;font:900 clamp(40px,12vw,76px)/1.15 ui-monospace,Menlo,monospace;letter-spacing:4px;box-shadow:0 6px 0 #0a3d6b66,inset 0 0 14px #000a;text-shadow:0 0 12px #5dff8a}
#clk-word{font:900 clamp(22px,6vw,34px) system-ui;color:#0a3d6b;text-align:center;min-height:1.3em}
#clk-ask{font:900 clamp(22px,6vw,34px) system-ui;color:#c2185b;text-align:center;display:flex;align-items:center;gap:10px;justify-content:center;flex-wrap:wrap;min-height:1.3em}
#clk-ask .say{width:48px;height:48px;font-size:22px}
#clk-ch{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%}
#clk-ch button{background:#0a3d6b;color:#9dffb0;border:4px solid #fff;border-radius:20px;font:900 clamp(26px,8vw,46px) ui-monospace,Menlo,monospace;padding:10px 2px;cursor:pointer;box-shadow:0 5px 0 #0a3d6b66}
#clk-ch button.ok{background:#1f9d55;color:#fff;border-color:#b6f2c2}
#clk-ch button.bad{animation:sh .35s;background:#8a2c2c;color:#ffd0d0;border-color:#ff9a9a}
#clk-modes,#clk-lvl{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#clk-modes button,#clk-lvl button{background:#fff;color:#0a3d6b;border:4px solid #fff;border-radius:18px;font:900 clamp(15px,4.2vw,20px) system-ui;padding:8px 12px;cursor:pointer;box-shadow:0 4px 0 #0a3d6b44}
#clk-modes button.on,#clk-lvl button.on{border-color:#ffd93b;background:#fff7cf}
#clock g.hl{animation:clkhl .7s infinite alternate;transform-box:fill-box;transform-origin:center}
@keyframes clkhl{to{transform:scale(1.3)}}
#clock .num{cursor:pointer}
#mgrid.c6{gap:8px}#mgrid.c6 button{border-radius:16px}#mgrid.c6 button.up,#mgrid.c6 button.ok{font-size:clamp(24px,7.2vw,70px)}
#clk-ch{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (min-aspect-ratio:1/1){#clk-digi{font-size:clamp(28px,9vh,60px)}#clk-word,#clk-ask{font-size:clamp(18px,5vh,28px)}#clk-ch button{font-size:clamp(18px,5.4vh,34px);padding:8px 0}#clk-ask .say{width:40px;height:40px}#clk-modes button,#clk-lvl button{padding:6px 10px;font-size:clamp(13px,3.4vh,18px)}#clock .cp{gap:6px}#clock .cw{flex-direction:row;gap:18px}#clk-face{width:min(52vw,calc(100dvh - 70px),620px)}#clock .cp{width:min(44vw,480px)}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* --- Écran --- */
  const scr = document.createElement('div'); scr.className = 'screen'; scr.id = 'clock';
  scr.innerHTML = '<div class="cw"><div id="clk-face"></div><div class="cp"><div id="clk-digi">3:00</div><div id="clk-word"></div><div id="clk-ask" hidden></div><div id="clk-ch" hidden></div>' +
    '<div id="clk-lvl"><button data-l="0" class="on">🕐 Heure pile</button><button data-l="1">🕜 Et demie</button></div>' +
    '<div id="clk-modes"><button data-m="explore" class="on">🔍 Je découvre</button><button data-m="quiz">🎯 Quelle heure ?</button><button data-m="set">🪄 Mets l’heure</button></div></div></div>';
  document.body.appendChild(scr);
  const q = s => scr.querySelector(s);

  /* --- Cadran SVG --- */
  let svgN = '<svg viewBox="0 0 400 400"><defs>' +
    '<linearGradient id="clk-bez" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#f5a623"/><stop offset="1" stop-color="#b8741f"/></linearGradient>' +
    '<radialGradient id="clk-fc" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#eaf7ff"/><stop offset="1" stop-color="#bfe3ff"/></radialGradient>' +
    '<filter id="clk-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".35"/></filter></defs>' +
    '<circle cx="200" cy="200" r="194" fill="url(#clk-bez)"/><circle cx="200" cy="200" r="178" fill="#fff6d6"/><circle cx="200" cy="200" r="172" fill="url(#clk-fc)" stroke="#d99a2b" stroke-width="4"/>';
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r = 163, big = i % 5 === 0; if (!big) svgN += `<circle cx="${(200 + r * Math.sin(a)).toFixed(1)}" cy="${(200 - r * Math.cos(a)).toFixed(1)}" r="2.4" fill="#7aa7c7"/>`; }
  for (let n = 1; n <= 12; n++) {
    const a = n * 30 * Math.PI / 180, x = (200 + 128 * Math.sin(a)).toFixed(1), y = (200 - 128 * Math.cos(a)).toFixed(1);
    svgN += `<g class="num" data-n="${n}" id="clk-n${n}"><circle cx="${x}" cy="${y}" r="29" fill="${COL[n]}" stroke="#fff" stroke-width="5" filter="url(#clk-sh)"/>` +
      `<text x="${x}" y="${(+y + 13).toFixed(1)}" text-anchor="middle" font-family="system-ui,Arial" font-weight="900" font-size="${n > 9 ? 33 : 38}" fill="#fff" stroke="#0004" stroke-width="1.5" paint-order="stroke">${n}</text></g>`;
  }
  svgN += '<g id="clk-hm"><path d="M200 214 L193 120 Q200 96 207 120 L200 214Z" fill="#1e88e5" stroke="#fff" stroke-width="4" stroke-linejoin="round" filter="url(#clk-sh)"/></g>' +
    '<g id="clk-hh"><path d="M200 214 L188 148 Q200 112 212 148 Z" fill="#ff3b3b" stroke="#fff" stroke-width="5" stroke-linejoin="round" filter="url(#clk-sh)"/><circle cx="200" cy="124" r="13" fill="#ff3b3b" stroke="#fff" stroke-width="4"/></g>' +
    '<circle cx="200" cy="200" r="15" fill="#ffd93b" stroke="#b8741f" stroke-width="5"/></svg>';
  q('#clk-face').innerHTML = svgN;
  const svg = q('#clk-face svg'), gH = q('#clk-hh'), gM = q('#clk-hm');

  /* --- État --- */
  let H = 3, M = 0, half = 0, mode = 'explore', Z = null, tries = 0, count = 0, lock = false;
  let gen = 0; const later = (fn, ms) => { const g = gen; setTimeout(() => { if (g === gen) fn(); }, ms); };
  let aH = 90, aM = 0, tH = 90, tM = 0, raf = 0;
  const hAng = () => (H % 12) * 30 + (M ? 15 : 0), mAng = () => (M ? 180 : 0);
  const fmt = (h, m) => h + ':' + (m ? '30' : '00');
  const words = (h, m) => (h === 1 ? 'une heure' : WORD[h] + ' heures') + (m ? ' et demie' : '');
  const mute = () => S.set && S.set.mute;
  const speak = t => { (window.__spk = window.__spk || []).push(t); tts(t, 'fr-FR'); };
  const diff = (a, b) => ((b - a + 540) % 360) - 180;
  function loop() {
    const dh = diff(aH, tH), dm = diff(aM, tM);
    aH += dh * .22; aM += dm * .22;
    if (Math.abs(dh) < .2 && Math.abs(dm) < .2) { aH = tH; aM = tM; raf = 0; } else raf = requestAnimationFrame(loop);
    gH.setAttribute('transform', 'rotate(' + aH + ' 200 200)'); gM.setAttribute('transform', 'rotate(' + aM + ' 200 200)');
  }
  function setClock(h, m, jump) {
    H = h; M = m;
    const nh = hAng(), nm = mAng();
    tH = aH + diff(aH, nh); tM = aM + diff(aM, nm);
    if (jump) { aH = tH; aM = tM; }
    if (!raf) raf = requestAnimationFrame(loop);
    scr.querySelectorAll('g.num').forEach(g => g.classList.remove('hl'));
  }
  function showTime(hide) {
    q('#clk-digi').textContent = hide ? '?:??' : fmt(H, M);
    q('#clk-word').textContent = hide ? '' : 'Il est ' + words(H, M);
  }
  const hl = n => { const g = q('#clk-n' + n); if (g) g.classList.add('hl'); };

  /* --- Glisser la petite aiguille rouge (ou toucher un chiffre) --- */
  function ptr(e) {
    const r = svg.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * .05) return null;
    let a = Math.atan2(dx, -dy) * 180 / Math.PI; if (a < 0) a += 360;
    const h = Math.round((half ? a - 15 : a) / 30) % 12; return h === 0 ? 12 : h;
  }
  let drag = false;
  svg.addEventListener('pointerdown', e => {
    if (mode === 'quiz' || lock) return;
    const n = e.target.closest && e.target.closest('.num');
    if (n) { const h = +n.dataset.n; setClock(h, half ? 30 : 0); showTime(false); afterSet(); return; }
    drag = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} mv(e);
  });
  function mv(e) { const h = ptr(e); if (h && h !== H) { setClock(h, half ? 30 : 0, false); showTime(mode === 'set' && false); } }
  svg.addEventListener('pointermove', e => { if (drag) mv(e); });
  const up = () => { if (!drag) return; drag = false; afterSet(); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

  function afterSet() {
    if (mode === 'explore') { showTime(false); speak('Il est ' + words(H, M)); hl(H); }
    else if (mode === 'set') checkSet();
  }

  /* --- Mode « Mets l’heure » --- */
  function newSet() {
    lock = false; tries = 0;
    let h; do { h = 1 + Math.floor(Math.random() * 12); } while (Z && h === Z.h);
    const m = half ? (Math.random() < .5 ? 30 : 0) : 0; Z = { h, m };
    let s; do { s = 1 + Math.floor(Math.random() * 12); } while (s === h);
    setClock(s, 0, false); M = m; setClock(s, m, false);
    q('#clk-ask').hidden = false; q('#clk-ask').innerHTML = '<button class="say" aria-label="Écouter">🔊</button><span>Mets l’horloge sur <b style="color:' + COL[h] + '">' + fmt(h, m) + '</b></span>';
    q('#clk-ask .say').onclick = () => speak('Mets l’horloge sur ' + words(Z.h, Z.m));
    q('#clk-digi').textContent = fmt(h, m); q('#clk-word').textContent = '';
    speak('Mets l’horloge sur ' + words(h, m));
  }
  function checkSet() {
    if (!Z || lock) return;
    if (H === Z.h && M === Z.m) { lock = true; good('Bravo ! Il est ' + words(H, M)); later(() => { if (mode === 'set') { count++; if (count >= 5) endRound(); else newSet(); } }, 2300); return; }
    tries++;
    if (tries >= 2) { lock = true; speak('Regarde, c’est ici !'); hl(Z.h); setClock(Z.h, Z.m, false); later(() => { if (mode === 'set') newSet(); }, 3200); }
    else { speak('Presque ! Cherche le chiffre ' + Z.h); hl(Z.h); }
  }

  /* --- Mode « Quelle heure est-il ? » --- */
  function newQuiz() {
    lock = false; tries = 0;
    let h; do { h = 1 + Math.floor(Math.random() * 12); } while (Z && h === Z.h);
    const m = half ? (Math.random() < .5 ? 30 : 0) : 0; Z = { h, m };
    setClock(h, m, false); showTime(true);
    const good = fmt(h, m), opts = new Set([good]);
    if (m) opts.add(fmt(h, 0));
    while (opts.size < 3) { const oh = 1 + Math.floor(Math.random() * 12); opts.add(fmt(oh, half ? (Math.random() < .5 ? 30 : 0) : 0)); }
    const arr = [...opts].sort(() => Math.random() - .5);
    const ch = q('#clk-ch'); ch.hidden = false; ch.innerHTML = '';
    arr.forEach(l => { const b = document.createElement('button'); b.textContent = l; b.onclick = () => ans(b, l === good); ch.appendChild(b); });
    q('#clk-ask').hidden = false; q('#clk-ask').innerHTML = '<button class="say" aria-label="Écouter">🔊</button><span>Quelle heure est-il ?</span>';
    q('#clk-ask .say').onclick = () => speak('Quelle heure est-il ?');
    speak('Quelle heure est-il ?');
  }
  function ans(b, ok) {
    if (lock) return;
    if (ok) {
      lock = true; b.classList.add('ok'); showTime(false); good('Bravo ! Il est ' + words(Z.h, Z.m));
      later(() => { if (mode === 'quiz') { count++; if (count >= 5) endRound(); else newQuiz(); } }, 2300);
    } else {
      b.classList.add('bad'); b.disabled = true; tries++;
      if (tries >= 2) {
        lock = true; speak('C’est ' + words(Z.h, Z.m)); hl(Z.h);
        scr.querySelectorAll('#clk-ch button').forEach(x => { if (x.textContent === fmt(Z.h, Z.m)) x.classList.add('ok'); }); showTime(false);
        later(() => { if (mode === 'quiz') newQuiz(); }, 3600);
      } else speak('Regarde bien les aiguilles. Essaie encore !');
    }
  }
  function good(t) { S.stars++; save(); speak(t); try { const m = $('#mous'); } catch (e) {} }
  function endRound() {
    lock = true; q('#clk-ask').hidden = false; q('#clk-ask').textContent = '🎉 Bravo champion ! 5 étoiles !'; q('#clk-ch').hidden = true;
    speak('Bravo, super Zakaria ! Tu sais lire l’heure !');
    later(() => setMode('explore'), 3500);
  }

  /* --- Modes --- */
  function setMode(m) {
    gen++; mode = m; count = 0; lock = false; Z = null; drag = false;
    scr.querySelectorAll('#clk-modes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    q('#clk-ask').hidden = true; q('#clk-ch').hidden = true;
    if (m === 'explore') { setClock(H, half ? 30 : 0, false); showTime(false); speak('Touche un chiffre, ou tourne la petite aiguille rouge !'); }
    if (m === 'quiz') newQuiz();
    if (m === 'set') newSet();
  }
  scr.querySelectorAll('#clk-modes button').forEach(b => b.onclick = () => setMode(b.dataset.m));
  scr.querySelectorAll('#clk-lvl button').forEach(b => b.onclick = () => {
    half = +b.dataset.l; scr.querySelectorAll('#clk-lvl button').forEach(x => x.classList.toggle('on', x === b));
    if (mode === 'explore') { setClock(H, half ? 30 : 0, false); showTime(false); speak(half ? 'Maintenant, les demi-heures !' : 'Maintenant, les heures pile !'); } else setMode(mode);
  });

  function openClock(back) { show('clock', back); H = 3; M = 0; half = 0; scr.querySelectorAll('#clk-lvl button').forEach(x => x.classList.toggle('on', x.dataset.l === '0')); setClock(3, 0, true); setMode('explore'); }

  /* --- Entrées de menu : Atelier + Mes univers --- */
  const menu = document.querySelector('#atelier .menu');
  if (menu) { const b = document.createElement('button'); b.style.gridColumn = '1/-1'; b.innerHTML = '<b>🕐</b>Horloge'; b.onclick = () => openClock('atelier'); menu.appendChild(b); }
  const ug = document.getElementById('ugrid');
  if (ug) { const b = document.createElement('button'); b.className = 'ucard'; b.innerHTML = '<div style="font-size:56px;padding:14px 0">🕐</div>Horloge'; b.onclick = () => openClock('univers'); ug.appendChild(b); }
  window.__openClock = openClock;
})();

// Chambre et studio vivants + dressing magique 3D (module ajouté, sans toucher au jeu existant)
(() => {
  const CSS = `
.magie{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}
.magie .tw{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe7a8 30%,#ffc86b55 55%,transparent 72%);mix-blend-mode:screen;animation:mgTw 2.4s ease-in-out infinite}
@keyframes mgTw{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.35)}}
.magie .glow{position:absolute;border-radius:50%;mix-blend-mode:screen;animation:mgGlow 3.2s ease-in-out infinite}
@keyframes mgGlow{0%,100%{opacity:.45;transform:translate(-50%,-50%) scale(.92)}50%{opacity:.95;transform:translate(-50%,-50%) scale(1.08)}}
.magie .ray{position:absolute;transform-origin:50% 0;mix-blend-mode:screen;background:linear-gradient(180deg,#fff3c8aa,#ffd99a33 55%,transparent);filter:blur(6px);animation:mgRay 6s ease-in-out infinite}
@keyframes mgRay{0%,100%{opacity:.35}50%{opacity:.75}}
.magie .note{position:absolute;font-size:var(--s,26px);color:#fff;text-shadow:0 0 10px #ff9ff0,0 0 18px #9fd8ff;animation:mgNote 3.6s ease-out forwards}
@keyframes mgNote{0%{opacity:0;transform:translate(0,0) rotate(-10deg) scale(.6)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx,20px),-120px) rotate(14deg) scale(1.1)}}
.magie .shim{position:absolute;overflow:hidden;border-radius:6px}
.magie .shim::after{content:"";position:absolute;top:0;bottom:0;width:35%;left:-40%;background:linear-gradient(100deg,transparent,#ffffff55,transparent);mix-blend-mode:screen;animation:mgShim 5s ease-in-out infinite}
@keyframes mgShim{0%{left:-40%}60%,100%{left:110%}}
.magie .dawn{position:absolute;inset:0;background:linear-gradient(180deg,#1a0d3acc,#2a1550aa);transition:opacity 2.6s ease}
.magie .sflash{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;font-size:30px;line-height:10px;text-align:center;transition:left 1.3s cubic-bezier(.45,0,.3,1),top 1.3s cubic-bezier(.45,-.4,.3,1);filter:drop-shadow(0 0 10px #ffe27a) drop-shadow(0 0 22px #ff9ff0)}
.magie .ring{position:absolute;width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:50%;border:4px solid #ffe7a0;box-shadow:0 0 30px #ffd76b,inset 0 0 30px #ff9ff0;animation:mgRing 1.4s ease-out forwards}
@keyframes mgRing{0%{opacity:1;transform:scale(.2)}100%{opacity:0;transform:scale(1.4)}}
.magie .burst{position:absolute;font-size:22px;animation:mgBurst 1.1s ease-out forwards}
@keyframes mgBurst{0%{opacity:1;transform:translate(0,0) scale(.6)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.2)}}
.mg-dress{position:fixed;inset:0;z-index:2147483001;background:#2a1a4a}
.mg-dress iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.mg-dress .x{position:absolute;right:10px;top:64px;z-index:2;width:46px;height:46px;border-radius:50%;border:2px solid #fff;background:#ffc928;color:#222;font-size:20px;font-weight:800}
.mg-dress .old{position:absolute;left:10px;top:64px;z-index:2;border-radius:22px;border:2px solid #fff;background:#a56be0;color:#fff;font-weight:800;font-size:14px;padding:9px 12px}
.mg-p3d{position:fixed;right:14px;bottom:96px;z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 16px;border-radius:22px;border:3px solid #fff;background:linear-gradient(135deg,#43c6e8,#a56be0);color:#fff;font-size:22px;box-shadow:0 6px 22px #0005;animation:mgp 2.2s ease-in-out infinite}.mg-p3d b{font-size:16px}.mg-p3d small{font-size:12px;opacity:.9}@keyframes mgp{50%{transform:scale(1.07)}}
@media (prefers-reduced-motion:reduce){.magie *{animation:none!important;transition:none!important}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);

  const G = () => window.__game;
  let cur = null, layer = null, timers = [], noteT = 0;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const el = (cls, css, txt) => { const d = document.createElement('div'); d.className = cls; if (css) Object.assign(d.style, css); if (txt) d.textContent = txt; layer.append(d); return d; };
  const pct = (v) => (v * 100).toFixed(2) + '%';

  function cleanup() { timers.forEach(clearTimeout); timers = []; clearInterval(noteT); if (layer) layer.remove(); layer = null; const pb = document.querySelector('.mg-p3d'); if (pb) pb.remove(); }
  function check() {
    const g = G(); if (!g) return; const sc = g.scene;
    if (sc === cur && (!layer || layer.isConnected)) return;
    cleanup(); cur = sc;
    if (sc === 'chambre' || sc === 'studio') later(700, () => mount(sc));
    if (sc === 'plage') later(500, () => { if (document.querySelector('.mg-p3d')) return; const b = document.createElement('button'); b.className = 'mg-p3d'; b.innerHTML = '🏖️ <b>Plage 3D</b><small>Les 7 perles</small>'; b.onclick = openPlage3d; document.body.append(b); });
  }
  setInterval(check, 500);

  function twinkleLine(x0, y0, x1, y1, n, sag) { for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag; el('tw', { left: pct(x), top: pct(y), animationDelay: (Math.random() * 2.4).toFixed(2) + 's' }); } }
  function glow(x, y, w, color) { el('glow', { left: pct(x), top: pct(y), width: pct(w), aspectRatio: '1', background: `radial-gradient(circle,${color} 0,${color}55 35%,transparent 70%)`, animationDelay: (Math.random() * 3).toFixed(2) + 's' }); }

  function mount(sc) {
    const w = document.querySelector('#stage .world'); if (!w || G().scene !== sc) return;
    layer = document.createElement('div'); layer.className = 'magie'; w.insertBefore(layer, w.querySelector('.hotspots'));
    if (sc === 'chambre') {
      twinkleLine(0.17, 0.305, 0.40, 0.30, 12, 0.012);   // guirlande sous le lit
      twinkleLine(0.19, 0.03, 0.47, 0.03, 10, 0.03);     // guirlande du plafond (gauche)
      twinkleLine(0.47, 0.03, 0.93, 0.04, 14, 0.035);    // guirlande du plafond (droite)
      glow(0.285, 0.375, 0.06, '#ffc86b');                // lanterne
      glow(0.695, 0.33, 0.07, '#ffe2b0');                 // lampe coquillage
      glow(0.61, 0.17, 0.16, '#fff1d6');                  // miroir lumineux
      for (let i = 0; i < 4; i++) el('ray', { left: pct(0.80 + i * 0.03), top: '12%', width: pct(0.05), height: '78%', transform: `rotate(${28 + i * 5}deg)`, animationDelay: i * 1.3 + 's' });
    } else {
      [[0.19, 0.10], [0.235, 0.17], [0.275, 0.18], [0.31, 0.06], [0.465, 0.03], [0.41, 0.16], [0.555, 0.14], [0.655, 0.13], [0.70, 0.03], [0.64, 0.42]].forEach(([x, y]) => glow(x, y, 0.05, '#ffe27a'));
      glow(0.315, 0.37, 0.05, '#ffd28a'); glow(0.36, 0.39, 0.045, '#ffd28a'); glow(0.69, 0.47, 0.05, '#ffe6a0');
      el('shim', { left: '33%', top: '12%', width: '30%', height: '26%' });
      twinkleLine(0.36, 0.43, 0.70, 0.44, 12, 0.01);      // petites lumières de la scène
      noteT = setInterval(() => { if (!layer) return; const n = el('note', { left: pct(0.36 + Math.random() * 0.25), top: pct(0.30 + Math.random() * 0.06) }, ['♪', '♫', '♬', '♩'][Math.random() * 4 | 0]); n.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); n.style.setProperty('--s', (20 + Math.random() * 16) + 'px'); setTimeout(() => n.remove(), 3700); }, 900);
    }
    const key = 'hajar-magie-' + sc;
    let seen = false; try { seen = sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch (e) {}
    if (!seen) intro(sc);
  }

  function hsPos(id) { const b = document.querySelector(`#stage .hotspots [data-id="${id}"]`); if (!b) return null; return { x: parseFloat(b.style.left), y: parseFloat(b.style.top) }; }
  function burst(x, y) { el('ring', { left: x + 'px', top: y + 'px' }); for (let i = 0; i < 10; i++) { const s = el('burst', { left: x + 'px', top: y + 'px' }, ['✨', '⭐', '💖'][i % 3]); s.style.setProperty('--dx', (Math.random() - 0.5) * 220 + 'px'); s.style.setProperty('--dy', (Math.random() - 0.5) * 220 + 'px'); setTimeout(() => s.remove(), 1200); } }
  let voice = null;
  function say(n) { try { if (voice) voice.pause(); voice = new Audio('dressing/voix/v' + n + '.mp3'); if (window.__hushPapa) try { window.__hushPapa(); } catch (e) {} voice.play().catch(() => {}); } catch (e) {} }

  function intro(sc) {
    const R = G().room; const W = layer.offsetWidth, H = layer.offsetHeight; if (!R || !W) return;
    if (sc === 'chambre') {
      const dawn = el('dawn'); later(80, () => { dawn.style.opacity = '0'; }); later(2800, () => dawn.remove());
      later(1400, () => { try { const m = R.mpos; R.moveTo(Math.min(0.88, m.x + 0.07), m.y, () => { try { R.petMimi(); } catch (e) {} }); } catch (e) {} });
      later(4200, () => { say(0); try { R.hsay('Coucou Papa ! Bienvenue dans ma chambre !', 5200); } catch (e) {} });
      const path = ['ch-dressing', 'ch-diplomes', 'ch-doudous'].map(hsPos).filter(Boolean);
      const start = { x: 0.22 * W, y: 0.53 * H }; // le coffre rose
      later(6200, () => fly(start, path, 0));
    } else {
      later(900, () => { say(1); try { R.hsay('Bienvenue dans mon studio des merveilles !', 5200); } catch (e) {} });
      const path = ['st-chevalet', 'st-scene', 'st-chorale', 'st-squishies'].map(hsPos).filter(Boolean);
      const start = { x: 0.63 * W, y: 0.40 * H };
      later(2600, () => fly(start, path, 0));
    }
  }
  function fly(from, path, i) {
    if (!layer) return; const s = el('sflash', { left: from.x + 'px', top: from.y + 'px' }, '⭐'); burst(from.x, from.y);
    const step = (k) => { if (!layer || k >= path.length) { setTimeout(() => s.remove(), 300); return; } requestAnimationFrame(() => { s.style.left = path[k].x + 'px'; s.style.top = path[k].y + 'px'; }); later(1350, () => { burst(path[k].x, path[k].y); later(450, () => step(k + 1)); }); };
    later(300, () => step(i));
  }

  // ---------- dressing magique 3D à la place du panneau ----------
  function openDressing() {
    const o = document.createElement('div'); o.className = 'mg-dress';
    const f = document.createElement('iframe'); f.src = 'dressing/index.html?v=1'; f.allow = 'autoplay';
    const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Fermer');
    const old = document.createElement('button'); old.className = 'old'; old.textContent = '🌦️ Activités du dressing';
    const close = () => { try { f.contentWindow.document.querySelectorAll('audio').forEach((a) => a.pause()); } catch (e) {} o.remove(); };
    x.onclick = close; old.onclick = () => { close(); try { G().openPanel('chambre-dressing'); } catch (e) {} };
    o.append(f, x, old); document.body.append(o);
  }
  function openPlage3d() {
    const o = document.createElement('div'); o.className = 'mg-dress';
    const f = document.createElement('iframe'); f.src = 'plage3d/index.html?v=1'; f.allow = 'autoplay';
    const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Fermer');
    x.onclick = () => { f.src = 'about:blank'; o.remove(); };
    o.append(f, x); document.body.append(o);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#stage .hotspots [data-id="ch-dressing"]'); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault(); openDressing();
  }, true);
  window.__magie = { openDressing, openPlage3d, mount: () => { cur = null; check(); } };
})();

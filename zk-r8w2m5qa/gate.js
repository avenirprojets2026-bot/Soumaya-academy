/* Verrou parent : code 2025 pour ouvrir le jeu (retenu sur l'appareil) */
(function () {
  var K = 'zk-acces', OK = '2025';
  try { if (localStorage.getItem(K) === 'ok') return; } catch (e) {}
  var st = document.createElement('style');
  st.textContent = '#zkgate{position:fixed;inset:0;z-index:2147483647;background:radial-gradient(circle at 30% 10%,#1e88e5,#0b3c8c 60%,#071f4a);color:#fff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}' +
    '#zkgate h1{margin:0;font-size:28px}#zkgate p{margin:0;opacity:.9}#zkpts{display:flex;gap:14px}#zkpts i{width:20px;height:20px;border-radius:50%;border:3px solid #fff;display:block}#zkpts i.on{background:#ffc928;border-color:#ffc928}' +
    '#zkclav{display:grid;grid-template-columns:repeat(3,76px);gap:12px}#zkclav button{height:76px;border-radius:50%;border:0;font-size:30px;font-weight:800;background:#ffffff2e;color:#fff}#zkerr{min-height:24px;color:#ffd0d0;font-weight:700}';
  document.head.appendChild(st);
  var g = document.createElement('div'); g.id = 'zkgate';
  g.innerHTML = '<h1>🦁 Zakaria Academy</h1><p>Code secret des parents</p><div id="zkpts"><i></i><i></i><i></i><i></i></div><div id="zkclav"></div><div id="zkerr"></div>';
  var s = '';
  function pts() { [].forEach.call(g.querySelectorAll('#zkpts i'), function (e, i) { e.classList.toggle('on', i < s.length); }); }
  function mount() {
    document.body.appendChild(g);
    ['1','2','3','4','5','6','7','8','9','⌫','0','✔'].forEach(function (t) {
      var b = document.createElement('button'); b.textContent = t;
      b.onclick = function () {
        if (t === '⌫') s = s.slice(0, -1); else if (t !== '✔' && s.length < 4) s += t;
        pts();
        if (s.length === 4) {
          if (s === OK) { try { localStorage.setItem(K, 'ok'); } catch (e) {} g.remove(); }
          else { g.querySelector('#zkerr').textContent = 'Ce n’est pas le bon code 🙂'; s = ''; setTimeout(pts, 300); }
        }
      };
      g.querySelector('#zkclav').appendChild(b);
    });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();

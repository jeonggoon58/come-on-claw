'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function') return;
  const baseUI = P.initUI;
  P.initUI = function (G) {
    const r = baseUI(G);
    if (r === false) return r;
    const { view, stage } = G, cv = document.getElementById('game');
    const EL0 = view.el0;
    const btn = document.createElement('button');
    btn.id = 'btnFront'; btn.type = 'button'; btn.textContent = P.T('정면으로'); btn.hidden = true;
    stage.appendChild(btn);
    const front = () => { view.target = 0; view.elTarget = EL0; };
    G.toggleView = front;
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); front(); });
    btn.addEventListener('click', front);

    let id = null, x = 0, y = 0;
    cv.addEventListener('pointerdown', (e) => {
      if (id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;   // 두 번째 손가락은 무시한다(확대 없음)
      e.preventDefault();
      id = e.pointerId; x = e.clientX; y = e.clientY;
      try { cv.setPointerCapture(id); } catch (err) { /* 무시 */ }
    });
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const k = 2.2 / Math.max(cv.clientWidth, 200);     // 화면 폭만큼 끌면 한쪽 끝에서 다른 쪽 끝까지쯤
      view.target = G.clamp(view.target - (e.clientX - x) * k, -view.azMax, view.azMax);
      view.elTarget = G.clamp(view.elTarget + (e.clientY - y) * k * 0.5, view.elMin, view.elMax);
      x = e.clientX; y = e.clientY;
    });
    const end = (e) => { if (e.pointerId === id) id = null; };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, end);

    const base = G.refreshUI;
    G.refreshUI = function () {
      base();
      const off = Math.abs(view.target) > 0.35;
      if (btn.hidden === off) btn.hidden = !off;
    };
    return r;
  };
})();

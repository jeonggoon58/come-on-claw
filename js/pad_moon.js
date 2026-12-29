'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const PAD = P.PAD = { step: 0.5, fast: 6, slow: 3, wait: 0.26, most: 1.5, slide: 0.11 };      // cm, cm/초, cm/초, 초, 몰아 누를 때 쌓이는 최대 cm, 조이스틱으로 넘어가는 거리(고리 지름의 몇 배)
  P.padCore = function () {
    let dx = 0, dy = 0, left = 0, held = false, t = 0;
    return {
      press(x, y) { if (x !== dx || y !== dy) left = 0; dx = x; dy = y; left = Math.min(left + PAD.step, PAD.most); held = true; t = 0; },
      turn(x, y) { if (held && (x !== dx || y !== dy)) this.press(x, y); },
      lift() { held = false; },
      stop() { held = false; left = 0; },
      get on() { return held || left > 0; },
      take(dt) {
        if (held) t += dt;
        let v = 0;
        if (left > 1e-6) { v = Math.min(PAD.fast, left / dt); left -= v * dt; if (left < 1e-6) left = 0; }
        else if (held && t > PAD.wait) v = PAD.slow;
        return { x: dx * v, y: dy * v };
      },
    };
  };
  if (typeof P.initInput !== 'function') return;      // 점검 화면(grip_test.html)은 셈만 쓴다
  const base = P.initInput;
  P.initInput = function (G) {
    const r = base(G), box = document.getElementById('controls');
    if (!box || !G.stickEl || !G.holdStick) return r;
    const s = G.state, core = P.padCore(), inp = G.inp, T = P.T, stick = G.stickEl, wheel = document.createElement('div'), el = document.createElement('div');
    G.stickThrow = 0.48; G.knobThrow = 0.52;      // 손가락이 움직이는 거리는 고리가 없던 때와 같게(시안 47px)
    wheel.id = 'wheel'; el.id = 'pad'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', T('조금씩 옮기기'));
    const DIR = [['pu', 0, -1, T('위')], ['pr', 1, 0, T('오른쪽')], ['pd', 0, 1, T('아래')], ['pl', -1, 0, T('왼쪽')]];
    el.innerHTML = DIR.map((d) => '<button type="button" class="' + d[0] + '" aria-label="' + d[3] + '"><svg viewBox="0 0 200 200" aria-hidden="true"><path class="sg" d="M37.800 32.200A92 92 0 0 1 162.200 32.200L140.500 55.500A60.200 60.200 0 0 0 59.500 55.500Z"/><path class="ch" d="M86 26l14-13 14 13"/></svg></button>').join('');
    stick.parentNode.insertBefore(wheel, stick); wheel.append(stick, el);
    const keys = [...el.children];
    const may = () => (s.phase === 'idle' || (!s.held && (s.phase === 'rise' || s.phase === 'return'))) && !s.dex && !s.paused && !(s.guard > 0);
    let id = null, x0 = 0, y0 = 0;
    const lit = (k) => keys.forEach((b, i) => b.classList.toggle('on', i === k));
    const dirOf = (e) => { const b = el.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; return Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0; };
    const hit = (k) => { if (!may()) return; core.press(DIR[k][1], DIR[k][2]); if (G.onNudge) G.onNudge(); };
    const end = (e) => { if (e && e.pointerId !== id) return; id = null; core.lift(); lit(-1); };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (id !== null || G.stick.id !== null) return;      // 조이스틱을 쥔 채 닿은 다른 손가락은 받지 않는다
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { el.setPointerCapture(id); } catch (err) { /* 무시 */ }
      const k = dirOf(e); lit(k); hit(k);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id || Math.hypot(e.clientX - x0, e.clientY - y0) < el.offsetWidth * PAD.slide) return;
      id = null; core.stop(); lit(-1); G.holdStick(e);      // 밀기 시작했다: 여기서부터는 조이스틱
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, end);
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    keys.forEach((b, k) => b.addEventListener('click', (e) => { if (e.detail === 0) { hit(k); core.lift(); } }));      // 키보드로 누른 것만(손가락은 위에서 받았다)
    const halt = () => { id = null; core.stop(); lit(-1); };
    for (const ev of ['blur', 'pagehide', 'orientationchange']) window.addEventListener(ev, halt);
    document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); });

    const read = G.readInput, clear = G.clearInput;
    G.readInput = function () {
      read();
      if (inp.x || inp.y) { core.stop(); return; }      // 조이스틱을 밀고 있으면 조이스틱이 이긴다
      if (!core.on) return;
      const v = core.take(G.STEP);
      inp.x = v.x / G.CFG.railSpeed; inp.y = v.y / G.CFG.railSpeed;
    };
    G.clearInput = function () { clear(); core.stop(); };
    return r;
  };
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const SEC = 30, CAP = 0.25;      // CAP: 폰이 잠들었다 깨도 시간을 한꺼번에 먹지 않게, 한 장면에 이만큼까지만 센다

  P.clockCore = function (sec) {
    let left = sec, done = false;
    return {
      get left() { return left; },
      reset() { left = sec; done = false; },
      step(dt, may, grab) {
        if (!may || done) return false;
        left = Math.max(left - Math.min(Math.max(dt, 0), CAP), 0);
        if (left > 1e-6) return false;
        left = 0; done = true;
        if (grab()) return true;
        done = false; return false;
      },
    };
  };
  P.clockMay = (s, playing, hidden) => !!playing && !hidden && s.phase === 'idle' && !s.paused && !s.dex && !(s.guard > 0) && !(s.queue > 0);

  P.initClock = function (G) {
    const btn = typeof document !== 'undefined' && document.getElementById('btnGrab');
    if (!btn) return null;
    const s = G.state, T = P.T, KEY = 'pocketCrane.clock';
    const q = +(/[?&]clock=(\d+)/.exec(location.search) || [])[1], sec = q >= 1 ? q : SEC, core = P.clockCore(sec);
    const ring = document.createElement('i'), num = document.createElement('b'), rot = document.getElementById('rotate');
    ring.id = 'ckRing'; num.id = 'ckNum'; num.setAttribute('role', 'timer'); ring.hidden = num.hidden = true;
    btn.parentNode.append(ring, num);
    const css = document.createElement('style');      // 고리는 버튼 받침 안에만 그려서 게이지·화살표 단추를 가리지 않는다
    css.textContent = '#ckRing{position:absolute;left:calc(-3*var(--p,1px));top:calc(-3*var(--p,1px));right:calc(-3*var(--p,1px));bottom:calc(-3*var(--p,1px));border-radius:50%;pointer-events:none;' +
        'background:conic-gradient(rgba(56,32,74,.55) calc((1 - var(--ck,1))*1turn),#ffbf1f 0);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - 7.5*var(--p,1px)),#000 calc(101% - 7.5*var(--p,1px)));mask:radial-gradient(closest-side,transparent calc(100% - 7.5*var(--p,1px)),#000 calc(101% - 7.5*var(--p,1px)))}' +
      '#ckNum{position:absolute;z-index:2;left:calc(-2*var(--p,1px));top:calc(-2*var(--p,1px));min-width:calc(30*var(--p,1px));height:calc(30*var(--p,1px));box-sizing:border-box;padding:0 calc(4*var(--p,1px));border-radius:99px;pointer-events:none;' +
        'background:#38204a;color:#fff;box-shadow:0 0 0 calc(2*var(--p,1px)) #fff6e8,0 calc(3*var(--p,1px)) calc(5*var(--p,1px)) rgba(40,10,50,.5);font:400 var(--f4,13px)/calc(30*var(--p,1px)) var(--jua,sans-serif);text-align:center;font-variant-numeric:tabular-nums}' +
      '#ckRing.hot{background:conic-gradient(rgba(56,32,74,.55) calc((1 - var(--ck,1))*1turn),#ff2f45 0)}#ckNum.hot{background:#e01b3c}' +
      '#ckRing.still{opacity:.3}#ckRing[hidden],#ckNum[hidden]{display:none}';
    document.head.appendChild(css);

    let last = performance.now(), drawn = 0, shown = 0, state = '', told = false, up = false;
    try { told = localStorage.getItem(KEY) === '1'; } catch (e) { /* 이 화면에서만 */ }
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    const grab = () => {
      up = true;      // 쉬는 자리(출구 위)에서도 내려간다(round_moon.js 가 본다)
      try { G.tryGrab(); } finally { up = false; }
      if (s.phase !== 'drop') return false;
      G.toast(T('시간 끝'));
      return true;
    };
    function set(v) {
      if (v === state) return;
      state = v;
      ring.hidden = !v; num.hidden = v !== 'run';
      ring.classList.toggle('still', v === 'still');
    }
    return {
      get up() { return up; },
      get left() { return core.left; },
      reset() { core.reset(); shown = 0; drawn = 0; },
      tick(playing, tries, lesson) {
        const now = performance.now(), dt = (now - last) / 1000; last = now;
        const on = playing && !lesson && !G.autoTest && !P.autoTest && (tries > 0 || s.phase !== 'idle');
        if (!on) { set(''); return; }
        const may = tries > 0 && P.clockMay(s, true, document.hidden || !!(G.renderer && G.renderer.getContext().isContextLost()) || !!(rot && rot.offsetHeight) || !!document.querySelector('.py-ov'));
        core.step(dt, may, grab);
        set(may && s.phase === 'idle' ? 'run' : 'still');
        const n = Math.ceil(core.left - 1e-6);
        if (now - drawn >= 100 || !drawn) { drawn = now; ring.style.setProperty('--ck', (core.left / sec).toFixed(3)); }
        if (n !== shown) {
          const beat = shown && n < shown;
          shown = n; num.textContent = n; num.setAttribute('aria-label', T('남은 시간 {n}초', { n }));
          ring.classList.toggle('hot', n <= 10); num.classList.toggle('hot', n <= 10);
          if (beat && may && n <= 10 && n > 0 && num.animate && !(calm && calm.matches)) num.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' });
          if (beat && may && n <= 5 && n > 0 && G.tock) G.tock();
        }
        if (!told && state === 'run' && !(s.toastT > 0)) {
          told = true; G.toast(T('제한 시간 {n}초', { n: sec })); s.toastT = 2.5;
          try { localStorage.setItem(KEY, '1'); } catch (e) { /* 다음에 또 보인다 */ }
        }
      },
      kill() { set(''); },
    };
  };
})();

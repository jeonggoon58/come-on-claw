'use strict';
(function () {
  const P = window.PC, RATE = 32000, TAU = Math.PI * 2;
  if (!P) return;
  const mk = (sec) => new Float32Array(Math.ceil(sec * RATE));
  const noise = (seed) => { let s = seed; return () => { s = s * 16807 % 2147483647; return s / 1073741823.5 - 1; }; };
  function ring(o, at, f0, amp, n, a, f1, bend) {
    const i0 = Math.floor(at * RATE), m = Math.min(o.length - i0, Math.floor(n * RATE)); let ph = 0;
    for (let i = 0; i < m; i++) {
      const t = i / RATE, f = f1 ? f1 + (f0 - f1) * Math.exp(-t / (bend || 0.03)) : f0;
      ph += TAU * f / RATE;
      o[i0 + i] += amp * Math.min(t / (a || 0.002), 1) * Math.exp(-5 * t / n) * Math.min((n - t) / 0.004, 1) * Math.sin(ph);
    }
  }
  function hiss(o, at, n, amp, lo, hi, shape, seed) {
    const r = noise(seed || 9), i0 = Math.floor(at * RATE), m = Math.min(o.length - i0, Math.floor(n * RATE)); let x = 0, y = 0;
    for (let i = 0; i < m; i++) { const t = i / m, v = r(); x += (v - x) * (typeof hi === 'function' ? hi(t) : hi); y += (x - y) * lo; o[i0 + i] += amp * shape(t) * (x - y); }
  }
  const bump = (t) => Math.pow(Math.sin(Math.PI * Math.min(t, 1)), 1.4), fall = (t) => Math.min(t / 0.06, 1) * Math.pow(1 - t, 2);
  const wood = (o, at, f, v, n) => { ring(o, at, f, 0.3 * v, n); ring(o, at, f * 3.93, 0.075 * v, n * 0.32, 0.001); ring(o, at, f * 9.2, 0.02 * v, 0.03, 0.001); };
  const bell = (o, at, f, v, n) => { ring(o, at, f, 0.2 * v, n); ring(o, at, f * 2.01, 0.07 * v, n * 0.7); ring(o, at, f * 3.02, 0.03 * v, n * 0.35, 0.001); };
  function cloth(o, at, n, amp, f0, f1, q, shape, seed, grain) {
    const r = noise(seed || 11), g = noise((seed || 11) + 77), i0 = Math.floor(at * RATE), m = Math.min(o.length - i0, Math.floor(n * RATE)); let lo = 0, bd = 0, k = 1, kt = 1, x = 0, y = 0;
    for (let i = 0; i < m; i++) {
      const t = i / m, f = 2 * Math.sin(Math.PI * Math.min(f0 * Math.pow(f1 / f0, t), RATE / 7) / RATE);
      if (grain && i % 210 === 0) kt = 1 - grain * (0.5 + 0.5 * g()); k += (kt - k) * 0.02;
      for (let j = 0; j < 2; j++) { lo += f * bd; bd += f * (r() * 0.5 - lo - (q || 1) * bd); }
      const c = 1 - Math.exp(-TAU * f0 * Math.pow(f1 / f0, t) * 1.15 / RATE); x += (bd - x) * c; y += (x - y) * c;      // 쉭 하는 높은 소리를 두 번 더 걸러 낮고 폭신하게
      o[i0 + i] += 3.4 * amp * shape(t) * y * k;
    }
  }
  const puff = (a) => (t) => Math.min(t / a, 1) * Math.pow(1 - t, 2.4) * (t < a ? t / a : 1);      // 부드럽게 차올랐다 가라앉는다
  const mell = (o, at, f, v, n) => { ring(o, at, f, 0.26 * v, n, 0.02); ring(o, at, f * 2, 0.045 * v, n * 0.6, 0.02); };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function wrap(sec, f) { const n = Math.floor(sec * RATE), big = new Float32Array(n * 2), o = new Float32Array(n); f(big); for (let i = 0; i < big.length; i++) o[i % n] += big[i]; return o; }

  const MAKE = {
    glide: () => { const S = 0.8, o = wrap(S, (b) => { for (let k = 0; k < 12; k++) { ring(b, k * S / 12, k % 2 ? 640 : 760, k % 3 ? 0.055 : 0.075, 0.05, 0.003); ring(b, k * S / 12, k % 2 ? 1490 : 1760, 0.016, 0.022, 0.002); } });
      for (let i = 0; i < o.length; i++) { const t = i / RATE; o[i] += (0.03 * Math.sin(TAU * 220 * t) + 0.034 * Math.sin(TAU * 440 * t) + 0.01 * Math.sin(TAU * 660 * t)) * (0.85 + 0.15 * Math.sin(TAU * 7.5 * t)); } return o; },
    reel: () => { const S = 0.6; return wrap(S, (b) => { for (let k = 0; k < 9; k++) { const at = k * S / 9; ring(b, at, 1180, k % 3 ? 0.06 : 0.09, 0.045, 0.002, 900, 0.012); ring(b, at, 2650, 0.014, 0.02, 0.001); ring(b, at, 470, 0.06, 0.06, 0.004); } }); },
    plush: () => { const o = mk(0.2); ring(o, 0, 520, 0.3, 0.16, 0.004, 210, 0.03); ring(o, 0, 900, 0.07, 0.07, 0.003, 420, 0.02); hiss(o, 0, 0.13, 0.5, 0.05, 0.22, fall, 21); return o; },
    knock: () => { const o = mk(0.16); wood(o, 0, 660, 0.75, 0.13); wood(o, 0.045, 880, 0.3, 0.09); return o; },
    snap: () => { const o = mk(0.3); [[0, 1568, 0.5], [0.03, 1865, 0.6], [0.06, 2349, 0.85]].forEach(([at, f, v]) => { ring(o, at, f, 0.11 * v, 0.16, 0.001); ring(o, at, f * 2.76, 0.02 * v, 0.05, 0.001); ring(o, at, 620, 0.13 * v, 0.05, 0.002); }); hiss(o, 0, 0.06, 0.09, 0.08, 0.3, fall, 5); return o; },
    grab: () => { const o = mk(0.6); cloth(o, 0, 0.24, 0.9, 980, 420, 0.9, puff(0.12), 23, 0.3); ring(o, 0, 430, 0.12, 0.15, 0.014, 290, 0.04); mell(o, 0.07, hz(76), 0.8, 0.3); mell(o, 0.19, hz(81), 0.95, 0.4); return o; },
    drop: () => { const o = mk(0.34); cloth(o, 0, 0.32, 0.8, 1300, 560, 0.9, bump, 31, 0.4); ring(o, 0.02, 560, 0.09, 0.2, 0.02, 360, 0.08); return o; },
    slip: () => { const o = mk(0.46); cloth(o, 0, 0.44, 0.9, 1700, 520, 0.8, bump, 13, 0.55); ring(o, 0.04, 700, 0.05, 0.32, 0.04, 400, 0.13); return o; },
    win: () => { const o = mk(1.25); [72, 76, 79, 84, 88].forEach((m, i) => { wood(o, i * 0.085, hz(m), 0.75, 0.42); bell(o, i * 0.085, hz(m + 12), 0.3 + i * 0.05, 0.4); }); [79, 84, 88].forEach((m) => bell(o, 0.44, hz(m), 0.5, 0.75)); [100, 103, 108, 112].forEach((m, i) => bell(o, 0.5 + i * 0.06, hz(m), 0.2, 0.3)); return o; },
    note: () => { const o = mk(0.5); wood(o, 0, 1000, 0.85, 0.42); bell(o, 0, 2000, 0.22, 0.34); return o; },

    poff: () => { const o = mk(0.22); cloth(o, 0, 0.2, 1, 900, 380, 1, puff(0.1), 41, 0.2); ring(o, 0, 440, 0.15, 0.13, 0.012, 270, 0.035); return o; },
    pomf: () => { const o = mk(0.42); cloth(o, 0, 0.26, 1, 760, 330, 1, puff(0.09), 43, 0.25); ring(o, 0, 400, 0.17, 0.17, 0.012, 240, 0.04); cloth(o, 0.19, 0.18, 0.34, 820, 420, 1, puff(0.2), 47, 0.2); return o; },
    squish: () => { const o = mk(0.44); cloth(o, 0, 0.42, 1, 560, 1250, 0.85, (t) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 1.3), 53, 0.6); ring(o, 0.03, 330, 0.07, 0.32, 0.08, 450, 0.2); return o; },
    tok: () => { const o = mk(0.09); wood(o, 0, 1180, 0.7, 0.07); ring(o, 0, 2850, 0.05, 0.035, 0.001); return o; },
    cord: () => { const o = mk(0.05); ring(o, 0, 2100, 0.14, 0.03, 0.001); ring(o, 0, 940, 0.16, 0.035, 0.001); return o; },
    twang: () => { const o = mk(0.3); let ph = 0; for (let i = 0; i < o.length; i++) { const t = i / RATE, f = 500 - 150 * Math.exp(-t / 0.035) + 60 * Math.exp(-t / 0.08) * Math.sin(TAU * 23 * t); ph += TAU * f / RATE; o[i] = Math.min(t / 0.008, 1) * Math.exp(-t / 0.07) * Math.min((0.3 - t) / 0.02, 1) * (Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph)); } return o; },
    cluck: () => { const o = mk(0.17); wood(o, 0, 620, 0.7, 0.09); wood(o, 0.035, 440, 0.8, 0.12); ring(o, 0.035, 1500, 0.035, 0.035, 0.001); return o; },
    cluckFull: () => { const o = mk(0.4); wood(o, 0, 520, 0.3, 0.1); cloth(o, 0.01, 0.26, 0.9, 820, 360, 1, puff(0.14), 59, 0.3); ring(o, 0.01, 420, 0.13, 0.17, 0.014, 280, 0.05); cloth(o, 0.2, 0.18, 0.3, 700, 420, 1, puff(0.25), 61, 0.2); return o; },
    ratch: () => { const o = mk(0.05); ring(o, 0, 620, 0.12, 0.04, 0.004); cloth(o, 0, 0.045, 0.7, 1300, 800, 1, puff(0.15), 17); return o; },

    tock: () => { const o = mk(0.07); wood(o, 0, 1320, 0.7, 0.06); return o; },

    tap: () => { const o = mk(0.16); ring(o, 0, 560, 0.3, 0.12, 0.003, 1080, 0.018); wood(o, 0.012, hz(88), 0.28, 0.12); return o; },                    // 단추: 뽁
    open: () => { const o = mk(0.34); ring(o, 0, 480, 0.2, 0.1, 0.004, 920, 0.03); wood(o, 0.03, hz(79), 0.5, 0.2); wood(o, 0.095, hz(84), 0.6, 0.24); bell(o, 0.095, hz(96), 0.18, 0.22); return o; },      // 창이 열린다: 두 음 위로
    back: () => { const o = mk(0.26); wood(o, 0, hz(83), 0.45, 0.16); wood(o, 0.06, hz(76), 0.55, 0.19); return o; },                                      // 닫기·뒤로: 두 음 아래로
    no: () => { const o = mk(0.28); wood(o, 0, hz(67), 0.7, 0.12); wood(o, 0.1, hz(67), 0.6, 0.16); ring(o, 0, 780, 0.05, 0.05, 0.002); ring(o, 0.1, 780, 0.05, 0.05, 0.002); return o; },      // 아직 안 돼요: 톡톡
    start: () => { const o = mk(0.8); [72, 76, 79, 84].forEach((m, i) => { wood(o, i * 0.07, hz(m), 0.7, 0.3); bell(o, i * 0.07, hz(m + 12), 0.22, 0.3); }); bell(o, 0.29, hz(91), 0.45, 0.48); bell(o, 0.29, hz(96), 0.3, 0.5); hiss(o, 0.02, 0.34, 0.12, 0.2, 0.6, bump, 3); return o; },      // 시작·성공
  };
  const LOOPS = { glide: 1, reel: 1 }, cache = {}, bank = new WeakMap();
  const PEAK = { glide: 0.2, reel: 0.2, tap: 0.3, back: 0.3, no: 0.3, tok: 0.22, tock: 0.22, cord: 0.18, twang: 0.16, cluck: 0.26, cluckFull: 0.32, ratch: 0.1, squish: 0.3 };
  function data(name) {
    if (cache[name]) return cache[name];
    const o = MAKE[name](); let top = 0;
    for (let i = 0; i < o.length; i++) top = Math.max(top, Math.abs(o[i]));
    const k = (PEAK[name] || 0.36) / (top || 1);
    for (let i = 0; i < o.length; i++) o[i] *= k;
    return cache[name] = o;
  }
  function buffer(ctx, name) {
    let m = bank.get(ctx); if (!m) bank.set(ctx, m = {});
    if (!m[name]) { const d = data(name), b = ctx.createBuffer(1, d.length, RATE); b.getChannelData(0).set(d); m[name] = b; }
    return m[name];
  }
  function play(ctx, to, name, o) {
    o = o || {};
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + 0.004 + (o.at || 0);
    src.buffer = buffer(ctx, name); src.playbackRate.value = o.rate || 1; g.gain.value = o.vol === undefined ? 1 : o.vol;
    src.connect(g); g.connect(to); src.start(t);
    return src;
  }
  function warm(list) { const L = list.slice(); (function next() { const n = L.shift(); if (!n) return; try { data(n); } catch (e) { return; } setTimeout(next, 30); })(); }
  P.sfx = { RATE, names: Object.keys(MAKE), data, loop: (n) => !!LOOPS[n], buffer, play, warm };
})();

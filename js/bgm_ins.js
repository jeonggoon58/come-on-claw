'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const RATE = 24000, TAU = 2 * Math.PI, { sin, exp, min, max, pow } = Math;
  const mk = (sec) => new Float32Array(Math.ceil((sec + 0.02) * RATE));

  const TRI = [[1, 1], [3, -0.11], [5, 0.04]];
  function partial(o, f, amp, a, n) {               // 사인파 하나: a 초에 커지고 n 초 동안 사라진다
    if (f > RATE * 0.45) return;
    const w = 2 * Math.PI * f / RATE, c = 2 * Math.cos(w), A = Math.max(1, Math.round(a * RATE)), len = Math.min(o.length, A + Math.round(n * RATE)), r = Math.pow(0.0004, 1 / (n * RATE));
    let y1 = 0, y2 = -Math.sin(w), e = 1;
    for (let k = 0; k < len; k++) {
      o[k] += y1 * amp * (k < A ? k / A : e);
      if (k >= A) e *= r;
      const y = c * y1 - y2; y2 = y1; y1 = y;
    }
  }
  const tri = (o, f, amp, a, n) => { for (const t of TRI) partial(o, f * t[0], amp * t[1], a, n); };
  const struck = (f, n, list, g = 1) => { const o = mk(n); for (const [r, v, t, a] of list) partial(o, f * r, v * g, a || 0.002, t); return o; };

  const NZ = new Float32Array(65536);               // 하얀 잡음 한 장을 돌려 쓴다
  { let s = 2463534242; for (let k = 0; k < 65536; k++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; NZ[k] = (s >>> 0) / 2147483648 - 1; } }

  let waves = {};
  function wave(id, w, f, top) {
    const key = id + '/' + Math.round(f * 8);
    if (waves[key]) return waves[key];
    const t = new Float32Array(1025), K = max(1, min(28, Math.floor(8000 / f)));
    let p = 0; const a = [];
    for (let k = 1; k <= K; k++) { const h = k * f, v = (typeof w === 'function' ? w(k, h) : w[k - 1] || 0) / (1 + pow(h / top, 4)); a.push(v); p += v * v; }
    for (let k = 1; k <= K; k++) {
      const v = a[k - 1] / Math.sqrt(p); if (v < 0.002) continue;
      const d = TAU * k / 1024, c = 2 * Math.cos(d), ph = k * k * 0.9; let y1 = sin(ph), y2 = sin(ph - d);
      for (let i = 0; i < 1025; i++) { t[i] += v * y1; const y = c * y1 - y2; y2 = y1; y1 = y; }
    }
    return waves[key] = t;
  }
  const SIN = wave('sin', [1], 100, 1e9); { for (let i = 0; i < 1025; i++) SIN[i] = sin(TAU * i / 1024); }
  const sm = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

  function hold(id, f, d, p, x) {
    const a = min(p.a, d * 0.4), end = max(a, d * (p.gate || 0.95)), r = p.r, o = mk(end + r), n = o.length, det = p.det || [0], V = det.length;
    const W = wave(id, p.w, f, p.top || 3600), B = p.b ? wave(id + '+', p.b, f, p.top || 4200) : null, ph = [], rt = [];
    for (let v = 0; v < V; v++) { ph.push(1024 * ((v * 0.377 + 0.13) % 1)); rt.push(1024 * f / RATE * pow(2, det[v] / 1200)); }
    const amp = p.amp / Math.sqrt(V), vr = TAU * (p.vr || 5.3), vd = (p.vd || 0) / 1731, vt = p.vt === undefined ? 0.2 : p.vt, dk = p.dk || 0, sus = p.s || 0;
    const from = x && x.from ? Math.log2(x.from / f) : 0, gt = p.porta || 0.05, to = x && x.to ? Math.log2(x.to / f) : 0, sc = from ? 0 : -(p.sc || 0) / 1200, st = p.st || 0.05;
    const env = (t) => (t < a ? sm(t / a) : dk ? sus + (1 - sus) * exp(-dk * (t - a)) : 1) * (t > end ? pow(max(0, 1 - (t - end) / r), 2) : 1);
    let e0 = 0;
    for (let s = 0; s < n; s += 48) {
      const m = min(48, n - s), t = s / RATE, de = (amp * env((s + m) / RATE) - e0) / m;
      const bend = pow(2, (from ? from * (1 - sm(t / gt)) : sc * exp(-2.5 * t / st)) + (to ? to * sm((t - d * 0.35) / (d * 0.35)) : 0)), vv = vd * sm((t - vt) / 0.25);
      const b = B ? p.bs + (p.bp - p.bs) * exp(-(p.bd || 6) * t) : 0;
      for (let v = 0; v < V; v++) {
        const inc = rt[v] * bend * (vv ? 1 + vv * sin(vr * (1 + 0.07 * v) * t + 2.1 * v) : 1); let q = ph[v], e = e0;
        if (B) for (let k = s, z = s + m; k < z; k++) { const i = q | 0, g = q - i, y = W[i] + g * (W[i + 1] - W[i]); o[k] += e * (y + b * (B[i] + g * (B[i + 1] - B[i]) - y)); e += de; q += inc; if (q >= 1024) q -= 1024; }
        else for (let k = s, z = s + m; k < z; k++) { const i = q | 0; o[k] += e * (W[i] + (q - i) * (W[i + 1] - W[i])); e += de; q += inc; if (q >= 1024) q -= 1024; }
        ph[v] = q;
      }
      e0 += de * m;
    }
    if (p.am) { const w = TAU * p.am[0] / RATE; for (let k = 0; k < n; k++) o[k] *= 1 - p.am[1] * (0.5 + 0.5 * sin(w * k)); }
    if (p.air || p.chiff) {
      const F = 2 * sin(Math.PI * min(4200, f * (p.airf || 2)) / RATE); let lo = 0, bd = 0, j = Math.round(f * 7) & 65535;
      for (let s = 0; s < n; s += 48) { const t = s / RATE, g = (p.air || 0) * env(t) + (p.chiff || 0) * exp(-t * 45) * min(1, t * 200); for (let k = s, z = min(n, s + 48); k < z; k++) { lo += F * bd; bd += F * (NZ[j] - lo - 0.7 * bd); j = j + 1 & 65535; o[k] += g * bd; } }
    }
    return o;
  }

  function string(o, f, amp, p) {
    const n = o.length, s = p.s / (1 + pow(f / 700, 1.5)), per = RATE / f - s, N = max(2, Math.floor(per - 0.35)), fr = per - N, C = (1 - fr) / (1 + fr), rho = pow(10, -3 / (f * p.t));
    const L = new Float32Array(N), c = max(1, Math.round(N * p.pos)), lp = 1 - (p.lp || 0); let z = 0, pw = 0, av = 0;
    for (let i = 0; i < N; i++) L[i] = (i < c ? 1 : -c / (N - c)) + (p.hard || 0) * NZ[i * 7 + N * 13 & 65535];
    for (let u = 0; u < 3; u++) for (let i = 0; i < N; i++) { z += (L[i] - z) * lp; L[i] = z; }
    for (let i = 0; i < N; i++) av += L[i] / N;
    for (let i = 0; i < N; i++) { L[i] -= av; pw += L[i] * L[i] / N; }
    const g = amp * 0.7 / Math.sqrt(pw); let i = 0, x1 = 0, y1 = 0, a1 = 0;
    for (let k = 0; k < n; k++) {
      const x = L[i], y = rho * ((1 - s) * x + s * x1), q = C * y + y1 - C * a1;
      x1 = x; y1 = y; a1 = q; L[i] = q; if (++i === N) i = 0;
      o[k] += x * g * (k < 24 ? k / 24 : 1) * (n - k < 700 ? (n - k) / 700 : 1);
    }
    return o;
  }
  const strum = (f, n, amp, p) => string(mk(n), f, amp, p);
  function rub(w, n, fn) {
    const o = mk(n), N = min(o.length, w.length - 2); let q = 0;
    for (let s = 0; s < N; s += 32) { const r = fn(s / RATE); for (let k = s, z = min(N, s + 32); k < z; k++) { const i = q | 0; if (i > w.length - 3) return o; o[k] = (w[i] + (q - i) * (w[i + 1] - w[i])) * (N - k < 500 ? (N - k) / 500 : 1); q += r; } }
    return o;
  }

  function fm(o, f, amp, r, i, k, n, a = 0.002) {
    const N = min(o.length, Math.round((n + a) * RATE)), dc = 1024 * f / RATE, dm = dc * r, q = pow(0.0004, 48 / (n * RATE)); let c = 0, m = 0, e = 1, e0 = 0;
    for (let s = 0; s < N; s += 48) {
      const t = s / RATE, ix = i * exp(-k * t) * 163, e1 = min(1, (t + 0.002) / a) * e, de = (e1 - e0) / 48; e *= q;
      for (let j = s, z = min(N, s + 48); j < z; j++) { const u = c + ix * SIN[m | 0], v = u - Math.floor(u / 1024) * 1024; o[j] += amp * e0 * SIN[v | 0]; e0 += de; c += dc; if (c >= 1024) c -= 1024; m += dm; while (m >= 1024) m -= 1024; }
    }
    return o;
  }
  function thump(o, f, df, k, dec, amp, a = 0.0015, t0 = 0) { let ph = 0; for (let j = Math.round(t0 * RATE), n = o.length, i = 0; j < n; j++, i++) { const t = i / RATE; ph += TAU * (f + df * exp(-t * k)) / RATE; o[j] += amp * min(t / a, 1) * sin(ph) * exp(-t * dec); } return o; }
  function hiss(o, amp, lo, hi, a, dec, t0 = 0, seed = 0) {
    const ch = 1 - exp(-TAU * hi / RATE), cl = 1 - exp(-TAU * lo / RATE), r = exp(-dec / RATE), A = max(1, a * RATE); let x = 0, y = 0, l1 = 0, l2 = 0, e = 1, j = seed * 9973 + 17 & 65535;
    for (let k = Math.round(t0 * RATE), n = o.length, i = 0; k < n; k++, i++) { x += (NZ[j] - x) * ch; y += (x - y) * ch; j = j + 1 & 65535; l1 += (y - l1) * cl; const h = y - l1; l2 += (h - l2) * cl; o[k] += amp * (h - l2) * (i < A ? i / A : e); if (i >= A) e *= r; }
    return o;
  }
  const fade = (o, sec) => { const n = o.length, m = Math.round(sec * RATE); for (let k = max(0, n - m); k < n; k++) o[k] *= (n - k) / m; return o; };

  const saw = (p) => (k) => pow(k, -p);
  const form = (list, tilt) => (k, h) => { let v = 0.02; for (const [c, g, w] of list) { const z = (h - c) / w; v += g * exp(-z * z); } return v * pow(k, -tilt); };       // 목·울림통의 결: [가운데 Hz, 크기, 너비]

  const T = {};
  const sus = (id, p) => { T[id] = { porta: p.porta, make: (f, d, x) => hold(id, f, d, p, x) }; };

  Object.assign(T, {
    musicbox: { make(f, d) { const n = 0.7 + d * 0.7, o = mk(n); partial(o, f, 0.27, 0.004, n); tri(o, f, 0.05, 0.004, n); partial(o, f * 4, 0.075, 0.002, 0.28); partial(o, f * 2, 0.06, 0.002, 0.28); return o; } },        // 오르골
    marimba: { make(f, d) { const n = 0.24 + d * 0.22, o = mk(n); partial(o, f, 0.3, 0.004, n); tri(o, f, 0.09, 0.004, n); partial(o, f * 4, 0.085, 0.002, 0.07); return o; } },
    bell: { make(f) { const o = mk(0.6); partial(o, f, 0.2, 0.003, 0.6); partial(o, f * 2, 0.04, 0.003, 0.6); return o; } },
    celesta: { make(f, d) { const n = 0.5 + d * 0.5, o = mk(n); partial(o, f, 0.27, 0.003, n); partial(o, f * 2, 0.05, 0.003, n * 0.6); partial(o, f * 3, 0.035, 0.002, 0.22); partial(o, f * 5.4, 0.02, 0.001, 0.07); return o; } },
    glock: { make(f, d) { const n = 0.7 + d * 0.4; return struck(f, n, [[1, 0.2, n], [2.76, 0.05, 0.3], [5.4, 0.018, 0.09], [1.003, 0.04, n]]); } },        // 글로켄슈필
    toy: { make(f, d) { const n = 0.26 + d * 0.2, o = mk(n); partial(o, f, 0.26, 0.002, n); partial(o, f * 2, 0.05, 0.002, n * 0.6); partial(o, f * 3, 0.06, 0.002, 0.16); partial(o, f * 5.2, 0.025, 0.001, 0.05); return o; } },        // 장난감 피아노
    xylo: { make(f) { return struck(f, 0.3, [[1, 0.34, 0.26], [3, 0.12, 0.1], [6.1, 0.05, 0.04], [0.5, 0.05, 0.05]]); } },        // 실로폰 · 뼈다귀
    kalimba: { make(f, d) { const n = 0.5 + d * 0.35, o = struck(f, n, [[1, 0.29, n, 0.003], [2.01, 0.03, 0.2], [5.9, 0.03, 0.07]]); return hiss(o, 0.05, 700, 2600, 0.001, 160); } },
    vibes: { make(f, d) { const n = 0.9 + d * 0.6, o = struck(f, n, [[1, 0.28, n, 0.003], [4, 0.05, 0.4], [10, 0.012, 0.05]]), w = TAU * 5.2 / RATE; for (let k = 0; k < o.length; k++) o[k] *= 0.82 + 0.18 * sin(w * k + 1.2); return o; } },
    steel: { make(f, d) { const n = 0.32 + d * 0.3, o = mk(n); partial(o, f, 0.22, 0.006, n); partial(o, f * 2.003, 0.12, 0.004, n * 0.75); partial(o, f * 3.01, 0.045, 0.003, n * 0.45); partial(o, f * 4.02, 0.03, 0.002, 0.12); return o; } },      // 스틸드럼: 한 옥타브 위가 함께 울린다
    steelpan: { make(f, d) { const n = 0.5 + d * 0.4; return struck(f, n, [[1, 0.21, n, 0.005], [2.004, 0.15, n * 0.8, 0.018], [3.008, 0.05, n * 0.5, 0.01], [4.02, 0.045, 0.18], [5.1, 0.02, 0.08], [0.996, 0.04, n]]); } },      // 더 길고 꽃피는 스틸드럼
    tube: { make(f, d) { const n = 1.5 + d * 0.5; return struck(f, n, [[1, 0.12, n, 0.004], [2, 0.13, n * 0.9], [2.98, 0.075, n * 0.55], [4.17, 0.05, n * 0.35], [5.55, 0.028, 0.3], [2.006, 0.05, n], [0.5, 0.03, n]]); } },      // 교회 종(관종)
    piano: { make(f, d) { const n = min(2.2, 0.5 + d * 0.9) * min(1.2, pow(440 / f, 0.25)), B = 0.0004, l = []; [1, 0.5, 0.3, 0.2, 0.1, 0.07, 0.04, 0.02].forEach((v, k) => { const r = k + 1; if (r * f < 5200) l.push([r * Math.sqrt(1 + B * r * r), 0.17 * v, n / (1 + k * 0.45), 0.003]); }); l.push([1.0015, 0.1, n, 0.003]); const o = struck(f, n, l); return hiss(o, 0.04, 300, 1500, 0.001, 90); } },
    epiano: { make(f, d) { const n = 0.5 + d * 0.9, o = mk(n); fm(o, f, 0.25, 1, 1.1, 5, n, 0.004); fm(o, f, 0.05, f < 400 ? 14 : 7, 0.4, 22, 0.25); return fade(o, 0.05); } },      // 전자 피아노
    fmbell: { make(f, d) { const n = 1 + d * 0.5, o = mk(n); fm(o, f, 0.17, 3.5, 1.6 * min(1, 700 / f), 4, n, 0.003); fm(o, f * 1.003, 0.08, 1, 0.4, 3, n, 0.003); return o; } },      // 우주의 유리종
    ting: { make(f) { const o = mk(0.5); partial(o, f, 0.05, 0.001, 0.5); partial(o, f * 2.76, 0.02, 0.001, 0.3); return o; } },
    gong: { make(f) { const n = 2.4, o = mk(n); for (const [r, v, t, a] of [[1, 0.13, 2.3, 0.02], [1.51, 0.06, 1.6, 0.03], [2.01, 0.075, 1.5, 0.05], [2.67, 0.04, 1.1, 0.06], [3.4, 0.035, 0.9, 0.07], [4.3, 0.02, 0.7, 0.08], [1.008, 0.06, 2.3, 0.02]]) partial(o, f * r, v, a, t); hiss(o, 0.05, 500, 2400, 0.002, 30); return rub(o, n, (t) => 1 + 0.02 * exp(-t * 6)); } },      // 작은 징: 끝이 살짝 가라앉는다
  });

  Object.assign(T, {
    pluck: { make(f) { const o = mk(0.4); tri(o, f, 0.075, 0.004, 0.4); partial(o, f * 3, 0.004, 0.004, 0.4); return o; } },
    plick: { make(f) { const o = mk(0.15); tri(o, f, 0.052, 0.004, 0.15); partial(o, f * 3, 0.004, 0.004, 0.15); return o; } },
    uke: { make(f) { const n = 0.2, o = mk(n); [0.06, 0.036, 0.018, 0.009].forEach((v, k) => partial(o, f * (k + 1), v, 0.003, n / (1 + k * 0.35))); return o; } },
    pizz: { make(f) { const n = 0.12, o = mk(n); [0.07, 0.035, 0.014].forEach((v, k) => partial(o, f * (k + 1), v, 0.003, n)); return o; } },
    arp: { make(f) { const n = 0.26, o = mk(n); partial(o, f, 0.055, 0.004, n); partial(o, f * 2, 0.014, 0.003, n * 0.6); return o; } },
    gaya: { make(f, d) { const n = 0.4 + d * 0.4, o = mk(n); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; ph += 2 * Math.PI * f * (1 + 0.012 * Math.exp(-t * 30) + 0.007 * Math.min(Math.max(t - 0.18, 0) * 4, 1) * Math.sin(34 * t)) / RATE; o[k] = 0.21 * Math.min(t / 0.003, 1) * Math.exp(-t * 4.5 / n) * Math.min((n - t) * 40 + 0.5, 1) * (Math.sin(ph) + 0.45 * Math.exp(-t * 7) * Math.sin(2 * ph) + 0.3 * Math.exp(-t * 11) * Math.sin(3 * ph) + 0.16 * Math.exp(-t * 18) * Math.sin(4 * ph) + 0.1 * Math.exp(-t * 30) * Math.sin(6 * ph)); } return o; } },      // 예전 가야금(사인파)
    harp: { make: (f, d) => strum(f, 0.7 + d * 0.5, 0.22, { t: 1.7, s: 0.42, pos: 0.42, lp: 0.55 }) },
    guitar: { make: (f, d) => strum(f, 0.45 + d * 0.6, 0.23, { t: 1.3, s: 0.45, pos: 0.23, lp: 0.45, hard: 0.1 }) },      // 나일론 기타
    ukulele: { make: (f, d) => strum(f, 0.3 + d * 0.25, 0.26, { t: 0.55, s: 0.46, pos: 0.3, lp: 0.4, hard: 0.14 }) },
    pizzi: { make: (f) => strum(f, 0.34, 0.3, { t: 0.34, s: 0.5, pos: 0.3, lp: 0.6 }) },      // 현악 합주의 피치카토
    oud: { make(f, d, x) { const n = 0.45 + d * 0.55, o = mk(n * 1.12); string(o, f, 0.15, { t: 0.95, s: 0.44, pos: 0.13, lp: 0.42, hard: 0.2 }); string(o, f * 1.0035, 0.1, { t: 0.85, s: 0.46, pos: 0.15, lp: 0.5 }); hiss(o, 0.07, 250, 1100, 0.001, 70); return bent(o, f, d, n, x, 0.004, 0.25); } },      // 두 줄을 함께 뜯는 우드
    gayageum: { make: (f, d, x) => { const n = 0.5 + d * 0.65; return bent(strum(f, n * 1.12, 0.21, { t: 1.6, s: 0.4, pos: 0.16, lp: 0.42, hard: 0.12 }), f, d, n, x, 0.011, 0.16); } },      // 가야금: 긴 음은 농현, x.to 로 꺾는다
    harpsi: { make(f, d) { const n = 0.4 + d * 0.5, o = mk(n); string(o, f, 0.16, { t: 1.1, s: 0.3, pos: 0.11, lp: 0.3, hard: 0.1 }); string(o, f * 2, 0.06, { t: 0.8, s: 0.35, pos: 0.13, lp: 0.35 }); return o; } },      // 하프시코드
  });
  function bent(w, f, d, n, x, vib, vt) {
    const to = x && x.to ? Math.log2(x.to / f) : 0, from = x && x.from ? Math.log2(x.from / f) : 0, v = d > 0.4 ? vib : 0;
    return rub(w, n, (t) => pow(2, to * sm((t - d * 0.3) / min(0.12, d * 0.3)) + from * (1 - sm(t / 0.09))) * (1 + 0.006 * exp(-t * 40) + v * sm((t - vt) / 0.2) * sin(TAU * 5.1 * t)));
  }

  const VIO = form([[480, 1, 260], [1050, 0.9, 420], [2300, 0.6, 700]], 0.75), CEL = form([[260, 1, 160], [620, 0.8, 300], [1300, 0.5, 500]], 0.7);
  sus('strings', { w: saw(1.25), top: 2800, amp: 0.15, a: 0.11, r: 0.3, det: [-7, 1, 8], vr: 5.4, vd: 8, vt: 0.1 });      // 현악 합주
  sus('violin', { w: (k, h) => VIO(k, h) / k, b: VIO, bp: 0.5, bs: 0.8, bd: 5, top: 3600, amp: 0.128, a: 0.045, r: 0.1, vr: 5.7, vd: 15, vt: 0.18, sc: 25, st: 0.04 });
  sus('cello', { w: CEL, top: 2600, amp: 0.2, a: 0.06, r: 0.14, vr: 5.2, vd: 13, vt: 0.2 });
  sus('aah', { w: form([[780, 1, 260], [1180, 0.7, 260], [2750, 0.22, 450]], 0.35), top: 3400, amp: 0.129, a: 0.15, r: 0.34, det: [-10, -3, 4, 11], vr: 5, vd: 14, vt: 0.1, sc: 30, st: 0.08, air: 0.006 });      // 합창 '아'
  sus('ooh', { w: form([[380, 1, 220], [760, 0.45, 220], [2600, 0.05, 400]], 0.5), top: 2600, amp: 0.146, a: 0.17, r: 0.36, det: [-9, -2, 5, 10], vr: 4.9, vd: 13, vt: 0.1, air: 0.006 });      // 합창 '우'
  sus('brass', { w: [1, 0.55, 0.3, 0.14, 0.06], b: [1, 0.9, 0.8, 0.62, 0.44, 0.3, 0.2, 0.12, 0.07], bp: 0.85, bs: 0.4, bd: 5, top: 3000, amp: 0.139, a: 0.03, r: 0.1, det: [-4, 5], vr: 5, vd: 7, vt: 0.3, sc: 45, st: 0.045 });      // 금관 합주
  sus('trumpet', { w: [1, 0.7, 0.5, 0.3, 0.16, 0.08], b: [0.9, 1, 0.95, 0.75, 0.55, 0.38, 0.25, 0.15, 0.08], bp: 0.8, bs: 0.35, bd: 6, top: 3200, amp: 0.122, a: 0.022, r: 0.08, vr: 5.4, vd: 11, vt: 0.25, sc: 35, st: 0.035 });
  sus('tuba', { w: [1, 0.85, 0.6, 0.34, 0.16, 0.07], top: 1500, amp: 0.24, a: 0.025, r: 0.08, dk: 2, s: 0.6 });
  sus('flute', { w: [1, 0.34, 0.13, 0.045, 0.015], amp: 0.133, a: 0.045, r: 0.1, vr: 5.1, vd: 11, vt: 0.24, am: [5.1, 0.12], air: 0.015, chiff: 0.07, airf: 2 });
  sus('ocarina', { w: [1, 0.07, 0.1, 0.012], amp: 0.128, a: 0.035, r: 0.09, vr: 4.8, vd: 9, vt: 0.28, sc: 40, st: 0.05, air: 0.008, chiff: 0.026, airf: 1.5 });
  sus('whistle', { w: [1, 0.05, 0.012], amp: 0.122, a: 0.03, r: 0.08, vr: 5.6, vd: 16, vt: 0.2, sc: 60, st: 0.04, porta: 0.045, air: 0.013, airf: 1 });      // 사람 휘파람
  sus('pan', { w: [1, 0.12, 0.2, 0.03], amp: 0.23, a: 0.012, r: 0.12, dk: 4.5, s: 0.12, air: 0.03, chiff: 0.16, airf: 1.5 });      // 짧게 부는 팬플루트
  sus('ney', { w: [1, 0.6, 0.45, 0.22, 0.12, 0.06], top: 3000, amp: 0.126, a: 0.06, r: 0.14, vr: 4.6, vd: 20, vt: 0.3, sc: 90, st: 0.07, porta: 0.07, air: 0.033, chiff: 0.044, airf: 2 });
  sus('daegeum', { w: [1, 0.8, 0.35, 0.25, 0.1, 0.06], b: [0.8, 1, 0.7, 0.62, 0.42, 0.34, 0.2, 0.14, 0.08], bp: 0.15, bs: 0.55, bd: 4, top: 3000, amp: 0.122, a: 0.055, r: 0.13, vr: 4.5, vd: 34, vt: 0.28, sc: 110, st: 0.08, porta: 0.07, air: 0.022, chiff: 0.05, airf: 2 });      // 대금: 뒤로 갈수록 갈대청이 울린다
  sus('haegeum', { w: form([[850, 1, 380], [1500, 0.75, 450], [2700, 0.3, 500]], 0.55), top: 3300, amp: 0.117, a: 0.04, r: 0.1, vr: 5.5, vd: 30, vt: 0.14, sc: 70, st: 0.06, porta: 0.075 });
  sus('clarinet', { w: [1, 0.06, 0.55, 0.05, 0.3, 0.04, 0.13, 0.02, 0.05], top: 3000, amp: 0.14, a: 0.03, r: 0.08, vr: 5, vd: 4, vt: 0.3 });
  sus('bassoon', { w: form([[480, 1, 260], [1150, 0.4, 350]], 0.3), top: 2400, amp: 0.2, a: 0.022, r: 0.06, dk: 3, s: 0.6 });
  sus('organ', { w: [1, 0.8, 0.35, 0.5, 0.05, 0.2, 0, 0.16], top: 3400, amp: 0.15, a: 0.012, r: 0.06, det: [0, 4], vr: 6.2, vd: 6, vt: 0, am: [6.2, 0.14], chiff: 0.03 });
  sus('calliope', { w: [1, 0.4, 0.14, 0.09, 0.02], amp: 0.133, a: 0.018, r: 0.06, vr: 6.4, vd: 9, vt: 0, air: 0.021, chiff: 0.084, airf: 2 });      // 회전목마의 증기 오르간
  sus('accordion', { w: [1, 0.7, 0.55, 0.42, 0.28, 0.2, 0.13, 0.08], top: 2800, amp: 0.129, a: 0.03, r: 0.07, det: [-6, 7] });
  sus('theremin', { w: [1, 0.24, 0.09, 0.03], amp: 0.137, a: 0.07, r: 0.17, vr: 5.9, vd: 26, vt: 0.12, sc: 120, st: 0.1, porta: 0.14 });
  T.horn = { make(f, d) { const o = mk(d + 0.22), w = 2 * Math.PI * f / RATE; for (let k = 0; k < o.length; k++) { const t = k / RATE, e = Math.min(t / 0.03, 1, Math.max(0, (d * 0.94 + 0.2 - t) / 0.2)) * (0.75 + 0.25 * Math.exp(-t * 5)); o[k] = 0.15 * e * (Math.sin(w * k) + 0.42 * Math.sin(2 * w * k) + 0.22 * Math.sin(3 * w * k) + 0.09 * Math.sin(4 * w * k) + 0.35 * Math.sin(1.005 * w * k)); } return o; } };      // 호른처럼 넓게 퍼지는 소리

  T.pad = { make(f, d) { const o = mk(d + 0.25), w = 2 * Math.PI * f / RATE; for (let k = 0; k < o.length; k++) { const t = k / RATE, e = Math.min(t / 0.25, 1, Math.max(0, (d + 0.25 - t) / (d * 0.25 + 0.25))); o[k] = 0.07 * e * (Math.sin(w * k) + Math.sin(w * 1.004 * k)) * 0.6; } return o; } };
  T.soft = { make(f, d) { const o = mk(d + 0.3); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE, e = Math.min(t / 0.035, 1, Math.max(0, (d * 0.92 + 0.3 - t) / 0.3)) * (0.72 + 0.28 * Math.exp(-t * 3)); ph += 2 * Math.PI * f * (1 + 0.004 * Math.min(Math.max(t - 0.25, 0) * 3, 1) * Math.sin(33 * t)) / RATE; o[k] = 0.2 * e * (Math.sin(ph) + 0.22 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph)); } return o; } };      // 길게 끄는 음만 살짝 떤다
  sus('warm', { w: saw(1.5), top: 1800, amp: 0.13, a: 0.32, r: 0.6, det: [-11, -4, 5, 12] });      // 넓고 따뜻한 패드
  sus('halo', { w: [1, 0.4, 0.18, 0.02, 0.08], amp: 0.13, a: 0.4, r: 0.8, det: [-6, 0, 7], am: [0.8, 0.3] });      // 숨 쉬듯 일렁이는 유리 패드
  sus('synlead', { w: [1, 0.06, 0.38, 0.04, 0.2, 0.03, 0.1, 0.02, 0.05], top: 2800, amp: 0.129, a: 0.012, r: 0.12, det: [-5, 5], vr: 5.5, vd: 12, vt: 0.28, porta: 0.045 });
  sus('saws', { w: saw(2.2), b: saw(1.1), bp: 0.9, bs: 0.3, bd: 6, top: 3000, amp: 0.15, a: 0.006, r: 0.1, det: [-13, -6, 0, 7, 14] });      // 파티의 넓은 톱니 화음
  sus('chip', { w: (k) => k % 2 ? 1 / k : 0.18 / k, top: 3000, amp: 0.15, a: 0.004, r: 0.04, dk: 5, s: 0.45 });      // 게임기 소리(둥글게)

  T.bass = { make(f, d) { const n = d + 0.12, o = mk(n); partial(o, f, 0.26, 0.008, n); tri(o, f * 2, 0.085, 0.008, n); return o; } };
  T.boing = { make(f, d) { const n = d + 0.1, o = mk(n); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; ph += 2 * Math.PI * f * (1 + 0.35 * Math.exp(-t * 22) + 0.03 * Math.sin(40 * t) * Math.exp(-t * 5)) / RATE; o[k] = Math.min(t / 0.006, 1) * Math.exp(-t * 7 / n) * (0.27 * Math.sin(ph) + 0.12 * Math.sin(2 * ph) + 0.035 * Math.sin(3 * ph)); } return o; } };
  sus('ebass', { w: [1, 0.55, 0.22, 0.08], b: [1, 0.95, 0.7, 0.45, 0.28, 0.16, 0.08], bp: 0.9, bs: 0.15, bd: 9, top: 1700, amp: 0.3, a: 0.006, r: 0.06, dk: 2.2, s: 0.25, sc: 20, st: 0.03 });      // 따뜻한 전기 베이스
  sus('upright', { w: [1, 0.7, 0.35, 0.14, 0.06], top: 1500, amp: 0.34, a: 0.008, r: 0.08, dk: 4.5, s: 0.05, sc: -25, st: 0.04, chiff: 0.12, airf: 5 });      // 손으로 뜯는 콘트라베이스
  sus('synbass', { w: [1, 0.35, 0.12, 0.04], b: saw(1), bp: 0.75, bs: 0.12, bd: 10, top: 1900, amp: 0.27, a: 0.005, r: 0.04, dk: 1.5, s: 0.5 });

  const D = (make, more) => Object.assign({ make, drum: 1 }, more), V3 = { vary: 3 }, HZ = { raw: 1 };
  Object.assign(T, {
    kick: D(() => { const o = mk(0.14); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; ph += 2 * Math.PI * (58 + 112 * Math.exp(-t * 32)) / RATE; o[k] = 0.34 * Math.sin(ph) * Math.exp(-t * 34); } return o; }),
    kick4: D(() => { const o = mk(0.24); thump(o, 56, 210, 38, 15, 0.42); thump(o, 170, 260, 50, 38, 0.12); return fade(hiss(o, 0.12, 900, 3200, 0.0006, 260), 0.06); }),      // 춤곡의 킥: 폰에서도 들리게 '툭'을 얹었다
    snare: D((f, d, x) => { const o = mk(0.22); thump(o, 185, 90, 60, 26, 0.17); thump(o, 330, 60, 60, 40, 0.07); return fade(hiss(o, 0.45, 1000, 4000, 0.001, 24, 0, x ? x.n : 0), 0.04); }, V3),
    brush: D((f, d, x) => hiss(mk(0.24), 0.26, 1300, 3800, 0.03, 20, 0, 3 + (x ? x.n : 0)), V3),      // 빗자루처럼 쓰는 드럼
    rim: D(() => { const o = mk(0.06); partial(o, 1720, 0.11, 0.0005, 0.04); partial(o, 510, 0.15, 0.0005, 0.05); return hiss(o, 0.08, 1200, 4000, 0.0005, 220); }),
    claps: D((f, d, x) => { const o = mk(0.2), s = 5 + (x ? x.n : 0) * 4; hiss(o, 0.4, 750, 2600, 0.001, 260, 0, s); hiss(o, 0.4, 750, 2600, 0.001, 240, 0.011, s + 1); hiss(o, 0.34, 700, 2700, 0.001, 240, 0.021, s + 2); return hiss(o, 0.62, 700, 2400, 0.001, 30, 0.031, s + 3); }, V3),      // 여럿이 치는 손뼉
    snap: D(() => { const o = mk(0.1); partial(o, 1900, 0.13, 0.0008, 0.05); return hiss(o, 0.3, 1400, 3600, 0.001, 85); }),
    hat: D((f, d, x) => hiss(mk(0.06), 0.85, 3400, 4600, 0.0008, 80, 0, 11 + (x ? x.n : 0)), V3),
    ohat: D((f, d, x) => fade(hiss(mk(0.26), 0.5, 3200, 4600, 0.001, 15, 0, 14 + (x ? x.n : 0)), 0.04), V3),
    ride: D(() => { const o = mk(0.7); [2310, 3170, 3890, 4730].forEach((h, k) => partial(o, h, 0.013 - k * 0.002, 0.001, 0.6)); return fade(hiss(o, 0.05, 3400, 6400, 0.001, 9), 0.05); }),
    crash: D(() => { const o = mk(1.7); [1180, 1630, 2090, 2770, 3410].forEach((h, k) => partial(o, h, 0.012, 0.004, 1.2 - k * 0.12)); return fade(hiss(hiss(o, 0.25, 1500, 3800, 0.003, 3.4), 0.12, 3000, 4600, 0.001, 9), 0.2); }),
    swell: D((f, d) => { const o = mk(d), n = o.length; hiss(o, 0.3, 1300, 3800, 0.001, 0, 0, 21); for (let k = 0; k < n; k++) o[k] *= pow(k / n, 2.6); return fade(o, 0.02); }),      // 거꾸로 밀려오는 심벌: 길이만큼 커진다
    tom: D((f) => { const o = mk(0.34); thump(o, f, f * 0.45, 26, 13, 0.3); thump(o, f * 1.6, f * 0.4, 30, 26, 0.09); return fade(hiss(o, 0.08, 500, 2200, 0.001, 90), 0.06); }),
    timp: D((f) => { const o = mk(1.1); thump(o, f, f * 0.12, 24, 14, 0.12); [[1, 0.15, 1.05], [1.5, 0.14, 0.95], [1.99, 0.13, 0.85], [2.44, 0.07, 0.6]].forEach(([k, v, t]) => partial(o, f * k, v, 0.002, t)); return fade(hiss(o, 0.14, 200, 1300, 0.001, 45), 0.1); }),      // 팀파니
    bongo: D((f) => { const o = mk(0.16); thump(o, f, f * 0.25, 70, 30, 0.26); thump(o, f * 1.72, 0, 1, 48, 0.07); return fade(hiss(o, 0.08, 900, 3000, 0.0006, 150), 0.03); }),
    conga: D((f) => { const o = mk(0.16); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; ph += 2 * Math.PI * f / 2 * (2 + 0.7 * Math.exp(-t * 60)) / RATE; o[k] = 0.13 * Math.min(t / 0.002, 1) * Math.sin(ph) * Math.exp(-t * 26); } return o; }, HZ),
    ddum: D(() => { const o = mk(0.3); thump(o, 118, 85, 45, 15, 0.27); thump(o, 236, 60, 45, 24, 0.14); thump(o, 372, 0, 1, 34, 0.06); return fade(hiss(o, 0.1, 300, 1600, 0.001, 80), 0.06); }),      // 다르부카 가운데 '둠'
    dtek: D((f, d, x) => { const o = mk(0.12); thump(o, 860, 90, 80, 52, 0.12); thump(o, 1540, 0, 1, 70, 0.07); return hiss(o, 0.2, 1500, 4600, 0.0005, 110, 0, 31 + (x ? x.n : 0)); }, V3),      // 가장자리 '텍'
    dka: D((f, d, x) => { const o = mk(0.09); thump(o, 720, 60, 80, 70, 0.08); return hiss(o, 0.13, 1300, 4000, 0.0005, 130, 0, 36 + (x ? x.n : 0)); }, V3),      // 왼손의 여린 '카'
    dum: D(() => { const o = mk(0.2); let ph = 0, p2 = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; ph += 2 * Math.PI * (104 + 70 * Math.exp(-t * 40)) / RATE; p2 += 2 * Math.PI * 335 / RATE; o[k] = Math.min(t / 0.002, 1) * (0.2 * Math.sin(ph) * Math.exp(-t * 22) + 0.07 * Math.sin(p2) * Math.exp(-t * 34)); } return o; }),      // 손북의 낮은 소리
    tek: D(() => { const o = mk(0.07); let sd = 23, a = 0, b = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; sd = sd * 16807 % 2147483647; const v = sd / 1073741823.5 - 1; a += (v - a) * 0.45; b += (a - b) * 0.2; o[k] = Math.min(t / 0.001, 1) * (0.075 * (a - b) * Math.exp(-t * 90) + 0.05 * Math.sin(2 * Math.PI * 690 * t) * Math.exp(-t * 75)); } return o; }),
    kung: D(() => { const o = mk(0.36); thump(o, 132, 46, 28, 11, 0.27, 0.003); thump(o, 268, 30, 28, 17, 0.13, 0.003); thump(o, 405, 0, 1, 26, 0.05); return fade(hiss(o, 0.09, 250, 1200, 0.002, 60), 0.08); }),      // 장구 북편 '쿵'(궁)
    deok: D((f, d, x) => { const o = mk(0.16); thump(o, 610, 120, 60, 34, 0.13); thump(o, 1130, 60, 60, 48, 0.09); thump(o, 1720, 0, 1, 70, 0.04); return hiss(o, 0.24, 1300, 4400, 0.0005, 95, 0, 41 + (x ? x.n : 0)); }, V3),      // 장구 채편 '덕'
    shake: D(() => { const o = mk(0.05); let sd = 7, p1 = 0, p2 = 0; for (let k = 0; k < o.length; k++) { sd = sd * 16807 % 2147483647; const v = sd / 1073741823.5 - 1; o[k] = 0.02 * (v - 2 * p1 + p2) * Math.min(k / 70, 1) * Math.exp(-k / RATE * 95); p2 = p1; p1 = v; } return o; }),
    maraca: D((f, d, x) => hiss(mk(0.09), 0.62, 2400, 4200, 0.014, 60, 0, 51 + (x ? x.n : 0)), V3),      // 셰이커보다 낮고 부드럽다
    tamb: D((f, d, x) => { const o = mk(0.2); [3350, 4120, 5230].forEach((h, k) => partial(o, h * (1 + 0.01 * (x ? x.n : 0)), 0.024, 0.002, 0.16)); return hiss(o, 0.42, 2600, 4200, 0.002, 34, 0, 54 + (x ? x.n : 0)); }, V3),      // 탬버린
    sleigh: D(() => { const o = mk(0.12); [4180, 5320, 6710, 8230].forEach((h, k) => partial(o, h, 0.011 - k * 0.0016, 0.002, 0.11 - k * 0.012)); return o; }),
    sleighs: D((f, d, x) => { const o = mk(0.26), v = x ? x.n : 0; [[2630, 0, 0.012], [3140, 0.012, 0.015], [3560, 0.004, 0.016], [4070, 0.021, 0.015], [4690, 0.009, 0.012], [5480, 0.016, 0.008]].forEach(([h, t, a], k) => { const w = mk(0.22); partial(w, h * (1 + 0.013 * ((k * 5 + v * 3) % 4 - 1.5)), a * 2.1, 0.002, 0.2); const j = Math.round(t * (1 + v * 0.3) * RATE); for (let i = 0; i < w.length && i + j < o.length; i++) o[i + j] += w[i]; }); return hiss(o, 0.12, 2500, 4200, 0.004, 40, 0, 61 + v); }, V3),      // 썰매 방울 한 움큼
    triangle: D(() => struck(1, 1, [[2480, 0.03, 0.9], [4260, 0.022, 0.6], [5570, 0.01, 0.35]])),
    zill: D(() => struck(1, 0.6, [[2790, 0.032, 0.5], [2822, 0.028, 0.5], [4380, 0.017, 0.3], [5210, 0.01, 0.2]])),      // 손가락 심벌
    chimes: D(() => { const o = mk(1.5); for (let k = 0; k < 14; k++) { const w = mk(0.5), j = Math.round(k * 0.055 * RATE); partial(w, 4700 * pow(0.92, k), 0.017, 0.001, 0.45); for (let i = 0; i < w.length && i + j < o.length; i++) o[i + j] += w[i]; } return o; }),      // 위에서 아래로 흐르는 종 막대
    block: D((f) => { const o = mk(0.06); partial(o, f, 0.075, 0.001, 0.05); partial(o, f * 2.7, 0.022, 0.001, 0.05); return o; }),
    castanet: D((f, d, x) => { const o = mk(0.06); partial(o, 1950 + 130 * (x ? x.n : 0), 0.12, 0.0005, 0.04); partial(o, 2900, 0.06, 0.0005, 0.03); return hiss(o, 0.08, 1500, 4500, 0.0005, 180); }, V3),
    guiro: D(() => { const o = mk(0.22); for (let k = 0; k < 13; k++) hiss(o, 0.13 + 0.012 * k, 1500, 3400, 0.0008, 330, k * 0.014, 70 + k); return o; }),
    clap: D(() => { const o = mk(0.09); let sd = 11, a = 0, b = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; sd = sd * 16807 % 2147483647; const v = sd / 1073741823.5 - 1; a += (v - a) * 0.5; b += (a - b) * 0.16; o[k] = 0.15 * (a - b) * (Math.exp(-t * 60) + 0.6 * Math.exp(-Math.abs(t - 0.012) * 400)); } return o; }),
    pop: D((f) => { const o = mk(0.09); let ph = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE; ph += 2 * Math.PI * f * (1 + 9 * t) / RATE; o[k] = 0.11 * Math.min(t / 0.003, 1) * Math.sin(ph) * Math.exp(-t * 42); } return o; }, HZ),
    wave: D(() => { const o = mk(5); let sd = 5, a = 0, b = 0; for (let k = 0; k < o.length; k++) { const t = k / RATE, e = Math.pow(Math.sin(Math.PI * Math.min(t / 5, 1)), 2); sd = sd * 16807 % 2147483647; const v = sd / 1073741823.5 - 1; a += (v - a) * (0.05 + 0.16 * e); b += (a - b) * 0.012; o[k] = 0.085 * e * (a - b); } return o; }),      // 밀려왔다 가는 파도
  });

  P.INS = T;
  P.INS_RATE = RATE;
  P.insDone = () => { waves = {}; };      // 한 곡을 다 구운 뒤 파형을 비운다
})();

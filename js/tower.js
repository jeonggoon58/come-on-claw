'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  Object.assign(P.EN = P.EN || {}, {
    '최고 기록': 'Best', '{n}층': '{n}F', '시작': 'Start', '다시': 'Retry', '처음부터': 'Start Over', '지도': 'Map', '계속 쌓기': 'Keep Stacking', '나가기': 'Leave', '골드': 'Gold',
    '누르면 떨어진다': 'Tap to drop',
    '출발': 'Ground', '가게 지붕': 'Rooftop', '구름': 'Clouds', '무지개': 'Rainbow', '별밤': 'Starry Sky', '달': 'Moon',
    '{f}까지 {n}층': '{n} {n|floor|floors} to {f}', '달 너머 {n}층': '{n} {n|floor|floors} past the Moon', '{f} 도착': '{f} reached!', '내 방에 도착': 'Sent to your room',
    '오늘 10층 쌓기': 'Stack 10 today', '1층에 골드 1': '1 gold per floor', '{n} 남음': '{n} left',
    '코인 +1': 'Coin +1', '방석 +1': 'Cushion +1',
    '더 넓고 빠르게, 가끔 멈칫': 'Faster, with pauses', '바람을 보고 누르세요': 'Watch the wind', '크기가 제각각': 'Mixed sizes', '탑이 흔들려요': 'The tower sways', '여기부터 기록 도전': 'Go for the record',
    '달 탑': 'Moon Tower',
  });
  const SK = P.skin, T = P.T, KEY = 'pocketCrane.tower', DAY_GOLD = 40, STEP = 1 / 120, TAU = Math.PI * 2;
  const PRICE = 20;
  const TOP = 50, FLAGS = [10, 20, 30, 40, 50], NAMES = { 0: '출발', 10: '가게 지붕', 20: '구름', 30: '무지개', 40: '별밤', 50: '달' };
  const PRIZE = { 10: { gold: 100 }, 20: { item: 'lens', n: 1 }, 30: { item: 'key', n: 1 }, 40: { item: 'candy', n: 2 }, 50: { furni: 'moontower' } };

  const R0 = 3.7, MISS = 0.72, PERF = 0.2, LIMIT = 1.4, FALL = 0.55, SWAY_W = 1.7, WIND = 2.1, SIZES = [0.6, 1, 1.2];
  const SEG = [
    { A: [5.5, 8], W: [1.6, 2.5], q: 0 },
    { A: [8.4, 9.4], W: [1.8, 2.1], q: 0.6 },
    { A: [9, 10], W: [2.25, 2.55], q: 0.4, wind: 1 },
    { A: [9.2, 10.2], W: [2.4, 2.7], q: 0.4, size: 1 },
    { A: [9.5, 10.5], W: [2.45, 2.75], q: 0.4, sway: 4.2 },
    { A: [10.5, 10.5], W: [2.2, 2.2], q: 0.4, wind: 0.75, size: 1, sway: 2.6 },
  ];
  const SKILL = { novice: { t: 0.08, e: 0.5 }, mid: { t: 0.052, e: 0.33 }, expert: { t: 0.03, e: 0.18 } }, EYE_W = 0.3, LOOK = 0.5;
  const rnd = (seed) => { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const segOf = (h) => Math.min(5, Math.floor(h / 10));
  function spec(seed, i, h) {
    const s = segOf(h), G0 = SEG[s], k = s < 5 ? (h % 10) / 9 : 0, R = rnd(seed * 7907 + i * 131 + 17);
    const phi = R() * 0.6 - 0.3, size = SIZES[Math.floor(R() * 3)], wn = [-3, -2, -1, 1, 2, 3][Math.floor(R() * 6)];
    return { seg: s, A: G0.A[0] + (G0.A[1] - G0.A[0]) * k, W: s < 5 ? G0.W[0] + (G0.W[1] - G0.W[0]) * k : G0.W[0] + Math.min(1, (h - TOP) * 0.01), q: G0.q, phi, r: R0 * (G0.size ? size : 1), wind: G0.wind ? wn : 0, drift: G0.wind ? wn * WIND * G0.wind : 0, sway: G0.sway || 0 };
  }
  const swingX = (p, u) => p.A * Math.sin(u + p.q / 4 * Math.sin(4 * u + p.phi));
  const swayAmp = (S, p) => p.sway + (0.05 + Math.abs(S.lean) * 0.5) * Math.min(1, S.h / 6);

  const fresh = (from) => ({ from: from || 0, base: from || 0, h: from || 0, xs: new Array(from || 0).fill(0), rs: new Array(from || 0).fill(R0), lean: 0, cushions: 3, combo: 0, perfect: 0, peak: from || 0, slid: 0, flag: 0, back: false });
  function judge(S, r, d) {
    const n = S.h, top = n ? S.rs[n - 1] : r, sup = top * 0.7 + r * 0.3, ad = Math.abs(d);
    S.flag = 0; S.back = false; S.slid = 0;
    if (n && ad > sup * MISS) { S.cushions--; S.combo = 0; return 'miss'; }
    const hit = ad <= Math.max(0.55, sup * PERF);
    let x = (n ? S.xs[n - 1] : 0) + d;
    if (hit) {
      x -= d * 0.88; S.lean *= 0.3; S.combo++; S.perfect++;
      if (S.combo % 3 === 0 && S.cushions < 3) { S.cushions++; S.back = true; }
    } else { S.combo = 0; S.lean = n ? S.lean * 0.8 + d / sup : 0; }
    S.xs.push(x); S.rs.push(r); S.h++;
    if (S.h > S.peak) S.peak = S.h;
    if (S.h % 10 === 0 && S.h <= TOP && S.h > S.base) { S.flag = S.base = S.h; S.cushions = 3; S.lean = 0; }
    else if (Math.abs(S.lean) > LIMIT) {
      S.slid = Math.max(0, Math.min(3, S.h - Math.max(1, S.base))); S.h -= S.slid; S.out = S.xs.splice(S.h); S.rs.length = S.h;
      S.lean *= 0.2; S.cushions--; S.combo = 0; return 'slide';
    }
    return hit ? 'perfect' : 'ok';
  }
  function sim(o) {
    const S = fresh(o.from), max = o.to || o.max || 200, seed = o.seed || 1, R = rnd(seed * 977 + 3), sk = o.skill;
    const gauss = () => Math.sqrt(-2 * Math.log(R() || 1e-9)) * Math.cos(TAU * R());
    for (let i = 0; S.cushions > 0 && S.h < max && i < max * 3; i++) {
      const p = spec(seed, i, S.h);
      let d;
      if (sk) {
        const amp = swayAmp(S, p), sp = R() * TAU, rel = (t, f) => swingX(p, p.W * t) + p.drift - amp * Math.sin(SWAY_W * (t + f) + sp);
        let t = R() * 7 + 1, a = rel(t, FALL * LOOK);      // 맞아 보이는 때를 찾아 누른다
        for (let k = 0; k < 900; k++) { const b = rel(t + 1 / 60, FALL * LOOK); if ((a < 0) !== (b < 0)) break; a = b; t += 1 / 60; }
        d = rel(t + gauss() * sk.t, FALL) + gauss() * sk.e + gauss() * EYE_W * p.drift;
      } else d = Number(o.aim(S.h, p.r * 2)) || 0;
      judge(S, p.r, d);
    }
    return { height: S.peak, cushions: S.cushions, perfect: S.perfect, flag: S.base };
  }

  const num = (x) => Math.max(0, Math.floor(Number(x)) || 0);
  const p2 = (n) => String(n).padStart(2, '0');
  const day = (t) => t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
  function parse(o) {
    const best = num(o.best), v2 = o.v === 2;
    return { v: 2, best, plays: num(o.plays), flag: Math.min(TOP, Math.floor((v2 ? num(o.flag) : best) / 10) * 10),
      z: v2 ? (Array.isArray(o.z) ? o.z.filter((n) => FLAGS.includes(n)) : []) : [20, 30, 40].filter((n) => n <= num(o.m)),
      d: String(o.d || ''), g: num(o.g), c: o.c ? 1 : 0, n: v2 ? num(o.n) : num(o.g), p: num(o.p), paid: o.paid ? 1 : 0 };
  }
  let D = parse({ v: 2 });
  if (!P.autoTest) try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o) D = parse(o);
  } catch (e) { /* 처음부터 */ }
  const save = () => { if (P.autoTest) return; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장이 막혀 있어도 놀 수 있다 */ } };
  function sync() {
    if (P.autoTest) return;
    try {
      const raw = JSON.parse(localStorage.getItem(KEY)); if (!raw) return;
      const o = parse(raw);
      D.best = Math.max(D.best, o.best); D.flag = Math.max(D.flag, o.flag); D.plays = Math.max(D.plays, o.plays);
      D.paid = o.paid;      // 낸 판을 썼는지는 적혀 있는 것이 맞다
      for (const n of o.z) if (!D.z.includes(n)) D.z.push(n);
      if (o.d === D.d) { D.g = Math.max(D.g, o.g); D.c = Math.max(D.c, o.c); D.n = Math.max(D.n, o.n); } else if (o.d > D.d) { D.d = o.d; D.g = o.g; D.c = o.c; D.n = o.n; }
    } catch (e) { /* 가진 것으로 한다 */ }
  }
  function roll() {
    sync();
    const n = day(new Date());
    if (D.d > n) { const lim = new Date(); lim.setDate(lim.getDate() + 2); if (D.d > day(lim)) { D.d = n; save(); } return; }      // 이틀 넘게 앞선 날짜는 그날 몫을 받은 것으로 치고 오늘부터 다시
    if (D.d !== n) { D.d = n; D.g = 0; D.c = 0; D.n = 0; save(); }
  }
  const left = () => { roll(); return Math.max(0, DAY_GOLD - D.g); };
  const gold = () => P.me ? P.me.gold : 0;
  const can = () => !!D.paid || !P.me || gold() >= PRICE;
  function pay() {
    sync();
    if (D.paid) return true;
    if (P.me && !P.me.pay(PRICE)) return false;
    D.paid = 1; save();
    return true;
  }
  function stacked(n) {
    roll();
    const got = { gold: Math.min(n, left()), coin: 0 };
    D.g += got.gold; D.n += n;
    if (D.n >= 10 && !D.c) { D.c = 1; got.coin = 1; }
    save();
    if (got.gold && P.me) P.me.earn(got.gold);
    if (got.coin && P.coins) P.coins.add(got.coin);
    return got;
  }
  function prize(n) {
    sync();
    const z = PRIZE[n];
    if (!z || D.z.includes(n) || !P.me) return null;
    D.z.push(n); save();
    if (z.gold) P.me.earn(z.gold);
    if (z.item) P.me.give(z.item, z.n);
    if (z.furni) P.me.ownAdd(z.furni);
    return z;
  }
  const nextFlag = (h) => FLAGS.find((n) => n > h) || 0;
  const farText = (h) => h === TOP ? T('{f} 도착', { f: T('달') }) : h > TOP ? T('달 너머 {n}층', { n: h - TOP }) : T('{f}까지 {n}층', { f: T(NAMES[nextFlag(h)]), n: nextFlag(h) - h });
  const sub = () => D.best >= TOP ? farText(D.best) : T('{f}까지 {n}층', { f: T('달'), n: TOP - D.best });
  const coin = () => { roll(); return !D.c; };      // 오늘의 코인이 남았나

  let G = null;      // 열려 있는 동안의 모든 것
  const shuffle = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function kindsFor(play) {
    const all = (P.TYPES || []).filter((t) => !t.star);
    const met = all.filter((t) => P.have && P.have(t) > 0);
    for (const id of ['chick', 'bunny', 'cat']) { if (met.length >= 3) break; const t = all.find((x) => x.id === id); if (t && !met.includes(t)) met.push(t); }
    return shuffle(met.slice(), rnd(play * 7919 + 13)).slice(0, 12);
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const oval = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  const rbox = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const vgrad = (g, y0, y1, c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };

  const art = {};      // id → { c: 잘라 낸 캔버스, a: 높이/폭, s: 머리 위가 있는 높이(바닥에서, 0~1) }. 기기에서 한 번만 만든다
  function crop(img) {
    const S = 256, c = canvas(S, S), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, S, S);
    const px = g.getImageData(0, 0, S, S).data, row = new Array(S).fill(0);
    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (px[(y * S + x) * 4 + 3] > 150) { row[y]++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return null;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, out = canvas(w, h);
    out.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
    let top = y0; while (top < y1 && row[top] < w * 0.46) top++;      // 귀·더듬이를 뺀 머리 꼭대기
    return { c: out, a: h / w, s: Math.max(0.55, Math.min(0.97, (y1 - top) / h)) };
  }
  function plush(t) {      // 그림이 아직 없을 때의 임시 인형
    const c = canvas(128, 128), g = c.getContext('2d'), col = t.color || '#ffb3cf';
    oval(g, 30, 28, 18, 18, col); oval(g, 98, 28, 18, 18, col);
    oval(g, 64, 72, 62, 56, col); oval(g, 64, 92, 36, 30, t.belly || '#fff3e0');
    oval(g, 42, 60, 7, 9, '#3a2450'); oval(g, 86, 60, 7, 9, '#3a2450'); oval(g, 30, 76, 9, 6, 'rgba(255,90,140,.45)'); oval(g, 98, 76, 9, 6, 'rgba(255,90,140,.45)');
    return { c, a: 1, s: 0.93, temp: true };
  }
  function fetchArt(t) {
    if (art[t.id] && !art[t.id].temp) return;
    if (!art[t.id]) art[t.id] = plush(t);
    const el = document.createElement('div');
    try { el.innerHTML = G.o.face ? G.o.face(t.id) : ''; } catch (e) { el.innerHTML = ''; }
    G.probe.appendChild(el); G.wait.push({ t, el, n: 0 });
  }
  function pollArt() {
    if (!G) return;
    G.wait = G.wait.filter((w) => {
      if (w.img) return false;
      const c = w.el.querySelector('canvas'), im = w.el.querySelector('img'), span = w.el.querySelector('.pic') || w.el.firstElementChild;
      let src = '';
      if (c) { take(w.t, c); return false; }
      if (im) src = im.src;
      else if (span) { const m = /url\("?(data:image\/(?:webp|png)[^")]*|[^")]+\.(?:png|webp))"?\)/.exec(getComputedStyle(span).backgroundImage); if (m) src = m[1]; }
      if (!src) return ++w.n < 300;
      const i = new Image(); i.onload = () => take(w.t, i); i.src = src;
      return false;
    });
    if (G.wait.length) G.poll = setTimeout(pollArt, 120);
  }
  function take(t, img) {
    try { const a = crop(img); if (a) art[t.id] = a; } catch (e) { return; }
    if (!G) return;
    const was = G.S && G.U ? camWant() : 0; G.spr = {};
    if (G.S && G.U) G.cam += camWant() - was;      // 그림이 늦게 와서 인형 키가 달라져도 화면이 출렁이지 않는다
  }
  function spr(t, r) {
    const key = t.id + '|' + r;
    let s = G.spr[key];
    if (s) return s;
    const a = art[t.id] || (art[t.id] = plush(t));
    let w = 2 * r * 1.1, h = w * a.a;
    if (h > 2 * r * 1.45) { h = 2 * r * 1.45; w = h / a.a; }
    const pw = Math.round(w * G.U * G.dpr), ph = Math.round(h * G.U * G.dpr), c = canvas(pw, ph), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(a.c, 0, 0, pw, ph);
    return (s = G.spr[key] = { c, w: w * G.U, h: h * G.U, wc: w, hc: h, step: h * a.s * 0.93 });
  }

  const SKY = [['#4a3a8e', '#8a68b8', '#d88ab6', '#ffc0c0'], ['#6f86d8', '#9fb4ee', '#d2c4f0', '#ffd6e2'], ['#7fa8ea', '#b7cbf6', '#f0d4ee', '#ffe2d4'], ['#161552', '#2c2a7c', '#564aa6', '#a284cc'], ['#0e0d38', '#1f1a58', '#3a2a7a', '#6a4a9c'], ['#05050f', '#120f30', '#241752', '#3e2472']];
  function sprite(w, h, draw) { const d = G.dpr, c = canvas(w * d, h * d), g = c.getContext('2d'); g.scale(d, d); draw(g, w, h); return { c, w, h }; }
  const put = (s, x, y) => G.g.drawImage(s.c, x, y, s.w, s.h);
  function cloudArt(w, top, bot) {
    return sprite(w, w * 0.56, (g, W, H) => {
      const puff = (k, c) => { g.fillStyle = c; g.beginPath(); for (const [x, y, r] of [[0.22, 0.66, 0.16], [0.4, 0.46, 0.23], [0.62, 0.5, 0.2], [0.79, 0.68, 0.15], [0.5, 0.68, 0.2]]) { g.moveTo(x * W + r * W * k, y * H); g.arc(x * W, y * H, r * W * k, 0, TAU); } g.fill(); };
      puff(1, vgrad(g, H * 0.1, H, [top, bot]));
      g.globalCompositeOperation = 'source-atop';
      oval(g, W * 0.38, H * 0.24, W * 0.14, H * 0.1, 'rgba(255,255,255,.5)'); oval(g, W * 0.5, H * 0.98, W * 0.5, H * 0.2, 'rgba(120,80,190,.22)');
    });
  }
  function moonArt(r) {
    return sprite(r * 3.2, r * 3.2, (g, W) => {
      const c = W / 2, q = g.createRadialGradient(c, c, r * 0.9, c, c, r * 1.6);
      q.addColorStop(0, 'rgba(255,228,170,.38)'); q.addColorStop(1, 'rgba(255,228,170,0)');
      g.fillStyle = q; g.fillRect(0, 0, W, W);
      const b = g.createRadialGradient(c - r * 0.35, c - r * 0.4, r * 0.1, c, c, r);
      b.addColorStop(0, '#fffbe8'); b.addColorStop(0.65, '#ffe9ac'); b.addColorStop(1, '#f5c979');
      oval(g, c, c, r, r, b);
      for (const [x, y, k] of [[-0.42, 0.05, 0.17], [0.3, -0.38, 0.12], [0.38, 0.32, 0.21], [-0.12, 0.52, 0.09], [-0.08, -0.55, 0.07]]) { oval(g, c + x * r, c + y * r, k * r, k * r, 'rgba(226,166,90,.34)'); oval(g, c + x * r + k * r * 0.12, c + y * r + k * r * 0.14, k * r * 0.76, k * r * 0.76, 'rgba(255,233,172,.75)'); }
    });
  }
  function planetArt(r, a, b, ring) {
    return sprite(r * 4, r * 3, (g, W, H) => {
      const x = W / 2, y = H / 2, q = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      q.addColorStop(0, a); q.addColorStop(1, b);
      const band = (s, e) => { if (!ring) return; g.strokeStyle = ring; g.lineWidth = r * 0.2; g.beginPath(); g.ellipse(x, y, r * 1.7, r * 0.45, -0.32, s, e); g.stroke(); };
      band(Math.PI, TAU); oval(g, x, y, r, r, q); oval(g, x - r * 0.35, y - r * 0.45, r * 0.28, r * 0.16, 'rgba(255,255,255,.45)'); band(0, Math.PI);
    });
  }
  function cityArt(W) {      // 먼 동네 지붕과 켜진 창
    return sprite(W, 190, (g, w, h) => {
      const R = rnd(5);
      for (let row = 0; row < 2; row++) {
        const base = row ? 128 : 92, col = row ? '#6b4596' : '#8a5cae', roof = row ? ['#54357f', '#7a3f82'] : ['#6f4a98', '#985690'];
        for (let x = -20; x < w;) {
          const bw = 44 + R() * 34, top = base - R() * 46;
          g.fillStyle = col; g.fillRect(x, top, bw, h - top);
          g.fillStyle = roof[R() < 0.5 ? 0 : 1];
          g.beginPath(); g.moveTo(x - 5, top + 3); g.quadraticCurveTo(x + bw / 2, top - 38 - R() * 12, x + bw + 5, top + 3); g.closePath(); g.fill();
          for (let k = 0; k < 2; k++) if (R() < 0.75) { g.fillStyle = 'rgba(255,221,150,.85)'; rbox(g, x + bw * (0.2 + k * 0.42), top + 14, 9, 12, 4.5); g.fill(); }
          x += bw + 5;
        }
      }
    });
  }
  function roofArt(W, H, U) {      // 가게 지붕과 탑 자리의 큰 방석. 그림의 위에서 40px 이 바닥(0cm)
    return sprite(W, H, (g) => {
      const y = 40;
      g.fillStyle = vgrad(g, y + 6, y + 40, ['#ffe2bd', '#f3bd93']); rbox(g, -10, y + 8, W + 20, 30, 12); g.fill();
      g.fillStyle = '#fff6e8'; rbox(g, -10, y + 8, W + 20, 9, 4); g.fill();
      const sw = W / 9;
      for (let i = 0; i < 9; i++) {
        const x = i * sw, c = i % 2 ? ['#fff4e6', '#ffdcc4'] : ['#ff7fb0', '#e8478a'];
        g.fillStyle = vgrad(g, y + 36, y + 84, c); g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x + sw, y + 34); g.lineTo(x + sw, y + 68); g.arc(x + sw / 2, y + 68, sw / 2, 0, Math.PI); g.closePath(); g.fill();
      }
      g.fillStyle = 'rgba(90,30,80,.18)'; g.fillRect(0, y + 34, W, 6);
      g.fillStyle = vgrad(g, y + 70, H, ['#8a5aa8', '#4f3380']); g.globalCompositeOperation = 'destination-over'; g.fillRect(0, y + 38, W, H); g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 2; i++) {      // 불 켜진 진열창
        const wx = W * (i ? 0.58 : 0.1), ww = W * 0.32, wy = y + 108;
        g.fillStyle = '#fff1dc'; rbox(g, wx - 5, wy - 5, ww + 10, H, 22); g.fill();
        g.fillStyle = vgrad(g, wy, wy + 90, ['#ffe7a6', '#ffb877']); rbox(g, wx, wy, ww, H, 18); g.fill();
        g.fillStyle = '#c9707e'; g.fillRect(wx, wy + 58, ww, 5);      // 선반과 진열한 봉제 인형
        const R = rnd(40 + i), C = ['#ff8fbb', '#ffd968', '#9fe8d8', '#cdb4ff', '#fff6e8', '#d9a074'];
        for (let k = 0; k < 3; k++) {
          const r = ww * (0.1 + R() * 0.035), px = wx + ww * (0.2 + k * 0.3), py = wy + 58 - r * 0.9, c = C[Math.floor(R() * C.length)];
          oval(g, px - r * 0.65, py - r * 0.75, r * 0.42, r * 0.42, c); oval(g, px + r * 0.65, py - r * 0.75, r * 0.42, r * 0.42, c); oval(g, px, py, r, r * 0.95, c);
          oval(g, px - r * 0.34, py - r * 0.08, 1.6, 2, '#43246b'); oval(g, px + r * 0.34, py - r * 0.08, 1.6, 2, '#43246b'); oval(g, px, py + r * 0.3, r * 0.34, r * 0.24, '#fff3e0');
        }
        g.fillStyle = '#fff1dc'; g.fillRect(wx + ww / 2 - 2, wy, 4, 20);
      }
      const hw = 9.4 * U, cx = W / 2;
      oval(g, cx, y + 26, hw * 1.08, 9, 'rgba(70,20,70,.25)');
      g.fillStyle = vgrad(g, y - 8, y + 26, ['#ff86b4', '#d93b7e']); rbox(g, cx - hw, y - 7, hw * 2, 32, 16); g.fill();
      g.fillStyle = vgrad(g, y - 10, y + 8, ['#ffc3da', '#ff8dba']); rbox(g, cx - hw + 3, y - 9, hw * 2 - 6, 18, 9); g.fill();
      g.strokeStyle = '#fff3e6'; g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(cx - hw + 14, y + 15); g.lineTo(cx + hw - 14, y + 15); g.stroke(); g.setLineDash([]);
      for (const s of [-1, 1]) { g.strokeStyle = '#ffd968'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + s * (hw - 2), y + 8); g.lineTo(cx + s * (hw + 4), y + 30); g.stroke(); oval(g, cx + s * (hw + 4.5), y + 33, 5, 7, '#ffd968'); }
    });
  }
  function houseArt(w, h) {      // 화면 오른쪽의 높은 가게: 뾰족지붕과 켜진 창
    return sprite(w, h, (g) => {
      const e = w * 0.62, l = w * 0.12;
      g.fillStyle = vgrad(g, e, h, ['#b07cc8', '#7a4f9e']); g.fillRect(l, e - 6, w, h);
      g.fillStyle = 'rgba(60,20,90,.16)'; g.fillRect(l, e - 6, w, 16);
      for (let y = e + 40; y < h - 60; y += 104) for (const x of [0.24, 0.62]) {
        g.fillStyle = '#fff1dc'; rbox(g, w * x - 4, y - 4, w * 0.25 + 8, 58, 14); g.fill();
        g.fillStyle = vgrad(g, y, y + 50, ['#ffe7a6', '#ffb877']); rbox(g, w * x, y, w * 0.25, 50, 11); g.fill();
        g.fillStyle = '#fff1dc'; g.fillRect(w * (x + 0.125) - 1.5, y, 3, 50);
      }
      g.fillStyle = vgrad(g, 0, e, ['#ff8fbb', '#dc4584']); g.beginPath(); g.moveTo(0, e); g.quadraticCurveTo(w * 0.36, e * 0.62, w * 0.5, 8); g.quadraticCurveTo(w * 0.64, e * 0.62, w, e); g.closePath(); g.fill();
      g.fillStyle = '#fff1dc'; rbox(g, -4, e - 7, w + 8, 12, 6); g.fill();
      oval(g, w * 0.5, 7, 6, 6, '#ffd968'); oval(g, w * 0.5, e * 0.66, w * 0.08, w * 0.08, '#fff1dc'); oval(g, w * 0.5, e * 0.66, w * 0.058, w * 0.058, '#ffd68a');
    });
  }
  function padArt(U, c) {      // 떨어진 인형을 받아 주는 작은 방석
    return sprite(8 * U, 2.6 * U, (g, W, H) => {
      g.fillStyle = vgrad(g, 0, H, [c[0], c[1]]); rbox(g, 1, H * 0.12, W - 2, H * 0.82, H * 0.4); g.fill();
      oval(g, W / 2, H * 0.34, W * 0.4, H * 0.2, 'rgba(255,255,255,.35)');
      g.strokeStyle = '#fff6e8'; g.lineWidth = 1.6; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(W * 0.14, H * 0.66); g.lineTo(W * 0.86, H * 0.66); g.stroke();
    });
  }

  function rainbowArt(W) {
    return sprite(W * 1.3, W * 0.7, (g, w, h) => {
      ['#ff8fa8', '#ffbd7a', '#ffe58a', '#a8efb4', '#8fd4ff', '#b9a8ff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = W * 0.035; g.beginPath(); g.arc(w / 2, h, w / 2 - W * 0.04 - i * W * 0.035, Math.PI, TAU); g.stroke(); });
    });
  }

  function layout() {
    const box = G.el.getBoundingClientRect(), W = Math.max(280, box.width), H = Math.max(420, box.height), dpr = Math.min(2, window.devicePixelRatio || 1);
    G.W = W; G.H = H; G.dpr = dpr; G.at = box.width + 'x' + box.height; G.cv.width = Math.round(W * dpr); G.cv.height = Math.round(H * dpr);
    const U = G.U = Math.min(W / 36, H / 74);
    const was = G.hud.hidden; G.hud.hidden = false;
    const bar = G.hud.querySelector('.tw-mid').getBoundingClientRect(), nx = G.hud.querySelector('.tw-next').getBoundingClientRect();
    G.hud.hidden = was;
    G.railY = bar.bottom - box.top + 12; G.baseY = H * 0.83; G.topY = H * 0.66; G.hang = G.railY + 44;      // 집게에 달린 인형의 머리 높이
    G.mapT = Math.max(nx.bottom - box.top, G.railY) + 44; G.mapB = H * 0.68;
    G.ruleBox.style.top = Math.round(H * 0.4) + 'px'; G.windY = H * 0.4 + Math.min(90, H * 0.125);
    G.spr = {};
    G.sky = SKY.map((c) => { const s = canvas(2, 256), g = s.getContext('2d'); g.fillStyle = vgrad(g, 0, 256, c); g.fillRect(0, 0, 2, 256); return s; });
    G.skyC = canvas(G.cv.width, G.cv.height); G.tone = -1;
    G.moon = moonArt(W * 0.11); G.bigMoon = moonArt(W * 0.34); G.rainbow = rainbowArt(W);
    G.clouds = [cloudArt(W * 0.5, '#fff3f8', '#e6bde8'), cloudArt(W * 0.34, '#ffe4ee', '#c9a6e8'), cloudArt(W * 0.66, '#ffffff', '#f2c3dc')];
    G.planets = [planetArt(W * 0.09, '#ffd9a8', '#e8688f', '#ffe9b0'), planetArt(W * 0.065, '#b8f6e6', '#3a8ed0'), planetArt(W * 0.05, '#e4c8ff', '#7a54d8')];
    G.city = cityArt(W); G.house = houseArt(W * 0.3, 66 * U + 120); G.roof = roofArt(W, Math.max(230, H - G.baseY + 60), U);
    G.pads = [padArt(U, ['#9fe8d8', '#4fbfa8']), padArt(U, ['#ffe39a', '#f0ae3c'])];
  }

  const typeAt = (i) => G.seq[i % G.seq.length];
  const snd = (k) => { try { if (G && G.o.snd) G.o.snd(k); } catch (e) { /* 소리는 없어도 된다 */ } };
  const buzz = (ms) => { try { if (G && G.o.buzz) G.o.buzz(ms); } catch (e) { /* 없어도 된다 */ } };
  function setSeq(n) {
    const R = rnd(n * 104729 + 7), kinds = kindsFor(n);
    G.seq = []; while (G.seq.length < 400) { const b = shuffle(kinds.slice(), R); if (b.length > 1 && G.seq.length && b[0] === G.seq[G.seq.length - 1]) b.push(b.shift()); G.seq.push(...b); }
    for (const t of kinds) fetchArt(t);
    clearTimeout(G.poll); pollArt();
  }
  const built = (n) => Array.from({ length: n }, (_, i) => ({ t: typeAt(i), r: R0, sq: 0, sv: 0 }));
  function nextSpec() { G.p = spec(G.seed, G.i, G.S.h); }
  function newGame(from, again) {
    if (!pay()) { mapCard(); return; }
    D.plays++; save(); setSeq(D.plays);
    const S = G.S = fresh(Math.min(TOP, from || 0));
    G.seed = D.plays * 104729 + 11; G.i = 0; G.doll = S.h; G.dolls = built(S.h); nextSpec();
    G.loose = []; G.sat = []; G.phase = 'aim'; G.t = 0; G.ph = -0.6; G.amp = G.p.A; G.cx = 0; G.cx0 = 0; G.camX = 0; G.enter = -0.7; G.big = null; G.flash = 0; G.fall = null; G.toast = 0;
    G.run = { gold: 0, coin: 0 }; G.fl = S.h; G.plant = 1;
    for (const p of G.parts) p.life = 0;
    for (const p of G.texts) p.life = 0;
    G.playing = true; G.state = 'play';
    G.card.innerHTML = ''; G.card.hidden = true; G.hud.hidden = false;
    G.els.seenN = G.els.seenC = G.els.seenX = null;
    const box = G.el.getBoundingClientRect(); if (G.at !== box.width + 'x' + box.height) layout();      // 그림은 화면 크기가 바뀔 때만 다시 만든다
    hud();
    G.cam = camWant();
    G.seenSeg = again ? segOf(S.h) : -1; showRule();
    snd('start');
  }
  function heightTo(n) { let y = 0; const L = G.dolls; for (let i = 0; i < n && i < L.length; i++) y += spr(L[i].t, L[i].r).step; return y; }
  const camWant = () => Math.max(0, heightTo(G.S.h) - (G.baseY - G.topY) / G.U);
  function swayAt(i, n) {
    if (n < 2) return 0;
    const k = (i + 1) / n;
    return Math.sin(G.wt * SWAY_W) * G.sw * k * k;
  }
  const RULE = [null,
    ['더 넓고 빠르게, 가끔 멈칫', '<path d="M4 20H36M4 20l6-6M4 20l6 6M36 20l-6-6M36 20l-6 6"/><path d="M16 6v8M24 6v8"/>'],
    ['바람을 보고 누르세요', '<path d="M4 14H24q7 0 6-6t-7-3M4 22H31q7 0 5 7t-8 3M4 30H18"/>'],
    ['크기가 제각각', '<circle cx="13" cy="26" r="9"/><circle cx="30" cy="30" r="5"/><circle cx="28" cy="11" r="7"/>'],
    ['탑이 흔들려요', '<rect x="12" y="27" width="16" height="8" rx="4"/><rect x="14" y="17" width="16" height="8" rx="4"/><rect x="10" y="7" width="16" height="8" rx="4"/><path d="M5 8q-3 6 0 12M35 16q3 6 0 12"/>'],
    ['여기부터 기록 도전', '<path d="M20 4l4.700 10 11 1.200-8.200 7.400 2.300 10.800L20 28l-9.800 5.400 2.300-10.800L4.300 15.200l11-1.200z"/>']];
  function showRule() {
    const s = segOf(G.S.h), el = G.ruleBox;
    if (s === G.seenSeg) return;
    G.seenSeg = s; clearTimeout(G.ruleT);
    if (!RULE[s]) { el.hidden = true; return; }
    el.innerHTML = '<svg viewBox="0 0 40 40" fill="none" stroke="#ee3483" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + RULE[s][1] + '</svg><span>' + T(RULE[s][0]) + '</span>';
    el.hidden = false;
    G.ruleT = setTimeout(() => { el.hidden = true; }, 3200);
  }
  function drop() {
    if (!G || G.state !== 'play' || G.phase !== 'aim' || G.enter < 0.75) return;
    const t = typeAt(G.doll), s = spr(t, G.p.r), headCm = (G.baseY - G.hang) / G.U + G.cam, y = headCm - s.hc;
    G.fall = { t, r: G.p.r, x: G.cx, x0: G.cx, y, y0: y, vy: 0, drift: G.p.drift };
    G.phase = 'fall'; G.hint.hidden = true;
    if (D.paid) { sync(); D.paid = 0; save(); }
  }
  function puff(x, y, n, spread, kind) {
    for (const p of G.parts) {
      if (n <= 0) break;
      if (p.life > 0) continue;
      n--;
      const a = Math.random() * TAU, side = n % 2 ? 1 : -1;
      p.kind = kind; p.life = p.max = kind === 2 ? 1.1 + Math.random() * 0.8 : 0.45 + Math.random() * 0.25;
      if (kind === 0) { p.x = x + side * spread * (0.4 + Math.random() * 0.6); p.y = y; p.vx = side * (4 + Math.random() * 6); p.vy = Math.random() * 4; p.r = 0.5 + Math.random() * 0.6; p.c = '#fff6ee'; }
      else { p.x = x + Math.cos(a) * spread * 0.5; p.y = y + Math.sin(a) * spread * 0.4; p.vx = Math.cos(a) * (6 + Math.random() * 10); p.vy = Math.sin(a) * 8 + (kind === 2 ? 14 : 5); p.r = 0.22 + Math.random() * 0.28; p.c = ['#ffd968', '#ff8fbb', '#9fe8d8', '#cdb4ff', '#fff6e8'][n % 5]; }
    }
  }
  function say(text, x, y, size, color) {
    let p = G.texts.find((q) => q.life <= 0) || G.texts[0];
    p.text = text; p.x = x; p.y = y; p.size = size; p.color = color; p.life = 1.1;
  }
  function loosen(d, x, y, dir, k) {      // 탑에서 벗어난 인형: 빙그르 날아 방석으로
    G.loose.push({ t: d.t, r: d.r, x, y, vx: dir * (9 + k * 2.5), vy: 24 + k * 6, a: 0, va: dir * (2.6 + (k % 4) * 0.7), rest: false, sq: 0, sv: 0 });
    if (G.loose.length > 24) G.loose.shift();
  }
  function reachFlag(n) {
    const S = G.S;
    sync(); D.flag = Math.max(D.flag, n); D.best = Math.max(D.best, n); save();
    const got = prize(n);
    G.big = { n, life: 2.3, got }; G.plant = 0; G.gift = n === TOP && !!got;
    G.phase = 'cheer'; G.t = 2.2;
    puff(S.xs[n - 1], heightTo(n) + 4, 40, 9, 2);
    snd('start'); buzz([18, 30, 28]);
  }
  function land() {
    const S = G.S, f = G.fall, n = S.h, topX = n ? S.xs[n - 1] + swayAt(n - 1, n) : 0, y = heightTo(n), d = f.x - topX, s = spr(f.t, f.r);
    const res = judge(S, f.r, d);
    G.fall = null;
    if (res === 'miss') {
      loosen(f, f.x, y, d > 0 ? 1 : -1, 0);
      G.sat.push(f.t);
      G.phase = 'settle'; G.t = 0.55; snd(0.8);
    } else {
      G.dolls.length = n;
      G.dolls.push({ t: f.t, r: f.r, sq: 0.26, sv: 0 });
      for (let i = 1; i <= 3 && n - i >= 0; i++) G.dolls[n - i].sq += 0.11 / i;
      puff(f.x, y, 9, s.wc * 0.45, 0);
      G.phase = 'settle'; G.t = 0.28;
      sync(); D.best = Math.max(D.best, S.peak);
      const got = stacked(1); G.run.gold += got.gold; G.run.coin += got.coin;
      if (got.coin) { say(T('코인 +1'), f.x, y + s.hc + 6, 20, '#ffd968'); snd(2); }
      if (res === 'perfect') {
        const x = S.xs[n], c = Math.min(S.combo, 6);
        G.dolls[n].sq = 0.36;
        puff(x, y + s.hc * 0.4, 10 + c * 4, s.wc * 0.55, 1);
        G.flash = 1; G.ringX = x; G.ringY = y + s.hc * 0.45; G.ringR = s.wc * (0.5 + c * 0.07); G.glow = c;
        say(S.combo > 1 ? 'PERFECT x' + S.combo : 'PERFECT', x, y + s.hc + 2, 25, S.combo > 1 ? '#ffd968' : '#ff72aa');
        snd(1 + (Math.pow(2, c / 6) - 1) / 0.4); buzz(18);      // 이어질수록 한 음씩 높게
        if (S.back) { G.sat.pop(); say(T('방석 +1'), x, y + s.hc + 6, 20, '#9fe8d8'); }
      } else if (res === 'ok') snd(1);
      if (res === 'slide') { G.phase = 'wobble'; G.t = 0.5; }
      else if (S.flag) reachFlag(S.flag);
    }
    D.best = Math.max(D.best, S.peak);
    hud();
  }
  function slide() {
    const S = G.S, dir = S.lean < 0 ? -1 : 1;
    let y = heightTo(G.dolls.length);
    for (let i = G.dolls.length - 1, k = 0; i >= S.h; i--, k++) { const d = G.dolls[i]; y -= spr(d.t, d.r).step; loosen(d, i < S.h ? S.xs[i] : S.out && S.out[i - S.h] || 0, y, dir, k); G.sat.push(d.t); }
    G.sat.length = Math.min(G.sat.length, 3 - Math.max(0, S.cushions));
    G.dolls.length = S.h;
    G.phase = 'settle'; G.t = 0.8; snd(0.8); hud();
  }
  function collapse() { G.phase = 'collapse'; G.t = 1.3; G.ct = 0; G.sw = 0; G.stop = Math.max(G.S.base, G.S.h - 14); snd(0.8); buzz(40); }
  function step(dt) {
    const S = G.S;
    G.wt += dt;
    G.enter = Math.min(1, G.enter + dt * 4);
    const p = G.p, n = G.dolls.length;
    G.gust += ((p.wind ? p.wind * 55 + Math.sign(p.wind) * 60 : 0) - G.gust) * Math.min(1, dt * 5); G.blow += G.gust * dt;      // 바람에 날린 거리(px). 방향이 바뀌어도 잎과 구름이 건너뛰지 않는다
    G.amp += (p.A - G.amp) * Math.min(1, dt * 3);
    G.sw += ((G.phase === 'collapse' ? 0 : swayAmp(S, p)) - G.sw) * Math.min(1, dt * 2);
    const center = S.h ? S.xs[S.h - 1] : 0;
    G.cx0 += (center - G.cx0) * Math.min(1, dt * 3);
    G.ph += p.W * dt;
    G.cx = G.cx0 + swingX(p, G.ph) * (G.amp / p.A);
    G.camX += (center - G.camX) * Math.min(1, dt * 2.5);
    G.cam += (camWant() - G.cam) * Math.min(1, dt * 3.2);
    G.fl += (S.h - G.fl) * Math.min(1, dt * 2.5);
    G.plant = Math.min(1, G.plant + dt * 1.4);
    for (const d of G.dolls) if (d.sq || d.sv) { d.sv += (-d.sq * 230 - d.sv * 13) * dt; d.sq += d.sv * dt; if (Math.abs(d.sq) < 0.002 && Math.abs(d.sv) < 0.02) d.sq = d.sv = 0; }
    if (G.phase === 'fall') {
      const f = G.fall, to = heightTo(n); f.vy += 200 * dt; f.y -= f.vy * dt;
      const k = Math.min(1, Math.max(0, (f.y0 - f.y) / Math.max(1, f.y0 - to)));
      f.x = f.x0 + f.drift * Math.pow(k, 1.5);      // 바람에 밀린다
      if (f.y <= to) { f.y = to; f.x = f.x0 + f.drift; land(); }
    } else if (G.phase === 'wobble') { if ((G.t -= dt) <= 0) slide(); }
    else if (G.phase === 'settle' || G.phase === 'cheer') {
      if ((G.t -= dt) <= 0) {
        if (S.cushions <= 0) return collapse();
        const moon = G.phase === 'cheer' && G.gift;
        G.i++; G.doll++; G.phase = 'aim'; G.enter = 0; nextSpec(); hud();
        if (moon) moonCard(); else showRule();
      }
    } else if (G.phase === 'collapse') {
      G.ct -= dt;
      if (G.ct <= 0 && G.dolls.length > G.stop) {
        const i = G.dolls.length - 1, d = G.dolls[i], y = heightTo(i);
        loosen(d, S.xs[i] || 0, y, i % 2 ? 1 : -1, i % 3); G.dolls.pop(); puff(S.xs[i] || 0, y, 4, 4, 0); G.ct = 0.05;
      }
      if ((G.t -= dt) <= 0) return finish();
    }
    for (const l of G.loose) {
      if (l.sq || l.sv) { l.sv += (-l.sq * 230 - l.sv * 13) * dt; l.sq += l.sv * dt; }
      if (l.rest) continue;
      l.vy -= 90 * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a += l.va * dt;
      if (l.vy < 0 && G.cam < 14) {      // 바닥이 보이면 옆 방석에 폭
        const side = l.vx > 0 ? 1 : -1, px = side * (G.W / 2 / G.U - 4);
        if (l.y < 5) { l.x += (px - l.x) * Math.min(1, dt * 12); }
        if (l.y <= 0.9) { l.y = 0.9 + (G.loose.filter((q) => q.rest && q.pad === side).length % 4) * 3.4; l.x = px; l.a = side * 0.16; l.rest = true; l.pad = side; l.sq = 0.3; puff(px, 1, 7, 3.4, 0); }
      }
      if (l.y < G.cam - 40) l.rest = true;
    }
    for (const q of G.parts) if (q.life > 0) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.kind === 2) q.vy -= 26 * dt; else { q.vx *= 1 - dt * 4; q.vy *= 1 - dt * 4; } }
    for (const q of G.texts) if (q.life > 0) { q.life -= dt; q.y += dt * 3; }
    if (G.big && (G.big.life -= dt) <= 0) G.big = null;
    if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2.2);
  }

  const sx = (x) => G.W / 2 + (x - G.camX) * G.U;
  const sy = (y) => G.baseY - (y - G.cam) * G.U;
  function doll(s, x, y, sq, ang) {      // x,y = 바닥 가운데(화면 px)
    const g = G.g;
    g.save(); g.translate(x, y); if (ang) g.rotate(ang); if (sq) g.scale(1 + sq * 0.6, 1 - sq);
    g.drawImage(s.c, -s.w / 2, -s.h, s.w, s.h);
    g.restore();
  }
  function background() {
    const g = G.g, W = G.W, H = G.H, U = G.U, lift = G.cam * U, fl = G.fl, K = H * 0.035;      // K = 먼 것이 한 층에 내려가는 px
    const z = Math.max(0, Math.min(SKY.length - 1.001, (fl - 5) / 10)), i = Math.floor(z), k = z - i;
    const tone = Math.round(z * 40);
    if (G.tone !== tone) {
      G.tone = tone; const q = G.skyC.getContext('2d');
      q.drawImage(G.sky[i], 0, 0, G.skyC.width, G.skyC.height);
      if (k > 0.004) { q.globalAlpha = k; q.drawImage(G.sky[i + 1], 0, 0, G.skyC.width, G.skyC.height); q.globalAlpha = 1; }
    }
    g.drawImage(G.skyC, 0, 0, W, H);
    const night = Math.max(0.15, Math.min(1, (fl - 24) / 10));
    g.fillStyle = '#fff6dc';
    for (const d of G.dots) {
      const y = (d.y * H + lift * d.p * 0.2) % (H * (fl < 14 ? 1.6 : 1));
      g.globalAlpha = night * d.a * (0.75 + 0.25 * Math.sin(G.wt * d.f + d.y * 40));
      g.beginPath(); g.arc(d.x * W, y, d.r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    const near = Math.max(0, Math.min(1, (fl - 34) / 16));
    {
      const M = G.bigMoon, e = near * near * (3 - 2 * near), w = G.moon.w + (M.w - G.moon.w) * e;
      const mx = W * (0.2 + 0.3 * e), y0 = G.railY + 20 + G.moon.w / 2, y1 = G.railY - M.w * 0.05 + H * 0.14, my = y0 + (y1 - y0) * e + Math.max(0, fl - 50) * K * 2;
      if (my - w / 2 < H) g.drawImage((near ? M : G.moon).c, mx - w / 2, my - w / 2, w, w);
    }
    const ry = H * 0.34 - (25 - fl) * K * 2.2;
    if (ry > -G.rainbow.h && ry < H) { g.globalAlpha = 0.8; put(G.rainbow, W / 2 - G.rainbow.w / 2, ry); g.globalAlpha = 1; }
    if (fl > 44) for (let j = 0; j < 9; j++) {
      const p = G.planets[j % 3], y = H * 0.3 - (52 + j * 8 - fl) * K;
      if (y > -p.h && y < H) put(p, W * (j % 2 ? 0.02 : 0.98) - p.w * (j % 2 ? 0.1 : 0.9) + Math.sin(G.wt * 0.2 + j) * 6, y);
    }
    for (let j = 0; j < G.cl.length; j++) {
      const c = G.cl[j], s = G.clouds[c.k], y = H * 0.34 - (c.f - fl) * K * 1.6;
      if (y < -s.h || y > H) continue;
      const span = W + s.w, x = ((c.x * span + G.wt * c.v + G.blow * 0.12) % span + span) % span - s.w;
      g.globalAlpha = c.a; put(s, x, y); g.globalAlpha = 1;
    }
    const cy = G.baseY - 130 + lift * 0.55;
    if (cy < H) put(G.city, 0, cy);
    const gy = G.baseY + lift - 40;
    const hy = sy(66);      // 옆 가게의 지붕이 10층쯤에 온다
    if (hy < H && hy > -G.house.h) put(G.house, W - G.house.w * 0.84 - G.camX * U * 0.3, hy);
    if (gy < H) put(G.roof, -G.camX * U * 0.3, gy);
  }
  function flag(n, x, y, k) {
    const g = G.g, U = G.U, w = Math.sin(G.wt * 4 + n) * U * 0.3, px = x + U * 6, ty = y - U * 5.6 - (1 - k) * U * 9;
    g.strokeStyle = '#ffe9c2'; g.lineWidth = U * 0.36; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + U * 2.8, y - U * 0.3 - (1 - k) * U * 9); g.lineTo(px, ty); g.stroke();
    oval(g, px, ty - U * 0.3, U * 0.5, U * 0.5, '#ffd968');
    g.fillStyle = n % 20 ? '#ff5f9e' : '#4fbfa8';
    g.beginPath(); g.moveTo(px, ty); g.quadraticCurveTo(px + U * 2, ty - U * 0.3 + w, px + U * 4.8, ty + U * 0.5 + w); g.lineTo(px + U * 3.8, ty + U * 1.5 + w); g.lineTo(px + U * 4.6, ty + U * 2.8 + w); g.quadraticCurveTo(px + U * 2, ty + U * 2.2 + w, px - U * 0.3, ty + U * 2.6); g.closePath(); g.fill();
    g.fillStyle = '#fff6e8'; g.font = G.font[15]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, px + U * 2, ty + U * 1.35 + w * 0.6);
  }
  function ribbon(x, y, w, h) {
    const g = G.g;
    const by = y + h * 0.03, r = w * 0.09;
    g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * 0.38, y - h * 0.09); g.quadraticCurveTo(x, y + h * 0.15, x + w * 0.38, y - h * 0.09);
    g.strokeStyle = '#c92f70'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#ff72aa'; g.lineWidth = 4; g.stroke();
    for (const d of [-1, 1]) { g.save(); g.translate(x + d * r * 1.05, by); g.rotate(d * 0.35); oval(g, 0, 0, r * 1.15, r * 0.78, '#c92f70'); oval(g, 0, 0, r * 0.95, r * 0.58, '#ff72aa'); g.restore(); }
    oval(g, x, by, r * 0.5, r * 0.5, '#ffd968');
  }
  function worry(x, y, s, k) {
    const g = G.g, ex = s.w * 0.2, ey = y - s.h * 0.6;
    g.strokeStyle = '#3a2450'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - ex - 4, ey + 1); g.lineTo(x - ex + 4, ey - 3); g.moveTo(x + ex + 4, ey + 1); g.lineTo(x + ex - 4, ey - 3); g.stroke();
    const dx = x + (k % 2 ? 1 : -1) * s.w * 0.4, dy = y - s.h * 0.62 + (G.wt * 14 + k * 5) % 9;
    g.fillStyle = '#9fdcff'; g.beginPath(); g.moveTo(dx, dy - 7); g.quadraticCurveTo(dx + 6, dy + 1, dx, dy + 4); g.quadraticCurveTo(dx - 6, dy + 1, dx, dy - 7); g.fill();
  }
  function claw(x, headY, s, open, tilt, back) {
    const g = G.g, hw = s.w * 0.5 + 3, hubY = headY - 8;
    const tipY = headY + s.h * 0.56, spread = hw * (1 + open * 0.34), tip = tipY - open * s.h * 0.2;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (back) {
      g.strokeStyle = '#b9a5d8'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, hubY); g.quadraticCurveTo(x + 6, headY + s.h * 0.1, x + 2, headY + s.h * 0.3); g.stroke();
      return;
    }
    g.strokeStyle = '#e9ddff'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - tilt, G.railY); g.lineTo(x, hubY - 14); g.stroke();
    g.fillStyle = '#e8478a'; rbox(g, x - tilt - 17, G.railY - 8, 34, 15, 7); g.fill();
    oval(g, x - tilt - 8, G.railY - 4, 6, 2.6, 'rgba(255,255,255,.5)');
    for (const d of [-1, 1]) {
      const ex = x + d * (spread - 7 + open * 3), ey = tip + 9;
      for (let pass = 0; pass < 3; pass++) {
        g.strokeStyle = pass === 0 ? '#8566b4' : pass === 1 ? '#ded0f6' : '#fff'; g.lineWidth = pass === 0 ? 12 : pass === 1 ? 8 : 2.4;
        g.beginPath(); g.moveTo(x + d * 11, hubY);
        g.bezierCurveTo(x + d * spread * 0.8, hubY - 4, x + d * (spread + 9), headY + s.h * 0.18, x + d * (spread + 1), tip - 2);
        g.quadraticCurveTo(x + d * (spread - 1), tip + 6, ex, ey); g.stroke();
      }
      oval(g, ex, ey, 6.4, 6.4, '#c92f70'); oval(g, ex, ey - 1, 5.6, 5.4, '#ff72aa'); oval(g, ex - 2, ey - 3, 1.8, 1.5, '#fff');
      oval(g, x + d * spread * 0.62, hubY + 2, 4.2, 4.2, '#8566b4'); oval(g, x + d * spread * 0.62, hubY + 2, 2.6, 2.6, '#ffd968');
    }
    g.fillStyle = '#fff3e0'; rbox(g, x - 8, hubY - 19, 16, 9, 4); g.fill();
    oval(g, x, hubY, 22, 15.5, '#b8266a'); oval(g, x, hubY - 2, 21, 14.5, '#ff5f9e'); oval(g, x - 8, hubY - 9, 6.5, 3.6, 'rgba(255,255,255,.65)');
    g.fillStyle = '#fff3e0'; rbox(g, x - 21, hubY + 1, 42, 6.5, 3.2); g.fill();
    oval(g, x, hubY - 6, 4.4, 4.4, '#ffd968'); oval(g, x - 1.2, hubY - 7.2, 1.4, 1.4, '#fff');
  }
  function wind() {
    const g = G.g, w = G.p.wind, W = G.W, a = Math.abs(w), d = w > 0 ? 1 : -1;
    for (let i = 0; i < 4 + a * 5; i++) {
      const x = (((i * 97 + G.blow * (0.7 + (i % 5) * 0.12)) % (W + 60)) + W + 60) % (W + 60) - 30, y = G.railY + 60 + (i * 131) % (G.H * 0.5) + Math.sin(G.wt * 3 + i) * 9;
      g.save(); g.translate(x, y); g.rotate(G.blow * 0.03 + i);
      oval(g, 0, 0, 6, 3, i % 3 ? '#9fe29a' : '#ffc46b'); g.restore();
      if (i % 3 === 0) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - d * (14 + a * 8), y + 5); g.lineTo(x - d * 8, y + 5); g.stroke(); }
    }
    const x = W / 2 - d * 50, y = G.windY, len = 20 + a * 8, sag = (3 - a) * 8 + Math.sin(G.wt * (6 + a * 3)) * 2;
    g.fillStyle = 'rgba(36,20,80,.55)'; rbox(g, W / 2 - 70, y - 20, 140, 40, 20); g.fill();
    g.strokeStyle = '#fff3e0'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y + 13); g.stroke();
    g.fillStyle = '#ff72aa'; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + d * len, y - 6 + sag * 0.6); g.lineTo(x, y + 3); g.fill();
    g.lineWidth = 4;
    for (let i = 0; i < 3; i++) { const cx = W / 2 + d * (12 + i * 16); g.strokeStyle = i < a ? '#ffd968' : 'rgba(255,246,232,.22)'; g.beginPath(); g.moveTo(cx - d * 5, y - 8); g.lineTo(cx + d * 4, y); g.lineTo(cx - d * 5, y + 8); g.stroke(); }
  }
  function sideMap() {
    const g = G.g, x = G.W - 17, t = G.mapT, b = G.mapB, at = (f) => b - (b - t) * Math.min(TOP, f) / TOP;
    g.fillStyle = 'rgba(36,20,80,.45)'; rbox(g, x - 9, t - 20, 18, b - t + 32, 9); g.fill();
    g.strokeStyle = 'rgba(255,246,232,.5)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, b); g.lineTo(x, t); g.stroke();
    g.strokeStyle = '#ffd968'; g.beginPath(); g.moveTo(x, b); g.lineTo(x, at(G.fl)); g.stroke();
    for (const f of [10, 20, 30, 40]) {
      const y = at(f), on = D.flag >= f;
      g.fillStyle = on ? '#ff5f9e' : '#bfb2e0'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x - 10, y - 5.5); g.lineTo(x, y - 2); g.fill();
      oval(g, x, y, 2.6, 2.6, on ? '#ffd968' : '#bfb2e0');
    }
    const nf = nextFlag(G.S.h);
    if (nf) {      // 다음 깃발의 층수
      const y = nf === TOP ? t - 9 : at(nf) - 5;
      g.fillStyle = '#ffd968'; rbox(g, x - 38, y - 9, 26, 18, 9); g.fill();
      g.fillStyle = '#5a3400'; g.font = G.font[15]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nf, x - 25, y + 1);
    }
    oval(g, x, t - 9, 7.5, 7.5, '#ffe9ac'); oval(g, x - 3.5, t - 11, 6, 6, 'rgba(60,40,110,.92)');
    const y = at(G.fl);
    oval(g, x, y, 7, 7, '#fff6e8'); oval(g, x, y, 4.6, 4.6, '#f0397f');
  }
  function draw() {
    const g = G.g, S = G.S, U = G.U, W = G.W, H = G.H;
    g.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
    background();
    for (let i = 0; i < G.pads.length; i++) { const p = G.pads[i], y = sy(0.9); if (y < H + 40) put(p, sx((i ? 1 : -1) * (W / 2 / U - 4)) - p.w / 2, y - p.h * 0.38); }
    const n = G.dolls.length, playing = G.state === 'play', scared = Math.abs(S.lean) > LIMIT * 0.55 && G.phase !== 'collapse';
    let y = 0;
    for (let i = 0; i < n; i++) {
      const d = G.dolls[i], s = spr(d.t, d.r), X = i < S.xs.length ? S.xs[i] : S.out && S.out[i - S.xs.length] !== undefined ? S.out[i - S.xs.length] : S.xs[S.xs.length - 1] || 0, py = sy(y);
      y += s.step;
      if (py < -60 || py - s.h > H) continue;
      const tremble = G.phase === 'wobble' && i >= S.h ? Math.sin(G.wt * 26 + i) * 0.45 : scared && i >= n - 4 && i >= S.base ? Math.sin(G.wt * 22 + i * 2) * 0.12 : 0;
      const sw = swayAt(i, n), x = sx(X + sw + tremble);
      doll(s, x, py + 2, d.sq, sw * 0.03 + (i >= S.base ? S.lean * 0.08 * (i + 1 - S.base) / Math.max(1, n - S.base) : 0));
      if (i < S.base && i % 2 === 0) ribbon(x, py, s.w, s.h);
      if (scared && i >= n - 4) worry(x, py + 2, s, i);
      if ((i + 1) % 10 === 0 && i + 1 <= S.base) flag(i + 1, x, py, i + 1 === S.base ? G.plant : 1);
    }
    for (const l of G.loose) {
      const s = spr(l.t, l.r), py = sy(l.y);
      if (py - s.h > H || py < -20) continue;
      if (l.rest) doll(s, sx(l.x), py, l.sq, l.a);
      else { g.save(); g.translate(sx(l.x), py - s.h / 2); g.rotate(l.a); g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore(); }
    }
    g.fillStyle = '#fff1dc'; rbox(g, -10, G.railY - 5, W + 20, 9, 4); g.fill();
    g.fillStyle = '#ff8fbb'; for (let x = 6; x < W; x += 26) { g.beginPath(); g.moveTo(x, G.railY - 5); g.lineTo(x + 10, G.railY - 5); g.lineTo(x + 3, G.railY + 4); g.lineTo(x - 7, G.railY + 4); g.fill(); }
    if (playing && G.p.wind && (G.phase === 'aim' || G.phase === 'fall')) wind();      // 집게 뒤에 그린다
    const cx = sx(G.cx), tilt = Math.cos(G.ph) * 5;
    if (playing && G.phase === 'aim') {
      const t = typeAt(G.doll), s = spr(t, G.p.r), e = 1 - G.enter, head = G.hang - e * e * 34;
      if (S.h < 3) {      // 첫 세 층만 떨어질 자리를 보여 준다
        const ly = sy(y);
        oval(g, cx, ly - 1, s.w * 0.34, U * 0.8, 'rgba(50,16,80,.28)');
        g.fillStyle = 'rgba(255,246,232,.6)';
        for (let q = head + s.h + 14; q < ly - 14; q += 15) { g.beginPath(); g.arc(cx, q, 2.1, 0, TAU); g.fill(); }
      }
      claw(cx, head, s, 0, tilt, true);
      doll(s, cx, head + s.h, 0, 0);
      claw(cx, head, s, 0, tilt, false);
    } else if (playing) {
      claw(cx, G.hang - 6, spr(typeAt(G.doll), G.p.r), 1, tilt, false);
      if (G.fall) { const f = G.fall, fs = spr(f.t, f.r), k = Math.min(1, f.vy / 120); doll(fs, sx(f.x), sy(f.y), -0.07 * k, f.drift * 0.04); }
    }
    if (G.flash > 0) {
      const k = 1 - G.flash, c = G.glow || 1, X = sx(G.ringX), Y = sy(G.ringY), rr = (G.ringR + k * 6) * U;
      const q = g.createRadialGradient(X, Y, 2, X, Y, rr * 1.2); q.addColorStop(0, 'rgba(255,240,180,' + (0.12 + c * 0.07) * G.flash + ')'); q.addColorStop(1, 'rgba(255,240,180,0)');
      g.fillStyle = q; g.fillRect(X - rr * 1.2, Y - rr * 1.2, rr * 2.4, rr * 2.4);
      g.strokeStyle = '#fff3c4'; g.globalAlpha = G.flash; g.lineWidth = 2 + G.flash * (2 + c);
      g.beginPath(); g.ellipse(X, Y, rr, (G.ringR * 0.72 + k * 4) * U, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
    }
    for (const p of G.parts) if (p.life > 0) {
      const k = p.life / p.max;
      g.globalAlpha = Math.min(1, k * 1.6) * (p.kind ? 1 : 0.85);
      const r = p.r * U * (p.kind ? 1 : 0.5 + (1 - k));
      if (p.kind === 2) { g.save(); g.translate(sx(p.x), sy(p.y)); g.rotate(p.life * 7 + p.r * 30); g.fillStyle = p.c; rbox(g, -r, -r * 0.55, r * 2, r * 1.1, r * 0.4); g.fill(); g.restore(); }
      else oval(g, sx(p.x), sy(p.y), r, r, p.c);
    }
    g.globalAlpha = 1;
    if (G.state !== 'map') sideMap();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const p of G.texts) if (p.life > 0 && !G.big) {
      const pop = 1 + Math.max(0, p.life - 0.9) * 2;
      g.save(); g.globalAlpha = Math.min(1, p.life * 2.5); g.translate(Math.max(80, Math.min(W - 80, sx(p.x))), sy(p.y)); g.scale(pop, pop);
      g.font = G.font[p.size]; g.lineWidth = 6; g.strokeStyle = '#43246b'; g.strokeText(p.text, 0, 0); g.fillStyle = p.color; g.fillText(p.text, 0, 0); g.restore();
    }
    g.globalAlpha = 1;
    if (G.big) banner(G.big);
  }
  function banner(b) {
    const g = G.g, k = Math.min(1, (2.3 - b.life) * 5), s = 0.5 + 0.5 * k + Math.sin(k * Math.PI) * 0.18;
    g.save(); g.globalAlpha = Math.min(1, b.life * 2); g.translate(G.W / 2, G.H * 0.4); g.scale(s, s);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 10; g.strokeStyle = '#fff6e8'; g.font = G.font[90]; g.strokeText(b.n, 0, -18); g.fillStyle = '#f0397f'; g.fillText(b.n, 0, -18);
    const label = T('{f} 도착', { f: T(NAMES[b.n]) });
    g.font = G.font[20]; let w = Math.max(148, g.measureText(label).width + 44);
    g.fillStyle = '#fff6e8'; rbox(g, -w / 2, 32, w, 38, 19); g.fill(); g.fillStyle = '#43246b'; g.fillText(label, 0, 52);
    if (b.got) {
      const z = b.got, text = z.gold ? T('골드') + ' +' + z.gold : z.furni ? T('달 탑') : itemName(z.item) + ' x' + z.n;
      w = g.measureText(text).width + 36;
      g.fillStyle = '#ffd968'; rbox(g, -w / 2, 78, w, 36, 18); g.fill(); g.fillStyle = '#5a3400'; g.fillText(text, 0, 97);
    }
    g.restore(); g.globalAlpha = 1;
  }

  function frame(now) {
    if (!G) return;
    G.raf = requestAnimationFrame(frame);
    const dt = G.last ? Math.min(0.1, Math.max(0, (now - G.last) / 1000)) : 0;
    G.last = now;
    if (document.hidden) return;
    if (G.playing) {
      G.acc += dt;
      while (G.acc >= STEP && G.playing) { G.acc -= STEP; step(STEP); }
      if (!G) return;
      const hint = G.state === 'play' && G.phase === 'aim' && G.S.h < 3 && D.best < 10;
      if (G.hint.hidden === hint) G.hint.hidden = !hint;
    } else G.wt += dt * 0.4;
    draw();
  }

  const PAD = ['#4fbfa8', '#f0ae3c', '#9a78dc'];
  const padSvg = (i, used, face) => '<span class="tw-pad' + (used ? ' used' : '') + '"><svg viewBox="0 0 40 20" aria-hidden="true"><path d="M4 6Q20 1 36 6Q41 12 36 17Q20 20 4 17Q-1 12 4 6Z" fill="' + PAD[i] + '"/><path d="M7 7Q20 3 33 7Q20 11 7 7Z" fill="#fff" opacity=".45"/><path d="M8 14H32" stroke="#fff6e8" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/></svg>' + (used ? '<i>' + face + '</i>' : '') + '</span>';
  const faceOf = (t) => { try { return G.o.face ? G.o.face(t.id) : ''; } catch (e) { return ''; } };
  function hud() {
    const S = G.S, H = G.els;
    if (H.seenN !== S.h) { H.seenN = S.h; H.floor.innerHTML = T('{n}층', { n: '<b>' + S.h + '</b>' }); H.pill.classList.remove('bump'); void H.pill.offsetWidth; H.pill.classList.add('bump'); }
    const c = Math.max(0, S.cushions);
    if (H.seenC !== c) {
      H.seenC = c;
      G.sat.length = Math.min(G.sat.length, 3 - c);
      while (G.sat.length < 3 - c) G.sat.push(typeAt(G.doll));
      H.pads.innerHTML = [0, 1, 2].map((i) => padSvg(i, i >= c, i >= c ? faceOf(G.sat[2 - i]) : '')).join('');
      H.pads.setAttribute('aria-label', T('{n}개', { n: c }));
    }
    const nx = typeAt(G.doll + 1), r = spec(G.seed, G.i + 1, S.h + 1).r, key = nx.id + r;
    if (H.seenX !== key) { H.seenX = key; H.next.innerHTML = faceOf(nx); H.next.firstElementChild && (H.next.firstElementChild.style.transform = 'scale(' + (1 + (r / R0 - 1) * 1.6).toFixed(2) + ')'); }
  }
  const x = () => '<button class="sk-round x" data-tw="close" aria-label="' + T('닫기') + '">' + SK.ic('x') + '</button>';
  const show = (html, cls) => { G.card.innerHTML = '<div class="box u ' + cls + '">' + html + '</div>'; G.card.hidden = false; G.shown = performance.now(); };
  const costTag = () => D.paid ? '' : '<span class="u-cost" aria-label="' + T('골드') + ' ' + PRICE + '">' + goldIc() + PRICE + '</span>';
  const playBtn = (t, a, o) => SK.btn(T(t), 'data-tw="' + a + '"' + (can() ? '' : ' disabled'), Object.assign({ cost: costTag() }, o));
  const purse = () => P.store && P.me ? '<p class="tw-purse">' + P.store.goldPill() + (can() ? '' : '<em>' + T('골드 {n} 부족', { n: PRICE - gold() }) + '</em>') + '</p>' : '';
  const lobbyBtn = () => SK.btn(T('로비'), 'data-tw="close"', { q: 1, ic: 'home' });
  const itemName = (id) => { const it = P.store && P.store.item(id); return it ? it.name : id; };
  const goldIc = () => P.store ? P.store.coin : '', coinIc = () => P.coins ? P.coins.icon : '';
  const moonSvg = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="#ffe28a" stroke="#d99a2b" stroke-width="2"/><circle cx="14" cy="15" r="3.500" fill="#f2c25a"/><circle cx="25" cy="25" r="5" fill="#f2c25a"/><circle cx="26" cy="12" r="2" fill="#f2c25a"/></svg>';
  const flagSvg = (c) => '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 36V5" stroke="#b9855a" stroke-width="3.500" stroke-linecap="round"/><path d="M12 6Q21 3 33 9L27 14L33 21Q22 17 12 21Z" fill="' + c + '"/></svg>';
  const houseSvg = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 20L20 7L36 20Z" fill="#ff7fb0"/><rect x="9" y="19" width="22" height="15" rx="3" fill="#ffe2bd"/><rect x="16" y="23" width="8" height="11" rx="3" fill="#c9707e"/></svg>';
  const furniPic = () => { try { const u = P.furniThumb && P.furniThumb('moontower'); return u ? '<img alt="" src="' + u + '">' : moonSvg; } catch (e) { return moonSvg; } };
  const prizePic = (n) => { const z = PRIZE[n]; return z.gold ? goldIc() + '<b>' + z.gold + '</b>' : z.furni ? furniPic() : (P.store ? P.store.icon(z.item) : '') + (z.n > 1 ? '<b>x' + z.n + '</b>' : ''); };
  function mapHtml() {
    const rows = [50, 40, 30, 20, 10, 0].map((n) => {
      const got = n && D.flag >= n, start = D.flag === n;
      const name = T(NAMES[n]);
      return '<li class="' + (got || !n ? 'got' : '') + (start ? ' start' : '') + '"><i>' + (n === TOP ? moonSvg : n ? flagSvg(got ? '#ff5f9e' : '#c9bfdc') : houseSvg) + '</i><b class="fit1">' + name + '</b><small>' + (n ? T('{n}층', { n }) : '') + '</small><span>' + (!n ? '' : D.z.includes(n) ? SK.DONE : prizePic(n)) + '</span></li>';
    }).join('');
    const best = Math.min(TOP, D.best);
    return '<div class="tw-map' + (D.best ? '' : ' first') + '"><ol>' + rows + '</ol>' + (D.best ? '<em style="--at:' + (1 - best / TOP).toFixed(3) + '">' + T('{n}층', { n: D.best }) + '</em>' : '') + '</div>';
  }
  const chip = (icon, label) => '<li><i>' + icon + '</i><span>' + label + '</span></li>';
  const gotList = (gold, coins, more) => { const h = (gold ? chip(goldIc(), T('골드') + ' +' + gold) : '') + (coins ? chip(coinIc(), T('코인 +1')) : '') + (more || ''); return h && '<ul class="tw-got">' + h + '</ul>'; };
  function mapCard() {
    G.state = 'map'; G.playing = false; G.hud.hidden = true; G.hint.hidden = true; G.ruleBox.hidden = true; G.big = null;
    roll();
    const old = { gold: 0, coin: 0, more: '' }, p = D.p;
    if (p) { D.p = 0; const got = stacked(p); old.gold += got.gold; old.coin += got.coin; }      // 옛 저장: 앱이 꺼져 받지 못한 층
    for (const n of FLAGS) {      // 옛 기록으로 꽂힌 깃발의 새 상
      const z = n <= D.flag && prize(n); if (!z) continue;
      if (z.gold) old.gold += z.gold; else old.more += chip(z.furni ? furniPic() : P.store.icon(z.item), z.furni ? T('달 탑') : itemName(z.item) + ' x' + z.n);
    }
    const goldLeft = left();
    setSeq(D.plays + 1); G.S = fresh(D.flag); G.dolls = built(D.flag); G.loose = []; G.doll = D.flag; G.i = 0; G.seed = 1; nextSpec(); G.phase = 'idle'; G.fl = D.flag; G.plant = 1; G.sw = 0; G.camX = 0;
    G.cam = camWant();
    const gifts = gotList(old.gold, old.coin, old.more);
    if (gifts) { show('<h2 class="fit1">' + T('받지 않은 보상') + '</h2>' + gifts + '<div class="u-btns">' + SK.btn(T('받기'), 'data-tw="got"') + '</div>', 'tw-result'); return; }
    const row = (pic, t, s, end, done) => SK.row({ pic, t, s, end: done ? SK.DONE : end, cls: done ? 'done' : '' });
    show(x() + '<h2 class="fit1">' + T('인형 탑 쌓기') + '</h2>' + mapHtml() +
      '<div class="u-list">' + row(coinIc(), T('오늘 10층 쌓기'), Math.min(10, D.n) + '/10', T('코인 +1'), D.c) + row(goldIc(), T('1층에 골드 1'), '', T('{n} 남음', { n: goldLeft }), !goldLeft) +
      '</div>' + purse() + '<div class="u-btns">' + playBtn('시작', 'start') + (D.flag ? '<div class="u-2">' + playBtn('처음부터', 'zero', { q: 1 }) + lobbyBtn() + '</div>' : lobbyBtn()) + '</div>', 'tw-start');
  }
  function moonCard() {
    G.state = 'moon'; G.playing = false;
    show(x() + '<h2 class="fit1">' + T('{f} 도착', { f: T('달') }) + '</h2><div class="tw-moon">' + furniPic() + '</div><p class="u-big fit1">' + T('달 탑') + '</p><p class="u-note fit1">' + T('내 방에 도착') + '</p><div class="u-btns">' + SK.btn(T('계속 쌓기'), 'data-tw="on"') + lobbyBtn() + '</div>', 'tw-result');
    snd('open');
  }
  function finish() {
    if (!G || G.state !== 'play') return;
    G.playing = false; G.state = 'result'; G.big = null; G.fall = null; G.hint.hidden = true; G.ruleBox.hidden = true;
    const peak = G.S.peak, got = G.run, fresh1 = peak > G.best0 && peak > 0;
    G.best0 = D.best;
    for (const t of kindsFor(D.plays + 1)) fetchArt(t);      // 다음 판의 인형 그림을 미리
    clearTimeout(G.poll); pollArt();
    const list = gotList(got.gold, got.coin, D.c ? '' : chip(coinIc(), Math.min(10, D.n) + '/10'));      // 오늘의 코인까지
    const top = typeAt(Math.max(0, G.doll));
    G.hud.hidden = true;
    show(x() + '<h2 class="fit1">' + farText(peak) + '</h2>' +
      '<div class="tw-score"><span class="tw-pal">' + faceOf(top) + '</span><div><b>' + T('{n}층', { n: peak }) + '</b><small>' + T('최고 기록') + ' ' + T('{n}층', { n: D.best }) + '</small>' + (fresh1 ? '<em>NEW</em>' : '') + '</div></div>' +
      list +
      purse() + '<div class="u-btns">' + playBtn('다시', 'again', { ic: 'again' }) + '<div class="u-2">' + SK.btn(T('지도'), 'data-tw="map"', { q: 1 }) + lobbyBtn() + '</div></div>', 'tw-result');
    snd('open');
  }

  function close() {
    if (!G) return;
    const g = G; G = null;
    cancelAnimationFrame(g.raf); clearTimeout(g.poll); clearTimeout(g.ruleT);
    window.removeEventListener('resize', g.onSize); document.removeEventListener('visibilitychange', g.onSee); document.removeEventListener('keydown', g.onKey);
    if (P.roomOver === g.over) P.roomOver = g.prevOver;
    g.el.remove();
    if (P.bgm) P.bgm.play('lobby');
    if (g.o.done) try { g.o.done(); } catch (e) { /* 닫는 일은 끝났다 */ }
  }
  function back() {
    if (!G) return false;
    snd('back');
    if (G.state !== 'play') close(); else if (G.S.peak === G.S.from && G.S.cushions === 3) mapCard(); else finish();      // 아직 하나도 안 쌓았으면 지도로
    return true;
  }
  function open(o) {
    if (G) return;
    const el = document.createElement('div');
    el.className = 'tw';
    el.innerHTML = '<canvas class="tw-cv"></canvas><div class="tw-hud" hidden><div class="tw-bar"><button class="sk-round" data-tw="back" aria-label="' + T('나가기') + '">' + SK.ic('back') + '</button>' +
      '<div class="tw-mid"><div class="tw-floor sk-cream"><span></span></div><div class="tw-pads"></div></div>' +
      '<div class="tw-next sk-cream"><small>' + (P.lang === 'ja' ? '次' : T('다음')) + '</small><span></span></div></div></div>' +
      '<div class="tw-rule" hidden></div>' +
      '<p class="tw-hint" hidden><svg viewBox="0 0 48 56" aria-hidden="true"><ellipse class="tw-tap" cx="19" cy="9" rx="12" ry="6" fill="none" stroke="#ff5f9e" stroke-width="2.5"/><path d="M15 33V10a4.500 4.500 0 0 1 9 0v15l11 3q7 2 6 10l-2 13q-1 4-6 4H23q-4 0-6-3L7 39q-2-4 1-6t7 0z" fill="#ffe1c4" stroke="#43246b" stroke-width="2.500" stroke-linejoin="round"/></svg><span>' + T('누르면 떨어진다') + '</span></p>' +
      '<div class="pop tw-pop" hidden></div><div class="tw-probe" aria-hidden="true"></div>';
    (o.host || document.body).appendChild(el);
    const q = (s) => el.querySelector(s);
    const R = rnd(31);
    G = {
      o, el, cv: q('.tw-cv'), hud: q('.tw-hud'), hint: q('.tw-hint'), card: q('.tw-pop'), probe: q('.tw-probe'), ruleBox: q('.tw-rule'), wait: [], spr: {}, sat: [], loose: [], dolls: [], S: null, p: null,
      els: { floor: q('.tw-floor > span'), pill: q('.tw-floor'), pads: q('.tw-pads'), next: q('.tw-next > span') },
      parts: Array.from({ length: 80 }, () => ({ life: 0, max: 1, x: 0, y: 0, vx: 0, vy: 0, r: 1, c: '#fff', kind: 0 })),
      texts: Array.from({ length: 4 }, () => ({ life: 0, x: 0, y: 0, text: '', size: 25, color: '#fff' })),
      font: {}, dots: Array.from({ length: 80 }, () => ({ x: R(), y: R() * 1.6, r: 0.7 + R() * R() * 1.9, a: 0.45 + R() * 0.55, f: 0.6 + R() * 1.6, p: 0.3 + R() })),
      cl: [], state: 'map', playing: false, acc: 0, last: 0, wt: 0, cam: 0, camX: 0, cx: 0, cx0: 0, ph: 0, enter: 1, phase: 'idle', i: 0, doll: 0, seq: [], fall: null, flash: 0, big: null, raf: 0, poll: 0, sw: 0, fl: 0, plant: 1, seed: 1, best0: D.best, gust: 0, blow: 0,
    };
    for (const s of [15, 20, 25, 90]) G.font[s] = s + 'px ' + (P.fontReady ? getComputedStyle(document.body).fontFamily : "Jua, system-ui, 'Malgun Gothic', sans-serif");
    if (P.fontReady) P.fontReady(T('{f} 도착', { f: T('달') + T('가게 지붕') + T('구름') + T('무지개') + T('별밤') }) + T('코인 +1') + T('방석 +1') + T('골드') + T('달 탑'));
    const C = rnd(17);
    for (const f of [2, 5]) G.cl.push({ f, x: C(), k: 1, v: 5 + C() * 5, a: 0.5 });
    for (let f = 9; f < 26; f += 1.5) G.cl.push({ f, x: C(), k: Math.floor(C() * 3), v: 4 + C() * 9, a: f > 22 ? 0.4 : 0.85 });
    G.prevOver = P.roomOver; G.over = P.roomOver = () => true;      // 뒤의 3D 방은 쉰다
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-tw]');
      if (!b || !G) return;
      if (G.card.contains(b) && (G.state === 'result' || G.state === 'moon') && performance.now() - G.shown < 800) return;      // 떨어뜨리려고 연타하던 손가락
      const a = b.dataset.tw;
      if ((a === 'start' || a === 'zero') && performance.now() - G.shown < 500) return;      // 두 번 톡톡 누른 손에 골드가 나가지 않게
      if (a === 'start') newGame(D.flag);
      else if (a === 'zero') newGame(0);
      else if (a === 'again') newGame(G.S.base, true);
      else if (a === 'got') { snd('start'); mapCard(); }
      else if (a === 'map') { snd('back'); mapCard(); }
      else if (a === 'on') { G.card.hidden = true; G.card.innerHTML = ''; G.state = 'play'; G.playing = true; G.enter = 0; showRule(); }
      else if (a === 'back') back();
      else { snd('back'); close(); }
    });
    G.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });
    G.onSize = () => { if (G) { layout(); if (G.S) draw(); } };
    G.onSee = () => { if (G) G.last = 0; };
    G.onKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { if (G && G.state === 'play') { e.preventDefault(); drop(); } } };
    window.addEventListener('resize', G.onSize); document.addEventListener('visibilitychange', G.onSee); document.addEventListener('keydown', G.onKey);
    G.g = G.cv.getContext('2d', { alpha: false });
    setSeq(D.plays + 1); G.S = fresh(0); nextSpec();
    layout(); mapCard();
    G.raf = requestAnimationFrame(frame);
    if (P.bgm) P.bgm.play('tower');
    snd('open');
  }

  if (!P.autoTest && P.bgm && P.bgm.prep) setTimeout(() => { if (!P.bgm.off()) P.bgm.prep('tower').catch(() => {}); }, 6000);
  P.tower = {
    PRICE, open, back, close, left, sub, coin, sim, LIMIT, SEG, SKILL,
    get best() { return D.best; }, get flag() { return D.flag; }, get on() { return !!G; },
    data: () => Object.assign({}, D, { z: D.z.slice() }),
    drop, _g: () => G, _draw: () => { if (G) draw(); }, _run(sec, quiet) { for (let i = 0; G && G.playing && i < sec / STEP - 0.5; i++) step(STEP); if (G && !quiet) draw(); },      // 자동 점검·사진용
  };
})();

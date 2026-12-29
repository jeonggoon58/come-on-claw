'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.STAGES || !P.fabric) return;
  Object.assign(P.EN = P.EN || {}, {
    '비밀 바느질 방': 'Secret Sewing Room', '비밀': 'Secret', '비밀 {n}': 'Secret {n}', '비밀 기계': 'Secret Machine', '비밀 인형': 'Secret Doll',
    '밤에 다락문이 열렸다.<br>재봉틀 소리가 난다.': 'The attic door opened at night.<br>A sewing machine was running.',
    '실 다섯 타래.<br>유니콘이 거의 완성됐다.': 'Five spools of thread.<br>One unicorn, almost done.',
    '“단추 네 개가 모자라요.<br>기계 속에 있어요.”': '“I\'m four buttons short.<br>They\'re in the machine.”',
    '넷째 단추를 달았다.<br>날개가 펴졌다.': 'The fourth button went on.<br>Her wings opened.',
    '“혹시 침대 자리 있어요?”': '“Um, is the bed taken?”',
    '얼음 다락': 'Icy Attic', '물결 실타래': 'Wavy Yarn', '말랑 바늘꽂이': 'Pincushion', '구름 위 유니콘': 'Up We Go',
    '비밀 기계에서 획득': 'From the Secret Machine', 
    '바느질 방 · {n}/{all}': 'Sewing Room · {n}/{all}', '올 클리어 보상: 은하 유니콘': 'All Clear reward: Galacticorn',
    '비밀 기계 해금!': 'Secret Machine Open!',
  });
  const T = P.T, KEY = 'pocketCrane.secret', TAU = Math.PI * 2, K = P.paintKit, F = P.fabric;
  const CORE = P.TYPES.filter((t) => !t.secret && (t.home || 1) <= 5);      // 첫 다섯 스테이지의 쉰둘. 뒤의 스테이지가 생겨도 전에 열린 기계가 닫히지 않는다

  const BTN = ['#ff72aa', '#4fcfc2', '#ffce5c', '#9a7ff0', '#ff9a5c', '#7fc0f5'];
  const button = (g, x, y, r, c) => {
    K.disc(g, x, y + r * 0.1, r, 'rgba(60,25,80,.3)'); K.disc(g, x, y, r, c); K.disc(g, x, y, r * 0.8, 'rgba(255,255,255,.28)'); K.disc(g, x, y + r * 0.05, r * 0.7, c);
    for (const e of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.disc(g, x + e[0] * r * 0.24, y + e[1] * r * 0.24, r * 0.12, 'rgba(60,20,70,.6)');
    K.line(g, 'rgba(255,255,255,.75)', r * 0.12, (q) => q.arc(x, y, r * 0.88, 3.5, 4.6));
  };
  const box = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); };
  const spool = (g, x, y, s, c) => {      // 실패. (x, y) = 밑면 가운데
    const w = s * 0.62, wood = (yy) => { g.fillStyle = K.grad(g, x - w, 0, x + w, 0, ['#c98a52', '#ffd9a4', '#b9743e']); box(g, x - w, yy, w * 2, s * 0.2, s * 0.09); };
    g.fillStyle = K.grad(g, x - w * 0.8, 0, x + w * 0.8, 0, ['rgba(0,0,0,0)', 'rgba(255,255,255,.4)', 'rgba(40,10,60,.28)']);
    const body = () => box(g, x - w * 0.82, y - s * 1.12, w * 1.64, s * 0.96, s * 0.12), hi = g.fillStyle; g.fillStyle = c; body(); g.fillStyle = hi; body();
    for (let i = 1; i < 9; i++) K.line(g, 'rgba(60,20,80,.2)', s * 0.02, (q) => { q.moveTo(x - w * 0.8, y - s * (0.16 + i * 0.105)); q.quadraticCurveTo(x, y - s * (0.12 + i * 0.105), x + w * 0.8, y - s * (0.16 + i * 0.105)); });
    wood(y - s * 0.2); wood(y - s * 1.28);
  };
  const jar = (g, x, y, s) => {      // 단추가 든 유리병
    g.fillStyle = 'rgba(232,246,255,.92)'; box(g, x - s * 0.46, y - s * 0.96, s * 0.92, s * 0.96, s * 0.18);
    for (let i = 0; i < 11; i++) button(g, x - s * 0.29 + (i % 4) * s * 0.19 + (i > 7 ? s * 0.1 : 0), y - s * 0.13 - Math.floor(i / 4) * s * 0.2, s * 0.115, BTN[(i * 5 + 1) % 6]);
    g.fillStyle = 'rgba(255,255,255,.55)'; box(g, x - s * 0.36, y - s * 0.84, s * 0.09, s * 0.62, s * 0.04);
    g.fillStyle = K.grad(g, x - s * 0.4, 0, x + s * 0.4, 0, ['#ff9ac0', '#ffd3e4', '#ec6a9c']); box(g, x - s * 0.42, y - s * 1.14, s * 0.84, s * 0.22, s * 0.08);
  };
  const board = (g, x, y, w) => { g.fillStyle = 'rgba(60,25,80,.25)'; box(g, x, y + 5, w, 13, 6); g.fillStyle = K.grad(g, 0, y, 0, y + 13, ['#ffe2b8', '#e3a86c']); box(g, x, y, w, 13, 6); };
  const cushion = (g, x, y, s) => {      // 바늘꽂이
    K.oval(g, x, y - s * 0.4, s * 0.72, s * 0.46, '#d93f63'); K.oval(g, x - s * 0.06, y - s * 0.46, s * 0.62, s * 0.38, '#f4607f'); K.oval(g, x - s * 0.24, y - s * 0.62, s * 0.2, s * 0.1, 'rgba(255,255,255,.45)', -0.4);
    for (const a of [-0.46, -0.16, 0.16, 0.46]) K.line(g, 'rgba(150,20,60,.45)', s * 0.03, (q) => { q.moveTo(x, y - s * 0.82); q.quadraticCurveTo(x + a * s * 1.5, y - s * 0.7, x + a * s * 1.3, y - s * 0.14); });
    for (const e of [[-0.3, -1.2, '#ffce5c'], [0.05, -1.36, '#7fdcc6'], [0.36, -1.16, '#9a7ff0']]) { K.line(g, '#eef2fb', s * 0.045, (q) => { q.moveTo(x + e[0] * s * 0.6, y - s * 0.7); q.lineTo(x + e[0] * s, y + e[1] * s); }); K.disc(g, x + e[0] * s, y + e[1] * s, s * 0.09, e[2]); }
    for (const a of [-0.32, 0, 0.32]) K.oval(g, x + a * s * 0.8, y - s * 0.8, s * 0.16, s * 0.065, '#5fbf7a', a);
  };
  const paper = (g, w, h, seed) => {
    K.fillAll(g, w, h, ['#6a55b8', '#9179d2', '#c3a8ea', [0.8, '#f3cfe2'], '#ffe3dc']); K.glow(g, w * 0.5, h * 0.3, 260, '255,226,190', 0.42);
    for (let i = -14; i < 22; i++) for (const d of [1, -1]) { K.line(g, 'rgba(70,35,120,.12)', 5, (q) => { q.moveTo(i * 52, 0); q.lineTo(i * 52 + d * h * 0.62, h); }); g.setLineDash([7, 7]); K.line(g, 'rgba(255,255,255,.4)', 2, (q) => { q.moveTo(i * 52, 0); q.lineTo(i * 52 + d * h * 0.62, h); }); g.setLineDash([]); }
    const R = K.rnd(seed); for (let i = 0; i < 26; i++) K.disc(g, R() * w, R() * h * 0.7, 1.4 + R() * 1.6, 'rgba(255,240,200,.8)');
  };
  const cover = (g, x, y, cols, rows, s, off) => {
    g.fillStyle = 'rgba(60,25,90,.3)'; box(g, x - 5, y + 4, cols * s + 10, rows * s + 9, 12); g.fillStyle = '#fff3dc'; box(g, x - 7, y - 4, cols * s + 14, rows * s + 12, 12);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { g.save(); g.translate(x + i * s, y + j * s); g.scale(s / 32, s / 32); F.patch(g, (i * 2 + j + off) % 5, [[0, 0], [32, 0], [32, 32], [0, 32]]); F.thread(g, [0, 0], [32, 0]); F.thread(g, [0, 0], [0, 32]); g.restore(); }
  };
  const flags = (g, w, y, n) => {
    const at = (t) => [t * w, y + Math.sin(t * Math.PI) * 44]; K.line(g, '#fff3dc', 4, (q) => { for (let i = 0; i <= 24; i++) q.lineTo(...at(i / 24)); });
    for (let i = 0; i < n; i++) { const a = at((i + 0.14) / n), b = at((i + 0.86) / n), c = at((i + 0.5) / n); F.patch(g, (i * 2 + 1) % 5, [a, b, [c[0], c[1] + w / n * 0.78]]); }
  };
  const look = {
    up: 0x5b45a8, tint: 0xffffff, side: 0xf2e8ff, hemi: [0xfff6ee, 0xa48bd0], fill: 0xffe6b8, post: [0xb79bf0, 0xffb3cf], lip: 0xf2a63a, lipGlow: 0x4a2606, led: 0xfff0c8, out: ['#8a6fd0', '#33226a'], fall: 'dust',
    back(g, w, h, front = g) {
      paper(g, w, h, 91);
      K.disc(g, 256, 178, 92, '#c98a52'); K.disc(g, 256, 178, 80, '#2c2468'); K.glow(g, 262, 176, 78, '255,226,170', 0.75);
      g.save(); g.beginPath(); g.arc(256, 178, 80, 0, TAU); g.clip(); K.disc(g, 268, 172, 34, '#ffe9b0'); K.disc(g, 284, 162, 30, '#3a2f7c'); for (const e of [[206, 140], [222, 214], [300, 226], [240, 122], [318, 150]]) K.disc(g, e[0], e[1], 2.4, '#fff3cc'); g.restore();
      K.line(front, '#e6a565', 15, (q) => q.arc(256, 178, 86, 0, TAU)); K.line(front, '#ffe0b0', 4, (q) => q.arc(256, 176, 88, 3.4, 5.6)); K.line(front, '#e0a060', 7, (q) => { q.moveTo(256, 98); q.lineTo(256, 258); q.moveTo(176, 178); q.lineTo(336, 178); });
      flags(front, w, 46, 9);
      K.line(front, '#e6a565', 11, (q) => { q.moveTo(134, 304); q.lineTo(378, 304); }); for (const x of [130, 382]) K.disc(front, x, 304, 11, '#ffce5c');
      cover(front, 148, 312, 6, 5, 36, 0);
      for (const e of [[32, 300, 0], [32, 414, 1], [404, 300, 2], [404, 414, 3]]) {
        board(front, e[0], e[1], 78); const c = e[2];
        if (c % 3) jar(front, e[0] + 39, e[1], 58); else { spool(front, e[0] + 21, e[1], 40, BTN[c]); spool(front, e[0] + 56, e[1], 48, BTN[c + 2]); }
      }
      spool(front, 70, 606, 92, '#ff8fb6'); spool(front, 140, 612, 56, '#4fcfc2'); cushion(front, 430, 606, 84); for (const e of [[196, 596, 15, 0], [226, 604, 12, 2], [330, 600, 16, 3], [360, 608, 11, 1]]) button(front, e[0], e[1], e[2], BTN[e[3]]);
      g.fillStyle = K.grad(g, 0, 596, 0, 660, ['#ffe6cf', '#f3bfae']); g.fillRect(0, 604, w, 80);
    },
    wall(g, w, h, k, front = g) {
      paper(g, w, h, 97 + k); if (!k) return;
      flags(front, w, 56, 7); cover(front, k < 0 ? 60 : 200, h * 0.3, 4, 5, 38, k < 0 ? 1 : 3);
      const x = k < 0 ? 262 : 46; for (const y of [0.42, 0.58]) { board(front, x, h * y, 108); spool(front, x + 28, h * y, 46, BTN[k + 2]); jar(front, x + 76, h * y, 54); }
      spool(front, k < 0 ? 100 : 300, h * 0.9, 100, BTN[k + 1]); cushion(front, k < 0 ? 290 : 120, h * 0.9, 88);
    },
    floor(g, w) {      // 옅은 은하 유니콘 이불: 인형이 잘 보이게 무늬를 죽인다
      const n = 6, s = w / n, C = ['#f6e6f7', '#e4f3f6', '#fff2dc', '#e9e2fb', '#ffe6ea'];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = C[(i * 2 + j) % 5]; g.fillRect(i * s, j * s, s, s); g.strokeStyle = 'rgba(150,110,170,.2)'; g.lineWidth = 9; g.strokeRect(i * s, j * s, s, s); K.oval(g, i * s + s * 0.42, j * s + s * 0.36, s * 0.26, s * 0.16, 'rgba(255,255,255,.4)', -0.5); }
      for (let i = 0; i <= n; i++) { F.thread(g, [i * s, 0], [i * s, w], '#c79ad0'); F.thread(g, [0, i * s], [w, i * s], '#c79ad0'); }
    },
  };
  const THEME = P.SECRET = P.TD({
    n: 99, name: '비밀 바느질 방', short: '비밀', hue: '#c07a1e', piece: '#ffce5c', phys: {}, look, rule: null,
    story: ['밤에 다락문이 열렸다.<br>재봉틀 소리가 난다.', '실 다섯 타래.<br>유니콘이 거의 완성됐다.', '“단추 네 개가 모자라요.<br>기계 속에 있어요.”'],
    end: ['넷째 단추를 달았다.<br>날개가 펴졌다.', '“혹시 침대 자리 있어요?”'],
  });

  const ROWS = [
    { name: '얼음 다락', tip: '건드리면 미끄러진다', st: 2, n: 12, over: 2, seed: 7, mix: ['penguin', 'mitten', 'seal', 'bunny', 'snowman'], g: { lap: 1.62, p: 0.086, gr: 0.3, gd: 0.58, wob: 0 } },
    { name: '물결 실타래', tip: '바늘이 빨라졌다 느려졌다 한다', st: 3, n: 12, over: 2, seed: 3, mix: ['crab', 'clownfish', 'octopus', 'cat', 'conch'], g: { lap: 1.65, p: 0.084, gr: 0.295, gd: 0.57, wob: 0.3 } },
    { name: '말랑 바늘꽂이', tip: '떨어지면 튀어 오른다', st: 4, n: 13, over: 2, seed: 1, mix: ['macaron', 'cupcake', 'gummy', 'chick', 'pudding'], g: { lap: 1.5, p: 0.08, gr: 0.285, gd: 0.555, wob: 0 } },
    { name: '구름 위 유니콘', tip: '천천히 떨어진다', st: 5, n: 13, over: 2, seed: 12, mix: ['alien', 'rocket', 'moon', 'bear', 'astronaut'], g: { lap: 1.5, p: 0.079, gr: 0.28, gd: 0.55, wob: 0.22 } },
  ];
  P.TD(ROWS);
  const ROUNDS = ROWS.map((r, i) => Object.assign({ t: 'quilty', odd: false, count: 1, tries: 5, ch: -1, boss: false, secret: true, goal: 88 - i * 2 }, r)), N = ROUNDS.length;

  let D = { v: 1, n: 0, t: 0, a: 0 };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) for (const k of ['n', 't', 'a']) if (Number.isInteger(o[k]) && o[k] > 0) D[k] = Math.min(o[k], N); } catch (e) { /* 처음 */ }
  const save = () => { if (P.autoTest) return; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 이번에만 */ } };
  const ask = parseInt((/[?&]secret=(\d+)/.exec(location.search) || [])[1], 10);
  if (ask >= 1 && P.load) P.load();      // 뽑은 수는 기계가 뜰 때에야 읽힌다. 열렸는지 보려면 먼저 읽는다
  const S = P.secret = {
    ROUNDS, N, total: CORE.length,
    met: () => CORE.filter((t) => P.have(t) > 0).length,
    real: () => S.met() >= S.total,                                  // 정말로 다 만났다
    open: () => S.real() || !!(P.admin && P.admin.on),               // 관리자 모드에서는 미리 볼 수 있다(적지는 않는다)
    cleared: () => D.n,
    clear(k) { if (k + 1 > D.n) { D.n = Math.min(k + 1, N); save(); } },
    told: (n) => D.t >= n, tell(n) { if (n > D.t) { D.t = n; save(); } },
    get due() { return !D.a && S.real(); }, seen() { D.a = 1; save(); },
    threads() {
      const c = document.createElement('canvas'); c.width = 472; c.height = 250; const g = c.getContext('2d'), C = ['#ff8fb6', '#7cc4ff', '#4fcfc2', '#ffb27a', '#9a7ff0'], X = (i) => 60 + i * 88, star = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - TAU / 4, q = k % 2 ? r * 0.52 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
      K.glow(g, 236, 70, 120, '255,236,170', 0.9);
      C.forEach((e, i) => { for (const [w, f] of [[9, 'rgba(255,255,255,.35)'], [4.5, e], [1.4, '#ffffff']]) K.line(g, f, w, (q) => { q.moveTo(X(i), 168); q.bezierCurveTo(X(i) + (i % 2 ? 34 : -34), 118, 236 + (i - 2) * 44, 140, 236 + (i - 2) * 9, 86); }); });
      C.forEach((e, i) => spool(g, X(i), 236, 56, e));
      g.lineJoin = 'round'; star(236, 72, 58, '#fffaf0'); star(236, 72, 48, K.grad(g, 0, 24, 0, 120, ['#fff2a8', '#ffc93e'])); star(222, 58, 11, 'rgba(255,255,255,.85)');
      for (const e of [[70, 60, 9], [128, 98, 6], [346, 92, 7], [404, 54, 10], [160, 34, 6], [316, 30, 6]]) star(e[0], e[1], e[2], '#fff4c4');
      return '<span class="tl-w"><img alt="" src="' + c.toDataURL() + '"></span>';
    },
    name: (i) => T('비밀 {n}', { n: i + 1 }),
    now: ask >= 1 ? Math.min(ask, N) : 0,      // 비밀 기계 화면이면 라운드 번호(1~4)
  };
  if (S.now && !S.open()) S.now = 0;           // 아직 닫혀 있으면 주소로도 들어갈 수 없다
  if (S.now) {
    P.stageNow = 99; P.theme = THEME;
    const sign = document.querySelector('.ld-name'); if (sign) sign.textContent = THEME.name;
  }
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  P.ODD = {
    chick: { name: '초록 삐아리', to: '#93d850' },
    bunny: { name: '보라 토실이', to: '#b18cf2', belly: '#dccbff' },
    cat: { name: '분홍 꾹냥이', to: '#ff9ec4', belly: '#ffd9e6' },
    bear: { name: '우유 포곰이', to: '#f7efe4', belly: '#ffffff' },
    frog: { name: '파란 개굴왕자', to: '#4aa9f0' },
  };
  Object.assign(P.ODD, P.MORE_ODD);      // 새 인형(dolls_more.js)
  P.TD(P.ODD);
  P.tintDoll = function (mesh, id, G) {
    const t = P.TYPES.find((q) => q.id === id), bake = (G || P).dollBake, o = bake && bake(t, false, true);
    if (!o) return;
    mesh.clear();
    for (const c of o.children.slice()) mesh.add(c);
    if (o.userData.rig) mesh.userData.rig = o.userData.rig;
  };
  P.STAR = { id: 'star', star: true, up: 2, name: '별 인형', icon: '⭐', r: 3.3, weight: 0.25, pick: 0, color: '#ffd03a', belly: '#ffe99a' };
  P.TD(P.STAR);
  const STARS = 5;      // 라운드마다 별(잡을 기회) 다섯
  const FAR = P.FAR;
  P.CHAPTERS = [
    ['첫걸음', '', [2.5, 0.135, 0.4, 0.72, 0], [2.3, 0.125, 0.38, 0.7, 0]],
    ['숨바꼭질', '위에 있는 인형부터', [2.25, 0.12, 0.37, 0.69, 0], [2.1, 0.11, 0.35, 0.66, 0]],
    ['빠른 바늘', '빠른 바늘, 좁은 PERFECT', [1.95, 0.105, 0.34, 0.64, 0], [1.75, 0.095, 0.31, 0.6, 0]],
    ['마감 시간', '별 인형부터', [2, 0.105, 0.33, 0.62, 0], [1.8, 0.095, 0.3, 0.58, 0]],
    ['꽁꽁 얼음판', '', [2, 0.105, 0.34, 0.64, 0], [1.9, 0.1, 0.32, 0.62, 0]],
    ['눈 속 숨바꼭질', '위에 있는 인형부터', [1.9, 0.1, 0.32, 0.62, 0], [1.8, 0.095, 0.3, 0.6, 0]],
    ['칼바람 바늘', '더 빠른 바늘', [1.75, 0.095, 0.31, 0.6, 0], [1.62, 0.09, 0.29, 0.57, 0]],
    ['장갑 한 켤레', '별 인형부터', [1.85, 0.095, 0.32, 0.61, 0], [1.7, 0.09, 0.3, 0.58, 0]],
    ['잔잔한 파도', '', [2, 0.1, 0.33, 0.63, 0.08], [1.9, 0.095, 0.32, 0.61, 0.22]],
    ['알록달록 해변', '색이 다른 인형을 찾으세요', [1.9, 0.095, 0.32, 0.61, 0.25], [1.8, 0.09, 0.31, 0.59, 0.3]],
    ['모래성 쌓기', '화면을 끌어서 찾으세요', [1.8, 0.092, 0.31, 0.6, 0.3], [1.7, 0.087, 0.295, 0.575, 0.35]],
    ['큰 파도', '위에 있는 인형부터', [1.85, 0.092, 0.31, 0.6, 0.32], [1.72, 0.088, 0.3, 0.58, 0.4]],
    ['말랑 젤리', '', [1.85, 0.092, 0.31, 0.6, 0], [1.75, 0.088, 0.3, 0.58, 0]],
    ['달콤한 짝꿍', '목표 2개', [1.8, 0.09, 0.31, 0.6, 0], [1.68, 0.086, 0.3, 0.58, 0]],
    ['겹겹이 케이크', '높은 더미, 빠른 바늘', [1.62, 0.084, 0.295, 0.57, 0], [1.5, 0.08, 0.28, 0.55, 0]],
    ['과자 파티', '목표 2개', [1.8, 0.09, 0.31, 0.6, 0], [1.68, 0.086, 0.3, 0.58, 0]],
    ['우주 산책', '', [1.7, 0.085, 0.29, 0.56, 0], [1.6, 0.081, 0.28, 0.541, 0]],
    ['소행성 지대', '색이 다른 인형을 찾으세요', [1.65, 0.083, 0.285, 0.551, 0.15], [1.53, 0.08, 0.275, 0.537, 0.22]],
    ['유성우 바늘', '갑자기 빨라지는 바늘', [1.55, 0.08, 0.275, 0.537, 0.28], [1.46, 0.076, 0.266, 0.522, 0.36]],
    ['마지막 조각', '목표 2개', [1.6, 0.081, 0.285, 0.551, 0.2], [1.47, 0.077, 0.271, 0.532, 0.28]],
  ].concat(FAR ? FAR.CHAPTERS : []).map((c) => ({ name: c[0], tip: c[1], g: c.slice(2).map(([lap, p, gr, gd, wob, leaf = 0, fake = 0, slide = 0, moon = 0]) => ({ lap, p, gr, gd, wob, leaf, fake, slide, moon })) }));
  Object.assign(P.EN = P.EN || {}, { '마감 시간': 'Closing Time' });
  Object.assign(P.JA = P.JA || {}, { '마감 시간': '閉店まぎわ' });
  P.TD(P.CHAPTERS);
  P.GAUGE = { lap: 1.9, p: 0.1, gr: 0.32, gd: 0.64, wob: 0 };      // 라운드가 아닐 때
  P.CAST = P.STAGES.map((s) => s.n).map((h) => P.TYPES.filter((t) => (t.home || 1) === h).map((t) => t.id));
  const ROWS = [
    ['chick', 0, 4, 0, 35], ['chick', 0, 5, 0, 34], ['bunny', 0, 6, 0, 11], ['chick', 0, 7, 0, 55], ['chick', 0, 7, 0, 2],
    ['frog', 0, 8, 1, 301], ['cat', 0, 8, 1, 48], ['bunny', 1, 8, 0, 2], ['koala', 0, 9, 1, 25], ['bear', 0, 9, 2, 40],
    ['chick', 1, 8, 0, 20], ['panda', 0, 9, 1, 2], ['puppy', 1, 10, 1, 1], ['lion', 0, 10, 0, 35], ['frog', 1, 8, 0, 17],
    ['bee', 0, 7, 0, 3], ['owl', 0, 8, 0, 94], ['cat', 1, 8, 0, 36], ['fox', 1, 9, 0, 4], ['bear', 1, 7, 0, 303, 2],

    ['penguin', 0, 8, 0, 57], ['snowman', 0, 8, 0, 7], ['seal', 0, 9, 0, 326], ['mitten', 0, 8, 0, 33], ['tree', 0, 9, 1, 77],
    ['reindeer', 0, 10, 1, 2], ['penguin', 1, 10, 1, 7], ['mammoth', 1, 10, 0, 81], ['seal', 1, 10, 0, 43], ['snowman', 0, 7, 0, 9, 2],
    ['mitten', 1, 10, 0, 37], ['walrus', 1, 8, 0, 71], ['tree', 1, 11, 0, 90], ['snowman', 1, 10, 0, 41], ['yeti', 1, 10, 0, 83],
    ['penguin', 0, 8, 0, 70], ['mitten', 0, 9, 0, 14], ['tree', 0, 9, 1, 16], ['seal', 0, 10, 1, 28], ['reindeer', 1, 8, 0, 131, 2],

    ['crab', 0, 9, 0, 334], ['clownfish', 0, 9, 0, 36], ['octopus', 0, 10, 1, 71], ['conch', 0, 10, 1, 2], ['puffer', 0, 10, 0, 310],
    ['crab', 1, 10, 1, 32], ['clownfish', 1, 12, 2, 14], ['conch', 1, 11, 1, 65], ['puffer', 1, 11, 0, 44], ['turtle', 1, 11, 1, 4],
    ['jellyfish', 0, 11, 0, 94], ['shark', 0, 12, 0, 68], ['turtle', 0, 11, 0, 88], ['whale', 1, 9, 0, 23], ['jellyfish', 1, 11, 0, 96],
    ['puffer', 0, 9, 0, 24], ['octopus', 0, 10, 0, 331], ['crab', 0, 10, 1, 38], ['conch', 0, 10, 1, 84], ['shark', 1, 9, 0, 30, 2],

    ['macaron', 0, 10, 0, 16], ['cupcake', 0, 10, 0, 86], ['icecream', 0, 10, 0, 42], ['pudding', 0, 11, 0, 3], ['donut', 0, 8, 0, 11],
    ['lollipop', 0, 7, 0, 21, 2], ['gingerbread', 0, 9, 0, 41, 2], ['cupcake', 1, 10, 0, 14], ['icecream', 1, 9, 0, 59], ['gummy', 0, 11, 0, 22],
    ['pudding', 1, 10, 0, 46], ['donut', 1, 10, 0, 30], ['gingerbread', 1, 13, 0, 60], ['gummy', 1, 12, 0, 54], ['macaron', 1, 11, 0, 94],
    ['lollipop', 0, 7, 0, 88, 2, 1.6], ['macaron', 0, 7, 0, 75], ['icecream', 0, 7, 0, 77, 2], ['donut', 0, 10, 0, 65], ['lollipop', 1, 9, 0, 9, 2, 1.6],

    ['moon', 0, 10, 0, 29], ['alien', 0, 11, 1, 83], ['saturn', 0, 11, 1, 18], ['rocket', 0, 12, 0, 5], ['robot', 0, 12, 2, 335],
    ['sunny', 1, 11, 1, 75], ['alien', 1, 13, 1, 41], ['ufo', 1, 12, 0, 32], ['rocket', 1, 12, 1, 68], ['astronaut', 1, 12, 0, 22],
    ['moon', 0, 12, 0, 4], ['sunny', 0, 12, 0, 58], ['alien', 0, 9, 0, 12, 2], ['ufo', 0, 7, 0, 22, 2], ['saturn', 1, 7, 0, 30, 1, 1.6],
    ['moon', 1, 6, 0, 41, 2, 1.6], ['rocket', 0, 7, 0, 32, 2, 1.6], ['robot', 1, 8, 0, 61, 2], ['saturn', 0, 7, 0, 77, 2, 1.6], ['astronaut', 0, 7, 0, 216, 2, 1.6],
  ];
  const mixOf = (t, st, k) => { const L = P.CAST[st].slice(0, st ? 99 : 6 + Math.floor(k * 0.9)).filter((q) => q !== t), out = []; for (let n = 0; out.length < Math.min(5, L.length); n++) { const id = L[(k * 4 + n) % L.length]; if (out.indexOf(id) < 0) out.push(id); } return out; };
  const EDGE = { 3: 1, 6: 2, 9: 1, 12: 2, 15: 1, 18: 1 };
  const NOT_FREE = [32, 52, 72, 86];
  const WANT = [[98, 95], [96, 93], [94, 91], [92, 89], [90, 85]].concat(FAR ? FAR.WANT : []);
  P.ROUNDS = ROWS.concat(FAR ? FAR.ROWS : []).map((r, i) => {
    const PER = 20, st = Math.floor(i / PER), k = i % PER, ch = Math.floor(i / 5), [a, b] = P.CHAPTERS[ch].g, g = {}, boss = k % 10 === 9;
    for (const q in a) g[q] = a[q] + (b[q] - a[q]) * (i % 5) / 4;
    return { t: r[0], odd: !!r[1], n: r[2], mix: mixOf(r[0], st, k), over: r[3], count: r[5] || 1, tries: STARS, seed: r[4], st: st + 1, ch, boss, g, edge: NOT_FREE.indexOf(i) >= 0 || i >= 100 ? EDGE[k] && 1 || 0 : EDGE[k] || 0, inset: r[6] || 0,
      goal: Math.round(WANT[st][0] + (WANT[st][1] - WANT[st][0]) * k / 19 - (boss ? 4 : 0)) };
  });

  const dice = (o) => { let a = (o.seed * 7919 + o.n * 131 + o.t.charCodeAt(0)) % 2147483646 + 1; const rnd = () => { a = a * 16807 % 2147483647; return a / 2147483647; }; for (let i = 0; i < 5; i++) rnd(); return rnd; };
  const others = (o, rnd) => { const L = []; for (let i = o.count || 1; i < o.n; i++) L.push(o.odd && i % 3 === 1 ? o.t : o.mix[Math.floor(rnd() * o.mix.length)]); return L; };
  let where = null;
  P.whereIs = (key) => {
    if (!where) { where = {}; P.ROUNDS.forEach((o, i) => { const c = {}, k = o.t + (o.odd ? '*' : ''); c[k] = o.count || 1; for (const id of others(o, dice(o))) c[id] = (c[id] || 0) + 1; for (const q in c) (where[q] = where[q] || []).push({ i, n: c[q] }); }); }
    return where[key] || [];
  };

  P.buildRound = function (G, o) {
    if (P.useStage) P.useStage(o.st);      // 그 스테이지의 물리(얼음·젤리·작은 중력)
    const { THREE, state: s, dolls, TYPES, STEP, HOME, OPEN, REST_Y, CH_X, CH_Z, makeDoll, scene } = G;
    G.inset = o.inset || 0; const XW = G.XW - G.inset, ZW = G.ZW - G.inset;      // 집게는 유리에 바짝 붙지 못한다. 어려운 라운드에서는 유리에서 조금 떼어 놓고 시작한다
    const rnd = dice(o);
    for (const d of dolls) scene.remove(d.mesh);
    dolls.length = 0;
    Object.assign(s, { phase: 'idle', held: null, contacts: [], slipping: 0, hubGive: 0, queue: 0, gx: HOME.x, gz: HOME.z, sx: 0, sz: 0, svx: 0, svz: 0,
      clawY: REST_Y, spread: OPEN, fs: [OPEN, OPEN, OPEN] });
    if (G.rig) G.rig.reset();
    const T = TYPES.find((t) => t.id === o.t), count = o.count || 1, kinds = others(o, rnd).map((id) => TYPES.find((t) => t.id === id));
    kinds.splice(Math.floor(rnd() * (kinds.length - o.over + 1)), 0, P.STAR);
    const run = (n) => { for (let i = 0; i < n; i++) G.physStep(STEP); };
    const lay = (t, x, y, z, tip) => {
      const d = makeDoll(t, Math.max(-XW + t.r, Math.min(XW - t.r, x)), y, Math.max(-ZW + t.r, Math.min(ZW - t.r, z)));
      const e = [(rnd() - 0.5) * tip, (rnd() - 0.5) * (tip > 1 ? 6 : 1.6), (rnd() - 0.5) * tip], k = t.star ? 0.2 : 1;      // 별 인형은 별 모양이 보이게 앞을 보고 떨어진다
      d.q.setFromEuler(new THREE.Euler(e[0] * k, e[1] * k, e[2] * k));
      dolls.push(d);
      return d;
    };
    s.guard = 99;
    const edge = o.edge || 0, bait = edge === 1 ? kinds.splice(kinds.findIndex((t) => !t.star), 1)[0] : null;
    const target = lay(T, rnd() * 10, T.r, -7 + rnd() * 13, o.n < 6 ? 0.3 : 1.6), goals = [target];
    if (edge === 2) dolls.length = 0;      // 목표는 맨 나중에 턱에 얹는다
    for (let c = 1; c < count; c++) {                       // 둘째 목표는 첫째와 떨어진 자리에
      let bx = 0, bz = 0, far = -1;
      for (let k = 0; k < 8; k++) { const x = -XW + T.r + rnd() * (2 * XW - 2 * T.r), z = -ZW + T.r + rnd() * (ZW - T.r + 4), q = Math.hypot(x - target.x, z - target.z); if (x < CH_X + T.r + 2 && z > CH_Z - T.r - 2) continue; if (q > far) { far = q; bx = x; bz = z; } }
      goals.push(lay(T, bx, T.r, bz, 1.6));
    }
    kinds.forEach((t, i) => {
      let x = 0, z = 0;
      const over = edge !== 2 && i >= kinds.length - o.over, at = goals[(kinds.length - 1 - i) % count];      // 마지막 몇은 목표 위로
      let best = -1e9;
      for (let k = 0; k < 12; k++) {                          // 넓은 자리부터 채운다
        const px = over ? at.x + (rnd() - 0.5) * 5 : -XW + t.r + rnd() * (2 * XW - 2 * t.r), pz = over ? at.z + (rnd() - 0.5) * 5 : -ZW + t.r + rnd() * (2 * ZW - 2 * t.r);
        if (px < CH_X + t.r + 2 && pz > CH_Z - t.r - 2) continue;
        let gap = 1e9;
        for (const d of dolls) gap = Math.min(gap, Math.hypot(d.x - px, d.z - pz) - d.r - t.r);
        if (gap > best) { best = gap; x = px; z = pz; }
        if (over) break;
      }
      let top = t.r;
      for (const d of dolls) if (Math.hypot(d.x - x, d.z - z) < d.r + t.r) top = Math.max(top, d.y + d.r + t.r);
      lay(t, x, Math.min(top, 24 - t.r), z, 2.4);
      run(top > t.r ? 70 : 12);
    });
    run(240);
    s.guard = 0;
    if (edge) {      // 턱에 얹는다: 출구 쪽으로 살짝 기운 자리 가운데 다른 인형과 가장 떨어진 곳
      const d = edge === 2 ? target : lay(bait, 0, 0, 0, 1.2), front = rnd() < 0.65, lean = 0.4 - d.r * (0.02 + rnd() * 0.16); let best = -1e9;
      if (edge === 2) dolls.unshift(target);
      for (let k = 0; k < 24 && (k < 12 || best < 0.2); k++) {
        const q = rnd(), side = front === k < 12, x = side ? CH_X + lean : -XW + d.r + q * (CH_X - d.r * 0.4 + XW - d.r), z = side ? CH_Z + d.r * 0.4 + q * (ZW - d.r * 1.4 - CH_Z) : CH_Z - lean;
        let gap = 1e9; for (const e of dolls) if (e !== d) gap = Math.min(gap, Math.hypot(e.x - x, e.y - G.FENCE_H - d.r, e.z - z) - e.r - d.r);
        if (gap > best) { best = gap; d.x = x; d.z = z; }
      }
      G.edgeGap = best;
      Object.assign(d, { y: G.FENCE_H + d.r + 0.05, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, asleep: false, rest: 0, mv: 1e9, lx: d.x, ly: d.y, lz: d.z });
    }
    run(150);
    for (let i = dolls.length - 1; i >= 0; i--) if (dolls[i].y < 0) { scene.remove(dolls[i].mesh); dolls.splice(i, 1); }
    G.targets = goals; G.inset = 0;
    return target;
  };

  const KEYS = P.DOLL_KEYS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'wx', 'wy', 'wz', 'lx', 'ly', 'lz'];
  P.dryRun = function (G) {
    const { state: s, dolls, STEP, CH_X, CH_Z } = G, keep = dolls.map((d) => ({ d, v: KEYS.map((k) => d[k]), q: d.q.clone(), on: d.perched })), was = s.guard;
    s.guard = 99; for (let i = 0; i < 300; i++) G.physStep(STEP);
    s.guard = 0; let i = 0; for (; i < 120 || (i < 600 && dolls.some((d) => !d.asleep)); i++) G.physStep(STEP);
    const bad = i >= 600 || dolls.some((d) => d.y < 0 || (!d.perched && d.x < CH_X && d.z > CH_Z));      // 턱에 걸친 인형은 빠진 것이 아니다
    for (const o of keep) { KEYS.forEach((k, n) => { o.d[k] = o.v[n]; }); o.d.q.copy(o.q); Object.assign(o.d, { asleep: false, rest: 0, mv: 1e9, perched: o.on }); }
    s.guard = was;
    return !bad;
  };

  P.shuffleRound = function (G) {
    const { state: s, dolls, HOME, XW, ZW, CH_X, CH_Z } = G, rnd = Math.random, GAP = 2.5;
    Object.assign(s, { gx: HOME.x, gz: HOME.z });
    if (G.rig) G.rig.reset();
    const scatter = () => {
      const put = [];
      for (const d of dolls.slice().sort(() => rnd() - 0.5)) {
        let best = null;
        for (let k = 0; k < 14; k++) {
          const x = -XW + d.r + rnd() * 2 * (XW - d.r), z = -ZW + d.r + rnd() * 2 * (ZW - d.r);
          if (x < CH_X + d.r + GAP && z > CH_Z - d.r - GAP) continue;
          let y = d.r + 4;
          for (let n = 0; n < 40 && put.some((o) => Math.hypot(o.x - x, o.y - y, o.z - z) < o.r + d.r + 0.4); n++) y += 1;
          if (!best || y < best.y) best = { x, y, z };
        }
        if (!best) best = { x: XW - d.r, y: d.r + 24, z: 0 };
        Object.assign(d, best, { vx: 0, vy: -10, vz: 0, wx: (rnd() - 0.5) * 6, wy: (rnd() - 0.5) * 6, wz: (rnd() - 0.5) * 6, held: false, noClaw: false, asleep: false, rest: 0, mv: 1e9, lx: best.x, ly: best.y, lz: best.z });
        d.q.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
        put.push(d);
      }
    };
    for (let t = 0; t < 6; t++) { scatter(); if (P.dryRun(G)) break; }
    s.guard = 300.5 * G.STEP;      // dryRun 과 같은 걸음에서 칸막이를 내린다. 다르면 굴려 본 것과 다르게 굴러간다
  };
})();

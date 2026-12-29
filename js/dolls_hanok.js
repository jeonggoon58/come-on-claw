'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls || !P.dollKit.sew) return;
  const { both, felt, satin, gloss, flat, jelly, kept, lit, ell, pin, sew, seat, patch } = P.dollKit, TAU = Math.PI * 2, HALF = Math.PI / 2;

  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1e-6; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const steps = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0));
  const lump = (R, s, c) => ({ c, f: (x, y, z) => { x = (x - c[0]) / s[0]; y = (y - c[1]) / s[1]; z = (z - c[2]) / s[2]; const l = Math.hypot(x, y, z) || 1e-6; return l / R(x / l, y / l, z / l); } });
  const hit = (S, o, d) => {          // o(안쪽)에서 d 쪽으로 나가 겉면을 만나는 자리
    let a = 0, b = 2; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (S.f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 1) a = m; else b = m; }
    const p = [0, 1, 2].map((i) => o[i] + d[i] * a), e = 0.004;
    return { p, n: unit([0, 1, 2].map((i) => { const u = p.slice(), v = p.slice(); u[i] += e; v[i] -= e; return S.f(u[0], u[1], u[2]) - S.f(v[0], v[1], v[2]); })) };
  };
  const ray = (S, x, y, z) => hit(S, S.c, unit([x, y, z]));                                                       // 가운데에서 그 방향
  const girth = (S, a, y) => hit(S, [S.c[0], y, S.c[2]], [Math.sin(a), 0, Math.cos(a)]);                        // 높이 y 의 둘레 (a = 0 이 앞)
  const bend = (S, a, m, b) => (t) => ray(S, ...[0, 1, 2].map((i) => (1 - t) * (1 - t) * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]));      // 세 방향을 잇는 굽은 길
  const near = (S, s, a, b) => { let u = [s.n[2], 0, -s.n[0]]; u = Math.hypot(u[0], u[2]) < 1e-3 ? [1, 0, 0] : unit(u); const v = cross(s.n, u); return hit(S, [0, 1, 2].map((i) => s.p[i] + u[i] * a + v[i] * b - s.n[i] * 0.16), s.n); };
  const up = (s, d) => ({ p: s.p.map((v, i) => v + s.n[i] * d), n: s.n });

  const Z = 20;
  const cloth = (K, m, pos, uv, R, C, loop, to) => {
    const T = P.THREE, F = T.Float32BufferAttribute, geo = new T.BufferGeometry(), idx = [];
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const x = i * C + j, y = x + C; idx.push(x, x + 1, y, y, x + 1, y + 1); }
    geo.setAttribute('position', new F(pos.map((v) => v * Z), 3)); geo.setAttribute('uv', new F(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); geo.userData.grid = [R, C];
    if (loop) { const N = geo.attributes.normal; for (let j = 0; j < C; j++) { const y = (R - 1) * C + j, v = unit([N.getX(j) + N.getX(y), N.getY(j) + N.getY(y), N.getZ(j) + N.getZ(y)]); N.setXYZ(j, ...v); N.setXYZ(y, ...v); } }
    return K.add(geo, m, 0, 0, 0, 1 / Z, 1 / Z, 1 / Z, false, to);
  };
  const strip = (K, m, S, path, N, w, lift, to) => {
    const at = steps(N + 1, path), J = [-1, -0.84, 0, 0.84, 1], L = [-0.4, 0.7, 1, 0.7, -0.4], pos = [], uv = [];
    at.forEach((s, i) => {
      const a = at[Math.max(i - 1, 0)].p, b = at[Math.min(i + 1, N)].p, side = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], s.n)), W = w(i / N);
      J.forEach((j, e) => { const q = hit(S, [0, 1, 2].map((k) => s.p[k] + side[k] * j * W - s.n[k] * 0.16), s.n), o = lift * (i && i < N ? L[e] : -0.4); pos.push(...q.p.map((v, k) => v + q.n[k] * o)); uv.push(j * W * 0.6 + 0.5, i / N); });
    });
    return cloth(K, m, pos, uv, N + 1, 5, false, to);
  };
  const brush = (W, k) => (t) => 0.004 + W * Math.pow(Math.sin(Math.PI * Math.pow(t, k || 0.7)), 0.75);        // 붓자국의 폭: 한쪽이 굵고 끝이 가늘다
  const shell = (K, m, S, a0, a1, N, lo, hi, lift, uv, to) => {
    const V = [[0, -0.5], [0.04, 0.75], [0.2, 1], [0.4, 1], [0.6, 1], [0.8, 1], [0.96, 0.75], [1, -0.5]], loop = Math.abs(a1 - a0 - TAU) < 0.01, pos = [], u = [];
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, l = lo(a), h = hi(a); for (const [v, k] of V) { const q = girth(S, a, l + (h - l) * v), o = lift * (loop || (i && i < N) ? k : -0.5); pos.push(...q.p.map((e, j) => e + q.n[j] * o)); u.push(...(uv ? uv(a, l + (h - l) * v, v) : [a / TAU * 2, v * 0.4])); } }
    const R = N + 1, C = V.length, P2 = [], U2 = [];
    for (let j = 0; j < C; j++) for (let i = 0; i < R; i++) { const x = (i * C + j); P2.push(pos[x * 3], pos[x * 3 + 1], pos[x * 3 + 2]); U2.push(u[x * 2], u[x * 2 + 1]); }
    const e = cloth(K, m, P2, U2, C, R, false, to);
    if (loop) { const G = e.geometry.attributes.normal; for (let j = 0; j < C; j++) { const x = j * R, y = x + N, v = unit([G.getX(x) + G.getX(y), G.getY(x) + G.getY(y), G.getZ(x) + G.getZ(y)]); G.setXYZ(x, ...v); G.setXYZ(y, ...v); } }
    return e;
  };
  const stitch = (K, m, list, th, closed, to) => list.forEach((s, i) => {
    const N = list.length, a = list[i ? i - 1 : closed ? N - 1 : 0].p, b = list[i < N - 1 ? i + 1 : closed ? 0 : i].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], gap = Math.hypot(d[0], d[1], d[2]) / (closed || (i && i < N - 1) ? 2 : 1);
    const e = K.add(K.SPH, m, s.p[0], s.p[1], s.p[2], gap * 0.3, th || 0.014, th || 0.014, false, to), V = e.position.constructor, x = new V(...d), z = new V(...s.n);
    x.addScaledVector(z, -x.dot(z)).normalize(); e.quaternion.setFromRotationMatrix(new e.matrix.constructor().makeBasis(x, new V().crossVectors(z, x), z));
  });
  const loop = (S, s, w, h, n) => Array.from({ length: n }, (_, i) => near(S, s, Math.cos(i / n * TAU) * w, Math.sin(i / n * TAU) * h));
  const rope = (K, name, m, way, seg, side, sh, to) => K.add(K.tube(name, steps(9, way), seg, side), m, 0, 0, 0, 1, 1, 1, sh !== false, to);
  const band = (K, m, way, a, b, fat, to) => {
    const M = 16, pos = [], uv = [], V = [[0, -0.6], [0.06, 0.8], [0.5, 1], [0.94, 0.8], [1, -0.6]]; let u = null;
    V.forEach(([v, k]) => {
      const t = a + (b - a) * v, q = way(t), g = way(t + 0.01), h = way(t - 0.01), d = unit([g[0] - h[0], g[1] - h[1], g[2] - h[2]]);
      u = unit(cross(d, u ? cross(u, d) : Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); const w = cross(d, u);
      for (let j = 0; j <= M; j++) { const e = j / M * TAU, r = q[3] + fat * k; pos.push(...[0, 1, 2].map((i) => q[i] + (u[i] * Math.cos(e) + w[i] * Math.sin(e)) * r)); uv.push(j / M, v * 0.3); }
    });
    return cloth(K, m, pos, uv, V.length, M + 1, false, to);
  };
  const aim = (m, d) => { m.quaternion.setFromUnitVectors(m.position.clone().set(0, 1, 0), m.position.clone().set(d[0], d[1], d[2]).normalize()); return m; };      // +y 를 d 쪽으로

  const eyeOn = (K, S, x, y, w, rim) => { const s = pin(S, x, y); sew(K, rim, S, s, w * 1.2, w * 1.34, 0.016); K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, w, w * 1.15, w * 0.52, false, seat(K, s, -0.008)); };
  const mouthOn = (K, S, x, y, w, out) => K.mouth(0, 0, w, seat(K, pin(S, x, y), out || 0.014));
  const cheekOn = (K, S, x, y, w, c) => sew(K, kept(K, 'felt', c || '#ff9db0'), S, pin(S, x, y), w || 0.11, (w || 0.11) * 0.62, 0.014);

  const eggR = (e) => (x, y, z) => 1 / Math.hypot(Math.hypot(x, z) / (1 - e * y), y);                               // 아래가 통통한 달걀
  const swirl = (K, dir) => K.tube('hanok_swirl' + dir, steps(12, (t) => { const q = 0.06 + 0.8 * t, a = dir * t * 1.5 * TAU; return [Math.cos(a) * q, Math.sin(a) * q, 0.66 * Math.sqrt(Math.max(1 - q * q, 0)) + 0.002, 0.075 - 0.025 * t]; }), 18, 4);
  const curl = (K, m, line, s, r, dir, out, to) => {
    const g = seat(K, s, out || 0, to); g.rotateZ(dir > 0 ? 0.6 : -0.6);
    K.add(K.blob('hanok_puff', () => 1, 13, 8), m, 0, 0, 0, r, r, r * 0.66, true, g);
    K.add(swirl(K, dir), line, 0, 0, 0, r, r, r, false, g);
    return g;
  };
  const thread = (K) => K.turn('hanok_thread', [[0, -1], [0.72, -0.62], [1, 0], [0.72, 0.62], [0, 1]], 6);      // 가늘고 긴 실 한 올(y 방향, 면이 적다)
  const ball = (K) => K.blob('hanok_ball', () => 1, 16, 11);      // 중간 크기 덩어리
  const cone = (K) => K.turn('hanok_cone', [[0, -0.5], [1, -0.49], [0.93, -0.3], [0.7, 0], [0.42, 0.28], [0.17, 0.45], [0, 0.5]], 12);      // K.HORN 의 가벼운 것
  const seed = (K) => K.blob('hanok_seed', () => 1, 8, 6);      // 작은 알갱이
  const cloud = (K, S, s, w, c, line) => {
    const g = seat(K, s, 0.003);
    for (const e of [[-0.62, -0.06, 0.44, 0.36], [0.02, 0.17, 0.56, 0.44], [0.64, -0.04, 0.44, 0.36], [0.02, -0.2, 0.8, 0.24], [1.12, -0.2, 0.5, 0.13]]) K.add(seed(K), c, e[0] * w, e[1] * w, 0, e[2] * w, e[3] * w, 0.026, false, g);
    both((k) => K.add(swirl(K, k), line, k * w * 0.42 - w * 0.1, -0.01 * w, 0.006, w * 0.34, w * 0.34, 0.036, false, g));
  };
  let flameGeo = null;
  const flame = () => {
    if (flameGeo) return flameGeo;
    const T = P.THREE, F = T.Float32BufferAttribute, C = [[-0.1, -0.13], [[0.1, -0.26], [0.34, -0.12], [0.33, 0.08]], [[0.32, 0.22], [0.2, 0.26], [0.27, 0.42]], [[0.08, 0.36], [0.0, 0.24], [0.02, 0.12]], [[-0.02, 0.16], [-0.1, 0.06], [-0.1, -0.13]]], ring = [];
    let a = C[0]; for (const [b, c, d] of C.slice(1)) { for (let i = 0; i < 5; i++) { const t = i / 5, u = 1 - t; ring.push([0, 1].map((j) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j])); } a = d; } ring.push(ring[0]);
    const pos = [], uv = [], idx = [], O = [0.13, 0.02], R = [[0.02, -1], [0.7, -0.82], [1, 0], [0.7, 0.82], [0.02, 1]], N = ring.length;
    R.forEach(([k, z], i) => ring.forEach((q, j) => { pos.push(O[0] + (q[0] - O[0]) * k, O[1] + (q[1] - O[1]) * k, z * 0.07); uv.push(q[0] * k + 0.5, q[1] * k + 0.5); if (i < 4 && j < N - 1) { const x = i * N + j, y = x + N; idx.push(x, x + 1, y, y, x + 1, y + 1); } }));
    const g = flameGeo = new T.BufferGeometry(); g.setAttribute('position', new F(pos, 3)); g.setAttribute('uv', new F(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.grid = [5, N];
    return g;
  };
  const PLUME = [[0, 0], [0.5, 0.05], [0.8, 0.3], [1, 0.66], [0.86, 0.88], [0.45, 0.98], [0, 1]];
  Object.assign(P.EN = P.EN || {}, {
    '줄무호랑': 'Tigerlee', '고개 넘기': 'Hill Hop', '떡 하나 주면 안 잡아먹지': 'One rice cake and you may pass', '하얀 줄무호랑': 'White Tigerlee',
    '뚝딱깨비': 'Dokkie', '뚝딱 방망이': 'Magic Club', '씨름 이기면 방망이 줄게': 'Outwrestle me, win my club', '빨간 뚝딱깨비': 'Red Dokkie',
    '반짝까치': 'Magpipi', '까치 까치춤': 'Magpie Hop', '손님 온다! 누군지는 몰라': 'Guest coming! No idea who', '분홍 반짝까치': 'Pink Magpipi',
    '해태멍': 'Haetie', '방울 울리기': 'Ring the Bell', '불나면 깨워': 'Wake me if there\'s a fire', '보라 해태멍': 'Violet Haetie',
    '반달송편': 'Songpie', '송편 빚기': 'Dough Roll', '콩 들었어. 미안': 'It\'s beans inside. Sorry', '호박 반달송편': 'Pumpkin Songpie',
    '훨훨학이': 'Cranelle', '학춤': 'Crane Dance', '종이학 천 마리가 사촌이에요': 'I have 1,000 paper cousins', '하늘빛 훨훨학이': 'Sky Cranelle',
    '복주머닝': 'Luckypouch', '주머니 털기': 'Empty Pockets', '세뱃돈은 엄마한테 있어요': 'Mom has your New Year\'s money', '쪽빛 복주머닝': 'Indigo Luckypouch',
    '꼬마청룡': 'Dragonny', '승천 연습': 'Takeoff Practice', '여의주 굴러간다, 잡아!': 'There goes my pearl! Grab it!', '벚꽃 꼬마청룡': 'Blossom Dragonny',
    '부위:방망이': 'the club', '부위:꽁지깃': 'the tail feathers', '부위:감': 'the persimmon', '부위:곱슬 갈기': 'the curly mane', '부위:송편 끝': 'the dumpling tip',
    '부위:주름': 'the pleats', '부위:끈 고리': 'the cord loop', '부위:매듭 장식': 'the tassel', '부위:사슴뿔': 'the antler',
  });
  P.addDolls(9, [
    {
      type: { id: 'tiger', name: '줄무호랑', icon: '🐯', r: 4.3, weight: 0.5, pick: 1, trait: 'prank', trick: '고개 넘기', as: 'cat', color: '#ffa63d', belly: '#fff6e8', line: '떡 하나 주면 안 잡아먹지', badge: '#bfe3f0' },
      parts: [{ name: '꼬리', a: [0.4, -0.52, -0.93], b: [0.72, -0.02, -1.0], rad: 0.17, k: 1.05 }, { name: '꼬리', a: [0.84, 0.14, -0.98], b: [1.05, 0.7, -0.78], rad: 0.18, k: 1.05 }, { name: '귀', a: [0.52, 0.72, 0], b: [0.62, 0.92, 0], rad: 0.19, k: 0.95, twin: true }],
      skin: { bare: true, seam: false, eye: '#c98414', body: '#ffa63d', belly: '#fff6e8', fluff: 0.4, thread: 'rgba(150,80,20,', label: [0.8, -0.5, -0.36] },
      hair: [1500, 0.034, 0.008],
      rig: { arm: [0.38, -0.62, 0.6], lift: 0.5 },
      paint(g, D) {      // 흰 볼과 턱
        patch(g, D, '#fff8ee', [[-0.42, -0.42, 0.8, 0.42, 0.34, 0.5], [0.42, -0.42, 0.8, 0.42, 0.34, -0.5], [0, -0.34, 0.92, 0.4, 0.34], [0, -0.75, 0.62, 0.7, 0.3]]);
        both((k) => D.blush(g, k * 0.66, -0.22, 0.72, 0.15, '255,96,96', 0.75));
      },
      build(K) {
        const fur = K.part(K.S.body), white = K.part('#fff8ee'), ink = felt(K, '#40303c'), pink = felt(K, '#ffb3a4'), gold = kept(K, 'felt', '#ffd84f');
        const R = (x, y, z) => K.boxy(2.5)(x, y, z) * (1 - 0.045 * y + 0.05 * Math.exp(-Math.pow((y + 0.35) / 0.3, 2)) * Math.abs(x)), s = [0.95, 0.89, 0.86], c = [0, -0.06, 0], S = lump(R, s, c);
        K.add(K.blob('tiger_body', R, 44, 30), K.body(), ...c, ...s, true).userData.head = true;
        both((k) => {
          const e = pin(S, k * 0.37, 0.06);
          sew(K, gold, S, e, 0.185, 0.2, 0.012); eyeOn(K, S, k * 0.37, 0.06, 0.122, ink);
          sew(K, lit(felt(K, '#fffaf2'), 1.08), S, pin(S, k * 0.36, 0.375), 0.19, 0.105, 0.026);
          strip(K, ink, S, (t) => pin(S, k * (0.14 + 0.48 * t), 0.475 + 0.075 * Math.sin(t * 3.1) - 0.13 * t * t), 12, brush(0.068, 0.7), 0.05);
        });
        const mz = pin(S, 0, -0.2).p[2];
        both((k) => { K.add(K.SPH, white, k * 0.125, -0.21, mz - 0.01, 0.175, 0.135, 0.12).userData.hairy = true; for (const e of [[0.15, -0.18], [0.21, -0.225], [0.14, -0.26]]) K.add(K.SPH, ink, k * e[0], e[1], mz + 0.1 - (e[0] - 0.14) * 0.25, 0.013, 0.013, 0.012); });
        K.add(K.blob('tiger_nose', (x, y, z) => 1 + 0.2 * y * (1 - 0.4 * Math.abs(x)), 16, 12), gloss(K, '#d9566a'), 0, -0.105, mz + 0.1, 0.095, 0.062, 0.055);
        K.mouth(-0.275, mz + 0.085, 0.125);
        both((k) => K.add(K.SPH, K.WHITE, k * 0.078, -0.3, mz + 0.095, 0.021, 0.036, 0.014));
        strip(K, ink, S, bend(S, [0, 1, 0.24], [0, 0.85, 0.6], [0, 0.6, 0.85]), 10, brush(0.066, 0.75), 0.034);
        both((k) => strip(K, ink, S, bend(S, [k * 0.2, 1, 0.22], [k * 0.36, 0.85, 0.5], [k * 0.2, 0.66, 0.76]), 10, brush(0.05, 0.75), 0.034));
        both((k) => {
          for (const e of [[0.2, 0.06, 0.62], [-0.06, 0.06, 0.52], [-0.34, 0.05, 0.62]]) strip(K, ink, S, bend(S, [k, e[0] + 0.08, -0.1], [k, e[0] + 0.06, 0.3], [k * 0.9, e[0] - 0.02, e[2]]), 10, brush(e[1], 0.6), 0.034);
          for (const e of [[0.82, 0.62, 0.3, 0.09], [0.42, 0.34, -0.02, 0.1], [0.04, -0.06, -0.38, 0.095], [-0.36, -0.44, -0.7, 0.08]]) strip(K, ink, S, bend(S, [k * 0.17, e[0], -0.75], [k * 0.7, e[1] + 0.1, -0.75], [k * 1, e[2], -0.24]), 12, brush(e[3], 0.62), 0.036);
          const g = K.group(k * 0.57, 0.78, 0); g.rotation.set(0.05, k * 0.25, -k * 0.35);
          K.add(K.SPH, fur, 0, 0, 0, 0.215, 0.2, 0.12, true, g); K.add(K.SPH, pink, 0, -0.015, 0.075, 0.135, 0.125, 0.06, false, g);
          K.add(K.SPH, ink, 0, 0.035, -0.055, 0.175, 0.15, 0.085, false, g); K.add(K.SPH, felt(K, '#fffaf2'), 0, 0.03, -0.125, 0.06, 0.055, 0.025, false, g);
          K.tag('arm' + k);
          K.add(K.SPH, fur, k * 0.36, -0.77, 0.7, 0.215, 0.2, 0.23, true);
          for (const j of [-1, 1]) K.add(K.SPH, ink, k * 0.36 + j * 0.07, -0.79, 0.915, 0.014, 0.075, 0.03).rotation.x = -0.12;
          K.tag('');
          K.add(K.SPH, fur, k * 0.8, -0.82, 0.12, 0.2, 0.17, 0.36, true);
        });
        for (const e of [[0.62, 0.075], [0.16, 0.08], [-0.24, 0.075]]) strip(K, ink, S, bend(S, [0, e[0] + 0.12, -0.8], [0, e[0], -0.85], [0, e[0] - 0.14, -0.9]), 8, brush(e[1], 0.8), 0.036);
        const way = (t) => [0.2 + 0.84 * t - 0.12 * Math.sin(t * 6.2), -0.74 + 1.5 * Math.pow(t, 1.25), -0.72 - 0.3 * Math.sin(t * 2.9) + 0.04 * t, 0.135 + 0.03 * t];
        rope(K, 'tiger_tail', fur, way, 26, 12);
        for (const e of [[0.26, 0.35], [0.45, 0.54], [0.64, 0.73]]) band(K, ink, way, e[0], e[1], 0.016);
        const tip = way(1); band(K, ink, way, 0.84, 1.02, 0.016); K.add(K.SPH, ink, tip[0], tip[1], tip[2], 0.178, 0.178, 0.178, true);
      },
    },
    {
      type: { id: 'dokkaebi', name: '뚝딱깨비', icon: '👹', r: 3.8, weight: 0.36, pick: 1, trait: 'prank', trick: '뚝딱 방망이', as: 'bear', color: '#35b9bd', belly: '#d6f6ee', line: '씨름 이기면 방망이 줄게', badge: '#ffe39a' },
      parts: [{ name: '뿔', a: [0, 0.86, 0], b: [0.04, 1.3, 0.02], rad: 0.15, k: 0.95 }, { name: '방망이', a: [0.32, 0.38, -0.86], b: [0.7, 0.88, -0.77], rad: 0.2, k: 1.05 }],
      skin: { bare: true, felt: true, seam: false, eye: '#1f8f9c', body: '#35b9bd', belly: '#d6f6ee', fluff: 0, thread: 'rgba(15,90,100,', label: [0.83, -0.3, -0.36] },
      hair: null,
      rig: { arm: [0.84, -0.12, 0.2], lift: 0.9 },
      build(K) {
        const skin = lit(felt(K, K.S.body), 1.08), deep = felt(K, '#1f8f9c'), hair = kept(K, 'felt', '#3b3052'), hair2 = kept(K, 'felt', '#52436e'), bone = kept(K, 'felt', '#ffe9b8'), wood = kept(K, 'felt', '#b9793f'), wood2 = kept(K, 'felt', '#e0a662'), red = kept(K, 'satin', '#e8475a');
        const R = (x, y, z) => K.boxy(2.35)(x, y, z) * (1 - 0.07 * y), s = [0.87, 0.88, 0.81], c = [0, -0.06, 0], S = lump(R, s, c);
        K.add(K.blob('dokkaebi_body', R, 40, 26), skin, ...c, ...s, true);
        both((k) => { eyeOn(K, S, k * 0.33, 0.13, 0.13, felt(K, '#17727f')); cheekOn(K, S, k * 0.55, -0.05, 0.115, '#ff9a8c'); });
        mouthOn(K, S, 0, -0.03, 0.17, 0.016);
        both((k) => { const q = seat(K, pin(S, k * 0.108, -0.19), 0.028); K.add(K.HORN, K.WHITE, 0, 0, 0, 0.034, 0.1, 0.024, false, q); });
        both((k) => strip(K, hair, S, (t) => pin(S, k * (0.2 + 0.3 * t), 0.385 + 0.05 * Math.sin(t * 3) - 0.03 * t), 8, brush(0.036, 0.8), 0.03));
        both((k) => { const g = K.group(k * 0.83, 0.2, -0.02); g.rotation.set(0, -k * 0.25, -k * 1.15); K.add(cone(K), skin, 0, 0.13, 0, 0.16, 0.34, 0.09, true, g); K.add(cone(K), felt(K, '#8fe3dc'), 0, 0.115, 0.05, 0.095, 0.22, 0.05, false, g); });
        const horn = K.turn('dokkaebi_horn', steps(25, (t) => [(0.225 - 0.14 * t) * Math.sqrt(Math.max(1 - Math.pow(Math.max((t - 0.72) / 0.28, 0), 2), 0)) * (1 + 0.12 * Math.sin(t * 24) * (1 - t)), t * 0.58]), 20);
        const h = K.group(0, 0.78, 0); h.rotation.z = -0.1; K.add(horn, bone, 0, 0, 0, 1, 1, 1, true, h);
        const lock = K.tube('dokkaebi_lock', [[0, 0, 0.02, 0.13], [0.02, 0.1, 0.17, 0.15], [0.1, 0.1, 0.34, 0.11], [0.24, -0.03, 0.46, 0.022]], 11, 8);
        K.add(K.SPH, hair, 0, 0.74, -0.03, 0.47, 0.15, 0.45, true);
        [[-0.2, 0.86, 1.0, 0.16, 0], [-0.85, 0.98, 1.1, 0.1, 1], [-1.55, 1.12, 1.15, -0.02, 0], [0.5, 1.02, 1.15, 0.06, 1], [1.15, 1.12, 1.15, -0.06, 0], [1.85, 1.2, 1.2, 0.02, 1], [-2.2, 1.25, 1.2, 0.06, 1], [2.6, 1.3, 1.25, 0.1, 0], [-2.85, 1.3, 1.25, 0.14, 0],
          [1.5, 0.8, 0.95, -0.66, 0], [-1.2, 0.72, 0.9, -0.62, 1], [0.35, 0.62, 0.85, -0.5, 0], [2.4, 0.86, 1, -0.7, 1], [-2.0, 0.8, 1, -0.85, 1]].forEach((e) => { const g = K.group(0, 0.74, -0.02); g.rotation.y = e[0] - 0.2; K.add(lock, e[4] ? hair2 : hair, 0, 0, 0.03, e[2], e[2], e[1], true, g).rotation.x = e[3]; });
        const spots = K.weave('dokkaebi_spots', (g, w, h, D) => {
          g.fillStyle = '#ffc95e'; g.fillRect(0, 0, w, h);
          for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
            const x = (i + (j % 2) * 0.5 + 0.25 + (D.rnd() - 0.5) * 0.2) / 5 * w, y = (j + 0.5 + (D.rnd() - 0.5) * 0.2) / 3 * h, r = h * (0.105 + D.rnd() * 0.025), t = D.rnd() * 6;
            for (const o of [-w, 0, w]) { g.fillStyle = '#e89a35'; g.beginPath(); g.ellipse(x + o, y, r * 0.75, r * 0.75, 0, 0, D.TAU); g.fill(); g.strokeStyle = '#6b3d2a'; g.lineCap = 'round'; g.lineWidth = r * 0.62; for (const q of [0, 2.2, 4.3]) { g.beginPath(); g.arc(x + o, y, r, t + q, t + q + 1.35); g.stroke(); } }
          }
          D.felt(g, 0, 0, w, h, D.rnd);
        }, 256, 128);
        const hem = (a) => -0.93 + 0.1 * Math.pow(Math.abs(Math.sin(a * 4.5 + 0.4)), 0.8);
        shell(K, spots, S, 0, TAU, 72, hem, () => -0.47, 0.045, (a, y) => [a / TAU * 3, (y + 1) * 1.15]);
        const cord = (t) => { const q = up(girth(S, t * TAU, -0.46), 0.045); return [...q.p, 0.045]; };
        K.add(K.tube('dokkaebi_cord', steps(17, cord), 44, 8), red, 0, 0, 0, 1, 1, 1, true);
        const knot = up(girth(S, 0.42, -0.47), 0.07);
        both((k) => { const g = seat(K, knot); K.add(K.SPH, red, k * 0.085, 0.045, 0, 0.085, 0.055, 0.045, true, g).rotation.z = k * 0.5; K.add(K.tube('dokkaebi_end' + k, [[0, 0, 0, 0.03], [k * 0.05, -0.12, 0.02, 0.032], [k * 0.07, -0.24, 0.01, 0.04]], 8, 8), red, 0, 0, 0, 1, 1, 1, true, g); });
        K.add(K.SPH, red, 0, 0, 0.02, 0.055, 0.055, 0.05, true, seat(K, knot));
        K.add(K.ARC, deep, 0, 0, 0, 0.032, 0.026, 0.03, false, seat(K, pin(S, 0, -0.37), 0.002)).rotation.z = Math.PI;      // 배꼽
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, skin, k * 0.87, -0.25, 0.24, 0.15, 0.235, 0.16, true).rotation.z = k * 0.5;
          K.tag('');
          K.add(K.SPH, skin, k * 0.36, -0.87, 0.5, 0.215, 0.13, 0.28, true).rotation.y = k * 0.2;
          for (const j of [-1, 0, 1]) K.add(K.SPH, felt(K, '#8fe3dc'), k * 0.4 + j * 0.105, -0.87 + (j ? 0 : 0.015), 0.735 - Math.abs(j) * 0.03, 0.065, 0.062, 0.055);
        });
        const d = unit([1.12, 1.5, 0.26]), g = K.group(0.14, 0.14, -0.885); aim(g, d);
        K.add(K.turn('dokkaebi_club', [[0, -0.84], [0.085, -0.83], [0.095, -0.76], [0.07, -0.7], [0.075, -0.4], [0.125, 0], [0.2, 0.45], [0.215, 0.7], [0.16, 0.86], [0, 0.9]], 16, 20), wood, 0, 0, 0, 1, 1, 1, true, g);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = (i + (j % 2) * 0.5) / 6 * TAU, y = 0.12 + j * 0.19, w = 0.142 + j * 0.026; K.add(seed(K), wood2, Math.sin(a) * w, y, Math.cos(a) * w, 0.045, 0.05, 0.045, false, g); }
        K.add(K.SPH, wood2, 0, 0.885, 0, 0.06, 0.035, 0.06, false, g);
        K.add(K.tube('dokkaebi_sling', steps(9, (t) => [Math.sin(t * TAU) * 0.115, 0, 0.09 + Math.cos(t * TAU) * 0.19, 0.03]), 18, 6), red, 0, -0.7, 0, 1, 1, 1, true, g);      // 방망이를 거는 끈
        for (const y of [-0.62, -0.56, -0.5]) K.add(K.RING, red, 0, y, 0, 0.078, 0.078, 0.16, false, g).rotation.x = HALF;
        for (const a of [HALF, -HALF]) stitch(K, deep, steps(7, (t) => girth(S, a, -0.3 + t * 0.4 - (t > 0.6 ? 0 : 0))).filter((q) => q.p[1] < 0.02), 0.013);
        const m = girth(S, Math.PI + 0.75, 0.12); sew(K, felt(K, '#8fe3dc'), S, m, 0.13, 0.12, 0.022, (t) => Math.pow(Math.pow(Math.abs(Math.cos(t)), 4) + Math.pow(Math.abs(Math.sin(t)), 4), -0.25)); stitch(K, deep, loop(S, m, 0.115, 0.105, 12).map((q) => up(q, 0.022)), 0.011, true);
      },
    },
    {
      type: { id: 'magpie', name: '반짝까치', icon: '🐦', r: 3.3, weight: 0.22, pick: 1, trait: 'active', trick: '까치 까치춤', as: 'chick', color: '#3c4270', belly: '#ffffff', line: '손님 온다! 누군지는 몰라', badge: '#ffd9a0' },
      parts: [{ name: '꽁지깃', a: [0, -0.34, -0.78], b: [0, 0.42, -1.32], rad: 0.18, k: 1.0 }, { name: '감', a: [0, 0.8, 0.02], b: [0, 1.0, 0.02], rad: 0.21, k: 0.75 }],
      skin: { bare: true, felt: true, seam: false, eye: '#4f7fe8', body: '#3f4678', belly: '#ffffff', fluff: 0, thread: 'rgba(20,24,60,', label: [0.47, -0.55, -0.52] },
      hair: null,
      rig: { arm: [0.8, 0.1, 0.04], lift: 1.1 },
      build(K) {
        const R = eggR(0.07), s = [0.88, 0.9, 0.85], c = [0, -0.1, 0], S = lump(R, s, c), ink = lit(felt(K, K.S.body), 1.05), blue = satin(K, '#3f74ea'), sky = satin(K, '#62aefa'), teal = kept(K, 'satin', '#2fb3c4'), white = lit(satin(K, '#ffffff'), 1.08), snow = lit(felt(K, '#ffffff'), 1.1), beak = gloss(K, '#ffb63f'), beak2 = gloss(K, '#ee9322'), mist = kept(K, 'felt', '#a9baf6');
        K.add(K.blob('magpie_body', R, 40, 28), ink, ...c, ...s, true);
        both((k) => { eyeOn(K, S, k * 0.33, 0.17, 0.128, mist); cheekOn(K, S, k * 0.55, 0.0, 0.11, '#ff8ca2'); });
        const top = (a) => -0.15 - 0.07 * Math.abs(Math.sin(a * 2.2)) - 0.72 * Math.pow(Math.abs(a) / 1.7, 3.2);
        shell(K, snow, S, -1.7, 1.7, 40, () => -0.975, top, 0.026);
        stitch(K, mist, steps(21, (t) => { const a = (t - 0.5) * 2.7; return up(girth(S, a, top(a) - 0.055), 0.026); }), 0.012);
        for (const e of [[-0.17, -0.46], [0.17, -0.46], [0, -0.59], [-0.17, -0.72], [0.17, -0.72]]) K.add(K.ARC, mist, 0, 0, 0, 0.055, 0.045, 0.04, false, seat(K, pin(S, e[0], e[1]), 0.024)).rotation.z = Math.PI;
        const b = seat(K, pin(S, 0, 0.06), 0);
        K.add(K.SPH, beak2, 0, -0.045, 0.03, 0.078, 0.038, 0.09, false, b); K.add(K.HORN, beak, 0, 0.005, 0.07, 0.115, 0.24, 0.07, true, b).rotation.x = HALF + 0.12;
        const plume = K.turn('magpie_plume', [[0, 0], [0.5, 0.05], [0.8, 0.3], [1, 0.66], [0.86, 0.88], [0.45, 0.98], [0, 1]], 12, 13);
        both((k) => {
          K.tag('arm' + k);
          const w = K.group(k * 0.86, 0.1, 0.2); w.rotation.set(0.95, 0, k * 0.1);      // 안쪽 -y 가 날개 끝(뒤·아래)
          [[0.16, 0.66, blue], [0.08, 0.82, teal], [0, 0.94, sky], [-0.08, 0.98, blue], [-0.15, 0.92, teal]].forEach((e, i) => { const q = K.group(k * (0.03 - 0.012 * i), -0.04, e[0], w); q.rotation.x = Math.PI - 0.16 + i * 0.075; K.add(plume, e[2], 0, 0, 0, 0.055, e[1], 0.11, true, q); K.add(thread(K), ink, k * 0.052, e[1] * 0.74, 0, 0.012, e[1] * 0.17, 0.012, false, q); });
          [[0.13, 0.46, sky], [0.04, 0.52, blue], [-0.05, 0.54, sky], [-0.13, 0.5, blue]].forEach((e, i) => { const q = K.group(k * (0.08 - 0.008 * i), -0.03, e[0], w); q.rotation.x = Math.PI - 0.14 + i * 0.09; K.add(plume, e[2], 0, 0, 0, 0.055, e[1], 0.105, true, q); });
          K.add(ball(K), white, k * 0.055, -0.02, 0.0, 0.1, 0.24, 0.24, true, w);
          stitch(K, mist, steps(8, (t) => { const a = 3.4 + t * 2.65; return { p: [k * 0.138, -0.02 + Math.sin(a) * 0.15, Math.cos(a) * 0.15], n: [k, 0, 0] }; }), 0.011, false, w);
          K.tag('');
          K.add(K.SPH, beak2, k * 0.27, -0.95, 0.5, 0.13, 0.05, 0.17, true);
          for (const j of [-1, 0, 1]) K.add(K.SPH, beak, k * 0.29 + j * 0.085, -0.95, 0.63 - Math.abs(j) * 0.03, 0.047, 0.045, 0.085).rotation.y = j * 0.35;
          strip(K, white, S, bend(S, [k * 0.62, 0.66, -0.5], [k * 0.52, 0.3, -0.85], [k * 0.13, 0.02, -1]), 12, brush(0.12, 0.9), 0.036);
        });
        const t = K.group(0, -0.42, -0.72); t.rotation.x = -0.62;
        [[-2, 0.8, blue], [2, 0.8, blue], [-1, 1.02, teal], [1, 1.02, teal], [0, 1.22, sky]].forEach((e) => {
          const q = K.group(0, 0, -0.035 * (2 - Math.abs(e[0])), t); q.rotation.z = -e[0] * 0.19;
          K.add(plume, e[2], 0, 0, 0, 0.15, e[1], 0.05, true, q); for (const j of [-1, 1]) K.add(thread(K), ink, 0, e[1] * 0.52, j * 0.046, 0.013, e[1] * 0.34, 0.013, false, q);
        });
        K.add(K.SPH, snow, 0, -0.44, -0.73, 0.27, 0.17, 0.2, true).rotation.x = -0.4;
        stitch(K, mist, steps(9, (u) => ray(S, 0, 0.96 - 0.72 * u, -0.3 - 0.7 * u)), 0.012);
        const f = K.group(0, 0.92, 0.02); f.rotation.set(0.06, 0.4, -0.12);
        const FR = (x, y, z) => 1 + 0.05 * Math.pow(Math.abs(Math.cos(2 * Math.atan2(x, z))), 1.5) * (1 - y * y) - 0.16 * Math.exp(-(1 - y) * 9);
        K.add(K.blob('magpie_fruit', FR, 28, 18), kept(K, 'gloss', '#ff8b2c'), 0, 0, 0, 0.225, 0.18, 0.225, true, f);
        const leaf = K.turn('magpie_leaf', [[0, 0], [0.7, 0.12], [1, 0.42], [0.72, 0.78], [0, 1]], 10, 10);
        for (let i = 0; i < 4; i++) { const q = K.group(0, 0.155, 0, f); q.rotation.y = i * HALF; K.add(leaf, kept(K, 'felt', i % 2 ? '#7fb24a' : '#93c65c'), 0, 0, 0.01, 0.075, 0.19, 0.02, true, q).rotation.x = HALF - 0.1; }
        K.add(K.tube('magpie_stem', [[0, 0.14, 0, 0.03], [0.015, 0.22, 0, 0.026], [0.05, 0.28, 0, 0.032]], 6, 8), kept(K, 'felt', '#8a5a3a'), 0, 0, 0, 1, 1, 1, true, f);
      },
    },
    {
      type: { id: 'haetae', name: '해태멍', icon: '🦁', r: 4.4, weight: 0.54, pick: 1, trait: 'calm', trick: '방울 울리기', as: 'bear', color: '#93d6b6', belly: '#fff1d0', line: '불나면 깨워', badge: '#ffd2b8' },
      parts: [{ name: '뿔', a: [0, 0.78, 0.34], b: [0, 1.1, 0.4], rad: 0.13, k: 0.8 }, { name: '꼬리', a: [0, -0.5, -0.7], b: [0, 0.14, -1.06], rad: 0.22, k: 1.1 }, { name: '곱슬 갈기', a: [0.62, 0.3, 0], b: [0.86, 0.36, 0], rad: 0.22, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#d08a1e', body: '#93d6b6', belly: '#fff1d0', fluff: 0, thread: 'rgba(40,110,85,', label: [0.74, -0.7, -0.4] },
      hair: null,
      rig: { arm: [0.34, -0.3, 0.42], lift: 0.7 },
      paint(g, D) {      // 겹겹이 겹친 비늘. 아래 줄부터 그려 위 줄이 덮는다
        const R = 14, W = D.W / 22;
        for (let j = 17; j >= -1; j--) for (let i = -1; i <= 23; i++) {
          const x = (i + (j % 2 ? 0.5 : 0)) * W, y = j * 14.5;
          g.fillStyle = (i + j * 2) % 5 ? '#93d6b6' : '#abe3c8'; g.beginPath(); g.ellipse(x, y, W * 0.56, R, 0, 0, D.TAU); g.fill();
          g.strokeStyle = '#5cb08d'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, W * 0.52, R - 1, 0, 0.12, Math.PI - 0.12); g.stroke();
          g.strokeStyle = '#d8f6e6'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, W * 0.4, R - 4.5, 0, 0.5, Math.PI - 0.5); g.stroke();
        }
      },
      build(K) {
        const jade = lit(felt(K, K.S.body), 1.06), deep = felt(K, '#5cb08d'), cream = lit(kept(K, 'felt', '#fff0d2'), 1.06), honey = lit(kept(K, 'felt', '#ffe0a6'), 1.05), thread = kept(K, 'felt', '#e3ab66'), red = kept(K, 'satin', '#e6434f'), gold = gloss(K, '#ffc83d'), snow = lit(kept(K, 'felt', '#fffdf6'), 1.1);
        const BR = eggR(0.14), bs = [0.7, 0.62, 0.66], bc = [0, -0.4, -0.1], B = lump(BR, bs, bc);
        K.add(K.blob('haetae_body', BR, 34, 22), K.body(), ...bc, ...bs, true);
        shell(K, cream, B, -0.72, 0.72, 16, () => -0.93, (a) => 0.06 - a * a * 0.2, 0.035);
        for (const y of [-0.42, -0.56, -0.7]) stitch(K, thread, steps(5, (t) => up(girth(B, (t - 0.5) * 0.7, y - 0.03 * Math.cos((t - 0.5) * 3)), 0.034)), 0.011);
        const HR = K.boxy(2.6), hs = [0.74, 0.6, 0.62], hc = [0, 0.27, 0.12], H = lump(HR, hs, hc);
        K.add(K.blob('haetae_head', HR, 34, 22), jade, ...hc, ...hs, true);
        both((k) => { eyeOn(K, H, k * 0.4, 0.33, 0.128, felt(K, '#3f8f70')); cheekOn(K, H, k * 0.6, 0.12, 0.105, '#ff9c90'); });
        const ms = [0.4, 0.235, 0.24], mc = [0, 0.05, 0.64], M = lump(K.boxy(2.4), ms, mc);
        K.add(K.blob('haetae_muzzle', K.boxy(2.4), 24, 14), cream, ...mc, ...ms, true);
        K.add(K.SPH, gloss(K, '#ef6a58'), 0, 0.215, 0.86, 0.175, 0.135, 0.13, true);
        both((k) => K.add(K.SPH, gloss(K, '#b53c3c'), k * 0.075, 0.165, 0.965, 0.03, 0.022, 0.02));
        mouthOn(K, M, 0, 0.045, 0.125, 0.012);
        both((k) => K.add(K.blob('haetae_tooth', K.boxy(4), 10, 8), K.WHITE, 0, 0, 0, 0.034, 0.038, 0.014, false, seat(K, pin(M, k * 0.038, 0.0), 0.022)));
        both((k) => { for (const e of [[0.24, 0.08], [0.3, 0.03], [0.24, -0.02]]) K.add(seed(K), thread, 0, 0, 0, 0.014, 0.014, 0.008, false, seat(K, pin(M, k * e[0], e[1]), 0)); });
        both((k) => {
          curl(K, honey, thread, pin(H, k * 0.33, 0.585), 0.13, k, 0.0);
          [[0.4, 1, 0.42, 0.2, cream], [0.84, 0.82, 0.3, 0.205, honey], [1, 0.3, 0.42, 0.215, cream], [1, -0.2, 0.36, 0.22, honey], [0.84, -0.8, 0.5, 0.175, cream], [0.72, 0.86, -0.4, 0.25, cream], [1, 0.16, -0.32, 0.26, honey], [0.92, -0.56, -0.4, 0.23, cream]].forEach((e, i) => curl(K, e[4], thread, ray(H, k * e[0], e[1], e[2]), e[3], i % 2 ? k : -k, 0.0));
          curl(K, honey, thread, ray(H, k * 0.42, 0.34, -1), 0.26, k, 0); curl(K, cream, thread, ray(H, k * 0.4, -0.46, -1), 0.25, -k, 0);
          const e = K.group(k * 0.66, 0.68, 0.16); e.rotation.set(0.35, k * 0.4, -k * 1.05); K.add(cone(K), jade, 0, 0.09, 0, 0.13, 0.34, 0.075, true, e); K.add(cone(K), felt(K, '#ffb9a8'), 0, 0.075, 0.042, 0.075, 0.22, 0.04, false, e);
        });
        curl(K, honey, thread, ray(H, 0, 1, -0.06), 0.225, 1, 0); curl(K, cream, thread, ray(H, 0, 0.92, -0.95), 0.25, -1, 0);
        const h = K.group(0, 0.82, 0.38); h.rotation.x = 0.16; K.add(K.turn('haetae_horn', steps(15, (t) => [(0.105 - 0.06 * t) * Math.sqrt(Math.max(1 - Math.pow(Math.max((t - 0.78) / 0.22, 0), 2), 0)) * (1 + 0.045 * Math.cos(t * 22)), t * 0.31]), 12), gold, 0, 0, 0, 1, 1, 1, true, h);
        K.add(K.tube('haetae_cord', steps(13, (t) => { const a = t * TAU; return [Math.sin(a) * 0.6, -0.17 - 0.07 * Math.cos(a), 0.02 + Math.cos(a) * 0.58, 0.05]; }), 30, 7), red, 0, 0, 0, 1, 1, 1, true);
        const b = K.group(0, -0.36, 0.67); b.rotation.x = -0.1;
        K.add(K.blob('haetae_bell', () => 1, 16, 10), gold, 0, 0, 0, 0.15, 0.145, 0.15, true, b); K.add(K.RING, gloss(K, '#e09a1e'), 0, 0.01, 0, 0.15, 0.15, 0.13, false, b).rotation.x = HALF; K.add(K.SPH, K.INK, 0, -0.075, 0.115, 0.03, 0.03, 0.025, false, b); K.add(K.SPH, K.INK, 0, -0.115, 0.09, 0.011, 0.05, 0.02, false, b);
        K.add(K.SPH, red, 0, 0.14, 0, 0.055, 0.045, 0.05, true, b); both((k) => K.add(K.SPH, red, k * 0.1, 0.155, -0.01, 0.075, 0.045, 0.035, true, b).rotation.z = k * 0.35);
        both((k) => {
          K.tag('arm' + k);
          K.add(ball(K), jade, k * 0.34, -0.56, 0.44, 0.185, 0.36, 0.2, true); K.add(ball(K), jade, k * 0.35, -0.86, 0.54, 0.21, 0.14, 0.25, true);
          for (const j of [-1, 0, 1]) K.add(seed(K), snow, k * 0.35 + j * 0.1, -0.905, 0.755 - Math.abs(j) * 0.03, 0.045, 0.05, 0.045);
          K.tag('');
          const T = ell(0.31, 0.35, 0.44, k * 0.58, -0.62, -0.02);
          K.add(K.blob('haetae_haunch', () => 1, 20, 12), K.body(), k * 0.58, -0.62, -0.02, 0.31, 0.35, 0.44, true);
          K.add(ball(K), jade, k * 0.66, -0.89, 0.3, 0.2, 0.11, 0.26, true);
          for (const j of [-1, 0, 1]) K.add(seed(K), snow, k * 0.68 + j * 0.09, -0.915, 0.535 - Math.abs(j) * 0.03, 0.04, 0.044, 0.04);
          const s = hit(T, T.c, [k, 0.1, 0.1]); K.add(swirl(K, k), deep, 0, 0, -0.05, 0.19, 0.19, 0.13, false, seat(K, s, 0));
        });
        K.add(K.tube('haetae_tail', [[0, -0.55, -0.62, 0.17], [0, -0.38, -0.86, 0.15], [0, -0.12, -0.98, 0.12]], 10, 10), jade, 0, 0, 0, 1, 1, 1, true);
        both((k) => curl(K, honey, thread, { p: [k * 0.15, -0.2, -0.98], n: unit([k * 0.75, 0, -1]) }, 0.19, k, 0)); curl(K, cream, thread, { p: [0, 0.06, -1.0], n: unit([0, 0.25, -1]) }, 0.235, 1, 0);
      },
    },
    {
      type: { id: 'songpyeon', name: '반달송편', icon: '🥟', r: 3.3, weight: 0.24, pick: 1, trait: 'calm', trick: '송편 빚기', as: 'roll', color: '#ffb0c6', belly: '#fff6ee', line: '콩 들었어. 미안', badge: '#c9e6b4' },
      parts: [{ name: '송편 끝', a: [0.8, -0.36, 0], b: [1.1, -0.3, 0], rad: 0.2, k: 1.05, twin: true }, { name: '주름', a: [0, 0.6, 0], b: [0, 0.84, 0], rad: 0.17, k: 0.9 }],
      skin: { bare: true, felt: true, seam: false, eye: '#b0587a', body: '#ffb0c6', belly: '#fff6ee', fluff: 0, thread: 'rgba(170,90,110,', label: false },
      hair: null,
      rig: { arm: [0.62, -0.5, 0.6], lift: 0.9 },
      build(K) {
        const dough = jelly(K, K.S.body), green = kept(K, 'jelly', '#a5d68a'), milk = kept(K, 'jelly', '#fff4ea'), rose = jelly(K, '#ff93b2'), needle = kept(K, 'felt', '#3d9463'), needle2 = kept(K, 'felt', '#5bb274'), bark = kept(K, 'felt', '#a86f42');
        const half = (side) => (x, y, z) => (y >= 0 ? 1 : 1 / Math.sqrt(x * x + z * z + y * y / 0.27)) * (1 + 0.13 * Math.pow(Math.abs(x), 12) - 0.07 * Math.pow(Math.max(y, 0), 3) * Math.abs(z)) * (z * side < 0 ? 1 - 0.05 * Math.min(-z * side * 6, 1) : 1);
        const s = [0.98, 1.12, 0.8], c = [0, -0.42, 0], S = lump(half(0), s, c);
        K.add(K.blob('songpyeon_front', half(1), 46, 30), dough, ...c, ...s, true); K.add(K.blob('songpyeon_back', half(-1), 46, 30), green, ...c, ...s, true);
        {
          const N = 110, A = -0.14, B = Math.PI + 0.14, pos = [], uv = [], prof = [[1, -0.4], [1.05, 0.2], [0.85, 0.72], [0, 1], [-0.85, 0.72], [-1.05, 0.2], [-1, -0.4]];
          for (let i = 0; i <= N; i++) {
            const t = i / N, a = A + (B - A) * t, e = Math.pow(Math.sin(Math.PI * Math.min(Math.max(t, 0.015), 0.985)), 0.3), q = hit(S, S.c, [Math.cos(a), Math.sin(a), 0]), w = Math.sin(t * TAU * 9), h = (0.145 + 0.03 * Math.cos(t * TAU * 18)) * e;
            for (const [z, v] of prof) { pos.push(q.p[0] + q.n[0] * h * v, q.p[1] + q.n[1] * h * v, z * (0.1 - 0.02 * v) * (0.4 + 0.6 * e) + w * 0.06 * Math.max(v, 0) * e); uv.push(z * 0.2 + 0.5, t * 3); }
          }
          cloth(K, milk, pos, uv, N + 1, prof.length, false).castShadow = true;
          for (const f of [1, -1]) stitch(K, f > 0 ? rose : kept(K, 'jelly', '#7fbf63'), steps(17, (t) => { const a = 0.12 + (Math.PI - 0.24) * t; return hit(S, S.c, unit([Math.cos(a), Math.sin(a), f * 0.24])); }), 0.013);
        }
        const lid = K.turn('songpyeon_lid', steps(8, (t) => { const a = (0.3 + 0.7 * t) * HALF; return [Math.cos(a), Math.sin(a)]; }), 20), ink = gloss(K, '#7a3f58');
        both((k) => {
          const w = 0.128, e = pin(S, k * 0.33, -0.14);
          sew(K, felt(K, '#d9718f'), S, e, w * 1.16, w * 1.3, 0.014); const g = seat(K, e, -0.008);
          K.add(K.SPH, K.eye(K.S.eye), 0, -0.004, 0, w, w * 1.12, w * 0.52, false, g);
          g.rotateZ(-k * 0.2); K.add(lid, dough, 0, 0, w * 0.1, w * 1.16, w * 1.28, w * 0.92, false, g).rotation.x = -0.48;
          K.add(K.tube('songpyeon_lash', steps(9, (t) => { const a = Math.PI * (0.06 + 0.88 * t); return [Math.cos(a) * 1.04, 0.58, Math.sin(a) * 0.84, 0.045]; }), 16, 6), kept(K, 'felt', '#c65f80'), 0, 0, w * 0.1, w, w, w, false, g).rotation.x = -0.48;
          sew(K, kept(K, 'felt', '#ff7f9e'), S, pin(S, k * 0.56, -0.32), 0.115, 0.07, 0.012);
        });
        { const q = seat(K, pin(S, 0, -0.27), 0.004); K.add(K.ARC, ink, 0, 0, 0, 0.1, 0.08, 0.055, false, q).rotation.z = Math.PI; }
        const petal = K.blob('songpyeon_petal', () => 1, 12, 8), flower = (x, y, r, m, mid) => { const g = seat(K, pin(S, x, y), 0.004); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; K.add(petal, m, Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, 0.008, r * 0.5, r * 0.5, 0.034, false, g); } K.add(petal, mid, 0, 0, 0.026, r * 0.3, r * 0.3, 0.03, false, g); return g; };
        const yolk = kept(K, 'jelly', '#ffd25e');
        const f = flower(0.5, 0.31, 0.15, milk, yolk);
        for (const e of [[0.2, -0.11, -0.9], [0.14, 0.14, 0.3]]) { const l = K.add(petal, kept(K, 'jelly', '#86c56d'), e[0], e[1], -0.004, 0.09, 0.045, 0.022, false, f); l.rotation.z = e[2]; }
        flower(0.28, 0.46, 0.085, kept(K, 'jelly', '#ffe08a'), milk);
        for (const e of [[-0.42, 0.3, 0.5], [-0.3, 0.42, -0.3], [-0.55, 0.14, 1.0], [-0.24, 0.22, 0.2]]) { const q = K.add(K.SPH, kept(K, 'gloss', '#fff0cf'), 0, 0, 0, 0.02, 0.034, 0.014, false, seat(K, pin(S, e[0], e[1]), 0.004)); q.rotation.z = e[2]; }
        both((k) => { K.tag('arm' + k); K.add(K.SPH, rose, k * 0.66, -0.62, 0.58, 0.12, 0.17, 0.12, true).rotation.z = k * 0.75; K.tag(''); K.add(K.SPH, rose, k * 0.28, -0.91, 0.58, 0.17, 0.095, 0.2, true); });
        const leaf = (o, a, len, m, i) => { const q = steps(4, (t) => { const s0 = near(S, o, Math.cos(a) * len * t * 0.999 + 1e-3, Math.sin(a) * len * t + 0.05 * t * (1 - t)); return [...up(s0, 0.014 + 0.05 * t).p, 0.024 - 0.012 * t]; }); K.add(K.tube('songpyeon_needle' + i, q, 7, 5), m, 0, 0, 0, 1, 1, 1); };
        const o = pin(S, 0, -0.5, -1);
        for (let i = -7; i <= 7; i++) leaf(o, HALF + i * 0.185, i % 2 ? 0.5 : 0.66, i % 2 ? needle2 : needle, i + 7);
        for (const e of [[-0.62, 0.04], [0.66, 0.0], [-0.42, 0.3], [0.44, 0.32], [-0.7, -0.32], [0.72, -0.38], [0.02, 0.44], [-0.4, -0.72], [0.36, -0.74]]) K.add(seed(K), kept(K, 'jelly', '#6fae58'), 0, 0, 0, 0.03, 0.02, 0.01, false, seat(K, pin(S, e[0], e[1], -1), 0.0)).rotation.z = e[0] * 9;      // 쑥 알갱이
        const cone = seat(K, pin(S, 0.03, -0.56, -1), 0.03);
        K.add(petal, bark, 0, 0, 0.02, 0.105, 0.13, 0.08, true, cone);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const a = (i + (j % 2) * 0.5) / 5 * Math.PI * 1.1 - 0.17, r = 0.1 * Math.cos((j - 1.6) * 0.42); K.add(seed(K), kept(K, 'felt', '#cf9660'), Math.cos(a) * r, -0.085 + j * 0.058, 0.02 + Math.sin(a) * r * 0.8, 0.032, 0.024, 0.022, false, cone); }
      },
    },
    {
      type: { id: 'crane', name: '훨훨학이', icon: '🕊️', r: 3.7, weight: 0.3, pick: 1, trait: 'shy', trick: '학춤', as: 'spin', color: '#fbfaf7', belly: '#ffffff', line: '종이학 천 마리가 사촌이에요', badge: '#ffc9c4' },
      parts: [{ name: '꽁지깃', a: [0, -0.24, -0.8], b: [0, -0.3, -1.3], rad: 0.24, k: 1.05 }, { name: '날개', a: [0.8, -0.3, -0.1], b: [0.86, -0.42, -0.86], rad: 0.17, k: 0.9, twin: true }],
      skin: { bare: true, seam: false, eye: '#4a5f9a', body: '#fbfaf7', belly: '#ffffff', fluff: 0.3, thread: 'rgba(140,140,170,', label: [0.47, -0.75, -0.6] },
      hair: [1500, 0.026, 0.0075],
      rig: { arm: [0.8, -0.16, 0.2], lift: 1.2 },
      build(K) {
        const fur = K.part(K.S.body), black = kept(K, 'felt', '#3f3e52'), night = kept(K, 'satin', '#46455f'), white = lit(felt(K, '#ffffff'), 1.12), red = kept(K, 'felt', '#ee4b4b'), mist = kept(K, 'felt', '#aeb6d6'), leg = kept(K, 'gloss', '#66708c');
        const bs = [0.87, 0.6, 0.86], bc = [0, -0.4, -0.06], B = ell(...bs, ...bc), hs = [0.5, 0.435, 0.45], hc = [0, 0.64, 0.3], H = lump(eggR(0.03), hs, hc);
        K.add(K.HI, fur, ...bc, ...bs, true);
        K.add(K.tube('crane_neck', [[0, -0.3, 0.4, 0.36], [0, -0.06, 0.46, 0.33], [0, 0.18, 0.36, 0.27], [0, 0.42, 0.28, 0.25], [0, 0.6, 0.28, 0.25]], 18, 18), black, 0, 0, 0, 1, 1, 1, true);
        for (const e of [[0, -0.36, 0.26, 0.1], [-0.17, -0.25, 0.2, 0.09], [0.17, -0.25, 0.2, 0.09]]) strip(K, black, B, (t) => pin(B, e[0] * (0.8 + 0.4 * t), e[1] + 0.22 - (0.2 + e[2]) * t), 8, (t) => 0.004 + e[3] * Math.pow(1 - t * t, 0.7), 0.036);
        K.add(K.blob('crane_head', eggR(0.03), 34, 22), fur, ...hc, ...hs, true).userData.head = true;
        both((k) => { eyeOn(K, H, k * 0.25, 0.655, 0.115, mist); cheekOn(K, H, k * 0.38, 0.52, 0.085, '#ffa3b0'); });
        const b = seat(K, pin(H, 0, 0.56), -0.02), bill = K.turn('crane_bill', [[1, 0], [0.86, 0.25], [0.6, 0.62], [0.46, 0.86], [0.28, 0.98], [0, 1]], 14, 12);
        K.add(bill, gloss(K, '#d8923a'), 0, -0.035, 0, 0.06, 0.29, 0.046, false, b).rotation.x = HALF + 0.1; K.add(bill, gloss(K, '#f3b854'), 0, 0.012, 0, 0.082, 0.36, 0.072, true, b).rotation.x = HALF + 0.08;
        both((k) => K.add(seed(K), K.INK, k * 0.04, 0.058, 0.1, 0.01, 0.008, 0.02, false, b));
        const crown = ray(H, 0, 1, 0.62);
        sew(K, red, H, crown, 0.24, 0.2, 0.05, (t) => 1 + 0.04 * Math.cos(2 * t)); stitch(K, kept(K, 'felt', '#ff9a8a'), loop(H, crown, 0.19, 0.155, 16).map((q) => up(q, 0.047)), 0.012, true);
        const plume = K.turn('crane_plume', PLUME, 14, 13);
        both((k) => {
          K.tag('arm' + k);
          const w = K.group(k * 0.83, -0.2, 0.26); w.rotation.set(0, k * 0.2, k * 0.1);
          [[1.12, 1.02], [1.3, 1.14], [1.48, 1.16], [1.66, 1.08]].forEach((e, i) => { const q = K.group(k * 0.012 * i, -0.02, -0.02, w); q.rotation.x = -e[0] - 0.3; K.add(plume, night, 0, 0, 0, 0.055, e[1], 0.12, true, q); K.add(thread(K), mist, k * 0.052, e[1] * 0.78, 0, 0.01, e[1] * 0.13, 0.01, false, q); });
          [[1.02, 0.72], [1.22, 0.8], [1.42, 0.82], [1.64, 0.76], [1.88, 0.62]].forEach((e, i) => { const q = K.group(k * (0.05 + 0.01 * i), -0.02, 0, w); q.rotation.x = -e[0] - 0.3; K.add(plume, white, 0, 0, 0, 0.055, e[1], 0.135, true, q); K.add(thread(K), mist, k * 0.052, e[1] * 0.62, 0, 0.01, e[1] * 0.2, 0.01, false, q); });
          [[1.1, 0.4], [1.42, 0.44], [1.78, 0.4]].forEach((e, i) => { const q = K.group(k * (0.085 + 0.012 * i), 0.0, 0.05, w); q.rotation.x = -e[0] - 0.3; K.add(plume, white, 0, 0, 0, 0.055, e[1], 0.14, true, q); });
          K.add(ball(K), white, k * 0.035, 0.0, 0.03, 0.075, 0.14, 0.17, true, w);
          K.tag('');
          K.add(K.tube('crane_leg' + k, [[k * 0.25, -0.76, 0.5, 0.05], [k * 0.28, -0.88, 0.74, 0.042], [k * 0.3, -0.94, 0.86, 0.05]], 8, 8), leg, 0, 0, 0, 1, 1, 1, true);
          for (const j of [-1, 0, 1]) K.add(seed(K), leg, k * 0.3 + j * 0.075, -0.955, 0.93 - Math.abs(j) * 0.03, 0.036, 0.034, 0.09, true).rotation.y = j * 0.6;
        });
        [[0, 1.02, 0.12], [-1, 0.98, 0.07], [1, 0.98, 0.07], [-2, 0.88, 0], [2, 0.88, 0]].forEach((e) => {
          const q = K.group(e[0] * 0.1, -0.2, -0.64); q.rotation.y = Math.PI - e[0] * 0.27;
          K.add(K.tube('crane_tail', [[0, 0, 0, 0.1], [0, 0.13, 0.24, 0.135], [0, 0.04, 0.5, 0.13], [0, -0.26, 0.66, 0.04]], 13, 9), night, 0, e[2] * 0.6, 0, 1, e[1], e[1], true, q);
        });
        K.add(ball(K), fur, 0, -0.26, -0.78, 0.36, 0.2, 0.18, true);
        const at = hit(B, [0, -0.4, -0.3], unit([0, 1, -0.35])), sky = kept(K, 'felt', '#8fd0e8');
        cloud(K, B, at, 0.18, sky, white);
      },
    },
    {
      type: { id: 'pouch', name: '복주머닝', icon: '👝', r: 3.4, weight: 0.24, pick: 1, trait: 'shy', trick: '주머니 털기', as: 'waddle', color: '#ec4a66', belly: '#ffc94a', line: '세뱃돈은 엄마한테 있어요', badge: '#ffe6a8' },
      parts: [{ name: '끈 고리', a: [0.5, 0.48, 0.04], b: [1.0, 0.56, 0.04], rad: 0.15, k: 0.95, twin: true }, { name: '매듭 장식', a: [0.84, 0.12, 0.28], b: [1.0, -0.36, 0.3], rad: 0.14, k: 0.75, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#b8324e', body: '#ec4a66', belly: '#ffc94a', fluff: 0, thread: 'rgba(130,20,50,', label: [-0.56, -0.44, -0.66] },
      hair: null,
      rig: { arm: [0.86, -0.32, 0.28], lift: 1 },
      build(K) {
        const silk = satin(K, K.S.body), deep = satin(K, '#c42c4c'), cord = kept(K, 'satin', '#ffc63f'), cord2 = kept(K, 'satin', '#ff9e36'), jade = kept(K, 'satin', '#35b592'), sky = kept(K, 'satin', '#69a8fa'), pale = lit(kept(K, 'satin', '#fff4e6'), 1.08), rose = kept(K, 'satin', '#ff9fc0'), line = kept(K, 'felt', '#ffe08a');
        const ZS = 0.88, OUT = new P.THREE.SplineCurve([[0.02, -1], [0.45, -0.985], [0.78, -0.86], [0.95, -0.56], [0.94, -0.22], [0.78, 0.1], [0.53, 0.32], [0.41, 0.47], [0.46, 0.62], [0.6, 0.8], [0.68, 0.92]].map((e) => new P.THREE.Vector2(...e))).getPoints(24);
        const rr = (y) => { for (let i = 1; i < OUT.length; i++) if (y <= OUT[i].y) { const a = OUT[i - 1], b = OUT[i]; return Math.max(a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y || 1e-6), 0.01); } return 0.01; };
        const S = { c: [0, -0.35, 0], f: (x, y, z) => (y < -1 ? 9 : Math.hypot(x, z / ZS) / rr(y)) };
        const bag = (name, prof, amp, m) => {
          const N = 78, C = prof.length, P2 = [], U2 = [];
          for (let j = 0; j < C; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, [r, y] = prof[j], w = Math.cos(a * 12), q = r * (1 + amp(y) * w); P2.push(Math.sin(a) * q, y + (y > 0.7 ? (y - 0.7) * 0.22 * w : 0), Math.cos(a) * q * ZS); U2.push(i / N * 2, j / C); }
          return cloth(K, m, P2, U2, C, N + 1, false);
        };
        const amp = (y) => 0.1 * Math.pow(Math.min(Math.max((y + 0.12) / 0.5, 0), 1), 1.4), wrapN = (e) => { const G = e.geometry.attributes.normal, [R, C] = e.geometry.userData.grid; for (let j = 0; j < R; j++) { const x = j * C, y = x + C - 1, v = unit([G.getX(x) + G.getX(y), G.getY(x) + G.getY(y), G.getZ(x) + G.getZ(y)]); G.setXYZ(x, ...v); G.setXYZ(y, ...v); } e.castShadow = e.receiveShadow = true; return e; };
        wrapN(bag('out', OUT.map((e) => [e.x, e.y]), amp, silk));
        wrapN(bag('in', [[0.68, 0.92], [0.665, 0.945], [0.63, 0.94], [0.52, 0.79], [0.39, 0.62], [0.28, 0.54], [0.001, 0.53]], amp, cord));      // 안감
        both((k) => { eyeOn(K, S, k * 0.33, -0.24, 0.128, felt(K, '#8f1f3c')); cheekOn(K, S, k * 0.56, -0.4, 0.115, '#ffa9b6'); });
        mouthOn(K, S, 0, -0.35, 0.115);
        K.add(K.tube('pouch_lip', [[-1, 0.05], [-0.5, -0.09], [0, -0.13], [0.5, -0.09], [1, 0.05], [0.9, -0.8], [0.5, -1.38], [0, -1.55], [-0.5, -1.38], [-0.9, -0.8], [-1, 0.05]].map((q) => [q[0], q[1], 0, 0.1]), 26, 5), gloss(K, '#7c1a38'), 0, 0, 0, 0.115, 0.115, 0.115, false, seat(K, pin(S, 0, -0.35), 0.014));      // 붉은 비단 위에서도 보이게 입 둘레를 수놓는다
        const tint = [pale, sky, cord, jade, rose, sky, pale, cord, jade, rose], N = 30;
        for (let i = 0; i < N; i++) shell(K, tint[i % 10], S, i / N * TAU, (i + 1) / N * TAU, 2, () => -0.9, () => -0.63, 0.034);
        for (const y of [-0.615, -0.905]) K.add(K.tube('pouch_trim' + y, steps(17, (t) => { const q = up(girth(S, t * TAU, y), 0.02); return [...q.p, 0.024]; }), 36, 5), cord2, 0, 0, 0, 1, 1, 1);
        for (const y of [0.43, 0.51]) K.add(K.tube('pouch_neck' + y, steps(17, (t) => { const a = t * TAU; return [Math.sin(a) * 0.45, y, Math.cos(a) * 0.45 * ZS, 0.05]; }), 32, 7), cord, 0, 0, 0, 1, 1, 1, true);
        const tassel = K.turn('pouch_tassel', [[0, 0.02], [0.05, 0], [0.075, -0.05], [0.055, -0.1], [0.085, -0.16], [0.115, -0.34], [0.1, -0.37], [0, -0.365]], 14, 16);
        both((k) => {
          const n = k > 0 ? 'r' : 'l';
          K.add(K.tube('pouch_loop' + n, [[k * 0.42, 0.46, 0.12, 0.045], [k * 0.66, 0.66, 0.14, 0.045], [k * 0.93, 0.74, 0.08, 0.047], [k * 1.06, 0.56, 0.04, 0.047], [k * 0.9, 0.4, 0.04, 0.047], [k * 0.64, 0.42, 0.06, 0.045], [k * 0.42, 0.47, 0.05, 0.045]], 30, 8), cord, 0, 0, 0, 1, 1, 1, true);
          K.add(K.tube('pouch_hang' + n, [[k * 0.4, 0.45, 0.2, 0.042], [k * 0.62, 0.38, 0.32, 0.042], [k * 0.84, 0.16, 0.36, 0.042], [k * 0.96, -0.04, 0.36, 0.042]], 14, 8), cord, 0, 0, 0, 1, 1, 1, true);
          const kn = K.group(k * 0.5, 0.47, 0.13); K.add(K.SPH, cord2, 0, 0, 0, 0.085, 0.085, 0.08, true, kn);
          const g = K.group(k * 0.965, -0.05, 0.36); g.rotation.z = k * 0.1;
          K.add(K.SPH, jade, 0, 0, 0, 0.068, 0.055, 0.068, true, g); K.add(tassel, cord, 0, -0.02, 0, 1, 1, 1, true, g); K.add(K.RING, sky, 0, -0.12, 0, 0.06, 0.06, 0.2, false, g).rotation.x = HALF;
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.add(thread(K), cord2, Math.sin(a) * 0.1, -0.27, Math.cos(a) * 0.1, 0.011, 0.1, 0.011, false, g).rotation.set(-Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15); }
        });
        const petal = K.blob('pouch_petal', () => 1, 10, 7);
        const flower = (s, r) => {
          const g = seat(K, s, 0.004);
          for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, x = Math.cos(a), y = Math.sin(a); K.add(petal, i % 2 ? rose : pale, x * r * 0.62, y * r * 0.62, 0.004, r * 0.46, r * 0.42, 0.028, false, g).rotation.z = a; K.add(seed(K), deep, x * r * 0.5, y * r * 0.5, 0.03, r * 0.2, 0.009, 0.008, false, g).rotation.z = a; }
          K.add(petal, cord, 0, 0, 0.022, r * 0.24, r * 0.24, 0.03, false, g);
          for (const e of [[-0.5, 0.34], [2.5, 0.3], [4.1, 0.28]]) K.add(petal, jade, Math.cos(e[0]) * r * 1.15, Math.sin(e[0]) * r * 1.15, -0.004, r * 0.4, r * 0.18, 0.018, false, g).rotation.z = e[0];
        };
        flower(pin(S, 0.4, 0.06), 0.13); cloud(K, S, pin(S, -0.42, 0.05), 0.125, sky, pale);
        flower(pin(S, 0, -0.18, -1), 0.27); cloud(K, S, pin(S, -0.5, 0.03, -1), 0.135, sky, pale); cloud(K, S, pin(S, 0.56, -0.38, -1), 0.135, sky, pale); both((k) => cloud(K, S, girth(S, k * 1.75, -0.14), 0.135, sky, pale));
        stitch(K, line, loop(S, pin(S, 0, -0.18, -1), 0.4, 0.37, 26), 0.011, true);
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, silk, k * 0.88, -0.44, 0.3, 0.13, 0.2, 0.14, true).rotation.z = k * 0.62; K.tag('');
          const g = K.group(k * 0.33, -0.89, 0.6); g.rotation.y = k * 0.2;
          K.add(K.blob('pouch_shoe', (x, y, z) => 1 + 0.3 * Math.pow(Math.max(z * 0.88 + y * 0.47, 0), 9), 18, 11), rose, 0, 0, 0, 0.17, 0.11, 0.24, true, g);
          K.add(ball(K), pale, 0, 0.07, -0.05, 0.12, 0.055, 0.13, true, g); K.add(petal, jade, 0, 0.055, 0.19, 0.05, 0.035, 0.05, false, g); K.add(petal, cord, 0, 0.095, 0.2, 0.02, 0.016, 0.02, false, g);
        });
      },
    },
    {
      type: { id: 'dragon', name: '꼬마청룡', icon: '🐲', r: 4.1, weight: 0.44, pick: 1, trait: 'active', trick: '승천 연습', as: 'spin', color: '#74bff6', belly: '#fff2cf', line: '여의주 굴러간다, 잡아!', badge: '#ffd3b0' },
      parts: [{ name: '사슴뿔', a: [0.28, 0.82, 0.02], b: [0.46, 1.24, -0.08], rad: 0.13, k: 0.95, twin: true }, { name: '꼬리', a: [0.84, -0.44, -0.56], b: [1.0, 0.24, -0.62], rad: 0.17, k: 1.05 }, { name: '갈기', a: [0, 0.78, -0.2], b: [0, 0.96, -0.5], rad: 0.16, k: 0.8 }],
      skin: { bare: true, felt: true, seam: false, eye: '#2f6fd0', body: '#74bff6', belly: '#fff2cf', fluff: 0, thread: 'rgba(30,80,150,', label: [0.5, -0.06, -0.44] },
      hair: null,
      rig: { arm: [0.48, -0.14, 0.34], lift: 0.5 },
      build(K) {
        const skin = lit(felt(K, K.S.body), 1.06), light = lit(felt(K, '#b2defd'), 1.05), cream = lit(kept(K, 'felt', '#fff2cf'), 1.06), fire = lit(kept(K, 'felt', '#ff8a3a'), 1.1), ember = lit(kept(K, 'felt', '#ffc64a'), 1.08), bone = lit(kept(K, 'felt', '#ffe3a4'), 1.05);
        const way = [[1.0, 0.16, -0.62, 0.075], [0.9, -0.12, -0.74, 0.115], [0.92, -0.46, -0.56, 0.17], [0.72, -0.76, -0.14, 0.225], [0.5, -0.745, 0.38, 0.255], [0, -0.73, 0.58, 0.27], [-0.52, -0.72, 0.33, 0.28], [-0.62, -0.71, -0.24, 0.29], [-0.14, -0.66, -0.56, 0.3], [0.3, -0.5, -0.24, 0.3]];
        K.add(K.tube('dragon_coil', way, 54, 14), skin, 0, 0, 0, 1, 1, 1, true);
        const line = new P.THREE.CatmullRomCurve3(way.map((e) => new P.THREE.Vector3(e[0], e[1], e[2]))), wid = (t) => { const x = t * 9, i = Math.min(Math.floor(x), 8), f = x - i; return way[i][3] + (way[i + 1][3] - way[i][3]) * (f * f * (3 - 2 * f)); }, at = (t) => { const q = line.getPointAt(t); return [q.x, q.y, q.z]; };
        const on = (t, d) => { const q = at(t), g = at(Math.min(t + 0.01, 1)), h = at(Math.max(t - 0.01, 0)), T = unit([g[0] - h[0], g[1] - h[1], g[2] - h[2]]), e = d[0] * T[0] + d[1] * T[1] + d[2] * T[2], n = unit([0, 1, 2].map((i) => d[i] - T[i] * e)); return { p: q.map((v, i) => v + n[i] * wid(t)), n }; };
        const cs = [0.6, 0.58, 0.54], cc = [0, -0.3, -0.02], C = lump(() => 1, cs, cc);
        K.add(K.blob('dragon_chest', () => 1, 28, 18), skin, ...cc, ...cs, true);
        for (let i = 0; i < 4; i++) { const y = -0.6 + i * 0.155; shell(K, i % 2 ? cream : bone, C, -0.62, 0.62, 10, () => y, () => y + 0.175, 0.045); }
        const HR = (x, y, z) => K.boxy(2.3)(x, y, z) * (1 - 0.05 * y), hs = [0.67, 0.53, 0.55], hc = [0, 0.38, 0.1], H = lump(HR, hs, hc), ms = [0.37, 0.215, 0.27], mc = [0, 0.2, 0.62], M = lump(K.boxy(2.4), ms, mc);
        K.add(K.blob('dragon_head', HR, 34, 22), skin, ...hc, ...hs, true);
        K.add(K.blob('dragon_snout', K.boxy(2.4), 24, 15), light, ...mc, ...ms, true);
        both((k) => {
          eyeOn(K, H, k * 0.37, 0.46, 0.125, felt(K, '#2f68b0')); cheekOn(K, H, k * 0.55, 0.27, 0.1, '#ff9fb4');
          K.add(K.SPH, light, k * 0.14, 0.385, 0.76, 0.085, 0.07, 0.085, true); K.add(K.SPH, K.INK, k * 0.15, 0.385, 0.835, 0.026, 0.022, 0.018);
          strip(K, fire, H, (t) => pin(H, k * (0.2 + 0.36 * t), 0.69 + 0.055 * Math.sin(t * 3) - 0.075 * t), 10, brush(0.05, 0.7), 0.045);
          K.add(K.tube('dragon_smile' + k, steps(6, (t) => { const q = up(pin(M, k * (0.04 + 0.23 * t), 0.13 + 0.05 * t * t - 0.012), 0.004); return [...q.p, 0.014]; }), 10, 6), K.INK, 0, 0, 0, 1, 1, 1);
          K.add(K.tube('dragon_beard' + k, [[k * 0.26, 0.2, 0.78, 0.038], [k * 0.52, 0.07, 0.87, 0.036], [k * 0.8, 0.05, 0.78, 0.034], [k * 0.98, 0.18, 0.66, 0.032], [k * 0.93, 0.33, 0.61, 0.03], [k * 0.8, 0.32, 0.63, 0.028], [k * 0.8, 0.21, 0.66, 0.026]], 30, 6), ember, 0, 0, 0, 1, 1, 1, true);
          K.add(K.tube('dragon_horn' + k, [[k * 0.26, 0.76, 0.04, 0.085], [k * 0.33, 0.98, 0.0, 0.078], [k * 0.4, 1.12, -0.06, 0.07], [k * 0.42, 1.28, -0.12, 0.055]], 11, 8), bone, 0, 0, 0, 1, 1, 1, true);
          K.add(K.tube('dragon_twig' + k, [[k * 0.35, 1.02, -0.02, 0.06], [k * 0.5, 1.1, 0.0, 0.055], [k * 0.58, 1.2, -0.01, 0.045]], 6, 8), bone, 0, 0, 0, 1, 1, 1, true);
          const e = K.group(k * 0.6, 0.66, -0.04); e.rotation.set(0, -k * 0.2, -k * 1.0); K.add(cone(K), skin, 0, 0.12, 0, 0.125, 0.32, 0.08, true, e); K.add(cone(K), felt(K, '#ffc0b0'), 0, 0.105, 0.045, 0.07, 0.2, 0.04, false, e);
        });
        mouthOn(K, M, 0, 0.125, 0.085, 0.012);
        both((k) => K.add(K.HORN, K.WHITE, 0, 0, 0, 0.02, 0.05, 0.014, false, seat(K, pin(M, k * 0.12, 0.115), 0.01)).rotation.z = Math.PI);
        const tongue = (x, y, z, ry, rz, s, to) => { const g = K.group(x, y, z, to); g.rotation.set(0, ry, rz); K.add(flame(), fire, 0, 0, 0, s, s, s * 1.15, true, g); K.add(flame(), ember, 0.05 * s, -0.015, 0, s * 0.62, s * 0.62, s * 1.75, true, g); return g; };
        [[0.8, 0.0, 0.95, 0.85], [0.78, -0.22, 0.7, 1.05], [0.6, -0.4, 0.3, 1.12], [0.34, -0.46, -0.05, 1.12], [0.05, -0.46, -0.25, 1.05], [-0.22, -0.52, -0.3, 1.0], [-0.44, -0.74, 0.1, 0.8]].forEach((e, i) => tongue(0, e[0], e[1], HALF + (i % 2 ? 0.34 : -0.34), e[2], e[3]));
        both((k) => { for (const e of [[0.56, 0.44, -0.1, 0.05, 0.9], [0.57, 0.16, -0.06, -0.45, 0.85]]) { const g = K.group(0, 0, 0); g.scale.x = k; tongue(e[0], e[1], e[2], 0.3, e[3], e[4], g); } });
        const tip = way[0]; for (const e of [[0.4, 0.45, 0.95], [2.5, 0.5, 0.85], [4.5, 0.55, 0.85]]) tongue(tip[0], tip[1] + 0.08, tip[2], e[0], e[1], e[2]);
        for (let i = 0; i < 15; i++) { const t = 0.2 + i * 0.043, q = at(t), h = Math.hypot(q[0], q[2]) || 1, o = [q[0] / h, 0.55, q[2] / h], a = on(t, o); K.add(seed(K), i % 2 ? fire : ember, 0, 0, 0.0, 0.082, 0.05, 0.055, true, seat(K, a, 0)); }
        for (let i = 0; i < 26; i++) { const t = 0.215 + i * 0.0245, q = at(t), h = Math.hypot(q[0], q[2]) || 1, a = on(t, [q[0] / h, i % 2 ? -0.08 : -0.6, q[2] / h]); K.add(seed(K), light, 0, 0, 0, 0.056, 0.05, 0.014, false, seat(K, a, 0)); }
        for (const e of [[0, 0.76, 0.075], [-0.1, 0.685, 0.055], [0.1, 0.685, 0.055]]) sew(K, light, H, pin(H, e[0], e[1]), e[2], e[2] * 0.85, 0.018);
        const pearl = K.group(0, -0.27, 0.73);
        K.add(K.SPH, kept(K, 'jelly', '#fff3c4'), 0, 0, 0, 0.2, 0.2, 0.2, true, pearl); K.add(K.SPH, flat(K, '#ffffff'), -0.065, 0.085, 0.165, 0.035, 0.05, 0.012, false, pearl).rotation.set(-0.45, -0.35, -0.6);
        both((k) => {
          K.tag('arm' + k);
          K.add(K.tube('dragon_arm' + k, [[k * 0.48, -0.14, 0.34, 0.13], [k * 0.46, -0.32, 0.55, 0.115], [k * 0.24, -0.33, 0.74, 0.1]], 12, 10), skin, 0, 0, 0, 1, 1, 1, true);
          for (const j of [-1, 0, 1]) K.add(K.SPH, cream, k * (0.15 + Math.abs(j) * 0.02), -0.3 + j * 0.065, 0.835 - Math.abs(j) * 0.01, 0.05, 0.03, 0.035, true).rotation.z = k * j * 0.4;
          K.tag('');
        });
      },
    },
  ], {
    tiger: { name: '하얀 줄무호랑', to: '#f1efee', belly: '#ffffff' },
    dokkaebi: { name: '빨간 뚝딱깨비', to: '#f0645c' },
    magpie: { name: '분홍 반짝까치', to: '#ff9cbc' },
    haetae: { name: '보라 해태멍', to: '#b9a4ee' },
    songpyeon: { name: '호박 반달송편', to: '#ffcb5c' },
    crane: { name: '하늘빛 훨훨학이', to: '#a6d4fb' },
    pouch: { name: '쪽빛 복주머닝', to: '#4a70e0' },
    dragon: { name: '벚꽃 꼬마청룡', to: '#ff9fc4' },
  });
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls || !P.dollKit.sew) return;
  const { both, felt, satin, gloss, flat, jelly, kept, lit, ell, pin, sew, seat } = P.dollKit, TAU = Math.PI * 2, HALF = Math.PI / 2, Z = 20;

  const len = (v) => Math.hypot(v[0], v[1], v[2]) || 1e-6, unit = (v) => { const l = len(v); return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const steps = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0, i));
  const ease = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
  const lump = (R, s, c) => ({ R, s, c, f: (x, y, z) => { x = (x - c[0]) / s[0]; y = (y - c[1]) / s[1]; z = (z - c[2]) / s[2]; const l = Math.hypot(x, y, z) || 1e-6; return l / R(x / l, y / l, z / l); } });
  const nor = (S, p) => unit([0, 1, 2].map((i) => { const a = p.slice(), b = p.slice(); a[i] += 0.004; b[i] -= 0.004; return S.f(a[0], a[1], a[2]) - S.f(b[0], b[1], b[2]); }));
  const hit = (S, o, d) => {
    let a = 0, b = 2; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (S.f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 1) a = m; else b = m; }
    const p = [o[0] + d[0] * a, o[1] + d[1] * a, o[2] + d[2] * a]; return { p, n: nor(S, p) };
  };
  const ray = (S, x, y, z) => hit(S, S.c, unit([x, y, z]));                                     // 가운데에서 그 방향
  const girth = (S, a, y) => hit(S, [S.c[0], y, S.c[2]], [Math.sin(a), 0, Math.cos(a)]);      // 높이 y 의 둘레 (a = 0 이 앞)
  const on = (S, u) => { const r = S.R(u[0], u[1], u[2]), p = [0, 1, 2].map((i) => S.c[i] + u[i] * r * S.s[i]); return { p, n: nor(S, p) }; };      // lump 의 단위 방향 u
  const axes = (n) => { let u = [n[2], 0, -n[0]]; const l = Math.hypot(u[0], u[2]); u = l < 1e-3 ? [1, 0, 0] : u.map((v) => v / l); return [u, cross(n, u)]; };
  const near = (S, s, a, b) => { const [u, v] = axes(s.n), o = [0, 1, 2].map((i) => s.p[i] + u[i] * a + v[i] * b - s.n[i] * 0.16); return hit(S, o, s.n); };
  const loop = (S, s, w, h, n, f) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, g = f ? f(t) : 1; return near(S, s, Math.cos(t) * w * g, Math.sin(t) * h * g); });
  const up = (list, k) => list.map((s) => ({ p: s.p.map((v, i) => v + s.n[i] * k), n: s.n }));      // 자리들을 겉면에서 k 만큼 띄운다
  const maker = (K) => [Object.getPrototypeOf(Object.getPrototypeOf(K.SPH)).constructor, K.SPH.attributes.position.constructor];      // 내 방에는 PC.THREE 가 없어서 공 도형에서 얻는다
  function stitch(K, m, list, th, closed, to) {
    const N = list.length, pos = [], nrm = [], uv = [], idx = [], h = th || 0.014;
    list.forEach((s, i) => {
      const a = list[i ? i - 1 : closed ? N - 1 : 0].p, b = list[i < N - 1 ? i + 1 : closed ? 0 : i].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = len(d) / (closed || (i && i < N - 1) ? 2 : 1) * 0.31;
      const k = d[0] * s.n[0] + d[1] * s.n[1] + d[2] * s.n[2], x = unit(d.map((v, e) => v - s.n[e] * k)), y = cross(s.n, x), o = pos.length / 3;
      for (const [r, z, q] of [[1, -0.4, 0.1], [0.74, 0.72, 0.8]]) for (let j = 0; j < 8; j++) { const c = Math.cos(j / 8 * TAU), n = Math.sin(j / 8 * TAU); for (let e = 0; e < 3; e++) pos.push((s.p[e] + x[e] * c * L * r + y[e] * n * h * r + s.n[e] * z * h) * Z); nrm.push(...unit([0, 1, 2].map((e) => x[e] * c * 0.5 + y[e] * n + s.n[e] * q * 2))); uv.push(0.2 + c * 0.02, 0.2 + n * 0.02); }
      for (let e = 0; e < 3; e++) pos.push((s.p[e] + s.n[e] * h) * Z); nrm.push(...s.n); uv.push(0.2, 0.2);
      for (let j = 0; j < 8; j++) { const w = (j + 1) % 8; idx.push(o + j, o + w, o + 8 + j, o + 8 + j, o + w, o + 8 + w, o + 8 + j, o + 8 + w, o + 16); }
    });
    const [Geo, Attr] = maker(K), geo = new Geo(); geo.setAttribute('position', new Attr(pos, 3)); geo.setAttribute('normal', new Attr(nrm, 3)); geo.setAttribute('uv', new Attr(uv, 2)); geo.setIndex(idx);
    return K.add(geo, m, 0, 0, 0, 1 / Z, 1 / Z, 1 / Z, false, to);
  }

  const weld = (geo) => {      // 같은 자리에 있는 점들의 법선을 하나로 모은다(이음새가 안 보이게)
    const p = geo.attributes.position, n = geo.attributes.normal, M = new Map(), key = [];
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 4e3) + ',' + Math.round(p.getY(i) * 4e3) + ',' + Math.round(p.getZ(i) * 4e3), e = M.get(k) || M.set(k, [0, 0, 0]).get(k); key.push(e); e[0] += n.getX(i); e[1] += n.getY(i); e[2] += n.getZ(i); }
    for (let i = 0; i < p.count; i++) { const l = Math.hypot(...key[i]); if (l < 1e-5) n.setXYZ(i, 0, 1, 0); else n.setXYZ(i, key[i][0] / l, key[i][1] / l, key[i][2] / l); }
    return geo;
  };
  function mould(K, name, pts, seg, n, bend, cy, tip) {
    const geo = K.turn(name, pts, seg, n), q = geo.parameters.points, p = geo.attributes.position;
    if (!geo.userData.bent) {
      for (let i = 0; i < p.count; i++) { const a = Math.floor(i / q.length) / seg * TAU, e = q[i % q.length], v = bend(a, e.y, e.x); let x = 0, y = v[1], f = 0;
        if (tip && y > tip[0]) { const h = y - tip[0]; y = tip[0]; for (let j = 0; j < 40; j++) { f = tip[2] * Math.pow(Math.min(h * (j + 0.5) / 40 / tip[1], 1), 1.25); x += Math.sin(f) * h / 40; y += Math.cos(f) * h / 40; } }
        p.setXYZ(i, x + Math.sin(a) * v[0] * Math.cos(f), y - Math.sin(a) * v[0] * Math.sin(f), Math.cos(a) * v[0]); }
      geo.computeVertexNormals(); weld(geo); geo.userData.bent = true;
    }
    const wide = (y) => { let r = 1e-4; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], t = (y - a.y) / (b.y - a.y || 1e-6); if (t >= 0 && t <= 1) r = Math.max(r, a.x + (b.x - a.x) * t); } return r; };
    return [geo, { c: [0, cy || 0, 0], f: (x, y, z) => Math.hypot(x, z) / Math.max(bend(Math.atan2(x, z), y, wide(y))[0], 1e-4) }];
  }
  function sheet(K, m, R, C, at, mid, shadow, to) {
    const pos = [], uv = [], idx = [], c = mid || [0, 0, 0]; let vol = 0;
    for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const q = at(i, j); pos.push((q[0] - c[0]) * Z, (q[1] - c[1]) * Z, (q[2] - c[2]) * Z); uv.push(q[3] / 0.3, q[4] / 0.3); }
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const x = i * (C + 1) + j, y = x + C + 1; idx.push(x, y, x + 1, x + 1, y, y + 1); }
    for (let i = 0; i < idx.length; i += 3) { const [a, b, d] = [0, 1, 2].map((k) => pos.slice(idx[i + k] * 3, idx[i + k] * 3 + 3)), e = cross(a, b); vol += e[0] * d[0] + e[1] * d[1] + e[2] * d[2]; }
    if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    const [Geo, Attr] = maker(K), geo = new Geo();
    geo.setAttribute('position', new Attr(pos, 3)); geo.setAttribute('uv', new Attr(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); geo.userData.grid = [R + 1, C + 1];
    return K.add(weld(geo), m, c[0], c[1], c[2], 1 / Z, 1 / Z, 1 / Z, shadow, to);
  }
  const HOOD = [0, 0.14, 0.3, 0.46, 0.62, 0.76, 0.87, 0.95, 0.99, 1].map((t, i) => [t, i < 7 ? 1 : [0.92, 0.5, -0.3][i - 7]]);
  const hood = (K, m, S, end, lift, C, o = {}) => sheet(K, m, HOOD.length - 1, C, (i, j) => {
    const a = (j % C) / C * TAU, [t, k] = HOOD[i], q = end(a) * t, s = on(S, [Math.sin(a) * Math.sin(q), Math.cos(q) * (o.down ? -1 : 1), Math.cos(a) * Math.sin(q)]), y = lift * k * (o.rib ? 1 - 0.55 * Math.pow(Math.abs(Math.sin(o.rib * a / 2)), 5) : 1);
    return [...s.p.map((v, e) => v + s.n[e] * y), j / C, 1 - q / Math.PI];
  }, S.c, true, o.to);
  const BAND = [[-1, -0.4], [-0.96, 0.66], [-0.72, 1.06], [0.72, 1.06], [0.96, 0.66], [1, -0.4]];
  const wrap = (K, m, S, n, d, w, lift, o = {}) => {
    const N = o.N || 44, A = unit(n), [u, v] = axes(A), g = (o.via || []).map((e) => Math.atan2(e[0] * v[0] + e[1] * v[1] + e[2] * v[2], e[0] * u[0] + e[1] * u[1] + e[2] * u[2])), z = o.wob === undefined ? 0.02 : o.wob, h = (o.ph || 0);
    if (o.via) { const s = Math.sin(g[1] - g[0]) > 0 ? 1 : -1, turn = (a, b) => { let k = (b - a) * s; while (k < 0) k += TAU; return a + k * s; }; g[1] = turn(g[0], g[1]); g[2] = turn(g[1], g[2]); }
    const T = o.via ? [g[0], g[2]] : [0, TAU];
    return sheet(K, m, BAND.length - 1, N, (i, j) => {
      const t = T[0] + (T[1] - T[0]) * (o.via ? j / N : (j % N) / N), [e, k] = BAND[i], q = Math.min(Math.max(d + e * w * (1 + 0.14 * Math.sin(3 * t + h)) + z * Math.sin(2 * t + h * 2), -0.999), 0.999), r = Math.sqrt(1 - q * q), end = o.via && (j === 0 || j === N) ? -0.6 : 1;
      const s = on(S, [0, 1, 2].map((x) => A[x] * q + (u[x] * Math.cos(t) + v[x] * Math.sin(t)) * r)); return [...s.p.map((x, y) => x + s.n[y] * lift * (end < 0 ? end : k)), t / TAU, d * 0.3 + e * w * 0.32 + 0.5];
    }, S.c, true, o.to);
  };
  const worm = (pts, c) => { const q = steps(48, (t) => flow(pts, t)); return { c, f: (x, y, z) => { let m = 9; for (const e of q) m = Math.min(m, Math.hypot(x - e[0], y - e[1], z - e[2]) / e[3]); return m; } }; };
  const flow = (pts, t) => { const x = Math.min(Math.max(t, 0), 1) * (pts.length - 1), i = Math.min(Math.floor(x), pts.length - 2), f = x - i, g = (k) => pts[Math.min(Math.max(k, 0), pts.length - 1)]; return pts[0].map((_, e) => { const a = g(i - 1)[e], b = g(i)[e], c = g(i + 1)[e], d = g(i + 2)[e]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }); };
  const strap = (K, m, pts, side, th, N, to) => {
    const at = (t) => flow(pts, t), M = 10; N = N || 24;
    return sheet(K, m, N, M, (i, j) => {
      const t = i / N, p = at(t), a = at(Math.max(t - 0.01, 0)), b = at(Math.min(t + 0.01, 1)), T = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), k = side[0] * T[0] + side[1] * T[1] + side[2] * T[2], W = unit([0, 1, 2].map((e) => side[e] - T[e] * k)), Q = cross(T, W);
      const g = (j % M) / M * TAU, s = i === 0 || i === N ? 0.02 : 1, c = Math.cos(g), n = Math.sin(g), x = Math.sign(c) * Math.pow(Math.abs(c), 0.45) * p[3] * s, y = Math.sign(n) * Math.pow(Math.abs(n), 0.7) * th * s;
      return [...[0, 1, 2].map((e) => p[e] + W[e] * x + Q[e] * y), t * 0.3, x * 0.32 + 0.5];
    }, at(0.5).slice(0, 3), true, to);
  };

  const bright = (K, k) => ({ userData: { base: K.body(), dye: K.dye('gloss', '#ffffff').userData.dye.clone().multiplyScalar(k), kind: 'felt' } });      // 그림 입힌 몸 천을 k 배 환하게
  const hoop = (K, k) => K.turn('ghost_hoop' + k, steps(8, (t) => [1 - k * Math.cos(t * TAU), -k * Math.sin(t * TAU)]), 20);
  const swirlR = (x, y, z) => { const h = Math.acos(Math.max(-1, Math.min(1, y))); return 1.02 - 0.24 * ease(0.1, 0.7, Math.min(h, Math.PI - h)) * (1 - Math.pow(Math.abs(Math.sin((Math.atan2(x, z) + 6.6 * h) / 2)), 0.65)); };

  const snip = (K, name, f, d, b, n) => {
    const L = [], N = n || 5, last = () => L[L.length - 1], put = (x, y) => { const e = last(); if (!e || Math.hypot(e[0] - x, e[1] - y) > 1e-4) L.push([x, y]); };
    const bez = (q) => { const p = [last(), ...q]; for (let i = 1; i <= N; i++) { let r = p; const t = i / N; while (r.length > 1) r = r.slice(1).map((e, j) => [r[j][0] + (e[0] - r[j][0]) * t, r[j][1] + (e[1] - r[j][1]) * t]); put(r[0][0], r[0][1]); } };
    f({ moveTo: put, lineTo: put, quadraticCurveTo: (a, b1, c, e) => bez([[a, b1], [c, e]]), bezierCurveTo: (a, b1, c, e, g, h) => bez([[a, b1], [c, e], [g, h]]), closePath() {} });
    if (Math.hypot(L[0][0] - last()[0], L[0][1] - last()[1]) < 1e-3) L.pop();
    return K.cutout(name, L, d, b);
  };

  const eyeOn = (K, S, x, y, w, rim) => { const s = pin(S, x, y); sew(K, rim, S, s, w * 1.2, w * 1.34, 0.016); K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, w, w * 1.15, w * 0.52, false, seat(K, s, -0.008)); };
  const mouthOn = (K, S, x, y, w, out) => { const q = seat(K, pin(S, x, y), out || 0.014); K.mouth(0, 0, w, q); return q; };
  const smileOn = (K, S, x, y, w, out) => { const q = seat(K, pin(S, x, y), out || 0.004); K.add(K.ARC, K.INK, 0, 0, 0, w, w * 0.8, w * 0.7, false, q).rotation.z = Math.PI; return q; };
  const cheekOn = (K, S, x, y, w, c) => sew(K, kept(K, 'felt', c || '#ff9db0'), S, pin(S, x, y), w, w * 0.62, 0.014);
  const button = (K, S, s, w, c, to) => { const q = seat(K, s, 0.01, to); K.add(K.SPH, gloss(K, c), 0, 0, 0, w, w, w * 0.42, false, q); K.add(K.RING, gloss(K, K.tone(c, 0.72)), 0, 0, w * 0.26, w * 0.68, w * 0.68, w * 0.5, false, q); for (const k of [-1, 1]) K.add(K.SPH, K.INK, k * w * 0.24, 0, w * 0.4, w * 0.13, w * 0.13, w * 0.08, false, q); };
  const HEART = (s) => { s.moveTo(0, -0.13); s.bezierCurveTo(-0.22, 0.01, -0.15, 0.17, 0, 0.07); s.bezierCurveTo(0.15, 0.17, 0.22, 0.01, 0, -0.13); };
  const square = (n) => (t) => Math.pow(Math.pow(Math.abs(Math.cos(t)), n) + Math.pow(Math.abs(Math.sin(t)), n), -1 / n);      // 네모난 천 조각의 둘레

  Object.assign(P.EN = P.EN || {}, {
    '꼬마유령': 'Boo Ghosty', '까꿍 놀이': 'Peekaboo', '불 켜고 자도 돼요?': 'Can I sleep with the light on?',
    '호박등이': 'Pumpkino', '호박 볼링': 'Pumpkin Bowling', '신데렐라 태워 주고 왔어': 'Just dropped off Cinderella',
    '박쥐롱': 'Battie', '야간 비행': 'Night Flight', '거꾸로 있는 건 너야!': 'You\'re the one upside down!',
    '꼬마마녀': 'Witchie', '빗자루 곡예': 'Broom Stunt', '개구리 되기 싫으면 사탕': 'Candy, or you\'re a frog',
    '삐에롱': 'Clowny', '덤블링': 'Tumbling', '코 눌러 봐, 빵빵!': 'Press my nose! Honk honk',
    '돌돌미라': 'Mummsy', '붕대 감기': 'Wrap Up', '붕대 끝 좀 잡아 주세요': 'Could you hold this end?',
    '프랑켄콩': 'Frankie', '쿵짝 걸음': 'Stompy Step', '나사 하나 남았는데': 'One screw left over. Hm',
    '팝콘팡': 'Popcorny', '팡팡 점프': 'Pop Pop Jump', '영화 언제 시작해?': 'When does the movie start?',
    '분홍 꼬마유령': 'Pink Boo Ghosty', '보라 호박등이': 'Violet Pumpkino', '민트 박쥐롱': 'Mint Battie', '체리 꼬마마녀': 'Cherry Witchie',
    '포도 삐에롱': 'Grape Clowny', '하늘빛 돌돌미라': 'Sky Mummsy', '라일락 프랑켄콩': 'Lilac Frankie', '소다 팝콘팡': 'Soda Popcorny',
    '부위:덩굴': 'the vine', '부위:호박 꼭지': 'the stem', '부위:모자 끝': 'the hat tip', '부위:모자 챙': 'the hat brim', '부위:고깔모자': 'the party hat',
    '부위:붕대 끝': 'the loose wrap', '부위:빗자루': 'the broom', '부위:나사': 'the bolt', '부위:팝콘': 'the popcorn', '부위:팝콘 통': 'the bucket',
  });

  P.addDolls(8, [
    {
      type: { id: 'ghost', name: '꼬마유령', icon: '👻', r: 3.3, weight: 0.2, pick: 3, trait: 'shy', trick: '까꿍 놀이', as: 'chick', color: '#faf6ff', belly: '#b9f5dc', line: '불 켜고 자도 돼요?', badge: '#a99bea' },
      parts: [{ name: '머리 끝', a: [0.02, 0.92, 0], b: [0.34, 1.25, 0], rad: 0.17, k: 0.95 }],
      skin: { bare: true, felt: true, seam: false, eye: '#6a5ad0', body: '#fdfaff', belly: '#b9f5dc', fluff: 0, thread: 'rgba(120,110,170,', label: [0.67, -0.5, -0.6] },
      hair: null,
      rig: { arm: [0.89, -0.29, 0.42], lift: -2 },      // 이 파일의 rig: 축을 손에 두고 lift 를 음수로 해서, 들면 손끝이 위로 가고 소매가 몸 쪽을 향한다
      paint(g, D) {      // 티를 눌러 뽀얗게 하고, 밑단으로 갈수록 은은한 민트 빛
        g.globalAlpha = 0.72; g.fillStyle = '#fdfaff'; g.fillRect(0, 0, D.W, D.H); g.globalAlpha = 1;
        const q = g.createLinearGradient(0, D.H * 0.56, 0, D.H * 0.83); q.addColorStop(0, 'rgba(238,255,248,0)'); q.addColorStop(0.5, 'rgba(222,255,242,.75)'); q.addColorStop(1, 'rgba(120,236,198,.95)');
        g.fillStyle = q; g.fillRect(0, 0, D.W, D.H);
      },
      build(K) {
        const milk = bright(K, 1.1), white = lit(felt(K, K.S.body), 1.12), mint = kept(K, 'jelly', '#8ff2cd'), thread = kept(K, 'felt', '#58c9a4');
        const fold = (a) => Math.cos(8 * a + 0.8 * Math.sin(2 * a + 0.4));
        const [cloak, S] = mould(K, 'ghost_cloak', [[0, -0.72], [0.78, -0.74], [0.93, -0.95], [0.985, -0.935], [0.95, -0.76], [0.885, -0.42], [0.88, -0.08], [0.85, 0.2], [0.74, 0.5], [0.56, 0.74], [0.36, 0.89], [0.24, 1.01], [0.18, 1.14], [0.15, 1.28], [0.125, 1.42], [0.1, 1.56], [0.07, 1.68], [0, 1.74]], 72, 42, (a, y, r) => {
          const w = 1 - ease(-0.95, -0.02, y), v = 1 - ease(-0.95, -0.6, y); return [r * (1 + 0.1 * w * fold(a)), y + 0.17 * v * (0.5 - 0.5 * fold(a))];
        }, 0, [0.96, 0.78, 3.7]);
        K.add(cloak, milk, 0, 0, 0, 1, 1, 1, true);
        const [slip] = mould(K, 'ghost_slip', [[0, -1.0], [0.72, -1.0], [0.85, -0.96], [0.86, -0.86], [0.7, -0.74], [0, -0.72]], 54, 14, (a, y, r) => [r * (1 + 0.035 * Math.cos(18 * a)), y]);
        K.add(slip, mint, 0, 0, 0, 1, 1, 1, true);
        both((k) => { eyeOn(K, S, k * 0.32, 0.1, 0.137, felt(K, '#a99fd0')); cheekOn(K, S, k * 0.55, -0.08, 0.125, '#ff94b0'); });
        mouthOn(K, S, 0, -0.02, 0.105);
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, white, k * 0.8, -0.24, 0.42, 0.15, 0.22, 0.16, true).rotation.set(-0.35, 0, k * 0.75);
          if (k > 0) {
            const t = K.group(0.86, -0.42, 0.62); t.rotation.set(-0.12, 0.35, -0.28);
            const slot = (w, h, r) => (s) => { s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, -r); s.quadraticCurveTo(w - r * 1.3, 0, w, r); s.lineTo(w, h); s.lineTo(-w, h); s.lineTo(-w, r); s.quadraticCurveTo(-w + r * 1.3, 0, -w, -r); s.closePath(); };
            K.add(snip(K, 'ghost_ticket', slot(0.235, 0.13, 0.05), 0.012, 0.012), kept(K, 'felt', '#ffb84f'), 0, 0, 0, 1, 1, 1, true, t);
            K.add(snip(K, 'ghost_ticket2', slot(0.195, 0.095, 0.035), 0.022, 0.008), lit(kept(K, 'felt', '#fff0c4'), 1.08), 0, 0, 0, 1, 1, 1, false, t);
            const heart = snip(K, 'ghost_heart', HEART, 0.03, 0.02);
            for (const f of [1, -1]) { K.add(heart, kept(K, 'felt', '#ff7f98'), -0.05 * f, 0, f * 0.012, 0.42, 0.42, 0.42, false, t); for (const y of [-0.055, -0.018, 0.018, 0.055]) K.add(K.SPH, kept(K, 'felt', '#ffb84f'), 0.095 * f, y, f * 0.02, 0.008, 0.012, 0.006, false, t); }
          }
          K.tag('');
        });
        stitch(K, thread, steps(60, (t) => girth(S, t * TAU, -0.77 + 0.11 * (0.5 - 0.5 * fold(t * TAU)))).slice(0, -1), 0.013, true);
        const b = pin(S, -0.2, 0.0, -1), box = square(5);
        sew(K, kept(K, 'felt', '#ffc2d2'), S, b, 0.2, 0.2, 0.026, box); stitch(K, kept(K, 'felt', '#e0708f'), up(loop(S, b, 0.166, 0.166, 20, box), 0.024), 0.012, true);
        K.add(snip(K, 'ghost_heart2', HEART, 0.03, 0.025), kept(K, 'felt', '#ff7f98'), 0, 0, 0, 0.78, 0.78, 0.78, false, seat(K, b, 0.03));
        stitch(K, felt(K, '#c9c2e4'), steps(14, (t) => pin(S, 0, 0.84 - t * 0.6, -1)), 0.012);
      },
    },
    {
      type: { id: 'pumpkin', name: '호박등이', icon: '🎃', r: 3.7, weight: 0.34, pick: 2, trait: 'calm', trick: '호박 볼링', as: 'roll', color: '#ff9a3d', belly: '#ffd97a', line: '신데렐라 태워 주고 왔어', badge: '#cfe8b0' },
      parts: [{ name: '덩굴', a: [0.2, 0.86, 0.02], b: [0.62, 1.2, 0.04], rad: 0.17, k: 0.8 }, { name: '호박 꼭지', a: [-0.02, 0.6, 0], b: [-0.1, 1.05, 0], rad: 0.19, k: 1.05 }],
      skin: { bare: true, seam: false, eye: '#b4561c', body: '#ff9838', belly: '#ffd97a', fluff: 0.15, thread: 'rgba(160,70,10,', label: [0.62, -0.6, -0.52] },
      hair: null,
      rig: { arm: [1.1, -0.44, 0.42], lift: -2.1 },
      paint(g, D) {      // 골마다 짙은 그늘과 실땀
        const F = 0.8, w = (D.TAU - 2 * F) / 7, W = [];
        for (let i = 0; i <= 7; i++) W.push(F + i * w);
        for (const a of W) for (const off of [-1, 0, 1]) {
          const x = (0.25 + a / D.TAU + off) * D.W; if (x < -30 || x > D.W + 30) continue;
          g.fillStyle = '#d6500e'; g.globalAlpha = 0.075; for (let j = 1; j <= 10; j++) g.fillRect(x - j * 2.2, 0, j * 4.4, D.H); g.globalAlpha = 1;
        }
        const v = g.createLinearGradient(0, 0, 0, D.H * 0.7); v.addColorStop(0, 'rgba(255,240,190,.45)'); v.addColorStop(1, 'rgba(255,240,190,0)');
        g.fillStyle = v; g.fillRect(0, 0, D.W, D.H);
      },
      build(K) {
        const F = 0.8, W = (TAU - 2 * F) / 7;
        const lobe = (a) => { a = Math.abs(a); const t = a < F ? a / F : (((a - F) / W) % 1) * 2 - 1; return Math.pow(Math.max(Math.cos(t * HALF), 0), 0.55); };
        const R = (x, y, z) => { const h = Math.hypot(x, z), e = Math.min(h * 1.35, 1); return Math.pow(Math.pow(h, 2.35) + Math.pow(Math.abs(y), 2.35), -1 / 2.35) * (1 - 0.2 * e * (1 - lobe(Math.atan2(x, z)))) * (1 - (y > 0 ? 0.3 : 0.1) * Math.exp(-h * h / 0.1)); };
        const at = [[1.0, 0.86, 0.97], [0, -0.12, 0]], S = lump(R, ...at);
        K.add(K.blob('pumpkin_body', R, 84, 26), bright(K, 1.08), 0, -0.12, 0, 1.0, 0.86, 0.97, true);
        both((k) => {
          eyeOn(K, S, k * 0.31, 0.0, 0.135, felt(K, '#a8481a'));
          const c = pin(S, k * 0.53, -0.19); sew(K, kept(K, 'felt', '#ff7a4a'), S, c, 0.135, 0.095, 0.016); sew(K, flat(K, '#ffc95e'), S, c, 0.096, 0.062, 0.026);      // 등불 볼
        });
        const m = mouthOn(K, S, 0, -0.14, 0.13); K.add(K.blob('pumpkin_tooth', K.boxy(4), 14, 10), K.WHITE, 0.035, -0.022, 0.008, 0.03, 0.03, 0.014, false, m);
        const green = kept(K, 'felt', '#6cbf4c'), dark = kept(K, 'felt', '#3f8f3a'), pale = kept(K, 'felt', '#a8dc72');
        hood(K, green, S, (a) => 0.44 + 0.3 * Math.pow(Math.abs(Math.cos(3.5 * a + 0.5)), 0.8), 0.04, 63);
        const [stem] = mould(K, 'pumpkin_stem', [[0, -0.3], [0.22, -0.3], [0.17, -0.12], [0.125, 0.04], [0.12, 0.2], [0.165, 0.3], [0.13, 0.33], [0, 0.31]], 40, 18, (a, y, r) => [r * (1 + 0.13 * Math.cos(5 * a + y * 5)), y]);
        const st = K.group(-0.03, 0.74, 0); st.rotation.z = 0.2; K.add(stem, dark, 0, 0, 0, 1, 1, 1, true, st); K.add(K.SPH, pale, 0, 0.305, 0, 0.1, 0.03, 0.1, false, st);
        K.add(K.tube('pumpkin_vine', [[0.04, 0.72, 0.06, 0.06], [0.2, 0.86, 0.08, 0.056], [0.42, 0.96, 0.06, 0.052], ...steps(12, (t) => { const a = -1.35 + t * 9.2, r = 0.19 * (1 - 0.62 * t); return [0.6 + Math.cos(a) * r, 1.16 + Math.sin(a) * r, 0.05 + t * 0.05, 0.05 - t * 0.014]; })], 54, 8), green, 0, 0, 0, 1, 1, 1, true);
        const leaf = snip(K, 'pumpkin_leaf', (s) => { s.moveTo(0, 0); s.bezierCurveTo(-0.1, -0.1, -0.28, -0.04, -0.25, 0.12); s.bezierCurveTo(-0.36, 0.2, -0.28, 0.38, -0.15, 0.36); s.bezierCurveTo(-0.12, 0.48, 0.12, 0.48, 0.15, 0.36); s.bezierCurveTo(0.28, 0.38, 0.36, 0.2, 0.25, 0.12); s.bezierCurveTo(0.28, -0.04, 0.1, -0.1, 0, 0); }, 0.02, 0.022);
        const leafAt = (q, s) => { K.add(leaf, green, 0, 0, 0, s, s, s, true, q); for (const e of [[0, 0.2, 0.012, 0.16, 0], [-0.1, 0.17, 0.01, 0.1, 0.75], [0.1, 0.17, 0.01, 0.1, -0.75]]) K.add(K.SPH, pale, e[0] * s, e[1] * s, 0.032 * s, e[2] * s, e[3] * s, 0.012 * s, false, q).rotation.z = e[4]; };
        const l1 = K.group(-0.2, 0.8, 0.12); l1.rotation.set(-0.75, 0, 1.15); leafAt(l1, 1.0);
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, green, k * 0.93, -0.34, 0.42, 0.14, 0.19, 0.15, true).rotation.set(-0.25, 0, k * 0.65); K.add(hoop(K, 0.32), pale, k * 0.885, -0.22, 0.385, 0.1, 0.1, 0.1).rotation.set(-0.25, 0, k * 0.65); K.tag('');
          K.add(K.SPH, green, k * 0.34, -0.9, 0.5, 0.2, 0.115, 0.26, true); K.add(K.SPH, dark, k * 0.34, -0.955, 0.5, 0.21, 0.05, 0.27);
        });
        const way = [[0.05, 0.62], [0.2, 0.42], [0.1, 0.2], [-0.1, 0.05], [-0.18, -0.16], [-0.04, -0.34]].map((e) => pin(S, e[0], e[1], -1));
        K.add(K.tube('pumpkin_trail', way.map((s, i) => [...s.p.map((v, e) => v + s.n[e] * 0.02), 0.04 - i * 0.003]), 40, 8), green, 0, 0, 0, 1, 1, 1);
        const palm = (t) => 0.8 + 0.2 * Math.pow(Math.abs(Math.cos(2.5 * (t - HALF))), 0.7) - 0.3 * Math.exp(-Math.pow(Math.atan2(Math.sin(t + HALF), Math.cos(t + HALF)) / 0.3, 2));
        for (const [x, y, w, r] of [[0.33, 0.36, 0.19, 1.2], [-0.31, 0.0, 0.16, -1.3]]) { const s = pin(S, x, y, -1); sew(K, green, S, s, w, w, 0.045, (t) => palm(t - r)); for (const e of [-0.7, 0, 0.7]) stitch(K, pale, up(steps(4, (t) => near(S, s, Math.cos(r + HALF + e) * w * (0.75 * t - 0.05), Math.sin(r + HALF + e) * w * (0.75 * t - 0.05))), 0.045), 0.011); }
        const f = seat(K, pin(S, -0.02, -0.4, -1), 0.03); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; K.add(K.SPH, lit(kept(K, 'felt', '#ffe27a'), 1.1), Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0, 0.075, 0.075, 0.035, false, f); } K.add(K.SPH, kept(K, 'felt', '#ff8f3c'), 0, 0, 0.03, 0.055, 0.055, 0.035, false, f);
      },
    },
    {
      type: { id: 'bat', name: '박쥐롱', icon: '🦇', r: 3.3, weight: 0.22, pick: 3, trait: 'active', trick: '야간 비행', as: 'chick', color: '#a868e6', belly: '#ecd9ff', line: '거꾸로 있는 건 너야!', badge: '#ffe19a' },
      parts: [{ name: '날개', a: [0.76, 0.14, -0.1], b: [1.34, 0.36, -0.24], rad: 0.19, k: 0.95, twin: true }, { name: '날개', a: [0.8, -0.1, -0.14], b: [1.38, 0.02, -0.26], rad: 0.17, k: 0.9, twin: true }, { name: '큰 귀', a: [0.42, 0.66, 0], b: [0.62, 1.16, 0], rad: 0.18, k: 0.95, twin: true }],
      skin: { bare: true, seam: false, eye: '#c0569a', body: '#a868e6', belly: '#ecd9ff', fluff: 0.7, thread: 'rgba(80,30,120,', label: [0.6, -0.62, -0.4] },
      hair: [2100, 0.066, 0.011],
      rig: { arm: [0.74, 0.02, -0.08], lift: -0.45 },
      paint(g, D) {      // 배 쪽으로 번지는 보송한 우윳빛
        const q = D.px(0, -0.72, 0.7), r = D.sizePx(0.56); g.save(); g.translate(q[0], q[1]); g.scale(1.55, 1);
        const c = g.createRadialGradient(0, 0, 0, 0, 0, r); c.addColorStop(0, 'rgba(255,247,255,1)'); c.addColorStop(0.55, 'rgba(255,243,255,.92)'); c.addColorStop(1, 'rgba(255,240,255,0)');
        g.fillStyle = c; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
      },
      build(K) {
        const S = ell(0.86, 0.85, 0.82, 0, -0.1, 0), deep = lit(felt(K, '#9a5ae4'), 0.5), pink = kept(K, 'felt', '#ff9fcb'), web = lit(kept(K, 'felt', '#ffb0e4'), 1.12), pale = felt(K, K.S.belly);
        const b = K.add(K.HI, K.body(), 0, -0.1, 0, 0.86, 0.85, 0.82, true); b.userData.head = true;
        const s0 = pin(S, 0, -0.1); sew(K, pale, S, s0, 0.2, 0.15, 0.04, (t) => 1 - 0.16 * Math.exp(-Math.pow((((t - HALF) % TAU + 3 * Math.PI) % TAU - Math.PI) / 0.4, 2)));
        both((k) => { eyeOn(K, S, k * 0.33, 0.07, 0.14, felt(K, '#6a35ab')); cheekOn(K, S, k * 0.5, -0.13, 0.11, '#ff9cc0'); });
        K.add(K.SPH, gloss(K, '#ff7fae'), 0, 0, 0, 0.05, 0.036, 0.034, false, seat(K, pin(S, 0, -0.015), 0.045));
        const m = mouthOn(K, S, 0, -0.085, 0.105, 0.052); both((k) => { K.add(K.HORN, K.WHITE, k * 0.056, -0.022, 0.006, 0.02, 0.054, 0.014, false, m).rotation.z = Math.PI; });
        both((k) => {
          const e = K.group(k * 0.4, 0.58, -0.02); e.rotation.set(-0.06, k * 0.25, -k * 0.4);
          const ear = K.turn('bat_ear', [[0, -0.5], [0.6, -0.46], [0.92, -0.24], [0.98, -0.02], [0.8, 0.24], [0.48, 0.42], [0.2, 0.5], [0, 0.52]], 22, 16);
          K.add(ear, felt(K, K.S.body), 0, 0.3, 0, 0.31, 0.84, 0.17, true, e); K.add(ear, pink, 0, 0.27, 0.075, 0.205, 0.62, 0.125, false, e);
          K.tag('arm' + k);
          const w = K.group(k * 0.68, -0.02, -0.12); w.rotation.y = k * 0.22; w.scale.set(0.985, 1.2, 1);
          const wing = snip(K, 'bat_wing', (s) => { s.moveTo(-0.06, 0.12); s.bezierCurveTo(0.12, 0.2, 0.22, 0.42, 0.4, 0.5); s.bezierCurveTo(0.5, 0.56, 0.58, 0.5, 0.62, 0.42); s.bezierCurveTo(0.76, 0.28, 0.84, 0.02, 0.8, -0.18); s.bezierCurveTo(0.72, -0.08, 0.6, -0.08, 0.53, -0.22); s.bezierCurveTo(0.44, -0.12, 0.32, -0.16, 0.27, -0.32); s.bezierCurveTo(0.18, -0.2, 0.06, -0.22, -0.06, -0.3); s.closePath(); }, 0.035, 0.035);
          const skin = snip(K, 'bat_web', (s) => { s.moveTo(0, 0.08); s.bezierCurveTo(0.14, 0.14, 0.26, 0.36, 0.42, 0.42); s.bezierCurveTo(0.62, 0.36, 0.76, 0.12, 0.76, -0.08); s.bezierCurveTo(0.68, -0.02, 0.58, -0.02, 0.51, -0.13); s.bezierCurveTo(0.42, -0.06, 0.31, -0.1, 0.25, -0.22); s.bezierCurveTo(0.16, -0.13, 0.08, -0.15, 0, -0.2); s.closePath(); }, 0.075, 0.02);
          K.add(wing, deep, 0, 0, 0, k, 1, 1, true, w); K.add(skin, web, 0, 0, 0, k, 1, 1, false, w);
          for (const f of [1, -1]) [[[0.46, 0.44], [0.64, 0.22], [0.76, -0.1]], [[0.44, 0.44], [0.5, 0.16], [0.51, -0.14]], [[0.41, 0.44], [0.3, 0.16], [0.25, -0.22]]].forEach((q, i) => K.add(K.tube('bat_bone' + i, q.map((e, j) => [e[0], e[1], 0, 0.034 - j * 0.006]), 10, 6), deep, 0, 0, f * 0.06, k, 1, 1, false, w));
          K.add(K.SPH, pink, k * 0.45, 0.55, 0, 0.055, 0.075, 0.055, true, w);
          K.tag('');
          K.add(K.SPH, deep, k * 0.3, -0.89, 0.46, 0.17, 0.1, 0.18, true); for (const j of [-1, 0, 1]) K.add(K.SPH, deep, k * 0.3 + j * 0.105, -0.915, 0.62 - Math.abs(j) * 0.03, 0.062, 0.075, 0.09, true).rotation.y = j * 0.3;
        });
        for (const j of [-1, 0, 1]) K.add(K.HORN, felt(K, K.S.body), j * 0.09, 0.8 - Math.abs(j) * 0.02, 0.14, 0.07, 0.22 - Math.abs(j) * 0.05, 0.06, false).rotation.set(0.35, 0, -j * 0.5);
        K.add(K.SPH, deep, 0, -0.52, -0.76, 0.13, 0.12, 0.13, true);
        stitch(K, felt(K, '#7a45c2'), up(steps(5, (t) => pin(S, 0, 0.66 - t * 0.2, -1)), 0.012), 0.016);
        const t = seat(K, pin(S, 0, 0.1, -1), -0.012); t.rotateZ(-0.5);
        K.add(snip(K, 'bat_moon', (s) => { for (let i = 0; i <= 18; i++) { const a = 0.75 + (TAU - 1.5) * i / 18; s.lineTo(Math.cos(a) * 0.25, Math.sin(a) * 0.25); } s.bezierCurveTo(-0.02, -0.12, -0.02, 0.12, 0.183, 0.17); }, 0.05, 0.022), lit(kept(K, 'felt', '#ffe07a'), 1.1), 0.03, 0, 0, 1, 1, 1, true, t);
        stitch(K, kept(K, 'felt', '#d99a35'), steps(15, (e) => { const q = 1.0 + e * (TAU - 2.0); return { p: [0.03 + Math.cos(q) * 0.21, Math.sin(q) * 0.21, 0.047], n: [0, 0, 1] }; }), 0.011, false, t);
      },
    },
    {
      type: { id: 'witch', name: '꼬마마녀', icon: '🧙', r: 3.6, weight: 0.3, pick: 2, trait: 'prank', trick: '빗자루 곡예', as: 'cat', color: '#7557c8', belly: '#cdb8ff', line: '개구리 되기 싫으면 사탕', badge: '#ffe0a3' },
      parts: [{ name: '모자 끝', a: [0.2, 1.0, -0.06], b: [0.8, 1.06, -0.06], rad: 0.15, k: 0.9 }, { name: '모자 챙', a: [0.76, 0.2, 0], b: [1.08, 0.18, 0], rad: 0.13, k: 1.05, twin: true }, { name: '빗자루', a: [0.3, -0.55, -0.86], b: [0.66, -0.78, -0.9], rad: 0.18, k: 0.85 }],
      skin: { bare: true, felt: true, seam: false, eye: '#8a4fd0', body: '#7557c8', belly: '#cdb8ff', fluff: 0, thread: 'rgba(60,30,120,', label: [0.5, -0.82, -0.36] },
      hair: null,
      rig: { arm: [1.06, -0.96, 0.35], lift: -2.1 },
      build(K) {
        const hat = lit(felt(K, K.S.body), 1.08), plum = lit(felt(K, '#7253c5'), 0.8), skin = lit(kept(K, 'felt', '#ffe1cd'), 1.08), yarn = lit(felt(K, K.S.belly), 1.05), amber = kept(K, 'satin', '#ffab3f'), thread = kept(K, 'felt', '#ffc46b'), gold = kept(K, 'gloss', '#ffd257'), boot = lit(kept(K, 'felt', '#ff9f4a'), 1.05);
        const H = lump(() => 1, [0.7, 0.56, 0.62], [0, -0.22, 0.02]);
        K.add(K.blob('witch_head', () => 1, 32, 22), skin, 0, -0.22, 0.02, 0.7, 0.56, 0.62, true);
        both((k) => { eyeOn(K, H, k * 0.28, -0.24, 0.13, felt(K, '#8a6fc4')); cheekOn(K, H, k * 0.47, -0.41, 0.105, '#ff9fae'); });
        mouthOn(K, H, 0, -0.36, 0.095);
        hood(K, yarn, H, (a) => { a = Math.abs(a > Math.PI ? TAU - a : a); return 1.02 + 0.5 * ease(0.55, 0.95, a) + 0.75 * ease(1.1, 2.0, a) + 0.05 * Math.cos(13 * a); }, 0.066, 104, { rib: 26 });
        const [dress, D] = mould(K, 'witch_dress', [[0, -0.94], [0.58, -0.945], [0.7, -0.92], [0.69, -0.84], [0.58, -0.68], [0.42, -0.5], [0, -0.42]], 50, 12, (a, y, r) => [r * (1 + 0.05 * Math.cos(10 * a) * (1 - ease(-0.95, -0.6, y))), y], -0.75);
        K.add(dress, plum, 0, 0, 0, 1, 1, 1, true);
        stitch(K, thread, steps(41, (t) => girth(D, t * TAU, -0.82)).slice(0, -1), 0.016, true);
        both((k) => {
          const b = K.group(k * 0.8, -0.3, -0.02); b.rotation.z = k * 0.22;
          K.add(K.blob('witch_bunch', (x, y, z) => (1 - 0.16 * y) * (0.94 + 0.09 * Math.pow(Math.abs(Math.cos(4 * Math.atan2(x, z) + 3.2 * y)), 0.7)), 36, 14), yarn, 0, -0.26, 0, 0.25, 0.33, 0.25, true, b);
          K.add(K.SPH, yarn, k * 0.03, -0.6, 0, 0.09, 0.09, 0.09, false, b);
          const o = K.group(k * 0.05, 0.05, 0.06, b); o.rotation.y = k * 0.3;
          for (const e of [-1, 1]) K.add(K.SPH, amber, e * 0.1, 0.045, 0.1, 0.1, 0.085, 0.05, true, o).rotation.z = e * 0.5;
          K.add(K.SPH, gold, 0, 0.02, 0.13, 0.042, 0.045, 0.04, false, o); K.add(hoop(K, 0.4), amber, 0, 0, 0, 0.1, 0.1, 0.1, true, o);
          K.tag('arm' + k);
          K.add(K.SPH, plum, k * 0.56, -0.65, 0.28, 0.14, 0.19, 0.15, true).rotation.set(-0.4, 0, k * 0.95);
          K.add(hoop(K, 0.3), amber, k * 0.66, -0.72, 0.33, 0.085, 0.085, 0.085).rotation.set(-0.4, 0, k * 0.95);
          K.add(K.SPH, skin, k * 0.705, -0.755, 0.35, 0.09, 0.09, 0.09, true);
          K.tag('');
          K.add(K.SPH, boot, k * 0.25, -0.88, 0.6, 0.17, 0.115, 0.25, true); K.add(K.SPH, plum, k * 0.25, -0.96, 0.6, 0.18, 0.035, 0.26);
        });
        const [cape] = mould(K, 'witch_cape', [[0.4, -0.62], [0.58, -0.7], [0.655, -0.715], [0.66, -0.685], [0.56, -0.61], [0.4, -0.52]], 60, 0, (a, y, r) => [r * (1 + 0.045 * ease(0.5, 0.65, r) * Math.cos(12 * a)), y - 0.012 * Math.cos(12 * a)]);
        K.add(cape, yarn, 0, 0, 0, 1, 1, 1, true);
        for (const e of [-1, 1]) K.add(K.SPH, amber, e * 0.1, -0.665, 0.655, 0.105, 0.075, 0.05, true).rotation.z = e * 0.3;
        K.add(K.SPH, gold, 0, -0.665, 0.69, 0.045, 0.05, 0.04);
        const h = K.group(0, 0.155, -0.04); h.rotation.set(-0.14, 0, -0.08);
        const wave = (a, y, r) => [r * (1 - 0.06 * Math.cos(a) * Math.cos(a)), y + ease(0.55, 1.12, r) * (0.05 * Math.cos(a) - 0.05 + 0.055 * Math.cos(3 * a + 0.9))];
        const [brim] = mould(K, 'witch_brim', [[0, -0.03], [0.55, -0.035], [0.95, -0.045], [1.09, -0.04], [1.12, 0], [1.07, 0.035], [0.9, 0.04], [0.6, 0.075], [0.5, 0.12], [0, 0.12]], 48, 16, wave);
        K.add(brim, hat, 0, 0, 0, 1, 1, 1, true, h);
        stitch(K, thread, steps(57, (t) => { const a = t * TAU, v = wave(a, 0.043, 1.0); return { p: [Math.sin(a) * v[0], v[1], Math.cos(a) * v[0]], n: [0, 1, 0] }; }).slice(0, -1), 0.017, true, h);
        const cone = [[0, 0.0, 0, 0.585], [0, 0.2, 0, 0.51], [0.01, 0.36, 0, 0.42], [0.0, 0.5, 0, 0.375], [0.03, 0.66, 0, 0.3], [0.1, 0.8, 0, 0.255], [0.24, 0.95, 0, 0.19], [0.45, 1.05, 0, 0.145], [0.66, 1.02, 0.01, 0.1], [0.79, 0.88, 0.02, 0.06]], C = worm(cone, [0.0, 0.45, 0]);
        K.add(K.tube('witch_cone', cone, 28, 18), hat, 0, 0, 0, 1, 1, 1, true, h);
        K.add(K.turn('witch_band', [[0.48, 0.07], [0.575, 0.075], [0.575, 0.1], [0.545, 0.22], [0.52, 0.245], [0.44, 0.245]], 32, 8), amber, 0, 0, 0, 1, 1, 1, true, h);
        const q = K.group(0, 0.16, 0.575, h); q.rotation.x = -0.24;
        K.add(K.tube('witch_buckle', [[0, 0.1, 0], [0.09, 0.1, 0], [0.115, 0.08, 0], [0.115, -0.08, 0], [0.09, -0.1, 0], [-0.09, -0.1, 0], [-0.115, -0.08, 0], [-0.115, 0.08, 0], [-0.09, 0.1, 0], [0, 0.1, 0]].map((e) => [...e, 0.026]), 30, 6), gold, 0, 0, 0, 1, 1, 1, true, q); K.add(K.SPH, gold, 0.03, 0, 0.012, 0.075, 0.018, 0.018, false, q);
        for (const [x, y, side, c, d, w] of [[-0.17, 0.46, 1, '#8fe6cf', '#3fae95', 0.115], [0.12, 0.5, -1, '#ffb0cb', '#dd6f95', 0.12]]) { const s = pin(C, x, y, side), f = square(5); sew(K, kept(K, 'felt', c), C, s, w, w, 0.026, f, h); stitch(K, kept(K, 'felt', d), up(loop(C, s, w * 0.8, w * 0.8, 14, f), 0.025), 0.013, true, h); }
        const b = K.group(0, -0.37, -0.83); b.rotation.set(0.1, 0, 1.02);
        K.add(K.tube('witch_stick', [[0.02, 0.92, 0, 0.042], [-0.02, 0.4, 0, 0.045], [0.02, -0.1, 0, 0.045], [0, -0.4, 0, 0.045]], 20, 8), kept(K, 'felt', '#a86a44'), 0, 0, 0, 1, 1, 1, true, b);
        const [straw] = mould(K, 'witch_straw', [[0, -0.86], [0.17, -0.86], [0.205, -0.78], [0.18, -0.6], [0.11, -0.46], [0.065, -0.36], [0, -0.35]], 48, 10, (a, y, r) => [r * (1 + 0.1 * Math.cos(12 * a) * (1 - ease(-0.7, -0.4, y))), y + 0.03 * Math.cos(5 * a) * (1 - ease(-0.86, -0.7, y))]);
        K.add(straw, lit(kept(K, 'felt', '#f5c763'), 1.05), 0, 0, 0, 1, 1, 0.8, true, b); K.add(hoop(K, 0.4), amber, 0, -0.47, 0, 0.115, 0.115, 0.095, true, b);
      },
    },
    {
      type: { id: 'clown', name: '삐에롱', icon: '🤡', r: 3.7, weight: 0.32, pick: 2, trait: 'active', trick: '덤블링', as: 'roll', color: '#ffa6cb', belly: '#9fd8ff', line: '코 눌러 봐, 빵빵!', badge: '#fff0a8' },
      parts: [{ name: '고깔모자', a: [-0.16, 0.9, 0], b: [-0.34, 1.32, 0.04], rad: 0.17, k: 0.8 }, { name: '뽀글 털', a: [0.55, 0.42, -0.04], b: [0.9, 0.46, -0.04], rad: 0.25, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#4a7fd8', body: '#ffa6cb', belly: '#9fd8ff', fluff: 0, thread: 'rgba(170,80,120,', label: [0.72, -0.6, -0.36] },
      hair: null,
      rig: { arm: [0.78, -0.47, 0.27], lift: -2.1 },
      paint(g, D) { g.fillStyle = '#9fd8ff'; g.fillRect(D.W * 0.25, 0, D.W * 0.5, D.H); D.felt(g, 0, 0, D.W, D.H, D.rnd); },
      build(K) {
        const cream = lit(kept(K, 'felt', '#fff1e4'), 1.1), pink = lit(felt(K, K.S.body), 1.1), sky = lit(felt(K, K.S.belly), 1.1), lemon = lit(kept(K, 'felt', '#ffe67c'), 1.16), red = kept(K, 'gloss', '#ff5c6c'), white = lit(kept(K, 'felt', '#ffffff'), 1.1), thread = kept(K, 'felt', '#e58aa8');
        const B = ell(0.86, 0.52, 0.76, 0, -0.48, 0), H = lump(() => 1, [0.65, 0.56, 0.59], [0, 0.36, 0.02]);
        K.add(K.blob('clown_ball', () => 1, 34, 22), bright(K, 1.12), 0, -0.48, 0, 0.86, 0.52, 0.76, true);
        K.add(K.blob('clown_ball', () => 1, 34, 22), cream, 0, 0.36, 0.02, 0.65, 0.56, 0.59, true);
        both((k) => { eyeOn(K, H, k * 0.27, 0.41, 0.125, felt(K, '#8f7fb8')); cheekOn(K, H, k * 0.44, 0.23, 0.105, '#ff9fb4'); K.add(K.SPH, k > 0 ? pink : sky, 0, 0, 0, 0.07, 0.022, 0.016, false, seat(K, pin(H, k * 0.28, 0.63), 0.004)).rotation.z = -k * 0.25; });
        K.add(K.SPH, red, 0, 0, 0, 0.095, 0.09, 0.085, true, seat(K, pin(H, 0, 0.32), 0.05));
        mouthOn(K, H, 0, 0.2, 0.105, 0.018);
        both((k) => { const m = k > 0 ? pink : sky; for (const [x, y, z, s, a, b] of [[0.76, 0.42, 0.06, 0.29, 0.2, -1.35], [0.62, 0.76, -0.04, 0.23, -0.3, -0.7], [0.68, 0.1, -0.08, 0.22, 0.2, -1.9], [0.6, 0.48, -0.34, 0.25, -1.1, -0.8], [0.3, 0.3, -0.53, 0.24, -1.45, -0.3]]) { const q = K.add(K.blob('clown_curl', swirlR, 18, 16), m, k * x, y, z, s, s, s, true); q.rotation.set(a, 0, k * b); } });
        const frill = (n, r, h, c, y, ph) => { const [geo] = mould(K, n, [[r * 0.5, -0.045], [r * 0.95, -0.03], [r, 0], [r * 0.95, 0.03], [r * 0.5, 0.045]], 98, 0, (a, yy, q) => { const w = ease(r * 0.5, r, q); return [q * (1 + 0.04 * w * Math.cos(14 * a + ph)), yy + h * w * Math.sin(14 * a + ph) - 0.08 * w]; }); return K.add(geo, c, 0, y, 0.01, 1, 1, 0.94, true); };
        frill('clown_frill1', 0.84, 0.055, lemon, -0.13, 0); frill('clown_frill2', 0.69, 0.05, white, -0.05, 1.6);
        const pom = K.blob('clown_pom', (x, y, z) => 1 + 0.07 * Math.sin(9 * x + 2) * Math.sin(9 * y) * Math.sin(9 * z + 1) + 0.03 * Math.sin(17 * x) * Math.sin(17 * y + 1), 16, 12);
        for (const y of [-0.46, -0.72]) { const s = pin(B, 0, y); K.add(pom, y > -0.6 ? lemon : white, s.p[0], s.p[1], s.p[2] + 0.02, 0.1, 0.1, 0.09, true); }
        stitch(K, white, up(steps(9, (t) => pin(B, 0, -0.26 - t * 0.6)), 0.004), 0.014); stitch(K, white, up(steps(14, (t) => pin(B, 0, -0.14 - t * 0.72, -1)), 0.004), 0.016);
        both((k) => {
          const m = k > 0 ? pink : sky;
          K.tag('arm' + k);
          K.add(K.SPH, m, k * 0.8, -0.38, 0.22, 0.17, 0.25, 0.18, true).rotation.set(-0.2, 0, k * 0.7);
          K.add(hoop(K, 0.4), white, k * 0.9, -0.51, 0.25, 0.1, 0.1, 0.1, true).rotation.set(-0.2, 0, k * 0.7);
          K.add(K.SPH, cream, k * 0.96, -0.58, 0.27, 0.12, 0.12, 0.12, true);
          K.tag('');
          K.add(K.SPH, m, k * 0.38, -0.86, 0.46, 0.22, 0.135, 0.3, true); K.add(K.SPH, white, k * 0.38, -0.955, 0.47, 0.225, 0.045, 0.31); K.add(K.SPH, lemon, k * 0.38, -0.86, 0.64, 0.15, 0.115, 0.14);
          for (const z of [0.4, 0.5]) K.add(K.SPH, white, k * 0.38, -0.735 - (z - 0.4) * 0.2, z, 0.075, 0.016, 0.018).rotation.x = 0.2;
        });
        const h = K.group(-0.17, 0.84, 0.06); h.rotation.set(0.02, 0, 0.32);
        K.add(K.turn('clown_hat', [[0, -0.08], [0.27, -0.08], [0.285, -0.03], [0.2, 0.16], [0.11, 0.36], [0.03, 0.5], [0, 0.51]], 24, 9), lemon, 0, 0, 0, 1, 1, 1, true, h);
        for (const [y, r, c] of [[0.09, 0.238, pink], [0.25, 0.163, sky]]) K.add(hoop(K, 0.13), c, 0, y, 0, r, r * 1.6, r, false, h);
        K.add(hoop(K, 0.22), white, 0, -0.06, 0, 0.275, 0.275, 0.275, true, h); K.add(pom, white, 0, 0.55, 0, 0.115, 0.115, 0.115, true, h);
        const r = seat(K, pin(B, 0, -0.34, -1), 0.05);
        both((k) => { K.add(K.SPH, lemon, k * 0.17, 0.02, 0, 0.17, 0.11, 0.07, true, r).rotation.z = k * 0.3; K.add(K.SPH, lemon, k * 0.1, -0.17, 0, 0.06, 0.16, 0.035, false, r).rotation.z = k * 0.35; });
        K.add(K.SPH, white, 0, 0, 0.04, 0.065, 0.075, 0.055, true, r);
      },
    },
    {
      type: { id: 'mummy', name: '돌돌미라', icon: '🧻', r: 3.9, weight: 0.38, pick: 2, trait: 'shy', trick: '붕대 감기', as: 'spin', color: '#fff0d2', belly: '#8fe0c8', line: '붕대 끝 좀 잡아 주세요', badge: '#c9b8f5' },
      parts: [{ name: '붕대 끝', a: [0.72, 0.62, 0.2], b: [1.36, 0.72, 0.08], rad: 0.15, k: 0.85 }, { name: '팔', a: [0.72, -0.24, 0.3], b: [1.0, -0.42, 0.42], rad: 0.15, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#3f8fc8', body: '#fff9ea', belly: '#8fe0c8', fluff: 0, thread: 'rgba(150,110,60,', label: [0.66, -0.66, -0.42] },
      hair: null,
      rig: { arm: [0.92, -0.38, 0.38], lift: -1 },
      build(K) {
        const mint = kept(K, 'felt', '#79d6bb'), cloth = [lit(felt(K, K.S.body), 1.14), lit(felt(K, '#fff3d8'), 1.13), lit(felt(K, '#fffefb'), 1.14)], hem = felt(K, '#ead3a9'), gold = kept(K, 'gloss', '#ffcf52');
        const R = (x, y, z) => Math.pow(Math.pow(Math.abs(x), 2.5) + Math.pow(Math.abs(y), 2.5) + Math.pow(Math.abs(z), 2.5), -0.4) * (1 - 0.05 * y), S = lump(R, [0.83, 0.925, 0.78], [0, 0, 0]);
        K.add(K.blob('mummy_body', R, 32, 22), mint, 0, 0, 0, 0.83, 0.925, 0.78, true);
        const over = (n, d, w, via, c, lift) => { wrap(K, hem, S, n, d, w + 0.02, lift * 0.62, { via, N: 26, ph: d * 9 }); wrap(K, cloth[c], S, n, d, w, lift, { via, N: 26, ph: d * 9 }); };
        over([1, 0, 0.3], -0.24, 0.17, [[0, 0.75, 0.9], [0, 1, 0], [0, 0.15, -1]], 0, 0.034);
        over([1, 0, -0.35], 0.26, 0.17, [[0, 0.75, 0.9], [0, 1, 0], [0, 0.15, -1]], 1, 0.042);
        over([0.25, 0.1, 1], 0.06, 0.2, [[-1, 0.25, 0], [0, 1, 0], [1, 0.25, 0]], 2, 0.05);
        [[-0.93, -0.86, 0.06, 0.12, 1], [0.8, 0.56, -0.14, 0.12, 0], [-0.7, -0.62, -0.13, 0.15, 0], [-0.44, -0.36, 0.16, 0.15, 2], [0.6, 0.3, 0.1, 0.13, 1], [-0.29, 0.02, -0.08, 0.13, 1], [-0.56, 0.18, -0.02, 0.1, 0], [0.5, 0.42, -0.2, 0.1, 2], [-0.3, -0.52, 0.34, 0.085, 0]].forEach(([f, b, q, w, c], i) => {
          const p = (f - b) / 2, l = Math.hypot(q, 1, p); const o = { N: 40, ph: i * 1.7 }, h = 0.036 + i * 0.0068; wrap(K, hem, S, [-q, 1, -p], (f + b) / 2 / l, w + 0.02, h - 0.014, o); wrap(K, cloth[c], S, [-q, 1, -p], (f + b) / 2 / l, w, h, o);
        });
        both((k) => eyeOn(K, S, k * 0.29, 0.155, 0.135, kept(K, 'felt', '#3f9f86')));
        both((k) => cheekOn(K, S, k * 0.52, 0.0, 0.095, '#ff9fae')); mouthOn(K, S, 0, 0.04, 0.085);
        for (const [m, e, h] of [[hem, 0.018, 0.02], [cloth[0], 0, 0.034]]) strap(K, m, [[0.42, 0.52, 0.52, 0.1], [0.66, 0.6, 0.42, 0.115], [0.88, 0.7, 0.2, 0.12], [1.08, 0.7, 0.04, 0.12], [1.26, 0.63, 0.08, 0.125], [1.42, 0.7, 0.2, 0.135]].map((q) => [q[0], q[1], q[2], q[3] + e]), [0.05, 1, 0.25], h, 28);
        strap(K, cloth[1], [[-0.5, -0.5, -0.6, 0.075], [-0.6, -0.62, -0.72, 0.08], [-0.58, -0.78, -0.84, 0.08], [-0.66, -0.9, -0.78, 0.085]], [1, 0, -0.5], 0.022, 16);
        const limb = (x, y, z, w, h, d, n, c) => {
          const L = lump(() => 1, [w, h, d], [x, y, z]); K.add(K.SPH, cloth[c], x, y, z, w, h, d, true);
          [[-0.42, 0.26, 0.25], [0.4, 0.27, -0.1], [0.0, 0.24, -0.35]].forEach(([e, r, q], i) => { const A = [n[0], n[1] + q, n[2]], o = { N: 18, ph: i * 2 + x, wob: 0.03 }; wrap(K, hem, L, A, e, r + 0.07, 0.008 + i * 0.008, o); wrap(K, cloth[(c + i + 1) % 3], L, A, e, r, 0.016 + i * 0.008, o); });
        };
        both((k) => { K.tag('arm' + k); limb(k * 0.9, -0.36, 0.38, 0.17, 0.15, 0.17, [k * 0.5, 0.9, 0.1], 1); K.tag(''); limb(k * 0.35, -0.855, 0.52, 0.2, 0.12, 0.27, [1, k * 0.2, k * 0.15], 2); });
        const b = seat(K, pin(S, 0.0, 0.34, -1), 0.09);
        both((k) => { K.add(K.SPH, cloth[2], k * 0.18, 0.05, 0, 0.17, 0.1, 0.06, true, b).rotation.z = k * 0.35; strap(K, cloth[0], [[k * 0.03, -0.02, 0.01, 0.05], [k * 0.12, -0.16, 0.03, 0.06], [k * 0.12, -0.3, -0.0, 0.065]], [1, k * 0.3, 0], 0.02, 10, b); });
        K.add(K.SPH, cloth[1], 0, 0, 0.03, 0.075, 0.085, 0.06, true, b);
        const g = seat(K, pin(S, 0.2, -0.3, -1), 0.085); g.rotateZ(0.35);
        K.add(K.tube('mummy_pin', [[-0.15, -0.035, 0, 0.014], [0.02, -0.035, 0, 0.014], [0.14, -0.035, 0, 0.014], [0.185, 0, 0, 0.014], [0.14, 0.035, 0, 0.014], [0, 0.035, 0, 0.014], [-0.15, 0.03, 0, 0.014]], 34, 6), gold, 0, 0, 0, 1, 1, 1, false, g); K.add(K.SPH, gold, -0.17, 0, 0, 0.045, 0.06, 0.03, false, g);
      },
    },
    {
      type: { id: 'franken', name: '프랑켄콩', icon: '🧟', r: 4.3, weight: 0.5, pick: 1, trait: 'calm', trick: '쿵짝 걸음', as: 'waddle', color: '#a4e6b4', belly: '#5f86dd', line: '나사 하나 남았는데', badge: '#ffd3a8' },
      parts: [{ name: '나사', a: [0.82, 0.12, 0], b: [1.2, 0.12, 0], rad: 0.16, k: 1.05, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#4f8f3f', body: '#a4e6b4', belly: '#5f86dd', fluff: 0, thread: 'rgba(40,110,70,', label: [0.6, -0.55, -0.74] },
      hair: null,
      rig: { arm: [1.14, -0.71, 0.37], lift: -2.1 },
      build(K) {
        const skin = lit(felt(K, K.S.body), 1.08), deep = felt(K, '#5fb583'), black = lit(felt(K, '#443e5c'), 1.05), denim = kept(K, 'felt', '#5f86dd'), navy = kept(K, 'felt', '#4163b8'), lemon = kept(K, 'felt', '#ffd766'), shirt = lit(kept(K, 'felt', '#fff3dc'), 1.05), coral = kept(K, 'felt', '#ff8b62'), steel = kept(K, 'gloss', '#c3cbe6'), steel2 = kept(K, 'gloss', '#8f9bc4');
        const R = K.boxy(4.4), S = lump(R, [0.85, 0.92, 0.76], [0, -0.04, 0]);
        K.add(K.blob('franken_body', R, 36, 24), skin, 0, -0.04, 0, 0.85, 0.92, 0.76, true);
        const wrapA = (a) => Math.abs(a > Math.PI ? a - TAU : a), saw = (x) => Math.abs((((x % 1) + 1) % 1) * 2 - 1);
        hood(K, black, S, (a) => { const b = wrapA(a); return 0.9 + 0.27 * ease(0.7, 1.0, b) + 0.05 * ease(1.6, 2.4, b) + 0.12 * Math.pow(saw(b < 0.9 ? a * 3.1 + 0.5 : a * 2.55), 1.1); }, 0.06, 120);
        both((k) => { eyeOn(K, S, k * 0.34, 0.07, 0.128, felt(K, '#4c9468')); cheekOn(K, S, k * 0.58, -0.12, 0.115, '#ff9fa6'); K.add(K.SPH, black, 0, 0, 0, 0.09, 0.03, 0.024, false, seat(K, pin(S, k * 0.34, 0.265), 0.004)).rotation.z = -k * 0.22; });
        const m = smileOn(K, S, 0, -0.05, 0.115, 0.006); K.add(K.blob('franken_tooth', K.boxy(4), 12, 10), K.WHITE, 0.05, -0.075, 0.004, 0.034, 0.036, 0.016, false, m);
        const way = (t) => pin(S, 0.02 + 0.66 * t, 0.44 - 0.1 * t + 0.035 * Math.sin(t * 7));
        K.add(K.tube('franken_scar', steps(9, way).map((s) => [...s.p, 0.026]), 30, 6), deep, 0, 0, 0, 1, 1, 1);
        for (const t of [0.06, 0.24, 0.42, 0.6, 0.78, 0.95]) { const s = way(t); stitch(K, black, up([near(S, s, -0.02, 0.085), near(S, s, 0.02, -0.085)], 0.022).map((e, i, l) => ({ p: l[0].p.map((v, j) => v + (l[1].p[j] - v) * (i ? 0.75 : 0.25)), n: e.n })), 0.02); }
        both((k) => {
          const q = K.group(k * 0.83, 0.12, 0); q.rotation.z = -k * HALF;
          K.add(K.turn('franken_nut', [[0, -0.02], [0.17, -0.02], [0.185, 0.015], [0.17, 0.05], [0, 0.05]], 24), steel2, 0, 0, 0, 1, 1, 1, true, q);
          K.add(K.CYL, steel2, 0, 0.14, 0, 0.075, 0.2, 0.075, true, q); for (const y of [0.09, 0.14, 0.19]) K.add(hoop(K, 0.2), steel, 0, y, 0, 0.078, 0.078, 0.078, false, q);
          K.add(K.turn('franken_bolt', [[0, -0.07], [0.13, -0.07], [0.165, -0.035], [0.165, 0.035], [0.13, 0.075], [0, 0.095]], 24, 14), steel, 0, 0.3, 0, 1, 1, 1, true, q); K.add(K.SPH, steel2, 0, 0.39, 0, 0.1, 0.012, 0.024, false, q);
        });
        const open = (a, x, y, lo, hi) => { const b = wrapA(a); return lo + (hi - lo) * ease(x, y, b); };
        hood(K, shirt, S, () => 1.24, 0.022, 48, { down: true });
        const edge = (a) => open(a, 0.26, 0.4, 0.62, 1.3); hood(K, denim, S, edge, 0.062, 84, { down: true });
        const lip = (a) => { const q = edge(a) - 0.03, s = on(S, [Math.sin(a) * Math.sin(q), -Math.cos(q), Math.cos(a) * Math.sin(q)]); return { p: s.p.map((v, i) => v + s.n[i] * 0.06), n: s.n }; };
        K.add(K.tube('franken_collar', steps(29, (t) => { const s = lip(0.4 + t * (TAU - 0.8)); return [...s.p, 0.055]; }), 44, 7), navy, 0, 0, 0, 1, 1, 1, true);
        stitch(K, lemon, steps(46, (t) => { const a = 0.46 + t * (TAU - 0.92), q = 0.98, s = on(S, [Math.sin(a) * Math.sin(q), -Math.cos(q), Math.cos(a) * Math.sin(q)]); return { p: s.p.map((v, i) => v + s.n[i] * 0.064), n: s.n }; }), 0.014);
        both((k) => { for (const y of [-0.5, -0.68]) button(K, S, up([pin(S, k * 0.35, y)], 0.052)[0], 0.05, '#ffd257'); });
        for (const y of [-0.44, -0.58, -0.72]) sew(K, coral, S, pin(S, 0, y), 0.24, 0.03, 0.032, square(4));      // 셔츠의 가로 줄무늬
        both((k) => sew(K, navy, S, pin(S, k * 0.38, -0.36), 0.1, 0.13, 0.086, (t) => 1 - 0.35 * Math.pow(Math.abs(Math.sin(t - (k > 0 ? 0.9 : HALF * 2 - 0.9))), 2)));      // 접힌 깃
        const box = square(5), plaid = (s, w) => { sew(K, coral, S, s, w, w, 0.088, box); for (const e of [-0.42, 0.42]) { stitch(K, lemon, up(steps(5, (t) => near(S, s, e * w, (t - 0.5) * 1.5 * w)), 0.088), 0.012); stitch(K, lemon, up(steps(5, (t) => near(S, s, (t - 0.5) * 1.5 * w, e * w)), 0.09), 0.012); } stitch(K, navy, up(loop(S, s, w * 1.02, w * 1.02, 16, box), 0.075), 0.014, true); };
        plaid(pin(S, 0.6, -0.6), 0.115); plaid(pin(S, -0.24, -0.56, -1), 0.17);
        stitch(K, lemon, up(steps(9, (t) => pin(S, 0.12, -0.36 - t * 0.42, -1)), 0.064), 0.014);
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, denim, k * 0.94, -0.42, 0.3, 0.16, 0.24, 0.17, true).rotation.set(-0.3, 0, k * 0.5);
          K.add(hoop(K, 0.35), navy, k * 1.0, -0.56, 0.345, 0.105, 0.105, 0.105, true).rotation.set(-0.3, 0, k * 0.5);
          K.add(K.SPH, skin, k * 1.03, -0.64, 0.37, 0.125, 0.125, 0.125, true);
          K.tag('');
          const boot = K.blob('franken_boot', K.boxy(3.2), 22, 14); K.add(boot, black, k * 0.36, -0.87, 0.42, 0.25, 0.13, 0.4, true); K.add(boot, coral, k * 0.36, -0.965, 0.42, 0.265, 0.04, 0.415, true);
        });
      },
    },
    {
      type: { id: 'popcorn', name: '팝콘팡', icon: '🍿', r: 3.6, weight: 0.28, pick: 2, trait: 'active', trick: '팡팡 점프', as: 'frog', color: '#ff6b72', belly: '#fff1c4', line: '영화 언제 시작해?', badge: '#a9ddf7' },
      parts: [{ name: '팝콘', a: [0.05, 0.9, 0], b: [0.14, 1.26, 0.02], rad: 0.2, k: 0.9 }, { name: '팝콘 통', a: [0.66, 0.24, 0.3], b: [0.98, 0.3, 0.3], rad: 0.15, k: 1.05, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#c0522f', body: '#ff656c', belly: '#fff1c4', fluff: 0, thread: 'rgba(170,40,50,', label: [0.6, -0.66, -0.62] },
      hair: null,
      rig: { arm: [1.24, -0.54, 0.44], lift: -2.1 },
      paint(g, D) {      // 세로 줄무늬(앞 한가운데가 흰 줄)
        g.globalAlpha = 0.65; g.fillStyle = '#ff656c'; g.fillRect(0, 0, D.W, D.H); g.globalAlpha = 1;
        g.fillStyle = '#fffaf0'; for (let i = 0; i <= 8; i++) g.fillRect((i - 0.25) / 8 * D.W, 0, D.W / 16, D.H);
        g.fillRect(0, D.H * 0.115, D.W, D.H * 0.035);
      },
      build(K) {
        const red = lit(felt(K, K.S.body), 1.05), cream = lit(kept(K, 'felt', '#fff8e8'), 1.1), corn = [lit(kept(K, 'felt', '#fffaf0'), 1.16), lit(kept(K, 'felt', '#fff2cc'), 1.18), lit(kept(K, 'felt', '#ffe9a4'), 1.18)], hull = kept(K, 'felt', '#e2963f');
        const sq = square(4.2);
        const [tub, S] = mould(K, 'popcorn_tub', [[0, -0.97], [0.58, -0.97], [0.62, -0.93], [0.66, -0.7], [0.75, -0.2], [0.83, 0.24], [0.86, 0.3], [0.8, 0.32], [0.74, 0.24], [0, 0.2]], 80, 15, (a, y, r) => [r * (1 + (sq(a) - 1) * 1), y + 0.05 * ease(0.1, 0.28, y) * ease(0.6, 0.78, r) * Math.cos(16 * a)], -0.3);
        K.add(tub, bright(K, 1.06), 0, 0, 0, 1, 1, 1, true);
        const s0 = pin(S, 0, -0.27), pad = square(2.8);
        sew(K, cream, S, s0, 0.6, 0.34, 0.03, pad); stitch(K, red, up(loop(S, s0, 0.555, 0.3, 40, pad), 0.028), 0.013, true);
        const F = { c: S.c, f: (x, y, z) => S.f(x, y, z - 0.03) };
        both((k) => { eyeOn(K, F, k * 0.29, -0.2, 0.13, kept(K, 'felt', '#b98a5a')); cheekOn(K, F, k * 0.46, -0.38, 0.095, '#ff9fae'); });
        mouthOn(K, F, 0, -0.3, 0.1);
        const puff = (D) => (x, y, z) => { let s = 0; for (const [d, r] of D) { const c = (x * d[0] + y * d[1] + z * d[2]) * 0.46, t = c + Math.sqrt(Math.max(r * r - 0.2116 + c * c, 0.0001)); s += Math.pow(t, 14); } return Math.pow(s, 1 / 14); };      // 공 여럿을 겹친 겉면
        const lobes = (L) => puff(L.map((e) => [unit(e), e[3]])), pop = [K.blob('popcorn_pop1', lobes([[0, 1, 0.1, 0.56], [0.95, 0.15, 0.4, 0.52], [-0.8, 0.3, 0.6, 0.55], [0.15, 0.1, -1, 0.53], [-0.7, -0.5, -0.5, 0.5], [0.2, -0.8, 0.55, 0.5]]), 20, 14), K.blob('popcorn_pop2', lobes([[0.6, 0.8, 0.2, 0.54], [-0.6, 0.75, 0.15, 0.55], [0, 0.1, 1, 0.56], [0.95, -0.2, -0.35, 0.51], [-0.95, -0.25, -0.2, 0.53], [0, 0.1, -1, 0.54], [0.1, -1, 0.1, 0.5]]), 20, 14)];
        const mid = K.add(pop[0], corn[1], 0, 0.3, 0, 0.8, 0.8, 0.52, true); mid.rotation.x = -HALF;
        const put = (i, x, y, z, s, to) => { const p = K.add(pop[i % 2], corn[[0, 1, 0, 2, 0, 1][i % 6]], x, y, z, s, s, s, true, to); p.rotation.set(i * 1.3, i * 2.1, i * 0.7);
          if (i % 3 !== 1 && !to) { const d = unit([x, (y - 0.3) * 0.9, z]), h = K.add(K.SPH, hull, x + d[0] * s * 0.74, y + d[1] * s * 0.74, z + d[2] * s * 0.74, 0.055, 0.045, 0.055); h.rotation.set(i, i * 2, 0); } };      // 군데군데 갈색 껍질
        const heap = [[-0.6, 0.4, 0.62, 0.27], [-0.05, 0.42, 0.74, 0.29], [0.55, 0.42, 0.64, 0.28], [0.76, 0.44, 0.08, 0.28], [0.6, 0.42, -0.56, 0.28], [0.02, 0.44, -0.74, 0.29], [-0.58, 0.42, -0.58, 0.28], [-0.77, 0.45, 0.04, 0.28], [-0.34, 0.66, 0.44, 0.3], [0.27, 0.67, 0.48, 0.3], [0.5, 0.68, -0.08, 0.3], [0.1, 0.67, -0.47, 0.3], [-0.47, 0.67, -0.14, 0.3], [0.0, 0.88, 0.05, 0.31]];
        heap.forEach((e, i) => put(i, ...e)); put(3, 0.13, 1.19, 0.04, 0.2);
        const c = seat(K, pin(F, 0.5, -0.29), 0.03); put(1, 0, 0, 0, 0.09, c); K.add(K.SPH, hull, 0.01, -0.01, 0.075, 0.02, 0.016, 0.016, false, c);
        put(5, -0.8, 0.2, 0.66, 0.17); put(4, 0.78, 0.1, -0.74, 0.16);
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, red, k * 0.84, -0.22, 0.38, 0.13, 0.16, 0.14, true).rotation.set(-0.35, 0, k * 0.75); K.add(K.SPH, cream, k * 0.93, -0.35, 0.44, 0.135, 0.15, 0.14, true).rotation.set(-0.35, 0, k * 0.65); K.add(hoop(K, 0.3), corn[2], k * 0.88, -0.28, 0.41, 0.115, 0.115, 0.115, true).rotation.set(-0.35, 0, k * 0.75);
          K.tag('');
          K.add(K.SPH, red, k * 0.3, -0.91, 0.56, 0.19, 0.09, 0.24, true); K.add(K.SPH, cream, k * 0.3, -0.965, 0.56, 0.2, 0.035, 0.25);
        });
        const b = pin(S, 0, -0.3, -1); sew(K, cream, S, b, 0.32, 0.32, 0.03); stitch(K, red, up(loop(S, b, 0.275, 0.275, 22), 0.028), 0.013, true);
        const q = seat(K, b, 0.04); K.add(pop[0], corn[2], 0, 0.02, 0, 0.17, 0.17, 0.07, true, q); K.add(K.SPH, hull, 0.02, -0.03, 0.055, 0.03, 0.024, 0.02, false, q);
      },
    },
  ], {
    ghost: { name: '분홍 꼬마유령', to: '#ffb6d2' },
    pumpkin: { name: '보라 호박등이', to: '#ab86f2' },
    bat: { name: '민트 박쥐롱', to: '#6fd9bd' },
    witch: { name: '체리 꼬마마녀', to: '#e4567f', belly: '#ffc6d9' },
    clown: { name: '포도 삐에롱', to: '#b492f5', belly: '#a5ebc6' },
    mummy: { name: '하늘빛 돌돌미라', to: '#a6d2ff' },
    franken: { name: '라일락 프랑켄콩', to: '#cdb2fb' },
    popcorn: { name: '소다 팝콘팡', to: '#4ba6f5' },
  });
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls) return;
  const { both } = P.dollKit, TAU = Math.PI * 2, HALF = Math.PI / 2;

  const felt = (K, c) => K.dye('felt', c), satin = (K, c) => K.dye('satin', c), gloss = (K, c) => K.dye('gloss', c), flat = (K, c) => K.dye('flat', c), jelly = (K, c) => K.dye('jelly', c);
  const kept = (K, kind, c) => ({ userData: { base: K.dye(kind, c).userData.base, dye: K.dye('gloss', c).userData.dye.clone().multiplyScalar(kind === 'felt' ? 1.2 : 1), kind } });

  const lit = (m, k) => ({ userData: { base: m.userData.base, dye: m.userData.dye.clone().multiplyScalar(k), kind: m.userData.kind } });
  const BIG = new Map(), Z = 20;
  const clean = (K, geo, m, x, y, z, sx, sy, sz, shadow, to) => { if (!BIG.has(geo)) BIG.set(geo, geo.clone().scale(Z, Z, Z)); return K.add(BIG.get(geo), m, x, y, z, sx / Z, sy / Z, sz / Z, shadow, to); };

  const ell = (a, b, c, x, y, z) => ({ c: [x, y, z], f: (u, v, w) => Math.hypot((u - x) / a, (v - y) / b, (w - z) / c) });
  const lump = (R, s, c) => ({ c, f: (x, y, z) => { x = (x - c[0]) / s[0]; y = (y - c[1]) / s[1]; z = (z - c[2]) / s[2]; const l = Math.hypot(x, y, z) || 1e-6; return l / R(x / l, y / l, z / l); } });
  const lathe = (geo) => {
    const q = geo.parameters.points;
    return { c: [0, 0, 0], f: (x, y, z) => { let r = 1e-4; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], t = (y - a.y) / (b.y - a.y || 1e-6); if (t >= 0 && t <= 1) r = Math.max(r, a.x + (b.x - a.x) * t); } return Math.hypot(x, z) / r; } };
  };
  const nor = (S, p) => {
    const e = 0.004, n = [0, 1, 2].map((i) => { const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; return S.f(a[0], a[1], a[2]) - S.f(b[0], b[1], b[2]); }), l = Math.hypot(n[0], n[1], n[2]) || 1;
    return n.map((v) => v / l);
  };
  const hit = (S, o, d) => {          // o(안쪽)에서 d 쪽으로 나가 겉면을 만나는 자리
    let a = 0, b = 2; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (S.f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 1) a = m; else b = m; }
    const p = [o[0] + d[0] * a, o[1] + d[1] * a, o[2] + d[2] * a]; return { p, n: nor(S, p) };
  };
  const pin = (S, x, y, side) => hit(S, [x, y, S.c[2]], [0, 0, side || 1]);                                  // 앞(1)·뒤(-1)에서 본 (x, y)
  const ray = (S, x, y, z) => { const l = Math.hypot(x, y, z); return hit(S, S.c, [x / l, y / l, z / l]); };      // 가운데에서 그 방향
  const girth = (S, a, y) => hit(S, [S.c[0], y, S.c[2]], [Math.sin(a), 0, Math.cos(a)]);                      // 높이 y 의 둘레 (a = 0 이 앞)
  const seat = (K, s, out, to) => { const o = out || 0, q = K.group(s.p[0] + s.n[0] * o, s.p[1] + s.n[1] * o, s.p[2] + s.n[2] * o, to); q.rotation.order = 'YXZ'; q.rotation.set(-Math.asin(Math.max(-1, Math.min(1, s.n[1]))), Math.atan2(s.n[0], s.n[2]), 0); return q; };
  const axes = (n) => { let u = [n[2], 0, -n[0]]; const l = Math.hypot(u[0], u[2]); u = l < 1e-3 ? [1, 0, 0] : u.map((v) => v / l); return [u, [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]]; };
  const near = (S, s, a, b) => { const [u, v] = axes(s.n), o = [0, 1, 2].map((i) => s.p[i] + u[i] * a + v[i] * b - s.n[i] * 0.16); return hit(S, o, s.n); };
  function sew(K, m, S, s, w, h, lift, shape, to) {
    const N = Math.max(w, h) < 0.07 ? 12 : Math.max(w, h) > 0.2 ? 30 : 20, R = [[0, 1], [0.55, 0.98], [0.84, 0.8], [0.97, 0.3], [1, -0.35]], pos = [], uv = [], idx = [];
    R.forEach(([r, k], i) => { for (let j = 0; j <= N; j++) {
      const t = j / N * TAU, g = r * (shape ? shape(t) : 1), a = Math.cos(t) * g * w, b = Math.sin(t) * g * h, q = near(S, s, a, b);
      pos.push(...q.p.map((v, e) => (v + q.n[e] * lift * k) * Z)); uv.push((a * 0.16 + 0.5) / 0.3, (b * 0.32 + 0.5) / 0.3);
      if (i && j < N) { const x = (i - 1) * (N + 1) + j, y = x + N + 1; if (i > 1) idx.push(x, y, x + 1); idx.push(x + 1, y, y + 1); }
    } });
    const Geo = Object.getPrototypeOf(Object.getPrototypeOf(K.SPH)).constructor, Attr = K.SPH.attributes.position.constructor;
    const geo = new Geo(); geo.setAttribute('position', new Attr(pos, 3)); geo.setAttribute('uv', new Attr(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); geo.userData.grid = [R.length, N + 1];      // 멀리서 쓰는 가벼운 모양(dolls_moon.js 의 thinner)을 위한 줄 수
    const G = geo.attributes.normal;      // 이음새(0도와 360도)의 법선을 맞춘다
    for (let i = 0; i < R.length; i++) { const x = i * (N + 1), y = x + N, v = [G.getX(x) + G.getX(y), G.getY(x) + G.getY(y), G.getZ(x) + G.getZ(y)], l = Math.hypot(v[0], v[1], v[2]) || 1; G.setXYZ(x, v[0] / l, v[1] / l, v[2] / l); G.setXYZ(y, v[0] / l, v[1] / l, v[2] / l); }
    for (let j = 0; j <= N; j++) G.setXYZ(j, s.n[0], s.n[1], s.n[2]);
    return K.add(geo, m, 0, 0, 0, 1 / Z, 1 / Z, 1 / Z, false, to);
  }
  const stitch = (K, m, list, th, closed, to) => list.forEach((s, i) => {
    const N = list.length, a = list[i ? i - 1 : closed ? N - 1 : 0].p, b = list[i < N - 1 ? i + 1 : closed ? 0 : i].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], gap = Math.hypot(d[0], d[1], d[2]) / (closed || (i && i < N - 1) ? 2 : 1);
    const e = K.add(K.SPH, m, s.p[0], s.p[1], s.p[2], gap * 0.3, th || 0.014, th || 0.014, false, to), V = e.position.constructor, x = new V(...d), z = new V(...s.n);
    x.addScaledVector(z, -x.dot(z)).normalize(); e.quaternion.setFromRotationMatrix(new e.matrix.constructor().makeBasis(x, new V().crossVectors(z, x), z));
  });
  const loop = (S, s, w, h, n) => Array.from({ length: n }, (_, i) => near(S, s, Math.cos(i / n * TAU) * w, Math.sin(i / n * TAU) * h));
  const steps = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0));

  const eyeOn = (K, S, x, y, w, rim) => { const s = pin(S, x, y); sew(K, rim, S, s, w * 1.2, w * 1.34, 0.016); K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, w, w * 1.15, w * 0.52, false, seat(K, s, -0.008)); };
  const mouthOn = (K, S, x, y, w, out) => K.mouth(0, 0, w, seat(K, pin(S, x, y), out || 0.014));
  const cheekOn = (K, S, x, y, w, c) => sew(K, kept(K, 'felt', c || '#ff9db0'), S, pin(S, x, y), w || 0.11, (w || 0.11) * 0.62, 0.014);
  const arms = (K, m, x, y, z, w, h, tilt) => both((k) => { K.tag('arm' + k); K.add(K.SPH, m, k * x, y, z, w, h, w * 1.05, true).rotation.z = k * tilt; K.tag(''); });

  const capR = (x, y, z) => (y < 0 ? 1 / Math.sqrt(1 + 1.9 * y * y) : 1);                                      // 버섯갓: 아래가 납작한 반구
  const cloudR = (x, y, z) => {                                                                              // 구름 방석: 둘레가 뭉게뭉게 일곱 번 부푼 도톰한 쿠션
    const h = Math.hypot(x, z), w = Math.min(h * 1.25, 1);
    return Math.pow(Math.pow(h, 2.7) + Math.pow(Math.abs(y), 2.7), -1 / 2.7) * (1 + w * (0.2 * Math.pow(Math.abs(Math.cos(3.5 * Math.atan2(x, z))), 0.7) - 0.17));
  };

  Object.assign(P.dollKit, { felt, satin, gloss, flat, jelly, kept, lit, ell, pin, sew, seat });      // dolls_secret.js 가 같이 쓴다
  P.addDolls(5, [
    {
      type: { id: 'alien', name: '외계콩', icon: '👽', r: 3.6, weight: 0.3, pick: 2, trait: 'prank', trick: '삐용 인사', as: 'chick', color: '#8ff0c4', belly: '#e8fff4', line: '지구인은 눈이 둘뿐이야?', badge: '#d9c8ff' },
      parts: [{ name: '더듬이', a: [0.33, 0.8, 0], b: [0.6, 1.3, 0.04], rad: 0.15, k: 0.7, twin: true }, { name: '머리 끝', a: [0.62, 0.26, 0], b: [0.9, 0.24, 0], rad: 0.19, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#2f9c86', body: '#8ff0c4', belly: '#e8fff4', fluff: 0, thread: 'rgba(30,120,95,', label: [0.47, -0.62, -0.18] },
      hair: null,
      rig: { arm: [0.68, -0.55, 0.14], lift: -1.1 },      // lift 가 음수: 손끝이 위로 가게 든다
      paint(g, D) {      // 갓 아랫면은 밝은 천
        g.fillStyle = '#e8fff4'; g.beginPath(); g.moveTo(0, D.H);
        for (let x = 0; x <= D.W; x += 4) g.lineTo(x, D.H * (0.665 + 0.012 * Math.abs(Math.sin(x / D.W * TAU * 7))));
        g.lineTo(D.W, D.H); g.fill();
      },
      build(K) {
        const skin = felt(K, K.S.body), deep = felt(K, '#5fd3a5'), silver = lit(satin(K, '#e6ecfd'), 1.12), lilac = satin(K, '#b39df6'), pink = jelly(K, '#ff8fc4'), sun = jelly(K, '#ffd655');
        K.add(K.blob('alien_cap', capR, 48, 32), K.body(), 0, 0.25, 0, 1.06, 0.68, 0.92, true);
        const H = lump(capR, [1.06, 0.68, 0.92], [0, 0.25, 0]), rim = felt(K, '#2f8f72');
        for (const e of [[0.62, 0.7, 0.42, 0.16], [-0.5, 0.86, 0.3, 0.12], [-0.86, 0.55, 0.05, 0.17], [0.1, 0.9, -0.3, 0.2], [0.85, 0.5, -0.5, 0.14], [-0.5, 0.6, -0.72, 0.18], [0.35, 0.42, -0.95, 0.13], [-0.2, 0.2, -1, 0.09]]) sew(K, deep, H, ray(H, e[0], e[1], e[2]), e[3], e[3], 0.02);
        eyeOn(K, H, 0, 0.36, 0.165, rim); both((k) => { eyeOn(K, H, k * 0.42, 0.31, 0.125, rim); cheekOn(K, H, k * 0.66, 0.16, 0.115); });
        mouthOn(K, H, 0, 0.15, 0.085);
        K.add(K.PEAR, silver, 0, -0.55, 0, 0.55, 0.42, 0.5, true);
        const B = ell(0.55, 0.42, 0.5, 0, -0.55, 0);
        K.add(K.ring(0.2), lilac, 0, -0.22, 0, 0.43, 0.41, 0.43, true).rotation.x = HALF;
        sew(K, pink, B, pin(B, 0, -0.46), 0.095, 0.095, 0.045); both((k) => sew(K, sun, B, pin(B, k * 0.19, -0.5), 0.045, 0.045, 0.03));
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, silver, k * 0.6, -0.47, 0.13, 0.14, 0.24, 0.15, true).rotation.z = k * 0.75;
          K.add(K.ring(0.3), lilac, k * 0.7, -0.57, 0.14, 0.1, 0.1, 0.1).rotation.set(HALF, k * 0.75, 0);
          K.add(K.SPH, skin, k * 0.77, -0.64, 0.15, 0.135, 0.135, 0.135, true);
          K.tag('');
          K.add(K.SPH, silver, k * 0.27, -0.83, 0.08, 0.22, 0.15, 0.24, true);
          K.add(K.SPH, lilac, k * 0.29, -0.89, 0.17, 0.235, 0.11, 0.3, true);
          K.add(K.tube('alien_ant' + (k > 0 ? 'r' : 'l'), [[k * 0.3, 0.8, 0, 0.075], [k * 0.36, 1.02, 0.01, 0.055], [k * 0.54, 1.22, 0.04, 0.055]], 14, 10), skin, 0, 0, 0, 1, 1, 1);
          K.add(K.SPH, k > 0 ? pink : sun, k * 0.6, 1.3, 0.045, 0.17, 0.17, 0.17, true);
        });
        stitch(K, felt(K, '#8f7be0'), steps(7, (t) => pin(B, 0, -0.28 - t * 0.3, -1)), 0.015);
        K.add(K.ring(0.3), lilac, 0, -0.7, -0.46, 0.13, 0.13, 0.13).rotation.x = -0.5;
        K.add(K.tube('alien_tail', [[0, -0.68, -0.4, 0.11], [0.02, -0.8, -0.68, 0.09], [0.1, -0.62, -0.88, 0.07], [0.12, -0.4, -0.86, 0.055]], 20, 10), skin, 0, 0, 0, 1, 1, 1, true);
        K.add(K.SPH, sun, 0.12, -0.3, -0.85, 0.12, 0.12, 0.12, true);
      },
    },
    {
      type: { id: 'robot', name: '로보띠', icon: '🤖', r: 4.2, weight: 0.5, pick: 1, trait: 'calm', trick: '삐빅 댄스', as: 'waddle', color: '#92c6fb', belly: '#f2f6ff', line: '배터리 3%, 말 걸지 마', badge: '#ffd9a8' },
      parts: [{ name: '안테나', a: [0, 0.9, 0], b: [0, 1.32, 0], rad: 0.15, k: 0.75 }, { name: '손', a: [0.62, -0.36, 0.08], b: [0.95, -0.62, 0.24], rad: 0.17, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#3d86d8', body: '#92c6fb', belly: '#f2f6ff', fluff: 0, thread: 'rgba(50,90,150,', label: [0.6, -0.68, -0.22] },
      hair: null,
      rig: { arm: [0.78, -0.48, 0.14], lift: -1.2 },
      build(K) {
        const body = satin(K, K.S.body), deep = satin(K, '#5f97e6'), white = lit(satin(K, '#f6f9ff'), 1.08), coral = satin(K, '#ff7f8f'), sun = gloss(K, '#ffd44d');
        const box = K.blob('robot_box', K.boxy(5), 44, 30), pad = K.blob('robot_pad', K.boxy(4), 36, 18), tile = K.blob('robot_tile', K.boxy(4), 20, 14); pad.userData.keep = true;      // 얼굴 화면은 멀리서도 둥글게
        const HEAD = lump(K.boxy(5), [0.8, 0.55, 0.64], [0, 0.36, 0]);
        K.add(box, body, 0, 0.36, 0, 0.8, 0.55, 0.64, true);               // 머리
        K.add(box, body, 0, -0.51, 0, 0.62, 0.41, 0.5, true);              // 몸
        K.add(K.CYL, deep, 0, -0.14, 0, 0.36, 0.12, 0.36);
        clean(K, pad, white, 0, 0.35, 0.575, 0.66, 0.43, 0.1);                // 화면 테
        K.add(pad, kept(K, 'felt', '#2b3158'), 0, 0.35, 0.62, 0.57, 0.35, 0.085);   // 화면
        const glow = flat(K, '#8ff6ff');
        both((k) => {
          K.add(K.SPH, glow, k * 0.25, 0.41, 0.7, 0.1, 0.135, 0.018);
          K.add(K.SPH, flat(K, '#ffffff'), k * 0.25 - 0.03, 0.46, 0.716, 0.035, 0.042, 0.008);
          K.add(K.SPH, flat(K, '#ff8fb0'), k * 0.42, 0.24, 0.697, 0.075, 0.042, 0.012);
        });
        K.add(K.ARC, glow, 0, 0.255, 0.704, 0.085, 0.075, 0.04).rotation.z = Math.PI;
        both((k) => {
          K.add(K.CYL, deep, k * 0.82, 0.36, 0, 0.24, 0.11, 0.24, true).rotation.z = HALF;
          K.add(K.SPH, coral, k * 0.875, 0.36, 0, 0.07, 0.16, 0.16);
          K.add(K.SPH, sun, k * 0.94, 0.36, 0, 0.035, 0.065, 0.065);
        });
        clean(K, pad, white, 0, -0.51, 0.47, 0.45, 0.3, 0.075);
        const heart = K.cutout('robot_heart', (s) => { s.moveTo(0, -0.13); s.bezierCurveTo(-0.22, 0.01, -0.15, 0.17, 0, 0.07); s.bezierCurveTo(0.15, 0.17, 0.22, 0.01, 0, -0.13); }, 0.03, 0.025);
        clean(K, heart, coral, -0.13, -0.49, 0.555, 1.15, 1.15, 1);
        K.add(K.CYL, gloss(K, '#cfe3ff'), 0.21, -0.43, 0.545, 0.1, 0.04, 0.1).rotation.x = HALF;
        K.add(K.CYL, gloss(K, '#ffffff'), 0.21, -0.43, 0.55, 0.08, 0.04, 0.08).rotation.x = HALF;
        K.add(K.SPH, gloss(K, '#e8506a'), 0.225, -0.41, 0.574, 0.016, 0.055, 0.008).rotation.z = -0.6;
        [['#ffd44d', 0.11], ['#5fd6a8', 0.215], ['#ff8f70', 0.32]].forEach((e) => K.add(K.SPH, gloss(K, e[0]), e[1], -0.645, 0.545, 0.043, 0.043, 0.034));
        both((k) => {
          K.tag('arm' + k);
          for (let i = 0; i < 5; i++) K.add(K.SPH, i % 2 ? deep : white, k * (0.62 + i * 0.062), -0.35 - i * 0.045, 0.05 + i * 0.034, 0.13 - (i % 2) * 0.022, 0.13 - (i % 2) * 0.022, 0.13 - (i % 2) * 0.022, true);
          K.add(K.SPH, coral, k * 0.93, -0.6, 0.23, 0.155, 0.165, 0.155, true);
          K.add(K.SPH, coral, k * 0.86, -0.73, 0.3, 0.065, 0.1, 0.075).rotation.z = -k * 0.5;
          K.add(K.SPH, coral, k * 1.0, -0.73, 0.27, 0.065, 0.1, 0.075).rotation.z = k * 0.4;
          K.tag('');
          K.add(tile, deep, k * 0.31, -0.9, 0.1, 0.26, 0.1, 0.38, true);
          clean(K, tile, white, k * 0.31, -0.895, 0.36, 0.2, 0.075, 0.14);
        });
        K.add(K.CYL, deep, 0, 0.93, 0, 0.18, 0.07, 0.18, true);
        const coil = [];
        for (let i = 0; i <= 24; i++) { const a = i / 6 * TAU; coil.push([Math.cos(a) * 0.075, 0.96 + i * 0.011, Math.sin(a) * 0.075, 0.026]); }
        K.add(K.tube('robot_coil', coil, 56, 7), gloss(K, '#eef2ff'), 0, 0, 0, 1, 1, 1);
        K.add(K.SPH, jelly(K, '#ff6f86'), 0, 1.3, 0, 0.15, 0.15, 0.15, true);
        const gold = gloss(K, '#ffc53d'), wind = [];
        K.add(K.CYL, deep, 0, -0.45, -0.51, 0.17, 0.06, 0.17).rotation.x = HALF;
        K.add(K.CYL, gold, 0, -0.45, -0.64, 0.055, 0.26, 0.055, true).rotation.x = HALF;
        for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; wind.push([Math.cos(a) * 0.125, Math.sin(a) * 0.15, 0, 0.045]); }
        both((k) => K.add(K.tube('robot_key', wind, 24, 8), gold, k * 0.17, -0.45, -0.78, 1, 1, 1, true));
        for (const y of [0.54, 0.38, 0.22]) sew(K, deep, HEAD, pin(HEAD, 0, y, -1), 0.34, 0.042, 0.03);
        both((k) => sew(K, sun, HEAD, pin(HEAD, k * 0.54, 0.7, -1), 0.045, 0.045, 0.035));
      },
    },
    {
      type: { id: 'rocket', name: '로켓슝', icon: '🚀', r: 3.9, weight: 0.4, pick: 2, trait: 'active', trick: '슈웅 발사', as: 'spin', color: '#fff3df', belly: '#ff6b63', line: '셋, 둘, 하나! 연료 없네', badge: '#b9cffc' },
      parts: [{ name: '뾰족코', a: [0, 0.66, 0], b: [0, 1.1, 0], rad: 0.2, k: 0.85 }, { name: '날개', a: [0.62, -0.4, 0], b: [0.98, -0.8, 0], rad: 0.15, k: 1.1, twin: true }, { name: '날개', a: [0, -0.4, -0.62], b: [0, -0.8, -0.98], rad: 0.15, k: 1.1 }],
      skin: { bare: true, felt: true, seam: false, eye: '#3f6fd8', body: '#fff3df', belly: '#ffd9c0', fluff: 0, thread: 'rgba(170,120,80,', label: [0.67, -0.02, -0.43] },
      hair: null,
      rig: { arm: [0.83, 0.07, 0.32], lift: 0.8 },
      build(K) {
        const cream = lit(felt(K, K.S.body), 1.1), red = kept(K, 'felt', '#ff6f66'), blue = felt(K, '#5fb0fb'), sky = satin(K, '#dfe7fa'), orange = lit(kept(K, 'felt', '#ff9a3f'), 1.25), yellow = lit(kept(K, 'felt', '#ffdd55'), 1.15), thread = kept(K, 'felt', '#c98f62');
        const hull = K.turn('rocket_hull', [[0, -0.6], [0.4, -0.59], [0.62, -0.45], [0.77, -0.12], [0.77, 0.16], [0.68, 0.44], [0.57, 0.59], [0, 0.62]], 40, 28), H = lathe(hull);
        K.add(hull, cream, 0, 0, 0, 1, 1, 1, true);
        K.add(K.turn('rocket_nose', [[0.6, 0.5], [0.59, 0.62], [0.5, 0.82], [0.34, 1.04], [0.17, 1.2], [0, 1.25]], 36, 18), red, 0, 0, 0, 1, 1, 1, true);
        K.add(K.ring(0.12), yellow, 0, 0.55, 0, 0.605, 0.605, 0.605, true).rotation.x = HALF;
        const w = seat(K, pin(H, 0, 0.27), -0.005), bolt = gloss(K, '#9fb0d6');
        K.add(K.SPH, kept(K, 'jelly', '#5cc8ff'), 0, 0, 0, 0.175, 0.175, 0.07, false, w);
        K.add(K.ring(0.22), sky, 0, 0, 0.02, 0.185, 0.185, 0.185, true, w);
        for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; K.add(K.SPH, bolt, Math.cos(a) * 0.187, Math.sin(a) * 0.187, 0.057, 0.017, 0.017, 0.012, false, w); }
        K.add(K.SPH, flat(K, '#ffffff'), -0.06, 0.06, 0.063, 0.028, 0.055, 0.008, false, w).rotation.z = -0.7;
        K.add(K.SPH, flat(K, '#ffffff'), 0.06, -0.06, 0.063, 0.018, 0.018, 0.008, false, w);
        both((k) => { eyeOn(K, H, k * 0.29, -0.1, 0.125, felt(K, '#7a5a4c')); cheekOn(K, H, k * 0.52, -0.22, 0.115); });
        mouthOn(K, H, 0, -0.17, 0.1);
        const fin = K.cutout('rocket_fin', (s) => { s.moveTo(0, 0.28); s.bezierCurveTo(0.26, 0.24, 0.46, -0.02, 0.46, -0.36); s.bezierCurveTo(0.46, -0.52, 0.32, -0.56, 0.24, -0.42); s.bezierCurveTo(0.17, -0.3, 0.1, -0.24, 0, -0.24); }, 0.1, 0.07);
        for (const e of [[HALF, 0], [-HALF, 0], [Math.PI, 0]]) { const q = K.group(0, -0.43, 0); q.rotation.y = e[0] - HALF; K.add(fin, red, 0.58, 0, 0, 1, 1, 1, true, q); }
        arms(K, blue, 0.82, -0.14, 0.24, 0.135, 0.2, 0.75);
        const fire = K.turn('rocket_fire', [[0, -0.5], [0.17, -0.44], [0.46, -0.22], [0.86, 0.06], [1, 0.26], [0.72, 0.45], [0, 0.5]], 14, 14);
        for (let i = 0; i < 8; i++) {
          const q = K.group(0, 0, 0), v = K.group(0, 0, 0); q.rotation.y = (i + 0.5) / 8 * TAU; v.rotation.y = i / 8 * TAU;
          clean(K, fire, orange, 0, -0.745, 0.35, 0.2, 0.55, 0.18, true, q).rotation.x = -0.16;
          clean(K, fire, yellow, 0, -0.69, 0.44, 0.12, 0.36, 0.1, true, v).rotation.x = -0.26;
        }
        K.add(K.CYL, sky, 0, -0.57, 0, 0.52, 0.1, 0.52, true);
        for (const a of [0.98, -0.98, 2.2, -2.2]) stitch(K, thread, steps(9, (t) => girth(H, a, -0.34 + t * 0.76)), 0.014);
        const d = pin(H, 0, 0.2, -1);
        sew(K, blue, H, d, 0.25, 0.25, 0.03); sew(K, sky, H, d, 0.17, 0.17, 0.045);
        stitch(K, kept(K, 'felt', '#ffffff'), loop(H, d, 0.212, 0.212, 16).map((s) => ({ p: s.p.map((v, i) => v + s.n[i] * 0.028), n: s.n })), 0.012, true);
        K.add(K.SPH, red, 0, 0, 0, 0.1, 0.028, 0.03, false, seat(K, d, 0.06));
      },
    },
    {
      type: { id: 'ufo', name: '유에프옹', icon: '🛸', r: 4.0, weight: 0.42, pick: 2, trait: 'prank', trick: '소 찾기', as: 'spin', color: '#c0a9fb', belly: '#fff2a8', line: '소 한 마리만 빌릴게', badge: '#aee9d8' },
      parts: [{ name: '접시 테두리', a: [0.72, -0.16, 0], b: [0.95, -0.19, 0], rad: 0.18, k: 1.05, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#7a56d8', body: '#c0a9fb', belly: '#fff2a8', fluff: 0, thread: 'rgba(90,60,160,', label: [0.5, -0.74, -0.32] },
      hair: null,
      rig: { arm: [0.84, 0.17, 0.6], lift: 0.8 },
      build(K) {
        const top = satin(K, K.S.body), under = kept(K, 'satin', '#8d78ee'), beam = kept(K, 'felt', '#fff8cf'), beam2 = kept(K, 'felt', '#ffe06a'), trim = lit(satin(K, '#fff6fb'), 1.05);
        const lid = K.turn('ufo_top', [[1.05, -0.2], [1.055, -0.08], [0.99, 0.1], [0.83, 0.26], [0.6, 0.35], [0, 0.37]], 40, 16), H = lathe(lid), low = K.turn('ufo_low', [[0, -0.58], [0.42, -0.57], [0.8, -0.44], [1.0, -0.3], [1.05, -0.2]], 40, 9);
        K.add(lid, top, 0, 0, 0, 1, 1, 1, true); K.add(low, under, 0, 0, 0, 1, 1, 1, true);
        clean(K, K.ring(0.055), trim, 0, -0.2, 0, 1.04, 1.04, 1.04, true).rotation.x = HALF;
        const lamps = ['#ff7fb0', '#ffe25a', '#6fe6c2', '#7fc8ff'];
        for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * TAU; K.add(K.SPH, kept(K, 'jelly', lamps[i % 4]), Math.sin(a) * 1.075, -0.2, Math.cos(a) * 1.075, 0.075, 0.075, 0.075); }
        both((k) => { eyeOn(K, H, k * 0.3, 0.06, 0.135, felt(K, '#6a52b8')); cheekOn(K, H, k * 0.55, -0.045, 0.11); });
        mouthOn(K, H, 0, -0.02, 0.085, 0.012);
        clean(K, K.RING, trim, 0, 0.36, 0, 0.54, 0.54, 0.54, true).rotation.x = HALF;
        const mint = kept(K, 'felt', '#8ff0c4');
        K.add(K.SPH, satin(K, '#ff8fa8'), 0, 0.42, 0, 0.21, 0.17, 0.2);
        K.add(K.SPH, mint, 0, 0.65, 0.02, 0.3, 0.23, 0.26, true);
        both((k) => {
          K.add(K.SPH, K.INK, k * 0.115, 0.655, 0.255, 0.055, 0.075, 0.035).rotation.y = k * 0.4;
          K.add(K.SPH, flat(K, '#ffffff'), k * 0.115 - 0.012, 0.685, 0.29, 0.02, 0.022, 0.008);
          K.add(K.SPH, kept(K, 'felt', '#ff9db0'), k * 0.2, 0.59, 0.215, 0.04, 0.025, 0.02).rotation.y = k * 0.7;
          K.add(K.SPH, mint, k * 0.14, 0.865, 0.01, 0.022, 0.08, 0.022).rotation.z = -k * 0.45;
          K.add(K.SPH, kept(K, 'jelly', '#ffd84a'), k * 0.175, 0.935, 0.01, 0.05, 0.05, 0.05);
        });
        K.add(K.ARC, K.INK, 0, 0.6, 0.278, 0.035, 0.03, 0.03).rotation.z = Math.PI;
        const glass = ell(0.53, 0.64, 0.53, 0, 0.38, 0);
        K.add(K.HI, K.dye('clear', '#d6f1ff'), 0, 0.38, 0, 0.53, 0.64, 0.53);
        K.add(K.tube('ufo_hoop', steps(13, (t) => [Math.cos(t * Math.PI) * 0.535, 0.38 + Math.sin(t * Math.PI) * 0.645, -0.06, 0.018]), 26, 8), top, 0, 0, 0, 1, 1, 1, true); K.add(K.SPH, kept(K, 'jelly', '#ff7fb0'), 0, 1.04, -0.06, 0.07, 0.06, 0.07, true);      // 돔 테와 꼭지등
        sew(K, flat(K, '#ffffff'), glass, pin(glass, -0.27, 0.78), 0.035, 0.11, 0.006); sew(K, flat(K, '#ffffff'), glass, pin(glass, -0.36, 0.6), 0.025, 0.035, 0.006);
        const skirt = K.turn('ufo_beam', [[0, -1.0], [0.62, -0.998], [0.69, -0.95], [0.6, -0.78], [0.5, -0.5], [0, -0.48]], 36, 20), Q = lathe(skirt);
        K.add(skirt, beam, 0, 0, 0, 1, 1, 1, true);
        for (let i = 0; i < 10; i++) sew(K, beam2, Q, girth(Q, (i + 0.5) / 10 * TAU, -0.76), 0.05, 0.17, 0.02);
        for (const a of [1.0, -1.0, Math.PI]) {
          const q = K.group(0, 0, 0); q.rotation.y = a;
          K.add(K.tube('ufo_leg', [[0, -0.28, 0.6, 0.1], [0, -0.56, 0.8, 0.09], [0, -0.88, 0.88, 0.085]], 12, 12), top, 0, 0, 0, 1, 1, 1, true, q);
          K.add(K.SPH, trim, 0, -0.42, 0.74, 0.135, 0.07, 0.12, true, q).rotation.x = 0.5;
          K.add(K.SPH, satin(K, '#ff9fc4'), 0, -0.9, 0.9, 0.17, 0.1, 0.17, true, q);
        }
        arms(K, top, 0.84, -0.12, 0.66, 0.1, 0.14, 0.7);
        for (const a of [0.95, 1.7, 2.45, -0.95, -1.7, -2.45]) stitch(K, under, steps(5, (t) => { const r = 0.66 + t * 0.32; return hit(H, [Math.sin(a) * r, -0.18, Math.cos(a) * r], [0, 1, 0]); }), 0.016);
        for (const a of [-0.36, 0, 0.36]) { const s = girth(H, Math.PI + a, 0.05); sew(K, trim, H, s, 0.125, 0.125, 0.03); sew(K, kept(K, 'jelly', '#6fd0ff'), H, s, 0.085, 0.085, 0.055); }
      },
    },
    {
      type: { id: 'saturn', name: '토성링', icon: '🪐', r: 3.8, weight: 0.38, pick: 2, trait: 'calm', trick: '고리 돌리기', as: 'roll', color: '#ffcf86', belly: '#fff0cf', line: '고리 청소는 내년에', badge: '#c5d3ff' },
      parts: [{ name: '고리', a: [0.84, -0.16, 0], b: [1.18, -0.16, 0], rad: 0.15, k: 1.1, twin: true }, { name: '고리', a: [0, -0.42, 0.82], b: [0, -0.52, 1.13], rad: 0.13, k: 1.0 }, { name: '고리', a: [0, 0.09, -0.82], b: [0, 0.19, -1.13], rad: 0.13, k: 1.0 }],
      skin: { bare: true, felt: true, seam: false, eye: '#a8652c', body: '#ffcf86', belly: '#fff0cf', fluff: 0, thread: 'rgba(170,95,30,', label: [0.34, -0.76, -0.4] },
      hair: null,
      rig: { arm: [0.98, 0.22, 0.4], lift: 1.1 },
      paint(g, D) {      // 가로 띠: 위아래로 부드럽게 물결친다
        const band = (y, h, c) => {
          const at = (x, v, k, o) => v * D.H + Math.sin(x / D.W * TAU * k + o) * D.H * 0.01;
          g.fillStyle = c; g.beginPath();
          for (let x = 0; x <= D.W; x += 4) g.lineTo(x, at(x, y, 4, 0));
          for (let x = D.W; x >= 0; x -= 4) g.lineTo(x, at(x, y + h, 3, 1));
          g.closePath(); g.fill();
        };
        band(-0.05, 0.16, '#ff9c78'); band(0.15, 0.05, '#fff0cf'); band(0.26, 0.075, '#ffb27c'); band(0.62, 0.1, '#fff0cf'); band(0.76, 0.3, '#ff9c78');
      },
      build(K) {
        K.add(K.HI, K.body(), 0, -0.1, 0, 0.88, 0.88, 0.86, true);
        const S = ell(0.88, 0.88, 0.86, 0, -0.1, 0), line = gloss(K, '#4a2c3c'), coral = felt(K, '#ff9c78');
        both((k) => {      // 졸린 웃는 눈
          const q = seat(K, pin(S, k * 0.32, 0.13), 0.004);
          K.add(K.ARC, line, 0, 0, -0.004, 0.135, 0.105, 0.06, false, q).rotation.z = -k * 0.06;
          K.add(K.SPH, line, k * 0.15, 0.03, -0.006, 0.05, 0.016, 0.016, false, q).rotation.z = k * 0.6;
          cheekOn(K, S, k * 0.55, -0.03, 0.12, '#ff8f9c');
          K.add(K.SPH, coral, k * 0.32, -0.9, 0.36, 0.2, 0.1, 0.26, true);      // 짧은 발
        });
        mouthOn(K, S, 0, 0.03, 0.095);
        const ring = K.group(0, -0.16, 0); ring.rotation.set(0.3, 0, 0.12);
        const band = (n, a, b, h) => K.turn(n, [[a, -h * 0.7], [a + 0.05, -h], [b - 0.05, -h], [b, 0], [b - 0.05, h], [a + 0.05, h], [a, h * 0.7]], 56, 22);
        K.add(band('saturn_in', 0.8, 1.05, 0.055), felt(K, '#8fe0f0'), 0, 0, 0, 1, 1, 1, true, ring);
        K.add(band('saturn_out', 1.02, 1.29, 0.065), felt(K, '#bb9df8'), 0, 0, 0, 1, 1, 1, true, ring);
        const st = felt(K, '#ffffff');
        for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; for (const y of [0.066, -0.066]) K.add(K.SPH, st, Math.sin(a) * 1.19, y, Math.cos(a) * 1.19, 0.034, 0.013, 0.014, false, ring).rotation.y = a; }
        const m = K.group(0.92, 0.24, 0.72, ring), M = ell(0.21, 0.2, 0.2, 0, 0, 0), dent = kept(K, 'felt', '#f7dd86'); m.rotation.set(-0.3, 0.42, -0.12);
        K.add(K.SPH, kept(K, 'felt', '#fff6bd'), 0, 0, 0, 0.21, 0.2, 0.2, true, m);
        both((k) => { K.add(K.SPH, K.INK, 0, 0, 0, 0.03, 0.042, 0.016, false, seat(K, pin(M, k * 0.075, 0.01), 0, m)); sew(K, kept(K, 'felt', '#ff9db0'), M, pin(M, k * 0.13, -0.05), 0.035, 0.022, 0.008, null, m); });
        K.add(K.ARC, K.INK, 0, -0.035, 0.197, 0.03, 0.026, 0.026, false, m).rotation.z = Math.PI;
        for (const e of [[0.5, 0.8, 0.3, 0.05], [-0.7, 0.5, 0.1, 0.045], [0.2, 0.5, -0.9, 0.06], [0.9, 0, -0.4, 0.045]]) sew(K, dent, M, ray(M, e[0], e[1], e[2]), e[3], e[3], 0.006, null, m);
        arms(K, coral, 0.87, 0.1, 0.32, 0.13, 0.2, 0.7);
        K.add(K.ring(0.24), satin(K, '#bb9df8'), 0, 0.83, 0, 0.08, 0.095, 0.08, true).rotation.y = 0.3;
        const v = pin(S, 0.16, 0.42, -1);
        sew(K, coral, S, v, 0.3, 0.17, 0.028); sew(K, felt(K, '#fff0cf'), S, near(S, v, 0.05, -0.02), 0.2, 0.105, 0.045); sew(K, coral, S, near(S, v, 0.1, -0.035), 0.12, 0.055, 0.06);
        stitch(K, kept(K, 'felt', '#c4623f'), loop(S, v, 0.345, 0.212, 26), 0.013, true);
      },
    },
    {
      type: { id: 'astronaut', name: '우주대원', icon: '🧑‍🚀', r: 4.4, weight: 0.55, pick: 1, trait: 'shy', trick: '무중력 걷기', as: 'waddle', color: '#f6f8ff', belly: '#ff9a4a', line: '헬멧 안에 김이 서렸어요', badge: '#9fb6f4' },
      parts: [{ name: '산소통', a: [0.25, -0.5, -0.6], b: [0.25, -0.1, -0.8], rad: 0.16, k: 0.9, twin: true }, { name: '팔', a: [0.6, -0.36, 0.1], b: [0.92, -0.62, 0.14], rad: 0.17, k: 1.05, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#4a62c8', body: '#f6f8ff', belly: '#ff9a4a', fluff: 0, thread: 'rgba(110,120,160,', label: [0.55, -0.6, -0.3] },
      hair: null,
      rig: { arm: [0.77, -0.49, 0.1], lift: -1.2 },
      build(K) {
        const suit = lit(satin(K, K.S.body), 1.08), fold = satin(K, '#d3dcf6'), orange = satin(K, K.S.belly), navy = gloss(K, '#2c41a0'), grey = satin(K, '#c2cdee');
        const O = 0.86, arc = (a, b, n) => steps(n, (t) => { const q = a + (b - a) * t; return [Math.sin(q), Math.cos(q)]; });
        K.add(K.turn('astronaut_helm', arc(Math.PI, O, 26), 44), suit, 0, 0.33, 0, 0.82, 0.75, 0.73, true).rotation.x = HALF;
        const RX = 0.82 * Math.sin(O), RY = 0.73 * Math.sin(O), RZ = 0.75 * Math.cos(O);
        K.add(K.ring(0.13), orange, 0, 0.33, RZ, RX, RY, 0.62, true);
        K.add(K.SPH, navy, 0, 0.33, 0.22, RX * 1.04, RY * 1.04, 0.2);                                  // 창 안쪽
        const face = ell(0.45, 0.37, 0.25, 0, 0.26, 0.42), hair = kept(K, 'felt', '#a5623f');
        K.add(K.HI, flat(K, '#ffe0cc'), 0, 0.26, 0.42, 0.45, 0.37, 0.25);
        for (const e of [[-0.2, 0.5, 0.52, 0.2, 0.12, 0.14, 0.45], [0.2, 0.51, 0.52, 0.2, 0.11, 0.14, -0.45], [0.02, 0.535, 0.57, 0.15, 0.1, 0.1, 0.25], [0, 0.56, 0.42, 0.3, 0.12, 0.2, 0]]) K.add(K.SPH, hair, e[0], e[1], e[2], e[3], e[4], e[5]).rotation.z = e[6];
        both((k) => { K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, 0.1, 0.116, 0.05, false, seat(K, pin(face, k * 0.19, 0.27), -0.004)); sew(K, flat(K, '#ffa3b1'), face, pin(face, k * 0.315, 0.145), 0.075, 0.045, 0.01); });
        mouthOn(K, face, 0, 0.18, 0.075);
        K.add(K.turn('astronaut_glass', arc(O, 0, 12), 36), K.dye('clear', '#a9d8ff'), 0, 0.33, 0, 0.82, 0.79, 0.73).rotation.x = HALF;
        const dome = ell(0.82, 0.73, 0.79, 0, 0.33, 0), shine = flat(K, '#ffffff');
        const g1 = K.group(0, 0, 0); sew(K, shine, dome, pin(dome, -0.37, 0.58), 0.05, 0.12, 0.006, (t) => 1 + 0.2 * Math.cos(2 * t + 1.2), g1); sew(K, shine, dome, pin(dome, -0.475, 0.4), 0.028, 0.038, 0.006, null, g1);
        both((k) => {      // 귀마개
          K.add(K.CYL, orange, k * 0.81, 0.33, 0, 0.19, 0.12, 0.19, true).rotation.z = HALF;
          K.add(K.SPH, fold, k * 0.87, 0.33, 0, 0.05, 0.12, 0.12);
        });
        K.add(K.ring(0.035, Math.PI - O + 0.4), orange, 0, 0.33, 0, 0.75, 0.73, 2.4).rotation.set(0, HALF, -0.4);      // 정수리 줄무늬
        K.add(K.RING, fold, 0, -0.32, 0, 0.47, 0.44, 0.75, true).rotation.x = HALF;
        K.add(K.PEAR, suit, 0, -0.56, 0, 0.59, 0.38, 0.5, true);
        K.add(K.RING, orange, 0, -0.71, 0, 0.57, 0.49, 0.3).rotation.x = HALF;
        const pad = K.blob('astronaut_pad', K.boxy(4), 20, 14);
        K.add(pad, fold, 0, -0.51, 0.47, 0.28, 0.17, 0.1, true);
        [['#ff5f6e', -0.14], ['#ffd44d', 0], ['#5fd6a8', 0.14]].forEach((e) => K.add(K.SPH, gloss(K, e[0]), e[1], -0.48, 0.565, 0.047, 0.047, 0.035));
        K.add(K.SPH, navy, 0, -0.595, 0.565, 0.14, 0.022, 0.015);
        both((k) => {
          K.tag('arm' + k);
          const a = K.group(k * 0.6, -0.34, 0.1); a.rotation.z = k * 0.85;
          K.add(K.SPH, suit, 0, -0.12, 0, 0.18, 0.2, 0.19, true, a);
          K.add(K.SPH, suit, 0, -0.27, 0, 0.16, 0.13, 0.17, true, a);
          K.add(K.RING, orange, 0, -0.2, 0, 0.155, 0.16, 0.2, false, a).rotation.x = HALF;
          K.add(K.SPH, orange, 0, -0.42, 0.02, 0.16, 0.14, 0.16, true, a);
          K.add(K.SPH, orange, -k * 0.13, -0.38, 0.07, 0.07, 0.085, 0.07, false, a);
          K.tag('');
          K.add(K.SPH, suit, k * 0.3, -0.8, 0.06, 0.24, 0.16, 0.25, true);
          K.add(pad, orange, k * 0.31, -0.885, 0.14, 0.26, 0.1, 0.34, true);
          K.add(pad, fold, k * 0.31, -0.955, 0.14, 0.275, 0.045, 0.36, true);
          K.add(K.CYL, fold, k * 0.25, -0.32, -0.74, 0.17, 0.42, 0.17, true);
          K.add(K.SPH, orange, k * 0.25, -0.11, -0.74, 0.17, 0.13, 0.17, true);
          K.add(K.SPH, fold, k * 0.25, -0.53, -0.74, 0.17, 0.08, 0.17);
          K.add(K.CONE, navy, k * 0.25, -0.65, -0.74, 0.12, 0.15, 0.12, true);
          K.add(K.RING, orange, k * 0.25, -0.36, -0.74, 0.17, 0.17, 0.17).rotation.x = HALF;
        });
        K.add(pad, grey, 0, -0.42, -0.55, 0.4, 0.3, 0.16, true);
        K.add(K.SPH, gloss(K, '#ff5f6e'), 0, -0.3, -0.71, 0.05, 0.05, 0.035); K.add(K.SPH, gloss(K, '#ffd44d'), 0, -0.45, -0.71, 0.04, 0.04, 0.03);
      },
    },
    {
      type: { id: 'moon', name: '꿈달이', icon: '🌙', r: 3.4, weight: 0.24, pick: 3, trait: 'calm', trick: '반달 뒤집기', as: 'cat', color: '#ffe680', belly: '#fff6cf', line: '오늘은 요만큼만 뜰래', badge: '#8f9be0' },
      parts: [{ name: '모자 방울', a: [0.4, 0.66, 0], b: [0.84, 0.46, 0.03], rad: 0.16, k: 0.75 }, { name: '초승달 끝', a: [0.42, -0.4, 0], b: [0.62, -0.06, 0], rad: 0.15, k: 1.1 }],
      skin: { bare: true, felt: true, seam: false, eye: '#8a6420', body: '#ffe680', belly: '#fff6cf', fluff: 0, thread: 'rgba(170,130,30,', label: [-0.52, -0.5, -0.44] },
      hair: null,
      rig: { arm: [0.8, -0.14, 0.5], lift: 0 },      // 얼굴이 왼쪽에 있어서 축도 그만큼 옮겼다(눈을 가리면 손이 눈 위로 간다)
      build(K) {
        const gold = lit(felt(K, K.S.body), 1.14), dent = felt(K, '#ffd34f'), cap = felt(K, '#7f97f5'), white = lit(kept(K, 'felt', '#ffffff'), 1.08), thread = felt(K, '#cf9a2c');
        const C = [0.08, 0.05], R = 0.56, SZ = 1.34, A0 = 76, A1 = 346;
        const width = (a) => 0.13 + 0.35 * Math.pow(Math.sin(Math.PI * Math.min(Math.max((a - A0) / (A1 - A0), 0), 1)), 0.9);
        const spot = (d, r) => [C[0] + Math.cos(d * Math.PI / 180) * r, C[1] + Math.sin(d * Math.PI / 180) * r];
        const S = { c: [0, 0, 0], f: (x, y, z) => { let a = Math.atan2(y - C[1], x - C[0]) * 180 / Math.PI; if (a < 20) a += 360; return Math.hypot(Math.hypot(x - C[0], y - C[1]) - R, z / SZ) / width(a); } };
        K.add(K.tube('moon_body', steps(57, (t) => { const d = A0 + (A1 - A0) * t; return [...spot(d, R), 0, width(d)]; }), 56, 26), gold, 0, 0, 0, 1, 1, SZ, true);
        for (const x of [-0.67, -0.27]) eyeOn(K, S, x, -0.08, 0.12, felt(K, '#a87a24'));
        mouthOn(K, S, -0.47, -0.17, 0.085);
        for (const x of [-0.82, -0.12]) cheekOn(K, S, x, -0.22, 0.095, '#ffa09a');
        for (const e of [[-0.48, 0.36, 0.1, 1], [-0.66, 0.2, 0.05, 1], [0.24, -0.5, 0.075, 1], [-0.5, -0.1, 0.16, -1], [-0.36, 0.42, 0.1, -1], [0.06, -0.5, 0.11, -1], [-0.72, 0.24, 0.06, -1]]) {
          const s = pin(S, e[0], e[1], e[3]); sew(K, dent, S, s, e[2], e[2], 0.02);
          if (e[2] > 0.07) stitch(K, thread, loop(S, s, e[2] * 1.32, e[2] * 1.32, Math.round(e[2] * 110) + 2), 0.012, true);
        }
        stitch(K, thread, steps(24, (t) => { const d = 108 + 222 * t; return hit(S, [...spot(d, R), 0], [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180), 0]); }), 0.014);
        K.add(K.tube('moon_cap', [[...spot(97, R), 0, 0.27], [...spot(78, R), 0, 0.25], [0.43, 0.67, 0, 0.17], [0.66, 0.67, 0.01, 0.11], [0.82, 0.52, 0.02, 0.06]], 30, 20), cap, 0, 0, 0, 1, 1, SZ, true);
        const b = K.group(...spot(98, R), 0); b.rotation.z = 0.14;
        K.add(K.ring(0.28), white, 0, 0, 0, 0.27 * SZ, 0.27, 0.27, true, b).rotation.y = HALF;
        K.add(K.SPH, white, 0.85, 0.42, 0.025, 0.145, 0.145, 0.145, true);
        K.add(K.blob('moon_cloud', cloudR, 70, 24), white, 0.02, -0.79, 0, 0.84, 0.21, 0.68, true);
        both((k) => { K.tag('arm' + k); const s = pin(S, -0.47 + k * 0.31, -0.42); K.add(K.SPH, gold, s.p[0], s.p[1], s.p[2] + 0.02, 0.1, 0.145, 0.11, true).rotation.z = k * 0.75; K.tag(''); });
      },
    },
    {
      type: { id: 'sunny', name: '방긋해', icon: '🌞', r: 3.3, weight: 0.22, pick: 3, trait: 'active', trick: '해 뜨고 지기', as: 'roll', color: '#ffd044', belly: '#ffa04a', line: '불 끄지 마, 나야', badge: '#a9d4ff' },
      parts: [{ name: '햇살', a: [0, 0.7, 0], b: [0, 0.96, 0], rad: 0.18, k: 0.85 }, { name: '햇살', a: [0.68, -0.09, 0], b: [0.96, -0.14, 0], rad: 0.18, k: 0.9, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#b4601c', body: '#ffd044', belly: '#ffa04a', fluff: 0, thread: 'rgba(180,100,10,', label: [0.3, -0.56, -0.46] },
      hair: null,
      rig: { arm: [0.55, -0.14, 0.44], lift: 1 },
      build(K) {
        const S = ell(0.76, 0.76, 0.71, 0, 0, 0), ray1 = lit(felt(K, K.S.belly), 1.08), ray2 = lit(felt(K, '#ffec94'), 1.15), skin = lit(felt(K, K.S.body), 1.12);
        K.add(K.HI, skin, 0, 0, 0, 0.76, 0.76, 0.71, true);
        const puff = K.turn('sunny_ray', [[0, -0.5], [0.84, -0.47], [1, -0.2], [0.85, 0.08], [0.6, 0.31], [0.32, 0.45], [0, 0.5]], 18, 14);
        for (let i = 0; i < 11; i++) {
          const q = K.group(0, 0, 0), v = K.group(0, 0, 0); q.rotation.z = i / 11 * TAU; v.rotation.z = (i + 0.5) / 11 * TAU;
          K.add(puff, ray1, 0, 0.83, -0.06, 0.23, 0.44, 0.15, true, q);
          K.add(puff, ray2, 0, 0.74, -0.32, 0.2, 0.46, 0.16, true, v).rotation.x = -0.55;
        }
        both((k) => { eyeOn(K, S, k * 0.29, 0.06, 0.13, felt(K, '#a8641c')); cheekOn(K, S, k * 0.52, -0.09, 0.12, '#ff8f86'); });
        mouthOn(K, S, 0, -0.05, 0.17, 0.03);
        const frame = gloss(K, '#ff5f8e'), lens = gloss(K, '#33407a'), g = seat(K, pin(S, 0, 0.45), 0.012);
        both((k) => {
          const q = K.group(k * 0.18, 0, -0.018, g); q.rotation.y = k * 0.28;
          K.add(K.SPH, lens, 0, 0, 0, 0.15, 0.11, 0.035, false, q);
          K.add(K.ring(0.17), frame, 0, 0, 0.012, 0.15, 0.112, 0.15, false, q);
          K.add(K.SPH, flat(K, '#ffffff'), -0.05, 0.035, 0.036, 0.022, 0.042, 0.006, false, q).rotation.z = -0.7;
        });
        K.add(K.SPH, frame, 0, 0.02, 0.012, 0.06, 0.022, 0.022, false, g);
        arms(K, skin, 0.66, -0.38, 0.46, 0.13, 0.2, 0.85);
        const swirl = steps(22, (t) => { const a = t * TAU * 1.9, r = 0.03 + 0.36 * t, s = pin(S, Math.cos(a) * r, Math.sin(a) * r, -1); return [...s.p, 0.045]; });
        K.add(K.tube('sunny_swirl', swirl, 60, 8), ray1, 0, 0, 0, 1, 1, 1);
      },
    },
  ], {
    alien: { name: '라일락 외계콩', to: '#cbb0fb', belly: '#f3ecff' },
    robot: { name: '딸기 로보띠', to: '#ff9fbb', belly: '#fff3f6' },
    rocket: { name: '하늘빛 로켓슝', to: '#a8dcff' },
    ufo: { name: '복숭아 유에프옹', to: '#ffb199' },
    saturn: { name: '솜사탕 토성링', to: '#ff9fc6', belly: '#ffe9f2' },
    astronaut: { name: '분홍 우주대원', to: '#ffc4da' },
    moon: { name: '은빛 꿈달이', to: '#cfd8ee', belly: '#f2f5ff' },
    sunny: { name: '노을 방긋해', to: '#ff8f66' },
  });
})();

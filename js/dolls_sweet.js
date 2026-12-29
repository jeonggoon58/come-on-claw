'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls) return;
  const { both } = P.dollKit;
  const TAU = Math.PI * 2, { sin, cos, abs, pow, min, max, sqrt, hypot, PI } = Math;
  const SPRINKLE = ['#ff4f8b', '#4fc3ff', '#ffd23c', '#6fdc7a', '#ffffff', '#a97bff'];
  const wrap = (x) => Math.atan2(sin(x), cos(x));
  const cap = (x) => sqrt(max(1 - pow(1 - min(max(x, 0), 1), 2), 0));      // 0→1 로 둥글게 부푸는 가장자리
  const lobe = (a, list, base, e) => list.reduce((m, [c, w, h]) => { const x = wrap(a - c) / w; return abs(x) < 1 ? max(m, base + (h - base) * pow(1 - pow(abs(x), e || 2.6), 0.55)) : m; }, base);      // 방울 [각도, 너비, 길이]

  const made = {};
  function sheet(name, nu, nv, fn, shut, flip) {
    if (made[name]) return made[name];
    const T = P.THREE, pos = [], uv = [], idx = [], W = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const p = fn(shut && i === nu ? 0 : i / nu, j / nv);
      pos.push(p[0], p[1], p[2]); uv.push(p.length > 3 ? (shut && i === nu ? p[3] + p[5] : p[3]) : i / nu, p.length > 3 ? p[4] : j / nv);
      if (i === nu || j === nv) continue;
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
      if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals(); g.userData.grid = [nv + 1, W];
    const N = g.attributes.normal, one = (list) => { const s = new T.Vector3(); for (const q of list) s.add(new T.Vector3().fromBufferAttribute(N, q)); s.normalize(); for (const q of list) N.setXYZ(q, s.x, s.y, s.z); };
    if (shut) for (let j = 0; j <= nv; j++) one([j * W, j * W + nu]);
    for (const j of [0, nv]) { const a = j * W * 3, b = (j * W + (nu >> 1)) * 3; if (hypot(pos[a] - pos[b], pos[a + 1] - pos[b + 1], pos[a + 2] - pos[b + 2]) < 0.004) one(Array.from({ length: W }, (_, i) => j * W + i)); }
    return (made[name] = g);
  }
  const lathe = (name, seg, n, fn, ku, kv) => sheet(name, seg, n, (u, s) => { const a = u * TAU, [r, y] = fn(a, s); return ku ? [r * sin(a), y, r * cos(a), u * ku, kv(y), ku] : [r * sin(a), y, r * cos(a)]; }, true);
  const puck = (name, y0, y1, r0, r1, p, mod, n, seg, ku, kv) => lathe(name, seg || 48, n || 14, (a, s) => {
    const t = (s - 0.5) * PI, c = pow(abs(cos(t)), 2 / p), h = Math.sign(sin(t)) * pow(abs(sin(t)), 2 / p), y = (y0 + y1) / 2 + h * (y1 - y0) / 2;
    return [c * (r0 + (r1 - r0) * (y - y0) / (y1 - y0)) * (mod ? mod(a, y) : 1), y];
  }, ku, kv);
  const piped = (name, seg, side, at, n, deep, twist) => sheet(name, side, seg, (u, t) => {
    const [a, R, y, w] = at(t), f = u * TAU, r = w * (1 + deep * cos(n * f + twist * t)), out = R + r * cos(f);
    return [sin(a) * out, y - r * sin(f), cos(a) * out];
  }, true);
  function pillow(name, pts, c, D, b, N, rings) {
    if (made[name]) return made[name];
    const T = P.THREE, line = new T.CatmullRomCurve3(pts.map((e) => new T.Vector3(e[0], e[1], 0)), true, 'centripetal').getSpacedPoints(N).slice(0, N);
    const far = (x, y) => { let m = 9; for (let i = 0; i < N; i++) { const p = line[i], q = line[(i + 1) % N], X = q.x - p.x, Y = q.y - p.y, t = min(max(((x - p.x) * X + (y - p.y) * Y) / (X * X + Y * Y), 0), 1); m = min(m, hypot(x - p.x - X * t, y - p.y - Y * t)); } return m; };
    const inside = (x, y) => { let k = false; for (let i = 0; i < N; i++) { const p = line[i], q = line[(i + 1) % N]; if ((p.y > y) !== (q.y > y) && x < (q.x - p.x) * (y - p.y) / (q.y - p.y) + p.x) k = !k; } return k; };
    const z = (x, y) => (inside(x, y) ? D * cap(far(x, y) / b) : 0);
    const geo = sheet(name + '_', N, rings * 2, (u, v) => {
      const o = line[Math.round(u * N) % N], k = v * 2 * rings, side = k <= rings ? 1 : -1, q = side > 0 ? k / rings : 2 - k / rings, s = 1 - pow(1 - q, 1.7);
      const x = c[0] + (o.x - c[0]) * s, y = c[1] + (o.y - c[1]) * s;
      return [x, y, q > 0.999 ? 0 : side * D * cap(far(x, y) / b), x * 0.5 + 0.5, y * 0.5 + 0.5, 0];
    }, true, true);
    const loop = (x, y, dir, amp, waves) => {
      const X = cos(dir), Y = sin(dir), run = (k) => { let h = 0; while (inside(x + k * X * h, y + k * Y * h)) h += 0.01; return h; }, A = run(1), B = run(-1), out = [];
      for (let i = 0; i <= 48; i++) {
        const f = i / 48 * TAU, h = (A - B) / 2 + (A + B) / 2 * cos(f), w = amp * sin(waves * f), px = x + X * h - Y * w, py = y + Y * h + X * w;
        out.push([px, py, (sin(f) < 0 ? -1 : 1) * z(px, py), 0.03]);
      }
      return out;
    };
    return (made[name] = { geo, z, loop });
  }

  function stick(K, geo, mat, p, n, spin, w, h, d, shadow) {
    const T = P.THREE, Z = new T.Vector3(n[0], n[1], n[2]).normalize(), X = new T.Vector3(0, 1, 0).cross(Z);
    if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
    X.normalize();
    const m = K.add(geo, mat, p[0], p[1], p[2], w, h, d, shadow);
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, new T.Vector3().crossVectors(Z, X), Z)); m.rotateZ(spin || 0);
    return m;
  }
  const on = (f, x, y) => { const e = 0.012; return [[x, y, f(x, y)], [-(f(x + e, y) - f(x - e, y)) / 2 / e, -(f(x, y + e) - f(x, y - e)) / 2 / e, 1]]; };
  const sprinkle = (K, i, p, n, spin) => stick(K, K.SPH, K.dye('gloss', SPRINKLE[i % SPRINKLE.length]), p, n, spin, 0.059, 0.023, 0.022);
  function face(K, f, x, y, s, my, bx, by, pink) {
    K.eyes(x, y, f(x, y) - 0.012, s);
    const [p, n] = on(f, 0, my - s * 0.55), g = K.group(p[0], p[1], p[2] + 0.012); g.rotation.x = -Math.atan2(n[1], 1);
    K.mouth(s * 0.55, 0, s * 0.76, g);
    both((k) => { const [q, m] = on(f, bx, by); stick(K, K.SPH, K.dye('flat', pink || '#ff8fa6'), [k * q[0], q[1], q[2]], [k * m[0], m[1], m[2]], 0, 0.085, 0.05, 0.012); });
  }
  const arms = (K, mat, x, y, z, w, h, d, ang) => both((k) => { K.tag('arm' + k); K.add(K.SPH, mat, k * x, y, z, w, h, d, true).rotation.set(-0.15, 0, k * ang); K.tag(''); });
  const feet = (K, mat, x, z, w, h, d) => both((k) => { K.add(K.SPH, mat, k * x, -1.0 + h, z, w, h, d, true).rotation.y = k * 0.22; });
  const cherry = (K, x, y, z, s, stem) => {
    K.add(K.blob('sweet_cherry', (X, Y) => 1 - 0.16 * Math.exp(-pow((1 - Y) / 0.09, 2)), 24, 18), K.dye('gloss', '#f0305c'), x, y, z, s, s * 0.95, s, true);
    stick(K, K.SPH, K.dye('flat', '#ffd8e2'), [x - s * 0.45, y + s * 0.42, z + s * 0.78], [-0.45, 0.42, 0.78], 0.5, s * 0.2, s * 0.12, s * 0.05);
    K.add(K.tube(stem[0], [[x, y + s * 0.8, z, 0.03], ...stem[1]], 14, 8), K.dye('felt', '#6fa83c'), 0, 0, 0, 1, 1, 1, true);
  };
  const HEART = (q) => { q.moveTo(0, -0.95); q.bezierCurveTo(-0.5, -0.5, -1, -0.1, -1, 0.35); q.bezierCurveTo(-1, 0.95, -0.2, 1, 0, 0.45); q.bezierCurveTo(0.2, 1, 1, 0.95, 1, 0.35); q.bezierCurveTo(1, -0.1, 0.5, -0.5, 0, -0.95); };
  const heart = (K, mat, y, z, s, lean) => { const g = K.group(0, y, z); g.rotation.set(lean || 0, PI, 0); K.add(K.cutout('sweet_heart', HEART, 0.1, 0.16), mat, 0, 0, 0, s, s, s * 0.35, true, g); };

  P.addDolls(4, [
    {
      type: { id: 'cupcake', name: '컵케이', icon: '🧁', r: 3.6, weight: 0.3, pick: 2, trait: 'calm', trick: '크림 회오리', as: 'spin', color: '#6fdccb', belly: '#ffc4d8', line: '종이 벗기면 추워', badge: '#fff0c2' },
      parts: [{ name: '체리', a: [0, 0.88, 0], b: [0, 1.02, 0], rad: 0.2, k: 1 }, { name: '꼭지', a: [0.03, 1.22, 0], b: [0.3, 1.5, 0], rad: 0.09, k: 0.6 }],
      skin: { eye: '#1f9c88', body: '#6fdccb', belly: '#ffc4d8', felt: true, thread: 'rgba(30,110,100,', rim: '#3aa594', bare: true, seam: false, label: [0.72, -0.62, -0.42] }, hair: null,
      rig: { arm: [0.85, -0.5, 0.14], lift: 1 },
      build(K) {
        const N = 20, cream = K.dye('felt', K.S.belly);
        const paper = K.weave('cupcake_paper', (g, w, h) => {
          g.fillStyle = '#84efdd'; g.fillRect(0, 0, w, h);
          for (let i = 3; i <= N - 3; i++) { g.fillStyle = '#d8fff6'; g.fillRect((i - 0.24) * w / N, 0, 0.48 * w / N, h); }
          g.fillStyle = '#46b9a6';
          for (let i = 2; i < N - 2; i++) for (let j = 0; j < 5; j++) g.fillRect((i + 0.5) * w / N - 1.5, h * (0.26 + j * 0.15), 3, h * 0.075);
          g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h * 0.13);
          for (let i = 0; i < N * 2; i++) { g.beginPath(); g.arc((i + 0.5) * w / N / 2, h * 0.13, w / N / 4, 0, PI); g.fill(); }
        }, 1024, 256);
        const flat = (a) => min(max((abs(wrap(a)) - 0.6) / 0.3, 0), 1), fold = (a) => 1 + (0.006 + 0.036 * flat(a)) * cos(N * a);
        const R = (y) => 0.63 + 0.27 * (y + 1) / 0.98;
        K.add(puck('cupcake_cup', -1, -0.02, 0.63, 0.9, 9, fold, 14, N * 8, 1, (y) => (y + 1) / 0.98), paper, 0, 0, 0, 1, 1, 1, true);
        K.add(puck('cupcake_cake', -0.1, 0.12, 0.88, 0.9, 3.8, (a) => 1 + 0.008 * cos(13 * a) + 0.004 * cos(5 * a + 1), 8, 80), K.dye('felt', '#f0b265'), 0, 0, 0, 1, 1, 1, true);
        const at = (t) => { const e = min(t / 0.05, 1); return [t * TAU * 2.95 + 2.5, 0.6 * pow(1 - t, 0.86), 0.21 + 0.68 * t, max((0.27 - 0.17 * t) * cap(e) * (t > 0.96 ? cap((1 - t) / 0.04) : 1), 0.002)]; };
        K.add(piped('cupcake_cream', 100, 28, at, 7, 0.09, 26), cream, 0, 0, 0, 1, 1, 1, true);
        K.add(lathe('cupcake_core', 20, 5, (a, s) => [0.6 * (1 - s), 0.06 + 0.78 * s]), cream, 0, 0, 0, 1, 1, 1);
        for (let i = 0; i < 24; i++) {
          const t = 0.06 + pow(i / 24, 1.25) * 0.8, e = at(t), f = 0.25 + (i * 0.37) % 0.75, n = [sin(e[0]) * cos(f), sin(f), cos(e[0]) * cos(f)];
          sprinkle(K, i, [sin(e[0]) * e[1] + n[0] * e[3], e[2] + n[1] * e[3], cos(e[0]) * e[1] + n[2] * e[3]], n, i * 2.4);
        }
        cherry(K, 0, 1.0, 0, 0.21, ['cupcake_stem', [[0.05, 1.32, 0, 0.027], [0.3, 1.49, 0, 0.034]]]);
        face(K, (x, y) => sqrt(max(pow(R(y) * 1.004, 2) - x * x, 0)), 0.3, -0.42, 0.13, -0.53, 0.5, -0.6);
        arms(K, K.dye('felt', K.S.body), 0.85, -0.5, 0.14, 0.13, 0.23, 0.16, 0.55);
        feet(K, K.dye('felt', '#ff86ab'), 0.29, 0.56, 0.19, 0.105, 0.24);
        heart(K, K.dye('felt', '#ff6f9f'), -0.46, -R(-0.46) - 0.034, 0.19, -0.27);
      },
    },
    {
      type: { id: 'donut', name: '동글도넛', icon: '🍩', r: 3.7, weight: 0.32, pick: 2, trait: 'active', trick: '도넛 굴리기', as: 'roll', color: '#ff8fba', belly: '#f0b765', line: '가운데는 처음부터 없었어!', badge: '#c4ecff' },
      parts: [{ name: '리본', a: [0.56, 0.98, 0.12], b: [0.26, 1.12, 0.12], rad: 0.17, k: 1 }],
      skin: { eye: '#c03a72', body: '#ff8fba', belly: '#f0b765', felt: true, thread: 'rgba(150,90,30,', rim: '#c2487c', bare: true, seam: false, label: [0.82, -0.52, -0.3] }, hair: null,
      rig: { arm: [0.97, -0.34, 0.1], lift: 1 },
      build(K) {
        const dough = K.dye('felt', K.S.belly), pale = K.dye('felt', '#ffe3ae'), ice = K.dye('satin', K.S.body);
        const R = 0.635, T = 0.365, Z = 1.42;      // 고리 반지름, 굵기, 앞뒤로 늘린 배수
        const at = (u, v, t) => { const q = R + t * sin(v); return [q * cos(u), q * sin(u), t * cos(v) * Z]; };
        const nor = (u, v) => [sin(v) * cos(u), sin(v) * sin(u), cos(v) / Z];
        K.add(sheet('donut_dough', 72, 22, (u, v) => at(u * TAU, v * TAU, T), true, true), dough, 0, 0, 0, 1, 1, 1, true);
        K.add(sheet('donut_band', 72, 6, (u, v) => at(u * TAU, 1.72 + (v - 0.5) * (0.62 + 0.08 * sin(u * TAU * 5)), T - 0.006 + 0.022 * cap(1 - abs(v * 2 - 1))), true, true), pale, 0, 0, 0, 1, 1, 1);
        const round = (x) => pow(0.5 + 0.5 * cos(x), 0.75);
        const out = (u) => 1.2 + 0.24 * round(7 * u + 0.6) + 0.06 * cos(3 * u) + 1.15 * pow(max(cos((u - 1.05) * 3.2), 0) * (abs(wrap(u - 1.05)) < 0.5 ? 1 : 0), 0.7) + 0.75 * pow(max(cos((u - 2.2) * 2.9), 0) * (abs(wrap(u - 2.2)) < 0.55 ? 1 : 0), 0.7);
        const inn = (u) => 1.12 + 0.2 * round(6 * u + 0.4) + 0.06 * cos(2 * u + 1);
        const H = 0.055;
        K.add(sheet('donut_icing', 144, 22, (u, v) => { const a = u * TAU, o = out(a), n = inn(a), x = -n + v * (o + n); return at(a, x, T - 0.012 + (H + 0.012) * cap(min(x + n, o - x) / 0.2)); }, true, true), ice, 0, 0, 0, 1, 1, 1, true);
        for (let i = 0; i < 26; i++) {
          const u = -0.42 + i / 25 * 3.98, v = [-0.55, 0.62, 0.05, 0.98, -0.25, 0.35][i % 6];
          sprinkle(K, i, at(u, v, T + H), nor(u, v), i * 2.1);
        }
        for (let i = 0; i < 4; i++) sprinkle(K, i + 1, at([1.02, 1.0, 2.12, 2.14][i], [1.75, 2.25, 1.6, 2.0][i], T + H), nor([1.02, 1.0, 2.12, 2.14][i], [1.75, 2.25, 1.6, 2.0][i]), i * 1.3);
        for (let i = 0; i < 30; i++) { const u = i / 30 * TAU; stick(K, K.SPH, K.dye('felt', K.tone(K.S.belly, 0.8)), at(u, PI, T), nor(u, PI), PI / 2 - u, 0.0345, 0.013, 0.01); }
        const f = (x, y) => sqrt(max(pow(T + H, 2) - pow(hypot(x, y) - R, 2), 0)) * Z;
        face(K, f, 0.29, -0.53, 0.13, -0.65, 0.5, -0.65, '#ff6a98');
        arms(K, dough, 0.97, -0.34, 0.1, 0.12, 0.21, 0.16, 0.5);
        feet(K, dough, 0.27, 0.32, 0.19, 0.1, 0.27);
        const b = K.group(0.42, 1.03, 0.12); b.rotation.z = -0.38;
        K.bow(K.dye('satin', '#54c4f5'), 0, 0, 0, 0.21, b);
      },
    },
    {
      type: { id: 'icecream', name: '사르르콘', icon: '🍦', r: 3.5, weight: 0.26, pick: 2, trait: 'shy', trick: '녹아내리기', as: 'waddle', color: '#ff9cbc', belly: '#fff0c4', line: '저기, 에어컨 좀요', badge: '#c8f0dc' },
      parts: [{ name: '웨이퍼', a: [0.36, 0.86, -0.12], b: [0.66, 1.36, -0.12], rad: 0.12, k: 0.85 }, { name: '체리', a: [-0.1, 1.0, 0.02], b: [-0.12, 1.2, 0.02], rad: 0.16, k: 0.9 }],
      skin: { eye: '#b0486e', body: '#ff9cbc', belly: '#fff0c4', felt: true, thread: 'rgba(160,60,100,', rim: '#c9587f', bare: true, seam: false, label: [0.52, -0.62, -0.28] }, hair: null,
      rig: { arm: [0.86, -0.04, 0.16], lift: 1.1 },
      build(K) {
        const pink = K.dye('felt', K.S.body), van = K.dye('felt', K.S.belly), choco = K.dye('gloss', '#7b452c');
        const waffle = K.weave('icecream_waffle', (g, w, h) => {
          g.fillStyle = '#f2b45c'; g.fillRect(0, 0, w, h);
          const step = w / 14;
          for (const [c, lw, off] of [['#c07a2e', 11, 0], ['#ffdc9a', 4, 7]]) {
            g.strokeStyle = c; g.lineWidth = lw;
            for (let i = -14; i <= 28; i++) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(i * step + off, 0); g.lineTo(i * step + off + k * h, h); g.stroke(); }
          }
        }, 1024, 256);
        const cone = (y) => 0.33 + 0.45 * (y + 1) / 0.86;
        K.add(puck('icecream_cone', -1, -0.14, 0.33, 0.78, 10, null, 12, 48, 1, (y) => (y + 1) / 0.86), waffle, 0, 0, 0, 1, 1, 1, true);
        const D = [[0.7, 0.19, 0.26], [-0.62, 0.21, 0.4], [0.1, 0.2, 0.12], [1.5, 0.22, 0.17], [2.2, 0.21, 0.42], [2.85, 0.2, 0.2], [-2.5, 0.21, 0.34], [-1.7, 0.22, 0.2]];
        const ell = (y) => 0.835 * pow(max(1 - pow(abs(y - 0.12) / 0.52, 2.7), 0), 1 / 2.7), hemY = -0.18;
        const puff = (a, y) => {      // 방울이 넉넉할 때의 겉 반지름
          const wave = 0.026 * cos(9 * a + 0.5) + 0.014 * cos(5 * a + 1);
          if (y < hemY) return cone(y) + 0.058 + wave * min(max((y + 0.32) / 0.15, 0), 1);
          const k = (cone(hemY) + 0.058 + wave) * sqrt(max(1 - pow((y - hemY) / 0.15, 2), 0)), e = ell(y);
          return max((k + e + sqrt((k - e) * (k - e) + 0.003)) / 2 - (y > 0.4 ? 0.0137 * (y - 0.4) / 0.24 : 0), y > 0.63 ? 0 : 0.001);
        };
        K.add(lathe('icecream_big', 128, 38, (a, s) => {
          const low = -0.215 - lobe(a, D, 0.02 + 0.02 * cos(9 * a + 0.5), 4), drop = -0.21 - low;
          const y = s < 0.32 ? low + s / 0.32 * (hemY - low) : s < 0.52 ? hemY + (s - 0.32) / 0.2 * 0.17 : 0.64 * sin((s - 0.52) / 0.48 * PI / 2);
          if (s === 1) return [0, 0.64];
          const edge = cap((y - low) / 0.09), c = cone(y) - 0.012, bead = drop > 0.1 && y < hemY ? 0.022 * Math.exp(-pow((y - low - 0.08) / 0.07, 2)) : 0;
          return [y > 0 ? puff(a, y) : c + (puff(a, y) + bead - c) * edge, y];
        }), pink, 0, 0, 0, 1, 1, 1, true);
        const C = [0, 0.62, -0.03], S = [0.57, 0.47, 0.54];
        K.add(K.blob('icecream_top', (x, y, z) => 1 + Math.exp(-pow((y + 0.42) / 0.16, 2)) * (0.1 + 0.06 * cos(8 * Math.atan2(x, z) + 0.6)), 44, 26), van, ...C, ...S, true);
        const G = [[0.35, 0.33, 0.55], [-0.62, 0.34, 0.78], [-1.6, 0.33, 0.5], [1.25, 0.33, 0.82], [2.2, 0.35, 0.52], [3.0, 0.33, 0.8], [-2.45, 0.32, 0.6]];
        K.add(sheet('icecream_sauce', 112, 12, (u, v) => { const a = u * TAU, q = (1 - v) * (0.42 + lobe(a, G, 0.12)), t = 0.985 + 0.085 * cap(v * (0.42 + lobe(a, G, 0.12)) / 0.16); return [C[0] + S[0] * t * sin(q) * sin(a), C[1] + S[1] * t * cos(q), C[2] + S[2] * t * sin(q) * cos(a)]; }, true), choco, 0, 0, 0, 1, 1, 1, true);
        cherry(K, -0.11, 1.17, 0.02, 0.16, ['icecream_stem', [[-0.15, 1.42, 0.02, 0.024], [-0.3, 1.5, 0.02, 0.03]]]);
        const w = K.group(0.5, 1.08, -0.12); w.rotation.z = -0.52;
        K.add(K.CYL, K.dye('felt', '#f7c376'), 0, 0, 0, 0.1, 0.66, 0.1, true, w);
        K.add(sheet('icecream_twist', 84, 5, (u, v) => { const a = u * TAU * 4, r = 0.098 + 0.012 * cap(1 - abs(v * 2 - 1)); return [r * sin(a), -0.32 + u * 0.6 + v * 0.06, r * cos(a)]; }), K.dye('felt', '#96582f'), 0, 0, 0, 1, 1, 1, false, w);
        K.add(K.SPH, K.dye('felt', '#96582f'), 0, 0.33, 0, 0.075, 0.03, 0.075, false, w);
        const f = (x, y) => sqrt(max(pow(puff(0, y), 2) - x * x, 0));
        face(K, f, 0.31, 0.17, 0.135, 0.055, 0.53, 0.03, '#ff6a94');
        arms(K, pink, 0.86, -0.04, 0.16, 0.125, 0.2, 0.15, 0.6);
        feet(K, K.dye('felt', '#ff7aa4'), 0.21, 0.27, 0.17, 0.095, 0.23);
      },
    },
    {
      type: { id: 'gingerbread', name: '바삭쿠키', icon: '🍪', r: 3.8, weight: 0.34, pick: 2, trait: 'prank', trick: '탭댄스', as: 'waddle', color: '#dc944c', belly: '#fff8ea', line: '내 단추 먹은 거 너지?', badge: '#ffd9e2' },
      parts: [{ name: '팔', a: [0.54, -0.1, 0], b: [0.9, -0.05, 0], rad: 0.18, k: 1.1, twin: true }],
      skin: { eye: '#8a4c1e', body: '#dc944c', belly: '#fff8ea', felt: true, thread: 'rgba(110,60,20,', rim: '#8f5426', bare: true, seam: false, label: [0.56, -0.62, -0.3] }, hair: null,
      rig: { arm: [0.72, -0.09, 0], lift: -0.7 },
      build(K) {
        const dough = K.dye('felt', K.S.body), ice = K.dye('felt', K.S.belly), HX = 0.62, HY = 0.55, H0 = 0.42;
        const half = [[0.4, -0.1], [0.49, -0.22], [0.5, -0.42], [0.61, -0.57], [0.77, -0.73], [0.74, -0.94], [0.53, -1.0], [0.3, -0.95], [0.15, -0.83]];
        const pts = [];
        for (let i = 0; i <= 14; i++) { const a = -0.86 + i / 14 * (PI + 1.72); pts.push([HX * cos(a), H0 + HY * sin(a)]); }
        for (const e of half) pts.push([-e[0], e[1]]);
        pts.push([0, -0.78]);
        for (const e of half.slice().reverse()) pts.push(e);
        const B = pillow('gingerbread_body', pts, [0, -0.12], 0.47, 0.3, 112, 13);
        const A = pillow('gingerbread_arm', [[0.63, 0.0], [0.58, 0.16], [0.42, 0.215], [0.26, 0.18], [0, 0.17], [-0.12, 0], [0, -0.17], [0.26, -0.18], [0.42, -0.215], [0.58, -0.16]], [0.28, 0], 0.38, 0.22, 48, 8);
        const line = (name, list, seg, to) => K.add(K.tube(name, list, seg, 8), ice, 0, 0, 0, 1, 1, 1, false, to);
        K.add(B.geo, dough, 0, 0, 0, 1, 1, 1, true);
        both((k) => {
          K.tag('arm' + k);
          const g = K.group(k * 0.4, -0.12, 0); if (k < 0) g.rotation.y = PI; g.rotation.z = 0.1;
          K.add(A.geo, dough, 0, 0, 0, 1, 1, 1, true, g);
          line('gingerbread_wrist', A.loop(0.34, 0, PI / 2, 0.035, 6), 72, g);
          K.tag('');
          const at = B.loop(k * 0.53, -0.72, PI / 2 - k * 0.8, 0.035, 6);
          line('gingerbread_ankle' + k, at, 72);
        });
        const hair = [];
        for (let i = 0; i <= 44; i++) { const t = i / 44, a = 0.62 + t * (PI - 1.24), q = 0.77 + 0.055 * sin(t * TAU * 5.5 - PI / 2), x = HX * q * cos(a), y = H0 + HY * q * sin(a); hair.push([x, y, B.z(x, y) + 0.006, 0.034]); }
        line('gingerbread_hair', hair, 88);
        const sw = [];
        for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * TAU * 2.6, r = 0.02 + 0.34 * t, x = cos(a) * r, y = H0 + sin(a) * r; sw.push([x, y, -B.z(x, y) - 0.006, 0.036]); }
        line('gingerbread_swirl', sw, 96);
        const hp = [];
        for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, x = 0.17 * pow(sin(a), 3), y = -0.36 + 0.0105 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)); hp.push([x, y, -B.z(x, y) - 0.006, 0.028]); }
        line('gingerbread_heart', hp, 56);
        face(K, B.z, 0.27, 0.38, 0.14, 0.25, 0.45, 0.21, '#ff8b84');
        const red = K.dye('satin', '#ff4f74'), zb = B.z(0, -0.13);
        both((k) => { K.add(K.HORN, red, k * 0.125, -0.12, zb + 0.04, 0.115, 0.2, 0.06, true).rotation.z = k * PI / 2; });
        K.add(K.SPH, K.dye('satin', '#e0325a'), 0, -0.12, zb + 0.055, 0.06, 0.07, 0.055);
        for (const [y, c] of [[-0.34, '#45cfa6'], [-0.55, '#ffc52e']]) {
          K.add(K.SPH, K.dye('gloss', c), 0, y, B.z(0, y), 0.082, 0.082, 0.06, true);
          K.add(K.SPH, K.dye('flat', '#ffffff'), -0.028, y + 0.03, B.z(0, y) + 0.05, 0.018, 0.014, 0.008);
        }
      },
    },
    {
      type: { id: 'macaron', name: '마카롱롱', icon: '🍬', r: 3.3, weight: 0.22, pick: 3, trait: 'calm', trick: '뚜껑 점프', as: 'frog', color: '#c3a2ee', belly: '#fff8ea', line: '머리에 얹은 건 비상식량이야', badge: '#fff0a8' },
      parts: [{ name: '꼬마 마카롱', a: [0.24, 0.84, -0.06], b: [0.32, 1.0, -0.06], rad: 0.24, k: 1.05 }],
      skin: { eye: '#7a4cc0', body: '#c3a2ee', belly: '#fff8ea', felt: true, thread: 'rgba(100,70,160,', rim: '#8a62bd', bare: true, seam: false, label: false }, hair: null,
      rig: { arm: [0.97, -0.24, 0.16], lift: 1.1 },
      build(K) {
        const shell = K.dye('felt', K.S.body), lite = K.dye('felt', K.tone(K.S.body, 1.3)), cream = K.dye('felt', K.S.belly);
        const E = 2.5, Q = 0.94;      // 꼬끄의 둥근 정도와 반지름
        const dome = (name, y0, h) => lathe(name, 56, 18, (a, s) => { if (s < 0.12) return [Q * s / 0.12 * 0.98, y0]; const t = (s - 0.12) / 0.88 * PI / 2; return [Q * pow(max(cos(t), 0), 2 / E), y0 + h * pow(sin(t), 2 / E)]; });
        K.add(dome('macaron_top', 0.02, 0.85), shell, 0, 0, 0, 1, 1, 1, true);
        K.add(dome('macaron_bot', 0, 0.42), shell, 0, -0.58, 0, 1, 1, 1, true).rotation.x = PI;
        const frill = (name, y, ph) => K.add(lathe(name, 160, 9, (a, s) => {
          const t = (s - 0.5) * PI, k = cos(t);
          return [0.86 + 0.115 * sqrt(k) + k * (0.024 * sin(26 * a + 1.4 * sin(5 * a + ph)) + 0.012 * sin(39 * a + ph + 2.2 * t)), 0.1 * sin(t) + 0.012 * k * sin(13 * a + ph)];
        }), lite, 0, y, 0, 1, 1, 1, true);
        frill('macaron_frill1', 0.0, 0); frill('macaron_frill2', -0.56, 2);
        K.add(puck('macaron_cream', -0.56, 0, 0.89, 0.89, 4, (a) => 1 + 0.04 * pow(abs(cos(7 * a)), 0.7), 12, 112), cream, 0, 0, 0, 1, 1, 1, true);
        const r = (y) => Q * pow(max(1 - pow(abs(y - 0.02) / 0.85, E), 0), 1 / E), f = (x, y) => sqrt(max(r(y) * r(y) - x * x, 0));
        face(K, f, 0.32, 0.37, 0.14, 0.25, 0.54, 0.21);
        for (let i = 0; i < 20; i++) {
          const a = 0.95 + (i * 0.618 % 1) * 4.4, y = 0.3 + (i * 0.37 % 1) * 0.5, n = [sin(a), (r(y - 0.01) - r(y + 0.01)) / 0.02, cos(a)];
          stick(K, K.SPH, K.dye('felt', ['#ffffff', '#ffb3cf', '#a8efd9'][i % 3]), [sin(a) * r(y), y, cos(a) * r(y)], n, i * 1.7, 0.034, 0.022, 0.014);
        }
        const hat = K.group(0.27, 0.99, -0.06), mint = K.dye('felt', '#7fe0c4'); hat.rotation.z = -0.3;
        K.add(K.SPH, mint, 0, 0.09, 0, 0.27, 0.15, 0.27, true, hat); K.add(K.SPH, mint, 0, -0.1, 0, 0.27, 0.12, 0.27, true, hat);
        for (const y of [0.075, -0.08]) K.add(puck('macaron_mini', -0.04, 0.04, 0.288, 0.288, 4, (a) => 1 + 0.02 * cos(14 * a), 8, 72), K.dye('felt', '#c8f5e6'), 0, y, 0, 1, 1, 1, false, hat);
        K.add(K.SPH, cream, 0, -0.005, 0, 0.275, 0.07, 0.275, false, hat);
        const pink = K.dye('satin', '#ff6f9f'), bow = K.group(-0.13, 0.95, 0.2); bow.rotation.set(-0.3, 0, 0.1);
        K.bow(pink, 0, 0, 0, 0.15, bow);
        arms(K, shell, 0.97, -0.24, 0.16, 0.12, 0.2, 0.15, 0.6);
        feet(K, lite, 0.3, 0.6, 0.19, 0.1, 0.23);
        K.bow(pink, 0, -0.24, -0.98, 0.24);
      },
    },
    {
      type: { id: 'pudding', name: '탱글푸딩', icon: '🍮', r: 3.9, weight: 0.4, pick: 1, trait: 'shy', trick: '탱글탱글', as: 'bear', color: '#ffd760', belly: '#a5521a', line: '왜 숟가락을 들고 있어요?', badge: '#cfe4ff' },
      parts: [{ name: '체리', a: [0, 0.82, 0], b: [0, 1.03, 0], rad: 0.2, k: 1.05 }],
      skin: { eye: '#a8641e', body: '#ffd760', belly: '#a5521a', felt: true, thread: 'rgba(160,100,20,', rim: '#cf8a2e', bare: true, seam: false, label: false }, hair: null,
      rig: { arm: [0.87, -0.5, 0.18], lift: 1 },
      build(K) {
        const custard = K.dye('jelly', K.S.body), caramel = K.dye('jelly', K.S.belly);
        K.add(puck('pudding_plate', -1.0, -0.84, 0.8, 1.04, 3, (a, y) => 1 + 0.075 * (pow(abs(cos(8 * a)), 0.6) - 0.5) * (y + 1) / 0.16, 10, 128), K.dye('felt', '#f6faff'), 0, 0, 0, 1, 1, 1, true);
        K.add(K.ring(0.02), K.dye('gloss', '#6fb4f5'), 0, -0.856, 0, 0.9, 0.9, 0.9).rotation.x = PI / 2;
        const R = (y) => 0.9 - 0.24 * (y + 0.88) / 1.46;
        K.add(puck('pudding_custard', -0.88, 0.58, 0.9, 0.66, 6, null, 24, 56), custard, 0, 0, 0, 1, 1, 1, true);
        const D = [[0, 0.24, 0.17], [0.62, 0.25, 0.42], [1.35, 0.27, 0.22], [2.0, 0.25, 0.55], [2.75, 0.27, 0.27], [-2.75, 0.25, 0.5], [-2.0, 0.26, 0.2], [-1.35, 0.25, 0.46], [-0.62, 0.27, 0.28]];
        K.add(lathe('pudding_caramel', 144, 24, (a, s) => {
          const low = 0.44 - lobe(a, D, 0.06);
          if (s < 0.62) { const y = low + s / 0.62 * (0.5 - low); return [R(y) - 0.012 + 0.062 * cap((y - low) / 0.09), y]; }
          const t = (s - 0.62) / 0.38 * PI / 2;
          return [(R(0.5) + 0.05) * pow(max(cos(t), 0), 0.5), 0.5 + 0.13 * pow(sin(t), 0.75)];
        }), caramel, 0, 0, 0, 1, 1, 1, true);
        K.add(piped('pudding_cream', 60, 28, (t) => [t * TAU * 2 + 2.6, 0.24 * (1 - t), 0.69 + 0.2 * t, max((0.165 - 0.06 * t) * cap(t / 0.08) * (t > 0.95 ? cap((1 - t) / 0.05) : 1), 0.002)], 7, 0.12, 14), K.dye('felt', '#fffaf2'), 0, 0, 0, 1, 1, 1, true);
        cherry(K, 0, 1.03, 0, 0.19, ['pudding_stem', [[0.05, 1.31, 0, 0.025], [0.22, 1.42, 0, 0.031]]]);
        const f = (x, y) => sqrt(max(R(y) * R(y) - x * x, 0));
        face(K, f, 0.32, -0.3, 0.14, -0.42, 0.54, -0.47);
        arms(K, custard, 0.87, -0.5, 0.18, 0.12, 0.22, 0.15, 0.5);
        both((k) => { K.add(K.SPH, custard, k * 0.29, -0.8, 0.82, 0.18, 0.09, 0.15, true).rotation.y = k * 0.3; });
        K.bow(K.dye('satin', '#ff6f9f'), 0, -0.36, -R(-0.36) - 0.02, 0.27);
        for (const [x, y, w, h] of [[-0.63, -0.02, 0.04, 0.14], [-0.67, -0.24, 0.032, 0.04]]) { const [p, n] = on(f, x, y); stick(K, K.SPH, K.dye('flat', '#fff6c8'), p, n, -0.12, w, h, 0.012); }
      },
    },
    {
      type: { id: 'gummy', name: '젤리곰', icon: '🐻', r: 4.1, weight: 0.45, pick: 1, trait: 'prank', trick: '쭉 늘어나기', as: 'bear', color: '#4bd873', belly: '#8dfba6', line: '초록은 무슨 맛일까?', badge: '#ffe1ec' },
      parts: [{ name: '귀', a: [0.36, 0.8, 0], b: [0.5, 0.98, 0], rad: 0.2, k: 1.1, twin: true }],
      skin: { eye: '#1f8a4a', body: '#4bd873', belly: '#8dfba6', felt: true, thread: 'rgba(20,100,50,', rim: '#23924c', bare: true, seam: false, label: false }, hair: null,
      rig: { arm: [0.62, -0.24, 0.36], lift: -0.7 },
      build(K) {
        const jel = K.dye('jelly', K.S.body), lite = K.dye('jelly', K.S.belly), bub = K.dye('jelly', K.tone(K.S.body, 1.2)), shine = K.dye('flat', '#eafff0');
        const mold = (R) => (x, y, z) => R(x, y, z) * (1 + 0.022 * Math.exp(-pow(z / 0.05, 2)) * min((1 - y * y) * 4, 1));
        K.add(K.blob('gummy_head', mold(K.boxy(2.3)), 44, 30), jel, 0, 0.46, 0, 0.66, 0.55, 0.58, true);
        K.add(K.blob('gummy_body', mold((x, y, z) => K.boxy(2.3)(x, y, z) * (1 - 0.09 * y)), 44, 30), jel, 0, -0.38, -0.03, 0.75, 0.62, 0.63, true);
        both((k) => {
          K.add(K.blob('gummy_ear', mold(() => 1), 24, 16), jel, k * 0.46, 0.93, 0, 0.24, 0.24, 0.17, true);
          K.add(K.SPH, lite, k * 0.47, 0.93, 0.1, 0.145, 0.145, 0.09);
          K.add(K.HI, jel, k * 0.43, -0.76, 0.42, 0.27, 0.24, 0.42, true).rotation.y = k * 0.22;       // 다리
          K.add(K.SPH, lite, k * 0.515, -0.75, 0.79, 0.165, 0.145, 0.05).rotation.y = k * 0.22;
          K.tag('arm' + k);
          K.add(K.tube('gummy_arm' + k, [[k * 0.58, 0.0, 0.1, 0.16], [k * 0.73, -0.16, 0.26, 0.19], [k * 0.62, -0.32, 0.48, 0.185], [k * 0.4, -0.35, 0.6, 0.165]], 18, 16), jel, 0, 0, 0, 1, 1, 1, true);
          K.tag('');
        });
        K.add(K.blob('gummy_belly', (x, y, z) => 1 + 0.022 * cos(y * 13) * max(z, 0), 28, 30), lite, 0, -0.42, 0.28, 0.42, 0.42, 0.4, true);      // 가로 결이 찍힌 볼록한 배
        K.add(K.HI, lite, 0, 0.3, 0.5, 0.27, 0.2, 0.19, true);                                  // 주둥이
        K.add(K.SPH, K.dye('satin', K.tone(K.S.body, 0.42)), 0, 0.39, 0.66, 0.085, 0.062, 0.05);
        K.mouth(0.29, 0.698, 0.078);
        const z = (x, y) => 0.58 * pow(max(1 - pow(abs(x) / 0.66, 2.3) - pow(abs(y - 0.46) / 0.55, 2.3), 0), 1 / 2.3);
        K.eyes(0.34, 0.5, z(0.34, 0.5) - 0.012, 0.125);
        both((k) => { const [p, n] = on(z, 0.46, 0.32); stick(K, K.SPH, K.dye('flat', '#ff8fa6'), [k * p[0], p[1], p[2]], [k * n[0], n[1], n[2]], 0, 0.08, 0.048, 0.012); });
        for (const [x, y, w, h, s] of [[-0.3, 0.83, 0.12, 0.034, 0.35], [-0.47, 0.72, 0.034, 0.03, 0]]) { const [p, n] = on(z, x, y); stick(K, K.SPH, shine, p, n, s, w, h, 0.012); }
        for (const [x, y, s] of [[0.42, 0.74, 0.036], [0.33, 0.82, 0.02]]) { const [p, n] = on(z, x, y); stick(K, K.SPH, bub, p, n, 0, s, s, 0.014); }
        const bz = (x, y) => -0.03 - 0.63 * pow(max(1 - pow(abs(x) / 0.75, 2.3) - pow(abs(y + 0.38) / 0.62, 2.3), 0), 1 / 2.3);
        for (const [x, y, s] of [[-0.34, -0.14, 0.055], [-0.22, -0.02, 0.03], [0.38, -0.5, 0.045], [0.3, -0.36, 0.024], [-0.44, -0.56, 0.03]]) K.add(K.SPH, bub, x, y, bz(x, y), s, s, 0.016);
        for (const [x, y, s] of [[0.24, 0.6, 0.045], [0.34, 0.5, 0.024], [-0.3, 0.34, 0.034]]) K.add(K.SPH, bub, x, y, -z(x, y), s, s, 0.016);
        K.add(K.HI, jel, 0, -0.6, -0.68, 0.19, 0.18, 0.17, true);      // 꼬리
      },
    },
    {
      type: { id: 'lollipop', name: '빙글롤리', icon: '🍭', r: 3.2, weight: 0.2, pick: 3, trait: 'active', trick: '팽이 돌기', as: 'spin', color: '#ff7fb0', belly: '#fff3f7', line: '세상이 돈다! 아, 나구나', badge: '#d8f3b8' },
      parts: [{ name: '포장지', a: [0.84, 0.3, 0], b: [1.14, 0.3, 0], rad: 0.2, k: 1, twin: true }],
      skin: { eye: '#c23c74', body: '#ff7fb0', belly: '#fff3f7', felt: true, thread: 'rgba(170,40,100,', rim: '#b23a6c', bare: true, seam: false, label: false }, hair: null,
      rig: { arm: [0.68, -0.18, 0.24], lift: 1.2 },
      build(K) {
        const pink = K.dye('felt', K.S.body), white = K.dye('felt', '#ffffff'), film = K.dye('jelly', '#8fdcff'), bowM = K.dye('felt', '#ffd84a');
        const swirl = K.weave('lollipop_swirl', (g, w, h) => {
          g.fillStyle = '#fff3f7'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#ff7fb0';
          const n = 6;
          for (let i = 0; i < n; i++) {
            const pt = (t, off) => { const a = (i + off) / n * TAU + (1 - pow(1 - min(t * 1.2, 1), 2)) * 2.5, r = t * w * 0.6; return [w / 2 + cos(a) * r, h / 2 + sin(a) * r]; };
            g.beginPath();
            for (let j = 0; j <= 48; j++) { const p = pt(j / 48, 0); g.lineTo(p[0], p[1]); }
            for (let j = 48; j >= 0; j--) { const p = pt(j / 48, 0.5); g.lineTo(p[0], p[1]); }
            g.fill();
          }
        }, 512, 512);
        const C = 0.27, Q = 0.84, D = 0.52, E = 2.35;
        const prof = (t) => [Q * pow(max(sin(t), 0), 2 / E), Math.sign(cos(t)) * D * pow(abs(cos(t)), 2 / E)];      // 앞 가운데(0) → 옆(π/2) → 뒤(π)
        K.add(sheet('lollipop_head', 64, 30, (u, v) => { const a = u * TAU, [r, z] = prof(v * PI), q = 0.5 * (v < 0.5 ? v * 2 : 2 - v * 2); return [r * cos(a), C + r * sin(a), z, 0.5 + q * cos(a), 0.5 + q * sin(a), 0]; }, true, true), swirl, 0, 0, 0, 1, 1, 1, true);
        const f = (x, y) => D * pow(max(1 - pow(hypot(x, y - C) / Q, E), 0), 1 / E);
        face(K, f, 0.31, 0.22, 0.145, 0.09, 0.53, 0.05, '#ff5f92');
        const wing = lathe('lollipop_wing', 72, 10, (a, s) => { const q = min(s / 0.75, 1), pl = 1 + 0.16 * q * cos(9 * a); return s <= 0.75 ? [(0.07 + 0.25 * pow(q, 0.8)) * pl, 0.44 * q + 0.03 * q * cos(9 * a)] : [0.32 * (1 - (s - 0.75) / 0.25) * pl, 0.44 - 0.16 * (s - 0.75) / 0.25 + 0.03 * cos(9 * a) * (1 - (s - 0.75) / 0.25)]; });
        both((k) => {
          K.add(wing, film, k * 0.86, C + 0.03, 0, 1, 1, 0.72, true).rotation.z = -k * PI / 2;
          K.add(K.SPH, bowM, k * 0.87, C + 0.03, 0, 0.055, 0.11, 0.1, true);
        });
        K.add(K.CYL, white, 0, -0.68, 0, 0.13, 0.5, 0.13, true);
        both((k) => { K.add(K.SPH, bowM, k * 0.23, -0.5, 0.2, 0.22, 0.14, 0.12, true).rotation.set(0, -k * 0.2, k * 0.22); K.add(K.SPH, bowM, k * 0.23, -0.5, -0.2, 0.22, 0.14, 0.12, true).rotation.set(0, k * 0.2, k * 0.22); });
        for (const s of [1, -1]) K.add(K.SPH, bowM, 0, -0.51, s * 0.23, 0.085, 0.1, 0.09);
        K.add(puck('lollipop_base', -1, -0.78, 0.66, 0.46, 3.2, (a) => 1 + 0.045 * cos(16 * a), 12, 128), pink, 0, 0, 0, 1, 1, 1, true);
        arms(K, pink, 0.68, -0.18, 0.24, 0.13, 0.2, 0.15, 0.8);
        feet(K, white, 0.27, 0.56, 0.2, 0.11, 0.24);
      },
    },
  ], {
    cupcake: { name: '딸기 컵케이', to: '#ff86a8', belly: '#fff2cf' },
    donut: { name: '민트 동글도넛', to: '#8ce8d0', belly: '#8f5b3e' },
    icecream: { name: '민트 사르르콘', to: '#7fdcc0', belly: '#ffc2d6' },
    gingerbread: { name: '초코 바삭쿠키', to: '#8f5a42' },
    macaron: { name: '말차 마카롱롱', to: '#a9d870' },
    pudding: { name: '딸기 탱글푸딩', to: '#ffa9bc', belly: '#e23a62' },
    gummy: { name: '체리 젤리곰', to: '#ff4a68', belly: '#ff8f9c' },
    lollipop: { name: '소다 빙글롤리', to: '#45b8f0', belly: '#f2fbff' },
  });
})();

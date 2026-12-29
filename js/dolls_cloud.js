'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls) return;
  const { both, satin, gloss, flat, jelly, lit, ell, pin, sew, seat } = P.dollKit, keptKit = P.dollKit.kept, TAU = Math.PI * 2, HALF = Math.PI / 2;
  const mix = (a, b, t) => a + (b - a) * t, held = (v, a, b) => Math.min(Math.max(v, a), b), steps = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0, i));

  const fine = (K) => K.weave('cloud_fine', (g, w, h, D) => { g.fillStyle = 'rgb(235,235,235)'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.3; D.felt(g, 0, 0, w, h, D.rnd); g.globalAlpha = 1; }, 256, 128);
  const felt = (K, c) => ({ userData: { base: fine(K), dye: K.dye('felt', c).userData.dye, kind: 'felt' } });
  const kept = (K, kind, c) => { const m = keptKit(K, kind, c); return kind === 'felt' ? { userData: { base: fine(K), dye: m.userData.dye, kind } } : m; };      // 색이 다른 인형에서도 그대로 남는 천
  const hide = (K, k) => ({ userData: { base: K.body(), dye: K.dye('gloss', '#ffffff').userData.dye.clone().multiplyScalar(k), kind: 'felt' } });
  const isOdd = (K) => { const a = K.dye('jelly', K.S.body).userData.dye, b = K.dye('gloss', K.S.body).userData.dye; return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) > 0.01; };
  const BIG = new Map(), Z = 20;
  const clean = (K, geo, m, x, y, z, sx, sy, sz, shadow, to) => { if (!BIG.has(geo)) { const b = geo.clone().scale(Z, Z, Z); b.userData.grid = geo.userData.grid; const U = b.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 2.4, U.getY(i) * 2.4); BIG.set(geo, b); } return K.add(BIG.get(geo), m, x, y, z, sx / Z, sy / Z, sz / Z, shadow, to); };

  const melt = (w, list) => { const n = list.length, d = new Float64Array(n); return (x, y, z) => {
    let m = 9, s = 0; for (let i = 0; i < n; i++) { const e = list[i], a = x - e[0], b = y - e[1], c = z - e[2], v = d[i] = Math.sqrt(a * a + b * b + c * c) - e[3]; if (v < m) m = v; }
    for (let i = 0; i < n; i++) if (d[i] - m < w * 7) s += Math.exp((m - d[i]) / w); return m - w * Math.log(s);
  }; };
  const radii = (at, y0, y1) => { let T = null; const N = 400; return (y) => {
    if (!T) { T = new Float64Array(N + 1); const L = steps(900, (t) => at(t)); if (L[0][1] > L[899][1]) L.reverse(); let j = 0; for (let i = 0; i <= N; i++) { const h = y0 + (y1 - y0) * i / N; while (j < 898 && L[j + 1][1] < h) j++; const a = L[j], b = L[j + 1]; T[i] = Math.max(mix(a[0], b[0], held((h - a[1]) / (b[1] - a[1] || 1), 0, 1)), 0.01); } }
    const x = held((y - y0) / (y1 - y0), 0, 1) * N, i = Math.min(Math.floor(x), N - 1); return mix(T[i], T[i + 1], x - i);
  }; };
  const outer = (F, c) => (x, y, z) => { let t = 1.35; for (let i = 0; i < 40; i++) { const q = F(c[0] + x * t, c[1] + y * t, c[2] + z * t); t -= q; if (q < 1e-3) break; } return Math.max(t, 0.05); };
  const solid = (F, c) => ({ c: c || [0, 0, 0], f: (x, y, z) => 1 + F(x, y, z) });

  const nor = (S, p) => { const e = 0.004, n = [0, 1, 2].map((i) => { const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; return S.f(a[0], a[1], a[2]) - S.f(b[0], b[1], b[2]); }), l = Math.hypot(n[0], n[1], n[2]) || 1; return n.map((v) => v / l); };
  const hit = (S, o, d) => { let a = 0, b = 2; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (S.f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 1) a = m; else b = m; } const p = [o[0] + d[0] * a, o[1] + d[1] * a, o[2] + d[2] * a]; return { p, n: nor(S, p) }; };
  const ray = (S, x, y, z) => { const l = Math.hypot(x, y, z); return hit(S, S.c, [x / l, y / l, z / l]); };
  const girth = (S, a, y) => hit(S, [S.c[0], y, S.c[2]], [Math.sin(a), 0, Math.cos(a)]);
  const axes = (n) => { let u = [n[2], 0, -n[0]]; const l = Math.hypot(u[0], u[2]); u = l < 1e-3 ? [1, 0, 0] : u.map((v) => v / l); return [u, [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]]; };
  const near = (S, s, a, b) => { const [u, v] = axes(s.n), o = [0, 1, 2].map((i) => s.p[i] + u[i] * a + v[i] * b - s.n[i] * 0.16); return hit(S, o, s.n); };
  const loop = (S, s, w, h, n) => Array.from({ length: n }, (_, i) => near(S, s, Math.cos(i / n * TAU) * w, Math.sin(i / n * TAU) * h));
  const lift = (s, o) => ({ p: s.p.map((v, i) => v + s.n[i] * o), n: s.n });
  const stitch = (K, m, list, th, closed, to) => list.forEach((s, i) => {
    const N = list.length, a = list[i ? i - 1 : closed ? N - 1 : 0].p, b = list[i < N - 1 ? i + 1 : closed ? 0 : i].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], gap = Math.hypot(d[0], d[1], d[2]) / (closed || (i && i < N - 1) ? 2 : 1);
    const e = K.add(K.SPH, m, s.p[0], s.p[1], s.p[2], gap * 0.3, th || 0.014, th || 0.014, false, to), V = e.position.constructor, x = new V(...d), z = new V(...s.n);
    x.addScaledVector(z, -x.dot(z)).normalize(); e.quaternion.setFromRotationMatrix(new e.matrix.constructor().makeBasis(x, new V().crossVectors(z, x), z));
  });
  const cord = (K, name, m, list, th, seg, to) => K.add(K.tube(name, list.map((s) => [s.p[0], s.p[1], s.p[2], th]), seg || list.length * 2, 7), m, 0, 0, 0, 1, 1, 1, false, to);
  const curl = (S, s, r, turn, dir, from) => steps(15, (t) => near(S, s, Math.cos((from || 0) + dir * t * turn * TAU) * r * (1 - t * 0.78), Math.sin((from || 0) + dir * t * turn * TAU) * r * (1 - t * 0.78)));
  const tilted = (q, a) => (t) => 1 / Math.hypot(Math.cos(t - a), Math.sin(t - a) / q);      // sew 의 둘레 모양: a 만큼 기운 타원(짧은 쪽이 q 배)

  const SHEET = new Map();
  function sheet(K, name, nu, nv, f, ring, grain) {
    if (SHEET.has(name)) return SHEET.get(name);
    const Geo = Object.getPrototypeOf(Object.getPrototypeOf(K.SPH)).constructor, Attr = K.SPH.attributes.position.constructor, W = nu + 1, pos = [], nr = [], uv = [], idx = [], e = 0.003;
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const N = (u, v) => { const w = ring ? v : held(v, 0.012, 0.988); return unit(cross(sub(f(u + e, w), f(u - e, w)), sub(f(u, w + e), f(u, w - e)))); };
    for (let i = 0; i <= nv; i++) {
      const v = i / nv, a = f(0, v), b = f(0.5, v), c = f(0.25, v), tip = !ring && (i === 0 || i === nv) && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) + Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) < 1e-3; let m = null;
      if (tip) { m = [0, 0, 0]; for (let j = 0; j < 8; j++) { const n = N(j / 8, v); for (let k = 0; k < 3; k++) m[k] += n[k]; } m = unit(m); }
      for (let j = 0; j <= nu; j++) { const u = j / nu; pos.push(...f(u, v)); nr.push(...(m || N(u, v))); uv.push(u * (grain || 1), v * (grain || 1)); }
    }
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const p = i * W + j, q = p + W; idx.push(p, p + 1, q, q, p + 1, q + 1); }
    let vol = 0; const at = (i) => pos.slice(i * 3, i * 3 + 3);
    for (let i = 0; i < idx.length; i += 3) { const a = at(idx[i]), n = cross(at(idx[i + 1]), at(idx[i + 2])); vol += a[0] * n[0] + a[1] * n[1] + a[2] * n[2]; }
    if (vol < 0) { for (let i = 0; i < nr.length; i++) nr[i] = -nr[i]; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } }
    const g = new Geo(); g.setAttribute('position', new Attr(pos, 3)); g.setAttribute('normal', new Attr(nr, 3)); g.setAttribute('uv', new Attr(uv, 2)); g.setIndex(idx); g.userData.grid = [nv + 1, nu + 1];
    SHEET.set(name, g); return g;
  }
  const spline = (pts) => (t) => { const n = pts.length - 1, x = held(t, 0, 1) * n, i = Math.min(Math.floor(x), n - 1), f = x - i, P0 = pts[Math.max(i - 1, 0)], P1 = pts[i], P2 = pts[i + 1], P3 = pts[Math.min(i + 2, n)]; return P1.map((_, k) => 0.5 * (2 * P1[k] + (P2[k] - P0[k]) * f + (2 * P0[k] - 5 * P1[k] + 4 * P2[k] - P3[k]) * f * f + (3 * P1[k] - P0[k] - 3 * P2[k] + P3[k]) * f * f * f)); };
  const feather = (K, name, o) => sheet(K, name, o.nu || 14, o.nv || 9, (u, v) => {
    const a = u * TAU, y = (1 - Math.cos(Math.PI * v)) / 2, q = Math.max(Math.sin(Math.PI * Math.pow(y, o.p || 1.5)), 0), c = Math.cos(a), W = o.w * (Math.pow(q, 0.55) * 0.88 + 0.12 * Math.sqrt(4 * y * (1 - y))), T = o.th * Math.sqrt(Math.sqrt(4 * y * (1 - y)));
    return [W * c + (o.side || 0) * y * y, y, T * Math.sin(a) * (1 - 0.4 * Math.exp(-c * c / 0.03)) + (o.bend || 0) * y * y];
  });

  const bean = (K) => K.blob('cloud_bean', () => 1, 12, 8), egg = (K) => K.blob('cloud_egg', () => 1, 30, 20);      // 작은 발가락용 가벼운 공, 큰 덩어리용 공

  const eyeOn = (K, S, x, y, w, rim, to) => { const s = pin(S, x, y); sew(K, rim, S, s, w * 1.2, w * 1.34, 0.016, null, to); K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, w, w * 1.15, w * 0.52, false, seat(K, s, -0.008, to)); };
  const mouthOn = (K, S, x, y, w, out, to) => K.mouth(0, 0, w, seat(K, pin(S, x, y), out || 0.014, to));
  const cheekOn = (K, S, x, y, w, c, to) => sew(K, kept(K, 'felt', c || '#ff9db0'), S, pin(S, x, y), w || 0.11, (w || 0.11) * 0.62, 0.014, null, to);
  const arms = (K, m, x, y, z, w, h, tilt) => both((k) => { K.tag('arm' + k); K.add(K.SPH, m, k * x, y, z, w, h, w * 1.05, true).rotation.z = k * tilt; K.tag(''); });

  const CLOUD = melt(0.03, [[0, -0.16, 0.1, 0.68], [0.04, 0.44, -0.04, 0.53], [-0.5, 0.24, 0.02, 0.42], [0.53, 0.16, 0.06, 0.37], [-0.72, -0.26, 0.04, 0.36], [0.74, -0.32, 0.04, 0.33], [-0.36, -0.52, 0.34, 0.37], [0.38, -0.52, 0.32, 0.36], [0.02, -0.56, 0.42, 0.36],
    [-0.34, 0.02, -0.48, 0.42], [0.36, -0.1, -0.46, 0.4], [0.02, 0.36, -0.44, 0.36], [-0.02, -0.5, -0.5, 0.38], [-0.46, -0.52, -0.3, 0.34], [0.48, -0.54, -0.26, 0.33]]);
  const cloudR = outer(CLOUD, [0, 0, 0]);
  function creases(g, D, R, F, c, low, o) {
    o = o || [0, 0, 0];
    const w = 128, h = 64, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const q = cv.getContext('2d'), im = q.createImageData(w, h), rgb = c.split(',');
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = (j + 0.5) / h * Math.PI, a = ((i + 0.5) / w - 0.25) * TAU, x = Math.sin(v) * Math.sin(a), y = Math.cos(v), z = Math.sin(v) * Math.cos(a), r = R(x, y, z);
      const e = 0.09, dent = Math.max((F(o[0] + x * (r + e), o[1] + y * (r + e), o[2] + z * (r + e)) / e - 0.985) * -1, 0), k = (j * w + i) * 4, d = held((o[1] + y * r - low[0]) / (low[1] - low[0]), 0, 1);
      im.data[k] = rgb[0]; im.data[k + 1] = rgb[1]; im.data[k + 2] = rgb[2]; im.data[k + 3] = 255 * held(dent * 2.6 + d * d * 0.75, 0, 0.92);
    }
    q.putImageData(im, 0, 0); g.drawImage(cv, 0, 0, D.W, D.H);
  }
  const NEST = melt(0.03, [[0, -0.48, 0.42, 0.47], [-0.46, -0.52, 0.42, 0.34], [0.47, -0.55, 0.42, 0.32], [-0.25, -0.2, 0.36, 0.32], [0.25, -0.24, 0.38, 0.3], [0.01, -0.07, 0.32, 0.27], [-0.22, -0.7, 0.46, 0.29], [0.22, -0.7, 0.46, 0.28], [0, -0.6, -0.1, 0.36], [-0.36, -0.64, -0.5, 0.31], [0.03, -0.52, -0.54, 0.32], [0.38, -0.66, -0.5, 0.3]]), NC = [0, -0.5, 0.12];
  const PUFF = melt(0.025, [[0, 0.02, 0, 0.29], [0.17, -0.02, 0.18, 0.18], [-0.16, -0.03, 0.18, 0.17], [0.19, -0.02, -0.12, 0.19], [-0.18, -0.03, -0.15, 0.18], [0.01, -0.03, 0.32, 0.17], [0.02, -0.03, -0.3, 0.17], [0.2, -0.04, 0.03, 0.17]]);
  const DEEP = [0.3, 0.43, 0.53, 0.6, 0.655, 0.695];
  const band = (K, i) => {
    const R = 0.925 - i * 0.118, a = 0.0735, hz = DEEP[i], CY = -0.04, leg = i < 3 ? 0.8 : 0.9 - i * 0.055, L = leg + Math.PI * R + leg;
    return sheet(K, 'rainbow_band' + i, i ? 14 : 20, i ? 44 : 64, (u, v) => {
      const s = held(v, 0, 1) * L, t = u * TAU, sn = Math.sin(t), A = held((s - leg) / R, 0, Math.PI), nx = -Math.cos(A), ny = Math.sin(A), y0 = s < leg ? CY - leg + s : s > L - leg ? CY - (s - (L - leg)) : CY;
      const down = s < leg ? leg - s : Math.max(s - (L - leg), 0), seam = down ? Math.exp(-Math.pow(down / 0.035, 2)) + Math.exp(-Math.pow((down - 0.4) / 0.035, 2)) : Math.pow(Math.abs(Math.cos(A * 3)), 90 * R), end = Math.min(1, Math.sqrt(Math.min(v, 1 - v) * 24 + 0.02));
      const z = (a * sn + (hz - a) * held(sn * 5, -1, 1)) * (sn < 0 ? 1 - seam * 0.07 : 1), out = i ? 0 : Math.max(Math.cos(t), 0), full = i ? 0 : 0.035 * out * (1 - Math.pow(z / hz, 2));      // 맨 바깥 띠는 옆에서도 둥글게 부풀고 누빔 줄이 앞까지 이어진다
      const r = R - (i ? 0 : 0.012) + full + a * Math.cos(t) * end * (sn < -0.25 && (i || Math.cos(t) < 0.3) ? 1 - seam * 0.2 : 1) - (i ? 0 : seam * 0.012 * out);
      return [nx * r, y0 + ny * r, z];
    });
  };
  const DROP = spline([[0, -1, 0], [0, -0.97, 0.42], [0, -0.84, 0.72], [0, -0.6, 0.91], [0, -0.3, 0.965], [0, 0, 0.89], [0, 0.27, 0.7], [0, 0.5, 0.48], [0.015, 0.7, 0.32], [0.06, 0.88, 0.225], [0.15, 1.03, 0.168], [0.28, 1.1, 0.13], [0.4, 1.06, 0.1], [0.455, 0.95, 0.085], [0.4, 0.86, 0.068], [0.33, 0.85, 0.04], [0.31, 0.86, 0.0]]);
  const dropGeo = (K) => sheet(K, 'raindrop_body', 40, 46, (u, v) => {
    const e = 0.004, c = DROP(v), a = DROP(held(v - e, 0, 1)), b = DROP(held(v + e, 0, 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = held((c[1] - 0.3) * 4, 0, 1), tx = (b[0] - a[0]) / l * k, ty = mix(1, (b[1] - a[1]) / l, k), r = Math.max(c[2], 0), t = u * TAU;
    return [c[0] + ty * Math.cos(t) * r, c[1] - tx * Math.cos(t) * r, Math.sin(t) * r * 0.96];
  });
  const dropAt = radii((t) => { const q = DROP(t * 0.62); return [q[2], q[1]]; }, -1, 0.85);
  const DROPS = { c: [0, 0, 0], f: (x, y, z) => Math.sqrt(x * x + z * z / 0.9216) / dropAt(y) };
  const tear = (K) => K.turn('cloud_tear', [[0, -1], [0.5, -0.88], [0.72, -0.5], [0.6, 0.02], [0.3, 0.55], [0.08, 0.95], [0, 1]], 18, 14);      // 작은 물방울 장식
  const crest = (A) => 0.12 + 0.14 * Math.pow(0.5 + 0.5 * Math.cos(A * 8 + 0.6), 1.1) * (0.82 + 0.18 * Math.sin(A * 3 + 1));
  const splash = (K) => sheet(K, 'raindrop_splash', 10, 96, (u, v) => {
    const A = v * TAU, t = u * TAU, H = crest(A), h = (1 - Math.cos(t)) / 2, th = 0.1 * (1 - h * 0.35), r = 0.76 + 0.75 * h * h * H + Math.sin(t) * th;
    return [Math.sin(A) * r, -0.985 + h * H, Math.cos(A) * r];
  }, true);
  const hoop = (K, th, n, m) => sheet(K, 'cloud_hoop' + th + '/' + (n || 36), m || 8, n || 36, (u, v) => { const a = v * TAU, t = u * TAU, r = 1 + Math.cos(t) * th; return [Math.sin(a) * r, Math.sin(t) * th, Math.cos(a) * r]; }, true);
  const yarn = (K, dir) => K.tube('angel_curl' + dir, steps(12, (t) => { const a = t * 2.05 * TAU * dir, r = 0.8 * (1 - t) + 0.02; return [Math.cos(a) * r, Math.sin(a) * r, 0.1 + 0.62 * Math.sqrt(1 - r * r * 0.98) - 0.35, 0.235 - 0.03 * t]; }), 23, 6);
  const frill = (K, name, n, prof, ph) => { const c = spline(prof); return sheet(K, name, n * 5, 8, (u, v) => { const q = c(v), a = u * TAU, r = Math.max(q[0] * (1 + q[2] * Math.cos(n * a + (ph || 0))), 0); return [Math.sin(a) * r, q[1] + q[2] * 0.25 * Math.cos(n * a + (ph || 0)), Math.cos(a) * r * 0.94]; }); };
  const trim = (K, name, n, R, y, w, th, ph) => sheet(K, name, 4, n * 5, (u, v) => { const a = v * TAU, t = u * TAU, c = Math.cos(n * a + (ph || 0)), r = R * (1 + w * c) + Math.cos(t) * th; return [Math.sin(a) * r, y + w * 0.25 * c + Math.sin(t) * th, Math.cos(a) * r * 0.94]; }, true);
  const ENV = spline([[0.001, 1.0], [0.28, 0.985], [0.56, 0.89], [0.82, 0.68], [0.965, 0.38], [0.965, 0.08], [0.85, -0.18], [0.67, -0.38], [0.5, -0.53], [0.41, -0.62]]);
  const envAt = radii(ENV, -0.62, 1);
  const GORES = [-33, 33].concat(steps(9, (t, i) => 33 + (i + 1) * 294 / 9)).map((d) => d * Math.PI / 180);      // 앞의 넓은 한 폭(66도) + 나머지 아홉 폭
  const goreK = (a) => { a = (a % TAU + TAU) % TAU; for (let i = 0; i < 10; i++) { const p = GORES[i] < 0 ? GORES[i] + TAU : GORES[i], q = GORES[i + 1] < 0 ? GORES[i + 1] + TAU : GORES[i + 1]; const x = p > q ? (a >= p ? a - p : a <= q ? a - p + TAU : -1) : a >= p && a <= q ? a - p : -1, w = p > q ? q - p + TAU : q - p; if (x >= 0) return puffy(x / w, w); } return 1; };
  const puffy = (t, w) => 1 - 0.055 * Math.pow(Math.abs(2 * t - 1), w > 1 ? 7 : 3.2);
  const BAG = { c: [0, 0.1, 0], f: (x, y, z) => y > 0.999 || y < -0.62 ? 3 : Math.hypot(x, z) / (envAt(y) * goreK(Math.atan2(x, z))) };
  const gore = (K, wide) => { const w = (wide ? 66 : 294 / 9) * Math.PI / 180; return sheet(K, 'balloon_gore' + (wide ? 'w' : 'n'), wide ? 12 : 6, 20, (u, v) => { const a = (u - 0.5) * w, q = ENV(v), k = u < 0 || u > 1 ? 1 - 0.055 * (1 + (Math.max(-u, u - 1)) * 2 * (wide ? 7 : 3.2)) : puffy(u, w); return [Math.sin(a) * q[0] * k, q[1], Math.cos(a) * q[0] * k]; }); };
  const flagGeo = (K) => sheet(K, 'balloon_flag', 12, 3, (u, v) => { const T = [[-0.1, 0.075], [-0.04, 0.08], [0.04, 0.08], [0.1, 0.075], [0.075, 0.03], [0.04, -0.04], [0.016, -0.1], [0, -0.115], [-0.016, -0.1], [-0.04, -0.04], [-0.075, 0.03], [-0.098, 0.066]], x = ((u % 1) + 1) % 1 * 12, i = Math.floor(x) % 12, f = x - Math.floor(x), p = T[i], q = T[(i + 1) % 12], k = Math.sin(v * Math.PI), c = 0.012 * -Math.cos(v * Math.PI); const w = Math.pow(k, 0.35); return [mix(p[0], q[0], f) * w, mix(p[1], q[1], f) * w, c]; });
  const S_NECK = spline([[-0.62, 0.3, 0.34], [-0.36, 0.46, 0.4], [-0.1, 0.58, 0.345], [0.1, 0.55, 0.275], [0.26, 0.42, 0.24], [0.42, 0.35, 0.26], [0.58, 0.38, 0.32]]);      // [높이, 앞뒤, 굵기]
  const neckAt = (u, v, o) => { const e = 0.01, c = S_NECK(v), a = S_NECK(held(v - e, 0, 1)), b = S_NECK(held(v + e, 0, 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l, t = u * TAU, r = c[2] + (o || 0), cz = Math.cos(t) * r; return [Math.sin(t) * r, c[0] - tz * cz, c[1] + ty * cz]; };
  const ZAP = (() => {
    const P0 = [[-0.37, 1.02, 0.25], [0.6, 1.02, 0.25], [0.36, 0.47, 0.11], [1.0, 0.45, 0.25], [-0.2, -1.035, 0.17], [-0.1, -0.31, 0.1], [-1.0, -0.31, 0.25]], out = [];
    P0.forEach((p, i) => {
      const a = P0[(i + 6) % 7], b = P0[(i + 1) % 7], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), A = [p[0] + u[0] / lu * p[2], p[1] + u[1] / lu * p[2]], B = [p[0] + v[0] / lv * p[2], p[1] + v[1] / lv * p[2]];
      for (let j = 0; j < 11; j++) { const t = j / 10; out.push([A[0] * (1 - t) * (1 - t) + 2 * p[0] * t * (1 - t) + B[0] * t * t, A[1] * (1 - t) * (1 - t) + 2 * p[1] * t * (1 - t) + B[1] * t * t]); }
    });
    return out;
  })();
  const ZLEN = (() => { const L = [0]; ZAP.forEach((p, i) => { const q = ZAP[(i + 1) % ZAP.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); return L; })();
  const zapAt = (u) => { const L = ZLEN[ZLEN.length - 1], s = ((u % 1) + 1) % 1 * L; let i = 0; while (ZLEN[i + 1] < s) i++; const f = (s - ZLEN[i]) / (ZLEN[i + 1] - ZLEN[i] || 1), p = ZAP[i], q = ZAP[(i + 1) % ZAP.length]; return [mix(p[0], q[0], f), mix(p[1], q[1], f)]; };
  const ZSEG = ZAP.map((p, i) => { const q = ZAP[(i + 1) % ZAP.length], dx = q[0] - p[0], dy = q[1] - p[1]; return [p[0], p[1], dx, dy, dx * dx + dy * dy || 1, q[1]]; });
  const zapDist = (x, y) => { let m = 9, inside = false; for (const e of ZSEG) { const ax = x - e[0], ay = y - e[1]; let t = (ax * e[2] + ay * e[3]) / e[4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = ax - e[2] * t, v = ay - e[3] * t, d = u * u + v * v; if (d < m) m = d; if (e[1] > y !== e[5] > y && ax < e[2] * ay / e[3]) inside = !inside; } m = Math.sqrt(m); return inside ? m : -m; };
  const ZEDGE = steps(7, (t, i) => [ZAP[i * 11 + 10], ZAP[(i * 11 + 11) % 77]]);
  const zapSoft = (x, y) => { let s = 0; for (const [p, q] of ZEDGE) { const dx = q[0] - p[0], dy = q[1] - p[1], t = held(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1); const u = x - p[0] - dx * t, v = y - p[1] - dy * t; s += Math.exp(-Math.sqrt(u * u + v * v) / 0.1); } return -0.1 * Math.log(s) + 0.04; };
  const zapZ = (x, y) => { const d = zapDist(x, y); if (d <= 0) return 0; const m = held(d / 0.16, 0, 1), q = mix(d, Math.max(zapSoft(x, y), d * 0.55), m * m * (3 - 2 * m)), k = 1 - Math.min(q / 0.36, 1); return 0.6 * Math.sqrt(1 - Math.pow(k, 2.3)) + 0.06 * (1 - k); };
  const zapGeo = (K) => sheet(K, 'bolt_body', 92, 26, (u, v) => { const p = zapAt(u), k = Math.abs(v - 0.5) * 2, s = 1 - Math.pow(k, 1.9), x = 0.03 + (p[0] - 0.03) * s, y = 0.03 + (p[1] - 0.03) * s; return [x, y, (v < 0.5 ? 1 : -1) * (k < 1e-6 ? 0 : zapZ(x, y))]; }, false, 3);
  const BOLT = { c: [0.03, 0.03, 0], f: (x, y, z) => { const h = zapZ(x, y); return h > 0 ? Math.abs(z) / h : 3; } };
  const STORM = melt(0.028, [[0, 0, 0, 0.3], [0.4, 0.02, 0.08, 0.21], [-0.42, 0, 0.05, 0.2], [0.24, -0.02, 0.4, 0.22], [-0.2, 0.03, 0.42, 0.21], [0.02, -0.06, 0.46, 0.19], [0.03, 0.02, -0.42, 0.2], [0.25, 0.03, -0.38, 0.21], [-0.22, -0.02, -0.4, 0.22], [0.4, -0.04, -0.2, 0.18], [-0.4, 0.03, -0.2, 0.19], [0.42, 0.0, 0.3, 0.16], [-0.42, -0.03, 0.28, 0.17]]);

  Object.assign(P.EN = P.EN || {}, {
    '몽글구름': 'Cloudette', '뒤척이기': 'Toss and Turn', '비 올 것 같아, 나 때문에': 'Looks like rain. My fault', '노을 몽글구름': 'Sunset Cloudette',
    '무지개롱': 'Rainbowie', '무지개 펴기': 'Rainbow Stretch', '끝에 보물 없어, 그만 파!': 'No treasure here! Stop digging', '밤하늘 무지개롱': 'Midnight Rainbowie',
    '아기천사': 'Angelkin', '파닥 인사': 'Flutter Hello', '고리가 자꾸 삐뚤어져요': 'My halo won\'t stay straight', '딸기 아기천사': 'Berry Angelkin',
    '둥실기구': 'Balloonie', '바람 타기': 'Wind Ride', '모래주머니 누가 뺐어!': 'Hey! Who took my sandbag?', '민트 둥실기구': 'Mint Balloonie',
    '빗방울톡': 'Raindroppy', '웅덩이 점프': 'Puddle Jump', '우산 놓고 왔지?': 'Forgot your umbrella, huh?', '포도 빗방울톡': 'Grape Raindroppy',
    '그리핀핀': 'Griffie', '날개 뽐내기': 'Wing Flex', '새야? 사자야? 둘 다!': 'Bird? Lion? Both!', '은빛 그리핀핀': 'Silver Griffie',
    '우아백조': 'Swanette', '백조의 호수': 'Swan Lake', '우아한 건 위쪽만': 'Elegant from the water up', '흑진주 우아백조': 'Black Pearl Swanette',
    '찌릿번개': 'Zappy Bolt', '번개 치기': 'Lightning Strike', '머리 섰네? 내가 그랬지': 'Nice hair. I did that', '체리 찌릿번개': 'Cherry Zappy Bolt',
    '부위:구름 뭉치': 'the cloud puff', '부위:구름 발': 'the cloud foot', '부위:무지개 끝': 'the rainbow edge', '부위:천사 고리': 'the halo', '부위:꼭대기 고리': 'the top loop', '부위:바구니': 'the basket', '부위:물방울 끝': 'the drop tip', '부위:긴 목': 'the long neck', '부위:번개 끝': 'the bolt tip',
  });

  P.addDolls(10, [
    {
      type: { id: 'cloudy', name: '몽글구름', icon: '☁️', r: 3.4, weight: 0.2, pick: 3, trait: 'calm', trick: '뒤척이기', as: 'roll', color: '#ffffff', belly: '#e3d6ff', line: '비 올 것 같아, 나 때문에', badge: '#a9c8ff' },
      parts: [{ name: '구름 뭉치', a: [-0.66, -0.22, 0.04], b: [-0.92, -0.24, 0.04], rad: 0.24, k: 1.0 }, { name: '구름 뭉치', a: [0.66, -0.26, 0.04], b: [0.92, -0.3, 0.04], rad: 0.24, k: 1.0 }],
      skin: { bare: true, felt: true, seam: false, eye: '#6f86e8', body: '#fdfcff', belly: '#e3d6ff', fluff: 0, thread: 'rgba(130,110,190,', label: [-0.78, -0.62, -0.22] },
      hair: null,
      rig: { arm: [0.72, -0.44, 0.44], lift: 0.8 },
      paint(g, D) { g.globalAlpha = 0.6; g.fillStyle = '#fdfcff'; g.fillRect(0, 0, D.W, D.H); g.globalAlpha = 1; creases(g, D, cloudR, CLOUD, '172,150,236', [-0.12, -0.95]); },
      build(K) {
        const S = solid(CLOUD), odd = isOdd(K), lilac = satin(K, odd ? '#ff8f8a' : '#b9a2f5'), thread = felt(K, odd ? '#ff8f7a' : '#b8a4f2'), white = lit(felt(K, K.S.body), 1.18), rose = lit(kept(K, 'satin', odd ? '#9a86f0' : '#ffa6cd'), 1.2);
        K.add(K.blob('cloudy_body', cloudR, 72, 48), hide(K, 1.22), 0, 0, 0, 1, 1, 1, true);
        both((k) => { eyeOn(K, S, k * 0.3, -0.1, 0.13, felt(K, odd ? '#a8567a' : '#7d6bc4')); cheekOn(K, S, k * 0.5, -0.27, 0.105); });
        mouthOn(K, S, 0, -0.19, 0.085);
        cord(K, 'cloudy_c1', thread, curl(S, pin(S, 0.1, 0.52), 0.2, 1.35, 1, 2.6), 0.017);
        cord(K, 'cloudy_c2', thread, curl(S, pin(S, -0.6, 0.3), 0.15, 1.3, -1, 0.6), 0.015);
        cord(K, 'cloudy_c3', thread, curl(S, pin(S, 0.64, 0.2), 0.13, 1.3, 1, 2.6), 0.015);
        cord(K, 'cloudy_c4', thread, curl(S, pin(S, -0.38, 0.08, -1), 0.19, 1.35, 1, 2.6), 0.017);
        cord(K, 'cloudy_c5', thread, curl(S, pin(S, 0.42, -0.06, -1), 0.17, 1.3, -1, 0.6), 0.016);
        both((k) => { K.add(K.SPH, lilac, k * 0.29, -0.9, 0.44, 0.19, 0.105, 0.24, true); K.add(K.SPH, white, k * 0.29, -0.8, 0.36, 0.15, 0.1, 0.15); });
        arms(K, white, 0.74, -0.52, 0.5, 0.13, 0.19, 0.6);
        const N = 48, wide = Array.from({ length: N }, (_, i) => Math.hypot(...[0, 2].map((e) => girth(S, i / N * TAU, -0.5).p[e]))), tight = wide.map((_, i) => { let m = 0; for (let j = -4; j <= 4; j++) m = Math.max(m, wide[(i + j + N) % N] * Math.cos(j / N * TAU) - Math.abs(j) * 0.003); return m; }), at = (a) => { const x = (a / TAU + 1) % 1 * N, i = Math.floor(x), f = x - i; return mix(tight[i % N], tight[(i + 1) % N], f * f * (3 - 2 * f)); };
        K.add(sheet(K, 'cloudy_ribbon', 8, 64, (u, v) => { const a = v * TAU, t = u * TAU, r = at(a) + 0.012 + Math.cos(t) * 0.018; return [Math.sin(a) * r, -0.5 + Math.sin(t) * 0.068 + 0.02 * Math.cos(a), Math.cos(a) * r]; }, true), rose, 0, 0, 0, 1, 1, 1, true);
        const F = at(0) + 0.02, drop = kept(K, 'jelly', odd ? '#ffc93c' : '#4fb6ff'), drop2 = kept(K, 'jelly', odd ? '#ffa3c4' : '#8fd4ff');
        K.bow(rose, 0, -0.47, F + 0.03, 0.17);
        [[-0.11, -0.79, 0.115, drop], [0.1, -0.72, 0.092, drop2]].forEach((e, i) => {
          const z = F + 0.02 - (i ? 0.02 : 0.04);
          K.add(K.tube('cloudy_t' + i, [[0, -0.5, F + 0.03, 0.013], [e[0] * 0.7, -0.57, F + 0.04, 0.013], [e[0], e[1] + e[2], z, 0.013]], 10, 6), rose, 0, 0, 0, 1, 1, 1);
          clean(K, tear(K), e[3], e[0], e[1], z, e[2] * 1.05, e[2] * 1.2, e[2], true);
          K.add(K.SPH, flat(K, '#ffffff'), e[0] - e[2] * 0.32, e[1] - e[2] * 0.25, z + e[2] * 0.66, e[2] * 0.13, e[2] * 0.24, e[2] * 0.08).rotation.z = -0.35;
        });
      },
    },
    {
      type: { id: 'rainbow', name: '무지개롱', icon: '🌈', r: 3.7, weight: 0.3, pick: 2, trait: 'active', trick: '무지개 펴기', as: 'bear', color: '#fbfaff', belly: '#ff7a86', line: '끝에 보물 없어, 그만 파!', badge: '#bfe3ff' },
      parts: [{ name: '구름 발', a: [0.7, -0.78, 0.1], b: [0.86, -0.82, 0.3], rad: 0.2, k: 1.0, twin: true }, { name: '무지개 끝', a: [0.72, 0.1, 0], b: [0.9, 0.12, 0], rad: 0.22, k: 1.05, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#5a7fe0', body: '#fbfaff', belly: '#ff7a86', fluff: 0, thread: 'rgba(130,120,180,', label: [0.93, -0.3, -0.24] },
      hair: null,
      rig: { arm: [0.56, -0.5, 0.6], lift: 0.9 },
      paint(g, D) { g.globalAlpha = 0.6; g.fillStyle = '#fbfaff'; g.fillRect(0, 0, D.W, D.H); g.globalAlpha = 1; creases(g, D, outer(NEST, NC), NEST, '150,170,240', [-0.55, -1.05], NC); },
      build(K) {
        const odd = isOdd(K), hue = odd ? ['#5b4bc4', '#7a5fe0', '#a67af0', '#d98ff0', '#ff9fd0', '#ffc9a8'] : ['#ff6f7d', '#ff9f4d', '#ffd94f', '#63d58c', '#55b8ff', '#a584f5'];
        const white = lit(felt(K, K.S.body), 1.12), thread = kept(K, 'felt', '#fff6ff');
        hue.forEach((c, i) => K.add(band(K, i), lit(kept(K, 'satin', c), 1.28), 0, 0, 0, 1, 1, 1, true));
        K.add(K.HI, lit(kept(K, 'satin', odd ? '#8b78e0' : '#cdeaff'), 1.15), 0, -0.04, -0.04, 0.36, 0.38, 0.55, true);
        const back = ell(0.36, 0.38, 0.55, 0, -0.04, -0.04), q = seat(K, pin(back, 0, 0.04, -1), 0.005), sun = lit(kept(K, 'satin', odd ? '#ffe9b0' : '#ffdc58'), 1.2), beam = lit(kept(K, 'satin', odd ? '#ffc58f' : '#ffb04a'), 1.2), rosy = kept(K, 'satin', '#ff9a8c');
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; K.add(K.SPH, beam, Math.cos(a) * 0.17, Math.sin(a) * 0.17, -0.004, 0.05, 0.032, 0.026, false, q).rotation.z = a; }
        K.add(K.SPH, sun, 0, 0, 0, 0.15, 0.15, 0.05, true, q); both((k) => { K.add(K.ARC, K.INK, k * 0.056, 0.012, 0.047, 0.026, 0.024, 0.016, false, q); K.add(K.SPH, rosy, k * 0.092, -0.022, 0.036, 0.022, 0.014, 0.01, false, q); });
        K.add(K.ARC, K.INK, 0, -0.022, 0.05, 0.03, 0.026, 0.016, false, q).rotation.z = Math.PI;
        const S = solid(NEST, NC);
        K.add(K.blob('rainbow_nest', outer(NEST, NC), 50, 34), hide(K, 1.22), NC[0], NC[1], NC[2], 1, 1, 1, true);
        both((k) => { eyeOn(K, S, k * 0.28, -0.38, 0.13, felt(K, odd ? '#6a4fc0' : '#7f8fd0')); cheekOn(K, S, k * 0.5, -0.54, 0.1); });
        mouthOn(K, S, 0, -0.465, 0.085);
        arms(K, white, 0.68, -0.66, 0.68, 0.12, 0.17, 0.7);
        both((k) => K.add(K.blob('rainbow_puff', outer(PUFF, [0, 0, 0]), 32, 22), white, k * 0.67, -0.735, 0.02, 1.1, 1.03, 1.34, true));
        for (let j = 0; j < 7; j++) { const A = j / 6 * Math.PI; for (let i = 0; i < 6; i++) { const r = 0.925 - i * 0.118, z = -DEEP[i] * 0.93 - 0.01; for (const o of i ? [-0.024, 0.024] : [-0.03]) K.add(K.SPH, thread, -Math.cos(A) * (r + o), -0.04 + Math.sin(A) * (r + o), z, 0.02, 0.011, 0.012).rotation.z = Math.PI - A; } }
      },
    },
    {
      type: { id: 'angel', name: '아기천사', icon: '👼', r: 3.6, weight: 0.28, pick: 2, trait: 'shy', trick: '파닥 인사', as: 'chick', color: '#ffeab8', belly: '#ffffff', line: '고리가 자꾸 삐뚤어져요', badge: '#ffc9d8' },
      parts: [{ name: '날개', a: [0.7, 0.0, -0.5], b: [1.25, 0.28, -0.62], rad: 0.2, k: 1.05, twin: true }, { name: '천사 고리', a: [0, 0.94, -0.1], b: [0, 1.2, -0.05], rad: 0.22, k: 0.75 }],
      skin: { bare: true, felt: true, seam: false, eye: '#5c86e6', body: '#ffeab8', belly: '#ffffff', fluff: 0, thread: 'rgba(170,130,80,', label: [0.7, -0.84, -0.5] },
      hair: null,
      rig: { arm: [0.56, -0.4, 0.26], lift: 0.9 },
      build(K) {
        const odd = isOdd(K), hair = lit(felt(K, K.S.body), 1.16), skin = lit(kept(K, 'felt', '#ffecdc'), 1.3), white = lit(kept(K, 'satin', '#ffffff'), 1.2), down = lit(kept(K, 'felt', '#ffffff'), 1.18), gold = lit(kept(K, 'satin', '#ffc93f'), 1.2), sash = kept(K, 'satin', odd ? '#7ed8c0' : '#86b8ff');
        const HEAD = ell(0.74, 0.66, 0.66, 0, 0.24, 0.08), ball = () => 1;
        K.add(K.blob('angel_face', ball, 32, 22), skin, 0, 0.24, 0.08, 0.74, 0.66, 0.66, true);
        both((k) => { eyeOn(K, HEAD, k * 0.29, 0.12, 0.135, felt(K, odd ? '#b5607c' : '#b98a5a')); cheekOn(K, HEAD, k * 0.47, -0.05, 0.11); });
        mouthOn(K, HEAD, 0, 0.02, 0.09);
        const H = ell(0.81, 0.71, 0.7, 0, 0.29, -0.03);
        K.add(K.blob('angel_cap', ball, 28, 20), hair, 0, 0.29, -0.03, 0.8, 0.7, 0.69, true);
        const put = (x, y, z, r, i) => K.add(yarn(K, i % 2 ? 1 : -1), hair, 0, 0, 0, r * 1.24, r * 1.24, r * 1.3, true, seat(K, ray(H, x, y, z), -0.02)).rotation.z = i * 1.3;
        [[0.02, 0.8, 0.72, 0.225], [-0.5, 0.68, 0.7, 0.205], [0.52, 0.68, 0.68, 0.205], [-0.86, 0.3, 0.52, 0.19], [0.86, 0.3, 0.5, 0.19], [-1, -0.16, 0.4, 0.175], [1, -0.16, 0.38, 0.175], [-0.32, 1, 0.12, 0.23], [0.36, 1, 0.1, 0.23], [-0.92, 0.72, -0.05, 0.22], [0.92, 0.72, -0.05, 0.22], [-1, 0.1, -0.18, 0.22], [1, 0.1, -0.18, 0.22],
          [0, 0.9, -0.6, 0.23], [-0.66, 0.55, -0.72, 0.23], [0.66, 0.55, -0.72, 0.23], [0, 0.28, -1, 0.24], [-0.82, -0.1, -0.72, 0.21], [0.82, -0.1, -0.72, 0.21], [-0.36, -0.28, -0.95, 0.22], [0.38, -0.28, -0.95, 0.22], [0.01, -0.62, -0.9, 0.18]].forEach((e, i) => put(e[0], e[1], e[2], e[3], i));
        K.add(K.tube('angel_stalk', [[0, 0.9, -0.3, 0.028], [0, 1.06, -0.38, 0.024], [0, 1.2, -0.34, 0.024]], 10, 6), gold, 0, 0, 0, 1, 1, 1);
        K.add(hoop(K, 0.18, 40, 10), gold, 0, 1.2, -0.04, 0.3, 0.3, 0.3, true).rotation.x = 0.12;
        K.add(frill(K, 'angel_skirt', 13, [[0, -0.97, 0], [0.6, -0.965, 0.0], [0.87, -0.955, 0.045], [0.9, -0.93, 0.05], [0.83, -0.78, 0.042], [0.66, -0.56, 0.02], [0.48, -0.36, 0], [0.3, -0.24, 0], [0, -0.22, 0]]), white, 0, 0, 0, 1, 1, 1, true);
        K.add(frill(K, 'angel_tier', 11, [[0.55, -0.6, 0], [0.8, -0.665, 0.04], [0.845, -0.66, 0.05], [0.81, -0.58, 0.045], [0.68, -0.46, 0.02], [0.52, -0.38, 0], [0.3, -0.32, 0]], 1), white, 0, 0, 0, 1, 1, 1, true);
        K.add(trim(K, 'angel_trim', 13, 0.903, -0.935, 0.05, 0.022), sash, 0, 0, 0, 1, 1, 1); K.add(trim(K, 'angel_trim2', 11, 0.85, -0.664, 0.05, 0.021, 1), sash, 0, 0, 0, 1, 1, 1);
        K.add(hoop(K, 0.13), sash, 0, -0.42, 0, 0.53, 0.5, 0.5, true);
        K.bow(sash, 0, -0.38, -0.6, 0.21);
        both((k) => K.add(K.SPH, white, k * 0.18, -0.33, 0.5, 0.2, 0.09, 0.11, true).rotation.set(0.5, k * 0.3, -k * 0.25)); K.add(K.SPH, gold, 0, -0.33, 0.6, 0.055, 0.055, 0.04);
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, white, k * 0.6, -0.45, 0.26, 0.2, 0.175, 0.2, true);
          K.add(K.SPH, skin, k * 0.7, -0.6, 0.4, 0.12, 0.155, 0.125, true).rotation.z = k * 0.55;
          K.tag('');
          K.add(K.SPH, skin, k * 0.26, -0.9, 0.82, 0.16, 0.11, 0.18, true);
          const w = K.group(k * 0.36, -0.12, -0.56); w.rotation.y = k * 0.32; w.scale.x *= k;
          const long = feather(K, 'cloud_quill', { w: 0.17, th: 0.075, bend: 0.1, side: -0.12, p: 1.7, nu: 10, nv: 7 }), tip = lit(kept(K, 'felt', odd ? '#ffd0dc' : '#d3e3ff'), 1.12);
          [[-2.1, 0.68], [-1.8, 0.86], [-1.5, 0.98], [-1.19, 1.03], [-0.88, 0.98]].forEach((e, i) => clean(K, long, tip, 0.06, 0.02, -0.02 - i * 0.012, e[1], e[1], e[1], true, w).rotation.z = e[0]);
          [[-2.0, 0.44], [-1.66, 0.55], [-1.32, 0.62], [-0.96, 0.62]].forEach((e, i) => clean(K, long, down, 0.05, 0.03, 0.05 - i * 0.01, e[1], e[1], e[1] * 1.1, true, w).rotation.z = e[0]);
          [[-2.0, 0.44], [-1.66, 0.55], [-1.32, 0.62], [-0.96, 0.62]].forEach((e, i) => clean(K, long, down, 0.05, 0.03, -0.1 - i * 0.01, e[1], e[1], -e[1] * 1.1, true, w).rotation.z = e[0]);
          K.add(K.SPH, down, 0.1, 0.05, -0.02, 0.17, 0.15, 0.14, true, w);
        });
      },
    },
    {
      type: { id: 'balloon', name: '둥실기구', icon: '🎈', r: 3.8, weight: 0.32, pick: 2, trait: 'active', trick: '바람 타기', as: 'waddle', color: '#ff7d6e', belly: '#fff0d4', line: '모래주머니 누가 뺐어!', badge: '#b5ecdf' },
      parts: [{ name: '꼭대기 고리', a: [0, 0.92, 0], b: [0, 1.14, 0], rad: 0.12, k: 0.9 }, { name: '바구니', a: [0.2, -0.78, 0.1], b: [0.36, -0.86, 0.1], rad: 0.18, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#2f9f94', body: '#ff7d6e', belly: '#fff0d4', fluff: 0, thread: 'rgba(160,60,50,', label: [0.72, -0.02, -0.54] },
      hair: null,
      rig: { arm: [0.9, -0.02, 0.36], lift: 1.0 },
      build(K) {
        const odd = isOdd(K), red = lit(satin(K, K.S.body), 1.22), cream = lit(satin(K, K.S.belly), 1.16), teal = kept(K, 'satin', odd ? '#ff8f7a' : '#35bfae'), sun = lit(kept(K, 'felt', '#ffd046'), 1.1), white = lit(kept(K, 'felt', '#ffffff'), 1.1), S = BAG, rope = kept(K, 'felt', '#d9a86a'), sand = kept(K, 'felt', '#ffe2ad');
        const G = K.group(0, 0, 0);
        K.add(gore(K, true), cream, 0, 0, 0, 1, 1, 1, true, G);
        for (let i = 0; i < 9; i++) { const q = K.group(0, 0, 0); q.rotation.y = (33 + (i + 0.5) * 294 / 9) * Math.PI / 180; K.add(gore(K, false), i % 2 ? cream : red, 0, 0, 0, 1, 1, 1, true, q); }
        both((k) => { eyeOn(K, S, k * 0.28, 0.16, 0.13, felt(K, odd ? '#3a9a86' : '#c2604f')); cheekOn(K, S, k * 0.42, -0.02, 0.1); });
        mouthOn(K, S, 0, 0.06, 0.095);
        const lid = [[0.02, 1.03, 0], [0.12, 1.02, 0], [0.24, 0.995, 0.06], [0.27, 0.965, 0.08], [0.2, 0.95, 0.02], [0.02, 0.95, 0]];
        K.add(frill(K, 'balloon_lid', 8, lid), teal, 0, 0, 0, 1, 1, 1, true);
        K.add(hoop(K, 0.27, 24), sun, 0, 1.08, 0, 0.09, 0.09, 0.09, true).rotation.set(HALF, 0, 0.5);
        K.add(frill(K, 'balloon_skirt', 12, [[0.3, -0.48, 0], [0.475, -0.51, 0], [0.52, -0.57, 0.025], [0.57, -0.665, 0.06], [0.55, -0.69, 0.06], [0.46, -0.65, 0.03], [0.34, -0.62, 0], [0.2, -0.62, 0]]), teal, 0, 0, 0, 1, 1, 1, true);
        const flag = flagGeo(K);
        const span = (a0, a1, n, id) => { const at = (t) => lift(girth(S, mix(a0, a1, t), -0.17 - 0.07 * Math.sin(t * Math.PI)), 0.02); cord(K, 'balloon_line' + id, white, steps(9, at), 0.014, 12); for (let i = 0; i < n; i++) { const s = at((i + 0.5) / n), q = seat(K, s, 0.012); K.add(flag, [sun, teal, white][(i + id) % 3], 0, -0.09, 0, 1.22, 1.22, 1, false, q); } };
        span(-0.576, 0.576, 4, 0); for (let i = 0; i < 9; i += 1) { const a = (33 + i * 294 / 9) * Math.PI / 180; span(a, a + 294 / 9 * Math.PI / 180, 2, i + 1); }
        arms(K, red, 0.94, -0.06, 0.42, 0.13, 0.19, 0.75);
        const wick = K.weave('balloon_wicker', (g, w, h) => {
          g.fillStyle = 'rgb(201,141,82)'; g.fillRect(0, 0, w, h); const c = 16, r = 10.67;
          for (let j = 0; j * r < h; j++) for (let i = 0; i * c < w; i++) { const x = i * c, y = j * r, up = (i + j) % 2; g.fillStyle = up ? 'rgb(227,173,110)' : 'rgb(211,154,92)'; g.beginPath(); g.ellipse(x + c / 2, y + r / 2, up ? c * 0.56 : c * 0.3, up ? r * 0.4 : r * 0.56, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,70,30,.35)'; g.lineWidth = 1; g.stroke(); }
        }, 256, 128);
        const box = K.blob('balloon_box', K.boxy(4.5), 32, 18);
        K.add(box, wick, 0, -0.875, 0, 0.41, 0.125, 0.38, true);
        K.add(sheet(K, 'balloon_rim', 8, 40, (u, v) => { const a = v * TAU, t = u * TAU, r = Math.pow(Math.pow(Math.abs(Math.sin(a)), 3.4) + Math.pow(Math.abs(Math.cos(a)), 3.4), -1 / 3.4) * 0.39 + Math.cos(t) * 0.035; return [Math.sin(a) * r, -0.775 + Math.sin(t) * (0.034 + 0.008 * Math.cos(a * 20)), Math.cos(a) * r * 0.95]; }, true), rope, 0, 0, 0, 1, 1, 1, true);
        both((k) => { for (const z of [0.28, -0.28]) {
          K.add(K.tube('balloon_rope' + k + (z > 0 ? 'f' : 'b'), [[k * 0.33, -0.58, z, 0.021], [k * 0.32, -0.78, z, 0.021]], 5, 6), rope, 0, 0, 0, 1, 1, 1);
          const q = K.group(k * 0.43, -0.885, z * 0.72); K.add(K.SPH, sand, 0, 0, 0, 0.08, 0.092, 0.08, true, q); K.add(K.SPH, sand, 0, 0.1, 0, 0.05, 0.035, 0.05, false, q); K.add(hoop(K, 0.35, 14, 5), teal, 0, 0.078, 0, 0.04, 0.05, 0.04, false, q);
        } });
        const b = pin(S, 0, 0.28, -1), puff = (t) => 0.84 + 0.26 * Math.pow(Math.abs(Math.sin(t * 3 + 0.35)), 0.75) - 0.12 * Math.max(-Math.sin(t), 0);
        sew(K, white, S, b, 0.215, 0.165, 0.035, puff); stitch(K, kept(K, 'felt', '#ffd9a8'), steps(24, (t, i) => { const a = i / 24 * TAU, r = puff(a) * 1.18; return near(S, b, Math.cos(a) * 0.215 * r, Math.sin(a) * 0.165 * r); }), 0.012, true);
        both((k) => K.add(K.ARC, K.INK, 0, 0, 0, 0.04, 0.034, 0.03, false, seat(K, near(S, b, k * 0.078, 0), 0.036)).rotation.z = Math.PI);
      },
    },
    {
      type: { id: 'raindrop', name: '빗방울톡', icon: '💧', r: 3.2, weight: 0.2, pick: 3, trait: 'prank', trick: '웅덩이 점프', as: 'frog', color: '#4bb2ff', belly: '#c4ecff', line: '우산 놓고 왔지?', badge: '#ffe38a' },
      parts: [{ name: '물방울 끝', a: [0.04, 0.8, 0], b: [0.3, 1.08, 0], rad: 0.16, k: 0.8 }],
      skin: { bare: true, felt: true, seam: false, eye: '#2f7fe0', body: '#4bb2ff', belly: '#c4ecff', fluff: 0, thread: 'rgba(30,90,170,', label: [0.84, -0.62, -0.42] },
      hair: null,
      rig: { arm: [0.86, -0.3, 0.36], lift: 1.0 },
      build(K) {
        const blue = jelly(K, K.S.body), pale = jelly(K, '#a9e0ff'), foam = jelly(K, '#bfe9ff'), sun = kept(K, 'jelly', '#ffd23e'), S = DROPS, shine = flat(K, '#ffffff');
        K.add(dropGeo(K), blue, 0, 0, 0, 1, 1, 1, true); K.add(K.SPH, blue, 0, -0.32, 0, 0.8, 0.62, 0.78);
        both((k) => { eyeOn(K, S, k * 0.33, -0.2, 0.135, jelly(K, '#2a6fd0')); cheekOn(K, S, k * 0.56, -0.38, 0.115, '#ff9fc4'); });
        mouthOn(K, S, 0, -0.28, 0.1);
        sew(K, shine, S, pin(S, -0.46, 0.13), 0.045, 0.12, 0.008, tilted(0.42, 1.05)); sew(K, shine, S, pin(S, -0.62, -0.06), 0.03, 0.036, 0.008);
        both((k) => { sew(K, pale, S, pin(S, 0.6, -0.55, k), 0.055, 0.17, 0.012, tilted(0.36, 0.95)); sew(K, pale, S, pin(S, 0.4, -0.73, k), 0.05, 0.05, 0.012); });
        for (const e of [[0.55, 0.16, 0.035, 1], [0.44, 0.3, 0.024, 1], [0.64, 0.02, 0.02, 1], [-0.3, 0.24, 0.04, -1], [-0.16, 0.36, 0.026, -1]]) sew(K, pale, S, pin(S, e[0], e[1], e[3]), e[2], e[2], 0.008);
        const w = pin(S, 0.1, -0.22, -1); [0.14, 0.27].forEach((r, i) => cord(K, 'raindrop_wave' + i, pale, loop(S, w, r, r * 0.72, 17).concat([near(S, w, r, 0)]), 0.017, 34)); sew(K, pale, S, w, 0.045, 0.034, 0.014);
        arms(K, blue, 0.9, -0.42, 0.42, 0.13, 0.2, 0.75);
        const cap = K.group(-0.33, 0.585, 0.17); cap.rotation.set(0.3, 0, 0.62); cap.scale.setScalar(1.12);
        K.add(K.turn('raindrop_hat', [[0, -0.02], [0.2, -0.015], [0.33, -0.045], [0.355, -0.02], [0.325, 0.02], [0.24, 0.055], [0.205, 0.1], [0.19, 0.2], [0.12, 0.275], [0, 0.295]], 34, 28), sun, 0, 0, 0, 1, 1, 1, true, cap);
        K.add(K.ring(0.1), kept(K, 'satin', '#ff9a3c'), 0, 0.095, 0, 0.208, 0.208, 0.3, false, cap).rotation.x = HALF;
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; K.add(K.SPH, kept(K, 'gloss', '#fff6cf'), Math.sin(a) * 0.29, 0.043, Math.cos(a) * 0.29, 0.02, 0.008, 0.01, false, cap).rotation.y = a; }
        K.add(K.SPH, kept(K, 'gloss', '#ff9a3c'), 0, 0.3, 0, 0.035, 0.025, 0.035, false, cap);
        K.add(splash(K), foam, 0, 0, 0, 1, 1, 1, true);
        both((k) => K.add(K.SPH, blue, k * 0.3, -0.88, 0.76, 0.17, 0.115, 0.2, true));
        for (let i = 0; i < 8; i++) { const a = (i * TAU - 0.6) / 8, H = crest(a), r = 0.79 + 0.75 * H; if (i % 3 !== 1) K.add(K.SPH, foam, Math.sin(a) * (r + 0.03), -0.985 + H + 0.05 + (i % 2) * 0.03, Math.cos(a) * (r + 0.03), 0.042, 0.05, 0.042); }
      },
    },
    {
      type: { id: 'griffin', name: '그리핀핀', icon: '🦅', r: 4.5, weight: 0.56, pick: 1, trait: 'active', trick: '날개 뽐내기', as: 'bear', color: '#f3b45a', belly: '#fff6de', line: '새야? 사자야? 둘 다!', badge: '#a8dcf5' },
      parts: [{ name: '날개', a: [0.56, 0.0, -0.5], b: [1.16, 0.6, -0.62], rad: 0.22, k: 1.15, twin: true }, { name: '귀깃', a: [0.42, 0.82, 0.0], b: [0.66, 1.2, -0.06], rad: 0.12, k: 0.75, twin: true }, { name: '꼬리', a: [0.5, -0.82, -0.7], b: [1.1, -0.36, -0.55], rad: 0.17, k: 0.9 }],
      skin: { bare: true, seam: false, eye: '#e08a1e', body: '#f3b45a', belly: '#fff6de', fluff: 0.3, thread: 'rgba(150,90,30,', label: [-0.76, -0.6, -0.42] },
      hair: [820, 0.032, 0.009],
      rig: { arm: [0.3, -0.72, 0.54], lift: -1.2 },
      build(K) {
        const { felt, kept } = P.dollKit, odd = isOdd(K), fur = K.body(), tan = K.part(K.S.body), pale = lit(K.part(K.S.belly), 1.14), snow = lit(felt(K, K.S.belly), 1.16), honey = lit(kept(K, 'felt', odd ? '#c9d6f5' : '#ffd98a'), 1.12), brown = lit(kept(K, 'felt', odd ? '#5f6fae' : '#c9793a'), 1.1), beak = kept(K, 'gloss', '#ffb52e'), dark = kept(K, 'gloss', '#e58a1c');
        K.add(egg(K), fur, 0, -0.42, -0.02, 0.74, 0.58, 0.7, true);
        both((k) => {
          K.add(K.SPH, tan, k * 0.52, -0.66, -0.02, 0.34, 0.33, 0.42, true).userData.hairy = true;
          K.add(K.SPH, tan, k * 0.6, -0.89, 0.42, 0.2, 0.11, 0.25, true); for (const j of [-1, 0, 1]) K.add(bean(K), tan, k * 0.6 + j * 0.105, -0.9, 0.6, 0.075, 0.08, 0.09);
        });
        const H = ell(0.72, 0.64, 0.66, 0, 0.36, 0.1), head = K.add(egg(K), pale, 0, 0.36, 0.1, 0.72, 0.64, 0.66, true); head.userData.hairy = true; head.userData.head = true;
        both((k) => { eyeOn(K, H, k * 0.32, 0.3, 0.135, felt(K, '#a9713a')); sew(K, kept(K, 'felt', '#ff9db0'), H, pin(H, k * 0.52, 0.12), 0.105, 0.065, 0.014); sew(K, brown, H, pin(H, k * 0.33, 0.54), 0.12, 0.05, 0.03, tilted(0.36, -k * 0.35)); });
        K.add(sheet(K, 'griffin_beak', 16, 14, (u, v) => { const c = spline([[0.24, 0.62, 0.155, 0.1], [0.245, 0.75, 0.15, 0.105], [0.21, 0.87, 0.115, 0.09], [0.14, 0.945, 0.07, 0.055], [0.07, 0.955, 0.03, 0.028], [0.05, 0.945, 0, 0]])(v), t = u * TAU, k = held((v - 0.3) * 1.6, 0, 1); return [Math.sin(t) * c[2], c[0] + Math.cos(t) * c[3] * (1 - k * 0.75), c[1] + Math.cos(t) * c[3] * k]; }), beak, 0, 0, 0, 1, 1, 1, true);
        K.add(K.SPH, dark, 0, 0.135, 0.765, 0.085, 0.05, 0.085); both((k) => K.add(K.SPH, K.INK, k * 0.062, 0.303, 0.835, 0.015, 0.012, 0.012));
        const q3 = feather(K, 'griffin_plume', { w: 0.2, th: 0.1, bend: -0.12, p: 1.25, nu: 10, nv: 7 });
        both((k) => { const e = K.group(k * 0.4, 0.78, 0.04); e.rotation.set(-0.1, 0, -k * 0.5); clean(K, q3, brown, 0, 0, -0.04, 0.52, 0.52, 0.52, true, e); clean(K, q3, snow, k * -0.03, 0, 0.02, 0.38, 0.4, 0.4, true, e); });
        const lock = feather(K, 'griffin_lock', { w: 0.24, th: 0.13, bend: -0.16, p: 0.95, nu: 10, nv: 7 });
        [[-0.5, 0.3, snow, 0.1], [0.5, 0.3, snow, 0.1], [0, 0.38, honey, 0.13]].forEach((e) => { const g = K.group(0, 0.93, e[3]); g.rotation.set(-0.5, 0, e[0]); clean(K, lock, e[2], 0, 0, 0, e[1], e[1], e[1], true, g); });
        const ruff = feather(K, 'griffin_ruff', { w: 0.37, th: 0.12, bend: 0.16, p: 1.5, nu: 10, nv: 7 });
        [[13, -0.01, 0.65, 0.45, honey, 2.56, 0], [14, 0.04, 0.655, 0.37, snow, 2.46, 0.5]].forEach((e) => { for (let i = 0; i < e[0]; i++) { const a = (i + e[6]) / e[0] * TAU, g = K.group(Math.sin(a) * e[2] * 0.92, e[1], -0.01 + Math.cos(a) * e[2] * 0.96); g.rotation.y = a; clean(K, ruff, e[4], 0, 0, 0, e[3], e[3], e[3], true, g).rotation.x = e[5]; } });
        both((k) => {
          K.tag('arm' + k);
          clean(K, K.SPH, pale, k * 0.29, -0.62, 0.52, 0.17, 0.25, 0.17, true);
          K.add(bean(K), beak, k * 0.3, -0.86, 0.58, 0.075, 0.12, 0.075, true);
          for (const j of [-1, 0, 1]) { K.add(bean(K), beak, k * 0.3 + j * 0.095, -0.945, 0.68 - Math.abs(j) * 0.03, 0.055, 0.052, 0.13, true).rotation.y = j * 0.45; K.add(bean(K), dark, k * 0.3 + j * 0.15, -0.955, 0.8 - Math.abs(j) * 0.05, 0.03, 0.03, 0.045); }
          K.tag('');
          const w = K.group(k * 0.34, -0.12, -0.52); w.rotation.set(-0.12, k * 0.35, 0); w.scale.x *= k;
          const f = feather(K, 'griffin_quill', { w: 0.155, th: 0.075, bend: 0.12, side: 0.1, p: 1.8, nu: 10, nv: 7 });
          [[-1.75, 0.72], [-1.5, 0.88], [-1.25, 1.0], [-1.0, 1.08], [-0.75, 1.1], [-0.5, 1.02]].forEach((e, i) => clean(K, f, brown, 0.05, 0.02, -0.01 - i * 0.012, e[1], e[1], e[1], true, w).rotation.z = e[0]);
          for (const d of [1, -1]) {
            [[-1.62, 0.56], [-1.32, 0.68], [-1.0, 0.76], [-0.68, 0.74]].forEach((e, i) => clean(K, f, honey, 0.05, 0.03, d * 0.055 - 0.04, e[1], e[1], e[1] * d, true, w).rotation.z = e[0]);
            if (d < 0) [[-1.45, 0.36], [-1.08, 0.44], [-0.7, 0.44]].forEach((e, i) => clean(K, f, snow, 0.05, 0.04, -0.15, e[1] * 1.15, e[1], -e[1], true, w).rotation.z = e[0]);
          }
          K.add(K.SPH, tan, 0.1, 0.06, -0.04, 0.19, 0.17, 0.16, true, w);
        });
        K.add(K.tube('griffin_tail', [[0, -0.55, -0.45, 0.1], [0.1, -0.8, -0.74, 0.09], [0.5, -0.89, -0.78, 0.078], [0.82, -0.8, -0.66, 0.07], [1.03, -0.58, -0.56, 0.06]], 18, 9), tan, 0, 0, 0, 1, 1, 1, true);
        const tuft = K.group(1.03, -0.6, -0.56); tuft.rotation.z = -0.28; for (let i = 0; i < 5; i++) { const g = K.group(0, 0, 0, tuft); g.rotation.y = i / 5 * TAU; clean(K, lock, brown, 0, -0.03, 0.03, 0.34, 0.4, 0.4, true, g).rotation.x = 0.2; }
      },
    },
    {
      type: { id: 'swan', name: '우아백조', icon: '🦢', r: 3.9, weight: 0.36, pick: 2, trait: 'calm', trick: '백조의 호수', as: 'spin', color: '#ffffff', belly: '#ffd3df', line: '우아한 건 위쪽만', badge: '#9fd8ee' },
      parts: [{ name: '긴 목', a: [0, -0.05, 0.62], b: [0, 0.36, 0.4], rad: 0.25, k: 1.15 }, { name: '날개', a: [0.45, 0.3, -0.66], b: [0.78, 0.66, -0.56], rad: 0.2, k: 1.05, twin: true }, { name: '왕관', a: [0, 0.96, 0.36], b: [0, 1.17, 0.33], rad: 0.13, k: 0.7 }],
      skin: { bare: true, felt: true, seam: false, eye: '#8a5bd0', body: '#ffffff', belly: '#ffd3df', fluff: 0, thread: 'rgba(170,140,170,', label: [0.74, -0.7, -0.3] },
      hair: null,
      rig: { arm: [0.7, -0.4, 0.3], lift: 0.9 },
      build(K) {
        const odd = isOdd(K), white = lit(felt(K, K.S.body), odd ? 1.5 : 1.18), blush = lit(felt(K, K.S.belly), 1.14), coral = kept(K, 'gloss', '#ff7d62'), night = kept(K, 'gloss', odd ? '#1d1730' : '#5a4668'), gold = lit(kept(K, 'satin', '#ffc93f'), 1.25), pearl = kept(K, 'gloss', '#fff4fa');
        const bodyR = (x, y, z) => y < 0 ? Math.pow(Math.pow(-y, 2.8) + Math.pow(Math.hypot(x, z), 2.8), -1 / 2.8) : 1;
        K.add(K.blob('swan_body', bodyR, 44, 28), white, 0, -0.46, -0.03, 0.84, 0.54, 0.84, true);
        clean(K, sheet(K, 'swan_neck', 22, 22, neckAt, false, 1.5), white, 0, 0, 0, 1, 1, 1, true);
        const H = ell(0.46, 0.39, 0.42, 0, 0.62, 0.4);
        K.add(K.HI, white, 0, 0.62, 0.4, 0.46, 0.39, 0.42, true);
        both((k) => { eyeOn(K, H, k * 0.25, 0.63, 0.115, felt(K, odd ? '#8c7bc0' : '#c3a3c9')); cheekOn(K, H, k * 0.35, 0.485, 0.075); });
        K.add(K.SPH, night, 0, 0.53, 0.785, 0.125, 0.09, 0.07);
        K.add(sheet(K, 'swan_beak', 16, 12, (u, v) => { const c = spline([[0.535, 0.76, 0.11, 0.09], [0.535, 0.85, 0.11, 0.085], [0.515, 0.93, 0.102, 0.064], [0.495, 1.0, 0.085, 0.038], [0.49, 1.045, 0.045, 0.022], [0.49, 1.055, 0, 0]])(v), t = u * TAU; return [Math.sin(t) * c[2], c[0] + Math.cos(t) * c[3], c[1]]; }), coral, 0, 0, 0, 1, 1, 1, true);
        for (let i = 0; i < 16; i++) { const p = neckAt(i / 16, 0.56 - 0.05 * Math.cos(i / 16 * TAU), 0.02), r = i ? 0.036 : 0.06; K.add(K.SPH, i ? pearl : coral, p[0], p[1], p[2], r, r, r); }
        const f = feather(K, 'swan_quill', { w: 0.135, th: 0.06, bend: 0.1, side: -0.05, p: 2.1, nu: 10, nv: 8 }), bib = feather(K, 'swan_bib', { w: 0.42, th: 0.13, bend: 0.12, p: 1.5, nu: 10, nv: 6 }), g = feather(K, 'swan_down', { w: 0.2, th: 0.09, bend: 0.08, p: 1.7, nu: 10, nv: 7 });
        [[0.21, 6, 0.21, 0.3], [0.3, 7, 0.25, 0.28], [0.385, 6, 0.22, 0.26]].forEach((e, r) => { for (let i = 0; i < e[1]; i++) { const u = (e[1] > 1 ? i / (e[1] - 1) - 0.5 : 0) * e[2] * 2, p = neckAt(u, e[0], 0.0), q = K.group(p[0], p[1], p[2]); q.rotation.y = u * TAU * 0.9; clean(K, bib, r ? white : blush, 0, 0, 0, e[3], e[3], e[3], true, q).rotation.x = [2.95, 2.72, 2.55][r]; } });
        const c = K.group(0, 0.985, 0.36); c.rotation.x = -0.12;
        K.add(sheet(K, 'swan_crown', 6, 50, (u, v) => { const a = v * TAU, t = u * TAU, h = (1 - Math.cos(t)) / 2, H1 = 0.055 + 0.1 * Math.pow(0.5 + 0.5 * Math.cos(a * 5), 1.3), r = 0.15 + 0.035 * h + Math.sin(t) * 0.016; return [Math.sin(a) * r, h * H1, Math.cos(a) * r]; }, true), gold, 0, 0, 0, 1, 1, 1, true, c);
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; K.add(K.SPH, i ? pearl : coral, Math.sin(a) * 0.19, 0.17, Math.cos(a) * 0.19, 0.03, 0.03, 0.03, false, c); }
        both((k) => {
          const w = K.group(k * 0.03, -0.62, -0.86); w.rotation.set(0.2, k * 0.12, 0); w.scale.x *= k;
          [[-0.05, 1.12], [-0.18, 1.38], [-0.32, 1.53], [-0.46, 1.57], [-0.6, 1.53], [-0.74, 1.42], [-0.88, 1.22], [-1.0, 0.92]].forEach((e, i) => clean(K, f, blush, 0, 0, i * 0.012, e[1], e[1], e[1] * 0.8, true, w).rotation.z = e[0]);
          for (const d of [1, -1]) [[-0.12, 0.98], [-0.3, 1.2], [-0.49, 1.22], [-0.68, 1.12], [-0.86, 0.9]].forEach((e, i) => clean(K, f, white, 0, 0, 0.03 + d * 0.06, e[1] * 1.2, e[1], e[1] * 0.8 * d, true, w).rotation.z = e[0]);
          [[-0.16, 0.74], [-0.42, 0.82], [-0.68, 0.72]].forEach((e) => clean(K, g, white, 0, 0, -0.08, e[1], e[1], -e[1], true, w).rotation.z = e[0]);
          K.tag('arm' + k);
          const q = K.group(k * 0.66, -0.2, 0.3); q.rotation.y = k * 0.7; [[2.0, 0.6, -0.05, white], [2.72, 0.52, -0.01, blush], [2.36, 0.64, 0.04, white]].forEach((e) => clean(K, bib, e[3], 0, 0, e[2], e[1] * 0.85, e[1], e[1], true, q).rotation.z = -k * e[0]);
          K.tag('');
          const p = K.group(k * 0.25, -0.955, 0.6); p.rotation.y = k * 0.25; for (const j of [-1, 0, 1]) K.add(K.SPH, coral, j * 0.07, 0, 0.1 - Math.abs(j) * 0.02, 0.055, 0.04, 0.14, true, p).rotation.y = j * 0.4;
        });
        const S = ell(0.84, 0.54, 0.84, 0, -0.46, -0.03);
        both((k) => { for (const e of [[0.9, 0.34, -0.1], [0.86, 0.42, -0.42], [0.78, 0.66, -0.26], [0.8, 0.12, -0.36], [0.62, 0.74, -0.5]]) K.add(K.ARC, blush, 0, 0, 0, 0.062, 0.05, 0.036, false, seat(K, ray(S, k * e[0], e[1], e[2]), 0.004)).rotation.z = Math.PI; });
        [[-0.75, 0.32], [0.75, 0.32], [-0.38, 0.36], [0.38, 0.36], [0, 0.38]].forEach((e, i) => { const q = K.group(0, -0.66, -0.76); q.rotation.set(-0.2, Math.PI, 0); clean(K, g, i < 2 ? blush : white, 0, 0, i * 0.012, e[1] * 1.2, e[1], e[1] * 1.3, true, q).rotation.set(2.0, 0, -e[0], 'ZXY'); });
        K.bow(lit(kept(K, 'satin', '#ff8f9c'), 1.15), 0, -0.56, -0.98, 0.13);
      },
    },
    {
      type: { id: 'bolt', name: '찌릿번개', icon: '⚡', r: 3.5, weight: 0.26, pick: 2, trait: 'prank', trick: '번개 치기', as: 'cat', color: '#ffd632', belly: '#ff9a34', line: '머리 섰네? 내가 그랬지', badge: '#b8a8f0' },
      parts: [{ name: '더듬이', a: [0.16, 0.95, 0], b: [0.26, 1.3, 0], rad: 0.12, k: 0.65, twin: true }, { name: '번개 끝', a: [-0.62, -0.1, 0], b: [-0.84, -0.18, 0], rad: 0.17, k: 1.0 }, { name: '번개 끝', a: [0.62, 0.34, 0], b: [0.86, 0.33, 0], rad: 0.17, k: 1.0 }],
      skin: { bare: true, felt: true, seam: false, eye: '#e0741a', body: '#ffd632', belly: '#ff9a34', fluff: 0, thread: 'rgba(180,110,20,', label: [0.7, 0.05, -0.22] },
      hair: null,
      rig: { arm: [0.54, -0.15, 0.5], lift: 0.9 },
      build(K) {
        const odd = isOdd(K), sun = lit(felt(K, K.S.body), 1.18), edge = lit(satin(K, K.S.belly), 1.2), S = BOLT, storm = lit(kept(K, 'felt', odd ? '#5b4f96' : '#6a69a8'), 1.14), thread = kept(K, 'felt', odd ? '#ffffff' : '#ef8a1d'), spark = kept(K, 'jelly', '#7fe9ff'), ink = kept(K, 'felt', odd ? '#6a2f5c' : '#8a4a12');
        K.add(zapGeo(K), sun, 0, 0, 0, 1, 1, 1, true);
        K.add(sheet(K, 'bolt_pipe', 8, 124, (u, v) => { const e = 0.004, a = zapAt(v - e), b = zapAt(v + e), p = zapAt(v), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = u * TAU; return [p[0] + nx * Math.cos(t) * 0.05, p[1] + ny * Math.cos(t) * 0.05, Math.sin(t) * 0.075]; }, true), edge, 0, 0, 0, 1, 1, 1, true);
        for (const x of [-0.29, 0.29]) { eyeOn(K, S, x, 0.13, 0.135, ink); cheekOn(K, S, x < 0 ? -0.5 : 0.47, -0.05, 0.095, '#ff8f7a'); } mouthOn(K, S, 0, 0.02, 0.1);
        sew(K, ink, S, pin(S, -0.28, 0.375), 0.115, 0.115, 0.03, tilted(0.34, -0.4)); sew(K, ink, S, pin(S, 0.28, 0.43), 0.115, 0.115, 0.03, tilted(0.34, -0.2));
        for (const side of [1, -1]) {
          let run = []; const end = () => { if (run.length > 5) stitch(K, thread, run, 0.014); run = []; };
          for (let i = 0; i < 88; i++) {
            const u = i / 88, a = zapAt(u - 0.004), b = zapAt(u + 0.004), p = zapAt(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = p[0] + (b[1] - a[1]) / l * 0.13, y = p[1] - (b[0] - a[0]) / l * 0.13;
            if (zapDist(x, y) > 0.118 && y > -0.3) { const s = pin(S, x, y, side); if (run.length && Math.hypot(...s.p.map((v, j) => v - run[run.length - 1].p[j])) > 0.17) end(); run.push(s); } else end();
          }
          end();
        }
        K.add(K.blob('bolt_storm', outer(STORM, [0, 0, 0]), 52, 32), storm, 0, -0.55, 0, 1.12, 0.95, 1.12, true);
        const C = { c: [0, -0.55, 0], f: (x, y, z) => 1 + STORM(x / 1.12, (y + 0.55) / 0.95, z / 1.12) }, silk = kept(K, 'felt', '#9d97d8');
        cord(K, 'bolt_c1', silk, curl(C, pin(C, 0.27, -0.52), 0.1, 1.25, 1, 2.6), 0.013); cord(K, 'bolt_c2', silk, curl(C, pin(C, -0.3, -0.5), 0.085, 1.2, -1, 0.6), 0.012); cord(K, 'bolt_c3', silk, curl(C, pin(C, -0.24, -0.55, -1), 0.11, 1.25, 1, 2.6), 0.013);
        both((k) => { K.add(K.tube('bolt_ant' + k, [[k * 0.15, 0.92, 0, 0.045], [k * 0.13, 1.06, 0, 0.036], [k * 0.27, 1.12, 0, 0.032], [k * 0.2, 1.24, 0, 0.03]], 16, 8), edge, 0, 0, 0, 1, 1, 1); K.add(K.SPH, spark, k * 0.21, 1.31, 0, 0.085, 0.085, 0.085, true); });
        both((k) => { K.tag('arm' + k); K.add(K.SPH, edge, k > 0 ? 0.47 : -0.6, -0.22, 0.56, 0.12, 0.175, 0.125, true).rotation.z = k * 0.75; K.tag(''); });
        const mini = K.cutout('bolt_mini', [[-0.07, 0.2], [0.11, 0.2], [0.06, 0.05], [0.18, 0.05], [-0.08, -0.22], [-0.03, -0.05], [-0.16, -0.05]], 0.02, 0.022);
        K.add(mini, edge, 0, 0, 0, 1.25, 1.25, 1, false, seat(K, pin(S, 0.04, 0.24, -1), 0.02)).rotation.y = 0;
      },
    },
  ], {
    cloudy: { name: '노을 몽글구름', to: '#ffc0a6', belly: '#ff9d9d' },
    rainbow: { name: '밤하늘 무지개롱', to: '#c9bcf8' },
    angel: { name: '딸기 아기천사', to: '#ff9dbd' },
    balloon: { name: '민트 둥실기구', to: '#45cdb0' },
    raindrop: { name: '포도 빗방울톡', to: '#a66cf2' },
    griffin: { name: '은빛 그리핀핀', to: '#9aabd8', belly: '#f3f6ff' },
    swan: { name: '흑진주 우아백조', to: '#403a5c', belly: '#8d79d6' },
    bolt: { name: '체리 찌릿번개', to: '#ff6b9a', belly: '#ffd23e' },
  });
})();

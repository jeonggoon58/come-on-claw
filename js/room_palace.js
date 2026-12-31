'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addRoom) return;

  const IV = 0xf6e0e4, WH = 0xfbeef0, PK = 0xf9b6cd, HOT = 0xe85a92, RED = 0xcf2f66, LV = 0xb898ea, DLV = 0x7d5cc8, MINT = 0x9fe3d4;
  const tools = (K) => {
    const { THREE: T3, put, au: metal, gl, vi, CY, B, TAU, HP } = K, V3 = (p) => new T3.Vector3(p[0], p[1], p[2]);
    const G = metal(new T3.Color(1.75, 1.22, 0.36)), Y = gl(0xffc648);      // 금: 가는 것은 금속(1 을 넘는 밝기로 갈색이 되지 않게), 넓은 면은 반들거리는 노란 금
    const lathe = (pts, c, x, y, z, n, a0, len) => put(new T3.LatheGeometry(pts.map((p) => new T3.Vector2(p[0], p[1])), n || 20, a0 || 0, len || TAU), c, x, y, z);
    const tube = (pts, r, c, seg, rad) => put(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(V3)), seg || 24, r, rad || (r > 0.3 ? 6 : 5)), c);
    const bead = (r, c, x, y, z, sy) => { const o = put(new T3.SphereGeometry(r, r > 0.5 ? 8 : 6, r > 0.5 ? 6 : r > 0.3 ? 4 : 3), c, x, y, z); if (sy) o.scale.y = sy; return o; };
    const tor = (R, r, c, x, y, z, rx, ry) => put(new T3.TorusGeometry(R, r, r > 0.3 ? 6 : r > 0.15 ? 5 : 4, R > 5 ? 32 : R > 2 ? 24 : 14), c, x, y, z, rx, ry);
    const ball = (r, c, x, y, z, sx, sy, sz, rz) => { const o = put(new T3.SphereGeometry(r, r > 2 ? 16 : r > 1 ? 11 : 8, r > 2 ? 11 : r > 1 ? 7 : 5), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
    const gem = (r, c, x, y, z, sy) => { const o = put(new T3.OctahedronGeometry(r), c, x, y, z); o.scale.y = sy || 1.3; return o; };
    const prism = (pts, y0, y1, c) => { const s = new T3.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])); const e = new T3.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); e.rotateX(-HP); return put(e, c, 0, y0, 0); };
    const slab = (w, z0, z1, bow, h, c, y, b) => { const s = new T3.Shape(); s.moveTo(-w, -z0); s.lineTo(w, -z0); s.lineTo(w, -z1); s.quadraticCurveTo(0, -(z1 + 2 * bow), -w, -z1); b = b || 0.12; const e = new T3.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: b > 0.15 ? 2 : 1, curveSegments: 14 }); e.rotateX(-HP); return put(e, c, 0, y + b, 0); };
    const post = (x, y, z, h, c) => lathe([[0.3, 0], [0.13, h * 0.16], [0.33, h * 0.42], [0.12, h * 0.8], [0.24, h]], c || G, x, y, z, 6);
    const column = (x, y, z, r, h, c, flute) => {
      lathe([[r * 1.55, 0], [r * 1.55, r * 0.5], [r * 1.25, r * 0.7]], Y, x, y, z, 16); lathe([[r * 1.3, 0], [r * 1.32, r * 0.3], [r * 1.05, r * 0.55], [r, r * 0.9], [r * 0.86, h - r * 2], [r * 0.98, h - r * 1.6]], c, x, y + r * 0.6, z, 14);
      for (let i = 0; i < (flute || 0); i++) { const a = i / flute * TAU; CY(r * 0.08, r * 0.09, h - r * 4, Y, x + Math.cos(a) * r * 0.92, y + r * 2, z + Math.sin(a) * r * 0.92, 0, 0, 4); }
      lathe([[r * 0.95, 0], [r * 1.1, r * 0.25], [r * 0.95, r * 0.45], [r * 1.5, r * 1.05], [r * 1.5, r * 1.3], [0, r * 1.3]], Y, x, y + h - r * 1.3, z, 14);
      if (r > 0.8) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; bead(r * 0.28, G, x + Math.sin(a) * r * 1.12, y + h - r * 0.72, z + Math.cos(a) * r * 1.12, 1.5); }
    };
    const scroll = (x, y, z, r, k, c, th) => { const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * TAU * 1.35, q = r * (1 - i / 21); p.push([x + k * Math.cos(t) * q, y + Math.sin(t) * q, z]); } tube(p, th || r * 0.14, c || G, r > 1 ? 20 : 15, 4); bead(r * 0.26, c || G, p[16][0], p[16][1], z); };
    const crown = (x, y, z, r, vel) => {
      lathe([[r * 0.86, 0], [r, r * 0.08], [r * 0.96, r * 0.4], [r * 0.84, r * 0.42]], Y, x, y, z, 18); ball(r * 0.8, gl(vel || HOT), x, y + r * 0.45, z, 1, 0.75, 1);
      for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU, s = Math.sin(a), c = Math.cos(a), o = ball(r * 0.46, Y, x + s * r * 0.96, y + r * 0.72, z + c * r * 0.96, 0.8, 1.25, 0.3); o.rotation.set(0.16, a, 0, 'YXZ'); bead(r * 0.15, gl(WH), x + s * r * 1.04, y + r * 1.36, z + c * r * 1.04); bead(r * 0.12, gl(i % 2 ? HOT : MINT), x + s * r * 1.08, y + r * 0.62, z + c * r * 1.08); }
      bead(r * 0.26, G, x, y + r * 1.2, z); ball(r * 0.16, Y, x, y + r * 1.55, z);
    };
    const rose = (x, y, z, r, c) => { c = c || HOT; const d = c === HOT ? 0xc93a74 : c === PK ? HOT : PK; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const o = put(new T3.SphereGeometry(r * 0.6, 7, 5), gl(c), x + Math.sin(a) * r * 0.5, y + Math.cos(a) * r * 0.5, z); o.scale.z = 0.6; } bead(r * 0.52, gl(c), x, y, z + r * 0.42); put(new T3.TorusGeometry(r * 0.3, r * 0.09, 4, 9), gl(d), x, y, z + r * 0.78); };
    const quilt = (w, h, s, c, x, y, z, o) => {
      o = o || {}; const top = o.top || (() => 1), d = o.d || 0.5, nx = Math.max(8, Math.round(w / s * 5)), ny = Math.max(8, Math.round(h / s * 5)), e = new T3.PlaneGeometry(1, 1, nx, ny), p = e.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, px = (u - 0.5) * w, py = v * h * top(u), f = Math.pow(Math.abs(Math.sin(Math.PI * (px + py) / s) * Math.sin(Math.PI * (px - py) / s)), 0.55), rim = Math.min(1, Math.min(u, 1 - u) * 14, Math.min(v, 1 - v) * 14); p.setXYZ(i, px, py, d * (0.35 + 0.65 * f) * rim); }
      e.computeVertexNormals(); put(e, c, x, y, z, o.rx || 0);
      if (o.dot) for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { if ((i + j) & 1) continue; const px = i * s / 2, py = j * s / 2, u = px / w + 0.5; if (u < 0.08 || u > 0.92 || py < h * 0.08 || py > h * top(u) - h * 0.07) continue; if (o.rx) gem(0.26, o.dot, x + px, y + d * 0.5, z - py, 1); else gem(0.26, o.dot, x + px, y + py, z + d * 0.5, 1); }
    };
    const drape = (cx, wd, y0, y1, z, folds, c, amp) => { const e = new T3.PlaneGeometry(1, 1, folds * 5, 10), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = 0.5 - p.getY(i), w = wd(v); p.setXYZ(i, cx(v) + u * w, y0 + (y1 - y0) * v, z + Math.sin(u * TAU * folds) * (amp || 0.35) * Math.min(1, 0.45 + w / 9)); } e.computeVertexNormals(); return put(e, c); };
    const swag = (x0, x1, y, z, sag, c, dep) => { const e = new T3.PlaneGeometry(1, 1, 12, 8), p = e.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), s = Math.pow(Math.sin(Math.PI * u), 0.8); p.setXYZ(i, x0 + (x1 - x0) * u, y - s * sag * (0.12 + 0.88 * v) - (1 - s) * v * 0.7, z + ((dep || 0.5) * (0.6 + 0.4 * Math.sin(v * TAU * 2.5)) * (0.3 + 0.7 * s))); } e.computeVertexNormals(); return put(e, c); };
    const heart = (r, c, x, y, z, rx, d) => { const e = new T3.ExtrudeGeometry(K.heartS(r), { depth: d || 0.2, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: r * 0.14, bevelSegments: 1, curveSegments: 5 }); return put(e, c, x, y, z, rx); };
    const slat = (w, h, d, c, x, y, z) => put(new T3.BoxGeometry(w, h, d), c, x, y + h / 2, z);
    const scale = (r, c, x, y, z, sy, sz, ry) => { const o = put(new T3.SphereGeometry(r, 9, 5), c, x, y, z); o.scale.set(1, sy, sz); o.rotation.y = ry; return o; };
    const bear = (x, y, z, r) => { ball(r, Y, x, y, z, 1.06, 0.95, 0.42); for (const k of [-1, 1]) { ball(r * 0.42, Y, x + k * r * 0.78, y + r * 0.72, z, 1, 1, 0.5); ball(r * 0.25, gl(PK), x + k * r * 0.78, y + r * 0.72, z + r * 0.14, 1, 1, 0.5); bead(r * 0.12, gl(0x4a2350), x + k * r * 0.4, y + r * 0.1, z + r * 0.38); ball(r * 0.18, gl(PK), x + k * r * 0.64, y - r * 0.2, z + r * 0.28, 1, 0.7, 0.4); } ball(r * 0.4, gl(0xffe9b8), x, y - r * 0.26, z + r * 0.28, 1.1, 0.8, 0.6); bead(r * 0.12, gl(HOT), x, y - r * 0.12, z + r * 0.52); };
const chand = (x, y, z, s, n) => {
      const cs = [[0xffffff], [0xe3c6ff], [0xfff1fb], [0xffc4e0]], R = 8.8 * s, r0 = 3 * s, up = 4.6 * s, m = n * 2;
      lathe([[0, -1.2], [0.8, -0.6], [0.35, 0.4], [1.5, 1.8], [0.5, 3], [0.9, 4.2], [0.3, 5.4], [0.3, 9]].map((p) => [p[0] * s, p[1] * s]), Y, x, y, z, 12);
      lathe([[r0 - 0.2 * s, -0.5 * s], [r0 + 0.25 * s, 0], [r0 - 0.2 * s, 0.5 * s]], Y, x, y + up, z, 20); lathe([[R - 0.3 * s, -0.6 * s], [R + 0.15 * s, -0.5 * s], [R + 0.35 * s, 0], [R + 0.15 * s, 0.5 * s], [R - 0.3 * s, 0.6 * s]], Y, x, y, z, 36);
      for (let i = 0; i < m; i++) { const a = i / m * TAU, sn = Math.sin(a), c = Math.cos(a), at = (r, h) => [x + sn * r, h, z + c * r];
        for (let j = 1; j < 6; j++) { const u = j / 6, r = r0 + (R - r0) * u; gem(0.3 * s, cs[(i + j) % 4], ...at(r, y + up - 0.4 * s - (up - 0.8 * s) * Math.pow(u, 0.62) - Math.sin(Math.PI * u) * 0.6 * s)); }
        for (let j = 0; j < 6; j++) { const t = (j + 0.4) / 6 * HP; gem((0.52 - j * 0.045) * s, cs[(i + j) % 4], ...at(R * 0.96 * Math.cos(t), y - 0.9 * s - Math.sin(t) * 3.7 * s), 1.35); }
        if (i % 2) bead(0.34 * s, gl([HOT, LV, MINT][(i >> 1) % 3]), ...at(R + 0.35 * s, y));
        else { const e = R + 1.7 * s; tube([at(R, y), at(R + 1.1 * s, y - 0.7 * s), at(e, y + 0.4 * s)], 0.17 * s, G, 7, 4); lathe([[0, 0], [0.75 * s, 0.35 * s], [0, 0.35 * s]], Y, x + sn * e, y + 0.4 * s, z + c * e, 9); CY(0.32 * s, 0.32 * s, 1.5 * s, [0xffe6ec], x + sn * e, y + 0.7 * s, z + c * e, 0, 0, 7); bead(0.5 * s, [0xffd873], ...at(e, y + 2.9 * s), 1.7); gem(0.55 * s, cs[1], ...at(e, y - 0.9 * s), 1.7); } }
      bead(0.8 * s, G, x, y - 4.8 * s, z); gem(1.15 * s, [0xffd2ec], x, y - 6.4 * s, z, 1.6); gem(0.7 * s, [0xffffff], x, y - 6.2 * s, z + 0.7 * s, 1.5);
    };
    return { G, Y, heart, slat, scale, lathe, tube, bead, post, column, scroll, crown, rose, quilt, drape, swag, bear, chand, gem, prism, slab, T: tor, S: ball };
  };

  const make = {
    pa_stair(K) {
      const { THREE: T3, B, CY, E, gl, both, heartS } = K, { G, Y, tube, bead, post, column, scroll, crown, rose, drape, swag, bear, prism, slab, S } = tools(K), N = 12, RI = 1.03, TOP = N * RI;
      const bowZ = (x, w, z1, bow) => z1 + bow * (1 - (x / w) * (x / w));
      const rail = (w, z1, bow, y, n, h) => { const p = []; for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n, z = bowZ(x, w, z1, bow); if (i && i < n) post(x, y, z, h); p.push([x, y + h, z]); } tube(p, 0.24, G, 28, 5); };
      slab(11.4, -9, 1.2, 2, 1.3, gl(IV), 0, 0.2); slab(11.55, -9, 1.3, 2, 0.26, Y, 1.02, 0.1); slab(10.6, -8.8, 0.4, 2, 0.1, gl(PK), 1.28, 0.04);
      slab(9, -9, -2.6, 1.5, 1.3, gl(IV), 1.3, 0.2); slab(9.12, -9, -2.5, 1.5, 0.26, Y, 2.32, 0.1); slab(8.3, -8.8, -3.2, 1.5, 0.1, gl(RED), 2.58, 0.04);
      drape(() => 0, () => 21, 11.2, 1.2, -8.1, 9, gl(DLV), 0.32); both((k) => { drape((v) => k * (4.4 + v * 3.2), (v) => 7.4 - 5 * Math.sin(Math.min(1, v * 1.3) * 1.57), 11.2, 2.4, -7.2, 4, HOT, 0.4); bead(0.6, Y, k * 7.6, 4.4, -6.7); });
      CY(0.08, 0.08, 1.6, G, 0, 8.9, -6, 0, 0, 5); K.H(1.1, Y, 0, 8.4, -6, 0.8); S(0.85, [0xffe6a4], 0, 8.2, -6);
      both((k) => { for (const x of [8.7, 10.6]) column(k * x, 1.3, -0.9, 0.62, 9.9, gl(WH)); });
      const f = new T3.Shape(); f.moveTo(-11.4, 11.3); f.lineTo(11.4, 11.3); f.lineTo(11.4, 9.6); f.lineTo(8, 9.6); f.lineTo(8, 7.2); f.bezierCurveTo(7.4, 9.4, 4, 10.4, 0, 10.4); f.bezierCurveTo(-4, 10.4, -7.4, 9.4, -8, 7.2); f.lineTo(-8, 9.6); f.lineTo(-11.4, 9.6);
      E(f, 0.7, 0.1, gl(IV), 0, 0, -0.2); tube([[-8, 7.2, 0.3], [-6.6, 9.2, 0.3], [-3.4, 10.2, 0.3], [0, 10.4, 0.3], [3.4, 10.2, 0.3], [6.6, 9.2, 0.3], [8, 7.2, 0.3]], 0.22, G, 30, 6);
      slab(11.5, -9, 0, 1.5, 1.2, gl(IV), TOP - 1.2, 0.2); slab(11.7, -9, 0.1, 1.5, 0.3, Y, TOP - 1.35, 0.12); slab(10.6, -8.8, -0.7, 1.5, 0.08, gl(PK), TOP - 0.02, 0.03);
      rail(11, -0.2, 1.4, TOP, 18, 1.5);
      for (let i = -2; i < 2; i++) { const a = i * 5.4, z = bowZ(a + 2.7, 11.5, 0, 1.5) + 0.05; swag(a, a + 5.4, TOP - 0.7, z, 1.9, HOT, 0.45); } for (let i = -2; i <= 2; i++) rose(i * 5.4, TOP - 0.75, bowZ(i * 5.4, 11.5, 0, 1.5) + 0.4, 0.72, i % 2 ? PK : 0xfff0f4);
      both((k) => { CY(0.62, 0.7, 2.2, gl(WH), k * 11, TOP, -0.2, 0, 0, 12); CY(0.8, 0.8, 0.3, Y, k * 11, TOP + 2.2, -0.2, 0, 0, 12); S(0.72, Y, k * 11, TOP + 3.1, -0.2); });
      both((k) => { column(k * 6, TOP, -5.2, 0.5, 7.2, gl(PK)); column(k * 4.7, TOP, -5.2, 0.42, 7.2, gl(WH)); });
      slab(7.1, -9, -4.8, 1.4, 1.1, gl(IV), 19.4, 0.2); slab(7.25, -9, -4.7, 1.4, 0.28, Y, 19.25, 0.1); slab(6.3, -8.8, -5.4, 1.4, 0.08, gl(RED), 20.48, 0.03);
      rail(6.8, -5, 1.35, 20.5, 12, 1.05); for (let i = -1; i <= 1; i++) { swag(i * 4.3 - 2.15, i * 4.3 + 2.15, 19.9, bowZ(i * 4.3, 7.1, -4.8, 1.4), 1.3, LV, 0.35); } both((k) => { S(0.55, Y, k * 6.8, 21.9, -5); CY(0.4, 0.45, 1.2, gl(WH), k * 6.8, 20.4, -5, 0, 0, 10); });
      bear(0, 22.6, -8.6, 1.5); crown(0, 24, -8.6, 0.85); both((k) => { scroll(k * 3.2, 22, -8.6, 1.35, -k); scroll(k * 5.6, 21.4, -8.6, 0.9, k); });
      both((k) => {
        const cv = new T3.CatmullRomCurve3([[11, -5], [14, -4.3], [15.7, -1.6], [15.5, 1.9], [13.9, 5], [12.4, 7.2]].map((p) => new T3.Vector3(k * p[0], 0, p[1]))), L = cv.getLength(), wd = (t) => 5.2 + 1.7 * t * t * t;
        const at = (t, off) => { const u = Math.min(Math.max(t, 0), 1), p = cv.getPointAt(u), d = cv.getTangentAt(u), o = (t - u) * L; return [p.x + d.x * o + d.z * k * off, p.z + d.z * o - d.x * k * off]; };
        const cut = (a, b, w, y0, y1, c) => { const m = (a + b) / 2, h = (t) => wd(t) * w / 2; prism([at(a, -h(a)), at(m, -h(m)), at(b, -h(b)), at(b, h(b)), at(m, h(m)), at(a, h(a))], y0, y1, c); };
        for (let i = 0; i < N; i++) {
          const b = 1 - i / N + (i ? 0 : 0.02), a = 1 - (i + 1) / N, y = (i + 1) * RI;
          cut(a, b, i ? 1 : 1.12, 0, y, gl(i % 2 ? IV : WH)); cut(b - 0.012, b + 0.012, i ? 1.02 : 1.14, y - 0.24, y + 0.03, Y); cut(a, b + 0.02, 0.62, Math.max(0, y - RI), y + 0.09, i % 2 ? gl(0xe0457d) : gl(RED));
          for (const s of [-1, 1]) { const m = (a + b) / 2, p = at(m, s * (wd(m) / 2 - 0.3)); post(p[0], y, p[1], 1.9); }
        }
        for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12, q = at(t, s * (wd(t) / 2 - 0.3)); p.push([q[0], (1 - t) * TOP + 2.5, q[1]]); } tube(p, 0.3, G, 30, 6);
          const q = at(1.03, s * (wd(1) / 2 - 0.1)); CY(0.62, 0.72, 3.4, gl(WH), q[0], 0, q[1], 0, 0, 12); CY(0.86, 0.86, 0.35, Y, q[0], 0, q[1], 0, 0, 12); CY(0.86, 0.7, 0.4, Y, q[0], 3.4, q[1], 0, 0, 12); S(0.85, [0xffe9ae], q[0], 4.7, q[1]); K.N(0.7, 0.7, Y, q[0], 5.35, q[1], 0, 0, 10); }
      });
    },
    pa_carousel(K) {
      const { THREE: T3, put, CY, gl, TAU, HP } = K, { G, Y, lathe, tube, bead, crown, S, scale, T: tor } = tools(K);
      lathe([[0, 0], [10.4, 0], [10.8, 0.5], [10.2, 1.2], [9.8, 1.4], [0, 1.4]], gl(IV), 0, 0, 0, 40);
      CY(9.5, 9.5, 0.1, gl(DLV), 0, 1.37, 0, 0, 0, 36); tor(9.5, 0.14, Y, 0, 1.45, 0, HP); CY(4.6, 4.6, 0.1, gl(PK), 0, 1.42, 0, 0, 0, 24); tor(4.6, 0.14, Y, 0, 1.5, 0, HP);
      tor(10.6, 0.25, Y, 0, 0.55, 0, HP); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; bead(0.34, i % 2 ? [0xffe39a] : gl(HOT), Math.sin(a) * 10.55, 1.05, Math.cos(a) * 10.55); }
      K.move('ride');      // 여기부터 돈다(room_use.js)
      lathe([[2.6, 0], [2.6, 1], [2, 1.4], [2, 12.6], [2.8, 13.4], [2.8, 14.8]], gl(PK), 0, 1.4, 0, 8); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, s = Math.sin(a), c = Math.cos(a), o = S(0.62, gl(i % 2 ? 0xd9ecff : 0xf3e4ff), s * 1.86, 9.6, c * 1.86, 0.85, 2.6, 0.2); o.rotation.set(0, a, 0); tube([[s * 2.05, 2.8, c * 2.05], [s * 2.05, 14, c * 2.05]], 0.1, G, 1, 4); }
      for (const y of [2.6, 14.2]) tor(2.35, 0.26, Y, 0, y, 0, HP);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU, R = 7.3, s = Math.sin(a), c = Math.cos(a), W = (u, y, w) => [s * (R + w) + c * u, y, c * (R + w) - s * u];   // u 는 도는 방향, w 는 바깥쪽
        const col = [WH, PK, LV][i % 3], hair = [HOT, DLV, RED][i % 3], at = (r, k, u, y, w, sx, sy, sz) => { const p = W(u, y, w), o = put(new T3.SphereGeometry(r, r > 0.9 ? 10 : 7, r > 0.9 ? 7 : 5), gl(k), p[0], p[1], p[2]); o.rotation.y = a; o.scale.set(sx || 1, sy || 1, sz || 1); };
        at(1.5, col, 0, 3.6, -0.3, 1.6, 0.85, 1); at(1, col, 2.5, 5.2, -0.6, 0.8, 1.4, 0.8); at(1.05, col, 3, 6.6, -0.6, 1.15, 0.9, 0.9); at(0.55, 0xffd9e4, 3.9, 6.3, -0.6, 1, 0.8, 0.9);
        for (const [u, y] of [[2.2, 7.4], [1.8, 6.4], [1.6, 5.5], [-2.5, 4], [-2.9, 3]]) at(0.62, hair, u, y, -0.6);
        at(0.2, 0x4a2350, 3.6, 6.9, 0.25); at(0.35, col, 2.6, 7.6, -0.2, 0.7, 1.7, 0.7); at(0.3, 0xffc648, 3, 7.7, -0.6, 0.6, 1.8, 0.6);
        for (const u of [-1.6, 1.6]) { tube([W(u, 3.2, -0.2), W(u * 1.35, 2.4, -0.2), W(u * 1.2, 1.5, -0.2)], 0.34, gl(col), 6, 6); }
        at(1.3, RED, -0.2, 4.55, 0, 1.3, 0.35, 1.25); at(1.36, 0xffc648, -0.2, 4.4, 0, 1.3, 0.28, 1.25);
        const p = W(3, 0, -1.6); CY(0.2, 0.2, 14.6, G, p[0], 1.4, p[2], 0, 0, 6); bead(0.36, Y, p[0], 9.6, p[2]);
      }
      for (let i = 0; i < 12; i++) { lathe([[11.2, 0], [8.8, 1.5], [5.2, 3.1], [2.2, 4.9], [0.6, 7]], gl(i % 2 ? HOT : WH), 0, 16, 0, 3, i / 12 * TAU, TAU / 12); const a = i / 12 * TAU, s = Math.sin(a), c = Math.cos(a); tube([[11.2, 0], [8.8, 1.5], [5.2, 3.1], [2.2, 4.9], [0.6, 7]].map((p) => [s * p[0], 16.05 + p[1], c * p[0]]), 0.13, Y, 10, 4); }
      lathe([[11, -0.3], [11.4, 0], [11.4, 0.5], [11, 0.8]], Y, 0, 15.6, 0, 40);
      for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * TAU, s = Math.sin(a), c = Math.cos(a), _ = scale(1.93, gl(i % 3 ? i % 3 > 1 ? LV : WH : HOT), s * 11, 15.4, c * 11, 0.8, 0.16, a); bead(0.3, Y, s * 11.25, 13.8, c * 11.25); const b = i / 18 * TAU; bead(0.32, [0xffeab0], Math.sin(b) * 11.6, 15.9, Math.cos(b) * 11.6); }
      crown(0, 22.6, 0, 1.7);
    },
    pa_bed(K) {
      const { B, CY, E, gl, both, heartS, puff, HP } = K, { G, Y, lathe, tube, bead, crown, scroll, quilt, drape, rose, bear, S } = tools(K);
      B(14.6, 1.9, 16, 0.8, gl(IV), 0, 1.1, 0); B(14.9, 0.4, 16.3, 0.18, Y, 0, 2.3, 0); both((k) => both((j) => lathe([[0, 0], [0.6, 0], [1, 0.6], [0.6, 1.3]], Y, k * 6.4, 0, j * 7, 12)));
      B(13.4, 2.2, 14.6, 1, 0xfff0f4, 0, 3, 0); B(14.2, 2.2, 9.8, 0.9, HOT, 0, 3.05, 2.8); quilt(13, 8.8, 2.9, gl(0xf27fab), 0, 5.12, 7.2, { rx: -HP, d: 0.45, dot: Y }); B(14.3, 0.75, 2.2, 0.36, WH, 0, 4.85, -2.6); for (let i = -6; i <= 6; i++) S(0.62, WH, i * 1.1, 5.15, -1.5, 1, 0.4, 0.8);
      both((k) => { B(5.8, 3.7, 1.9, 0.9, WH, k * 3.1, 4.9, -5.4, -0.38); }); B(4.4, 3, 1.6, 0.75, LV, -2.6, 5, -4.2, -0.4); E(heartS(1.7), 0.5, 0.6, gl(RED), 2.2, 6.5, -3.8, -0.45);
      const ft = new K.THREE.Shape(); ft.moveTo(-7, 0); ft.lineTo(-7, 2.4); ft.bezierCurveTo(-5, 2.4, -3.6, 4, 0, 4); ft.bezierCurveTo(3.6, 4, 5, 2.4, 7, 2.4); ft.lineTo(7, 0); E(ft, 0.7, 0.25, gl(WH), 0, 1.3, 7.9); tube([[-7, 3.8, 8.2], [-4.6, 4.3, 8.2], [-2, 5.2, 8.2], [0, 5.4, 8.2], [2, 5.2, 8.2], [4.6, 4.3, 8.2], [7, 3.8, 8.2]], 0.24, G, 30, 6); E(heartS(0.85), 0.25, 0.15, Y, 0, 3.6, 8.5); both((k) => { scroll(k * 2.6, 3.1, 8.45, 0.8, k); CY(0.5, 0.6, 5, gl(WH), k * 7.1, 0.6, 7.8, 0, 0, 10); S(0.8, Y, k * 7.1, 6.2, 7.8); });
      const top = (u) => 0.74 + 0.26 * Math.pow(Math.sin(Math.PI * u), 0.8); quilt(12.6, 11.4, 2.8, gl(LV), 0, 4, -7.2, { top, d: 0.6, dot: Y }); const rim = []; for (let i = 0; i <= 20; i++) { const u = i / 20; rim.push([(u - 0.5) * 13.4, 4 + 11.9 * top(u), -7]); } rim.unshift([-6.7, 4, -7]); rim.push([6.7, 4, -7]); tube(rim, 0.42, G, 44, 6); scroll(-2, 16, -6.9, 1.1, -1); scroll(2, 16, -6.9, 1.1, 1); bear(0, 16.4, -6.8, 1.3);
      drape(() => 0, (v) => 6 + v * 8, 19.6, 3, -7.7, 8, 0xffd3e2, 0.25);
      both((k) => { const tie = (v) => Math.exp(-Math.pow((v - 0.62) / 0.13, 2)); drape((v) => k * (2.6 + 4.4 * Math.min(1, Math.pow(v / 0.62, 0.75))), (v) => 4 - 2.6 * tie(v) - v, 19.6, 1.4, -5.6, 4, PK, 0.42); drape((v) => k * (1.8 + 4.3 * Math.min(1, Math.pow(v / 0.62, 0.75))), (v) => 1.6 - 0.8 * tie(v), 19.6, 8.4, -5.2, 2, gl(HOT), 0.3); S(0.75, Y, k * 7, 8.4, -5, 1.3, 0.6, 1); rose(k * 7, 8.4, -4.3, 0.9, HOT); });
      lathe([[4.4, -0.8], [4.9, -0.5], [4.9, 0.4], [4.5, 0.9]], Y, 0, 19.8, -5.4, 28); for (let i = 0; i < 9; i++) { const a = -1.45 + i / 8 * 2.9; S(0.95, gl(i % 2 ? HOT : WH), Math.sin(a) * 4.75, 18.9, -5.4 + Math.cos(a) * 4.75, 1, 1, 0.3).rotation.y = a; } crown(0, 20.3, -5.4, 2.4, RED);
    },
    pa_throne(K) {
      const { B, CY, E, gl, both, HP } = K, { G, Y, lathe, tube, bead, scroll, crown, post, quilt, bear, slab, rose, T: tor, S } = tools(K);
      slab(6.1, -4.6, 1.2, 2.6, 1.1, gl(IV), 0, 0.2); slab(6.22, -4.6, 1.3, 2.6, 0.24, Y, 0.84, 0.1); slab(5.4, -4.4, 0.7, 2.6, 0.1, gl(RED), 1.08, 0.04); slab(5.3, -4.6, -0.2, 1.4, 1.1, gl(WH), 1.1, 0.2); slab(5.42, -4.6, -0.1, 1.4, 0.24, Y, 1.94, 0.1); slab(4.8, -4.4, -0.6, 1.4, 0.1, gl(RED), 2.18, 0.04);
      B(7.6, 1.7, 5, 0.7, Y, 0, 2.8, -1.9); for (const x of [-1.9, 1.9]) scroll(x, 3.7, 0.75, 0.75, x > 0 ? 1 : -1, G); bead(0.5, gl(HOT), 0, 3.6, 0.8); both((k) => { S(0.75, Y, k * 3.2, 2.7, 0.2, 1, 0.9, 1); }); B(6.8, 1.4, 4.8, 0.65, gl(RED), 0, 4.2, -1.6);
      const back = (w, h) => { const s = new K.THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.bezierCurveTo(w * 0.75, h * 0.45, w * 1.35, h * 0.72, w * 0.72, h * 0.86); s.bezierCurveTo(w * 0.45, h * 0.93, w * 0.25, h * 0.96, 0, h * 1.05); s.bezierCurveTo(-w * 0.25, h * 0.96, -w * 0.45, h * 0.93, -w * 0.72, h * 0.86); s.bezierCurveTo(-w * 1.35, h * 0.72, -w * 0.75, h * 0.45, -w, 0); return s; };
      E(back(4.4, 12.6), 0.7, 0.45, Y, 0, 4.4, -4); K.puff(back(3.2, 10.4), 0.3, 0.55, gl(HOT), 0, 5.2, -3.4);
      for (const [x, y] of [[0, 8.4], [-1.6, 10.4], [1.6, 10.4], [0, 12.4], [-1.6, 14], [1.6, 14]]) bead(0.3, Y, x, y, -2.62);
      bear(0, 17.2, -3.5, 1.35); crown(0, 18.4, -3.8, 1.15); both((k) => { scroll(k * 2.6, 16.4, -3.5, 1.1, k); scroll(k * 4.9, 13.2, -3.8, 1.2, k); S(0.6, gl(MINT), k * 4, 14.8, -3.5, 1, 1, 0.6);
        tube([[k * 3.9, 5, -3.6], [k * 4.5, 7.4, -1.6], [k * 4.3, 7, 0.6]], 0.55, Y, 14, 8); K.B(1.3, 0.7, 3, 0.3, gl(HOT), k * 4.4, 7.4, -1.2); scroll(k * 4.3, 6.4, 0.7, 0.95, k); post(k * 4.2, 2.6, 0.4, 3.4, Y); });
    },
    pa_crown(K) {
      const { CY, gl, TAU, HP } = K, { G, Y, lathe, bead, crown, column, scale, gem, T } = tools(K);
      const tier = (R, y, c, vel) => {
        lathe([[0, -1.1], [R - 0.9, -1.1], [R + 0.05, -0.5], [R, 0], [0, 0]], gl(WH), 0, y, 0, 30); CY(R - 0.6, R - 0.6, 0.1, gl(vel), 0, y - 0.05, 0, 0, 0, 30); T(R + 0.02, 0.2, Y, 0, y - 0.25, 0, HP); T(R - 0.6, 0.1, Y, 0, y + 0.03, 0, HP); if (R > 5) T(R * 0.56, 0.1, Y, 0, y + 0.03, 0, HP);
        const n = Math.round(R * 1.7); for (let i = 0; i < n; i++) { const a = i / n * TAU, s = Math.sin(a), k = Math.cos(a), _ = scale(R * 1.82 / n * 1.7, gl(i % 2 ? c : WH), s * (R - 0.15), y - 1, k * (R - 0.15), 0.85, 0.18, a); const b = a + TAU / n / 2; bead(0.24, Y, Math.sin(b) * R, y - 1, Math.cos(b) * R); gem(0.34, gl(i % 2 ? WH : c), s * R, y - 2.6, k * R, 1.5); }
      };
      lathe([[0, 0], [5.6, 0], [6, 0.7], [3, 1.4], [2.2, 2], [0, 2]], Y, 0, 0, 0, 24);
      column(0, 1.6, -1.2, 1.3, 17, gl(PK), 8);
      tier(8.4, 3.8, HOT, RED); tier(6.2, 11.4, LV, DLV); tier(3.9, 19, HOT, RED);
      lathe([[0.9, 0], [0.9, 0.4], [0.35, 1], [0.6, 2.4], [0.3, 4.4], [0.7, 5.4]], Y, 0, 18.9, -2.9, 10); crown(0, 24.2, -2.9, 1.9);
    },
    pa_angel(K) {
      const { CY, gl, both, puff, heartS, HP } = K, { G, Y, lathe, tube, bead, quilt, T, S } = tools(K);
      lathe([[0, 0], [3.4, 0], [3.6, 0.5], [1.4, 1.2], [1, 2.4], [3.4, 3.2], [0, 3.2]], gl(IV), 0, 0, 0, 24); T(3.5, 0.2, Y, 0, 0.45, 0, HP); T(1.15, 0.2, Y, 0, 2.2, 0, HP);
      lathe([[3.4, 0], [3.9, 0.5], [3.8, 1.3], [3.4, 1.5]], gl(LV), 0, 3, 0, 26); for (let i = 0; i < 12; i++) bead(0.24, Y, Math.sin(i / 12 * K.TAU) * 3.92, 3.8, Math.cos(i / 12 * K.TAU) * 3.92); lathe([[3.5, 0], [3.3, 0.5], [2.2, 0.75], [0, 0.8]], gl(PK), 0, 4.2, 0, 24); T(3.5, 0.2, Y, 0, 4.4, 0, HP);
      K.E(heartS(3.2), 0.5, 0.35, Y, 0, 8, -3.2); puff(heartS(2.7), 0.7, 0.7, gl(HOT), 0, 8, -2.7);
      both((k) => { [[3.4, 9.6, 4.4, 1.5, 0.75], [5, 11, 4.6, 1.35, 1], [6.2, 12.6, 4, 1.1, 1.2], [4.2, 8, 4, 1.25, 0.45], [6, 9.6, 3.2, 1, 0.8], [4, 6.5, 3.2, 1.05, 0.15], [5.6, 7.6, 2.6, 0.85, 0.5]].forEach(([x, y, l, r, a], i) => S(r, gl([WH, 0xffffff, 0xffffff, WH, 0xf3e2fb, 0xf9d9ea, 0xf3e2fb][i]), k * x, y, -3.7 - (i % 3) * 0.25, l / r / 1.5, 0.72, 0.42, k * a)); for (let i = 0; i < 4; i++) bead(0.3, Y, k * (2.9 + i * 0.95), 9.4 + i * 1.05, -2.9 + i * 0.1); });
      T(1.9, 0.26, [0xffe08a], 0, 14, -3.2, HP * 0.82);
    },
    pa_fount(K) {
      const { CY, gl, vi, TAU, HP } = K, { G, Y, lathe, tube, bead, bear, T, S } = tools(K);
      lathe([[0, 0], [8.4, 0], [9, 0.6], [8.6, 2.6], [9, 3.2], [8.2, 3.4], [7.8, 2.4], [0, 2.4]], gl(IV), 0, 0, 0, 36); T(8.9, 0.24, Y, 0, 0.7, 0, HP); T(8.7, 0.24, Y, 0, 3.2, 0, HP); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; S(0.8, gl(i % 2 ? PK : LV), Math.sin(a) * 8.75, 1.8, Math.cos(a) * 8.75, 0.8, 1, 0.3).rotation.y = a; }
      CY(7.9, 7.9, 0.3, gl(0x86cff2), 0, 2.4, 0, 0, 0, 32); for (const r of [3.4, 5.6]) T(r, 0.09, gl(0xd8f3ff), 0, 2.72, 0, HP);
      lathe([[2.2, 0], [1, 1], [1.3, 3.4], [0.8, 5], [1.6, 6]], gl(PK), 0, 2.6, 0, 16); T(1.3, 0.22, Y, 0, 6, 0, HP);
      lathe([[0, 0], [1.6, 0], [4.4, 1.4], [4.8, 2], [4, 1.8], [0, 1.2]], gl(WH), 0, 8.4, 0, 30); T(4.75, 0.2, Y, 0, 10.3, 0, HP);
      for (let i = -3; i <= 3; i++) { const a = i * 0.36; S(1.2, gl(i % 2 ? PK : 0xff9fc4), Math.sin(a) * 3, 12 + Math.cos(a) * 3, -2, 1, 2.7, 0.45, -a); tube([[Math.sin(a) * 0.6, 11, -1.4], [Math.sin(a) * 6, 12 + Math.cos(a) * 5.6, -1.6]], 0.09, Y, 2, 4); }
      S(1.5, gl(0xfffdfa), 0, 11.6, -0.4);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, s = Math.sin(a), c = Math.cos(a); tube([[s * 4.4, 10.2, c * 4.4], [s * 5.4, 9.6, c * 5.4], [s * 6.2, 6.4, c * 6.2], [s * 6.4, 2.8, c * 6.4]], 0.24, vi(0xbfeaff), 12, 5); bead(0.45, gl(0xe6f8ff), s * 6.4, 2.9, c * 6.4); }
      for (const [x, z] of [[-9.6, -0.5], [-8, 4.6], [-3, 8.4], [3, 8.4], [8, 4.6], [9.6, -0.5]]) { lathe([[0, 0], [1.7, 0], [2.3, 0.7], [2.2, 1.5]], gl(LV), x, 0, z, 18); CY(2.3, 2.3, 0.4, gl(PK), x, 1.5, z, 0, 0, 20); T(2.3, 0.17, Y, x, 1.6, z, HP); }
    },
    pa_case(K) {
      const { B, CY, E, gl, vi, both } = K, { G, Y, lathe, bead, column, scroll, crown, tube, bear, heart, slat, S } = tools(K);
      B(13.4, 3.4, 6.6, 0.7, gl(HOT), 0, 0.9, 0); B(13.9, 0.5, 7, 0.2, Y, 0, 4, 0); both((k) => { B(5.6, 2, 0.4, 0.18, gl(PK), k * 3.1, 1.6, 3.3); bead(0.42, Y, k * 3.1, 2.6, 3.75); scroll(k * 1.6, 2.6, 3.6, 0.5, -k); scroll(k * 4.6, 2.6, 3.6, 0.5, k); both((j) => lathe([[0, 0], [0.5, 0], [0.9, 0.6], [0.5, 1.2]], Y, k * 5.9, 0, j * 2.6, 12)); });
      B(12.4, 22.8, 0.4, 0.15, gl(0xfbd7e6), 0, 4.2, -2.9); for (const y of [4.5, 12, 19.5]) { B(12.4, 0.5, 6, 0.2, gl(WH), 0, y - 0.1, 0); B(12.6, 0.32, 0.36, 0.12, Y, 0, y, 3); B(11.4, 0.18, 0.3, 0.06, [0xfff0c4], 0, y + 7, -2.4); for (let i = -2; i <= 2; i++) heart(0.5, gl(i % 2 ? LV : PK), i * 2.4, y + 4.2 + (i % 2 ? 0.7 : 0), -2.7, 0, 0.08); }
      both((k) => { column(k * 6.1, 4.5, 2.6, 0.45, 22.4, gl(WH)); const sp = []; for (let i = 0; i <= 40; i++) sp.push([k * 6.1 + Math.sin(i * 0.7) * 0.46, 5.8 + i * 0.5, 2.6 + Math.cos(i * 0.7) * 0.46]); tube(sp, 0.12, Y, 60, 3); slat(0.15, 22, 5, vi(0xd8f2ff), k * 6.2, 4.8, -0.2); slat(0.3, 22.4, 0.4, Y, k * 6.2, 4.6, -2.7); });
      B(13.8, 1.2, 7, 0.5, gl(WH), 0, 26.8, 0); B(14.1, 0.36, 7.3, 0.15, Y, 0, 26.7, 0);
      const s = new K.THREE.Shape(); s.moveTo(-6.6, 0); s.bezierCurveTo(-4.4, 0.4, -3.8, 3.6, -1.8, 3.8); s.bezierCurveTo(-0.8, 4.4, 0.8, 4.4, 1.8, 3.8); s.bezierCurveTo(3.8, 3.6, 4.4, 0.4, 6.6, 0); E(s, 0.8, 0.3, gl(HOT), 0, 28.2, 1.4); tube([[-6.6, 28.4, 2.2], [-4.4, 29.8, 2.2], [-2.6, 31.8, 2.2], [0, 32.7, 2.2], [2.6, 31.8, 2.2], [4.4, 29.8, 2.2], [6.6, 28.4, 2.2]], 0.26, G, 30, 6); bear(0, 30.1, 2.3, 1.25); crown(0, 32.8, 1.8, 0.9); both((k) => { scroll(k * 3.4, 29.3, 2.3, 0.8, k); S(0.7, Y, k * 6.4, 28.8, 1.6); });
    },
    pa_jewel(K) {
      const { B, CY, E, gl, both, heartS, THREE: T3, put, HP, TAU } = K, { G, Y, lathe, bead, scroll, tube, gem, quilt, T, S } = tools(K);
      const box = (w, y, h, z0, z1, c, vel) => { const d = z1 - z0, z = (z0 + z1) / 2; B(w, h, d, 0.6, gl(c), 0, y, z); B(w + 0.3, 0.34, d + 0.3, 0.15, Y, 0, y + h - 0.32, z); B(w - 1, 0.2, d - 0.9, 0.08, vel, 0, y + h - 0.06, z); B(w - 2.4, h - 1.4, 0.3, 0.14, gl(PK), 0, y + 0.6, z1); };
      box(15.4, 0.8, 2.6, -6, 6.4, HOT, RED); box(14.8, 3.4, 2.8, -6, 1.8, HOT, DLV); box(14.2, 6.2, 2.8, -6, -2.4, HOT, RED);
      for (const [y, z] of [[2, 6.6], [4.8, 2], [7.5, -2.2]]) { both((k) => { T(0.55, 0.14, Y, k * 4, y - 0.1, z + 0.2); bead(0.26, Y, k * 4, y + 0.4, z + 0.2); }); E(heartS(0.62), 0.2, 0.12, Y, 0, y, z + 0.1); }
      both((k) => { for (const z of [-5, 5.4]) S(0.85, Y, k * 6.8, 0.6, z, 1, 0.8, 1); for (const [y0, y1, z] of [[1.2, 3, 6.3], [3.8, 5.8, 1.7], [6.6, 8.6, -2.5]]) B(0.6, y1 - y0, 0.6, 0.2, Y, k * 7.05, y0, z); });
      const lid = (w, h) => { const s = new T3.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h * 0.55); s.bezierCurveTo(-w, h * 0.95, -w * 0.4, h, 0, h); s.bezierCurveTo(w * 0.4, h, w, h * 0.95, w, h * 0.55); s.lineTo(w, 0); return s; };
      E(lid(7.1, 9.4), 1, 0.35, gl(HOT), 0, 8.8, -6.6, -0.16); quilt(12.8, 8.2, 2.3, gl(PK), 0, 9.2, -5.9, { top: (u) => 0.62 + 0.38 * Math.pow(Math.sin(Math.PI * u), 0.6), d: 0.4, rx: -0.16 });
      const rim = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU; rim.push([Math.sin(a) * 3.1, 13.4 + Math.cos(a) * 3.1, -6.3 - Math.cos(a) * 0.5]); } tube(rim, 0.34, G, 36, 6); const m = S(3, gl(0xd6e4ff), 0, 13.4, -6.2, 1, 1, 0.06); m.rotation.x = -0.16; tube([[-1.4, 13, -5.9], [0.4, 15, -6.1]], 0.16, [0xffffff], 2, 5); tube([[-0.6, 12.4, -5.9], [0.7, 13.8, -6]], 0.1, [0xffffff], 2, 5);
      E(heartS(1), 0.4, 0.25, Y, 0, 18.6, -7.4); both((k) => scroll(k * 1.9, 18.2, -7.5, 0.9, k));
      for (let i = 0; i < 15; i++) { const u = i / 14; bead(0.36, gl(0xfffaf4), 3.8 + u * 3.4, 6.7 - Math.sin(u * 3.14) * 2 - u * 2.6, 2.2 + Math.sin(u * 3.14) * 0.7); } gem(0.9, gl(MINT), -6.2, 7.2, 0.6, 1.1); gem(0.7, gl(HOT), 6.2, 4.1, 5.2, 1.1);
    },
    pa_harp(K) {
      const { CY, gl, HP } = K, { G, Y, lathe, tube, bead, scroll, column, rose, crown, S, T } = tools(K);
      lathe([[0, 0], [4.4, 0], [4.7, 0.6], [3.8, 1.2], [3.5, 2], [0, 2.1]], gl(HOT), 0.8, 0, 0, 24); T(4.6, 0.22, Y, 0.8, 0.6, 0, HP); T(3.6, 0.18, Y, 0.8, 1.9, 0, HP);
      column(-3.4, 1.9, 0, 0.72, 18.6, gl(WH), 6);
      tube([[-3.4, 20.6, 0], [-1.6, 22.4, 0], [0.8, 19.8, 0], [3, 18.6, 0], [5, 20.4, 0]], 0.62, Y, 30, 9); tube([[-3.4, 21.3, 0.1], [-1.6, 23.1, 0.1], [0.8, 20.5, 0.1], [3, 19.3, 0.1], [5, 21, 0.1]], 0.16, G, 30, 5); scroll(5.4, 21.1, 0, 1.15, -1, Y, 0.34);
      tube([[-2.9, 2.4, 0], [1.4, 5.2, 0], [4.2, 11.6, 0], [5, 20, 0]], 0.95, gl(HOT), 26, 10); tube([[-3.2, 3.1, 0.3], [0.9, 5.9, 0.5], [3.6, 12, 0.5], [4.4, 20, 0.3]], 0.2, G, 26, 5); tube([[-2, 1.9, 0.4], [2.1, 4.8, 0.5], [5, 11.4, 0.5], [5.7, 20, 0.3]], 0.2, G, 26, 5);
      for (let i = 0; i < 9; i++) { const x = -2.3 + i * 0.72, lo = 3.4 + Math.pow(i / 8, 1.7) * 11.4, hi = [21.6, 21.8, 21, 20, 19.3, 18.8, 18.5, 18.6, 19][i]; CY(0.07, 0.07, hi - lo, [0xfff6d8], x, lo, 0, 0, 0, 4); }
      crown(-3.4, 20.6, 0, 1.15); for (const [x, y, z, r, c] of [[-3.4, 4.6, 0.9, 0.8, HOT], [-3.9, 6.4, 0.7, 0.55, PK], [-2.9, 6.8, 0.8, 0.5, 0xfff0f4], [-3.6, 13.5, 0.8, 0.6, PK], [-3.1, 14.7, 0.7, 0.5, HOT]]) rose(x, y, z, r, c);
    },
    pa_chand(K) { const { CY } = K, { G, chand, gem } = tools(K); CY(0.16, 0.16, 6, G, 0, -2, 10, 0, 0, 6); chand(0, -8.6, 10, 1, 9); },
    pa_candle(K) {
      const { CY, gl, HP, TAU } = K, { G, Y, lathe, tube, bead, column, gem, rose, T } = tools(K);
      column(0, 0, 0, 1.1, 12.4, gl(PK), 6);
      lathe([[0, 0], [1, 0], [0.4, 1], [0.85, 2.4], [0.35, 4.6], [0, 4.6]], Y, 0, 12.4, 0, 12);
      for (const [x, z] of [[-3, 0], [3, 0], [0, 1.6], [0, 0]]) {
        const y = x || z ? 16.4 : 18;
        if (x || z) tube([[0, 14.8, 0], [x * 0.6, 14, z * 0.6], [x, 15, z], [x, y - 0.4, z]], 0.26, G, 12, 6);
        lathe([[0, 0], [0.4, 0], [1, 0.5], [0, 0.5]], Y, x, y - 0.5, z, 12); CY(0.38, 0.38, 2, gl(WH), x, y, z, 0, 0, 8); bead(0.55, [0xffcf6e], x, y + 2.8, z, 1.7); bead(0.26, [0xfff8d8], x, y + 2.6, z + 0.45); if (x || z) gem(0.4, [0xf7e6ff], x, y - 1.5, z, 1.7);
      }
      T(1.7, 0.14, Y, 0, 14, 0, HP); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; gem(0.34, gl(0xfff4ff), Math.sin(a) * 1.7, 13.2, Math.cos(a) * 1.7, 1.7); }
      rose(0, 7, 1.2, 0.8, HOT); rose(-0.8, 6.2, 1, 0.55, PK); rose(0.8, 6.2, 1, 0.55, 0xfff0f4);
    },
    pa_carpet(K) {
      const { B, gl, HP } = K, { Y, heart, slat, gem, prism } = tools(K);
      B(12, 0.18, 32, 0.06, RED, 0, 0, 0); B(8.6, 0.04, 31, 0.01, 0xdd4379, 0, 0.17, 0);
      for (const x of [-5, 5]) B(0.6, 0.06, 31, 0.02, Y, x, 0.18, 0);
      for (let z = -12; z <= 12; z += 6) { heart(1.05, Y, 0, 0.18, z, -HP, 0.04).scale.set(1.15, 1.75, 1); for (const x of [-3.2, 3.2]) prism([[x, z + 1.9], [x + 0.62, z + 3], [x, z + 4.1], [x - 0.62, z + 3]], 0.18, 0.26, PK); }
      for (let x = -5.4; x <= 5.5; x += 1.2) for (const z of [-16.4, 16.4]) slat(0.4, 0.14, 1.1, Y, x, 0, z);
    },
    pa_rug(K) {
      K.round(9, (q, m) => {
        K.dot(q, m, m, 512, '#e7b24a'); K.dot(q, m, m, 496, '#8d66cf'); K.dot(q, m, m, 440, '#fbe6ee');
        for (let i = 0; i < 28; i++) { const a = i / 28 * K.TAU; K.dot(q, m + Math.cos(a) * 440, m + Math.sin(a) * 440, 40, '#8d66cf'); K.dot(q, m + Math.cos(a) * 462, m + Math.sin(a) * 462, 12, '#ffd98a'); }
        for (let i = 0; i < 12; i++) { const a = i / 12 * K.TAU; K.heart(q, m + Math.cos(a) * 350, m + Math.sin(a) * 350, 26, i % 2 ? '#f39abd' : '#b795e6'); }
        K.dot(q, m, m, 292, '#e7b24a'); K.dot(q, m, m, 282, '#f7a9c6'); K.dot(q, m, m, 232, '#fbd3e0');
        for (let k = 0; k < 6; k++) { const n = [10, 9, 8, 6, 5, 3][k], r = [170, 138, 106, 74, 44, 18][k]; for (let i = 0; i < n; i++) { const a = (i + k * 0.5) / n * K.TAU; K.dot(q, m + Math.cos(a) * r, m + Math.sin(a) * r, [62, 56, 48, 40, 32, 22][k], ['#d9477f', '#e9669a', '#dd4f88', '#f07fae', '#e2578f', '#ffb3cd'][k]); } }
      });
    },
    pa_cloud(K) {
      const { B, CY, E, gl, both } = K, { G, Y, bead, tube, S, gem } = tools(K);
      B(13, 0.9, 5.2, 0.42, gl(PK), 0, 3.8, 2.7); B(13.3, 0.3, 5.5, 0.12, Y, 0, 3.75, 2.7);
      [[-5.4, 2.6, 2.1], [-2.4, 1.7, 2.5], [1.2, 2, 2.7], [4.8, 2.5, 2.2], [-6.6, 3.5, 1.4], [6.7, 3.4, 1.4], [-0.6, 0.6, 1.7]].forEach((p, i) => S(p[2], gl([0xffffff, 0xf0e0ff, 0xffffff, 0xffe6f1, 0xffe6f1, 0xf0e0ff, 0xf0e0ff][i]), p[0], p[1], 1.6 + (i % 2) * 0.7, 1.1, 0.85, 0.85));
      for (const [x, l] of [[-4.6, 2.4], [0, 3.6], [4.6, 2.4]]) { for (let y = 0; y > -l; y -= 0.7) bead(0.15, Y, x, 0.4 + y, 3); if (x) E(K.moonS(0.8), 0.2, 0.14, Y, x, -l, 3); else E(K.heartS(0.85), 0.25, 0.18, gl(HOT), x, -l, 3); }
    },
    pa_shelf(K) {
      const { B, E, gl, both, heartS } = K, { G, Y, bead, scroll, tube, crown, quilt, bear, rose, S } = tools(K), top = (u) => 0.82 + 0.18 * Math.pow(Math.sin(Math.PI * u), 0.9);
      quilt(13, 17, 2.6, gl(0xffd9e6), 0, 0.6, 0.2, { top, d: 0.4, dot: Y }); const rim = [[-6.7, 0.6, 0.45]]; for (let i = 0; i <= 18; i++) { const u = i / 18; rim.push([(u - 0.5) * 13.4, 0.6 + 17.3 * top(u), 0.45]); } rim.push([6.7, 0.6, 0.45]); tube(rim, 0.4, G, 44, 6);
      for (const y of [0.6, 8.8]) { B(14.2, 0.8, 5.3, 0.32, gl(WH), 0, y, 2.8); B(14.5, 0.3, 5.6, 0.12, Y, 0, y + 0.12, 2.8); B(13, 0.12, 4.2, 0.05, gl(HOT), 0, y + 0.74, 2.8); both((k) => { scroll(k * 5.4, y - 1.2, 1.3, 1.15, k); S(0.4, Y, k * 6.9, y + 1.1, 5.1); }); for (let i = -3; i <= 3; i++) bead(0.26, i % 2 ? gl(HOT) : Y, i * 1.9, y - 0.1, 5.2); }
      both((k) => scroll(k * 2.3, 18.2, 0.7, 1, k)); bear(0, 18.6, 0.8, 1.2); crown(0, 19.7, 0.8, 0.75);
    },
    pa_swing(K) {
      K.move('seat');      // 고리에 걸린 채 통째로 흔들린다
      const { B, E, gl, both, heartS, poly } = K, { G, Y, bead, tube, rose, S, gem } = tools(K), a = [];
      for (let i = 0; i <= 26; i++) { const t = Math.PI * (1.06 + 0.88 * i / 26); a.push([Math.cos(t) * 8, 8 + Math.sin(t) * 8]); } for (let i = 0; i <= 26; i++) { const t = Math.PI * (1.94 - 0.88 * i / 26); a.push([Math.cos(t) * 7.9, 9.4 + Math.sin(t) * 5.9]); }
      E(poly(a), 1.2, 0.5, gl(0xffd666), 0, 0.6, 1.6); for (const [x, y, r] of [[-4.6, 3.1, 0.55], [4.9, 3.4, 0.45], [-2.6, 1.8, 0.35], [2.8, 1.8, 0.5]]) S(r, gl(0xf7bd45), x, y, 2.6, 1, 1, 0.3);
      B(8.6, 1, 4.6, 0.45, gl(HOT), 0, 3.6, 3.2); B(8.9, 0.3, 4.9, 0.12, Y, 0, 3.6, 3.2); for (let i = -2; i <= 2; i++) gem(0.36, gl(i % 2 ? WH : LV), i * 1.8, 3, 5.5, 1.5);
      both((k) => { for (let i = 0; i < 12; i++) bead(0.32, i % 3 ? Y : gl(WH), k * (7.6 - i * 0.56), 8.2 + i * 1, 1.6); rose(k * 7.7, 8, 2.2, 1, HOT); rose(k * 6.8, 7.2, 2.4, 0.65, PK); });
      E(heartS(1.7), 0.5, 0.3, gl(HOT), 0, 19.6, 1.6); K.T(0.6, 0.18, Y, 0, 21.6, 1.6);
    },
    pa_rose(K) {
      const { gl, TAU, HP } = K, { G, Y, lathe, column, rose, bead, scroll, T, S } = tools(K);
      column(0, 0, 0, 1.4, 8.4, gl(WH), 8);
      lathe([[0, 0], [1.2, 0], [0.7, 0.8], [2.6, 2.6], [2.4, 4], [1.4, 5], [2, 6], [0, 5.8]], gl(DLV), 0, 8.4, 0, 20); T(2.6, 0.2, Y, 0, 11.2, 0, HP); T(2, 0.2, Y, 0, 14.4, 0, HP); for (const k of [-1, 1]) scroll(k * 2.7, 12.6, 0, 0.9, -k, Y);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; S(1, gl(0x6fcaa0), Math.sin(a) * 2.8, 15.2 + (i % 2) * 0.5, Math.cos(a) * 2.8, 0.7, 0.35, 1.5).rotation.y = a; }
      S(2.6, gl(0x6fcaa0), 0, 17, 0, 1, 0.9, 1); [[0, 19.2, 0.6], [-2.1, 18.4, 0.6], [2.1, 18.4, 0.6], [-1.2, 17.2, 2.2], [1.3, 17.4, 2.2], [0, 18.4, 1.9], [-2.8, 16.6, 1], [2.8, 16.6, 1], [0, 15.8, 2.6]].forEach((p, i) => rose(p[0], p[1], p[2], 1.2, [HOT, PK, 0xfff0f4][i % 3]));
    },
    pa_coach(K) {
      const { B, CY, E, gl, HP, TAU, both, THREE: T3, put } = K, { G, Y, lathe, tube, bead, crown, scroll, drape, swag, rose, quilt, slab, T, S } = tools(K), X = 1.4;
      K.move('body');      // 바퀴와 차대 말고는 흔들린다
      const rib = (a, lo, hi) => { const p = []; for (let i = 0; i <= 10; i++) { const t = lo + (hi - lo) * i / 10; p.push([Math.cos(t), Math.sin(t)]); } return p; };
      const lobe = (a, c, lo, hi) => { const e = new T3.PlaneGeometry(1, 1, 6, 10), p = e.attributes.position, da = TAU / 14; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) + 0.5, t = lo + (hi - lo) * v, b = a + u * da, r = (1 + 0.1 * Math.cos(u * Math.PI)) * Math.pow(Math.cos(t), 0.72); p.setXYZ(i, X + Math.sin(b) * 7.7 * r, 11 + Math.sin(t) * 6.4 * (1 - 0.1 * Math.pow(Math.sin(Math.max(t, 0)), 6)), Math.cos(b) * 5.6 * r); } e.computeVertexNormals(); put(e, c); };
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, door = Math.cos(a) > 0.55; const c = gl(i % 2 ? 0xf77fae : 0xff9cc2); if (door) { lobe(a, c, 0.78, 1.5); lobe(a, c, -1.35, -0.72); } else lobe(a, c, -1.35, 1.5); }
      for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * TAU, s = Math.sin(a), c = Math.cos(a), lo = c > 0.45 ? 0.8 : -1.1; tube(Array.from({ length: 8 }, (_, j) => { const t = lo + (1.45 - lo) * j / 7, r = Math.pow(Math.cos(t), 0.72) * 1.01; return [X + s * 7.7 * r, 11 + Math.sin(t) * 6.4, c * 5.6 * r]; }), 0.13, Y, 10, 3); }
      slab(6.6, -3.6, 2.6, 1.6, 0.9, gl(WH), 5.6, 0.2).position.x = X; slab(6.75, -3.6, 2.7, 1.6, 0.3, Y, 5.8, 0.1).position.x = X; slab(6, -3.4, 2.2, 1.5, 0.12, gl(RED), 6.46, 0.04).position.x = X;
      const arch = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; arch.push([X + Math.cos(a) * 5.7, 10.2 + Math.sin(a) * 5.3, 4.1 - Math.abs(Math.cos(a)) * 0.6]); } arch.unshift([X + 5.3, 6.2, 3.6]); arch.push([X - 5.3, 6.2, 3.6]); tube(arch, 0.42, Y, 44, 6);
      swag(X - 5, X, 15, 3.4, 2.2, HOT, 0.4); swag(X, X + 5, 15, 3.4, 2.2, HOT, 0.4); both((k) => drape((v) => X + k * (4.9 + v * 0.3), (v) => 1.8 - 0.7 * Math.sin(v * 3.1), 13.6, 6.4, 3.4, 2, gl(PK), 0.22)); rose(X, 15.2, 4.4, 0.85, 0xfff0f4);
      CY(3, 3.2, 0.5, Y, X, 17.1, 0, 0, 0, 22); CY(2.7, 2.7, 0.3, gl(LV), X, 17.5, 0, 0, 0, 20); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; S(1.1, gl(i % 2 ? 0x7fd6b0 : MINT), X + Math.sin(a) * 3.6, 16.7, Math.cos(a) * 3.2, 0.9, 0.3, 1.3).rotation.y = a; }
      B(4.8, 0.8, 5, 0.35, Y, -8.4, 5, 0); B(4.4, 0.8, 4.6, 0.38, gl(RED), -8.4, 5.6, 0); tube([[-6, 5.4, 2.4], [-8.4, 4.8, 2.6], [-11.2, 5.4, 2.6], [-11.8, 7.8, 2.6], [-10.9, 8.4, 2.6]], 0.3, G, 20, 6); tube([[-6, 5.4, -2.4], [-8.4, 4.8, -2.6], [-11.2, 5.4, -2.6], [-11.8, 7.8, -2.6], [-10.9, 8.4, -2.6]], 0.3, G, 20, 6);
      K.move();
      both((j) => { tube([[-10, 4.6, j * 3.4], [-5, 3.4, j * 3.4], [1.4, 4.2, j * 3.4], [7, 3.6, j * 3.4], [10.6, 6, j * 3.4], [10.4, 8, j * 3.4]], 0.36, Y, 30, 6); scroll(10.2, 8.6, j * 3.4, 0.9, 1, Y);
        for (const [x, R] of [[-7.4, 2.9], [7.6, 3.7]]) { const z = j * 4.7; T(R, 0.42, Y, x, R + 0.3, z); T(R * 0.72, 0.14, gl(HOT), x, R + 0.3, z); for (let i = 0; i < 4; i++) { const o = CY(0.2, 0.2, R * 2, gl(WH), x, 0, z, 0, i / 4 * Math.PI + 0.2, 6); o.position.y = R + 0.3; } S(0.85, gl(HOT), x, R + 0.3, z + j * 0.3, 1, 1, 0.6); T(0.8, 0.16, Y, x, R + 0.3, z + j * 0.4); } });
      K.move('body');
      both((k) => { const x = X + k * 6.9; tube([[X + k * 6.4, 12, 3.4], [x + k * 0.6, 12.8, 4], [x + k * 0.2, 11.9, 4.2]], 0.14, G, 8, 5); S(0.75, [0xffe39a], x + k * 0.2, 10.9, 4.2, 1, 1.25, 1); K.N(0.85, 0.8, Y, x + k * 0.2, 11.6, 4.2, 0, 0, 8); });
    },
    pa_mirror(K) {
      const { gl, both, THREE: T3, put, pic, TAU } = K, { G, Y, bead, tube, scroll, crown, rose, bear, S } = tools(K);
      const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; pts.push([Math.sin(a) * 5, 9 + Math.cos(a) * 7.4, 0.7]); }
      tube(pts, 0.8, Y, 56, 9); tube(pts.map((p) => [p[0] * 1.13, 9 + (p[1] - 9) * 1.09, 0.6]), 0.24, G, 56, 5); tube(pts.map((p) => [p[0] * 0.86, 9 + (p[1] - 9) * 0.9, 0.9]), 0.24, gl(WH), 48, 5); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; bead(0.3, gl(i % 3 ? WH : HOT), Math.sin(a) * 5, 9 + Math.cos(a) * 7.4, 1.5); }
      const o = put(new T3.CircleGeometry(1, 40), pic(128, 128, (q) => { const r = q.createLinearGradient(0, 128, 128, 0); r.addColorStop(0, '#a9b9f0'); r.addColorStop(0.45, '#eee9ff'); r.addColorStop(0.6, '#c9dcfa'); r.addColorStop(1, '#f3bfd9'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 7; q.lineCap = 'round'; q.beginPath(); q.moveTo(28, 66); q.lineTo(58, 26); q.moveTo(42, 74); q.lineTo(56, 56); q.stroke(); }), 0, 9, 0.5); o.scale.set(4.6, 7, 1);
      bear(0, 17.4, 0.9, 1.3); crown(0, 18.6, 0.9, 0.9); both((k) => { scroll(k * 2.8, 17, 1, 1.4, k); scroll(k * 2.6, 1.4, 1, 1.4, k); rose(k * 5.4, 9, 1.4, 0.9, HOT); }); rose(0, 1.4, 1.4, 1.2, HOT);
    },
    pa_sofa(K) {
      const { THREE: T3, B, CY, E, gl, both, HP } = K, { G, Y, lathe, tube, bead, scroll, crown, rose, quilt, heart, gem, S } = tools(K);
      B(20.4, 1.3, 6.6, 0.5, Y, 0, 1.7, 0); B(19.6, 1.8, 6.6, 0.85, gl(0xb596ec), 0, 2.5, 0.1); for (let i = -4; i <= 4; i++) i % 2 ? heart(0.42, gl(PK), i * 2, 2.3, 3.3, 0, 0.12) : gem(0.4, gl(WH), i * 2, 2.3, 3.4, 1.1);
      both((k) => { for (const z of [-2.4, 2.6]) { lathe([[0, 0], [0.42, 0], [0.62, 0.3], [0.34, 0.7], [0.8, 1.5], [0.95, 2.2]], Y, k * 9, 0, z, 12); S(0.3, G, k * 9, 1.55, z + 0.85); } });
      const h = (u) => 0.62 + 0.38 * Math.pow(Math.sin(Math.PI * u), 1.6) + 0.1 * Math.cos(u * Math.PI * 4), s = new T3.Shape(), rim = []; s.moveTo(-9.6, 0); for (let i = 0; i <= 24; i++) { const u = i / 24, x = -9.6 + 19.2 * u, y = 5.6 * h(u); s.lineTo(x, y); rim.push([x, 3.75 + y, -3.1]); } s.lineTo(9.6, 0);
      E(s, 1, 0.3, gl(0x8a68cf), 0, 3.6, -3.2); quilt(18.4, 5.2, 2.3, gl(LV), 0, 3.7, -2.7, { top: h, d: 0.5, dot: Y }); tube(rim, 0.66, Y, 36, 6); both((k) => { scroll(k * 1.7, 9.9, -2.7, 0.9, k); S(0.95, Y, k * 9.6, 7.8, -3.1); }); heart(1.1, gl(HOT), 0, 10.2, -2.7, 0, 0.5);
      both((k) => { tube([[k * 9.8, 3.6, -2.8], [k * 9.9, 5.6, -2.4], [k * 10, 5.8, 0], [k * 10, 5.4, 2.9]], 0.95, gl(LV), 14, 9); S(1.1, Y, k * 10, 5.4, 3, 1, 1, 0.45); S(0.5, gl(HOT), k * 10, 5.4, 3.4, 1, 1, 0.5); B(1.4, 2.4, 5.6, 0.4, gl(0x8a68cf), k * 9.9, 3, 0.1); });
      both((k) => { const o = S(1.35, gl(HOT), k * 8.2, 5, -1.2, 1, 1, 0.55); o.rotation.set(-0.3, -k * 0.4, 0); });
    },
    pa_pouf(K) {
      const { CY, gl, HP, TAU } = K, { G, Y, lathe, bead, gem, S, T } = tools(K);
      lathe([[0, 0.8], [2.8, 0.8], [3.7, 1.6], [3.8, 2.6], [3.4, 3.4], [2.4, 3.9], [0, 4]], gl(HOT), 0, 0, 0, 28); T(3.8, 0.24, Y, 0, 2, 0, HP); T(2.5, 0.2, Y, 0, 3.92, 0, HP); CY(2.4, 2.4, 0.14, gl(PK), 0, 3.92, 0, 0, 0, 22);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, s = Math.sin(a), c = Math.cos(a); gem(0.38, gl(i % 2 ? WH : MINT), s * 3.75, 2.9, c * 3.75, 1.1); if (i % 2) S(0.75, Y, s * 2.6, 0.6, c * 2.6, 1, 0.85, 1); }
    },
  };

  const bloom = (q, x, y, s, c) => { q.fillStyle = c; for (const [dx, dy, rx, ry, r] of [[0, -20, 9, 20, 0], [-17, -8, 8, 18, -0.85], [17, -8, 8, 18, 0.85], [0, 16, 5, 16, 0], [-14, 20, 5, 13, 0.9], [14, 20, 5, 13, -0.9]]) { q.beginPath(); q.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, r, 0, Math.PI * 2); q.fill(); } };
  const paper = {
    w_pa(q, K) {
      K.fillAll(q, '#fbcfe0'); for (let i = 0; i < 4; i++) { q.fillStyle = '#ffe0ea'; q.fillRect(i * 128, 0, 64, 512); q.fillStyle = 'rgba(226,170,90,.55)'; q.fillRect(i * 128, 0, 2.5, 512); q.fillRect(i * 128 + 64, 0, 2.5, 512); }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { bloom(q, i * 128 + 33, j * 128 + 64, 0.8, '#f8c3d8'); K.dot(q, i * 128 + 97, j * 128, 6, '#ffe6ee'); K.dot(q, i * 128 + 97, j * 128 + 128, 6, '#ffe6ee'); K.heart(q, i * 128 + 97, j * 128 + 64, 9, '#ffe6ee'); }
    },
    f_marble_pa(q, K) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const w = (i + j) % 2, x = i * 128, y = j * 128, g = q.createLinearGradient(x, y, x + 128, y + 128); g.addColorStop(0, w ? '#e8a6c8' : '#fbe6ec'); g.addColorStop(1, w ? '#da92bd' : '#f2d5e2'); q.fillStyle = g; q.fillRect(x, y, 128, 128);
        q.save(); q.beginPath(); q.rect(x, y, 128, 128); q.clip(); q.lineCap = 'round'; for (let n = 0; n < 5; n++) { let a = x + K.rnd() * 128, b = y + K.rnd() * 60; const c = K.rnd() > 0.5 ? 1 : -1; q.strokeStyle = w ? 'rgba(255,225,240,.42)' : 'rgba(205,140,185,.34)'; q.lineWidth = 1 + K.rnd() * 3; q.beginPath(); q.moveTo(a, b); for (let k = 0; k < 6; k++) { a += c * (6 + K.rnd() * 20); b += 6 + K.rnd() * 18; q.lineTo(a, b); } q.stroke(); } q.restore(); }
      q.strokeStyle = '#e5b25c'; q.lineWidth = 3.5; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 128, 0); q.lineTo(i * 128, 512); q.moveTo(0, i * 128); q.lineTo(512, i * 128); q.stroke(); }
      for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const x = i * 128, y = j * 128; for (const [r, c] of [[22, '#eabb63'], [16, '#8f68cc']]) { q.fillStyle = c; q.beginPath(); q.moveTo(x, y - r); q.lineTo(x + r, y); q.lineTo(x, y + r); q.lineTo(x - r, y); q.fill(); } }
    },
  };

  let moonM, silkM;      // 창과 벽감 그림은 한 번만 그려 둔다(방에 들어올 때마다 그리면 쌓인다)
  function shell(K, S) {
    const { CY, E, gl, put, pic, both, TAU, HP, THREE: T3, heartS } = K, { G, Y, lathe, tube, bead, column, scroll, crown, rose, bear, chand, gem, slat, S: ball, T: tor } = tools(K), RX = S.RX, Z = -20;
    const arch = (cx, w, lo, hi) => { const s = new T3.Shape(); s.moveTo(cx - w, lo); s.lineTo(cx + w, lo); s.lineTo(cx + w, hi); s.absarc(cx, hi, w, 0, Math.PI, false); s.lineTo(cx - w, lo); return s; };
    const band = (cx, r0, r1, lo, hi, d, c, z) => { const s = arch(cx, r1, lo, hi), h = new T3.Path(); h.moveTo(cx - r0, lo + 0.01); h.lineTo(cx + r0, lo + 0.01); h.lineTo(cx + r0, hi); h.absarc(cx, hi, r0, 0, Math.PI, false); h.lineTo(cx - r0, lo + 0.01); s.holes.push(h); const e = new T3.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 18 }); put(e, c, 0, 0, z); };
    const WY = 30.5, WR = 13, WL = 8.4, W1 = 768, H1 = 1010, U = W1 / (2 * WR);
    const m = moonM = moonM || pic(W1, H1, (q) => {
      const cx = W1 / 2, cy = WR * U, col = ['#ff9cc4', '#c3a2f5', '#93e0d6', '#ffd58c', '#a3c8ff'];
      let g = q.createLinearGradient(0, 0, 0, H1); g.addColorStop(0, '#6a57c4'); g.addColorStop(cy / H1, '#a085e3'); g.addColorStop(1, '#a085e3'); q.fillStyle = g; q.fillRect(0, 0, W1, H1);
      for (let i = 0; i < 6; i++) { g = q.createLinearGradient(0, cy, 0, H1); g.addColorStop(0, '#a085e3'); g.addColorStop(1, i % 2 ? '#f6bddb' : '#efaed3'); q.fillStyle = g; q.fillRect(i * W1 / 6, cy, W1 / 6, H1 - cy); }
      q.strokeStyle = '#f3c266'; q.lineWidth = 6; for (let i = 1; i < 6; i++) { q.beginPath(); q.moveTo(i * W1 / 6, cy); q.lineTo(i * W1 / 6, H1); q.stroke(); }
      const n = 16, R = WR * U; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU - HP; q.save(); q.translate(cx, cy); q.rotate(a); q.beginPath(); q.moveTo(236, -44); q.quadraticCurveTo(300, -78, 344, -44); q.quadraticCurveTo(378, 0, 344, 44); q.quadraticCurveTo(300, 78, 236, 44); q.closePath(); g = q.createLinearGradient(230, 0, 370, 0); g.addColorStop(0, '#fff3f8'); g.addColorStop(0.35, col[i % 5]); g.addColorStop(1, col[i % 5]); q.fillStyle = g; q.fill(); q.lineWidth = 7; q.strokeStyle = '#f3c266'; q.stroke(); K.dot(q, 306, 0, 15, '#fff6e0'); q.beginPath(); q.arc(306, 0, 15, 0, TAU); q.lineWidth = 4; q.stroke(); q.restore(); }
      g = q.createLinearGradient(0, cy - 230, 0, cy + 230); g.addColorStop(0, '#2c2872'); g.addColorStop(0.6, '#4a3ea6'); g.addColorStop(1, '#8a5fc6'); q.fillStyle = g; q.beginPath(); q.arc(cx, cy, 232, 0, TAU); q.fill(); q.save(); q.beginPath(); q.arc(cx, cy, 228, 0, TAU); q.clip();
      g = q.createRadialGradient(cx - 90, cy, 100, cx - 90, cy, 210); g.addColorStop(0, 'rgba(255,214,190,.16)'); g.addColorStop(1, 'rgba(255,214,170,0)'); q.fillStyle = g; q.fillRect(0, 0, W1, H1); K.moon(q, cx - 28, cy - 8, 160, '#fff3c9');
      for (const [x, y, r] of [[90, -60, 7], [120, 40, 5], [50, -130, 5], [150, -20, 4], [70, 100, 5], [-150, -160, 4]]) K.dot(q, cx + x, cy + y, r, '#fff7dc');
      for (const [x, y, s, c] of [[-120, 190, 1.2, '#c9a6f2'], [60, 200, 1.35, '#f3b4d8'], [190, 170, 1, '#b99af0'], [-230, 150, 0.9, '#f3b4d8']]) for (const [a, b, r] of [[-50, 8, 34], [0, -10, 46], [50, 8, 36], [0, 24, 50]]) K.dot(q, cx + x + a * s, cy + y + b * s, r * s, c); q.restore();
      q.strokeStyle = '#ffd37a'; q.lineWidth = 12; q.beginPath(); q.arc(cx, cy, 232, 0, TAU); q.stroke(); q.lineWidth = 7; q.beginPath(); q.arc(cx, cy, R - 6, 0, TAU); q.stroke();
    }, true);
    m.map.repeat.set(1 / (2 * WR), U / H1); m.map.offset.set(0.5, 1 - (WY + WR) * U / H1);
    put(new T3.ShapeGeometry(arch(0, WR, WL, WY), 32), m, 0, 0, Z + 0.12);
    band(0, WR - 0.3, WR + 0.5, WL, WY, 0.55, Y, Z); band(0, WR + 0.5, WR + 2.5, WL, WY, 0.4, gl(WH), Z); band(0, WR + 2.5, WR + 3, WL, WY, 0.55, Y, Z);
    for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; bead(0.42, i % 2 ? gl(PK) : Y, Math.cos(a) * (WR + 1.5), WY + Math.sin(a) * (WR + 1.5), Z + 0.2); }
    const CX = 34.6, AR = 14.2, AY = 26.5, v = silkM = silkM || pic(512, 512, (q) => { K.fillAll(q, '#8463c6'); for (let i = 0; i < 4; i++) for (let j = -1; j < 5; j++) { const x = i * 128 + 64, y = j * 128 + (i % 2) * 64 + 64; q.strokeStyle = '#9374d3'; q.lineWidth = 5; q.beginPath(); q.moveTo(x, y - 62); q.bezierCurveTo(x + 58, y - 36, x + 58, y + 36, x, y + 62); q.bezierCurveTo(x - 58, y + 36, x - 58, y - 36, x, y - 62); q.stroke(); bloom(q, x, y, 0.95, '#9576d6'); } });
    v.map.wrapS = v.map.wrapT = T3.RepeatWrapping; v.map.repeat.set(1 / 20, 1 / 20);
    both((k) => {
      const c = k * CX; put(new T3.ShapeGeometry(arch(c, AR, 8.4, AY), 32), v, 0, 0, Z + 0.1);
      band(c, AR - 0.3, AR + 0.4, 8.4, AY, 0.55, Y, Z); band(c, AR + 0.4, AR + 2.2, 8.4, AY, 0.4, gl(WH), Z); band(c, AR + 2.2, AR + 2.6, 8.4, AY, 0.5, Y, Z);
      for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; bead(0.38, i % 2 ? gl(PK) : Y, c + Math.cos(a) * (AR + 1.3), AY + Math.sin(a) * (AR + 1.3), Z + 0.2); }
      bear(c, AY + AR + 1.5, Z + 0.6, 1.9); crown(c, AY + AR + 3.2, Z + 0.8, 1.2); for (const d of [-1, 1]) { scroll(c + d * 3.4, AY + AR + 1.6, Z + 0.6, 1.4, d); }
      for (const d of [-1, 1]) { const x = c + d * (AR + 1.3); slat(3.4, 1.2, 0.6, Y, x, AY - 0.6, Z + 0.3); slat(3, 0.5, 0.5, gl(WH), x, AY + 0.6, Z + 0.25); }
      const x = k * 17.6; for (let i = -2; i <= 2; i++) { const a = i * 0.5, L = 3.1 - Math.abs(i) * 0.35; ball(L / 1.9, Y, x + Math.sin(a) * L * 0.9, 38.4 + Math.cos(a) * L * 0.9, Z + 0.3, 0.42, 1, 0.16, -a); } for (const d of [-1, 1]) scroll(x + d * 1.5, 37.4, Z + 0.4, 1.2, d); rose(x, 38, Z + 0.45, 1.2, HOT); rose(x - 1.25, 37, Z + 0.4, 0.75, PK); rose(x + 1.25, 37, Z + 0.4, 0.75, 0xfff0f4); for (let i = 0; i < 4; i++) bead(0.42 - i * 0.05, i % 2 ? gl(WH) : Y, x, 35.6 - i * 0.95, Z + 0.4); gem(0.55, gl(HOT), x, 31.6, Z + 0.4, 1.7);
      for (let i = 0; i < 3; i++) { const a = -k * i * 0.5; ball(1.5 - i * 0.12, Y, k * 51.6 + Math.sin(a) * 2.5, 38.4 + Math.cos(a) * 2.5, Z + 0.3, 0.42, 1, 0.16, -a); } scroll(k * 50.4, 37.4, Z + 0.4, 1.2, -k); rose(k * 51.6, 38, Z + 0.45, 1.1, HOT);
      chand(c, 43.4, -13, 0.5, 6); CY(0.1, 0.1, 10, G, c, 47, -13, 0, 0, 5);
    });
    slat(2 * RX, 1.4, 1.2, Y, 0, 46.4, Z + 0.6); slat(2 * RX, 2.4, 1, gl(WH), 0, 47.8, Z + 0.5); slat(2 * RX, 1, 1.4, Y, 0, 50.2, Z + 0.7);
    slat(2 * RX, 8, 0.3, gl(IV), 0, 0, Z + 0.15); slat(2 * RX, 0.6, 0.6, Y, 0, 8, Z + 0.3); slat(2 * RX, 1.2, 0.6, Y, 0, 0, Z + 0.3);
    for (let x = -RX + 4; x < RX - 2; x += 7.8) { if (Math.abs(x) < 14) continue; slat(5.6, 4.6, 0.3, gl(PK), x, 2.2, Z + 0.3); const p = [[x - 2.8, 2.2], [x + 2.8, 2.2], [x + 2.8, 6.8], [x - 2.8, 6.8]].map((w) => [w[0], w[1], Z + 0.45]); p.push(p[0]); for (let i = 0; i < 4; i++) tube([p[i], p[i + 1]], 0.16, Y, 1, 3); }
    both((k) => {
      const x = k * (RX - 1.4), zs = [-17.8, -2, 14, 30];
      for (const z of zs) { column(x, 0, z, 1.45, 34, gl(WH), 8);}
      for (let i = 0; i < 3; i++) { const a = zs[i], b = zs[i + 1], mid = (a + b) / 2, r = (b - a) / 2, p = []; for (let j = 0; j <= 12; j++) { const t = Math.PI * (1 - j / 12); p.push([x, 33.8 + Math.sin(t) * 6, mid + Math.cos(t) * r]); } tube(p, 0.8, gl(WH), 16, 6); tube(p.map((w) => [w[0] - k * 0.5, w[1] - 0.7, w[2]]), 0.26, Y, 16, 4); tube(p.map((w) => [w[0] - k * 0.5, w[1] + 0.7, w[2]]), 0.26, Y, 16, 4);
        slat(0.4, 23, 9.4, gl(DLV), k * (RX - 0.2), 9.6, mid); for (const y of [9.4, 32.6]) slat(0.5, 0.5, 10, Y, k * (RX - 0.3), y, mid); for (const d of [-4.8, 4.8]) slat(0.5, 23, 0.5, Y, k * (RX - 0.3), 9.6, mid + d); }
      slat(0.6, 7, 58, gl(IV), k * (RX - 0.3), 0, 9); slat(0.9, 0.6, 58, Y, k * (RX - 0.45), 7, 9);
    });
  }

  const T_ = (y, x0, x1, z0, z1) => ({ y, b: [x0, x1, z0, z1] }), pt = (y, x, z) => T_(y, x, x, z, z);
  const ring = (y, R, n, a0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (a0 || 0); return pt(y, Math.sin(a) * R, Math.cos(a) * R); });
  const LIST = [
    ['pa_stair', '대계단 발코니', 'Grand Stairs', 'table', 'floor', 4000, 34, [T_(12.4, -10, 10, -5.4, -0.4), T_(20.6, -5, 5, -6.4, -6), T_(1.4, -7.5, 7.5, 0.2, 0.7), T_(2.7, -5.4, 5.4, -7, -2), ...[-1, 1].flatMap((k) => [pt(1.12, k * 12.7, 6.7), pt(4.21, k * 14.7, 3.7), pt(7.3, k * 15.7, 0.4), pt(10.39, k * 15.1, -2.9)])]],
    ['pa_carousel', '인형 회전목마', 'Carousel', 'prop', 'floor', 3600, 33, ring(5, 7.3, 6, -0.065)],
    ['pa_bed', '왕관 캐노피 침대', 'Canopy Bed', 'seat', 'floor', 2600, 30, [T_(5.5, -5, 5, 0, 5.4)]],
    ['pa_throne', '금빛 왕좌', 'Golden Throne', 'seat', 'floor', 3200, 32, [pt(5.6, 0, -0.9), T_(1.2, -2.6, 2.6, 2.4, 2.8)]],
    ['pa_crown', '삼단 왕관 진열대', 'Crown Tiers', 'table', 'floor', 2400, 29, [pt(3.9, -6.6, 0), pt(3.9, -4.6, 4.7), pt(3.9, 0, 6.6), pt(3.9, 4.6, 4.7), pt(3.9, 6.6, 0), pt(11.5, -4.2, 1.6), pt(11.5, 0, 4.5), pt(11.5, 4.2, 1.6), pt(19.1, 0, 0.8)]],
    ['pa_angel', '천사 날개 의자', 'Angel Chair', 'seat', 'floor', 1800, 28, [pt(5, 0, 0.4)]],
    ['pa_fount', '조개 분수', 'Shell Fountain', 'prop', 'floor', 2800, 31, [pt(1.9, -9.6, -0.5), pt(1.9, 9.6, -0.5), pt(1.9, -8, 4.6), pt(1.9, -3, 8.4), pt(1.9, 3, 8.4), pt(1.9, 8, 4.6)]],
    ['pa_case', '궁전 장식장', 'Royal Cabinet', 'table', 'floor', 2200, 29, [T_(4.9, -5, 5, 0, 0.5), T_(12.4, -5, 5, 0, 0.5), T_(19.9, -5, 5, 0, 0.5)]],
    ['pa_jewel', '보석함 진열대', 'Jewel Box', 'table', 'floor', 2000, 28, [T_(9.1, -5, 5, -4.4, -4), T_(6.3, -5, 5, -0.6, 0), T_(3.5, -5.4, 5.4, 4, 4.4)]],
    ['pa_coach', '호박 마차', 'Pumpkin Coach', 'table', 'floor', 3000, 32, [T_(6.6, -1.4, 4.2, 0.4, 1.4), pt(17.8, 1.4, 0), pt(6.4, -9.1, 0)]],
    ['pa_harp', '금빛 하프', 'Golden Harp', 'prop', 'floor', 1600, 28],
    ['pa_chand', '궁전 샹들리에', 'Royal Chandelier', 'light', 'fix', 3800, 34],
    ['pa_candle', '촛대 기둥', 'Candle Pillar', 'light', 'floor', 1100, 27],
    ['pa_rose', '장미 화병 기둥', 'Rose Pillar', 'prop', 'floor', 900, 27],
    ['pa_sofa', '장미 벨벳 소파', 'Rose Sofa', 'seat', 'floor', 1900, 28, [T_(4.35, -7.6, 7.6, 0.6, 1)]],
    ['pa_pouf', '보석 스툴', 'Jewel Stool', 'seat', 'floor', 800, 27, [pt(4.05, 0, 0)]],
    ['pa_carpet', '레드 카펫', 'Red Carpet', 'rug', 'rug', 1200, 29],
    ['pa_rug', '장미 깔개', 'Rose Rug', 'rug', 'rug', 1000, 27],
    ['pa_cloud', '구름 선반', 'Cloud Shelf', 'hang', 'hang', 1300, 30, [T_(4.7, -5, 5, 2.8, 3.2)]],
    ['pa_shelf', '금테 벽 선반', 'Gilded Shelf', 'hang', 'hang', 1500, 31, [T_(1.5, -5, 5, 2.8, 3.2), T_(9.7, -5, 5, 2.8, 3.2)]],
    ['pa_swing', '달 그네', 'Moon Swing', 'hang', 'hang', 1700, 33, [T_(4.6, -2.6, 2.6, 3, 3.4)]],
    ['pa_mirror', '공주 거울', 'Royal Mirror', 'hang', 'hang', 1400, 30],
  ];
  const en = { '인형 궁전': 'Doll Palace', '궁전 비단 벽지': 'Palace Silk', '궁전 대리석': 'Palace Marble' };
  for (const r of LIST) en[r[1]] = r[2];

  P.addRoom({
    n: 4, name: '인형 궁전', wall: 'w_base4', floor: 'f_base4', cost: 0.4,
    size: { RX: 55, ZF: 38, H: 56, W: 27, HV: 33.5, cy: 14 },
    skirt: null,
    lamp: { sky: 0xfff2fa, ground: 0xd3a8dc, hemi: 0.98, tint: 0xffecd2, sun: 1.0 },
    paper, make, shell, en, scale: { pa_swing: 0.82, pa_coach: 0.86, pa_crown: 0.82, pa_throne: 0.92, pa_carousel: 0.92, pa_bed: 0.96 },
    use: {
      pa_carousel: { do: 'ride', pivot: [0, 0, 0], spin: 0.36 },
      pa_bed: { do: 'sleep', to: [0, -1], side: true, head: [0, -4.8], mat: [-6.9, 6.9, -7, 7.6], cloth: LV },
      pa_throne: { do: ['sit', 0] }, pa_angel: { do: 'sit' }, pa_sofa: { do: 'sit' }, pa_pouf: { do: 'sit', front: true }, pa_cloud: { do: 'doze' },
      pa_swing: { do: 'swing', pivot: [0, 21.6, 1.6], swing: { axis: 'z', amp: 0.085, per: 3.2 } },
      pa_coach: { do: 'swing', pivot: [1.4, 4, 0], swing: { axis: 'z', amp: 0.034, per: 1.4 } },      // 바퀴는 서 있고 몸통만 덜컹거린다
      pa_harp: { go: [{ do: 'play', at: [7.75, -0.8], face: -0.92 }], from: [0.6, 13, 0.6] },
      pa_fount: { do: 'splash', face: [0.9, -0.9, 0.75, 0.35, -0.35, -0.75] },
    },
    light: { pa_chand: [0, -4.4, 10], pa_candle: [0, 18.6, 2] },
    items: (F) => LIST.map((r) => F(r[0], r[1], r[3], r[4], r[5], r[6], r[7])).concat([F('w_pa', '궁전 비단 벽지', 'wall', 'paper', 2000, 27), F('f_marble_pa', '궁전 대리석', 'floor', 'paper', 2000, 27)]),
    start: [['pa_bed', 0, 0, -10, 0], ['pa_case', 30, 0, -15, 0], ['pa_pouf', -26, 0, -8, 0]],
  });
})();

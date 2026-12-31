'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addSeason) return;

  const CREAM = 0xfff1da, WHITE = 0xfffbf4, SEED = 0x4a2b3c, NUT = 0xc98a4e, NUTD = 0x9c6238, NUTL = 0xf0c085, MUST = 0xffc64a, ORG = 0xff8f45, ORGD = 0xe8702f,
    RED = 0xe8574c, GOLD = 0xffb93a, BARK = 0x9a6645, OLIVE = 0x9bb45a, MOSS = 0x86b85e, PINK = 0xff9fb0;

  const ball = (K, r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(new K.THREE.SphereGeometry(r, r > 2 ? 18 : r > 0.9 ? 10 : r > 0.4 ? 8 : r > 0.15 ? 6 : 5, r > 2 ? 11 : r > 0.9 ? 7 : r > 0.4 ? 5 : r > 0.15 ? 4 : 3), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
  const ring = (K, R, r, c, x, y, z, rx, ry, seg) => K.put(new K.THREE.TorusGeometry(R, r, r < 0.25 ? 4 : r < 0.7 ? 7 : 10, seg || (R > 3 ? 36 : 18)), c, x, y, z, rx, ry);
  const tube = (K, pts, r, c, seg) => K.put(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(pts.map((p) => new K.THREE.Vector3(p[0], p[1], p[2]))), seg || 14, r, r < 0.2 ? 3 : r < 0.5 ? 5 : 6), c);
  const lathe = (K, pts, c, x, y, z, n) => K.put(new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), n || 24), c, x, y, z);
  const ex = (K, s, d, b, c, x, y, z, rx, ry, rz, n) => { const e = new K.THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: b > 0.3 ? 3 : 1, curveSegments: n || 16 }); e.translate(0, 0, -d / 2); return K.put(e, c, x, y, z, rx, ry, rz); };
  const slab = (K, w, h, d, r, c, x, y, z, rx) => { const s = new K.THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const e = new K.THREE.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 2 }); e.rotateX(-K.HP); e.translate(0, r, 0); return K.put(e, c, x, y, z, rx); };
  const half = (K, r) => { const s = new K.THREE.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false); return s; };
  const face = (K, x, y, z, k) => {
    K.both((s) => { ball(K, 0.26 * k, SEED, x + s * 0.8 * k, y, z, 1, 1.15, 0.55); ball(K, 0.09 * k, [0xffffff], x + s * 0.8 * k + 0.09 * k, y + 0.12 * k, z + 0.15 * k); ball(K, 0.34 * k, 0xff9ab0, x + s * 1.35 * k, y - 0.42 * k, z - 0.04 * k, 1.1, 0.62, 0.3); });
    K.put(new K.THREE.TorusGeometry(0.3 * k, 0.08 * k, 5, 10, Math.PI), SEED, x, y - 0.22 * k, z + 0.05, 0, 0, Math.PI);
  };
  const leaf = (K, x, y, z, k, c, rz, rx) => { const o = ball(K, k, c, x, y, z, 1.5, 0.75, 0.28, rz); if (rx) o.rotation.x = rx; return o; };


  const orb = (K, r, c, x, y, z, sx, sy, sz, ws, hs) => { const o = K.put(new K.THREE.SphereGeometry(r, ws, hs), c, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const maple = (K, r) => {
    const h = [[0.08, 0.16], [0.6, 0.06], [0.52, 0.34], [0.98, 0.66], [0.8, 0.72], [0.9, 1.08], [0.56, 1.02], [0.48, 1.18], [0.28, 0.96], [0.36, 1.56], [0.16, 1.48], [0, 1.9]];
    const s = new K.THREE.Shape(); s.moveTo(0, 0.1 * r); for (const p of h) s.lineTo(p[0] * r, p[1] * r); for (let i = h.length - 2; i >= 0; i--) s.lineTo(-h[i][0] * r, h[i][1] * r); s.closePath(); return s;
  };
  const acorn = (K, x, y, z, k, rz) => {
    const a = rz || 0, ux = -Math.sin(a), uy = Math.cos(a);
    ball(K, k, NUTL, x, y, z, 1, 1.18, 1, a); ball(K, k * 0.14, NUTL, x - ux * k * 1.18, y - uy * k * 1.18, z);
    const c = K.put(new K.THREE.SphereGeometry(k * 1.12, 12, 4, 0, K.TAU, 0, 1.45), NUTD, x + ux * k * 0.32, y + uy * k * 0.32, z, 0, 0, a); c.scale.y = 0.82;
    K.put(new K.THREE.TorusGeometry(k * 1.08, k * 0.12, 4, 12), NUT, x + ux * k * 0.45, y + uy * k * 0.45, z, K.HP, a);
    tube(K, [[x + ux * k * 1.15, y + uy * k * 1.15, z], [x + ux * k * 1.6, y + uy * k * 1.6, z], [x + ux * k * 1.75 + uy * k * 0.3, y + uy * k * 1.75 - ux * k * 0.3, z]], k * 0.14, NUTD, 4);
  };
  const mapleLeaf = (K, x, y, z, r, c, rz, ry) => {
    const g = K.put(new K.THREE.ExtrudeGeometry(maple(K, r), { depth: r * 0.12, bevelEnabled: true, bevelSize: r * 0.07, bevelThickness: r * 0.07, bevelSegments: 1, curveSegments: 2 }), c, x, y, z, 0, ry || 0, rz);
    return g;
  };

  const make = {
    s_au_chair(K) {
      K.both((a) => K.both((b) => ball(K, 0.95, BARK, a * 4, 0.75, b * 2.5 + 0.3, 1, 0.8, 1)));
      K.CY(5.6, 4.7, 2.6, NUT, 0, 1, 0.3, 0, 0, 26); K.put(new K.THREE.TorusGeometry(5.5, 0.42, 6, 28), NUTL, 0, 3.55, 0.3, K.HP);
      K.CY(5, 5.2, 1.3, MUST, 0, 3.5, 0.35, 0, 0, 26); orb(K, 5, MUST, 0, 4.7, 0.35, 1, 0.13, 1, 22, 6);
      ball(K, 0.4, CREAM, 0, 5.34, 0.6, 1, 0.45, 1); for (let i = 0; i < 14; i++) { const a = i / 14 * K.TAU; ball(K, 0.13, CREAM, Math.cos(a) * 3.9, 5.12, 0.35 + Math.sin(a) * 3.9, 1.6, 0.6, 0.6).rotation.y = K.HP - a; }
      orb(K, 5.1, NUTL, 0, 8, -3.2, 1, 1.12, 0.42, 18, 10); orb(K, 3.9, CREAM, 0, 7.9, -2, 1, 1.1, 0.34, 16, 9);
      mapleLeaf(K, 0, 6.6, -0.65, 1.35, ORG, 0); K.B(0.16, 1.9, 0.14, 0.05, CREAM, 0, 6.9, -0.42); K.both((s) => K.B(0.14, 1.1, 0.14, 0.05, CREAM, 0, 7.7, -0.42, 0, 0, -s * 0.85));
      for (let i = 0; i < 13; i++) { const a = -0.95 + i / 12 * (Math.PI + 1.9); ball(K, 0.11, NUT, Math.cos(a) * 3.3, 7.9 + Math.sin(a) * 3.65, -0.82 - 0.1 * Math.abs(Math.cos(a)), 1, 1, 0.6); }
      const cap = K.put(new K.THREE.SphereGeometry(5.75, 22, 6, 0, K.TAU, 0, 1.25), NUTD, 0, 10.5, -3.2); cap.scale.set(0.94, 0.82, 0.56);
      for (const [t, n] of [[0.42, 7], [0.78, 12], [1.1, 15]]) for (let i = 0; i < n; i++) { const a = i / n * K.TAU + t * 3, s = Math.sin(t); orb(K, 0.58, NUT, Math.cos(a) * s * 5.41, 10.5 + Math.cos(t) * 4.72, -3.2 + Math.sin(a) * s * 3.22, 1, 0.8, 0.8, 6, 4); }
      tube(K, [[0, 15, -3.2], [0.1, 16.3, -3.2], [1, 17, -3.2]], 0.45, BARK, 8);
      mapleLeaf(K, -0.3, 15, -2.4, 1.25, ORG, 0.85);
      K.both((s) => { ball(K, 1.6, ORG, s * 5, 5.5, 0.4, 0.95, 0.9, 1.9); K.put(new K.THREE.TorusGeometry(1.42, 0.12, 4, 18), NUTL, s * 5, 5.5, 1.9); acorn(K, s * 5.2, 5.4, 3.7, 0.75, -s * 0.25); });
    },
    s_au_stump(K) {
      lathe(K, [[0, 0], [6.3, 0], [5.3, 0.8], [4.9, 2.2], [5.1, 4.6], [5.65, 5.5], [5.7, 6], [0, 6]], BARK, 0, 0, 0, 30);
      for (let i = 0; i < 11; i++) { const a = i / 11 * K.TAU + 0.2, c = Math.cos(a), s = Math.sin(a); tube(K, [[c * 5.3, 5, s * 5.3], [c * 5.02, 2.9 + (i % 3) * 0.3, s * 5.02], [c * 5.25, 1.2, s * 5.25]], 0.24, NUTD, 6); }
      for (const a of [0.55, 2.4, 3.9, 5.5]) { const c = Math.cos(a), s = Math.sin(a); tube(K, [[c * 4.6, 1.4, s * 4.6], [c * 6.2, 0.55, s * 6.2], [c * 7.4, 0.3, s * 7.4]], 0.6, BARK, 8); ball(K, 0.6, BARK, c * 7.4, 0.3, s * 7.4, 1, 0.7, 1); }
      const top = K.pic(512, 512, (q) => {
        q.fillStyle = '#f6d3a0'; q.fillRect(0, 0, 512, 512);
        q.lineCap = 'round'; for (let i = 1; i < 8; i++) { q.strokeStyle = i % 2 ? '#dfab72' : '#eac08a'; q.lineWidth = i % 2 ? 9 : 5; q.beginPath(); for (let a = 0; a <= 6.4; a += 0.1) { const r = i * 31 + Math.sin(a * 3 + i) * 5; const x = 256 + 8 + Math.cos(a) * r * (1 - 0.02 * i), y = 250 + Math.sin(a) * r * 0.96; if (a) q.lineTo(x, y); else q.moveTo(x, y); } q.stroke(); }
        K.dot(q, 264, 250, 12, '#c98f58'); q.strokeStyle = '#c98f58'; q.lineWidth = 5; q.beginPath(); q.moveTo(290, 262); q.lineTo(400, 318); q.stroke();
      });
      K.put(new K.THREE.CircleGeometry(5.62, 40), top, 0, 6.03, 0, -K.HP);
      ring(K, 5.62, 0.3, BARK, 0, 5.93, 0, K.HP, 0, 40);
      const shroom = (x, z, k) => { lathe(K, [[0, 0], [k * 0.62, 0], [k * 0.45, k * 1.4], [0, k * 1.4]], CREAM, x, 0, z, 10); const c = K.put(new K.THREE.SphereGeometry(k * 1.15, 14, 6, 0, K.TAU, 0, K.HP), RED, x, k * 1.2, z); c.scale.y = 0.85; ball(K, k * 1.13, CREAM, x, k * 1.2, z, 1, 0.14, 1); for (const [a, b] of [[0.2, 0.6], [2.3, 0.75], [4.4, 0.65], [1, 1.5]]) ball(K, k * 0.2, WHITE, x + Math.sin(a) * Math.sin(b) * k * 1.13, k * 1.2 + Math.cos(b) * k * 0.99, z + Math.cos(a) * Math.sin(b) * k * 1.13); };
      shroom(5.5, 4, 1.25); shroom(7, 2.4, 0.8); shroom(-6.3, -1.6, 0.9);
      for (const [x, y, z, r] of [[-3.6, 0.5, 4.7, 1.1], [-2.3, 0.4, 5.4, 0.8], [-4.8, 0.35, 3.9, 0.7], [-3.4, 5.6, 4.2, 0.75], [-4.2, 5.4, 3.4, 0.6]]) ball(K, r, MOSS, x, y, z, 1, 0.65, 1);
      ball(K, 0.6, RED, 1.6, 3.6, 5.1, 1, 1, 0.65); ball(K, 0.3, SEED, 1.6, 4.2, 5.2); K.B(0.08, 1.05, 0.1, 0.02, SEED, 1.6, 3.05, 5.5); K.both((s) => ball(K, 0.13, SEED, 1.6 + s * 0.3, 3.55, 5.47));
      mapleLeaf(K, 3.6, 0.3, 6.4, 1.1, GOLD, -0.4).rotation.x = -K.HP;
    },
    s_au_tree(K) {
      lathe(K, [[0, 0], [4.2, 0], [2.5, 1.2], [1.9, 4], [1.75, 9], [2.2, 13], [0, 13]], BARK, 0, 0, 0, 14);
      for (const a of [0.9, 2.6, 4.3, 5.6]) tube(K, [[Math.cos(a) * 1.8, 2, Math.sin(a) * 1.8], [Math.cos(a) * 3.6, 0.6, Math.sin(a) * 3.6], [Math.cos(a) * 5, 0.3, Math.sin(a) * 5]], 0.55, BARK, 8);
      tube(K, [[0, 9, 0], [-3.4, 11.6, 0.4], [-6, 12.2, 1]], 0.65, BARK, 10); tube(K, [[0, 10, 0], [3.2, 13, 0], [5.6, 15, 0.4]], 0.6, BARK, 10);
      const puffs = [[0, 18.6, -0.6, 6, ORG], [-5.4, 16, 0, 4.2, RED], [5.6, 16.8, -0.4, 4.3, GOLD], [-2.6, 22, -0.6, 4, GOLD], [3.2, 21.8, -0.4, 4.1, RED], [0.4, 15.4, 1.4, 3.6, ORGD], [-6.6, 19.2, -1, 2.8, ORG], [7, 19.6, -1, 2.7, ORG], [0.2, 24.2, -0.8, 2.8, ORG]];
      for (const [x, y, z, r, c] of puffs) orb(K, r, c, x, y, z, 1.05, 0.92, 0.82, r > 5 ? 16 : 12, r > 5 ? 10 : 8);
      [[-4.6, 20.4, 3.2, 1.5, GOLD, 0.6], [1.6, 22.6, 3.3, 1.5, ORG, -0.3], [6.4, 17.6, 3, 1.4, RED, -0.7], [-6.8, 15.2, 3.1, 1.4, ORG, 0.9], [-1.4, 18.2, 4.5, 1.7, RED, 0.35], [5, 22.2, 2.6, 1.3, GOLD, -0.9]].forEach(([x, y, z, r, c, a]) => mapleLeaf(K, x, y - r, z, r, c, a));
      orb(K, 2.4, NUTD, 0, 6.6, 1.2, 1, 1.15, 0.45, 16, 10); K.put(new K.THREE.TorusGeometry(2.4, 0.4, 5, 20), NUTL, 0, 6.6, 1.9).scale.y = 1.15;
      orb(K, 1.9, 0xd9a878, 0, 5.9, 1.9, 1, 1.1, 0.6, 14, 10); ball(K, 1.15, CREAM, 0, 5.2, 2.8, 1, 0.9, 0.35);
      K.both((s) => { ball(K, 0.78, WHITE, s * 0.76, 6.9, 2.85, 1, 1, 0.4); ball(K, 0.42, SEED, s * 0.7, 6.86, 3.15, 1, 1, 0.55); ball(K, 0.13, [0xffffff], s * 0.7 + 0.14, 7.04, 3.4); K.N(0.5, 1.15, 0xb98258, s * 1.2, 7.35, 2.2, 0, -s * 0.55, 8); ball(K, 0.32, PINK, s * 1.35, 6.1, 2.8, 1, 0.65, 0.4); });
      K.N(0.38, 0.75, MUST, 0, 6.2, 3.3, K.HP, 0, 8);
      for (const [x, y, z] of [[-6, 9.8, 1.2], [5.4, 12, 0.8]]) { tube(K, [[x, y + 2.6, z - 0.3], [x, y + 0.9, z]], 0.09, NUTD, 3); acorn(K, x, y, z, 0.85, 0); }
      for (const [x, z, r, c, a] of [[-3.8, 4, 1.3, ORG, 0.6], [3.6, 4.4, 1.1, RED, -1], [5.6, 1.6, 1, GOLD, -2]]) { const o = mapleLeaf(K, x, 0.15, z, r, c, a); o.rotation.x = -K.HP; }
    },
    s_au_pumpkin(K) {
      K.CY(2.8, 3.1, 0.5, NUT, 0, 0, 0, 0, 0, 24);
      for (let i = 0; i < 10; i++) { const a = i / 10 * K.TAU + 0.314; const o = orb(K, 2.2, [i % 2 ? 0xffa044 : 0xff9236], Math.sin(a) * 1.25, 3.05, Math.cos(a) * 1.25, 0.66, 1.18, 0.92, 14, 10); o.rotation.y = a; }
      orb(K, 2.3, [0xff9b3e], 0, 3.1, 0, 1, 1.1, 1, 14, 10);
      K.CY(1.55, 1.55, 0.4, [0xfff0a8], 0, 2.7, 3.2, K.HP, 0, 24); ring(K, 1.6, 0.3, NUTL, 0, 2.7, 3.42, 0, 0, 24);
      K.B(0.24, 3, 0.2, 0.08, NUT, 0, 1.2, 3.46); K.B(3, 0.24, 0.2, 0.08, NUT, 0, 2.6, 3.46);
      lathe(K, [[0, 0], [1.05, 0], [0.55, 0.5], [0.42, 1.5], [0, 1.6]], OLIVE, 0, 5.4, 0, 10);
      tube(K, [[0.3, 6.2, 0], [1.4, 6.9, 0.3], [2.2, 6.4, 0.6], [1.8, 5.8, 0.8], [1.5, 6.3, 0.8]], 0.13, OLIVE, 16);
      const lf = mapleLeaf(K, -0.4, 5.8, 0.6, 1.15, RED, 1.15); lf.rotation.x = -0.35;
    },
    s_au_apples(K) {
      lathe(K, [[0, 0], [2.3, 0], [2.95, 1], [3.2, 2.5], [2.9, 2.55], [0, 2.3]], NUT, 0, 0, 0, 24);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 16; i++) { const a = (i + (j % 2) * 0.5) / 16 * K.TAU, r = [2.5, 2.92, 3.1][j]; ball(K, 0.52, NUTL, Math.cos(a) * r, 0.55 + j * 0.68, Math.sin(a) * r, 1, 0.58, 0.55).rotation.y = K.HP - a; }
      ring(K, 3.14, 0.32, NUTL, 0, 2.6, 0, K.HP, 0, 32);
      tube(K, [[-3.05, 2.6, -0.3], [-2.4, 5.6, -0.6], [0, 6.8, -0.8], [2.4, 5.6, -0.6], [3.05, 2.6, -0.3]], 0.28, NUT, 20);
      for (const [x, y, z, c] of [[-1.4, 3, 0.9, RED], [1.4, 3, 0.9, 0xf4695a], [0, 3.1, -1.1, 0xc9d65a], [0.1, 4.2, 0.3, RED]]) { ball(K, 1.35, c, x, y, z, 1.05, 0.95, 1); ball(K, 0.3, [0xffd9d0], x - 0.55, y + 0.6, z + 0.95, 1, 1.4, 0.5, 0.6); tube(K, [[x, y + 1.15, z], [x + 0.2, y + 1.85, z]], 0.12, BARK, 2); leaf(K, x + 0.7, y + 1.55, z, 0.36, MOSS, 0.4); }
      ball(K, 0.4, CREAM, 0, 2.25, 3.25); K.both((s) => { ball(K, 0.66, PINK, s * 0.75, 2.45, 3.2, 1.15, 0.72, 0.4, s * 0.35); tube(K, [[s * 0.15, 2.1, 3.3], [s * 0.6, 1.2, 3.35]], 0.2, PINK, 3); });
    },
    s_au_rug(K) {
      const lay = (r, y, d, c, z) => { const e = new K.THREE.ExtrudeGeometry(maple(K, r), { depth: d, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 2 }); K.put(e, c, 0, y, z, -K.HP).userData.rug = true; };
      lay(12, 0.06, 0.1, RED, 11.4); lay(10.7, 0.18, 0.08, ORG, 10.4); lay(8.2, 0.28, 0.06, GOLD, 8.6);
      const vein = (x0, z0, x1, z1, w) => tube(K, [[x0, 0.4, z0], [(x0 + x1) / 2 + (z1 - z0) * 0.04, 0.4, (z0 + z1) / 2], [x1, 0.4, z1]], w * 0.85, 0xffe3a6, 6);
      vein(0, 9.6, 0, -7.6, 0.17);
      K.both((s) => { vein(0, 6.6, s * 6.6, 5.6, 0.13); vein(0, 3.6, s * 8.2, -2, 0.13); vein(0, -0.6, s * 3.6, -5.6, 0.12); });
      tube(K, [[0, 0.3, 10.6], [0.3, 0.3, 12.8], [1.6, 0.3, 14]], 0.45, NUTD, 10);
    },
  };

  const paper = {
    w_au_acorn(q, K) {
      K.fillAll(q, '#fbe6bd'); q.fillStyle = '#f8ddab'; for (let i = 0; i < 4; i++) q.fillRect(i * 128 + 32, 0, 64, 512);
      const h = [[0.08, 0.16], [0.6, 0.06], [0.52, 0.34], [0.98, 0.66], [0.8, 0.72], [0.9, 1.08], [0.56, 1.02], [0.48, 1.18], [0.28, 0.96], [0.36, 1.56], [0.16, 1.48], [0, 1.9]], pts = h.concat(h.slice(0, -1).reverse().map((p) => [-p[0], p[1]]));
      K.grid(4, (x, y, i, j) => {
        x = (x + 32) % 512; q.save(); q.translate(x, y); q.rotate(((i + j * 2) % 3 - 1) * 0.3);
        if ((i + j) % 2) {
          q.fillStyle = ['#ee7a4a', '#dd5a4c', '#f3a93c'][(i + j * 2) % 3]; q.strokeStyle = q.fillStyle; q.lineWidth = 3; q.lineJoin = 'round'; q.beginPath(); pts.forEach((p, n) => q[n ? 'lineTo' : 'moveTo'](p[0] * 24, 20 - p[1] * 24)); q.closePath(); q.fill(); q.stroke();
          q.strokeStyle = '#ffe7b8'; q.lineWidth = 2.5; q.lineCap = 'round'; q.beginPath(); q.moveTo(0, 17); q.lineTo(0, -16); q.moveTo(0, 6); q.lineTo(14, -4); q.moveTo(0, 6); q.lineTo(-14, -4); q.stroke(); q.strokeStyle = '#a4653c'; q.lineWidth = 3.5; q.beginPath(); q.moveTo(0, 19); q.quadraticCurveTo(1, 27, 7, 30); q.stroke();
        } else {
          q.fillStyle = '#d99a58'; q.beginPath(); q.moveTo(-13, -2); q.bezierCurveTo(-15, 16, -5, 21, 0, 23); q.bezierCurveTo(5, 21, 15, 16, 13, -2); q.fill();
          q.fillStyle = '#94603c'; q.beginPath(); q.moveTo(-17, 1); q.bezierCurveTo(-16, -20, 16, -20, 17, 1); q.quadraticCurveTo(0, 7, -17, 1); q.fill(); q.fillRect(-2.5, -21, 5, 8);
          for (const [a, b] of [[-8, -5], [0, -8], [8, -5], [-4, 0], [4, 0]]) K.dot(q, a, b, 2.4, '#bd8454');
          q.fillStyle = 'rgba(255,240,210,.8)'; q.beginPath(); q.ellipse(-6, 8, 2.6, 6, 0.3, 0, 7); q.fill();
        }
        q.restore(); K.dot(q, (x + 64) % 512, y - 26, 4, '#d7a35f'); K.dot(q, (x + 64) % 512, y + 30, 3, '#e99a62');
      });
    },
    f_au_leaf(q, K) {
      const co = ['#d9995c', '#e3a86a', '#cf8d52', '#e8b377'];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = i * 128, y = j * 128, v = (i + j) % 2;
        for (let k = 0; k < 3; k++) {
          const a = v ? [x + k * 42.67, y, 42.67, 128] : [x, y + k * 42.67, 128, 42.67];
          q.fillStyle = co[(i * 3 + j * 5 + k) % 4]; q.fillRect(a[0], a[1], a[2], a[3]); q.strokeStyle = 'rgba(120,64,30,.45)'; q.lineWidth = 2.5; q.strokeRect(a[0], a[1], a[2], a[3]);
          q.strokeStyle = 'rgba(140,80,40,.18)'; q.lineWidth = 2; q.beginPath(); if (v) { q.moveTo(a[0] + 15, a[1] + 8); q.bezierCurveTo(a[0] + 25, a[1] + 50, a[0] + 12, a[1] + 80, a[0] + 22, a[1] + 120); } else { q.moveTo(a[0] + 8, a[1] + 16); q.bezierCurveTo(a[0] + 50, a[1] + 27, a[0] + 80, a[1] + 12, a[0] + 120, a[1] + 24); } q.stroke();
        }
      }
      for (const [x, y, a, c] of [[92, 100, 0.5, '#f0803f'], [356, 210, -0.8, '#e2604a'], [196, 388, 2.2, '#f6b23c'], [444, 440, -2.4, '#f0803f']]) {
        q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = c; q.beginPath(); for (let n = 0; n < 10; n++) { const t = n / 10 * K.TAU - K.HP, r = n % 2 ? 11 : n === 0 ? 28 : n === 2 || n === 8 ? 24 : 16; q[n ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } q.closePath(); q.fill();
        q.strokeStyle = '#ffe2a8'; q.lineWidth = 2; q.lineCap = 'round'; q.beginPath(); q.moveTo(0, 24); q.lineTo(0, -18); q.moveTo(0, 3); q.lineTo(15, -5); q.moveTo(0, 3); q.lineTo(-15, -5); q.stroke(); q.restore();
      }
    },
  };

  const T = (y, x0, x1, z0, z1) => ({ y, b: [x0, x1, z0, z1] });
  P.addSeason({
    id: 'autumn',
    items: (F) => [
      F('s_au_chair', '도토리 의자', 'seat', 'floor', 380, 1, [T(5.35, -2.8, 2.8, -0.4, 2.8)]),
      F('s_au_stump', '나이테 탁자', 'table', 'floor', 320, 1, [T(6.1, -4.2, 4.2, -4.2, 4.2)]),
      F('s_au_tree', '부엉이 단풍나무', 'prop', 'floor', 500, 1),
      F('s_au_pumpkin', '호박 랜턴', 'light', 'small', 160, 1),
      F('s_au_apples', '사과 바구니', 'prop', 'small', 90, 1),
      F('s_au_rug', '단풍잎 깔개', 'rug', 'rug', 220, 1),
      F('w_au_acorn', '도토리 벽지', 'wall', 'paper', 200, 1),
      F('f_au_leaf', '낙엽 마루', 'floor', 'paper', 220, 1),
    ],
    make, paper,
    use: {
      s_au_chair: { do: 'read' },
      s_au_stump: { do: 'sit', go: [{ do: 'tea', at: [-10.6, 3.6], face: 0.5 }, { do: 'tea', at: [11.2, 3.6], face: -0.5 }] },
      s_au_tree: { go: [{ do: 'doze', at: [-5.8, 8.8], face: 0.35 }] },
    },
    scale: { s_au_chair: 0.82, s_au_stump: 0.85, s_au_tree: 0.92, s_au_pumpkin: 0.9, s_au_apples: 0.75, s_au_rug: 0.85 },
    light: { s_au_pumpkin: [0, 3.2, 4] },
    en: {
      '도토리 의자': 'Acorn Chair', '나이테 탁자': 'Tree Ring Table', '부엉이 단풍나무': 'Owl Maple', '호박 랜턴': 'Pumpkin Lantern', '사과 바구니': 'Apple Basket', '단풍잎 깔개': 'Maple Rug', '도토리 벽지': 'Acorn Wallpaper', '낙엽 마루': 'Leaf Parquet',
    },
  });
  P.season.GIFT.autumn = 's_au_apples';
})();

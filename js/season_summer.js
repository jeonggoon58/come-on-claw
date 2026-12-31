'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addSeason) return;

  const CREAM = 0xfff4e0, WHITE = 0xfffbf4, RED = 0xff6577, REDL = 0xff8a95, GRN = 0x45a866, GRNL = 0x9fdc86, SEED = 0x4a2b3c,
    LEMON = 0xffd84a, LEMONL = 0xfff0a0, AQUA = 0x6fd3d6, AQUAL = 0xbdeeee, SKY = 0x86cdf5, PINK = 0xff9fc0, HONEY = 0xe0a468, HONEYD = 0xbd7f4c, LILAC = 0xc7b0f0;

  const ball = (K, r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(new K.THREE.SphereGeometry(r, r > 2 ? 20 : r > 0.9 ? 12 : r > 0.4 ? 8 : 6, r > 2 ? 12 : r > 0.9 ? 8 : r > 0.4 ? 5 : 4), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
  const ring = (K, R, r, c, x, y, z, rx, ry, seg) => K.put(new K.THREE.TorusGeometry(R, r, r < 0.25 ? 4 : r < 0.7 ? 7 : 10, seg || (R > 3 ? 36 : 18)), c, x, y, z, rx, ry);
  const tube = (K, pts, r, c, seg) => K.put(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(pts.map((p) => new K.THREE.Vector3(p[0], p[1], p[2]))), seg || 14, r, r < 0.2 ? 4 : 7), c);
  const lathe = (K, pts, c, x, y, z, n) => K.put(new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), n || 24), c, x, y, z);
  const ex = (K, s, d, b, c, x, y, z, rx, ry, rz, n) => { const e = new K.THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: b > 0.3 ? 3 : 1, curveSegments: n || 16 }); e.translate(0, 0, -d / 2); return K.put(e, c, x, y, z, rx, ry, rz); };
  const slab = (K, w, h, d, r, c, x, y, z, rx) => { const s = new K.THREE.Shape(), a = w / 2 - r, b = d / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const e = new K.THREE.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 2 }); e.rotateX(-K.HP); e.translate(0, r, 0); return K.put(e, c, x, y, z, rx); };
  const half = (K, r) => { const s = new K.THREE.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false); return s; };
  const face = (K, x, y, z, k) => {
    K.both((s) => { ball(K, 0.26 * k, SEED, x + s * 0.8 * k, y, z, 1, 1.15, 0.55); ball(K, 0.09 * k, [0xffffff], x + s * 0.8 * k + 0.09 * k, y + 0.12 * k, z + 0.15 * k); ball(K, 0.34 * k, 0xff9ab0, x + s * 1.35 * k, y - 0.42 * k, z - 0.04 * k, 1.1, 0.62, 0.3); });
    K.put(new K.THREE.TorusGeometry(0.3 * k, 0.08 * k, 5, 10, Math.PI), SEED, x, y - 0.22 * k, z + 0.05, 0, 0, Math.PI);
  };
  const leaf = (K, x, y, z, k, c, rz, rx) => { const o = ball(K, k, c, x, y, z, 1.5, 0.75, 0.28, rz); if (rx) o.rotation.x = rx; return o; };

  const make = {
    s_su_bench(K) {
      K.both((a) => K.both((b) => lathe(K, [[0, 0], [0.55, 0], [0.8, 0.5], [0.62, 1.1], [0.9, 1.5], [0, 1.5]], HONEY, a * 6, 0, b * 2.7 + 0.2, 12)));
      K.B(15, 1.9, 7.8, 0.7, GRN, 0, 1.3, 0.2); K.B(14.7, 0.7, 7.55, 0.3, CREAM, 0, 3.05, 0.2);
      K.B(14.2, 2.1, 7.2, 0.7, RED, 0, 3.55, 0.35);
      for (let i = 0; i < 9; i++) { const x = -6 + i * 1.5; tube(K, [[x, 1.55, 4.12], [x + 0.3, 2.2, 4.16], [x - 0.1, 2.95, 4.1]], 0.17, 0x2f8a50, 6); }
      for (let i = 0; i < 12; i++) ball(K, 0.13, CREAM, -6.3 + i * 1.145, 4.62, 3.96, 1.7, 0.6, 0.5);      // 바느질
      ex(K, half(K, 7.4), 0.9, 0.55, GRN, 0, 4.2, -3.3, 0, 0, 0, 20); ex(K, half(K, 6.6), 1.2, 0.45, CREAM, 0, 4.4, -3.05, 0, 0, 0, 18); ex(K, half(K, 5.9), 1.5, 0.45, RED, 0, 4.6, -2.8, 0, 0, 0, 18);
      for (let i = 0; i < 9; i++) { const a = 0.14 + i / 8 * (Math.PI - 0.28), r = 6.98; tube(K, [[Math.cos(a - 0.05) * 6.9, 4.2 + Math.sin(a - 0.05) * 6.9, -2.3], [Math.cos(a) * r, 4.2 + Math.sin(a) * r, -2.23], [Math.cos(a + 0.05) * 7.3, 4.2 + Math.sin(a + 0.05) * 7.3, -2.4]], 0.16, 0x2f8a50, 4); }
      for (const [x, y] of [[-3.8, 6.8], [-1.6, 8.9], [1.3, 9.1], [3.6, 7], [-1.9, 6.4], [0.3, 7.4], [2, 5.9]]) { ball(K, 0.36, SEED, x, y, -1.55, 0.8, 1.2, 0.45, x * 0.09); ball(K, 0.1, [0xffc9d0], x - 0.08, y + 0.14, -1.36); }
      K.both((s) => {
        K.CY(1.35, 1.35, 6.6, GRNL, s * 6.6, 6.35, 0.4, K.HP, 0, 20);
        for (const z of [-1.8, 0.4, 2.6]) ring(K, 1.36, 0.14, GRN, s * 6.6, 6.35, z, 0, 0, 16);
        ball(K, 1.34, REDL, s * 6.6, 6.35, 3.7, 1, 1, 0.3); ball(K, 0.38, CREAM, s * 6.6, 6.35, 4.12, 1, 1, 0.55);
      });
    },
    s_su_stand(K) {
      K.B(13.4, 6.4, 5, 0.6, CREAM, 0, 0.5, 0);
      for (let i = 0; i < 6; i++) slab(K, 1.75, 5.2, 0.4, 0.18, i % 2 ? WHITE : LEMON, -5.5 + i * 2.2, 1.1, 2.55);
      K.B(13.8, 0.9, 5.4, 0.35, HONEYD, 0, 0, 0); K.B(14.6, 1.1, 6.4, 0.45, HONEY, 0, 6.8, 0.2);
      K.CY(2.5, 2.5, 0.5, LEMON, 0, 3.8, 3, K.HP, 0, 28); K.CY(2.02, 2.02, 0.5, WHITE, 0, 3.8, 3.12, K.HP, 0, 28);
      for (let i = 0; i < 8; i++) { const a = i / 8 * K.TAU, s = new K.THREE.Shape(); s.moveTo(0, 0.28); s.quadraticCurveTo(-0.95, 1.6, 0, 1.75); s.quadraticCurveTo(0.95, 1.6, 0, 0.28); ex(K, s, 0.1, 0.06, LEMONL, 0, 3.8, 3.42, 0, 0, a, 4); }
      ball(K, 0.28, WHITE, 0, 3.8, 3.45, 1, 1, 0.5);
      K.both((s) => { K.CY(0.38, 0.38, 11.4, WHITE, s * 6.7, 7.4, -2.1, 0, 0, 10); for (let i = 0; i < 4; i++) K.CY(0.5, 0.5, 0.35, PINK, s * 6.7, 9.2 + i * 2.3, -2.1, 0, 0, 10); ball(K, 0.65, LEMON, s * 6.7, 19.6, -2.1); });
      for (let i = 0; i < 8; i++) {
        const x = -6.51 + i * 1.86, c = i % 2 ? WHITE : LEMON;
        slab(K, 1.9, 0.6, 6.4, 0.26, c, x, 18.3, -0.2, 0.3);
        ex(K, half(K, 0.93), 0.35, 0.08, c, x, 17.4, 2.88, 0, 0, Math.PI, 8);
      }
      K.B(15.4, 0.7, 0.8, 0.3, PINK, 0, 19, -3.1);
      lathe(K, [[0, 0.05], [1.35, 0.05], [1.5, 0.6], [1.5, 2.2], [1.1, 2.5], [0, 2.5]], K.gl(LEMON), 4.5, 7.9, 0, 16);
      lathe(K, [[0, 0], [1.45, 0], [1.66, 0.6], [1.66, 2.6], [1.15, 3.5], [1.4, 4.1]], K.vi(0xe8fbff), 4.5, 7.9, 0, 16);
      ring(K, 1.4, 0.14, WHITE, 4.5, 12, 0, K.HP, 0, 16); ring(K, 1, 0.26, WHITE, 6.2, 10.2, 0, 0, 0, 12);
      K.CY(0.85, 0.85, 0.22, LEMON, 3.9, 11, 1.45, K.HP, 0, 16); K.CY(0.62, 0.62, 0.24, LEMONL, 3.9, 11, 1.47, K.HP, 0, 16);
      lathe(K, [[0, 0], [0.65, 0], [0.9, 1.7], [0.74, 1.7], [0.6, 1.4], [0, 1.4]], AQUA, 2.2, 7.9, 1.6, 14); K.CY(0.13, 0.13, 2.4, PINK, 2.55, 9.1, 1.6, 0, -0.35, 6);
      ball(K, 0.8, LEMON, -5.6, 8.6, 1.3, 1.25, 0.95, 0.95); ball(K, 0.8, LEMON, -5.4, 8.6, -0.5, 1.25, 0.95, 0.95, 0.5); leaf(K, -4.8, 9.3, 0.4, 0.55, GRN, 0.6);
    },
    s_su_pool(K) {
      K.CY(6.4, 6.4, 0.5, AQUAL, 0, 0, 0, 0, 0, 40);
      ring(K, 6.5, 1.35, PINK, 0, 1.3, 0, K.HP, 0, 40); ring(K, 6.5, 1.3, SKY, 0, 3.45, 0, K.HP, 0, 40);
      for (let i = 0; i < 12; i++) { const a = i / 12 * K.TAU; ball(K, 0.55, WHITE, Math.sin(a) * 7.78, 1.35, Math.cos(a) * 7.78, 1, 1, 0.45).rotation.y = a; ball(K, 0.2, [0xffffff], Math.sin(a + 0.26) * 6.9, 4.65, Math.cos(a + 0.26) * 6.9, 1.9, 0.5, 0.9).rotation.y = a + 0.26; }
      K.CY(5.6, 5.6, 0.3, K.gl(AQUA), 0, 2.9, 0, 0, 0, 40);
      for (const [x, z, r] of [[-2.3, 0.6, 2.5], [2.6, -2, 1.5], [1.2, 3, 1.2]]) ring(K, r, 0.09, [0xeaffff], x, 3.22, z, K.HP, 0, 20);
      ball(K, 1.75, 0xffdb45, -2.3, 4.1, 0.6, 1.15, 0.85, 1); ball(K, 1.2, 0xffe25c, -1.6, 6, 1.1); ball(K, 0.55, 0xffa23c, -1.3, 5.75, 2.3, 1.15, 0.55, 1);
      K.both((s) => { ball(K, 0.2, SEED, -1.55 + s * 0.55, 6.35, 2.12); ball(K, 0.06, [0xffffff], -1.5 + s * 0.55, 6.42, 2.3); ball(K, 0.3, 0xff9ab0, -1.55 + s * 0.88, 5.85, 1.95, 1, 0.65, 0.4); });
      leaf(K, -0.7, 4.3, 0.6, 0.8, 0xffc830, 0.35); ball(K, 0.6, 0xffdb45, -4.1, 4.8, 0.2, 1, 0.8, 0.8, 0.6); tube(K, [[-1.7, 7.05, 1.1], [-1.9, 7.6, 1.1], [-1.5, 7.8, 1.1]], 0.14, 0xffc830, 6);
      ball(K, 1.15, WHITE, 2.9, 3.7, 1); for (let i = 0; i < 3; i++) { const m = ring(K, 1.12, 0.2, [RED, SKY, LEMON][i], 2.9, 3.7, 1, 0, i * 1.047, 20); m.rotation.x = 0.35; }
      K.CY(1.2, 1.2, 0.18, GRN, 1.2, 3.1, -3, 0, 0, 16); for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU; ball(K, 0.42, 0xffc2da, 1.2 + Math.cos(a) * 0.5, 3.6, -3 + Math.sin(a) * 0.5, 1, 0.7, 1); } ball(K, 0.32, LEMON, 1.2, 3.85, -3);
    },
    s_su_jelly(K) {
      K.CY(2.5, 2.9, 0.8, LILAC, 0, 0, 0, 0, 0, 24); ring(K, 2.55, 0.22, WHITE, 0, 0.82, 0, K.HP, 0, 28);
      for (let i = 0; i < 6; i++) { const a = i / 6 * K.TAU + 0.5, c = Math.cos(a), s = Math.sin(a); tube(K, [[c * 1.5, 4.6, s * 1.5], [c * 2.1, 3.3, s * 2.1], [c * 1.3, 2.2, s * 1.3], [c * 1.9, 1.1, s * 1.9]], 0.27, [i % 2 ? 0xf78fc0 : 0xb79af0], 12); ball(K, 0.34, [i % 2 ? 0xf78fc0 : 0xb79af0], c * 1.9, 1.1, s * 1.9); }
      const dome = K.put(new K.THREE.SphereGeometry(3.1, 24, 10, 0, K.TAU, 0, K.HP), [0xff9fce], 0, 4.7, 0); dome.scale.y = 1.05;
      ball(K, 3.05, [0xffc6e2], 0, 4.7, 0, 1, 0.22, 1);
      for (let i = 0; i < 11; i++) { const a = i / 11 * K.TAU; ball(K, 0.62, [0xff86bd], Math.cos(a) * 2.8, 4.55, Math.sin(a) * 2.8, 1, 0.8, 1); }
      for (const [a, b, r] of [[-0.7, 0.75, 0.42], [0.5, 0.95, 0.3], [2.3, 0.6, 0.36], [3.9, 0.8, 0.3]]) ball(K, r, [0xffffff], Math.sin(a) * Math.cos(b) * 3.08, 4.7 + Math.sin(b) * 3.23, Math.cos(a) * Math.cos(b) * 3.08);
      face(K, 0, 5.85, 2.98, 1);
    },
    s_su_ice(K) {
      lathe(K, [[0, 0], [1.6, 0], [1.5, 0.45], [0.55, 0.75], [0.6, 1.2], [0, 1.2]], AQUA, 0, 0, 0, 24);
      lathe(K, [[0, 1.05], [1.4, 1.15], [2.65, 2.3], [3.05, 3.7], [2.8, 3.75], [0, 3.5]], K.gl(SKY), 0, 0, 0, 28);
      ring(K, 2.98, 0.22, WHITE, 0, 3.75, 0, K.HP, 0, 32);
      ball(K, 2.75, WHITE, 0, 3.75, 0, 1, 0.85, 1); ball(K, 1.75, WHITE, 0.2, 5.3, 0, 1, 0.9, 1);
      const cap = K.put(new K.THREE.SphereGeometry(1.82, 18, 6, 0, K.TAU, 0, 1.05), RED, 0.2, 5.32, 0); cap.scale.y = 0.92;
      for (let i = 0; i < 7; i++) { const a = i / 7 * K.TAU + 0.2; ball(K, 0.4, RED, 0.2 + Math.cos(a) * 1.55, 6 - (i % 3) * 0.3, Math.sin(a) * 1.55, 1, 1.5, 1); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * K.TAU; ball(K, 0.3, i % 3 ? 0x9a4a52 : LEMON, Math.cos(a) * 2.45, 4.65 + (i % 2) * 0.2, Math.sin(a) * 2.45); }
      ball(K, 0.8, 0xff4f66, 0.2, 7.35, 0.1, 1, 1.05, 1); for (let i = 0; i < 4; i++) leaf(K, 0.2 + Math.cos(i * 1.57) * 0.4, 8.05, 0.1 + Math.sin(i * 1.57) * 0.4, 0.26, GRN, 0).rotation.y = -i * 1.57;
      K.CY(0.16, 0.16, 3.6, PINK, 2.1, 4.6, -0.3, 0, -0.55, 8); ball(K, 0.55, PINK, 3.12, 6.35, -0.3, 0.8, 1.2, 0.5, -0.55);
      face(K, 0, 2.5, 2.8, 0.85);
    },
    s_su_rug(K) {
      const R = 10.5;
      K.round(R, (q, r) => {
        q.fillStyle = '#ffd23f'; q.fillRect(0, 0, r * 2, r * 2);
        const dot = (x, y, v, c) => K.dot(q, x, y, v, c);
        dot(r, r, r * 0.87, '#fff8dc');
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * K.TAU + K.TAU / 16, w = K.TAU / 16 - 0.05;
          q.fillStyle = '#ffe56b'; q.strokeStyle = '#ffe56b'; q.lineWidth = 34; q.lineJoin = 'round'; q.beginPath(); q.moveTo(r + Math.cos(a) * r * 0.16, r + Math.sin(a) * r * 0.16); q.arc(r, r, r * 0.76, a - w, a + w); q.closePath(); q.fill(); q.stroke();
          q.strokeStyle = 'rgba(255,255,255,.75)'; q.lineWidth = 9; q.lineCap = 'round';
          for (const [o, l0, l1] of [[-0.14, 0.34, 0.66], [0, 0.3, 0.72], [0.14, 0.4, 0.63]]) { q.beginPath(); q.moveTo(r + Math.cos(a + o) * r * l0, r + Math.sin(a + o) * r * l0); q.lineTo(r + Math.cos(a + o) * r * l1, r + Math.sin(a + o) * r * l1); q.stroke(); }
        }
        dot(r, r, r * 0.09, '#fff8dc');
        q.strokeStyle = '#fff6cc'; q.lineWidth = 7; q.setLineDash([20, 16]); q.beginPath(); q.arc(r, r, r * 0.935, 0, K.TAU); q.stroke(); q.setLineDash([]);
      });
      ring(K, R - 0.1, 0.24, 0xffc933, 0, 0.16, 0, K.HP, 0, 56);
      const lf = (k) => { const s = new K.THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(k * 0.55, k * 0.62, k * 1.5, 0); s.quadraticCurveTo(k * 0.55, -k * 0.62, 0, 0); return s; };
      for (const [a, k, c] of [[-0.5, 4, GRN], [0.05, 3, 0x6fc27f]]) { const x = -R * 0.72, z = -R * 0.68, t = Math.PI * 0.75 + a; ex(K, lf(k), 0.14, 0.1, c, x, 0.3, z, -K.HP, 0, t); tube(K, [[x, 0.48, z], [x + Math.cos(t) * k * 1.2, 0.48, z - Math.sin(t) * k * 1.2]], 0.09, GRNL, 4); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU; ball(K, 0.62, WHITE, -R * 0.7 + Math.cos(a) * 0.7, 0.42, -R * 0.66 + Math.sin(a) * 0.7, 1, 0.45, 1); } ball(K, 0.45, LEMON, -R * 0.7, 0.62, -R * 0.66, 1, 0.6, 1);
    },
  };

  const paper = {
    w_su_sea(q, K) {
      K.fillAll(q, '#fdf8ee'); for (let i = 0; i < 4; i++) { q.fillStyle = '#c9eef0'; q.fillRect(i * 128, 0, 64, 512); q.fillStyle = '#e4f7f6'; q.fillRect(i * 128 + 70, 0, 5, 512); q.fillRect(i * 128 + 117, 0, 5, 512); }
      K.grid(4, (x, y, i, j) => {
        x = (x + 32) % 512;
        if ((i + j) % 2) {       // 돛단배
          q.fillStyle = '#ff8c9b'; q.beginPath(); q.moveTo(x + 2, y - 22); q.lineTo(x + 2, y + 6); q.lineTo(x + 22, y + 6); q.closePath(); q.fill();
          q.fillStyle = '#ffd25a'; q.beginPath(); q.moveTo(x - 2, y - 15); q.lineTo(x - 2, y + 6); q.lineTo(x - 18, y + 6); q.closePath(); q.fill();
          q.fillStyle = '#5f8fd0'; q.beginPath(); q.moveTo(x - 24, y + 10); q.lineTo(x + 25, y + 10); q.quadraticCurveTo(x + 14, y + 26, x, y + 24); q.quadraticCurveTo(x - 16, y + 25, x - 24, y + 10); q.fill();
        } else {                 // 조개
          q.fillStyle = '#ffb9a6'; q.beginPath(); q.moveTo(x, y + 18); for (let k = 0; k <= 5; k++) { const a = Math.PI * (1.08 + k * 0.168); q.lineTo(x + Math.cos(a) * 23, y + 10 + Math.sin(a) * 25); } q.closePath(); q.fill();
          for (let k = 0; k <= 5; k++) { const a = Math.PI * (1.08 + k * 0.168); K.dot(q, x + Math.cos(a) * 21, y + 10 + Math.sin(a) * 23, 5.4, '#ffb9a6'); }
          q.strokeStyle = '#fff0e8'; q.lineWidth = 3.5; q.lineCap = 'round'; for (let k = 1; k < 5; k++) { const a = Math.PI * (1.08 + k * 0.168); q.beginPath(); q.moveTo(x, y + 14); q.lineTo(x + Math.cos(a) * 19, y + 10 + Math.sin(a) * 20); q.stroke(); }
          q.fillStyle = '#ff9f8e'; q.fillRect(x - 9, y + 14, 18, 8);
        }
      });
    },
    f_su_deck(q, K) {
      const co = ['#bfe3ee', '#cbeaf2', '#b3dcea', '#d6eff3'];
      for (let i = 0; i < 8; i++) {
        const x = i * 64, cut = 40 + (i * 197) % 430; q.fillStyle = co[(i * 3) % 4]; q.fillRect(x, 0, 64, 512); q.fillStyle = co[(i * 3 + 2) % 4]; q.fillRect(x, 0, 64, cut);
        q.strokeStyle = 'rgba(80,140,170,.16)'; q.lineWidth = 2; for (let j = 0; j < 3; j++) { const v = x + 14 + j * 17 + K.rnd() * 6; q.beginPath(); q.moveTo(v, 0); q.bezierCurveTo(v + 8, 170, v - 8, 340, v, 512); q.stroke(); }
        q.fillStyle = '#7fb4c8'; q.fillRect(x, 0, 4, 512); q.fillRect(x, cut, 64, 4); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(x + 4, 0, 3, 512); q.fillRect(x + 4, cut + 4, 60, 3);
        for (const dx of [18, 48]) { K.dot(q, x + dx, cut - 14, 4, '#8fbdd0'); K.dot(q, x + dx, cut + 18, 4, '#8fbdd0'); }
      }
    },
  };

  const T = (y, x0, x1, z0, z1) => ({ y, b: [x0, x1, z0, z1] });
  P.addSeason({
    id: 'summer',
    items: (F) => [
      F('s_su_bench', '수박 평상', 'seat', 'floor', 420, 1, [T(5.65, -4.6, 4.6, -0.8, 2.8)]),
      F('s_su_stand', '레모네이드 가판대', 'table', 'floor', 480, 1, [T(7.9, -4.6, 1, -1.4, 1.8)]),
      F('s_su_pool', '물놀이 풀장', 'prop', 'floor', 360, 1),
      F('s_su_jelly', '해파리 조명', 'light', 'small', 150, 1),
      F('s_su_ice', '팥빙수', 'prop', 'small', 90, 1),
      F('s_su_rug', '레몬 깔개', 'rug', 'rug', 200, 1),
      F('w_su_sea', '돛단배 벽지', 'wall', 'paper', 200, 1),
      F('f_su_deck', '하늘색 마루', 'floor', 'paper', 200, 1),
    ],
    make, paper,
    use: {
      s_su_bench: { do: 'sit' },
      s_su_stand: { do: 'tea', call: [0], go: [{ do: 'tea', at: [-6.4, 8.4], face: 0.6 }, { do: 'tea', at: [6.4, 8.4], face: -0.6 }] },
      s_su_pool: { go: [{ do: 'splash', at: [-9.4, 5.8], face: 0.6 }, { do: 'splash', at: [9.4, 5.8], face: -0.6 }] },
    },
    scale: { s_su_bench: 0.85, s_su_stand: 0.9, s_su_pool: 0.9, s_su_jelly: 0.95, s_su_ice: 0.72 },
    light: { s_su_jelly: [0, 3.5, -1] },
    en: {
      '수박 평상': 'Melon Daybed', '레모네이드 가판대': 'Lemonade Stand', '물놀이 풀장': 'Splash Pool', '해파리 조명': 'Jellyfish Lamp', '팥빙수': 'Shaved Ice', '레몬 깔개': 'Lemon Rug', '돛단배 벽지': 'Sailboats', '하늘색 마루': 'Blue Deck',
    },
  });
  P.season.GIFT.summer = 's_su_ice';
})();

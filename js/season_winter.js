'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addSeason) return;
  const RED = 0xe8566a, REDD = 0xc53f58, CREAM = 0xfff4e4, SNOW = 0xfbfdff, FIR = 0x4f9e7c, FIRL = 0x79c29b, WOOD = 0xdba878, WOODD = 0xb27c53,
    WOODL = 0xf2c995, GOLD = 0xffcf6a, ORANGE = 0xff9a3d, NAVY = 0x4d5590, COCOA = 0x8a5340, INK = 0x352846, PINK = 0xffa9bc;

  const lite = (K) => {
    const S = (r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(new K.THREE.SphereGeometry(r, r > 2.4 ? 18 : r > 1 ? 14 : r > 0.45 ? 8 : 6, r > 2.4 ? 12 : r > 1 ? 9 : r > 0.45 ? 6 : 4), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
    const T = (R, r, c, x, y, z, rx, ry, arc) => K.put(new K.THREE.TorusGeometry(R, r, r < 0.22 ? 4 : 6, R > 3 ? 36 : R > 1 ? 20 : 10, arc || K.TAU), c, x, y, z, rx, ry);
    const curve = (pts) => new K.THREE.CatmullRomCurve3(pts.map((p) => new K.THREE.Vector3(p[0], p[1], p[2])));
    const tube = (pts, r, c, seg) => K.put(new K.THREE.TubeGeometry(curve(pts), seg || 20, r, r < 0.2 ? 4 : 6), c);
    const lathe = (pts, c, x, y, z, n) => K.put(new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), n || 24), c, x || 0, y || 0, z || 0);
    const box = (w, h, d, c, x, y, z, rz, ry) => K.put(new K.THREE.BoxGeometry(w, h, d), c, x, y, z, 0, ry || 0, rz || 0);
    const snow = (r, c, x, y, z) => { for (let i = 0; i < 3; i++) box(r * 2, r * 0.2, 0.16, c, x, y, z, i * Math.PI / 3); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; K.put(new K.THREE.SphereGeometry(r * 0.2, 6, 4), c, x + Math.cos(a) * r, y + Math.sin(a) * r, z); } };
    const puff = (s, d, b, c, x, y, z, rx) => {
      const e = new K.THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }), p = e.attributes.position, n = e.attributes.normal, m = {}, key = (i) => p.getX(i).toFixed(2) + ',' + p.getY(i).toFixed(2) + ',' + p.getZ(i).toFixed(2);
      e.translate(0, 0, -d / 2);
      for (let i = 0; i < p.count; i++) { const a = m[key(i)] || (m[key(i)] = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
      for (let i = 0; i < p.count; i++) { const a = m[key(i)], l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
      return K.put(e, c, x, y, z, rx);
    };
    return Object.assign({}, K, { S, T, tube, lathe, box, snow, curve, puff });
  };

  const knit = (q, w, h, bg, v) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); q.strokeStyle = v; q.lineWidth = 2.4; q.lineCap = 'round'; for (let y = 4; y < h; y += 11) for (let x = 6; x < w; x += 12) { q.beginPath(); q.moveTo(x - 4, y); q.lineTo(x, y + 6); q.lineTo(x + 4, y); q.stroke(); } };

  const make = {
    s_w_kotatsu(K) {
      const TS = K.THREE;
      const m = K.pic(1024, 256, (q, w, h) => {
        knit(q, w, h, '#e8566a', 'rgba(150,28,56,.28)');
        q.fillStyle = '#fff4e4'; q.fillRect(0, 86, w, 68); q.fillStyle = '#4f9e7c'; q.fillRect(0, 70, w, 10); q.fillRect(0, 160, w, 10);
        for (let i = 0; i < 16; i++) { const x = i * 64 + 32; if (i % 2) K.heart(q, x, 120, 17, '#e8566a'); else K.flake(q, x, 120, 24, '#4f9e7c', 5); }
        q.setLineDash([14, 12]); q.strokeStyle = '#fff4e4'; q.lineWidth = 5; for (const y of [40, 206]) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } q.setLineDash([]);
        for (let i = 0; i < 24; i++) K.dot(q, i * 43 + 20, 232, 7, '#fff4e4');
      });
      m.side = TS.DoubleSide;
      const at = (u, v, out) => { const a = u * K.TAU + K.HP, c = Math.cos(a), s = Math.sin(a), e = 0.42, grow = Math.pow(v, 0.8), fold = 1 + Math.sin(u * K.TAU * 12) * 0.05 * v; return out.set(Math.sign(c) * Math.pow(Math.abs(c), e) * (5.9 + 2.2 * grow) * fold, 4.9 - 4.6 * v + (v > 0.99 ? Math.sin(u * K.TAU * 12) * 0.16 : 0), Math.sign(s) * Math.pow(Math.abs(s), e) * (4.4 + 2.1 * grow) * fold); };
      const geo = new TS.PlaneGeometry(1, 1, 80, 5), p = geo.attributes.position, uv = geo.attributes.uv, o = new TS.Vector3();
      for (let i = 0; i < p.count; i++) { at(uv.getX(i), 1 - uv.getY(i), o); p.setXYZ(i, o.x, o.y, o.z); }
      geo.computeVertexNormals(); K.put(geo, m);
      const hem = []; for (let i = 0; i <= 48; i++) { at(i / 48, 1, o); hem.push([o.x, o.y + 0.1, o.z]); } K.tube(hem, 0.34, CREAM, 72);
      K.B(13.4, 1, 10.2, 0.45, WOOD, 0, 4.8, 0); K.B(12.2, 0.2, 9, 0.09, WOODL, 0, 5.72, 0);
      for (const z of [-2.2, 0.1, 2.4]) K.box(11.4, 0.04, 0.12, WOOD, 0, 5.93, z);
      K.lathe([[0, 0], [2.1, 0], [2.7, 1.1], [2.85, 1.2], [2.65, 1.35], [2.3, 0.9], [0, 0.7]], WOODD, 3.7, 5.9, -2.4, 20);
      K.T(2.75, 0.2, WOODL, 3.7, 7.1, -2.4, K.HP);
      const tg = (x, y, z, r) => { K.S(r, ORANGE, x, y, z, 1, 0.86, 1); K.S(0.24, FIR, x, y + r * 0.85, z, 1.2, 0.6, 1.2); };
      tg(2.7, 7.3, -2.1, 1.1); tg(4.7, 7.3, -2.3, 1.05); tg(3.7, 7.4, -3.3, 1); tg(3.7, 8.5, -2.4, 1); K.S(0.6, FIRL, 4.3, 9.4, -2.2, 1.3, 0.25, 0.7, 0.4);
      K.lathe([[0, 0], [0.9, 0], [1.15, 1.9], [1.0, 2], [0.9, 1.6], [0, 1.55]], CREAM, -4.6, 5.9, -3, 16); K.T(0.6, 0.2, CREAM, -5.8, 6.9, -3, 0, 0); K.put(new TS.CircleGeometry(0.92, 14), COCOA, -4.6, 7.55, -3, -K.HP); K.E(K.heartS(0.42), 0.1, 0.08, RED, -4.6, 6.9, -1.9);
    },
    s_w_sled(K) {
      K.move('sled');      // 통째로 살짝 흔들린다
      K.both((k) => {
        const z = k * 3.5;
        K.tube([[-7.6, 1.3, z], [-6.4, 0.45, z], [-2, 0.42, z], [3.5, 0.42, z], [6.4, 0.9, z], [8.2, 2.6, z], [8.4, 4.6, z], [7, 5.6, z], [5.8, 4.8, z], [6.3, 3.9, z]], 0.42, K.au(GOLD), 36);
        K.S(0.55, K.au(GOLD), 6.3, 3.9, z); K.S(0.55, K.au(GOLD), -7.6, 1.3, z);
        for (const x of [-4.4, 0.2, 4.6]) { K.CY(0.34, 0.34, 2.2, WOODD, x, 0.6, z * 0.9, 0, 0, 8); }
        const s = new K.THREE.Shape(); s.moveTo(-6.6, 2.4); s.lineTo(6, 2.4); s.quadraticCurveTo(7.4, 2.6, 7.2, 4); s.quadraticCurveTo(5.4, 3.9, 3, 3.9); s.quadraticCurveTo(-2.6, 3.9, -4, 6); s.quadraticCurveTo(-5.4, 8.4, -6.6, 7); s.closePath();
        K.E(s, 0.6, 0.24, RED, 0, 0, k * 3.45);
        K.tube([[-6.4, 7.1, k * 3.9], [-5.3, 7.5, k * 3.9], [-4.1, 6, k * 3.9], [-2.2, 4.4, k * 3.9], [1, 4.05, k * 3.9], [6.6, 4.1, k * 3.9]], 0.2, CREAM, 28);
        K.snow(0.9, CREAM, -4.6, 4.1, k * 4.05); for (let x = -2; x < 5.6; x += 1.25) K.box(0.6, 0.14, 0.12, CREAM, x, 3.05, k * 4.02);
      });
      K.B(13, 0.9, 6.6, 0.35, REDD, 0, 2.4, 0);
      K.B(1.1, 6.4, 6.6, 0.5, RED, -6.3, 2.6, 0, 0, 0, 0.14); K.B(0.5, 4.4, 5, 0.22, CREAM, -5.75, 3.9, 0, 0, 0, 0.14);
      for (const z of [-1.5, 0, 1.5]) K.box(0.14, 3.8, 0.5, FIRL, -5.5, 6.1, z, 0.14);
      for (const z of [-2.3, 2.3]) K.S(0.6, K.au(GOLD), -6.8, 9, z);
      K.B(10.4, 1.5, 5.8, 0.7, CREAM, 0.1, 3.2, 0);
      for (let x = -3.6; x <= 4; x += 2.5) K.box(0.5, 0.05, 5, RED, x, 4.72, 0); for (const z of [-1.3, 1.3]) K.box(9.2, 0.05, 0.4, FIRL, 0.1, 4.74, z);
      for (let x = -4; x <= 4.4; x += 0.9) K.box(0.45, 0.12, 0.1, REDD, x, 3.9, 2.95);
      K.tube([[7, 5.6, 3.5], [8.8, 3.4, 3.2], [9, 1, 1], [9, 1, -1], [8.8, 3.4, -3.2], [7, 5.6, -3.5]], 0.14, CREAM, 36);
      K.CY(0.26, 0.26, 7, WOODD, 7.9, 4.6, 0, K.HP, 0, 8);
      for (const [a, b] of [[-0.9, 0.7], [0.9, 0.7], [0, 1]]) K.S(0.8, FIR, 8.3 + a * 0.2, 4.9 + b * 0.5, a, 0.55, 0.4, 1);
      K.S(0.65, K.au(GOLD), 8.7, 4.3, 0); K.S(0.42, RED, 8.4, 5.6, 0); K.S(0.36, RED, 8.6, 5.3, 0.6);
      K.move();
    },
    s_w_mug(K) {
      const TS = K.THREE;
      K.lathe([[0, 0], [6.6, 0], [8, 0.9], [8.2, 1.15], [7.8, 1.35], [6.4, 0.8], [0, 0.8]], CREAM, 0, 0, 0, 36); K.T(7.95, 0.2, K.au(GOLD), 0, 1.2, 0, K.HP);
      K.lathe([[0, 0.8], [4.8, 0.8], [5.8, 1.5], [6.2, 3], [6.3, 6.1]], RED, 0, 0, 0, 36);
      K.lathe([[6.3, 6.1], [6.2, 6.55], [5.85, 6.7], [5.5, 6.5], [5.45, 5.2]], CREAM, 0, 0, 0, 36);
      K.put(new TS.CircleGeometry(5.5, 36), COCOA, 0, 5.7, 0, -K.HP);
      for (const [r, a] of [[3.9, 0.3], [2.6, 3.4]]) K.put(new TS.TorusGeometry(r, 0.1, 4, 16, 1.9), 0xc98e6a, 0, 5.74, 0, K.HP, 0).rotation.z = a;
      K.put(new TS.TorusGeometry(2.1, 0.75, 8, 24, Math.PI * 1.25), RED, 6.35, 3.8, 0, 0, 0).rotation.z = -Math.PI * 0.625;
      const band = (y, r, c, t) => K.T(r, t, c, 0, y, 0, K.HP);
      band(2.1, 6.02, CREAM, 0.17); band(5.3, 6.3, CREAM, 0.17);
      for (let i = 0; i < 28; i++) { const a = i / 28 * K.TAU; K.S(0.16, CREAM, Math.sin(a) * 6.32, 4.75, Math.cos(a) * 6.32); }
      K.snow(1.15, CREAM, 0, 3.3, 6.36);
      K.both((k) => { const a = k * 0.62, o = K.E(K.heartS(0.62), 0.12, 0.1, PINK, Math.sin(a) * 6.3, 3.3, Math.cos(a) * 6.3); o.rotation.y = a; });
      const mm = (x, y, z, rx, rz, c) => K.lathe([[0, -0.85], [0.95, -0.85], [1.18, -0.55], [1.18, 0.55], [0.95, 0.85], [0, 0.85]], c, x, y, z, 14).rotation.set(rx, 0, rz);
      mm(-3.4, 6.3, -2.4, 0.2, 0.3, SNOW); mm(-1, 6.2, -3.9, -0.15, -0.2, 0xffc9d8); mm(1.9, 6.4, -3.5, 0.3, 0.15, SNOW); mm(3.9, 6.1, -1.6, 0.1, -0.5, 0xffc9d8);
      const cane = K.curve([[-4.2, 5, -1], [-4.9, 9.4, -1.6], [-5.3, 11.4, -1.8], [-4.4, 12.4, -1.8], [-3.3, 11.6, -1.7], [-3.4, 10.6, -1.7]]).getSpacedPoints(36);
      for (let i = 0; i < 12; i++) K.tube(cane.slice(i * 3, i * 3 + 4).map((v) => [v.x, v.y, v.z]), 0.48, i % 2 ? SNOW : RED, 3);
      K.S(0.48, RED, -3.4, 10.6, -1.7);
      K.S(0.95, ORANGE, 6.3, 1.85, 3.4, 1, 0.86, 1); K.S(0.22, FIR, 6.3, 2.65, 3.4, 1.3, 0.6, 1.3);
      K.CY(1.1, 1.1, 0.45, 0xe8b073, -6.2, 1.05, 3.6, 0, 0, 16); for (const [a, b] of [[-0.35, 0.2], [0.35, -0.1], [0, -0.45]]) K.S(0.18, COCOA, -6.2 + a, 1.55, 3.6 + b);
    },
    s_w_penguin(K) {
      K.lathe([[0, 0], [3.3, 0], [3.5, 0.35], [3.1, 0.65], [0, 0.75]], SNOW, 0, 0, 0, 24);
      K.S(2.7, NAVY, 0, 3.6, 0, 1, 1.14, 0.92); K.S(2.2, SNOW, 0, 3.1, 0.75, 0.96, 1.08, 0.84); K.S(2.3, NAVY, 0, 6.6, 0, 1.04, 0.96, 0.94);
      K.both((k) => {
        K.S(1.15, SNOW, k * 0.75, 6.55, 1.5, 0.95, 1.05, 0.65); K.S(0.32, INK, k * 0.82, 6.65, 2.24, 1, 1.15, 0.7); K.S(0.11, [0xffffff], k * 0.72, 6.8, 2.48);
        K.S(0.36, PINK, k * 1.55, 5.95, 1.82, 1.25, 0.75, 0.5); K.S(0.8, ORANGE, k * 1.15, 0.95, 1.9, 1.1, 0.5, 1.3);
      });
      K.N(0.55, 0.9, ORANGE, 0, 6.05, 2.45, K.HP, 0, 10);
      K.T(2.08, 0.55, RED, 0, 5.15, 0.05, K.HP); K.B(1.15, 2.4, 0.6, 0.28, RED, -1.3, 2.9, 2.35, -0.14, 0, -0.1); for (const y of [3.3, 4]) K.box(1.2, 0.24, 0.1, CREAM, -1.34, y, 2.75 - (y - 3.3) * 0.12, -0.1);
      K.put(new K.THREE.SphereGeometry(2.1, 18, 7, 0, K.TAU, 0, 1.25), RED, 0, 7.05, -0.05); K.T(1.96, 0.42, CREAM, 0, 7.75, -0.05, K.HP); K.S(0.8, CREAM, 0, 9.35, -0.05);
      K.S(1, NAVY, -2.55, 3.8, 0.3, 0.55, 1.5, 0.8, -0.35); K.S(1, NAVY, 2.5, 4.3, 0.9, 0.55, 1.35, 0.75, 1.1);
      const x = 3.5, z = 2.1;
      K.T(0.62, 0.13, K.au(GOLD), x, 4.55, z, 0, 0); K.N(1.15, 0.8, K.au(GOLD), x, 3.45, z, 0, 0, 6);
      K.CY(0.8, 0.8, 1.9, [0xffd36a], x, 1.6, z, 0, 0, 6); K.S(0.42, [0xfff5c8], x, 2.5, z + 0.62, 0.8, 1.3, 0.5);
      for (let i = 0; i < 6; i++) { const a = i / 6 * K.TAU + 0.52; K.CY(0.11, 0.11, 1.9, K.au(GOLD), x + Math.cos(a) * 0.82, 1.6, z + Math.sin(a) * 0.82, 0, 0, 5); }
      K.CY(1, 1.15, 0.6, K.au(GOLD), x, 1.05, z, 0, 0, 6);
    },
    s_w_globe(K) {
      K.lathe([[0, 0], [3.3, 0], [3.45, 0.4], [2.9, 0.9], [2.55, 1.9], [2.75, 2.2], [0, 2.3]], RED, 0, 0, 0, 28);
      K.T(3.3, 0.22, K.au(GOLD), 0, 0.42, 0, K.HP); K.T(2.66, 0.22, K.au(GOLD), 0, 2.15, 0, K.HP);
      K.S(2.5, SNOW, 0, 2.5, 0, 1, 0.38, 1);
      K.B(1.7, 1.45, 1.4, 0.16, 0xffe2bd, -0.85, 3.1, 0.2); K.N(1.45, 1.15, FIR, -0.85, 4.5, 0.2, 0, 0, 4).rotation.y = Math.PI / 4; K.box(0.45, 0.55, 0.1, [0xffd36a], -0.85, 3.85, 0.93); K.S(0.36, SNOW, -0.85, 5.55, 0.2);
      for (const [y, r] of [[3.2, 1.05], [4, 0.85], [4.75, 0.62]]) { K.N(r, 1.2, FIRL, 1.15, y, -0.2, 0, 0, 10); }
      K.S(0.22, K.au(GOLD), 1.15, 6.05, -0.2);
      K.S(0.52, SNOW, 0.45, 3.65, 1.35); K.S(0.38, SNOW, 0.45, 4.4, 1.35); K.N(0.13, 0.36, ORANGE, 0.45, 4.4, 1.76, K.HP, 0, 6); K.T(0.36, 0.1, RED, 0.45, 4.1, 1.35, K.HP);
      for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 3.7 + (i * 0.73 % 3.6), r = Math.sqrt(Math.max(9.6 - (y - 4.9) ** 2, 0)) * (0.55 + (i % 3) * 0.16); K.put(new K.THREE.SphereGeometry(0.13, 5, 3), [0xffffff], Math.cos(a) * r, y, Math.sin(a) * r); }
      K.put(new K.THREE.SphereGeometry(3.45, 28, 20), K.vi(0xd6efff), 0, 4.9, 0);
      K.put(new K.THREE.TorusGeometry(2.85, 0.13, 4, 12, 0.85), [0xffffff], 0, 4.9, 1.9).rotation.z = 1.9; K.S(0.17, [0xffffff], -2.35, 5.3, 2.35);
      K.both((k) => { K.S(0.6, CREAM, k * 0.62, 1.4, 2.82, 1.1, 0.7, 0.4, k * 0.4); K.box(0.34, 0.9, 0.14, CREAM, k * 0.34, 0.8, 3.02, k * 0.35); }); K.S(0.34, K.au(GOLD), 0, 1.4, 3.05);
    },
    s_w_socks(K) {
      const sock = (x, c, cuff, deco, tilt, drop) => {
        const s = new K.THREE.Shape(); s.moveTo(-1.6, 6); s.lineTo(1.6, 6); s.lineTo(1.55, 2.9); s.quadraticCurveTo(1.6, 2.2, 2.5, 2); s.quadraticCurveTo(3.9, 1.6, 3.6, 0.6); s.quadraticCurveTo(3.2, -0.4, 1.4, -0.2); s.quadraticCurveTo(-1.8, 0, -1.75, 2.4); s.closePath();
        const first = K.puff(s, 0.3, 0.45, c, -0.4, 0, 0), g = new K.THREE.Group(), add = (o) => { g.add(o); return o; };
        first.parent.add(g); add(first);
        add(K.B(3.9, 1.5, 1.6, 0.6, cuff, -0.4, 5.5, 0)); for (let i = 0; i < 7; i++) add(K.box(0.12, 1.05, 0.1, 0xead8c2, -1.9 + i * 0.5, 6.25, 0.82));
        deco(add);
        g.position.set(x, drop, 1); g.rotation.z = tilt;
        K.tube([[x - 0.3, 8.6, 1], [x - 0.4, drop + 7, 1.2]], 0.12, cuff, 2);
      };
      sock(-5.6, RED, CREAM, (add) => { for (let i = 0; i < 3; i++) add(K.box(2.1, 0.22, 0.16, CREAM, -0.4, 3.6, 0.8, i * Math.PI / 3)); for (let i = 0; i < 6; i++) add(K.S(0.22, CREAM, -0.4 + Math.cos(i * Math.PI / 3), 3.6 + Math.sin(i * Math.PI / 3), 0.8)); add(K.S(1, CREAM, 2.45, 0.85, 0.05, 0.85, 0.85, 0.95)); add(K.S(0.9, CREAM, -1.45, 0.95, 0.05, 0.7, 0.9, 1.02)); }, 0.06, 0.6);
      sock(0.2, CREAM, RED, (add) => { for (const y of [4.3, 3.2]) add(K.B(3.15, 0.55, 1.34, 0.2, FIRL, -0.38, y, 0)); add(K.E(K.heartS(0.75), 0.2, 0.14, RED, -0.3, 1.8, 0.72)); add(K.S(1, RED, 2.45, 0.85, 0.05, 0.85, 0.85, 0.95)); }, -0.04, 0.1);
      sock(6, FIR, CREAM, (add) => { for (let i = 0; i < 9; i++) add(K.S(0.2, CREAM, -1.4 + (i % 3) * 1 + (i % 2) * 0.2, 2.3 + Math.floor(i / 3) * 1.1, 0.78)); add(K.S(1, RED, 2.45, 0.85, 0.05, 0.85, 0.85, 0.95)); add(K.S(0.9, RED, -1.45, 0.95, 0.05, 0.7, 0.9, 1.02)); }, 0.03, 0.8);
      K.B(18.4, 1, 1.4, 0.45, WOOD, 0, 8.2, 0.7); K.both((k) => K.S(0.85, WOODL, k * 9.4, 8.7, 0.8));
      for (let i = 0; i < 15; i++) { const x = -8.3 + i * 1.19, y = 9.35 + Math.sin(i * 0.7) * 0.25; K.S(0.98, i % 2 ? FIR : FIRL, x, y, 0.9, 1.35, 0.55, 0.8, i % 2 ? 0.5 : -0.5); }
      for (const x of [-6.6, -2.4, 2.6, 6.8]) { K.S(0.45, RED, x, 9.6, 1.7); K.S(0.34, RED, x + 0.6, 9.25, 1.75); K.S(0.3, SNOW, x - 0.9, 9.9, 1.3); }
      K.both((k) => { K.S(0.95, RED, k * 0.95, 9.55, 1.9, 1.15, 0.7, 0.45, k * 0.4); K.box(0.5, 1.5, 0.2, RED, k * 0.55, 8.5, 2.05, k * 0.28); }); K.S(0.45, K.au(GOLD), 0, 9.5, 2.25);
    },
  };

  const paper = {
    s_w_paper(q, K) {
      knit(q, 512, 512, '#fdf0e0', 'rgba(206,150,130,.2)');
      for (let j = 0; j < 2; j++) {
        const y = j * 256;
        q.fillStyle = '#f6d3d4'; q.fillRect(0, y + 30, 512, 84);
        for (let i = 0; i < 4; i++) K.flake(q, i * 128 + 64 + j * 0, y + 72, 30, '#fffaf3', 6);
        for (let i = 0; i < 5; i++) K.dot(q, i * 128, y + 72, 8, '#d9667a');
        for (const [yy, c] of [[14, '#d9667a'], [130, '#d9667a']]) { q.strokeStyle = c; q.lineWidth = 6; q.beginPath(); for (let x = 0; x <= 512; x += 16) q.lineTo(x, y + yy + (x / 16 % 2 ? 9 : 0)); q.stroke(); }
        for (let i = 0; i < 9; i++) { const x = i * 64 + (j ? 32 : 0); if (i % 2) K.heart(q, x, y + 196, 12, '#d9667a'); else { q.fillStyle = '#6aab8d'; for (const [dy, w] of [[-26, 14], [-10, 20], [6, 26]]) { q.beginPath(); q.moveTo(x, y + 184 + dy); q.lineTo(x + w, y + 208 + dy); q.lineTo(x - w, y + 208 + dy); q.fill(); } q.fillRect(x - 4, y + 214, 8, 14); } }
        for (let i = 0; i < 16; i++) K.dot(q, i * 32 + 16, y + 244, 4.5, '#6aab8d');
      }
    },
    s_w_plaid(q) {
      q.fillStyle = '#e7b3ae'; q.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4; i++) {
        const a = i * 128;
        q.fillStyle = 'rgba(178,70,96,.24)'; q.fillRect(a + 8, 0, 48, 512); q.fillRect(0, a + 8, 512, 48);
        q.fillStyle = 'rgba(88,146,118,.3)'; q.fillRect(a + 76, 0, 14, 512); q.fillRect(0, a + 76, 512, 14);
        q.fillStyle = 'rgba(255,246,230,.75)'; q.fillRect(a + 108, 0, 6, 512); q.fillRect(0, a + 108, 512, 6);
      }
      q.strokeStyle = 'rgba(255,255,255,.08)'; q.lineWidth = 2; for (let x = -512; x < 512; x += 9) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x + 512, 512); q.stroke(); }
    },
  };

  P.addSeason({
    id: 'winter',
    make: Object.fromEntries(Object.keys(make).map((k) => [k, (K) => make[k](lite(K))])), paper,
    items: (F) => [
      F('s_w_kotatsu', '귤 담요 탁자', 'table', 'floor', 420, 1, [{ y: 5.95, b: [-4.4, 0.8, -0.8, 2.8] }]),
      F('s_w_sled', '빨간 눈썰매', 'seat', 'floor', 380, 1, [{ y: 4.75, b: [-3.2, 3.6, -1.2, 1.2] }]),
      F('s_w_mug', '코코아 욕조', 'seat', 'floor', 500, 1, [{ y: 5.55, b: [-1.4, 1.8, -0.4, 1.4] }]),
      F('s_w_penguin', '펭귄 등불', 'light', 'small', 160, 1),
      F('s_w_globe', '스노우볼', 'prop', 'small', 90, 1),
      F('s_w_socks', '뜨개 양말 걸이', 'hang', 'hang', 200, 1),
      F('s_w_paper', '니트 눈꽃 벽지', 'wall', 'paper', 220, 1),
      F('s_w_plaid', '빨간 체크 카펫', 'floor', 'paper', 200, 1),
    ],
    use: {
      s_w_kotatsu: { go: [{ do: 'tea', at: [-10.2, 3.8], face: 0.5 }, { do: 'doze', at: [10.2, 3.8], face: -0.5 }] },
      s_w_sled: { do: 'ride', pivot: [0, 0, 0], swing: { axis: 'z', amp: 0.045, per: 1.7 }, face: 0.82 },
      s_w_mug: { do: 'splash', drip: 'cocoa' },
    },
    scale: { s_w_kotatsu: 0.92, s_w_sled: 0.9, s_w_mug: 0.88, s_w_penguin: 0.82, s_w_globe: 0.82, s_w_socks: 0.9 },
    light: { s_w_penguin: [3.5, 2.6, 2.6] },
    en: {
      '귤 담요 탁자': 'Kotatsu', '빨간 눈썰매': 'Red Sled', '코코아 욕조': 'Cocoa Tub', '펭귄 등불': 'Penguin Lantern', '스노우볼': 'Snow Globe', '뜨개 양말 걸이': 'Knit Stockings', '니트 눈꽃 벽지': 'Nordic Knit', '빨간 체크 카펫': 'Red Plaid Carpet',
    },
  });
  if (P.season) P.season.GIFT.winter = 's_w_globe';
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addSeason) return;
  const PINK = 0xffb4c8, PINKD = 0xf48aa8, PINKL = 0xffd5e0, CREAM = 0xfff5e6, WHITE = 0xfffcf7, LEAF = 0x86c97a, LEAFD = 0x5fae6b, LEAFL = 0xb8e39a,
    BUTTER = 0xffd96e, SKY = 0x9bd8f2, LILAC = 0xcdb6f0, WOOD = 0xdba878, WOODD = 0xb27c53, WOODL = 0xf2cc9c, BARK = 0xa8755a, MINT = 0xa6e2cc;

  const lite = (K) => {
    const TS = K.THREE, V = (p) => new TS.Vector3(p[0], p[1], p[2]);
    const S = (r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(new TS.SphereGeometry(r, r > 2.4 ? 14 : r > 1 ? 12 : r > 0.45 ? 8 : 6, r > 2.4 ? 10 : r > 1 ? 8 : r > 0.45 ? 6 : 4), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
    const T = (R, r, c, x, y, z, rx, ry, arc) => K.put(new TS.TorusGeometry(R, r, r < 0.22 ? 4 : 6, R > 3 ? 36 : R > 1 ? 20 : 10, arc || K.TAU), c, x, y, z, rx, ry);
    const tube = (pts, r, c, seg) => K.put(new TS.TubeGeometry(new TS.CatmullRomCurve3(pts.map(V)), seg || 16, r, r < 0.2 ? 4 : 6), c);
    const lathe = (pts, c, x, y, z, n) => K.put(new TS.LatheGeometry(pts.map((p) => new TS.Vector2(p[0], p[1])), n || 24), c, x || 0, y || 0, z || 0);
    const box = (w, h, d, c, x, y, z, rz, ry, rx) => K.put(new TS.BoxGeometry(w, h, d), c, x, y, z, rx || 0, ry || 0, rz || 0);
    const bloom = (x, y, z, r, c, mid, look) => {
      const m = new TS.Matrix4().lookAt(V(look || [0, 0, 1]), new TS.Vector3(0, 0, 0), new TS.Vector3(0, 1, 0)), q = new TS.Quaternion().setFromRotationMatrix(m), o = new TS.Vector3(), made = [];
      for (let i = 0; i < 6; i++) {
        const a = i / 5 * K.TAU + K.HP, centre = i === 5, s = K.put(new TS.SphereGeometry(centre ? r * 0.36 : r * 0.56, 5, 3), centre ? mid || BUTTER : c, 0, 0, 0);
        o.set(centre ? 0 : Math.cos(a) * r * 0.62, centre ? 0 : Math.sin(a) * r * 0.62, centre ? r * 0.26 : 0).applyQuaternion(q); s.position.set(x + o.x, y + o.y, z + o.z); s.quaternion.copy(q); s.scale.set(1, 1, 0.45); made.push(s);
      }
      return made;
    };
    const petal = (w, len, th, c, x, y, z, ry, lean, bend, tip) => {
      const g = new TS.SphereGeometry(1, 12, 10), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), t = (py + 1) / 2, wide = Math.pow(Math.max(Math.sin(Math.PI * Math.min(t * 0.86 + 0.07, 1)), 0), 0.6) * (1 - (tip || 0) * Math.pow(t, 3));
        const round = Math.sqrt(Math.max(1 - py * py, 1e-4)), ux = px / round, uz = pz / round;
        p.setXYZ(i, ux * wide * w / 2, t * len, uz * wide * th / 2 + bend * t * t - Math.pow(ux * wide, 2) * w * 0.14);
      }
      g.computeVertexNormals(); const o = K.put(g, c, x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(lean || 0, ry || 0, 0); return o;
    };
    return Object.assign({}, K, { S, T, tube, lathe, box, bloom, petal });
  };

  const make = {
    s_p_sakura(K) {
      for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * K.TAU; K.CY(0.55, 0.42, 3, WOODD, Math.sin(a) * 5.6, 0, Math.cos(a) * 5.6, 0, 0, 8); }
      K.lathe([[0, 2.8], [6.9, 2.8], [7.3, 3.2], [7.3, 3.7], [6.9, 4.1], [0, 4.1]], WOODL, 0, 0, 0, 24); K.T(7.25, 0.18, CREAM, 0, 3.45, 0, K.HP);
      K.lathe([[2.4, 4.05], [6.4, 4.05], [6.8, 4.35], [6.5, 4.85], [5.6, 5.05], [2.8, 4.9], [2.4, 4.05]], PINKL, 0, 0, 0, 24);
      for (let i = 0; i < 28; i++) { const a = i / 28 * K.TAU; K.box(0.7, 0.1, 0.16, PINKD, Math.sin(a) * 6.15, 5.06, Math.cos(a) * 6.15, 0, a); }
      K.lathe([[2.7, 3.9], [1.9, 5.2], [1.5, 7.5], [1.35, 11], [1.7, 13], [0, 13.5]], BARK, 0, 0, -1.6, 12);
      K.tube([[0, 9, -1.6], [-2.4, 11.6, -1.4], [-4.6, 13.6, -0.6]], 0.6, BARK, 8); K.tube([[0, 10, -1.6], [2.6, 12.4, -1.8], [4.8, 15, -1]], 0.55, BARK, 8);
      K.S(0.5, WOODD, -0.3, 7.6, -0.25, 0.7, 1.4, 0.35);
      const puffs = [[0, 18.4, -2, 4.6, PINK], [-4.6, 15.8, -1.2, 3.5, PINKL], [4.8, 16.4, -1.6, 3.6, PINKL], [-2.8, 20.2, -1.6, 3.2, PINKL], [3, 20, -2.4, 3.1, PINK], [-6.3, 14, -1, 2.3, PINK], [6.8, 14.4, -1.4, 2.2, PINK], [0.4, 15.2, -0.4, 3, PINK], [0, 21.6, -2.6, 2.6, PINKL]];
      for (const p of puffs) K.S(p[3], p[4], p[0], p[1], p[2], 1.08, 0.9, 0.9);
      const at = (i, dx, dy, c) => { const p = puffs[i], x = p[0] + dx * p[3], y = p[1] + dy * p[3], dz = Math.sqrt(Math.max(1 - dx * dx - dy * dy, 0.05)); K.bloom(x * 1, y, p[2] + dz * p[3] * 0.93, 0.85, c, c === PINKD ? CREAM : BUTTER, [dx, dy, dz]); };
      [[0, -0.5, 0.35], [0, 0.45, 0.3], [0, 0.1, -0.15], [1, -0.45, 0.1], [1, 0.1, 0.5], [2, 0.45, 0.1], [3, -0.2, 0.4], [4, 0.3, 0.35], [5, -0.3, -0.1], [7, 0.45, 0.05]]
        .forEach((q, i) => at(q[0], q[1], q[2], [WHITE, PINKD, CREAM, WHITE][i % 4]));
      for (const [x, z, a] of [[-4.8, 3.8, 0.4], [5.2, 2.6, 2], [3.2, 5.2, 1.1]]) { const o = K.S(0.5, PINK, x, 5.05, z, 1.3, 0.22, 0.8); o.rotation.y = a; }
      for (const [x, z, a] of [[-8.4, 3, 0.4], [8.1, 4.2, 2], [5.6, 7.4, 1.1], [-6.4, 6.8, 2.6]]) { const o = K.S(0.55, PINKL, x, 0.14, z, 1.3, 0.22, 0.8); o.rotation.y = a; }
      K.S(0.95, SKY, -5.6, 17.6, 2.2, 1.05, 0.95, 1); K.S(0.7, SKY, -5.2, 18.6, 2.4); K.S(0.6, CREAM, -5.4, 17.3, 2.85, 0.9, 0.8, 0.5); K.N(0.22, 0.55, 0xffa245, -4.55, 18.55, 2.55, 0, -K.HP, 6); K.S(0.12, 0x3a2a4a, -4.95, 18.85, 3.03); K.S(0.5, 0x72bfe0, -6.3, 17.8, 2.5, 1.3, 0.6, 0.5, -0.5);
    },
    s_p_tulip(K) {
      K.lathe([[0, 0], [3.6, 0], [3.9, 0.35], [3.4, 0.75], [0, 0.9]], LEAFD, 0, 0, 0, 24);
      K.CY(1.1, 1.5, 2, LEAF, 0, 0.6, 0, 0, 0, 12);
      K.lathe([[0, 2], [1.6, 2.1], [3.7, 3.2], [4.5, 4.6], [4.1, 4.9], [0, 4.6]], PINK, 0, 0, 0, 28);
      for (const [a, len, c, w] of [[180, 9.6, PINKD, 6.4], [124, 8.2, PINK, 5.8], [-124, 8.2, PINK, 5.8], [70, 5.2, PINKD, 5], [-70, 5.2, PINKD, 5]]) { const r = a / 180 * Math.PI; K.petal(w, len, 1.5, c, Math.sin(r) * 2.7, 2.6, Math.cos(r) * 2.7, r, 0.24, -0.2, 0.55); }
      K.petal(5.2, 2.8, 1.3, PINK, 0, 2.5, 2.9, 0, 0.62, 1, 0.4);
      K.lathe([[0, 4.3], [3, 4.3], [3.5, 4.8], [3.1, 5.4], [1.6, 5.65], [0, 5.55]], BUTTER, 0, 0, 0.2, 28);
      for (let i = 0; i < 16; i++) { const a = i / 16 * K.TAU; K.box(0.55, 0.1, 0.14, CREAM, Math.sin(a) * 2.75, 5.56, 0.2 + Math.cos(a) * 2.75, 0, a); }
      K.S(0.42, PINKD, 0, 5.55, 0.2, 1, 0.55, 1);
      K.both((k) => { K.petal(4.2, 7, 0.7, LEAF, k * 2.6, 0.5, 0.4, k * 1.25, 0.62, -0.6, 0.6); K.tube([[k * 3.1, 1.2, 1.3], [k * 4.6, 2.9, 2.1], [k * 5.8, 4.5, 2.8]], 0.12, LEAFL, 8); });
      K.tube([[-2.6, 0.7, 2.4], [-4.6, 2, 3.6], [-5.2, 3.6, 3.8]], 0.22, LEAFD, 8); for (const a of [-0.9, 0.9, 3.14]) K.petal(1.6, 2.1, 0.6, BUTTER, -5.2 + Math.sin(a) * 0.4, 3.4, 3.8 + Math.cos(a) * 0.4, a, 0.25, -0.3, 0.6);
      K.S(0.62, 0xf2566b, 4.3, 7.4, 1.6, 0.8, 1, 0.6); K.S(0.3, 0x3a2a4a, 4.2, 8.05, 1.85); for (const [x, y] of [[4.1, 7.55], [4.55, 7.15], [4.55, 7.7]]) K.S(0.13, 0x3a2a4a, x, y, 2.01);
    },
    s_p_cart(K) {
      K.box(13, 0.9, 7, WOOD, 0, 3.45, 0);
      K.B(13.2, 2, 0.6, 0.24, MINT, 0, 3, -3.5); K.B(13.2, 1.6, 0.6, 0.24, MINT, 0, 3, 3.5); K.both((k) => K.box(0.6, 2, 7, MINT, k * 6.4, 4, 0));
      for (let x = -4.8; x <= 4.9; x += 2.4) K.bloom(x, 3.8, 3.9, 0.66, x === 0 ? PINKD : WHITE);
      for (let x = -3.6; x <= 3.7; x += 2.4) { K.S(0.4, LEAFD, x - 0.3, 3.7, 3.82, 1.4, 0.6, 0.4, 0.5); K.S(0.4, LEAFD, x + 0.3, 3.7, 3.82, 1.4, 0.6, 0.4, -0.5); }
      K.box(12, 0.7, 4.2, CREAM, 0, 4.05, 0.9); for (let x = -4.8; x <= 4.9; x += 2.4) K.box(1.1, 0.06, 4, PINKL, x, 4.43, 0.9);
      for (const [x, z] of [[-4.2, 4.25], [-4.2, -4.25]]) {
        K.T(2.5, 0.48, WOODD, x, 3, z); for (let i = 0; i < 3; i++) K.box(4.8, 0.34, 0.3, WOODL, x, 3, z, i * Math.PI / 3); K.CY(0.8, 0.8, 0.9, K.au(BUTTER), x, 3, z, K.HP, 0, 14);
      }
      K.both((k) => { K.CY(0.4, 0.5, 3, WOODD, 5, 0, k * 2.8, 0, 0, 8); K.tube([[5.8, 3.6, k * 2.8], [8, 4.4, k * 2.8], [9.4, 5.6, k * 2.4]], 0.36, WOODD, 10); });
      K.CY(0.42, 0.42, 4.8, WOODL, 9.4, 5.6, 0, K.HP, 0, 10);
      const pot = (x, c, f, h) => {
        K.lathe([[0, 0], [1.1, 0], [1.45, 2], [1.7, 2.05], [1.7, 2.5], [1.35, 2.5], [0, 2.3]], c, x, 3.9, -2.1, 14);
        for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU, px = x + Math.sin(a) * 1.05, pz = -2.1 + Math.cos(a) * 0.7, py = 6.9 + h + (i % 2) * 1; K.tube([[x, 6, -2.1], [px, py, pz]], 0.13, LEAFD, 3); K.bloom(px, py, pz + 0.1, 0.78, i % 2 ? f : WHITE, BUTTER, [Math.sin(a) * 0.3, 0.25, 1]); }
        for (const k of [-1, 1]) K.S(0.9, LEAF, x + k * 0.9, 6.6, -1.9, 1.2, 0.45, 0.7, k * 0.7);
      };
      pot(-4.2, PINKD, PINK, 0.6); pot(0, SKY, BUTTER, 1.6); pot(4.2, BUTTER, LILAC, 0.4);
      K.both((k) => { K.CY(0.26, 0.26, 10.4, WHITE, k * 6.2, 4.6, -3.4, 0, 0, 8); K.S(0.55, K.au(BUTTER), k * 6.2, 15.2, -3.4); });
      K.tube([[-6.2, 14.6, -3.4], [0, 12.8, -3.2], [6.2, 14.6, -3.4]], 0.1, WOODD, 16);
      for (let i = 1; i < 8; i++) { const u = i / 8, x = -6.2 + u * 12.4, y = 14.6 - Math.sin(u * Math.PI) * 1.8; const o = K.N(0.75, 1.4, [PINKD, BUTTER, SKY, LILAC][i % 4], x, y - 0.75, -3.15, Math.PI, 0, 3); o.position.y = y - 0.75; o.scale.z = 0.2; }
    },
    s_p_lily(K) {
      K.lathe([[0, 0], [2.4, 0], [2.6, 0.35], [2.1, 1.1], [1.2, 1.4], [0, 1.5]], 0xc99470, 0, 0, 0, 24); K.T(2.45, 0.18, CREAM, 0, 0.55, 0, K.HP);
      K.tube([[0, 1.2, 0], [-0.7, 5, 0], [-0.2, 8.6, 0], [2, 10.2, 0], [4, 9.6, 0]], 0.3, LEAFD, 28);
      const bell = (x, y, s, sx, sy) => {
        K.tube([[sx, sy, 0], [x, sy - 0.3, 0.3], [x, y + 1.5 * s, 0.4]], 0.11, LEAFD, 6);
        K.lathe([[1.55 * s, -0.2 * s], [1.25 * s, 0.25 * s], [1.15 * s, 0.9 * s], [0.75 * s, 1.45 * s], [0, 1.6 * s]], [0xfff1bd], x, y, 0.4, 16);
        for (let i = 0; i < 7; i++) { const a = i / 7 * K.TAU; K.S(0.33 * s, [0xfffbe4], x + Math.sin(a) * 1.4 * s, y - 0.1 * s, 0.4 + Math.cos(a) * 1.4 * s); }
        K.S(0.4 * s, [0xffc857], x, y - 0.15 * s, 0.4); K.S(0.3 * s, LEAF, x, y + 1.6 * s, 0.4);
      };
      bell(4.1, 6.6, 1.2, 4, 9.6); bell(1.5, 7.4, 0.95, 1.5, 10.1); bell(-2.1, 6.2, 0.75, -0.3, 8.4);
      K.petal(3, 6.6, 0.6, LEAF, -0.9, 1, -0.5, -0.5, 0.42, -0.9, 0.7); K.petal(2.8, 6, 0.6, LEAFL, 0.6, 1, -0.2, 1.1, 0.55, -0.9, 0.7);
      K.bloom(-1.4, 1.5, 1.6, 0.62, PINK); K.bloom(1.3, 1.2, 1.9, 0.5, WHITE);
    },
    s_p_boots(K) {
      const boot = (x, z, ry) => {
        const g = new K.THREE.Group(), add = (o) => { g.add(o); return o; };
        const first = K.lathe([[0, 0.4], [1.35, 0.4], [1.3, 2], [1.5, 4.6], [1.68, 4.75], [1.68, 5.25], [1.3, 5.3], [1.2, 4.6], [0, 4.4]], BUTTER, 0, 0, 0, 18); first.parent.add(g); add(first);
        add(K.T(1.55, 0.26, MINT, 0, 5.05, 0, K.HP));
        add(K.S(1.55, BUTTER, 0, 1.4, 1.25, 0.95, 0.78, 1.3)); add(K.S(1.38, BUTTER, 0, 1.5, 0, 1, 1, 1));
        add(K.B(2.9, 0.55, 5, 0.26, MINT, 0, 0, 0.8));
        K.bloom(0, 3.1, 1.55, 0.62, WHITE, PINKD).forEach(add);
        g.position.set(x, 0, z); g.rotation.y = ry;
      };
      const grow = (x, y, z, bx, bz, c, r) => { K.tube([[bx, 4.6, bz], [(bx + x) / 2, 4.6 + (y - 4.6) * 0.6, (bz + z) / 2], [x, y, z]], 0.14, LEAFD, 6); K.bloom(x, y, z + 0.1, r, c, BUTTER, [0, 0.3, 1]); };
      boot(-1.55, -0.2, -0.3); boot(1.9, 0.5, 0.38);
      grow(-3, 7.6, 0.2, -1.8, -0.2, PINK, 0.95); grow(-1.2, 9, -0.4, -1.5, -0.3, WHITE, 0.85); grow(-0.3, 7.2, 0.6, -1.2, 0, PINKD, 0.75);
      grow(1.5, 8, 0.1, 1.8, 0.4, LILAC, 0.85); grow(3.3, 7, 0.6, 2.2, 0.5, SKY, 0.8);
      for (const [x, y, z, a] of [[-2.5, 5.8, 0.4, 0.8], [-0.8, 6, -0.2, -0.6], [1.2, 5.9, 0.9, 0.7], [2.9, 5.7, 0.4, -0.8], [-1.6, 6.3, 0.6, -0.1], [2.1, 6.2, 0, 0.2]]) K.S(0.85, LEAF, x, y, z, 0.62, 1.25, 0.34, a);
      K.tube([[4.6, 0, 2.6], [4.5, 1.1, 2.6]], 0.14, LEAFD, 3); K.both((k) => K.S(0.6, LEAFL, 4.5 + k * 0.55, 1.35, 2.6, 1.25, 0.55, 0.7, k * 0.45));
    },
    s_p_mat(K) {
      const TS = K.THREE, W = 21, D = 16;
      for (let i = 0; i < 14; i++) { const x = -W / 2 + (i + 0.5) * W / 14; for (const z of [-D / 2, D / 2]) K.CY(0.82, 0.82, 0.16, CREAM, x, 0, z, 0, 0, 12); }
      for (let i = 0; i < 11; i++) { const z = -D / 2 + (i + 0.5) * D / 11; for (const x of [-W / 2, W / 2]) K.CY(0.82, 0.82, 0.16, CREAM, x, 0, z, 0, 0, 12); }
      K.box(W, 0.22, D, CREAM, 0, 0.11, 0);
      const m = K.pic(1024, 784, (q, w, h) => {
        q.fillStyle = '#fff4ea'; q.fillRect(0, 0, w, h);
        q.fillStyle = 'rgba(244,122,154,.42)'; for (let x = 0; x < w; x += 128) q.fillRect(x, 0, 64, h); for (let y = 8; y < h; y += 128) q.fillRect(0, y, w, 64);
        K.wool(q, w);
        q.strokeStyle = '#fff4ea'; q.lineWidth = 46; q.strokeRect(23, 23, w - 46, h - 46); q.strokeStyle = '#f48aa8'; q.lineWidth = 7; q.setLineDash([22, 16]); q.strokeRect(46, 46, w - 92, h - 92); q.setLineDash([]);
        const fl = (x, y, r, c) => { for (let i = 0; i < 5; i++) K.dot(q, x + Math.cos(i * 1.2566 - 1.57) * r * 0.62, y + Math.sin(i * 1.2566 - 1.57) * r * 0.62, r * 0.55, c); K.dot(q, x, y, r * 0.36, '#ffd257'); };
        for (const [x, y] of [[112, 110], [912, 674]]) { fl(x, y, 62, '#ffffff'); fl(x + 70, y - 14 * (y > 400 ? -1 : 1), 36, '#ffc3d3'); }
        for (const [x, y] of [[912, 110], [112, 674]]) { K.heart(q, x, y, 46, '#f26b90'); q.strokeStyle = '#fff4ea'; q.lineWidth = 4; q.setLineDash([9, 8]); q.beginPath(); q.arc(x, y - 4, 20, 0, 7); q.stroke(); q.setLineDash([]); }
      });
      const o = K.put(new TS.PlaneGeometry(W - 0.2, D - 0.2), m, 0, 0.24, 0, -K.HP); o.userData.rug = true;
    },
  };

  const paper = {
    s_p_paper(q, K) {
      q.fillStyle = '#cfe6fb'; q.fillRect(0, 0, 512, 512);
      const fl = (x, y, r, c, a) => { for (let i = 0; i < 5; i++) { const t = i * 1.2566 + a; q.fillStyle = c; q.beginPath(); q.ellipse(x + Math.cos(t) * r * 0.55, y + Math.sin(t) * r * 0.55, r * 0.55, r * 0.4, t, 0, 7); q.fill(); } K.dot(q, x, y, r * 0.24, '#f5b64a'); };
      const branch = (x, y) => {
        q.strokeStyle = '#b4867a'; q.lineCap = 'round'; q.lineWidth = 7; q.beginPath(); q.moveTo(x - 84, y + 30); q.quadraticCurveTo(x - 10, y - 14, x + 78, y - 6); q.stroke(); q.lineWidth = 4; q.beginPath(); q.moveTo(x - 20, y - 2); q.quadraticCurveTo(x + 6, y + 26, x + 36, y + 34); q.stroke();
        for (const [dx, dy] of [[-52, 24], [24, -20], [62, 12]]) { q.fillStyle = '#a5d59a'; q.beginPath(); q.ellipse(x + dx, y + dy, 13, 6, dx * 0.03, 0, 7); q.fill(); }
        fl(x - 60, y + 10, 25, '#ffb4c8', 0.3); fl(x - 8, y - 14, 31, '#ffc6d6', 1); fl(x + 42, y - 14, 22, '#fff2f5', 0); fl(x + 80, y - 6, 17, '#ffb4c8', 0.6); fl(x + 40, y + 36, 20, '#ffc6d6', 2);
      };
      for (const [x, y] of [[110, 100], [366, 356]]) branch(x, y);
      for (const [x, y, r] of [[262, 128, 15], [78, 236, 12], [410, 214, 16], [232, 392, 14], [462, 468, 12], [120, 470, 15]]) { fl(x, y, r, '#ffc6d6', x); fl(x + r * 1.5, y + r * 0.8, r * 0.6, '#fff2f5', y); }
      for (const [x, y] of [[360, 100], [104, 356]]) { q.fillStyle = 'rgba(255,255,255,.75)'; for (const [dx, dy, r] of [[-26, 8, 18], [0, -4, 26], [28, 8, 19]]) K.dot(q, x + dx, y + dy, r, 'rgba(255,255,255,.75)'); q.fillRect(x - 27, y + 6, 56, 20); }
      for (const [x, y, a] of [[240, 60, 0.5], [270, 220, 2.2], [56, 222, 1.2], [462, 210, 0.2], [220, 300, 2.8], [486, 470, 1], [260, 450, 0.4], [30, 470, 2]]) { q.fillStyle = '#ffc0d2'; q.beginPath(); q.ellipse(x, y, 11, 6.5, a, 0, 7); q.fill(); }
    },
    s_p_floor(q, K) {
      const co = ['#f6dcc0', '#f2d3b6', '#f8e2c9', '#efceb0'];
      for (let r = 0; r < 8; r++) { const y = r * 64, off = (r * 193) % 512; q.fillStyle = co[r % 4]; q.fillRect(0, y, 512, 64); q.fillStyle = 'rgba(170,108,76,.28)'; q.fillRect(0, y, 512, 3); q.fillRect(off, y, 3, 64); q.fillStyle = 'rgba(255,255,255,.45)'; q.fillRect(0, y + 3, 512, 2); q.strokeStyle = 'rgba(180,118,82,.13)'; q.lineWidth = 2; for (const t of [22, 44]) { q.beginPath(); q.moveTo(0, y + t); q.bezierCurveTo(140, y + t - 9, 372, y + t + 9, 512, y + t); q.stroke(); } }
      const petal = (x, y, a, r) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = '#ffa9c0'; q.beginPath(); q.moveTo(-r, 0); q.quadraticCurveTo(-r * 0.2, -r * 0.95, r, -r * 0.28); q.lineTo(r * 0.68, 0); q.lineTo(r, r * 0.28); q.quadraticCurveTo(-r * 0.2, r * 0.95, -r, 0); q.fill(); q.restore(); };
      for (const [x, y, a, r] of [[62, 40, 0.5, 15], [96, 66, 2.3, 11], [330, 108, 1.2, 14], [452, 222, 2.9, 13], [182, 250, 0.1, 12], [210, 272, 1.7, 10], [388, 392, 0.8, 15], [88, 424, 2.6, 13], [270, 470, 1.4, 11]]) petal(x, y, a, r);
      for (const [x, y] of [[260, 172], [430, 40], [60, 300], [330, 300]]) { for (let i = 0; i < 5; i++) K.dot(q, x + Math.cos(i * 1.2566) * 9, y + Math.sin(i * 1.2566) * 9, 7.5, '#fff6f4'); K.dot(q, x, y, 5, '#ffcf5c'); }
    },
  };

  P.addSeason({
    id: 'spring',
    make: Object.fromEntries(Object.keys(make).map((k) => [k, (K) => make[k](lite(K))])), paper,
    items: (F) => [
      F('s_p_sakura', '벚꽃나무 벤치', 'seat', 'floor', 520, 1, [{ y: 4.95, b: [-3.4, 3.4, 3, 5.2] }]),
      F('s_p_tulip', '튤립 의자', 'seat', 'floor', 320, 1, [{ y: 5.5, b: [-1.4, 1.4, -0.6, 1.2] }]),
      F('s_p_cart', '꽃수레', 'table', 'floor', 460, 1, [{ y: 4.45, b: [-4.8, 4.8, 0.4, 2.4] }]),
      F('s_p_lily', '은방울꽃 조명', 'light', 'small', 150, 1),
      F('s_p_boots', '새싹 장화', 'prop', 'small', 90, 1),
      F('s_p_mat', '피크닉 돗자리', 'rug', 'rug', 220, 1),
      F('s_p_paper', '벚꽃 벽지', 'wall', 'paper', 220, 1),
      F('s_p_floor', '꽃잎 마루', 'floor', 'paper', 200, 1),
    ],
    use: {
      s_p_sakura: { do: 'sit' },
      s_p_tulip: { do: 'doze' },
      s_p_cart: { do: 'sit' },
      s_p_mat: { go: [{ do: 'tea', at: [-6.4, 1.6], face: 0.75 }, { do: 'tea', at: [6.4, 1.6], face: -0.75 }, { do: 'tea', at: [0, -4], face: 0 }] },
    },
    scale: { s_p_sakura: 0.95, s_p_tulip: 0.9, s_p_cart: 0.88, s_p_lily: 0.85, s_p_boots: 0.78 },
    light: { s_p_lily: [2.8, 6.8, 1.6] },
    en: {
      '벚꽃나무 벤치': 'Blossom Bench', '튤립 의자': 'Tulip Chair', '꽃수레': 'Flower Cart', '은방울꽃 조명': 'Lily Lamp', '새싹 장화': 'Sprout Boots', '피크닉 돗자리': 'Picnic Blanket', '벚꽃 벽지': 'Cherry Blossoms', '꽃잎 마루': 'Petal Boards',
    },
  });
  if (P.season) P.season.GIFT.spring = 's_p_boots';
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addRoom) return;

  const W = 0xfffaf2, GOLD = 0xffdf98, GOLD2 = 0xffdf8f, MINT = 0xa6e3d2, MINT2 = 0x7fcfbb, PINK = 0xffa8c4, ROSE = 0xf2668f, BLUSH = 0xffc4d5, LAV = 0xd0c0fa, HONEY = 0xffd88e, SKY = 0x9fdcf7, LEAF = 0x72c486, LEAF2 = 0x4fa878, LILAC = 0xb99ae8, LEMON = 0xffdc4a, MARBLE = 0xf6e8ea;


  const tube = (K, pts, r, c, n, rs, closed) => K.put(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(pts.map((p) => new K.THREE.Vector3(p[0], p[1], p[2])), !!closed), Math.max(1, Math.round((n || 24) * 0.6)), r, Math.min(rs || 5, r > 0.5 ? 7 : r > 0.25 ? 5 : 4), !!closed), c);
  const lathe = (K, pts, c, x, y, z, n) => K.put(new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), Math.round((n || 32) * 0.7)), c, x, y, z);
  const dab = (K, r, c, x, y, z, sx, sy, sz) => { const o = K.put(new K.THREE.SphereGeometry(r, 6, 4), c, x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); return o; };      // 작은 꽃·잎(삼각형 절약)
  const ring = (K, R, r, c, x, y, z, rx, ry, arc) => K.put(new K.THREE.TorusGeometry(R, r, r > 0.4 ? 6 : 4, R > 3 ? 28 : 14, arc || K.TAU), c, x, y, z, rx, ry);
  const ball = (K, r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(new K.THREE.SphereGeometry(r, r > 2 ? 14 : 10, r > 2 ? 10 : 7), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
  const bloom = (K, x, y, z, r, c, mid) => { for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU + 0.3; dab(K, r * 0.56, c, x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, z, 1, 1, 0.6); } dab(K, r * 0.4, mid || GOLD2, x, y, z + r * 0.3); };
  const rosehead = (K, x, y, z, r, c, d) => {
    const n = new K.THREE.Vector3(...(d || [0, 0.6, 0.8])).normalize(), hi = c === ROSE ? 0xff93b1 : c === PINK ? 0xffcfdd : 0xffe4ea, at = (k) => [x + n.x * r * k, y + n.y * r * k, z + n.z * r * k];
    dab(K, r, c, x, y, z, 1, 0.92, 1); for (const [R, t, k, q] of [[0.72, 0.24, 0.5, hi], [0.4, 0.2, 0.82, c]]) { const p = at(k), o = K.put(new K.THREE.TorusGeometry(r * R, r * t, 3, 8), q, p[0], p[1], p[2]); o.lookAt(p[0] + n.x, p[1] + n.y, p[2] + n.z); } const e = at(0.92); dab(K, r * 0.24, hi, e[0], e[1], e[2]);
  };
  const leaf = (K, x, y, z, r, a, c) => { const o = dab(K, r, c || LEAF, x, y, z, 1.35, 0.62, 0.34); o.rotation.z = a; return o; };
  const vine = (K, pts, o) => {
    o = o || {}; const cur = new K.THREE.CatmullRomCurve3(pts.map((p) => new K.THREE.Vector3(p[0], p[1], p[2]))), n = o.n || 14;
    K.put(new K.THREE.TubeGeometry(cur, n, o.r || 0.16, 3), LEAF2);
    for (let i = 0; i <= n; i++) { const p = cur.getPoint(i / n), s = i % 2 ? 1 : -1; leaf(K, p.x + s * 0.45, p.y + 0.1, p.z + 0.15, o.s || 0.62, s * 0.6, i % 3 ? LEAF : LEAF2); if (o.f && i % (o.every || 3) === 1) bloom(K, p.x - s * 0.3, p.y, p.z + 0.4, o.fr || 0.7, o.f); }
  };
  const wisteria = (K, x, y, z, len, c, c2) => { for (let i = 0; i < 11; i++) { const u = i / 10, r = 0.78 * (1 - u * 0.66), a = i * 2.4; dab(K, r, i % 3 ? c : c2, x + Math.cos(a) * r * 0.75, y - u * len, z + Math.sin(a) * r * 0.4); } leaf(K, x - 0.8, y + 0.2, z, 0.75, 0.5); leaf(K, x + 0.8, y + 0.3, z, 0.75, -0.4, LEAF2); };
  const butterfly = (K, x, y, z, s, c, c2, a) => { for (const k of [-1, 1]) { const u = dab(K, s, c, x + k * s * 0.8, y + s * 0.4, z, 1, 0.82, 0.18); u.rotation.z = k * 0.55 + (a || 0); const d = dab(K, s * 0.66, c2, x + k * s * 0.6, y - s * 0.45, z, 1, 0.82, 0.2); d.rotation.z = -k * 0.55 + (a || 0); } dab(K, s * 0.24, 0x8a5fb0, x, y, z + 0.1, 1, 3, 1); };
  const curl = (K, x, y, z, r, k, c, th) => { const pts = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * K.TAU * 1.35, q = r * (1 - i / 26); pts.push([x + k * Math.cos(a) * q, y + Math.sin(a) * q, z]); } tube(K, pts, th || 0.17, c, 28, 4); };

  const lobe = (n, a) => Math.abs(Math.cos(n * a / 2));
  const bowl = (K, pts, n, amp, c, x, y, z) => {
    const N = n * 6, m = pts.length, e = new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), N, Math.PI), p = e.attributes.position, R = Math.max(...pts.map((q) => q[0]));
    for (let i = 0; i <= N; i++) for (let j = 0; j < m; j++) { const v = i * m + j, w = Math.max(0, pts[j][0] / R - 0.3) / 0.7, f = 1 + amp * (lobe(n, Math.PI + i / N * K.TAU) - 0.7) * w; p.setX(v, p.getX(v) * f); p.setZ(v, p.getZ(v) * f); }
    e.computeVertexNormals(); return K.put(e, c, x, y, z);
  };
  const lip = (K, R, n, amp, r, c, x, y, z) => { const q = []; for (let i = 0; i < n * 6; i++) { const a = i / n / 6 * K.TAU, f = R * (1 + amp * (lobe(n, a) - 0.7)); q.push(new K.THREE.Vector3(Math.sin(a) * f, 0, Math.cos(a) * f)); } return K.put(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(q, true), n * 6, r, 4, true), c, x, y, z); };
  const chip = (K, r, c, x, y, z, ry) => { const e = new K.THREE.ExtrudeGeometry(K.heartS(r), { depth: 0.12, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 1, curveSegments: 5 }); return K.put(e, c, x, y, z, 0, ry || 0); };
  const fall = (K, a, wide, r0, y0, r1, y1, c) => K.put(new K.THREE.LatheGeometry([[r0, y0], [r0 + (r1 - r0) * 0.45, y0 + 0.12], [r0 + (r1 - r0) * 0.8, y0 - (y0 - y1) * 0.22], [r1, y1]].map((p) => new K.THREE.Vector2(p[0], p[1])), 4, a - wide / 2, wide), c);

  const MAKE = {
    gl_fountain(K) {
      const { vi, gl, au, TAU } = K, m = gl(MARBLE), g = au(GOLD), at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
      bowl(K, [[0, 0], [10.9, 0], [11.2, 0.5], [10.2, 1.2], [9.7, 2.2], [10.1, 3.2], [11, 3.8], [11.1, 4.4], [10.5, 4.7], [8.9, 4.5], [8.5, 3], [0, 3]], 16, 0.035, m, 0, 0, 0);
      lip(K, 11.05, 16, 0.035, 0.16, g, 0, 4.32, 0); lip(K, 10.4, 16, 0.035, 0.16, g, 0, 1.15, 0);
      for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU, p = at(a, 10); dab(K, 0.42, g, p[0], 3.3, p[1]); const q = at(i / 16 * TAU, 9.95); chip(K, 0.72, i % 2 ? gl(0x8fdcca) : gl(PINK), q[0], 2.3, q[1], i / 16 * TAU); }
      K.put(new K.THREE.CircleGeometry(8.8, 40), 0x5fc3ea, 0, 3.8, 0, -K.HP); K.put(new K.THREE.CircleGeometry(8.8, 40), vi(0xa8e6ff), 0, 4.4, 0, -K.HP);
      for (const [r, t] of [[7.9, 0.1], [6.7, 0.07], [3.1, 0.08]]) ring(K, r, t, [0xe9faff], 0, 4.45, 0, K.HP);
      for (const [a, r, c] of [[0.62, 6.4, PINK], [-0.75, 6.2, W], [2.3, 6.2, PINK], [-2.2, 6.4, PINK]]) {      // 연꽃
        const p = at(a, r); for (const [dx, dz] of [[1.1, 0.5], [-0.9, 0.7]]) K.CY(0.95, 0.95, 0.1, LEAF, p[0] + dx, 4.45, p[1] + dz, 0, 0, 10);
        for (let j = 0; j < 7; j++) { const b = j / 7 * TAU, o = dab(K, 0.62, c, p[0] + Math.sin(b) * 0.55, 5, p[1] + Math.cos(b) * 0.55, 0.55, 1, 0.35); o.rotation.set(0.6, b, 0, 'YXZ'); } dab(K, 0.36, GOLD2, p[0], 5.1, p[1]);
      }
      lathe(K, [[3, 3.2], [2.5, 4.6], [1.5, 5.4], [1.1, 6.6], [1.7, 8.2], [1.9, 9], [1.1, 10], [1.7, 10.8]], m, 0, 0, 0, 24); ring(K, 1.95, 0.2, g, 0, 8.8, 0, K.HP); ring(K, 2.5, 0.2, g, 0, 4.8, 0, K.HP);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, p = at(a, 1.7), o = dab(K, 1, g, p[0], 10.2, p[1], 0.5, 1.1, 0.3); o.rotation.set(0.55, a, 0, 'YXZ'); }      // 금빛 잎받침
      bowl(K, [[0, 10.4], [2.2, 10.6], [5, 11.4], [6.9, 12.7], [7.3, 13.3], [6.8, 13.5], [5.7, 12.7], [0, 12.4]], 8, 0.09, m, 0, 0, 0);
      lip(K, 7.25, 8, 0.09, 0.17, g, 0, 13.4, 0); K.put(new K.THREE.CircleGeometry(6.4, 36), 0x7fd0f0, 0, 12.9, 0, -K.HP); K.put(new K.THREE.CircleGeometry(6.4, 36), vi(0xa8e6ff), 0, 13.05, 0, -K.HP); ring(K, 4.9, 0.07, [0xe9faff], 0, 13.1, 0, K.HP);
      lathe(K, [[1.5, 12.4], [0.8, 14.4], [1, 16], [1.4, 17.2], [0.7, 18.8], [1.2, 19.6]], m, 0, 0, 0, 20); ring(K, 1.42, 0.17, g, 0, 17.1, 0, K.HP);
      bowl(K, [[0, 19.2], [1.6, 19.4], [3.5, 20.3], [4.6, 21.5], [4.8, 21.9], [4.4, 22], [3.4, 21.2], [0, 21]], 8, 0.09, m, 0, 0, 0);
      lip(K, 4.75, 8, 0.09, 0.15, g, 0, 21.95, 0); K.put(new K.THREE.CircleGeometry(4, 28), 0x7fd0f0, 0, 21.45, 0, -K.HP); K.put(new K.THREE.CircleGeometry(4, 28), vi(0xa8e6ff), 0, 21.6, 0, -K.HP);
      lathe(K, [[1.2, 21], [0.6, 22.4], [0.95, 23.8], [1.25, 24.6], [0.5, 25.3], [0, 25.4]], m, 0, 0, 0, 18); ring(K, 1.2, 0.15, g, 0, 24.6, 0, K.HP); ring(K, 0.66, 0.14, g, 0, 22.3, 0, K.HP); K.puff(K.heartS(1.45), 0.35, 0.5, gl(ROSE), 0, 27.2, 0);
      for (let i = 0; i < 8; i++) {      // 물의 막과 하얀 물살
        const a = i / 8 * TAU; fall(K, a, 0.5, 4.8, 22, 5.5, 13, vi(0x9fe2ff)); fall(K, a, 0.52, 7.35, 13.5, 8.1, 4.5, vi(0x9fe2ff)); fall(K, a, 0.3, 7.4, 13.5, 8.15, 4.5, vi(0xdaf6ff));
        for (const k of [-0.13, 0.12]) { const p = at(a + k, 7.95), q = at(a + k, 5.4); K.CY(0.05, 0.05, 6.6 - Math.abs(k * 8), [0xf2fcff], p[0], 4.8, p[1], 0, 0, 4); K.CY(0.04, 0.04, 5.6, [0xf2fcff], q[0], 13.6, q[1], 0, 0, 4); }
        const u = at(a, 8.2), v = at(a + 0.39, 1); dab(K, 0.5, [0xf2fcff], u[0], 4.5, u[1], 1, 0.35, 1);
        tube(K, [[v[0] * 0.4, 24.6, v[1] * 0.4], [v[0] * 1.5, 26, v[1] * 1.5], [v[0] * 2.7, 24.6, v[1] * 2.7], [v[0] * 3.2, 21.7, v[1] * 3.2]], 0.13, vi(0xc4eeff), 14, 4);
      }
    },
    gl_swing(K) {
      const { gl, au, B, CY} = K;
      B(16, 0.8, 8.6, 0.35, gl(W), 0, 0, 0);
      for (const z of [-2.6, 2.6]) { tube(K, [[-7.4, 0.5, z], [-7.4, 11, z], [-6.6, 18, z], [-3.8, 21.6, z], [0, 22.8, z], [3.8, 21.6, z], [6.6, 18, z], [7.4, 11, z], [7.4, 0.5, z]], 0.34, W, 44, 6); }
      for (let y = 4; y < 20; y += 3.6) for (const k of [-1, 1]) CY(0.18, 0.18, 5.2, W, k * (y > 16 ? 6.8 : 7.4), y, 0, K.HP, 0, 6);
      CY(0.3, 0.3, 13.6, gl(HONEY), 0, 18.4, 0, 0, K.HP, 8); for (const x of [-6.1, 6.1]) ring(K, 0.42, 0.16, gl(HONEY), x, 18.4, 0, 0, K.HP);      // 줄을 매단 가로대
      K.move('seat');      // 줄과 의자는 함께 흔들린다(room_use.js)
      for (const x of [-6.1, 6.1]) for (const z of [-2, 2]) tube(K, [[x, 4.6, z], [x, 18.4, z * 0.06]], 0.14, gl(HONEY), 2, 5);
      B(13, 1.2, 6, 0.5, gl(W), 0, 3.6, 0); B(12, 1.5, 5.2, 0.7, PINK, 0, 4.5, 0.2);
      for (let i = -2; i <= 2; i++) K.puff(K.heartS(1.5), 0.3, 0.8, i % 2 ? MINT : BLUSH, i * 2.5, 8.2, -2.3);
      B(13, 0.6, 0.6, 0.25, au(GOLD), 0, 10, -2.8); K.move();
      vine(K, [[-7.5, 2, 3], [-7.8, 10, 3], [-6.6, 18, 3.1], [-3, 22.6, 3], [2, 23.2, 3], [6.4, 19, 3.1], [7.8, 12, 3]], { n: 30, f: PINK, fr: 0.95, every: 3, s: 0.8 });
      for (const [x, y, c] of [[-5.6, 21, ROSE], [-1, 23.3, W], [4.6, 21.8, ROSE], [-7.8, 15, W], [1.8, 23.2, PINK]]) bloom(K, x, y, 3.6, 1.15, c);
      wisteria(K, -3.6, 20.6, 2.6, 3.6, LILAC, 0xd6c2f6); wisteria(K, 5.2, 18.8, 2.6, 3, LILAC, 0xd6c2f6);
    },
    gl_sofa(K) {
      const { B, CY, C } = K, R = 0xf6dcb0, R2 = 0xe6bd86;
      for (const x of [-8.6, 8.6]) for (const z of [-2.8, 2.8]) CY(0.55, 0.4, 2, R2, x, 0, z, 0, 0, 10);
      B(19.4, 2, 7.8, 0.9, R, 0, 1.6, 0);
      for (let x = -8.6; x <= 8.7; x += 1.23) tube(K, [[x, 1.8, 3.95], [x + 0.6, 3.4, 3.95]], 0.14, R2, 2, 4);
      const back = []; for (let i = 0; i <= 16; i++) { const u = i / 16, x = -9.4 + u * 18.8; back.push([x, 9.4 + Math.sin(u * Math.PI) * 3.2 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.9, -3.4]); }
      tube(K, [[-9.4, 2.6, -3.4]].concat(back, [[9.4, 2.6, -3.4]]), 0.55, R, 60, 7);
      for (let i = 1; i < 16; i++) tube(K, [[back[i][0], 3.4, -3.4], [back[i][0], back[i][1], -3.4]], 0.2, i % 2 ? R2 : R, 2, 5);
      for (const y of [6.4, 8.4]) tube(K, [[-9.4, y, -3.4], [9.4, y, -3.4]], 0.2, R2, 2, 5);
      for (const k of [-1, 1]) { tube(K, [[k * 9.4, 7, -3.4], [k * 10, 7.4, 0], [k * 10, 6.8, 2.8], [k * 9.4, 5.4, 3.8], [k * 9.2, 2.4, 3.4]], 0.65, R, 24, 7); for (const z of [-1.6, 0.4, 2.4]) CY(0.2, 0.2, 4, R2, k * 9.7, 3, z, 0, 0, 6); curl(K, k * 8.6, 5.2, 3.7, 1.1, k, R2, 0.2); }
      for (const k of [-1, 1]) { B(8.6, 1.7, 6.2, 0.8, MINT, k * 4.35, 3.3, 0.4); K.puff(K.heartS(1.9), 0.5, 1, k < 0 ? PINK : BLUSH, k * 6.2, 7, -2); }
      for (let i = -3; i <= 3; i++) if (i) dab(K, 0.3, W, i * 2.4, 4.4, 3.5, 1, 1, 0.5);
      bloom(K, 0, 11.6, -2.8, 1.6, ROSE); leaf(K, -2, 11.3, -3, 1.1, 0.3); leaf(K, 2, 11.3, -3, 1.1, -0.3);
    },
    gl_swan(K) {
      const { gl, au, TAU } = K, w = gl(W), w2 = gl(0xffe6ee), g = au(GOLD); K.move('swan');      // 통째로 흔들린다
      const b = lathe(K, [[0, 0], [3.4, 0], [4.6, 0.7], [5.5, 2.4], [5.7, 3.7], [5.2, 4.2], [4.6, 3.6], [0, 3.4]], w, 0, 0, 0, 36); b.scale.set(1.28, 1, 0.92);
      const r = ring(K, 5.5, 0.17, g, 0, 4.05, 0, K.HP); r.scale.set(1.28, 0.92, 1);
      const c = ball(K, 4.6, PINK, 0.2, 3.5, 0, 1.2, 0.3, 0.86); c.scale.set(1.2, 0.28, 0.86);
      const plume = (x, y, z, l, a, wd, col) => { const o = dab(K, l, col, x, y, z, wd, 1, 0.3); o.rotation.z = a; return o; };
      for (let i = 0; i < 7; i++) { const u = i / 6, a = 1.15 - u * 1.25; plume(3.6 - u * 8.2, 5.2 + Math.sin(u * 2.6) * 3.4, -4.3 - u * 0.2, 3.4 - Math.abs(u - 0.55) * 1.6, a, 0.42, w); plume(3.2 - u * 7, 4.5 + Math.sin(u * 2.6) * 1.9, -3.9, 2.3, a, 0.42, w2); }      // 뒤 날개(등받이)
      for (let i = 0; i < 6; i++) { const u = i / 5; plume(3.4 - u * 7.6, 2.7 + Math.sin(u * 2) * 0.9, 4.7 + Math.sin(u * 3.1) * 0.5, 1.9 - u * 0.25, 1.35 - u * 0.4, 0.5, i % 2 ? w2 : w); }      // 앞 날개
      for (let i = 0; i < 4; i++) plume(-6.8 - i * 0.35, 4.2 + i * 1.1, (i - 1.5) * 0.7, 1.9, 0.9 - i * 0.18, 0.5, i % 2 ? w2 : w);      // 꼬리
      tube(K, [[5.4, 2.4, 0], [7.4, 4.2, 0], [7.9, 6.8, 0], [6.7, 9.2, 0], [6.2, 11.4, 0], [7.3, 13.2, 0], [8.4, 13.2, 0]], 1.05, w, 40, 9); ball(K, 1.55, w, 8.3, 13, 0, 1.12, 0.95, 0.95);
      const n = K.put(new K.THREE.ConeGeometry(0.68, 2, 10), 0xffa94d, 10.4, 12.4, 0, 0, 0, -K.HP - 0.35); n.scale.z = 0.8; for (const k of [-1, 1]) { dab(K, 0.24, 0x3a2450, 8.9, 13.4, k * 1.24); dab(K, 0.4, PINK, 8.5, 12.7, k * 1.3, 1, 0.7, 0.3); }
      lathe(K, [[0.75, 0], [0.95, 0.3], [0.8, 0.4], [0, 0.4]], g, 8, 14.3, 0, 12); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; K.put(new K.THREE.ConeGeometry(0.26, 0.9, 5), g, 8 + Math.sin(a) * 0.72, 15, Math.cos(a) * 0.72); }      // 작은 금관
      ring(K, 1.2, 0.24, gl(ROSE), 7.7, 5.4, 0, K.HP - 0.25, 0.1); bloom(K, 7.4, 4.9, 1.5, 0.95, ROSE);
    },
    gl_tea(K) {
      const { gl, au, CY, TAU } = K;
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, s = Math.sin(a), c = Math.cos(a); tube(K, [[s * 4.2, 0.3, c * 4.2], [s * 2, 1.6, c * 2], [s * 0.7, 3.8, c * 0.7], [s * 1.6, 6, c * 1.6], [s * 3.8, 6.7, c * 3.8]], 0.36, W, 20, 6); dab(K, 0.55, au(GOLD), s * 4.3, 0.55, c * 4.3); }
      ring(K, 1.7, 0.22, au(GOLD), 0, 2.4, 0, K.HP); CY(6.2, 6.2, 0.6, gl(W), 0, 6.6, 0, 0, 0, 36); ring(K, 6.2, 0.25, au(GOLD), 0, 7, 0, K.HP);
      CY(3.6, 3.6, 0.1, BLUSH, 0, 7.14, 0, 0, 0, 28);
      for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; dab(K, 0.75, i % 2 ? W : MINT, Math.sin(a) * 6.15, 6.35, Math.cos(a) * 6.15, 1, 0.75, 1); }
    },
    gl_tray(K) {
      const { gl, au, CY, TAU } = K;
      CY(3, 3.8, 1, au(GOLD), 0, 0, 0); CY(0.42, 0.42, 24, gl(HONEY), 0, 0.8, -0.8, 0, 0, 10); for (const y of [7.8, 16.2, 24]) ball(K, 0.75, au(GOLD), 0, y, -0.8, 1, 0.8, 1);
      [[8, 3.6, MINT], [6.6, 12, BLUSH], [5, 20.4, LAV]].forEach(([R, y, c], j) => {
        CY(R, R - 0.9, 0.8, gl(W), 0, y - 0.4, 0, 0, 0, 34); CY(R - 1, R - 1, 0.1, gl(c), 0, y + 0.38, 0, 0, 0, 30); ring(K, R, 0.22, au(GOLD), 0, y + 0.55, 0, K.HP);
        const n = 16 - j * 2; for (let i = 0; i < n; i++) { const a = i / n * TAU; dab(K, R * 0.16, c, Math.sin(a) * (R - 0.2), y - 0.35, Math.cos(a) * (R - 0.2), 1, 0.85, 1); dab(K, 0.25, au(GOLD), Math.sin(a) * (R - 0.2), y - 1.2, Math.cos(a) * (R - 0.2)); }
      });
      K.puff(K.heartS(1.5), 0.3, 0.45, gl(ROSE), 0, 26.4, -0.8); bloom(K, 0, 2, 3.4, 0.9, PINK);
    },
    gl_cage(K) {
      const { gl, au, CY, TAU } = K, g = au(GOLD), R = 8.6;
      CY(R + 0.6, R + 1.2, 1.4, gl(W), 0, 0.8, 0, 0, 0, 32); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; ball(K, 1.1, g, Math.sin(a) * 8, 0.8, Math.cos(a) * 8, 1, 0.8, 1); }
      for (const y of [2.2, 11.4, 20.6]) { CY(R - 0.3, R - 0.3, 0.7, gl(y > 15 ? LAV : y > 8 ? BLUSH : MINT), 0, y, 0, 0, 0, 32); ring(K, R - 0.2, 0.26, g, 0, y + 0.4, 0, K.HP); ring(K, R - 1.7, 0.07, g, 0, y + 0.72, 0, K.HP); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; dab(K, 0.72, W, Math.sin(a) * (R - 0.3), y + 0.05, Math.cos(a) * (R - 0.3), 1, 0.8, 1); } }
      const bar = (a, th) => { const s = Math.sin(a), c = Math.cos(a), p = (q, y) => [s * R * q, y, c * R * q]; tube(K, [p(1, 2), p(1, 12), p(1, 25), p(0.86, 29), p(0.52, 32), p(0.06, 33.6)], th, gl(HONEY), 26, 5); };
      for (let i = 4; i <= 12; i++) bar(i / 16 * TAU, 0.2);      // 뒤와 옆만 창살
      for (const a of [-1.15, 1.15]) bar(a, 0.34);
      ring(K, R, 0.34, g, 0, 27.4, 0, K.HP); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; dab(K, 0.62, i % 2 ? gl(PINK) : gl(W), Math.sin(a) * R, 26.6, Math.cos(a) * R); }
      CY(1.1, 1.4, 0.8, g, 0, 33.3, 0); ring(K, 1.4, 0.3, g, 0, 35.3, 0);
      vine(K, [[-7.6, 24, 4.6], [-6.4, 29, 4.4], [-2, 32.4, 3.4], [2.4, 32, 3.6], [6.8, 28.4, 4.4], [7.8, 22, 4.4], [8, 16, 3.6]], { n: 24, f: PINK, fr: 0.85 });
      bloom(K, -5.6, 30, 5, 1.3, ROSE); bloom(K, -3.6, 31.6, 4.4, 0.9, W); K.puff(K.heartS(1.1), 0.2, 0.3, gl(ROSE), 0, 27.4, R + 0.3);
    },
    gl_stairs(K) {
      const { gl, au, E, HP } = K, g = au(GOLD), cs = [ROSE, W, PINK];
      const bow = (w, d, b) => { const q = new K.THREE.Shape(); q.moveTo(-w / 2, -d / 2); q.lineTo(w / 2, -d / 2); q.lineTo(w / 2, d / 2 - b); q.quadraticCurveTo(0, d / 2 + b, -w / 2, d / 2 - b); q.closePath(); return q; };
      [[2.7, 4.6, MINT, 22], [6, 0, BLUSH, 21], [9.3, -4.6, LAV, 20]].forEach(([h, z, c, w], j) => {
        E(bow(w - 1, 5.2, 1.2), h - 0.6, 0.12, gl(W), 0, (h - 0.6) / 2, z, HP); E(bow(w, 5.6, 1.3), 0.4, 0.2, gl(c), 0, h - 0.4, z, HP); E(bow(w - 1.8, 4.2, 1.15), 0.06, 0.04, gl(0xfffdf8), 0, h - 0.03, z, HP); E(bow(w - 2.3, 3.7, 1.1), 0.06, 0.04, gl(c), 0, h, z, HP);
        const at = (x) => z + 2.82 - Math.pow(x / (w / 2), 2) * 1.3, q = []; for (let i = 0; i <= 14; i++) { const x = (i / 14 - 0.5) * w; q.push([x, h - 0.4, at(x) + 0.36]); } tube(K, q, 0.13, g, 26, 4);
        const y = h - 0.95; for (let s = 0; s < 4; s++) { const x0 = (s / 4 - 0.5) * (w - 1.6), x1 = ((s + 1) / 4 - 0.5) * (w - 1.6), mx = (x0 + x1) / 2; for (let i = 1; i < 7; i++) { const u = i / 7, x = x0 + (x1 - x0) * u; dab(K, 0.5, i % 2 ? LEAF : LEAF2, x, y - Math.sin(u * Math.PI) * 0.75, at(x) - 0.05, 1, 0.7, 0.6); } bloom(K, mx, y - 0.75, at(mx) + 0.2, 0.62, cs[(s + j) % 3]); if (s) rosehead(K, x0, y + 0.05, at(x0) + 0.1, 0.5, j === 1 ? W : ROSE); }
      });
      for (const k of [-1, 1]) {      // 뒤쪽 끝의 기둥
        lathe(K, [[0, 0], [0.8, 0], [0.55, 0.6], [0.5, 12], [0.8, 12.4], [0, 12.6]], gl(W), k * 10.3, 0, -6.4, 12); dab(K, 0.75, g, k * 10.3, 13.1, -6.4);
      }
      for (let i = 0; i < 14; i++) { const x = -9 + i * 1.385; dab(K, 1.3, i % 2 ? LEAF : LEAF2, x, 10.2 + (i % 3) * 0.3, -6.8, 1, 0.9, 0.6); if (i % 2) rosehead(K, x, 11.5 + (i % 3) * 0.3, -6.5, 0.9, cs[(i >> 1) % 3]); }
      tube(K, [[-10.3, 12.6, -6.6], [-5, 11.8, -6.9], [0, 13.6, -7], [5, 11.8, -6.9], [10.3, 12.6, -6.6]], 0.22, g, 30, 5); K.puff(K.heartS(0.95), 0.2, 0.3, gl(ROSE), 0, 14.2, -6.8);
    },
    gl_vshelf(K) {
      const { gl, au, B } = K, g = au(GOLD);
      for (const [y, c] of [[1.6, MINT], [11, BLUSH]]) {
        B(12.4, 0.8, 5, 0.35, gl(W), 0, y - 0.35, 2.5); B(11.8, 0.24, 4.6, 0.1, gl(c), 0, y + 0.36, 2.5); B(12.5, 0.26, 0.26, 0.12, g, 0, y - 0.05, 5);
        for (const k of [-1, 1]) { curl(K, k * 4.2, y - 1.5, 0.5, 1.15, k, g, 0.19); tube(K, [[k * 5.2, y - 3, 0.3], [k * 5.2, y - 1.2, 1], [k * 5.2, y - 0.3, 3.8]], 0.2, g, 10, 5); }
        for (let i = 0; i < 7; i++) dab(K, 0.75, i % 2 ? W : c, -5.4 + i * 1.8, y - 0.45, 4.75, 1, 0.8, 0.5);
      }
      tube(K, [[-6.1, -1, 0.4], [-6.1, 13, 0.4], [-4.9, 18.2, 0.4], [0, 20.6, 0.4], [4.9, 18.2, 0.4], [6.1, 13, 0.4], [6.1, -1, 0.4]], 0.32, W, 50, 5);
      for (const [x, y] of [[-3.4, 19.2], [0, 20.4], [3.4, 19.2]]) tube(K, [[x, 11.6, 0.35], [x, y, 0.35]], 0.13, W, 1, 4);
      vine(K, [[-6.3, -1.4, 0.8], [-6.4, 6, 0.8], [-6.2, 13, 0.8], [-4.7, 18.4, 0.8], [0, 20.8, 0.8], [4.7, 18.4, 0.8], [6.2, 13, 0.8], [6.4, 8, 0.8]], { n: 28, f: PINK, fr: 0.85 });
      wisteria(K, 5.8, 8.6, 1.4, 4.4, LILAC, 0xd6c2f6); bloom(K, 0, 20.6, 1.5, 1.35, ROSE); bloom(K, -1.9, 20.2, 1.3, 0.85, W); bloom(K, 1.9, 20.2, 1.3, 0.85, W);
    },
    gl_honey(K) {
      const { gl, au, B, TAU } = K, R = 5.6, h = R * 0.866;
      [[4.3, h, MINT], [-4.3, h * 2, BLUSH], [4.3, h * 3, LAV]].forEach(([x, y, c], j) => {
        const pts = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i / 6 * TAU) * R, Math.sin(i / 6 * TAU) * R]), s = K.poly(pts), hole = new K.THREE.Path(); pts.forEach((p, i) => { if (i) hole.lineTo(p[0] * 0.87, p[1] * 0.87); else hole.moveTo(p[0] * 0.87, p[1] * 0.87); }); s.holes.push(hole);
        K.E(s, 4.4, 0.18, gl(W), x, y + 0.2, 2.4);
        K.put(new K.THREE.CircleGeometry(R * 0.9, 6), gl(c), x, y + 0.2, 0.9);
        for (let i = 0; i < 6; i++) { const a = pts[i], b = pts[(i + 1) % 6]; tube(K, [[x + a[0], y + 0.2 + a[1], 4.75], [x + b[0], y + 0.2 + b[1], 4.75]], 0.2, au(GOLD), 1, 5); dab(K, 0.3, au(GOLD), x + a[0], y + 0.2 + a[1], 4.75); }
        for (let i = 0; i < 4; i++) bloom(K, x - 2.6 + i * 1.7, y + 2 + (i % 2) * 1.2, 1.05, 0.55, j ? W : PINK);
      });
      butterfly(K, -5, h * 3 + 2.7, 1, 1.3, SKY, LILAC, 0.2); bloom(K, -8.6, h * 2 + 4.4, 4.6, 1.2, ROSE); leaf(K, -7, h * 2 + 5, 4.4, 1, 0.3); bloom(K, 9, h * 3 + 3.6, 4.6, 1, W); vine(K, [[9.4, h * 3, 3.4], [9.9, h * 2, 3.6], [9.2, h, 3]], { n: 9, f: PINK, fr: 0.6 });
    },
    gl_bench(K) {
      const { gl, au, B, CY } = K;
      for (const x of [-8, 8]) for (const z of [-2.8, 2.8]) { CY(0.45, 0.36, 11, W, x, 0, z, 0, 0, 10); dab(K, 0.55, au(GOLD), x, 0.5, z); }
      B(17.6, 0.9, 7, 0.4, gl(W), 0, 1.8, 0); B(17.8, 1, 7.2, 0.4, gl(MINT), 0, 10.4, 0); B(17.8, 0.3, 0.3, 0.14, au(GOLD), 0, 10.7, 3.65);
      for (const k of [-1, 1]) { curl(K, k * 6.4, 8.6, 2.9, 1.5, -k, au(GOLD), 0.2); }
      [[-5.4, PINK, ROSE], [-1.8, MINT, LILAC], [1.8, PINK, GOLD2], [5.4, MINT, ROSE]].forEach(([x, c, f]) => { lathe(K, [[0, 0], [0.8, 0], [1.1, 1.5], [1.25, 1.8], [0, 1.8]], gl(c), x, 2.7, -2.2, 12); for (const k of [-1, 0, 1]) leaf(K, x + k * 0.7, 5, -2.2, 0.75, 1.57 - k * 0.6, k ? LEAF : LEAF2); bloom(K, x, 5.9, -1.8, 0.7, f); });
      tube(K, [[-8, 11, -2.8], [-8, 15, -2.8], [-4, 17.4, -2.8], [0, 18.4, -2.8], [4, 17.4, -2.8], [8, 15, -2.8], [8, 11, -2.8]], 0.32, W, 36, 6);
      for (let x = -5.4; x <= 5.5; x += 2.7) tube(K, [[x, 11, -2.8], [x, 17.2 - Math.abs(x) * 0.12, -2.8]], 0.16, W, 2, 5);
      for (const [x, y, c] of [[-4.6, 16.4, PINK], [0, 18, ROSE], [4.8, 16.2, W]]) { bloom(K, x, y, -2.3, 1.2, c); leaf(K, x - 1.5, y - 0.3, -2.5, 0.8, 0.4); leaf(K, x + 1.5, y - 0.3, -2.5, 0.8, -0.4); }
    },
    gl_rose(K) {
      const { gl, au, TAU } = K;
      lathe(K, [[0, 0], [2.6, 0], [2.4, 0.8], [3.6, 3.4], [4.2, 5], [4.6, 5.3], [4.2, 5.8], [0, 5.6]], gl(W), 0, 0, 0, 24); ring(K, 4.45, 0.24, au(GOLD), 0, 5.4, 0, K.HP); ring(K, 3.4, 0.18, au(GOLD), 0, 2.9, 0, K.HP);
      for (const [x, y, z, r] of [[0, 9.6, 0, 4.4], [-2.6, 7.6, 1, 2.8], [2.7, 7.8, 0.8, 2.8], [0, 13, -0.4, 2.8]]) ball(K, r, LEAF2, x, y, z, 1, 0.9, 0.95);
      for (let i = 0; i < 20; i++) { const u = (i + 0.5) / 20, y = 1 - u * 1.6, a = i * 2.4, q = Math.sqrt(1 - y * y) * 4.7; rosehead(K, Math.sin(a) * q, 9.8 + y * 5.2, Math.cos(a) * q * 0.9, 1.15, [ROSE, PINK, ROSE, W][i % 4], [Math.sin(a) * q, y * 5 + 1.5, Math.cos(a) * q + 1]); leaf(K, Math.sin(a + 1.2) * q, 9.2 + y * 4.6, Math.cos(a + 1.2) * q * 0.95, 0.9, i % 2 ? 0.5 : -0.5); }
    },
    gl_lemon(K) {
      const { gl, au, B, CY} = K;
      for (const x of [-2.6, 2.6]) for (const z of [-2.6, 2.6]) { dab(K, 0.6, au(GOLD), x, 0.5, z); CY(0.35, 0.35, 5.6, gl(HONEY), x, 0.6, z, 0, 0, 8); dab(K, 0.55, au(GOLD), x, 6.4, z); }
      B(5.4, 4.8, 5.4, 0.5, gl(W), 0, 1, 0); B(3.6, 3, 0.3, 0.14, gl(SKY), 0, 1.9, 2.68); bloom(K, 0, 3.4, 2.9, 0.9, W);
      tube(K, [[0, 5.6, 0], [-0.5, 9, 0], [0.4, 12, 0], [0, 15, 0]], 0.6, 0xb98255, 16, 8);
      ball(K, 5, LEAF, 0, 17.6, 0, 1, 0.95, 0.95); ball(K, 3.2, LEAF2, -3, 15.6, 0.4); ball(K, 3.2, LEAF2, 3.1, 16, 0.2); ball(K, 3, LEAF, 0.4, 21, -0.2);
      for (let i = 0; i < 24; i++) { const y = 1 - (i + 0.5) / 24 * 1.7, a = i * 2.4, q = Math.sqrt(1 - y * y) * 5.6; leaf(K, Math.sin(a) * q, 17.8 + y * 5.4, Math.cos(a) * q * 0.92, 1.15, a, i % 2 ? LEAF : 0x93d69a); }
      for (let i = 0; i < 11; i++) { const y = 0.75 - i / 11 * 1.4, a = i * 2.4 + 0.7, q = Math.sqrt(1 - y * y) * 5.7; const o = dab(K, 1.05, gl(LEMON), Math.sin(a) * q, 17.6 + y * 5.2, Math.cos(a) * q, 0.9, 1.15, 0.9); o.rotation.z = 0.3; }
      for (const [x, y, z] of [[-2, 20.6, 4], [3.4, 18.2, 4], [-3.6, 16, 3.8]]) bloom(K, x, y, z, 0.8, W);
    },
    gl_butterfly(K) {
      const { au, gl, CY } = K, g = au(GOLD);
      CY(2.6, 3.2, 0.9, gl(W), 0, 0, 0); CY(0.34, 0.34, 17, gl(HONEY), -1.6, 0.8, 0, 0, 0, 8);
      tube(K, [[-1.6, 17.6, 0], [-1, 21.4, 0], [2, 23, 0], [5, 22, 0], [5.6, 19.8, 0], [4.4, 19, 0]], 0.3, gl(HONEY), 30, 6); curl(K, -2.8, 14, 0, 1.2, -1, g);
      [[1, 22.6, 14.6, PINK, ROSE], [3.6, 22.8, 18, LILAC, PINK], [5.5, 21, 12.4, SKY, MINT]].forEach(([x, y0, y, c, c2], i) => { tube(K, [[x, y0, 0], [x, y, 0]], 0.07, g, 1, 4); butterfly(K, x, y, 0, 1.7, c, c2, (i - 1) * 0.3); dab(K, 0.3, g, x, y - 2.2, 0); });
      butterfly(K, -2.6, 9, 0.6, 1.2, GOLD2, PINK, 0.5); bloom(K, 1.2, 1.4, 2.2, 0.9, PINK); bloom(K, -1, 1.5, 2.6, 0.7, W);
    },
    gl_lantern(K) {
      const { au, gl, vi, CY } = K, g = au(GOLD);
      CY(1.9, 2.6, 1.2, gl(W), 0, 0, 0); CY(0.45, 0.65, 17, W, 0, 1, 0, 0, 0, 10); ring(K, 0.8, 0.25, g, 0, 3, 0, K.HP);
      CY(2.4, 1.2, 0.7, g, 0, 17.6, 0); CY(2.9, 2.3, 5, vi(0xfff1c4), 0, 18.3, 0, 0, 0, 6); dab(K, 1.5, [0xffe3a0], 0, 20.4, 0, 1, 1.25, 1);
      for (let i = 0; i < 6; i++) { const a = i / 6 * K.TAU + K.HP, c = Math.cos(a), s = Math.sin(a); tube(K, [[c * 2.35, 18.3, s * 2.35], [c * 2.95, 23.3, s * 2.95]], 0.17, gl(HONEY), 1, 4); }
      K.N(3.7, 2.6, gl(MINT), 0, 23.3, 0, 0, 0, 6); dab(K, 0.7, g, 0, 26.4, 0);
      vine(K, [[1, 2, 0.4], [-0.9, 6, 0.5], [0.9, 10, 0.5], [-0.9, 14, 0.5], [0.6, 17, 0.8]], { n: 14, f: PINK, fr: 0.75 });
    },
    gl_can(K) {
      const { gl, au, CY } = K, m = gl(PINK);
      lathe(K, [[0, 0], [2, 0], [2.3, 0.5], [2.1, 3.6], [1.7, 3.9], [0, 3.9]], m, 0, 0, 0, 22);
      tube(K, [[1.8, 0.9, 0], [3.4, 2.4, 0], [4.4, 4.2, 0]], 0.42, m, 14, 8); CY(0.85, 0.4, 0.8, au(GOLD), 4.6, 4, 0, 0, -0.7, 12);
      tube(K, [[-1.9, 3.2, 0], [-3.6, 3, 0], [-3.5, 1.4, 0], [-2, 0.9, 0]], 0.34, au(GOLD), 20, 6); tube(K, [[-1.4, 3.8, 0], [-0.6, 5.4, 0], [1, 5.2, 0], [1.4, 3.8, 0]], 0.3, au(GOLD), 20, 6);
      ring(K, 2.2, 0.16, au(GOLD), 0, 0.6, 0, K.HP); bloom(K, 0, 2.1, 2.3, 0.9, W);
    },
    gl_pot(K) {
      const { gl, au, TAU } = K;
      bowl(K, [[0, 0], [1.5, 0], [1.5, 0.3], [2.1, 2.2], [2.5, 2.7], [2.2, 3], [0, 2.8]], 10, 0.05, gl(W), 0, 0, 0); ring(K, 2.3, 0.13, au(GOLD), 0, 2.85, 0, K.HP);
      for (let i = 0; i < 7; i++) leaf(K, Math.sin(i * 0.9) * 2.5, 3.3, Math.cos(i * 0.9) * 2.4, 1, i * 0.9, i % 2 ? LEAF : LEAF2);
      dab(K, 2.2, LEAF2, 0, 3.4, 0, 1, 0.55, 1); dab(K, 2.1, 0x9ccdf4, 0, 4.9, 0, 1, 0.85, 1); for (let i = 0; i < 22; i++) { const y = 1 - (i + 0.5) / 22 * 1.5, a = i * 2.4, q = Math.sqrt(1 - y * y) * 2.35; dab(K, 0.72, [0xa9d8fb, 0xc3b2f4, 0xd6ecff, 0xf3c6e4][i % 4], Math.sin(a) * q, 4.9 + y * 2, Math.cos(a) * q, 1, 0.85, 1); }
    },
    gl_teaset(K) {
      const { gl, au, CY } = K, g = au(GOLD), w = gl(W);
      CY(3.9, 3.6, 0.3, gl(MINT), 0, 0, 0, 0, 0, 28); ring(K, 3.85, 0.14, g, 0, 0.32, 0, K.HP);
      lathe(K, [[0, 0], [0.9, 0], [1.6, 0.8], [1.75, 1.6], [1.3, 2.5], [0.8, 2.8], [0, 2.8]], w, -0.6, 0.35, -0.7, 20); lathe(K, [[0.95, 0], [0.7, 0.4], [0, 0.6]], gl(PINK), -0.6, 3.1, -0.7, 16); dab(K, 0.3, g, -0.6, 3.9, -0.7);
      tube(K, [[0.9, 1.4, -0.7], [1.9, 1.9, -0.7], [2.4, 3, -0.7]], 0.28, w, 12, 6); tube(K, [[-2.1, 2.5, -0.7], [-3.1, 2.4, -0.7], [-3, 1.3, -0.7], [-2.2, 1.1, -0.7]], 0.18, g, 14, 5); bloom(K, -0.6, 1.9, 1, 0.62, ROSE);
      for (const [x, z, c] of [[1.9, 1.5, PINK], [-1.7, 2, LILAC]]) { CY(1.15, 0.9, 0.15, w, x, 0.35, z, 0, 0, 16); lathe(K, [[0, 0], [0.4, 0], [0.8, 0.7], [0.95, 1.2], [0.8, 1.1], [0, 0.9]], gl(c), x, 0.5, z, 16); ring(K, 0.92, 0.07, g, x, 1.68, z, K.HP); ring(K, 0.36, 0.1, g, x + 1.1, 1.15, z, 0, 0); }
    },
    gl_dome(K) {
      const { gl, au, vi, CY } = K;
      CY(2.7, 3, 0.9, gl(W), 0, 0, 0); ring(K, 2.75, 0.16, au(GOLD), 0, 0.9, 0, K.HP);
      tube(K, [[0, 0.8, 0], [0.25, 2.6, 0], [0, 4.2, 0]], 0.16, LEAF2, 10, 5); leaf(K, 0.8, 2.6, 0, 0.6, 0.5); leaf(K, -0.7, 2, 0, 0.55, -0.5); rosehead(K, 0, 4.5, 0, 1.25, ROSE);
      for (const [x, z] of [[1.5, 0.6], [-1.3, 1]]) dab(K, 0.4, PINK, x, 1.05, z, 1, 0.3, 0.7);
      lathe(K, [[2.45, 0.9], [2.45, 4.6], [2.1, 5.9], [1.2, 6.7], [0, 6.95]], vi(0xd4f2ff), 0, 0, 0, 24); dab(K, 0.55, au(GOLD), 0, 7.3, 0);
      tube(K, [[-1.7, 2, 1.9], [-1.8, 4.4, 1.8], [-1.2, 5.9, 1.4]], 0.1, [0xffffff], 8, 4);
    },
    gl_rug(K) {
      K.round(10.5, (q, m) => {
        const { dot, heart, TAU } = K, ringP = (n, r, f) => { for (let i = 0; i < n; i++) { q.save(); q.translate(m, m); q.rotate((i + 0.5) / n * TAU); q.translate(0, -r); f(i); q.restore(); } }, circ = (r, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(m, m, r, 0, TAU); q.stroke(); };
        dot(q, m, m, m, '#7ccdb8'); ringP(28, m - 34, () => dot(q, 0, 0, 34, '#fff6ea')); dot(q, m, m, m - 44, '#fff6ea'); circ(m - 58, 7, '#edbf63');
        ringP(60, m - 88, (i) => { q.fillStyle = ['#ff9dbd', '#ffd0de', '#8fdcc8', '#c8efe4'][i % 4]; q.beginPath(); q.roundRect ? q.roundRect(-18, -18, 36, 36, 8) : q.rect(-18, -18, 36, 36); q.fill(); }); circ(m - 118, 7, '#edbf63');
        const petal = (l, w, c, c2) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, l); q.bezierCurveTo(-w, l * 0.3, -w, -l * 0.7, 0, -l); q.bezierCurveTo(w, -l * 0.7, w, l * 0.3, 0, l); q.fill(); q.strokeStyle = '#edbf63'; q.lineWidth = 5; q.stroke(); q.fillStyle = c2; q.beginPath(); q.ellipse(0, -l * 0.2, w * 0.32, l * 0.5, 0, 0, TAU); q.fill(); };
        dot(q, m, m, m - 124, '#d3f1e8'); ringP(12, 290, (i) => petal(96, 88, i % 2 ? '#ffb3ca' : '#c9b4f1', i % 2 ? '#ffd6e2' : '#e4d8fb')); circ(196, 7, '#edbf63'); dot(q, m, m, 192, '#fff6ea');
        ringP(10, 128, (i) => { dot(q, 0, 0, 40, i % 2 ? '#ff9dbd' : '#ffc4d6'); }); dot(q, m, m, 112, '#f77fa4'); ringP(5, 58, () => dot(q, 0, 0, 44, '#ffa9c4')); dot(q, m, m, 56, '#ffe6a8'); heart(q, m, m + 3, 34, '#f2668f');
      });
    },
    gl_wreath(K) {
      const { TAU, gl } = K;
      ring(K, 4.2, 0.7, LEAF2, 0, 6, 0.7);
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; leaf(K, Math.cos(a) * (4.3 + (i % 2) * 0.8), 6 + Math.sin(a) * (4.3 + (i % 2) * 0.8), 0.9, 0.95, a + 1.9, i % 3 ? LEAF : 0x93d69a); }
      [-2.6, -2.05, -1.5, -0.95, -0.4, 0.9, 2.3, 3.4].forEach((a, i) => bloom(K, Math.cos(a) * 4.3, 6 + Math.sin(a) * 4.3, 1.5, i % 3 === 2 ? 1.5 : 1.1, [ROSE, W, PINK][i % 3]));
      butterfly(K, 0.2, 6.2, 1.2, 1.3, SKY, LILAC, -0.2);
      for (const k of [-1, 1]) { K.E(K.poly([[0, 0.4], [k * 0.9, 0.6], [k * 2.3, -2.7], [k * 1.5, -2.3], [k * 0.9, -3]]), 0.12, 0.1, gl(PINK), 0, 1.4, 1.5); const o = K.puff(K.poly([[0, 0.25], [k * 1.2, 1], [k * 2.1, 0.8], [k * 2.1, -0.8], [k * 1.2, -1], [0, -0.25]]), 0.2, 0.3, gl(ROSE), 0, 1.7, 2); o.rotation.z = k * 0.12; } dab(K, 0.6, gl(ROSE), 0, 1.7, 2.4);
    },
    gl_chand(K) {
      const { au, gl, vi, TAU } = K, g = au(GOLD), y = -9.6;
      K.CY(0.18, 0.18, 5, g, 0, -5, 0, 0, 0, 6); lathe(K, [[0, 5.2], [0.5, 4.8], [0.7, 4], [1.5, 3.4], [0.9, 2.6], [0.6, 1], [1.3, 0], [1.7, -0.7], [0.8, -1.6], [0, -1.9]], g, 0, y, 0, 18);
      ring(K, 5.2, 0.22, g, 0, y + 0.2, 0, K.HP); ring(K, 2.5, 0.2, g, 0, y + 3.6, 0, K.HP);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU, s = Math.sin(a), c = Math.cos(a); tube(K, [[s * 0.8, y + 0.6, c * 0.8], [s * 3, y - 1.4, c * 3], [s * 5.8, y - 1.2, c * 5.8], [s * 7.3, y + 0.5, c * 7.3]], 0.2, g, 18, 5);
        lathe(K, [[0.3, 0], [0.9, 0.4], [1.05, 1.2], [0.85, 2], [1.15, 2.5]], gl(i % 2 ? W : PINK), s * 7.3, y + 0.5, c * 7.3, 10); dab(K, 0.62, [0xffefb8], s * 7.3, y + 2.5, c * 7.3, 1, 1.35, 1);
        tube(K, [0, 0.25, 0.5, 0.75, 1].map((u) => { const r = 2.5 + 4.6 * u; return [s * r, y + 3.6 - u * 2.2 - Math.sin(u * Math.PI) * 1.4, c * r]; }), 0.09, g, 14, 4);
        dab(K, 0.34, [0xe2f7ff], s * 5.2, y - 0.9, c * 5.2, 0.8, 1.7, 0.8); const b = a + TAU / 16; bloom(K, Math.sin(b) * 5.4, y + 0.3, Math.cos(b) * 5.4, 0.95, [ROSE, W][i % 2]); leaf(K, Math.sin(b) * 5.2 - 1, y - 0.2, Math.cos(b) * 5.2, 0.8, 0.5); leaf(K, Math.sin(b) * 5.2 + 1, y - 0.2, Math.cos(b) * 5.2, 0.8, -0.5, LEAF2);
      }
      wisteria(K, 0, y - 1.6, 0, 3.6, LILAC, 0xd6c2f6); for (const k of [-1, 1]) wisteria(K, k * 1.7, y - 1, 0.4, 2.4, LILAC, 0xd6c2f6);
    },
  };

  const GW = 1024, GH = 384, PX = GW / 78;      // 가로 78 = 뒷벽의 폭
  const garden = (K) => (q) => {
    const { dot, TAU } = K, mid = GW / 2, grad = (y0, y1, a) => { const r = q.createLinearGradient(0, y0, 0, y1); a.forEach((c, i) => r.addColorStop(i / (a.length - 1), c)); return r; };
    q.fillStyle = grad(0, 270, ['#86cdf5', '#b9e4fb', '#e8f6ff', '#fff2e2']); q.fillRect(0, 0, GW, GH);
    const g = q.createRadialGradient(230, 40, 8, 230, 40, 330); g.addColorStop(0, 'rgba(255,250,222,.95)'); g.addColorStop(0.3, 'rgba(255,246,214,.45)'); g.addColorStop(1, 'rgba(255,246,214,0)'); q.fillStyle = g; q.fillRect(0, 0, GW, GH);
    for (const [x, y, k] of [[96, 92, 1], [330, 66, 0.8], [452, 128, 0.62], [610, 78, 0.95], [760, 118, 0.75], [930, 74, 1]]) { q.globalAlpha = 0.85; for (const [a, b, r] of [[-34, 6, 17], [-12, -6, 25], [16, -2, 22], [38, 7, 15]]) dot(q, x + a * k, y + b * k, r * k, '#ffffff'); q.globalAlpha = 1; }
    const hill = (y, h, c, f, p) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, GH); for (let x = 0; x <= GW; x += 8) q.lineTo(x, y - Math.sin(x * f + p) * h - Math.sin(x * f * 2.3 + p) * h * 0.35); q.lineTo(GW, GH); q.fill(); };
    hill(232, 16, '#c3e4ec', 0.011, 0.4); hill(252, 14, '#b5e0d4', 0.014, 2);
    const pav = (x) => { q.fillStyle = '#fdf8f4'; for (const k of [-30, -11, 11, 30]) q.fillRect(x + k - 2.5, 196, 5, 64); q.fillRect(x - 38, 190, 76, 8); q.fillRect(x - 40, 256, 80, 8); q.fillStyle = '#a9dfd2'; q.beginPath(); q.moveTo(x - 38, 190); q.bezierCurveTo(x - 34, 150, x + 34, 150, x + 38, 190); q.fill(); q.fillStyle = '#ffd98a'; q.fillRect(x - 1.5, 146, 3, 16); dot(q, x, 145, 4.5, '#ffd98a'); };
    pav(mid - 238); pav(mid + 238);
    hill(276, 7, '#a6dcb4', 0.02, 1);
    const round = (x, y, r, c, c2) => { q.fillStyle = '#c69c80'; q.fillRect(x - r * 0.09, y, r * 0.18, 300 - y); for (const [a, b, k] of [[0, 0, 1], [-0.62, 0.3, 0.68], [0.62, 0.3, 0.68], [0, -0.5, 0.7]]) dot(q, x + a * r, y + b * r, k * r, c); q.globalAlpha = 0.6; for (const [a, b, k] of [[-0.25, -0.45, 0.42], [-0.72, 0.12, 0.3], [0.42, 0.02, 0.3]]) dot(q, x + a * r, y + b * r, k * r, c2); q.globalAlpha = 1; };
    const cone = (x, y, w, c, c2) => { q.fillStyle = c; q.beginPath(); q.moveTo(x, y); q.bezierCurveTo(x + w * 0.5, y + 40, x + w, 250, x + w * 0.7, 300); q.lineTo(x - w * 0.7, 300); q.bezierCurveTo(x - w, 250, x - w * 0.5, y + 40, x, y); q.fill(); q.fillStyle = c2; q.globalAlpha = 0.5; q.beginPath(); q.ellipse(x - w * 0.28, 236, w * 0.2, 42, 0.05, 0, TAU); q.fill(); q.globalAlpha = 1; };
    for (const k of [-1, 1]) { cone(mid + k * 104, 150, 17, '#8ccfa4', '#c9efcf'); cone(mid + k * 66, 176, 14, '#9ad8ae', '#d2f3d6'); round(mid + k * 172, 216, 32, '#ffc2d6', '#ffe4ec'); round(mid + k * 304, 210, 34, '#9ed9ab', '#d3f3d2'); round(mid + k * 372, 206, 36, '#ffc9da', '#ffe8ef'); round(mid + k * 440, 214, 34, '#93d3a6', '#cdf0cf'); round(mid + k * 498, 202, 32, '#d9caf5', '#f0e8ff'); }
    for (let x = -8; x < GW + 20; x += 24) dot(q, x, 304 + (x / 24 % 2) * 3, 20, '#86cb98'); q.fillStyle = '#86cb98'; q.fillRect(0, 304, GW, 80); q.globalAlpha = 0.55; for (let x = 4; x < GW; x += 24) dot(q, x - 5, 296 + (x / 24 | 0) % 2 * 3, 8, '#b6e6b9'); q.globalAlpha = 1;
    q.fillStyle = grad(318, 384, ['#a9dfae', '#7cc490']); q.fillRect(0, 322, GW, 62);
    for (let i = 0; i < 190; i++) { const x = i / 190 * GW + K.rnd() * 6, y = 324 + K.rnd() * 50, r = 4 + (y - 320) * 0.06, c = ['#ff9fc0', '#ffffff', '#ffd97a', '#cbb2f3', '#ffb9d0'][i % 5]; for (let j = 0; j < 5; j++) dot(q, x + Math.cos(j * 1.257) * r * 0.62, y + Math.sin(j * 1.257) * r * 0.62, r * 0.55, c); dot(q, x, y, r * 0.36, '#fff3c0'); }
    q.fillStyle = 'rgba(255,253,246,.16)'; q.fillRect(0, 0, GW, GH); q.fillStyle = 'rgba(255,255,255,.2)';
    for (const [x, w] of [[60, 34], [112, 12], [250, 36], [300, 12], [440, 46], [506, 14], [560, 20], [742, 36], [794, 12], [930, 34], [984, 12]]) { q.beginPath(); q.moveTo(x + 90, 0); q.lineTo(x + 90 + w, 0); q.lineTo(x + w - 60, GH); q.lineTo(x - 60, GH); q.fill(); }
  };

  let gardenM = null, sunM = null;      // 방을 드나들 때마다 그림을 새로 만들지 않는다
  function shell(K, S) {
    const { put, gl, au, TAU, HP, THREE } = K, RX = S.RX, H = S.H, SILL = 8.6, g = au(GOLD), h2 = gl(HONEY), white = gl(0xfffdf8);
    const wall = (side) => ({ side, ry: side ? -side * HP : 0, at: (u, y, d) => side ? [side * (RX - d), y, u] : [u, y, -20 + d] });
    const bar = (w, c, u, y, d, bw, bh, bd) => { const p = w.at(u, y, d); return put(new THREE.BoxGeometry(bw, bh, bd || 0.2), c, p[0], p[1] + bh / 2, p[2], 0, w.ry); };
    const line = (w, pts, r, c, n, rs) => { const v = pts.map((q) => new THREE.Vector3(...w.at(q[0], q[1], q[2]))), cv = n === 1 ? new THREE.LineCurve3(v[0], v[1]) : new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.3); return put(new THREE.TubeGeometry(cv, n || 24, r, rs || 5), c); };
    const pos = [], uv = [], nor = [], pane = (w, u, half, spring, rise) => {
      const pts = [[u - half, SILL], [u + half, SILL]]; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; pts.push([u + Math.cos(a) * half, spring + Math.sin(a) * rise]); }
      const add = (p) => { const v = w.at(p[0], p[1], 0.12), x = w.side ? w.side * (p[0] + 20) + (w.side > 0 ? 6 : 72) : p[0] + 39; pos.push(...v); nor.push(w.side, 0, w.side ? 0 : -1); uv.push(x / 78, (p[1] - 7.6) * PX / GH); };
      for (let i = 1; i < pts.length - 1; i++) { const t = w.side > 0 ? [pts[0], pts[i + 1], pts[i]] : [pts[0], pts[i], pts[i + 1]]; if (w.side) t.reverse(); if (w.side > 0) t.reverse(); t.forEach(add); }
    };
    const bay = (w, u, half, spring, rise, big) => {
      pane(w, u, half, spring, rise); const n = big ? 5 : 3, arc = (k, d, ex) => { const q = []; for (let i = 0; i <= 16; i++) { const a = Math.PI - i / 16 * Math.PI; q.push([u + Math.cos(a) * (half * k + ex), spring + Math.sin(a) * (rise * k + ex), d]); } return q; };
      for (let i = 1; i < n; i++) bar(w, white, u + (i / n * 2 - 1) * half, SILL, 0.3, 0.3, spring - SILL);      // 창살
      bar(w, white, u, (SILL + spring) / 2 + 1, 0.3, half * 2, 0.3); bar(w, white, u, spring - 0.25, 0.34, half * 2, 0.55, 0.3);
      line(w, arc(0.42, 0.34, 0), 0.17, white, 18, 4); if (big) line(w, arc(0.74, 0.34, 0), 0.15, white, 24, 4);
      for (let i = 1; i < (big ? 7 : 5); i++) { const a = i / (big ? 7 : 5) * Math.PI; line(w, [[u + Math.cos(a) * half * 0.42, spring + Math.sin(a) * rise * 0.42, 0.34], [u + Math.cos(a) * half, spring + Math.sin(a) * rise, 0.34]], 0.14, white, 1, 4); }
      line(w, [[u - half - 0.4, SILL, -0.04], [u - half - 0.4, 18, -0.04]].concat(arc(1, -0.04, 0.4), [[u + half + 0.4, 18, -0.04], [u + half + 0.4, SILL, -0.04]]), 0.62, white, big ? 54 : 44, 6);      // 하얀 테와 금줄
      line(w, [[u - half - 0.02, SILL, 0.44], [u - half - 0.02, 18, 0.44]].concat(arc(1, 0.44, 0.02), [[u + half + 0.02, 18, 0.44], [u + half + 0.02, SILL, 0.44]]), 0.15, h2, big ? 54 : 44, 4);
      const p = w.at(u, spring + rise + 0.6, 0.32); chip(K, big ? 1.3 : 0.95, h2, p[0], p[1], p[2], w.ry);
      if (big) for (const k of [-1, 1]) line(w, [[u + k * 1.2, spring + rise + 0.8, 0.4], [u + k * 2.8, spring + rise + 1.7, 0.4], [u + k * 4.4, spring + rise + 0.9, 0.4], [u + k * 4.1, spring + rise + 0.1, 0.4]], 0.18, h2, 14, 4);
    };
    const run = (w, a, b) => {      // 아래 판벽과 위 몰딩
      const m = (a + b) / 2, len = b - a, frame = (u, hw) => { for (const [x, y, bw, bh] of [[u, 2.4, hw * 2, 0.16], [u, 6.6, hw * 2, 0.16], [u - hw, 2.4, 0.16, 4.36], [u + hw, 2.4, 0.16, 4.36]]) bar(w, h2, x, y, 0.52, bw, bh, 0.12); };
      bar(w, white, m, 0, 0.24, len, 8.2, 0.46); bar(w, white, m, 8, 0.3, len, 0.7, 0.6); bar(w, h2, m, 7.7, 0.5, len, 0.2, 0.16); bar(w, white, m, 0, 0.4, len, 1.3, 0.4); bar(w, h2, m, 1.3, 0.42, len, 0.16, 0.3);
      const n = Math.round(len / 7.8), st = len / n; for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * st; bar(w, gl(0xc4f0e2), u, 2.5, 0.46, st - 1.9, 4.1, 0.12); frame(u, st / 2 - 0.95); }
      bar(w, white, m, 36.4, 0.3, len, 1.6, 0.5); bar(w, h2, m, 36.3, 0.5, len, 0.22, 0.2); bar(w, h2, m, 37.9, 0.5, len, 0.22, 0.2);
      for (let u = a + 1.3; u < b; u += 2.6) { const p = w.at(u, 36.4, 0.42), o = put(new THREE.CircleGeometry(1.25, 8, Math.PI, Math.PI), white, p[0], p[1], p[2], 0, w.ry); o.scale.y = 0.9; }      // 레이스 처마
    };
    const back = wall(0); run(back, -RX, RX); bay(back, 0, 9.4, 23.6, 9.6, 1);
    for (const k of [-1, 1]) { bay(back, k * 18.2, 6, 25.6, 6.4); bay(back, k * 32.5, 5.5, 25.8, 6); }
    for (const side of [-1, 1]) { const w = wall(side); run(w, -20, 44); [-11.4, 4, 19.4, 34.8].forEach((u) => bay(w, u, 6, 25.6, 6.4)); for (const u of [-3.7, 11.7, 27.1]) { const p = w.at(u, 0, 0.1); K.CY(0.6, 0.6, 27.6, white, p[0], 8.7, p[2], 0, 0, 8); for (const y of [9.4, 34.6]) dab(K, 0.95, g, p[0], y, p[2], 0.6, 0.8, 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (!gardenM) { gardenM = K.pic(GW, GH, garden(K)); gardenM.emissive = new THREE.Color(0xffffff); gardenM.emissiveMap = gardenM.map; gardenM.emissiveIntensity = 0.34; } put(G, gardenM);
    for (const k of [-1, 1]) for (const x of [10.95, 25.6, 38.6]) { const flat = (o) => { o.scale.z = 0.5; }; flat(K.CY(0.72, 0.72, 27.4, white, k * x, 8.7, -19.9, 0, 0, 10)); for (const [y, r] of [[8.9, 1.05], [10, 0.85], [33.4, 0.9], [35.2, 1.1]]) flat(K.CY(r, r, y > 35 ? 0.9 : 0.35, y > 35 ? white : h2, k * x, y, -19.92, 0, 0, 10)); }
    const top = (x) => 37.5 + Math.sqrt(Math.max(0, 1 - (x / RX) ** 2)) * (H - 38);
    for (const z of [-17.6, -6, 5.5]) { const q = []; for (let i = 0; i <= 16; i++) { const a = Math.PI - i / 16 * Math.PI; q.push([Math.cos(a) * RX, 37.5 + Math.sin(a) * (H - 38), z]); } tube(K, q, 0.42, white, 56, 6); tube(K, q.map((p) => [p[0] * 0.985, p[1] - 1.5, p[2]]), 0.16, g, 56, 4); for (let i = 1; i < 16; i++) put(new THREE.TorusGeometry(0.62, 0.12, 3, 10), white, q[i][0] * 0.99, q[i][1] - 0.8, z); }
    for (const x of [-27, -13.5, 13.5, 27]) tube(K, [[x, top(x), -19], [x, top(x), 5.5]], 0.25, white, 2, 5);
    for (const [a, b] of [[-38.6, -25.6], [-25.6, -10.95], [-10.95, 10.95], [10.95, 25.6], [25.6, 38.6]]) { const m = (a + b) / 2; vine(K, [[a, 37.4, -18.8], [(a + m) / 2, 35.9, -18.8], [m, 35.4, -18.8], [(m + b) / 2, 35.9, -18.8], [b, 37.4, -18.8]], { n: b - a > 20 ? 20 : 13, f: W, fr: 0.6, every: 4, s: 0.8 }); }
    const L2 = 0xdccbfa; for (const k of [-1, 1]) for (const x of [10.95, 25.6, 37.4]) for (const [dx, len, dy] of [[-1.6, 4.6, 0], [0.1, 7, 0.5], [1.7, 3.8, 0.1]]) wisteria(K, k * (x + dx), 36.6 + dy, -18.4 + (dx === 0.1 ? 0.6 : 0), len, LILAC, L2);
    for (const k of [-1, 1]) { for (const [x, len] of [[6.6, 3.2], [15.6, 3.4], [21, 2.2], [30.4, 2.6]]) wisteria(K, k * x, 36, -18.3, len, 0xe0b8ee, 0xf3dcf6); for (const [z, len] of [[-12, 7], [-6, 5], [2, 6.4], [5.5, 4.6]]) wisteria(K, k * (RX - 1.5), 37.6, z, len, LILAC, L2); }
    if (!sunM) sunM = new THREE.MeshLambertMaterial({ map: K.tex(K.sheet(512, 512, (q) => { q.fillStyle = '#000'; q.fillRect(0, 0, 512, 512); q.transform(1, 0, -0.34, 1, 96, 0); for (const [x, y, w, h] of [[36, 50, 118, 300], [196, 20, 150, 390], [388, 50, 118, 300]]) for (let i = 0; i < 4; i++) { const e = 4 - i * 2; q.globalAlpha = 0.3; q.fillStyle = '#ffe8de'; q.beginPath(); q.moveTo(x - e, y + h + e); q.lineTo(x - e, y + w / 2); q.arc(x + w / 2, y + w / 2, w / 2 + e, Math.PI, 0); q.lineTo(x + w + e, y + h + e); q.fill(); if (i === 3) { q.globalAlpha = 0.8; q.fillStyle = '#000'; for (const k of [1, 2]) q.fillRect(x + w * k / 3 - 4, y, 8, h); for (const k of [0.4, 0.7]) q.fillRect(x, y + h * k - 4, w, 8); } } })), color: 0x4c473f, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); put(new THREE.PlaneGeometry(74, 46), sunM, 2, 0.08, 12, -HP);
  }

  P.addRoom({
    n: 2, name: '유리 온실', wall: 'w_base2', floor: 'f_base2', cost: 0.7,
    size: { RX: 39, ZF: 36, H: 48, W: 25.5, HV: 31, cy: 12.5 },
    skirt: null,
    lamp: { sky: 0xeef7ff, ground: 0xf0d9d4, hemi: 0.9, tint: 0xffeccd, sun: 1.04 },
    paper: {
      w_gl(q, K) {      // 분홍 바탕에 하얀 격자와 작은 꽃
        K.fillAll(q, '#ffe3e6'); q.strokeStyle = '#ffeff0'; q.lineWidth = 12; for (let i = -4; i <= 8; i++) for (const k of [-1, 1]) { q.beginPath(); q.moveTo(i * 128, k > 0 ? 0 : 512); q.lineTo(i * 128 + 512, k > 0 ? 512 : 0); q.stroke(); }
        q.strokeStyle = '#fffaf7'; q.lineWidth = 5; for (let i = -4; i <= 8; i++) for (const k of [-1, 1]) { q.beginPath(); q.moveTo(i * 128, k > 0 ? 0 : 512); q.lineTo(i * 128 + 512, k > 0 ? 512 : 0); q.stroke(); }
        for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const x = i * 128, y = j * 128; q.fillStyle = '#7fcfae'; for (const k of [-1, 1]) { q.beginPath(); q.ellipse(x + k * 13, y + 5, 10, 5, k * 0.5, 0, K.TAU); q.fill(); } K.dot(q, x, y, 10, (i + j) % 2 ? '#ffffff' : '#ff8fb3'); K.dot(q, x, y, 4.5, (i + j) % 2 ? '#ffdf8f' : '#ffd3e0'); }
      },
      w_glrose(q, K) {      // 하늘빛 줄무늬에 장미 다발
        for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#cfeefb' : '#e2f6fd'; q.fillRect(i * 64, 0, 64, 512); q.fillStyle = '#fff8f4'; q.fillRect(i * 64 - 2, 0, 4, 512); } q.fillRect(510, 0, 2, 512);
        const rose = (x, y, r, c, d) => { K.dot(q, x, y, r, c); q.strokeStyle = d; q.lineWidth = r * 0.17; q.lineCap = 'round'; for (const [k, a] of [[0.72, 0.4], [0.48, 2.2], [0.24, 4]]) { q.beginPath(); q.arc(x, y, r * k, a, a + 4); q.stroke(); } };
        for (const [x, y] of [[96, 80], [352, 80], [224, 208], [480, 208], [96, 336], [352, 336], [224, 464], [480, 464], [-32, 208], [-32, 464], [224, -48], [480, -48]]) { q.fillStyle = '#9bdcc4'; for (const a of [0.5, 2.6, 4.2, 5.6]) { q.beginPath(); q.ellipse(x + Math.cos(a) * 28, y + Math.sin(a) * 22, 15, 7, a, 0, K.TAU); q.fill(); } rose(x - 12, y + 4, 17, '#ff9fbe', '#ffd3e0'); rose(x + 14, y - 4, 15, '#ffffff', '#ffd3e0'); rose(x + 5, y + 18, 11, '#f27da0', '#ffc4d6'); }
      },
      f_tile_gl(q, K) {      // 크림과 민트의 팔각 타일, 사이에 분홍 마름모
        K.fillAll(q, '#e3cfae'); const s = 128, c = 25, oct = (x, y, m) => { q.beginPath(); for (const [a, b] of [[c, m], [s - c, m], [s - m, c], [s - m, s - c], [s - c, s - m], [c, s - m], [m, s - c], [m, c]]) q.lineTo(x + a, y + b); q.closePath(); };
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          const x = i * s, y = j * s, k = (i + j) % 2; oct(x, y, 2.5); q.fillStyle = k ? '#b2dfcf' : '#f4e2d5'; q.fill(); oct(x, y, 13); q.strokeStyle = k ? '#cdeee2' : '#fdf1e6'; q.lineWidth = 4; q.stroke();
          q.save(); oct(x, y, 3); q.clip(); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = 2; for (let t = 0; t < 2; t++) { let a = x + K.rnd() * s, b = y; q.beginPath(); q.moveTo(a, b); for (let n = 0; n < 4; n++) { a += K.rnd() * 44 - 22; b += 34; q.lineTo(a, b); } q.stroke(); } q.restore();
          if (!k && i % 2 === 0) { for (let t = 0; t < 8; t++) { const a = t / 8 * K.TAU; q.save(); q.translate(x + s / 2 + Math.cos(a) * 17, y + s / 2 + Math.sin(a) * 17); q.rotate(a); q.fillStyle = t % 2 ? '#f6bfcf' : '#fbd5df'; q.beginPath(); q.ellipse(0, 0, 11, 6.5, 0, 0, K.TAU); q.fill(); q.restore(); } K.dot(q, x + s / 2, y + s / 2, 7, '#f0d18f'); }
        }
        for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { q.save(); q.translate(i * s, j * s); q.rotate(Math.PI / 4); q.fillStyle = '#f3b6c8'; q.fillRect(-14.5, -14.5, 29, 29); q.fillStyle = '#fbd3de'; q.fillRect(-8, -8, 16, 16); q.restore(); }
      },
      f_marble_gl(q, K) {      // 분홍과 민트 대리석, 금줄
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
          const x0 = i * 256, y0 = j * 256, m = (i + j) % 2; q.save(); q.beginPath(); q.rect(x0, y0, 256, 256); q.clip(); q.fillStyle = m ? '#c9eadf' : '#fae4e4'; q.fillRect(x0, y0, 256, 256);
          for (let k = 0; k < 7; k++) { let x = x0 + K.rnd() * 300 - 40, y = y0 - 10; q.strokeStyle = k % 2 ? 'rgba(255,255,255,.8)' : m ? 'rgba(150,208,192,.45)' : 'rgba(240,184,196,.45)'; q.lineWidth = 1.5 + K.rnd() * 5; q.beginPath(); q.moveTo(x, y); for (let t = 0; t < 4; t++) { const a = x + K.rnd() * 60 - 10, b = y + 36; x += K.rnd() * 60 - 6; y += 72; q.quadraticCurveTo(a, b, x, y); } q.stroke(); }
          q.restore(); q.strokeStyle = '#e6c47c'; q.lineWidth = 5; q.strokeRect(x0, y0, 256, 256); q.strokeStyle = 'rgba(255,255,255,.7)'; q.lineWidth = 2; q.strokeRect(x0 + 14, y0 + 14, 228, 228);
        }
        for (const [x, y] of [[0, 0], [256, 0], [512, 0], [0, 256], [256, 256], [512, 256], [0, 512], [256, 512], [512, 512]]) { q.save(); q.translate(x, y); q.rotate(Math.PI / 4); q.fillStyle = '#e6c47c'; q.fillRect(-20, -20, 40, 40); q.fillStyle = '#fff6ec'; q.fillRect(-14, -14, 28, 28); q.restore(); }
      },
    },
    items: (F) => [
      F('gl_fountain', '대리석 꽃 분수', 'prop', 'floor', 1400, 19, [{ y: 4.6, b: [-6.6, 6.6, 9, 9.8] }, { y: 4.6, b: [-10, -9.4, -2, 3.6] }, { y: 4.6, b: [9.4, 10, -2, 3.6] }, { y: 13.56, b: [-3.6, 3.6, 4, 5] }, { y: 13.56, b: [-6, -5.6, -1.8, -1] }, { y: 13.56, b: [5.6, 6, -1.8, -1] }, { y: 21.9, b: [-0.8, 0.8, 2, 2.6] }]),
      F('gl_swing', '꽃 아치 그네', 'seat', 'floor', 1100, 18, [{ y: 6, b: [-4.7, 4.7, -0.2, 1.8] }]),
      F('gl_sofa', '라탄 소파', 'seat', 'floor', 860, 15, [{ y: 5, b: [-7.6, 7.6, -0.2, 2.2] }]),
      F('gl_swan', '백조 의자', 'seat', 'floor', 760, 16, [{ y: 4.6, b: [-1.6, 0.6, -0.8, 1] }]),
      F('gl_tea', '철제 티 테이블', 'table', 'floor', 540, 14, [{ y: 7.2, b: [-3.8, 3.8, -3.8, 3.8] }]),
      F('gl_tray', '삼단 케이크 선반', 'table', 'floor', 820, 16, [{ y: 4, b: [-5.8, 5.8, 3, 5] }, { y: 4, b: [-6, -5.4, -2.8, -2] }, { y: 4, b: [5.4, 6, -2.8, -2] }, { y: 12.4, b: [-3.4, 3.4, 2.4, 4.2] }, { y: 20.8, b: [-0.8, 0.8, 1.6, 2.6] }]),
      F('gl_cage', '금빛 새장 진열장', 'table', 'floor', 1300, 19, [{ y: 2.9, b: [-5.5, 5.5, -3, 2.9] }, { y: 12.1, b: [-5.5, 5.5, -3, 2.9] }, { y: 21.3, b: [-5.5, 5.5, -3, 2.9] }]),
      F('gl_stairs', '꽃 계단 화단', 'table', 'floor', 940, 17, [{ y: 2.8, b: [-8.2, 8.2, 4.4, 5.2] }, { y: 6.1, b: [-8.2, 8.2, -0.2, 0.6] }, { y: 9.4, b: [-8.2, 8.2, -4.4, -4] }]),
      F('gl_bench', '화분 작업대', 'table', 'floor', 620, 14, [{ y: 2.7, b: [-7.6, 7.6, 0, 1.8] }, { y: 11.4, b: [-7.6, 7.6, -0.4, 1.8] }]),
      F('gl_vshelf', '덩굴 벽 선반', 'hang', 'hang', 680, 15, [{ y: 2.1, b: [-3.4, 3.4, 2.4, 3] }, { y: 11.5, b: [-3.4, 3.4, 2.4, 3] }]),
      F('gl_honey', '벌집 벽 선반', 'hang', 'hang', 720, 16, [{ y: 0.9, b: [3.7, 4.9, 2.4, 3] }, { y: 5.8, b: [-4.9, -3.7, 2.4, 3] }, { y: 10.6, b: [3.7, 4.9, 2.4, 3] }]),
      F('gl_rose', '장미 덤불', 'prop', 'floor', 420, 14),
      F('gl_lemon', '레몬 나무', 'prop', 'floor', 480, 14),
      F('gl_butterfly', '나비 모빌', 'prop', 'floor', 520, 15),
      F('gl_lantern', '온실 가로등', 'light', 'floor', 580, 16),
      F('gl_chand', '꽃 샹들리에', 'light', 'fix', 1200, 18),
      F('gl_can', '분홍 물뿌리개', 'prop', 'small', 300, 14),
      F('gl_pot', '파란 수국 화분', 'prop', 'small', 320, 14),
      F('gl_teaset', '장미 찻잔 세트', 'prop', 'small', 460, 16),
      F('gl_dome', '유리 돔 장미', 'prop', 'small', 640, 17),
      F('gl_wreath', '나비 꽃 리스', 'hang', 'hang', 380, 14),
      F('gl_rug', '모자이크 깔개', 'rug', 'rug', 660, 15),
      F('w_gl', '장미 격자 벽지', 'wall', 'paper', 500, 14),
      F('w_glrose', '장미 다발 벽지', 'wall', 'paper', 600, 17),
      F('f_tile_gl', '팔각 모자이크', 'floor', 'paper', 500, 14),
      F('f_marble_gl', '민트 대리석', 'floor', 'paper', 700, 18),
    ],
    make: MAKE, shell,
    scale: { gl_fountain: 0.96, gl_vshelf: 0.95, gl_cage: 0.92, gl_stairs: 0.92, gl_swan: 0.84, gl_tray: 0.88, gl_lemon: 0.92, gl_teaset: 0.8, gl_rose: 0.77 },
    use: {
      gl_swing: { do: 'swing', pivot: [0, 18.4, 0], swing: { axis: 'x', amp: 0.16, per: 2.6 } },
      gl_sofa: { do: 'sit' },
      gl_swan: { do: 'doze', pivot: [0, 0, 0], swing: { axis: 'z', amp: 0.055, per: 3.6 } },
      gl_tea: { go: [{ do: 'tea', at: [-9.6, 3], face: 0.7 }, { do: 'tea', at: [9.6, 3], face: -0.7 }] },
      gl_tray: { do: 'tea', front: true },
      gl_stairs: { do: 'sit' },
      gl_fountain: { do: 'splash', go: [{ do: 'splash', at: [-14, 5.4], face: 0.8 }, { do: 'splash', at: [14, 5.4], face: -0.8 }] },
      gl_bench: { go: [{ do: 'game', at: [-12.4, 2.2], face: 0.85 }, { do: 'game', at: [12.4, 2.2], face: -0.85 }] },
      gl_butterfly: { go: [{ do: 'cheer', at: [5.2, 4.6], face: -0.2 }] },
      gl_lemon: { go: [{ do: 'read', at: [7.6, 3.8], face: -0.3 }] },
    },
    light: { gl_lantern: [0, 20.5, 2], gl_chand: [0, -8, 2] },
    start: [['gl_sofa', 0, 0, -13, 0], ['gl_tea', 0, 0, 2, 0], ['gl_bench', -26, 0, -14, 0]],
    en: { '유리 온실': 'Glass Garden', '대리석 꽃 분수': 'Marble Fountain', '꽃 아치 그네': 'Flower Swing', '라탄 소파': 'Rattan Sofa', '백조 의자': 'Swan Chair', '철제 티 테이블': 'Garden Table', '삼단 케이크 선반': 'Cake Stand', '금빛 새장 진열장': 'Golden Birdcage', '꽃 계단 화단': 'Flower Steps', '화분 작업대': 'Potting Bench', '덩굴 벽 선반': 'Vine Shelf', '벌집 벽 선반': 'Honeycomb Shelf', '장미 덤불': 'Rose Bush', '레몬 나무': 'Lemon Tree', '나비 모빌': 'Butterfly Mobile', '온실 가로등': 'Garden Lantern', '꽃 샹들리에': 'Bloom Chandelier', '분홍 물뿌리개': 'Watering Can', '파란 수국 화분': 'Hydrangea Pot', '장미 찻잔 세트': 'Rose Tea Set', '유리 돔 장미': 'Rose Dome', '나비 꽃 리스': 'Flower Wreath', '모자이크 깔개': 'Mosaic Rug', '장미 격자 벽지': 'Rose Trellis', '장미 다발 벽지': 'Rose Bouquet', '팔각 모자이크': 'Mosaic Floor', '민트 대리석': 'Mint Marble' },
  });
})();

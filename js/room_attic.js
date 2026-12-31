'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addRoom) return;

  const HONEY = 0xe3a262, HONEY2 = 0xcb8a4c, HONEYL = 0xf8cd90, CREAM = 0xfff4e3, TERRA = 0xf58f82, TERRAD = 0xdd6f6c, PINK = 0xffbfbc,
    SAGE = 0x9ddabb, SAGED = 0x63b694, MUST = 0xffcc62, LILAC = 0xcdb4f2, BRASS = 0xf6cc6c, DARK = 0x9a6450;

  const V = (K, a) => a.map((p) => new K.THREE.Vector3(p[0], p[1], p[2]));
  const tube = (K, pts, r, c, seg, closed) => K.put(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(V(K, pts), !!closed), seg || 32, r, r < 0.2 ? 4 : 6, !!closed), c);
  const lathe = (K, pts, c, x, y, z, n) => K.put(new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), n || 20), c, x, y, z);
  const rr = (K, w, h, r) => { const s = new K.THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const cush = (K, w, d, h, c, x, y, z) => K.puff(rr(K, w - h, d - h, Math.min(1.2, (d - h) / 2.2)), h * 0.1, h * 0.45, c, x, y + h / 2, z, -K.HP);
  const leg = (K, x, z, h, c, r) => { r = r || 0.6; lathe(K, [[0, 0], [r * 0.6, 0], [r * 0.95, h * 0.12], [r * 0.55, h * 0.24], [r, h * 0.62], [r * 0.8, h * 0.9], [r * 0.9, h], [0, h]], c, x, 0, z, 12); };
  const bloom = (K, x, y, z, r, c, mid) => { for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU + K.HP; K.S(r * 0.55, c, x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, z, 1, 1, 0.55); } K.S(r * 0.4, mid || MUST, x, y, z + r * 0.22, 1, 1, 0.7); };
  const yarn = (K, x, y, z, r, c, c2) => { K.S(r, c, x, y, z); for (const [a, b] of [[0.5, 0.3], [1.6, -0.5], [-0.6, 1.2]]) K.T(r * 0.97, r * 0.09, c2, x, y, z, a, b); };
  const books = (K, x, y, z, n, co) => { for (let i = 0; i < n; i++) { const w = 0.75 + K.rnd() * 0.35, h = 3 + K.rnd() * 1.4, c = co[i % co.length]; K.B(w, h, 2.8, 0.18, c, x + w / 2, y, z); K.B(w * 1.04, 0.3, 2.9, 0.08, MUST, x + w / 2, y + h * 0.72, z); x += w + 0.06; } };
  const archS = (K, w, h, r) => { const s = new K.THREE.Shape(), a = w / 2; r = Math.min(r, a * 0.98); s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, h - r); s.quadraticCurveTo(a, h, a - r, h); s.lineTo(-a + r, h); s.quadraticCurveTo(-a, h, -a, h - r); s.closePath(); return s; };
  const quilt = (K, x, y, z0, w, d, drop, nx, nz, cols, h) => {
    const r = 0.6, ar = r * K.HP, L = d + ar + drop, at = (s) => { if (s <= d) return [y, z0 + s, 1, 0]; if (s < d + ar) { const a = (s - d) / r; return [y - r * (1 - Math.cos(a)), z0 + d + r * Math.sin(a), Math.cos(a), Math.sin(a)]; } return [y - r - (s - d - ar), z0 + d + r, 0, 1]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const geo = new K.THREE.PlaneGeometry(1, 1, 5, 5), p = geo.attributes.position;
      for (let n = 0; n < p.count; n++) { const u = p.getX(n) + 0.5, v = 0.5 - p.getY(n), b = h * Math.pow(Math.max(Math.sin(u * Math.PI) * Math.sin(v * Math.PI), 0), 0.5), q = at((j + v) / nz * L); p.setXYZ(n, x - w / 2 + (i + u) / nx * w, q[0] + q[2] * b, q[1] + q[3] * b); }
      geo.computeVertexNormals(); K.put(geo, cols[(i + j * 3) % cols.length]);
    }
  };

  const lite = (K) => Object.assign({}, K, {
    S: (r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(new K.THREE.SphereGeometry(r, r > 2 ? 18 : r > 1 ? 12 : r > 0.45 ? 8 : 6, r > 2 ? 12 : r > 1 ? 8 : r > 0.45 ? 6 : 4), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; },
    T: (R, r, c, x, y, z, rx, ry) => K.put(new K.THREE.TorusGeometry(R, r, r < 0.2 ? 4 : 6, R > 3 ? 28 : R > 1 ? 18 : 10), c, x, y, z, rx, ry),
    B: (w, h, d, r, c, x, y, z, rx, ry, rz) => { if (r > 0.12) return K.B(w, h, d, r, c, x, y, z, rx, ry, rz); const e = new K.THREE.BoxGeometry(w, h, d); e.translate(0, h / 2, 0); return K.put(e, c, x, y, z, rx, ry, rz); },
    E: (s, d, b, c, x, y, z, rx, ry, rz) => { const e = new K.THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: b > 0.16 ? 2 : 1, curveSegments: 7 }); e.translate(0, 0, -d / 2); return K.put(e, c, x, y, z, rx, ry, rz); },
    puff: (s, d, b, c, x, y, z, rx) => {
      const e = new K.THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 6 }), p = e.attributes.position, n = e.attributes.normal, m = {}, key = (i) => p.getX(i).toFixed(2) + ',' + p.getY(i).toFixed(2) + ',' + p.getZ(i).toFixed(2); e.translate(0, 0, -d / 2);
      for (let i = 0; i < p.count; i++) { const a = m[key(i)] || (m[key(i)] = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
      for (let i = 0; i < p.count; i++) { const a = m[key(i)], l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
      return K.put(e, c, x, y, z, rx);
    },
  });

  const make = {
    at_roundwin(K) {
      const R = 10, cy = 11.5, TS = K.THREE, ring = (r, w, c, z) => K.put(new TS.TorusGeometry(r, w, 8, 64), c, 0, cy, z);
      const m = K.pic(768, 768, (q) => {
        const g = q.createLinearGradient(0, 0, 0, 768); g.addColorStop(0, '#8d86e0'); g.addColorStop(0.24, '#c993dd'); g.addColorStop(0.44, '#ff9fb4'); g.addColorStop(0.6, '#ffbd86'); g.addColorStop(0.72, '#ffe3a1'); g.addColorStop(1, '#ffe3a1'); q.fillStyle = g; q.fillRect(0, 0, 768, 768);
        const s = q.createRadialGradient(400, 470, 40, 400, 470, 330); s.addColorStop(0, 'rgba(255,252,220,1)'); s.addColorStop(0.35, 'rgba(255,236,170,.7)'); s.addColorStop(1, 'rgba(255,200,140,0)'); q.fillStyle = s; q.fillRect(0, 0, 768, 768); K.dot(q, 400, 470, 92, '#fff6cf');
        const cl = (x, y, k, c, c2) => { for (const [dy, co] of [[0, c2], [-7, c]]) { q.fillStyle = co; for (const p of [[-92, 14, 30], [-52, -4, 44], [2, -24, 56], [56, -2, 42], [96, 16, 28]]) K.dot(q, x + p[0] * k, y + p[1] * k + dy * k, p[2] * k, co); q.fillRect(x - 96 * k, y + 14 * k + dy * k, 194 * k, 30 * k); } };
        cl(190, 250, 1, '#ffe3ea', '#f5b3cf'); cl(590, 210, 0.85, '#fbd3f0', '#d9a2e0'); cl(640, 380, 0.7, '#fff0dc', '#ffbfa0'); cl(130, 420, 0.62, '#fff0dc', '#ffc0a8');
        K.moon(q, 268, 118, 34, '#fff6d6'); for (const p of [[380, 84], [500, 120], [160, 160], [610, 100], [440, 176]]) K.dot(q, p[0], p[1], 3.6, '#fffbe8');
        const bx = 540, by = 300; q.fillStyle = '#fff1dc'; q.beginPath(); q.arc(bx, by, 40, Math.PI * 0.86, Math.PI * 2.14); q.lineTo(bx + 12, by + 58); q.lineTo(bx - 12, by + 58); q.fill(); q.fillStyle = '#f0837c'; q.beginPath(); q.ellipse(bx, by + 6, 15, 46, 0, 0, 7); q.fill(); q.strokeStyle = '#a4607c'; q.lineWidth = 3; q.beginPath(); q.moveTo(bx - 11, by + 56); q.lineTo(bx - 8, by + 72); q.moveTo(bx + 11, by + 56); q.lineTo(bx + 8, by + 72); q.stroke(); q.fillStyle = '#a4607c'; q.fillRect(bx - 11, by + 72, 22, 14);
        const hill = (y, c, a, f, o) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, 768); for (let x = 0; x <= 768; x += 16) q.lineTo(x, y + Math.sin(x / f + o) * a); q.lineTo(768, 768); q.fill(); };
        const tree = (x, y, k, c) => { for (const [a, b, r] of [[0, -30, 22], [-14, -14, 18], [14, -14, 18]]) K.dot(q, x + a * k, y + b * k, r * k, c); q.fillRect(x - 3 * k, y - 6 * k, 6 * k, 18 * k); };
        hill(540, '#e79ab4', 24, 88, 0.6); hill(588, '#c98ac0', 20, 70, 2.2);
        const home = (x, y, k, c, r) => { q.fillStyle = c; q.fillRect(x - 26 * k, y - 46 * k, 52 * k, 60 * k); q.fillStyle = r; q.beginPath(); q.moveTo(x - 36 * k, y - 44 * k); q.lineTo(x, y - 84 * k); q.lineTo(x + 36 * k, y - 44 * k); q.fill(); q.fillStyle = '#fff0a8'; q.fillRect(x - 15 * k, y - 34 * k, 11 * k, 14 * k); q.fillRect(x + 4 * k, y - 34 * k, 11 * k, 14 * k); };
        for (const [x, y, k] of [[96, 584, 1], [170, 578, 0.8], [690, 590, 1], [620, 584, 0.8]]) tree(x, y, k, '#a873b4');
        home(240, 600, 1, '#ffe6d4', '#f0837c'); home(310, 612, 0.8, '#ffd9c8', '#b16fae'); home(486, 612, 0.85, '#ffe6d4', '#d9689a'); home(560, 604, 1.05, '#ffd9c8', '#f0837c');
        hill(636, '#8fbf9e', 14, 60, 1); for (const [x, y, k] of [[150, 650, 1.1], [390, 646, 0.9], [650, 654, 1.2]]) tree(x, y, k, '#6fa98a'); hill(676, '#7bb08f', 10, 44, 0);
      }, true);
      K.put(new TS.CircleGeometry(R + 0.2, 64), m, 0, cy, 0.25);
      ring(R + 0.7, 1, HONEY, 0.7); ring(R - 0.15, 0.36, CREAM, 0.95); ring(R + 1.7, 0.3, HONEYL, 0.5); ring(4.2, 0.27, CREAM, 0.7);
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * K.TAU, r = (R + 4.2) / 2; K.B(0.42, R - 4.2, 0.42, 0.15, CREAM, Math.cos(a) * 4.2, cy + Math.sin(a) * 4.2, 0.65, 0, 0, a - K.HP); K.S(0.42, K.au(BRASS), Math.cos(a) * 4.2, cy + Math.sin(a) * 4.2, 1); K.S(0.4, K.au(BRASS), Math.cos(a) * (R + 0.7), cy + Math.sin(a) * (R + 0.7), 1.65); }
      const wide = (v) => { const top = Math.max(0, 1 - v * 1.75), tie = Math.exp(-Math.pow((v - 0.66) / 0.13, 2)); return 2.7 + 6.6 * Math.pow(top, 1.5) - 0.9 * tie + 1.5 * Math.max(0, v - 0.7); };
      K.both((k) => {
        const geo = new TS.PlaneGeometry(1, 1, 28, 22), p = geo.attributes.position, Y = (v) => 23.7 - v * 23.5;
        for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i); p.setXYZ(i, k * (12.7 - u * wide(v)), Y(v), 2 + Math.sin(u * K.TAU * 4) * 0.4 * (1 - 0.5 * Math.exp(-Math.pow((v - 0.66) / 0.1, 2)))); }
        geo.computeVertexNormals(); K.put(geo, TERRA);
        const e = []; for (let i = 0; i <= 14; i++) { const v = i / 14; e.push([k * (12.7 - wide(v)), Y(v), 2.15]); } tube(K, e, 0.22, CREAM, 28);
        K.T(1.25, 0.32, K.au(BRASS), k * 11.6, Y(0.66), 2, K.HP).scale.y = 0.6; bloom(K, k * 10.4, Y(0.66), 2.9, 0.95, CREAM); K.S(0.9, K.au(BRASS), k * 13.1, 24, 2);
      });
      K.CY(0.32, 0.32, 26, K.au(BRASS), 0, 24, 2, 0, K.HP, 10);
      for (const [x, w, c, z] of [[-8.1, 9.4, PINK, 2.5], [8.1, 9.4, PINK, 2.5], [0, 9.6, TERRA, 2.9]]) {
        const geo = new TS.PlaneGeometry(1, 1, 14, 8), p = geo.attributes.position, low = [];
        for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), sag = Math.sin(u * Math.PI); p.setXYZ(i, x + (u - 0.5) * w, 24.3 - v * (0.7 + 3 * sag), z + Math.sin(v * 9) * 0.22 * sag + 0.5 * v * sag); }
        geo.computeVertexNormals(); K.put(geo, c); for (let i = 0; i <= 10; i++) { const s = Math.sin(i / 10 * Math.PI); low.push([x + (i / 10 - 0.5) * w, 23.6 - 3 * s, z + 0.1 + 0.6 * s]); } tube(K, low, 0.24, CREAM, 18);
      }
      K.both((k) => { K.S(0.75, MUST, k * 4.2, 24.2, 3.1); for (const j of [-1, 1]) K.S(0.5, CREAM, k * 4.2 + j * 0.75, 24.2, 3, 1.2, 0.8, 0.6); });
      K.E(K.moonS(1.45), 0.4, 0.22, [0xffe08e], 0, 24.3, 3.4, 0, 0, -0.5);
      K.B(21, 1, 3, 0.45, HONEYL, 0, -0.4, 1.3); K.B(19.4, 0.7, 2.2, 0.3, CREAM, 0, -1, 1.1);
      for (const [x, c, f] of [[-7.6, SAGE, PINK], [7.7, MUST, TERRA]]) { lathe(K, [[0, 0], [0.8, 0], [1.1, 1.3], [1.3, 1.4], [1.25, 1.75], [0, 1.6]], c, x, 0.6, 1.8, 14); for (let i = 0; i < 6; i++) K.S(0.66, SAGED, x + Math.cos(i * 1.1) * 0.85, 2.9 + (i % 2) * 0.6, 1.8 + Math.sin(i * 1.1) * 0.4); bloom(K, x - 0.5, 3.6, 2.5, 0.62, f); bloom(K, x + 0.7, 3, 2.6, 0.55, CREAM); }
    },
    at_bench(K) {
      const ZB = -2.2, ZS = 3.5;
      K.B(19.4, 4.6, 6.2, 0.4, CREAM, 0, 0.6, ZB); K.B(19.6, 0.7, 6.8, 0.3, HONEYL, 0, 5, ZB + 0.1);
      K.B(19.4, 2.4, 4.7, 0.35, CREAM, 0, 0.5, ZS); K.B(19.6, 0.6, 5.2, 0.28, HONEYL, 0, 2.8, ZS + 0.1);
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 4.75; K.B(4.4, 1.9, 0.4, 0.2, SAGE, x, 0.75, ZS + 2.4); K.B(3.8, 1.2, 0.2, 0.09, 0xc4ecd6, x, 1.1, ZS + 2.58); K.S(0.34, K.au(BRASS), x, 1.7, ZS + 2.95); }
      for (let i = 0; i < 16; i++) K.S(0.5, TERRA, (i - 7.5) * 1.18, 4.75, ZB + 3.3, 1, 0.8, 0.35);
      K.B(18, 0.35, 4, 0.16, PINK, 0, 3.35, ZS + 0.1); for (const z of [-1.3, 0, 1.3]) K.B(18.1, 0.12, 0.35, 0.05, CREAM, 0, 3.66, ZS + 0.1 + z);
      for (const [x, c] of [[-6.2, TERRA], [0, 0xffa79c], [6.2, TERRA]]) { cush(K, 6.2, 6, 1.7, c, x, 5.6, ZB); for (const j of [-1.4, 1.4]) K.both((k) => K.S(0.25, CREAM, x + k * 1.4, 7.33, ZB + 0.2 + j)); }
      K.both((k) => {
        const s = new K.THREE.Shape(); s.moveTo(-5.6, 0); s.lineTo(6, 0); s.lineTo(6, 3.6); s.quadraticCurveTo(5.8, 5, 4.2, 5); s.quadraticCurveTo(1.8, 5.1, 1.4, 7.6); s.quadraticCurveTo(1, 10, -1.4, 10); s.quadraticCurveTo(-3.4, 10, -4, 11.4); s.quadraticCurveTo(-5.4, 12, -5.6, 10.6); s.closePath();
        K.E(s, 0.7, 0.22, SAGE, k * 10, 0, 0, 0, -K.HP); K.E(K.heartS(1.2), 0.2, 0.14, CREAM, k * 10.5, 6.2, -2.4, 0, K.HP);
        const a = [[k * 10, 3.7, 6.2], [k * 10, 5.1, 4.3], [k * 10, 7.4, 1.6], [k * 10, 10.1, -1.2], [k * 10, 11.6, -4.4]]; tube(K, a, 0.42, HONEYL, 18); K.S(0.7, HONEYL, k * 10, 3.6, 6.2);
      });
      const pil = (o, x, y, z, rz) => { o.position.set(x, y, z); o.rotation.set(-0.25, 0, rz); };
      pil(K.puff(rr(K, 3, 3, 1.1), 0.3, 0.7, MUST, 0, 0, 0), -7.7, 9.2, -4.2, 0.18); pil(K.puff(rr(K, 2.4, 2.4, 1), 0.3, 0.6, SAGE, 0, 0, 0), -5.4, 8.7, -3.7, -0.12); pil(K.puff(K.heartS(2), 0.3, 0.65, PINK, 0, 0, 0), 7.6, 9.4, -4.1, -0.16); pil(K.puff(rr(K, 2.2, 2.2, 1), 0.3, 0.6, LILAC, 0, 0, 0), 5.1, 8.6, -3.7, 0.14);
    },
    at_bunk(K) {
      const X = 7.9;
      for (const x of [-X, X]) { K.both((j) => { K.CY(0.7, 0.8, 22.6, SAGE, x, 0, j * 3.8, 0, 0, 12); for (const y of [2, 13.6]) K.T(0.82, 0.24, CREAM, x, y, j * 3.8, K.HP); K.S(0.95, HONEYL, x, 23.3, j * 3.8); }); for (const [y, h, c] of [[2.4, 8.6, 0xb9e6cf], [14, 7.2, 0xb9e6cf]]) { K.E(archS(K, 6.8, h, 3), 0.35, 0.14, c, x, y, 0, 0, K.HP); K.E(K.heartS(1.2), 0.2, 0.12, CREAM, x + Math.sign(x) * 0.36, y + h * 0.56, 0, 0, K.HP); } }
      const bed = (y, q, pc, hc) => {
        K.B(15.8, 1.6, 7.8, 0.45, HONEYL, 0, y, 0); K.B(15, 0.5, 0.3, 0.12, CREAM, 0, y + 0.55, 3.95); cush(K, 15.2, 7.2, 1.7, CREAM, 0, y + 1.2, 0);
        K.E((() => { const t = new K.THREE.Shape(); t.moveTo(-7.4, 0); t.lineTo(7.4, 0); t.lineTo(7.4, 4); t.quadraticCurveTo(4.4, 4, 3.4, 5.6); t.quadraticCurveTo(0, 8.6, -3.4, 5.6); t.quadraticCurveTo(-4.4, 4, -7.4, 4); t.closePath(); return t; })(), 0.4, 0.2, SAGE, 0, y + 1.2, -4); for (let i = -3; i <= 3; i++) K.B(0.2, 3.6 + (Math.abs(i) < 2 ? 1.8 : 0), 0.14, 0.05, 0xb9e6cf, i * 2, y + 1.4, -3.66); K.E(K.heartS(1.05), 0.2, 0.14, hc, 0, y + 6.3, -3.6);
        quilt(K, 2.5, y + 2.72, -3.5, 9.8, 7.2, 2.6, 6, 5, q, 0.32);
        for (const [x, c, r] of [[-5.9, pc[0], 0.2], [-4.4, pc[1], -0.15]]) { const p = K.puff(rr(K, 2.6, 2, 0.9), 0.2, 0.7, c, x, y + 4, -2.5 + (r < 0 ? 0.9 : 0), -0.3); p.rotation.z = r; }
      };
      bed(2.6, [TERRA, CREAM, MUST, PINK], [LILAC, CREAM], TERRA); bed(14, [LILAC, CREAM, PINK, MUST], [PINK, CREAM], MUST);
      for (let i = 0; i < 6; i++) K.CY(0.3, 0.3, 2.2, CREAM, -6.7 + i * 1.7, 15.4, 4.05, 0, 0, 8); K.B(10, 0.75, 0.85, 0.3, HONEYL, -2.6, 17.5, 4.05);
      for (const x of [3.8, 6.8]) tube(K, [[x, 0, 6.6], [x, 10, 5.4], [x, 18.8, 4.4]], 0.44, HONEY, 8);
      for (let i = 0; i < 5; i++) K.CY(0.36, 0.36, 3, HONEYL, 5.3, 2.4 + i * 3.1, 6.3 - i * 0.38, 0, K.HP, 8);
      const G = []; for (let i = 0; i <= 12; i++) { const u = i / 12, w = u * 2 % 1; G.push([-X + 2 * X * u, 23 - 6 * w * (1 - w), -3.2]); } tube(K, G, 0.12, HONEY2, 30);
      for (let i = 1; i < 12; i++) if (i !== 6) K.put(new K.THREE.ConeGeometry(0.95, 1.7, 3), [TERRA, MUST, CREAM, PINK, LILAC][i % 5], G[i][0], G[i][1] - 0.85, -3.15, Math.PI, 0, 0).scale.z = 0.25;
    },
    at_house(K) {
      K.B(16.4, 3.9, 6.6, 0.45, SAGE, 0, 0.8, 0); for (const x of [-7.2, 7.2]) K.both((j) => leg(K, x, j * 2.4, 1.1, HONEY, 0.8));
      for (const x of [-5.2, 0, 5.2]) { K.B(4.7, 2.7, 0.4, 0.2, CREAM, x, 1.4, 3.35); K.B(3.7, 1.8, 0.2, 0.09, 0xb9e6cf, x, 1.85, 3.55); K.S(0.42, K.au(BRASS), x, 2.75, 3.95); }
      const floors = [[5.1, 0xffc6bb, 0xffd6cc, TERRA], [13.7, 0xbfe8d2, 0xd2f1e0, SAGED]], Y = 22.4;
      for (const [y, bg, st, ac] of floors) {
        K.B(15.6, 8.4, 0.3, 0.1, [bg], 0, y - 0.2, -3); for (let i = 0; i < 7; i++) K.B(0.9, 8, 0.1, 0.04, [st], (i - 3) * 2.2, y, -2.82); K.B(15, 1.7, 0.2, 0.08, [0xffeedd], 0, y, -2.76); K.B(15, 0.3, 0.3, 0.1, ac, 0, y + 1.7, -2.7);
        const a = 7.15, t = 7.5, o = K.poly([[-7.9, 0], [7.9, 0], [7.9, 8], [-7.9, 8]]), h = new K.THREE.Path(); h.moveTo(-a, 0); h.lineTo(-a, t - 2.6); h.quadraticCurveTo(-a, t, -a + 3.2, t); h.lineTo(a - 3.2, t); h.quadraticCurveTo(a, t, a, t - 2.6); h.lineTo(a, 0); h.closePath(); o.holes.push(h);
        K.E(o, 0.4, 0.08, CREAM, 0, y - 0.1, 3);
        K.both((k) => {      // 옆벽, 옆 창문과 덧문
          const X = k * 8; K.B(0.7, 8.3, 6.2, 0.2, CREAM, k * 7.6, y - 0.2, 0); K.S(0.6, ac, k * 6.7, y + 6.9, 3.35, 1, 1, 0.5);
          K.E(archS(K, 2.4, 4.4, 1.2), 0.12, 0.08, [0xffe3a4], X, y + 1.6, 0, 0, K.HP); K.B(0.2, 4.2, 0.22, 0.08, CREAM, X + k * 0.12, y + 1.6, 0); K.B(0.2, 0.22, 2.4, 0.08, CREAM, X + k * 0.12, y + 3.4, 0); K.both((j) => K.B(0.3, 4.4, 1.1, 0.12, ac, X + k * 0.05, y + 1.5, j * 1.95)); K.B(0.6, 0.5, 3.2, 0.2, HONEYL, X + k * 0.12, y + 1, 0);
        });
      }
      for (const [y, w] of [[4.5, 16.8], [13, 16.8], [21.7, 17.6]]) { K.B(w, 0.8, 7.1, 0.3, HONEYL, 0, y, 0.1); for (let i = 0; i < 13; i++) K.S(0.55, y > 20 ? CREAM : TERRA, (i - 6) * 1.2, y - 0.05, 3.6, 1.05, 0.85, 0.35); }
      for (const [y, w, c] of [[5.3, 14.4, 0xffdcc4], [13.8, 14.4, 0xe2f3dc], [22.5, 13.4, 0xffe6bd]]) K.B(w, 0.06, 5.4, 0.02, [c], 0, y, 0);      // 불 켜진 방의 마루
      K.E(K.heartS(1.25), 0.2, 0.15, TERRA, 0, 9.8, -2.6); K.both((k) => { K.T(1.05, 0.24, K.au(BRASS), k * 4.4, 10, -2.6); K.S(0.95, k < 0 ? SAGE : LILAC, k * 4.4, 10, -2.7, 1, 1, 0.2); });
      K.T(1.5, 0.3, CREAM, 0, 18.6, -2.6); K.S(1.4, [0xfff0b8], 0, 18.6, -2.75, 1, 1, 0.15); K.B(0.24, 2.8, 0.2, 0.08, CREAM, 0, 17.2, -2.5); K.B(2.8, 0.24, 0.2, 0.08, CREAM, 0, 18.5, -2.5); K.both((k) => bloom(K, k * 4.6, 18.5, -2.5, 0.95, PINK));
      K.E(K.poly([[-8, 0], [8, 0], [6.4, 4.6], [0, 7.6], [-6.4, 4.6]]), 0.2, 0.05, [0xffdf9e], 0, Y, -2.9); for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) K.B(0.9, 6.7 - Math.abs(x) * 0.5, 0.1, 0.04, [0xffe9ba], x, Y, -2.72);
      K.both((k) => {
        for (const [x0, y0, x1, y1, n] of [[8.7, -0.3, 6.9, 5.1, 4], [7, 5, 0, 8.4, 5]]) { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x0 - x1); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; K.B(L / n + 0.45, 0.6, 7, 0.24, i % 2 ? TERRA : 0xffa79a, k * (x0 + (x1 - x0) * u), Y + y0 + (y1 - y0) * u, 0, 0, 0, -k * (a + 0.07)); } }
      });
      K.E(K.poly([[-8.8, -0.2], [-6.9, 5.2], [0, 8.7], [6.9, 5.2], [8.8, -0.2], [7.4, -0.2], [5.8, 4.3], [0, 7.1], [-5.8, 4.3], [-7.4, -0.2]]), 0.5, 0.15, CREAM, 0, Y, 3.4);
      K.both((k) => { for (const [x, y] of [[7.9, 0.5], [7.2, 2.5], [6.4, 4.4], [4.7, 5.6], [3, 6.5], [1.4, 7.3]]) K.S(0.42, MUST, k * x, Y + y, 3.85, 1, 1, 0.6); });
      bloom(K, 0, Y + 7.7, 4, 1.05, PINK); K.E(K.moonS(1.3), 0.3, 0.18, [0xffe08e], 0, Y + 10, 0, 0, 0, -0.5);
      K.B(2, 3.6, 2, 0.3, CREAM, 4.4, Y + 5.4, -1); K.B(2.5, 0.8, 2.5, 0.3, TERRAD, 4.4, Y + 8.8, -1);
    },
    at_stairs(K) {
      const co = [[SAGE, 0xc4ecd6], [MUST, 0xffe3a0], [TERRA, 0xffb7ac]], ST = 3.2, D = 4.6;
      for (let i = 0; i < 3; i++) {
        const h = ST * (i + 1), z = (1 - i) * D, [c, c2] = co[i];
        K.B(14.2, h - 0.6, D + 0.1, 0.3, CREAM, 0, 0.1, z); K.B(15, 0.8, D + 0.5, 0.36, HONEYL, 0, h - 0.8, z + 0.15);
        for (const x of [-4.7, 0, 4.7]) { K.B(4.4, 1.9, 0.4, 0.2, c, x, h - 2.95, z + D / 2 + 0.1); K.B(3.5, 1.1, 0.2, 0.09, c2, x, h - 2.55, z + D / 2 + 0.28); K.S(0.38, K.au(BRASS), x, h - 2, z + D / 2 + 0.6); }
        for (let j = 0; j < 12; j++) K.S(0.5, CREAM, (j - 5.5) * 1.22, h - 0.75, z + D / 2 + 0.42, 1, 0.75, 0.35);
        K.both((k) => { K.E(archS(K, 3.3, h - 1.3, 1.4), 0.12, 0.1, c, k * 7.15, 0.4, z, 0, K.HP); if (i) K.E(K.heartS(0.85), 0.15, 0.1, CREAM, k * 7.35, 0.4 + (h - 1.3) * 0.5, z, 0, K.HP); });
        K.B(13.2, 0.16, 3.6, 0.06, [PINK, CREAM, PINK][i], 0, h - 0.02, z + 0.1); K.both((k) => K.B(13.2, 0.06, 0.3, 0.02, [CREAM, PINK, CREAM][i], 0, h + 0.13, z + 0.1 + k * 1.3));
      }
      K.both((k) => K.both((j) => K.S(0.6, HONEY, k * 6.6, 0.3, j * 6.2, 1, 0.7, 1)));
    },
    at_swing(K) {
      K.CY(0.5, 0.5, 13, HONEY, 0, 9.8, 1.4, 0, K.HP, 12); K.both((k) => { K.S(0.8, HONEYL, k * 6.5, 9.8, 1.4); K.B(0.8, 2, 1.5, 0.3, CREAM, k * 4.7, 9, 0.6); });
      K.E(K.heartS(0.95), 0.3, 0.2, TERRA, 0, 9.7, 2);
      K.move('seat');      // 줄과 판이 함께 흔들린다
      K.B(13.4, 0.9, 5.4, 0.42, HONEYL, 0, 0, 3.4); K.B(13.6, 0.4, 0.3, 0.12, CREAM, 0, 0.25, 6.15); K.B(11.6, 0.3, 4, 0.14, PINK, 0, 0.85, 3.4);
      for (let i = 0; i < 11; i++) K.S(0.62, i % 2 ? TERRA : CREAM, (i - 5) * 1.2, -0.15, 5.95, 1, 1.05, 0.4);
      K.both((k) => { for (const j of [1, 5.8]) { tube(K, [[k * 6.1, -0.3, j], [k * 6.1, 5, (j + 1.4) / 2 + 0.4], [k * 5.9, 9.8, 1.5]], 0.24, 0xf7dfb0, 14); K.S(0.55, 0xf7dfb0, k * 6.1, -0.35, j); } K.T(0.75, 0.24, 0xf7dfb0, k * 5.9, 9.8, 1.4, 0, K.HP); bloom(K, k * 6.1, 5.6, 4.4, 0.95, k < 0 ? PINK : MUST, k < 0 ? MUST : TERRA); K.S(0.5, SAGED, k * 6.1 - 0.8, 4.7, 4.2, 0.6, 1.2, 0.4, 0.5); K.S(0.5, SAGED, k * 6.1 + 0.8, 4.7, 4.2, 0.6, 1.2, 0.4, -0.5); });
      K.move();
    },
    at_cabinet(K) {
      K.both((k) => { K.B(0.9, 26.4, 6, 0.35, SAGE, k * 6.2, 1.4, 0); K.CY(0.34, 0.34, 25, CREAM, k * 6.2, 2.2, 3.05, 0, 0, 10); K.both((j) => leg(K, k * 5.8, j * 2.2, 1.6, HONEY, 0.8)); for (const y of [2.6, 11.6, 20.6]) { K.E(archS(K, 4, 6.4, 1.6), 0.12, 0.1, CREAM, k * 6.65, y, 0, 0, K.HP); K.E(K.heartS(0.9), 0.15, 0.1, TERRA, k * 6.85, y + 3.2, 0, 0, K.HP); } });
      for (const [y, c, c2] of [[1.6, 0xffd3cf, PINK], [10.6, 0xd5f0e0, 0xb9e4cd], [19.6, 0xe6d8fa, 0xd5c2f3]]) { K.B(12, 8.9, 0.4, 0.15, c, 0, y, -2.8); for (let x = -5; x <= 5; x += 2) K.B(0.6, 8.6, 0.12, 0.05, c2, x, y, -2.58); }
      for (const y of [1.4, 10.4, 19.4]) { K.B(12.2, 0.9, 6, 0.35, HONEYL, 0, y, 0); for (let i = -4; i <= 4; i++) K.S(0.58, CREAM, i * 1.25, y, 2.95, 1, 0.75, 0.3); }
      K.both((k) => { for (const y of [9.8, 18.8, 27.6]) { const s = new K.THREE.Shape(); s.moveTo(0, 0); s.lineTo(-k * 3, 0); s.quadraticCurveTo(-k * 0.4, -0.4, 0, -3); s.closePath(); K.E(s, 0.2, 0.08, CREAM, k * 5.8, y + 0.5, 2.7); } });
      K.CY(0.7, 0.5, 1, K.gl(TERRA), -4.8, 2.3, -1.2, 0, 0, 14); K.T(0.4, 0.13, K.gl(TERRA), -5.6, 2.8, -1.2); bloom(K, 4.8, 12.6, -1.6, 0.6, PINK); K.CY(0.1, 0.1, 1.2, SAGED, 4.8, 11.3, -1.6, 0, 0, 5); K.S(1.1, K.vi(0xffffff), 4.8, 12.4, -1.6, 1, 1.25, 1); K.CY(1.2, 1.3, 0.35, HONEY, 4.8, 11.2, -1.6, 0, 0, 16);
      [[-5.2, 3.4, TERRA], [-4.4, 3.9, MUST]].forEach(([x, h, c]) => K.B(0.75, h, 2.4, 0.15, c, x, 20.3, -1.3));
      K.B(13.8, 1, 6.8, 0.4, HONEYL, 0, 27.8, 0);
      const s = new K.THREE.Shape(); s.moveTo(-6.6, 0); s.quadraticCurveTo(-6.2, 2.4, -2.8, 2.2); s.quadraticCurveTo(0, 5.8, 2.8, 2.2); s.quadraticCurveTo(6.2, 2.4, 6.6, 0); s.closePath();
      K.E(s, 0.8, 0.3, SAGE, 0, 28.8, 2); K.E(K.heartS(1.2), 0.3, 0.2, TERRA, 0, 30.7, 2.8); K.both((k) => { K.S(0.7, K.au(BRASS), k * 6.3, 29.4, 2.4); bloom(K, k * 3.6, 29.9, 2.8, 0.8, CREAM); }); K.S(0.65, K.au(BRASS), 0, 33.3, 2);
    },
    at_sewing(K) {
      K.B(15.4, 1, 7, 0.45, HONEYL, 0, 7.1, 0); K.B(14, 1.9, 6, 0.3, CREAM, 0, 5.4, 0);
      K.both((k) => K.both((j) => leg(K, k * 6.4, j * 2.4, 5.6, HONEY, 0.75)));
      for (const [x, c, c2] of [[-4.5, SAGE, 0xc4ecd6], [0, PINK, 0xffd6d2], [4.5, SAGE, 0xc4ecd6]]) { K.B(4.1, 1.4, 0.35, 0.16, c, x, 5.65, 3.05); K.B(3.3, 0.8, 0.2, 0.08, c2, x, 5.95, 3.22); K.S(0.34, K.au(BRASS), x, 6.35, 3.5); }
      for (let i = 0; i < 13; i++) K.S(0.5, CREAM, (i - 6) * 1.15, 7.15, 3.5, 1, 0.75, 0.3);
      const m = K.gl(TERRA), b = K.au(BRASS), X = -4.4; K.B(5.6, 0.9, 2.8, 0.4, HONEY, X, 8, -0.7); K.B(5.2, 0.5, 2.4, 0.2, m, X, 8.8, -0.7); K.B(1.7, 3.2, 1.8, 0.8, m, X - 1.7, 9.1, -0.7); K.B(5.2, 1.7, 1.8, 0.8, m, X, 11.6, -0.7); K.B(1.3, 2, 1.5, 0.6, m, X + 1.9, 10.3, -0.7);
      K.CY(0.13, 0.13, 1.2, K.au(0xe4e4ee), X + 1.9, 9.3, -0.7, 0, 0, 6); K.T(1, 0.3, b, X - 2.9, 12.4, -0.7, 0, K.HP); K.CY(0.3, 0.3, 0.8, b, X - 2.6, 12.4, -0.7, 0, K.HP, 8);
      K.CY(0.5, 0.5, 1.3, SAGE, X + 0.2, 13.2, -0.7, 0, 0, 12); K.CY(0.72, 0.72, 0.22, CREAM, X + 0.2, 14.5, -0.7, 0, 0, 12); K.E(K.heartS(0.55), 0.15, 0.1, CREAM, X - 0.4, 12.4, 0.25);
      quilt(K, -1.6, 8.35, -1.8, 3.4, 5.2, 2.6, 3, 5, [LILAC, CREAM, PINK], 0.16);
      [[MUST, 4.9], [SAGE, 6.3]].forEach(([c, x]) => { K.CY(0.5, 0.5, 1, c, x, 8.1, -2.4, 0, 0, 10); K.CY(0.64, 0.64, 0.2, HONEY, x, 9.1, -2.4, 0, 0, 10); });
      K.B(12.4, 0.6, 4.6, 0.25, HONEY, 0, 1, 0); yarn(K, -3.6, 2.9, 0.2, 1.5, PINK, CREAM); yarn(K, -0.8, 2.7, 0.5, 1.3, SAGE, CREAM); lathe(K, [[0, 0], [1.5, 0], [1.9, 1.5], [1.9, 1.9], [0, 1.7]], 0xd89c62, 3.4, 1.6, 0.2, 16); K.S(0.9, MUST, 3, 3.6, 0.3); K.S(0.8, LILAC, 4.1, 3.6, 0);
    },
    at_rattan(K) {
      const c = 0xf3c98c, c2 = 0xd79a5c;
      lathe(K, [[0, 0], [3.1, 0], [3.3, 0.5], [2.4, 2], [2.5, 2.6], [4, 3.9], [4, 4.3], [0, 4.3]], c, 0, 0, 0, 28);
      for (const [r, y] of [[3.2, 0.5], [2.4, 2.2], [4, 4.1]]) K.T(r, 0.32, c2, 0, y, 0, K.HP);
      for (let i = 0; i < 16; i++) { const a = i / 16 * K.TAU; tube(K, [[Math.cos(a) * 3.2, 0.5, Math.sin(a) * 3.2], [Math.cos(a + 0.3) * 2.45, 2.3, Math.sin(a + 0.3) * 2.45], [Math.cos(a + 0.6) * 3.95, 4, Math.sin(a + 0.6) * 3.95]], 0.15, c2, 6); }
      const arc = (R, H, a0) => { const a = []; for (let i = 0; i <= 16; i++) { const t = (a0 || 0) + i / 16 * (Math.PI - 2 * (a0 || 0)); a.push([Math.cos(t) * R, 4.2 + Math.sin(t) * H, -2.7 - Math.sin(t) * 1.3]); } return a; };
      tube(K, arc(5, 9.6), 0.46, c, 32); tube(K, arc(3.8, 7.3), 0.26, c2, 26); tube(K, arc(2.4, 4.8), 0.26, c, 20);
      for (let i = 1; i < 12; i++) { const t = i / 12 * Math.PI; tube(K, [[0, 4.3, -2.7], [Math.cos(t) * 2.6, 4.2 + Math.sin(t) * 5, -3.5], [Math.cos(t) * 5, 4.2 + Math.sin(t) * 9.6, -2.7 - Math.sin(t) * 1.3]], 0.17, c, 8); }
      for (let i = 1; i < 12; i++) { const t = i / 12 * Math.PI; K.S(0.55, i % 2 ? CREAM : PINK, Math.cos(t) * 5.1, 4.2 + Math.sin(t) * 9.75, -2.5 - Math.sin(t) * 1.3, 1, 1, 0.7); }
      cush(K, 7, 6.2, 1.5, SAGE, 0, 4.1, 0.3); for (let i = 0; i < 9; i++) K.S(0.4, CREAM, (i - 4) * 0.72, 4.5, 3.35 - Math.abs(i - 4) * 0.05, 1, 1, 0.5);
      const p = K.puff(K.heartS(1.8), 0.2, 0.6, TERRA, 0, 7.7, -2.2, -0.22); p.scale.set(1.1, 1.1, 1);
    },
    at_pouf(K) {
      for (let i = 0; i < 14; i++) { const a = i / 14 * K.TAU; K.S(1.5, i % 2 ? TERRA : 0xffa79c, Math.cos(a) * 2.2, 2, Math.sin(a) * 2.2, 1, 1.3, 1); }
      K.S(2.9, 0xffa79c, 0, 2.2, 0, 1, 0.72, 1); for (const r of [0.8, 1.7, 2.6]) K.T(r, 0.24, CREAM, 0, 4.32 - r * r * 0.07, 0, K.HP);
      K.S(0.55, MUST, 0, 4.35, 0, 1, 0.6, 1);
    },
    at_basket(K) {
      lathe(K, [[0, 0], [2.6, 0], [3.3, 1.2], [3.5, 3], [3.3, 3.2], [3, 1.4], [0, 0.6]], 0xe8b478);
      for (const [r, y] of [[2.9, 0.6], [3.35, 1.5], [3.5, 2.3], [3.55, 3.1]]) K.T(r, 0.26, y > 3 ? CREAM : 0xcf9254, 0, y, 0, K.HP);
      yarn(K, -1.3, 3.2, 0.6, 1.5, PINK, CREAM); yarn(K, 1.4, 3.3, 0.4, 1.6, SAGE, CREAM); yarn(K, 0.1, 3.5, -1.3, 1.6, MUST, CREAM); yarn(K, 0.2, 4.6, 0.3, 1.2, LILAC, CREAM);
      K.both((k) => { K.CY(0.17, 0.17, 6, HONEYL, k * 1.2, 5.4, -0.4, 0, -k * 0.45, 6); K.S(0.45, TERRA, k * 2.5, 8.1, -0.4); });
      tube(K, [[-1.6, 3.4, 1.8], [-2.6, 3.4, 3.2], [-3, 0.5, 3.8], [-1, 0.3, 4.6], [1.2, 0.3, 4]], 0.18, PINK, 20);
    },
    at_ladder(K) {
      K.both((k) => { tube(K, [[k * 3.2, 0, 2.4], [k * 2.9, 17, -1.6]], 0.5, HONEY, 3); K.S(0.75, HONEYL, k * 2.9, 17.3, -1.7); });
      for (let i = 0; i < 5; i++) K.CY(0.36, 0.36, 6, HONEYL, 0, 3 + i * 3.1, 2.4 - (3 + i * 3.1) * 0.235, 0, K.HP, 8);
      const drape = (y, len, co, c2) => { const z = 2.4 - y * 0.235; quilt(K, 0, y + 0.45, z - 0.5, 5.2, 0.7, len, 4, Math.round(len / 1.3) + 1, co, 0.2); for (let i = 0; i < 9; i++) K.CY(0.12, 0.17, 1.1, c2, -2.3 + i * 0.575, y - len - 1.1, z + 0.8, 0, 0, 5); };
      drape(15.4, 6.6, [TERRA, CREAM, MUST, PINK], TERRA); drape(6.1, 3.6, [SAGE, CREAM, LILAC], SAGE);
    },
    at_stove(K) {
      const m = K.gl(0x86d3b2), d = K.gl(0x5fb392), b = K.au(BRASS);
      K.B(10.4, 0.7, 7.6, 0.3, CREAM, 0, 0, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) K.B(1.5, 0.12, 1.6, 0.05, (i + j) % 2 ? PINK : 0xffe3c4, (i - 2.5) * 1.65, 0.68, (j - 1.5) * 1.75);
      for (const x of [-2.9, 2.9]) K.both((j) => tube(K, [[x * 1.25, 0.8, j * 2.5], [x * 0.9, 1.5, j * 1.9], [x, 2.6, j * 1.8]], 0.44, b, 8));
      K.B(8.4, 8.2, 5.4, 1.5, m, 0, 2.2, 0); K.B(9.2, 0.9, 6.2, 0.4, d, 0, 10.2, 0); K.B(8.9, 0.6, 5.8, 0.25, d, 0, 2.2, 0);
      K.E(archS(K, 5.8, 5.6, 2.7), 0.4, 0.25, b, 0, 3.6, 2.85); K.E(archS(K, 4.7, 4.6, 2.2), 0.3, 0.12, 0x7a3b48, 0, 4.1, 3.1);
      const fl = (x, y, s, c, z) => { const f = new K.THREE.Shape(); f.moveTo(0, -1); f.bezierCurveTo(-1.3, -1, -1.2, 0.3, -0.5, 0.8); f.bezierCurveTo(-0.3, 1.1, -0.1, 1.5, 0.1, 1.9); f.bezierCurveTo(0.2, 1.2, 1.3, 0.6, 1, -0.3); f.bezierCurveTo(0.8, -1, 0.4, -1, 0, -1); const o = K.E(f, 0.1, 0.06, [c], x, y, z); o.scale.set(s, s, 1); };
      K.both((k) => K.CY(0.45, 0.45, 3.6, HONEY2, 0, 4.7, 3.35, 0, K.HP + k * 0.2, 8)); fl(-1.1, 5.9, 0.85, 0xff9a4a, 3.35); fl(1.1, 5.8, 0.8, 0xff9a4a, 3.35); fl(0, 6.2, 1.15, 0xffb547, 3.45); fl(0.05, 5.9, 0.65, 0xffef9e, 3.6);
      K.B(0.24, 4.4, 0.24, 0.1, b, 0, 4.1, 3.75); K.S(0.45, b, 3.4, 6, 3.2); K.both((k) => { K.S(0.4, b, k * 3.4, 9.2, 2.7); K.T(0.7, 0.16, b, k * 1.4, 2.9, 2.75); });
      K.CY(1.05, 1.05, 9, m, -1.8, 11, -1.1, 0, 0, 18); for (const y of [11.4, 15.2, 19.6]) K.T(1.1, 0.3, b, -1.8, y, -1.1, K.HP); K.N(2, 1.5, d, -1.8, 20.1, -1.1); K.S(0.4, b, -1.8, 21.8, -1.1);
      const p = K.gl(0xff9f9a); K.S(1.75, p, 1.9, 12.5, 0.6, 1, 0.85, 1); K.S(0.42, b, 1.9, 14.2, 0.6); tube(K, [[3.2, 12.4, 0.6], [4.1, 12.9, 0.6], [4.5, 14, 0.6]], 0.3, p, 10); K.T(1.25, 0.2, b, 1.9, 13.7, 0.6); K.E(K.heartS(0.5), 0.1, 0.08, CREAM, 1.9, 12.4, 2.3);
    },
    at_lamp(K) {
      const Y = 16.4, b = K.au(BRASS);
      lathe(K, [[0, 0], [2.7, 0], [2.5, 0.8], [0.9, 1.4], [0.6, 2.1], [1.15, 3.5], [0.4, 4.7], [0.4, 8.6], [0.8, 9.3], [0.4, 10], [0.4, 14.6], [0.9, 15.3], [0.35, 16], [0.35, 18], [0, 18]], CREAM, 0, 0, 0, 18); K.T(2.6, 0.24, b, 0, 0.6, 0, K.HP); for (const y of [4.7, 10]) K.T(0.62, 0.2, b, 0, y, 0, K.HP);
      lathe(K, [[4.4, 0], [4.05, 1.4], [3, 3.6], [1.8, 4.8], [0.3, 5.1]], [0xffdba4], 0, Y, 0, 28); for (let i = 0; i < 8; i++) { const a = i / 8 * K.TAU, c = Math.cos(a), s = Math.sin(a); tube(K, [[c * 4.45, Y, s * 4.45], [c * 4.1, Y + 1.4, s * 4.1], [c * 3.05, Y + 3.6, s * 3.05], [c * 1.85, Y + 4.9, s * 1.85]], 0.13, TERRA, 6); }
      K.T(4.4, 0.34, TERRA, 0, Y + 0.05, 0, K.HP); K.T(1.9, 0.26, TERRA, 0, Y + 4.8, 0, K.HP);
      for (let i = 0; i < 20; i++) { const a = i / 20 * K.TAU; K.CY(0.15, 0.24, 1.3, i % 2 ? TERRA : PINK, Math.cos(a) * 4.4, Y - 1.4, Math.sin(a) * 4.4, 0, 0, 5); }
      K.S(0.65, b, 0, Y + 5.6, 0); K.both((k) => K.S(0.75, CREAM, k * 0.75, Y + 0.2, 4.5, 1.2, 0.75, 0.4)); K.S(0.42, MUST, 0, Y + 0.2, 4.7);
    },
    at_trunk(K) {
      const box = (w, h, d, c, c2, x, y) => { K.B(w, h, d, 0.8, c, x, y, 0); K.B(w + 0.15, 0.45, d + 0.15, 0.2, c2, x, y + h * 0.62, 0); for (const k of [-1, 1]) { K.B(0.9, h + 0.15, d + 0.2, 0.25, c2, x + k * w * 0.3, y - 0.05, 0); K.B(1.3, 0.9, 0.4, 0.15, K.au(BRASS), x + k * w * 0.3, y + h * 0.45, d / 2 + 0.15); } K.T(1, 0.26, DARK, x, y + h * 0.6, d / 2 + 0.3, 0, 0); };
      box(14, 4.6, 6.8, TERRA, CREAM, 0, 0.2); box(7.6, 4.2, 6, SAGE, HONEYL, 3, 4.85);
      bloom(K, -1.6, 1.9, 3.6, 0.85, CREAM); K.E(K.heartS(0.7), 0.15, 0.1, MUST, 5.7, 6.6, 3.1);
    },
    at_hatbox(K) {
      const box = (r, h, c, c2, x, y, z, st) => { K.CY(r, r, h, c, x, y, z, 0, 0, 28); K.CY(r + 0.25, r + 0.25, 1.1, c2, x, y + h - 0.9, z, 0, 0, 28); for (let i = 0; i < 12; i++) { const a = i / 12 * K.TAU; if (st) K.B(0.7, h - 0.9, 0.16, 0.06, c2, x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0, a, 0); else K.S(0.36, c2, x + Math.sin(a) * r, y + h * 0.4, z + Math.cos(a) * r, 1, 1, 1); } };
      const bow = (x, y, z, c) => { K.both((k) => K.S(0.95, c, x + k * 0.9, y, z, 1.1, 0.7, 0.4)); K.S(0.5, MUST, x, y, z + 0.25); };
      box(3.5, 5.4, PINK, CREAM, -3.8, 0, -0.6, true); box(3, 4.6, SAGE, CREAM, -3.8, 5.6, -0.6); box(3.3, 4.6, LILAC, CREAM, 3.4, 0, -0.6); box(2.5, 2.8, TERRA, CREAM, 0, 0, 3, true);
      bow(-3.8, 9.8, 2.6, TERRA); bow(3.4, 4.2, 2.95, PINK); bow(0, 2.4, 5.6, CREAM);
    },
    at_stool(K) {
      lathe(K, [[0, 0], [2.9, 0], [2.7, 0.7], [1, 1.5], [0.8, 3], [1.4, 4.3], [2.6, 4.9], [0, 4.9]], SAGE); K.T(2.75, 0.24, HONEYL, 0, 0.5, 0, K.HP); K.T(0.95, 0.24, HONEYL, 0, 2.6, 0, K.HP);
      for (let i = 0; i < 9; i++) { const a = i / 9 * K.TAU; K.CY(1.62, 1.5, 0.85, i % 3 === 1 ? 0xffd9d2 : PINK, Math.cos(a) * 3.35, 4.85, Math.sin(a) * 3.35, 0, 0, 16); }
      K.CY(3, 3, 0.95, CREAM, 0, 4.85, 0, 0, 0, 28); K.T(3, 0.18, TERRA, 0, 5.76, 0, K.HP); for (let i = 0; i < 10; i++) { const a = i / 10 * K.TAU; K.S(0.42, MUST, Math.cos(a) * 1.7, 5.78, Math.sin(a) * 1.7, 1, 0.35, 1); } K.CY(1, 1, 0.12, MUST, 0, 5.74, 0, 0, 0, 18);
    },
    at_dried(K) {
      K.CY(0.3, 0.3, 11, HONEY2, 0, 9.4, 0.6, 0, K.HP, 8); K.both((k) => K.S(0.55, HONEYL, k * 5.6, 9.4, 0.6));
      [[-3.8, 0, [LILAC, 0xd9c2f2]], [0, -1, [TERRA, PINK]], [3.8, 0.4, [MUST, CREAM]]].forEach(([x, dy, co], n) => {
        tube(K, [[x, 9.4, 0.8], [x, 7.6, 1]], 0.12, DARK, 3);
        for (let i = -3; i <= 3; i++) { const ex = x + i * 0.62, ey = 2 + dy + Math.abs(i) * 0.5; tube(K, [[x, 7.6, 1], [x + i * 0.3, 5, 1.1], [ex, ey, 1.1]], 0.1, 0x8fae7a, 8); K.S(0.6, co[(i + 3) % 2], ex, ey, 1.2); K.S(0.42, co[(i + 4) % 2], ex - 0.25, ey + 0.9, 1.4); if (i % 2) K.S(0.45, SAGED, ex * 0.6 + x * 0.4, 4.6, 1.3, 0.5, 1.3, 0.4); }
        K.T(0.45, 0.2, n === 1 ? CREAM : TERRAD, x, 7, 1.05, K.HP); K.both((k) => K.S(0.5, n === 1 ? CREAM : TERRAD, x + k * 0.6, 7, 1.7, 1.2, 0.7, 0.4));
      });
    },
    at_frames(K) {
      const art = K.pic(512, 256, (q) => {
        q.fillStyle = '#fbd8d0'; q.fillRect(0, 0, 170, 256); K.dot(q, 85, 150, 52, '#e8a76a'); for (const k of [-1, 1]) { K.dot(q, 85 + k * 40, 104, 20, '#e8a76a'); K.dot(q, 85 + k * 40, 104, 10, '#f8c8b8'); K.dot(q, 85 + k * 18, 140, 6, '#4a2f3a'); } K.dot(q, 85, 164, 20, '#fff1dc'); K.dot(q, 85, 157, 7, '#4a2f3a');
        q.fillStyle = '#bfe3cf'; q.fillRect(171, 0, 170, 256); for (const [x, y, c] of [[215, 90, '#ff8d9c'], [285, 70, '#fff1dc'], [262, 140, '#f5c25a']]) { q.strokeStyle = '#5c9a7c'; q.lineWidth = 6; q.beginPath(); q.moveTo(256, 230); q.quadraticCurveTo(x, 180, x, y); q.stroke(); for (let i = 0; i < 5; i++) K.dot(q, x + Math.cos(i * 1.256) * 17, y + Math.sin(i * 1.256) * 17, 14, c); K.dot(q, x, y, 11, '#e8905a'); }
        q.fillStyle = '#d9cbf3'; q.fillRect(342, 0, 170, 256); K.moon(q, 420, 118, 56, '#fff0b8'); K.heart(q, 470, 190, 18, '#ff8d9c'); K.dot(q, 380, 66, 6, '#fff'); K.dot(q, 466, 60, 4, '#fff');
      });
      const pane = (geo, i, x, y, z) => { const uv = geo.attributes.uv, p = geo.attributes.position; geo.computeBoundingBox(); const b = geo.boundingBox; for (let j = 0; j < uv.count; j++) uv.setXY(j, (i + (p.getX(j) - b.min.x) / (b.max.x - b.min.x)) / 3, (p.getY(j) - b.min.y) / (b.max.y - b.min.y)); K.put(geo, art, x, y, z); };
      const G = K.au(BRASS);
      K.T(3.1, 0.55, G, -2.8, 4.4, 0.7).scale.set(1, 1.25, 1); const e = new K.THREE.CircleGeometry(3, 32); e.scale(1, 1.25, 1); pane(e, 0, -2.8, 4.4, 0.55);
      K.E(rr(K, 5.4, 5.4, 1), 0.5, 0.35, HONEY, 3.6, 6.4, 0.4); pane(new K.THREE.PlaneGeometry(4.4, 4.4), 1, 3.6, 6.4, 1.05);
      K.T(2.1, 0.45, TERRA, 2.8, 1.6, 0.9); pane(new K.THREE.CircleGeometry(2, 30), 2, 2.8, 1.6, 0.85);
      K.both((k) => K.S(0.4, G, -2.8, 4.4 + k * 4, 1.3)); K.both((k) => K.S(0.9, PINK, -2.8 + k * 0.8, 8.9, 1.2, 1.1, 0.75, 0.5)); K.S(0.5, TERRAD, -2.8, 8.9, 1.7);
    },
    at_lights(K) {
      const co = [0xffe3a0, 0xffb9a8, 0xfff2d4, 0xd2f2dd], n = 4, W = 11.4, dip = 3.9; const pts = [], P0 = (i, u) => [-W * n / 2 + (i + u) * W, -dip * 4 * u * (1 - u), 3.6];
      for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) pts.push(P0(i, j / 8)); pts.push(P0(n - 1, 1)); tube(K, pts, 0.13, HONEY2, 64);
      let c = 0; for (let i = 0; i < n; i++) for (const u of [0.2, 0.4, 0.6, 0.8]) { const p = P0(i, u); K.S(0.98, [co[c++ % 4]], p[0], p[1] - 1.5, p[2], 1, 1.25, 1); K.CY(0.38, 0.5, 0.6, HONEY, p[0], p[1] - 0.75, p[2], 0, 0, 8); }
      for (let i = 0; i <= n; i++) { K.B(0.5, 0.5, 3.8, 0.2, HONEY2, (i - n / 2) * W, -0.25, 1.9); K.S(0.7, K.au(BRASS), (i - n / 2) * W, 0, 3.7); }
    },
    at_rug(K) {
      const R = 13; for (let i = 0; i < 30; i++) { const a = i / 30 * K.TAU; K.CY(1.55, 1.55, 0.16, i % 2 ? TERRA : CREAM, Math.cos(a) * R, 0, Math.sin(a) * R, 0, 0, 16); }
      K.round(R, (q, r) => {
        const col = ['#f79a90', '#fff0dc', '#93d3b2', '#fff0dc', '#ffc75e', '#fff0dc', '#bfa2ec']; q.fillStyle = '#fde9cf'; q.fillRect(0, 0, r * 2, r * 2);
        const c = r * 2 / 8; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const n = (i * 3 + j * 5) % 7, x = i * c, y = j * c; q.fillStyle = col[n]; q.fillRect(x, y, c, c); q.strokeStyle = 'rgba(150,80,80,.38)'; q.lineWidth = 3; q.setLineDash([9, 7]); q.strokeRect(x + 9, y + 9, c - 18, c - 18); q.setLineDash([]); if ((i + j) % 2 === 0) { if (n % 2) K.heart(q, x + c / 2, y + c / 2, 20, 'rgba(240,120,116,.7)'); else { for (let k = 0; k < 5; k++) K.dot(q, x + c / 2 + Math.cos(k * 1.256) * 15, y + c / 2 + Math.sin(k * 1.256) * 15, 11, 'rgba(255,255,255,.85)'); K.dot(q, x + c / 2, y + c / 2, 10, '#f5c25a'); } } }
        q.lineWidth = 34; q.strokeStyle = '#f07f78'; q.beginPath(); q.arc(r, r, r - 17, 0, K.TAU); q.stroke(); q.lineWidth = 6; q.strokeStyle = '#fff1dc'; q.setLineDash([16, 14]); q.beginPath(); q.arc(r, r, r - 17, 0, K.TAU); q.stroke(); q.setLineDash([]);
      });
    },
    at_daisy(K) {
      for (let i = 0; i < 9; i++) { const a = i / 9 * K.TAU; K.CY(2.5, 2.5, 0.2, CREAM, Math.cos(a) * 4, 0, Math.sin(a) * 4, 0, 0, 22); K.T(1.7, 0.12, PINK, Math.cos(a) * 4.3, 0.2, Math.sin(a) * 4.3, K.HP); }
      K.CY(3.4, 3.4, 0.32, MUST, 0, 0, 0, 0, 0, 30); for (const r of [1, 2.1, 3.2]) K.T(r, 0.16, HONEYL, 0, 0.34, 0, K.HP);
    },
  };

  const paper = {
    w_atpanel(q, K) { K.fillAll(q, '#fff6e8'); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffeedb' : '#fff9f0'; q.fillRect(i * 64, 0, 64, 512); q.fillStyle = 'rgba(214,150,110,.22)'; q.fillRect(i * 64, 0, 3, 512); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(i * 64 + 3, 0, 3, 512); } K.grid(4, (x, y, i, j) => { x = (x + 32) % 512; const s = (i + j) % 2; q.strokeStyle = '#b5dcc0'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y + 4); q.lineTo(x, y + 20); q.stroke(); for (const k of [-1, 1]) { q.fillStyle = '#b5dcc0'; q.beginPath(); q.ellipse(x + k * 5, y + 14, 5, 2.6, -k * 0.6, 0, 7); q.fill(); } for (let k = 0; k < 5; k++) K.dot(q, x + Math.cos(k * 1.256) * 6, y + Math.sin(k * 1.256) * 6, 4.6, s ? '#ffc2b8' : '#e2cff5'); K.dot(q, x, y, 3.4, '#ffd37a'); }); },
    w_atbloom(q, K) { K.fillAll(q, '#f6b0a6'); K.grid(4, (x, y, i, j) => { const fl = (i + j) % 2; q.strokeStyle = '#b8dcc0'; q.lineWidth = 5; q.beginPath(); q.moveTo(x - 22, y + 24); q.quadraticCurveTo(x, y + 16, x + 24, y + 26); q.stroke(); for (let k = 0; k < 6; k++) K.dot(q, x + Math.cos(k * 1.047) * (fl ? 15 : 10), y + Math.sin(k * 1.047) * (fl ? 15 : 10), fl ? 10 : 7, fl ? '#fff0e0' : '#ffd6cf'); K.dot(q, x, y, fl ? 8 : 5, '#ffcf70'); }); },
    f_atwood(q, K) {
      K.fillAll(q, '#e2b07e'); const co = ['#e8ba8a', '#dfac7a', '#ecc295', '#d9a470'];
      for (let c = 0; c < 4; c++) for (let r = -1; r < 9; r++) { const x = c * 128, y = r * 64, up = c % 2 ? -1 : 1; q.fillStyle = co[((r + 8) % 4 + c) % 4]; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 128, y + up * 64); q.lineTo(x + 128, y + up * 64 + 64); q.lineTo(x, y + 64); q.closePath(); q.fill(); q.strokeStyle = 'rgba(150,84,44,.3)'; q.lineWidth = 2.5; q.stroke(); q.strokeStyle = 'rgba(176,108,60,.1)'; q.lineWidth = 2; for (const t of [20, 42]) { q.beginPath(); q.moveTo(x + 10, y + t + up * 5); q.lineTo(x + 118, y + t + up * 59); q.stroke(); } }
      q.fillStyle = 'rgba(176,108,60,.2)'; for (let c = 0; c < 4; c++) q.fillRect(c * 128 - 1, 0, 3, 512); q.fillRect(510, 0, 2, 512);
    },
    f_tile_at(q, K) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128, y = j * 128; q.fillStyle = (i + j) % 2 ? '#cfe8da' : '#fff0dc'; q.fillRect(x, y, 128, 128); q.strokeStyle = '#e8c9a8'; q.lineWidth = 4; q.strokeRect(x, y, 128, 128); if ((i + j) % 2 === 0) { for (let k = 0; k < 4; k++) K.dot(q, x + 64 + Math.cos(k * 1.571) * 17, y + 64 + Math.sin(k * 1.571) * 17, 13, '#f4b8ae'); K.dot(q, x + 64, y + 64, 9, '#f5c25a'); } else K.dot(q, x + 64, y + 64, 6, '#fff8ea'); } },
  };

  function shell(K, S) {
    const RX = S.RX, H = S.H, Z = S.Z0, len = 62, zc = Z + len / 2, EV = 30, PX = 6, sl = (x) => EV + (RX - x) * (H - EV) / (RX - PX);
    K.B(RX * 2, 9.4, 0.3, 0.1, SAGE, 0, 1.6, Z + 0.15);
    for (let x = -RX + 3.1; x < RX; x += 6.2) { K.B(5, 6.2, 0.2, 0.1, 0xc4ecd6, x, 3, Z + 0.35); K.B(4, 5.2, 0.16, 0.07, 0xabdfc4, x, 3.5, Z + 0.46); }
    K.B(RX * 2, 1, 0.58, 0.25, HONEYL, 0, 10.8, Z + 0.3);
    K.both((k) => {
      K.E(K.poly([[k * RX, EV], [k * RX, H], [k * PX, H]]), 0.2, 0, HONEYL, 0, 0, Z + 0.1);
      const a = Math.atan2(H - EV, RX - PX), L = Math.hypot(H - EV, RX - PX), beam = (off, w, c, d) => K.B(L + 2, w, d, 0.24, c, k * ((RX + PX) / 2 + Math.sin(a) * off), (EV + H) / 2 + Math.cos(a) * off - w / 2, Z + 0.3, 0, 0, -k * a);
      for (const o of [3.4, 6.2, 9]) beam(o, 0.2, HONEY, 0.2);
      beam(0, 2, HONEY, 0.58); beam(-1.25, 0.5, CREAM, 0.5);
      for (const x of [12, 18, 24]) { K.S(0.5, K.au(BRASS), k * x, sl(x), Z + 0.62, 1, 1, 0.5); }
      K.B(2, EV + 1, 0.58, 0.25, HONEY, k * (RX - 1), 0, Z + 0.3); K.B(0.5, EV, 0.5, 0.2, CREAM, k * (RX - 2.3), 1.6, Z + 0.3);
      tube(K, [[k * (RX - 1.6), 23, Z + 0.35], [k * (RX - 3.4), 28, Z + 0.35], [k * (RX - 7.6), sl(RX - 7.6) - 0.6, Z + 0.35]], 0.26, HONEY, 10);
    });
    K.both((k) => {
      const X = k * RX;
      K.B(0.4, 9.4, len, 0.15, SAGE, X - k * 0.2, 1.6, zc); K.B(0.9, 1, len, 0.3, HONEYL, X - k * 0.4, 10.8, zc);
      for (let z = Z + 4; z < Z + len; z += 6.2) K.B(0.25, 6.2, 4.8, 0.1, 0xc4ecd6, X - k * 0.45, 3, z);
      K.B(0.3, H - EV, len, 0.1, HONEYL, X - k * 0.15, EV, zc); K.B(1.5, 1.7, len, 0.5, HONEY, X - k * 0.6, 28.6, zc);
      for (let z = Z + 11; z < Z + len; z += 12) { K.B(1.1, 28.8, 1.5, 0.4, HONEY, X - k * 0.45, 0, z); K.S(0.5, K.au(BRASS), X - k * 1.4, 29.4, z); }
      [[-14.5, PINK, CREAM], [-3, LILAC, 0xe2d2f8], [9, TERRA, PINK], [21, MUST, CREAM]].forEach(([z, c, c2]) => { const x = X - k * 1.7; tube(K, [[x, 28.6, z], [x, 26, z]], 0.12, HONEY2, 2); for (let i = 0; i < 7; i++) { const g = i / 7 * K.TAU, r = i ? 1.15 : 0; tube(K, [[x, 26.2, z], [x + Math.cos(g) * r, 21.8 - (i % 2) * 0.6, z + Math.sin(g) * r]], 0.1, 0x9cc48a, 2); K.S(0.72, i % 2 ? c : c2, x + Math.cos(g) * r, 21.4 - (i % 2) * 0.6, z + Math.sin(g) * r); } K.T(0.42, 0.22, TERRA, x, 25.2, z, K.HP); });
    });
  }

  const T = (y, x0, x1, z0, z1) => ({ y, b: [x0, x1, z0, z1] });
  P.addRoom({
    n: 1, name: '다락방', wall: 'w_base1', floor: 'f_base1', cost: 0.8, skirt: HONEYL,
    size: { RX: 31, ZF: 34, H: 44, W: 24.5, HV: 29.5, cy: 11.5 },
    lamp: { sky: '#fff8f6', ground: '#f2d8dc', hemi: 1.06, tint: '#ffe8cc', sun: 0.98 },
    paper, make: Object.fromEntries(Object.keys(make).map((k) => [k, (K) => make[k](lite(K))])), shell: (K, S) => shell(lite(K), S),
    items: (F) => [
      F('at_roundwin', '노을 창문', 'hang', 'hang', 900, 13),
      F('at_house', '다락 인형집', 'table', 'floor', 880, 13, [T(5.3, -5, 5, -0.6, 0.5), T(13.8, -5, 5, -0.6, 0.5), T(22.5, -2.55, 2.55, -0.6, 0.5)]),
      F('at_bunk', '이층 침대', 'seat', 'floor', 850, 12, [T(5.6, -5.4, 5.4, -1.2, 1.6), T(17, -5.4, 5.4, -1.2, 1.2)]),
      F('at_cabinet', '수집가 진열장', 'table', 'floor', 780, 12, [T(2.3, -2.6, 2.6, -0.4, 0.8), T(11.3, -2.6, 2.6, -0.4, 0.8), T(20.3, -2.6, 2.6, -0.4, 0.8)]),
      F('at_stairs', '계단 서랍장', 'table', 'floor', 620, 11, [T(3.3, -5, 5, 4.4, 5.2), T(6.5, -5, 5, -0.2, 0.6), T(9.7, -5, 5, -4.7, -4)]),
      F('at_bench', '창가 벤치', 'table', 'floor', 560, 10, [T(7.25, -8, 8, -1.8, -0.8), T(3.72, -8, 8, 3.4, 4.2)]),
      F('at_swing', '밧줄 선반', 'table', 'hang', 420, 11, [T(1.15, -5, 5, 3, 3.8)]),
      F('at_sewing', '재봉틀 탁자', 'table', 'floor', 460, 9, [T(8.1, 0.9, 5.9, 0.2, 1)]),
      F('at_trunk', '여행 가방 탑', 'table', 'floor', 320, 9, [T(9.05, 0.4, 5.6, -0.4, 0.6), T(4.8, -4.4, -3.6, -0.4, 0.8)]),
      F('at_hatbox', '모자 상자 탑', 'table', 'floor', 340, 9, [T(10.2, -4, -3.6, -0.8, -0.4), T(4.6, 3.2, 3.6, -0.8, -0.4), T(2.8, -0.2, 0.2, 2.8, 3.2)]),
      F('at_stool', '꽃잎 탁자', 'table', 'floor', 240, 8, [T(5.85, -2.8, 2.8, -0.4, 0.4)]),
      F('at_rattan', '라탄 의자', 'seat', 'floor', 420, 10, [T(5.6, -0.5, 0.5, 0.2, 1)]),
      F('at_pouf', '뜨개 푸프', 'seat', 'floor', 220, 8, [T(4.4, -0.4, 0.4, -0.3, 0.3)]),
      F('at_stove', '민트 난로', 'light', 'floor', 580, 11),
      F('at_lamp', '태슬 스탠드', 'light', 'floor', 360, 9),
      F('at_lights', '다락 줄 전구', 'light', 'fix', 300, 8),
      F('at_basket', '털실 바구니', 'prop', 'small', 180, 8),
      F('at_ladder', '담요 사다리', 'prop', 'floor', 280, 8),
      F('at_dried', '드라이플라워', 'hang', 'hang', 230, 8),
      F('at_frames', '액자 세트', 'hang', 'hang', 350, 9),
      F('at_rug', '패치워크 깔개', 'rug', 'rug', 400, 9),
      F('at_daisy', '데이지 깔개', 'rug', 'rug', 200, 8),
      F('w_atpanel', '크림 꽃벽지', 'wall', 'paper', 250, 8),
      F('w_atbloom', '코랄 꽃벽지', 'wall', 'paper', 300, 10),
      F('f_atwood', '헤링본 마루', 'floor', 'paper', 260, 8),
      F('f_tile_at', '민트 꽃타일', 'floor', 'paper', 340, 11),
    ],
    scale: { at_hatbox: 0.85, at_basket: 0.85, at_stove: 0.9, at_trunk: 0.9, at_stool: 0.92 },
    light: { at_stove: [0, 6, 4.5], at_lamp: [0, 17.4, 3] },
    use: {
      at_bunk: { do: 'sleep', to: [-1, 0], head: [-5.4, 0], mat: [-7.4, 7.4, -4.6, 3], cloth: 0xc3a6f0 },
      at_bench: { do: ['read', 0] },      // 디딤단까지 앉으면 뒤에 앉은 인형의 얼굴이 가린다
      at_rattan: { do: 'sit' },
      at_pouf: { do: 'doze', front: true },
      at_house: { do: ['tea', 'read', 'sit'] },      // 층마다 하는 일이 다르다
      at_swing: { do: 'swing', pivot: [0, 9.8, 1.4], swing: { axis: 'x', amp: 0.09, per: 2.4 } },
      at_stove: { go: [{ do: 'warm', at: [-7.4, 5.4], face: 0.8 }, { do: 'warm', at: [7.4, 5.4], face: -0.8 }] },
      at_stool: { go: [{ do: 'tea', at: [-7.6, 2.4], face: 0.7 }, { do: 'tea', at: [7.6, 2.4], face: -0.7 }] },
      at_lamp: { go: [{ do: 'read', at: [-5, 6.2], face: 0.2 }] },
    },
    start: [['at_roundwin', 0, 11.2, 0, 0], ['at_bunk', -20.6, 0, -13.2, 0], ['at_trunk', 20.6, 0, -13.4, 0]],
    en: {
      '다락방': 'Attic Room', '노을 창문': 'Sunset Window', '창가 벤치': 'Window Bench', '이층 침대': 'Bunk Bed', '수집가 진열장': 'Curio Cabinet', '계단 서랍장': 'Stair Drawers', '다락 인형집': 'Attic Dollhouse', '밧줄 선반': 'Rope Shelf', '재봉틀 탁자': 'Sewing Table', '여행 가방 탑': 'Suitcase Stack', '모자 상자 탑': 'Hatbox Tower', '꽃잎 탁자': 'Petal Table', '라탄 의자': 'Rattan Chair', '뜨개 푸프': 'Knit Pouf', '민트 난로': 'Mint Stove', '태슬 스탠드': 'Fringe Lamp', '다락 줄 전구': 'Attic Lights', '털실 바구니': 'Yarn Basket', '담요 사다리': 'Blanket Ladder', '드라이플라워': 'Dried Flowers', '액자 세트': 'Photo Frames', '패치워크 깔개': 'Patchwork Rug', '데이지 깔개': 'Daisy Rug', '크림 꽃벽지': 'Cream Blooms', '코랄 꽃벽지': 'Coral Blooms', '헤링본 마루': 'Herringbone', '민트 꽃타일': 'Mint Tiles',
    },
  });
})();

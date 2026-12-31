'use strict';
(function () {
  const HP = Math.PI / 2;
  const P = window.PC;
  if (!P || !P.addRoom) return;

  const GOLD = 0xffbf52, GOLD2 = 0xffd67c, CREAM = 0xfff6ea, IVORY = 0xfffaf0, WOOD = 0x8f4260, WOOD2 = 0x6c2d4e,
    BERRY = 0xcf3f7c, ROSE = 0xf29ab9, BLUSH = 0xffe9e6, BLUSH2 = 0xffc9d3, PURPLE = 0x7d58cc, LILAC = 0xb99fec, NAVY = 0x3a2c66;

  const V = (K, x, y, z) => new K.THREE.Vector3(x, y, z);
  const ball = (K, r, c, x, y, z, sx, sy, sz, rz) => { const o = K.put(r < 0.45 ? new K.THREE.IcosahedronGeometry(r, c && c.m === 'gloss' ? 0 : 1) : new K.THREE.SphereGeometry(r, r > 1.5 ? 16 : 10, r > 1.5 ? 10 : 7), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
  const ring = (K, R, r, c, x, y, z, rx, ry) => K.put(new K.THREE.TorusGeometry(R, r, 6, 22), c, x, y, z, rx, ry);
  const bx = (K, w, h, d, c, x, y, z, rx, ry, rz) => K.put(new K.THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, rx, ry, rz);
  const lathe = (K, pts, c, x, y, z, seg) => K.put(new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), seg || 18), c, x, y, z);
  const ribs = (K, pts, n, amp, c, x, y, z) => { const g = new K.THREE.LatheGeometry(pts.map((p) => new K.THREE.Vector2(p[0], p[1])), n * 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 - amp * (1 - Math.abs(Math.sin(a * n / 2))); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return K.put(g, c, x, y, z); };
  const tube = (K, pts, r, c, seg) => K.put(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(pts.map((p) => V(K, p[0], p[1], p[2]))), seg || 16, r, 7), c, 0, 0, 0);
  const curl = (K, x, y, z, r, k, th) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * K.TAU * 1.35, q = r * (1 - i / 19); p.push([x + k * (Math.cos(a) * q - r), y + Math.sin(a) * q, z]); } tube(K, p, th || 0.16, K.au(GOLD), 18); };
  const leg = (K, x, z, h, kx, kz) => { tube(K, [[x, h, z], [x + kx * 0.55, h * 0.72, z + kz * 0.55], [x + kx * 0.1, h * 0.35, z + kz * 0.1], [x + kx * 0.45, 0.35, z + kz * 0.45]], 0.42, K.au(GOLD), 10); ball(K, 0.55, K.au(GOLD), x + kx * 0.5, 0.45, z + kz * 0.5, 1, 0.8, 1); ball(K, 0.62, K.au(GOLD2), x + kx * 0.15, h - 0.5, z + kz * 0.15); };
  const rectP = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
  const archP = (w, h, r, n) => { const a = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= (n || 14); i++) { const t = i / (n || 14) * Math.PI; a.push([Math.cos(t) * w / 2, h + Math.sin(t) * r]); } return a; };
  const ovalP = (a, b, n) => { const o = []; for (let i = 0; i < (n || 28); i++) { const t = i / (n || 28) * Math.PI * 2; o.push([Math.cos(t) * a, Math.sin(t) * b]); } return o; };
  const archO = (w, h, r, n) => archP(w, h, r, n).slice(1).concat([[-w / 2, 0]]);
  const sweep = (K, pts, closed, prof, c, x, y, z, rx, ry) => {
    const n = pts.length, m = closed ? n : n - 1, A = [], N = [], I = [], nr = [], pn = [], q = prof.length - 1;
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; nr.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); }
    for (let j = 0; j < q; j++) { const dx = prof[j + 1][0] - prof[j][0], dz = prof[j + 1][1] - prof[j][1], l = Math.hypot(dx, dz) || 1; pn.push([-dz / l, dx / l]); }
    const at = (i) => { const a = nr[closed ? (i - 1 + n) % n : Math.max(i - 1, 0)], b = nr[closed ? i % n : Math.min(i, m - 1)], l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, u = [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; return { u, k: 1 / Math.max(u[0] * a[0] + u[1] * a[1], 0.35), s: a[0] * b[0] + a[1] * b[1] > 0.75 }; };
    const nn = (j, e) => { const a = pn[j], b = pn[e ? j + 1 : j - 1]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.35) return a; const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
    for (let i = 0; i < m; i++) { const a = at(i), b = at(i + 1); for (let j = 0; j < q; j++) { const s = A.length / 3; for (const [v, w, k, e] of [[pts[i], a, j, 0], [pts[(i + 1) % n], b, j, 0], [pts[(i + 1) % n], b, j + 1, 1], [pts[i], a, j + 1, 1]]) { A.push(v[0] + w.u[0] * w.k * prof[k][0], v[1] + w.u[1] * w.k * prof[k][0], prof[k][1]); const h = w.s ? w.u : nr[i], t = nn(j, e); N.push(h[0] * t[0], h[1] * t[0], t[1]); } I.push(s, s + 3, s + 2, s, s + 2, s + 1); } }
    const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new K.THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return K.put(g, c, x, y, z, rx, ry);
  };
  const bead = (t, h) => [0, 1, 2, 3, 4].map((i) => [-t / 2 * Math.cos(i / 4 * Math.PI), h * Math.sin(i / 4 * Math.PI)]);
  const FRAME = [[0, 0], [0, 0.35], [0.12, 0.5], [0.35, 0.42], [0.5, 0.55], [0.75, 0.95], [1.05, 1.2], [1.35, 1.15], [1.55, 0.85], [1.62, 0.5], [1.78, 0.42], [1.85, 0]], sc = (p, a, b) => p.map((v) => [v[0] * a, v[1] * (b || a)]);
  const dome = (K, pts, h, c, x, y, z, rx, ry, rz, lv) => {
    let a = pts.map((p) => p.isVector2 ? [p.x, p.y] : p).filter((p, i, L) => !i || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 1e-4); if (Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) < 1e-4) a.pop();
    let s = 0; a.forEach((p, i) => { const q = a[(i + 1) % a.length]; s += p[0] * q[1] - q[0] * p[1]; }); if (s < 0) a.reverse();
    const n = a.length, cx = a.reduce((v, p) => v + p[0], 0) / n, cy = a.reduce((v, p) => v + p[1], 0) / n, A = [], I = [], L = lv || [1, 0.88, 0.6];
    for (const t of L) for (const p of a) A.push(cx + (p[0] - cx) * t, cy + (p[1] - cy) * t, h * Math.sqrt(1 - t * t)); A.push(cx, cy, h);
    for (let j = 0; j < L.length; j++) for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + (i + 1) % n; if (j < L.length - 1) I.push(p, q, q + n, p, q + n, p + n); else I.push(p, q, L.length * n); }
    const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.computeVertexNormals(); return K.put(g, c, x, y, z, rx, ry, rz);
  };
  const jewel = (K, r, c, x, y, z, rx, ry) => dome(K, K.heartS(r).getPoints(6), r * 0.55, c, x, y, z, rx, ry);
  const leafP = (l, w) => [[0, 0], [w * 0.4, l * 0.2], [w * 0.5, l * 0.5], [w * 0.28, l * 0.8], [0, l], [-w * 0.28, l * 0.8], [-w * 0.5, l * 0.5], [-w * 0.4, l * 0.2]];
  const leaf = (K, l, w, c, x, y, z, rz, rx) => dome(K, leafP(l, w), w * 0.28, c, x, y, z, rx, 0, rz, [1, 0.6]);
  const laurel = (K, x, y, z, k, n, s, c) => { for (let i = 0; i < n; i++) { const u = i / n, px = x + k * (i * s * 0.62), py = y + Math.sin(u * 2.2) * s * 0.5; for (const e of [-1, 1]) leaf(K, s * (1.05 - u * 0.35), s * 0.5, c, px, py, z, -k * (HP + e * 0.62)); } leaf(K, s * 0.8, s * 0.36, c, x + k * n * s * 0.62, y + Math.sin(2.2) * s * 0.5, z, -k * HP); };
  const fan = (K, R, n, c1, c2, x, y, z, h, span) => { const w = R * (span || Math.PI) / n; for (let i = 0; i < n; i++) dome(K, [[-w * 0.1, 0], [w * 0.1, 0], [w * 0.46, R * 0.72], [w * 0.42, R * 0.9], [w * 0.22, R], [-w * 0.22, R], [-w * 0.42, R * 0.9], [-w * 0.46, R * 0.72]], h, i % 2 ? c2 : c1, x, y, z, 0, 0, ((n - 1) / 2 - i) / n * (span || Math.PI), [1, 0.82, 0.5]); };
  const pillow = (K, w, h, d, c, x, y, z, rx, ry, rz, e) => {
    const sp = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p), A = [], N = [], I = [], a = 24, b = 12, e1 = e || 0.5, e2 = 0.3;
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const f = (j / b - 0.5) * Math.PI, t = i / a * Math.PI * 2, cf = Math.cos(f), sf = Math.sin(f), ct = Math.cos(t), st = Math.sin(t); A.push(w / 2 * sp(cf, e1) * sp(ct, e2), h / 2 * sp(sf, e1), d / 2 * sp(cf, e1) * sp(st, e2)); const n = V(K, sp(cf, 2 - e1) * sp(ct, 2 - e2) / w, sp(sf, 2 - e1) / h, sp(cf, 2 - e1) * sp(st, 2 - e2) / d).normalize(); N.push(n.x, n.y, n.z); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = j * (a + 1) + i, q = p + a + 1; I.push(p, q, q + 1, p, q + 1, p + 1); }
    const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(A, 3)); g.setAttribute('normal', new K.THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return K.put(g, c, x, y + h / 2, z, rx, ry, rz);
  };
  const tuft = (K, w, h, nx, ny, d, c, x, y, z, rx) => {
    const g = new K.THREE.PlaneGeometry(w, h, nx * 6, ny * 6), p = g.attributes.position, f = (u) => Math.min(1, Math.max(0, u)), bs = [];
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) / w + 0.5) * nx, v = (p.getY(i) / h + 0.5) * ny, e = f(Math.min(u, nx - u) * 1.6) * f(Math.min(v, ny - v) * 1.6); p.setZ(i, d * e * (0.25 + 0.75 * Math.pow(Math.abs(Math.sin((u + v) * Math.PI) * Math.sin((u - v) * Math.PI)), 0.42))); }
    g.computeVertexNormals(); K.put(g, c, x, y, z, rx);
    for (let j = 1; j < ny * 2; j++) for (let i = 1; i < nx * 2; i++) if (i % 2 === j % 2) { const px = (i / 2 / nx - 0.5) * w, py = (j / 2 / ny - 0.5) * h; ball(K, 0.27, K.au(GOLD2), x + px, y + py * Math.cos(rx || 0), z + d * 0.45 + py * Math.sin(rx || 0), 1, 1, 0.7); }
  };
  const turned = (K, f, x, y, z, ry, rz) => { const m = K.put(new K.THREE.BufferGeometry(), 0), g = m.parent; g.remove(m); const n = g.children.length; f(); const G = new K.THREE.Group(); g.children.slice(n).forEach((o) => G.add(o)); G.position.set(x, y, z); G.rotation.set(0, ry || 0, rz || 0); g.add(G); return G; };
  const ledge = (K, w, d, h, r, c, x, y, z) => {
    const a = [[-w / 2, 0], [-w / 2, -d + r]]; for (let i = 1; i <= 6; i++) { const t = Math.PI + i / 6 * HP; a.push([-w / 2 + r + Math.cos(t) * r, -d + r + Math.sin(t) * r]); } for (let i = 0; i <= 6; i++) { const t = HP * 3 + i / 6 * HP; a.push([w / 2 - r + Math.cos(t) * r, -d + r + Math.sin(t) * r]); } a.push([w / 2, 0]);
    K.put(new K.THREE.ShapeGeometry(K.poly(a)), c, x, y + h, z, -HP); sweep(K, a, false, [[0, h], [0.18, h * 0.86], [0.2, h * 0.55], [0, h * 0.4], [-0.5, 0]], c, x, y, z, -HP); sweep(K, a, false, [[0.05, h * 0.5], [0.3, h * 0.42], [0.36, h * 0.26], [0.26, h * 0.1], [0, 0]], K.au(GOLD), x, y, z, -HP);
  };
  const mix = (K, a, b, t) => new K.THREE.Color(a).lerp(new K.THREE.Color(b), t).getHex();
  const rose = (K, x, y, z, r, c, rx, ry) => { const L = [[7, 0.62, 0, 0.5, 0.18], [5, 0.36, 0.3, 0.42, 0], [3, 0.14, 0.52, 0.32, -0.2]]; turned(K, () => { for (const [n, q, d, s, t] of L) for (let i = 0; i < n; i++) { const a = i / n * K.TAU + d * 3; dome(K, [0, 1, 2, 3, 4, 5, 6].map((j) => [Math.cos(j / 7 * K.TAU) * r * s, Math.sin(j / 7 * K.TAU) * r * s * 1.05]), r * 0.3, t > 0 ? mix(K, c, 0xffffff, t + (i % 2) * 0.12) : mix(K, c, 0x9a1f55, -t + (i % 2) * 0.08), Math.cos(a) * q * r, Math.sin(a) * q * r, d * r, 0, 0, a, [1, 0.65]); } ball(K, r * 0.62, mix(K, c, 0xffffff, 0.1), 0, 0, -r * 0.2, 1, 1, 0.6); }, x, y, z, ry || 0).rotation.x = rx || 0; };
  const critter = (K, q, x, y, r, kind, body) => {
    const d = K.dot; if (kind === 'bunny') for (const k of [-1, 1]) { q.fillStyle = body; q.beginPath(); q.ellipse(x + k * r * 0.45, y - r * 1.25, r * 0.28, r * 0.75, k * 0.18, 0, K.TAU); q.fill(); q.fillStyle = '#ffadc6'; q.beginPath(); q.ellipse(x + k * r * 0.45, y - r * 1.25, r * 0.13, r * 0.52, k * 0.18, 0, K.TAU); q.fill(); }
    else if (kind === 'bear') for (const k of [-1, 1]) { d(q, x + k * r * 0.72, y - r * 0.7, r * 0.38, body); d(q, x + k * r * 0.72, y - r * 0.7, r * 0.2, '#ffc9a8'); }
    else for (const k of [-1, 1]) { q.fillStyle = body; q.beginPath(); q.moveTo(x + k * r * 0.95, y - r * 0.2); q.lineTo(x + k * r * 0.75, y - r * 1.2); q.lineTo(x + k * r * 0.2, y - r * 0.85); q.fill(); }
    d(q, x, y, r, body); d(q, x, y + r * 0.34, r * 0.46, '#fff7ee');
    for (const k of [-1, 1]) { d(q, x + k * r * 0.4, y - r * 0.05, r * 0.14, '#3a2348'); d(q, x + k * r * 0.36, y - r * 0.1, r * 0.045, '#fff'); d(q, x + k * r * 0.63, y + r * 0.26, r * 0.15, 'rgba(255,110,150,.55)'); }
    K.heart(q, x, y + r * 0.22, r * 0.11, '#e4608a');
  };
  const royal = (K) => (q) => {
    const d = K.dot, W = 512, H = 612, rr = (...a) => q.roundRect ? q.roundRect(...a) : q.rect(...a.slice(0, 4)), g = (x, y, r0, r1, a, b) => { const o = q.createRadialGradient(x, y, r0, x, y, r1); o.addColorStop(0, a); o.addColorStop(1, b); return o; };
    q.fillStyle = g(270, 230, 30, 430, '#b792ea', '#432a80'); q.fillRect(0, 0, W, H);
    q.fillStyle = 'rgba(38,24,84,.45)'; q.beginPath(); rr(352, 96, 116, 250, 58); q.fill(); K.moon(q, 408, 168, 32, '#ffeaa8'); for (const p of [[380, 230], [436, 214], [418, 262], [386, 286]]) d(q, p[0], p[1], 3, '#fff3cf');
    q.strokeStyle = '#e9bd62'; q.lineWidth = 8; q.beginPath(); rr(352, 96, 116, 250, 58); q.stroke();
    for (let i = 0; i < 6; i++) { q.fillStyle = ['#c23a72', '#a52d62', '#d5548a', '#b5356b', '#98275a', '#c8467c'][i]; q.beginPath(); q.moveTo(i * 34 - 10, 0); q.lineTo(i * 34 + 40, 0); q.bezierCurveTo(i * 26 + 40, 190, 78 + i * 3, 260, 62 + i * 3, 330); q.lineTo(40 + i * 3, 330); q.bezierCurveTo(30, 240, i * 26 - 12, 170, i * 34 - 10, 0); q.fill(); }
    q.fillStyle = '#b5356b'; q.beginPath(); q.moveTo(0, 0); q.lineTo(34, 0); q.quadraticCurveTo(28, 220, 60, 330); q.quadraticCurveTo(84, 480, 30, 612); q.lineTo(0, 612); q.fill(); q.fillStyle = '#d5548a'; q.beginPath(); q.moveTo(42, 336); q.quadraticCurveTo(74, 470, 34, 612); q.lineTo(12, 612); q.quadraticCurveTo(48, 460, 42, 336); q.fill();
    q.fillStyle = '#f2c469'; q.beginPath(); rr(28, 318, 62, 20, 10); q.fill(); d(q, 82, 350, 12, '#ffe3a0'); for (let i = 0; i < 5; i++) { q.fillStyle = i % 2 ? '#f2c469' : '#ffe3a0'; q.fillRect(70 + i * 5, 358, 5, 34); }
    q.fillStyle = g(256, 470, 30, 260, '#ee5f9a', '#a52763'); q.beginPath(); q.moveTo(46, 612); q.bezierCurveTo(64, 450, 160, 404, 256, 404); q.bezierCurveTo(352, 404, 448, 450, 466, 612); q.fill();
    q.strokeStyle = 'rgba(120,20,76,.35)'; q.lineWidth = 9; for (const k of [-1, 1]) for (const o of [70, 116, 160]) { q.beginPath(); q.moveTo(256 + k * o, 446 + o * 0.16); q.quadraticCurveTo(256 + k * (o + 24), 530, 256 + k * (o + 26), 612); q.stroke(); }
    q.fillStyle = '#fff3e2'; q.beginPath(); q.moveTo(206, 440); q.lineTo(306, 440); q.lineTo(296, 612); q.lineTo(216, 612); q.fill(); q.fillStyle = '#f0c566'; q.fillRect(206, 440, 9, 172); q.fillRect(297, 440, 9, 172); for (const y of [536, 578]) d(q, 256, y, 8, '#f0c566');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const t = i / 14, x = 116 + t * 280, y = 446 - Math.sin(t * Math.PI) * 26 + r * 26 + Math.abs(t - 0.5) * 26; d(q, x, y, 25, r ? '#fffaf4' : '#efe2ee'); } for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; q.fillStyle = '#6a4a86'; q.beginPath(); q.ellipse(118 + t * 276, 466 - Math.sin(t * Math.PI) * 24 + Math.abs(t - 0.5) * 26, 5, 10, 0, 0, K.TAU); q.fill(); }
    const fur = (x, y, rx, ry, a, c1) => { for (let i = 0; i < 46; i++) { const t = i / 46 * K.TAU, ox = Math.cos(t) * rx, oy = Math.sin(t) * ry; d(q, x + ox * Math.cos(a) - oy * Math.sin(a), y + ox * Math.sin(a) + oy * Math.cos(a), 8, c1); } q.fillStyle = c1; q.beginPath(); q.ellipse(x, y, rx + 2, ry + 2, a, 0, K.TAU); q.fill(); };
    for (const k of [-1, 1]) { fur(256 + k * 62, 140, 33, 84, k * 0.17, '#fbeee6'); q.fillStyle = '#f7a3bf'; q.beginPath(); q.ellipse(256 + k * 62, 146, 17, 62, k * 0.17, 0, K.TAU); q.fill(); q.fillStyle = '#ffc3d4'; q.beginPath(); q.ellipse(256 + k * 59, 154, 10, 48, k * 0.17, 0, K.TAU); q.fill(); }
    fur(256, 304, 130, 114, 0, '#f6e6e2'); q.fillStyle = g(230, 262, 20, 170, '#fffdf8', '#f3dedd'); q.beginPath(); q.ellipse(256, 304, 128, 112, 0, 0, K.TAU); q.fill();
    q.fillStyle = '#ffffff'; q.beginPath(); q.ellipse(256, 350, 44, 31, 0, 0, K.TAU); q.fill();
    for (const k of [-1, 1]) { const x = 256 + k * 58; q.fillStyle = g(x + k * 26, 350, 2, 30, 'rgba(255,120,160,.75)', 'rgba(255,120,160,0)'); q.fillRect(x + k * 26 - 30, 320, 60, 60); q.fillStyle = '#2a1636'; q.beginPath(); q.ellipse(x, 310, 21, 25, 0, 0, K.TAU); q.fill(); q.fillStyle = '#7a4cb4'; q.beginPath(); q.ellipse(x, 321, 14, 11, 0, 0, K.TAU); q.fill(); d(q, x - 7, 300, 8.5, '#ffffff'); d(q, x + 8, 318, 4, '#ffffff'); }
    K.heart(q, 256, 338, 12, '#e8608f'); q.strokeStyle = '#9a4a68'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); q.arc(244, 354, 12, 0.2, 2.6); q.stroke(); q.beginPath(); q.arc(268, 354, 12, 0.5, 2.9); q.stroke();
    q.fillStyle = '#c23a72'; q.beginPath(); q.ellipse(256, 178, 56, 44, 0, Math.PI, K.TAU); q.fill();
    q.fillStyle = '#f2bd52'; q.beginPath(); q.moveTo(184, 212); q.lineTo(172, 132); q.lineTo(214, 170); q.lineTo(256, 106); q.lineTo(298, 170); q.lineTo(340, 132); q.lineTo(328, 212); q.quadraticCurveTo(256, 188, 184, 212); q.fill(); q.fillStyle = '#ffe08e'; q.beginPath(); q.moveTo(256, 118); q.lineTo(276, 176); q.lineTo(236, 176); q.fill(); q.fillStyle = '#ffd876'; q.beginPath(); q.moveTo(182, 226); q.lineTo(180, 200); q.quadraticCurveTo(256, 172, 332, 200); q.lineTo(330, 226); q.quadraticCurveTo(256, 198, 182, 226); q.fill();
    for (const p of [[172, 130, 11, '#fff0c0'], [256, 102, 14, '#ff6f9f'], [340, 130, 11, '#fff0c0'], [206, 206, 8, '#5fd0b8'], [306, 206, 8, '#5fd0b8']]) { d(q, p[0], p[1], p[2], p[3]); d(q, p[0] - p[2] * 0.3, p[1] - p[2] * 0.35, p[2] * 0.3, '#ffffff'); } K.heart(q, 256, 194, 13, '#ff5f94');
    K.heart(q, 256, 486, 30, '#f2bd52'); K.heart(q, 256, 485, 20, '#ff5f94'); d(q, 247, 478, 5, '#ffffff');
    q.fillStyle = g(256, 290, 230, 430, 'rgba(40,16,70,0)', 'rgba(40,16,70,.5)'); q.fillRect(0, 0, W, H);
  };

  const make = {
    ha_fire(K) {
      const m = K.gl(0xf0d6d8), m2 = K.gl(0xe9b2c4), au = K.au(GOLD), a2 = K.au(GOLD2);
      K.B(24, 1.2, 7.4, 0.4, m2, 0, 0, 0.5);
      bx(K, 13.4, 9.6, 0.5, 0x3a1c36, 0, 0.6, -2.4); for (let r = 0; r < 6; r++) for (let i = 0; i < 7; i++) bx(K, 1.78, 1.12, 0.3, [0x7a3d58, 0x6a3350, 0x8a4a60][(r * 2 + i) % 3], (i - 3 + (r % 2) * 0.5) * 1.95, 1.3 + r * 1.28, -2.1);
      { const s = K.poly([[-6.7, 1.1], [6.7, 1.1], [6.7, 9.2], [-6.7, 9.2]]); s.holes.push(new K.THREE.Path(archP(10.8, 3.6, 3.7, 16).map((p) => new K.THREE.Vector2(p[0], p[1] + 1.1)).reverse())); K.E(s, 0.9, 0.12, m, 0, 0, 1.2); }
      sweep(K, archO(10.8, 3.6, 3.7, 18), false, [[-0.1, 0], [-0.1, 0.4], [0.15, 0.6], [0.4, 0.55], [0.6, 0.3], [0.7, 0]], a2, 0, 1.1, 1.7);
      K.both((k) => {
        K.B(4.8, 10, 4.4, 0.4, m, k * 8.8, 1.2, -0.5); K.B(5.3, 1.3, 5.6, 0.3, m2, k * 8.8, 1.2, -0.2); sweep(K, rectP(3.4, 5.6), true, bead(0.35, 0.22), au, k * 8.8, 3.2, 1.72);
        ribs(K, [[1, 0], [1.02, 2.6], [0.92, 5.6]], 10, 0.14, m2, k * 8.8, 3.2, 2.6); for (const y of [2.6, 8.6]) { lathe(K, [[0, 0], [1.25, 0], [1.35, 0.25], [1.15, 0.5], [1.25, 0.72], [0, 0.72]], au, k * 8.8, y, 2.6, 16); }
        for (const o of [-0.8, 0, 0.8]) leaf(K, 1.1, 0.85, a2, k * 8.8 + o, 9, 3.3 - Math.abs(o) * 0.4, -o * 0.35, 0.35);
        bx(K, 7, 1.7, 0.3, K.gl(0xdf9db4), k * 5.4, 9.55, 2.1); sweep(K, rectP(7, 1.7), true, bead(0.3, 0.25), au, k * 5.4, 9.55, 2.25); laurel(K, k * 2.7, 10.15, 2.35, k, 5, 1.35, a2);
      });
      K.B(22.8, 2.4, 4.8, 0.3, m, 0, 9.2, -0.4); jewel(K, 1.55, a2, 0, 10.35, 2.5); jewel(K, 0.85, 0xff5f94, 0, 10.4, 2.95);
      const fl = (w, h) => { const s = new K.THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(-w * 1.1, 0, -w * 1.1, h * 0.4, -w * 0.45, h * 0.62); s.bezierCurveTo(-w * 0.2, h * 0.74, -w * 0.2, h * 0.88, w * 0.1, h); s.bezierCurveTo(w * 0.1, h * 0.84, w * 0.42, h * 0.74, w * 0.62, h * 0.52); s.bezierCurveTo(w * 1.05, h * 0.3, w * 0.9, 0, 0, 0); return s; }, fire = (w, h, c, x, y, z) => K.put(new K.THREE.ShapeGeometry(fl(w, h), 6), [c], x, y, z);
      K.both((k) => { K.CY(0.55, 0.55, 6, 0x7a4348, 0, 2, 0.2 + k * 0.5, 0, HP + k * 0.24, 9); ball(K, 0.55, [0xff8a4a], k * 1.7, 1.6, 0.9, 1.4, 0.7, 1); fire(1.25, 3.6, 0xff6b3d, k * 2.5, 1.9, 0.5); fire(0.7, 2.2, 0xffb14a, k * 2.45, 1.9, 0.62); });
      fire(2.1, 5.9, 0xff7a3e, 0, 1.8, 0.75); fire(1.5, 4.4, 0xffa83f, 0.05, 1.8, 0.86); fire(0.95, 3, 0xffd766, 0.05, 1.8, 0.96); fire(0.5, 1.7, 0xfff6cf, 0.02, 1.8, 1.05);
      tube(K, [[-5.6, 2.7, 2.6], [-4.6, 2.7, 3.6], [0, 2.7, 3.9], [4.6, 2.7, 3.6], [5.6, 2.7, 2.6]], 0.17, au, 18); for (let i = -4; i <= 4; i++) K.CY(0.09, 0.09, 1.5, au, i * 1.12, 1.2, 3.85 - Math.abs(i) * 0.06, 0, 0, 6); K.both((k) => { K.CY(0.2, 0.28, 2.4, au, k * 5.6, 1.2, 2.6, 0, 0, 8); ball(K, 0.5, a2, k * 5.6, 3.9, 2.6); });
      K.B(23, 0.6, 6.4, 0.25, a2, 0, 11.4, 0); K.B(24.4, 1.3, 7.2, 0.5, m, 0, 11.9, 0.1);
      for (let x = -10.8; x <= 10.9; x += 1.2) bx(K, 0.6, 0.5, 0.5, IVORY, x, 11.05, 2.35);
    },
    ha_portrait(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2), w = 12.8, h = 10.6, r = 4.7, y = 1.9;
      { const g = new K.THREE.ShapeGeometry(K.poly(archP(w + 0.4, h + 0.1, r + 0.1, 24)), 4), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / (w + 0.4) + 0.5, p.getY(i) / (h + r + 0.2)); const m = K.pic(512, 612, royal(K)); m.emissive = new K.THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0.62; m.color.setScalar(0.5); K.put(g, m, 0, y, 0.35); }
      sweep(K, archP(w, h, r, 24), true, FRAME, au, 0, y, 0.1); sweep(K, archP(w + 0.1, h, r, 24), true, bead(0.35, 0.35), a2, 0, y, 0.55);
      for (const [x, yy, k] of [[-w / 2 - 0.9, y - 0.9, 1], [w / 2 + 0.9, y - 0.9, -1]]) { for (let i = 0; i < 5; i++) leaf(K, 2, 1.1, a2, x, yy, 1.15, -k * (i * 0.62 - 0.45)); ball(K, 0.62, a2, x, yy, 1.5, 1, 1, 0.6); }
      K.both((k) => { for (let i = 0; i < 9; i++) ball(K, 0.3, a2, k * (w / 2 + 0.95), y + 2.4 + i, 1.2, 1, 1, 0.6); });
      K.both((k) => laurel(K, k * 1.4, y - 0.95, 1.3, k, 4, 1.25, a2)); jewel(K, 1.05, 0xff5f94, 0, y - 0.9, 1.45);
      const t = y + h + r + 0.9; K.both((k) => { curl(K, k * 3.4, t - 0.05, 1.05, 1, k, 0.28); laurel(K, k * 1.7, t + 0.2, 1.05, k, 3, 1.3, a2); });
      dome(K, [[-1.4, 0], [1.4, 0], [1.8, 1.9], [0.85, 1.15], [0, 2.4], [-0.85, 1.15], [-1.8, 1.9]], 1, a2, 0, t - 0.1, 0.8); for (const p of [[-1.8, 2], [0, 2.5], [1.8, 2]]) ball(K, 0.32, 0xff5f94, p[0], t - 0.1 + p[1], 1); jewel(K, 0.5, 0xff5f94, 0, t + 0.6, 1.7);
    },
    ha_library(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      bx(K, 19, 31, 0.6, 0x4a2344, 0, 0, -3);
      K.both((k) => { K.B(1.3, 31, 6.4, 0.4, WOOD, k * 9.4, 0, 0); ribs(K, [[0.55, 0], [0.55, 23]], 6, 0.2, 0xa4536f, k * 9.4, 4.9, 3.2); for (const y of [4.3, 27.6]) lathe(K, [[0, 0], [0.8, 0], [0.9, 0.3], [0.65, 0.6], [0.8, 0.9], [0, 0.9]], au, k * 9.4, y, 3.2, 14); });
      K.B(1, 26, 5.6, 0.25, WOOD, 0, 3.6, -0.3);
      K.both((k) => { for (const [y, h] of [[5.4, 11], [18, 11]]) sweep(K, rectP(4, h), true, bead(0.35, 0.22), au, k * 10.02, y, 0, 0, k * HP); });
      K.B(20.4, 0.8, 6.9, 0.3, WOOD2, 0, 0, 0); K.B(19, 3.6, 6.2, 0.3, WOOD, 0, 0.6, 0);
      for (const x of [-6.8, -2.4, 2.4, 6.8]) { sweep(K, rectP(3.6, 2.3), true, bead(0.3, 0.25), au, x, 1.25, 3.1); jewel(K, 0.42, a2, x, 2.45, 3.12); }
      for (const y of [4.2, 12.9, 21.6]) { K.B(19.4, 0.8, 6.4, 0.25, WOOD2, 0, y, 0.1); sweep(K, [[-9.4, 0], [9.4, 0]], false, bead(0.4, 0.3), a2, 0, y + 0.4, 3.25); }
      for (const y of [12.95, 21.65, 30.05]) for (const x of [-4.7, 4.7]) { const s = new K.THREE.Shape(); s.moveTo(-4.1, 0); s.lineTo(4.1, 0); s.lineTo(4.1, -1.5); s.quadraticCurveTo(3.4, -0.5, 1.6, -0.62); s.quadraticCurveTo(0.5, -0.65, 0, -1.1); s.quadraticCurveTo(-0.5, -0.65, -1.6, -0.62); s.quadraticCurveTo(-3.4, -0.5, -4.1, -1.5); K.E(s, 0.3, 0.05, WOOD, x, y, 2.6); }
      const m = K.pic(512, 512, (q) => {
        q.fillStyle = '#4a2344'; q.fillRect(0, 0, 512, 512); const co = ['#d24f82', '#2f8f7e', '#f3dcc0', '#8a63cc', '#f0a3bd', '#a83768', '#5b3f9e', '#4fae97'];
        for (let r = 0; r < 3; r++) for (const x0 of [8, 268]) { let x = x0, i = r * 3 + (x0 > 9 ? 4 : 0); const base = 170.6 * (r + 1) - 3, end = x0 + 236; while (x < end - 16) {
          if (i % 9 === 6 && x < end - 60) { K.dot(q, x + 27, base - 30, 27, '#e8b04c'); K.dot(q, x + 27, base - 30, 20, '#fff0d8'); K.heart(q, x + 27, base - 29, 12, '#d24f82'); q.fillStyle = '#e8b04c'; q.fillRect(x + 12, base - 6, 30, 6); x += 58; i++; continue; }
          const w = Math.min(17 + K.rnd() * 15, end - x), h = 76 + K.rnd() * 40, c = co[(i * 3 + r) % 8]; q.fillStyle = c; q.fillRect(x, base - h, w, h); q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(x + 2, base - h, 4, h); q.fillStyle = 'rgba(40,10,50,.28)'; q.fillRect(x + w - 4, base - h, 4, h); q.fillStyle = '#f6cf7e'; for (const y of [10, 17, h - 16]) q.fillRect(x, base - h + y, w, 3); if (w > 22) K.dot(q, x + w / 2, base - h / 2, 5, '#f6cf7e'); x += w + 1.5; i++; } }
      });
      K.face(17.6, 26, m, 0, 17.4, -2.65);
      K.B(20.8, 1.6, 7.2, 0.4, WOOD, 0, 30, 0.2); sweep(K, [[-10.6, 0], [10.6, 0]], false, [[-0.5, 0.3], [-0.4, 0.75], [-0.1, 0.8], [0.15, 0.45], [0.5, 0.35], [0.6, 0]], au, 0, 31, 3.7); K.B(21.2, 0.5, 7.5, 0.2, WOOD2, 0, 31.4, 0.2);
      K.both((k) => { const s = new K.THREE.Shape(); s.moveTo(k * 9.6, 0); s.lineTo(k * 1.2, 0); s.lineTo(k * 1.2, 1.6); s.quadraticCurveTo(k * 2, 4.4, k * 3.6, 3.2); s.quadraticCurveTo(k * 5.4, 1.2, k * 9.6, 0.7); K.E(s, 0.8, 0.2, WOOD, 0, 31.9, 1.8); tube(K, [[k * 9.6, 32.7, 2.4], [k * 5.8, 33.3, 2.4], [k * 3.6, 35.2, 2.4], [k * 2, 35.9, 2.4], [k * 1.5, 34.8, 2.4], [k * 2.3, 34.4, 2.4]], 0.24, a2, 20); lathe(K, [[0, 0], [0.8, 0], [0.4, 0.5], [0.85, 1.3], [0.3, 2.1], [0, 2.5]], a2, k * 9.3, 31.9, 1.6, 12); });
      jewel(K, 1.4, a2, 0, 34.1, 2.2); jewel(K, 0.8, 0xff5f94, 0, 34.15, 2.6); K.both((k) => leaf(K, 1.8, 0.9, a2, k * 0.4, 32.4, 2.3, -k * 1.25));
      K.CY(0.22, 0.22, 20.6, au, 0, 29.3, 4.1, 0, HP, 8);
      for (const x of [6.9, 10]) { tube(K, [[x, 0.9, 7], [x, 29.3, 4.2], [x, 30, 3.8]], 0.3, au, 8); ring(K, 0.6, 0.25, WOOD2, x, 0.75, 7.1, 0, HP); }
      for (let y = 3.2; y < 28; y += 3.1) K.CY(0.24, 0.24, 3.1, 0xffdf9e, 8.45, y, 7 - (y - 0.9) / 28.4 * 2.8, 0, HP, 8);
    },
    ha_sofa(K) {
      const v = BERRY, d = 0xab2f68, au = K.au(GOLD), a2 = K.au(GOLD2);
      K.both((k) => { leg(K, k * 8.6, 3, 2.6, k * 1.1, 0.9); leg(K, k * 8.6, -3, 2.6, k * 1.1, -0.5); });
      K.B(20, 2.2, 8.4, 0.9, d, 0, 2.3, 0); sweep(K, [[-9.4, 0], [9.4, 0]], false, bead(0.45, 0.35), a2, 0, 2.75, 4.1);
      for (let x = -9; x <= 9.1; x += 0.9) K.CY(0.12, 0.22, 1, 0xffdf9e, x, 1.5, 4, 0, 0, 5);
      K.both((k) => pillow(K, 8.3, 2.5, 7.6, v, k * 4.05, 3.9, 0.7));
      K.B(17.8, 7.2, 2.4, 1.1, d, 0, 4.4, -3.5); tuft(K, 17, 6.2, 6, 2, 1.05, v, 0, 8.6, -2.35, -0.1); K.CY(1.5, 1.5, 17.8, v, 0, 11.3, -3.4, 0, HP, 18);
      K.both((k) => { K.B(2.6, 4.4, 8, 0.9, v, k * 8.9, 3.6, 0); K.CY(1.7, 1.7, 8.2, v, k * 9.3, 8, 0, HP, 0, 18); fan(K, 1.5, 12, d, 0xc23a74, k * 9.3, 8, 4.12, 0.16, K.TAU); ring(K, 1.6, 0.17, a2, k * 9.3, 8, 4.12); ball(K, 0.5, a2, k * 9.3, 8, 4.35, 1, 1, 0.6); ball(K, 1.52, v, k * 8.9, 11.3, -3.4, 0.7, 1, 1); });
      K.puff(K.heartS(1.7), 0.5, 0.75, LILAC, -6.2, 8.3, -0.7, -0.2); pillow(K, 3.7, 3.7, 1.8, 0x3fa08c, 6.2, 6.3, -0.7, -0.25, 0, 0.12, 0.35); jewel(K, 0.8, a2, 6.2, 8.15, 0.05, -0.25); for (const [x, y] of [[4.7, 6.7], [7.9, 6.5], [4.5, 9.7], [7.8, 9.6]]) ball(K, 0.34, a2, x, y, -0.55);
    },
    ha_chair(K) {
      const v = PURPLE, v2 = 0x9474dc, au = K.au(GOLD), a2 = K.au(GOLD2);
      K.both((k) => { leg(K, k * 3.6, 2.7, 2.6, k * 0.9, 0.8); leg(K, k * 3.6, -2.6, 2.6, k * 0.9, -0.5); });
      K.B(9.4, 1.8, 7.6, 0.8, 0x6242ae, 0, 2.3, 0); sweep(K, [[-4.3, 0], [4.3, 0]], false, bead(0.4, 0.3), a2, 0, 2.75, 3.75); pillow(K, 7.8, 2.6, 7, v2, 0, 3.6, 0.5);
      const R = 9.2, sp = 1.75; fan(K, R, 7, v2, v, 0, 5, -3, 1.15, sp); { const s = new K.THREE.Shape(); s.moveTo(0, 0); for (let i = 0; i < 7; i++) { const a = (i - 3.5) * sp / 7, b = a + sp / 7, c = (a + b) / 2; if (!i) s.lineTo(Math.sin(a) * R * 0.88, Math.cos(a) * R * 0.88); s.quadraticCurveTo(Math.sin(c) * R * 1.16, Math.cos(c) * R * 1.16, Math.sin(b) * R * 0.88, Math.cos(b) * R * 0.88); } s.lineTo(0, 0); K.E(s, 0.7, 0.2, 0x6242ae, 0, 5, -3.45); }
      for (let i = 0; i <= 7; i++) { const a = (i - 3.5) * sp / 7; ball(K, 0.42, a2, Math.sin(a) * R * 0.93, 5 + Math.cos(a) * R * 0.93, -2.75); }
      K.B(8.2, 4.4, 1.6, 0.8, v, 0, 3.6, -3.1); jewel(K, 1.2, a2, 0, 7.4, -1.75); jewel(K, 0.65, 0xff5f94, 0, 7.45, -1.35); K.both((k) => leaf(K, 1.7, 0.9, a2, k * 0.7, 7.1, -1.7, -k * 1.2));
      K.both((k) => { K.B(1.5, 3, 6.4, 0.6, v, k * 4.4, 3.8, 0.1); K.CY(1.05, 1.05, 6.6, v2, k * 4.6, 6.9, 0.1, HP, 0, 16); ring(K, 0.95, 0.15, a2, k * 4.6, 6.9, 3.42); ball(K, 0.5, a2, k * 4.6, 6.9, 3.5, 1, 1, 0.6); });
    },
    ha_piano(K) {
      const c = K.gl(0xf3dcd6), au = K.au(GOLD), a2 = K.au(GOLD2);
      const body = (d) => { const s = new K.THREE.Shape(); s.moveTo(-7.5 - d, -5 - d); s.lineTo(7.5 + d, -5 - d); s.lineTo(7.5 + d, -1); s.bezierCurveTo(7.5 + d, 3, 2.5 + d, 3.2, 2 + d, 6.5); s.bezierCurveTo(1.6 + d, 11.5 + d, -7.5 - d, 11.5 + d, -7.5 - d, 6); s.lineTo(-7.5 - d, -5 - d); return s; };
      const slab = (s, h, col, y) => { const g = new K.THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 2, curveSegments: 14 }); g.rotateX(-HP); K.put(g, col, 0, y, 0); };
      slab(body(0), 3, c, 6); slab(body(0.15), 0.25, au, 6.2); slab(body(0.35), 0.55, c, 9.5); slab(body(0.4), 0.1, a2, 9.45);
      const line = (d) => { const a = body(d).getPoints(12).map((p) => [p.x, p.y]); a.pop(); return a; }; sweep(K, line(-0.75), true, bead(0.3, 0.07), a2, 0, 10.3, 0, -HP); sweep(K, line(-1.35), true, [[-0.28, 0], [-0.28, 0.03], [0.28, 0.03], [0.28, 0]], 0xd97a9d, 0, 10.3, 0, -HP);
      { const g = turned(K, () => { K.both((k) => laurel(K, k * 0.9, 0, 0, k, 4, 1.3, a2)); jewel(K, 0.9, 0xd9568a, 0, 0.1, 0); }, -3, 10.31, -4.6); g.rotation.x = -HP; g.scale.z = 0.25; }
      for (const p of [[-6.2, 3.4], [6.2, 3.4], [-4.4, -8.4]]) { lathe(K, [[0, 0], [0.4, 0], [0.55, 0.6], [0.35, 1], [0.6, 3.5], [1, 5], [0.8, 5.6], [1.1, 6.2], [0, 6.2]], c, p[0], 0, p[1], 12); ring(K, 0.62, 0.18, au, p[0], 5.5, p[1], HP); ball(K, 0.55, au, p[0], 0.45, p[1]); }
      K.B(15, 1, 3, 0.3, c, 0, 5.8, 6.2); K.B(13.6, 0.5, 2.1, 0.12, IVORY, 0, 6.8, 6.4); K.both((k) => { K.B(0.9, 1.9, 3.1, 0.35, c, k * 7.3, 5.8, 6.2); curl(K, k * 6.6, 7.4, 7.8, 0.45, -k, 0.14); }); bx(K, 13.4, 0.25, 0.3, BERRY, 0, 7.2, 5.35);
      for (let i = 0; i < 18; i++) { if (i % 7 !== 2 && i % 7 !== 6) K.B(0.4, 0.35, 1.2, 0.08, NAVY, -6.4 + i * 0.75, 7.2, 5.95); bx(K, 0.05, 0.03, 2, 0xd8b7bd, -6.78 + i * 0.75, 7.3, 6.42); }
      K.CY(0.2, 0.2, 5.4, au, 0, 0.6, 3.4, 0, 0, 8); K.B(2.4, 0.4, 1.4, 0.15, au, 0, 0.5, 4);
      K.both((k) => laurel(K, k * 1.3, 8.4, 5.3, k, 4, 1.15, a2)); jewel(K, 0.9, a2, 0, 8.4, 5.35);
      { const s = new K.THREE.Shape(); s.moveTo(-3.4, 0); s.lineTo(3.4, 0); s.lineTo(3.7, 1.7); s.quadraticCurveTo(2.2, 1.7, 1.5, 2.3); s.quadraticCurveTo(0, 3.2, -1.5, 2.3); s.quadraticCurveTo(-2.2, 1.7, -3.7, 1.7); K.E(s, 0.25, 0.08, a2, 0, 10.3, 3.9, -0.18); K.both((k) => bx(K, 2.3, 2, 0.1, [0xfff3e2], k * 1.2, 10.5, 4.2, -0.18, 0, 0)); for (let i = 0; i < 4; i++) K.both((k) => bx(K, 1.8, 0.09, 0.05, 0x8d6fb4, k * 1.2, 10.8 + i * 0.4, 4.4 - i * 0.07, -0.18)); }
    },
    ha_stool(K) {
      const a2 = K.au(GOLD2);
      K.both((k) => { leg(K, k * 3.2, 1.4, 4, k * 0.8, 0.6); leg(K, k * 3.2, -1.4, 4, k * 0.8, -0.6); });
      K.B(8.4, 0.9, 4.4, 0.4, K.au(GOLD), 0, 3.5, 0); pillow(K, 8.6, 2.3, 4.6, BERRY, 0, 3.95, 0, 0, 0, 0, 0.6); for (const x of [-2.2, 0, 2.2]) ball(K, 0.32, a2, x, 6.2, 0, 1, 0.5, 1);
      for (let x = -3.6; x <= 3.7; x += 0.72) K.CY(0.14, 0.26, 1, 0xffdf9e, x, 2.7, 2.15, 0, 0, 5);
    },
    ha_cabinet(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2), c = CREAM;
      bx(K, 16, 29, 0.6, 0xe59bb2, 0, 2.4, -2.9); // 칸마다 위에서 불빛이 번지는 누빔 비단
      K.face(15.8, 26.4, K.pic(512, 856, (q) => { for (let r = 0; r < 3; r++) { const y0 = [0, 272, 565][r], h = [272, 293, 291][r], g = q.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#fff6df'); g.addColorStop(0.3, '#ffe6d8'); g.addColorStop(1, '#f3bfc8'); q.fillStyle = g; q.fillRect(0, y0, 512, h); } q.lineWidth = 3; for (const [c, o] of [['rgba(214,128,152,.38)', 0], ['rgba(255,255,255,.5)', 3]]) { q.strokeStyle = c; for (let i = -14; i < 10; i++) for (const k of [-1, 1]) { q.beginPath(); q.moveTo(256 + k * (i * 64), o); q.lineTo(256 + k * (i * 64 + 642), 856 + o); q.stroke(); } } for (let j = 0; j < 21; j++) for (let i = 0; i <= 8; i++) K.dot(q, i * 64 + (j & 1 ? 32 : 0), j * 42.7, 4.5, '#e9b04e'); }, true), 0, 15.6, -2.55);
      K.both((k) => { leg(K, k * 7.4, 2.2, 2.6, k * 0.8, 0.8); leg(K, k * 7.4, -2.2, 2.6, k * 0.8, -0.4); K.B(1, 29, 6, 0.35, c, k * 8.2, 2.4, 0); ribs(K, [[0.5, 0], [0.5, 25.5]], 6, 0.2, IVORY, k * 8.2, 4, 2.95); for (const y of [3.2, 29.1]) lathe(K, [[0, 0], [0.72, 0], [0.8, 0.3], [0.6, 0.6], [0.7, 0.9], [0, 0.9]], a2, k * 8.2, y, 2.95, 12); });
      K.both((k) => { for (const y of [3.8, 17]) { K.put(new K.THREE.PlaneGeometry(3.6, 11.6), BLUSH2, k * 8.72, y + 5.8, 0, 0, k * HP); sweep(K, rectP(3.6, 11.6), true, bead(0.35, 0.22), au, k * 8.7, y, 0, 0, k * HP); } });
      K.B(17.4, 1, 6.6, 0.3, c, 0, 2, 0); for (const y of [11.2, 20.2]) K.B(15.8, 0.8, 5.6, 0.2, IVORY, 0, y, 0); for (const y of [2.5, 11.6, 20.6]) sweep(K, [[-7.9, 0], [7.9, 0]], false, bead(0.45, 0.35), a2, 0, y, y < 3 ? 3.2 : 2.75);
      K.B(16, 0.5, 5.6, 0.15, c, 0, 28.8, 0);
      for (const y of [11, 20, 28.7]) { bx(K, 14.6, 0.16, 0.5, [0xfff0c4], 0, y - 0.16, 1.6); const s = new K.THREE.Shape(); s.moveTo(-7.7, 0); s.lineTo(7.7, 0); s.lineTo(7.7, -1.9); s.quadraticCurveTo(6.6, -0.55, 0, -0.55); s.quadraticCurveTo(-6.6, -0.55, -7.7, -1.9); K.E(s, 0.25, 0.05, c, 0, y + 0.1, 2.45); jewel(K, 0.6, a2, 0, y - 0.35, 2.65); }
      K.both((k) => turned(K, () => { sweep(K, rectP(4.4, 25.4), true, bead(0.55, 0.45), a2, 0, 0, 0); sweep(K, rectP(4.4, 25.4), true, bead(0.55, -0.3), a2, 0, 0, 0); K.put(new K.THREE.PlaneGeometry(4.1, 25), K.vi(0xd8f0ff), 0, 12.7, 0.05); for (const y of [6.3, 12.7, 19.1]) K.CY(0.13, 0.13, 4.2, a2, 0, y, 0.1, 0, HP, 6); jewel(K, 0.6, a2, 0, 12.7, 0.25); ball(K, 0.42, a2, k * 1.7, 10.6, 0.5); }, k * 9.5, 3.4, 5, -k * 1.35));
      K.B(18, 1.5, 6.8, 0.45, c, 0, 30.3, 0); sweep(K, [[-9.1, 0], [9.1, 0]], false, [[-0.45, 0.2], [-0.35, 0.6], [0, 0.65], [0.2, 0.35], [0.55, 0.3], [0.6, 0]], a2, 0, 30.5, 3.2); bx(K, 18.2, 0.3, 6.9, IVORY, 0, 31.7, 0);
      { const s = K.poly(archP(12.4, 0.01, 3.5, 20)); K.E(s, 0.9, 0.15, c, 0, 31.9, 1.2); fan(K, 3.1, 9, BLUSH, IVORY, 0, 31.95, 1.85, 0.45); sweep(K, archO(12.4, 0.01, 3.5, 22), false, [[-0.3, 0], [-0.25, 0.4], [0, 0.55], [0.25, 0.4], [0.3, 0]], a2, 0, 31.95, 1.7); jewel(K, 0.95, 0xff5f94, 0, 32.7, 2.5); }
      K.both((k) => lathe(K, [[0, 0], [0.8, 0], [0.4, 0.5], [0.9, 1.4], [0.3, 2.2], [0, 2.7]], a2, k * 8, 32, 0.8, 12));
    },
    ha_console(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      const top = (w, d) => { const s = new K.THREE.Shape(); s.moveTo(-w, 2.5); s.lineTo(w, 2.5); s.bezierCurveTo(w + 0.6, -1.5, w * 0.55, -d * 0.5, w * 0.35, -d * 0.8); s.bezierCurveTo(w * 0.15, -d * 1.12, -w * 0.15, -d * 1.12, -w * 0.35, -d * 0.8); s.bezierCurveTo(-w * 0.55, -d * 0.5, -w - 0.6, -1.5, -w, 2.5); return s; };
      K.E(top(7, 3.4), 0.7, 0.3, K.gl(0xf2ccd6), 0, 9, 0, -HP); K.E(top(6.7, 3), 0.4, 0.2, a2, 0, 8.3, 0, -HP); K.E(top(6.2, 2.6), 1.2, 0.3, IVORY, 0, 7.3, -0.2, -HP);
      K.both((k) => { tube(K, [[k * 5.4, 7.2, 1], [k * 6.6, 5.6, 1.6], [k * 4.6, 3.6, 0.8], [k * 4.4, 1.6, 0.6], [k * 5.8, 0.4, 1.4]], 0.5, au, 20); curl(K, k * 4.6, 5.4, 2, 0.9, k, 0.24); tube(K, [[k * 5.2, 7.4, -2], [k * 5, 0.3, -2]], 0.36, au, 4); ball(K, 0.6, a2, k * 5.9, 0.5, 1.5); laurel(K, k * 1, 7.55, 3.35, k, 2, 1.2, a2); });
      tube(K, [[-4.5, 2.4, 0.6], [0, 3.6, 1], [4.5, 2.4, 0.6]], 0.3, au, 14); lathe(K, [[0, 0], [0.6, 0], [1.1, 0.8], [0.5, 1.6], [0.8, 2], [0, 2.2]], a2, 0, 3.4, 1, 14); jewel(K, 1, 0xff5f94, 0, 7.6, 3.5);
    },
    ha_clock(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      K.B(7, 4.6, 4.6, 0.5, WOOD2, 0, 0, 0); sweep(K, rectP(4.8, 2.8), true, bead(0.4, 0.35), a2, 0, 0.9, 2.3); jewel(K, 0.75, a2, 0, 2.3, 2.3); K.B(6.2, 0.7, 4.3, 0.25, a2, 0, 4.5, 0);
      K.B(5.2, 13.6, 3.6, 0.5, WOOD, 0, 5, 0); K.put(new K.THREE.ShapeGeometry(K.poly(archP(3.5, 9, 1.8, 14))), 0x4a2048, 0, 6.2, 1.86); sweep(K, archP(3.5, 9, 1.8, 14), true, bead(0.45, 0.4), a2, 0, 6.2, 1.8);
      K.CY(0.1, 0.1, 7, au, 0, 8.6, 2.2, 0, 0, 6); dome(K, ovalP(1.2, 1.2, 18), 0.45, a2, 0, 8.3, 2.25); jewel(K, 0.6, 0xff5f94, 0, 8.3, 2.55); K.both((k) => { K.CY(0.07, 0.07, 5, au, k * 0.95, 11, 2.1, 0, 0, 6); K.CY(0.38, 0.38, 1.9, a2, k * 0.95, 10 + k, 2.1, 0, 0, 10); ribs(K, [[0.4, 0], [0.4, 12.4]], 5, 0.2, 0xa4536f, k * 2.45, 5.4, 1.7); });
      K.both((k) => sweep(K, rectP(2, 11.6), true, bead(0.3, 0.2), au, k * 2.58, 6, 0, 0, k * HP)); K.B(7.4, 7.6, 4.4, 0.6, WOOD, 0, 18.4, 0); K.B(8, 0.8, 5, 0.3, a2, 0, 18.2, 0); K.B(8.2, 1, 5, 0.3, WOOD2, 0, 26, 0); sweep(K, [[-4, 0], [4, 0]], false, bead(0.4, 0.3), a2, 0, 26.2, 2.45);
      { const m = K.pic(256, 256, (q) => { K.dot(q, 128, 128, 200, '#fff8ec'); K.dot(q, 128, 128, 74, '#ffe9ee'); K.dot(q, 128, 128, 66, '#fff8ec'); for (let i = 0; i < 12; i++) { const a = i / 12 * K.TAU; if (i % 3) K.dot(q, 128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98, 6, '#a07fd8'); else K.heart(q, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96, 13, '#cf3f7c'); } K.moon(q, 128, 84, 16, '#e8a93c'); q.strokeStyle = '#3a2348'; q.lineCap = 'round'; q.lineWidth = 12; q.beginPath(); q.moveTo(128, 128); q.lineTo(86, 104); q.stroke(); q.lineWidth = 8; q.beginPath(); q.moveTo(128, 128); q.lineTo(184, 84); q.stroke(); K.dot(q, 128, 128, 12, '#e8a93c'); }); K.put(new K.THREE.CircleGeometry(2.7, 28), m, 0, 22.2, 2.26); }
      sweep(K, ovalP(2.65, 2.65, 26), true, [[0, 0], [0.05, 0.35], [0.3, 0.5], [0.6, 0.3], [0.65, 0]], a2, 0, 22.2, 2.15);
      K.both((k) => { ribs(K, [[0.36, 0], [0.36, 7]], 5, 0.2, 0xa4536f, k * 3.35, 18.9, 2.1); for (const y of [19.1, 25.3]) leaf(K, 1.2, 0.7, a2, k * 2.1, y, 2.25, -k * (y < 20 ? 2 : 1.1)); lathe(K, [[0, 0], [0.6, 0], [0.3, 0.5], [0.6, 1.1], [0, 1.9]], a2, k * 3.5, 27, 1.4, 10); const s = new K.THREE.Shape(); s.moveTo(k * 3.2, 0); s.lineTo(k * 0.7, 0); s.lineTo(k * 0.7, 1); s.quadraticCurveTo(k * 1.2, 2.6, k * 2, 1.6); s.quadraticCurveTo(k * 2.4, 0.7, k * 3.2, 0.4); K.E(s, 0.5, 0.15, WOOD, 0, 27, 1.5); });
      ball(K, 0.75, a2, 0, 27.9, 1.5); K.N(0.32, 1.4, a2, 0, 28.5, 1.5);
    },
    ha_chand(K) {
      turned(K, () => { const au = K.au(GOLD), a2 = K.au(GOLD2), g1 = K.gl(0xeef2ff), g2 = K.gl(0xffe3f0), drop = (x, y, z, s, c) => { ball(K, 0.2 * s, a2, x, y, z); K.put(new K.THREE.LatheGeometry([[0, -1.7], [0.34, -1.25], [0.42, -0.9], [0.2, -0.35], [0, -0.1]].map((p) => new K.THREE.Vector2(p[0] * s, p[1] * s)), 6), c, x, y, z); };
      for (let y = -1; y < 4; y += 1.15) ring(K, 0.5, 0.14, a2, 0, y, 0, 0, Math.round(y / 1.15 + 9) % 2 ? HP : 0);
      lathe(K, [[0, -8], [0.8, -7.7], [0.5, -7], [1.5, -6.4], [1.75, -5.6], [0.6, -4.9]], a2, 0, 0, 0, 18); ball(K, 1.15, g2, 0, -4.1, 0, 1, 0.95, 1); lathe(K, [[0.6, -3.3], [1, -3], [0.4, -2.4], [0.95, -1.7], [0.35, -1.1], [0, -1]], a2, 0, 0, 0, 16);
      const arms = (n, R, y, r0, s) => { for (let i = 0; i < n; i++) {
        const a = i / n * K.TAU + r0;
        turned(K, () => {
          tube(K, [[0.9 * s, y, 0], [R * 0.36, y - 1.9 * s, 0], [R * 0.74, y - 1.9 * s, 0], [R * 0.99, y - 0.9 * s, 0], [R, y + 0.2, 0]], 0.21, au, 12); curl(K, R * 0.6, y - 0.95 * s, 0, 0.62 * s, 1, 0.13);
          lathe(K, [[0, 0], [0.35, 0], [0.85, 0.45], [0.8, 0.55], [0, 0.5]], a2, R, y + 0.2, 0, 12); K.CY(0.31, 0.31, 1.5, [0xfff0d8], R, y + 0.7, 0, 0, 0, 8); ball(K, 0.44, [0xffdd86], R, y + 2.75, 0, 0.8, 1.75, 0.8); drop(R, y + 0.15, 0, 0.95 * s, i % 2 ? g2 : g1);
        }, 0, 0, 0, -a);
        for (let j = 1; j < 6; j++) { const u = j / 6, q = R * (1 - 0.09 * Math.sin(u * Math.PI)), d = a + u * K.TAU / n; ball(K, j === 3 ? 0.34 : 0.24, j % 2 ? g1 : g2, Math.cos(d) * q, y + 0.35 - Math.sin(u * Math.PI) * 1.25, Math.sin(d) * q); }
      } };
      arms(8, 7.6, -5.4, 0.39, 1); arms(5, 3.7, -1.4, 0.6, 0.7);
      ring(K, 2.5, 0.17, a2, 0, -6.9, 0, HP); for (let i = 0; i < 10; i++) { const a = i / 10 * K.TAU; for (let j = 0; j < 4; j++) { const u = j / 4, r = 2.45 * Math.cos(u * 1.25); ball(K, 0.27, (i + j) % 2 ? g1 : g2, Math.cos(a) * r, -7.2 - Math.sin(u * 1.4) * 1.75, Math.sin(a) * r); } }
      ball(K, 0.5, a2, 0, -9, 0); drop(0, -9, 0, 1, g1); }, 0, 1.3, 0);
    },
    ha_candle(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      ribs(K, [[1.55, 0], [1.4, 0.35], [0.5, 0.85], [0.3, 1.4]], 8, 0.1, a2, 0, 0, 0); lathe(K, [[0.3, 1.2], [0.28, 2.4], [0.62, 2.8], [0.25, 3.3], [0.25, 4.4], [0, 4.4]], au, 0, 0, 0, 12);
      tube(K, [[-2, 4.6, 0], [-1.75, 3.2, 0], [-0.9, 2.7, 0], [0, 3.1, 0], [0.9, 2.7, 0], [1.75, 3.2, 0], [2, 4.6, 0]], 0.19, au, 20); jewel(K, 0.42, 0xff5f94, 0, 2.95, 0.4);
      for (const x of [-2, 0, 2]) { const y = x ? 4.5 : 5.2; if (!x) K.CY(0.2, 0.2, 1, au, 0, 4.2, 0, 0, 0, 8); lathe(K, [[0, 0], [0.3, 0], [0.62, 0.32], [0.55, 0.4], [0, 0.35]], a2, x, y, 0, 12); K.CY(0.32, 0.32, 1.7, [0xffefd6], x, y + 0.3, 0, 0, 0, 10); ball(K, 0.34, [0xffb84a], x, y + 2.45, 0, 0.85, 1.7, 0.85); ball(K, 0.17, [0xfff8d6], x, y + 2.35, 0.2, 1, 1.6, 1); }
    },
    ha_sconce(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      dome(K, ovalP(1.35, 2.15, 20), 0.12, K.gl(0xd9e6ff), 0, 4, 0.25); sweep(K, ovalP(1.3, 2.1, 24), true, sc(FRAME, 0.42, 0.5), a2, 0, 4, 0.1); jewel(K, 0.8, 0xff5f94, 0, 7, 0.4); K.both((k) => { for (let i = 0; i < 3; i++) leaf(K, 1.3, 0.65, a2, k * 0.3, 6.6, 0.35, -k * (0.7 + i * 0.55)); });
      K.both((k) => { tube(K, [[0, 1.4, 0.5], [k * 1.2, 0.8, 1.2], [k * 2.5, 1.3, 1.7], [k * 2.8, 2.9, 1.7]], 0.22, au, 14); curl(K, k * 2, 2.1, 1.2, 0.5, k, 0.13); lathe(K, [[0, 0], [0.3, 0], [0.68, 0.36], [0.6, 0.44], [0, 0.4]], a2, k * 2.8, 2.8, 1.7, 12); K.CY(0.34, 0.34, 1.9, [0xffefd6], k * 2.8, 3.2, 1.7, 0, 0, 10); ball(K, 0.4, [0xffb84a], k * 2.8, 5.7, 1.7, 0.85, 1.7, 0.85); ball(K, 0.2, [0xfff8d6], k * 2.8, 5.55, 1.95, 1, 1.6, 1); });
      ball(K, 0.6, a2, 0, 1.4, 0.6); K.put(new K.THREE.OctahedronGeometry(0.5), K.gl(0xf4f0ff), 0, 0.1, 0.6).scale.y = 1.6;
    },
    ha_globe(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      for (let i = 0; i < 3; i++) { const a = i / 3 * K.TAU + 0.5, c = Math.cos(a), s = Math.sin(a); tube(K, [[c * 0.6, 4.4, s * 0.6], [c * 2.2, 4.1, s * 2.2], [c * 3, 2.8, s * 3], [c * 2.9, 1.5, s * 2.9], [c * 3.9, 0.45, s * 3.9]], 0.46, WOOD, 16); ball(K, 0.62, a2, c * 3.9, 0.5, s * 3.9); ball(K, 0.58, a2, c * 2.7, 3.7, s * 2.7); }
      lathe(K, [[0, 0], [1.4, 0], [0.5, 0.7], [0.8, 2.2], [0.4, 3], [0, 3.1]], a2, 0, 3.6, 0, 14);
      const m = K.pic(512, 256, (q) => {
        const g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#8fd6d2'); g.addColorStop(0.5, '#5fb9c0'); g.addColorStop(1, '#4a9fb0'); q.fillStyle = g; q.fillRect(0, 0, 512, 256); q.strokeStyle = 'rgba(255,255,255,.3)'; q.lineWidth = 2; for (let x = 0; x < 512; x += 64) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 256); q.stroke(); } for (const y of [64, 128, 192]) { q.beginPath(); q.moveTo(0, y); q.lineTo(512, y); q.stroke(); }
        const land = (L, c, e) => { for (const [col, o] of [[e, 5], [c, 0]]) for (const p of L) K.dot(q, p[0], p[1], p[2] + o, col); };
        land([[70, 80, 30], [98, 100, 24], [84, 128, 16], [116, 160, 20], [122, 188, 14]], '#ffd58c', '#fff3dc'); land([[236, 66, 24], [268, 78, 30], [296, 104, 24], [262, 130, 22], [274, 164, 18], [270, 188, 11]], '#a5dca2', '#fff3dc'); land([[372, 78, 28], [410, 84, 34], [440, 70, 22], [430, 116, 18], [456, 176, 20], [478, 180, 14]], '#f4a6c0', '#fff3dc'); K.heart(q, 284, 100, 11, '#e4517f'); K.heart(q, 86, 96, 9, '#e4517f');
      });
      ball(K, 4, m, 0, 10.4, 0).rotation.set(0, -2.2, 0.38);
      ring(K, 4.5, 0.26, a2, 0, 10.4, 0).rotation.z = 0.38; ring(K, 4.45, 0.22, a2, 0, 10.4, 0, HP + 0.15);
      K.both((k) => ball(K, 0.6, a2, -k * 1.7, 10.4 + k * 4.25, 0)); K.CY(0.2, 0.2, 1.4, au, 1.7, 5.9, 0, 0, 0, 8);
    },
    ha_tier(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2), Y = [2.8, 9.9, 16.6], R = [8.4, 6.2, 4], CO = [BERRY, 0xd9618f, ROSE];
      ribs(K, [[4.4, 0], [3.8, 0.7], [1.3, 1.3], [1.3, 2.4]], 10, 0.08, a2, 0, 0, 0); K.CY(0.55, 0.7, 14.6, au, 0, 2.2, 0, 0, 0, 12);
      Y.forEach((y, i) => { const r = R[i];
        ribs(K, [[0.1, -0.75], [r * 0.45, -0.7], [r * 0.9, -0.35], [r * 1.03, 0.12], [r * 0.97, 0.36], [r * 0.9, 0]], 14 - i * 2, 0.05, K.gl(i % 2 ? 0xfbeee6 : 0xf7d5dc), 0, y, 0); K.CY(r * 0.9, r * 0.9, 0.14, CO[i], 0, y - 0.1, 0, 0, 0, 30); ring(K, r * 0.88, 0.17, a2, 0, y + 0.1, 0, HP);
        const n = Math.round(r * 2.2); for (let j = 0; j < n; j++) { const a = j / n * K.TAU; ball(K, 0.3, a2, Math.cos(a) * r * 0.93, y - 0.75, Math.sin(a) * r * 0.93, 1, 1.5, 1); }
        if (i < 2) { ribs(K, [[0.6, 0], [1.3, 0.9], [1.35, 1.6], [0.6, 2.6]], 8, 0.12, a2, 0, y + 2, 0); lathe(K, [[1.2, 0], [2.4, 0.9]], au, 0, Y[i + 1] - 1.6, 0, 16); }
      });
      lathe(K, [[0, 0], [0.9, 0], [0.5, 0.5], [0.8, 1.1], [0, 1.6]], a2, 0, 16.6, 0, 12); for (const r of [0, Math.PI]) jewel(K, 1.35, a2, 0, 19.1, 0, 0, r); jewel(K, 0.75, 0xff5f94, 0, 19.15, 0.4);
    },
    ha_niche(K) {
      const a2 = K.au(GOLD2), au = K.au(GOLD);
      K.put(new K.THREE.ShapeGeometry(K.poly(archP(11.2, 11, 5.5, 18))), 0xdf8fab, 0, 0.6, 0.12);
      for (let i = 0; i < 7; i++) K.put(new K.THREE.CylinderGeometry(0.78, 0.78, 10.6, 8, 1, true, -HP, Math.PI), i % 2 ? BLUSH2 : BLUSH, (i - 3) * 1.5, 6, 0.15).scale.z = 0.55;
      fan(K, 5.35, 9, BLUSH, BLUSH2, 0, 11.1, 0.25, 0.55); dome(K, ovalP(1.15, 1.15, 14), 0.8, a2, 0, 11.2, 0.6);
      sweep(K, archO(10.7, 11, 5.4, 20), false, sc(FRAME, 0.62, 0.95), a2, 0, 0.6, 0.05);
      jewel(K, 1.2, 0xff5f94, 0, 18.3, 0.85); K.both((k) => { for (let i = 0; i < 4; i++) leaf(K, 2.1 - i * 0.2, 0.95, a2, k * 0.5, 17.9, 0.75, -k * (0.6 + i * 0.5)); curl(K, k * 5.6, 11.2, 0.7, 0.55, -k, 0.16); });
      for (const y of [0, 9]) { ledge(K, 12.6, 4.8, 0.8, 2.4, K.gl(0xe9c6cc), 0, y, 0.05); K.both((k) => curl(K, k * 3.8, y - 0.9, 1, 0.8, k, 0.24)); jewel(K, 0.7, a2, 0, y - 0.45, 3.2); }
      for (let i = -2; i <= 2; i++) leaf(K, 1.9 - Math.abs(i) * 0.3, 0.9, au, i * 0.5, -0.6, 0.7, Math.PI - i * 0.45);
    },
    ha_vase(K) {
      const a2 = K.au(GOLD2), m = K.gl(0xf6e2e4), p2 = K.gl(0xfff4ec);
      K.B(5.4, 1, 5.4, 0.3, m, 0, 0, 0); ribs(K, [[2, 0], [1.5, 0.7], [1.45, 5], [2, 5.7]], 10, 0.12, m, 0, 0.9, 0); lathe(K, [[0, 0], [2.6, 0], [2.7, 0.5], [0, 0.5]], m, 0, 6.7, 0, 20); for (const y of [1.7, 6.5]) ring(K, 1.85, 0.2, a2, 0, y, 0, HP);
      ribs(K, [[1.6, 0], [1.1, 0.7], [2.7, 2.4], [3.15, 4], [2.2, 5.6], [1.5, 6.4], [2.5, 7.6]], 12, 0.07, p2, 0, 7.3, 0);
      ring(K, 1.2, 0.2, a2, 0, 8, 0, HP); ring(K, 1.6, 0.22, a2, 0, 13.7, 0, HP); ring(K, 2.5, 0.16, a2, 0, 14.9, 0, HP); jewel(K, 1.1, 0xff5f94, 0, 11.1, 2.95); K.both((k) => { laurel(K, k * 1, 10.9, 2.75, k, 2, 1.1, a2); tube(K, [[k * 1.6, 13.6, 0], [k * 3.8, 13.2, 0], [k * 3.8, 11.6, 0], [k * 2.8, 10.8, 0]], 0.28, a2, 14); });
      for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 1.6 + (i % 4) * 0.95; leaf(K, 2.6, 1.3, i % 2 ? 0x4fae88 : 0x35907a, Math.cos(a) * r * 0.9, 15 + (i % 5) * 1.1, Math.sin(a) * r * 0.4 + 0.4, -Math.cos(a) * 1.4 + (i % 3 - 1) * 0.3, 0.3); }
      [[0, 21.2, 0.9, 1.75, 0xf47aa6], [-2.7, 19.4, 1.1, 1.6, 0xfff0e0], [2.7, 19.6, 1, 1.6, 0xffb3cb], [-0.7, 18, 2.4, 1.7, 0xdf4f86], [1.9, 16.8, 2.3, 1.45, 0xfff0e0], [-3, 16.5, 1.4, 1.4, 0xffb3cb], [3.9, 17.1, 0.6, 1.2, 0xdf4f86], [-1.7, 22.7, 0, 1.15, 0xdf4f86], [1.9, 22.5, 0, 1.2, 0xfff0e0], [-0.4, 15.7, 2.7, 1.2, 0xffb3cb]].forEach((p) => rose(K, p[0], p[1], p[2], p[3], p[4], -0.25, p[0] * 0.16));
      for (const p of [[-4.4, 18.3], [4.6, 19.2], [-3.9, 21.4], [3.7, 21.8], [0.3, 24]]) ball(K, 0.5, 0xc9b2f4, p[0], p[1], 0.4, 1, 1.2, 1);
    },
    ha_chess(K) {
      const a2 = K.au(GOLD2);
      ribs(K, [[3.6, 0], [3.1, 0.8], [1.1, 1.4], [0.8, 3]], 10, 0.08, WOOD, 0, 0, 0); lathe(K, [[0.7, 3], [1.4, 4.4], [0.8, 5.6], [1.8, 6.6]], WOOD, 0, 0, 0, 16); ring(K, 1.3, 0.24, a2, 0, 4.4, 0, HP); ring(K, 3.3, 0.18, a2, 0, 0.75, 0, HP);
      K.B(11, 1.2, 9, 0.4, WOOD2, 0, 6.4, 0); K.B(11.3, 0.3, 9.3, 0.12, a2, 0, 7, 0); for (let x = -5; x <= 5.1; x += 0.9) ball(K, 0.26, a2, x, 6.35, 4.45); jewel(K, 0.85, a2, 0, 6.6, 4.6);
      K.face(9.8, 7.8, K.pic(320, 256, (q) => { for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) { q.fillStyle = (i + j) % 2 ? '#8a5cc0' : '#fff0da'; q.fillRect(i * 32, j * 32, 32, 32); } q.strokeStyle = '#f0c566'; q.lineWidth = 8; q.strokeRect(0, 0, 320, 256); }), 0, 7.62, 0, -HP);
      [[-4.2, 3.3, IVORY, 1], [-2.2, 3.4, IVORY, 0], [3.2, 3.3, BERRY, 0], [4.6, 2.2, BERRY, 1], [-4.4, -3.2, BERRY, 0], [4.3, -3.2, IVORY, 0]].forEach((p) => { lathe(K, [[0, 0], [0.7, 0], [0.58, 0.35], [0.26, 0.7], [0.32, 1.5], [0.65, 1.75], [0, 1.8]], p[2], p[0], 7.6, p[1], 12); if (p[3]) K.E(K.heartS(0.6), 0.25, 0.12, a2, p[0], 9.95, p[1]); else ball(K, 0.52, p[2], p[0], 9.75, p[1]); });
    },
    ha_gramo(K) {
      const au = K.au(GOLD), a2 = K.au(GOLD2);
      K.B(5.8, 2.6, 5, 0.4, WOOD, 0, 0.4, 0); K.B(6.2, 0.5, 5.4, 0.2, WOOD2, 0, 0.2, 0); K.B(6.1, 0.4, 5.3, 0.15, WOOD2, 0, 2.75, 0); sweep(K, rectP(4.2, 1.5), true, bead(0.24, 0.2), a2, 0, 0.98, 2.48); jewel(K, 0.5, a2, 0, 1.7, 2.5); K.both((k) => { ball(K, 0.45, a2, k * 2.6, 0.3, 2.2); ball(K, 0.45, a2, k * 2.6, 0.3, -2.2); });
      K.CY(2.2, 2.2, 0.3, NAVY, 0, 3.1, 0.2, 0, 0, 24); ring(K, 1.6, 0.03, 0x6a58a8, 0, 3.42, 0.2, HP); K.CY(0.85, 0.85, 0.1, BERRY, 0, 3.42, 0.2, 0, 0, 16); ball(K, 0.22, a2, 0, 3.6, 0.2);
      tube(K, [[1.8, 3.2, -1.4], [1.8, 5, -1.6], [0.6, 6, -1.4], [-0.4, 6.6, -0.6]], 0.34, au, 14);
      const bell = ribs(K, [[0.35, 0], [0.6, 1.4], [1.25, 2.6], [2.3, 3.4], [3.5, 3.9], [3.8, 3.8]], 8, 0.09, a2, -0.4, 6.6, -0.6); bell.rotation.set(1.05, 0, 0.55);
      ring(K, 1, 0.12, au, 1.2, 4, 1.4, HP);
      tube(K, [[2.8, 1.8, 0], [4, 2.2, 0], [4, 3.2, 0]], 0.18, au, 8); ball(K, 0.45, BERRY, 4, 3.4, 0);
    },
    ha_otto(K) {
      const a2 = K.au(GOLD2);
      for (let i = 0; i < 4; i++) { const a = i / 4 * K.TAU + K.TAU / 8; lathe(K, [[0, 0], [0.45, 0], [0.7, 0.7], [0.4, 1.2], [0.75, 1.8], [0, 1.8]], a2, Math.cos(a) * 3.8, 0, Math.sin(a) * 3.8, 10); }
      lathe(K, [[0, 0], [5.1, 0], [5.3, 0.5], [5.1, 2.4]], 0xc9628f, 0, 1.6, 0, 28); ribs(K, [[5.2, 0], [5.75, 0.55], [5.85, 1.3], [5.3, 2.1], [4, 2.65], [2, 2.75], [0.5, 2.45], [0.01, 2.35]], 14, 0.1, 0xea86ae, 0, 3.7, 0);
      ring(K, 5.25, 0.25, a2, 0, 3.75, 0, HP);
      for (let i = 0; i < 28; i++) { const a = i / 28 * K.TAU; if (i % 2) ball(K, 0.32, a2, Math.cos(a) * 5.35, 2.9, Math.sin(a) * 5.35); K.CY(0.12, 0.24, 1.2, 0xffdf9e, Math.cos(a) * 5.3, 1.4, Math.sin(a) * 5.3, 0, 0, 5); }
      ball(K, 0.6, a2, 0, 6.15, 0, 1, 0.5, 1);
    },
    ha_ovals(K) {
      const a2 = K.au(GOLD2);
      [[-5.2, 3.6, 'bear', '#c98a5e', '#8fd8c4'], [0, 6, 'bunny', '#fff3ea', '#c93f78'], [5.2, 3.6, 'cat', '#b9b0d8', '#ffd98a']].forEach((p) => {
        const s = new K.THREE.CircleGeometry(1, 30), m = K.pic(256, 320, (q) => { q.fillStyle = p[4]; q.fillRect(0, 0, 256, 320); K.dot(q, 128, 176, 108, 'rgba(255,255,255,.25)'); critter(K, q, 128, 190, 70, p[2], p[3]); K.heart(q, 128, 292, 16, '#fff6ec'); });
        K.put(s, m, p[0], p[1], 0.4).scale.set(2.25, 2.9, 1);
        sweep(K, ovalP(2.1, 2.75, 28), true, sc(FRAME, 0.42, 0.6), a2, p[0], p[1], 0.2); jewel(K, 0.62, 0xff5f94, p[0], p[1] + 3.55, 0.7); K.both((k) => leaf(K, 1.2, 0.6, a2, p[0] + k * 0.3, p[1] + 3.4, 0.6, -k * 1.3));
      });
      K.both((k) => { tube(K, [[0, 11.4, 0.4], [k * 1.8, 10, 0.4], [k * 5.2, 7.5, 0.4]], 0.13, a2, 10); K.puff(K.poly([[0, 0], [k * 1.9, 1], [k * 1.9, -1]]), 0.2, 0.25, ROSE, 0, 11.5, 0.5); }); ball(K, 0.6, BERRY, 0, 11.5, 0.8, 1, 1, 0.7);
    },
    ha_rug(K) {
      const W = 30, D = 22;
      bx(K, W, 0.2, D, CREAM, 0, 0, 0);
      const m = K.pic(1024, 752, (q) => {
        const f = (x, c) => { q.fillStyle = c; q.fillRect(x, x, 1024 - x * 2, 752 - x * 2); };
        f(0, '#a8356a'); f(20, '#ffd98a'); f(29, '#3f3180'); f(98, '#ffd98a'); f(106, '#c4497c'); f(130, '#fbe3d0');
        const flower = (x, y, r, a, b) => { for (let i = 0; i < 8; i++) { const t = i / 8 * K.TAU; K.dot(q, x + Math.cos(t) * r, y + Math.sin(t) * r, r * 0.55, a); } K.dot(q, x, y, r * 0.7, b); };
        for (let x = 100; x <= 930; x += 92) for (const y of [64, 688]) { flower(x, y, 15, '#ff9ec0', '#ffd98a'); K.dot(q, x + 46, y, 8, '#8fd8c4'); }
        for (let y = 158; y <= 600; y += 87) for (const x of [64, 960]) { flower(x, y, 15, '#ff9ec0', '#ffd98a'); K.dot(q, x, y + 43, 8, '#8fd8c4'); }
        for (const p of [[130, 130], [894, 130], [130, 622], [894, 622]]) { K.dot(q, p[0], p[1], 105, '#e9a3bd'); K.dot(q, p[0], p[1], 80, '#fbe3d0'); flower(p[0], p[1], 30, '#8d6fd0', '#ffd98a'); }
        q.save(); q.beginPath(); q.rect(130, 130, 764, 492); q.clip();
        const oval = (rx, ry, c) => { q.fillStyle = c; q.beginPath(); for (let i = 0; i <= 96; i++) { const t = i / 96 * K.TAU, k = 1 + 0.07 * Math.abs(Math.sin(t * 8)); q.lineTo(512 + Math.cos(t) * rx * k, 376 + Math.sin(t) * ry * k); } q.fill(); };
        q.strokeStyle = '#d9a35c'; q.lineWidth = 5; for (const k of [-1, 1]) for (const h of [-1, 1]) { q.beginPath(); q.moveTo(512 + k * 120, 376 + h * 206); q.bezierCurveTo(512 + k * 200, 376 + h * 240, 512 + k * 290, 376 + h * 200, 512 + k * 330, 376 + h * 120); q.stroke(); for (const p of [[190, 222], [262, 208], [318, 160]]) { K.dot(q, 512 + k * p[0], 376 + h * p[1], 11, '#4fae97'); K.heart(q, 512 + k * (p[0] + 14), 376 + h * (p[1] - 18), 11, '#e4638f'); } }
        oval(285, 196, '#3f3180'); oval(260, 176, '#ffd98a'); oval(246, 164, '#b93d72'); oval(180, 118, '#fbe3d0');
        for (let i = 0; i < 12; i++) { const t = i / 12 * K.TAU; flower(512 + Math.cos(t) * 215, 376 + Math.sin(t) * 141, 11, '#fbe3d0', '#8fd8c4'); }
        for (let i = 0; i < 8; i++) { const t = i / 8 * K.TAU; K.heart(q, 512 + Math.cos(t) * 108, 376 + Math.sin(t) * 74, 17, i % 2 ? '#e4638f' : '#8d6fd0'); }
        flower(512, 376, 40, '#c4497c', '#ffd98a'); K.moon(q, 508, 376, 21, '#fff6ec');
        q.restore(); K.wool(q, 1024);
      });
      K.face(W - 0.4, D - 0.4, m, 0, 0.23, 0, -HP).userData.rug = true;
      for (let z = -10.4; z <= 10.5; z += 0.65) K.both((k) => bx(K, 1.4, 0.1, 0.3, 0xffe3a6, k * (W / 2 + 0.6), 0, z));
    },
  };

  const wallPaper = (base, glow, a, b, g) => (q, K) => {
    q.fillStyle = base; q.fillRect(0, 0, 512, 512); const W = 512 / 3, H = 256;
    for (let j = -1; j <= 4; j++) for (let i = -1; i <= 3; i++) {
      const x = i * W + (j & 1 ? W / 2 : 0), y = j * 128;
      const o = (k) => { q.beginPath(); q.moveTo(x, y - H / 2 * k); for (const s of [1, -1]) { const p = s > 0 ? [[0, -84, W / 2, -56, W / 2, 0], [W / 2, 56, 0, 84, 0, H / 2]] : [[0, 84, -W / 2, 56, -W / 2, 0], [-W / 2, -56, 0, -84, 0, -H / 2]]; for (const c of p) q.bezierCurveTo(x + c[0] * k, y + c[1] * k, x + c[2] * k, y + c[3] * k, x + c[4] * k, y + c[5] * k); } };
      q.fillStyle = glow; o(0.86); q.fill(); q.strokeStyle = a; q.lineWidth = 7; o(1); q.stroke(); q.strokeStyle = b; q.lineWidth = 1.6; q.stroke();
      q.fillStyle = a; for (let t = -2; t <= 2; t++) { q.save(); q.translate(x, y + 6); q.rotate(t * 0.5); q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(-15, -26, -9, -52 + Math.abs(t) * 6, 0, -62 + Math.abs(t) * 8); q.bezierCurveTo(9, -52 + Math.abs(t) * 6, 15, -26, 0, 0); q.fill(); q.restore(); }
      for (const k of [-1, 1]) { q.beginPath(); q.moveTo(x, y + 58); q.bezierCurveTo(x + k * 12, y + 26, x + k * 50, y + 36, x + k * 44, y + 6); q.bezierCurveTo(x + k * 36, y + 20, x + k * 14, y + 10, x, y + 22); q.fill(); }
      q.fillStyle = b; for (let t = -1; t <= 1; t++) { q.save(); q.translate(x, y + 2); q.rotate(t * 0.5); q.beginPath(); q.ellipse(0, -32, 2.6, 15, 0, 0, K.TAU); q.fill(); q.restore(); } K.heart(q, x, y + 14, 9, b);
      K.dot(q, x, y - H / 2, 6, g); K.dot(q, x, y + 74, 4, a);
    }
  };
  const paper = {
    w_hadamask: wallPaper('#237468', 'rgba(255,255,255,.022)', '#308576', '#58a48d', '#c9a75c'),
    w_haplum: wallPaper('#503a8c', 'rgba(255,255,255,.025)', '#624aa2', '#9079c6', '#d0a860'),
    w_harose: wallPaper('#ba527e', 'rgba(255,255,255,.03)', '#c9658f', '#e597b2', '#f0c987'),
    f_tile_haparquet(q, K) {
      const tone = ['#cf9a7b', '#d7a486', '#c68f71', '#dfae8f'], plank = (x, y, w, h, i) => { q.fillStyle = tone[i % 4]; q.fillRect(x, y, w, h); q.strokeStyle = 'rgba(255,226,190,.10)'; q.lineWidth = 1.5; for (let k = 1; k < 3; k++) { q.beginPath(); if (w > h) { q.moveTo(x + 3, y + h * k / 3); q.lineTo(x + w - 3, y + h * k / 3 + 1.5); } else { q.moveTo(x + w * k / 3, y + 3); q.lineTo(x + w * k / 3 + 1.5, y + h - 3); } q.stroke(); } q.strokeStyle = 'rgba(120,62,56,.30)'; q.lineWidth = 2; q.strokeRect(x, y, w, h); };
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const x = a * 256, y = b * 256;
        q.save(); q.beginPath(); q.rect(x, y, 256, 256); q.clip(); q.translate(x + 128, y + 128); q.rotate(Math.PI / 4);
        const s = 75.4; for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) for (let k = 0; k < 3; k++) if ((i + j) & 1) plank(i * s, j * s + k * s / 3, s, s / 3, i + j * 2 + k + 12); else plank(i * s + k * s / 3, j * s, s / 3, s, i * 2 + j + k + 13);
        q.restore();
        for (const [u, v, w, h, i] of [[0, 0, 256, 21, 0], [0, 235, 256, 21, 2], [0, 21, 21, 214, 1], [235, 21, 21, 214, 3]]) plank(x + u, y + v, w, h, i);
        q.strokeStyle = '#ad6e5c'; q.lineWidth = 4; q.strokeRect(x + 23, y + 23, 210, 210); q.strokeStyle = 'rgba(240,196,130,.55)'; q.lineWidth = 2; q.strokeRect(x + 26, y + 26, 204, 204);
      }
      for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { q.save(); q.translate(i * 256, j * 256); q.fillStyle = '#a35f68'; q.fillRect(-21, -21, 42, 42); q.rotate(Math.PI / 4); q.fillStyle = '#eec083'; q.fillRect(-13, -13, 26, 26); q.fillStyle = '#a65264'; q.fillRect(-7, -7, 14, 14); q.restore(); }
    },
    f_marble_ha(q, K) {
      const vein = (x, y, c) => { q.strokeStyle = c; q.lineWidth = 2; q.beginPath(); q.moveTo(x + K.rnd() * 128, y); q.bezierCurveTo(x + K.rnd() * 128, y + 40, x + K.rnd() * 128, y + 80, x + K.rnd() * 128, y + 128); q.stroke(); };
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = (i + j) % 2; q.fillStyle = p ? '#e7bfd0' : '#f8ebe4'; q.fillRect(i * 128, j * 128, 128, 128); vein(i * 128, j * 128, p ? 'rgba(255,255,255,.55)' : 'rgba(226,186,196,.5)'); vein(i * 128, j * 128, p ? 'rgba(255,255,255,.35)' : 'rgba(226,186,196,.3)'); q.strokeStyle = p ? 'rgba(255,240,244,.8)' : 'rgba(222,170,186,.6)'; q.lineWidth = 3; q.strokeRect(i * 128 + 13, j * 128 + 13, 102, 102); }
      q.fillStyle = '#d5a656'; for (let i = 0; i < 4; i++) { q.fillRect(i * 128, 0, 3, 512); q.fillRect(0, i * 128, 512, 3); }
      for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { q.save(); q.translate(i * 128 + 1, j * 128 + 1); q.rotate(Math.PI / 4); q.fillStyle = '#d5a656'; q.fillRect(-13, -13, 26, 26); q.fillStyle = '#b85a80'; q.fillRect(-8, -8, 16, 16); q.restore(); }
    },
  };

  function shell(K, S) {
    const RX = S.RX, au = K.au(GOLD), a2 = K.au(GOLD2), Z = -20;
    const RAIL = [[-0.75, 0], [-0.7, 0.35], [-0.35, 0.55], [0.05, 0.5], [0.25, 0.3], [0.6, 0.28], [0.75, 0]], FOOT = [[-0.9, 0], [-0.75, 0.3], [-0.4, 0.4], [-0.2, 0.55], [1.2, 0.55]];
    const wain = (L, c0, n, step, w, m) => {
      K.put(new K.THREE.PlaneGeometry(L, 11.4), IVORY, 0, 5.7, 0.12);
      const ln = (y, prof, c) => sweep(K, [[-L / 2, 0], [L / 2, 0]], false, prof, c, 0, y, 0.1);
      ln(11.1, RAIL, CREAM); ln(10.35, bead(0.3, 0.3), a2); ln(1.2, FOOT, 0xf3d9d2); ln(2, bead(0.26, 0.28), a2);
      for (let i = 0; i < n; i++) { const x = c0 + i * step; K.put(new K.THREE.PlaneGeometry(w, 6.8), BLUSH, x, 6.3, 0.14); sweep(K, rectP(w, 6.8), true, [[-0.35, 0], [-0.3, 0.22], [0, 0.34], [0.25, 0.2], [0.35, 0]], a2, x, 2.9, 0.1); }
      ln(39.2, [[-1.9, 0], [-1.9, 0.5], [-1.3, 0.55], [-0.9, 0.4], [-0.3, 0.3], [0.5, 0.2], [0.9, 0]], BLUSH); ln(38.2, bead(0.45, 0.4), a2); ln(41, bead(0.5, 0.5), a2);
      for (let x = -L / 2 + 0.8; x < L / 2; x += 1.7) bx(K, 0.85, 0.75, 0.35, IVORY, x, 40.05, 0.42);
      for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * 5.6; jewel(K, 0.62, a2, x, 39.2, 0.45); for (const k of [-1, 1]) for (const e of [1.15, 1.95]) leaf(K, 1.35, 0.6, a2, x + k * 0.45, 39.15, 0.42, -k * e); }
    };
    const pil = (x) => {
      const p = [[-1.75, 0], [-1.75, 0.35]]; for (let i = 0; i < 5; i++) { const c = -1.16 + i * 0.58; p.push([c - 0.22, 0.35], [c - 0.12, 0.16], [c + 0.12, 0.16], [c + 0.22, 0.35]); } p.push([1.75, 0.35], [1.75, 0]); sweep(K, [[x, 12], [x, 35.4]], false, p, CREAM, 0, 0, 0.1);
      for (const [y, w, h] of [[11.9, 4.3, 0.9], [12.8, 3.9, 0.55], [34.6, 3.8, 0.45]]) sweep(K, [[x - w / 2, 0], [x + w / 2, 0]], false, bead(h, 0.55), a2, 0, y + h / 2, 0.1);
      K.E(K.poly([[-1.6, 0], [1.6, 0], [2.3, 2.6], [-2.3, 2.6]]), 0.2, 0.08, au, x, 35.1, 0.2);
      for (const d of [-1.15, 0, 1.15]) leaf(K, 1.9, 1.15, a2, x + d, 35, 0.34, -d * 0.22); for (const d of [-0.6, 0.6]) leaf(K, 1.5, 0.9, a2, x + d, 36, 0.36, -d * 0.2);
      for (const k of [-1, 1]) curl(K, x + k * 2.45, 37.1, 0.4, 0.62, k, 0.17); bx(K, 5, 0.5, 0.45, a2, x, 37.6, 0.3); jewel(K, 0.5, 0xff5f94, x, 37.2, 0.5);
    };
    turned(K, () => { wain(RX * 2, -42, 9, 10.5, 8.4, 17); [-44.8, -11.2, 11.2, 44.8].forEach(pil); }, 0, 0, Z);
    for (const k of [-1, 1]) turned(K, () => {
      wain(76, -31, 6, 12, 9.4, 0); for (const z of [-24.5, -5, 15]) pil(k * z);
      for (const z of [-14.7, 5]) { dome(K, ovalP(2.9, 3.7, 22), 0.1, K.gl(0xd5e6fb), k * z, 25, 0.2); sweep(K, ovalP(2.8, 3.6, 26), true, sc(FRAME, 0.62, 0.8), a2, k * z, 25, 0.05); jewel(K, 1, 0xff5f94, k * z, 29.9, 0.6); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) leaf(K, 1.7, 0.85, a2, k * z + e * 0.4, 29.5, 0.5, -e * (0.7 + i * 0.5)); }
    }, k * RX, 0, 18, -k * HP);
  }

  const T = (y, x0, x1, z0, z1) => ({ y, b: [x0, x1, z0, z1] });
  P.addRoom({
    n: 3, name: '대저택 응접실', wall: 'w_base3', floor: 'f_base3', cost: 0.5,
    size: { RX: 47, ZF: 38, H: 50, W: 26, HV: 32, cy: 13 },
    skirt: null,
    lamp: { sky: 0xfff3e0, ground: 0xe2bcbc, hemi: 1.12, tint: 0xffdfae, sun: 0.98 },
    paper, make, shell,
    scale: { ha_clock: 0.76, ha_vase: 0.85, ha_console: 0.84, ha_library: 0.97, ha_niche: 0.9, ha_tier: 0.85, ha_globe: 0.92, ha_gramo: 0.84, ha_otto: 0.9 },
    light: { ha_fire: [0, 4, 4], ha_candle: [0, 7, 1], ha_sconce: [0, 5, 3], ha_chand: [0, -3, 2] },
    use: {
      ha_piano: { do: 'dance', call: [0], go: [{ do: 'play', at: [-10.7, 7], face: 1.1 }, { do: 'play', at: [10.7, 7], face: -1.1 }], from: [0, 11.5, 3] },
      ha_stool: { do: 'sit', near: { ha_piano: 'play' } },
      ha_sofa: { do: ['sit', 0, 0, 0] },
      ha_chair: { do: 'read' },
      ha_otto: { do: 'doze', front: true },
      ha_fire: { go: [{ do: 'warm', at: [-8.4, 8.2], face: 1.35 }, { do: 'warm', at: [8.4, 8.2], face: -1.35 }] },
      ha_library: { do: 'read', go: [{ do: 'read', at: [-4.4, 10.4], face: 0.3 }] },
      ha_chess: { go: [{ do: 'tea', at: [-9.4, 1.6], face: 0.8 }, { do: 'tea', at: [9.4, 1.6], face: -0.8 }] },
      ha_gramo: { go: [{ do: 'dance', at: [-8, 9], face: 0.35 }, { do: 'dance', at: [8, 9], face: -0.35 }], from: [0, 9, 2] },
    },
    items: (F) => [
      F('ha_fire', '대리석 벽난로', 'table', 'floor', 1900, 25, [T(13.2, -10.2, 10.2, -1, 1.6)]),
      F('ha_portrait', '금테 인형 초상화', 'hang', 'hang', 2200, 26),
      F('ha_library', '사다리 책장', 'table', 'floor', 2100, 25, [T(5, -7.4, -2.2, 0, 1.4), T(5, 2.2, 7.4, 0, 1.4), T(13.7, -7.4, -2.2, 0, 1.4), T(13.7, 2.2, 7.4, 0, 1.4), T(22.4, -7.4, -2.2, 0, 1.4), T(22.4, 2.2, 7.4, 0, 1.4)]),
      F('ha_sofa', '벨벳 누빔 소파', 'seat', 'floor', 1700, 23, [T(6.2, -5.5, 5.5, 0.3, 2.4), T(12.8, -6, 6, -3.4, -3.4), T(9.7, -9.3, -9.3, 0, 1), T(9.7, 9.3, 9.3, 0, 1)]),
      F('ha_chair', '조개 안락의자', 'seat', 'floor', 1100, 21, [T(6, -1, 1, 0.3, 1.6)]),
      F('ha_piano', '상아 그랜드 피아노', 'table', 'floor', 2200, 26, [T(10.3, -5, 5.2, -3.5, 1.5), T(10.3, -5.8, -0.6, -8, -4.4)]),
      F('ha_stool', '벨벳 피아노 의자', 'seat', 'floor', 600, 20, [T(6.15, -2.7, 2.7, -0.4, 0.4)]),
      F('ha_cabinet', '유리문 장식장', 'table', 'floor', 2000, 24, [T(3, -5.5, 5.5, -0.4, 0.8), T(12, -5.5, 5.5, -0.4, 0.8), T(21, -5.5, 5.5, -0.4, 0.8)]),
      F('ha_console', '금다리 콘솔', 'table', 'floor', 900, 21, [T(9.6, -6, 6, -0.6, 1.2)]),
      F('ha_clock', '괘종시계', 'prop', 'floor', 1300, 23),
      F('ha_chand', '크리스털 샹들리에', 'light', 'fix', 2100, 26),
      F('ha_candle', '세 갈래 촛대', 'light', 'small', 500, 20),
      F('ha_sconce', '금 벽촛대', 'light', 'hang', 650, 20),
      F('ha_globe', '금테 지구본', 'prop', 'floor', 1000, 22),
      F('ha_tier', '삼단 원형 진열대', 'table', 'floor', 1500, 22, [T(2.85, -5, 5, 4.9, 5.6), T(2.85, -6, -5.4, -1, 1), T(2.85, 5.4, 6, -1, 1), T(9.95, -3, 3, 3, 3.8), T(9.95, -4.2, -4, -1, 0), T(9.95, 4, 4.2, -1, 0), T(16.65, 0, 0, 2, 2)]),
      F('ha_niche', '금테 아치 선반', 'hang', 'hang', 1200, 23, [T(0.8, -5.6, 5.6, 2.4, 3), T(9.8, -5.6, 5.6, 2.4, 3)]),
      F('ha_vase', '대리석 장미 화병', 'prop', 'floor', 800, 21),
      F('ha_chess', '하트 체스 탁자', 'table', 'floor', 950, 22, [T(7.65, -3, 3, -1.6, 1)]),
      F('ha_gramo', '나팔 축음기', 'prop', 'small', 750, 21),
      F('ha_otto', '누빔 오토만', 'seat', 'floor', 700, 20, [T(6.3, -2.8, 2.8, -1.4, 1.4)]),
      F('ha_ovals', '인형 액자 세트', 'hang', 'hang', 850, 22),
      F('ha_rug', '페르시아 깔개', 'rug', 'rug', 1400, 24),
      F('w_hadamask', '에메랄드 다마스크', 'wall', 'paper', 1200, 20),
      F('w_haplum', '자수정 다마스크', 'wall', 'paper', 1200, 22),
      F('w_harose', '장미 다마스크', 'wall', 'paper', 1200, 24),
      F('f_tile_haparquet', '무늬목 마루', 'floor', 'paper', 1200, 20),
      F('f_marble_ha', '분홍 대리석 바닥', 'floor', 'paper', 1500, 24),
    ],
    start: [['ha_sofa', 0, 0, -11, 0], ['ha_console', -25, 0, -17, 0], ['ha_clock', 24, 0, -16, 0]],
    en: {
      '대저택 응접실': 'Manor Parlor', '대리석 벽난로': 'Marble Hearth', '금테 인형 초상화': 'Doll Portrait', '사다리 책장': 'Ladder Bookcase', '벨벳 누빔 소파': 'Velvet Sofa', '조개 안락의자': 'Shell Armchair',
      '상아 그랜드 피아노': 'Grand Piano', '벨벳 피아노 의자': 'Piano Bench', '유리문 장식장': 'Glass Cabinet', '금다리 콘솔': 'Gilt Console', '괘종시계': 'Pendulum Clock', '크리스털 샹들리에': 'Chandelier',
      '세 갈래 촛대': 'Candelabra', '금 벽촛대': 'Gold Sconce', '금테 지구본': 'Gilt Globe', '삼단 원형 진열대': 'Tiered Stand', '금테 아치 선반': 'Arch Shelf', '대리석 장미 화병': 'Rose Vase',
      '하트 체스 탁자': 'Chess Table', '나팔 축음기': 'Gramophone', '누빔 오토만': 'Ottoman', '인형 액자 세트': 'Doll Frames', '페르시아 깔개': 'Persian Rug',
      '에메랄드 다마스크': 'Emerald Damask', '자수정 다마스크': 'Plum Damask', '장미 다마스크': 'Rose Damask', '무늬목 마루': 'Parquet Floor', '분홍 대리석 바닥': 'Pink Marble',
    },
  });
})();

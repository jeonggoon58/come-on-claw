'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addStage) return;
  P.FAR.claw[6] = {
    coat: 0x3f9d4e, glow: 0x08240f, trim: 0xffe9bd, badge: 0xfff6e4, tint: [0.5, 0.86, 0.46], cap: 0xe8403c, sprinkle: true,
    emblem: ({ THREE, on, mat, BALL, ROD }) => {
      on(ROD, 'trim', mat(0, -0.1, 0.09, 0, 0, 0, 0.075, 0.2, 0.05));
      on(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 'icing', mat(0, -0.02, 0.09, 0, 0, 0, 0.25, 0.23, 0.09));
      for (const [x, y, r] of [[-0.1, 0.06, 0.045], [0.09, 0.05, 0.04], [0.01, 0.13, 0.045]]) on(BALL, 'badge', mat(x, y, 0.165, 0, 0, 0, r, r, 0.025));
    },
  };

  P.addStage(6, (K) => {
    const { TAU, grad, fillAll, glow, disc, oval, line, spark, rnd } = K;
    const PI = Math.PI;
    const path = (f) => { const p = new Path2D(); f(p); return p; };
    const roll = (g, p, rgb, a, r, dx, dy) => {
      g.save(); g.clip(p); g.lineJoin = 'round'; g.strokeStyle = 'rgba(' + rgb + ',' + a * 0.19 + ')';
      for (let i = 1; i <= 10; i++) { const w = r * i / 5; g.save(); g.translate(-dx * w * 0.45, -dy * w * 0.45); g.lineWidth = w; g.stroke(p); g.restore(); }
      g.restore();
    };
    const lit = (g, f) => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };

    const RED = { cap: ['#ff8a6a', '#e63f3f', '#a01c3c'], stalk: ['#fff8d6', '#fbe6bf', '#d9bb98'] };
    const AMBER = { cap: ['#ffd27a', '#f58a3a', '#b8482c'], stalk: ['#fff8d6', '#f9e8c4', '#d3bd95'] };
    const ROSE = { cap: ['#ffb7a8', '#ec6472', '#a62f58'], stalk: ['#fff8d6', '#fbe4c9', '#d9b9a4'] };
    const FAR = { cap: ['#f6b98a', '#d98a6a', '#a8685c'], stalk: ['#fff0bf', '#e6d3a0', '#a8ad7c'], far: true };
    const SPOTS = [[-0.62, 0.34, 0.12], [-0.3, 0.68, 0.15], [0.12, 0.42, 0.19], [0.3, 0.8, 0.11], [0.6, 0.5, 0.13], [-0.2, 0.3, 0.08], [0.78, 0.2, 0.08], [-0.84, 0.12, 0.07], [-0.02, 0.92, 0.08], [0.42, 0.24, 0.07]];

    const toad = (g, x, y, H, R, c, s, lean = 0, tilt = 0) => {
      const cx = x + lean, cy = y - H, ry = R * 0.25, w = R * 0.21, b = R * 0.38, m = s * R * 0.09;
      g.save(); g.translate(cx, cy); g.rotate(tilt);
      const q = g.createRadialGradient(0, 0, R * 0.08, 0, 0, R); q.addColorStop(0, '#fffde8'); q.addColorStop(0.42, '#fff0ae'); q.addColorStop(0.78, '#ffc66c'); q.addColorStop(1, '#f08a4a');
      oval(g, 0, 0, R * 0.985, ry, q);
      g.save(); g.beginPath(); g.ellipse(0, 0, R * 0.96, ry * 0.96, 0, 0, TAU); g.clip();
      const n = c.far ? 22 : 46;
      for (let i = 0; i < n; i++) { const a = i / n * TAU; line(g, i % 2 ? 'rgba(196,96,40,.26)' : 'rgba(255,252,222,.6)', R * 0.013, (o) => { o.moveTo(Math.cos(a) * R * 0.2, Math.sin(a) * ry * 0.2); o.lineTo(Math.cos(a) * R, Math.sin(a) * ry); }); }
      g.restore(); g.restore();
      if (H) {
      const st = path((p) => { p.moveTo(cx - w, cy + ry * 0.1); p.bezierCurveTo(cx - w * 0.9 + m, cy + H * 0.36, x - b * 0.6 - m, y - H * 0.42, x - b, y - H * 0.08); p.quadraticCurveTo(x - b * 0.9, y + b * 0.24, x, y + b * 0.24); p.quadraticCurveTo(x + b * 0.9, y + b * 0.24, x + b, y - H * 0.06); p.bezierCurveTo(x + b * 0.6 - m, y - H * 0.42, cx + w * 0.9 + m, cy + H * 0.36, cx + w, cy + ry * 0.1); p.quadraticCurveTo(cx, cy - ry * 0.14, cx - w, cy + ry * 0.1); });
      g.fillStyle = grad(g, 0, cy, 0, y, [c.stalk[0], [0.36, c.stalk[1]], [0.78, c.stalk[2]], '#8fa468']); g.fill(st);
      if (!c.far) {
        g.save(); g.clip(st);
        for (let i = -3; i <= 3; i++) line(g, i % 2 ? 'rgba(150,98,78,.15)' : 'rgba(255,255,240,.4)', R * 0.018, (o) => { o.moveTo(cx + i * w * 0.27, cy); o.bezierCurveTo(cx + i * w * 0.24, cy + H * 0.4, x + i * b * 0.2, y - H * 0.4, x + i * b * 0.3, y); });
        g.restore();
        roll(g, st, '128,62,92', 0.34, R * 0.17, -s, 0.1); roll(g, st, '255,240,190', 0.9, R * 0.045, s, 0);
        const ky = cy + ry + H * 0.075, kw = w * 1.65, kh = R * 0.15;
        const sk = path((p) => { p.moveTo(cx - w * 0.86, ky - kh * 0.7); p.quadraticCurveTo(cx - kw * 0.8, ky - kh * 0.4, cx - kw, ky + kh * 0.36); for (let i = 0; i < 6; i++) { const u = cx - kw + kw * 2 * (i + 1) / 6; p.quadraticCurveTo(u - kw / 6, ky + kh * (0.9 + 0.34 * Math.sin((i + 0.5) / 6 * PI)), u, ky + kh * (0.36 + 0.4 * Math.sin((i + 1) / 6 * PI))); } p.quadraticCurveTo(cx + kw * 0.8, ky - kh * 0.4, cx + w * 0.86, ky - kh * 0.7); p.closePath(); });
        g.save(); g.clip(st); oval(g, cx, ky + kh * 1.1, kw * 0.9, kh * 0.5, 'rgba(120,62,60,.35)'); g.restore();
        g.fillStyle = grad(g, 0, ky - kh, 0, ky + kh * 1.2, ['#fff6d0', '#ffe3ae', '#e2ae8c']); g.fill(sk); roll(g, sk, '150,74,80', 0.4, R * 0.05, -s, 0.4);
        g.save(); g.clip(sk); for (let i = -4; i <= 4; i++) line(g, 'rgba(176,104,80,.3)', R * 0.012, (o) => { o.moveTo(cx + i * w * 0.2, ky - kh); o.lineTo(cx + i * kw * 0.24, ky + kh * 1.3); }); g.restore();
      }
      }
      g.save(); g.translate(cx, cy); g.rotate(tilt);
      const cap = path((p) => { p.moveTo(-R, 0); p.bezierCurveTo(-R * 1.05, -R * 0.56, -R * 0.6, -R * 0.98, 0, -R * 0.98); p.bezierCurveTo(R * 0.6, -R * 0.98, R * 1.05, -R * 0.56, R, 0); p.ellipse(0, 0, R, ry, 0, 0, PI, true); p.closePath(); });
      const k = g.createRadialGradient(s * R * 0.42, -R * 0.74, R * 0.05, s * R * 0.1, -R * 0.4, R * 1.2); k.addColorStop(0, c.cap[0]); k.addColorStop(0.45, c.cap[1]); k.addColorStop(1, c.cap[2]);
      g.fillStyle = k; g.fill(cap);
      if (!c.far) {
        roll(g, cap, '84,8,58', 0.46, R * 0.24, -s, 0.12);
        g.save(); g.clip(cap); glow(g, 0, R * 0.02, R * 0.9, '255,190,110', 0.42); g.restore();      // 주름빛이 갓에 되비친다
      }
      g.save(); g.clip(cap);
      for (const [u, v, r] of SPOTS) {
        const px = u * R * 0.94, py = -v * R * 0.9 - ry * 0.6 * (1 - Math.abs(u)), sx = r * R * (1 - Math.abs(u) * 0.42), sy = r * R * (0.62 + v * 0.18), t = u * 0.75;
        if (!c.far) oval(g, px - s * R * 0.012, py + R * 0.03, sx * 1.06, sy * 1.08, 'rgba(94,10,48,.36)', t);
        oval(g, px, py, sx, sy, c.far ? '#fbe3bf' : grad(g, px, py - sy, px, py + sy, ['#fffdf2', '#ffeed8', '#efbfae']), t);
        if (!c.far) oval(g, px + s * sx * 0.26, py - sy * 0.3, sx * 0.42, sy * 0.3, 'rgba(255,255,255,.85)', t);
      }
      g.restore();
      if (!c.far) {
        oval(g, s * R * 0.44, -R * 0.74, R * 0.2, R * 0.07, 'rgba(255,240,214,.55)', s * 0.62);
        roll(g, cap, '255,232,168', 0.95, R * 0.05, s * 0.9, -0.5);
      }
      line(g, c.far ? '#f2b487' : '#ffb48c', R * 0.03, (o) => o.ellipse(0, 0, R * 0.985, ry, 0, PI * 1.02, PI * 1.98));
      line(g, c.cap[2], R * 0.035, (o) => o.ellipse(0, 0, R * 0.985, ry, 0, 0.03, PI - 0.03));
      g.restore();
    };

    const frond = (g, x, y, L, a, bend, c1, c2) => {
      const N = 9, at = (t) => { const b = a + bend * t * t; return [x + Math.cos(a + bend * t * 0.5) * L * t, y + Math.sin(a + bend * t * 0.5) * L * t, b]; };
      for (let i = 1; i <= N; i++) {
        const t = i / N, [px, py, b] = at(t), l = L * 0.31 * Math.pow(Math.sin(PI * Math.min(1, 0.2 + t * 0.78)), 0.8) + L * 0.012, w = L * 0.062;
        for (const k of [-1, 1]) { const d = b + k * (1.12 - t * 0.35), ex = px + Math.cos(d) * l, ey = py + Math.sin(d) * l, nx = -Math.sin(d) * w, ny = Math.cos(d) * w; g.fillStyle = k < 0 ? c1 : c2; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo((px + ex) / 2 + nx, (py + ey) / 2 + ny, ex, ey); g.quadraticCurveTo((px + ex) / 2 - nx, (py + ey) / 2 - ny, px, py); g.fill(); }
      }
      line(g, c2, L * 0.018, (o) => { o.moveTo(x, y); for (let i = 1; i <= N; i++) { const p = at(i / N); o.lineTo(p[0], p[1]); } });
    };
    const fern = (g, x, y, s) => { for (const [a, l, c1, c2] of [[-2.85, 0.82, '#2c7a4c', '#1c5c44'], [-0.3, 0.82, '#2c7a4c', '#1c5c44'], [-2.4, 0.98, '#4da656', '#2f8350'], [-0.74, 0.98, '#4da656', '#2f8350'], [-1.95, 1, '#86c95e', '#4da656'], [-1.2, 1, '#86c95e', '#4da656']]) frond(g, x, y, s * l, a, a < -PI / 2 ? -0.7 : 0.7, c1, c2); };

    const leaf = (g, x, y, L, a, c1, c2, rim) => {
      g.save(); g.translate(x, y); g.rotate(a);
      const W = L * 0.36, half = (k) => path((p) => { p.moveTo(0, 0); p.bezierCurveTo(L * 0.08, k * W * 0.9, L * 0.46, k * W * 1.25, L * 0.72, k * W * 0.6); p.quadraticCurveTo(L * 0.88, k * W * 0.24, L, 0); p.quadraticCurveTo(L * 0.5, k * L * 0.035, 0, 0); });
      for (const k of [-1, 1]) {
        const p = half(k); g.fillStyle = grad(g, 0, 0, L, 0, k < 0 ? [c1[0], c1[1]] : [c2[0], c2[1]]); g.fill(p); g.fillStyle = k < 0 ? c1[1] : c2[1];
        g.save(); g.clip(p); for (let i = 1; i < 7; i++) { const u = L * i / 7.5; line(g, 'rgba(238,255,176,.34)', L * 0.011, (o) => { o.moveTo(u, 0); o.quadraticCurveTo(u + L * 0.1, k * W * 0.5, u + L * 0.2, k * W * 1.1); }); } g.restore();
        if (rim) roll(g, p, rim, 0.9, L * 0.035, 0.2, k);
      }
      line(g, 'rgba(240,255,190,.75)', L * 0.018, (o) => { o.moveTo(-L * 0.04, 0); o.quadraticCurveTo(L * 0.5, L * 0.035, L * 0.95, 0); });
      g.restore();
    };
    const DEEP = [['#1d6a4c', '#3f9a55'], ['#13503f', '#2b7c4b'], '226,255,150'], WARM = [['#4f9f4e', '#b6d665'], ['#357f48', '#82bd58'], '255,250,180'];

    const trunk = (g, x, w, y, c, k) => {
      const p = path((q) => { q.moveTo(x - w * 0.55, -10); q.bezierCurveTo(x - w * 0.36, y * 0.3, x - w * 0.6, y * 0.7, x - w * 0.8, y); q.lineTo(x + w * 0.8, y); q.bezierCurveTo(x + w * 0.4, y * 0.7, x + w * 0.62, y * 0.3, x + w * 0.42, -10); q.closePath(); });
      if (k) line(g, c, w * 0.3, (o) => { o.moveTo(x, y * 0.44); o.quadraticCurveTo(x + k * w * 1.2, y * 0.36, x + k * w * 1.7, y * 0.12); });
      g.fillStyle = c; g.fill(p); if (k) roll(g, p, '255,238,160', 0.5, w * 0.22, k, 0);
    };
    const bush = (g, x, y, r, c, c2) => { for (const [a, b, q] of [[-1.15, 0.12, 0.6], [1.1, 0.16, 0.62], [-0.5, -0.22, 0.78], [0.55, -0.16, 0.72], [0, 0.1, 0.95]]) { const e = g.createRadialGradient(x + a * r, y + (b - q * 0.7) * r, 0, x + a * r, y + b * r, q * r * 1.1); e.addColorStop(0, c2); e.addColorStop(1, c); disc(g, x + a * r, y + b * r, q * r, e); } };
    const sprig = (g, x, y, a, L, n, s) => { const at = (t) => [x + Math.cos(a) * L * t, y + Math.sin(a) * L * t + L * 0.34 * t * t]; line(g, '#5a5236', 4.5, (o) => { o.moveTo(x, y); for (let i = 1; i <= 8; i++) o.lineTo(...at(i / 8)); }); for (let i = 0; i < n; i++) { const t = (i + 0.7) / n, p = at(t), k = i % 2 ? 1 : -1, b = a + 0.62 * t + k * (0.95 - t * 0.45); leaf(g, p[0], p[1], s * (1.08 - t * 0.34), b, ...(i % 3 === 1 ? WARM : DEEP)); } };
    const bloom = (g, x, y, r, c) => { oval(g, x, y + r * 0.7, r * 1.1, r * 0.5, 'rgba(12,60,40,.3)'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + x; oval(g, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.5, r * 0.36, c, a); } disc(g, x, y, r * 0.34, '#ffd262'); };
    const grass = (g, x, y, s) => { for (const [a, l, c] of [[-2.2, 0.8, '#3f9150'], [-0.95, 0.85, '#3f9150'], [-1.85, 1.1, '#6cbc54'], [-1.3, 1.15, '#8fd460'], [-1.58, 0.9, '#6cbc54']]) { const ex = x + Math.cos(a) * s * l, ey = y + Math.sin(a) * s * l; g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.09, y); g.quadraticCurveTo(x + Math.cos(a) * s * 0.3 - s * 0.07, y - s * 0.6, ex, ey); g.quadraticCurveTo(x + Math.cos(a) * s * 0.3 + s * 0.09, y - s * 0.5, x + s * 0.09, y); g.fill(); } };
    const beams = (g, x, y, list, a) => lit(g, () => { for (const [t, d, L] of list) { const ex = x + Math.cos(t) * L, ey = y + Math.sin(t) * L, nx = -Math.sin(t) * d, ny = Math.cos(t) * d; g.fillStyle = grad(g, x, y, ex, ey, ['rgba(255,236,160,' + a + ')', [0.55, 'rgba(255,226,140,' + a * 0.6 + ')'], 'rgba(255,220,130,0)']); g.beginPath(); g.moveTo(x - nx * 0.25, y - ny * 0.25); g.lineTo(x + nx * 0.25, y + ny * 0.25); g.lineTo(ex + nx, ey + ny); g.lineTo(ex - nx, ey - ny); g.fill(); } });
    const fly = (g, x, y, r) => { glow(g, x, y, r * 7, '255,232,120', 0.75); disc(g, x, y, r, '#fffbd6'); };
    const pane = (g, x, y, r) => { glow(g, x, y, r * 2.6, '255,206,110', 0.7); disc(g, x, y, r * 1.24, '#8a5236'); disc(g, x, y - r * 0.05, r * 1.12, '#c98a56'); const q = g.createRadialGradient(x, y + r * 0.2, 0, x, y, r); q.addColorStop(0, '#fffbd0'); q.addColorStop(0.6, '#ffdf7e'); q.addColorStop(1, '#f7a144'); disc(g, x, y, r * 0.94, q); line(g, '#96593a', r * 0.17, (o) => { o.moveTo(x, y - r * 0.9); o.lineTo(x, y + r * 0.9); o.moveTo(x - r * 0.9, y); o.lineTo(x + r * 0.9, y); }); };
    const lamp = (g, x, y0, y, s) => { line(g, '#5c4632', s * 0.09, (o) => { o.moveTo(x, y0); o.lineTo(x, y - s * 0.7); }); const p = path((q) => { q.moveTo(x - s * 0.3, y - s * 0.5); q.quadraticCurveTo(x - s * 0.62, y, x - s * 0.3, y + s * 0.5); q.lineTo(x + s * 0.3, y + s * 0.5); q.quadraticCurveTo(x + s * 0.62, y, x + s * 0.3, y - s * 0.5); q.closePath(); }); const c = g.createRadialGradient(x, y + s * 0.1, 0, x, y, s * 0.7); c.addColorStop(0, '#fffde0'); c.addColorStop(0.5, '#ffe07c'); c.addColorStop(1, '#f49a42'); g.fillStyle = c; g.fill(p); line(g, 'rgba(140,76,40,.55)', s * 0.05, (o) => { for (const k of [-0.24, 0, 0.24]) { o.moveTo(x + k * s * 0.7, y - s * 0.5); o.quadraticCurveTo(x + k * s * 1.7, y, x + k * s * 0.7, y + s * 0.5); } }); for (const k of [-1, 1]) oval(g, x, y + k * s * 0.54, s * 0.34, s * 0.11, '#6f4a34'); };
    const oldTree = (g, x, y, W, s) => {
      const p = path((q) => { q.moveTo(x - W * 0.62, -10); q.bezierCurveTo(x - W * 0.34, y * 0.26, x - W * 0.62, y * 0.62, x - W * 0.62, y * 0.8); q.quadraticCurveTo(x - W * 0.7, y * 0.96, x - W * 1.1, y + 14); q.lineTo(x + W * 1.1, y + 14); q.quadraticCurveTo(x + W * 0.72, y * 0.95, x + W * 0.56, y * 0.8); q.bezierCurveTo(x + W * 0.44, y * 0.6, x + W * 0.7, y * 0.26, x + W * 0.5, -10); q.closePath(); });
      g.fillStyle = grad(g, 0, 0, 0, y, ['#6b4a4c', [0.4, '#a5755a'], [0.75, '#8a6650'], '#5f7a4c']); g.fill(p);
      g.save(); g.clip(p);
      for (let i = -4; i <= 4; i++) { const u = x + i * W * 0.14; line(g, i % 2 ? 'rgba(66,30,48,.3)' : 'rgba(255,220,160,.2)', W * 0.035, (o) => { o.moveTo(u, -10); o.bezierCurveTo(u + W * 0.09, y * 0.3, u - W * 0.1, y * 0.6, u + i * W * 0.05, y * 0.84); o.lineTo(u + i * W * 0.14, y + 12); }); }
      g.restore();
      roll(g, p, '46,18,62', 0.5, W * 0.3, -s, 0); roll(g, p, '255,220,140', 0.95, W * 0.05, s, 0);
      const wy = y * 0.62; line(g, 'rgba(66,30,48,.45)', W * 0.05, (o) => o.ellipse(x, wy, W * 0.34, W * 0.38, 0, 0, TAU)); pane(g, x, wy, W * 0.2);
      for (const [u, v, R, c] of [[0.52, 0.4, 0.4, AMBER], [-0.5, 0.33, 0.34, RED], [0.5, 0.52, 0.28, ROSE], [-0.56, 0.5, 0.27, AMBER], [0.54, 0.74, 0.34, RED]]) { const cx = x + u * W, cy = v * y; g.save(); g.clip(p); glow(g, cx, cy + R * W * 0.3, R * W * 1.7, '255,196,104', 0.8); g.restore(); toad(g, cx, cy + 1, 0, R * W, c, s, 0, u * 0.1); }
      const ms = path((q) => { q.moveTo(x - W * 1.2, y + 20); q.lineTo(x - W * 0.75, y * 0.82); for (let i = 0; i < 6; i++) { const u = x - W * 0.75 + i * W * 0.25; q.quadraticCurveTo(u + W * 0.12, y * (0.77 + (i % 3) * 0.03), u + W * 0.25, y * (0.87 + (i % 2) * 0.015)); } q.lineTo(x + W * 1.2, y + 20); q.closePath(); });
      g.save(); g.clip(p); g.fillStyle = grad(g, 0, y * 0.82, 0, y, ['#9ccb5c', '#4c9450', '#2c7348']); g.fill(ms); roll(g, ms, '226,250,150', 0.7, W * 0.07, 0.2, -1); g.restore();
    };
    const stone = (g, x, y, a, b) => { oval(g, x, y + b * 0.3, a, b, 'rgba(38,72,44,.45)'); oval(g, x, y, a, b, grad(g, 0, y - b, 0, y + b, ['#f1e6b4', '#a9ab7c'])); };

    const air = (g, w, h, sx, sy) => {
      fillAll(g, w, h, ['#0a2f40', [0.17, '#0f4f5c'], [0.36, '#1f7a70'], [0.52, '#74b27a'], [0.62, '#f4c274'], [0.74, '#4f9a5c'], '#1d5a48']);
      glow(g, sx, sy, 250, '255,186,92', 0.85); glow(g, sx, sy, 120, '255,248,196', 1);
    };

    return { look: {
      up: 0x0a2f40, tint: 0xf8f8f4, side: 0xe4ece2, hemi: [0xfffbea, 0x8fb088], fill: 0xffe8b8, light: '#fff0b024',
      post: [0x4aa05a, 0xe8504a], lip: 0x2f8a48, lipGlow: 0x07260f, led: 0xffe39a, out: ['#4f9a52', '#0f3324'],
      hillDark: '#17644a', hillShade: '#0c3a2c77',
      fall: { n: 28, v: 0.9, size: 1.5, color: ['#fff2a0', '#ffe070', '#d9ff9c'], draw: (g) => { glow(g, 32, 32, 31, '255,255,255', 0.75); disc(g, 32, 32, 7, '#ffffff'); } },
      back(g, w, h, front = g, ridge = K.hill) {
        air(g, w, h, 300, 262);
        for (const [x, t, c, k] of [[222, 17, '#8fbf7c', 1], [266, 11, '#c2cf84', 1], [346, 14, '#b9cb80', -1], [396, 20, '#7fb676', -1], [20, 22, '#4f9a76', 1]]) trunk(g, x, t, 440, c, k);
        glow(g, 300, 270, 170, '255,232,150', 0.75);
        for (const [x, t, c, k] of [[176, 30, '#2f7f68', 1], [456, 38, '#256e60', -1], [66, 42, '#1b5a56', 1]]) trunk(g, x, t, 450, c, k);
        for (const [x, y, r] of [[36, 430, 40], [112, 436, 32], [192, 434, 27], [404, 434, 30], [476, 428, 42]]) bush(g, x, y, r, '#2a7a5c', '#7dbb6a');
        const R = rnd(17);
        for (let i = 0; i < 34; i++) { const x = R() * w, y = R() * 96 - 16; leaf(g, x, y, 40 + R() * 40, 0.6 + R() * 2, ['#125049', '#2c7c5c'], ['#0d4042', '#1f6654']); }
        beams(g, 372, -60, [[1.98, 26, 620], [1.78, 40, 680], [1.6, 22, 600], [2.22, 30, 560], [1.42, 30, 600]], 0.34);
        ridge(g, '#a3c668', 424, 12, 1.2, 2.4, w, h);
        toad(g, 262, 436, 56, 34, FAR, 1); toad(g, 344, 438, 74, 40, FAR, -1); toad(g, 306, 442, 30, 19, FAR, 1); toad(g, 228, 440, 30, 17, FAR, 1);
        glow(g, 300, 396, 120, '255,226,140', 0.5); glow(g, 303, 428, 26, '255,80,80', 0.75); spark(g, 303, 428, 7, '#ffe0d6');      // 빨강이 떨어진 자리
        ridge(g, '#5fac56', 458, 15, 1.1, 0.3, w, h);
        g.fillStyle = grad(g, 0, 440, 0, 620, ['#fff0ac', '#e6d68c', '#b9bd74']); g.beginPath(); g.moveTo(292, 446); g.bezierCurveTo(330, 476, 250, 498, 236, 530); g.bezierCurveTo(222, 566, 240, 600, 210, 672); g.lineTo(350, 672); g.bezierCurveTo(340, 610, 300, 580, 306, 540); g.bezierCurveTo(314, 506, 352, 480, 304, 446); g.fill();
        ridge(g, '#3d8f4e', 520, 10, 1.4, 3.4, w, h);
        for (const e of [[270, 540, 22, 7], [290, 566, 27, 9], [262, 594, 30, 10]]) stone(g, ...e);
        glow(g, 154, 326, 200, '255,178,84', 0.75); glow(g, 406, 384, 140, '255,178,84', 0.7);
        toad(front, 146, 604, 306, 118, RED, 1, 8, 0.05); pane(front, 153, 424, 15); lamp(front, 232, 308, 348, 24);
        toad(front, 412, 606, 232, 78, AMBER, -1, -6, -0.06);
        toad(front, 340, 612, 116, 44, ROSE, -1, -5, -0.05); toad(front, 376, 616, 70, 27, RED, -1); toad(front, 232, 616, 78, 30, ROSE, 1, 4, 0.06);
        fern(front, 52, 616, 104); fern(front, 484, 616, 96); fern(front, 292, 634, 62);
        for (const [x, y, r] of [[112, 616, 30], [268, 622, 24], [456, 618, 28]]) grass(front, x, y, r);
        ridge(front, '#79c052', 606, 8, 1.7, 0.6, w, h);
        for (const [x, y, r] of [[104, 624, 8], [126, 634, 6], [204, 628, 7], [330, 630, 7], [350, 622, 5], [440, 628, 8]]) bloom(front, x, y, r, x % 4 ? '#fff6ea' : '#ffc4cf');
        sprig(front, 18, 62, 0.02, 112, 7, 56); sprig(front, 494, 50, PI - 0.02, 128, 8, 56);
        for (const e of [[262, 330, 2.6], [212, 372, 2], [330, 316, 2.2], [366, 246, 2.6], [286, 188, 2], [70, 372, 2.4], [474, 262, 2.2], [312, 480, 2.4], [44, 236, 2], [250, 268, 1.8], [318, 372, 1.8], [390, 214, 2], [188, 130, 2], [440, 300, 1.8], [236, 452, 2]]) fly(g, ...e);
      },
      wall(g, w, h, k, front = g, ridge = K.hill) {
        const s = k < 0 ? 1 : -1, X = (x) => (k < 0 ? x : w - x);
        air(g, w, h, X(w * 0.8), 270);
        for (const [x, t, c, b] of [[322, 20, '#7fb676', 1], [372, 15, '#a8c67c', 1], [250, 28, '#3a8a6c', 1], [56, 40, '#1b5a56', 1]]) trunk(g, X(x), t, 460, c, b * s);
        for (const [x, y, r] of [[34, 440, 40], [120, 446, 32], [220, 444, 28], [384, 440, 34]]) bush(g, X(x), y, r, '#2a7a5c', '#7dbb6a');
        const R = rnd(23 + k);
        for (let i = 0; i < 28; i++) leaf(g, R() * w, R() * 96 - 16, 40 + R() * 40, 0.6 + R() * 2, ['#125049', '#2c7c5c'], ['#0d4042', '#1f6654']);
        beams(g, X(330), -60, s > 0 ? [[1.9, 30, 640], [1.66, 24, 600], [2.14, 34, 600]] : [[1.24, 30, 640], [1.48, 24, 600], [1, 34, 600]], 0.32);
        ridge(g, '#92c062', 440, 13, 1.2, k + 1, w, h); toad(g, X(300), 452, 66, 36, FAR, s); toad(g, X(350), 454, 40, 23, FAR, s); ridge(g, '#4a9b50', 486, 14, 1.3, k, w, h);
        if (k) {
          glow(g, X(150), 340, 200, '255,178,84', 0.7);
          if (k < 0) { oldTree(front, 138, 612, 104, 1); toad(front, 296, 610, 186, 68, RED, 1, 6, 0.07); toad(front, 236, 616, 84, 32, AMBER, 1); }
          else { toad(front, 262, 606, 318, 112, ROSE, -1, -8, -0.05); lamp(front, 176, 300, 344, 26); toad(front, 112, 610, 172, 62, AMBER, -1, -4, -0.06); toad(front, 180, 614, 66, 26, RED, -1); }
          fern(front, X(66), 616, 112); fern(front, X(356), 618, 90);
          grass(front, X(214), 618, 26); grass(front, X(318), 620, 24); sprig(front, X(18), 60, k < 0 ? 0.02 : PI - 0.02, 118, 7, 58);
          for (const e of [[250, 300, 2.8], [330, 236, 2.4], [60, 330, 2.4], [208, 470, 2.6], [286, 210, 2], [366, 330, 2], [232, 390, 1.8], [268, 132, 2]]) fly(g, X(e[0]), e[1], e[2]);
        }
        ridge(front, '#79c052', 604, 8, 1.6, k + 2, w, h);
        for (const [x, y, r] of [[110, 626, 8], [132, 634, 6], [222, 630, 7], [318, 626, 8], [340, 634, 5]]) bloom(front, X(x), y, r, x % 4 ? '#fff6ea' : '#ffc4cf');
      },
      floor(g, w) {
        g.fillStyle = grad(g, 0, 0, w, w, ['#d6e8ad', '#c6dd9c', '#d9eab4']); g.fillRect(0, 0, w, w);
        const R = rnd(29);
        for (let i = 0; i < 46; i++) { const r = 16 + R() * 40; oval(g, R() * w, R() * w, r, r * 0.6, i % 2 ? 'rgba(150,192,104,.2)' : 'rgba(240,250,204,.36)', R() * 3); }
        for (let i = 0; i < 240; i++) { const x = R() * w, y = R() * w, a = -PI / 2 + (R() - 0.5) * 1.6; line(g, i % 3 ? 'rgba(120,170,84,.34)' : 'rgba(248,255,214,.6)', 1.6, (o) => { o.moveTo(x, y); o.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); }); }
        for (let i = 0; i < 16; i++) { const x = R() * w, y = R() * w, t = R() * 3, r = 5 + R() * 3; for (let j = 0; j < 3; j++) { const a = t + j / 3 * TAU; oval(g, x + Math.cos(a) * r, y + Math.sin(a) * r, r, r * 0.82, 'rgba(126,180,92,.5)', a); } }
        for (let i = 0; i < 9; i++) { const x = R() * w, y = R() * w, t = R() * 3; for (let j = 0; j < 6; j++) { const a = t + j / 6 * TAU; oval(g, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.4, 2.8, 'rgba(255,255,255,.9)', a); } disc(g, x, y, 2.8, '#ffd873'); }
      },
      raised(f, w, h, k) {
        f.save(); f.globalCompositeOperation = 'source-atop';
        const q = (x, y, r, a) => glow(f, x, y, r, '255,226,140', a);
        if (k === 2) { q(300, 250, 200, 0.24); f.fillStyle = grad(f, 0, 470, 0, 672, ['rgba(14,60,50,0)', 'rgba(14,60,50,.3)']); f.fillRect(0, 470, w, 202); }
        else { q(k < 0 ? w : 0, 260, 230, 0.26); f.fillStyle = grad(f, 0, 470, 0, 672, ['rgba(14,60,50,0)', 'rgba(14,60,50,.34)']); f.fillRect(0, 470, w, 202); }
        f.restore();
      },
    } };
  });
})();

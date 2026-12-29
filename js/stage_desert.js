'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addStage) return;
  P.FAR.claw[7] = {
    coat: 0x12a199, glow: 0x03302f, trim: 0xffcf7a, badge: 0xfff2d6, tint: [1, 0.76, 0.36], cap: 0xf7b951,
    emblem: ({ on, mat, BALL, ROD, TAU }) => {
      on(BALL, 'gold', mat(0, 0, 0.1, 0, 0, 0, 0.14, 0.14, 0.09));
      for (let i = 0; i < 12; i++) on(ROD, i % 2 ? 'mark' : 'gold', mat(0, 0, 0.08, 0, 0, i / 12 * TAU).multiply(mat(0, 0.235, 0, 0, 0, 0, 0.026, i % 2 ? 0.06 : 0.1, 0.026)));
    },
  };

  P.addStage(7, (K) => {
    const { TAU, grad, fillAll, glow, disc, oval, poly, line, spark, rnd } = K;
    const PI = Math.PI;
    const path = (f) => { const p = new Path2D(); f(p); return p; };
    const roll = (g, p, rgb, a, r, dx, dy) => {
      g.save(); g.clip(p); g.lineJoin = 'round'; g.strokeStyle = 'rgba(' + rgb + ',' + a * 0.19 + ')';
      for (let i = 1; i <= 10; i++) { const w = r * i / 5; g.save(); g.translate(-dx * w * 0.45, -dy * w * 0.45); g.lineWidth = w; g.stroke(p); g.restore(); }
      g.restore();
    };
    const SUNNY = '255,238,170', DUSK = '116,38,74';

    const sky = (g, w, h, sx, sy, r) => {
      fillAll(g, w, h, ['#17859a', [0.13, '#3fb1b2'], [0.25, '#a3dcc6'], [0.34, '#ffe2ae'], [0.44, '#ffb566'], [0.58, '#fb8f58'], '#ea7c50']);
      glow(g, sx, sy + 30, 240, '255,190,92', 0.8);
      if (r) { for (const [q, a] of [[1.75, 0.14], [1.44, 0.2], [1.18, 0.34]]) disc(g, sx, sy, r * q, 'rgba(255,236,160,' + a + ')'); const q = g.createLinearGradient(0, sy - r, 0, sy + r); q.addColorStop(0, '#fffef2'); q.addColorStop(0.5, '#fff3b4'); q.addColorStop(1, '#ffd05e'); disc(g, sx, sy, r, q); }
    };
    const band = (g, x, y, L, t) => { const p = path((q) => { q.moveTo(x - L, y); q.quadraticCurveTo(x - L * 0.7, y - t * 0.7, x - L * 0.42, y - t * 0.6); q.quadraticCurveTo(x - L * 0.26, y - t * 1.7, x, y - t * 1.25); q.quadraticCurveTo(x + L * 0.2, y - t * 1.9, x + L * 0.42, y - t * 0.8); q.quadraticCurveTo(x + L * 0.72, y - t * 0.8, x + L, y); q.quadraticCurveTo(x, y + t * 0.5, x - L, y); }); g.fillStyle = grad(g, 0, y - t * 1.6, 0, y + t * 0.3, ['#ffd9bd', '#ffb98f', '#fff0b4']); g.save(); g.globalAlpha = 0.86; g.fill(p); g.restore(); roll(g, p, '255,250,214', 0.8, t * 0.3, 0, 1); };

    const pyramid = (g, x, y, W, H, s) => {
      const m = x - s * W * 0.2, L = [[x, y - H], [x + s * W, y], [m, y]], D = [[x, y - H], [m, y], [x - s * W, y]];
      g.fillStyle = grad(g, 0, y - H, 0, y, ['#ffe9ae', '#fdc27c']); poly(g, g.fillStyle, L); poly(g, grad(g, 0, y - H, 0, y, ['#d98a6a', '#f0ac76']), D);
      for (const [T, c] of [[L, 'rgba(206,120,72,.3)'], [D, 'rgba(255,214,150,.24)']]) { const p = path((q) => { T.forEach((v, i) => (i ? q.lineTo(...v) : q.moveTo(...v))); q.closePath(); }); g.save(); g.clip(p); for (let i = 1; i < 9; i++) line(g, c, 1.3, (o) => { const v = y - H + H * i / 9; o.moveTo(x - W, v); o.lineTo(x + W, v); }); g.restore(); }
      line(g, '#fff6cc', 2, (o) => { o.moveTo(x, y - H); o.lineTo(x + s * W, y); });
    };

    const dune = (g, x0, xp, x1, yp, yb, h, s, c, d) => {
      const body = path((q) => { q.moveTo(x0, h + 4); q.lineTo(x0, yb); q.bezierCurveTo(x0 + (xp - x0) * 0.45, yb, xp - (xp - x0) * 0.3, yp, xp, yp); q.bezierCurveTo(xp + (x1 - xp) * 0.3, yp + (yb - yp) * 0.12, x1 - (x1 - xp) * 0.5, yb, x1, yb); q.lineTo(x1, h + 4); q.closePath(); });
      const W = s > 0 ? xp - x0 : x1 - xp, dark = path((q) => { q.moveTo(xp, yp); q.bezierCurveTo(xp + s * W * 0.03, yp + (yb - yp) * 0.45, xp - s * W * 0.3, yp + (yb - yp) * 0.6, xp - s * W * 0.16, yb + 20); q.bezierCurveTo(xp - s * W * 0.06, yb + 60, xp - s * W * 0.26, h, xp - s * W * 0.26, h + 4); q.lineTo(xp - s * W * 1.6, h + 4); q.lineTo(xp - s * W * 1.6, yp - 20); q.closePath(); });
      g.fillStyle = grad(g, 0, yp, 0, yb + 70, c); g.fill(body);
      g.save(); g.clip(body);
      for (let i = 0; i < 9; i++) { const v = yp + 16 + i * (yb - yp + 60) / 8; line(g, 'rgba(255,248,208,.3)', 1.8, (o) => { o.moveTo(x0, v + 10); for (let x = x0; x <= x1; x += 14) o.lineTo(x, v + 10 + Math.sin(x / 27 + i * 1.3) * 3.4 + Math.abs(x - xp) * 0.1); }); }
      g.fillStyle = grad(g, 0, yp, 0, yb + 70, d); g.fill(dark); roll(g, dark, DUSK, 0.26, (yb - yp) * 0.3 + 6, s, 0);
      line(g, 'rgba(255,244,190,.75)', 2, (o) => { o.moveTo(xp, yp); o.bezierCurveTo(xp + s * W * 0.03, yp + (yb - yp) * 0.45, xp - s * W * 0.3, yp + (yb - yp) * 0.6, xp - s * W * 0.16, yb + 20); });
      g.restore();
      roll(g, body, SUNNY, 0.95, 5, 0, -1);
    };
    const S1 = [['#ffd58e', '#fbb870', '#f5a563'], ['#e59a6a', '#dd8c62', '#d98660']], S2 = [['#ffcc7c', '#f8ab5e', '#ee9750'], ['#e2935f', '#d6805a', '#cc7454']], S3 = [['#ffdc96', '#fcb968', '#ee9a54'], ['#dd8a5a', '#cf7850', '#c46c4c']];

    const onion = (g, x, y, r, s, c = ['#8df0dc', '#22b5ab', '#0f7f88']) => {
      const p = path((q) => { q.moveTo(x - r * 0.86, y); q.bezierCurveTo(x - r * 1.36, y - r * 0.72, x - r * 0.52, y - r * 1.06, x, y - r * 1.62); q.bezierCurveTo(x + r * 0.52, y - r * 1.06, x + r * 1.36, y - r * 0.72, x + r * 0.86, y); q.closePath(); });
      line(g, '#ffdf86', r * 0.09, (o) => { o.moveTo(x, y - r * 1.5); o.lineTo(x, y - r * 2.04); }); disc(g, x, y - r * 1.76, r * 0.12, '#ffd668'); disc(g, x, y - r * 2.04, r * 0.08, '#fff2b4');
      const q = g.createRadialGradient(x + s * r * 0.5, y - r * 0.7, 0, x, y - r * 0.6, r * 1.3); c.forEach((v, i) => q.addColorStop(i / 2, v)); g.fillStyle = q; g.fill(p);
      g.save(); g.clip(p); for (const k of [-0.62, -0.22, 0.22, 0.62]) line(g, 'rgba(255,236,160,.5)', r * 0.045, (o) => { o.moveTo(x + k * r, y); o.bezierCurveTo(x + k * r * 1.55, y - r * 0.72, x + k * r * 0.55, y - r * 1.06, x, y - r * 1.6); }); g.restore();
      roll(g, p, SUNNY, 0.9, r * 0.12, s, -0.2); roll(g, p, '20,40,90', 0.4, r * 0.34, -s, 0.1);
      g.fillStyle = grad(g, 0, y - r * 0.08, 0, y + r * 0.16, ['#fff0b0', '#e79b45']); g.fillRect(x - r * 0.98, y - r * 0.05, r * 1.96, r * 0.2);
    };
    const arch = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - a, y); g.lineTo(x - a, y - b * 0.56); g.bezierCurveTo(x - a * 1.1, y - b * 0.8, x - a * 0.4, y - b * 0.9, x, y - b); g.bezierCurveTo(x + a * 0.4, y - b * 0.9, x + a * 1.1, y - b * 0.8, x + a, y - b * 0.56); g.lineTo(x + a, y); g.closePath(); g.fill(); };
    const LAMPLIT = (g, y, b) => grad(g, 0, y - b, 0, y, ['#ffb252', '#ffe48a', '#fff6c6']);
    const palace = (g, x, y, u, s) => {
      const wall = (a, b, t) => { g.fillStyle = grad(g, a, 0, b, 0, s > 0 ? ['#d58d6c', '#f6c18a', '#ffe7b4'] : ['#ffe7b4', '#f6c18a', '#d58d6c']); g.fillRect(a, t, b - a, y - t); };
      const crown = (a, b, t) => { for (let v = a; v < b - 1; v += u * 0.11) { g.fillStyle = '#ffe0a4'; g.fillRect(v, t - u * 0.06, u * 0.066, u * 0.07); } line(g, '#fff2c0', u * 0.018, (o) => { o.moveTo(a, t); o.lineTo(b, t); }); };
      const tower = (cx, t, r) => { wall(cx - r, cx + r, t); g.fillStyle = '#ffdf9c'; g.fillRect(cx - r * 1.5, t + u * 0.16, r * 3, u * 0.045); g.fillStyle = '#c9795a'; g.fillRect(cx - r * 1.3, t + u * 0.205, r * 2.6, u * 0.025); arch(g, cx, t + u * 0.13, r * 0.46, u * 0.1, LAMPLIT(g, t + u * 0.13, u * 0.1)); onion(g, cx, t, r * 1.2, s); };
      tower(x - u * 0.86, y - u * 1.12, u * 0.09); tower(x + u * 0.88, y - u * 1.3, u * 0.095);
      wall(x - u * 0.74, x + u * 0.74, y - u * 0.52); crown(x - u * 0.74, x + u * 0.74, y - u * 0.52);
      for (const k of [-0.52, 0.52]) { wall(x + k * u - u * 0.15, x + k * u + u * 0.15, y - u * 0.66); onion(g, x + k * u, y - u * 0.66, u * 0.16, s, ['#ffe9a4', '#f4b04a', '#c9713a']); }
      wall(x - u * 0.3, x + u * 0.3, y - u * 0.8); crown(x - u * 0.3, x + u * 0.3, y - u * 0.8);
      onion(g, x, y - u * 0.84, u * 0.29, s);
      arch(g, x, y, u * 0.19, u * 0.6, '#c57a58'); arch(g, x, y, u * 0.14, u * 0.52, LAMPLIT(g, y, u * 0.52));
      for (const k of [-0.6, -0.44, 0.44, 0.6]) arch(g, x + k * u, y - u * 0.16, u * 0.045, u * 0.2, LAMPLIT(g, y - u * 0.16, u * 0.2));
      for (const k of [-0.18, 0.18]) arch(g, x + k * u * 1.24, y - u * 0.6, u * 0.03, u * 0.12, LAMPLIT(g, y - u * 0.6, u * 0.12));
    };

    const camel = (g, x, y, u, c, cloth) => {
      line(g, c, u * 0.085, (o) => { for (const [a, b] of [[-0.27, -0.34], [-0.16, -0.1], [0.2, 0.14], [0.31, 0.38]]) { o.moveTo(x + a * u, y - u * 0.5); o.lineTo(x + (a + b) / 2 * u, y - u * 0.26); o.lineTo(x + b * u, y - u * 0.03); } });
      oval(g, x + u * 0.03, y - u * 0.56, u * 0.39, u * 0.16, c); oval(g, x + u * 0.03, y - u * 0.74, u * 0.17, u * 0.17, c);
      line(g, c, u * 0.12, (o) => { o.moveTo(x - u * 0.32, y - u * 0.56); o.quadraticCurveTo(x - u * 0.6, y - u * 0.46, x - u * 0.56, y - u * 0.88); });
      oval(g, x - u * 0.64, y - u * 0.91, u * 0.14, u * 0.07, c, -0.1); line(g, c, u * 0.035, (o) => { o.moveTo(x - u * 0.54, y - u * 0.93); o.lineTo(x - u * 0.5, y - u * 1.01); o.moveTo(x + u * 0.41, y - u * 0.58); o.quadraticCurveTo(x + u * 0.5, y - u * 0.5, x + u * 0.47, y - u * 0.36); });
      g.fillStyle = cloth; g.beginPath(); g.moveTo(x - u * 0.16, y - u * 0.8); g.quadraticCurveTo(x + u * 0.03, y - u * 1.02, x + u * 0.22, y - u * 0.8); g.lineTo(x + u * 0.25, y - u * 0.48); g.lineTo(x - u * 0.19, y - u * 0.48); g.fill();
      line(g, '#ffe6a4', u * 0.03, (o) => { o.moveTo(x - u * 0.18, y - u * 0.52); o.lineTo(x + u * 0.24, y - u * 0.52); });
      oval(g, x + u * 0.03, y - u * 0.98, u * 0.15, u * 0.075, '#ffd284');
    };

    const frond = (g, x, y, L, a, sag, c1, c2) => {
      const N = 12, at = (t) => [x + Math.cos(a) * L * t, y + Math.sin(a) * L * t + sag * L * t * t], S = (o) => { o.moveTo(x, y); for (let i = 1; i <= N; i++) o.lineTo(...at(i / N)); };
      line(g, c2, L * 0.05, S);
      for (let i = 1; i <= N; i++) {
        const t = i / N, [px, py] = at(t), b = Math.atan2(Math.sin(a) + 2 * sag * t, Math.cos(a)), l = L * 0.36 * Math.pow(Math.sin(PI * (0.2 + t * 0.66)), 0.8), w = L * 0.06;
        for (const k of [-1, 1]) { const d = b + k * (0.92 - t * 0.4), ex = px + Math.cos(d) * l, ey = py + Math.sin(d) * l + l * 0.24, nx = -Math.sin(d) * w, ny = Math.cos(d) * w; g.fillStyle = Math.sin(d) < Math.sin(b) ? c1 : c2; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo((px + ex) / 2 + nx, (py + ey) / 2 + ny, ex, ey); g.quadraticCurveTo((px + ex) / 2 - nx, (py + ey) / 2 - ny, px, py); g.fill(); }
      }
      line(g, '#f2e08a', L * 0.016, S);
    };
    const palm = (g, x, y, H, lean, s, u = 1) => {
      const tx = x + lean, ty = y - H, r = 12.5 * u, p = path((q) => { q.moveTo(x - r * 1.7, y); q.bezierCurveTo(x - r * 1.1, y - H * 0.4, tx - lean * 0.24 - r, y - H * 0.7, tx - r * 0.72, ty); q.lineTo(tx + r * 0.72, ty); q.bezierCurveTo(tx - lean * 0.24 + r, y - H * 0.7, x + r * 1.1, y - H * 0.4, x + r * 1.7, y); q.closePath(); });
      const F = 104 * u, bright = ['#cfe374', '#6cb65e'], mid = ['#54b274', '#24836a'], deep = ['#2a8a72', '#14605f'], tone = (a) => (Math.cos(a) * s > 0.55 ? bright : Math.cos(a) * s > -0.2 ? mid : deep);
      for (const [a, l, z] of [[0.55, 0.78, 0.5], [PI - 0.55, 0.78, 0.5], [-0.95, 0.9, 0.42], [-PI + 0.95, 0.9, 0.42], [-1.75, 0.8, 0.2]]) frond(g, tx, ty, F * l, a, z, ...deep);
      g.fillStyle = grad(g, 0, ty, 0, y, ['#9a5a44', '#c98352', '#b06a48']); g.fill(p);
      g.save(); g.clip(p); for (let i = 1; i < 22; i++) { const v = ty + H * i / 21; line(g, 'rgba(98,42,52,.42)', r * 0.3, (o) => { o.moveTo(x - H, v - r * 0.2); o.moveTo(Math.min(x, tx) - r * 2, v); o.quadraticCurveTo((x + tx) / 2, v + r * 1.1, Math.max(x, tx) + r * 2, v); }); line(g, 'rgba(255,222,150,.36)', r * 0.16, (o) => { o.moveTo(Math.min(x, tx) - r * 2, v + r * 0.3); o.quadraticCurveTo((x + tx) / 2, v + r * 1.4, Math.max(x, tx) + r * 2, v + r * 0.3); }); } g.restore();
      roll(g, p, DUSK, 0.5, r * 0.8, -s, 0); roll(g, p, SUNNY, 1, r * 0.24, s, 0);
      for (const [a, l, z] of [[-1.35, 0.86, 0.24], [0.12, 0.92, 0.6], [PI - 0.12, 0.92, 0.6], [-0.42, 1, 0.56], [-PI + 0.42, 1, 0.56]]) frond(g, tx, ty, F * l, a, z, ...tone(a));
      for (const [a, b] of [[-1.1, 1.2], [0.9, 1.3], [0, 1.9], [-0.3, 0.7], [0.5, 2.3]]) { const q = g.createRadialGradient(tx + a * r - r * 0.2, ty + b * r - r * 0.3, 0, tx + a * r, ty + b * r, r * 0.8); q.addColorStop(0, '#ffcf6a'); q.addColorStop(1, '#c0532e'); disc(g, tx + a * r, ty + b * r, r * 0.72, q); }
    };
    const agave = (g, x, y, r, s) => { for (const [a, l] of [[-3.0, 0.8], [-0.14, 0.8], [-2.7, 0.95], [-0.44, 0.95], [-2.3, 1.06], [-0.84, 1.06], [-1.95, 1.02], [-1.2, 1.02], [-1.57, 1.1]]) { const ex = x + Math.cos(a) * r * l, ey = y + Math.sin(a) * r * l, nx = -Math.sin(a) * r * 0.13, ny = Math.cos(a) * r * 0.13, p = path((q) => { q.moveTo(x, y); q.quadraticCurveTo((x + ex) / 2 + nx * 1.3, (y + ey) / 2 + ny * 1.3, ex, ey); q.quadraticCurveTo((x + ex) / 2 - nx * 1.3, (y + ey) / 2 - ny * 1.3, x, y); }); g.fillStyle = grad(g, x, y, ex, ey, ['#0f6e6c', '#2ba48e', '#a4e2a8']); g.fill(p); roll(g, p, '230,255,190', 0.9, r * 0.03, s, -0.3); line(g, 'rgba(8,82,84,.4)', r * 0.018, (o) => { o.moveTo(x, y); o.lineTo(x + (ex - x) * 0.9, y + (ey - y) * 0.9); }); } };
    const rock = (g, x, y, a, b, s) => { const p = path((q) => { q.moveTo(x - a, y); q.bezierCurveTo(x - a, y - b * 1.1, x - a * 0.3, y - b * 1.5, x + a * 0.2, y - b * 1.3); q.bezierCurveTo(x + a * 0.8, y - b * 1.2, x + a * 1.1, y - b * 0.5, x + a, y); q.closePath(); }); g.fillStyle = grad(g, 0, y - b * 1.4, 0, y, ['#fbc98c', '#c97a5a']); g.fill(p); roll(g, p, DUSK, 0.4, a * 0.4, -s, 0.3); roll(g, p, SUNNY, 0.9, a * 0.1, s, -0.7); };
    const jar = (g, x, y, r, c, s) => { const p = path((q) => { q.moveTo(x - r * 0.42, y - r * 2.1); q.quadraticCurveTo(x - r * 0.2, y - r * 1.76, x - r * 0.5, y - r * 1.56); q.bezierCurveTo(x - r * 1.3, y - r * 1.2, x - r * 1.06, y - r * 0.2, x - r * 0.46, y); q.lineTo(x + r * 0.46, y); q.bezierCurveTo(x + r * 1.06, y - r * 0.2, x + r * 1.3, y - r * 1.2, x + r * 0.5, y - r * 1.56); q.quadraticCurveTo(x + r * 0.2, y - r * 1.76, x + r * 0.42, y - r * 2.1); q.closePath(); }); g.fillStyle = grad(g, x - r, 0, x + r, 0, s > 0 ? [c[2], c[1], c[0]] : c); g.fill(p); g.save(); g.clip(p); for (const [v, t, k] of [[1.24, 0.12, '#ffe39a'], [0.62, 0.09, '#ffe39a']]) { g.fillStyle = k; g.fillRect(x - r * 1.2, y - r * v, r * 2.4, r * t); } for (let i = -3; i <= 3; i++) poly(g, '#fff0c4', [[x + i * r * 0.36, y - r * 1.12], [x + i * r * 0.36 + r * 0.13, y - r * 0.86], [x + i * r * 0.36, y - r * 0.6], [x + i * r * 0.36 - r * 0.13, y - r * 0.86]]); g.restore(); roll(g, p, DUSK, 0.4, r * 0.4, -s, 0); roll(g, p, SUNNY, 0.9, r * 0.1, s, 0); oval(g, x, y - r * 2.1, r * 0.46, r * 0.13, '#ffe0a0'); oval(g, x, y - r * 2.1, r * 0.34, r * 0.08, '#7a3b3c'); };
    const lamp = (g, x, y, r) => { const c = grad(g, 0, y - r, 0, y + r * 0.4, ['#fff6be', '#ffcb52', '#cf7a2c']); line(g, '#e79b3a', r * 0.13, (o) => o.ellipse(x + r * 0.98, y - r * 0.16, r * 0.34, r * 0.28, 0.3, -2.3, 2.1)); const p = path((q) => { q.moveTo(x - r * 1.72, y - r * 0.6); q.quadraticCurveTo(x - r * 1.1, y - r * 0.5, x - r * 0.7, y - r * 0.24); q.quadraticCurveTo(x, y - r * 0.5, x + r * 0.8, y - r * 0.28); q.quadraticCurveTo(x + r * 0.7, y + r * 0.42, x, y + r * 0.44); q.quadraticCurveTo(x - r * 0.9, y + r * 0.4, x - r * 1.72, y - r * 0.6); }); g.fillStyle = c; g.fill(p); roll(g, p, '140,50,30', 0.5, r * 0.3, 0.2, 1); oval(g, x, y - r * 0.4, r * 0.5, r * 0.24, c); disc(g, x, y - r * 0.72, r * 0.13, '#fff0a8'); poly(g, '#d98a34', [[x - r * 0.22, y + r * 0.4], [x + r * 0.22, y + r * 0.4], [x + r * 0.42, y + r * 0.66], [x - r * 0.42, y + r * 0.66]]); oval(g, x - r * 0.2, y - r * 0.12, r * 0.3, r * 0.08, 'rgba(255,255,240,.9)', 0.1); };
    const lantern = (g, x, y0, y, r, c) => { line(g, '#a8683c', 2.6, (o) => { o.moveTo(x, y0); o.lineTo(x, y - r * 1.5); }); onion(g, x, y - r * 0.72, r * 0.52, 1, ['#ffeaa4', '#e8a042', '#a85a34']); const p = path((q) => { q.moveTo(x - r * 0.5, y - r * 0.72); q.lineTo(x + r * 0.5, y - r * 0.72); q.quadraticCurveTo(x + r * 0.96, y, x + r * 0.4, y + r * 0.74); q.lineTo(x - r * 0.4, y + r * 0.74); q.quadraticCurveTo(x - r * 0.96, y, x - r * 0.5, y - r * 0.72); q.closePath(); }); const q = g.createRadialGradient(x, y + r * 0.1, 0, x, y, r); q.addColorStop(0, '#fffbd8'); q.addColorStop(0.42, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fill(p); g.save(); g.clip(p); line(g, '#c98038', r * 0.07, (o) => { for (const k of [-1, -0.34, 0.34, 1]) { o.moveTo(x + k * r * 0.48, y - r * 0.8); o.quadraticCurveTo(x + k * r * 0.95, y, x + k * r * 0.4, y + r * 0.8); } o.moveTo(x - r, y); o.lineTo(x + r, y); }); g.restore(); line(g, '#ffdc84', r * 0.08, (o) => { o.moveTo(x - r * 0.52, y - r * 0.72); o.lineTo(x + r * 0.52, y - r * 0.72); o.moveTo(x - r * 0.42, y + r * 0.74); o.lineTo(x + r * 0.42, y + r * 0.74); o.moveTo(x, y + r * 0.74); o.lineTo(x, y + r * 1.1); }); disc(g, x, y + r * 1.14, r * 0.12, c[1]); };
    const rug = (g, x, y, L, t) => { g.save(); g.translate(x, y); g.rotate(t); const top = (u) => -Math.sin(u * PI * 1.1 + 0.5) * L * 0.1, p = path((q) => { q.moveTo(-L, top(-1)); for (let i = 1; i <= 20; i++) { const u = -1 + i / 10; q.lineTo(u * L, top(u)); } for (let i = 20; i >= 0; i--) { const u = -1 + i / 10; q.lineTo(u * L * 1.02 + L * 0.3, top(u) + L * 0.5); } q.closePath(); }); g.fillStyle = grad(g, -L, 0, L, 0, ['#0f8f8e', '#e2574c', '#12a199']); g.fill(p); g.save(); g.clip(p); for (const [v, c, w] of [[0.07, '#ffd873', 0.04], [0.43, '#ffd873', 0.04]]) line(g, c, L * w, (o) => { for (let i = 0; i <= 20; i++) { const u = -1 + i / 10; o.lineTo(u * L + v * L * 0.6, top(u) + v * L); } }); for (let i = 0; i < 7; i++) { const u = -0.78 + i * 0.27, cx = u * L + L * 0.15, cy = top(u) + L * 0.25; poly(g, i % 2 ? '#ffe9b0' : '#7ff0dc', [[cx - L * 0.12, cy - L * 0.02], [cx - L * 0.02, cy - L * 0.11], [cx + L * 0.12, cy + L * 0.02], [cx + L * 0.02, cy + L * 0.11]]); } g.restore(); roll(g, p, SUNNY, 0.8, L * 0.035, 0.3, -1); for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const bx = (k < 0 ? -L : L) + (i + 0.4) * L * 0.066, by = top(k) + (i + 0.4) * L * 0.108; line(g, '#ffe08a', L * 0.026, (o) => { o.moveTo(bx, by); o.lineTo(bx + k * L * 0.1, by + L * 0.04); }); } g.restore(); };

    const lake = (g, w, y, b, sx) => {
      const shore = (d) => path((q) => { q.moveTo(-10, y + b); for (let x = -10; x <= w + 10; x += 6) q.lineTo(x, y + d + Math.sin(x / 47) * 5 + Math.sin(x / 19 + 1) * 1.8); q.lineTo(w + 10, y + b); q.closePath(); });
      g.fillStyle = 'rgba(178,92,66,.5)'; g.fill(shore(-9)); g.fillStyle = '#ffedc0'; g.fill(shore(-5));
      const p = shore(0); g.fillStyle = grad(g, 0, y, 0, y + b, ['#fff0b4', [0.12, '#b4f4da'], [0.42, '#3fd3c6'], '#0f9aa6']); g.fill(p);
      g.save(); g.clip(p); glow(g, sx, y, 120, '255,240,160', 0.95);
      const R = rnd(83); for (let i = 0; i < 64; i++) { const t = R(), v = y + 6 + t * b, m = (6 + R() * 26) * (0.5 + t), u = i % 2 ? sx + (R() - 0.5) * 90 * (0.5 + t) : R() * w; g.fillStyle = i % 2 ? 'rgba(255,250,204,.9)' : 'rgba(222,255,244,.55)'; g.beginPath(); g.ellipse(u, v, m / 2, 0.9 + t * 0.7, 0, 0, TAU); g.fill(); }
      g.restore(); line(g, 'rgba(255,255,244,.9)', 1.8, (o) => { for (let x = -10; x <= w + 10; x += 6) o.lineTo(x, y + 2 + Math.sin(x / 47) * 5 + Math.sin(x / 19 + 1) * 1.8); });
    };
    const tiny = (g, x, y, u, s) => { for (const [k, c, a] of [[1, '#2f7f68', 1], [-0.62, '#0f7f88', 0.36]]) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, k); line(g, k > 0 ? '#9a5a48' : c, u * 0.08, (o) => { o.moveTo(0, 0); o.quadraticCurveTo(u * 0.02, -u * 0.5, u * 0.16, -u * 0.86); }); for (const [t, l] of [[-3, 0.5], [-2.5, 0.54], [-1.9, 0.44], [-1.2, 0.46], [-0.62, 0.56], [-0.1, 0.52]]) { const ex = u * 0.16 + Math.cos(t) * u * l, ey = -u * 0.86 + Math.sin(t) * u * l * 0.7 + u * 0.12; g.fillStyle = k > 0 && t > -1.5 ? '#6fb45e' : c; g.beginPath(); g.moveTo(u * 0.16, -u * 0.86); g.quadraticCurveTo((u * 0.16 + ex) / 2, (-u * 0.86 + ey) / 2 - u * 0.2, ex, ey); g.quadraticCurveTo((u * 0.16 + ex) / 2, (-u * 0.86 + ey) / 2 - u * 0.04, u * 0.16, -u * 0.86); g.fill(); } g.restore(); } };
    const tent = (g, x, y, u, s) => {
      const T = [x, y - u * 1.06], A = x - u * 0.92, B = x + u * 0.92, roof = path((q) => { q.moveTo(...T); q.quadraticCurveTo(x - u * 0.42, y - u * 0.66, A, y - u * 0.5); for (let i = 0; i < 8; i++) { const v = A + (B - A) * (i + 1) / 8; q.quadraticCurveTo(v - (B - A) / 16, y - u * 0.33, v, y - u * 0.5); } q.quadraticCurveTo(x + u * 0.42, y - u * 0.66, ...T); q.closePath(); }), body = path((q) => { q.moveTo(x - u * 0.8, y - u * 0.5); q.lineTo(x + u * 0.8, y - u * 0.5); q.lineTo(x + u * 0.86, y); q.lineTo(x - u * 0.86, y); q.closePath(); });
      g.fillStyle = grad(g, 0, y - u * 0.5, 0, y, ['#f3bd84', '#fff0c8']); g.fill(body); g.save(); g.clip(body); for (let i = -5; i <= 5; i += 2) { g.fillStyle = 'rgba(40,184,172,.85)'; g.fillRect(x + i * u * 0.16 - u * 0.075, y - u * 0.6, u * 0.15, u); } g.restore(); roll(g, body, '190,86,74', 0.32, u * 0.18, -s, 0.1);
      const door = path((q) => { q.moveTo(x, y - u * 0.52); q.quadraticCurveTo(x - u * 0.08, y - u * 0.16, x - u * 0.36, y + 2); q.lineTo(x + u * 0.36, y + 2); q.quadraticCurveTo(x + u * 0.08, y - u * 0.16, x, y - u * 0.52); }); const q = g.createRadialGradient(x, y - u * 0.1, 0, x, y - u * 0.1, u * 0.5); q.addColorStop(0, '#fffad0'); q.addColorStop(0.5, '#ffc964'); q.addColorStop(1, '#d9683c'); g.fillStyle = q; g.fill(door); line(g, '#fff0bc', u * 0.03, (o) => { o.moveTo(x, y - u * 0.5); o.quadraticCurveTo(x - u * 0.08, y - u * 0.16, x - u * 0.36, y); o.moveTo(x, y - u * 0.5); o.quadraticCurveTo(x + u * 0.08, y - u * 0.16, x + u * 0.36, y); });
      g.fillStyle = '#fff0cc'; g.fill(roof); g.save(); g.clip(roof); for (let i = 0; i < 8; i += 2) { const a = A + (B - A) * i / 8, b = A + (B - A) * (i + 1) / 8, m = (a + b) / 2; g.fillStyle = grad(g, 0, y - u, 0, y - u * 0.4, ['#13a09c', '#3fcdbb']); g.beginPath(); g.moveTo(...T); g.quadraticCurveTo(x + (a - x) * 0.46, y - u * 0.68, a, y - u * 0.5); g.quadraticCurveTo(m, y - u * 0.3, b, y - u * 0.5); g.quadraticCurveTo(x + (b - x) * 0.46, y - u * 0.68, ...T); g.fill(); } g.restore();
      roll(g, roof, '190,86,74', 0.3, u * 0.22, -s, 0.2); roll(g, roof, SUNNY, 0.9, u * 0.04, s, -0.7);
      line(g, '#ffd873', u * 0.026, (o) => { o.moveTo(A, y - u * 0.5); for (let i = 0; i < 8; i++) { const v = A + (B - A) * (i + 1) / 8; o.quadraticCurveTo(v - (B - A) / 16, y - u * 0.33, v, y - u * 0.5); } });
      line(g, '#b5713f', u * 0.035, (o) => { o.moveTo(T[0], T[1] + 3); o.lineTo(T[0], T[1] - u * 0.18); }); poly(g, '#ef5f4d', [[T[0], T[1] - u * 0.18], [T[0] + s * u * 0.24, T[1] - u * 0.12], [T[0], T[1] - u * 0.05]]);
    };

    const gate = (g, x, y, W, H) => {
      const a = W * 0.33, b = H * 0.8, hole = (q) => { q.moveTo(x - a * 0.86, y + 2); q.lineTo(x - a * 0.86, y - b * 0.5); q.bezierCurveTo(x - a * 1.24, y - b * 0.72, x - a * 0.7, y - b * 0.9, x, y - b); q.bezierCurveTo(x + a * 0.7, y - b * 0.9, x + a * 1.24, y - b * 0.72, x + a * 0.86, y - b * 0.5); q.lineTo(x + a * 0.86, y + 2); };
      const p = path((q) => { q.moveTo(x - W / 2, y + 2); q.lineTo(x - W / 2, y - H * 0.92); q.lineTo(x + W / 2, y - H * 0.92); q.lineTo(x + W / 2, y + 2); hole(q); q.closePath(); });
      g.fillStyle = grad(g, x - W / 2, 0, x + W / 2, 0, ['#ffe6b2', '#f4bd86', '#cf8868']); g.fill(p, 'evenodd');
      g.save(); g.clip(p, 'evenodd');
      for (let i = 0; i < 9; i++) for (const k of [-1, 1]) { const v = y - 26 - i * H * 0.098, u = x + k * W * 0.415; poly(g, i % 2 ? '#17a49c' : '#2fc4b4', [[u - W * 0.045, v], [u, v - W * 0.06], [u + W * 0.045, v], [u, v + W * 0.06]]); disc(g, u, v, W * 0.013, '#ffe9a8'); }
      line(g, '#17a49c', W * 0.05, (o) => hole(o)); line(g, '#ffe39a', W * 0.018, (o) => hole(o));
      g.fillStyle = grad(g, 0, y - H * 0.92, 0, y - H * 0.84, ['#fff4cc', '#eaa868']); g.fillRect(x - W / 2, y - H * 0.92, W, H * 0.05); g.fillStyle = 'rgba(140,60,60,.25)'; g.fillRect(x - W / 2, y - H * 0.87, W, 4);
      g.restore();
      for (let i = 0; i < 7; i++) { const v = x - W / 2 + W * (i + 0.5) / 7; const m = path((q) => { q.moveTo(v - W * 0.056, y - H * 0.915); q.lineTo(v - W * 0.056, y - H * 0.95); q.quadraticCurveTo(v - W * 0.05, y - H * 0.98, v, y - H); q.quadraticCurveTo(v + W * 0.05, y - H * 0.98, v + W * 0.056, y - H * 0.95); q.lineTo(v + W * 0.056, y - H * 0.915); q.closePath(); }); g.fillStyle = grad(g, 0, y - H, 0, y - H * 0.91, ['#fff0c0', '#f0b67c']); g.fill(m); roll(g, m, SUNNY, 0.8, 3, -1, -0.6); }
    };

    return { look: {
      up: 0x157f92, tint: 0xfffaf0, side: 0xf3e8d8, hemi: [0xfff8e8, 0xc8a07c], fill: 0xffe2b0, light: '#fff0c02a',
      post: [0xf0b04e, 0x1faea4], lip: 0xe8922e, lipGlow: 0x4a2004, led: 0xb4fff0, out: ['#eba348', '#6e3412'],
      hillDark: '#e58f4e', hillShade: '#a0484666',
      fall: { n: 36, v: -0.7, size: 1, color: ['#fff0a8', '#ffd873', '#ffffff', '#ffe7a0'], draw: (g) => { glow(g, 32, 32, 26, '255,255,255', 0.5); spark(g, 32, 32, 26, '#ffffff'); } },
      back(g, w, h, front = g, ridge = K.hill) {
        const sx = 322, sy = 282;
        sky(g, w, h, sx, sy, 76);
        const R = rnd(71); for (let i = 0; i < 26; i++) spark(g, R() * w, R() * 130, 2 + R() * 3, 'rgba(255,255,236,.75)');
        band(g, 150, 196, 104, 11); band(g, 420, 176, 82, 10); band(g, 300, 236, 96, 7); band(g, 60, 262, 62, 7);
        for (const [x, y, r] of [[236, 214, 8], [256, 202, 6], [272, 218, 5]]) line(g, '#8a4a52', 2, (o) => { o.moveTo(x - r, y - r * 0.5); o.quadraticCurveTo(x - r * 0.4, y - r * 0.7, x, y); o.quadraticCurveTo(x + r * 0.4, y - r * 0.7, x + r, y - r * 0.5); });
        pyramid(g, 470, 414, 74, 84, -1); pyramid(g, 404, 416, 92, 116, -1); 
        dune(g, -30, 60, 300, 384, 416, h, 1, ...S1); palace(g, 176, 412, 94, 1);
        glow(g, 170, 420, 120, '255,214,140', 0.5); glow(g, 430, 420, 130, '255,206,130', 0.55);
        dune(g, 180, 330, 560, 386, 436, h, -1, ...S1);
        for (const [x, y, u, c] of [[286, 398, 34, '#1aa79e'], [331, 387, 36, '#e2574c'], [377, 396, 34, '#1aa79e']]) camel(g, x, y, u, '#7c3a48', c);
        line(g, 'rgba(124,58,72,.8)', 1.4, (o) => { for (const x of [310, 355]) { o.moveTo(x, 358); o.quadraticCurveTo(x - 6, 374, x - 14, 380); } });
        dune(g, -40, 120, 330, 414, 452, h, 1, ...S2);
        lake(g, w, 448, 92, sx);
        for (const [x, y, u, t] of [[196, 449, 44, 1], [222, 447, 32, -1], [394, 452, 40, 1], [126, 445, 34, -1]]) tiny(g, x, y, u, t);
        dune(g, 300, 530, 700, 456, 548, h, -1, ...S2); dune(g, -190, -10, 210, 470, 548, h, 1, ...S3);
        ridge(g, '#ffcf80', 528, 9, 1.2, 1.4, w, h);
        glow(g, 236, 496, 26, '255,240,110', 0.95); spark(g, 236, 495, 9, '#fffbd0');      // 노랑이 잠긴 자리
        rug(front, 216, 128, 46, -0.14);
        palm(front, 58, 616, 408, 12, 1, 1.12); palm(front, 474, 616, 344, -34, -1, 1.06);
        tent(front, 392, 612, 92, -1);
        agave(front, 118, 618, 58, 1); rock(front, 168, 620, 24, 20, 1); jar(front, 210, 622, 17, ['#ffb06a', '#e2684a', '#a03a44'], 1); jar(front, 242, 624, 12, ['#8df0dc', '#22b5ab', '#0f7f88'], 1); lamp(front, 290, 612, 16);
        agave(front, 486, 622, 40, -1);
        ridge(front, '#ffd382', 614, 7, 1.5, 0.4, w, h);
      },
      wall(g, w, h, k, front = g, ridge = K.hill) {
        const s = k < 0 ? 1 : -1, X = (x) => (k < 0 ? x : w - x);
        sky(g, w, h, X(w * 0.92), 290, 0);
        band(g, X(130), 190, 96, 10); band(g, X(310), 236, 84, 8); band(g, X(210), 126, 60, 7);
        const D = (a, p, b, ...q) => (k < 0 ? dune(g, a, p, b, ...q) : dune(g, w - b, w - p, w - a, ...q));
        if (k < 0) pyramid(g, 300, 424, 90, 104, 1); else pyramid(g, 208, 424, 74, 86, -1);
        D(-60, 110, 420, 392, 440, h, s, ...S1); D(20, 330, 640, 424, 540, h, s, ...S2); D(-80, 60, 360, 470, 566, h, s, ...S3);
        ridge(g, '#ffd58c', 546, 9, 1.2, k + 2, w, h);
        if (k < 0) {
          palm(front, 84, 612, 410, 40, 1, 1.3); tent(front, 258, 612, 132, 1);
          jar(front, 76, 620, 24, ['#ffb06a', '#e2684a', '#a03a44'], 1); jar(front, 116, 624, 16, ['#8df0dc', '#22b5ab', '#0f7f88'], 1); rock(front, 356, 622, 26, 22, 1);
          glow(g, 300, 118, 90, '255,226,130', 0.6); lantern(front, 300, 0, 118, 27, ['#ffe07c', '#f08a3c']); glow(g, 238, 84, 60, '120,255,226', 0.45); lantern(front, 238, 0, 84, 19, ['#a8fbe6', '#1fa79f']);
        } else if (k > 0) {
          gate(front, 196, 616, 300, 430); palm(front, 376, 614, 290, -10, -1, 1.02);
          glow(g, 196, 300, 110, '255,226,130', 0.55); lantern(front, 196, 212, 306, 30, ['#ffe07c', '#f08a3c']);
          agave(front, 64, 620, 50, -1); jar(front, 338, 622, 22, ['#8df0dc', '#22b5ab', '#0f7f88'], -1);
        }
        ridge(front, '#ffd382', 612, 7, 1.5, k + 1, w, h);
      },
      floor(g, w) {
        g.fillStyle = grad(g, 0, 0, w, w, ['#fbe5bb', '#f6d8a4', '#fce8c2']); g.fillRect(0, 0, w, w);
        for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const x = i * 64, y = j * 64; for (const [a, b] of [[32, 0], [0, 32]]) oval(g, x + a, y + b, a ? 26 : 10, a ? 10 : 26, 'rgba(236,178,110,.3)'); poly(g, 'rgba(60,184,172,.34)', [[x - 10, y], [x, y - 10], [x + 10, y], [x, y + 10]]); poly(g, 'rgba(255,250,226,.7)', [[x + 26, y + 32], [x + 32, y + 26], [x + 38, y + 32], [x + 32, y + 38]]); }
        const R = rnd(73);
        for (const [x, y, r] of [[60, 90, 190], [470, 430, 220], [450, 60, 150], [40, 450, 170], [260, 250, 120]]) glow(g, x, y, r, '252,228,182', 0.95);
        for (let i = 0; i < 13; i++) { const y = i * w / 12; line(g, i % 2 ? 'rgba(222,160,92,.22)' : 'rgba(255,252,230,.55)', 3, (o) => { for (let x = 0; x <= w; x += 12) o.lineTo(x, y + Math.sin(x / 46 + i * 0.9) * 8 + Math.sin(x / 17 + i) * 1.6); }); }
        for (let i = 0; i < 26; i++) spark(g, R() * w, R() * w, 3 + R() * 4, 'rgba(255,255,240,.85)');
      },
      raised(f, w, h, k) {
        f.save(); f.globalCompositeOperation = 'source-atop';
        const x = k === 2 ? 322 : k < 0 ? w : 0;
        glow(f, x, 290, k === 2 ? 210 : 240, '255,214,120', 0.32); f.fillStyle = grad(f, 0, 500, 0, 672, ['rgba(150,60,50,0)', 'rgba(150,60,50,.16)']); f.fillRect(0, 500, w, 172);
        f.restore();
      },
    } };
  });
})();

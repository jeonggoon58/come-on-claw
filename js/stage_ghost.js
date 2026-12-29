'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addStage) return;
  P.FAR.claw[8] = {
    coat: 0x35c493, glow: 0x05301f, trim: 0xb48cff, badge: 0x3b1a68, tint: [0.62, 1, 0.84], cap: 0xf4f0ff,
    emblem: ({ THREE, on, mat, BALL, ROD, TAU }) => {
      on(new THREE.TorusGeometry(0.22, 0.03, 8, 32), 'trim', mat(0, 0, 0.09));
      for (let i = 0; i < 4; i++) on(ROD, 'trim', mat(0, 0, 0.08, 0, 0, i / 4 * Math.PI, 0.018, 0.42, 0.018));
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; on(BALL, i % 2 ? 'gold' : 'mark', mat(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.11, 0, 0, 0, 0.055, 0.055, 0.05)); }
      on(BALL, 'gold', mat(0, 0, 0.1, 0, 0, 0, 0.07, 0.07, 0.06));
    },
  };

  P.addStage(8, (K) => {
    const { TAU, grad, fillAll, glow, disc, oval, poly, line, spark, rnd } = K;
    const PI = Math.PI;
    const path = (f) => { const p = new Path2D(); f(p); return p; };
    const roll = (g, p, rgb, a, r, dx, dy) => {
      g.save(); g.clip(p); g.lineJoin = 'round'; g.strokeStyle = 'rgba(' + rgb + ',' + a * 0.19 + ')';
      for (let i = 1; i <= 10; i++) { const w = r * i / 5; g.save(); g.translate(-dx * w * 0.45, -dy * w * 0.45); g.lineWidth = w; g.stroke(p); g.restore(); }
      g.restore();
    };
    const MOON = '255,246,206', NIGHT = '34,10,86', BULB = ['#ffe27a', '#ff93c4', '#86ffd6', '#a9d2ff'], RGB = ['255,222,110', '255,130,190', '110,255,204', '150,200,255'];
    const bulb = (g, x, y, r, i) => { disc(g, x, y, r, BULB[i % 4]); disc(g, x - r * 0.25, y - r * 0.3, r * 0.45, '#ffffff'); };

    const sky = (g, w, h, mx, my, r) => {
      fillAll(g, w, h, ['#170b3e', [0.18, '#31166a'], [0.36, '#55309a'], [0.49, '#5b63b4'], [0.59, '#5fb9b4'], [0.66, '#8fe8c4'], '#3f8f90']);
      const R = rnd(91); for (let i = 0; i < 70; i++) disc(g, R() * w, R() * 300, 0.6 + R() * 1.4, ['#ffffff', '#ffeeb4', '#c9ffe8'][i % 3]);
      if (!r) return;
      glow(g, mx, my, r * 3.4, '255,226,170', 0.55); glow(g, mx, my, r * 1.9, '255,244,200', 0.6);
      const q = g.createRadialGradient(mx - r * 0.35, my - r * 0.35, r * 0.1, mx, my, r * 1.05); q.addColorStop(0, '#fffdec'); q.addColorStop(0.6, '#fff0b4'); q.addColorStop(1, '#f6c98a'); disc(g, mx, my, r, q);
      g.save(); g.beginPath(); g.arc(mx, my, r, 0, TAU); g.clip(); for (const [a, b, c] of [[-0.42, 0.2, 0.2], [0.34, -0.34, 0.26], [0.2, 0.42, 0.15], [-0.2, -0.5, 0.12], [0.62, 0.2, 0.12]]) { oval(g, mx + a * r, my + b * r, c * r, c * r * 0.9, 'rgba(226,170,110,.34)'); oval(g, mx + a * r + 1.5, my + b * r + 2, c * r * 0.86, c * r * 0.76, 'rgba(255,240,190,.5)'); } g.restore();
    };
    const mist = (g, x, y, L, t, a) => { const p = path((q) => { q.moveTo(x - L, y); q.quadraticCurveTo(x - L * 0.8, y - t, x - L * 0.45, y - t * 0.8); q.quadraticCurveTo(x - L * 0.25, y - t * 2.1, x + L * 0.05, y - t * 1.3); q.quadraticCurveTo(x + L * 0.35, y - t * 2, x + L * 0.5, y - t * 0.7); q.quadraticCurveTo(x + L * 0.85, y - t * 0.9, x + L, y); q.quadraticCurveTo(x, y + t * 0.7, x - L, y); }); g.save(); g.globalAlpha = a; g.fillStyle = grad(g, 0, y - t * 2, 0, y + t * 0.4, ['#a98be0', '#5f3fa6', '#7a62c4']); g.fill(p); g.restore(); roll(g, p, MOON, 0.7 * a, t * 0.3, 0.3, -1); };

    const coaster = (g, w, y, c, c2) => { const f = (x) => y - 46 - Math.sin(x / 47 + 0.6) * 34 - Math.sin(x / 101) * 20; line(g, c, 2, (o) => { for (let x = -10; x < w + 20; x += 15) { o.moveTo(x, f(x)); o.lineTo(x, y + 20); o.moveTo(x, f(x) + 12); o.lineTo(x + 15, f(x + 15) + 34); } }); for (const [d, t, k] of [[0, 5, c], [-2, 1.8, c2]]) line(g, k, t, (o) => { for (let x = -10; x <= w + 10; x += 6) o.lineTo(x, f(x) + d); }); for (let i = 0; i < 4; i++) { const x = 0.56 * w + i * 15, a = Math.atan2(f(x + 4) - f(x - 4), 8); g.save(); g.translate(x, f(x) - 7); g.rotate(a); g.fillStyle = ['#ff93c4', '#86ffd6', '#ffe27a', '#c9a6ff'][i]; g.beginPath(); g.moveTo(-6, -4); g.lineTo(6, -4); g.lineTo(5, 5); g.lineTo(-5, 5); g.fill(); g.restore(); } };
    const haunt = (g, x, y, u, c, s) => {
      const tower = (a, b, t, r, lean) => { const p = path((q) => { q.moveTo(x + a * u, y); q.lineTo(x + (a + lean) * u, y - t * u); q.lineTo(x + (b + lean) * u, y - t * u); q.lineTo(x + b * u, y); q.closePath(); }); g.fillStyle = grad(g, 0, y - t * u, 0, y, c); g.fill(p); roll(g, p, MOON, 0.5, u * 0.05, s, 0); const m = (a + b) / 2 + lean, hw = (b - a) / 2 + 0.07, rf = path((q) => { q.moveTo(x + (m - hw) * u, y - t * u + u * 0.03); q.quadraticCurveTo(x + (m - hw * 0.2) * u, y - (t + r * 0.4) * u, x + (m + lean * 1.4) * u, y - (t + r) * u); q.quadraticCurveTo(x + (m + hw * 0.3) * u, y - (t + r * 0.4) * u, x + (m + hw) * u, y - t * u + u * 0.03); q.closePath(); }); g.fillStyle = '#4a2688'; g.fill(rf); roll(g, rf, MOON, 0.7, u * 0.05, s, -0.3); };
      const win = (a, b, r, i) => { const q = i % 2 ? '#8dffd8' : '#ffe68c'; glow(g, x + a * u, y - b * u, r * u * 3.4, RGB[i % 2 ? 2 : 0], 0.55); g.fillStyle = q; g.beginPath(); g.moveTo(x + (a - r) * u, y - (b - r * 1.2) * u); g.lineTo(x + (a - r) * u, y - b * u); g.arc(x + a * u, y - b * u, r * u, PI, TAU); g.lineTo(x + (a + r) * u, y - (b - r * 1.2) * u); g.fill(); line(g, '#4a2688', r * u * 0.24, (o) => { o.moveTo(x + a * u, y - (b + r) * u); o.lineTo(x + a * u, y - (b - r * 1.2) * u); }); };
      tower(-0.62, -0.3, 0.95, 0.5, -0.05); tower(0.32, 0.6, 1.16, 0.56, 0.06); tower(-0.38, 0.38, 0.74, 0.62, 0.02);
      win(-0.49, 0.72, 0.065, 1); win(0.5, 0.94, 0.06, 0); win(-0.17, 0.56, 0.075, 0); win(0.2, 0.4, 0.075, 1); win(0.04, 0.88, 0.06, 1); win(-0.13, 0.13, 0.11, 0);
    };
    const tree = (g, x, y, L, a, w, n, c, k) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, b = a + k * 0.5; line(g, c, w, (o) => { o.moveTo(x, y); o.quadraticCurveTo(x + Math.cos(a - k * 0.4) * L * 0.6, y + Math.sin(a - k * 0.4) * L * 0.6, ex, ey); }); if (n > 0) { tree(g, ex, ey, L * 0.74, b, w * 0.64, n - 1, c, -k); tree(g, ex, ey, L * 0.6, a - k * 0.75, w * 0.5, n - 1, c, k); } else line(g, c, w * 0.8, (o) => o.arc(ex + Math.cos(b) * 5, ey + Math.sin(b) * 5, 5, b + PI, b + PI + k * 4, k < 0)); };

    const lantern = (g, x, y, r) => {
      line(g, '#d9c4ff', r * 0.12, (o) => o.arc(x, y - r * 1.32, r * 0.24, 0, TAU));
      const c = path((q) => { q.moveTo(x - r * 0.2, y - r * 1.16); q.lineTo(x + r * 0.2, y - r * 1.16); q.quadraticCurveTo(x + r * 0.34, y - r * 0.8, x + r * 0.86, y - r * 0.66); q.lineTo(x - r * 0.86, y - r * 0.66); q.quadraticCurveTo(x - r * 0.34, y - r * 0.8, x - r * 0.2, y - r * 1.16); });
      const b = path((q) => { q.moveTo(x - r * 0.68, y - r * 0.66); q.lineTo(x + r * 0.68, y - r * 0.66); q.quadraticCurveTo(x + r * 0.92, y + r * 0.1, x + r * 0.46, y + r * 0.78); q.lineTo(x - r * 0.46, y + r * 0.78); q.quadraticCurveTo(x - r * 0.92, y + r * 0.1, x - r * 0.68, y - r * 0.66); });
      const q = g.createRadialGradient(x, y + r * 0.15, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.35, '#d8ffec'); q.addColorStop(0.75, '#6ff5c0'); q.addColorStop(1, '#25b98a'); g.fillStyle = q; g.fill(b);
      g.save(); g.clip(b); line(g, 'rgba(70,34,130,.85)', r * 0.1, (o) => { for (const k of [-0.36, 0.36]) { o.moveTo(x + k * r, y - r * 0.7); o.quadraticCurveTo(x + k * r * 1.5, y, x + k * r * 0.8, y + r * 0.8); } }); g.restore();
      g.fillStyle = '#5b349c'; g.fill(c); roll(g, c, '220,200,255', 0.9, r * 0.12, 0.3, -1); g.fillStyle = '#5b349c'; g.fillRect(x - r * 0.56, y + r * 0.74, r * 1.12, r * 0.2); disc(g, x, y + r * 1.04, r * 0.12, '#5b349c');
    };
    const garland = (g, x0, y0, x1, y1, sag, n, flags, r = 3.6) => { const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)]; line(g, '#c9b0f4', 1.6, (o) => { for (let i = 0; i <= 24; i++) o.lineTo(...at(i / 24)); }); for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); if (flags) { const [u, v] = at((i + 0.08) / n), [a, b] = at((i + 0.92) / n), m = (u + a) / 2, p = path((q) => { q.moveTo(u, v); q.lineTo(a, b); q.lineTo(m, (v + b) / 2 + (a - u) * 1.05); q.closePath(); }); g.fillStyle = ['#8a55d6', '#4fd3a6', '#f08cc0', '#f6cf74'][i % 4]; g.fill(p); roll(g, p, '255,255,255', 0.5, 2.4, 0.4, -1); } else { glow(g, x, y + 4, r * 4.6, RGB[i % 4], 0.75); bulb(g, x, y + 4, r, i); } } };

    const wheel = (b, g, cx, cy, R, base, s) => {
      const N = 10, at = (i, r) => [cx + Math.cos(i / N * TAU + 0.16) * r, cy + Math.sin(i / N * TAU + 0.16) * r], bar = (w, f) => { line(g, '#5a30a4', w + 2.4, f); line(g, '#b08cf6', w, f); g.save(); g.translate(s * w * 0.24, -w * 0.1); line(g, '#f0e2ff', w * 0.3, f); g.restore(); };
      glow(b, cx, cy, R * 1.5, '190,120,255', 0.5); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; glow(b, cx + Math.cos(a) * R * 1.03, cy + Math.sin(a) * R * 1.03, 19, RGB[i % 4], 0.85); }
      for (const k of [-1, 1]) bar(8, (o) => { o.moveTo(cx, cy); o.lineTo(cx + k * R * 0.6, base); });
      bar(5, (o) => { o.moveTo(cx - R * 0.42, cy + (base - cy) * 0.7); o.lineTo(cx + R * 0.42, cy + (base - cy) * 0.7); });
      bar(3, (o) => { for (let i = 0; i < N; i++) { o.moveTo(...at(i, R * 0.1)); o.lineTo(...at(i, R)); } });
      line(g, '#7f5cd0', 2.4, (o) => { for (let i = 0; i < N * 2; i++) { o.moveTo(...at(i / 2, R * 0.82)); o.lineTo(...at((i + 1) / 2, R * 0.98)); o.moveTo(...at((i + 1) / 2, R * 0.82)); o.lineTo(...at(i / 2, R * 0.98)); } });
      bar(4, (o) => o.arc(cx, cy, R * 0.82, 0, TAU)); bar(7, (o) => o.arc(cx, cy, R, 0, TAU));
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; bulb(g, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 5, i); }
      const q = g.createRadialGradient(cx - 5, cy - 6, 0, cx, cy, R * 0.16); q.addColorStop(0, '#fff4c4'); q.addColorStop(0.5, '#ffcf6a'); q.addColorStop(1, '#d4744c'); disc(g, cx, cy, R * 0.16, '#5b349c'); disc(g, cx, cy, R * 0.125, q); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; disc(g, cx + Math.cos(a) * R * 0.135, cy + Math.sin(a) * R * 0.135, 2.4, '#fff6cf'); }
      for (let i = 0; i < N; i++) {
        const [x, y] = at(i, R), u = R * 0.145, C = [['#ff9ccb', '#c04a92'], ['#7df0c8', '#239a80'], ['#ffe08a', '#d98a3c'], ['#b99cff', '#6a45c4'], ['#9fdcff', '#3f86c8']][i % 5];
        line(g, '#5b349c', 3, (o) => { o.moveTo(x, y); o.lineTo(x, y + u * 0.6); }); glow(b, x, y + u * 1.2, u * 2.4, '255,220,140', 0.5);
        const pod = path((o) => { o.moveTo(x - u * 0.86, y + u * 1.1); o.lineTo(x + u * 0.86, y + u * 1.1); o.quadraticCurveTo(x + u * 0.8, y + u * 2.1, x, y + u * 2.12); o.quadraticCurveTo(x - u * 0.8, y + u * 2.1, x - u * 0.86, y + u * 1.1); });
        g.fillStyle = grad(g, 0, y + u * 0.6, 0, y + u * 1.2, ['#ffd98a', '#fff8d0']); g.fillRect(x - u * 0.7, y + u * 0.6, u * 1.4, u * 0.7); line(g, C[1], u * 0.13, (o) => { for (const k of [-0.72, 0.72]) { o.moveTo(x + k * u, y + u * 0.6); o.lineTo(x + k * u, y + u * 1.2); } });
        g.fillStyle = grad(g, 0, y + u, 0, y + u * 2.1, C); g.fill(pod); roll(g, pod, NIGHT, 0.4, u * 0.4, -s, 0.5); roll(g, pod, '255,255,255', 0.8, u * 0.12, s, -0.4);
        const top = path((o) => { o.moveTo(x - u, y + u * 0.7); o.quadraticCurveTo(x - u * 0.7, y + u * 0.06, x, y); o.quadraticCurveTo(x + u * 0.7, y + u * 0.06, x + u, y + u * 0.7); o.closePath(); }); g.fillStyle = grad(g, 0, y, 0, y + u * 0.7, ['#fff6ea', C[0]]); g.fill(top); roll(g, top, NIGHT, 0.34, u * 0.3, -s, 0.3);
      }
    };

    const cone = (g, x, tx, ty, a, y, b, n, c1, c2, s, sag) => {
      const L = (t) => tx - a + 2 * a * t, E = (t) => x - b + 2 * b * t, cv = (t) => [(L(t) + E(t)) / 2 + (0.5 - t) * -b * 0.42, ty + (y - ty) * 0.62], u = b * 2 / n;
      const all = path((q) => { q.moveTo(L(0), ty); q.quadraticCurveTo(...cv(0), E(0), y); for (let i = 0; i < n; i++) q.quadraticCurveTo(E((i + 0.5) / n), y + u * sag, E((i + 1) / n), y); q.quadraticCurveTo(...cv(1), L(1), ty); q.closePath(); });
      g.fillStyle = grad(g, 0, ty, 0, y, c2); g.fill(all);
      for (let i = 0; i < n; i += 2) { const t = i / n, v = (i + 1) / n; g.fillStyle = grad(g, 0, ty, 0, y, c1); g.beginPath(); g.moveTo(L(t), ty); g.quadraticCurveTo(...cv(t), E(t), y); g.quadraticCurveTo(E((t + v) / 2), y + u * sag, E(v), y); g.quadraticCurveTo(...cv(v), L(v), ty); g.fill(); }
      roll(g, all, NIGHT, 0.26, b * 0.2, -s, 0.3); roll(g, all, MOON, 0.9, b * 0.03, s, -0.4);
      line(g, '#ffdf8a', b * 0.022, (o) => { o.moveTo(E(0), y); for (let i = 0; i < n; i++) o.quadraticCurveTo(E((i + 0.5) / n), y + u * sag, E((i + 1) / n), y); });
    };
    const VIO = ['#a873f2', '#7a42cc'], CRM = ['#fffaf0', '#f2e4ff'], MINT = ['#c9ffe6', '#63d8ae'];
    const lights = (g, x, b, y, n, r) => { for (let i = 0; i <= n; i++) bulb(g, x - b + 2 * b * i / n, y, r, i); };
    const bigtop = (g, x, y, u, s) => {
      const B = path((q) => { q.moveTo(x - u * 0.86, y - u * 0.82); q.lineTo(x + u * 0.86, y - u * 0.82); q.lineTo(x + u * 0.95, y); q.lineTo(x - u * 0.95, y); q.closePath(); });
      g.fillStyle = grad(g, 0, y - u * 0.82, 0, y, ['#8e63cf', '#efe2ff']); g.fill(B); g.save(); g.clip(B); for (let i = -6; i <= 6; i += 2) poly(g, 'rgba(104,54,180,.9)', [[x + (i - 0.5) * u * 0.145, y - u * 0.9], [x + (i + 0.5) * u * 0.145, y - u * 0.9], [x + (i + 0.5) * u * 0.162, y + 2], [x + (i - 0.5) * u * 0.162, y + 2]]); g.restore(); roll(g, B, NIGHT, 0.5, u * 0.22, -s, -0.2);
      const D = path((q) => { q.moveTo(x, y - u * 0.82); q.quadraticCurveTo(x - u * 0.1, y - u * 0.3, x - u * 0.4, y + 2); q.lineTo(x + u * 0.4, y + 2); q.quadraticCurveTo(x + u * 0.1, y - u * 0.3, x, y - u * 0.82); }), q = g.createRadialGradient(x, y - u * 0.12, 0, x, y - u * 0.12, u * 0.56); q.addColorStop(0, '#ffffff'); q.addColorStop(0.35, '#d2ffe6'); q.addColorStop(0.75, '#5fe3b4'); q.addColorStop(1, '#2a9d8a'); g.fillStyle = q; g.fill(D);
      for (const k of [-1, 1]) { const c = path((o) => { o.moveTo(x, y - u * 0.82); o.quadraticCurveTo(x + k * u * 0.1, y - u * 0.3, x + k * u * 0.4, y); o.lineTo(x + k * u * 0.56, y); o.quadraticCurveTo(x + k * u * 0.36, y - u * 0.3, x + k * u * 0.16, y - u * 0.82); o.closePath(); }); g.fillStyle = grad(g, 0, y - u * 0.8, 0, y, ['#ff9ccb', '#c4529c']); g.fill(c); roll(g, c, '255,240,250', 0.7, u * 0.05, -k, 0); }
      cone(g, x, x, y - u * 1.42, u * 0.26, y - u * 0.82, u * 1.04, 10, VIO, CRM, s, 0.82);
      const tx = x + u * 0.12, ty = y - u * 2.24; cone(g, x, tx, ty, u * 0.012, y - u * 1.4, u * 0.42, 6, MINT, VIO, s, 0.6);
      lights(g, x, u * 1.02, y - u * 0.8, 14, u * 0.032); lights(g, x, u * 0.4, y - u * 1.39, 6, u * 0.026);
      line(g, '#ffdf8a', u * 0.03, (o) => { o.moveTo(tx, ty + 4); o.lineTo(tx + u * 0.03, ty - u * 0.17); }); const f = path((o) => { o.moveTo(tx + u * 0.03, ty - u * 0.17); o.quadraticCurveTo(tx + u * 0.3, ty - u * 0.24, tx + u * 0.36, ty - u * 0.11); o.quadraticCurveTo(tx + u * 0.3, ty - u * 0.09, tx + u * 0.02, ty - u * 0.03); o.closePath(); }); g.fillStyle = '#ff8cc0'; g.fill(f); roll(g, f, '255,255,255', 0.7, u * 0.03, 0, -1);
    };

    const pony = (g, x, y, u, c, m, z) => {
      line(g, '#ffd97c', u * 0.09, (o) => { o.moveTo(x, y - u * 2.6); o.lineTo(x, y + u * 0.9); });
      line(g, c, u * 0.17, (o) => { for (const [a, b, d, e, f, h] of [[-0.42, 0.1, -0.8, 0.28, -0.66, 0.62], [-0.3, 0.14, -0.4, 0.5, -0.2, 0.76], [0.4, 0.1, 0.62, 0.42, 0.42, 0.74], [0.5, 0.06, 0.86, 0.3, 0.86, 0.62]]) { o.moveTo(x + a * u, y + b * u); o.lineTo(x + d * u, y + e * u); o.lineTo(x + f * u, y + h * u); } });
      const p = path((q) => { q.moveTo(x - u * 0.5, y + u * 0.2); q.quadraticCurveTo(x - u * 0.74, y - u * 0.2, x - u * 0.78, y - u * 0.62); q.lineTo(x - u * 1.12, y - u * 0.42); q.quadraticCurveTo(x - u * 1.28, y - u * 0.5, x - u * 1.16, y - u * 0.68); q.lineTo(x - u * 0.82, y - u * 1.02); q.lineTo(x - u * 0.7, y - u * 1.2); q.lineTo(x - u * 0.62, y - u * 1); q.quadraticCurveTo(x - u * 0.38, y - u * 0.8, x - u * 0.28, y - u * 0.34); q.quadraticCurveTo(x + u * 0.1, y - u * 0.2, x + u * 0.44, y - u * 0.32); q.quadraticCurveTo(x + u * 0.76, y - u * 0.24, x + u * 0.64, y + u * 0.14); q.quadraticCurveTo(x + u * 0.1, y + u * 0.36, x - u * 0.5, y + u * 0.2); });
      g.fillStyle = c; g.fill(p); roll(g, p, '196,130,214', 0.3, u * 0.22, 0, 1);
      line(g, m, u * 0.17, (o) => { o.moveTo(x - u * 0.64, y - u * 1.02); o.quadraticCurveTo(x - u * 0.3, y - u * 0.8, x - u * 0.24, y - u * 0.36); o.moveTo(x + u * 0.62, y - u * 0.18); o.quadraticCurveTo(x + u * 1.02, y - u * 0.16, x + u * 0.94, y + u * 0.34); });
      const d = path((q) => { q.moveTo(x - u * 0.22, y - u * 0.36); q.quadraticCurveTo(x + u * 0.06, y - u * 0.2, x + u * 0.34, y - u * 0.38); q.lineTo(x + u * 0.3, y + u * 0.1); q.quadraticCurveTo(x + u * 0.04, y + u * 0.24, x - u * 0.2, y + u * 0.1); q.closePath(); }); g.fillStyle = z; g.fill(d); line(g, '#ffe28c', u * 0.06, (o) => { o.moveTo(x - u * 0.2, y + u * 0.08); o.quadraticCurveTo(x + u * 0.04, y + u * 0.22, x + u * 0.3, y + u * 0.08); o.moveTo(x - u * 0.52, y - u * 0.5); o.lineTo(x - u * 1.0, y - u * 0.8); });
    };
    const carousel = (g, x, y, u, s) => {
      const T = y - u * 1.06, box = path((q) => { q.moveTo(x - u * 0.9, T); q.lineTo(x + u * 0.9, T); q.lineTo(x + u * 0.94, y - u * 0.14); q.lineTo(x - u * 0.94, y - u * 0.14); q.closePath(); });
      g.fillStyle = grad(g, 0, T, 0, y, ['#7a45b8', '#d977b4', '#ffd79a']); g.fill(box); g.save(); g.clip(box); glow(g, x, y - u * 0.5, u * 0.9, '255,236,170', 0.9); g.restore();
      for (let i = -2; i <= 2; i++) { const v = x + i * u * 0.13; g.fillStyle = i % 2 ? '#7fe8c4' : '#fff4da'; g.fillRect(v - u * 0.065, T, u * 0.13, u * 0.94); } line(g, '#ffdc84', u * 0.022, (o) => { for (let i = -2.5; i <= 2.5; i++) { o.moveTo(x + i * u * 0.13, T); o.lineTo(x + i * u * 0.13, y - u * 0.14); } });
      const C = path((q) => { q.moveTo(x - u * 0.33, T); q.lineTo(x + u * 0.33, T); q.lineTo(x + u * 0.33, y); q.lineTo(x - u * 0.33, y); q.closePath(); }); roll(g, C, NIGHT, 0.4, u * 0.16, -s, 0);
      const H = [['#fff4ec', '#ff8cc0', '#7a45c8'], ['#d6fff0', '#38b890', '#ff8cc0'], ['#fbe3ff', '#8a5ae0', '#ffcf6a']];
      pony(g, x - u * 0.62, y - u * 0.46, u * 0.25, ...H[0]); pony(g, x + u * 0.66, y - u * 0.52, u * 0.25, ...H[2]); pony(g, x + u * 0.04, y - u * 0.42, u * 0.29, ...H[1]);
      for (const k of [-0.92, 0.92]) line(g, '#ffd97c', u * 0.05, (o) => { o.moveTo(x + k * u, T); o.lineTo(x + k * u, y - u * 0.12); });
      const F = path((q) => { q.moveTo(x - u * 1.08, y - u * 0.17); q.quadraticCurveTo(x, y - u * 0.06, x + u * 1.08, y - u * 0.17); q.lineTo(x + u * 1.12, y - u * 0.02); q.quadraticCurveTo(x, y + u * 0.12, x - u * 1.12, y - u * 0.02); q.closePath(); }); g.fillStyle = grad(g, 0, y - u * 0.16, 0, y + u * 0.08, ['#ffe9b6', '#ff9ccb', '#7a45b8']); g.fill(F); roll(g, F, '255,255,240', 0.8, u * 0.04, 0, -1); for (let i = 0; i < 13; i++) { const t = -1 + i / 6; bulb(g, x + t * u * 1.02, y + u * 0.045 - Math.abs(t) * Math.abs(t) * u * 0.09, u * 0.03, i); }
      cone(g, x, x, y - u * 1.86, u * 0.05, T, u * 1.1, 12, VIO, CRM, s, 0.55); lights(g, x, u * 1.06, T + u * 0.02, 12, u * 0.036);
      const q = g.createRadialGradient(x - u * 0.03, y - u * 1.95, 0, x, y - u * 1.92, u * 0.1); q.addColorStop(0, '#fffbe0'); q.addColorStop(1, '#f2a94a'); disc(g, x, y - u * 1.92, u * 0.095, q); line(g, '#ffdf8a', u * 0.03, (o) => { o.moveTo(x, y - u * 2); o.lineTo(x, y - u * 2.14); });
    };

    const gate = (g, b, x, y, W, H, s) => {
      const post = (k) => { const a = x + k * W * 0.42, l = k * W * 0.035, p = path((q) => { q.moveTo(a - W * 0.085, y); q.lineTo(a - W * 0.07 + l, y - H * 0.7); q.lineTo(a + W * 0.07 + l, y - H * 0.7); q.lineTo(a + W * 0.085, y); q.closePath(); }); g.fillStyle = grad(g, 0, y - H * 0.7, 0, y, ['#a583e6', '#6d47b4', '#4a2c8c']); g.fill(p); g.save(); g.clip(p); for (let i = 0; i < 9; i++) { const v = y - H * 0.7 * i / 9; line(g, 'rgba(46,18,100,.5)', 2.4, (o) => { o.moveTo(a - W * 0.12, v); o.lineTo(a + W * 0.12, v - 3); const m = a + (i % 2 ? -1 : 1) * W * 0.03 + l * i / 9; o.moveTo(m, v); o.lineTo(m, v - H * 0.078); }); } g.restore(); roll(g, p, NIGHT, 0.4, W * 0.06, -s, 0); roll(g, p, MOON, 0.8, W * 0.014, s, 0); const t = path((q) => { q.rect(a + l - W * 0.1, y - H * 0.735, W * 0.2, H * 0.045); }); g.fillStyle = grad(g, 0, y - H * 0.735, 0, y - H * 0.69, ['#d9c4ff', '#6d47b4']); g.fill(t); glow(b, a + l, y - H * 0.8, W * 0.3, '110,255,204', 0.85); lantern(g, a + l, y - H * 0.8, W * 0.075); };
      const arc = (r, w, c) => line(g, c, w, (o) => { o.moveTo(x - W * 0.44, y - H * 0.68); o.bezierCurveTo(x - W * 0.34, y - H * (0.92 + r), x - W * 0.1, y - H * (0.98 + r), x + W * 0.03, y - H * (0.97 + r)); o.bezierCurveTo(x + W * 0.2, y - H * (0.95 + r), x + W * 0.36, y - H * (0.9 + r), x + W * 0.44, y - H * 0.68); });
      for (const [r, w] of [[0, 9], [-0.11, 6]]) { arc(r, w + 3, '#3f2080'); arc(r, w, '#8f6bd8'); arc(r + 0.004, w * 0.3, '#dcc8ff'); }
      line(g, '#8f6bd8', 5, (o) => { for (const [u, r, d] of [[-0.24, 0.036, 1], [-0.12, 0.036, -1], [0.16, 0.036, 1], [0.28, 0.034, -1]]) { const cx = x + u * W, cy = y - H * (0.86 - Math.abs(u) * 0.24); o.moveTo(cx + H * r, cy); o.arc(cx, cy, H * r, 0, d * 5, d < 0); } });
      const B = (t) => { const [a, c, d, e] = t < 0.5 ? [[-0.44, 0.68], [-0.34, 0.92], [-0.1, 0.98], [0.03, 0.97]] : [[0.03, 0.97], [0.2, 0.95], [0.36, 0.9], [0.44, 0.68]], u = t < 0.5 ? t * 2 : t * 2 - 1, v = 1 - u, f = (n) => v * v * v * a[n] + 3 * v * v * u * c[n] + 3 * v * u * u * d[n] + u * u * u * e[n]; return [x + f(0) * W, y - f(1) * H - 9]; };
      for (let i = 0; i < 14; i++) { const [X, Y] = B((i + 0.5) / 14); glow(b, X, Y, 22, RGB[i % 4], 0.8); bulb(g, X, Y, 5, i); }
      const mx = x + W * 0.02, my = y - H * 0.99, r = W * 0.1; glow(b, mx, my, r * 3, '255,232,160', 0.7); disc(g, mx, my, r * 1.2, '#4a2688'); line(g, '#dcc8ff', 3, (o) => o.arc(mx, my, r * 1.18, 0, TAU)); g.fillStyle = grad(g, 0, my - r, 0, my + r, ['#fff8d4', '#ffcf6a']); g.beginPath(); g.arc(mx, my, r * 0.86, 0.9, TAU - 0.9); g.arc(mx + r * 0.42, my, r * 0.66, TAU - 1.25, 1.25, true); g.fill();
      post(-1); post(1);
    };
    const post = (g, b, x, y, H, k) => { const f = (o) => { o.moveTo(x, y); o.bezierCurveTo(x + k * H * 0.05, y - H * 0.4, x - k * H * 0.06, y - H * 0.7, x, y - H * 0.88); o.bezierCurveTo(x + k * H * 0.03, y - H * 1.02, x + k * H * 0.2, y - H * 1.02, x + k * H * 0.19, y - H * 0.88); }; line(g, '#3f2080', 8, f); line(g, '#7f5cd0', 5.4, f); g.save(); g.translate(1.4, -0.6); line(g, '#cdb4ff', 1.6, f); g.restore(); glow(b, x + k * H * 0.19, y - H * 0.75, H * 0.44, '110,255,204', 0.9); lantern(g, x + k * H * 0.19, y - H * 0.755, H * 0.085); };
    const fence = (g, x0, x1, y, h, c, c2) => { const n = Math.round((x1 - x0) / 17); for (const [d, t, k] of [[0, 4.6, c], [-1, 1.4, c2]]) line(g, k, t, (o) => { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, l = Math.sin(i * 2.3) * 2.6, e = Math.sin(i * 1.7) * 4; o.moveTo(x + d, y); o.lineTo(x + l + d, y - h + e); } for (const v of [0.3, 0.74]) { o.moveTo(x0, y - h * v + d); o.quadraticCurveTo((x0 + x1) / 2, y - h * v + 4 + d, x1, y - h * v - 2 + d); } }); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n + Math.sin(i * 2.3) * 2.6, v = y - h + Math.sin(i * 1.7) * 4; poly(g, c, [[x - 4.4, v], [x, v - 10], [x + 4.4, v], [x, v + 4]]); } };
    const pumpkin = (g, x, y, r, s) => { line(g, '#4f9a72', r * 0.24, (o) => { o.moveTo(x, y - r * 1.4); o.quadraticCurveTo(x, y - r * 1.8, x + r * 0.3, y - r * 1.9); }); for (const [a, w] of [[-0.62, 0.5], [0.62, 0.5], [-0.32, 0.56], [0.32, 0.56], [0, 0.5]]) { const q = g.createRadialGradient(x + a * r + s * r * 0.14, y - r * 1.05, 0, x + a * r, y - r * 0.75, r * 0.95); q.addColorStop(0, '#ffd48a'); q.addColorStop(0.5, '#f79a4c'); q.addColorStop(1, '#c4544e'); oval(g, x + a * r, y - r * 0.74, r * w, r * 0.75, q); } };
    const balloons = (g, x, y, r, L) => { for (const [a, b, i] of L) line(g, 'rgba(230,214,255,.9)', 1.8, (o) => { o.moveTo(x + a * r, y + b * r + r); o.quadraticCurveTo(x + a * r * 0.4, y + r * 3.4, x, y + r * 5); }); for (const [a, b, i] of L) { const cx = x + a * r, cy = y + b * r, C = [['#ffd0e6', '#f06aac', '#a83a8c'], ['#d8fff0', '#54dcae', '#1f8f80'], ['#e6d4ff', '#9a68ec', '#5a30a8'], ['#fff2c0', '#f8c25c', '#cc7a44']][i], q = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 0, cx, cy, r * 1.15); C.forEach((c, n) => q.addColorStop(n / 2, c)); poly(g, C[1], [[cx, cy + r * 1.02], [cx - r * 0.16, cy + r * 1.26], [cx + r * 0.16, cy + r * 1.26]]); oval(g, cx, cy, r * 0.88, r * 1.06, q); oval(g, cx - r * 0.34, cy - r * 0.46, r * 0.2, r * 0.12, 'rgba(255,255,255,.85)', -0.7); } };
    const hotair = (g, x, y, r, s) => {
      const p = path((q) => { q.moveTo(x - r * 0.3, y + r * 1.28); q.bezierCurveTo(x - r * 0.62, y + r * 0.84, x - r, y + r * 0.5, x - r, y); q.bezierCurveTo(x - r, y - r * 1.34, x + r, y - r * 1.34, x + r, y); q.bezierCurveTo(x + r, y + r * 0.5, x + r * 0.62, y + r * 0.84, x + r * 0.3, y + r * 1.28); q.closePath(); });
      line(g, '#e6d4ff', 2.2, (o) => { for (const k of [-0.28, 0, 0.28]) { o.moveTo(x + k * r, y + r * 1.26); o.lineTo(x + k * r * 0.78, y + r * 1.66); } });
      g.fillStyle = grad(g, 0, y - r, 0, y + r * 1.3, ['#fff6ea', '#ffe4b8']); g.fill(p); g.save(); g.clip(p);
      for (const [k, c] of [[0.98, ['#a873f2', '#7a42cc']], [0.66, ['#fff8ec', '#ffe2ba']], [0.34, ['#8ff0ca', '#3cc496']]]) { g.fillStyle = grad(g, 0, y - r, 0, y + r * 1.3, c); g.beginPath(); g.moveTo(x - r * 0.3 * k, y + r * 1.3); g.bezierCurveTo(x - r * 0.62 * k, y + r * 0.84, x - r * k, y + r * 0.5, x - r * k, y); g.bezierCurveTo(x - r * k, y - r * 1.34, x + r * k, y - r * 1.34, x + r * k, y); g.bezierCurveTo(x + r * k, y + r * 0.5, x + r * 0.62 * k, y + r * 0.84, x + r * 0.3 * k, y + r * 1.3); g.fill(); }
      glow(g, x, y + r * 1.2, r * 1.3, '255,226,130', 0.8); g.restore(); roll(g, p, NIGHT, 0.4, r * 0.4, -s, 0.2); roll(g, p, MOON, 0.9, r * 0.06, s, -0.5);
      line(g, '#ffdf8a', r * 0.06, (o) => { o.moveTo(x - r * 0.31, y + r * 1.28); o.lineTo(x + r * 0.31, y + r * 1.28); });
      const b = path((q) => { q.moveTo(x - r * 0.27, y + r * 1.62); q.lineTo(x + r * 0.27, y + r * 1.62); q.lineTo(x + r * 0.2, y + r * 1.98); q.quadraticCurveTo(x, y + r * 2.06, x - r * 0.2, y + r * 1.98); q.closePath(); }); g.fillStyle = grad(g, 0, y + r * 1.6, 0, y + r * 2, ['#f6bb74', '#b0604e']); g.fill(b); line(g, '#ff9ccb', r * 0.09, (o) => { o.moveTo(x - r * 0.28, y + r * 1.63); o.lineTo(x + r * 0.28, y + r * 1.63); });
    };
    const wisp = (g, x, y, r) => { glow(g, x, y, r * 6, '130,255,212', 0.7); g.fillStyle = 'rgba(214,255,238,.95)'; g.beginPath(); g.moveTo(x + r * 0.5, y - r * 2.6); g.quadraticCurveTo(x + r * 1.5, y - r * 0.4, x, y + r); g.quadraticCurveTo(x - r * 1.5, y - r * 0.2, x + r * 0.5, y - r * 2.6); g.fill(); };
    const cobbles = (g, pts) => { g.fillStyle = grad(g, 0, 470, 0, 640, ['#c4ffe4', '#8f86d4', '#6a4fb0']); g.beginPath(); pts(g); g.fill(); };

    return { look: {
      up: 0x170b3e, tint: 0xf8f4ff, side: 0xe6def8, hemi: [0xf6f0ff, 0x7c66b4], fill: 0xffe6d8, light: '#d8c4ff20',
      post: [0x6b34ae, 0x45d8a4], lip: 0x5a2496, lipGlow: 0x17043a, led: 0x9dffd8, out: ['#5c2a9a', '#190b38'],
      hillDark: '#2c1766', hillShade: '#1a0a4a88',
      fall: { n: 26, v: 0.6, size: 1.6, color: ['#9dffd8', '#c9a6ff', '#fff0b0', '#7df5c8'], draw: (g) => { glow(g, 32, 32, 31, '255,255,255', 0.7); disc(g, 32, 32, 8, '#ffffff'); } },
      back(g, w, h, front = g, ridge = K.hill) {
        sky(g, w, h, 380, 150, 58);
        mist(g, 448, 204, 78, 17, 0.9); mist(g, 330, 196, 40, 10, 0.7); mist(g, 44, 214, 62, 14, 0.6); mist(g, 410, 288, 66, 12, 0.5);
        coaster(g, w, 424, '#6f62b4', '#b4a4ee');
        glow(g, 256, 436, 250, '140,255,214', 0.6);
        haunt(g, 306, 440, 84, ['#7a52b8', '#5a3c9c'], 1);
        for (const [x, y, L, k] of [[24, 450, 46, 1], [492, 446, 48, -1]]) tree(g, x, y, L, -PI / 2, 9, 4, '#463088', k);
        ridge(g, '#7d6cc0', 436, 10, 1.3, 0.8, w, h);
        fence(g, -6, 520, 470, 34, '#5a3c9c', '#a48ce0');
        ridge(g, '#6448ac', 472, 12, 1.1, 2.6, w, h);
        glow(g, 292, 520, 130, '120,255,208', 0.4); cobbles(g, (q) => { q.moveTo(286, 462); q.bezierCurveTo(330, 500, 250, 520, 236, 556); q.quadraticCurveTo(226, 600, 190, 672); q.lineTo(372, 672); q.quadraticCurveTo(340, 590, 322, 556); q.bezierCurveTo(312, 520, 352, 496, 304, 462); });
        const R = rnd(87); for (let i = 0; i < 26; i++) { const y = 512 + i * 5.6, x = 281 + (R() - 0.5) * (22 + i * 4.4); oval(g, x, y, 8 + i * 0.4, 3.6 + i * 0.1, 'rgba(236,255,246,.42)'); }
        garland(g, -10, 62, 522, 56, 34, 17, true); garland(g, -10, 104, 522, 96, 38, 17, false, 4);
        for (const e of [[318, 330, 4], [42, 300, 3.6], [352, 404, 3.4], [266, 420, 3.4], [474, 300, 3.4]]) wisp(g, ...e);
        glow(g, 388, 500, 180, '120,255,208', 0.55); glow(g, 86, 520, 150, '255,190,150', 0.5);
        wheel(g, front, 180, 264, 120, 620, 1);
        bigtop(front, 388, 614, 96, 1);
        carousel(front, 96, 616, 84, 1);
        post(front, g, 276, 614, 196, -1);
        pumpkin(front, 240, 622, 17, 1); pumpkin(front, 212, 624, 11, 1);
        ridge(front, '#8a6cd0', 612, 7, 1.6, 0.8, w, h);
      },
      wall(g, w, h, k, front = g, ridge = K.hill) {
        const s = k < 0 ? 1 : -1, X = (x) => (k < 0 ? x : w - x);
        sky(g, w, h, 0, 0, 0); glow(g, X(w), 150, 220, '255,226,170', 0.4);
        mist(g, X(k < 0 ? 236 : 96), 196, 70, 16, 0.7); mist(g, X(334), 252, 62, 14, 0.7);
        coaster(g, w, 424, '#6f62b4', '#b4a4ee'); glow(g, w / 2, 436, 230, '140,255,214', 0.6);
        if (k <= 0) tree(g, X(352), 452, 54, -PI / 2, 11, 4, '#463088', 1); else { haunt(g, 214, 446, 118, ['#7a52b8', '#5a3c9c'], -1); tree(g, 372, 452, 48, -PI / 2, 9, 4, '#463088', -1); }
        ridge(g, '#7d6cc0', 440, 10, 1.2, k + 2, w, h); fence(g, -6, w + 6, 474, 34, '#5a3c9c', '#a48ce0'); ridge(g, '#6448ac', 478, 12, 1.2, k, w, h);
        garland(g, -10, 60, w + 10, 60, 30, 13, true); garland(g, -10, 100, w + 10, 92, 34, 13, false);
        if (k < 0) {
          glow(g, 178, 470, 210, '255,190,150', 0.55); glow(g, 104, 214, 110, '255,214,150', 0.45); hotair(front, 104, 196, 45, 1); carousel(front, 178, 610, 136, 1); post(front, g, 364, 612, 268, -1); pumpkin(front, 338, 620, 20, 1);
          for (const e of [[340, 300, 4.4], [222, 300, 4], [262, 196, 3.6]]) wisp(g, ...e);
        } else if (k > 0) {
          cobbles(g, (q) => { q.moveTo(196, 470); q.bezierCurveTo(262, 492, 262, 512, 196, 532); q.bezierCurveTo(130, 552, 120, 590, 176, 672); q.lineTo(372, 672); q.bezierCurveTo(262, 600, 226, 584, 268, 552); q.bezierCurveTo(330, 508, 290, 486, 212, 470); });
          const R = rnd(85); for (let i = 0; i < 34; i++) { const v = i / 34, y = 490 + v * 124, m = v < 0.4 ? 258 - v * 60 : 234 - (v - 0.4) * 40; oval(g, m + (R() - 0.5) * (22 + v * 74), y, 7 + v * 7, 3 + v * 3.4, i % 3 ? 'rgba(226,240,255,.26)' : 'rgba(110,80,180,.3)'); } glow(g, 214, 500, 90, '160,255,220', 0.5); glow(g, 100, 560, 110, '120,255,208', 0.35); glow(g, 320, 560, 110, '120,255,208', 0.35);
          gate(front, g, 206, 614, 290, 396, -1); balloons(front, 356, 350, 25, [[-0.7, 0.3, 0], [0.75, 0.2, 2], [0, -0.9, 1], [0.1, 1, 3]]);
          pumpkin(front, 116, 622, 22, -1); pumpkin(front, 150, 624, 14, -1); pumpkin(front, 296, 624, 18, -1);
          for (const e of [[206, 330, 4], [60, 210, 3.8], [330, 236, 3.6]]) wisp(g, ...e);
        }
        ridge(front, '#8a6cd0', 612, 7, 1.6, k + 1, w, h);
      },
      floor(g, w) {
        g.fillStyle = grad(g, 0, 0, w, w, ['#d9f3e8', '#c9e9dd', '#def5ec']); g.fillRect(0, 0, w, w);
        const R = rnd(89);
        g.lineCap = 'butt';
        for (let r = 30, n = 6, q = 0; r < 390; r += 34, n += 6, q++) for (let i = 0; i < n; i++) { const a = (i + (q % 2) * 0.5) / n * TAU, d = TAU / n, m = 1.6 / r; for (const [c, t, o] of [['rgba(128,112,190,.3)', 32, 0], [['#def5eb', '#d2ede3', '#e1def5', '#d8f2e8'][Math.floor(R() * 4)], 29, m], ['rgba(255,255,255,.3)', 9, m * 3]]) { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); g.arc(256, 256, t < 10 ? r + 7 : r, a + o, a + d - o); g.stroke(); } }
        disc(g, 256, 256, 13, '#e6dcf8');
        for (let i = 0; i < 16; i++) spark(g, R() * w, R() * w, 4 + R() * 4, 'rgba(255,255,255,.8)');
      },
      raised(f, w, h, k) {
        f.save(); f.globalCompositeOperation = 'source-atop';
        glow(f, k === 2 ? 380 : k < 0 ? w : 0, 150, 260, '255,236,190', 0.26); f.fillStyle = grad(f, 0, 500, 0, 672, ['rgba(60,20,120,0)', 'rgba(60,20,120,.3)']); f.fillRect(0, 500, w, 172);
        f.restore();
      },
    } };
  });
})();

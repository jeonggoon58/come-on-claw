'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addStage) return;

  P.FAR.claw[10] = {
    coat: 0xfff0ee, glow: 0x3a1c28, trim: 0xff8fb2, badge: 0xffa3bf, tint: [1, 0.74, 0.8], belt: 0xffffff,
    emblem: ({ on, mat, slab, shape, BALL, ROD }) => {
      on(slab(shape([[-0.22, -0.15], [0.22, -0.15], [0.27, 0.12], [0.12, 0], [0, 0.2], [-0.12, 0], [-0.27, 0.12]]), 0.05, 0.028), 'gold', mat(0, 0, 0.06));
      for (const [x, y, r] of [[-0.27, 0.15, 0.05], [0, 0.24, 0.06], [0.27, 0.15, 0.05]]) on(BALL, 'mark', mat(x, y, 0.1, 0, 0, 0, r, r, r));
      on(ROD, 'mark', mat(0, -0.1, 0.13, 0, 0, Math.PI / 2, 0.028, 0.4, 0.028));
    },
  };

  P.addStage(10, (K) => {
    const { TAU, grad, glow, disc, oval, poly, line, spark, rnd } = K;
    const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, SUN = [262, 316];
    const SKY = ['#1f68d2', [0.14, '#4597ee'], [0.28, '#93caf8'], [0.38, '#ffcdbd'], [0.52, '#ffc58e'], [0.68, '#ff9fa6'], '#b57fdc'];
    const RAIN = ['#ff7d92', '#ffb067', '#ffe37a', '#8fe3a4', '#77c8ff', '#b093ff'];
    const bloom = (g, x, y, r, c, a) => { g.save(); g.globalCompositeOperation = 'screen'; glow(g, x, y, r, c, a); g.restore(); };
    const WHITE = ['#fffefa', '#fff1ec', '#f1cbe4', '#cbaeea'], PINK = ['#ffd9ba', '#ffb0bb', '#e48cc4', '#9069d0'], FAR = ['#ffe9cc', '#ffc6c6', '#f3a0c9', '#b58ae0'];

    const puff = (g, x, y, r, lx, ly, c) => { const q = g.createRadialGradient(x + lx * r * 0.5, y + ly * r * 0.5, r * 0.05, x + lx * r * 0.1, y + ly * r * 0.1, r * 1.12); q.addColorStop(0, c[0]); q.addColorStop(0.42, c[1]); q.addColorStop(0.78, c[2]); q.addColorStop(1, c[3]); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    const bank = (g, x0, x1, top, bottom, r, c, seed, sun) => {
      const R = rnd(seed), S = sun || SUN, L = [], hi = Math.min(top(x0), top((x0 + x1) / 2), top(x1)) - r, a0 = (h) => h + '00';
      for (let d = 0, row = 0; d < 420; d += r * (row ? 1.05 : 0.7), row++) {
        const n = Math.max(1, Math.ceil((x1 - x0) / (r * 1.15)));
        for (let i = 0; i <= n; i++) { const x = x0 + (i + (row % 2) * 0.5 + (R() - 0.5) * 0.6) * (x1 - x0) / n, y = top(x) + d + (R() - 0.5) * r * 0.8, q = r * (row ? 0.62 + R() * R() * 1.05 : 0.74 + R() * 0.5); if (y < bottom + r) L.push([x, y, q]); }
      }
      g.fillStyle = grad(g, 0, hi, 0, Math.min(bottom, hi + r * 7), [c[2], c[3]]); g.beginPath(); for (const [x, y, q] of L) { g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.fill();
      g.beginPath(); g.moveTo(x0 + r * 0.3, bottom); for (let i = 0; i <= 12; i++) { const x = lerp(x0 + r * 0.3, x1 - r * 0.3, i / 12); g.lineTo(x, top(x) + r * 0.7); } g.lineTo(x1 - r * 0.3, bottom); g.fill();      // 공 사이의 틈을 메운다
      for (const [x, y, q] of L) {
        const dx = S[0] - x, dy = S[1] - 150 - y, l = Math.hypot(dx, dy) || 1, u = dx / l, v = dy / l, deep = Math.max(0.45, 1 - Math.max(0, y - top(x)) / (r * 9));
        const m = g.createRadialGradient(x + u * q * 0.8, y + v * q * 0.8, q * 0.08, x + u * q * 0.46, y + v * q * 0.46, q * 1.06); m.addColorStop(0, c[0]); m.addColorStop(0.42, c[1] + 'f0'); m.addColorStop(0.76, c[1] + '50'); m.addColorStop(1, a0(c[1]));
        g.save(); g.globalAlpha = deep * 0.92; g.fillStyle = m; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); g.restore();
      }
    };
    const wisp = (g, x, y, s, a) => { g.save(); g.globalAlpha = a; g.fillStyle = grad(g, x - s * 2.2, 0, x + s * 2.2, 0, ['rgba(255,255,255,0)', [0.3, '#fff8f2'], [0.7, '#fff8f2'], 'rgba(255,255,255,0)']); for (const [dx, dy, l, t] of [[0, 0, 2.2, 0.15], [-0.4, -0.2, 1, 0.13], [0.6, 0.17, 1.2, 0.09]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, l * s, t * s, 0, 0, TAU); g.fill(); } g.restore(); };

    const sky = (g, w, h, sx, sy) => {
      g.fillStyle = grad(g, 0, 0, 0, h, SKY); g.fillRect(0, 0, w, h);
      bloom(g, sx, sy, 330, '255,150,90', 0.5); bloom(g, sx, sy, 180, '255,180,96', 0.8);
      g.save(); g.globalCompositeOperation = 'screen';      // 해에서 퍼지는 빛줄기
      const R = rnd(29); for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + R() * 0.2, d = 0.045 + R() * 0.075, q = g.createRadialGradient(sx, sy, 40, sx, sy, 430); q.addColorStop(0, 'rgba(255,232,170,.5)'); q.addColorStop(0.5, 'rgba(255,226,180,.24)'); q.addColorStop(1, 'rgba(255,226,190,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - d) * 520, sy + Math.sin(a - d) * 520); g.lineTo(sx + Math.cos(a + d) * 520, sy + Math.sin(a + d) * 520); g.fill(); }
      g.restore();
    };
    const bow = (g, x, y, r, t) => { RAIN.forEach((c, i) => { const q = r - i * t; g.save(); g.globalAlpha = 0.86; line(g, grad(g, 0, y - r, 0, y, [c, [0.6, c], c]), t + 0.6, (o) => o.arc(x, y, q, PI, TAU)); g.globalAlpha = 0.5; line(g, '#ffffff', t * 0.22, (o) => o.arc(x, y, q + t * 0.3, PI * 1.03, PI * 1.97)); g.restore(); }); g.save(); g.globalAlpha = 0.9; line(g, '#fff8e8', 2.4, (o) => o.arc(x, y, r + t * 0.62, PI, TAU)); g.globalAlpha = 0.35; line(g, '#ffffff', t * 1.5, (o) => o.arc(x, y, r - RAIN.length * t, PI, TAU)); g.restore(); };
    const arch = (f, x, y, r, t) => {
      line(f, '#b56bb0', t * 6 + 7, (o) => o.arc(x, y + 1.5, r - t * 3, PI, TAU)); line(f, '#ffe9b8', t * 6 + 5, (o) => o.arc(x, y, r - t * 3, PI, TAU));
      RAIN.forEach((c, i) => { const q = r - (i + 0.5) * t; line(f, c, t + 0.7, (o) => o.arc(x, y, q, PI, TAU)); });
      f.save(); f.globalAlpha = 0.6; line(f, '#ffffff', 2.2, (o) => o.arc(x, y, r - t * 0.35, PI * 1.02, PI * 1.98)); f.globalAlpha = 0.28; line(f, '#ffffff', t * 0.9, (o) => o.arc(x, y, r - t * 1.6, PI * 1.12, PI * 1.6)); f.globalAlpha = 0.22; line(f, '#7a2f9a', t * 1.6, (o) => o.arc(x, y, r - t * 5.3, PI, TAU)); f.restore();
      for (let i = 1; i < 30; i++) { const a = PI + i / 30 * PI, c = Math.cos(a), d = Math.sin(a); line(f, '#f3b765', 2.6, (q) => { q.moveTo(x + c * (r + 2), y + d * (r + 2)); q.lineTo(x + c * (r + 12), y + d * (r + 12)); }); }
      line(f, '#d98f52', 4, (o) => o.arc(x, y, r + 12, PI, TAU)); line(f, '#ffe9ae', 2.2, (o) => o.arc(x, y, r + 12.6, PI, TAU));
      for (let i = 0; i <= 10; i++) { const a = PI + i / 10 * PI, px = x + Math.cos(a) * (r + 16), py = y + Math.sin(a) * (r + 16); disc(f, px, py, 4.6, '#e39a55'); disc(f, px, py, 3.7, '#fff6cf'); }
    };
    const birds = (g, list) => { for (const [x, y, s] of list) line(g, '#ffffff', s * 0.2, (q) => { q.moveTo(x - s, y - s * 0.42); q.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y); q.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y - s * 0.42); }); };

    const balloon = (f, x, y, r, A, B, trim) => {
      const env = (s) => { f.beginPath(); f.moveTo(x, y - r); f.bezierCurveTo(x + s * r * 1.34, y - r, x + s * r * 1.22, y + r * 0.5, x + s * r * 0.3, y + r * 1.24); f.lineTo(x - s * r * 0.3, y + r * 1.24); f.bezierCurveTo(x - s * r * 1.22, y + r * 0.5, x - s * r * 1.34, y - r, x, y - r); f.closePath(); };
      line(f, '#a8674e', Math.max(1.8, r * 0.036), (q) => { for (const k of [-1, 1]) { q.moveTo(x + k * r * 0.27, y + r * 1.24); q.lineTo(x + k * r * 0.2, y + r * 1.62); } });
      f.save(); env(1); f.clip(); [1, 0.8, 0.52, 0.2].forEach((s, i) => { env(s); f.fillStyle = i % 2 ? B : A; f.fill(); });
      f.fillStyle = trim; f.beginPath(); f.moveTo(x - r * 1.3, y + r * 0.02); for (let i = 0; i < 8; i++) f.quadraticCurveTo(x - r + (i + 0.5) * r / 4, y + r * 0.52, x - r + (i + 1) * r / 4, y + r * 0.16); f.lineTo(x + r * 1.3, y - r * 0.02); f.quadraticCurveTo(x, y + r * 0.22, x - r * 1.3, y - r * 0.02); f.fill();
      const q = f.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.1, x - r * 0.1, y - r * 0.05, r * 1.35); q.addColorStop(0, 'rgba(255,255,255,.72)'); q.addColorStop(0.35, 'rgba(255,255,255,.12)'); q.addColorStop(0.62, 'rgba(150,60,140,.04)'); q.addColorStop(1, 'rgba(120,40,130,.5)'); f.fillStyle = q; f.fillRect(x - r * 1.2, y - r * 1.1, r * 2.4, r * 2.5);
      oval(f, x - r * 0.42, y - r * 0.46, r * 0.13, r * 0.26, 'rgba(255,255,255,.8)', 0.5); f.restore();
      f.fillStyle = '#ffd98a'; f.fillRect(x - r * 0.31, y + r * 1.2, r * 0.62, r * 0.09); f.fillStyle = grad(f, x - r * 0.24, 0, x + r * 0.24, 0, ['#f0b97a', '#c98452', '#8d5140']); f.beginPath(); f.moveTo(x - r * 0.24, y + r * 1.6); f.lineTo(x + r * 0.24, y + r * 1.6); f.lineTo(x + r * 0.18, y + r * 1.92); f.lineTo(x - r * 0.18, y + r * 1.92); f.fill(); f.fillStyle = '#ffe2a4'; f.fillRect(x - r * 0.27, y + r * 1.57, r * 0.54, r * 0.09);
    };

    const STONE = ['#c583b6', '#fff3e6', '#ffe2da', '#b173b4'];
    const cone = (f, x, y, w, h, c) => {      // 고깔 지붕: 처마가 살짝 퍼지고 기와 줄이 비친다
      const p = new Path2D(); p.moveTo(x, y - h); p.quadraticCurveTo(x + w * 0.42, y - h * 0.36, x + w, y); p.quadraticCurveTo(x, y + w * 0.36, x - w, y); p.quadraticCurveTo(x - w * 0.42, y - h * 0.36, x, y - h); p.closePath();
      f.save(); f.fillStyle = grad(f, x - w, 0, x + w, 0, [c[2], [0.3, c[0]], [0.55, c[1]], c[3]]); f.fill(p); f.clip(p);
      for (let i = 1; i < 6; i++) line(f, 'rgba(110,30,110,.17)', 1.3, (q) => { const v = y - h + h * i / 5.6; q.moveTo(x - w, v - 2); q.quadraticCurveTo(x, v + w * 0.36 * i / 5, x + w, v - 2); });
      line(f, 'rgba(255,255,255,.6)', w * 0.11, (q) => { q.moveTo(x - w * 0.07, y - h * 0.86); q.quadraticCurveTo(x - w * 0.26, y - h * 0.36, x - w * 0.56, y - 2); }); f.restore();
      line(f, '#ffd98a', Math.max(2, w * 0.1), (q) => { q.moveTo(x - w, y); q.quadraticCurveTo(x, y + w * 0.36, x + w, y); });
    };
    const flag = (f, x, y, s, c) => { line(f, '#ffe7b0', Math.max(2, s * 0.14), (q) => { q.moveTo(x, y); q.lineTo(x, y - s * 1.5); }); f.fillStyle = c; f.beginPath(); f.moveTo(x, y - s * 1.5); f.quadraticCurveTo(x + s * 0.5, y - s * 1.72, x + s * 0.8, y - s * 1.42); f.quadraticCurveTo(x + s * 1.1, y - s * 1.2, x + s * 1.5, y - s * 1.34); f.quadraticCurveTo(x + s * 1.1, y - s * 0.94, x + s * 0.8, y - s * 0.9); f.quadraticCurveTo(x + s * 0.4, y - s * 0.94, x, y - s * 0.76); f.fill(); disc(f, x, y - s * 1.55, s * 0.14, '#fff3c4'); disc(f, x, y, s * 0.2, '#ffd98a'); };
    const win = (f, x, y, w, h) => { const arch = (e) => { f.beginPath(); f.moveTo(x - w / 2 - e, y + e); f.lineTo(x - w / 2 - e, y - h + w / 2); f.arc(x, y - h + w / 2, w / 2 + e, PI, TAU); f.lineTo(x + w / 2 + e, y + e); f.closePath(); }; f.fillStyle = '#e9a86c'; arch(w * 0.2); f.fill(); f.fillStyle = grad(f, 0, y - h, 0, y, ['#ffb95c', '#fff2b0']); arch(0); f.fill(); f.fillStyle = 'rgba(196,110,90,.75)'; f.fillRect(x - 0.7, y - h, 1.4, h); f.fillRect(x - w / 2, y - h * 0.42, w, 1.4); };
    const tower = (f, x, y, w, h, rh, c, o) => {
      o = o || {}; const a = w / 2, t = y - h;
      f.fillStyle = grad(f, x - a, 0, x + a, 0, o.stone || STONE); f.beginPath(); f.moveTo(x - a, t); f.lineTo(x + a, t); f.lineTo(x + a * 1.04, y); f.quadraticCurveTo(x, y + a * 0.3, x - a * 1.04, y); f.closePath(); f.fill();
      const R = rnd(Math.round(x * 7 + h)); for (let i = 0; i < Math.min(16, h * w / 420); i++) { f.fillStyle = 'rgba(200,120,160,.2)'; f.fillRect(x - a * 0.8 + R() * a * 1.3, t + w * 0.4 + R() * (h - w * 0.6), w * 0.16, w * 0.07); }
      f.fillStyle = grad(f, x - a * 1.22, 0, x + a * 1.22, 0, ['#c98a9e', '#fff3da', '#ffdfa6', '#b9748f']); f.beginPath(); f.moveTo(x - a, t + w * 0.34); f.lineTo(x - a * 1.2, t + w * 0.16); f.lineTo(x - a * 1.2, t - w * 0.1); f.lineTo(x + a * 1.2, t - w * 0.1); f.lineTo(x + a * 1.2, t + w * 0.16); f.lineTo(x + a, t + w * 0.34); f.quadraticCurveTo(x, t + w * 0.5, x - a, t + w * 0.34); f.fill();
      f.fillStyle = 'rgba(150,70,130,.28)'; for (let i = -2; i <= 2; i++) { f.beginPath(); f.arc(x + i * a * 0.44, t + w * 0.26, a * 0.15, PI, TAU); f.fill(); }
      cone(f, x, t - w * 0.06, a * 1.42, rh, c); if (o.flag) flag(f, x, t - rh - w * 0.02, o.flag, o.fc || '#ff6f9c'); else { disc(f, x, t - rh - w * 0.02, w * 0.09, '#ffd98a'); disc(f, x - w * 0.02, t - rh - w * 0.05, w * 0.035, '#fffbe6'); }
      for (const [dy, s] of o.win || [[0.5, 0.26]]) win(f, x, t + h * dy + w * 0.36, w * s, w * s * 1.75);
    };
    const ROSE = ['#ff8fb2', '#f9608f', '#ffb6c9', '#ad3580'], SKYB = ['#86b8ff', '#4f84ee', '#b8daff', '#3c4db8'], LILA = ['#c39cff', '#9268e8', '#e2ccff', '#5f3bb2'], MINT = ['#8fe8d4', '#3fbdb2', '#c8fbec', '#267f9f'];
    const merlon = (f, x0, x1, y, s) => { const n = Math.round((x1 - x0) / (s * 1.9)), d = (x1 - x0) / n; for (let i = 0; i < n; i++) { f.fillStyle = '#fff6ec'; f.fillRect(x0 + i * d + d * 0.16, y - s, d * 0.64, s + 1); f.fillStyle = '#ffd9a0'; f.fillRect(x0 + i * d + d * 0.1, y - s - 1.4, d * 0.76, 2.4); } };
    const castle = (g, f, x, y, k) => {
      const X = (v) => x + v * k, Y = (v) => y - v * k;
      bloom(g, x, Y(150), 150 * k, '255,206,110', 0.5);
      tower(f, X(-48), Y(70), 30 * k, 118 * k, 62 * k, SKYB, { flag: 13 * k, fc: '#ffd36a', win: [[0.24, 0.3]] }); tower(f, X(50), Y(70), 30 * k, 128 * k, 64 * k, LILA, { flag: 13 * k, fc: '#7fd0ff', win: [[0.22, 0.3]] });
      tower(f, X(0), Y(80), 50 * k, 150 * k, 88 * k, ROSE, { flag: 20 * k, fc: '#ff5f92', win: [[0.16, 0.24], [0.5, 0.24]] });
      f.fillStyle = grad(f, X(-54), 0, X(54), 0, STONE); f.fillRect(X(-54), Y(142), 108 * k, 82 * k); merlon(f, X(-56), X(56), Y(142), 8 * k);
      f.fillStyle = '#ffd98a'; f.fillRect(X(-55), Y(136), 110 * k, 3 * k);
      disc(f, X(0), Y(112), 18 * k, '#e9a86c'); disc(f, X(0), Y(112), 15.5 * k, '#fff1ac'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(f, X(0) + Math.cos(a) * 9.4 * k, Y(112) + Math.sin(a) * 9.4 * k, 5.4 * k, 3.2 * k, RAIN[i % 6], a); } disc(f, X(0), Y(112), 3.6 * k, '#ff7ba4');
      for (const u of [-36, 36]) win(f, X(u), Y(100), 11 * k, 21 * k);
      f.fillStyle = grad(f, 0, Y(82), 0, Y(0), ['#fff4ea', '#ffe0e0', '#dfb0d8']); f.fillRect(X(-92), Y(80), 184 * k, 80 * k); merlon(f, X(-92), X(92), Y(80), 9 * k); f.fillStyle = '#ffd98a'; f.fillRect(X(-92), Y(73), 184 * k, 3.4 * k);
      for (const u of [-62, 62]) { win(f, X(u), Y(32), 12 * k, 24 * k); }
      f.fillStyle = grad(f, X(-30), 0, X(30), 0, STONE); f.fillRect(X(-31), Y(92), 62 * k, 92 * k); merlon(f, X(-33), X(33), Y(92), 9 * k); f.fillStyle = '#ffd98a'; f.fillRect(X(-32), Y(86), 64 * k, 3.4 * k);
      { const a = (e, c) => { f.fillStyle = c; f.beginPath(); f.moveTo(X(-19 - e), Y(0)); f.lineTo(X(-19 - e), Y(36)); f.arc(X(0), Y(36), (19 + e) * k, PI, TAU); f.lineTo(X(19 + e), Y(0)); f.fill(); }; a(5, '#f0b06a'); a(3, '#fff0c4'); a(0, grad(f, 0, Y(56), 0, Y(0), ['#ff9a5c', '#ffd884', '#fff6cc'])); f.save(); f.beginPath(); f.rect(X(-19), Y(56), 38 * k, 56 * k); f.clip(); glow(f, X(0), Y(16), 26 * k, '255,255,240', 0.95); f.restore(); line(f, 'rgba(206,120,80,.8)', 1.8 * k, (q) => { for (let i = -2; i <= 2; i++) { q.moveTo(X(i * 7), Y(56 - Math.abs(i) * 4)); q.lineTo(X(i * 7), Y(40)); } q.moveTo(X(-18), Y(42)); q.lineTo(X(18), Y(42)); }); }
      f.fillStyle = '#ff7ba4'; for (const u of [-25, 25]) { f.beginPath(); f.moveTo(X(u - 4), Y(76)); f.lineTo(X(u + 4), Y(76)); f.lineTo(X(u + 4), Y(44)); f.lineTo(X(u), Y(50)); f.lineTo(X(u - 4), Y(44)); f.fill(); }
      tower(f, X(-92), Y(0), 40 * k, 104 * k, 66 * k, ROSE, { flag: 14 * k, fc: '#a98bff', win: [[0.3, 0.26]] }); tower(f, X(92), Y(0), 40 * k, 104 * k, 66 * k, MINT, { flag: 14 * k, fc: '#ff8fb0', win: [[0.3, 0.26]] });
    };

    const tree = (f, x, y, s, c) => { f.fillStyle = '#b77a72'; f.fillRect(x - s * 0.09, y - s * 0.6, s * 0.18, s * 0.62); for (const [a, b, r] of [[-0.34, -0.72, 0.36], [0.36, -0.7, 0.34], [0, -1.02, 0.46], [0.02, -0.66, 0.38]]) puff(f, x + a * s, y + b * s, r * s, -0.3, -0.8, c); };
    const BLOS = ['#fff3f2', '#ffc6d8', '#ff93b8', '#cf5f9f'], LEAF = ['#f2ffd9', '#b4ecb4', '#6fcfa6', '#3a94a0'], GOLD = ['#fffbe0', '#ffe49a', '#ffbe72', '#d97f6c'];
    const island = (g, f, x, y, w, fall) => {
      const a = w / 2, R = rnd(Math.round(x + w)), d = w * 0.62;
      if (fall) {      // 폭포: 위쪽은 오려 세우고, 아래쪽은 물안개로 흩어진다
        const wx = x + fall * a, ww = w * 0.15; g.fillStyle = grad(g, 0, y, 0, y + w * 1.35, ['rgba(214,244,255,.95)', [0.6, 'rgba(230,248,255,.7)'], 'rgba(255,255,255,0)']); g.beginPath(); g.moveTo(wx - ww * 0.5, y); g.lineTo(wx + ww * 0.5, y); g.lineTo(wx + ww * 0.95, y + w * 1.35); g.lineTo(wx - ww * 0.95, y + w * 1.35); g.fill(); bloom(g, wx, y + w * 1.15, w * 0.34, '255,250,255', 0.9);
      }
      f.fillStyle = grad(f, x - a, 0, x + a, 0, ['#c78cc8', '#f2b6cf', '#d39ad2', '#8f66b8']); f.beginPath(); f.moveTo(x - a, y); const n = 7; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, q = (1 - Math.pow(Math.abs(u), 1.6)) * d; f.lineTo(x + (u - 0.5 / n) * a, y + q * (0.72 + R() * 0.12)); f.lineTo(x + u * a * 0.98, y + q * (0.94 + R() * 0.16) + 3); } f.lineTo(x + a, y); f.closePath(); f.fill();
      for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 4 - 1, q = (1 - Math.pow(Math.abs(u), 1.6)) * d; poly(f, i % 2 ? 'rgba(255,232,232,.4)' : 'rgba(110,56,150,.24)', [[x + u * a * 0.98, y + 4], [x + (u + 0.2) * a * 0.95, y + 4], [x + (u * 0.82 + 0.05) * a, y + q * 0.72]]); }
      if (fall) { const wx = x + fall * a, ww = w * 0.15, L = w * 0.66; f.fillStyle = grad(f, 0, y - 3, 0, y + L, ['#ffffff', '#bfeaff', '#e4f7ff']); f.beginPath(); f.moveTo(wx - ww * 0.5, y - 2); f.lineTo(wx + ww * 0.5, y - 2); f.lineTo(wx + ww * 0.66, y + L); for (let i = 0; i < 4; i++) f.quadraticCurveTo(wx + ww * (0.5 - i * 0.33), y + L + ww * 0.7, wx + ww * (0.33 - i * 0.33), y + L); f.closePath(); f.fill(); line(f, '#ffffff', Math.max(1.4, ww * 0.12), (q) => { for (const u of [-0.24, 0.06, 0.3]) { q.moveTo(wx + u * ww, y + 4); q.lineTo(wx + u * ww * 1.3, y + L * (0.7 + u * 0.5)); } }); line(f, 'rgba(104,180,240,.6)', Math.max(1.2, ww * 0.1), (q) => { for (const u of [-0.08, 0.2]) { q.moveTo(wx + u * ww, y + 8); q.lineTo(wx + u * ww * 1.3, y + L * 0.86); } }); }
      f.fillStyle = grad(f, 0, y - w * 0.12, 0, y + w * 0.1, ['#e4ffc9', '#a5e8ae', '#54bfa0']); f.beginPath(); f.moveTo(x - a * 1.04, y); f.quadraticCurveTo(x - a * 0.8, y - w * 0.12, x, y - w * 0.12); f.quadraticCurveTo(x + a * 0.8, y - w * 0.12, x + a * 1.04, y); const m = 9; for (let i = 0; i < m; i++) { const e = x + a * 1.04 - (i + 1) * a * 2.08 / m; f.quadraticCurveTo(e + a * 1.04 / m, y + w * (0.07 + (i % 2) * 0.05), e, y + w * 0.015); } f.closePath(); f.fill();
      if (fall) { const wx = x + fall * a, ww = w * 0.15; f.fillStyle = '#d9f4ff'; f.beginPath(); f.moveTo(wx - ww * 0.3, y - w * 0.1); f.quadraticCurveTo(wx - ww * 0.7, y - w * 0.03, wx - ww * 0.55, y + w * 0.08); f.lineTo(wx + ww * 0.55, y + w * 0.08); f.quadraticCurveTo(wx + ww * 0.6, y - w * 0.04, wx + ww * 0.2, y - w * 0.1); f.fill(); }
    };

    const bridge = (f, x0, y0, x1, y1, up, wd) => {
      const p = (t) => [lerp(x0, x1, t), lerp(y0, y1, t) - 4 * up * t * (1 - t)], n = RAIN.length, b = wd / n, N = 26, at = (t, o) => { const a = p(Math.max(0, t - 0.01)), c = p(Math.min(1, t + 0.01)), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, q = p(t), s = x1 > x0 ? 1 : -1; return [q[0] + (c[1] - a[1]) / l * o * s, q[1] - (c[0] - a[0]) / l * o * s]; };
      const cv = (o) => (q) => { for (let i = 0; i <= N; i++) { const a = at(i / N, o); i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1]); } };
      line(f, '#b06aa8', wd + 5, cv(-2)); line(f, '#fff4dc', wd + 3, cv(0)); RAIN.forEach((c, i) => line(f, c, b + 0.7, cv(wd / 2 - (i + 0.5) * b))); line(f, 'rgba(255,255,255,.55)', b * 0.4, cv(wd / 2 - b * 0.4));
      line(f, '#d98f52', 2.6, cv(wd / 2 + 8.4)); line(f, '#ffe3a0', 1.6, cv(wd / 2 + 9)); const m = Math.max(4, Math.round(Math.abs(x1 - x0) / 15));
      for (let i = 0; i <= m; i++) { const a = at(i / m, wd / 2), c = at(i / m, wd / 2 + 10); line(f, '#ffd98a', 2.4, (q) => { q.moveTo(a[0], a[1]); q.lineTo(c[0], c[1]); }); disc(f, c[0], c[1], 2.8, '#fff6cf'); }
    };
    const road = (f, x, y0, y1, w0, w1) => {
      const n = RAIN.length, N = 26, P2 = (t) => [x + Math.sin(t * PI * 1.25) * 58 * (0.25 + t * 0.6), lerp(y0, y1, t), lerp(w0, w1, t * t * 0.55 + t * 0.45)], band = (u0, u1, c) => { f.fillStyle = c; f.beginPath(); for (let i = 0; i <= N; i++) { const q = P2(i / N); i ? f.lineTo(q[0] + u0 * q[2], q[1]) : f.moveTo(q[0] + u0 * q[2], q[1]); } for (let i = N; i >= 0; i--) { const q = P2(i / N); f.lineTo(q[0] + u1 * q[2], q[1]); } f.closePath(); f.fill(); };
      band(-1.16, 1.16, '#d99a5c'); band(-1.12, 1.12, '#ffe9b8'); band(-1.02, 1.02, '#e0a0c0'); RAIN.forEach((c, i) => band(-1 + i * 2 / n, -1 + (i + 1) * 2 / n + 0.004, c));
      for (let i = 1; i < 12; i++) { const q = P2(Math.pow(i / 12, 1.3)); f.fillStyle = 'rgba(255,255,255,.34)'; f.fillRect(q[0] - q[2], q[1], q[2] * 2, 1.2 + i * 0.22); }
    };
    const lit = (f, list) => { f.save(); f.globalCompositeOperation = 'source-atop'; for (const [x, y, r, c, a] of list) glow(f, x, y, r, c, a); f.restore(); };

    return { look: {
      up: 0x5fa9f0, tint: 0xffffff, side: 0xfff6f6, hemi: [0xfffaf2, 0xdcb4cf], fill: 0xffe6bc, post: [0xf590ae, 0xffc9d3], lip: 0xfff1ee, lipGlow: 0x6d3350, led: 0xffe9a8, out: ['#ffe4ea', '#cf8fae'], light: '#fff0d020',
      hillDark: '#d59ad8', hillShade: '#8a4ca866',
      fall: { n: 20, v: -0.8, size: 2.3, color: ['#ffffff', '#ffdfe9', '#fff0c4', '#dfe8ff'], draw: (g) => {
        g.save(); g.translate(32, 32); g.rotate(-0.7); g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.moveTo(-26, 3); g.quadraticCurveTo(-8, -15, 14, -11); g.quadraticCurveTo(26, -8, 28, -1); g.quadraticCurveTo(16, 11, -4, 9); g.quadraticCurveTo(-18, 8, -26, 3); g.fill();
        g.strokeStyle = 'rgba(214,160,196,.75)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, 5); g.quadraticCurveTo(-4, -2, 22, -2); for (const u of [-10, 0, 10]) { g.moveTo(u, -1); g.lineTo(u + 6, -8); g.moveTo(u, 0); g.lineTo(u + 6, 6); } g.stroke(); g.restore(); } },

      back(g, w, h, front = g) {
        const f = front;
        sky(g, w, h, SUN[0], SUN[1]);
        wisp(g, 90, 96, 46, 0.8); wisp(g, 330, 72, 54, 0.7); wisp(g, 452, 226, 40, 0.7);
        balloon(g, 178, 108, 12, '#ffd36a', '#ff9f8a', '#fff6e6'); birds(g, [[136, 236, 7], [156, 226, 5.4], [330, 128, 6.4], [348, 138, 5]]);
        bank(g, -30, 200, (x) => 330 + Math.pow((x + 10) / 200, 2) * 130 + Math.sin(x * 0.05) * 14, 700, 34, PINK, 7);
        bank(g, 322, 550, (x) => 318 + Math.pow((530 - x) / 200, 2) * 140 + Math.sin(x * 0.06) * 14, 700, 34, PINK, 12);
        bank(g, 60, 460, (x) => 440 + Math.sin(x * 0.03) * 8, 700, 28, FAR, 19);

        arch(f, 262, 404, 216, 9.6);
        island(g, f, 68, 402, 112, -0.3); tree(f, 36, 394, 36, BLOS); tree(f, 100, 393, 24, GOLD);
        island(g, f, 456, 402, 112, 0.3); tree(f, 486, 394, 36, LEAF); tree(f, 424, 393, 24, BLOS);
        castle(g, f, 262, 486, 1);
        balloon(f, 424, 126, 46, '#ff8fae', '#fff3e6', '#ffd36a'); balloon(f, 86, 158, 33, '#8fb4ff', '#fff3e6', '#ffb0c8');

        bank(f, 128, 234, (x) => 492 + Math.abs(x - 181) * 0.05, 540, 25, WHITE, 5, [262, 300]); bank(f, 292, 398, (x) => 492, 540, 25, WHITE, 9, [262, 300]);
        bank(f, 96, 430, (x) => 548 + Math.sin(x * 0.04) * 5, 690, 34, WHITE, 15, [262, 300]);
        road(f, 262, 484, 660, 19, 86);
        bank(f, 0, 168, (x) => 540 + x * 0.16, 690, 38, WHITE, 23, [262, 300]); bank(f, 340, 520, (x) => 566 - (x - 356) * 0.16, 690, 38, WHITE, 31, [262, 300]);
        for (const e of [[212, 196, 8], [318, 176, 7], [140, 300, 7], [384, 268, 7], [262, 60, 8], [36, 226, 6], [484, 246, 7]]) spark(g, e[0], e[1], e[2], '#fffbe2');
      },

      wall(g, w, h, k, front = g) {
        const f = front, s = [k < 0 ? w + 30 : k > 0 ? -30 : w / 2, 316];
        sky(g, w, h, s[0], s[1]);
        wisp(g, w * 0.3, 96, 50, 0.8); wisp(g, w * 0.76, 170, 44, 0.7);
        if (k) bow(g, k < 0 ? w + 120 : -120, 470, 330, 15);
        bank(g, -30, w + 30, (x) => 380 + (k < 0 ? w - x : k ? x : Math.abs(x - w / 2)) * -0.22 + Math.sin(x * 0.045 + k) * 20, 700, 38, PINK, 41 + k, s);
        bank(g, -30, w + 30, (x) => 492 + Math.sin(x * 0.03 + k) * 12, 700, 32, FAR, 51 + k, s);
        if (!k) return;
        if (k < 0) {      // 큰 열기구와 폭포 섬
          birds(g, [[90, 210, 9], [118, 196, 7]]); balloon(g, 92, 130, 20, '#ffd36a', '#ff9f8a', '#fff6e6');
          island(g, f, 262, 440, 188, -0.3); tree(f, 212, 430, 52, LEAF); tree(f, 300, 424, 66, BLOS); tree(f, 342, 434, 40, GOLD);
          balloon(f, 240, 168, 72, '#8fd8d0', '#fff3e6', '#ff9fbc');
        } else {      // 구름 위의 탑과 무지개 다리
          birds(g, [[300, 250, 9], [328, 238, 7]]);
          bridge(f, 26, 356, 158, 430, 40, 30);
          tower(f, 246, 560, 44, 150, 78, SKYB, { flag: 20, fc: '#ffd36a', win: [[0.24, 0.28]] }); tower(f, 184, 568, 66, 236, 116, ROSE, { flag: 26, fc: '#a98bff', win: [[0.16, 0.24], [0.44, 0.24]] });
          balloon(f, 320, 156, 50, '#ffb067', '#fff3e6', '#b093ff');
        }
        bank(f, 0, w, (x) => 556 + Math.sin(x * 0.028 + k * 1.4) * 14, 700, 46, WHITE, 61 + k, s);
      },

      floor(g, w) {
        g.fillStyle = '#c9aee0'; g.fillRect(0, 0, w, w); const R = rnd(83), L = []; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) L.push([(i + (j % 2) * 0.5) * w / 7 + (R() - 0.5) * 34, j * w / 7 + (R() - 0.5) * 34, 40 + R() * R() * 40]);
        for (const [x, y, r] of L) { const q = g.createRadialGradient(x - r * 0.12, y - r * 0.44, r * 0.05, x - r * 0.05, y - r * 0.2, r * 1.04); q.addColorStop(0, '#fbeef6'); q.addColorStop(0.5, '#f0dcee'); q.addColorStop(0.8, 'rgba(226,202,234,.6)'); q.addColorStop(1, 'rgba(214,188,230,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
        for (let i = 0; i < 12; i++) glow(g, R() * w, R() * w, 46, ['255,196,214', '255,232,180', '190,220,255', '214,196,255'][i % 4], 0.34);
        for (let i = 0; i < 14; i++) spark(g, R() * w, R() * w, 5 + R() * 4, 'rgba(255,214,140,.75)');
      },

      raised(f, w, h, k) {
        if (k === 2) lit(f, [[262, 250, 190, '255,226,160', 0.24], [262, 470, 70, '255,220,150', 0.24]]);
        else lit(f, [[k < 0 ? w : 0, 300, 260, '255,226,160', 0.26]]);
        f.save(); f.globalCompositeOperation = 'source-atop'; f.fillStyle = grad(f, 0, 540, 0, h, ['rgba(176,110,190,0)', 'rgba(176,110,190,.26)']); f.fillRect(0, 540, w, h - 540); f.restore();
      },
    } };
  });
})();

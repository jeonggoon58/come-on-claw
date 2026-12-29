'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addStage) return;

  P.FAR.claw[9] = {
    coat: 0xc42f35, glow: 0x34070c, trim: 0x3fae8a, badge: 0xfff1d4, tint: [1, 0.62, 0.36], belt: 0xffd98c,
    emblem: ({ THREE, on, mat, slab, ROD }) => {
      const R = 0.31, r = R / 2, T3 = Math.PI * 2 / 3;
      ['mark', 'trim', 'gold'].forEach((k, i) => {
        const s = new THREE.Shape(), a = i * T3 + Math.PI / 2, b = a + T3, c = Math.cos, d = Math.sin;
        s.moveTo(0, 0);
        s.absarc(c(a) * r, d(a) * r, r, a + Math.PI, a, false);
        s.absarc(0, 0, R, a, b, false);
        s.absarc(c(b) * r, d(b) * r, r, b, b + Math.PI, true);
        on(slab(s, 0.035, 0.012), k, mat(0, 0, 0.06));
      });
      on(ROD, 'badge', mat(0, 0, 0.1, Math.PI / 2, 0, 0, 0.05, 0.06, 0.05));
    },
  };

  P.addStage(9, (K) => {
    const { TAU, grad, fillAll, glow, disc, oval, poly, line, rnd } = K;
    const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;
    const SKY = ['#081a49', '#12397c', [0.36, '#2b6bb0'], [0.54, '#7fb0d4'], [0.66, '#ffd3a6'], [0.76, '#e79c86'], [0.88, '#6c6a9f'], '#3f4f88'];
    const bloom = (g, x, y, r, c, a) => { g.save(); g.globalCompositeOperation = 'screen'; glow(g, x, y, r, c, a); g.restore(); };      // 빛을 더한다: 푸른 밤이 흐려지지 않는다

    const stars = (g, w, n, seed) => { const R = rnd(seed); for (let i = 0; i < n; i++) { const y = R() * 250; disc(g, R() * w, y, 0.7 + R() * 1.3, 'rgba(255,246,214,' + (0.95 - y / 330).toFixed(2) + ')'); } };
    const moon = (g, x, y, r) => {
      bloom(g, x, y, r * 2.9, '96,150,235', 0.6); bloom(g, x, y, r * 1.5, '255,214,130', 0.75);
      for (const [k, a] of [[1.34, 0.2], [1.62, 0.11]]) line(g, 'rgba(255,244,210,' + a + ')', r * 0.07, (q) => q.arc(x, y, r * k, 0, TAU));      // 달무리
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
      const q = g.createRadialGradient(x - r * 0.28, y - r * 0.32, r * 0.1, x, y, r); q.addColorStop(0, '#fffef8'); q.addColorStop(0.55, '#fff7d6'); q.addColorStop(0.86, '#ffe7a2'); q.addColorStop(1, '#ffcf74');
      g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
      for (const [a, b, s, o] of [[-0.36, -0.2, 0.34, 0.34], [-0.1, -0.44, 0.24, 0.3], [0.3, -0.3, 0.2, 0.22], [0.12, 0.08, 0.3, 0.24], [-0.42, 0.28, 0.2, 0.24], [0.44, 0.3, 0.26, 0.2], [-0.02, 0.52, 0.22, 0.2]]) glow(g, x + a * r, y + b * r, s * r * 1.3, '244,186,96', o * 0.8);
      for (const [a, b, s] of [[0.52, -0.08, 0.07], [-0.6, 0.02, 0.05], [0.18, 0.4, 0.06], [-0.2, 0.7, 0.045]]) { disc(g, x + a * r, y + b * r, s * r, 'rgba(214,158,92,.3)'); disc(g, x + a * r + s * r * 0.25, y + b * r + s * r * 0.3, s * r * 0.8, 'rgba(255,246,214,.55)'); }
      g.restore();
      line(g, 'rgba(255,255,240,.85)', r * 0.022, (o) => o.arc(x, y, r * 0.985, PI * 0.85, PI * 1.75));
    };
    const ribbon = (g, x, y, s, c, a) => {
      g.save(); g.globalAlpha = a; g.fillStyle = grad(g, x - s * 2.3, 0, x + s * 2.3, 0, ['rgba(255,255,255,0)', [0.24, c], [0.7, c], 'rgba(255,255,255,0)']);
      for (const [dx, dy, l, t] of [[0, 0, 2.3, 0.17], [-0.5, -0.22, 1.15, 0.15], [0.62, -0.17, 0.9, 0.12], [0.25, 0.2, 1.5, 0.1]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, l * s, t * s, 0, 0, TAU); g.fill(); }
      g.restore();
    };
    const crane = (g, x, y, s, t) => {      // 달을 건너는 두루미
      g.save(); g.translate(x, y); g.rotate(t || 0); g.scale(s, s);
      line(g, '#f4f7ff', 0.12, (q) => { q.moveTo(0.3, 0); q.quadraticCurveTo(0.75, -0.12, 1.15, -0.02); }); line(g, '#3b3f63', 0.06, (q) => { q.moveTo(-0.45, 0.04); q.lineTo(-1.2, 0.14); });
      for (const [k, c] of [[-1, '#ffffff'], [1, '#dfe8f7']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0.3, 0); g.quadraticCurveTo(0.1, k * 0.72, -0.62, k * 1.1); g.quadraticCurveTo(-0.52, k * 0.45, -0.28, 0); g.fill(); g.fillStyle = '#3b4470'; g.beginPath(); g.moveTo(-0.62, k * 1.1); g.quadraticCurveTo(-0.16, k * 0.86, 0, k * 0.6); g.quadraticCurveTo(-0.24, k * 0.62, -0.52, k * 0.62); g.fill(); }
      oval(g, 0, 0, 0.46, 0.13, '#ffffff'); disc(g, 1.15, -0.03, 0.08, '#ff5d5d'); g.restore();
    };

    const mount = (g, w, base, peaks, top, low, seed, ink) => {
      const R = rnd(seed), ph = [R() * 6, R() * 6, R() * 6], H = (x) => { let m = 0; for (const p of peaks) { const u = Math.min(1, Math.abs(x - p[0]) / p[2]); m = Math.max(m, p[1] * Math.pow(Math.cos(u * PI / 2), 1.35)); } return m + Math.sin(x * 0.05 + ph[0]) * 3 + Math.sin(x * 0.13 + ph[1]) * 1.8 + Math.sin(x * 0.31 + ph[2]) * 0.8; };
      const tall = Math.max(...peaks.map((p) => p[1])), s = new Path2D(); s.moveTo(-10, base + 60); for (let x = -10; x <= w + 10; x += 3) s.lineTo(x, base - H(x)); s.lineTo(w + 10, base + 60); s.closePath();
      g.save(); g.fillStyle = grad(g, 0, base - tall, 0, base + 46, [top, [0.55, low], low.slice(0, 7) + '00']); g.fill(s); g.clip(s);
      for (const p of peaks) for (let i = 0; i < 9; i++) {      // 봉우리에서 흘러내리는 붓 자국
        const k = (i - 4) / 4, x0 = p[0] + k * p[2] * 0.42, y0 = base - H(x0) - 2, l = p[1] * (0.34 + R() * 0.3), x1 = x0 + (k * 0.6 + (R() - 0.5) * 0.3) * p[2] * 0.4;
        g.fillStyle = grad(g, 0, y0, 0, y0 + l, [ink + '66', ink + '00']); g.beginPath(); g.moveTo(x0 - 1, y0); g.quadraticCurveTo(x0 + (x1 - x0) * 0.3 + 5, y0 + l * 0.5, x1, y0 + l); g.quadraticCurveTo(x0 - 7, y0 + l * 0.55, x0 - 1, y0); g.fill();
      }
      g.restore(); g.save(); g.strokeStyle = 'rgba(255,236,206,.55)'; g.lineWidth = 1.8; g.beginPath(); for (let x = 0; x <= w; x += 3) { const y = base - H(x); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
    };
    const mist = (g, w, y, h, c, a) => { g.fillStyle = grad(g, 0, y - h, 0, y + h, ['rgba(' + c + ',0)', 'rgba(' + c + ',' + a + ')', 'rgba(' + c + ',0)']); g.fillRect(0, y - h, w, h * 2); };

    const roof = (f, x, y, W, H, o) => {
      o = o || {};
      const n = o.n || Math.round(W / 8.2), lift = o.lift || H * 0.2, rw = o.hip ? 0.03 : 0.56, sag = o.hip ? 0 : H * 0.075;
      const eave = (u) => y - lift * Math.pow(Math.abs(u), 2.7), top = (u) => y - H - sag * u * u;
      const mid = o.hip ? 0.36 : 0.66, my = o.hip ? 0.36 : 0.4;      // 옆선이 꺾여 퍼지는 자리
      const side = (q, k) => { q.lineTo(x + k * rw * W, top(1)); if (o.hip) q.quadraticCurveTo(x + k * mid * W * 0.62, y - H * my, x + k * W, eave(1)); else { q.quadraticCurveTo(x + k * 0.6 * W, y - H * 0.66, x + k * mid * W, y - H * my); q.quadraticCurveTo(x + k * 0.8 * W, y - H * 0.24, x + k * W, eave(1)); } };
      const body = new Path2D(); body.moveTo(x - rw * W, top(1)); for (let i = -10; i <= 10; i++) body.lineTo(x + rw * W * i / 10, top(i / 10)); side(body, 1); for (let i = 20; i >= -20; i--) body.lineTo(x + W * i / 20, eave(i / 20));
      if (o.hip) body.quadraticCurveTo(x - mid * W * 0.62, y - H * my, x - rw * W, top(1)); else { body.quadraticCurveTo(x - 0.8 * W, y - H * 0.24, x - mid * W, y - H * my); body.quadraticCurveTo(x - 0.6 * W, y - H * 0.66, x - rw * W, top(1)); }
      body.closePath();
      const t = Math.max(1, W / 90);
      f.save(); f.fillStyle = grad(f, 0, y - H * 1.1, 0, y, o.tone || ['#7ba4d6', '#416aa3', '#274684', '#182b62']); f.fill(body); f.clip(body);
      f.lineCap = 'round';
      for (let i = -n; i <= n; i++) {      // 수키와 줄: 그늘, 등, 빛
        const u = i / n, a = [x + u * rw * W, top(u) - 2], c = o.hip ? [x + u * W * 0.3, y - H * 0.34] : [x + u * W * 0.645, y - H * 0.38], b = [x + u * W, eave(u) + 2];
        for (const [dx, lw, col] of [[1.6 * t, 5.4 * t, 'rgba(14,24,62,.6)'], [0, 4.2 * t, '#3d62a0'], [-0.7 * t, 1.6 * t, '#93b9e8']]) { f.strokeStyle = col; f.lineWidth = lw * (o.thin || 1); f.beginPath(); f.moveTo(a[0] + dx * rw, a[1]); f.quadraticCurveTo(c[0] + dx * 0.7, c[1], b[0] + dx, b[1]); f.stroke(); }
      }
      f.lineCap = 'butt';
      for (let j = 1; j < 6; j++) line(f, 'rgba(18,30,72,.34)', 1.2 * t, (q) => { const v = j / 6; for (let i = -12; i <= 12; i++) { const u = i / 12, xx = x + u * W * lerp(rw, 1, Math.pow(v, 1.35)), yy = lerp(top(u), eave(u), v) + H * 0.03; i > -12 ? q.lineTo(xx, yy) : q.moveTo(xx, yy); } });
      f.fillStyle = grad(f, x - W, 0, x + W, 0, o.light === -1 ? ['rgba(255,240,200,.34)', [0.4, 'rgba(255,240,200,0)'], 'rgba(10,18,56,.3)'] : ['rgba(10,18,56,.32)', [0.55, 'rgba(255,240,200,0)'], 'rgba(255,240,200,.34)']); f.fillRect(x - W, y - H * 1.4, W * 2, H * 1.6);
      f.restore();
      for (let i = -n; i < n; i++) { const u = (i + 0.5) / n; f.fillStyle = '#2d447a'; f.beginPath(); f.ellipse(x + u * W, eave(u) + 1.5 * t, W / n * 0.52, 4.4 * t, 0, 0, PI); f.fill(); }
      for (let i = -n; i <= n; i++) { const u = i / n, r = 3.5 * t; disc(f, x + u * W, eave(u) + 1.4 * t, r, '#233766'); disc(f, x + u * W, eave(u) + 0.9 * t, r * 0.82, '#86a7d6'); disc(f, x + u * W, eave(u) + 1 * t, r * 0.42, '#e3efff'); }
      const ridge = (p, lw) => { line(f, '#1d2f5e', lw, p); line(f, '#e9eefb', lw * 0.52, p); line(f, '#5b7cb0', lw * 0.26, p); };
      if (o.hip) {
        for (const k of [-1, -0.42, 0.42, 1]) ridge((q) => { q.moveTo(x + k * rw * W, top(0)); q.quadraticCurveTo(x + k * mid * W * 0.62, y - H * my, x + k * W * 0.985, eave(k) - 2.5 * t); }, 7 * t);
        for (const k of [-1, 1]) { disc(f, x + k * W * 0.99, eave(1) - 3 * t, 4.6 * t, '#1d2f5e'); disc(f, x + k * W * 0.99, eave(1) - 3.4 * t, 3 * t, '#dfe9fb'); }
        const s = W / 70, yy = y - H;      // 절병통
        for (const [dy, a, b] of [[2, 11, 5], [-5, 8, 6], [-14, 6, 6]]) { oval(f, x, yy + dy * s, a * s, b * s, '#1d2f5e'); oval(f, x - 1 * s, yy + (dy - 0.8) * s, a * s * 0.78, b * s * 0.7, '#7d9dce'); oval(f, x - 2 * s, yy + (dy - 2) * s, a * s * 0.3, b * s * 0.26, '#e8f1ff'); }
        poly(f, '#ffd884', [[x - 3 * s, yy - 18 * s], [x, yy - 31 * s], [x + 3 * s, yy - 18 * s]]); disc(f, x, yy - 19 * s, 3.4 * s, '#ffc95f');
      } else {
        for (const k of [-1, 1]) {
          ridge((q) => { q.moveTo(x + k * rw * W, top(1)); q.quadraticCurveTo(x + k * 0.6 * W, y - H * 0.66, x + k * mid * W, y - H * my); }, 7.4 * t);
          ridge((q) => { q.moveTo(x + k * mid * W, y - H * my); q.quadraticCurveTo(x + k * 0.8 * W, y - H * 0.24, x + k * W * 0.985, eave(1) - 2.5 * t); }, 6.6 * t);
          for (const [ax, ay, r] of [[mid, -H * my, 5.4], [0.99, eave(1) - y - 3 * t, 4.8]]) { disc(f, x + k * ax * W, y + ay, r * t, '#1d2f5e'); disc(f, x + k * ax * W, y + ay - 0.5 * t, r * 0.64 * t, '#dfe9fb'); disc(f, x + k * ax * W, y + ay - 0.4 * t, r * 0.28 * t, '#6f90c4'); }
        }
        const g2 = (q, d) => { for (let i = -12; i <= 12; i++) { const u = i / 12; i > -12 ? q.lineTo(x + u * rw * W * 1.03, top(u) + d) : q.moveTo(x + u * rw * W * 1.03, top(u) + d); } };
        line(f, '#1d2f5e', 13 * t, (q) => g2(q, -2 * t)); line(f, '#f1f3fc', 7 * t, (q) => g2(q, -2.4 * t)); line(f, '#9db3dc', 1.4 * t, (q) => g2(q, -0.6 * t)); line(f, '#5b7cb0', 2.6 * t, (q) => g2(q, -7 * t));
        for (const k of [-1, 1]) {      // 망와: 용마루 끝에 세운 둥근 기와
          const ex = x + k * rw * W * 1.03, ey = top(1) - 2 * t, m = (e, c) => { f.fillStyle = c; f.beginPath(); f.moveTo(ex - k * (6 - e) * t, ey + (6 - e) * t); f.lineTo(ex - k * (5 - e) * t, ey - (4 - e) * t); f.quadraticCurveTo(ex - k * 1 * t, ey - (11 - e * 1.6) * t, ex + k * (5 - e) * t, ey - (8.4 - e) * t); f.lineTo(ex + k * (5.6 - e) * t, ey + (6 - e) * t); f.closePath(); f.fill(); };
          m(0, '#1d2f5e'); m(1.7, '#86a5d4'); disc(f, ex, ey - 1.6 * t, 1.7 * t, '#e3ecfb');
        }
      }
      return { eave, n, t };
    };
    const rafters = (f, x, W, E, gay) => {
      const { eave, t } = E, n = Math.round(W / 6.4);
      f.save(); f.beginPath(); for (let i = -16; i <= 16; i++) { const u = i / 16 * 0.93; i > -16 ? f.lineTo(x + u * W, eave(u) + 4 * t) : f.moveTo(x + u * W, eave(u) + 4 * t); } for (let i = 16; i >= -16; i--) { const u = i / 16 * 0.86; f.lineTo(x + u * W, eave(u * 0.9) + 17 * t); } f.closePath(); f.fillStyle = gay ? grad(f, 0, eave(0), 0, eave(0) + 18, ['#133f45', '#1d6b62']) : grad(f, 0, eave(0), 0, eave(0) + 18, ['#2e1c33', '#6d3f36']); f.fill(); f.restore();
      for (let i = -n; i <= n; i++) {
        const u = i / n * 0.89, px = x + u * W, py = eave(u) + 9.4 * t, r = 3 * t;
        disc(f, px, py + 0.8 * t, r * 1.12, 'rgba(20,14,40,.55)'); disc(f, px, py, r, gay ? '#2fa37f' : '#b9764a');
        if (gay) { disc(f, px, py, r * 0.64, '#fff4dc'); disc(f, px, py, r * 0.36, '#e2453f'); } else { disc(f, px - 0.4 * t, py - 0.4 * t, r * 0.62, '#e0a26c'); disc(f, px, py, r * 0.24, '#8a5236'); }
      }
    };

    const paper = (f, x, y, w, h, o) => {
      o = o || {};
      f.fillStyle = '#5a2f2c'; f.fillRect(x - 2.4, y - 2.4, w + 4.8, h + 4.8);
      f.fillStyle = grad(f, 0, y, 0, y + h, ['#ffc86a', '#fff0b4', [0.6, '#ffdc8a'], '#ff9f4c']); f.fillRect(x, y, w, h);
      f.save(); f.beginPath(); f.rect(x, y, w, h); f.clip(); glow(f, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.6, '255,255,236', 0.85); f.restore();
      const n = Math.max(3, Math.round(w / 5)); f.fillStyle = '#8b4a34';
      for (let i = 1; i < n; i++) f.fillRect(x + w * i / n - 0.55, y, 1.1, h);
      for (const v of o.few ? [0.33, 0.66] : [0.12, 0.17, 0.22, 0.46, 0.51, 0.56, 0.8, 0.85, 0.9]) f.fillRect(x, y + h * v - 0.5, w, 1.1);
      f.fillStyle = 'rgba(255,240,200,.75)'; f.fillRect(x - 2.4, y - 2.4, w + 4.8, 1);
      if (o.ring) { disc(f, x + (o.ring > 0 ? w - 3 : 3), y + h * 0.56, 1.7, '#3a2030'); disc(f, x + (o.ring > 0 ? w - 3 : 3), y + h * 0.56, 0.8, '#ffd884'); }
    };
    const post = (f, x, y, w, h, red) => { f.fillStyle = grad(f, x - w / 2, 0, x + w / 2, 0, red ? ['#ff8a5e', '#d8423a', '#8c1f33'] : ['#d99a68', '#9d5d3f', '#5d3030']); f.fillRect(x - w / 2, y, w, h); f.fillStyle = '#d6dcec'; f.fillRect(x - w * 0.8, y + h - 3, w * 1.6, 5); f.fillStyle = 'rgba(40,40,90,.35)'; f.fillRect(x - w * 0.8, y + h, w * 1.6, 2); };
    const granite = (f, x, y, w, h, n, seed) => { const R = rnd(seed); f.fillStyle = '#6f7ba6'; f.fillRect(x, y, w, h); let px = x; for (let i = 0; i < n; i++) { const e = i === n - 1 ? x + w : x + w * (i + 1) / n + (R() - 0.5) * 7; f.fillStyle = grad(f, 0, y, 0, y + h, [['#e4e8f3', '#cfd6e8', '#dcdfe9'][i % 3], ['#a3aecb', '#96a3c4', '#a9b1c8'][i % 3]]); f.fillRect(px + 0.8, y + 1, e - px - 1.6, h - 2); px = e; } f.fillStyle = 'rgba(255,250,232,.8)'; f.fillRect(x, y, w, 1.6); };

    const giwa = (g, f, x, y, s, o) => {
      o = o || {};
      const B = s * 0.74, bh = s * 0.66, ey = y - bh - s * 0.16, k = s / 130, fy = y - 17 * k;
      bloom(g, x, y - bh * 0.5, s * 1.4, '255,150,70', 0.62);
      granite(f, x - B * 1.1, fy, B * 2.2, 17 * k, 7, 5); granite(f, x - 22 * k, fy + 7 * k, 44 * k, 11 * k, 2, 8);
      f.fillStyle = grad(f, 0, ey, 0, fy, ['#7d7aa6', '#c9b2b8', '#f0c99c']); f.fillRect(x - B, ey, B * 2, fy - ey);      // 회벽
      f.fillStyle = grad(f, 0, ey, 0, ey + 30 * k, ['rgba(38,22,62,.75)', 'rgba(38,22,62,0)']); f.fillRect(x - B, ey, B * 2, 30 * k);
      const top = ey + 22 * k, sill = fy - 21 * k;
      f.fillStyle = '#8a4e38'; f.fillRect(x - B, top - 5 * k, B * 2, 5 * k); f.fillStyle = '#d79a66'; f.fillRect(x - B, top - 5 * k, B * 2, 1.4 * k);
      const D = [[-0.95, 0.44], [-0.45, 0.28], [-0.14, 0.28], [0.17, 0.28], [0.51, 0.44]];
      D.forEach(([u, v], i) => { const a = x + u * B, w = v * B; if (i % 4 === 0) paper(f, a + 5 * k, top + 6 * k, w - 10 * k, sill - top - 9 * k, { few: s < 70 }); else paper(f, a + 1.6 * k, top + 2 * k, w - 3.2 * k, fy - 13 * k - top - 2 * k, { ring: i === 2 ? 1 : i === 3 ? -1 : 0, few: s < 70 }); });
      f.fillStyle = grad(f, 0, sill, 0, fy, ['#c07f52', '#7b4336']); for (const u of [-0.95, 0.51]) f.fillRect(x + u * B, sill, 0.44 * B, 4 * k);
      for (const u of [-0.97, -0.48, 0.48, 0.97]) post(f, x + u * B, ey + 6 * k, 8 * k, fy - ey - 8 * k);
      f.fillStyle = 'rgba(40,20,50,.55)'; f.fillRect(x - B * 1.02, fy - 7 * k, B * 2.04, 8 * k); f.fillStyle = grad(f, 0, fy - 13 * k, 0, fy - 5 * k, ['#f3bd84', '#b87449']); f.fillRect(x - B * 1.05, fy - 13 * k, B * 2.1, 7 * k); f.fillStyle = 'rgba(255,240,200,.75)'; f.fillRect(x - B * 1.05, fy - 13 * k, B * 2.1, 1.4 * k);
      for (const u of [-0.96, -0.48, 0.48, 0.96]) { f.fillStyle = '#6d3b32'; f.fillRect(x + u * B - 2.5 * k, fy - 6 * k, 5 * k, 6 * k); }
      for (const u of [-0.12, 0.05]) { oval(f, x + u * B - 2 * k, fy + 5 * k, 3.6 * k, 1.9 * k, '#fffaf0'); oval(f, x + u * B + 5 * k, fy + 5 * k, 3.6 * k, 1.9 * k, '#ff8fa0'); }      // 섬돌 위의 고무신
      const E = roof(f, x, ey, s, s * 0.64, o.roof); rafters(f, x, s, E, o.gay);
      return ey;
    };

    const jeongja = (g, f, x, y, s) => {
      const k = s / 72, ey = y - 112 * k, fy = y - 24 * k, B = 52 * k;
      bloom(g, x, y - 60 * k, s * 1.8, '255,150,74', 0.66);
      f.fillStyle = grad(f, 0, ey, 0, fy, ['#5a2b3c', '#ffb867', '#ffd998']); f.fillRect(x - B, ey, B * 2, fy - ey);      // 안쪽의 따뜻한 불빛
      f.save(); f.beginPath(); f.rect(x - B, ey, B * 2, fy - ey); f.clip(); glow(f, x, y - 62 * k, 46 * k, '255,250,214', 0.95); f.restore();
      for (const u of [-0.2, 0.2]) { f.fillStyle = 'rgba(158,62,44,.75)'; f.fillRect(x + u * B - 2 * k, ey, 4 * k, fy - ey); } f.fillStyle = 'rgba(158,62,44,.6)'; f.fillRect(x - B, fy - 17 * k, B * 2, 2.6 * k); for (let i = -7; i <= 7; i++) f.fillRect(x + i * B / 7.5 - 0.7 * k, fy - 17 * k, 1.4 * k, 16 * k);
      granite(f, x - 60 * k, y - 13 * k, 120 * k, 13 * k, 5, 11); granite(f, x - 16 * k, y - 8 * k, 32 * k, 10 * k, 1, 3);
      f.fillStyle = grad(f, 0, fy, 0, y - 12 * k, ['#f0b07a', '#8d4d3a']); f.fillRect(x - 57 * k, fy, 114 * k, 12 * k);
      for (const u of [-0.42, 0.42]) post(f, x + u * B, ey, 6 * k, fy - ey, 1);
      for (const u of [-1, 1]) post(f, x + u * B, ey, 8 * k, fy - ey, 1);
      f.fillStyle = '#1f7d69'; f.fillRect(x - B * 1.06, fy - 20 * k, B * 0.74, 3.6 * k); f.fillRect(x + B * 0.32, fy - 20 * k, B * 0.74, 3.6 * k); f.fillStyle = '#74d9b4'; f.fillRect(x - B * 1.06, fy - 20 * k, B * 0.74, 1.2 * k); f.fillRect(x + B * 0.32, fy - 20 * k, B * 0.74, 1.2 * k);
      for (const c of [-1.04, 0.34]) { f.fillStyle = '#c8433c'; f.fillRect(x + c * B, fy - 13 * k, B * 0.7, 12 * k); f.fillStyle = '#f7d79a'; for (let i = 0; i < 3; i++) f.fillRect(x + (c + 0.05 + i * 0.22) * B, fy - 11 * k, 0.16 * B, 8 * k); f.fillStyle = '#23836d'; for (let i = 0; i < 3; i++) f.fillRect(x + (c + 0.08 + i * 0.22) * B, fy - 9.4 * k, 0.1 * B, 4.8 * k); for (let i = 0; i < 4; i++) { f.fillStyle = '#c8433c'; f.fillRect(x + (c + i * 0.22) * B, fy - 18 * k, 2 * k, 6 * k); } }
      const by = ey + 15 * k; f.fillStyle = grad(f, 0, by, 0, by + 11 * k, ['#3cb890', '#1c7a68']); f.fillRect(x - B * 1.05, by, B * 2.1, 11 * k);
      for (const u of [-1, -0.42, 0.42, 1]) for (const m of [-1, 1]) { if (Math.abs(u + m * 0.1) > 1.04) continue; [['#e2453f', 4.5], ['#fff4dc', 7.5], ['#3a6fd0', 9.5], ['#ffd06a', 13]].forEach(([c, d]) => { f.fillStyle = c; f.fillRect(x + u * B + m * d * k - 1.1 * k, by, 2.2 * k, 11 * k); }); }
      for (const u of [-0.71, 0, 0.71]) { for (let i = 0; i < 6; i++) disc(f, x + u * B + Math.cos(i / 6 * TAU) * 3 * k, by + 5.5 * k + Math.sin(i / 6 * TAU) * 3 * k, 1.7 * k, '#ff9c86'); disc(f, x + u * B, by + 5.5 * k, 1.8 * k, '#fff0c0'); }
      f.fillStyle = 'rgba(255,240,200,.7)'; f.fillRect(x - B * 1.05, by, B * 2.1, 1.2 * k);
      const E = roof(f, x, ey, s, s * 1.08, { hip: 1, lift: s * 0.2 }); rafters(f, x, s, E, 1);
      return ey;
    };

    const choroung = (g, f, x, y, s) => {
      bloom(g, x, y + s * 0.62, s * 1.25, '255,128,52', 0.7);
      const w = s * 0.36, t = y + s * 0.26, b = y + s * 1.04, m = lerp(t, b, 0.5);
      line(f, '#f7d38a', Math.max(1.8, s * 0.045), (q) => { q.moveTo(x, y); q.lineTo(x, t); });
      const p = new Path2D(); p.moveTo(x - w * 0.8, t); p.lineTo(x + w * 0.8, t); p.quadraticCurveTo(x + w * 1.22, m, x + w * 0.8, b); p.lineTo(x - w * 0.8, b); p.quadraticCurveTo(x - w * 1.22, m, x - w * 0.8, t); p.closePath();
      f.save(); f.clip(p);
      f.fillStyle = grad(f, 0, t, 0, m, ['#c92438', '#ff5548']); f.fillRect(x - w * 1.3, t, w * 2.6, m - t); f.fillStyle = grad(f, 0, m, 0, b, ['#3f8cf0', '#1c49a8']); f.fillRect(x - w * 1.3, m, w * 2.6, b - m);
      f.fillStyle = grad(f, x - w, 0, x + w, 0, ['rgba(20,8,50,.42)', [0.3, 'rgba(255,255,255,.12)'], [0.6, 'rgba(255,255,255,0)'], 'rgba(20,8,50,.38)']); f.fillRect(x - w * 1.3, t, w * 2.6, b - t);
      glow(f, x, m, w * 1.05, '255,246,190', 0.95);
      for (const u of [-0.4, 0.4]) line(f, 'rgba(255,220,150,.8)', s * 0.022, (q) => { q.moveTo(x + u * w * 0.8, t); q.quadraticCurveTo(x + u * w * 1.3, m, x + u * w * 0.8, b); });
      f.fillStyle = '#ffd884'; f.fillRect(x - w * 1.3, m - s * 0.022, w * 2.6, s * 0.044); f.restore();
      for (const [yy, e] of [[t, 0.98], [b, 0.98]]) { f.fillStyle = grad(f, x - w, 0, x + w, 0, ['#7a3b32', '#e9a85e', '#6b2f34']); f.fillRect(x - w * e, yy - s * 0.05, w * 2 * e, s * 0.1); f.fillStyle = 'rgba(255,244,205,.9)'; f.fillRect(x - w * e, yy - s * 0.05, w * 2 * e, s * 0.022); }
      disc(f, x, y + s * 0.13, s * 0.075, '#ffd884'); disc(f, x, y + s * 0.2, s * 0.05, '#e2453f');
      disc(f, x, b + s * 0.1, s * 0.055, '#ffd884'); f.fillStyle = grad(f, 0, b + s * 0.12, 0, b + s * 0.42, ['#ff6a55', '#c02640']); f.beginPath(); f.moveTo(x - s * 0.035, b + s * 0.12); f.lineTo(x + s * 0.035, b + s * 0.12); f.lineTo(x + s * 0.085, b + s * 0.42); f.lineTo(x - s * 0.085, b + s * 0.42); f.closePath(); f.fill();
    };
    const swag = (g, f, x0, y0, x1, y1, sag, at, s) => {
      const p = (t) => [lerp(x0, x1, t), lerp(y0, y1, t) + 4 * sag * t * (1 - t)], cv = (q) => { for (let i = 0; i <= 24; i++) { const a = p(i / 24); i ? q.lineTo(a[0], a[1]) : q.moveTo(a[0], a[1]); } };
      line(f, '#a83a3e', 3.4, cv); line(f, '#ffcf86', 1.5, cv); for (const t of at) { const a = p(t); choroung(g, f, a[0], a[1], s); }
    };

    const pad = (f, x, y, a, b, seed) => {
      const R = rnd(seed), row = (n, k, dy, c, hi, r) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, px = x + u * a * k, py = y - b * Math.sqrt(Math.max(0, 1 - u * u)) * dy + R() * 3, q = r * (0.85 + R() * 0.3);
        f.fillStyle = grad(f, 0, py - q, 0, py + q * 0.5, [hi, c]); f.beginPath(); f.arc(px, py, q, PI * 0.97, TAU + 0.09); f.quadraticCurveTo(px, py + q * 0.5, px - q, py + 1); f.fill();
        line(f, 'rgba(214,255,226,.34)', 1, (o) => { for (let j = 0; j < 7; j++) { const t = PI + (j + 0.5) / 7 * PI; o.moveTo(px + Math.cos(t) * q * 0.2, py + Math.sin(t) * q * 0.2); o.lineTo(px + Math.cos(t) * q * 0.9, py + Math.sin(t) * q * 0.9); } }); } };
      const r = a * 0.3; oval(f, x, y - b * 0.22, a * 0.98, b * 0.62, '#123f4e');
      row(5, 0.62, 1, '#1d6a63', '#6fcfa0', r); row(6, 0.84, 0.52, '#175a5c', '#4bb08d', r); row(6, 0.95, 0.06, '#124a55', '#35947f', r * 0.94);
    };
    const limb = (f, pts, w0, w1, c) => { const L = [], R2 = []; const n = 26, at = (t) => { const x = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), u = x - i, g4 = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))], [a, b, d, e] = [g4(i - 1), g4(i), g4(i + 1), g4(i + 2)], cr = (m) => 0.5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u * u + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u * u * u); return [cr(0), cr(1)]; };
      for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), q = at(Math.min(1, t + 0.02)), o = at(Math.max(0, t - 0.02)), dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, t) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R2.push([p[0] + dy / l * w, p[1] - dx / l * w]); }
      const x = pts.map((p) => p[0]); f.fillStyle = grad(f, Math.min(...x) - w0, 0, Math.max(...x) + w0, 0, c); f.beginPath(); L.concat(R2.reverse()).forEach((p, i) => (i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1]))); f.closePath(); f.fill(); return at; };
    const RED = ['#7a3140', '#c9694a', '#e79a63'];
    const bark = (f, at, w0, w1, n) => { for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n * 0.92), w = lerp(w0, w1, i / n); line(f, 'rgba(82,28,48,.5)', 1.6, (q) => { q.moveTo(p[0] - w * 0.34, p[1]); q.quadraticCurveTo(p[0], p[1] + w * 0.26, p[0] + w * 0.3, p[1] - w * 0.06); }); } };

    const gam = (f, x, y, r) => { f.fillStyle = (() => { const q = f.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.15); q.addColorStop(0, '#ffd27a'); q.addColorStop(0.4, '#ff9b3d'); q.addColorStop(1, '#d9502a'); return q; })(); f.beginPath(); f.ellipse(x, y, r * 1.08, r * 0.95, 0, 0, TAU); f.fill(); for (let i = 0; i < 4; i++) oval(f, x + Math.cos(i * PI / 2 + 0.5) * r * 0.32, y - r * 0.76 + Math.sin(i * PI / 2 + 0.5) * r * 0.12, r * 0.36, r * 0.15, '#4d7a45', (i % 2 ? -1 : 1) * 0.3); oval(f, x - r * 0.4, y - r * 0.3, r * 0.2, r * 0.13, 'rgba(255,255,240,.85)', -0.6); };
    const leaf = (f, x, y, r, t, c) => { f.save(); f.translate(x, y); f.rotate(t); f.fillStyle = c; f.beginPath(); f.moveTo(-r, 0); f.quadraticCurveTo(0, -r * 0.8, r, 0); f.quadraticCurveTo(0, r * 0.8, -r, 0); f.fill(); line(f, 'rgba(255,236,180,.6)', 1, (q) => { q.moveTo(-r * 0.8, 0); q.lineTo(r * 0.7, 0); }); f.restore(); };

    const wallTile = (f, x0, x1, y, h, seed) => {
      const R = rnd(seed); f.fillStyle = '#5e5f86'; f.fillRect(x0, y, x1 - x0, h);
      let yy = y + 2, k = 0; while (yy < y + h - 4) { const rh = Math.min(13 + R() * 4, y + h - yy); let x = x0 - (k++ % 2) * 12 + 2; while (x < x1) { const w = 17 + R() * 17, a = Math.max(x, x0 + 1), b = Math.min(x + w - 2, x1 - 1); if (b - a > 4) { f.fillStyle = grad(f, 0, yy, 0, yy + rh, [['#e2dbe4', '#c6cbe0', '#ddd0cd', '#cfd5e6'][Math.floor(R() * 4)], ['#9c99b8', '#8a93b6', '#a48f9d'][Math.floor(R() * 3)]]); f.beginPath(); const rr = Math.min(5, (b - a) / 2, (rh - 2) / 2), Y0 = yy, Y1 = yy + rh - 2; f.moveTo(a + rr, Y0); f.arcTo(b, Y0, b, Y1, rr); f.arcTo(b, Y1, a, Y1, rr); f.arcTo(a, Y1, a, Y0, rr); f.arcTo(a, Y0, b, Y0, rr); f.fill(); } x += w; } yy += rh; }
      f.fillStyle = 'rgba(26,18,60,.42)'; f.fillRect(x0, y, x1 - x0, 6);
      const n = Math.round((x1 - x0) / 11), c0 = x0 - 5, d = (x1 - x0 + 10) / n; f.fillStyle = grad(f, 0, y - 17, 0, y + 1, ['#7fa0cf', '#3a5689']); f.fillRect(c0, y - 15, x1 - x0 + 10, 15);
      for (let i = 0; i <= n; i++) { f.fillStyle = 'rgba(16,26,66,.55)'; f.fillRect(c0 + i * d - 1.4, y - 15, 5, 15); f.fillStyle = '#6a8bbf'; f.fillRect(c0 + i * d - 2.6, y - 15, 4.8, 15); f.fillStyle = '#bcd3f0'; f.fillRect(c0 + i * d - 2, y - 15, 1.6, 15); disc(f, c0 + i * d, y, 3.9, '#233766'); disc(f, c0 + i * d, y - 0.4, 2.9, '#8dadd9'); disc(f, c0 + i * d, y - 0.4, 1.2, '#eaf2ff'); }
      f.fillStyle = '#1d2f5e'; f.fillRect(c0 - 2, y - 22, x1 - x0 + 14, 9); f.fillStyle = '#eef1fb'; f.fillRect(c0 - 2, y - 21, x1 - x0 + 14, 3); f.fillStyle = '#6c8dc0'; f.fillRect(c0 - 2, y - 17, x1 - x0 + 14, 2.4);
    };
    const jar = (f, x, y, s, c) => {
      const C = [['#c8744a', '#8a412f', '#4d2130'], ['#a75a44', '#6f3431', '#3c1a2b'], ['#d9905c', '#9a5238', '#582a30']][c || 0], p = new Path2D();
      p.moveTo(x - s * 0.3, y); p.bezierCurveTo(x - s * 0.78, y - s * 0.34, x - s * 0.66, y - s * 0.98, x - s * 0.36, y - s * 1.06); p.lineTo(x + s * 0.36, y - s * 1.06); p.bezierCurveTo(x + s * 0.66, y - s * 0.98, x + s * 0.78, y - s * 0.34, x + s * 0.3, y); p.closePath();
      f.save(); f.fillStyle = grad(f, x - s * 0.6, 0, x + s * 0.62, 0, [C[1], [0.3, C[0]], C[1], C[2]]); f.fill(p); f.clip(p); line(f, 'rgba(255,220,170,.4)', s * 0.03, (q) => { for (const v of [0.66, 0.72]) { q.moveTo(x - s * 0.7, y - s * v); q.quadraticCurveTo(x, y - s * (v - 0.1), x + s * 0.7, y - s * v); } }); oval(f, x - s * 0.32, y - s * 0.66, s * 0.08, s * 0.22, 'rgba(255,244,220,.75)', 0.16); f.restore();
      oval(f, x, y - s * 1.06, s * 0.44, s * 0.1, C[2]); oval(f, x, y - s * 1.12, s * 0.46, s * 0.12, C[0]); oval(f, x, y - s * 1.15, s * 0.38, s * 0.08, C[1]); oval(f, x, y - s * 1.2, s * 0.11, s * 0.07, C[0]); oval(f, x - s * 0.2, y - s * 1.15, s * 0.12, s * 0.03, 'rgba(255,244,220,.7)');
    };
    const mum = (f, x, y, s, c) => { for (const [a, b, r] of [[-0.7, -0.1, 0.42], [0.7, -0.08, 0.4], [-0.3, -0.36, 0.46], [0.32, -0.34, 0.46], [0, -0.1, 0.5]]) { disc(f, x + a * s, y + b * s, r * s, '#1f5a5c'); disc(f, x + a * s - s * 0.05, y + b * s - s * 0.07, r * s * 0.82, '#2f8373'); }
      for (const [a, b, r, k] of [[-0.74, -0.24, 0.24, 0], [0.7, -0.24, 0.24, 1], [-0.34, -0.6, 0.27, 1], [0.3, -0.58, 0.28, 0], [0, -0.26, 0.27, 2], [-0.42, -0.04, 0.2, 2], [0.42, -0.02, 0.2, 1]]) { const X = x + a * s, Y = y + b * s, q = r * s; for (let i = 0; i < 9; i++) oval(f, X + Math.cos(i / 9 * TAU) * q * 0.56, Y + Math.sin(i / 9 * TAU) * q * 0.56, q * 0.46, q * 0.22, c[k % c.length], i / 9 * TAU); disc(f, X, Y, q * 0.34, '#ffb23f'); disc(f, X, Y - q * 0.08, q * 0.2, '#ffe48f'); } };
    const steps = (f, list) => { for (const [x, y, a, b] of list) { oval(f, x, y + b * 0.5, a * 1.04, b * 1.04, 'rgba(74,62,104,.5)'); oval(f, x, y, a, b, '#aeb6cf'); oval(f, x - a * 0.05, y - b * 0.16, a * 0.9, b * 0.76, '#dfe4f1'); } };
    const sotdae = (g, x, y, h, k) => { const c = '#27396e', X = x + k, Y = y - h; line(g, c, 3, (q) => { q.moveTo(x, y); q.lineTo(X, Y); }); g.fillStyle = c; g.beginPath(); g.moveTo(X - 15, Y - 7); g.quadraticCurveTo(X - 6, Y + 3, X + 5, Y - 1); g.quadraticCurveTo(X + 13, Y - 4, X + 12, Y - 13); g.lineTo(X + 21, Y - 14); g.quadraticCurveTo(X + 15, Y - 20, X + 9, Y - 17); g.quadraticCurveTo(X + 8, Y - 7, X - 1, Y - 7); g.quadraticCurveTo(X - 8, Y - 5, X - 15, Y - 7); g.fill(); line(g, 'rgba(255,226,180,.7)', 1.2, (q) => { q.moveTo(X - 13, Y - 7); q.quadraticCurveTo(X - 6, Y - 5, X, Y - 7.5); }); };
    const far = (g, x, y, s) => { bloom(g, x, y - s * 0.1, s * 1.7, '255,160,80', 0.7); g.fillStyle = '#7e5560'; g.fillRect(x - s * 0.66, y - s * 0.44, s * 1.32, s * 0.44); g.fillStyle = '#ffd985'; for (const u of [-0.48, -0.14, 0.2]) g.fillRect(x + u * s, y - s * 0.34, s * 0.26, s * 0.24); g.fillStyle = grad(g, 0, y - s, 0, y - s * 0.4, ['#7c9cca', '#2c4478']); g.beginPath(); g.moveTo(x - s * 0.55, y - s * 0.98); g.quadraticCurveTo(x, y - s * 0.9, x + s * 0.55, y - s * 0.98); g.quadraticCurveTo(x + s * 0.68, y - s * 0.62, x + s * 1.02, y - s * 0.52); g.quadraticCurveTo(x, y - s * 0.32, x - s * 1.02, y - s * 0.52); g.quadraticCurveTo(x - s * 0.68, y - s * 0.62, x - s * 0.55, y - s * 0.98); g.fill(); line(g, '#dfe8fa', Math.max(1.2, s * 0.06), (q) => { q.moveTo(x - s * 0.55, y - s * 0.98); q.quadraticCurveTo(x, y - s * 0.9, x + s * 0.55, y - s * 0.98); }); line(g, 'rgba(20,32,74,.4)', 1, (q) => { for (let i = -4; i <= 4; i++) { q.moveTo(x + i * s * 0.12, y - s * 0.92); q.lineTo(x + i * s * 0.2, y - s * 0.46); } }); };

    const lit = (f, list) => { f.save(); f.globalCompositeOperation = 'source-atop'; for (const [x, y, r, c, a] of list) glow(f, x, y, r, c, a); f.restore(); };

    return { look: {
      up: 0x0f2a5c, tint: 0xffffff, side: 0xeaf0ff, hemi: [0xfff6e6, 0x7f93c4], fill: 0xffe2ae, post: [0xc4413c, 0x2fa583], lip: 0x24488c, lipGlow: 0x0a1836, led: 0xffdc94, out: ['#2b5596', '#0b1738'], light: '#ffe2b01c',
      hillDark: '#3b5488', hillShade: '#10225488',
      fall: { n: 26, v: 0.6, size: 1.15, color: ['#ffd27a', '#fff0b4', '#ffab6b', '#ffe59a'], draw: (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, '#ffffff'); q.addColorStop(0.2, 'rgba(255,255,255,.95)'); q.addColorStop(0.42, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } },

      back(g, w, h, front = g, ridge = K.hill) {
        const f = front;
        fillAll(g, w, h, SKY); stars(g, w, 70, 23);
        moon(g, 296, 206, 104);
        ribbon(g, 214, 262, 70, '#fff6dc', 0.8); ribbon(g, 398, 168, 52, '#fff6dc', 0.62); ribbon(g, 120, 150, 58, '#bcd6ea', 0.4); ribbon(g, 440, 300, 60, '#fff0d2', 0.6);
        crane(g, 236, 168, 15, -0.3); crane(g, 268, 190, 11, -0.24); crane(g, 212, 196, 9, -0.3);
        mount(g, w, 400, [[60, 118, 120], [180, 84, 90], [300, 74, 90], [430, 128, 130], [530, 90, 90]], '#6fa2cc', '#a9c6d6', 7, '#3f74a6');
        mist(g, w, 398, 42, '255,214,172', 0.8);
        mount(g, w, 446, [[-10, 110, 110], [130, 62, 110], [270, 88, 100], [392, 58, 90], [510, 120, 110]], '#3f76ab', '#7f9dc0', 13, '#25548c');
        mist(g, w, 450, 36, '255,190,150', 0.7);
        mount(g, w, 500, [[40, 60, 130], [240, 64, 120], [350, 74, 80], [500, 56, 120]], '#28558a', '#41608f', 19, '#17386a');
        far(g, 330, 470, 21); far(g, 296, 486, 17); far(g, 494, 474, 20); far(g, 24, 486, 24);
        mist(g, w, 506, 30, '255,170,130', 0.45); ridge(g, '#2f7074', 524, 9, 1.4, 2.2, w, h);
        for (const e of [[312, 450, 72, -4], [334, 450, 96, 2]]) sotdae(g, ...e);

        let at = limb(f, [[46, 610], [66, 520], [38, 430], [62, 340], [104, 262], [98, 214]], 27, 9, RED); bark(f, at, 24, 9, 13);
        limb(f, [[54, 372], [90, 330], [142, 312]], 9, 5, RED); limb(f, [[44, 420], [30, 380], [36, 346]], 9, 5, RED);
        pad(f, 152, 312, 42, 26, 3); pad(f, 52, 344, 38, 24, 9); pad(f, 128, 254, 46, 28, 15); pad(f, 62, 254, 46, 28, 27); pad(f, 96, 206, 52, 34, 33);
        at = limb(f, [[486, 612], [480, 500], [488, 400], [472, 320], [480, 250], [462, 196], [470, 160]], 21, 4, ['#4b3654', '#7d5a63', '#a98078']); bark(f, at, 18, 6, 11);
        const TW = ['#4b3654', '#8a6568', '#a98078']; limb(f, [[474, 322], [440, 290], [402, 288], [380, 300]], 8, 3.6, TW); limb(f, [[480, 262], [446, 236], [414, 232]], 7, 3.6, TW); limb(f, [[466, 214], [438, 178], [404, 170]], 6, 3.4, TW);
        for (const e of [[382, 312, 10.5], [412, 300, 9.5], [440, 303, 10.5], [414, 246, 10.5], [444, 250, 9.5], [404, 184, 10], [430, 188, 9], [458, 192, 10.5], [470, 282, 9]]) gam(f, ...e);
        for (const e of [[424, 280, 9, 0.5, '#ff8a4a'], [452, 228, 9, -0.5, '#ffb04f'], [446, 172, 8, 0.7, '#ff8a4a'], [398, 226, 8, 0.2, '#ffc561'], [390, 282, 8, -0.4, '#ffb04f']]) leaf(f, ...e);

        const ey = giwa(g, f, 184, 566, 128, { roof: { light: 1 } });
        const e2 = jeongja(g, f, 400, 566, 72);
        for (const [x, y, s] of [[70, ey - 6, 34], [298, ey - 6, 34]]) choroung(g, f, x, y, s);
        choroung(g, f, 400, e2 + 26, 26);

        ridge(f, '#d8c3a4', 584, 5, 1.2, 0.6, w, h);
        f.save(); f.globalCompositeOperation = 'source-atop'; f.translate(184, 612); f.scale(1, 0.24); glow(f, 0, 0, 130, '255,190,104', 0.6); f.restore();
        steps(f, [[196, 592, 17, 4.6], [218, 604, 20, 5.6], [240, 619, 24, 6.8], [250, 638, 28, 8]]);
        wallTile(f, 23, 126, 584, 40, 3); wallTile(f, 330, 489, 584, 40, 6);
        for (const e of [[356, 636, 34, 0], [392, 640, 42, 1], [434, 638, 36, 2], [466, 642, 28, 0], [60, 640, 36, 2], [94, 642, 26, 1]]) jar(f, ...e);
        mum(f, 146, 616, 20, ['#fff6e4', '#ffd36a', '#ff9fb0']); mum(f, 312, 614, 19, ['#ffd36a', '#fff6e4', '#ff9f7a']);

        swag(g, f, 0, 40, 256, 26, 52, [0.21, 0.47, 0.74], 50); swag(g, f, 256, 26, 512, 40, 52, [0.27, 0.54, 0.8], 50);
      },

      wall(g, w, h, k, front = g, ridge = K.hill) {
        const f = front;
        fillAll(g, w, h, SKY); stars(g, w, 60, 41 + k);
        bloom(g, k < 0 ? w : k > 0 ? 0 : w / 2, 210, 320, '96,150,235', 0.55); if (!k) moon(g, w / 2, 190, 74);
        ribbon(g, w * 0.36, 150, 66, '#d5e5ee', 0.5); ribbon(g, w * 0.74, 236, 60, '#fff0d2', 0.6);
        mount(g, w, 420, [[40, 130, 130], [190, 92, 110], [340, 140, 130], [450, 80, 80]], '#6fa2cc', '#a9c6d6', 31 + k, '#3f74a6'); mist(g, w, 418, 44, '255,214,172', 0.8);
        mount(g, w, 476, [[0, 70, 120], [130, 96, 120], [290, 66, 100], [420, 104, 120]], '#3f76ab', '#7f9dc0', 37 + k, '#25548c'); mist(g, w, 484, 40, '255,190,150', 0.65);
        if (!k) { mount(g, w, 540, [[80, 60, 130], [300, 70, 160]], '#28558a', '#41608f', 43, '#17386a'); far(g, w * 0.3, 520, 26); far(g, w * 0.66, 528, 30); ridge(g, '#d8c3a4', h * 0.87, 6, 1.4, 1, w, h); return; }
        ridge(g, '#2f7074', 540, 10, 1.3, 1 + k, w, h);
        if (k < 0) {      // 등불 단 기와집과 소나무
          let at = limb(f, [[360, 612], [342, 500], [372, 400], [350, 300], [316, 214]], 34, 11, RED); bark(f, at, 30, 11, 13); limb(f, [[360, 360], [320, 318], [276, 304]], 11, 6, RED);
          pad(f, 262, 306, 48, 30, 3); pad(f, 362, 290, 44, 28, 9); pad(f, 276, 232, 52, 32, 15); pad(f, 330, 190, 60, 38, 33);
          const ey = giwa(g, f, 200, 596, 168, { roof: { light: 1 } }); choroung(g, f, 52, ey - 8, 48); choroung(g, f, 348, ey - 8, 48);
        } else {      // 감나무와 정자
          let at = limb(f, [[84, 616], [96, 500], [70, 390], [96, 290], [82, 200], [62, 168]], 32, 5, ['#4b3654', '#7d5a63', '#a98078']); bark(f, at, 28, 9, 12);
          const TW = ['#4b3654', '#8a6568', '#a98078']; limb(f, [[80, 372], [140, 318], [204, 320]], 11, 5, TW); limb(f, [[94, 280], [150, 232], [214, 236]], 10, 5, TW); limb(f, [[86, 220], [120, 166], [176, 158]], 8, 4.6, TW); gam(f, 58, 184, 13); leaf(f, 72, 160, 12, -0.7, '#ffb04f'); limb(f, [[84, 300], [56, 260], [44, 226]], 8, 4.6, TW);
          for (const e of [[206, 336, 14], [168, 334, 13], [132, 340, 14], [216, 254, 14], [176, 250, 13], [138, 258, 12], [178, 174, 14], [142, 178, 13], [44, 240, 13], [110, 188, 12]]) gam(f, ...e);
          for (const e of [[150, 304, 12, 0.5, '#ff8a4a'], [190, 226, 12, -0.4, '#ffb04f'], [152, 150, 11, 0.4, '#ff8a4a'], [60, 278, 11, 1, '#ffc561']]) leaf(f, ...e);
          const e2 = jeongja(g, f, 268, 596, 104); choroung(g, f, 268, e2 + 38, 38);
        }
        ridge(f, '#d8c3a4', 606, 5, 1.3, k, w, h);
        if (k < 0) { wallTile(f, 23, 150, 612, 40, 8); mum(f, 176, 642, 26, ['#fff6e4', '#ffd36a', '#ff9fb0']); steps(f, [[238, 622, 24, 6], [262, 640, 30, 8]]); } else { wallTile(f, 23, 180, 612, 40, 9); jar(f, 214, 646, 44, 1); jar(f, 258, 648, 36, 0); jar(f, 298, 648, 30, 2); }
      },

      floor(g, w) {
        g.fillStyle = '#b3c0da'; g.fillRect(0, 0, w, w); const R = rnd(47), n = 7, d = w / n, C = ['#dfe6f2', '#d3dded', '#e8e6ec', '#d9e6e8', '#e4e0e6'], P2 = [];
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P2.push([(i + (i % n ? (R() - 0.5) * 0.46 : 0)) * d, (j + (j % n ? (R() - 0.5) * 0.46 : 0)) * d]);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const q = [P2[j * (n + 1) + i], P2[j * (n + 1) + i + 1], P2[(j + 1) * (n + 1) + i + 1], P2[(j + 1) * (n + 1) + i]], cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4, z = q.map((p) => [lerp(cx, p[0], 0.945), lerp(cy, p[1], 0.945)]);
          const path = () => { g.beginPath(); for (let e = 0; e < 4; e++) { const a = z[e], b = z[(e + 1) % 4]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; e ? g.arcTo(a[0], a[1], m[0], m[1], 13) : g.moveTo(m[0] - (b[0] - a[0]) * 0.01, m[1]); if (!e) continue; } g.arcTo(z[0][0], z[0][1], (z[0][0] + z[1][0]) / 2, (z[0][1] + z[1][1]) / 2, 13); g.closePath(); };
          g.fillStyle = 'rgba(84,100,150,.3)'; g.save(); g.translate(1.5, 3); path(); g.fill(); g.restore(); g.fillStyle = grad(g, cx - d / 2, cy - d / 2, cx + d / 2, cy + d / 2, ['#f4f6fb', C[(i * 3 + j * 2) % 5], C[(i + j * 3) % 5]]); path(); g.fill();
          line(g, 'rgba(255,255,255,.75)', 1.6, (o) => { o.moveTo(z[3][0] + 9, z[3][1] - 12); o.lineTo(z[0][0] + 8, z[0][1] + 9); o.lineTo(z[1][0] - 12, z[1][1] + 6); });
        }
        for (let i = 0; i < 9; i++) { const x = R() * w, y = R() * w; leaf(g, x, y, 7, R() * 6, ['#ffbe6e', '#ff9a66', '#ffd98a'][i % 3]); }
      },

      raised(f, w, h, k) {
        if (k === 2) lit(f, [[290, 330, 210, '255,236,190', 0.22], [400, 520, 90, '255,190,110', 0.3], [184, 540, 130, '255,190,110', 0.22], [66, 500, 60, '255,170,96', 0.25]]);
        else if (k < 0) lit(f, [[400, 260, 240, '255,236,190', 0.26], [200, 560, 150, '255,190,110', 0.24]]);
        else if (k > 0) lit(f, [[20, 260, 240, '255,236,190', 0.24], [268, 540, 130, '255,190,110', 0.28]]);
        f.save(); f.globalCompositeOperation = 'source-atop'; f.fillStyle = grad(f, 0, 560, 0, h, ['rgba(38,58,116,0)', 'rgba(38,58,116,.34)']); f.fillRect(0, 560, w, h - 560); f.restore();
      },
    } };
  });
})();

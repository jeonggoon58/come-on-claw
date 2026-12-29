'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const TAU = Math.PI * 2, PER = 20;
  Object.assign(P.EN = P.EN || {}, { '단짝 · 크게 배치': 'Bestie · big size' });

  const grad = (g, x0, y0, x1, y1, list) => { const q = g.createLinearGradient(x0, y0, x1, y1); list.forEach((c, i) => q.addColorStop(Array.isArray(c) ? c[0] : i / (list.length - 1), Array.isArray(c) ? c[1] : c)); return q; };
  const fillAll = (g, w, h, list) => { g.fillStyle = grad(g, 0, 0, 0, h, list); g.fillRect(0, 0, w, h); };
  const glow = (g, x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); q.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const oval = (g, x, y, a, b, c, t) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t || 0, 0, TAU); g.fill(); };
  const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const line = (g, c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); f(g); g.stroke(); };
  const spark = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r); for (const [a, b, e, f] of [[1, -1, 1, 0], [1, 1, 0, 1], [-1, 1, -1, 0], [-1, -1, 0, -1]]) g.quadraticCurveTo(x + a * r * 0.12, y + b * r * 0.12, x + e * r, y + f * r); g.fill(); };
  const rnd = (seed) => { let a = seed; return () => { a = a * 16807 % 2147483647; return a / 2147483647; }; };
  const hill = (g, c, y, amp, k, ph, w, h) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / w * TAU * k + ph) * amp); g.lineTo(w, h); g.closePath(); g.fill(); };
  const cloud = (g, x, y, s, c, c2) => { for (const e of [[-1.5, 0.15, 0.62], [-0.75, -0.25, 0.85], [0.2, -0.45, 1.05], [1.1, -0.1, 0.8], [1.75, 0.2, 0.5], [0, 0.2, 1]]) disc(g, x + e[0] * s, y + e[1] * s + s * 0.12, e[2] * s, c2); for (const e of [[-1.5, 0.15, 0.62], [-0.75, -0.25, 0.85], [0.2, -0.45, 1.05], [1.1, -0.1, 0.8], [1.75, 0.2, 0.5]]) disc(g, x + e[0] * s, y + e[1] * s, e[2] * s * 0.96, c); };

  const pine = (g, x, y, s, snow) => { g.fillStyle = '#6a4a3c'; g.fillRect(x - s * 0.09, y - s * 0.2, s * 0.18, s * 0.24); for (let i = 0; i < 3; i++) { const t = y - s * (0.12 + i * 0.36), b = s * (0.52 - i * 0.12); poly(g, ['#1f6b6d', '#267a78', '#2f8b85'][i], [[x - b, t], [x, t - s * 0.62], [x + b, t]]); if (snow) { g.fillStyle = '#f2fbff'; g.beginPath(); g.moveTo(x - b * 0.62, t - s * 0.23); g.lineTo(x, t - s * 0.64); g.lineTo(x + b * 0.62, t - s * 0.23); g.quadraticCurveTo(x + b * 0.3, t - s * 0.3, x + b * 0.12, t - s * 0.18); g.quadraticCurveTo(x - b * 0.1, t - s * 0.32, x - b * 0.3, t - s * 0.19); g.closePath(); g.fill(); } } };
  const house = (g, x, y, s, wall, roof) => {
    glow(g, x, y - s * 0.4, s * 1.5, '255,214,140', 0.35);
    g.fillStyle = wall; g.fillRect(x - s * 0.5, y - s * 0.62, s, s * 0.62);
    g.fillStyle = roof; g.fillRect(x + s * 0.2, y - s * 1.2, s * 0.16, s * 0.4);
    poly(g, roof, [[x - s * 0.66, y - s * 0.58], [x, y - s * 1.22], [x + s * 0.66, y - s * 0.58]]);
    g.fillStyle = '#f7fdff'; g.beginPath(); g.moveTo(x - s * 0.72, y - s * 0.6); g.lineTo(x, y - s * 1.32); g.lineTo(x + s * 0.72, y - s * 0.6); g.quadraticCurveTo(x + s * 0.58, y - s * 0.5, x + s * 0.44, y - s * 0.7); g.quadraticCurveTo(x + s * 0.3, y - s * 0.72, x + s * 0.2, y - s * 0.92); g.quadraticCurveTo(x, y - s * 1.06, x - s * 0.2, y - s * 0.9); g.quadraticCurveTo(x - s * 0.34, y - s * 0.68, x - s * 0.5, y - s * 0.68); g.quadraticCurveTo(x - s * 0.6, y - s * 0.52, x - s * 0.72, y - s * 0.6); g.fill();
    g.fillStyle = '#ffd673'; for (const k of [-1, 1]) g.fillRect(x + k * s * 0.27 - s * 0.1, y - s * 0.47, s * 0.2, s * 0.2);
    g.fillStyle = '#8a4b3c'; g.fillRect(x - s * 0.09, y - s * 0.34, s * 0.18, s * 0.34); line(g, wall, s * 0.03, (q) => { for (const k of [-1, 1]) { q.moveTo(x + k * s * 0.27, y - s * 0.47); q.lineTo(x + k * s * 0.27, y - s * 0.27); } });
  };
  const flake = (g, x, y, r, c) => line(g, c, r * 0.16, (q) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r; q.moveTo(x, y); q.lineTo(ex, ey); for (const k of [-1, 1]) { q.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); q.lineTo(x + Math.cos(a) * r * 0.6 + Math.cos(a + k * 0.8) * r * 0.32, y + Math.sin(a) * r * 0.6 + Math.sin(a + k * 0.8) * r * 0.32); } } });
  const snowman = (g, x, y, s) => { disc(g, x, y - s * 0.42, s * 0.5, '#d9ecfa'); disc(g, x - s * 0.04, y - s * 0.45, s * 0.47, '#ffffff'); disc(g, x, y - s * 1.12, s * 0.36, '#ffffff'); g.fillStyle = '#f0567f'; g.fillRect(x - s * 0.36, y - s * 0.88, s * 0.72, s * 0.13); g.fillRect(x + s * 0.12, y - s * 0.84, s * 0.14, s * 0.4); disc(g, x - s * 0.13, y - s * 1.18, s * 0.045, '#33324e'); disc(g, x + s * 0.13, y - s * 1.18, s * 0.045, '#33324e'); poly(g, '#ff9a3d', [[x - s * 0.02, y - s * 1.12], [x + s * 0.3, y - s * 1.05], [x - s * 0.02, y - s * 1.02]]); g.fillStyle = '#33407c'; g.fillRect(x - s * 0.42, y - s * 1.46, s * 0.84, s * 0.09); g.fillRect(x - s * 0.27, y - s * 1.84, s * 0.54, s * 0.4); };
  const aurora = (g, y, c, a, ph) => { for (let i = 0; i < 26; i++) { const x = i * 21, t = y + Math.sin(i * 0.33 + ph) * 34; g.fillStyle = grad(g, 0, t - 20, 0, t + 130, ['rgba(' + c + ',0)', [0.2, 'rgba(' + c + ',' + a + ')'], 'rgba(' + c + ',0)']); g.fillRect(x, t - 20, 22, 150); } };

  const palm = (g, x, y, s, flip) => {
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
    line(g, '#a8713f', 0.115, (q) => { q.moveTo(0, 0); q.quadraticCurveTo(0.05, -0.6, 0.36, -1.15); }); line(g, '#c48e55', 0.045, (q) => { q.moveTo(-0.02, 0); q.quadraticCurveTo(0.03, -0.6, 0.34, -1.15); });
    for (const e of [[-0.72, 0.1, '#1f9a6c'], [-0.62, -0.32, '#2bb27c'], [-0.15, -0.52, '#24a372'], [0.42, -0.4, '#2bb27c'], [0.74, -0.02, '#1f9a6c'], [0.5, 0.36, '#24a372'], [-0.4, 0.42, '#24a372']]) { g.fillStyle = e[2]; g.beginPath(); g.moveTo(0.36, -1.15); g.quadraticCurveTo(0.36 + e[0] * 0.5, -1.15 + e[1] * 0.5 - 0.26, 0.36 + e[0], -1.15 + e[1]); g.quadraticCurveTo(0.36 + e[0] * 0.55, -1.15 + e[1] * 0.55 - 0.02, 0.36, -1.15); g.fill(); }
    disc(g, 0.3, -1.08, 0.075, '#8a5a30'); disc(g, 0.44, -1.06, 0.07, '#9c6838'); g.restore();
  };
  const wave = (g, y, c, amp, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 6) g.lineTo(x, y - Math.abs(Math.sin(x / 512 * Math.PI * k)) * amp); g.lineTo(512, 672); g.lineTo(0, 672); g.fill(); };
  const parasol = (g, x, y, s) => { line(g, '#fff6e8', s * 0.05, (q) => { q.moveTo(x, y); q.lineTo(x + s * 0.12, y - s * 1.1); }); const C = ['#ff6f91', '#fff6e8', '#ffcf4a', '#fff6e8', '#ff6f91']; for (let i = 0; i < 5; i++) { g.fillStyle = C[i]; g.beginPath(); g.moveTo(x + s * 0.13, y - s * 1.36); g.quadraticCurveTo(x - s * 0.62 + i * s * 0.28, y - s * 1.24, x - s * 0.6 + i * s * 0.29, y - s * 0.84); g.lineTo(x - s * 0.6 + (i + 1) * s * 0.29, y - s * 0.84); g.quadraticCurveTo(x - s * 0.62 + (i + 1) * s * 0.28, y - s * 1.24, x + s * 0.13, y - s * 1.36); g.fill(); } };
  const boat = (g, x, y, s) => { poly(g, '#fff9ee', [[x, y - s * 1.3], [x, y - s * 0.24], [x + s * 0.72, y - s * 0.24]]); poly(g, '#ff7f9f', [[x - s * 0.08, y - s * 1.05], [x - s * 0.08, y - s * 0.24], [x - s * 0.56, y - s * 0.24]]); poly(g, '#e35d63', [[x - s * 0.72, y - s * 0.16], [x + s * 0.8, y - s * 0.16], [x + s * 0.5, y + s * 0.14], [x - s * 0.48, y + s * 0.14]]); };

  const lolly = (g, x, y, s, a, b) => { line(g, '#fffaf0', s * 0.13, (q) => { q.moveTo(x, y); q.lineTo(x, y - s * 1.5); }); disc(g, x, y - s * 1.75, s * 0.62, b); for (let i = 0; i < 6; i++) { g.fillStyle = a; g.beginPath(); g.moveTo(x, y - s * 1.75); const t = i / 6 * TAU; g.quadraticCurveTo(x + Math.cos(t) * s * 0.5, y - s * 1.75 + Math.sin(t) * s * 0.5, x + Math.cos(t + 0.55) * s * 0.62, y - s * 1.75 + Math.sin(t + 0.55) * s * 0.62); g.arc(x, y - s * 1.75, s * 0.62, t + 0.55, t + 1.08); g.quadraticCurveTo(x + Math.cos(t + 0.5) * s * 0.42, y - s * 1.75 + Math.sin(t + 0.5) * s * 0.42, x, y - s * 1.75); g.fill(); } oval(g, x - s * 0.22, y - s * 2.02, s * 0.16, s * 0.09, 'rgba(255,255,255,.75)', -0.6); };
  const cane = (g, x, y, s, flip) => { const k = flip ? -1 : 1, f = (q) => { q.moveTo(x, y); q.lineTo(x, y - s * 1.2); q.arc(x + k * s * 0.32, y - s * 1.2, s * 0.32, flip ? 0 : Math.PI, flip ? Math.PI : 0, !!flip); }; line(g, '#ffffff', s * 0.22, f); g.setLineDash([s * 0.14, s * 0.2]); g.lineDashOffset = 0; g.strokeStyle = '#ff5d86'; g.lineWidth = s * 0.22; g.lineCap = 'butt'; g.beginPath(); f(g); g.stroke(); g.setLineDash([]); };
  const cake = (g, x, y, s) => {
    const tier = (yy, w, hh, body, ice) => { g.fillStyle = body; g.beginPath(); g.roundRect ? g.roundRect(x - w, yy - hh, w * 2, hh, s * 0.05) : g.rect(x - w, yy - hh, w * 2, hh); g.fill(); g.fillStyle = 'rgba(160,80,90,.13)'; g.fillRect(x + w * 0.5, yy - hh, w * 0.5, hh); g.fillStyle = ice; g.beginPath(); g.moveTo(x - w * 1.04, yy - hh * 1.06); g.lineTo(x + w * 1.04, yy - hh * 1.06); const n = 6; for (let i = 0; i < n; i++) { const a = x + w * 1.04 - i * w * 2.08 / n, b = a - w * 2.08 / n, d = yy - hh * (0.5 - (i % 2) * 0.18); g.bezierCurveTo(a, d, b, d, b, yy - hh * 0.8); } g.closePath(); g.fill(); };
    tier(y, s * 0.95, s * 0.6, '#ffe1b8', '#ff9cc0'); tier(y - s * 0.6, s * 0.68, s * 0.52, '#fff4de', '#9fe5d6'); tier(y - s * 1.12, s * 0.42, s * 0.44, '#ffd0de', '#fffaf2');
    disc(g, x, y - s * 1.72, s * 0.13, '#ef3e5c'); disc(g, x - s * 0.04, y - s * 1.76, s * 0.035, '#fff'); line(g, '#5da36a', s * 0.03, (q) => { q.moveTo(x, y - s * 1.84); q.quadraticCurveTo(x + s * 0.02, y - s * 2, x + s * 0.12, y - s * 2.06); });
    for (let i = 0; i < 5; i++) disc(g, x - s * 0.72 + i * s * 0.36, y - s * 0.13, s * 0.045, ['#ff72aa', '#7fdcc6', '#ffc72c'][i % 3]);
  };
  const donut = (g, x, y, r) => { g.lineWidth = r * 0.62; g.strokeStyle = '#e8b06d'; g.beginPath(); g.arc(x, y + r * 0.05, r * 0.68, 0, TAU); g.stroke(); g.lineWidth = r * 0.5; g.strokeStyle = '#ff8fbd'; g.beginPath(); g.arc(x, y, r * 0.68, 0, TAU); g.stroke(); const R = rnd(77), C = ['#fff', '#ffe27a', '#8fe6d8', '#a77bff']; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + R() * 0.2, d = r * (0.52 + R() * 0.32); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(R() * 3); g.fillStyle = C[i % 4]; g.fillRect(-r * 0.055, -r * 0.018, r * 0.11, r * 0.036); g.restore(); } };

  const planet = (g, x, y, r, a, b, ring) => { glow(g, x, y, r * 2, ring || '255,220,180', 0.22); if (ring) { g.save(); g.translate(x, y); g.rotate(-0.35); g.lineWidth = r * 0.16; g.strokeStyle = 'rgba(255,226,170,.85)'; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.46, 0, Math.PI, TAU); g.stroke(); g.restore(); } g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = grad(g, x - r, y - r, x + r, y + r, [a, b]); g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = 'rgba(255,255,255,.2)'; for (const k of [-0.5, 0.05, 0.5]) { g.beginPath(); g.ellipse(x, y + k * r, r * 1.2, r * 0.1, -0.25, 0, TAU); g.fill(); } g.fillStyle = 'rgba(20,8,60,.25)'; g.beginPath(); g.arc(x + r * 0.35, y + r * 0.3, r * 1.25, 0, TAU); g.arc(x - r * 0.18, y - r * 0.18, r * 1.2, 0, TAU, true); g.fill(); g.restore(); if (ring) { g.save(); g.translate(x, y); g.rotate(-0.35); g.lineWidth = r * 0.16; g.strokeStyle = 'rgba(255,238,200,.95)'; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * 0.46, 0, 0, Math.PI); g.stroke(); g.restore(); } };
  const rocket = (g, x, y, s, t) => { g.save(); g.translate(x, y); g.rotate(t); poly(g, '#ff9a3d', [[-s * 0.2, s * 0.62], [0, s * 1.25], [s * 0.2, s * 0.62]]); poly(g, '#ffe27a', [[-s * 0.1, s * 0.62], [0, s * 0.98], [s * 0.1, s * 0.62]]); for (const k of [-1, 1]) poly(g, '#f0497f', [[k * s * 0.26, s * 0.12], [k * s * 0.62, s * 0.66], [k * s * 0.2, s * 0.6]]); g.fillStyle = '#fff6ee'; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.5, -s * 0.3, s * 0.26, s * 0.62); g.lineTo(-s * 0.26, s * 0.62); g.quadraticCurveTo(-s * 0.5, -s * 0.3, 0, -s); g.fill(); g.fillStyle = '#f0497f'; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.27, -s * 0.66, s * 0.31, -s * 0.42); g.lineTo(-s * 0.31, -s * 0.42); g.quadraticCurveTo(-s * 0.27, -s * 0.66, 0, -s); g.fill(); disc(g, 0, -s * 0.08, s * 0.18, '#7fdcf5'); g.restore(); };
  const crater = (g, x, y, a, b, c1, c2) => { oval(g, x, y, a, b, c1); oval(g, x, y + b * 0.22, a * 0.84, b * 0.72, c2); };

  P.paintKit = { TAU, grad, fillAll, glow, disc, oval, poly, line, spark, rnd, cloud, hill, pine, house, lolly, planet };      // secret.js 의 바느질 방이 같이 쓴다
  const N = () => P.nook;
  const STAGES = [
    {
      name: '달빛 인형가게', short: '달빛', hue: '#7d61bd', piece: '#ffd64a',
      story: ['소원별이 깨졌다.', '조각 다섯 개는 날아가고,<br>인형은 기계 속에 숨었다.', '“여기야, 여기!<br>빨리 꺼내 줘!”'],
      end: ['첫 조각은<br>간판에 걸려 있었다.', '북쪽으로 갔다.<br>눈이 온다.'],
      rule: null, phys: {},
      look: {
        up: 0x352575, tint: 0xf2ecff, side: 0xd9cdf0, hemi: [0xfff8ee, 0x9a8ac8], fill: 0xffe4a6, post: [0xb18ad0, 0xf08db4], lip: 0xf5478c, lipGlow: 0x4a0a26, led: 0xe3cff5, out: ['#5b4b8a', '#211b38'], fall: 'dust',
        back(g, w, h, front = g) { const n = N(); n.sky(g, w, h); n.glow(g, 385, 190, 170, '255,214,190', 0.22); if (front === g) n.moon(g, 388, 190, 60, '#f7cfae', -0.5); for (const e of [[70, 95, 11], [165, 210, 13], [250, 80, 7], [330, 330, 9], [455, 330, 8], [450, 70, 9], [95, 330, 8], [225, 380, 6], [40, 230, 6]]) n.star(g, e[0], e[1], e[2], '#ffe9a8'); },
        wall(g, w, h, k, front = g) { const n = N(); n.sky(g, w, h); if (!k) { n.glow(g, w / 2, h * 0.3, 150, '255,214,190', 0.2); n.star(g, w * 0.3, h * 0.3, 12, '#ffe9a8'); n.star(g, w * 0.7, h * 0.2, 9, '#ffe9a8'); } else if (k < 0) n.shelf(front, 70, h * 0.36, 290, h * 0.56); else { n.win(front, 120, h * 0.2, 190, h * 0.36); n.dresser(front, 70, h * 0.76, 270, h * 0.2); } },
        floor(g, w) { g.fillStyle = '#dccdf2'; g.fillRect(0, 0, w, w); const R = rnd(5); for (let i = 0; i < 26; i++) spark(g, R() * w, R() * w, 7 + R() * 9, 'rgba(255,255,255,.6)'); },
      },
    },
    {
      name: '눈꽃 마을', short: '눈꽃', hue: '#4f9ad8', piece: '#8fe3ff',
      story: ['눈꽃 마을.<br>겨울 214일째.', '“저는 좋은데요.”', '바닥이 얼었다.<br>건드리면 미끄러진다.'],
      end: ['둘째 조각은<br>눈사람의 코였다.', '눈이 녹아 강이 되었다.<br>강은 바다로 흘렀다.'],
      rule: { name: '얼음 바닥', tip: '건드리면 미끄러진다' }, phys: { friction: 0.12, drag: 0.004 },
      look: {
        up: 0x1b3f7d, tint: 0xf6fbff, side: 0xe2eefb, hemi: [0xf4faff, 0x86a6d8], fill: 0xfff0d2, post: [0x8fb7e4, 0xbfe0f7], lip: 0x3f8fd6, lipGlow: 0x06264a, led: 0xd6f1ff, out: ['#4a78b8', '#142a56'], fall: 'snow',
        back(g, w, h, front = g, ridge = hill) {
          fillAll(g, w, h, ['#1b3f7d', '#3568b0', '#7fb6e6', [0.8, '#d3ecfa'], '#eef8ff']);
          aurora(g, 60, '130,255,214', 0.42, 0.4); aurora(g, 105, '190,150,255', 0.34, 2.2);
          glow(g, 118, 118, 95, '255,250,225', 0.5); disc(g, 118, 118, 36, '#fff8dd');
          const R = rnd(11); for (let i = 0; i < 30; i++) disc(g, R() * w, R() * 260, 0.8 + R() * 1.7, 'rgba(255,255,255,.9)');
          poly(g, '#7da6d6', [[-30, 520], [95, 290], [225, 520]]); poly(g, '#8fb6e2', [[130, 520], [290, 238], [452, 520]]); poly(g, '#7da6d6', [[350, 520], [470, 318], [590, 520]]);
          for (const p of [[95, 290, 0.8], [290, 238, 1], [470, 318, 0.75]]) { const s = p[2] * 74; poly(g, '#ffffff', [[p[0], p[1]], [p[0] - s * 0.62, p[1] + s * 1.1], [p[0] - s * 0.3, p[1] + s * 0.86], [p[0] - s * 0.05, p[1] + s * 1.15], [p[0] + s * 0.24, p[1] + s * 0.84], [p[0] + s * 0.62, p[1] + s * 1.1]]); }
          ridge(g, '#cfe6f7', 498, 16, 1.2, 0.5, w, h);
          for (const p of [[40, 520, 86], [88, 510, 62], [472, 520, 92], [424, 508, 60], [205, 500, 44]]) pine(front, p[0], p[1], p[2], true);
          house(front, 312, 540, 92, '#e9a37c', '#b4506d'); house(front, 150, 536, 66, '#f0c08c', '#5b7fc4');
          ridge(front, '#eef8ff', 538, 11, 1.6, 2, w, h); snowman(front, 236, 588, 46); ridge(front, '#ffffff', 600, 8, 1.1, 0, w, h);
          for (const f of [[210, 160, 15], [368, 120, 11], [62, 236, 10], [446, 210, 13], [300, 60, 9]]) flake(g, f[0], f[1], f[2], 'rgba(255,255,255,.9)');
        },
        wall(g, w, h, k, front = g, ridge = hill) { fillAll(g, w, h, ['#1b3f7d', '#3568b0', '#7fb6e6', [0.8, '#d3ecfa'], '#eef8ff']); aurora(g, 80, '130,255,214', 0.3, k + 1); ridge(g, '#b9d8f0', h * 0.72, 18, 1.1, k, w, h); for (const p of k < 0 ? [[90, 0.86, 170], [250, 0.84, 120], [360, 0.88, 190]] : k > 0 ? [[80, 0.88, 200], [330, 0.86, 150]] : [[60, 0.86, 150], [350, 0.86, 160]]) pine(front, p[0], h * p[1], p[2], true); if (k > 0) house(front, 215, h * 0.86, 120, '#f0c08c', '#b4506d'); ridge(front, '#ffffff', h * 0.87, 9, 1.4, 1, w, h); },
        floor(g, w) { g.fillStyle = grad(g, 0, 0, w, w, ['#e2f4ff', '#c9e8fb', '#e8f7ff']); g.fillRect(0, 0, w, w); const R = rnd(9); for (let i = 0; i < 9; i++) { let x = R() * w, y = R() * w; line(g, 'rgba(255,255,255,.95)', 2.4, (q) => { q.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 90; y += (R() - 0.5) * 90; q.lineTo(x, y); } }); } for (let i = 0; i < 12; i++) oval(g, R() * w, R() * w, 16 + R() * 34, 6 + R() * 12, 'rgba(255,255,255,.55)', R() * 3); for (let i = 0; i < 7; i++) flake(g, R() * w, R() * w, 12, 'rgba(150,205,240,.7)'); },
      },
    },
    {
      name: '파도 해변', short: '파도', hue: '#21b6c9', piece: '#7ff0c8',
      story: ['셋째 조각이 바다에 빠졌다.<br>파도가 멈추지 않는다.', '“파도? 내가 시켰는데.”', '바늘도 파도를 탄다.<br>빨라졌다 느려졌다 한다.'],
      end: ['조개가 셋째 조각을 물고 있었다.<br>간질이니까 뱉었다.', '모래밭을 한참 걸었다.<br>모래가 설탕으로 바뀌었다.'],
      rule: { name: '파도 바늘', tip: '바늘이 빨라졌다 느려졌다 한다' }, phys: {},
      look: {
        up: 0x36aeea, tint: 0xffffff, side: 0xf0fbff, hemi: [0xfffcf0, 0xa8b8c0], fill: 0xffe9b8, post: [0x8fd8e0, 0xffd98a], lip: 0x17a7ba, lipGlow: 0x033a42, led: 0xfff3c4, out: ['#5cc4d8', '#0f5a78'], fall: 'bubble',
        back(g, w, h, front = g, ridge = hill, foam = wave) {
          fillAll(g, w, h, ['#36aeea', '#7fd4f7', [0.6, '#d8f4ff'], [0.68, '#fff2cf'], '#fff2cf']);
          glow(g, 392, 128, 150, '255,246,190', 0.9); disc(g, 392, 128, 42, '#fff3b0'); disc(g, 392, 128, 35, '#ffe36a');
          cloud(g, 122, 150, 34, '#ffffff', '#cfeafa'); cloud(g, 300, 240, 23, '#ffffff', '#d5eefb'); cloud(g, 455, 288, 20, '#ffffff', '#d5eefb'); cloud(g, 38, 296, 18, '#ffffff', '#d5eefb');
          for (const p of [[215, 118, 13], [250, 98, 10], [180, 224, 9]]) line(g, '#ffffff', 3, (q) => { q.moveTo(p[0] - p[2], p[1] - p[2] * 0.4); q.quadraticCurveTo(p[0] - p[2] * 0.4, p[1] - p[2] * 0.7, p[0], p[1]); q.quadraticCurveTo(p[0] + p[2] * 0.4, p[1] - p[2] * 0.7, p[0] + p[2], p[1] - p[2] * 0.4); });
          g.fillStyle = grad(g, 0, 408, 0, 560, ['#1d9fc4', '#3cc4d2', '#8fe8dd']); g.fillRect(0, 408, w, 200);
          poly(g, '#5fb98c', [[-10, 410], [40, 376], [96, 384], [138, 410]]); poly(g, '#7acb9c', [[-10, 410], [20, 390], [70, 396], [100, 410]]);
          const R = rnd(21); for (let i = 0; i < 46; i++) { const y = 416 + R() * 110; g.fillStyle = 'rgba(255,255,255,' + (0.35 + R() * 0.5) + ')'; g.fillRect(R() * w, y, 6 + (y - 410) * 0.16 * R() * 2, 2); }
          boat(g, 262, 446, 34); foam(g, 552, 'rgba(255,255,255,.95)', 13, 7); foam(g, 558, '#bff3ea', 11, 7); foam(g, 580, '#fff6d8', 8, 5); foam(g, 586, '#ffe2a6', 7, 5);
          palm(front, 40, 606, 222); palm(front, 498, 610, 190, true); parasol(front, 372, 612, 84); disc(g, 150, 610, 16, '#ff7f9f'); line(g, '#fff', 4, (q) => { q.arc(150, 610, 8, 0, TAU); });
        },
        wall(g, w, h, k, front = g, ridge = hill) { fillAll(g, w, h, ['#36aeea', '#7fd4f7', [0.6, '#d8f4ff'], '#d8f4ff']); cloud(g, w * 0.4, h * 0.24, 34, '#fff', '#cfeafa'); cloud(g, w * 0.8, h * 0.4, 24, '#fff', '#cfeafa'); g.fillStyle = grad(g, 0, h * 0.6, 0, h * 0.84, ['#1d9fc4', '#8fe8dd']); g.fillRect(0, h * 0.6, w, h * 0.3); ridge(g, '#fff6d8', h * 0.83, 8, 1.6, k, w, h); ridge(g, '#ffe2a6', h * 0.845, 8, 1.6, k, w, h); if (k) { palm(front, k < 0 ? 90 : 320, h * 0.92, 300, k > 0); parasol(front, k < 0 ? 290 : 130, h * 0.93, 120); } },
        floor(g, w) { g.fillStyle = '#ffe6b4'; g.fillRect(0, 0, w, w); const R = rnd(31); for (let i = 0; i < 1500; i++) { g.fillStyle = R() < 0.5 ? 'rgba(214,160,90,.22)' : 'rgba(255,255,255,.5)'; g.fillRect(R() * w, R() * w, 2, 2); } for (let i = 0; i < 9; i++) { const y = i * w / 9 + 14; line(g, 'rgba(226,176,104,.35)', 4, (q) => { q.moveTo(0, y); for (let x = 0; x <= w; x += 16) q.lineTo(x, y + Math.sin(x / 38 + i) * 5); }); } const C = ['#ff9fb0', '#ffffff', '#ffc27a', '#a6e8df']; for (let i = 0; i < 11; i++) { const x = R() * w, y = R() * w, s = 8 + R() * 6, t = R() * 6; g.save(); g.translate(x, y); g.rotate(t); if (i % 3) { g.fillStyle = C[i % 4]; g.beginPath(); g.moveTo(0, s); g.quadraticCurveTo(-s * 1.4, 0, -s * 0.8, -s * 0.6); g.quadraticCurveTo(0, -s * 1.5, s * 0.8, -s * 0.6); g.quadraticCurveTo(s * 1.4, 0, 0, s); g.fill(); line(g, 'rgba(255,255,255,.7)', 1.4, (q) => { for (const k of [-0.5, 0, 0.5]) { q.moveTo(0, s * 0.8); q.lineTo(k * s, -s * 0.8); } }); } else { g.fillStyle = '#ff8f6b'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, q = k % 2 ? s * 0.5 : s * 1.2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); } g.restore(); } },
      },
    },
    {
      name: '달콤 과자 나라', short: '과자', hue: '#ff7fb2', piece: '#ff9cc8',
      story: ['반죽에 별 조각이 들어갔다.<br>온 나라가 젤리가 되었다.', '“바닥도 맛있어.”', '떨어진 인형이<br>튀어 오른다.'],
      end: ['케이크를 다 먹었더니<br>넷째 조각이 나왔다.', '마지막 조각은 하늘에 있다.<br>과자로 로켓을 만들었다.'],
      rule: { name: '젤리 바닥', tip: '떨어지면 튀어 오른다' }, phys: { bounce: 0.62 },
      look: {
        up: 0xff9fd0, tint: 0xffffff, side: 0xfff0f6, hemi: [0xfff9f4, 0xd8a6c4], fill: 0xfff0d0, post: [0x9fe0d2, 0xffb3cf], lip: 0xff6a9c, lipGlow: 0x4a0a26, led: 0xffffff, out: ['#ffb7d6', '#a0427c'], fall: 'sprinkle',
        back(g, w, h, front = g, ridge = hill) {
          fillAll(g, w, h, ['#ff9fd0', '#ffc4e2', '#ffe3ef', [0.8, '#fff4dc'], '#fff4dc']);
          ['#ff8fb4', '#ffc48a', '#fff0a0', '#a8ecd0', '#a8d4ff', '#cdb4ff'].forEach((c, i) => {
            const r = 236 - i * 13;
            line(g, c, 13, (q) => q.arc(256, 460, r, Math.PI, TAU));
            if (front !== g) {
              line(g, '#ffffff65', 3, (q) => q.arc(256, 460, r+3, Math.PI, TAU));
              line(g, '#80255322', 2, (q) => q.arc(256, 460, r-5, Math.PI, TAU));
            }
          });
          cloud(g, 96, 132, 36, '#ffffff', '#ffc9e0'); cloud(g, 400, 96, 30, '#fff3fb', '#e2c4ff'); cloud(g, 250, 210, 20, '#ffffff', '#c9f0e4'); cloud(g, 474, 238, 22, '#ffffff', '#ffc9e0');
          donut(g, 256, 90, 40);
          ridge(g, '#ffd0a8', 470, 26, 1.1, 0.6, w, h); ridge(g, '#ffb3cf', 505, 20, 1.5, 2.4, w, h); ridge(g, '#b9f0de', 535, 16, 1.2, 4, w, h);
          cake(front, 256, 572, 104); lolly(front, 74, 588, 60, '#ff72aa', '#ffffff'); lolly(front, 440, 590, 66, '#8f7bff', '#fff0b8'); lolly(front, 140, 590, 38, '#4fcbb0', '#ffffff'); cane(front, 388, 594, 66); cane(front, 28, 600, 58, true); cane(front, 492, 600, 52);
          ridge(front, '#fff9ef', 592, 8, 2.2, 0, w, h); const R = rnd(41), C = ['#ff72aa', '#7fdcc6', '#ffc72c', '#a77bff', '#5cc9e8']; for (let i = 0; i < 40; i++) { front.save(); front.translate(R() * w, 604 + R() * 60); front.rotate(R() * 3); front.fillStyle = C[i % 5]; front.fillRect(-6, -2, 12, 4); front.restore(); }
        },
        wall(g, w, h, k, front = g, ridge = hill) { fillAll(g, w, h, ['#ff9fd0', '#ffc4e2', '#ffe3ef', [0.8, '#fff4dc'], '#fff4dc']); cloud(g, w * 0.35, h * 0.2, 34, '#fff', '#ffc9e0'); cloud(g, w * 0.8, h * 0.34, 26, '#fff', '#c9f0e4'); ridge(g, '#ffb3cf', h * 0.72, 20, 1.3, k + 1, w, h); ridge(g, '#b9f0de', h * 0.79, 14, 1.2, k, w, h); if (k) { lolly(front, k < 0 ? 110 : 300, h * 0.9, 96, k < 0 ? '#ff72aa' : '#8f7bff', '#fff'); lolly(front, k < 0 ? 300 : 110, h * 0.92, 66, '#4fcbb0', '#fff4c8'); cane(front, 210, h * 0.92, 100, k > 0); } ridge(front, '#fff9ef', h * 0.89, 8, 2, 0, w, h); },
        floor(g, w) { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#ffd6e6' : '#fff3e2'; g.fillRect(i * s, j * s, s, s); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(i * s + s * 0.3, j * s + s * 0.26, s * 0.17, s * 0.08, -0.6, 0, TAU); g.fill(); } const R = rnd(43), C = ['#ff72aa', '#7fdcc6', '#ffc72c', '#a77bff']; for (let i = 0; i < 34; i++) { g.save(); g.translate(R() * w, R() * w); g.rotate(R() * 3); g.fillStyle = C[i % 4]; g.fillRect(-7, -2.500, 14, 5); g.restore(); } },
      },
    },
    {
      name: '별빛 우주', short: '우주', hue: '#5a48c8', piece: '#d9b8ff',
      story: ['과자 로켓이 도착했다.<br>절반은 누가 먹었다.', '“과자? 난 모르는데?”', '여기서는 인형이<br>천천히 떨어진다.'],
      end: ['마지막 조각을 끼웠다.<br>소원별에 불이 들어왔다.', '“소원?<br>네 방에서 살래.”', '방이 좀 좁아졌다.'],
      rule: { name: '약한 중력', tip: '천천히 떨어진다' }, phys: { gravity: 58 },
      look: {
        up: 0x0d0c36, tint: 0xf4f0ff, side: 0xe0d8ff, hemi: [0xf2eeff, 0x7a6cc8], fill: 0xffe0f0, post: [0x6a5cc0, 0x9f7ff0], lip: 0x6a45e0, lipGlow: 0x1c0a58, led: 0x9ff2ff, out: ['#3a2c86', '#0c0a2c'], fall: 'star',
        back(g, w, h, front = g, ridge = hill) {
          fillAll(g, w, h, ['#0d0c36', '#241a68', '#4a2c94', '#7a48b8']);
          glow(g, 130, 330, 210, '255,110,190', 0.42); glow(g, 400, 250, 190, '90,170,255', 0.42); glow(g, 270, 130, 150, '190,120,255', 0.36);
          const R = rnd(61); for (let i = 0; i < 130; i++) disc(g, R() * w, R() * 540, 0.6 + R() * 1.7, ['#ffffff', '#ffe9a8', '#bfe6ff'][i % 3]);
          for (const e of [[70, 90, 13], [210, 262, 10], [330, 60, 9], [470, 300, 12], [160, 420, 9], [300, 380, 7]]) spark(g, e[0], e[1], e[2], '#fff3c4');
          planet(front, 382, 160, 58, '#ffc48a', '#f0688f', '255,190,150'); planet(front, 96, 214, 30, '#a6f2e2', '#3f9ad8'); planet(front, 236, 84, 15, '#ffe9a8', '#e0a040'); planet(front, 452, 410, 22, '#d9b8ff', '#7d5ae0');
          rocket(front, 206, 344, 54, 0.6);
          line(g, 'rgba(255,255,255,.75)', 2.4, (q) => { q.moveTo(330, 296); q.lineTo(268, 322); }); spark(g, 333, 295, 8, '#fff');
          ridge(g, '#8d83c6', 548, 14, 1.3, 0.8, w, h); ridge(g, '#b3aade', 574, 9, 1.8, 2, w, h);
          for (const c of [[82, 612, 42, 12], [220, 600, 26, 8], [350, 622, 48, 13], [462, 602, 30, 9]]) crater(g, c[0], c[1], c[2], c[3], '#938ac8', '#a79dd8');
          line(g, '#e9e4ff', 4, (q) => { q.moveTo(424, 588); q.lineTo(424, 512); }); poly(g, '#ff72aa', [[426, 512], [474, 526], [426, 544]]); spark(g, 440, 527, 7, '#fff3c4');
        },
        wall(g, w, h, k, front = g, ridge = hill) { fillAll(g, w, h, ['#0d0c36', '#241a68', '#4a2c94', '#7a48b8']); glow(g, w * 0.4, h * 0.4, 200, '255,110,190', 0.35); glow(g, w * 0.8, h * 0.25, 160, '90,170,255', 0.35); const R = rnd(70 + k); for (let i = 0; i < 80; i++) disc(g, R() * w, R() * h * 0.8, 1 + R() * 2, '#fff'); if (k < 0) planet(front, 210, h * 0.32, 74, '#a6f2e2', '#3f7ad8'); else if (k > 0) { planet(front, 250, h * 0.28, 60, '#ffe0a0', '#e0709f', '255,190,150'); rocket(front, 150, h * 0.56, 80, -0.5); } ridge(g, '#b3aade', h * 0.85, 10, 1.5, k, w, h); crater(g, 130, h * 0.93, 70, 16, '#938ac8', '#a79dd8'); crater(g, 320, h * 0.92, 44, 11, '#938ac8', '#a79dd8'); },
        floor(g, w) { g.fillStyle = '#c4bce8'; g.fillRect(0, 0, w, w); const R = rnd(67); for (let i = 0; i < 700; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.3)' : 'rgba(110,98,170,.2)'; g.fillRect(R() * w, R() * w, 3, 3); } for (let i = 0; i < 15; i++) { const r = 12 + R() * 34, x = R() * w, y = R() * w; disc(g, x, y, r, 'rgba(122,110,184,.5)'); disc(g, x + r * 0.1, y + r * 0.12, r * 0.84, 'rgba(176,167,222,.95)'); } },
      },
    },
  ];
  if (P.FAR) for (const s of P.FAR.ST) { const make = P.FAR.art[s.n]; STAGES.push(Object.assign({}, s, { look: make ? make(P.paintKit).look : STAGES[0].look })); }
  P.TD(STAGES);
  if (P.MILESTONES) P.MILESTONES.splice(0, P.MILESTONES.length, ...P.MILESTONES.filter((m) => m.n === 1 || m.n === 5), { n: 10, label: () => P.T('단짝 · 크게 배치') });
  STAGES.forEach((s, i) => { s.n = i + 1; });

  const q = (k) => parseInt((new RegExp('[?&]' + k + '=(\\d+)').exec(location.search) || [])[1], 10);
  let st = q('round') ? Math.ceil(q('round') / PER) : q('stage');
  if (!st) { let n = 0; try { n = parseInt(localStorage.getItem('pocketCrane.round'), 10) || 0; } catch (e) { /* 처음부터 */ } st = Math.floor(n / PER) + 1; }
  P.STAGES = STAGES; P.PER = PER;
  P.stageOf = (n) => STAGES[(n || 1) - 1] || P.SECRET || STAGES[0];      // 99 = 비밀 바느질 방(secret.js)
  P.stageNow = Math.max(1, Math.min(st || 1, STAGES.length));
  P.theme = STAGES[P.stageNow - 1];
  const sign = document.querySelector('.ld-name'); if (sign) sign.textContent = P.theme.name;      // 불러오는 화면의 간판
  P.look = (key) => { const m = /^(.*?)(?:-\d)?(\*)?$/.exec(String(key)); return { id: m[1], st: 1, odd: !!m[2] }; };
  P.lookKey = (id, st, odd) => id + (odd ? '*' : '');
  P.lookName = (key) => { const o = P.look(key), t = P.TYPES.find((x) => x.id === o.id); return o.odd && P.ODD[o.id] ? P.ODD[o.id].name : t ? t.name : ''; };
  P.dexList = () => P.TYPES.slice().sort((a, b) => (a.home || 1) - (b.home || 1));
  P.dexNext = (i, dir) => { const L = P.dexList(), k = L.indexOf(P.TYPES[i]); return P.TYPES.indexOf(L[(k + dir + L.length) % L.length]); };
  P.danchu = (() => {
    let serial = 0;
    const holes = '<circle cx="9.3" cy="9.3" r="1.6"/><circle cx="14.7" cy="9.3" r="1.6"/><circle cx="9.3" cy="14.7" r="1.6"/><circle cx="14.7" cy="14.7" r="1.6"/>';
    return (on, cls) => {
      const svg = '<svg class="danchu' + (on ? '' : ' off') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">';
      if (!on) return svg +
        '<circle cx="12" cy="12" r="10" fill="#e5d9e6"/><circle cx="12" cy="12.9" r="9.1" fill="#f9f0ec"/>' +
        '<circle cx="12" cy="12" r="9.8" fill="none" stroke="#b69ac0" stroke-width="1.9" stroke-dasharray="3.7 3.14"/>' +
        '<g fill="#d3bfd6" transform="translate(2.4 2.4) scale(.8)">' + holes + '</g></svg>';
      const id = 'dc' + (++serial);
      return svg + '<defs>' +
        '<linearGradient id="' + id + 'r" x2=".23" y2="1"><stop stop-color="#ffe3ec"/><stop offset=".28" stop-color="#ff92b9"/><stop offset=".66" stop-color="#fa4c8c"/><stop offset="1" stop-color="#ce215f"/></linearGradient>' +
        '<linearGradient id="' + id + 'c" x2="0" y2="1"><stop stop-color="#ce2863"/><stop offset=".32" stop-color="#ff9abb"/><stop offset="1" stop-color="#ffdfdf"/></linearGradient></defs>' +
        '<circle cx="12" cy="12.6" r="11.1" fill="#992047"/><circle cx="12" cy="11.5" r="10.7" fill="url(#' + id + 'r)" stroke="#bc305e" stroke-width=".95"/>' +
        '<circle cx="12" cy="11.9" r="7.25" fill="url(#' + id + 'c)" stroke="#e33a76" stroke-width=".8"/>' +
        '<path d="M4.5 6.9A9 9 0 0 1 13 2.6M15.6 3.3l.6.3" fill="none" stroke="#fff9f4" stroke-width="1.45" stroke-linecap="round"/>' +
        '<path d="M6.2 17.3Q12 23.3 17.8 17.3" fill="none" stroke="#ffb4ce" stroke-width="1.1"/>' +
        '<g fill="#fff4e6" transform="translate(0 .7)">' + holes + '</g><g fill="#741d49">' + holes + '</g>' +
        '<path d="M10 10l4 4m0-4-4 4" fill="none" stroke="#fff4db" stroke-width="1.05" stroke-linecap="round"/></svg>';
    };
  })();
  P.heart = (on) => '<svg class="hrt' + (on ? '' : ' off') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15.500 2.500 12 2.500 8.600 2.500 5.800 4.700 3.800 7.200 3.800c2 0 3.700 1.100 4.800 3 1.100-1.900 2.800-3 4.800-3 2.500 0 4.700 2 4.700 4.800 0 3.400-2.500 6.900-9.500 11.900z" ' + (on ? 'fill="#ff789d" stroke="#c23e6b" stroke-width="1.400"' : 'fill="#f6efea" stroke="#bda8c8" stroke-width="1.800" stroke-dasharray="3.600 2.700"') + '/></svg>';
  P.roundName = (i) => (Math.floor(i / PER) + 1) + '-' + (i % PER + 1);

  const BASE = { gravity: P.CFG.gravity, friction: P.CFG.friction, bounce: 0, drag: 0 };
  P.useStage = (n) => Object.assign(P.CFG, BASE, (STAGES[n - 1] || STAGES[0]).phys);

  const art = {};
  P.stageArt = function (n, w, h, y) {
    const key = [n, w, h, y].join();
    if (art[key]) return art[key];
    const c = document.createElement('canvas'), k = w / 512; c.width = w; c.height = h;
    const g = c.getContext('2d'); g.scale(k, k); g.translate(0, -(y || 0));
    P.stageOf(n).look.back(g, 512, 672);
    return (art[key] = c.toDataURL('image/jpeg', 0.86));
  };
  const PT = (r, a) => [24 + Math.cos(a) * r, 25 + Math.sin(a) * r].map((v) => v.toFixed(1)).join(' ');
  P.starPieces = (got, cls) => {
    if (got > 5) {      // 6~10스테이지(5.5 = 아직 한 빛깔도 없는 무지개): 별을 다 고친 뒤에는 무지개의 다섯 빛깔을 모은다. 안쪽에서 바깥쪽으로 하나씩 켜진다
      const at = (r) => 'M' + (24 - r) + ' 36A' + r + ' ' + r + ' 0 0 1 ' + (24 + r) + ' 36', puff = (x) => '<path d="M' + (x - 7) + ' 40a4 4 0 0 1 1-7.800a5 5 0 0 1 9.500-1a4.200 4.200 0 0 1 3.500 8.800z" fill="#fff" stroke="#d9c8f2" stroke-width="1.2" stroke-linejoin="round"/>';
      let h = '<svg class="' + (cls || 'wish') + '" viewBox="0 0 48 48" aria-label="' + P.T('무지개 빛깔 {n}개', { n: Math.floor(got) - 5 }) + '">';
      for (let k = 0; k < 5; k++) h += '<path d="' + at(8 + k * 3.2) + '" fill="none" stroke="' + (k < Math.floor(got) - 5 && STAGES[5 + k] ? STAGES[5 + k].piece : 'rgba(120,96,170,.2)') + '" stroke-width="3.3"/>';
      return h + puff(9) + puff(38) + '</svg>';
    }
    let h = '<svg class="' + (cls || 'wish') + '" viewBox="0 0 48 48" aria-label="' + P.T('별 조각 {n}개', { n: got }) + '">';
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k / 5 * TAU, b = a - Math.PI / 5, c = a + Math.PI / 5; h += '<path d="M24 25L' + PT(9.5, b) + 'L' + PT(21, a) + 'L' + PT(9.5, c) + 'Z" fill="' + (k < got ? STAGES[k].piece : 'rgba(120,96,170,.22)') + '" stroke="' + (k < got ? '#fff6e0' : 'rgba(120,96,170,.45)') + '" stroke-width="1.5" stroke-linejoin="round"/>'; }
    return h + '</svg>';
  };

  P.pieceText = (n) => n > 5 ? P.T('무지개 빛깔 {n}/5', { n: n - 5 }) : P.T('별 조각 {n}/5', { n });

  const FALL = {
    dust: { n: 16, v: 0.7, size: 1.1, draw: (g) => spark(g, 32, 32, 26, '#fff0b8') },
    snow: { n: 46, v: -3.4, size: 0.95, draw: (g) => { const q2 = g.createRadialGradient(32, 32, 4, 32, 32, 28); q2.addColorStop(0, '#fff'); q2.addColorStop(0.55, 'rgba(255,255,255,.95)'); q2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q2; g.fillRect(0, 0, 64, 64); } },
    bubble: { n: 18, v: 2.2, size: 1.7, draw: (g) => { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(32, 32, 25, 0, TAU); g.fill(); line(g, 'rgba(255,255,255,.95)', 4, (o) => o.arc(32, 32, 25, 0, TAU)); disc(g, 23, 22, 5, '#fff'); } },
    sprinkle: { n: 30, v: -2.2, size: 1.2, color: ['#ff72aa', '#5cd6b8', '#ffc72c', '#a77bff', '#5cc9e8'], draw: (g) => { line(g, '#fff', 13, (o) => { o.moveTo(18, 40); o.lineTo(46, 24); }); } },
    star: { n: 34, v: 0.5, size: 1.3, draw: (g) => spark(g, 32, 32, 28, '#ffffff') },
  };
  P.themeFall = function (G) {
    const F = typeof P.theme.look.fall === 'object' ? P.theme.look.fall : FALL[P.theme.look.fall]; if (!F) return;      // 새 스테이지는 { n, v, size, color, draw } 를 바로 준다
    const { THREE, scene } = G, XW = G.XW - 0.8, ZW = G.ZW - 0.8, H = 40, c = document.createElement('canvas'); c.width = c.height = 64; F.draw(c.getContext('2d'));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(F.n * 3), col = new Float32Array(F.n * 3).fill(1), R = rnd(97), C = new THREE.Color();
    for (let i = 0; i < F.n; i++) { pos[i * 3] = (R() * 2 - 1) * XW; pos[i * 3 + 1] = R() * H; pos[i * 3 + 2] = (R() * 2 - 1) * ZW; if (F.color) C.set(F.color[i % F.color.length]).toArray(col, i * 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: F.size, transparent: true, opacity: 0.85, depthWrite: false, vertexColors: true }));
    pts.frustumCulled = false; scene.add(pts);
    const sync = G.syncScene; let last = 0;
    G.syncScene = function (a) {
      sync(a);
      const t = performance.now() / 1000, dt = Math.min(t - last, 0.1); last = t;
      for (let i = 0; i < F.n; i++) { let y = pos[i * 3 + 1] + F.v * (0.6 + (i % 7) * 0.13) * dt; if (y < 0.4) y = H; else if (y > H) y = 0.4; pos[i * 3 + 1] = y; pos[i * 3] += Math.sin(t * 0.8 + i * 1.7) * 0.5 * dt; }
      geo.attributes.position.needsUpdate = true;
    };
  };
})();

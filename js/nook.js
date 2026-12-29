'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const TAU = Math.PI * 2;
  const box = (g, x, y, w, h, r, c) => {
    g.fillStyle = c; g.beginPath();
    r = Math.min(r, w / 2, h / 2);
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath(); g.fill();
  };
  const glow = (g, x, y, r, rgb, a) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); q.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  function star(g, x, y, r, c) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r);
    g.quadraticCurveTo(x + r * 0.12, y - r * 0.12, x + r, y); g.quadraticCurveTo(x + r * 0.12, y + r * 0.12, x, y + r);
    g.quadraticCurveTo(x - r * 0.12, y + r * 0.12, x - r, y); g.quadraticCurveTo(x - r * 0.12, y - r * 0.12, x, y - r); g.fill();
  }
  function moon(g, x, y, r, c, turn) {
    g.save(); g.translate(x, y); g.rotate(turn || 0); g.fillStyle = c; g.beginPath();
    const a = 0.72, ex = Math.cos(a) * r, ey = Math.sin(a) * r, cx = r * 0.46, q = Math.hypot(ex - cx, ey), b = Math.atan2(ey, ex - cx);
    g.arc(0, 0, r, a, TAU - a); g.arc(cx, 0, q, -b, b, true); g.closePath(); g.fill(); g.restore();
  }
  function sky(g, w, h) {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#38277c'); q.addColorStop(0.45, '#5a429f'); q.addColorStop(0.8, '#7d61bd'); q.addColorStop(1, '#a488d6');
    g.fillStyle = q; g.fillRect(0, 0, w, h);
  }
  function shelf(g, x, y, w, h) {
    box(g, x, y, w, h, 6, '#7d4f9f'); box(g, x + w * 0.05, y + h * 0.05, w * 0.82, h * 0.93, 4, '#5b3c8f');
    const rows = 3;
    for (let i = 1; i <= rows; i++) box(g, x - w * 0.02, y + h * i / rows - h * 0.035, w * 1.04, h * 0.045, 3, '#b0719f');
    box(g, x - w * 0.04, y - h * 0.03, w * 1.1, h * 0.06, 4, '#b0719f');
    box(g, x + w * 0.86, y, w * 0.14, h, 4, '#a0659c');
    const r1 = y + h / 3, r2 = y + h * 2 / 3, u = w / 10;
    glow(g, x + u * 4, r1 - h * 0.2, w * 0.4, '255,214,110', 0.6); star(g, x + u * 4, r1 - h * 0.2, u * 0.8, '#ffd76a');
    box(g, x + u * 1.6, r2 - h * 0.19, u * 5, h * 0.155, 3, '#d9a441'); g.fillStyle = '#e2558f'; g.beginPath(); g.moveTo(x + u * 0.8, r2 - h * 0.18); g.lineTo(x + u * 4.1, r2 - h * 0.29); g.lineTo(x + u * 7.4, r2 - h * 0.18); g.fill();
    g.fillStyle = '#7a4a2c'; g.beginPath(); g.arc(x + u * 4.1, r2 - h * 0.115, u * 0.9, 0, TAU); g.fill();
    [['#c76a9c', 1, 0.22], ['#8f7bd0', 2.35, 0.24], ['#57b3ab', 3.7, 0.25], ['#6fa6c9', 5, 0.21], ['#e0b04d', 6.3, 0.2]].forEach((b) => box(g, x + u * b[1], y + h - h * b[2] - h * 0.035, u * 1.2, h * b[2], 2, b[0]));
  }
  function win(g, x, y, w, h) {
    glow(g, x + w / 2, y + h / 2, w * 0.9, '190,130,220', 0.35);
    box(g, x, y, w, h, 5, '#b57cae');
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#2b2272'); q.addColorStop(1, '#6a4aa6');
    g.fillStyle = q; g.fillRect(x + w * 0.07, y + h * 0.05, w * 0.86, h * 0.9);
    for (const s of [[0.3, 0.2], [0.7, 0.14], [0.6, 0.38], [0.22, 0.45]]) star(g, x + w * s[0], y + h * s[1], w * 0.045, '#ffe08a');
    for (let i = 0; i < 6; i++) {
      const t = y + h * (0.7 + (i % 3) * 0.06), a = x + w * (0.07 + i * 0.143);
      g.fillStyle = '#352a70'; g.fillRect(a, t, w * 0.143, y + h * 0.95 - t); g.beginPath(); g.moveTo(a - 1, t); g.lineTo(a + w * 0.07, t - h * 0.06); g.lineTo(a + w * 0.145, t); g.fill();
      if (i % 2) { g.fillStyle = '#ffc861'; g.fillRect(a + w * 0.05, t + h * 0.05, w * 0.03, h * 0.035); }
    }
    g.fillStyle = '#b57cae'; g.fillRect(x + w * 0.47, y, w * 0.06, h); g.fillRect(x, y + h * 0.5, w, h * 0.045);
    box(g, x - w * 0.42, y - h * 0.06, w * 1.6, h * 0.055, 4, '#c98ab0');
    for (const k of [0, 1]) {                       // 커튼
      const c = g.createLinearGradient(k ? x + w * 0.75 : x - w * 0.32, 0, k ? x + w * 1.1 : x + w * 0.1, 0);
      c.addColorStop(0, '#e0578f'); c.addColorStop(0.35, '#b93f7d'); c.addColorStop(0.7, '#e76a9c'); c.addColorStop(1, '#b03a76');
      g.fillStyle = c; g.beginPath();
      const a = k ? x + w * 1.12 : x - w * 0.34, b = k ? x + w * 0.72 : x + w * 0.1, m = k ? x + w * 0.95 : x - w * 0.16;
      g.moveTo(a, y); g.lineTo(b, y); g.quadraticCurveTo(b, y + h * 0.45, m, y + h * 0.66); g.quadraticCurveTo(b, y + h * 0.85, (b + m) / 2, y + h * 1.12); g.lineTo(a, y + h * 1.12); g.closePath(); g.fill();
      box(g, Math.min(a, m) - 1, y + h * 0.62, Math.abs(a - m) + 3, h * 0.05, 3, '#f0b64a');
    }
  }
  function dresser(g, x, y, w, h) {
    box(g, x, y, w, h, 5, '#4f9aa6'); box(g, x - w * 0.04, y - h * 0.09, w * 1.08, h * 0.11, 4, '#d9b6d6');
    for (let i = 0; i < 2; i++) { box(g, x + w * 0.07, y + h * (0.1 + i * 0.44), w * 0.86, h * 0.36, 4, '#66b4b6'); g.fillStyle = '#f5c451'; g.beginPath(); g.arc(x + w * 0.5, y + h * (0.28 + i * 0.44), w * 0.045, 0, TAU); g.fill(); }
    glow(g, x + w * 0.36, y - h * 0.42, w * 0.55, '255,220,120', 0.75); moon(g, x + w * 0.34, y - h * 0.42, w * 0.18, '#ffe488', -0.5);
    box(g, x + w * 0.68, y - h * 0.3, w * 0.17, h * 0.22, 3, '#69a7c4');
  }
  function soft(w, h, draw, k) {
    const mk = (a, b) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(a)); c.height = Math.max(2, Math.round(b)); return c; };
    const s = mk(w / k, h / k), m = mk(w / Math.sqrt(k), h / Math.sqrt(k)), o = mk(w, h);
    const a = s.getContext('2d'); a.scale(s.width / w, s.height / h); draw(a, w, h);
    for (const [from, to] of [[s, m], [m, o]]) { const g = to.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, to.width, to.height); }
    return o;
  }
  P.nook = { box, glow, star, moon, sky, shelf, win, dresser, soft };
})();

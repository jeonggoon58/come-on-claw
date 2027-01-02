'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const T = P.T, W = 1080, IN = 40, PH = 1180, H = PH + IN + 190, w = W - IN * 2;
  const round = (q, x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
  const font = () => getComputedStyle(document.body).fontFamily;
  function card(paint, name, sub) {
    const c = document.createElement('canvas'), q = c.getContext('2d');
    c.width = W; c.height = H;
    const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffe6cd'); q.fillStyle = g; q.fillRect(0, 0, W, H);
    q.save(); round(q, IN, IN, w, PH, 36); q.clip(); paint(q); q.restore();
    round(q, IN, IN, w, PH, 36); q.strokeStyle = '#f0397f'; q.lineWidth = 8; q.stroke();
    q.textBaseline = 'middle'; q.textAlign = 'left';
    const y = PH + IN + 72, text = (t, size, yy, color, max) => { q.fillStyle = color; q.font = '400 ' + size + 'px ' + font(); while (size > 26 && q.measureText(t).width > max) q.font = '400 ' + (size -= 2) + 'px ' + font(); q.fillText(t, IN + 16, yy); };
    text(name, 62, y, '#4a2f7d', 590); text(sub, 38, y + 62, '#a0588a', 590);
    if (P.logo) {
      const en = P.lang !== 'ko', z = P.logo.size(en), rows = P.logo.bake(en, 1), a = Math.min(330 / z[0], 160 / z[1]);
      for (const b of rows) q.drawImage(b.c, W - IN - (z[0] - b.x) * a, PH + IN + 14 + b.y * a, b.w * a, b.h * a);
    }
    return c;
  }
  P.roomPhoto = (R, room, who) => card((q) => {
    const v = R.canvas, ins = P.roomInset ? P.roomInset() : { t: 0, b: 0 }, k = v.height / Math.max(1, v.clientHeight), top = ins.t * k, vh = v.height - (ins.t + ins.b) * k, want = w / PH;
    let sw = v.width, sh = sw / want; if (sh > vh) { sh = Math.min(v.height, vh * 1.12); sw = Math.min(v.width, sh * want); }
    const sx = (v.width - sw) / 2, sy = Math.max(0, Math.min(v.height - sh, top + (vh - sh) / 2));
    if (P.roomLiveNow) P.roomLiveNow.cheese(); R.renderer.render(R.scene, R.camera);      // 그린 바로 그 순간에만 캔버스를 베낄 수 있다
    q.imageSmoothingQuality = 'high'; const s = Math.max(w / sw, PH / sh); q.drawImage(v, sx, sy, sw, sh, IN + (w - sw * s) / 2, IN + (PH - sh * s) / 2, sw * s, sh * s);
  }, who ? T('{name}의 방', { name: who }) : T('내 방'), room);

  function lines(q, t, max) {
    if (q.measureText(t).width <= max) return [t];
    const W = /\s/.test(t) ? t.split(/(?<=\s)/) : Array.from(t); let best = null;
    for (let i = 1; i < W.length; i++) { const a = W.slice(0, i).join('').trim(), b = W.slice(i).join('').trim(), m = Math.max(q.measureText(a).width, q.measureText(b).width); if (!best || m < best[0]) best = [m, a, b]; }
    return best ? [best[1], best[2]] : [t];
  }
  P.dollPhoto = (o) => card((q) => {
    const cx = W / 2, k = w / 512, foot = IN + 1010;
    q.save(); q.translate(IN, IN); q.scale(k, k); q.translate(0, -40); o.back(q, 512, 672); q.restore();
    let g = q.createLinearGradient(0, IN, 0, IN + PH); g.addColorStop(0, 'rgba(46,26,104,.1)'); g.addColorStop(0.6, 'rgba(46,26,104,0)'); g.addColorStop(1, 'rgba(46,26,104,.5)'); q.fillStyle = g; q.fillRect(IN, IN, w, PH);
    g = q.createRadialGradient(cx, foot - 330, 60, cx, foot - 330, 560); g.addColorStop(0, 'rgba(255,248,226,.95)'); g.addColorStop(0.45, 'rgba(255,238,206,.55)'); g.addColorStop(1, 'rgba(255,238,206,0)'); q.fillStyle = g; q.fillRect(IN, IN, w, PH);
    const C = ['#ff5f9e', '#ffc72c', '#7fdcc6', '#b79bf0', '#fff3e0'];
    for (let i = 1; i < 34; i++) { const x = IN + 30 + (i * 367) % (w - 60), y = IN + 40 + (i * 521) % 1060; if (Math.abs(x - cx) < 340 && y > 300) continue; q.save(); q.translate(x, y); q.rotate(i * 1.7); q.fillStyle = C[i % 5]; round(q, -11, -16, 22, 32, 6); q.fill(); q.restore(); }
    const disc = (y, rx, ry, c) => { q.fillStyle = c; q.beginPath(); q.ellipse(cx, y, rx, ry, 0, 0, 7); q.fill(); };
    disc(foot + 52, 400, 74, 'rgba(40,16,80,.28)'); disc(foot + 26, 384, 76, '#d83a78'); disc(foot, 384, 76, '#ff8ab8'); disc(foot - 5, 340, 60, '#ffd3e4');
    disc(foot - 4, 230, 34, 'rgba(120,30,80,.26)');
    const b = bounds(o.pic), s = Math.min(760 / (b.y1 - b.y0), 800 / (b.x1 - b.x0));
    q.imageSmoothingQuality = 'high'; q.drawImage(o.pic, cx - (b.x0 + b.x1) / 2 * s, foot + 14 - b.y1 * s, o.pic.width * s, o.pic.height * s);
    if (!o.say) return;
    const head = foot + 14 - (b.y1 - b.y0) * s; let size = 50, L; do { q.font = '400 ' + size + 'px ' + font(); L = lines(q, o.say, 700); size -= 2; } while (size > 30 && Math.max(...L.map((t) => q.measureText(t).width)) > 760);
    const bw = Math.max(...L.map((t) => q.measureText(t).width)) + 90, lh = size * 1.32, bh = lh * L.length + 54, by = Math.max(IN + 34, head - bh - 50), bx = cx - bw / 2;
    q.save(); q.shadowColor = 'rgba(50,20,90,.3)'; q.shadowBlur = 18; q.shadowOffsetY = 8; q.fillStyle = '#fffaf0'; round(q, bx, by, bw, bh, 44); q.fill(); q.restore();
    q.fillStyle = '#fffaf0'; q.beginPath(); q.moveTo(cx - 30, by + bh - 4); q.quadraticCurveTo(cx, by + bh + 8, cx + 4, by + bh + 38); q.quadraticCurveTo(cx + 24, by + bh + 20, cx + 32, by + bh - 4); q.fill();
    q.fillStyle = '#4a2f7d'; q.textAlign = 'center'; q.textBaseline = 'middle'; L.forEach((t, i) => q.fillText(t, cx, by + 27 + lh * (i + 0.5) + 2));
  }, o.name, o.sub);
  function bounds(c) {
    const n = 128, t = document.createElement('canvas'); t.width = t.height = n; const g = t.getContext('2d'); g.drawImage(c, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data;
    let x0 = n, x1 = 0, y0 = n, y1 = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    const k = c.width / n; return x1 > x0 ? { x0: x0 * k, x1: x1 * k, y0: y0 * k, y1: y1 * k } : { x0: 0, x1: c.width, y0: 0, y1: c.height };
  }
})();

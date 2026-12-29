'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const T = P.T, W = 1080, IN = 40, PH = 1180, H = PH + IN + 190;
  const round = (q, x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
  P.roomPhoto = (R, room, who) => {
    const c = document.createElement('canvas'), q = c.getContext('2d'), v = R.canvas, ins = P.roomInset ? P.roomInset() : { t: 0, b: 0 }, k = v.height / Math.max(1, v.clientHeight);
    c.width = W; c.height = H;
    const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffe6cd'); q.fillStyle = g; q.fillRect(0, 0, W, H);
    const w = W - IN * 2, top = ins.t * k, vh = v.height - (ins.t + ins.b) * k, want = w / PH;
    let sw = v.width, sh = sw / want; if (sh > vh) { sh = Math.min(v.height, vh * 1.12); sw = Math.min(v.width, sh * want); }
    const sx = (v.width - sw) / 2, sy = Math.max(0, Math.min(v.height - sh, top + (vh - sh) / 2));
    q.save(); round(q, IN, IN, w, PH, 36); q.clip();
    R.renderer.render(R.scene, R.camera);      // 그린 바로 그 순간에만 캔버스를 베낄 수 있다
    q.imageSmoothingQuality = 'high'; const s = Math.max(w / sw, PH / sh); q.drawImage(v, sx, sy, sw, sh, IN + (w - sw * s) / 2, IN + (PH - sh * s) / 2, sw * s, sh * s);
    q.restore();
    round(q, IN, IN, w, PH, 36); q.strokeStyle = '#f0397f'; q.lineWidth = 8; q.stroke();
    q.fillStyle = '#4a2f7d'; q.textBaseline = 'middle'; q.textAlign = 'left';
    const font = getComputedStyle(document.body).fontFamily, y = PH + IN + 72, text = (t, size, yy, color, max) => { q.fillStyle = color; q.font = '400 ' + size + 'px ' + font; while (size > 26 && q.measureText(t).width > max) q.font = '400 ' + (size -= 2) + 'px ' + font; q.fillText(t, IN + 16, yy); };
    text(who ? T('{name}의 방', { name: who }) : T('내 방'), 62, y, '#4a2f7d', 590); text(room, 38, y + 62, '#a0588a', 590);
    if (P.logo) {
      const en = P.lang !== 'ko', z = P.logo.size(en), rows = P.logo.bake(en, 1), a = Math.min(330 / z[0], 160 / z[1]);
      for (const b of rows) q.drawImage(b.c, W - IN - (z[0] - b.x) * a, PH + IN + 14 + b.y * a, b.w * a, b.h * a);
    }
    return c;
  };
})();

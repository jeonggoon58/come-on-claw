'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const ask = (/[?&]low=(0|1|quick)(&|$)/.exec(location.search) || [])[1];
  const SKIP = ask === 'quick' ? 0 : 2, NEED = ask === 'quick' ? 1 : 3;   // 버리는 구간 수, 재는 구간 수(한 구간 = 1초 남짓)
  const LOW_FPS = 28, GAIN = 1.15, SCALE = 0.6;

  const Q = P.quality = { low: false, state: ask === '0' || ask === '1' ? 'off' : 'watch', before: 0, after: 0, onChange: null };
  let basePx = 0;
  let last = 0, bT = 0, bN = 0, buckets = 0, sT = 0, sN = 0;
  let fPrev = -1, moved = false, idle = 0;

  function restart() { last = 0; bT = 0; bN = 0; buckets = 0; sT = 0; sN = 0; }
  function set(on) {
    const r = P.renderer;
    if (!r || typeof r.setPixelRatio !== 'function') return;
    if (!basePx) basePx = r.getPixelRatio();
    Q.low = on;
    r.setPixelRatio(on ? basePx * SCALE : basePx);
    restart();
    if (Q.onChange) Q.onChange();
  }
  Q.byHand = function (on) { Q.state = 'off'; set(on); };

  document.addEventListener('visibilitychange', restart);

  function judge(fps) {
    if (Q.state === 'watch') {
      if (fps >= LOW_FPS) return;
      Q.before = fps; Q.state = 'trial'; set(true);
    } else {
      Q.after = fps;
      if (fps >= Q.before * GAIN) Q.state = 'kept';
      else { Q.state = 'undone'; set(false); }
    }
  }

  function tick(now) {
    try {
      if (P.started) {
        if (ask === '1' && !basePx) set(true);
        if (Q.state !== 'watch' && Q.state !== 'trial') return;   // 할 일이 끝나면 더 돌지 않는다
        const info = P.renderer && P.renderer.info ? P.renderer.info.render : null;
        if (!info || typeof info.frame !== 'number') { Q.state = 'off'; return; }
        const drew = fPrev >= 0 && info.frame !== fPrev;
        fPrev = info.frame;
        if (drew) moved = true;
        else if (!moved && ++idle > 90) { Q.state = 'off'; return; }
        if (last > 0) {
          bT += now - last;
          if (drew) bN++;
          if (bT >= 1000) {
            buckets++;
            if (buckets > SKIP) { sT += bT; sN += bN; }
            bT = 0; bN = 0;
            if (buckets >= SKIP + NEED) {
              const fps = sN * 1000 / sT;
              buckets = SKIP; sT = 0; sN = 0;
              judge(fps);
            }
          }
        }
        last = now;
      }
    } catch (e) { Q.state = 'off'; return; }   // 화질 조절이 안 되어도 게임은 그대로 돈다
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

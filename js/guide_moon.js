'use strict';
(function () {
  const P = window.PC; if (!P) return;
  P.guideOn = (i) => i < (P.PER || 20);
  P.makeGuide = function (G) {
    if (!P.guideLook) return null;
    const { state: s, dolls, CFG, CH_X, CH_Z, FENCE_T, HUB_B, TIP_DY, OPEN, STEP, clamp } = G;
    const NEAR = 0.3;      // 인형 반지름의 이만큼 안이면 한가운데로 본다
    const look = P.guideLook(G), g = { a: 0, x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0, r: OPEN, doll: null, k: 0, good: false, drop: false, t: 0, dt: 0 };
    let live = true, last = 0, stop = TIP_DY + 0.6, low = stop;
    const hole = (x, z) => x < CH_X + FENCE_T && z > CH_Z - FENCE_T;
    g.h = (x, z) => {
      if (hole(x, z)) return NaN;
      let y = 0;
      for (const d of dolls) { if (d.held) continue; const q = d.r * d.r - (x - d.x) * (x - d.x) - (z - d.z) * (z - d.z); if (q > 0) y = Math.max(y, d.y + Math.sqrt(q)); }
      return y;
    };
    const o = {};
    function sway() {
      for (const k of ['gx', 'gz', 'sx', 'sz', 'svx', 'svz', 'pvx', 'pvz', 'shk', 'clawY']) o[k] = s[k];
      for (let n = clamp(Math.round((s.clawY - low) / CFG.dropSpeed / STEP), 0, 240); n > 0; n--) { G.swayStep(o, 0, 0, STEP, CFG.swayGainMove); o.clawY -= CFG.dropSpeed * STEP; }
      const x = clamp(s.gx + o.sx, G.HUB_MIN_X, G.HUB_MAX_X), z = clamp(s.gz + o.sz, G.HUB_MIN_Z, G.HUB_MAX_Z), k = g.x === undefined || Math.hypot(x - g.x, z - g.z) > 4 ? 1 : 1 - Math.exp(-(g.dt || 0) * (Math.hypot(s.pvx, s.pvz) > 0.5 ? 26 : 90));
      g.x = g.x === undefined ? x : g.x + (x - g.x) * k; g.z = g.z === undefined ? z : g.z + (z - g.z) * k;
    }
    let px = 1e9, pz = 0, pt = 0;
    function aim(force) {
      for (let i = force ? 3 : 1; i > 0; i--) {
        low = force ? stop : low + (stop - low) * (1 - Math.exp(-g.dt * 10));
        sway();
        if (s.phase === 'idle' && (force || Math.hypot(g.x - px, g.z - pz) > 0.12 || g.t - pt > 0.2)) { stop = G.probe(g.x, g.z); px = g.x; pz = g.z; pt = g.t; }
      }
    }
    function tick(on, at) {
      if (!live) return;
      const now = at === undefined ? performance.now() / 1000 : at, dt = Math.min(0.1, last ? now - last : 0); last = now; g.t = now; g.dt = dt;
      const show = on && (s.phase === 'idle' || s.phase === 'drop') && s.queue <= 0;
      if (show) {
        aim();
        const y = g.h(g.x, g.z);
        if (y === y) {
          g.y = y; g.hx = G.hubX(); g.hz = G.hubZ(); g.hy = s.clawY - HUB_B;
          g.drop = s.phase === 'drop';
          let best = null, bk = 0;
          for (const d of dolls) { if (d.held) continue; const q = Math.hypot(g.x - d.x, g.z - d.z); if (q < d.r && Math.abs(d.y + Math.sqrt(d.r * d.r - q * q) - y) < 0.01) { best = d; bk = 1 - q / d.r; } }
          g.doll = best; g.k = bk; g.good = !!best && bk > 1 - NEAR;
        }
        g.a = y === y ? Math.min(1, g.a + dt * 6) : Math.max(0, g.a - dt * 8);      // 출구 위에서는 숨는다
      } else g.a = Math.max(0, g.a - dt * 8);
      look.draw(g);
    }
    const kill = () => { live = false; g.a = 0; try { look.draw(g); } catch (e) { /* 안내선만 없어진다 */ } };
    return { tick(on, at) { try { tick(on, at); } catch (e) { kill(); if (window.console) console.warn('안내선', e); } }, at: g, aim, kill };
  };
})();

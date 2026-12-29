'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initClaw !== 'function') return;
  const baseClaw = P.initClaw;
  P.initClaw = function (G) {
    const r = baseClaw(G);
    if (r === false) return r;
    if (!G.rig || typeof G.rig.zoneAt !== 'function') return r;
    const s = G.state;
    const seen = (k) => { try { return localStorage.getItem('pocketCrane.' + k) === '1'; } catch (e) { return true; } }, mark = (k) => { try { localStorage.setItem('pocketCrane.' + k, '1'); } catch (e) { /* 저장을 못 하면 이번에만 */ } };
    let hinted = seen('zone'), edged = seen('edge');
    function hint(u) {
      if ((hinted || u < 0.7) && edged || s.paused || s.dex || s.toastT > 0 || G.autoTest) return;
      const o = G.roundDbg && G.roundDbg();
      if (!o || !o.live || o.mode !== 'play' || !(o.idx >= 3) || Math.hypot(s.gx - G.HOME.x, s.gz - G.HOME.z) < 3) return;
      if (!edged && G.dolls.some((d) => d.perched)) { edged = true; mark('edge'); G.toast(P.T('턱에 걸린 인형은 밀어서 넣기')); s.toastT = 3.6; return; }
      if (hinted || u < 0.7) return;
      hinted = true; mark('zone');
      G.toast(P.T('출구에서 멀수록 힘이 강함'));
      s.toastT = 3.2;                                       // 읽을 시간을 넉넉히
    }
    const baseRefresh = G.refreshUI;
    G.refreshUI = function () { baseRefresh(); if (s.phase === 'idle') hint(G.rig.zoneAt(s.gx, s.gz).u); };
    return r;
  };
})();

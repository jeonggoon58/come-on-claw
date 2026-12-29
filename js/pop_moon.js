'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function') return;

  const spark = (cls) => '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1Q13.6 10.4 23 12Q13.6 13.6 12 23Q10.4 13.6 1 12Q10.4 10.4 12 1Z"/></svg>';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KINDS = ['pm-first', 'pm-star', 'pm-got', 'pm-dup'], HEART = P.heart(true), HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5L12 4l8 7.500V20H4z" fill="#ffb84d" stroke="#8a5a00" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.500 20v-5.500h5V20" fill="#fff6e8" stroke="#8a5a00" stroke-width="1.600"/></svg>';
  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = P.T('획득 팝업 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }

  const baseInit = P.initUI;
  P.initUI = function (G) {
    const r = baseInit(G);
    if (r !== false) { try { setup(G); } catch (e) { warn(e); } }
    return r;
  };

  function setup(G) {
    const { MILESTONES, have } = G;
    const pop = document.getElementById('popup');
    const noteEl = document.getElementById('popNote'), iconEl = document.getElementById('popIcon'), nameEl = document.getElementById('popName');
    const base = G.showPopup;
    if (!pop || !noteEl || !iconEl || typeof base !== 'function') return;

    const fx = document.createElement('div');
    fx.className = 'pm-fx';
    pop.appendChild(fx);
    let broken = false, look = '';

    function decorate(t) {
      const n = have(t), A = P.adopt, c = A ? A.n(look) : n, NEED = A ? A.NEED : 4;
      const skip = !!(P.ghost && P.ghost()), full = c > 0 && c % NEED === 0, lit = full ? NEED : c % NEED;      // 단추: 같은 인형을 뽑을 때마다 하나, 넷이면 그 인형을 얻는다(adopt.js)
      const hit = MILESTONES.find((m) => m.n === n);
      const kind = skip ? 'pm-dup' : full ? 'pm-got' : n <= 1 ? 'pm-first' : hit ? 'pm-star' : 'pm-dup';
      const more = P.T('내 방까지 {n}개', { n: NEED - lit });
      let body = '<div class="pm-stars">' + (A ? A.row(lit, !skip) : '') + '</div>';
      let deco = '';

      if (skip) body += '<div class="pm-sub fit1">' + P.T('건너뛴 라운드: 단추 없음') + '</div>';
      else if (kind === 'pm-got') {
        body += '<div class="pm-main fit1">' + P.T('단추 4개 완성!') + '</div><div class="pm-unl">' + HOUSE + '<span>' + P.T('내 방 입주') + '</span></div>';
      } else if (kind === 'pm-first') {
        const idx = P.dexList().indexOf(t);
        body += '<div class="pm-main fit1">' + (idx >= 0 ? P.T('도감 No.{no} 등록!', { no: String(idx + 1).padStart(3, '0') }) : P.T('도감 등록!')) + '</div>' +
          '<div class="pm-sub fit1">' + more + '</div>';
        const top = iconEl.offsetHeight ? iconEl.offsetTop : 40, h = iconEl.offsetHeight || 92;
        let sp = '';
        for (let i = 1; i <= 5; i++) sp += spark('pm-sp s' + i);
        deco = '<span class="pm-new">NEW</span><div class="pm-sky" style="top:' + top + 'px;height:' + h + 'px">' + sp + '</div>';
      } else {
        const now = look !== t.id && c === 1;      // 처음 보는 색
        body += '<div class="pm-main fit1">' + (now ? P.T('<b>{name}</b> 첫 획득!', { name: esc(P.lookName(look)) }) : P.T('단추 <b>{n}개</b>', { n: lit })) + '</div><div class="pm-sub mint fit1">' + more + '</div>' +
          (hit ? '<div class="pm-unl">' + HEART + '<span class="fit1">' + esc(hit.label(t, true)) + '</span></div>' : '');
      }

      for (const k of KINDS) pop.classList.toggle(k, k === kind);
      noteEl.innerHTML = body;
      fx.innerHTML = deco;
    }

    const MIN_SHOW = 0.5, SHOW_T = 2.2;
    const st = G.state, baseRefresh = G.refreshUI;
    let wantHide = false, prevPhase = '', lastGx = 0, lastGz = 0;
    if (st && typeof baseRefresh === 'function') {
      G.refreshUI = function () {
        baseRefresh();
        const ph = st.phase;
        pop.classList.toggle('pm-low', st.popupT > 0 && !!st.held && (ph === 'rise' || ph === 'return' || ph === 'release'));
        if (st.popupT > 0) {
          const moved = ph === 'idle' && prevPhase === 'idle' && (st.gx !== lastGx || st.gz !== lastGz);
          const grabbed = (ph === 'drop' || ph === 'close') && prevPhase === 'idle';
          if (moved || grabbed) wantHide = true;
          if (wantHide && st.popupT <= SHOW_T - MIN_SHOW) {
            st.popupT = 0; wantHide = false;
            pop.classList.remove('show');
          }
        } else wantHide = false;
        prevPhase = ph; lastGx = st.gx; lastGz = st.gz;
      };
    }

    G.showPopup = function (t, note) {
      const won = G.state && G.state.lastWon;
      const odd = !!(won && won.type === t && won.odd);
      look = P.lookKey ? P.lookKey(t.id, 1, odd) : '';
      if (P.me && look && !P.autoTest && !(P.ghost && P.ghost())) { P.me.lookAdd(look); if (P.adopt) P.adopt.add(look); }
      base(t, note);
      const pic = G.dollIcon && G.dollIcon(t, 1, odd, 3);
      if (pic) iconEl.innerHTML = pic;
      if (odd && nameEl && P.ODD[t.id]) nameEl.textContent = P.ODD[t.id].name;
      wantHide = !!st && (st.phase === 'drop' || st.phase === 'close');
      if (broken) return;
      try { decorate(t); } catch (e) {
        broken = true;
        document.body.classList.remove('popm');
        for (const k of KINDS) pop.classList.remove(k);
        fx.innerHTML = '';
        noteEl.textContent = note;
        warn(e);
      }
    };
    document.body.classList.add('popm');
  }
})();

'use strict';
PC.initUI = function (G) {
  const { $, state, view, TYPES, TRAITS, MILESTONES, nextMilestone, have, stick, stickEl, clearInput } = G;

  const doc = G.doc || document;
  const now = G.now || (() => performance.now());

  const toastEl = $('toast'), popupEl = $('popup'), coinsEl = $('coins');
  const btnGrab = $('btnGrab'), btnView = $('btnView'), shelfEl = $('shelf');
  const dexEl = $('dex'), dexBody = $('dexBody'), dexCloseEl = $('dexClose');
  const focusOn = (el) => { try { if (el && el.focus) el.focus({ preventScroll: true }); } catch (e) { /* 무시 */ } };

  const icon = (t) => (G.dollIcon && G.dollIcon(t)) || t.icon;

  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    state.toastT = 1.6;
  }
  function showPopup(t, note) {
    $('popIcon').innerHTML = icon(t);
    $('popName').textContent = t.name;
    $('popNote').textContent = note;
    popupEl.classList.add('show');
    toastEl.classList.remove('show');
    state.popupT = 2.2; state.toastT = 0;
  }

  const slots = !shelfEl ? [] : TYPES.map((t, i) => {
    const b = doc.createElement('button');
    b.className = 'slot none';
    b.innerHTML = '<span class="ico">' + icon(t) + '</span><span class="cnt">?</span>';
    b.addEventListener('click', (e) => openDex(i, !!e && e.detail === 0));
    shelfEl.appendChild(b);
    return { el: b, cnt: b.querySelector('.cnt'), n: -1 };
  });

  const ui = { coins: -1, label: '', busy: null, stickOff: null };
  function refreshUI() {
    const s = state;
    if (ui.coins !== s.coins) { ui.coins = s.coins; coinsEl.textContent = '× ' + s.coins; }
    const idle = s.phase === 'idle';
    const filling = s.queue > 0 || s.guard > 0;
    const paid = s.coins > 0 || s.free;
    const label = !idle ? PC.T('작동 중') : !paid ? PC.T('코인 받기') : filling ? PC.T('채우는 중') : PC.T('잡기');
    if (ui.label !== label) { ui.label = label; btnGrab.textContent = label; }
    const busy = !idle || (filling && paid);
    if (ui.busy !== busy) { ui.busy = busy; btnGrab.classList.toggle('busy', busy); }
    const stickOff = !(idle || (!s.held && (s.phase === 'rise' || s.phase === 'return'))) || filling || (stick.id !== null && !stick.armed);
    if (ui.stickOff !== stickOff) { ui.stickOff = stickOff; stickEl.classList.toggle('off', stickOff); }
    for (let i = 0; i < slots.length; i++) {
      const n = have(TYPES[i]), sl = slots[i];
      if (sl.n !== n) {
        sl.n = n;
        sl.el.classList.toggle('none', !n);
        sl.cnt.textContent = n ? '× ' + n : '?';
      }
    }
  }

  function renderDex() {
    const t = TYPES[state.dex.i], n = have(t), tr = TRAITS[t.trait], next = nextMilestone(n);
    let prev = 0;
    for (const m of MILESTONES) if (m.n <= n) prev = m.n;
    const prog = next ? (n - prev) / (next.n - prev) : 1;
    const custom = G.dexCard ? G.dexCard({ t, i: state.dex.i, n, tr, next, prog, icon: (G.dollIcon && G.dollIcon(t, 1, false, 2)) || t.icon }) : '';
    if (custom) { dexBody.innerHTML = custom; return; }
    let rows = '';
    for (const m of MILESTONES) {
      const on = n >= m.n;
      rows += '<li class="' + (on ? 'on' : '') + '"><i style="background:' + (on ? tr.color : '#ddd6ea') + '">' + m.n + '</i>' +
        '<span>' + m.label(t, n > 0) + '</span><em>' + (on ? '✓' : PC.T('{n}개 더', { n: m.n - n })) + '</em></li>';
    }
    dexBody.innerHTML =
      '<div class="page">' + PC.T('도감 {n}/{all}', { n: state.dex.i + 1, all: TYPES.length }) + '</div>' +
      '<div class="row"><button class="nav" data-step="-1" aria-label="' + PC.T('이전') + '">◀</button>' +
      '<div class="big' + (n ? '' : ' none') + '">' + icon(t) + '</div>' +
      '<button class="nav" data-step="1" aria-label="' + PC.T('다음') + '">▶</button></div>' +
      '<div class="name">' + (n ? t.name : '???') + '</div>' +
      '<div class="pill" style="background:' + (n ? tr.color : '#c9c2d8') + '">' + (n ? tr.name : PC.T('성격 ???')) + '</div>' +
      '<div class="cnt">' + (n ? PC.T('{n}개 획득', { n }) : PC.T('미발견')) + '</div>' +
      '<div class="next">' + (!next ? PC.T('행동 모두 해금') : n ? PC.T('다음 해금까지 {n}개', { n: next.n - n }) : PC.T('1개 뽑으면 등록')) + '</div>' +
      '<div class="bar"><b style="width:' + Math.round(prog * 100) + '%"></b></div>' +
      '<ul>' + rows + '</ul>';
  }
  let dexFrom = null, dexOpenedAt = -1e9;
  function openDex(i, byKey) {
    clearInput();
    if (!state.dex) {
      const a = doc.activeElement;
      if (byKey) { dexFrom = a && a.focus ? a : null; }
      else { dexFrom = null; if (a && a.blur) a.blur(); }
      dexOpenedAt = now();
    }
    state.dex = { i };
    popupEl.classList.remove('show'); state.popupT = 0;
    renderDex();
    dexEl.hidden = false;
    if (byKey) focusOn(dexCloseEl);
  }
  function closeDex() {
    if (!state.dex) return;
    const a = doc.activeElement;
    state.dex = null;
    dexEl.hidden = true;
    if (a && dexEl.contains && dexEl.contains(a)) {
      if (dexFrom) focusOn(dexFrom); else if (a.blur) a.blur();
    }
    dexFrom = null;
    state.dexClosedAt = now();
  }
  function dexStep(dir, byPointer) {
    if (!state.dex) return;
    const a = doc.activeElement;
    const side = !byPointer && a && a.getAttribute && dexBody.contains && dexBody.contains(a) ? a.getAttribute('data-step') : null;
    state.dex.i = G.dexNext ? G.dexNext(state.dex.i, dir) : (state.dex.i + dir + TYPES.length) % TYPES.length;      // dexNext: 스테이지별 순서(themes.js)
    renderDex();
    if (side !== null && dexBody.querySelector) focusOn(dexBody.querySelector('[data-step="' + side + '"]'));
  }
  dexEl.addEventListener('click', (e) => {
    const nav = e.target.closest ? e.target.closest('[data-step]') : null;
    if (nav) { dexStep(Number(nav.getAttribute('data-step')), e.detail !== 0); return; }
    if (e.target.id === 'dexClose') { closeDex(); return; }             // ✕
    if (e.target === dexEl && now() - dexOpenedAt >= 300) closeDex();
  });

  function toggleView() {
    clearInput();   // 조이스틱은 화면 기준이라, 누른 채 시점이 돌면 집게가 휘어 간다. 다시 눌러야 움직이게 한다
    view.target = view.target ? 0 : Math.PI / 2;
    btnView.textContent = view.target ? PC.T('앞에서 보기') : PC.T('옆에서 보기');
  }
  btnView.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleView(); });
  btnView.addEventListener('pointerup', () => { if (btnView.blur) btnView.blur(); });

  Object.assign(G, { toast, showPopup, toastEl, popupEl, refreshUI, openDex, closeDex, dexStep, toggleView });
};

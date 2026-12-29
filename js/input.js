'use strict';
PC.initInput = function (G) {
  const { $, state, resize, stage } = G;
  const win = G.win || window, doc = G.doc || document;

  const stickEl = $('stick'), knobEl = $('knob');
  const rotEl = $('rotate');   // 회전 안내. 없으면(index.html) null
  const stick = { id: null, armed: false, x: 0, y: 0 };
  const keys = new Set();
  const inp = { x: 0, y: 0 };   // readInput 결과: 화면 기준 방향과 세기(0~1). x 오른쪽, y 아래쪽이 +

  function clearInput() { stick.armed = false; keys.clear(); }
  function readInput() {
    let x = 0, y = 0;
    if (stick.id !== null && stick.armed) { x = stick.x; y = stick.y; }
    else {
      x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0);
      y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
    }
    const m = Math.hypot(x, y);
    if (m < 0.15) { inp.x = 0; inp.y = 0; return; }
    const k = Math.pow(Math.min((m - 0.15) / 0.85, 1), 1.9) / m;
    inp.x = x * k; inp.y = y * k;
  }
  function moveStick(e) {
    const b = stickEl.getBoundingClientRect();
    const R = b.width * (G.stickThrow || 0.34);
    let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) { dx *= R / len; dy *= R / len; }
    const k = G.knobThrow || 1;      // 화살표 고리(pad_moon.js)가 둘레에 있으면 손잡이 그림은 덜 움직인다
    knobEl.style.transform = 'translate(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px)';
    stick.x = dx / R; stick.y = dy / R;
  }
  function endStick(e) {
    if (e && e.pointerId !== stick.id) return;
    stick.id = null; stick.armed = false; stick.x = 0; stick.y = 0;
    knobEl.style.transform = 'translate(0px,0px)';
  }
  function resetInput() { keys.clear(); endStick(); }
  function blocked() {
    if (!rotEl || !win.getComputedStyle) return false;
    try { return win.getComputedStyle(rotEl).display !== 'none'; } catch (e) { return false; }
  }
  const holdStick = (e) => {
    if (stick.id !== null) return;
    stick.id = e.pointerId;
    stick.armed = (state.phase === 'idle' || (!state.held && (state.phase === 'rise' || state.phase === 'return'))) && !state.dex && !state.paused;      // 빈손으로 올라오거나 돌아오는 길에 밀면 바로 이어진다(grip_moon.js)
    try { stickEl.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    moveStick(e);
  };
  stickEl.addEventListener('pointerdown', (e) => { e.preventDefault(); holdStick(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) moveStick(e); });
  stickEl.addEventListener('pointerup', endStick);
  stickEl.addEventListener('pointercancel', endStick);
  stickEl.addEventListener('lostpointercapture', endStick);
  win.addEventListener('pointerup', endStick);
  win.addEventListener('pointercancel', endStick);

  $('btnGrab').addEventListener('pointerdown', (e) => { e.preventDefault(); G.tryGrab(); });

  const KEYMAP = {
    ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r',
    ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd',
  };
  const grabEl = $('btnGrab'), viewEl = $('btnView'), dexEl = $('dex');
  function focusOwner(e) {
    const t = e.target;
    return t && t.closest ? t.closest('button, a[href], input, select, textarea') : null;
  }
  win.addEventListener('keydown', (e) => {
    const c = e.code;
    if (e.ctrlKey || e.metaKey || e.altKey) { keys.clear(); return; }
    if (blocked()) return;
    const own = focusOwner(e), act = c === 'Space' || c === 'Enter';
    if (own && own.tagName !== 'BUTTON' && own.tagName !== 'A') return;   // 글 상자 안에서는 게임 키를 받지 않는다
    if (act && e.repeat) { e.preventDefault(); return; }
    if (state.paused) { if (act && !own) e.preventDefault(); return; }
    if (state.dex) {
      if (c === 'ArrowLeft' || c === 'ArrowRight') { e.preventDefault(); G.dexStep(c === 'ArrowLeft' ? -1 : 1); }
      else if (c === 'Escape') { e.preventDefault(); if (!e.repeat) G.closeDex(); }
      else if (act) {
        if (own && dexEl && dexEl.contains && dexEl.contains(own)) return;
        e.preventDefault(); G.closeDex();
      }
      return;
    }
    if (KEYMAP[c]) {
      e.preventDefault();
      if (!e.repeat && state.phase === 'idle') keys.add(KEYMAP[c]);   // 자동 반복과 대기 상태 밖의 입력은 버린다
    } else if (act) {
      if (own && own !== grabEl) {
        if (own === viewEl) { e.preventDefault(); G.toggleView(); }
        return;
      }
      e.preventDefault();
      G.tryGrab();
    } else if (c === 'KeyV') {
      if (!e.repeat) G.toggleView();
    }
  });
  win.addEventListener('keyup', (e) => { if (KEYMAP[e.code]) keys.delete(KEYMAP[e.code]); });
  win.addEventListener('blur', resetInput);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) resetInput(); });
  win.addEventListener('pagehide', resetInput);
  doc.addEventListener('contextmenu', (e) => e.preventDefault());
  win.addEventListener('resize', () => { if (blocked()) resetInput(); resize(); });
  win.addEventListener('orientationchange', () => { resetInput(); resize(); });
  const mq = win.matchMedia ? win.matchMedia('(orientation: portrait)') : null;
  if (mq && mq.addEventListener) mq.addEventListener('change', resetInput);
  if (win.ResizeObserver && stage) new win.ResizeObserver(resize).observe(stage);

  Object.assign(G, { stick, stickEl, holdStick, inp, clearInput, readInput });
};

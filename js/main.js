'use strict';
(async () => {
  const G = window.PC;
  if (!G) return;   // config.js 를 못 읽은 경우. 안내는 index.html 의 오류 표시가 맡는다
  const { $, fail, clamp, state, STEP } = G;

  const SOURCES = [
    'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js',
    'https://unpkg.com/three@0.160.0/build/three.module.js',
    new URL('vendor/three.module.js', document.baseURI).href,
  ];
  const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
  let THREE = null;
  for (const src of SOURCES) {
    try { THREE = await Promise.race([import(src), timeout(15000)]); break; } catch (e) { /* 다음 주소 시도 */ }
  }
  if (!THREE || !THREE.WebGLRenderer) {
    fail(G.T('게임을 불러오지 못했습니다<br>인터넷 연결을 확인하세요'));
    return;
  }
  G.THREE = THREE;

  for (const name of ['initPhysics', 'initScene', 'initDolls', 'initInput', 'initUI', 'initClaw']) {
    if (typeof G[name] !== 'function') { fail(G.T('게임 파일을 불러오지 못했습니다'), G.T('{name} 없음', { name })); return; }
    try {
      if (G[name](G) === false) return;   // 스스로 안내를 띄우고 그만둔 경우 (WebGL 불가)
    } catch (e) {
      fail(G.T('게임을 시작하지 못했습니다'), name + ': ' + ((e && e.message) || e));
      return;
    }
  }
  const {
    load, resize, updateTips, spawnDolls, toast,
    update, physStep, checkWins, updateView, syncScene, snapshot, refreshUI, renderer, scene, camera,
  } = G;

  let soundTick = null;
  function soundFault(e) {
    soundTick = null;
    const el = $('err');
    if (el) { el.textContent = G.T('소리 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }
  try {
    if (typeof G.initSound === 'function') { G.initSound(G); soundTick = G.soundTick || null; }
  } catch (e) { soundFault(e); }

  let last = 0, acc = 0, readyHint = false;
  function frame(now) {
    try {
      const dt = clamp((now - last) / 1000, 0, 0.05);
      last = now;
      if (!state.dex && !state.paused) {
        acc += dt;
        let n = 0;
        while (acc >= STEP && n < 8) { snapshot(); update(STEP); physStep(STEP); acc -= STEP; n++; }
        if (n === 8) acc = 0;
        checkWins();
        if (readyHint && state.queue <= 0 && state.guard <= 0) {
          readyHint = false;
          if (!state.free && state.phase === 'idle') toast(G.T('조이스틱으로 맞추고 잡기'));
        }
      }
      if (soundTick) { try { soundTick(); } catch (e) { soundFault(e); } }
      updateView(dt);
      syncScene(acc / STEP);
      refreshUI();
      renderer.render(scene, camera);
    } catch (e) {
      fail(G.T('오류가 발생했습니다'), (e && e.message) || String(e));
      return;
    }
    requestAnimationFrame(frame);
  }

  load();
  resize();
  updateTips();
  spawnDolls(G.CFG.dollCount);
  $('loading').hidden = true;
  $('btnView').hidden = false;
  if (state.queue > 0) { readyHint = true; toast(G.T('인형 채우는 중')); }
  else if (!state.free) toast(G.T('조이스틱으로 맞추고 잡기'));      // 라운드에서는 round_moon.js 가 때맞춰 알려 준다
  G.started = true;
  requestAnimationFrame((now) => { last = now; requestAnimationFrame(frame); });
})();

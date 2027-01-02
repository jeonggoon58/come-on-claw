'use strict';
PC.initSound = function (G) {
  const { $, state } = G;
  const AC = window.AudioContext || window.webkitAudioContext;
  const btn = $('btnSound');
  const SFX = window.PC.sfx;
  if (!AC || !btn || !SFX) return;   // 소리를 못 내는 브라우저에서는 버튼을 숨긴 채 둔다

  const KEY = 'pocketCrane.sound';
  let muted = false;
  try { muted = localStorage.getItem(KEY) === '0'; } catch (e) { /* 저장소를 못 쓰면 켠 채로 시작 */ }

  let ctx = null, master = null, fx = null, motor = null, winch = null;
  let dead = false;
  function fault(e) {
    dead = true;
    btn.hidden = true;
    try { if (ctx && ctx.state === 'running') ctx.suspend(); } catch (err) { /* 무시 */ }
    const el = $('err');
    if (el) { el.textContent = window.PC.T('소리 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }
  const quiet = (p) => { if (p && p.catch) p.catch(() => {}); };   // resume/suspend 가 거절돼도 오류로 띄우지 않는다

  function makeLoop(name) {
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = SFX.buffer(ctx, name); src.loop = true; gain.gain.value = 0;
    src.connect(gain); gain.connect(master); src.start();
    return { src, gain, level: 0, rate: 1 };
  }
  function setLoop(L, level, rate) {
    const t = ctx.currentTime;
    if (L.level !== level) { L.level = level; L.gain.gain.setTargetAtTime(level, t, 0.04); }
    if (rate && Math.abs(L.rate - rate) > 0.015) { L.rate = rate; L.src.playbackRate.setTargetAtTime(rate, t, 0.05); }
  }
  function silence() {
    const t = ctx.currentTime;
    for (const L of [motor, winch]) {
      L.level = 0;
      L.gain.gain.cancelScheduledValues(t);
      L.gain.gain.setValueAtTime(0, t);
    }
  }
  function cutShots() {
    fx.disconnect();
    fx = ctx.createGain();
    fx.connect(master);
  }

  let fixes = 0;
  function settle() {
    if (dead || !ctx || fixes >= 4) return;
    try {
      const on = !muted && !document.hidden;
      if (on && ctx.state === 'suspended') { fixes++; quiet(ctx.resume()); }
      else if (!on && ctx.state === 'running') { fixes++; silence(); cutShots(); quiet(ctx.suspend()); }
    } catch (e) { fault(e); }
  }

  function build() {
    ctx = window.SOFT ? window.SOFT.audio('fx') : new AC();      // 로비와 같은 소리 장치(soft_page.js)
    ctx.onstatechange = settle;
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    fx = ctx.createGain();
    fx.connect(master);
    motor = makeLoop('glide');
    winch = makeLoop('reel');
  }

  const shot = (name, vol, rate, at) => SFX.play(ctx, fx, name, { vol, rate, at });
  const SONG = (window.PC.SONGS || {})[window.PC.stageNow === 99 ? 'secret' : 'stage' + (window.PC.stageNow || 1)] || { key: -5 }, winRate = Math.pow(2, SONG.key / 12);
  const LOW = 6, HIGH = G.REST_Y || 30;      // 집게가 내려가는 가장 낮은 곳과 올라와 있는 곳

  function wake() {
    fixes = 0;
    if (dead || muted || document.hidden) return;
    try {
      if (!ctx) build();
      if (ctx.state !== 'running') quiet(ctx.resume());
    } catch (e) { fault(e); }
  }
  function rest() {
    if (dead || !ctx) return;
    try {
      silence();
      cutShots();
      if (ctx.state === 'running') quiet(ctx.suspend());
    } catch (e) { fault(e); }
  }
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, wake, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); else if (ctx) wake(); });
  window.addEventListener('pagehide', (e) => {
    if (!e.soft) { rest(); return; }
    dead = true;      // 창은 그대로 남는다(soft_page.js): 소리 장치는 두고 이 화면의 소리만 끊는다
    if (ctx) { ctx.onstatechange = null; motor.src.stop(); winch.src.stop(); master.disconnect(); }
  });

  function paint() {
    btn.textContent = muted ? '🔇' : '🔊';
    btn.setAttribute('aria-label', muted ? window.PC.T('소리 켜기') : window.PC.T('소리 끄기'));
  }
  function setMuted(m) {
    if (window.PC.bgm) window.PC.bgm.pin();      // 음악은 따로 켜고 끈다
    muted = m;
    try { localStorage.setItem(KEY, m ? '0' : '1'); } catch (e) { /* 무시 */ }
    paint();
    if (m) rest(); else wake();
  }
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); setMuted(!muted); });
  btn.addEventListener('pointerup', () => { if (btn.blur) btn.blur(); });
  const combo = (e) => e.ctrlKey || e.metaKey || e.altKey;
  const typing = (e) => !!(e.target && e.target.closest && e.target.closest('input, select, textarea'));
  window.addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !combo(e) && !typing(e)) setMuted(!muted); });
  btn.addEventListener('keydown', (e) => {
    if ((e.code === 'Enter' || e.code === 'Space') && !combo(e)) { e.preventDefault(); if (!e.repeat) setMuted(!muted); }
  });
  SFX.pop = (k) => { if (!ctx || muted || ctx.state !== 'running') return; try { if (typeof k === 'string') shot(k, 0.6); else shot('tap', 0.6, k); } catch (e) { /* 소리가 안 나도 계속한다 */ } };
  setTimeout(() => SFX.warm(['tap', 'open', 'glide', 'reel', 'note', 'tock', 'plush', 'knock', 'snap', 'grab', 'drop', 'slip', 'win'].concat(G.rig ? ['poff', 'tok', 'cord', 'twang', 'cluck', 'cluckFull', 'ratch', 'pomf', 'squish'] : [])), 1500);      // 첫 소리가 늦지 않게
  paint();
  btn.hidden = false;

  let pPhase = state.phase, pHeld = null, total = -1;
  let clickDue = false, tapAt = 0;   // v0.4.26: 접촉음 뒤에 낼 찰칵이 남았는지, 접촉음을 낸 시각
  const audible = () => !dead && !!ctx && !muted && !document.hidden && ctx.state === 'running' && !state.paused && !state.dex;
  let felt = false;
  function feelTick(s, phase, held) {
    const F = window.PC.feel, B = G.rig && G.rig.B;
    if (!F || !B || s.dex || s.paused) return;
    if (phase === 'drop' && pPhase !== 'drop') { felt = false; F('press'); }
    if (phase === 'drop' && B.on && !pOn) F('bump');
    if (phase === 'close' && !felt && G.dolls.some((d) => d.grip && d.nt > 2)) { felt = true; F('hug'); }
    if (phase === 'return' && pPhase === 'rise') F('top');
    if (pHeld && !held && (phase === 'rise' || phase === 'return')) F('slip');
  }
  let bumpAt = -9, bumps = 0, knockAt = -9;
  let slacked = false, twanged = false, twangAt = -9, grabbed = false, grabAt = -9, ratchAt = 0, ratchN = 0, hugged = false, pOn = false;
  let fall = null, fallV = 0, fallAt = 0;      // 놓쳐서 떨어지는 인형: 더미에 닿는 순간 폭 소리를 낸다
  function bumpSound(v, landing) {
    const s = state, p = s.phase;
    if (!audible() || p === 'release' || p === 'open' || p === 'idle') return;      // 벌려 놓는 때는 drop 소리만
    const later = p !== 'drop';      // 내려앉은 뒤(오므리기·들기·나르기)에는 큰 것만: 쥐는 힘에 밀리는 작은 충격이 계속 난다
    if (v < (later ? 14 : 3) || s.time - bumpAt < (later ? 0.3 : 0.12)) return;
    if (s.time - bumpAt > 0.8) bumps = 0;
    const vol = landing ? 0.85 : (0.35 + 0.65 * Math.min(v / 30, 1)) * (later ? 0.4 : bumps ? 0.5 : 1);
    bumpAt = s.time; bumps++;
    const hard = p === 'drop' && (G.rig.B.fence || (G.tips && G.tips.some((t) => t.y < 1.5)));      // 바닥·칸막이
    shot(hard ? 'knock' : 'poff', vol * (hard ? 0.7 : 1), 0.94 + 0.12 * ((bumps * 0.37) % 1));
  }
  function knockSound(v) {
    if (!audible() || state.time - knockAt < 0.18) return;
    knockAt = state.time;
    shot('tok', 0.3 + 0.6 * Math.max(0, Math.min((v - 7) / 45, 1)), 0.95 + Math.min(v, 60) * 0.002);
  }
  const hook = (key, fn) => {      // 먼저 걸어 둔 것이 있으면 그대로 부른 뒤에 소리를 낸다
    const prev = G[key];
    G[key] = function (v) { if (prev) prev.apply(this, arguments); if (dead) return; try { fn(v); } catch (e) { fault(e); } };
  };
  hook('onBump', bumpSound);
  hook('onKnock', knockSound);
  hook('onNudge', () => { if (audible()) shot('tock', 0.4, 1.25); });      // 화살표 단추(pad_moon.js)

  function rigTick(s, phase, held, paused) {
    const B = G.rig.B;
    if (phase === 'drop' && pPhase !== 'drop') { slacked = twanged = grabbed = false; twangAt = grabAt = bumpAt = -9; bumps = 0; }
    if (paused) return;
    if (phase === 'drop' && B.on && !pOn) bumpSound(12, true);
    if (!slacked && B.on && B.slack > 1 && (phase === 'drop' || phase === 'close')) { slacked = true; shot('cord', 0.45); }
    if (phase === 'close') {
      if (pPhase !== 'close') { ratchAt = 0.05; ratchN = 0; hugged = false; }
      const hug = G.dolls.some((d) => d.grip && d.nt > 2);
      if (hug && !hugged) { hugged = true; shot('squish', 0.9); }
      if (!hugged && s.timer >= ratchAt) { ratchAt = s.timer + 0.085; shot('ratch', 0.8, ratchN++ % 2 ? 1.12 : 1); }
    }
    const after = (at) => Math.max(0, 0.22 - (s.time - at));
    if (phase === 'rise' && slacked && !twanged && B.slack < 0.05) { twanged = true; twangAt = s.time; shot('twang', 0.8, 1, after(grabAt)); }
    if ((phase === 'rise' || phase === 'return') && held && !grabbed && s.heldFor > 0.45) { grabbed = true; grabAt = s.time; shot('grab', 0.8, 1, after(twangAt)); }
    if (phase === 'return' && pPhase === 'rise') shot(held ? 'cluckFull' : 'cluck', held ? 0.95 : 0.75);
  }

  function landSound(s, phase) {
    const v = fall.vy;
    if (s.time - fallAt > 1.6 || phase === 'drop' || fall.y < 0 || G.dolls.indexOf(fall) < 0) { fall = null; return; }
    if (fallV < -20 && v > fallV + 15) { shot('pomf', Math.min(0.4 + -fallV / 120, 0.95), 0.95); fall = null; return; }
    fallV = v;
  }

  function countAll() {
    let n = 0;
    for (const k in state.collection) n += state.collection[k] || 0;
    return n;
  }
  function soundTick() {
    if (dead) return;
    try {
      const s = state, phase = s.phase, held = s.held, n = countAll();
      feelTick(s, phase, held);
      if (ctx && !muted && !document.hidden && ctx.state === 'running') {
        const rig = !!(G.rig && G.rig.B);      // 새 집게: 닿는 소리는 onBump, 오므리기는 톱니 소리가 맡는다
        if (!rig && phase === 'close' && pPhase !== 'close') {
          const floor = G.tips ? G.tips.some((t) => t.y < 1.5) : !held && !s.armHit;      // 발끝이 바닥까지 내려갔나
          if (s.fenceHit || floor) shot('knock', 0.7); else shot('plush', 0.95);
          clickDue = true; tapAt = ctx.currentTime;
        }
        const paused = !!s.dex || !!s.paused;         // 도감이 열려 있거나 일시정지(v0.4.23)면 게임이 멈추므로 반복음도 멈춘다
        if (phase !== 'close') clickDue = false;
        else if (clickDue && !paused && (!held || !(s.sinkT < 0)) && ctx.currentTime - tapAt >= 0.09) { clickDue = false; shot('snap', 0.6); }
        if (rig) rigTick(s, phase, held, paused);
        else if (held && phase === 'rise' && pPhase === 'close') shot('grab', 0.95);
        if (phase === 'open' && pPhase !== 'open' && pHeld) shot('drop', 0.8);
        if (pHeld && !held && (phase === 'rise' || phase === 'return')) { shot('slip', 0.85); fall = pHeld; fallV = 0; fallAt = s.time; }
        if (fall && !paused) landSound(s, phase);
        if (pHeld && !held && phase === 'release') shot('drop', 0.8);      // 출구 위에 멈춘 사이에 빠졌다: 어차피 구멍으로 떨어진다
        if (total >= 0 && n > total) shot('win', 1, winRate);
        const speed = Math.hypot(s.pvx, s.pvz);       // 레일 속도 0~20
        setLoop(motor, !paused && speed > 0.5 ? Math.round(Math.min(0.3 + speed / 16, 1) * 8) / 8 * 0.8 : 0, 0.72 + speed * 0.024);
        const winding = !paused && (phase === 'drop' && !(rig && s.paid) || phase === 'rise');      // 새 집게는 줄을 다 풀면(paid) 조용해진다
        setLoop(winch, winding ? 0.7 : 0, winding ? (held ? 0.72 : 0.85) + 0.5 * Math.max(0, Math.min((s.clawY - LOW) / (HIGH - LOW), 1)) : 0);
      }
      pPhase = phase; pHeld = held; total = n; pOn = !!(G.rig && G.rig.B.on);
    } catch (e) { fault(e); }
  }

  function chime(list) {
    if (dead || muted || !ctx || ctx.state !== 'running' || document.hidden) return;
    try { const t = ctx.currentTime + 0.005; for (const n of list) {
      const f = n[1] < 400 ? n[1] * 2 : n[1], src = ctx.createBufferSource(), g = ctx.createGain(), at = t + n[2];
      src.buffer = SFX.buffer(ctx, 'note'); src.playbackRate.value = f / 1000;
      g.gain.setValueAtTime(n[4] * 5, at); g.gain.setTargetAtTime(0, at + n[3], 0.09);      // 다음 음과 뭉개지지 않게 제 길이 뒤에는 빨리 사라진다
      src.connect(g); g.connect(fx); src.start(at); src.stop(at + n[3] + 0.5);
    } } catch (e) { fault(e); }
  }
  const tock = () => { if (audible()) try { shot('tock', 1); } catch (e) { fault(e); } };      // 남은 시간 5초(clock_moon.js)
  Object.assign(G, { soundTick, chime, tock });
};

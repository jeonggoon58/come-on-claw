'use strict';
PC.initClaw = function (G) {
  const PCX = window.PC;
  const partName = (n) => PCX.lang !== 'ko' ? PCX.T('부위:' + n) : n;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const {
    CFG, state, dolls, view, clamp, lerp,
    CH_X, CH_Z, FENCE_H, TIP_DY, OPEN, HOME, REST_Y,
    GX_MIN, GX_MAX, GZ_MIN, GZ_MAX,
    hubX, hubZ, updateTips, scene, spawnOne, spawnDolls, rig,
    inp, clearInput, readInput, toast, toastEl, popupEl, showPopup, save, have, winNote,
  } = G;
  const now = G.now || (() => performance.now());
  const RIG = PCX.RIG, { B } = rig, RC = RIG.C, TOP_L = G.RAIL_Y - REST_Y - RIG.TOP, GRIP_SHUT = RIG.SHUT;      // TOP_L = 다 감았을 때 줄의 길이

  const GRIP = {
    grab: 0.85,        // 오므리는 동안의 힘은 적어도 이만큼(약하게 눌러도 집게는 다 오므려진다). 들기 시작하면 게이지의 세기로 바뀐다
    ease: 0.25,        // 바뀌는 데 걸리는 시간
    hold: 0.45,        // 무게의 이만큼을 집게가 받치고 다른 것이 받치지 않으면 "들었다"
    lose: 0.12,        // 이보다 덜 받치면 "놓쳤다"
    top: 0.32,         // 맨 위에서 덜컹하고 떠나기까지
    soft: 0.75,        // 놓쳤을 때 힘이 이보다 약했으면 힘 탓이라고 알려 준다
    lift: 1.3, full: 1.1, // 들어 올리는 동안의 배율(full 까지만). 실제 기계처럼 꽉 들고, 나르는 동안 출구에 가까워질수록 힘이 빠진다
    fade: 2.5, by: 0.5,  // 길의 by 만큼 갔을 때의 배율 = 1 − 세기의 모자란 만큼 × fade. 세게 쥐었으면 끝까지 버티고, 약하게 쥐었을수록 일찍 떨어뜨린다.
    limp: 0.3,         // 세기가 이보다 약하면 손가락을 벌리는 용수철이 이기기 시작한다. 그래서 배드는 밑을 받쳤어도 손가락이 스르르 벌어지며 빠진다
    curve: 1.6,        // 게이지가 가운데에서 벗어날수록 힘이 얼마나 빨리 줄어드는지
    snug: 0.2, slide: 0.7,   // 이 안이면 딱 맞게 집은 것 / 이만큼 벗어나면 옆만 집은 것
    edge: 0.25, ear: 0.9, mend: 0.35,    // 옆만 집었을 때 남는 힘의 비율 / 귀·꼬리가 물렸을 때는 적어도 이만큼 / 다 오므린 뒤의 자리를 섞는 비율(손가락이 가운데로 모아 준 만큼은 쳐 준다)
  };
  const REL = { wait: 0.08, open: 0.08, pull: 1.6, calm: 9 };
  const PARTS = {
    chick: [
      { name: '머리털', a: [0, 0.95, 0], b: [0, 1.32, 0], rad: 0.09, k: 0.6 },
      { name: '날개', a: [0.63, -0.04, -0.04], b: [0.97, -0.68, -0.04], rad: 0.16, k: 0.85, twin: true },
    ],
    bunny: [
      { name: '긴 귀', a: [-0.24, 0.85, -0.05], b: [-0.43, 1.87, -0.05], rad: 0.16, k: 1.15 },
      { name: '접힌 귀', a: [0.28, 0.85, -0.05], b: [0.4, 1.46, 0.05], rad: 0.17, k: 1.05 },
    ],
    cat: [
      { name: '귀', a: [0.34, 0.8, 0.2], b: [0.45, 1.1, 0.2], rad: 0.15, k: 0.9, twin: true },
      { name: '꼬리', a: [0.34, -0.5, -0.64], b: [0.34, 0.24, -1.0], rad: 0.13, k: 1.1 },
    ],
    bear: [{ name: '귀', a: [0.42, 0.76, 0.06], b: [0.53, 0.96, 0.06], rad: 0.21, k: 1.15, twin: true }],
    frog: [
      { name: '볼록 눈', a: [0.38, 0.76, 0.24], b: [0.46, 0.94, 0.29], rad: 0.25, k: 1.2, twin: true },
      { name: '왕관', a: [0.07, 0.97, -0.1], b: [0.16, 1.27, -0.1], rad: 0.19, k: 0.8 },
    ],
    star: [0, 1, 2, 3, 4].map((i) => { const a = Math.PI / 2 + i * Math.PI * 0.4, x = Math.cos(a), y = Math.sin(a); return { name: '별 모서리', a: [x * 0.72, y * 0.72, 0], b: [x * 1.14, y * 1.14, 0], rad: 0.2, k: 0.9 }; }),
  };
  for (const id in PCX.MORE || {}) PARTS[id] = PCX.MORE[id].parts;      // 새 인형(dolls_more.js)
  const gripParts = {};
  for (const id in PARTS) {
    gripParts[id] = [];
    for (const p of PARTS[id]) {
      gripParts[id].push(p);
      if (p.twin) gripParts[id].push(Object.assign({}, p, { a: [-p.a[0], p.a[1], p.a[2]], b: [-p.b[0], p.b[1], p.b[2]] }));
    }
  }

  const s = state;
  s.fs = [OPEN, OPEN, OPEN];           // 발톱마다 벌어진 정도 = 끝의 반지름 (claw_rig.js 의 updateTips 가 각도로 바꾼다)
  s.zone = 1;                          // 자리에 따른 힘(출구에서 멀수록 세다). 잡는 순간의 자리로 정해진다
  s.way = 0; s.far = s.left = 1;       // 나른 정도(0 = 떠날 때, 1 = 출구), 떠날 때 출구까지의 거리, 나르는 동안 남은 힘의 비율
  s.gripName = '';                     // 화면 안내용: 잡은 부위 이름
  const _l = { x: 0, y: 0, z: 0 };
  s.fit = 1; s.main = null;            // 집은 모양(1 = 딱 맞게 감쌌다)과 그 인형
  const fitOf = (off) => { const u = clamp((off - GRIP.snug) / (GRIP.slide - GRIP.snug), 0, 1); return lerp(1, GRIP.edge, u * (2 - u) * 0.5 + u * 0.5); };
  const push = () => { const p = s.power === undefined ? 1 : s.power; return p > 1.1 ? 1.1 + (p - 1.1) * s.fit * s.fit : p; };
  const grade = () => push() * s.zone * s.fit;
  const power = (k) => {      // 잡기 게이지(gauge_moon.js)가 정한 쥐는 세기의 배율(게이지가 없으면 1) × 자리에 따른 힘 × 집은 모양. 0 보다 작으면 벌어진다
    const g = grade() * (k === undefined ? 1 : k), f = (x) => Math.pow(x, GRIP.curve) * 1.06 - 0.06;
    return g < GRIP.limp ? Math.max(f(GRIP.limp) - (GRIP.limp - g) * 1.6, -0.06) : f(g);
  };
  const firm = () => Math.max(1, Math.min(1 + (GRIP.lift - 1) * clamp((grade() - 0.25) / 0.2, 0, 1), GRIP.full / grade()));      // 들어 올릴 때의 배율. 배드에는 힘이 실리지 않는다
  const short = () => (s.power === undefined || s.power >= 1 ? 1 - s.fit : Math.max(1 - grade(), 0));      // 모자란 세기. 딱 맞게 집은 퍼펙트는 출구 앞에서 잡아도 0 이라 끝까지 버틴다
  const fromExit = () => Math.hypot(Math.max(s.gx - CH_X, 0), Math.max(CH_Z - s.gz, 0));      // 수레에서 출구 구멍까지
  const setSpread = () => { s.spread = (s.fs[0] + s.fs[1] + s.fs[2]) / 3; };

  function probe(x, z) {
    const keep = [s.clawY, s.sx, s.sz, s.fs, s.tx, s.tz, s.yaw];
    s.sx = x - s.gx; s.sz = z - s.gz; s.fs = [OPEN, OPEN, OPEN]; s.tx = s.tz = s.yaw = 0;
    try {
      let y = FENCE_H; for (const d of dolls) if (Math.hypot(d.x - x, d.z - z) < d.r + OPEN + 3) y = Math.max(y, d.y + d.r);
      s.clawY = Math.min(REST_Y, y + TIP_DY + 1);
      for (updateTips(); s.clawY > 2 && !rig.hits(); updateTips()) s.clawY -= 0.2;
      return s.clawY;
    } finally { [s.clawY, s.sx, s.sz, s.fs, s.tx, s.tz, s.yaw] = keep; updateTips(); }
  }

  function under() {
    let m = null; for (const d of dolls) if (!d.noClaw && Math.hypot(d.x - hubX(), d.z - hubZ()) < RC.near * d.r && (!m || d.y > m.y)) m = d;
    return m;
  }
  function crowd() {
    const u = s.under; if (u && u.perched) return false;
    for (const d of dolls) if (d !== u && !d.perched && (u || d.y > d.r + 1.5) && Math.hypot(d.x - hubX(), d.z - hubZ()) < d.r + OPEN + 0.5) return true;
    return false;
  }

  function carry(dt) {
    let best = null;
    for (const d of dolls) if (d.grip && !d.lost && d.sup > GRIP.hold && d.low < 0.35 && (!best || d.sup > best.sup)) best = d;
    if (!s.held && best) {
      const d = best; d.held = true; s.held = d; s.told = true; s.heldFor = 0;
      s.gripName = d.supP > 0.5 * d.sup && d.limbName ? d.limbName.name : '';
      if (s.gripName) toast(PCX.T('{part} 잡았다!', { part: partName(s.gripName) }));
      return;
    }
    const d = s.held; if (!d) return;
    s.heldFor += dt;
    s.bare = d.sup < GRIP.lose ? s.bare + dt : 0;
    if (d.grip && d.free < 0.05 && s.bare < 0.4) return;      // 덜컹하며 잠깐 뜬 것은 놓친 게 아니다
    rig.local(d.x, d.y, d.z, _l);
    const why = s.gripName ? 'part' : s.fit < 0.8 ? 'side' : s.phase === 'return' && s.left < 0.95 ? 'fade' : power() < GRIP.soft ? 'soft' : Math.hypot(_l.x, _l.z) > 0.35 * d.r ? 'side' : 'edge';
    d.held = false; d.lost = true; s.held = null; s.slipAt = s.time;
    if (!d.grip) { d.lost = false; d.noClaw = true; }
    if (G.onLose) G.onLose(why, d);
    toast(why === 'part' ? PCX.T('{part} 놓쳤다', { part: cap(partName(s.gripName)) }) : PCX.T(why === 'fade' ? '가다가 놓쳤다' : why === 'soft' ? (G.gauge && G.gauge.grade === 'great' ? (s.zone < 0.95 ? '출구 근처는 힘이 약함' : '미끄러졌다') : '힘이 약했다') : why === 'side' ? '중심을 벗어났다' : '한쪽만 걸렸다'));
  }
  function miss() {
    s.told = true;
    toast(s.fenceHit ? PCX.T('칸막이에 걸렸다') : PCX.T('빗나갔다'));
    if (G.onLose) G.onLose(s.fenceHit ? 'snag' : 'miss');
  }
  const past = (v, a, b) => v < a ? v - a : v > b ? v - b : 0;
  const offOf = (o) => { rig.local(o.x - past(o.x, GX_MIN, GX_MAX), o.y, o.z - past(o.z, GZ_MIN, GZ_MAX), _l); return Math.hypot(_l.x, _l.z) / o.r; };
  function shape() {
    let m = null; for (const d of dolls) if (d.grip && d.nt > 0 && (!m || d.off < m.off)) m = d;
    if (m) m.off = lerp(m.off, offOf(m), GRIP.mend);
    s.main = m; s.fit = m ? Math.max(fitOf(m.off), m.limbName ? GRIP.ear : 0) : 1;
  }
  function release() {
    const d = s.held;
    for (const o of dolls) if (o.grip) { o.grip = o.lost = false; o.noClaw = true; }
    if (d) { d.held = false; s.held = null; s.dropped = d; }
  }

  function tryGrab() {
    if (s.phase !== 'idle' || s.dex || s.paused) return;
    const t = now();
    if (t - s.dexClosedAt < 300 || t - s.refillAt < 300) return;
    if (!s.free && s.coins <= 0) {
      s.coins = CFG.startCoins; save();
      s.refillAt = t;
      toast(PCX.T('코인 {n}개 충전!', { n: CFG.startCoins }));
      return;
    }
    if (s.queue > 0 || s.guard > 0) { toast(PCX.T('인형 채우는 중')); return; }
    if (!s.free) { s.coins--; save(); }
    clearInput();
    if (B.on) rig.stop();
    s.calm = true;                     // 이제부터 인형은 직접 밀릴 때만 움직인다(physics.js). 배치를 새로 깔면(rig.reset) 풀린다
    s.phase = 'drop'; s.timer = s.way = 0; s.left = s.fit = 1; s.main = null; s.paid = s.told = false; s.fenceHit = s.armHit = false; s.bare = 0;
    if (G.onGrab) G.onGrab();
  }

  function update(dt) {
    s.time += dt;
    if (B.on && s.phase === 'idle') rig.stop();
    plunge(dt);
    if (s.guard > 0) {
      s.guard -= dt;
      if (s.queue === 0 && dolls.length && dolls.every((o) => o.asleep)) s.guard = 0;
    }
    if (s.toastT > 0 && (s.toastT -= dt) <= 0) toastEl.classList.remove('show');
    if (s.popupT > 0 && (s.popupT -= dt) <= 0) popupEl.classList.remove('show');
    if (s.saveFailed && !s.saveWarned && s.phase === 'idle' && s.toastT <= 0 && s.popupT <= 0 &&
        !dolls.some((o) => !o.held && o.vy < -5 && o.x < CH_X && o.z > CH_Z)) {
      s.saveWarned = true;
      toast(PCX.T('저장하지 못했습니다'));
      s.toastT = 3;
    }
    if (s.queue > 0 && (s.spawnT -= dt) <= 0) {
      if (spawnOne(s.spawnT < -1)) { s.queue--; s.spawnT = 0.16; }
      s.guard = 3;
    }

    let vx = 0, vz = 0;
    if (s.phase === 'idle') {
      if (s.queue > 0 || s.guard > 0) clearInput();
      else {
        readInput();
        if (inp.x || inp.y) {
          const c = Math.cos(view.az), sn = Math.sin(view.az), right = inp.x, fwd = -inp.y;
          vx = (right * c - fwd * sn) * CFG.railSpeed;
          vz = (-right * sn - fwd * c) * CFG.railSpeed;
        }
      }
    } else if (s.phase === 'return' && !s.held && (readInput(), inp.x || inp.y)) {      // 빈손으로 돌아오는 길에 조이스틱을 새로 밀면 그 자리에서 바로 다시 겨눈다
      s.phase = 'open'; s.timer = 0; s.empty = s.quick = true; s.from = s.fs.slice();
    } else if (s.phase === 'return' && !(s.held && s.timer < GRIP.top)) {
      const rs = s.held ? CFG.returnSpeed : CFG.returnSpeedEmpty;
      const dx = HOME.x - s.gx, dz = HOME.z - s.gz, dist = Math.hypot(dx, dz);
      if (dist <= rs * dt) { s.gx = HOME.x; s.gz = HOME.z; }
      else { vx = dx / dist * rs; vz = dz / dist * rs; }
    }
    if (vx || vz) {
      const nx = clamp(s.gx + vx * dt, GX_MIN, GX_MAX), nz = clamp(s.gz + vz * dt, GZ_MIN, GZ_MAX);
      if (nx === s.gx) vx = 0;
      if (nz === s.gz) vz = 0;
      s.gx = nx; s.gz = nz;
    }
    const gain = s.phase !== 'return' ? CFG.swayGainMove : s.held ? CFG.swayGain : CFG.swayGainEmpty, knock = B.on ? 0 : rig.sway(s, vx, vz, dt, gain);
    if (knock > 7 && G.onKnock) G.onKnock(knock);
    if (s.phase === 'return' && !s.held && !B.on) { const k = Math.exp(-2.5 * dt); s.svx *= k; s.svz *= k; }      // 빈손으로 돌아올 때는 남은 흔들림을 빨리 재운다(다음 조준을 방해하지 않게)

    switch (s.phase) {
      case 'drop':
        if (!B.on) {                      // 아직 허공: 줄이 풀리는 만큼 내려간다
          for (let i = 0; i < 3; i++) s.fs[i] = OPEN;
          s.clawY -= CFG.dropSpeed * dt; updateTips();
          if (rig.hits()) { rig.start(); s.zone = rig.zoneAt(hubX(), hubZ()).k; s.landed = 0; s.under = under(); s.underY = s.under ? s.under.y : 0; B.soft = s.gentle = crowd(); B.aim = s.under; B.press = s.gentle ? RC.land : RC.g; }
        } else {
          s.landed += dt;
          const u = s.gentle && s.under, high = u ? s.clawY - TIP_DY - Math.max(u.y, s.underY - RC.sink * u.r) + RC.tip * u.r : 0;      // 발톱 끝이 멈출 높이보다 얼마나 위인지. 인형이 눌려 내려가면 조금만(sink) 따라간다
          if (!s.paid && u) B.press = lerp(RC.land, RC.press, clamp(high / 1.5, 0, 1) * clamp((s.landed - 0.1) / RC.dig, 0, 1));
          if (!s.paid) { const wait = u && high > 0.3; if (!wait || B.slack < 1) B.L += (s.gentle ? RC.pay : CFG.dropSpeed) * dt;      // 옆 인형에 얹혀 아직 높으면 줄이 늘어져도 멈추지 않고 눌러 내려간다
            if ((u && (high <= 0 || B.seat > RC.seat)) || (B.slack > RC.slack && !wait) || s.landed > (s.gentle ? RC.wait : 0.7) || (s.clawY <= 1.2 && hubX() < CH_X && hubZ() > CH_Z)) { s.paid = true; s.timer = 0; B.press = RC.land; } }      // 출구 구멍 위에서는 바닥 높이까지만(기계 밑으로 사라지지 않게)
          else if ((s.timer += dt) > RC.settle) { s.phase = 'close'; s.timer = 0; s.still = 0; for (const o of dolls) if (o.grip || Math.hypot(o.x - hubX(), o.z - hubZ()) < o.r + OPEN + 2) o.off = offOf(o); }
          B.goal = rig.OPEN_TH;
          if (B.fence) s.fenceHit = true;
        }
        break;
      case 'close': {
        s.timer += dt;
        B.goal = rig.SHUT_TH; B.squeeze = Math.max(power(), GRIP.grab);
        s.still = B.a > rig.SHUT_TH + 0.02 && Math.abs(B.da) > 0.25 ? 0 : s.still + dt;
        if ((s.still > 0.1 && s.timer > 0.35) || s.timer > 1) { s.phase = 'rise'; s.timer = s.pull = s.winch = s.way = 0; shape(); }
        break;
      }
      case 'rise': {
        s.pull += dt; if (B.slack < 0.05) s.timer += dt;
        B.squeeze = lerp(Math.max(power(), GRIP.grab), power(firm()), Math.min(s.pull / GRIP.ease, 1));
        const load = B.load > 0.1, v = B.slack > 0.05 ? 24 : load ? CFG.riseSpeed * Math.min(1, 0.2 + s.timer * 3.2) : CFG.riseSpeedEmpty;
        s.winch += clamp(v - s.winch, -90 * dt, 90 * dt);
        B.L = Math.max(B.L - s.winch * dt, TOP_L);
        carry(dt);
        if (!s.told && s.timer > 0.45 && !load) miss();
        if (B.L <= TOP_L) { s.phase = 'return'; s.timer = 0; s.far = Math.max(fromExit(), 0.1); if (!s.told && !load) miss(); }
        break;
      }
      case 'return':
        s.timer += dt; s.way = 1 - clamp(fromExit() / s.far, 0, 1); const k = lerp(firm(), Math.max(1 - short() * GRIP.fade, 0), Math.min(s.way / GRIP.by, 1)); B.squeeze = power(k); s.left = Math.min(k, 1); carry(dt);
        if (B.on && !s.held && !(B.load > 0.1) && s.timer > 0.15) rig.stop();      // 빈손이면 다시 얌전한 흔들이로
        if (Math.hypot(HOME.x - s.gx, HOME.z - s.gz) === 0) { s.phase = 'release'; s.timer = 0; s.empty = !s.held; }
        break;
      case 'release':
        s.timer += dt; if (s.held) carry(dt);
        if (s.timer > (s.empty ? 0.15 : REL.wait)) { s.phase = 'open'; s.timer = 0; s.from = s.fs.slice(); }
        break;
      case 'open': {
        s.timer += dt;
        const k = Math.min(s.timer / (s.empty ? 0.25 : REL.open), 1);
        if (B.on) { B.goal = rig.OPEN_TH; B.squeeze = 1; } else for (let i = 0; i < 3; i++) s.fs[i] = lerp(s.from[i], OPEN, k);
        setSpread();
        if (s.timer <= dt * 1.5) release();
        if (s.timer > (s.empty ? 0.3 : 0.5)) {
          rig.stop(); s.phase = 'idle'; s.fs = [OPEN, OPEN, OPEN]; setSpread();
          for (const o of dolls) o.noClaw = false;
          if (!s.quick && !s.empty) clearInput();      // 빈손이면 그사이에 새로 누른 조이스틱을 그대로 이어 받는다
          s.quick = false;
        }
        break;
      }
    }
    if (B.on) { rig.solve(dt); setSpread(); }
    else {
      if ((s.phase === 'return' || s.phase === 'release') && s.fs[0] > GRIP_SHUT) { const f = Math.max(s.fs[0] - 11 * dt, GRIP_SHUT); s.fs = [f, f, f]; setSpread(); }
      s.clawY += (REST_Y - s.clawY) * (s.phase === 'drop' ? 0 : Math.min(1, dt * 9));
      rig.lean(dt); updateTips();
    }
    rig.pace(dt);
    const bump = rig.takeBump(); if (bump > 3 && G.onBump) G.onBump(bump);
  }

  function plunge(dt) {
    const d = s.dropped;
    if (!d) return;
    if (d.held || dolls.indexOf(d) < 0 || !(d.x < CH_X && d.z > CH_Z)) { s.dropped = null; return; }
    d.vy -= CFG.gravity * REL.pull * dt;
    const k = Math.exp(-REL.calm * dt); d.vx *= k; d.vz *= k;
  }

  function checkWins() {
    for (let i = dolls.length - 1; i >= 0; i--) {
      const d = dolls[i];
      if (d.held || d.y >= -d.r - 5) continue;
      dolls.splice(i, 1);
      scene.remove(d.mesh);
      if (d.type.star) { if (G.onStar) G.onStar(d); continue; }      // 별 인형: 도감에 넣지 않는다
      const n = have(d.type) + 1;
      s.collection[d.type.id] = n;
      if (G.ghost && G.ghost()) { s.ghost = s.ghost || {}; s.ghost[d.type.id] = (s.ghost[d.type.id] || 0) + 1; }
      save();
      s.lastWon = d;                   // 라운드가 "어느 인형이" 나왔는지 본다
      showPopup(d.type, winNote(d.type, n));
      try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) { /* 무시 */ }
    }
    if (dolls.length + s.queue < CFG.refillBelow && s.phase === 'idle' && !(s.time - s.slipAt < 1.5)) spawnDolls(CFG.refillCount);
  }

  Object.assign(G, { tryGrab, update, checkWins, gripParts, probe, GRIP, REL });
};

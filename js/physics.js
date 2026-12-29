'use strict';
PC.initPhysics = function (G) {
  const {
    THREE, CFG, state, dolls, tips, clamp, lerp,
    XW, ZW, CH_X, CH_Z, FENCE_H, TIP_R, TIP_DY, DIRS, FLOOR, FENCE,
    HUB_MIN_X, HUB_MAX_X, HUB_MIN_Z, HUB_MAX_Z, TIP_LIM_X, TIP_LIM_Z,
  } = G;
  const _axis = new THREE.Vector3(), _q = new THREE.Quaternion();
  const rig = G.rig = PC.initRig ? PC.initRig(G) : null;      // 새 집게의 뼈대(claw_rig.js). 없으면(index.html) 전의 집게다

  const hubX = () => clamp(state.gx + state.sx, HUB_MIN_X, HUB_MAX_X);
  const hubZ = () => clamp(state.gz + state.sz, HUB_MIN_Z, HUB_MAX_Z);
  function overFence(hx, hz) {
    for (const b of FENCE) {
      if (hx > b.x0 - 1.5 && hx < b.x1 + 1.5 && hz > b.z0 - 1.5 && hz < b.z1 + 1.5) return true;
    }
    return false;
  }
  function fenceReach(hx, hz, D) {
    let best = Infinity;
    for (const b of FENCE) {
      let t0 = 0, t1 = Infinity, a, c;
      if (Math.abs(D.x) < 1e-6) {
        if (hx <= b.x0 - TIP_R || hx >= b.x1 + TIP_R) continue;
      } else {
        a = (b.x0 - TIP_R - hx) / D.x; c = (b.x1 + TIP_R - hx) / D.x;
        t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c));
      }
      if (Math.abs(D.z) < 1e-6) {
        if (hz <= b.z0 - TIP_R || hz >= b.z1 + TIP_R) continue;
      } else {
        a = (b.z0 - TIP_R - hz) / D.z; c = (b.z1 + TIP_R - hz) / D.z;
        t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c));
      }
      if (t0 <= t1 && t0 < best) best = t0;
    }
    return best;
  }
  const FOLD_H = 2.5;   // 발끝이 칸막이 윗면보다 이만큼 높은 곳부터 팔이 서서히 접힌다
  const ELBOW_OUT = 1.6, ELBOW_DY = 2.6;   // 팔꿈치: 발끝보다 바깥으로 1.6, 집게 중심보다 2.6 아래
  const SHOULDER_OUT = 0.9, SHOULDER_DY = 0.6;   // 어깨: 몸통 중심에서 바깥으로 0.9, 집게 중심보다 0.6 아래
  const ARM_R = 0.3;    // 팔 막대 굵기 (scene.js 의 seg(0.3) 과 같다)
  function updateTips() {
    const hx = hubX(), hz = hubZ(), y = state.clawY - TIP_DY;
    const k = clamp((FENCE_H + TIP_R + FOLD_H - y) / FOLD_H, 0, 1);
    const canFold = k > 0 && !overFence(hx, hz);
    for (let i = 0; i < 3; i++) {
      let e = state.fs ? state.fs[i] : state.spread, fold = 0;   // fs: 발톱마다 따로 벌어진 정도(grip_moon.js). 없으면 전처럼 셋이 같다
      if (canFold) {
        const reach = Math.max(fenceReach(hx, hz, DIRS[i]) - 0.02, 0);
        if (reach < e) { e = lerp(e, reach, k); fold = k; }
      }
      tips[i].x = clamp(hx + DIRS[i].x * e, -TIP_LIM_X, TIP_LIM_X);
      tips[i].z = clamp(hz + DIRS[i].z * e, -TIP_LIM_Z, TIP_LIM_Z);
      const up = state.up ? state.up[i] : 0;   // 인형 위에 얹혀 접혀 올라간 만큼(grip_moon.js)
      tips[i].y = y + up;
      tips[i].fold = fold;
      const out = ELBOW_OUT * (1 - fold) + up * 0.25;
      tips[i].ex = clamp(tips[i].x + DIRS[i].x * out, -XW + 0.4, XW - 0.4);
      tips[i].ez = clamp(tips[i].z + DIRS[i].z * out, -ZW + 0.4, ZW - 0.4);
      tips[i].ey = state.clawY - ELBOW_DY + up * 0.7;
      tips[i].ux = hx + DIRS[i].x * SHOULDER_OUT;
      tips[i].uz = hz + DIRS[i].z * SHOULDER_OUT;
      tips[i].uy = state.clawY - SHOULDER_DY;
    }
  }

  function upperArmHits(d) {
    const rr = d.r + ARM_R;
    for (const t of tips) {
      const ax = t.ex - t.ux, ay = t.ey - t.uy, az = t.ez - t.uz;
      const len2 = ax * ax + ay * ay + az * az;
      const u = len2 > 1e-8 ? clamp(((d.x - t.ux) * ax + (d.y - t.uy) * ay + (d.z - t.uz) * az) / len2, 0, 1) : 0;
      const nx = d.x - (t.ux + ax * u), ny = d.y - (t.uy + ay * u), nz = d.z - (t.uz + az * u);
      if (nx * nx + ny * ny + nz * nz < rr * rr) return true;
    }
    return false;
  }

  const SLEEP_V2 = 1.5 * 1.5;   // 이 속도(cm/s)의 제곱보다 느리면 멈춘 것으로 본다
  const SLEEP_T = 0.5;          // 이 시간 동안 계속 멈춰 있으면 고정
  const WAKE_GAP = 1;           // 움직이는 인형이 이 거리 안에 오면 깬다
  const TOUCH = 0.12;           // 이 틈 안이면 맞닿은 것으로 본다 (연달아 깨우기, 받쳐져 있는지 확인)
  let wakeWhy = 'all';
  let solo = false;      // v0.4.33: 이번 걸음에 "무리째" 대신 "그 인형 하나만" 깨울지 (physStep 이 정한다. CFG.wakeTouch 4 에서만 참)
  function wake(d) { if (G.onWake && d.asleep) G.onWake(d, wakeWhy); d.asleep = false; d.rest = 0; d.mv = 1e9; }
  function wakeOne(d, why) { wakeWhy = why; wake(d); wakeWhy = 'all'; }
  function wakeIsland(d, why) {
    if (solo) { wakeOne(d, why || 'all'); return; }
    wakeWhy = why || 'all';
    wake(d);
    wakeWhy = (why || 'all') + '+';
    const stack = [d];
    while (stack.length) {
      const a = stack.pop();
      for (const b of dolls) {
        if (!b.asleep) continue;       // 한 번 깬 인형은 다시 들어오지 않으므로 반드시 끝난다
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, rr = a.r + b.r + TOUCH;
        if (dx * dx + dy * dy + dz * dz < rr * rr) { wake(b); stack.push(b); }
      }
    }
    wakeWhy = 'all';
  }
  function restsOnBox(d, b, top) {
    const nx = d.x - clamp(d.x, b.x0, b.x1), ny = d.y - clamp(d.y, b.y0, top), nz = d.z - clamp(d.z, b.z0, b.z1);
    const d2 = nx * nx + ny * ny + nz * nz, rr = d.r + TOUCH;
    return ny > 0 && d2 < rr * rr && ny * ny > 0.04 * d2;
  }
  function supported(d, fenceTop) {
    if (restsOnBox(d, FLOOR[0], 0) || restsOnBox(d, FLOOR[1], 0)) return true;
    if (restsOnBox(d, FENCE[0], fenceTop) || restsOnBox(d, FENCE[1], fenceTop)) return true;
    let side = 0;
    for (const o of dolls) {
      if (o === d || o.held) continue;
      const dy = d.y - o.y, dx = d.x - o.x, dz = d.z - o.z, rr = d.r + o.r + TOUCH;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= rr * rr) continue;
      if (dy * dy <= 0.04 * d2) side++; else if (dy > 0) return true;
    }
    return side >= 2 && d.mv < 0.1;      // 옆의 인형들 사이에 꼭 끼어 멈춘 인형(받침이 없다고 보면 끝내 잠들지 못한다)
  }

  let sdt = 1 / 120;   // 지금 진행 중인 걸음의 시간 (physStep 이 채운다)
  function kick(d, dvx, dvy, dvz, s) {
    d.vx += dvx; d.vy += dvy; d.vz += dvz;
    const t = sdt * s;
    d.x += dvx * t; d.y += dvy * t; d.z += dvz * t;
  }

  const JAM = 0.45, squash = (d) => d.jam > 0.2 ? Math.min((d.jam - 0.2) * 1.2, JAM) : 0;
  const inHole = (d) => !d.perched && !d.held && !d.grip && d.x < CH_X - 0.3 * d.r && d.z > CH_Z + 0.3 * d.r;

  function collidePair(a, b) {
    let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const rr = (a.r + b.r) * (a.jam || b.jam ? 1 - Math.max(squash(a), squash(b)) : 1);
    let d2 = dx * dx + dy * dy + dz * dz;
    if (a.asleep !== b.asleep && d2 < (rr + WAKE_GAP) * (rr + WAKE_GAP)) {
      const mover = a.asleep ? b : a;
      if (state.calm) {      // 집게로 건드린 뒤: 다가오기만 해서는 꿈쩍하지 않고, 부딪쳐 온 빠르기가 calmV 를 넘을 때 그 인형 하나만 밀린다
        if (d2 < rr * rr) { const c = a.asleep ? 1 : -1, v = -((b.vx - a.vx) * dx + (b.vy - a.vy) * dy + (b.vz - a.vz) * dz) / (Math.sqrt(d2) || 1); if (v > CFG.calmV && c) wakeOne(a.asleep ? a : b, 'near'); }
      } else if (mover.mv > SLEEP_V2) wakeIsland(a.asleep ? a : b, 'near');
    }
    if (d2 >= rr * rr) return;
    const ia = a.held || a.grip || a.asleep ? 0 : 1 / a.m, ib = b.held || b.grip || b.asleep ? 0 : 1 / b.m;
    const isum = ia + ib;
    if (!isum) return;
    const wa = ia / isum, wb = ib / isum;   // 두 인형이 나눠 갖는 몫(가벼운 쪽이 더 많이 밀린다)
    let nx, ny, nz, d;
    if (d2 < 1e-8) { nx = 0; ny = 1; nz = 0; d = 0; }
    else { d = Math.sqrt(d2); nx = dx / d; ny = dy / d; nz = dz / d; }
    const rvx = b.vx - a.vx, rvy = b.vy - a.vy, rvz = b.vz - a.vz;
    const vn = rvx * nx + rvy * ny + rvz * nz;
    if (vn < 0) {
      const cn = -(vn < -6 ? 1.05 : 1) * vn;     // 서로 다가오던 속도를 이만큼 되돌린다
      const tx = rvx - vn * nx, ty = rvy - vn * ny, tz = rvz - vn * nz;
      const vt = Math.hypot(tx, ty, tz);
      const kMin = CFG.slipDamp >= 0 ? CFG.slipDamp : 0.15;
      const k = vt > 1e-9 ? Math.max(Math.min(CFG.friction * cn / vt, 1), kMin) : 0;
      const ex = cn * nx - k * tx, ey = cn * ny - k * ty, ez = cn * nz - k * tz;   // b 가 a 에 대해 얻는 속도 변화
      const s = Math.min((rr - d) / (-vn * sdt), 1);
      kick(a, -ex * wa, -ey * wa, -ez * wa, s);
      kick(b, ex * wb, ey * wb, ez * wb, s);
      dx = b.x - a.x; dy = b.y - a.y; dz = b.z - a.z;
      d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= 1e-8) { d = Math.sqrt(d2); nx = dx / d; ny = dy / d; nz = dz / d; } else d = 0;
    }
    const corr = Math.max(rr - d - 0.03, 0) * 0.8;
    if (corr > 0) {
      a.x -= nx * corr * wa; a.y -= ny * corr * wa; a.z -= nz * corr * wa;
      b.x += nx * corr * wb; b.y += ny * corr * wb; b.z += nz * corr * wb;
    }
  }

  function collideBox(d, b, top, mu) {
    const px = clamp(d.x, b.x0, b.x1), py = clamp(d.y, b.y0, top), pz = clamp(d.z, b.z0, b.z1);
    let nx = d.x - px, ny = d.y - py, nz = d.z - pz;
    const d2 = nx * nx + ny * ny + nz * nz;
    if (d2 >= d.r * d.r) return;
    let pen;
    if (d2 > 1e-8) {
      const dist = Math.sqrt(d2);
      nx /= dist; ny /= dist; nz /= dist; pen = d.r - dist;
    } else {
      const up = top - d.y, l = d.x - b.x0, r = b.x1 - d.x, bk = d.z - b.z0, fr = b.z1 - d.z;
      const m = Math.min(up, l, r, bk, fr);
      nx = 0; ny = 0; nz = 0;
      if (m === up) ny = 1; else if (m === l) nx = -1; else if (m === r) nx = 1; else if (m === bk) nz = -1; else nz = 1;
      pen = d.r + m;
    }
    d.x += nx * pen; d.y += ny * pen; d.z += nz * pen;
    let vn = d.vx * nx + d.vy * ny + d.vz * nz;
    if (vn < 0) {
      const s = Math.min(pen / (-vn * sdt), 1);   // 이번 걸음에서 닿아 있던 시간의 비율 (kick 설명 참고)
      const j = (1 + (vn < -18 ? (mu && CFG.bounce) || 0.18 : 0)) * vn;      // CFG.bounce: 바닥이 튀는 정도(스테이지 4 의 젤리 바닥, themes.js). 없으면 전과 같은 0.18
      d.vx -= j * nx; d.vy -= j * ny; d.vz -= j * nz;
      vn = d.vx * nx + d.vy * ny + d.vz * nz;
      if (mu) {
        const tx = d.vx - vn * nx, ty = d.vy - vn * ny, tz = d.vz - vn * nz;
        const vt = Math.hypot(tx, ty, tz);
        if (vt > 1e-9) {
          const k = Math.min(mu * -j / vt, 1);
          kick(d, -tx * k, -ty * k, -tz * k, s);
        }
      }
    }
    const dr = (mu && CFG.drag) || 0.02;      // CFG.drag: 얼음 바닥(스테이지 2)은 덜 줄인다
    d.vx -= (d.vx - vn * nx) * dr; d.vy -= (d.vy - vn * ny) * dr; d.vz -= (d.vz - vn * nz) * dr;
    if (ny > 0.7) { d.wx = d.vz / d.r; d.wy *= 0.9; d.wz = -d.vx / d.r; }   // 바닥에서는 구르는 만큼 회전
  }

  const PERCH = 0.34, PERCH_V = 7;
  function perch(d, b, top) {
    if (top !== FENCE_H) { if (!d.perched) return false; top = FENCE_H; }      // 칸막이를 높게 세운 동안에도 이미 걸친 인형은 턱에 얹어 둔다
    if (d.y <= top) return false;
    const dx = d.x - clamp(d.x, b.x0, b.x1), dz = d.z - clamp(d.z, b.z0, b.z1), h2 = dx * dx + dz * dz, m = PERCH * d.r;
    if (h2 > m * m || Math.hypot(d.vx, d.vz) > PERCH_V) return false;
    const pen = Math.sqrt(d.r * d.r - h2) - (d.y - top);
    if (pen < 0) return !!d.perched && pen > -0.3;
    d.y += pen;
    if (d.vy < 0) {
      const s = Math.min(pen / (-d.vy * sdt), 1), j = -d.vy, vt = Math.hypot(d.vx, d.vz);
      d.vy = d.vy < -18 ? -0.1 * d.vy : 0;
      if (vt > 1e-9) { const k = Math.min(0.5 * j / vt, 1); kick(d, -d.vx * k, 0, -d.vz * k, s); }
    }
    d.vx *= 0.94; d.vz *= 0.94; d.perched = true; d.wx = d.vz / d.r; d.wy *= 0.9; d.wz = -d.vx / d.r;
    return true;
  }

  function collideWorld(d, fenceTop) {
    const wx = XW - (G.inset || 0), wz = ZW - (G.inset || 0);      // inset: 배치를 까는 동안만 유리에서 조금 떼어 놓는다(rounds.js)
    if (d.x - d.r < -wx) { d.x = -wx + d.r; if (d.vx < 0) d.vx *= -0.2; }
    if (d.x + d.r > wx) { d.x = wx - d.r; if (d.vx > 0) d.vx *= -0.2; }
    if (d.z - d.r < -wz) { d.z = -wz + d.r; if (d.vz < 0) d.vz *= -0.2; }
    if (d.z + d.r > wz) { d.z = wz - d.r; if (d.vz > 0) d.vz *= -0.2; }
    if (perch(d, FENCE[0], fenceTop) || perch(d, FENCE[1], fenceTop)) return;
    d.perched = false;
    collideBox(d, FENCE[0], fenceTop, 0);
    collideBox(d, FENCE[1], fenceTop, 0);
    collideBox(d, FLOOR[0], 0, CFG.friction);
    collideBox(d, FLOOR[1], 0, CFG.friction);
  }

  function collideTip(d, t) {
    const dx = d.x - t.x, dy = d.y - t.y, dz = d.z - t.z;
    const rr = d.r + TIP_R;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= rr * rr || d2 < 1e-8) return;
    const dist = Math.sqrt(d2), nx = dx / dist, ny = dy / dist, nz = dz / dist;
    const pen = (rr - dist) * 0.5;
    d.x += nx * pen; d.y += ny * pen; d.z += nz * pen;
    const vn = d.vx * nx + d.vy * ny + d.vz * nz;
    if (vn < 0) { d.vx -= vn * nx; d.vy -= vn * ny; d.vz -= vn * nz; }
  }

  function collideArm(d, t) {
    const ax = t.ex - t.x, ay = t.ey - t.y, az = t.ez - t.z;
    const len2 = ax * ax + ay * ay + az * az;
    if (len2 < 1e-8) return;
    const u = clamp(((d.x - t.x) * ax + (d.y - t.y) * ay + (d.z - t.z) * az) / len2, 0, 1);
    const nx = d.x - (t.x + ax * u), ny = d.y - (t.y + ay * u), nz = d.z - (t.z + az * u);
    const rr = d.r + ARM_R;
    if (nx * nx + ny * ny + nz * nz >= rr * rr) return;
    const h = Math.hypot(nx, nz);
    if (h < 1e-6) return;                // 막대 바로 위나 아래: 밀 방향이 없으므로 그대로 둔다
    const push = Math.min((Math.sqrt(rr * rr - ny * ny) - h) * 0.5, 0.1);
    const ux = nx / h, uz = nz / h;
    d.x += ux * push; d.z += uz * push;
    const vn = d.vx * ux + d.vz * uz;
    if (vn < 0) { d.vx -= vn * ux; d.vz -= vn * uz; }
  }

  const TOUCH_PAD = 0.1;
  function clawWakes(d, pad) {
    if (rig) { const p = d.poke; d.poke = false; return p || rig.touches(d); }
    for (const t of tips) {
      const dx = d.x - t.x, dy = d.y - t.y, dz = d.z - t.z, rt = d.r + TIP_R + pad;
      if (dx * dx + dy * dy + dz * dz < rt * rt) return true;
      const ax = t.ex - t.x, ay = t.ey - t.y, az = t.ez - t.z;
      const len2 = ax * ax + ay * ay + az * az;
      if (len2 < 1e-8) continue;
      const u = clamp((dx * ax + dy * ay + dz * az) / len2, 0, 1);
      const nx = dx - ax * u, ny = dy - ay * u, nz = dz - az * u, ra = d.r + ARM_R + pad;
      if (nx * nx + ny * ny + nz * nz < ra * ra) return true;
    }
    return false;
  }

  function physStep(dt) {
    const fenceTop = state.guard > 0 ? 200 : FENCE_H;
    const live = state.phase !== 'idle';   // 집게가 움직이는 동안에는 아무도 재우지 않는다
    const wt = live ? CFG.wakeTouch | 0 : 0;
    const touch = wt > 0;
    solo = wt >= 4;
    sdt = dt;
    if (touch) {
      const pad = wt >= 3 ? 0 : TOUCH_PAD;
      for (const d of dolls) {
        if (!d.asleep) continue;
        const why = d.held ? 'held' : !d.noClaw && clawWakes(d, pad) ? 'claw' : '';
        if (!why) continue;
        if (wt >= 2) wakeOne(d, why); else wakeIsland(d, why);
      }
    }
    for (const d of dolls) {
      if (d.grip) continue;      // 집게에 닿은 인형은 claw_rig.js 가 집게와 같이 움직인다
      if (d.held && !G.rig) {
        d.vx = (d.x - d.lx) / dt; d.vy = (d.y - d.ly) / dt; d.vz = (d.z - d.lz) / dt;
        continue;
      }
      if (d.asleep) {
        if (live && !touch) wake(d);
        else { d.vx = d.vy = d.vz = 0; d.wx = d.wy = d.wz = 0; continue; }
      }
      d.vy -= CFG.gravity * dt;
      d.vx *= 0.998; d.vy *= 0.999; d.vz *= 0.998;
      if (d.vy < -90) d.vy = -90;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const w = Math.hypot(d.wx, d.wy, d.wz);
      if (w > 1e-4) {
        _axis.set(d.wx / w, d.wy / w, d.wz / w);
        _q.setFromAxisAngle(_axis, w * dt);
        d.q.premultiply(_q).normalize();
      }
      d.wx *= 0.97; d.wy *= 0.97; d.wz *= 0.97;
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < dolls.length; i++) {
        for (let j = i + 1; j < dolls.length; j++) collidePair(dolls[i], dolls[j]);
      }
      for (const d of dolls) {
        if (d.held || d.grip || d.asleep) continue;
        if (!d.noClaw) { if (rig) rig.collide(d, dt); else for (const t of tips) { collideTip(d, t); collideArm(d, t); } }
        collideWorld(d, fenceTop);
      }
    }
    const inv = 1 / (dt * dt);
    const join = CFG.sleepJoin | 0;
    const sv2 = CFG.sleepV > 0 ? CFG.sleepV * CFG.sleepV : SLEEP_V2;
    let ready = false;
    for (const d of dolls) {
      const ex = d.x - d.lx, ey = d.y - d.ly, ez = d.z - d.lz;
      d.mv = (ex * ex + ey * ey + ez * ez) * inv;
      d.lx = d.x; d.ly = d.y; d.lz = d.z;
      if (inHole(d)) { d.jam = (d.jam || 0) + (d.mv < 16 ? dt : 0); d.rest = 0; if (d.asleep) wakeOne(d, 'drop'); continue; }      // 출구 안에서는 재우지 않는다
      d.jam = 0;
      if ((live && !state.calm && !(touch && d.asleep)) || d.held || d.grip || d.mv > sv2) { d.rest = 0; continue; }
      if (d.asleep) {
        if (!supported(d, fenceTop)) { if (state.calm) wakeOne(d, 'drop'); else wakeIsland(d, 'drop'); }
        continue;
      }
      if ((d.rest += dt) >= (state.calm ? 0.2 : SLEEP_T)) {
        if (!supported(d, fenceTop)) d.rest = 0;
        else if (join) ready = true;
        else {
          d.asleep = true;
          d.vx = d.vy = d.vz = 0; d.wx = d.wy = d.wz = 0;
        }
      }
    }
    if (ready) sleepJoined(join);
  }

  function sleepJoined(mode) {
    for (const d of dolls) d._sj = false;
    for (const d of dolls) {
      if (d._sj || d.asleep || d.held || d.rest < SLEEP_T) continue;
      const grp = [d], sleepers = [];
      d._sj = true;
      for (let i = 0; i < grp.length; i++) {
        const a = grp[i];
        for (const b of dolls) {
          if (b === a || b.held || b._sj) continue;
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, rr = a.r + b.r + TOUCH;
          if (dx * dx + dy * dy + dz * dz >= rr * rr) continue;
          if (b.asleep) sleepers.push(b);
          else { b._sj = true; grp.push(b); }
        }
      }
      if (grp.some((a) => a.rest < SLEEP_T)) continue;      // 무리 가운데 아직 덜 멈춘 인형이 있다
      if (mode >= 2 && sleepers.length) {
        for (const b of sleepers) if (b.asleep) wakeIsland(b, 'join');
        for (const a of grp) a.rest = 0;
        continue;
      }
      for (const a of grp) { a.asleep = true; a.vx = a.vy = a.vz = 0; a.wx = a.wy = a.wz = 0; }
    }
  }

  Object.assign(G, { hubX: rig ? rig.hubX : hubX, hubZ: rig ? rig.hubZ : hubZ, updateTips: rig ? rig.updateTips : updateTips, upperArmHits, physStep });
};

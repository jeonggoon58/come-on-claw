'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const S = [1, -0.55], E = [2.3, -3], M = [2.6, -5.2], T = [0.35, -7.2];
  const RIG = P.RIG = { S, E, M, T, L: Math.hypot(T[0] - S[0], T[1] - S[1]), A0: Math.atan2(T[0] - S[0], S[1] - T[1]), SHUT: 0.4, MAX: 5.35, HUB_R: 1.22, K: 0.86, TOP: 1.5 };
  const XW = P.XW, ZW = P.ZW;
  Object.assign(P, {
    OPEN: 4.9, CLOSED: 1.2, TIP_R: 0.4, HUB_B: 1.2,
    GX_MIN: -XW + 4.6, GX_MAX: XW - 4.6, GZ_MIN: -ZW + 5.3, GZ_MAX: ZW - 3.4,
    HUB_MIN_X: -XW + 4.2, HUB_MAX_X: XW - 4.2, HUB_MIN_Z: -ZW + 4.9, HUB_MAX_Z: ZW - 2.8,
    TIP_LIM_X: XW - 0.4, TIP_LIM_Z: ZW - 0.4,
  });
  RIG.turn = (e) => Math.asin(Math.max(-1, Math.min(1, (e - S[0]) / RIG.L))) - RIG.A0;      // 끝의 반지름 → 돈 각도
  RIG.radius = (th) => S[0] + RIG.L * Math.sin(th + RIG.A0);                                 // 돈 각도 → 끝의 반지름
  RIG.depth = (e) => -S[1] + RIG.L * Math.cos(RIG.turn(e) + RIG.A0);                         // 끝이 몸통 중심보다 얼마나 아래인지
  P.TIP_DY = RIG.depth(P.OPEN);
  Object.assign(P.CFG, { railSpeed: 17, swayK: 58, swayC: 3, swayGainMove: 0.35 });
  if (!RIG.sized) { RIG.sized = true; for (const t of P.TYPES) if (t.r > 4.2) t.r = Math.round((4.2 + (t.r - 4.2) * 0.4) * 100) / 100; }

  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const PTS = [[mix(S, E, 0.55), 0.3], [E, 0.3], [mix(E, M, 0.5), 0.3], [M, 0.3], [mix(M, T, 0.36), 0.3], [mix(M, T, 0.7), 0.32], [T, 0.4]].map(([p, r]) => ({ x: p[0] - S[0], y: p[1] - S[1], r, l: Math.hypot(p[0] - S[0], p[1] - S[1]) }));
  RIG.PTS = PTS; const TIP = PTS.length - 1;

  const C = RIG.C = {
    g: 400,             // 집게가 느끼는 중력(기계의 실제 크기로 잰 값. 인형이 떨어지는 빠르기는 CFG.gravity 그대로)
    mass: 1.1,          // 집게 무게
    roll: 9,            // 봉제 인형은 공처럼 구르지 않는다: 바닥이나 다른 인형에 앉아 있는 동안 도는 빠르기가 잦아드는 정도
    k1: 7, k3: 1.8,     // 기울기와 비틀림의 관성(무게 1 에 대해)
    low: 1.2,           // 무게 중심이 몸통 중심보다 아래
    settle: 0.15,        // 줄이 멈추고 오므리기까지
    pay: 12,            // 무엇에 닿은 뒤 줄을 푸는 빠르기
    land: 160, lull: 20, press: 400, dig: 0.4,    // 내려앉는 무게(g 에서 줄이 위로 당겨 덜어 준 나머지). 손가락이 옆 인형에 걸려 아직 높으면 dig 초에 걸쳐 press 까지만 더 누른다. lull = 닿는 순간 한쪽 손가락이 걸려 옆으로 튕기고 기우는 것을 줄이 재우는 빠르기
    near: 0.95, tip: 0.2,    // 겨눈 인형 = 집게의 축이 반지름의 near 안에 드는 것 가운데 가장 높은 것 / 발톱 끝이 그 인형의 가운데보다 반지름의 tip 만큼 아래에 오면 멈춘다
    seat: 0.8,          // 몸통이 인형 위에 이만큼 똑바로 얹히면 멈춘다(1 = 꼭대기)
    slack: 1.6, wait: 0.9,   // 그 전에라도 줄이 이만큼 늘어지거나 이 시간이 지나면 그만 푼다
    fingerI: 60, openF: 260, closeF: 800, closeV: 2, openV: 6,      // 손가락의 관성, 벌리고 버티는 힘, 오므리는 힘(끝에서, 셋을 합쳐), 도는 빠르기(라디안/초)
    soft: 8e-4, plush: 3e-4, hard: 2e-5,                               // 눌리는 정도: 손가락에 인형이, 인형끼리, 벽
    mu: 0.9, muPart: 0.5, muWall: 0.7,                                // 마찰: 손가락과 봉제, 귀·꼬리(× 부위의 k), 손가락과 바닥(유리는 0.12)
    calm: 6,            // 물린 인형이 손가락 안에서 헛돌지 않게 하는 정도
    stiff: 70, still: 7, kick: 14, air: 0.6,                                     // 줄을 감싼 스프링이 집게를 세우고 재우는 정도, 흔들림이 잦아드는 정도
    heave: 6,           // 인형을 문 채 줄을 감아 올리는 동안의 air. 쓰러졌던 집게가 줄 밑에서 바로 선다(그네처럼 넘어가 인형을 출구 반대쪽으로 던지지 않는다)
    bed: 0.35, up: 0.4,  // 더미에 앉아 있는 인형은 둘레에 끼어 있어 잘 밀리지 않는다: 무게의 up 만큼 들리기 전에는 이만큼만 밀린다(1 = 혼자 있을 때)
    poke: 3, nudge: 1.5, // 집게에 물린 인형이 옆 인형을 이보다 세게 눌러야 옆 인형도 움직인다. 한 번에 옮겨 가는 빠르기의 한도
    plumb: 400, keep: 400, hold: 30,    // 줄 밑에 곧게 세우는 힘, 닿은 자리의 바로 위에 붙드는 힘, 그 둘이 출렁이지 않게 재우는 빠르기
    bend: 60,                           // 손가락을 벌리고 버티는 힘(openF 대신). 옆 인형에 닿은 손가락이 안쪽으로 접히며 비집고 들어간다
    slip: 0.1, slipT: 0.3, give: 0.01,  // 마찰: 옆 인형, 내려앉는 동안의 겨눈 인형(끌고 가지 않게) / 옆 인형이 눌리는 정도(soft 대신)
    sink: 0.6,                          // 겨눈 인형이 눌려 내려앉으면 반지름의 이만큼까지는 따라 내려간다
    sub: 6, it: 3,
  };

  P.initRig = function (G) {
    const { CFG, state: s, dolls, tips, clamp, lerp, DIRS, FENCE, FENCE_H, TIP_R, RAIL_Y, REST_Y, CH_X, CH_Z } = G;
    const HX0 = P.HUB_MIN_X, HX1 = P.HUB_MAX_X, HZ0 = P.HUB_MIN_Z, HZ1 = P.HUB_MAX_Z, TOP = RIG.TOP, HUB_R = RIG.HUB_R, SHUT_TH = RIG.turn(RIG.SHUT), MAX_TH = RIG.turn(RIG.MAX), OPEN_TH = RIG.turn(P.OPEN);
    const weightOf = (d) => 0.5 + d.type.weight;
    const B = { on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, a: 0, da: 0, goal: 0, squeeze: 1, L: 0, Lp: 0, gx: 0, gz: 0, slack: 0, press: C.land, soft: false, aim: null, px: 0, pz: 0, seat: 0, touch: 0, fence: false, bump: 0, load: 0 };
    const q = { x: 0, y: 0, z: 0, w: 1 };      // 집게의 자세. 늘 최신
    const hubX = () => B.on ? s.gx + s.sx : clamp(s.gx + s.sx, HX0, HX1), hubZ = () => B.on ? s.gz + s.sz : clamp(s.gz + s.sz, HZ0, HZ1);
    Object.assign(s, { tx: 0, tz: 0, tvx: 0, tvz: 0, yaw: 0, yv: 0, shk: 0, off: [0, 0, 0] });
    const pt = () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ox: NaN, oy: 0, oz: 0 });
    tips.forEach((t) => { t.p = PTS.map(pt); t.th = OPEN_TH; t.out = { x: 0, y: 0, z: 0 }; });
    const hub = pt(), up = { x: 0, y: 1, z: 0 };

    const rot = (Q, x, y, z, o) => { const a = Q.y * z - Q.z * y, b = Q.z * x - Q.x * z, c = Q.x * y - Q.y * x; o.x = x + 2 * (Q.w * a + Q.y * c - Q.z * b); o.y = y + 2 * (Q.w * b + Q.z * a - Q.x * c); o.z = z + 2 * (Q.w * c + Q.x * b - Q.y * a); return o; };
    const inv = { x: 0, y: 0, z: 0, w: 1 };
    const back = (x, y, z, o) => { inv.x = -q.x; inv.y = -q.y; inv.z = -q.z; inv.w = q.w; return rot(inv, x, y, z, o); };      // 세상의 방향 → 집게가 볼 때의 방향
    const local = (x, y, z, o) => back(x - hub.x, y - hub.y, z - hub.z, o);                                                         // 세상의 자리 → 집게 안의 자리(몸통 중심이 원점)
    const world = (x, y, z, o) => { rot(q, x, y, z, o); o.x += hub.x; o.y += hub.y; o.z += hub.z; return o; };
    function turnQ(x, y, z) {      // 작은 회전 (x, y, z) 을 더한다
      const a = q.x, b = q.y, c = q.z, w = q.w;
      q.x += 0.5 * (x * w + y * c - z * b); q.y += 0.5 * (y * w + z * a - x * c); q.z += 0.5 * (z * w + x * b - y * a); q.w -= 0.5 * (x * a + y * b + z * c);
      const n = Math.hypot(q.x, q.y, q.z, q.w); q.x /= n; q.y /= n; q.z /= n; q.w /= n;
    }
    function poseQ() {
      const n = Math.hypot(s.tx, 1, s.tz), w = 1 + 1 / n, m = Math.hypot(s.tz / n, s.tx / n, w), x = -s.tz / n / m, z = s.tx / n / m, k = w / m, a = Math.sin(s.yaw / 2), c = Math.cos(s.yaw / 2);
      q.x = x * c - z * a; q.y = k * a; q.z = z * c + x * a; q.w = k * c;
    }
    const wall = (x, z, D) => Math.min(D.x > 1e-6 ? (XW - 0.35 - x) / D.x : D.x < -1e-6 ? (-XW + 0.35 - x) / D.x : 99, D.z > 1e-6 ? (ZW - 0.35 - z) / D.z : D.z < -1e-6 ? (-ZW + 0.35 - z) / D.z : 99);
    const far = (th) => { const c = Math.cos(th), k = Math.sin(th); let m = 0; for (const p of PTS) m = Math.max(m, S[0] + p.x * c - p.y * k); return m; };
    const TAB = []; for (let i = 0; i <= 60; i++) TAB.push(far(-0.05 + i * 0.0195));
    const within = (reach) => { let i = 0; while (i < 60 && TAB[i + 1] <= reach) i++; const f = i < 60 ? clamp((reach - TAB[i]) / (TAB[i + 1] - TAB[i]), 0, 1) : 0; return -0.05 + (i + f) * 0.0195; };
    const _a = { x: 0, y: 0, z: 0 }, _b = { x: 0, y: 0, z: 0 }, _c = { x: 0, y: 0, z: 0 };
    function placeFinger(i, th) {
      const D = DIRS[i], t = tips[i], c = Math.cos(th), k = Math.sin(th); t.th = th;
      for (let j = 0; j <= TIP; j++) { const a = PTS[j], r = S[0] + a.x * c - a.y * k, o = t.p[j]; rot(q, D.x * r, S[1] + a.x * k + a.y * c, D.z * r, _a); o.x = hub.x + _a.x; o.y = hub.y + _a.y; o.z = hub.z + _a.z; }
    }
    function updateTips() {
      hub.x = hubX(); hub.y = s.clawY; hub.z = hubZ();
      if (!B.on) poseQ();
      rot(q, 0, 1, 0, up);
      const rx = hub.x - up.x * 4.6, rz = hub.z - up.z * 4.6;
      for (let i = 0; i < 3; i++) {
        const D = DIRS[i], t = tips[i];
        let th = RIG.turn(s.fs ? s.fs[i] : s.spread) + s.off[i];
        rot(q, D.x, 0, D.z, t.out);
        if (!B.on) { const n = Math.hypot(t.out.x, t.out.z) || 1; _c.x = t.out.x / n; _c.z = t.out.z / n; const lim = wall(rx, rz, _c); if (lim < 6.6) th = Math.min(th, within(lim)); }
        placeFinger(i, th);
        const e = t.p[TIP], b = t.p[1];
        t.x = e.x; t.y = e.y; t.z = e.z; t.ex = b.x; t.ey = b.y; t.ez = b.z; t.fold = 0;
        rot(q, D.x * S[0], S[1], D.z * S[0], _a); t.ux = hub.x + _a.x; t.uy = hub.y + _a.y; t.uz = hub.z + _a.z;
      }
    }
    function pace(dt) {
      const one = (o) => {
        const x = o.x - o.ox, y = o.y - o.oy, z = o.z - o.oz, d = Math.hypot(x, y, z);
        if (d < 1) { o.vx = x / dt; o.vy = y / dt; o.vz = z / dt; } else o.vx = o.vy = o.vz = 0;
        o.ox = o.x; o.oy = o.y; o.oz = o.z;
      };
      one(hub); for (const t of tips) for (const p of t.p) one(p);
    }

    const LA = 13, LO = 12, DEG15 = Math.PI / 12, DEG30 = Math.PI / 6;
    const at = (A, la, lo) => {
      la = clamp(la, 0, LA - 1); lo = ((lo % LO) + LO) % LO;
      const i = Math.min(la | 0, LA - 2), f = la - i, j = lo | 0, g = lo - j, k = (j + 1) % LO;
      return (A[i * LO + j] * (1 - g) + A[i * LO + k] * g) * (1 - f) + (A[(i + 1) * LO + j] * (1 - g) + A[(i + 1) * LO + k] * g) * f;
    };
    const hit = { g: 0, x: 0, y: 0, z: 0 };
    function surf(d, x, y, z) {
      const vx = x - d.x, vy = y - d.y, vz = z - d.z, len = Math.hypot(vx, vy, vz) || 1e-6, A = P.SHAPE && P.SHAPE[d.type.id];
      if (!A || len > d.r * 1.9) { hit.g = len - d.r; hit.x = vx / len; hit.y = vy / len; hit.z = vz / len; return hit; }
      const Q = d.q, a = -Q.x, b = -Q.y, c = -Q.z, w = Q.w;          // 인형의 자리로
      const mx = b * vz - c * vy, my = c * vx - a * vz, mz = a * vy - b * vx;
      const lx = (vx + 2 * (w * mx + b * mz - c * my)) / len, ly = (vy + 2 * (w * my + c * mx - a * mz)) / len, lz = (vz + 2 * (w * mz + a * my - b * mx)) / len;
      const lat = Math.asin(clamp(ly, -1, 1)), lon = Math.atan2(lx, lz), u = lat / DEG15 + 6, v = lon / DEG30;
      const R = at(A, u, v), cl = Math.max(Math.cos(lat), 0.2), sl = Math.sin(lat), so = Math.sin(lon), co = Math.cos(lon);
      const dLat = clamp((at(A, u + 0.5, v) - at(A, u - 0.5, v)) / DEG15 / R, -0.9, 0.9), dLon = clamp((at(A, u, v + 0.5) - at(A, u, v - 0.5)) / DEG30 / R / cl, -0.9, 0.9);
      let nx = lx + dLat * sl * so - dLon * co, ny = ly - dLat * cl, nz = lz + dLat * sl * co + dLon * so;
      const n = Math.hypot(nx, ny, nz); nx /= n; ny /= n; nz /= n;
      hit.g = (len - R * d.r) * (nx * lx + ny * ly + nz * lz);
      const px = Q.y * nz - Q.z * ny, py = Q.z * nx - Q.x * nz, pz = Q.x * ny - Q.y * nx;
      hit.x = nx + 2 * (w * px + Q.y * pz - Q.z * py); hit.y = ny + 2 * (w * py + Q.z * px - Q.x * pz); hit.z = nz + 2 * (w * pz + Q.x * py - Q.y * px);
      return hit;
    }
    function grad(i, j, o) {
      const t = tips[i], a = PTS[j], c = Math.cos(t.th), k = Math.sin(t.th), r = -(a.x * k + a.y * c), y = a.x * c - a.y * k;
      o.x = t.out.x * r + up.x * y; o.y = t.out.y * r + up.y * y; o.z = t.out.z * r + up.z * y; return o;
    }
    const yields = (i, j, n) => { grad(i, j, _b); return (n.x * _b.x + n.y * _b.y + n.z * _b.z) / PTS[j].l; };
    const near = (d, pad) => { const x = d.x - hub.x + up.x * 3.3, y = d.y - hub.y + up.y * 3.3, z = d.z - hub.z + up.z * 3.3, r = d.r + 6.3 + pad; return x * x + y * y + z * z < r * r; };
    function touches(d, pad) {
      pad = pad || 0; if (!near(d, pad)) return false;
      if (surf(d, hub.x, hub.y, hub.z).g < HUB_R + pad) return true;
      for (const t of tips) for (let j = 0; j <= TIP; j++) { const p = t.p[j]; if (surf(d, p.x, p.y, p.z).g < PTS[j].r + pad) return true; }
      return false;
    }

    const CT = [], KNOB = [[0, HUB_R], [1.05, 0.95]];      // 몸통과 그 위 마개
    let nc = 0;
    function contact(i, j, x, y, z, nx, ny, nz, pen, a, d, o, mu, soft) {
      const c = CT[nc] || (CT[nc] = {}); nc++;
      c.i = i; c.j = j; c.x = x; c.y = y; c.z = z; c.nx = nx; c.ny = ny; c.nz = nz; c.pen = pen; c.a = a; c.d = d; c.o = o; c.mu = mu; c.soft = soft; c.l = 0; c.f = 0; c.fy = 0; c.part = null;
      return c;
    }
    const BOX = FENCE.map((b) => ({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, top: FENCE_H, fence: true })).concat(P.FLOOR.map((b) => ({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, top: 0, fence: false })));
    const at3 = (i, j, o) => {      // 집게의 점이 지금 있는 자리
      if (i < 0) { rot(q, 0, C.low + KNOB[j][0], 0, o); o.x += B.x; o.y += B.y; o.z += B.z; return o; }
      const D = DIRS[i], a = PTS[j], th = B.a + s.off[i], c = Math.cos(th), k = Math.sin(th), r = S[0] + a.x * c - a.y * k;
      rot(q, D.x * r, C.low + S[1] + a.x * k + a.y * c, D.z * r, o); o.x += B.x; o.y += B.y; o.z += B.z; return o;
    };
    const slope = (i, j, o) => { const D = DIRS[i], a = PTS[j], th = B.a + s.off[i], c = Math.cos(th), k = Math.sin(th), r = -(a.x * k + a.y * c); return rot(q, D.x * r, a.x * c - a.y * k, D.z * r, o); };
    function walls(i, j, x, y, z, r, a, mu) {
      if (x > XW - r) contact(i, j, x, y, z, -1, 0, 0, x - XW + r, a, null, null, 0.12, C.hard); else if (x < -XW + r) contact(i, j, x, y, z, 1, 0, 0, -XW + r - x, a, null, null, 0.12, C.hard);
      if (z > ZW - r) contact(i, j, x, y, z, 0, 0, -1, z - ZW + r, a, null, null, 0.12, C.hard); else if (z < -ZW + r) contact(i, j, x, y, z, 0, 0, 1, -ZW + r - z, a, null, null, 0.12, C.hard);
      if (y > FENCE_H + r) return;
      for (const b of BOX) {
        if (y > b.top + r) continue;
        const cx = clamp(x, b.x0, b.x1), cy = Math.min(y, b.top), cz = clamp(z, b.z0, b.z1), ex = x - cx, ey = y - cy, ez = z - cz, l = Math.hypot(ex, ey, ez);
        if (l >= r) continue;
        if (l > 1e-4) contact(i, j, x, y, z, ex / l, ey / l, ez / l, r - l, a, null, null, mu, C.hard);
        else {      // 벽 속: 가까운 면으로 나온다
          const m = [[1, 0, b.x1 - x], [-1, 0, x - b.x0], [0, 1, b.z1 - z], [0, -1, z - b.z0]].sort((u, v) => u[2] - v[2])[0], h = b.top - y;
          if (h < m[2]) contact(i, j, x, y, z, 0, 1, 0, h + r, a, null, null, mu, C.hard); else contact(i, j, x, y, z, m[0], 0, m[1], m[2] + r, a, null, null, mu, C.hard);
        }
        if (b.fence && !a) B.fence = true;
      }
    }
    function limbs(d) {
      const list = G.gripParts && G.gripParts[d.type.id]; d.limb = d.limb || [];
      d.limb.length = list ? list.length : 0;
      for (let k = 0; k < d.limb.length; k++) {
        const p = list[k], m = d.limb[k] || (d.limb[k] = { a: { x: 0, y: 0, z: 0 }, b: { x: 0, y: 0, z: 0 } });
        rot(d.q, p.a[0] * d.r, p.a[1] * d.r, p.a[2] * d.r, m.a); rot(d.q, p.b[0] * d.r, p.b[1] * d.r, p.b[2] * d.r, m.b); m.r = p.rad * d.r; m.p = p;
      }
    }
    function pinch(i, j, x, y, z, r, d) {
      for (const m of d.limb) {
        const px = x - d.x, py = y - d.y, pz = z - d.z, ux = m.b.x - m.a.x, uy = m.b.y - m.a.y, uz = m.b.z - m.a.z;
        const u = clamp(((px - m.a.x) * ux + (py - m.a.y) * uy + (pz - m.a.z) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1);
        const ex = px - m.a.x - ux * u, ey = py - m.a.y - uy * u, ez = pz - m.a.z - uz * u, l = Math.hypot(ex, ey, ez), R = m.r + r;
        if (l < R && l > 1e-4) contact(i, j, x, y, z, ex / l, ey / l, ez / l, R - l, null, d, null, C.muPart * m.p.k, C.soft).part = m.p;
      }
    }
    const list = [], live = [];      // 집게 가까이의 인형, 그 가운데 같이 푸는 인형
    const iM = 1 / C.mass, i1 = iM / C.k1, i3 = iM / C.k3, iF = 1 / (3 * C.fingerI);
    const _r = { x: 0, y: 0, z: 0 }, _g = { x: 0, y: 0, z: 0 }, ax = { x: 0, y: 1, z: 0 }, tq = { x: 0, y: 0, z: 0 };
    const spinOf = (x, y, z) => { const k = (x * ax.x + y * ax.y + z * ax.z) * (i3 - i1); tq.x = x * i1 + ax.x * k; tq.y = y * i1 + ax.y * k; tq.z = z * i1 + ax.z * k; return tq; };
    const ease = (r, x, y, z) => { const a = r.y * z - r.z * y, b = r.z * x - r.x * z, c = r.x * y - r.y * x; spinOf(a, b, c); return iM + a * tq.x + b * tq.y + c * tq.z; };
    const shift = (r, x, y, z, k) => { B.x += x * k * iM; B.y += y * k * iM; B.z += z * k * iM; spinOf((r.y * z - r.z * y) * k, (r.z * x - r.x * z) * k, (r.x * y - r.y * x) * k); turnQ(tq.x, tq.y, tq.z); };
    const punch = (r, x, y, z, k) => { B.vx += x * k * iM; B.vy += y * k * iM; B.vz += z * k * iM; spinOf((r.y * z - r.z * y) * k, (r.z * x - r.x * z) * k, (r.x * y - r.y * x) * k); B.wx += tq.x; B.wy += tq.y; B.wz += tq.z; };
    const wrap = () => { B.a = clamp(B.a, SHUT_TH, MAX_TH); };
    const spinQ = (Q, x, y, z) => {
      const a = Q.x, b = Q.y, c = Q.z, w = Q.w;
      Q.x += 0.5 * (x * w + y * c - z * b); Q.y += 0.5 * (y * w + z * a - x * c); Q.z += 0.5 * (z * w + x * b - y * a); Q.w -= 0.5 * (x * a + y * b + z * c);
      const n = Math.hypot(Q.x, Q.y, Q.z, Q.w); Q.x /= n; Q.y /= n; Q.z /= n; Q.w /= n;
    };
    const easeD = (d, rx, ry, rz, x, y, z) => { const a = ry * z - rz * y, b = rz * x - rx * z, c = rx * y - ry * x; return d.im + (a * a + b * b + c * c) * d.ii; };
    const shiftD = (d, rx, ry, rz, x, y, z, k) => {
      d.x += x * k * d.im; d.y += y * k * d.im; d.z += z * k * d.im;
      const e = k * d.ii, a = (ry * z - rz * y) * e, b = (rz * x - rx * z) * e, c = (rx * y - ry * x) * e; d.ax += a; d.ay += b; d.az += c; spinQ(d.q, a, b, c);
    };
    const wentD = (d, rx, ry, rz, o) => { const a = d.ax + d.ex, b = d.ay + d.ey, c = d.az + d.ez; o.x = d.x - d.px + b * rz - c * ry; o.y = d.y - d.py + c * rx - a * rz; o.z = d.z - d.pz + a * ry - b * rx; return o; };
    const P0 = []; for (let i = 0; i < 4; i++) { P0.push([]); for (let j = 0; j <= TIP; j++) P0[i].push({ x: 0, y: 0, z: 0 }); }
    const _m = { x: 0, y: 0, z: 0 }, _n = { x: 0, y: 0, z: 0 };

    const LIE = Math.cos(1.6);
    function start() {      // 흔들이 → 물체
      if (B.on) return;
      updateTips();
      B.x = hub.x - up.x * C.low; B.y = hub.y - up.y * C.low; B.z = hub.z - up.z * C.low;
      B.vx = s.svx; B.vy = s.phase === 'drop' ? -CFG.dropSpeed : 0; B.vz = s.svz; B.wx = -s.tvz; B.wy = s.yv; B.wz = s.tvx;
      B.a = Math.max(tips[0].th, tips[1].th, tips[2].th); B.da = 0; B.goal = OPEN_TH; B.squeeze = 1;
      B.L = Math.hypot(hub.x + up.x * TOP - s.gx, hub.y + up.y * TOP - RAIL_Y, hub.z + up.z * TOP - s.gz);
      B.Lp = B.L; B.gx = s.gx; B.gz = s.gz; B.on = true; B.press = C.land; B.soft = false; B.aim = null; B.px = hub.x; B.pz = hub.z; B.slack = 0; B.touch = B.seat = 0; B.fence = false; B.bump = 0;
    }
    function stop() {      // 물체 → 흔들이
      if (!B.on) return;
      for (const d of dolls) d.grip = d.lost = false;
      rot(q, 0, 1, 0, up); const k = 1 / Math.max(up.y, 0.3);
      s.tx = -up.x * k; s.tz = -up.z * k; s.tvx = B.wz; s.tvz = -B.wx; s.svx = B.vx; s.svz = B.vz;
      const n = Math.hypot(s.tx, 1, s.tz), w = 1 + 1 / n, m = Math.hypot(s.tz / n, s.tx / n, w), x = s.tz / n / m, z = -s.tx / n / m, c = w / m;      // 기운 것을 되돌리고 남는 비틀림
      s.yaw = 2 * Math.atan2(c * q.y + z * q.x - x * q.z, c * q.w - x * q.x - z * q.z); if (s.yaw > Math.PI) s.yaw -= 2 * Math.PI; else if (s.yaw < -Math.PI) s.yaw += 2 * Math.PI;
      s.yv = 0; B.on = false;
    }
    function write() {      // 물체의 자리를 게임의 상태로
      rot(q, 0, C.low, 0, _a); const x = B.x + _a.x, y = B.y + _a.y, z = B.z + _a.z;
      s.sx = x - s.gx; s.sz = z - s.gz; s.clawY = y; s.svx = B.vx; s.svz = B.vz;
      if (s.fs) s.fs[0] = s.fs[1] = s.fs[2] = RIG.radius(B.a);
      updateTips();
    }
    function solve(dt) {
      const h = dt / C.sub, hh = h * h, g = CFG.gravity, heft = g / 120, heavy = s.phase === 'drop' ? B.press : C.g, tame = B.soft && (s.phase === 'drop' || s.phase === 'close'), calm = 1 - Math.min(C.hold * h, 1);
      list.length = live.length = 0;
      for (const d of dolls) if (!d.noClaw && (d.grip || near(d, 1))) {
        list.push(d);
        if (!d.grip && touches(d, 0.06)) { d.grip = true; d.asleep = false; d.rest = 0; d.free = 0; d.sup = d.low = d.supP = 0; }
        if (d.grip) { live.push(d); d.im = (d.perched || d.lost ? 1 : lerp(tame && d === B.aim && s.phase === 'close' ? 1 : C.bed, 1, clamp((d.sup - d.low * 0.25) / C.up, 0, 1))) / weightOf(d); d.ii = d.im / (0.45 * d.r * d.r); d.s1 = d.s2 = d.s3 = 0; d.hit = false; d.limbName = null; }
      }
      B.fence = false; B.touch = B.seat = 0; let taut = false, load = 0;
      for (let n = 0; n < C.sub; n++) {
        const u = (n + 1) / C.sub, Ln = lerp(B.Lp, B.L, u), rx = lerp(B.gx, s.gx, u), rz = lerp(B.gz, s.gz, u);      // 줄과 수레는 고르게 움직인다(한 번에 당기면 튀어 오른다)
        const x0 = B.x, y0 = B.y, z0 = B.z, qx = q.x, qy = q.y, qz = q.z, qw = q.w, t0 = B.a;
        for (let j = 0; j < 2; j++) at3(-1, j, P0[3][j]);
        for (let i = 0; i < 3; i++) for (let j = 0; j <= TIP; j++) at3(i, j, P0[i][j]);
        B.vy -= C.g * h;
        if (heavy < C.g) { rot(q, 0, C.low + TOP, 0, _r); const X = rx - B.x - _r.x, Y = RAIL_Y - B.y - _r.y, Z = rz - B.z - _r.z, m = Math.hypot(X, Y, Z) || 1; punch(_r, X / m, Y / m, Z / m, C.mass * (C.g - heavy) * h); if (B.soft) { const k = Math.exp(-C.lull * h); B.vx *= k; B.vz *= k; B.wx *= k; B.wz *= k; } }      // 내려놓는 동안은 줄이 무게를 덜어 준다
        if (tame) {      // 닿은 자리에서 곧게
          rot(q, 0, 1, 0, ax); B.wx = (B.wx - ax.z * C.plumb * h) * calm; B.wz = (B.wz + ax.x * C.plumb * h) * calm;
          rot(q, 0, C.low, 0, _r); B.vx = (B.vx + (B.px - B.x - _r.x) * C.keep * h) * calm; B.vz = (B.vz + (B.pz - B.z - _r.z) * C.keep * h) * calm;
        }
        B.x += B.vx * h; B.y += B.vy * h; B.z += B.vz * h; turnQ(B.wx * h, B.wy * h, B.wz * h);
        { // 손가락을 돌리는 힘
          const e = B.goal - B.a, shut = B.goal < OPEN_TH - 0.05, F = (shut ? C.closeF * Math.abs(B.squeeze) * heft : B.soft ? C.bend : C.openF) * RIG.L * iF * h, top = shut ? C.closeV : C.openV, limp = shut && B.squeeze < 0, want = limp ? 1 : clamp(e / h * 0.2, -top, top);      // 힘이 다 빠진 손가락은 벌리는 용수철에 밀려 스르르 열린다
          B.da += clamp(want - B.da, -F, F); B.a += B.da * h; wrap();
        }
        for (const d of live) {
          d.px = d.x; d.py = d.y; d.pz = d.z; d.ax = d.ay = d.az = 0;
          d.vy -= g * h; d.x += d.vx * h; d.y += d.vy * h; d.z += d.vz * h;
          d.ex = d.wx * h; d.ey = d.wy * h; d.ez = d.wz * h; spinQ(d.q, d.ex, d.ey, d.ez); limbs(d);
        }
        nc = 0;
        for (let i = -1; i < 3; i++) for (let j = 0; j <= (i < 0 ? 1 : TIP); j++) {
          at3(i, j, _a); const r = i < 0 ? KNOB[j][1] : PTS[j].r, X = _a.x, Y = _a.y, Z = _a.z;
          walls(i, j, X, Y, Z, r, null, C.muWall);
          for (const d of live) {
            const vx = X - d.x, vy = Y - d.y, vz = Z - d.z, l2 = vx * vx + vy * vy + vz * vz, m = d.r * 1.06 + r;
            if (l2 < m * m) { const k = surf(d, X, Y, Z); if (k.g < r) { const by = tame && d !== B.aim; contact(i, j, X, Y, Z, k.x, k.y, k.z, r - k.g, null, d, null, by ? C.slip : tame && s.phase === 'drop' ? C.slipT : C.mu, by ? C.give : C.soft); } }
            if (i >= 0 && j >= 2 && d.limb.length && l2 < 6.25 * d.r * d.r) pinch(i, j, X, Y, Z, r, d);
          }
        }
        for (let k = 0; k < live.length; k++) {
          const a = live[k]; walls(-2, 0, a.x, a.y, a.z, a.r, a, CFG.friction);
          for (const o of dolls) {
            if (o === a || (o.grip && live.indexOf(o) < k)) continue;
            const ex = a.x - o.x, ey = a.y - o.y, ez = a.z - o.z, R = a.r + o.r, l2 = ex * ex + ey * ey + ez * ez;
            if (l2 < R * R && l2 > 1e-4) { const l = Math.sqrt(l2); contact(-2, 0, a.x, a.y, a.z, ex / l, ey / l, ez / l, R - l, a, o.grip ? o : null, o.grip ? null : o, CFG.friction, C.plush); }
          }
        }
        for (let k = 0; k < nc; k++) {
          const c = CT[k];
          if (c.a) { c.rx = -c.nx * c.a.r; c.ry = -c.ny * c.a.r; c.rz = -c.nz * c.a.r; }
          if (c.d) { c.sx = c.x - (c.a ? c.nx * c.a.r : 0) - c.d.x; c.sy = c.y - (c.a ? c.ny * c.a.r : 0) - c.d.y; c.sz = c.z - (c.a ? c.nz * c.a.r : 0) - c.d.z; }
          if (!c.a && !c.d && !c.o) {      // 유리에 닿은 채 시작해도 튕겨 나가지 않게
            at3(c.i, c.j, _a); const p = P0[c.i < 0 ? 3 : c.i][c.j]; c.pen = Math.min(c.pen, Math.max(-((_a.x - p.x) * c.nx + (_a.y - p.y) * c.ny + (_a.z - p.z) * c.nz), 0) + 25 * h); continue;
          }
          if (!c.a || !(c.d || c.o)) continue;      // 더미 속의 인형끼리는 이미 겹쳐 있던 만큼을 천천히 푼다(튀지 않게)
          wentD(c.a, c.rx, c.ry, c.rz, _m);
          if (c.d) { wentD(c.d, c.sx, c.sy, c.sz, _n); _m.x -= _n.x; _m.y -= _n.y; _m.z -= _n.z; } else if (c.o) { _m.x -= c.o.vx * h; _m.y -= c.o.vy * h; _m.z -= c.o.vz * h; }
          c.pen = Math.min(c.pen, Math.max(-(_m.x * c.nx + _m.y * c.ny + _m.z * c.nz), 0) + 20 * h);
        }
        taut = false;
        for (let it = 0; it < C.it; it++) {
          rot(q, 0, 1, 0, ax);
          for (let k = 0; k < nc; k++) {
            const c = CT[k], soft = c.soft / hh, a = c.a, d = c.d, nx = c.nx, ny = c.ny, nz = c.nz;
            let w = 0, gn = 0, pen = c.pen;
            if (a) { pen -= (a.x - c.x) * nx + (a.y - c.y) * ny + (a.z - c.z) * nz; w = a.im; }
            else {
              at3(c.i, c.j, _a); pen -= (_a.x - c.x) * nx + (_a.y - c.y) * ny + (_a.z - c.z) * nz;
              _r.x = _a.x - B.x; _r.y = _a.y - B.y; _r.z = _a.z - B.z; w = ease(_r, nx, ny, nz);
              if (c.i >= 0) { slope(c.i, c.j, _g); gn = _g.x * nx + _g.y * ny + _g.z * nz; if ((gn > 0 && B.a < MAX_TH - 1e-4) || (gn < 0 && B.a > SHUT_TH + 1e-4)) w += gn * gn * iF; else gn = 0; }
            }
            if (d) { const ex = d.x - d.px - d.vx * h + d.ay * c.sz - d.az * c.sy, ey = d.y - d.py - d.vy * h + d.az * c.sx - d.ax * c.sz, ez = d.z - d.pz - d.vz * h + d.ax * c.sy - d.ay * c.sx; pen += ex * nx + ey * ny + ez * nz; w += easeD(d, c.sx, c.sy, c.sz, nx, ny, nz); }
            const dl = Math.max((pen - soft * c.l) / (w + soft), -c.l);
            if (dl !== 0) {
              c.l += dl;
              if (a) { a.x += nx * dl * a.im; a.y += ny * dl * a.im; a.z += nz * dl * a.im; } else { shift(_r, nx, ny, nz, dl); if (gn) { B.a += gn * iF * dl; wrap(); } }
              if (d) shiftD(d, c.sx, c.sy, c.sz, nx, ny, nz, -dl);
            }
            const room = c.mu * c.l - c.f; if (!(room > 0)) continue;
            if (a) wentD(a, c.rx, c.ry, c.rz, _m); else { at3(c.i, c.j, _a); const p = P0[c.i < 0 ? 3 : c.i][c.j]; _m.x = _a.x - p.x; _m.y = _a.y - p.y; _m.z = _a.z - p.z; }
            if (d) { wentD(d, c.sx, c.sy, c.sz, _n); _m.x -= _n.x; _m.y -= _n.y; _m.z -= _n.z; } else if (c.o) { _m.x -= c.o.vx * h; _m.y -= c.o.vy * h; _m.z -= c.o.vz * h; }
            const vn = _m.x * nx + _m.y * ny + _m.z * nz, tx = _m.x - vn * nx, ty = _m.y - vn * ny, tz = _m.z - vn * nz, t = Math.hypot(tx, ty, tz); if (t < 1e-7) continue;
            const X = tx / t, Y = ty / t, Z = tz / t; let wt = 0, gt = 0;
            if (a) wt = easeD(a, c.rx, c.ry, c.rz, X, Y, Z);
            else { _r.x = _a.x - B.x; _r.y = _a.y - B.y; _r.z = _a.z - B.z; wt = ease(_r, X, Y, Z); if (c.i >= 0) { slope(c.i, c.j, _g); gt = _g.x * X + _g.y * Y + _g.z * Z; wt += gt * gt * iF; } }
            if (d) wt += easeD(d, c.sx, c.sy, c.sz, X, Y, Z);
            const f = Math.min(t / wt, room); c.f += f; c.fy -= Y * f;
            if (a) shiftD(a, c.rx, c.ry, c.rz, X, Y, Z, -f); else { shift(_r, X, Y, Z, -f); if (gt) { B.a -= gt * iF * f; wrap(); } }
            if (d) shiftD(d, c.sx, c.sy, c.sz, X, Y, Z, f);
          }
          rot(q, 0, C.low + TOP, 0, _r);      // 줄: 길이보다 멀어지면 당긴다
          const cx = B.x + _r.x - rx, cy = B.y + _r.y - RAIL_Y, cz = B.z + _r.z - rz, len = Math.hypot(cx, cy, cz);
          if (len > Ln - 0.02) taut = true;
          if (len > Ln) { const X = -cx / len, Y = -cy / len, Z = -cz / len; shift(_r, X, Y, Z, (len - Ln) / ease(_r, X, Y, Z)); }
        }
        B.vx = (B.x - x0) / h; B.vy = (B.y - y0) / h; B.vz = (B.z - z0) / h;
        { // 자세가 바뀐 만큼이 도는 빠르기
          const a = -qx, b = -qy, c = -qz, dw = q.w * qw - q.x * a - q.y * b - q.z * c, k = (dw < 0 ? -2 : 2) / h;
          B.wx = (q.w * a + q.x * qw + q.y * c - q.z * b) * k; B.wy = (q.w * b + q.y * qw + q.z * a - q.x * c) * k; B.wz = (q.w * c + q.z * qw + q.x * b - q.y * a) * k;
        }
        B.da = (B.a - t0) / h;
        for (const d of live) {
          d.vx = (d.x - d.px) / h; d.vy = (d.y - d.py) / h; d.vz = (d.z - d.pz) / h; d.wx = (d.ex + d.ax) / h; d.wy = (d.ey + d.ay) / h; d.wz = (d.ez + d.az) / h; d.nt = 0; d.sat = false;
        }
        rot(q, 0, 1, 0, ax);
        for (let k = 0; k < nc; k++) {      // 닿은 힘 적기, 옆 인형 밀기, 봉제가 튕기지 않게
          const c = CT[k]; if (!(c.l > 0)) continue;
          const J = c.l / h, a = c.a, d = c.d;
          if (c.o) { const o = c.o, m = Math.min(J / weightOf(o), C.nudge); if (!o.asleep) { o.vx -= c.nx * m; o.vy -= c.ny * m; o.vz -= c.nz * m; } else if (J > C.poke) o.poke = true; }
          if (a) { a.s2 += (c.l * c.ny + c.fy) / h; if (c.ny > 0.3) a.sat = true; if (d) { d.s2 -= (c.l * c.ny + c.fy) / h; if (c.ny < -0.3) d.sat = true; } continue; }
          B.touch++;
          if (!d) { if (J * iM > B.bump) B.bump = J * iM; continue; }
          if (c.i < 0 && c.j === 0) B.seat = Math.max(B.seat, c.ny);
          const fy = -(c.l * c.ny + c.fy) / h; d.s1 += fy; if (c.part) { d.s3 += fy; d.limbName = c.part; } d.hit = true; d.nt++;
          if (J * d.im > B.bump) B.bump = J * d.im;
          at3(c.i, c.j, _a); _r.x = _a.x - B.x; _r.y = _a.y - B.y; _r.z = _a.z - B.z;
          let vx = B.vx + B.wy * _r.z - B.wz * _r.y, vy = B.vy + B.wz * _r.x - B.wx * _r.z, vz = B.vz + B.wx * _r.y - B.wy * _r.x;
          if (c.i >= 0) { slope(c.i, c.j, _g); vx += _g.x * B.da; vy += _g.y * B.da; vz += _g.z * B.da; }
          vx -= d.vx + d.wy * c.sz - d.wz * c.sy; vy -= d.vy + d.wz * c.sx - d.wx * c.sz; vz -= d.vz + d.wx * c.sy - d.wy * c.sx;
          const vn = vx * c.nx + vy * c.ny + vz * c.nz; if (vn <= 0) continue;
          const j = Math.min(0.5 * vn / (ease(_r, c.nx, c.ny, c.nz) + easeD(d, c.sx, c.sy, c.sz, c.nx, c.ny, c.nz)), J);
          punch(_r, c.nx, c.ny, c.nz, -j); d.vx += c.nx * j * d.im; d.vy += c.ny * j * d.im; d.vz += c.nz * j * d.im;
        }
        for (const d of live) { const k = Math.min(1, (d.nt > 1 ? C.calm : 0) * h), e = 1 - (1.2 + (d.sat ? C.roll : 0)) * h; d.wx = (d.wx + (B.wx - d.wx) * k) * e; d.wy = (d.wy + (B.wy - d.wy) * k) * e; d.wz = (d.wz + (B.wz - d.wz) * k) * e; }
        if (taut) {      // 줄을 감싼 스프링이 집게를 줄 쪽으로 세운다
          rot(q, 0, C.low + TOP, 0, _r); const cx = rx - B.x - _r.x, cy = RAIL_Y - B.y - _r.y, cz = rz - B.z - _r.z, m = Math.hypot(cx, cy, cz) || 1, k = C.stiff * h / m;
          B.wx += (ax.y * cz - ax.z * cy) * k; B.wy += (ax.z * cx - ax.x * cz) * k; B.wz += (ax.x * cy - ax.y * cx) * k;
        }
        rot(q, 0, 1, 0, ax);
        if (ax.y < LIE) {
          const m = Math.hypot(ax.x, ax.z) || 1, ex = -ax.z / m, ez = ax.x / m, over = Math.acos(clamp(ax.y, -1, 1)) - Math.acos(LIE), w = B.wx * ex + B.wz * ez;      // 세우는 쪽으로 도는 축
          turnQ(ex * over, 0, ez * over); if (w < 0) { B.wx -= ex * w; B.wz -= ez * w; }
        }
        const air = 1 - (taut && live.length && s.phase === 'rise' ? C.heave : C.air) * h, spin = 1 - (taut ? C.still : 1.6) * h; B.vx *= air; B.vz *= air; B.wx *= spin; B.wy *= 1 - 3 * h; B.wz *= spin;
      }
      B.Lp = B.L; B.gx = s.gx; B.gz = s.gz;
      for (const d of live) {      // 집게가 받치는 몫(sup)과 다른 것이 받치는 몫(low). 1 = 인형의 무게
        const k = Math.min(1, dt * 14), w = weightOf(d) * g * dt; d.sup += (d.s1 / w - d.sup) * k; d.low += (d.s2 / w - d.low) * k; d.supP += (d.s3 / w - d.supP) * k;
        d.free = d.hit ? 0 : d.free + dt;
        if (d.free > 0.1) { d.grip = false; if (d.lost) { d.lost = false; d.noClaw = true; } }
        load = Math.max(load, d.sup);
      }
      B.load = load;
      rot(q, 0, C.low + TOP, 0, _r);
      B.slack = B.L - Math.hypot(B.x + _r.x - s.gx, B.y + _r.y - RAIL_Y, B.z + _r.z - s.gz);
      if (!(Math.abs(B.x) < 99 && Math.abs(B.y) < 99 && Math.abs(B.z) < 99)) { for (const d of dolls) d.grip = false; B.on = false; s.sx = s.sz = s.svx = s.svz = s.tx = s.tz = s.yaw = 0; s.clawY = REST_Y; updateTips(); return; }
      write();
    }
    function hits(skip) {
      if (hub.y - HUB_R < 0) return true;
      const f = B.fence; nc = 0; walls(-1, 0, hub.x, hub.y, hub.z, HUB_R, null, 0);
      for (const t of tips) for (let j = 0; j <= TIP && !nc; j++) { const p = t.p[j]; const r = PTS[j].r; walls(0, j, clamp(p.x, r - XW, XW - r), p.y, clamp(p.z, r - ZW, ZW - r), r, null, 0); }
      B.fence = f; if (nc) return true;
      for (const d of dolls) if (d !== skip && !d.noClaw && touches(d, 0)) return true;
      return false;
    }

    function collide(d, dt) {
      if (B.on || !near(d, 0)) return;
      const one = (o, r) => {
        const h = surf(d, o.x, o.y, o.z), pen = r - h.g; if (pen <= 0) return;
        const m = Math.min(pen * 0.5, 0.14); d.x -= h.x * m; d.y -= h.y * m; d.z -= h.z * m;
        const vn = (d.vx - o.vx) * h.x + (d.vy - o.vy) * h.y + (d.vz - o.vz) * h.z; if (vn > 0) { const J = Math.min(vn, C.kick); d.vx -= h.x * J; d.vy -= h.y * J; d.vz -= h.z * J; if (J > B.bump) B.bump = J; }
      };
      one(hub, HUB_R); for (const t of tips) for (let j = 0; j <= TIP; j++) one(t.p[j], PTS[j].r);
    }

    function sway(o, vx, vz, dt, gain) {
      const ax = vx - o.pvx, az = vz - o.pvz; o.pvx = vx; o.pvz = vz;
      o.shk = Math.min(o.shk * Math.exp(-dt / 0.75) + Math.hypot(ax, az) / CFG.railSpeed, 5);
      const f = clamp((o.shk - 1.5) / 1.5, 0, 1), g = gain * (1 + 0.9 * f), D = CFG.swayC * (1 - 0.68 * f), K = CFG.swayK * Math.pow((RAIL_Y - REST_Y) / Math.max(RAIL_Y - o.clawY, 6), 1.25);
      o.svx -= ax * g; o.svz -= az * g;
      o.svx += (-K * o.sx - D * o.svx) * dt; o.svz += (-K * o.sz - D * o.svz) * dt;
      o.sx += o.svx * dt; o.sz += o.svz * dt;
      const m = Math.hypot(o.sx, o.sz), top = 0.62 * (RAIL_Y - o.clawY); if (m > top) { const k = top / m; o.sx *= k; o.sz *= k; o.svx *= 0.97; o.svz *= 0.97; }
      let knock = 0;      // 유리에 부딪히면 튕긴다
      if (o.gx + o.sx > HX1) { o.sx = HX1 - o.gx; if (o.svx > 0) { knock = o.svx; o.svx *= -0.45; } } else if (o.gx + o.sx < HX0) { o.sx = HX0 - o.gx; if (o.svx < 0) { knock = -o.svx; o.svx *= -0.45; } }
      if (o.gz + o.sz > HZ1) { o.sz = HZ1 - o.gz; if (o.svz > 0) { knock = Math.max(knock, o.svz); o.svz *= -0.45; } } else if (o.gz + o.sz < HZ0) { o.sz = HZ0 - o.gz; if (o.svz < 0) { knock = Math.max(knock, -o.svz); o.svz *= -0.45; } }
      return knock;
    }
    function lean(dt) {
      const len = Math.max(RAIL_Y - s.clawY, 6), W = 13, D = 2 * 0.28 * W;
      s.tvx += (W * W * ((hubX() - s.gx) / len - s.tx) - D * s.tvx) * dt; s.tvz += (W * W * ((hubZ() - s.gz) / len - s.tz) - D * s.tvz) * dt;
      s.tx = clamp(s.tx + s.tvx * dt, -0.9, 0.9); s.tz = clamp(s.tz + s.tvz * dt, -0.9, 0.9);
      s.yv += (-9 * s.yaw - 2.2 * s.yv) * dt; s.yaw += s.yv * dt;
    }

    const NEAR = 3, FAR = 19, WEAK = 0.86, STRONG = 1.14;
    const zoneAt = (x, z) => { const u = clamp((Math.hypot(Math.max(x - CH_X, 0), Math.max(CH_Z - z, 0)) - NEAR) / (FAR - NEAR), 0, 1); return { u, k: lerp(WEAK, STRONG, u) }; };

    function reset() {
      s.calm = false; B.on = false; B.slack = B.bump = 0; for (const d of dolls) { d.grip = d.lost = false; d.sup = d.low = d.supP = 0; }
      Object.assign(s, { sx: 0, sz: 0, svx: 0, svz: 0, pvx: 0, pvz: 0, tx: 0, tz: 0, tvx: 0, tvz: 0, yaw: 0, yv: 0, shk: 0, off: [0, 0, 0], clawY: REST_Y });
      updateTips();
    }
    Object.assign(G, { zoneAt, surf, swayStep: sway });
    return { B, C, hubX, hubZ, updateTips, pace, surf, yields, grad, collide, touches, near, lean, sway, zoneAt, start, stop, reset, solve, hits, local, world, back, hub, up, quat: q, PTS, TIP, OPEN_TH, SHUT_TH, takeBump() { const b = B.bump; B.bump = 0; return b; } };
  };
})();

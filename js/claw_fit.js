'use strict';
(function () {
  const P = window.PC; if (!P) return;
  const F = P.FIT = {
    cell: 0.25, band: 0.62,       // 거리표의 칸, 겉에서 이만큼까지만 잰다
    sink: 0.02, side: 0, hub: 0.12,      // 쥔 인형 / 옆 인형의 천에 이만큼은 들어가도 된다(soft.js 가 그만큼 눌러 그린다) / 몸통은 머리를 이만큼 눌러도 된다
    hug: 0.14,                    // 쥐고 있을 때 판정의 각도보다 이만큼까지 더 오므려 겉에 붙인다(라디안)
    wide: 0.55, far: 1.7, lean: 0.3,         // 손가락을 더 벌리는 한도(라디안), 인형을 비켜 그리는 한도(cm)와 돌려 그리는 한도(라디안: 꼬리나 귀가 날 사이에 걸렸을 때)
    turn: 0.12, held: 0.3, by: 5, spin: 0.2,        // 누가 더 움직이는지: 손가락(라디안²/cm²), 쥔 인형, 옆 인형, 도는 쪽의 몫
    back: 12, rest: 8, fast: 18, haste: 0.4, lag: 0.2, jump: 0.6, ease: 8, it: 32,     // 제자리로 돌아오는 빠르기(손가락, 인형) / 그림이 푼 값을 따라가기: cm/초, 남은 길이의 몫, 이만큼까지만 뒤처진다, 한 장면에 이만큼까지만(cm), 손가락이 도로 오므릴 때의 빠르기(푼 값은 장면마다 0.3cm 까지 오락가락해서 날 끝이 떨렸다) / 한 장면에 몇 번 맞추는지
  };

  const made = new WeakMap();
  function plan(d) {
    let key = null, most = 0; const list = [];
    d.mesh.traverse((m) => {
      if (!m.isMesh || !m.geometry || m.userData.loose || m.material.transparent || m.geometry.userData.hair) return;
      list.push(m); const n = m.geometry.attributes.position.count; if (n > most) { most = n; key = m.geometry; }
    });
    if (!key) return null;
    const old = made.get(key); if (old && old.r === d.r) return old;
    const c = F.cell, it = { r: d.r, c, f: null, jobs: [] }, dots = [], lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], e = [0, 0, 0]; let V, I, a = 0, b = 0, O, N, St, size, vote, D, best, room, next, where, sign, from; made.set(key, it);
    const gather = () => {
      const T = P.THREE, M = new T.Matrix4(), one = new T.Matrix4(), v = new T.Vector3(), sc = new T.Vector3(1, 1, 1);
      let nv = 0, nt = 0; for (const m of list) { nv += m.geometry.attributes.position.count; nt += (m.geometry.index || m.geometry.attributes.position).count / 3; }
      V = new Float32Array(nv * 3); I = new Uint32Array(nt * 3);
      for (const m of list) {
        M.identity(); for (let o = m; o && o !== d.mesh; o = o.parent) M.premultiply(one.compose(o.position, o.quaternion, o.userData.beat ? sc : o.scale));
        const A = m.geometry.attributes.position, X = m.geometry.index, flip = M.determinant() < 0, base = a / 3;
        for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(M); for (let k = 0; k < 3; k++) { const q = k ? k > 1 ? v.z : v.y : v.x; V[a++] = q; if (q < lo[k]) lo[k] = q; if (q > hi[k]) hi[k] = q; } }
        for (let i = 0, n = (X || A).count; i < n; i += 3) { const p = X ? X.getX(i) : i, q = X ? X.getX(i + 1) : i + 1, s = X ? X.getX(i + 2) : i + 2; I[b++] = base + p; I[b++] = base + (flip ? s : q); I[b++] = base + (flip ? q : s); }
      }
      const pad = F.band + c; O = lo.map((x) => x - pad); N = hi.map((x, k) => Math.ceil((x - lo[k] + 2 * pad) / c) + 1); St = [N[1] * N[2], N[2], 1]; size = N[0] * N[1] * N[2]; vote = new Uint8Array(size); room = b; next = new Int32Array(room); where = new Float32Array(room); sign = new Int8Array(room); from = new Int32Array(room);
    };
    const row = [], cross = (ax) => {
      const u = (ax + 1) % 3, w = (ax + 2) % 3, ju = O[u] + 0.0137, jw = O[w] + 0.0071, head = new Int32Array(N[u] * N[w]).fill(-1); let cut = 0;
      for (let t = 0; t < b; t += 3) {
        const p = I[t] * 3, q = I[t + 1] * 3, s = I[t + 2] * 3, pu = V[p + u], pw = V[p + w], qu = V[q + u], qw = V[q + w], su = V[s + u], sw = V[s + w], ar = (qu - pu) * (sw - pw) - (su - pu) * (qw - pw);
        if (ar < 1e-7 && ar > -1e-7) continue;
        const u0 = Math.ceil((Math.min(pu, qu, su) - ju) / c), u1 = Math.floor((Math.max(pu, qu, su) - ju) / c), w0 = Math.ceil((Math.min(pw, qw, sw) - jw) / c), w1 = Math.floor((Math.max(pw, qw, sw) - jw) / c);
        for (let i = u0; i <= u1; i++) for (let j = w0; j <= w1; j++) {
          const x = ju + i * c, y = jw + j * c, k1 = ((qu - x) * (sw - y) - (su - x) * (qw - y)) / ar, k2 = ((su - x) * (pw - y) - (pu - x) * (sw - y)) / ar, k3 = 1 - k1 - k2;
          if (k1 < 0 || k2 < 0 || k3 < 0) continue;
          if (cut === room) { const more = (A, B) => { B.set(A); return B; }; room *= 2; next = more(next, new Int32Array(room)); where = more(where, new Float32Array(room)); sign = more(sign, new Int8Array(room)); from = more(from, new Int32Array(room)); }
          const col = i * N[w] + j; where[cut] = k1 * V[p + ax] + k2 * V[q + ax] + k3 * V[s + ax]; sign[cut] = ar > 0 ? -1 : 1; from[cut] = t; next[cut] = head[col]; head[col] = cut++;
        }
      }
      for (let col = 0; col < head.length; col++) {
        if (head[col] < 0) continue; row.length = 0; let end = 0, n = 0, lo1 = 0;
        for (let h = head[col]; h >= 0; h = next[h]) { end += sign[h]; let k = row.length; while (k && where[row[k - 1]] > where[h]) { row[k] = row[k - 1]; k--; } row[k] = h; }
        let odd = end !== 0; for (const h of row) { n += sign[h]; if (n < 0) odd = true; } n = 0;      // 한 겹짜리를 지나는 줄에서는 세는 것만으로 겉을 알 수 없다: 지나는 점을 다 모으고 아래에서 거른다
        if (end < 0) end = 0;      // 한 겹짜리 천(망토, 치마)은 안팎이 없다: 위아래 어느 쪽에서 세어도 속이라야 속
        const i = Math.floor(col / N[w]), j = col - i * N[w], at0 = i * St[u] + j * St[w];
        for (const h of row) {
          const was = n > end, y = where[h]; n += sign[h];
          if (was === n > end) { if (!odd) continue; } else if (!was) lo1 = y; else for (let k = Math.max(0, Math.ceil((lo1 - O[ax]) / c)), top = Math.min(N[ax] - 1, Math.floor((y - O[ax]) / c)); k <= top; k++) vote[at0 + k * St[ax]]++;
          const t = from[h], p = I[t] * 3, q = I[t + 1] * 3, s = I[t + 2] * 3, ax1 = V[q] - V[p], ay1 = V[q + 1] - V[p + 1], az1 = V[q + 2] - V[p + 2], bx = V[s] - V[p], by = V[s + 1] - V[p + 1], bz = V[s + 2] - V[p + 2];
          e[0] = ay1 * bz - az1 * by; e[1] = az1 * bx - ax1 * bz; e[2] = ax1 * by - ay1 * bx; const ln = Math.hypot(e[0], e[1], e[2]) || 1; if (Math.abs(e[ax]) < 0.5 * ln) continue;      // 비스듬한 겉은 더 곧게 지나는 다른 축이 찾는다
          const d0 = dots.length; dots.push(0, 0, 0, e[0] / ln, e[1] / ln, e[2] / ln); dots[d0 + ax] = y; dots[d0 + u] = ju + i * c; dots[d0 + w] = jw + j * c;
        }
      }
    };
    const soak = () => {
      next = where = sign = from = null; const todo = new Int32Array(size); let n0 = 1, n1 = 0; vote[0] = 9;
      while (n1 < n0) { const i = todo[n1++]; for (let k = 0; k < 3; k++) { const g = Math.floor(i / St[k]) % (k ? N[k] : N[0]); if (g > 0 && vote[i - St[k]] < 2) { vote[i - St[k]] = 9; todo[n0++] = i - St[k]; } if (g < N[k] - 1 && vote[i + St[k]] < 2) { vote[i + St[k]] = 9; todo[n0++] = i + St[k]; } } }
      best = new Float32Array(size).fill(99); D = new Int8Array(size); for (let i = 0; i < size; i++) D[i] = vote[i] < 9 ? -70 : 70;
    };
    const R = F.band, g = [0, 0, 0], G0 = [0, 0, 0], G1 = [0, 0, 0];
    const full = (x, y, z) => {      // 그 자리의 둘레가 얼마나 찼는지(0~1)
      x = (x - O[0]) / c; y = (y - O[1]) / c; z = (z - O[2]) / c; const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k; let s = 0;
      for (let q = 0; q < 8; q++) if (vote[(i + (q & 1)) * St[0] + (j + (q >> 1 & 1)) * St[1] + k + (q >> 2)] < 9) s += (q & 1 ? u : 1 - u) * (q & 2 ? v : 1 - v) * (q & 4 ? w : 1 - w);
      return s;
    };
    const spread = (q) => { for (let m = dots.length / 6, s = Math.floor(m * q / 4) * 6, end = Math.floor(m * (q + 1) / 4) * 6; s < end; s += 6) {
      const X = dots[s], Y = dots[s + 1], Z = dots[s + 2], x = dots[s + 3] * 0.2, y = dots[s + 4] * 0.2, z = dots[s + 5] * 0.2; if (full(X + x, Y + y, Z + z) > 0.3 || full(X - x, Y - y, Z - z) < 0.15) continue;      // 앞이 비고 뒤가 찬 것만 겉이다(아이싱 밑의 빵, 조각 사이의 좁은 틈, 한 겹짜리 천은 아니다)
      for (let k = 0; k < 3; k++) { G0[k] = Math.max(0, Math.ceil((dots[s + k] - R - O[k]) / c)); G1[k] = Math.min(N[k] - 1, Math.floor((dots[s + k] + R - O[k]) / c)); }
      for (g[0] = G0[0]; g[0] <= G1[0]; g[0]++) { const dx = O[0] + g[0] * c - dots[s]; for (g[1] = G0[1]; g[1] <= G1[1]; g[1]++) { const dy = O[1] + g[1] * c - dots[s + 1], row = g[0] * St[0] + g[1] * St[1]; for (g[2] = G0[2]; g[2] <= G1[2]; g[2]++) {
        const dz = O[2] + g[2] * c - dots[s + 2], l2 = dx * dx + dy * dy + dz * dz, i = row + g[2]; if (l2 >= best[i] || l2 > R * R) continue;
        best[i] = l2; const h = Math.abs(dx * dots[s + 3] + dy * dots[s + 4] + dz * dots[s + 5]), off = Math.max(Math.sqrt(Math.max(l2 - h * h, 0)) - 0.14, 0); D[i] = Math.round((vote[i] < 9 ? -100 : 100) * Math.min(Math.hypot(h, off), 0.7));
      } } }
    } };
    const done = () => {
      let reach = 0; for (let i = 0; i < a; i += 3) reach = Math.max(reach, V[i] * V[i] + V[i + 1] * V[i + 1] + V[i + 2] * V[i + 2]);
      it.f = { c, D, N, O, St, reach: Math.sqrt(reach) }; V = I = vote = best = null; dots.length = 0;
    };
    it.jobs = [gather, () => cross(0), () => cross(1), () => cross(2), soak, () => spread(0), () => spread(1), () => spread(2), () => spread(3), done]; return it;
  }
  const field = (d) => { const it = plan(d); if (!it) return null; while (it.jobs.length) it.jobs.shift()(); return it.f; };
  const look = { s: 0, x: 0, y: 0, z: 0 };
  function at(f, x, y, z) {      // 인형 안의 자리 → 거리와 바깥쪽
    const c = f.c, N = f.N, D = f.D; x = (x - f.O[0]) / c; y = (y - f.O[1]) / c; z = (z - f.O[2]) / c;
    if (!(x > 0 && y > 0 && z > 0 && x < N[0] - 1 && y < N[1] - 1 && z < N[2] - 1)) { look.s = 0.7; look.x = look.y = look.z = 0; return look; }
    const i = x | 0, j = y | 0, k = z | 0, u = x - i, v = y - j, w = z - k, q = i * f.St[0] + j * f.St[1] + k, X = f.St[0], Y = f.St[1];
    const a = D[q], b = D[q + 1], e = D[q + Y], g = D[q + Y + 1], A = D[q + X], B = D[q + X + 1], E = D[q + X + Y], G = D[q + X + Y + 1];
    const a0 = a + (b - a) * w, e0 = e + (g - e) * w, A0 = A + (B - A) * w, E0 = E + (G - E) * w, l = a0 + (e0 - a0) * v, L = A0 + (E0 - A0) * v;
    look.s = (l + (L - l) * u) / 100; look.x = L - l; look.y = (e0 - a0) * (1 - u) + (E0 - A0) * u; look.z = ((b - a) * (1 - v) + (g - e) * v) * (1 - u) + ((B - A) * (1 - v) + (G - E) * v) * u;
    return look;
  }
  const thin = (d, x, y, z) => { const A = P.SHAPE && P.SHAPE[d.type.id], l = Math.hypot(x, y, z) || 1; return !!A && l > d.r * A[Math.round(Math.asin(y / l) / (Math.PI / 12) + 6) * 12 + (Math.round(Math.atan2(x, z) / (Math.PI / 6)) + 12) % 12] + 0.15; };

  const BIG = 0.5; let GR = null;
  function dots(pr) {
    const all = [], pick = (from, gap) => { const o = []; next: for (const p of from) { for (const q of o) if ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2 < gap * gap) continue next; o.push(p); } return o; };
    for (const m of pr.children) { const A = m.geometry.attributes.position; for (let q = 0; q < A.count; q++) if (A.getY(q) < 0.25) all.push([A.getX(q), A.getY(q), A.getZ(q)]); }
    const fine = pick(all.sort((p, q) => p[1] - q[1]), 0.2), lead = pick(fine, BIG), L = []; GR = [];
    const kids = lead.map(() => []); for (const p of fine) { let k = 0, b = 9; lead.forEach((q, i) => { const l = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (l < b) { b = l; k = i; } }); if (b > 0) kids[k].push(p); }
    lead.forEach((p, i) => { GR.push(L.length / 3, L.length / 3 + 1 + kids[i].length); for (const q of [p, ...kids[i]]) L.push(...q); });
    return Float32Array.from(L);
  }
  const KNOB = [0, -1.25, 0]; for (const [r, y] of [[0.28, -1.2], [0.52, -1.16], [0.66, -0.85], [1.05, -0.42]]) for (let i = 0; i < 8; i++) KNOB.push(r * Math.cos(i * Math.PI / 4), y, r * Math.sin(i * Math.PI / 4));

  const s0 = { e: [0, 0, 0], v: [0, 0, 0], low: [0, 0, 0], k: 0, t: 0 }; let PT = null, MI = null, V3 = null, Q = null;
  const near = [], pool = [], RT = new Float64Array(9);
  const turnOf = (w, o) => {
    const a = Math.hypot(w[3], w[4], w[5]), k = a > 1e-6 ? Math.sin(a / 2) / a : 0.5, x = w[3] * k, y = w[4] * k, z = w[5] * k, q = Math.cos(a / 2);
    o[0] = 1 - 2 * (y * y + z * z); o[1] = 2 * (x * y - z * q); o[2] = 2 * (x * z + y * q); o[3] = 2 * (x * y + z * q); o[4] = 1 - 2 * (x * x + z * z); o[5] = 2 * (y * z - x * q); o[6] = 2 * (x * z - y * q); o[7] = 2 * (y * z + x * q); o[8] = 1 - 2 * (x * x + y * y);
  };
  const lay = (q) => { turnOf(q.o, RT); const J = q.J, I = q.I; for (let c = 0; c < 9; c += 3) for (let r = 0; r < 3; r++) I[c + r] = J[r] * RT[c] + J[3 + r] * RT[c + 1] + J[6 + r] * RT[c + 2]; };      // 돌려 그린 인형의 안으로 들어가는 행렬
  const fr = [0, 1, 2, 3].map(() => ({ h: [0, 0, 0], x: [0, 0, 0], y: [0, 0, 0], z: [0, 0, 0] }));
  const pace = (l, step) => Math.min(Math.max(step, l * F.haste, l - F.lag), F.jump);      // 남은 길이 l 을 한 장면에 얼마나 따라갈지
  P.clawFit = function (G, claw, pr, th) {
    const s = G.state, dolls = G.dolls, dt = Math.min(Math.max(s.time - s0.t, 0), 0.05); s0.t = s.time;
    if (!PT) { PT = dots(pr[0]); MI = new G.THREE.Matrix4(); V3 = new G.THREE.Vector3(); Q = new G.THREE.Quaternion(); }
    if (s.phase === 'idle') {      // 쉬는 동안 아직 표가 없는 종류를 조금씩 만든다
      for (const d of dolls) if (d.shapeOf !== d.mesh) { const it = plan(d); if (it && it.jobs.length) { it.jobs.shift()(); break; } d.field = it && it.f; d.shapeOf = d.mesh; }
    }
    const holding = ((s.phase === 'close' && dolls.some((d) => d.grip)) || ((s.phase === 'rise' || s.phase === 'return') && s.held)) ? 1 : 0;
    s0.k += (holding - s0.k) * (1 - Math.exp(-dt * 9));
    const open = Math.exp(-dt * F.back), rest = Math.exp(-dt * F.rest), busy = s.phase !== 'idle', step = F.fast * dt;
    for (let i = 0; i < 3; i++) { s0.low[i] = -Math.min(F.hug, Math.max(th[i] - G.rig.SHUT_TH, 0)); const to = s0.low[i] * s0.k; s0.e[i] = to + (s0.e[i] - to) * open; if (Math.abs(s0.e[i]) + Math.abs(s0.v[i]) < 1e-4) s0.e[i] = s0.v[i] = 0; }
    near.length = 0;
    claw.updateMatrix(); const C = claw.matrix.elements, S = P.RIG.S, cx = C[12] - C[4] * 4.3, cy = C[13] - C[5] * 4.3, cz = C[14] - C[6] * 4.3;
    for (const d of dolls) {
      if (d.fit) for (let k = 0; k < 6; k++) d.fit.o[k] *= rest;
      if (!busy) continue;
      const m = d.mesh.position; if (Math.hypot(m.x - cx, m.y - cy, m.z - cz) > d.r * 1.9 + 5) continue;
      if (d.shapeOf !== d.mesh) { d.field = field(d); d.shapeOf = d.mesh; }
      if (!d.field || Math.hypot(m.x - cx, m.y - cy, m.z - cz) > d.field.reach + 5.2) continue;
      const q = pool[near.length] || (pool[near.length] = { J: new Float64Array(9), I: new Float64Array(9), p: [0, 0, 0], o: [0, 0, 0, 0, 0, 0], on: [[], [], [], []], hot: [0, 0, 0, 0], lo: [0, 0, 0], hi: [0, 9, 0] });
      if (d.mesh.matrixAutoUpdate) d.mesh.updateMatrix();
      const e = d.mesh.matrix.elements; MI.copy(d.mesh.matrix).invert(); const v = MI.elements;
      for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) q.J[c * 3 + r] = v[c * 4 + r];
      q.p[0] = e[12]; q.p[1] = e[13]; q.p[2] = e[14]; for (let k = 0; k < 6; k++) q.o[k] = d.fit ? d.fit.o[k] : 0; lay(q);
      const X = G.XW - d.r, Z = G.ZW - d.r; q.lo[0] = Math.min(-X - e[12], 0); q.hi[0] = Math.max(X - e[12], 0); q.lo[2] = Math.min(-Z - e[14], 0); q.hi[2] = Math.max(Z - e[14], 0); q.lo[1] = Math.min(d.r - e[13], 0);      // 유리와 바닥을 뚫고 그리지 않는다
      q.d = d; q.f = d.field; q.held = d === s.held || (!s.held && d === (s.main || s.under)); near.push(q);
    }
    if (near.length) solve(th, C, S, G.DIRS);
    for (const q of near) { const d = q.d; if (!d.fit && q.o.some((x) => Math.abs(x) > 1e-3)) d.fit = { o: [0, 0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0, 0] }; if (d.fit) for (let k = 0; k < 6; k++) d.fit.o[k] = q.o[k]; }
    for (const d of dolls) if (d.mesh.wings) d.mesh.hit = false; for (const q of near) if (q.d.mesh.wings) q.d.mesh.hit = true;
    const calm = s.phase === 'rise' || s.phase === 'return' ? 1e-5 : step;      // 들고 가는 동안에는 작은 차이도 나누어 따라간다(떨림)
    for (let i = 0; i < 3; i++) { const g = s0.e[i] - s0.v[i], m = g > 0 ? pace(g * 6.7, step) / 6.7 : Math.max(0.3 * dt, -g * (1 - Math.exp(-dt * F.ease))); s0.v[i] += Math.min(Math.max(g, -m), m); pr[i].rotation.z = Math.max(th[i] + s0.v[i], Math.min(th[i], G.rig.SHUT_TH)); }
    for (const d of dolls) {
      const f = d.fit; if (!f) continue; const o = f.o, v = f.v; let all = 0;
      for (let j = 0; j < 6; j += 3) { const l = Math.hypot(o[j] - v[j], o[j + 1] - v[j + 1], o[j + 2] - v[j + 2]) * (j ? 3.5 : 1), k = l > calm ? pace(l, calm) / l : 1; for (let i = j; i < j + 3; i++) { v[i] += (o[i] - v[i]) * k; all += Math.abs(v[i]) + Math.abs(o[i]); } }
      if (all < 2e-3) { d.fit = null; continue; }
      const m = d.mesh, e = m.matrix.elements; m.position.x += v[0]; m.position.y += v[1]; m.position.z += v[2]; turnOf(v, RT);
      if (m.matrixAutoUpdate) { const a = Math.hypot(v[3], v[4], v[5]); if (a > 1e-5) m.quaternion.premultiply(Q.setFromAxisAngle(V3.set(v[3] / a, v[4] / a, v[5] / a), a)); continue; }
      for (let c = 0; c < 12; c += 4) { const x = e[c], y = e[c + 1], z = e[c + 2]; for (let r = 0; r < 3; r++) e[c + r] = RT[r * 3] * x + RT[r * 3 + 1] * y + RT[r * 3 + 2] * z; }
      e[12] += v[0]; e[13] += v[1]; e[14] += v[2];
    }
    for (const d of dolls) if (d.mesh.wings) flap(d, pr, dt);
  };
  const cut = []; let reach = null;
  function flap(d, pr, dt) {
    const m = d.mesh, hit = m.hit, W = m.wings;
    if (!hit && W[0].f === undefined && W[1].f === undefined) return;
    if (!reach) { reach = new Float32Array(40); const A = W[0].o.children[0].geometry.attributes.position; for (let i = 0; i < A.count; i++) { const b = Math.floor(A.getY(i) * 12) + 20; for (let k = b - 1; k < b + 2; k++) if (k >= 0 && k < 40) reach[k] = Math.max(reach[k], A.getX(i)); } }
    if (hit) { if (m.matrixAutoUpdate) m.updateMatrix(); MI.copy(m.matrix).invert(); }
    const v = MI.elements;
    for (const w of W) {
      if (w.n === undefined) continue; cut.length = 0; const p = w.o.position;
      if (hit) for (let i = 0; i < 3; i++) {
        const f = fr[i], c = Math.cos(pr[i].rotation.z), k = Math.sin(pr[i].rotation.z);
        for (let j = 0; j < PT.length; j += 3) {
          const r = PT[j] * c - PT[j + 1] * k, y = PT[j] * k + PT[j + 1] * c, z = PT[j + 2], X = f.h[0] + f.x[0] * r + f.y[0] * y + f.z[0] * z, Y = f.h[1] + f.x[1] * r + f.y[1] * y + f.z[1] * z, Z = f.h[2] + f.x[2] * r + f.y[2] * y + f.z[2] * z;
          const b = Math.floor((v[1] * X + v[5] * Y + v[9] * Z + v[13] - p.y) / d.r * 12) + 20; if (!(b >= 0 && b < 40 && reach[b])) continue;
          const x = (v[0] * X + v[4] * Y + v[8] * Z + v[12] - p.x) * w.k, q = v[2] * X + v[6] * Y + v[10] * Z + v[14] - p.z, l = Math.hypot(x, q); if (l < 0.5 || l > reach[b] * d.r + 0.1) continue;
          const a = Math.atan2(-q, x), e = 0.42 / l; cut.push(a - e, a + e);
        }
      }
      const f = w.f === undefined ? w.n : w.f; let to = w.n, lo = f, hi = f;
      for (let go = true; go;) { go = false; for (let i = 0; i < cut.length; i += 2) { if (cut[i] < hi && cut[i + 1] > hi) { hi = cut[i + 1]; go = true; } if (cut[i] < lo && cut[i + 1] > lo) { lo = cut[i]; go = true; } } }
      if (lo < hi) { if (!w.s) w.s = f - lo < hi - f ? -1 : 1; if (w.s < 0 ? lo < 0.15 && hi <= 2.3 : hi > 2.3 && lo >= 0.15) w.s = -w.s; to = w.s < 0 ? Math.max(lo, 0.15) : Math.min(hi, 2.3); }      // 날에 걸렸다: 가까운 쪽으로 비키고, 그쪽을 지킨다(앞으로는 몸에, 뒤로는 등에 닿을 때까지)
      else w.s = 0; if (!w.s) for (let i = 0; i < cut.length; i += 2) { if (cut[i] >= f && cut[i] < to) to = cut[i]; if (cut[i + 1] <= f && cut[i + 1] > to) to = cut[i + 1]; }      // 날 너머로는 돌아가지 않는다
      const m = (lo < hi ? 14 : 4) * dt; w.f = f + Math.min(Math.max(to - f, -m), m); if (!hit && Math.abs(w.f - w.n) < 0.05) w.f = undefined;
    }
  }
  function solve(th, C, S, DIRS) {
    for (let i = 0; i < 3; i++) {
      const D = DIRS[i], f = fr[i], X = D.x * S[0], Y = S[1], Z = D.z * S[0];
      for (let r = 0; r < 3; r++) { f.h[r] = C[r] * X + C[4 + r] * Y + C[8 + r] * Z + C[12 + r]; f.x[r] = C[r] * D.x + C[8 + r] * D.z; f.y[r] = C[4 + r]; f.z[r] = -C[r] * D.z + C[8 + r] * D.x; }
    }
    for (let r = 0; r < 3; r++) { fr[3].h[r] = C[12 + r]; fr[3].x[r] = C[r]; fr[3].y[r] = C[4 + r]; fr[3].z[r] = C[8 + r]; }
    let bs = 9, bx = 0, by = 0, bz = 0, ba = 0, tx = 0, ty = 0, tz = 0;
    const deepest = (q, i, first) => {      // first: 묶음의 대표부터 훑어 가까운 점만 골라 둔다
      const f = fr[i], hub = i > 2, T = hub ? KNOB : PT, n = hub ? T.length / 3 : GR.length / 2, a = hub ? 0 : th[i] + s0.e[i], c = Math.cos(a), k = Math.sin(a), I = q.I, ox = f.h[0] - q.p[0] - q.o[0], oy = f.h[1] - q.p[1] - q.o[1], oz = f.h[2] - q.p[2] - q.o[2], on = q.on[i]; bs = 9; if (first) on.length = 0;
      for (let g = 0, m = first ? n : 1; g < m; g++) for (let u = first ? hub ? g : GR[g * 2] : 0, end = first ? hub ? g + 1 : GR[g * 2 + 1] : on.length, lead = first && !hub; u < end; u++) {
        const j = (first ? u : on[u]) * 3, r = T[j] * c - T[j + 1] * k, y = T[j] * k + T[j + 1] * c, z = T[j + 2], wx = ox + f.x[0] * r + f.y[0] * y + f.z[0] * z, wy = oy + f.x[1] * r + f.y[1] * y + f.z[1] * z, wz = oz + f.x[2] * r + f.y[2] * y + f.z[2] * z;
        const lx = I[0] * wx + I[3] * wy + I[6] * wz, ly = I[1] * wx + I[4] * wy + I[7] * wz, lz = I[2] * wx + I[5] * wy + I[8] * wz, h = at(q.f, lx, ly, lz);
        if (hub && h.s < 0 && thin(q.d, lx, ly, lz)) continue;      // 몸통 밑에 낀 귀와 뿔은 인형을 밀지 않는다
        if (first && h.s < 0.5) on.push(u);
        if (lead) { lead = false; if (h.s > BIG + 0.12) end = u; }
        if (h.s < bs) {      // 바깥쪽: 거리표의 기울기를 세상의 방향으로
          bs = h.s; let x = I[0] * h.x + I[1] * h.y + I[2] * h.z, yy = I[3] * h.x + I[4] * h.y + I[5] * h.z, zz = I[6] * h.x + I[7] * h.y + I[8] * h.z, l = Math.hypot(x, yy, zz);
          if (l < 1) { x = wx; yy = wy; zz = wz; l = Math.hypot(x, yy, zz) || 1; }
          bx = x / l; by = yy / l; bz = zz / l; tx = wy * bz - wz * by; ty = wz * bx - wx * bz; tz = wx * by - wy * bx; ba = (-f.x[0] * y + f.y[0] * r) * bx + (-f.x[1] * y + f.y[1] * r) * by + (-f.x[2] * y + f.y[2] * r) * bz;
        }
      }
      return bs;
    };
    for (const q of near) for (let i = 0; i < 4; i++) q.hot[i] = deepest(q, i, true) < 0.5 ? 1 : 0;
    for (let it = 0; it < F.it; it++) {
      let most = 0; if (it === 8) for (const q of near) for (let i = 0; i < 4; i++) q.hot[i] = deepest(q, i, true) < 0.5 ? 1 : 0;
      for (const q of near) for (let i = 0; i < 4; i++) {
        if (!q.hot[i]) continue;
        const pen = -(i > 2 ? F.hub : q.held ? F.sink : F.side) - deepest(q, i, false); if (pen <= 0.004) continue;
        most = Math.max(most, pen);
        const wd = q.held ? F.held : F.by, g = i > 2 ? 0 : ba, ws = wd * F.spin, l = pen / (F.turn * g * g + wd + ws * (tx * tx + ty * ty + tz * tz)); if (g) s0.e[i] = Math.min(Math.max(s0.e[i] + F.turn * g * l, s0.low[i]), F.wide);
        const o = q.o, k = l * wd, t = l * ws; o[0] -= bx * k; o[1] -= by * k; o[2] -= bz * k; o[3] -= tx * t; o[4] -= ty * t; o[5] -= tz * t;
        const a = Math.hypot(o[3], o[4], o[5]); if (a > F.lean) { o[3] *= F.lean / a; o[4] *= F.lean / a; o[5] *= F.lean / a; } lay(q);
        const m = Math.hypot(o[0], o[1], o[2]); if (m > F.far) { o[0] *= F.far / m; o[1] *= F.far / m; o[2] *= F.far / m; }
        for (let c = 0; c < 3; c++) o[c] = Math.min(Math.max(o[c], q.lo[c]), q.hi[c]);
      }
      if (most < 0.01) break;
    }
  }
})();

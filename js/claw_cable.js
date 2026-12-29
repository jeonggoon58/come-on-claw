'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  P.clawCable = function (THREE, mat, trimHex) {
    const SIDES = 4, WIRE = 24;                       // 쇠줄 마디 수
    const TURNS = 30, PER = 10, LEAD = 0.8;            // 꼬불선: 감은 수, 한 바퀴의 마디, 양끝의 곧은 부분
    const R_WIRE = 0.065, R_CORD = 0.105, R_COIL = 0.31;      // 꼬불선 바깥 지름 ≈ 1 = 몸통 폭의 0.4
    const COIL = TURNS * PER, RINGS = (WIRE + 1) + 8 + (COIL + 1);
    const pos = new Float32Array(RINGS * SIDES * 3), nor = new Float32Array(RINGS * SIDES * 3), col = new Float32Array(RINGS * SIDES * 3), idx = [];
    const steel = new THREE.Color(0xc4cadb), black = new THREE.Color(0x1b1922), trim = new THREE.Color(trimHex);
    let ring = 0;
    function tube(n, color) {
      const first = ring;
      for (let i = 0; i < n; i++, ring++) {
        const c = typeof color === 'function' ? color(i) : color;
        for (let j = 0; j < SIDES; j++) c.toArray(col, (ring * SIDES + j) * 3);
        if (i < n - 1) for (let j = 0; j < SIDES; j++) { const a = ring * SIDES + j, b = ring * SIDES + (j + 1) % SIDES; idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
      }
      return first;
    }
    const WIRE_AT = tube(WIRE + 1, steel);
    const HEAD_AT = tube(4, (i) => (i < 2 ? trim : black)), COIL_AT = tube(COIL + 1, black), TAIL_AT = tube(4, (i) => (i < 2 ? black : trim));
    const geo = new THREE.BufferGeometry();
    const aPos = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage), aNor = new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', aPos); geo.setAttribute('normal', aNor); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;

    const N = 32, W = new Float64Array(12), C = new Float64Array(12), LW = new Float64Array(N + 1), LC = new Float64Array(N + 1);
    function point(b, t, o) { const u = 1 - t, a = u * u * u, c = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; for (let k = 0; k < 3; k++) o[k] = a * b[k] + c * b[3 + k] + d * b[6 + k] + e * b[9 + k]; return o; }
    function tangent(b, t, o) { const u = 1 - t; for (let k = 0; k < 3; k++) o[k] = u * u * (b[3 + k] - b[k]) + 2 * u * t * (b[6 + k] - b[3 + k]) + t * t * (b[9 + k] - b[6 + k]); const m = Math.hypot(o[0], o[1], o[2]) || 1; o[0] /= m; o[1] /= m; o[2] /= m; return o; }
    const p = [0, 0, 0], q = [0, 0, 0], T = [0, 0, 0], nn = [1, 0, 0], bb = [0, 0, 1];
    function measure(b, L) { L[0] = 0; point(b, 0, q); for (let i = 1; i <= N; i++) { point(b, i / N, p); L[i] = L[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); q[0] = p[0]; q[1] = p[1]; q[2] = p[2]; } return L[N]; }
    let seg = 0;
    function begin() { seg = 0; nn[0] = 1; nn[1] = 0; nn[2] = 0.13; }
    function at(b, L, s) {
      while (seg < N - 1 && L[seg + 1] < s) seg++;
      const t = (seg + Math.min(1, Math.max(0, (s - L[seg]) / (L[seg + 1] - L[seg] || 1)))) / N;
      point(b, t, p); tangent(b, t, T);
      let d = nn[0] * T[0] + nn[1] * T[1] + nn[2] * T[2];
      nn[0] -= T[0] * d; nn[1] -= T[1] * d; nn[2] -= T[2] * d;
      let m = Math.hypot(nn[0], nn[1], nn[2]);
      if (m < 1e-4) { nn[0] = -T[1]; nn[1] = T[0]; nn[2] = 0; m = Math.hypot(nn[0], nn[1]) || 1; }
      nn[0] /= m; nn[1] /= m; nn[2] /= m;
      bb[0] = T[1] * nn[2] - T[2] * nn[1]; bb[1] = T[2] * nn[0] - T[0] * nn[2]; bb[2] = T[0] * nn[1] - T[1] * nn[0];
    }
    function put(i, x, y, z, ex, ey, ez, fx, fy, fz, r) {
      for (let j = 0, o = i * SIDES * 3; j < SIDES; j++, o += 3) {
        const c = j === 0 ? 1 : j === 2 ? -1 : 0, s = j === 1 ? 1 : j === 3 ? -1 : 0;
        const nx = ex * c + fx * s, ny = ey * c + fy * s, nz = ez * c + fz * s;
        nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
        pos[o] = x + nx * r; pos[o + 1] = y + ny * r; pos[o + 2] = z + nz * r;
      }
    }
    const straight = (i, r) => put(i, p[0], p[1], p[2], nn[0], nn[1], nn[2], bb[0], bb[1], bb[2], r);

    function build() {
      const lw = measure(W, LW);
      begin();
      for (let i = 0; i <= WIRE; i++) { at(W, LW, lw * (1 - Math.pow(1 - i / WIRE, 1.6))); straight(WIRE_AT + i, R_WIRE); }
      const l = measure(C, LC), lead = Math.min(LEAD, l * 0.14), end = l - lead;
      begin();
      const ends = (first, list) => { for (let i = 0; i < 4; i++) { at(C, LC, list[i][0]); straight(first + i, list[i][1]); } };
      ends(HEAD_AT, [[0, 0.2], [lead * 0.45, 0.2], [lead * 0.45, 0.13], [lead, R_CORD]]);
      for (let i = 0; i <= COIL; i++) {
        const u = i / COIL, s = lead + (end - lead) * u;
        at(C, LC, s);
        const a = u * TURNS * Math.PI * 2, c = Math.cos(a), k = Math.sin(a), rc = R_COIL * Math.min(1, (s - lead) / 0.6, (end - s) / 0.6);
        const ex = nn[0] * c + bb[0] * k, ey = nn[1] * c + bb[1] * k, ez = nn[2] * c + bb[2] * k;
        const w = rc * Math.PI * 2 * TURNS / (end - lead), hx = T[0] + (bb[0] * c - nn[0] * k) * w, hy = T[1] + (bb[1] * c - nn[1] * k) * w, hz = T[2] + (bb[2] * c - nn[2] * k) * w;
        let fx = hy * ez - hz * ey, fy = hz * ex - hx * ez, fz = hx * ey - hy * ex;
        const m = Math.hypot(fx, fy, fz) || 1;
        put(COIL_AT + i, p[0] + ex * rc, p[1] + ey * rc, p[2] + ez * rc, ex, ey, ez, fx / m, fy / m, fz / m, R_CORD);
      }
      ends(TAIL_AT, [[end, R_CORD], [l - lead * 0.45, 0.13], [l - lead * 0.45, 0.2], [l, 0.2]]);
      aPos.needsUpdate = true; aNor.needsUpdate = true;
    }

    function clear(b, hub, up, near, far, skip) {
      const len = Math.hypot(b[9] - b[0], b[10] - b[1], b[11] - b[2]), stop = 1 - Math.min(0.45, skip / (len || 1));
      for (let it = 0; it < 3; it++) {
        for (let i = 2; i < 12; i++) {
          const t = i / 12;
          if (t > stop) break;
          point(b, t, p);
          const h = Math.min(2.3, Math.max(0, (p[0] - hub.x) * up.x + (p[1] - hub.y) * up.y + (p[2] - hub.z) * up.z));
          const dx = p[0] - hub.x - up.x * h, dy = p[1] - hub.y - up.y * h, dz = p[2] - hub.z - up.z * h, d = Math.hypot(dx, dy, dz) || 1e-3;
          const need = near + (far - near) * h / 2.3;
          if (d >= need) continue;
          const w1 = 3 * (1 - t) * (1 - t) * t, w2 = 3 * (1 - t) * t * t, k = (need - d) / d / (w1 * w1 + w2 * w2);
          b[3] += dx * k * w1; b[4] += dy * k * w1; b[5] += dz * k * w1; b[6] += dx * k * w2; b[7] += dy * k * w2; b[8] += dz * k * w2;
        }
      }
    }

    const up = new THREE.Vector3(), v = new THREE.Vector3(), plug = new THREE.Vector3(), end = new THREE.Vector3();
    const mid = [0, 0, 0], vel = [0, 0, 0], tgt = [0, 0, 0], lag = [0, 0, 0], old = new Float64Array(24);
    let last = null;
    const SX = 0.94, SZ = -0.34;      // 꼬불선이 늘어지는 쪽 (오른쪽 조금 뒤)
    function draw(o) {
      const hub = o.pos;
      up.set(0, 1, 0).applyQuaternion(o.quat);
      end.set(0, o.end, 0).applyQuaternion(o.quat).add(hub);
      plug.set(o.plug[0], o.plug[1], o.plug[2]).applyQuaternion(o.quat).add(hub);
      const slack = Math.min(o.slack, 4);

      const x0 = o.gx + 0.95, y0 = o.top, z0 = o.gz - 0.35;
      const dx = plug.x - x0, dy = plug.y - y0, dz = plug.z - z0, len = Math.hypot(dx, dy, dz) || 1;
      let f = Math.min(1, Math.max(0, (len - 7) / 20)); f = f * f * (3 - 2 * f);
      const A = 2.9 - 1.9 * f + slack * 0.35, h = Math.min(3.4, len * 0.36);
      C[0] = x0; C[1] = y0; C[2] = z0;
      C[3] = x0 + dx * 0.25 + SX * A; C[4] = y0 + dy * 0.3 - A * 0.55; C[5] = z0 + dz * 0.25 + SZ * A;
      C[6] = plug.x + up.x * h + SX * A; C[7] = plug.y + up.y * h - A * 0.3; C[8] = plug.z + up.z * h + SZ * A;
      C[9] = plug.x; C[10] = plug.y; C[11] = plug.z;
      for (let k = 0; k < 3; k++) tgt[k] = (C[3 + k] + C[6 + k]) / 2;
      const dt = last === null ? 0 : Math.min(1 / 30, Math.max(0, o.time - last));
      if (last === null || o.time < last - 0.5 || Math.hypot(tgt[0] - mid[0], tgt[1] - mid[1], tgt[2] - mid[2]) > 9) for (let k = 0; k < 3; k++) { mid[k] = tgt[k]; vel[k] = 0; }
      last = o.time;
      for (let k = 0; k < 3; k++) { vel[k] += ((tgt[k] - mid[k]) * 55 - vel[k] * 6) * dt; mid[k] += vel[k] * dt; lag[k] = mid[k] - tgt[k]; }
      const lm = Math.hypot(lag[0], lag[1], lag[2]), ls = lm > 2.2 ? 2.2 / lm : 1;
      for (let k = 0; k < 3; k++) { C[3 + k] += lag[k] * ls * 0.6; C[6 + k] += lag[k] * ls * 0.9; }
      clear(C, hub, up, 2.05, 1.15, 2.2);
      for (const i of [3, 6]) { C[i] = Math.min(o.xw - 0.6, Math.max(0.6 - o.xw, C[i])); C[i + 2] = Math.min(o.zw - 0.6, Math.max(0.6 - o.zw, C[i + 2])); }

      const gy = o.top, wx = end.x - o.gx, wy = end.y - gy, wz = end.z - o.gz, wl = Math.hypot(wx, wy, wz) || 1;
      const along = -(wx * up.x + wy * up.y + wz * up.z) / wl;      // 1 = 줄과 집게의 축이 한 줄
      const h3 = Math.min(wl * 0.45, 1.6 + slack * 0.7 + (1 - Math.max(0, along)) * 2.6);
      v.set(up.x * 1.6 - 0.7, 0, up.z * 1.6 + 0.2);
      const d = (v.x * wx + v.z * wz) / (wl * wl);
      v.x -= wx * d; v.y -= wy * d; v.z -= wz * d; v.normalize();
      const bow = Math.min(3.4, Math.sqrt(0.375 * wl * slack) * 1.1);
      W[0] = o.gx; W[1] = gy; W[2] = o.gz;
      W[3] = o.gx + wx / 3 + v.x * bow; W[4] = gy + wy / 3 + v.y * bow; W[5] = o.gz + wz / 3 + v.z * bow;
      W[6] = end.x + up.x * h3 + v.x * bow * 0.6; W[7] = end.y + up.y * h3 + v.y * bow * 0.6; W[8] = end.z + up.z * h3 + v.z * bow * 0.6;
      W[9] = end.x; W[10] = end.y; W[11] = end.z;
      clear(W, hub, up, 1.8, 0.2, 1.8);

      let same = true;
      for (let i = 0; i < 12; i++) if (Math.abs(W[i] - old[i]) > 0.004 || Math.abs(C[i] - old[12 + i]) > 0.004) { same = false; break; }
      if (same) return;
      old.set(W, 0); old.set(C, 12);
      build();
    }
    return { mesh, draw, curves: { wire: W, cord: C } };
  };
})();

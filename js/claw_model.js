'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const TAU = Math.PI * 2;
  function fuse(THREE, list) {
    const by = {};
    for (const e of list) (by[e[1]] = by[e[1]] || []).push(e);
    const out = {};
    for (const k in by) {
      const pos = [], nor = [], idx = [], n3 = new THREE.Matrix3(), v = new THREE.Vector3();
      for (const [g, , m] of by[k]) {
        const p = g.attributes.position, n = g.attributes.normal, base = pos.length / 3;
        n3.getNormalMatrix(m);
        const flip = m.determinant() < 0;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z);
        }
        const q = g.index ? g.index.array : null, c = q ? q.length : p.count;
        for (let i = 0; i < c; i += 3) { const a = q ? q[i] : i, b = q ? q[i + 1] : i + 1, d = q ? q[i + 2] : i + 2; if (flip) idx.push(base + a, base + d, base + b); else idx.push(base + a, base + b, base + d); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      out[k] = g;
    }
    return out;
  }

  P.clawKit = function (THREE, dirs, look, rig) {
    const V2 = (a) => a.map((p) => new THREE.Vector2(p[0], p[1]));
    const lathe = (a, n) => new THREE.LatheGeometry(V2(a), n || 48);
    const mat = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), new THREE.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));
    const shape = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); return s; };
    const slab = (s, d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 16 });
    const BALL = new THREE.SphereGeometry(1, 18, 12), HEX = new THREE.CylinderGeometry(1, 1, 1, 6), ROD = new THREE.CylinderGeometry(1, 1, 1, 16);

    const H = [], I = new THREE.Matrix4();
    H.push([lathe([[1.4, 0.3], [1.46, 0.34], [1.47, 0.42], [1.43, 0.58], [1.36, 0.7], [1.31, 0.705], [1.31, 0.735], [1.33, 0.75], [1.2, 0.9], [1.02, 1.02], [0.78, 1.11], [0.5, 1.16], [0, 1.18]], 64), 'coat', I]);
    H.push([lathe(rig ? [[0, -1.06], [0.56, -1.06], [0.68, -0.98], [0.74, -0.84], [0.76, -0.62], [0.8, -0.46], [0.94, -0.3], [1.22, -0.19], [1.4, -0.12], [1.46, -0.06], [1.45, -0.02], [1.4, 0]] : [[0, -1.02], [1.06, -1.02], [1.17, -0.94], [1.29, -0.78], [1.39, -0.56], [1.45, -0.3], [1.47, -0.08], [1.45, -0.02], [1.4, 0]], 64), 'coat', I]);
    H.push([lathe([[1.36, -0.02], [1.36, 0.32]], 48), 'dark', I]);
    for (const y of [0.0, 0.29]) H.push([new THREE.TorusGeometry(1.445, 0.05, 8, 64), 'chrome', mat(0, y, 0, Math.PI / 2)]);
    { // 불빛 열여덟 칸
      const n = 18, cell = new THREE.TorusGeometry(1.4, 0.095, 8, 5, TAU / n * 0.74);
      for (let i = 0; i < n; i++) H.push([cell, 'led', mat(0, 0.145, 0, Math.PI / 2, 0, i / n * TAU)]);
    }
    if (look.belt) for (let i = 0; i < 6; i++) { // 구명 튜브 같은 흰 띠
      const a = lathe([[1.462, 0.33], [1.482, 0.42], [1.443, 0.585], [1.372, 0.695]], 10), g = new THREE.LatheGeometry(V2([[1.462, 0.335], [1.482, 0.42], [1.443, 0.585], [1.372, 0.695]]), 10, 0, TAU / 12);
      a.dispose();
      H.push([g, 'badge', mat(0, 0, 0, 0, i / 6 * TAU - TAU / 24)]);
      if (!rig) H.push([new THREE.LatheGeometry(V2([[1.187, -0.93], [1.305, -0.775], [1.405, -0.555], [1.464, -0.3], [1.484, -0.08]]), 10, 0, TAU / 12), 'badge', mat(0, 0, 0, 0, i / 6 * TAU - TAU / 24)]);
    }
    const pk = rig ? 0.62 : 1;
    H.push([lathe([[0, -1.2], [0.86, -1.2], [0.98, -1.17], [1.06, -1.09], [1.08, -1.0], [0.9, -0.98]].map(([x, y]) => [x * pk, y]), 48), 'chrome', I]);
    H.push([lathe([[0.4, -1.215], [0.5, -1.235], [0.6, -1.215], [0.6, -1.17]].map(([x, y]) => [x * (rig ? 0.8 : 1), y]), 32), 'gold', I]);
    H.push([BALL, 'lens', mat(0, -1.19, 0, 0, 0, 0, rig ? 0.33 : 0.42, 0.1, rig ? 0.33 : 0.42)]);
    dirs.forEach((d) => {
      const a = Math.atan2(d.x, d.z) + Math.PI / 3;
      if (!rig) H.push([HEX, 'gold', mat(Math.sin(a) * 0.8, -1.2, Math.cos(a) * 0.8, 0, 0.3, 0, 0.09, 0.07, 0.09)]);
      for (let i = rig ? -1 : -2; i <= (rig ? 1 : 2); i++) {
        const q = a + i * (rig ? 0.24 : 0.135), vr = rig ? 0.745 : 1.375;
        H.push([BALL, 'dark', mat(Math.sin(q) * vr, rig ? -0.72 : -0.45, Math.cos(q) * vr, rig ? 0.04 : 0.22, q, 0, 0.055, (rig ? 0.19 : 0.25) - Math.abs(i) * 0.035, 0.05)]);
      }
      if (!rig) for (const y of [-0.45]) for (const k of [-1, 1]) { const q = a + k * 0.42; H.push([BALL, 'chrome', mat(Math.sin(q) * 1.4, y, Math.cos(q) * 1.4, 0.22, q, 0, 0.06, 0.06, 0.035)]); }
      for (const k of [-0.36, 0.36]) { const q = a + k; H.push([HEX, 'chrome', mat(Math.sin(q) * 1.13, 0.955, Math.cos(q) * 1.13, 0.62, q, 0, 0.075, 0.08, 0.075)]); }
    });
    {
      const s = new THREE.Shape(); s.moveTo(-0.5, -0.3); s.lineTo(0.12, -0.36); s.absarc(0.16, 0, 0.36, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-0.5, 0.36); s.closePath();
      const hole = new THREE.Path(); hole.absarc(-0.22, 0.02, 0.1, 0, TAU, true); s.holes.push(hole);
      const cheek = slab(s, 0.05, 0.035);
      if (rig) {      // 잘록한 목에서 뻗어 경첩을 양옆에서 무는 판. 손가락의 금 볼트가 그 바깥으로 나온다
        const q = new THREE.Shape(), r = 0.4; q.moveTo(0.5 - rig.x, 0.3); q.lineTo(0, r); q.absarc(0, 0, r, Math.PI / 2, -Math.PI / 2, true); q.lineTo(0.62 - rig.x, -0.46); q.closePath();
        const lug = slab(q, 0.05, 0.03);
        for (const d of dirs) for (const k of [-1, 1]) H.push([lug, 'chrome', new THREE.Matrix4().makeBasis(new THREE.Vector3(d.x, 0, d.z), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-d.z, 0, d.x)).setPosition(d.x * rig.x, rig.y, d.z * rig.x).multiply(mat(0, 0, k * 0.455 - 0.025))]);
      } else for (const d of dirs) {
        const a = Math.atan2(d.x, d.z), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(d.x, 0, d.z), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-d.z, 0, d.x)).setPosition(d.x * 1.42, -0.5, d.z * 1.42);
        for (const k of [-0.5, 0.45]) H.push([cheek, 'chrome', m.clone().multiply(mat(0, 0, k))]);
        const ax = (r, l, y, k, g) => H.push([g || ROD, k, m.clone().multiply(mat(0.16, 0, y, Math.PI / 2, 0, 0, r, l, r))]);
        ax(0.17, 1.0, 0, 'steel'); for (const k of [-1, 1]) { ax(0.215, 0.05, k * 0.57, 'steel'); ax(0.17, 0.14, k * 0.64, 'gold', HEX); }
        H.push([BALL, 'steel', mat(Math.sin(a) * 1.44, 0.42, Math.cos(a) * 1.44, 0, a, 0, 0.17, 0.17, 0.15)]);
      }
    }
    {
      const M = look.awn ? mat(0, 0.86, 1.33, -0.68) : mat(0, 0.8, 1.21, -0.68), on = (g, k, x) => H.push([g, k, M.clone().multiply(x || I)]);
      on(ROD, 'badge', mat(0, 0, 0, Math.PI / 2, 0, 0, 0.42, 0.12, 0.42)); on(new THREE.TorusGeometry(0.42, 0.055, 10, 40), 'gold', mat(0, 0, 0.05));
      const e = look.emblem, up = mat(0, 0, 0.06);
      if (typeof e === 'function') e({ THREE, on, mat, slab, shape, ROD, BALL, TAU, up });
      else if (e === 'star') { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, q = i % 2 ? 0.13 : 0.26; p.push([Math.cos(a) * q, Math.sin(a) * q]); } on(slab(shape(p), 0.05, 0.05), 'gold', up); }
      else if (e === 'flake') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, R = mat(0, 0, 0.09, 0, 0, a); on(ROD, 'mark', R.clone().multiply(mat(0, 0.16, 0, 0, 0, 0, 0.032, 0.3, 0.032))); for (const k of [-1, 1]) on(ROD, 'mark', R.clone().multiply(mat(k * 0.05, 0.22, 0, 0, 0, -k * 0.85, 0.026, 0.13, 0.026))); }
      else if (e === 'shell') { for (let i = -3; i <= 3; i++) on(BALL, 'mark', mat(Math.sin(i * 0.36) * 0.15, -0.1 + Math.cos(i * 0.36) * 0.17, 0.07, 0, 0, -i * 0.36, 0.055, 0.17 - Math.abs(i) * 0.012, 0.05)); on(BALL, 'gold', mat(0, -0.19, 0.08, 0, 0, 0, 0.1, 0.05, 0.05)); }
      else if (e === 'heart') { const s = new THREE.Shape(); s.moveTo(0, -0.24); s.bezierCurveTo(-0.34, 0, -0.26, 0.26, -0.1, 0.22); s.bezierCurveTo(-0.03, 0.2, 0, 0.14, 0, 0.12); s.bezierCurveTo(0, 0.14, 0.03, 0.2, 0.1, 0.22); s.bezierCurveTo(0.26, 0.26, 0.34, 0, 0, -0.24); on(slab(s, 0.05, 0.05), 'mark', up); }
      else { on(BALL, 'gold', mat(0, 0, 0.1, 0, 0, 0, 0.17, 0.17, 0.12)); on(new THREE.TorusGeometry(0.27, 0.03, 8, 32), 'led', mat(0, 0, 0.12, 1.15, 0, 0.35)); }
    }
    if (look.awn) {
      const W = 12, N = 12, R = 12, prof = [[0.42, 1.27], [0.62, 1.245], [0.9, 1.17], [1.14, 1.05], [1.33, 0.88], [1.46, 0.66], [1.535, 0.42], [1.55, 0.2]];
      const at = (t) => { const x = Math.min(t, 0.999) * (prof.length - 1), i = Math.floor(x), f = x - i; return [prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f]; };
      for (let w = 0; w < W; w++) {
        const pos = [], idx = [];
        for (let j = 0; j <= N; j++) {
          const u = j / N, a = (w - 0.5 + u) / W * TAU, end = 0.7 + 0.16 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 2 - 1, 2))), puff = 1 + 0.018 * Math.sin(u * Math.PI);
          for (let i = 0; i <= R; i++) { const t = i / R, p = at(Math.min(t / 0.9, 1) * end), k = (t > 0.9 ? 1 - (t - 0.9) / 0.1 * 0.07 : 1) * puff; pos.push(Math.sin(a) * p[0] * k, p[1] - (t > 0.9 ? (t - 0.9) * 0.4 : 0), Math.cos(a) * p[0] * k); if (j < N && i < R) { const q = j * (R + 1) + i, v = q + R + 1; idx.push(q, q + 1, v, v, q + 1, v + 1); } }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        H.push([g, w % 2 ? 'mark' : 'icing', I]);
      }
      H.push([new THREE.TorusGeometry(0.46, 0.06, 8, 32), 'gold', mat(0, 1.27, 0, Math.PI / 2)]);
    } else if (look.cap) {      // 지붕에 흘러내린 눈·생크림
      const N = 60, R = 14, pos = [], idx = [], prof = [[0, 1.27], [0.5, 1.25], [0.86, 1.17], [1.12, 1.05], [1.32, 0.88], [1.45, 0.66], [1.52, 0.44], [1.54, 0.22]];
      const at = (t) => { const x = Math.min(t, 0.999) * (prof.length - 1), i = Math.floor(x), f = x - i; return [prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f, prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f]; };
      for (let j = 0; j <= N; j++) {
        const a = j / N * TAU, front = Math.exp(-Math.pow(Math.atan2(Math.sin(a), Math.cos(a)) / 0.42, 2));      // 정면의 문장은 비켜 간다
        const end = (0.6 + 0.13 * Math.sin(a * 7 + 0.6) + 0.07 * Math.sin(a * 4 + 2)) * (1 - front) + 0.3 * front;
        for (let i = 0; i <= R; i++) { const t = i / R, p = at(Math.min(t / 0.86, 1) * end), k = t > 0.86 ? 1 - (t - 0.86) / 0.14 * 0.09 : 1; pos.push(Math.sin(a) * p[0] * k, p[1] - (t > 0.86 ? (t - 0.86) * 0.35 : 0), Math.cos(a) * p[0] * k); if (j < N && i < R) { const u = j * (R + 1) + i, v = u + R + 1; idx.push(u, u + 1, v, v, u + 1, v + 1); } }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      H.push([g, 'icing', I]);
      if (look.sprinkle) for (let i = 0; i < 26; i++) { const a = i * 2.4 + 0.5, p = at(0.14 + (i * 0.381 % 1) * 0.36); if (Math.cos(a) > 0.86) continue; H.push([BALL, ['gold', 'trim', 'badge'][i % 3], mat(Math.sin(a) * p[0], p[1] + 0.01, Math.cos(a) * p[0], 0.7, a, i, 0.095, 0.032, 0.032)]); }
    }
    const hub = fuse(THREE, H);

    const C = [];
    C.push([lathe([[0, -0.42], [0.8, -0.42], [0.84, -0.36], [0.84, -0.26], [0.76, -0.2], [0, -0.2]], 40), 'chrome', I]);
    const sl = rig ? 1.2 : 4.3, ty = 0.44 + sl;      // 스프링 길이와 위 끝
    const PLUG = rig ? [0.7, 0.16, -0.25] : null;
    if (PLUG) C.push([ROD, 'chrome', mat(PLUG[0], -0.1, PLUG[2], 0, 0, 0, 0.17, 0.3, 0.17)], [ROD, 'dark', mat(PLUG[0], 0.09, PLUG[2], 0, 0, 0, 0.13, 0.14, 0.13)]);
    C.push([HEX, 'chrome', mat(0, -0.06, 0, 0, 0.2, 0, 0.6, 0.26, 0.6)], [lathe([[0.5, 0.04], [0.56, 0.08], [0.5, 0.13], [0.54, 0.18], [0.47, 0.23], [0.5, 0.28], [0.42, 0.33], [0.44, 0.4], [0, 0.42]], 28), 'dark', I]);
    C.push([new THREE.TorusGeometry(0.62, 0.04, 8, 40), 'gold', mat(0, -0.2, 0, Math.PI / 2)]);
    {
      class Helix extends THREE.Curve { getPoint(t, o) { const e = Math.min(t, 1 - t), n = rig ? 4 : 13, a = t * TAU * n; return (o || new THREE.Vector3()).set(Math.cos(a) * (0.31 - 0.05 * Math.exp(-e * 30)), 0.44 + t * sl, Math.sin(a) * (0.31 - 0.05 * Math.exp(-e * 30))); } }
      C.push([new THREE.TubeGeometry(new Helix(), rig ? 80 : 300, 0.095, 7, false), 'coil', I]);
      C.push([lathe([[0.2, ty - 0.02], [0.42, ty - 0.02], [0.44, ty + 0.06], [0.44, ty + 0.26], [0.36, ty + 0.34], [0.14, ty + 0.36]].map(([x, y]) => [rig ? x * 0.8 : x, y]), 28), 'chrome', I]);
    }
    const cap = fuse(THREE, C);

    const rod = (() => {
      const N = 24, Y = [[-0.5, 0.92], [-0.2, 0.95], [-0.18, 1.02], [0.36, 0.86], [0.42, 1.05], [0.5, 1.05]], pos = [], idx = [];
      Y.forEach(([y, r], i) => { for (let j = 0; j < N; j++) { const a = j / N * TAU, c = Math.cos(a), s = Math.sin(a), flat = Math.max(Math.abs(c), Math.abs(s)), q = r * (0.78 + 0.22 / flat * 0.98) * (i === 2 || i === 3 ? (Math.abs(c) > 0.93 ? 0.84 : 1) : 1); pos.push(c * q, y, s * q); if (i < Y.length - 1) { const u = i * N + j, v = i * N + (j + 1) % N; idx.push(u, u + N, v, v, u + N, v + N); } } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    })();
    const sleeve = lathe([[0, -0.5], [0.8, -0.5], [0.96, -0.45], [1, -0.36], [1, -0.1], [0.86, -0.06], [0.86, 0.02], [1, 0.06], [1, 0.14], [0.86, 0.18], [0.86, 0.24], [1, 0.28], [1.02, 0.4], [0.9, 0.48], [0.7, 0.5], [0, 0.5]], 28);
    const strut = fuse(THREE, [[ROD, 'a', mat(0, 0, 0, 0, 0, 0, 0.62, 1, 0.62)], [lathe([[0.7, -0.5], [1.2, -0.47], [1.3, -0.4], [1.3, 0.02], [1.05, 0.07], [0.6, 0.08]], 20), 'b', I]]);

    const knuckle = lathe([[0, -0.5], [0.86, -0.5], [1, -0.43], [1, -0.24], [0.88, -0.19], [0.72, -0.18], [0.72, 0.18], [0.88, 0.19], [1, 0.24], [1, 0.43], [0.86, 0.5], [0, 0.5]], 32);
    const bolt = fuse(THREE, [[ROD, 'a', mat(0, 0, 0, 0, 0, 0, 0.62, 0.86, 0.62)], [ROD, 'a', mat(0, 0.435, 0, 0, 0, 0, 1.35, 0.03, 1.35)], [ROD, 'a', mat(0, -0.435, 0, 0, 0, 0, 1.35, 0.03, 1.35)], [HEX, 'a', mat(0, 0.475, 0, 0, 0, 0, 1.05, 0.08, 1.05)], [HEX, 'a', mat(0, -0.475, 0, 0, 0, 0, 1.05, 0.08, 1.05)]]).a;
    return { hub, cap, rod, sleeve, strut, knuckle, bolt, top: ty + 0.34, plug: PLUG };      // top·plug = 마개 좌표의 줄 끝과 꼬불선 꼭지
  };

  P.clawBlade = function (THREE, len, k, tint) {
    const C = [[0, -0.53], [0.2, -0.34], [0.42, -0.06], [0.44, 0.17], [0.14, 0.4], [-0.56, 0.585]].map((p) => new THREE.Vector2(p[0] * k, p[1] * len));
    const line = new THREE.SplineCurve(C), N = 46, M = 32, pos = [], col = [], idx = [];
    const at = (list, t) => { const x = t * (list.length - 1), i = Math.min(Math.floor(x), list.length - 2), f = x - i, e = f * f * (3 - 2 * f); return list[i] + (list[i + 1] - list[i]) * e; };
    const WIDE = [0.34, 0.36, 0.47, 0.46, 0.33, 0.02], THICK = [0.24, 0.2, 0.18, 0.17, 0.13, 0.015], T = tint || [1, 1, 1];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = line.getPoint(t), d = line.getTangent(t), w = at(WIDE, t) * k, h = at(THICK, t) * k;
      const rise = Math.sin(Math.min(Math.max((t - 0.1) / 0.84, 0), 1) * Math.PI);                 // 등줄기는 가운데가 가장 높다
      for (let j = 0; j < M; j++) {
        const a = j / M * TAU, c = Math.cos(a), s = Math.sin(a), u = Math.sign(c) * Math.pow(Math.abs(c), 0.5);
        const rib = s > 0 ? rise * (1.05 * Math.exp(-Math.pow(u / 0.2, 2)) - 0.42 * Math.exp(-Math.pow((Math.abs(u) - 0.52) / 0.17, 2))) : -rise * 0.3 * Math.exp(-Math.pow(u / 0.4, 2)) * -1;
        const q = h * (Math.sign(s) * Math.pow(Math.abs(s), 0.5) + rib);
        pos.push(w * u, (p.y - d.x * q) / len, p.x + d.y * q);
        const f = s > 0.1 ? Math.min(rise * 1.6, 1) * Math.min(Math.max((0.27 - Math.abs(Math.abs(u) - 0.52)) / 0.08, 0), 1) : 0;
        col.push(1 + (T[0] - 1) * f, 1 + (T[1] - 1) * f, 1 + (T[2] - 1) * f);
        if (i < N) { const x = i * M + j, y = i * M + (j + 1) % M; idx.push(x, x + M, y, y, x + M, y + M); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
})();

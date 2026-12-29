'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const TAU = Math.PI * 2;
  const S = [0, 0], E = [1.3, -2.45], M = [1.6, -4.65], T = [-0.65, -6.65], END = [-0.83, -6.775];

  P.clawProng = function (THREE, look) {
    const deep = ((look && look.tint) || [1, 1, 1]).map((c) => c * c);        // 홈의 색은 한 단계 진하게
    const bins = { blade: [], coat: [], gold: [], dark: [] };
    const add = (k, g, m) => bins[k].push([g, m || new THREE.Matrix4()]);
    const mat = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(1, 1, 1));
    const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
    const table = (list, x) => { let i = 0; while (i < list.length - 2 && x > list[i + 1][0]) i++; const a = list[i], b = list[i + 1]; return a[1] + (b[1] - a[1]) * smooth(a[0], b[0], x); };

    function loft(rings) {
      const n = rings.length, m = rings[0].length, pos = [], col = [], idx = [];
      for (const r of rings) for (const p of r) { pos.push(p[0], p[1], p[2]); const c = p[3] || [1, 1, 1]; col.push(c[0], c[1], c[2]); }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); }
      for (const [i, dir] of [[0, 0], [n - 1, 1]]) {
        const base = pos.length / 3, mid = [0, 0, 0];
        for (const p of rings[i]) { mid[0] += p[0] / m; mid[1] += p[1] / m; mid[2] += p[2] / m; }
        for (const p of rings[i]) { pos.push(p[0], p[1], p[2]); col.push(1, 1, 1); }
        pos.push(mid[0], mid[1], mid[2]); col.push(1, 1, 1);
        for (let j = 0; j < m; j++) { const a = base + j, b = base + (j + 1) % m; if (dir) idx.push(a, base + m, b); else idx.push(a, b, base + m); }
      }
      let vol = 0;
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
        vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) + pos[a + 1] * (pos[b + 2] * pos[c] - pos[b] * pos[c + 2]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]);
      }
      if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    const way = [[E, -81], [M, -110], [T, -143], [END, -153]];            // 점과 그 자리의 진행 방향(도)
    const line = new THREE.CurvePath();
    for (let i = 0; i < way.length - 1; i++) {
      const [a, da] = way[i], [b, db] = way[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 3, r = Math.PI / 180;
      const v = (x, y) => new THREE.Vector3(x, y, 0);
      line.add(new THREE.CubicBezierCurve3(v(a[0], a[1]), v(a[0] + Math.cos(da * r) * L, a[1] + Math.sin(da * r) * L), v(b[0] - Math.cos(db * r) * L, b[1] - Math.sin(db * r) * L), v(b[0], b[1])));
    }
    const len = line.getLength();
    const WIDE = [[0, 0.6], [0.14, 0.66], [0.41, 0.9], [0.62, 0.78], [0.8, 0.5], [0.92, 0.24], [1, 0.05]];
    const THICK = [[0, 0.42], [0.41, 0.455], [0.7, 0.435], [0.86, 0.33], [0.95, 0.19], [1, 0.05]];
    const OUT = [[1, 0, 0, 0], [0.94, 0.52, 0, 0.42], [0.82, 0.8, 0, 0.62], [0.67, 0.8, 0, 0.78], [0.56, 0.52, 1, 0.86], [0.42, 0.52, 1, 0.93], [0.31, 0.8, 0, 0.96], [0.17, 0.84, 0, 0.99], [0.08, 1.13, 0, 1], [0, 1.18, 0, 1]];
    const IN = [[0.42, -0.95], [0.86, -0.66]];
    const SEC = [];
    for (const p of OUT) SEC.push(p);                                       // 오른쪽 가장자리 → 등줄기
    for (let i = OUT.length - 2; i >= 0; i--) { const p = OUT[i]; SEC.push([-p[0], p[1], p[2], p[3]]); }
    for (let i = IN.length - 1; i >= 0; i--) SEC.push([-IN[i][0], IN[i][1], 0, IN[i][1]]);
    SEC.push([0, -1, 0, -1]);
    for (const p of IN) SEC.push([p[0], p[1], 0, p[1]]);
    {
      const rings = [], N = 23;
      for (let i = 0; i <= N; i++) {
        const t = i / N, p = line.getPointAt(t), d = line.getTangentAt(t), nx = -d.y, ny = d.x;      // n = 바깥
        const w = table(WIDE, t) / 2, h = table(THICK, t) / 2.22, relief = smooth(0.06, 0.2, t) * (1 - smooth(0.72, 0.9, t));
        const zoff = 0.07 * smooth(0.72, 1, t);                             // 세 끝이 한 점에서 겹치지 않게 살짝 비낀다
        rings.push(SEC.map((s) => {
          const v = (s[3] + (s[1] - s[3]) * relief - 0.12) * h, f = s[2] * relief;
          return [p.x + nx * v, p.y + ny * v, zoff + s[0] * w, [1 + (deep[0] - 1) * f, 1 + (deep[1] - 1) * f, 1 + (deep[2] - 1) * f]];
        }));
      }
      add('blade', loft(rings));
    }

    {
      const dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      const HW = [[0, 0.33], [0.45, 0.3], [1, 0.31]], HT = [[0, 0.33], [0.5, 0.265], [1, 0.265]];   // z 반너비, 면 안 반두께
      const at = (t, a, b) => [S[0] + dx * t + nx * a, S[1] + dy * t + ny * a, b];
      const rings = [], M2 = 16, sq = (c) => Math.sign(c) * Math.pow(Math.abs(c), 0.55);
      for (let i = 0; i <= 5; i++) {
        const t = i / 5, w = table(HW, t), h = table(HT, t), r = [];
        for (let j = 0; j < M2; j++) {
          const a = j / M2 * TAU, c = Math.cos(a), s = Math.sin(a);
          const crown = c > 0.8 ? 0.035 : 0;                               // 바깥 등의 낮은 턱
          r.push(at(t, sq(c) * h + crown, sq(s) * w));
        }
        rings.push(r);
      }
      add('coat', loft(rings));
      for (const ka of [-1, 1]) for (const kb of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 4; i++) { const t = 0.06 + i / 4 * 0.86, p = at(t, ka * table(HT, t) * 0.82, kb * table(HW, t) * 0.83); pts.push(new THREE.Vector3(p[0], p[1], p[2])); }
        add('blade', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 5, 0.05, 4, false));
      }
    }

    const lathe = (a, n) => new THREE.LatheGeometry(a.map((p) => new THREE.Vector2(p[0], p[1])), n);
    const Z = mat(0, 0, 0, Math.PI / 2);                                    // 돌림축 y → z
    const zat = (x, y, z, turn) => mat(x, y, z || 0).multiply(Z).multiply(mat(0, 0, 0, 0, turn || 0, 0));
    add('coat', lathe([[0, -0.34], [0.34, -0.34], [0.41, -0.31], [0.44, -0.25], [0.44, 0.25], [0.41, 0.31], [0.34, 0.34], [0, 0.34]], 14), zat(0, 0));
    for (const k of [-1, 1]) {
      add('blade', new THREE.TorusGeometry(0.315, 0.035, 4, 12), mat(0, 0, k * 0.345));
      add('dark', new THREE.CylinderGeometry(0.27, 0.27, 0.04, 14), zat(0, 0, k * 0.355));
      add('gold', lathe([[0, -0.035], [0.215, -0.035], [0.235, 0], [0.215, 0.035], [0, 0.035]], 10), zat(0, 0, k * 0.39));
      add('gold', new THREE.CylinderGeometry(0.15, 0.17, 0.09, 6), mat(0, 0, k * 0.45).multiply(mat(0, 0, 0, k * Math.PI / 2)));
    }

    {
      add('blade', lathe([[0, -0.3], [0.22, -0.3], [0.25, -0.27], [0.25, 0.27], [0.22, 0.3], [0, 0.3]], 10), zat(E[0], E[1]));
      const a1 = Math.atan2(S[1] - E[1], S[0] - E[0]), a2 = -81 * Math.PI / 180;
      const p1 = [Math.cos(a1) * 0.5, Math.sin(a1) * 0.5], p2 = [Math.cos(a2) * 0.6, Math.sin(a2) * 0.6];
      const sh = new THREE.Shape();
      sh.absarc(p1[0], p1[1], 0.17, a1 - Math.PI / 2, a1 + Math.PI / 2, false);
      sh.absarc(0, 0, 0.3, a1 + Math.PI * 0.55, a2 - Math.PI * 0.55 + TAU, false);
      sh.absarc(p2[0], p2[1], 0.16, a2 - Math.PI / 2, a2 + Math.PI / 2, false);
      sh.absarc(0, 0, 0.3, a2 + Math.PI * 0.55, a1 - Math.PI * 0.55 + TAU, false);
      const plate = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 1, curveSegments: 2 });
      for (const z of [-0.38, 0.34]) add('blade', plate, mat(E[0], E[1], z));
      for (const k of [-1, 1]) {
        add('gold', lathe([[0, -0.025], [0.185, -0.025], [0.2, 0], [0.185, 0.025], [0, 0.025]], 12), zat(E[0], E[1], k * 0.41));
        add('gold', new THREE.CylinderGeometry(0.115, 0.135, 0.07, 6), mat(E[0], E[1], k * 0.46).multiply(mat(0, 0, 0, k * Math.PI / 2)));
        for (const p of [p1, p2]) add('dark', new THREE.CylinderGeometry(0.055, 0.065, 0.04, 8), mat(E[0] + p[0], E[1] + p[1], k * 0.4).multiply(mat(0, 0, 0, k * Math.PI / 2)));
      }
    }

    const out = {};
    for (const k in bins) {
      const pos = [], nor = [], col = [], idx = [], n3 = new THREE.Matrix3(), v = new THREE.Vector3();
      for (const [g, m] of bins[k]) {
        const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, base = pos.length / 3;
        n3.getNormalMatrix(m);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z);
          if (c) col.push(c.getX(i), c.getY(i), c.getZ(i)); else col.push(1, 1, 1);
        }
        const q = g.index ? g.index.array : null, count = q ? q.length : p.count;
        for (let i = 0; i < count; i++) idx.push(base + (q ? q[i] : i));
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
      if (k === 'blade') g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      out[k] = g;
    }
    return out;
  };
})();

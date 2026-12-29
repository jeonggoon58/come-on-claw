'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls) return;
  const { both } = P.dollKit;

  const onSurf = (R, c, s, x, y, z, out) => {      // 방향 (x,y,z) 의 겉면 자리. out 만큼 바깥으로
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const q = R(x, y, z), n = [x / s[0], y / s[1], z / s[2]], m = Math.hypot(n[0], n[1], n[2]), o = out || 0;
    return { p: [c[0] + x * q * s[0] + n[0] / m * o, c[1] + y * q * s[1] + n[1] / m * o, c[2] + z * q * s[2] + n[2] / m * o], n: [n[0] / m, n[1] / m, n[2] / m] };
  };
  const frontZ = (R, c, s, x, y) => {              // (x, y) 에서 앞(+z) 겉면의 z
    let a = c[2], b = c[2] + s[2] * 2;
    for (let i = 0; i < 28; i++) {
      const z = (a + b) / 2, u = (x - c[0]) / s[0], v = (y - c[1]) / s[1], w = (z - c[2]) / s[2], l = Math.hypot(u, v, w) || 1e-6;
      if (l < R(u / l, v / l, w / l)) a = z; else b = z;
    }
    return a;
  };
  const aim = (m, d) => { m.quaternion.setFromUnitVectors(m.position.clone().set(0, 1, 0), m.position.clone().set(d[0], d[1], d[2]).normalize()); return m; };   // +y 를 d 쪽으로
  const line = (K, name, R, c, s, xy, th, mat, out) => K.add(K.tube(name, xy.map((e) => [e[0], e[1], frontZ(R, c, s, e[0], e[1]) + (out === undefined ? 0.008 : out), th]), 24, 6), mat, 0, 0, 0, 1, 1, 1);
  const blushes = (K, R, c, s, x, y, color, w, kind) => both((k) => {
    const q = onSurf(R, c, s, (k * x - c[0]) / s[0], (y - c[1]) / s[1], (frontZ(R, c, s, k * x, y) - c[2]) / s[2], -0.01);
    const m = K.add(K.SPH, K.dye(kind || 'felt', color), q.p[0], q.p[1], q.p[2], w || 0.11, (w || 0.11) * 0.62, 0.025);
    m.rotation.order = 'YXZ'; m.rotation.set(-Math.asin(q.n[1]), Math.atan2(q.n[0], q.n[2]), 0);
  });

  const ball = () => 1;
  const domeR = (flat) => (x, y, z) => (y >= 0 ? 1 : 1 / Math.sqrt(x * x + z * z + (y * y) / (flat * flat)));
  const crabR = (x, y, z) => Math.pow(Math.pow(Math.abs(x), 2.5) + Math.pow(Math.abs(y), 2.5) + Math.pow(Math.abs(z), 2.5), -0.4);
  const turtleBase = domeR(0.5), jellyR = domeR(0.36);
  const sharkR = (x, y, z) => 1 + 0.27 * Math.pow(Math.max(y * 0.42 + z * 0.9075, 0), 7);      // 앞·위로 뾰족한 주둥이
  const hill = (v, at, w) => Math.exp(-(v - at) * (v - at) / (w * w));
  const taper = (geo, y0, y1, a, b) => {
    if (geo.userData.taper) return geo;
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (a + (b - a) * Math.min(Math.max((p.getY(i) - y0) / (y1 - y0), 0), 1)));
    geo.computeVertexNormals(); geo.userData.taper = true;
    return geo;
  };
  function claw(K, k, x, y, z, size, tilt, mat) {
    const g = K.group(x, y, z); g.rotation.z = -k * tilt; g.scale.setScalar(size);
    K.add(K.SPH, mat, 0, 0, 0, 0.92, 0.86, 0.66, true, g);
    K.add(K.tube('sea-claw-out' + k, [[k * 0.22, 0.2, 0, 0.66], [k * 0.86, 0.9, 0, 0.58], [k * 0.66, 1.7, 0, 0.32], [k * 0.12, 2.1, 0, 0.1]], 18, 14), mat, 0, 0, 0, 1, 1, 1, true, g);
    K.add(K.tube('sea-claw-in' + k, [[-k * 0.3, 0.2, 0, 0.5], [-k * 0.78, 0.84, 0, 0.4], [-k * 0.6, 1.36, 0, 0.22], [-k * 0.24, 1.66, 0, 0.08]], 16, 12), mat, 0, 0, 0, 1, 1, 1, true, g);
  }

  function cap(g, D, z, back, color) {
    const r = Math.sqrt(1 - z * z);
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = i / 80 * D.TAU, x = Math.cos(a) * r, y = Math.sin(a) * r, az = Math.atan2(x, z);
      const u = (back ? 0.75 : 0.25) + (back ? -1 : 1) * az / D.TAU, v = Math.acos(Math.max(-1, Math.min(1, y))) / Math.PI;
      g.lineTo(u * D.W, v * D.H);
    }
    g.fillStyle = color; g.fill();
  }
  function bib(g, D, A, top, color) {
    for (const off of [-D.W, 0, D.W]) {
      g.beginPath();
      for (let i = 0; i <= 60; i++) { const az = -A + i / 60 * 2 * A; g.lineTo((0.25 + az / D.TAU) * D.W + off, Math.acos(Math.max(-1, Math.min(1, top(az)))) / Math.PI * D.H); }
      g.lineTo((0.25 + A / D.TAU) * D.W + off, D.H + 4); g.lineTo((0.25 - A / D.TAU) * D.W + off, D.H + 4);
      g.closePath(); g.fillStyle = color; g.fill();
    }
  }
  function stitch(g, D, A, top, up, color) {
    g.save(); g.lineCap = 'round'; g.setLineDash([4.5, 5]); g.lineWidth = 1.8; g.strokeStyle = color; g.beginPath();
    for (let i = 0; i <= 60; i++) { const az = -A + i / 60 * 2 * A; g.lineTo((0.25 + az / D.TAU) * D.W, Math.acos(Math.max(-1, Math.min(1, top(az) + up))) / Math.PI * D.H); }
    g.stroke(); g.restore();
  }
  const spot = (g, D, x, y, z, r, color) => {
    const q = D.px(x, y, z), sn = Math.max(Math.sin(q[1] / D.H * Math.PI), 0.3);
    g.fillStyle = color; g.beginPath(); g.ellipse(q[0], q[1], D.sizePx(r) / sn, D.sizePx(r), 0, 0, D.TAU); g.fill();
  };

  const PADS = [[0, 0]];
  for (let i = 0; i < 6; i++) PADS.push([0.66, i / 6 * Math.PI * 2]);
  for (let i = 0; i < 12; i++) PADS.push([1.23, (i + 0.5) / 12 * Math.PI * 2]);
  for (const p of PADS) p.push(Math.sin(p[0]) * Math.sin(p[1]), Math.cos(p[0]), Math.sin(p[0]) * Math.cos(p[1]));
  const padGap = (x, y, z) => {      // 조각 경계까지 남은 각도(경계에서 0)
    let a = 9, b = 9;
    for (const p of PADS) { const d = Math.acos(Math.max(-1, Math.min(1, x * p[2] + y * p[3] + z * p[4]))); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    return (b - a) / 2;
  };
  const turtleR = (x, y, z) => {
    if (y < 0) return turtleBase(x, y, z);
    const t = 1 - Math.min(padGap(x, y, z) / 0.2, 1), f = Math.min(y / 0.1, 1);
    return 1 + 0.085 * (1 - t * t * t) * f * f * (3 - 2 * f);
  };
  function pads(g, D, inset, draw) {      // 조각마다 안쪽으로 inset 만큼 들어간 테두리를 그림 위에 놓는다
    PADS.forEach((p, n) => {
      const up = Math.abs(p[3]) > 0.99, c = [p[2], p[3], p[4]], u = up ? [0, 0, 1] : [Math.cos(p[1]), 0, -Math.sin(p[1])], v = up ? [1, 0, 0] : [c[1] * u[2], c[2] * u[0] - c[0] * u[2], -c[1] * u[0]], pts = [];
      for (let i = 0; i < 48; i++) {
        const b = i / 48 * D.TAU, d = [0, 1, 2].map((j) => u[j] * Math.cos(b) + v[j] * Math.sin(b)), to = (r) => [0, 1, 2].map((j) => c[j] * Math.cos(r) + d[j] * Math.sin(r));
        let lo = 0, hi = 0.7;
        for (let j = 0; j < 14; j++) { const m = (lo + hi) / 2, q = to(m), own = PADS.every((o) => o === p || o[2] * q[0] + o[3] * q[1] + o[4] * q[2] <= c[0] * q[0] + c[1] * q[1] + c[2] * q[2]); if (own && q[1] > -0.06) lo = m; else hi = m; }
        const q = to(Math.max(lo - inset, 0.02)); let az = Math.atan2(q[0], q[2]);
        if (!up) { while (az - p[1] > Math.PI) az -= D.TAU; while (az - p[1] < -Math.PI) az += D.TAU; }
        pts.push([(0.25 + az / D.TAU) * D.W, Math.acos(q[1]) / Math.PI * D.H]);
      }
      if (up) pts.sort((a, b) => a[0] - b[0]);
      for (const off of [-D.W, 0, D.W]) {
        g.beginPath(); if (up) g.moveTo(pts[0][0] - 9 + off, 0);
        for (const e of pts) g.lineTo(e[0] + off, e[1]);
        if (up) g.lineTo(pts[47][0] + 9 + off, 0); else g.closePath();
        draw(n);
      }
    });
  }

  let shellGeo = null;
  const SHELL = (() => {
    const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const W = 1.95, T = 1.43, R0 = 0.49, C = 0.55, TURN = 3.5, RIB = 9, TAU = Math.PI * 2;
    const n = unit([0.42, 0.78, -0.46]), t = unit([n[0] * -n[2], n[1] * -n[2], 1 - n[2] * n[2]]), e = cross(n, t), mouth = [0.1, -0.36, 0.2];
    const A = [0, 1, 2].map((i) => mouth[i] - R0 * e[i] + T * n[i]);
    const mid = (f) => { const g = Math.pow(W, f / TAU), c = Math.cos(f), s = Math.sin(f), d = [0, 1, 2].map((i) => c * e[i] + s * t[i]); return { g, d, p: [0, 1, 2].map((i) => A[i] - T * g * n[i] + R0 * g * d[i]) }; };
    const at = (f, a) => {
      const m = mid(f), r = C * m.g * (1 + 0.05 * Math.cos(f * RIB) * (0.4 + 0.6 * Math.cos(a)) + 0.07 * hill(a, 0.75, 0.5)), c = Math.cos(a), s = Math.sin(a);
      return [0, 1, 2].map((i) => m.p[i] + r * (c * m.d[i] + s * n[i]));
    };
    const make = (THREE) => {
      const N = 150, M = 22, pos = [], nor = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
        const f = -(1 - i / N) * TURN * TAU, a = -Math.PI + j / M * TAU, h = 0.02, p = at(f, a), m = mid(f);
        const du = at(f + h, a).map((v, k) => v - at(f - h, a)[k]), dv = at(f, a + h).map((v, k) => v - at(f, a - h)[k]);
        let q = unit(cross(du, dv)); if (q.reduce((s, v, k) => s + v * (p[k] - m.p[k]), 0) < 0) q = q.map((v) => -v);
        pos.push(...p); nor.push(...q); uv.push(j / M, f * RIB / TAU + 0.35 * Math.sin(a) + 40);
        if (i < N && j < M) { const u = i * (M + 1) + j, v = u + M + 1; idx.push(u, u + 1, v, v, u + 1, v + 1); }
      }
      const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
      g.setAttribute('position', new F(pos, 3)); g.setAttribute('normal', new F(nor, 3)); g.setAttribute('uv', new F(uv, 2)); g.setIndex(idx); g.userData.grid = [N + 1, M + 1];
      return g;
    };
    return { n, t, e, A, mouth, C, tip: mid(-TURN * TAU).p, at, geo: () => shellGeo || (shellGeo = make(P.THREE)) };
  })();

  const CRAB = { R: crabR, c: [0, -0.23, 0], s: [0.92, 0.73, 0.78] };
  const WHALE = { R: ball, c: [0, -0.1, 0], s: [1.03, 0.89, 0.93] };
  const puffLine = (a) => -0.26 - 0.05 * Math.cos(a * 6);      // 빵빵이의 노랑과 흰 배가 만나는 물결
  const PUFF = { R: ball, c: [0, -0.08, 0], s: [0.89, 0.87, 0.85] };
  const SHARK = { R: sharkR, c: [0, -0.07, -0.02], s: [0.94, 0.93, 0.86] };
  const FISH = { R: ball, c: [0, -0.07, 0], s: [0.88, 0.92, 0.95] };
  const front = (B, x, y) => frontZ(B.R, B.c, B.s, x, y);
  const main = (K, B, geo) => { const m = K.add(geo, K.body(), B.c[0], B.c[1], B.c[2], B.s[0], B.s[1], B.s[2], true); m.userData.head = true; return m; };

  P.addDolls(3, [
    {
      type: { id: 'crab', name: '집게대장', icon: '🦀', r: 3.5, weight: 0.28, pick: 3, trait: 'prank', trick: '옆걸음', as: 'waddle', color: '#ff6f59', belly: '#ffd9c2', line: '저 집게보다 내 집게가 세', badge: '#bfe9f2' },
      parts: [{ name: '집게발', a: [0.9, 0.0, 0.05], b: [1.1, 0.86, 0.04], rad: 0.25, k: 1.2, twin: true }, { name: '눈자루', a: [0.27, 0.4, 0.3], b: [0.33, 0.82, 0.36], rad: 0.2, k: 0.8, twin: true }],
      skin: { bare: true, eye: '#c0503a', body: '#ff6a54', belly: '#ffd9c2', fluff: 0.3, thread: 'rgba(150,40,30,', seam: false, label: [0.7, -0.45, -0.55] },
      hair: [900, 0.026, 0.007],
      rig: { arm: [1.0, 0.2, 0.05], lift: 0.3 },
      paint(g, D) {
        const top = (a) => -0.2 - 0.8 * Math.pow(Math.abs(a) / 1.5, 2.6);
        bib(g, D, 1.5, top, '#ffeeda'); stitch(g, D, 1.25, top, -0.07, '#f2a184');
        both((k) => {
          for (const e of [[0.62, 0.1, 0.7], [0.73, 0.18, 0.64], [0.76, 0.02, 0.62]]) spot(g, D, k * e[0], e[1], e[2], 0.03, '#d8402f');
          for (const e of [[0.4, 0.62, -0.62, 0.15], [0.7, 0.3, -0.66, 0.1]]) spot(g, D, k * e[0], e[1], e[2], e[3], '#e4503f');
          D.blush(g, k * 0.47, 0.0, 0.84, 0.15, '255,50,100', 0.75);
        });
        spot(g, D, 0, 0.78, -0.62, 0.12, '#e4503f');
        g.save(); g.setLineDash([5, 5]); D.curve(g, [-0.86, 0.16, -0.5], [0, -0.3, -1], [0.86, 0.16, -0.5], 2.2, '#c93a2c'); g.restore();
      },
      build(K) {
        const fur = K.part(K.S.body), deep = K.part('#ff5f47'), pale = K.part('#ffe3cb');
        main(K, CRAB, K.blob('crab-body', crabR));
        both((k) => {
          K.add(K.tube('crab-stalk' + k, [[k * 0.25, 0.3, 0.3, 0.13], [k * 0.29, 0.54, 0.34, 0.1], [k * 0.32, 0.68, 0.36, 0.12]], 8, 12), fur, 0, 0, 0, 1, 1, 1, true);
          K.add(K.SPH, fur, k * 0.33, 0.77, 0.36, 0.25, 0.25, 0.23, true);
          [0.36, 0.0, -0.38].forEach((z, i) => {
            K.add(K.tube('crab-leg' + k + i, [[k * 0.66, -0.52, z, 0.14], [k * 0.96, -0.58, z * 1.2, 0.125], [k * 1.06, -0.84, z * 1.34, 0.09]], 10, 10), deep, 0, 0, 0, 1, 1, 1, true);
            K.add(K.SPH, pale, k * 1.065, -0.89, z * 1.35, 0.1, 0.105, 0.1, true);
          });
          K.tag('arm' + k);
          K.add(K.SPH, deep, k * 0.86, -0.12, 0.06, 0.19, 0.18, 0.18, true);
          K.add(K.tube('crab-arm' + k, [[k * 0.86, -0.12, 0.06, 0.15], [k * 1.03, 0.02, 0.05, 0.13], [k * 1.04, 0.24, 0.04, 0.14]], 10, 12), deep, 0, 0, 0, 1, 1, 1, true);
          claw(K, k, k * 1.05, 0.42, 0.04, 0.31, 0.05, fur);
          K.tag('');
        });
        K.eyes(0.33, 0.78, 0.565, 0.122);
        const y = -0.03;
        line(K, 'crab-smile', crabR, CRAB.c, CRAB.s, [[-0.13, y + 0.045], [-0.07, y - 0.025], [0, y - 0.05], [0.07, y - 0.025], [0.13, y + 0.045]], 0.024, K.INK, 0.012);
      },
    },

    {
      type: { id: 'turtle', name: '엉금북', icon: '🐢', r: 4.1, weight: 0.46, pick: 2, trait: 'calm', trick: '등껍질 팽이', as: 'spin', color: '#3fb481', belly: '#fff0c2', line: '어제 출발했어', badge: '#ffe3c0' },
      parts: [{ name: '앞지느러미', a: [0.62, -0.7, 0.34], b: [1.1, -0.86, 0.55], rad: 0.18, k: 1.0, twin: true }, { name: '새싹', a: [0, 0.78, -0.2], b: [0.04, 1.22, -0.2], rad: 0.14, k: 0.7 }],
      skin: { bare: true, felt: true, eye: '#3f8a5a', rim: '#4d8a4a', body: '#3fb481', belly: '#fff0c2', thread: 'rgba(30,90,60,', seam: false, label: [0.82, -0.48, -0.42] },
      hair: null,
      rig: { arm: [0.77, -0.76, 0.43], lift: -0.8 },
      paint(g, D) {
        pads(g, D, 0.05, (n) => { g.fillStyle = n && n < 7 ? '#74dda3' : '#9cefbb'; g.fill(); });
        g.setLineDash([4, 4]); g.lineCap = 'round'; g.lineWidth = 1.5;
        pads(g, D, 0.095, () => { g.strokeStyle = '#4bb583'; g.stroke(); });
        g.setLineDash([]);
      },
      build(K) {
        const skin = K.dye('felt', '#c8ee8a'), wrinkle = K.dye('felt', '#97cc5e'), cream = K.dye('felt', '#fff3cf');
        const c = [0, -0.16, -0.18], s = [0.91, 0.93, 0.83];
        K.add(K.blob('turtle-shell', turtleR, 88, 46), K.body(), c[0], c[1], c[2], s[0], s[1], s[2], true);
        K.add(K.ring(0.11), cream, 0, -0.2, -0.18, 0.93, 0.84, 0.95, true).rotation.x = Math.PI / 2;
        K.add(K.blob('turtle-under', (x, y, z) => 1 / Math.sqrt(x * x + z * z + y * y * 3)), cream, 0, -0.34, -0.14, 0.82, 0.8, 0.74, true);
        K.add(K.tube('turtle-neck', [[0, -0.5, 0.2, 0.36], [0, -0.38, 0.45, 0.32], [0, -0.14, 0.6, 0.3]], 12, 16), skin, 0, 0, 0, 1, 1, 1, true);
        for (const e of [[-0.41, 0.42, 0.318], [-0.28, 0.52, 0.308]]) K.add(K.ring(0.075), wrinkle, 0, e[0], e[1], e[2], e[2], e[2]).rotation.x = -0.82;
        const hc = [0, -0.02, 0.64], hs = [0.55, 0.49, 0.46];
        K.add(K.HI, skin, hc[0], hc[1], hc[2], hs[0], hs[1], hs[2], true);
        K.eyes(0.26, 0.02, frontZ(ball, hc, hs, 0.26, 0.02) - 0.03, 0.115);
        blushes(K, ball, hc, hs, 0.37, -0.15, '#ff9f9f', 0.095, 'flat');
        line(K, 'turtle-smile', ball, hc, hs, [[-0.09, -0.14], [-0.045, -0.185], [0, -0.155], [0.045, -0.185], [0.09, -0.14]], 0.018, K.INK);
        for (const e of [[-0.13, 0.36, 0.085], [0.05, 0.4, 0.055], [0.19, 0.32, 0.045]]) { const q = onSurf(ball, hc, hs, e[0] / hs[0], (e[1] - hc[1]) / hs[1], 0.55, -0.012); aim(K.add(K.SPH, wrinkle, q.p[0], q.p[1], q.p[2], e[2], 0.028, e[2] * 0.85), q.n); }
        both((k) => {
          K.tag('arm' + k);
          const f = K.add(K.SPH, skin, k * 0.77, -0.79, 0.43, 0.44, 0.16, 0.25, true); f.rotation.set(0, -k * 0.45, -k * 0.24);
          for (const j of [0, 1]) K.add(K.SPH, wrinkle, k * (0.91 + j * 0.14), -0.7 - j * 0.045, 0.52 - j * 0.02, 0.055, 0.025, 0.05);
          K.tag('');
          const b = K.add(K.SPH, skin, k * 0.6, -0.8, -0.66, 0.33, 0.13, 0.21, true); b.rotation.set(0, k * 0.7, -k * 0.18);
        });
        aim(K.add(K.HORN, skin, 0, -0.52, -1.02, 0.14, 0.3, 0.11, true), [0, -0.2, -1]);
        K.add(K.tube('turtle-stem', [[0, 0.78, -0.2, 0.045], [-0.02, 0.96, -0.2, 0.035], [0.02, 1.08, -0.19, 0.03]], 8, 8), K.dye('felt', '#4e9a4a'), 0, 0, 0, 1, 1, 1);
        both((k) => { const l = K.add(K.SPH, K.dye('felt', '#8fd85a'), 0.02 + k * 0.17, 1.13, -0.19, 0.19, 0.05, 0.11, true); l.rotation.z = k * 0.45; });
        const q = onSurf(turtleR, c, s, 0.4, 0.84, 0.36, 0.015), fl = K.group(q.p[0], q.p[1], q.p[2]);
        aim(fl, q.n);
        for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU; K.add(K.SPH, K.dye('felt', '#ff9cc0'), Math.cos(a) * 0.105, 0, Math.sin(a) * 0.105, 0.085, 0.04, 0.085, true, fl); }
        K.add(K.SPH, K.GOLD, 0, 0.025, 0, 0.06, 0.045, 0.06, false, fl);
      },
    },

    {
      type: { id: 'whale', name: '고래퐁', icon: '🐳', r: 4.6, weight: 0.6, pick: 1, trait: 'calm', trick: '물 뿜기', as: 'bear', color: '#5b9fe8', belly: '#f4fbff', line: '하품하다 물 뿜었어', badge: '#ffe08f' },
      parts: [{ name: '꼬리', a: [0, -0.2, -0.88], b: [0, 0.6, -1.32], rad: 0.22, k: 1.1 }, { name: '옆지느러미', a: [0.86, -0.46, 0.1], b: [1.24, -0.76, 0.14], rad: 0.17, k: 0.9, twin: true }, { name: '물줄기', a: [0, 0.7, 0], b: [0, 0.86, 0], rad: 0.24, k: 0.7 }],
      skin: { bare: true, eye: '#2f6fc0', body: '#589ce8', belly: '#f4fbff', fluff: 0.25, thread: 'rgba(30,70,140,', seam: false, label: [0.82, -0.52, -0.42] },
      hair: [850, 0.022, 0.006],
      rig: { arm: [1.04, -0.6, 0.14], lift: -1 },
      paint(g, D) {
        const top = (a) => -0.27 - 0.73 * Math.pow(Math.abs(a) / 1.9, 3);
        bib(g, D, 1.9, top, '#fbfdff');
        g.strokeStyle = 'rgba(105,155,205,.75)'; g.lineWidth = 3.2; g.lineCap = 'round';
        for (let i = -5; i <= 5; i++) {
          const az = i * 0.22; g.beginPath();
          for (let j = 0; j <= 20; j++) { const y = top(az) - 0.08 - j / 20 * 0.5; g.lineTo((0.25 + az * (1 + j / 60) / D.TAU) * D.W, Math.acos(Math.max(-1, y)) / Math.PI * D.H); }
          g.stroke();
        }
        stitch(g, D, 1.6, top, 0.045, '#3f7fd0');
        for (const e of [[0.3, 0.66, -0.68, 0.11], [-0.42, 0.45, -0.78, 0.08], [-0.15, 0.82, -0.55, 0.06]]) spot(g, D, e[0], e[1], e[2], e[3], '#86bdf5');
        both((k) => D.blush(g, k * 0.7, -0.14, 0.7, 0.15, '255,110,150', 0.75));
      },
      build(K) {
        const fur = K.part(K.S.body), deep = K.part('#3f7fd0'), water = K.dye('jelly', '#8fe0f4'), foam = K.dye('jelly', '#d9f8ff');
        main(K, WHALE, K.HI);
        K.eyes(0.56, 0.12, front(WHALE, 0.56, 0.12) - 0.035, 0.13);
        const smile = [];
        for (let i = -6; i <= 6; i++) { const x = i / 6 * 0.4; smile.push([x, -0.2 + 0.16 * x * x / 0.16]); }
        line(K, 'whale-smile', ball, WHALE.c, WHALE.s, smile, 0.022, K.INK, 0.012);
        both((k) => K.add(K.SPH, K.INK, k * 0.4, -0.035, front(WHALE, 0.4, -0.035), 0.032, 0.032, 0.02));
        both((k) => {
          K.tag('arm' + k);
          const f = K.add(K.SPH, fur, k * 1.04, -0.6, 0.14, 0.34, 0.13, 0.24, true); f.rotation.set(0.15, -k * 0.2, -k * 0.6);
          K.tag('');
        });
        K.add(K.tube('whale-tail', [[0, -0.3, -0.62, 0.42], [0, -0.22, -1.0, 0.24], [0, 0.1, -1.2, 0.14], [0, 0.38, -1.24, 0.11]], 20, 14), fur, 0, 0, 0, 1, 1, 1, true);
        both((k) => {
          const l = K.add(K.blob('whale-fluke', (x, y, z) => 1 + 0.16 * x * x * x, 28, 18), fur, k * 0.31, 0.5, -1.26, k * 0.36, 0.2, 0.11, true); l.rotation.z = k * 0.5;
          K.add(K.tube('whale-rib' + k, [[k * 0.07, 0.4, -1.355, 0.022], [k * 0.28, 0.49, -1.375, 0.018], [k * 0.5, 0.63, -1.33, 0.012]], 8, 6), deep, 0, 0, 0, 1, 1, 1);
        });
        K.add(K.ring(0.28), deep, 0, 0.775, 0, 0.13, 0.13, 0.13).rotation.x = Math.PI / 2;
        K.add(K.tube('whale-spout', [[0, 0.68, 0, 0.13], [0, 0.76, 0, 0.11], [0, 0.82, 0, 0.12]], 10, 12), water, 0, 0, 0, 1, 1, 1, true);
        both((k) => {
          K.add(K.tube('whale-spray' + k, [[0, 0.8, 0, 0.08], [k * 0.17, 0.92, 0, 0.075], [k * 0.36, 0.9, 0, 0.09], [k * 0.46, 0.74, 0, 0.115]], 16, 10), water, 0, 0, 0, 1, 1, 1, true);
          K.add(K.tube('whale-spray-z' + k, [[0, 0.8, 0, 0.08], [0, 0.9, k * 0.14, 0.065], [0, 0.88, k * 0.29, 0.075], [0, 0.76, k * 0.37, 0.09]], 14, 10), water, 0, 0, 0, 1, 1, 1, true);
        });
        K.add(K.SPH, foam, 0, 0.87, 0, 0.15, 0.09, 0.15, true);
      },
    },

    {
      type: { id: 'puffer', name: '복어빵', icon: '🐡', r: 3.4, weight: 0.24, pick: 3, trait: 'prank', trick: '볼 부풀리기', as: 'roll', color: '#ffd344', belly: '#fff6d8', line: '볼 찌르면 더 커진다?', badge: '#c9e8ff' },
      parts: [{ name: '옆지느러미', a: [0.82, -0.3, 0.1], b: [1.2, -0.3, -0.04], rad: 0.17, k: 0.85, twin: true }, { name: '꼬리', a: [0, -0.14, -0.84], b: [0, -0.02, -1.34], rad: 0.17, k: 0.9 }],
      skin: { bare: true, felt: true, eye: '#b86a12', rim: '#a86a1c', body: '#ffd344', belly: '#fff6d8', thread: 'rgba(170,105,10,', seam: false, label: [0.62, -0.66, -0.52] },
      hair: null,
      rig: { arm: [1.02, -0.3, 0.1], lift: -0.6 },
      paint(g, D) {
        bib(g, D, Math.PI, puffLine, '#fffaea'); stitch(g, D, Math.PI, puffLine, 0.05, '#e59a1e');
        both((k) => D.blush(g, k * 0.68, -0.14, 0.72, 0.15, '255,100,90', 0.8));
      },
      build(K) {
        const body = K.dye('felt', '#ffb030'), belly = K.dye('felt', '#fff6dc'), fin = K.dye('felt', '#ffa23a');
        main(K, PUFF, K.HI);
        const cone = K.turn('puffer-cone', [[1, -0.5], [0.78, -0.16], [0.46, 0.22], [0.2, 0.45], [0.001, 0.5]], 11, 7);
        const N = 62, ga = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < N; i++) {
          const y = 1 - (i + 0.5) / N * 2, h = Math.sqrt(1 - y * y), x = Math.cos(i * ga) * h, z = Math.sin(i * ga) * h;
          if (z > 0.48 && y > -0.62 && y < 0.7) continue;          // 얼굴 자리
          if (y < -0.84) continue;                                   // 바닥
          if (z < -0.86 && Math.abs(y) < 0.4) continue;             // 꼬리 자리
          if (Math.abs(x) > 0.9 && Math.abs(y + 0.2) < 0.3) continue;   // 지느러미 자리
          const q = onSurf(ball, PUFF.c, PUFF.s, x, y, z, 0.055);
          aim(K.add(cone, y > puffLine(Math.atan2(x, z)) + 0.07 ? body : belly, q.p[0], q.p[1], q.p[2], 0.115, 0.19, 0.115), q.n);
        }
        K.eyes(0.37, 0.09, front(PUFF, 0.37, 0.09) - 0.025, 0.132);
        const brow = K.dye('gloss', '#7a4a16');
        both((k) => K.add(K.SPH, brow, k * 0.35, 0.375, front(PUFF, 0.35, 0.375) + 0.012, 0.12, 0.03, 0.04).rotation.set(-0.35, k * 0.4, k * 0.3));
        const mz = front(PUFF, 0, -0.17), lip = K.dye('felt', '#ff7f8c');
        K.add(K.ring(0.55), lip, 0, -0.17, mz + 0.012, 0.1, 0.085, 0.1, true);
        K.add(K.SPH, K.LIP, 0, -0.17, mz + 0.012, 0.075, 0.066, 0.03);
        both((k) => {
          K.tag('arm' + k);
          const f = K.add(K.blob('puffer-fin', (x, y, z) => 1 + 0.07 * Math.cos(9 * Math.atan2(y, x + 1.2)), 28, 18), fin, k * 1.04, -0.3, 0.1, k * 0.25, 0.19, 0.07, true); f.rotation.set(0, k * 0.55, -k * 0.1);
          K.tag('');
          const t = K.add(K.SPH, fin, 0, -0.08 + k * 0.14, -1.14, 0.07, 0.15, 0.27, true); t.rotation.x = k * 0.45;
        });
        K.add(K.SPH, fin, 0, -0.08, -0.94, 0.1, 0.13, 0.16, true);
      },
    },

    {
      type: { id: 'shark', name: '앙상어', icon: '🦈', r: 4.3, weight: 0.5, pick: 2, trait: 'active', trick: '앙 깨물기', as: 'frog', color: '#8ea6d0', belly: '#f7fbff', line: '안 물어! 냄새만 맡을게', badge: '#ffd1dd' },
      parts: [{ name: '등지느러미', a: [0, 0.68, -0.34], b: [0, 1.24, -0.74], rad: 0.18, k: 1.1 }, { name: '꼬리지느러미', a: [0, -0.74, -0.72], b: [0, -0.22, -1.34], rad: 0.17, k: 0.9 }, { name: '가슴지느러미', a: [0.78, -0.28, 0.05], b: [1.25, -0.6, 0.03], rad: 0.15, k: 0.9, twin: true }],
      skin: { bare: true, eye: '#3d5f9a', body: '#8ea6d0', belly: '#f7fbff', fluff: 0.25, thread: 'rgba(45,65,110,', seam: false, label: [0.6, -0.62, -0.48] },
      hair: [800, 0.022, 0.006],
      rig: { arm: [1.0, -0.42, 0.08], lift: -1 },
      paint(g, D) {
        const top = (a) => 0.1 - 1.1 * Math.pow(Math.abs(a) / 1.7, 2.4);
        bib(g, D, 1.7, top, '#fbfdff'); stitch(g, D, 1.3, top, 0.045, '#6680b0');
        both((k) => {
          for (let i = 0; i < 3; i++) { const z = 0.32 - i * 0.2; D.curve(g, [k * 0.94, 0.3, z], [k * 1.0, 0.12, z - 0.07], [k * 0.94, -0.06, z], 3.4, '#54699c'); }      // 아가미 실
          D.blush(g, k * 0.66, 0.14, 0.72, 0.14, '255,100,140', 0.8);
        });
      },
      build(K) {
        const fur = K.part(K.S.body), deep = K.part('#7089b8'), white = K.dye('felt', '#ffffff'), maw = K.dye('felt', '#a5324f'), tongue = K.dye('felt', '#ff8298'), lip = K.dye('felt', '#6680b0');
        main(K, SHARK, K.blob('shark-body', sharkR));
        K.eyes(0.47, 0.27, front(SHARK, 0.47, 0.27) - 0.03, 0.132);
        both((k) => K.add(K.SPH, K.INK, k * 0.09, 0.4, front(SHARK, 0.09, 0.4) - 0.004, 0.022, 0.03, 0.02));      // 콧구멍
        const W = 0.42, upY = (u) => -0.02 - 0.05 * (1 - u * u), loY = (u) => -0.02 - 0.46 * Math.pow(1 - u * u, 0.6);
        const pos = [], nor = [], uv = [], idx = [], NU = 28, NV = 10;
        for (let i = 0; i <= NU; i++) {
          const u = i / NU * 2 - 1, x = u * W;
          for (let j = 0; j <= NV; j++) {
            const y = upY(u) + (loY(u) - upY(u)) * j / NV, z = front(SHARK, x, y) + 0.016, e = onSurf(ball, SHARK.c, SHARK.s, x / SHARK.s[0], (y - SHARK.c[1]) / SHARK.s[1], (z - SHARK.c[2]) / SHARK.s[2]);
            pos.push(x, y, z); nor.push(e.n[0], e.n[1], e.n[2]); uv.push(i / NU, j / NV);
          }
        }
        for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
        const geo = K.ring(0.05, 0.1).clone();   // BufferGeometry 를 빌려 새 점으로 채운다
        const Attr = geo.attributes.position.constructor;
        geo.setAttribute('position', new Attr(new Float32Array(pos), 3)); geo.setAttribute('normal', new Attr(new Float32Array(nor), 3)); geo.setAttribute('uv', new Attr(new Float32Array(uv), 2)); geo.setIndex(idx);
        K.add(geo, maw, 0, 0, 0, 1, 1, 1);
        const rim = (name, f) => { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; pts.push([u * W, f(u)]); } line(K, name, sharkR, SHARK.c, SHARK.s, pts, 0.028, lip, 0.022); };
        rim('shark-lip-up', upY); rim('shark-lip-low', loY);
        K.add(K.SPH, tongue, 0, -0.34, front(SHARK, 0, -0.34) + 0.01, 0.17, 0.08, 0.03).rotation.x = 0.3;
        for (let i = -2; i <= 2; i++) { const u = i * 0.33, y = upY(u) - 0.05; K.add(K.SPH, white, u * W, y, front(SHARK, u * W, y) + 0.012, 0.062, 0.075, 0.035).rotation.y = u * 0.5; }
        for (let i = -1; i <= 1; i++) { const u = i * 0.42, y = loY(u) + 0.075; K.add(K.SPH, white, u * W, y, front(SHARK, u * W, y) + 0.012, 0.055, 0.06, 0.035).rotation.y = u * 0.5; }
        const dorsal = K.cutout('shark-dorsal', (q) => { q.moveTo(-0.38, -0.2); q.quadraticCurveTo(-0.14, 0.5, 0.36, 0.66); q.quadraticCurveTo(0.52, 0.68, 0.46, 0.5); q.quadraticCurveTo(0.3, 0.16, 0.42, -0.24); }, 0.1, 0.06);
        K.add(taper(dorsal, -0.1, 0.68, 1.7, 0.45), deep, 0, 0.66, -0.34, 1, 1, 1, true).rotation.y = Math.PI / 2;
        const pec = K.cutout('shark-pec', (q) => { q.moveTo(0, 0.18); q.quadraticCurveTo(0.34, 0.06, 0.52, -0.3); q.quadraticCurveTo(0.54, -0.42, 0.4, -0.38); q.quadraticCurveTo(0.18, -0.2, -0.04, -0.14); }, 0.07, 0.045);
        both((k) => { K.tag('arm' + k); const f = K.add(pec, fur, k * 0.76, -0.28, 0.08, k, 1, 1, true); f.rotation.y = -k * 0.25; K.tag(''); });
        K.add(K.tube('shark-tail', [[0, -0.45, -0.45, 0.42], [0, -0.62, -0.84, 0.22], [0, -0.62, -1.08, 0.11]], 14, 12), fur, 0, 0, 0, 1, 1, 1, true);
        const tail = K.cutout('shark-caudal', (q) => { q.moveTo(-0.1, 0.02); q.quadraticCurveTo(0.14, 0.3, 0.4, 0.55); q.quadraticCurveTo(0.46, 0.58, 0.42, 0.44); q.quadraticCurveTo(0.24, 0.1, 0.27, -0.02); q.quadraticCurveTo(0.27, -0.14, 0.34, -0.26); q.quadraticCurveTo(0.36, -0.34, 0.24, -0.3); q.quadraticCurveTo(0.02, -0.2, -0.1, 0.02); }, 0.07, 0.04);
        K.add(tail, deep, 0, -0.66, -0.98, 1, 1, 1, true).rotation.y = Math.PI / 2;
      },
    },

    {
      type: { id: 'jellyfish', name: '해파리나', icon: '🪼', r: 3.3, weight: 0.2, pick: 3, trait: 'calm', trick: '물속 발레', as: 'chick', color: '#c4a2ff', belly: '#ffd6ee', line: '뇌가 없어서 편해', badge: '#fff0b8' },
      parts: [{ name: '촉수', a: [0.6, -0.14, 0.25], b: [0.64, -0.45, 0.28], rad: 0.17, k: 0.6, twin: true }],      // 길게 두면 발톱이 촉수를 타고 오래 버텨서 배드로도 나온다
      skin: { bare: true, eye: '#8a58d8', rim: '#7a55b8', body: '#c4a2ff', belly: '#ffd6ee', thread: 'rgba(110,70,180,', seam: false, label: false },
      hair: null,
      rig: { arm: [0.74, -0.08, 0.25], lift: -1 },
      build(K) {
        const dome = K.dye('jelly', '#c4a2ff'), pale = K.dye('jelly', '#e9dbff'), pink = K.dye('jelly', '#ffaedb'), rose = K.dye('jelly', '#ff8fcf');
        const c = [0, 0.18, 0], s = [0.94, 0.84, 0.88];
        K.add(K.blob('jelly-bell', jellyR, 48, 32), dome, c[0], c[1], c[2], s[0], s[1], s[2], true);
        const frill = (n, at) => (x, y, z) => 1 + 0.17 * (Math.pow(Math.abs(Math.cos(n / 2 * Math.atan2(x, z) + at)), 0.7) - 0.75) * (x * x + z * z);
        K.add(K.blob('jelly-frill', frill(14, 0), 112, 12), pink, 0, -0.01, 0, 0.98, 0.17, 0.92, true);
        K.add(K.blob('jelly-frill2', frill(12, 0.5), 84, 10), pale, 0, -0.14, 0, 0.8, 0.15, 0.75, true);
        K.eyes(0.35, 0.42, frontZ(jellyR, c, s, 0.35, 0.42) - 0.02, 0.13);
        blushes(K, jellyR, c, s, 0.56, 0.26, '#ff9fcb', 0.1, 'flat');
        K.mouth(0.31, frontZ(jellyR, c, s, 0, 0.26) + 0.012, 0.08);
        for (let i = 0; i < 4; i++) {
          const a = (i + 0.5) / 4 * K.TAU, pts = [];
          for (let j = 0; j <= 10; j++) { const b = a + Math.PI + (j / 10 - 0.5) * 5, q = onSurf(jellyR, c, s, Math.sin(a) * 0.27 - Math.sin(b) * 0.165, 0.9, Math.cos(a) * 0.27 - Math.cos(b) * 0.165, 0.004); pts.push([q.p[0], q.p[1], q.p[2], 0.036]); }
          K.add(K.tube('jelly-clover' + i, pts, 24, 7), rose, 0, 0, 0, 1, 1, 1);
        }
        const bub = K.dye('flat', '#e4d2ff'), glint = K.dye('flat', '#ffffff');
        for (const e of [[-0.82, 0.5, 0.28, 0.085], [-0.9, 0.24, 0.05, 0.05], [0.84, 0.5, 0.02, 0.08], [-0.55, 0.5, -0.66, 0.1], [-0.3, 0.26, -0.9, 0.055], [0.24, 0.52, -0.82, 0.07], [0.6, 0.3, -0.74, 0.1]]) {
          const q = onSurf(jellyR, c, s, e[0], e[1], e[2], 0), w = K.group(q.p[0], q.p[1], q.p[2]); aim(w, q.n);
          K.add(K.SPH, bub, 0, 0, 0, e[3], 0.016, e[3], false, w); K.add(K.SPH, glint, e[3] * 0.3, 0.014, -e[3] * 0.36, e[3] * 0.3, 0.008, e[3] * 0.3, false, w);
        }
        for (let i = 0; i < 8; i++) {
          const a = (i + 0.5) / 8 * K.TAU, sa = Math.sin(a), ca = Math.cos(a), arm = Math.abs(Math.abs(sa) - 0.9239) < 0.01 && ca > 0, pts = [], L = i % 2 ? 0.8 : 0.86;
          for (let j = 0; j <= 8; j++) { const t = j / 8, rr = 0.66 + 0.1 * t + 0.06 * Math.sin(t * 7 + 1), tw = 0.13 * Math.sin(t * 6.6) * (0.5 + 0.5 * t); pts.push([sa * rr + ca * tw, -0.06 - L * t, (ca * rr - sa * tw) * 0.94, 0.105 - 0.04 * t]); }
          if (arm) K.tag('arm' + (sa > 0 ? 1 : -1));
          K.add(K.tube('jelly-t' + i, pts, 26, 9), i % 2 ? pink : dome, 0, 0, 0, 1, 1, 1, true);
          K.tag('');
        }
        const lace = []; for (let j = 0; j <= 40; j++) { const t = j / 40; lace.push([(0.09 + 0.09 * t) * (0.72 + 0.5 * Math.pow(Math.abs(Math.sin(t * 5 * Math.PI)), 0.6)) * Math.min(1, t * 12), -0.95 + t * 0.92]); }
        for (let i = 0; i < 4; i++) {
          const a = (i + 0.5) / 4 * K.TAU + 0.4, m = K.add(K.turn('jelly-lace', lace, 11), i % 2 ? pale : K.dye('jelly', '#ffd3ec'), Math.sin(a) * 0.27, 0, Math.cos(a) * 0.27, 1, 1, 1, true);
          m.rotation.set(-Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12);
        }
      },
    },

    {
      type: { id: 'clownfish', name: '동가리', icon: '🐠', r: 3.2, weight: 0.2, pick: 3, trait: 'active', trick: '돌고래 흉내', as: 'cat', color: '#ff8a2b', belly: '#fff4e2', line: '놀러 와! 우리 집 좀 따가워', badge: '#bfe9f2' },
      parts: [{ name: '등지느러미', a: [0, 0.7, -0.12], b: [0, 1.24, 0], rad: 0.2, k: 0.9 }, { name: '꼬리지느러미', a: [0, -0.11, -0.9], b: [-0.24, -0.06, -1.42], rad: 0.22, k: 1.0 }, { name: '옆지느러미', a: [0.82, -0.2, 0.15], b: [1.3, -0.3, 0], rad: 0.18, k: 0.85, twin: true }],
      skin: { bare: true, eye: '#a0521c', rim: '#b85a1c', body: '#ff8a2b', belly: '#fff4e2', fluff: 0.3, thread: 'rgba(150,70,10,', seam: false, label: [0.58, -0.66, -0.12] },
      hair: [850, 0.024, 0.006],
      rig: { arm: [1.04, -0.42, 0.14], lift: -0.8 },
      paint(g, D) {
        const dark = '#43242c', white = '#fff8ee', orange = '#ff8a2b';
        cap(g, D, 0.3, false, dark); cap(g, D, 0.345, false, white); cap(g, D, 0.575, false, dark); cap(g, D, 0.62, false, orange);
        cap(g, D, 0.14, true, dark); cap(g, D, 0.19, true, white); cap(g, D, 0.54, true, dark); cap(g, D, 0.59, true, orange);
        both((k) => D.blush(g, k * 0.5, -0.2, 0.8, 0.12, '255,60,100', 0.75));
      },
      build(K) {
        const fin = K.dye('felt', '#ff8a2b'), dark = K.dye('felt', '#43242c'), rib = K.dye('felt', '#ffbd6e');
        main(K, FISH, K.HI);
        K.eyes(0.31, 0.09, front(FISH, 0.31, 0.09) - 0.025, 0.13);
        const mz = front(FISH, 0, -0.23), lip = K.dye('gloss', '#ff6f7e');
        K.add(K.SPH, lip, 0, -0.2, mz + 0.01, 0.105, 0.048, 0.06, true);
        K.add(K.SPH, lip, 0, -0.275, mz, 0.078, 0.042, 0.055, true);
        K.add(K.SPH, K.LIP, 0, -0.236, mz + 0.035, 0.06, 0.02, 0.035);
        both((k) => K.add(K.SPH, K.INK, k * 0.125, -0.185, front(FISH, 0.125, -0.185), 0.022, 0.022, 0.02));
        const fan = K.blob('clownfish-fan', (x, y, z) => 1 + 0.06 * Math.cos(11 * Math.atan2(y, x + 1.3)), 28, 18);
        both((k) => {
          K.tag('arm' + k);
          const g = K.group(k * 1.04, -0.42, 0.14); g.rotation.set(0, k * 0.5, -k * 0.3);
          K.add(fan, dark, 0, 0, 0, k * 0.37, 0.285, 0.065, true, g);
          K.add(fan, fin, -k * 0.03, 0, 0, k * 0.325, 0.245, 0.085, false, g);
          for (const j of [-1, 0, 1]) K.add(K.SPH, rib, -k * 0.03, j * 0.09, 0.08, 0.18, 0.016, 0.012, false, g).rotation.z = k * j * 0.38;
          K.tag('');
          const v = K.add(K.SPH, fin, k * 0.32, -0.91, 0.38, 0.18, 0.085, 0.25, true); v.rotation.y = k * 0.35;
        });
        const dorsal = (grow) => (q) => {
          q.moveTo(-0.46 - grow, -0.24); q.bezierCurveTo(-0.52 - grow, 0.2, -0.42, 0.44 + grow, -0.24, 0.44 + grow); q.bezierCurveTo(-0.13, 0.44 + grow, -0.08, 0.4 + grow, -0.05, 0.34 + grow);
          q.bezierCurveTo(0.02, 0.42 + grow, 0.18, 0.38 + grow, 0.2, 0.24 + grow); q.bezierCurveTo(0.32, 0.28 + grow, 0.44 + grow, 0.16, 0.42 + grow, -0.24);
        };
        K.add(taper(K.cutout('clownfish-dorsal', dorsal(0), 0.1, 0.045), -0.1, 0.5, 1.4, 0.75), fin, 0, 0.84, -0.12, 1, 1, 1, true).rotation.y = Math.PI / 2;
        K.add(taper(K.cutout('clownfish-dorsal-rim', dorsal(0.05), 0.04, 0.03), -0.1, 0.5, 1.4, 0.75), dark, 0, 0.845, -0.12, 1, 1, 1, true).rotation.y = Math.PI / 2;
        both((k) => { for (const e of [[0.14, -0.38], [-0.04, -0.17], [-0.2, 0.04]]) K.add(K.SPH, rib, k * 0.098, e[1] < -0.3 ? 0.98 : 1.06, e[1], 0.014, e[1] < -0.3 ? 0.11 : 0.16, 0.02).rotation.set(-e[0], 0, k * 0.09); });
        K.add(K.tube('clownfish-stalk', [[0, -0.11, -0.66, 0.5], [0, -0.1, -0.88, 0.3], [-0.03, -0.09, -1.08, 0.15]], 12, 18), fin, 0, 0, 0, 1, 1, 1, true);
        for (const e of [[-0.93, 0.285, 0.035, dark], [-0.975, 0.27, 0.06, K.dye('felt', '#fff8ee')], [-1.02, 0.225, 0.035, dark]]) K.add(K.SPH, e[3], -0.01, -0.095, e[0], e[1], e[1], e[2], true).rotation.y = 0.12;      // 꼬리 밑동의 흰 띠
        const tail = K.group(-0.05, -0.08, -1.04); tail.rotation.y = Math.PI / 2 + 0.55;
        K.add(fan, dark, 0.2, 0, 0, 0.33, 0.43, 0.07, true, tail);
        K.add(fan, fin, 0.165, 0, 0, 0.29, 0.385, 0.095, true, tail);
        both((k) => { for (const j of [-1, 0, 1]) K.add(K.SPH, rib, 0.24, j * 0.14, k * 0.092, 0.17, 0.018, 0.012, false, tail).rotation.z = j * 0.42; });
      },
    },

    {
      type: { id: 'conch', name: '쏙소라', icon: '🐚', r: 3.7, weight: 0.32, pick: 2, trait: 'shy', trick: '쏙 숨기', as: 'roll', color: '#ffc4cf', belly: '#fff0e6', line: '바다 소리요? 제 콧노래예요', badge: '#c5efd8' },
      parts: [{ name: '소라 끝', a: [0.1, 0.5, -0.2], b: [0.17, 0.92, -0.38], rad: 0.2, k: 1.0 }, { name: '집게발', a: [0.6, -0.66, 0.66], b: [0.92, -0.3, 0.74], rad: 0.17, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, eye: '#b0551c', rim: '#b86a10', body: '#ffc4cf', belly: '#fff0e6', thread: 'rgba(180,80,100,', seam: false, label: [0.55, -0.37, -0.22] },
      hair: null,
      rig: { arm: [0.9, -0.1, 0.62], lift: 0.2 },
      build(K) {
        const stripe = K.dye('felt', '#f4859f'), cream = K.dye('felt', '#fff0e6'), orange = K.dye('felt', '#ffa23c'), deep = K.dye('felt', '#ff9128');
        const H = SHELL, stripes = K.weave('conch-stripe', (g, w, h) => {
          g.fillStyle = '#ffc4cf'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#fff0e6'; g.fillRect(0, h * 0.3, w, h * 0.4);
          g.fillStyle = '#f4859f'; g.fillRect(0, h * 0.27, w, h * 0.045); g.fillRect(0, h * 0.685, w, h * 0.045);
        }, 64, 128);
        K.add(H.geo(), stripes, 0, 0, 0, 1, 1, 1, true);
        K.add(K.SPH, stripe, H.tip[0], H.tip[1], H.tip[2], 0.085, 0.1, 0.085, true);
        const lip = K.add(K.ring(0.2), cream, H.mouth[0], H.mouth[1], H.mouth[2], H.C, H.C, H.C, true);
        lip.quaternion.setFromUnitVectors(lip.position.clone().set(0, 0, 1), lip.position.clone().set(H.t[0], H.t[1], H.t[2]));
        K.add(K.HI, K.dye('felt', '#f79aac'), H.mouth[0] - H.t[0] * 0.04, H.mouth[1] - H.t[1] * 0.04, H.mouth[2] - H.t[2] * 0.04, H.C * 0.97, H.C * 0.97, 0.12).quaternion.copy(lip.quaternion);      // 안쪽
        const hc = [0, -0.4, 0.5], hs = [0.54, 0.47, 0.44];
        K.add(K.HI, orange, hc[0], hc[1], hc[2], hs[0], hs[1], hs[2], true);
        K.eyes(0.23, -0.34, frontZ(ball, hc, hs, 0.23, -0.34) - 0.028, 0.11);
        blushes(K, ball, hc, hs, 0.36, -0.52, '#ff6b6b', 0.09, 'flat');     // flat: 색이 다른 인형에서도 분홍 그대로
        K.mouth(-0.49, frontZ(ball, hc, hs, 0, -0.52) + 0.012, 0.075);
        both((k) => {
          K.add(K.tube('conch-feeler' + k, [[k * 0.12, -0.02, 0.76, 0.028], [k * 0.2, 0.14, 0.9, 0.022], [k * 0.34, 0.18, 0.95, 0.022]], 10, 6), deep, 0, 0, 0, 1, 1, 1);
          K.add(K.SPH, orange, k * 0.35, 0.18, 0.955, 0.055, 0.055, 0.055, true);
          K.tag('arm' + k);
          K.add(K.tube('conch-arm' + k, [[k * 0.42, -0.6, 0.6, 0.1], [k * 0.66, -0.68, 0.68, 0.09], [k * 0.78, -0.56, 0.72, 0.1]], 8, 10), deep, 0, 0, 0, 1, 1, 1, true);
          claw(K, k, k * 0.82, -0.5, 0.74, 0.17, 0.3, orange);
          K.tag('');
          K.add(K.SPH, orange, k * 0.27, -0.89, 0.7, 0.17, 0.11, 0.19, true);
          K.add(K.tube('conch-leg' + k, [[k * 0.45, -0.66, 0.42, 0.11], [k * 0.72, -0.76, 0.38, 0.085], [k * 0.82, -0.94, 0.4, 0.055]], 8, 8), deep, 0, 0, 0, 1, 1, 1, true);
        });
      },
    },
  ], {
    crab: { name: '파란 집게대장', to: '#5a9df0', belly: '#e2f2ff' },
    turtle: { name: '산호 엉금북', to: '#f08a86' },
    whale: { name: '분홍 고래퐁', to: '#ff93b8' },
    puffer: { name: '민트 복어빵', to: '#5fd4bc' },
    shark: { name: '복숭아 앙상어', to: '#ffb182' },
    jellyfish: { name: '하늘빛 해파리나', to: '#86d4ff' },
    clownfish: { name: '보라 동가리', to: '#9a72e0' },
    conch: { name: '민트 쏙소라', to: '#a8e8d4' },
  });
})();

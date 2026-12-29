'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls || !P.dollKit.sew) return;
  const { both, sew, pin, lit } = P.dollKit, TAU = Math.PI * 2, HALF = Math.PI / 2, BASE = '#f1e8ff';
  Object.assign(P.EN = P.EN || {}, { '은하 유니콘': 'Galacticorn', '첫 비행': 'First Flight', '꿰맨 자리는 보지 마세요': 'Please don\'t look at my stitches' });

  const FAB = [
    (g, x, y, w, h, s) => {      // 달빛 인형가게: 분홍 깅엄
      g.fillStyle = '#ffe3ee'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,111,160,.5)';
      for (let a = 0; a < w; a += 9 * s) g.fillRect(x + a, y, 4.5 * s, h);
      for (let b = 0; b < h; b += 9) g.fillRect(x, y + b, w, 4.5);
    },
    (g, x, y, w, h, s) => {      // 눈꽃 마을: 하늘색에 눈송이
      g.fillStyle = '#a9d8fb'; g.fillRect(x, y, w, h); g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; g.lineCap = 'round';
      for (let b = 6, i = 0; b < h + 6; b += 11, i++) for (let a = i % 2 ? 1 : 8 * s; a < w + 6; a += 15 * s) { g.beginPath(); for (let k = 0; k < 3; k++) { const c = Math.cos(k * Math.PI / 3) * 3.7 * s, d = Math.sin(k * Math.PI / 3) * 3.7; g.moveTo(x + a - c, y + b - d); g.lineTo(x + a + c, y + b + d); } g.stroke(); }
    },
    (g, x, y, w, h, s) => {      // 파도 해변: 청록 물결
      g.fillStyle = '#4fcfc2'; g.fillRect(x, y, w, h); g.strokeStyle = '#d8fff6'; g.lineWidth = 1.9;
      for (let b = 4; b < h + 4; b += 8) { g.beginPath(); for (let a = 0; a <= w + 2; a += 1.5) { const v = y + b + Math.sin(a / s * 0.62) * 2; if (a) g.lineTo(x + a, v); else g.moveTo(x, v); } g.stroke(); }
    },
    (g, x, y, w, h, s) => {      // 달콤 과자 나라: 크림에 딸기 줄무늬
      g.fillStyle = '#fff4d6'; g.fillRect(x, y, w, h); g.fillStyle = '#ff9a5c';
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      for (let a = -h; a < w + h; a += 11 * s) { g.beginPath(); g.moveTo(x + a, y); g.lineTo(x + a + 5 * s, y); g.lineTo(x + a + 5 * s - h * 0.6 * s, y + h); g.lineTo(x + a - h * 0.6 * s, y + h); g.fill(); }
      g.restore();
    },
    (g, x, y, w, h, s) => {      // 별빛 우주: 남빛에 노란 물방울과 초승달
      g.fillStyle = '#5a54bd'; g.fillRect(x, y, w, h);
      for (let b = 5, i = 0; b < h + 5; b += 10, i++) for (let a = i % 2 ? 2 : 8 * s, j = 0; a < w + 4; a += 13 * s, j++) {
        g.fillStyle = '#ffe07a'; g.beginPath(); g.ellipse(x + a, y + b, 2.6 * s, 2.6, 0, 0, TAU); g.fill();
        if ((i + j) % 2) { g.fillStyle = '#5a54bd'; g.beginPath(); g.ellipse(x + a + 1.3 * s, y + b - 0.8, 2.2 * s, 2.2, 0, 0, TAU); g.fill(); }
      }
    },
  ];
  function patch(g, kind, q, s) {
    const xs = q.map((e) => e[0]), ys = q.map((e) => e[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    const path = () => { g.beginPath(); q.forEach((e, i) => (i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]))); g.closePath(); };
    g.save(); path(); g.clip(); FAB[kind](g, x, y, w, h, s || 1);
    g.lineJoin = 'round'; for (const e of [[9, 0.1], [5, 0.14], [2.4, 0.3]]) { g.strokeStyle = 'rgba(70,30,90,' + e[1] + ')'; g.lineWidth = e[0]; path(); g.stroke(); }
    g.restore();
  }
  function thread(g, a, b, color) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = Math.max(Math.round(l / 6.5), 1), ux = dx / l, uy = dy / l;
    g.strokeStyle = color || '#fffaf0'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * l, x = a[0] + ux * t, y = a[1] + uy * t; g.moveTo(x - uy * 3 - ux * 1.2, y + ux * 3 - uy * 1.2); g.lineTo(x + uy * 3 + ux * 1.2, y - ux * 3 + uy * 1.2); }
    g.stroke();
  }
  function line(n, draw) {
    const p = []; let x = 0, y = 0;
    const go = (f) => { for (let i = 1; i <= n; i++) p.push(f(i / n)); [x, y] = p[p.length - 1]; };
    draw({
      moveTo: (a, b) => { x = a; y = b; p.push([a, b]); },
      quadraticCurveTo: (a, b, c, d) => { const X = x, Y = y; go((t) => { const u = 1 - t; return [u * u * X + 2 * u * t * a + t * t * c, u * u * Y + 2 * u * t * b + t * t * d]; }); },
      bezierCurveTo: (a, b, c, d, e, f) => { const X = x, Y = y; go((t) => { const u = 1 - t; return [u * u * u * X + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * Y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f]; }); },
    });
    const q = p[p.length - 1]; if (Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) < 1e-6) p.pop();
    return p;
  }

  P.fabric = { patch, thread };      // 비밀 기계의 배경(secret.js)이 쓰는 천

  const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]) || 1e-6, unit: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1e-6; return [a[0] / l, a[1] / l, a[2] / l]; }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
  const uT = { value: 0 }, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, tick = () => { if (!calm) uT.value = performance.now() / 1000 % 1000; };
  const GLSL = 'uniform float uT;\nfloat uSpark(vec2 p, float k){ vec2 c = floor(p), f = fract(p) - .5; float h = fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453), h2 = fract(h * 91.7), h3 = fract(h * 47.3); float d = length(f - (vec2(h2, h3) - .5) * .5); return (1. - smoothstep(.04, .3, d)) * step(1. - k, h2) * (.12 + .88 * pow(.5 + .5 * sin(uT * (1.2 + h * 2.6) + h * 60.), 7.)); }\n';
  const shader = (m, key, body) => {
    m.onBeforeCompile = (sh) => { sh.uniforms.uT = uT; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nvec3 uV = normalize(vViewPosition), uR = reflect(-uV, normal); float uF = 1. - clamp(dot(uV, normal), 0., 1.), uUp = uR.y * .5 + .5;\n' + body); };
    m.customProgramCacheKey = () => key; m.onBeforeRender = tick; return m;
  };
  function silk(K, name, bands, gl) {
    const m = K.weave(name, (g, w, h, D) => {
      const n = bands.length, bw = w / n;
      bands.forEach((C, i) => {
        const q = g.createLinearGradient(0, h, 0, 0); C.forEach((c, j) => q.addColorStop(j / (C.length - 1), c)); g.fillStyle = q; g.fillRect(i * bw, 0, bw + 1, h);
        g.save(); g.beginPath(); g.rect(i * bw, 0, bw, h); g.clip();
        for (let k = 0; k < 46; k++) { const x = (i + D.rnd()) * bw, s = D.rnd(); g.strokeStyle = k % 2 ? 'rgba(255,255,255,' + (0.1 + s * 0.24) + ')' : 'rgba(80,30,120,' + (0.04 + s * 0.13) + ')'; g.lineWidth = 0.5 + D.rnd() * 1.5; g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x + (D.rnd() - 0.5) * 7, h * 0.33, x + (D.rnd() - 0.5) * 7, h * 0.66, x + (D.rnd() - 0.5) * 5, h + 4); g.stroke(); }
        for (const [x, a] of [[0, 0.3], [1, 0.3]]) { const e = g.createLinearGradient((i + x) * bw, 0, (i + x + (x ? -0.22 : 0.22)) * bw, 0); e.addColorStop(0, 'rgba(90,40,140,' + a + ')'); e.addColorStop(1, 'rgba(90,40,140,0)'); g.fillStyle = e; g.fillRect(i * bw, 0, bw, h); }      // 타래 양 옆의 그늘
        const r = g.createLinearGradient(0, h, 0, h * 0.8); r.addColorStop(0, 'rgba(90,40,140,.34)'); r.addColorStop(1, 'rgba(90,40,140,0)'); g.fillStyle = r; g.fillRect(i * bw, h * 0.8, bw, h * 0.2);
        g.restore();
      });
    }, 512, 256);
    if (!m.userData.silk) { m.userData.silk = bands.length; m.roughness = 0.55; m.bumpScale = 1.1; m.color.setScalar(1.16);
      shader(m, 'uni-silk' + (gl || 0), 'float uS = smoothstep(.5, .92, uUp) * .2 + smoothstep(.70, .77, uUp) * (1. - smoothstep(.80, .9, uUp)) * .2; totalEmissiveRadiance += diffuseColor.rgb * (.13 + uF * uF * .55 + uS) + vec3(1., .96, .88) * uSpark(vMapUv * (vMapUv.x > .75 ? vec2(420., 14.) : vec2(72., 30.)), ' + (gl || 0.18).toFixed(2) + ') * 1.1;'); }
    return m;
  }
  const CHIP = { gold: 0, rose: 1, silver: 2, sun: 3, pearl: 4, pink: 5, sky: 6, mint: 7, violet: 8, white: 9, glit: 10, glitP: 11 };
  const CHIPS = [['#ffb52e', '#ffe08a'], ['#ff7f9c', '#ffd2d4'], ['#b9c4ea', '#ffffff'], ['#ffd34d', '#fff6c0'], ['#ffe9f4', '#fffaff'], ['#ff4f97', '#ffc0dc'], ['#3f9cff', '#c4ecff'], ['#27cdb4', '#d0fff2'], ['#8a4dff', '#e6ccff'], ['#ffffff', '#ffffff'], ['#ffc23a', '#ffe695'], ['#ff8fc4', '#ffd3ea']];
  function lux(K) {
    const m = K.weave('uni_lux', (g, w, h) => { CHIPS.forEach((c, i) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(i * w / 12, 0, w / 12 + 1, h); }); }, 384, 64);
    if (!m.userData.lux) { m.userData.lux = true; m.roughness = 0.22; m.bumpMap = null;
      shader(m, 'uni-lux', 'float uId = floor(vMapUv.x * 12.), uGem = step(3.5, uId) * step(uId, 9.5), uGl = step(9.5, uId); vec3 uC = diffuseColor.rgb;' +
        'float uE = smoothstep(.08, .95, uUp) * .62 + smoothstep(.60, .68, uUp) * (1. - smoothstep(.80, .9, uUp)) * .75 + smoothstep(.93, 1., uUp) * .3; vec3 uI = .5 + .5 * cos(6.2832 * (uF * 1.1 + uUp * .75 + vec3(0., .33, .67)));' +
        'diffuseColor.rgb *= .5; totalEmissiveRadiance += uC * (.16 + uE) + (uC * .5 + uI * .5) * uGem * (uF * .7 + .12) + vec3(1., .97, .9) * uF * uF * uF * .5 + vec3(1., .95, .8) * uGl * uSpark(vNuv * 9., .85) * 1.5;');
      const at = m.onBeforeCompile; m.onBeforeCompile = (sh) => { at(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vNuv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNuv = position.xy + position.z * .7;'); sh.fragmentShader = sh.fragmentShader.replace('uniform float uT;', 'uniform float uT;\nvarying vec2 vNuv;'); }; }
    return m;
  }
  const chips = new Map();      // 도형의 그림 자리를 색 칸 하나로 옮긴 사본
  function chip(geo, key) {
    if (!chips.has(geo)) chips.set(geo, {});
    const L = chips.get(geo); if (L[key]) return L[key];
    const q = geo.clone(), u = q.attributes.uv, i = CHIP[key]; if (geo.userData.grid) q.userData.grid = geo.userData.grid;
    q.computeBoundingBox(); const y0 = q.boundingBox.min.y, dy = q.boundingBox.max.y - y0 || 1, P0 = q.attributes.position;
    for (let k = 0; k < u.count; k++) u.setXY(k, (i + 0.5) / 12, 0.06 + 0.88 * (P0.getY(k) - y0) / dy);
    return (L[key] = q);
  }
  const grids = {}, BIGZ = 20;
  function grid(K, name, R, C, f, loop, mid) {
    if (grids[name]) return grids[name];
    const pos = [], uv = [], idx = [], W = C + 1;
    for (let i = 0; i <= R; i++) for (let j = 0; j <= C; j++) { const p = f(i / R, j / C); pos.push(p[0] * BIGZ, p[1] * BIGZ, p[2] * BIGZ); uv.push(p[3], p[4]); }
    let side = 0; const at = (v) => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); if (mid && i > 0 && i < R - 1) { const A = at(a), n = v3.cross(v3.sub(at(a + 1), A), v3.sub(at(b), A)), m = mid(i / R).map((v) => v * BIGZ); side += v3.dot(n, v3.sub(A, m)) > 0 ? 1 : -1; } }
    if (side < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    const Geo = Object.getPrototypeOf(Object.getPrototypeOf(K.SPH)).constructor, Attr = K.SPH.attributes.position.constructor, g = new Geo(), A32 = (a, n) => new Attr(new Float32Array(a), n);
    g.setAttribute('position', A32(pos, 3)); g.setAttribute('uv', A32(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.grid = [R + 1, W];
    if (loop) { const N = g.attributes.normal; for (let i = 0; i <= R; i++) { const x = i * W, y = x + C, n = v3.unit([N.getX(x) + N.getX(y), N.getY(x) + N.getY(y), N.getZ(x) + N.getZ(y)]); N.setXYZ(x, n[0], n[1], n[2]); N.setXYZ(y, n[0], n[1], n[2]); } }
    return (grids[name] = g);
  }
  const put = (K, geo, mat, x, y, z, s, to, shadow) => { const k = Array.isArray(s) ? s : [s, s, s]; return K.add(geo, mat, x, y, z, k[0] / BIGZ, k[1] / BIGZ, k[2] / BIGZ, shadow !== false, to); };
  const curve = (pts) => (t) => {      // 점 [x, y, z, 굵기 …] 을 지나는 매끈한 선
    const n = pts.length - 1, x = Math.min(Math.max(t, 0), 1) * n, i = Math.min(Math.floor(x), n - 1), f = x - i, a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[Math.min(i + 2, n)];
    return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
  };
  function lock(K, m, name, pts, band, o, to) {
    o = Object.assign({ seg: 22, side: 8, flat: 0.5, c: [0, 0, 0], clump: 0.1, v0: 0, v1: 1 }, o);
    const P0 = curve(pts), n = m.userData.silk, e = 0.012;
    const geo = grid(K, name, o.seg, o.side, (t, s) => {
      const p = P0(t), T = v3.unit(v3.sub(P0(t + e), P0(t - e))), out = v3.sub(p, o.c), N = v3.unit(v3.add(out, T, -v3.dot(out, T))), B = v3.cross(T, N), a = s * Math.PI * 2, w = Math.max(p[3], 0.0015), r = 1 + o.clump * Math.cos(a * 4 + t * 5);
      const q = v3.add(v3.add(p, B, Math.cos(a) * w * r), N, Math.sin(a) * w * o.flat * r); return [q[0], q[1], q[2], (band % n + 0.06 + 0.88 * (0.5 - 0.5 * Math.cos(a))) / n, o.v0 + (o.v1 - o.v0) * t];
    }, true, (t) => P0(t).slice(0, 3));
    return put(K, geo, m, 0, 0, 0, 1, to);
  }
  const ringlet = (a, b, R, turns, w, dir) => { const N = Math.round(turns * 7), L = []; for (let i = 0; i <= N; i++) { const t = i / N, q = t * turns * Math.PI * 2 * (dir || 1), r = R * (0.75 + 0.35 * Math.sin(t * Math.PI)); L.push([a[0] + (b[0] - a[0]) * t + Math.cos(q) * r, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + Math.sin(q) * r, w * Math.min(1, t * 5 + 0.25) * Math.min(1, (1 - t) * 3.2 + 0.04)]); } return L; };
  const hornGeo = (K, name, turns, chipAt) => grid(K, name, 54, 18, (t, s) => { const a = s * Math.PI * 2, r = (1 - Math.pow(t, 1.35)) * (0.86 + 0.2 * Math.pow(0.5 + 0.5 * Math.cos(a - t * turns * Math.PI * 2), 0.7)) + 0.002; return [Math.cos(a) * r, t, Math.sin(a) * r, (chipAt + 0.5) / 12, 0.05 + t * 0.9]; }, true, (t) => [0, t, 0]);
  const gemEyes = {};
  function gemEye(K, key, C) {
    if (gemEyes[key]) return gemEyes[key];
    const base = K.eye('#ffffff'), c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d'); g.scale(3, 3);
    const dot = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, Math.PI * 2); g.fill(); };
    g.fillStyle = '#1a0d2e'; g.fillRect(0, 0, 256, 128);
    let q = g.createLinearGradient(0, 18, 0, 112); q.addColorStop(0, C[0]); q.addColorStop(0.45, C[1]); q.addColorStop(1, C[2]); dot(64, 65, 45, 47, q);
    q = g.createRadialGradient(64, 98, 2, 64, 90, 34); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.beginPath(); g.ellipse(64, 65, 45, 47, 0, 0, 7); g.clip(); g.fillStyle = q; g.fillRect(16, 50, 96, 70);
    dot(64, 60, 21, 25, 'rgba(20,8,40,.88)');
    let z = 12345; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, r = 24 + rnd() * 20, x = 64 + Math.cos(a) * r, y = 66 + Math.sin(a) * r; if (y < 58 && rnd() < 0.6) continue; dot(x, y, 0.5 + rnd() * 1.1, 0.5 + rnd() * 1.1, rnd() < 0.5 ? '#ffffff' : C[3]); }
    g.restore(); g.strokeStyle = 'rgba(26,13,46,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(64, 65, 45, 47, 0, 0, 7); g.stroke();
    const star = (x, y, R, r) => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 - Math.PI / 2, d = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); };
    dot(49, 42, 14, 16.5, '#fff'); star(80, 84, 9, 2.6); dot(82, 46, 4.4, 4.8, 'rgba(255,255,255,.92)'); dot(56, 90, 3, 3, 'rgba(255,255,255,.75)');
    const t = new base.map.constructor(c); t.colorSpace = base.map.colorSpace; t.anisotropy = 4; const m = base.clone(); m.map = t; m.userData.eye = true;
    return (gemEyes[key] = m);
  }
  let glow = null;      // 여러 마리가 도형과 재질 한 벌을 같이 쓴다
  function aura(THREE, r, list, color) {
    if (glow) { const o = new THREE.Mesh(glow.geometry, glow.material); o.onBeforeRender = tick; o.renderOrder = 3; return o; }
    const pos = [], off = [], ph = [], idx = [];
    list.forEach((e, i) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(e[0] * r, e[1] * r, e[2] * r); off.push(a * e[3] * r, b * e[3] * r); ph.push(i * 0.618 % 1); } const v = i * 4; idx.push(v, v + 1, v + 2, v, v + 2, v + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('off', new THREE.Float32BufferAttribute(off, 2)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, uC: { value: new THREE.Color(color || '#fff3c8') } },
      vertexShader: 'attribute vec2 off; attribute float ph; uniform float uT; varying vec2 q; varying float a; void main(){ float t = fract(uT * .32 + ph); a = pow(sin(t * 3.14159), 3.); vec4 p = modelViewMatrix * vec4(position + vec3(0., t * .5, 0.), 1.); float s = .35 + a * .65; float k = length(modelMatrix[0].xyz); p.xy += off * s * k; q = sign(off); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 uC; varying vec2 q; varying float a; void main(){ vec2 d = abs(q); float s = max(0., 1. - (d.x * d.y * 26. + dot(d, d) * .9)); float c = exp(-dot(q, q) * 22.); gl_FragColor = vec4(uC * (s * s * .85 + c), 1.) * a; }' });
    const o = new THREE.Mesh(g, m); o.onBeforeRender = tick; o.renderOrder = 3; return (glow = o);
  }
  const bump = (x, y, z, a, b, c, k) => Math.exp(k * (x * a + y * b + z * c - 1));
  const headR = (x, y, z) => 0.955 + 0.27 * bump(x, y, z, 0, -0.33, 0.944, 13) + 0.075 * (bump(x, y, z, 0.62, -0.4, 0.675, 8) + bump(x, y, z, -0.62, -0.4, 0.675, 8)) - 0.05 * bump(x, y, z, 0, 0.12, 0.99, 12);
  const HEAD = { c: [0, 0, 0], f: (x, y, z) => { const l = Math.hypot(x, y, z) || 1e-6; return l / headR(x / l, y / l, z / l); } };
  const onHead = (x, y, z, out) => { const l = Math.hypot(x, y, z), d = [x / l, y / l, z / l], r = headR(d[0], d[1], d[2]) + (out || 0); return [d[0] * r, d[1] * r, d[2] * r]; };
  const { seat } = P.dollKit;

  function unicorn(K, O) {
    const L = lux(K), M = silk(K, O.id + '_silk', O.bands, O.gl), hd = K.hd, k2 = (m, k) => lit(m, k), fur = k2(K.part(K.S.body), O.glow || 1.24), body = K.body(), n = O.bands.length;
    body.color.setScalar(O.glow || 1.2);
    const ink = K.dye('gloss', O.ink || '#2a1546'), pinkIn = k2(K.dye('satin', O.inner || '#ffb3d1'), 1.6), ball = K.blob('uni_ball', () => 1, 14, 10), tiny = K.blob('uni_tiny', () => 1, 8, 6);
    const gem = (key, x, y, z, s, to, geo) => { const q = Array.isArray(s) ? s : [s, s, s]; return K.add(chip(geo || ball, key), L, x, y, z, q[0], q[1], q[2], false, to); };
    const wire = (name, pts, key, to, o) => { o = Object.assign({ seg: 16, side: 8 }, o); const Q = curve(pts), e = 0.012, geo = grid(K, name + key, o.seg, o.side, (t, s) => { const p = Q(t), T = v3.unit(v3.sub(Q(t + e), Q(t - e))), a0 = Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], N = v3.unit(v3.cross(T, a0)), B = v3.cross(T, N), a = s * Math.PI * 2, w = Math.max(p[3], 0.001), q = v3.add(v3.add(p, B, Math.cos(a) * w), N, Math.sin(a) * w); return [q[0], q[1], q[2], (CHIP[key] + 0.5) / 12, 0.2 + 0.6 * t]; }, true, (t) => Q(t).slice(0, 3)); return put(K, geo, L, 0, 0, 0, 1, to); };
    const X = { K, L, M, hd, fur, gem, wire, ball, tiny, ink, pinkIn, n, put, lock: (name, pts, band, o, to) => lock(K, M, O.id + name, pts, band, o, to), ringlet, onHead };

    const H = K.add(K.blob('uni_head', headR, 52, 36), body, 0, 0, 0, 1, 1, 1, true, hd); H.userData.head = true;
    both((k) => {
      const e = K.group(k * (O.earX || 0.6), O.earY || 0.74, 0.02, hd); e.rotation.set(0.12, k * 0.34, -k * (O.earTilt || 0.42));
      const leaf = (nm, dir, deep) => grid(K, nm, 14, 12, (t, s) => { const x = dir * (s * 2 - 1), w = 0.25 * Math.pow(Math.sin(Math.PI * Math.min(t * 0.8 + 0.2, 1)), 0.75); return [x * w, t * 0.73 - 0.08, -deep * w * (1 - x * x), 0.3 + s * 0.4, 0.3 + t * 0.4]; });      // 안팎이 가장자리에서 꼭 만난다
      put(K, leaf('uni_ear', 1, 0.42), pinkIn, 0, 0, 0, 1, e); put(K, leaf('uni_earb', -1, 0.98), fur, 0, 0, 0, 1, e);
    });
    const hx = O.horn || {}, h = K.group(0, hx.y || 0.86, hx.z || 0.42, hd); h.rotation.x = hx.tilt || 0.3;
    put(K, hornGeo(K, 'uni_horn' + (hx.chip || 'gold'), hx.turns || 5.5, CHIP[hx.chip || 'gold']), L, 0, -0.06, 0, [hx.w || 0.17, hx.h || 0.98, hx.w || 0.17], h);
    const ew = O.eye.w || 0.225, eh = O.eye.h || 0.27, em = gemEye(K, O.id, O.eye.c);
    both((k) => {
      const E = seat(K, pin(HEAD, k * (O.eye.x || 0.42), O.eye.y || 0.07), -0.03, hd), at = (a, r) => { const q = (90 - a) * Math.PI / 180; return [k * Math.cos(q) * ew * r, Math.sin(q) * eh * r]; };      // a: 위가 0, 바깥이 90
      K.add(K.SPH, em, 0, 0, 0, ew, eh, 0.105, false, E);
      const lid = [-62, -30, 0, 30, 62, 86].map((a, i) => { const q = at(a, 1.02); return [q[0], q[1], 0.062 - (Math.abs(a) > 60 ? 0.02 : 0), [0.006, 0.02, 0.028, 0.034, 0.036, 0.012][i]]; });
      put(K, grid(K, O.id + 'lid' + k, 16, 8, tubeAt(lid), true, (t) => curve(lid)(t).slice(0, 3)), ink, 0, 0, 0, 1, E, false);
      [[38, 1.36, 0.02], [60, 1.46, 0.022], [82, 1.38, 0.02]].forEach((l, i) => { const a = at(l[0], 1.0), b = at(l[0] + 3, 1.22), c = at(l[0] - 7, l[1]), q = [[a[0], a[1], 0.05, l[2]], [b[0], b[1], 0.062, l[2] * 0.8], [c[0], c[1], 0.085, 0.002]]; put(K, grid(K, O.id + 'lash' + k + i, 8, 6, tubeAt(q), true, (t) => curve(q)(t).slice(0, 3)), ink, 0, 0, 0, 1, E, false); });
      const br = [[at(-30, 1.72), 0.004], [at(0, 1.66), 0.016], [at(30, 1.62), 0.003]].map(([q, w]) => [q[0], q[1], 0.03, w]); put(K, grid(K, O.id + 'brow' + k, 8, 6, tubeAt(br), true, (t) => curve(br)(t).slice(0, 3)), K.dye('gloss', O.brow || '#b48ad6'), 0, 0, 0, 1, E, false);
    });
    both((k) => sew(K, K.dye('flat', '#f58db4'), HEAD, pin(HEAD, k * 0.095, -0.27), 0.024, 0.03, 0.006, null, hd));
    const lip = K.group(...pin(HEAD, 0, -0.42).p, hd); lip.rotation.x = 0.35; K.mouth(0.02, 0.012, 0.085, lip);

    K.add(K.PEAR, fur, 0, -0.5, -0.04, 0.62, 0.5, 0.58, true);
    const hoof = K.blob('uni_hoof', (x, y, z) => Math.pow(Math.pow(Math.hypot(x, z), 2.6) + Math.pow(Math.abs(y), 2.6), -1 / 2.6), 22, 14), H1 = O.hoof || 'gold';
    both((k) => {
      K.tag('arm' + k);
      K.add(K.SPH, fur, k * 0.44, -0.42, 0.34, 0.165, 0.3, 0.185, true).rotation.set(-0.42, 0, k * 0.3);
      K.add(chip(hoof, H1), L, k * 0.5, -0.665, 0.5, 0.14, 0.1, 0.145, true).rotation.set(-0.42, 0, k * 0.2);
      K.add(K.ring(0.42), fur, k * 0.485, -0.59, 0.455, 0.105, 0.11, 0.11, false).rotation.set(HALF - 0.42, 0, k * 0.2);
      K.tag('');
      K.add(K.SPH, fur, k * 0.5, -0.775, 0.36, 0.225, 0.205, 0.4, true).rotation.y = k * 0.3;
      const f = K.group(k * 0.6, -0.765, 0.72); f.rotation.set(0, k * 0.3, 0);
      K.add(chip(hoof, H1), L, 0, 0, 0, 0.19, 0.182, 0.14, true, f);
      K.add(K.ring(0.42), fur, 0, 0, -0.07, 0.155, 0.15, 0.17, false, f);
      const hs = K.cutout('uni_sole', line(8, (q) => { q.moveTo(0, -0.5); q.bezierCurveTo(-0.95, 0.1, -0.52, 0.78, 0, 0.34); q.bezierCurveTo(0.52, 0.78, 0.95, 0.1, 0, -0.5); }), 0.12, 0.1);
      K.add(chip(hs, O.sole || 'glitP'), L, 0, -0.005, 0.132, 0.11, 0.11, 0.12, false, f);
    });
    O.dress(X);
  }
  const tubeAt = (pts) => { const Q = curve(pts), e = 0.012; return (t, s) => { const p = Q(t), T = v3.unit(v3.sub(Q(t + e), Q(t - e))), N = v3.unit(v3.cross(T, Math.abs(T[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1])), B = v3.cross(T, N), a = s * Math.PI * 2, w = Math.max(p[3], 0.001), q = v3.add(v3.add(p, B, Math.cos(a) * w), N, Math.sin(a) * w); return [q[0], q[1], q[2], s, t]; }; };

  function tiara(X, o) {
    o = Object.assign({ y: 0.86, z: 0.1, r: 0.52, tilt: -0.16, arc: 1.15, h: [0.17, 0.25, 0.36, 0.25, 0.17], gold: 'gold', gems: ['mint', 'pink', 'violet', 'pink', 'mint'], big: 0.075 }, o);
    const { K, hd, wire, gem } = X, g = K.group(0, o.y, o.z, hd); g.rotation.x = o.tilt;
    const at = (a, y, out) => [Math.sin(a) * (o.r + (out || 0)), y, Math.cos(a) * (o.r + (out || 0)) * 0.9 - o.r * 0.3];
    for (const [y, w] of [[0, 0.03], [0.075, 0.018]]) wire('tia_band' + y, Array.from({ length: 13 }, (_, i) => { const a = (i / 12 * 2 - 1) * o.arc; return [...at(a, y + 0.02 * Math.cos(a * 2)), w]; }), o.gold, g, { seg: 30 });
    o.h.forEach((hh, i) => {
      const m = o.h.length - 1, a = (i / m * 2 - 1) * o.arc * 0.82, d = o.arc * 0.82 / m * 0.92;
      for (const s of [-1, 1]) wire('tia_' + i + s, [[...at(a + s * d, 0.07), 0.018], [...at(a + s * d * 0.95, 0.07 + hh * 0.3, 0.015), 0.02], [...at(a + s * d * 0.42, 0.07 + hh * 0.62, 0.02), 0.02], [...at(a, 0.07 + hh, 0.01), 0.012]], o.gold, g, { seg: 12, side: 7 });
      const c = at(a, 0.07 + hh * 0.42, 0.012), top = at(a, 0.09 + hh, 0.01), q = i === m / 2 ? o.big : o.big * 0.68;
      const G = K.group(c[0], c[1], c[2], g); G.rotation.y = a; gem(o.gems[i % o.gems.length], 0, 0, 0, [q * 0.82, q * 1.12, q * 0.6], G); gem(o.gold, 0, 0, -0.016, [q * 1.02, q * 1.34, q * 0.4], G);
      gem('pearl', top[0], top[1], top[2], i === m / 2 ? 0.045 : 0.034, g);
      if (i < m) { const e = at(a + o.arc * 0.82 / m, 0.13, 0.012); gem('pearl', e[0], e[1], e[2], 0.026, g); }
    });
    return g;
  }
  function necklace(X, o) {
    o = Object.assign({ gem: 'pink', bead: 'pearl', gold: 'gold', n: 15, y: -0.2, drop: 0.2, r: [0.5, 0.5], z: 0.06, s: 0.12 }, o);
    const { K, gem } = X; let mid;
    for (let i = 0; i < o.n; i++) { const a = (i / (o.n - 1) * 2 - 1) * 1.45, p = [Math.sin(a) * o.r[0], o.y - o.drop * Math.pow(Math.cos(a), 2), o.z + Math.cos(a) * o.r[1]]; if (i === (o.n - 1) / 2) { mid = p; continue; } gem(i % 2 ? o.bead : o.gold, p[0], p[1], p[2], i % 2 ? 0.05 : 0.034); }
    const G = K.group(mid[0], mid[1] - 0.05, mid[2] + 0.035); G.rotation.x = -0.2;
    const hs = K.cutout('uni_heart', line(9, (q) => { q.moveTo(0, -0.62); q.bezierCurveTo(-1.15, 0.12, -0.6, 0.9, 0, 0.42); q.bezierCurveTo(0.6, 0.9, 1.15, 0.12, 0, -0.62); }), 0.16, 0.3);
    if (o.charm) o.charm(G); else { K.add(chip(hs, o.gem), X.L, 0, 0, 0.02, o.s, o.s, o.s * 0.8, false, G); K.add(chip(hs, o.gold), X.L, 0, -0.004, -0.02, o.s * 1.22, o.s * 1.22, o.s * 0.5, false, G); }
    return G;
  }
  function flutter(X, m, o) {
    o = Object.assign({ x: 0.3, y: -0.2, z: -0.5, s: 1, yaw: 0.45, gold: 'gold', bands: [0, 1] }, o);
    const { K } = X, n = m.userData.silk;
    const leaf = [[[0, 0], [0.18, 0.62], [0.62, 1.02], [1.05, 0.96], [1.08, 0.55], [0.72, 0.16], [0, 0]], [[0, 0], [0.62, 0.06], [0.95, -0.2], [0.86, -0.58], [0.5, -0.66], [0.2, -0.36], [0, 0]]];
    both((k) => {
      K.tag('ear' + k);
      const w = K.group(k * o.x, o.y, o.z); w.rotation.set(-0.08, k * o.yaw, 0); w.scale.set(k * o.s, o.s, o.s);
      leaf.forEach((pts, e) => {
        const Q = curve(pts.map((p) => [p[0], p[1], 0])), c = e ? [0.4, -0.2] : [0.5, 0.5];
        for (const s of [1, -1]) put(K, grid(K, 'fl_' + e + s, 5, 26, (t, u) => { const q = Q(s > 0 ? u : 1 - u); return [c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t, s * 0.014 + 0.05 * (1 - t * t), (o.bands[e] + 0.06 + 0.88 * u) / n, 0.04 + 0.92 * t]; }), m, 0, 0, 0, 1, w, false);
        X.wire('fl_rim' + e, pts.map((p, i) => [p[0], p[1], 0, i && i < pts.length - 1 ? 0.032 : 0.02]), o.gold, w, { seg: 40, side: 7 });
        (e ? [[0.62, -0.1], [0.72, -0.45], [0.42, -0.5]] : [[0.42, 0.72], [0.84, 0.86], [0.9, 0.5]]).forEach((p, i) => { X.wire('fl_vein' + e + i, [[0.03, 0, 0.045, 0.018], [p[0] * 0.5, p[1] * 0.45, 0.075, 0.015], [p[0], p[1], 0.06, 0.006]], o.gold, w, { seg: 8, side: 6 }); X.gem(['sky', 'pink', 'violet'][i], p[0], p[1], 0.045, [0.05, 0.05, 0.03], w); });
      });
      K.tag('');
    });
  }
  const starGeo = (K) => K.cutout('uni_star', line(1, (q) => { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.52 : 1; if (i) q.bezierCurveTo(...[0, 0, 0, 0, Math.cos(a) * r, Math.sin(a) * r]); else q.moveTo(Math.cos(a) * r, Math.sin(a) * r); } }), 0.12, 0.2);
  function starOn(X, key, p, s, to, spin) { const G = X.K.group(p[0], p[1], p[2], to), n = v3.unit(p); G.rotation.order = 'YXZ'; G.rotation.set(-Math.asin(n[1]), Math.atan2(n[0], n[2]), spin || 0); X.K.add(chip(starGeo(X.K), key), X.L, 0, 0, 0, s, s, s, false, G); return G; }
  function wave(k, phi, len, w, o) {
    o = Object.assign({ root: 0.2 - phi / 180 * 0.7, out: 0.14, sway: 0.09, curl: 0.2, ph: 0, top: 0.06 }, o);
    const f = phi * Math.PI / 180, dir = (a, e) => [k * Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], L = [];
    L.push([...onHead(k * 0.03, 1, o.root, o.top - 0.05), w * 0.3]);
    L.push([...onHead(...dir(f * 0.9, 0.95), o.out * 0.8), w * 0.85]);
    L.push([...onHead(...dir(f, 0.42), o.out), w]);
    const p = onHead(...dir(f + 0.08, -0.12), o.out * 1.1), tx = k * Math.cos(f), tz = -Math.sin(f), ox = k * Math.sin(f), oz = Math.cos(f), N = o.n || 6;
    L.push([...p, w * 1.04]);
    for (let i = 2; i <= N; i++) {      // 목 아래: 물결치며 내려가다 끝이 가늘어지며 바깥으로 휜다
      const t = i / N, s = Math.sin(i * (o.freq || 1.5) + o.ph) * o.sway * (0.15 + 1.05 * t), q = Math.cos(i * (o.freq || 1.5) + o.ph) * o.sway * 0.7 * t, c = t > 0.7 ? (t - 0.7) / 0.3 * o.curl * 0.3 : 0;
      L.push([p[0] + tx * s + ox * (c + q), p[1] - len * t, p[2] + tz * s + oz * (c + q), w * Math.max(1.04 * Math.pow(1 - t, 0.55), 0.03)]);
    }
    return L;
  }
  const LOOK = {
    id: 'nubi', glow: 1.33, inner: '#ff9fd8', brow: '#8a63d6', ink: '#1d1145', gl: 0.42, hoof: 'glit', sole: 'violet',
    bands: [['#3a2a9c', '#6a4be0', '#b48cff', '#f3b8ff'], ['#5a35c9', '#8d6bff', '#8fc6ff', '#c9f4ff'], ['#7a3fd0', '#c06bf0', '#ff9be0', '#ffd6ee'], ['#2b2f8f', '#4a6cf0', '#6fd0ff', '#c6fff4'], ['#9b7bff', '#c4a8ff', '#e6d4ff'], ['#d9c6ff', '#f1e8ff', '#ffffff'], ['#ffffff', '#d2b8ff', '#8fd0ff', '#ff9fe4'], ['#ffffff', '#ffc4ee', '#b48cff', '#7fb4ff']],
    eye: { c: ['#120c3f', '#4a2fc0', '#ff8fe0', '#ffd76a'], w: 0.255, h: 0.305, x: 0.42, y: 0.05 },
    horn: { chip: 'violet', y: 0.84, z: 0.4, tilt: 0.3, h: 1.06, w: 0.17, turns: 5 },
    dress(X) {
      const { K, lock, gem } = X;
      lock('f0', [[0.0, 0.98, 0.16, 0.12], [0.24, 0.98, 0.54, 0.24], [0.56, 0.7, 0.82, 0.24], [0.86, 0.36, 0.78, 0.2], [1.04, 0.12, 0.62, 0.15], [1.12, 0.16, 0.42, 0.03]], 0, { flat: 0.55, seg: 28 }, X.hd);
      lock('f1', [[-0.02, 1.0, 0.2, 0.1], [0.12, 0.96, 0.66, 0.17], [0.34, 0.68, 0.92, 0.16], [0.52, 0.5, 0.94, 0.1], [0.62, 0.52, 0.86, 0.01]], 2, { flat: 0.55 }, X.hd);
      lock('f2', [[0.0, 0.98, 0.16, 0.12], [-0.24, 0.98, 0.52, 0.23], [-0.58, 0.72, 0.76, 0.22], [-0.88, 0.4, 0.7, 0.17], [-1.04, 0.2, 0.56, 0.1], [-1.1, 0.26, 0.4, 0.02]], 1, { flat: 0.55, seg: 28 }, X.hd);
      const side = [[70, 0.7, 0.24, 3], [96, 0.8, 0.26, 0], [124, 0.8, 0.27, 2], [152, 0.85, 0.28, 1]];
      both((k) => side.forEach((e, i) => lock('s' + k + i, wave(k, e[0], e[1], e[2], { ph: i * 2 + k, freq: 1.2, sway: 0.1, curl: 0.3, out: 0.13 }), e[3] + (k > 0 ? 0 : 1), { flat: 0.55, seg: 32 }, X.hd)));
      lock('b0', wave(1, 180, 0.95, 0.28, { ph: 1, sway: 0.1, curl: 0.2, out: 0.18 }), 0, { flat: 0.55, seg: 32 }, X.hd);
      lock('cap', [[...onHead(0, 1, 0.32, 0.02), 0.05], [...onHead(0, 1, 0.02, 0.06), 0.13], [...onHead(0, 1, -0.4, 0.09), 0.19], [...onHead(0, 0.85, -0.75, 0.13), 0.2], [...onHead(0, 0.5, -1, 0.16), 0.04]], 0, { flat: 0.4, seg: 12 }, X.hd);      // 정수리 가르마를 덮는다
      const a = (k, phi, e, out) => { const f = phi * Math.PI / 180; return onHead(k * Math.sin(f) * Math.cos(e), Math.sin(e), Math.cos(f) * Math.cos(e), out); };
      both((k) => [[58, 0.15, -1.18, 0.13, 2.1, 0.115, 2], [78, 0.3, -1.3, 0.15, 2.4, 0.125, 0], [104, 0.2, -1.2, 0.15, 2.2, 0.125, 3], [136, 0.3, -1.3, 0.16, 2.3, 0.13, 1]].forEach((e, i) => { const s = i ? a(k, e[0], e[1] + 0.12, 0) : a(k, e[0], e[1] + 0.05, 0.1), b = [s[0] + k * 0.1 * Math.sin(e[0] / 57.3), e[2] + (k > 0 ? -0.08 : 0.06), s[2] + 0.1]; lock('r' + k + i, ringlet(s, b, e[3], e[4], e[5], k), e[6], { flat: 0.62, seg: 46, side: 7, c: [0, -0.4, 0] }, X.hd); }));
      [[0, 0, 0.19], [0.13, 2, 0.17], [-0.12, 1, 0.17], [0.05, 3, 0.15]].forEach((e, i) => lock('t' + i, [[0, -0.55, -0.5, 0.1], [0.4, -0.3 + e[0], -0.95, e[2]], [1.0, -0.42 + e[0], -0.8, e[2] * 1.2], [1.34, -0.72 + e[0], -0.36 + e[0], e[2] * 1.1], [1.18 + e[0], -0.84 + e[0] * 0.6, 0.04, e[2] * 0.7], [0.98 + e[0], -0.66 + e[0], 0.06 + i * 0.04, 0.03]], e[1], { c: [0.7, -0.8, -0.4], flat: 0.65, seg: 28 }));
      tiara(X, { y: 0.96, z: 0.1, r: 0.62, tilt: -0.12, arc: 1.1, h: [0.15, 0.22, 0.3, 0.22, 0.15], big: 0.075, gems: ['sky', 'violet', 'pink', 'violet', 'sky'] });
      const c = K.group(0, 1.43, 0.42, X.hd); c.rotation.x = -0.1; K.add(chip(starGeo(K), 'sun'), X.L, 0, 0, -0.06, 0.17, 0.17, 0.14, false, c); gem('sky', 0, 0, 0.0, [0.075, 0.075, 0.05], c);
      const b = K.group(...onHead(0, 0.76, 0.7, 0.12), X.hd); b.rotation.x = -0.75; K.add(chip(starGeo(K), 'sun'), X.L, 0, 0, 0, 0.125, 0.125, 0.12, false, b); gem('sky', 0, 0, 0.035, [0.05, 0.05, 0.035], b);      // 뿔 밑의 작은 별
      [[0.9, 0.55, 0.62, 0.09, 'sun'], [1.02, -0.02, 0.5, 0.07, 'gold'], [-0.86, 0.62, 0.6, 0.075, 'sun'], [-1.06, 0.1, 0.42, 0.09, 'gold'], [0.62, 0.86, 0.66, 0.06, 'pearl'], [-0.5, 0.95, 0.6, 0.055, 'pearl'], [-1.08, -0.3, 0.3, 0.06, 'pearl'], [1.1, 0.32, 0.1, 0.08, 'sun'], [-1.1, 0.45, 0.0, 0.07, 'sun']].forEach((e, i) => { const p = onHead(e[0], e[1], e[2], 0.27); if (e[4] === 'pearl') gem('pearl', p[0], p[1], p[2], e[3] * 0.8, X.hd); else starOn(X, e[4], p, e[3], X.hd, i); });
      necklace(X, { y: -0.12, bead: 'sky', gold: 'sun', charm: (G) => { K.add(chip(starGeo(K), 'sky'), X.L, 0, 0, 0.04, 0.13, 0.13, 0.12, false, G); K.add(chip(starGeo(K), 'gold'), X.L, 0, 0, -0.005, 0.175, 0.175, 0.1, false, G); } });
      flutter(X, X.M, { bands: [6, 7], s: 1.16, y: -0.12, x: 0.24, z: -0.46, yaw: 0.3 });
    },
  };
  const AURA = '#e6d8ff';
  const SPOT = [[-0.95, 0.9, 0.55, 0.2], [0.98, 0.72, 0.6, 0.24], [0.3, 1.45, 0.5, 0.2], [-0.42, 1.5, 0.35, 0.16], [1.12, -0.1, 0.5, 0.18], [-1.12, 0.1, 0.45, 0.22], [0.72, -0.5, 0.95, 0.16], [-0.66, -0.45, 1.0, 0.18], [0.0, 0.55, 1.1, 0.13], [0.0, 1.62, 0.5, 0.26]];
  P.addDolls(99, [
    {
      type: { id: 'quilty', name: '은하 유니콘', icon: '🦄', r: 4.2, weight: 0.6, pick: 0, secret: true, trait: 'shy', trick: '첫 비행', as: 'chick', color: BASE, belly: '#fff3dc', line: '꿰맨 자리는 보지 마세요', badge: '#ffe0b0' },
      parts: [{ name: '날개', a: [0.6, -0.32, -0.36], b: [1.12, 0.06, -0.42], rad: 0.17, k: 0.95, twin: true }, { name: '귀', a: [0.4, 0.86, 0], b: [0.6, 1.2, 0], rad: 0.15, k: 0.8, twin: true }],
      skin: { bare: true, eye: '#8a5cff', body: BASE, belly: '#fff3dc', fluff: 0.35, seam: false, label: false, thread: 'rgba(170,130,200,', figure: [0.78, 0.25, 0.05] }, hair: [900, 0.036, 0.0085],
      rig: { arm: [0.46, -0.4, 0.34], lift: 2.5, ear: [0.36, -0.2, -0.42] },
      paint(g, D) { both((k) => D.blush(g, k * 0.66, -0.3, 0.68, 0.24, '255,110,160', 0.62)); D.blush(g, 0, -0.3, 0.95, 0.2, '255,160,195', 0.4); },
      build(K) { unicorn(K, LOOK); },
      extra(THREE, g, t, once) {
        if (once) return;
        g.add(aura(THREE, t.r, SPOT, AURA)); const rig = g.userData.rig; if (!rig) return;
        g.children[0].onBeforeRender = () => { const s = performance.now() / 1000; rig.ears.forEach((e, i) => { const f = rig.arms[i] && rig.arms[i].f || 0; e.piv.rotation.y = e.k * (f * 0.95 * (0.5 + 0.5 * Math.sin(s * 30)) - (calm ? 0 : 1 - f) * 0.16 * (0.5 + 0.5 * Math.sin(s * 2.2))); }); };
      },
    },
  ]);
})();

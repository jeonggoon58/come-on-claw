'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls) return;
  const { both, patch } = P.dollKit;

  const E = (cx, cy, cz, rx, ry, rz) => (x, y, z) => (Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) - 1) * Math.min(rx, ry, rz);
  const U = (k, ...list) => (x, y, z) => list.reduce((a, f) => { const b = f(x, y, z), h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }, 9);
  const far = (f, o, d) => { let a = 0, b = 2.4; for (let i = 0; i < 22; i++) { const t = (a + b) / 2; if (f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t) < 0) a = t; else b = t; } return a; };
  function form(K, name, f, c, mat, w, h) {
    return K.add(K.blob(name, (x, y, z) => Math.max(far(f, c, [x, y, z]), 0.01), w || 40, h || 28), mat, c[0], c[1], c[2], 1, 1, 1, true);
  }
  const zf = (f, x, y) => far(f, [x, y, 0], [0, 0, 1]);                 // 앞 겉면의 z
  const zb = (f, x, y) => -far(f, [x, y, 0], [0, 0, -1]);               // 뒤 겉면의 z
  const slope = (f, x, y, z) => { const D = 0.01, n = [f(x + D, y, z) - f(x - D, y, z), f(x, y + D, z) - f(x, y - D, z), f(x, y, z + D) - f(x, y, z - D)], L = Math.hypot(...n) || 1; return n.map((v) => v / L); };
  function stick(K, f, mat, x, y, sx, sy, sz, back, lift, geo) {
    const z = back ? zb(f, x, y) : zf(f, x, y), m = K.add(geo || K.SPH, mat, x, y, z, sx, sy, sz), n = m.position.clone().fromArray(slope(f, x, y, z));
    m.quaternion.setFromUnitVectors(n.clone().set(0, 0, 1), n);
    if (lift) m.position.addScaledVector(n, lift * m.scale.x / sx);
    return m;
  }
  function around(K, name, f, c, y, a0, a1, n, thick, out, wave) {
    return K.tube(name, Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + (a1 - a0) * i / n, yy = y + (wave ? wave(a) : 0), s = Math.sin(a), q = Math.cos(a), t = far(f, [c[0], yy, c[2]], [s, 0, q]) + (out || 0);
      return [c[0] + s * t, yy, c[2] + q * t, i && i < n ? thick : thick * 0.6];
    }), n * 3, 8);
  }
  const lock = (K, id) => K.tube(id + '_lock', [[0, 0.03, -0.05, 0.05], [0, -0.13, 0.05, 0.105], [0, -0.31, 0.07, 0.08], [0, -0.46, 0.01, 0.026]], 6, 7);
  function hang(K, geo, mat, f, c, a, y, w, h, roll, lean) {
    const s = Math.sin(a), q = Math.cos(a), t = far(f, [c[0], y, c[2]], [s, 0, q]), n = slope(f, c[0] + s * t, y, c[2] + q * t), i = t - 0.02;
    const m = K.add(geo, mat, c[0] + s * i, y, c[2] + q * i, w, h, Math.min(w, h) * 0.8, true);
    m.rotation.set(-Math.atan2(Math.max(n[1], 0), Math.hypot(n[0], n[2])) + (lean || 0), a, roll || 0, 'YXZ');
    return m;
  }
  const fin = (K, id) => K.blob(id + '_fin', (x, y, z) => { const a = Math.atan2(x, y), q = Math.max(Math.cos(a), 0); return (0.66 + 0.34 * Math.sqrt(q)) * (1 + 0.065 * Math.cos(8 * a) * q * (1 - z * z)); }, 26, 26);
  function crease(g, D, f, c, y, color, w) {
    g.strokeStyle = color; g.lineWidth = w; g.beginPath();
    for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + 0.001 + i / 60 * (D.TAU - 0.002), s = Math.sin(a), q = Math.cos(a), t = far(f, [0, y, 0], [s, 0, q]), e = D.px(s * t - c[0], y - c[1], q * t - c[2]); if (i) g.lineTo(e[0], e[1]); else g.moveTo(e[0], e[1]); }
    g.stroke();
  }
  function lips(K, f, y, s, color) {
    const z = zf(f, 0, y), n = slope(f, 0, y, z), o = K.group(0, y, z); o.rotation.x = -Math.atan2(n[1], n[2]);
    K.add(K.MOUTH, color ? K.dye('flat', color) : K.LIP, 0, s * 0.7, 0.014, s, s, s, false, o); K.add(K.SPH, K.TONGUE, 0, -s * 0.38, 0.016, s * 0.5, s * 0.4, 0.004, false, o);
  }
  const nub = (K, id) => K.blob(id + '_nub', () => 1, 14, 10);            // 발가락·장식에 쓰는 가벼운 공
  const pair = (K, name, pts, mat, k, seg, side) => K.add(K.tube(name, pts, seg || 16, side || 9), mat, 0, 0, 0, k, 1, 1, true);
  const blush = (K, f, x, y, w, color) => both((k) => stick(K, f, K.dye('flat', color || '#f79fb0'), k * x, y, w, w * 0.64, 0.012));
  const glow = (g, D, f, c, x, y, size, rgb, a) => both((k) => D.blush(g, k * x - c[0], y - c[1], zf(f, x, y) - c[2], size, rgb || '255,100,130', a || 0.7));

  const SNOW1 = E(0, -0.39, 0, 0.85, 0.61, 0.82), SNOW2 = E(0, 0.49, 0.02, 0.61, 0.54, 0.54);
  const SEAL = U(0.3, E(0, 0.2, 0.2, 0.68, 0.65, 0.63), E(0, -0.47, -0.06, 0.88, 0.53, 0.82), E(0, -0.68, -0.74, 0.34, 0.27, 0.32)), SEAL_C = [0, -0.22, 0];
  const DEER = U(0.18, E(0, 0.32, 0, 0.62, 0.55, 0.55), E(0, 0.12, 0.2, 0.55, 0.38, 0.46)), DEER_C = [0, 0.24, 0.06], DEER_B = E(0, -0.52, -0.08, 0.7, 0.48, 0.68);
  const WAL = U(0.07, E(0, 0.36, 0.1, 0.61, 0.57, 0.56), E(0, 0.0, 0.0, 0.76, 0.25, 0.68), E(0, -0.23, -0.04, 0.88, 0.27, 0.78), E(0, -0.52, -0.04, 0.97, 0.49, 0.87)), WAL_C = [0, -0.1, 0];
  const MAM = U(0.2, E(0, 0.28, 0.2, 0.6, 0.6, 0.54), E(0, 0.68, 0.06, 0.42, 0.36, 0.4), E(0, -0.14, -0.22, 0.84, 0.62, 0.76)), MAM_C = [0, 0.05, 0];
  const YETI = U(0.2, E(0, 0.42, -0.02, 0.57, 0.55, 0.53), E(-0.4, 0.0, -0.05, 0.52, 0.46, 0.56), E(0.4, 0.0, -0.05, 0.52, 0.46, 0.56));
  const hemmed = (f, y0, n, d, cx, cz) => (x, y, z) => { const i = f(x, y, z), j = y0 + d * Math.cos(n * Math.atan2(x - (cx || 0), z - (cz || 0))) - y, k = 0.09, h = Math.max(k - Math.abs(i - j), 0) / k; return Math.max(i, j) + h * h * k / 4; };
  const MITT = U(0.3, E(0, 0.3, 0, 0.68, 0.72, 0.57), E(0, -0.28, 0, 0.7, 0.52, 0.62));

  P.addDolls(2, [
    {
      type: { id: 'snowman', name: '눈뭉치', icon: '⛄', r: 3.6, weight: 0.30, pick: 3, trait: 'calm', trick: '눈보라', as: 'spin', color: '#eaf3ff', belly: '#ffffff', line: '어제보다 3cm 작아졌어', badge: '#8fc4f2' },
      parts: [{ name: '나뭇가지 팔', a: [0.76, -0.18, 0.1], b: [1.26, 0.12, 0.14], rad: 0.11, k: 1.1, twin: true }, { name: '모자 방울', a: [0.16, 1.06, -0.05], b: [0.225, 1.3, -0.07], rad: 0.15, k: 0.9 }],
      skin: { eye: '#3f6fb0', body: '#eaf3ff', belly: '#ffffff', felt: true, seam: false, brow: false, rim: '#8fa6cc', bare: true, thread: 'rgba(90,120,180,', label: [0.7, -0.62, -0.42] }, hair: [15000, 0.034, 0.008],
      rig: { arm: [0.76, -0.18, 0.1], lift: 0.8 },
      paint(g, D) {
        for (let i = 0; i < 300; i++) {                                   // 은은한 눈 반짝임
          g.fillStyle = i % 4 ? 'rgba(255,255,255,.95)' : 'rgba(150,195,250,.5)';
          g.beginPath(); g.arc(D.rnd() * D.W, D.rnd() * D.H, (0.5 + D.rnd() * 0.8) * D.PXD, 0, D.TAU); g.fill();
        }
        const q = D.px(-0.22, -0.06, -0.97), s = 17 * D.PXD;
        g.save(); g.translate(q[0], q[1]); g.rotate(0.1); g.scale(1, 1.32);
        g.fillStyle = '#9ccbf6'; g.beginPath(); g.arc(0, 0, s, 0, D.TAU); g.fill();
        g.setLineDash([4.5, 3.5]); g.lineWidth = 1.6; g.strokeStyle = '#4f86cc'; g.beginPath(); g.arc(0, 0, s * 0.9, 0, D.TAU); g.stroke(); g.setLineDash([]);
        g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.lineCap = 'round';
        for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.66); g.moveTo(-s * 0.2, -s * 0.58); g.lineTo(0, -s * 0.36); g.lineTo(s * 0.2, -s * 0.58); g.stroke(); }
        g.restore();
      },
      build(K) {
        const low = SNOW1, head = SNOW2, snow = K.body();
        K.add(K.HI, snow, 0, -0.39, 0, 0.85, 0.61, 0.82, true).userData.hairy = false;
        const h = K.add(K.HI, snow, 0, 0.49, 0.02, 0.61, 0.54, 0.54, true); h.rotation.x = -Math.PI / 2; h.userData.hairy = false;
        const orange = K.dye('felt', '#ff8a2b'), coal = K.dye('gloss', '#39415e'), twig = K.dye('felt', '#96654a'), dot = K.dye('flat', '#aab6dc'), cream = K.part('#f2f6ff');
        const knit = K.weave('snowman_knit', (g, w, h) => {
          g.fillStyle = '#ef4f67'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#fff6f2'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h);
          g.strokeStyle = 'rgba(120,20,50,.25)'; g.lineWidth = 2;
          for (let y = 4; y < h; y += 9) for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 5); g.lineTo(x + 8, y); g.stroke(); }
        });
        const b = nub(K, 'snowman');
        K.eyes(0.235, 0.53, zf(head, 0.235, 0.53) - 0.012, 0.112);
        const nz = zf(head, 0, 0.47);
        K.add(K.HORN, orange, 0, 0.475, nz + 0.12, 0.082, 0.3, 0.082, true).rotation.x = Math.PI / 2 + 0.05;
        both((k) => K.add(b, K.dye('felt', '#d9661a'), k * 0.03, 0.525 - (k > 0 ? 0.012 : 0), nz + (k > 0 ? 0.13 : 0.06), 0.032, 0.007, 0.008));
        K.mouth(0.355, zf(head, 0, 0.32) + 0.006, 0.075);
        blush(K, head, 0.41, 0.41, 0.085);
        const neck = U(0.02, low, head);
        K.add(around(K, 'snowman_scarf', neck, [0, 0, 0], 0.125, 0, K.TAU, 20, 0.1, 0.012, (a) => -0.035 * Math.cos(a)), knit, 0, 0, 0, 1, 1, 1, true);
        const tail = K.blob('snowman_tail', K.boxy(5), 24, 16);
        K.add(K.SPH, knit, 0.3, 0.06, 0.53, 0.115, 0.12, 0.095, true);
        for (const [x, y, t, h] of [[0.24, -0.13, -0.12, 0.17], [0.43, -0.1, 0.3, 0.15]]) {
          const o = K.group(x, y, zf(low, x, y) + 0.03); o.rotation.set(-0.42, x * 0.7, t);
          K.add(tail, knit, 0, 0, 0, 0.095, h, 0.034, true, o);
          for (const j of [-1.5, -0.5, 0.5, 1.5]) K.add(b, cream, j * 0.047, -h - 0.035, 0, 0.022, 0.06, 0.022, false, o);
        }
        for (const y of [-0.27, -0.5, -0.72]) {
          stick(K, low, coal, -0.06, y, 0.08, 0.08, 0.035);
          for (const j of [-1, 1]) stick(K, low, dot, -0.06 + j * 0.025, y, 0.012, 0.012, 0.006, false, 0.034);
        }
        const hat = K.group(0.1, 0.87, -0.02); hat.rotation.set(-0.12, 0, -0.28);
        K.add(K.turn('snowman_hat', [[0.38, -0.02], [0.41, 0.08], [0.385, 0.2], [0.27, 0.32], [0.1, 0.37], [0, 0.375]], 30, 12), knit, 0, 0, 0, 1, 1, 1, true, hat);
        K.add(K.blob('snowman_brim', (x, y, z) => K.boxy(3)(x, y, z) * (1 + 0.035 * Math.cos(22 * Math.atan2(x, z)) * (1 - y * y)), 88, 12), cream, 0, 0.02, 0, 0.43, 0.095, 0.42, true, hat);
        K.add(K.SPH, cream, 0, 0.45, 0, 0.13, 0.125, 0.13, true, hat).userData.hairy = true;
        both((k) => {
          K.tag('arm' + k);
          pair(K, 'snowman_arm', [[0.66, -0.24, 0.08, 0.078], [0.98, -0.06, 0.12, 0.064], [1.25, 0.13, 0.14, 0.052]], twig, k);
          pair(K, 'snowman_f1', [[1.03, -0.03, 0.12, 0.05], [1.07, 0.22, 0.14, 0.042]], twig, k, 6);
          pair(K, 'snowman_f2', [[1.08, 0.0, 0.12, 0.048], [1.31, -0.03, 0.16, 0.04]], twig, k, 6);
          K.tag('');
        });
      },
    },
    {
      type: { id: 'seal', name: '모찌물범', icon: '🦭', r: 3.6, weight: 0.32, pick: 3, trait: 'shy', trick: '배밀이', as: 'waddle', color: '#f1f5ff', belly: '#ffffff', line: '멈추는 법을 못 배웠어요', badge: '#7fc9e8' },
      parts: [{ name: '앞지느러미', a: [0.72, -0.78, 0.25], b: [1.08, -0.86, 0.41], rad: 0.13, k: 0.8, twin: true }, { name: '꼬리지느러미', a: [0, -0.6, -0.86], b: [0, -0.32, -1.1], rad: 0.22, k: 1.1 }],
      skin: { eye: '#3d5a96', body: '#f3f6ff', belly: '#ffffff', fluff: 0.35, seam: false, brow: false, rim: '#5a6388', bare: true, thread: 'rgba(90,100,150,', label: [0.8, -0.62, -0.36] }, hair: [1500, 0.032, 0.008],
      rig: { arm: [0.7, -0.72, 0.24], lift: 0.8 },
      paint(g, D) {
        patch(g, D, '#a9b8dc', [[0.3, 0.8, -0.52, 0.1, 0.08], [-0.34, 0.66, -0.66, 0.15, 0.11, 0.5], [0.08, 0.44, -0.9, 0.1, 0.085], [0.52, 0.42, -0.74, 0.08, 0.07], [-0.66, 0.3, -0.68, 0.075, 0.065], [0.3, 0.12, -0.95, 0.13, 0.095, -0.4], [-0.3, 0.16, -0.94, 0.08, 0.07], [0.72, 0.1, -0.68, 0.06, 0.05]]);
        glow(g, D, SEAL, SEAL_C, 0.47, -0.05, 0.19, '255,120,150', 0.75);
      },
      build(K) {
        const f = SEAL, b = nub(K, 'seal');
        form(K, 'seal_body', f, SEAL_C, K.body(), 48, 34).userData.head = true;
        const white = K.part('#ffffff'), flip = K.part('#cfdaf3'), deep = K.part('#b3c1e2'), dot = K.dye('gloss', '#7d86ad');
        K.eyes(0.3, 0.13, zf(f, 0.3, 0.13) - 0.018, 0.155);
        const mz = zf(f, 0.12, -0.11);
        both((k) => {
          K.add(K.SPH, white, k * 0.13, -0.11, mz - 0.005, 0.17, 0.125, 0.11, true);
          for (const d of [[-0.01, 0.03], [0.06, 0.0], [0.01, -0.05]]) K.add(b, dot, k * (0.13 + d[0]), -0.11 + d[1], mz - 0.005 + 0.11 * Math.sqrt(1 - Math.pow(d[0] / 0.17, 2) - Math.pow(d[1] / 0.125, 2)), 0.017, 0.017, 0.012);
          for (const d of [0.025, -0.045]) pair(K, 'seal_wh' + (d > 0 ? 1 : 2), [[0.26, -0.1 + d, mz + 0.05, 0.008], [0.45, -0.085 + d * 1.8, mz + 0.03, 0.006]], dot, k, 5, 5);
          stick(K, f, deep, k * 0.27, 0.4, 0.062, 0.04, 0.02);                      // 눈 위 점
          K.tag('arm' + k);
          const a = K.group(k * 0.74, -0.8, 0.26); a.rotation.set(0.12, k > 0 ? -0.42 : Math.PI + 0.42, 0); a.rotateZ(-0.16);
          K.add(fin(K, 'seal'), flip, 0.14, 0, 0, 0.24, 0.36, 0.1, true, a).rotation.set(Math.PI / 2, 0, -Math.PI / 2, 'XYZ');
          K.tag('');
          const t = K.group(k * 0.1, -0.56, -0.95); t.rotation.set(-0.62, 0, -k * 0.62);
          K.add(fin(K, 'seal'), flip, 0, 0.14, 0, 0.26, 0.33, 0.09, true, t);
        });
        stick(K, f, K.dye('gloss', '#4a4466'), 0, -0.015, 0.085, 0.058, 0.06, false, 0.045);
        K.mouth(-0.2, zf(f, 0, -0.22) + 0.016, 0.085);
      },
    },
    {
      type: { id: 'reindeer', name: '방울사슴', icon: '🦌', r: 4.0, weight: 0.40, pick: 2, trait: 'active', trick: '썰매 비행', as: 'chick', color: '#c98a5c', belly: '#fff0dc', line: '코에 헤드라이트 달았어!', badge: '#bfe8cf' },
      parts: [{ name: '뿔', a: [0.26, 0.76, 0], b: [0.66, 1.42, 0], rad: 0.13, k: 1.2, twin: true }, { name: '귀', a: [0.56, 0.5, -0.05], b: [1.03, 0.58, 0.01], rad: 0.13, k: 0.95, twin: true }],
      skin: { eye: '#7a4a26', body: '#c98656', belly: '#fff0dc', fluff: 0.45, brow: false, seam: false, rim: '#5d3526', bare: true, thread: 'rgba(110,60,30,', label: [0.68, -0.6, -0.36] }, hair: [720, 0.04, 0.01],
      rig: { arm: [0.32, -0.45, 0.46], lift: 0.8 },
      paint(g, D) {
        glow(g, D, DEER, DEER_C, 0.47, 0.19, 0.2, '255,90,100', 0.65);
        g.fillStyle = '#fff3e0';
        for (const [x, y, s] of [[-0.34, 0.5, 0.075], [0.3, 0.46, 0.09], [-0.02, 0.62, 0.06], [-0.1, 0.24, 0.085], [0.56, 0.16, 0.065], [-0.58, 0.2, 0.07], [0.24, 0.08, 0.055], [-0.36, -0.08, 0.06], [0.02, 0.88, 0.05]]) {
          const q = D.px(x, y, -Math.sqrt(1 - x * x - y * y)), sn = Math.max(Math.sin(q[1] / D.H * Math.PI), 0.35);
          g.beginPath(); g.ellipse(q[0], q[1], D.sizePx(s) / sn, D.sizePx(s), 0, 0, D.TAU); g.fill();
        }
      },
      build(K) {
        const fur = K.part(K.S.body), cream = K.part(K.S.belly), dark = K.part('#6d4330'), horn = K.dye('felt', '#f3d6a2'), pink = K.part('#ffb3b8'), b = nub(K, 'reindeer');
        form(K, 'reindeer_head', DEER, DEER_C, K.body(), 44, 30).userData.head = true;
        K.add(K.HI, fur, 0, -0.52, -0.08, 0.7, 0.48, 0.68, true).userData.head = true;
        for (const [x, y, w] of [[-0.24, -0.3, 0.062], [0.27, -0.33, 0.066], [-0.44, -0.46, 0.055], [0.47, -0.52, 0.06], [-0.27, -0.6, 0.066], [0.29, -0.66, 0.05]]) stick(K, DEER_B, K.dye('fur', '#fff3e0'), x, y, w, w * 1.05, 0.012, true);
        const snout = U(0.16, E(0, 0.1, 0.45, 0.35, 0.27, 0.32), E(0, 0.06, 0.68, 0.27, 0.205, 0.25));
        form(K, 'reindeer_snout', snout, [0, 0.08, 0.52], cream, 30, 20).userData.hairy = false;
        K.add(K.SPH, K.dye('gloss', '#ff2f45'), 0, 0.185, 0.89, 0.15, 0.125, 0.12, true);
        K.mouth(-0.02, zf(snout, 0, -0.04) + 0.012, 0.085);
        K.eyes(0.33, 0.38, zf(DEER, 0.33, 0.38) - 0.014, 0.122);
        K.add(K.blob('reindeer_bib', (x, y, z) => { const t = Math.atan2(x, -y); return 1 + 0.12 * Math.cos(8 * t) * Math.max(-y + 0.3, 0) * (1 - z * z); }, 26, 26), cream, 0, -0.36, 0.42, 0.33, 0.3, 0.24, true).rotation.x = -0.35;
        const neck = U(0.05, DEER, DEER_B);
        K.add(around(K, 'reindeer_collar', neck, [0, 0, -0.03], -0.185, 0, K.TAU, 20, 0.06, 0.012), K.dye('gloss', '#e0384e'), 0, 0, 0, 1, 1, 1, true);
        const bz = zf(neck, 0, -0.2) + 0.1;
        K.add(K.SPH, K.dye('gloss', '#ffc233'), 0, -0.31, bz, 0.125, 0.12, 0.115, true);
        K.add(b, K.dye('gloss', '#8a5a10'), 0, -0.355, bz + 0.102, 0.07, 0.014, 0.02); K.add(b, K.dye('gloss', '#8a5a10'), 0, -0.39, bz + 0.088, 0.025, 0.025, 0.02);
        const leaf = K.blob('reindeer_ear', (x) => 0.86 + 0.3 * Math.pow(Math.max(x, 0), 5), 22, 14);
        both((k) => {
          pair(K, 'reindeer_h0', [[0.22, 0.72, 0, 0.105], [0.42, 1.04, -0.03, 0.09], [0.58, 1.24, -0.02, 0.083], [0.64, 1.46, 0, 0.075]], horn, k);
          pair(K, 'reindeer_h1', [[0.4, 1.01, -0.02, 0.075], [0.32, 1.18, 0.04, 0.07], [0.3, 1.32, 0.06, 0.064]], horn, k, 8);
          pair(K, 'reindeer_h2', [[0.55, 1.2, -0.02, 0.07], [0.74, 1.22, 0, 0.068], [0.88, 1.33, 0.01, 0.064]], horn, k, 8);
          const ear = K.add(leaf, fur, k * 0.78, 0.53, -0.05, k * 0.31, 0.18, 0.1, true); ear.rotation.set(0, -k * 0.25, k * 0.16);
          K.add(leaf, pink, k * 0.79, 0.53, 0.015, k * 0.22, 0.105, 0.06).rotation.set(0, -k * 0.25, k * 0.16);
          K.tag('arm' + k);
          K.add(K.SPH, fur, k * 0.25, -0.64, 0.53, 0.15, 0.27, 0.16, true).rotation.x = -0.18;
          K.add(K.SPH, dark, k * 0.25, -0.875, 0.6, 0.15, 0.12, 0.17, true);
          K.tag('');
          K.add(K.HI, fur, k * 0.6, -0.76, 0.18, 0.24, 0.235, 0.38, true).rotation.y = k * 0.3;
          const hf = K.add(K.SPH, dark, k * 0.72, -0.82, 0.53, 0.175, 0.175, 0.11, true); hf.rotation.y = k * 0.3;
          K.add(K.SPH, K.part('#a8735a'), k * 0.755, -0.83, 0.63, 0.085, 0.085, 0.025).rotation.y = k * 0.3;
          K.add(b, fur, k * 0.085, 0.9, 0.2, 0.075, 0.13, 0.075, true).rotation.set(0.5, 0, k * 0.5);                // 이마 털
        });
        K.add(b, fur, 0, 0.93, 0.2, 0.08, 0.15, 0.08, true).rotation.x = 0.5;
        const t = K.group(0, -0.5, -0.76); t.rotation.x = -0.75;
        const tl = K.blob('reindeer_tail', (x, y) => 0.88 + 0.3 * Math.pow(Math.max(y, 0), 5), 20, 14);
        K.add(tl, cream, 0, 0.05, -0.02, 0.17, 0.23, 0.11, true, t); K.add(tl, fur, 0, 0.05, 0.05, 0.12, 0.2, 0.08, true, t);
      },
    },
    {
      type: { id: 'walrus', name: '바다코', icon: '🦷', r: 4.3, weight: 0.50, pick: 2, trait: 'calm', trick: '벌러덩', as: 'roll', color: '#8b9ad0', belly: '#ffe9d6', line: '양치만 삼십 분 걸려', badge: '#ffe3b0' },
      parts: [{ name: '긴 엄니', a: [0.19, -0.04, 0.64], b: [0.27, -0.64, 0.74], rad: 0.11, k: 1.0, twin: true }, { name: '꼬리지느러미', a: [0, -0.82, -0.78], b: [0, -0.86, -1.14], rad: 0.2, k: 1.05 }],
      skin: { eye: '#4a62b8', body: '#8797cf', belly: '#ffe9d6', fluff: 0.25, seam: false, brow: false, rim: '#434f86', bare: true, thread: 'rgba(50,60,120,', label: [0.84, -0.6, -0.42] }, hair: [800, 0.028, 0.007],
      rig: { arm: [0.72, -0.34, 0.45], lift: 0.8 },
      paint(g, D) {
        for (const y of [0.155, -0.115, -0.37]) for (const w of [9, 5, 2]) crease(g, D, WAL, WAL_C, y, 'rgba(50,30,70,.11)', w);
        glow(g, D, WAL, WAL_C, 0.45, 0.27, 0.17, '255,110,140', 0.75);
      },
      build(K) {
        const f = WAL, b = nub(K, 'walrus');
        form(K, 'walrus_body', f, WAL_C, K.body(), 48, 46).userData.head = true;       // 목의 겹주름이 몸 모양에 들어 있다
        const pad = K.part('#ffe6d2'), flip = K.part('#6979b6'), deep = K.part('#55649f'), dot = K.dye('gloss', '#a5716a'), tusk = K.dye('jelly', '#fff6e2');
        K.eyes(0.27, 0.53, zf(f, 0.27, 0.53) - 0.014, 0.098);
        both((k) => stick(K, f, deep, k * 0.28, 0.72, 0.085, 0.036, 0.035).rotation.z -= k * 0.25);
        const mz = zf(f, 0.18, 0.16);
        both((k) => {
          K.add(K.HI, pad, k * 0.2, 0.15, mz - 0.01, 0.275, 0.215, 0.19, true);
          for (const d of [[-0.08, 0.04], [0.03, 0.07], [0.13, 0.03], [-0.02, -0.045], [0.09, -0.06]]) {
            const u = d[0] / 0.275, v = d[1] / 0.215;
            K.add(b, dot, k * (0.2 + d[0]), 0.15 + d[1], mz - 0.01 + 0.19 * Math.sqrt(1 - u * u - v * v), 0.021, 0.021, 0.015);
          }
          for (const j of [-1, 0, 1]) pair(K, 'walrus_wh' + j, [[0.42, 0.13 + j * 0.055, mz + 0.06, 0.013], [0.6, 0.11 + j * 0.1, mz + 0.05, 0.009]], pad, k, 5, 5);
          pair(K, 'walrus_tusk', [[0.18, 0.02, mz, 0.1], [0.23, -0.28, mz + 0.13, 0.105], [0.27, -0.55, mz + 0.16, 0.085], [0.27, -0.7, mz + 0.12, 0.05]], tusk, k, 14, 12);
          K.tag('arm' + k);
          const a = K.group(k * 0.66, -0.4, zf(f, k * 0.66, -0.4) + 0.02); a.rotation.set(-0.12, k * 0.62, -k * 0.5);
          K.add(fin(K, 'walrus'), flip, 0, -0.17, 0, 0.25, 0.4, 0.11, true, a).rotation.z = Math.PI;
          K.tag('');
          const t = K.group(k * 0.13, -0.86, -0.78); t.rotation.y = Math.PI - k * 0.42;
          K.add(fin(K, 'walrus'), flip, 0, 0, 0.14, 0.28, 0.42, 0.12, true, t).rotation.x = Math.PI / 2;
        });
        stick(K, f, K.dye('gloss', '#3f3f63'), 0, 0.32, 0.115, 0.075, 0.08, false, 0.05);
        K.add(b, K.LIP, 0, -0.06, zf(f, 0, -0.04) + 0.06, 0.1, 0.09, 0.05);
        K.add(b, K.TONGUE, 0, -0.09, zf(f, 0, -0.04) + 0.09, 0.06, 0.045, 0.03);
        const L = lock(K, 'walrus');
        for (const [r, h] of [[-0.95, 0.42], [-0.25, 0.55], [0.5, 0.46]]) K.add(L, deep, 0, 0.92, 0.1, 0.72, h, 0.72, true).rotation.set(0.3, 0, Math.PI + r);
      },
    },
    {
      type: { id: 'yeti', name: '꼬마설인', icon: '❄️', r: 4.5, weight: 0.55, pick: 1, trait: 'shy', trick: '눈 밟기', as: 'waddle', color: '#eef5ff', belly: '#9fdcf5', line: '사진은 흐리게 찍어 주세요', badge: '#9db8f0' },
      parts: [{ name: '뿔', a: [0.42, 0.8, 0], b: [0.66, 1.11, 0], rad: 0.12, k: 1.0, twin: true }],
      skin: { eye: '#2f6fb0', body: '#eaf2ff', belly: '#9fdcf5', fluff: 0.95, seam: false, brow: false, rim: '#3f7aa8', bare: true, thread: 'rgba(80,120,180,', label: [0.6, -0.7, -0.5] }, hair: [700, 0.075, 0.013],
      rig: { arm: [0.74, -0.02, 0.05], lift: 0.9 },
      build(K) {
        const fur = K.part(K.S.body), brow = K.part('#f2f7ff'), skin = K.dye('felt', K.S.belly), deep = K.dye('felt', '#6fb9de'), horn = K.dye('felt', '#a898ea'), groove = K.dye('felt', '#8270cc'), tooth = K.dye('gloss', '#ffffff');
        const f = YETI, b = nub(K, 'yeti');
        K.add(K.blob('yeti_belly', () => 1, 32, 20), fur, 0, -0.42, 0, 0.76, 0.57, 0.7, true);
        form(K, 'yeti_cape', hemmed(f, -0.2, 12, 0.075), [0, 0.12, 0], fur, 60, 28).userData.head = true;
        const face = U(0.14, E(-0.18, 0.31, 0.42, 0.29, 0.26, 0.25), E(0.18, 0.31, 0.42, 0.29, 0.26, 0.25), E(0, 0.13, 0.44, 0.4, 0.26, 0.27));
        form(K, 'yeti_face', face, [0, 0.21, 0.42], skin, 34, 22);
        form(K, 'yeti_fringe', hemmed(E(0, 0.62, 0.2, 0.5, 0.25, 0.43), 0.575, 16, 0.04, 0, -0.1), [0, 0.68, 0.2], fur, 48, 14);
        form(K, 'yeti_beard', hemmed(E(0, -0.15, 0.36, 0.44, 0.21, 0.33), -0.27, 14, 0.05, 0, -0.1), [0, -0.16, 0.36], fur, 42, 14);
        K.eyes(0.215, 0.29, zf(face, 0.215, 0.29) - 0.014, 0.12);
        stick(K, face, deep, 0, 0.19, 0.075, 0.05, 0.05);
        lips(K, face, 0.045, 0.112);
        K.add(K.HORN, tooth, 0.064, 0.075, zf(face, 0.066, 0.075) + 0.018, 0.036, 0.085, 0.018).rotation.x = Math.PI;
        blush(K, face, 0.36, 0.14, 0.08);
        K.add(b, fur, 0, -0.6, -0.72, 0.17, 0.17, 0.16, true);                                       // 몽실한 꼬리
        const sleeve = hemmed(E(0, 0, 0, 0.27, 0.54, 0.3), -0.36, 7, 0.05);
        both((k) => {
          K.add(b, brow, k * 0.21, 0.495, zf(face, 0.2, 0.44) + 0.015, 0.15, 0.062, 0.085, true).rotation.z = -k * 0.2;                  // 털 눈썹
          pair(K, 'yeti_horn', [[0.36, 0.76, 0.0, 0.17], [0.49, 0.93, 0.0, 0.145], [0.61, 1.03, 0.0, 0.108], [0.67, 1.14, 0.0, 0.07]], horn, k, 12, 12);
          for (const [x, y, w] of [[0.475, 0.915, 0.15], [0.565, 1.0, 0.124]]) K.add(K.RING, groove, k * x, y, 0, w, w, w).rotation.set(Math.PI / 2, -k * 0.68, 0, 'ZXY');
          K.tag('arm' + k);
          const a = form(K, 'yeti_arm', sleeve, [0, 0, 0], fur, 28, 18); a.position.set(k * 0.83, -0.34, 0.16).multiplyScalar(a.scale.x); a.rotation.set(-0.2, 0, k * 0.1);
          K.add(K.SPH, skin, k * 0.88, -0.83, 0.33, 0.23, 0.17, 0.24, true);
          for (const j of [-1, 0, 1]) K.add(b, skin, k * 0.88 + j * 0.125, -0.9, 0.52, 0.08, 0.092, 0.09, true);
          K.tag('');
          K.add(K.SPH, skin, k * 0.33, -0.87, 0.52, 0.25, 0.13, 0.28, true);
          for (const j of [-1, 0, 1]) K.add(b, skin, k * 0.33 + j * 0.135, -0.89, 0.76, 0.08, 0.084, 0.075, true);
        });
      },
    },
    {
      type: { id: 'tree', name: '꼬마트리', icon: '🎄', r: 3.9, weight: 0.34, pick: 2, trait: 'calm', trick: '회전 트리', as: 'spin', color: '#43b581', belly: '#ffffff', line: '난 12월에만 일해', badge: '#ffd3d8' },
      parts: [{ name: '리본', a: [0, 0.96, 0], b: [0, 1.13, 0], rad: 0.2, k: 1.1 }, { name: '나뭇잎 팔', a: [0.7, -0.25, 0.25], b: [1.09, -0.14, 0.4], rad: 0.12, k: 0.9, twin: true }],
      skin: { eye: '#2f7a5a', body: '#3fb37e', belly: '#ffffff', felt: true, seam: false, brow: false, rim: '#1f6a4c', bare: true, thread: 'rgba(20,90,60,', label: [0.62, -0.5, -0.66] }, hair: null,
      rig: { arm: [0.7, -0.24, 0.2], lift: 1.0 },
      build(K) {
        const green = ['#38aa76', K.S.body, '#5cc592'].map((c) => K.dye('felt', c)), snow = K.dye('felt', '#f1f7ff'), trunk = K.dye('felt', '#a9744f'), red = K.dye('satin', '#f03e58'), gold = K.dye('satin', '#ffc63d'), b = nub(K, 'tree');
        const T = [[-0.74, -0.06, 0.95, 0.56, 12], [-0.32, 0.5, 0.82, 0.34, 10], [0.36, 1.05, 0.55, 0.05, 8]];
        const wav = (a, n) => -Math.cos(n * a);
        const tier = ([y0, y1, a0, a1, n]) => (x, y, z) => {
          const a = Math.atan2(x, z), u = Math.min(Math.max((y - y0) / (y1 - y0), 0), 1), rr = (a0 + (a1 - a0) * u + (y0 > 0 ? 0.05 : 0.1) * Math.sin(u * Math.PI)) * (1 + 0.045 * wav(a, n) * (1 - u));
          const p = (Math.hypot(x, z) - rr) * 0.85, q = y - y1, s = y0 - 0.035 * wav(a, n) - y, k = 0.12;
          const m = (i, j) => { const h = Math.max(k - Math.abs(i - j), 0) / k; return Math.max(i, j) + h * h * k / 4; };
          return m(m(p, q), s);
        };
        const F = T.map(tier), all = (x, y, z) => Math.min(F[0](x, y, z), F[1](x, y, z), F[2](x, y, z));
        T.forEach((t, i) => {
          form(K, 'tree_t' + i, F[i], [0, t[0] + (t[1] - t[0]) * 0.36, 0], green[i], 48, 24);
          const [y0, , a0, , n] = t;
          K.add(K.tube('tree_snow' + i, Array.from({ length: n * 4 + 1 }, (_, j) => { const a = j / (n * 4) * K.TAU, r = a0 * (1 + 0.045 * wav(a, n)) + 0.005; return [Math.sin(a) * r, y0 + 0.03 - 0.035 * wav(a, n), Math.cos(a) * r, 0.066 + 0.02 * wav(a, n)]; }), n * 6, 8), snow, 0, 0, 0, 1, 1, 1, true);
        });
        K.eyes(0.24, 0.065, zf(F[1], 0.24, 0.065) - 0.008, 0.126);
        lips(K, F[1], -0.1, 0.092);
        blush(K, F[1], 0.41, -0.07, 0.085);
        const cols = [K.dye('jelly', '#ff3f5c'), K.dye('jelly', '#ffbf2e'), K.dye('jelly', '#3fb0f2'), K.dye('jelly', '#ff86bd')];
        [[0.16, 0.7, 0], [-2.2, 0.62, 1], [2.2, 0.66, 3], [-1.35, 0.6, 2], [1.4, 0.02, 2], [-1.35, 0.06, 1], [2.75, 0.08, 0], [-2.2, 0.02, 3], [0.32, -0.55, 3], [-0.42, -0.53, 1], [1.2, -0.55, 0], [-1.25, -0.52, 2], [2.1, -0.52, 1], [-2.75, -0.5, 0], [2.95, -0.55, 2]].forEach(([a, y, c]) => {
          const t = far(all, [0, y, 0], [Math.sin(a), 0, Math.cos(a)]) + 0.03;
          K.add(b, cols[c], Math.sin(a) * t, y, Math.cos(a) * t, 0.085, 0.085, 0.085, true);
          K.add(K.SPH, gold, Math.sin(a) * (t - 0.02), y + 0.085, Math.cos(a) * (t - 0.02), 0.03, 0.022, 0.03);
        });
        K.add(around(K, 'tree_garland', F[0], [0, 0, 0], -0.4, 0, K.TAU, 25, 0.028, 0.012, (a) => 0.055 * Math.cos(6 * a)), gold, 0, 0, 0, 1, 1, 1, true);
        K.add(around(K, 'tree_garland2', F[1], [0, 0, 0], 0.2, 1.05, K.TAU - 1.05, 20, 0.026, 0.012, (a) => 0.05 * Math.cos(6 * a)), gold, 0, 0, 0, 1, 1, 1, true);
        K.bow(red, 0, 1.1, 0.06, 0.22); K.bow(red, 0, 1.1, -0.06, 0.2);
        K.add(K.HI, trunk, 0, -0.76, 0, 0.4, 0.21, 0.4, true);
        const leaf = K.blob('tree_leaf', (x) => 0.86 + 0.3 * Math.pow(Math.max(x, 0), 5), 22, 14);
        both((k) => {
          K.add(K.SPH, trunk, k * 0.27, -0.88, 0.38, 0.22, 0.125, 0.28, true);
          K.tag('arm' + k);
          const a = K.add(leaf, green[2], k * 0.88, -0.2, 0.32, k * 0.3, 0.145, 0.085, true); a.rotation.set(0, -k * 0.35, k * 0.28);
          K.add(b, green[0], k * 0.89, -0.2, 0.398, 0.2, 0.012, 0.016).rotation.set(0, -k * 0.35, k * 0.28);
          K.tag('');
        });
      },
    },
    {
      type: { id: 'mammoth', name: '꼬맘모', icon: '🦣', r: 4.7, weight: 0.62, pick: 1, trait: 'calm', trick: '코 흔들기', as: 'bear', color: '#c07c52', belly: '#f0cba4', line: '만 년쯤 잤나 봐', badge: '#c6e3fa' },
      parts: [{ name: '코', a: [0, 0.0, 0.78], b: [0.1, -0.5, 1.0], rad: 0.16, k: 1.15 }, { name: '상아', a: [0.27, -0.08, 0.7], b: [0.62, -0.48, 1.0], rad: 0.11, k: 1.0, twin: true }, { name: '상아 끝', a: [0.62, -0.48, 1.0], b: [0.9, -0.22, 1.07], rad: 0.09, k: 0.75, twin: true }],
      skin: { eye: '#7a4522', body: '#bd7850', belly: '#f0cba4', fluff: 0.8, seam: false, brow: false, rim: '#4a2a20', bare: true, thread: 'rgba(90,50,25,', label: [0.76, -0.3, -0.7] }, hair: [340, 0.06, 0.014],
      rig: { arm: [0.48, -0.5, 0.36], lift: 0.5 },
      paint(g, D) { glow(g, D, MAM, MAM_C, 0.42, 0.06, 0.18, '255,85,80', 0.6); },
      build(K) {
        const fur = K.part(K.S.body), shag = K.part('#8a4d30'), mid = K.part('#a5623e'), pink = K.part('#f2a99d'), tusk = K.dye('jelly', '#fff3da'), nail = K.dye('felt', '#ffe9cc');
        const f = MAM, b = nub(K, 'mammoth'), L = lock(K, 'mammoth');
        form(K, 'mammoth_body', f, MAM_C, K.body(), 46, 34).userData.head = true;
        K.eyes(0.315, 0.22, zf(f, 0.315, 0.22) - 0.012, 0.13);
        const z0 = zf(f, 0, 0.1);
        K.add(K.tube('mammoth_trunk', [[0, 0.14, z0 - 0.12, 0.2], [0, -0.1, z0 + 0.1, 0.165], [-0.02, -0.36, z0 + 0.2, 0.14], [0.08, -0.55, z0 + 0.28, 0.125], [0.25, -0.53, z0 + 0.33, 0.115], [0.29, -0.37, z0 + 0.34, 0.11]], 22, 11), fur, 0, 0, 0, 1, 1, 1, true);
        K.add(b, pink, 0.293, -0.285, z0 + 0.345, 0.075, 0.035, 0.075).rotation.z = -0.15;
        for (const [y, z, w, a] of [[-0.04, 0.225, 0.12, -0.45], [-0.15, 0.285, 0.11, -0.35], [-0.26, 0.318, 0.1, -0.3]]) K.add(b, mid, -0.008, y, z0 + z - 0.005, w, 0.013, 0.03).rotation.x = a;
        const C = [0, 0, 0.05], T = (mat, a, y, w, h, roll, lean, c) => hang(K, L, mat, f, c || C, a, y, w, h, roll, lean);
        for (const [a, y, h, m] of [[-1.15, 0.7, 0.95, 0], [1.15, 0.7, 0.95, 0], [-0.78, 0.78, 0.85, 1], [0.78, 0.78, 0.85, 1], [-0.42, 0.82, 0.86, 0], [0.42, 0.82, 0.86, 0], [0, 0.84, 0.95, 1]]) T(m ? mid : shag, a, y, 1.25, h, a * 0.35, -0.08);
        for (const [a, y, h] of [[-0.7, 0.99, 0.6], [0.7, 0.99, 0.6], [0.05, 1.0, 0.62], [2.2, 0.98, 0.7], [-2.2, 0.98, 0.7], [Math.PI, 0.98, 0.8]]) T(shag, a, y, 1.35, h, 0, 0);
        for (const [a, y, h, m] of [[Math.PI, 0.72, 1.05, 1], [2.72, 0.7, 1, 0], [-2.72, 0.7, 1, 0], [2.3, 0.68, 1, 1], [-2.3, 0.68, 1, 1], [1.9, 0.66, 0.9, 0], [-1.9, 0.66, 0.9, 0]]) T(m ? mid : shag, a, y, 1.25, h, 0, -0.3);
        const B = [0, 0, -0.18];
        for (let i = 0; i < 18; i++) { const a = 0.95 + i / 17 * (K.TAU - 1.9); T(shag, a, -0.34, 1.35, 0.95 + (i % 2) * 0.14, 0, -0.1, B); }
        for (let i = 0; i < 15; i++) { const a = 1.2 + i / 14 * (K.TAU - 2.4); T(mid, a, -0.1, 1.35, 0.85 + (i % 2) * 0.12, 0, 0, B); }
        const leg = K.blob('mammoth_leg', K.boxy(3), 22, 14);
        both((k) => {
          pair(K, 'mammoth_tusk', [[0.24, -0.02, z0 - 0.06, 0.105], [0.38, -0.34, z0 + 0.1, 0.1], [0.62, -0.5, z0 + 0.28, 0.085], [0.85, -0.38, z0 + 0.36, 0.066], [0.92, -0.16, z0 + 0.34, 0.045]], tusk, k, 18, 11);
          const e = K.add(K.SPH, fur, k * 0.7, 0.3, 0.05, 0.1, 0.27, 0.22, true); e.rotation.set(0, k * 0.6, k * 0.25);
          K.add(K.SPH, pink, k * 0.765, 0.28, 0.105, 0.05, 0.18, 0.14).rotation.set(0, k * 0.6, k * 0.25);
          for (const [x, z, front] of [[0.44, 0.36, true], [0.5, -0.56, false]]) {
            if (front) K.tag('arm' + k);
            K.add(leg, fur, k * x, -0.71, z, 0.245, 0.29, 0.25, true);
            for (const a of [-0.6, 0, 0.6]) K.add(b, nail, k * x + Math.sin(a) * 0.235, -0.91, z + (front ? 1 : -1) * Math.cos(a) * 0.24, 0.078, 0.07, 0.05).rotation.y = front ? a : -a;
            K.tag('');
          }
        });
        const tz = zb(f, 0, 0.02);
        K.add(K.tube('mammoth_tail', [[0, 0.06, tz + 0.05, 0.075], [0, 0.02, tz - 0.12, 0.06], [0, -0.12, tz - 0.18, 0.05]], 10, 8), fur, 0, 0, 0, 1, 1, 1, true);
        for (const j of [-1, 0, 1]) K.add(L, shag, j * 0.03, -0.12, tz - 0.17, 0.7, 0.5, 0.7, true).rotation.z = j * 0.35;
      },
    },
    {
      type: { id: 'mitten', name: '폭신장갑', icon: '🧤', r: 3.3, weight: 0.22, pick: 3, trait: 'prank', trick: '하이파이브', as: 'frog', color: '#f0566a', belly: '#fff4ec', line: '내 짝? 세탁기가 삼켰어', badge: '#cdeedd' },
      parts: [{ name: '엄지', a: [0.6, -0.12, 0], b: [0.97, 0.28, 0], rad: 0.22, k: 1.2 }, { name: '방울', a: [-0.58, -0.6, 0.32], b: [-0.96, -0.8, 0.36], rad: 0.19, k: 0.9 }],
      skin: { eye: '#8a2f4a', body: '#ef5067', belly: '#fff4ec', felt: true, seam: false, brow: false, rim: '#8a2440', bare: true, thread: 'rgba(130,30,50,', label: [0.44, -0.4, -0.45] }, hair: [12000, 0.034, 0.008],
      rig: { arm: [0.6, -0.34, 0.34], lift: 1.0 },
      build(K) {
        const f = MITT;
        const knit = K.weave('mitten_knit', (g, w, h, D) => {
          g.fillStyle = '#ef5067'; g.fillRect(0, 0, w, h);
          const sn = (y) => 1 / Math.max(Math.sin(y / h * Math.PI), 0.25);                          // 위로 갈수록 가로가 좁아지는 만큼 넓혀 그린다
          const flake = (x, y, s, c) => {
            g.save(); g.translate(x, y); g.scale(sn(y), 1); g.strokeStyle = c || '#fff8f4'; g.lineWidth = Math.max(s * 0.15, 1.6); g.lineCap = 'round';
            for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); g.moveTo(-s * 0.3, -s * 0.88); g.lineTo(0, -s * 0.55); g.lineTo(s * 0.3, -s * 0.88); g.stroke(); }
            g.restore();
          };
          const dots = (y, n, r, c) => { g.fillStyle = c || '#fff8f4'; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(w * (i + 0.5) / n, y, r * sn(y), r, 0, 0, Math.PI * 2); g.fill(); } };
          dots(h * 0.13, 12, 2.4); dots(h * 0.05, 5, 2.2);
          for (let i = 0; i < 7; i++) flake(w * (i / 7 + 0.25), h * 0.235, h * 0.062), flake(w * (i / 7 + 0.25) - w, h * 0.235, h * 0.062);
          dots(h * 0.33, 26, 2.2);
          flake(w * 0.75, h * 0.545, h * 0.15);
          for (const u of [0.0, 1.0, 0.5]) flake(w * u, h * 0.52, h * 0.085);
          for (const [u, v] of [[0.62, 0.42], [0.88, 0.42], [0.62, 0.66], [0.88, 0.66]]) flake(w * u, h * v, h * 0.045, '#ffc9d2');
          dots(h * 0.735, 26, 2.2);
          g.strokeStyle = 'rgba(120,15,45,.2)'; g.lineWidth = 1.8;
          for (let y = 2; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 5.5); g.lineTo(x + 8, y); g.stroke(); }
          both((k) => D.blush(g, k * 0.45, -0.1, zf(f, 0.45, -0.1), 0.2, '255,205,215', 0.85));
        }, 512, 256);
        const clipped = (x, y, z) => Math.max(f(x, y, z), -0.7 - y), white = K.part('#f3f7ff'), deep = K.part('#e8465f');
        form(K, 'mitten_body', clipped, [0, 0, 0], knit, 48, 32);
        K.add(K.HI, knit, 0.79, 0.08, 0.0, 0.235, 0.45, 0.27, true).rotation.z = -0.72;
        K.add(K.blob('mitten_cuff', (x, y, z) => K.boxy(3.2)(x, y, z) * (1 + 0.06 * Math.cos(16 * Math.atan2(x, z)) * (1 - y * y)), 112, 12), white, 0, -0.75, 0, 0.71, 0.235, 0.64, true);
        K.add(around(K, 'mitten_band', f, [0, 0, 0], -0.53, 0, K.TAU, 24, 0.035, 0.008), deep, 0, 0, 0, 1, 1, 1, true);
        K.eyes(0.25, 0.07, zf(f, 0.25, 0.07) - 0.014, 0.13);
        lips(K, f, -0.15, 0.1, '#7a1734');
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, deep, k * 0.58, -0.4, zf(f, 0.5, -0.4) - 0.02, 0.125, 0.19, 0.125, true).rotation.set(-0.3, 0, k * 0.75); K.tag('');
          K.add(K.HI, deep, k * 0.3, -0.895, 0.52, 0.21, 0.115, 0.27, true);
        });
        K.add(K.tube('mitten_string', [[-0.5, -0.56, 0.4, 0.03], [-0.76, -0.55, 0.44, 0.03], [-0.93, -0.72, 0.38, 0.03]], 12, 7), white, 0, 0, 0, 1, 1, 1, true);
        K.add(K.HI, white, -0.96, -0.8, 0.36, 0.185, 0.185, 0.185, true).userData.hairy = true;
      },
    },
  ], {
    snowman: { name: '딸기 눈뭉치', to: '#ffc4d8', belly: '#fff0f4' },
    seal: { name: '솜사탕 모찌물범', to: '#ffcfe0', belly: '#ffffff' },
    reindeer: { name: '밀크티 방울사슴', to: '#ecc9a0', belly: '#fffaf0' },
    walrus: { name: '코코아 바다코', to: '#c98b6c', belly: '#ffe9d6' },
    yeti: { name: '벚꽃 꼬마설인', to: '#ffd0e2', belly: '#d3bcf5' },
    tree: { name: '민트 꼬마트리', to: '#6fd3dc', belly: '#ffffff' },
    mammoth: { name: '눈보라 꼬맘모', to: '#93a9da', belly: '#e8eefa' },
    mitten: { name: '파란 폭신장갑', to: '#4a86dc', belly: '#f2f8ff' },
  });
})();

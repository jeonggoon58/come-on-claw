'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.TYPES) return;
  const both = (f) => { f(-1); f(1); };
  function sit(K, o) {
    K.add(K.PEAR, o.fur, 0, -0.5, 0, o.w || 0.73, 0.5, o.d || 0.68, true);
    if (o.belly) { const z = 0.31 + ((o.d || 0.68) - 0.68) * 1.1; K.add(K.HI, o.belly, 0, -0.5, z, 0.45, 0.39, 0.43); K.hem(K.tone(K.S.body, 0.62), 0, -0.5, z, 0.45, 0.39, 0.43, 0.82, 26); }
    both((k) => {
      K.tag('arm' + k);
      K.add(K.SPH, o.arm || o.fur, k * 0.66, -0.42, 0.2, 0.19, 0.28, 0.2, true).rotation.z = k * 0.58;
      K.tag('');
      K.sole(o.foot || o.fur, o.pad, k, 0.42, -0.76, 0.66, 0.25, 0.22);
      if (o.jelly) K.paw(k, 0.42, -0.78, 0.81, 0.18);
    });
  }
  const ARM = { arm: [0.66, -0.42, 0.2], lift: 0.9 };
  const lobe = (K, m, x, y, z, w, h, d) => both((k) => K.add(K.SPH, m, k * x, y, z, w, h, d, false, K.hd));
  function patch(g, D, color, list) {
    g.save(); g.beginPath();
    for (const e of list) {
      const q = D.px(e[0], e[1], e[2]), sn = Math.max(Math.sin(q[1] / D.H * Math.PI), 0.3);
      g.moveTo(q[0] + D.sizePx(e[3]) / sn, q[1]);
      g.ellipse(q[0], q[1], D.sizePx(e[3]) / sn, D.sizePx(e[4]), e[5] || 0, 0, D.TAU);
    }
    g.clip(); g.fillStyle = color; g.fillRect(0, 0, D.W, D.H); D.fur(g, 0, 0, D.W, D.H, D.rnd, 0.3); g.restore();
  }
  const cheeks = (g, D, x, y, rgb, a) => both((k) => D.blush(g, k * x, y, 0.76, 0.16, rgb || '255,100,130', a || 0.65));

  const MORE = [
    {
      type: { id: 'hamster', name: '오물햄찌', icon: '🐹', r: 3.1, weight: 0.18, pick: 3, trait: 'active', trick: '데굴데굴', as: 'roll', color: '#f0b264', belly: '#fff3dc', line: '볼에 씨 열네 개 있음', badge: '#bfe6c4' },
      parts: [{ name: '귀', a: [0.48, 0.78, 0], b: [0.62, 1.0, 0], rad: 0.17, k: 0.9, twin: true }],
      skin: { eye: '#8a5a34', body: '#f0ae5c', belly: '#fff3dc', fluff: 0.7, thread: 'rgba(140,80,20,', figure: [0.94, 0.06, 0] }, hair: [2000, 0.042, 0.009],
      rig: { arm: [0.3, -0.46, 0.72], lift: 0.4 },
      paint(g, D) { patch(g, D, '#fff3dc', [[0, -0.42, 0.9, 0.62, 0.5]]); D.stripe(g, 0, 8, 46, 6, '#d98a34'); cheeks(g, D, 0.64, -0.12, '255,110,110', 0.75); },
      build(K) {
        const fur = K.part(K.S.body), cream = K.part(K.S.belly), pink = K.part('#ffb0b8');
        both((k) => {
          K.add(K.SPH, fur, k * 0.58, 0.84, 0, 0.23, 0.24, 0.12, true, K.hd);
          K.add(K.SPH, pink, k * 0.57, 0.83, 0.08, 0.14, 0.15, 0.07, false, K.hd);
          K.add(K.SPH, cream, k * 0.5, -0.24, 0.62, 0.36, 0.3, 0.32, true, K.hd);           // 빵빵한 볼
          K.tag('arm' + k); K.add(K.SPH, cream, k * 0.3, -0.46, 0.76, 0.13, 0.12, 0.14, true); K.tag('');
          K.add(K.SPH, pink, k * 0.38, -0.9, 0.6, 0.2, 0.09, 0.26, true);
        });
        K.add(K.PEAR, fur, 0, -0.5, -0.02, 0.8, 0.5, 0.74, true); K.add(K.HI, cream, 0, -0.52, 0.26, 0.5, 0.42, 0.46);
        const seed = K.add(K.SPH, K.part('#4a3a44'), 0, -0.44, 0.9, 0.13, 0.2, 0.07, true); seed.rotation.z = 0.14;
        for (const x of [-0.045, 0.045]) K.add(K.SPH, K.part('#efe6d6'), x, -0.44, 0.955, 0.014, 0.15, 0.022).rotation.z = 0.14;
        K.eyes(0.37, 0.12, 0.91, 0.12, K.hd); K.add(K.SPH, K.NOSE, 0, -0.05, 1.0, 0.055, 0.04, 0.04, false, K.hd); K.mouth(-0.12, 0.99, 0.08, K.hd);
        K.add(K.SPH, cream, 0, -0.7, -0.74, 0.1, 0.1, 0.1);
      },
    },
    {
      type: { id: 'bee', name: '꿀붕이', icon: '🐝', r: 3.2, weight: 0.2, pick: 3, trait: 'active', trick: '붕붕 날기', as: 'chick', color: '#ffd23c', belly: '#fff1b8', line: '비켜! 꽃 백 송이 남았어', badge: '#c9e8ff' },
      parts: [{ name: '더듬이', a: [0.24, 0.92, 0.1], b: [0.44, 1.38, 0.18], rad: 0.1, k: 0.6, twin: true }, { name: '날개', a: [0.36, -0.1, -0.62], b: [0.92, 0.3, -0.82], rad: 0.2, k: 0.95, twin: true }],
      skin: { eye: '#c07a22', body: '#ffce2e', belly: '#fff1b8', fluff: 0.5, thread: 'rgba(150,95,20,', figure: [0.83, 0.17, 0] }, hair: [1900, 0.038, 0.008],
      rig: { arm: [0.6, -0.44, 0.24], lift: 0.9 },
      paint(g, D) { cheeks(g, D, 0.62, -0.06, '255,100,90', 0.8); D.backBand(g, 62, 60, 5, '#5b3b2c'); D.backBand(g, 92, 60, 5, '#5b3b2c'); },
      build(K) {
        const fur = K.part(K.S.body), dark = K.part('#5b3b2c'), wing = K.part('#e9f7ff'), wing2 = K.part('#bfe3f7');
        K.add(K.PEAR, fur, 0, -0.5, -0.04, 0.72, 0.52, 0.74, true);
        for (const y of [-0.47, -0.74]) { const q = Math.sqrt(1 - Math.pow((y + 0.5) / 0.52, 2)) * (1 - 0.16 * (y + 0.5) / 0.52); K.add(K.SPH, dark, 0, y, -0.04, 0.755 * q, 0.13, 0.775 * q, true); }
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, fur, k * 0.6, -0.44, 0.26, 0.15, 0.23, 0.16, true).rotation.z = k * 0.6; K.tag('');
          K.sole(fur, dark, k, 0.36, -0.8, 0.62, 0.21, 0.18);
          const w = K.add(K.SPH, wing, k * 0.62, 0.02, -0.72, 0.46, 0.34, 0.06, true); w.rotation.set(0, k * 0.35, k * 0.5);
          const v = K.add(K.SPH, wing2, k * 0.62, 0.02, -0.67, 0.32, 0.2, 0.05); v.rotation.set(0, k * 0.35, k * 0.5);
          const u = K.add(K.SPH, wing, k * 0.5, -0.36, -0.74, 0.3, 0.22, 0.055, true); u.rotation.set(0, k * 0.35, -k * 0.3);
          const a = K.add(K.CYL, dark, k * 0.31, 1.12, 0.12, 0.035, 0.44, 0.035, true, K.hd); a.rotation.z = -k * 0.42;
          K.add(K.SPH, dark, k * 0.42, 1.36, 0.14, 0.105, 0.105, 0.105, true, K.hd);
        });
        K.eyes(0.38, 0.1, 0.9, 0.12, K.hd); K.mouth(-0.1, 0.985, 0.1, K.hd);
        K.add(K.HORN, dark, 0, -0.58, -0.84, 0.1, 0.26, 0.1, true).rotation.x = -1.7;
      },
    },
    {
      type: { id: 'owl', name: '부엉박사', icon: '🦉', r: 3.4, weight: 0.26, pick: 3, trait: 'calm', trick: '뒤돌아보기', as: 'spin', color: '#9f86dc', belly: '#efe6ff', line: '낮 강의는 휴강이야', badge: '#ffe08f' },
      parts: [{ name: '날개', a: [0.66, -0.06, 0], b: [0.94, -0.7, 0], rad: 0.17, k: 0.9, twin: true }, { name: '귀깃', a: [0.42, 0.8, 0.1], b: [0.68, 1.16, 0.1], rad: 0.14, k: 0.85, twin: true }],
      skin: { eye: '#e0a020', body: '#9b82da', belly: '#efe6ff', fluff: 0.7, thread: 'rgba(70,45,120,' }, hair: [2100, 0.043, 0.009],
      rig: { arm: [0.86, -0.32, 0.02], lift: 1.3 },
      paint(g, D) {
        g.strokeStyle = 'rgba(120,95,185,.55)'; g.lineWidth = 2.6; g.lineCap = 'round';          // 배의 깃털 무늬
        for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const x = (90 + (i + (r % 2) * 0.5) * 13) * D.PXD, y = (106 + r * 11) * D.PXD; if (Math.abs(i + (r % 2) * 0.5) > 2.1 - r * 0.25) continue; g.beginPath(); g.arc(x, y, 5.5 * D.PXD, 0.25, Math.PI - 0.25); g.stroke(); }
        D.stripe(g, 0, 10, 44, 5, '#7a60bd');
      },
      build(K) {
        const fur = K.part(K.S.body), cream = K.part('#fff2dc'), deep = K.part('#7a60bd');
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, deep, k * 0.88, -0.34, 0.02, 0.19, 0.46, 0.38, true).rotation.z = k * 0.34; K.tag('');
          K.add(K.HORN, fur, k * 0.56, 0.93, 0.1, 0.23, 0.46, 0.16, true).rotation.z = -k * 0.55;
          K.add(K.HORN, deep, k * 0.6, 1.0, 0.14, 0.13, 0.32, 0.1).rotation.z = -k * 0.55;
          K.add(K.SPH, cream, k * 0.345, 0.17, 0.74, 0.4, 0.4, 0.26, true);
          K.add(K.SPH, K.EYE, k * 0.36, 0.17, 0.925, 0.185, 0.2, 0.12).rotation.y = k * 0.22;
          for (const j of [-1, 0, 1]) K.add(K.SPH, K.BEAK, k * 0.32 + j * 0.1, -0.9, 0.62, 0.065, 0.07, 0.14).rotation.x = 0.2;
        });
        K.add(K.HORN, K.BEAK, 0, -0.08, 1.04, 0.115, 0.26, 0.13, true).rotation.x = 2.75;
        K.add(K.HORN, deep, 0, -0.62, -0.86, 0.3, 0.42, 0.1, true).rotation.x = -2.1;
      },
    },
    {
      type: { id: 'penguin', home: 2, name: '뒤뚱펭', icon: '🐧', r: 3.5, weight: 0.28, pick: 3, trait: 'shy', trick: '뒤뚱 춤', as: 'waddle', color: '#4a5f9e', belly: '#ffffff', line: '이 날개는 수영용이에요', badge: '#ffd1dd' },
      parts: [{ name: '날개', a: [0.6, -0.12, 0.05], b: [0.92, -0.72, 0.05], rad: 0.15, k: 0.9, twin: true }],
      skin: { eye: '#4a7fd6', body: '#465c9c', belly: '#ffffff', fluff: 0.35, thread: 'rgba(25,35,80,', figure: [0.92, 0.09, 0] }, hair: [1700, 0.036, 0.008],
      rig: { arm: [0.76, -0.36, 0.06], lift: 1.2 },
      paint(g, D) { patch(g, D, '#ffffff', [[-0.36, 0.12, 0.88, 0.42, 0.48, 0.2], [0.36, 0.12, 0.88, 0.42, 0.48, -0.2], [0, -0.36, 0.92, 0.66, 0.44]]); cheeks(g, D, 0.62, -0.14, '255,120,140', 0.75); },
      build(K) {
        const fur = K.part(K.S.body), white = K.part('#ffffff'), red = K.part('#ff6d8d'), red2 = K.part('#e04f74');
        K.add(K.PEAR, fur, 0, -0.5, -0.02, 0.76, 0.5, 0.7, true); K.add(K.HI, white, 0, -0.5, 0.24, 0.54, 0.44, 0.5);
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, fur, k * 0.8, -0.44, 0.06, 0.13, 0.42, 0.24, true).rotation.z = k * 0.42; K.tag('');
          K.add(K.SPH, K.BEAK, k * 0.33, -0.92, 0.56, 0.25, 0.085, 0.32, true).rotation.y = k * 0.25;
          for (const j of [-1, 0, 1]) K.add(K.SPH, K.BEAK, k * 0.36 + j * 0.12, -0.92, 0.84, 0.075, 0.07, 0.09);
          K.tag('deco'); K.add(K.RING, red, 0, k > 0 ? -0.3 : -0.41, 0.01, k > 0 ? 0.83 : 0.8, k > 0 ? 0.83 : 0.79, 0.62, true).rotation.x = Math.PI / 2 + 0.04; K.tag('');     // 목도리 두 겹
        });
        K.tag('deco'); K.add(K.SPH, red, 0.3, -0.36, 0.83, 0.13, 0.12, 0.1, true); K.add(K.SPH, red2, 0.36, -0.58, 0.8, 0.12, 0.2, 0.06, true).rotation.z = 0.14; K.tag('');
        K.eyes(0.36, 0.12, 0.91, 0.115, K.hd);
        K.add(K.SPH, K.BEAK, 0, -0.05, 1.02, 0.15, 0.07, 0.15, true, K.hd); K.add(K.SPH, K.BEAK2, 0, -0.12, 1.0, 0.1, 0.04, 0.1, false, K.hd);
        for (const j of [-1, 0, 1]) K.add(K.HORN, fur, j * 0.09, 1.06 - Math.abs(j) * 0.03, 0, 0.06, 0.26, 0.06, true, K.hd).rotation.z = -j * 0.5;
      },
    },
    {
      type: { id: 'octopus', home: 3, name: '꼬물문어', icon: '🐙', r: 3.7, weight: 0.3, pick: 2, trait: 'prank', trick: '흐물흐물 춤', as: 'waddle', color: '#ff7a66', belly: '#ffd9cf', line: '네 숙제에 먹물 쏟았어, 왜?', badge: '#bfe9f2' },
      parts: [{ name: '앞다리', a: [0.42, -0.62, 0.62], b: [0.62, -0.8, 1.02], rad: 0.15, k: 1.0, twin: true }, { name: '옆다리', a: [0.68, -0.6, 0.1], b: [1.12, -0.72, 0.1], rad: 0.15, k: 1.0, twin: true }],
      skin: { eye: '#d04a6a', body: '#ff705c', belly: '#ffd2c6', fluff: 0.25, thread: 'rgba(160,40,40,', figure: [0.92, 0.12, 0] }, hair: [1300, 0.03, 0.008],
      rig: { arm: [0.42, -0.62, 0.6], lift: 0.3 },
      paint(g, D) {
        g.fillStyle = 'rgba(214,66,60,.5)';
        for (const e of [[0.45, 0.72, 0.5, 0.1], [0.62, 0.56, 0.52, 0.07], [-0.5, 0.74, 0.3, 0.12], [-0.2, 0.86, -0.4, 0.14], [0.4, 0.6, -0.7, 0.16], [-0.6, 0.4, -0.7, 0.13]]) { const q = D.px(e[0], e[1], e[2]), sn = Math.max(Math.sin(q[1] / D.H * Math.PI), 0.3); g.beginPath(); g.ellipse(q[0], q[1], D.sizePx(e[3]) / sn, D.sizePx(e[3]), 0, 0, D.TAU); g.fill(); }
        cheeks(g, D, 0.62, -0.1, '255,60,90', 0.75);
      },
      build(K) {
        const fur = K.part(K.S.body), pale = K.part(K.S.belly);
        K.add(K.HI, fur, 0, -0.52, 0, 0.7, 0.4, 0.66, true);
        for (let i = 0; i < 8; i++) {
          const a = (i + 0.5) / 8 * K.TAU, c = Math.sin(a), s = Math.cos(a), front = s > 0.6;
          K.tag(front ? 'arm' + (c > 0 ? 1 : -1) : '');
          for (const e of [[0.56, -0.7, 0.24], [0.76, -0.82, 0.21], [0.94, -0.84, 0.18], [1.06, -0.74, 0.14]]) K.add(K.SPH, fur, c * e[0], e[1], s * e[0], e[2], e[2] * 0.86, e[2], true);
          for (const e of [[0.94, -0.7, 0.075], [1.0, -0.6, 0.06]]) K.add(K.SPH, pale, c * e[0], e[1] + 0.02, s * e[0], e[2], e[2] * 0.6, e[2]);
          K.tag('');
        }
        K.eyes(0.38, 0.06, 0.9, 0.13, K.hd);
        K.add(K.RING, K.part('#ff9d8c'), 0, -0.2, 0.98, 0.095, 0.095, 0.4, false, K.hd); K.add(K.SPH, K.LIP, 0, -0.2, 0.98, 0.07, 0.07, 0.04, false, K.hd);
        const rib = K.part('#6fd0e6'); K.tag('deco'); K.bow(rib, 0.3, 0.92, 0.36, 0.17, K.hd); K.tag('');
      },
    },
    {
      type: { id: 'puppy', name: '복멍이', icon: '🐶', r: 3.8, weight: 0.34, pick: 3, trait: 'active', trick: '꼬리 잡기', as: 'spin', color: '#f2d3a0', belly: '#fff6e6', line: '저 꼬리, 분명 움직였어', badge: '#a9e6d6' },
      parts: [{ name: '늘어진 귀', a: [0.74, 0.44, 0.05], b: [0.96, -0.24, 0.1], rad: 0.17, k: 1.1, twin: true }, { name: '꼬리', a: [0, -0.5, -0.68], b: [0.06, -0.06, -0.98], rad: 0.13, k: 1.0 }],
      skin: { eye: '#8a5a34', body: '#f0cf98', belly: '#fff6e6', fluff: 0.45, thread: 'rgba(140,90,40,', figure: [0.86, 0.14, 0.05] }, hair: [1700, 0.038, 0.008],
      rig: ARM,
      paint(g, D) { patch(g, D, '#b8784a', [[0.42, 0.2, 0.86, 0.36, 0.4, -0.3]]); patch(g, D, '#fff6e6', [[0, 0.5, 0.85, 0.13, 0.4], [0, -0.3, 0.92, 0.5, 0.36]]); cheeks(g, D, 0.66, -0.16, '255,110,120', 0.6); },
      build(K) {
        const fur = K.part(K.S.body), white = K.part(K.S.belly), ear = K.part('#b0713f');
        sit(K, { fur, belly: white, jelly: true });
        both((k) => {
          const e = K.add(K.SPH, ear, k * 0.93, 0.2, 0.03, 0.2, 0.5, 0.3, true, K.hd); e.rotation.set(0.1, 0, k * 0.22);
          K.add(K.SPH, ear, k * 0.76, 0.6, 0.02, 0.22, 0.2, 0.24, true, K.hd);
          K.add(K.SPH, white, k * 0.11, -0.15, 0.94, 0.17, 0.14, 0.13, false, K.hd);
        });
        K.eyes(0.39, 0.12, 0.9, 0.12, K.hd); K.add(K.SPH, K.INK, 0, -0.03, 1.07, 0.095, 0.068, 0.06, false, K.hd); K.mouth(-0.17, 1.06, 0.105, K.hd);
        K.add(K.RING, K.part('#ff5f86'), 0, -0.31, 0.03, 0.76, 0.77, 0.6, true).rotation.x = Math.PI / 2 + 0.05;                 // 목줄과 이름표
        K.add(K.SPH, K.GOLD, 0, -0.42, 0.84, 0.105, 0.105, 0.05, true);
        const t = K.add(K.SPH, fur, 0.03, -0.26, -0.82, 0.13, 0.36, 0.13, true); t.rotation.x = -0.6; K.add(K.SPH, white, 0.03, 0.0, -1.0, 0.1, 0.14, 0.1, true);
      },
    },
    {
      type: { id: 'fox', name: '여우비', icon: '🦊', r: 3.8, weight: 0.35, pick: 2, trait: 'prank', trick: '재주넘기', as: 'cat', color: '#f5853a', belly: '#fff3e4', line: '그거 네 간식이었어?', badge: '#bfe3f7' },
      parts: [{ name: '귀', a: [0.4, 0.78, 0.1], b: [0.58, 1.22, 0.1], rad: 0.17, k: 1.0, twin: true }, { name: '꼬리', a: [0.42, -0.5, -0.6], b: [0.74, -0.02, -0.98], rad: 0.24, k: 1.15 }],
      skin: { eye: '#c9861f', body: '#f47f33', belly: '#fff3e4', fluff: 0.5, thread: 'rgba(150,60,15,', figure: [0.84, 0.16, 0.06] }, hair: [1800, 0.04, 0.008],
      rig: ARM,
      paint(g, D) { patch(g, D, '#fff3e4', [[-0.52, -0.2, 0.8, 0.42, 0.36, 0.5], [0.52, -0.2, 0.8, 0.42, 0.36, -0.5], [0, -0.52, 0.84, 0.5, 0.34]]); cheeks(g, D, 0.66, -0.14, '255,110,110', 0.7); },
      build(K) {
        const fur = K.part(K.S.body), white = K.part(K.S.belly), dark = K.part('#5d3a30');
        sit(K, { fur, belly: white, arm: dark, foot: dark, pad: white });
        both((k) => {
          K.add(K.HORN, fur, k * 0.55, 0.95, 0.02, 0.36, 0.72, 0.2, true, K.hd).rotation.z = -k * 0.3;
          K.add(K.HORN, white, k * 0.54, 0.9, 0.13, 0.21, 0.46, 0.12, false, K.hd).rotation.z = -k * 0.3;
          K.add(K.HORN, dark, k * 0.637, 1.215, 0.02, 0.17, 0.24, 0.13, true, K.hd).rotation.z = -k * 0.3;
        });
        K.add(K.SPH, white, 0, -0.13, 0.92, 0.2, 0.14, 0.18, false, K.hd); K.add(K.SPH, K.INK, 0, -0.05, 1.09, 0.075, 0.055, 0.05, false, K.hd);
        K.eyes(0.4, 0.12, 0.89, 0.115, K.hd); K.mouth(-0.2, 1.05, 0.085, K.hd);
        const t = K.add(K.SPH, fur, 0.52, -0.34, -0.74, 0.3, 0.52, 0.3, true); t.rotation.set(-0.45, 0, -0.45);
        const u = K.add(K.SPH, white, 0.72, 0.06, -0.95, 0.21, 0.27, 0.21, true); u.rotation.set(-0.45, 0, -0.45);
        const leaf = K.part('#7cc36a'); K.add(K.SPH, leaf, -0.1, 1.02, 0.2, 0.2, 0.05, 0.12, true, K.hd).rotation.set(0.3, 0.5, 0.35); K.add(K.SPH, leaf, 0.1, 1.03, 0.2, 0.16, 0.05, 0.1, true, K.hd).rotation.set(0.3, -0.5, -0.4);
      },
    },
    {
      type: { id: 'pig', name: '핑꿀이', icon: '🐷', r: 3.9, weight: 0.4, pick: 2, trait: 'calm', trick: '뒹굴뒹굴', as: 'roll', color: '#ff9fb4', belly: '#ffd3dc', line: '소화는 누워서 하는 거야', badge: '#d6ecb4' },
      parts: [{ name: '귀', a: [0.42, 0.78, 0.12], b: [0.62, 1.06, 0.24], rad: 0.18, k: 1.0, twin: true }],
      skin: { eye: '#b04a70', body: '#ff9ab0', belly: '#ffd3dc', fluff: 0.2, thread: 'rgba(190,70,100,', figure: [0.88, 0.12, 0.02] }, hair: [1300, 0.03, 0.008],
      rig: ARM,
      paint(g, D) { cheeks(g, D, 0.64, -0.12, '255,60,100', 0.7); },
      build(K) {
        const fur = K.part(K.S.body), pale = K.part(K.S.belly), deep = K.part('#f2748f');
        sit(K, { fur, belly: pale, foot: fur, pad: deep, w: 0.8, d: 0.74 });
        both((k) => {
          const e = K.add(K.HORN, fur, k * 0.56, 0.86, 0.16, 0.3, 0.44, 0.13, true, K.hd); e.rotation.set(0.75, 0, -k * 0.42);
          const f = K.add(K.HORN, deep, k * 0.55, 0.85, 0.22, 0.18, 0.3, 0.08, false, K.hd); f.rotation.set(0.75, 0, -k * 0.42);
          K.add(K.SPH, K.LIP, k * 0.085, -0.07, 1.17, 0.042, 0.062, 0.03, false, K.hd);
        });
        K.add(K.SPH, deep, 0, -0.08, 1.0, 0.25, 0.185, 0.17, true, K.hd);
        K.eyes(0.4, 0.13, 0.89, 0.115, K.hd); K.mouth(-0.27, 0.95, 0.09, K.hd);
        for (const i of [0, 1]) K.add(K.RING, deep, 0.05 * i, -0.44 + i * 0.1, -0.8 - i * 0.06, 0.11, 0.11, 0.35, true).rotation.y = 0.9;
        for (let i = 0; i < 6; i++) { const a = i / 6 * K.TAU; K.add(K.SPH, K.WHITE, -0.32 + Math.cos(a) * 0.1, 0.92 + Math.sin(a) * 0.1, 0.36, 0.066, 0.066, 0.035, false, K.hd); }
        K.add(K.SPH, K.GOLD, -0.32, 0.92, 0.39, 0.06, 0.06, 0.04, false, K.hd);
      },
    },
    {
      type: { id: 'koala', name: '코알루', icon: '🐨', r: 3.9, weight: 0.38, pick: 2, trait: 'calm', trick: '매달리기', as: 'bear', color: '#a7b2c8', belly: '#f3f6fb', line: '놔 달라고? 싫은데', badge: '#ffd98a' },
      parts: [{ name: '큰 귀', a: [0.62, 0.5, 0], b: [0.98, 0.72, 0], rad: 0.3, k: 1.1, twin: true }],
      skin: { eye: '#5a7fb0', body: '#a3afc7', belly: '#f3f6fb', fluff: 0.7, thread: 'rgba(60,70,100,', figure: [0.84, 0.16, 0.05] }, hair: [2000, 0.043, 0.009],
      rig: { arm: [0.68, -0.38, 0.18], lift: 0.9 },
      paint(g, D) { patch(g, D, '#f3f6fb', [[0, -0.55, 0.82, 0.5, 0.3]]); cheeks(g, D, 0.62, -0.16, '255,120,150', 0.65); },
      build(K) {
        const fur = K.part(K.S.body), white = K.part(K.S.belly), pink = K.part('#ffc4d2');
        sit(K, { fur, belly: white, pad: pink });
        both((k) => {
          K.add(K.SPH, fur, k * 0.86, 0.56, -0.02, 0.42, 0.42, 0.2, true, K.hd); K.add(K.SPH, white, k * 0.87, 0.54, 0.1, 0.28, 0.28, 0.13, false, K.hd); K.add(K.SPH, pink, k * 0.86, 0.52, 0.17, 0.17, 0.18, 0.08, false, K.hd);
        });
        K.add(K.SPH, K.part('#3f4152'), 0, -0.02, 1.0, 0.145, 0.21, 0.12, true, K.hd); K.add(K.SPH, K.WHITE, -0.045, 0.07, 1.105, 0.03, 0.045, 0.02, false, K.hd);
        K.eyes(0.39, 0.13, 0.9, 0.11, K.hd); K.mouth(-0.27, 0.955, 0.08, K.hd);
        const leaf = K.part('#7fcfa0'), l2 = K.part('#5fb588');           // 유칼립투스 잎
        K.add(K.SPH, leaf, 0.2, 1.02, 0.24, 0.1, 0.26, 0.04, true, K.hd).rotation.set(0.5, 0, -0.9); K.add(K.SPH, l2, 0.02, 1.08, 0.2, 0.09, 0.22, 0.04, true, K.hd).rotation.set(0.4, 0, -0.1);
      },
    },
    {
      type: { id: 'unicorn', name: '유니콩', icon: '🦄', r: 3.9, weight: 0.38, pick: 1, trait: 'shy', trick: '망아지 점프', as: 'frog', color: '#fff2fb', belly: '#ffe3f1', line: '누가 뿔에 도넛 걸어 놨어요', badge: '#cbb6f7' },
      parts: [{ name: '뿔', a: [0, 0.95, 0.3], b: [0, 1.52, 0.46], rad: 0.1, k: 0.85 }, { name: '갈기', a: [-0.28, 0.9, -0.3], b: [-0.5, 0.2, -0.86], rad: 0.22, k: 1.05 }],
      skin: { eye: '#a066e0', body: '#fdf3fb', belly: '#ffd9ea', fluff: 0.3, thread: 'rgba(190,130,190,', figure: [0.86, 0.14, 0.04] }, hair: [1600, 0.034, 0.008],
      rig: ARM,
      paint(g, D) { cheeks(g, D, 0.64, -0.1, '255,110,170', 0.75); },
      build(K) {
        const fur = K.part(K.S.body), pink = K.part(K.S.belly), C = ['#ff9ccb', '#c7a4f5', '#8fdcf0', '#ffd98a'].map((c) => K.part(c));
        sit(K, { fur, belly: pink, foot: C[1] });
        const horn = K.add(K.HORN, K.GOLD, 0, 1.22, 0.4, 0.125, 0.62, 0.125, true, K.hd); horn.rotation.x = 0.28;
        for (let i = 0; i < 3; i++) K.add(K.RING, K.part('#fff0c0'), 0, 1.02 + i * 0.13, 0.342 + i * 0.037, 0.115 - i * 0.02, 0.115 - i * 0.02, 0.18, false, K.hd).rotation.x = Math.PI / 2 + 0.28;
        both((k) => { K.add(K.HORN, fur, k * 0.52, 0.96, 0.06, 0.17, 0.42, 0.12, true, K.hd).rotation.z = -k * 0.3; K.add(K.HORN, pink, k * 0.52, 0.93, 0.13, 0.1, 0.28, 0.07, false, K.hd).rotation.z = -k * 0.3; K.add(K.SPH, K.LIP, k * 0.12, -0.17, 1.13, 0.028, 0.036, 0.02, false, K.hd); });
        K.add(K.SPH, pink, 0, -0.2, 0.9, 0.36, 0.24, 0.26, true, K.hd);
        K.eyes(0.42, 0.16, 0.88, 0.12, K.hd); K.add(K.ARC, K.INK, 0, -0.26, 1.14, 0.06, 0.05, 0.05, false, K.hd).rotation.z = Math.PI;
        [[0.12, 0.98, 0.44, 0.2], [-0.16, 1.06, 0.32, 0.22], [-0.3, 1.02, 0.02, 0.26], [-0.34, 0.84, -0.36, 0.28], [-0.34, 0.5, -0.68, 0.28], [-0.36, 0.1, -0.86, 0.26], [-0.4, -0.28, -0.84, 0.22]].forEach((e, i) => K.add(K.SPH, C[i % 3], e[0], e[1], e[2], e[3], e[3], e[3] * 0.9, true, K.hd));
        [[0.2, -0.56, -0.76, 0.2], [0.32, -0.7, -0.92, 0.18], [0.42, -0.84, -0.98, 0.14]].forEach((e, i) => K.add(K.SPH, C[(i + 1) % 3], e[0], e[1], e[2], e[3], e[3], e[3], true));
      },
    },
    {
      type: { id: 'sheep', name: '구름양', icon: '🐑', r: 4.0, weight: 0.36, pick: 2, trait: 'shy', trick: '울타리 넘기', as: 'frog', color: '#fff7ea', belly: '#ffdcc2', line: '손 넣으면 못 찾아요', badge: '#a7d8f5' },
      parts: [{ name: '귀', a: [0.72, 0.16, 0.24], b: [1.08, 0.02, 0.3], rad: 0.14, k: 0.95, twin: true }, { name: '뽀글 털', a: [0, 0.85, 0.1], b: [0, 1.12, 0.1], rad: 0.28, k: 0.8 }],
      skin: { eye: '#6f8fd0', body: '#fff6e8', belly: '#ffd8bb', fluff: 1, thread: 'rgba(170,140,110,', figure: [0.9, 0.06, -0.04] }, hair: [1500, 0.05, 0.01],
      rig: ARM,
      paint() { /* 얼굴은 따로 붙인다 */ },
      build(K) {
        const wool = K.part(K.S.body), skin = K.part(K.S.belly), pink = K.part('#ff9fae'), horn = K.part('#d9a45e');
        sit(K, { fur: wool, arm: skin, foot: skin, w: 0.8, d: 0.74 });
        K.add(K.HI, skin, 0, -0.06, 0.36, 0.76, 0.68, 0.74, true, K.hd);
        for (let i = 0; i < 9; i++) { const a = (-0.2 + i / 8 * 1.4) * Math.PI, w = 0.27 + (i % 2) * 0.03; K.add(K.SPH, wool, Math.cos(a) * 0.78, 0.14 + Math.sin(a) * 0.74, 0.34, w, w, w, true, K.hd); }
        for (const e of [[0, 1.02, 0.1, 0.32], [-0.36, 0.95, -0.05, 0.3], [0.36, 0.95, -0.05, 0.3], [0, 0.72, 0.68, 0.24], [-0.26, 0.76, 0.6, 0.22], [0.26, 0.76, 0.6, 0.22]]) K.add(K.SPH, wool, e[0], e[1], e[2], e[3], e[3] * 0.9, e[3], true, K.hd);
        for (let i = 0; i < 9; i++) { const a = i / 9 * K.TAU; if (Math.cos(a) > 0.75) continue; K.add(K.SPH, wool, Math.sin(a) * 0.66, -0.42 + (i % 2) * 0.12, Math.cos(a) * 0.6, 0.26, 0.24, 0.26, true); }
        both((k) => {
          K.add(K.SPH, skin, k * 0.95, 0.12, 0.3, 0.26, 0.12, 0.12, true, K.hd).rotation.z = -k * 0.35;
          for (let i = 0; i < 4; i++) { const a = i / 4 * 4.4 + 1.2; K.add(K.SPH, horn, k * (0.78 + Math.cos(a) * 0.15), 0.5 + Math.sin(a) * 0.15, 0.4, 0.105 - i * 0.012, 0.105 - i * 0.012, 0.1, true, K.hd); }
          K.add(K.SPH, pink, k * 0.52, -0.2, 0.86, 0.1, 0.07, 0.05, false, K.hd);
        });
        K.eyes(0.33, 0.06, 1.0, 0.115, K.hd); K.add(K.SPH, K.NOSE, 0, -0.12, 1.1, 0.055, 0.04, 0.035, false, K.hd); K.mouth(-0.21, 1.08, 0.075, K.hd);
        K.tag('deco'); K.add(K.RING, K.part('#5cc9b4'), 0, -0.42, 0.1, 0.8, 0.86, 0.7, true).rotation.x = Math.PI / 2 + 0.05; K.add(K.SPH, K.GOLD, 0, -0.52, 0.94, 0.12, 0.12, 0.11, true); K.tag('');
      },
    },
    {
      type: { id: 'panda', name: '냠냠판다', icon: '🐼', r: 4.2, weight: 0.48, pick: 2, trait: 'calm', trick: '앞구르기', as: 'roll', color: '#fbf7f2', belly: '#ffffff', line: '또 대나무야? 좋아', badge: '#b9e3a4' },
      parts: [{ name: '귀', a: [0.44, 0.76, 0.04], b: [0.58, 1.0, 0.04], rad: 0.21, k: 1.15, twin: true }, { name: '대나무', a: [0.5, -0.45, 0.62], b: [0.66, 0.1, 0.6], rad: 0.1, k: 0.6 }],
      skin: { rim: '#17121f', brow: false, body: '#faf6f1', belly: '#ffffff', fluff: 0.5, thread: 'rgba(120,110,130,', figure: [0.86, 0.14, 0.04] }, hair: [1800, 0.04, 0.009],
      rig: ARM,
      paint(g, D) { patch(g, D, '#4b4558', [[-0.4, 0.09, 0.88, 0.235, 0.28, 0.5], [0.4, 0.09, 0.88, 0.235, 0.28, -0.5]]); cheeks(g, D, 0.68, -0.24, '255,110,140', 0.65); },
      build(K) {
        const fur = K.part(K.S.body), black = K.part('#4b4558'), pink = K.part('#ff9fb6');
        sit(K, { fur, belly: K.part('#ffffff'), arm: black, foot: black, pad: pink, w: 0.78, d: 0.74 });
        both((k) => { K.add(K.SPH, black, k * 0.62, 0.78, 0, 0.29, 0.29, 0.2, true, K.hd); K.add(K.SPH, K.WHITE, k * 0.36, 0.2, 0.985, 0.03, 0.035, 0.02, false, K.hd); });
        K.add(K.SPH, black, 0, -0.2, -0.02, 0.72, 0.16, 0.66, true);
        K.eyes(0.385, 0.12, 0.905, 0.115, K.hd); K.add(K.SPH, fur, 0, -0.12, 0.92, 0.21, 0.15, 0.14, false, K.hd); K.add(K.SPH, K.INK, 0, -0.05, 1.05, 0.08, 0.055, 0.05, false, K.hd); K.mouth(-0.17, 1.02, 0.085, K.hd);
        const st = K.part('#8fc765'), lf = K.part('#5fa84d');                  // 대나무
        for (let i = 0; i < 3; i++) K.add(K.CYL, st, 0.5 + i * 0.045, -0.36 + i * 0.22, 0.66, 0.055, 0.2, 0.055, true).rotation.z = -0.2;
        for (let i = 0; i < 2; i++) K.add(K.RING, lf, 0.523 + i * 0.045, -0.25 + i * 0.22, 0.66, 0.055, 0.055, 0.2).rotation.x = Math.PI / 2;
        for (const e of [[0.72, 0.1, -1.1], [0.52, 0.2, 0.5], [0.66, 0.24, -0.4]]) K.add(K.SPH, lf, e[0], e[1], 0.66, 0.06, 0.18, 0.03, true).rotation.z = e[2];
        K.add(K.SPH, fur, 0, -0.62, -0.76, 0.15, 0.15, 0.15, true);
      },
    },
    {
      type: { id: 'lion', name: '어흥왕', icon: '🦁', r: 4.2, weight: 0.46, pick: 1, trait: 'prank', trick: '사자 하품', as: 'bear', color: '#ffc357', belly: '#fff0cd', line: '내 갈기에 빗 세 개 부러졌어', badge: '#bfe0f7' },
      parts: [{ name: '갈기', a: [0.62, 0.66, 0], b: [0.88, 0.9, 0], rad: 0.24, k: 1.05, twin: true }, { name: '꼬리', a: [0.3, -0.52, -0.66], b: [0.5, -0.1, -1.0], rad: 0.14, k: 1.0 }],
      skin: { eye: '#c98a1c', body: '#ffbd4a', belly: '#fff0cd', fluff: 0.4, thread: 'rgba(160,90,20,', figure: [0.8, 0.16, 0.1] }, hair: [1700, 0.038, 0.008],
      rig: { arm: [0.68, -0.44, 0.2], lift: 0.9 },
      paint(g, D) { cheeks(g, D, 0.64, -0.14, '255,90,90', 0.65); for (const s of [-10, 0, 10]) D.stripe(g, s, 22, 42, 2, 'rgba(214,130,40,.7)'); },
      build(K) {
        const fur = K.part(K.S.body), cream = K.part(K.S.belly), mane = K.part('#c9682c'), mane2 = K.part('#e08a3c');
        sit(K, { fur, belly: cream, pad: cream, w: 0.76, d: 0.72 });
        for (let i = 0; i < 13; i++) { const a = i / 13 * K.TAU + 0.12, w = 0.33 + (i % 2) * 0.04; K.add(K.SPH, i % 2 ? mane : mane2, Math.cos(a) * 0.93, 0.04 + Math.sin(a) * 0.93, -0.05 - (i % 2) * 0.08, w, w, 0.3, true, K.hd); }
        K.add(K.HI, mane, 0, 0.02, -0.34, 1.0, 1.0, 0.72, true, K.hd);
        both((k) => { K.add(K.SPH, fur, k * 0.62, 0.86, 0.24, 0.23, 0.23, 0.13, true, K.hd); K.add(K.SPH, cream, k * 0.62, 0.85, 0.33, 0.13, 0.13, 0.07, false, K.hd); K.add(K.SPH, cream, k * 0.115, -0.15, 0.95, 0.175, 0.14, 0.13, false, K.hd); });
        K.eyes(0.39, 0.13, 0.9, 0.125, K.hd); K.add(K.SPH, K.part('#8a4a34'), 0, -0.04, 1.08, 0.1, 0.07, 0.06, false, K.hd); K.mouth(-0.17, 1.07, 0.1, K.hd);
        const t = K.add(K.SPH, fur, 0.4, -0.32, -0.84, 0.09, 0.4, 0.09, true); t.rotation.set(-0.5, 0, -0.3); K.add(K.SPH, mane, 0.5, 0.0, -1.02, 0.16, 0.19, 0.16, true);
      },
    },
    {
      type: { id: 'dino', name: '쿵룡이', icon: '🦖', r: 4.3, weight: 0.5, pick: 1, trait: 'active', trick: '쿵쿵 춤', as: 'waddle', color: '#6ccfa4', belly: '#fff2c4', line: '공룡 아니고 용이거든', badge: '#ffcf9a' },
      parts: [{ name: '등뿔', a: [0, 0.9, -0.2], b: [0, 1.22, -0.26], rad: 0.17, k: 0.9 }, { name: '꼬리', a: [0, -0.58, -0.66], b: [0, -0.5, -1.24], rad: 0.2, k: 1.15 }],
      skin: { eye: '#d07f2a', body: '#5fc79b', belly: '#fff2c4', fluff: 0.25, thread: 'rgba(25,110,80,', figure: [0.86, 0.14, 0.04] }, hair: [1400, 0.032, 0.008],
      rig: { arm: [0.6, -0.4, 0.34], lift: 0.7 },
      paint(g, D) {
        g.fillStyle = 'rgba(40,150,110,.5)';
        for (const e of [[0.7, 0.55, 0.35, 0.1], [0.82, 0.32, 0.4, 0.07], [-0.75, 0.52, 0.3, 0.12], [-0.6, 0.66, -0.5, 0.14], [0.6, 0.6, -0.55, 0.14]]) { const q = D.px(e[0], e[1], e[2]), sn = Math.max(Math.sin(q[1] / D.H * Math.PI), 0.3); g.beginPath(); g.ellipse(q[0], q[1], D.sizePx(e[3]) / sn, D.sizePx(e[3]), 0, 0, D.TAU); g.fill(); }
        cheeks(g, D, 0.66, -0.08, '255,120,130', 0.7);
      },
      build(K) {
        const fur = K.part(K.S.body), cream = K.part(K.S.belly), org = K.part('#ff9a4d');
        sit(K, { fur, belly: cream, pad: cream, w: 0.78, d: 0.74 });
        for (const y of [-0.36, -0.52, -0.68]) K.add(K.SPH, K.part('#f0dc9c'), 0, y, 0.655 - Math.abs(y + 0.5) * 0.35, 0.32, 0.018, 0.05);     // 배 주름
        K.add(K.SPH, fur, 0, -0.18, 0.84, 0.44, 0.28, 0.34, true, K.hd);                                                        // 넓은 주둥이
        both((k) => { K.add(K.SPH, K.LIP, k * 0.14, -0.06, 1.15, 0.03, 0.03, 0.02, false, K.hd); K.add(K.CONE, K.WHITE, k * 0.2, -0.36, 1.05, 0.045, 0.1, 0.045, false, K.hd).rotation.x = Math.PI; });
        K.add(K.ARC, K.LIP, 0, -0.2, 1.1, 0.2, 0.12, 0.09, false, K.hd).rotation.z = Math.PI;
        K.eyes(0.43, 0.2, 0.86, 0.125, K.hd);
        for (const e of [[1.02, 0.3, 0.13, 0.24, 0.3], [1.08, -0.02, 0.18, 0.34, 0], [0.92, -0.42, 0.17, 0.32, -0.5], [0.6, -0.78, 0.15, 0.28, -0.95]]) K.add(K.HORN, org, 0, e[0], e[1], e[2] * 0.6, e[3], e[2], true, K.hd).rotation.x = e[4];
        for (const e of [[-0.62, -0.72, 0.36], [-0.66, -0.96, 0.27], [-0.6, -1.16, 0.18], [-0.48, -1.28, 0.1]]) K.add(K.SPH, fur, 0, e[0], e[1], e[2], e[2], e[2], true);
        for (const e of [[-0.24, -0.76, 0.24], [-0.34, -1.0, 0.18]]) K.add(K.HORN, org, 0, e[0], e[1], 0.08, e[2], 0.12, true).rotation.x = -0.6;
      },
    },
    {
      type: { id: 'elephant', name: '뿌끼리', icon: '🐘', r: 4.7, weight: 0.62, pick: 1, trait: 'shy', trick: '씰룩 춤', as: 'waddle', color: '#8db4ea', belly: '#dcebff', line: '저 지금 여기 없어요', badge: '#ffc6d6' },
      parts: [{ name: '코', a: [0, -0.16, 0.98], b: [0, -0.46, 1.36], rad: 0.15, k: 1.25 }, { name: '큰 귀', a: [0.74, 0.22, 0], b: [1.24, 0.16, -0.02], rad: 0.26, k: 1.2, twin: true }],
      skin: { eye: '#4a6fd0', body: '#86aee8', belly: '#dcebff', fluff: 0.2, thread: 'rgba(45,80,140,', figure: [0.84, 0.16, 0.02] }, hair: [1200, 0.028, 0.007],
      rig: ARM,
      paint(g, D) { cheeks(g, D, 0.62, -0.18, '255,110,150', 0.75); },
      build(K) {
        const fur = K.part(K.S.body), pale = K.part(K.S.belly), pink = K.part('#ffb9cd');
        sit(K, { fur, belly: pale, pad: pale, w: 0.82, d: 0.78 });
        both((k) => {
          const e = K.add(K.SPH, fur, k * 1.06, 0.18, -0.06, 0.5, 0.56, 0.12, true, K.hd); e.rotation.set(0, -k * 0.3, k * 0.12);
          const f = K.add(K.SPH, pink, k * 1.08, 0.16, 0.03, 0.36, 0.42, 0.08, false, K.hd); f.rotation.set(0, -k * 0.3, k * 0.12);
          K.add(K.HORN, K.WHITE, k * 0.24, -0.34, 0.95, 0.06, 0.2, 0.06, true, K.hd).rotation.set(2.3, 0, 0);
          for (const j of [-1, 0, 1]) K.add(K.SPH, K.WHITE, k * 0.42 + j * 0.13, -0.92, 0.8, 0.05, 0.045, 0.03);
        });
        [[-0.08, 1.0, 0.2], [-0.2, 1.12, 0.185], [-0.34, 1.21, 0.17], [-0.46, 1.32, 0.155], [-0.5, 1.46, 0.145], [-0.42, 1.58, 0.14]].forEach((e) => K.add(K.SPH, fur, 0, e[0], e[1], e[2], e[2], e[2], true, K.hd));
        for (const e of [[-0.2, 1.12, 0.188], [-0.4, 1.265, 0.165]]) K.add(K.RING, K.part('#6f98d6'), 0, e[0], e[1], e[2], e[2], e[2] * 0.5, false, K.hd).rotation.x = 1.0;
        K.add(K.SPH, pink, 0, -0.35, 1.68, 0.08, 0.07, 0.05, false, K.hd);
        K.eyes(0.4, 0.14, 0.89, 0.105, K.hd);
        for (let i = 0; i < 5; i++) { const a = i / 5 * K.TAU; K.add(K.SPH, K.part('#ff8fb4'), 0.26 + Math.cos(a) * 0.12, 0.98 + Math.sin(a) * 0.05, 0.28 + Math.sin(a) * 0.1, 0.085, 0.05, 0.085, true, K.hd); }
        K.add(K.SPH, K.GOLD, 0.26, 1.02, 0.3, 0.07, 0.06, 0.07, false, K.hd);
        K.add(K.SPH, fur, 0, -0.4, -0.84, 0.05, 0.24, 0.05, true).rotation.x = 0.4;
      },
    },
  ];
  P.MORE_ODD = P.MORE_ODD || {}; Object.assign(P.MORE_ODD, P.TD({
    penguin: { name: '분홍 뒤뚱펭', to: '#ff8fb8' },
    fox: { name: '눈꽃 여우비', to: '#e6eef8' },
    puppy: { name: '초코 복멍이', to: '#9a6440', belly: '#f3dcc0' },
  }));
  P.MORE = {};
  P.dollKit = { both, sit, ARM, lobe, patch, cheeks };
  P.addDolls = (home, list, odd) => { for (const m of list) { P.TD(m.type); m.type.home = m.type.home || home; P.MORE[m.type.id] = m; P.TYPES.push(m.type); } Object.assign(P.MORE_ODD, P.TD(odd || {})); };
  for (const t of P.TYPES) t.home = 1;
  P.addDolls(1, MORE);
})();

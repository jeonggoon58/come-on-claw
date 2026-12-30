'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const moon = ({ on, mat, slab, shape }) => {
    const R = 0.27, r = 0.24, cx = 0.125, cy = 0.07, out = [], inn = [];
    for (let i = 0; i <= 64; i++) { const a = Math.atan2(cy, cx) + i / 64 * Math.PI * 2, x = Math.cos(a) * R, y = Math.sin(a) * R; if (Math.hypot(x - cx, y - cy) >= r) out.push([x, y]); }
    for (let i = 0; i <= 64; i++) { const a = Math.atan2(cy, cx) + i / 64 * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (Math.hypot(x, y) <= R) inn.push([x, y]); }
    on(slab(shape(out.concat(inn.reverse())), 0.05, 0.014), 'gold', mat(0.01, 0, 0.07));
  };
  const gem = ({ on, mat, slab, shape }) => {
    on(slab(shape([[-0.15, 0.17], [0.15, 0.17], [0.27, 0.05], [0, -0.24], [-0.27, 0.05]]), 0.06, 0.03), 'mark', mat(0, 0, 0.06));
    on(slab(shape([[-0.09, 0.05], [0.09, 0.05], [0, -0.16]]), 0.03, 0.012), 'badge', mat(0, 0, 0.13));
  };
  const L = [
    { id: '', name: '기본 집게', price: 0, look: { coat: 0xf2307e, glow: 0x3c0620, trim: 0x7fdcc6, badge: 0x3a1c78, tint: [1, 0.36, 0.62], emblem: moon, awn: true, cap: 0xfff1d8 } },
    { id: 'snow', name: '눈꽃 집게', price: 500, look: { coat: 0x2f86dc, glow: 0x061f45, trim: 0xe9fbff, badge: 0xffffff, tint: [0.42, 0.74, 1], emblem: 'flake', cap: 0xffffff } },
    { id: 'shell', name: '조개 집게', price: 700, look: { coat: 0xff6a4a, glow: 0x471006, trim: 0xfff0b8, badge: 0xfff6dd, tint: [1, 0.55, 0.36], emblem: 'shell', belt: 0xfffaf0 } },
    { id: 'choco', name: '초코 집게', price: 900, look: { coat: 0x8f4e34, glow: 0x24100a, trim: 0xffd1e3, badge: 0xfff3dc, tint: [1, 0.5, 0.72], emblem: 'heart', cap: 0xff86b4, sprinkle: true } },
    { id: 'planet', name: '행성 집게', price: 1200, look: { coat: 0x5a35d8, glow: 0x170650, trim: 0x8ff2ff, badge: 0x241a68, tint: [0.62, 0.5, 1], emblem: 'planet' } },
    { id: 'shroom', name: '버섯 집게', price: 1500, look: {
      coat: 0x3f9d4e, glow: 0x08240f, trim: 0xffe9bd, badge: 0xfff6e4, tint: [0.5, 0.86, 0.46], cap: 0xe8403c, sprinkle: true,
      emblem: ({ THREE, on, mat, BALL, ROD }) => {
        on(ROD, 'trim', mat(0, -0.1, 0.09, 0, 0, 0, 0.075, 0.2, 0.05));
        on(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 'icing', mat(0, -0.02, 0.09, 0, 0, 0, 0.25, 0.23, 0.09));
        for (const [x, y, r] of [[-0.1, 0.06, 0.045], [0.09, 0.05, 0.04], [0.01, 0.13, 0.045]]) on(BALL, 'badge', mat(x, y, 0.165, 0, 0, 0, r, r, 0.025));
      },
    } },
    { id: 'sun', name: '태양 집게', price: 1800, look: {
      coat: 0x12a199, glow: 0x03302f, trim: 0xffcf7a, badge: 0xfff2d6, tint: [1, 0.76, 0.36], cap: 0xf7b951,
      emblem: ({ on, mat, BALL, ROD, TAU }) => {
        on(BALL, 'gold', mat(0, 0, 0.1, 0, 0, 0, 0.14, 0.14, 0.09));
        for (let i = 0; i < 12; i++) on(ROD, i % 2 ? 'mark' : 'gold', mat(0, 0, 0.08, 0, 0, i / 12 * TAU).multiply(mat(0, 0.235, 0, 0, 0, 0, 0.026, i % 2 ? 0.06 : 0.1, 0.026)));
      },
    } },
    { id: 'wheel', name: '관람차 집게', price: 2200, look: {
      coat: 0x35c493, glow: 0x05301f, trim: 0xb48cff, badge: 0x3b1a68, tint: [0.62, 1, 0.84], cap: 0xf4f0ff,
      emblem: ({ THREE, on, mat, BALL, ROD, TAU }) => {
        on(new THREE.TorusGeometry(0.22, 0.03, 8, 32), 'trim', mat(0, 0, 0.09));
        for (let i = 0; i < 4; i++) on(ROD, 'trim', mat(0, 0, 0.08, 0, 0, i / 4 * Math.PI, 0.018, 0.42, 0.018));
        for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; on(BALL, i % 2 ? 'gold' : 'mark', mat(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.11, 0, 0, 0, 0.055, 0.055, 0.05)); }
        on(BALL, 'gold', mat(0, 0, 0.1, 0, 0, 0, 0.07, 0.07, 0.06));
      },
    } },
    { id: 'taegeuk', name: '삼태극 집게', price: 2600, look: {
      coat: 0xc42f35, glow: 0x34070c, trim: 0x3fae8a, badge: 0xfff1d4, tint: [1, 0.62, 0.36], belt: 0xffd98c,
      emblem: ({ THREE, on, mat, slab, ROD }) => {
        const R = 0.31, r = R / 2, T3 = Math.PI * 2 / 3;
        ['mark', 'trim', 'gold'].forEach((k, i) => {
          const s = new THREE.Shape(), a = i * T3 + Math.PI / 2, b = a + T3, c = Math.cos, d = Math.sin;
          s.moveTo(0, 0);
          s.absarc(c(a) * r, d(a) * r, r, a + Math.PI, a, false);
          s.absarc(0, 0, R, a, b, false);
          s.absarc(c(b) * r, d(b) * r, r, b, b + Math.PI, true);
          on(slab(s, 0.035, 0.012), k, mat(0, 0, 0.06));
        });
        on(ROD, 'badge', mat(0, 0, 0.1, Math.PI / 2, 0, 0, 0.05, 0.06, 0.05));
      },
    } },
    { id: 'crown', name: '왕관 집게', price: 3200, look: {
      coat: 0xfff0ee, glow: 0x3a1c28, trim: 0xff8fb2, badge: 0xffa3bf, tint: [1, 0.74, 0.8], belt: 0xffffff,
      emblem: ({ on, mat, slab, shape, BALL, ROD }) => {
        on(slab(shape([[-0.22, -0.15], [0.22, -0.15], [0.27, 0.12], [0.12, 0], [0, 0.2], [-0.12, 0], [-0.27, 0.12]]), 0.05, 0.028), 'gold', mat(0, 0, 0.06));
        for (const [x, y, r] of [[-0.27, 0.15, 0.05], [0, 0.24, 0.06], [0.27, 0.15, 0.05]]) on(BALL, 'mark', mat(x, y, 0.1, 0, 0, 0, r, r, r));
        on(ROD, 'mark', mat(0, -0.1, 0.13, 0, 0, Math.PI / 2, 0.028, 0.4, 0.028));
      },
    } },
    { id: 'gold', name: '황금 집게', price: 6000, look: { coat: 0xffbe2e, glow: 0x3a2000, trim: 0xfff0b8, badge: 0x4b2596, mark: 0x7ff0e2, tint: [1, 0.72, 0.24], emblem: gem, chrome: 0xffdc8a, metal: true, belt: 0xfff3d2 } },
  ];
  Object.assign(P.EN = P.EN || {}, {
    '기본 집게': 'Classic', '눈꽃 집게': 'Snowflake', '조개 집게': 'Seashell', '초코 집게': 'Choco', '행성 집게': 'Planet', '버섯 집게': 'Mushroom',
    '태양 집게': 'Sun', '관람차 집게': 'Ferris Wheel', '삼태극 집게': 'Taegeuk', '왕관 집게': 'Crown', '황금 집게': 'Golden',
  });
  if (P.TD) P.TD(L);
  P.CLAWS = L;
  P.clawLook = (id) => (L.find((c) => c.id === (id === undefined ? P.me && !P.autoTest ? P.me.claw : '' : id)) || L[0]).look;

  let env = null;
  function sky(THREE) {      // 쇠에 비칠 밝은 방
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'), r = q.createLinearGradient(0, 0, 0, 128);
    for (const [t, k] of [[0, '#ffffff'], [0.4, '#f3f1ff'], [0.52, '#b9b2dc'], [0.6, '#7d74a8'], [0.68, '#d9d3f0'], [1, '#fff4ea']]) r.addColorStop(t, k);
    q.fillStyle = r; q.fillRect(0, 0, 256, 128); q.fillStyle = '#ffffff'; for (const x of [22, 92, 160, 222]) q.fillRect(x, 16, 22, 34);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t;
  }
  P.claw3d = function (THREE, id) {
    env = env || sky(THREE);
    const look = P.clawLook(id), K = 0.86, HY = -0.138, S = [1, -0.55], dirs = P.DIRS, g = new THREE.Group();      // K·HY·S = claw_rig.js 의 크기와 경첩 자리
    const m = (c, rough, metal, k, glow) => { const q = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, envMap: env, envMapIntensity: k }); if (glow) q.emissive = new THREE.Color(glow); return q; };
    const shine = look.metal ? 0.85 : 0.05, coat = m(look.coat, 0.22, shine, look.metal ? 1.2 : 0.75, look.glow), chrome = m(look.chrome || 0xf2f5fc, 0.15, 1, 1.15), gold = m(0xffc94d, 0.24, 1, 1.1), dark = m(0x2a2140, 0.35, 0.3, 0.7), blade = m(look.chrome || 0xf2f5fc, 0.15, 1, 1.15);
    blade.vertexColors = true;
    const M = { coat, chrome, gold, steel: chrome, dark, coil: dark, led: new THREE.MeshBasicMaterial({ color: 0x9ff2df }), lens: new THREE.MeshBasicMaterial({ color: 0x9ff2df }), trim: m(look.trim, 0.3, 0.05, 0.75), badge: m(look.badge, 0.35, 0.05, 0.75), mark: m(look.mark || look.coat, 0.3, 0.05, 0.75, look.mark ? 0 : look.glow), icing: m(look.cap || 0xffffff, 0.42, 0.05, 0.75, 0x1c1216), blade };
    const kit = P.clawKit(THREE, dirs, look, { x: S[0] / K, y: (S[1] - HY) / K }), prong = P.clawProng(THREE, look);
    const put = (parts, y, h) => { const o = new THREE.Group(); for (const k in parts) o.add(new THREE.Mesh(parts[k], M[k])); o.scale.set(K, K * (h || 1), K); o.position.y = y; g.add(o); };
    put(kit.hub, HY); put(kit.cap, HY + 1.5 * K, 0.55);
    for (const d of dirs) {
      const arm = new THREE.Group(), f = new THREE.Group(); arm.position.set(d.x * S[0], S[1], d.z * S[0]);
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(d.x, 0, d.z), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-d.z, 0, d.x)));
      for (const k in prong) f.add(new THREE.Mesh(prong[k], M[k])); f.rotation.z = 0.62; arm.scale.setScalar(0.62); arm.add(f); g.add(arm);
    }
    return g;
  };
})();

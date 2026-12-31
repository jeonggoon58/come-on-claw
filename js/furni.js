'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const TAU = Math.PI * 2, HP = Math.PI / 2;
  const C = { cream: 0xfff1df, pink: 0xff9db8, rose: 0xf27d9c, hot: 0xf0498c, mint: 0x8fdccd, teal: 0x5fbfb0, gold: 0xffcf5c, lilac: 0xb9a5e6, plum: 0x6a549f, wood: 0xdba878, dark: 0xb27c53, white: 0xfffaf4, leaf: 0x6fc27f, red: 0xf2566b, sky: 0x7fd0f2, navy: 0x3a3478 };

  const F = (id, name, cat, kind, price, lv, tops) => ({ id, name, cat, kind, price, lv, tops: tops || null });
  P.FCATS = [['seat', '침대·의자'], ['table', '탁자·수납'], ['light', '조명'], ['prop', '소품'], ['rug', '깔개'], ['hang', '벽 장식']];
  const L = P.FURNI = [
    F('bed', '달별 침대', 'seat', 'floor', 300, 1, [{ y: 6.2, b: [-2.8, 7.2, -2.6, 2.6] }]),
    F('cloud', '구름 소파', 'seat', 'floor', 320, 2, [{ y: 4.8, b: [-5.4, 5.4, -0.2, 2.6] }]),
    F('berry', '딸기 의자', 'seat', 'floor', 160, 3, [{ y: 5.3, b: [-0.8, 0.8, -0.8, 0.8] }]),
    F('tipi', '줄무늬 텐트', 'seat', 'floor', 380, 5),
    F('igloo', '이글루', 'seat', 'floor', 520, 8),
    F('beach', '파라솔 의자', 'seat', 'floor', 480, 12, [{ y: 3, b: [-1.4, 1.4, 0, 3] }]),
    F('shell', '조개 침대', 'seat', 'floor', 680, 13, [{ y: 4.5, b: [-4.4, 4.4, -0.6, 3] }]),
    F('donut', '도넛 소파', 'seat', 'floor', 560, 15, [{ y: 4.5, b: [-2, 2, -2, 2] }]),
    F('rocketbed', '로켓 침대', 'seat', 'floor', 900, 19, [{ y: 6.4, b: [-3, 6, -1.9, 1.9] }]),
    F('drawer', '민트 서랍장', 'table', 'floor', 220, 1, [{ y: 13.7, b: [-7.2, 7.2, -2.4, 2.4] }]),
    F('tea', '동그란 찻상', 'table', 'floor', 120, 1, [{ y: 5.6, b: [-4, 4, -4, 4] }]),
    F('toybox', '장난감 상자', 'table', 'floor', 200, 2),
    F('books', '책장', 'table', 'floor', 340, 4, [{ y: 19, b: [-5, 5, -1, 1] }]),
    F('stairs', '계단 진열대', 'table', 'floor', 420, 5, [{ y: 3, b: [-7, 7, 2.2, 5] }, { y: 6, b: [-7, 7, -1.5, 1.4] }, { y: 9, b: [-7, 7, -5, -2.2] }]),
    F('case', '인형 장식장', 'table', 'floor', 620, 7, [{ y: 1.4, b: [-5, 5, -1.2, 1.4] }, { y: 8.6, b: [-5, 5, -1.2, 1.4] }, { y: 15.8, b: [-5, 5, -1.2, 1.4] }, { y: 23, b: [-5, 5, -1.2, 1.2] }]),
    F('stand', '응원석', 'table', 'floor', 720, 3, [{ y: 2.6, b: [-11, 11, 3.4, 5.4] }, { y: 5.6, b: [-11, 11, 0, 1.8] }, { y: 8.6, b: [-11, 11, -3.4, -1.6] }, { y: 11.6, b: [-11, 11, -6.8, -5] }]),
    F('case2', '대형 진열장', 'table', 'floor', 980, 9, [{ y: 1.6, b: [-9.6, 9.6, -1.2, 1.6] }, { y: 9, b: [-9.6, 9.6, -1.2, 1.6] }, { y: 16.4, b: [-9.6, 9.6, -1.2, 1.6] }, { y: 23.8, b: [-9.6, 9.6, -1.2, 1.4] }]),
    F('fire', '벽난로', 'table', 'floor', 650, 9, [{ y: 12.6, b: [-6, 6, -1.2, 1.6] }]),
    F('chest', '보물 상자', 'table', 'floor', 420, 11),
    F('piano', '장난감 피아노', 'table', 'floor', 600, 14, [{ y: 11, b: [-5.4, 5.4, -2.2, -0.6] }]),
    F('cake', '케이크 탁자', 'table', 'floor', 460, 16, [{ y: 5.7, b: [-3.2, 3.2, -3.2, 3.2] }]),
    F('moonlamp', '달 조명', 'light', 'small', 90, 1),
    F('mush', '버섯 조명', 'light', 'small', 140, 2),
    F('starlamp', '별 스탠드', 'light', 'floor', 240, 4),
    F('snowlamp', '눈토끼 조명', 'light', 'small', 220, 8),
    F('lightho', '꼬마 등대', 'light', 'floor', 380, 12),
    F('candylamp', '사탕 가로등', 'light', 'floor', 340, 15),
    F('planet', '행성 조명', 'light', 'small', 420, 20),
    F('plant', '초록 화분', 'prop', 'small', 60, 1),
    F('blocks', '나무 블록', 'prop', 'small', 50, 1),
    F('ball', '비치볼', 'prop', 'small', 50, 1),
    F('starcush', '별 쿠션', 'prop', 'small', 50, 1),
    F('heart', '하트 쿠션', 'prop', 'small', 60, 1),
    F('gift', '선물 상자', 'prop', 'small', 70, 1),
    F('train', '꼬마 기차', 'prop', 'small', 200, 3),
    F('music', '오르골', 'prop', 'small', 180, 4),
    F('machine', '미니 뽑기 기계', 'prop', 'floor', 700, 6),
    F('snowman', '눈사람', 'prop', 'small', 160, 8),
    F('tree', '크리스마스 트리', 'prop', 'floor', 480, 9),
    F('castle', '모래성', 'prop', 'small', 200, 11),
    F('palm', '야자나무', 'prop', 'floor', 380, 12),
    F('cotton', '솜사탕', 'prop', 'small', 130, 15),
    F('cookie', '과자 집', 'prop', 'floor', 620, 16),
    F('rocket', '장난감 로켓', 'prop', 'floor', 560, 19),
    F('scope', '망원경', 'prop', 'floor', 460, 21),
    Object.assign(F('moontower', '달 탑', 'prop', 'floor', 0, 1), { gift: 1 }),      // 인형 탑 50층의 상. 상점에서 팔지 않는다(tower.js)
    F('rugmoon', '달 깔개', 'rug', 'rug', 120, 1),
    F('rugheart', '하트 깔개', 'rug', 'rug', 130, 1),
    F('rugrain', '무지개 깔개', 'rug', 'rug', 200, 3),
    F('rugsnow', '눈꽃 깔개', 'rug', 'rug', 240, 8),
    F('rugfish', '물고기 깔개', 'rug', 'rug', 240, 12),
    F('rugcookie', '쿠키 깔개', 'rug', 'rug', 240, 15),
    F('ruggal', '은하수 깔개', 'rug', 'rug', 320, 19),
    F('window', '달빛 창문', 'hang', 'hang', 180, 1),
    F('shelf', '벽 선반', 'hang', 'hang', 140, 1, [{ y: 1, b: [-0.6, 7.4, -1, 1] }]),
    F('framechick', '삐아리 액자', 'hang', 'hang', 70, 1),
    F('framemoon', '달밤 액자', 'hang', 'hang', 80, 1),
    F('bulbs', '줄 전구', 'hang', 'fix', 150, 1),
    F('garland', '별 가랜드', 'hang', 'hang', 90, 1),
    F('clock', '구름 시계', 'hang', 'hang', 150, 2),
    F('mirror', '하트 거울', 'hang', 'hang', 160, 3),
    F('shelf2', '긴 벽 선반', 'hang', 'hang', 260, 6, [{ y: 1, b: [-8.6, 8.6, -1, 1] }]),
    F('cubby', '구름 수납장', 'hang', 'hang', 540, 5, [{ y: 0.9, b: [-7, 7, -0.6, 1.4] }, { y: 7.9, b: [-7, 7, -0.6, 1.4] }, { y: 14.8, b: [-5.4, 5.4, -0.6, 1.2] }]),
    F('win2', '눈꽃 창문', 'hang', 'hang', 320, 8),
    F('win3', '바다 창문', 'hang', 'hang', 320, 12),
    F('win4', '과자 나라 창문', 'hang', 'hang', 320, 15),
    F('win5', '우주 창문', 'hang', 'hang', 380, 19),
    F('w_base0', '라벤더 벽', 'wall', 'paper', 0, 1), F('w_base1', '크림 벽', 'wall', 'paper', 0, 1), F('w_base2', '연분홍 벽', 'wall', 'paper', 0, 1), F('w_base3', '초록 벽', 'wall', 'paper', 0, 1), F('w_base4', '연보라 벽', 'wall', 'paper', 0, 1),
    F('f_base1', '오크 마루', 'floor', 'paper', 0, 1), F('f_base2', '연민트 바닥', 'floor', 'paper', 0, 1), F('f_base3', '호두 마루', 'floor', 'paper', 0, 1), F('f_base4', '연분홍 바닥', 'floor', 'paper', 0, 1),
    F('w_moon', '달별 벽지', 'wall', 'paper', 90, 1),
    F('w_heart', '하트 벽지', 'wall', 'paper', 100, 1),
    F('w_mint', '민트 체크', 'wall', 'paper', 100, 1),
    F('w_cloud', '구름 벽지', 'wall', 'paper', 160, 3),
    F('w_berry', '딸기 벽지', 'wall', 'paper', 160, 5),
    F('w_snow', '눈꽃 벽지', 'wall', 'paper', 220, 8),
    F('w_wave', '파도 벽지', 'wall', 'paper', 220, 12),
    F('w_candy', '사탕 줄무늬', 'wall', 'paper', 220, 15),
    F('w_star', '별자리 벽지', 'wall', 'paper', 300, 19),
    F('f_wood', '나무 마루', 'floor', 'paper', 0, 1),
    F('f_white', '하얀 마루', 'floor', 'paper', 100, 1),
    F('f_check', '체크 타일', 'floor', 'paper', 140, 2),
    F('f_grass', '풀밭 카펫', 'floor', 'paper', 180, 4),
    F('f_snow', '얼음 바닥', 'floor', 'paper', 220, 8),
    F('f_sand', '모래 바닥', 'floor', 'paper', 220, 12),
    F('f_waffle', '와플 바닥', 'floor', 'paper', 240, 15),
    F('f_space', '은하수 바닥', 'floor', 'paper', 320, 19),
  ];
  P.TD(P.FCATS); P.TD(L);
  const dear = (f) => { f.price = Math.round(f.price * (f.lv < 14 ? 1 : f.lv < 20 ? 1.3 : f.lv < 27 ? 1.6 : 2) / 10) * 10; };
  L.forEach(dear);
  const LATER = { 14: 13, 15: 14, 16: 15, 17: 16, 18: 17, 19: 18, 20: 17, 21: 18, 22: 19, 23: 20, 24: 22, 25: 23, 26: 25, 27: 21, 28: 22, 29: 24, 30: 26, 31: 28, 32: 30, 33: 33, 34: 36 };
  const NOW = [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 12, 13, 13, 14, 15, 16, 16, 17, 18, 19, 20, 20, 21, 22, 23, 23, 24], now = (f) => { f.lv = NOW[f.lv || 1]; };
  L.forEach(now);
  const SIZE = { RX: 46, Z0: -20, ZF: 38, H: 44, W: 27, HV: 32, el: 0.42, cy: 11.5 };
  P.roomSize = Object.assign({}, SIZE);
  const def = (id) => L.find((f) => f.id === id);

  let THREE = null, g = null, flatM = null, glowM = null, fineM = null, haloM = null, seed = 11, mv = '';      // mv: 지금 만드는 조각이 움직이는 덩어리면 그 이름(K.move). 인형이 쓰는 그네, 회전목마(room_use.js)
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function put(geo, c, x, y, z, rx, ry, rz) {
    const o = new THREE.Mesh(geo, c && c.isMaterial ? c : flatM);
    if (!(c && c.isMaterial)) o.userData.c = c; if (mv) o.userData.mv = mv;
    o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o);
    return o;
  }
  function B(w, h, d, r, c, x, y, z, rx, ry, rz) {      // 모서리가 둥근 상자. y 는 바닥
    const b = Math.min(r, w / 2.01, h / 2.01, d / 2.01), W = w - 2 * b, D = d - 2 * b, s = new THREE.Shape(), q = Math.min(b, W / 2, D / 2);
    s.moveTo(-W / 2 + q, -D / 2); s.lineTo(W / 2 - q, -D / 2); s.quadraticCurveTo(W / 2, -D / 2, W / 2, -D / 2 + q);
    s.lineTo(W / 2, D / 2 - q); s.quadraticCurveTo(W / 2, D / 2, W / 2 - q, D / 2); s.lineTo(-W / 2 + q, D / 2);
    s.quadraticCurveTo(-W / 2, D / 2, -W / 2, D / 2 - q); s.lineTo(-W / 2, -D / 2 + q); s.quadraticCurveTo(-W / 2, -D / 2, -W / 2 + q, -D / 2);
    const e = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: b > 0.7 ? 4 : 2, curveSegments: b > 0.7 ? 5 : 3 });
    e.rotateX(-HP); e.translate(0, b, 0);
    return put(e, c, x, y, z, rx, ry, rz);
  }
  const CY = (r0, r1, h, c, x, y, z, rx, rz, n) => { const e = new THREE.CylinderGeometry(r0, r1, h, n || 22); return put(e, c, x, y + (rx || rz ? 0 : h / 2), z, rx, 0, rz); };
  const S = (r, c, x, y, z, sx, sy, sz, rz) => { const o = put(new THREE.SphereGeometry(r, r > 2 ? 26 : r > 0.8 ? 18 : 10, r > 2 ? 18 : r > 0.8 ? 12 : 7), c, x, y, z, 0, 0, rz); o.scale.set(sx || 1, sy || sx || 1, sz || sx || 1); return o; };
  const H = (r, c, x, y, z, sy) => { const o = put(new THREE.SphereGeometry(r, 28, 12, 0, TAU, 0, HP), c, x, y, z); o.scale.y = sy || 1; return o; };
  const N = (r, h, c, x, y, z, rx, rz, n) => put(new THREE.ConeGeometry(r, h, n || 22), c, x, y + (rx || rz ? 0 : h / 2), z, rx, 0, rz);
  const T = (R, r, c, x, y, z, rx, ry) => put(new THREE.TorusGeometry(R, r, 10, 32), c, x, y, z, rx, ry);
  const E = (shape, d, b, c, x, y, z, rx, ry, rz) => { const e = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 9 }); e.translate(0, 0, -d / 2); return put(e, c, x, y, z, rx, ry, rz); };
  function puff(shape, d, b, c, x, y, z, rx) {
    const e = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 7, curveSegments: 14 }), p = e.attributes.position, n = e.attributes.normal, m = {};
    e.translate(0, 0, -d / 2);
    const key = (i) => p.getX(i).toFixed(2) + ',' + p.getY(i).toFixed(2) + ',' + p.getZ(i).toFixed(2);
    for (let i = 0; i < p.count; i++) { const a = m[key(i)] || (m[key(i)] = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
    for (let i = 0; i < p.count; i++) { const a = m[key(i)], l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
    return put(e, c, x, y, z, rx);
  }
  const au = (c) => ({ c, m: 'metal' }), gl = (c) => ({ c, m: 'gloss' }), vi = (c) => ({ c, m: 'glass' });
  const poly = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); }); s.closePath(); return s; };
  const starS = (r, k, n) => { n = n || 5; const a = []; for (let i = 0; i < n * 2; i++) { const t = i / n / 2 * TAU + HP, q = i % 2 ? r * k : r; a.push([Math.cos(t) * q, Math.sin(t) * q]); } return poly(a); };
  const heartS = (r) => { const s = new THREE.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.6, -r * 0.05, -r * 0.95, r * 1.15, 0, r * 0.42); s.bezierCurveTo(r * 0.95, r * 1.15, r * 1.6, -r * 0.05, 0, -r); return s; };
  function moonS(r) {
    const a = [];
    for (let i = 0; i <= 24; i++) { const t = 0.75 + i / 24 * (TAU - 1.5); a.push([Math.cos(t) * r, Math.sin(t) * r]); }
    const ex = Math.cos(0.75) * r, ey = Math.sin(0.75) * r, cx = r * 0.5, q = Math.hypot(ex - cx, ey), a0 = Math.atan2(ey, ex - cx);
    for (let i = 1; i < 20; i++) { const t = -a0 - i / 20 * (TAU - 2 * a0); a.push([cx + Math.cos(t) * q, Math.sin(t) * q]); }
    return poly(a);
  }
  function umb(R, h, x, y, z, c1, c2, rz) { for (let i = 0; i < 8; i++) { const o = put(new THREE.ConeGeometry(R, h, 4, 1, true, i / 8 * TAU, TAU / 8), i % 2 ? c1 : c2, x, y, z, 0, 0, rz); o.castShadow = true; } }
  const both = (f) => { f(-1); f(1); };

  function sheet(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
  function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  const pic = (w, h, draw, basic) => basic ? new THREE.MeshBasicMaterial({ map: tex(sheet(w, h, draw)) }) : new THREE.MeshStandardMaterial({ map: tex(sheet(w, h, draw)), roughness: 0.95 });
  const face = (w, h, m, x, y, z, rx) => put(new THREE.PlaneGeometry(w, h), m, x, y, z, rx);
  const dot = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); };
  const star = (q, x, y, r, c, turn, k) => { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - HP + (turn || 0), v = i % 2 ? r * (k || 0.5) : r; q.lineTo(x + Math.cos(a) * v, y + Math.sin(a) * v); } q.closePath(); q.fill(); };
  function moon(q, x, y, r, c) { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0.75, TAU - 0.75); const ex = Math.cos(0.75) * r, ey = Math.sin(0.75) * r, cx = r * 0.5, v = Math.hypot(ex - cx, ey), a0 = Math.atan2(ey, ex - cx); q.arc(x + cx, y, v, -a0, a0, true); q.closePath(); q.fill(); }
  const heart = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.moveTo(x, y + r); q.bezierCurveTo(x - r * 1.6, y + r * 0.05, x - r * 0.95, y - r * 1.15, x, y - r * 0.42); q.bezierCurveTo(x + r * 0.95, y - r * 1.15, x + r * 1.6, y + r * 0.05, x, y + r); q.fill(); };
  const flake = (q, x, y, r, c, w) => { q.strokeStyle = c; q.lineWidth = w; q.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, u = Math.cos(a), v = Math.sin(a); q.beginPath(); q.moveTo(x, y); q.lineTo(x + u * r, y + v * r); for (const k of [-0.6, 0.6]) { q.moveTo(x + u * r * 0.58, y + v * r * 0.58); q.lineTo(x + u * r * 0.58 + Math.cos(a + k) * r * 0.32, y + v * r * 0.58 + Math.sin(a + k) * r * 0.32); } q.stroke(); } };
  const wool = (q, w) => { q.globalAlpha = 0.09; for (let i = 0; i < 5000; i++) { q.fillStyle = i % 2 ? '#ffffff' : '#3a2450'; q.fillRect(rnd() * w, rnd() * w, 2, 6); } q.globalAlpha = 1; };

  function round(R, draw) {
    CY(R, R, 0.2, C.cream, 0, 0, 0);
    const o = put(new THREE.CircleGeometry(R, 64), pic(1024, 1024, (q, w) => { draw(q, w / 2); wool(q, w); }), 0, 0.22, 0, -HP); o.userData.rug = true;
  }
  function win(back, cloth) {
    const w = 14, h = 16;
    face(w, h, pic(448, 512, back, true), 0, h / 2, 0.15);
    both((k) => B(1.2, h + 2.2, 1.6, 0.4, C.white, k * (w / 2 + 0.3), -1.1, 0.7));
    B(w + 1.8, 1.2, 1.6, 0.4, C.white, 0, h - 0.1, 0.7); B(0.6, h, 0.8, 0.25, C.white, 0, 0, 0.5); B(w, 0.6, 0.8, 0.25, C.white, 0, h * 0.5, 0.5); B(w + 4, 1.1, 3.4, 0.4, C.white, 0, -1.6, 1.4);
    both((k) => {
      const geo = new THREE.PlaneGeometry(1, 1, 30, 12), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i), tie = Math.exp(-Math.pow((v - 0.66) / 0.17, 2)), wide = 5.6 * (1 - 0.5 * tie) * (1 - 0.12 * v);
        p.setXYZ(i, k * (w / 2 + 1.9 - u * wide), h + 1.6 - v * (h + 4.2), 2.2 + Math.sin(u * TAU * 5) * 0.42 * (1 - 0.4 * tie));
      }
      geo.computeVertexNormals(); put(geo, cloth);
      const t = T(1.45, 0.28, C.gold, k * (w / 2 + 0.5), h + 1.6 - 0.66 * (h + 4.2), 2.2, HP); t.scale.y = 0.6;
      S(0.8, C.gold, k * (w / 2 + 2.9), h + 1.9, 2.2);
    });
    CY(0.3, 0.3, w + 5.6, C.gold, 0, h + 1.9, 2.2, 0, HP, 12);
  }
  const scene = (n) => (q, W, V) => { const k = W / 512; q.scale(k, k); q.translate(0, n === 5 ? -40 : -88); P.STAGES[n - 1].look.back(q, 512, 672); };
  const frame = (c, bg, draw) => { B(7, 7, 0.9, 0.35, c, 0, 0, 0.3); face(5.6, 5.6, pic(256, 256, (q) => { q.fillStyle = bg; q.fillRect(0, 0, 256, 256); draw(q); }), 0, 3.5, 0.82); };
  const wood = (q, w, h, tone, ln) => {
    for (let i = 0; i < 6; i++) {
      const x = i * w / 6, cut = Math.floor(rnd() * h);
      for (const [y, l] of [[0, cut], [cut, h - cut]]) { q.fillStyle = tone[Math.floor(rnd() * 4)]; q.fillRect(x, y, w / 6, l); }
      q.strokeStyle = ln + '0.16)'; q.lineWidth = 1.3;
      for (let j = 0; j < 7; j++) { const v = x + 8 + rnd() * (w / 6 - 16), s = (rnd() - 0.5) * 12; q.beginPath(); q.moveTo(v, 0); q.bezierCurveTo(v + s, h * 0.33, v - s, h * 0.66, v, h); q.stroke(); }
      q.fillStyle = ln + '0.4)'; q.fillRect(x, 0, 2, h); q.fillRect(x, cut, w / 6, 2);
    }
  };

  const grid = (n, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5 + (j % 2) * 0.5) / n * 512 % 512, y = (j + 0.5) / n * 512; f(x, y, i, j); if (x < 1) f(x + 512, y, i, j); } };      // 가장자리에 걸친 무늬는 맞은편에도 그려야 이어진다
  const fillAll = (q, c) => { q.fillStyle = c; q.fillRect(0, 0, 512, 512); };
  const plain = (a, b) => (q) => { fillAll(q, a); q.fillStyle = b; for (let i = 0; i < 4; i++) q.fillRect(i * 128, 0, 64, 512); };
  const tiles = (a, b, line) => (q) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { q.fillStyle = (i + j) % 2 ? a : b; q.fillRect(i * 128, j * 128, 128, 128); q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(i * 128 + 8, j * 128 + 8, 112, 8); q.strokeStyle = line; q.lineWidth = 3; q.strokeRect(i * 128, j * 128, 128, 128); } };
  const PAPER = {
    w_base0: plain('#a794de', '#ab99e1'), w_base1: plain('#fdf0dd', '#fff4e4'), w_base2: plain('#ffe6e6', '#ffebea'), w_base3: plain('#2d7a6c', '#307f71'), w_base4: plain('#b9a2e6', '#bea8e9'),
    f_base1(q) { wood(q, 512, 512, ['#e9c79c', '#e3bf92', '#edcea6', '#dfb989'], 'rgba(130,82,46,'); }, f_base2: tiles('#cdeade', '#d6efe5', 'rgba(120,180,160,.35)'), f_base3(q) { wood(q, 512, 512, ['#9c6a4a', '#956344', '#a37151', '#8e5d3f'], 'rgba(60,30,18,'); }, f_base4: tiles('#f0bfd6', '#f3c8dc', 'rgba(190,110,150,.3)'),
    w_moon(q) { fillAll(q, '#a08bdc'); q.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 4; i++) q.fillRect(i * 128, 0, 64, 512); grid(4, (x, y, i, j) => { if ((i + j) % 3 === 0) moon(q, x, y, 15, '#fff0c4'); else if ((i + j) % 3 === 1) star(q, x, y, 13, '#fbe3f0', 0.2); else dot(q, x, y, 5, '#e8dcfb'); }); },
    w_heart(q) { fillAll(q, '#ffc2d8'); grid(4, (x, y, i, j) => (i + j) % 2 ? heart(q, x, y, 15, '#ff8cb6') : heart(q, x, y, 10, '#fff1f6')); },
    w_mint(q) { fillAll(q, '#dcf6ef'); q.fillStyle = 'rgba(110,205,182,.34)'; for (let i = 0; i < 4; i++) { q.fillRect(i * 128, 0, 64, 512); q.fillRect(0, i * 128, 512, 64); } grid(4, (x, y) => dot(q, x - 32, y - 32, 4, '#fff')); },
    w_cloud(q) { fillAll(q, '#a9dcf7'); grid(3, (x, y, i, j) => { const c = '#ffffff', s = (i + j) % 2 ? 1 : 0.7; for (const p of [[-22, 6, 15], [-4, -4, 21], [18, 4, 16], [0, 9, 17]]) dot(q, x + p[0] * s, y + p[1] * s, p[2] * s, c); }); },
    w_berry(q) { fillAll(q, '#fff0f3'); q.fillStyle = '#ffdce6'; for (let i = 0; i < 4; i++) q.fillRect(i * 128, 0, 64, 512); grid(4, (x, y, i, j) => { q.fillStyle = '#ff5f7e'; q.beginPath(); q.moveTo(x, y + 17); q.bezierCurveTo(x - 24, y, x - 15, y - 15, x, y - 11); q.bezierCurveTo(x + 15, y - 15, x + 24, y, x, y + 17); q.fill(); star(q, x, y - 12, 10, '#6fc27f', 0.3, 0.4); for (const p of [[-5, -2], [5, -2], [0, 5]]) dot(q, x + p[0], y + p[1], 1.7, '#ffe39a'); }); },
    w_snow(q) { fillAll(q, '#6d8fd0'); grid(4, (x, y, i, j) => (i + j) % 2 ? flake(q, x, y, 21, '#eef7ff', 3) : dot(q, x, y, 6, '#dcebff')); for (let i = 0; i < 26; i++) dot(q, rnd() * 512, rnd() * 512, 2.4, 'rgba(255,255,255,.75)'); },
    w_wave(q) { fillAll(q, '#8fe0e6'); for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) for (let k = 3; k > 0; k--) dot(q, i * 64 + (r % 2) * 32 + 16, r * 64 + 44, k * 11, k === 2 ? '#d8f7f6' : k === 1 ? '#5fc9d6' : '#8fe0e6'); },
    w_candy(q) { const c = ['#ffd3e2', '#fff7ee', '#ffb3cf', '#fff7ee']; for (let i = 0; i < 8; i++) { q.fillStyle = c[i % 4]; q.fillRect(i * 64, 0, 64, 512); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 96, y = j * 128 + (i % 2) * 64 + 32; dot(q, x, y, 13, ['#ff72aa', '#7fdcc6', '#ffcf5c', '#b79bf0'][(i + j) % 4]); q.strokeStyle = '#fff'; q.lineWidth = 3; q.beginPath(); q.arc(x, y, 7, 0, 4); q.stroke(); } },
    w_star(q) { fillAll(q, '#2f2a6b'); for (let i = 0; i < 90; i++) dot(q, rnd() * 512, rnd() * 512, 1 + rnd() * 1.6, 'rgba(255,255,255,.7)'); q.strokeStyle = 'rgba(190,180,255,.6)'; q.lineWidth = 2; for (const s of [[[60, 90], [120, 60], [170, 110], [230, 80]], [[300, 300], [350, 260], [420, 290], [400, 360], [330, 370], [300, 300]], [[90, 330], [130, 390], [200, 410], [180, 340]], [[380, 60], [440, 110], [470, 60]]]) { q.beginPath(); s.forEach((p) => q.lineTo(p[0], p[1])); q.stroke(); s.forEach((p, i) => star(q, p[0], p[1], i % 2 ? 9 : 13, i % 2 ? '#ffd9ec' : '#ffe9a8', 0.2)); } },
    f_wood(q) { wood(q, 512, 512, ['#e6bd92', '#dfb286', '#ebc59c', '#d9aa7d'], 'rgba(120,72,40,'); },
    f_white(q) { wood(q, 512, 512, ['#fbf1e6', '#f5e8db', '#fff8ef', '#f1e2d4'], 'rgba(160,120,100,'); },
    f_check(q) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { q.fillStyle = (i + j) % 2 ? '#ffc4d8' : '#fff6ec'; q.fillRect(i * 128, j * 128, 128, 128); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(i * 128 + 8, j * 128 + 8, 112, 10); q.strokeStyle = 'rgba(200,120,140,.25)'; q.lineWidth = 3; q.strokeRect(i * 128, j * 128, 128, 128); } },
    f_grass(q) { fillAll(q, '#9bd58a'); for (let i = 0; i < 1500; i++) { const x = rnd() * 512, y = rnd() * 512; q.strokeStyle = i % 2 ? 'rgba(90,170,90,.45)' : 'rgba(200,240,160,.5)'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, y); q.lineTo(x + rnd() * 5 - 2.5, y - 8); q.stroke(); } for (let i = 0; i < 12; i++) { const x = 30 + rnd() * 450, y = 30 + rnd() * 450, c = i % 3 ? '#fff' : '#ffc2dc'; for (let k = 0; k < 5; k++) dot(q, x + Math.cos(k / 5 * TAU) * 7, y + Math.sin(k / 5 * TAU) * 7, 5, c); dot(q, x, y, 4.5, '#ffcf5c'); } },
    f_snow(q) { P.STAGES[1].look.floor(q, 512); },
    f_sand(q) { P.STAGES[2].look.floor(q, 512); },
    f_waffle(q) { fillAll(q, '#e9b264'); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = i * 102.4 + 12, y = j * 102.4 + 12; q.fillStyle = '#cf9040'; q.fillRect(x, y, 78, 78); q.fillStyle = '#dba250'; q.fillRect(x + 7, y + 9, 71, 69); if ((i * 3 + j) % 4 === 0) { q.fillStyle = 'rgba(255,240,190,.8)'; q.beginPath(); q.ellipse(x + 40, y + 44, 24, 19, 0.3, 0, TAU); q.fill(); } } },
    f_space(q) { fillAll(q, '#3d3583'); for (const p of [[130, 130, 150, '#6b4fb8'], [380, 330, 170, '#4a5cc4'], [120, 420, 110, '#8a4fae']]) { const r = q.createRadialGradient(p[0], p[1], 5, p[0], p[1], p[2]); r.addColorStop(0, p[3]); r.addColorStop(1, 'rgba(61,53,131,0)'); q.fillStyle = r; q.fillRect(0, 0, 512, 512); } for (let i = 0; i < 150; i++) dot(q, rnd() * 512, rnd() * 512, 0.8 + rnd() * 1.8, 'rgba(255,255,255,.8)'); for (let i = 0; i < 9; i++) star(q, 30 + rnd() * 450, 30 + rnd() * 450, 9, '#ffe9a8', 0.2); },
  };
  const paperC = {};
  const paper = (id) => paperC[id] || (seed = 11, paperC[id] = sheet(512, 512, PAPER[id] || PAPER.w_moon));

  const rail = (c, x, y, z, n) => { for (let i = 0; i < n; i++) { const h = 3.6 + rnd() * 1.5, w = 0.95 + rnd() * 0.5; B(w, h, 3, 0.15, c[i % c.length], x + w / 2, y, z); B(w * 1.03, 0.4, 3.05, 0.08, C.white, x + w / 2, y + h * 0.7, z); x += w + 0.08; } };
  const BOOK = [C.rose, C.teal, C.gold, C.plum, C.pink, C.mint, 0x7fb4f0];
  const MAKE = {
    bed() {
      B(17, 2.6, 7.6, 0.6, C.wood, 0, 1.2, 0); both((k) => both((j) => CY(0.6, 0.5, 1.6, C.dark, k * 7.4, 0, j * 3)));
      B(1.4, 10, 8.2, 0.6, C.wood, -8.4, 0.6, 0); B(1.4, 6, 8.2, 0.6, C.wood, 8.4, 0.6, 0); B(15.4, 2.4, 7, 1, C.white, 0, 3, 0);
      const m = pic(512, 256, (q) => { const col = ['#8fdccd', '#ffd3df', '#fff1df', '#c9b8ec']; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { q.fillStyle = col[(i + j * 3) % 4]; q.fillRect(i * 64, j * 64, 64, 64); q.strokeStyle = 'rgba(110,80,130,0.4)'; q.lineWidth = 2; q.setLineDash([6, 5]); q.strokeRect(i * 64 + 5, j * 64 + 5, 54, 54); if ((i + j) % 2) star(q, i * 64 + 32, j * 64 + 32, 14, 'rgba(255,255,255,0.8)'); } });
      m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(1 / 16, 1 / 8);
      B(10.6, 3, 8, 1.1, m, 2.3, 3.2, 0); S(1, 0xffd3df, -5.6, 6.1, 0, 1.9, 1.1, 2.9, 0.25);
    },
    cloud() {
      both((k) => both((j) => CY(0.55, 0.45, 1.2, C.wood, k * 5.8, 0, j * 2.4))); B(15.4, 2.8, 7.4, 1.3, C.white, 0, 1, 0);
      [[-6, 5.4, 2.7], [-2.2, 6.4, 3.2], [2.3, 6.1, 3], [6, 5.2, 2.6]].forEach((p) => S(p[2], C.white, p[0], p[1], -2.3, 1, 1, 0.72));
      both((k) => { S(2.4, C.white, k * 7.3, 4, 0.4, 0.78, 0.95, 1.25); B(6.4, 1.7, 5.4, 0.8, 0xffd3e4, k * 3.25, 3.2, 0.8); });
      S(1.5, C.gold, -4.4, 6, 0.1, 1, 1, 0.5, 0.2);
    },
    berry() {
      S(3.1, C.red, 0, 2.9, 0, 1, 0.92, 1);
      for (let i = 0; i < 26; i++) { const y = -0.75 + (i % 4) * 0.42, a = i * 0.95, r = Math.sqrt(1 - y * y) * 3.12; S(0.17, 0xffe39a, Math.cos(a) * r, 2.9 + y * 2.86, Math.sin(a) * r, 0.8, 1.3, 0.8); }
      E(starS(2.9, 0.52, 6), 0.3, 0.25, C.leaf, 0, 5.15, 0, -HP); CY(0.28, 0.35, 0.9, 0x55a868, 0, 5.2, 0);
    },
    tipi() {
      for (let i = 0; i < 6; i++) { const a = 7.2 - i * 1.12, b = 7.2 - (i + 1) * 1.12; put(new THREE.CylinderGeometry(b, a, 2.3, 26, 1, true), i % 2 ? 0xffb3cf : C.white, 0, 2.3 * i + 1.15, 0); }
      N(3.2, 9.5, C.plum, 0, 0, 3.9); N(2.7, 8.4, 0x4b3a86, 0, 0, 4.75); both((k) => { S(1, C.gold, k * 2.1, 4.4, 5.7, 0.35, 1, 0.35); });
      for (const a of [-0.2, 0.05, 0.25]) CY(0.2, 0.2, 5, C.dark, a * 6, 14.8, a * 2, 0, a, 8);
      E(starS(1.4, 0.5), 0.3, 0.2, C.gold, 0, 17.6, 0.4); B(8, 0.7, 5, 0.3, C.mint, 0, 0, 6.6);
    },
    igloo() {
      H(6.8, 0xf4fbff, 0, 0, 0, 0.95); for (const y of [1.6, 3.2, 4.7]) T(Math.sqrt(1 - (y / 6.46) ** 2) * 6.8 + 0.02, 0.11, 0xb9dcf2, 0, y, 0, HP);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (const [y, d] of [[0.8, 0], [2.4, 0.35]]) { const r = Math.sqrt(1 - (y / 6.46) ** 2) * 6.8; if (Math.cos(a + d) > 0.7) continue; S(0.8, 0xb9dcf2, Math.sin(a + d) * r, y, Math.cos(a + d) * r, 0.12, 1, 0.12); } }
      put(new THREE.CylinderGeometry(3, 3, 4.6, 26, 1, false, 0, Math.PI), 0xe6f4fd, 0, 0, 6, 0, HP, HP).scale.set(1, 1, 1);
      put(new THREE.CircleGeometry(2.3, 24, 0, Math.PI), 0x3f5f9e, 0, 0, 8.34); put(new THREE.TorusGeometry(2.65, 0.4, 10, 24, Math.PI), 0xffffff, 0, 0, 8.3); S(0.5, C.gold, 0, 3.3, 8.4);
      both((k) => S(1.7, 0xffffff, k * 5.8, 0.4, 4.6, 1.2, 0.6, 1));
    },
    beach() {
      B(4.8, 0.7, 5.4, 0.3, 0x5cc9e8, 0, 2.2, 1.4); B(4.8, 0.7, 6.6, 0.3, 0x5cc9e8, 0, 3.7, -2.7, 0.9); for (const x of [-1.3, 1.3]) { B(0.9, 0.76, 5.42, 0.3, C.white, x, 2.2, 1.4); B(0.9, 0.76, 6.62, 0.3, C.white, x, 3.7, -2.7, 0.9); }
      both((k) => { CY(0.28, 0.28, 2.4, C.wood, k * 2.2, 0, 3.4); CY(0.28, 0.28, 2.4, C.wood, k * 2.2, 0, -0.6); B(0.6, 0.5, 5, 0.2, C.wood, k * 2.5, 4, 0.8); });
      CY(0.28, 0.28, 14, C.white, 5, 0, -2.2); CY(1.6, 1.8, 0.8, C.gold, 5, 0, -2.2); umb(6.4, 2.8, 4.4, 13.6, -2.2, 0xff7fa6, C.white, 0.12); S(0.5, C.gold, 4.2, 15.2, -2.2);
    },
    shell() {
      S(6.2, 0xffb3cf, 0, 2.2, 0.6, 1.1, 0.35, 0.82); S(5.4, C.white, 0, 3.4, 0.8, 1.08, 0.2, 0.74);
      for (let i = -3; i <= 3; i++) { const a = i * 0.37; S(1.55, i % 2 ? 0xffc9dd : 0xff9dc0, Math.sin(a) * 4.3, 4.6 + Math.cos(a) * 4, -3.3, 1.05, 3, 0.55, -a); }
      S(1.3, 0xff9dc0, 0, 3.6, -3.3, 2, 1, 0.8); both((k) => { S(0.85, 0xfff6e2, k * 5.6, 3.5, 3); S(0.55, 0xfff6e2, k * 4.4, 3.4, 4); });
      B(4, 1.2, 2, 0.6, 0x9fe8da, -2.4, 4.1, -1.4);
    },
    donut() {
      T(4.1, 2.35, 0xe0a463, 0, 2.35, 0, HP); const t = T(4.1, 2.4, 0xff8fbe, 0, 2.8, 0, HP); t.scale.z = 0.86;
      S(3, 0xfff1df, 0, 3.4, 0, 1, 0.36, 1);
      const co = [0xffffff, C.gold, C.mint, C.lilac]; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 4.1 + ((i % 3) - 1) * 1.15; const o = S(0.2, co[i % 4], Math.cos(a) * r, 4.86 - Math.abs((i % 3) - 1) * 0.36, Math.sin(a) * r, 2.2, 0.8, 0.8); o.rotation.y = a * 1.7; }
    },
    rocketbed() {
      B(15, 4.4, 7, 1.9, C.white, 1, 1, 0); N(3.1, 5.4, C.red, -8.6, 3.2, 0, 0, HP); T(2.95, 0.35, C.gold, -6, 3.2, 0, 0, HP);
      both((k) => { E(poly([[0, 0], [5, 0], [5, 3.4]]), 0.5, 0.2, C.red, 4.4, 1.4, k * 3.9, 0, 0, 0); for (const x of [-3, 0.6]) { S(1, C.sky, x, 3.4, k * 3.42, 1, 1, 0.3); T(1.05, 0.2, C.gold, x, 3.4, k * 3.5); } });
      B(11.4, 1.3, 5.4, 0.6, 0x9fd8ff, 1.6, 5, 0); S(1, C.white, -4, 6.5, 0, 1.5, 0.8, 2.3); N(1.6, 3.4, [0xffb13d], 10.2, 3.2, 0, 0, -HP); N(0.9, 2.2, [0xfff0a0], 9.7, 3.2, 0, 0, -HP);
      both((k) => CY(0.5, 0.7, 1.2, C.plum, 1 + k * 5, 0, 0));
    },
    drawer() {
      B(15, 11.4, 6.4, 0.8, C.mint, 0, 1.4, 0); B(16.2, 1.1, 7.2, 0.45, C.white, 0, 12.6, 0);
      both((k) => { both((j) => CY(0.65, 0.45, 1.6, C.wood, k * 6.4, 0, j * 2.2)); for (const y of [2.4, 7.4]) { B(6.6, 4.4, 0.7, 0.3, 0xb5ebdf, k * 3.6, y, 3.3); S(0.5, C.gold, k * 3.6, y + 2.2, 4); } });
    },
    tea() {
      CY(0.9, 1.4, 4.4, C.wood, 0, 0, 0); CY(2.6, 3, 0.7, C.dark, 0, 0, 0); CY(5.2, 5.7, 2.2, 0xffb3cf, 0, 3, 0); CY(5.3, 5.3, 0.45, C.white, 0, 5.15, 0);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; S(0.95, C.white, Math.cos(a) * 5.45, 3.2, Math.sin(a) * 5.45, 1, 0.8, 1); }
    },
    toybox() {
      B(10, 5.4, 6.6, 0.7, C.gold, 0, 0, 0); B(9, 1, 5.6, 0.3, 0xd99b2e, 0, 4.7, 0); B(10.2, 1, 6.8, 0.4, C.white, 0, 0, 0); B(10, 0.9, 6.2, 0.4, 0xffdf8c, 0, 8, -3.6, HP - 0.25);
      E(starS(1.5, 0.5), 0.3, 0.2, C.hot, 0, 3, 3.4); both((k) => E(heartS(0.8), 0.2, 0.2, C.white, k * 3.2, 3, 3.4));
      [[-3, C.hot, 1.5], [0.2, C.mint, 1.8], [3.1, C.lilac, 1.5], [-1.4, C.sky, 1.2]].forEach((p, i) => S(p[2], p[1], p[0], 5.8, i === 3 ? 1.5 : -0.3));
    },
    books() {
      B(13, 19, 0.6, 0.2, C.dark, 0, 0, -2.2); both((k) => B(0.9, 19, 5, 0.3, C.wood, k * 6.4, 0, 0)); for (const y of [0.5, 6.4, 12.3, 18.1]) B(13.6, 0.9, 5, 0.3, C.wood, 0, y, 0);
      rail(BOOK, -5.6, 1.4, 0, 6); rail(BOOK.slice(2), 0.4, 7.3, 0, 4); rail(BOOK.slice(4).concat(BOOK), -5.7, 13.2, 0, 7);
      S(1.8, 0x7fc8f0, 3.8, 3.9, 0.2); T(2.1, 0.16, C.gold, 3.8, 3.9, 0.2, 0, 0.5); CY(1, 1.2, 0.7, C.gold, 3.8, 1.4, 0.2);
      E(starS(1.7, 0.5), 0.5, 0.3, C.gold, -3.4, 9, 0.2); CY(0.9, 0.7, 1.6, C.rose, 4.3, 13.2, 0); S(1.3, C.leaf, 4.3, 15.7, 0, 1, 1.1, 1);
    },
    stairs() {
      [[11.4, 0, 0xffc4d8, 0], [7.6, 3, 0xb5ebdf, -1.9], [3.8, 6, 0xd3c4f2, -3.8]].forEach((s) => { B(16.4, 2.7, s[0], 0.4, s[2], 0, s[1], s[3]); B(16.8, 0.5, s[0] + 0.3, 0.2, C.white, 0, s[1] + 2.5, s[3]); });
      for (let i = -2; i <= 2; i++) E(i % 2 ? heartS(0.62) : starS(0.75, 0.5), 0.12, 0.12, C.white, i * 3, 1.3, 5.78);
    },
    stand() {
      for (let i = 0; i < 4; i++) { const h = 2.6 + 3 * i, z = 4.4 - 3.5 * i; B(25, h - 0.08, 3.5, 0.4, i % 2 ? 0xffc4d8 : 0xffe3ee, 0, 0, z); B(25.4, 0.6, 3.7, 0.3, C.white, 0, h - 0.6, z); for (let x = -10; x <= 10; x += 5) S(0.55, i % 2 ? C.gold : C.hot, x, h - 1.7, z + 1.75, 1, 1, 0.35); }
      both((k) => { B(0.9, 14.4, 15, 0.45, C.lilac, k * 12.9, 0, -0.9); E(heartS(1.7), 0.4, 0.3, C.hot, k * 13.3, 10.6, 3.2).rotation.y = k * HP; S(0.9, C.gold, k * 12.9, 14.6, 6); S(0.9, C.gold, k * 12.9, 14.6, -7.8); });
    },
    case2() {
      B(22.6, 23.8, 0.6, 0.2, 0x7fc9bd, 0, 0, -2.6); both((k) => B(0.9, 23.8, 6, 0.35, C.mint, k * 11.2, 0, 0)); for (const y of [0.8, 8.2, 15.6, 23]) B(23, 0.8, 6, 0.3, C.white, 0, y, 0);
      B(22.6, 1, 5.6, 0.3, C.mint, 0, 0, 0); for (const y of [7.8, 15.2, 22.6]) B(21, 0.2, 0.3, 0.1, [0xfff0b8], 0, y, 2.4); for (let x = -9; x <= 9; x += 4.5) S(1, x % 9 ? C.white : C.pink, x, 23.4, 3, 1, 0.8, 0.4);
      both((k) => S(0.8, C.gold, k * 11.2, 24.2, 2.2)); for (let i = -3; i <= 3; i++) for (const y of [4.6, 12, 19.4]) S(0.42, 0x9adfd4, i * 3.1, y, -2.2, 1, 1, 0.3);
    },
    cubby() {
      B(18.6, 14.8, 0.6, 0.3, 0xcfe6fb, 0, 0, -2); for (const y of [0, 6.9]) B(19.4, 0.9, 5, 0.4, C.white, 0, y, 0.2); B(14.6, 0.9, 5, 0.4, C.white, 0, 13.9, 0.2);
      both((k) => { B(0.9, 14, 5, 0.4, C.white, k * 9.3, 0.2, 0.2); S(2.3, C.white, k * 8.4, 14, 0.4, 1, 0.9, 0.9); S(1.6, C.white, k * 9.8, 12.4, 0.8, 1, 0.9, 0.9); S(1.3, C.sky, k * 9.4, -0.4, 1.4, 1, 0.8, 0.7); });
      for (let x = -6; x <= 6; x += 4) { S(0.5, C.sky, x, 7.3, 2.7, 1, 1, 0.4); S(0.5, C.pink, x + 2, 0.4, 2.7, 1, 1, 0.4); }
    },
    case() {
      B(13.4, 23, 0.6, 0.2, 0x8f7cc8, 0, 0, -2.4); both((k) => B(0.8, 23, 5.8, 0.35, C.lilac, k * 6.5, 0, 0)); for (const y of [0.6, 7.8, 15, 22.2]) B(13.8, 0.8, 5.8, 0.3, C.white, 0, y, 0);
      B(13.4, 1, 5.4, 0.3, C.lilac, 0, 0, 0); E(starS(1.6, 0.5), 0.3, 0.3, C.gold, 0, 23.4, 2.6); both((k) => S(0.7, C.gold, k * 6.5, 23.4, 2.2)); for (const y of [7.4, 14.6, 21.8]) B(12, 0.2, 0.3, 0.1, [0xfff0b8], 0, y, 2.2);
    },
    fire() {
      B(14, 11.6, 5, 0.5, 0xe89a86, 0, 0, 0); for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = -5.9 + i * 2.35 + (r % 2) * 0.6; if (Math.abs(x) < 4.4 && r < 4) continue; if (x < 6.4) B(2, 1.7, 0.4, 0.2, r % 2 ^ i % 2 ? 0xf2b09c : 0xdf8a78, x, 0.7 + r * 2.15, 2.45); }
      B(8.2, 7.8, 1.6, 0.4, 0x4a2f3f, 0, 0, 1.9); T(3.9, 0.45, C.white, 0, 4, 2.7); B(16, 1.3, 6.4, 0.5, C.white, 0, 11.3, 0.1); B(15, 1.2, 6, 0.4, C.white, 0, 0, 0.4);
      both((k) => CY(0.6, 0.6, 5, C.dark, 0, 1.7, 2.7 + k * 0.1, 0, HP + k * 0.25)); N(1.9, 4.6, [0xff9a3d], 0, 1.9, 2.8); N(1.1, 3.2, [0xffe07a], 0, 1.9, 3.3); both((k) => N(1.1, 3, [0xff7a4a], k * 1.7, 1.8, 2.8));
      for (const x of [-4.2, 0, 4.2]) { B(1.3, 2.4, 0.5, 0.25, x ? C.red : C.mint, x, 8.7, 3.4); B(2, 1, 0.55, 0.3, x ? C.red : C.mint, x + 0.35, 8, 3.4); B(1.6, 0.7, 0.7, 0.3, C.white, x, 10.8, 3.4); }
    },
    chest() {
      B(9.4, 4.4, 6, 0.5, C.dark, 0, 0, 0); for (const x of [-3.6, 0, 3.6]) B(0.8, 4.6, 6.2, 0.2, C.gold, x, 0, 0); const l = put(new THREE.CylinderGeometry(3, 3, 9.4, 22, 1, false, 0, Math.PI), C.dark, 0, 5.6, -3.4, 0.5, 0, HP); l.scale.set(0.8, 1, 1);
      for (let i = 0; i < 30; i++) { const o = CY(0.75, 0.75, 0.24, i % 3 ? 0xffd24a : 0xffe58a, (rnd() - 0.5) * 7.4, 4.2 + rnd() * 1.1 * (1 - Math.abs((i % 10) - 5) / 7), (rnd() - 0.5) * 3.8, 0.4 * rnd(), 0.5 * rnd(), 12); o.position.y += 0.1; }
      S(0.8, 0xff6f9f, -2, 5.6, 1); S(0.7, 0x7fdcf2, 2.4, 5.5, 0.6); B(1.6, 1.8, 0.6, 0.3, C.gold, 0, 2.6, 3); S(0.35, C.plum, 0, 3.4, 3.7);
    },
    piano() {
      B(13, 11, 4, 0.7, 0xff9dc0, 0, 0, -1.4); B(13, 1.4, 4.2, 0.4, 0xff9dc0, 0, 4.4, 2); both((k) => B(1.1, 4.8, 1.1, 0.4, 0xff9dc0, k * 5.9, 0, 3.4)); B(11.4, 0.5, 2.8, 0.15, C.white, 0, 5.7, 2.4);
      for (let i = 0; i < 13; i++) if (i % 7 !== 2 && i % 7 !== 6) B(0.42, 0.4, 1.6, 0.1, C.navy, -5.1 + i * 0.86, 6.1, 1.8); B(12, 0.2, 0.25, 0.1, C.rose, 0, 6, 3.8);
      B(7, 3.4, 0.3, 0.15, C.white, 0, 6.9, 0.8, -0.15); for (const x of [-2, 0, 2]) { S(0.35, C.navy, x, 8 + (x ? 0.4 : 0), 1, 1.2, 0.9, 0.4); B(0.14, 1.3, 0.12, 0.05, C.navy, x + 0.32, 8.1 + (x ? 0.4 : 0), 1.05); } E(heartS(1), 0.2, 0.2, C.white, 0, 2.4, 0.7);
    },
    cake() {
      CY(5.4, 5.4, 4.4, 0xffe3b5, 0, 0.6, 0, 0, 0, 34); CY(6.2, 6.2, 0.7, C.white, 0, 0, 0, 0, 0, 34); CY(5.45, 5.45, 0.8, C.rose, 0, 2.2, 0, 0, 0, 34); CY(5.7, 5.7, 1, 0xffb3cf, 0, 4.6, 0, 0, 0, 34); T(5.45, 0.42, 0xffb3cf, 0, 5.3, 0, HP);
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; S(0.75, 0xffb3cf, Math.cos(a) * 5.3, 4.4 - (i % 3) * 0.35, Math.sin(a) * 5.3, 1, 1.5, 1); if (i % 2) continue; S(0.72, C.white, Math.cos(a) * 4.7, 5.9, Math.sin(a) * 4.7, 1, 0.7, 1); S(0.6, C.red, Math.cos(a) * 4.7, 6.6, Math.sin(a) * 4.7, 0.9, 1.1, 0.9); }
    },
    moonlamp() { CY(1.9, 2.2, 0.8, C.wood, 0, 0, 0); CY(0.3, 0.3, 1.2, C.wood, 0, 0.7, 0); E(moonS(2.9), 0.7, 0.4, [0xffe6a0], 0, 4.2, 0, 0, 0, -0.35); S(0.4, [0xfff6d0], 1.7, 4.4, 0.4); },
    mush() { CY(0.95, 1.3, 2.8, 0xfff3df, 0, 0, 0); H(2.8, [0xff7f9a], 0, 2.4, 0, 0.85); CY(2.75, 1.6, 0.5, [0xffd9b0], 0, 2, 0); for (const p of [[0, 0.95, 0.2], [0.9, 1.2, 0.55], [2.5, 1.35, 0.4], [4, 1.1, 0.6], [5.3, 1.3, 0.42]]) S(p[2] * 1.05, [0xfff6e0], Math.sin(p[0]) * 2.8 * Math.sin(p[1]), 2.4 + Math.cos(p[1]) * 2.38, Math.cos(p[0]) * 2.8 * Math.sin(p[1]), 1, 0.7, 1); both((k) => S(0.2, C.navy, k * 0.42, 1.4, 1.1)); },
    starlamp() { CY(2.2, 2.5, 0.8, C.lilac, 0, 0, 0); CY(0.32, 0.32, 13, C.white, 0, 0.6, 0, 0, 0, 12); S(0.55, C.gold, 0, 7, 0); E(starS(3.1, 0.56), 1.1, 0.7, [0xffe079], 0, 15.4, 0); },
    snowlamp() { S(2.4, [0xf2f9ff], 0, 2.2, 0, 1.1, 0.92, 1); S(1.75, [0xf8fcff], 0, 4.8, 0.4); both((k) => { S(0.55, [0xf2f9ff], k * 0.75, 6.9, 0.2, 0.9, 2.5, 0.7, -k * 0.16); S(0.22, C.navy, k * 0.62, 5, 2.05); S(0.32, 0xffb3cf, k * 1.05, 4.5, 1.85, 1, 0.7, 0.5); }); T(1.6, 0.35, C.red, 0, 3.5, 0.2, HP); },
    lightho() {
      CY(3.8, 4.2, 1.4, 0xb9b2c8, 0, 0, 0); for (let i = 0; i < 5; i++) CY(2.7 - i * 0.24, 2.94 - i * 0.24, 2.3, i % 2 ? C.white : C.red, 0, 1.3 + i * 2.3, 0); CY(2.4, 2.4, 0.5, C.white, 0, 12.8, 0); CY(1.35, 1.35, 2.2, [0xfff0a0], 0, 13.3, 0); N(2, 2, C.red, 0, 15.5, 0); S(0.4, C.gold, 0, 17.7, 0);
      B(1.5, 2.3, 0.6, 0.5, C.plum, 0, 1.3, 2.75); S(0.6, C.sky, 0, 6.8, 2.35, 1, 1, 0.4);
    },
    candylamp() { CY(2, 2.4, 0.9, C.white, 0, 0, 0); for (let i = 0; i < 9; i++) { const o = CY(0.52, 0.52, 1.25, i % 2 ? C.white : C.hot, 0, 0.8 + i * 1.25, 0, 0, 0, 14); } const t = put(new THREE.TorusGeometry(1.7, 0.5, 10, 18, Math.PI), C.hot, 1.7, 12, 0); t.rotation.z = 0; S(1.9, [0xffc4de], 3.4, 10, 0); T(1.05, 0.22, [0xffffff], 3.4, 10, 1.45); N(1.2, 1, C.white, 3.4, 11.4, 0); E(starS(1, 0.5), 0.2, 0.2, C.gold, 0, 5.8, 0.7); },
    planet() { CY(1.6, 2, 0.9, C.plum, 0, 0, 0); CY(0.3, 0.3, 1.4, C.gold, 0, 0.8, 0); S(2.5, [0xffb871], 0, 4.4, 0); S(2.52, [0xffd79a], 0, 4.4, 0, 1, 0.22, 1); const r = T(3.7, 0.36, [0xb9e6ff], 0, 4.4, 0, HP + 0.35, 0.2); r.scale.z = 0.4; S(0.5, [0xffffff], -3.4, 6.6, 0.4); },
    plant() { CY(1.7, 1.3, 2.4, C.rose, 0, 0, 0); CY(1.85, 1.85, 0.6, 0xff9db8, 0, 2, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, o = S(1, i % 2 ? 0x63b987 : 0x7fcf9b, Math.cos(a) * 1.3, 4.2 + (i % 3) * 0.6, Math.sin(a) * 1.1, 0.6, 1.9, 0.35); o.rotation.set(Math.sin(a) * 0.6, -a, -Math.cos(a) * 0.6); } },
    blocks() {
      const cube = (x, y, z, s, ry, ch, bg, fg) => put(new THREE.BoxGeometry(s, s, s), pic(128, 128, (q) => { q.fillStyle = fg; q.fillRect(0, 0, 128, 128); q.fillStyle = bg; q.fillRect(9, 9, 110, 110); if (ch === 1) moon(q, 60, 64, 36, fg); else if (ch === 2) star(q, 64, 66, 40, fg); else dot(q, 64, 64, 32, fg); }), x, y + s / 2, z, 0, ry);
      cube(-2.3, 0, -0.6, 3.4, 0.35, 1, '#fff1df', '#f27d9c'); cube(1.7, 0, 0.6, 3.4, -0.25, 2, '#fff1df', '#5fbfb0'); cube(-0.4, 3.4, 0, 3.1, 0.1, 0, '#fff1df', '#f0b63e');
    },
    ball() { S(2.4, pic(256, 128, (q) => { ['#ff9db8', '#fff1df', '#8fdccd', '#fff1df', '#ffcf5c', '#fff1df', '#b9a5e6', '#fff1df'].forEach((c, i) => { q.fillStyle = c; q.fillRect(i * 32, 0, 32, 128); }); }), 0, 2.4, 0).rotation.set(0.7, 0.3, 0.4); },
    starcush() { const o = puff(starS(2.6, 0.62), 0.3, 1.05, 0xffdf8c, 0, 1.2, 0, -HP); o.rotation.z = 0.2; S(0.38, C.rose, 0, 2.4, 0, 1, 0.5, 1); },
    heart() { puff(heartS(2.1), 0.5, 1.2, 0xff7fae, 0, 3.2, 0, -0.22); S(0.38, C.white, 0, 3.5, 1.5, 1, 1, 0.5); },
    gift() { B(5, 4, 5, 0.4, 0x8fdccd, 0, 0, 0); B(5.5, 1.2, 5.5, 0.35, 0xa9ebdc, 0, 3.6, 0); B(1, 4.9, 5.6, 0.1, C.hot, 0, 0, 0); B(5.6, 4.9, 1, 0.1, C.hot, 0, 0, 0); both((k) => { const t = T(0.95, 0.32, C.hot, k * 1, 5.6, 0); t.rotation.z = k * 0.5; t.scale.y = 0.75; }); S(0.5, 0xff8fbe, 0, 5.3, 0); },
    train() {
      [[-3.4, C.red], [0.9, C.mint], [4.6, C.gold]].forEach((p, i) => { B(i ? 3.2 : 4.6, i ? 1.8 : 2, 2.8, 0.4, p[1], p[0], 0.9, 0); both((k) => both((j) => CY(0.8, 0.8, 0.5, C.navy, p[0] + j * (i ? 0.95 : 1.4), 0.8, k * 1.45, HP, 0, 16))); });
      B(1.9, 2.4, 2.6, 0.3, C.white, -2.3, 2.7, 0); B(2.5, 0.5, 3.1, 0.2, C.hot, -2.3, 5, 0); CY(0.9, 0.9, 2.4, C.red, -4.6, 3, 0, 0, HP); CY(0.5, 0.35, 1.5, C.navy, -5, 3.6, 0); S(0.7, C.white, -4.8, 6, 0); S(0.45, C.white, -4.3, 6.9, 0); S(0.4, [0xffe58a], -5.9, 3, 0);
      S(0.9, C.lilac, 0.4, 3, 0); S(0.8, C.pink, 1.6, 2.9, 0.2); S(0.95, C.sky, 4.6, 3, 0); B(7, 0.3, 0.6, 0.1, C.dark, 0.6, 1.1, 0);
    },
    music() { CY(2.4, 2.7, 1.8, C.hot, 0, 0, 0); CY(2.7, 2.7, 0.4, C.gold, 0, 1.6, 0); umb(3, 1.6, 0, 7, 0, C.pink, C.white); S(0.4, C.gold, 0, 8, 0); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; CY(0.12, 0.12, 4.6, C.gold, Math.cos(a) * 1.8, 1.9, Math.sin(a) * 1.8, 0, 0, 8); S(0.62, [C.mint, C.lilac, C.gold, C.sky][i], Math.cos(a) * 1.8, 3.6 + (i % 2) * 0.8, Math.sin(a) * 1.8, 1, 1, 1.2); } S(0.3, C.gold, 0, 0.9, 2.6); },
    moontower() {      // 보라 방석 위에 쌓은 작은 방석 셋과 금빛 초승달, 별
      CY(5.2, 5.6, 1.2, C.plum, 0, 0, 0); S(5, C.lilac, 0, 2.2, 0, 1, 0.34, 0.86); T(4.7, 0.2, au(C.gold), 0, 2.2, 0, HP);
      [[C.pink, 3.4, 4.7], [C.mint, 2.9, 7.3], [0xffdf80, 2.4, 9.6]].forEach(([c, r, y], i) => {
        const x = i % 2 ? 0.35 : -0.25; S(r, c, x, y, 0, 1, 0.56, 0.86);
        for (const d of [-1, 1]) { S(0.26, 0x43246b, x + d * r * 0.34, y + 0.1, r * 0.82); S(0.34, C.rose, x + d * r * 0.55, y - r * 0.14, r * 0.74, 1, 0.6, 0.5); }
      });
      CY(0.35, 0.5, 2.2, au(C.gold), 0, 10.6, 0);
      E(moonS(4.3), 0.8, 0.4, [0xffd45e], 0, 16.2, 0, 0, 0, 0.6);
      E(starS(1.85, 0.48), 0.6, 0.26, [0xfff1a8], 1, 16.4, 1.4);
      for (const [x, y] of [[-4.6, 12.4], [4, 20], [-2.8, 21]]) E(starS(0.8, 0.46), 0.25, 0.12, [0xfff6c8], x, y, 0);
    },
    machine() {
      B(8.6, 5.6, 7.6, 0.9, C.hot, 0, 0, 0); B(7.4, 0.6, 1.6, 0.2, C.cream, 0, 4.4, 4); S(0.5, C.mint, -1.8, 5.4, 4.2); S(0.55, C.gold, 1.8, 5.1, 4.2, 1, 0.5, 1); B(2.6, 2.4, 0.4, 0.3, C.navy, 1.8, 0.9, 3.75);
      B(7.8, 8.6, 0.4, 0.1, 0x6a57b8, 0, 5.4, -3.3); both((k) => both((j) => CY(0.35, 0.35, 8.4, C.white, k * 3.8, 5.4, j * 3.3, 0, 0, 10))); B(8.8, 3, 7.8, 0.9, C.hot, 0, 13.6, 0); E(starS(1.4, 0.5), 0.3, 0.25, C.gold, 0, 15.1, 4); both((k) => S(0.45, [0xfff0b0], k * 2.8, 15.1, 3.9));
      [[-2.2, C.gold], [0, C.pink], [2.2, C.mint], [-1.2, C.lilac], [1.2, C.sky]].forEach((p, i) => S(1.25, p[1], p[0], 6.8 + (i > 2 ? 1.5 : 0), i > 2 ? -0.6 : 0.4)); CY(0.12, 0.12, 2.2, 0xb9b2c8, 0.6, 11.4, 0, 0, 0, 8); S(0.6, 0xd8d2e6, 0.6, 11.2, 0); both((k) => CY(0.13, 0.13, 1.6, 0xd8d2e6, 0.6 + k * 0.62, 10.4, 0, 0, k * 0.5, 8));
    },
    snowman() { S(2.4, 0xf8fcff, 0, 2.1, 0, 1, 0.92, 1); S(1.75, 0xffffff, 0, 5.1, 0); T(1.45, 0.42, C.red, 0, 3.9, 0, HP); B(0.8, 2, 0.5, 0.2, C.red, 0.9, 2, 1.9); const n = N(0.3, 1.6, 0xff9a3d, 0, 5.1, 2.2, HP); both((k) => { S(0.23, C.navy, k * 0.6, 5.6, 1.6); CY(0.13, 0.1, 2.6, C.dark, k * 2.9, 3.4, 0, 0, -k * 1, 6); }); CY(1.25, 1.35, 1.5, C.plum, 0, 6.4, 0); CY(2, 2, 0.35, C.plum, 0, 6.3, 0); for (const y of [1.6, 2.8]) S(0.24, C.navy, 0, y, 2.3); },
    tree() {
      CY(0.9, 1.1, 2.6, C.dark, 0, 0, 0); CY(2.6, 2.2, 2, C.rose, 0, 0, 0); N(5.4, 6.4, 0x4fae7d, 0, 2.2, 0); N(4.4, 5.6, 0x5cbf8a, 0, 5.8, 0); N(3.2, 4.8, 0x6bcf98, 0, 9.2, 0); E(starS(1.7, 0.52), 0.5, 0.35, [0xffe079], 0, 15, 0);
      const co = [[0xffe58a], [0xff9dc0], [0xa8f0e0], [0xd3c4ff]]; for (let i = 0; i < 22; i++) { const y = 2.9 + i * 0.47, a = i * 2.1, t = y < 6.4 ? 5.4 * (1 - (y - 2.2) / 6.4) : y < 9.8 ? 4.4 * (1 - (y - 5.8) / 5.6) : 3.2 * (1 - (y - 9.2) / 4.8); S(0.42, co[i % 4], Math.cos(a) * (t + 0.1), y, Math.sin(a) * (t + 0.1)); }
    },
    castle() { const s = 0xf2cf8e, d = 0xe2b66c; B(7.6, 2.4, 6, 0.4, s, 0, 0, 0); both((k) => both((j) => { CY(1.05, 1.3, 4, s, k * 3, 0, j * 2.2); N(1.3, 1.5, d, k * 3, 4, j * 2.2); })); CY(1.6, 1.9, 5.4, s, 0, 1, -0.4); N(1.9, 2.2, d, 0, 6.4, -0.4); CY(0.08, 0.08, 2, C.white, 0, 8.4, -0.4, 0, 0, 6); B(1.4, 0.9, 0.1, 0.05, C.hot, 0.75, 9.3, -0.4); B(1.5, 1.9, 0.4, 0.5, 0xa87a48, 0, 0, 2.95); S(0.7, 0xffb3cf, 2.2, 0.5, 3.4, 1, 0.6, 0.6); S(0.5, C.white, -2.3, 0.4, 3.4); },
    palm() {
      CY(3, 3.6, 1.6, 0xf2cf8e, 0, 0, 0); for (let i = 0; i < 8; i++) CY(0.85 - i * 0.03, 1 - i * 0.03, 1.5, i % 2 ? C.wood : C.dark, 0.05 * i * i, 1.2 + i * 1.4, 0, 0, 0, 12);
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, o = S(1, i % 2 ? 0x55b87a : 0x74cf8f, 2.8 + Math.cos(a) * 3, 12.7, Math.sin(a) * 3, 3.6, 0.22, 1.1); o.rotation.set(0, -a, -0.36); } both((k) => S(0.85, 0x8a5a34, 2.8 + k * 0.7, 11.8, 0.8));
    },
    cotton() { N(1, 4.4, C.wood, 0, 2.2, 0, Math.PI); S(0.01, C.wood, 0, 0, 0); [[0, 6.2, 0, 2.1, 0xffb3d6], [-1.5, 5.4, 0.3, 1.5, 0xffc9e2], [1.5, 5.5, 0.2, 1.5, 0xc9d8ff], [0.4, 7.7, 0, 1.4, 0xd8c9ff], [0, 5.2, 1.1, 1.4, 0xffc9e2]].forEach((p) => S(p[3], p[4], p[0], p[1], p[2])); CY(1.4, 1.6, 0.6, C.white, 0, 0, 0); },
    cookie() {
      B(10, 7.4, 8, 0.4, 0xc98a4e, 0, 0.6, 0); B(11.6, 0.9, 9.6, 0.4, C.white, 0, 0, 0); both((k) => { const r = B(7.8, 0.8, 9.6, 0.35, 0xff9dc0, k * 2.9, 9.8, 0, 0, 0, -k * 0.72); for (let i = 0; i < 6; i++) { const u = 0.8 + (i % 3) * 2.1; S(0.42, [C.white, C.gold, C.mint][i % 3], k * u * 1.02, 13.2 - u * 0.86, -2.6 + (i > 2 ? 4.6 : 0) + (i % 2)); } });
      E(poly([[-4.8, 0], [4.8, 0], [0, 4.4]]), 7.4, 0.2, 0xc98a4e, 0, 8, 0); B(2.6, 4.2, 0.5, 0.9, 0x8a5430, 0, 0.8, 3.95); S(0.25, C.gold, 0.8, 2.8, 4.4); both((k) => { B(2, 2, 0.4, 0.3, [0xffe9a0], k * 3.1, 3.6, 3.9); T(1.15, 0.2, C.white, k * 3.1, 4.6, 4.1); }); E(heartS(0.95), 0.2, 0.2, C.red, 0, 9.8, 4.1);
      for (let i = 0; i < 9; i++) S(0.55, C.white, -4.8 + i * 1.2, 8.05 + Math.max(0, 0), 4.3); CY(0.8, 0.8, 3, 0x8a5430, 3.2, 11.6, -1.6); S(1, C.white, 3.2, 14.6, -1.6, 1, 0.6, 1); both((k) => { CY(0.18, 0.18, 2.6, C.white, k * 4.6, 0.8, 5, 0, 0, 8); S(0.95, k > 0 ? C.hot : C.mint, k * 4.6, 3.9, 5, 1, 1, 0.45); });
    },
    rocket() { CY(2.6, 2.1, 7.5, C.white, 0, 3, 0); N(2.6, 4.6, C.red, 0, 10.5, 0); T(2.55, 0.26, C.gold, 0, 10.4, 0, HP); S(1.15, C.sky, 0, 8, 2.2, 1, 1, 0.45); T(1.15, 0.26, C.gold, 0, 8, 2.45); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + HP; const o = E(poly([[1.6, 0], [4.4, -2.6], [4.4, 0.6], [2.1, 4]]), 0.4, 0.2, C.red, 0, 2.8, 0, 0, -a); } CY(1.5, 1.9, 1, C.plum, 0, 2.1, 0); N(1.5, 2.6, [0xffb13d], 0, 0.75, 0, Math.PI); S(1.1, C.white, -1.6, 0.6, 1.2); S(1.3, C.white, 1.5, 0.6, 0.6); S(1, C.white, 0, 0.5, -1.8); E(starS(0.9, 0.5), 0.15, 0.15, C.gold, 0, 5, 2.3); },
    scope() { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, o = CY(0.24, 0.3, 8.4, C.wood, Math.cos(a) * 1.6, 3.9, Math.sin(a) * 1.6, Math.sin(a) * 0.4, -Math.cos(a) * -0.4, 8); } S(0.8, C.gold, 0, 7.9, 0); const p = 0.62; CY(1.5, 1.2, 5, C.plum, 1.5, 9.6, 0, 0, -p - 0.32, 18); CY(1.75, 1.75, 0.8, C.gold, 3.5, 11.1, 0, 0, -p - 0.32, 18); CY(0.95, 0.95, 3, C.lilac, -1.6, 7.4, 0, 0, -p - 0.32, 16); CY(0.65, 0.8, 1.2, C.navy, -3.1, 6.3, 0, 0, -p - 0.32, 14); S(1.35, [0xbfe8ff], 3.7, 11.25, 0, 0.5, 1, 1, 0.65); },
    rugmoon() { round(13, (q, c) => { q.fillStyle = '#fff1df'; q.fillRect(0, 0, 1024, 1024); dot(q, c, c, 470, '#f7a9c0'); dot(q, c, c, 440, '#fff1df'); dot(q, c, c, 415, '#8f7cc8'); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; dot(q, c + Math.cos(a) * 455, c + Math.sin(a) * 455, 9, '#fff1df'); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.13; star(q, c + Math.cos(a) * 350, c + Math.sin(a) * 350, i % 2 ? 28 : 18, i % 2 ? '#ffe2a0' : '#d9ccf5', a); } moon(q, c - 20, c, 170, '#ffe9b4'); }); },
    rugheart() { const s = heartS(9.6), m = pic(256, 256, (q) => { q.fillStyle = '#ff9dc0'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) heart(q, (i % 4) * 64 + 32 + (i >> 2 & 1) * 0, (i >> 2) * 64 + 32, 12, i % 2 ? '#ffc4da' : '#ffffff'); }); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(1 / 12, 1 / 12); const w = new THREE.ShapeGeometry(heartS(10.4), 14); put(w, 0xfff1df, 0, 0.12, 0, -HP); put(new THREE.ShapeGeometry(s, 14), m, 0, 0.22, 0, -HP).userData.rug = true; },
    rugrain() { round(11, (q, c) => { ['#ff8fa8', '#ffbf7f', '#ffe28a', '#a9e6a0', '#8fd4f2', '#b9a5f0', '#fff6ec'].forEach((k, i) => dot(q, c, c, 512 - i * 62, k)); for (let i = 0; i < 5; i++) dot(q, c + [-60, -20, 30, 66, 5][i], c + [10, -26, -18, 14, 22][i], [40, 48, 44, 34, 46][i], '#ffffff'); }); },
    rugsnow() { round(11.5, (q, c) => { dot(q, c, c, 512, '#ffffff'); dot(q, c, c, 478, '#7fb6ea'); dot(q, c, c, 446, '#cfe8fb'); flake(q, c, c, 300, '#ffffff', 34); flake(q, c, c, 300, '#8fc2ef', 16); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26; dot(q, c + Math.cos(a) * 385, c + Math.sin(a) * 385, i % 2 ? 20 : 12, '#ffffff'); } }); },
    rugfish() { const s = new THREE.Shape(); s.moveTo(10, 0); s.bezierCurveTo(6, 8.4, -4, 8, -8, 1.6); s.lineTo(-13, 6); s.lineTo(-11.4, 0); s.lineTo(-13, -6); s.lineTo(-8, -1.6); s.bezierCurveTo(-4, -8, 6, -8.4, 10, 0); const m = pic(1024, 1024, (q) => { q.fillStyle = '#5cc9e0'; q.fillRect(0, 0, 1024, 1024); for (let r = 0; r < 12; r++) for (let i = 0; i < 8; i++) { const x = 180 + i * 64 + (r % 2) * 32, y = 200 + r * 56; q.strokeStyle = i % 2 ? '#a9ecf2' : '#ffd9a0'; q.lineWidth = 9; q.beginPath(); q.arc(x, y, 34, -1.3, 1.3); q.stroke(); } q.fillStyle = '#ffcf8a'; q.fillRect(0, 0, 190, 1024); q.fillStyle = '#ffe3b5'; q.beginPath(); q.arc(1010, 512, 270, 0, TAU); q.fill(); dot(q, 850, 450, 34, '#ffffff'); dot(q, 858, 450, 19, '#2f2a55'); dot(q, 800, 560, 26, '#ff9db8'); }); m.map.repeat.set(1 / 24, 1 / 24); m.map.offset.set(13.4 / 24, 0.5); put(new THREE.ShapeGeometry(s, 14), m, 0, 0.2, 0, -HP).userData.rug = true; },
    rugcookie() { round(11, (q, c) => { dot(q, c, c, 512, '#c98a4e'); dot(q, c, c, 486, '#e3ae6b'); for (let i = 0; i < 60; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 460; dot(q, c + Math.cos(a) * r, c + Math.sin(a) * r, 5, 'rgba(160,100,50,.4)'); } for (let i = 0; i < 19; i++) { const a = i * 2.4, r = Math.sqrt(i / 19) * 420; q.save(); q.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); q.rotate(a); q.fillStyle = '#6b3f26'; q.beginPath(); q.moveTo(-34, 26); q.quadraticCurveTo(0, -60, 34, 26); q.quadraticCurveTo(0, 42, -34, 26); q.fill(); q.fillStyle = 'rgba(255,255,255,.25)'; q.beginPath(); q.ellipse(-8, -2, 7, 14, 0.3, 0, TAU); q.fill(); q.restore(); } }); },
    ruggal() { round(12, (q, c) => { dot(q, c, c, 512, '#b9a5f0'); dot(q, c, c, 484, '#322b74'); for (let k = 0; k < 2; k++) for (let i = 0; i < 260; i++) { const t = i / 260, a = t * 7 + k * Math.PI, r = 40 + t * 400, s = (1 - t) * 26 + 6; dot(q, c + Math.cos(a) * r + (rnd() - 0.5) * 50, c + Math.sin(a) * r + (rnd() - 0.5) * 50, s * rnd(), ['rgba(255,180,220,.55)', 'rgba(160,200,255,.55)', 'rgba(255,240,190,.6)'][i % 3]); } dot(q, c, c, 46, '#fff4c4'); for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = 120 + rnd() * 330; star(q, c + Math.cos(a) * r, c + Math.sin(a) * r, 7 + rnd() * 10, '#fff0b8', a); } }); },
    window() {
      win((q, W, V) => {
        const sky = q.createLinearGradient(0, 0, 0, V); sky.addColorStop(0, '#2a2563'); sky.addColorStop(0.65, '#6a55a8'); sky.addColorStop(1, '#f0a3bd'); q.fillStyle = sky; q.fillRect(0, 0, W, V);
        for (let i = 0; i < 46; i++) dot(q, rnd() * W, rnd() * V * 0.65, 1 + rnd() * 2, 'rgba(255,255,255,' + (0.4 + rnd() * 0.6).toFixed(2) + ')');
        const halo = q.createRadialGradient(310, 130, 10, 310, 130, 130); halo.addColorStop(0, 'rgba(255,240,180,0.55)'); halo.addColorStop(1, 'rgba(255,240,180,0)'); q.fillStyle = halo; q.fillRect(0, 0, W, V); moon(q, 310, 130, 52, '#fff0b0'); star(q, 110, 110, 15, '#fff0b0', 0.2);
        for (let i = 0; i < 9; i++) { const x = i * 52 - 10, t = V - 70 - rnd() * 60; q.fillStyle = i % 2 ? '#4a3b86' : '#3a2f70'; q.fillRect(x, t, 50, V - t); q.beginPath(); q.moveTo(x - 5, t); q.lineTo(x + 25, t - 28); q.lineTo(x + 55, t); q.fill(); q.fillStyle = '#ffd98a'; q.fillRect(x + 11, t + 16, 9, 11); if (i % 3) q.fillRect(x + 29, t + 16, 9, 11); }
      }, 0xff6fa3);
    },
    win2() { win(scene(2), 0x7fb6ea); }, win3() { win(scene(3), 0x6fd6cf); }, win4() { win(scene(4), 0xffa6cc); }, win5() { win(scene(5), 0x8a74dc); },
    shelf() { B(17, 1, 4.6, 0.35, C.wood, 0, 0, 0); both((k) => B(0.8, 2.4, 3.2, 0.3, C.dark, k * 6.4, -2.2, -0.4)); rail(BOOK, -7.6, 1, 0, 5); },
    shelf2() { B(20, 1, 4.6, 0.35, 0xffc4d8, 0, 0, 0); B(20.4, 0.4, 0.5, 0.15, C.white, 0, 0.3, 2.3); both((k) => { E(heartS(1.1), 1.2, 0.3, C.hot, k * 7.4, -1, -0.6); }); },
    framechick() { frame(0xffcf5c, '#fbd3e0', (q) => { dot(q, 128, 150, 62, '#ffd84d'); dot(q, 106, 138, 8, '#2b2140'); dot(q, 150, 138, 8, '#2b2140'); q.fillStyle = '#ff9a2e'; q.beginPath(); q.ellipse(128, 158, 15, 9, 0, 0, TAU); q.fill(); }); },
    framemoon() { frame(0x8fdccd, '#4a3b86', (q) => { moon(q, 122, 128, 66, '#ffe9a8'); star(q, 180, 84, 17, '#ffd3df'); star(q, 194, 166, 11, '#8fdccd'); }); },
    bulbs() { const pts = [], n = 6, RX = P.roomSize.RX; for (let i = 0; i <= n * 8; i++) { const u = i / 8 % 1; pts.push(new THREE.Vector3(-RX + i / (n * 8) * 2 * RX, -12 * u * (1 - u), 2)); } put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.1, 5), C.plum); pts.forEach((p, i) => { if (i % 2) S(0.55, [[0xffe0a0, 0xffa6c0, 0x9fe8da][(i >> 1) % 3]], p.x, p.y - 0.55, p.z); }); },
    garland() { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(-9 + 18 * u, 3.6 - 9 * u * (1 - u), 0.6)); } put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.09, 5), C.white); const co = [C.gold, C.pink, C.mint, C.lilac, C.gold]; [1.5, 3.75, 6, 8.25, 10.5].forEach((k, i) => { const u = k / 12; E(starS(1.35, 0.52), 0.25, 0.2, co[i], -9 + 18 * u, 2.2 - 9 * u * (1 - u), 0.7, 0, 0, (i - 2) * 0.12); }); both((k) => S(0.4, C.hot, k * 9, 3.7, 0.6)); },
    clock() { [[-3, 2.4, 2.3], [0, 1.2, 2.6], [3, 2.4, 2.3], [-1.6, 5, 2.6], [1.7, 5.1, 2.5], [0, 3.4, 3]].forEach((p) => S(p[2], C.white, p[0], p[1], 0.6, 1, 1, 0.42)); put(new THREE.CircleGeometry(2.6, 40), pic(256, 256, (q) => { q.fillStyle = '#fffaf4'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; dot(q, 128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104, i % 3 ? 6 : 11, i % 3 ? '#cdb8ea' : '#ff72aa'); } const t = new Date(), m = t.getMinutes() / 60 * TAU - HP, h = (t.getHours() % 12 + t.getMinutes() / 60) / 12 * TAU - HP; q.lineCap = 'round'; for (const [a, l, w, c] of [[h, 52, 15, '#5a3f9e'], [m, 80, 10, '#f0498c']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(128, 128); q.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); q.stroke(); } dot(q, 128, 128, 12, '#ffc72c'); }), 0, 3.4, 1.95); },
    mirror() { E(heartS(4.6), 0.5, 0.6, C.gold, 0, 4.8, 0.7); const o = put(new THREE.ShapeGeometry(heartS(4.2), 12), pic(128, 128, (q) => { const r = q.createLinearGradient(0, 128, 128, 0); r.addColorStop(0, '#b9dcf5'); r.addColorStop(0.5, '#f2fbff'); r.addColorStop(1, '#cfe3fa'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }), 0, 4.8, 1.62); o.material.map.repeat.set(1 / 9, 1 / 9); o.material.map.offset.set(0.5, 0.5); },
  };
  const SCALE = { bed: 0.9, drawer: 0.8, blocks: 0.8, ball: 0.85, plant: 0.95, tipi: 0.9, stairs: 0.88, shelf: 0.9, window: 0.95, win2: 0.95, win3: 0.95, win4: 0.95, win5: 0.95, framechick: 0.85, framemoon: 0.85, machine: 0.82, train: 0.85, scope: 0.9, cloud: 0.8, shell: 0.85, igloo: 0.85, beach: 0.85, donut: 0.92, rocketbed: 0.82, tea: 0.9, books: 0.88, case: 0.9, fire: 0.85, piano: 0.82, cake: 0.85, chest: 0.9, toybox: 0.9, cookie: 0.85, tree: 0.9, palm: 0.9, lightho: 0.9 };
  const LIGHT = { moonlamp: [0, 4.5, 3], mush: [0, 4, 3], starlamp: [0, 14, 3], snowlamp: [0, 4, 3], lightho: [0, 14, 4], moontower: [0, 16, 3], candylamp: [3, 10, 3], planet: [0, 5, 3], fire: [0, 4, 6], tree: [0, 9, 6] };

  function merge(grp, s) {
    grp.scale.setScalar(s); grp.updateMatrixWorld(true);
    const piles = {}, heap = (v) => piles[v] || (piles[v] = { flat: [], glow: [], metal: [], gloss: [], glass: [] }), out = []; heap('');
    grp.traverse((o) => {
      if (!o.isMesh) return;
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), c = o.userData.c, v = o.userData.mv || '';
      if (o.matrixWorld.determinant() < 0 && geo.index) geo.index.array.reverse();
      if (c === undefined) out.push({ geo, mat: o.material, cast: !o.userData.rug, get: true, mv: v });
      else heap(v)[Array.isArray(c) ? 'glow' : c && c.m || 'flat'].push([geo, Array.isArray(c) ? c[0] : c && c.m ? c.c : c]);
      o.geometry.dispose();
    });
    const col = new THREE.Color();
    for (const mv in piles) Object.keys(piles[mv]).forEach((k) => {
      const pile = piles[mv];
      const list = pile[k]; if (!list.length) return;
      let nv = 0, ni = 0; for (const [q] of list) { nv += q.attributes.position.count; ni += q.index ? q.index.count : q.attributes.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), rgb = new Float32Array(nv * 3), idx = new Uint32Array(ni);
      let v = 0, n = 0;
      for (const [q, c] of list) {
        const cnt = q.attributes.position.count; col.set(c);
        pos.set(q.attributes.position.array, v * 3); nor.set(q.attributes.normal.array, v * 3);
        for (let i = 0; i < cnt; i++) col.toArray(rgb, (v + i) * 3);
        if (q.index) for (let i = 0; i < q.index.count; i++) idx[n++] = q.index.getX(i) + v; else for (let i = 0; i < cnt; i++) idx[n++] = i + v;
        v += cnt;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
      out.push({ geo, mat: k === 'glow' ? glowM : k === 'flat' ? flatM : fineM[k], cast: k !== 'glow' && k !== 'glass', get: k !== 'glow' && k !== 'glass', mv });
    });
    return out;
  }
  const made = {};
  function get(id) {
    if (made[id]) return made[id];
    const f = def(id), s = SCALE[id] || 1;
    seed = 11; mv = ''; g = new THREE.Group(); MAKE[id](); mv = '';
    const parts = merge(g, s), box = new THREE.Box3(), b = new THREE.Box3(); g = null;
    for (const p of parts) { p.geo.computeBoundingBox(); box.union(b.copy(p.geo.boundingBox)); }
    const wall = f.kind === 'hang' || f.kind === 'fix', cx = (box.min.x + box.max.x) / 2, cz = wall ? box.min.z : (box.min.z + box.max.z) / 2, y0 = wall ? 0 : box.min.y;
    for (const p of parts) p.geo.translate(-cx, -y0, -cz);
    const l = LIGHT[id], U = P.USE && P.USE[id], fl = (q) => [q[0] * s - cx, q[1] * s - cz], up = (q) => [q[0] * s - cx, q[1] * s - y0, q[2] * s - cz];      // 쓰임새(room_use.js)의 자리도 같은 만큼 옮긴다
    const use = U && Object.assign({}, U, U.head && { head: fl(U.head) }, U.mat && { mat: [U.mat[0] * s - cx, U.mat[1] * s - cx, U.mat[2] * s - cz, U.mat[3] * s - cz] }, U.pivot && { pivot: up(U.pivot) }, U.from && { from: up(U.from) }, U.go && { go: U.go.map((q) => Object.assign({}, q, { at: fl(q.at) })) });
    if (use && use.pivot) for (const p of parts) if (p.mv) p.geo.translate(-use.pivot[0], -use.pivot[1], -use.pivot[2]);
    return (made[id] = { id, f, use, parts, w: box.max.x - box.min.x, d: box.max.z - box.min.z, h: box.max.y - y0, low: wall ? box.min.y : 0,
      tops: f.tops && f.tops.map((t) => ({ y: t.y * s - y0, b: [t.b[0] * s - cx, t.b[1] * s - cx, t.b[2] * s - cz, t.b[3] * s - cz] })), light: l && [l[0] * s - cx, l[1] * s, l[2] * s - cz] });
  }
  const TINT = P.TINT = P.TD([['딸기', 0xff93b6], ['레몬', 0xffdb78], ['민트', 0x8addc6], ['하늘', 0x8cc4f4], ['포도', 0xb79df0], ['우유', 0xfff4e8], ['초코', 0x9b6b50]]), LOOKS = {}, DYED = {};
  P.tintPrice = (f) => Math.max(50, Math.round((f.price || 600) / 20) * 10);      // 가구값의 절반
  const hsl = (h) => { const r = (h >> 16) / 255, g = (h >> 8 & 255) / 255, b = (h & 255) / 255, a = Math.max(r, g, b), i = Math.min(r, g, b), d = a - i, l = (a + i) / 2; return [d ? (a === r ? (g - b) / d + 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 % 360 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const far = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); }, cut = (v, a, b) => Math.min(Math.max(v, a), b), grey = (q) => q[1] < 0.2 || q[2] > 0.9 || q[2] < 0.13;
  const STAY = ['gl_rug', 'pa_rug', 'rugcookie', 'ruggal', 'rugmoon', 'rugrain', 'rugsnow', 'ha_rug', 's_su_rug', 'at_rug', 'ha_cabinet', 'at_lights'], PICK = { at_hatbox: 0xfff4e3, pa_case: 0xfbeef0, pa_shelf: 0xffd9e6, pa_angel: 0xe85a92, gl_pot: 0x9ccdf4, donut: 0xff8fbe, tipi: 0xffb3cf, s_w_mug: 0xe8566a, train: 0xf2566b, at_trunk: 0xf58f82, pa_throne: 0xcf2f66 };
  function look(id) {
    if (id in LOOKS) return LOOKS[id];
    const m = get(id), of = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), col = new THREE.Color(); let sum = 0, mine = 0;
    if (m.f.kind === 'paper' || STAY.includes(id)) return (LOOKS[id] = null);
    for (const p of m.parts) {
      const P3 = p.geo.attributes.position, ix = p.geo.index, C3 = p.mat === flatM || p.mat === fineM.gloss ? p.geo.attributes.color : null, n = ix ? ix.count : P3.count;
      for (let i = 0; i < n; i += 3) {
        const j = ix ? ix.getX(i) : i; a.fromBufferAttribute(P3, j); b.fromBufferAttribute(P3, ix ? ix.getX(i + 1) : i + 1).sub(a); c.fromBufferAttribute(P3, ix ? ix.getX(i + 2) : i + 2).sub(a);
        const s = b.cross(c).length(); sum += s; if (!C3) continue; mine += s;
        const h = col.setRGB(C3.getX(j), C3.getY(j), C3.getZ(j)).getHex(), o = of.get(h); if (o) o[0] += s; else of.set(h, [s, hsl(h), -1]);
      }
    }
    const G = [], rows = [...of.values()].sort((x, y) => y[0] - x[0]);
    for (const o of rows) { const no = grey(o[1]); let k = G.findIndex((q) => q.no === no && (no ? Math.abs(q.l - o[1][2]) < 0.35 : far(q.h, o[1][0]) < 26)); if (k < 0) k = G.push({ no, h: o[1][0], l: o[1][2], a: 0, s1: 0, l1: 0 }) - 1; o[2] = k; G[k].a += o[0]; G[k].s1 += o[0] * o[1][1]; G[k].l1 += o[0] * o[1][2]; }
    for (const q of G) { q.s1 /= q.a; q.l1 /= q.a; }
    const best = (ok) => G.reduce((m, q, i) => ok(q, i) && (m < 0 || q.a > G[m].a) ? i : m, -1);
    let main = best((q) => !q.no); if (main < 0 || G[main].a < mine * 0.2) main = best(() => true); if (of.has(PICK[id])) main = of.get(PICK[id])[2];
    if (main < 0 || mine < sum * 0.3 || G[main].a < sum * 0.16) return (LOOKS[id] = null);
    const q = G[main], side = best((o, i) => i !== main && !o.no && o.a > mine * 0.06), t = TINT.map((x) => hsl(x[1]));
    const gap = (x) => (q.no || x[1] < 0.2 || x[2] > 0.93 ? (q.no && (x[2] > 0.93) ? 0 : 60) : far(x[0], q.h)) + Math.abs(x[2] - q.l1) * 90, d = t.map(gap), k = d.indexOf(Math.min(...d));
    return (LOOKS[id] = { of, main: q, mi: main, side, near: id === 'ha_piano' || id === 'ha_console' ? 6 : d[k] < 34 ? k + 1 : 0 });
  }
  function dyed(id, c) {
    const L = c > 0 && TINT[c - 1] && look(id), m = get(id); if (!L) return m.parts;
    const key = id + '/' + c; if (DYED[key]) return DYED[key];
    const t = hsl(TINT[c - 1][1]), q = L.main, col = new THREE.Color(), to = new Map();
    for (const [h, o] of L.of) {
      const x = o[1]; let n = null;
      if (o[2] === L.mi) n = [t[0] + (q.no ? 0 : cut(((x[0] - q.h + 540) % 360 - 180) * 0.4, -9, 9)), cut(t[1] * (q.no ? 1 : cut(x[1] / (q.s1 || 1), 0.75, 1.15)), 0, 1), cut(t[2] + (x[2] - q.l1) * 0.8, 0.16, 0.97)];
      else if (o[2] === L.side && t[1] > 0.2 && far(x[0], t[0]) < 24) n = [t[0], 0.6, cut(0.93 + (x[2] - 0.7) * 0.2, 0.86, 0.96)];      // 바뀐 색과 겹치는 둘째 색은 옅게 물러난다
      if (n) to.set(h, col.setHSL(((n[0] % 360) + 360) % 360 / 360, n[1], n[2], THREE.SRGBColorSpace).toArray());
    }
    return (DYED[key] = m.parts.map((p) => {
      if (p.mat !== flatM && p.mat !== fineM.gloss) return p;
      const s = p.geo.attributes.color, v = s.array.slice(), geo = new THREE.BufferGeometry(); for (let i = 0; i < v.length; i += 3) { const r = to.get(col.setRGB(v[i], v[i + 1], v[i + 2]).getHex()); if (r) { v[i] = r[0]; v[i + 1] = r[1]; v[i + 2] = r[2]; } }
      geo.setAttribute('position', p.geo.attributes.position); geo.setAttribute('normal', p.geo.attributes.normal); geo.setAttribute('color', new THREE.BufferAttribute(v, 3)); geo.setIndex(p.geo.index); geo.boundingBox = p.geo.boundingBox;
      return Object.assign({}, p, { geo });
    }));
  }
  const hue = (id) => P.me && P.me.hue ? P.me.hue(id) : 0;
  const repaint = (o, id, c) => { dyed(id, c).forEach((p, i) => { o.children[i].geometry = p.geo; }); };
  function mesh(id, c) {
    const m = get(id), o = new THREE.Group();
    for (const p of dyed(id, c === undefined ? hue(id) : c)) { const q = new THREE.Mesh(p.geo, p.mat); q.castShadow = p.cast && m.f.kind !== 'rug'; q.receiveShadow = p.get && !p.mv; if (p.mv) { q.userData.mv = p.mv; if (m.use) q.position.set(...m.use.pivot); } o.add(q); }
    if (m.light) { const h = new THREE.Sprite(haloM); h.position.set(...m.light); h.scale.setScalar(m.f.kind === 'small' ? 20 : 27); h.raycast = () => {}; h.userData.halo = true; o.add(h); }
    return o;
  }
  function init(T3) {
    if (THREE) return;
    THREE = T3;
    flatM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide });
    glowM = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const env = tex(sheet(256, 128, (q) => {
      const r = q.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, '#fff8ee'); r.addColorStop(0.42, '#f3d9e6'); r.addColorStop(0.55, '#a985b8'); r.addColorStop(1, '#4c3560'); q.fillStyle = r; q.fillRect(0, 0, 256, 128);
      q.fillStyle = '#ffffff'; for (const x of [18, 84, 150, 214]) q.fillRect(x, 14, 26, 34); q.fillStyle = 'rgba(255,214,160,.8)'; q.fillRect(0, 66, 256, 4);
    })); env.mapping = THREE.EquirectangularReflectionMapping;
    const fine = (o) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide, envMap: env }, o));
    fineM = { metal: fine({ metalness: 0.92, roughness: 0.26, envMapIntensity: 1.25 }), gloss: fine({ metalness: 0, roughness: 0.2, envMapIntensity: 0.5 }), glass: fine({ metalness: 0.1, roughness: 0.05, envMapIntensity: 0.9, transparent: true, opacity: 0.3, depthWrite: false }) };
    haloM = new THREE.SpriteMaterial({ map: tex(sheet(128, 128, (q) => { const r = q.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,226,160,1)'); r.addColorStop(0.35, 'rgba(255,205,140,.42)'); r.addColorStop(1, 'rgba(255,190,140,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); })), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity: 0.2 });
  }

  const TH = {}; let tr = null, ts = null, tc = null;
  P.furniThumb = function (id, dye) {      // dye: 색 번호. 없으면 원래 색(상점)
    const key = dye > 0 ? id + '/' + dye : id;
    if (TH[key]) return TH[key];
    const skin = id.startsWith('claw_') && P.claw3d, f = skin ? { kind: 'claw' } : def(id), Z = 168;      // 집게 스킨(claw_skin.js)도 여기서 찍는다
    if (!f) return '';
    if (f.kind === 'paper') return (TH[id] = sheet(Z, Z, (q) => { q.beginPath(); q.roundRect ? q.roundRect(10, 14, 148, 140, 22) : q.rect(10, 14, 148, 140); q.clip(); q.drawImage(paper(id), 0, 0, 330, 330, 10, 14, 148, 148); }).toDataURL());
    if (!THREE) return '';
    if (!tr) {
      tr = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); tr.setSize(Z, Z, false); tr.setClearColor(0, 0);
      ts = new THREE.Scene(); ts.add(new THREE.HemisphereLight(0xffffff, 0xd9c6ee, 2.1)); const d = new THREE.DirectionalLight(0xfff3e4, 1.7); d.position.set(-4, 9, 8); ts.add(d);
      tc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
    }
    const o = skin ? P.claw3d(THREE, id.slice(5)) : mesh(id, dye > 0 ? dye : 0), box = new THREE.Box3(), wall = f.kind === 'hang' || f.kind === 'fix', c = new THREE.Vector3(), z = new THREE.Vector3();
    o.traverse((q) => { q.castShadow = q.receiveShadow = false; }); for (const q of o.children.slice()) if (q.userData.halo) o.remove(q);
    o.rotation.set(wall ? 0.05 : f.kind === 'rug' ? 0.85 : skin ? 0.34 : 0.42, wall ? -0.25 : f.kind === 'rug' || skin ? 0 : -0.5, 0, 'XYZ'); ts.add(o); box.setFromObject(o, true); box.getCenter(c); box.getSize(z);
    const h = Math.max(z.x, z.y) / 2 * 1.06; Object.assign(tc, { left: -h, right: h, top: h, bottom: -h }); tc.position.set(c.x, c.y, c.z + 150); tc.updateProjectionMatrix();
    if (skin) tr.setSize(Z * 2, Z * 2, false);
    tr.render(ts, tc); ts.remove(o);
    TH[key] = tr.domElement.toDataURL();
    if (skin) { tr.setSize(Z, Z, false); const M = new Set(); o.traverse((q) => { if (q.isMesh) { q.geometry.dispose(); M.add(q.material); } }); M.forEach((q) => q.dispose()); }
    return TH[key];
  };

  const ROOMS = P.ROOMS = [];
  P.addRoom = function (o) {
    if (o.en && P.EN) Object.assign(P.EN, o.en);
    const rows = (o.items ? o.items(F) : []); P.TD(rows); const nm = [o.name]; P.TD(nm); o.name = nm[0];
    for (const f of rows) { f.room = o.n; f.price = f.price * (o.cost || 1); dear(f); if (o.n > 1) f.lv = LATER[f.lv] || f.lv; now(f); L.push(f); }
    for (const k in o.make || {}) MAKE[k] = () => o.make[k](K);
    for (const k in o.paper || {}) PAPER[k] = (q) => o.paper[k](q, K);
    Object.assign(SCALE, o.scale); Object.assign(LIGHT, o.light);
    ROOMS[o.n] = o; P.USE = Object.assign(P.USE || {}, o.use);
  };
  P.addSeason = function (o) {
    if (o.en && P.EN) Object.assign(P.EN, o.en);
    const rows = o.items(F); P.TD(rows);
    for (const f of rows) { f.season = o.id; L.push(f); }
    for (const k in o.make || {}) MAKE[k] = () => o.make[k](K);
    for (const k in o.paper || {}) PAPER[k] = (q) => o.paper[k](q, K);
    Object.assign(SCALE, o.scale); Object.assign(LIGHT, o.light); P.USE = Object.assign(P.USE || {}, o.use);      // use: 인형이 어떻게 쓰는지(room_use.js)
  };
  let shell = null, root = null, host = null;
  const setPaper = (kind, id) => {
    if (!shell || !PAPER[id]) return;
    const c = paper(id), t = tex(c); t.wrapS = t.wrapT = id === 'f_snow' || id === 'f_sand' ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;      // 스테이지 바닥 그림은 가장자리가 이어지지 않는다
    if (kind === 'floor') { t.repeat.set(shell.W / 30, shell.D / 30); shell.floor.map.dispose(); shell.floor.map = t; shell.floor.roughness = /^f_(marble|gold|tile)/.test(id) ? 0.28 : 0.72; return; }
    const u = tex(c); u.wrapS = u.wrapT = THREE.RepeatWrapping; t.repeat.set(shell.W / 24, shell.H / 24); u.repeat.set(shell.D / 24, shell.H / 24);
    shell.wall.map.dispose(); shell.side.map.dispose(); shell.wall.map = t; shell.side.map = u;
  };
  function buildShell(i) {
    const o = ROOMS[i] || {}, S = Object.assign(P.roomSize, SIZE, o.size), Z0 = S.Z0, Z1 = 74, HH = S.H, RX = S.RX, W = 2 * RX, D = Z1 - Z0;
    if (root) { host.remove(root); root.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); }
    if (shell) for (const k of ['floor', 'wall', 'side']) { shell[k].map.dispose(); shell[k].dispose(); }
    root = new THREE.Group(); delete made.bulbs;
    const m = () => new THREE.MeshStandardMaterial({ map: tex(sheet(2, 2, () => {})), roughness: 0.92 });
    const plane = (w, h, mt, x, y, z, rx, ry) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); q.position.set(x, y, z); q.rotation.set(rx || 0, ry || 0, 0); q.receiveShadow = true; root.add(q); return q; };
    shell = { W, D, H: HH, floor: m(), wall: m(), side: m() }; shell.floor.roughness = 0.72;
    plane(W, D, shell.floor, 0, 0, (Z0 + Z1) / 2, -HP); plane(W, HH, shell.wall, 0, HH / 2, Z0); plane(D, HH, shell.side, -RX, HH / 2, (Z0 + Z1) / 2, 0, HP).receiveShadow = false; plane(D, HH, shell.side, RX, HH / 2, (Z0 + Z1) / 2, 0, -HP).receiveShadow = false;
    g = new THREE.Group(); const sk = o.skirt === undefined ? C.white : o.skirt;
    if (sk !== null) { B(W, 1.8, 1.3, 0.4, sk, 0, 0, Z0 + 0.7); B(W, 2, 2, 0.6, sk, 0, HH - 2, Z0 + 0.9); }
    if (o.shell) { seed = 11; try { o.shell(K, S); } catch (e) { console.error('방 구조', e); } }
    for (const p of merge(g, 1)) { const q = new THREE.Mesh(p.geo, p.mat); q.receiveShadow = p.get; q.castShadow = false; root.add(q); } g = null;
    host.add(root);
  }
  P.buildRoom = function (R) {
    init(R.THREE); host = R.scene; buildShell(P.deco ? P.deco.at : 0);
    if (P.deco && P.deco.furnish) P.deco.furnish(host); else { setPaper('wall', 'w_moon'); setPaper('floor', 'f_wood'); }
    return root;
  };
  const K = { get THREE() { return THREE; }, C, TAU, HP, put, B, CY, S, H, N, T, E, puff, au, gl, vi, poly, starS, heartS, moonS, umb, both, sheet, tex, pic, face, dot, star, moon, heart, flake, wool, round, win, frame, wood, grid, fillAll, rnd, move(n) { mv = n || ''; } };
  P.furni = { def, get, mesh, repaint, look: (id) => { const l = look(id); return l && { near: l.near }; }, setPaper, init, shell: buildShell, kit: K, halo(v) { haloM.opacity = v; }, shine(v) { fineM.metal.envMapIntensity = 1.25 * v; fineM.gloss.envMapIntensity = 0.5 * v; fineM.glass.envMapIntensity = 0.9 * v; } };
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls || !P.dollKit.sew) return;
  const { both, felt, satin, gloss, flat, jelly, kept, lit, ell, pin, sew, seat } = P.dollKit, TAU = Math.PI * 2, HALF = Math.PI / 2;

  const steps = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0, i));
  const soft = (v) => { const t = Math.min(Math.max(v, 0), 1); return t * t * (3 - 2 * t); };
  const keptFur = (K, c) => ({ userData: { base: K.dye('fur', c).userData.base, dye: K.dye('gloss', c).userData.dye.clone().multiplyScalar(1.2), kind: 'fur' } });

  const nor = (S, p) => {
    const e = 0.004, n = [0, 1, 2].map((i) => { const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; return S.f(a[0], a[1], a[2]) - S.f(b[0], b[1], b[2]); }), l = Math.hypot(n[0], n[1], n[2]) || 1;
    return n.map((v) => v / l);
  };
  const hit = (S, o, d) => {          // o(안쪽)에서 d 쪽으로 나가 겉면을 만나는 자리
    let a = 0, b = 2; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (S.f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 1) a = m; else b = m; }
    const p = [o[0] + d[0] * a, o[1] + d[1] * a, o[2] + d[2] * a]; return { p, n: nor(S, p) };
  };
  const unit = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const ray = (S, x, y, z) => hit(S, S.c, unit(x, y, z));                                               // 가운데에서 그 방향
  const girth = (S, a, y) => hit(S, [S.c[0], y, S.c[2]], [Math.sin(a), 0, Math.cos(a)]);                      // 높이 y 의 둘레 (a = 0 이 앞)
  const raise = (s, o) => ({ p: s.p.map((v, i) => v + s.n[i] * o), n: s.n });
  const near = (S, s, a, b) => {      // 자리 s 에서 겉면을 따라 (a, b) 만큼 옆·위로 옮긴 자리
    const n = s.n; let u = [n[2], 0, -n[0]]; const l = Math.hypot(u[0], u[2]); u = l < 1e-3 ? [1, 0, 0] : u.map((v) => v / l);
    const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    return hit(S, [0, 1, 2].map((i) => s.p[i] + u[i] * a + v[i] * b - n[i] * 0.16), n);
  };
  const loop = (S, s, w, h, n) => steps(n, (_, i) => near(S, s, Math.cos(i / n * TAU) * w, Math.sin(i / n * TAU) * h));
  const lump = (R, s, c) => ({ c, f: (x, y, z) => { x = (x - c[0]) / s[0]; y = (y - c[1]) / s[1]; z = (z - c[2]) / s[2]; const l = Math.hypot(x, y, z) || 1e-6; return l / R(x / l, y / l, z / l); } });
  const lathe = (geo) => {
    const q = geo.parameters.points;
    return { c: [0, 0, 0], f: (x, y, z) => { let r = 1e-4; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], t = (y - a.y) / (b.y - a.y || 1e-6); if (t >= 0 && t <= 1) r = Math.max(r, a.x + (b.x - a.x) * t); } return Math.hypot(x, z) / r; } };
  };
  const rope = (pts) => ({ c: pts[0].slice(0, 3), f: (x, y, z) => {
    let m = 9;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], t = Math.min(Math.max(((x - a[0]) * u + (y - a[1]) * v + (z - a[2]) * w) / (u * u + v * v + w * w || 1e-6), 0), 1);
      m = Math.min(m, Math.hypot(x - a[0] - u * t, y - a[1] - v * t, z - a[2] - w * t) / (a[3] + (b[3] - a[3]) * t));
    }
    return m;
  } });
  const blend = (c, k, list) => ({ c, f: (x, y, z) => { let s = 0; for (const e of list) s += Math.exp(-k * (e.f(x, y, z) - 1)); return 1 - Math.log(s) / k; } });
  const mold = (K, name, S, w, h) => K.blob(name, (x, y, z) => { let a = 0.1, b = 1.8; for (let i = 0; i < 15; i++) { const m = (a + b) / 2; if (S.f(S.c[0] + x * m, S.c[1] + y * m, S.c[2] + z * m) < 1) a = m; else b = m; } return a; }, w, h);

  const mini = (K) => K.blob('desert_dot', () => 1, 8, 4);
  const hoop = (K, k, seg, side) => K.turn('desert_hoop' + k + '/' + (seg || 30) + '/' + (side || 8), steps((side || 8) + 1, (t) => { const a = (t * 2 - 1) * Math.PI; return [1 + k * Math.cos(a), k * Math.sin(a)]; }), seg || 30);
  const GHOST = new Map(), ghost = (m) => GHOST.get(m) || GHOST.set(m, { userData: { base: m.userData.base, dye: m.userData.dye, kind: 'flat' } }).get(m);
  function furry(K, name, m, pts, seg, side) {      // 속에 숨긴 작은 공들이 관 겉면에 털을 심는다
    K.add(K.tube(name, pts, seg, side), m, 0, 0, 0, 1, 1, 1, true);
    for (let i = 0; i < pts.length - 1; i++) for (const t of [0, 0.5]) { const a = pts[i], b = pts[i + 1], q = a.map((v, j) => v + (b[j] - v) * t); K.add(mini(K), ghost(m), q[0], q[1], q[2], q[3] * 0.94, q[3] * 0.94, q[3] * 0.94).userData.hairy = true; }
  }

  const stitch = (K, m, list, th, closed, to) => list.forEach((s, i) => {
    const N = list.length, a = list[i ? i - 1 : closed ? N - 1 : 0].p, b = list[i < N - 1 ? i + 1 : closed ? 0 : i].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], gap = Math.hypot(d[0], d[1], d[2]) / (closed || (i && i < N - 1) ? 2 : 1);
    const e = K.add(mini(K), m, s.p[0], s.p[1], s.p[2], gap * 0.31, th || 0.014, th || 0.014, false, to), V = e.position.constructor, x = new V(...d), z = new V(...s.n);
    x.addScaledVector(z, -x.dot(z)).normalize(); e.quaternion.setFromRotationMatrix(new e.matrix.constructor().makeBasis(x, new V().crossVectors(z, x), z));
  });
  const BIG = new Map(), Z = 20;
  const clean = (K, geo, m, x, y, z, sx, sy, sz, shadow, to) => { if (!BIG.has(geo)) BIG.set(geo, geo.clone().scale(Z, Z, Z)); return K.add(BIG.get(geo), m, x, y, z, sx / Z, sy / Z, sz / Z, shadow, to); };
  const CLOTH = new Map();
  function sheet(K, name, m, at, nu, nv, th, lined, vr) {
    for (const inner of lined ? [false, true] : [false]) {
      const key = name + inner; let geo = CLOTH.get(key);
      if (!geo) {
        const pos = [], uv = [], idx = [], R = nv + 3, C = nu + 3, n0 = [];
        for (let i = -1; i <= nv + 1; i++) for (let j = -1; j <= nu + 1; j++) {
          const v = Math.min(Math.max(i / nv, 0), 1), u = Math.min(Math.max(j / nu, 0), 1), s = at(u, v), out = i < 0 || j < 0 || i > nv || j > nu, rim = i === 0 || j === 0 || i === nv || j === nu;
          const o = inner ? (out ? -0.2 : -0.45) * th : (out ? -0.2 : rim ? 0.72 : 1) * th;
          pos.push(...s.p.map((q, e) => (q + s.n[e] * o) * Z)); uv.push(u, vr ? vr[0] + (vr[1] - vr[0]) * v : v); n0.push(...s.n);
          if (i <= nv && j <= nu) { const x = (i + 1) * C + j + 1, y = x + C; idx.push(x, y, x + 1, x + 1, y, y + 1); }
        }
        const T = P.THREE; geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
        const N = geo.attributes.normal; let side = 0; for (let i = 0; i < N.count; i++) side += (N.getX(i) * n0[i * 3] + N.getY(i) * n0[i * 3 + 1] + N.getZ(i) * n0[i * 3 + 2]) * (inner ? -1 : 1);
        if (side < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } geo.setIndex(idx); geo.computeVertexNormals(); }
        geo.userData.grid = [R, C]; CLOTH.set(key, geo);
      }
      K.add(geo, m, 0, 0, 0, 1 / Z, 1 / Z, 1 / Z, true);
    }
  }

  const eyeOn = (K, S, x, y, w, rim) => { const s = pin(S, x, y); sew(K, rim, S, s, w * 1.2, w * 1.34, 0.016); K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, w, w * 1.15, w * 0.52, false, seat(K, s, -0.008)); return s; };
  const mouthOn = (K, S, x, y, w, out) => K.mouth(0, 0, w, seat(K, pin(S, x, y), out || 0.014));
  const cheekOn = (K, S, x, y, w, c) => sew(K, kept(K, 'felt', c || '#ff9db0'), S, pin(S, x, y), w || 0.11, (w || 0.11) * 0.62, 0.014);

  const cactusR = (x, y, z) => 1 - 0.115 * (1 - Math.pow(Math.abs(Math.cos(5 * Math.atan2(x, z))), 0.6)) * soft(Math.hypot(x, z) / 0.6) * (1 - 0.88 * soft((z - 0.5) / 0.34) * soft((0.75 - Math.abs(x)) / 0.3));
  const headR = (x, y, z) => Math.pow(Math.pow(Math.abs(x), 2.4) + Math.pow(Math.abs(y), 2.4) + Math.pow(Math.abs(z), 2.2), -1 / 2.35) * (1 + 0.05 * Math.max(-y, 0) * Math.abs(x));
  const COIL = { end: TAU * 2.35 };
  const coilAt = (a) => { const t = a / COIL.end; return [Math.sin(a) * (0.67 - 0.3 * t), -0.68 + 0.56 * soft((a - 1.6) / (COIL.end - 1.6)) , Math.cos(a) * (0.67 - 0.3 * t), a < 1.4 ? 0.1 + 0.22 * soft(a / 1.4) : 0.32 - 0.03 * t]; };
  const coil = () => {
    const raw = [[1.2, -0.38, 0.5, 0.05], [1.12, -0.52, 0.5, 0.075], [0.98, -0.68, 0.5, 0.115]], P0 = 200;
    for (let i = 0; i <= P0; i++) { const a = 0.95 + (COIL.end - 0.95) * i / P0; raw.push(coilAt(a)); }
    const L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]));
    let j = 1; return steps(56, (t) => { const d = t * L[L.length - 1]; while (j < L.length - 1 && L[j] < d) j++; const f = (d - L[j - 1]) / (L[j] - L[j - 1] || 1); return raw[j].map((v, i) => raw[j - 1][i] + (v - raw[j - 1][i]) * f); });
  };

  const CAMEL = blend([0, -0.3, -0.16], 9, [ell(0.87, 0.56, 0.8, 0, -0.42, -0.14), ell(0.34, 0.56, 0.27, 0, 0.42, 0.02), ell(0.37, 0.44, 0.28, 0, 0.26, -0.6)]);
  const CAMEL_HEAD = blend([0, 0.03, 0.6], 8, [ell(0.51, 0.43, 0.44, 0, 0.16, 0.5), ell(0.4, 0.27, 0.31, 0, -0.17, 0.76)]);
  const FENNEC = blend([0, -0.12, 0.04], 8, [ell(0.87, 0.6, 0.68, 0, 0.04, 0.1), ell(0.64, 0.45, 0.58, 0, -0.52, -0.04)]);
  const leafR = (x, y) => 1 + 0.22 * Math.pow(Math.max(y, 0), 5);      // 끝이 살짝 뾰족한 귀
  const MEER = blend([0, -0.05, 0], 6, [ell(0.52, 0.45, 0.5, 0, 0.6, 0.05), ell(0.69, 0.75, 0.64, 0, -0.24, 0)]);
  const toward = (S, x, y, side) => { const q = pin(S, x, y, side).p; return [q[0] - S.c[0], q[1] - S.c[1], q[2] - S.c[2]]; };      // 그림 붓(D.px)에 넘길 방향
  const rgb = (c) => { const v = parseInt(c.slice(1), 16); return 'rgb(' + (v >> 16) + ',' + (v >> 8 & 255) + ',' + (v & 255) + ')'; };      // 색이 다른 인형에서도 그대로 남는 물감

  const heartOut = (c, s) => { let a = 0.3, b = 1.6; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, x = c * m, y = s * m + 0.08, q = x * x + y * y - 1; if (q * q * q - x * x * y * y * y * 1.25 < 0) a = m; else b = m; } return a; };
  const heartR = (x, y, z) => { const h = Math.hypot(x, y) || 1e-6, r = heartOut(x / h, y / h); return Math.pow(Math.pow(h / r, 2.3) + Math.pow(Math.abs(z), 2.3), -1 / 2.3); };
  const SPH_HEAD = ell(0.56, 0.46, 0.47, 0, 0.26, 0.3), SPH_BODY = ell(0.78, 0.56, 0.86, 0, -0.44, -0.14), SPH_CHEST = ell(0.5, 0.5, 0.44, 0, -0.32, 0.3);
  const SPH_FRONT = { c: [0, -0.2, 0.2], f: (x, y, z) => Math.min(SPH_HEAD.f(x, y, z), SPH_BODY.f(x, y, z), SPH_CHEST.f(x, y, z)) };
  const NEMES = [[0.02, 0.93], [0.3, 0.9], [0.53, 0.77], [0.65, 0.55], [0.71, 0.3], [0.8, 0.07], [0.93, -0.14], [1.03, -0.33]], GAP = 0.84, HEM = 0.43;
  const nemesAt = (a, v) => {
    const x = Math.min(Math.max(v, 0), 1) * (1 - 0.24 * soft(-Math.cos(a) * 1.4 - 0.2) * soft((v - HEM) / 0.5)) * (NEMES.length - 1), i = Math.min(Math.floor(x), NEMES.length - 2), f = x - i, p = (j) => NEMES[Math.min(Math.max(j, 0), NEMES.length - 1)];
    const q = [0, 1].map((e) => { const A = p(i - 1)[e], B = p(i)[e], C = p(i + 1)[e], D = p(i + 2)[e]; return B + 0.5 * f * (C - A + f * (2 * A - 5 * B + 4 * C - D + f * (3 * (B - C) + D - A))); });
    const s = Math.sin(a), c = Math.cos(a), back = soft(-c), r = q[0] * (1 - 0.3 * back * v * v) / Math.sqrt(s * s + c * c / (0.76 * 0.76));
    let d = r; for (let n = 0; n < 60 && SPH_HEAD.f(s * d, q[1], 0.1 + c * d) < 1.05; n++) d += 0.006;      // 머리 위로는 머리를 감싼다
    return [s * d, q[1], 0.1 + c * d];
  };
  const nemes = (a0, a1, v0, v1) => (u, v) => {
    const at = (u, v) => nemesAt(a0 + (a1 - a0) * u, v0 + (v1 - v0) * v), e = 0.012, w = Math.max(v, v0 < 0.1 ? 0.06 : 0), A = at(u + e, w), B = at(u - e, w), C = at(u, w + e), D = at(u, w - e), a = A.map((q, i) => q - B[i]), b = C.map((q, i) => q - D[i]);
    const p = at(u, v), n = unit(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]), k = n[0] * p[0] + n[1] * 0.4 + n[2] * (p[2] - 0.1) < 0 ? -1 : 1;
    return { p, n: v0 < 0.1 && v < 0.06 ? [0, 1, 0] : n.map((q) => q * k) };
  };

  Object.assign(P.EN = P.EN || {}, {
    '낙타봉봉': 'Camelly', '터벅 춤': 'Plod Dance', '물은 지난달에 마셨어': 'I drank last month. I\'m fine', '딸기우유 낙타봉봉': 'Berry Milk Camelly',
    '쫑긋여우': 'Fennie', '모래 점프': 'Sand Jump', '방금 과자 봉지 소리죠?': 'Was that a snack bag just now?', '라벤더 쫑긋여우': 'Lavender Fennie',
    '선인장군': 'Cactino', '만세 삼창': 'Three Cheers', '꽃 하나 피우고 퇴근': 'One flower. Done for today', '레몬 선인장군': 'Lemon Cactino',
    '전갈콕': 'Scorpy', '하트 콕콕': 'Heart Poke', '하트인 줄 알았지?': 'You fell for the heart', '바닷빛 전갈콕': 'Ocean Scorpy',
    '미어캣캣': 'Meerkitty', '차렷 경례': 'Little Salute', '이상 무! 어, 저거 뭐야?': 'All clear! Wait, what\'s that?', '민트 미어캣캣': 'Mint Meerkitty',
    '코브랑': 'Cobrina', '피리 춤': 'Flute Dance', '피리 소리! 또 춤춰야 해': 'A flute! Now I have to dance', '산딸기 코브랑': 'Raspberry Cobrina',
    '스핑냥스': 'Sphinxie', '식빵 굽기': 'Loaf Time', '문제 까먹었다. 통과': 'Forgot my riddle. Go ahead', '밤하늘 스핑냥스': 'Midnight Sphinxie',
    '램프지니': 'Genielamp', '연기 쇼': 'Smoke Show', '소원 두 개는 내가 썼어': 'I used two of your wishes', '에메랄드 램프지니': 'Emerald Genielamp',
    '부위:앞쪽 혹': 'the front hump', '부위:뒤쪽 혹': 'the back hump', '부위:선인장 팔': 'the cactus arm', '부위:꽃': 'the flower', '부위:하트 꼬리': 'the heart tail', '부위:머리': 'the head',
    '부위:목깃': 'the hood', '부위:꼬리 끝': 'the tail tip', '부위:두건 자락': 'the headdress', '부위:주둥이': 'the spout', '부위:손잡이': 'the handle', '부위:연기': 'the smoke',
  });
  P.addDolls(7, [
    {
      type: { id: 'camel', name: '낙타봉봉', icon: '🐫', r: 4.2, weight: 0.45, pick: 1, trait: 'calm', trick: '터벅 춤', as: 'waddle', color: '#eab268', belly: '#fff0d2', line: '물은 지난달에 마셨어', badge: '#a9e3dc' },
      parts: [{ name: '앞쪽 혹', a: [0, 0.5, 0.05], b: [0, 0.84, 0.04], rad: 0.27, k: 1.15 }, { name: '뒤쪽 혹', a: [0, 0.36, -0.56], b: [0, 0.6, -0.62], rad: 0.27, k: 1.1 }],
      skin: { bare: true, seam: false, eye: '#8a5a2c', body: '#eab268', belly: '#fff0d2', fluff: 0.5, thread: 'rgba(130,75,20,', label: [-0.42, -0.6, -0.74] },
      hair: [1080, 0.036, 0.0085],
      rig: { arm: [0.46, -0.78, 0.3], lift: 0.5 },
      paint(g, D) {      // 혹과 정수리는 짙은 털, 주둥이와 가슴은 크림
        const q = g.createLinearGradient(0, 0, 0, D.H * 0.24); q.addColorStop(0, 'rgba(178,128,122,.95)'); q.addColorStop(0.45, 'rgba(178,128,122,.6)'); q.addColorStop(1, 'rgba(178,128,122,0)'); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(0, 0, D.W, D.H * 0.24); g.globalCompositeOperation = 'source-over';
        P.dollKit.patch(g, D, '#fff0d2', [[0, -0.55, 0.62, 0.72, 0.5]]);
      },
      build(K) {
        const fur = K.part(K.S.body), dark = K.part('#a9713a'), cream = K.part('#fff0d2'), toe = K.part('#8d5a30'), sun = lit(kept(K, 'felt', '#ffc83f'), 1.05), coral = kept(K, 'felt', '#ff6f6a');
        const c = CAMEL.c, h = CAMEL_HEAD.c, lidC = K.part('#d99c55');
        K.add(mold(K, 'camel_body', CAMEL, 40, 32), K.body(), c[0], c[1], c[2], 1, 1, 1, true);
        K.add(K.SPH, fur, 0, -0.24, 0.42, 0.42, 0.44, 0.34, true);
        K.add(mold(K, 'camel_head', CAMEL_HEAD, 36, 26), K.body(), h[0], h[1], h[2], 1, 1, 1, true).userData.head = true;
        both((k) => {
          const w = 0.128, s = eyeOn(K, CAMEL_HEAD, k * 0.32, 0.2, w, K.part('#7a4a22')), q = seat(K, s, 0);
          const lid = K.group(0, 0, -0.008, q); lid.rotation.z = -k * 0.26;
          K.add(K.turn('camel_lid', steps(8, (t) => { const a = (1 - t) * 0.9; return [Math.sin(a), Math.cos(a)]; }), 26), lidC, 0, 0, 0, w * 1.12, w * 1.26, w * 0.68, false, lid);
          K.add(hoop(K, 0.075, 26, 6), K.INK, 0, w * 0.785, 0, w * 0.87, w * 0.87, w * 0.54, false, lid);
          for (const j of [0, 1, 2]) K.add(K.tube('camel_lash', [[0, 0, 0, 0.018], [0.05, -0.004, 0.016, 0.015], [0.1, -0.045, 0.02, 0.007]], 8, 6), K.INK, k * w * (0.88 - j * 0.15), w * (0.78 + j * 0.03), w * (0.08 + j * 0.2), k, 1, 1, false, lid).rotation.z = k * (0.12 + j * 0.34);
          sew(K, keptFur(K, '#ff9c9a'), CAMEL_HEAD, pin(CAMEL_HEAD, k * 0.44, -0.02), 0.09, 0.058, 0.014);
          K.add(mini(K), toe, 0, 0, 0, 0.036, 0.022, 0.014, false, seat(K, pin(CAMEL_HEAD, k * 0.11, -0.035), 0.004)).rotation.z = k * 0.5;      // 콧구멍
          K.add(K.ARC, K.INK, k * 0.066, 0, 0, 0.066, 0.06, 0.055, false, seat(K, pin(CAMEL_HEAD, 0, -0.16), 0.008)).rotation.z = Math.PI;      // 갈라진 윗입술
          const e = K.group(k * 0.45, 0.42, 0.38); e.rotation.set(0.1, k * 0.2, -k * 1.05);
          K.add(K.SPH, fur, 0, 0.13, 0, 0.11, 0.19, 0.075, true, e); K.add(K.SPH, keptFur(K, '#ffb9a8'), 0, 0.13, 0.05, 0.065, 0.13, 0.045, false, e);
          K.tag('arm' + k);
          K.add(K.SPH, fur, k * 0.44, -0.805, 0.46, 0.2, 0.18, 0.36, true); K.add(K.SPH, toe, k * 0.44, -0.87, 0.74, 0.17, 0.125, 0.14, true); K.add(K.SPH, K.part('#6f4524'), k * 0.44, -0.83, 0.87, 0.012, 0.07, 0.02);
          K.tag('');
          K.add(K.SPH, fur, k * 0.64, -0.75, -0.3, 0.26, 0.225, 0.42, true); K.add(K.SPH, toe, k * 0.72, -0.88, 0.06, 0.15, 0.115, 0.15, true);
        });
        for (const [a, b, z] of [[0, 0.98, 0.02], [0, 0.7, -0.6]]) for (const e of [[0, 0.03, 0.13], [0.09, -0.02, 0.1], [-0.09, -0.02, 0.1]]) K.add(K.SPH, dark, a + e[0], b + e[1], z, e[2], e[2] * 0.8, e[2], true);
        for (const e of [[0, 0.61, 0.56, 0.17, 0.12, 0.16, 0], [0.13, 0.57, 0.6, 0.12, 0.1, 0.12, -0.5], [-0.13, 0.57, 0.6, 0.12, 0.1, 0.12, 0.5], [0.02, 0.55, 0.74, 0.1, 0.085, 0.1, 0]]) { const m = K.add(K.SPH, dark, e[0], e[1], e[2], e[3], e[4], e[5], true); m.rotation.z = e[6]; }
        const at = (u, v) => { const a = (u - 0.5) * 3.5, w = 0.15 + 0.27 * soft((Math.abs(a) - 0.45) / 0.9); return hit(CAMEL, [0, -0.3, -0.265], (() => { const z = (v - 0.5) * 2 * w; return unit(Math.sin(a) * 0.75, Math.cos(a) * 0.75, z); })()); };
        const cloth = K.weave('camel_rug', (g, w, h) => {
          const teal = rgb('#25aaa4'), red = rgb('#f2616b'), milk = rgb('#fff2d8'), gold = rgb('#ffc53d');
          g.fillStyle = teal; g.fillRect(0, 0, w, h);
          for (const y of [0, h * 0.86]) { g.fillStyle = red; g.fillRect(0, y, w, h * 0.14); }
          for (const y of [h * 0.14, h * 0.82]) { g.fillStyle = milk; g.fillRect(0, y, w, h * 0.04); }
          for (let i = 0; i < 13; i++) { if (i === 6) continue; const x = (i + 0.5) / 13 * w; for (const [r, c] of [[1, milk], [0.7, red], [0.36, gold]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 8.5 * r, h / 2); g.lineTo(x, h / 2 - 27 * r); g.lineTo(x + 8.5 * r, h / 2); g.lineTo(x, h / 2 + 27 * r); g.fill(); } }
          g.fillStyle = gold; for (let i = 0; i < 26; i++) for (const y of [0.07, 0.93]) { g.beginPath(); g.arc((i + 0.5) / 26 * w, h * y, 2.4, 0, TAU); g.fill(); }
          for (const x of [0, w * 0.972]) { g.fillStyle = gold; g.fillRect(x, 0, w * 0.028, h); }
        }, 256, 128);
        sheet(K, 'camel_rug', cloth, at, 34, 10, 0.045);
        const skirt = K.turn('camel_tassel', [[0, 0.02], [0.034, 0.01], [0.034, -0.03], [0.06, -0.13], [0.066, -0.18], [0, -0.17]], 9);
        for (const u of [0, 1]) steps(6, (t) => { const s = at(u, 0.05 + t * 0.9), k = u ? 1 : -1, q = K.group(s.p[0] + k * 0.035, s.p[1] - 0.01, s.p[2]); q.rotation.z = -k * 0.12; K.add(mini(K), coral, 0, 0, 0, 0.048, 0.044, 0.048, false, q); K.add(skirt, sun, 0, -0.03, 0, 1, 1, 1, true, q); });
        K.add(K.tube('camel_tail', [[0, -0.3, -0.92, 0.075], [0.03, -0.42, -1.04, 0.06], [0.08, -0.62, -1.05, 0.05]], 12, 10), fur, 0, 0, 0, 1, 1, 1, true);
        K.add(K.SPH, dark, 0.1, -0.74, -1.02, 0.09, 0.15, 0.09, true).rotation.z = 0.15;
      },
    },
    {
      type: { id: 'fennec', name: '쫑긋여우', icon: '🦊', r: 3.5, weight: 0.27, pick: 3, trait: 'shy', trick: '모래 점프', as: 'frog', color: '#ffdfa0', belly: '#fffaf0', line: '방금 과자 봉지 소리죠?', badge: '#9fd6ec' },
      parts: [{ name: '큰 귀', a: [0.42, 0.48, 0], b: [0.88, 1.0, 0], rad: 0.27, k: 1.1, twin: true }, { name: '꼬리', a: [0.6, -0.68, -0.6], b: [0.96, -0.66, -0.2], rad: 0.27, k: 0.95 }, { name: '꼬리', a: [0.98, -0.66, 0.0], b: [0.84, -0.7, 0.48], rad: 0.27, k: 0.9 }],
      skin: { bare: true, seam: false, eye: '#7a5230', body: '#ffdfa0', belly: '#fffaf0', fluff: 0.5, thread: 'rgba(170,115,60,', label: [-0.55, -0.64, -0.24] },
      hair: [1700, 0.036, 0.008],
      rig: { arm: [0.22, -0.6, 0.52], lift: 0.5 },
      paint(g, D) {
        const f = (x, y) => toward(FENNEC, x, y);
        P.dollKit.patch(g, D, '#fffaf0', [[...f(0.3, -0.12), 0.36, 0.24, 0.1], [...f(-0.3, -0.12), 0.36, 0.24, -0.1], [...f(0, -0.1), 0.26, 0.24], [...f(0, -0.6), 0.36, 0.42]]);
        const q = g.createLinearGradient(0, 0, 0, D.H * 0.36); q.addColorStop(0, 'rgba(240,170,100,.5)'); q.addColorStop(1, 'rgba(240,170,100,0)'); g.fillStyle = q; g.fillRect(0, 0, D.W, D.H * 0.36);      // 정수리는 살굿빛
        P.dollKit.patch(g, D, '#eeb873', steps(15, (t) => [...toward(FENNEC, 0, 0.5 - t * 0.75, -1), 0.24 - t * 0.08, 0.2]));      // 등줄기는 진한 살구색
        both((k) => D.blush(g, ...f(k * 0.52, -0.1), 0.17, '255,120,110', 0.75));
        both((k) => { const q = D.px(...f(k * 0.34, 0.33)); g.fillStyle = '#e9b27a'; g.beginPath(); g.ellipse(q[0], q[1], 9, 5.4, 0, 0, TAU); g.fill(); });      // 동그란 눈썹점
      },
      build(K) {
        const cloth = K.part(K.S.body), fur = ghost(cloth), hairy = (m) => { m.userData.hairy = true; return m; }, white = keptFur(K, '#fffaf0'), pink = lit(kept(K, 'felt', '#ffaeb0'), 1.03), tip = K.part('#a8734b'), c = FENNEC.c;
        K.add(mold(K, 'fennec_body', FENNEC, 48, 36), K.body(), c[0], c[1], c[2], 1, 1, 1, true);
        const tuft = K.turn('fennec_tuft', [[0, -0.5], [0.7, -0.42], [1, -0.18], [0.72, 0.16], [0.36, 0.38], [0.12, 0.48], [0, 0.5]], 14, 12);
        both((k) => {
          eyeOn(K, FENNEC, k * 0.35, 0.06, 0.13, K.part('#9a6a42'));
          const q = K.group(k * 0.56, 0.64, -0.02), W = lump(leafR, [0.43, 0.6, 0.14], [0, 0, 0]); q.rotation.set(-0.06, k * 0.16, -k * 0.72);
          hairy(K.add(K.blob('fennec_ear', leafR, 30, 22), fur, 0, 0, 0, 0.43, 0.6, 0.14, true, q));
          sew(K, pink, W, pin(W, 0, 0.03), 0.3, 0.485, 0.026, (t) => 1 + 0.2 * Math.pow(Math.max(Math.sin(t), 0), 5), q);
          sew(K, K.dye('felt', '#edb676'), W, pin(W, 0, 0.05, -1), 0.27, 0.44, 0.026, (t) => 1 + 0.2 * Math.pow(Math.max(Math.sin(t), 0), 5), q);      // 귀 뒤의 살구색 천
          for (const e of [[-0.13, -0.16, 0.24], [0.13, -0.16, -0.24], [0, -0.1, 0]]) clean(K, tuft, white, e[0], e[1], 0.135, 0.085, 0.36, 0.05, false, q).rotation.set(0.05, 0, e[2]);      // 귓속 솜털
          K.tag('arm' + k);
          K.add(K.SPH, cloth, k * 0.22, -0.72, 0.54, 0.15, 0.24, 0.16, true).userData.hairy = false; clean(K, K.SPH, white, k * 0.22, -0.88, 0.62, 0.165, 0.115, 0.18, true);
          for (const j of [-1, 1]) K.add(K.SPH, tip, k * 0.22 + j * 0.05, -0.86, 0.79, 0.01, 0.045, 0.02);
          K.tag('');
        });
        const M = ell(0.17, 0.115, 0.15, 0, -0.1, 0.77); clean(K, K.SPH, white, 0, -0.1, 0.77, 0.17, 0.115, 0.15);
        K.add(K.SPH, K.INK, 0, 0, 0, 0.055, 0.04, 0.035, false, seat(K, pin(M, 0, -0.045), 0.006)); mouthOn(K, M, 0, -0.115, 0.062, 0.006);
        for (const e of [[0, -0.44, 0.6, 0.13, 0.34, 0], [0.13, -0.41, 0.57, 0.12, 0.3, 0.45], [-0.13, -0.41, 0.57, 0.12, 0.3, -0.45]]) clean(K, tuft, white, e[0], e[1], e[2], e[3], e[4], 0.07, true).rotation.set(-0.1, 0, Math.PI + e[5]);
        furry(K, 'fennec_tail', cloth, [[0.12, -0.6, -0.56, 0.17], [0.42, -0.66, -0.66, 0.26], [0.74, -0.66, -0.5, 0.32], [0.88, -0.655, -0.26, 0.335]], 20, 16);
        furry(K, 'fennec_tip', tip, [[0.86, -0.655, -0.3, 0.32], [0.93, -0.655, -0.08, 0.335], [0.915, -0.66, 0.18, 0.315], [0.85, -0.68, 0.42, 0.28], [0.7, -0.73, 0.63, 0.205], [0.53, -0.79, 0.76, 0.1]], 20, 14);
      },
    },
    {
      type: { id: 'cactus', name: '선인장군', icon: '🌵', r: 3.7, weight: 0.3, pick: 2, trait: 'calm', trick: '만세 삼창', as: 'chick', color: '#79cf74', belly: '#e98a5c', line: '꽃 하나 피우고 퇴근', badge: '#ffe1b8' },
      parts: [{ name: '선인장 팔', a: [0.82, 0.04, 0.02], b: [1.14, 0.52, 0.02], rad: 0.2, k: 1.1, twin: true }, { name: '꽃', a: [0, 0.86, 0.04], b: [0, 1.06, 0.08], rad: 0.26, k: 0.75 }],
      skin: { bare: true, felt: true, seam: false, eye: '#3f8f4a', body: '#79cf74', belly: '#d8f0a8', fluff: 0, thread: 'rgba(30,110,60,', label: [0.27, -0.66, -0.53] },
      hair: null,
      rig: { arm: [0.8, 0.04, 0.02], lift: 0.35 },
      paint(g, D) {      // 골마다 짙은 초록이 스며 있다
        for (let i = 0; i < 10; i++) {
          const x = ((i + 0.5) / 10 + 0.25) % 1 * D.W, w = D.W * 0.026;
          for (const o of [-D.W, 0, D.W]) { const q = g.createLinearGradient(x - w + o, 0, x + w + o, 0); q.addColorStop(0, 'rgba(35,130,75,0)'); q.addColorStop(0.5, 'rgba(35,130,75,.5)'); q.addColorStop(1, 'rgba(35,130,75,0)'); g.fillStyle = q; g.fillRect(x - w + o, D.H * 0.06, w * 2, D.H * 0.86); }
        }
        const q = D.px(0, -0.12, 1); const m = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], D.W * 0.115); m.addColorStop(0, 'rgba(255,255,140,.3)'); m.addColorStop(0.7, 'rgba(255,255,140,.22)'); m.addColorStop(1, 'rgba(255,255,140,0)'); g.fillStyle = m; g.fillRect(q[0] - D.W * 0.12, q[1] - D.W * 0.12, D.W * 0.24, D.W * 0.24);      // 얼굴 자리는 맑게
      },
      build(K) {
        const skin = felt(K, K.S.body), deep = felt(K, '#4fae62'), thorn = lit(kept(K, 'felt', '#fffbe6'), 1.12), pot = felt(K, '#e58355'), potDeep = felt(K, '#c9673f'), cream = lit(kept(K, 'felt', '#ffe9cc'), 1.08), teal = kept(K, 'felt', '#3fbfb4');
        const S = lump(cactusR, [0.88, 0.83, 0.85], [0, 0.12, 0]);
        K.add(K.blob('cactus_body', cactusR, 80, 26), K.body(), 0, 0.12, 0, 0.88, 0.83, 0.85, true);
        both((k) => { eyeOn(K, S, k * 0.31, 0.1, 0.125, felt(K, '#2f8a4c')); cheekOn(K, S, k * 0.5, -0.05, 0.105, '#ff96a4'); });
        mouthOn(K, S, 0, 0.02, 0.09);
        const cross = (s, z, to) => { const q = seat(K, s, 0.006, to); both((k) => { K.add(mini(K), thorn, 0, 0, 0, z, z * 0.3, 0.014, false, q).rotation.z = k * 0.78; }); };
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, front = i < 2 || i > 8; [0.8, 0.52, 0.16, -0.22].forEach((y, j) => { if (front && j > (i ? 1 : 0)) return; const h = Math.sqrt(1 - y * y); cross(ray(S, Math.sin(a) * h, y, Math.cos(a) * h), 0.05); }); }
        both((k) => {
          K.tag('arm' + k);
          const path = [[k * 0.7, 0.02, 0.02, 0.185], [k * 0.93, 0, 0.02, 0.19], [k * 1.1, 0.1, 0.02, 0.19], [k * 1.15, 0.3, 0.02, 0.185], [k * 1.13, 0.5, 0.02, 0.17]], A = rope(path);
          K.add(K.tube('cactus_arm' + k, path, 18, 16), skin, 0, 0, 0, 1, 1, 1, true);
          for (const e of [[1.15, 0.44, 0.4, 1], [1.13, 0.16, -0.2, 1], [1.15, 0.36, 0.2, -1], [1.12, 0.12, 0.3, -1]]) cross(hit(A, [k * e[0], e[1], 0.02], unit(k * e[2], 0.1, e[3])), 0.042);
          cross(hit(A, [k * 1.15, 0.3, 0.02], [k, 0, 0]), 0.042); cross(hit(A, [k * 0.98, 0.02, 0.02], unit(k * 0.3, -1, 0.3)), 0.042);
          if (k > 0) { K.add(K.SPH, kept(K, 'felt', '#ff7fae'), k * 1.13, 0.67, 0.02, 0.085, 0.07, 0.085, true); for (let i = 0; i < 5; i++) K.add(K.SPH, kept(K, 'felt', '#ffb6d2'), k * 1.13 + Math.cos(i / 5 * TAU) * 0.085, 0.655, 0.02 + Math.sin(i / 5 * TAU) * 0.085, 0.062, 0.04, 0.062); }
          K.tag('');
        });
        const petal = K.blob('cactus_petal', (x, y, z) => 1 - 0.13 * Math.pow(Math.max(z, 0), 14) + 0.1 * z, 14, 8);
        const flower = (q, z, n, a, b, mid) => {
          for (const [r, up, c, o] of [[0.17, 0.32, a, 0], [0.1, 0.75, b, 0.5]]) for (let i = 0; i < n; i++) { const v = K.group(0, 0, 0, q); v.rotation.y = (i + o) / n * TAU; K.add(petal, c, 0, r * z * (up > 0.5 ? 0.62 : 0.28), r * z, 0.105 * z, 0.035 * z, 0.145 * z, true, v).rotation.x = -up; }
          K.add(K.SPH, mid, 0, 0.07 * z, 0, 0.075 * z, 0.07 * z, 0.075 * z, false, q);
          for (let i = 0; i < 5; i++) K.add(mini(K), kept(K, 'felt', '#fff3a6'), Math.cos(i / 5 * TAU) * 0.045 * z, 0.13 * z, Math.sin(i / 5 * TAU) * 0.045 * z, 0.022 * z, 0.022 * z, 0.022 * z, false, q);
        };
        const top = K.group(0, 0.9, 0.05); top.rotation.set(0.3, 0.3, 0);
        flower(top, 1.5, 6, kept(K, 'felt', '#ff7fae'), kept(K, 'felt', '#ffb6d2'), kept(K, 'felt', '#ffcf3f'));
        const kid = ray(S, -0.42, 0.18, -0.9), G = K.group(kid.p[0], kid.p[1], kid.p[2]);
        K.add(K.blob('cactus_kid', (x, y, z) => 1 - 0.13 * (1 - Math.pow(Math.abs(Math.cos(3 * Math.atan2(x, z))), 0.6)) * soft(Math.hypot(x, z) / 0.6), 36, 12), deep, 0, 0, -0.04, 0.22, 0.21, 0.22, true, G);
        const tip = K.group(0, 0.2, -0.05, G); tip.rotation.x = -0.3; flower(tip, 0.62, 5, kept(K, 'felt', '#ffc93f'), kept(K, 'felt', '#ffe48a'), kept(K, 'felt', '#ff9b45'));
        const body = K.turn('cactus_pot', [[0, -1], [0.5, -1], [0.575, -0.975], [0.61, -0.92], [0.7, -0.52], [0.7, -0.36]], 40), Q = lathe(body);
        K.add(body, pot, 0, 0, 0, 1, 1, 1, true);
        const brim = K.turn('cactus_brim', [[0.66, -0.56], [0.75, -0.565], [0.8, -0.53], [0.815, -0.44], [0.8, -0.35], [0.755, -0.31], [0.68, -0.3]], 40, 11);
        K.add(brim, pot, 0, 0, 0, 1, 1, 1, true);
        const E = lathe(brim); stitch(K, cream, steps(32, (_, i) => girth(E, i / 32 * TAU, -0.44)), 0.014, true);
        const tri = (t) => 0.62 / Math.max(Math.cos(((t - HALF + TAU * 2) % (TAU / 3)) - Math.PI / 3), 0.5) * 0.92;      // 모서리가 살짝 둥근 세모
        for (let i = 0; i < 12; i++) if (i !== 5) sew(K, i % 2 ? cream : teal, Q, girth(Q, i / 12 * TAU, -0.78), 0.125, 0.115, 0.022, tri);
        stitch(K, potDeep, steps(30, (_, i) => girth(Q, i / 30 * TAU, -0.925)), 0.012, true);
      },
    },
    {
      type: { id: 'scorpion', name: '전갈콕', icon: '🦂', r: 3.6, weight: 0.3, pick: 2, trait: 'prank', trick: '하트 콕콕', as: 'cat', color: '#c274e4', belly: '#ff8d80', line: '하트인 줄 알았지?', badge: '#ffe59a' },
      parts: [{ name: '하트 꼬리', a: [0, 0.92, -0.86], b: [0, 1.06, -0.26], rad: 0.25, k: 1.1 }, { name: '꼬리', a: [0, 0.0, -0.98], b: [0, 0.62, -1.14], rad: 0.24, k: 1.1 }, { name: '집게발', a: [0.7, -0.6, 0.6], b: [0.72, -0.3, 0.9], rad: 0.22, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#a04fd0', body: '#c274e4', belly: '#ff8d80', fluff: 0, thread: 'rgba(110,40,140,', label: [0.6, -0.72, 0.16] },
      hair: null,
      rig: { arm: [0.72, -0.44, 0.34], lift: 0.7 },
      build(K) {
        const skin = lit(satin(K, K.S.body), 1.22), deep = satin(K, '#a455cc'), coral = lit(kept(K, 'satin', '#ff8f84'), 1.18), rose = lit(kept(K, 'satin', '#ff7a8c'), 1.14), cream = lit(kept(K, 'felt', '#ffeedd'), 1.05);
        const C = [0, -0.26, 0], A = [0.9, 0.71, 0.86], S = ell(...A, ...C);
        K.add(K.HI, skin, ...C, ...A, true);
        const cut = [0.42, 0.1, -0.24, -0.56, -0.86], rad = (z) => Math.sqrt(Math.max(1 - z * z, 0));
        for (let i = 0; i < 4; i++) {
          const z0 = cut[i], z1 = cut[i + 1] - 0.05, q = steps(9, (t) => { const z = z1 + (z0 - z1) * t, k = 1.075 - 0.055 * soft(t * 1.15); return [rad(z) * k, z * k]; });
          K.add(K.turn('scorpion_plate' + i, [[rad(z1) * 0.99, z1 + 0.03], [rad(z1) * 1.045, z1 - 0.018], ...q], 36), i % 2 ? skin : coral, ...C, A[0], A[2], A[1], true).rotation.x = HALF;
        }
        both((k) => { eyeOn(K, S, k * 0.34, -0.12, 0.13, deep); cheekOn(K, S, k * 0.54, -0.28, 0.11, '#ff8fa8'); });
        mouthOn(K, S, 0, -0.21, 0.09);
        const brow = pin(S, 0, 0.18); sew(K, deep, S, brow, 0.07, 0.055, 0.02, (t) => heartOut(Math.cos(t), Math.sin(t)) * 0.85);
        [[0.24, 0.62], [-0.08, 0.72], [-0.42, 0.62]].forEach(([z, y], i) => both((k) => { const s = ray(S, k * (0.3 - i * 0.05), y, z); sew(K, cream, S, raise(s, 0.035), 0.055, 0.055, 0.03); }));
        both((k) => {
          [0.1, -0.26, -0.6].forEach((z, i) => { K.add(K.tube('scorpion_leg' + k + i, [[k * (0.76 - i * 0.07), -0.58, z, 0.12], [k * (1.0 - i * 0.06), -0.64, z * 1.1, 0.105], [k * (1.04 - i * 0.06), -0.88, z * 1.16, 0.08]], 12, 10), rose, 0, 0, 0, 1, 1, 1, true); K.add(K.SPH, cream, k * (1.04 - i * 0.06), -0.925, z * 1.16, 0.085, 0.075, 0.09); });
          K.tag('arm' + k);
          K.add(K.tube('scorpion_arm' + k, [[k * 0.7, -0.46, 0.36, 0.15], [k * 0.86, -0.62, 0.5, 0.14], [k * 0.76, -0.68, 0.7, 0.15]], 14, 12), skin, 0, 0, 0, 1, 1, 1, true);
          const g = K.group(k * 0.7, -0.6, 0.72); g.rotation.set(0.55, 0, k * 0.2); g.scale.setScalar(0.27);
          K.add(K.SPH, coral, 0, -0.05, 0, 0.92, 0.86, 0.78, true, g);
          K.add(K.tube('scorpion_out' + k, [[k * 0.3, 0.2, 0, 0.6], [k * 0.62, 0.72, 0, 0.5], [k * 0.6, 1.2, 0, 0.38], [k * 0.3, 1.55, 0, 0.22]], 16, 14), coral, 0, 0, 0, 1, 1, 1, true, g);
          K.add(K.tube('scorpion_in' + k, [[-k * 0.36, 0.2, 0, 0.5], [-k * 0.6, 0.62, 0, 0.4], [-k * 0.55, 1.0, 0, 0.29], [-k * 0.3, 1.24, 0, 0.17]], 14, 12), coral, 0, 0, 0, 1, 1, 1, true, g);
          K.add(hoop(K, 0.2, 20), cream, 0, -0.62, -0.1, 0.6, 0.6, 0.6, false, g).rotation.x = -0.5;
          K.tag('');
        });
        const path = [[0, -0.22, -0.8, 0.32], [0, 0.08, -1.0, 0.295], [0, 0.4, -1.08, 0.27], [0, 0.7, -1.01, 0.245], [0, 0.93, -0.83, 0.225], [0, 1.05, -0.59, 0.205]];
        path.forEach((e, i) => { const a = path[Math.max(i - 1, 0)], b = path[Math.min(i + 1, 5)], m = K.add(K.blob('scorpion_bead', (x, y, z) => Math.pow(Math.pow(Math.hypot(x, z), 2.6) + Math.pow(Math.abs(y), 2.6), -1 / 2.6), 24, 14), i % 2 ? coral : skin, e[0], e[1], e[2], e[3], e[3] * 0.8, e[3], true); m.rotation.x = Math.atan2(b[2] - a[2], b[1] - a[1]); });
        for (let i = 1; i < 5; i++) { const e = path[i]; K.add(K.SPH, cream, 0, e[1] + (i > 2 ? 0.72 : i > 1 ? 0.3 : -0.2) * e[3], e[2] - (i > 2 ? 0.68 : 0.93) * e[3], 0.055, 0.055, 0.045); }
        const h = K.group(0, 1.06, -0.27); h.rotation.x = 0.4;
        K.add(K.blob('scorpion_heart', heartR, 36, 22), kept(K, 'jelly', '#ff5f86'), 0, 0, 0, 0.3, 0.29, 0.19, true, h);
        K.add(mini(K), flat(K, '#ffffff'), -0.145, 0.135, 0.145, 0.032, 0.058, 0.012, false, h).rotation.set(-0.2, -0.35, -0.7);
      },
    },
    {
      type: { id: 'meerkat', name: '미어캣캣', icon: '🐾', r: 3.4, weight: 0.24, pick: 3, trait: 'active', trick: '차렷 경례', as: 'bear', color: '#dfbd97', belly: '#fff0e0', line: '이상 무! 어, 저거 뭐야?', badge: '#ffe08f' },
      parts: [{ name: '머리', a: [0.2, 0.62, 0], b: [0.3, 0.74, 0], rad: 0.26, k: 0.95, twin: true }, { name: '꼬리', a: [0.52, -0.88, -0.74], b: [1.06, -0.56, -0.45], rad: 0.13, k: 0.75 }],
      skin: { bare: true, seam: false, eye: '#8a5a2c', body: '#dfbd97', belly: '#fff0e0', fluff: 0.4, thread: 'rgba(95,55,45,', label: [-0.6, -0.56, -0.26] },
      hair: [1700, 0.034, 0.008],
      rig: { arm: [0.56, 0.02, 0.32], lift: 0.9 },
      paint(g, D) {
        const f = (x, y, s) => toward(MEER, x, y, s), dark = '#64453a', patch = P.dollKit.patch;
        patch(g, D, '#fff0e0', [[...f(0, -0.4), 0.52, 0.56], [...f(0, 0.5), 0.46, 0.26], [...f(0.2, 0.62), 0.24, 0.16], [...f(-0.2, 0.62), 0.24, 0.16]]);
        patch(g, D, dark, [[...f(0.235, 0.565), 0.175, 0.165, 0.35], [...f(-0.235, 0.565), 0.175, 0.165, -0.35]]);
        [[66, 36, 2.8], [80, 46, 3.3], [94, 52, 3.5], [108, 52, 3.5], [122, 46, 3.3]].forEach((e) => D.backBand(g, e[0], e[1], e[2], dark));      // 등 줄무늬
        g.save(); g.setLineDash([4, 5]); g.lineWidth = 1.7; g.strokeStyle = 'rgba(200,140,100,.9)'; g.beginPath(); const q = D.px(...f(0, -0.4)); g.ellipse(q[0], q[1], D.sizePx(0.46), D.sizePx(0.47), 0, 0, TAU); g.stroke(); g.restore();
        both((k) => D.blush(g, ...f(k * 0.36, 0.4), 0.11, '255,110,110', 0.85));
      },
      build(K) {
        const fur = K.part(K.S.body), soft2 = ghost(fur), dark = K.part('#64453a'), cream = keptFur(K, '#fff4e6'), c = MEER.c, red = kept(K, 'felt', '#ff6b66'), brass = K.dye('gloss', '#ffcc45');
        K.add(mold(K, 'meerkat_body', MEER, 40, 38), K.body(), c[0], c[1], c[2], 1, 1, 1, true);
        both((k) => {
          eyeOn(K, MEER, k * 0.225, 0.57, 0.108, dark);
          K.add(K.SPH, dark, k * 0.5, 0.62, -0.05, 0.1, 0.135, 0.085, true).rotation.z = -k * 0.2; K.add(K.SPH, K.part('#a87766'), k * 0.515, 0.615, 0.01, 0.06, 0.085, 0.05).rotation.z = -k * 0.2;      // 머리 옆의 작고 둥근 귀
          K.tag('arm' + k);
          furry(K, 'meerkat_arm' + k, fur, [[k * 0.54, 0.04, 0.26, 0.135], [k * 0.6, -0.14, 0.46, 0.125], [k * 0.4, -0.24, 0.66, 0.11], [k * 0.2, -0.22, 0.74, 0.095]], 16, 12);
          K.add(K.SPH, dark, k * 0.135, -0.31, 0.755, 0.088, 0.135, 0.08, true).rotation.set(-0.12, 0, k * 0.12);
          for (const j of [-1, 0, 1]) K.add(mini(K), cream, k * 0.12 + j * 0.045, -0.425 + Math.abs(j) * 0.012, 0.79, 0.016, 0.026, 0.02);
          K.tag('');
          K.add(K.SPH, soft2, k * 0.34, -0.79, 0.16, 0.24, 0.2, 0.3, true).userData.hairy = true; K.add(K.SPH, dark, k * 0.28, -0.92, 0.42, 0.165, 0.085, 0.31, true);
          for (const j of [-1, 0, 1]) K.add(mini(K), cream, k * 0.28 + j * 0.07, -0.91, 0.705 - Math.abs(j) * 0.02, 0.024, 0.026, 0.03);
        });
        const M = ell(0.165, 0.12, 0.25, 0, 0.43, 0.56); K.add(K.SPH, cream, 0, 0.43, 0.56, 0.165, 0.12, 0.25, false);
        K.add(K.SPH, K.INK, 0, 0, 0, 0.062, 0.046, 0.04, false, seat(K, pin(M, 0, 0.49), 0.006)); mouthOn(K, M, 0, 0.415, 0.062, 0.006);
        K.add(K.tube('meerkat_cord', steps(25, (t) => { const a = t * TAU, s = girth(MEER, a, 0.3 - 0.25 * Math.pow(soft((Math.cos(a) + 0.35) / 1.35), 1.5)); return [...raise(s, 0.004).p, 0.027]; }), 60, 7), red, 0, 0, 0, 1, 1, 1, true);
        const w = seat(K, pin(MEER, 0, -0.03), 0.06); K.add(K.SPH, brass, 0, 0, 0, 0.1, 0.1, 0.09, true, w); K.add(hoop(K, 0.13, 20, 6), brass, 0, 0.012, 0, 0.1, 0.1, 0.09, false, w); K.add(mini(K), K.INK, 0, -0.05, 0.078, 0.014, 0.034, 0.014, false, w); K.add(mini(K), K.INK, 0, -0.035, 0.083, 0.026, 0.02, 0.014, false, w);
        for (const e of [[0, 0.1, 0], [0.05, 0.08, -0.6], [-0.05, 0.08, 0.6]]) K.add(K.HORN, dark, e[0], 1.05, 0.03, 0.045, e[1] * 1.7, 0.045).rotation.z = e[2];
        furry(K, 'meerkat_tail', fur, [[0, -0.7, -0.5, 0.13], [0.22, -0.88, -0.74, 0.11], [0.6, -0.905, -0.76, 0.095], [0.94, -0.76, -0.56, 0.085], [1.06, -0.52, -0.42, 0.078]], 26, 12);
        furry(K, 'meerkat_tip', dark, [[1.05, -0.56, -0.435, 0.086], [1.1, -0.38, -0.36, 0.09], [1.1, -0.24, -0.33, 0.04]], 8, 12);
      },
    },
    {
      type: { id: 'cobra', name: '코브랑', icon: '🐍', r: 3.6, weight: 0.3, pick: 2, trait: 'active', trick: '피리 춤', as: 'waddle', color: '#37c3c6', belly: '#fff0b8', line: '피리 소리! 또 춤춰야 해', badge: '#ffd0c2' },
      parts: [{ name: '목깃', a: [0.4, 0.34, -0.14], b: [0.76, 0.38, -0.06], rad: 0.18, k: 1.0, twin: true }, { name: '꼬리 끝', a: [0.86, -0.72, 0.42], b: [1.16, -0.42, 0.46], rad: 0.12, k: 0.75 }],
      skin: { bare: true, felt: true, seam: false, eye: '#c98a1c', body: '#37c3c6', belly: '#fff0b8', fluff: 0, thread: 'rgba(15,95,110,', label: [-0.62, -0.66, -0.5] },
      hair: null,
      rig: { arm: [0.12, 0.0, -0.2], lift: 0.2 },
      build(K) {
        const skin = lit(felt(K, K.S.body), 1.16), deep = felt(K, '#1f97a6'), cream = lit(kept(K, 'felt', '#fff0b8'), 1.08), coral = kept(K, 'felt', '#ff7f6e'), sun = kept(K, 'felt', '#ffd04a');
        const C = coil();
        K.add(K.tube('cobra_coil', C, 100, 18), skin, 0, 0, 0, 1, 1, 1, true);
        K.add(K.SPH, deep, 0, -0.56, 0, 0.42, 0.34, 0.42);                                        // 똬리 속
        K.add(K.tube('cobra_neck', [[0.02, -0.3, -0.06, 0.34], [0, 0.0, 0.02, 0.33], [0, 0.3, 0.1, 0.3]], 12, 18), skin, 0, 0, 0, 1, 1, 1, true);
        const gem = (t) => 0.8 / (Math.abs(Math.cos(t)) + Math.abs(Math.sin(t))) + 0.12;
        for (let i = 0, a = 0.95; a < COIL.end - 0.5; i++, a += 0.62) {
          const q = coilAt(a), o = unit(Math.sin(a), 0.16, Math.cos(a)), j = C.reduce((m, e, n) => (Math.hypot(e[0] - q[0], e[1] - q[1], e[2] - q[2]) < Math.hypot(C[m][0] - q[0], C[m][1] - q[1], C[m][2] - q[2]) ? n : m), 0), B = rope(C.slice(Math.max(j - 3, 0), j + 4)), s = hit(B, q.slice(0, 3), o);
          sew(K, i % 2 ? sun : coral, B, s, 0.135, 0.155, 0.02, gem); sew(K, i % 2 ? coral : cream, B, s, 0.058, 0.07, 0.036, gem);
        }
        const hoodR = (x, y, z) => { const a = Math.atan2(y, x), h = Math.hypot(x, y), r = 1 + 0.07 * Math.cos(2 * (a - 0.35)) - 0.14 * soft((-Math.sin(a) - 0.2) / 0.8); const q = Math.pow(Math.pow(r, -9) + Math.pow(Math.max(-Math.cos(a), 0) / 0.36, 9), -1 / 9); return 1 / Math.sqrt(h * h / (q * q) + z * z); };      // 안쪽은 곧게 잘려 등줄기에서 맞붙는다
        const wing = K.blob('cobra_hood', hoodR, 36, 22); wing.userData.keep = true;      // 목깃 윤곽은 멀리서도 둥글게
        both((k) => {
          K.tag('arm' + k);
          const q = K.group(k * 0.15, 0.36, -0.2); q.rotation.set(-0.04, -k * 0.2, 0);
          const W = lump((x, y, z) => hoodR(x * k, y, z), [0.72, 0.68, 0.15], [0, 0, 0]);
          K.add(wing, skin, 0, 0, 0, k * 0.72, 0.68, 0.15, true, q);
          for (let i = 0; i < 4; i++) { const y = 0.38 - i * 0.24, w = 0.2 - Math.abs(i - 1.2) * 0.022; sew(K, i % 2 ? sun : cream, W, hit(W, [k * 0.39, y, 0], [0, 0, 1]), w, 0.092, 0.026, (t) => 1 + 0.08 * Math.cos(2 * t), q); }
          const s = pin(W, k * 0.23, 0.12, -1); sew(K, cream, W, s, 0.215, 0.23, 0.02, null, q); sew(K, coral, W, s, 0.15, 0.162, 0.036, null, q); sew(K, cream, W, s, 0.066, 0.072, 0.052, null, q);
          stitch(K, deep, steps(17, (t) => { const a = (k > 0 ? 0 : Math.PI) + (t - 0.5) * 2.5; return hit(W, [0, 0, -0.05], unit(Math.cos(a), Math.sin(a), 0)); }).map((e) => ({ p: [e.p[0] * 0.93, e.p[1] * 0.93, e.p[2] - 0.05], n: [0, 0, -1] })), 0.013, false, q);
          K.tag('');
        });
        const H = lump(headR, [0.55, 0.42, 0.45], [0, 0.46, 0.3]);
        K.add(K.blob('cobra_head', headR, 38, 26), skin, 0, 0.46, 0.3, 0.55, 0.42, 0.45, true);
        both((k) => { eyeOn(K, H, k * 0.29, 0.5, 0.125, felt(K, '#157c8c')); cheekOn(K, H, k * 0.42, 0.32, 0.095, '#ff93a0'); K.add(K.SPH, deep, 0, 0, 0, 0.02, 0.014, 0.01, false, seat(K, pin(H, k * 0.05, 0.43), 0)); });
        sew(K, coral, H, ray(H, 0, 0.9, 0.5), 0.12, 0.12, 0.022, gem); sew(K, sun, H, ray(H, 0, 0.9, 0.5), 0.055, 0.055, 0.036, gem);
        const m = seat(K, pin(H, 0, 0.345), 0.004);
        K.add(K.ARC, K.INK, 0, 0.01, 0, 0.085, 0.065, 0.06, false, m).rotation.z = Math.PI;
        K.add(K.cutout('cobra_tongue', [[-0.02, 0.05], [0.02, 0.05], [0.02, -0.05], [0.055, -0.105], [0.035, -0.12], [0, -0.078], [-0.035, -0.12], [-0.055, -0.105], [-0.02, -0.05]], 0.01, 0.01), kept(K, 'felt', '#ff4f6e'), 0, -0.07, 0.05, 1, 1, 1, false, m).rotation.x = -0.75;
        const t0 = C[2], t1 = C[4]; for (const e of [t0, t1]) { const n = C[C.indexOf(e) + 1], q = K.add(hoop(K, 0.22, 20), e === t0 ? coral : sun, e[0], e[1], e[2], e[3] * 1.02, e[3] * 1.02, e[3] * 1.02); q.quaternion.setFromUnitVectors(q.position.clone().set(0, 1, 0), q.position.clone().set(n[0] - e[0], n[1] - e[1], n[2] - e[2]).normalize()); }
      },
    },
    {
      type: { id: 'sphinx', name: '스핑냥스', icon: '🐱', r: 4.2, weight: 0.48, pick: 1, trait: 'calm', trick: '식빵 굽기', as: 'bear', color: '#ffd07a', belly: '#fff3dc', line: '문제 까먹었다. 통과', badge: '#ffb9c6' },
      parts: [{ name: '두건 자락', a: [0.62, 0.16, 0.06], b: [0.94, -0.26, 0.06], rad: 0.2, k: 1.1, twin: true }, { name: '귀', a: [0.33, 0.78, 0.12], b: [0.44, 1.08, 0.1], rad: 0.14, k: 0.8, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#2f9fc0', body: '#ffd07a', belly: '#fff3dc', fluff: 0, thread: 'rgba(150,95,30,', label: [0.76, -0.52, -0.46] },
      hair: null,
      rig: { arm: [0.32, -0.66, 0.3], lift: 0.5 },
      build(K) {
        const honey = lit(satin(K, K.S.body), 1.2), deep = satin(K, '#d99a48'), milk = lit(kept(K, 'satin', '#fff3dc'), 1.06), gold = lit(kept(K, 'satin', '#ffc42e'), 1.2), blue = kept(K, 'satin', '#2f6fdc'), teal = kept(K, 'jelly', '#2fd0c4'), coral = kept(K, 'jelly', '#ff6a72'), navy = kept(K, 'satin', '#27376f');
        K.add(K.HI, honey, ...SPH_BODY.c, 0.78, 0.56, 0.86, true); K.add(K.SPH, honey, ...SPH_CHEST.c, 0.5, 0.5, 0.44, true); K.add(K.HI, honey, ...SPH_HEAD.c, 0.56, 0.46, 0.47, true);
        const stripes = K.weave('sphinx_stripe', (g, w, h) => { g.fillStyle = rgb('#ffcb45'); g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = rgb('#2f6fdc'); g.fillRect(0, (i + 0.08) / 9 * h, w, h / 9 * 0.56); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, (i + 0.08) / 9 * h - 1, w, 1); } }, 32, 256);
        sheet(K, 'sphinx_cap', stripes, nemes(-Math.PI - 0.05, Math.PI + 0.05, 0, HEM), 40, 12, 0.045, false, [0, HEM]);
        sheet(K, 'sphinx_drape', stripes, nemes(GAP, TAU - GAP, HEM - 0.01, 1), 40, 18, 0.045, true, [HEM - 0.01, 1]);
        const rim = (a, v) => { const p = nemesAt(a, v); return [p[0], p[1], p[2] + 0.028, 0.044]; };
        K.add(K.tube('sphinx_rim', [...steps(7, (t) => rim(-GAP, 1 - t * 0.5)), rim(-GAP * 0.97, HEM + 0.025), ...steps(7, (t) => rim((t * 2 - 1) * GAP * 0.86, HEM - 0.004)), rim(GAP * 0.97, HEM + 0.025), ...steps(7, (t) => rim(GAP, 0.5 + t * 0.5))], 70, 9), gold, 0, 0, 0, 1, 1, 1, true);
        const gem = rim(0, HEM); K.add(K.SPH, gold, gem[0], gem[1] + 0.02, gem[2], 0.105, 0.115, 0.06, true); K.add(K.SPH, teal, gem[0], gem[1] + 0.02, gem[2] + 0.035, 0.07, 0.08, 0.05);
        both((k) => {
          const s = eyeOn(K, SPH_HEAD, k * 0.255, 0.24, 0.125, navy);
          K.add(K.tube('sphinx_liner' + k, steps(5, (t) => { const q = near(SPH_HEAD, s, k * (0.13 + 0.12 * t), 0.02 + 0.075 * t * t); return [...raise(q, 0.008).p, 0.024 * (1 - 0.7 * t)]; }), 10, 7), navy, 0, 0, 0, 1, 1, 1);
          cheekOn(K, SPH_HEAD, k * 0.37, 0.08, 0.085, '#ff9aa4');
          K.add(K.SPH, milk, k * 0.075, 0.095, 0.735, 0.105, 0.085, 0.08);
          const e = K.group(k * 0.39, 0.9, 0.1); e.rotation.z = -k * 0.36; K.add(K.HORN, honey, 0, 0, 0, 0.19, 0.38, 0.12, true, e); K.add(K.HORN, kept(K, 'felt', '#ff9fb0'), 0, -0.03, 0.055, 0.115, 0.26, 0.08, false, e);
        });
        K.add(K.SPH, kept(K, 'gloss', '#ef6f8a'), 0, 0.155, 0.805, 0.048, 0.034, 0.032); K.mouth(0.075, 0.808, 0.062);
        both((k) => sheet(K, 'sphinx_lap' + k, stripes, (u, v) => { const x = k * (0.47 - 0.07 * v) + (u - 0.5) * (0.26 + 0.03 * v), s = pin(SPH_FRONT, x, -0.02 - 0.56 * v); return raise(s, 0.02 + 0.05 * (1 - v)); }, 6, 14, 0.05));
        both((k) => { const s = pin(SPH_FRONT, k * 0.4, -0.6); K.add(K.SPH, gold, s.p[0], s.p[1], s.p[2] + 0.05, 0.16, 0.035, 0.045).rotation.y = k * 0.3; });
        for (const [y, r, n, m, z] of [[0.02, 0.3, 11, gold, 0.032], [0.02, 0.375, 9, teal, 0.045], [0.02, 0.46, 9, coral, 0.045]]) steps(n, (t) => { const a = (t - 0.5) * 1.15, s = pin(SPH_FRONT, Math.sin(a) * r, y - Math.cos(a) * r); K.add(mini(K), m, 0, 0, 0, z, z * 1.15, z * 0.7, false, seat(K, s, 0.012)); });
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, honey, k * 0.32, -0.8, 0.56, 0.2, 0.19, 0.44, true); K.add(K.SPH, milk, k * 0.32, -0.84, 0.86, 0.19, 0.145, 0.17, true);
          for (const j of [-1, 1]) K.add(K.SPH, deep, k * 0.32 + j * 0.065, -0.82, 1.015, 0.011, 0.055, 0.022);
          K.add(hoop(K, 0.16, 26), gold, k * 0.32, -0.8, 0.62, 0.182, 0.182, 0.18, true).rotation.x = HALF; K.add(mini(K), coral, k * 0.32, -0.605, 0.62, 0.04, 0.026, 0.04);
          K.tag('');
          K.add(K.SPH, honey, k * 0.6, -0.62, -0.36, 0.3, 0.38, 0.46, true); K.add(K.SPH, honey, k * 0.66, -0.89, 0.02, 0.17, 0.11, 0.24, true);
        });
        K.add(K.tube('sphinx_tail', [[0, 0.02, -0.5, 0.2], [0, 0.03, -0.78, 0.17], [0, -0.14, -1.0, 0.15], [0, -0.4, -1.09, 0.125], [0, -0.62, -1.08, 0.1]], 22, 16), stripes, 0, 0, 0, 1, 1, 1, true);
        K.add(hoop(K, 0.25, 24), gold, 0, 0.0, -0.84, 0.17, 0.17, 0.17, true).rotation.x = 1.05; K.add(K.SPH, gold, 0, -0.71, -1.06, 0.08, 0.075, 0.08, true);
        K.add(K.tube('sphinx_cat', [[-0.2, -0.72, -0.86, 0.11], [-0.66, -0.86, -0.8, 0.1], [-0.96, -0.88, -0.42, 0.095], [-1.0, -0.88, 0.0, 0.09], [-0.86, -0.87, 0.3, 0.085]], 32, 12), honey, 0, 0, 0, 1, 1, 1, true);
        K.add(K.SPH, navy, -0.8, -0.86, 0.39, 0.1, 0.1, 0.14, true).rotation.y = -0.6; { const o = K.add(hoop(K, 0.24, 18), gold, -0.885, -0.87, 0.26, 0.092, 0.092, 0.092); o.rotation.set(HALF, 0, 0.5); }
      },
    },
    {
      type: { id: 'genie', name: '램프지니', icon: '🪔', r: 3.5, weight: 0.32, pick: 2, trait: 'prank', trick: '연기 쇼', as: 'spin', color: '#ffc23a', belly: '#a98bff', line: '소원 두 개는 내가 썼어', badge: '#c9b8ff' },
      parts: [{ name: '주둥이', a: [0.92, -0.3, 0], b: [1.33, 0.09, 0], rad: 0.18, k: 1.05 }, { name: '손잡이', a: [-0.86, -0.06, 0], b: [-1.24, -0.08, 0], rad: 0.2, k: 1.15 }, { name: '연기', a: [1.32, 0.42, 0.02], b: [1.12, 0.74, 0], rad: 0.2, k: 0.6 }],
      skin: { bare: true, felt: true, seam: false, eye: '#8a5bd6', body: '#ffc23a', belly: '#a98bff', fluff: 0, thread: 'rgba(160,95,10,', label: [0.42, -0.86, -0.36] },
      hair: null,
      rig: { arm: [0.66, -0.42, 0.58], lift: 0.9 },
      build(K) {
        const gold = lit(satin(K, K.S.body), 1.24), deep = lit(satin(K, '#ffa62e'), 1.24), pale = lit(satin(K, '#ffe596'), 1.16), violet = kept(K, 'satin', '#9a74ff'), smoke = kept(K, 'jelly', '#a78bff'), teal = kept(K, 'jelly', '#35cfc3'), ruby = kept(K, 'jelly', '#ff5f93');
        const hull = K.turn('genie_hull', [[0, -0.74], [0.4, -0.73], [0.72, -0.62], [0.94, -0.38], [0.99, -0.14], [0.9, 0.1], [0.7, 0.28], [0.52, 0.35], [0, 0.36]], 44, 24), H = lathe(hull);
        K.add(hull, gold, 0, 0, 0, 1, 1, 1, true);
        K.add(K.turn('genie_foot', [[0, -1], [0.58, -1], [0.64, -0.965], [0.62, -0.91], [0.46, -0.83], [0.4, -0.72], [0, -0.7]], 32, 15), deep, 0, 0, 0, 1, 1, 1, true);
        K.add(hoop(K, 0.09), pale, 0, -0.77, 0, 0.43, 0.43, 0.43);
        for (let i = 0; i < 14; i++) { const s = girth(H, (i + 0.5) / 14 * TAU, -0.56); sew(K, deep, H, s, 0.17, 0.2, 0.024, (t) => 0.78 / Math.pow(Math.pow(Math.abs(Math.cos(t)), 1.35) + Math.pow(Math.abs(Math.sin(t)), 1.35), 1 / 1.35) + 0.12); K.add(mini(K), pale, 0, 0, 0, 0.022, 0.06, 0.012, false, seat(K, s, 0.022)); }
        const silk = kept(K, 'satin', '#8f68ff'), lilac = lit(kept(K, 'satin', '#c9b2ff'), 1.08);
        K.add(hoop(K, 0.13, 36), pale, 0, 0.35, 0, 0.55, 0.5, 0.55, true);
        K.add(K.blob('genie_turban', (x, y, z) => 1 + 0.028 * Math.cos(8 * Math.atan2(x, y)) * soft(Math.hypot(x, y) / 0.7), 36, 20), lilac, 0, 0.52, -0.01, 0.46, 0.44, 0.47, true);
        both((k) => { const o = K.add(hoop(K, 0.31, 38, 9), k > 0 ? silk : violet, 0, 0.51, 0, 0.45 + k * 0.012, 0.5, 0.46 + k * 0.012, true); o.rotation.z = k * 0.3; });
        K.add(K.SPH, pale, 0, 0.95, -0.02, 0.085, 0.065, 0.085, true);
        const plume = K.group(0, 0.7, 0.5); plume.rotation.set(-0.24, 0, -0.14);
        K.add(K.blob('genie_plume', (x, y, z) => 1 - 0.16 * Math.max(-y, 0) - 0.05 * Math.abs(Math.sin(9 * y)) * Math.abs(x), 18, 18), teal, 0, 0.17, 0, 0.115, 0.26, 0.035, true, plume); K.add(K.SPH, pale, 0, 0.13, 0.034, 0.014, 0.22, 0.012, false, plume);
        const brooch = K.group(0, 0.53, 0.585); brooch.rotation.x = -0.08;
        K.add(K.SPH, deep, 0, 0, 0, 0.135, 0.155, 0.06, true, brooch); K.add(K.SPH, ruby, 0, 0, 0.035, 0.1, 0.12, 0.06, false, brooch); K.add(mini(K), flat(K, '#ffffff'), -0.035, 0.045, 0.087, 0.017, 0.028, 0.008, false, brooch).rotation.z = -0.6;
        both((k) => { eyeOn(K, H, k * 0.33, -0.1, 0.135, satin(K, '#c9741c')); cheekOn(K, H, k * 0.51, -0.25, 0.1, '#ff9a8c'); });
        mouthOn(K, H, 0, -0.19, 0.1);
        steps(18, (_, i) => { const s = girth(H, (i + 0.5) / 18 * TAU, 0.19); K.add(mini(K), i % 3 === 1 ? ruby : teal, 0, 0, 0, 0.04, 0.04, 0.03, false, seat(K, s, 0.006)); });
        for (const y of [0.255, 0.12]) { const r = girth(H, 0, y).p[2] + 0.002; K.add(hoop(K, 0.014, 40, 5), pale, 0, y, 0, r, r, r); }
        K.add(K.tube('genie_spout', [[0.5, -0.32, 0, 0.4], [0.86, -0.32, 0, 0.29], [1.11, -0.2, 0, 0.195], [1.25, -0.02, 0, 0.14], [1.37, 0.13, 0, 0.13]], 24, 18), gold, 0, 0, 0, 1, 1, 1, true);
        K.add(hoop(K, 0.3, 20), pale, 1.39, 0.16, 0, 0.135, 0.135, 0.135, true).rotation.z = -0.78;
        K.add(hoop(K, 0.17, 24), violet, 1.05, -0.245, 0, 0.222, 0.222, 0.222, true).rotation.z = -1.02;
        K.add(K.tube('genie_grip', [[-0.76, 0.1, 0, 0.1], [-1.02, 0.27, 0, 0.1], [-1.28, 0.18, 0, 0.105], [-1.34, -0.1, 0, 0.105], [-1.18, -0.35, 0, 0.1], [-0.94, -0.42, 0, 0.1], [-0.78, -0.42, 0, 0.1]], 32, 10), deep, 0, 0, 0, 1, 1, 1, true);
        K.add(K.tube('genie_curl', [[-1.2, 0.22, 0, 0.09], [-1.32, 0.36, 0, 0.08], [-1.27, 0.49, 0, 0.07], [-1.16, 0.45, 0, 0.08]], 14, 10), deep, 0, 0, 0, 1, 1, 1, true);
        K.add(K.tube('genie_smoke', [[1.385, 0.16, 0, 0.1], [1.38, 0.29, 0.02, 0.13], [1.3, 0.43, 0.04, 0.18], [1.17, 0.54, 0.04, 0.19], [1.05, 0.69, 0, 0.15], [1.09, 0.84, -0.04, 0.11], [1.22, 0.86, -0.04, 0.08], [1.26, 0.77, 0, 0.06]], 36, 13), smoke, 0, 0, 0, 1, 1, 1, true);
        for (const e of [[1.34, 0.38, 0.03, 0.155], [1.18, 0.46, 0.08, 0.17], [1.27, 0.55, -0.04, 0.165], [1.05, 0.63, 0.03, 0.165], [1.15, 0.54, -0.07, 0.165]]) K.add(K.SPH, smoke, e[0], e[1], e[2], e[3], e[3], e[3], true);
        both((k) => {
          K.tag('arm' + k);
          const s = pin(H, k * 0.68, -0.36), q = K.group(s.p[0], s.p[1], s.p[2] + 0.02); q.rotation.set(0.1, k * 0.5, -k * 0.75);
          K.add(K.SPH, smoke, 0, -0.06, -0.02, 0.105, 0.15, 0.105, true, q);
          K.add(hoop(K, 0.32, 16), pale, 0, 0.05, 0.01, 0.09, 0.09, 0.09, true, q);
          K.add(K.SPH, smoke, 0, 0.16, 0.03, 0.12, 0.11, 0.115, true, q); K.add(K.SPH, smoke, -k * 0.09, 0.1, 0.08, 0.045, 0.06, 0.045, false, q);
          K.tag('');
        });
        const d = pin(H, 0, -0.16, -1);
        sew(K, violet, H, d, 0.27, 0.27, 0.03); { const w = seat(K, d, 0.032); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; K.add(K.SPH, pale, Math.cos(t) * 0.138, Math.sin(t) * 0.138, 0, 0.056, 0.05, 0.026, false, w).rotation.z = t; } } sew(K, violet, H, d, 0.105, 0.105, 0.066); sew(K, teal, H, d, 0.06, 0.06, 0.1);
        stitch(K, pale, loop(H, d, 0.235, 0.235, 20).map((s) => raise(s, 0.03)), 0.012, true);
        both((k) => { const s = pin(H, k * 0.5, -0.08, -1); sew(K, deep, H, s, 0.13, 0.09, 0.025, (t) => 1 - 0.2 * Math.cos(2 * t)); sew(K, ruby, H, s, 0.042, 0.042, 0.045); });
      },
    },
  ], {
    camel: { name: '딸기우유 낙타봉봉', to: '#f7a3b8', belly: '#ffe9ee' },
    fennec: { name: '라벤더 쫑긋여우', to: '#c4b0f2', belly: '#f6f1ff' },
    cactus: { name: '레몬 선인장군', to: '#ffd84f', belly: '#fff3b8' },
    scorpion: { name: '바닷빛 전갈콕', to: '#4d9cf0', belly: '#e4f3ff' },
    meerkat: { name: '민트 미어캣캣', to: '#8fd8bd', belly: '#effff6' },
    cobra: { name: '산딸기 코브랑', to: '#ee5f92' },
    sphinx: { name: '밤하늘 스핑냥스', to: '#7d76cf', belly: '#cfc9f0' },
    genie: { name: '에메랄드 램프지니', to: '#2fbf8c' },
  });
})();

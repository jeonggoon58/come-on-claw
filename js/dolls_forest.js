'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addDolls || !P.dollKit.sew) return;
  const { both, felt, satin, gloss, flat, jelly, lit, pin, sew, seat } = P.dollKit, TAU = Math.PI * 2, HALF = Math.PI / 2;

  const kept = (K, kind, c) => ({ userData: { base: K.dye(kind, c).userData.base, dye: K.dye('gloss', c).userData.dye.clone().multiplyScalar(kind === 'felt' || kind === 'fur' ? 1.2 : 1), kind } });

  const E = (x, y, z, a, b, c) => (u, v, w) => (Math.hypot((u - x) / a, (v - y) / b, (w - z) / c) - 1) * Math.min(a, b, c);
  const U = (k, ...list) => (x, y, z) => list.reduce((a, f) => { const b = f(x, y, z), h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }, 9);
  const mass = (c, F) => ({ c, F, f: (x, y, z) => F(x, y, z) + 1 });
  const lump = (R, s, c) => ({ c, f: (x, y, z) => { x = (x - c[0]) / s[0]; y = (y - c[1]) / s[1]; z = (z - c[2]) / s[2]; const l = Math.hypot(x, y, z) || 1e-6; return l / R(x / l, y / l, z / l); } });
  const hit = (S, o, d) => {          // o(안쪽)에서 d 쪽으로 나가 겉면을 만나는 자리
    let a = 0, b = 2; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (S.f(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 1) a = m; else b = m; }
    const p = [0, 1, 2].map((i) => o[i] + d[i] * a), e = 0.004;
    const n = [0, 1, 2].map((i) => { const u = p.slice(), v = p.slice(); u[i] += e; v[i] -= e; return S.f(u[0], u[1], u[2]) - S.f(v[0], v[1], v[2]); }), l = Math.hypot(n[0], n[1], n[2]) || 1;
    return { p, n: n.map((v) => v / l) };
  };
  const ray = (S, x, y, z) => { const l = Math.hypot(x, y, z); return hit(S, S.c, [x / l, y / l, z / l]); };      // 가운데에서 그 방향
  const girth = (S, a, y) => hit(S, [S.c[0], y, S.c[2]], [Math.sin(a), 0, Math.cos(a)]);                      // 높이 y 의 둘레 (a = 0 이 앞)
  const near = (S, s, a, b) => {      // 자리 s 에서 겉면을 따라 (a, b) 만큼 옆·위로 옮긴 자리
    const n = s.n, l = Math.hypot(n[0], n[2]), u = l < 1e-3 ? [1, 0, 0] : [n[2] / l, 0, -n[0] / l], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    return hit(S, [0, 1, 2].map((i) => s.p[i] + u[i] * a + v[i] * b - n[i] * 0.16), n);
  };
  const body = (K, name, S, mat, w, h) => {      // S 를 한 덩어리로 빚는다
    const m = K.add(K.blob(name, (x, y, z) => { let a = 0, b = 2; for (let i = 0; i < 20; i++) { const t = (a + b) / 2; if (S.f(S.c[0] + x * t, S.c[1] + y * t, S.c[2] + z * t) < 1) a = t; else b = t; } return Math.max(a, 0.01); }, w || 44, h || 30), mat, S.c[0], S.c[1], S.c[2], 1, 1, 1, true);
    m.userData.head = true; return m;
  };
  const steps = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0));
  const loop = (S, s, w, h, n) => Array.from({ length: n }, (_, i) => near(S, s, Math.cos(i / n * TAU) * w, Math.sin(i / n * TAU) * h));
  const lift = (list, o) => list.map((s) => ({ p: s.p.map((v, i) => v + s.n[i] * o), n: s.n }));
  const stitch = (K, m, list, th, closed, to) => list.forEach((s, i) => {
    const N = list.length, a = list[i ? i - 1 : closed ? N - 1 : 0].p, b = list[i < N - 1 ? i + 1 : closed ? 0 : i].p, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], gap = Math.hypot(d[0], d[1], d[2]) / (closed || (i && i < N - 1) ? 2 : 1);
    const e = K.add(K.SPH, m, s.p[0], s.p[1], s.p[2], Math.min(gap * 0.3, 0.034), th || 0.013, th || 0.013, false, to), V = e.position.constructor, x = new V(...d), z = new V(...s.n);
    x.addScaledVector(z, -x.dot(z)).normalize(); e.quaternion.setFromRotationMatrix(new e.matrix.constructor().makeBasis(x, new V().crossVectors(z, x), z));
  });
  const aim = (m, d) => { m.quaternion.setFromUnitVectors(m.position.clone().set(0, 1, 0), m.position.clone().set(d[0], d[1], d[2]).normalize()); return m; };   // +y 를 d 쪽으로

  const eyeOn = (K, S, x, y, w, rim) => { const s = pin(S, x, y); sew(K, rim, S, s, w * 1.2, w * 1.34, 0.016); K.add(K.SPH, K.eye(K.S.eye), 0, 0, 0, w, w * 1.15, w * 0.52, false, seat(K, s, -0.008)); };
  const mouthOn = (K, S, x, y, w, out) => K.mouth(0, 0, w, seat(K, pin(S, x, y), out || 0.014));
  const cheekOn = (K, S, x, y, w, c) => sew(K, kept(K, 'felt', c || '#ff9db0'), S, pin(S, x, y), w || 0.11, (w || 0.11) * 0.62, 0.012);

  const flow = (pts, n) => pts.flatMap((b, i) => {      // 점들을 부드럽게 잇는 닫힌 곡선
    const N = pts.length, a = pts[(i + N - 1) % N], c = pts[(i + 1) % N], d = pts[(i + 2) % N];
    return Array.from({ length: n || 8 }, (_, j) => { const t = j / (n || 8), q = t * t, r = q * t; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * r)); });
  });
  function area(g, D, S, color, pts, side) {
    const q = flow(pts).map((e) => { const p = pin(S, e[0], e[1], side).p; return D.px(p[0] - S.c[0], p[1] - S.c[1], p[2] - S.c[2]); }), X = q.map((e) => e[0]), Y = q.map((e) => e[1]), x = Math.min(...X), y = Math.min(...Y);
    g.save(); g.beginPath(); q.forEach((e, i) => (i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]))); g.closePath(); g.clip(); g.fillStyle = color; g.fillRect(0, 0, D.W, D.H); D.fur(g, x, y, Math.max(...X) - x, Math.max(...Y) - y, D.rnd, 0.3); g.restore();
  }
  const flip = (k, pts) => pts.map((e) => [k * e[0], e[1]]);
  function tint(g, D, f) {
    for (let j = 0; j < D.H; j++) {
      const th = (j + 0.5) / D.H * Math.PI, sn = Math.sin(th), cs = Math.cos(th); let from = 0, was = '';
      for (let i = 0; i <= D.W; i++) { const a = ((i + 0.5) / D.W - 0.25) * TAU, c = i < D.W ? f(Math.sin(a) * sn, cs, Math.cos(a) * sn) || '' : 'end'; if (c !== was) { if (was) { g.fillStyle = was; g.fillRect(from, j, i - from, 1); } was = c; from = i; } }
    }
  }
  const glow = (g, D, S, x, y, size, rgb, a) => both((k) => { const p = pin(S, k * x, y).p; D.blush(g, p[0] - S.c[0], p[1] - S.c[1], p[2] - S.c[2], size, rgb || '255,95,110', a || 0.7); });

  const tagAt = (S, a, y) => { const p = girth(S, a, y).p; return [p[0] * 0.9, y, p[2] * 0.9]; };      // 상표 자리: 뿌리를 겉면 조금 안쪽에
  const FUZZ = {};
  function fuzz(K, name, geo, n, len, wid, lean) {
    if (FUZZ[name]) return FUZZ[name];
    const A = geo.attributes.position, B = geo.attributes.normal, I = geo.index, T = I.count / 3, row = geo.userData.grid ? geo.userData.grid[1] : 0, pos = [], nor = [], uv = [], idx = [];
    let s = 7 + name.length * 31; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, at = (Q, i) => [Q.getX(i), Q.getY(i), Q.getZ(i)], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
    const tri = (i) => [0, 1, 2].map((j) => I.getX(i * 3 + j)), size = (t) => { const [a, b, c] = t.map((i) => at(A, i)); return Math.hypot(...cross(b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i]))); };
    let top = 0; for (let i = 0; i < T; i++) top = Math.max(top, size(tri(i)));
    for (let done = 0, k = 0; done < n && k < n * 40; k++) {
      const t = tri(Math.floor(rnd() * T)); if (size(t) < rnd() * top) continue;
      let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const mix = (Q) => [0, 1, 2].map((i) => at(Q, t[0])[i] * (1 - u - v) + at(Q, t[1])[i] * u + at(Q, t[2])[i] * v), p = mix(A), m = unit(mix(B)), to = row && t[0] + row < A.count ? unit(at(A, t[0] + row).map((e, i) => e - A.getComponent(t[0], i))) : [0, -1, 0];
      const d = unit([0, 1, 2].map((i) => m[i] * 0.6 + to[i] * (lean || 0.5) + (rnd() - 0.5) * 0.5)), w = unit(cross(d, m)), L = len * (0.55 + rnd() * 0.65), b = pos.length / 3;
      pos.push(...p.map((e, i) => e - w[i] * wid), ...p.map((e, i) => e + w[i] * wid), ...p.map((e, i) => e + d[i] * L)); for (let j = 0; j < 3; j++) { nor.push(...m); uv.push(rnd(), rnd()); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 1); done++;
    }
    const Geo = Object.getPrototypeOf(Object.getPrototypeOf(K.SPH)).constructor, Attr = K.SPH.attributes.position.constructor, g = new Geo();
    g.setAttribute('position', new Attr(pos, 3)); g.setAttribute('normal', new Attr(nor, 3)); g.setAttribute('uv', new Attr(uv, 2)); g.setIndex(idx);
    return (FUZZ[name] = g);
  }
  const remap = (geo, f) => { if (!geo.userData.remap) { const p = geo.attributes.position, q = geo.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, ...f(p.getX(i), p.getY(i), p.getZ(i), q.getX(i), q.getY(i))); geo.userData.remap = true; } return geo; };

  const capR = (x, y, z) => { const h = Math.hypot(x, z); return (y < 0 ? 1 / Math.sqrt(1 + 13 * y * y) : 1) * (1 + 0.04 * (Math.pow(Math.abs(Math.cos(4 * Math.atan2(x, z))), 0.6) - 1) * Math.min(h * 1.7, 1)); };
  const gillR = (x, y, z) => 1 + 0.05 * Math.cos(30 * Math.atan2(x, z)) * Math.hypot(x, z);
  const mossR = (x, y, z) => { const h = Math.hypot(x, z), a = Math.atan2(x, z); return Math.pow(Math.pow(h, 2.6) + Math.pow(Math.abs(y), 2.6), -1 / 2.6) * (1 + h * (0.05 * Math.cos(9 * a) + 0.035 * Math.cos(14 * a + 1) + 0.03 * Math.sin(5 * a))); };
  const STEM = mass([0, -0.42, 0], U(0.3, E(0, -0.56, 0, 0.75, 0.42, 0.69), E(0, -0.1, 0, 0.62, 0.42, 0.58)));

  const HOG = mass([0, -0.1, 0], U(0.24, E(0, -0.1, 0, 0.82, 0.86, 0.76), E(0, -0.17, 0.74, 0.17, 0.155, 0.28)));

  const COIL = 3 * TAU, coil = (s) => 1.12 * Math.pow(s / COIL, 1.15);
  const shell = (x, y, z) => { let a = Math.atan2(x, z); if (a < 0) a += TAU; return [Math.acos(Math.min(Math.abs(y), 1)), a]; };
  const snailR = (x, y, z) => {
    const [u, a] = shell(x, y, z); let r = 1 + 0.03 * Math.cos(2 * u);
    for (let n = 0; n < 3; n++) { const s = a + n * TAU, d = (u - coil(s)) / 0.085; r -= 0.12 * Math.exp(-d * d) * Math.min(1, (COIL - s) / 0.9) * Math.min(1, s / 1.5); }
    return r;
  };
  const NECK = mass([0, -0.44, 0.58], U(0.2, E(0, -0.36, 0.6, 0.43, 0.39, 0.38), E(0, -0.76, 0.5, 0.34, 0.24, 0.36)));


  const CHIP = mass([0, -0.12, 0.04], U(0.24, E(0, 0.24, 0.02, 0.7, 0.62, 0.62), E(-0.44, -0.02, 0.36, 0.38, 0.33, 0.34), E(0.44, -0.02, 0.36, 0.38, 0.33, 0.34), E(0, -0.52, 0, 0.74, 0.49, 0.66)));
  const TAIL = [[0.02, -0.68, -0.46, 0.15], [0.06, -0.64, -0.78, 0.27], [0.1, -0.28, -0.94, 0.37], [0.12, 0.2, -0.93, 0.41], [0.18, 0.66, -0.84, 0.4], [0.36, 1.02, -0.74, 0.35], [0.66, 1.14, -0.7, 0.28], [0.9, 0.98, -0.68, 0.21], [0.9, 0.74, -0.68, 0.13]];

  const wingR = (x, y, z) => { const q = Math.max(-x, 0) / 0.045, r = Math.pow(1 + Math.pow(q, 4), -0.25); return y < 0 ? r / Math.sqrt(1 + 0.75 * y * y) : r; };
  const WING = {};
  const BUG = mass([0, -0.14, 0.5], U(0.12, E(0, -0.12, 0.5, 0.62, 0.57, 0.5)));

  const COON = mass([0, -0.1, 0.02], U(0.2, E(0, 0.28, 0.02, 0.78, 0.55, 0.6), E(-0.6, 0.06, 0.14, 0.34, 0.24, 0.32), E(0.6, 0.06, 0.14, 0.34, 0.24, 0.32), E(0, 0.08, 0.36, 0.46, 0.34, 0.36), E(0, -0.5, -0.02, 0.8, 0.5, 0.68)));
  const RING = [[0.2, -0.72, -0.62, 0.2], [0.44, -0.74, -0.82, 0.25], [0.74, -0.68, -0.86, 0.28], [1.0, -0.48, -0.76, 0.29], [1.14, -0.18, -0.62, 0.28], [1.16, 0.12, -0.52, 0.24], [1.08, 0.36, -0.46, 0.18]];

  const NUT = mass([0, -0.1, 0], U(0.36, E(0, -0.06, 0, 0.9, 0.74, 0.86), E(0, -0.62, 0, 0.42, 0.38, 0.4)));
  const cupR = (x, y, z) => { const a = Math.atan2(x, z), t = Math.acos(Math.max(-1, Math.min(1, y))), h = Math.min(Math.hypot(x, z) * 1.8, 1); return (y < 0 ? 1 / Math.sqrt(1 + 9 * y * y) : 1) * (1 + 0.034 * h * (y < -0.2 ? 0 : 1) * (Math.pow(Math.abs(Math.cos(6 * a + 7 * t)), 0.5) + Math.pow(Math.abs(Math.cos(6 * a - 7 * t)), 0.5) - 1.6)); };

  const BVR = mass([0, -0.1, 0], U(0.24, E(0, 0.3, 0.03, 0.72, 0.55, 0.58), E(0, 0.04, 0.32, 0.52, 0.36, 0.38), E(0, -0.46, -0.03, 0.92, 0.53, 0.8)));


  Object.assign(P.EN = P.EN || {}, {
    '송송버섯': 'Shroomy', '갓 돌리기': 'Cap Twirl', '자고 일어나니 둘이네': 'Took a nap. Now there are two',
    '따끔도치': 'Hedgie', '공으로 변신': 'Ball Mode', '제 옆에 풍선은 안 돼요': 'Keep that balloon away from me',
    '느릿달팽': 'Snailby', '느린 인사': 'Slow-Mo Hello', '집이 무거워서 늦었어': 'Late. My house is heavy',
    '볼빵다람': 'Squirrely', '가지 건너뛰기': 'Branch Leap', '도토리 어디 묻었더라': 'Where did I bury that acorn?',
    '콩콩무당': 'Dottybug', '콩콩 뜀뛰기': 'Dotty Hop', '오늘 점 하나 늘었어!': 'Got a new dot today!',
    '너굴이': 'Raccoonie', '두 손 들기': 'Hands Up', '솜사탕 씻었더니 없어졌네?': 'Washed your cotton candy. Oops',
    '도토링': 'Acornie', '내리막 구르기': 'Downhill Roll', '볼빵다람이 절 쳐다봐요': 'Squirrely won\'t stop staring',
    '비버톡': 'Beavy', '꼬리 팡팡': 'Tail Slap', '의자 다리 좀 씹어도 돼?': 'Can I chew that chair leg?',
    '블루베리 송송버섯': 'Blueberry Shroomy', '라벤더 따끔도치': 'Lavender Hedgie', '딸기 느릿달팽': 'Berry Snailby', '눈꽃 볼빵다람': 'Snow Squirrely',
    '레몬 콩콩무당': 'Lemon Dottybug', '하늘빛 너굴이': 'Sky Raccoonie', '연두 도토링': 'Lime Acornie', '벚꽃 비버톡': 'Blossom Beavy',
    '부위:버섯갓': 'the mushroom cap', '부위:꼬마 버섯': 'the baby mushroom', '부위:가시': 'the spines', '부위:큰 꼬리': 'the big tail', '부위:줄무늬 꼬리': 'the ringed tail',
    '부위:도토리 모자': 'the acorn cap', '부위:넓적 꼬리': 'the paddle tail', '부위:통나무': 'the log', '부위:단풍잎': 'the maple leaf', '부위:잎사귀': 'the leaf',
  });

  P.addDolls(6, [
    {
      type: { id: 'mushroom', name: '송송버섯', icon: '🍄', r: 3.6, weight: 0.28, pick: 2, trait: 'calm', trick: '갓 돌리기', as: 'spin', color: '#f4525c', belly: '#fff0d8', line: '자고 일어나니 둘이네', badge: '#bfe8c0' },
      parts: [{ name: '버섯갓', a: [0.74, 0.24, 0], b: [1.02, 0.12, 0], rad: 0.2, k: 1.05, twin: true }, { name: '꼬마 버섯', a: [0.72, -0.76, 0.5], b: [0.76, -0.42, 0.52], rad: 0.2, k: 0.8 }],
      skin: { bare: true, felt: true, seam: false, eye: '#a8483c', body: '#f4525c', belly: '#fff0d8', fluff: 0, thread: 'rgba(150,40,40,', label: tagAt(STEM, -1.95, -0.48) },
      hair: [900, 0.06, 0.012],
      rig: { arm: [0.55, -0.01, 0.48], lift: 0.8 },
      build(K) {
        const cap = satin(K, K.S.body), deep = satin(K, '#ea4a58'), cream = lit(felt(K, K.S.belly), 1.12), dot = lit(kept(K, 'felt', '#fff6e6'), 1.14), foot = lit(felt(K, '#ffdcb4'), 1.06), moss = K.part('#86c95c'), moss2 = K.part('#62ad4c'), thread = felt(K, '#d9a878');
        body(K, 'mushroom_stem', STEM, cream, 40, 28);
        const dome = K.blob('mushroom_cap', capR, 64, 34);
        const g = K.group(0, 0.13, 0), H = lump(capR, [1.07, 0.86, 1.03], [0, 0, 0]); g.rotation.set(-0.19, 0, -0.05);
        K.add(dome, cap, 0, 0, 0, 1.07, 0.86, 1.03, true, g);
        const pleat = K.weave('mushroom_gill', (q, w, h, D) => { q.fillStyle = '#ffe9cf'; q.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const x = (i / 30 + 0.25 + 0.5 / 30) * w % w; q.fillStyle = '#f2b896'; q.fillRect(x - w / 220, 0, w / 110, h); } D.felt(q, 0, 0, w, h, D.rnd); }, 512, 64);
        K.add(K.blob('mushroom_gills', gillR, 90, 14), pleat, 0, -0.1, 0, 0.93, 0.17, 0.89, true, g);
        K.add(K.ring(0.045), deep, 0, -0.03, 0, 1.055, 1.015, 1.0, true, g).rotation.x = HALF;
        for (const e of [[0, 0.74, 0.72, 0.21], [0.7, 0.46, 0.72, 0.17], [-0.7, 0.5, 0.72, 0.18], [0.06, 0.24, 1, 0.095], [-0.98, 0.26, 0.06, 0.15], [1, 0.3, -0.04, 0.17], [0.78, 0.98, -0.02, 0.14], [-0.72, 0.92, -0.02, 0.15], [0.66, 0.62, -0.66, 0.19], [0.02, 0.72, -0.9, 0.2], [-0.7, 0.44, -0.7, 0.18], [0.04, 0.2, -1, 0.11], [0.74, 0.16, -0.7, 0.085], [-0.36, 0.14, 0.9, 0.06], [0.93, 0.13, 0.36, 0.065]]) sew(K, dot, H, ray(H, e[0], e[1], e[2]), e[3], e[3] * 0.94, 0.045, (t) => 1 + 0.03 * Math.cos(3 * t + e[0] * 9), g);
        sew(K, deep, H, ray(H, 0, 1, 0), 0.075, 0.075, 0.05, null, g);
        both((k) => { eyeOn(K, STEM, k * 0.3, -0.31, 0.12, felt(K, '#8a4a3c')); cheekOn(K, STEM, k * 0.5, -0.44, 0.1); });
        mouthOn(K, STEM, 0, -0.38, 0.085);
        both((k) => {
          K.tag('arm' + k); K.add(K.SPH, cream, k * 0.7, -0.5, 0.24, 0.13, 0.2, 0.14, true).rotation.z = k * 0.7; K.tag('');
          K.add(K.SPH, foot, k * 0.25, -0.87, 0.68, 0.17, 0.12, 0.2, true);
        });
        K.add(K.blob('mushroom_moss', mossR, 56, 18), moss, 0, -0.85, 0, 0.88, 0.16, 0.82, true).userData.hairy = true;
        for (const e of [[-0.72, -0.77, 0.4, 0.14], [-0.5, -0.74, -0.58, 0.17], [0.5, -0.76, -0.6, 0.13], [0.82, -0.8, -0.1, 0.13], [-0.86, -0.8, -0.08, 0.12]]) K.add(K.SPH, moss2, e[0], e[1], e[2], e[3], e[3] * 0.7, e[3], true).userData.hairy = true;
        const b = K.group(0.7, -0.76, 0.52); b.rotation.set(0.05, 0.3, -0.12);
        const B = lump(capR, [0.29, 0.25, 0.28], [0, 0.31, 0]), T = mass([0, 0.1, 0], E(0, 0.1, 0, 0.17, 0.2, 0.165));
        K.add(K.SPH, cream, 0, 0.1, 0, 0.17, 0.2, 0.165, true, b);
        K.add(K.blob('mushroom_baby', capR, 32, 16), satin(K, '#ff8a80'), 0, 0.31, 0, 0.29, 0.25, 0.28, true, b);
        for (const e of [[-0.4, 0.62, 0.7, 0.062], [0.5, 0.55, 0.6, 0.05], [0.1, 0.95, -0.1, 0.055], [-0.8, 0.4, -0.3, 0.05], [0.5, 0.5, -0.8, 0.06], [0.95, 0.3, 0, 0.04]]) sew(K, dot, B, ray(B, e[0], e[1], e[2]), e[3], e[3], 0.014, null, b);
        both((k) => { K.add(K.SPH, K.INK, 0, 0, 0, 0.026, 0.036, 0.014, false, seat(K, pin(T, k * 0.065, 0.13), 0, b)); sew(K, kept(K, 'felt', '#ff9db0'), T, pin(T, k * 0.11, 0.08), 0.028, 0.018, 0.006, null, b); });
        K.add(K.ARC, K.INK, 0, 0.1, 0.168, 0.022, 0.02, 0.02, false, b).rotation.z = Math.PI;
        stitch(K, thread, steps(8, (t) => pin(STEM, 0, -0.12 - t * 0.52, -1)), 0.013);
        const v = pin(STEM, -0.28, -0.42, -1), leaf = kept(K, 'felt', '#5fb653');
        for (const a of [HALF, HALF + TAU / 3, HALF - TAU / 3]) { const s = near(STEM, v, Math.cos(a) * 0.075, Math.sin(a) * 0.075); sew(K, leaf, STEM, s, 0.066, 0.066, 0.02); }
        stitch(K, leaf, steps(4, (t) => near(STEM, v, 0.02 + t * 0.03, -0.09 - t * 0.09)), 0.014);
      },
    },
    {
      type: { id: 'hedgehog', name: '따끔도치', icon: '🦔', r: 3.5, weight: 0.28, pick: 2, trait: 'shy', trick: '공으로 변신', as: 'roll', color: '#b8744a', belly: '#fff0d6', line: '제 옆에 풍선은 안 돼요', badge: '#cfe6a8' },
      parts: [{ name: '가시', a: [0, 0.62, 0], b: [0, 1.0, -0.06], rad: 0.2, k: 0.95 }, { name: '가시', a: [0.7, 0.05, -0.12], b: [1.0, 0.08, -0.2], rad: 0.2, k: 0.95, twin: true }, { name: '단풍잎', a: [0.48, 0.78, 0.2], b: [0.62, 1.08, 0.08], rad: 0.17, k: 0.6 }],
      skin: { bare: true, seam: false, eye: '#8a5230', body: '#b8744a', belly: '#fff0d6', fluff: 0.4, thread: 'rgba(120,70,40,', label: tagAt(HOG, 1.0, -0.66) },
      hair: [1500, 0.04, 0.009],
      rig: { arm: [0.43, -0.31, 0.63], lift: 0.5 },
      paint(g, D) {
        area(g, D, HOG, '#fff0d6', [[0, 0.36], [0.2, 0.5], [0.46, 0.5], [0.68, 0.28], [0.76, -0.1], [0.72, -0.5], [0.48, -0.82], [0, -0.92], [-0.48, -0.82], [-0.72, -0.5], [-0.76, -0.1], [-0.68, 0.28], [-0.46, 0.5], [-0.2, 0.5]]);
        glow(g, D, HOG, 0.5, -0.17, 0.17, '255,110,100', 0.75);
      },
      build(K) {
        const fur = K.part(K.S.body), paw = lit(felt(K, '#f4bd92'), 1.04), pink = kept(K, 'felt', '#ffb0ac');
        body(K, 'hedgehog_body', HOG, K.body(), 48, 32);
        const spine = K.turn('hedgehog_spine', [[0.9, -0.1], [1, 0.2], [0.84, 0.52], [0.58, 0.79], [0.3, 0.95], [0, 1]], 8);
        const dyed = K.weave('hedgehog_spines', (q, w, h, D) => {
          const c = ['#fff6e4', '#fff6e4', '#fff1d6', '#ffe6bf', '#f3c595', '#d8935f', '#b8744a', '#a5643f', '#955639', '#8a5034'], n = 40, mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
          for (let i = 0; i < n; i++) { const t = i / n * (c.length - 1.001), j = Math.floor(t); q.fillStyle = mix(c[j], c[j + 1], t - j); q.fillRect(0, i * h / n, w, h / n + 1); }
          D.felt(q, 0, 0, w, h, D.rnd);
        }, 64, 128);
        [[0, 1], [18, 6], [34, 11], [50, 16], [66, 19], [82, 21], [98, 22], [113, 22]].forEach(([deg, n], r) => {
          const th = deg * Math.PI / 180;
          for (let i = 0; i < n; i++) {
            const a = (i + (r % 2) * 0.5) / n * TAU, x = Math.sin(th) * Math.sin(a), y = Math.sin(th) * Math.cos(a), z = -Math.cos(th);
            if (y < (r > 6 ? 0.42 : r > 5 ? -0.3 : -0.8)) continue;
            const s = ray(HOG, x, y, z), k = 1 + 0.08 * Math.sin(i * 2.4 + r);
            aim(K.add(spine, dyed, s.p[0] - s.n[0] * 0.03, s.p[1] - s.n[1] * 0.03, s.p[2] - s.n[2] * 0.03, 0.118, (r > 6 ? 0.24 : y < -0.5 ? 0.22 : 0.33) * k, 0.118, true), [s.n[0], s.n[1] + (r > 6 ? 0.5 : 0.1), s.n[2] - (r > 4 ? 0.3 : 0.12)]);
          }
        });
        both((k) => {
          eyeOn(K, HOG, k * 0.31, 0.03, 0.118, felt(K, '#8a5a40'));
          K.add(K.SPH, fur, k * 0.55, 0.5, 0.42, 0.17, 0.18, 0.09, true).rotation.set(-0.2, k * 0.5, -k * 0.5);
          K.add(K.SPH, pink, k * 0.553, 0.495, 0.478, 0.105, 0.112, 0.06).rotation.set(-0.2, k * 0.5, -k * 0.5);
          K.tag('arm' + k); K.add(K.SPH, paw, k * 0.5, -0.46, 0.6, 0.12, 0.17, 0.13, true).rotation.set(0.3, 0, -k * 0.6); K.tag('');
          K.add(K.SPH, paw, k * 0.32, -0.9, 0.48, 0.19, 0.11, 0.25, true).rotation.y = k * 0.25;
          for (const j of [-1, 0, 1]) K.add(K.SPH, fur, k * 0.32 + k * 0.06 + j * 0.055, -0.87, 0.71 - Math.abs(j) * 0.02, 0.01, 0.04, 0.03).userData.hairy = false;
        });
        K.add(K.SPH, K.INK, 0, -0.13, 1.03, 0.078, 0.066, 0.06); K.add(K.SPH, flat(K, '#ffffff'), -0.02, -0.105, 1.083, 0.02, 0.013, 0.008);
        const u = seat(K, pin(HOG, 0, -0.36), 0.03); u.rotation.x *= 0.4; K.mouth(0, 0, 0.08, u);      // 주둥이 밑의 입은 조금 들어 앞을 보게
        stitch(K, felt(K, '#d9a878'), steps(7, (t) => pin(HOG, 0, -0.5 - t * 0.32)), 0.012);
        const red = kept(K, 'felt', '#ee4b3c'), vein = kept(K, 'felt', '#b52f2c');
        const leaf = K.cutout('hedgehog_leaf', flow([[0, -0.26], [0.15, -0.27], [0.24, -0.2], [0.2, -0.08], [0.33, -0.02], [0.35, 0.08], [0.2, 0.1], [0.21, 0.24], [0.12, 0.25], [0.07, 0.24], [0, 0.42], [-0.07, 0.24], [-0.12, 0.25], [-0.21, 0.24], [-0.2, 0.1], [-0.35, 0.08], [-0.33, -0.02], [-0.2, -0.08], [-0.24, -0.2], [-0.15, -0.27]], 3), 0.02, 0.018);
        const s = ray(HOG, 0.5, 0.95, 0.26), q = seat(K, s, 0.27); q.rotation.set(-0.42, 0.34, -0.55);
        K.add(leaf, red, 0, 0, 0, 1, 1, 1, true, q);
        for (const e of [[0, 0.02, 0.29, 0], [0.09, 0.03, 0.12, -1.15], [-0.09, 0.03, 0.12, 1.15], [0.07, -0.12, 0.09, -2], [-0.07, -0.12, 0.09, 2]]) K.add(K.SPH, vein, e[0], e[1], 0.03, 0.011, e[2], 0.012, false, q).rotation.z = e[3];
        K.add(K.tube('hedgehog_stem', [[0, -0.27, 0, 0.02], [0.02, -0.38, 0.02, 0.018], [0.07, -0.47, 0.03, 0.022]], 8, 7), vein, 0, 0, 0, 1, 1, 1, false, q);
      },
    },
    {
      type: { id: 'snail', name: '느릿달팽', icon: '🐌', r: 3.7, weight: 0.32, pick: 2, trait: 'calm', trick: '느린 인사', as: 'waddle', color: '#8d9cf4', belly: '#ffd9ea', line: '집이 무거워서 늦었어', badge: '#ffe9b8' },
      parts: [{ name: '눈자루', a: [0.2, -0.04, 0.72], b: [0.42, 0.5, 0.86], rad: 0.16, k: 0.75, twin: true }, { name: '꼬리', a: [0, -0.84, -0.7], b: [0, -0.78, -1.14], rad: 0.13, k: 0.85 }],
      skin: { bare: true, felt: true, seam: false, eye: '#5a6ad0', body: '#8d9cf4', belly: '#ffd9ea', fluff: 0, thread: 'rgba(80,80,160,', label: [0.4, -0.84, -0.36] },
      hair: null,
      rig: { arm: [0.16, -0.18, 0.68], lift: 0.8 },
      paint(g, D) {      // 골 바깥쪽을 따라가는 분홍 띠와 흰 실땀
        tint(g, D, (x, y, z) => {
          const [u, a] = shell(x, y, z);
          for (let n = 2; n >= 0; n--) {
            const s = a + n * TAU, d = u - coil(s), w = 0.17 * Math.min(1, Math.sqrt((COIL - s) / 1.2)) * Math.min(1, 0.45 + s / 6);
            if (d > 0 && d < w) return Math.abs(d / w - 0.52) < 0.055 && (s * coil(s) / 0.085) % 1 < 0.55 && s > 3 ? '#f08fb8' : '#ffd9ea';
          }
          const q = Math.abs(y), e = Math.min(1, Math.min(a, TAU - a) / 0.5);      // 바깥 둘레의 옅은 띠와 실땀
          if (q < 0.17 * e) return Math.abs(q - 0.125) < 0.009 && (a * 13) % 1 < 0.55 ? '#ffffff' : '#b4c0ff';
          return '';
        });
      },
      build(K) {
        const skin = lit(felt(K, '#ffe79a'), 1.14), hem = lit(felt(K, '#fff4cf'), 1.14), ball = felt(K, '#ff9cc4');
        const m = K.add(K.blob('snail_shell', snailR, 72, 58), K.body(), 0, 0.1, -0.13, 0.9, 0.86, 0.9, true), V = m.position.constructor;
        aim(m, [-0.86, 0.16, 0.48]);
        const d = new V(0, -0.55, 0.7).applyQuaternion(m.quaternion.clone().invert()), turn = m.quaternion.clone().setFromAxisAngle(new V(0, 1, 0), Math.atan2(d.x, d.z));
        m.quaternion.multiply(turn);
        const S = lump(() => 1, [0.905, 0.865, 0.905], [0, 0.1, -0.13]), v = ray(S, 0.6, 0.64, 0.4), box = (t) => Math.pow(Math.pow(Math.abs(Math.cos(t)), 5) + Math.pow(Math.abs(Math.sin(t)), 5), -0.2);
        sew(K, lit(felt(K, '#ffd569'), 1.08), S, v, 0.165, 0.15, 0.022, box);
        stitch(K, felt(K, '#ffffff'), lift(steps(16, (t) => { const a = t * 15 / 16 * TAU, b = box(a); return near(S, v, Math.cos(a) * 0.132 * b, Math.sin(a) * 0.118 * b); }), 0.02), 0.012, true);
        K.add(K.blob('snail_foot', (x, y, z) => 1 - 0.12 * Math.max(-z, 0) * Math.abs(x), 36, 18), skin, 0, -0.81, -0.12, 0.47, 0.16, 0.9, true);
        K.add(K.blob('snail_hem', (x, y, z) => { const h = Math.hypot(x, z); return Math.pow(Math.pow(h, 3) + Math.pow(Math.abs(y), 3), -1 / 3) * (1 + 0.04 * h * Math.cos(16 * Math.atan2(x, z))); }, 96, 12), hem, 0, -0.93, -0.1, 0.55, 0.075, 0.98, true);
        K.add(K.tube('snail_tail', [[0, -0.86, -0.7, 0.13], [0, -0.86, -0.96, 0.1], [0, -0.78, -1.14, 0.06]], 12, 12), skin, 0, 0, 0, 1, 1, 1, true);
        body(K, 'snail_neck', NECK, skin, 36, 26);
        both((k) => {
          eyeOn(K, NECK, k * 0.2, -0.33, 0.098, felt(K, '#c08a3a')); cheekOn(K, NECK, k * 0.33, -0.44, 0.075);
          K.add(K.tube('snail_stalk' + (k > 0 ? 'r' : 'l'), [[k * 0.17, -0.12, 0.66, 0.085], [k * 0.24, 0.16, 0.78, 0.058], [k * 0.38, 0.4, 0.85, 0.05]], 14, 10), skin, 0, 0, 0, 1, 1, 1, true);
          K.add(K.SPH, ball, k * 0.42, 0.5, 0.86, 0.125, 0.125, 0.125, true);
          K.tag('arm' + k); K.add(K.SPH, skin, k * 0.36, -0.68, 0.74, 0.1, 0.14, 0.11, true).rotation.z = k * 0.7; K.tag('');
        });
        mouthOn(K, NECK, 0, -0.41, 0.07);
        stitch(K, felt(K, '#d9a94c'), steps(5, (t) => pin(NECK, 0, -0.64 - t * 0.2)), 0.011);
      },
    },
    {
      type: { id: 'squirrel', name: '볼빵다람', icon: '🐿️', r: 3.6, weight: 0.3, pick: 2, trait: 'active', trick: '가지 건너뛰기', as: 'cat', color: '#e27f42', belly: '#fff1da', line: '도토리 어디 묻었더라', badge: '#bfe3f2' },
      parts: [{ name: '큰 꼬리', a: [0.09, -0.3, -1.1], b: [0.14, 0.55, -1.08], rad: 0.27, k: 1.15 }, { name: '큰 꼬리', a: [0.3, 1.12, -0.86], b: [0.9, 1.1, -0.72], rad: 0.27, k: 1.1 }, { name: '귀', a: [0.4, 0.74, 0], b: [0.52, 1.06, 0], rad: 0.14, k: 0.8, twin: true }],
      skin: { bare: true, seam: false, eye: '#8a4a26', body: '#e27f42', belly: '#fff1da', fluff: 0.6, thread: 'rgba(140,70,20,', label: tagAt(CHIP, -1.9, -0.6) },
      hair: [1250, 0.05, 0.01],
      rig: { arm: [0.22, -0.39, 0.9], lift: 2.3 },
      paint(g, D) {
        tint(g, D, (x, y, z) => {
          const t = Math.atan2(y, z), v = t < -HALF ? t + TAU : t; if (v < 0.86 || v > 3.9) return '';
          const e = Math.min(1, Math.min(v - 0.86, 3.9 - v) / 0.55), w = Math.sqrt(e), q = Math.abs(Math.asin(Math.max(-1, Math.min(1, x)))) / (0.72 + 0.28 * w);
          return q < 0.085 * w ? '#6b3a28' : q > 0.17 && q < 0.17 + 0.1 * w ? '#fff1da' : q > 0.29 && q < 0.29 + 0.09 * w ? '#6b3a28' : '';
        });
        D.fur(g, 0, 0, D.W, D.H, D.rnd, 0.4);
        area(g, D, CHIP, '#fff1da', [[0, 0.16], [0.14, 0.17], [0.3, 0.13], [0.56, 0.18], [0.76, 0.06], [0.76, -0.12], [0.6, -0.3], [0.42, -0.4], [0.52, -0.62], [0.42, -0.86], [0, -0.96], [-0.42, -0.86], [-0.52, -0.62], [-0.42, -0.4], [-0.6, -0.3], [-0.76, -0.12], [-0.76, 0.06], [-0.56, 0.18], [-0.3, 0.13], [-0.14, 0.17]]);
        both((k) => {      // 눈을 지나는 짙은 줄과 눈썹처럼 밝은 줄
          area(g, D, CHIP, '#6b3a28', flip(k, [[0.4, 0.3], [0.52, 0.31], [0.65, 0.23], [0.63, 0.19], [0.52, 0.22], [0.4, 0.23]]));
          area(g, D, CHIP, '#fff1da', flip(k, [[0.17, 0.51], [0.28, 0.545], [0.43, 0.49], [0.5, 0.41], [0.42, 0.44], [0.28, 0.485]]));
        });
        glow(g, D, CHIP, 0.56, -0.04, 0.17, '255,110,90', 0.75);
      },
      build(K) {
        const fur = K.part(K.S.body), cream = K.part(K.S.belly), dark = K.part('#6b3a28'), pink = kept(K, 'felt', '#ffb3a6'), foot = lit(felt(K, '#f6b48a'), 1.03);
        body(K, 'squirrel_body', CHIP, K.body(), 46, 32);
        const TU = K.tube('squirrel_tail', TAIL.slice(0, 7), 40, 18), tip = K.tube('squirrel_tip', [[0.52, 1.1, -0.72, 0.29], [0.73, 1.1, -0.7, 0.295], [0.9, 0.95, -0.68, 0.25], [0.92, 0.72, -0.67, 0.14]], 16, 16);
        K.add(TU, fur, 0, 0, 0, 1, 1, 1, true); K.add(tip, cream, 0, 0, 0, 1, 1, 1, true);
        K.add(fuzz(K, 'squirrel_f1', TU, 760, 0.095, 0.014, 0.8), K.part('#c96a32'), 0, 0, 0, 1, 1, 1); K.add(fuzz(K, 'squirrel_f2', TU, 760, 0.085, 0.012, 0.75), K.part('#f3a469'), 0, 0, 0, 1, 1, 1); K.add(fuzz(K, 'squirrel_f3', tip, 360, 0.085, 0.014, 0.85), cream, 0, 0, 0, 1, 1, 1);
        const line = K.tube('squirrel_stripe', TAIL.slice(1, 7).map((p, i) => { const q = [[0, -0.5, -0.85], [0, -0.1, -1], [0, 0.05, -1], [0, 0.35, -0.93], [-0.3, 0.75, -0.55], [-0.05, 0.96, -0.2]][i]; return [p[0] + q[0] * p[3] * 0.9, p[1] + q[1] * p[3] * 0.9, p[2] + q[2] * p[3] * 0.9, 0.05 + 0.06 * Math.sin(i / 5 * Math.PI)]; }), 26, 9);
        K.add(line, dark, 0, 0, 0, 1, 1, 1); K.add(fuzz(K, 'squirrel_f4', line, 240, 0.1, 0.013, 0.8), dark, 0, 0, 0, 1, 1, 1);
        both((k) => {
          eyeOn(K, CHIP, k * 0.31, 0.27, 0.12, felt(K, '#7a4028'));
          const e = K.group(k * 0.44, 0.76, -0.02); e.rotation.set(-0.08, k * 0.35, -k * 0.3);
          K.add(K.HORN, fur, 0, 0.09, 0, 0.17, 0.36, 0.09, true, e); K.add(K.HORN, pink, 0, 0.06, 0.05, 0.105, 0.24, 0.055, false, e);
          K.add(K.HORN, dark, 0, 0.27, 0, 0.06, 0.14, 0.04, false, e);      // 귀 끝의 짙은 털
          K.tag('arm' + k); K.add(K.SPH, fur, k * 0.36, -0.42, 0.6, 0.13, 0.23, 0.14, true).rotation.set(-0.5, 0, -k * 0.95); K.add(K.SPH, foot, k * 0.2, -0.44, 0.76, 0.085, 0.085, 0.075, true); K.tag('');
          K.add(K.SPH, foot, k * 0.33, -0.9, 0.5, 0.2, 0.11, 0.3, true).rotation.y = k * 0.22;
          for (const j of [-1, 1]) K.add(K.SPH, dark, k * 0.4 + j * 0.05, -0.87, 0.775, 0.01, 0.04, 0.03);
          K.add(K.SPH, fur, k * 0.55, -0.68, 0.26, 0.24, 0.24, 0.32, true);      // 접은 뒷다리
        });
        K.add(K.SPH, K.INK, 0, 0.13, pin(CHIP, 0, 0.13).p[2] + 0.01, 0.06, 0.045, 0.04);
        mouthOn(K, CHIP, 0, 0.055, 0.07, 0.016);
        const n = K.group(0, -0.46, 0.8), nut = lit(kept(K, 'satin', '#b8683a'), 1.15), husk = kept(K, 'felt', '#8f5f3e'); n.rotation.set(-0.12, 0, 0.16);
        K.add(K.blob('squirrel_nut', (x, y, z) => 1 + 0.16 * Math.pow(Math.max(y, 0), 9), 26, 20), nut, 0, 0.045, 0, 0.18, 0.175, 0.17, true, n);
        K.add(K.blob('squirrel_husk', (x, y, z) => { const h = Math.hypot(x, z), a = Math.atan2(x, z); return (y > 0 ? 1 : 0.95) * (1 + h * h * (0.13 * Math.cos(8 * a) + 0.04 * Math.cos(16 * a))); }, 64, 12), husk, 0, -0.075, 0, 0.185, 0.1, 0.18, true, n);
        for (const a of [-0.5, 0.35, 1.2]) K.add(K.SPH, kept(K, 'felt', '#6f4529'), Math.sin(a) * 0.17, -0.1, Math.cos(a) * 0.17, 0.01, 0.045, 0.012, false, n).rotation.set(0.3, a, 0);
      },
    },
    {
      type: { id: 'ladybug', name: '콩콩무당', icon: '🐞', r: 3.3, weight: 0.22, pick: 3, trait: 'active', trick: '콩콩 뜀뛰기', as: 'frog', color: '#ea3340', belly: '#fff0dc', line: '오늘 점 하나 늘었어!', badge: '#cdeeb8' },
      parts: [{ name: '더듬이', a: [0.2, 0.32, 0.74], b: [0.42, 0.84, 0.92], rad: 0.15, k: 0.7, twin: true }, { name: '날개', a: [0.62, 0.05, -0.1], b: [0.94, 0.0, -0.16], rad: 0.2, k: 1.0, twin: true }],
      skin: { bare: true, felt: true, seam: false, eye: '#9a3f52', body: '#ea3340', belly: '#fff0dc', fluff: 0, thread: 'rgba(120,20,30,', label: [0.43, -0.55, -0.67] },
      hair: null,
      rig: { arm: [0.24, -0.37, 0.52], lift: 0.8 },
      build(K) {
        const red = jelly(K, K.S.body), ink = kept(K, 'felt', '#453a58'), ink2 = kept(K, 'satin', '#51456a'), cream = lit(kept(K, 'felt', '#fff0dc'), 1.14), thread = kept(K, 'felt', '#8f83ad'), pale = lit(kept(K, 'satin', '#ffe3ef'), 1.05);
        const B = mass([0, -0.2, -0.12], E(0, -0.2, -0.12, 0.84, 0.76, 0.82));
        K.add(K.HI, ink, 0, -0.2, -0.12, 0.84, 0.76, 0.82, true);
        const Z = 20, wing = WING.g || (WING.g = K.blob('ladybug_wing', wingR, 52, 30).clone().scale(Z, Z, Z));
        both((k) => {
          const g = K.group(k * 0.03, 0.0, -0.14); g.rotation.set(0.1, -k * 0.17, k * 0.04);
          K.add(wing, red, 0, 0, 0, k * 0.97 / Z, 0.93 / Z, 0.88 / Z, true, g); const S = lump(wingR, [0.97, 0.93, 0.88], [0, 0, 0]);
          for (const e of [[0.5, 0.66, 0.5, 0.16], [0.95, 0.12, 0.42, 0.14], [0.6, 0.8, -0.32, 0.19], [0.96, 0.05, -0.38, 0.17], [0.56, 0.22, -0.82, 0.17]]) {
            const m = K.group(0, 0, 0, g); m.scale.x = k; sew(K, ink, S, ray(S, e[0], e[1], e[2]), e[3], e[3], 0.024, null, m);
          }
          const u = K.group(k * 0.088, -0.09, -0.885); u.rotation.set(0.17, -k * 0.1, k * 0.13);      // 곱게 접은 속날개
          K.add(K.SPH, pale, 0, 0, 0, 0.1, 0.36, 0.08, true, u);
        });
        stitch(K, thread, steps(4, (t) => pin(B, 0, -0.52 - t * 0.28, -1)), 0.014);
        K.add(K.tube('ladybug_seam', steps(9, (t) => { const a = 0.42 + t * 1.73, y = 0.925 * Math.sin(a), z = 0.87 * Math.cos(a); return [0, y - z * 0.1, z + y * 0.1 - 0.14, 0.024]; }), 26, 8), ink, 0, 0, 0, 1, 1, 1);
        body(K, 'ladybug_head', BUG, ink, 38, 28);
        sew(K, cream, BUG, pin(BUG, 0, -0.2), 0.47, 0.34, 0.03, (t) => { const s = Math.sin(t), c = Math.cos(t); return (s > 0 ? 1 - 0.16 * Math.pow(s, 8) : 1) * (1 + 0.05 * c * c); });
        const F = mass(BUG.c, (x, y, z) => BUG.F(x, y, z) - 0.026);
        both((k) => { eyeOn(K, F, k * 0.25, -0.15, 0.115, kept(K, 'felt', '#a8655c')); cheekOn(K, F, k * 0.38, -0.3, 0.075, '#ff97a6'); });
        mouthOn(K, F, 0, -0.24, 0.085);
        both((k) => {
          K.add(K.tube('ladybug_ant' + (k > 0 ? 'r' : 'l'), [[k * 0.18, 0.28, 0.7, 0.055], [k * 0.22, 0.55, 0.82, 0.042], [k * 0.36, 0.76, 0.91, 0.042]], 12, 9), ink, 0, 0, 0, 1, 1, 1, true);
          K.add(K.SPH, red, k * 0.41, 0.85, 0.93, 0.125, 0.125, 0.125, true);
          K.tag('arm' + k); K.add(K.SPH, ink2, k * 0.46, -0.68, 0.66, 0.14, 0.2, 0.15, true).rotation.set(0.2, 0, k * 0.45); K.tag('');
          for (const e of [[0.5, 0.18, 0.8, -0.88], [0.34, -0.36, 2.3, -0.87]]) { const f = K.group(k * e[0], e[3], e[1]); f.rotation.y = k * e[2]; K.add(K.SPH, ink2, 0, 0, 0.05, 0.17, 0.12, 0.23, true, f); }
        });
      },
    },
    {
      type: { id: 'raccoon', name: '너굴이', icon: '🦝', r: 4.1, weight: 0.45, pick: 1, trait: 'prank', trick: '두 손 들기', as: 'bear', color: '#a69a94', belly: '#fff3e2', line: '솜사탕 씻었더니 없어졌네?', badge: '#ffd9b0' },
      parts: [{ name: '줄무늬 꼬리', a: [0.5, -0.78, -0.86], b: [0.98, -0.66, -0.84], rad: 0.25, k: 1.1 }, { name: '줄무늬 꼬리', a: [1.1, -0.42, -0.76], b: [1.19, 0.28, -0.5], rad: 0.25, k: 1.15 }, { name: '귀', a: [0.54, 0.66, 0], b: [0.7, 0.98, 0], rad: 0.17, k: 0.85, twin: true }],
      skin: { bare: true, seam: false, eye: '#6a86b8', body: '#a69a94', belly: '#fff3e2', fluff: 0.6, thread: 'rgba(80,60,60,', label: tagAt(COON, -1.95, -0.58) },
      hair: [1150, 0.048, 0.01],
      rig: { arm: [0.76, -0.64, 0.43], lift: -1.9 },
      paint(g, D) {
        tint(g, D, (x, y, z) => {      // 정수리에서 등으로 이어지는 짙은 털. 가장자리는 들쭉날쭉 번진다
          const t = Math.atan2(y, z), v = t < -HALF ? t + TAU : t; if (v < 1.35 || v > 4.1) return '';
          const w = 0.27 * Math.sqrt(Math.min(1, (v - 1.35) / 0.8, (4.1 - v) / 0.5)), q = Math.abs(Math.asin(Math.max(-1, Math.min(1, x)))) / (0.72 + 0.56 * D.rnd());
          return q < w * 0.5 ? '#7d7070' : q < w ? '#90847f' : '';
        });
        D.fur(g, 0, 0, D.W, D.H, D.rnd, 0.4);
        area(g, D, COON, '#fff3e2', [[0, -0.42], [0.36, -0.44], [0.5, -0.62], [0.4, -0.86], [0, -0.94], [-0.4, -0.86], [-0.5, -0.62], [-0.36, -0.44]]);
        both((k) => {
          area(g, D, COON, '#fff3e2', flip(k, [[0.07, 0.36], [0.16, 0.56], [0.4, 0.66], [0.62, 0.54], [0.78, 0.26], [0.72, 0.02], [0.5, -0.12], [0.2, -0.06], [0.1, 0.1]]));      // 눈썹과 볼의 밝은 털
          area(g, D, COON, '#4a3f4b', flip(k, [[0.09, 0.24], [0.16, 0.38], [0.32, 0.46], [0.5, 0.4], [0.66, 0.2], [0.76, -0.02], [0.6, 0.0], [0.42, 0.06], [0.22, 0.07], [0.12, 0.12]]));      // 눈가리개
        });
        area(g, D, COON, '#4a3f4b', [[0, 0.74], [0.05, 0.58], [0.06, 0.36], [0.05, 0.22], [-0.05, 0.22], [-0.06, 0.36], [-0.05, 0.58]]);      // 이마에서 콧등까지
        glow(g, D, COON, 0.6, -0.08, 0.13, '255,100,110', 0.7);
      },
      build(K) {
        const fur = K.part(K.S.body), dark = kept(K, 'fur', '#4a3f4b'), cream = K.part(K.S.belly), pink = kept(K, 'felt', '#ffb3b0');
        const bald = (m) => { m.userData.hairy = false; return m; };
        body(K, 'raccoon_body', COON, K.body(), 46, 32);
        const N = 9, rows = steps(N, (t) => { const f = t * (RING.length - 1.001), i = Math.floor(f), u = f - i; return RING[i].map((v, j) => v + (RING[i + 1][j] - v) * u); });
        rows.forEach((p, i) => {
          const a = rows[Math.max(i - 1, 0)], b = rows[Math.min(i + 1, N - 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = i === N - 1 ? 0.24 : 0.17, m = i % 2 ? dark : fur;
          aim(bald(K.add(K.blob('raccoon_ringlet', () => 1, 18, 12), m, p[0], p[1], p[2], p[3], h, p[3], true)), d); aim(K.add(fuzz(K, 'raccoon_fuzz', K.SPH, 190, 0.15, 0.032, 0.5), m, p[0], p[1], p[2], p[3], h, p[3]), d);
        });
        const ear = K.blob('raccoon_ear', (x, y, z) => 1 + 0.24 * Math.pow(Math.max(y, 0), 5), 22, 16);
        both((k) => {
          eyeOn(K, COON, k * 0.33, 0.24, 0.12, kept(K, 'felt', '#2f2733'));
          const e = K.group(k * 0.58, 0.7, -0.02); e.rotation.set(-0.06, k * 0.3, -k * 0.42);
          K.add(ear, dark, 0, 0.03, 0, 0.18, 0.21, 0.09, true, e); K.add(ear, cream, 0, 0.015, 0.05, 0.13, 0.155, 0.06, false, e); K.add(ear, pink, 0, 0, 0.085, 0.082, 0.105, 0.04, false, e);
          K.tag('arm' + k);
          K.add(K.SPH, fur, k * 0.68, -0.48, 0.26, 0.18, 0.27, 0.19, true).rotation.z = k * 0.6; K.add(K.SPH, dark, k * 0.78, -0.65, 0.31, 0.135, 0.13, 0.14, true);
          K.tag('');
          K.add(K.SPH, dark, k * 0.38, -0.85, 0.56, 0.23, 0.16, 0.3, true).rotation.y = k * 0.25;
          sew(K, pink, mass([k * 0.38, -0.85, 0.56], E(k * 0.38, -0.85, 0.58, 0.225, 0.16, 0.3)), pin(mass([k * 0.38, -0.85, 0.56], E(k * 0.38, -0.85, 0.58, 0.225, 0.16, 0.3)), k * 0.39, -0.85), 0.12, 0.085, 0.018);
        });
        const M = mass([0, 0.03, 0.66], E(0, 0.03, 0.66, 0.26, 0.17, 0.17));
        bald(K.add(K.SPH, cream, 0, 0.03, 0.66, 0.26, 0.17, 0.17, true));
        K.add(K.SPH, K.INK, 0, 0.12, 0.8, 0.09, 0.066, 0.06); K.add(K.SPH, flat(K, '#ffffff'), -0.028, 0.15, 0.853, 0.024, 0.014, 0.008);
        mouthOn(K, M, 0, 0.0, 0.075, 0.012);
        const knit = K.weave('raccoon_knit', (q, w, h, D) => { q.fillStyle = '#5dbb6e'; q.fillRect(0, 0, w, h); for (let i = 0; i < 44; i++) { const y = i * h / 44; q.fillStyle = '#3c9152'; q.fillRect(0, y, w, h / 170); q.fillStyle = '#86d793'; for (let j = 0; j < 8; j++) q.fillRect((j + (i % 2) * 0.5) * w / 8, y + h / 110, w / 14, h / 190); } D.felt(q, 0, 0, w, h, D.rnd); }, 64, 512);
        const Q = mass(COON.c, (x, y, z) => COON.F(x, y, z) - 0.015), fringe = kept(K, 'felt', '#fff1bf');
        K.add(K.tube('raccoon_scarf', steps(33, (t) => { const a = t * TAU + 0.55, s = girth(Q, a, -0.27); return [s.p[0], -0.03 * Math.cos(a), s.p[2], 0.085]; }), 52, 10), knit, 0, -0.27, 0, 1, 1.5, 1, true);
        const s = girth(Q, 0.55, -0.3), t = K.group(s.p[0], s.p[1], s.p[2] + 0.06); t.rotation.y = 0.5;
        const part = (n, w, h, f) => remap(K.blob(n, f, w, h), (x, y, z, u, v) => [u * 0.5, v * 0.25]), end = part('raccoon_end', 20, 14, K.boxy(4));
        K.add(part('raccoon_knot', 20, 14, () => 1), knit, 0, 0, 0.02, 0.13, 0.135, 0.1, true, t);
        for (const [x, r, l] of [[-0.05, -0.24, 0.34], [0.09, 0.3, 0.28]]) { const e = K.group(x, -0.08, 0.03, t); e.rotation.set(-0.12, 0, r); K.add(end, knit, 0, -l * 0.55, 0, 0.105, l * 0.55, 0.045, true, e); for (const j of [-1.5, -0.5, 0.5, 1.5]) K.add(K.SPH, fringe, j * 0.052, -l * 1.13, 0, 0.021, 0.05, 0.021, false, e); }
      },
    },
    {
      type: { id: 'acorn', name: '도토링', icon: '🌰', r: 3.3, weight: 0.22, pick: 3, trait: 'shy', trick: '내리막 구르기', as: 'roll', color: '#f2ab4e', belly: '#ffe3ad', line: '볼빵다람이 절 쳐다봐요', badge: '#c9e4f5' },
      parts: [{ name: '꼭지', a: [0.02, 0.84, 0], b: [0.24, 1.22, 0.02], rad: 0.14, k: 0.85 }, { name: '도토리 모자', a: [0.72, 0.24, 0], b: [0.98, 0.2, 0], rad: 0.19, k: 1.0, twin: true }, { name: '잎사귀', a: [-0.2, 0.86, 0.12], b: [-0.5, 1.03, 0.2], rad: 0.15, k: 0.6 }],
      skin: { bare: true, felt: true, seam: false, eye: '#8a5a2a', body: '#f2ab4e', belly: '#ffe3ad', fluff: 0, thread: 'rgba(140,80,20,', label: tagAt(NUT, 2.15, -0.2) },
      hair: null,
      rig: { arm: [0.71, 0, 0.31], lift: 0.8 },
      build(K) {
        const nut = lit(satin(K, K.S.body), 1.12), foot = kept(K, 'satin', '#c67f3c'), seam = felt(K, '#c47a2c'), wood = kept(K, 'felt', '#a9704a'), leafy = kept(K, 'felt', '#7fc552'), vein = kept(K, 'felt', '#4f9440');
        body(K, 'acorn_nut', NUT, nut, 46, 32);
        const knit = K.weave('acorn_knit', (q, w, h, D) => {
          q.fillStyle = 'rgb(146,94,64)'; q.fillRect(0, 0, w, h); q.lineCap = 'round';
          for (const [c, lw, o] of [['rgb(94,56,42)', w / 95, 0], ['rgb(186,131,92)', w / 150, 0.5]]) { q.strokeStyle = c; q.lineWidth = lw; if (o) q.setLineDash([w / 60, w / 75]); for (const k of [-1, 1]) for (let m = -14; m < 28; m++) { const x = (m + 0.5 + o) / 12 * w; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + k * h * w * 7 / 12 / h, h); q.stroke(); } }
          q.setLineDash([]); D.felt(q, 0, 0, w, h, D.rnd);
        }, 512, 256);
        const g = K.group(0, 0.2, 0); g.rotation.set(-0.1, 0, 0.04);
        K.add(K.blob('acorn_cup', cupR, 96, 40), knit, 0, 0, 0, 0.99, 0.68, 0.95, true, g);
        K.add(K.ring(0.105), knit, 0, 0.0, 0, 0.93, 0.89, 0.93, true, g).rotation.x = HALF;
        K.add(K.tube('acorn_stem', [[0, 0.58, 0, 0.13], [0.01, 0.74, 0, 0.085], [0.08, 0.9, 0.01, 0.075], [0.22, 0.99, 0.02, 0.1]], 16, 12), wood, 0, 0, 0, 1, 1, 1, true, g);
        K.add(K.SPH, lit(kept(K, 'felt', '#e2b98a'), 1.05), 0.285, 1.025, 0.025, 0.05, 0.075, 0.075, false, g).rotation.z = 0.5;
        const leaf = K.cutout('acorn_leaf', flow([[0, 0], [0.07, 0.08], [0.17, 0.1], [0.13, 0.2], [0.23, 0.29], [0.15, 0.38], [0.18, 0.5], [0.07, 0.56], [0, 0.66], [-0.07, 0.56], [-0.18, 0.5], [-0.15, 0.38], [-0.23, 0.29], [-0.13, 0.2], [-0.17, 0.1], [-0.07, 0.08]], 4), 0.02, 0.018), l = K.group(-0.02, 0.72, 0.05, g); l.rotation.set(0.5, 0.1, 1.05);
        K.add(leaf, leafy, 0, 0, 0, 1, 1, 1, true, l);
        for (const z of [0.03, -0.03]) { K.add(K.SPH, vein, 0, 0.32, z, 0.012, 0.28, 0.012, false, l); for (const y of [0.18, 0.34, 0.48]) both((k) => { K.add(K.SPH, vein, k * 0.055, y + 0.035, z, 0.009, 0.065, 0.01, false, l).rotation.z = -k * 0.9; }); }
        both((k) => {
          eyeOn(K, NUT, k * 0.33, -0.18, 0.125, felt(K, '#9a5f2a')); cheekOn(K, NUT, k * 0.55, -0.32, 0.105, '#ff9a8c');
          K.tag('arm' + k); K.add(K.SPH, nut, k * 0.84, -0.36, 0.28, 0.12, 0.2, 0.13, true).rotation.z = k * 0.65; K.tag('');
          K.add(K.SPH, foot, k * 0.27, -0.89, 0.3, 0.19, 0.12, 0.26, true).rotation.y = k * 0.2;
        });
        mouthOn(K, NUT, 0, -0.27, 0.09);
        for (const a of [1.15, -1.15, 2.5, -2.5]) stitch(K, seam, steps(10, (t) => girth(NUT, a, 0.02 - t * 0.72)), 0.012);
        const v = pin(NUT, 0.02, -0.26, -1), box = (t) => Math.pow(Math.pow(Math.abs(Math.cos(t)), 5) + Math.pow(Math.abs(Math.sin(t)), 5), -0.2);
        sew(K, kept(K, 'felt', '#ff8f70'), NUT, v, 0.19, 0.17, 0.022, box);
        stitch(K, kept(K, 'felt', '#ffffff'), lift(steps(16, (t) => { const a = t * 15 / 16 * TAU, b = box(a); return near(NUT, v, Math.cos(a) * 0.155 * b, Math.sin(a) * 0.137 * b); }), 0.02), 0.012, true);
        for (const a of [0.7, -0.7]) K.add(K.SPH, kept(K, 'felt', '#ffffff'), 0, 0, 0, 0.05, 0.013, 0.012, false, seat(K, v, 0.024)).rotation.z = a;
      },
    },
    {
      type: { id: 'beaver', name: '비버톡', icon: '🦫', r: 4.3, weight: 0.5, pick: 1, trait: 'active', trick: '꼬리 팡팡', as: 'waddle', color: '#8c5640', belly: '#ecc69c', line: '의자 다리 좀 씹어도 돼?', badge: '#bfe0ea' },
      parts: [{ name: '넓적 꼬리', a: [0.1, -0.69, -0.66], b: [0.32, -0.33, -1.14], rad: 0.24, k: 1.2 }, { name: '통나무', a: [0.3, -0.42, 0.82], b: [0.56, -0.36, 0.84], rad: 0.17, k: 0.95, twin: true }],
      skin: { bare: true, seam: false, eye: '#7a4a2c', body: '#8c5640', belly: '#ecc69c', fluff: 0.7, thread: 'rgba(70,35,20,', label: tagAt(BVR, -1.9, -0.6) },
      hair: [1300, 0.056, 0.0115],
      rig: { arm: [0.45, -0.3, 1.1], lift: 1.9 },
      paint(g, D) {
        area(g, D, BVR, '#ecc69c', [[0, -0.3], [0.34, -0.34], [0.52, -0.56], [0.42, -0.84], [0, -0.94], [-0.42, -0.84], [-0.52, -0.56], [-0.34, -0.34]]);
        both((k) => area(g, D, BVR, '#a96d50', flip(k, [[0.2, 0.42], [0.36, 0.52], [0.52, 0.42], [0.56, 0.22], [0.4, 0.08], [0.22, 0.14]])));      // 눈가의 옅은 털
        glow(g, D, BVR, 0.52, 0.04, 0.15, '255,105,95', 0.65);
      },
      build(K) {
        const fur = K.part(K.S.body), deep = K.part('#6e4030'), tan = K.part(K.S.belly), pink = kept(K, 'felt', '#e59a8c'), plum = kept(K, 'felt', '#6a4a5a'), claws = kept(K, 'felt', '#3e2620'), white = gloss(K, '#fffdf4');
        body(K, 'beaver_body', BVR, K.body(), 46, 32);
        const net = K.weave('beaver_net', (q, w, h, D) => {
          q.fillStyle = '#6a4a5a'; q.fillRect(0, 0, w, h); q.lineCap = 'round';
          for (const [c, lw, dash] of [['#4a3040', 5, 0], ['#a98a9c', 2.2, 1]]) { q.strokeStyle = c; q.lineWidth = lw * w / 256; q.setLineDash(dash ? [w / 28, w / 30] : []); for (const k of [-1, 1]) for (let m = -8; m < 16; m++) { const x = m * w / 8 + (dash ? 0 : 0); q.beginPath(); q.moveTo(x, 0); q.lineTo(x + k * w, h); q.stroke(); } }
          q.setLineDash([]); D.felt(q, 0, 0, w, h, D.rnd);
        }, 256, 256);
        const paddle = remap(K.blob('beaver_tail', (x, y, z) => { const h = Math.hypot(x, z); return (1 - 0.24 * Math.max(z, 0) * Math.abs(x) - 0.03 * Math.max(-z, 0)) * (1 + 0.1 * Math.exp(-Math.pow((Math.abs(y) - 0.16) / 0.1, 2)) * h); }, 36, 20), (x, y, z) => [x * 0.21 + 0.5, z * 0.26 + 0.5]);
        const T = K.group(0.12, -0.72, -0.58); T.rotation.set(0.66, -0.34, 0.1);
        K.add(paddle, net, 0, 0.02, -0.3, 0.43, 0.115, 0.52, true, T);
        K.add(K.ring(0.05), plum, 0, 0.02, -0.3, 0.425, 0.51, 0.5, true, T).rotation.x = HALF;
        const M = K.group(0, 0, 0);
        both((k) => {
          eyeOn(K, BVR, k * 0.34, 0.34, 0.118, felt(K, '#5a3226'));
          K.add(K.SPH, fur, k * 0.55, 0.74, -0.02, 0.17, 0.17, 0.1, true).rotation.set(0, k * 0.4, -k * 0.5); K.add(K.SPH, pink, k * 0.56, 0.735, 0.055, 0.105, 0.105, 0.05).rotation.set(0, k * 0.4, -k * 0.5);
          K.add(K.SPH, tan, k * 0.15, 0.09, 0.67, 0.215, 0.165, 0.17, true, M).userData.hairy = false;      // 통통한 주둥이 두 쪽
          for (const e of [[0.2, 0.1], [0.27, 0.05], [0.18, 0.02]]) K.add(K.SPH, deep, k * e[0], e[1], 0.665 + 0.17 * Math.sqrt(1 - Math.pow((e[0] - 0.15) / 0.215, 2) - Math.pow((e[1] - 0.09) / 0.165, 2)), 0.014, 0.014, 0.01).userData.hairy = false;
          K.add(K.blob('beaver_tooth', K.boxy(4), 16, 12), white, k * 0.062, -0.13, 0.775, 0.058, 0.115, 0.04, true);
        });
        K.add(K.SPH, K.LIP, 0, -0.075, 0.7, 0.12, 0.1, 0.07);
        K.add(K.SPH, K.INK, 0, 0.21, 0.79, 0.135, 0.095, 0.085); K.add(K.SPH, flat(K, '#ffffff'), -0.045, 0.25, 0.862, 0.034, 0.018, 0.008).rotation.z = 0.25;
        for (const [x, r, h] of [[0, 0.05, 0.24], [-0.09, 0.5, 0.2], [0.09, -0.45, 0.2]]) K.add(K.HORN, deep, x, 0.88, 0.06, 0.07, h, 0.06, true).rotation.set(0.35, 0, r);      // 머리털
        const bark = lit(kept(K, 'felt', '#c08a5a'), 1.04), bark2 = kept(K, 'felt', '#8f5f3e'), wood = lit(kept(K, 'felt', '#ffe6b8'), 1.1), L = K.group(0, -0.4, 0.82); L.rotation.set(0, 0, 0.12);
        K.add(K.turn('beaver_log', [[0, -1], [0.88, -1], [0.98, -0.97], [1, -0.9], [0.97, -0.3], [1.01, 0.3], [1, 0.9], [0.98, 0.97], [0.88, 1], [0, 1]], 24), bark, 0, 0, 0, 0.175, 0.56, 0.175, true, L).rotation.z = HALF;
        both((k) => { K.add(K.CYL, wood, k * 0.556, 0, 0, 0.145, 0.03, 0.145, false, L).rotation.z = HALF; for (const r of [0.095, 0.05]) K.add(K.RING, bark2, k * 0.573, 0, 0, r, r, 0.06, false, L).rotation.y = HALF; });
        for (const [a, x, l] of [[0.2, -0.02, 0.09], [0.9, 0.05, 0.13], [1.5, -0.12, 0.1], [-0.5, 0.1, 0.12], [2.2, 0.1, 0.14], [0.5, 0.44, 0.06], [0.5, -0.44, 0.06], [1.2, 0.42, 0.05]]) K.add(K.SPH, bark2, x, Math.sin(a) * 0.174, Math.cos(a) * 0.174, l, 0.011, 0.011, false, L);
        K.add(K.CYL, bark, -0.42, 0.2, 0.02, 0.05, 0.12, 0.05, true, L).rotation.z = 0.3; K.add(K.SPH, wood, -0.438, 0.262, 0.02, 0.043, 0.014, 0.043, false, L).rotation.z = 0.3;
        const lf = K.cutout('beaver_leaf', flow([[0, 0], [0.09, 0.08], [0.1, 0.18], [0, 0.3], [-0.1, 0.18], [-0.09, 0.08]], 5), 0.014, 0.014), green = kept(K, 'felt', '#83c654');
        K.add(lf, green, -0.44, 0.24, 0.03, 0.8, 0.8, 1, true, L).rotation.set(0.2, 0.3, 0.95); K.add(lf, green, -0.44, 0.25, 0.03, 0.65, 0.65, 1, true, L).rotation.set(0.3, -0.2, -0.5);
        both((k) => {
          K.tag('arm' + k);
          K.add(K.SPH, fur, k * 0.62, -0.38, 0.52, 0.19, 0.2, 0.32, true).rotation.set(0.12, -k * 0.6, 0);
          K.add(K.SPH, deep, k * 0.33, -0.33 + k * 0.04, 0.94, 0.12, 0.14, 0.1, true).userData.hairy = false;
          for (const j of [-1, 0, 1]) K.add(K.SPH, claws, k * 0.33 + j * 0.045, -0.36 + k * 0.04, 1.033 - Math.abs(j) * 0.008, 0.009, 0.05, 0.012);
          K.tag('');
          K.add(K.blob('beaver_foot', (x, y, z) => 1 + 0.09 * Math.cos(6 * Math.atan2(x, z)) * Math.max(z, 0) * Math.hypot(x, z), 34, 14), plum, k * 0.42, -0.9, 0.54, 0.26, 0.1, 0.33, true).rotation.y = k * 0.28;
        });
        stitch(K, deep, steps(13, (t) => pin(BVR, 0, 0.66 - t * 1.05, -1)), 0.024);
      },
    },
  ], {
    mushroom: { name: '블루베리 송송버섯', to: '#6f8cf0' },
    hedgehog: { name: '라벤더 따끔도치', to: '#9a86dc', belly: '#f6efff' },
    snail: { name: '딸기 느릿달팽', to: '#ff7f9f', belly: '#fff0d2' },
    squirrel: { name: '눈꽃 볼빵다람', to: '#dfe5f2', belly: '#ffffff' },
    ladybug: { name: '레몬 콩콩무당', to: '#ffcb3d' },
    raccoon: { name: '하늘빛 너굴이', to: '#8cbcf0', belly: '#f5faff' },
    acorn: { name: '연두 도토링', to: '#a9d65c' },
    beaver: { name: '벚꽃 비버톡', to: '#f29ab2', belly: '#fff0f2' },
  });
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.roomUse) return;
  let still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* 움직인다 */ }
  const PI = Math.PI, TAU = PI * 2, HP = PI / 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = (u) => u * u * (3 - 2 * u), rnd = (a, b) => a + Math.random() * (b - a);
  const wrap = (a) => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  const win = (t, a, b, f) => t <= a || t >= b ? 0 : ease(clamp((t - a) / f, 0, 1)) * ease(clamp((b - t) / f, 0, 1));      // a 에서 차오르고 b 에서 빠진다

  const HEAD = `attribute vec4 lvA;
attribute vec4 lvB;
attribute vec4 lvC;
attribute float lvW;
vec3 lvTurn(vec3 p, vec3 a) {
  vec3 s = sin(a), c = cos(a);
  p = vec3(c.z * p.x - s.z * p.y, s.z * p.x + c.z * p.y, p.z);
  p = vec3(p.x, c.y * p.y - s.y * p.z, s.y * p.y + c.y * p.z);
  return vec3(c.x * p.x + s.x * p.z, p.y, c.x * p.z - s.x * p.x);
}
`, ANG = '\nvec3 lvT = lvA.xyz * smoothstep(0.0, 1.0, (position.y - lvA.w) / lvB.w);\n';
  P.softSkin = (m) => {
    if (!m || m.userData.soft || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return m;
    m.userData.soft = true;
    const was = m.onBeforeCompile, lit = !m.isMeshBasicMaterial, eye = !!m.userData.eye, key = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) {
      was.call(m, sh, r); let v = sh.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD);
      if (lit) v = v.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>' + ANG + 'objectNormal = lvTurn(objectNormal, lvT);');
      if (eye) v = v.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv -= lvC.yz;');
      sh.vertexShader = v.replace('#include <begin_vertex>', '#include <begin_vertex>' + (lit ? '\n' : ANG) + 'float lvP = lvA.w + lvB.w * 0.5;\ntransformed.y -= lvP; transformed = lvTurn(transformed, lvT); transformed.y += lvP;\nvec3 lvS = lvB.xyz + lvC.x * vec3(transformed.z, 0.0, -transformed.x); transformed += lvW * (lvS - vec3(0.0, dot(lvS.xz, lvS.xz) / (lvB.w * 2.0), 0.0));');
    };
    m.customProgramCacheKey = () => key + '|live' + (eye ? 'e' : '');
    m.needsUpdate = true;
    return m;
  };

  const GAITS = {
    hop: { f: 2, h: 0.46, v: 1.1 }, trot: { f: 1.55, h: 0.16, v: 1 }, waddle: { f: 1.6, h: 0.07, v: 0.8 }, heavy: { f: 1.12, h: 0.05, v: 0.72 }, skip: { f: 2.7, h: 0.3, v: 1 }, flop: { f: 1.45, h: 0.16, v: 0.8 },
    float: { f: 0.5, h: 0, v: 0.85 }, jelly: { f: 1.8, h: 0.34, v: 0.85 }, creep: { f: 0.95, h: 0, v: 0.5 }, scuttle: { f: 2.6, h: 0.05, v: 1 }, slither: { f: 1.15, h: 0, v: 0.8 }, march: { f: 1.35, h: 0.1, v: 0.8 },
  };
  const WALK = {}, list = (s, f) => s.split(' ').forEach((k) => f(k));
  for (const g in GAITS) GAITS[g].t = g;
  for (const [g, s] of [['hop', 'bunny frog fennec hamster squirrel meerkat'], ['waddle', 'penguin bear panda koala pig beaver dino dragon swan'], ['heavy', 'elephant mammoth walrus yeti camel snowman haetae'], ['skip', 'chick owl magpie crane'],
    ['flop', 'seal whale shark clownfish puffer'], ['float', 'ghost jellyfish bee bat ufo genie angel balloon cloudy saturn moon sunny quilty'], ['creep', 'snail turtle conch'], ['scuttle', 'crab scorpion'], ['slither', 'cobra octopus'], ['march', 'robot franken mummy astronaut gingerbread'],
    ['jelly', 'cupcake donut icecream macaron pudding gummy lollipop mushroom acorn cactus pumpkin popcorn songpyeon pouch raindrop mitten tree alien rocket rainbow bolt']]) list(s, (k) => { WALK[k] = GAITS[g]; });
  const WAYS = {}, way = (w, s) => list(s, (k) => { (WAYS[k] || (WAYS[k] = [])).push(w); });
  way('peck', 'chick owl penguin magpie crane swan griffin'); way('flap', 'chick owl magpie crane swan bee bat angel griffin penguin ladybug quilty'); way('groom', 'cat tiger lion fennec raccoon hamster squirrel sphinx'); way('wag', 'puppy fox lion dino haetae cat tiger dragon beaver seal scorpion');
  way('beep', 'robot ufo rocket astronaut alien'); way('wobble', 'cupcake pudding icecream macaron gummy donut jellyfish octopus cloudy pouch songpyeon mushroom popcorn raindrop puffer'); way('boo', 'ghost genie pumpkin bat mummy franken');
  const DEEP = {}; list('elephant mammoth walrus', (k) => { DEEP[k] = 1; });      // 코와 어금니가 배까지 내려와서 몸째 돌린다
  const NOLIE = {}; list('ghost jellyfish ufo genie balloon cloudy saturn robot rocket cactus tree lollipop crab scorpion cobra octopus snail turtle conch pumpkin icecream donut witch bee bat moon sunny rainbow mushroom', (k) => { NOLIE[k] = 1; });

  P.roomLive = function (R) {      // R = { THREE, scene, camera, S, dolls(), solid(), use, free(d), say }
    const { THREE, S } = R, use = R.use, EL = 12, SLOTS = 192;

    const data = new Float32Array(SLOTS * EL), buf = new THREE.InstancedInterleavedBuffer(data, EL, 1), wraps = new WeakMap(), seats = new Map(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), v0 = new THREE.Vector3();
    buf.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < SLOTS; i++) data[i * EL + 7] = 1;
    function loose(geo, d, ear) {
      const A = geo.attributes.position, N = geo.attributes.arm, n = A.count, W = new Float32Array(n), r = d.t.r; let lo = 1e9, hi = -1e9, full = 0;
      for (let i = 0; i < n; i++) { const y = A.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; if (!N || N.getX(i) > 0.99) full++; }
      const all = full > n * 0.9, fly = d.lv.g.t === 'float', box = d.lv.box || (d.lv.box = tall(d)), H = Math.max(box[1] - box[0], 0.1);
      for (let i = 0; i < n; i++) {
        const y = A.getY(i), held = N ? 1 - N.getY(i) : 1; let w;
        if (ear) { w = clamp((y - lo) / Math.max(hi - lo, 0.1), 0, 1); w = w * w * 1.3; }
        else if (!N) w = 0;      // 눈꺼풀
        else { const u = clamp((y - box[0]) / H, 0, 1); w = all && d.lv.all ? (fly ? (1 - u) * (1 - u) : u * u * 0.55) : N.getX(i) * (fly ? 1 : ease(clamp((y / r + 0.95) / 0.5, 0, 1))) * (1 - ease(clamp((A.getZ(i) / r - 0.3) / 0.4, 0, 1))); }
        W[i] = w * held;
      }
      return new THREE.BufferAttribute(W, 1);
    }
    function tall(d) { let lo = 1e9, hi = -1e9, all = true; for (const m of d.mesh.children) { const A = m.isMesh && m.geometry.attributes, N = A && A.arm; if (!N) continue; for (let i = 0; i < N.count; i += 7) { const y = A.position.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; if (N.getX(i) < 0.99) all = false; } } d.lv.all = all; return [lo, hi]; }
    function wear(d, geo, ear) {
      let w = wraps.get(geo); const s = d.lv.seat * 2 + (ear ? 1 : 0), A = geo.attributes;
      if (!w) {
        if (!geo.boundingSphere) geo.computeBoundingSphere(); const b = geo.boundingSphere.clone(); b.radius *= 1.25;
        wraps.set(geo, w = { W: loose(geo, d, ear), L: [], b });
        geo.addEventListener('dispose', () => { for (const g of w.L) if (g) { g.deleteAttribute('lvA'); g.deleteAttribute('lvB'); g.deleteAttribute('lvC'); g.dispose(); } wraps.delete(geo); });      // 함께 쓰는 값 표까지 지우면 다른 인형이 굳는다
      }
      if (w.L[s]) return w.L[s];
      const g = new THREE.InstancedBufferGeometry(); g.instanceCount = 1; g.setIndex(geo.index); g.boundingSphere = w.b; g.userData = geo.userData;
      for (const k of ['position', 'normal', 'uv', 'color', 'arm']) if (A[k] && (k !== 'arm')) g.setAttribute(k, A[k]);
      g.setAttribute('lvW', w.W); for (const [k, o] of [['lvA', 0], ['lvB', 4], ['lvC', 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(buf, 4, s * EL + o));
      return (w.L[s] = g);
    }
    function seat(key) {
      if (seats.has(key)) return seats.get(key);
      const used = new Set(seats.values()); let n = 0; while (used.has(n)) n++;
      if (n * 2 + 1 >= SLOTS) { const now = new Set(R.dolls().map((d) => d.lv && d.lv.key)); for (const [k, v] of seats) if (!now.has(k)) { seats.delete(k); n = v; break; } if (n * 2 + 1 >= SLOTS) return -1; }
      seats.set(key, n); return n;
    }

    function mind(key, t, big, ode) {
      let h = 2166136261; for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
      const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6D2B79F5 | 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }, tr = t.trait, slow = tr === 'calm' ? 1.25 : tr === 'active' ? 0.8 : 1;
      const M = { look: 2.2, tilt: 1.3, stretch: 1, scratch: 0.8, sneeze: 0.35, shake: 0.7, hum: 0.8, yawn: 0.5 }, more = (o) => { for (const k in o) M[k] = (M[k] || 0) + o[k]; };
      more(tr === 'active' ? { hops: 3, dance: 2, spin: 1, wave: 1.2, wiggle: 1 } : tr === 'shy' ? { peek: 2.6, tilt: 1.4, nap: 0.5, hum: 1.4, wave: 0.4 } : tr === 'prank' ? { wiggle: 2.4, spin: 1.8, wave: 1, hops: 0.8, dance: 1 } : { nap: 2.4, yawn: 1.6, stretch: 1.2, scratch: 0.8, hum: 1 });
      for (const w of WAYS[t.id] || []) M[w] = 2.6;
      if (big) for (const k of ['hops', 'spin', 'dance', 'boo']) delete M[k];
      if (still) for (const k in M) if (!/look|tilt|yawn|scratch|nap/.test(k)) delete M[k];
      const menu = []; for (const k in M) menu.push(k, M[k] * (0.45 + 1.1 * r()));
      return { tp: (0.88 + 0.26 * r()) / (tr === 'calm' ? 1.12 : tr === 'active' ? 0.94 : 1), br: TAU / (2.5 + 1.5 * r()) / (tr === 'calm' ? 1.2 : 1), wv: TAU / (5 + 5 * r()), am: 0.7 + 0.8 * r(), s0: r() * TAU, s1: r() * TAU, s2: r() * TAU, hand: r() < 0.5 ? 0 : 1, slow: slow * (0.8 + 0.5 * r()), love: r(), menu };
    }
    function dress(d) {      // room.js 의 addDoll 이 만든 인형에 붙인다
      const look = d.t.id + (d.spot && d.spot.odd ? '*' : '') + (d.big ? '+' : ''); let n = 0; while (R.dolls().some((q) => q !== d && q.lv && q.lv.key === look + '#' + n)) n++;
      const key = look + '#' + n, M = mind(key, d.t, d.big), E = d.mesh.userData.eyes; let ey = 0, c = 0; for (const e of E || []) { ey += e.elements[13] / d.t.r; c++; }
      ey = c ? ey / c : 0.2; const nk = DEEP[d.t.id] ? -0.95 : clamp(ey - 0.75, -1, 0.3);      // 얼굴은 통째로 돌고 그 아래에서만 비틀린다
      const L = d.lv = { tp: M.tp, br: M.br, wv: M.wv, am: M.am, s0: M.s0, s1: M.s1, s2: M.s2, hand: M.hand, slow: M.slow, love: M.love, menu: M.menu, key, g: WALK[d.t.id] || GAITS.trot, seat: seat(key), box: null, all: false, q: new Float64Array(12), v: new Float64Array(12), fall: 0, up: 0, ph: 0, mv: 0, sw: 0, px: d.x, py: 0, pz: d.z, pt: -1,
        neck: nk * d.t.r, band: (DEEP[d.t.id] ? 0.3 : clamp(ey - 0.3 - nk, 0.15, 0.45)) * d.t.r, a: '', at: 0, ln: 1, l1: '', l2: '', rest: rnd(0.5, 5), side: 1, say: 0, sc: null, hi: 0, wave: 0, joy: 0, mu: null, mt: 0, hold: 0,
        lk: 0, ld: null, lx: 0, ly: 0, lz: 0, lt: rnd(0, 2), lp: 0, ga: 0, gn: 0, wd: null, wt: 0, wl: 0, bk: rnd(0.5, 5), bl: 0, ar: 0, cheer: 0, tw: rnd(2, 8), sole: null, lie: 0 };
      d.blink = 0;
      if (L.seat < 0) return;
      for (const m of d.mesh.children) if (m.isMesh && m.geometry.attributes.arm) m.geometry = wear(d, m.geometry);
      for (const e of d.ears) { e.p0 = e.piv.position.clone(); for (const m of e.piv.children) if (m.isMesh && m.geometry.attributes.position) { m.geometry = wear(d, m.geometry, true); } }
    }

    const soles = {};
    function sole(d) {
      const k = d.t.id; if (soles[k]) return soles[k];
      const P0 = use.skin(d), T = new Float32Array(22), low = (c, s, ax) => { let m = 0; for (let i = 0; i < P0.length; i += 3) { const y = ax ? P0[i + 1] * c - P0[i + 2] * s : P0[i] * s + P0[i + 1] * c; if (y < m) m = y; } return -m / d.t.r; };
      for (let i = 0; i < 13; i++) { const a = -1.5 + i * 0.25; T[i] = low(Math.cos(a), Math.sin(a), 0); }
      for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.15; T[13 + i] = low(Math.cos(a), Math.sin(a), 1); }
      for (let i = 0, a = T[6], b = T[17]; i < 22; i++) T[i] -= i < 13 ? a : b;
      return (soles[k] = T);
    }
    const pick = (T, at, n, u) => { u = clamp(u, 0, n - 1.001); const i = u | 0; return T[at + i] + (T[at + i + 1] - T[at + i]) * (u - i); };

    function gait(d, o, dt, dir, sp, run) {
      const L = d.lv, g = L.g, r = d.r, tp = L.tp * (run ? 1.3 : 1); let to = dir;
      if (g.t === 'scuttle') to = Math.cos(dir - HP) > Math.cos(dir + HP) ? dir - HP : dir + HP;      // 게는 옆으로 간다. 얼굴은 보는 사람 쪽
      if (L.mv <= 0) L.ph = 0; L.mv = 0.12; o.yaw = to;
      const go = clamp((Math.cos(wrap(to - d.yaw)) - 0.35) / 0.45, 0, 1); L.ph += dt * g.f * tp * (0.4 + 0.6 * go);
      const p = L.ph % 1, s = Math.sin(L.ph * TAU), a = Math.abs(s), h = g.h * (run ? 1.2 : 1); let k = 1;
      switch (g.t) {
        case 'hop': case 'jelly': case 'skip': {      // 웅크렸다 뛰고 내려앉는다
          const j = g.t === 'jelly', A = g.t === 'skip' ? 0.14 : 0.22;
          if (p < A) { o.sq = 1 - (j ? 0.1 : 0.08) * ease(p / A); o.tx = 0.05; k = 0; }
          else if (p < 0.82) { const u = (p - A) / (0.82 - A); o.hop = r * h * 4 * u * (1 - u); o.sq = 1 + (j ? 0.09 : 0.06) * Math.cos(PI * u * 0.9); o.tx = (j ? -0.04 : -0.13) * Math.cos(PI * u); k = 1 / (0.82 - A); if (g.t === 'skip') { o.arm[0] = o.arm[1] = 'flap'; o.hn = -0.14 * Math.sin(PI * u); } }
          else { o.sq = 1 - (j ? 0.1 : 0.07) * Math.sin(PI * (p - 0.82) / 0.18); k = 0; }
          break; }
        case 'waddle': case 'heavy': { const w = g.t === 'heavy' ? 0.1 : 0.15; o.tz = w * s; o.hop = r * h * a; o.yaw += (g.t === 'heavy' ? 0.08 : 0.15) * Math.cos(L.ph * TAU); o.sq = 0.97 + 0.045 * a; o.ht = -0.55 * o.tz; k = 0.45 + 0.865 * a; L.sw = 0.5 * s; break; }
        case 'flop':      // 몸을 세웠다가 앞으로 철퍼덕
          if (p < 0.34) { const u = ease(p / 0.34); o.tx = -0.16 * u; o.sq = 1 + 0.05 * u; o.hn = -0.16 * u; k = 0.1; } else if (p < 0.66) { const u = (p - 0.34) / 0.32; o.hop = r * h * Math.sin(PI * u); o.tx = -0.16 + 0.34 * u; k = 2.6; } else { o.tx = 0.16 * (1 - (p - 0.66) / 0.34); o.sq = 1 - 0.07 * Math.sin(PI * (p - 0.66) / 0.34); k = 0.1; } L.sw = 0.6 * Math.cos(L.ph * TAU); break;
        case 'float': o.hop = r * (0.3 + 0.08 * Math.sin(L.ph * TAU)); o.tx = run ? 0.26 : 0.17; o.tz = 0.05 * s; o.hn = -0.08; break;
        case 'creep': o.sq = 1 + 0.05 * s; o.tx = 0.05 - 0.05 * s; k = 1 + s * 0.9; break;
        case 'scuttle': { const b = Math.sin(L.ph * TAU * 2); o.hop = r * h * Math.abs(b); o.tz = 0.06 * b; o.sq = 0.97; L.sw = 0.5 * b; break; }
        case 'slither': o.yaw += 0.34 * s; o.tz = -0.1 * s; o.hn = 0.06 * Math.cos(L.ph * TAU * 2); o.sq = 1 + 0.025 * Math.sin(L.ph * TAU * 2); k = 1 + 0.35 * a; break;
        case 'march': o.tz = 0.11 * clamp(s * 2, -1, 1); o.hop = r * h * a; o.sq = 0.98 + 0.03 * a; o.ht = -0.6 * o.tz; k = 0.45 + 0.865 * a; L.sw = 0.85 * s; break;
        default: { const b = Math.abs(Math.sin(L.ph * TAU)); o.hop = r * h * b; o.sq = 0.95 + 0.08 * b; o.tz = 0.075 * Math.cos(L.ph * TAU); o.yaw += 0.07 * s; o.tx = 0.05 + 0.03 * Math.cos(L.ph * TAU * 2); o.ht = -0.5 * o.tz; k = 0.4 + 0.94 * b; L.sw = 0.7 * Math.cos(L.ph * TAU); }
      }
      if (run) { o.tx += 0.08; o.eye = 2; }
      return sp * g.v * (run ? 1.75 : 1) * dt * k * go;
    }

    function gaze(d, p, t, q, x, y, z) { const L = d.lv; if (!L || L.lt > 0 && L.lp > p) return; L.lp = p; L.lt = t; L.ld = q && q !== 'cam' ? q : null; L.lk = q === 'cam' ? 2 : q ? 1 : 3; L.lx = x; L.ly = y; L.lz = z; if (Math.random() < 0.3) L.bl = 0.11; }
    function wonder(d, L) {
      const D = R.dolls(), k = Math.random(); L.lp = 0; L.lt = rnd(1.1, 4) * L.slow; L.lk = 0; L.ld = null;
      if (k < 0.3) L.lk = 2; else if (k < 0.65 && D.length > 1) { for (let i = 0; i < 4; i++) { const q = D[Math.random() * D.length | 0]; if (q !== d && Math.hypot(q.x - d.x, q.z - d.z) < 20 && Math.abs(wrap(Math.atan2(q.x - d.x, q.z - d.z) - d.hy)) < 1.9) { L.ld = q; L.lk = 1; break; } } }
      if (!L.lk) { L.ga = rnd(-0.6, 0.6); L.gn = rnd(-0.14, 0.12); }
      if (Math.random() < 0.35) L.bl = 0.11;
    }
    function look(d, L, dt) {
      if (L.wd && (L.wt -= dt) <= 0) { const q = L.wd; L.wd = null; gaze(d, 4, L.wl, q); }
      if ((L.lt -= dt) <= 0) wonder(d, L);
      if (!L.lk) return;
      let x = L.lx, y = L.ly, z = L.lz; if (L.lk === 1) { x = L.ld.cx === undefined ? L.ld.x : L.ld.cx; z = L.ld.cz === undefined ? L.ld.z : L.ld.cz; y = L.ld.cy === undefined ? L.ld.by + 3 : L.ld.cy; } else if (L.lk === 2) { const c = R.camera.position; x = c.x; y = c.y; z = c.z; }
      const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz); L.ga = Math.atan2(dx, dz); L.gn = clamp(-Math.atan2(y - (d.cy === undefined ? d.by + d.r * S : d.cy), l + 4) * 0.55, -0.24, 0.26);
    }

    const jump = (d, o, u, h) => { if (u < 0 || u > 1) return; if (u < 0.2) o.sq -= 0.09 * ease(u / 0.2); else if (u < 0.84) { const q = (u - 0.2) / 0.64; o.hop += d.r * h * 4 * q * (1 - q); o.sq += 0.06 * Math.cos(PI * q * 0.9); } else o.sq -= 0.07 * Math.sin(PI * (u - 0.84) / 0.16); };      // 웅크림 → 뜸 → 내려앉음
    const bubble = (d, kind, size) => { const r = d.r * S; use.puff(kind, d.cx + r * 0.55, d.cy + r * 1.55, d.cz + 0.6, 0.1, 0.5, 1.15, size || 3.1, 0.06); };
    const ACT = {
      look: { n: 3.1, run(d, L, o, t) { const k = L.side; o.gz = 0; o.hx = 0.62 * k * win(t, 0.1, 1.35, 0.24) - 0.66 * k * win(t, 1.5, 2.9, 0.26); o.ht = 0.1 * k * win(t, 0.3, 1.3, 0.3); o.hn = -0.06; o.yaw += 0.16 * o.hx; } },
      tilt: { n: 2.3, run(d, L, o, t) { const k = L.side; o.ht = 0.27 * k * win(t, 0.1, 1.05, 0.2) - 0.25 * k * win(t, 1.15, 2.15, 0.2); o.tz = 0.3 * o.ht; o.hn = 0.05; } },
      stretch: { n: 3, big: 1, run(d, L, o, t) { const u = win(t, 0.35, 2.15, 0.5); if (t < 0.35) o.sq -= 0.07 * ease(t / 0.35); o.sq += 0.085 * u; o.tx -= 0.1 * u; o.hn = -0.2 * u; if (u > 0.15) o.arm[0] = o.arm[1] = 'reach'; if (t > 1.1 && t < 2) o.spin = 0.02 * Math.sin(t * 42); o.eye = t > 0.6 && t < 2.1 ? 1 : 0; if (t > 2.15) { o.hx = 0.2 * Math.sin((t - 2.15) * 13) * (1 - (t - 2.15) / 0.85); o.gz = 0.3; } } },
      yawn: { n: 2.7, run(d, L, o, t) { const u = win(t, 0.25, 1.7, 0.45), v = win(t, 1.6, 2.6, 0.3); o.hn = -0.28 * u + 0.16 * v; o.sq += 0.05 * u - 0.035 * v; o.tx = -0.06 * u; o.ht = 0.08 * L.side * u; if (t > 0.5 && t < 1.7) o.arm[L.hand] = 'sip'; o.eye = t > 0.5 && t < 2.05 ? 1 : 0; o.gz = 0.3; } },
      scratch: { n: 2, run(d, L, o, t) { const k = L.hand ? -1 : 1, u = win(t, 0.1, 1.8, 0.25); o.arm[L.hand] = 'up'; o.ht = 0.22 * k * u; o.tz = 0.07 * k * u; o.eye = t > 0.3 && t < 1.7 ? 2 : 0; o.rz = 0.012 * Math.sin(t * 33) * u; } },
      hops: { n: 1.5, big: 1, run(d, L, o, t) { const i = Math.min(2, t / 0.5 | 0), u = t / 0.5 - i; jump(d, o, u, 0.5 + 0.22 * ((i + L.hand) % 2)); o.yaw += 0.22 * L.side * (i % 2 ? -1 : 1); o.arm[0] = o.arm[1] = u > 0.2 && u < 0.84 ? 'up' : 'rest'; o.eye = 2; } },
      wiggle: { n: 1.7, big: 1, run(d, L, o, t) { const u = win(t, 0.05, 1.6, 0.25), s = Math.sin(t * 15); o.spin = 0.15 * s * u; o.rz = 0.06 * Math.cos(t * 15) * u; o.hx = -0.1 * s * u; o.sq -= 0.04 * u; o.eye = 2; o.wag = 0.3 * s; } },
      wave: { n: 2.4, run(d, L, o, t) { const k = L.hand ? -1 : 1, u = win(t, 0.05, 2.3, 0.25); o.gz = 0; hail(d, L, o, u); o.ht = 0.16 * k * u; o.tz = 0.05 * k * u; if (t > 0.2 && t < 2) o.arm[L.hand] = 'up'; o.sq += 0.025 * Math.sin(t * 9) * u; o.eye = t > 0.4 && t < 1.9 ? 2 : 0; } },
      sneeze: { n: 2, run(d, L, o, t, T, dt) {      // 에, 에, … 취!
        const u = ease(clamp(t / 0.45, 0, 1)) * 0.55 + ease(clamp((t - 0.6) / 0.35, 0, 1)) * 0.45; o.gz = 0.2;
        if (t < 1.05) { o.hn = -0.28 * u; o.tx = -0.09 * u; o.sq += 0.05 * u; o.eye = 1; } else if (t < 1.3) { o.hn = 0.3; o.tx = 0.15; o.sq -= 0.055; o.hop = d.r * 0.24 * Math.sin(PI * (t - 1.05) / 0.25); o.eye = 1; if (L.say !== 1) { L.say = 1; const r = d.r * S; use.puff('steam', d.cx + Math.sin(d.yaw) * r, d.cy, d.cz + Math.cos(d.yaw) * r, Math.sin(d.yaw) * 5, 0.3, 0.6, 2.4); } }
        else { const e = 1 - (t - 1.3) / 0.7; o.hx = 0.22 * Math.sin((t - 1.3) * 19) * e; o.hn = 0.1 * e; } } },
      shake: { n: 1.1, run(d, L, o, t) { const u = win(t, 0.12, 1, 0.16); o.spin = 0.2 * Math.sin(t * 33) * u; o.sq -= 0.035 * u; o.hx = -0.16 * Math.sin(t * 33 - 0.9) * u; o.eye = u > 0.2 ? 1 : 0; o.wag = 0.45 * Math.sin(t * 33 - 1.4) * u; } },
      hum: { n: 4.2, run(d, L, o, t) { const s = Math.sin(t * 2.9 * L.tp), u = win(t, 0, 4.2, 0.4); o.tz = 0.085 * s * u; o.ht = 0.13 * Math.sin(t * 2.9 * L.tp - 0.5) * u; o.sq += 0.014 * Math.cos(t * 5.8 * L.tp); o.eye = t > 0.7 && t < 3.7 ? 2 : 0; if (L.say < 1 && t > 0.9 + L.say) { L.say += 1; use.puff('note', d.cx + d.r * S * 0.9, d.cy + d.r * S * 1.1, d.cz + 0.5, 0.5, 2, 1.7, 2); } } },
      dance: { n: 4, big: 1, run(d, L, o, t) { groove(d, L, o, t * 2.1 * L.tp, win(t, 0, 4, 0.3)); } },
      spin: { n: 1.5, big: 1, run(d, L, o, t) { if (t < 0.22) { o.sq -= 0.08 * ease(t / 0.22); o.spin = -0.25 * L.side * ease(t / 0.22); } else if (t < 0.95) { const u = (t - 0.22) / 0.73; o.spin = L.side * (-0.25 + (TAU + 0.25) * ease(u)); o.hop = d.r * 0.34 * 4 * u * (1 - u); o.sq += 0.05; o.arm[0] = o.arm[1] = 'half'; } else o.sq -= 0.06 * Math.sin(PI * clamp((t - 0.95) / 0.3, 0, 1)); o.eye = 2; } },
      peek: { n: 3, run(d, L, o, t) { const k = L.side; o.gz = 0; hail(d, L, o, 1); o.hn = 0.14; if (t < 1.35) { o.arm[0] = o.arm[1] = 'cover'; o.yaw += 0.35 * k; o.ht = 0.1 * k; o.rz = 0.012 * Math.sin(t * 24); } else if (t < 2.6) { o.arm[L.hand] = 'cover'; o.yaw += 0.2 * k; o.ht = -0.2 * k; o.sq += 0.02; } } },
      nap: { n: 1, big: 0, run: nap },
      peck: { n: 1.9, run(d, L, o, t) { const u = (t - 0.3) / 0.42; o.gz = 0; if (t < 0.3) o.hn = 0.1 * t / 0.3; else if (u < 3) { const q = u % 1, k = q < 0.35 ? ease(q / 0.35) : 1 - ease((q - 0.35) / 0.65); o.hn = 0.1 + 0.3 * k; o.tx = 0.2 * k; } else { o.hn = -0.15; o.hx = 0.2 * L.side; } } },
      flap: { n: 1.7, big: 1, run(d, L, o, t) { const u = win(t, 0.18, 1.5, 0.3); if (t < 0.18) o.sq -= 0.07 * t / 0.18; else o.hop += d.r * 0.42 * u; if (t < 1.4) o.arm[0] = o.arm[1] = 'flap'; o.tx -= 0.07 * u; o.hn = -0.12 * u; o.eye = 2; } },
      groom: { n: 3, run(d, L, o, t) { const k = L.hand ? -1 : 1, u = win(t, 0.1, 2.8, 0.3); o.gz = 0.15; o.arm[L.hand] = 'rub'; o.hn = (0.13 + 0.06 * Math.sin(t * 7)) * u; o.ht = (0.16 + 0.05 * Math.sin(t * 7 + 1)) * k * u; o.eye = t > 0.3 && t < 2.5 ? 1 : 0; } },
      wag: { n: 2.3, run(d, L, o, t) { const u = win(t, 0, 2.3, 0.25), s = Math.sin(t * 19); o.wag = 0.75 * s * u; o.spin = 0.05 * s * u; o.hn = -0.1 * u; o.sq += 0.02 * Math.sin(t * 9); o.eye = t > 0.3 && t < 1.9 ? 2 : 0; } },
      beep: { n: 2.8, run(d, L, o, t) { const i = Math.min(4, t / 0.55 | 0); o.gz = 0; o.hx = [0.35, 0.7, 0, -0.5, 0][i] * L.side; o.ht = i === 3 ? 0.18 * L.side : 0; o.sq += 0.025 * win(t % 0.55, 0, 0.2, 0.07); if (i === 2) o.arm[L.hand] = 'half'; } },
      wobble: { n: 1.9, run(d, L, o, t) { const e = Math.exp(-t * 1.3), s = Math.sin(t * 12); o.sq += 0.085 * s * e; o.tz = 0.1 * Math.sin(t * 9) * e * L.side; o.eye = t < 1.2 ? 2 : 0; } },
      boo: { n: 2.1, big: 1, run(d, L, o, t) { const u = win(t, 0.4, 1.9, 0.28); if (t < 0.4) o.sq -= 0.08 * ease(t / 0.4); o.hop += d.r * 0.55 * u; o.sq += 0.06 * u; if (t > 0.4 && t < 1.7) o.arm[0] = o.arm[1] = 'up'; o.hn = -0.12 * u; o.rz = 0.03 * Math.sin(t * 20) * u; } },
      greet: { n: 2.3, run(d, L, o, t) {      // 방에 들어온 사람에게. 성격마다 다르다
        const tr = d.t.trait, k = L.hand ? -1 : 1, u = win(t, 0, 2.2, 0.25); o.gz = 0; hail(d, L, o, 1);
        if (tr === 'active') { if (t < 1.04 && !d.big) jump(d, o, t / 0.52 % 1, 0.62); if (t > 0.1 && t < 1.9) o.arm[0] = o.arm[1] = 'up'; o.ht = 0.1 * Math.sin(t * 9) * u; o.eye = t > 0.2 ? 2 : 0; }
        else if (tr === 'shy') { o.hn = 0.1 * u; o.ht = 0.16 * k * u; if (t < 0.8) o.arm[0] = o.arm[1] = 'cover'; else if (t < 2) { o.arm[L.hand] = 'half'; o.eye = 2; } }
        else if (tr === 'prank') { if (t < 0.9 && !d.big) { const q = t / 0.9; o.spin = TAU * L.side * ease(q); o.hop = d.r * 0.3 * 4 * q * (1 - q); } else { o.arm[L.hand] = t < 2 ? 'up' : 'rest'; o.ht = 0.15 * k * u; } o.eye = t > 0.6 ? 2 : 0; }
        else { if (t > 0.3 && t < 2) o.arm[L.hand] = 'up'; o.tz = 0.06 * k * u; o.ht = 0.14 * k * u; o.hn = 0.1 * win(t, 0.2, 0.9, 0.3); o.eye = t > 0.6 ? 2 : 0; }
      } },
      pet: { n: 1.5, run(d, L, o, t) { const k = L.side, u = win(t, 0.12, 1.25, 0.25); o.gz = 0.4; if (t < 0.14) o.sq += 0.05; o.ht = 0.2 * k * u; o.tz = (0.06 + 0.03 * Math.sin(t * 11)) * k * u; o.hn = 0.06 * u; o.eye = t > 0.14 && t < 1.3 ? 2 : 0; o.wag = 0.4 * Math.sin(t * 18) * u; } },      // 쓰다듬는 쪽으로 기댄다
      jolt: { n: 1.2, run(d, L, o, t) { if (t < 0.34) { o.hop += d.r * 0.3 * Math.sin(PI * t / 0.34); o.sq += 0.06; o.arm[0] = o.arm[1] = 'half'; } o.hn = -0.16 * win(t, 0, 1, 0.1); o.eye = 0; } },
      glad: { n: 1.1, run(d, L, o, t) { jump(d, o, t / 0.5, 0.42); jump(d, o, t / 0.5 - 1, 0.3); o.eye = 2; if (t < 0.9) o.arm[0] = o.arm[1] = 'half'; } },
    };
    function hail(d, L, o, u) { const c = R.camera.position, a = Math.atan2(c.x - d.x, c.z - d.z); o.yaw = d.hy + wrap(a - d.hy) * 0.9 * u; o.hn = -0.1 * u; }      // 보는 사람 쪽으로 돌아선다
    function groove(d, L, o, b, u) {      // b 박자
      const s = Math.sin(b * PI), bar = (b / 4 | 0) % 3, a = Math.abs(s);
      if (bar === 0) { o.tz = 0.13 * s * u; o.ht = -0.14 * s * u; o.hop += d.r * 0.09 * a * u; o.arm[s > 0 ? 0 : 1] = 'up'; } else if (bar === 1) { o.hop += d.r * 0.2 * a * u; o.yaw += 0.34 * Math.sin(b * HP) * u; o.sq += (0.04 * a - 0.03) * u; o.arm[0] = o.arm[1] = 'half'; } else { o.spin = 0.16 * Math.sin(b * TAU) * u; o.sq -= 0.03 * u; o.hn = 0.08 * Math.cos(b * TAU) * u; o.arm[0] = o.arm[1] = a > 0.5 ? 'up' : 'half'; }
      o.wag = 0.3 * s * u; o.eye = bar === 1 ? 0 : 2;
    }
    function nap(d, L, o, t, T, dt) {
      const N = L.ln, k = L.side; o.gz = clamp(1 - t, 0, 1) * 0.5;
      if (t < 1.9) { const p = t % 0.95 / 0.95; o.hn = 0.24 * (p < 0.7 ? ease(p / 0.7) : 1 - ease((p - 0.7) / 0.3)); o.eye = p > 0.25 && p < 0.72 ? 1 : 0; return; }
      const w = ease(clamp((t - 1.9) / 0.75, 0, 1)) * ease(clamp((N - 0.9 - t) / 0.5, 0, 1)); o.sq = 1 + 0.024 * Math.sin(t * 1.75); o.tz = 0;
      if (L.lie) { o.tz = -1.24 * k * w; o.hn = 0.14 * w; o.ht = -0.12 * k * w; } else { o.hn = (0.24 + 0.03 * Math.sin(t * 1.75)) * w; o.ht = 0.14 * k * w; o.tz = 0.05 * k * w; }
      if (t > N - 0.9) { o.eye = t > N - 0.7 ? 0 : 1; o.hx = 0.35 * k * win(t, N - 0.65, N, 0.2); return; }
      o.eye = 1; if (w > 0.9 && (L.say -= dt) < 0) { L.say = rnd(1.7, 2.5); const r = d.r * S; use.puff('z', d.cx + 0.6 * r, d.cy + r * (L.lie ? 0.9 : 1.1), d.cz + 0.8, 0.4, 2, 2.6, 2.1); }
    }
    function start(d, k, len) {
      const L = d.lv, A = ACT[k]; if (!A) return false; if (L.a) L.l2 = L.l1, L.l1 = L.a;
      L.a = k; L.at = 0; L.say = 0; L.side = Math.random() < 0.5 ? -1 : 1; L.ln = len || A.n;
      if (k === 'nap') { L.ln = len || rnd(9, 19); L.say = 0.6; L.lie = !NOLIE[d.t.id] && !d.big && !(d.by > 0) && !d.use && Math.random() < 0.7 ? roomy(d, L.side) || roomy(d, L.side = -L.side) : 0; }
      return true;
    }
    function roomy(d, k) {
      const r = d.r * S, c = Math.cos(d.hy), x = d.x + k * c * r * 1.15, z = d.z - k * Math.sin(d.hy) * r * 1.15, Z = P.roomSize; if (Math.abs(x) > Z.RX - r - 1.2) return 0;
      for (const s of sol || (sol = R.solid())) if (x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r) return 0;
      for (const q of R.dolls()) if (q !== d && !(q.by > 0) && (Math.hypot(q.hx - x, q.hz - z) < q.r * S + r * 0.9 || Math.hypot(q.x - x, q.z - z) < q.r * S + r * 0.9)) return 0;
      return 1;
    }
    function choose(d, L) {
      const M = L.menu, full = loud >= Math.max(2, R.dolls().length * 0.18); let sum = 0;
      const ok = (k) => k !== L.l1 && k !== L.l2 && !(full && ACT[k].big);
      for (let i = 0; i < M.length; i += 2) if (ok(M[i])) sum += M[i + 1]; let x = Math.random() * sum;
      for (let i = 0; i < M.length; i += 2) if (ok(M[i]) && (x -= M[i + 1]) <= 0) { start(d, M[i]); return; }
      start(d, 'look');
    }
    function base(d, L, o, T) {
      let w = Math.sin(T * L.wv + L.s1) * 1.9; w = w > 1 ? 1 : w < -1 ? -1 : w; w = w * (1.5 - 0.5 * w * w);
      o.sq = 1 + 0.017 * Math.sin(T * L.br + L.s0); o.tz = 0.03 * L.am * w; o.ht = -0.02 * L.am * w; o.yaw += 0.05 * Math.sin(T * 0.37 * L.tp + L.s2);
      if (L.g.t === 'float' && !(d.by > 0) && !d.big && !d.use && !still) o.hop = d.r * (0.17 + 0.06 * Math.sin(T * 1.6 * L.tp + L.s0));
    }
    function play(d, L, o, dt, T) {      // 하던 짓을 잇는다. 하는 일이 없으면 false
      if (!L.a) return false; L.at += dt * (L.a === 'nap' ? 1 : L.tp);
      if (L.at >= L.ln) { L.l2 = L.l1; L.l1 = L.a; L.a = ''; L.rest = rnd(1.2, 5) * L.slow; return false; }
      ACT[L.a].run(d, L, o, L.at, T, dt); return true;
    }
    function act(d, o, dt, T) {      // room.js 의 animate 가 SCRIPT 대신 부른다
      const L = d.lv; base(d, L, o, T);
      if (L.sc) { SC[L.sc.k](d, L, L.sc, o, dt, T); return; }
      if (L.hi > 0 && (L.hi -= dt) <= 0) start(d, 'greet');
      if (play(d, L, o, dt, T)) return;
      if (L.lt > 0 && L.lp > 1) { const a = wrap(L.ga - d.hy); if (Math.abs(a) > 0.45) o.yaw += clamp(a * 0.5, -0.6, 0.6); }      // 볼 것이 옆에 있으면 몸도 조금 돌린다
      if (L.mu) { L.mt -= dt; if (L.mt > 0 && L.mu.use && L.mu.use.ph === 'use') { groove(d, L, o, T * 2.15, 0.8); o.gz = 0.6; gaze(d, 2, 1, L.mu); return; } L.mu = null; L.rest = rnd(2, 5); }
      if (L.hold > 0) { L.hold -= dt; return; }
      if ((L.rest -= dt) <= 0 && !(L.hi > 0)) choose(d, L);
    }

    let scenes = [], loud = 0, wait = 3, beat = 0, later = [], sol = null;      // sol: 이번 프레임의 가구 자리
    const idle = (d) => !!d.lv && !d.use && d.act === 'wait' && !d.lv.sc && !(d.lv.hi > 0) && !(d.lv.hold > 0) && (!d.lv.a || d.lv.a === 'look' || d.lv.a === 'tilt' || d.lv.a === 'hum') && R.free(d);
    const facing = (d, q) => clamp(wrap(Math.atan2(q.x - d.x, q.z - d.z)), -0.72, 0.72);      // 마주 보되 얼굴이 보이는 만큼만
    function scene(k, a, b, len, more) { const s = Object.assign({ k, a, b, t: 0, len, on: [a], talk: 0, who: 0, mood: 0, next: 0.5, said: -1, done: null }, more); if (b) s.on.push(b); for (const d of s.on) { d.lv.sc = s; d.lv.a = ''; d.lv.hold = 0; d.lv.mu = null; } scenes.push(s); return s; }
    function over(s) { const i = scenes.indexOf(s); if (i >= 0) scenes.splice(i, 1); for (const d of s.on) if (d.lv.sc === s) { d.lv.sc = null; d.lv.rest = rnd(1.5, 4); d.lv.lt = 0; } if (s.done) s.done(s); }
    const SC = {
      chat(d, L, s, o, dt) {
        const q = d === s.a ? s.b : s.a, me = d === s.a ? 0 : 1, lag = me ? 0.35 : 0, t = s.t - lag; o.gz = 1; if (t < 0) return; gaze(d, 5, 0.5, q); o.yaw = facing(d, q) * 0.85;
        if (s.t > s.end) {
          const e = s.t - s.end - me * 0.12; if (e < 0) return;
          if (s.fin === 0) { jump(d, o, e / 0.52, 0.5); jump(d, o, e / 0.52 - 1, 0.6); o.arm[0] = o.arm[1] = e < 1 ? 'up' : 'rest'; o.eye = 2; } else if (s.fin === 1) groove(d, L, o, e * 2.2, win(e, 0, 2.6, 0.25)); else { const k = L.hand ? -1 : 1; if (e < 1.3) o.arm[L.hand] = 'up'; o.ht = 0.15 * k * win(e, 0, 1.4, 0.2); o.eye = e < 1.2 ? 2 : 0; }
          return;
        }
        const e = s.t - s.from, mine = s.who === me;
        if (s.mood === 1) { const u = win(e, 0.05, 1.2, 0.15); o.sq += 0.035 * Math.sin(e * 21) * u; o.tx = -0.09 * u; o.hn = -0.14 * u; o.eye = e > 0.1 && e < 1.1 ? 2 : 0; }      // 깔깔
        else if (mine) { const u = win(e, 0, s.line - 0.15, 0.15); o.sq += 0.028 * Math.sin(e * 13) * u; o.hn = 0.09 * Math.sin(e * 8.5) * u; o.ht = 0.08 * Math.sin(e * 4.3 + 1) * u; o.tx = 0.05 * u; if (u > 0.3) o.arm[e % 0.9 < 0.5 ? L.hand : 1 - L.hand] = 'half'; }
        else if (s.mood === 2 && !still) { const u = clamp(e / 0.35, 0, 1); o.hop += d.r * 0.26 * Math.sin(PI * u); o.hn = -0.14 * win(e, 0, 0.9, 0.08); }      // 깜짝
        else if (s.nod) o.hn = 0.17 * Math.max(0, Math.sin((e - 0.3) * 8)) * win(e, 0.3, 1.1, 0.1); else o.ht = 0.24 * L.side * win(e, 0.15, 1.15, 0.2);
      },
      boo(d, L, s, o) {
        const t = s.t, q = d === s.a ? s.b : s.a; gaze(d, 5, 0.4, d === s.a || t > 0.45 ? q : 'cam');
        if (d === s.a) { o.yaw = facing(d, q); if (t < 0.4) o.sq -= 0.08 * ease(t / 0.4); else { jump(d, o, 0.2 + (t - 0.4) / 0.6, 0.55); if (t < 1.1) o.arm[0] = o.arm[1] = 'up'; if (t > 1) { o.sq += 0.03 * Math.sin(t * 21); o.eye = 2; } } }
        else if (t > 0.45) { o.yaw = facing(d, q) * clamp((t - 0.45) / 0.25, 0, 1); if (t < 0.9) { o.hop += d.r * 0.5 * Math.sin(PI * (t - 0.45) / 0.45); o.sq += 0.06; o.arm[0] = o.arm[1] = 'up'; } o.hn = -0.15 * win(t, 0.45, 1.3, 0.1); if (t > 1.15) { o.eye = 2; o.sq += 0.03 * Math.sin(t * 20); } }
      },
      joy(d, L, s, o) { const q = d === s.a ? s.b : s.a, t = s.t - (d === s.a ? 0 : 0.08); gaze(d, 5, 0.5, q); o.yaw = facing(d, q) * 0.8; if (t > 0) { const i = t / 0.5 | 0; if (i < 3) jump(d, o, t / 0.5 - i, 0.5 + 0.1 * i); o.arm[0] = o.arm[1] = t < 1.5 ? 'up' : 'rest'; o.eye = 2; } },
      show(d, L, s, o, dt, T) {
        if (d === s.a) { const t = s.t - 0.3; o.gz = 0; if (t > 0 && s.t < s.len - 1.4) groove(d, L, o, t * 2.3, win(t, 0, s.len - 1.7, 0.3)); else if (s.t > s.len - 1.4) { hail(d, L, o, 1); const e = s.t - s.len + 1.4; o.tx = 0.24 * win(e, 0.05, 0.95, 0.25); o.hn = 0.2 * win(e, 0.05, 0.95, 0.25); o.eye = 2; } return; }
        gaze(d, 5, 0.5, s.a); o.yaw = facing(d, s.a) * 0.75; const e = s.t - s.len + 1.5 - L.love * 0.3; if (e > 0) { o.arm[0] = o.arm[1] = Math.sin(e * 24) > 0 ? 'half' : 'grip'; jump(d, o, e / 0.5, 0.3 + 0.2 * L.love); o.eye = 2; } else { o.ht = 0.1 * Math.sin(T * 6.6) * L.love; o.tz = 0.05 * Math.sin(T * 6.6); }
      },
    };
    function lines(s) {      // 말 차례를 넘긴다
      if (s.t >= s.end || s.t < s.next) return; s.from = s.t; s.who = s.talk % 2 ^ s.first; s.talk++; s.line = rnd(1.1, 1.7); s.next = s.t + s.line + rnd(0.1, 0.35); s.nod = Math.random() < 0.6;
      const k = Math.random(); s.mood = s.talk < 2 || k < 0.55 ? 0 : k < 0.82 ? 1 : 2; if (s.talk > s.turns) { s.end = s.t + 0.2; s.len = s.end + [1.3, 2.7, 1.5][s.fin]; s.mood = 0; s.line = 0.2; return; }
      bubble(s.who ? s.b : s.a, s.mood === 1 ? 'heart' : s.mood === 2 ? 'bang' : 'talk');
    }
    const chat = (a, b, done) => scene('chat', a, b, 99, { end: 99, from: 0, line: 0.4, turns: 3 + (Math.random() * 3 | 0), fin: still ? 2 : Math.random() * 3 | 0, first: Math.random() * 2 | 0, nod: true, done });

    function clear(d, x, z, near) { const Z = P.roomSize, r = d.r * S; if (Math.abs(x) > Z.RX - r - 2 || z > Z.ZF - r - 1 || z < Z.Z0 + r + 2) return false; for (const q of R.dolls()) { if (q === d) continue; const g = (q.r + d.r) * S * (q === near ? 0.95 : 1.02); if (!(q.by > 0) && Math.hypot(q.hx - x, q.hz - z) < g) return false; const u = q.use; if (u && (u.floor && Math.hypot(u.x - x, u.z - z) < g || u.door && !u.floor && Math.hypot(u.door[0] - x, u.door[1] - z) < g)) return false; } for (const s of sol || (sol = R.solid())) if (x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r) return false; return true; }
    function spot(d, lo, hi, n, shun) { const no = shun ? Math.atan2(shun.z - d.z, shun.x - d.x) : 0; for (let i = 0; i < n; i++) { const a = shun ? no + PI + rnd(-1.5, 1.5) : Math.random() * TAU, l = rnd(lo, hi), x = d.x + Math.cos(a) * l, z = d.z + Math.sin(a) * l * 0.8; if (clear(d, x, z)) return [x, z]; } return null; }
    const walk = (d, x, z, more) => { const u = use.trek(d, x, z, more); if (u) { d.lv.a = ''; d.lv.sc = null; d.lv.mu = null; } return u; };
    function beside(a, b) {      // b 의 옆자리. 앞뒤로 겹쳐 보이지 않게 좌우로 선다
      const g = (a.r + b.r) * S + 2, d0 = a.x < b.x ? PI : 0; for (const t of [0, 0.35, -0.3, PI, PI - 0.35, PI + 0.3]) { const q = d0 + t, x = b.x + Math.cos(q) * g, z = b.z + Math.sin(q) * g; if (clear(a, x, z, b)) return [x, z]; } return null;
    }
    function there(d, u, o, dt, T) {
      const L = d.lv; base(d, L, o, T); if (L.sc) { SC[L.sc.k](d, L, L.sc, o, dt, T); u.t = 0; return; }
      if (play(d, L, o, dt, T)) { u.t = 0; return; }
      if (!u.met) {
        u.met = 1; u.t = 0; const b = u.pal, home = () => { u.len = 0; };
        if (u.plan === 'meet' && b && idle2(b)) chat(d, b, home);
        else if (u.plan === 'boo' && b && idle2(b)) { bubble(d, 'bang', 3); scene('boo', d, b, 2.1, { done: () => { if (Math.random() < 0.7 && chase(d, b)) return; u.len = 0; } }); }
        else if (u.plan === 'flee') { start(d, 'wiggle', 3.5); u.len = 4; }
        else if (u.plan === 'catch' && b && b.use && b.use.plan === 'flee' && b.use.ph === 'use' && !b.lv.sc) { const v = b.use; scene('joy', d, b, 1.9, { done: () => { u.len = 0; v.len = 0; } }); }
        else if (u.plan === 'pair' && b && b.use && b.use.plan === 'pair' && b.use.ph === 'use' && !b.lv.sc && !b.lv.a) { const v = b.use; chat(d, b, () => { u.len = 0; v.len = 0; }); }
        else { start(d, u.plan === 'pair' ? 'look' : ['look', 'hops', 'hum', 'dance', 'wave'][Math.random() * 5 | 0]); u.len = 0.3; if (u.plan === 'pair') u.len = 5; }
      }
    }
    const idle2 = (b) => !b.use && b.act === 'wait' && !b.lv.sc && b.lv.a !== 'nap' && R.free(b);      // 찾아온 친구를 맞을 수 있는지
    function chase(a, b) {
      const f = spot(a, 12, 26, 30, b); if (!f || !walk(a, f[0], f[1], { plan: 'flee', run: 1, pal: b })) return false;
      b.lv.hold = 3; gaze(b, 4, 1, a); later.push({ t: 0.55, d: b, go() { if (!idle2(b)) return; b.lv.hold = 0; const g = beside(b, { x: f[0], z: f[1], r: a.r }); if (g) walk(b, g[0], g[1], { plan: 'catch', run: 1, pal: a }); } }); return true;
    }
    const any = (ok) => { const D = R.dolls(); for (let i = 0; i < 9; i++) { const d = D[Math.random() * D.length | 0]; if (d && idle(d) && (!ok || ok(d))) return d; } return null; };
    const onFloor = (d) => !(d.by > 0) && !d.big;
    function nearest(a, far, ok) { let b = null, m = far; for (const q of R.dolls()) { if (q === a || Math.abs(q.by - a.by) > 0.5 || !idle(q) || ok && !ok(q)) continue; const l = Math.hypot(q.x - a.x, q.z - a.z) * (0.75 + 0.5 * Math.random()); if (l < m) { m = l; b = q; } } return b; }
    function direct() {      // 다음에 벌어질 일을 고른다. 한 번에 몇 가지만
      const n = R.dolls().length; let walkers = 0; for (const d of R.dolls()) if (d.use && (d.use.act === 'live' || d.use.ph === 'walk' || d.use.ph === 'home')) walkers++;
      const legs = !still && walkers < 1 + n / 12, k = Math.random(), a = any(); if (!a || scenes.length > 1 + n / 9 || still && k < 0.6) return;
      if (!still && k < 0.3 && legs && onFloor(a) && a.r < 4.9) {
        const b = nearest(a, 34, onFloor), g = b && Math.hypot(b.x - a.x, b.z - a.z) > (a.r + b.r) * S + 4 && beside(a, b);
        if (g) { const boo = a.t.trait === 'prank' || a.t.trait === 'active' && Math.random() < 0.35; if (walk(a, g[0], g[1], { plan: boo ? 'boo' : 'meet', pal: b, soft: boo })) { b.lv.hold = 9; if (!boo) gaze(b, 3, 2.5, a); return; } }
      }
      if (k < 0.48 && legs && onFloor(a) && a.r < 4.9) {
        const f = spot(a, 8, 26, 30), b = Math.random() < 0.45 && nearest(a, 16, onFloor); if (!f || !walk(a, f[0], f[1], { plan: b ? 'pair' : 'roam', pal: b || null })) return;
        if (b) { b.lv.hold = 3; gaze(b, 4, 1.2, a); later.push({ t: 0.9, d: b, go() { if (!idle2(b)) return; b.lv.hold = 0; const g = beside(b, { x: f[0], z: f[1], r: a.r }); if (g) walk(b, g[0], g[1], { plan: 'pair', pal: a }); } }); } return;
      }
      if (k < 0.62 && !still && !a.big) { const m = []; for (const q of R.dolls()) if (q !== a && m.length < 4 && Math.abs(q.by - a.by) < 0.5 && idle(q) && Math.hypot(q.x - a.x, q.z - a.z) < 15) m.push(q); if (m.length) { const s = scene('show', a, null, rnd(5, 7.5)); for (const q of m) { s.on.push(q); q.lv.sc = s; q.lv.a = ''; } return; } }
      const b = nearest(a, 14.5); if (b) chat(a, b);
    }
    function step(dt) {
      sol = null; loud = 0; for (const d of R.dolls()) if (d.lv && d.lv.a && ACT[d.lv.a].big) loud++;
      for (let i = scenes.length - 1; i >= 0; i--) { const s = scenes[i]; if (!s) continue; s.t += dt; if (s.k === 'chat') lines(s); if (s.t > s.len || s.on.some((d) => d.act === 'touch')) over(s); }
      for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].go();
      if ((beat -= dt) <= 0) {      // 지나가는 친구를 눈으로 좇고, 음악이 나면 들썩인다
        beat = 0.45; const D = R.dolls(); for (const w of D) {
          const u = w.use; if (!u) continue; const go = u.ph === 'walk' || u.ph === 'home' || u.ph === 'up', tune = !still && u.ph === 'use' && (u.act === 'play' || u.act === 'dance'); if (!go && !tune) continue;
          for (let i = 0; i < 3; i++) { const d = D[Math.random() * D.length | 0]; if (d === w || !d.lv) continue; const l = Math.hypot(d.x - w.x, d.z - w.z); if (go && l < 15) gaze(d, 1, rnd(0.8, 1.8), w); else if (tune && l < 18 && d.lv.love > 0.35 && !d.lv.mu && idle(d) && Math.random() < 0.25) { d.lv.mu = w; d.lv.mt = rnd(6, 14); } }
        }
      }
      if ((wait -= dt) <= 0) { wait = rnd(1.4, 3.4) * (R.dolls().length > 12 ? 0.7 : 1.2); direct(); }
    }
    function begin(stay) { scenes = []; later = []; wait = rnd(2.5, 4); beat = 0; if (!stay) hello(); }
    function hello() {
      if (still) return; const x0 = R.camera.position.x; for (const d of R.dolls()) { const L = d.lv; if (!L || L.sc) continue; const t = 0.7 + Math.hypot(d.x - x0, (d.z - 20) * 0.6) * 0.035 + Math.random() * 0.5; if (Math.random() < 0.12) { gaze(d, 3, 3, 'cam'); continue; } if (d.use) L.wave = t; else { L.a = ''; L.hi = t; L.rest = rnd(2, 6); } }
      wait = Math.max(wait, 4.5);
    }

    function touch(d, can) {
      const L = d.lv; if (L.sc) over(L.sc); L.mu = null; L.hi = L.wave = 0; L.hold = 0; L.joy = 1.5; L.v[7] += rnd(-9, 9); L.v[8] += 14;
      if (L.a === 'nap' && !can) start(d, 'jolt'); else if (!can && !d.use) start(d, 'pet'); else L.a = '';
      let n = 0; for (const q of R.dolls()) { if (q === d || !q.lv) continue; const l = Math.hypot(q.x - d.x, q.z - d.z); if (l > 17) continue; q.lv.wd = d; q.lv.wt = 0.1 + l * 0.022 + Math.random() * 0.2; q.lv.wl = rnd(1.6, 2.8); if (!still && n < 2 && l < 12 && idle(q) && Math.random() < 0.4) { n++; later.push({ t: rnd(0.7, 1.3), d: q, go() { if (idle(q)) start(q, 'glad'); } }); } }
    }
    function point(x, z) { for (const d of R.dolls()) if (d.lv && Math.hypot(d.x - x, d.z - z) < 24) gaze(d, 2, rnd(1, 1.8), null, x, d.by + 2, z); }      // 손가락을 눈으로 좇는다

    const DIM = { sleep: 0, doze: 0, tea: 0.3, read: 0.25, play: 0.45, game: 0.35, look: 0.2, swing: 0.6, ride: 0.55, live: 1 }, WAVES = { sit: 1, cheer: 1, dance: 1, swing: 1, ride: 1, warm: 1, splash: 1, live: 1 };
    const W = [19, 13, 13, 9.5, 10, 12, 12, 12.5, 12.5, 12.5, 11], Z = [0.42, 0.62, 0.62, 0.84, 0.72, 0.58, 0.58, 0.26, 0.3, 0.26, 0.3];
    const TO = new Float64Array(11), HD = new Float64Array(3);      // 숫자를 함수에 하나씩 넘기면 프레임마다 쓰레기가 쌓여서 표로 넘긴다: TO 는 용수철이 갈 곳, HD 는 고개
    function spring(L, a, b, dt) {
      const q = L.q, v = L.v; let n = Math.ceil(dt / 0.0175); const h = dt / n;
      while (n-- > 0) for (let i = a; i < b; i++) { const w = W[i]; v[i] += ((TO[i] - q[i]) * w - 2 * Z[i] * v[i]) * w * h; if (i === 3) { if (v[3] > 8) v[3] = 8; else if (v[3] < -8) v[3] = -8; } q[i] += v[i] * h; }
    }
    function aim(d, o, calm) {      // 고개
      const L = d.lv, u = d.use; if (calm) { o.hx = o.hn = o.ht = 0; }
      else {
        const k = o.gz * (u ? u.ph !== 'use' ? 0.5 : DIM[u.act] === undefined ? 0.8 : DIM[u.act] : d.act === 'touch' ? 0.3 : 1), lim = L.mv > 0 ? 0.45 : 0.68, a = wrap((L.lk ? L.ga : d.hy + L.ga) - o.yaw);
        o.hx = clamp(o.hx + (Math.abs(a) > 2.3 ? 0 : clamp(a * 0.85, -lim, lim)) * k, -0.78, 0.78); if (L.mv <= 0) { const t = wrap(o.yaw - d.hy); o.hx = clamp(o.hx, -0.9 - Math.min(t, 0), 0.9 - Math.max(t, 0)); }      // 얼굴이 늘 보이게, 놓인 방향에서 너무 돌아가지 않는다
        o.hn = clamp(o.hn + L.gn * k, -0.34, 0.4); o.ht = clamp(o.ht - 0.12 * o.hx * k, -0.34, 0.34);
      }
    }
    function body(d, o, dt, T, calm) {
      const L = d.lv, q = L.q, v = L.v, r = d.r, u = d.use;
      look(d, L, dt);
      if (L.wave > 0 && (L.wave -= dt) <= 0) { L.wave = 0; if (u && WAVES[u.act] && u.ph === 'use') { L.joy = 1.9; L.cheer = 1.9; gaze(d, 4, 2.4, 'cam'); } }
      if (L.cheer > 0) { L.cheer -= dt; if (u && WAVES[u.act] && d.act !== 'touch') o.arm[L.hand] = 'up'; }
      aim(d, o, calm);
      if (o.hop >= d.hop) { d.hop += (o.hop - d.hop) * (1 - Math.exp(-dt * 48)); L.fall = 0; } else { L.fall += 95 * r * dt; d.hop = Math.max(o.hop, d.hop - L.fall * dt); if (d.hop === o.hop && L.fall > 0) { if (o.hop < r * 0.02 && L.up > r * 0.1) v[0] -= 0.75; L.fall = 0; } }
      L.up = d.hop;
      if (L.mv > 0) { L.mv -= dt; o.tz -= clamp(v[3] * 0.035, -0.13, 0.13); } else if (!(d.hop > r * 0.03) && !calm && !u) { const k = Math.min(1, Math.abs(v[3]) * 0.55); if (k > 0.12) { o.tz += 0.06 * k * Math.sin(T * 17); o.hop = d.hop = Math.max(d.hop, r * 0.05 * k * Math.abs(Math.sin(T * 17))); } }      // 제자리에서 돌 때는 발을 구른다
      const turn = wrap(o.yaw - d.yaw), sq = clamp(o.sq, 0.87, 1.13), tx = clamp(o.tx, -0.5, 0.5); q[3] = d.yaw; q[0] = d.sq; q[1] = d.tx; q[2] = d.tz;
      TO[0] = sq; TO[1] = tx; TO[2] = o.tz; TO[3] = d.yaw + turn; TO[4] = o.hx; TO[5] = o.hn; TO[6] = o.ht; spring(L, 0, 7, dt);
      d.sq = clamp(q[0], 0.86, 1.15); d.tx = q[1]; d.tz = q[2]; d.yaw = q[3];
      const rz = d.tz + o.rz, tip = Math.abs(rz), M = d.mesh, w = 1 / Math.sqrt(d.sq), T0 = L.sole || (L.sole = sole(d)), pin = o.flip ? 0 : clamp(1.5 - tip * 1.6, 0.12, 1);      // 발을 딛고 기운다. 누울 때는 제자리에서
      d.root.position.set(d.x, d.by, d.z); d.root.rotation.set(0, d.yaw + o.spin, 0);
      M.position.set(-r * Math.sin(rz) * pin * d.sq, d.r * d.sq + d.hop + (o.flip ? 0 : r * d.sq * (pick(T0, 0, 13, (rz + 1.5) * 4) + pick(T0, 13, 9, (d.tx + 0.6) / 0.15))), r * Math.sin(d.tx) * pin * 0.8);
      M.scale.set(w * d.k, d.sq * d.k, w * d.k); M.rotation.set(d.tx + o.flip, 0, rz);
    }
    function lag(d, o, dt, calm, lying) {      // 늘어진 곳: 몸이 움직인 만큼 한 박자 늦게 따라온다
      const L = d.lv, q = L.q, v = L.v, r = d.t.r;
      const k = 1 / (dt * S * d.k), c = Math.cos(d.yaw), s = Math.sin(d.yaw); let vx = (d.cx - L.px) * k, vy = (d.cy - L.py) * k, vz = (d.cz - L.pz) * k; if (Math.abs(vx) + Math.abs(vz) + Math.abs(vy) > 90 || calm || lying) vx = vy = vz = 0;
      const G = 0.036, m = 0.17 * r, x = clamp(-((vx * c - vz * s) - (v[2] + v[6]) * r) * G, -m, m), y = clamp(-vy * G * 0.55, -m, m) * 0.8, z = clamp(-((vx * s + vz * c) + (v[1] + v[5]) * r) * G, -m, m), t = clamp(-(v[3] + v[4] * 0.5) * 0.05, -0.4, 0.4) + (calm ? 0 : o.wag);
      if (!calm && !lying && (L.tw -= dt) <= 0) { L.tw = rnd(2.5, 9); v[7] += rnd(-3, 3) * r * 0.5; v[8] += rnd(1, 2.6) * r * 0.5; }      // 귀가 쫑긋
      TO[7] = x; TO[8] = y; TO[9] = z; TO[10] = t; spring(L, 7, 11, dt);
      for (let i = 7; i < 10; i++) if (q[i] > m) q[i] = m; else if (q[i] < -m) q[i] = -m;
    }
    function tail(d, o, dt, T, calm) {
      const L = d.lv, q = L.q, v = L.v, r = d.t.r, lying = d.lying > 0.05 || L.a === 'nap' && L.lie && Math.abs(d.tz) > 0.5;
      if (L.pt >= 0 && dt > 0) lag(d, o, dt, calm, lying);
      if (calm && dt > 0) { TO[4] = TO[5] = TO[6] = 0; spring(L, 4, 7, dt); }      // 꾸미는 동안 고개는 앞을 본다
      L.px = d.cx; L.py = d.cy; L.pz = d.cz; L.pt = 1;
      if (L.joy > 0) L.joy -= dt;
      if (L.bl > 0) L.bl -= dt; else if ((L.bk -= dt) <= 0) { L.bl = 0.12; L.bk = Math.random() < 0.18 ? 0.25 : rnd(1.8, 6.5); }
      d.blink = calm ? 0 : L.bl;
      if (d.act === 'touch') use.shut(d, d.at > 0.3 ? 2 : 0); else if (!d.use) use.shut(d, calm ? 0 : o.eye > 0 ? o.eye : L.joy > 0 && L.joy < 1.3 ? 2 : 0); else if (L.joy > 0 && L.joy < 1.3 && !d.lidOn && !d.lying) use.shut(d, 2);
      const hx = lying ? q[4] * 0.3 : q[4], hn = q[5], ht = q[6], up = clamp(q[8] * 1.1 / r, -0.2, 0.3), sw = L.mv > 0 ? L.sw : 0; L.ar += (sw - L.ar) * (1 - Math.exp(-dt * 16)); HD[0] = hx; HD[1] = hn; HD[2] = ht;
      for (let i = 0; i < 2; i++) { const a = d.arms[i], m = a.m; m.rotation.x = a.k * L.ar * 0.8; m.rotation.z += -a.k * up * (a.lift < 0 ? -1 : 1); if (L.seat >= 0) turned(L, m, a.c[1] * r); }
      if (L.seat < 0) return;
      for (let i = 0; i < d.ears.length; i++) { const e = d.ears[i], p = e.piv; p.position.copy(e.p0); p.rotation.x = -q[9] / r * 0.5; turned(L, p, e.p0.y); }
      let k = L.seat * 2 * EL; const gx = clamp(wrap((L.lk ? L.ga : d.yaw + L.ga) - d.yaw) - q[4], -0.5, 0.5) * 0.11 * (calm ? 0 : 1);
      data[k] = hx; data[k + 1] = hn; data[k + 2] = ht; data[k + 3] = L.neck; data[k + 4] = q[7]; data[k + 5] = q[8]; data[k + 6] = q[9]; data[k + 7] = L.band; data[k + 8] = q[10]; data[k + 9] = gx; data[k + 10] = calm ? 0 : clamp(-L.gn * 0.12, -0.03, 0.03);
      if (d.ears.length) { k += EL; data[k + 4] = q[7] * 1.5; data[k + 5] = q[8]; data[k + 6] = q[9] * 1.5; }
      fresh = true;
    }
    let fresh = false;
    function turned(L, m, y) {
      const u = clamp((y - L.neck) / L.band, 0, 1), w = u * u * (3 - 2 * u); if (w < 0.02) return;
      const p = L.neck + L.band * 0.5; q0.setFromEuler(e0.set(HD[1] * w, HD[0] * w, HD[2] * w)); v0.copy(m.position); v0.y -= p; v0.applyQuaternion(q0); v0.y += p; m.position.copy(v0); m.quaternion.premultiply(q0);
    }
    const flush = () => { if (fresh) { buf.needsUpdate = true; fresh = false; } };
    const reset = (d) => { const L = d.lv; if (!L) return; L.sc = null; L.a = ''; L.hi = L.wave = L.hold = L.joy = L.cheer = 0; L.mu = null; L.wd = null; L.lie = 0; };
    return P.roomLiveNow = { dress, wear: (d, g) => d.lv && d.lv.seat >= 0 ? wear(d, g) : g, begin, hello, step, act, gait, body, tail, flush, touch, point, there, idle, reset, clear() { scenes = []; later = []; for (const d of R.dolls()) reset(d); },
      cheese() { for (const d of R.dolls()) if (d.lv && d.blink > 0) { d.blink = d.lv.bl = 0; if (d.lidOn === 1 && !d.use) use.shut(d, 0); } },      // 사진: 깜빡이던 눈을 뜬다
      start, chat, scene, walk, beside, chase, gaze, direct, set auto(v) { wait = v ? 1 : 1e9; }, get scenes() { return scenes; }, ACT };
  };
})();

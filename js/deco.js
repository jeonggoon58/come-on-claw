'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.room', MAX = 40, MAXF = 60, HP = Math.PI / 2, RS = P.roomSize, Z0 = RS.Z0, xw = () => RS.RX - 1.6;
  if (!P || !P.FURNI || !P.furni) return;
  const F = P.furni, ALL = /[?&]all=1/.test(location.search), TYPES = P.TYPES;
  const S = () => P.roomScale || 1, typeOf = (k) => { const id = P.look(k).id; return TYPES.find((t) => t.id === id); }, clamp = (v, a, b) => Math.min(Math.max(v, a), b), num = (v) => typeof v === 'number' && isFinite(v);
  const BIG = P.roomBig = 1.9, BIGN = 3, kOf = (o) => o.big ? BIG : 1, best = (t) => ALL || !!(P.admin && P.admin.on) || P.have(t) >= 10;
  P.EN = Object.assign(P.EN || {}, { '크게': 'Bigger', '작게': 'Smaller', '단짝만 크게 배치 가능': 'Besties only', '큰 인형은 방마다 3개': 'Max 3 big dolls per room', '같은 인형은 1개만 크게': 'One big doll per kind', '바닥 자리 부족': 'No floor space', '단짝 {name}': 'Bestie {name}' });
  const HOME = [[-6, 12], [6, 12], [0, 5], [-12, 5], [12, 5], [-5.5, -3], [5.5, -3], [0, 20], [12, 18], [-12, 19], [16, -2], [-13, -5]];
  const ROOMS = P.ROOMS, N = ROOMS.length, PER = P.PER || 20;
  const opened = () => ALL || P.admin && P.admin.on ? N : clamp(Math.floor((P.me ? P.me.cleared() : 0) / PER) + 1, 1, N);
  const kits = ROOMS.map((m) => { const n = {}; for (const q of m.start) n[q[0]] = (n[q[0]] || 0) + 1; return n; });
  const kit = (f) => { let n = 0; for (let i = 0; i < opened(); i++) n += kits[i][f.id] || 0; return n; };
  const OLDKIT = ['win2', 'rugsnow', 'snowlamp', 'snowman', 'win3', 'rugfish', 'castle', 'ball', 'win4', 'rugcookie', 'cotton', 'heart', 'win5', 'ruggal', 'planet', 'starcush'];

  const norm = (k) => { const o = P.look(k); return o.id + (o.odd ? '*' : ''); };      // 'bunny-3' 같은 옛 열쇠도 읽는다
  const own = (f) => kit(f) + (P.me ? P.me.owns(f.id) : 0) + (ALL ? 1 : 0);
  function row(o) {
    if (!o || !Array.isArray(o.d)) return null;
    const rows = (L, ok) => (Array.isArray(L) ? L : []).filter((q) => Array.isArray(q) && typeof q[0] === 'string' && ok(q[0]) && q.slice(1, 5).length === 4 && q.slice(1, 5).every(num));
    return { d: rows(o.d, (k) => typeOf(k)).map((q) => [norm(q[0])].concat(q.slice(1, 5), q[5] === 1 ? [1] : [])), f: Array.isArray(o.f) ? rows(o.f, (k) => F.def(k) && F.def(k).kind !== 'paper') : null, wall: o.wall, floor: o.floor, night: !!o.night };
  }
  const db = { on: false, at: 0, r: ROOMS.map(() => null), s: [], o: 1, m: 0 };      // o: 열렸다고 알린 방의 수, m: 방이 바뀌어 보관함으로 옮겨진 것이 있다고 알려야 한다
  function fit(w) {
    const X = ROOMS[0].size.RX, far = (L) => L.filter((q) => Math.abs(q[1]) > X).length >= 3;
    if (!w) return w;
    const f = far(w.f || []); if (!f && !far(w.d)) return w;
    db.m = 1; return Object.assign(w, { f: f ? null : w.f, d: w.d.map((q) => f || !q[2] ? [q[0], +(q[1] / 2).toFixed(2), 0, q[3], q[4]].concat(q.slice(5)) : q) });
  }
  function lighten(raw) {
    const left = {}, max = (k) => kits.reduce((n, m) => n + (m[k] || 0), 0) + (P.me ? P.me.owns(k) : 0); let cut = 0;
    for (const r of db.r) if (r && r.f) r.f = r.f.filter((q) => { if (left[q[0]] === undefined) left[q[0]] = max(q[0]); if (left[q[0]]-- > 0) return true; cut++; return false; });
    if (cut) { db.m = db.m === 1 ? 1 : 2; try { localStorage.setItem(KEY + '4', raw); } catch (e) { /* 저장을 못 쓰는 환경 */ } }
  }
  (function load() {
    if (ALL) return;
    try {
      const raw = localStorage.getItem(KEY), o = JSON.parse(raw);
      if (!o) return;
      if ((o.v === 4 || o.v === 5) && Array.isArray(o.r)) { for (let i = 0; i < N; i++) db.r[i] = row(o.r[i]); db.at = clamp(Math.floor(num(o.at) ? o.at : 0), 0, opened() - 1); db.o = clamp(Math.floor(num(o.o) ? o.o : 1), 1, N); db.m = o.m === 2 ? 2 : o.m ? 1 : 0; db.on = true; }
      else if (o.v === 3 && Array.isArray(o.r)) { db.r[0] = fit(row(o.r[0])); db.on = true; if (o.r.slice(1).some((r) => r && (r.d && r.d.length || r.f))) db.m = 1; if (P.me) for (const k of OLDKIT) P.me.ownAdd(k); }      // 테마 방 넷은 없어졌다. 거기 놓았던 인형과 산 가구는 보관함으로 돌아온다
      else { const w = row(o); if (!w) return; if (o.v !== 2) w.f = null; db.r[0] = w; db.on = true; }
      db.s = Array.from(new Set((Array.isArray(o.s) ? o.s : []).filter((k) => typeof k === 'string').map((k) => P.look(k).id)));
      if (o.v !== 5) lighten(raw);
      if (o.v === 3 || o.v === 4) write();
    } catch (e) { /* 처음 모습으로 */ }
  })();
  function write() { if (ALL) return; db.on = true; try { localStorage.setItem(KEY, JSON.stringify({ v: 5, at: db.at, r: db.r, s: db.s, o: db.o, m: db.m })); } catch (x) { /* 저장을 못 쓰는 환경 */ } }
  function dollsOwned() {
    if (!ALL) return P.adopt ? P.adopt.all() : {};
    const out = {}; for (const t of TYPES) { const L = P.me ? P.me.looks(t.id, Math.max(P.have(t), 1)) : { [t.id]: 1 }; for (const k of Object.keys(L).sort()) out[norm(k)] = (out[norm(k)] || 0) + L[k]; }
    return out;
  }
  const away = (k, doll) => { let n = 0; for (let i = 0; i < opened(); i++) if (i !== db.at) for (const q of doll ? db.r[i] ? db.r[i].d : [] : db.r[i] && db.r[i].f || (i < opened() ? ROOMS[i].start : [])) if (q[0] === k) n++; return n; };

  let pieces = [], mates = () => [], sceneNow = null, dirty = () => {}, wall = ROOMS[0].wall, floor = ROOMS[0].floor, night = false;
  const isP = (o) => !!o.f, Y = (o) => o.by === undefined ? o.y : o.by, kind = (o) => isP(o) ? o.f.kind : 'doll', flat = (o) => kind(o) === 'rug' || kind(o) === 'hang' || kind(o) === 'fix';
  const keyOf = (o) => isP(o) ? o.id : o.spot ? o.spot.key : o.key;
  const all = () => pieces.concat(mates());
  function show(o) { if (isP(o)) { o.obj.position.set(o.x, o.y + (o.up || 0) + (o.f.kind === 'rug' ? 0.02 + 0.03 * pieces.filter((p) => p.f.kind === 'rug').indexOf(o) : 0), o.z); o.obj.rotation.set(0, o.a, 0); } }
  function put(o, x, y, z) { if (o.by !== undefined) { o.x = o.hx = x; o.z = o.hz = z; o.by = y; } else { o.x = x; o.y = y; o.z = z; } show(o); }
  const angle = (o) => isP(o) ? o.a : o.hy;
  function turn(o, by) { if (isP(o)) { o.a = (o.a + by) % (HP * 4); show(o); } else o.hy = (o.hy + by) % (HP * 4); }
  const rad = (o) => isP(o) ? Math.max(o.m.w, o.m.d) / 2 * 0.92 : typeOf(keyOf(o)).r * S() * 0.84 * kOf(o);
  const tall = (o) => isP(o) ? o.m.h : typeOf(keyOf(o)).r * S() * 2.1 * kOf(o);
  const wide = (o) => Math.round(o.a / HP) % 2 ? [o.m.d / 2, o.m.w / 2] : [o.m.w / 2, o.m.d / 2];

  function tops(skip) {
    const out = [];
    for (const p of pieces) if (p.m.tops && p !== skip) for (const t of p.m.tops) {
      const c = Math.round(Math.cos(p.a)), s = Math.round(Math.sin(p.a)), at = (x, z) => [p.x + x * c + z * s, p.z - x * s + z * c], a = at(t.b[0], t.b[2]), b = at(t.b[1], t.b[3]);
      out.push({ p, i: p.m.tops.indexOf(t), y: p.y + t.y, q: [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])] });
    }
    return out;
  }
  const under = (o, L, dy, e = 0.4) => (L || tops(o)).find((s) => Math.abs(s.y - Y(o)) < (dy || 0.12) && o.x > s.q[0] - e && o.x < s.q[1] + e && o.z > s.q[2] - e && o.z < s.q[3] + e);
  function kids(p) { if (!isP(p) || !p.m.tops) return []; const L = tops().filter((s) => s.p === p); return all().filter((o) => o !== p && !flat(o) && kind(o) !== 'floor' && Y(o) > 0 && under(o, L)); }

  function foot(o, x, z) { if (kind(o) === 'floor') { const h = wide(o); return { q: [x - h[0], x + h[0], z - h[1], z + h[1]] }; } return { x, z, r: rad(o) }; }
  function hit(a, b) {
    if (a.q && b.q) return a.q[0] < b.q[1] - 0.3 && b.q[0] < a.q[1] - 0.3 && a.q[2] < b.q[3] - 0.3 && b.q[2] < a.q[3] - 0.3;
    if (a.q || b.q) { const q = a.q || b.q, c = a.q ? b : a; return Math.hypot(c.x - clamp(c.x, q[0], q[1]), c.z - clamp(c.z, q[2], q[3])) < c.r - 0.2; }
    return Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r - 0.25;
  }
  function settle(o, x, y, z, s, skip) {          // s: 올려놓을 면(없으면 바닥). 돌려주는 ok 가 false 면 놓을 수 없다
    const k = kind(o), res = (x, y, z, ok) => ({ x, y, z, ok });
    if (k === 'fix') return res(0, RS.H - 4, Z0, true);
    if (k === 'hang') {
      const w = o.m.w / 2, lo = 2.4 - o.m.low, hi = RS.H - 4.5 - o.m.h, XW = xw(), L = pieces.filter((p) => p !== o && p.f.kind === 'hang').map((p) => [p.x - p.m.w / 2, p.x + p.m.w / 2, p.y + p.m.low, p.y + p.m.h]);
      const fix = (x, y) => [clamp(x, -XW + w, XW - w), clamp(y, lo, Math.max(lo, hi))], free = (p) => !L.some((q) => p[0] - w < q[1] - 0.3 && p[0] + w > q[0] + 0.3 && p[1] + o.m.low < q[3] - 0.3 && p[1] + o.m.h > q[2] + 0.3);
      let p = fix(x, y);
      if (free(p)) return res(p[0], p[1], Z0, true);
      for (let d = 1; d <= 26; d += 1) for (let i = 0; i < 24; i++) { p = fix(x + Math.cos(i / 24 * HP * 4) * d, y + Math.sin(i / 24 * HP * 4) * d); if (free(p)) return res(p[0], p[1], Z0, true); }
      p = fix(x, y); return res(p[0], p[1], Z0, false);
    }
    const f0 = foot(o, 0, 0), hx = k === 'rug' ? wide(o)[0] * 0.8 : f0.q ? f0.q[1] : f0.r, hz = k === 'rug' ? wide(o)[1] * 0.8 : f0.q ? f0.q[3] : f0.r, at = s ? s.y : 0;
    const fix = (x, z) => {
      if (s) return [clamp(x, s.q[0], s.q[1]), clamp(z, s.q[2], s.q[3])];
      z = clamp(z, Z0 + 1.2 + hz, RS.ZF - hz);
      const e = Math.max(xw() - Math.max(z + hz * 0.5, 0) * 0.14 - hx, 0); return [clamp(x, -e, e), z];      // 화면은 앞으로 올수록 좁아진다
    };
    if (k === 'rug') { const p = fix(x, z); return res(p[0], 0, p[1], true); }
    const big = k === 'floor', L = all().filter((q) => q !== o && !(skip && skip.includes(q)) && !flat(q) && (!big || kind(q) === 'floor') && Math.abs(Y(q) - at) < 0.1).map((q) => foot(q, q.x, q.z)), free = (p) => { const f = foot(o, p[0], p[1]); return !L.some((q) => hit(f, q)); };
    let p = fix(x, z);
    if (free(p)) return res(p[0], at, p[1], true);
    for (let d = 0.6; d <= (s ? 9 : f0.q ? 18 : 11); d += 0.6) for (let i = 0; i < 24; i++) { p = fix(x + Math.cos(i / 24 * HP * 4) * d, z + Math.sin(i / 24 * HP * 4) * d); if (free(p)) return res(p[0], at, p[1], true); }
    p = fix(x, z); return res(p[0], at, p[1], false);
  }
  function shove(o) {
    if (kind(o) !== 'floor') return [];
    const f = foot(o, o.x, o.z), left = [];
    for (const q of all()) { if (q === o || flat(q) || kind(q) === 'floor' || Y(q) > 0 || !hit(f, foot(q, q.x, q.z))) continue; const r = anywhere(q, q.x, q.z); if (r) { put(q, r.x, r.y, r.z); if (!isP(q)) q.poke = 1; } else left.push(q); }
    return left;
  }
  function anywhere(o, x, z) {
    const GRID = [], X = Math.floor(RS.RX / 8) * 8; for (let x = -X; x <= X; x += 8) for (let z = -14; z <= RS.ZF - 4; z += 8) GRID.push([x, z]);
    for (const c of [[x, z]].concat(GRID.slice().sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z)))) { const q = settle(o, c[0], 24, c[1]); if (q.ok) return q; }
    return null;
  }

  function make(id, a) { const f = F.def(id), o = { id, f, m: F.get(id), x: 0, y: 0, z: 0, a: a || 0, obj: F.mesh(id) }; o.obj.userData.piece = o; return o; }
  function furnish(scene) {
    const sv = db.r[db.at], my = ROOMS[db.at], used = {}, papers = (k, id) => id && F.def(id) && F.def(id).cat === k && (id === my[k] || own(F.def(id)) > 0) ? id : my[k];
    if (scene) sceneNow = scene;
    for (const p of pieces) sceneNow.remove(p.obj);
    pieces = []; mates = () => []; wall = papers('wall', sv && sv.wall); floor = papers('floor', sv && sv.floor); night = !!(sv && sv.night);
    F.setPaper('wall', wall); F.setPaper('floor', floor);
    const rows = sv && sv.f || my.start, base = [], top = [];
    for (const r of rows) {
      const f = F.def(r[0]); used[r[0]] = (used[r[0]] || 0) + 1;
      if (used[r[0]] > own(f) - away(r[0]) || base.length + top.length >= MAXF) continue;
      (f.kind === 'small' ? top : base).push(r);
    }
    for (const r of base.concat(top)) {
      const o = make(r[0], r[4]), wl = o.f.kind === 'hang' || o.f.kind === 'fix'; let s = null;
      if (o.f.kind === 'small' && r[2] > 0) { put(o, r[1], r[2], r[3]); s = under(o, null, 1.5); }
      const q = settle(o, r[1], r[2], wl ? Z0 : r[3], s);
      if (!q.ok) continue;      // 자리가 없으면(방이 작아졌다) 보관함으로
      put(o, q.x, q.y, q.z); pieces.push(o); sceneNow.add(o.obj); show(o);
    }
    dirty();
  }
  function mood(scene) {
    const L = ROOMS[db.at].lamp || {};
    (scene || sceneNow).traverse((l) => {
      if (!l.isLight) return;
      const u = l.userData; if (u.i0 === undefined) { u.i0 = l.intensity; u.c0 = l.color.getHex(); if (l.isHemisphereLight) u.g0 = l.groundColor.getHex(); }
      if (l.isHemisphereLight) { l.color.set(L.sky || u.c0); l.groundColor.set(L.ground || u.g0); l.intensity = u.i0 * (L.hemi || 1) * (night ? 0.56 : 1); } else { l.color.set(L.tint || u.c0); l.intensity = u.i0 * (L.sun || 1) * (night ? 0.2 : 1); }
    });
    F.halo(night ? 0.5 : 0.16); F.shine(night ? 0.45 : 1);
  }

  const spot = (k, x, y, z, a, big) => { const o = P.look(k); return { key: k, id: o.id, st: 1, odd: o.odd, x, y, z, a, big: big ? 1 : 0 }; };
  P.roomSpots = function () {
    const have = dollsOwned(), sv = db.r[db.at], used = {}, out = [], L = tops();
    mates = () => out;
    const bigs = [];      // 이 방에서 이미 크게 놓은 종류
    if (sv) for (const r of sv.d) {
      used[r[0]] = (used[r[0]] || 0) + 1;
      if (used[r[0]] > (have[r[0]] || 0) - away(r[0], true) || out.length >= MAX) continue;
      const t = typeOf(r[0]), big = r[5] === 1 && r[2] <= 0 && bigs.length < BIGN && !bigs.includes(t.id) && best(t);      // 조건이 안 맞으면 보통 크기로
      const o = spot(r[0], r[1], r[2], r[3], r[4], big), s = r[2] > 0 ? under(o, L, 0.2) || under(o, L, 0.3, 1.3) || !sv.f && under(o, L, 4) : null, q = settle(o, o.x, 0, o.z, s);
      if (!q.ok) { let w = anywhere(o, o.big ? o.x : 0, o.big ? o.z : 8); if (!w && o.big) { o.big = 0; w = anywhere(o, o.x, o.z); } if (!w) continue; Object.assign(q, w); }
      if (o.big) bigs.push(t.id);
      o.x = q.x; o.y = q.y; o.z = q.z; out.push(o);
    }
    const first = !db.at && !sv;                  // 첫 방을 아직 꾸민 적이 없으면 뽑은 인형이 저절로 나와 있다
    if (!db.on && !first) return out;
    let n = 0; const seen = first ? [] : db.s, fresh = [];
    for (const k in have) {
      const id = P.look(k).id;
      if (seen.includes(id) || fresh.includes(id) || out.length >= (first ? 12 : MAX) || have[k] <= away(k, true)) continue;
      fresh.push(id);
      const o = spot(k, 0, 0, 0, 0), h = HOME[n++ % HOME.length], q = anywhere(o, h[0], h[1]);
      if (q) { o.x = q.x; o.z = q.z; out.push(o); }
    }
    if (db.on && fresh.length) { db.s = Array.from(new Set(db.s.concat(fresh))); db.r[db.at] = snap(); write(); }
    return out;
  };
  const r2 = (v) => +v.toFixed(2);
  const snap = () => ({ d: mates().map((d) => (d.spot ? [d.spot.key, r2(d.hx), r2(d.by), r2(d.hz), +d.hy.toFixed(3)] : [d.key, r2(d.x), r2(d.y), r2(d.z), +d.a.toFixed(3)]).concat(d.big ? [1] : [])), f: pieces.map((p) => [p.id, r2(p.x), r2(p.y), r2(p.z), +p.a.toFixed(3)]), wall, floor, night });
  P.roomSolid = () => pieces.filter((p) => !flat(p) && p.y === 0).map((p) => { const f = foot(p, p.x, p.z); return f.q || [p.x - f.r, p.x + f.r, p.z - f.r, p.z + f.r]; });

  const I = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const BACK = I('<path d="M9 5 4 10l5 5M4.500 10H14a5.500 5.500 0 0 1 0 11h-3"/>'), LEFT = I('<path d="M15 4.500 7.500 12l7.500 7.500"/>'), RIGHT = I('<path d="M9 4.500 16.500 12 9 19.500"/>'), MANY = I('<circle cx="7" cy="8" r="3.200"/><circle cx="17" cy="8" r="3.200"/><circle cx="12" cy="16.500" r="3.800"/>'), TURN = I('<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500M19.500 3.500v4.200h-4.200"/>'), KEEP = I('<path d="M4 9.500h16V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM3 5h18v4.500H3zM12 12v5M9.800 15l2.200 2.200L14.200 15"/>'), PLUS = I('<path d="M12 5v14M5 12h14"/>'), BULB = I('<path d="M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.6.500-.9 1-.9 1.700v.3H9.400v-.3c0-.7-.3-1.200-.9-1.700z"/>');
  const TABS = [['doll', P.T('인형')]].concat(P.FCATS, [['wall', P.T('벽지')], ['floor', P.T('바닥')]]), HINT = P.TD({ doll: '끌어서 배치', rug: '겹쳐 깔기 가능', hang: '원하는 높이에 배치' });
  const DOLL = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="-3.4" cy="-4" r="2.2"/><circle cx="3.4" cy="-4" r="2.2"/><circle r="5"/><path d="M-1.7-.6h.01M1.7-.6h.01M-1.2 1.8q1.2.9 2.4 0" fill="none" stroke="#f0397f" stroke-width="1.25"/></g>';
  const ARROW = (d) => '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  const GROW = '<svg viewBox="0 0 30 24" aria-hidden="true" fill="#fff">' + DOLL(5, 17, 0.72) + ARROW('M7 8.500q2-4.500 6.500-4.500M11 1.500l3 2.500-3 2.800') + DOLL(21, 13.500, 1.45) + '</svg>';
  const SHRINK = '<svg viewBox="0 0 30 24" aria-hidden="true" fill="#fff">' + DOLL(9, 13.500, 1.45) + ARROW('M17 4q4.500 0 6.500 4.500M20.500 7.500l3.200 1.300 1.300-3.500') + DOLL(25, 17, 0.72) + '</svg>';
  const PAINT = '<svg viewBox="0 0 30 24" aria-hidden="true"><path d="M15 2.500C8.400 2.500 3 6.700 3 12s5 9.500 11 9.500c2.200 0 2.900-1.300 2.400-2.900-.5-1.700.4-3.100 2.400-3.100H22c3 0 5-1.800 5-4.500C27 6 21.600 2.500 15 2.500Z" fill="#fff"/><circle cx="8.600" cy="11.500" r="2.200" fill="#ff5c93"/><circle cx="12.300" cy="6.900" r="2.200" fill="#ffc72c"/><circle cx="17.900" cy="6.500" r="2.200" fill="#3fc3a4"/><circle cx="22.500" cy="9.900" r="2" fill="#8f74e0"/></svg>';
  const STYLE = '.hey{animation:dcHey .5s ease-in-out 3}@keyframes dcHey{50%{box-shadow:0 0 0 calc(3*var(--p)) #f0397f}}.dc-tool .dc-big{left:calc(-23*var(--p));right:auto;width:calc(46*var(--p));height:calc(46*var(--p));min-width:40px;min-height:40px;margin-left:min(0px,calc((46*var(--p) - 40px)/2))}.dc-tool .dc-big svg{width:80%;height:80%;overflow:visible}.dc-tool .dc-big b{position:absolute;left:50%;top:calc(100% - 7*var(--p));transform:translateX(-50%);padding:1px calc(8*var(--p));border-radius:99px;background:#fff6e8;color:#d9276c;box-shadow:0 0 0 1.5px #ff9cc0;font-weight:400;font-size:var(--f5);line-height:1.35;white-space:nowrap}' +
    '.dc-tool.three .sk-round:not(.dc-big){left:calc(33*var(--p))}.dc-tool.three .sk-round:first-child{left:auto;right:calc(33*var(--p))}.dc-tool .dc-big.dim{filter:grayscale(.75) brightness(1.08);opacity:.7}.dc-tool .dc-big.dim b{color:#8a78a6;box-shadow:0 0 0 1.5px #cdbbe0}';
  function open(R, H) {        // H = { app, face(열쇠), snd(높이), tab, done(), again(), shop(칸) }
    const { THREE, canvas, camera, scene } = R, E = R.edit, app = H.app;
    E.start(); mates = R.dolls;
    if (!document.getElementById('dc-big-css')) { const st = document.createElement('style'); st.id = 'dc-big-css'; st.textContent = STYLE; document.head.appendChild(st); }
    const el = document.createElement('div'); el.id = 'deco';
    el.innerHTML = '<div class="dc-top sk-cream"><button data-d="prev" aria-label="' + P.T('이전 방') + '">' + LEFT + '</button><div><b></b><span></span></div><button data-d="next" aria-label="' + P.T('다음 방') + '">' + RIGHT + '</button></div><button class="sk-round dc-undo" data-d="undo" aria-label="' + P.T('되돌리기') + '" hidden>' + BACK + '</button><p class="dc-tip"></p><div class="dc-pan"><div class="dc-tabs" role="tablist">' + TABS.map((t) => '<button role="tab" data-t="' + t[0] + '">' + t[1] + '</button>').join('') +
      '</div><div class="dc-tray"></div></div><button class="sk-btn dc-done" data-d="done">' + P.T('완료') + '</button>' +
      '<div class="dc-tool" hidden><button class="sk-round" data-d="turn" aria-label="' + P.T('회전') + '">' + TURN + '</button><button class="sk-round" data-d="keep" aria-label="' + P.T('보관') + '">' + KEEP + '</button><button class="sk-round dc-big" data-d="big" hidden></button></div>';
    app.appendChild(el);
    const $ = (q) => el.querySelector(q), pan = $('.dc-pan'), tray = $('.dc-tray'), tool = $('.dc-tool'), tip = $('.dc-tip');
    const markM = new THREE.MeshBasicMaterial({ color: 0x59e0c8, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }), mark = new THREE.Mesh(new THREE.BufferGeometry(), markM); mark.visible = false; scene.add(mark);
    const have = dollsOwned(), cam = R.cam, px = { x: 0, y: 0 };
    dirty = R.shade;
    let high = 118;      // 고른 것의 단추가 방 이름표를 덮지 않는 높이
    let tab = H.tab === 'furni' ? 'seat' : H.tab || 'doll', sel = null, drag = null, pend = null, closed = false, sure = 0, tipT = 0;
    let start = JSON.stringify(snap()), last = start; const undo = [];
    function done() { const now = JSON.stringify(snap()); dirty(); if (now === last) return; undo.push(last); if (undo.length > 30) undo.shift(); last = now; $('.dc-undo').hidden = false; }
    function store() { const now = snap(); if (JSON.stringify(now) === start && !db.on) return; db.r[db.at] = now; for (const k in have) { const id = P.look(k).id; if (!db.s.includes(id)) db.s.push(id); } write(); }
    function load(o) { select(null); db.r[db.at] = o; furnish(); mood(scene); E.redo(); mates = R.dolls; draw(); }
    function move(by) { const n = opened(); if (n < 2) { note(P.T('{r} 클리어 시 새 방', { r: '1-20' })); return; } store(); db.at = (db.at + by + n) % n; if (db.on) write(); F.shell(db.at); R.refit(); cam.to = cam.x = 0; load(db.r[db.at]); start = last = JSON.stringify(snap()); undo.length = 0; $('.dc-undo').hidden = true; if (tab === 'wall' || tab === 'floor') fill(); }
    const count = (k) => tab === 'doll' ? mates().filter((d) => d.spot.key === k).length : pieces.filter((p) => p.id === k).length, total = (k) => tab === 'doll' ? have[k] - away(k, true) : own(F.def(k)) - away(k), full = () => tab === 'doll' ? mates().length >= MAX : pieces.length >= MAXF;
    function note(t) { tip.textContent = t || ''; tip.classList.toggle('on', !!t); clearTimeout(tipT); if (t) tipT = setTimeout(() => tip.classList.remove('on'), 3200); }

    function fill() {
      if (dye) return dyeFill();
      for (const b of el.querySelectorAll('[data-t]')) { const on = b.dataset.t === tab; b.setAttribute('aria-selected', on); if (on) { const w = b.parentNode; w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; } }
      const cell = (k, art, name) => '<button class="dc-c" data-k="' + k + '" data-n="' + name + '">' + art + '<em></em></button>', act = (d, art, name) => '<button class="dc-c dc-act" data-d="' + d + '"><span class="om-ico">' + art + '</span><b>' + name + '</b></button>';
      let h = '';
      if (tab === 'doll') {      // 아직 놓지 않은 것이 앞에, 그 안에서는 스테이지 순서로
        const L = Object.keys(have), home = (k) => typeOf(k).home || 1, out = (k) => total(k) - count(k) <= 0 ? 1 : 0, no = {}; L.forEach((k, i) => { no[k] = out(k) * 1e6 + home(k) * 1e3 + i; });
        h = L.length ? act('many', MANY, P.T('모두 배치')) + act('clear', KEEP, P.T('모두 보관')) + L.sort((a, b) => no[a] - no[b]).map((k) => cell(k, '<span class="om-ico">' + H.face(k) + '</span>', P.lookName(k))).join('') : '<p class="dc-no">' + P.T('단추 4개 = 내 방에 인형 1개') + '</p>';
      }
      else {
        if (tab === 'light') h = '<button class="dc-c dc-act" data-d="night"><span class="om-ico">' + BULB + '</span><b></b></button>';
        h += P.FURNI.filter((f) => f.cat === tab && (own(f) > 0 && f.kind !== 'paper' || own(f) - kit(f) > 0 || f.id === ROOMS[db.at][tab])).map((f) => cell(f.id, '<i data-th="' + f.id + '"></i>', f.name)).join('') + act('shop', PLUS, P.T('상점')) + act('reset', P.skin.ic('again'), P.T('초기화'));
      }
      tray.innerHTML = h; tray.scrollLeft = 0;
      pics(); draw();
    }
    function pics() {
      const L = Array.from(tray.querySelectorAll('[data-th]')), step = () => { const i = L.shift(); if (!i || !i.isConnected) return; i.style.backgroundImage = 'url("' + P.furniThumb(i.dataset.th, i.dataset.c ? +i.dataset.c : P.me.hue(i.dataset.th)) + '")'; requestAnimationFrame(step); }; step();
    }
    let dye = null;      // { id, c: 지금 방에 발라 둔 색 }
    const paint = (id, c) => { for (const p of pieces) if (p.id === id) F.repaint(p.obj, id, c); };
    function dyeFill() {
      const id = dye.id, near = F.look(id).near, name = F.def(id).name;
      tray.innerHTML = '<button class="dc-c dc-act" data-d="undye"><span class="om-ico">' + LEFT + '</span><b>' + P.T('뒤로') + '</b></button>' + [0].concat(P.TINT.map((t, i) => i + 1)).filter((c) => c !== near).map((c) => '<button class="dc-c dc-hue" data-c="' + c + '" data-n="' + (c ? P.TINT[c - 1][0] : P.T('원래 색')) + '"><i data-th="' + id + '" data-c="' + c + '"></i><b></b><em>✓</em></button>').join('');
      tray.scrollLeft = 0; tray.setAttribute('aria-label', name); pics(); draw();
    }
    function dyeDraw() {
      const id = dye.id, price = P.tintPrice(F.def(id)), S = P.store;
      $('.dc-top span').textContent = P.T('골드 {n}', { n: P.me.gold.toLocaleString() });
      for (const b of tray.querySelectorAll('[data-c].dc-hue')) {
        const c = +b.dataset.c, mine = P.me.hueOwn(id, c), ask = !mine && S.asking(id + '/' + c), t = b.children[1];
        b.classList.toggle('on', dye.c === c); b.classList.toggle('ask', ask); b.classList.toggle('poor', !mine && P.me.gold < price);
        t.hidden = mine; t.innerHTML = mine ? '' : ask ? P.T('살까요?') : S.money(price); b.lastChild.hidden = P.me.hue(id) !== c;
        b.setAttribute('aria-label', b.dataset.n + (mine ? '' : ', ' + P.T('골드 {n}에 구매', { n: price })));
      }
    }
    function dyeEnd() { if (!dye) return; const o = dye; dye = null; paint(o.id, P.me.hue(o.id)); P.store.reset(); if (!closed) { tray.removeAttribute('aria-label'); fill(); } }
    function dyeTap(c, name) {
      const id = dye.id, price = P.tintPrice(F.def(id)), again = () => { if (dye) dyeDraw(); };
      if (dye.c !== c) { P.store.reset(); dye.c = c; paint(id, c); }
      if (P.me.hueSet(id, c)) { note(name); H.snd(1.3); return dyeDraw(); }
      const r = P.store.press(id + '/' + c, price, again);
      if (r === false) { note(P.T('골드 {n} 부족', { n: (price - P.me.gold).toLocaleString() })); H.snd(0.6); }
      else if (r) { P.me.hueAdd(id, c); note(name); H.snd(1.8); } else { note(name); H.snd(1.1); }
      dyeDraw();
    }
    function draw() {
      if (dye) { $('.dc-top b').textContent = ROOMS[db.at].name; return dyeDraw(); }
      const paper = tab === 'wall' || tab === 'floor';
      $('.dc-top b').textContent = ROOMS[db.at].name;
      $('.dc-top span').textContent = tab === 'doll' ? P.T('인형 {n}/{max}', { n: mates().length, max: MAX }) : P.T('가구 {n}/{max}', { n: pieces.length, max: MAXF });
      for (const c of tray.querySelectorAll('[data-k]')) {
        const k = c.dataset.k, name = c.dataset.n;
        if (paper) { const on = k === (tab === 'wall' ? wall : floor); c.classList.toggle('on', on); c.lastChild.hidden = !on; c.lastChild.textContent = '✓'; c.setAttribute('aria-label', on ? P.T('{name} 사용 중', { name }) : name); continue; }
        const left = total(k) - count(k);
        c.classList.toggle('out', left <= 0 || full()); c.lastChild.textContent = Math.max(left, 0); c.setAttribute('aria-label', P.T('{name} {n}개 남음', { name, n: left }));
      }
      const n = tray.querySelector('[data-d=night]'); if (n) { n.classList.toggle('on', night); n.querySelector('b').textContent = P.T(night ? '불 켜기' : '불 끄기'); }
    }
    function select(o) {
      sel = o; tool.hidden = !o; if (dye && !(o && o.id === dye.id)) dyeEnd(); if (!o) return;
      high = $('.dc-top').getBoundingClientRect().bottom - app.getBoundingClientRect().top + 62;
      tool.firstChild.hidden = kind(o) === 'hang' || kind(o) === 'fix';
      const b = tool.lastChild, doll = !isP(o), hued = !doll && !!F.look(o.id); b.hidden = !doll && !hued; tool.classList.toggle('three', !b.hidden); b.dataset.d = doll ? 'big' : 'dye';
      if (hued) { b.innerHTML = PAINT + '<b>' + P.T('색') + '</b>'; b.setAttribute('aria-label', P.T('색')); b.classList.remove('dim'); }
      if (doll) { const t = P.T(o.big ? '작게' : '크게'); b.innerHTML = (o.big ? SHRINK : GROW) + '<b>' + t + '</b>'; b.setAttribute('aria-label', t); b.classList.toggle('dim', !o.big && !best(typeOf(keyOf(o)))); }
      shape(o);
    }
    function resize(o) {
      const k = keyOf(o), t = typeOf(k), big = !o.big;
      const no = (s) => { note(P.T(s)); H.snd(0.6); };
      if (big) {
        if (!best(t)) return no('단짝만 크게 배치 가능');
        const L = mates().filter((d) => d.big);
        if (L.some((d) => d.t.id === t.id)) return no('같은 인형은 1개만 크게');
        if (L.length >= BIGN) return no('큰 인형은 방마다 3개');
      }
      const was = spot(k, o.hx, o.by, o.hz, o.hy, o.big), n = spot(k, o.hx, big ? 0 : o.by, o.hz, o.hy, big);
      E.remove(o);
      const q = big ? anywhere(n, n.x, n.z) : n;
      if (!q) { select(E.add(was)); return no('바닥 자리 부족'); }
      n.x = q.x; n.y = q.y; n.z = q.z;
      const d = E.add(n); d.poke = 1; select(d); draw(); done(); H.snd(big ? 1.6 : 1.1);
      note(big ? P.T('단짝 {name}', { name: P.lookName(k) }) : '');
    }

    let shaped = '';
    function shape(o) {
      const k = kind(o), box = k === 'floor' || k === 'hang' || k === 'fix', w = box ? k === 'floor' ? wide(o) : [o.m.w / 2, (o.m.h - o.m.low) / 2] : 0, id = box ? w.join() : 'o' + (k === 'rug' ? Math.max(...wide(o)) : rad(o));
      if (id === shaped) return;
      shaped = id; mark.geometry.dispose();
      if (box) { const s = new THREE.Shape(), a = w[0] + 0.9, b = w[1] + 0.9, r = 1.1; const rr = (p, a, b, r) => { p.moveTo(-a + r, -b); p.lineTo(a - r, -b); p.quadraticCurveTo(a, -b, a, -b + r); p.lineTo(a, b - r); p.quadraticCurveTo(a, b, a - r, b); p.lineTo(-a + r, b); p.quadraticCurveTo(-a, b, -a, b - r); p.lineTo(-a, -b + r); p.quadraticCurveTo(-a, -b, -a + r, -b); }; rr(s, a, b, r); const h = new THREE.Path(); rr(h, a - 0.5, b - 0.5, r - 0.3); s.holes.push(h); mark.geometry = new THREE.ShapeGeometry(s, 6); }
      else { const r = k === 'rug' ? Math.max(...wide(o)) : rad(o); mark.geometry = new THREE.RingGeometry(r * 1.04 + 0.1, r * 1.04 + 0.55, 48); }
    }

    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), out = new THREE.Vector3(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), wp = new THREE.Plane(new THREE.Vector3(0, 0, 1), -Z0 - 1), v = new THREE.Vector3();
    function aim(cx, cy) { const b = canvas.getBoundingClientRect(); ndc.set((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); }
    const on = (h) => { pl.constant = -h; return ray.ray.intersectPlane(pl, out); };
    function findDoll(cx, cy) {
      const b = canvas.getBoundingClientRect(), at = (x, y, z) => { v.set(x, y, z).project(camera); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; };
      let best = null, bd = 1; camera.updateMatrixWorld();
      for (const o of mates()) {
        const h = tall(o), p = at(o.x, Y(o) + h * 0.5, o.z), t = at(o.x, Y(o) + h, o.z), ry = Math.max(Math.abs(p[1] - t[1]) * 1.35, 34), rx = Math.max(ry * 0.9, 32);
        const d = Math.hypot((cx - p[0]) / rx, (cy - p[1]) / ry), w = d - Math.min(Math.max(o.z + 20, 0) * 0.002, 0.12);
        if (d < 1 && w < bd) { bd = w; best = o; }
      }
      return best;
    }
    function findPiece(cx, cy) {
      aim(cx, cy);
      let best = null, bd = Infinity; const o0 = ray.ray.origin, dir = ray.ray.direction;
      for (const o of pieces) {
        if (kind(o) !== 'small') continue;
        const r = Math.max(rad(o), 1.6); v.set(o.x, Y(o) + tall(o) * 0.5, o.z);
        if (ray.ray.distanceSqToPoint(v) > Math.pow(Math.max(r, tall(o) * 0.45) * 1.2, 2)) continue;
        const d = v.sub(o0).dot(dir) - 2; if (d < bd) { bd = d; best = o; }
      }
      let rug = null;
      for (const h of ray.intersectObjects(pieces.map((p) => p.obj), true)) {
        let q = h.object; while (q && !q.userData.piece) q = q.parent; const p = q && q.userData.piece; if (!p || kind(p) === 'small') continue;
        if (kind(p) === 'rug') { if (!rug || pieces.indexOf(p) > pieces.indexOf(rug.p)) rug = { p, d: h.distance }; continue; }
        if (h.distance < bd) { bd = h.distance; best = p; } break;
      }
      return best || rug && rug.p;
    }
    const find = (cx, cy) => tab === 'doll' ? findDoll(cx, cy) : findPiece(cx, cy);

    function grab(o, e, fresh) {
      const k = kind(o); aim(e.clientX, e.clientY);
      const h = k === 'floor' ? Math.min(o.m.h * 0.4, 5) : k === 'rug' ? 0 : Y(o) + tall(o) * 0.45, p = k === 'hang' ? ray.ray.intersectPlane(wp, out) : on(h);
      px.x = e.clientX; px.y = e.clientY;
      drag = { o, h, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: !!fresh, fresh, ox: fresh || !p ? 0 : o.x - p.x, oz: fresh || !p || k === 'hang' ? 0 : o.z - p.z, oy: k !== 'hang' ? 0 : fresh || !p ? -(o.m.h + o.m.low) / 2 : o.y - p.y, ok: true, last: [o.x, Y(o), o.z], kids: kids(o).map((q) => [q, q.x - o.x, Y(q) - Y(o), q.z - o.z]) };
      if (!fresh && Y(o) > 0 && k !== 'hang') drag.ox = drag.oz = 0;
      if (fresh) lift(o, true);
    }
    function lift(o, up) { if (isP(o)) { o.up = up ? o.f.kind === 'rug' ? 0.3 : 0.8 : 0; show(o); } else E.hold(up ? o : null); if (up) select(null); }
    function go(o, q) { put(o, q.x, q.y, q.z); for (const k of drag ? drag.kids : []) put(k[0], o.x + k[1], q.y + k[2], o.z + k[3]); }
    function moveTo(o, cx, cy) {
      const k = kind(o), skip = drag.kids.map((q) => q[0]); aim(cx, cy);
      let q = null;
      if (k === 'fix') return;
      if (k === 'hang') { const p = ray.ray.intersectPlane(wp, out); if (!p) return; q = settle(o, p.x + drag.ox, p.y + drag.oy, Z0); }
      else if (k === 'floor' || k === 'rug') { const p = on(drag.h); if (!p) return; q = settle(o, p.x + drag.ox, 0, p.z + drag.oz, null, skip); }
      else {
        const c = tall(o) * 0.45, L = [];
        for (const s of o.big ? [] : tops(o)) for (const h of [s.y + c, s.y + 0.4]) {      // 가운데 높이와 윗면 높이에서 한 번씩 본다(어느 쪽으로 겨눠도 올라간다). 큰 인형은 바닥에만
          const p = on(h); if (!p) continue;
          const ex = Math.max(s.q[0] - p.x, p.x - s.q[1], 0), ez = Math.max(s.q[2] - p.z, p.z - s.q[3], 0);
          if (ex < 1.6 && ez < 1.6) L.push({ s, x: p.x, z: p.z, w: ex + ez + p.distanceTo(ray.ray.origin) * 0.01 });
        }
        L.sort((a, b) => a.w - b.w);
        for (const t of L) { const r = settle(o, t.x, 0, t.z, t.s, skip); if (r.ok) { q = r; break; } }
        if (!q) { const p = on(c); if (!p) return; q = settle(o, p.x + drag.ox, 0, p.z + drag.oz, null, skip); }
      }
      go(o, q); drag.ok = q.ok;
      if (q.ok) drag.last = [q.x, q.y, q.z];
    }
    function drop(o) { if (isP(o)) { pieces.splice(pieces.indexOf(o), 1); scene.remove(o.obj); } else E.remove(o); }
    function keep(o) { const L = kids(o); drop(o); for (const k of L) { const q = anywhere(k, k.x, Math.max(k.z + 6, -6)); if (q) put(k, q.x, q.y, q.z); else drop(k); } select(null); draw(); done(); H.snd(0.8); }
    function rotate(o) {
      const step = isP(o) && kind(o) === 'floor' ? HP : HP / 2, L = kids(o).map((q) => [q, q.x - o.x, Y(q) - Y(o), q.z - o.z]), was = [o.x, Y(o), o.z, angle(o)];
      turn(o, step);
      if (kind(o) !== 'floor') { done(); return true; }
      const q = settle(o, o.x, 0, o.z, null, L.map((k) => k[0]));
      if (!q.ok) { o.a = was[3]; show(o); return false; }
      put(o, q.x, q.y, q.z); for (const k of L) { turn(k[0], HP); put(k[0], o.x + k[3], o.y + k[2], o.z - k[1]); }
      shove(o).forEach(drop); draw(); shape(o); done(); return true;
    }
    function bring(k) {
      if (total(k) - count(k) <= 0 || full()) { note(P.T(full() ? tab === 'doll' ? '이 방은 만석' : '자리 부족' : away(k, tab === 'doll') ? '다른 방에 있음' : '모두 배치됨')); H.snd(0.6); return null; }
      if (tab === 'doll') {
        const t = spot(k, 0, 0, 0, 0), q = anywhere(t, cam.x, 8);
        if (!q) { note(P.T('자리 부족')); H.snd(0.6); return null; }
        t.x = q.x; t.z = q.z; const d = E.add(t); d.poke = 1; draw(); return d;
      }
      const p = make(k), q = anywhere(p, cam.x, 6);
      if (!q) { note(P.T('자리 부족')); H.snd(0.6); return null; }
      if (p.f.kind === 'fix') { const old = pieces.filter((o) => o.f.kind === 'fix'); if (old.length) { p.was = pieces.slice(); old.forEach(drop); } }      // 천장에 다는 자리는 하나다. was: 끌다가 그만두면 되돌릴 모습
      pieces.push(p); scene.add(p.obj); put(p, q.x, q.y, q.z); draw(); return p;
    }
    function many() {
      const L = []; for (let turn = 0; turn < 9; turn++) for (const k in have) if (total(k) - count(k) > turn) L.push([turn + (turn ? 1 : count(k) ? 1 : 0), k]);
      L.sort((a, b) => a[0] - b[0]);
      const pick = L.slice(0, MAX - mates().length).map((q) => q[1]).sort((a, b) => typeOf(b).r - typeOf(a).r);
      if (!pick.length) { note(P.T(mates().length >= MAX ? '이 방은 만석' : '모두 배치됨')); H.snd(0.6); return; }
      let n = 0; const place = (k, x, z, s, far) => { const t = spot(k, 0, 0, 0, 0), q = settle(t, x, 0, z, s); if (!q.ok || Math.hypot(q.x - x, q.z - z) > far) return false; t.x = q.x; t.y = q.y; t.z = q.z; E.add(t); n++; return true; };
      for (const s of tops()) { const w = s.q[1] - s.q[0], z = (s.q[2] + s.q[3]) / 2, m = Math.min(Math.floor(w / 6) + 1, 5); for (let i = 0; i < m && pick.length > 6; i++) if (place(pick[pick.length - 1], m > 1 ? s.q[0] + w * i / (m - 1) : (s.q[0] + s.q[1]) / 2, z, s, 1.2)) pick.pop(); }
      const D = 7, rows = []; for (let z = -10; z <= RS.ZF - 5; z += D) rows.push(z);
      const spots = []; for (let c = 0; c * D < xw(); c++) rows.forEach((z, j) => { for (const k of c ? [-1, 1] : [1]) spots.push([(c * k + (j % 2 ? 0.5 : 0)) * D, z, Math.abs(z - 13) + c * D]); });
      const free = spots.sort((a, b) => a[2] - b[2]).slice(0, pick.length + 6).sort((a, b) => a[1] - b[1]);
      for (const p of free) { if (!pick.length) break; if (place(pick[0], p[0], p[1], null, 1.6)) pick.shift(); }
      for (const p of spots) { if (!pick.length) break; if (place(pick[0], p[0], p[1], null, 3)) pick.shift(); }
      select(null); draw(); done(); note(P.T('인형 {n}개 배치', { n })); H.snd(1.6);
    }
    let slide = null;      // 빈 곳을 끌면 방을 옆으로 본다
    function other(cx, cy) {
      const doll = tab === 'doll', o = doll ? findPiece(cx, cy) : findDoll(cx, cy); if (!o) return;
      note(P.T('깜빡이는 탭에서 이동'));
      const b = el.querySelector('[data-t="' + (doll ? o.f.cat : 'doll') + '"]'); if (!b) return;
      const w = b.parentNode; w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2; b.classList.remove('hey'); void b.offsetWidth; b.classList.add('hey');
    }
    const overPan = (cy) => cy > pan.getBoundingClientRect().top + 6;
    const onDown = (e) => { if (drag || !e.isPrimary) return; const o = find(e.clientX, e.clientY); if (!o) { select(null); slide = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, t: performance.now(), v: 0 }; cam.v = 0; return; } e.preventDefault(); grab(o, e); };
    const onMove = (e) => {
      if (pend && e.pointerId === pend.id && !drag) {          // 아래 칸의 것을 위로 끌어올리면 방으로 나온다
        const dx = e.clientX - pend.x, dy = e.clientY - pend.y;
        if (dy < -12 && -dy > Math.abs(dx) * 0.8) { const k = pend.k; pend = null; const o = bring(k); if (o) { grab(o, e, true); H.snd(1.3); } }
        else if (Math.abs(dx) > 14) pend = null;
      }
      if (slide && e.pointerId === slide.id) { const now = performance.now(), dx = (slide.x - e.clientX) * cam.unit; cam.see(dx); slide.v += (dx / Math.max(now - slide.t, 1) * 1000 - slide.v) * 0.4; slide.x = e.clientX; slide.t = now; return; }
      if (!drag || e.pointerId !== drag.id) return;
      px.x = e.clientX; px.y = e.clientY;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
      if (!drag.moved) { drag.moved = true; lift(drag.o, true); H.snd(1.3); }
      drag.out = overPan(e.clientY); pan.classList.toggle('in', drag.out);
      if (!drag.out) moveTo(drag.o, e.clientX, e.clientY);
      shape(drag.o);
    };
    const onUp = (e) => {
      if (pend && e.pointerId === pend.id) { const k = pend.k; pend = null; if (e.type === 'pointerup') { const o = bring(k); if (o) { shove(o).forEach(drop); select(o); draw(); done(); note(swapped(o) ? P.T('기존 조명 보관') : k === keyOf(o) && tab === 'doll' ? P.lookName(k) : F.def(k) ? F.def(k).name : ''); H.snd(1.2); } } }
      if (slide && e.pointerId === slide.id) {
        const tap = e.type === 'pointerup' && Math.hypot(e.clientX - slide.x0, e.clientY - slide.y0) < 7;
        if (performance.now() - slide.t < 80) cam.v = clamp(slide.v, -160, 160); slide = null;
        if (tap) other(e.clientX, e.clientY); return;
      }
      if (!drag || e.pointerId !== drag.id) return;
      const g = drag, o = g.o;
      pan.classList.remove('in'); vis(o, true);
      if (!g.moved) { drag = null; select(sel === o ? null : o); H.snd(1.1); return; }
      lift(o, false);
      if (g.out && e.type === 'pointerup') { drag = null; if (o.was) { scene.remove(o.obj); for (const q of o.was) if (!pieces.includes(q)) scene.add(q.obj); pieces = o.was; draw(); done(); } else keep(o); return; }
      if (!g.ok) go(o, { x: g.last[0], y: g.last[1], z: g.last[2] });
      drag = null; if (!isP(o)) o.poke = 1; shove(o).forEach(drop); select(o); draw(); done(); if (swapped(o)) note(P.T('기존 조명 보관')); H.snd(1); if (P.daily) P.daily.add('deco', 1);
    };
    const swapped = (o) => { const y = !!o.was; delete o.was; return y; };
    const vis = (o, y) => { const q = isP(o) ? o.obj : o.root; if (q) q.visible = y; };
    tray.addEventListener('pointerdown', (e) => { const c = e.target.closest('[data-k]'); if (c && e.isPrimary && !drag && tab !== 'wall' && tab !== 'floor') pend = { k: c.dataset.k, id: e.pointerId, x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const act = b.dataset.d;
      if (b.classList.contains('dc-hue')) { if (dye) dyeTap(+b.dataset.c, b.dataset.n); }
      else if (act === 'dye' && sel) { if (dye) dyeEnd(); else { dye = { id: sel.id, c: P.me.hue(sel.id) }; tip.classList.remove('on'); fill(); } H.snd(1.2); }
      else if (act === 'undye') { dyeEnd(); H.snd(1.1); }
      else if (b.dataset.t) { tab = b.dataset.t; select(null); fill(); note(HINT[tab]); H.snd(1.1); }
      else if (b.dataset.k && (tab === 'wall' || tab === 'floor')) { if (tab === 'wall') wall = b.dataset.k; else floor = b.dataset.k; F.setPaper(tab, b.dataset.k); draw(); done(); note(b.dataset.n); H.snd(1.3); }
      else if (act === 'turn' && sel) { const y = rotate(sel); if (!y) note(P.T('여기서는 회전 불가')); H.snd(y ? 1.2 : 0.6); }
      else if (act === 'keep' && sel) keep(sel);
      else if (act === 'big' && sel && !isP(sel)) resize(sel);
      else if (act === 'night') { night = !night; mood(scene); draw(); done(); H.snd(night ? 0.8 : 1.4); }
      else if (act === 'prev' || act === 'next') { move(act === 'prev' ? -1 : 1); H.snd(1.2); }
      else if (act === 'undo') { if (undo.length) { last = undo.pop(); load(JSON.parse(last)); b.hidden = !undo.length; H.snd(0.9); } }
      else if (act === 'many') many();
      else if (act === 'clear') { const L = mates().slice(); if (!L.length) return; select(null); L.forEach(drop); draw(); done(); H.snd(0.8); }
      else if (act === 'shop') { const t = tab === 'wall' || tab === 'floor' ? 'wall' : 'furni'; close(); H.snd(1.2); H.shop(t, tab); }
      else if (act === 'reset') {
        if (performance.now() - sure > 3000) { sure = performance.now(); b.lastChild.textContent = P.T('초기화?'); note(P.T('한 번 더 누르면 초기화')); setTimeout(() => { if (b.isConnected) b.lastChild.textContent = P.T('초기화'); }, 3000); H.snd(0.9); return; }
        sure = 0; const L = snap().d; load({ d: db.at ? [] : L, f: null, wall: '', floor: '', night: false }); fill(); done(); H.snd(0.9);
      } else if (act === 'done') { close(); H.snd(2); H.done(); }
    });
    function frame() {
      if (closed) return;
      if (drag && drag.moved && !drag.out) {      // 화면 가장자리로 끌고 가면 방이 따라 움직인다
        const b = canvas.getBoundingClientRect(), e = 42, k = px.x < b.left + e ? -1 : px.x > b.right - e ? 1 : 0;
        if (k && Math.abs(cam.to + k * 0.01) < cam.max) { cam.see(k * 0.55); moveTo(drag.o, px.x, px.y); }
      }
      const o = drag && drag.moved ? drag.o : sel; mark.visible = !!o && !(drag && drag.out);
      if (o) {
        const wl = kind(o) === 'hang' || kind(o) === 'fix', k = 1 + 0.015 * Math.sin(performance.now() / 160); mark.rotation.x = wl ? 0 : -HP; mark.scale.setScalar(k);
        if (wl) mark.position.set(o.x, o.y + (o.m.h + o.m.low) / 2, Z0 + 0.3); else mark.position.set(o.x, Y(o) + 0.4 + (kind(o) === 'rug' ? 1 : 0), o.z);
        markM.color.set(drag && !drag.ok ? 0xff4f86 : 0x59e0c8);
        if (drag) vis(o, !drag.out || Math.floor(performance.now() / 120) % 2 === 0);
      }
      if (sel && !tool.hidden) {
        const b = canvas.getBoundingClientRect(), a = app.getBoundingClientRect(); v.set(sel.x, Y(sel) + (kind(sel) === 'rug' ? 1 : tall(sel) + 0.8), sel.z).project(camera);
        const x = b.left - a.left + (v.x + 1) / 2 * b.width, y = b.top - a.top + (1 - v.y) / 2 * b.height;
        const m = tool.classList.contains('three') ? a.width * 0.24 : 62;      // 단추가 셋이면 폭이 넓다
        tool.style.transform = 'translate(' + clamp(x, m, a.width - m).toFixed(1) + 'px,' + Math.max(y, high).toFixed(1) + 'px)';
      }
      requestAnimationFrame(frame);
    }
    function close() {
      if (closed) return;
      closed = true; dyeEnd();
      if (drag) { const o = drag.o; if (!drag.ok) go(o, { x: drag.last[0], y: drag.last[1], z: drag.last[2] }); lift(o, false); vis(o, true); drag = null; shove(o).forEach(drop); }      // 쥔 채로 나가면 그 자리에 내려놓는다
      document.removeEventListener('visibilitychange', leave); removeEventListener('pagehide', leave);
      store(); dirty = R.shade;
      canvas.removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      scene.remove(mark); mark.geometry.dispose(); markM.dispose(); el.remove();
      E.stop();
    }
    const leave = (e) => { if (e.type !== 'pagehide' && document.visibilityState !== 'hidden') return; if (drag) onUp({ type: 'pointercancel', pointerId: drag.id }); store(); };
    document.addEventListener('visibilitychange', leave); addEventListener('pagehide', leave);
    fill(); note(HINT[tab]); requestAnimationFrame(frame);
  }
  function go(i) { const n = opened(); db.at = (i + n) % n; if (db.on) write(); F.shell(db.at); furnish(); mood(); }
  function adopt(k) {
    if (mates().length >= MAX) return false;
    const o = spot(k, 0, 0, 0, 0), q = anywhere(o, camX(), 14); if (!q) return false;
    const now = snap(); now.d.push([k, r2(q.x), r2(q.y), r2(q.z), 0]); db.r[db.at] = now;
    seenAll(); write(); return true;
  }
  let camX = () => 0;
  const seenAll = () => { for (const x in dollsOwned()) if (!db.s.includes(P.look(x).id)) db.s.push(P.look(x).id); };
  function tellOpen() { if (!db.on) { if (!db.at && !db.r[0] && mates().length) db.r[0] = snap(); seenAll(); } db.o = opened(); if (db.on || db.o > 1) write(); }
  P.deco = { rooms: ROOMS, get at() { return db.at; }, go, adopt, opened, get told() { return db.o; }, tellOpen, get moved() { return db.m; }, tellMoved() { db.m = 0; write(); }, wire(R) { dirty = R.shade; camX = () => R.cam.x; }, count: (i) => db.r[i] ? db.r[i].d.length : 0, open, furnish, mood, KEY, MAX, MAXF, settle, tops, kids, make, get pieces() { return pieces; } };
})();

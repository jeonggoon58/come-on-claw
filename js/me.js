'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.me';
  if (!P) return;
  const num = (x) => Math.min(1e9, Math.max(0, Math.floor(Number(x)) || 0));
  const D = { v: 3, n: '', x: 0, g: 0, i: {}, f: {}, h: {}, rf: 0, o: 0, k: {}, t: 0, a: '', b: {}, w: '' };      // w = 낀 집게 스킨(claw_skin.js. '' = 기본), b = 가방을 마지막으로 열었을 때의 아이템 수. 넘는 만큼이 로비의 가방에 뜬다
  const OLD = [[6, 'bunny', 1], [9, 'chick', 1], [12, 'cat', 1], [15, 'bear', 1], [19, 'chick', 2], [22, 'frog', 1], [23, 'chick', 1], [27, 'cat', 2], [29, 'bear', 2]];
  const old = (n) => { for (const r of OLD) if (r[0] <= n) D.k[r[1] + '*'] = (D.k[r[1] + '*'] || 0) + r[2]; };
  const norm = (k) => String(k).replace(/-\d/, '');
  function load() {
    if (P.autoTest) return;
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      const was = num(localStorage.getItem('pocketCrane.round'));
      if (!o) { D.o = was; old(was); save(); return; }
      D.n = typeof o.n === 'string' ? clean(o.n, 12) : ''; D.x = grown(o); D.g = num(o.g); D.rf = num(o.rf); D.o = num(o.o); D.t = num(o.t); D.a = typeof o.a === 'string' ? norm(o.a) : ''; if (!o.k) old(was);
      for (const k of ['i', 'f']) for (const id in o[k] || {}) if (num(o[k][id])) D[k][id] = num(o[k][id]);
      D.w = typeof o.w === 'string' && D.f['claw_' + o.w] ? o.w : '';
      for (const id in o.h || {}) if (Array.isArray(o.h[id])) { const all = num(o.h[id][1]) & 1023, c = num(o.h[id][0]); if (all) D.h[id] = [c && all >> c & 1 ? c : 0, all]; }
      for (const id in o.k || {}) if (num(o.k[id])) D.k[norm(id)] = (D.k[norm(id)] || 0) + num(o.k[id]);
      refund(o.c); D.b = {};
      if (o.b && typeof o.b === 'object') for (const id in o.b) D.b[id] = num(o.b[id]);
      else { Object.assign(D.b, D.i); try { D.b.ticket = num(JSON.parse(localStorage.getItem('pocketCrane.quest')).t); } catch (e) { /* 리셋권이 없다 */ } }      // 전부터 갖고 있던 것은 새것이 아니다
      if (num(o.v) < 3) save();
    } catch (e) { /* 처음부터 */ }
  }
  function refund(on) {
    const GONE = { glove: 60, clock: 80, fan: 100, charm: 100 };
    let g = on ? GONE.charm : 0;
    for (const id in GONE) if (D.i[id]) { g += D.i[id] * GONE[id]; delete D.i[id]; }
    if (g) { D.g += g; D.rf += g; save(); }
  }
  const save = () => { if (!P.autoTest) try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };
  const subs = [];
  if (typeof addEventListener === 'function') addEventListener('storage', (e) => { if (e.key === 'pocketCrane.swap') { Storage.prototype.setItem = Storage.prototype.removeItem = () => {}; location.reload(); return; } if (P.autoTest || e.key !== KEY || !e.newValue) return; D.i = {}; D.f = {}; D.h = {}; D.k = {}; load(); for (const f of subs) try { f(); } catch (x) { /* 화면 갱신 실패는 기록과 상관없다 */ } });
  const tell = () => { save(); for (const f of subs) try { f(); } catch (e) { /* 화면 갱신 실패는 기록과 상관없다 */ } };

  function clean(s, max) { return Array.from(String(s).replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u2028-\u202e\ufeff]/g, '').replace(/\s+/g, ' ').trim()).slice(0, max || (P.nameMax || 8)).join('').trim(); }

  const old1 = (lv) => 20 + 20 * lv, old2 = (lv) => lv < 8 ? old1(lv) : 180 + 55 * (lv - 8), need = (lv) => 10 + 90 * lv;
  const at = (x, f) => { let lv = 1; while (x >= f(lv)) { x -= f(lv); lv++; } return { lv, x, need: f(lv) }; }, level = () => at(D.x, need);
  function grown(o) { const v = num(o.v), x = num(o.x); if (v > 2) return x; const q = at(x, v < 2 ? old1 : old2); let n = 0; for (let l = 1; l < q.lv; l++) n += need(l); return n + Math.floor(q.x / q.need * need(q.lv)); }
  const RANK = P.TD([[28, '무지개 뽑기왕'], [22, '별빛 뽑기왕'], [17, '전설의 뽑기왕'], [13, '인형 박사'], [9, '뽑기 달인'], [6, '집게 장인'], [3, '제법 하는 집게'], [1, '새내기 집게']]);
  const rank = (lv) => RANK.find((r) => lv >= r[0])[1];
  const LVGIFT = ['candy', 'lens', 'key'];

  const giftOf = (lv) => ({ gold: 20 * lv, item: lv % 2 ? '' : LVGIFT[(lv / 2 - 1) % LVGIFT.length] });
  function addExp(n) {
    const from = level().lv, ups = [];
    D.x += n;
    for (let lv = from + 1; lv <= level().lv; lv++) { const o = giftOf(lv); D.g += o.gold; if (o.item) D.i[o.item] = (D.i[o.item] || 0) + 1; ups.push(Object.assign({ lv }, o)); }
    return ups;
  }
  const base = (i) => { const n = Math.min(i + 1, 200); return { gold: Math.round(15 + 0.6 * n + n * n / 170), star: 2 * Math.ceil(n / 20), exp: 20 + 2 * Math.min(n, 100) }; };

  const LATE = 100, BIG = [100, 150, 200, 300, 400, 600, 800, 1000, 1200, 1500], ALL = ['candy', 'lens', 'key'];
  function prize(i) {
    const n = i + 1, st = Math.ceil(n / 20), cut = n > LATE ? 1 : 0, many = st > 6 ? 2 : st > 3 ? 1 : 0;
    if (n % 20 === 0) return { coin: 2 - cut, big: 2, gold: 2 * BIG[st - 1], items: [['candy'], ['candy', 'key'], ALL][many] };
    if (n % 10 === 0) return { coin: 1 - cut, big: 1, gold: BIG[st - 1], items: [['lens'], ['candy', 'lens'], ALL][many] };
    return { coin: 0, big: 0, gold: 0, items: [] };
  }

  const M = P.me = {
    prize,
    worth: (i, fresh) => ({ gold: Math.round(base(i).gold * (fresh ? 1 : 0.3)), prize: fresh ? prize(i) : null }),
    cleared() { let n = 0; try { n = parseInt(localStorage.getItem('pocketCrane.round'), 10) || 0; } catch (e) { /* 처음부터 */ } return Math.max(0, Math.min(n, P.ROUNDS ? P.ROUNDS.length : 200)); },
    late: () => M.cleared() >= LATE,
    clean, need, level, rank, giftOf,
    levelOf: (o) => at(grown(o), need).lv,      // 다른 저장의 레벨(move.js)
    get name() { return D.n; },
    get gold() { return D.g; },
    get refunded() { return D.rf; },
    refundTold() { D.rf = 0; tell(); },
    setName(s) { D.n = clean(s); tell(); return D.n; },
    get face() { return D.a; },
    setFace(k) { D.a = k; tell(); },
    get owed() { return D.o > 0; },
    on(f) { subs.push(f); },
    has: (id) => id === 'ticket' ? (P.quest ? P.quest.tickets() : 0) : D.i[id] || 0,
    give(id, n) { if (id === 'ticket') P.quest.gain(n || 1); else D.i[id] = (D.i[id] || 0) + (n || 1); tell(); },
    take(id) { if (M.has(id) <= 0) return false; if (id === 'ticket') return P.quest.use(); if (!--D.i[id]) delete D.i[id]; M.used(id); tell(); return true; },
    used(id) { D.b[id] = Math.min(D.b[id] || 0, M.has(id)); },
    fresh: (ids) => ids.reduce((a, id) => a + Math.max(0, M.has(id) - (D.b[id] || 0)), 0),
    bagSeen(ids) { for (const id of ids) D.b[id] = M.has(id); tell(); },
    total: (ids) => ids.reduce((a, id) => a + M.has(id), 0),
    owns: (id) => D.f[id] || 0,
    ownAdd(id) { D.f[id] = (D.f[id] || 0) + 1; tell(); },
    get claw() { return D.w; },
    clawSet(id) { if (id && !D.f['claw_' + id]) return false; D.w = id; tell(); return true; },
    hue: (id) => D.h[id] ? D.h[id][0] : 0,
    hueOwn: (id, c) => !c || !!(D.h[id] && D.h[id][1] >> c & 1),
    hueSet(id, c) { if (!M.hueOwn(id, c)) return false; if (D.h[id]) D.h[id][0] = c; tell(); return true; },
    hueAdd(id, c) { const h = D.h[id] || (D.h[id] = [0, 0]); h[1] |= 1 << c; h[0] = c; tell(); },      // 값은 상점의 press 가 받는다
    earn(n) { D.g += num(n); tell(); },
    pay(n) { if (D.g < n) return false; D.g -= n; tell(); return true; },
    look: (key) => D.k[norm(key)] || 0,
    lookAdd(key) { if (/\*/.test(key)) { const k = norm(key); D.k[k] = (D.k[k] || 0) + 1; tell(); } },
    looks(id, all) {
      const out = {}; let rest = all;
      for (const k in D.k) if (k.replace(/\*$/, '') === id) { out[k] = D.k[k]; rest -= D.k[k]; }
      if (rest > 0) out[id] = (out[id] || 0) + rest;
      return out;
    },
    told: (n) => D.t >= n,
    tellOf(n) { if (n > D.t) { D.t = n; tell(); } },
    clear(i, stars, fresh) {
      const b = base(i), k = fresh ? 1 : 0.3, was = level();
      const r = { gold: Math.round((b.gold + b.star * stars) * k), exp: Math.round((b.exp + 5 * stars) * k), was, prize: fresh ? prize(i) : null };
      D.g += r.gold;
      if (r.prize) { D.g += r.prize.gold; for (const id of r.prize.items) D.i[id] = (D.i[id] || 0) + 1; } r.ups = addExp(r.exp); r.now = level();
      tell();
      return r;
    },
    back() {
      if (!D.o) return null;
      const r = { gold: 0, exp: 0, n: Math.min(D.o, 30) };
      D.o = 0;
      for (let i = 0; i < r.n; i++) { const b = base(i); r.gold += b.gold; r.exp += b.exp; }
      D.g += r.gold; r.ups = addExp(r.exp); r.now = level();
      tell();
      return r;
    },
  };
  load();
})();

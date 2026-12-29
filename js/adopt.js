'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.adopt', NEED = 4;
  if (!P || !P.me || !P.look) return;
  const norm = (k) => { const o = P.look(k); return o.id + (o.odd ? '*' : ''); }, typeOf = (k) => P.TYPES.find((t) => t.id === P.look(k).id), known = (k) => typeof k === 'string' && !!typeOf(k);
  const D = { v: 2, g: {}, b: {} };
  let now = [];      // 이번 판에 뽑은 모습
  const save = () => { if (!P.autoTest) try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };
  const looks = (t) => { const n = P.have(t) - (P.state && P.state.ghost && P.state.ghost[t.id] || 0); return n > 0 ? P.me.looks(t.id, n) : {}; };
  const count = (k) => known(k) ? looks(typeOf(k))[norm(k)] || 0 : 0, sets = (k) => Math.floor(count(k) / NEED), wait = (k) => Math.max(0, sets(k) + (D.b[k] || 0) - (D.g[k] || 0));
  function first() {
    const put = {};
    try {
      const o = JSON.parse(localStorage.getItem('pocketCrane.room')) || {}, rooms = Array.isArray(o.r) ? o.r : [o];
      for (const r of rooms) for (const q of r && Array.isArray(r.d) ? r.d : []) if (Array.isArray(q) && known(q[0])) put[norm(q[0])] = (put[norm(q[0])] || 0) + 1;
    } catch (e) { /* 꾸민 적이 없다 */ }
    for (const t of P.TYPES) { const L = looks(t); for (const k in L) if (L[k] > 0) D.g[norm(k)] = Math.max(1, Math.min(L[k], put[norm(k)] || 0)); }
  }
  if (!P.autoTest) try {
    const o = JSON.parse(localStorage.getItem(KEY)), read = (from, to) => { for (const k in from || {}) { const n = Math.floor(Number(from[k])) || 0; if (n > 0 && known(k)) to[norm(k)] = (to[norm(k)] || 0) + n; } };
    if (o) { read(o.g, D.g); read(o.b, D.b); }
    if (!o || o.v !== 2) {
      if (P.load) P.load();      // 뽑은 수는 방이나 기계가 뜰 때에야 읽힌다. 여기서 먼저 읽지 않으면 모두 0 이다
      const all = P.TYPES.reduce((n, t) => n + P.have(t), 0);
      if (!Object.keys(D.g).length && all > (o && Array.isArray(o.q) ? o.q.length : 0)) first();
      for (const k in D.g) { const n = D.g[k] - sets(k); if (n > 0) D.b[k] = n; }
      if (o || all) save();
    }
  } catch (e) { /* 처음부터 */ }
  const A = P.adopt = {
    NEED,
    all: () => Object.assign({}, D.g),
    has: (k) => D.g[norm(k)] || 0,
    n: count,
    btn: (k) => count(k) % NEED,
    due() { const L = []; for (const t of P.TYPES) for (const k of Object.keys(looks(t)).sort()) for (let i = wait(norm(k)); i > 0; i--) L.push(norm(k)); return L; },
    own: (k) => A.has(k) + wait(norm(k)),
    row: (n, hit) => { let h = ''; for (let i = 0; i < NEED; i++) h += '<span class="bt' + (i < n ? ' on' : '') + (hit && i === n - 1 ? ' hit' : '') + '">' + P.danchu(i < n) + '</span>'; return h; },
    add(k) { now.push(norm(k)); save(); },
    log: () => now.slice(),
    clear() { now = []; },
    take() { const L = A.due(); for (const k of L) D.g[k] = (D.g[k] || 0) + 1; if (L.length) save(); return L; },
  };
})();

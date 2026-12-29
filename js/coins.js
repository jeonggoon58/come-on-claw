'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.coin', MAX = 20, EVERY = 600000;
  if (!P) return;
  const ask = /[?&]coins=(\d+)/.exec(location.search);
  const int = (x) => Math.max(0, Math.min(99999, Math.floor(x))), of = (n, t, x) => ({ n, t, x: Math.max(Number.isFinite(x) ? Math.min(int(x), n) : 0, n - MAX, 0) });
  let mem = ask ? of(int(+ask[1]), 0) : null, local = !!ask;      // local = 저장하지 않고 이 화면에서만
  function read() {
    if (local && mem) return mem;
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      if (o && Number.isFinite(o.n) && Number.isFinite(o.t)) return of(int(o.n), o.t, o.x);
    } catch (e) { /* 새로 시작 */ }
    return { n: MAX, t: 0, x: 0, first: true };
  }
  function write(o) {
    mem = { n: o.n, t: o.t, x: o.x };
    if (!local) try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { local = true; }
  }
  function now() {
    const o = read(), at = Date.now(), n0 = o.n, t0 = o.t;
    if (o.n - o.x >= MAX) o.t = 0;
    else {
      if (!(o.t > 0) || o.t > at) o.t = at;      // 시계가 뒤로 갔으면 지금부터 다시 기다린다
      const k = Math.floor((at - o.t) / EVERY);
      if (k > 0) { o.n = Math.min(MAX + o.x, o.n + k); o.t = o.n - o.x < MAX ? o.t + k * EVERY : 0; }
    }
    if (o.first || o.n !== n0 || o.t !== t0) write(o);
    return o;
  }
  const n = () => P.autoTest ? MAX : now().n, extra = () => P.autoTest ? 0 : now().x;
  const left = () => { if (P.autoTest) return 0; const o = now(); return o.n - o.x >= MAX ? 0 : Math.max(0, EVERY - (Date.now() - o.t)); };
  const clock = () => { const s = Math.ceil(left() / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  const subs = [];
  let timer = 0, seen = '';
  function ring() {
    const k = n() + ' ' + extra() + ' ' + clock();
    if (k === seen) return;
    seen = k;
    for (const f of subs) try { f(); } catch (e) { /* 화면 갱신 실패는 코인과 상관없다 */ }
  }
  function run() {
    clearInterval(timer); timer = 0;
    if (subs.length && !document.hidden) { ring(); timer = setInterval(ring, 1000); }
  }
  document.addEventListener('visibilitychange', run);

  P.coins = {
    MAX, EVERY, n, left, clock, text: () => n() - extra() + '/' + MAX, extra, full: () => n() - extra() >= MAX,
    icon: '<svg class="cn-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.8" r="10.2" fill="#a81b5b"/><circle cx="12" cy="11.5" r="10.2" fill="#ff5f9e"/><circle cx="12" cy="11.5" r="7.2" fill="#ff8fbb" stroke="#fff3e0" stroke-width="1.3"/><rect x="10.4" y="7" width="3.2" height="9" rx="1.6" fill="#fff6e8"/></svg>',
    spend() {
      if (P.autoTest || P.admin && P.admin.on) return true;      // 관리자 모드에서는 들지 않는다
      const o = now();
      if (o.n <= 0) return false;
      if (o.x > 0) o.x--; else if (o.n >= MAX) o.t = Date.now();
      o.n--; write(o); ring();
      return true;
    },
    row: (attr) => P.skin.row({ cls: 'tint big', attr, pic: P.coins.icon, t: P.coins.text() + (extra() ? ' <span class="u-tag hot">+' + extra() + '</span>' : ''), more: '<i class="u-bar"><u style="width:' + (n() - extra()) / MAX * 100 + '%"></u></i>',
      end: P.coins.full() ? P.T('가득') : clock() + '<small>' + P.T('다음 코인') + '</small>' }),
    add(k) { if (P.autoTest || !(k > 0)) return; const o = now(); k = int(k); o.n += k; o.x += k; write(o); ring(); },
    on(f) { subs.push(f); run(); },
  };
})();

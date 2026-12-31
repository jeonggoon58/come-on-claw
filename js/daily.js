'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.daily';
  if (!P || !P.quest || !P.me || !P.coins) return;
  const T = P.T, CO = P.coins, ME = P.me;
  const KIND = {
    pet: (n) => T('인형 {n}회 쓰다듬기', { n }), deco: (n) => T('가구 {n}회 옮기기', { n }),
    win: (n) => T('인형 {n}개 뽑기', { n }), star: (n) => T('별 인형 {n}개 뽑기', { n }), clear: (n) => T('라운드 {n}회 클리어', { n }),
    perfect: (n) => T('PERFECT {n}회', { n }), combo: (n) => T('PERFECT {n}회 연속', { n }), save: (n) => T('별 3개 남기고 {n}회 클리어', { n }),
  };
  const POOL = [[['pet', 3], ['deco', 3]], [['win', 4], ['star', 1], ['clear', 2]], [['perfect', 4], ['combo', 2], ['save', 2]]];
  const GOLD = { one: () => D.r ? 20 * D.r : 50, all: () => D.r ? 40 + 20 * D.r : 150, week: () => D.r ? 40 + 20 * D.r : 100, plain: () => D.r ? 60 + 30 * D.r : 150 };
  const coinAt = (i) => !(D.l && i);
  const ALL = { tickets: 2 };
  let pressed = -1e4;
  const GIFTS = [{ coin: 1 }, { gold: 100 }, { item: 'candy' }, { coin: 1 }, { gold: 200 }, { item: 'lens' }, { coin: 2, gold: 300 }];
  const PACK = 3, PRICE = 120, SWAPS = 3;
  const WPOOL = [[['clear', 15], ['save', 8]], [['win', 30], ['star', 10]], [['perfect', 40], ['combo', 4]]], WSEQ = [0, 3, 5, 6, 1, 2, 4, 7], WEEK = { tickets: 2 };
  const num = (x) => Math.max(0, Math.floor(Number(x)) || 0);
  const p2 = (n) => String(n).padStart(2, '0');
  const day = (t) => t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
  const today = () => day(new Date());
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
  const monday = (t) => { t = new Date(t); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return day(t); };
  let D = { v: 1, d: '', q: [], l: 0, r: 1, c: {}, ok: [0, 0, 0], all: 0, w: 0, s: 0, g: '', wk: '', wq: [], wc: {}, wok: [0, 0, 0], fd: 0, fw: 0 };
  function pull() {
    if (P.autoTest) return;
    try {
      const o = JSON.parse(localStorage.getItem(KEY));
      const list = (q) => (Array.isArray(q) ? q : []).filter((x) => x && KIND[x[0]] && num(x[1])).map((x) => [x[0], num(x[1])]), map = (c) => c && typeof c === 'object' ? c : {}, three = (a) => [0, 1, 2].map((i) => a && a[i] ? 1 : 0);
      if (o) D = { v: 1, d: String(o.d || ''), q: list(o.q), l: o.l ? 1 : 0, r: Math.min(num(o.r), P.STAGES.length), c: map(o.c), ok: three(o.ok), all: o.all ? 1 : 0, w: num(o.w), s: num(o.s), g: String(o.g || ''), wk: String(o.wk || ''), wq: list(o.wq), wc: map(o.wc), wok: three(o.wok), fd: num(o.fd), fw: num(o.fw) };
    } catch (e) { /* 가진 것으로 한다 */ }
  }
  pull();
  const save = () => { if (!P.autoTest) try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };
  const subs = [];
  const tell = () => { save(); for (const f of subs) try { f(); } catch (e) { /* 화면 갱신 실패는 기록과 상관없다 */ } };
  const past = (d) => { const n = today(); if (d <= n) return d; const lim = new Date(); lim.setDate(lim.getDate() + 2); return d > day(lim) ? n : d; };
  function roll() {
    pull(); const n = today();
    if (D.d && past(D.d) !== D.d) { D.d = n; save(); }
    if (D.g && past(D.g) !== D.g) { D.g = n; save(); }
    if (D.q.length === 3 && D.d >= n) return;
    const h = hash(n), has = !P.adopt || Object.keys(P.adopt.all()).length > 0;
    D.d = n; D.q = POOL.map((L, i) => i === 0 && !has ? L[1] : L[(h >>> i * 7) % L.length]);      // 데려온 인형이 아직 없으면 쓰다듬을 수 없다
    D.l = ME.late() ? 1 : 0; D.r = Math.min(Math.floor(ME.cleared() / 20) + 1, P.STAGES.length); D.c = {}; D.ok = [0, 0, 0]; D.all = 0; D.w = 0; D.fd = 0; save();
  }
  const at = (i) => Math.min(num(D.c[D.q[i][0]]), D.q[i][1]), wat = (i) => Math.min(num(D.wc[D.wq[i][0]]), D.wq[i][1]);
  function rollWeek() {
    const n = today(), m = monday(new Date());
    if (D.wk && past(D.wk) !== D.wk) { D.wk = m; save(); }      // 시계가 앞서 있었다: 하던 주간을 그대로 둔다
    if (D.wq.length === 3 && D.wk >= m) return;
    const [y, mo, d] = m.split('-').map(Number), h = WSEQ[(Math.round(Date.UTC(y, mo - 1, d) / 864e5 - 4) / 7 + 3) % 8];      // 1970-01-05(월)부터 센 주
    D.wk = m; D.wq = WPOOL.map((L, i) => L[h >> i & 1]); D.wc = {}; D.wok = [0, 0, 0]; D.fw = 0; save();
  }
  const bump = (c, k, n) => { c[k] = k === 'combo' ? Math.max(num(c[k]), n) : num(c[k]) + n; };
  const evt = () => !!(P.event && P.event.wheel());
  function add(k, n) {
    if (P.autoTest) return;
    roll(); rollWeek();
    const inDay = D.q.some((q) => q[0] === k), inWeek = D.wq.some((q) => q[0] === k);
    if (inDay) {
      bump(D.c, k, n);
      D.q.forEach((q, i) => {
        if (D.ok[i] || at(i) < q[1]) return;
        D.ok[i] = 1; D.fd++; save(); if (coinAt(i)) CO.add(1); else ME.earn(GOLD.one());
        P.quest.banner((coinAt(i) ? CO.icon : P.store.coin) + '<span><b>' + T('퀘스트 완료!') + '</b>' + KIND[q[0]](q[1]) + '</span><em>+' + (coinAt(i) ? 1 : GOLD.one()) + '</em>');
      });
      if (!D.all && D.ok.every((x) => x)) {
        D.all = 1; save(); ME.earn(GOLD.all());
        const tk = !!(P.event && P.event.give(ALL.tickets));
        P.quest.banner(P.store.coin + '<span><b>' + T('일일 퀘스트 완료!') + '</b>' + T('골드 {g}', { g: GOLD.all() }) + (tk ? ' · ' + T('이용권 {n}장', { n: ALL.tickets }) : '') + '</span>');
      }
    }
    if (inWeek) {
      bump(D.wc, k, n);
      D.wq.forEach((q, i) => {
        if (D.wok[i] || wat(i) < q[1]) return;
        D.wok[i] = 1; D.fw++; save();
        const tk = !!(P.event && P.event.give(WEEK.tickets)), g = tk ? GOLD.week() : GOLD.plain();
        ME.earn(g);
        P.quest.banner((tk ? P.event.TKT : P.store.coin) + '<span><b>' + T('주간 퀘스트 완료!') + '</b>' + (tk ? T('이용권 {n}장', { n: WEEK.tickets }) + ' · ' : '') + T('골드 {g}', { g }) + '</span>');
      });
    }
    if (inDay || inWeek) tell();
  }
  const clock = () => { const t = new Date(), e = new Date(t); e.setHours(24, 0, 0, 0); const m = Math.max(1, Math.ceil((e - t) / 60000)), h = Math.floor(m / 60); return m >= 60 ? [T('{h}시간', { h }), T('갱신까지 {h}시간', { h })] : [T('{m}분', { m }), T('갱신까지 {m}분', { m })]; };
  const CLOCK = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="#9d7ff0"/><path d="M10 5.500V10l3.200 2" fill="none" stroke="#fff6e8" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ARROW = '<svg class="qs-to" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.500l5.500 5.500-5.500 5.500" fill="none" stroke="#c98f2c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pics = (g) => (g.coin ? '<span>' + CO.icon + '<u>' + g.coin + '</u></span>' : '') + (g.gold ? '<span>' + P.store.coin + '<u>' + g.gold + '</u></span>' : '') + (g.item ? '<span>' + P.store.icon(g.item) + '</span>' : '');

  const X = P.daily = {
    add, on(f) { subs.push(f); },
    fresh() { roll(); rollWeek(); return [D.fd, D.fw]; },
    seen() { roll(); rollWeek(); if (D.fd || D.fw) { D.fd = D.fw = 0; save(); } },
    left() { roll(); return D.ok.filter((x) => !x).length; },
    free() { roll(); return !D.ok[0]; },
    html() {
      roll();
      const [t, say] = clock(), n = D.ok.filter((x) => x).length, all = n === 3;
      const tk = evt() ? P.quest.prizeBox(P.event.TKT, ALL.tickets, all) : '';
      return '<p class="qs-time" aria-label="' + say + '">' + CLOCK + t + '</p>' + [0, 1, 2].sort((a, b) => D.ok[a] - D.ok[b]).map((i) => { const q = D.q[i]; return P.quest.row(q[0], KIND[q[0]](q[1]), at(i), q[1], coinAt(i) ? CO.icon : P.store.coin, coinAt(i) ? 1 : GOLD.one(), !!D.ok[i]); }).join('') +
        '<div class="qs-bonus' + (all ? ' done' : '') + '" role="group" aria-label="' + n + '/3, ' + T('골드 {g}', { g: GOLD.all() }) + (all ? ', ' + T('완료') : '') + '">' + [0, 1, 2].map((i) => '<i>' + (i < n ? P.quest.CHECK : '') + '</i>').join('') + ARROW + tk + P.quest.prizeBox(P.store.coin, GOLD.all(), all) + '</div>';
    },
    weekHtml() {
      roll(); rollWeek();
      const end = new Date(); end.setHours(24, 0, 0, 0); end.setDate(end.getDate() + (8 - end.getDay()) % 7);
      const days = Math.ceil((end - new Date()) / 864e5), [t, say] = days > 1 ? [T('{d}일', { d: days }), T('갱신까지 {d}일', { d: days })] : clock(), on = evt();
      return '<p class="qs-time" aria-label="' + say + '">' + CLOCK + t + '</p>' + [0, 1, 2].sort((a, b) => D.wok[a] - D.wok[b]).map((i) => { const q = D.wq[i], done = !!D.wok[i], gold = P.quest.prizeBox(P.store.coin, on ? GOLD.week() : GOLD.plain(), done);
        return P.quest.row(q[0], KIND[q[0]](q[1]), wat(i), q[1], on ? P.event.TKT : P.store.coin, on ? WEEK.tickets : GOLD.plain(), done, false, on ? gold : ''); }).join('');
    },
    weekLeft() { roll(); rollWeek(); return D.wok.filter((x) => !x).length; },
    due() { if (P.autoTest) return false; roll(); return !D.g || D.g < today(); },
    take() {
      if (!X.due()) return '';
      const k = D.s % GIFTS.length, g = GIFTS[k];
      D.s++; D.g = today(); save();
      if (g.coin) CO.add(g.coin); if (g.gold) ME.earn(g.gold); if (g.item) ME.give(g.item, 1);
      tell();
      return '<div class="dy-c">' + GIFTS.map((x, i) => '<div class="' + (i < k ? 'was' : i === k ? 'now' : '') + (i === GIFTS.length - 1 ? ' big' : '') + '"><b>' + (i + 1) + '</b>' + pics(x) + (i <= k ? '<s>' + STAMP + '</s>' : '') + '</div>').join('') + '</div>';
    },
    swaps() { roll(); return SWAPS - D.w; },
    swap() { if (X.swaps() <= 0 || CO.n() >= CO.MAX || !ME.pay(PRICE)) return false; D.w++; save(); CO.add(PACK); tell(); return true; },
    press() { const n = performance.now(); if (n - pressed < 500 || !X.swap()) return false; pressed = n; return true; },
    swapRow(attr) {
      const n = X.swaps(), poor = ME.gold < PRICE, full = CO.n() >= CO.MAX;
      return P.skin.row({ btn: 1, attr, off: n <= 0 || poor || full, pic: CO.icon, n: '+' + PACK, t: T('코인 교환'), end: '<span class="u-go">' + P.store.coin + PRICE + '</span>',
        s: n > 0 && full ? T('코인 가득') : n > 0 && poor ? T('골드 {n} 부족', { n: PRICE - ME.gold }) : T('오늘 {n}회 남음', { n: Math.max(n, 0) }) });
    },
  };
  const STAMP = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#ee2f7d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="16"/><path d="M12 21l6 6 11-13" stroke-width="4.5"/></g></svg>';
  const css = document.createElement('style');
  css.textContent = '.qs-time{display:inline-flex;align-items:center;align-self:flex-end;gap:calc(4*var(--p));margin:0;padding:calc(2*var(--p)) calc(10*var(--p)) calc(2*var(--p)) calc(5*var(--p));border-radius:99px;background:#fff;box-shadow:inset 0 0 0 1.5px #e4d2f2;color:#7b62a4;font-size:var(--f4);line-height:1.35}.qs-time svg{width:1.2em;height:1.2em}' +
    '#qsP0 .qs-row{background:#fff0dc}#qsP0 .qs-row.done{background:#e4e2e6}#qsP0 .qs-bar i{background:#f3d6bd}' +
    '.qs-bonus{display:flex;align-items:center;justify-content:center;gap:calc(9*var(--p));margin-top:auto;padding:calc(9*var(--p)) calc(8*var(--p)) calc(10*var(--p));border-radius:calc(15*var(--p));background:#ffedbd;box-shadow:inset 0 0 0 1.5px #ffcf6b}.qs-bonus>i{position:relative;width:calc(27*var(--p));height:calc(27*var(--p));border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #e6bd6a}.qs-bonus>i .qs-stamp{transform:none}.qs-to{width:calc(20*var(--p));height:calc(20*var(--p))}.qs-bonus .qs-get{margin-right:calc(8*var(--p))}' +
    '.qs-bonus.done{background:#e4e2e6;box-shadow:none}.qs-bonus.done>i,.qs-bonus.done>.qs-to,.qs-bonus.done .qs-get>:not(.qs-stamp){filter:grayscale(1);opacity:.35}' +
    '.dy-c{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(8*var(--p));margin-top:calc(14*var(--p))}.dy-c div{position:relative;display:flex;align-items:center;justify-content:center;gap:calc(8*var(--p));height:calc(78*var(--p));padding-top:calc(10*var(--p));box-sizing:border-box;border-radius:calc(15*var(--p));background:#f6ecff;box-shadow:inset 0 0 0 1.5px #e4d2f2}.dy-c .big{grid-column:span 2;background:#fff0cd;box-shadow:inset 0 0 0 1.5px #ffcf6b}' +
    '.dy-c .now{background:#ffe3ee;box-shadow:0 0 0 calc(3*var(--p)) var(--hot)}.dy-c .was{opacity:.6}.dy-c b{position:absolute;left:calc(8*var(--p));top:calc(5*var(--p));font-weight:400;font-size:var(--f5);color:var(--sub)}.dy-c span{display:flex;flex-direction:column;align-items:center;font-size:var(--f4);line-height:1.1}.dy-c span u{text-decoration:none}.dy-c .cn-ic,.dy-c .coin,.dy-c .itm{width:calc(32*var(--p));height:calc(32*var(--p))}' +
    '.dy-c s{position:absolute;right:calc(-4*var(--p));bottom:calc(-5*var(--p));width:calc(34*var(--p));height:calc(34*var(--p));transform:rotate(-12deg)}.dy-c .now s{animation:dyS .45s .35s cubic-bezier(.3,1.7,.5,1) both}@keyframes dyS{from{transform:scale(2.6) rotate(20deg);opacity:0}}';
  document.head.appendChild(css);
})();

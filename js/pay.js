'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.pay';
  if (!P || !P.me || !P.coins || !P.store) return;
  const T = P.T, ME = P.me, CO = P.coins, ST = P.store, OPEN = { ads: 1, set: 1, pass: 1, money: 0 };      // 앱에서 켤 것. money(코인·골드)는 산 양을 iCloud 에도 적게 된 뒤에 1 로 한다: 앱을 지우면 사라진다
  Object.assign(P.EN = P.EN || {}, {
    '광고 보기': 'Watch Ad', '광고 보고 이어하기': 'Watch Ad to Continue', '이어하기': 'Continue', '더 받기': 'Get More', '오늘 {n}회 남음': '{n} left today',
    '패키지': 'Packs', '스타터 패키지': 'Starter Pack', '바다 방 패키지': 'Seaside Pack', '과자 방 패키지': 'Sweets Pack', '우주 방 패키지': 'Space Pack', '광고 없이 보상 받기': 'Ad-Free Rewards', '골드 {n}': '{n} gold',
    '1회 한정': 'One time only',
    '가구 6개 + 벽지 + 바닥': '6 pieces + wall + floor', '중복 벽지·바닥은 골드 {n}': 'Duplicate wall/floor: +{n} gold',
    '자동 광고 제거 · 하루 횟수 동일': 'No auto ads · same limits',
    '오늘 품절': 'Tomorrow', '미성년자는 보호자 동의가 필요합니다': "Minors need a parent's consent", '구매 복원': 'Restore Purchases', '미리 보기 · 결제되지 않음': 'Preview · no real money',
    '{name} 구매 완료': '{name} purchased', '구매를 취소했습니다': 'Purchase canceled', '보호자 승인 대기 중': 'Waiting for approval', '스토어에 연결할 수 없습니다': "Can't reach the store", '구매를 복원했습니다': 'Purchases restored', '복원할 구매가 없습니다': 'Nothing to restore',
    '광고 자리': 'Ad Goes Here', '자동 광고': 'Auto Ad', '끝까지 보면 보상 지급': 'Watch to the end for the reward', '시험 결제': 'Test Purchase', '실제로 결제되지 않습니다': 'No real charge', '구매': 'Buy',
    '광고 미리보기': 'Ad preview', '광고 동의': 'Ad Choices',
    '충전': 'Top Up', '골드': 'Gold', '스타터': 'Starter', '방 세트': 'Room Sets', '광고 없이': 'Ad-Free', '라운드 한 판에 1개': '1 coin per round', '아이템과 가구를 살 때': 'For items and furniture',
  });

  const GATE = 5, ADS = { coin: { n: 3, day: 4 }, star: { n: 1, day: 3 }, gold: { day: 3 } }, AUTO = { stage: 3, every: 5 };      // AUTO: 저절로 뜨는 광고. 몇 스테이지부터, 코인 몇 개마다
  const SET = { sea: ['shell', 'beach', 'lightho', 'palm', 'rugfish', 'win3', 'w_wave', 'f_sand'], sweet: ['donut', 'cookie', 'cake', 'candylamp', 'rugcookie', 'win4', 'w_candy', 'f_waffle'], space: ['rocketbed', 'rocket', 'planet', 'scope', 'ruggal', 'win5', 'w_star', 'f_space'] };
  const GOODS = [
    { id: 'starter', part: 'money', won: 1100, usd: 0.99, coin: 20, gold: 800, candy: 2 },
    { id: 'set_sea', part: 'set', won: 2200, usd: 1.99, set: SET.sea }, { id: 'set_sweet', part: 'set', won: 2200, usd: 1.99, set: SET.sweet }, { id: 'set_space', part: 'set', won: 2200, usd: 1.99, set: SET.space },
    { id: 'reward_pass', part: 'pass', won: 5500, usd: 4.99 },
    { id: 'coin_25', part: 'money', won: 1100, usd: 0.99, coin: 25, day: 3 }, { id: 'coin_90', part: 'money', won: 3300, usd: 2.99, coin: 90, day: 3 },
    { id: 'gold_1000', part: 'money', won: 1100, usd: 0.99, gold: 1000, day: 3 }, { id: 'gold_6000', part: 'money', won: 5500, usd: 4.99, gold: 6000, day: 3, lv: 4 },
  ];
  const item = (id) => GOODS.find((g) => g.id === id), num = (x) => Math.max(0, Math.floor(Number(x)) || 0);

  const D = { v: 1, d: '', a: {}, b: {}, own: {}, tx: [], late: [], n: 0, test: 0 };
  if (!P.autoTest) try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o) { D.d = String(o.d || ''); D.test = o.test ? 1 : 0; D.n = Math.min(num(o.n), 99); if (Array.isArray(o.tx)) D.tx = o.tx.map(String).slice(-300); if (Array.isArray(o.late)) D.late = o.late.filter(item); for (const k in ADS) if (num((o.a || {})[k])) D.a[k] = num(o.a[k]); for (const g of GOODS) { if (num((o.b || {})[g.id])) D.b[g.id] = num(o.b[g.id]); if ((o.own || {})[g.id]) D.own[g.id] = 1; } }
  } catch (e) { /* 처음부터 */ }
  const save = () => { if (!P.autoTest) try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };
  function roll() {
    const day = (t) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'), d = day(new Date()), lim = new Date(); lim.setDate(lim.getDate() + 2);
    if (d > D.d) { D.d = d; D.a = {}; D.b = {}; save(); }
    else if (D.d > day(lim)) { D.d = d; save(); }      // 시계를 멀리 돌렸다 되돌린 날짜는 오늘로 친다
  }

  const url = /[?&]pay=(test|off)/.exec(location.search);
  const live = () => window.payBox || null, own = () => !!(P.admin && P.admin.can);
  const mode = () => P.autoTest ? 'off' : live() ? 'live' : url && url[1] === 'off' ? 'off' : own() && (D.test || url) ? 'test' : 'off';
  const box = () => mode() === 'live' ? live() : demo;
  const part = (k) => { const m = mode(); return m === 'test' || m === 'live' && !!OPEN[k] && (k === 'ads' ? !!live().ads : !!live().goods); };
  const on = () => mode() !== 'off' && ME.cleared() >= GATE;
  const price = (g) => mode() === 'live' ? (live().goods[g.id] || {}).price || '' : P.lang !== 'ko' ? '$' + g.usd.toFixed(2) : '₩' + g.won.toLocaleString();
  const pass = () => !!D.own.reward_pass;

  const PLAY = '<svg class="py-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.500" y="4" width="21" height="16" rx="5" fill="#fff"/><path d="M10 8.200v7.600l6.200-3.800z" fill="#ea2f79"/></svg>';
  let busy = false, just = false, fresh = false;      // just = 방금 골라 본 광고가 있다, fresh = 이 화면에서 한 판이라도 했다
  const left = (k) => { roll(); return Math.max(0, ADS[k].day - (D.a[k] || 0)); };
  const may = (k) => on() && (pass() || part('ads')) && left(k) > 0, canAd = (k) => may(k) && (pass() || box().ready());
  const TEXT = { coin: ['광고 보기', '받기'], star: ['광고 보고 이어하기', '이어하기'], gold: ['광고 보기', '더 받기'] };
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4L2.8 9.5l6.4-.8z" fill="#ffc72c" stroke="#e58a00" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  function offer(k, attr, n) {
    if (!may(k) || k === 'gold' && !(n > 0)) return '';
    const got = k === 'coin' ? CO.icon : k === 'gold' ? ST.coin : STAR;
    return '<button type="button" class="u-row py-ad" ' + attr + (canAd(k) ? '' : ' hidden') + '>'      /* 광고를 아직 못 받았으면 감춰 두었다가, 받으면 보인다 */ +
      '<i class="u-pic">' + (pass() ? got : PLAY) + '</i><span class="u-mid"><b class="fit1">' + T(TEXT[k][pass() ? 1 : 0]) + '</b><small class="fit1">' + T('오늘 {n}회 남음', { n: left(k) }) + '</small></span><span class="u-end"><span class="u-go">' + got + '+' + (n || ADS[k].n) + '</span></span></button>';
  }
  async function watch(k, give) {
    if (busy || !canAd(k)) return false;
    const free = pass(), hush = (v) => { if (!free && P.bgm && P.bgm.hold) P.bgm.hold(v); };
    busy = true; let ok = free;
    try {
      hush(true);
      if (!free) try { ok = !!(await box().show()); } catch (e) { ok = false; }
      if (ok) { roll(); D.a[k] = (D.a[k] || 0) + 1; save(); give(); if (!free) just = true; }
      if (!free && box().closed) await box().closed();      // 상은 바로 적고, 음악은 광고 화면이 닫힌 뒤에
    } finally { busy = false; hush(false); }
    return ok;
  }
  const autoOn = (st) => st >= AUTO.stage && !pass() && part('ads') && !!box().auto;
  function spent(st) {
    just = false; if (!autoOn(st)) return;
    fresh = true; D.n++; save();
    if (D.n >= AUTO.every - 2) box().auto.ready();      // 미리 받아 둔다
  }
  function auto(st) {
    if (busy || just || !fresh || D.n < AUTO.every || !autoOn(st) || !box().auto.ready()) return null;      // 아직 못 받았거나 방금 다른 광고를 봤으면 다음 길목에서
    const n = D.n, hush = (v) => { if (P.bgm && P.bgm.hold) P.bgm.hold(v); };
    busy = true; D.n = 0; save(); hush(true);
    return Promise.resolve().then(() => box().auto.show()).catch(() => false).then((ok) => { busy = false; hush(false); if (!ok) { D.n = n; save(); } return !!ok; });
  }

  const PAPER = { w_wave: 220, f_sand: 220, w_candy: 290, f_waffle: 310, w_star: 390, f_space: 420 };
  const have = (id) => !!PAPER[id] && ME.owns(id), back = (g) => (g.set || []).reduce((n, id) => n + (have(id) ? PAPER[id] : 0), 0);
  function why(g) {
    if (!g.day && D.own[g.id]) return 'own';
    roll(); if (g.day && (D.b[g.id] || 0) >= g.day) return 'day';
    return '';
  }
  const shown = (g) => part(g.part) && (!g.lv || ME.level().lv >= g.lv) && !!price(g);
  function grant(g) {
    if (g.day) { roll(); D.b[g.id] = (D.b[g.id] || 0) + 1; } else D.own[g.id] = 1;
    if (g.coin) CO.add(g.coin);
    if (g.gold) ME.earn(g.gold);
    if (g.candy) ME.give('candy', g.candy);
    if (g.set) { const n = back(g); for (const id of g.set) if (!have(id)) ME.ownAdd(id); if (n) ME.earn(n); }
  }
  let gone = false; addEventListener('pagehide', (e) => { if (e.soft) gone = true; });      // 같은 창에서 다음 화면으로 떠났다(soft_page.js). 늦게 온 거래는 다음 화면이 제 기록으로 준다
  async function settle(r, late) {
    const g = item(r.id); if (!g || !r.tx || gone) return false;
    const tx = String(r.tx);
    if (!D.tx.includes(tx)) { if (g.day || !D.own[g.id]) { grant(g); if (late) D.late.push(g.id); } D.tx.push(tx); D.tx = D.tx.slice(-300); save(); }
    if (box().saved && !(await box().saved())) return true;      // 앱 저장소에 못 적었으면 끝내지 않는다. 다음에 켤 때 다시 묻고, 같은 번호라 두 번 주지는 않는다
    if (box().finish) await box().finish(tx);
    return true;
  }
  async function buy(id) {
    const g = item(id); if (busy || !g || !on() || !shown(g) || why(g)) return 'no';
    busy = true;
    try { const r = await box().buy(id); if (!r) return 'no'; if (r.wait) return 'wait'; return await settle(r) ? 'ok' : 'err'; } catch (e) { return 'err'; } finally { busy = false; }
  }
  async function restore() {
    if (busy || !box().restore) return 0;
    busy = true; let n = 0;
    try { for (const id of await box().restore()) { const g = item(id); if (g && !gone && !g.day && !D.own[id]) { grant(g); n++; } } if (n) save(); } catch (e) { n = -1; } finally { busy = false; }
    return n;
  }
  async function pending() { const b = live(); if (!b || !b.pending) return; try { for (const r of await b.pending()) await settle(r, true); } catch (e) { /* 다음에 켤 때 다시 본다 */ } }
  if (!P.autoTest && live()) setInterval(() => { const l = document.querySelectorAll('.py-ad[hidden]'); if (l.length && box().ready()) for (const b of l) b.hidden = false; }, 700);
  if (!P.autoTest) { if (live() && live().start) live().start(GOODS, pending, on); }

  const name = (g) => g.id === 'starter' ? T('스타터 패키지') : g.id === 'set_sea' ? T('바다 방 패키지') : g.id === 'set_sweet' ? T('과자 방 패키지') : g.id === 'set_space' ? T('우주 방 패키지') : g.id === 'reward_pass' ? T('광고 없이 보상 받기') : g.coin ? T('코인 {n}개', { n: g.coin }) : T('골드 {n}', { n: g.gold.toLocaleString() });
  const note = (g) => g.id === 'starter' ? T('1회 한정') : g.set ? (!D.own[g.id] && back(g) ? T('중복 벽지·바닥은 골드 {n}', { n: back(g) }) : T('가구 6개 + 벽지 + 바닥')) : g.id === 'reward_pass' ? T('자동 광고 제거 · 하루 횟수 동일') : '';
  const kind = (g) => g.set || g.id === 'starter' || g.id === 'reward_pass' ? 'pack' : g.coin ? 'coin' : 'gold';
  const GIFT = '<svg class="py-gift" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="10.5" width="18" height="11" rx="2" fill="#ff5f9e" stroke="#fff6e8" stroke-width="1.6"/><rect x="2" y="6.5" width="20" height="5.5" rx="1.8" fill="#ff85b4" stroke="#fff6e8" stroke-width="1.6"/><path d="M10 7h4v14h-4z" fill="#ffd34d"/><path d="M12 6.5C9 1 4.5 2.5 6 5.200c.8 1.400 3.5 1.5 6 1.300 2.5.2 5.200.1 6-1.300C19.5 2.5 15 1 12 6.5z" fill="#ffd34d" stroke="#e08f1d" stroke-width="1"/></svg>';
  const CATS = () => [['coin', T('코인'), CO.icon], ['gold', T('골드'), ST.coin], ['pack', T('패키지'), GIFT]];
  const has = (c) => on() && GOODS.some((g) => kind(g) === c && shown(g)), cats = () => CATS().filter((c) => has(c[0]));
  const HEAP = [[[6, 30, 26], [38, 28, 26], [21, 34, 29]], [[20, 6, 24], [7, 17, 25], [39, 16, 25], [23, 21, 27], [0, 34, 26], [46, 33, 26], [13, 37, 27], [31, 36, 28]], [[1, 40, 22], [51, 39, 22], [11, 46, 22], [41, 47, 21]]];
  function art(k, tier) {
    const src = k === 'coin' ? CO.icon : ST.coin, one = src.slice(src.indexOf('>') + 1, src.lastIndexOf('</svg>'));
    const bag = tier < 2 ? '' : '<path d="M28 19l-6-11q7 3 14-2 7 5 14 2l-6 11z" fill="' + (k === 'coin' ? '#d63c7c' : '#d9901c') + '" stroke="#fff6e8" stroke-width="2" stroke-linejoin="round"/><path d="M28 19h16c11 7 20 20 20 31 0 10-10 13-28 13S8 60 8 50c0-11 9-24 20-31z" fill="' + (k === 'coin' ? '#ff6ea8' : '#f2ae2e') + '" stroke="#fff6e8" stroke-width="2.4" stroke-linejoin="round"/><path d="M27 20h18" stroke="#7a4fb8" stroke-width="4" stroke-linecap="round"/><g transform="translate(21 27) scale(1.25)">' + one + '</g>';
    return '<svg class="py-art" viewBox="0 0 72 66" aria-hidden="true">' + bag + HEAP[tier].map((c) => '<g transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] / 24 + ')">' + one + '</g>').join('') + '</svg>';
  }
  const inside = (g) => g.id === 'starter' ? '<span class="py-got"><em>' + CO.icon + '+' + g.coin + '</em><em>' + ST.coin + '+' + g.gold + '</em><em>' + ST.icon('candy') + '+' + g.candy + '</em></span>' : g.set ? '<span class="py-set">' + g.set.map((id) => '<i data-th="' + id + '"></i>').join('') + '</span>' : '';
  const tag = (g) => { const w = why(g); return '<span class="u-go py-cash">' + (w === 'own' ? T('보유') : w === 'day' ? T('오늘 품절') : price(g)) + '</span>'; };
  const off = (g) => why(g) ? ' disabled' : '';
  function row(g) {
    const n = note(g), more = inside(g);
    return '<button type="button" class="u-row' + (more ? ' py-wide' : '') + '" data-pay="' + g.id + '"' + off(g) + '>' + (g.id === 'reward_pass' ? '<i class="u-pic">' + PLAY + '</i>' : '') + '<span class="u-mid"><b class="fit1">' + name(g) + '</b>' + (n ? '<small class="fit1">' + n + '</small>' : '') + '</span><span class="u-end">' + tag(g) + '</span>' + more + '</button>';
  }
  const card = (g) => '<button type="button" class="u-cell py-card" data-pay="' + g.id + '" aria-label="' + name(g) + ', ' + price(g) + '"' + off(g) + '>' + art(kind(g), g.won < 2000 ? 0 : g.won < 5000 ? 1 : 2) + '<b class="fit1">' + (g.coin || g.gold).toLocaleString() + '</b>' + tag(g) + '</button>';
  const coinRow = () => '<p class="st-top"><span class="st-gold py-have">' + CO.icon + '<b>' + CO.text() + (CO.extra() ? ' +' + CO.extra() : '') + '</b></span></p>';
  const head = (k) => '<div class="py-head"><i>' + (k === 'coin' ? CO.icon : ST.coin) + '</i><span class="fit1">' + T(k === 'coin' ? '라운드 한 판에 1개' : '아이템과 가구를 살 때') + '</span></div>';
  function html(c) {
    const C = cats(), k = C.some((x) => x[0] === c) ? c : C.length ? C[0][0] : 'pack', L = GOODS.filter((g) => kind(g) === k && shown(g));
    const group = (t, f) => { const l = L.filter(f); return l.length ? '<p class="py-h">' + t + '</p>' + l.map(row).join('') : ''; };
    const body = k === 'pack' ? group(T('스타터'), (g) => g.id === 'starter') + group(T('방 세트'), (g) => !!g.set) + group(T('광고 없이'), (g) => g.id === 'reward_pass') : head(k) + '<div class="py-cards">' + L.map(card).join('') + '</div>';
    return '<div class="u-list py-list py-' + k + '">' + (mode() === 'test' ? '<p class="py-test"><span class="u-tag">' + T('미리 보기 · 결제되지 않음') + '</span></p>' : '') + body +
      '<div class="py-foot"><p class="u-note two">' + T('미성년자는 보호자 동의가 필요합니다') + '</p><div class="u-links"><button type="button" data-pay="restore">' + T('구매 복원') + '</button></div></div></div>';
  }
  async function press(id) {
    if (id === 'restore') { const n = await restore(); return n < 0 ? [T('스토어에 연결할 수 없습니다'), true] : [T(n ? '구매를 복원했습니다' : '복원할 구매가 없습니다'), !n]; }
    const g = item(id), r = g && !busy ? await buy(id) : null;
    return !r ? null : r === 'ok' ? ['<span>' + T('{name} 구매 완료', { name: name(g) }) + '</span>', false] : [T(r === 'wait' ? '보호자 승인 대기 중' : r === 'err' ? '스토어에 연결할 수 없습니다' : '구매를 취소했습니다'), r === 'err'];
  }

  function sheet(h, wire) {
    return new Promise((done) => {
      const e = document.createElement('div'); e.className = 'py-ov'; e.innerHTML = '<div class="py-box u">' + h + '</div>';
      const end = (v) => { e.remove(); done(v); };
      for (const k of ['pointerdown', 'pointerup', 'click']) e.addEventListener(k, (x) => x.stopPropagation());
      document.body.appendChild(e); wire(e, end);
    });
  }
  const demo = {
    ready: () => true,
    auto: {
      ready: () => true,
      show: () => sheet('<h2 class="fit1">' + T('자동 광고') + '</h2><i class="py-bar"><u></u></i><div class="u-btns"><button type="button" class="u-b q py-no" disabled>3</button></div>', (e, end) => {
        let n = 3; const b = e.querySelector('.py-no'), t = setInterval(() => { if (--n > 0) { b.textContent = n; return; } clearInterval(t); b.disabled = false; b.textContent = T('닫기'); }, 1000);
        b.onclick = () => end(true);
      }),
    },
    show: () => sheet('<h2 class="fit1">' + T('광고 자리') + '</h2><p class="u-note fit1">' + T('끝까지 보면 보상 지급') + '</p><i class="py-bar"><u></u></i><div class="u-btns"><button type="button" class="u-b py-ok" disabled>3</button><button type="button" class="u-b q py-no">' + T('닫기') + '</button></div>', (e, end) => {
      let n = 3; const b = e.querySelector('.py-ok'), t = setInterval(() => { if (--n > 0) { b.textContent = n; return; } clearInterval(t); b.disabled = false; b.textContent = T('받기'); }, 1000);
      b.onclick = () => end(true); e.querySelector('.py-no').onclick = () => { clearInterval(t); end(false); };
    }),
    buy: (id) => sheet('<h2 class="fit1">' + T('시험 결제') + '</h2><p class="u-note fit1">' + T('실제로 결제되지 않습니다') + '</p><div class="py-what"><span class="fit1">' + name(item(id)) + '</span><em>' + price(item(id)) + '</em></div><div class="u-btns"><button type="button" class="u-b py-ok">' + T('구매') + '</button><button type="button" class="u-b q py-no">' + T('닫기') + '</button></div>', (e, end) => {
      e.querySelector('.py-ok').onclick = () => end({ id, tx: 'test-' + id + '-' + Date.now() }); e.querySelector('.py-no').onclick = () => end(null);
    }),
    restore: async () => [],
  };

  P.pay = {
    ADS, AUTO, GOODS, SET, PAPER, GATE, OPEN, get mode() { return mode(); }, get on() { return on(); }, get pass() { return pass(); }, left, offer, watch, spent, auto, cats, has, coinRow, html, press, buy, restore, pending,
    sells: (k) => on() && part(k),
    packs: () => on() && GOODS.some(shown),
    need: () => mode() === 'test' || CO.n() < CO.MAX,      // 코인 창의 광고 단추: 코인이 모자랄 때만(미리 보기에서는 늘)
    get canTest() { return own() && !live(); }, get test() { return !!D.test; }, setTest(v) { D.test = v && own() ? 1 : 0; save(); },
    late() { const l = D.late.map((id) => name(item(id))); if (l.length) { D.late = []; save(); } return l; },      // 보호자가 승인해서 뒤늦게 온 것: 로비에서 한 번 알린다
    get choice() { return mode() === 'live' && !!live().choice && live().choice(); }, choose: () => live().choose(),
  };

  const css = document.createElement('style');
  css.textContent = '.py-ad[hidden]{display:none!important}.py-ic{width:1.35em;height:1.35em;flex:none;filter:drop-shadow(0 1px 1px rgba(120,70,0,.35))}' +
    '.u .u-row.py-wide{flex-wrap:wrap;row-gap:var(--g1)}.u .u-row .py-got,.u .u-row .py-set{flex-basis:100%}.py-got{display:flex;gap:var(--g1)}.py-got em{flex:1;display:flex;align-items:center;justify-content:center;gap:calc(4*var(--p));height:calc(34*var(--p));border-radius:99px;background:#fffaf2;font-style:normal;font-size:var(--f4)}.py-got svg{width:calc(22*var(--p));height:calc(22*var(--p))}' +
    '.py-set{display:grid;grid-template-columns:repeat(8,1fr);gap:calc(3*var(--p))}.py-set i{aspect-ratio:1;border-radius:calc(8*var(--p));background:#fffaf2 center/contain no-repeat}.u .py-test{margin:0;text-align:center}.u .py-list .u-links{margin:0}' +
    '.py-ov{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(30,16,60,.82);touch-action:none}.u.py-box{width:min(300px,100%)}.py-bar{display:block;flex:none;height:8px;margin-top:var(--g3);border-radius:9px;background:var(--trk);overflow:hidden}.py-bar u{display:block;height:100%;background:#ff5f9e;animation:pyB 3s linear both}@keyframes pyB{from{width:0}to{width:100%}}' +
    '.py-what{display:flex;justify-content:space-between;gap:var(--g2);margin-top:var(--g3);padding:var(--g2) var(--g3);border-radius:calc(16*var(--p));background:var(--row);font-size:var(--f3)}.py-what em{flex:none;font-style:normal;color:var(--hot-d)}';
  css.textContent += '.u .st .py-cats{justify-content:center;-webkit-mask:none;mask:none}.st-cats.py-cats button{display:flex;align-items:center;gap:calc(5*var(--p));padding:0 calc(13*var(--p)) 0 calc(9*var(--p))}.py-cats svg{width:calc(20*var(--p));height:calc(20*var(--p));flex:none}' +
    '.py-coin{--pt:#ffe0ec}.py-gold{--pt:var(--tint)}.py-head{display:flex;align-items:center;justify-content:center;gap:var(--g2);padding:var(--g2) var(--g3);border-radius:calc(16*var(--p));background:var(--pt)}.py-head i{line-height:0}.py-head i svg{width:calc(44*var(--p));height:calc(44*var(--p))}.py-head span{min-width:0;font-size:var(--f3);white-space:nowrap}.py-have svg{width:1.3em;height:1.3em}' +
    '.py-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--g2)}.u .u-cell.py-card{background:var(--pt);padding:var(--g2) var(--g1)}.py-card:only-child{grid-column:1/-1}.py-card .py-art{width:100%;height:calc(92*var(--p))}.u .py-card>b{font-size:var(--f1)}.u .py-card>.u-go{width:100%;min-width:0}.u button.py-card:not(:disabled):active{transform:translateY(2px)}.u .py-card:disabled{opacity:1}.py-card:disabled .py-art{filter:grayscale(1);opacity:.45}' +
    '.u button:not(:disabled) .u-go.py-cash{background:linear-gradient(#7a5cc0,#553795);color:#fff;box-shadow:0 calc(2.5*var(--p)) 0 #33205f,inset 0 1px 0 rgba(255,255,255,.4)}' +
    '.u .py-h{margin:var(--g1) 0 0;padding:0 var(--g1);text-align:left;font-size:var(--f4);line-height:1.2;color:var(--sub)}.py-foot{margin-top:auto}';
  css.textContent += '.it-only{font-size:var(--f4);line-height:1.3;text-align:center;color:var(--sub)}';
  document.head.appendChild(css);
})();

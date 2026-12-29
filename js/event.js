'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.event';
  if (!P || !P.me || !P.coins || !P.quest || !P.store || !P.skin) return;
  const ME = P.me, CO = P.coins, Q = P.quest, ST = P.store, SK = P.skin;

  Object.assign(P.EN = P.EN || {}, {
    '이벤트': 'Event', '룰렛 이벤트': 'Lucky Wheel', '돌리기': 'Spin', '또 돌리기': 'Spin Again', '이용권 {n}': '{n} {n|ticket|tickets}', '이용권 얻기': 'Get Tickets', '확률': 'Odds',
    '하루 첫 접속': 'First login each day', '일일 퀘스트 모두 완료': 'All daily quests', '주간 퀘스트 1개 완료': 'Each weekly quest', '이용권 {n}장': '{n} {n|ticket|tickets}',
    '아이템 하나': 'One item', '{n}장이면 골드 {g}': '{g} gold if you have {n}', '가구 {a}~{b}골드': 'Furniture {a}-{b} gold', '가구 {a}골드 이상': 'Furniture {a}+ gold',
    '없는 것 중 하나, 다 모았으면 골드': "One you don't own, or gold", '내 방 보관함에 담았어요': 'Added to your room storage', '배치 리셋권 가득': 'Shuffle Tickets full', '가구 모두 보유': 'All furniture owned',
    '일일': 'Daily', '주간': 'Weekly', '반복': 'Repeat', '주간 퀘스트 완료!': 'Weekly Quest Complete!', '{d}일': '{d}d', '갱신까지 {d}일': 'New quests in {d}d',
  });
  Object.assign(P.JA = P.JA || {}, {
    '이벤트': 'イベント', '룰렛 이벤트': 'ルーレット', '돌리기': '回す', '또 돌리기': 'もう一回', '이용권 {n}': 'チケット{n}枚', '이용권 얻기': 'チケット入手', '확률': '確率',
    '하루 첫 접속': '毎日の初回ログイン', '일일 퀘스트 모두 완료': 'デイリーをすべて達成', '주간 퀘스트 1개 완료': 'ウィークリー1件達成', '이용권 {n}장': 'チケット{n}枚',
    '아이템 하나': 'アイテム1個', '{n}장이면 골드 {g}': '{n}枚あれば{g}ゴールド', '가구 {a}~{b}골드': '家具 {a}~{b}ゴールド', '가구 {a}골드 이상': '家具 {a}ゴールド以上',
    '없는 것 중 하나, 다 모았으면 골드': '重複なし・全部あればゴールド', '내 방 보관함에 담았어요': 'マイルームの保管箱へ', '배치 리셋권 가득': 'シャッフル券がMAX', '가구 모두 보유': '家具コンプリート',
    '일일': 'デイリー', '주간': 'ウィークリー', '반복': 'くり返し', '주간 퀘스트 완료!': 'ウィークリーミッション達成！', '{d}일': '{d}日', '갱신까지 {d}일': '更新まで{d}日',
  });
  const T = P.T;

  const WHEEL_ART = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.6" r="8.700" fill="none" stroke="currentColor" stroke-width="2.200"/><path fill="currentColor" d="M12 13.600V4.900A8.700 8.700 0 0 1 18.150 7.450ZM12 13.600H20.700A8.700 8.700 0 0 1 18.150 19.750ZM12 13.600V22.300A8.700 8.700 0 0 1 5.850 19.750ZM12 13.600H3.300A8.700 8.700 0 0 1 5.850 7.450Z"/><circle cx="12" cy="13.600" r="2.700" fill="#e2347f" stroke="#fff6e8" stroke-width="1.200"/><path d="M8.400 1h7.200L12 7z" fill="#e2347f" stroke="#fff6e8" stroke-width="1.200" stroke-linejoin="round"/></svg>';
  const LIST = [
    { id: 'wheel1', kind: 'wheel', name: '룰렛 이벤트', from: '2026-12-28', to: '2027-01-31', art: WHEEL_ART, n: () => tickets(), open: (x, c) => openWheel(x, c) },
  ];
  P.TD(LIST);
  const MIN = 3;      // 이 라운드 수를 깬 뒤부터 단추가 보이고 이용권이 들어온다
  const ITEM = ['candy', 'lens', 'key'], DAILY = 3, LOW = [100, 600], HIGH = 700, FULL = 200;

  const TABLE = [
    { k: 'g50', p: 32, gold: 50, bg: '#ffd1e1' },
    { k: 'c1', p: 10, coin: 1, bg: '#fff3d6' },
    { k: 'g100', p: 20, gold: 100, bg: '#c9ecdf' },
    { k: 'item', p: 18, bg: '#e2d6ff' },
    { k: 'g300', p: 8, gold: 300, bg: '#ffe08a' },
    { k: 'reset', p: 3, bg: '#cfe8ff' },
    { k: 'c3', p: 2, coin: 3, bg: '#ffc9b5' },
    { k: 'furni', p: 7, high: 1, bg: '#dcefb8' },      // 7 가운데 1 은 HIGH 골드 이상
  ];

  const num = (x) => Math.max(0, Math.floor(Number(x)) || 0);
  const p2 = (n) => String(n).padStart(2, '0');
  const day = (t) => t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate());
  const today = () => day(new Date());
  const past = (d) => { const n = today(); if (d <= n) return d; const lim = new Date(); lim.setDate(lim.getDate() + 2); return d > day(lim) ? n : d; };
  const active = () => { const n = today(); return LIST.filter((x) => x.from <= n && n <= x.to); };
  const wheel = () => ME.cleared() >= MIN && active().find((x) => x.kind === 'wheel') || null;

  function read() {
    if (!P.autoTest) try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.e && typeof o.e === 'object') return o; } catch (e) { /* 처음부터 */ }
    return { v: 1, e: {} };
  }
  const slot = (o, id) => { let s = o.e[id]; if (!s || typeof s !== 'object') s = o.e[id] = {}; s.t = num(s.t); s.d = String(s.d || ''); return s; };
  const save = (o) => { if (!P.autoTest) try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };

  function check() {
    const w = wheel(); if (!w || P.autoTest) return;
    const o = read(), s = slot(o, w.id), n = today();
    if (s.d && past(s.d) !== s.d) { s.d = n; save(o); return; }
    if (s.d >= n) return;
    s.t += DAILY; s.d = n; save(o);
  }
  function give(n) {
    const w = wheel(); if (!w || P.autoTest) return false;
    check();
    const o = read(); slot(o, w.id).t += n; save(o); X.button();
    return true;
  }
  const tickets = () => { const w = wheel(); return w ? slot(read(), w.id).t : 0; };

  function draw() {
    let r = Math.floor(Math.random() * 100), i = 0;
    while (r >= TABLE[i].p) r -= TABLE[i++].p;
    return { i, k: TABLE[i].k, high: TABLE[i].k === 'furni' && r < TABLE[i].high };
  }
  function pool(high) {
    const start = new Set(); for (const r of P.ROOMS || []) for (const q of (r && r.start) || []) start.add(q[0]);
    return (P.FURNI || []).filter((f) => f.price && f.cat !== 'wall' && f.cat !== 'floor' && !start.has(f.id) && (!f.season || (P.season && f.season === P.season.id)) && (high ? f.price >= HIGH : f.price >= LOW[0] && f.price <= LOW[1]));
  }
  const any = (L) => L[Math.floor(Math.random() * L.length)];
  function reward(d) {
    const t = TABLE[d.i], r = { i: d.i };
    if (t.gold) r.gold = t.gold;
    else if (t.coin) r.coin = t.coin;
    else if (t.k === 'item') r.item = any(ITEM);
    else if (t.k === 'reset') { if (Q.tickets() >= Q.MAX) r.gold = FULL; else r.item = 'ticket'; }
    else {
      const all = pool(d.high), left = all.filter((f) => !ME.owns(f.id));
      if (left.length) r.furni = any(left).id; else r.gold = all.length ? any(all).price : FULL;
    }
    return r;
  }
  function spin() {
    const w = wheel(); if (!w || !P.FURNI) return null;
    const o = read(), s = slot(o, w.id); if (s.t < 1) return null;
    const r = reward(draw());
    s.t--; s.got = r; save(o);
    if (r.gold) ME.earn(r.gold); if (r.coin) CO.add(r.coin); if (r.item) ME.give(r.item, 1); if (r.furni) ME.ownAdd(r.furni);
    return r;
  }
  function seen(id) { const o = read(); delete slot(o, id).got; save(o); }

  const TKT = '<svg class="evt" viewBox="0 0 48 36" aria-hidden="true"><path d="M5 3h38a3 3 0 0 1 3 3v7a5 5 0 0 0 0 10v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-7a5 5 0 0 0 0-10V6a3 3 0 0 1 3-3z" fill="#ffc72c" stroke="#fff6e8" stroke-width="2.6" stroke-linejoin="round"/><circle cx="24" cy="18" r="10" fill="#fff6e8" stroke="#a86400" stroke-width="1.6"/><path d="M24 18V8a10 10 0 0 1 8.700 5zM24 18l8.700 5A10 10 0 0 1 24 28zM24 18l-8.700 5a10 10 0 0 1 0-10z" fill="#ff5f9e"/><circle cx="24" cy="18" r="2.600" fill="#a86400"/></svg>';
  const CHAIR = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="12" y="6" width="24" height="24" rx="9" fill="#ff7fb2" stroke="#fff6e8" stroke-width="3"/><rect x="6" y="20" width="10" height="18" rx="5" fill="#ee4e90" stroke="#fff6e8" stroke-width="2.600"/><rect x="32" y="20" width="10" height="18" rx="5" fill="#ee4e90" stroke="#fff6e8" stroke-width="2.600"/><rect x="11" y="28" width="26" height="11" rx="4" fill="#ff9fc6" stroke="#fff6e8" stroke-width="2.600"/><path d="M14 39v5M34 39v5" stroke="#b27c53" stroke-width="4" stroke-linecap="round"/></svg>';
  const at = (h, x, y, s) => h.replace(/^<svg( class="[^"]*")?/, '<svg x="' + (x - s / 2) + '" y="' + (y - s / 2) + '" width="' + s + '" height="' + s + '"');
  const xy = (deg, r) => [+(Math.sin(deg * Math.PI / 180) * r).toFixed(2), +(-Math.cos(deg * Math.PI / 180) * r).toFixed(2)];
  const word = (s, y) => '<text x="0" y="' + y + '" text-anchor="middle" font-size="15" fill="#5a2a58" stroke="#fffdf6" stroke-width="3" paint-order="stroke" style="font-family:var(--jua)">' + s + '</text>';
  function slice(t, i) {
    const a = xy(-22.5, 92), b = xy(22.5, 92);
    let h = '<path d="M0 0L' + a + 'A92 92 0 0 1 ' + b + 'Z" fill="' + t.bg + '" stroke="#fffaf0" stroke-width="2.5" stroke-linejoin="round"/>';
    if (t.gold) h += at(ST.coin, 0, -71, t.gold > 100 ? 32 : t.gold > 50 ? 28 : 24) + word(t.gold, -44);
    else if (t.coin) h += (t.coin > 1 ? at(CO.icon, -9, -68, 22) + at(CO.icon, 9, -68, 22) + at(CO.icon, 0, -74, 24) : at(CO.icon, 0, -71, 27)) + word(t.coin, -44);
    else if (t.k === 'item') h += at(ST.icon('lens'), -12, -67, 22) + at(ST.icon('key'), 12, -67, 22) + at(ST.icon('candy'), 0, -76, 26) + word(1, -44);
    else if (t.k === 'reset') h += at(Q.TICKET, 0, -70, 34) + word(1, -44);
    else h += at(CHAIR, 0, -69, 32) + word(1, -44);
    return '<g transform="rotate(' + (i * 45 + 22.5) + ')">' + h + '</g>';
  }
  const wheelSvg = () => '<svg class="ev-wheel" viewBox="-110 -114 220 224" aria-hidden="true"><ellipse cx="0" cy="6" rx="103" ry="102" fill="#c98e78" opacity=".55"/><circle r="104" fill="#ff9ac2" stroke="#d9638f" stroke-width="2"/><circle r="97" fill="#ffe6cf"/><g class="ev-turn">' + TABLE.map(slice).join('') +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = xy(i * 45, 96.500); return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.600" fill="#fffaf0" stroke="#c97a10" stroke-width="1.600"/>'; }).join('') + '</g>' +
    '<circle r="22" fill="#fff6e8" stroke="#d9638f" stroke-width="3"/><circle r="15" fill="#ffd34a"/><g fill="#4a2b45"><circle cx="-5" cy="-2" r="2.200"/><circle cx="5" cy="-2" r="2.200"/></g><path d="M-3.500 3.500h7L0 8z" fill="#ff8a3c"/><g fill="#ff8fa8" opacity=".85"><ellipse cx="-9.500" cy="4" rx="3" ry="2"/><ellipse cx="9.500" cy="4" rx="3" ry="2"/></g>' +
    '<g class="ev-pin"><path d="M-12 -108Q-12 -113 -6 -113H6Q12 -113 12 -108Q10 -98 2.500 -87Q0 -84 -2.500 -87Q-10 -98 -12 -108Z" fill="#8a62d8" stroke="#fff6e8" stroke-width="3" stroke-linejoin="round"/><circle cx="0" cy="-104" r="3.500" fill="#fff6e8"/></g></svg>';

  const TAP = 400;                              // 이만큼 안에 또 누른 것은 두 번 누른 것으로 보고 넘긴다(ms). 연타해도 이용권이 모르는 새 없어지지 않는다
  let turn = 337.5, run = null, live = null;      // turn: 지금 돌아간 각도(처음에는 첫 칸 가운데). run: 도는 중이면 바로 멈추는 함수. live: 열린 창의 이용권 수를 다시 적는 함수
  const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function openWheel(x, c, back, quiet, more) {
    if (run) run();      // 도는 중에 닫고 다시 열었다
    check();
    if (P.sfx && P.sfx.warm) P.sfx.warm(['tok', 'win']);
    const s = slot(read(), x.id);
    if (s.got) { showGot(x, c, s.got, back); return; }
    const n = s.t, [, m, d] = x.to.split('-').map(Number);
    c.box('<h2>' + x.name + '</h2><div class="ev-top"><span class="u-tag">' + T('{m}월 {d}일까지', { m, d }) + '</span><span class="u-tag ev-n">' + TKT + '<b>' + T('이용권 {n}', { n }) + '</b></span></div><div class="ev-stage">' + wheelSvg() + '</div>' +
      '<div class="u-btns">' + SK.btn(T('돌리기'), 'data-ev="spin"' + (n ? '' : ' disabled')) + '<div class="u-2">' + SK.btn(T('이용권 얻기'), 'data-ev="ways"', { q: 1 }) + SK.btn(T('확률'), 'data-ev="odds"', { q: 1 }) + '</div></div>', 'ev' + (quiet ? ' still' : ''), back);
    const box = c.el.querySelector('.box'), g = box.querySelector('.ev-turn'), pin = box.querySelector('.ev-pin'), t0 = performance.now();
    live = () => { if (!box.isConnected || run || box.classList.contains('ev-stop')) return; const k = tickets(); box.querySelector('.ev-n b').textContent = T('이용권 {n}', { n: k }); box.querySelector('[data-ev=spin]').disabled = !k; };
    g.setAttribute('transform', 'rotate(' + turn + ')');
    box.addEventListener('click', (e) => {
      if (run) { if (e.target.closest('.ev-stage, [data-ev=spin]')) run(true); return; }
      const b = e.target.closest('[data-ev]'); if (!b || b.disabled || box.classList.contains('ev-stop')) return;
      const again = () => openWheel(x, c, back, true);
      if (b.dataset.ev === 'ways') openWays(c, again);
      else if (b.dataset.ev === 'odds') openOdds(c, again);
      else if (!quiet || performance.now() - t0 > TAP) go(x, c, back, box, g, pin);
    });
    if (more && n) go(x, c, back, box, g, pin);
  }
  function go(x, c, back, box, g, pin) {
    X.spinning = true;
    const r = spin(); if (!r) { X.spinning = false; if (wheel()) openWheel(x, c, back, true); else { c.shut(); X.button(); } return; }      // 다른 창에서 다 썼거나 그사이 이벤트가 끝났다
    box.querySelector('[data-ev=spin] span').textContent = T('건너뛰기');
    box.querySelector('.ev-n b').textContent = T('이용권 {n}', { n: tickets() });
    for (const b of box.querySelectorAll('[data-ev]')) b.classList.toggle('ev-off', b.dataset.ev !== 'spin');
    const from = turn, goal = 360 - (r.i * 45 + 22.5 + (Math.random() - 0.5) * 22), to = from + 1800 + ((goal - from) % 360 + 360) % 360, DUR = still() ? 0 : 3600, t0 = performance.now();
    let peg = Math.floor(from / 45), last = 0, raf = 0, over = false, guard = 0;
    const set = (a) => { turn = a; g.setAttribute('transform', 'rotate(' + a.toFixed(2) + ')'); };
    const end = (tap) => {
      if (over || (tap && performance.now() - t0 < TAP)) return; over = true; cancelAnimationFrame(raf); clearTimeout(guard); run = null; set(to); turn = to % 360; pin.removeAttribute('transform');
      X.spinning = false; c.redraw();
      box.classList.add('ev-stop');
      setTimeout(() => { if (box.isConnected) showGot(x, c, r, back); }, 550);
    };
    const step = (t) => {
      if (over) return;
      if (!box.isConnected) { over = true; clearTimeout(guard); run = null; X.spinning = false; c.redraw(); return; }      // 창을 닫았다. 상은 이미 받았고 다음에 열면 보여 준다
      const k = Math.min(1, Math.max(0, (t - t0) / DUR)), a = from + (to - from) * (1 - Math.pow(1 - k, 3.2));
      set(a);
      const p = Math.floor(a / 45);
      if (p !== peg) { peg = p; if (t - last > 45) { last = t; c.pop('tok'); } }
      const off = a / 45 - p; pin.setAttribute('transform', 'rotate(' + (off < 0.3 ? -(1 - off / 0.3) * 17 : 0).toFixed(1) + ' 0 -108)');
      if (k >= 1) { end(); return; }
      raf = requestAnimationFrame(step);
    };
    run = end;
    if (!DUR) end(); else { raf = requestAnimationFrame(step); guard = setTimeout(() => { if (box.isConnected) end(); else step(performance.now()); }, DUR + 300); }      // 화면 갱신이 멈춰도(가려진 창) 끝은 난다
  }
  function face(r) {
    const k = (TABLE[r.i] || {}).k;
    if (r.gold) return [ST.coin, T('골드 {g}', { g: num(r.gold) }), k === 'reset' ? T('배치 리셋권 가득') : k === 'furni' ? T('가구 모두 보유') : ''];      // 가득 차서 골드로 받았으면 까닭을 적는다
    if (r.coin) return [CO.icon, T('코인 {n}개', { n: num(r.coin) })];
    if (r.item) return [ST.icon(r.item), ST.item(r.item).name];
    const f = (P.FURNI || []).find((q) => q.id === r.furni);
    return [CHAIR, f ? f.name : T('가구'), T('내 방 보관함에 담았어요')];
  }
  function showGot(x, c, r, back) {
    const [pic, name, sub] = face(r), n = tickets();
    seen(x.id);
    c.box('<h2>' + T('획득') + '</h2><div class="ev-got"><i class="ev-rays"></i><span class="ev-pic">' + pic + '</span></div><p class="u-big fit1">' + name + '</p>' + (sub ? '<p class="u-note fit1">' + sub + '</p>' : '') +
      (n ? '<div class="ev-top"><span class="u-tag ev-n">' + TKT + '<b>' + T('이용권 {n}', { n }) + '</b></span></div>' : '') + '<div class="u-btns">' + (n ? SK.btn(T('또 돌리기'), 'data-ev="more"') : '') + SK.btn(T('확인'), 'data-ev="ok"', n ? { q: 1 } : undefined) + '</div>', 'ask ev still', back);
    c.pop('win');
    const box = c.el.querySelector('.box'), t0 = performance.now();
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-ev]'); if (b && performance.now() - t0 > TAP) openWheel(x, c, back, true, b.dataset.ev === 'more'); });
    if (r.furni && P.furniThumb) (function paint(n) { if (!box.isConnected) return; let u = ''; try { u = P.furniThumb(r.furni); } catch (e) { /* 다음에 */ }
      if (u) box.querySelector('.ev-pic').innerHTML = '<i style="background-image:url(\'' + u + '\')"></i>'; else if (n < 30) setTimeout(paint, 300, n + 1); })(0);
  }
  const rows = (h) => '<div class="u-list ev-rows">' + h + '</div>';
  function openWays(c, back) {
    const way = (t, n, tab) => SK.row({ btn: tab !== undefined ? 1 : 0, attr: tab !== undefined ? 'data-tab="' + tab + '"' : '', pic: TKT, n: '+' + n, t, end: tab !== undefined ? SK.CHEV : '' });
    c.box('<h2>' + T('이용권 얻기') + '</h2>' + rows(way(T('하루 첫 접속'), DAILY) + way(T('일일 퀘스트 모두 완료'), 2, 0) + way(T('주간 퀘스트 1개 완료'), 2, 1)), 'ev', back);
    c.el.querySelector('.box').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) c.quest(+b.dataset.tab, () => openWays(c, back)); });
  }
  function openOdds(c, back) {
    const line = (pic, t, p, s) => SK.row({ pic, t, s, end: p + '%' }), names = ITEM.map((k) => ST.item(k).name);      // 영어·일본어 이름 셋은 한 줄에 안 들어가 그림으로 적는다
    c.box('<h2>' + T('확률') + '</h2>' + rows(TABLE.slice().sort((a, b) => (a.gold ? 0 : a.coin ? 1 : a.k === 'item' ? 2 : a.k === 'reset' ? 3 : 4) - (b.gold ? 0 : b.coin ? 1 : b.k === 'item' ? 2 : b.k === 'reset' ? 3 : 4) || (a.gold || a.coin || 0) - (b.gold || b.coin || 0)).map((t) => {
      if (t.gold) return line(ST.coin, T('골드 {g}', { g: t.gold }), t.p);
      if (t.coin) return line(CO.icon, T('코인 {n}개', { n: t.coin }), t.p);
      if (t.k === 'item') return line(ST.icon('candy'), T('아이템 하나'), t.p, P.lang === 'ko' ? names.join(' · ') : '<span class="ev-its" role="img" aria-label="' + names.join(', ') + '">' + ITEM.map((k) => ST.icon(k)).join('') + '</span>');
      if (t.k === 'reset') return line(Q.TICKET, T('배치 리셋권'), t.p, T('{n}장이면 골드 {g}', { n: Q.MAX, g: FULL }));
      return line(CHAIR, T('가구 {a}~{b}골드', { a: LOW[0], b: LOW[1] }), t.p - t.high, T('없는 것 중 하나, 다 모았으면 골드')) + line(CHAIR, T('가구 {a}골드 이상', { a: HIGH }), t.high, T('없는 것 중 하나, 다 모았으면 골드'));
    }).join('')), 'ev', back);
  }

  const X = P.event = {
    LIST, TABLE, TKT, active, wheel, check, give, tickets, draw, pool, spin, spinning: false,
    button() {
      const b = document.getElementById('btnEvent'); if (!b) return;
      const L = ME.cleared() >= MIN ? active() : [], n = L.reduce((a, x) => a + (x.n ? x.n() : 0), 0), em = b.querySelector('em');
      b.hidden = !L.length;
      if (L.length && b.dataset.id !== L[0].id) { b.dataset.id = L[0].id; b.querySelector('svg').outerHTML = L[0].art; }      // 그림은 지금 열린 첫 이벤트의 것
      em.textContent = n; em.hidden = !n;
      b.classList.toggle('hey', !!L.length && !slot(read(), L[0].id).o);      // 한 번도 안 연 이벤트는 단추가 가볍게 튄다
    },
    open(c) {
      const L = active();
      if (!L.length) { X.button(); return; }
      const o = read(); for (const x of L) slot(o, x.id).o = 1;
      save(o); X.button();
      if (L.length === 1) { L[0].open(L[0], c); return; }
      const list = () => {
        c.box('<h2>' + T('이벤트') + '</h2>' + rows(L.map((x, i) => { const [, m, d] = x.to.split('-').map(Number); return SK.row({ btn: 1, attr: 'data-i="' + i + '"', pic: x.art, dot: '#8a62d8', n: x.n && x.n() || '', t: x.name, s: T('{m}월 {d}일까지', { m, d }), end: SK.CHEV }); }).join('')), 'ev');
        c.el.querySelector('.box').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) L[+b.dataset.i].open(L[+b.dataset.i], c, list); });
      };
      list();
    },
  };
  const tick = () => { check(); X.button(); if (live) live(); };
  check();
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})();

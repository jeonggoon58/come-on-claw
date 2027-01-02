'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.skin) return;
  const SK = P.skin, ME = P.me, ST = P.store, CO = P.coins, $ = (id) => document.getElementById(id), LIST = P.ROUNDS, TYPES = P.TYPES, CORE = TYPES.filter((t) => !t.secret), SEC = P.secret, T = P.T;      // CORE = 도감을 채우는 쉰두 종(비밀 인형은 세지 않는다)

  const SKEY = 'pocketCrane.sound', RANK = { tok: 0, tap: 1, back: 2, open: 3, no: 4, start: 5, win: 6 };
  let mute = false, ac = null, due = null, popAt = -1e9, touch = -1e9, late = null;
  const dev = () => window.SOFT ? SOFT.audio('fx') : new (window.AudioContext || window.webkitAudioContext)();      // 스테이지와 같은 소리 장치(soft_page.js)
  try { mute = localStorage.getItem(SKEY) === '0'; } catch (e) { /* 무시 */ }
  function setMute(v) { if (P.bgm) P.bgm.pin(); mute = v; try { localStorage.setItem(SKEY, v ? '0' : '1'); } catch (e) { /* 이번 실행 동안만 */ } if (!v) pop(1); }
  const musOff = () => !P.bgm || P.bgm.off(), hush = () => mute && musOff();      // 타이틀의 스피커는 음악과 효과음을 한꺼번에 켜고 끈다. 설정 창에서는 따로
  function setAll(on) { setMute(!on); if (P.bgm) P.bgm.set(on); }
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, () => {
    const l = late; touch = performance.now(); late = null;
    if (mute) return;
    try { ac = ac || dev(); if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } } catch (e) { return; }
    if (l && touch - l.t < 400) pop(l.k);
  }, true);
  function pop(k) {
    if (mute || !P.sfx) return;
    if ((!ac || ac.state !== 'running') && performance.now() - touch > 400) { late = { k, t: performance.now() }; return; }
    const n = typeof k === 'string' ? k : k === 2 ? 'start' : k <= 0.6 ? 'no' : k < 1 ? 'back' : 'tap', rate = n === 'tap' && k > 1 ? 1 + (k - 1) * 0.4 : 1;
    try {
      ac = ac || dev();
      if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }      // 아이폰은 전화나 화면 잠금 뒤에 'interrupted' 가 된다
      popAt = performance.now();
      if (due) { if (RANK[n] >= RANK[due.n]) { due.n = n; due.rate = rate; } return; }
      due = { n, rate };
      setTimeout(() => { const d = due; due = null; if (!mute && !document.hidden) try { P.sfx.play(ac, ac.destination, d.n, { vol: 0.85, rate: d.rate }); } catch (e) { /* 소리가 안 나도 계속한다 */ } }, 0);
    } catch (e) { due = null; }
  }
  window.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button, a[href], [role=button], [data-r], [data-a]');
    if (b && !b.disabled && performance.now() - popAt > 150) pop('tap');
  }, true);
  if (P.sfx) setTimeout(() => P.sfx.warm(['tap', 'open', 'back', 'start', 'no']), 900);
  P.roomPop = pop;      // 방을 넘기는 단추(rooms.js)도 같은 소리를 낸다

  const titleEl = $('title'), lobby = $('lobby'), room = $('myroom');
  const at = new URLSearchParams(location.search).get('at');
  let mode = at === 'lobby' || at === 'room' ? at : 'title', title3 = null, ready = null, logo = null, LB = null;
  if (mode === 'title') {
    const band = (id, colors, horizontal) => '<linearGradient id="' + id + '" x2="' + (horizontal ? 1 : 0) + '" y2="' + (horizontal ? 0 : 1) + '">' + colors.split(' ').map((c,i,a)=>'<stop offset="' + i/(a.length-1) + '" stop-color="#' + c + '"/>').join('') + '</linearGradient>';
    const enamel = band('title-canopy','c02b66 f46698 ff80a5 f64785 cd235d f9588e',true)
      + band('title-trim','fffde9 ffe1be f1aa99 ad4965') + band('title-berry','a72357 f74781 ff658f f12d69 c73061')
      + band('title-custard','dc7a6c ffcb98 ffe4b4 fff3d1 f4aa8c') + band('title-night','291852 4b296f 372460')
      + band('title-gold','fffddd ffe37c ffc343 d57b35') + band('title-counter','f63f79 fe6988 d73667 b12c61')
      + band('title-desk','ed978b ffc9ac ffddbe f6bcab dc968b')
      + band('title-mint','edffe2 a0ecda 6ac7b9 3a887e') + band('title-pin','fffce2 e2abd0 713b60')
      + band('title-lip','fff5e8 ff86ab ef3f77 c22c58');
    let str = '';
    for (let i=0;i<9;i++) {
      const pink=!(i%2), x=(i-4)*43.6+195, y=47+Math.pow((i-4)/4,2)*5;
      str+='<g transform="translate('+x+' '+y+')"><path d="M-22 -6H22V5C22 31 -22 31 -22 5Z" fill="url(#'+(pink?'title-berry':'title-custard')+')" stroke="#bc4a6d" stroke-width=".8"/><path d="M-20 6C-18 25 18 25 20 6" fill="none" stroke="#fffad4" opacity=".33" stroke-width="1.4"/>';
      if (!pink) str+='<circle cy="10" r="7" fill="#ffce80"/><g class="bulb"><circle cy="10" r="21" fill="url(#title-lamp)"/><circle cy="10" r="6.5" fill="#fffef0"/></g><circle cy="10" r="26" fill="url(#title-lamp)" opacity="0"/>';
      str+='</g>';
    }
    titleEl.innerHTML = '<div class="awn"><svg viewBox="0 0 390 74" preserveAspectRatio="none" aria-hidden="true"><defs>'+enamel+
      '<radialGradient id="title-lamp"><stop stop-color="#fff"/><stop offset=".43" stop-color="#fff4ad" stop-opacity=".95"/><stop offset="1" stop-color="#ffda86" stop-opacity="0"/></radialGradient></defs>'+str+
      '<path fill="url(#title-canopy)" d="M-2 -2H392V46Q195 35 -2 46Z"/><path d="M-3 36Q1 4 112 -3M393 36Q388 4 278 -3" fill="none" stroke="#b11c56" stroke-width="6" opacity=".58"/><path d="M-3 32Q1 1 112 -5M393 32Q388 1 278 -5" fill="none" stroke="#ffbdd4" stroke-width="2.6"/>'+
      '<path fill="url(#title-trim)" d="M-2 40Q22 31 89 30C108 30 103 -8 195 -8S282 30 301 30Q368 31 392 40V54Q340 45 195 45Q50 45 -2 54Z"/>'+
      '<path d="M-2 40Q22 31 89 30C108 30 103 -8 195 -8S282 30 301 30Q368 31 392 40" fill="none" stroke="#fff1de" stroke-width="1.8"/>'+
      '<path d="M99 45C118 23 118 -2 195 -2S272 23 291 45Q195 42 99 45Z" fill="url(#title-night)" stroke="#b96475" stroke-width="1.3"/>'+
      '<path d="M199 7C177 5 174 36 195 37Q207 38 212 25C198 33 186 16 199 7Z" fill="url(#title-gold)" stroke="#ffd78a" stroke-width=".6"/>'+
      '<g fill="url(#title-gold)"><circle cx="156" cy="25" r="4"/><circle cx="234" cy="25" r="4"/><circle cx="141" cy="33" r="2"/><circle cx="249" cy="33" r="2"/></g>'+
      '<path d="M-2 51Q53 42 195 44Q337 42 392 51" fill="none" stroke="#ffdfd4" stroke-width="1.5"/></svg></div>' +
      '<div class="sk-logo" role="img" aria-label="' + T('뽑혀라 얍!') + '"></div><button class="sk-round spk" id="btnSpk"></button>' + (P.move && P.move.fresh() ? '<button class="mvb" id="btnMove">' + T('데이터 이전') + '</button>' : '') +
      '<div id="cab"><svg class="dk" viewBox="0 0 390 95" preserveAspectRatio="none" aria-hidden="true">'+
        '<path fill="url(#title-counter)" d="M0 3H390V99H0Z"/><path fill="url(#title-desk)" d="M0 15H390L376 73H14Z"/>'+
        '<rect y="3" width="390" height="13" fill="url(#title-lip)"/><path d="M0 5H390" stroke="#ffedf3" stroke-width=".8"/>'+
        '<path d="M3 20L14 70M387 20L376 70" stroke="#ffced3" stroke-width="2.2"/>'+
        '<rect y="72" width="390" height="11" fill="#aa365b"/><rect y="69" width="390" height="10" fill="url(#title-mint)"/><rect y="69" width="390" height="1" fill="#dffff4"/>'+
        '<path d="M101 99Q101 85 117 85H273Q289 85 289 99" fill="#502859" stroke="#a21a51" stroke-width="2"/><circle cx="29" cy="89" r="5" fill="url(#title-pin)" stroke="#9d3958"/><circle cx="361" cy="89" r="5" fill="url(#title-pin)" stroke="#9d3958"/></svg>' +
      '<svg class="joy" viewBox="0 0 100 108" aria-hidden="true"><defs><radialGradient id="jb" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="#ffc3da"/><stop offset=".25" stop-color="#ff7fb0"/><stop offset=".6" stop-color="#f0397f"/><stop offset="1" stop-color="#b81c60"/></radialGradient></defs><ellipse cx="50" cy="92" rx="48" ry="15" fill="#1d1440"/><ellipse cx="50" cy="87" rx="46" ry="14" fill="#54375e" stroke="#a97890" stroke-width="2"/><ellipse cx="50" cy="86" rx="22" ry="7" fill="#1d1440"/><rect x="41" y="56" width="18" height="31" rx="6" fill="#2b1e5a"/><rect x="45" y="58" width="4" height="26" rx="2" fill="#7d6ac0"/><circle cx="50" cy="38" r="36" fill="url(#jb)"/><ellipse cx="38" cy="22" rx="10" ry="6" fill="#fff" opacity=".8" transform="rotate(-30 38 22)"/></svg>' +
      '</div><button id="btnStart" aria-label="' + T('시작') + '"></button>';
    $('app').classList.add('at-title');
    titleEl.hidden = false;
    logo = { size: P.logo.size(P.lang !== 'ko'), rows: P.logo.bake(P.lang !== 'ko', 1.15) };      // 3D 가 준비되기 전에는 이 그림이 보인다
    for (const b of logo.rows) { const [W, H] = logo.size; b.c.style.cssText = 'position:absolute;left:' + b.x / W * 100 + '%;top:' + b.y / H * 100 + '%;width:' + b.w / W * 100 + '%;height:' + b.h / H * 100 + '%'; titleEl.querySelector('.sk-logo').appendChild(b.c); }
    const spk = $('btnSpk'), show = () => { spk.innerHTML = SK.ic(hush() ? 'off' : 'on'); spk.setAttribute('aria-label', T(hush() ? '소리 켜기' : '소리 끄기')); };
    show();
    spk.addEventListener('click', () => { setAll(hush()); show(); });
    $('btnStart').addEventListener('click', start); if ($('btnMove')) $('btnMove').addEventListener('click', () => openMove());
    if (P.bgm && !musOff()) setTimeout(() => P.bgm.prep('lobby').catch(() => {}), 1200);
  } else show(mode);
  function show(m) {
    mode = m; lobby.hidden = m !== 'lobby'; room.hidden = m !== 'room'; $('hall').hidden = m !== 'lobby'; $('app').classList.toggle('at-room', m === 'room');
    if (m === 'lobby' && LB) LB.show();
    if (P.bgm) P.bgm.play(m);
  }

  const p1 = () => parseFloat(getComputedStyle(probe).width) / 100;          // --p 의 실제 길이
  const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;width:calc(100*var(--p));height:env(safe-area-inset-bottom,0px);padding-top:env(safe-area-inset-top,0px)'; $('app').appendChild(probe);
  let ins = null;
  function measure() { const c = getComputedStyle(probe), p = p1(), sb = parseFloat(c.height) || 0, st = parseFloat(c.paddingTop) || 0; ins = { p, sb, st }; place(); }
  let spot = null;
  function place() {
    const el = titleEl.querySelector('.sk-logo'), en = P.lang !== 'ko'; if (!el) return;
    const p = ins.p, h = $('app').clientHeight / p, awn = 72 + Math.max(0, ins.st / p - 4), deck = h - 82 - ins.sb / p, w = en ? 339 : 343, lh = w * logo.size[1] / logo.size[0], foot = en ? 131 : 0, gap = en ? 10 : 69;
    const need = 330 + lh + foot, k = Math.min(1.025, Math.max(0.6, (deck - awn - gap) / need)), slack = Math.max(0, deck - awn - gap - need * k), bot = deck - gap - foot * k - slack * 0.4;
    const width = w * Math.pow(k,.68);
    spot = { u: p, awn, deck, top: bot - width * logo.size[1] / logo.size[0], bot, k, lw: width };
    for (const [n, v] of [['--awn', awn], ['--cap', awn - 72], ['--lt', spot.top], ['--lw', width], ['--lh', bot - spot.top]]) $('app').style.setProperty(n, v.toFixed(2));
  }
  measure(); addEventListener('resize', () => setTimeout(measure, 60));

  let busy = false;
  document.addEventListener('click', (e) => { if (busy) { e.preventDefault(); e.stopPropagation(); } }, true);      // 막이 지나가는 동안의 두 번째 누름은 다음 화면에 닿지 않는다
  const cover = P.cover;
  function wipe(mid, leave) {
    if (busy) return;
    busy = true;
    if (leave) cover.go(mid); else cover.swap(() => { cover.after(() => { busy = false; }); mid(); settle(3000); });
  }
  let seen = 0;      // 타이틀의 3D 를 그린 횟수
  const drawn = () => mode === 'title' ? seen > 7 : !!ready && (mode === 'room' || LB.full());
  function settle(most) { const t = performance.now(); (function look() { if (drawn() || performance.now() - t > most) cover.done(); else setTimeout(look, 60); })(); }
  let held = false;
  function start() {
    if (held || busy || cover.on()) return;
    if (P.cloud && (P.cloud.state === 'wait' || P.cloud.state === 'back')) {      // 계정의 기록을 읽는 중이면 로딩 화면에서 기다린다
      held = true; pop(1.2);
      cover.swap(() => Promise.race([P.cloud.ready, new Promise((r) => setTimeout(r, 8000))]).then(() => { held = false; if (P.cloud.state !== 'back') begin(); }));
      return;
    }
    begin();
  }
  function begin() {
    if (!ME.name && !cleared() && !AD.on && !ME.told(1) && !busy) { if (!P.tutor || P.tutor.route('&round=1') === '&round=1') P.setUrl('?at=lobby'); go('&round=1'); return; }
    pop(2);
    wipe(() => {
      titleEl.hidden = true; $('app').classList.remove('at-title'); titleEl.innerHTML = '';
      if (title3) { title3.dispose(); title3 = null; } logo = null;
      show('lobby'); P.setUrl('?at=lobby');
      if (ready) cover.after(hail);
    }, 'lobby');
  }

  const typeOf = (o) => TYPES.find((t) => t.id === o.t), nameOf = (o) => o.odd ? P.ODD[o.t].name : typeOf(o).name;
  let G = null; const early = [];      // early: 방이 준비되기 전에 그린 인형. 적어 둔 그림이 없으면 나중에 찍는다
  const pic = (t, st, odd, now) => (G && G.dollIcon && G.dollIcon(t, st, odd, now)) || (!G && P.picPeek ? (early.push([t, odd]), P.picPeek(t, odd)) : '<span class="pic">' + t.icon + '</span>');      // 방이 준비되기 전에는 적어 둔 그림만
  const icon = (o) => '<span class="rd-tint">' + pic(typeOf(o), 1, o.odd, true) + '</span>';
  const face = (k) => { const o = P.look(k); return icon({ t: o.id, st: o.st, odd: o.odd }); };
  const cleared = () => { let n = 0; try { n = parseInt(localStorage.getItem('pocketCrane.round'), 10) || 0; } catch (e) { /* 처음부터 */ } return Math.max(0, Math.min(n, LIST.length)); };
  const AD = P.admin || { on: false, at: -1, can: false }, AP = P.adopt;
  const go = (q, now) => {      // now = 시작 카드에서 왔다: 스테이지가 열리면 바로 시작한다
    if (P.tutor) q = P.tutor.route(q);      // 처음 온 사람의 1-1 앞에는 연습 판(tutor.js)
    const r = /round=(\d+)/.exec(q); try { sessionStorage.setItem('pocketCrane.go', now && !/tutor=1/.test(q) ? q.slice(1) : ''); sessionStorage.setItem('pocketCrane.lbAt', /secret=/.test(q) ? 99 : r ? Math.ceil(r[1] / P.PER) : 0); } catch (e) { /* 지금 기계 앞으로 돌아온다 */ }
    pop('start'); if (P.bgm) P.bgm.fade();
    wipe(() => P.leave('design.html?release=1' + q), true); };
  P.goRound = (i) => openRound(i, LIST[i].st);      // 도감의 '만날 수 있는 곳'(dex_moon.js). 시작 카드를 연다
  const myFace = () => { const own = TYPES.find((t) => P.have(t) > 0); return ME.face && TYPES.some((t) => t.id === P.look(ME.face).id) ? ME.face : own ? own.id : 'chick'; };
  function drawMe() {
    const p = $('prof'), g = $('gold'); if (!p || (P.event && P.event.spinning)) return;      // 룰렛이 도는 동안에는 받은 것을 미리 보이지 않는다
    const l = ME.level();
    p.innerHTML = '<span class="om-ico">' + face(myFace()) + '</span><em>' + l.lv + '</em><b class="fit1">' + (ME.name || T('닉네임')) + '</b><i><u style="width:' + (l.x / l.need * 100).toFixed(0) + '%"></u></i>';
    p.setAttribute('aria-label', T('{name} 레벨 {lv}', { name: ME.name || T('닉네임'), lv: l.lv }));
    g.innerHTML = $('rmGold').innerHTML = ST.money(ME.gold); $('btnRoom').querySelector('.om-ico').innerHTML = face(myFace());      // 내 방의 창에는 내 인형이 보인다
    for (const [id, n] of [['btnBag', ME.fresh(ST.IDS)], ['btnQuest', P.quest.fresh()]]) { const e = $(id).querySelector('em'); e.textContent = n; e.hidden = !n; }
    if (P.event) P.event.button();
    const x = $('nDex'); if (x && P.sets) x.classList.toggle('new', P.sets.due() > 0);      // 받을 세트 상이 있다
  }
  function drawCoin() {
    if (P.event && P.event.spinning) return;
    const c = $('coin'), n = CO.n(), up = CO.extra(), full = CO.full(), t = full ? '' : CO.clock(), w = $('coinWait'), k = CO.text() + up;
    if (c) {
      if (c.dataset.n !== k) { c.dataset.n = k; c.innerHTML = CO.icon + '<span class="lb-t"><b>' + CO.text() + '</b>' + (up ? '<em class="up">+' + up + '</em>' : full ? '' : '<em>' + t + '</em>') + '</span>'; }
      else if (!full && !up) c.querySelector('em').textContent = t;      // 누르는 사이에 속을 통째로 바꾸면 누른 것이 사라진다
      c.setAttribute('aria-label', full ? T('코인 {n}개', { n }) : T('코인 {n}개, 다음 코인까지 {t}', { n, t }));
    }
    if (w && w.dataset.k !== k + t) { w.outerHTML = CO.row('id="coinWait"'); $('coinWait').dataset.k = k + t; }
  }
  function drawNest() { const b = $('nest'), n = P.nest ? P.nest.n() : 0, k = $('rmNest'); if (b) { b.hidden = n < 5; if (n >= 5) { b.innerHTML = ST.coin + '<b>+' + n + '</b>'; b.classList.toggle('full', P.nest.full()); b.setAttribute('aria-label', T('인형 저금통, 골드 {n} 받기', { n })); } } if (k) { k.hidden = n < 5; k.innerHTML = ST.coin + '<b>+' + n + '</b>'; } }      // 로비의 내 방 단추에도 모인 골드가 보인다
  setInterval(drawNest, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && mode === 'lobby' && !busy && ready) { drawMe(); drawNest(); welcome(); } });
  let coinBack = null;
  function openCoin(still, back) {      // back = 시작 카드에서 코인이 모자라 왔다
    coinBack = still === true ? coinBack : back || null;
    openBox('<h2>' + T('코인') + '</h2>' + CO.row('id="coinWait"') + '<div class="u-list">' + (P.bell.can ? P.bell.row('data-a="bell"', true) : '') + (P.pay && P.pay.need() ? P.pay.offer('coin', 'data-a="adcoin"') : '') + (P.daily ? P.daily.swapRow('data-a="swap"') : '') +
      (P.tower ? SK.row({ btn: 1, attr: 'data-a="tower"', pic: SK.ic('tower'), dot: '#3fb79f', t: T('인형 탑 쌓기'), s: P.tower.sub(), end: '<span style="display:flex;flex-direction:column;align-items:flex-end;gap:2px">' + (P.tower.coin() ? T('코인 +1') : '') + '<span class="u-go">' + ST.money(P.tower.PRICE) + '</span></span>' }) : '') + (P.pay && P.pay.has('coin') ? SK.row({ btn: 1, attr: 'data-a="packs"', pic: SK.ic('shop'), dot: '#8a62d8', t: T('충전'), end: SK.CHEV }) : '') + '</div>', still === true ? 'still' : '', coinBack);
    drawCoin();
  }
  function drawLobby() {
    if (P.load) P.load();      // 도감 수와 비밀 기계는 뽑은 인형을 읽어야 안다(방은 더 늦게 읽는다)
    const done = cleared();
    LB = P.makeLobby({ host: lobby, hall: $('hall'), app: $('app'), done, at: AD.at >= 0 ? AD.at : Math.min(done, LIST.length - 1), admin: AD.on, ready: () => !!G, pic: (t, odd, now) => pic(t, 1, odd, now), pop, start: (n, i) => openRound(i, n), map: openMap });
    drawMe(); drawCoin(); drawNest(); drawFar();
    const on = (id, f) => { if ($(id)) $(id).addEventListener('click', f); };
    on('coin', () => openCoin()); on('btnTower', openTower); on('nDex', openAll); on('btnBack', stepBack); on('btnGear', () => openSet()); on('btnRoom', () => toRoom());
    on('btnQuest', () => openQuest()); on('btnShop', () => openStore('shop', 'item')); on('btnBag', () => openStore('bag', 'item'));
    if (P.event) on('btnEvent', openEvent);
    on('prof', () => { if (ME.name) openMe(); else openName(); });
  }
  function drawRoom() {
    const cap = $('cap'), box = document.createElement('div');      // 안내 글자 칸은 room.js 가 잡고 있으므로 그대로 둔다
    box.id = 'rmUi';
    box.innerHTML = '<button id="rmBack" class="sk-round" aria-label="' + T('뒤로, 로비로') + '">' + SK.ic('back') + '</button><span id="rmGold" class="st-gold"></span><button id="nest" class="sk-cream" hidden></button>' +
      '<div id="rmBar"><button id="btnCam" class="side sk-cream" aria-label="' + T('방 사진 찍기') + '">' + SK.ic('cam') + '<span class="fit1">' + T('사진') + '</span></button><button id="btnDeco" class="sk-btn">' + SK.ic('deco') + '<span class="fit1">' + T('꾸미기') + '</span></button><button id="btnFurni" class="side sk-cream">' + SK.ic('shop') + '<span class="fit1">' + T('상점') + '</span></button></div>';
    room.insertBefore(box, cap);
    $('rmBack').addEventListener('click', stepBack);
    $('btnDeco').addEventListener('click', () => openDeco());
    $('btnFurni').addEventListener('click', () => openStore('shop', 'furni'));
    $('btnCam').addEventListener('click', () => { if (!ready || !P.roomPhoto) return; if (P.fontReady) P.fontReady(T('{name}의 방', { name: ME.name }) + T('내 방') + (P.deco ? P.deco.rooms[P.deco.at].name : '')).then(openPhoto); else openPhoto(); });
    $('nest').addEventListener('click', () => { const n = P.nest ? P.nest.take() : 0; if (!n) return; pop(2); drawNest(); tell(T('인형 저금통'), '<div class="gs-got"><span>' + ST.coin + '<u>+' + n + '</u></span></div>' + line(T('최대 {h}시간 누적', { h: P.nest.HOURS })), T('받기')); });
  }
  let then = null;      // 방에 들어간 다음 할 일(새 방으로 넘기기, 꾸미기 열기, 새 인형 인사). 방이 아직 준비 중이면 준비된 뒤에
  function toRoom(f) {
    if (mode === 'room') { if (f) f(); return; }
    if (busy) { setTimeout(() => toRoom(f), 200); return; }
    pop('open'); then = f || null;
    wipe(() => { show('room'); P.setUrl('?at=room'); drawNest(); if (ready) { ready.refit(); cover.after(inRoom); } });
  }
  function inRoom() { const f = then; then = null; if (f && mode === 'room' && ready) f(); }
  function toLobby() { pop(0.8); wipe(() => { show('lobby'); P.setUrl('?at=lobby'); drawMe(); drawNest(); cover.after(hail); }); }
  let soon = (/[?&]play=(tower|quests)/.exec(location.search) || [])[1];      // 스테이지에서 코인이 떨어져서 왔다(round_moon.js)
  function drawFar() {      // 로비의 '인형 탑' 단추 위에 달까지 남은 거리
    const b = $('btnTower'); if (!b || !P.tower) return;
    (b.querySelector('.tw-far') || b.appendChild(Object.assign(document.createElement('i'), { className: 'tw-far' }))).textContent = P.tower.sub();
  }
  function noRoom(t) { if (document.querySelector('#loading:not([hidden]) .failbox')) openBox('<h2>' + t + '</h2><p class="u-note">' + T('게임을 불러오지 못했습니다<br>인터넷 연결을 확인하세요') + '</p>'); }
  function openTower() {
    if (!P.tower || mode !== 'lobby') return;
    if (!ready) { soon = 'tower'; noRoom(T('인형 탑')); return; }      // 방이 준비되면 연다(roomReady)
    P.tower.open({ host: $('app'), face, snd: (k) => pop(k), buzz: (ms) => P.feel(ms), done: () => { drawMe(); drawCoin(); drawFar(); setTimeout(welcome, 300); } });
  }
  let hello = null;
  function meetNew() {
    const L = AP.take(), U = Array.from(new Set(L)), put = []; if (!L.length) return;
    if (P.deco) for (const k of L.slice(0, 6)) if (P.deco.adopt(k)) { put.push(k); ready.build(); }
    openBox('<h2>' + T('새 인형!') + '</h2><div class="ad n' + Math.min(U.length, 4) + '">' + U.slice(0, 8).map((k) => '<div><span class="om-ico">' + face(k) + '</span><b class="fit1">' + P.lookName(k) + (L.filter((q) => q === k).length > 1 ? ' x' + L.filter((q) => q === k).length : '') + '</b><i class="bts">' + AP.row(AP.NEED) + '</i></div>').join('') + '</div>' + (U.length > 8 ? '<p class="u-note ad-n">+' + (U.length - 8) + '</p>' : '') +
      line(T(put.length === L.length ? '단추 4개 완성' : '나머지는 보관함에')) + btns((put.length ? SK.btn(T('보러 가기'), 'data-a="meet"') : '') + SK.btn(T('확인'), 'data-x', put.length ? { q: 1 } : undefined)), 'adopt');
    pop(2); after = () => setTimeout(welcome, 260);
    hello = () => {      // 방에 가서 새 인형이 인사한다
      const d = ready.dolls().slice(-1)[0], c = $('cap'); if (d) { d.poke = 1; P.roomLove(d); }
      if (c) c.textContent = T('{name} 입주', { name: P.lookName(put[put.length - 1]) });
    };
  }
  drawRoom(); drawLobby(); if (mode === 'lobby') LB.show(); if (P.season) P.season.dress($('app'), 'lobby'); ME.on(drawMe); CO.on(drawCoin); if (P.daily) P.daily.on(drawMe); if (P.cloud) P.cloud.on(() => { if (P.cloud.state === 'out' || P.cloud.state === 'err') setTimeout(welcome, 600); });
  let capT = 0;
  new MutationObserver(() => { const c = $('cap'); c.classList.toggle('on', !!c.textContent); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), 3000); }).observe($('cap'), { childList: true, characterData: true, subtree: true });

  function openDeco(tab) {
    if (mode === 'lobby') { toRoom(() => openDeco(tab)); return; }      // 로비의 상점에서 가구를 산 뒤 '꾸미기'
    if (!ready || !P.deco || room.classList.contains('deco')) return;
    room.classList.add('deco'); pop(1.2);
    const end = () => { room.classList.remove('deco'); drawMe(); }, fin = end;
    P.deco.open(ready, { app: $('app'), icon: pic, face, snd: pop, tab, done: fin, again: () => { end(); openDeco(); }, shop: (t, from) => { end(); openStore('shop', t || 'furni', () => { shut(); openDeco(from === 'doll' ? 'seat' : from); }); } });
  }

  const popEl = $('pop');
  const line = (t) => '<p class="u-note fit1">' + t + '</p>', hero = (h) => '<div class="u-hero">' + h + '</div>', btns = (h) => '<div class="u-btns">' + h + '</div>';
  const goldGot = (n) => '<span class="st-gold">' + ST.coin + '<b>+' + n.toLocaleString() + '</b></span>';
  const tell = (title, body, label, cls) => openBox('<h2>' + title + '</h2>' + body + btns(SK.btn(label, 'data-x')), cls || 'ask');
  const closeBtn = '<button class="sk-round x" data-x aria-label="' + T('닫기') + '">' + SK.ic('x') + '</button>';
  let after = null, up = null;                      // 창이 닫힌 뒤 할 일, 한 단계 위의 창
  function openBox(h, cls, back) { up = back || null; popEl.innerHTML = '<div class="box u ' + (cls || '') + '">' + (up ? '<button class="sk-round x bk" data-back aria-label="' + T('뒤로') + '">' + SK.ic('back') + '</button>' : '') + (/^ask/.test(cls || '') ? '' : closeBtn) + h.replace('<h2>', '<h2 class="fit1">') + '</div>'; popEl.hidden = false; if (cls !== 'still') pop('open'); }
  let owe = false;      // 창이 열려 있어서 미룬 알림이 있다(welcome)
  function shut() { popEl.hidden = true; popEl.innerHTML = ''; const f = after; after = null; if (f) f(); else if (owe) setTimeout(welcome, 260); }
  popEl.addEventListener('click', (e) => {
    const ask = popEl.querySelector('.box.ask');
    if ((e.target === popEl && !ask) || e.target.closest('[data-x]')) { pop(0.8); shut(); return; }
    if (e.target.closest('[data-back]')) { stepBack(); return; }
    const at = e.target.closest('[data-r],[data-a],[data-n],[data-f],[data-t],[data-mt],[data-l],[data-hand],[data-set],[data-sr],[data-qt],[data-qc]'); if (!at) return;
    const D = at.dataset;
    if (D.a === 'admin') { AD.set(!AD.on); pop(1.2); keepSet(); wipe(() => location.reload(), true); }
    else if (D.a === 'newroom') { const i = +D.i; after = null; shut(); toRoom(() => { if (P.roomTurn) P.roomTurn(i); }); }
    else if (D.a === 'meet') { after = null; shut(); toRoom(hello); }
    else if (D.a === 'lang') { pop(1.1); openLang(); }
    else if (D.l) setLang(D.l);
    else if (D.qt) { P.quest.tab(at); pop(1.1); }
    else if (D.qc) P.quest.collect(at, () => { pop(2); drawMe(); });
    else if (D.r) openRound(+D.r, LIST[D.r].st, () => openMap(LIST[D.r].st));
    else if (D.sr) openRound(+D.sr, 99, () => openMap(99));
    else if (D.a === 'play') playRound();
    else if (D.a === 'secret') { pop(1.1); openMap(99); }
    else if (D.a === 'tower') { shut(); openTower(); }
    else if (D.a === 'season') openStore('shop', 'furni', () => shut(), 'season');
    else if (D.n) { const q = $('nick'); q.value = D.n; pop(1.3); }
    else if (D.f) {      // 고른 인형이 바로 무대에 올라온다
      ME.setFace(D.f); pop(1.3); popEl.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === at));
      const h = popEl.querySelector('.pf-hero'), m = h.querySelector('.me'), S = sides(D.f); m.innerHTML = whole(D.f); m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); h.querySelectorAll('.s0,.s1').forEach((e, i) => { e.innerHTML = S[i] || ''; });
    }
    else if (D.mt) { pop(1.1); popEl.querySelectorAll('[data-mt]').forEach((x) => x.setAttribute('aria-selected', String(x === at))); popEl.querySelector('.pf-log').hidden = D.mt !== 'log'; popEl.querySelector('.me-f').hidden = D.mt !== 'face'; }
    else if (D.t) { dlTop = popEl.querySelector('.dl').scrollTop; popEl.hidden = true; popEl.innerHTML = ''; openDex(+D.t); after = null; dexBack = true; }
    else if (D.a === 'snd') { setMute(!mute); at.setAttribute('aria-checked', String(!mute)); }
    else if (D.a === 'mus') { const on = musOff(); if (P.bgm) P.bgm.set(on); pop(1); at.setAttribute('aria-checked', String(on)); }
    else if (D.a === 'feel') { P.feel.set(!P.feel.on); pop(1); at.setAttribute('aria-checked', String(P.feel.on)); }
    else if (D.a === 'bell') { pop(1); P.bell.press(at, 'data-a="bell"'); }
    else if (D.a === 'swap') { if (P.daily && P.daily.press()) { pop(2); openCoin(true); } }
    else if (D.a === 'adcoin') P.pay.watch('coin', () => CO.add(P.pay.ADS.coin.n)).then((ok) => { if (ok) pop(2); if (ok && $('coinWait')) openCoin(true); });
    else if (D.a === 'packs') openStore('shop', 'pack', () => openCoin(), 'coin');
    else if (D.a === 'paytest') { P.pay.setTest(!P.pay.test); pop(1.2); openSet(true); }
    else if (D.a === 'adset') P.pay.choose().catch(() => {});
    else if (D.a === 'restore') { at.disabled = true; P.pay.press('restore').then((m) => { if (at.isConnected) { at.disabled = false; const n = popEl.querySelector('.u-say'); if (n) n.innerHTML = m[0]; } }); }
    else if (D.hand) { try { localStorage.setItem('pocketCrane.hand', D.hand); } catch (e) { /* 이번에만 안 바뀐다 */ } pop(1.2); openSet(true); }
    else if (D.set) claimSet(+D.set, +D.k, at);
    else if (D.a === 'share') sharePhoto();
    else if (D.a === 'title') toTitle();
    else if (D.a === 'tutor') go('&tutor=1&stage=1');
    else if (D.a === 'move') openMove(openSet);
    else if (D.a === 'privacy' || D.a === 'support') legal(D.a);
    else if (D.a === 'story') { tale = { n: +D.st, p: 0 }; pop(1.1); openTale(); }
    else if (D.act === 'tale' || D.a === 'tale') { if (++tale.p < P.stageOf(tale.n).story.length) openTale(); else openMap(tale.n); pop(1.1); }
    else if (D.a === 'name') openName();
    else if (D.a === 'dice') { $('nick').value = nick(); pop(1.3); }
    else if (D.a === 'nameok') saveName();
  });
  const SAVE = { on: '계정에 저장됩니다', out: '이 기기에만 저장됩니다', err: '이 기기에만 저장됩니다', wait: '저장 기록 확인 중' };
  const hand = () => { try { return localStorage.getItem('pocketCrane.hand') === 'r' ? 'r' : 'l'; } catch (e) { return 'l'; } };
  function openSet(still) {
    const mine = ' <span class="u-tag">' + T('나만') + '</span>', L = [['restore', '구매 복원', P.pay && P.pay.mode === 'live'], ['adset', '광고 동의', P.pay && P.pay.choice], ['title', '처음 화면', true], ['privacy', '개인정보 처리방침', true], ['support', '문의', true]].filter((x) => x[2]);
    openBox('<h2>' + T('설정') + '</h2><div class="u-list">' + [['mus', '음악', !musOff()], ['snd', '효과음', !mute]].map((r) => SK.row({ t: T(r[1]), end: SK.sw(r[2], 'data-a="' + r[0] + '"', T(r[1])) })).join('') + (P.feel.can ? SK.row({ t: T('진동'), end: SK.sw(P.feel.on, 'data-a="feel"', T('진동')) }) : '') + (P.bell.can ? P.bell.row('data-a="bell"') : '') +
      SK.row({ btn: 1, attr: 'data-a="lang"', t: P.lang === 'ko' ? '언어 설정' : T('언어'), end: '<span class="u-val">' + P.LANGS[P.lang] + SK.CHEV + '</span>' }) + SK.row({ t: T('조이스틱'), end: SK.seg([['l', T('왼쪽')], ['r', T('오른쪽')]], hand(), (v) => 'data-hand="' + v + '"', T('조이스틱 자리')) }) +
      SK.row({ btn: 1, attr: 'data-a="tutor"', t: T('튜토리얼'), end: SK.CHEV }) + (P.move ? SK.row({ btn: 1, attr: 'data-a="move"', t: T('데이터 이전'), end: SK.CHEV }) : '') +
      (AD.can ? SK.row({ t: T('관리자 모드') + mine, end: SK.sw(AD.on, 'data-a="admin"', T('관리자 모드')) }) : '') + (P.pay && P.pay.canTest ? SK.row({ t: T('광고 미리보기') + mine, end: SK.sw(P.pay.test, 'data-a="paytest"', T('광고 미리보기')) }) : '') + '</div>' +
      (P.cloud && P.cloud.state ? '<p class="u-note fit1">' + T(SAVE[P.cloud.state] || SAVE.wait) + '</p>' : '') + '<div class="u-links">' + L.map((x) => '<button data-a="' + x[0] + '">' + T(x[1]) + '</button>').join('') + '</div><p class="u-note u-say fit1"><span class="u-ver">' + T('버전 {v}', { v: P.VERSION }) + '</span></p>', still === true ? 'still' : '');
  }
  function openLang() {
    P.langFont();
    openBox('<h2>' + (P.lang === 'ko' ? '언어 설정' : T('언어')) + '</h2><div class="u-list lg-l" role="radiogroup">' + Object.keys(P.LANGS).map((k) => SK.row({ btn: 1, cls: k === P.lang ? 'on' : '', attr: 'role="radio" aria-checked="' + (k === P.lang) + '" lang="' + k + '" data-l="' + k + '"', t: P.LANGS[k], end: k === P.lang ? SK.DONE : '' })).join('') + '</div>', 'lg', () => openSet());
    const L = popEl.querySelector('.lg-l'), on = L.querySelector('.on'); L.scrollTop = on.offsetTop - L.offsetTop - (L.clientHeight - on.offsetHeight) / 2;
  }
  function openMove(back) { P.move.open({ box: openBox, pop, back, leave: () => wipe(() => { P.setUrl('?at=lobby'); location.reload(); }, true) }); }
  function legal(n) { pop(1.1); keepSet(); if (P.bgm) P.bgm.fade(); wipe(() => { location.href = 'legal/' + n + '.html?in=1&lang=' + P.lang; }, true); }
  const keepSet = () => { try { sessionStorage.setItem('pocketCrane.set', '1'); } catch (e) { /* 창이 안 열릴 뿐이다 */ } };
  function setLang(l) { if (l === P.lang || !P.setLang(l)) return; pop(1.3); keepSet(); wipe(() => location.reload(), true); if (window.LOADING) LOADING.say(l); }

  let tale = null;
  function openTale() {
    const h = SK.tale('story', tale.n, tale.p, icon).replace(/data-act="tale"/g, 'data-a="tale"');      // 로비에서 다시 볼 때는 마지막 쪽의 단추가 '닫기' 다
    openBox(tale.p < P.stageOf(tale.n).story.length - 1 ? h : h.replace(/(<span class="fit1">)[^<]*(<\/span><\/button><\/div><\/div>)$/, (m, a, b) => a + T('닫기') + b), 'ask', () => openMap(tale.n));
  }
  const storyBtn = (n) => btns(SK.btn(T('스토리'), 'data-a="story" data-st="' + n + '"', { q: 1 }));
  function openMap(n) {
    if (n === 99) { openBox('<h2>' + P.SECRET.name + '</h2><p class="u-note fit1">' + T('올 클리어 보상: 은하 유니콘') + '</p>' + SK.few(SEC.ROUNDS, SEC.cleared(), (i) => 'data-sr="' + i + '"') + storyBtn(99), 'map'); return; }
    openBox(SK.plate(n, cleared()) + SK.grid(LIST, cleared(), (i) => 'data-r="' + i + '"', n) + storyBtn(n), 'map');
    const now = popEl.querySelector('.rg-c.now'), g = popEl.querySelector('.rg');
    if (now) g.scrollTop = Math.max(now.parentNode.offsetTop - g.offsetTop - 120, 0);
  }
  let card = null;      // { i 라운드, n 스테이지(99 비밀 기계), back }
  function openRound(i, n, back) {
    card = { i, n, back };
    const S = n === 99, o = (S ? SEC.ROUNDS : LIST)[i], nm = S ? SEC.name(i) : P.roundName(i), fresh = i >= (S ? SEC.cleared() : cleared()), ch = S ? null : P.CHAPTERS[o.ch], tip = S ? o.tip : ch.tip || (i % P.PER < 5 && (P.STAGES[n - 1].rule || {}).tip || ''), w = ME.worth(S ? 1000 + i : i, !S && fresh), z = w.prize;
    const got = [[ST.coin, w.gold + (z ? z.gold : 0)], [CO.icon, z ? z.coin : 0]].concat(z && z.big ? [[P.quest.TICKET, 1]].concat(z.items.map((k) => [ST.icon(k), 1])) : []).filter((x) => x[1]).map((x) => '<span>' + x[0] + '+' + x[1] + '</span>').join('');
    const nt = S || !P.tutor || i > cleared() ? '' : P.tutor.note(i, LIST, icon(o), tip);      // 처음 나오는 것은 그림과 한 줄로(tutor.js). 여기서 시작하면 스테이지의 카드를 안 거친다
    openBox('<h2>' + (S ? P.SECRET.name : P.STAGES[n - 1].name) + '</h2><div class="u-list"><div class="rc-top" style="background-image:url(' + P.stageArt(n, 320, 170, 190) + ')"><b>' + nm + '</b>' + (o.boss ? '<em>' + SK.GIFT + T('도전 라운드') + '</em>' : '') + '<span class="rc-d">' + Array.from({ length: o.count || 1 }, () => '<i>' + icon(o) + '</i>').join('') + '</span>' + (fresh ? '' : '<u>' + SK.checkSvg() + '</u>') + '</div>' +
      '<div class="u-big fit1">' + T('{name} 뽑기', { name: o.count > 1 ? T('{name} {n}개', { name: nameOf(o), n: o.count }) : nameOf(o) }) + '</div><div class="u-stars" role="img" aria-label="' + T('별 {all}개 중 {n}개 남음', { all: o.tries, n: o.tries }) + '"><span class="rd-stars">' + '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>'.repeat(o.tries) + '</span></div>' +
      (nt && nt !== ' ' ? nt : '') + SK.row({ pic: SK.ic('flag'), dot: S ? P.SECRET.hue : P.STAGES[n - 1].hue, t: S ? o.name : ch.name, s: tip ? tip.replace(/<br>/g, ' ') : '', cls: 'rc-r' }) + '<div class="rc-got">' + got + '</div></div>' +
      btns(SK.btn(T('{r} 라운드 시작', { r: nm }), 'data-a="play"', { ic: 'play', cost: AD.on ? '' : '<span class="u-cost" aria-label="' + T('코인 1개') + '">' + CO.icon + '1</span>' })), 'rc', back);
  }
  function playRound() {
    const c = card;
    if (!AD.on && CO.n() <= 0) { pop('no'); openCoin(false, () => openRound(c.i, c.n, c.back)); return; }
    if (c.n !== 99 && LB && LB.front && LB.front.n === c.n) LB.front.el.classList.add('lb-dip');      // 막이 내려오는 동안 집게가 내려간다
    popEl.hidden = true; popEl.innerHTML = ''; go((c.n === 99 ? '&secret=' : '&round=') + (c.i + 1), true);
  }

  function openEvent() {
    P.event.open({ el: popEl, pop, shut, box: (h, cls, back) => openBox(h, cls, back), redraw: () => { drawMe(); drawCoin(); },
      quest: openQuest });
  }
  function openQuest(tab, back) { openBox('<h2>' + T('퀘스트') + '</h2>' + P.quest.html(tab), 'qst', back); drawMe(); }
  function openStore(kind, tab, from, cat) {
    openBox('<h2>' + T(kind === 'shop' ? '상점' : '가방') + '</h2><div></div>', 'store', from);
    ST.reset();
    const o = { cat, snd: pop, thumb: (id) => P.furniThumb ? P.furniThumb(id, ready) : '', go: (to, t) => { if (to === 'shop') openStore('shop', t === 'furni' ? 'furni' : 'item', () => openStore('bag', t === 'furni' ? 'furni' : 'item')); else { shut(); openDeco('furni'); } } };
    ST[kind](popEl.querySelector('.box>div'), tab, o); if (kind === 'bag') ME.bagSeen(ST.IDS);
  }

  const NA = ['달콤', '말랑', '배고픈', '수상한', '삐진', '용감한', '졸린', '신난', '새콤', '퍼펙트'], NB = ['집게', '젤리', '곰돌이', '토끼', '별사탕', '솜뭉치', '요정', '선장', '박사', '냥이'];
  const EA = ['Sleepy', 'Sunny', 'Fuzzy', 'Hungry', 'Grumpy', 'Speedy', 'Brave', 'Shady', 'Tiny', 'Jolly'], EB = ['Claw', 'Jelly', 'Bear', 'Bunny', 'Candy', 'Puff', 'Fairy', 'Pilot', 'Panda', 'Kitty'];
  const JA = ['ふわふわ', 'もこもこ', 'きらきら', 'ころころ', 'ぽかぽか', 'まんまる', 'のんびり', 'わくわく', 'ねむい', 'げんきな'], JB = ['アーム', 'ゼリー', 'くま', 'うさぎ', 'ねこ', 'ペンギン', 'わたあめ', 'はかせ', 'たんてい', 'こだぬき'];
  const any = (a) => a[Math.floor(Math.random() * a.length)], nick = () => P.NICKS && P.NICKS.length ? any(P.NICKS) : P.lang === 'ja' ? any(JA) + any(JB) : P.lang === 'ko' ? any(NA) + any(NB) : any(EA) + ' ' + any(EB);
  function openName() {
    const L = []; while (L.length < 4) { const n = nick(); if (!L.includes(n)) L.push(n); }
    openBox('<h2>' + T(ME.name ? '닉네임 변경' : '닉네임') + '</h2>' +
      '<div class="nk"><input id="nick" maxlength="' + P.nameMax + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="' + T('닉네임') + '" placeholder="' + T('최대 8자') + '" value="' + ME.name + '"><button data-a="dice" aria-label="' + T('랜덤') + '">' + DICE + '</button></div>' +
      '<div class="nk-l">' + L.map((n) => '<button data-n="' + n + '">' + n + '</button>').join('') + '</div><p class="u-note fit1 nk-e"></p>' + btns(SK.btn(T('확인'), 'data-a="nameok"')), ME.name ? 'name' : 'ask name', ME.name ? openMe : toTitle);
    $('nick').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) saveName(); });
  }
  const DICE = '<svg viewBox="0 0 24 24"><rect x="3.500" y="3.500" width="17" height="17" rx="4.500" fill="#fff" stroke="#e2407f" stroke-width="2.200"/><g fill="#e2407f"><circle cx="8.300" cy="8.300" r="1.700"/><circle cx="15.700" cy="8.300" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8.300" cy="15.700" r="1.700"/><circle cx="15.700" cy="15.700" r="1.700"/></g></svg>';
  let named = false;      // 방금 이름을 지었다: 계절 선물은 다음에 로비로 올 때(창이 줄줄이 뜨지 않게)
  function saveName() {
    const q = $('nick'); if (!q) return;
    if (!ME.clean(q.value)) { popEl.querySelector('.nk-e').textContent = T('닉네임을 입력하세요'); pop(0.6); return; }
    const first = !ME.name;
    ME.setName(q.value); q.blur(); pop(2); shut();
    if (first) { named = true; welcome(); }
  }
  let touring = null;
  const hail = () => setTimeout(welcome, 160);
  function welcome() {
    const dex = $('dex'); if (P.tower && P.tower.on) return; if (mode !== 'lobby' || P.autoTest) return;
    owe = !popEl.hidden || !!(dex && !dex.hidden && dex.offsetParent); if (owe) return;      // 다른 창이 열려 있으면 닫힌 뒤에 한다
    if (busy || cover.on()) { cover.after(hail); return; }      // 덮여 있으면 걷힌 다음에
    if (!ME.name) { openName(); return; }
    if (P.lobbyTour && P.tutor && P.tutor.tourDue()) {      // 처음 온 사람: 삐아리가 로비를 한 바퀴 보여 준다(coach.js)
      P.tutor.toured(); touring = P.lobbyTour($('app'), { face: () => face('chick'), snd: pop, done: () => { touring = null; pop(1); welcome(); } }); return;
    }
    const r = ME.back(); if (!r) { news(); return; }
    let gold = r.gold; const gifts = {}; for (const u of r.ups) { gold += u.gold; if (u.item) gifts[u.item] = (gifts[u.item] || 0) + 1; }
    tell(T('받지 않은 보상'), '<div class="gf">' + goldGot(gold) + '<span class="u-tag hot">Lv.' + r.now.lv + '</span></div><div class="gf-i">' + Object.keys(gifts).map((k) => '<span>' + ST.icon(k) + 'x' + gifts[k] + '</span>').join('') + '</div>' + line(T('클리어한 라운드 {n}개', { n: r.n })), T('받기'), 'ask name'); pop(2);
  }

  function news() {
    const next = () => { after = () => setTimeout(welcome, 260); };
    if (P.move && P.move.done()) { tell(T('이전 완료'), P.move.card(), T('확인')); next(); return; }
    if (P.cloud && (P.cloud.state === 'out' || P.cloud.state === 'err')) {
      let told = true; try { told = !!sessionStorage.getItem('pocketCrane.outTold'); sessionStorage.setItem('pocketCrane.outTold', '1'); } catch (e) { /* 알리지 않는다 */ }
      if (!told) { tell(T('저장 안내'), hero(SK.ic('lock')) + line(T('창을 닫으면 기록이 사라질 수 있습니다')), T('확인')); next(); return; }
    }
    if (ME.refunded) ME.refundTold();      // 없어진 아이템은 골드로 돌려줬다(me.js). 1.0 전의 저장에만 있는 일이라 창은 띄우지 않는다
    const D = P.deco, n = D && !AD.on ? D.opened() : 0;
    if (D && D.moved) D.tellMoved();      // 1.0 전의 방에서 옮겨 왔다. 이것도 창은 띄우지 않는다
    const late = P.pay ? P.pay.late() : []; if (late.length) { tell(T('구매 완료'), hero(SK.ic('shop')) + '<p class="u-note two">' + late.join(', ') + '</p>', T('확인')); next(); return; }
    if (n > 1 && n > D.told) {
      D.tellOpen();
      openBox('<h2>' + T('새 방 해금!') + '</h2>' + hero(SK.ic('home')) + '<p class="u-big fit1">' + D.rooms[n - 1].name + '</p>' + btns(SK.btn(T('보러 가기'), 'data-a="newroom" data-i="' + (n - 1) + '"') + SK.btn(T('확인'), 'data-x', { q: 1 })), 'ask'); next(); pop(2); return;
    }
    const S = P.season;
    if (S && !named && cleared() > 0 && S.due()) {      // 계절마다 한 번: 계절 물건 하나를 드린다
      const id = S.take(), f = P.FURNI.find((x) => x.id === id), u = P.furniThumb ? P.furniThumb(id, ready) : '';
      if (f) {
        openBox('<h2>' + T('{s} 선물', { s: S.name }) + '</h2><div class="sn-g"><i style="background-image:url(\'' + u + '\')"></i></div><p class="u-big fit1">' + f.name + '</p>' + line(T('{s} 가구 {m}월 {d}일까지 판매', { s: S.name, m: S.end.m, d: S.end.d })) + btns(SK.btn(T('받기'), 'data-x') + SK.btn(T('상점'), 'data-a="season"', { q: 1 })), 'ask'); next(); pop(2); return;
      }
    }
    if (SEC && SEC.due) {
      SEC.seen();
      openBox('<h2>' + T('비밀 기계 해금!') + '</h2><div class="sc-n"><span class="om-ico none">' + icon(SEC.ROUNDS[0]) + '</span></div>' + btns(SK.btn(T('보러 가기'), 'data-a="secret"') + SK.btn(T('확인'), 'data-x', { q: 1 })), 'ask'); next(); pop(2); return;
    }
    if (AP && ready && AP.due().length) { meetNew(); return; }
    if (P.daily && cleared() > 0 && P.daily.due()) {      // 하루 한 번. 첫 판을 깬 뒤부터
      const h = P.daily.take();
      if (h) { tell(T('출석 보상'), h, T('받기'), 'ask gift'); next(); pop(2); return; }
    }
    LB.unveil();      // 더 알릴 것이 없다: 새 기계의 천이 걷히거나 막대가 차오른다
  }

  const looksAll = () => { let n = 0; const L = []; for (const t of P.dexList()) { const have = P.have(t); if (!have) continue; const o = ME.looks(t.id, have); if (!t.secret) n++; L.push(...Object.keys(o).sort()); } return { n, L }; };
  const whole = (k) => { const o = P.look(k); return pic(TYPES.find((t) => t.id === o.id), 1, o.odd, true); };
  const sides = (cur) => { const L = []; for (const t of TYPES) { const n = P.have(t), o = n ? ME.looks(t.id, n) : {}; for (const k in o) if (o[k] > 0 && k !== cur) L.push([o[k], k]); } return L.sort((x, y) => y[0] - x[0]).slice(0, 2).map((x) => whole(x[1])); };
  function openMe(tab, still) {
    const l = ME.level(), a = looksAll(), sum = TYPES.reduce((n, t) => n + P.have(t), 0), cur = myFace(), done = cleared(), art = P.lobbyArt, own = AP ? Object.values(AP.all()).reduce((n, v) => n + v, 0) : 0;
    openBox('<h2>' + T('내 정보') + '</h2>' + P.profile.html({
      me: whole(cur), side: sides(cur), name: ME.name, rank: ME.rank(l.lv), lv: l, gift: ME.giftOf(l.lv + 1), tab: tab === 'face' ? tab : 'log',
      log: [[P.profile.FLAG, done + '/' + LIST.length, '라운드', done / LIST.length], [P.profile.CLAW, sum, '뽑은 인형', null], [art.dex, a.n + '/' + CORE.length, '도감', a.n / CORE.length],
        [art.room, own, '내 방 인형', null], [art.tower, T('{n}층', { n: P.tower ? P.tower.best : 0 }), '탑 최고 기록', null]],
      faces: a.L.map((k) => '<button data-f="' + k + '" class="om-ico' + (k === cur ? ' on' : '') + '" aria-label="' + P.lookName(k) + '">' + face(k) + '</button>').join(''),
    }), 'me' + (still ? ' still' : ''));
  }

  let dexBack = false, dlTop = 0;
  function openAll() {
    if (!G || !G.dexCard) { pend = -2; noRoom(T('도감')); return; }
    const a = looksAll();
    let seen = []; try { const s = JSON.parse(localStorage.getItem('pocketCrane.dexSeen')); if (Array.isArray(s)) seen = s; } catch (e) { /* 무시 */ }
    const card = (t) => {      // 그림 · 이름 · 단추. 못 만난 친구는 그림자와 ??? 만
      const n = P.have(t), two = n && P.ODD[t.id] && ME.looks(t.id, n)[t.id + '*'];
      return '<button type="button" class="u-cell' + (n ? n >= 10 ? ' best' : '' : ' lock') + '" data-t="' + TYPES.indexOf(t) + '"><i class="u-pic om-ico' + (n ? '' : ' none') + '">' + pic(t) + '</i>' + (two ? '<i class="om-ico dl-two">' + pic(t, 1, true) + '</i>' : '') + '<b class="fit1">' + (n ? t.name : '???') + '</b>' + (n ? '<s class="bts">' + AP.row(AP.btn(t.id)) + '</s>' + (seen.includes(t.id) ? '' : '<em class="u-tag hot">NEW</em>') : '') + '</button>';
    };
    const head = (hue, name, n) => '<h3 style="--h:' + hue + '"><span class="fit1">' + name + '</span>' + (n ? '<small>' + n + '</small>' : '') + '</h3>';
    const secret = (t) => SK.row({ btn: 1, attr: 'data-t="' + TYPES.indexOf(t) + '"', cls: 'dl-sc' + (P.have(t) ? '' : ' none'), pic: pic(t), t: P.have(t) ? t.name : '???', s: SEC.open() ? T('비밀 기계에서 획득') : T('스테이지 1~5 인형 수집'), more: '<i class="u-bar"><u style="width:' + SEC.met() / SEC.total * 100 + '%"></u></i>', end: SEC.met() + '/' + SEC.total });
    openBox('<h2>' + T('도감') + '</h2><p class="u-note fit1 dl-w">' + T('인형') + ' <b>' + a.n + '/' + CORE.length + '</b></p><div class="u-list u-grid dl" style="--c:4">' + P.STAGES.map((s, k) => {
      const L = TYPES.filter((t) => t.home === k + 1);
      return L.length ? head(s.hue, s.name, L.filter((t) => P.have(t) > 0).length + '/' + L.length) + (P.sets ? P.sets.html(k + 1) : '') + L.map(card).join('') : '';
    }).join('') + (SEC ? head(P.SECRET.hue, T('비밀 인형')) + TYPES.filter((t) => t.secret).map(secret).join('') : '') + '</div>', 'map');
    popEl.querySelector('.dl').scrollTop = dlTop; dlTop = 0;
  }
  let over = null;
  const overOff = () => { over.remove(); over = null; pop(0.8); };
  function claimSet(s, k, at) {
    const m = P.sets.of(s).marks[k], g = P.sets.claim(s, k); if (over) return;
    over = document.createElement('div'); over.className = 'pop';
    over.innerHTML = '<div class="box u ask"><h2 class="fit1">' + T(g ? '세트 보상 획득!' : m.ok ? '수령 완료' : '세트 보상') + '</h2>' + (m.ok ? '' : '<div class="gs-got">' + P.sets.pics(m.gift) + '</div>') + line(T('{stage} 인형 {n}종 수집 시', { stage: P.STAGES[s - 1].name, n: m.at })) + btns(SK.btn(T('확인'), 'data-x')) + '</div>';
    over.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) overOff(); });
    popEl.after(over); pop(g ? 2 : 1.1);
    if (g) { at.closest('.gs-bar').outerHTML = P.sets.html(s); drawMe(); }
  }
  let shot = null;
  function openPhoto() {
    let c; try { c = P.roomPhoto(ready, P.deco ? P.deco.rooms[P.deco.at].name : '', ME.name); } catch (e) { return; }
    openBox('<h2>' + T('찰칵!') + '</h2><img class="ph" alt="' + T('내 방 사진') + '" src="' + c.toDataURL('image/jpeg', 0.9) + '">' + line(T('길게 눌러 저장')) + btns(SK.btn(T('공유'), 'data-a="share" hidden')), 'pho'); pop(2);
    shot = null;
    c.toBlob((b) => { if (!b) return; try { shot = new File([b], 'come-on-claw.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [shot] })) popEl.querySelector('[data-a=share]').hidden = false; } catch (e) { shot = null; } }, 'image/jpeg', 0.92);
  }
  function sharePhoto() { if (shot) navigator.share({ files: [shot] }).catch((e) => { if (e && e.name !== 'AbortError') { const b = popEl.querySelector('[data-a=share]'); if (b) b.hidden = true; } }); }      // 공유를 막아 둔 곳에서는 단추를 감추고, 길게 누르기로 저장한다

  const dexEl = $('dex'), body = $('dexBody');
  let di = 0, pend = -1;
  function openDex(i) {
    if (!G || !G.dexCard) { pend = i; noRoom(T('도감')); return; }        // 방이 아직 준비 중이면 준비되는 대로 연다
    di = (i + TYPES.length) % TYPES.length;
    const t = TYPES[di], n = P.have(t);
    body.innerHTML = G.dexCard({ t, i: di, n, tr: P.TRAITS[t.trait], icon: pic(t, 1, false, true) });
    dexEl.hidden = false; pop('open');
  }
  dexEl.addEventListener('click', (e) => {
    const s = e.target.closest('[data-step]'), g = e.target.closest('[data-go]');
    if (e.target.closest('[data-secret]')) { $('dexClose').click(); if (!popEl.hidden) shut(); openMap(99); }
    else if (g) { $('dexClose').click(); if (!popEl.hidden) shut(); P.goRound(+g.dataset.go); }
    else if (s) openDex(P.dexNext(di, +s.dataset.step));
    else if (e.target === dexEl || e.target.id === 'dexClose') { dexEl.hidden = true; pop(0.8); if (dexBack) { dexBack = false; openAll(); } else if (owe) setTimeout(welcome, 260); }
  });

  function stepBack() {
    if (busy || cover.on()) return true;
    if (touring) { touring.end(); return true; }
    if (over) { overOff(); return true; }
    if (P.tower && P.tower.back()) return true;
    if (room.classList.contains('deco')) { const d = $('app').querySelector('[data-d=done]'); if (d) d.click(); return true; }
    if (!dexEl.hidden) { $('dexClose').click(); return true; }
    if (!popEl.hidden) {
      pop(0.8); if (up) up(); else shut();
      return true;
    }
    if (mode === 'room') { toLobby(); return true; }
    if (mode !== 'lobby') return false;
    pop(0.8); toTitle();
    return 'go';
  }
  function toTitle() { if (P.bgm) P.bgm.fade(); wipe(() => P.hop('index.html'), true); }
  P.onBack(stepBack);

  P.roomInset = () => ({ t: Math.round(62 * ins.p + ins.st), b: Math.round(104 * ins.p + ins.sb) });
  let qn = 0, qt = 0, qs = -1;
  function pace(dt) {
    qt += dt;
    if (++qn < 90) return;
    if (qs < 0) qs = 0;
    else if (qn / qt < 46 && qs < 2) { qs++; ready.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qs === 1 ? 1.5 : 1.2)); }
    qn = qt = 0;
  }
  P.roomOver = (dt) => {
    if (mode === 'lobby') return true;      // 로비에서는 방을 그리지 않는다(배터리와 60fps)
    if (ready && dt > 0) pace(dt);
    if (mode !== 'title' || !title3) return false;
    title3.frame(cover.full() ? (seen < 8 ? 0.004 : 0) : dt); seen++; return true;      // 덮여 있는 동안에는 첫 자세로 기다렸다가, 걷히면 집게가 토끼를 뽑아 올린다
  };
  P.roomScale = 0.64;
  P.roomReady = (R) => {
    ready = R;
    R.scene.traverse((o) => { if (o.isHemisphereLight) o.intensity = 1.95; });      // 시안의 밝고 진한 색
    if (P.deco) P.deco.mood(R.scene);
    G = Object.assign(R.G, {}); P.initUI(G); G.picWait = () => mode === 'lobby' && LB.busy();
    drawMe(); LB.ready(); for (const a of early) G.dollIcon(a[0], 1, a[1], 0);
    if (pend >= 0) openDex(pend); else if (pend === -2) openAll();
    pend = -1;
    if (mode === 'room' && then) cover.after(inRoom);
    if (soon && mode === 'lobby') { const go = soon; soon = ''; P.setUrl('?at=lobby'); if (go === 'tower') openTower(); else { $('btnQuest').click(); welcome(); } } else welcome();      // 다른 알림은 그 창을 닫은 뒤에 뜬다
    try { if (sessionStorage.getItem('pocketCrane.set')) { sessionStorage.removeItem('pocketCrane.set'); if (mode === 'lobby' && popEl.hidden) openSet(); } } catch (e) { /* 창이 안 열릴 뿐이다 */ }      // 언어를 바꾸고 돌아왔다
    if (mode === 'title') {
      try { title3 = P.makeTitle({ lamps: titleEl.querySelectorAll('.bulb'), THREE: R.THREE, renderer: R.renderer, canvas: R.canvas, lay: () => spot, logo, logoOn: () => { const el = titleEl.querySelector('.sk-logo'); if (el) el.style.opacity = 0; } }); } catch (e) { title3 = null; }      // 못 만들면 구운 로고만 보인다
      $('btnStart').addEventListener('pointerdown', (e) => { if (title3) title3.tap(e.clientX, e.clientY); });      // 누른 인형은 통 튄다
    }
  };
  P.roomLove = (d) => {
    if (mode !== 'room' || !ready) return;
    const v = d.cy === undefined ? new ready.THREE.Vector3(d.x, d.by + d.r * 2.5 * P.roomScale, d.z) : new ready.THREE.Vector3(d.cx, d.cy + d.r * 1.5 * P.roomScale, d.cz); v.project(ready.camera);
    const b = ready.canvas.getBoundingClientRect(), a = $('app').getBoundingClientRect(), el = document.createElement('div');
    el.className = 'love'; el.style.left = (b.left - a.left + (v.x + 1) / 2 * b.width) + 'px'; el.style.top = (b.top - a.top + (1 - v.y) / 2 * b.height) + 'px';
    el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11.5 2 8a5.2 5.2 0 0 1 10-2 5.2 5.2 0 0 1 10 2c0 3.5-2 7-10 13z" fill="#f0397f" stroke="#fff" stroke-width="1.4"/><ellipse cx="7.5" cy="8" rx="2" ry="1.4" fill="#fff" opacity=".8" transform="rotate(-35 7.5 8)"/></svg>';
    $('app').appendChild(el); setTimeout(() => el.remove(), 1500); pop(1.6);
  };
  P.homeOn = true;      // 여기까지 오지 못하면 html 의 script 가 안내를 띄운다(oops.js)
  settle(4000);      // 처음 열 때(loading.js 의 boot 이 덮어 두었다)
})();

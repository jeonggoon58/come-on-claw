'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function' || typeof P.initClaw !== 'function' || !P.ROUNDS || !P.quest || !P.me || !P.store || !P.initItems || !P.coins) return;
  if (P.tutor && P.tutor.on) return;      // 연습 판(tutor.js)
  const KEEP = (location.search.match(/[?&](release=1|off=[\w,%]+)/g) || []).map((s) => s.slice(1));
  const link = (page, first) => { const l = (first ? [first] : []).concat(KEEP); return page + (l.length ? '?' + l.join('&') : ''); };
  const ROOM_URL = link('index.html', 'at=lobby'), SK = P.skin, Q = P.quest, ME = P.me, ST = P.store, CO = P.coins, AD = P.admin || { on: false, see() {} };
  const KEY = 'pocketCrane.round', cover = P.cover || { go: (f) => f(), done() {} };      // 로딩 화면(cover.js). 시험 화면에는 없다
  const T = P.T;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = T('라운드 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }

  const CSS =
    '.om #hud .brand,.om #hud .tag,.om #coins{display:none}' +
    '#omCard,#omMenu{position:absolute;left:0;top:0;width:100%;height:100%;z-index:12;display:flex;align-items:center;justify-content:center;background:rgba(20,15,38,.72)}' +
    '.rd-tint{display:inline-flex}.rd-stars{display:inline-flex;gap:1px;vertical-align:middle}.rd-stars svg{width:15px;height:15px;display:block;fill:#FFC53D;stroke:#E08A00;stroke-width:1.6;stroke-linejoin:round}' +
    '.rd-stars svg.off{fill:rgba(90,74,130,.16);stroke:rgba(90,74,130,.38)}';

  let api = null;
  const baseUI = P.initUI;
  P.initUI = function (G) {
    const r = baseUI(G);
    if (r !== false) { try { api = setup(G); } catch (e) { api = null; warn(e); } }
    return r;
  };
  const baseClaw = P.initClaw;
  P.initClaw = function (G) {
    const r = baseClaw(G);
    if (r !== false && api) { try { api.hookGrab(); } catch (e) { api.kill(e); } }
    return r;
  };

  function setup(G) {
    const { THREE, scene, state, dolls, TYPES, CH_X, CH_Z, clearInput } = G;
    const $ = (id) => document.getElementById(id), hud = $('hud'), app = $('app'), coinsEl = $('coins');
    const baseSpawn = G.spawnDolls, basePopup = G.showPopup, baseRefresh = G.refreshUI;
    const SEC = !!(P.secret && P.secret.now), LIST = SEC ? P.secret.ROUNDS : P.ROUNDS, N = LIST.length, rname = (i) => SEC ? P.secret.name(i) : P.roundName(i), nth = (i) => SEC ? 1000 + i : i;
    const typeOf = (o) => TYPES.find((t) => t.id === o.t);
    const nameOf = (o) => o.odd ? P.ODD[o.t].name : typeOf(o).name;
    const what = (o) => (o.count > 1 ? T('{name} {n}개', { name: nameOf(o), n: o.count }) : nameOf(o)).replace(/ /g, '\u00a0');
    const icon = (o) => '<span class="rd-tint">' + ((G.dollIcon && G.dollIcon(typeOf(o), 1, o.odd, true)) || esc(typeOf(o).icon)) + '</span>';
    const stars = (n, all) => {
      let h = '<span class="rd-stars" role="img" aria-label="' + T('별 {all}개 중 {n}개 남음', { all, n }) + '">';
      for (let k = 0; k < all; k++) h += '<svg viewBox="0 0 24 24"' + (k < n ? '' : ' class="off"') + '><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.1l-5.7 3.2 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>';
      return h + '</span>';
    };
    const SP = 'M12 2.600c.7 0 1.300.4 1.600 1l1.900 3.900 4.300.6c1.500.2 2.100 2 1 3.100l-3.100 3 .7 4.300c.3 1.500-1.300 2.600-2.600 1.900L12 18.400l-3.800 2c-1.300.7-2.900-.4-2.600-1.900l.7-4.300-3.100-3c-1.100-1.100-.5-2.900 1-3.100l4.300-.6 1.900-3.900c.3-.6.900-1 1.600-1z';
    const lives = (n, all, was) => {
      let h = '<span class="rd-stars" role="img" aria-label="' + T('별 {all}개 중 {n}개 남음', { all, n }) + '">';
      for (let k = 0; k < all; k++) { const on = '<path class="b" d="' + SP + '"/><path class="g" d="M7.600 9.200c.9-.2 1.800-.3 2.400-1.400"/>'; h += '<i class="lv' + (k < n ? '' : ' off') + '"><svg viewBox="0 0 24 24">' + (k < n ? on : '<path class="o" d="' + SP + '"/>') + '</svg>' + (k >= n && k < was ? '<svg class="gone" viewBox="0 0 24 24">' + on + '</svg>' : '') + '</i>'; }
      return h + '</span>';
    };

    const style = document.createElement('style');
    style.textContent = CSS;
    const sheet = document.querySelector('link[href*="stage.css"]');      // 새 모양(stage.css)이 이 기본 모양을 덮어쓰게 그 앞에 둔다
    if (sheet) sheet.before(style); else document.head.appendChild(style);
    const make = (tag, id, cls, parent, before) => {
      const el = document.createElement(tag);
      el.id = id; if (cls) el.className = cls;
      parent.insertBefore(el, before || null);
      return el;
    };
    const backBtn = make('button', 'omBack', 'sk-round', hud);
    backBtn.type = 'button'; backBtn.setAttribute('aria-label', T('뒤로, 로비로')); backBtn.innerHTML = SK.ic('back');
    const goalEl = make('span', 'omGoal', '', hud);
    const lifeEl = make('div', 'omLife', '', $('stage'));
    const menuBtn = make('button', 'omMenuBtn', '', hud);
    menuBtn.type = 'button'; menuBtn.setAttribute('aria-label', T('메뉴 열기')); menuBtn.className = 'sk-round';
    menuBtn.innerHTML = SK.ic('pause');
    try { document.documentElement.classList.toggle('hand-r', localStorage.getItem('pocketCrane.hand') === 'r'); } catch (e) { /* 왼쪽 그대로 */ }      // 조이스틱 자리(설정 창에서 고른다)
    const cardEl = make('div', 'omCard', 'om-ov', app), menuEl = make('div', 'omMenu', 'om-ov', app);
    if (P.season) P.season.dress(app, 'stage');
    cardEl.hidden = menuEl.hidden = true;
    const markers = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.1, 14), new THREE.MeshBasicMaterial({ color: 0x79dfcf })); m.rotation.x = Math.PI; m.visible = false; scene.add(m); return m; });

    const guide = P.makeGuide ? P.makeGuide(G) : null;      // 첫 스테이지의 안내선(guide_moon.js)
    let cheer = null;      // 이번에 받은 응원 도장(gifts.js)
    let hint = false;      // 안내선이 처음 보일 때 한 번 알려 준다
    let live = true, mode = 'boot', idx = 0, used = 0, bonus = 0, fresh = false, target = null, goals = [], had = 0, tell = 0, gains = [], lit = [], show = false, idleAt = -1, shownAt = 0, chipKey = '', lifeOf = -1, lifeN = 0, cardKind = '', menuOpen = false, mem = 0, paid = null, items = null, tale = null, started = false, want = null, coach = 0, coachAt = null, lose = {};      // coach = 첫 판 길잡이(1 옮기기, 2 겨누기, 3 잡기), lose = 이번 판에 놓친 까닭의 수. started = 코인을 낸 판, want = 코인이 없어 못 한 것
    const cleared = () => {
      if (G.autoTest) return mem;
      if (SEC) return Math.max(mem, P.secret.cleared());
      let v = mem;
      try { v = Math.max(v, parseInt(localStorage.getItem(KEY), 10) || 0); } catch (e) { /* 저장을 못 쓰는 환경 */ }
      return Math.min(Math.max(v, 0), N);
    };
    const ghost = G.ghost = () => !G.autoTest && mode !== 'dead' && (idx > cleared() || (SEC && !P.secret.real()));
    const TALE = 'pocketCrane.adminTale'; let tales = ''; try { tales = sessionStorage.getItem(TALE) || ''; } catch (e) { /* 이 화면에서만 */ }
    const saw = (st) => tales.includes('.' + st + '.');
    const heard = (st) => SEC ? P.secret.told(1) : ME.told(st);
    function sawTale(st) { if (!ghost()) { if (SEC) P.secret.tell(1); else ME.tellOf(st); return; } tales += '.' + st + '.'; try { sessionStorage.setItem(TALE, tales); } catch (e) { /* 다음에 또 보인다 */ } }
    function saveCleared(n) {
      mem = Math.max(mem, n);
      if (SEC) { P.secret.clear(n - 1); return; }
      if (!G.autoTest) try { localStorage.setItem(KEY, String(Math.max(n, cleared()))); } catch (e) { /* 무시 */ }
    }
    function kill(e) {
      live = false; mode = 'dead'; state.paused = false; if (guide) guide.kill(); if (clock) clock.kill();
      for (const el of [cardEl, menuEl, goalEl, lifeEl, menuBtn, backBtn, $('itBar')]) if (el) el.remove();
      for (const m of markers) m.visible = false;
      document.body.classList.remove('om');
      warn(e); cover.done(); if (window.OOPS) OOPS.show('run');
    }

    const inBox = (d) => !!d && dolls.indexOf(d) >= 0;
    const clock = P.initClock ? P.initClock(G) : null, again = () => { if (clock) clock.reset(); };      // 별 하나에 30초. 새로 잡을 차례가 되면 again()
    let quick = false;      // 로비의 시작 카드에서 왔다
    let from = null;      // 누를 때 목표마다 출구까지의 거리. 못 뽑았어도 2.5cm 넘게 끌려왔으면 알려 준다
    const toExit = (d) => Math.hypot(Math.max(d.x - CH_X, 0), Math.max(CH_Z - d.z, 0));
    const remain = () => goals.filter(inBox);
    const left = () => Math.max(LIST[idx].tries + bonus - used, 0);
    function chip() {
      const o = LIST[idx], now = performance.now(), grew = gains.filter((t) => t <= now);
      if (grew.length) { gains = gains.filter((t) => t > now); lit = lit.concat(grew); }
      const n = left() - gains.length, rest = remain().length;
      const won = mode === 'wait' || (mode === 'card' && cardKind === 'won');
      const key = idx + '/' + n + won + rest;
      if (key === chipKey) return;
      chipKey = key;
      goalEl.innerHTML = '<span class="om-ico">' + icon(o) + (o.count > 1 ? '<s>' + (o.count - rest) + '/' + o.count + '</s>' : '') + '</span><em class="rd-n sk-pill" aria-label="' + T('라운드 {r}', { r: rname(idx) }) + '">' + rname(idx) + '</em><b class="fit1">' + esc(nameOf(o)) + '</b>';
      const all = Math.max(n, o.tries), was = lifeOf === idx ? lifeN : n; lifeOf = idx; lifeN = n;
      lifeEl.className = !won && n <= 1 ? 'last' : ''; lifeEl.style.setProperty('--n', all);
      lifeEl.innerHTML = lives(n, all, was);
      if (grew.length) lifeEl.classList.add('grew');
      lit = lit.filter((t) => now - t < 1100);
      if (lit.length) lifeEl.querySelectorAll('.lv').forEach((e, k) => { const t = lit[k - n + lit.length]; if (k < n && t) { e.classList.add('new'); e.style.setProperty('--at', (t - now).toFixed(0) + 'ms'); } });      // 다시 그려도 앞 별의 반짝임이 끊기지 않게
    }

    function goTo(i) {
      if (SEC || LIST[i].st === P.stageNow) { begin(i); return; }
      mode = 'boot'; live = false;
      cover.go(() => P.hop(link('design.html', 'round=' + (i + 1))));
    }
    function openTale(kind, n, then) {
      tale = { kind, n, p: 0, then };
      drawTale();
      cardEl.hidden = false; mode = 'intro'; clearInput(); chip();
    }
    function drawTale() { cardEl.classList.remove('won'); cardEl.innerHTML = (tale.kind === 'end' ? confetti() : '') + box(SK.tale(tale.kind, tale.n, tale.p, icon) + (tale.kind === 'story' && tale.p < P.stageOf(tale.n).story.length - 1 ? '<div class="u-links"><button type="button" data-act="skiptale">' + T('건너뛰기') + '</button></div>' : ''), tale.kind === 'end' ? '' : 'leave'); shownAt = performance.now(); }
    function begin(i, ready_) {      // ready_ = 코인을 이미 냈다(다시 도전): 시작 카드 없이 바로
      started = !!ready_; lose = {}; from = null; coach = 0; look(null);
      idx = i; used = 0; bonus = 0; gains = []; lit = []; tell = 0; idleAt = -1; chipKey = ''; again();
      const o = LIST[i];
      items.begin(nth(i)); if (!SEC) AD.see(i); if (P.adopt) P.adopt.clear();
      show = !SEC && i < 2; markers.forEach((m) => m.scale.setScalar(i === 0 && !SEC ? 1.45 : 1));      // 첫 판에는 목표 표시를 크게
      clearInput();
      target = P.buildRound(G, o);
      goals = G.targets.slice(); had = goals.length;
      if (G.dollIcon) for (const k of new Set(G.dolls.map((d) => d.type))) G.dollIcon(k, 1, false, 1);      // 나올 수 있는 인형의 그림은 카드를 보는 동안 만들어 둔다
      if (o.odd) for (const d of goals) { d.odd = true; P.tintDoll(d.mesh, o.t); }
      G.view.target = 0; G.view.elTarget = G.view.el0;
      mode = 'play'; chip();
      if (G.autoTest && !G.autoCard) return;      // 자동 시험은 시작 카드를 건너뛴다
      if (/[?&](round|secret)=\d+/.test(location.search)) P.setUrl(location.search.replace(/([?&](?:round|secret)=)\d+/, '$1' + (i + 1)));
      const st = SEC ? 99 : o.st;
      if (!G.autoTest && !heard(st) && !(ghost() && saw(st))) { openTale('story', st, () => { sawTale(st); intro(); }); return; }
      if (ready_) cardEl.hidden = true; else intro();
    }
    function intro() {
      if (!quick) { openCard('intro'); return; }
      quick = false; cardEl.hidden = true; cardKind = 'intro'; mode = 'intro';
      (cover.after || ((f) => f()))(() => { if (live && mode === 'intro') try { pay('go'); } catch (e) { kill(e); } });
    }

    const stage = () => SEC ? 99 : LIST[idx].st;      // 비밀 기계는 끝까지 온 사람의 것이라 뒤 스테이지로 친다
    let resting = false;
    function rest(f) {
      if (resting) return;
      const p = P.pay ? P.pay.auto(stage()) : null;
      if (!p) { f(); return; }
      resting = true;
      p.then(() => { resting = false; if (live) try { f(); } catch (e) { kill(e); } });
    }
    function pay(act) {
      if (!CO.spend()) { want = { act, from: cardKind === 'empty' && want ? want.from : cardKind }; openCard('empty'); return; }
      if (P.pay) P.pay.spent(stage());
      cardEl.hidden = true;
      if (act === 'go') { started = true; mode = 'play'; idleAt = -1; hint = !SEC && idx > 0 && idx < 3; coach = !SEC && idx === 0 && cleared() === 0 && !G.autoTest && !(P.tutor && P.tutor.done()) ? 1 : 0; if (idx === P.PER && fresh20()) { G.toast(T('화면을 끌면 옆에서 보임')); state.toastT = 3.5; } }
      else begin(idx, true);
    }
    const fresh20 = () => cleared() <= P.PER;      // 2스테이지 첫 라운드를 아직 깨지 않았다
    const coinIn = () => { const n = CO.n(); return CO.icon + '<b>' + CO.text() + '</b>' + (CO.extra() ? '<em>+' + CO.extra() + '</em>' : ''); };
    const coinPill = () => '<div class="cn-pill" aria-label="' + T('코인') + '">' + coinIn() + '</div>';
    const cost = () => AD.on ? '' : '<span class="u-cost" aria-label="' + T('코인 1개') + '">' + CO.icon + '1</span>';
    const towerRow = () => {      // 탑 쌓기: 달(50층)까지 남은 층과 오늘의 코인(tower.js 의 저장)
      let o = null; try { o = JSON.parse(localStorage.getItem('pocketCrane.tower')); } catch (e) { /* 아직 안 해 봤다 */ }
      const best = Math.max(0, Math.floor(o && o.best) || 0), n = new Date(), two = (v) => String(v).padStart(2, '0'), day = n.getFullYear() + '-' + two(n.getMonth() + 1) + '-' + two(n.getDate());
      const s = best > 50 ? T('달 너머 {n}층', { n: best - 50 }) : best === 50 ? T('{f} 도착', { f: T('달') }) : T('{f}까지 {n}층', { f: T('달'), n: 50 - best });
      return SK.row({ btn: 1, attr: 'data-act="tower"', pic: SK.ic('tower'), dot: '#3fb79f', t: T('인형 탑 쌓기'), s, end: '<span style="display:flex;flex-direction:column;align-items:flex-end;gap:2px">' + (o && o.d >= day && o.c ? '' : T('코인 +1')) + '<span class="u-go">' + P.store.money(20) + '</span></span>' });      // 20 = tower.js 의 PRICE
    };
    let askBell = false;      // 알림을 아직 켜지 않은 앱에서만 줄이 보인다
    function emptyDraw() {
      const n = CO.n(), q = (s) => cardEl.querySelector(s), go = q('[data-act=start]');
      if (!go) return;
      q('h2').textContent = n ? T('코인 도착') : T('코인 부족');
      q('.u-row.big').outerHTML = CO.row('');
      go.hidden = !n;
      const sw = q('.u-list'), h = n ? '' : (P.pay ? P.pay.offer('coin', 'data-act="adcoin"') : '') + (P.daily ? P.daily.swapRow('data-act="swap"') + (P.daily.free() ? SK.row({ btn: 1, attr: 'data-act="quests"', pic: SK.ic('quest'), dot: '#ee3483', t: T('일일 퀘스트'), s: T('코인 보상'), end: SK.CHEV }) : '') : '') +
        towerRow() + (n || !askBell ? '' : P.bell.row('data-act="bell"', true));
      sw.hidden = !!n; if (sw.dataset.h !== h) { sw.dataset.h = h; sw.innerHTML = h; }      // 초마다 다시 그리면 누르던 단추가 사라진다
    }
    CO.on(() => {
      if (cardEl.hidden) return;
      const p = cardEl.querySelector('.cn-pill'); if (p) p.innerHTML = coinIn();
      if (cardKind === 'empty') emptyDraw();
    });

    const box = (inner, back) => '<div class="om-box u">' + (back ? '<button type="button" class="sk-round x bk" data-act="' + back + '" aria-label="' + T('뒤로') + '">' + SK.ic('back') + '</button>' : '') + inner.replace('<h2>', '<h2 class="fit1">') + '</div>';
    const confetti = () => {
      const C = ['#ff5f9e', '#ffc72c', '#7fdcc6', '#b79bf0', '#fff3e0'];
      let h = '<div class="cf" aria-hidden="true">';
      for (let i = 0; i < 26; i++) h += '<i style="left:' + (i * 37 % 100) + '%;background:' + C[i % 5] + ';animation-delay:-' + (i * 0.37 % 2.6).toFixed(2) + 's;animation-duration:' + (2.2 + i % 4 * 0.45) + 's"></i>';
      return h + '</div>';
    };
    const snd = document.getElementById('btnSound'), sndOff = () => !!snd && snd.getAttribute('aria-label') === T('소리 켜기');
    let redo = false;      // 성공 카드의 '한 번 더'(adoptHtml 이 켠다)
    function openCard(kind) {
      const o = LIST[idx];
      let h = '';
      const head = '<h2>' + T(kind === 'won' ? '{r} 클리어' : '{r} 실패', { r: rname(idx) }) + '</h2>', hero = '<div class="u-hero">' + icon(o) + '</div>';
      const note = (t) => '<p class="u-note fit1">' + t + '</p>';
      if (kind === 'empty') {
        askBell = !!P.bell && P.bell.can && !P.bell.on;
        h = '<h2></h2>' + CO.row('') + '<div class="u-list"></div><div class="u-btns">' + SK.btn(T('시작'), 'data-act="start"', { cost: cost() }) + SK.btn(T('나가기'), 'data-act="home"', { q: 1, ic: 'home', href: ROOM_URL }) + '</div>';
      } else if (kind === 'intro') {
        const tip = SEC ? o.tip : idx === 0 ? T('바늘이 가운데일 때 잡기') : idx % 5 === 0 ? P.CHAPTERS[o.ch].tip || P.theme.rule.tip : idx === 1 ? T('별 인형을 뽑으면 별 +2') : idx === 2 ? T('귀나 꼬리보다 몸통') : idx === 3 ? T('돌아오는 집게도 조종 가능') : '';
        const nt = !SEC && !G.autoTest && P.tutor ? P.tutor.note(idx, LIST, icon(o), tip) : '';      // 처음 나오는 것은 그림과 한 줄로
        h = '<h2>' + rname(idx) + '</h2>' + hero + '<div class="u-big fit1">' + T('{name} 뽑기', { name: esc(what(o)) }) + '</div><div class="u-stars">' + stars(o.tries, o.tries) + '</div>' +
          (o.boss ? '<div class="u-prize">' + SK.GIFT + T('도전 라운드') + (idx + 1 > cleared() ? (ME.prize(idx).coin ? CO.icon + '+' + ME.prize(idx).coin : '') + ST.coin + '+' + ME.prize(idx).gold : '') + '</div>' : '') + (nt || (tip ? '<p class="u-note two">' + tip.replace(/<br>/g, ' ') + '</p>' : '')) +
          '<div class="u-btns">' + SK.btn(T('{r} 라운드 시작', { r: rname(idx) }), 'data-act="go"', { cost: cost() }) + skipBtn() + '</div>';
      } else if (kind === 'won') {
        const last = idx + 1 >= N, end = !SEC && (idx + 1) % P.PER === 0;
        const main = end || (SEC && last && (ghost() ? !saw('end') : !P.secret.told(2))) ? SK.btn(T('스토리 보기'), 'data-act="end"') : last ? SK.btn(T('라운드 선택'), 'data-act="list"', { ic: 'flag' }) : SK.btn(T('다음'), 'data-act="next"');
        redo = false;
        const brag = P.brag && G.dollShot && !ghost() ? '<button type="button" class="br-go" data-act="brag"><i class="sk-round">' + SK.ic('share') + '</i><span class="fit1">' + T('자랑하기') + '</span></button>' : '';
        h = head + '<div class="u-list">' + '<div class="br-w">' + hero + brag + '</div>' + '<div class="u-big fit1">' + T('{name} 획득!', { name: esc(what(o)) }) + '</div><div class="u-stars">' + stars(left(), Math.max(left(), o.tries)) + '</div>' +
          (end ? '<div class="u-prize">' + P.starPieces(o.st) + P.pieceText(o.st) + '</div>' : '') + payHtml() + adoptHtml() + '</div>' +
          '<div class="u-btns">' + main + (redo ? '<div class="u-2">' + SK.btn(T('다시하기'), 'data-act="again"', { q: 1, ic: 'again' }) : '') +
          SK.btn(!redo && P.adopt && P.adopt.due().length && !ghost() ? T('새 인형 보기') : T('로비'), 'data-act="home"', { q: 1, ic: 'home', href: ROOM_URL }) + (redo ? '</div>' : '') + '</div>';
      } else {
        const home = SK.btn(T('로비'), 'data-act="home"', { q: 1, ic: 'home', href: ROOM_URL });
        h = head + '<div class="u-list">' + hero + note(whyTip() || (o.count > 1 ? T('별 인형부터') : o.over ? T('위에 있는 인형부터') : T(WHY.edge))) +
          (P.cheer ? P.cheer.html(cheer) : '') + (P.pay && !ghost() && items.canStar() && !ME.has('candy') ? P.pay.offer('star', 'data-act="adstar"') : '') + '</div>' +
          '<div class="u-btns">' + SK.btn(T('다시하기'), 'data-act="retry"', { cost: cost() }) + items.lostHtml() + (AD.on ? '<div class="u-2">' + home + skipBtn() + '</div>' : home) + '</div>';
      }
      if (kind !== 'empty') h += coinPill();
      cardEl.innerHTML = (kind === 'won' ? confetti() : '') + box(h, kind === 'won' ? '' : kind === 'empty' ? 'cardback' : 'leave');
      cardEl.classList.toggle('won', kind === 'won'); cardEl.classList.remove('tight');
      const a = document.activeElement;
      if (a && a !== document.body && a.blur) a.blur();
      cardEl.hidden = false; shownAt = performance.now();
      const bx = kind === 'won' && cardEl.querySelector('.u-list'); if (bx && bx.scrollHeight > bx.clientHeight + 1) cardEl.classList.add('tight');      // 받은 것이 많아 화면을 넘치면 그림을 낮춘다
      cardKind = kind; mode = kind === 'intro' ? 'intro' : 'card';
      if (kind === 'empty') emptyDraw();
      clearInput(); chip();
    }
    const skipBtn = () => AD.on && idx + 1 < N ? SK.btn(T('건너뛰기') + ' <span class="u-tag">' + T('나만') + '</span>', 'data-act="skip"', { q: 1 }) : '';
    function adoptHtml() {
      const A = P.adopt; if (!A || G.autoTest || ghost()) return '';
      const log = A.log(), L = Array.from(new Set(log)).map((k) => { const c = A.n(k), m = log.filter((q) => q === k).length; return { k, got: Math.floor(c / A.NEED) > Math.floor((c - m) / A.NEED), b: c % A.NEED, m }; }).sort((a, b) => b.got - a.got || b.b - a.b).slice(0, 2);
      if (!L.length) return '';
      redo = !L[0].got && idx >= 4;
      return '<div class="om-ad' + (L[0].got ? ' ok' : '') + '">' + L.map((q) => { const o = P.look(q.k); return '<span class="ad-d"><i class="om-ico">' + icon({ t: o.id, odd: o.odd }) + '</i><u>' + A.row(q.got ? A.NEED : q.b, true) + '</u></span>'; }).join('') +
        (L[0].got ? '' : '<b class="fit1">' + T('단추 4개 = 내 방에 인형 1개') + '</b>') +      // 다 모았으면 아래 단추가 말해 준다
        '</div>';
    }
    function payHtml() {
      if (!paid) return ghost() ? '<p class="u-note fit1">' + T(AD.on ? '관리자 모드: 기록 안 함' : '건너뛴 라운드: 기록 안 함') + '</p>' : '';
      const r = paid, up = r.ups.length, w = (l) => (l.x / l.need * 100).toFixed(0) + '%', gifts = {};
      let gold = 0; for (const u of r.ups) { gold += u.gold; if (u.item) gifts[u.item] = (gifts[u.item] || 0) + 1; }
      const z = r.prize, its = z && z.big ? [Q.TICKET].concat(z.items.map((k) => ST.icon(k))) : [];
      return '<div class="om-pay">' + (z && z.coin ? '<span class="cn-got">' + CO.icon + '<b>+' + z.coin + '</b></span>' : '') + '<span class="st-gold">' + ST.coin + '<b>+' + goldSum() + '</b></span><span class="xp">EXP +' + r.exp + '</span></div>' +
        (its.length ? '<div class="om-pay"><span class="cn-got its">' + its.map((v) => '<i>' + v + '<b>+1</b></i>').join('') + '</span></div>' : '') +
        (z && z.big > 1 && idx + 1 < P.PER * 5 ? '<p class="u-note fit1">' + T('새 방 해금') + '</p>' : '') +      // 방은 다섯이라 4-20 까지만 열린다(deco.js opened)
        '<div class="om-lv"><b>Lv.' + r.now.lv + '</b><i><u style="--a:' + (up ? '0%' : w(r.was)) + ';--b:' + w(r.now) + '"></u></i><em>' + r.now.x + '/' + r.now.need + '</em></div>' +
        (up ? '<div class="om-up"><b>LEVEL UP!</b>' + ST.coin + '+' + gold + Object.keys(gifts).map((k) => ST.icon(k) + '+' + gifts[k]).join('') + '</div>' : '') + (P.pay && !r.more ? P.pay.offer('gold', 'data-act="adgold"', more()) : '');
    }
    const more = () => paid ? paid.gold : 0, goldSum = () => paid.gold + (paid.prize ? paid.prize.gold : 0) + (paid.more || 0);
    let hit = null;
    const calm = (e) => {
      const at = performance.now();
      if (cardEl.contains(e.target) || menuEl.contains(e.target)) { if (e.type === 'click') hit = { at, x: e.clientX, y: e.clientY }; }
      else if (hit && at - hit.at < 450 && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) < 40) { e.preventDefault(); e.stopPropagation(); }
    };
    for (const k of ['pointerdown', 'click']) app.addEventListener(k, calm, true);
    cardEl.addEventListener('click', (e) => {
      if (performance.now() - shownAt < 400) { e.preventDefault(); return; }     // 잡기를 연타하던 손가락이 누르지 않게
      const b = e.target.closest && e.target.closest('[data-act]');
      if (!b || !live) return;
      const act = b.getAttribute('data-act');
      try {
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        if (act === 'leave') { stepBack(); return; }
        if (act === 'brag') { showOff(b); return; }
        if (act === 'home') { e.preventDefault(); rest(leave); return; }
        if (act === 'tower' || act === 'quests') { if (P.bgm) P.bgm.fade(); mode = 'boot'; live = false; cover.go(() => P.hop('index.html?at=lobby&play=' + act)); return; }
        if (act === 'tale') {
          if (++tale.p < P.stageOf(tale.n)[tale.kind].length) { drawTale(); return; }
          const f = tale.then; tale = null; cardEl.hidden = true; f(); return;
        }
        if (act === 'skiptale') { const f = tale.then; tale = null; cardEl.hidden = true; f(); return; }
        if (act === 'adcoin') { P.pay.watch('coin', () => CO.add(P.pay.ADS.coin.n)).then((ok) => { if (ok && G.ding) G.ding('great'); if (cardKind === 'empty' && !cardEl.hidden) emptyDraw(); }); return; }
        if (act === 'adstar') { P.pay.watch('star', () => { if (!live || cardKind !== 'lost' || !items.star()) return; cardEl.hidden = true; mode = 'play'; idleAt = -1; chip(); }); return; }
        if (act === 'adgold') { const g = more(); P.pay.watch('gold', () => { ME.earn(g); paid.more = g; const n = cardEl.querySelector('.st-gold b'); if (n) n.textContent = '+' + goldSum(); b.remove(); if (G.ding) G.ding('great'); }); return; }
        if (act === 'bell') { P.bell.press(b, 'data-act="bell"'); return; }
        if (act === 'swap') { if (P.daily && P.daily.press()) { if (G.ding) G.ding('great'); emptyDraw(); } return; }
        if (act === 'end' && SEC) { tales += '.end.'; openTale('end', 99, () => { if (!ghost()) P.secret.tell(2); rest(leave); }); return; }
        if (act === 'end') { openTale('end', LIST[idx].st, () => rest(() => { if (idx + 1 < N && (idx + 1) % (5 * P.PER)) goTo(idx + 1); else leave(); })); return; }
        if (act === 'candy' || act === 'key') { if (items.save(act)) { cardEl.hidden = true; mode = 'play'; idleAt = -1; chip(); } return; }
        if (act === 'go') { pay(act); return; }
        if (act === 'retry') { if (CO.n() > 0 || AD.on) rest(() => pay(act)); else pay(act); return; }      // 코인이 없으면 광고 없이 코인 카드로
        if (act === 'start') { pay(want.act); return; }
        if (act === 'cardback') { openCard(want.from); return; }
        if (act === 'again') rest(() => { cardEl.hidden = true; goTo(idx); });
        else if (act === 'next' || act === 'skip') rest(() => { cardEl.hidden = true; goTo(Math.min(idx + 1, N - 1)); });
        else { cardEl.hidden = true; if (act === 'list') { openMenu(); showList(); } }
      } catch (err) { kill(err); }
    });

    function leave() { if (P.bgm) P.bgm.fade(); mode = 'boot'; live = false; cover.go(() => P.backTo(ROOM_URL, 'index.html?at=lobby')); }
    function showOff(b) {
      const o = LIST[idx], t = typeOf(o), S = P.stageOf(SEC ? 99 : o.st), name = nameOf(o), sub = S.name + ' · ' + rname(idx), say = P.dollLine ? P.dollLine(t) : '';
      b.disabled = true;
      setTimeout(() => { let pic = null; try { pic = G.dollShot(t, !!o.odd, 900); } catch (e) { if (window.OOPS) OOPS.note('brag: ' + e.message); } if (!pic) { b.remove(); return; } P.brag.open({ pic, back: S.look.back, name, sub, say }, name + sub + say).then((ok) => { b.disabled = false; if (!ok) return; if (G.ding) G.ding('great'); }); }, 30);
    }
    function stepBack() {
      if (!live) return mode === 'dead' ? false : 'go';
      try {
        if (P.brag && P.brag.shut()) return true;
        if (state.dex) G.closeDex();
        else if (items && items.shut()) { /* 아이템 설명만 닫는다 */ }
        else if (menuOpen) { const b = menuEl.querySelector('[data-act=back]'); if (b) b.click(); else closeMenu(); }
        else if (!cardEl.hidden && !tale && cardKind === 'empty') openCard(want.from);
        else if (!cardEl.hidden && tale && tale.p > 0) { tale.p--; drawTale(); }
        else if (mode === 'play' && (started || used > 0) && remain().length) {
          openMenu();
          if (menuOpen) menuEl.innerHTML = box('<h2>' + T('나갈까요?') + '</h2><p class="u-note fit1">' + T('사용한 코인은 반환되지 않습니다') + '</p><div class="u-btns">' + SK.btn(T('계속하기'), 'data-act="resume"', { ic: 'play' }) + SK.btn(T('나가기'), 'data-act="leave"', { q: 1, ic: 'home' }) + '</div>');
        } else if (mode !== 'wait') rest(leave);
      } catch (e) { kill(e); }
      return live || 'go';
    }
    backBtn.addEventListener('click', stepBack);
    P.onBack(stepBack);
    G.picHold = () => mode === 'play' && !menuOpen && !state.dex;      // 조준하는 동안에는 인형 그림을 만들지 않는다(icons_moon.js)

    function menuHtml() {
      return box('<h2>' + T('일시정지') + '</h2><div class="u-btns">' + SK.btn(T('계속하기'), 'data-act="resume"', { ic: 'play' }) +
        '<div class="u-2">' + SK.btn(T('다시하기'), 'data-act="again"', { q: 1, ic: 'again' }) + SK.btn(T('나가기'), 'data-act="home"', { q: 1, ic: 'home', href: ROOM_URL }) + '</div></div>' +
        (started && mode === 'play' && !AD.on ? '<p class="u-note fit1">' + T('중단 시 코인은 반환되지 않습니다') + '</p>' : '') +
        SK.ics([['flag', T('라운드'), 'data-act="list"'], ['quest', T('퀘스트'), 'data-act="quest"']].concat(P.bgm && P.bgm.set ? [[P.bgm.off() ? 'noteoff' : 'note', T('음악'), 'data-act="mus" aria-pressed="' + !P.bgm.off() + '"', P.bgm.off()]] : [], !snd || snd.hidden ? [] : [[sndOff() ? 'off' : 'on', T('효과음'), 'data-act="snd" aria-pressed="' + !sndOff() + '"', sndOff()]], AD.on && idx + 1 < N ? [['play', T('건너뛰기'), 'data-act="skip"']] : [])) +
        (P.tutor && !SEC ? '<div class="u-links"><button type="button" data-act="tutor">' + T('튜토리얼') + '</button></div>' : ''));
    }
    const redraw = () => { menuEl.innerHTML = menuHtml(); menuEl.firstElementChild.classList.add('still'); };
    function showList(st) {
      st = st || LIST[idx].st;
      menuEl.innerHTML = SEC ? box('<h2>' + P.SECRET.name + '</h2>' + SK.few(LIST, cleared(), (i) => 'data-act="pick" data-i="' + i + '"'), 'back') : box('<h2>' + P.STAGES[st - 1].name + '</h2>' + SK.tabs(st, cleared(), (n) => 'data-act="st" data-s="' + n + '"') + SK.grid(LIST, cleared(), (i) => 'data-act="pick" data-i="' + i + '"', st), 'back');
      menuEl.firstElementChild.classList.add('still');
      const now = menuEl.querySelector('.rg-c.now'), rows = menuEl.querySelector('.rg');
      if (now && !SEC) rows.scrollTop = Math.max(now.parentNode.offsetTop - rows.offsetTop - 120, 0);
    }
    function openMenu() {
      if (!live || menuOpen || state.dex || !cardEl.hidden || mode === 'boot') return;
      menuEl.innerHTML = menuHtml();
      menuEl.hidden = false; menuOpen = true; state.paused = true; items.shut();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      clearInput();
    }
    function closeMenu() {
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      menuEl.hidden = true; menuOpen = false; state.paused = false;
      clearInput();
      if (mode === 'card') openCard(cardKind);     // 결과 카드의 "라운드 고르기"에서 왔다가 그냥 닫은 경우
    }
    menuBtn.addEventListener('click', () => { try { if (menuOpen) closeMenu(); else openMenu(); } catch (e) { kill(e); } });
    menuEl.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-act]'), act = b ? b.getAttribute('data-act') : e.target === menuEl ? 'resume' : '';
      try {
        const qt = e.target.closest && e.target.closest('[data-qt]'); if (qt) { Q.tab(qt); return; }      // 퀘스트 창의 탭(로비는 home.js 가 부른다)
        const qc = e.target.closest && e.target.closest('[data-qc]'); if (qc) { Q.collect(qc, () => { if (G.ding) G.ding('great'); }); return; }
        if (act === 'resume') closeMenu();
        else if (act === 'leave' || act === 'home') { e.preventDefault(); rest(leave); }
        else if (act === 'snd') { snd.dispatchEvent(new Event('pointerdown', { cancelable: true })); redraw(); if (P.bgm) P.bgm.sync(); }
        else if (act === 'mus') { P.bgm.set(P.bgm.off()); redraw(); }
        else if (act === 'list') showList();
        else if (act === 'st') showList(+b.getAttribute('data-s'));
        else if (act === 'back') redraw();
        else if (act === 'tutor') { if (P.bgm) P.bgm.fade(); mode = 'boot'; live = false; cover.go(() => P.hop(link('design.html', 'tutor=1&stage=1'))); }
        else if (act === 'quest') menuEl.innerHTML = box('<h2>' + T('퀘스트') + '</h2>' + Q.html(), 'back');
        else if (act === 'again' || act === 'pick' || act === 'skip') rest(() => { mode = 'play'; closeMenu(); goTo(act === 'pick' ? +b.getAttribute('data-i') : act === 'skip' ? Math.min(idx + 1, N - 1) : idx); });
      } catch (err) { kill(err); }
    });
    window.addEventListener('keydown', (e) => {
      const over = menuOpen ? menuEl : !cardEl.hidden ? cardEl : null;
      if (!live || !over) return;
      if (e.code === 'Escape' && menuOpen) { e.preventDefault(); closeMenu(); return; }
      if (e.code !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
      const list = over.querySelectorAll('button, a[href]');       // 초점이 창 뒤로 가지 않게
      if (!list.length) return;
      e.preventDefault();
      const i = Array.prototype.indexOf.call(list, document.activeElement), n = list.length;
      list[i < 0 ? 0 : (i + (e.shiftKey ? n - 1 : 1)) % n].focus();
    }, true);

    const ready = () => mode === 'play' && state.phase === 'idle' && !(state.guard > 0) && state.queue <= 0;
    items = P.initItems(G, {
      app, kill, goals: () => goals, remain, ready: () => ready() && left() > 0,
      used: () => used, setUsed(n) { used = n; chipKey = ''; chip(); again(); },      // 되감기
      addStar(n) { bonus += n; chipKey = ''; chip(); lifeEl.classList.add('grew'); },
      shuffle() {
        if (!remain().length || !Q.use()) return false;
        from = null; again(); P.shuffleRound(G);
        if (G.bang) G.bang('SHUFFLE!', 'great');
        if (G.ding) G.ding('great');
        return true;
      },
    });
    G.onStar = function () {
      if (!live) return;
      if (!ghost()) Q.add('star', 1);
      if (mode !== 'play') return;
      const up = P.STAR.up, gap = 260;
      bonus += up;
      for (let k = 0; k < up; k++) { gains.push(performance.now() + 1050 + k * gap); if (k) setTimeout(() => { if (live) flyStar(k); }, k * gap); else flyStar(0); }
      chip();
      if (G.bang) G.bang('+' + up + ' STARS', 'star');
      if (G.ding) G.ding('star');
    };
    function flyStar(k) {
      const a = app.getBoundingClientRect(), c = G.canvas ? G.canvas.getBoundingClientRect() : $('stage').getBoundingClientRect(), row = lifeEl.querySelector('.rd-stars').getBoundingClientRect();
      const cells = lifeEl.querySelectorAll('.lv'), at = left() - gains.length + k, w = cells[0].offsetWidth + 3, cell = cells[at] && cells[at].getBoundingClientRect();      // 빈 칸이 있으면 그 칸으로, 없으면 늘어날 자리로
      const v = new THREE.Vector3((-G.XW + CH_X) / 2, 1, (CH_Z + G.ZW) / 2).project(G.camera), el = document.createElement('div');
      el.className = 'om-fly'; el.innerHTML = '<svg viewBox="0 0 60 40"><g fill="#fff" stroke="#ff9cc0" stroke-width="1.6"><path d="M22 20C14 6 4 6 2 12c2 0 3 1 3 2-2 1-1 4 2 5 0 2 2 4 5 4 3 3 8 2 10-3zM38 20C46 6 56 6 58 12c-2 0-3 1-3 2 2 1 1 4-2 5 0 2-2 4-5 4-3 3-8 2-10-3z"/></g><path d="M30 5l4.500 9.300 10.200 1.300-7.500 7 1.900 10.200L30 27.800l-9.100 5 1.900-10.200-7.500-7 10.200-1.300z" fill="#ffd02e" stroke="#e58a00" stroke-width="2" stroke-linejoin="round"/></svg>';
      app.appendChild(el);
      const x0 = c.left - a.left + (v.x + 1) / 2 * c.width, y0 = c.top - a.top + (1 - v.y) / 2 * c.height, x1 = (cell ? cell.left + cell.width / 2 : row.right + 2 + (at - cells.length) * w / 2) - a.left, y1 = row.top - a.top + row.height / 2;
      const f = [];
      for (let i = 0; i <= 20; i++) {                     // 위로 솟았다가 휘어 들어간다
        const u = i / 20, e = u * u * (3 - 2 * u), mx = x0 - 20 + k * 60, my = (y0 + y1) * 0.42, q = 1 - e;
        f.push({ transform: 'translate(' + (q * q * x0 + 2 * q * e * mx + e * e * x1).toFixed(1) + 'px,' + (q * q * y0 + 2 * q * e * my + e * e * y1).toFixed(1) + 'px) scale(' + (u < 0.25 ? 0.4 + u * 4.8 : 1.6 - (u - 0.25) * 1.55).toFixed(2) + ') rotate(' + (e * 360).toFixed(0) + 'deg)' });
      }
      if (!el.animate) { el.remove(); return; }
      el.animate(f, { duration: 1000, easing: 'linear' }).onfinish = () => el.remove();
    }

    function tick() {
      const s = state;
      if (tell && s.popupT <= 0) {
        if (mode === 'play' && G.bang) G.bang((LIST[idx].count - tell) + '/' + LIST[idx].count, 'great');
        tell = 0;
      }
      if (mode === 'boot') {
        const ask = SEC ? P.secret.now : parseInt((/[?&]round=(\d+)/.exec(location.search) || [])[1], 10);
        try { const g = sessionStorage.getItem('pocketCrane.go'); sessionStorage.removeItem('pocketCrane.go'); quick = !!g && !G.autoTest && g === (SEC ? 'secret=' : 'round=') + ask; } catch (e) { /* 시작 카드를 띄운다 */ }
        begin(Math.min(ask >= 1 ? ask - 1 : cleared(), N - 1));
        cover.done();      // 시작 카드까지 나왔다: 로딩 화면을 걷는다
        return;
      }
      markers.forEach((m, k) => {
        const q = goals[k];
        m.visible = show && mode === 'play' && s.phase === 'idle' && inBox(q);
        if (m.visible) m.position.set(q.x, q.y + q.r * (q.type.id === 'bunny' ? 1.9 : 1) + 2 + Math.sin(performance.now() / 250) * 0.4, q.z);
        if (m.visible && guide && guide.at.a > 0 && G.guideLift) m.position.y += G.guideLift(m, q.x, m.position.y, q.z, 1, 1.05);
      });
      if (mode === 'play') {
        const o = LIST[idx];
        chip();
        const out = left() <= 0;
        if (!out || s.phase !== 'idle') idleAt = -1;
        else {
          if (idleAt < 0) idleAt = s.time;
          const since = s.time - idleAt;
          const rest = remain();
          const roll = rest.concat(G.dolls.filter((q) => q.type.star));      // 별 인형도 기다린다. 구르다 출구로 들어가면 기회가 늘어 이어서 한다
          if (rest.length && since > 0.5 && (roll.every((q) => q.asleep) || since > 6) && s.popupT <= 1) { hidePopup(); cheer = P.cheer && !ghost() ? P.cheer.add(nth(idx)) : null; openCard('lost'); }
        }
      } else if (mode === 'wait') {
        clearInput();
        if (s.popupT <= 1 && s.phase === 'idle' && !s.dex && !menuOpen && (!G.autoTest || G.autoCard)) { hidePopup(); if (P.cheer && !ghost()) P.cheer.win(nth(idx)); openCard('won'); }
      } else clearInput();
    }
    function hidePopup() { if (state.popupT > 0) { state.popupT = 0; if (G.popupEl) G.popupEl.classList.remove('show'); } }

    G.spawnDolls = function (n) { if (!live) return baseSpawn(n); };
    G.showPopup = function (t, note) {
      basePopup(t, note);
      if (!ghost()) Q.add('win', 1);
      const rest = remain().length, more = rest < had; had = rest;
      if (live && target && !more && rest && mode === 'play' && !G.autoTest && t !== P.STAR) {      // 다른 인형이 나왔다: 아직 끝나지 않았음을 한 줄로
        const n = $('popNote'), b = document.createElement('div'); b.className = 'pm-goal fit1'; b.textContent = T('목표: {name}', { name: nameOf(LIST[idx]) }); if (n) n.appendChild(b);
      }
      if (!live || !target || !more) return;
      try {
        if (rest) {                                 // 두 마리 라운드: 아직 남았다
          chip();
          tell = rest;                              // 획득 카드가 닫히면 알린다(tick)
          return;
        }
        if (mode !== 'play' && !(mode === 'card' && (cardKind === 'lost' || (cardKind === 'empty' && want.from === 'lost')))) return;
        cardEl.hidden = true; target = null; started = false;       // 실패 카드가 뜬 뒤에 굴러 들어가도 성공이다
        const far = idx > cleared() || ghost();      // 건너뛰어 온 라운드는(관리자 모드를 끈 뒤에도) 적지 않는다
        fresh = !far && idx + 1 > cleared();
        if (!far) saveCleared(idx + 1);
        if (fresh && LIST[idx].boss) Q.gain(1);
        paid = far ? null : ME.clear(nth(idx), left(), fresh);
        if (fresh && paid.prize) CO.add(paid.prize.coin);
        if (!far) Q.add('clear', 1);
        if (!far && left() >= 3) Q.add('save', 1);
        mode = 'wait'; chip(); items.won();
      } catch (e) { kill(e); }
    };
    G.refreshUI = function () {
      baseRefresh();
      if (!live || !G.started) return;
      if (from && state.phase === 'idle' && state.toastT < 0.4) {      // 놓친 까닭을 읽을 시간을 준 뒤에
        const near = from.some((v) => inBox(v.d) && !v.d.held && v.k - toExit(v.d) > 2.5); from = null;
        if (near && mode === 'play' && left() > 0 && !G.autoTest) G.toast(T('출구에 가까워졌다'));
      }
      try { if (clock) clock.tick(mode === 'play' && !menuOpen && cardEl.hidden, left(), coach || (!SEC && idx === 0 && !used && cleared() === 0)); tick(); teach(); items.tick(mode === 'play'); if (guide) guide.tick(mode === 'play' && !menuOpen && left() + (state.phase === 'drop' ? 1 : 0) > 0 && !SEC && P.guideOn(idx)); if (hint && guide && guide.at.a > 0.3 && state.phase === 'idle' && !(state.toastT > 0)) { hint = false; G.toast(T('화살표로 조준하세요')); } } catch (e) { kill(e); }
    };
    let lookT = 0;
    function look(id, ms) {
      clearTimeout(lookT);
      for (const k of ['stick', 'pad', 'btnGrab']) { const el = $(k); if (!el) continue; const o = el.querySelector('.lk'); if (o) o.remove(); if (k === id) { const r = document.createElement('i'); r.className = 'lk'; el.appendChild(r); } }
      if (id && ms) lookT = setTimeout(() => look(null), ms);
    }
    function teach() {
      if (!coach || mode !== 'play' || menuOpen || state.phase !== 'idle') return;
      if (!coachAt || coachAt.used !== used) coachAt = { used, x: state.gx, z: state.gz, said: 0 };
      const moved = Math.hypot(state.gx - G.HOME.x, state.gz - G.HOME.z) > 3, on = !!guide && guide.at.a > 0.3 && guide.at.good && goals.includes(guide.at.doll);
      const d0 = goals.find(inBox), near = d0 && Math.hypot(state.gx - d0.x, state.gz - d0.z) < 4;
      const now = !moved ? 1 : on ? 3 : near && $('pad') ? 4 : 2;      // 4 = 거의 다 왔다: 화살표 단추로 맞춘다
      if (now !== coachAt.said || state.toastT < 0.3) G.toast(T(now === 1 ? '조이스틱으로 집게를 옮기세요' : now === 2 ? '{name} 위로 맞추세요' : now === 4 ? '화살표 단추로 조금씩' : '바늘이 가운데일 때 잡기', { name: nameOf(LIST[idx]) }));
      if (now !== coachAt.said) look(now === 1 ? 'stick' : now === 4 ? 'pad' : now === 3 ? 'btnGrab' : null);
      coachAt.said = now; coach = now === 4 ? 2 : now;
    }
    G.onLose = (why) => { lose[why] = (lose[why] || 0) + 1; };
    const WHY = {      // 작은 화면에서도 한 줄에 들어가게 짧게 쓴다
      fade: '바늘은 한가운데에서', soft: '바늘이 가운데일 때 잡기', side: '한가운데를 노리세요', edge: '몸통을 노리세요',
      part: '귀나 꼬리보다 몸통', miss: '화면을 끌면 옆에서 보임', snag: '출구에서 먼 쪽이 유리',
    };
    const whyTip = () => { const k = Object.keys(lose).sort((a, b) => lose[b] - lose[a])[0]; return k && lose[k] > 1 && WHY[k] ? T(WHY[k]) : ''; };
    function hookGrab() {
      const baseGrab = G.tryGrab;
      G.tryGrab = function () {
        if (!live) return baseGrab();
        const rest = remain(), d = rest.length === 1 ? rest[0] : null, was = state.phase;
        if (mode !== 'play' || menuOpen || left() <= 0) return;
        if (inBox(d) && d.x < CH_X && d.z > CH_Z && (d.y < 0 && d.vy < -1 || d.jam > 0)) return;      // 지금 떨어지는 중(곧 성공)
        if (was === 'idle' && !G.autoTest && !(clock && clock.up) && Math.hypot(state.gx - G.HOME.x, state.gz - G.HOME.z) < 1.5 && !(state.guard > 0) && state.queue <= 0) { G.toast(T('집게부터 옮기세요')); look('stick', 1600); return; }
        const back = was === 'idle' ? items.shot() : null;
        baseGrab();
        if (was === 'idle' && state.phase === 'drop') { from = rest.map((o) => ({ d: o, k: toExit(o) })); items.took(back); used++; coach = 0; look(null); chip(); again(); }
      };
    }
    G.roundDbg = () => ({ round: LIST[idx], live, mode, idx, used, bonus, card: cardKind, cleared: cleared(), n: N, target, guide });
    document.body.classList.add('om');
    state.free = true;
    return { hookGrab, kill };
  }
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  Object.assign(P.EN = P.EN || {}, {
    '튜토리얼': 'Tutorial', '연습': 'Practice',
    '조이스틱으로 집게를 인형 위로': 'Move the claw over the doll', '화면을 옆으로 밀어서 보기': 'Swipe to look from the side',
    '화살표로 앞뒤 맞추기': 'Fix the depth with arrows', '화살표로 좌우 맞추기': 'Line it up with arrows', '화살표를 눌러 조금 옮기기': 'Tap an arrow to nudge',
    '바늘이 분홍 칸일 때 잡기': 'GRAB when the needle hits pink', '출구까지 지켜보기': 'Watch it reach the chute', '표시한 인형 뽑기': 'Now win the marked doll',
    '앞뒤로 빗나갔다': 'Depth was off', '옆으로 빗나갔다': 'Off to the side', '바늘이 분홍 칸을 벗어났다': 'Needle missed the pink',
    '옆 인형에 걸렸다': 'Blocked by another doll', '위 인형에 걸렸다': 'Blocked by the doll on top', '다시 한 번': 'Try again', '표시한 인형이 아니다': 'Not the marked doll',
    '별 1개로 한 번 잡기': 'One star, one grab', '별이 남아 있을 때 목표 뽑기': 'Win it before the stars run out', '1-1 시작': 'Start 1-1',
    '두 개 모두 뽑기': 'Win both dolls', '별사탕: 별 +1': 'Star Candy: +1 star', '돋보기: 목표가 빛남': 'Magnifier: goal glows',
    '되감기 태엽: 방금 한 번 취소': 'Rewind Key: undo a try', '배치 리셋권: 인형 다시 섞기': 'Shuffle Ticket: mix the dolls',
  });
  Object.assign(P.JA = P.JA || {}, {
    '튜토리얼': 'チュートリアル', '연습': '練習',
    '조이스틱으로 집게를 인형 위로': 'アームをぬいぐるみの上へ', '화면을 옆으로 밀어서 보기': 'スワイプで横から見る',
    '화살표로 앞뒤 맞추기': '矢印で前後を合わせる', '화살표로 좌우 맞추기': '矢印で左右を合わせる', '화살표를 눌러 조금 옮기기': '矢印ボタンで少し動かす',
    '바늘이 분홍 칸일 때 잡기': '針がピンクにきたらキャッチ', '출구까지 지켜보기': '落とし口まで見守る', '표시한 인형 뽑기': '目印のぬいぐるみをゲット',
    '앞뒤로 빗나갔다': '前後にずれた', '옆으로 빗나갔다': '左右にずれた', '바늘이 분홍 칸을 벗어났다': '針がピンクを外れた',
    '옆 인형에 걸렸다': 'となりに引っかかった', '위 인형에 걸렸다': '上のぬいぐるみに当たった', '다시 한 번': 'もう一度', '표시한 인형이 아니다': '目印のぬいぐるみとちがう',
    '별 1개로 한 번 잡기': '星1つでキャッチ1回', '별이 남아 있을 때 목표 뽑기': '星があるうちに目標をゲット', '1-1 시작': '1-1 スタート',
    '두 개 모두 뽑기': '両方ともゲット', '별사탕: 별 +1': 'こんぺいとう：星 +1', '돋보기: 목표가 빛남': '虫めがね：目標が光る',
    '되감기 태엽: 방금 한 번 취소': '巻きもどし：1回取り消し', '배치 리셋권: 인형 다시 섞기': 'シャッフル券：まぜ直す',
  });

  const T = (s, v) => P.T(s, v);
  const KEY = 'pocketCrane.tutor', GIFT = 100;
  const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
  const write = (more) => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ seen: {} }, read(), more))); } catch (e) { /* 이번만 */ } };
  const cleared = () => { try { return parseInt(localStorage.getItem('pocketCrane.round'), 10) || 0; } catch (e) { return 0; } };
  const has = (k) => { try { return !!localStorage.getItem(k); } catch (e) { return false; } };
  const newbie = () => !!P.me && !P.me.name && !P.me.told(1) && !cleared() && !has('pocketCrane.v1') && !(P.admin && P.admin.on);
  const stagePage = typeof location !== 'undefined' && /design\.html/.test(location.pathname);
  const on = stagePage && /[?&]tutor=1(&|$)/.test(location.search);

  const STAR_D = 'M12 2.600c.7 0 1.300.4 1.600 1l1.900 3.900 4.300.6c1.500.2 2.100 2 1 3.100l-3.100 3 .7 4.300c.3 1.500-1.300 2.600-2.600 1.900L12 18.400l-3.800 2c-1.300.7-2.900-.4-2.600-1.900l.7-4.300-3.100-3c-1.100-1.100-.5-2.900 1-3.100l4.300-.6 1.900-3.900c.3-.6.900-1 1.600-1z';
  const STAR_DOLL = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#fff" stroke="#d9b8e6" stroke-width="1.2" stroke-linejoin="round"><path d="M10 17C5 9 1 10 1 14c0 5 4 8 9 8z"/><path d="M22 17c5-8 9-7 9-3 0 5-4 8-9 8z"/></g><g transform="translate(4 5.500)"><path d="' + STAR_D + '" fill="#ffd03a" stroke="#e58a00" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.300 11.200v1.800M14.700 11.200v1.800" stroke="#5a3416" stroke-width="1.700" stroke-linecap="round"/><path d="M10.900 14.300q1.100 1 2.200 0" fill="none" stroke="#5a3416" stroke-width="1.100" stroke-linecap="round"/></g><ellipse cx="16" cy="4" rx="5" ry="1.800" fill="none" stroke="#ffb400" stroke-width="1.500"/></svg>';
  const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR_D + '" fill="#ffc928" stroke="#e07c00" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  function why(q) {
    if (!q || !q.d) return '';
    const side = () => (Math.abs(q.ez) > Math.abs(q.ex) ? '앞뒤로 빗나갔다' : '옆으로 빗나갔다');
    if (q.a > 0.55) return side();
    if (q.top && q.grade !== 'bad') return '위 인형에 걸렸다';
    if (q.grade && q.grade !== 'perfect') return '바늘이 분홍 칸을 벗어났다';
    if (q.near && (q.f > 0.45 || q.a <= 0.3)) return '옆 인형에 걸렸다';
    if (q.a > 0.3) return side();
    return '';
  }

  const RULE = {      // 스테이지의 새 규칙 그림
    2: '<path d="M12 2v20M3.500 7l17 10M3.500 17l17-10M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500" fill="none" stroke="#3f9fe0" stroke-width="2" stroke-linecap="round"/>',
    3: '<path d="M2 9q2.500-4 5 0t5 0 5 0 5 0M2 16q2.500-4 5 0t5 0 5 0 5 0" fill="none" stroke="#2f9fd0" stroke-width="2.400" stroke-linecap="round"/>',
    4: '<path d="M4 20c0-9 3-13 8-13s8 4 8 13z" fill="#ff8fbc" stroke="#c93a7a" stroke-width="1.600" stroke-linejoin="round"/><path d="M8 4l1 2M16 4l-1 2M12 2v3" stroke="#c93a7a" stroke-width="1.800" stroke-linecap="round"/>',
    5: '<circle cx="12" cy="12" r="5" fill="#b79bf0"/><ellipse cx="12" cy="12" rx="10" ry="3.600" fill="none" stroke="#6a4bc0" stroke-width="1.800" transform="rotate(-20 12 12)"/>',
  };
  const gauge = '<rect x="2" y="8" width="20" height="8" rx="4" fill="#6c58a8"/><rect x="9" y="8" width="6" height="8" fill="#ff5f9e"/><path d="M7 4v16" stroke="#d92a72" stroke-width="2.600" stroke-linecap="round"/>';
  const ITEMS = { candy: '별사탕: 별 +1', lens: '돋보기: 목표가 빛남', key: '되감기 태엽: 방금 한 번 취소', ticket: '배치 리셋권: 인형 다시 섞기' };
  const decided = {};      // 이 화면에서 그 라운드에 이미 고른 것(카드를 다시 그려도 그대로)
  function note(i, LIST, pics, tip) {
    const r = read();
    if (!r || !r.n) return '';
    if (!(i in decided)) {
      const seen = r.seen || {}, o = LIST[i], L = [];
      const st = P.stageOf ? P.stageOf(o.st) : null;
      if (i > 0 && i % P.PER === 0 && st && st.rule) L.push(['st' + o.st, '<svg viewBox="0 0 24 24" aria-hidden="true">' + (RULE[o.st] || gauge) + '</svg>', st.rule.tip]);
      if (o.count > 1) L.push(['two', pics + pics, T('두 개 모두 뽑기')]);
      if (i >= 1 || r.s === 'done') L.push(['star', STAR_DOLL, T('별 인형을 뽑으면 별 +2')]);
      const knew = i === 1 && !!seen.star;
      if (i >= 1 && (!tip || knew) && P.me && P.store) for (const k in ITEMS) if (P.me.has(k)) L.push([k, P.store.icon(k), T(ITEMS[k])]);
      const x = L.find((q) => !seen[q[0]]);
      if (x) write({ seen: Object.assign({}, seen, { [x[0]]: 1 }) });
      decided[i] = x ? '<div class="tu-new"><i>' + x[1] + '</i><p>' + x[2] + '</p></div>' : knew ? ' ' : '';
    }
    return decided[i];
  }

  P.tutor = {
    on,
    done: () => { const r = read(); return !!r && r.s === 'done'; },
    route: (q) => (q === '&round=1' && newbie() && !(read() || {}).s ? '&tutor=1&stage=1' : q),
    note, why,
  };
  if (!stagePage || typeof P.initUI !== 'function') return;

  const css = document.createElement('style');
  css.textContent =
    '.tu-new{display:flex;align-items:center;justify-content:center;gap:calc(8*var(--p));margin-top:var(--g2);padding:calc(5*var(--p)) calc(12*var(--p));border-radius:calc(16*var(--p));background:#ffe9b8;color:#6a3a00}' +
    '.tu-new i{display:flex;flex:none;align-items:center}.tu-new i>svg,.tu-new i .itm,.tu-new i .tkt{width:calc(34*var(--p));height:calc(34*var(--p))}.tu-new i .rd-tint,.tu-new i .rd-tint .pic{width:calc(32*var(--p));height:calc(32*var(--p));margin:0}' +
    '.tu-new p{margin:0;min-width:0;font:400 var(--f4)/1.25 var(--jua);text-wrap:balance}';
  document.head.appendChild(css);

  let shot = null;
  function hook(G) {
    const s = G.state;
    const baseGrab = G.tryGrab;
    G.tryGrab = function () {
      const was = s.phase;
      baseGrab();
      if (was !== 'idle' || s.phase !== 'drop') return;
      const list = G.dolls.map((d) => ({ d, x: d.x, y: d.y, z: d.z, r: d.r })), x = s.gx + s.sx, z = s.gz + s.sz, goals = (G.targets || []);
      const off = (o) => Math.hypot(o.x - x, o.z - z) / o.r;
      const by = (L) => L.slice().sort((a, b) => off(a) - off(b))[0], g = by(list.filter((o) => goals.includes(o.d))), n = by(list), t = g && (off(g) < 1.7 || !(n && off(n) < 0.45)) ? g : n;
      shot = t ? { list, t, x, z, fx: x, fz: z, shut: false, grade: '' } : null;
      if (shot) shot.grade = G.gauge ? G.gauge.grade : '';
    };
    const sample = () => {
      if (!shot || shot.shut) return;
      if (s.phase === 'drop') { if (s.clawY > shot.t.y + shot.t.r + 7) { shot.x = G.hubX(); shot.z = G.hubZ(); } shot.fx = G.hubX(); shot.fz = G.hubZ(); }
      else shot.shut = true;
    };
    const result = () => {
      if (!shot) return null;
      const t = shot.t, ex = shot.x - t.x, ez = shot.z - t.z;
      const near = shot.list.some((o) => o !== t && !o.d.type.star && Math.hypot(o.x - shot.fx, o.z - shot.fz) < o.r + G.OPEN * 0.6 && o.y + o.r > t.y);
      const top = shot.list.some((o) => o !== t && o.y > t.y + t.r && Math.hypot(o.x - t.x, o.z - t.z) < (o.r + t.r) * 0.65);
      return { d: t.d, ex, ez, a: Math.hypot(ex, ez) / t.r, f: Math.hypot(shot.fx - t.x, shot.fz - t.z) / t.r, grade: shot.grade, near, top };
    };
    return { sample, result };
  }

  function rounds() {
    const baseClaw = P.initClaw;
    P.initClaw = function (G) {
      const r = baseClaw(G);
      if (r === false) return r;
      const h = hook(G), s = G.state, lose = G.onLose, refresh = G.refreshUI;
      let pend = '', pendAt = 0, pendD = null;      // 나르다가 놓친 것은 출구로 떨어질 수 있어 1초 두고 본다
      G.onLose = function (w, d) {
        if (lose) lose(w, d);
        const o = G.roundDbg && G.roundDbg();
        if (!o || !o.live || o.mode !== 'play' || !(o.idx < P.PER) || (P.secret && P.secret.now) || w === 'snag' || w === 'part') return;
        const q = h.result();
        if (q) { pend = why(q); pendD = d || null; pendAt = s.time + (d && s.phase === 'return' ? 1 : 0); }
      };
      G.refreshUI = function () {
        refresh(); h.sample();
        if (pend && s.time >= pendAt) {
          if (!pendD || (G.dolls.includes(pendD) && pendD.y > 0)) { G.toast(T(pend)); s.toastT = 2.2; if (G.toastEl) G.toastEl.classList.add('warn'); }
          pend = '';
        }
      };
      return r;
    };
  }
  if (!on) { rounds(); return; }

  const GAUGE = { lap: 4.6, p: 0.16, gr: 0.4, gd: 0.72, wob: 0 };      // 1-1 은 2.5초에 한 번, PERFECT 끝 0.135
  const BOARD1 = [['frog', 4, -5.5], ['bunny', 11, 5], ['chick', -11, -7]];
  const BOARD2 = [['bear', 7, 0], ['cat', -9, -7], ['bunny', 11.5, -8], ['chick', -1.5, 8.5]];

  const baseUI = P.initUI;
  let T0 = null;      // 연습 판(initUI 뒤에 만든다)
  P.initUI = function (G) {
    const r = baseUI(G);
    if (r !== false) {
      G.spawnDolls = function () {};      // 자유 뽑기 인형은 깔지 않는다
      G.ghost = () => true;               // 여기서 한 일은 도감·퀘스트에 적지 않는다
      G.state.free = true;
      G.roundDbg = () => ({ live: true, mode: T0 && T0.step === 'end' ? 'card' : 'play', round: { g: GAUGE } });
    }
    return r;
  };
  const baseClaw = P.initClaw;
  P.initClaw = function (G) {
    const r = baseClaw(G);
    if (r !== false) { try { T0 = practice(G); } catch (e) { const el = document.getElementById('err'); if (el) { el.textContent = (e && e.message) || e; el.hidden = false; } } }
    return r;
  };

  const HAND = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M14 4c3 0 5 2 5 5v16l3-1c2-3 6-2 7 0 2-2 6-1 6 1 3-1 6 1 6 4v10c0 9-6 15-14 15h-3c-6 0-9-2-12-7L4 34c-2-4 3-7 6-4l0 0V9c0-3 1-5 4-5z" fill="#fff" stroke="#38204a" stroke-width="3" stroke-linejoin="round"/></svg>';

  function practice(G) {
    const { THREE, scene, state: s, dolls, TYPES, STEP, HOME } = G, SK = P.skin, ME = P.me;
    const app = document.getElementById('app'), stage = document.getElementById('stage'), hud = document.getElementById('hud');
    const first = newbie(), KEEP = (location.search.match(/[?&](release=1|off=[\w,%]+)/g) || []).map((q) => q.slice(1));
    const link = (page, more) => page + '?' + [more].concat(KEEP).join('&');
    const h = hook(G), view = G.view;
    const st = document.createElement('style');
    st.textContent =
      '.om #hud .brand,.om #hud .tag,.om #coins,#toast,#popNote{display:none}' +      // 획득 팝업의 단추 줄도 뺀다: 여기서 뽑은 것은 적지 않는다
      '#tuTitle{flex:1 1 auto;min-width:0;height:max(36px,calc(46*var(--p)));border-radius:99px;background:linear-gradient(#fff9ee,#ffedd4);color:#38204a;text-align:center;font:400 var(--f2)/max(36px,calc(46*var(--p))) var(--jua);white-space:nowrap;box-shadow:0 0 0 calc(1.5*var(--p)) #efc7a4,0 calc(3*var(--p)) 0 calc(1*var(--p)) #d79b78}' +
      '#tuSkip{position:relative;flex:none;min-width:44px;height:max(34px,calc(36*var(--p)));padding:0 calc(13*var(--p));border:0;border-radius:99px;background:#fff6e8;color:#5b3d93;font:400 var(--f4)/1 var(--jua);white-space:nowrap;box-shadow:0 calc(2.5*var(--p)) 0 #c9a9c4}#tuSkip::after{content:"";position:absolute;inset:-6px}' +
      '#tuSay{position:absolute;z-index:5;left:50%;top:calc(66*var(--p));transform:translateX(-50%);width:max-content;max-width:calc(100% - 16px);box-sizing:border-box;padding:calc(8*var(--p)) calc(16*var(--p));border-radius:99px;background:#fff6e8;color:#38204a;font:400 var(--f3)/1.25 var(--jua);text-align:center;white-space:nowrap;pointer-events:none;box-shadow:0 calc(3*var(--p)) 0 #c98d86,0 calc(5*var(--p)) calc(8*var(--p)) rgba(40,10,60,.4)}' +
      '#tuSay.warn{background:#ffdf5e}#tuSay.pop{animation:tuPop .34s cubic-bezier(.2,1.8,.4,1)}@keyframes tuPop{from{transform:translateX(-50%) scale(.6)}}' +
      '.tu-ring,.tu-hand{position:absolute;z-index:11;pointer-events:none;left:0;top:0}' +
      '.tu-ring{box-sizing:border-box;border:calc(4*var(--p)) solid #ffc94d;border-radius:99px;box-shadow:0 0 calc(8*var(--p)) #fff,inset 0 0 calc(6*var(--p)) #fff;animation:tuRing .9s ease-in-out infinite alternate}' +
      '.tu-ring.hot{border-color:#ff3f8c}@keyframes tuRing{to{transform:scale(1.1)}}' +
      '.tu-hand{width:calc(46*var(--p));height:calc(54*var(--p));margin:calc(-4*var(--p)) 0 0 calc(-13*var(--p));filter:drop-shadow(0 calc(3*var(--p)) calc(3*var(--p)) rgba(30,8,60,.45))}.tu-hand svg{display:block;width:100%;height:100%}' +
      '.tu-hand.tap{animation:tuTap .8s ease-in-out infinite}@keyframes tuTap{50%{transform:translate(calc(5*var(--p)),calc(9*var(--p))) scale(.92)}}' +
      '.tu-hand.swipe{animation:tuSwipe 1.5s ease-in-out infinite}@keyframes tuSwipe{0%{transform:translateX(calc(80*var(--p)));opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translateX(calc(-80*var(--p)));opacity:0}}' +
      '.tu-hand.drag{animation:tuDrag 1.2s ease-out infinite}@keyframes tuDrag{0%{transform:translate(0,0)}70%,100%{transform:translate(var(--dx),var(--dy))}}' +
      '#itBar{justify-content:center;align-items:center}#tuDots{position:relative;display:flex;gap:calc(12*var(--p))}#tuDots i{width:calc(12*var(--p));height:calc(12*var(--p));border-radius:99px;background:rgba(255,246,232,.26)}#tuDots i.did{background:#79dfcf}#tuDots i.at{background:#ffc94d;box-shadow:0 0 0 calc(3*var(--p)) rgba(255,201,77,.32)}' +
      '#tuEnd{position:absolute;z-index:10;left:12px;right:12px;margin:0 auto;bottom:calc(10*var(--p) + env(safe-area-inset-bottom,0px));max-width:420px;box-sizing:border-box;padding:calc(16*var(--p)) calc(14*var(--p));text-align:center}' +
      '#tuEnd .u-note{color:var(--ink);font-size:var(--f3);white-space:normal;text-wrap:balance;display:flex;align-items:center;justify-content:center;gap:calc(6*var(--p))}#tuEnd .u-note>svg,#tuEnd .u-note .pic{flex:none;width:calc(26*var(--p));height:calc(26*var(--p));margin:0}#tuEnd .st-gold{align-self:center;margin-top:var(--g2)}' +
      '@media (prefers-reduced-motion:reduce){.tu-ring,.tu-hand,#tuSay.pop{animation:none!important}}';
    document.head.appendChild(st);
    document.body.classList.add('om');

    const make = (tag, id, cls, parent) => { const el = document.createElement(tag); if (id) el.id = id; if (cls) el.className = cls; parent.appendChild(el); return el; };
    const back = make('button', 'omBack', 'sk-round', hud), title = make('span', 'tuTitle', 'fit1', hud), goal = make('span', 'omGoal', '', hud), skip = make('button', 'tuSkip', '', hud);
    back.type = skip.type = 'button'; back.setAttribute('aria-label', T('뒤로')); back.innerHTML = SK.ic('back');
    title.textContent = T('연습'); goal.hidden = true; skip.textContent = T('건너뛰기');
    const life = make('div', 'omLife', '', stage), say = make('div', 'tuSay', 'fit1', stage);
    life.hidden = true; say.setAttribute('role', 'status');
    let stars = '<span class="rd-stars">';
    for (let k = 0; k < 5; k++) stars += '<i class="lv"><svg viewBox="0 0 24 24"><path class="b" d="' + STAR_D + '"/><path class="g" d="M7.600 9.200c.9-.2 1.800-.3 2.400-1.400"/></svg></i>';
    life.innerHTML = stars + '</span>';
    const STEPS = ['move', 'look', 'nudge', 'grab', 'solo'], bar = document.getElementById('itBar'), dots = bar && make('span', 'tuDots', '', bar);
    if (dots) { dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = STEPS.map(() => '<i></i>').join(''); }
    const rings = [0, 1].map(() => make('i', '', 'tu-ring', app)), hand = make('i', '', 'tu-hand', app);
    hand.innerHTML = HAND;
    rings.forEach((e) => { e.hidden = true; }); hand.hidden = true;
    const marker = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3, 14), new THREE.MeshBasicMaterial({ color: 0x79dfcf }));
    marker.rotation.x = Math.PI; marker.visible = false; scene.add(marker);
    const guide = P.makeGuide ? P.makeGuide(G) : null;

    let step = '', board = BOARD1, target = null, nudged = false, still = 0, last = 0, said = '', sayUntil = 0, tried = false, idle = 0, fail = '', failAt = 0, won = null, wonAt = 0, end = null, endAt = 0, laid = false;

    function lay(list) {
      for (const d of dolls) scene.remove(d.mesh);
      dolls.length = 0;
      if (G.rig) G.rig.reset();
      Object.assign(s, { held: null, contacts: [], queue: 0 });
      s.guard = 99;
      for (const [id, x, z] of list) { const t = TYPES.find((q) => q.id === id), d = G.makeDoll(t, x, t.r + 0.1, z); d.q.set(0, 0, 0, 1); dolls.push(d); }
      for (let i = 0; i < 180; i++) G.physStep(STEP);
      s.guard = 0;
      target = dolls[0]; G.targets = [target];
    }
    const pop = () => { say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); };
    function tell(text, cls, keep) {
      say.hidden = !text;
      if (text !== said) { said = text; if (text) { say.textContent = T(text); pop(); } }
      say.classList.toggle('warn', cls === 'warn');
      if (keep) sayUntil = performance.now() + keep;
    }
    function go(next) {
      step = next; still = 0; tried = false; idle = 0; fail = ''; shot = null;
      const at = step === 'end' ? STEPS.length : STEPS.indexOf(step);
      if (dots) [...dots.children].forEach((e, i) => { e.className = i < at ? 'did' : i === at ? 'at' : ''; });
      G.clearInput();
    }

    const A = () => app.getBoundingClientRect();
    const rectOf = (el) => { const r = el.getBoundingClientRect(), a = A(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
    const v = new THREE.Vector3();
    function screenOf(x, y, z) {
      v.set(x, y, z).project(G.camera);
      const c = rectOf(document.getElementById('game'));
      return { x: c.x + (v.x + 1) / 2 * c.w, y: c.y + (1 - v.y) / 2 * c.h, k: c };
    }
    const dollBox = (d) => { const p = screenOf(d.x, d.y, d.z), q = screenOf(d.x + d.r * Math.cos(view.az), d.y, d.z - d.r * Math.sin(view.az)), R = Math.hypot(q.x - p.x, q.y - p.y) * 1.45; return { x: p.x - R, y: p.y - R, w: R * 2, h: R * 2 }; };
    function ring(i, b, hot) {
      const e = rings[i];
      e.hidden = !b;
      if (!b) return;
      e.style.left = b.x.toFixed(1) + 'px'; e.style.top = b.y.toFixed(1) + 'px'; e.style.width = b.w.toFixed(1) + 'px'; e.style.height = b.h.toFixed(1) + 'px';
      e.classList.toggle('hot', !!hot);
    }
    function point(x, y, kind, dx, dy) {
      hand.hidden = x === null;
      if (x === null) return;
      const c = 'tu-hand ' + kind;
      if (hand.className !== c) hand.className = c;
      hand.style.left = x.toFixed(1) + 'px'; hand.style.top = y.toFixed(1) + 'px';
      if (kind === 'drag') { hand.style.setProperty('--dx', dx.toFixed(0) + 'px'); hand.style.setProperty('--dy', dy.toFixed(0) + 'px'); }
    }
    const none = () => { ring(0, null); ring(1, null); point(null); };
    function aimMarks() {
      const b = dollBox(target), k = rectOf(document.getElementById('knob'));
      ring(0, b); ring(1, null);
      if (G.stick.id !== null) { point(null); return; }
      const c = screenOf(s.gx, target.y, s.gz), ax = b.x + b.w / 2 - c.x, ay = b.y + b.h / 2 - c.y, n = Math.hypot(ax, ay) || 1, m = k.w * 0.55;
      point(k.x + k.w / 2, k.y + k.h / 2, 'drag', ax / n * m, ay / n * m);
    }
    function padMarks() {
      const a = screenOf(s.gx, 0, s.gz), b = screenOf(target.x, 0, target.z), dx = b.x - a.x, dy = b.y - a.y;
      const k = Math.abs(dx) > Math.abs(dy) * 1.6 ? (dx > 0 ? 'pr' : 'pl') : dy > 0 ? 'pd' : 'pu', pad = document.getElementById('pad');
      if (!pad) { none(); return; }
      const p = rectOf(pad), W = p.w, cx = p.x + W / 2, cy = p.y + p.h / 2, R = W * 0.38, at = { pu: [0, -1], pr: [1, 0], pd: [0, 1], pl: [-1, 0] }[k];
      ring(0, { x: cx + at[0] * R - W * 0.13, y: cy + at[1] * R - W * 0.13, w: W * 0.26, h: W * 0.26 }); ring(1, null);
      point(cx + at[0] * R, cy + at[1] * R, 'tap');
    }
    function grabMarks() {
      const b = rectOf(document.getElementById('btnGrab')), g = document.querySelector('#gauge .perfect'), nd = document.querySelector('#gauge .nd.rl');
      let hot = false;
      if (g && nd) { const p = rectOf(g), n = rectOf(nd), c = n.x + n.w / 2; hot = c >= p.x && c <= p.x + p.w; ring(1, { x: p.x - 5, y: p.y - 8, w: p.w + 10, h: p.h + 16 }, true); }
      ring(0, b, hot);
      point(b.x + b.w * 0.55, b.y + b.h * 0.6, 'tap');
    }

    G.checkWins = function () {
      for (let i = dolls.length - 1; i >= 0; i--) {
        const d = dolls[i];
        if (d.held || d.y >= -d.r - 5) continue;
        dolls.splice(i, 1); scene.remove(d.mesh);
        won = d === target ? 'yes' : won || 'other'; wonAt = performance.now();
        if (d === target) { G.showPopup(d.type, ''); if (G.ding) G.ding('great'); }
      }
    };
    G.onLose = ((f) => function (w, d) {
      if (f) f(w, d);
      if (!tried || won) return;
      failAt = s.time + (s.phase === 'return' ? 1 : 0);      // 나르다가 놓친 것은 출구로 떨어질 수도 있어 1초 두고 본다
      fail = (w === 'snag' ? '칸막이에 걸렸다' : why(h.result())) || (w === 'part' ? '귀나 꼬리보다 몸통' : '다시 한 번');
    })(G.onLose);
    function watch(dt, now) {
      if (won === 'yes') {
        tell('');      // 획득 팝업이 말한다
        if (now - wonAt > 1700 && s.phase === 'idle') {
          won = null; s.popupT = 0; if (G.popupEl) G.popupEl.classList.remove('show');
          if (board === BOARD1) solo(); else finish();
        }
        return;
      }
      if (s.phase !== 'idle') { if (fail && s.time >= failAt) tell(fail, 'warn'); else tell(s.held ? '출구까지 지켜보기' : ''); return; }
      idle += dt;
      if (idle < 1.1 || (idle < 4 && !dolls.every((d) => d.asleep))) return;
      const text = won === 'other' ? '표시한 인형이 아니다' : fail || why(h.result()) || '다시 한 번';
      won = null; lay(board); go(board === BOARD1 ? 'grab' : 'solo');
      tell(text, 'warn', 1600);
    }
    function solo() {
      board = BOARD2; lay(board); view.target = 0; view.elTarget = view.el0;
      title.hidden = true; goal.hidden = false; showGoal();
      go('solo');
    }
    const face = (t) => '<span class="rd-tint">' + ((G.dollIcon && G.dollIcon(t, 1, false, true)) || t.icon) + '</span>';
    function showGoal() {
      const t = target.type;
      goal.innerHTML = '<span class="om-ico">' + face(t) + '</span><b class="fit1">' + t.name + '</b><em class="rd-n sk-pill">' + T('연습') + '</em>';
    }
    function finish() {
      go('end');
      const r = read(), gift = !(r && r.g) && !(P.admin && P.admin.on);
      if (gift) ME.earn(GIFT);
      write({ s: 'done', n: first || (r && r.n) ? 1 : 0, g: gift || (r && r.g) ? 1 : 0 });
      life.hidden = false; say.hidden = true; skip.hidden = true; marker.visible = false;
      end = make('div', 'tuEnd', 'u', app);
      end.innerHTML = '<p class="u-note">' + STAR_SVG + T('별 1개로 한 번 잡기') + '</p><p class="u-note">' + face(target.type) + T('별이 남아 있을 때 목표 뽑기') + '</p>' +
        (gift ? '<span class="st-gold">' + P.store.coin + '<b>+' + GIFT + '</b></span>' : '') +
        '<div class="u-btns">' + SK.btn(T(first ? '1-1 시작' : '로비'), 'data-act="go"') + '</div>';
      endAt = performance.now();
      end.addEventListener('click', (e) => { if (performance.now() - endAt > 400 && e.target.closest('[data-act]')) leave(first); });
    }
    let gone = false;
    function leave(toRound, toTitle) {
      if (gone) return;
      gone = true;
      if (P.bgm) P.bgm.fade();
      if (toRound) P.hop(link('design.html', 'round=1'));
      else if (toTitle) P.hop('index.html');
      else P.backTo(link('index.html', 'at=lobby'), 'index.html?at=lobby');
    }
    const stepBack = () => { leave(false, first && step !== 'end'); return 'go'; };
    back.addEventListener('click', stepBack);
    P.onBack(stepBack);
    skip.addEventListener('click', () => { if (first && !(read() || {}).s) write({ s: 'skip', n: 1 }); leave(first); });      // 이미 마친 것을 '건너뜀'으로 바꾸지 않는다

    const baseGrab = G.tryGrab;
    G.tryGrab = function () {
      if (step !== 'grab' && step !== 'solo') { if (step && step !== 'end') pop(); return; }      // 옮기기·보기·화살표를 해 본 다음에 잡는다. 먼저 누르면 할 일을 다시 튕겨 보인다
      if (won) return;
      if (s.phase === 'idle' && Math.hypot(s.gx - HOME.x, s.gz - HOME.z) < 1.5 && !(s.guard > 0)) { tell('집게부터 옮기세요', 'warn', 1600); return; }
      const was = s.phase;
      baseGrab();
      if (was === 'idle' && s.phase === 'drop') { tried = true; sayUntil = 0; idle = 0; }
    };
    G.onNudge = ((f) => function () { if (f) f(); if (step === 'nudge') nudged = true; })(G.onNudge);

    const FAR = 7.5;      // 화살표로 맞출 만한 거리(cm)
    function tick() {
      const now = performance.now(), dt = Math.min((now - last) / 1000, 0.1); last = now;
      if (!laid) { if (!G.started) return; laid = true; lay(board); go('move'); }
      h.sample();
      const dx = Math.abs(s.gx + s.sx - target.x), dz = Math.abs(s.gz + s.sz - target.z), free = G.stick.id === null && !G.inp.x && !G.inp.y;
      const inBox = dolls.indexOf(target) >= 0, held = now < sayUntil;
      if (guide) guide.tick(step !== 'end' && step !== 'look');
      marker.visible = board === BOARD2 && step === 'solo' && inBox && s.phase === 'idle';
      if (marker.visible) { marker.position.set(target.x, target.y + target.r + 3 + Math.sin(now / 250) * 0.5, target.z); if (guide && guide.at.a > 0 && G.guideLift) marker.position.y += G.guideLift(marker, target.x, marker.position.y, target.z, 1, 1.5); }

      if (step === 'end') { ring(0, rectOf(life)); ring(1, rectOf(goal)); point(null); return; }
      if (tried || won) { none(); watch(dt, now); return; }
      if (step === 'move') {
        if (!held) tell('조이스틱으로 집게를 인형 위로');
        aimMarks();
        const rx = Math.abs(s.gx - target.x), rz = Math.abs(s.gz - target.z);
        if (rx < 1.8 && rz < FAR && (rz > 3 || free)) go('look');
      } else if (step === 'look') {
        tell('화면을 옆으로 밀어서 보기');
        const c = screenOf(0, 8, 0).k;
        ring(0, null); ring(1, null); point(c.x + c.w / 2, c.y + c.h * 0.56, 'swipe');
        if (Math.abs(view.az) > 0.95) { go('nudge'); nudged = false; }
      } else if (step === 'nudge') {
        const off = dx > FAR || dz > FAR ? '조이스틱으로 집게를 인형 위로' : dz > 1.8 ? '화살표로 앞뒤 맞추기' : dx > 1.8 ? '화살표로 좌우 맞추기' : nudged ? '' : '화살표를 눌러 조금 옮기기';
        if (off) { tell(off); if (dx > FAR || dz > FAR) aimMarks(); else padMarks(); still = 0; }
        else { none(); still = free ? still + dt : 0; if (nudged && still > 0.45) go('grab'); }
      } else if (step === 'grab' || step === 'solo') {
        const far = dx > 2.4 || dz > FAR, deep = dz > 2.4;      // 다시 하는 사람: 조이스틱으로 가까이, 앞뒤는 화살표로
        if (!held) tell(step === 'solo' ? '표시한 인형 뽑기' : far ? '조이스틱으로 집게를 인형 위로' : deep ? '화살표로 앞뒤 맞추기' : '바늘이 분홍 칸일 때 잡기');
        if (step === 'solo') none(); else if (far) aimMarks(); else if (deep) padMarks(); else grabMarks();
      }
    }
    const refresh = G.refreshUI;
    G.refreshUI = function () { refresh(); tick(); };
    return { get step() { return step; }, dbg: () => ({ step, said: say.textContent, target, board: board === BOARD1 ? 1 : 2, first, shot: h.result() }), set(n) { board = n === 2 ? BOARD2 : BOARD1; won = null; lay(board); go(n === 2 ? 'solo' : 'grab'); } };      // set 은 시험용
  }
  P.tutorDbg = () => T0 && T0.dbg(); P.tutorSet = (n) => T0 && T0.set(n);
})();

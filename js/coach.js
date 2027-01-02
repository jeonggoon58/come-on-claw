'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof document === 'undefined') return;
  Object.assign(P.EN = P.EN || {}, {
    '기계 하나가 <b>스테이지</b> 하나예요. 옆으로 밀면 다음 기계가 보여요.': 'Each machine is a <b>stage</b>. Swipe to see the next one.',
    '이걸 누르면 <b>다음 라운드</b>가 보여요. 시작할 때 코인을 하나 써요.': 'Tap this to see your <b>next round</b>. Starting it costs one coin.',
    '<b>코인</b>은 여기서 봐요. 10분에 하나씩 20개까지 채워져요.': 'Your <b>coins</b> are here. One comes back every 10 minutes, up to 20.',
    '<b>상점</b>에서는 골드로 아이템과 가구를 사요.': 'Spend gold on items and furniture in the <b>shop</b>.',
    '지금까지 뽑은 인형은 <b>도감</b>에 모여 있어요.': 'Every doll you\'ve won is in the <b>collection</b>.',
    '단추 넷을 모은 인형은 <b>내 방</b>에서 놀아요. 방도 꾸며 보세요.': 'Dolls with four buttons live in <b>your room</b>. Decorate it for them!',
    '<b>퀘스트</b>를 깨면 상을 받아요. 새로 깬 게 있으면 숫자가 떠요.': 'Finish <b>quests</b> for rewards. A number shows when you finish one.',
    '<b>인형 탑</b>은 인형을 높이높이 쌓는 놀이예요.': 'In the <b>Tower</b> you stack dolls way up high.',
    '받은 아이템은 <b>가방</b>에 들어가요.': 'Items you get go in your <b>bag</b>.',
    '다시 보고 싶으면 <b>설정</b>에서 튜토리얼을 눌러요.': 'To see this again, open Tutorial in <b>settings</b>.',
    '여기가 로비예요!': 'This is the lobby!',
    '어디에 뭐가 있는지 잠깐 볼까요?': 'Want a quick look around?',
    '둘러보기': 'Look around',
  });
  Object.assign(P.JA = P.JA || {}, {
    '기계 하나가 <b>스테이지</b> 하나예요. 옆으로 밀면 다음 기계가 보여요.': 'マシン1台が<b>ステージ</b>1つ。横にスワイプすると次が見えます。',
    '이걸 누르면 <b>다음 라운드</b>가 보여요. 시작할 때 코인을 하나 써요.': 'これを押すと<b>次のラウンド</b>が見られます。始めるときにコインを1枚使います。',
    '<b>코인</b>은 여기서 봐요. 10분에 하나씩 20개까지 채워져요.': '<b>コイン</b>はここ。10分に1枚、20枚まで戻ります。',
    '<b>상점</b>에서는 골드로 아이템과 가구를 사요.': '<b>ショップ</b>ではゴールドでアイテムや家具が買えます。',
    '지금까지 뽑은 인형은 <b>도감</b>에 모여 있어요.': 'これまで取った子は<b>図鑑</b>で見られます。',
    '단추 넷을 모은 인형은 <b>내 방</b>에서 놀아요. 방도 꾸며 보세요.': 'ボタンが4つそろった子は<b>マイルーム</b>にいます。部屋もかざってみて。',
    '<b>퀘스트</b>를 깨면 상을 받아요. 새로 깬 게 있으면 숫자가 떠요.': '<b>ミッション</b>をクリアするとごほうび。新しくクリアすると数字が出ます。',
    '<b>인형 탑</b>은 인형을 높이높이 쌓는 놀이예요.': '<b>タワー</b>はぬいぐるみを高く積むあそびです。',
    '받은 아이템은 <b>가방</b>에 들어가요.': 'もらったアイテムは<b>もちもの</b>に入ります。',
    '다시 보고 싶으면 <b>설정</b>에서 튜토리얼을 눌러요.': 'もう一度見たいときは<b>設定</b>のチュートリアルから。',
    '여기가 로비예요!': 'ここがロビーです！',
    '어디에 뭐가 있는지 잠깐 볼까요?': 'どこに何があるか、ちょっと見てみますか？',
    '둘러보기': '見てみる',
  });
  const T = P.T;
  const CSS =
    '.co-dim{position:absolute;z-index:14;left:0;top:0;width:100%;height:100%;overflow:hidden;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}' +
    '.co-dim.full{background:rgba(24,12,62,.66)}.co-hole{position:absolute;box-sizing:border-box;border:calc(3*var(--p)) solid #ffc94d;border-radius:calc(20*var(--p));box-shadow:0 0 0 3000px rgba(24,12,62,.66),0 0 calc(12*var(--p)) rgba(255,214,110,.9);animation:coHole .9s ease-in-out infinite alternate}' +
    '@keyframes coHole{to{box-shadow:0 0 0 3000px rgba(24,12,62,.66),0 0 calc(4*var(--p)) rgba(255,214,110,.5)}}' +
    '.co-box{position:absolute;z-index:15;left:calc(10*var(--p));right:calc(10*var(--p));margin:0 auto;max-width:430px;box-sizing:border-box;display:flex;align-items:center;gap:calc(10*var(--p));min-height:calc(76*var(--p));padding:calc(10*var(--p)) calc(16*var(--p)) calc(10*var(--p)) calc(10*var(--p));border-radius:calc(24*var(--p));' +
      'background:linear-gradient(#fffaf2,#fff0dc);color:#38204a;font:400 var(--f3)/1.4 var(--jua);text-align:left;box-shadow:0 0 0 calc(2*var(--p)) #efc7a4,0 calc(5*var(--p)) 0 calc(1*var(--p)) #d79b78,0 calc(9*var(--p)) calc(16*var(--p)) rgba(30,8,60,.45)}' +
    '.co-box.co-pop{animation:coPop .3s cubic-bezier(.2,1.7,.4,1)}@keyframes coPop{from{transform:scale(.86);opacity:.3}}.co-box.task{pointer-events:none}.co-box.warn{background:linear-gradient(#fff6cf,#ffe486)}' +
    '.co-face{position:relative;flex:none;width:calc(58*var(--p));height:calc(58*var(--p));border-radius:50%;background:radial-gradient(circle at 50% 30%,#d9f6f0,#a9e4da);box-shadow:0 0 0 calc(2.5*var(--p)) #fff,0 0 0 calc(4*var(--p)) #79cfc0;overflow:hidden}.co-face .rd-tint,.co-face .pic{display:block;width:100%;height:100%;margin:0}.co-face>*{animation:coNod 1.5s ease-in-out infinite}@keyframes coNod{50%{transform:translateY(calc(2.5*var(--p))) rotate(-3deg)}}' +
    '.co-in{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:calc(7*var(--p))}.co-in p{margin:0;text-wrap:pretty;word-break:keep-all;overflow-wrap:anywhere}html[lang=ja] .co-in p{word-break:normal;overflow-wrap:break-word;line-break:strict;text-wrap:balance}.co-in p b{font-weight:400;color:#d81f6d}.co-in .co-h{font-size:var(--f2);line-height:1.3}' +
    '.co-b{display:flex;align-items:center;justify-content:flex-end;gap:calc(8*var(--p))}.co-b button{position:relative;flex:none;min-width:calc(86*var(--p));height:max(36px,calc(38*var(--p)));padding:0 calc(18*var(--p));border:0;border-radius:99px;background:linear-gradient(#ff72aa,#ea3a80);color:#fff;font:400 var(--f3)/1 var(--jua);white-space:nowrap;box-shadow:0 calc(3*var(--p)) 0 #a5145a,inset 0 1px 0 rgba(255,255,255,.5)}.co-b button::after{content:"";position:absolute;inset:-5px}.co-b button:active{transform:translateY(2px)}.co-b button.q{min-width:0;padding:0 calc(14*var(--p));font-size:var(--f4);background:#fffaf2;color:#5b3d93;box-shadow:inset 0 0 0 calc(2*var(--p)) #d9c4ea,0 calc(3*var(--p)) 0 #dfc9e6}' +
    '.co-n{margin-right:auto;color:#a487b8;font-size:var(--f5);font-variant-numeric:tabular-nums}' +
    '.co-box.big{flex-direction:column;align-items:stretch;padding:calc(18*var(--p)) calc(18*var(--p)) calc(16*var(--p));text-align:center}.co-box.big .co-face{align-self:center;width:calc(104*var(--p));height:calc(104*var(--p));margin-top:calc(-62*var(--p))}.co-box.big .co-in{flex:none}.co-box.big .co-h{font-size:var(--f1)}.co-box.big .co-b{flex-direction:column;align-items:stretch;gap:calc(10*var(--p));margin-top:calc(6*var(--p))}.co-box.big .co-b button{height:max(44px,calc(50*var(--p)));font-size:var(--f2)}.co-box.big .co-b button.q{height:max(40px,calc(42*var(--p)));font-size:var(--f3)}' +
    '.co-pic{display:flex;align-items:center;justify-content:center;gap:calc(8*var(--p));min-height:calc(46*var(--p));padding:calc(7*var(--p)) calc(8*var(--p));border-radius:calc(16*var(--p));background:#f3e9fb}.co-pic>svg,.co-pic .itm,.co-pic .tkt{flex:none;width:calc(44*var(--p));height:calc(44*var(--p))}.co-pic .rd-tint,.co-pic .rd-tint .pic{display:block;flex:none;width:calc(52*var(--p));height:calc(52*var(--p));margin:0}.co-pic .bt,.co-pic .bt svg{display:block;width:calc(25*var(--p));height:calc(25*var(--p))}.co-pic .coin{width:calc(38*var(--p));height:calc(38*var(--p))}.co-pic em{font-style:normal;color:#8a6aa8;font-size:var(--f1)}.co-pic b{font-weight:400;font-size:var(--f1);color:#8a5200}' +
    '.co-it{display:grid;gap:calc(4*var(--p));width:100%}.co-it span{display:flex;align-items:center;gap:calc(5*var(--p));min-width:0;font-size:var(--f4);line-height:1.15}.co-it .itm,.co-it .tkt{width:calc(30*var(--p));height:calc(30*var(--p))}' +
    '.co-skip{position:absolute;z-index:16;right:calc(12*var(--p));top:calc(11*var(--p) + env(safe-area-inset-top,0px));min-width:44px;height:max(34px,calc(36*var(--p)));padding:0 calc(14*var(--p));border:0;border-radius:99px;background:#fff6e8;color:#5b3d93;font:400 var(--f4)/1 var(--jua);white-space:nowrap;box-shadow:0 calc(2.5*var(--p)) 0 #c9a9c4}.co-skip::after{content:"";position:absolute;inset:-6px}.co-skip:active{transform:translateY(2px)}' +
    '@media (prefers-reduced-motion:reduce){.co-hole,.co-box.co-pop,.co-face>*{animation:none!important}}';
  let styled = false;

  P.coach = function (host, o) {
    if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
    const make = (tag, cls) => { const e = document.createElement(tag); e.className = cls; e.hidden = true; host.appendChild(e); return e; };
    const dim = make('div', 'co-dim'), hole = document.createElement('i'), box = make('div', 'co-box'), skip = make('button', 'co-skip');
    hole.className = 'co-hole'; dim.appendChild(hole); box.setAttribute('role', 'status'); skip.type = 'button'; skip.textContent = T('건너뛰기'); skip.hidden = !o.skip;
    let cur = null, at = 0, said = '', live = true, top = 0;
    const rectOf = (e) => { const r = e.getBoundingClientRect(), a = host.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
    const spot = () => { let q = cur && cur.at; if (typeof q === 'function') q = q(); if (q && q.nodeType) q = q.offsetWidth ? rectOf(q) : null; return q; };
    const pop = () => { box.classList.remove('co-pop'); void box.offsetWidth; box.classList.add('co-pop'); };
    function place() {
      const H = host.clientHeight, W = host.clientWidth, h = box.offsetHeight, r = spot(), gap = 14;
      dim.classList.toggle('full', !r); hole.hidden = !r;
      if (cur && cur.big) top = (H - h) / 2 + 20;
      else if (!r) top = (H - h) / 2;
      else {
        const m = 5, x = Math.max(r.x - m, 2), y = Math.max(r.y - m, 2), w = Math.min(r.x + r.w + m, W - 2) - x, k = Math.min(r.y + r.h + m, H - 2) - y;
        hole.style.left = x.toFixed(1) + 'px'; hole.style.top = y.toFixed(1) + 'px'; hole.style.width = w.toFixed(1) + 'px'; hole.style.height = k.toFixed(1) + 'px';
        const under = H - (y + k) - gap * 2, over = y - gap - 58;      // 위에는 건너뛰기 단추의 자리를 남긴다
        top = under >= h && (r.y + r.h / 2 < H / 2 || over < h) ? y + k + gap : over >= h ? y - h - gap : Math.max(58, Math.min((H - h) / 2, H - h - 8));
      }
      box.style.top = Math.round(top) + 'px'; box.style.bottom = '';
    }
    function draw(p, cls) {
      box.className = 'co-box' + cls;
      box.innerHTML = '<span class="co-face" aria-hidden="true">' + o.face() + '</span><div class="co-in">' + (p.h ? '<p class="co-h">' + p.h + '</p>' : '') + (p.t ? '<p>' + p.t + '</p>' : '') + (p.pic ? '<div class="co-pic">' + p.pic + '</div>' : '') +
        (p.btn ? '<div class="co-b">' + (p.n ? '<span class="co-n">' + p.n + '</span>' : '') + [p.no ? '<button type="button" class="q" data-co="2">' + p.no[0] + '</button>' : '', '<button type="button" data-co="1">' + p.btn + '</button>'][p.big ? 'reverse' : 'slice']().join('') + '</div>' : '') + '</div>';
      box.hidden = false;
    }
    const C = {
      get on() { return !!cur; }, get text() { return box.hidden ? '' : box.textContent; },
      page(p) {
        cur = Object.assign({ btn: T('다음') }, p); at = performance.now(); said = '';
        dim.hidden = false; skip.hidden = !o.skip || !!p.big; draw(cur, p.big ? ' big' : ''); place(); pop();
        if (o.snd) o.snd(p.big ? 'open' : 1.15);
      },
      task(text, warn, y) {
        const k = text + (warn ? '!' : ''); if (cur) { cur = null; dim.hidden = true; }
        skip.hidden = !o.skip;
        if (!text) { box.hidden = true; said = ''; return; }
        if (k !== said) { said = k; draw({ t: text }, ' task' + (warn ? ' warn' : '')); pop(); }
        box.style.top = (y || calcTop()) + 'px';
      },
      tick() { if (!live) return; if (cur) place(); if (o.seat && !skip.hidden) { if (!o.seat.offsetWidth) o.seat.style.width = skip.offsetWidth + 'px'; const r = rectOf(o.seat); skip.style.right = 'auto'; skip.style.left = r.x + 'px'; skip.style.top = r.y + 'px'; } },
      next() { const p = cur; if (!p) return; cur = null; dim.hidden = true; box.hidden = true; said = ''; if (p.next) p.next(); },
      hide() { cur = null; dim.hidden = box.hidden = true; said = ''; },
      kill() { live = false; cur = null; dim.remove(); box.remove(); skip.remove(); },
    };
    const calcTop = () => { const h = document.getElementById('hud'); return (h ? h.offsetHeight : 58) + 8; };
    const press = (e) => {
      if (!cur || performance.now() - at < 280) return;      // 급하게 두 번 누른 것이 한 장을 건너뛰지 않게
      const b = e.target.closest('[data-co]');
      if (cur.big && !b) return;                             // 첫인사와 마지막은 단추로만
      if (b && b.dataset.co === '2') { const f = cur.no[1]; C.hide(); f(); return; }
      C.next();
    };
    dim.addEventListener('click', press); box.addEventListener('click', press);
    skip.addEventListener('click', () => { if (o.skip) o.skip(); });
    return C;
  };

  P.lobbyTour = function (app, o) {
    const $ = (id) => document.getElementById(id), C = P.coach(app, { face: o.face, snd: o.snd });
    const seen = (e) => e && !e.hidden && e.offsetWidth > 0;
    const L = [
      { at: () => { const e = app.querySelector('#lbRow'), r = e.getBoundingClientRect(), a = app.getBoundingClientRect(), w = r.width * 0.78; return { x: r.left - a.left + (r.width - w) / 2, y: r.top - a.top + 4, w, h: r.height - 8 }; }, t: T('기계 하나가 <b>스테이지</b> 하나예요. 옆으로 밀면 다음 기계가 보여요.') },
      { e: 'btnGo', t: T('이걸 누르면 <b>다음 라운드</b>가 보여요. 시작할 때 코인을 하나 써요.') },
      { e: 'coin', t: T('<b>코인</b>은 여기서 봐요. 10분에 하나씩 20개까지 채워져요.') },
      { e: 'btnShop', t: T('<b>상점</b>에서는 골드로 아이템과 가구를 사요.') },
      { e: 'nDex', t: T('지금까지 뽑은 인형은 <b>도감</b>에 모여 있어요.') },
      { e: 'btnRoom', t: T('단추 넷을 모은 인형은 <b>내 방</b>에서 놀아요. 방도 꾸며 보세요.') },
      { e: 'btnQuest', t: T('<b>퀘스트</b>를 깨면 상을 받아요. 새로 깬 게 있으면 숫자가 떠요.') },
      { e: 'btnTower', t: T('<b>인형 탑</b>은 인형을 높이높이 쌓는 놀이예요.') },
      { e: 'btnBag', t: T('받은 아이템은 <b>가방</b>에 들어가요.') },
      { e: 'btnGear', t: T('다시 보고 싶으면 <b>설정</b>에서 튜토리얼을 눌러요.') },
    ].filter((p) => p.at || seen($(p.e)));
    let k = -1, raf = 0;
    const loop = () => { C.tick(); raf = requestAnimationFrame(loop); };
    function end() { cancelAnimationFrame(raf); C.kill(); o.done(); }
    function next() {
      if (++k >= L.length) { end(); return; }
      const p = L[k];
      C.page({ t: p.t, at: p.at || $(p.e), n: (k + 1) + '/' + L.length, btn: T(k === L.length - 1 ? '좋아요!' : '다음'), no: k === L.length - 1 ? null : [T('건너뛰기'), end], next });
    }
    C.page({ big: 1, h: T('여기가 로비예요!'), t: T('어디에 뭐가 있는지 잠깐 볼까요?'), btn: T('둘러보기'), no: [T('건너뛰기'), end], next });
    loop();
    return { end, get k() { return k; } };
  };
})();

'use strict';
(function () {
  const P = window.PC, M = P && P.me, Q = P && P.quest;
  if (!M || !Q) return;
  const O = 'stroke="#fff6e8" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
  const svg = (h) => '<svg class="itm" viewBox="0 0 48 48" aria-hidden="true">' + h + '</svg>';
  const ART = {
    candy: svg('<path d="M9 13l8 6-9 9z" fill="#ffb3d1" ' + O + '/><path d="M39 35l-8-6 9-9z" fill="#ffb3d1" ' + O + '/><path d="M24 8.500l4.700 9.500 10.500 1.500-7.600 7.400 1.800 10.400L24 32.400l-9.400 4.900 1.800-10.400-7.600-7.400L19.300 18z" fill="#ffc72c" stroke="#fff6e8" stroke-width="5.500" stroke-linejoin="round"/><path d="M24 9.500l4.400 8.900 9.800 1.400-7.100 7 1.700 9.700L24 31.900l-8.800 4.600 1.700-9.700-7.100-7 9.800-1.400z" fill="#ffc72c" stroke="#f59a00" stroke-width="1.600" stroke-linejoin="round"/><path d="M24 13.500l2.600 5.700" stroke="#fff3b8" stroke-width="3" stroke-linecap="round"/><circle cx="17.500" cy="22.500" r="1.700" fill="#ff72aa"/><circle cx="27.500" cy="27.500" r="1.700" fill="#7fdcc6"/><circle cx="31" cy="21.500" r="1.400" fill="#ff72aa"/>'),
    lens: svg('<path d="M30 31l10 10" stroke="#fff6e8" stroke-width="11" stroke-linecap="round"/><path d="M30 31l10 10" stroke="#ff8a3c" stroke-width="6.500" stroke-linecap="round"/><circle cx="20.500" cy="20.500" r="14.500" fill="#ffc72c" ' + O + '/><circle cx="20.500" cy="20.500" r="10.500" fill="#bff0ff"/><circle cx="20.500" cy="21" r="5.200" fill="none" stroke="#ff72aa" stroke-width="2.400"/><circle cx="20.500" cy="21" r="1.700" fill="#ff72aa"/><path d="M13.500 18q1-4 4.500-5.500" stroke="#fff" stroke-width="2.400" stroke-linecap="round" fill="none"/>'),
    key: svg('<path d="M24 24v18" stroke="#fff6e8" stroke-width="10" stroke-linecap="round"/><path d="M24 23v19" stroke="#e0a018" stroke-width="5.500" stroke-linecap="round"/><path d="M24 36h7M24 41.500h5.500" stroke="#e0a018" stroke-width="4" stroke-linecap="round"/><path d="M24 22C20 8 5 7 5 16.500 5 26 19 26 24 18c5 8 19 8 19-1.500C43 7 28 8 24 22z" fill="#ffd24a" ' + O + '/><circle cx="13" cy="16.500" r="3.600" fill="#fff6e8" stroke="#e0a018" stroke-width="1.600"/><circle cx="35" cy="16.500" r="3.600" fill="#fff6e8" stroke="#e0a018" stroke-width="1.600"/>'),
  };
  const coin = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.800" r="10.200" fill="#c97a10"/><circle cx="12" cy="11.500" r="10.200" fill="#ffd03a"/><circle cx="12" cy="11.500" r="7.600" fill="#ffbe1c" stroke="#e79a08" stroke-width="1"/><path d="M13.200 6.500a5.200 5.200 0 1 0 3.700 7.300 4.500 4.500 0 1 1-3.700-7.300z" fill="#fff4bf"/></svg>';
  const ITEMS = [
    { id: 'candy', name: '별사탕', price: 120, desc: '별 +1 (라운드당 2개)' },
    { id: 'lens', name: '돋보기', price: 50, desc: '목표 표시 (클리어까지)' },
    { id: 'key', name: '되감기 태엽', price: 150, desc: '방금 놓친 1회 취소' },
    { id: 'ticket', name: '배치 리셋권', price: 300, desc: '인형 다시 섞기 (별 유지)' },
  ];
  P.TD(ITEMS);
  const T = P.T;
  const IDS = ITEMS.map((t) => t.id), item = (id) => ITEMS.find((t) => t.id === id);
  const icon = (id) => id === 'ticket' ? Q.TICKET : ART[id] || '';
  const money = (n) => coin + '<b>' + n.toLocaleString() + '</b>';
  const goldPill = () => '<span class="st-gold">' + money(M.gold) + '</span>';

  let ask = null, askT = 0, askAt = 0;
  function buyBtn(id, price, lock) {
    if (lock) return '<button class="st-buy lock" disabled>Lv.' + lock + '</button>';
    const on = ask === id;
    return '<button class="st-buy' + (on ? ' ask' : '') + (M.gold < price ? ' poor' : '') + '" data-buy="' + id + '" aria-label="' + T('골드 {n}에 구매', { n: price }) + '">' + (on ? T('살까요?') : money(price)) + '</button>';
  }
  function press(id, price, redraw) {
    if (M.gold < price) { ask = null; return false; }
    clearTimeout(askT);
    const soon = ask === id && performance.now() - askAt < 400;      // '살까요?'가 보인 뒤 0.4초 안의 누름은 두 번 톡톡 누른 것이라 사지 않는다
    if (ask !== id || soon) { if (!soon) { askAt = Infinity; setTimeout(() => { askAt = performance.now(); }, 0); } ask = id; askT = setTimeout(() => { ask = null; redraw(); }, 2600); return null; }
    ask = null;
    return M.pay(price);
  }
  const say = (el, h, bad) => { const m = el.querySelector('.st-say'); if (!m) return; m.innerHTML = h; m.classList.add('on'); m.classList.toggle('bad', !!bad); };

  const TABS = P.TD([['item', '아이템'], ['furni', '가구'], ['wall', '벽지·바닥'], ['claw', '집게']]);      // 집게 = 스킨(claw_skin.js)
  const tagGo = (price, id, lock) => lock ? '<span class="u-go st-no">' + P.skin.ic('lock') + 'Lv.' + lock + '</span>' : '<span class="u-go' + (ask === id ? ' hot' : M.gold < price ? ' st-no' : '') + '">' + (ask === id ? T('살까요?') : money(price)) + '</span>';
  const buyAttr = (id, name, price) => 'data-buy="' + id + '" aria-label="' + name + ', ' + T('골드 {n}에 구매', { n: price }) + '"';
  const goldRow = () => '<p class="st-top">' + goldPill() + '</p>';
  function shop(el, tab, o) {
    let cat = o.cat || 'all';
    const draw = (msg, bad) => {
      const SK = P.skin, old = el.querySelector('.u-list'), top = old ? old.scrollTop : 0, row = el.querySelector('.st-cats'), left = row ? row.scrollLeft : 0, F = P.FURNI || [], lv = M.level().lv;
      const PY = P.pay, tabs = PY && PY.packs() ? TABS.concat([['pack', T('충전')]]) : TABS; if (tab === 'pack' && tabs === TABS) tab = 'item';
      const C = tab === 'pack' ? PY.cats() : [], pc = C.some((c) => c[0] === cat) ? cat : C.length ? C[0][0] : '';
      let h = (pc === 'coin' ? PY.coinRow() : goldRow()) + SK.bar(tabs, tab, (v) => 'data-tab="' + v + '"');
      if (tab === 'pack') h += (C.length > 1 ? '<div class="st-cats py-cats">' + C.map((c) => '<button type="button" data-cat="' + c[0] + '" class="' + (c[0] === pc ? 'on' : '') + '">' + c[2] + c[1] + '</button>').join('') + '</div>' : '') + PY.html(pc);
      else if (tab === 'item') h += '<div class="u-list">' + ITEMS.filter((t) => t.id !== 'ticket' || !PY || !PY.sells('money')).map((t) => SK.row({ btn: 1, attr: buyAttr(t.id, t.name, t.price), pic: icon(t.id), n: M.has(t.id) || '', t: t.name, s: t.desc, end: tagGo(t.price, t.id) })).join('') + '</div>';
      else if (tab === 'claw') h += '<div class="u-list u-grid st-fix st-claw" style="--c:2">' + P.CLAWS.map((c) => {
        const id = 'claw_' + c.id, on = M.claw === c.id, had = !c.id || M.owns(id);
        return '<button type="button" class="u-cell st-card' + (on ? ' on' : '') + '" ' + (had ? 'data-claw="' + c.id + '" aria-pressed="' + on + '" aria-label="' + c.name + '"' : buyAttr(id, c.name, c.price)) + '><i class="u-pic" data-th="' + id + '"></i><b class="fit1">' + c.name + '</b>' + (on ? '<span class="u-go q">' + T('사용 중') + '</span>' : had ? '<span class="u-go">' + T('사용') + '</span>' : tagGo(c.price, id)) + '</button>';
      }).join('') + '</div>';
      else {
        const S = P.season, sn = (f) => !!f.season && !!S && f.season === S.id;      // 계절 물건은 그 계절에만 나온다(season.js)
        const list = F.filter((f) => f.price && (!f.season || sn(f)) && (tab === 'wall' ? f.cat === 'wall' || f.cat === 'floor' : f.cat !== 'wall' && f.cat !== 'floor'));
        const cats = tab === 'wall' ? [['all', T('전체')], ['wall', T('벽지')], ['floor', T('바닥')]] : [['all', T('전체')]].concat(P.FCATS || []);
        if (list.some(sn)) cats.splice(1, 0, ['season', S.name]);
        h += '<div class="st-cats">' + cats.map((c) => '<button type="button" data-cat="' + c[0] + '" class="' + (c[0] === cat ? 'on' : '') + '">' + c[1] + '</button>').join('') + '</div><div class="u-list u-grid st-fix" style="--c:3">' + (cat === 'season' ? '<p class="st-sn fit1">' + T('{m}월 {d}일까지', { m: S.end.m, d: S.end.d }) + '</p>' : '') +
          list.filter((f) => cat === 'all' || (cat === 'season' ? sn(f) : f.cat === cat)).sort((a, b) => sn(b) - sn(a) || (a.lv || 1) - (b.lv || 1) || a.price - b.price).map((f) => {
            const n = M.owns(f.id), lock = (f.lv || 1) > lv ? f.lv : 0, paper = f.cat === 'wall' || f.cat === 'floor', had = paper && n;
            return '<button type="button" class="u-cell st-card' + (lock ? ' lock' : '') + (sn(f) ? ' sn' : '') + '" ' + buyAttr(f.id, f.name, f.price) + (lock || had ? ' disabled' : '') + '>' + (sn(f) ? '<span class="u-tag hot">' + S.name + '</span>' : '') + '<i class="u-pic" data-th="' + f.id + '">' + (n && !paper ? '<u class="u-cnt">' + n + '</u>' : '') + '</i><b class="fit1">' + f.name + '</b>' + (had ? '<span class="u-go q">' + T('보유') + '</span>' : tagGo(f.price, f.id, lock)) + '</button>';
          }).join('') + '</div>';
      }
      h += '<p class="u-note u-say fit1"></p>';
      el.innerHTML = h;
      el.querySelector('.u-list').scrollTop = top;
      const cats = el.querySelector('.st-cats'); if (cats) cats.scrollLeft = left;      // 고른 갈래가 화면 밖으로 밀려나지 않게
      thumbs(el, o);
      if (msg) { const m = el.querySelector('.u-say'); m.innerHTML = msg; m.classList.toggle('bad', !!bad); }
    };
    el.className = 'st';
    el.onclick = (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.tab) { tab = b.dataset.tab; cat = 'all'; ask = null; el.innerHTML = ''; draw(); o.snd(1); return; }
      if (b.dataset.cat) { cat = b.dataset.cat; ask = null; el.querySelector('.u-list').scrollTop = 0; draw(); o.snd(1); return; }
      if (b.dataset.pay) { P.pay.press(b.dataset.pay).then((m) => { if (m && el.isConnected && tab === 'pack') { draw(m[0], m[1]); o.snd(m[1] ? 0.6 : 2); } }); return; }
      if (b.dataset.claw !== undefined) { if (M.claw !== b.dataset.claw) { M.clawSet(b.dataset.claw); ask = null; draw(); o.snd(1.5); } return; }
      const id = b.dataset.buy; if (!id) return;
      const skin = id.startsWith('claw_') && P.CLAWS.find((c) => c.id === id.slice(5)), t = item(id), f = skin || t || P.FURNI.find((x) => x.id === id), r = press(id, f.price, draw);
      if (r === false) { draw(T('골드 부족'), true); o.snd(0.6); return; }
      if (r === null) { draw(); o.snd(1); return; }
      if (t) M.give(id, 1); else M.ownAdd(id);
      if (skin) M.clawSet(skin.id);      // 사면 바로 낀다
      draw(T('구매 완료')); o.snd(2);
    };
    draw();
  }
  function thumbs(el, o) {
    const L = Array.from(el.querySelectorAll('[data-th]'));
    const step = () => {
      const t0 = performance.now();
      while (L.length && performance.now() - t0 < 10) { const i = L.shift(); if (!i.isConnected) return; const u = o.thumb && o.thumb(i.dataset.th); if (u) i.style.backgroundImage = 'url("' + u + '")'; }
      if (L.length) requestAnimationFrame(step);
    };
    step();
  }

  function bag(el, tab, o) {
    let pick = null;
    const draw = () => {
      const SK = P.skin, F = (P.FURNI || []).filter((f) => (f.price || f.gift) && M.owns(f.id));
      const L = tab === 'item' ? ITEMS.filter((t) => M.has(t.id)).map((t) => [t.id, icon(t.id), M.has(t.id), t]) : F.map((f) => [f.id, '', M.owns(f.id), f]);
      if (!L.some((x) => x[0] === pick)) pick = L.length ? L[0][0] : null;
      const cur = L.find((x) => x[0] === pick), old = el.querySelector('.u-list'), top = old ? old.scrollTop : 0;
      el.innerHTML = goldRow() + SK.bar([['item', T('아이템')], ['furni', T('가구')]], tab, (v) => 'data-tab="' + v + '"') +
        (L.length ? '<div class="u-list u-grid" style="--c:3">' + L.map((x) => '<button type="button" class="u-cell' + (tab === 'item' && x[0] === pick ? ' on' : '') + '" data-pick="' + x[0] + '" aria-label="' + T('{name} {n}개', { name: x[3].name, n: x[2] }) + '"><i class="u-pic"' + (tab === 'item' ? '' : ' data-th="' + x[0] + '"') + '>' + x[1] + '<u class="u-cnt">' + x[2] + '</u></i><b class="fit1">' + x[3].name + '</b></button>').join('') + '</div>'
          : '<div class="u-list st-empty"><div class="u-hero">' + SK.ic('bag') + '</div><p class="u-note fit1">' + T('먼지뿐') + '</p></div>') +
        (cur && tab === 'item' ? '<p class="u-note fit1">' + cur[3].desc + '</p>' : '') +
        '<div class="u-btns">' + (tab === 'item' ? SK.btn(T('상점'), 'data-go="shop"') : SK.btn(T('꾸미기'), 'data-go="room"') + SK.btn(T('상점'), 'data-go="shop"', { q: 1 })) + '</div>';
      el.querySelector('.u-list').scrollTop = top; thumbs(el, o);
    };
    el.className = 'st';
    el.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tab) { tab = b.dataset.tab; pick = null; el.innerHTML = ''; draw(); o.snd(1); }
      else if (b.dataset.pick) { pick = b.dataset.pick; draw(); o.snd(1.2); }
      else if (b.dataset.go) o.go(b.dataset.go, tab);
    };
    draw();
  }

  P.store = { ITEMS, IDS, item, icon, coin, money, goldPill, buyBtn, press, asking: (id) => ask === id, say, shop, bag, reset() { ask = null; } };

  const css = document.createElement('style');
  css.textContent = '.itm{width:calc(34*var(--p));height:calc(34*var(--p));flex:none;filter:drop-shadow(0 calc(2*var(--p)) calc(1.5*var(--p)) rgba(90,20,70,.3))}.coin{width:1.15em;height:1.15em;flex:none;vertical-align:-.2em}' +
    '.st-buy{min-width:calc(70*var(--p));height:calc(36*var(--p));min-height:34px;padding:0 calc(9*var(--p));border-radius:99px;display:inline-flex;align-items:center;justify-content:center;gap:calc(4*var(--p));background:linear-gradient(#fff3c9,#ffd968);color:#7a4a00;font-size:var(--f3);box-shadow:0 calc(2.5*var(--p)) 0 #d99a2c,inset 0 1px 0 #fff;white-space:nowrap}.st-buy b{font-weight:400}.st-buy:active{transform:translateY(2px)}.st-buy.ask{background:linear-gradient(#ff72aa,#ea3a80);color:#fff;box-shadow:0 calc(2.5*var(--p)) 0 #a5145a}.st-buy.poor{filter:grayscale(.55);opacity:.75}.st-buy.lock,.st-buy.have{background:#ddd0ea;color:#8a78a6;box-shadow:none}' +
    '.st-say{display:flex;align-items:center;justify-content:center;gap:calc(6*var(--p));min-height:calc(34*var(--p));margin-top:calc(8*var(--p));color:#1f7f70;font-size:var(--f4);text-align:center;opacity:0}.st-say.on{opacity:1;animation:stSay .3s cubic-bezier(.2,1.6,.4,1)}.st-say.bad{color:#c4336b}.st-say u{text-decoration:none;color:var(--hot)}.st-say .itm,.st-say .tkt{width:calc(28*var(--p));height:calc(28*var(--p))}@keyframes stSay{from{transform:scale(.8)}}' +
    '.st-gold{display:inline-flex;align-items:center;gap:calc(4*var(--p));flex:none;height:calc(30*var(--p));padding:0 calc(11*var(--p)) 0 calc(6*var(--p));border-radius:99px;background:var(--cnt);color:#fff3c4;font-size:var(--f3);line-height:1;box-shadow:inset 0 calc(2*var(--p)) calc(3*var(--p)) rgba(20,8,50,.5)}.st-gold b{font-weight:400}' +
    '.u .st{display:flex;flex-direction:column;flex:0 1 auto;min-height:0;color:var(--ink)}.u .st>*{flex:none}.u .st>.u-list{flex:0 1 auto}.u .st>.u-list.st-fix,.u .st>.u-list.py-list{height:calc(420*var(--p))}.u .st>.u-list.u-grid{align-content:start}' +
    '.st-top{display:flex;justify-content:center;margin:var(--g2) 0 0}.u .st-top+.u-tabs{margin-top:var(--g2)}' +
    '.u .st .u-tabs button{padding:0 calc(2*var(--p))}.u .st-empty{align-items:center;justify-content:center}.u .st-empty svg{color:#b196d2}' +
    '.st-cats{display:flex;gap:calc(6*var(--p));margin:calc(7*var(--p) - 1px) calc(-3*var(--p)) calc(-5*var(--p) - 1px);padding:6px calc(3*var(--p));overflow-x:auto;scrollbar-width:none;touch-action:pan-x;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 18*var(--p)),transparent);mask:linear-gradient(90deg,#000 calc(100% - 18*var(--p)),transparent)}.st-cats::-webkit-scrollbar{display:none}.st-cats button{position:relative;flex:none;height:max(32px,calc(34*var(--p)));min-width:44px;padding:0 var(--g2);border-radius:99px;background:var(--row);color:var(--sub);font:400 var(--f4)/1 var(--jua);white-space:nowrap}.st-cats button::after{content:"";position:absolute;inset:-6px -3px}.st-cats .on{background:var(--cnt);color:#fff}' +
    '.u .u-go b{font-weight:400}.u .u-go.st-no{background:var(--off);color:var(--off-t);box-shadow:none}.u .u-go.st-no .coin{filter:grayscale(1) opacity(.55)}' +
    '.u .u-cell>.u-pic[data-th]{background-position:center;background-size:contain;background-repeat:no-repeat}'+
    '.u .st-card>.u-pic{width:100%;height:calc(68*var(--p));background:center/contain no-repeat}.u .st-card .u-cnt{right:0}.u .st-card>.u-go{width:100%;min-width:0;padding:0 calc(4*var(--p));margin-bottom:calc(3*var(--p))}.u .st-card:disabled{opacity:1}' +
    '.u .st-claw .st-card>.u-pic{height:calc(108*var(--p));border-radius:calc(12*var(--p));background-color:#4a3192;background-size:auto 90%}.u .st-claw .st-card.on{background:var(--tint)}' +
    '.u .st-card>.u-tag{position:absolute;z-index:1;left:calc(4*var(--p));top:calc(4*var(--p))}.u .st-card.sn{background:var(--tint)}.u .st-sn{grid-column:1/-1;margin:0;font-size:var(--f4);color:var(--sub)}' +
    '.u .u-say.bad{color:var(--hot-d)}';
  document.head.appendChild(css);
})();

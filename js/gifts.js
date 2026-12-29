'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.me || !P.coins || !P.adopt || !P.store) return;
  const T = P.T, ME = P.me, CO = P.coins, num = (x) => Math.max(0, Math.floor(Number(x)) || 0);
  const read = (k) => { if (P.autoTest) return null; try { return JSON.parse(localStorage.getItem('pocketCrane.' + k)); } catch (e) { return null; } };
  const write = (k, v) => { if (!P.autoTest) try { localStorage.setItem('pocketCrane.' + k, JSON.stringify(v)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };
  const give = (g) => { if (g.coin) CO.add(g.coin); if (g.item) ME.give(g.item, 1); if (g.gold) ME.earn(g.gold); };

  const got = {}, o = read('sets') || {};
  for (let s = 1; s <= P.STAGES.length; s++) got[s] = [0, 1, 2].map((i) => Array.isArray(o[s]) && o[s][i] ? 1 : 0);
  const prize = (s, k) => k === 0 ? { gold: 30 * s } : k === 1 ? { gold: 60 * s } : { coin: 1, gold: 100 * s, item: 'candy' };      // 뒤 스테이지일수록 크다
  const S = P.sets = {
    of(s) {
      const L = P.TYPES.filter((t) => t.home === s), n = L.filter((t) => P.have(t) > 0).length;
      return { n, all: L.length, marks: [1, 2, 3].map((k, i) => { const at = Math.ceil(L.length * k / 3); return { at, ok: !!got[s][i], can: !got[s][i] && n >= at, gift: prize(s, i) }; }) };
    },
    due() { let c = 0; for (let s = 1; s <= P.STAGES.length; s++) c += S.of(s).marks.filter((m) => m.can).length; return c; },
    claim(s, i) { const m = S.of(s).marks[i]; if (!m || !m.can) return null; got[s][i] = 1; write('sets', got); give(m.gift); return m.gift; },
    html(s) {
      const c = S.of(s);
      return '<div class="gs-bar"><i><u style="width:' + (c.n / c.all * 100).toFixed(1) + '%"></u></i>' + c.marks.map((m, i) => '<button type="button" data-set="' + s + '" data-k="' + i + '" class="' + (m.ok ? 'ok' : m.can ? 'can' : '') + '" style="left:' + (m.at / c.all * 100).toFixed(1) + '%" aria-label="' + T('인형 {n}종 세트 보상', { n: m.at }) + '">' + (m.ok ? CHECK : BOX) + '</button>').join('') + '</div>';
    },
    pics: (g) => (g.coin ? '<span>' + CO.icon + '<u>' + g.coin + '</u></span>' : '') + (g.gold ? '<span>' + P.store.coin + '<u>' + g.gold + '</u></span>' : '') + (g.item ? '<span>' + P.store.icon(g.item) + '<u>1</u></span>' : ''),
  };
  const BOX = '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#8a2a56" stroke-width="1.600" stroke-linejoin="round"><path d="M7 19h26v14a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="#ff8fbb"/><rect x="5" y="12" width="30" height="8.500" rx="2.500" fill="#ff5c9a"/><path d="M17 12h6v24h-6z" fill="#ffe08a"/><path d="M20 12C13 12 9 8.500 11 5.500s8 0 9 6.500c1-6.500 7-9.500 9-6.500S27 12 20 12z" fill="#ffd25c"/></g></svg>';
  const CHECK = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#3fb79f"/><path d="M12.500 20.500l5.500 5.500 10-11.500" fill="none" stroke="#fff" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const RATE = 2, HOURS = 8, MAXN = 20, HOUR = 3600000;
  let t0 = num((read('nest') || {}).t);
  const dolls = () => Math.min(MAXN, Object.values(P.adopt.all()).reduce((a, b) => a + b, 0));
  P.nest = {
    HOURS,
    n() {
      const now = Date.now();
      if (!t0 || t0 > now) { t0 = now; write('nest', { t: t0 }); }      // 처음이거나 시계가 뒤로 갔으면 지금부터
      return Math.floor(Math.min((now - t0) / HOUR, HOURS) * RATE * dolls());
    },
    full: () => Date.now() - t0 >= HOURS * HOUR,
    take() { const n = P.nest.n(); if (n <= 0) return 0; t0 = Date.now(); write('nest', { t: t0 }); ME.earn(n); return n; },
  };

  const c0 = read('cheer') || {}, C = { r: Number.isInteger(c0.r) ? c0.r : -1, n: Math.min(num(c0.n), 2) }, NEED = 3;
  P.cheer = {
    add(i) { if (C.r !== i) { C.r = i; C.n = 0; } C.n++; const n = C.n, gift = n >= NEED; if (gift) { C.n = 0; ME.give('candy', 1); } write('cheer', C); return { n, gift }; },
    win(i) { if (C.r === i && C.n) { C.n = 0; write('cheer', C); } },
    html: (r) => r ? '<div class="gc-box' + (r.gift ? ' full' : '') + '" role="img" aria-label="' + (r.gift ? T('별사탕 +1') : T('별사탕까지 하트 {n}개', { n: NEED - r.n })) + '"><span>' + [1, 2, 3].map((k) => '<i class="' + (k <= r.n ? 'on' : '') + (k === r.n ? ' hit' : '') + '">' + HEART + '</i>').join('') + '</span><s></s><u>' + P.store.icon('candy') + (r.gift ? '<b>+1</b>' : '') + '</u></div>' : '',
  };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500C5 15 3 11.800 3 8.500a4.600 4.600 0 0 1 9-1.500 4.600 4.600 0 0 1 9 1.500c0 3.300-2 6.500-9 12z"/></svg>';

  const css = document.createElement('style');
  css.textContent = '.gs-bar{position:relative;grid-column:1/-1;height:calc(38*var(--p));margin:0 calc(22*var(--p)) calc(2*var(--p)) calc(6*var(--p))}.dl .gs-bar>i{display:block;margin:0;position:absolute;left:0;right:0;top:calc(14*var(--p));height:calc(9*var(--p));border-radius:99px;background:#e0d3f3;overflow:hidden}.gs-bar u{display:block;height:100%;border-radius:99px;background:linear-gradient(#ffd876,#f7a93b)}' +
    '.dl .gs-bar button{position:absolute;top:calc(-1*var(--p));width:calc(40*var(--p));height:calc(40*var(--p));margin:0 0 0 calc(-20*var(--p));padding:0;border:0;background:none;box-shadow:none;filter:saturate(.35) opacity(.75)}.gs-bar button svg{display:block;width:80%;height:80%;margin:10%}.dl .gs-bar .can{filter:none;animation:gsB 1s ease-in-out infinite}.dl .gs-bar .ok{filter:none}.gs-bar .can::after{content:"";position:absolute;right:calc(2*var(--p));top:calc(2*var(--p));width:calc(9*var(--p));height:calc(9*var(--p));border-radius:50%;background:#ee2f7d;border:1.5px solid #fff}@keyframes gsB{50%{transform:translateY(-3px) rotate(-5deg)}}' +
    '.gs-got{display:flex;justify-content:center;gap:calc(22*var(--p));margin:calc(16*var(--p)) 0 calc(4*var(--p))}.gs-got span{display:flex;flex-direction:column;align-items:center;gap:calc(3*var(--p));font-size:var(--f3)}.gs-got u{text-decoration:none}.gs-got svg,.gs-got .cn-ic,.gs-got .coin{width:calc(46*var(--p));height:calc(46*var(--p))}' +
    '.gc-box{display:flex;align-items:center;justify-content:center;gap:calc(9*var(--p));width:max-content;margin:calc(11*var(--p)) auto 0;padding:calc(6*var(--p)) calc(10*var(--p));border-radius:calc(14*var(--p));background:#ffe6ef;color:#a02560;font-size:var(--f4)}.gc-box b{font-weight:400}.gc-box s{width:0;height:0;border:solid transparent;border-width:calc(5*var(--p)) 0 calc(5*var(--p)) calc(7*var(--p));border-left-color:#eba6c3}.gc-box u{display:inline-flex;align-items:center;gap:calc(3*var(--p));text-decoration:none}.gc-box .itm{width:calc(27*var(--p));height:calc(27*var(--p))}.gc-box:not(.full) .itm{filter:saturate(.55) opacity(.6)}.gc-box.full b{font-size:var(--f3)}.gc-box span{display:inline-flex;gap:calc(2*var(--p));flex:none}.gc-box i svg{display:block;width:calc(19*var(--p));height:calc(19*var(--p));fill:#fff;stroke:#eba6c3;stroke-width:2}.gc-box .on svg{fill:#f2417f;stroke:#c51f60}.gc-box .hit{animation:gcH .5s .3s cubic-bezier(.3,1.8,.5,1) both}@keyframes gcH{from{transform:scale(2.200);opacity:0}}.gc-box.full{background:#fff0c4;color:#8a5200}';
  document.head.appendChild(css);
})();

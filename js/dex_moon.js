'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function') return;

  const SEEN_KEY = 'pocketCrane.dexSeen';
  const LINES = {
    chick: '나 방금 날았어! 봤지?',
    bunny: '귀 하나는 낮잠 중이에요',
    cat:   '컵? 저절로 떨어졌는데',
    bear:  '5분만 더. 아니, 봄까지',
    frog:  '뽀뽀는 됐어, 이미 왕자야',
  };
  P.TD(LINES);
  P.dollLine = (t) => LINES[t.id] || t.line || '';      // 인형의 한마디. 자랑하기 사진에도 나온다
  const BEST = 10;      // 이만큼 뽑으면 단짝: 카드와 도감 칸이 금빛이 된다

  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = P.T('도감 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }

  const baseInit = P.initUI;
  P.initUI = function (G) {
    try { setup(G); } catch (e) { G.dexCard = null; warn(e); }
    return baseInit(G);
  };

  function setup(G) {
    const { TYPES, MILESTONES, have } = G, A = P.adopt;
    let broken = false;

    const seen = {};
    try {
      const a = JSON.parse(localStorage.getItem(SEEN_KEY));
      if (Array.isArray(a)) for (const id of a) seen[id] = true;
    } catch (e) { /* 저장소를 못 쓰면 이번 실행 동안만 기억한다 */ }
    const isNew = (t) => !broken && have(t) > 0 && !seen[t.id];
    function markSeen(t) {
      if (seen[t.id] || P.autoTest || P.ghost && P.ghost()) return;   // d8: 자동 시험(?auto=)에서 연 카드는 열람으로 적지 않는다
      seen[t.id] = true;
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(Object.keys(seen))); } catch (e) { /* 무시 */ }
    }

    function odd(t, n) {
      const o = P.ODD && P.ODD[t.id];
      if (!o || !P.me) return '';
      const c = P.me.looks(t.id, n)[t.id + '*'] || 0;
      return '<div class="u-row dx-odd' + (c ? '' : ' no') + '"><i class="u-pic">' + (c ? G.dollIcon ? G.dollIcon(t, 1, true, true) : t.icon : '?') + '</i><span class="u-mid"><b class="fit1">' + (c ? o.name : '???') + '</b>' + (c ? '<span class="dx-bt">' + A.row(A.btn(t.id + '*')) + '</span>' : '') + '</span>' + spots(t.id + '*', 1) + '</div>';
    }
    function spots(key, max) {
      if (!P.whereIs || !P.me) return '';
      if (key === 'quilty') return !P.secret ? '' : P.secret.open() && P.goSecret ? '<button type="button" class="u-go q dx-go" data-secret="1">' + P.T('비밀 기계') + '</button>' : '<span class="u-tag dx-go">' + (P.secret.open() ? P.T('비밀 기계') : P.T('스테이지 1~5 인형 {n}/{all}', { n: P.secret.met(), all: P.secret.total })) + '</span>';
      const W = P.whereIs(key), top = P.admin && P.admin.on ? P.ROUNDS.length : P.me.cleared(), L = W.filter((w) => w.i <= top).sort((a, b) => b.n - a.n || b.i - a.i).slice(0, max), nm = (w) => P.roundName(w.i) + (w.n > 1 ? '<u>x' + w.n + '</u>' : '');
      if (!L.length) return W.length ? '<span class="u-tag dx-go">' + P.T('{r}부터', { r: P.roundName(W[0].i) }) + '</span>' : '';
      return L.map((w) => P.goRound ? '<button type="button" class="u-go q dx-go" data-go="' + w.i + '" aria-label="' + P.T('{r} 라운드로 가기', { r: P.roundName(w.i) }) + '">' + nm(w) + '</button>' : '<span class="u-tag dx-go">' + nm(w) + '</span>').join('');
    }
    function card(d) {
      const t = d.t, n = d.n, tr = d.tr, bt = A.btn(t.id);
      const own = n > 0, fresh = isNew(t);
      const home = P.stageOf ? P.stageOf(t.home) : P.STAGES[(t.home || 1) - 1];
      let rows = '';
      for (const m of MILESTONES) {
        const on = n >= m.n;
        rows += '<div class="u-row dx-ms ' + (on ? 'tint on' : 'lock') + '">' + P.heart(on) + '<em>' + P.T('{n}개', { n: m.n }) + '</em><span class="u-mid"><b class="fit1">' + m.label(t, own) + '</b></span><span class="u-end">' + (on ? '✓' : P.T('{n}개 더', { n: m.n - n })) + '</span></div>';
      }
      const at = spots(t.id, 3);
      const html = '<div class="dx' + (own ? '' : ' none') + (n >= BEST ? ' best' : '') + '">' +
        '<h2 class="u-t fit1">' + (own ? t.name : '???') + '</h2>' +
        '<p class="u-note dx-sub fit1">' + home.name + (own ? ' · ' + P.T('{n}개 획득', { n }) : '') + '</p>' +
        '<div class="row"><button class="nav" data-step="-1" aria-label="' + P.T('이전') + '"></button>' +
        '<div class="big' + (own ? '' : ' none') + '">' + d.icon + (own ? '<span class="u-tag dx-tr" style="background:' + tr.color + '">' + tr.name + '</span>' : '') + (fresh ? '<span class="u-tag hot dx-new">NEW</span>' : '') + (n >= BEST ? '<span class="u-tag dx-best">' + P.T('단짝') + '</span>' : '') + '</div>' +
        '<button class="nav" data-step="1" aria-label="' + P.T('다음') + '"></button></div>' +
        '<p class="u-note dx-line fit1">' + (own ? (LINES[t.id] || t.line || tr.act) : P.T('미발견')) + '</p>' +
        '<div class="u-list"><div class="u-row tint dx-need"><span class="dx-bt">' + A.row(bt) + '</span><b class="fit1">' + P.T('내 방까지 {n}개', { n: A.NEED - bt }) + '</b></div>' +
        (at ? '<div class="u-row dx-at"><b class="fit1">' + P.T('획득처') + '</b><span>' + at + '</span></div>' : '') + odd(t, n) + rows + '</div></div>';
      if (own) markSeen(t);
      return html;
    }

    G.dexCard = function (d) {
      if (broken) return '';
      try { return card(d); } catch (e) {
        broken = true;
        document.body.classList.remove('dexm');
        warn(e);
        return '';
      }
    };
    document.body.classList.add('dexm');
    const x = document.getElementById('dexClose');
    if (x && x.parentElement && P.skin) { x.parentElement.classList.add('u'); x.className = 'sk-round x'; x.innerHTML = P.skin.ic('x'); }

  }
})();

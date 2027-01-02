'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.quest';
  if (!P) return;
  const T = P.T;
  const LIST = [
    { k: 'perfect', name: (n) => T('PERFECT {n}회', { n }), goals: [15, 50, 100, 170, 250], step: 100, gift: 'lens' },
    { k: 'combo', name: (n) => T('PERFECT {n}회 연속', { n }), goals: [3, 5, 7, 9, 12], step: 3, best: true, gift: 'key' },
    { k: 'star', name: (n) => T('별 인형 {n}개 뽑기', { n }), goals: [5, 15, 30, 50, 75], step: 30, gift: 'candy' },
    { k: 'win', name: (n) => T('인형 {n}개 뽑기', { n }), goals: [15, 45, 90, 150, 220], step: 80, gift: 'ticket' },
    { k: 'save', name: (n) => T('별 3개 남기고 {n}회 클리어', { n }), goals: [5, 15, 30, 50, 75], step: 30, gift: 'gold' },
  ];
  const MAX = 3, GV = 2;
  const goal = (q, lv) => lv < q.goals.length ? q.goals[lv] : q.goals[q.goals.length - 1] + q.step * (lv - q.goals.length + 1);
  const num = (x) => Math.max(0, Math.floor(Number(x)) || 0);
  let D = { v: {}, lv: {}, t: 0, g: GV };
  function load() {
    if (P.autoTest) return;
    try {
      const o = JSON.parse(localStorage.getItem(KEY));      // 쓸 때마다 다시 읽는다: 다른 탭에서 받은 것을 또 주지 않게
      if (!o) return;
      D.t = num(o.t);
      for (const q of LIST) { D.v[q.k] = Math.min(1e6, num(o.v && o.v[q.k])); D.lv[q.k] = Math.min(1e5, num(o.lv && o.lv[q.k])); }
      if (o.g !== GV) for (const q of LIST) { D.lv[q.k] = 0; while (D.v[q.k] >= goal(q, D.lv[q.k])) D.lv[q.k]++; }
    } catch (e) { /* 처음부터 */ }
  }
  for (const q of LIST) { D.v[q.k] = 0; D.lv[q.k] = 0; }
  load();
  const save = () => { if (!P.autoTest) try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장을 못 쓰는 환경 */ } };

  const TICKET = '<svg class="tkt" viewBox="0 0 48 36" aria-hidden="true"><path d="M5 3h38a3 3 0 0 1 3 3v7a5 5 0 0 0 0 10v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-7a5 5 0 0 0 0-10V6a3 3 0 0 1 3-3z" fill="#ff5f9e" stroke="#fff6e8" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M5 5h38v3H5z" fill="#ffa9cb"/><g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 17a9.500 7.500 0 0 1 17-3.500M33 19a9.500 7.500 0 0 1-17 3.500"/><path d="M33.500 8.500v5.500H28M14.500 27.500V22H20"/></g></svg>';

  const wait = [];
  let busy = false;
  function next() {
    const h = wait.shift(), app = document.getElementById('app');
    if (!h || !app) { busy = false; return; }
    busy = true;
    const el = document.createElement('div');
    el.className = 'qs-ban'; el.setAttribute('role', 'status'); el.innerHTML = h;
    app.appendChild(el);
    setTimeout(() => { el.remove(); next(); }, 2600);
  }
  function banner(h) { wait.push(h); if (!busy) next(); }

  const amount = (q) => q.gift === 'gold' ? Math.min(50 * (D.lv[q.k] + 1), 500) : 1;      // 골드는 깰 때마다 50 씩 는다
  const pic = (q) => !P.store || q.gift === 'ticket' ? TICKET : q.gift === 'gold' ? P.store.coin : P.store.icon(q.gift);
  const reached = (q) => D.v[q.k] >= goal(q, D.lv[q.k]);
  const can = (q) => reached(q) && (q.gift !== 'ticket' || D.t < MAX);      // 리셋권은 세 장이 차 있으면 기다린다
  function claim(k, lv) {
    load();
    const q = LIST.find((x) => x.k === k);
    if (!q || D.lv[k] !== lv || !can(q)) return null;
    const n = amount(q);
    D.lv[k]++; save();
    if (q.gift === 'ticket' || !P.me) Q.gain(1); else if (q.gift === 'gold') P.me.earn(n); else P.me.give(q.gift, 1);
    return [[pic(q), n]];
  }
  const GIFT = '<svg class="qs-gift" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="10.5" width="18" height="11" rx="2" fill="#ff5f9e" stroke="#fff6e8" stroke-width="1.6"/><rect x="2" y="6.5" width="20" height="5.5" rx="1.8" fill="#ff85b4" stroke="#fff6e8" stroke-width="1.6"/><path d="M10 7h4v14h-4z" fill="#ffd34d"/><path d="M12 6.5C9 1 4.5 2.5 6 5.200c.8 1.400 3.5 1.5 6 1.300 2.5.2 5.200.1 6-1.300C19.5 2.5 15 1 12 6.5z" fill="#ffd34d" stroke="#e08f1d" stroke-width="1"/></svg>';
  const take = (key, name) => '<button type="button" class="qs-take" data-qc="' + key + '" aria-label="' + name + ', ' + T('받기') + '">' + T('받기') + '</button>';
  const owedRow = (boxes, key) => '<div class="qs-row ready owed"><i class="qs-ic qs-gic">' + GIFT + '</i><div class="qs-mid"><span class="qs-n">' + T('받지 않은 보상') + '</span><span class="qs-mini">' + boxes + '</span></div>' + take(key, T('받지 않은 보상')) + '</div>';

  const C = '#fff6e8', star = (x, y, r) => '<path d="M' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? r * 0.52 : r; return (x + Math.cos(a) * l).toFixed(1) + ' ' + (y + Math.sin(a) * l).toFixed(1); }).join('L') + 'z" fill="' + C + '" stroke="' + C + '" stroke-width="2" stroke-linejoin="round"/>';
  const ICON = {
    pet: ['#ff6fa8', '<path d="M20 31C9 24 8 19 8 16a6.200 6.200 0 0 1 12-2.500A6.200 6.200 0 0 1 32 16c0 3-1 8-12 15z" fill="' + C + '"/><path d="M13 16q.5-3 3.500-3.500" fill="none" stroke="#ffb3d1" stroke-width="2.400" stroke-linecap="round"/>'],
    deco: ['#3fb79f', '<g fill="' + C + '"><rect x="11" y="10" width="18" height="14" rx="6"/><rect x="6" y="18" width="7" height="12" rx="3.500"/><rect x="27" y="18" width="7" height="12" rx="3.500"/><rect x="10" y="22" width="20" height="8" rx="3"/><path d="M11 30v3M29 30v3" stroke="' + C + '" stroke-width="3" stroke-linecap="round"/></g><path d="M13 22.500h14" stroke="#3fb79f" stroke-width="1.800" stroke-linecap="round"/>'],
    win: ['#8a62d8', '<g fill="' + C + '"><circle cx="11.500" cy="13" r="5.200"/><circle cx="28.500" cy="13" r="5.200"/><ellipse cx="20" cy="22" rx="12.500" ry="11.500"/></g><g fill="#5a3f9e"><circle cx="15.500" cy="20" r="1.800"/><circle cx="24.500" cy="20" r="1.800"/><path d="M17.500 25q2.500 3 5 0z"/></g>'],
    star: ['#f5a623', star(20, 21, 13) + '<g fill="#a86400"><circle cx="17" cy="21" r="1.600"/><circle cx="23" cy="21" r="1.600"/></g><path d="M18 24.500q2 2 4 0" fill="none" stroke="#a86400" stroke-width="1.500" stroke-linecap="round"/>'],
    clear: ['#4f9fe0', '<path d="M12 8v25" stroke="' + C + '" stroke-width="4" stroke-linecap="round"/><path d="M14 9q6-3 10 0t9 0v13q-5 3-9 0t-10 0z" fill="' + C + '" stroke="' + C + '" stroke-width="2" stroke-linejoin="round"/>'],
    perfect: ['#ee3483', '<circle cx="20" cy="20" r="12" fill="none" stroke="' + C + '" stroke-width="4"/><circle cx="20" cy="20" r="4.500" fill="' + C + '"/>'],
    combo: ['#ff7a3c', '<path d="M21 6c1 7 10 9 10 18a11 10.500 0 0 1-22 0c0-4 2-7 4.500-9 0 3 1 4.500 3 5C15 14 17 9 21 6z" fill="' + C + '"/><path d="M20.500 22c4 4 4.500 5.500 4.500 7.500a5 4.500 0 0 1-10 0c0-3 3-4 5.500-7.500z" fill="#ffc72c"/>'],
    save: ['#e0568f', star(20, 14.500, 8) + star(11.500, 27, 6.500) + star(28.500, 27, 6.500)],
  };
  const CHECK = '<svg class="qs-stamp" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#2fae8f" stroke="#fff6e8" stroke-width="3"/><path d="M12 20.500l5.500 5.500 10.500-11.500" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const prizeBox = (h, n, done, full) => '<b class="qs-get">' + h + '<u>' + n + '</u>' + (done ? CHECK : '') + (full ? '<s>' + T('가득') + '</s>' : '') + '</b>';
  function row(k, name, v, n, h, num, done, full, more, key) {      // more = 상이 둘일 때의 둘째 상 칸, key = 받을 수 있을 때만(막대 자리에 상, 끝에 '받기')
    if (key) return '<div class="qs-row ready"><i class="qs-ic" style="background:' + ICON[k][0] + '"><svg viewBox="0 0 40 40" aria-hidden="true">' + ICON[k][1] + '</svg></i><div class="qs-mid"><span class="qs-n">' + name + '</span><span class="qs-mini">' + prizeBox(h, num) + (more || '') + '</span></div>' + take(key, name) + '</div>';
    return '<div class="qs-row' + (more ? ' two' : '') + (done ? ' done" role="group" aria-label="' + name + ', ' + T('완료') : '') + '"><i class="qs-ic" style="background:' + ICON[k][0] + '"><svg viewBox="0 0 40 40" aria-hidden="true">' + ICON[k][1] + '</svg></i>' +
      '<div class="qs-mid"><span class="fit1">' + name + '</span>' + (done ? '' : '<div class="qs-bar"><i><u style="width:' + (v / n * 100).toFixed(0) + '%"></u></i><em>' + v + '/' + n + '</em></div>') + '</div>' + (more ? '<span class="qs-two">' + prizeBox(h, num, done, full) + more + '</span>' : prizeBox(h, num, done, full)) + '</div>';
  }

  const repeat = () => LIST.slice().sort((a, b) => can(b) - can(a)).map((q) => { const n = goal(q, D.lv[q.k]), v = Math.min(D.v[q.k], n); return row(q.k, q.name(n), v, n, pic(q), amount(q), false, q.gift === 'ticket' && D.t >= MAX, '', can(q) ? 'r:' + q.k + ':' + D.lv[q.k] : ''); }).join('');
  const panes = () => P.daily ? [P.daily.html(), P.daily.weekHtml(), repeat()] : [repeat()];
  function redraw(all) {
    if (!all.isConnected) return;
    const box = all.querySelector('.qs-panes'), top = box.scrollTop;
    box.style.minHeight = box.getBoundingClientRect().height + 'px';
    panes().forEach((h, i) => { box.children[i].innerHTML = h; });
    box.scrollTop = top;
  }
  let later = 0;

  const Q = P.quest = {
    TICKET, GIFT, banner, take, owedRow,
    tickets: () => D.t,
    gain(n) { load(); D.t += n; save(); if (Q.onChange) Q.onChange(); },
    MAX,
    use() { load(); if (D.t <= 0) return false; D.t--; if (P.me) P.me.used('ticket'); save(); if (Q.onChange) Q.onChange(); return true; },
    add(k, n) {
      if (P.daily) P.daily.add(k, n);
      const q = LIST.find((x) => x.k === k);
      if (!q) return;
      load();
      const was = reached(q);
      D.v[k] = q.best ? Math.max(D.v[k], n) : D.v[k] + n;
      save();
      if (!was && reached(q)) banner(GIFT + '<span><b>' + T('퀘스트 완료!') + '</b>' + q.name(goal(q, D.lv[k])) + '</span>');
    },
    row, prizeBox, CHECK,
    claim(key) { const [kind, k, lv] = key.split(':'); return kind === 'r' ? claim(k, +lv) : P.daily.claim(key); },
    fresh: () => { load(); return LIST.filter(can).length + (P.daily ? P.daily.ready().reduce((a, n) => a + n, 0) : 0); },
    collect(b, okay) {
      if (b.disabled) return;
      b.disabled = true;
      const all = b.closest('.qs-all'), got = Q.claim(b.dataset.qc);
      clearTimeout(later);
      if (!got) { redraw(all); return; }
      const el = b.closest('.qs-row,.qs-bonus');
      el.classList.add('got');
      b.innerHTML = CHECK;
      el.insertAdjacentHTML('beforeend', '<span class="qs-fly" role="status">' + got.map(([h, n]) => '<b>' + h + '+' + n + '</b>').join('') + '</span>');
      if (okay) okay();
      later = setTimeout(() => redraw(all), 1100);
    },
    html(want) {      // want = 먼저 보여 줄 장(0 오늘, 1 주간, 2 반복)
      load();
      if (!P.daily) return '<div class="qs-all"><div class="qs-panes"><div class="qs-pane">' + repeat() + '</div></div></div>';
      const [rd, rw] = P.daily.ready(), sel = want !== undefined ? want : rd ? 0 : rw ? 1 : LIST.some(can) ? 2 : P.daily.left() ? 0 : P.daily.weekLeft() ? 1 : 2, names = [T('일일'), T('주간'), T('반복')];      // 받을 것이 있는 장부터. 없으면 오늘, 오늘 것을 다 했으면 주간
      return '<div class="qs-all"><div class="qs-tabs" role="tablist">' + names.map((t, i) => '<button type="button" role="tab" id="qsT' + i + '" aria-controls="qsP' + i + '" aria-selected="' + (i === sel) + '" data-qt="' + i + '">' + t + '</button>').join('') + '</div><div class="qs-panes">' +
        panes().map((h, i) => '<div class="qs-pane' + (i === sel ? '' : ' off') + '" role="tabpanel" id="qsP' + i + '" aria-labelledby="qsT' + i + '">' + h + '</div>').join('') + '</div></div>';
    },
    tab(b) {
      const all = b.closest('.qs-all'), i = +b.dataset.qt;
      all.querySelectorAll('[data-qt]').forEach((x, k) => x.setAttribute('aria-selected', String(k === i)));
      all.querySelectorAll('.qs-pane').forEach((x, k) => x.classList.toggle('off', k !== i));
    },
  };
  document.addEventListener('keydown', (e) => {
    const b = e.target.closest && e.target.closest('[data-qt]');
    if (!b || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const L = b.parentNode.children, other = L[(+b.dataset.qt + (e.key === 'ArrowRight' ? 1 : L.length - 1)) % L.length]; other.focus(); Q.tab(other);
  });
  const css = document.createElement('style');
  css.textContent = '.tkt{width:calc(34*var(--p));height:calc(26*var(--p));flex:none;filter:drop-shadow(0 calc(2*var(--p)) calc(1.5*var(--p)) rgba(120,20,70,.35))}' +
    '.qs-tabs{display:flex;gap:calc(3*var(--p));margin-top:calc(10*var(--p));padding:calc(3*var(--p));border-radius:99px;background:#ecdcf7}.qs-tabs button::after{content:"";position:absolute;inset:-6px 0}.qs-tabs button{position:relative;flex:1 1 0;min-width:0;height:calc(36*var(--p));min-height:32px;padding:0;border:0;border-radius:99px;background:none;color:#7452a6;font-family:var(--jua);font-size:var(--f3);white-space:nowrap}.qs-tabs button[aria-selected=true]{background:linear-gradient(#ff72aa,#ea3a80);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}' +
    '.qs-panes{display:grid;max-height:calc(100vh - 170px);margin-top:calc(9*var(--p));overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#c9aee8 transparent}.qs-pane{grid-area:1/1;min-width:0;display:flex;flex-direction:column;gap:calc(7*var(--p));padding:1px}.qs-pane.off{visibility:hidden}' +
    '.qs-row{display:grid;grid-template-columns:max(28px,calc(36*var(--p))) minmax(0,1fr) max(32px,calc(40*var(--p)));gap:calc(9*var(--p));align-items:center;min-height:calc(62*var(--p));box-sizing:border-box;padding:calc(7*var(--p)) calc(11*var(--p)) calc(7*var(--p)) calc(8*var(--p));border-radius:calc(15*var(--p));background:#f6ecff;color:var(--ink);text-align:left}' +
    '.qs-ic{width:max(28px,calc(36*var(--p)));height:max(28px,calc(36*var(--p)));border-radius:50%;box-shadow:inset 0 calc(-2*var(--p)) 0 rgba(60,10,60,.18)}.qs-ic svg{display:block;width:100%;height:100%}' +
    '.qs-mid span{display:block;font-size:var(--f3);line-height:1.18;white-space:nowrap}' +
    '.qs-bar{display:flex;align-items:center;gap:calc(6*var(--p));margin-top:calc(4*var(--p))}.qs-bar i{flex:1;height:max(9px,calc(13*var(--p)));border-radius:99px;background:#dccbf0;box-shadow:inset 0 1px 2px rgba(70,30,110,.25);overflow:hidden}.qs-bar u{display:block;height:100%;border-radius:99px;background:linear-gradient(#ff8abb,#ee3483)}.qs-bar em{font-style:normal;color:#7b5fae;font-size:var(--f4);line-height:1}' +
    '.qs-get{position:relative;display:flex;align-items:center;justify-content:center;width:max(32px,calc(40*var(--p)));height:max(32px,calc(40*var(--p)));font-weight:400}.qs-get .itm,.qs-get .tkt,.qs-get .coin,.qs-get .cn-ic{width:100%;height:100%}.qs-get u,.qs-get s{position:absolute;box-sizing:border-box;min-width:calc(18*var(--p));padding:0 calc(4*var(--p));border-radius:99px;text-decoration:none;text-align:center;font-size:var(--f5);line-height:1.35}.qs-row.done .qs-get u,.qs-bonus.done .qs-get u{display:none}.qs-get u{right:calc(-8*var(--p));bottom:calc(-7*var(--p));background:#4a2f86;color:#fff}.qs-get s{right:calc(-7*var(--p));top:calc(-8*var(--p));background:#ffc72c;color:#6b3a00;box-shadow:0 0 0 1.5px #fff6e8;white-space:nowrap}' +
    '.qs-row.two{grid-template-columns:max(28px,calc(36*var(--p))) minmax(0,1fr) auto}.qs-two{display:flex;gap:calc(11*var(--p))}.qs-get .evt{width:100%;height:100%}.qs-ban .evt{width:calc(34*var(--p));height:calc(26*var(--p))}#qsP1 .qs-row{background:#eaf3ff}#qsP1 .qs-row.done{background:#e4e2e6}' +
    '.qs-stamp{position:absolute;left:0;top:0;width:100%;height:100%;transform:rotate(-12deg) scale(1.08)}' +
    '.qs-row.done{background:#e4e2e6;color:#98939f}.qs-row.done .qs-ic{filter:grayscale(1);opacity:.35}.qs-row.done .qs-get>:not(.qs-stamp){filter:grayscale(1);opacity:.35}' +
    '.qs-row.ready,#qsP0 .qs-row.ready,#qsP1 .qs-row.ready{grid-template-columns:max(28px,calc(36*var(--p))) minmax(0,1fr) auto;padding-top:calc(4*var(--p));padding-bottom:calc(4*var(--p));background:#fff2a8;box-shadow:inset 0 0 0 calc(2.5*var(--p)) #ffb21f}.qs-row,.qs-bonus{position:relative}' +
    '.qs-mid span.qs-n{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.12}.qs-mid span.qs-mini{display:flex;gap:calc(14*var(--p));margin-top:calc(3*var(--p));padding:0 calc(8*var(--p)) calc(5*var(--p)) 0}.qs-mini .qs-get{width:calc(24*var(--p));height:calc(24*var(--p))}.qs-mini .qs-get u{right:auto;left:calc(15*var(--p))}.qs-mini .qs-get+.qs-get{margin-left:calc(6*var(--p))}' +
    '.qs-take{position:relative;flex:none;min-width:max(52px,calc(60*var(--p)));height:max(40px,calc(44*var(--p)));padding:0 calc(10*var(--p));border:0;border-radius:99px;background:linear-gradient(#ff72aa,#ea3a80);color:#fff;font:400 var(--f3)/1 var(--jua);white-space:nowrap;box-shadow:0 calc(3*var(--p)) 0 #a5145a,inset 0 1px 0 rgba(255,255,255,.5)}.qs-take:active{transform:translateY(2px)}.qs-take::after{content:"";position:absolute;inset:-4px}' +
    '.qs-take:disabled .qs-stamp{position:static;width:calc(30*var(--p));height:calc(30*var(--p));vertical-align:middle;animation:qsStamp .4s .25s cubic-bezier(.3,1.7,.5,1) both}.got .qs-take{background:none;box-shadow:none}' +
    '.got .qs-get{animation:qsPop .5s ease both}.qs-fly{position:absolute;z-index:2;left:50%;top:50%;display:flex;align-items:center;gap:calc(10*var(--p));padding:calc(4*var(--p)) calc(14*var(--p));border-radius:99px;background:#fff;box-shadow:0 0 0 calc(2*var(--p)) #ff86b3,0 calc(4*var(--p)) calc(9*var(--p)) rgba(40,10,60,.35);color:var(--hot);font-family:var(--jua);font-size:var(--f2);white-space:nowrap;pointer-events:none;transform:translate(-50%,-50%);animation:qsFly 1.1s ease both}' +
    '.qs-fly b{display:flex;align-items:center;gap:calc(3*var(--p));font-weight:400}.qs-fly .itm,.qs-fly .tkt,.qs-fly .coin,.qs-fly .cn-ic,.qs-fly .evt{width:calc(28*var(--p));height:calc(28*var(--p))}' +
    '@keyframes qsPop{40%{transform:scale(1.35)}}@keyframes qsStamp{from{transform:scale(2.4) rotate(20deg);opacity:0}}@keyframes qsFly{0%{transform:translate(-50%,-20%) scale(.5);opacity:0}20%{transform:translate(-50%,-55%) scale(1.1);opacity:1}35%,80%{transform:translate(-50%,-55%) scale(1);opacity:1}100%{transform:translate(-50%,-100%) scale(1);opacity:0}}' +
    '.qs-gic{display:flex;align-items:center;justify-content:center;background:#ffd45c}.qs-gic .qs-gift{width:78%;height:78%}.qs-ban .qs-gift{width:calc(32*var(--p));height:calc(32*var(--p));flex:none}' +
    '.qs-ban{position:absolute;z-index:32;left:50%;top:calc(72*var(--p) + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:calc(9*var(--p));max-width:92%;box-sizing:border-box;padding:calc(8*var(--p)) calc(15*var(--p)) calc(8*var(--p)) calc(12*var(--p));border-radius:calc(20*var(--p));background:linear-gradient(#fff9ee,#fde2c4);color:var(--ink);font-family:var(--jua);font-size:var(--f4);line-height:1.25;pointer-events:none;transform:translateX(-50%);white-space:nowrap;' +
    'box-shadow:0 0 0 calc(2*var(--p)) #ff86b3,0 calc(5*var(--p)) calc(12*var(--p)) rgba(40,10,60,.45);animation:qsBan 2.6s ease both}.qs-ban b{display:block;font-weight:400;color:var(--hot);font-size:1.12em}.qs-ban em{font-style:normal;color:var(--hot);font-size:1.4em}' +
    '@keyframes qsBan{0%{transform:translate(-50%,-140%);opacity:0}12%{transform:translate(-50%,8%);opacity:1}17%,88%{transform:translate(-50%,0);opacity:1}100%{transform:translate(-50%,-60%);opacity:0}}' +
    'html:not([lang=ko]) .qs-ban{width:max-content;white-space:normal}';
  document.head.appendChild(css);
})();

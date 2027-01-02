'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const T = P.T;
  const F = 'fill="currentColor"', L = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    play: '<path ' + F + ' stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M7 4.500L19.5 12 7 19.500z"/>',
    pause: '<rect ' + F + ' x="6" y="4" width="4.6" height="16" rx="2"/><rect ' + F + ' x="13.4" y="4" width="4.6" height="16" rx="2"/>',
    on: '<path ' + F + ' stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M3 9.500h4L12.5 5v14L7 14.500H3z"/><path ' + L + ' stroke-width="2.2" d="M15.8 9.200q2 2.8 0 5.600M18.6 6.800q4 5.2 0 10.4"/>',
    note: '<path ' + L + ' stroke-width="2.2" d="M9 17.500V6l10-2.200v11.500"/><ellipse ' + F + ' cx="6.6" cy="17.6" rx="3" ry="2.500"/><ellipse ' + F + ' cx="16.6" cy="15.4" rx="3" ry="2.500"/>',
    bell: '<path ' + F + ' d="M12 3.200a6.200 6.200 0 0 0-6.200 6.200v3.900l-1.900 3a1.200 1.200 0 0 0 1 1.800h14.200a1.200 1.200 0 0 0 1-1.800l-1.900-3V9.400A6.200 6.200 0 0 0 12 3.200z"/><path ' + L + ' stroke-width="2.400" d="M10.200 20.700h3.600"/>',
    noteoff: '<path ' + L + ' stroke-width="2.2" opacity=".55" d="M9 17.500V6l10-2.200v11.500"/><g opacity=".55"><ellipse ' + F + ' cx="6.6" cy="17.6" rx="3" ry="2.500"/><ellipse ' + F + ' cx="16.6" cy="15.4" rx="3" ry="2.500"/></g><path ' + L + ' stroke-width="2.6" d="M4 4l16 16"/>',
    off: '<path ' + F + ' stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M3 9.500h4L12.5 5v14L7 14.500H3z"/><path ' + L + ' d="M16 9.500l5 5M21 9.500l-5 5"/>',
    home: '<path ' + F + ' stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 3.500L3 11.500h2.600V20h4.600v-5h3.600v5h4.600v-8.500H21z"/>',
    x: '<path ' + L + ' stroke-width="3.4" d="M6 6l12 12M18 6L6 18"/>',
    back: '<path ' + L + ' stroke-width="3.6" d="M14.500 5L7.500 12l7 7"/>',
    again: '<path ' + L + ' d="M18.700 9.200A7.500 7.500 0 1 0 19.500 12.800"/><path ' + F + ' stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" d="M20.400 4.600v5.600h-5.600z"/>',
    flag: '<path ' + L + ' d="M6 21V4"/><path ' + F + ' stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M6 5.200c5-2.800 8 2.600 13 0v8.600c-5 2.600-8-2.800-13 0z"/>',
    lock: '<path ' + L + ' d="M8 11V8a4 4 0 0 1 8 0v3"/><rect ' + F + ' x="5" y="11" width="14" height="9.5" rx="2.5"/>',
    deco: '<path ' + L + ' d="M4 20l1-4.500L15.500 5a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19z"/><path ' + L + ' d="M13.500 7l3.500 3.500"/>',
    bag: '<path ' + L + ' d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/><path ' + F + ' stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" d="M5.200 8.800h13.600l1.200 9.700q.2 2-1.800 2H5.800q-2 0-1.800-2z"/><path fill="none" stroke="#e2347f" stroke-width="2" stroke-linecap="round" d="M9 12.300q3 3 6 0"/>',
    shop: '<path ' + F + ' stroke="currentColor" stroke-width="1.400" stroke-linejoin="round" d="M4.500 4h15l1.500 5.300q0 2.200-2.200 2.200-1.900 0-2.300-1.700-.4 1.700-2.250 1.700T12 9.800q-.4 1.700-2.250 1.700T7.500 9.800Q7.100 11.500 5.200 11.500 3 11.500 3 9.300z"/><path ' + L + ' stroke-width="2.300" d="M5.500 13.500V20h13v-6.500"/><path ' + L + ' stroke-width="2.300" d="M10 20v-4.500h4V20"/>',
    tower: '<path ' + L + ' stroke-width="2" d="M3 21.200h18"/><rect ' + L + ' stroke-width="2" x="4.600" y="14.600" width="14.800" height="6.400" rx="3.100"/><rect ' + L + ' stroke-width="2" x="6.400" y="8.300" width="11.600" height="6.200" rx="3"/><path ' + L + ' stroke-width="2" d="M8.200 8.200a4 4 0 0 1 8 0M9.300 4.700l-.8-2 2.300.9M15.100 4.700l.8-2-2.300.9"/>',
    cam: '<path ' + L + ' stroke-width="2.2" d="M4 8.500h3.300l1.500-2.700h6.400l1.500 2.700H20a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 20 19.500H4A1.500 1.500 0 0 1 2.500 18v-8A1.500 1.500 0 0 1 4 8.500z"/><circle ' + L + ' stroke-width="2.2" cx="12" cy="13.700" r="3.300"/>',
    share: '<path ' + L + ' d="M12 14.500V4.200M7.800 8L12 3.800 16.200 8"/><path ' + L + ' d="M8 11H6.500A1.500 1.500 0 0 0 5 12.500v6A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500v-6a1.500 1.500 0 0 0-1.500-1.500H16"/>',
    quest: '<rect ' + L + ' x="5" y="4.500" width="14" height="16.500" rx="3"/><path ' + L + ' stroke-width="3.200" d="M9.500 4h5"/><path ' + L + ' d="M8.800 13.200l2.400 2.400 4.200-4.900"/>',
    gear: (() => {
      let d = '';
      for (let i = 0; i < 8; i++) d += '<rect ' + F + ' x="10" y="1.6" width="4" height="6" rx="1.3" transform="rotate(' + i * 45 + ' 12 12)"/>';
      return d + '<path fill-rule="evenodd" ' + F + ' d="M12 4.800a7.2 7.2 0 1 0 0 14.4 7.2 7.2 0 0 0 0-14.400zm0 4.100a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 0 1 0-6.200z"/>';
    })(),
  };
  const ic = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
  const checkSvg = () => '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="#ff5f9e" stroke="#fff6e8" stroke-width="2"/><circle cx="12" cy="12" r="7.8" fill="none" stroke="#ffd3e3" stroke-width="1" stroke-dasharray="2.4 2"/><path d="M7.6 12.4l3 3 5.8-6.2" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const GIFT = '<svg class="gbx" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="10.5" width="18" height="11" rx="2" fill="#ff5f9e" stroke="#fff6e8" stroke-width="1.6"/><rect x="2" y="6.5" width="20" height="5.5" rx="1.8" fill="#ff85b4" stroke="#fff6e8" stroke-width="1.6"/><path d="M10 7h4v14h-4z" fill="#ffd34d"/><path d="M12 6.5C9 1 4.5 2.5 6 5.200c.8 1.400 3.5 1.5 6 1.300 2.5.2 5.200.1 6-1.300C19.5 2.5 15 1 12 6.5z" fill="#ffd34d" stroke="#e08f1d" stroke-width="1"/></svg>';      // 큰 상
  function grid(list, done, attr, stage) {
    const free = !!(P.admin && P.admin.on), L = list.map((o, i) => i).filter((i) => list[i].st === stage);      // free: 관리자 모드에서는 아직 못 깬 곳도 연다
    let h = '<div class="rg">';
    for (let k = 0; k < L.length; k += 5) {
      const i0 = L[k];
      h += '<div class="rg-r"><p class="rg-h fit1' + (i0 > done && !free ? ' lock' : '') + '">' + P.CHAPTERS[list[i0].ch].name + '</p><div class="rg-w" style="--f:' + Math.max(0, Math.min(4, done - i0)) / 4 + '">' + L.slice(k, k + 5).map((i) => {
        const o = list[i], nm = P.roundName(i), st = i < done ? 'done' : i === done ? 'now' : free ? 'free' : 'lock', cls = '"rg-c ' + st + (o.boss ? ' boss' : '') + '"', gift = o.boss && st !== 'done' ? '<u class="g">' + GIFT + '</u>' : '';      // 도전 라운드: 처음 깨면 큰 상
        return st === 'lock' ? '<div class=' + cls + '><b>' + nm + '</b>' + ic('lock') + gift + '</div>'
          : '<button type="button" class=' + cls + ' ' + attr(i) + ' aria-label="' + T(st === 'done' ? '라운드 {n} 클리어' : '라운드 {n} 플레이', { n: nm }) + '"><b>' + nm + '</b>' + (st === 'done' ? '<u>' + checkSvg() + '</u>' : ic('play')) + gift + '</button>';
      }).join('') + '</div></div>';
    }
    return h + '</div>';
  }
  const plate = (n, done) => {
    const s = P.STAGES[n - 1], c = Math.max(0, Math.min(P.PER, done - (n - 1) * P.PER));
    return '<div class="rg-b" style="--h:' + s.hue + ';background-image:url(' + P.stageArt(n, 320, 110, n > 1 ? 250 : 210) + ')"><em>' + n + '</em><div><h2 class="fit1">' + s.name + '</h2><span><i><u style="width:' + c / P.PER * 100 + '%"></u></i>' + c + '/' + P.PER + '</span></div></div>';
  };
  const open = (n, done) => done >= (n - 1) * P.PER || !!(P.admin && P.admin.on);
  const tabs = (cur, done, attr) => '<div class="rg-t">' + P.STAGES.map((s, k) => '<button type="button" class="' + (k + 1 === cur ? 'on' : '') + '" style="--h:' + s.hue + '" ' + attr(k + 1) + (open(k + 1, done) ? '' : ' disabled') + ' aria-label="' + T('스테이지 {n} {name}', { n: k + 1, name: s.name }) + '"><b>' + (open(k + 1, done) ? k + 1 : ic('lock')) + '</b><span class="fit1">' + s.short + '</span></button>').join('') + '</div>';

  const tale = (kind, n, p, icon) => {
    const S = P.stageOf(n), on = n % 5 > 0 && n < P.STAGES.length, L = S[kind], last = p >= L.length - 1, next = kind === 'end' && p === 1 && on;
    const dolls = () => '<span class="tl-d">' + P.TYPES.filter((d) => d.home === n).slice(0, 3).map((d) => d.id).map((t) => '<i>' + icon({ t, st: n }) + '</i>').join('') + '</span>';
    const crew = (L) => '<span class="tl-d">' + L.map((t) => '<i>' + icon({ t, st: 1 }) + '</i>').join('') + '</span>', nubi = '<span class="tl-d one"><i>' + icon({ t: 'quilty', st: 99 }) + '</i></span>';
    const mid = n === 99 ? (kind === 'end' ? (p ? nubi : crew(['bunny', 'quilty', 'penguin'])) : p === 0 ? crew(['chick', 'whale', 'cupcake']) : p === 1 ? P.secret.threads() : nubi)
      : kind === 'story' ? (p === 0 ? P.starPieces(n === 1 ? 5 : n === 6 ? 5 : n - 1, 'tl-s') : n === 1 && p === 1 ? P.starPieces(5, 'tl-s cut') : dolls())
      : p === 0 ? P.starPieces(n, 'tl-s got') : next ? P.starPieces(n, 'tl-s fly') : P.starPieces(n, 'tl-s up') + dolls();
    return '<h2>' + S.name + '</h2><div class="tl" data-act="tale"><div class="tl-p" style="background-image:url(' + P.stageArt(next ? n + 1 : n, 320, 250, 90) + ')">' + mid + (kind === 'story' && last && S.rule ? '<em>' + S.rule.name + '</em>' : '') + '</div>' +
      '<p>' + L[p] + '</p><div class="tl-o">' + L.map((x, k) => '<i class="' + (k === p ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<div class="u-btns">' + btn(T(!last ? '다음' : kind === 'story' ? '시작' : on ? '다음' : '로비'), 'data-act="tale"') + '</div></div>';
  };
  const css = document.createElement('style');
  css.textContent = '.rg{display:flex;flex-direction:column;flex:0 1 auto;min-height:0;gap:var(--g2);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#cdb4e6 transparent;margin:var(--g2) calc(-3*var(--p)) 0;padding:calc(5*var(--p)) calc(6*var(--p)) calc(14*var(--p));-webkit-mask:linear-gradient(#000 calc(100% - 14*var(--p)),transparent);mask:linear-gradient(#000 calc(100% - 14*var(--p)),transparent)}' +
    '.rg-r{flex:none}.rg-h{margin:0 0 calc(7*var(--p));color:var(--hot);font-size:var(--f4);line-height:1.2;text-align:left}.rg-h.lock{color:#a893c8}' +
    '.rg-w{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:calc(9*var(--p))}' +      // 칸 뒤로 지나가는 길. 깬 데까지 물든다
    '.rg-w::before{content:"";position:absolute;left:10%;right:10%;top:50%;height:calc(8*var(--p));margin-top:calc(-5*var(--p));border-radius:99px;background:linear-gradient(90deg,#74d6c0 calc(var(--f)*100%),#dfcdf0 0)}' +
    '.rg-c{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(1*var(--p));min-width:0;height:max(44px,calc(54*var(--p)));box-sizing:border-box;padding:0 0 calc(3*var(--p));border:0;border-radius:calc(15*var(--p));font-family:var(--jua);color:#fff;cursor:pointer;background:linear-gradient(#8fe3cf,#56c4ab);box-shadow:inset 0 0 0 calc(2*var(--p)) rgba(255,255,255,.55),inset 0 calc(-4*var(--p)) 0 rgba(20,110,95,.28),0 calc(2*var(--p)) calc(3*var(--p)) rgba(70,30,90,.22)}' +
    '.rg-c b{font-weight:400;font-size:var(--f3);line-height:1.1;white-space:nowrap;letter-spacing:-.02em}.rg-c>svg{width:calc(15*var(--p));height:calc(15*var(--p))}button.rg-c:active{transform:translateY(2px)}' +
    '.rg-c.done b{text-shadow:0 1px 0 #2b8f7c}.rg-c.free{background:linear-gradient(#c3a6f2,#9a78dd);box-shadow:inset 0 0 0 calc(2*var(--p)) rgba(255,255,255,.5),inset 0 calc(-4*var(--p)) 0 rgba(70,30,130,.28)}' +
    '.rg-c.boss.done{background:linear-gradient(#ffdc7a,#ffb72e);box-shadow:inset 0 0 0 calc(2*var(--p)) rgba(255,255,255,.6),inset 0 calc(-4*var(--p)) 0 rgba(170,90,0,.28),0 calc(2*var(--p)) calc(3*var(--p)) rgba(70,30,90,.22)}.rg-c.boss.done b{text-shadow:0 1px 0 #b06a00}' +
    '.rg-c.lock{background:#eee5f8;color:#a893c8;cursor:default;box-shadow:inset 0 0 0 calc(2*var(--p)) #fff,inset 0 calc(-4*var(--p)) 0 #dccbed}.rg-c.lock>svg{opacity:.8}' +
    '.rg-c.now{background:linear-gradient(#ff7fb2,#ea2f79);box-shadow:inset 0 0 0 calc(2*var(--p)) rgba(255,255,255,.6),inset 0 calc(-4*var(--p)) 0 rgba(140,10,70,.35),0 0 0 calc(3*var(--p)) #fff6e8,0 0 0 calc(5*var(--p)) var(--hot);animation:rgNow 1s ease-in-out infinite alternate}.rg-c.now b{text-shadow:0 1px 0 #a5145a}' +
    '.rg-c u{position:absolute;right:calc(-5*var(--p));top:calc(-6*var(--p));width:calc(20*var(--p));height:calc(20*var(--p))}.rg-c u svg{display:block;width:100%;height:100%}.rg-c u.g{width:calc(25*var(--p));height:calc(25*var(--p));top:calc(-9*var(--p))}' +
    '.u .rg-b{flex:none;display:flex;align-items:center;gap:var(--g2);min-height:calc(78*var(--p));box-sizing:border-box;margin-top:calc(2*var(--p));padding:var(--g1) calc(44*var(--p)) var(--g1) var(--g2);border-radius:calc(18*var(--p));background:#46338f center/cover;color:#fff;text-align:left;overflow:hidden;position:relative;box-shadow:inset 0 0 0 calc(2*var(--p)) rgba(255,255,255,.55)}.rg-b::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:linear-gradient(90deg,rgba(40,18,88,.8),rgba(40,18,88,.5) 60%,rgba(40,18,88,.15))}' +
    '.rg-b>*{position:relative}.rg-b em{flex:none;display:flex;align-items:center;justify-content:center;width:calc(46*var(--p));height:calc(46*var(--p));border-radius:50%;background:var(--h);box-shadow:0 0 0 calc(3*var(--p)) #fff6e8;font-style:normal;font-size:var(--f1)}.rg-b div{flex:1 1 0;min-width:0}.rg-b h2{margin:0;font-weight:400;font-size:var(--f2);line-height:1.25;text-shadow:0 1px 3px rgba(30,10,60,.7)}' +
    '.rg-b span{display:flex;align-items:center;gap:calc(8*var(--p));margin-top:calc(5*var(--p));font-size:var(--f4);line-height:1.2;color:#ffeccb}.rg-b i{flex:1 1 0;height:calc(9*var(--p));border-radius:99px;background:rgba(20,8,50,.6);overflow:hidden}.rg-b i u{display:block;height:100%;border-radius:99px;background:linear-gradient(#ffe48a,#ffb91c)}' +
    '.rg.few{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--g3) var(--g2);padding-top:calc(9*var(--p))}.few .rg-c{height:max(56px,calc(72*var(--p)));padding:0 calc(8*var(--p)) calc(3*var(--p));gap:calc(3*var(--p))}.few small{max-width:100%;font-size:var(--f4)}' +
    '.tl-d.one i{width:calc(168*var(--p));height:calc(168*var(--p))}.tl-w{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center}.tl-w canvas,.tl-w img{width:calc(236*var(--p));filter:drop-shadow(0 calc(4*var(--p)) calc(6*var(--p)) rgba(40,10,70,.45));animation:tlUp 1.8s ease-in-out infinite alternate}' +
    '@keyframes rgNow{to{transform:scale(1.05)}}@media(prefers-reduced-motion:reduce){.rg-c.now{animation:none}}' +
    '.rg-t{display:flex;flex:none;gap:calc(5*var(--p));margin:var(--g2) calc(-6*var(--p)) 0;padding:0 calc(6*var(--p));overflow-x:auto;overscroll-behavior:contain;touch-action:pan-x;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,transparent,#000 calc(8*var(--p)),#000 calc(100% - 22*var(--p)),transparent);mask:linear-gradient(90deg,transparent,#000 calc(8*var(--p)),#000 calc(100% - 22*var(--p)),transparent)}.rg-t::-webkit-scrollbar{display:none}.rg-t button{flex:0 0 18.4%;min-width:0;display:flex;flex-direction:column;align-items:center;gap:calc(3*var(--p));padding:calc(6*var(--p)) calc(2*var(--p)) calc(5*var(--p));border:0;border-radius:calc(13*var(--p));background:var(--row);color:var(--sub);font:400 var(--f5)/1.2 var(--jua);cursor:pointer}' +
    '.rg-t span{max-width:100%}.rg-t b{display:flex;align-items:center;justify-content:center;width:calc(26*var(--p));height:calc(26*var(--p));border-radius:50%;background:var(--h);color:#fff;font-weight:400;font-size:var(--f4)}.rg-t button.on{background:var(--h);color:#fff}.rg-t button.on b{background:#fff;color:var(--h)}.rg-t button:disabled{opacity:1;color:var(--off-t)}.rg-t button:disabled b{background:#cbb8e2}.rg-t svg{width:60%}' +
    '.tl{display:flex;flex-direction:column;flex:0 0 auto;cursor:pointer}.tl-p{position:relative;height:calc(206*var(--p));margin-top:var(--g2);border-radius:calc(16*var(--p));background:#46338f center/cover;box-shadow:inset 0 0 0 calc(2*var(--p)) rgba(255,255,255,.55),inset 0 calc(-40*var(--p)) calc(40*var(--p)) rgba(40,16,80,.28);overflow:hidden;display:flex;align-items:center;justify-content:center}' +
    '.tl-s{width:calc(118*var(--p));height:calc(118*var(--p));overflow:visible;filter:drop-shadow(0 0 calc(9*var(--p)) rgba(255,240,170,.9));animation:tlUp 1.8s ease-in-out infinite alternate}.tl-s.got{animation:tlGot .8s cubic-bezier(.2,1.7,.4,1)}.tl-s.fly{width:calc(74*var(--p));height:calc(74*var(--p))}.tl-s.up{position:absolute;top:calc(10*var(--p));width:calc(74*var(--p));height:calc(74*var(--p))}' +
    '.tl-s.cut path{animation:tlCut 2.6s cubic-bezier(.3,0,.5,1) infinite;transform-origin:50% 50%}' + [[0, -26], [30, -9], [19, 24], [-19, 24], [-30, -9]].map((v, k) => '.tl-s.cut path:nth-child(' + (k + 1) + '){--x:' + v[0] + 'px;--y:' + v[1] + 'px}').join('') +
    '.tl-d{position:absolute;left:0;right:0;bottom:calc(4*var(--p));display:flex;justify-content:center;gap:calc(2*var(--p))}.tl-d i{display:block;width:calc(96*var(--p));height:calc(96*var(--p));animation:tlHop .5s ease-out infinite alternate}.tl-d i:nth-child(2){animation-delay:-.2s}.tl-d i:nth-child(3){animation-delay:-.4s}.tl-d .rd-tint,.tl-d .pic{display:block;width:100%;height:100%;margin:0}' +
    '.tl-p em{position:absolute;left:50%;top:calc(12*var(--p));transform:translateX(-50%);padding:calc(6*var(--p)) calc(16*var(--p));border-radius:99px;background:var(--hot);color:#fff;font-style:normal;font-size:var(--f3);white-space:nowrap;box-shadow:0 0 0 calc(2.5*var(--p)) #fff}' +
    '.tl p{min-height:2.9em;margin:var(--g3) 0 0;font-size:var(--f3);line-height:1.45;color:var(--ink);word-break:keep-all;text-wrap:balance}' +
    '.tl-o{display:flex;justify-content:center;gap:calc(6*var(--p));margin-top:var(--g2)}.tl-o i{width:calc(8*var(--p));height:calc(8*var(--p));border-radius:50%;background:#e3d4f0}.tl-o i.on{background:var(--hot)}' +
    '@keyframes tlUp{to{transform:translateY(-7%)}}@keyframes tlGot{0%{transform:scale(0) rotate(-120deg)}}@keyframes tlCut{0%,18%{transform:none;opacity:1}34%{transform:translate(calc(var(--x)*.14),calc(var(--y)*.14))}100%{transform:translate(calc(var(--x)*2.4),calc(var(--y)*2.4)) rotate(160deg);opacity:0}}@keyframes tlHop{to{transform:translateY(-6%)}}';
  document.head.appendChild(css);
  const few = (list, done, attr) => '<div class="rg few">' + list.map((o, i) => {
    const st = i < done ? 'done' : i === done ? 'now' : P.admin && P.admin.on ? 'free' : 'lock', in_ = '<b>' + P.secret.name(i) + '</b><small class="fit1">' + o.name + '</small>';
    return st === 'lock' ? '<div class="rg-c lock">' + in_ + '</div>' : '<button type="button" class="rg-c ' + st + '" ' + attr(i) + ' aria-label="' + P.secret.name(i) + ' ' + o.name + '">' + in_ + (st === 'done' ? '<u>' + checkSvg() + '</u>' : '') + '</button>';
  }).join('') + '</div>';
  const rg = document.createRange(), over = (e) => {
    if (e.scrollWidth > e.clientWidth) return true; const r = parseFloat(getComputedStyle(e).paddingRight) || 0;
    e.style.textOverflow = 'clip'; rg.selectNodeContents(e); const q = rg.getBoundingClientRect(), b = e.getBoundingClientRect(); e.style.textOverflow = '';
    return b.right - q.right < r * b.width / e.offsetWidth - 0.02;
  };
  const fit = (e) => {
    e.style.fontSize = ''; const w = e.clientWidth, n = e.scrollWidth; if (!w || !over(e)) return;
    const f = parseFloat(getComputedStyle(e).fontSize); let k = Math.max(11, Math.floor(f * w / n * 4) / 4); e.style.fontSize = k + 'px';
    while (k > 11 && over(e)) e.style.fontSize = (k -= 0.25) + 'px';
  };
  const fits = new Set(); let due = 0;
  const later = (e) => { fits.add(e); if (!due) due = requestAnimationFrame(() => { due = 0; const L = [...fits]; fits.clear(); for (const x of L) if (x.isConnected) fit(x); }); };
  const look = (n) => { if (n.nodeType === 3) n = n.parentElement; if (!n || !n.closest) return; const up = n.closest('.fit1'); if (up) later(up); if (n.firstElementChild) { for (const x of n.querySelectorAll('.fit1')) later(x); const on = n.querySelector('.rg-t .on'), t = on && on.parentElement; if (t) t.scrollLeft = on.offsetLeft - t.offsetLeft - (t.clientWidth - on.offsetWidth) / 2; } };
  new MutationObserver((L) => { for (const m of L) { if (m.type === 'attributes') { if (!m.target.hidden) look(m.target); } else for (const n of m.addedNodes) look(n); } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  const all = () => { for (const x of document.querySelectorAll('.fit1')) later(x); };
  window.addEventListener('resize', all); if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);      // 글꼴이 늦게 오면 폭이 달라진다
  if (P.fontReady && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', all);      // 일본어와 중국어 글꼴은 새 글자가 나올 때마다 조각을 받는다
  css.textContent += '.fit1{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}';
  const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path ' + L + ' stroke-width="4" d="M9 4.500l7.500 7.500L9 19.500"/></svg>';
  const DONE = '<svg class="u-ok" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#2fae8f" stroke="#fff6e8" stroke-width="3"/><path d="M12 20.500l5.500 5.500 10.500-11.500" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const row = (o) => { const g = o.btn ? 'button' : 'div'; return '<' + g + (o.btn ? ' type="button"' : '') + ' class="u-row' + (o.cls ? ' ' + o.cls : '') + '"' + (o.attr ? ' ' + o.attr : '') + (o.off ? ' disabled' : '') + '>' +
    (o.pic ? '<i class="u-pic' + (o.dot ? ' dot" style="--dot:' + o.dot : '') + '">' + o.pic + (o.n ? '<u class="u-cnt">' + o.n + '</u>' : '') + '</i>' : '') + '<span class="u-mid"><b class="fit1">' + o.t + '</b>' + (o.s ? '<small class="fit1">' + o.s + '</small>' : '') + (o.more || '') + '</span>' + (o.end ? '<span class="u-end">' + o.end + '</span>' : '') + '</' + g + '>'; };
  const btn = (t, attr, o) => { o = o || {}; return '<' + (o.href ? 'a href="' + o.href + '"' : 'button type="button"') + ' class="u-b' + (o.q ? ' q' : '') + (o.cls ? ' ' + o.cls : '') + '" ' + attr + '>' + (o.ic ? ic(o.ic) : '') + '<span class="fit1">' + t + '</span>' + (o.cost || '') + '</' + (o.href ? 'a' : 'button') + '>'; };
  const sw = (on, attr, label) => '<button type="button" class="u-sw" role="switch" aria-checked="' + !!on + '" aria-label="' + label + '" ' + attr + '></button>';
  const seg = (L, cur, attr, label) => '<div class="u-seg" role="radiogroup" aria-label="' + label + '">' + L.map((x) => '<button type="button" role="radio" aria-checked="' + (x[0] === cur) + '" ' + attr(x[0]) + '>' + x[1] + '</button>').join('') + '</div>';
  const bar = (L, cur, attr) => '<div class="u-tabs' + (L.length > 4 ? ' many' : '') + '" role="tablist">' + L.map((x) => '<button type="button" class="fit1" role="tab" aria-selected="' + (x[0] === cur) + '" ' + attr(x[0]) + '>' + x[1] + '</button>').join('') + '</div>';
  const ics = (L) => '<div class="u-ics">' + L.map((x) => '<button type="button" class="u-ic' + (x[3] ? ' off' : '') + '" ' + x[2] + '><i>' + ic(x[0]) + '</i><span class="fit1">' + x[1] + '</span></button>').join('') + '</div>';
  P.skin = { GIFT, ic, checkSvg, grid, plate, few, tabs, tale, open, fit, row, btn, sw, seg, bar, ics, CHEV, DONE };
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initClaw !== 'function') return;
  const GRADES = [
    { id: 'perfect', name: 'PERFECT!', w: 'p', a: 1.1, b: 1.1 },
    { id: 'great', name: 'GREAT!', w: 'gr', a: 0.95, b: 0.65 },
    { id: 'good', name: 'GOOD', w: 'gd', a: 0.5, b: 0.35 },
    { id: 'bad', name: 'BAD', w: '', a: 0.22, b: 0.1 },
  ];
  const COMBO = [1, 1, 1.15, 1.3, 1.4, 1.5];        // 퍼펙트가 이어진 수 → 배율 (다섯 번부터 1.5)
  const FREE = P.GAUGE || { lap: 1.9, p: 0.1, gr: 0.32, gd: 0.64, wob: 0 };
  function judge(d, r) {
    let from = 0;
    for (const g of GRADES) {
      const to = g.w ? r[g.w] : 1;
      if (d <= to || to === 1) return { g, power: g.a + (g.b - g.a) * Math.min((d - from) / (to - from), 1) };
      from = to;
    }
  }
  const zone = (t, r) => ({ c: r.slide ? r.slide * Math.sin(t / (r.lap * 2.6) * Math.PI * 2) : 0, k: r.moon ? 1 + r.moon * Math.sin(t / (r.lap * 2.3) * Math.PI * 2) : 1 });
  const offOf = (v, t, r) => { const z = zone(t, r); return Math.min(Math.abs(v - z.c) / z.k, 1); };
  const cover = (r) => { const a = (r.p + r.gr) / 2; return [a, Math.min(a + r.leaf * 2, 0.96)]; };
  P.gaugeRule = { GRADES, COMBO, judge, zone, offOf, cover };

  const CSS = '#gauge{position:absolute;left:calc(16*var(--p));right:calc(16*var(--p));top:calc(12*var(--p));height:calc(27*var(--p));border-radius:99px;background:#33246e;pointer-events:none;' +
    'box-shadow:inset 0 0 0 calc(2*var(--p)) #fff6e8,0 0 0 calc(1.5*var(--p)) #e2b08c,0 calc(3*var(--p)) 0 calc(1*var(--p)) #cf8f73}' +
    '#gauge .tr{position:absolute;left:calc(5*var(--p));right:calc(5*var(--p));top:calc(5*var(--p));bottom:calc(5*var(--p));border-radius:99px;overflow:hidden;background:linear-gradient(#8f7cc4,#6c58a8)}' +
    '#gauge .tr i{position:absolute;top:0;bottom:0}' +
    '#gauge .good{background:linear-gradient(#9cecd9,#56c3ab)}' +
    '#gauge .great{background:linear-gradient(#ffe07a,#ffb91f)}' +
    '#gauge .perfect{background:linear-gradient(#ff7fb4,#ee2f7d);box-shadow:0 0 calc(8*var(--p)) #fff}' +
    '#gauge .zn{position:absolute;left:0;right:0;top:0;bottom:0;will-change:transform}' +
    '#gauge .fk{filter:blur(calc(.9*var(--p)));box-shadow:0 0 0 calc(2.2*var(--p)) #f0a6c4!important}#gauge .fk::after{background:#e58fb4!important}#gauge.off .fk{opacity:0!important}' +
    '#gauge .lf{position:absolute;top:calc(-4*var(--p));bottom:calc(-4*var(--p))}#gauge .lf svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 calc(2*var(--p)) calc(1.5*var(--p)) rgba(40,10,60,.4))}#gauge .lf.r{transform:scaleX(-1)}' +
    '#gauge .gh{position:absolute;top:calc(-13*var(--p));width:calc(22*var(--p));height:calc(24*var(--p));margin-left:calc(-11*var(--p));will-change:transform}#gauge .gh svg{display:block;width:100%;height:100%}' +
    '#gauge .sh{left:0;right:0;bottom:55%!important;background:rgba(255,255,255,.28)}' +
    '#gauge .run{position:absolute;left:calc(5*var(--p));right:calc(5*var(--p));top:0;bottom:0}' +
    '#gauge .nd{position:absolute;left:0;top:calc(-5*var(--p));bottom:calc(-5*var(--p));width:calc(11*var(--p));margin-left:calc(-5.5*var(--p));border-radius:99px;will-change:transform;background:linear-gradient(90deg,#fff,#ffe9f2 60%,#f3bcd2);' +
    'box-shadow:0 0 0 calc(2.2*var(--p)) #d92a72,0 calc(3*var(--p)) calc(4*var(--p)) rgba(60,10,60,.5)}' +
    '#gauge .nd::after{content:"";position:absolute;left:50%;top:16%;bottom:16%;width:calc(2*var(--p));margin-left:calc(-1*var(--p));border-radius:9px;background:#d92a72}' +      // 판정은 이 가운데 줄이 놓인 칸으로 한다(칸과 바늘은 같은 폭을 쓴다)
    '#gauge.off{filter:saturate(.45) brightness(.92)}#gauge.off .nd{opacity:.55}#gauge.hit .nd{opacity:1}' +
    '#gauge.hit{filter:none}#gauge.hit .nd{animation:ndHit .35s ease-out}@keyframes ndHit{40%{box-shadow:0 0 0 calc(5*var(--p)) #fff,0 0 calc(16*var(--p)) calc(6*var(--p)) #ffe27a}}' +
    '#gauge .cb{position:absolute;right:calc(-6*var(--p));top:calc(-15*var(--p));padding:calc(2*var(--p)) calc(9*var(--p));border-radius:99px;background:linear-gradient(#ff72aa,#ea2f79);color:#fff;font:400 calc(13*var(--p)) var(--jua);box-shadow:0 0 0 calc(2*var(--p)) #fff6e8,0 calc(2*var(--p)) calc(4*var(--p)) rgba(90,20,60,.4)}' +
    '#bang{position:absolute;z-index:4;left:0;right:0;top:27%;height:0;text-align:center;pointer-events:none;font-family:"Lilita One",var(--jua)}' +
    '#bang .w{position:relative;display:inline-block;animation:bgOut .3s ease-in 1.05s forwards}' +
    '#bang b{position:relative;z-index:1;display:inline-block;font-weight:400;font-size:calc(54*var(--p));line-height:1;letter-spacing:calc(1*var(--p));animation:bgIn .34s cubic-bezier(.2,1.8,.4,1) both}#bang b span{position:relative;background:linear-gradient(180deg,#fff 8%,var(--c1) 45%,var(--c2) 88%);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '#bang b i{position:absolute;left:0;top:0;font-style:normal;white-space:nowrap;color:var(--ln);-webkit-text-stroke:calc(11*var(--p)) var(--ln);filter:drop-shadow(0 calc(4*var(--p)) 0 rgba(30,8,60,.55))}' +
    '#bang small{display:table;position:relative;z-index:1;margin:calc(9*var(--p)) auto 0;padding:calc(4*var(--p)) calc(14*var(--p));border-radius:99px;background:rgba(46,26,100,.88);color:#ffe9a8;font-family:var(--jua);font-size:calc(17*var(--p));animation:bgIn .34s cubic-bezier(.2,1.8,.4,1) .1s both}' +
    '#bang .ray{position:absolute;left:50%;top:calc(27*var(--p));width:calc(330*var(--p));height:calc(330*var(--p));margin:calc(-165*var(--p));border-radius:50%;background:repeating-conic-gradient(rgba(255,236,150,.6) 0 12deg,rgba(255,120,175,0) 12deg 30deg);-webkit-mask:radial-gradient(closest-side,#000 18%,transparent 92%);mask:radial-gradient(closest-side,#000 18%,transparent 92%);animation:bgRay 1.4s linear both}' +
    '#bang .st{position:absolute;left:50%;top:calc(27*var(--p));width:calc(20*var(--p));height:calc(20*var(--p));margin:calc(-10*var(--p));animation:bgSt .8s cubic-bezier(.1,.7,.3,1) both}' +
    '#bang .st svg{display:block;width:100%;height:100%;fill:#ffd94a;stroke:#fff;stroke-width:1.6}' +
    '#bang .perfect{--c1:#ffd84f;--c2:#ff5f9e;--ln:#b01464}#bang .great{--c1:#ffe27a;--c2:#ffab1a;--ln:#a5480f}#bang .good{--c1:#b5f5e6;--c2:#4fc7ae;--ln:#176a5c}#bang .bad{--c1:#dcd2ee;--c2:#a593cc;--ln:#3a2a70}#bang .star{--c1:#ffe978;--c2:#ffb61e;--ln:#a5480f}' +
    '#bang .good b{font-size:calc(46*var(--p))}#bang .bad b{font-size:calc(40*var(--p));animation-name:bgBad}' +
    '@keyframes bgIn{from{transform:scale(.2) rotate(-8deg);opacity:0}}@keyframes bgBad{from{transform:translateY(calc(-26*var(--p)));opacity:0}}@keyframes bgOut{to{transform:translateY(calc(-26*var(--p))) scale(.9);opacity:0}}' +
    '@keyframes bgRay{from{transform:scale(.3);opacity:0}18%{opacity:1}65%{opacity:.9}to{transform:scale(1.12) rotate(50deg);opacity:0}}' +
    '@keyframes bgSt{from{transform:scale(.2);opacity:1}70%{opacity:1}to{transform:translate(var(--x),var(--y)) rotate(160deg) scale(1);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){#bang .ray{animation:none;opacity:.5}}';

  const baseClaw = P.initClaw;
  P.initClaw = function (G) {
    const r = baseClaw(G);
    if (r === false) return r;
    const s = G.state, box = document.getElementById('controls'), stage = document.getElementById('stage');
    if (!box || !stage) return r;
    const force = (/[?&]gauge=(\w+)/.exec(location.search) || [])[1], fixed = force && GRADES.findIndex((g) => g.id === force);
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    const el = document.createElement('div'); el.id = 'gauge'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="tr"><div class="zn"><i class="good"></i><i class="great"></i><i class="perfect"></i></div><i class="sh"></i></div><div class="run"><div class="nd fk" hidden></div><div class="nd rl"></div><div class="lf" hidden></div><div class="lf r" hidden></div><div class="gh" hidden></div></div>';
    box.appendChild(el);
    const nd = el.querySelector('.rl'), run = el.querySelector('.run'), zn = el.querySelector('.zn'), fk = el.querySelector('.fk'), gh = el.querySelector('.gh'), lfs = el.querySelectorAll('.lf');
    const LEAF = '<svg viewBox="0 0 60 36" preserveAspectRatio="none"><g stroke="#1f6b3c" stroke-width="1.6" stroke-linejoin="round"><path d="M1 20C6 4 24 1 34 4c-1 14-14 24-33 16z" fill="#58b368"/><path d="M59 17C52 2 36 1 26 6c3 14 18 21 33 11z" fill="#3f9b57"/><path d="M8 34C6 20 22 11 42 15c3 13-14 23-34 19z" fill="#7fcf7a"/></g><path d="M4 19q14-3 27-13M56 16q-14-1-27-8M11 32q13-4 28-15" fill="none" stroke="#eaffd8" stroke-width="1.4" stroke-linecap="round" opacity=".75"/></svg>';
    const PUFF = '<svg viewBox="0 0 60 36" preserveAspectRatio="none"><path d="M9 33C1 33-1 22 6 19 4 9 16 5 21 10 26 1 41 2 43 11c9-3 17 5 13 12 4 6-1 10-7 10z" fill="#fff" stroke="#c9b6ec" stroke-width="1.6"/><path d="M12 28c10 3 28 3 37 0" fill="none" stroke="#e6dcfa" stroke-width="2.4" stroke-linecap="round"/></svg>';
    gh.innerHTML = '<svg viewBox="0 0 22 24"><path d="M2 22V11C2 5 6 1.500 11 1.500S20 5 20 11v11l-3-2.500-3 2.500-3-2.500-3 2.500-3-2.500z" fill="#fff" stroke="#5a3a9c" stroke-width="1.600" stroke-linejoin="round"/><circle cx="8" cy="10.500" r="1.600" fill="#3a2468"/><circle cx="14" cy="10.500" r="1.600" fill="#3a2468"/><ellipse cx="11" cy="14.500" rx="1.700" ry="1.300" fill="#ff7fa8"/></svg>';
    const bangEl = document.createElement('div'); bangEl.id = 'bang'; bangEl.setAttribute('role', 'status'); stage.appendChild(bangEl);
    const cb = document.createElement('span'); cb.className = 'cb'; cb.hidden = true; el.appendChild(cb);

    let t = 0, last = 0, live = false, W = 0, cls = '', combo = 0, bangT = 0;
    let rule = null;
    const rules = () => {
      const o = G.roundDbg && G.roundDbg(), r = o && o.live && o.round && o.round.g || FREE;
      if (r !== rule) {                                    // 라운드가 바뀌면 칸의 넓이를 다시 그린다
        rule = r;
        for (const g of GRADES) if (g.w) { const e = el.querySelector('.' + g.id); e.style.left = e.style.right = ((1 - r[g.w]) * 50).toFixed(2) + '%'; }
        const lf = !!r.leaf, [a, b] = lf ? cover(r) : [0, 0], art = P.stageNow === 10 ? PUFF : LEAF;
        lfs.forEach((e, i) => { e.hidden = !lf; if (!lf) return; e.innerHTML = art; e.style.width = ((b - a) * 50).toFixed(2) + '%'; e.style[i ? 'right' : 'left'] = ((1 - b) * 50).toFixed(2) + '%'; });
        fk.hidden = !r.fake; fk.style.opacity = r.fake || 0; gh.hidden = !r.slide; zn.style.transform = '';
      }
      return r;
    };
    const at = (x) => { const r = rules(), k = 1.6 * r.lap / (Math.PI * 2), u = ((x + r.wob * k * Math.sin(x / k)) / r.lap) % 1; return u < 0.5 ? u * 4 - 1 : 3 - u * 4; };       // −1 ~ 1
    const open = () => { const o = G.roundDbg && G.roundDbg(); return s.phase === 'idle' && !s.dex && !s.paused && s.queue <= 0 && s.guard <= 0 && (!o || !o.live || o.mode === 'play'); };
    new ResizeObserver(() => { W = run.clientWidth; }).observe(run);
    const X = (v) => ((v + 1) / 2 * W).toFixed(1) + 'px';
    const place = (v) => { nd.style.transform = 'translateX(' + X(v) + ')'; };
    const deck = () => {
      const r = rule;
      if (!r || !(r.slide || r.moon || r.fake)) return;
      if (r.slide || r.moon) { const z = zone(t, r); zn.style.transform = 'translateX(' + (z.c / 2 * W).toFixed(1) + 'px) scaleX(' + z.k.toFixed(3) + ')';
        if (r.slide) { const to = Math.cos(t / (r.lap * 2.6) * Math.PI * 2) >= 0 ? 1 : -1; gh.style.transform = 'translateX(' + X(z.c - to * (r.gr * z.k + 0.02)) + ') translateY(' + (Math.sin(t * 5) * 1.5).toFixed(1) + 'px) scaleX(' + to + ')'; } }
      if (r.fake) fk.style.transform = 'translateX(' + X(at(t + r.lap * (0.36 + 0.1 * Math.sin(t * 0.9)))) + ')';
    };
    function frame() {
      const now = performance.now(), on = open(), c = on ? '' : G.gauge.hit ? 'off hit' : 'off';
      if (on) {
        if (!live) { t = 0; G.gauge.hit = false; } else t += Math.min((now - last) / 1000, 0.1);
        place(at(t)); deck();
      }
      live = on; last = now;
      if (c !== cls) el.className = cls = c;
      if (bangT && now > bangT) { bangT = 0; bangEl.innerHTML = ''; }
    }
    const baseRefresh = G.refreshUI;
    G.refreshUI = function () { baseRefresh(); frame(); };

    const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.300l2.9 6.100 6.700.8-4.900 4.600 1.300 6.600L12 17.100l-6 3.300 1.300-6.600L2.400 9.200l6.700-.8z"/></svg>';
    G.bang = function (text, kind, sub) {
      let h = '<div class="w ' + kind + '">';
      const big = kind === 'perfect' || kind === 'star';
      if (big) h += '<span class="ray"></span>';
      const n = big ? 12 : kind === 'great' ? 6 : 0;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, q = 110 + i * 53 % 40; h += '<span class="st" style="--x:calc(' + (Math.cos(a) * q).toFixed(0) + '*var(--p));--y:calc(' + (Math.sin(a) * q * 0.8).toFixed(0) + '*var(--p));animation-delay:' + (i % 3 * 0.04) + 's">' + STAR + '</span>'; }
      bangEl.innerHTML = h + '<b><i aria-hidden="true">' + text + '</i><span>' + text + '</span></b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>';
      bangT = performance.now() + 1400;
    };
    const TONES = {
      perfect: () => [0, 4, 7, 12, 16].map((k, i) => ['triangle', 784 * Math.pow(2, (k + Math.min(combo - 1, 5)) / 12), i * 0.055, i === 4 ? 0.4 : 0.14, 0.15]),
      great: () => [0, 7, 12].map((k, i) => ['triangle', 659 * Math.pow(2, k / 12), i * 0.07, i === 2 ? 0.26 : 0.14, 0.13]),
      good: () => [0, 5].map((k, i) => ['triangle', 523 * Math.pow(2, k / 12), i * 0.08, 0.15, 0.11]),
      bad: () => [0, -3].map((k, i) => ['triangle', 247 * Math.pow(2, k / 12), i * 0.12, 0.2, 0.12]),
      star: () => [0, 4, 7, 12, 7, 12, 16].map((k, i) => ['triangle', 880 * Math.pow(2, k / 12), i * 0.07, i === 6 ? 0.45 : 0.13, 0.14]),
    };
    G.ding = (k) => { if (G.chime && TONES[k]) G.chime(TONES[k]()); };

    G.gauge = { hit: false, d: 0, grade: '', combo: 0, power: 1 };
    G.onGrab = function () {
      if (live) t += Math.min((performance.now() - last) / 1000, 0.1);         // 마지막 장면 뒤로 흐른 시간까지
      const r = rules();
      let d = offOf(at(t), t, r); deck();
      if (fixed >= 0) d = [0, (r.p + r.gr) / 2, (r.gr + r.gd) / 2, 0.85][fixed];
      place(fixed >= 0 ? d : at(t));
      last = performance.now(); live = false;
      const j = judge(d, r), id = j.g.id;
      combo = id === 'perfect' ? combo + 1 : 0;
      const k = COMBO[Math.min(combo, COMBO.length - 1)];
      s.power = P.autoTest && !force ? 1 : j.power * k;
      Object.assign(G.gauge, { hit: true, d, grade: id, combo, power: s.power });
      cb.hidden = combo < 2; cb.textContent = combo + ' COMBO';
      if (P.autoTest && !force) return;
      G.bang(j.g.name, id, combo > 1 ? combo + ' COMBO · POWER +' + Math.round((k - 1) * 100) + '%' : '');
      G.ding(id);
      try { if (navigator.vibrate && id !== 'good') navigator.vibrate(id === 'perfect' ? [18, 30, 28] : 18); } catch (e) { /* 무시 */ }
      if (P.quest && id === 'perfect' && !(P.ghost && P.ghost())) { P.quest.add('perfect', 1); P.quest.add('combo', combo); }
    };
    return r;
  };
})();

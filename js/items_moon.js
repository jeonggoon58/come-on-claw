'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.me || !P.store) return;
  const CANDY = 2;
  const HINT = { candy: () => P.T('별 +1 (라운드당 2개)'), lens: () => P.T('목표 표시 (클리어까지)'), key: () => P.T('방금 놓친 1회 취소'), ticket: () => P.T('인형 다시 섞기 (별 유지)') };

  P.initItems = function (G, R) {
    const { THREE, scene, state: s, dolls } = G, M = P.me, T = P.store;
    const LENS = 'pocketCrane.lens', lensAt = () => { try { return localStorage.getItem(LENS); } catch (e) { return null; } };
    const keepLens = (i) => { try { if (i === null) localStorage.removeItem(LENS); else localStorage.setItem(LENS, i); } catch (e) { /* 적지 못하면 이 화면에서만 */ } };
    let idx = -1, lens = false, candy = 0, snap = null;
    const inBox = (d) => dolls.indexOf(d) >= 0;
    const canBack = () => !!snap && s.phase === 'idle' && snap.list.length === dolls.length && snap.list.every((o) => inBox(o.d));
    const WHY = {
      candy: () => candy >= CANDY ? P.T('{n}/{n} 사용', { n: CANDY }) : '',
      lens: () => lens ? P.T('사용 중') : '',
      key: () => canBack() ? '' : P.T('되돌릴 것 없음'),
      ticket: () => '',
    };
    const bang = (t, k) => { if (G.bang) G.bang(t, k); if (G.ding) G.ding(k); };

    function rewind() {
      for (const o of snap.list) { P.DOLL_KEYS.forEach((k, i) => { o.d[k] = o.v[i]; }); o.d.q.copy(o.q); Object.assign(o.d, { vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, asleep: false, rest: 0, mv: 1e9, held: false, noClaw: false }); }
      Object.assign(s, { gx: snap.gx, gz: snap.gz }); if (G.rig) G.rig.reset();
      R.setUsed(snap.used); snap = null; key = '';
    }
    function use(id) {
      if (WHY[id]()) return false;
      if (id === 'ticket') { snap = null; return R.shuffle(); }
      if (!M.take(id)) return false;
      if (id === 'candy') { candy++; R.addStar(1); bang('+1 STAR', 'star'); }
      else if (id === 'lens') { lens = true; keepLens(idx); bang('FOUND!', 'great'); }
      else if (id === 'key') { rewind(); bang('REWIND!', 'great'); }
      key = '';
      return true;
    }

    const bar = document.getElementById('itBar'), tip = document.createElement('div'), slots = {};
    let at = '', off = null;
    function draw() {
      if (!bar) return;
      const live = { lens };
      for (const t of T.ITEMS) {
        const b = slots[t.id], n = M.has(t.id), on = !!live[t.id];
        b.classList.toggle('none', !n); b.classList.toggle('on', on); b.classList.toggle('pick', at === t.id);
        b.classList.toggle('wait', n > 0 && !on && (t.id === 'candy' || t.id === 'key') && !!WHY[t.id]());
        b.querySelector('em').textContent = n || '+';
        b.setAttribute('aria-label', P.T('{name} {n}개', { name: t.name, n }));
      }
      if (at) show(at);
    }
    function show(id) {
      const t = T.item(id), n = M.has(id), why = WHY[id]();
      tip.innerHTML = '<div class="it-row"><div><span class="fit1"><b>' + t.name + '</b><em>' + P.T('{n}개', { n }) + '</em></span><p class="fit1">' + HINT[id]() + '</p></div>' +
        (n ? '<button type="button" class="it-use" data-it="' + id + '"' + (why ? ' disabled' : '') + '>' + (why || P.T('사용')) + '</button>' : id === 'ticket' && P.pay && P.pay.sells('money') ? '<span class="it-only">' + P.T('보상 전용') + '</span>' : T.buyBtn(id, t.price)) + '</div>' + (n ? '' : '<div class="st-say">' + T.goldPill() + '</div>');
      tip.hidden = false;
      const b = slots[id], W = bar.clientWidth, w = tip.offsetWidth, c = b.offsetLeft + b.offsetWidth / 2, l = Math.max(6, Math.min(c - w / 2, W - w - 6));
      tip.style.left = l + 'px'; tip.style.setProperty('--ax', c - l + 'px');
    }
    function shut() { if (!at) return false; at = ''; tip.hidden = true; draw(); return true; }
    function press(b) {
      const id = b.dataset.slot || b.dataset.it;
      if (!R.ready()) { shut(); return; }
      if (b.dataset.slot && at !== id) { at = id; T.reset(); draw(); return; }
      if (id) { const ok = M.has(id) && !WHY[id](); shut(); if (ok) use(id); return; }
      const t = T.item(b.dataset.buy), r = T.press(t.id, t.price, () => { if (at) show(at); });
      if (r) M.give(t.id, 1);
      if (at) show(at);
      if (r === false) T.say(tip, P.T('골드 부족'), true);
    }
    if (bar) {
      for (const t of T.ITEMS) { const b = slots[t.id] = document.createElement('button'); b.type = 'button'; b.dataset.slot = t.id; b.innerHTML = T.icon(t.id) + '<em></em>'; bar.appendChild(b); }
      tip.className = 'it-tip'; tip.hidden = true; bar.appendChild(tip);
      bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; b.blur(); try { press(b); } catch (err) { R.kill(err); } });
      let two = null;
      bar.addEventListener('pointerdown', (e) => { if (!e.isPrimary) two = { id: e.pointerId, b: e.target.closest('button') }; });
      bar.addEventListener('pointerup', (e) => {
        if (!two || e.pointerId !== two.id) return;
        const b = two.b, o = document.elementFromPoint(e.clientX, e.clientY); two = null;
        if (b && o && o.closest('button') === b) b.click();
      });
      bar.addEventListener('pointercancel', (e) => { if (two && e.pointerId === two.id) two = null; });
      document.addEventListener('pointerdown', (e) => { if (at && !bar.contains(e.target)) shut(); }, true);
      M.on(draw); P.quest.onChange = draw;
    }

    function lostHtml() {
      const c = T.item('candy'), k = T.item('key'), out = [];
      const b = (t, label) => { const n = M.has(t.id), ok = n || M.gold >= t.price; return ok ? '<button class="om-sv" data-act="' + t.id + '" aria-label="' + label + ', ' + (n ? P.T('{name} {n}개', { name: t.name, n }) : t.name + ', ' + P.T('골드 {g}', { g: t.price })) + '"><i>' + T.icon(t.id) + (n ? '<em>' + n + '</em>' : '') + '</i><span><b>' + label + '</b>' + (n ? '' : T.money(t.price)) + '</span></button>' : ''; };
      if (!WHY.candy()) out.push(b(c, P.T('이어하기')));
      if (canBack()) out.push(b(k, P.T('되감기')));
      const h = out.join('');
      return h ? '<div class="om-svs">' + h + '</div>' : '';
    }
    function save(id) {
      if (WHY[id]()) return false;
      if (!M.has(id)) { if (!M.pay(T.item(id).price)) return false; M.give(id, 1); }
      return use(id);
    }

    let key = '';
    const glow = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false, depthWrite: false });
    const marks = [0, 1, 2].map(() => {
      const g = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), glow(0xfff2a0, 0.26)), ring = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.26, 40), glow(0xffe14a, 0.95)), r2 = new THREE.Mesh(new THREE.RingGeometry(1.26, 1.33, 40), glow(0xffffff, 0.9));
      ball.renderOrder = 60; ring.renderOrder = r2.renderOrder = 61; g.add(ball, ring, r2); g.visible = false; scene.add(g); return { g, ball, ring, r2 };
    });
    function tick(play) {
      const now = performance.now();
      const k = [lens, candy, canBack()].join(), no = !R.ready();
      if (k !== key) { key = k; draw(); }
      if (bar && no !== off) { off = no; bar.classList.toggle('off', no); if (no) shut(); }
      const goals = R.goals();
      marks.forEach((m, i) => {
        const d = goals[i], show = lens && play && !!d && inBox(d);
        m.g.visible = show;
        if (!show) return;
        const w = 1 + Math.sin(now / 260) * 0.05;
        m.g.position.set(d.x, d.y, d.z); m.g.scale.setScalar(d.r * w);
        m.ring.quaternion.copy(G.camera.quaternion); m.r2.quaternion.copy(G.camera.quaternion);
      });
    }

    return {
      lostHtml, save, tick, shut,
      canStar: () => !WHY.candy(),      // 광고로 얻는 별(pay.js)도 별사탕과 합쳐 한 라운드에 둘까지
      star() { if (WHY.candy()) return false; candy++; R.addStar(1); bang('+1 STAR', 'star'); key = ''; return true; },
      begin(i) { lens = lensAt() === String(i); idx = i; candy = 0; snap = null; shut(); key = ''; },
      shot: () => ({ list: dolls.map((d) => ({ d, v: P.DOLL_KEYS.map((k) => d[k]), q: d.q.clone() })), gx: s.gx, gz: s.gz, used: R.used() }),
      took(o) { snap = o; if (o) key = ''; },
      won() { lens = false; keepLens(null); },
      dbg: () => ({ lens, candy, back: canBack() }), use,
    };
  };

  const css = document.createElement('style');
  css.textContent = '#itBar{justify-content:center;column-gap:calc(10*var(--p))}#itBar button[data-slot]{position:relative;flex:0 0 calc((100% - 35*var(--p))/8);min-width:0;height:100%;padding:0;border:0;border-radius:calc(11*var(--p));background:linear-gradient(#fffaf0,#fddfc0);box-shadow:inset 0 1px 0 #fff,0 calc(2.5*var(--p)) 0 #c98a6e;display:flex;align-items:center;justify-content:center;touch-action:manipulation;transition:transform .12s}' +
    '#itBar button[data-slot]::after{content:"";position:absolute;left:-2px;right:-2px;top:calc(-9*var(--p));bottom:calc(-9*var(--p))}#itBar button[data-slot]:active{transform:translateY(calc(2*var(--p)))}' +      // 손가락이 닿는 자리는 칸보다 위아래로 넓다
    '#itBar .itm,#itBar .tkt{width:calc(31*var(--p));height:calc(31*var(--p));max-width:86%;pointer-events:none}' +
    '#itBar button[data-slot] em{position:absolute;min-width:calc(17*var(--p));height:calc(17*var(--p));box-sizing:border-box;padding:0 calc(4*var(--p));border-radius:99px;font:400 var(--f5)/calc(17.5*var(--p)) var(--jua);text-align:center;text-decoration:none;pointer-events:none}#itBar button em{right:calc(-3*var(--p));bottom:calc(-4*var(--p));background:linear-gradient(#ff72aa,#ea2f79);color:#fff;box-shadow:0 0 0 1.5px #fff6e8}' +
    '#itBar button.none{background:rgba(255,246,232,.16);box-shadow:inset 0 0 0 1.5px rgba(214,196,255,.42)}#itBar button.none .itm,#itBar button.none .tkt{filter:grayscale(.75) opacity(.62)}#itBar button.none em{background:#8d79bd}#itBar button.wait .itm{filter:saturate(.7) opacity(.62)}' +
    '#itBar button.on{background:linear-gradient(#fff6c9,#ffd44f);box-shadow:0 0 0 calc(2*var(--p)) #ffc72c,0 0 calc(10*var(--p)) rgba(255,215,90,.9)}#itBar button.pick{transform:translateY(calc(-4*var(--p)));box-shadow:0 0 0 calc(2.5*var(--p)) #ff5f9e,0 calc(4*var(--p)) calc(8*var(--p)) rgba(20,5,50,.5)}#itBar.off button[data-slot]{opacity:.6}' +
    '.it-tip{position:absolute;z-index:6;bottom:calc(100% + 5*var(--p));width:min(calc(340*var(--p)),calc(100% - 12px));box-sizing:border-box;padding:calc(6*var(--p));border-radius:calc(20*var(--p));background:linear-gradient(#fff9ee,#fde2c4);box-shadow:inset 0 0 0 1.5px #fff,0 0 0 calc(2*var(--p)) #e2b08c,0 calc(6*var(--p)) calc(16*var(--p)) rgba(20,5,50,.5);font-family:var(--jua);font-weight:400;color:var(--ink);text-align:left}.it-tip[hidden]{display:none}.it-tip::after{content:"";position:absolute;left:var(--ax);bottom:calc(-7*var(--p));width:calc(14*var(--p));height:calc(14*var(--p));margin-left:calc(-7*var(--p));background:#fde2c4;transform:rotate(45deg);box-shadow:calc(2*var(--p)) calc(2*var(--p)) 0 #e2b08c}.it-tip>*{position:relative;z-index:1}.it-tip .it-row{grid-template-columns:1fr auto}.it-tip .st-say{min-height:0;margin-top:calc(6*var(--p));opacity:1}' +
    '.it-row{display:grid;grid-template-columns:calc(40*var(--p)) 1fr auto;gap:calc(8*var(--p));align-items:center;padding:calc(7*var(--p)) calc(8*var(--p));border-radius:calc(15*var(--p));background:#f6ecff}.it-row .itm,.it-row .tkt{width:calc(40*var(--p));height:calc(40*var(--p))}.it-row.none .itm,.it-row.none .tkt{filter:grayscale(.7) opacity(.6)}.it-row>div{min-width:0}.it-row span.fit1,.it-row p.fit1{display:block}.it-row b{font-weight:400;font-size:var(--f3)}.it-row em{margin-left:calc(6*var(--p));font-style:normal;color:var(--sub);font-size:var(--f4)}.it-row p{margin:calc(3*var(--p)) 0 0;color:var(--sub);font-size:var(--f4);line-height:1.2}.it-only{font-size:var(--f4);white-space:nowrap}' +
    '.it-row button{border:0;font-family:var(--jua);font-weight:400}.it-use{min-width:calc(62*var(--p));height:calc(38*var(--p));min-height:36px;padding:0 calc(10*var(--p));border-radius:99px;background:linear-gradient(#ff72aa,#ea3a80);color:#fff;font-size:var(--f3);white-space:nowrap;box-shadow:0 calc(2.5*var(--p)) 0 #a5145a,inset 0 1px 0 rgba(255,255,255,.5)}.it-use:disabled{opacity:1;background:#ddd0ea;color:#7e6a9c;box-shadow:none;font-size:var(--f5)}' +
    '.om-ov .st-say{min-height:calc(26*var(--p));margin-top:calc(5*var(--p));font-family:var(--jua);font-weight:400}' +
    '.om-svs{display:flex;gap:var(--g2);margin-top:var(--g1);padding-bottom:calc(3*var(--p))}.om-sv{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:calc(7*var(--p));height:calc(56*var(--p));min-height:46px;padding:0 calc(6*var(--p));border:0;border-radius:calc(17*var(--p));background:linear-gradient(#fff6d6,#ffe08c);color:#7a4a00;font-family:var(--jua);font-size:var(--f3);box-shadow:0 calc(3*var(--p)) 0 #d99a2c,inset 0 1px 0 #fff}.om-sv i{position:relative;flex:none;font-style:normal}.om-sv i>*{display:block}.om-sv em{position:absolute;right:calc(-7*var(--p));bottom:calc(-3*var(--p));min-width:calc(19*var(--p));height:calc(19*var(--p));box-sizing:border-box;padding:0 calc(4*var(--p));border-radius:99px;background:linear-gradient(#ff72aa,#ea2f79);color:#fff;box-shadow:0 0 0 1.5px #fff6e8;font:400 var(--f5)/calc(19.5*var(--p)) var(--jua);text-align:center}.u-btns>.om-svs{margin:0;padding:0}.om-sv i:has(em){margin-right:calc(7*var(--p))}.om-sv span{display:flex;align-items:center;gap:calc(6*var(--p));min-width:0;line-height:1.2;white-space:nowrap}.om-sv span b{font-weight:400}.om-sv .coin{width:1.1em;height:1.1em}.om-sv:active{transform:translateY(2px)}html[lang=ja] .om-sv{gap:calc(3*var(--p));font-size:var(--f4)}html[lang=ja] .om-sv span{gap:calc(3*var(--p))}' +
    '.om-pay{display:flex;align-items:center;justify-content:center;gap:calc(8*var(--p));margin-top:calc(9*var(--p));flex-wrap:wrap;font-family:var(--jua);font-size:var(--f3)}.om-pay .st-gold{height:calc(33*var(--p));font-size:var(--f3)}.om-pay .xp{color:#7b4fc4}' +
    '.om-lv{display:flex;align-items:center;gap:calc(8*var(--p));margin:calc(8*var(--p)) calc(8*var(--p)) 0;font-family:var(--jua);color:#7b4fc4;font-size:var(--f4);white-space:nowrap}.om-lv b,.om-up b{font-weight:400}.om-lv i{flex:1;height:calc(11*var(--p));border-radius:99px;background:#dccbf0;overflow:hidden}.om-lv u{display:block;width:var(--b);height:100%;border-radius:99px;background:linear-gradient(#b58cff,#7d4fe0);animation:omLv 1s .35s ease-out both}.om-lv em{font-style:normal;font-size:var(--f5)}@keyframes omLv{from{width:var(--a)}to{width:var(--b)}}' +
    '.om-up{display:inline-flex;align-items:center;gap:calc(5*var(--p));margin-top:calc(7*var(--p));padding:calc(3*var(--p)) calc(13*var(--p));border-radius:99px;background:linear-gradient(#a77bff,#7a45e0);color:#fff;font-family:var(--jua);font-size:var(--f4);white-space:nowrap;align-self:center;animation:stSay .4s .9s cubic-bezier(.2,1.8,.4,1) both}.om-up b{margin-right:calc(3*var(--p));color:#ffe27a}.om-up .itm{width:calc(25*var(--p));height:calc(25*var(--p))}' +
    '.om-pay .cn-got{display:inline-flex;align-items:center;gap:calc(4*var(--p));height:calc(33*var(--p));padding:0 calc(12*var(--p)) 0 calc(6*var(--p));border-radius:99px;background:#3a2670;color:#fff;font-size:var(--f3)}.om-pay .cn-got b{font-weight:400}.om-pay .cn-got .cn-ic{width:calc(25*var(--p));height:calc(25*var(--p))}' +
    '.om-pay .cn-got.its{gap:calc(9*var(--p));padding:0 calc(12*var(--p)) 0 calc(8*var(--p))}.its i{display:inline-flex;align-items:center;gap:calc(2*var(--p));font-style:normal}.its .itm,.its .tkt{width:calc(25*var(--p));height:calc(25*var(--p))}' +
    '.om-ad{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:calc(5*var(--p)) calc(14*var(--p));margin-top:calc(9*var(--p));font-family:var(--jua);color:#7b4fc4;font-size:var(--f4)}.om-ad>b{flex:1 1 100%;font-weight:400;line-height:1.25}.ad-d{display:flex;align-items:center;gap:calc(5*var(--p))}.ad-d i{display:block;width:calc(32*var(--p));height:calc(32*var(--p));margin:0;border-radius:50%;overflow:hidden;font-style:normal}.ad-d i .rd-tint,.ad-d i .pic{display:block;width:100%;height:100%;margin:0}.ad-d u{display:flex;gap:calc(2*var(--p));text-decoration:none}.ad-d .bt{display:block;position:relative;width:calc(19*var(--p));height:calc(19*var(--p))}.ad-d .bt svg{display:block;width:100%;height:100%}.om-ad.ok{color:#d42a72}' +
    '.ad-d .bt+.bt::before{content:"";position:absolute;right:97%;top:46%;width:calc(3*var(--p));border-top:1px solid #cdb3cd}.ad-d .bt+.on::before{border-top:2px solid #ec789d}' +
    '.om-ad.ok .ad-d u:has(>.bt.on:nth-child(4)){border-radius:99px;background:#ffe3a1;box-shadow:0 0 0 2px #ffe3a1,0 0 0 3px #f5b24a}' +
    '@media(prefers-reduced-motion:no-preference){.ad-d .bt.hit svg{animation:pmSew .36s .09s ease-out both}.om-ad.ok .ad-d u:has(>.bt.on:nth-child(4)){animation:pmCheer .32s .15s ease-out}}' +
    '@media (max-height:600px){#omCard.tight .u-list>.u-hero{display:none}}' +      // 낮은 화면: 받은 것이 다 보이게 큰 그림을 뺀다(제목이 말해 준다)
    '#omCard.tight .u-hero{height:calc(92*var(--p))}#omCard.tight .u-hero .pic{width:calc(88*var(--p));height:calc(88*var(--p))}';
  document.head.appendChild(css);
})();

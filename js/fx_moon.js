'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function') return;
  let q = null;
  try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
  const AUTO = q ? (q.get('auto') || '') : '';
  if (AUTO) P.autoTest = true;
  if (AUTO && q.get('card') === '1') P.autoCard = true;

  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = '이펙트 오류(게임은 계속됩니다): ' + ((e && e.message) || e); el.hidden = false; }
  }

  const baseUI = P.initUI;
  P.initUI = function (G) {
    const r = baseUI(G);
    if (r !== false) { try { setup(G); } catch (e) { warn(e); } }
    return r;
  };

  function setup(G) {
    const { THREE, scene, state, tips, HOME } = G;
    const basePopup = G.showPopup, baseRefresh = G.refreshUI;
    if (!THREE || !scene || !tips || !HOME || typeof basePopup !== 'function' || typeof baseRefresh !== 'function') {
      throw new Error('필요한 것을 찾지 못함');
    }
    if (AUTO) G.save = function () {};

    function canvasTex(draw) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      draw(c.getContext('2d'));
      const t = new THREE.CanvasTexture(c);
      if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    }
    const starTex = canvasTex((x) => {
      x.translate(32, 32);
      x.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r = i % 2 ? 7 : 28;
        if (i) x.lineTo(Math.sin(a) * r, -Math.cos(a) * r); else x.moveTo(Math.sin(a) * r, -Math.cos(a) * r);
      }
      x.closePath();
      x.fillStyle = '#FFFBE6'; x.strokeStyle = '#FF789D'; x.lineWidth = 3; x.lineJoin = 'round';
      x.fill(); x.stroke();
    });
    const glowTex = canvasTex((x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,.7)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    });

    let dead = false, T = 0, lastMs = 0, pPhase = state.phase;
    const items = [];   // { sp, t0, dur, step(k, it) }

    function sprite(tex, color) {
      const m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthTest: false, depthWrite: false });
      const sp = new THREE.Sprite(m);
      sp.renderOrder = 20;
      sp.visible = false;
      scene.add(sp);
      return sp;
    }
    function add(sp, dur, delay, step) { items.push({ sp, t0: T + delay, dur, step }); }
    function drop(it) { scene.remove(it.sp); it.sp.material.dispose(); }
    function fault(e) {
      dead = true;
      try { for (const it of items) drop(it); } catch (err) { /* 무시 */ }
      items.length = 0;
      warn(e);
    }
    const ease = (k) => 1 - (1 - k) * (1 - k);

    function draw() {
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i], k = (T - it.t0) / it.dur;
        if (k >= 1) { drop(it); items.splice(i, 1); continue; }
        it.sp.visible = k >= 0;
        if (k >= 0) it.step(k, it.sp);
      }
    }

    function grip() {
      const COL = [0xffffff, 0xbff5ec, 0xffd3df];
      tips.forEach((tp, i) => {
        add(sprite(starTex, COL[i % 3]), 0.25, i * 0.02, (k, sp) => {
          const s = 1.4 + 2.6 * ease(k);
          sp.position.set(tp.x, tp.y + 0.3, tp.z);
          sp.scale.set(s, s, 1);
          sp.material.rotation = k * 1.1 + i;
          sp.material.opacity = k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65;
        });
      });
      try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) { /* 무시 */ }
    }

    function chute() {
      const cx = HOME.x, cz = HOME.z;
      add(sprite(glowTex, 0xffe4a6), 0.6, 0, (k, sp) => {
        const s = 9 + 12 * ease(k);
        sp.position.set(cx, 1.5, cz);
        sp.scale.set(s, s, 1);
        sp.material.opacity = 0.9 * (1 - k);
      });
      const COL = [0xffffff, 0xbff5ec, 0xffd3df];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.4;
        add(sprite(starTex, COL[i % 3]), 0.48, i * 0.02, (k, sp) => {
          const e = ease(k), rad = 1.5 + 4.5 * e, s = 1.6 + 1.4 * e;
          sp.position.set(cx + Math.cos(a) * rad, 1 + 8 * e, cz + Math.sin(a) * rad);
          sp.scale.set(s, s, 1);
          sp.material.rotation = k * 1.6 + i;
          sp.material.opacity = k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6;
        });
      }
    }

    function watch() {
      const ph = state.phase;
      if (pPhase === 'close' && ph === 'rise' && state.held) grip();
      pPhase = ph;
    }

    G.showPopup = function (t, note) {
      basePopup(t, note);
      if (dead) return;
      try { chute(); } catch (e) { fault(e); }
    };

    let frames = 0, autoDone = !AUTO;
    G.refreshUI = function () {
      baseRefresh();
      if (dead) return;
      try {
        const nowMs = performance.now();
        const dt = lastMs ? Math.min((nowMs - lastMs) / 1000, 0.05) : 0;
        lastMs = nowMs;
        if (!state.dex && !state.paused) T += dt;
        watch();
        if (!autoDone && G.started && ++frames >= 3) { autoDone = true; autoPlay(); }
        draw();
      } catch (e) { fault(e); }
    };

    function autoPlay() {
      const s = state, dolls = G.dolls, STEP = G.STEP, view = G.view;
      const box = document.createElement('div');
      box.id = 'autoInfo';
      box.style.cssText = 'position:absolute;left:8px;right:8px;top:92px;z-index:7;padding:6px 9px;border-radius:10px;' +
        'background:rgba(33,27,56,.9);border:1px solid rgba(207,197,238,.45);color:#FFF1DF;font-size:11px;line-height:1.5;' +
        'white-space:pre-line;pointer-events:none';
      if (q.get('note') === '0') box.style.display = 'none';   // f9: 글 상자가 집게를 가려서, 그림만 볼 때 숨긴다
      (document.getElementById('stage') || document.body).appendChild(box);
      const f = (v) => (Math.round(v * 100) / 100).toFixed(2);
      const lines = [];
      const say = () => { box.textContent = lines.join('\n'); };
      const total = () => { let n = 0; for (const k in s.collection) n += s.collection[k] || 0; return n; };
      const step = () => { G.snapshot(); G.update(STEP); G.physStep(STEP); G.checkWins(); watch(); T += STEP; };

      if (view) {
        const az = q.get('side') === '1' ? Math.PI / 2 : parseFloat(q.get('az')), el = parseFloat(q.get('el'));
        if (az === az) view.az = view.target = G.clamp(az, -view.azMax, view.azMax);
        if (el === el) view.el = view.elTarget = G.clamp(el, view.elMin, view.elMax);
      }
      function judge() {
        const od = () => (typeof G.orderDbg === 'function' ? G.orderDbg() : null);
        const o0 = od();
        lines.push('판정 시험(' + AUTO + ')');
        if (!o0 || !o0.live) { lines.push('주문이 켜져 있지 않음'); say(); return; }
        const cat = dolls[0];
        if (!cat) { lines.push('인형이 없음'); say(); return; }
        const had = Object.assign({}, s.collection);
        const got = () => (G.TYPES || []).filter((t) => (s.collection[t.id] || 0) > (had[t.id] || 0)).map((t) => t.name).join(',') || '없음';
        const inBox = (d) => dolls.indexOf(d) >= 0;
        const overChute = (d) => {
          d.x = HOME.x; d.z = HOME.z; d.y = 12; d.vx = d.vy = d.vz = 0;
          d.lx = d.x; d.ly = d.y; d.lz = d.z; d.asleep = false; d.rest = 0; d.mv = 1e9;
        };
        let k = 0;
        const run = (cond, cap) => { let m = 0; while (cond() && m < cap) { step(); if ((++k & 1) === 0) baseRefresh(); m++; } return m; };
        if (AUTO === 'roll') {
          overChute(cat);
          lines.push('목표 ' + cat.type.name + '를 집게 없이 출구 위에 놓음(쓴 시도 ' + o0.used + ')');
          const m = run(() => inBox(cat), 1200);
          run(() => true, 18);   // 획득 0.15초 뒤(출구 빛이 한창일 때)
          const o1 = od();
          lines.push((inBox(cat) ? '10초 안에 획득되지 않음' : m + '걸음 뒤 획득됨') + ' · 획득 [' + got() + '] · 주문 모드 ' + o1.mode +
            ' → ' + (o1.mode === 'wait' ? '성공 판정(기대대로)' : '성공이 아님(문제)'));
        } else {
          const bears = dolls.filter((o) => o !== cat && o.type.id === 'bear').sort((a, b) => b.x - a.x);
          const bear = bears[0];
          if (!bear || !o0.tries) { lines.push('받침 곰곰이나 시도 제한이 없는 주문(order=3 으로 열 것)'); say(); return; }
          for (let i = 1; i <= o0.tries; i++) {
            s.gx = G.clamp(13, G.GX_MIN, G.GX_MAX); s.gz = G.clamp(10, G.GZ_MIN, G.GZ_MAX);   // 앞 오른쪽 빈 구석
            s.sx = s.sz = s.svx = s.svz = s.pvx = s.pvz = 0;
            G.updateTips();
            G.tryGrab();
            if (s.phase !== 'drop') { lines.push(i + '번째 잡기 거절 (단계 ' + s.phase + ', 주문 모드 ' + od().mode + ')'); say(); s.paused = true; return; }
            let moved = false, heldAny = false;
            const m = run(() => {
              if (s.held) heldAny = true;
              if (i === o0.tries && !moved && s.phase === 'rise') { moved = true; overChute(bear); }
              return s.phase !== 'idle';
            }, 6000);
            lines.push(i + '번째: 빈 구석 ' + (heldAny ? '무언가 잡음(예상 밖)' : '헛집음') + ' · ' + m + '걸음 · 쓴 시도 ' + od().used +
              (i === o0.tries ? ' · 그사이 곰곰(' + f(bear.x) + ') 하나를 출구 위에 놓음' : ''));
          }
          const m2 = run(() => od().mode === 'play', 3600);   // 결과가 날 때까지(최대 30초)
          const o1 = od();
          lines.push('마지막 시도 뒤 ' + m2 + '걸음 · 획득 [' + got() + '] · 곰곰 ' + (inBox(bear) ? '안 들어감(문제)' : '획득됨') +
            ' · ' + (inBox(cat) ? cat.type.name + ' 자리 (' + f(cat.x) + ', ' + f(cat.y) + ', ' + f(cat.z) + ') ' + (cat.asleep ? '멈춤' : '아직 움직임') : cat.type.name + '도 획득됨'));
          lines.push('주문 모드 ' + o1.mode + (o1.mode === 'card' ? ' · 카드 ' + o1.card : '') + ' → ' +
            (o1.mode === 'card' && o1.card === 'lost' ? '실패 판정(기대대로)' : o1.mode === 'wait' ? '성공 판정(냥이가 굴러 들어감)' : '판정이 안 남(문제)'));
        }
        draw();
        lines.push('(시험용으로 여기서 멈춰 있습니다)');
        say();
        s.paused = true;
      }

      function retry() {
        const od = () => (typeof G.orderDbg === 'function' ? G.orderDbg() : null);
        lines.push('다시 겨누기 시험(retry)');
        if (!od() || !od().live) { lines.push('주문이 켜져 있지 않음'); say(); return; }
        let k = 0;
        const run = (cond, cap) => { let m = 0; while (cond() && m < cap) { step(); if ((++k & 1) === 0) baseRefresh(); m++; } return m; };
        const go = parseInt(q.get('go'), 10);
        if (go >= 1 && typeof G.orderGo === 'function') {
          const before = od().done;
          G.orderGo(go - 1);
          lines.push('목록에서 주문 ' + go + ' 다시 하기를 고름 → 지금 주문 ' + (od().idx + 1) + ' · 끝낸 주문 수 ' + before + ' → ' + od().done);
        }
        const o0 = od(), d = dolls[0];
        if (!d) { lines.push('인형이 없음'); say(); return; }
        const inBox = () => dolls.indexOf(d) >= 0;
        const maxN = parseInt(q.get('n'), 10) || o0.tries || 3;
        const chipText = () => { const el = document.getElementById('omGoal'); return el ? el.textContent : ''; };
        const nb = q.get('first') ? dolls.find((o) => o !== d && o.type.id === q.get('first')) : null;
        for (let i = 1; i <= maxN && inBox(); i++) {
          const aim = i === 1 && nb ? nb : d;
          const fx0 = aim.x, fz0 = aim.z;
          s.gx = G.clamp(aim.x, G.GX_MIN, G.GX_MAX); s.gz = G.clamp(aim.z, G.GZ_MIN, G.GZ_MAX);
          s.sx = s.sz = s.svx = s.svz = s.pvx = s.pvz = 0;
          G.updateTips();
          G.tryGrab();
          if (s.phase !== 'drop') { lines.push(i + '번째 잡기 거절 (단계 ' + s.phase + ', 주문 모드 ' + od().mode + ')'); say(); s.paused = true; return; }
          let heldIt = false;
          run(() => { if (s.held === aim) heldIt = true; return s.phase !== 'idle'; }, 6000);
          run(() => inBox() && !d.asleep, 720);   // 놓친 인형이 멈출 때까지(최대 6초)
          baseRefresh();
          lines.push(i + '번째: ' + aim.type.name + ' (' + f(fx0) + ', ' + f(fz0) + ') 정중앙 · ' +
            (aim !== d ? (dolls.indexOf(aim) < 0 ? '치움(획득)' : '못 치움') + ' · ' : '') + (heldIt ? '잡은 정도 ' + s.slipMode + ' ' + f(s.carryF || 0) : '헛집음') + ' → ' +
            (inBox() ? '목표는 아직 안에, 자리 (' + f(d.x) + ', ' + f(d.z) + ') ' + (d.asleep ? '멈춤' : '아직 움직임') : '획득됨') +
            ' · 쓴 시도 ' + od().used + ' · 칩 "' + chipText() + '"');
        }
        if (!inBox()) {
          if (P.autoCard) run(() => od().mode === 'wait', 1200);   // 획득 팝업 1.2초 뒤 결과 카드
          else run(() => true, 18);
        } else if (P.autoCard) run(() => od().mode === 'play' && od().used >= (o0.tries || 1e9), 1200);
        baseRefresh();
        const o1 = od(), btn = document.querySelector('#omCard:not([hidden]) .u-b');
        lines.push('주문 ' + (o1.idx + 1) + ' · 모드 ' + o1.mode + (o1.mode === 'card' ? ' · 카드 ' + o1.card : '') + ' · 카드가 뜬 횟수 ' + o1.cards +
          ' · 끝낸 주문 수 ' + o1.done + '/' + o1.n + (btn ? ' · 카드 첫 버튼 "' + btn.textContent + '"' : ''));
        draw();
        lines.push('(시험용으로 여기서 멈춰 있습니다)');
        say();
        s.paused = true;
      }

      let n = 0;
      while ((s.phase !== 'idle' || s.queue > 0 || s.guard > 0) && n < 3000) { step(); n++; }
      if (AUTO === 'look') { box.style.display = 'none'; return; }
      if (AUTO === 'roll' || AUTO === 'miss') { judge(); return; }
      if (AUTO === 'list') {
        box.style.display = 'none';
        const pick = document.querySelector('#omCard:not([hidden]) [data-act="pick"]');
        if (pick) setTimeout(() => pick.click(), 600);
        else if (typeof G.orderList === 'function') G.orderList();
        return;
      }
      if (AUTO === 'menu') {
        box.style.display = 'none';
        if (typeof G.orderMenu === 'function') G.orderMenu();
        return;
      }
      if (AUTO === 'dex' || AUTO === 'pop') {
        box.style.display = 'none';
        const T0 = G.TYPES, i = Math.max(0, T0.findIndex((t) => t.id === q.get('doll')));
        const cnt = parseInt(q.get('n'), 10);
        s.collection = { chick: 6, cat: 2, frog: 1 };
        s.collection[T0[i].id] = cnt >= 0 ? cnt : 1;
        baseRefresh();
        if (AUTO === 'dex') G.openDex(i);
        else { G.showPopup(T0[i], ''); s.paused = true; }
        return;
      }
      if (AUTO === 'retry') { retry(); return; }
      if (AUTO === 'tap') {
        const od = () => (typeof G.orderDbg === 'function' ? G.orderDbg() : null);
        const menu = document.getElementById('omMenu'), mbtn = document.getElementById('omMenuBtn');
        lines.push('누름 시험(tap)');
        if (!od() || !od().live || !menu || !mbtn) { lines.push('주문이 켜져 있지 않음'); say(); return; }
        let okN = 0, badN = 0;
        const chk = (name, ok, extra) => { if (ok) okN++; else badN++; lines.push((ok ? '○ ' : '✕ ') + name + (extra ? ' · ' + extra : '')); };
        const kick = () => { const k = menu.querySelector('.om-kick'); return menu.hidden ? '(닫힘)' : k ? k.textContent : '(제목 없음)'; };
        const tap = (sel) => { const b = menu.querySelector(sel); if (!b) return false; b.click(); return true; };
        const settle = () => { let m = 0; while ((s.phase !== 'idle' || s.queue > 0 || s.guard > 0) && m < 3000) { step(); if ((m & 1) === 0) baseRefresh(); m++; } baseRefresh(); };
        const st = () => '주문 ' + (od().idx + 1) + ', 끝낸 수 ' + od().done + ', 정지 ' + (s.paused ? '예' : '아니오');
        const done0 = od().done;
        try {
          mbtn.click();
          chk('메뉴 버튼 → 메뉴가 뜨고 게임이 멈춤', kick() === '메뉴' && s.paused === true, kick());
          const had = tap('[data-act="list"]');
          chk('"주문 목록" → 목록이 뜸', had && kick() === '주문 목록', kick());
          const rows = menu.querySelectorAll('.om-row'), lockRow = menu.querySelector('.om-row.lock');
          chk('줄 ' + rows.length + '개, 안 열린 주문 줄에는 버튼이 없음', rows.length === od().n && !!lockRow && !lockRow.querySelector('button'));
          tap('[data-act="back"]');
          chk('"뒤로" → 메뉴로 돌아옴(게임은 멈춘 채)', kick() === '메뉴' && s.paused === true, kick());
          tap('[data-act="list"]');
          const again = tap('.om-mini[data-i="0"]');
          settle();
          chk('"주문 1 다시 하기" → 메뉴가 닫히고 주문 1 로, 끝낸 수 그대로', again && menu.hidden && od().idx === 0 && od().done === done0 && !s.paused, st());
          s.gx = G.clamp(3, G.GX_MIN, G.GX_MAX); s.gz = G.clamp(9.5, G.GZ_MIN, G.GZ_MAX);
          s.sx = s.sz = s.svx = s.svz = s.pvx = s.pvz = 0;
          G.updateTips();
          G.tryGrab();
          for (let i = 0; i < 30; i++) step();
          const ph = s.phase;
          mbtn.click(); tap('[data-act="list"]');
          const top = menu.querySelector('.om-btn[data-act="go"]'), mini = menu.querySelector('.om-mini');
          const subs = Array.prototype.map.call(menu.querySelectorAll('.om-sub'), (e) => e.textContent).join(' / ');
          chk('하강 중(' + ph + ') 목록 → 버튼이 잠기고 안내가 뜸', ph !== 'idle' && !!top && top.disabled && !!mini && mini.disabled, subs);
          if (top) top.click();
          chk('잠긴 "이어하기"를 눌러도 그대로', !menu.hidden && od().idx === 0 && s.paused === true, st());
          tap('[data-act="back"]'); tap('[data-act="resume"]');
          chk('"주문 계속하기" → 메뉴가 닫히고 게임이 이어짐', menu.hidden && !s.paused, st());
          settle();
          lines.push('  (그 판의 결과: 주문 모드 ' + od().mode + ', 단계 ' + s.phase + ')');
          if (od().mode === 'play') {
            mbtn.click(); tap('[data-act="list"]');
            const t2 = menu.querySelector('.om-btn[data-act="go"]');
            const label = t2 ? t2.textContent : '(없음)';
            if (t2) t2.click();
            settle();
            chk('집게가 돌아온 뒤 "' + label + '" → 그 주문으로', !!t2 && menu.hidden && od().idx === done0 && od().done === done0 && !s.paused, st());
          } else lines.push('  (주문 모드가 play 가 아니라 "이어하기" 누름은 건너뜀)');
        } catch (e) { chk('시험 중 오류', false, String(e && e.message || e)); }
        lines.push('누름 시험 끝 · 통과 ' + okN + ' · 실패 ' + badN);
        draw(); say();
        if (menu.hidden) s.paused = true;
        return;
      }
      const id = q.get('doll') || 'chick';
      const d = dolls.find((o) => o.type.id === id) || dolls[0];
      if (!d) { lines.push('자동 시험: 인형이 없음'); say(); return; }
      const dx = parseFloat(q.get('dx')) || 0, dz = parseFloat(q.get('dz')) || 0;
      s.gx = G.clamp(d.x + dx, G.GX_MIN, G.GX_MAX); s.gz = G.clamp(d.z + dz, G.GZ_MIN, G.GZ_MAX);
      s.sx = s.sz = s.svx = s.svz = s.pvx = s.pvz = 0;
      G.updateTips();
      lines.push('자동 시험(' + AUTO + ') · ' + d.type.name + '(반지름 ' + d.type.r + ') · 겨눔 오차 ' + f(dx) + ', ' + f(dz));
      G.tryGrab();
      if (s.phase !== 'drop') {
        const od = typeof G.orderDbg === 'function' ? G.orderDbg() : null;
        const ms = performance.now();
        lines.push('첫 누름 거절 · ' + (od ? '주문 ' + (od.live ? '켜짐' : '꺼짐') + ' 모드 ' + od.mode + ' 쓴 시도 ' + od.used + (od.menu ? ' 메뉴 열림' : '') : '주문 정보 없음') +
          ' · 단계 ' + s.phase + ' · 도감 ' + (s.dex ? '열림' : '닫힘') + ' · 정지 ' + (s.paused ? '예' : '아니오') +
          ' · 채우는 중 ' + s.queue + '개/' + f(s.guard) + '초 · 시계 ' + Math.round(ms) + 'ms (도감 닫은 때 ' + Math.round(s.dexClosedAt) +
          ', 충전한 때 ' + Math.round(Math.max(s.refillAt, -1)) + ')');
        s.dexClosedAt = -1e9; s.refillAt = -1e9;
        G.tryGrab();
        if (s.phase === 'drop') lines.push('→ 0.3초 잠금을 풀고 다시 누르니 받음');
        else if (s.phase === 'idle') { s.phase = 'drop'; lines.push('→ 그래도 거절. 하강을 직접 시작함(주문의 시도 수는 안 셈)'); }
        else { lines.push('→ 그래도 거절 (단계 ' + s.phase + ')'); say(); return; }
      }

      const inBox = () => dolls.indexOf(d) >= 0;
      const snap = () => ({ cy: s.clawY, x: d.x, y: d.y, z: d.z });
      let c0 = null, c1 = null, stopAt = -1, won = false;
      const had = total();
      for (n = 0; n < 6000; n++) {
        const before = s.phase;
        step();
        if (before === 'drop' && s.phase === 'close') {
          c0 = snap();
          lines.push('닿은 순간: 집게 높이 ' + f(c0.cy) + ' · 인형 높이 ' + f(c0.y) + ' · ' +
            (s.held === d ? '이 인형을 잡음' : s.held ? '다른 인형을 잡음' : '헛집음') +
            ' · 몸통이 인형 중심에서 ' + f(Math.hypot(G.hubX() - d.x, G.hubZ() - d.z)) + 'cm' +
            (s.armHit ? ' · 위팔 걸림' : '') + (s.fenceHit ? ' · 칸막이 걸림' : ''));
        }
        if (before === 'close' && s.phase === 'rise' && c0) {
          c1 = snap();
          lines.push('오므린 뒤: 집게 높이 ' + f(c1.cy) + ' (내려앉음 ' + f(c0.cy - c1.cy) + 'cm) · 인형 높이 ' + f(c1.y) +
            ' (떠오름 ' + f(c1.y - c0.y) + 'cm, 옆으로 ' + f(Math.hypot(c1.x - c0.x, c1.z - c0.z)) + 'cm)');
          if (AUTO === 'grab') break;
        }
        if (AUTO === 'lift' && c1 && s.phase === 'rise' && s.clawY >= c1.cy + 5) {
          lines.push('5cm 올린 뒤: 집게 +' + f(s.clawY - c1.cy) + 'cm · 인형 +' + f(d.y - c1.y) + 'cm');
          break;
        }
        if (AUTO !== 'grab' && AUTO !== 'lift') {
          if (!won && total() > had) { won = true; stopAt = n + 18; }              // 획득 0.15초 뒤(출구 빛이 한창일 때)
          if (stopAt < 0 && before !== 'idle' && s.phase === 'idle') stopAt = n + 240;   // 놓쳤으면 2초 더 굴린 뒤
          if (n === stopAt) break;
        }
      }
      if (AUTO === 'grab') T += 0.1;   // 발끝 별이 한창인 때로 돌려 놓고 세운다(lift·win 은 걸음마다 흐른 시계 그대로: 획득 0.15초 뒤)
      draw();
      lines.push('멈춘 때: 단계 ' + s.phase + ' · 집게 높이 ' + f(s.clawY) + ' · ' +
        (inBox() ? '인형 자리 (' + f(d.x) + ', ' + f(d.y) + ', ' + f(d.z) + ')' : '획득됨') +
        ' · 잡은 정도 ' + s.slipMode + ' ' + f(s.carryF || 0) + ' · ' + n + '걸음 · 보이는 이펙트 ' +
        items.filter((it) => it.sp.visible).length + '개');
      const od2 = typeof G.orderDbg === 'function' ? G.orderDbg() : null;
      if (od2) {
        lines.push('주문 ' + (od2.idx + 1) + ' 판정: ' + (od2.mode === 'wait' ? '성공(목표 인형 획득)' : od2.mode === 'play' ? '진행 중(성공 아님)' : od2.mode) +
          ' · 쓴 시도 ' + od2.used + ' · 남은 인형 ' + dolls.map((o) => o.type.name + '(' + f(o.x) + ', ' + f(o.y) + ', ' + f(o.z) + ')').join(' '));
      }
      lines.push('(시험용으로 여기서 멈춰 있습니다)');
      say();
      s.paused = true;
    }
  }
})();

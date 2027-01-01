'use strict';
(function () {
  const KEY = 'pocketCrane.cover', IN = 300, OUT = 350, LEAST = 800, FRESH = 60000, HOLD = /[?&]hold=load(&|$)/.test(location.search);
  let el = null, plate, state = '', t0 = 0, away = false, turn = 0, later = [], watch = 0, began = 0, front = null, pend = null;
  const $ = (id) => document.getElementById(id);
  const keep = (v) => { try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) { /* 간판 없이 덮을 뿐이다 */ } };
  const kept = () => { try { const m = JSON.parse(sessionStorage.getItem(KEY)), d = Date.now() - m.t; return d >= 0 && d < FRESH && (!m.p || m.p === location.pathname) ? m : null; } catch (e) { return null; } };

  function make() {
    const at = [[40, 120], [92, 70], [330, 96], [352, 180], [24, 250], [290, 54], [60, 560], [340, 590]], px = (v) => 'calc(' + v + '*var(--p))';
    el = document.createElement('div'); el.id = 'cover'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="cv-box">' + at.map((s, i) => '<i class="cv-dot" style="left:calc(50% + ' + (s[0] - 195) + '*var(--p));top:' + px(s[1]) + ';animation-delay:-' + (i * 0.4).toFixed(1) + 's"></i>').join('') +
      '<div class="cv-moon"><i style="left:16%;top:22%;width:15%;height:15%"></i><i style="left:70%;top:58%;width:19%;height:19%"></i><i style="left:30%;top:72%;width:11%;height:11%"></i></div>' +
      ('<div class="cv-cl"><i style="left:0;top:38%;width:46%;height:62%"></i><i style="left:24%;top:0;width:48%;height:100%"></i><i style="left:54%;top:30%;width:46%;height:70%"></i></div>').repeat(2) +
      '<div class="cv-mid"><div class="cv-swing"><div class="cv-bob"><i class="cv-rope"></i><img class="cv-pic" alt="" decoding="sync" src="' + (window.LOADING_PIC || '') + '"></div></div><div class="cv-sign"></div><div class="cv-wait"><i></i><i></i><i></i></div></div></div>';
    plate = el.querySelector('.cv-sign'); $('app').prepend(el);
  }
  function pace() {
    if (!el.getAnimations) return;
    const zero = Date.now() - performance.now();
    for (const a of el.getAnimations({ subtree: true })) try { if (a.effect.getTiming().iterations === Infinity) a.startTime = t0 - zero; } catch (e) { /* 처음 자세부터 */ }
  }
  function set(s) { state = s; el.className = s; el.hidden = !s; clearInterval(watch); if (s) watch = setInterval(look, 300); }
  function look() {
    if (pend || away) return;      // 바꾸는 중에 걷으면 할 일(f)이 사라져 그 자리에 갇힌다
    const l = $('loading'), e = $('err');
    if ((l && !l.hidden && l.querySelector('a[href=""]')) || (e && !e.hidden)) { drop(); return; }
    if (window.PC && window.PC.started && !away) { began = began || Date.now(); if (Date.now() - began > 6000) done(); }
  }
  function drop() { if (!el || HOLD) return; const F = front; front = null; if (F) F(); turn++; away = false; keep(''); set(''); plate.innerHTML = ''; const L = later; later = []; for (const f of L) f(); }

  function boot() {
    const m = kept(); t0 = m ? m.t : Date.now();
    if (m) keep(JSON.stringify({ t: m.t, h: m.h, p: location.pathname }));      // 이 페이지가 받아 간 간판이다. 열리는 도중에 뒤로 가면 저쪽 페이지가 이어받지 않는다
    make(); plate.innerHTML = m && m.h || ''; set('on'); pace();
  }
  function show(h, f, leave) {
    if (!el) make();
    const was = state, my = ++turn;
    away = !!leave; plate.innerHTML = h || '';
    if (!was) { t0 = Date.now(); set('in'); pace(); } else if (was === 'out') set('on');
    fit(); pend = f;
    if (leave) keep(JSON.stringify({ t: t0, h: plate.innerHTML }));
    setTimeout(() => { if (my === turn) { set('on'); pend = null; f(); } }, Math.max(0, IN - (Date.now() - t0)));
  }
  function fit() { const b = plate.querySelector('b'), S = window.PC && window.PC.skin; if (b && S && S.fit) S.fit(b); }
  function calm(f) {
    let last = 0, good = 0, did = false; const end = () => { if (!did) { did = true; f(); } };
    setTimeout(end, 1500);
    requestAnimationFrame(function beat(now) { good = last && now - last < 45 ? good + 1 : 0; last = now; if (good >= 3) end(); else if (!did) requestAnimationFrame(beat); });
  }
  function done(f) {
    if (f) after(f);
    if (!state || state === 'out' || away || pend || HOLD) return;
    const my = ++turn;
    calm(() => front ? front() : setTimeout(() => {
      if (my !== turn) return;
      set('out'); keep('');
      setTimeout(() => { if (my === turn) drop(); }, OUT);
    }, Math.max(0, LEAST - (Date.now() - t0))));
  }
  const stand = (f) => { front = f; }, step = () => { front = null; t0 = Date.now(); };      // 달밤이 드러나면 그때부터 다시 센다: 번쩍 나왔다 사라지지 않게
  const on = () => !!state, full = () => !!state && state !== 'out';
  function after(f) { if (!on()) f(); else if (!later.includes(f)) later.push(f); }

  for (const k of ['click', 'keydown']) addEventListener(k, (e) => { if (on() && e.isTrusted && !(e.target.closest && e.target.closest('.ld-help'))) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener('pagehide', () => { if (el && away) plate.innerHTML = ''; });
  addEventListener('pageshow', (e) => { if (!e.persisted || !el) return; const m = kept(); if (m) { t0 = m.t; plate.innerHTML = m.h; } away = false; set('on'); pace(); });
  window.LOADING = { boot, show, done, drop, stand, step, after, on, full, help(h) { if (el && h) el.appendChild(h); } };
})();

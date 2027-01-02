'use strict';
(function () {
  const KEY = 'pocketCrane.cover', IN = 300, OUT = 350, LEAST = 800, FRESH = 60000, HOLD = /[?&]hold=load(&|$)/.test(location.search);
  let el = null, state = '', t0 = 0, away = false, turn = 0, later = [], watch = 0, began = 0, pend = null;
  const $ = (id) => document.getElementById(id);
  const keep = (v) => { try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) { /* 처음 자세로 덮을 뿐이다 */ } };
  const kept = () => { try { const m = JSON.parse(sessionStorage.getItem(KEY)), d = Date.now() - m.t; return d >= 0 && d < FRESH && (!m.p || m.p === location.pathname) ? m : null; } catch (e) { return null; } };

  const WORD = { ko: '로딩중', en: 'Loading', ja: 'ロード中', 'zh-Hans': '加载中', 'zh-Hant': '載入中', es: 'Cargando', pt: 'Carregando', fr: 'Chargement', de: 'Wird geladen', it: 'Caricamento', ru: 'Загрузка', tr: 'Yükleniyor', id: 'Memuat', vi: 'Đang tải', th: 'กำลังโหลด' };
  const A = '<path d="M22 53H218Q236 53 236 37Q236 21 218 21C192 21 178 19 166 12C148 1 92 1 74 12C62 19 48 21 22 21Q4 21 4 37Q4 53 22 53Z" ', B = '<path d="M37 8A25 25 0 1 0 57 41A20.5 20.5 0 1 1 37 8Z" ', grad = (id, c) => '<linearGradient id="cv-' + id + '" x1="0" y1="0" x2=".25" y2="1">' + c.map((v, i) => '<stop offset="' + i / (c.length - 1) + '" stop-color="' + v + '"/>').join('') + '</linearGradient>';
  const SIGN = '<svg class="lb-pl" viewBox="0 0 240 56" preserveAspectRatio="none" aria-hidden="true"><defs>' + grad('night', ['#2a1a60', '#4b3596']) + grad('gold', ['#fff0a0', '#ffc93e', '#f0a01e']) + '</defs>' + A + 'fill="#c98e78" stroke="#c98e78" stroke-width="10" transform="translate(0 1.5)"/>' + A + 'fill="#ffe6cf" stroke="#ffe9d2" stroke-width="7"/>' + A + 'fill="url(#cv-night)"/><path d="M70 18.5C92 5 148 5 170 18.5" fill="none" stroke="#9a83e2" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>' +
    '<span class="cv-hat"><svg viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">' + B + 'fill="#c98e78" stroke="#c98e78" stroke-width="9.5"/>' + B + 'fill="#fff4e2" stroke="#fff4e2" stroke-width="7"/>' + B + 'fill="url(#cv-gold)"/><path d="M22 17Q13 27 17 42" fill="none" stroke="#fff6c8" stroke-width="3.4" opacity=".85"/></svg></span><b></b>';
  const say = (l) => { if (el) el.querySelector('.cv-sign b').textContent = WORD[l || document.documentElement.lang] || WORD.en; };

  function make() {
    const at = [[40, 120], [92, 70], [330, 96], [352, 180], [24, 250], [290, 54], [60, 560], [340, 590]], px = (v) => 'calc(' + v + '*var(--p))';
    el = document.createElement('div'); el.id = 'cover'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="cv-box">' + at.map((s, i) => '<i class="cv-dot" style="left:calc(50% + ' + (s[0] - 195) + '*var(--p));top:' + px(s[1]) + ';animation-delay:-' + (i * 0.4).toFixed(1) + 's"></i>').join('') +
      '<div class="cv-moon"><i style="left:16%;top:22%;width:15%;height:15%"></i><i style="left:70%;top:58%;width:19%;height:19%"></i><i style="left:30%;top:72%;width:11%;height:11%"></i></div>' +
      ('<div class="cv-cl"><i style="left:0;top:38%;width:46%;height:62%"></i><i style="left:24%;top:0;width:48%;height:100%"></i><i style="left:54%;top:30%;width:46%;height:70%"></i></div>').repeat(2) +
      '<div class="cv-mid"><div class="cv-swing"><div class="cv-bob"><i class="cv-rope"></i><img class="cv-pic" alt="" decoding="sync" src="' + (window.LOADING_PIC || '') + '"></div></div><div class="cv-sign">' + SIGN + '</div><div class="cv-wait"><i></i><i></i><i></i></div></div></div>';
    say(); $('app').prepend(el);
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
    if ((l && !l.hidden && l.querySelector('a[href=""]')) || (e && !e.hidden && document.documentElement.classList.contains('dev'))) { drop(); return; }
    if (window.PC && window.PC.started && !away) { began = began || Date.now(); if (Date.now() - began > 6000) done(); }
  }
  function drop() { if (!el || HOLD) return; turn++; away = false; keep(''); set(''); const L = later; later = []; for (const f of L) f(); }

  function boot() {
    const m = kept(); t0 = m ? m.t : Date.now();
    if (m) keep(JSON.stringify({ t: m.t, p: location.pathname }));      // 이 페이지가 받아 갔다. 열리는 도중에 뒤로 가면 저쪽 페이지가 이어받지 않는다
    make(); set('on'); pace();
  }
  function show(f, leave) {
    if (!el) make();
    const was = state, my = ++turn;
    away = !!leave;
    if (!was) { t0 = Date.now(); set('in'); pace(); } else if (was === 'out') set('on');
    pend = f;
    if (leave) keep(JSON.stringify({ t: t0 }));
    setTimeout(() => { if (my === turn) { set('on'); pend = null; f(); } }, Math.max(0, IN - (Date.now() - t0)));
  }
  function calm(f) {
    let last = 0, good = 0, did = false; const end = () => { if (!did) { did = true; f(); } };
    setTimeout(end, 1500);
    requestAnimationFrame(function beat(now) { good = last && now - last < 45 ? good + 1 : 0; last = now; if (good >= 3) end(); else if (!did) requestAnimationFrame(beat); });
  }
  function done(f) {
    if (f) after(f);
    if (!state || state === 'out' || away || pend || HOLD) return;
    const my = ++turn;
    calm(() => setTimeout(() => {
      if (my !== turn) return;
      set('out'); keep('');
      setTimeout(() => { if (my === turn) drop(); }, OUT);
    }, Math.max(0, LEAST - (Date.now() - t0))));
  }
  const on = () => !!state, full = () => !!state && state !== 'out';
  function after(f) { if (!on()) f(); else if (!later.includes(f)) later.push(f); }

  for (const k of ['click', 'keydown']) addEventListener(k, (e) => { if (on() && e.isTrusted && !(e.target.closest && e.target.closest('.ld-help'))) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener('pageshow', (e) => { if (!e.persisted || !el) return; const m = kept(); if (m) t0 = m.t; away = false; set('on'); pace(); });
  window.LOADING = { boot, show, say, done, drop, after, on, full, help(h) { if (el && h) el.appendChild(h); } };
})();

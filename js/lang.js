'use strict';
(function () {
  const P = window.PC, root = document.documentElement, HAN = /[가-힣]/;
  if (!P) return;
  const L = root.lang || 'ko', D = P.EN || {}, J = L === 'ko' || L === 'en' ? null : (L === 'ja' ? P.JA : P.TR) || {}, PR = L === 'ru' && window.Intl && Intl.PluralRules ? new Intl.PluralRules('ru') : null, miss = P.langMiss = new Set(), from = new Map();
  P.lang = L;
  const many = (n, a, b) => { const w = b.split('|'); if (w.length < 2) return +n === 1 ? a : b; const k = PR ? PR.select(+n) : +n === 1 ? 'one' : 'many'; return k === 'one' ? a : k === 'few' ? w[0] : w[1]; };
  P.setLang = (l) => { try { localStorage.setItem('pocketCrane.lang', l); } catch (e) { return false; } return true; };
  if (P.lang === 'ko') { P.TD = (o) => o; return; }
  if (J) {
    P.langKey = (s) => from.get(s) || s;
    P.fontReady = (s) => Promise.race([document.fonts ? document.fonts.load('40px ' + getComputedStyle(document.body).fontFamily, s).catch(() => {}) : 0, new Promise((r) => setTimeout(r, 2000))]);
  }
  const T = P.T = (s, v) => {
    let r = (J || D)[s];
    if (r === undefined) { r = J && D[s] || s; if (HAN.test(s)) miss.add(s); }
    if (v) r = r.replace(/\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g, (m, k, a, b) => !(k in v) ? m : a === undefined ? v[k] : many(v[k], a, b));
    if (J) { if (from.size > 400) from.clear(); from.set(r, s); }
    return r;
  };
  P.TD = (o) => {
    for (const k of Object.keys(o)) {
      const x = o[k];
      if (typeof x === 'string') { if (HAN.test(x)) o[k] = T(x); } else if (x && typeof x === 'object' && (Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype)) P.TD(x);
    }
    return o;
  };
  P.TD(P.TYPES); if (P.TRAITS) P.TD(P.TRAITS);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (!HAN.test(n.data) || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
    n.data = n.data.replace(n.data.trim(), () => T(n.data.trim()));
  }
  for (const a of ['aria-label', 'placeholder', 'title']) for (const e of document.querySelectorAll('[' + a + ']')) if (HAN.test(e.getAttribute(a))) e.setAttribute(a, T(e.getAttribute(a)));
  if (HAN.test(document.title)) document.title = T(document.title);
  root.classList.add('tr');
})();

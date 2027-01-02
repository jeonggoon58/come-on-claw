'use strict';
(function () {
  const W = window, D = document, tag = D.currentScript, root = D.documentElement, KEY = 'pcx.soft', QUIET = 5000, WAIT = 15000, SLOW = 20000;
  const add = EventTarget.prototype.addEventListener, cut = EventTarget.prototype.removeEventListener, later = W.setTimeout.bind(W), every = W.setInterval.bind(W), stop = W.clearTimeout.bind(W), draw = W.requestAnimationFrame.bind(W);
  const S = Storage.prototype, put = S.setItem, del = S.removeItem, AC = W.AudioContext || W.webkitAudioContext, ctx = {};
  const bad = () => { try { return +sessionStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  const can = !!(tag && W.WeakRef && W.DOMParser && W.AbortSignal && AbortSignal.abort);      // 사파리 15 부터
  const SOFT = W.SOFT = { go, songs: new Map(), tail: null, trips: 0, audio: (k) => ctx[k] = ctx[k] || new AC() };

  let ctl = can && new AbortController(), turn = 0, live = new Set(), eyes = new Set(), boards = [], ends = new Set(), due = null;
  const ours = () => { const l = (new Error().stack || '').split('\n').find((x) => /:\d/.test(x) && !x.includes('/soft_page.js')), s = D.currentScript; return !l || /\/js\/(?!app_)[\w.]+\.js/.test(l) || (!!s && !s.src && !/\.js\b/.test(l)); };
  if (can) {
    EventTarget.prototype.addEventListener = function (k, f, o) {
      const t = this || W;
      if (!f || k === 'message' || (t instanceof Node && t !== D && t !== root && !/^webglcontext/.test(k)) || !ours()) return add.call(t, k, f, o);      // 없어질 요소에 건 것은 요소와 함께 사라진다
      if (due && (k === 'load' || k === 'DOMContentLoaded') && (t === W || t === D)) { due.push([k, t, f]); return; }      // 이 창에서는 다시 오지 않는 일이라 다 읽은 뒤에 부른다
      if (k === 'pagehide') ends.add(f);
      add.call(t, k, f, Object.assign({ signal: ctl.signal }, typeof o === 'object' ? o : { capture: !!o }));
    };
    EventTarget.prototype.removeEventListener = function (k, f, o) { if (k === 'pagehide') ends.delete(f); return cut.call(this || W, k, f, o); };      // 꾸미기(deco.js)는 끝나면 떼어 낸다. 떠날 때 또 부르면 끝난 꾸미기가 지금 방을 다시 적는다
    W.setTimeout = (f, ms, ...a) => { if (typeof f !== 'function' || !ours()) return later(f, ms, ...a); const i = later(() => { live.delete(i); f(...a); }, ms); live.add(i); return i; };
    W.setInterval = (f, ms, ...a) => { const i = every(f, ms, ...a); if (ours()) live.add(i); return i; };
    W.clearTimeout = W.clearInterval = (i) => { live.delete(i); stop(i); };
    W.requestAnimationFrame = (f) => { const my = turn; return draw((t) => { if (my === turn) f(t); }); };
    for (const k of ['MutationObserver', 'ResizeObserver', 'IntersectionObserver']) { const O = W[k]; if (O) W[k] = class extends O { constructor(f, o) { super(f, o); if (ours()) eyes.add(this); } }; }
    const C = HTMLCanvasElement.prototype, get = C.getContext, seen = new WeakSet();
    C.getContext = function (k, ...a) { const r = get.call(this, k, ...a); if (r && !seen.has(this)) { seen.add(this); boards.push([new WeakRef(this), /webgl/.test(k) && new WeakRef(r)]); } return r; };
  }
  function clear() {
    const e = Object.assign(new Event('pagehide'), { persisted: false, soft: true });
    for (const f of ends) try { f.call(W, e); } catch (x) { /* 떠나는 화면의 일이다 */ }
    ctl.abort(); ctl = new AbortController(); turn++; ends.clear();
    for (const i of live) stop(i); live.clear();
    for (const o of eyes) o.disconnect(); eyes.clear();
    for (const [c, g] of boards) {      // 아이폰은 3D 화면의 수와 그림판의 크기를 세므로 치워질 때까지 기다리지 않는다
      const r = g && g.deref(), b = c.deref(), x = r && r.getExtension('WEBGL_lose_context');
      if (x) x.loseContext(); if (b) b.width = b.height = 0;
    }
    const T = W.PC && W.PC.THREE; if (T) new T.Sprite().geometry.dispose();
    boards = []; S.setItem = put; S.removeItem = del;
    for (const k of ['PC', 'LOADING', 'LOADING_PIC', 'OOPS']) delete W[k];
    root.classList.remove('norot');      // 스테이지에서 고른 '그래도 계속하기'. tr 은 남긴다(로딩 글이 깜빡이지 않게)
  }

  const local = (n) => /^css\//.test(n.getAttribute('href')), sheet = (n) => n.matches('link[rel=stylesheet]'), twin = (n) => [...D.head.querySelectorAll('link[rel=stylesheet]')].find((l) => l.getAttribute('href') === n.getAttribute('href'));
  let beat = 0;      // 마지막으로 무엇이 온 때
  const come = (n) => new Promise((ok, no) => { const end = (f) => () => { beat = performance.now(); n.onload = n.onerror = null; f(new Error(n.src || n.href)); }; n.onload = end(ok); n.onerror = end(no); });
  async function read(u) {
    for (const cache of ['default', 'force-cache']) try { const r = await fetch(u, { cache }); return r.ok ? r.text() : ''; } catch (e) { /* 끊겼으면 받아 둔 것을 쓴다. 보안 규칙이 fetch 를 막는 곳이면 둘 다 안 된다 */ }
    const f = D.createElement('iframe'); f.hidden = true; f.sandbox = 'allow-same-origin'; f.src = u;      // script 를 돌리지 않는 숨은 틀로 읽는다
    try { const p = come(f); D.body.append(f); await p; return f.contentDocument.documentElement.outerHTML; } finally { f.remove(); }
  }
  async function load(to, made) {
    const s = await read(to.origin + to.pathname);
    if (!s.includes('"' + tag.getAttribute('src') + '"')) throw new Error('page');
    const d = new DOMParser().parseFromString(s, 'text/html'), head = [], wait = [], keep = new Set();
    const me = d.querySelector('script[src="' + tag.getAttribute('src') + '"]');
    for (let n = me.nextElementSibling; n; n = n.nextElementSibling) head.push(n);
    let at = tag;
    for (const n of head) if (sheet(n) || n.tagName === 'STYLE') {
      let l = sheet(n) && twin(n);
      if (!l) { l = D.importNode(n, true); made.push(l); if (!sheet(n) || local(n)) l.media = 'not all'; if (sheet(n) && local(n)) wait.push(come(l)); at.after(l); }
      keep.add(l); at = l;
    }
    const files = [...d.querySelectorAll('script[src]')].filter((n) => me.compareDocumentPosition(n) & 4).map((n) => n.getAttribute('src')), tr = d.querySelector('link[data-tr="' + root.lang + '"]');
    for (const f of tr ? files.concat(tr.getAttribute('href')) : files) { const l = D.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = f; wait.push(come(l)); made.push(l); D.head.append(l); }
    await Promise.all(wait);
    return { d, head, keep };
  }

  function run(s, home) {
    const e = D.createElement('script');
    for (const a of s.attributes) e.setAttribute(a.name, a.value);
    e.async = false; e.textContent = s.textContent;
    const p = e.src ? come(e) : null;
    if (s.ownerDocument === D && s.isConnected) s.replaceWith(e); else home.append(e);
    return p;
  }
  async function play(list, home) {
    for (let i = 0; i < list.length; i++) {
      D.write = (h) => { const t = D.createElement('template'); t.innerHTML = h; list.splice(i + 1, 0, ...t.content.querySelectorAll('script')); };      // 다 읽은 창에서 진짜 write 를 부르면 화면이 통째로 지워진다
      await run(list[i], home);
    }
  }
  async function swap(to, { d, head, keep }, made) {
    const goal = to.href, back = () => { if (location.href !== goal) history.replaceState(history.state, '', goal); }, color = 'meta[name=theme-color]';
    const old = [...D.head.children].filter((n) => tag.compareDocumentPosition(n) & 4 && !keep.has(n) && !made.includes(n) && !(sheet(n) && !local(n)));
    due = []; clear();
    add.call(W, 'popstate', back);      // 읽는 동안 뒤로 밀어도 주소는 가는 곳이다
    try {
      if (D.querySelector(color)) D.querySelector(color).content = d.querySelector(color).content;
      for (const n of old) if (n.tagName !== 'STYLE' && !sheet(n)) n.remove();
      for (const n of head) if (!sheet(n) && !/^(STYLE|SCRIPT)$/.test(n.tagName)) D.head.append(D.importNode(n, true));
      await play(head.filter((n) => n.tagName === 'SCRIPT'), D.head);      // 여기까지는 옛 로딩 화면이 그대로 보인다
      const t0 = performance.now(), show = W.OOPS.show; W.OOPS.show = (...a) => { if (performance.now() - t0 < SLOW) { say('oops'); again(); } else show(...a); };
      for (const n of old) n.remove();
      for (const n of keep) if (n.sheet && n.media === 'not all') n.sheet.media.mediaText = '';      // media 를 고쳐 쓰면 사파리가 다시 받는다
      const b = D.importNode(d.body, true); D.body.className = b.className;
      for (const n of [...D.body.childNodes]) if (!(n.dataset && n.dataset.keep)) n.remove();
      D.body.append(...b.childNodes);
      await play([...D.body.querySelectorAll('script')], D.body);
      const L = due; due = null;
      for (const k of ['DOMContentLoaded', 'load']) for (const [n, t, f] of L) if (n === k) f.call(t, new Event(k));
    } finally { due = null; delete D.write; W.removeEventListener('popstate', back); }
  }
  let over = false;      // 파일 하나가 깨져도 오류는 잇달아 여러 번 난다. 한 번으로 센다
  function again() { if (over) return; over = true; try { sessionStorage.setItem(KEY, bad() + 1); } catch (e) { /* 적지 못해도 다시 여는 것은 진짜로 연다 */ } location.reload(); }

  const say = (e) => console.warn('화면을 진짜로 연다:', e && e.message || e);      // 왜 바꾸지 못했는지는 개발자 도구에만 남긴다
  let busy = false;
  async function go(url, hard) {
    if (busy) return;
    if (!can || bad() > 2) { hard(); return; }
    const to = new URL(url, location.href), made = [], t0 = beat = performance.now(); let eye = 0; busy = true;
    try {
      const page = await Promise.race([load(to, made), new Promise((ok, no) => { eye = every(() => { const t = performance.now(); if (t - beat > QUIET || t - t0 > WAIT) no(new Error('late')); }, 500); })]);
      history.replaceState(history.state, '', to.href);      // 여기부터는 다시 열어도 가려던 화면이다
      const t = later(() => { say('slow'); again(); }, SLOW);
      try { await swap(to, page, made); SOFT.trips++; } catch (e) { say(e); again(); return; } finally { stop(t); }
      for (const n of made) if (n.rel === 'preload') n.remove();
    } catch (e) { say(e); for (const n of made) n.remove(); hard(); } finally { stop(eye); busy = false; }
  }
  if (can) later(() => { fetch(/design/.test(location.pathname) ? 'index.html' : 'design.html').catch(() => {}); }, 5000);      // 처음 바꿀 때 기다리지 않게
})();

'use strict';
(function () {
  const P = window.PC; if (!P) return;
  const T = P.T, PRE = 'pocketCrane.', SKIP = ['web', 'appN', 'admin', 'key', 'swap'].map((k) => PRE + k), CAP = 1 << 20, FLAG = 'pocketCrane.moved';
  let LS; try { LS = window.localStorage; LS.getItem(PRE); } catch (e) { return; }      // 저장이 막힌 브라우저에는 줄도 없다
  const out = () => !!(P.cloud && P.cloud.state);
  const mine = (k) => /^pocketCrane\.\w{1,20}$/.test(k) && !SKIP.includes(k);
  function all() { const o = {}; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (mine(k)) o[k] = LS.getItem(k); } return o; }
  function pure(x) { const o = {}; for (const k in x) if (mine(k) && typeof x[k] === 'string') o[k] = x[k]; return o; }

  const sum = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36).padStart(7, '0'); };
  const b64 = (u) => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  async function pipe(u, t) {
    const r = new Blob([u]).stream().pipeThrough(t).getReader(), L = []; let n = 0;
    for (;;) { const x = await r.read(); if (x.done) break; n += x.value.length; if (n > CAP) throw new Error('big'); L.push(x.value); }
    const o = new Uint8Array(n); let at = 0; for (const x of L) { o.set(x, at); at += x.length; } return o;
  }
  async function make() {
    const slow = new Promise((r) => setTimeout(r, 8000, '')), [a, k] = await Promise.all([P.cloud && P.cloud.latest ? P.cloud.latest() : null, P.admin && P.admin.pass ? Promise.race([P.admin.pass(), slow]) : '']);
    const o = { v: 1, t: Date.now(), d: a ? pure(a) : all() }; if (k) o.k = k;
    let u = new TextEncoder().encode(JSON.stringify(o)), m = 'p';
    try { u = await pipe(u, new CompressionStream('deflate-raw')); m = 'z'; } catch (e) { /* 옛 아이폰은 줄이지 않고 그대로 */ }
    const s = b64(u); return { code: 'CLAW1' + m + sum(s) + s, d: o.d };
  }
  function find(text) {
    for (const p of String(text).slice(0, CAP).replace(/[\u200b\ufeff]+/g, '').split('CLAW1').slice(1)) {
      let b = ''; for (const w of p.split(/\s+/)) { b += w; const m = /^([zp])([0-9a-z]{7})([\w-]+)/.exec(b); if (m && sum(m[3]) === m[2]) return m; }
    }
    return null;
  }
  async function read(text) {
    try {
      const m = find(text); if (!m) return null;
      let u = un64(m[3]), t = null;
      if (m[1] === 'z') { try { t = new DecompressionStream('deflate-raw'); } catch (e) { return { old: 1 }; } u = await pipe(u, t); }
      const o = JSON.parse(new TextDecoder().decode(u)), d = pure(o.d);
      return d[PRE + 'me'] || d[PRE + 'round'] ? { d, k: typeof o.k === 'string' ? o.k : '' } : null;
    } catch (e) { return null; }
  }
  function put(d) {
    const S = Storage.prototype, set = S.setItem, del = S.removeItem, old = all();
    const lay = (o) => { for (const k in all()) if (!(k in o)) del.call(LS, k); for (const k in o) set.call(LS, k, o[k]); };
    try { lay(d); } catch (e) { try { for (const k in all()) del.call(LS, k); lay(old); } catch (x) { /* 있던 자리라 들어간다 */ } return false; }
    try { set.call(LS, PRE + 'swap', String(Date.now())); } catch (e) { /* 다른 탭이 모를 뿐이다 */ }      // 같이 열려 있던 탭은 다시 열린다(me.js)
    S.setItem = function (k, v) { if (this !== LS) set.call(this, k, v); };
    S.removeItem = function (k) { if (this !== LS) del.call(this, k); };
    try { sessionStorage.setItem(FLAG, '1'); } catch (e) { /* 마침 창이 안 뜰 뿐이다 */ }
    return true;
  }

  const line = (d) => {
    let o = null; try { o = JSON.parse(d[PRE + 'me']); } catch (e) { /* 이름 없이 */ } o = o && typeof o === 'object' ? o : {};
    const n = Math.max(0, Math.min(parseInt(d[PRE + 'round'], 10) || 0, P.ROUNDS.length)), name = typeof o.n === 'string' ? P.me.clean(o.n, 12) : '';
    return (name ? name + ' · ' : '') + 'Lv.' + P.me.levelOf(o) + (n ? ' · ' + T('{r} 클리어', { r: P.roundName(n - 1) }) : '');
  };
  const row = (t, d, cls) => P.skin.row({ cls: cls || '', t: T(t), s: line(d) }), some = (d) => !!line(d).replace('Lv.1', '');
  const head = '<h2>' + T('데이터 이전') + '</h2>', btns = (t, a) => '<div class="u-btns">' + P.skin.btn(T(t), a) + '</div>';
  const $ = (q) => document.querySelector('#pop ' + q);

  async function copy(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch (e) { /* 막힌 곳에서는 옛 방법으로 */ }
    const t = document.createElement('textarea'); t.value = s; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px;-webkit-user-select:text;user-select:text';
    document.body.append(t); t.select(); t.setSelectionRange(0, s.length);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* 아래에서 직접 복사하게 한다 */ } t.remove(); return ok;
  }
  function give(c) {
    c.box(head + '<div class="mv-r">' + row('지금 데이터', all(), 'tint') + '</div><div class="nk" hidden><input id="mvOut" readonly aria-label="' + T('이전 코드') + '"></div><p class="u-note fit1 mv-n">' + T('옮길 곳에서 이 코드를 붙여넣으세요') + '</p>' + btns('불러오는 중', 'id="mvGo" disabled'), 'mv', c.back);
    const b = $('#mvGo'), f = $('#mvOut'); let code = '';
    make().then((o) => { code = o.code; if (!b.isConnected) return; $('.mv-r').innerHTML = row('지금 데이터', o.d, 'tint'); b.firstChild.textContent = T('코드 복사'); b.disabled = false; }).catch(() => { if (!b.isConnected) return; b.firstChild.textContent = T('코드 복사'); $('.mv-n').textContent = T('저장 기록을 읽지 못했습니다'); });      // 누르자마자 복사되게 미리 만든다
    b.addEventListener('click', async () => {
      const ok = await copy(code); if (!b.isConnected) return;
      if (ok) { b.firstChild.textContent = T('복사 완료'); c.pop('win'); return; }
      b.firstChild.textContent = T('코드 복사'); f.parentNode.hidden = false; f.value = code; f.focus(); f.setSelectionRange(0, code.length); $('.mv-n').textContent = T('길게 눌러 복사');
    });
  }
  function take(c) {
    c.box(head + '<div class="nk"><input id="mvIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="' + T('이전 코드') + '" placeholder="' + T('이전 코드') + '"></div><p class="u-note fit1 nk-e"></p>' + btns('붙여넣기', 'id="mvGo"'), 'name', c.back);
    const f = $('#mvIn'), say = (t) => { $('.nk-e').textContent = T(t); }; let turn = 0;
    const check = async (s) => {
      const me = ++turn, o = await read(s); if (me !== turn || !f.isConnected) return;
      if (!o) { say('코드가 올바르지 않습니다'); c.pop('no'); return; }
      if (o.old) { say('이 기기에서 쓸 수 없는 코드입니다'); c.pop('no'); return; }
      if (o.k && P.admin && P.admin.unlock) await P.admin.unlock(o.k);
      if (f.isConnected) { f.blur(); ask(c, o); }
    };
    f.addEventListener('input', () => { if (f.value.length > 12) check(f.value); else { turn++; say(''); } });
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(f.value); });
    $('#mvGo').addEventListener('click', async () => {
      let s = null; try { s = await navigator.clipboard.readText(); } catch (e) { /* 허락하지 않았거나 못 읽는 브라우저 */ }
      if (!f.isConnected) return;
      if (s === null) { f.focus(); say('칸을 길게 눌러 붙여넣으세요'); return; }
      check(s);
    });
  }
  function ask(c, o) {
    const now = all(), had = some(now);
    c.box(head + '<div class="u-list">' + row('가져올 데이터', o.d, 'tint') + (had ? row('지금 데이터', now) : '') + '</div>' + (had ? '<p class="u-note fit1 nk-e">' + T('지금 데이터는 사라집니다') + '</p>' : '<p class="u-note fit1 nk-e"></p>') + btns('가져오기', 'id="mvGo"'), 'mv', () => take(c));
    const b = $('#mvGo');
    b.addEventListener('click', () => {
      if (b.disabled) return; b.disabled = true;
      if (!put(o.d)) { $('.nk-e').textContent = T('저장하지 못했습니다'); c.pop('no'); b.disabled = false; return; }
      c.pop('win'); c.leave();
    });
  }

  P.move = {
    make, read, put, open: (c) => (out() ? give : take)(c),
    fresh: () => !out() && !P.autoTest && !P.me.name && !P.me.cleared(),
    done: () => { try { const y = sessionStorage.getItem(FLAG); sessionStorage.removeItem(FLAG); return !!y; } catch (e) { return false; } },
    card: () => row('지금 데이터', all(), 'tint'),
  };
})();

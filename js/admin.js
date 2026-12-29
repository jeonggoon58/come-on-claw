'use strict';
(function () {
  const P = window.PC, KEY = 'pocketCrane.admin', PASS = 'pocketCrane.key', OWNER = '5d10d7cda9643f3753f92a54c6ebf01137f23e7162609b7a13053ba69e4edceb', subs = [];
  if (!P) return;
  const D = { on: 0, at: -1 };
  let can = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.ts\.net$|\.local$/.test(location.hostname) && !window.claude;
  if (!P.autoTest) try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { D.on = o.on ? 1 : 0; if (Number.isInteger(o.at) && o.at >= 0 && o.at < 200) D.at = o.at; } } catch (e) { /* 꺼짐 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 이 화면에서만 */ } }, tell = () => { for (const f of subs) try { f(); } catch (e) { /* 화면 갱신일 뿐이다 */ } };
  const hex = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, '0')).join('');
  const fits = async (k) => { try { return typeof k === 'string' && k.length === 64 && await hex(k) === OWNER; } catch (e) { return false; } };
  let pass = '';
  const A = P.admin = {
    get can() { return can || !!D.on; }, get on() { return !!D.on; }, get at() { return D.on ? D.at : -1; },
    set(v) { D.on = v && can ? 1 : 0; save(); tell(); },
    see(i) { if (D.on && D.at !== i) { D.at = i; save(); } },
    sub(f) { subs.push(f); },
    ready: Promise.resolve(can),
    async pass() { await A.ready; return pass; },
    async unlock(k) { if (!await fits(k)) return false; try { localStorage.setItem(PASS, k); } catch (e) { /* 이 화면에서만 */ } can = true; tell(); return true; },
  };
  if (can || P.autoTest) return;
  if (!P.cloud || !P.cloud.state) {
    A.ready = (async () => { let k = null; try { k = localStorage.getItem(PASS); } catch (e) { /* 없음 */ } can = !!k && await fits(k) || can; if (!can && D.on) { D.on = 0; save(); } tell(); return can; })();
    return;
  }
  A.ready = (async () => {
    for (let i = 0; i < 20 && !(window.claude && claude.use); i++) await new Promise((r) => setTimeout(r, 150));
    const u = window.claude && claude.use && await claude.use('user');
    can = !!(u && await u.isOwner());
    if (can) try { const k = await hex('come-on-claw admin ' + await u.id()); if (await fits(k)) pass = k; } catch (e) { /* 코드에 열쇠가 안 들어갈 뿐이다 */ }
    if (u && !can && D.on) { D.on = 0; save(); }      // 주인이 아닌 것이 분명할 때만 끈다. 잠깐 못 물어본 것(null)으로 하던 판이 바뀌지 않게
    tell(); return can;
  })().catch(() => false);
})();

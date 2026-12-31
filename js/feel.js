'use strict';
(function () {
  const P = window.PC, FK = 'pocketCrane.feel', BK = 'pocketCrane.bell';
  if (!P) return;
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 이번 실행 동안만 */ } };

  const KIND = { press: [8, 1], bump: [8, 1], top: [12, 1], slip: [15, 2], grip: [15, 2], great: [18, 2], hug: [16, 3], perfect: [[18, 30, 28], 3], win: [40, 4] };
  let mute = get(FK) === '0', at = -1e9, lv = 0;
  const feel = P.feel = (k) => {
    if (mute || document.hidden) return;
    const o = KIND[k] || [k, Array.isArray(k) || k > 30 ? 3 : k > 15 ? 2 : 1], t = performance.now();
    if (t - at < 70 && o[1] <= lv) return;
    at = t; lv = o[1];
    try { if (window.feelBox) window.feelBox.hit(o[1]); else if (navigator.vibrate) navigator.vibrate(o[0]); } catch (e) { /* 진동이 없어도 게임은 한다 */ }
  };
  feel.can = !!window.feelBox || (!!navigator.vibrate && window.matchMedia('(pointer: coarse)').matches);
  Object.defineProperty(feel, 'on', { get: () => !mute });
  feel.set = (v) => { mute = !v; put(FK, v ? '1' : '0'); at = -1e9; feel('hug'); };

  const box = window.bellBox, T = (s, o) => P.T(s, o);
  const SAY = ['{name}: 언제 와요?', '{name}: 나랑 놀아 줘요!', '{name}: 얼른 뽑으러 와요!'];
  function when() {
    const t = P.coins ? P.coins.fullAt() : 0;
    if (!t) return 0;
    const d = new Date(t), h = d.getHours();
    if (h >= 21) d.setDate(d.getDate() + 1);
    if (h >= 21 || h < 8) d.setHours(8, 0, 0, 0);
    return d.getTime();
  }
  function leave() {
    const t = bell.on ? when() : 0;
    if (t < Date.now() + 1000) { box.clear(); return; }
    const who = P.me && P.me.face && P.lookName(P.me.face) || P.TYPES.find((t) => t.id === 'chick').name;
    box.book(t, T('코인 {n}개 가득!', { n: P.coins.MAX }), T(SAY[Math.floor(Math.random() * SAY.length)], { name: who }));
  }
  const bell = P.bell = {
    can: !!box, when,
    get on() { return !!box && get(BK) === '1' && box.state === 'granted'; },
    set(v) {
      if (!box) return Promise.resolve(false);
      if (!v) { put(BK, '0'); box.clear(); return Promise.resolve(false); }
      put(BK, '1');      // 막혀 있어도 적어 둔다. 아이폰 설정에서 허용하고 돌아오면 바로 켜진다
      return box.ask().then(() => bell.on);
    },
    row: (attr, big) => P.skin.row(Object.assign(big ? { pic: P.skin.ic('bell'), dot: '#f0912b' } : {}, { t: T(big ? '가득 차면 알림' : '코인 알림'), s: box.state === 'denied' ? T('아이폰 설정에서 알림 허용') : '', end: P.skin.sw(bell.on, attr, T('코인 알림')) })),
    press(b, attr) {
      const r = b.closest('.u-row'), big = !!r.querySelector('.u-pic');
      b.disabled = true;
      return bell.set(!bell.on).then((on) => { if (r.isConnected) r.outerHTML = bell.row(attr, big); return on; });
    },
  };
  if (!box) return;
  box.clear();
  document.addEventListener('visibilitychange', () => { try { if (document.hidden) leave(); else box.clear(); } catch (e) { /* 알림이 없어도 게임은 한다 */ } });
})();

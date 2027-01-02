'use strict';
(function () {
  const P = window.PC, GUARD = 5, UNDER = 'pocketCrane.under';
  if (!P) return;
  const num = (k) => (history.state && history.state[k]) || 0, depth = () => num('pcBack'), under = () => num('pcUnder');
  const tell = (n) => { try { sessionStorage.setItem(UNDER, n); } catch (e) { /* 타이틀에서 한 번 더 누를 뿐이다 */ } };      // 새로 열 페이지에
  try { const n = +sessionStorage.getItem(UNDER); sessionStorage.removeItem(UNDER); if (n && !history.state) history.replaceState({ pcBack: 0, pcUnder: n }, ''); } catch (e) { /* 모르면 없는 것으로 친다 */ }
  let at = depth(), here = location.href, then = null;
  P.setUrl = (q) => { try { history.replaceState(history.state, '', q); here = location.href; } catch (e) { /* 새로 고치면 전 화면부터 */ } };
  function bare(f) {
    const n = depth();
    if (!n) { f(); return; }
    let did = false;
    const go = () => { if (!did) { did = true; then = null; f(); } };
    then = go; history.go(-n); setTimeout(go, 700);
  }
  P.onBack = function (step) {
    addEventListener('pointerdown', () => {
      here = location.href;
      try { const u = under(); while (at < GUARD) { history.pushState({ pcBack: at + 1, pcUnder: u }, ''); at++; } } catch (e) { /* 기록을 못 쓰는 환경 */ }
    }, true);
    addEventListener('popstate', () => {
      const was = at; at = depth();
      if (then) { then(); return; }
      if (location.href !== here) P.setUrl(here);          // 칸마다 적힌 주소가 달라도 지금 화면의 주소를 쓴다(새로 고쳐도 같은 화면)
      if (at < was && step() === false) bare(() => history.go(-1 - under()));
    });
  };
  const go = (url, hard) => { if (window.SOFT) window.SOFT.go(url, hard); else hard(); };
  const anew = (url) => bare(() => { tell(under()); location.replace(url); });
  P.hop = P.backTo = (url) => go(url, () => anew(url));
  P.leave = (url) => go(url, () => { if (under()) anew(url); else { tell(depth() + 1); location.href = url; } });
})();

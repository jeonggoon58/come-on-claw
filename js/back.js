'use strict';
(function () {
  const P = window.PC, GUARD = 5, FROM = 'pocketCrane.fromLobby';
  if (!P) return;
  const depth = () => (history.state && history.state.pcBack) || 0;
  let at = depth(), here = location.href, then = null;
  P.setUrl = (q) => { try { history.replaceState(history.state, '', q); here = location.href; } catch (e) { /* 새로 고치면 전 화면부터 */ } };
  function bare(f) {
    const n = depth();
    if (!n) { f(); return; }
    let did = false;
    const go = () => { if (!did) { did = true; then = null; f(); } };
    then = go; history.go(-n); setTimeout(go, 700);
  }
  const mark1 = (v) => { try { if (v) sessionStorage.setItem(FROM, '1'); else sessionStorage.removeItem(FROM); } catch (e) { /* 없어도 된다 */ } };
  P.onBack = function (step) {
    addEventListener('pointerdown', () => {
      here = location.href;
      try { while (at < GUARD) { history.pushState({ pcBack: at + 1 }, ''); at++; } } catch (e) { /* 기록을 못 쓰는 환경 */ }
    }, true);
    addEventListener('popstate', () => {
      const was = at; at = depth();
      if (then) { then(); return; }
      if (location.href !== here) P.setUrl(here);          // 칸마다 적힌 주소가 달라도 지금 화면의 주소를 쓴다(새로 고쳐도 같은 화면)
      if (at < was && step() === false) bare(() => history.back());
    });
  };
  P.leaving = () => mark1(true);
  P.hop = (url) => bare(() => location.replace(url));
  P.backTo = function (url, mark) {
    const nav = window.navigation, L = nav && nav.entries ? nav.entries() : null, cur = L && nav.currentEntry ? nav.currentEntry.index : -1;
    let from = false; try { from = sessionStorage.getItem(FROM) === '1'; } catch (e) { /* 모르면 새로 연다 */ }
    mark1(false);
    if (L) {
      let i = cur - 1;
      while (i >= 0 && !(L[i].url || '').includes(mark)) i--;
      if (i >= 0) { history.go(i - cur); return; }
    } else if (from) { history.go(-depth() - 1); return; }      // 기록을 읽을 수 없는 브라우저: 로비에서 왔으면 바로 앞이 로비다
    P.hop(url);
  };
})();

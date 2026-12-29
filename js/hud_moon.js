'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function') return;

  const FAIL = P.lang === 'en' ? /divider|Missed|Too weak|Weak near|Off-center|[Ss]lipped|Lost it|Only one side|Couldn't save/ : /걸렸다|약했다|힘이 약함|벗어났다|빗나갔다|미끄러졌다|놓쳤다|저장하지 못했/;

  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = P.T('알림 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }

  const baseInit = P.initUI;
  P.initUI = function (G) {
    const r = baseInit(G);
    if (r !== false) { try { setup(G); } catch (e) { warn(e); } }
    return r;
  };

  function setup(G) {
    const el = G.toastEl || document.getElementById('toast');
    const base = G.toast;
    if (!el || typeof base !== 'function') return;
    let broken = false;
    G.toast = function (text) {
      base(text);
      if (broken) return;
      try { el.classList.toggle('warn', FAIL.test(P.langKey ? P.langKey(String(text)) : String(text))); } catch (e) {
        broken = true;
        el.classList.remove('warn');
        warn(e);
      }
    };
  }
})();

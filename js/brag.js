'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.skin) return;
  const T = P.T, SK = P.skin; let el = null, shot = null, turn = 0;
  const late = {}, load = (f) => late[f] = late[f] || new Promise((ok, no) => { const l = document.querySelector('link[data-late][href*="' + f + '"]'), s = document.createElement('script'); if (!l) { no(new Error(f)); return; } s.src = l.getAttribute('href'); s.onload = ok; s.onerror = (e) => { if (e.stopPropagation) e.stopPropagation(); late[f] = null; s.remove(); no(new Error(f)); }; document.head.appendChild(s); });
  function shut() { if (!el) return false; turn++; el.remove(); el = shot = null; return true; }
  async function open(o, words) {
    shut(); const my = ++turn;
    try {
      await Promise.all([P.dollPhoto || load('js/photo.js'), P.logo || load('js/logo.js')]);
      if (document.fonts) await Promise.race([document.fonts.load('40px ' + getComputedStyle(document.body).fontFamily, words || ''), new Promise((r) => setTimeout(r, 2000))]).catch(() => {});      // 글꼴은 쓰는 글자의 조각만 온다. 그림에 적기 전에 받아 둔다
      if (my !== turn) return false;
      const c = P.dollPhoto(o);
      el = document.createElement('div'); el.id = 'brag'; el.className = 'om-ov';
      el.innerHTML = '<div class="om-box u pho"><button type="button" class="sk-round x" data-b="x" aria-label="' + T('닫기') + '">' + SK.ic('x') + '</button><h2 class="fit1">' + T('자랑하기') + '</h2><img class="ph" alt="" src="' + c.toDataURL('image/jpeg', 0.9) + '"><p class="u-note fit1">' + T('길게 눌러 저장') + '</p><div class="u-btns">' + SK.btn(T('공유'), 'data-b="share" hidden') + '</div></div>';
      el.querySelector('img').alt = o.name;
      el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-b=x]')) shut(); else if (e.target.closest('[data-b=share]')) share(); });
      document.getElementById('app').appendChild(el);
      c.toBlob((b) => { if (!b || my !== turn || !el) return; try { shot = new File([b], 'come-on-claw.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [shot] })) el.querySelector('[data-b=share]').hidden = false; } catch (e) { shot = null; } }, 'image/jpeg', 0.92);
      return true;
    } catch (e) { if (window.OOPS) OOPS.note('brag: ' + ((e && e.message) || e)); return false; }
  }
  function share() { if (shot) navigator.share({ files: [shot] }).catch((e) => { if (e && e.name !== 'AbortError' && el) el.querySelector('[data-b=share]').hidden = true; }); }      // 공유를 막아 둔 곳에서는 단추를 감추고, 길게 누르기로 저장한다
  P.brag = { open, shut };
})();

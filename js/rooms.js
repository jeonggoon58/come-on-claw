'use strict';
(function () {
  const P = window.PC, base = P && P.roomReady;
  if (!base || !P.deco) return;
  P.roomScale = 0.84;
  const ar = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
  P.roomReady = (R) => {
    P.deco.wire(R); P.roomR = R;
    base(R);
    const room = document.getElementById('myroom'), el = document.createElement('div');
    if (!room) return;
    el.id = 'rooms';
    el.innerHTML = '<button data-r="-1" aria-label="' + P.T('이전 방') + '">' + ar('M15 4.5 7.5 12l7.500 7.500') + '</button><div><b></b><span>' + P.deco.rooms.map(() => '<i></i>').join('') + '</span></div><button data-r="1" aria-label="' + P.T('다음 방') + '">' + ar('M9 4.500 16.500 12 9 19.500') + '</button>';
    room.appendChild(el);
    const turn = P.roomTurn = (i) => { P.deco.go(i); R.refit(); R.cam.to = R.cam.x = R.cam.v = 0; R.build(); draw(); };
    const draw = () => { el.querySelector('b').textContent = P.deco.rooms[P.deco.at].name; const n = P.deco.opened(); el.querySelectorAll('i').forEach((i, k) => { i.classList.toggle('on', k === P.deco.at); i.classList.toggle('lock', k >= n); }); };
    let busy = false, tell = 0;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b || busy) return;
      const n = P.deco.opened(), to = P.deco.at + +b.dataset.r;
      if (to < 0 || to >= n) {      // 잠긴 방
        if (to >= n && n < P.deco.rooms.length) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); el.querySelector('b').textContent = P.T('{r} 클리어 시 해금', { r: n + '-20' }); clearTimeout(tell); tell = setTimeout(draw, 2200); if (P.roomPop) P.roomPop(0.6); return; }
        if (n < 2) return;
      }
      busy = true; const dc = document.getElementById('btnDeco'); if (dc) dc.disabled = true; if (P.roomPop) P.roomPop(1.2);      // 넘기는 사이에 꾸미기를 누르면 두 방이 섞인다
      const cv = R.canvas; cv.classList.add('turn');      // 살짝 어두워진 사이에 방을 바꾼다
      setTimeout(() => { turn(to); requestAnimationFrame(() => requestAnimationFrame(() => { cv.classList.remove('turn'); busy = false; if (dc) dc.disabled = false; })); }, 170);
    });
    new MutationObserver(draw).observe(room, { attributes: true, attributeFilter: ['class'] });      // 꾸미기에서 방을 바꾸고 돌아온 때
    draw();
  };
})();

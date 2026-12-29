'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.addRoom) return;
  P.addRoom({
    n: 0, name: '달빛 방', wall: 'w_base0', floor: 'f_wood',
    size: { RX: 23, ZF: 31, H: 40, W: 22.5, HV: 27, cy: 10.5 },
    start: [['window', -2, 15.5, 0, 0], ['bed', -12.6, 0, -15, 0], ['drawer', 13.6, 0, -16.6, 0]],
  });
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const T = P.T, KEY = 'pocketCrane.season';
  Object.assign(P.EN = P.EN || {}, {
    '봄': 'Spring', '여름': 'Summer', '가을': 'Autumn', '겨울': 'Winter', '{s} 선물': '{s} Gift',
  });
  const LIST = [['spring', '봄', 3], ['summer', '여름', 6], ['autumn', '가을', 9], ['winter', '겨울', 12]].map((s) => ({ id: s[0], name: T(s[1]), from: s[2] }));
  const ask = (/[?&]season=(\w+)/.exec(location.search) || [])[1], now = new Date(), m = now.getMonth() + 1;
  const cur = LIST.find((s) => s.id === ask) || LIST[m >= 3 && m < 6 ? 0 : m >= 6 && m < 9 ? 1 : m >= 9 && m < 12 ? 2 : 3];
  const year = now.getFullYear() - (cur.id === 'winter' && m < 3 ? 1 : 0), end = new Date(year, cur.from + 2, 0);
  let D = { v: 1, g: [] };
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.g)) D.g = o.g.filter((x) => typeof x === 'string').slice(-40); } catch (e) { /* 처음 */ }
  const tag = cur.id + '-' + year;
  const f1 = (n) => Math.round(n * 10) / 10;
  const uri = (w, h, body, none) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"' + (none ? ' preserveAspectRatio="none"' : '') + '><defs>' + DEFS + '</defs>' + body + '</svg>') + '")';
  const COL = { pine: ['#63b98c', '#2c7a62'], mint: ['#a6e8c4', '#4fb391'], red: ['#ff8aa0', '#e23a68'], gold: ['#ffe58a', '#f5ac2e'], sky: ['#aee6ff', '#4aa9e8'], lilac: ['#e3c6ff', '#a677e6'], pink: ['#ffd9e8', '#ff8fbb'], rose: ['#ffb3d0', '#f0619a'], snow: ['#ffffff', '#b9d0fa'], orange: ['#ffc46e', '#ee7a2c'], rust: ['#ff9a6a', '#d24a35'], brown: ['#c99368', '#87533a'], cream: ['#fffaf0', '#f6dcb4'], leaf: ['#c6ec9a', '#6fb758'], sea: ['#9ff0e4', '#31b3b4'], shell: ['#ffe6da', '#f7a58f'] };
  const DEFS = Object.keys(COL).map((k) => '<linearGradient id="' + k + '" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="' + COL[k][0] + '"/><stop offset="1" stop-color="' + COL[k][1] + '"/></linearGradient>').join('');
  const at = (x, y, a, k, body) => '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(a || 0) + ') scale(' + (k || 1) + ')">' + body + '</g>';
  const path = (d, fill, more) => '<path d="' + d + '" fill="' + (fill[0] === '#' || fill === 'none' ? fill : 'url(#' + fill + ')') + '"' + (more || '') + '/>';
  const line = (d, c, w, more) => path(d, 'none', ' stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (more || ''));
  const dot = (x, y, r, fill, more) => '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r + '" fill="' + (fill[0] === '#' ? fill : 'url(#' + fill + ')') + '"' + (more || '') + '/>';
  const shine = (x, y, rx, ry, o) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity="' + (o || .65) + '" transform="rotate(-32 ' + x + ' ' + y + ')"/>';
  const stitch = (d, c) => line(d, c || '#fff', .8, ' stroke-dasharray="1.6 2" opacity=".85"');
  const flake = (c) => { let o = ''; for (let i = 0; i < 6; i++) o += at(0, 0, i * 60, 1, line('M0 0V-8M0 -5L-2.4 -7.4M0 -5L2.4 -7.4', c || '#fff', 1.5) + dot(0, -8.4, 1.1, c || '#fff')); return o + dot(0, 0, 2.2, c || '#fff'); };
  const bulb = (c) => '<circle cy="1" r="11" fill="#ffe9a8" opacity=".3"/>' + path('M-2.6 -9h5.2v4h-5.2z', 'gold', ' stroke="#a86a1c" stroke-width=".5"') + dot(0, 1, 6.6, c, ' stroke="#fff" stroke-opacity=".55" stroke-width=".9"') + shine(-2.3, -1.6, 2.4, 1.5, .85);
  const tuft = (c) => path('M0 0C4 -3 11 -3 14 0C11 3 4 3 0 0Z', c) + line('M1.5 0H11', '#d8ffe6', .6, ' opacity=".45"');
  const leaf = (c) => path('M0 0C3 -6 11 -7 15 0C11 7 3 6 0 0Z', c, ' stroke="#3f7f45" stroke-opacity=".35" stroke-width=".6"') + line('M1.5 0Q7 -1 12 0', '#fff', .7, ' opacity=".6"');
  const PETAL = 'M0 0C-3 -2 -7 -7 -4.6 -10C-3 -11.6 -1.2 -10.6 0 -9C1.2 -10.6 3 -11.6 4.6 -10C7 -7 3 -2 0 0Z';
  const blossom = (c) => { let o = ''; for (let i = 0; i < 5; i++) o += at(0, 0, i * 72, 1, path(PETAL, c || 'pink', ' stroke="#e46a9a" stroke-opacity=".5" stroke-width=".6"') + line('M0 -2.5V-6.5', '#f5729f', .7, ' opacity=".55"')); return o + dot(0, 0, 2.6, 'gold') + dot(-.7, -.8, .9, '#fff'); };
  const bud = () => path('M0 6C-6 3 -5 -5 0 -5C5 -5 6 3 0 6Z', 'rose') + path('M-4 3Q0 9 4 3Q0 5 -4 3Z', 'leaf') + shine(-1.8, -1.6, 1.6, 1);
  const shell = (c) => path('M0 8L-4 7C-9 3 -10 -2 -8 -5Q-6 -8 -4 -6Q-3 -10 0 -9Q3 -10 4 -6Q6 -8 8 -5C10 -2 9 3 4 7Z', c || 'shell', ' stroke="#d9786a" stroke-width=".8" stroke-linejoin="round"') + line('M0 6V-7M-1.4 6L-5.5 -4M1.4 6L5.5 -4', '#fff', 1, ' opacity=".7"') + path('M-4.5 6.5h9l-1.5 3h-6z', c || 'shell', ' stroke="#d9786a" stroke-width=".6"');
  const melon = () => path('M-11 -3H11C10 5 6 9 0 9C-6 9 -10 5 -11 -3Z', 'mint') + path('M-9 -3H9C8 3.5 5 6.6 0 6.6C-5 6.6 -8 3.5 -9 -3Z', 'cream') + path('M-7.6 -3H7.6C7 2 4.4 5 0 5C-4.4 5 -7 2 -7.6 -3Z', 'red') + [[-3.6, -.4], [0, 1.8], [3.6, -.4]].map((p) => '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx=".9" ry="1.3" fill="#4a1f3a"/>').join('');
  const flag = (c) => path('M-10 0H10C8 7 4 13 0 17C-4 13 -8 7 -10 0Z', c, ' stroke="#3a1a60" stroke-opacity=".18" stroke-width=".8"') + stitch('M-7 2.6H7C5.6 7 3 10.8 0 13.6C-3 10.8 -5.6 7 -7 2.6Z') + shine(-4, 4, 2.6, 1.4, .45);
  const MAPLE = 'M0 -11L2.6 -6L6 -7.6L5.4 -2.6L10.4 -3.4L8.4 .6L10.6 2.4L5 5L6 8L1 7L0 7.4L-1 7L-6 8L-5 5L-10.6 2.4L-8.4 .6L-10.4 -3.4L-5.4 -2.6L-6 -7.6L-2.6 -6Z';
  const maple = (c) => line('M0 6Q.5 10 3 12', '#8a4a2c', 1.4) + path(MAPLE, c, ' stroke="#a93d24" stroke-opacity=".45" stroke-width=".9" stroke-linejoin="round"') + line('M0 6V-6M0 3L6 -1.5M0 3L-6 -1.5', '#fff1c4', .8, ' opacity=".75"');
  const acorn = () => path('M-5.4 -1C-5.4 6 -2 9 0 10C2 9 5.4 6 5.4 -1Z', 'orange', ' stroke="#9b5a24" stroke-width=".6"') + shine(-2.4, 2.6, 1.2, 2.6, .5) + path('M-7 -1C-7 -8 7 -8 7 -1Q0 1.4 -7 -1Z', 'brown') + stitch('M-5 -2.6Q0 -.8 5 -2.6', '#ffdcae') + line('M0 -6Q0 -9 2 -10', '#7a4a2e', 1.5);
  const lantern = () => '<circle r="15" fill="#ffc15a" opacity=".22"/>' + path('M0 -8C6 -8 10 -4.4 10 0C10 4.4 6 8 0 8C-6 8 -10 4.4 -10 0C-10 -4.4 -6 -8 0 -8Z', 'gold', ' stroke="#d9702a" stroke-width=".8"') + line('M0 -8C-4.4 -4 -4.4 4 0 8M0 -8C4.4 -4 4.4 4 0 8', '#e8862c', .8, ' opacity=".8"') + path('M-4.4 -10.4h8.8v3h-8.8zM-4.4 7.4h8.8v3h-8.8z', 'brown') + line('M0 10.4v4', '#e23a68', 1.8) + shine(-4.6, -2.6, 2.4, 1.6, .8);

  function garland(id, h, k, y0, sag) {
    let cord = '', back = '', front = '';
    const N = 5, x0 = -6, w = 402 / N, pt = (i, t) => [x0 + w * (i + t), y0 + 4 * sag * t * (1 - t)], slope = (t) => Math.atan2(4 * sag * (1 - 2 * t), w) * 57.3;
    for (let i = 0; i < N; i++) {
      const a = pt(i, 0), b = pt(i, 1);
      cord += 'M' + f1(a[0]) + ' ' + a[1] + 'Q' + f1(a[0] + w / 2) + ' ' + (y0 + 2 * sag) + ' ' + f1(b[0]) + ' ' + b[1];
      if (id === 'winter') {
        for (let j = 0; j < 15; j++) { const t = (j + .5) / 15, p = pt(i, t), d = slope(t); back += at(p[0], p[1], d + 150, k * 1.22, tuft('pine')) + at(p[0], p[1], d + 30, k * 1.22, tuft('pine')); front += at(p[0] - 3, p[1], d + (j % 2 ? 52 : -46), k * .8, tuft('mint')); }
        [[.2, 'red'], [.5, 'gold'], [.8, i % 2 ? 'lilac' : 'sky']].forEach((o, n) => { const p = pt(i, o[0]); front += at(p[0], p[1] + (n === 1 ? 9 : 7.5) * k, (n - 1) * -10, k * (n === 1 ? .98 : .85), bulb(n === 1 && i % 2 ? 'rose' : o[1])); });
        for (const t of [.355, .655]) { const p = pt(i, t); front += at(p[0], p[1] + (t < .5 ? 3 : 8) * k, t * 40, k * .56, flake()); }
      } else if (id === 'spring') {
        for (let j = 0; j < 8; j++) { const t = (j + .4) / 8, p = pt(i, t); back += at(p[0], p[1], slope(t) + (j % 2 ? 42 : 140), k * .82, leaf(j % 3 ? 'leaf' : 'mint')); }
        [[.06, 1.05, 'pink', 1], [.3, .7, 'snow', 3], [.5, .94, 'rose', 5], [.76, .76, 'pink', 2]].forEach((o, n) => { const p = pt(i, o[0]); front += at(p[0], p[1] + (n % 2 ? 2 : 4) * k, o[3] * 17, k * o[1], blossom(o[2])); });
        for (const t of [.19, .64, .9]) { const p = pt(i, t); front += line('M' + f1(p[0]) + ' ' + f1(p[1]) + 'q1 4 0 7', '#8d6a4a', 1) + at(p[0], p[1] + 10 * k, t * 30 - 14, k * .7, bud()); }
      } else if (id === 'summer') {
        const C = ['rose', 'cream', 'sea', 'gold'];
        [.14, .32, .68, .86].forEach((t, n) => { const p = pt(i, t); front += at(p[0], p[1] - .5, slope(t) * .8, k * .83, flag(C[(n + i * 2) % 4])); });
        const m = pt(i, .5); front += line('M' + f1(m[0]) + ' ' + f1(m[1]) + 'v4', '#fff0d0', 1) + at(m[0], m[1] + 10 * k, i % 2 ? 0 : -8, k, i % 2 ? shell() : melon());
        for (const t of [.02, .23, .41, .59, .77]) { const p = pt(i, t); front += dot(p[0], p[1], 2.1 * k, t < .5 ? 'sky' : 'pink', ' stroke="#fff" stroke-width=".6"'); }
      } else {
        [[.07, 'rust', -24], [.27, 'gold', 18], [.73, 'orange', -14], [.93, 'gold', 30]].forEach((o, n) => { const p = pt(i, o[0]); front += at(p[0], p[1] + 4.5 * k, o[2], k * (n % 3 ? .74 : .9), maple(o[1])); });
        const m = pt(i, .5); front += line('M' + f1(m[0]) + ' ' + f1(m[1]) + 'v4', '#e8c79a', 1) + at(m[0], m[1] + (i % 2 ? 10 : 12) * k, 0, k * (i % 2 ? .95 : .86), i % 2 ? acorn() : lantern());
        for (const t of [.17, .82]) { const p = pt(i, t); front += at(p[0], p[1] + 6 * k, t < .5 ? 16 : -16, k * .68, acorn()); }
      }
    }
    const rope = { winter: '#2c6e58', spring: '#96664a', summer: '#fff0d0', autumn: '#b98a5c' }[id];
    return uri(390, h, back + line(cord, rope, id === 'winter' ? 3 * k : 2) + (id === 'summer' || id === 'autumn' ? stitch(cord, '#7a4a5a') : '') + front);
  }

  function topper(id, W, r, pad, deep, k) {
    const edge = (x) => { const d = Math.min(x, W - x); return pad + (d < r ? r - Math.sqrt(r * r - (r - d) * (r - d)) : 0); };
    const H = pad + deep, wave = (x, a, b) => Math.abs(Math.sin(x / a + b));
    const curve = (a, b, off) => { const P2 = []; for (let x = a; x <= b + .1; x += 3) P2.push(f1(x) + ' ' + f1(edge(x) + off(x))); return P2; };
    let o = '';
    if (id === 'winter') {
      const a = 5, b = W - 5, taper = (x) => Math.min(1, Math.min(x - a, b - x) / 30 + .12);
      const side = (x) => Math.max(0, 1 - Math.min(x, W - x) / (W * .28));
      const up = curve(a, b, (x) => -taper(x) * (2.5 + 2.6 * wave(x, 17, .6) + 3 * side(x)) * k), dn = curve(a, b, (x) => taper(x) * (2.6 + 5.5 * Math.pow(wave(x, 23, 1.9), 7) + 1.6 * wave(x, 9, .2) + 3 * side(x)) * k).reverse();
      const d = 'M' + up.join('L') + 'L' + dn.join('L') + 'Z';
      o += path(d, '#6b5aa8', ' opacity=".2" transform="translate(0 2)"') + path(d, 'snow', ' stroke="#8fabe6" stroke-width="1" stroke-linejoin="round"') + line('M' + curve(a + 14, b - 14, (x) => -(.6 + 1.6 * wave(x, 17, .6)) * k).join('L'), '#fff', 1.6, ' stroke-dasharray="14 9"');
      for (const q of [[30, 11, 6], [46, 8, 4.6], [W - 50, 8, 4.4], [W - 33, 12, 6.2]]) { const y = edge(q[0]) - 2.5 * k; o += '<ellipse cx="' + f1(q[0]) + '" cy="' + f1(y) + '" rx="' + f1(q[1] * k) + '" ry="' + f1(q[2] * k) + '" fill="url(#snow)"/>' + line('M' + f1(q[0] - q[1] * k * .8) + ' ' + f1(y - q[2] * k * .35) + 'Q' + f1(q[0]) + ' ' + f1(y - q[2] * k * 1.45) + ' ' + f1(q[0] + q[1] * k * .8) + ' ' + f1(y - q[2] * k * .35), '#8fabe6', .8) + shine(f1(q[0] - q[1] * k * .35), f1(y - q[2] * k * .45), f1(q[1] * k * .3), 1.3, .95); }
      for (const x of [22, W * .2, W * .8, W - 24]) o += at(x, edge(x) - 1, x, .5 * k, flake('#9fc0ff'));
      for (const x of [34, W - 36]) o += at(x, edge(x) - 3 * k, -20, .72 * k, tuft('pine')) + at(x, edge(x) - 3 * k, 200, .72 * k, tuft('mint')) + dot(x, edge(x) - 4 * k, 2.6 * k, 'red') + dot(x + 3.6, edge(x) - 1.6 * k, 2.2 * k, 'red');
    } else if (id === 'spring') {
      const a = 9, b = W - 9;
      o += line('M' + curve(a, b, (x) => 2.2 * Math.sin(x / 13)).join('L'), '#5d9c52', 2.2) + line('M' + curve(a, b, (x) => -2.2 * Math.sin(x / 13)).join('L'), '#8cc76c', 1.4);
      for (let x = 20, n = 0; x < W - 14; x += 17, n++) o += at(x, edge(x), (n % 2 ? -38 : 36) + (x > W / 2 ? 180 : 0), .62 * k, leaf(n % 3 ? 'leaf' : 'mint'));
      [[13, 1, 'rose'], [30, .76, 'pink'], [52, .55, 'snow'], [W * .3, .6, 'pink'], [W * .62, .5, 'snow'], [W * .72, .66, 'rose'], [W - 46, .6, 'snow'], [W - 27, .9, 'pink'], [W - 11, .66, 'rose']].forEach((q, n) => { o += at(q[0], edge(q[0]) - (n % 2 ? 1 : 0), n * 23, q[1] * k, blossom(q[2])); });
    } else if (id === 'summer') {
      const a = 7, b = W - 7, taper = (x) => Math.min(1, Math.min(x - a, b - x) / 26 + .15);
      const crest = (x) => -(1.5 + 4.6 * Math.pow(wave(x, 15, .3), 2)) * taper(x) * k;
      const up = curve(a, b, crest), dn = curve(a, b, (x) => (3 + 1.5 * Math.sin(x / 11)) * taper(x) * k).reverse();
      o += path('M' + up.join('L') + 'L' + dn.join('L') + 'Z', 'sea', ' opacity=".96"') + line('M' + up.join('L'), '#fff', 1.7) + line('M' + curve(a + 12, b - 12, (x) => crest(x) * .25 + 1).join('L'), '#d9fffa', 1, ' stroke-dasharray="6 7"');
      for (let x = 40; x < W - 30; x += 47) o += dot(x, edge(x) - 5 * k, 1.5 * k, '#fff') + dot(x + 6, edge(x) - 7 * k, 1 * k, '#fff');
      o += at(24, edge(24), -22, .92 * k, shell()) + at(43, edge(43) + 1, 14, .52 * k, shell('lilac')) + at(W - 25, edge(W - 25), 20, .82 * k, melon()) + at(W - 47, edge(W - 47) + 1, -12, .58 * k, shell('pink')) + at(W * .7, edge(W * .7), 8, .48 * k, shell('cream'));
    } else {
      const C = ['rust', 'gold', 'orange'];
      const pile = [[10, 4, .8], [19, -1, 1], [31, 1, .8], [42, -1, .62], [55, 1, .5], [W * .3, 0, .55], [W * .33, 1, .42], [W * .66, 0, .46], [W - 56, 1, .52], [W - 43, -1, .66], [W - 31, 1, .82], [W - 19, -1, 1], [W - 10, 4, .8]];
      o += line('M' + curve(12, 58, () => 2).join('L'), '#c98a52', 2) + line('M' + curve(W - 58, W - 12, () => 2).join('L'), '#c98a52', 2);
      pile.forEach((q, n) => { o += at(q[0], edge(q[0]) + q[1] * k, (n * 67) % 100 - 50, q[2] * k, maple(C[(n * 2 + (n >> 2)) % 3])); });
      o += at(36, edge(36) + 1, -28, .72 * k, acorn()) + at(W - 37, edge(W - 37) + 1, 30, .7 * k, acorn());
    }
    return uri(W, H, o, true);
  }

  const bits = {
    winter: () => [at(12, 12, 0, 1.3, flake()), dot(12, 12, 9, '#fff', ' opacity=".28"') + dot(12, 12, 5.5, 'snow'), at(12, 12, 30, 1.05, flake('#d5e6ff'))],
    spring: () => [at(12, 20, 0, 1.6, path(PETAL, 'pink') + line('M0 -2V-7', '#ff8db4', .7)), at(6, 18, 48, 1.55, path(PETAL, 'rose')), at(12, 12, 8, .95, blossom('pink'))],
    summer: () => ['#bfe9ff', '#ffc9e4', '#d9c8ff'].map((c) => dot(12, 12, 10.5, c, ' fill-opacity=".2" stroke="' + c + '" stroke-width="1.3"') + line('M17.6 15.5A6.5 6.5 0 0 1 11 19', '#fff', 1.1, ' opacity=".55"') + shine(8, 7.6, 3.2, 2, .9) + dot(16.4, 7, 1, '#fff')),
    autumn: () => [at(12, 12, 0, 1, maple('rust')), at(12, 12, 14, 1, maple('gold')), at(5, 15, -30, 1.05, leaf('orange'))],
  }[cur.id];
  const vars = (app, o) => { for (const k in o) app.style.setProperty('--sd-' + k, o[k]); };
  const FALL = [[4, 17, 15, .10, 16, 3.4], [13, 11, 19, .62, 10, 4.1], [22, 21, 13, .36, 22, 3.8], [31, 12, 21, .88, 12, 2.9], [40, 15, 17, .22, 18, 4.6], [49, 9, 23, .70, 9, 3.1], [57, 19, 14, .03, 20, 4.3], [66, 13, 18, .48, 14, 3.6], [74, 10, 22, .80, 11, 2.7], [83, 20, 15.5, .56, 24, 4.9], [90, 14, 16.5, .30, 13, 3.2], [96, 11, 20, .94, 15, 3.9]];
  function layer(app, cls) { const el = document.createElement('div'); el.className = 'sd-l ' + cls; el.setAttribute('aria-hidden', 'true'); app.appendChild(el); return el; }
  function dressLobby(app) {
    if (app.querySelector('.sd-gar')) return;
    const id = cur.id, b = bits();
    vars(app, { gar: garland(id, 34, .9, 4, 4), next: topper(id, 370, 38, 13, 20, 1.08), nav: topper(id, 396, 26, 12, 16, .92), box: topper(id, 358, 28, 7, 19, .96), b0: uri(24, 24, b[0]), b1: uri(24, 24, b[1]), b2: uri(24, 24, b[2]) });
    layer(app, 'sd-fall').innerHTML = FALL.map((f, i) => '<i style="left:' + f[0] + '%;--s:' + f[1] + ';--t:' + f[2] + 's;--d:' + f1(-f[2] * f[3]) + 's;--x:' + f[4] + ';--u:' + f[5] + 's"><u><b style="background-image:var(--sd-b' + i % 3 + ')"></b></u></i>').join('');
    layer(app, 'sd-gar');
  }
  function dressStage(app) {
    vars(app, { gar: garland(cur.id, 27, .68, 3, 3.5), box: topper(cur.id, 358, 28, 7, 19, .96) });      // 창의 윗가장자리(.u::after): 로비와 같은 그림
  }
  P.season = {
    LIST, id: cur.id, name: cur.name, end: { m: end.getMonth() + 1, d: end.getDate() },
    due: () => !D.g.includes(tag) && !!P.season.GIFT[cur.id],
    GIFT: {},      // js/season_*.js 가 적는다: { winter: '물건 id' }
    take() { if (!P.season.due()) return null; const id = P.season.GIFT[cur.id]; D.g.push(tag); try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 저장을 못 쓰는 환경 */ } P.me.ownAdd(id); return id; },
    dress(app, where) {
      if (!app) return;
      app.dataset.season = cur.id;
      if (where === 'stage') dressStage(app); else dressLobby(app);
    },
  };
})();

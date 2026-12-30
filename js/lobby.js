'use strict';
(function () {
  const P = window.PC; if (!P || !P.skin || !P.STAGES) return;
  const SK = P.skin, ST = P.store, CO = P.coins, ME = P.me, T = P.T, PER = P.PER, LIST = P.ROUNDS, clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  const hex = (n) => '#' + n.toString(16).padStart(6, '0'), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { a = rgb(a); b = rgb(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const BODY = { 4: ['#ff86b0', 'repeating-linear-gradient(-52deg, rgba(255,255,255,.55) 0 calc(11 * var(--k)), rgba(255,255,255,0) calc(11 * var(--k)) calc(25 * var(--k)))'], 5: ['#6f4fe0'], 8: ['#6a2fae'], 9: ['#2b5aa8'], 10: ['#ffc4d8', 'linear-gradient(90deg, #ffa9b4, #ffd9a0 20%, #fff2a8 38%, #b9efc8 56%, #a9d4ff 76%, #d0b8ff)'], 99: ['#c98a3c'] };
  const WALL = { 1: ['#6a54a8', '#2a1f5c'], 10: ['#e7a7c6', '#8d5a9c'], 99: ['#7a5a94', '#33205a'], 4: ['#f59ac4', '#8e3f86'] };
  const tone = (n) => { const L = P.stageOf(n).look, b = BODY[n] || [], c = b[0] || hex(L.lip); return { c, cl: mix(c, '#ffffff', 0.42), cd: mix(c, '#2a0b4a', 0.36), t1: hex(L.post[0]), up: hex(L.up), pat: b[1], wall: WALL[n] || L.out }; };

  const sticker = (outline, body) => '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#c98e78" stroke="#c98e78" stroke-width="9.5" stroke-linejoin="round" stroke-linecap="round">' + outline + '</g><g fill="#fff4e2" stroke="#fff4e2" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">' + outline + '</g>' + body + '</svg>';
  const pth = (d, f, x) => '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>', cir = (x, y, r, f, e) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (e || '') + '/>', ell = (x, y, a, b, f, e) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (e || '') + '/>', ln = (d, c, w, e) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (e || '') + '/>', eye = (a, b, y) => cir(a, y, 2.3, '#4a2b45') + cir(b, y, 2.3, '#4a2b45') + cir(a - .7, y - .8, .8, '#fff') + cir(b - .7, y - .8, .8, '#fff'), blush = (a, b, y) => ell(a, y, 3, 1.9, '#ff9db4', ' opacity=".8"') + ell(b, y, 3, 1.9, '#ff9db4', ' opacity=".8"');
  const HAT = {
    1: () => { const m = 'M37 8A25 25 0 1 0 57 41A20.500 20.500 0 1 1 37 8Z'; return sticker('<path d="' + m + '"/>', pth(m, 'url(#hGold)') + ln('M22 17Q13 27 17 42', '#fff6c8', 3.4, ' opacity=".85"')); },
    2: () => { let a = '', b = ''; for (let i = 0; i < 6; i++) { const g = '<path fill="none" d="M32 33V9M32 17l-6-5M32 17l6-5" transform="rotate(' + i * 60 + ' 32 33)"/>'; a += g; b += '<path fill="none" stroke="url(#hIce)" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round" d="M32 33.010L32.010 9M32 17l-6-5M32 17l6-5" transform="rotate(' + i * 60 + ' 32 33)"/>'; } return sticker(a, b.replace(/url\(#hIce\)/g, '#6fb9f2') + '<g opacity=".9">' + b.replace(/url\(#hIce\)/g, '#d9f1ff').replace(/5\.6/g, '2') + '</g>' + cir(32, 33, 4.5, '#fff')); },
    3: () => { const s = 'M32 56C20 56 6 40 7 27C8 19 15 17 18 20C18 11 27 8 32 14C37 8 46 11 46 20C49 17 56 19 57 27C58 40 44 56 32 56Z'; return sticker('<path d="' + s + '"/><path d="M22 53h20l3 7H19z"/>', pth('M22 52h20l3 8H19z', '#ff8f9f') + pth(s, 'url(#hShell)') + ln('M32 52V17M27 51Q18 40 18 24M37 51Q46 40 46 24M23 50Q11 41 10 30M41 50Q53 41 54 30', '#f0687f', 2.4, ' opacity=".75"') + ell(24, 21, 3.5, 5, '#fff', ' opacity=".7" transform="rotate(20 24 21)"')); },
    4: () => { const t = 'M12 36C6 28 14 20 20 22C20 13 30 8 36 14C44 11 50 19 46 24C56 24 58 34 51 38Z', b = 'M13 37H51L46 58Q45 60 42 60H22Q19 60 18 58Z'; return sticker('<path d="' + t + '"/><path d="' + b + '"/>', pth(b, 'url(#hMint)') + ln('M22 40l3 18M32 40v18M42 40l-3 18', '#3aa88f', 2.2, ' opacity=".55"') + pth(t, 'url(#hPink)') + ln('M19 31Q30 36 43 27', '#fff', 3, ' opacity=".5"') + cir(33, 9, 5.5, '#f0344f') + cir(31.200, 7.200, 1.7, '#fff', ' opacity=".9"') + ln('M20 27l3-1M40 20l3 1M30 21l-1 3', '#ffe27a', 2.6)); },
    5: () => { const r = 'M4 42C-1 32 16 40 32 33S62 14 60 24S44 44 30 49S7 50 4 42Z'; return sticker('<circle cx="32" cy="33" r="19"/><path d="' + r + '"/>', cir(32, 33, 19, 'url(#hPlanet)') + ln('M17 25Q32 30 45 20M14 36Q30 42 50 29', '#ffd2a0', 3.4, ' opacity=".7"') + ln('M14.500 36.500C4 41 3 45 10 46C22 47 56 34 59 25C60 21 55 20 49 23', '#ffe48a', 5) + ln('M14 38C6 42 6 44 12 44', '#fff6cf', 1.8) + ell(25, 22, 5, 3.4, '#fff', ' opacity=".6" transform="rotate(-30 25 22)"')); },
    6: () => { const c = 'M32 6C50 6 60 22 59 33Q58 39 50 39H14Q6 39 5 33C4 22 14 6 32 6Z', s = 'M22 38H42Q41 48 45 56Q46 60 41 60H23Q18 60 19 56Q23 48 22 38Z'; return sticker('<path d="' + c + '"/><path d="' + s + '"/>', pth(s, 'url(#hCream)') + eye(27, 37, 48) + blush(23.500, 40.500, 51.500) + pth(c, 'url(#hRed)') + cir(21, 22, 5.5, '#fff6e8') + cir(39, 15, 4.500, '#fff6e8') + cir(46, 29, 5, '#fff6e8') + cir(31, 31, 3.4, '#fff6e8') + ell(18, 13, 4.500, 2.6, '#fff', ' opacity=".5" transform="rotate(-38 18 13)"')); },
    7: () => { const b = 'M32 8C39 8 42 14 42 20V56H22V20C22 14 25 8 32 8Z', arm = 'M22 42H16Q9 42 9 34V29Q9 25 13 25T17 29V33Q17 35 22 35ZM42 38H47Q54 38 54 30V25Q54 21 50.500 21T47 25V29Q47 31 42 31Z'; return sticker('<path d="' + arm + '"/><path d="' + b + '"/><path d="M15 52H49V60H15Z"/>', pth(arm, '#4fae62') + pth(b, 'url(#hCact)') + ln('M28 17V36M36 15V34', '#d6f7c0', 1.8, ' stroke-dasharray="1 5"') + eye(27.500, 36.500, 41) + blush(25, 39, 45) + pth('M14 51Q14 49 17 49H47Q50 49 50 51L47 59Q46.500 61 44 61H20Q17.500 61 17 59Z', 'url(#hPot)') + cir(36, 8, 3.4, '#ff8fb8') + cir(41, 11, 3.4, '#ff8fb8') + cir(39, 6, 3.4, '#ffb3d0') + cir(39, 9, 2, '#ffe27a')); },
    8: () => { const g = 'M32 6C46 6 54 17 54 31V56Q54 60 50 58L44 54L38 59Q36 61 34 59L32 57L30 59Q28 61 26 59L20 54L14 58Q10 60 10 56V31C10 17 18 6 32 6Z'; return sticker('<path d="' + g + '"/>', pth(g, 'url(#hGhost)') + cir(24, 28, 3.6, '#4a2b6a') + cir(40, 28, 3.6, '#4a2b6a') + cir(22.800, 26.700, 1.2, '#fff') + cir(38.800, 26.700, 1.2, '#fff') + ell(32, 38, 4, 5, '#7a4fc0') + ell(32, 40.500, 2.6, 2.200, '#ff8fb0') + blush(18, 46, 35) + ell(20, 14, 5, 3, '#fff', ' opacity=".8" transform="rotate(-38 20 14)"')); },
    9: () => { const b = 'M32 14C46 14 53 22 53 31S46 48 32 48S11 40 11 31S18 14 32 14Z'; return sticker('<path d="' + b + '"/><path d="M23 9H41V15H23ZM24 47H40V52H24ZM30 3h4v6h-4zM30 52h4v9h-4z"/>', ln('M32 4V10', '#8a5a2a', 3) + ln('M32 52V60', '#ffc72c', 3.500) + pth(b, 'url(#hLan)') + '<path d="M11.500 29C12 20 20 14 32 14S52 20 52.500 29Z" fill="#e8485a"/>' + ln('M22 16.500Q15 31 22 46M32 14V48M42 16.500Q49 31 42 46', '#fff', 1.8, ' opacity=".45"') + '<rect x="22" y="9" width="20" height="6.500" rx="3" fill="#ffc72c"/><rect x="23" y="46.500" width="18" height="5.500" rx="2.700" fill="#ffc72c"/>' + ell(20, 24, 2.6, 5, '#fff', ' opacity=".6" transform="rotate(18 20 24)"')); },
    10: () => { let o = ''; ['#ff7b86', '#ffb95e', '#ffe66b', '#7fdcae', '#7fb9ff', '#b795ff'].forEach((c, i) => { const r = 26 - i * 3.300; o += ln('M' + (32 - r) + ' 46A' + r + ' ' + r + ' 0 0 1 ' + (32 + r) + ' 46', c, 3.700, ' style="stroke-linecap:butt"'); }); const cl = (x) => cir(x - 6, 48, 6.5, '#fff') + cir(x + 6, 48.500, 6, '#fff') + cir(x, 44.500, 7.500, '#fff') + ell(x, 52, 10, 4, '#e5dcfb'); return sticker('<path d="M4 46A28 28 0 0 1 60 46V50H4Z"/><circle cx="12" cy="47" r="10"/><circle cx="52" cy="47" r="10"/>', '<path d="M18 50A14 14 0 0 1 46 50Z" fill="#fff4e2"/>' + o + cl(12) + cl(52)); },
    99: () => sticker('<circle cx="32" cy="33" r="23"/>', cir(32, 35, 23, '#9c4a86') + cir(32, 32.500, 23, 'url(#hPink)') + cir(32, 32.500, 16.500, 'none', ' stroke="#c23e7c" stroke-width="2" opacity=".6"') + [[26, 27], [38, 27], [26, 39], [38, 39]].map((e) => cir(e[0], e[1], 3.300, '#7a2350')).join('') + ln('M26 27L38 39M38 27L26 39', '#ffe9a8', 2.400) + ell(20, 18, 5, 2.800, '#fff', ' opacity=".6" transform="rotate(-40 20 18)"')),
  };
  const lg = (id, a, b, c) => '<linearGradient id="' + id + '" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="' + a + '"/><stop offset="' + (c ? .5 : 1) + '" stop-color="' + b + '"/>' + (c ? '<stop offset="1" stop-color="' + c + '"/>' : '') + '</linearGradient>';
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + lg('hGold', '#fff0a0', '#ffc93e', '#f0a01e') + lg('hShell', '#ffd9cf', '#ff9f9f', '#f77f96') + lg('hMint', '#b9f3e2', '#62cdb2') + lg('hPink', '#ffc4dc', '#ff7fb2', '#ee4e90') + lg('hPlanet', '#ffc48a', '#f5739a', '#b94fae') + lg('hCream', '#fffaf0', '#f7dcbd') + lg('hRed', '#ff8a80', '#ee4456', '#c92a4a') + lg('hCact', '#8ddc80', '#45a35a') + lg('hPot', '#ffb070', '#e0703a') + lg('hGhost', '#ffffff', '#f1eaff', '#cdbcf2') + lg('hLan', '#7fc0ff', '#3f74cf', '#2f56a8') +
    lg('mNight', '#2a1a60', '#4b3596') + lg('mSteel', '#ffffff', '#c6c0e4', '#8d84bb') + lg('rRoof', '#ff9fc6', '#f4508f', '#cf2a70') + lg('rWall', '#fffaf0', '#ffe9cf', '#f7cda6') + lg('nPink', '#ff9ac2', '#e6397f') + lg('nMint', '#a4efdb', '#45bfa4') + lg('nGold', '#ffe48a', '#f6ae22') + lg('nLil', '#d9c8ff', '#9a78e0') + '<radialGradient id="rWin" cx=".5" cy=".42"><stop stop-color="#fff9d8"/><stop offset=".55" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb84e"/></radialGradient></defs></svg>';

  const PLATE = '<svg class="lb-pl" viewBox="0 0 240 56" preserveAspectRatio="none" aria-hidden="true">' + ['<path d="M22 53H218Q236 53 236 37Q236 21 218 21C192 21 178 19 166 12C148 1 92 1 74 12C62 19 48 21 22 21Q4 21 4 37Q4 53 22 53Z" '].map((d) => d + 'fill="#c98e78" stroke="#c98e78" stroke-width="10" transform="translate(0 1.500)"/>' + d + 'fill="#ffe6cf" stroke="#ffe9d2" stroke-width="7"/>' + d + 'fill="url(#mNight)"/>').join('') + '<path d="M70 18.500C92 5 148 5 170 18.500" fill="none" stroke="#9a83e2" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>';
  const prong = (m) => '<svg class="' + (m ? 'lb-pl2' : 'lb-pl1') + '" viewBox="0 0 92 84" aria-hidden="true"><g' + (m ? ' transform="translate(92 0) scale(-1 1)"' : '') + '>' + [['#5f5789', 9.5], ['#d9d5ee', 6.5], ['#ffffff', 2]].map((s) => '<path d="M35 29C17 32 9 44 10 57C10.500 66 15 72 22 76" fill="none" stroke="' + s[0] + '" stroke-width="' + s[1] + '" stroke-linecap="round"' + (s[1] === 2 ? ' transform="translate(-1.500 -1.200)" opacity=".9"' : '') + '/>').join('') + '<circle cx="22.500" cy="76" r="5" fill="#ff72aa" stroke="#8d2a5e" stroke-width="1.500"/><circle cx="21" cy="74.500" r="1.500" fill="#fff" opacity=".8"/></g></svg>';
  const hand = () => {
    const L = P.clawLook(), c = hex(L.coat), cap = hex(L.cap || 0xffffff);
    const top = L.awn ? '<g fill="' + cap + '"><path d="M42.500 7.400C40.500 13 39.500 20 39.500 25Q46 30.500 52.500 25C52.500 20 51.500 13 49.500 7.400Q46 6.600 42.500 7.400Z"/><path d="M27.400 27C27 20 29.500 14.500 33.500 11C32 17 31.500 21 31.500 25.500Q29.500 28.500 27.400 27Z"/><path d="M64.600 27C65 20 62.500 14.500 58.500 11C60 17 60.500 21 60.500 25.500Q62.500 28.500 64.600 27Z"/></g><circle cx="46" cy="18" r="5.400" fill="#3a1c78" stroke="#ffc93e" stroke-width="1.300"/><path d="M46.900 14.900A3.300 3.300 0 1 0 49.100 19.300A3 3 0 0 1 46.900 14.900Z" fill="#ffd257"/>'
      : L.cap ? '<path d="M30.500 17.500C33.500 10.500 39 7 46 7S58.500 10.500 61.500 17.500Q58 21.500 55 17.500Q52 22 48.500 18Q45 23 41.500 18Q38 21.500 36 17.500Q33.500 20.500 30.500 17.500Z" fill="' + cap + '"/>' : '';
    return prong(0) + prong(1) + HUB(c, mix(c, '#ffffff', 0.42), mix(c, '#2a0b4a', 0.36), top);
  };
  const HUB = (c, cl, cd, top) => '<svg viewBox="0 0 92 84" aria-hidden="true"><path d="M46 34V58" stroke="#5f5789" stroke-width="9" stroke-linecap="round"/><path d="M46 34V58" stroke="#c9c3e4" stroke-width="6" stroke-linecap="round"/><circle cx="46" cy="60" r="4.600" fill="#ff72aa" stroke="#8d2a5e" stroke-width="1.500"/><rect x="40" y="-3" width="12" height="12" rx="4" fill="url(#mSteel)" stroke="#5f5789" stroke-width="1.500"/><path d="M27 28C27 14 35 7 46 7S65 14 65 28Z" fill="' + c + '" stroke="' + cd + '" stroke-width="1.800"/><path d="M32 23C33 15 38 11.500 44 11" fill="none" stroke="' + cl + '" stroke-width="4" stroke-linecap="round"/>' + top + '<rect x="23" y="26" width="46" height="10" rx="5" fill="url(#mSteel)" stroke="#5f5789" stroke-width="1.500"/></svg>';
  function cover(n, t) {
    const a = mix(t.c, '#d8ccf2', 0.42), hi = mix(a, '#ffffff', 0.45), lo = mix(a, '#2a1258', 0.42), sec = n === 99, id = 'cv' + n;
    const edge = 'M28 0H272Q290 2 292 22C294 90 290 140 286 176C290 240 298 300 300 372Q301 388 288 387Q274 386 268 379Q258 392 242 390Q226 388 220 379Q208 392 190 390Q174 389 168 380Q158 392 142 390Q126 390 120 380Q108 392 92 390Q76 389 70 379Q60 390 44 389Q30 388 26 379Q18 387 8 386Q0 385 0 372C2 300 10 240 14 176C10 140 6 90 8 22Q10 2 28 0Z';
    const crease = (x0, x1, x2, w, col, o) => '<path d="M' + x0 + ' 10C' + (x0 + (x1 - x0) * .2) + ' 90 ' + x1 + ' 130 ' + x1 + ' 178C' + x1 + ' 235 ' + (x2 - (x2 - x1) * .25) + ' 300 ' + x2 + ' 392L' + (x2 + w) + ' 392C' + (x2 + w * .7) + ' 300 ' + (x1 + w * .5) + ' 235 ' + (x1 + w * .28) + ' 178C' + (x1 + w * .4) + ' 120 ' + (x0 + w * .5) + ' 70 ' + (x0 + w * .3) + ' 10Z" fill="' + col + '" opacity="' + o + '"/>';
    let quilt = '';
    if (sec) { const C = ['#ffc4d8', '#c9ecdf', '#ffe3a8', '#d6c6ff', '#bfe0ff']; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) quilt += '<rect x="' + x * 50 + '" y="' + y * 49 + '" width="50" height="49" fill="' + C[(x * 2 + y) % 5] + '"/><rect x="' + (x * 50 + 4) + '" y="' + (y * 49 + 4) + '" width="42" height="41" fill="none" stroke="#fff" stroke-width="1.600" stroke-dasharray="5 4" opacity=".9"/>'; }
    return '<div class="lb-cov"><svg viewBox="0 0 300 392" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x2="0" y2="1"><stop stop-color="' + hi + '"/><stop offset=".12" stop-color="' + a + '"/><stop offset=".72" stop-color="' + mix(a, lo, 0.25) + '"/><stop offset="1" stop-color="' + mix(a, lo, 0.6) + '"/></linearGradient><linearGradient id="' + id + 'f" x2="0" y2="1" gradientUnits="userSpaceOnUse" y1="0"><stop stop-color="' + lo + '" stop-opacity="0"/><stop offset="1" stop-color="' + lo + '"/></linearGradient><linearGradient id="' + id + 's"><stop stop-color="' + lo + '" stop-opacity=".5"/><stop offset=".13" stop-color="' + lo + '" stop-opacity="0"/><stop offset=".87" stop-color="' + lo + '" stop-opacity="0"/><stop offset="1" stop-color="' + lo + '" stop-opacity=".55"/></linearGradient><clipPath id="' + id + 'c"><path d="' + edge + '"/></clipPath></defs>' +
      '<path d="' + edge + '" fill="' + lo + '" transform="translate(0 5)"/><g clip-path="url(#' + id + 'c)"><rect width="300" height="396" fill="url(#' + id + ')"/>' + quilt + '<g' + (sec ? ' opacity=".55"' : '') + '><g fill="none">' + [[22, 36, 14, 24, .34], [62, 74, 60, 30, .3], [112, 112, 112, 24, .26], [158, 150, 164, 30, .26], [204, 194, 214, 26, .3], [250, 240, 262, 28, .34]].map((f) => crease(f[0], f[1], f[2], f[3], lo, f[4])).join('') + [[44, 56, 40, 15, .5], [90, 96, 90, 18, .42], [138, 134, 142, 16, .45], [184, 174, 194, 18, .45], [230, 218, 244, 15, .5]].map((f) => crease(f[0], f[1], f[2], f[3], hi, f[4])).join('') + '</g></g><rect width="300" height="396" fill="url(#' + id + 's)"/>' + (sec ? '' : '<path d="M4 372Q26 366 26 366Q50 376 70 366Q94 377 120 367Q144 377 168 367Q192 377 220 366Q244 377 268 366Q284 374 297 370" fill="none" stroke="#fff6e8" stroke-width="2.200" stroke-dasharray="7 5" opacity=".75"/>') + '</g>' + '<path d="M13 168Q150 184 287 168L286 196Q150 212 14 196Z" fill="' + (sec ? '#c23e7c' : '#d79b78') + '" transform="translate(0 4)" opacity=".55"/><path d="M12.500 166Q150 182 287.500 166L286.500 194Q150 210 13.500 194Z" fill="' + (sec ? '#ff7fb2' : '#fff0da') + '"/><path d="M15 171Q150 187 285 171M15.500 189.500Q150 205.500 284.500 189.500" fill="none" stroke="' + (sec ? '#ffd3e4' : '#ff9cc3') + '" stroke-width="1.800" stroke-dasharray="6 4.500"/>' + '</svg><span class="lb-lk">' + SK.ic('lock') + '</span></div>';
  }

  function paint(n) {
    const L = P.stageOf(n).look, W = 512, H = 620, FY = 512, c = document.createElement('canvas'), f = document.createElement('canvas'); c.width = W; c.height = H; f.width = f.height = 256;
    const g = c.getContext('2d'), h = f.getContext('2d');
    g.save(); g.translate(0, FY - 640 + (n === 1 ? 60 : 0)); L.back(g, 512, 672); g.restore();
    if (n === 1) for (const [y, r, a, b] of [[430, 50, '#8a74c4', '#a893dc'], [476, 56, '#a48fd8', '#c4b2ee']]) for (let x = y === 430 ? -10 : 28; x < W + 40; x += 76) { const q2 = g.createRadialGradient(x - 14, y - 18, 4, x, y, r); q2.addColorStop(0, b); q2.addColorStop(1, a); g.fillStyle = q2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillRect(x - r, y, r * 2, 80); }
    h.scale(.5, .5); L.floor(h, 512);
    for (let y = FY; y < H; y++) { const k = (y - FY) / (H - FY), z = 1 / (1 + 1.300 * (1 - k)), w = W * (0.9 + 0.75 * k) , v = (1 - z) / (1 - 1 / 2.300); g.drawImage(f, 0, Math.min(250, 250 * v), 256, 2, (W - w) / 2, y, w, 1.500); if (w < W) { g.drawImage(f, 0, 250 * v, 40, 2, 0, y, (W - w) / 2 + 1, 1.500); g.drawImage(f, 216, 250 * v, 40, 2, W - (W - w) / 2 - 1, y, (W - w) / 2 + 1, 1.500); } }
    const s = g.createLinearGradient(0, FY - 10, 0, FY + 34); s.addColorStop(0, 'rgba(40,20,80,0)'); s.addColorStop(.25, 'rgba(40,20,80,.34)'); s.addColorStop(1, 'rgba(40,20,80,0)'); g.fillStyle = s; g.fillRect(0, FY - 10, W, 44);
    return c;
  }
  const BITS = { dust: ['#fff0b8', 1], snow: ['#ffffff', 0, 1], bubble: ['#ffffff', 2], sprinkle: ['#ff72aa', 3, 1], star: ['#ffffff', 1] };
  function mote(n) {
    const F = P.stageOf(n).look.fall, c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); let dn = 0;
    if (F && F.draw) { g.save(); F.draw(g); g.restore(); if (F.color) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .75; g.fillStyle = F.color[0]; g.fillRect(0, 0, 64, 64); } dn = F.v < 0; }
    else { const b = BITS[F] || BITS.dust; dn = b[2]; g.fillStyle = b[0]; if (b[1] === 1) { g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(35, 29, 58, 32); g.quadraticCurveTo(35, 35, 32, 58); g.quadraticCurveTo(29, 35, 6, 32); g.quadraticCurveTo(29, 29, 32, 6); g.fill(); } else if (b[1] === 2) { g.globalAlpha = .25; g.beginPath(); g.arc(32, 32, 25, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.arc(23, 22, 5, 0, 7); g.fill(); } else if (b[1] === 3) { g.strokeStyle = b[0]; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(18, 40); g.lineTo(46, 24); g.stroke(); } else { g.beginPath(); g.arc(32, 32, 22, 0, 7); g.fill(); } }
    const u = c.toDataURL(), S = [[12, 9, 7.5, 0], [30, 6, 9.5, 3], [47, 8, 8.500, 6], [66, 6, 10, 1.500], [82, 9, 8, 4.500], [92, 6, 9, 7]];
    return S.map((s) => '<i class="lb-mote' + (dn ? ' lb-dn' : '') + '" style="--x:' + s[0] + '%;--s:' + s[1] + ';--t:' + s[2] + 's;--d:-' + s[3] + 's;background-image:url(' + u + ')"></i>').join('');
  }

  const SPOT = [[50, 2, 43, 5.200, -1], [21, 19, 33, 6.400, -3], [79, 19, 33, 7.100, -5], [17, -1, 36, 5.800, -4], [83, -1, 36, 6.100, 0]], ORDER = [1, 2, 3, 4, 0];
  const FLOOR = (() => { let d = ''; for (let i = -9; i <= 9; i++) d += '<path d="M' + (195 + i * 34) + ' 0L' + (195 + i * 92) + ' 300" stroke="rgba(60,16,70,.3)" stroke-width="1.600"/>'; for (const [i, y] of [[-3, 70], [0, 34], [2, 130], [-1, 170], [4, 60], [-5, 140], [1, 96], [3, 200], [-2, 210]]) { const a = 34 + 58 * y / 300, x0 = 195 + i * a, x1 = 195 + (i + 1) * a; d += '<path d="M' + x0 + ' ' + y + 'H' + x1 + '" stroke="rgba(60,16,70,.3)" stroke-width="1.600"/>'; }
    return '<svg viewBox="0 0 390 300" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fl" x2="0" y2="1"><stop stop-color="#c58a8e" stop-opacity=".94"/><stop offset=".45" stop-color="#a5688a" stop-opacity=".94"/><stop offset="1" stop-color="#643a72" stop-opacity=".96"/></linearGradient><linearGradient id="fs" x2="0" y2="1"><stop stop-color="#1d0b3a" stop-opacity=".55"/><stop offset="1" stop-color="#1d0b3a" stop-opacity="0"/></linearGradient></defs><rect width="390" height="300" fill="url(#fl)"/>' + d + '<rect width="390" height="26" fill="url(#fs)"/><rect y="-3" width="390" height="5" fill="#ffe6cf" opacity=".55"/></svg>'; })();

  const ART = {
    shop: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 26H55V56Q55 60 51 60H13Q9 60 9 56Z" fill="url(#rWall)" stroke="#d79b78" stroke-width="1.600"/><rect x="14" y="36" width="17" height="15" rx="3" fill="url(#rWin)" stroke="#d79b78" stroke-width="1.600"/><path d="M36 60V40Q36 36 40 36H46Q50 36 50 40V60Z" fill="url(#nPink)" stroke="#b51e5f" stroke-width="1.400"/><circle cx="40" cy="49" r="1.500" fill="#ffe08a"/><path d="M12 7H52Q55 7 56 10L61 26V28Q61 34 55.500 34T50 28.500Q50 34 44 34T38 28.500Q38 34 32 34T26 28.500Q26 34 20 34T14 28.500Q14 34 8.500 34T3 28V26L8 10Q9 7 12 7Z" fill="#fff6e8" stroke="#b51e5f" stroke-width="1.600"/><path d="M12 7H19L14 28.500Q14 34 8.500 34T3 28V26L8 10Q9 7 12 7ZM27 7H37L38 28.500Q38 34 32 34T26 28.500ZM45 7H52Q55 7 56 10L61 26V28Q61 34 55.500 34T50 28.500Z" fill="url(#nPink)"/><path d="M11 10H53" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".6"/></svg>',
    dex: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 14H57L62 52Q62 56 58 56H6Q2 56 2 52Z" fill="url(#nPink)" stroke="#b51e5f" stroke-width="1.600"/><path d="M10 11Q23 6 32 14V50Q22 44 6 48Z" fill="#fffaf0" stroke="#e2c3a8" stroke-width="1.200"/><path d="M54 11Q41 6 32 14V50Q42 44 58 48Z" fill="#fff1df" stroke="#e2c3a8" stroke-width="1.200"/><path d="M32 14V50" stroke="#d9b294" stroke-width="1.600"/><path d="M13 32C10 25 15 20 19 21C23 20 28 25 25 32C23 37 15 37 13 32ZM13 21.500a3 3 0 1 1 3-2.500M22 19a3 3 0 1 1 3 2.500" fill="#f2a878"/><circle cx="45" cy="29" r="9" fill="url(#nGold)" stroke="#d98a10" stroke-width="1.400"/><g fill="#8a5a12"><circle cx="42.500" cy="26.500" r="1.500"/><circle cx="47.500" cy="26.500" r="1.500"/><circle cx="42.500" cy="31.500" r="1.500"/><circle cx="47.500" cy="31.500" r="1.500"/></g><path d="M41 47h9v14l-4.500-3.500L41 61z" fill="url(#nGold)"/></svg>',
    quest: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="9" width="46" height="52" rx="9" fill="url(#nLil)" stroke="#6b4a9e" stroke-width="1.600"/><rect x="14.500" y="16" width="35" height="39" rx="5" fill="#fffaf0"/><rect x="21" y="3" width="22" height="14" rx="6" fill="url(#nGold)" stroke="#c97a10" stroke-width="1.400"/><circle cx="32" cy="9.500" r="2.400" fill="#fff6d8"/><circle cx="22" cy="28" r="4.600" fill="url(#nMint)"/><path d="M19.800 28l1.700 1.800 3-3.400" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="42" r="4.200" fill="#fff" stroke="#c9b3e6" stroke-width="1.800"/><path d="M31 28H44M31 42H41" stroke="#c9b3e6" stroke-width="3.600" stroke-linecap="round"/></svg>',
    tower: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="59" rx="25" ry="4" fill="#8a719f" opacity=".45"/><rect x="7" y="43" width="50" height="16" rx="8" fill="url(#nPink)" stroke="#b51e5f" stroke-width="1.500"/><rect x="11" y="29" width="42" height="15.500" rx="7.700" fill="url(#nMint)" stroke="#2f9582" stroke-width="1.500"/><path d="M14 47.500H30M17 33H29" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".65"/><path d="M17 20L16.500 7.500Q17 5 19.500 6L26 9.500Q32 8 38 9.500L44.500 6Q47 5 47.500 7.500L47 20Q48 30.500 32 30.500T17 20Z" fill="url(#nGold)" stroke="#c97a10" stroke-width="1.500"/><circle cx="26" cy="19" r="2.200" fill="#4a2b45"/><circle cx="38" cy="19" r="2.200" fill="#4a2b45"/><path d="M30 22.500Q32 24.500 34 22.500" fill="none" stroke="#4a2b45" stroke-width="1.600" stroke-linecap="round"/><ellipse cx="22" cy="23" rx="2.600" ry="1.600" fill="#ff8fa8" opacity=".85"/><ellipse cx="42" cy="23" rx="2.600" ry="1.600" fill="#ff8fa8" opacity=".85"/></svg>',
    room: '<svg viewBox="0 0 120 108" aria-hidden="true"><path d="M88 10H99Q101 10 101 12V34H86V12Q86 10 88 10Z" fill="url(#nLil)" stroke="#6b4a9e" stroke-width="1.600"/><path d="M84 8.500H103" stroke="#fff6e8" stroke-width="5" stroke-linecap="round"/><path d="M19 48H101V96Q101 104 93 104H27Q19 104 19 96Z" fill="url(#rWall)" stroke="#d79b78" stroke-width="1.800"/><path d="M60 5C64 5 68 7 72 10L112 42Q118 48 114 54Q112 57.500 107 57.500Q101 57.500 98 54Q94 60 86.500 60T75 54Q70 60 60 60T45 54Q41 60 33.500 60T22 54Q19 57.500 13 57.500Q8 57.500 6 54Q2 48 8 42L48 10Q55 5 60 5Z" fill="url(#rRoof)" stroke="#b51e5f" stroke-width="1.800"/><path d="M17 41L52 14Q59 9 65 12" fill="none" stroke="#ffd3e4" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="M12 48Q22 53 33 49Q46 54 60 50Q74 54 87 49Q98 53 108 48" fill="none" stroke="#ffe3ee" stroke-width="2" stroke-dasharray="4.500 4" stroke-linecap="round"/><circle cx="60" cy="67" r="26" fill="#d79b78"/><circle cx="60" cy="66" r="25.500" fill="#fff6e8"/><circle cx="60" cy="66" r="20.500" fill="url(#rWin)"/></svg>',
  };
  P.lobbyArt = ART;      // 내 정보 창(profile.js)의 기록 그림도 이것을 쓴다
  const nb = (id, k, t, em) => '<button id="' + id + '">' + ART[k] + (em || '') + '<span class="lb-nm fit1">' + t + '</span></button>';

  P.makeLobby = function (H) {
    const host = H.host, hall = H.hall, app = H.app, $ = (id) => document.getElementById(id), LAST = LIST.length - 1;
    const done = H.done, i0 = H.at, all = done >= LIST.length, cur = Math.floor(i0 / PER), SEC = P.secret, IDS = P.STAGES.map((s, k) => k + 1).concat(SEC ? 99 : []);
    const typeOf = (id) => P.TYPES.find((t) => t.id === id), nameOf = (o) => o.odd ? P.ODD[o.t].name : typeOf(o.t).name;
    const KEY = 'pocketCrane.lobby'; let was = done; try { const v = parseInt(localStorage.getItem(KEY), 10); if (v >= 0) was = Math.min(v, done); localStorage.setItem(KEY, String(done)); } catch (e) { /* 움직임이 없을 뿐이다 */ }
    let veil = !all && !H.admin && Math.floor(done / PER) > Math.floor(was / PER) ? cur : -1, grow = veil < 0 && done > was ? cur : -1;
    const info = (n) => { if (n === 99) { const c = SEC.cleared(); return { c, open: SEC.open(), full: c >= SEC.N, idx: 0 }; } const c = clamp(done - (n - 1) * PER, 0, PER), full = c >= PER; return { c, open: SK.open(n, done), full, idx: n - 1 === cur ? i0 : full ? n * PER - 1 : (n - 1) * PER + c }; };

    host.innerHTML = DEFS + '<div class="lb-top"></div><div class="lb-awnB sk-awn"></div>' +
      '<div class="lb-hud"><button id="prof" class="sk-cream"></button><span id="gold" class="lb-chip"></span><button id="coin" class="lb-chip"></button><button id="btnGear" class="sk-round" aria-label="' + T('설정') + '">' + SK.ic('gear') + '</button></div>' +
      '<div id="lbRow"></div><button id="btnBack" class="sk-round" aria-label="' + T('뒤로, 처음 화면으로') + '">' + SK.ic('back') + '</button><button id="btnBag" class="side sk-cream">' + SK.ic('bag') + '<span class="fit1">' + T('가방') + '</span><em hidden></em></button>' +
      (P.event ? '<button id="btnEvent" class="side sk-cream" hidden>' + P.event.LIST[0].art + '<span class="fit1">' + T('이벤트') + '</span><em hidden></em></button>' : '') +
      '<div id="lbBar"></div><button id="btnGo" class="sk-btn"></button>' +
      '<div id="nav"><div>' + nb('btnShop', 'shop', T('상점')) + nb('nDex', 'dex', T('도감')) + nb('btnRoom', 'room', T('내 방'), '<i class="lb-who"><i class="om-ico"></i></i><i id="rmNest" class="lb-bub" hidden></i>') + nb('btnQuest', 'quest', T('퀘스트'), '<em hidden></em>') + (P.tower ? nb('btnTower', 'tower', T('인형 탑')) : '') + '</div></div>';
    hall.innerHTML = '<div class="lb-walls"></div><i class="lb-paper"></i><div class="lb-floor">' + FLOOR + '</div>';
    const row = $('lbRow'), bar = $('lbBar'), goBtn = $('btnGo');

    function castOf(x) {
      if (x.n === 99) return SEC.ROUNDS.slice(0, 1).concat([{ t: 'bunny' }, { t: 'penguin' }, { t: 'whale' }, { t: 'cupcake' }]).map((o) => ({ id: o.t, odd: o.odd }));
      const o = LIST[x.a.idx], L = P.TYPES.filter((t) => !t.secret && (t.home || 1) === x.n && t.id !== o.t);
      return [{ id: o.t, odd: o.odd }].concat(L.slice(0, 4).map((t) => ({ id: t.id })));
    }
    function panel(x) {
      const a = x.a, n = x.n, f = (c) => '--f:' + c;
      if (n === 99) return '<div class="lb-trk" style="' + f(a.c / SEC.N) + '"><i class="lb-fill' + (a.c ? '' : ' lb-z') + '"></i><i class="lb-cut" style="--n:' + SEC.N + '"></i></div><div class="lb-inf"><span class="lb-n">' + a.c + '<small>/' + SEC.N + '</small>' + SK.CHEV + '</span></div>';
      const big = a.c < 10 ? 10 : 20, z = ME.prize((n - 1) * PER + big - 1), from = grow === n - 1 ? clamp(was - (n - 1) * PER, 0, PER) : a.c, dex = P.TYPES.filter((t) => !t.secret && (t.home || 1) === n);
      const right = a.full ? '<span class="lb-priz"><span class="lb-r">' + T('도감') + '</span><b>' + dex.filter((t) => P.have(t) > 0).length + '/' + dex.length + '</b></span>'
        : '<span class="lb-priz"><span class="lb-r">' + n + '-' + big + '</span>' + (z.coin ? '<span>' + CO.icon + '<b>' + z.coin + '</b></span>' : '') + '<span>' + ST.coin + '<b>' + z.gold + '</b></span>' + z.items.map((id) => ST.icon(id)).join('') + '</span>';
      return '<div class="lb-trk" style="' + f(from / PER) + '"><i class="lb-fill' + (a.c ? '' : ' lb-z') + '"></i><i class="lb-cut"></i><span class="lb-g1' + (a.c >= 10 ? ' lb-got' : '') + '">' + (a.c >= 10 ? SK.checkSvg() : SK.GIFT) + '</span><span class="lb-g2">' + P.starPieces(a.full ? n : n === 6 ? 5.5 : n - 1) + '</span></div>' +
        '<div class="lb-inf"><span class="lb-n">' + a.c + '<small>/' + PER + '</small>' + SK.CHEV + '</span>' + right + '</div>';
    }
    const mcs = IDS.map((n, i) => {
      const s = n === 99 ? P.SECRET : P.STAGES[n - 1], a = info(n), t = tone(n), el = document.createElement('div'), x = { n, i, el, t, a, s, made: false, dolls: null, lv: 0 };
      el.className = 'lb-mc' + (a.full ? ' lb-full' : a.open ? '' : ' lb-lock'); el.hidden = true;
      el.style.cssText = '--c:' + t.c + ';--cl:' + t.cl + ';--cd:' + t.cd + ';--t1:' + t.t1 + ';--up:' + t.up + (t.pat ? ';--pat:' + t.pat : '');
      el.innerHTML = '<i class="lb-sh"></i><i class="lb-ft lb-a"></i><i class="lb-ft lb-b"></i><div class="lb-sign"><span class="lb-hat">' + HAT[n]() + '</span>' + PLATE + '<span class="lb-no">' + (n === 99 ? '?' : n) + '</span><b class="fit1">' + (n === 99 ? T('비밀 기계') : s.name) + '</b>' + (a.full ? '<span class="lb-ok">' + SK.checkSvg() + '</span>' : '') + '<i class="lb-dim"></i></div>' +
        (a.open ? '<div class="lb-body"><div class="lb-glass"></div><div class="lb-lip"><i></i></div><div class="lb-pan" role="button" aria-label="' + T('라운드 선택') + ', ' + a.c + '/' + (n === 99 ? SEC.N : PER) + '">' + panel(x) + '</div></div>' : '<div class="lb-body"></div>') + (!a.open || veil === i ? cover(n, t) : '') + '<i class="lb-dim"></i>';
      row.appendChild(el); x.dims = el.querySelectorAll('.lb-dim'); x.t = t;
      if (veil === i) el.classList.add('lb-veil');
      return x;
    });
    const NEXT = (x) => x.a.open && !x.a.full && x.n !== 99;
    function fill(x, front) {
      if (!x || !x.a.open) return;
      const g = x.el.querySelector('.lb-glass');
      if (!x.made) {
        x.made = true; x.cast = castOf(x);
        g.innerHTML = '<div class="lb-in"></div>' + mote(x.n) + ORDER.map((k) => { const s = SPOT[k]; return x.cast[k] ? '<div class="lb-dl2" data-k="' + k + '" style="--x:' + s[0] + '%;--y:' + s[1] + '%;--s:' + s[2] + '%;--t:' + s[3] + 's;--d:' + s[4] + 's"></div>' : ''; }).join('') +
          '<div class="lb-cx"><i class="lb-cart"></i><div class="lb-cs"><div class="lb-cy"><i class="lb-wire"></i><div class="lb-hand">' + hand() + '</div></div></div></div><i class="lb-rail"></i><i class="lb-sn"></i>' + (NEXT(x) ? '<span class="lb-want fit1">' + nameOf(LIST[x.a.idx]) + '</span>' : '');
        g.prepend(paint(x.n));
      }
      const lv = (H.ready() ? 2 : 0) + (front ? 1 : 0); if (x.lv === lv + 1) return; x.lv = lv + 1;
      for (const e of g.querySelectorAll('.lb-dl2')) { const k = +e.dataset.k, d = x.cast[k], h = H.pic(typeOf(d.id), d.odd, front ? (k ? 1 : 2) : 0); if (!e.firstElementChild) e.innerHTML = h; }
      land(0);
    }
    let wait = 0;
    function land(n) {
      clearTimeout(wait); let left = 0;
      if (!host.hidden) for (const e of row.querySelectorAll('.lb-dl2:not(.lb-here)')) { const s = e.firstElementChild && getComputedStyle(e.firstElementChild).backgroundImage; if (s && (s === 'none' ? /^"/.test(getComputedStyle(e.firstElementChild, '::before').content) : !/image\/svg/.test(s))) e.classList.add('lb-here'); else left++; }
      if (left || host.hidden) wait = setTimeout(land, n < 25 ? 160 : 600, n + 1);
    }
    const walls = mcs.map((x) => { const w = document.createElement('i'), c = x.a.open ? x.t.wall : [mix(x.t.wall[0], '#4a3a86', 0.55), mix(x.t.wall[1], '#1d1350', 0.55)]; w.className = 'lb-wall'; w.style.background = 'linear-gradient(' + mix(c[0], '#3a2a80', 0.18) + ', ' + c[0] + ' 40%, ' + mix(c[0], c[1], 0.55) + ' 74%, ' + mix(c[1], '#2a1748', 0.3) + ')'; hall.firstElementChild.appendChild(w); return w; });

    bar.innerHTML = mcs.map((x) => '<button class="' + (x.a.full ? 'lb-full' : x.a.open ? '' : 'lb-lock') + (x.i === cur ? ' lb-now' : '') + '" aria-label="' + (x.n === 99 ? T('비밀 기계') : T('스테이지 {n} {name}', { n: x.n, name: x.s.name })) + '">' + HAT[x.n]() + (x.a.full ? '<u>' + SK.checkSvg() + '</u>' : '') + '</button>').join('');
    bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) goTo([...bar.children].indexOf(b)); });

    let W = 390, step = 280;
    function fit() {
      if (host.hidden || !app.clientWidth) return;
      W = app.clientWidth; const h = row.clientHeight, k = Math.min(W / 390, h / 452, 1.15), mw = Math.min(W * 0.735, 340), mh = Math.min(h - 8 * k, mw * 1.200 + 226 * k), glass = mh - 227 * k, ds = Math.min(1, glass / (mw * 0.86)), S = app.style;
      S.setProperty('--k', k + 'px'); S.setProperty('--mw', mw + 'px'); S.setProperty('--mh', mh + 'px'); S.setProperty('--ds', ds);
      S.setProperty('--drop', Math.max(12 * k, glass * 0.22 - 26 * k) + 'px'); S.setProperty('--wy', (mw - 30 * k) * 0.45 * ds + 'px'); S.setProperty('--fl', (app.clientHeight - row.offsetTop - h + 66 * k) + 'px');
      step = mw * 0.93 + 12 * W / 390; place();
    }
    let pos = cur, to = cur, v = 0, raf = 0, drag = null, front = -1, fillT = 0;
    try { const n = +sessionStorage.getItem('pocketCrane.lbAt'), i = IDS.indexOf(n); sessionStorage.removeItem('pocketCrane.lbAt'); if (i >= 0 && veil < 0 && grow < 0 && mcs[i].a.open) pos = to = i; } catch (e) { /* 지금 기계에서 시작한다 */ }
    function place() {
      mcs.forEach((x, i) => {
        const d = i - pos, a = Math.abs(d), on = a < 1.700; if (x.el.hidden === on) x.el.hidden = !on;
        const w = walls[i].style; w.visibility = a < 1 ? 'visible' : 'hidden'; w.opacity = Math.max(0, 1 - a);
        if (!on) return;
        x.el.style.transform = 'translate3d(' + (d * step).toFixed(2) + 'px,0,0) scale(' + (1 - 0.13 * Math.min(a, 1)).toFixed(4) + ')'; x.el.style.zIndex = a < 0.5 ? 2 : 1;
        for (const e of x.dims) e.style.opacity = (Math.min(a, 1) * 0.4).toFixed(3);
      });
      const f = clamp(Math.round(pos), 0, mcs.length - 1);
      if (f !== front) { front = f; mcs.forEach((x, i) => x.el.classList.toggle('lb-on', i === f)); [...bar.children].forEach((e, i) => e.classList.toggle('lb-at', i === f)); button(mcs[f]); }
    }
    const ask = (x) => x.n === 99 || (x.a.full && !(H.admin && x.i === cur));      // 플레이 대신 라운드 목록을 연다. 관리자는 마지막에 본 라운드로 바로 간다
    function button(x) {
      const a = x.a; goBtn.className = 'sk-btn' + (a.open ? x.i === cur && !ask(x) ? ' lb-call' : '' : ' lb-shut'); goBtn.setAttribute('aria-disabled', String(!a.open));
      goBtn.innerHTML = !a.open ? SK.ic('lock') + '<span class="fit1">' + (x.n === 99 ? T('스테이지 1~5 인형 {n}/{all}', { n: SEC.met(), all: SEC.total }) : T('{r} 클리어 시 해금', { r: x.n - 1 + '-' + PER })) + '</span>'
        : ask(x) ? '<span class="fit1">' + T('라운드 선택') + '</span>' : SK.ic('play') + '<span>' + T('플레이') + '</span><span class="lb-rn">' + (H.admin ? T('관리자') + ' ' : '') + P.roundName(a.idx) + '</span>';
    }
    const list = (x) => { if (x.n === 99) H.secret(); else H.map(x.n); };
    const no = (x) => { H.pop(0.6); x.el.classList.remove('lb-no2'); void x.el.offsetWidth; x.el.classList.add('lb-no2'); };
    goBtn.addEventListener('click', () => {
      const x = mcs[front]; if (!x.a.open) { no(x); return; }
      if (ask(x)) { list(x); return; }
      x.el.classList.add('lb-dip'); H.go(x.a.idx);      // 막이 내려오는 동안 집게가 내려간다
    });
    const near = () => { const f = Math.round(to); clearTimeout(fillT); fill(mcs[f], true); fillT = setTimeout(() => { fill(mcs[f + 1]); fillT = setTimeout(() => fill(mcs[f - 1]), 250); }, 350); };
    let last = 0;
    function run(t) {      // 프레임이 늦어도 같은 빠르기로 간다(1/60초씩 나눠서 밀어 준다)
      raf = 0; if (drag) { last = 0; return; }
      const n = last ? clamp(Math.round((t - last) / 16.7), 1, 6) : 1; last = t;
      for (let i = 0; i < n; i++) { v = (v + (to - pos) * 0.16) * 0.62; pos += v; }
      if (Math.abs(to - pos) < 0.0008 && Math.abs(v) < 0.0008) { pos = to; v = last = 0; place(); near(); return; }
      place(); raf = requestAnimationFrame(run);
    }
    function goTo(i) { i = clamp(i, 0, mcs.length - 1); if (i !== to) H.pop(1.1); clearTimeout(fillT); to = i; if (!raf) raf = requestAnimationFrame(run); }
    let tapped = null;      // 누른 기계. 손을 뗄 때 창을 열면 뒤따라 오는 click 이 그 창의 단추를 누른다(폰). 그래서 click 에서 연다
    const calm = () => mcs.forEach((x) => x.el.classList.remove('lb-pr'));
    row.addEventListener('pointerdown', (e) => {
      if (drag) return; unveil(); clearTimeout(fillT);
      const hit = e.target.closest('.lb-mc'); if (hit) hit.classList.add('lb-pr');
      tapped = null; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p: pos, t: performance.now(), lx: e.clientX, v: 0, m: 0, hit }; try { row.setPointerCapture(e.pointerId); } catch (x) { /* 없어도 된다 */ }
    });
    row.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const n = performance.now(), dx = e.clientX - drag.x, end = mcs.length - 1; drag.m = Math.max(drag.m, Math.hypot(dx, e.clientY - drag.y)); if (drag.m > 6) calm();
      drag.v = drag.v * 0.5 + (e.clientX - drag.lx) / Math.max(1, n - drag.t) * 0.5; drag.lx = e.clientX; drag.t = n;
      let p = drag.p - dx / step; if (p < 0) p *= 0.3; if (p > end) p = end + (p - end) * 0.3; pos = p; place();
    });
    const up = (e) => {
      if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; calm();
      if (e.type === 'pointercancel') { goTo(Math.round(pos)); return; }
      if (d.m < 6) {      // 누르기: 옆 기계면 그리로, 앞 기계면 라운드 목록
        const x = d.hit && mcs.find((q) => q.el === d.hit); to = Math.round(d.p); if (!raf) raf = requestAnimationFrame(run); if (!x) return;
        if (x.i !== front) goTo(x.i); else if (x.a.open) tapped = x; else no(x); return;
      }
      if (performance.now() - d.t > 90) d.v = 0;      // 멈췄다가 뗐다
      goTo(Math.abs(d.v) > 0.25 ? (d.v < 0 ? Math.floor(pos) + 1 : Math.ceil(pos) - 1) : Math.round(pos)); if (!raf) raf = requestAnimationFrame(run);
    };
    row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
    row.addEventListener('click', (e) => { const x = tapped; tapped = null; if (x) list(x); else if (e.detail === 0 && e.target.closest('.lb-pan')) list(mcs[front]); });      // detail 0 = 화면 읽어 주기로 누른 것
    window.addEventListener('resize', fit);
    let worn = P.me.claw;
    P.me.on(() => { if (worn !== P.me.claw) { worn = P.me.claw; host.querySelectorAll('.lb-hand').forEach((h) => { h.innerHTML = hand(); }); } });
    if (window.ResizeObserver) new ResizeObserver(() => { const b = $('prof').querySelector('b'); if (b) SK.fit(b); }).observe($('prof'));

    function unveil() {
      if (host.hidden) return;
      if (veil >= 0) { const x = mcs[veil]; veil = -1; x.el.classList.remove('lb-veil'); x.el.classList.add('lb-open'); H.pop(2); setTimeout(() => { const c = x.el.querySelector('.lb-cov'); if (c) c.remove(); x.el.classList.remove('lb-open'); }, 1100); }
      if (grow >= 0) { const x = mcs[grow], t = x.el.querySelector('.lb-trk'); grow = -1; if (t) requestAnimationFrame(() => { t.style.setProperty('--f', x.a.c / PER); x.el.classList.add('lb-grow'); }); }
    }
    return {
      show() { fit(); near(); },      // 로비가 보일 때마다
      ready() { mcs.forEach((x) => { if (x.made) x.lv = 0; }); near(); },      // 인형을 구울 수 있게 됐다
      busy: () => !!(drag || raf),      // 움직이는 동안에는 인형을 굽지 않는다
      unveil, goTo, get front() { return mcs[front]; },
    };
  };
})();

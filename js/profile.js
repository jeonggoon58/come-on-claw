'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.skin) return;
  const SK = P.skin, T = P.T;
  Object.assign(P.EN = P.EN || {}, { '기록': 'Records', '프로필 인형': 'Profile Doll', '내 방 인형': 'In My Room', '탑 최고 기록': 'Best Tower' });
  Object.assign(P.JA = P.JA || {}, { '기록': 'きろく', '프로필 인형': 'アイコンの子', '내 방 인형': 'マイルームの子', '탑 최고 기록': 'タワーのベスト' });

  let rareN = 0;
  const RARE = '<svg class="rare" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="pfRare" x1="0" y1="0" x2="1" y2="1"><stop offset=".22" stop-color="#ff5f9e"/><stop offset=".5" stop-color="#a06bff"/><stop offset=".78" stop-color="#1fb9e6"/></linearGradient></defs><path d="M10.500 1.500Q13 8 19.500 10.500 13 13 10.500 19.500 8 13 1.500 10.500 8 8 10.500 1.500z" fill="url(#pfRare)" stroke="#fff" stroke-width="1.400" stroke-linejoin="round"/><path d="M18.500 13.500Q19.600 17.100 23 18.200 19.600 19.300 18.500 22.800 17.400 19.300 14 18.200 17.400 17.100 18.500 13.500z" fill="url(#pfRare)" stroke="#fff" stroke-width="1"/></svg>';
  Object.defineProperty(P, 'rareIcon', { get: () => RARE.replace(/pfRare/g, 'pfRare' + rareN++) });

  const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.52 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  const hang = (x, y, r) => '<path d="M' + x + ' 14V' + (y - r) + '" stroke="#e9b45a" stroke-width="1.400"/><path d="' + star(x, y, r) + '" fill="url(#pfGold)" stroke="#d98f1a" stroke-width="1.600" stroke-linejoin="round"/>';
  const puff = (y, c, L) => '<g fill="' + c + '">' + L.map((q) => '<circle cx="' + q[0] + '" cy="' + (y + q[1]) + '" r="' + q[2] + '"/>').join('') + '<rect x="16" y="' + (y + 6) + '" width="300" height="60"/></g>';
  const WIN = 'M17 204V80Q17 15 88 15H244Q315 15 315 80V204Z';
  const SCENE = '<svg class="pf-bg" viewBox="0 0 332 196" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
    '<linearGradient id="pfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1f72"/><stop offset=".6" stop-color="#5b43ad"/><stop offset="1" stop-color="#9a78dc"/></linearGradient>' +
    '<linearGradient id="pfGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe88c"/><stop offset="1" stop-color="#ffb92a"/></linearGradient>' +
    '<linearGradient id="pfPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fb9"/><stop offset="1" stop-color="#e8508c"/></linearGradient>' +
    '<linearGradient id="pfTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffe2c4"/></linearGradient>' +
    '<radialGradient id="pfGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>' +
    '<pattern id="pfWall" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#ffdce8"/><rect width="13" height="26" fill="#ffd0e0"/></pattern><clipPath id="pfClip"><path d="' + WIN + '"/></clipPath></defs>' +
    '<rect width="332" height="196" fill="url(#pfWall)"/><path d="' + WIN + '" fill="url(#pfSky)"/><g clip-path="url(#pfClip)">' +
    '<path d="M84 40A25 25 0 1 0 104 76A21 21 0 1 1 84 40Z" fill="#ffe4a6"/>' +
    '<g fill="#ffe9b8"><circle cx="52" cy="58" r="1.700"/><circle cx="122" cy="98" r="1.500"/><circle cx="214" cy="84" r="1.700"/><circle cx="292" cy="92" r="1.500"/><circle cx="58" cy="112" r="1.400"/><circle cx="196" cy="34" r="1.500"/><path d="M286 48l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M36 86l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/></g>' +
    '<ellipse cx="166" cy="104" rx="92" ry="74" fill="url(#pfGlow)"/>' + hang(128, 40, 9) + hang(222, 52, 11) + hang(258, 34, 8) +
    puff(142, '#8265cc', [[30, 4, 17], [62, 0, 21], [98, 6, 18], [132, 2, 20], [170, 5, 19], [206, 0, 21], [240, 6, 18], [274, 1, 21], [306, 5, 17]]) + puff(162, '#b59be8', [[22, 4, 17], [54, 5, 18], [84, 0, 20], [120, 6, 17], [214, 6, 17], [248, 0, 20], [280, 5, 18], [310, 4, 17]]) +
    '<g><ellipse cx="66" cy="180" rx="37" ry="8" fill="#8f74cf"/><path d="M31 174V200H101V174Z" fill="#a98de0"/><ellipse cx="66" cy="174" rx="35" ry="8" fill="url(#pfTop)"/><ellipse cx="266" cy="180" rx="37" ry="8" fill="#8f74cf"/><path d="M231 174V200H301V174Z" fill="#a98de0"/><ellipse cx="266" cy="174" rx="35" ry="8" fill="url(#pfTop)"/></g></g>' +
    '<path d="' + WIN + '" fill="none" stroke="#e9b48f" stroke-width="16"/><path d="' + WIN + '" fill="none" stroke="#fff4e4" stroke-width="12.500"/><path d="' + WIN + '" fill="none" stroke="#ff9dbb" stroke-width="2" stroke-dasharray="7 5"/>' +
    '<path d="M98 160V204H234V160Z" fill="url(#pfPink)"/><path d="M98 162Q98 175 166 175T234 162V168Q234 181 166 181T98 168Z" fill="#c93a78" opacity=".5"/><ellipse cx="166" cy="160" rx="68" ry="13.500" fill="#f2b98e"/><ellipse cx="166" cy="157" rx="68" ry="13.500" fill="url(#pfTop)"/><ellipse cx="166" cy="157" rx="52" ry="9" fill="none" stroke="#ffb7cd" stroke-width="1.600" stroke-dasharray="5 4"/></svg>';

  const tile = (x) => '<div class="pf-t"><i>' + x[0] + '</i><span><small class="fit1">' + T(x[2]) + '</small><b class="fit1">' + x[1] + '</b></span>' + (x[3] === null ? '' : '<u class="u-bar"><u style="width:' + Math.min(100, x[3] * 100).toFixed(1) + '%"></u></u>') + '</div>';
  P.profile = {
    html(o) {
      const l = o.lv, g = o.gift;
      return '<div class="pf-hero">' + SCENE + o.side.map((p, i) => '<span class="pf-d s' + i + '">' + p + '</span>').join('') + '<span class="pf-d me">' + o.me + '</span>' +
        '<button type="button" class="pf-name" data-a="name" aria-label="' + T('닉네임 변경') + '"><b class="fit1">' + o.name + '</b>' + SK.ic('deco') + '</button></div>' +
        '<div class="pf-lv"><span class="pf-m"><small>Lv.</small><b>' + l.lv + '</b></span><span class="pf-x"><span><b class="fit1">' + o.rank + '</b><em>' + l.x + '/' + l.need + '</em></span><i class="u-bar"><u style="width:' + (l.x / l.need * 100).toFixed(1) + '%"></u></i></span>' +
        '<span class="pf-g"><small>Lv.' + (l.lv + 1) + '</small><span>' + P.store.coin + g.gold + (g.item ? P.store.icon(g.item) : '') + '</span></span></div>' +
        SK.bar([['log', T('기록')], ['face', T('프로필 인형')]], o.tab, (v) => 'data-mt="' + v + '"') +
        '<div class="u-list pf-log"' + (o.tab === 'log' ? '' : ' hidden') + '>' + o.log.map(tile).join('') + '</div>' +
        '<div class="u-list u-grid me-f" style="--c:5"' + (o.tab === 'face' ? '' : ' hidden') + '>' + (o.faces || '<p class="u-note pf-no">' + T('아직 뽑은 인형이 없습니다') + '</p>') + '</div>';
    },
    CLAW: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4V20" stroke="#8a62d8" stroke-width="5" stroke-linecap="round"/><path d="M26 30Q9 33 13 53L21 58M38 30Q55 33 51 53L43 58M32 32V56" fill="none" stroke="#6b4a9e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 30Q9 33 13 53L21 58M38 30Q55 33 51 53L43 58M32 32V56" fill="none" stroke="#e9dcff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="25" r="11" fill="#ff5f9e" stroke="#b51e5f" stroke-width="2"/><path d="M25 21q2-4 6-4" stroke="#fff" stroke-width="2.600" stroke-linecap="round" fill="none"/></svg>',
    FLAG: '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="22" cy="57" rx="14" ry="4" fill="#d9c4ea"/><path d="M20 7V56" stroke="#6b4a9e" stroke-width="5" stroke-linecap="round"/><path d="M22 10Q36 4 44 11T59 11V35Q50 41 42 35T22 35Z" fill="#ff72aa" stroke="#b51e5f" stroke-width="2" stroke-linejoin="round"/><path d="' + star(40, 23, 8) + '" fill="#ffe487"/></svg>',
  };
})();

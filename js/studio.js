'use strict';
(function () {
  const L = window.LOADING, KEY = 'pocketCrane.studio', LEAST = 2500, MOST = 3600, OUT = 450;
  const ART = `
    <div class="st-stage"><svg class="st-abs st-dots" viewBox="0 0 800 520" fill="#f4e3ff"><g opacity=".55"><circle cx="248" cy="262" r="1.1"/><circle cx="302" cy="214" r=".8"/><circle cx="356" cy="246" r="1.3"/><circle cx="441" cy="206" r=".9"/><circle cx="506" cy="238" r="1.2"/><circle cx="562" cy="292" r=".8"/><circle cx="228" cy="352" r=".8"/><circle cx="548" cy="196" r="1"/></g><g opacity=".32"><circle cx="276" cy="300" r=".9"/><circle cx="398" cy="186" r=".9"/><circle cx="470" cy="270" r=".8"/><circle cx="534" cy="330" r="1"/><circle cx="330" cy="176" r=".8"/><circle cx="120" cy="240" r="1"/><circle cx="160" cy="330" r=".8"/><circle cx="650" cy="250" r="1"/><circle cx="690" cy="340" r=".8"/><circle cx="610" cy="180" r=".9"/><circle cx="390" cy="90" r="1"/><circle cx="260" cy="110" r=".9"/><circle cx="520" cy="100" r=".8"/></g></svg>
    <div class="st-abs st-dawn"></div><div class="st-abs st-rise"><div class="st-abs st-halo"></div><svg class="st-abs st-moon" viewBox="0 0 336 336"><defs><radialGradient id="st-gold" cx=".4" cy=".28" r=".82"><stop offset="0" stop-color="#fff4d2"/><stop offset=".32" stop-color="#ffe3a1"/><stop offset=".66" stop-color="#fbc568"/><stop offset="1" stop-color="#e58f48"/></radialGradient><filter id="st-s1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><filter id="st-s2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter><clipPath id="st-disc"><circle cx="168" cy="168" r="168"/></clipPath></defs>
    <circle cx="168" cy="168" r="168" fill="url(#st-gold)"/><g clip-path="url(#st-disc)" fill="#d98a45"><path filter="url(#st-s2)" opacity=".3" d="M40 96C70 50 130 42 170 62C206 50 262 66 280 110C292 150 262 178 226 168C196 162 184 140 160 140C130 150 136 196 104 214C66 226 32 190 30 150C30 128 32 110 40 96Z"/><g filter="url(#st-s1)" opacity=".17"><path d="M82 84C96 62 126 56 144 70C160 80 158 102 146 114C132 126 112 124 100 132C90 146 96 164 84 180C72 196 50 188 44 168C38 148 46 134 56 122C66 110 72 100 82 84Z"/><path d="M176 78C188 64 210 66 218 80C224 92 220 100 230 108C246 112 262 120 264 138C264 156 246 162 232 154C222 146 216 134 204 128C188 122 172 112 170 98C170 90 172 84 176 78Z"/><path d="M262 82C272 78 284 86 284 96C282 106 268 106 262 98C258 92 258 86 262 82Z"/><path d="M104 196C118 184 142 188 146 204C148 222 128 234 112 226C98 220 94 206 104 196Z"/><path d="M238 172C250 168 262 178 260 192C256 204 242 202 236 192C232 184 232 176 238 172Z"/></g></g></svg>
    </div><svg class="st-abs st-cloud st-c1" viewBox="0 0 300 40"><defs><linearGradient id="st-cl"><stop offset="0" stop-color="#3a1b5e"/><stop offset=".5" stop-color="#5d2c66"/><stop offset="1" stop-color="#7a3f63"/></linearGradient></defs>
    <g fill="url(#st-cl)"><path opacity=".8" d="M0 16C58 15 96 9 142 10C196 10 246 14 300 15C250 17.500 206 18 160 18.500C104 20 54 18 0 16Z"/><path opacity=".55" d="M70 25C112 23 138 21.500 168 22.500C196 23 218 24 246 25C214 26.500 190 27 164 27C132 27.500 104 26.500 70 25Z"/></g></svg>
    <svg class="st-abs st-cloud st-c2" viewBox="0 0 300 40"><defs><linearGradient id="st-cr"><stop offset="0" stop-color="#7a3f63"/><stop offset=".5" stop-color="#4f2563"/><stop offset="1" stop-color="#35185a"/></linearGradient></defs>
    <g fill="url(#st-cr)"><path opacity=".85" d="M0 20C52 19 92 12.500 148 13C206 13 250 18 300 20C248 22.500 200 24 150 23.500C98 24 50 22 0 20Z"/><path opacity=".5" d="M58 9C88 8 108 6.500 132 7C156 7 176 8 198 9C174 10.200 152 10.600 130 10.500C104 10.600 82 10 58 9Z"/></g></svg>
    <div class="st-wide st-mist"></div><svg class="st-wide st-g1" viewBox="0 -32 1800 162" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="st-f1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="80"><stop offset="0" stop-color="#1b0d35"/><stop offset="1" stop-color="#31174f"/></linearGradient></defs>
    <path fill="url(#st-f1)" d="M0 -10C150 -16 260 0 420 1C560 2 640 7 900 7C1160 7 1240 2 1380 -2C1540 -6 1660 -18 1800 -10V300H0Z"/></svg>
    <div class="st-abs st-pool"></div><svg class="st-wide st-g2" viewBox="0 -32 1800 182" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="st-f2" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="110"><stop offset="0" stop-color="#1c0e37"/><stop offset="1" stop-color="#2a1448"/></linearGradient></defs>
    <path fill="url(#st-f2)" d="M0 -20C160 -30 300 -24 460 -12C560 -4 640 -8 720 -2C800 4 850 14 930 16C1000 18 1050 12 1130 16C1290 22 1500 -12 1800 -24V300H0Z"/></svg>
    <svg class="st-wide st-g3" viewBox="0 -32 1800 222" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="st-f3" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="150"><stop offset="0" stop-color="#150a2c"/><stop offset="1" stop-color="#1e0f3a"/></linearGradient></defs>
    <path fill="url(#st-f3)" d="M0 30C200 40 420 44 620 40C720 38 800 32 880 22C950 14 1010 2 1090 -4C1240 -16 1500 -6 1800 10V300H0Z"/></svg>
    <div class="st-abs st-base"></div><svg class="st-wide st-g4" viewBox="0 -32 1800 332" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="st-f4" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="160"><stop offset="0" stop-color="#110a29"/><stop offset="1" stop-color="#0f0926"/></linearGradient></defs>
    <path fill="url(#st-f4)" d="M0 -10C240 -24 460 -22 660 -6C780 4 860 22 980 28C1180 36 1480 18 1800 0V300H0Z"/></svg>
    <div class="st-abs st-word"><svg class="st-dark" viewBox="0 0 341 100" fill="#180c30"><defs><linearGradient id="st-cream" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="102"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f6dcb8"/></linearGradient><linearGradient id="st-tailg" gradientUnits="userSpaceOnUse" x1="205" y1="66" x2="255" y2="122"><stop offset="0" stop-color="#ffdf98"/><stop offset="1" stop-color="#f7b352"/></linearGradient><path id="st-J" d="M28 0H42V66C42 90 32 101.500 16 101.500C7.500 101.500 2 97 0 89C4 94 9 96 14.500 96C24.500 96 28 86 28 68Z"/><path id="st-E" d="M72 0H117V5.500H86V44.600H110V50.100H86V94.500H119V100H72Z"/><path id="st-T" d="M209 70A32 32 0 0 0 257 112A45 45 0 0 1 209 70Z"/><mask id="st-cut" maskUnits="userSpaceOnUse" x="130" y="-10" width="140" height="140"><rect x="130" y="-10" width="140" height="140" fill="#fff"/><use href="#st-T" fill="#000" stroke="#000" stroke-width="7" stroke-linejoin="round"/></mask><path id="st-Q" fill-rule="evenodd" d="M139 50A51.500 51.500 0 1 1 242 50A51.500 51.500 0 1 1 139 50ZM153.710 51.620A41.250 41.250 0 1 0 236.210 51.620A41.250 41.250 0 1 0 153.710 51.620Z"/><path id="st-N" d="M273 0H289.500L335.500 76V0H341V100H334L278.500 9V100H273Z"/></defs>
    <use href="#st-J"/><use href="#st-E"/><use href="#st-Q" mask="url(#st-cut)"/><use href="#st-N"/></svg>
    <svg class="st-dtail" viewBox="0 0 341 100" fill="#180c30"><use href="#st-T"/></svg>
    <svg class="st-warm st-wJ" viewBox="0 0 341 100" fill="#ffc47a"><use href="#st-J"/></svg>
    <svg class="st-warm st-wE" viewBox="0 0 341 100" fill="#ffc47a"><use href="#st-E"/></svg>
    <svg class="st-warm st-wQ" viewBox="0 0 341 100" fill="#ffc47a"><use href="#st-Q" mask="url(#st-cut)"/></svg>
    <svg class="st-warm st-wN" viewBox="0 0 341 100" fill="#ffc47a"><use href="#st-N"/></svg>
    <svg class="st-lit st-lJ" viewBox="0 0 341 100" fill="url(#st-cream)"><use href="#st-J"/></svg>
    <svg class="st-lit st-lE" viewBox="0 0 341 100" fill="url(#st-cream)"><use href="#st-E"/></svg>
    <svg class="st-lit st-lQ" viewBox="0 0 341 100" fill="url(#st-cream)"><use href="#st-Q" mask="url(#st-cut)"/></svg>
    <svg class="st-lit st-lN" viewBox="0 0 341 100" fill="url(#st-cream)"><use href="#st-N"/></svg>
    <svg class="st-tail" viewBox="0 0 341 100" fill="url(#st-tailg)"><use href="#st-T"/></svg>
    </div></div><div class="st-abs st-veil"></div>`;
  let el = null, t0 = 0, ready = false;      // t0: 화면에 처음 그려진 때. 처음 켤 때는 파일을 읽느라 늦게 그려질 수 있다

  function fresh() {
    if (/[?&](at|hold)=/.test(location.search)) return false;
    const now = Date.now(), nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type; let was = 0, led = null;
    try { was = +sessionStorage.getItem(KEY) || 0; led = sessionStorage.getItem('pocketCrane.cover'); sessionStorage.setItem(KEY, now); } catch (e) { /* 적지 못하면 켤 때마다 나온다 */ }
    return !led && (!was || (nav === 'reload' && now - was > 20000));      // 직접 새로 고치면 다시 켠 것으로 본다. 게임이 스스로 다시 연 것은 아니다
  }
  function away() {
    if (!el) return;
    const e = el; el = null;
    L.step(); if (ready) L.drop();
    e.className = 'st-out'; setTimeout(() => e.remove(), OUT);
  }
  const leave = () => setTimeout(away, Math.max(0, LEAST - (performance.now() - t0)));
  function boot() {
    if (!L || !fresh()) return;
    el = document.createElement('div'); el.id = 'studio'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'JEQN'); el.innerHTML = ART;
    document.getElementById('app').prepend(el);
    L.stand(() => { ready = true; if (t0) leave(); });
    requestAnimationFrame(() => requestAnimationFrame(() => { t0 = performance.now(); setTimeout(away, MOST); if (ready) leave(); }));
    el.addEventListener('pointerup', () => { if (t0 && performance.now() - t0 > 500) away(); });
  }
  window.STUDIO = { boot };
})();

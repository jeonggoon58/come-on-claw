'use strict';
window.PC = (() => {
  const $ = (id) => document.getElementById(id);
  function fail(msg, detail) {
    const el = $('loading'), T = window.PC.T;
    el.innerHTML = '<div class="failbox">' + msg + '</div>';
    if (detail) {
      const d = document.createElement('div');
      d.className = 'errtext';
      d.textContent = detail;
      el.appendChild(d);
    }
    el.hidden = false;
  }

  const CFG = {
    gravity: 120,
    friction: 0.5,       // 인형끼리·인형과 바닥의 버티는 마찰 계수. 0.5 면 수직에서 약 27° 기운 자리까지 얹혀 있다.
    railSpeed: 26,      // 조이스틱을 끝까지 기울였을 때 이동 속도 (v0.4.21: 20 → 26. 살짝 기울였을 때는 전과 같다: input.js 의 곡선)
    dropSpeed: 24,
    riseSpeed: 18,       // 인형을 든 집게의 상승 속도
    returnSpeed: 15,     // 인형을 든 집게가 출구로 돌아오는 속도
    riseSpeedEmpty: 30,   // 빈 집게(헛집었거나 놓친 뒤)의 상승 속도 (v0.4.21)
    returnSpeedEmpty: 30, // 빈 집게가 출구로 돌아오는 속도 (v0.4.21)
    swayK: 40,           // 집게 흔들림 복원력 (클수록 빨리 흔들림)
    swayC: 2.6,          // 흔들림 감쇠 (클수록 빨리 멈춤)
    swayGain: 0.5,       // 인형을 든 채 돌아올 때 출발·정지로 흔들리는 정도
    swayGainMove: 0.4,   // 손으로 옮길 때 흔들리는 정도 (v0.4.21: 26 × 0.4 ≈ 20 × 0.5. 끝까지 밀다 멈췄을 때의 흔들림이 전과 같게)
    swayGainEmpty: 0.12, // 빈 집게가 돌아올 때 흔들리는 정도 (v0.4.21: 빨리 돌아온 만큼 흔들림이 남아 다음 조준을 방해하지 않게 작게)
    throwGain: 0.35,     // 미끄러질 때 진행 방향으로 던져지는 정도 (0.35 면 떨어지는 동안 약 2cm 더 나아간다)
    aimRange: 1.1,       // 조준 허용 범위. 중심에서 (인형 반지름 × 이 값)만큼 벗어나면 잡는 힘 0
    minHold: 0.15,       // 이보다 약하게 잡히면 아예 못 잡음
    carryBase: 0.6,      // 운반 비율 = carryBase + (잡은 힘 - 무게) * carryScale, 1 이상이면 끝까지.
    carryScale: 2,
    startCoins: 10,
    dollCount: 10,
    refillBelow: 4,      // 남은 인형이 이보다 적으면 보충
    refillCount: 6,
    calmV: 8,            // 집게로 건드린 뒤(state.calm) 잠든 인형은 이보다 빠르게 부딪쳐 와야 밀린다(cm/s)
    wakeTouch: 3,
  };

  const TYPES = [
    { id: 'chick', name: '삐아리', icon: '🐥', r: 3.2,  weight: 0.20, pick: 3, trait: 'active', trick: '날갯짓',   color: '#ffd84d', belly: '#fff3b8' },
    { id: 'bunny', name: '토실이',   icon: '🐰', r: 3.7,  weight: 0.30, pick: 3, trait: 'shy',    trick: '귀 춤',    color: '#ffb3cf', belly: '#ffe6ef' },
    { id: 'cat',   name: '꾹냥이',   icon: '🐱', r: 3.85, weight: 0.35, pick: 3, trait: 'prank',  trick: '공중제비', color: '#ffb066', belly: '#ffe4c8' },
    { id: 'bear',  name: '포곰이',   icon: '🐻', r: 4.15, weight: 0.45, pick: 2, trait: 'calm',   trick: '기지개',   color: '#c98b5e', belly: '#f1d5ba' },
    { id: 'frog',  name: '개굴왕자', icon: '🐸', r: 4.8,  weight: 0.65, pick: 1, trait: 'active', trick: '높이뛰기', color: '#7fd36b', belly: '#dcf6cd' },
  ];
  const TRAITS = {
    active: { name: '활발',       act: '깡충거리기',    color: '#ff8a3d' },
    shy:    { name: '수줍음',     act: '얼굴 가리기',   color: '#e86aa6' },
    prank:  { name: '장난꾸러기', act: '몰래 다가가기', color: '#8a6cff' },
    calm:   { name: '느긋',       act: '꾸벅꾸벅 졸기', color: '#35a89c' },
  };
  const MILESTONES = [
    { n: 1,  label: (t, known) => window.PC.T('기본 행동 · {x}', { x: known ? TRAITS[t.trait].act : '???' }) },
    { n: 2,  label: () => window.PC.T('터치 인사') },
    { n: 5,  label: (t, known) => window.PC.T('개인기 · {x}', { x: known ? t.trick : '???' }) },
    { n: 10, label: () => window.PC.T('특별 행동') },
  ];
  function nextMilestone(n) {
    for (const m of MILESTONES) if (n < m.n) return m;
    return null;
  }
  function winNote(t, n) {
    const T = window.PC.T;
    if (n === 1) return T('도감 등록!');
    for (const m of MILESTONES) if (m.n === n) return T('해금 · {x}', { x: m.label(t, true) });
    const next = nextMilestone(n);
    return next ? T('다음 해금까지 {n}개', { n: next.n - n }) : T('{n}개째', { n });
  }

  const XW = 16, ZW = 13;                 // 유리 안쪽 반폭(좌우)·반깊이(앞뒤)
  const CH_X = -5, CH_Z = 2;              // 출구 구멍: x < CH_X 이고 z > CH_Z 인 앞쪽 왼편 구석
  const FENCE_T = 0.8, FENCE_H = 6;       // 출구를 두른 칸막이의 두께와 높이
  const OX = XW + 1.5, OZ = ZW + 1.5;     // 기계 바깥 치수
  const TOP_Y = 42, RAIL_Y = 40, REST_Y = 30;
  const HOME = { x: -10.5, z: 7.9 };      // 출구 위 (집게가 쉬는 자리)
  const GX_MIN = -XW + 3, GX_MAX = XW - 3, GZ_MIN = -ZW + 3, GZ_MAX = ZW - 3;   // 레일 이동 범위
  const HUB_MIN_X = -XW + 2, HUB_MAX_X = XW - 2, HUB_MIN_Z = -ZW + 2, HUB_MAX_Z = ZW - 2;
  const TIP_DY = 6.5;                     // 집게 중심에서 집게 끝까지의 높이 차
  const HUB_B = 1.4;                      // 집게 몸통 바닥까지의 높이 차
  const OPEN = 5.2, CLOSED = 1.5, TIP_R = 0.55;
  const TIP_LIM_X = XW - TIP_R, TIP_LIM_Z = ZW - TIP_R;
  const DIRS = [
    { x: 0, z: -1 },
    { x: Math.cos(Math.PI / 6), z: 0.5 },
    { x: -Math.cos(Math.PI / 6), z: 0.5 },
  ];
  const FLOOR = [
    { x0: CH_X, x1: XW + 5, y0: -12, y1: 0, z0: -ZW - 5, z1: ZW + 5 },
    { x0: -XW - 5, x1: CH_X, y0: -12, y1: 0, z0: -ZW - 5, z1: CH_Z },
  ];
  const FENCE = [
    { x0: CH_X, x1: CH_X + FENCE_T, y0: -12, y1: FENCE_H, z0: CH_Z - FENCE_T, z1: ZW + 5 },
    { x0: -XW - 5, x1: CH_X + FENCE_T, y0: -12, y1: FENCE_H, z0: CH_Z - FENCE_T, z1: CH_Z },
  ];
  const STEP = 1 / 120;
  const SAVE_KEY = 'pocketCrane.v1';      // 2D 판과 같은 저장 형식 (코인·획득 수 그대로 이어짐)
  const MAX_HAVE = 9999;                  // 저장에서 읽는 획득 수의 상한 (인형 칸 이름표 "× n" 이 넘치지 않게)

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const rand = (a, b) => a + Math.random() * (b - a);

  const state = {
    phase: 'idle',       // idle → drop → close → rise → return → release → open → idle
    time: 0, timer: 0,
    gx: HOME.x, gz: HOME.z,          // 레일 위 이동 장치의 위치
    pvx: 0, pvz: 0,                  // 직전 이동 속도 (흔들림 계산용)
    sx: 0, sz: 0, svx: 0, svz: 0,    // 집게 흔들림 (좌우·앞뒤)
    clawY: REST_Y, spread: OPEN, spreadFrom: OPEN,
    held: null, ox: 0, oy: 0, oz: 0,
    slipMode: 'none',    // none | secure | rise | lateral
    carryF: 1, grabY: 0, retLen: 0, slipLen: 0,
    fenceHit: false,
    empty: false,        // 출구 위에 빈손으로 돌아왔는지 (v0.4.21: 그러면 놓기·벌리기를 짧게 한다)
    slipAt: -1e9,        // 인형을 놓친 때(state.time, 초). 그 뒤 1.5초 동안은 보충을 시작하지 않는다 (v0.4.21, claw.js checkWins)
    armHit: false,      // 하강이 위팔이 인형에 얹혀서 멈췄는지 (헛집었을 때 알림 문구를 고르는 데만 쓴다)
    guard: 0,           // 인형 보충 중에는 칸막이를 높게 쳐서 공짜로 출구에 굴러들지 않게 한다
    queue: 0, spawnT: 0, // 아직 떨어뜨리지 않은 보충 인형 수
    coins: CFG.startCoins,
    free: false,         // 코인을 쓰지 않는 판(주문 시험판이 켠다. v0.4.22): claw.js 의 tryGrab 이 충전·차감·저장을 건너뛰고, ui.js 는 코인 0 이어도 "잡기"로 보여 준다. 저장하지 않는다
    collection: {},
    saveFailed: false,   // 마지막 저장이 실패했는지 (저장소를 못 쓰는 환경. 게임은 계속된다)
    badSave: null,       // 못 읽은 저장 글자. 'pocketCrane.v1.bad' 에 옮겨 적는 데 성공하면 비운다(그 전에는 원본을 덮어쓰지 않는다)
    loadFailed: false,   // 시작할 때 저장소를 읽지 못했는지. 그런 실행에서는 저장도 하지 않는다(못 읽은 기존 기록을 덮어쓰지 않으려고)
    saves: 0,            // 이번 실행에서 저장에 성공한 횟수 (측정 표시가 읽는다)
    saveWarned: false,   // 저장 실패 안내를 이미 띄웠는지 (claw.js 가 이번 실행에서 한 번만 띄운다)
    toastT: 0, popupT: 0,
    dex: null,           // 도감이 열려 있으면 { i: 인형 번호 }. 열려 있는 동안 게임은 멈춘다
    paused: false,       // 일시정지(v0.4.23, 주문 메뉴가 켠다). 도감처럼 main.js 가 물리·집게를 멈추고, input.js·claw.js 가 게임 키와 잡기를 안 받는다. 저장하지 않는다
    dexClosedAt: -1e9,   // 도감을 닫은 때(ms). v0.4.28: 처음 값이 0 이라 페이지를 연 지 0.3초 안의 첫 잡기가 거절됐다(자동 시험 캡처에서 확인). "닫은 적 없음"으로 시작한다
    refillAt: -1e9,      // 코인을 충전한 때(ms). 그 뒤 0.3초 동안은 잡기를 받지 않는다 (v0.4.20: 코인 0 에서 연타하면 충전 직후 바로 한 판이 시작됐다)
  };
  const dolls = [];
  const tips = [0, 1, 2].map(() => ({ x: 0, y: 0, z: 0, fold: 0, ex: 0, ey: 0, ez: 0, ux: 0, uy: 0, uz: 0 }));
  const view = { az: 0, target: 0 };   // 카메라 방위각: 0 = 정면, π/2 = 오른쪽 옆

  function num(v) {
    if (typeof v === 'string' && v.trim() !== '') v = Number(v);
    return typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : null;
  }
  function parseSave(raw) {
    let s = null;
    try { s = JSON.parse(raw); } catch (e) { return null; }
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    const out = { coins: null, collection: {} };
    const c = num(s.coins);
    if (c !== null) out.coins = clamp(c, 0, 999);
    const col = s.collection;
    if (col && typeof col === 'object') {
      for (const t of TYPES) {
        const n = num(col[t.id]);
        if (n !== null && n > 0) out.collection[t.id] = Math.min(n, MAX_HAVE);
      }
    }
    return out;
  }
  function load(store, st) {
    st = st || state;
    let raw = null;
    try { raw = (store || localStorage).getItem(SAVE_KEY); } catch (e) { st.loadFailed = true; return; }
    const s = parseSave(raw);
    if (!s) {
      if (typeof raw === 'string' && raw !== '') st.badSave = raw;
      return;
    }
    if (s.coins !== null) st.coins = s.coins;
    for (const id in s.collection) st.collection[id] = s.collection[id];
    try {      // v0.4.36: 모르는 종류(새 화면에서 뽑은 인형)는 옆에 들고 있다가 save 가 그대로 돌려 적는다
      const c = JSON.parse(raw).collection;
      for (const id in c) if (typeof c[id] === 'number' && c[id] > 0 && !TYPES.some((t) => t.id === id)) (st.others = st.others || {})[id] = c[id];
    } catch (e) { /* 위에서 이미 읽은 글자라 오지 않는다 */ }
  }
  function save(store, st) {
    st = st || state;
    if (st.loadFailed) { st.saveFailed = true; return false; }
    try {
      const box = store || localStorage, col = Object.assign({}, st.others, st.collection);
      for (const id in st.ghost) if ((col[id] -= st.ghost[id]) <= 0) delete col[id];      // 관리자 모드로 앞질러 간 라운드에서 뽑은 것은 적지 않는다(round_moon.js)
      if (st.badSave) {
        box.setItem(SAVE_KEY + '.bad', st.badSave);
        if (box.getItem(SAVE_KEY + '.bad') !== st.badSave) throw new Error('backup');
        st.badSave = null;
      }
      box.setItem(SAVE_KEY, JSON.stringify({ coins: st.coins, collection: col }));
      st.saveFailed = false;
      st.saves = (st.saves || 0) + 1;
      return true;
    } catch (e) {
      st.saveFailed = true;
      return false;
    }
  }
  const have = (t) => state.collection[t.id] || 0;

  const VERSION = '0.9.1';

  return {
    VERSION, $, fail, CFG, TYPES, TRAITS, MILESTONES, nextMilestone, winNote,
    XW, ZW, CH_X, CH_Z, FENCE_T, FENCE_H, OX, OZ, TOP_Y, RAIL_Y, REST_Y, HOME,
    GX_MIN, GX_MAX, GZ_MIN, GZ_MAX, HUB_MIN_X, HUB_MAX_X, HUB_MIN_Z, HUB_MAX_Z,
    TIP_DY, HUB_B, OPEN, CLOSED, TIP_R, TIP_LIM_X, TIP_LIM_Z, DIRS, FLOOR, FENCE, STEP,
    clamp, lerp, rand, state, dolls, tips, view, load, save, parseSave, SAVE_KEY, have,
    lang: 'ko', TD: (o) => o, T: (s, v) => v ? s.replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m) : s,
  };
})();

'use strict';
(async () => {
  const P = window.PC;
  const $ = (id) => document.getElementById(id);
  const loading = $('loading');
  const lx = (s, v) => P && P.T ? P.T(s, v) : s;      // 화면 글자 (lang.js). T 는 아래에서 시간 이름으로 쓴다
  function fail(msg, detail) {
    const top = document.querySelector('#hud a');
    const href = top ? top.getAttribute('href') : 'index.html', label = top ? top.textContent : lx('뒤로');
    loading.innerHTML = '<div class="failbox">' + msg + '<br><a href="">' + lx('다시 열기') + '</a>' + (label === lx('다시 열기') ? '' : '<br><a href="' + href + '">' + label + '</a>') + '</div>';
    if (detail) {
      if (window.OOPS) OOPS.note(detail);
      const d = document.createElement('div');
      d.className = 'errtext';
      d.textContent = detail;
      loading.appendChild(d);
    }
    loading.hidden = false;
  }
  if (!P || typeof P.initDolls !== 'function') { fail(lx('게임 파일을 읽지 못했습니다')); return; }
  const { TYPES, TRAITS, clamp } = P;

  const SOURCES = [
    'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js',
    'https://unpkg.com/three@0.160.0/build/three.module.js',
    new URL('vendor/three.module.js', document.baseURI).href,
  ];
  const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
  let THREE = null;
  for (const src of SOURCES) {
    try { THREE = await Promise.race([import(src), timeout(15000)]); break; } catch (e) { /* 다음 주소 시도 */ }
  }
  if (!THREE || !THREE.WebGLRenderer) {
    fail(lx('게임을 불러오지 못했습니다<br>인터넷 연결을 확인하세요'));
    return;
  }

  try {
    start();
  } catch (e) {
    fail(lx('오류가 발생했습니다'), (e && e.message) || String(e));
  }

  function start() {
    const canvas = $('room'), stage = $('stage');
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    } catch (e) {
      fail(lx('이 기기에서는 실행할 수 없습니다'));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa796cc);   // v0.6.2: 벽 위로 살짝 보이는 빈 곳. 어두운 띠로 보여 천장처럼 밝은 보라로
    const camera = new THREE.PerspectiveCamera(40, 1, 5, 400);

    scene.add(new THREE.HemisphereLight(0xfff4ea, 0xcbb6e8, 1.5));
    const sun = new THREE.DirectionalLight(0xfff1e0, 1.4);
    sun.position.set(-18, 60, 35);
    sun.target.position.set(0, 0, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const RS = P.roomSize || null, wide = () => { const sx = RS ? RS.RX + 12 : 38; sun.shadow.camera.left = -sx; sun.shadow.camera.right = sx; sun.shadow.camera.updateProjectionMatrix(); };
    wide();
    sun.shadow.camera.top = RS ? 56 : 52; sun.shadow.camera.bottom = RS ? -50 : -34;
    sun.shadow.camera.near = 10; sun.shadow.camera.far = 140;
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target);

    const std = (color, rough, metal) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal || 0 });
    const SPH = new THREE.SphereGeometry(1, 20, 14);
    const CONE = new THREE.ConeGeometry(1, 1, 12);
    function box(x0, x1, y0, y1, z0, z1, mat) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      scene.add(m);
      return m;
    }

    const RX = RS ? RS.RX : 30, RZ0 = -20, RZ1 = 24, WALL_H = 44;
    let decorated = false;
    if (P.buildRoom) {
      try { P.buildRoom({ THREE, scene, RX, Z0: RZ0, Z1: RS ? 74 : 60, H: WALL_H }); decorated = true; }
      catch (e) { const el = $('err'); if (el) { el.textContent = lx('방 장식을 불러오지 못했습니다: ') + ((e && e.message) || e); el.hidden = false; } }
    }
    if (!decorated) plainRoom();
    function plainRoom() {
    const wall = std(0xf6dfe9, 0.95), trim = std(0xfffaf2, 0.8), wood = std(0xe9c9a4, 0.85);
    box(-RX, RX, -2, 0, RZ0, RZ1, wood).receiveShadow = true;                 // 바닥
    box(-RX - 1.5, RX + 1.5, -2, WALL_H, RZ0 - 1.5, RZ0, wall).receiveShadow = true;   // 뒷벽
    box(-RX - 1.5, -RX, -2, WALL_H, RZ0, RZ1, wall);                          // 왼쪽 벽
    box(RX, RX + 1.5, -2, WALL_H, RZ0, RZ1, wall);                            // 오른쪽 벽
    box(-RX, RX, 0, 2, RZ0, RZ0 + 0.4, trim);                                 // 걸레받이
    box(5, 23, 25, 26.2, RZ0, RZ0 + 5, wood).castShadow = true;               // 선반
    for (const [rad, y, color] of [[19, 0.06, 0xbfe3d8], [15.5, 0.1, 0xe4f5ee]]) {   // 둥근 깔개
      const rug = new THREE.Mesh(new THREE.CircleGeometry(rad, 40), std(color, 1));
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(0, y, 0);
      rug.receiveShadow = true;
      scene.add(rug);
    }
    {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d');
      const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
      g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#2b2a63'; g.fillRect(14, 14, 228, 228);
      g.fillStyle = '#fff3b0'; dot(180, 82, 30);
      g.fillStyle = '#2b2a63'; dot(167, 74, 26);
      g.fillStyle = '#ffffff';
      for (const s of [[50, 58, 3], [92, 104, 2], [58, 190, 2.5], [100, 40, 2], [204, 184, 3], [160, 206, 2]]) dot(s[0], s[1], s[2]);
      g.fillStyle = '#fffaf2'; g.fillRect(122, 14, 12, 228); g.fillRect(14, 122, 228, 12);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(17, 17), new THREE.MeshBasicMaterial({ map: tex }));
      win.position.set(-12, 29, RZ0 + 0.06);
      scene.add(win);
    }
    }

    let lastW = 0, lastH = 0, lastI = '';
    const cam = { x: 0, to: 0, v: 0, max: 0, half: 22.6, unit: 0.1,
      see(d) { cam.to = clamp(cam.to + d, -cam.max, cam.max); },
      step(dt) { if (Math.abs(cam.v) > 0.5) { cam.see(cam.v * dt); cam.v *= Math.exp(-dt * 5); } else cam.v = 0; cam.x += (cam.to - cam.x) * (1 - Math.exp(-dt * 16)); if (Math.abs(cam.to - cam.x) < 0.01) cam.x = cam.to; camera.position.x = cam.x; } };
    function fit() {
      const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
      const ins = P.roomInset ? P.roomInset() : null, key = ins ? ins.t + ',' + ins.b : '';
      if (w === lastW && h === lastH && key === lastI) return;
      lastW = w; lastH = h; lastI = key;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (ins) {
        const free = Math.max(h - ins.t - ins.b, 80), t0 = Math.tan(12 * Math.PI / 180), k = free / h, asp = w / free;
        camera.fov = Math.atan(t0 / k) * 360 / Math.PI;
        camera.setViewOffset(w, h, 0, h / 2 - (ins.t + free / 2), w, h);
        const el = RS ? RS.el : 0.29, dist = Math.max((RS ? RS.HV : 27) / t0, (RS ? RS.W : 22.6) / (t0 * asp)), cy = RS ? RS.cy : 15.2;
        camera.position.set(0, cy + Math.sin(el) * dist, Math.cos(el) * dist);
        camera.lookAt(0, cy, 0);
        if (RS) { cam.half = dist * t0 * asp; cam.unit = 2 * cam.half / w; cam.max = Math.max(0, RS.RX + 1.5 - cam.half); cam.see(0); }
        return;
      }
      const t = Math.tan(camera.fov * Math.PI / 360), el = 0.38;
      const dist = Math.max(17 / t, 21 / (t * camera.aspect)) + 4;
      camera.position.set(0, 7 + Math.sin(el) * dist, -1 + Math.cos(el) * dist);
      camera.lookAt(0, 7, -1);
    }

    const G2 = Object.assign({}, P, { THREE, scene, std, SPH, CONE, dollRig: true, dollLod: RS ? 2 : 0 });   // dollRig: 새 인형의 팔·귀를 따로 움직일 수 있게 (dolls_moon.js)
    P.initDolls(G2);
    const makeDoll = G2.makeDoll;
    P.load();   // 읽기만 한다 (state.collection 을 채운다)

    const HOMES = { chick: [-6.5, 6], bunny: [6.5, 6], cat: [-13, -6], bear: [0, -7], frog: [13, -6] };
    const POSE = {
      up: [1.0, 0.42, 0.28],      // 머리 옆으로 들어 올림 (흔들기)
      cover: [0.33, 0.2, 0.98],   // 눈앞 (얼굴 가리기)
      half: [0.82, 0.02, 0.6],    // 반쯤만 올림 (수줍게 따라 하기)
      stretch: [0.85, 0.7, 0.15], // 머리 옆 위로 뻗음 (왕개굴 높이뛰기)
      reach: [0.62, 1.22, 0.3],   // 머리 위로 쭉 뻗음 (곰곰 기지개, v0.4.1). stretch 자리는 곰곰 귀(±0.64, 0.74, 0 · 반지름 0.3)와
      poke: [0.2, -0.05, 1.12],   // 앞으로 쭉 내밂 (앞발로 콕)
      rub: [0.33, 0.2, 0.98],     // 눈앞에서 작게 문지름 (눈 비비기)
      grip: [0.32, -0.22, 1.02],  // 앞의 것을 잡음 (회전목마)
      keyL: [0.42, -0.1, 1.04], keyR: [0.42, -0.1, 1.04],      // 건반 두드리기
      cup: [0.34, -0.34, 1.0], sip: [0.34, 0.0, 1.0],      // 잔·책 들기, 마시기
      warm: [0.5, 0.0, 0.98],     // 불 쬐기
      flap: [1.02, 0.12, 0],      // 옆으로 벌림 (날갯짓. 위아래로 치는 움직임은 animate 가 따로 더한다)
    };
    const POSE_OF = { bear: { rub: [0.28, 0.38, 0.88], reach: [0.84, 0.36, 0.16] },
      quilty: { cover: [0.6, 0.3, 0.88], flap: [0.46, -0.4, 0.34] } };      // 누비는 다리가 길어 발굽이 눈에 닿게 넓게 들고, 날갯짓은 날개가 한다
    const EAR_FOLD = 1.15;       // 귀를 다 접었을 때 바깥으로 눕는 각도(rad)
    const pawMats = {};
    const rnd = (a, b) => a + Math.random() * (b - a);
    const ease = (u) => u * u * (3 - 2 * u);   // 0~1 을 천천히 시작해 천천히 멈추게
    const batchim = (name) => (name.charCodeAt(name.length - 1) - 0xAC00) % 28 !== 0;
    const subj = (name) => P.lang !== 'ko' ? name : name + (batchim(name) ? '이' : '가');      // 영어에는 조사가 없다
    const obj = (name) => P.lang !== 'ko' ? name : name + (batchim(name) ? '을' : '를');

    const S = P.roomScale || 1;      // 0.8: 인형의 화면 크기(반지름 d.r 에 곱한다). 거리와 누르기는 모두 d.r * S 로 잰다
    const solid = () => P.roomSolid ? P.roomSolid() : [[-24.6, -6.4, -20, -11.5], [5.9, 22.1, -20, -12.4]];      // 가구가 있는 자리(deco.js). 없으면 room_decor.js 의 침대, 서랍장
    function addDoll(t, spot) {
      const k = spot && spot.big ? P.roomBig || 1.9 : 1, r = t.r, dm = G2.dollMesh, lv = G2.dollLod;
      if (dm && spot && spot.odd && P.ODD && P.ODD[t.id]) G2.dollMesh = (q) => dm(q, false, true);      // 색이 다른 인형
      if (k > 1 && lv) G2.dollLod = 1;
      const mesh = makeDoll(t, 0, 0, 0).mesh;
      G2.dollMesh = dm; G2.dollLod = lv;
      mesh.scale.setScalar(k);
      const root = new THREE.Group();
      if (P.roomScale) root.scale.setScalar(P.roomScale);      // 0.6.9: 로비는 방을 넓게 보는 대신 인형을 조금 키운다
      root.add(mesh);            // makeDoll 이 scene 에 넣은 것을 root 아래로 옮긴다
      if (blobs) mesh.traverse((m) => { m.castShadow = false; });
      scene.add(root);
      const rig = mesh.userData.rig;             // 새 인형(dolls_moon.js)이면 팔·귀가 이미 나뉘어 있다
      let arms = rig ? rig.arms.slice() : [];
      if (!rig && t.id === 'chick') {
        for (const c of mesh.children) {
          if (Math.abs(Math.abs(c.position.x) - 0.95 * r) < 0.02 * r && Math.abs(c.position.y + 0.1 * r) < 0.02 * r) {
            const k = c.position.x < 0 ? -1 : 1;
            arms.push({ m: c, k, rest: [k * 0.95, -0.1, 0] });
          }
        }
      }
      if (arms.length !== 2) {
        arms = [];
        if (!pawMats[t.id]) pawMats[t.id] = std(t.belly, 0.95);
        for (const k of [-1, 1]) {
          const m = new THREE.Mesh(SPH, pawMats[t.id]);
          m.scale.setScalar(0.2 * r);
          mesh.add(m);
          arms.push({ m, k, rest: [k * 0.66, -0.38, 0.6] });
        }
      }
      arms.sort((a, b) => a.k - b.k);            // [0] = 인형 기준 −x 쪽, [1] = +x 쪽
      for (const a of arms) { a.c = a.rest.slice(); a.f = 0; }   // f: 날갯짓 세기 0~1
      let ears = rig ? rig.ears.map((e) => ({ piv: e.piv, k: e.k, c: 0 })) : [];
      if (!rig && t.id === 'bunny') {
        for (const k of [-1, 1]) {
          const parts = mesh.children.filter((c) =>
            Math.abs(c.position.x - k * 0.36 * r) < 0.02 * r && Math.abs(c.position.y - 1.25 * r) < 0.02 * r);
          if (parts.length !== 2) { ears = []; break; }
          const piv = new THREE.Group();
          piv.position.set(k * 0.36 * r, 0.8 * r, 0);
          mesh.add(piv);
          for (const c of parts) { c.position.sub(piv.position); piv.add(c); }   // 자리는 그대로, 부모만 바뀐다
          ears.push({ piv, k, c: 0 });
        }
      }
      const h = spot ? [spot.x, spot.z] : HOMES[t.id] || [0, 0];
      const d = {
        t, r: r * k, k, big: k > 1 ? 1 : 0, root, mesh, arms, ears, tn: 0, trick: false,   // tn: 반응을 시작한 횟수, trick: 지금 하는 것이 개인기인지
        hx: h[0], hz: h[1], x: h[0], z: h[1],
        by: spot ? spot.y : 0, hy: spot ? spot.a : 0, spot: spot || null,      // by: 놓인 높이(침대·서랍장 위), hy: 가만히 있을 때 보는 방향
        yaw: spot ? spot.a : 0, hop: 0, sq: 1, tx: 0, tz: 0,     // 지금 그려지는 값 (목표 값을 부드럽게 따라간다)
        act: 'wait', at: 0, next: rnd(0.8, 3), n: 0, gx: 0, gz: 0, tg: null, seed: Math.random() * 10,
        poke: 0, touchQ: false,                  // poke: 눌린 직후 1 → 0 (살짝 눌림), touchQ: 교감이 끝나면 반응할 것
      };
      if (live) live.dress(d);
      return d;
    }

    const capEl = $('cap'), chipsEl = $('chips'), emptyEl = $('empty'), btnAll = $('btnAll');
    let capT = 0, capPri = 0, idleText = '';
    function say(text, pri) {
      if (capT > 0 && pri < capPri) return;
      capEl.textContent = text; capT = 3.2; capPri = pri;
    }

    const FACE = {
      chick: ['#FFC94D', '<path d="M16 6q4-8 8 0z" fill="#FFC94D"/>', '<path d="M17 23h6l-3 4z" fill="#F08A3C"/>'],
      bunny: ['#FFA9BE', '<g fill="#FFA9BE"><ellipse cx="14" cy="9" rx="4" ry="9"/><ellipse cx="26" cy="9" rx="4" ry="9"/></g>', '<path d="M18 23h4l-2 3z" fill="#D94C7B"/>'],
      cat: ['#A9A5B8', '<path d="M7 17L9 4l10 6zM33 17L31 4l-10 6z" fill="#A9A5B8"/>', '<path d="M18 23h4l-2 2.6z" fill="#E85A86"/><path d="M17 11v4M20 10v5M23 11v4" stroke="#6F6A82" stroke-width="1.6" stroke-linecap="round"/>'],
      bear: ['#A8714A', '<g fill="#A8714A"><circle cx="9" cy="10" r="5"/><circle cx="31" cy="10" r="5"/></g>', '<ellipse cx="20" cy="26" rx="6" ry="4.5" fill="#F1D5BA"/><ellipse cx="20" cy="24.4" rx="2" ry="1.4" fill="#211B38"/>'],
      frog: ['#86C96A', '<g fill="#86C96A"><circle cx="11" cy="10" r="5.5"/><circle cx="29" cy="10" r="5.5"/></g>', '<path d="M13 25q7 6 14 0" fill="none" stroke="#3F7A35" stroke-width="2" stroke-linecap="round"/>'],
    };
    function faceSvg(id) {
      const f = FACE[id];
      if (!f) return '';
      const ey = id === 'frog' ? 10 : 20, ex = id === 'frog' ? 9 : 6;
      return '<svg viewBox="0 0 40 40" aria-hidden="true">' + f[1] + '<circle cx="20" cy="23" r="15" fill="' + f[0] + '"/>' +
        '<g fill="#211B38"><circle cx="' + (20 - ex) + '" cy="' + ey + '" r="2.3"/><circle cx="' + (20 + ex) + '" cy="' + ey + '" r="2.3"/></g>' + f[2] + '</svg>';
    }

    let dolls = [], byId = {}, showAll = false;
    let dark = 3;
    const blobs = RS && makeBlobs(), bm = new THREE.Matrix4();
    function makeBlobs() {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      r.addColorStop(0, 'rgba(46,22,84,.62)'); r.addColorStop(0.55, 'rgba(46,22,84,.36)'); r.addColorStop(1, 'rgba(46,22,84,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), 80);
      m.frustumCulled = false; m.renderOrder = 1; m.count = 0; scene.add(m);
      return m;
    }
    function shade() {
      let n = 0;
      for (const d of dolls) {
        if (n >= 80 || !d.root.visible) continue;
        const k = d.r * S * 1.12 / (1 + d.hop * 0.12);
        if (d.use) { if (d.use.m && d.use.ph === 'use') bm.makeRotationFromQuaternion(d.use.m.q).scale(ctr.set(k, 1, k * 0.86)); else bm.makeScale(k, 1, k * 0.86); bm.setPosition(d.cx + (d.lying ? 0 : 0.25), d.fy + (d.fy > 0.4 ? 0.08 : 0.4), d.cz + 0.1); blobs.setMatrixAt(n++, bm); continue; }
        bm.makeScale(k, 1, k * 0.86); bm.setPosition(d.x + 0.25, d.by + (d.by > 0 ? 0.08 : 0.4), d.z + 0.1); blobs.setMatrixAt(n++, bm);
      }
      blobs.count = n; blobs.instanceMatrix.needsUpdate = true;
    }
    let duo = null, duoWait = 4, duoTurn = 0;
    function build(stay) {      // stay: 꾸미기를 막 끝냈다
      if (use) use.clear(); if (live) live.clear();
      for (const d of dolls) scene.remove(d.root);
      dolls = []; byId = {};
      const spots = P.roomSpots ? P.roomSpots(HOMES) : null;
      if (spots) for (const q of spots) {
        const t = TYPES.find((k) => k.id === q.id), d = addDoll(t, q), b = byId[t.id];
        dolls.push(d);
        if (!b || (b.by > 0 && d.by === 0)) byId[t.id] = d;      // 교감은 바닥에 있는 인형이 먼저
      } else for (const t of TYPES) {
        if (!showAll && !(P.have(t) > 0)) continue;
        const d = addDoll(t);
        dolls.push(d); byId[t.id] = d;
      }
      if (G2.dollBake && G2.dollBake.sweep) G2.dollBake.sweep(new Set(dolls.map((d) => d.t.id + (d.spot && d.spot.odd ? '*' : ''))), 44);
      duo = null; duoWait = 4; duoTurn = 0;
      emptyEl.hidden = dolls.length > 0;
      idleText = !dolls.length ? RS && TYPES.some((t) => P.have(t) > 0) ? lx(!P.adopt || Object.keys(P.adopt.all()).length ? '인형은 모두 보관함에' : '단추 4개 = 내 방에 인형 1개') : lx('텅텅') : showAll ? lx('시험: 다섯 종 모두 · 인형을 눌러 보세요')
        : lx('인형 {n}', { n: dolls.length });
      capEl.textContent = idleText; capT = 0;
      chipsEl.textContent = '';
      for (const d of dolls) {
        const tr = TRAITS[d.t.trait], chip = document.createElement('span'), tag = document.createElement('i');
        chip.className = 'chip';
        const face = faceSvg(d.t.id);
        if (face) chip.innerHTML = face;
        chip.appendChild(document.createTextNode((face ? '' : d.t.icon + ' ') + d.t.name));
        tag.textContent = tr.name;
        tag.style.background = tr.color;
        chip.appendChild(tag);
        chipsEl.appendChild(chip);
      }
      btnAll.textContent = lx(showAll ? '내 인형만 보기' : '전부 보기(시험)');
      btnAll.classList.toggle('on', showAll);
      if (use && !editing) use.begin(stay === true);
      if (live && !editing) live.begin(stay === true);
    }
    btnAll.addEventListener('click', () => { showAll = !showAll; build(); });

    const o = { hop: 0, sq: 1, tx: 0, tz: 0, yaw: 0, spin: 0, flip: 0, arm: ['rest', 'rest'], ear: [0, 0], hx: 0, hn: 0, ht: 0, eye: -1, gz: 1, rz: 0, wag: 0 };
    const go = (d, act) => { d.act = act; d.at = 0; };
    const HOP = 0.44;   // 한 번 뛰는 시간(초)
    function hopAt(d, p, height) {   // p: 0~1, 한 번 뛰는 동안의 진행
      o.hop = d.r * height * 4 * p * (1 - p);
      o.sq = 0.92 + 0.16 * Math.sin(Math.PI * p);   // 바닥에서는 눌리고 공중에서는 늘어난다
    }
    function prankGoal(d) {
      let best = null, bd = Infinity;
      for (const q of dolls) {
        if (q === d || q.t.trait === 'calm' || q.by > 0 || q.use) continue;
        const dx = d.hx - q.x, dz = d.hz - q.z, L = Math.hypot(dx, dz) || 1, gap = (d.r + q.r) * S + 1.2;
        if (L >= bd) continue;
        const gx = q.x + dx / L * gap, gz = q.z + dz / L * gap;
        if (!pathClear(d, q, gx, gz)) continue;
        bd = L; best = { q, gx, gz };
      }
      return best;
    }
    function pathClear(d, q, gx, gz) {
      const ax = gx - d.hx, az = gz - d.hz, L2 = ax * ax + az * az || 1;
      const r = d.r * S * 0.78, L = solid();
      for (let i = 1; i <= 8; i++) { const x = d.hx + ax * i / 8, z = d.hz + az * i / 8; if (L.some((s) => x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r)) return false; }
      for (const b of dolls) {
        if (b === d || b === q || b.by > 0) continue;
        const u = clamp(((b.x - d.hx) * ax + (b.z - d.hz) * az) / L2, 0, 1);   // 길 위에서 b 에 가장 가까운 점
        if (Math.hypot(d.hx + ax * u - b.x, d.hz + az * u - b.z) < (d.r + b.r) * S - 1) return false;
      }
      return true;
    }
    const SCRIPT = {
      active(d) {
        if (d.act !== 'hop') {
          if (d.at > d.next) { go(d, 'hop'); d.n = Math.random() < 0.5 ? 2 : 3; }
          return;
        }
        const i = Math.floor(d.at / HOP);
        if (i >= d.n) { go(d, 'wait'); d.next = rnd(1.2, 2.8); return; }
        hopAt(d, d.at / HOP - i, 0.9);
      },
      shy(d, dt, T) {
        if (d.act !== 'hide') {
          if (d.at > d.next) go(d, 'hide');   // 기본 행동은 글자로 알리지 않는다 (안내는 교감·특별 행동 위주, Codex 결정)
          return;
        }
        if (d.at > 2.4) { go(d, 'wait'); d.next = rnd(3.5, 6.5); return; }
        o.yaw = d.hy + 0.45; o.tx = 0.12;
        if (d.at < 0.5) o.tz = 0.03 * Math.sin(T * 20);
        o.arm[0] = 'cover';
        o.arm[1] = d.at < 1.6 ? 'cover' : 'rest';
      },
      prank(d, dt, T) {
        if (d.by > 0 || d.big) { SCRIPT.active(d); return; }      // 침대 위의 인형과 큰 인형은 돌아다니지 않는다
        if (d.act === 'sneak') {
          const dx = d.gx - d.x, dz = d.gz - d.z, L = Math.hypot(dx, dz);
          if (L < 0.05) { go(d, 'boo'); return; }
          o.yaw = Math.atan2(dx, dz);
          o.sq = 0.9;                                   // 몸을 낮춘다
          if (d.at % 1.3 < 0.8) {                       // 0.8초 걷고
            const s = Math.min(L, 3 * dt);
            d.x += dx / L * s; d.z += dz / L * s;
            o.hop = 0.25 * Math.abs(Math.sin(d.at * 14));
          } else {
            o.yaw += 0.5 * Math.sin(T * 6);             // 0.5초 멈춰서 두리번거린다
          }
          return;
        }
        if (d.act === 'boo') {
          if (d.tg) o.yaw = Math.atan2(d.tg.x - d.x, d.tg.z - d.z);
          if (d.at >= HOP) { go(d, 'back'); return; }
          hopAt(d, d.at / HOP, 0.5);
          return;
        }
        if (d.act === 'back') {
          const dx = d.hx - d.x, dz = d.hz - d.z, L = Math.hypot(dx, dz);
          if (L < 0.05) { d.x = d.hx; d.z = d.hz; go(d, 'wait'); d.next = rnd(3, 6); return; }
          const s = Math.min(L, 16 * dt);
          d.x += dx / L * s; d.z += dz / L * s;
          o.yaw = Math.atan2(dx, dz);
          o.hop = 0.5 * Math.abs(Math.sin(d.at * 18));
          return;
        }
        if (d.at > d.next) {
          const g = prankGoal(d);
          if (g) { d.gx = g.gx; d.gz = g.gz; }
          else {                                        // 갈 친구가 없으면 혼자 방 가운데 쪽으로 나갔다 온다. 길이 막혔으면 제자리에서 깡충
            const L = Math.hypot(d.hx, d.hz - 4) || 1, k = Math.min(L, 8) / L;
            d.gx = d.hx - d.hx * k; d.gz = d.hz - (d.hz - 4) * k;
            if (!pathClear(d, null, d.gx, d.gz)) { d.gx = d.hx; d.gz = d.hz; }
          }
          d.tg = g ? g.q : null;
          go(d, 'sneak');
        }
      },
      calm(d, dt, T) {
        const p = d.at % 4.6;
        o.sq = 1 + 0.03 * Math.sin(T * 1.6);
        if (p < 3.2) { const u = p / 3.2; o.tx = 0.34 * u * u; }
        else if (p < 3.45) o.tx = 0.34 * (1 - (p - 3.2) / 0.25);
      },
    };

    const DUOS = [
      { len: 4.6, pair: () => match('active', 'shy'), script: waveScript,
        lines: [[0.5, (a) => lx('{a} 손을 흔든다', { a: subj(a.t.name) })], [2.1, (a, b) => lx('{a} 작게 따라 한다', { a: subj(b.t.name) })]] },
      { len: 6.0, pair: () => match('prank', 'calm', canWalk), script: pokeScript, start: pokeStart, end: pokeEnd,
        lines: [[0.2, (a) => lx('{a} 슬쩍 다가간다', { a: subj(a.t.name) })],
          [2.0, (a, b) => lx('{a} {b} 콕 찔렀다', { a: subj(a.t.name), b: obj(b.t.name) })],
          [3.0, (a) => lx('{a} 시치미를 뗀다', { a: subj(a.t.name) })]] },
    ];
    function match(ta, tb, ok) {
      const L = [];
      const on = (d, t) => d.t.trait === t && !(d.by > 0) && !d.use && (!live || live.idle(d));
      for (const a of dolls) if (on(a, ta)) for (const b of dolls) if (on(b, tb)) L.push([a, b, Math.hypot(a.hx - b.hx, a.hz - b.hz)]);
      L.sort((p, q) => p[2] - q[2]);
      const M = []; for (const p of L) { if (!ok || ok(p[0], p[1])) M.push(p); if (M.length > 2) break; }
      return M.length ? M[Math.floor(Math.random() * M.length)] : [];
    }
    function canWalk(a, b) {      // 냥이가 곰곰 앞까지 걸어갈 수 있는지 (pokeStart 와 같은 자리)
      if (!a || a.big || a.by > 0 || b.by > 0) return false;
      const dx = a.hx - b.hx, dz = a.hz - b.hz, L = Math.hypot(dx, dz) || 1, g = Math.min(L, (a.r + b.r) * S + 0.8);
      return pathClear(a, b, b.hx + dx / L * g, b.hz + dz / L * g);
    }
    const pairOf = (k) => { const p = k.pair(); return p[0] && p[1] ? p : null; };
    const busy = (d) => d.act === 'touch' || d.act === 'sneak' || d.act === 'boo' || d.act === 'back';
    function startDuo() {
      let k = null, p = null;
      for (let n = 0; n < DUOS.length && !p; n++) { k = DUOS[(duoTurn + n) % DUOS.length]; p = pairOf(k); }
      if (!p) { duoWait = 5; return; }
      if (busy(p[0]) || busy(p[1])) { duoWait = 0.3; return; }
      duoTurn = (DUOS.indexOf(k) + 1) % DUOS.length;
      duo = { k, lead: p[0], follow: p[1], t: 0, said: 0 };
      if (live) { live.reset(p[0]); live.reset(p[1]); }
      if (k.start) k.start();
    }
    function stepDuo(dt) {
      duo.t += dt;
      const k = duo.k;
      while (duo.said < k.lines.length && duo.t > k.lines[duo.said][0]) say(k.lines[duo.said++][1](duo.lead, duo.follow), 2);
      if (duo.t > k.len) {
        for (const d of [duo.lead, duo.follow]) { go(d, 'wait'); d.next = rnd(1.5, 3.5); }
        if (k.end) k.end();
        duo = null;
        if (capPri > 1) capPri = 1;   // 교감이 끝났으니, 기다리던 터치 반응의 안내가 남은 교감 안내를 덮을 수 있게
        duoWait = DUOS.filter(pairOf).length > 1 ? rnd(8, 12) : rnd(12, 18);   // 교감이 둘이면 조금 자주 (같은 교감은 20~30초마다 돌아온다)
      }
    }

    function waveScript(d, T) {
      const t = duo.t, other = d === duo.lead ? duo.follow : duo.lead;
      const face = clamp(Math.atan2(other.x - d.x, other.z - d.z) * 0.7, -1.2, 1.2);
      if (t < 4.0) o.yaw = face;
      const cam = face > 0 ? 0 : 1;   // 보는 사람 쪽에 있는 손 (오른쪽으로 돌아봤으면 인형의 −x 쪽 손)
      if (d === duo.lead) {
        if (t > 0.5 && t < 2.5) { o.arm[cam] = 'up'; o.sq += 0.03 * Math.sin(T * 11); }
        else if (t >= 2.7 && t < 2.7 + HOP * 2) hopAt(d, ((t - 2.7) / HOP) % 1, 0.7);
      } else if (t > 1.0 && t < 2.1) {
        o.arm[0] = o.arm[1] = 'cover'; o.tx = 0.12;
      } else if (t >= 2.1 && t < 3.8) {
        o.arm[cam] = 'half'; o.tz = 0.06 * Math.sin(T * 4);
      }
    }

    const sneakProg = (t) => t < 0.8 ? 0.45 * ease(t / 0.8) : t < 1.2 ? 0.45 : 0.45 + 0.55 * ease((t - 1.2) / 0.8);
    function pokeStart() {
      const a = duo.lead, b = duo.follow;
      const dx = a.hx - b.x, dz = a.hz - b.z, L = Math.hypot(dx, dz) || 1, gap = Math.min(L, (a.r + b.r) * S + 0.8);
      duo.gx = b.x + dx / L * gap; duo.gz = b.z + dz / L * gap;   // 멈출 자리
      duo.face = Math.atan2(-dx, -dz);                            // 장난꾸러기가 친구를 보는 방향
      duo.tx0 = b.tx;                                             // 친구가 지금 고개를 숙인 정도 (여기서부터 이어서 존다)
      duo.poked = false;
    }
    function pokeEnd() {
      const a = duo.lead, b = duo.follow;
      a.x = a.hx; a.z = a.hz; a.next = rnd(3, 6);
      b.at = duo.t - 4.5;                                         // 조는 주기를 4.5초부터 졸던 데서 잇는다 (고개가 튀지 않게)
    }
    function pokeScript(d, T) {
      const t = duo.t;
      if (d === duo.lead) {
        const prog = t < 2 ? sneakProg(t) : t < 4.5 ? 1 : 1 - ease(clamp((t - 4.5) / 0.8, 0, 1));
        d.x = d.hx + (duo.gx - d.hx) * prog; d.z = d.hz + (duo.gz - d.hz) * prog;
        const cam = duo.face > 0 ? 0 : 1;               // 보는 사람 쪽 앞발
        if (t < 2) {
          o.yaw = duo.face; o.sq = 0.9;                 // 몸을 낮추고
          if (t >= 0.8 && t < 1.2) o.yaw += 0.5 * Math.sin(T * 6);   // 멈춰서 두리번
          else o.hop = 0.25 * Math.abs(Math.sin(t * 14));
        } else if (t < 2.5) {
          o.yaw = duo.face; o.tx = 0.1;
          if (t > 2.05 && t < 2.32) o.arm[cam] = 'poke';
        } else if (t < 4.5) {
          o.yaw = duo.face > 0 ? -0.6 : 0.6;
          if (t >= 3) { o.yaw += 0.12 * Math.sin(T * 5); o.tz = 0.07 * Math.sin(T * 5); }
        } else if (t < 5.3) {
          o.yaw = Math.atan2(d.hx - duo.gx, d.hz - duo.gz);          // 얼른 돌아간다
          o.hop = 0.5 * Math.abs(Math.sin(t * 18));
        }
        return;
      }
      o.sq = 1 + 0.03 * Math.sin(T * 1.6);
      if (t >= 2.2 && !duo.poked) { duo.poked = true; d.poke = 1; }   // 콕 찔린 순간 살짝 눌린다
      if (t < 2.5) {
        o.tx = duo.tx0 + (0.3 - duo.tx0) * ease(Math.min(1, t / 1.2));   // 깊이 존다
      } else if (t < 3.0) {
        const p = (t - 2.5) / 0.5;                      // 화들짝: 고개를 번쩍 들고 살짝 뜬다
        o.tx = -0.08; o.sq = 1.08; o.hop = d.r * 0.3 * 4 * p * (1 - p); o.tz = 0.05 * Math.sin(T * 30);
      } else if (t < 4.5) {
        o.yaw = clamp(Math.atan2(duo.gx - d.x, duo.gz - d.z) * 0.7, -1.2, 1.2);
        o.tz = 0.1;
      } else {
        const u = (t - 4.5) / 3.2;                      // 다시 존다 (기본 행동 calm 과 같은 곡선)
        o.tx = 0.34 * u * u;
      }
    }

    const canReact = (d) => showAll || P.have(d.t) >= 2;
    const inDuo = (d) => !!duo && (d === duo.lead || d === duo.follow);
    const REACT_SAY = { active: '{a} 신나서 뛴다', shy: '{a} 고개만 까딱한다', prank: '{a} 한 바퀴 돌고 뛴다', calm: '{a} 눈을 비빈다' };
    const canTrick = (d) => (showAll || P.have(d.t) >= 5) && !!TRICK[d.t.as || d.t.id];
    function startReact(d) {
      d.trick = canTrick(d) && d.tn % 2 === 0;
      d.tn++;
      go(d, 'touch');
      if (P.roomLove) P.roomLove(d);
      say(d.trick ? lx('개인기 · {t}', { t: d.t.trick }) : lx(REACT_SAY[d.t.trait], { a: subj(d.t.name) }), 1);
    }
    function endReact(d) {
      if (d.use) { go(d, 'use'); return; }      // 가구를 쓰던 중이면 이어서 쓴다
      if (Math.hypot(d.hx - d.x, d.hz - d.z) > 0.05) { go(d, 'back'); return; }
      go(d, 'wait'); d.next = rnd(2, 4);
    }
    const UR = { THREE, scene, camera, S, G: G2, dolls: () => dolls, solid, go, free: (d) => !editing && d.act === 'wait' && !d.touchQ && !inDuo(d), live: null }, use = P.roomUse ? P.roomUse(UR) : null;
    if (use && P.roomLive) Object.assign(POSE, { up: [0.9, 0.36, 0.36] });      // 든 손이 머리에서 떨어져 떠 보이지 않게
    const live = UR.live = use && P.roomLive ? P.roomLive({ THREE, scene, camera, S, dolls: UR.dolls, solid, use, free: UR.free }) : null;
    const REACT = {
      active(d) {
        if (d.at > 2.0) { endReact(d); return; }
        o.arm[0] = o.arm[1] = 'up';
        const i = Math.floor(d.at / HOP);
        if (i < 4) hopAt(d, d.at / HOP - i, 0.8);
      },
      shy(d, dt, T) {
        if (d.at > 2.6) { endReact(d); return; }
        if (d.at < 1.0) {
          o.arm[0] = o.arm[1] = 'cover'; o.tx = 0.14;
          if (d.at < 0.4) o.tz = 0.03 * Math.sin(T * 20);
        } else if (d.at < 2.4) {
          o.arm[0] = 'cover'; o.arm[1] = 'half';
          o.tz = -0.08 + 0.03 * Math.sin(T * 5);       // 인사하는 손 쪽으로 살짝 기운다
        }
      },
      prank(d) {
        if (d.at > 1.5) { endReact(d); return; }
        if (d.at < 0.8) {
          const u = d.at / 0.8;
          o.spin = Math.PI * 2 * u * u * (3 - 2 * u);  // 천천히 시작해 천천히 멈춘다. 끝나면 2π = 0 이라 튀지 않는다
          o.hop = 0.15 * d.r * Math.sin(Math.PI * u);
        } else if (d.at < 0.8 + HOP) {
          hopAt(d, (d.at - 0.8) / HOP, 0.8);
        }
      },
      calm(d) {
        if (d.at > 2.6) { endReact(d); return; }
        if (d.at < 0.3) { o.sq = 1.06; return; }
        if (d.at < 1.6) { o.arm[1] = 'rub'; o.tx = 0.08; return; }
        if (d.at < 2.4) o.tz = 0.2 * ease(Math.min(1, (d.at - 1.6) / 0.3));
      },
    };
    const TRICK = {
      spin(d) {
        const t = d.at;
        if (t > 1.9) { endReact(d); return; }
        if (t < 0.25) { o.sq = 1 - 0.14 * ease(t / 0.25); return; }
        if (t < 1.35) { const u = (t - 0.25) / 1.1; o.spin = Math.PI * 4 * ease(u); o.hop = 0.35 * d.r * Math.sin(Math.PI * u); o.arm[0] = o.arm[1] = 'half'; return; }
        if (t < 1.35 + HOP) hopAt(d, (t - 1.35) / HOP, 0.7);
      },
      roll(d) {
        const t = d.at;
        if (t > 2.2) { endReact(d); return; }
        const k = t < 1.1 ? 0 : 1, u = clamp((t - k * 1.1) / 1, 0, 1);
        o.flip = (k ? -1 : 1) * Math.PI * 2 * ease(u);
        o.hop = d.r * 0.55 * Math.sin(Math.PI * u); o.arm[0] = o.arm[1] = 'cover';
      },
      waddle(d) {
        const t = d.at;
        if (t > 2.6) { endReact(d); return; }
        const s = Math.sin(t * Math.PI * 2 / 0.65), e = Math.min(1, t * 4, (2.6 - t) * 4);
        o.tz = 0.26 * s * e; o.yaw = 0.35 * s * e; o.hop = d.r * 0.14 * Math.abs(s) * e; o.sq = 1 + 0.05 * Math.abs(s); o.arm[s > 0 ? 0 : 1] = 'up';
      },
      chick(d, dt, T) {
        const t = d.at;
        if (t > 2.4) { endReact(d); return; }
        if (t < 2.15) o.arm[0] = o.arm[1] = 'flap';
        const up = t < 0.5 ? ease(t / 0.5) : t < 1.7 ? 1 : t < 2.2 ? 1 - ease((t - 1.7) / 0.5) : 0;
        o.hop = d.r * up * (0.8 + 0.07 * Math.sin(T * 7));   // 떠 있는 동안 살짝 오르내린다
        o.tx = -0.06 * up;
        o.sq = t < 2.2 ? 1.04 : 1 - 0.07 * Math.sin(Math.PI * (t - 2.2) / 0.2);   // 내려앉으며 살짝 눌린다
      },
      bunny(d) {
        const t = d.at;
        if (t > 2.8) { endReact(d); return; }
        if (t < 2.4) {
          const i = Math.floor(t / 0.6) % 2, s = Math.sin(Math.PI * ((t / 0.6) % 1));
          o.ear[i] = 1;
          o.arm[i] = 'half';
          o.tz = (i ? -0.1 : 0.1) * s;                 // 접은 귀 쪽으로 기운다 ([0] 은 −x 쪽, tz + 가 −x 쪽으로 기욺)
          o.hop = d.r * 0.16 * s;
        } else {
          const p = (t - 2.4) / 0.4;
          o.hop = d.r * 0.3 * 4 * p * (1 - p);
        }
      },
      cat(d) {
        const t = d.at;
        if (t > 1.8) { endReact(d); return; }
        if (t < 0.5) { o.sq = 1 - 0.24 * ease(t / 0.5); return; }
        if (t < 1.4) {
          const p = (t - 0.5) / 0.9;
          o.hop = d.r * 1.5 * 4 * p * (1 - p);
          o.sq = 1.06;
          o.flip = -Math.PI * 2 * ease(clamp((p - 0.1) / 0.8, 0, 1));   // 끝나면 −2π = 0 이라 튀지 않는다
          return;
        }
        o.sq = 1 - 0.14 * Math.sin(Math.PI * (t - 1.4) / 0.4);
      },
      bear(d, dt, T) {
        const t = d.at;
        if (t > 3.0) { endReact(d); return; }
        if (t < 0.3) { o.sq = 1.06; return; }
        if (t < 2.3) {
          const u = ease(Math.min(1, (t - 0.3) / 0.7));
          o.arm[0] = o.arm[1] = 'reach';
          o.sq = 1 + 0.12 * u; o.tx = -0.14 * u;
          if (t > 1.0) o.tz = 0.02 * Math.sin(T * 26);
          return;
        }
        o.sq = 1 - 0.05 * Math.sin(Math.PI * (t - 2.3) / 0.7);
      },
      frog(d, dt, T) {
        const t = d.at;
        if (t > 2.0) { endReact(d); return; }
        if (t < 0.7) {
          o.sq = 1 - 0.32 * ease(t / 0.7);
          if (t > 0.4) o.tz = 0.02 * Math.sin(T * 30);   // 힘을 모으며 부르르
          return;
        }
        if (t < 1.6) {
          const p = (t - 0.7) / 0.9;
          o.hop = d.r * 0.9 * 2.5 * 4 * p * (1 - p);
          o.sq = 1.12;
          o.arm[0] = o.arm[1] = 'stretch';
          return;
        }
        o.sq = 1 - 0.2 * Math.sin(Math.PI * (t - 1.6) / 0.4);
      },
    };

    function touch(d) {
      if (P.daily) P.daily.add('pet', 1);
      d.poke = 1;                                      // 눌린 것은 언제나 살짝 눌림으로 보여 준다
      if (live && !inDuo(d)) live.touch(d, canReact(d));
      if (!canReact(d)) { say(lx('터치 인사까지 {name} 1개', { name: d.t.name }), 1); return; }
      if (d.act === 'touch' || d.touchQ) return;       // 반응 중에 또 누르면 무시
      if (inDuo(d)) { d.touchQ = true; return; }       // 교감 중이면 끝난 뒤에 반응한다
      startReact(d);
    }
    const picker = new THREE.Raycaster(), ndc = new THREE.Vector2(), ctr = new THREE.Vector3();
    function pick(clientX, clientY) {
      const b = canvas.getBoundingClientRect();
      if (!(b.width > 0 && b.height > 0)) return null;
      ndc.set((clientX - b.left) / b.width * 2 - 1, 1 - (clientY - b.top) / b.height * 2);
      camera.updateMatrixWorld();
      picker.setFromCamera(ndc, camera);
      const ray = picker.ray;
      let best = null, bd = Infinity;
      for (const d of dolls) {
        if (d.cy === undefined) ctr.set(d.x, d.by + (d.r * d.sq + d.hop) * S, d.z); else ctr.set(d.cx, d.cy, d.cz);
        const reach = d.r * S * 1.25; let off = ray.distanceSqToPoint(ctr) > reach * reach;
        if (off && d.lying > 0.5 && d.use.lie) { const h = d.use.lie.h; ctr.x -= h[0] * reach * 0.95; ctr.z -= h[1] * reach * 0.95; off = ray.distanceSqToPoint(ctr) > reach * reach; }      // 자는 인형은 이불을 눌러도 된다
        if (off) continue;
        const along = ctr.sub(ray.origin).dot(ray.direction);
        if (along < bd) { bd = along; best = d; }
      }
      return best;
    }
    let swipe = null, swiped = false, eyed = 0;
    function eyeing(e) {      // 손가락이 닿은 바닥을 둘레의 인형이 본다
      const now = performance.now(), b = canvas.getBoundingClientRect(); if (now - eyed < 120 || !(b.width > 0)) return; eyed = now;
      ndc.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); picker.setFromCamera(ndc, camera); const r = picker.ray, k = (2 - r.origin.y) / r.direction.y;
      if (k > 0) live.point(r.origin.x + r.direction.x * k, r.origin.z + r.direction.z * k);
    }
    if (RS) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', (e) => { if (editing || !e.isPrimary) return; swiped = false; cam.v = 0; if (live) eyeing(e); swipe = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: performance.now(), v: 0 }; });
      addEventListener('pointermove', (e) => {
        if (!swipe || e.pointerId !== swipe.id) return;
        if (live) eyeing(e);
        if (!swiped && Math.abs(e.clientX - swipe.x0) < 8) return;
        const now = performance.now(), dx = (swipe.x - e.clientX) * cam.unit, dt = Math.max(now - swipe.t, 1) / 1000;
        swiped = true; cam.see(dx); swipe.v += (dx / dt - swipe.v) * 0.4; swipe.x = e.clientX; swipe.t = now;
      });
      const end = (e) => { if (!swipe || e.pointerId !== swipe.id) return; if (swiped && performance.now() - swipe.t < 80) cam.v = clamp(swipe.v, -160, 160); swipe = null; };
      addEventListener('pointerup', end); addEventListener('pointercancel', end);
    }
    canvas.addEventListener('click', (e) => {
      if (editing || swiped) return;
      const d = pick(e.clientX, e.clientY);
      if (d) touch(d);
    });

    let T = 0, editing = false, held = null;      // editing: 꾸미는 중(deco.js). 인형들은 숨만 쉰다
    function animate(d, dt) {
      d.at += dt;
      o.hop = 0; o.sq = 1 + 0.015 * Math.sin(T * 2.2 + d.seed); o.tx = 0; o.tz = 0; o.yaw = d.act === 'touch' && !editing ? 0 : d.hy; o.spin = 0;   // 가만히 있을 때는 숨만 쉰다
      o.flip = 0; o.ear[0] = 0; o.ear[1] = 0; o.hx = o.hn = o.ht = o.rz = o.wag = 0; o.eye = -1; o.gz = 1;
      o.arm[0] = 'rest'; o.arm[1] = 'rest';
      if (editing) { if (d === held) { o.hop = 1.7 + 0.25 * Math.sin(T * 7); o.tz = 0.09 * Math.sin(T * 9); o.arm[0] = o.arm[1] = 'up'; } }
      else if (inDuo(d)) duo.k.script(d, T);
      else {
        if (d.touchQ) { d.touchQ = false; startReact(d); }   // 교감이 끝나기를 기다리던 터치
        if (d.act === 'touch') (d.trick ? TRICK[d.t.as || d.t.id] : REACT[d.t.trait])(d, dt, T);
        else if (d.use) use.play(d, o, dt, T);
        else if (live) live.act(d, o, dt, T);
        else SCRIPT[d.t.trait](d, dt, T);
      }
      if (d.big && !editing) { o.hop *= 0.45; o.sq = 1 + (o.sq - 1) * 0.6; }      // 큰 인형은 묵직하게: 낮게 뛰고 덜 눌린다
      if (live) { if (d.poke > 0) { d.lv.v[0] -= 1.3; d.poke = 0; } } else if (d.poke > 0) { o.sq -= (d.big ? 0.06 : 0.09) * d.poke; d.poke = Math.max(0, d.poke - dt * 5); }

      const kS = 1 - Math.exp(-dt * 25), kY = 1 - Math.exp(-dt * 8), kA = 1 - Math.exp(-dt * 14);
      if (live && !editing) live.body(d, o, dt, T); else {
      d.hop += (o.hop - d.hop) * kS;
      d.sq += (o.sq - d.sq) * kS;
      d.tx += (o.tx - d.tx) * kS;
      d.tz += (o.tz - d.tz) * kS;
      let turn = (o.yaw - d.yaw) % (Math.PI * 2);        // 가까운 쪽으로 돈다
      if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
      d.yaw += turn * kY;

      d.root.position.set(d.x, d.by, d.z);
      d.root.rotation.set(0, d.yaw + o.spin, 0);      // 세 축을 다 적는다: 가구를 쓰고 나면 x·z 에 반 바퀴가 남아 등을 보일 수 있다
      const w = 1 / Math.sqrt(d.sq);
      d.mesh.position.y = d.r * d.sq + d.hop;            // 눌려도 발은 바닥에 붙어 있다
      d.mesh.scale.set(w * d.k, d.sq * d.k, w * d.k);
      d.mesh.position.x = d.mesh.position.z = 0; d.mesh.rotation.set(d.tx + o.flip, 0, d.tz);
      }
      for (let i = 0; i < d.ears.length; i++) {          // 귀: 접은 정도를 부드럽게 따라가고, 다 펴지면 정확히 0 으로 맞춘다
        const e = d.ears[i];
        e.c += (o.ear[i] - e.c) * kA;
        if (o.ear[i] === 0 && e.c < 0.002) e.c = 0;
        e.piv.rotation.set(0, 0, -e.k * EAR_FOLD * e.c);        // 바깥쪽으로 눕는다
      }
      for (let i = 0; i < 2; i++) {
        const a = d.arms[i], name = o.arm[i];
        let px = a.rest[0], py = a.rest[1], pz = a.rest[2];
        if (name !== 'rest') {
          const p = (d.mesh.userData.rig && POSE_OF[d.t.id] && POSE_OF[d.t.id][name]) || POSE[name], H = name === 'cup' || name === 'sip' ? d.hand : null;
          px = a.k * p[0]; py = p[1]; pz = p[2]; if (H) { px = H[0] + a.k * H[3]; py = H[1]; pz = H[2]; }      // 잔·책을 든 손은 든 것을 따라간다
          if (name === 'up') { px += a.k * (live ? 0.06 : 0.12) * Math.sin(T * 11); py += (live ? 0.12 : 0.07) * Math.cos(T * 11); }
          else if (name === 'half') px += a.k * 0.07 * Math.sin(T * 9);
          else if (name === 'keyL' || name === 'keyR') py += 0.2 * Math.max(0, Math.sin(T * 12.4 + (name === 'keyL' ? 0 : Math.PI)));
          else if (name === 'rub') { px += a.k * 0.06 * Math.sin(T * 12); py += 0.04 * Math.cos(T * 12); }
        }
        a.c[0] += (px - a.c[0]) * kA; a.c[1] += (py - a.c[1]) * kA; a.c[2] += (pz - a.c[2]) * kA;
        const want = name === 'flap' ? 1 : 0;
        a.f += (want - a.f) * kA;
        if (!want && a.f < 0.002) a.f = 0;
        const beat = a.f > 0 ? Math.sin(T * 30) * a.f : 0;
        a.m.position.set((a.c[0] + a.k * 0.16 * beat) * d.t.r, (a.c[1] + 0.14 * beat) * d.t.r, a.c[2] * d.t.r);      // mesh 안의 자리라 원래 반지름
        a.m.rotation.set(0, 0, 0); a.m.rotation.z = -a.k * (clamp((a.c[1] - a.rest[1]) / 0.5, 0, 1) * (a.lift === undefined ? 0.9 : a.lift) + 0.5 * a.f + 0.6 * beat);
      }
      if (use) use.place(d, o, dt);
      if (live) live.tail(d, o, dt, T, editing);
    }

    const query = new URLSearchParams(location.search), freeze = parseFloat(query.get('at'));
    if (query.get('all') === '1') showAll = true;

    let last = 0, gone = false;      // gone: 방이 보이지 않았다(로비, 타이틀). 다시 보이면 인형들이 인사한다
    function frame(now) {
      try {
        const dt = clamp((now - last) / 1000, 0, 0.05);
        last = now;
        if (blobs) renderer.shadowMap.autoUpdate = true;
        if (P.roomOver && P.roomOver(dt)) { swipe = null; dark = 3; gone = true; requestAnimationFrame(frame); return; }   // 0.6.9: 타이틀이 떠 있으면 방은 쉰다
        fit();
        if (RS) cam.step(dt);
        if (blobs) { renderer.shadowMap.autoUpdate = false; if (dark > 0) { dark--; renderer.shadowMap.needsUpdate = true; } }
        if (!(freeze >= 0)) {
          T += dt;
          if (editing) duo = null;
          else if (duo) stepDuo(dt);
          else if ((duoWait -= dt) <= 0) startDuo();
          if (use && !editing) use.step(dt, T);
          if (live && !editing) { if (gone) live.hello(); live.step(dt); } gone = false;
          for (const d of dolls) animate(d, dt);
          if (live) live.flush();
        }
        if (blobs) shade();
        if (capT > 0 && (capT -= dt) <= 0) { capEl.textContent = idleText; capPri = 0; }
        renderer.render(scene, camera);
      } catch (e) {
        fail(lx('오류가 발생했습니다'), (e && e.message) || String(e));
        return;
      }
      requestAnimationFrame(frame);
    }

    build();
    if (freeze >= 0) {
      for (const d of dolls) { if (query.get('react') === '1') d.tn = 1; startReact(d); }
      for (let i = 0, n = Math.round(Math.min(freeze, 10) * 60); i <= n; i++) { T += 1 / 60; for (const d of dolls) animate(d, 1 / 60); }
    }
    fit();
    if (P.roomReady) P.roomReady({ THREE, renderer, scene, camera, G: G2, canvas, dolls: () => dolls, cam, build, shade() { dark = 2; }, refit() { lastW = 0; wide(); fit(); dark = 2; },      // refit: 방을 옮겨 방의 크기(P.roomSize)가 바뀐 뒤
      edit: {
        pick,
        start() { if (use) use.clear(); if (live) live.clear(); duo = null; showAll = false; editing = true; held = null; for (const d of dolls) { d.x = d.hx; d.z = d.hz; d.touchQ = false; go(d, 'wait'); d.next = rnd(1, 3); } },
        stop() { editing = false; held = null; build(true); },
        redo() { held = null; build(); for (const d of dolls) go(d, 'wait'); },      // 방을 바꾸거나 되돌린 뒤 다시 놓는다(꾸미기는 계속)
        hold(d) { held = d; },
        add(q) { const d = addDoll(TYPES.find((k) => k.id === q.id), q); dolls.push(d); return d; },
        remove(d) { const i = dolls.indexOf(d); if (i >= 0) dolls.splice(i, 1); scene.remove(d.root); },
      } });
    loading.hidden = true;
    btnAll.hidden = false;
    requestAnimationFrame((now) => { last = now; requestAnimationFrame(frame); });
  }
})();

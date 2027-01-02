'use strict';
PC.dollLod = 1;      // 기계 안의 인형은 조금 가벼운 모양(dolls_moon.js)
PC.initScene = function (G) {
  const {
    $, fail, THREE, state, dolls, tips, view, clamp, lerp,
    XW, ZW, CH_X, CH_Z, TOP_Y, RAIL_Y, DIRS,
    hubX, hubZ, updateTips,
  } = G;

  const canvas = $('game'), stage = $('stage');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch (e) {
    fail(window.PC.T('이 기기에서는 실행할 수 없습니다'));
    return false;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const LOOK = (window.PC.theme || { look: {} }).look;      // 스테이지 테마(themes.js): 벽 그림, 바닥, 빛, 테두리 색
  const NIGHT = '#211B38', CREAM = '#FFF1DF', PINK = '#F5478C', MINT = '#7FDCC6', BULB = '#FFE4A6';
  const hex = (s) => parseInt(s.slice(1), 16);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(LOOK.out ? LOOK.out[1] : NIGHT);      // 폰을 눕히면 둘레 천의 양옆으로 보인다
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 500);

  scene.add(new THREE.HemisphereLight(...(LOOK.hemi || [0xfff8ee, 0x9a8ac8]), 1.45));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);          // 기계 안쪽의 흰 조명
  sun.position.set(0.4, 70, 0.6);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
  sun.shadow.camera.near = 20; sun.shadow.camera.far = 92;
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(LOOK.fill || hex(BULB), 1.05);       // 인형 얼굴을 밝히는 앞쪽 보조광 (전구색, 그림자 없음)
  fill.position.set(12, 30, 60);
  scene.add(fill);
  const rimL = new THREE.DirectionalLight(hex(PINK), 0.4);        // 매장 네온이 옆에서 살짝 드는 느낌
  rimL.position.set(-60, 18, 14);
  const rimR = new THREE.DirectionalLight(hex(MINT), 0.28);
  rimR.position.set(60, 18, -10);
  scene.add(rimL, rimR);

  let envTex = null;
  let pm = null, eg = null;
  const envMats = [];
  try {
    if (G.moonOff && G.moonOff.env) throw new Error('off');
    pm = new THREE.PMREMGenerator(renderer);
    const es = new THREE.Scene();
    es.background = new THREE.Color(0x2a2248);
    eg = new THREE.BoxGeometry(1, 1, 1);
    const panel = (color, x, y, z, sx, sy, sz) => {
      const pmat = new THREE.MeshBasicMaterial({ color });
      envMats.push(pmat);
      const m = new THREE.Mesh(eg, pmat);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz);
      es.add(m);
    };
    panel(0xffffff, 0, 30, 0, 44, 1, 44);        // 천장의 흰 조명판
    panel(hex(BULB), 0, 6, 40, 56, 16, 1);       // 앞쪽 전구빛
    panel(hex(PINK), -40, 2, 0, 1, 30, 34);      // 왼쪽 분홍 네온
    panel(hex(MINT), 40, 2, 0, 1, 30, 34);       // 오른쪽 민트 네온
    panel(0x8f86b8, 0, 4, -40, 50, 20, 1);       // 뒤쪽 벽
    panel(0x6a5a9c, 0, -30, 0, 90, 1, 90);       // 어두운 바닥
    for (const k of [-1, 1]) panel(0xffffff, k * 20, 4, 34, 3, 44, 1);   // d11: 세로 조명 막대 둘 → 크롬에 또렷한 세로 광택이 생긴다
    envTex = pm.fromScene(es, 0.04).texture;
  } catch (e) { envTex = null; }
  try {
    if (pm) pm.dispose();
    if (eg) eg.dispose();
    for (const m of envMats) m.dispose();
  } catch (e) { /* 정리 실패는 무시한다 */ }

  const std = (color, rough, metal) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal || 0 });
  function gloss(color, rough, metal, env) {
    const m = std(color, rough, envTex ? metal : Math.min(metal, 0.6));
    if (envTex) { m.envMap = envTex; m.envMapIntensity = env; }
    return m;
  }
  const MAT = {
    cream: gloss(hex(CREAM), 0.42, 0, 0.25),
    floor: std(0xffffff, 0.8),
    steel: gloss(0x9aa1b5, 0.32, 1, 0.9),                    // 관절, 수레
    dark: std(0x1a1530, 0.7),
  };

  MAT.cream.emissive = new THREE.Color(0x5e4c3e);
  function mk(geo, mat) { const m = new THREE.Mesh(geo, mat); scene.add(m); return m; }
  function box(x0, x1, y0, y1, z0, z1, mat) {
    const m = mk(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return m;
  }
  function paint(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const FX = XW + 2, FZ = ZW + 2;      // 기계 바깥 치수 (scene.js 는 +1.5)
  const CORNER = 2;                    // 바깥 모서리 반지름. 기둥이 유리 안쪽으로 들어오지 않는 가장 큰 값 = 프레임 두께
  const BASE_Y = -18;
  function rrect(x0, x1, z0, z1, r, into) {
    const s = into || new THREE.Shape();
    const b0 = -z1, b1 = -z0;
    s.absarc(x1 - r, b0 + r, r, -Math.PI / 2, 0, false);
    s.absarc(x1 - r, b1 - r, r, 0, Math.PI / 2, false);
    s.absarc(x0 + r, b1 - r, r, Math.PI / 2, Math.PI, false);
    s.absarc(x0 + r, b0 + r, r, Math.PI, Math.PI * 1.5, false);
    return s;
  }
  function rise(shape, y0, y1, mats) {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 12 });
    geo.rotateX(-Math.PI / 2);         // (x, y, 깊이) → (x, 깊이, −y) : Shape 의 y 가 −z, 깊이가 높이가 된다
    const m = mk(geo, mats);
    m.position.y = y0;
    return m;
  }

  const art = PC.diorama(G, scene, LOOK, paint);
  MAT.floor.map = art.floor;
  MAT.floor.color.set(0xffffff);
  {
    const s = rrect(-FX, FX, -FZ, FZ, CORNER);
    const h = new THREE.Path();        // 출구 구멍: x −XW ~ CH_X, z CH_Z ~ ZW
    h.moveTo(-XW, -ZW); h.lineTo(CH_X, -ZW); h.lineTo(CH_X, -CH_Z); h.lineTo(-XW, -CH_Z);
    s.holes.push(h);
    rise(s, BASE_Y, 0, [MAT.floor, MAT.cream]).receiveShadow = true;
  }
  const STEEL_Y = 2.7;                 // 칸막이의 쇠판 높이. 그 위는 유리라 뒤의 인형이 보인다
  const brushed = (g, w, h, a) => {    // 가로로 난 결
    for (let i = 0; i < h * 1.2; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255,' : '40,44,70,') + (Math.random() * a).toFixed(3) + ')'; g.fillRect(0, Math.random() * h, w, 1); }
  };
  {
    const DEEP = 11;
    const duct = (w, top, k, arrow) => {
      const W = Math.round(w * 26), H = Math.round((top + DEEP) * 26), Y = (y) => (top - y) * 26;
      const tex = paint(W, H, (g) => {
        const q = g.createLinearGradient(0, 0, W, 0);
        q.addColorStop(0, '#a9b0c4'); q.addColorStop(0.16, '#eef1f8'); q.addColorStop(0.34, '#b9c0d2'); q.addColorStop(0.62, '#dfe4ef'); q.addColorStop(0.8, '#aab2c6'); q.addColorStop(1, '#c9cfdd');
        g.fillStyle = q; g.fillRect(0, 0, W, H);
        brushed(g, W, H, 0.13);
        for (const y of [-0.05, -2.6, -5.2, -7.8]) {                     // 관을 이어 붙인 마디
          g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, Y(y) - 7, W, 3);
          g.fillStyle = 'rgba(40,40,70,.55)'; g.fillRect(0, Y(y) + 4, W, 4);
          g.fillStyle = 'rgba(120,128,150,.55)'; g.fillRect(0, Y(y) - 4, W, 8);
        }
        if (arrow) for (let i = 0; i < 3; i++) {                         // 아래로 내려가는 화살 불빛
          const y = Y(1.65 - i * 2.6), x = W / 2;
          g.lineCap = g.lineJoin = 'round';
          for (const s of [[15, '#344257'], [10, '#3edcc7'], [6, '#e6fffa']]) { g.lineWidth = s[0]; g.strokeStyle = s[1]; g.beginPath(); g.moveTo(x - 26, y - 10); g.lineTo(x, y + 12); g.lineTo(x + 26, y - 10); g.stroke(); }
        }
        const d = g.createLinearGradient(0, Y(0), 0, H);                 // 깊어질수록 어둡다
        d.addColorStop(0, 'rgba(30,20,62,0)'); d.addColorStop(0.3, 'rgba(30,20,62,.32)'); d.addColorStop(0.7, 'rgba(26,17,54,.8)'); d.addColorStop(1, 'rgba(20,13,44,1)');
        g.fillStyle = d; g.fillRect(0, Y(0), W, H - Y(0));
      });
      return new THREE.MeshBasicMaterial({ map: tex, color: k });
    };
    const wall = (w, top, mat, x, z, ry) => { const m = mk(new THREE.PlaneGeometry(w, top + DEEP), mat); m.position.set(x, (top - DEEP) / 2, z); m.rotation.y = ry; return m; };
    const wx = CH_X + XW, wz = ZW - CH_Z, cx = (CH_X - XW) / 2, cz = (CH_Z + ZW) / 2;
    wall(wx, STEEL_Y, duct(wx, STEEL_Y, 0xe9ecf6, true), cx, CH_Z + 0.02, 0);                  // 뒤 (정면에서 보이는 면)
    wall(wz, STEEL_Y, duct(wz, STEEL_Y, 0xc9cee0, true), CH_X - 0.02, cz, -Math.PI / 2);       // 오른쪽
    wall(wz, -0.02, duct(wz, -0.02, 0xb4bace, false), -XW + 0.02, cz, Math.PI / 2);            // 왼쪽
    wall(wx, -0.02, duct(wx, -0.02, 0xa8aec4, false), cx, ZW - 0.02, Math.PI);                 // 앞
    box(-XW, CH_X, -12, -11, CH_Z, ZW, MAT.dark);
  }

  const { posts, bridge, trolley } = PC.cabinet(G, scene, LOOK, gloss, rrect, STEEL_Y);
  const upper = art.upper;
  const BALL = new THREE.SphereGeometry(1, 20, 14);
  function lamp(color, k) {
    const m = std(color, 0.4);
    m.emissive = new THREE.Color(color);
    m.emissiveIntensity = k;
    return m;
  }
  const machine = scene.children.filter((m) => m.isMesh && !m.isInstancedMesh && !upper.includes(m));     // 여기까지가 기계 몸체다(집게·인형·매장은 뒤에 더해진다)
  const UP = new THREE.Vector3(0, 1, 0);
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
  const SPH = BALL;                                          // 반지름 1 짜리 공 (인형도 이것을 쓴다)
  const CONE = new THREE.ConeGeometry(1, 1, 12);
  const CLOOK = window.PC.clawLook(), CHROME = gloss(CLOOK.chrome || 0xf2f5fc, 0.13, 1, 1.15), GOLD = gloss(0xffc94d, 0.24, 1, 1.1);
  const RIG = window.PC.RIG, HK = RIG.K, HUB_Y = -RIG.HUB_R + 1.235 * HK + 0.02;      // 몸통은 0.86 배, 바닥이 판정의 몸통 아래와 맞는다
  const KIT = window.PC.clawKit(THREE, DIRS, CLOOK, { x: RIG.S[0] / HK, y: (RIG.S[1] - HUB_Y) / HK });
  const coat = (c, r, k, w) => { const m = gloss(c, r, w ? 0.85 : 0.05, w ? 1.2 : 0.75); if (k) m.emissive = new THREE.Color(k); return m; };
  const ringMat = new THREE.MeshBasicMaterial({ color: hex(MINT) });      // 상태 고리: 대기 중(잡기를 누를 수 있을 때)은 민트, 동작 중은 노랑. state.phase 를 읽기만 한다
  let ringIdle = true;
  MAT.coil = gloss(0x2a2140, 0.35, 0.3, 0.7);
  const CM = {
    coat: coat(CLOOK.coat, 0.2, CLOOK.glow, CLOOK.metal), chrome: CHROME, gold: GOLD, steel: MAT.steel, dark: MAT.coil, coil: MAT.coil, led: ringMat, lens: lamp(hex(MINT), 0.8),
    trim: coat(CLOOK.trim, 0.3), badge: coat(CLOOK.badge, 0.35), mark: coat(CLOOK.mark || CLOOK.coat, 0.3, CLOOK.mark ? 0 : CLOOK.glow), icing: coat(CLOOK.cap || 0xffffff, 0.42, 0x1c1216),
  };
  const dress = (parts) => { const g = new THREE.Group(); for (const k in parts) { const m = new THREE.Mesh(parts[k], CM[k]); m.castShadow = k === 'coat' || k === 'chrome'; g.add(m); } return g; };
  const claw = new THREE.Group(), hub = dress(KIT.hub), cap = dress(KIT.cap); scene.add(claw); claw.add(hub, cap);
  hub.scale.setScalar(HK); hub.position.y = HUB_Y; cap.scale.setScalar(HK); cap.position.y = HUB_Y + 1.5 * HK;
  const BLADE_MAT = gloss(CLOOK.chrome || 0xf2f5fc, 0.15, 1, 1.15); BLADE_MAT.vertexColors = true;      // 홈에만 스킨 색이 밴 크롬
  const PRONG = window.PC.clawProng(THREE, CLOOK), PM = { blade: BLADE_MAT, coat: CM.coat, gold: GOLD, dark: MAT.coil };
  const prongs = DIRS.map((d) => {
    const arm = new THREE.Group(), g = new THREE.Group();
    arm.position.set(d.x * RIG.S[0], RIG.S[1], d.z * RIG.S[0]);
    arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(d.x, 0, d.z), UP, new THREE.Vector3(-d.z, 0, d.x)));
    for (const k in PRONG) { const m = new THREE.Mesh(PRONG[k], PM[k]); m.castShadow = k === 'blade' || k === 'coat'; g.add(m); }
    arm.add(g); claw.add(arm); return g;
  });

  const CORD_MAT = gloss(0xffffff, 0.3, 0.5, 0.8); CORD_MAT.vertexColors = true;
  const CABLE = window.PC.clawCable(THREE, CORD_MAT, CLOOK.trim);
  scene.add(CABLE.mesh);
  const capAt = (y) => HUB_Y + (1.5 + y) * HK;      // 마개 좌표 → 집게 좌표의 높이
  const cableIn = { gx: 0, gz: 0, top: RAIL_Y - 0.5, pos: claw.position, quat: claw.quaternion, end: capAt(KIT.top), plug: [KIT.plug[0] * HK, capAt(KIT.plug[1]), KIT.plug[2] * HK], slack: 0, time: 0, xw: XW, zw: ZW };
  function resize() {
    const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  view.el0 = view.el = view.elTarget = 0.5; view.elMin = 0.12; view.elMax = 0.66; view.azMax = Math.PI / 2;
  let opened = false;
  function openTop() {
    opened = true;
    const b = new THREE.Box3();
    for (const m of machine) if (b.setFromObject(m).min.y >= TOP_Y - 0.05) m.visible = false;
    for (const m of upper) m.visible = true;
  }
  function updateView(dt) {
    if (!opened) openTop();
    const e = 1 - Math.pow(0.0004, dt);
    view.az += (view.target - view.az) * e;
    view.el += (view.elTarget - view.el) * e;
    const el = view.el, half = camera.fov * Math.PI / 360, tw = Math.tan(half) * camera.aspect;
    const sn = Math.abs(Math.sin(view.az)), cs = Math.cos(view.az);
    const c0 = Math.cos(view.el0), top = Math.tan(view.el0 - half), low = Math.tan(view.el0 + half);
    const fitH = (44 / (low - top) + FZ) / c0, base = Math.max(fitH, ZW + (XW + 1.1) / tw);   // d18: 앞기둥의 불빛 띠까지 들어온다
    const dist = Math.max(fitH * (1 - 0.13 * sn), XW * sn + ZW * cs + (XW + 1.1 - ZW * sn) * cs / tw, XW * sn - ZW * cs + (XW * cs + (ZW + 0.8) * sn) / tw);
    const cy = TOP_Y - base * Math.sin(view.el0) + (base * c0 - FZ) * top + clamp((base - fitH) * 0.16, 0, 2.6);      // 화면 위끝이 가로대에 오는 높이. 보통 폰에서 14 ~ 17(안쪽 한가운데)
    camera.position.set(
      Math.sin(view.az) * Math.cos(el) * dist,
      cy + Math.sin(el) * dist,
      Math.cos(view.az) * Math.cos(el) * dist);
    camera.lookAt(0, cy, 0);
    posts.forEach((p, i) => {
      const f = clamp((view.az * (i ? 1 : -1) - 0.08) / 0.25, 0, 1), m = p.material;
      if (m.transparent !== f > 0) { m.transparent = f > 0; m.depthWrite = !(f > 0); m.needsUpdate = true; }
      m.opacity = 1 - 0.88 * f;
      if (p.led) for (const e of p.led) e.visible = f < 0.5;
    });
  }

  const LERPED = ['gx', 'gz', 'sx', 'sz', 'clawY'];
  const prevS = {}, curS = {}, prevQ = new THREE.Quaternion(), prevT = [0, 0, 0], drawT = [0, 0, 0];      // 집게의 자세와 손가락의 각도도 섞는다
  let hasPrev = false;
  function snapshot() {
    for (const k of LERPED) prevS[k] = state[k];
    prevQ.copy(G.rig.quat); for (let i = 0; i < 3; i++) prevT[i] = tips[i].th;
    for (const d of dolls) {
      d.px = d.x; d.py = d.y; d.pz = d.z;
      if (!d.pq) d.pq = new THREE.Quaternion();
      d.pq.copy(d.q);
    }
    hasPrev = true;
  }
  function syncScene(alpha) {
    art.syncPanels(camera);
    const s = state;
    const a = hasPrev && alpha >= 0 && alpha < 1 ? alpha : 1;
    if (a < 1) for (const k of LERPED) { curS[k] = s[k]; s[k] = lerp(prevS[k], curS[k], a); }
    try {
      drawState(a);
    } finally {
      if (a < 1) for (const k of LERPED) s[k] = curS[k];
    }
  }

  const Z_AXIS = new THREE.Vector3(0, 0, 1);
  const _dq = new THREE.Quaternion(), SOFT = !!window.PC.softSkin;      // 눌림과 출렁임(soft.js)
  function drawState(a) {
    const s = state, hx = hubX(), hz = hubZ(), cy = s.clawY;
    bridge.position.x = s.gx;
    trolley.position.set(s.gx, RAIL_Y + 0.4, s.gz);
    claw.position.set(hx, cy, hz); claw.quaternion.copy(G.rig.quat); if (a < 1) claw.quaternion.slerpQuaternions(prevQ, _q.copy(G.rig.quat), a);
    cableIn.gx = s.gx; cableIn.gz = s.gz; cableIn.slack = G.rig.B.on ? Math.max(0, G.rig.B.slack) : 0; cableIn.time = s.time - (1 - a) * (window.PC.STEP || 0);
    CABLE.draw(cableIn);
    const idleNow = s.phase === 'idle';        // 디자인(8판): 상태 고리 색
    if (idleNow !== ringIdle) { ringIdle = idleNow; ringMat.color.setHex(idleNow ? hex(MINT) : 0xffd84d); }
    for (let i = 0; i < 3; i++) { const t = a < 1 ? lerp(prevT[i], tips[i].th, a) : tips[i].th; drawT[i] = prongs[i].rotation.z = t; }
    for (const d of dolls) {
      if (a < 1 && d.pq) {             // 방금 생긴 인형은 직전 값이 없으므로 그대로 그린다
        d.mesh.position.set(lerp(d.px, d.x, a), lerp(d.py, d.y, a), lerp(d.pz, d.z, a));
        _dq.slerpQuaternions(d.pq, d.q, a);
      } else {
        d.mesh.position.set(d.x, d.y, d.z);
        _dq.copy(d.q);
      }
      if (d.held && !s.fs) {      // grip_moon.js 는 실제로 매달려 흔들리므로 그림으로 흔들지 않는다
        const wob = s.slipMode === 'secure' ? 0.03 : 0.1 + (1 - s.carryF) * 0.18;
        _q.setFromAxisAngle(Z_AXIS, Math.sin(s.time * 8) * wob);
        d.mesh.quaternion.copy(_q).multiply(_dq);
      } else {
        d.mesh.quaternion.copy(_dq);
      }
      if (SOFT) window.PC.softPose(G, d);
    }
    if (window.PC.clawFit) window.PC.clawFit(G, claw, prongs, drawT);      // 그려진 인형의 겉에 얹히게 손가락을 벌리고 인형을 비켜 그린다(claw_fit.js)
    if (SOFT) window.PC.softTouch(G, claw, prongs);
  }

  Object.assign(G, { scene, renderer, camera, stage, resize, updateView, syncScene, snapshot, std, SPH, CONE });
  if (window.PC.themeFall) window.PC.themeFall(G);
  return true;
};

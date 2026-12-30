'use strict';
(function () {
  const P = window.PC; if (!P) return;
  const LINE = [[1.9, -2.24], [2.3, -3], [2.6, -5.2], [1.55, -6.5], [0.2, -7.3]], N = LINE.length;
  const SK = P.SOFT = {
    clear: 0.28,      // 날의 가운데에서 이만큼 안쪽까지 겉을 물린다(날 두께의 반보다 조금 크게)
    press: 0.2, sink: 0.035,
    puff: 0.12,       // 날 양옆으로 천이 부풀어 오르는 높이
    half: 0.5, wall: 0.85, fade: [0.9, 1.7], side: [1.3, 2.3], cap: 0.6,      // 옆으로 이만큼 떨어지면 그대로 둔다, 아무리 깊어도 이만큼만 들어간다 / 골 바닥의 반너비, 골 옆면의 기울기, 날보다 이만큼 넘게 튀어나온 곳(귀 끝)은 두고 간다
    over: 0.45, give: 0.82,       // 1 이면 납작하게 붙는다. 조금 남겨야 겹친 부위(발, 목도리)의 앞뒤가 뒤바뀌지 않는다
    shade: 0.42,      // 골 속의 그늘
    w: 15, damp: 0.17, land: 0.0075, lift: 0.005, lag: 0.008, poke: 1.8, max: 0.1, hug: 0.03,      // 출렁임: 빠르기, 잦아드는 정도, 부딪힘·들림·쏠림의 세기, 집게가 얹힐 때, 한도, 쥐었을 때 홀쭉해지는 정도
  };
  const U = { uSp: { value: new Float32Array(3 * N * 3) }, uSc: { value: new Float32Array([0, -99, 0, 0]) }, uSk: { value: 0 } };
  const f = (x) => { const s = String(x); return /[.e]/.test(s) ? s : s + '.0'; };
  const HEAD = 'uniform vec3 uSp[' + 3 * N + '];\nuniform vec4 uSc;\nuniform float uSk;\nattribute vec4 lay;\nattribute vec2 arm;\n';
  const BODY = (lit) => `
  { vec4 sW = modelMatrix * vec4(transformed + lay.xyz, 1.0); vec3 sD = sW.xyz - uSc.xyz;
    if (dot(sD, sD) < uSc.w) {
      float sB = 1e3; vec3 sC = sW.xyz;
      for (int i = 0; i < 3; i++) for (int j = 0; j < ${N - 1}; j++) {
        vec3 a = uSp[i * ${N} + j], e = uSp[i * ${N} + j + 1] - a, c = a + e * clamp(dot(sW.xyz - a, e) / dot(e, e), 0.0, 1.0); float d = distance(c, sW.xyz);
        if (d < sB) { sB = d; sC = c; }
      }
      if (sB < 3.6) {
        vec3 m = normalize(sC - modelMatrix[3].xyz), v = sW.xyz - sC; float h = dot(v, m); vec3 l = v - m * h; float r = length(l), o = max(r - ${f(SK.half)}, 0.0);
        float k = h + ${f(SK.clear)} + uSk * ${f(SK.press)} - ${f(SK.wall)} * o * o / (o + 0.25), q = (k < -0.3 ? 0.0 : k > 0.3 ? k : (k + 0.3) * (k + 0.3) / 1.2) * ${f(SK.give)} * (1.0 - smoothstep(${f(SK.fade[0])}, ${f(SK.fade[1])}, h)) * (1.0 - smoothstep(${f(SK.side[0])}, ${f(SK.side[1])}, r));
        q /= pow(1.0 + pow(q / ${f(SK.cap)}, 3.0), 0.3333);
        q -= uSk * ${f(SK.puff)} * exp(-(r - 1.55) * (r - 1.55) * 2.6) * smoothstep(-1.5, -0.2, h) * (1.0 - smoothstep(0.6, 1.6, h));
        q *= 1.0 - 0.85 * arm.x;
        if (abs(q) > 0.001) {
          sW = modelMatrix * vec4(transformed, 1.0); sW.xyz -= m * q; mvPosition = viewMatrix * sW; gl_Position = projectionMatrix * mvPosition;
          float b = smoothstep(0.0, 0.4, q) * (1.0 - arm.y);
          if (lay.w > 0.0) { vec4 e = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${f(SK.over)} * smoothstep(0.0, 0.4, abs(q)) * lay.w, 0.0)); gl_Position.z = e.z / e.w * gl_Position.w; }      // 얇게 붙은 천은 늘 밑의 겉보다 앞
          #ifdef USE_COLOR
          vColor.rgb *= 1.0 - ${f(SK.shade)} * b * (1.0 - smoothstep(0.2, 1.3, r));
          #endif
          ${lit ? `vec3 n = normalize(m - l / max(r, 1e-3) * ${f(SK.wall)} * smoothstep(0.0, 0.5, o)); vNormal = normalize(mix(vNormal, (viewMatrix * vec4(n, 0.0)).xyz, b * 0.75));` : ''}
        }
      }
    } }`;
  P.softSkin = (m) => {
    if (!m || m.userData.soft || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) return m;
    m.userData.soft = true;
    const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '', lit = !m.isMeshBasicMaterial;
    m.onBeforeCompile = function (sh, r) {
      was.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <project_vertex>', '#include <project_vertex>\n' + BODY(lit));
    };
    m.customProgramCacheKey = () => key + '|soft';
    m.needsUpdate = true;
    return m;
  };

  P.softTouch = function (G, claw, pr) {
    const s = G.state, S = P.RIG.S, a = U.uSp.value, e = claw.matrixWorld.elements; let n = 0;
    claw.updateMatrixWorld();
    for (let i = 0; i < 3; i++) {
      const D = G.DIRS[i], th = pr[i].rotation.z, c = Math.cos(th), k = Math.sin(th);
      for (const p of LINE) {
        const x = p[0] - S[0], y = p[1] - S[1], r = S[0] + x * c - y * k, X = D.x * r, Y = S[1] + x * k + y * c, Z = D.z * r;
        a[n++] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; a[n++] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; a[n++] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
      }
    }
    const c = U.uSc.value, on = s.phase !== 'idle';
    c[0] = e[12] - e[4] * 4.6; c[1] = e[13] - e[5] * 4.6; c[2] = e[14] - e[6] * 4.6; c[3] = on ? 56 : 0;
    const star = (d) => d.type.star && (d.grip || d === s.held);      // 별 인형은 얼굴이 가려지지 않게 눌림 없이 출렁이기만 한다
    const want = !G.dolls.some(star) && ((s.phase === 'close' && G.dolls.some((d) => d.grip)) || ((s.phase === 'rise' || s.phase === 'return') && s.held)) ? 1 : 0, dt = Math.min(Math.max(s.time - (U.t || 0), 0), 0.1); U.t = s.time;
    U.uSk.value += (want - U.uSk.value) * (1 - Math.exp(-dt * 7));
  };
  P.softSink = () => U.uSk.value * SK.sink;
  P.softRest = () => { U.uSc.value[3] = 0; };      // 다른 장면(인형 그림 찍기)에는 집게가 없다

  let A = null, Q = null;
  P.softPose = function (G, d) {
    const s = G.state, m = d.mesh; let o = d.soft;
    if (!o) o = d.soft = { y: 0, x: 0, z: 0, vy: 0, vx: 0, vz: 0, px: d.vx, py: d.vy, pz: d.vz, t: s.time, grip: false };
    const dt = s.time - o.t; o.t = s.time;
    if (dt > 0 && dt < 0.25) {
      const held = d === s.held || d.held, ux = d.vx - o.px, uy = d.vy - o.py, uz = d.vz - o.pz;
      if (held || Math.abs(uy) > 1.5) o.vy += held ? uy * SK.lift * SK.w : -uy * SK.land * SK.w;
      const least = held ? 0 : 1.2; if (Math.abs(ux) > least) o.vx += ux * SK.lag * SK.w; if (Math.abs(uz) > least) o.vz += uz * SK.lag * SK.w;
      if (d.grip && !o.grip) o.vy -= SK.poke;
      o.grip = !!d.grip;
      const aim = held ? SK.hug : 0, n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n, w2 = SK.w * SK.w, c = 2 * SK.damp * SK.w;
      for (let i = 0; i < n; i++) for (const [k, v, g] of [['y', 'vy', aim], ['x', 'vx', 0], ['z', 'vz', 0]]) { o[v] += (-(o[k] - g) * w2 - o[v] * c) * h; o[k] += o[v] * h; if (o[k] > SK.max || o[k] < -SK.max) { o[k] = Math.sign(o[k]) * SK.max; o[v] *= 0.3; } }
    }
    o.px = d.vx; o.py = d.vy; o.pz = d.vz;
    if (Math.abs(o.y) + Math.abs(o.x) + Math.abs(o.z) + (Math.abs(o.vy) + Math.abs(o.vx) + Math.abs(o.vz)) * 0.05 < 0.004) { if (!m.matrixAutoUpdate) { m.matrixAutoUpdate = true; o.y = o.x = o.z = o.vy = o.vx = o.vz = 0; } return; }
    if (!A) { A = m.matrix.clone(); Q = m.position.clone(); }
    const k = 1 + o.y, l = 1 / Math.sqrt(k);
    A.set(l, o.x, 0, 0, 0, k, 0, 0, 0, o.z, l, 0, 0, 0, 0, 1);
    m.matrixAutoUpdate = false;
    m.matrix.compose(Q.set(0, 0, 0), m.quaternion, m.scale).premultiply(A).setPosition(m.position.x, m.position.y + (d.held || d === s.held ? 0 : o.y * d.r * 0.85), m.position.z);
    m.matrixWorldNeedsUpdate = true;
  };
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initDolls !== 'function') return;

  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = P.T('인형 모양 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }
  const baseInit = P.initDolls;
  P.initDolls = function (G) {
    try { G.dollMesh = G.moonOff && G.moonOff.dolls ? null : makeSkin(G); } catch (e) { G.dollMesh = null; warn(e); }
    return baseInit(G);
  };

  function makeSkin(G) {
    const { THREE, std, SPH, CONE } = G;
    if (!P.THREE) P.THREE = THREE;      // 내 방(index.html)에는 PC.THREE 가 없다. 스테이지 인형 파일이 새 모양을 만들 때 쓴다
    const W = 512, H = 256, TAU = Math.PI * 2, RAD = Math.PI / 180;
    const PXD = W / 360;                    // 1도 = 몇 픽셀 (가로·세로 같다)

    const SKIN = {
      chick: { body: '#ffcf38', belly: '#ffe9a6', fluff: 0.8, thread: 'rgba(150,95,20,', eye: '#b4702c' },
      bunny: { body: '#ff9cc0', belly: '#ffc6da', fluff: 0.3, thread: 'rgba(190,70,120,', figure: [0.9, 0.1, 0], eye: '#c2558c' },
      cat:   { body: '#a9a1c4', belly: '#d8d2e4', fluff: 0.3, thread: 'rgba(70,60,100,', figure: [0.82, 0.18, 0.08], eye: '#3f9fc0' },
      bear:  { body: '#925a38', belly: '#e0b98c', fluff: 0.5, thread: 'rgba(70,35,15,', figure: [0.82, 0.18, 0.06], eye: '#b0692e' },
      frog:  { body: '#7ccb46', belly: '#e3e8b8', fluff: 0.3, thread: 'rgba(40,100,30,', figure: [0.88, 0.12, 0], eye: '#d09a2c' },
    };
    const MORE = P.MORE || {};
    for (const id in MORE) SKIN[id] = MORE[id].skin;

    function rng(seed) {
      let s = seed >>> 0;
      return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function canvasTex(w, h, draw, k) {
      const c = document.createElement('canvas');
      c.width = w * (k || 1); c.height = h * (k || 1);
      const g = c.getContext('2d');
      g.scale(k || 1, k || 1);
      draw(g);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }
    function rim(sh) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n' +
        'float plushRim = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);\n' +
        'totalEmissiveRadiance += diffuseColor.rgb * (plushRim * plushRim * plushRim * 0.5);');
    }
    function plush(tex) {
      const m = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.5, roughness: 0.95, vertexColors: true });
      m.onBeforeCompile = rim;
      m.userData.cloth = true;                               // 색이 다른 인형(P.tintDoll)이 물들이는 천
      return m;
    }
    function px(x, y, z) {
      const L = Math.hypot(x, y, z) || 1;
      let u = 0.25 + Math.atan2(x, z) / TAU;
      if (u < 0) u += 1;
      return [u * W, Math.acos(y / L) / Math.PI * H];
    }
    const sizePx = (s) => Math.asin(Math.min(s, 1)) / RAD * PXD;   // 반지름 대비 크기 → 픽셀

    function fur(g, x0, y0, w, h, rnd, fluff) {
      const n = Math.round(w * h * 0.11 * (1 + 0.5 * fluff) / 12);
      g.lineCap = 'round';
      for (let b = 0; b < 12; b++) {
        const light = b % 2 === 0, k = b / 11;
        g.lineWidth = 0.6 + rnd() * 0.5;
        g.strokeStyle = light
          ? 'rgba(255,255,255,' + (0.08 + k * 0.12).toFixed(3) + ')'
          : 'rgba(60,25,40,' + (0.03 + k * 0.06).toFixed(3) + ')';   // d8: 긁힌 자국처럼 보이던 어두운 결을 절반으로
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const x = x0 + rnd() * w, y = y0 + rnd() * h;
          const len = 2.5 + rnd() * (3 + 3 * fluff), a = Math.PI / 2 + (rnd() - 0.5) * (0.9 + fluff);
          g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        }
        g.stroke();
      }
    }
    function felt(g, x0, y0, w, h, rnd) {
      for (let b = 0; b < 6; b++) {
        g.fillStyle = b % 2 ? 'rgba(60,25,40,' + (0.03 + b * 0.012) + ')' : 'rgba(255,255,255,' + (0.1 + b * 0.03) + ')';
        g.beginPath();
        for (let i = Math.round(w * h * 0.03); i > 0; i--) g.rect(x0 + rnd() * w, y0 + rnd() * h, 0.9 + rnd(), 0.9 + rnd());
        g.fill();
      }
    }
    function seam(g, x, y0, y1, thread) {
      g.lineCap = 'round';
      g.strokeStyle = thread + '0.3)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
      g.strokeStyle = thread + '0.55)'; g.lineWidth = 1.6;
      for (let y = y0 + 3; y < y1; y += 7) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y + 1.5); g.stroke(); }
    }
    function bellyPatch(g, rnd, color) {
      const cx = W * 0.25, cy = 122 * PXD, rx = 34 * PXD, ry = 25 * PXD;
      g.save();
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
      g.fillStyle = color; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      fur(g, cx - rx, cy - ry, rx * 2, ry * 2, rnd, 0.3);
      g.restore();
      g.save();
      g.setLineDash([4, 3.5]); g.lineWidth = 1.6; g.strokeStyle = 'rgba(90,60,70,0.4)';
      g.beginPath(); g.ellipse(cx, cy, rx - 2.5, ry - 2.5, 0, 0, TAU); g.stroke();
      g.restore();
    }
    function blush(g, x, y, z, size, rgb, alpha) {
      const p = px(x, y, z), rad = sizePx(size);
      const gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], rad);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
      gr.addColorStop(0.55, 'rgba(' + rgb + ',' + (alpha * 0.6).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(p[0] - rad, p[1] - rad, rad * 2, rad * 2);
    }
    function curve(g, a, m, b, width, color) {
      const A = px(a[0], a[1], a[2]), M = px(m[0], m[1], m[2]), B = px(b[0], b[1], b[2]);
      g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
      g.beginPath(); g.moveTo(A[0], A[1]);
      g.quadraticCurveTo(2 * M[0] - (A[0] + B[0]) / 2, 2 * M[1] - (A[1] + B[1]) / 2, B[0], B[1]);
      g.stroke();
    }
    function stripe(g, side, th0, th1, hw, color) {
      const N = 10, Lp = [], Rp = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, th = th0 + (th1 - th0) * t, sn = Math.max(Math.sin(th * RAD), 0.2);
        const mid = side / sn, half = hw * Math.sin(Math.PI * t) / sn, y = th * PXD;
        Lp.push([(90 + mid - half) * PXD, y]); Rp.push([(90 + mid + half) * PXD, y]);
      }
      g.fillStyle = color; g.beginPath(); g.moveTo(Lp[0][0], Lp[0][1]);
      for (let i = 1; i <= N; i++) g.lineTo(Lp[i][0], Lp[i][1]);
      for (let i = N; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]);
      g.closePath(); g.fill();
    }
    function backBand(g, th, span, hh, color) {
      const cx = 270 * PXD, y = th * PXD, dx = span * PXD, dy = hh * PXD * 2;
      g.fillStyle = color; g.beginPath(); g.moveTo(cx - dx, y);
      g.quadraticCurveTo(cx, y - dy, cx + dx, y);
      g.quadraticCurveTo(cx, y + dy, cx - dx, y);
      g.fill();
    }

    let swap = null;
    function makeSwap(id, odd) {
      const S = SKIN[id], C = (c) => new THREE.Color(c).getHSL({}), a = C(S.body), b = C(odd.to), memo = {};
      return (color) => {
        const key = String(color).toLowerCase();
        if (memo[key]) return memo[key];
        if (key === S.body.toLowerCase()) return (memo[key] = odd.to);
        if (odd.belly && key === S.belly.toLowerCase()) return (memo[key] = odd.belly);
        const c = C(color), far = Math.min(Math.abs(c.h - a.h), 1 - Math.abs(c.h - a.h));
        const kin = a.s > 0.14 ? c.s > 0.14 && far < 0.065 : c.s <= 0.2 && Math.abs(c.l - a.l) < 0.3;
        if (!kin) return (memo[key] = color);
        const l = c.l > a.l ? b.l + (c.l - a.l) / (1.001 - a.l) * (1 - b.l) : c.l / (a.l + 0.001) * b.l;
        return (memo[key] = '#' + new THREE.Color().setHSL((b.h + (a.s > 0.14 ? c.h - a.h : 0) + 1) % 1, Math.min(c.s / Math.max(a.s, 0.14) * b.s, 1) * (c.l < a.l - 0.04 ? 0.62 : 1), Math.min(Math.max(l, 0), 1)).getHexString());
      };
    }
    const brush = (g) => !swap ? g : new Proxy(g, { get: (o, k) => typeof o[k] === 'function' ? o[k].bind(o) : o[k], set: (o, k, v) => { o[k] = (k === 'fillStyle' || k === 'strokeStyle') && typeof v === 'string' && v[0] === '#' ? swap(v) : v; return true; } });
    const PAINT = {
      chick(g) {
        for (const k of [-1, 1]) blush(g, k * 0.6, -0.02, 0.76, 0.17, '255,110,110', 0.75);
      },
      bunny(g) {
        for (const k of [-1, 1]) blush(g, k * 0.6, -0.1, 0.78, 0.17, '255,70,120', 0.7);
      },
      cat(g) {
        const c = '#6d6490';
        stripe(g, 0, 14, 50, 3.6, c);                               // 이마 줄무늬 셋
        stripe(g, -13, 24, 50, 3.0, c);
        stripe(g, 13, 24, 50, 3.0, c);
        for (const k of [-1, 1]) for (const e of [[88, 1], [104, 0.85]]) {     // d12: 볼 옆 줄무늬 둘씩
          const x = (90 + k * 72) * PXD, y = e[0] * PXD, L = 17 * PXD * e[1], h = 3.4 * PXD;
          g.fillStyle = c; g.beginPath(); g.moveTo(x - k * L, y + h); g.quadraticCurveTo(x, y - h, x + k * L, y - h * 0.4); g.quadraticCurveTo(x, y + h * 1.6, x - k * L, y + h); g.fill();
        }
        backBand(g, 52, 46, 3.0, c);                                // 등 줄무늬 (굴러다닐 때 보인다)
        backBand(g, 72, 52, 3.4, c);
        backBand(g, 92, 46, 3.0, c);
        for (const k of [-1, 1]) blush(g, k * 0.62, -0.2, 0.74, 0.13, '255,120,150', 0.55);
      },
      bear(g) {
        for (const k of [-1, 1]) blush(g, k * 0.66, -0.12, 0.72, 0.15, '255,90,110', 0.6);
      },
      frog(g) {
        const c = '#2b2140';
        g.fillStyle = 'rgba(74,150,50,0.45)';                                                   // 등의 얼룩점
        for (const e of [[0.5, 0.5, -0.7, 0.15], [-0.45, 0.35, -0.8, 0.19], [0.1, 0.75, -0.65, 0.12], [-0.9, 0.3, -0.4, 0.12]]) {
          const q = px(e[0], e[1], e[2]), sn = Math.max(Math.sin(q[1] / H * Math.PI), 0.25);
          g.beginPath(); g.ellipse(q[0], q[1], sizePx(e[3]) / sn, sizePx(e[3]), 0, 0, TAU); g.fill();
        }
        curve(g, [-0.2, 0.13, 0.97], [0, 0.03, 1], [0.2, 0.13, 0.97], 3.6, c);                    // 살짝 웃는 입
        for (const k of [-1, 1]) {
          blush(g, k * 0.72, 0.02, 0.69, 0.15, '255,120,140', 0.8);
        }
      },
    };

    const DRAW = { W, H, TAU, PXD, px, sizePx, fur, felt, blush, curve, stripe, backBand };
    const bodyMats = {}, bk = (t) => t.id + (LOD === 2 ? '~' : '');      // 넓은 방의 인형은 작게 보이므로 그림도 반 크기로 따로 만든다
    function bodyMat(t) {
      const key = bk(t);
      if (bodyMats[key]) return bodyMats[key];
      const id = t.base || t.id, S = SKIN[id], rnd = rng(1000 + id.length * 97 + id.charCodeAt(0));
      const tex = canvasTex(W, H, (g0) => {
        const g = brush(g0);
        g.fillStyle = S.body; g.fillRect(0, 0, W, H);
        if (S.felt) felt(g, 0, 0, W, H, rnd); else fur(g, 0, 0, W, H, rnd, S.fluff);
        if (!S.figure && !S.bare) bellyPatch(g, rnd, S.belly);
        if (PAINT[id]) PAINT[id](g); else if (MORE[id].paint) MORE[id].paint(g, Object.assign({ rnd }, DRAW));
        if (S.seam !== false) for (const x of [0, W * 0.5, W * 0.75, W]) seam(g, x, H * 0.08, H * 0.92, S.thread);   // 양옆과 등
        g.setLineDash([3, 3]); g.lineWidth = 1.1; g.strokeStyle = S.thread + '0.42)';            // d12: 이마와 배 한가운데의 가는 바느질 줄
        if (S.seam !== false) for (const e of S.figure ? [[0.05, 0.33]] : [[0.05, 0.36], [0.62, 0.95]]) { g.beginPath(); g.moveTo(W * 0.25, H * e[0]); g.lineTo(W * 0.25, H * e[1]); g.stroke(); }
        g.setLineDash([]);
      }, LOD === 2 ? 1 : 2);
      return (bodyMats[key] = plush(tex));
    }
    const cloths = {};
    function cloth(kind) {
      if (cloths[kind]) return cloths[kind];
      const vc = { vertexColors: true };
      let m;
      if (kind === 'fur' || kind === 'felt') {
        const rnd = rng(kind === 'fur' ? 7 : 11);
        const tex = canvasTex(W, H, (g) => { g.fillStyle = '#ebebeb'; g.fillRect(0, 0, W, H); if (kind === 'fur') fur(g, 0, 0, W, H, rnd, 0.4); else felt(g, 0, 0, W, H, rnd); });
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        m = plush(tex);
      } else if (kind === 'jelly') {                         // 말랑한 젤리: 속이 비칠 듯 가장자리가 환하다
        m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.16 }, vc));
        m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat jr = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);\ntotalEmissiveRadiance += diffuseColor.rgb * (0.16 + jr * jr * 0.75);'); };
        m.userData.cloth = true;
      } else if (kind === 'satin') { m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.38, metalness: 0.12 }, vc)); m.onBeforeCompile = rim; m.userData.cloth = true; }
      else if (kind === 'gloss') m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.32 }, vc));
      else if (kind === 'flat') m = new THREE.MeshBasicMaterial(vc);
      else m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false }, vc));      // 'clear' 유리
      return (cloths[kind] = m);
    }
    const dyes = {};
    function dye(kind, color) {
      if (swap && (kind === 'fur' || kind === 'felt' || kind === 'jelly' || kind === 'satin')) color = swap(color);
      const key = kind + color;
      if (dyes[key]) return dyes[key];
      const c = new THREE.Color(color);
      if (kind === 'fur' || kind === 'felt') c.multiplyScalar(1.2);      // 천 그림의 바탕(#ebebeb)만큼 되돌린다
      return (dyes[key] = { userData: { base: cloth(kind), dye: c, kind } });
    }
    const part = (color) => dye('fur', color);
    const weaves = {};
    function weave(name, draw, w, h) {
      if (swap) name += '*';
      if (weaves[name]) return weaves[name];
      const tex = canvasTex(w || 256, h || 128, (g) => draw(brush(g), w || 256, h || 128, Object.assign({ rnd: rng(name.length * 131 + name.charCodeAt(0)) }, DRAW)), 2);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return (weaves[name] = plush(tex));
    }
    const tone = (color, k) => '#' + (k < 1 ? new THREE.Color(color).multiplyScalar(0.25 + 0.75 * k).lerp(new THREE.Color('#46283a'), (1 - k) * 0.95) : new THREE.Color(color).lerp(new THREE.Color('#ffffff'), Math.min(k - 1, 1))).getHexString();

    const dot = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
    const eyeMats = {};
    function eye(ring, kind) {
      const key = ring + (kind || '');
      if (eyeMats[key]) return eyeMats[key];
      const tex = canvasTex(256, 128, (g) => {
        g.fillStyle = '#120b1e'; g.fillRect(0, 0, 256, 128);
        const c = new THREE.Color(ring), rgb = [c.r, c.g, c.b].map((v) => Math.round(Math.pow(v, 1 / 2.2) * 255)).join();
        let q = g.createRadialGradient(64, 92, 3, 64, 80, 46);
        q.addColorStop(0, 'rgba(' + rgb + ',1)'); q.addColorStop(0.45, 'rgba(' + rgb + ',.55)'); q.addColorStop(1, 'rgba(' + rgb + ',0)');
        g.fillStyle = q; g.fillRect(0, 0, 128, 128);
        dot(g, 64, 62, 20, 23, 'rgba(14,8,24,.9)');                                                   // 동공
        g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(64, 64, 36, 0.35, Math.PI - 0.35); g.stroke();   // 아래 반사
        if (kind === 'star') { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, r = i % 2 ? 5.5 : 19; g.lineTo(50 + Math.cos(a) * r, 42 + Math.sin(a) * r); } g.closePath(); g.fill(); }
        else dot(g, 50, 41, 14, 15.5, '#fff');
        dot(g, 80, 78, 6, 6.5, 'rgba(255,255,255,.85)'); dot(g, 77, 44, 3, 3, 'rgba(255,255,255,.6)');
      }, 2);
      const m = new THREE.MeshBasicMaterial({ map: tex });
      m.userData.eye = true;
      return (eyeMats[key] = m);
    }
    const EYE = eye('#9a5fc0');

    const FORM = new Map();
    const HI = new THREE.SphereGeometry(1, 40, 28);          // 머리·몸처럼 큰 덩어리용 (각진 윤곽이 안 보이게)
    const PEAR_K = 0.16;                                     // 아래가 통통한 몸: 가로만 (1 - K·y) 배
    const PEAR = new THREE.SphereGeometry(1, 32, 22);        // d11: 40×28 → 32×22 (머리 아래에 반쯤 가려진다)
    function pearPoint(p, n) {                               // 단위 공의 점 p → 자리와 법선
      const s = 1 - PEAR_K * p.y, x = p.x * s;
      n.set(x / (s * s), p.y + PEAR_K * x * x / (s * s * s), p.z).normalize();
      p.x = x;
    }
    {
      const pos = PEAR.attributes.position, nor = PEAR.attributes.normal, p = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i); pearPoint(p, n);
        pos.setXYZ(i, p.x, p.y, p.z); nor.setXYZ(i, n.x, n.y, n.z);
      }
    }
    const ball = { at(v, p, n) { p.copy(v); n.copy(v); }, rad: () => 1 };
    FORM.set(SPH, ball); FORM.set(HI, ball); FORM.set(PEAR, { at(v, p, n) { p.copy(v); pearPoint(p, n); }, rad: () => 1 });
    const forms = {};
    function blob(name, R, w, h) {
      if (forms[name]) return forms[name];
      const e = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3(), qa = new THREE.Vector3(), qb = new THREE.Vector3();
      const at0 = (v, o) => o.copy(v).multiplyScalar(R(v.x, v.y, v.z));
      const f = {
        rad: (v) => R(v.x, v.y, v.z),
        at(v, p, n) {
          a.set(-v.z, 0, v.x); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); b.crossVectors(v, a);
          const D = 0.02;
          at0(e.copy(v).addScaledVector(a, D).normalize(), pa); at0(e.copy(v).addScaledVector(a, -D).normalize(), qa);
          at0(e.copy(v).addScaledVector(b, D).normalize(), pb); at0(e.copy(v).addScaledVector(b, -D).normalize(), qb);
          n.crossVectors(pb.sub(qb), pa.sub(qa)).normalize(); if (n.dot(v) < 0) n.negate();
          at0(v, p);
        },
      };
      const g = new THREE.SphereGeometry(1, w || 48, h || 32), P0 = g.attributes.position, N0 = g.attributes.normal, v = new THREE.Vector3(), p = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < P0.count; i++) { v.fromBufferAttribute(P0, i).normalize(); f.at(v, p, n); P0.setXYZ(i, p.x, p.y, p.z); N0.setXYZ(i, n.x, n.y, n.z); }
      FORM.set(g, f);
      return (forms[name] = g);
    }
    const boxy = (n) => (x, y, z) => Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), -1 / n);
    function turn(name, pts, seg, smooth) {
      if (forms[name]) return forms[name];
      let q = pts.map((e) => new THREE.Vector2(Math.max(e[0], 0.0001), e[1]));
      if (smooth) q = new THREE.SplineCurve(q).getPoints(smooth).map((e) => new THREE.Vector2(Math.max(e.x, 0.0001), e.y));
      return (forms[name] = new THREE.LatheGeometry(q, seg || 32));
    }
    function tube(name, pts, seg, side) {
      if (forms[name]) return forms[name];
      const line = new THREE.CatmullRomCurve3(pts.map((e) => new THREE.Vector3(e[0], e[1], e[2]))), N = seg || 24, M = side || 12, fr = line.computeFrenetFrames(N, false);
      const wid = (t) => { const x = t * (pts.length - 1), i = Math.min(Math.floor(x), pts.length - 2), f = x - i; return pts[i][3] + (pts[i + 1][3] - pts[i][3]) * (f * f * (3 - 2 * f)); };
      const pos = [], nor = [], uv = [], idx = [], c = new THREE.Vector3(), T = new THREE.Vector3(), d = new THREE.Vector3(), rows = [];
      for (let j = 3; j >= 1; j--) rows.push([0, -Math.sin(j / 3 * Math.PI / 2), Math.cos(j / 3 * Math.PI / 2)]);
      for (let i = 0; i <= N; i++) rows.push([i / N, 0, 1]);
      for (let j = 1; j <= 3; j++) rows.push([1, Math.sin(j / 3 * Math.PI / 2), Math.cos(j / 3 * Math.PI / 2)]);
      rows.forEach(([t, k, w], i) => {
        const f = Math.round(t * N), r = wid(t); line.getPointAt(t, c); T.copy(fr.tangents[f]);
        for (let j = 0; j <= M; j++) {
          const a = j / M * TAU; d.copy(fr.normals[f]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[f], Math.sin(a));
          pos.push(c.x + d.x * r * w + T.x * r * k, c.y + d.y * r * w + T.y * r * k, c.z + d.z * r * w + T.z * r * k);
          nor.push(d.x * w + T.x * k, d.y * w + T.y * k, d.z * w + T.z * k); uv.push(j / M, i / rows.length);
          if (i < rows.length - 1 && j < M) { const u = i * (M + 1) + j, v = u + M + 1; idx.push(u, u + 1, v, v, u + 1, v + 1); }
        }
      });
      const o = geoOf(pos, nor, uv, idx); o.userData.grid = [N + 7, M + 1];
      return (forms[name] = o);
    }
    const ring = (k, arc) => { const n = 'ring' + k + '/' + (arc || 0); return forms[n] || (forms[n] = new THREE.TorusGeometry(1, k, 16, 44, arc || TAU)); };
    function cutout(name, pts, d, b) {
      if (forms[name]) return forms[name];
      const q = new THREE.Shape();
      if (typeof pts === 'function') pts(q); else { pts.forEach((e, i) => (i ? q.lineTo(e[0], e[1]) : q.moveTo(e[0], e[1]))); q.closePath(); }
      const g = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 14 });
      g.translate(0, 0, -d / 2);
      return (forms[name] = g);
    }
    const horn = [new THREE.Vector2(0, -0.5)];
    for (let i = 0; i <= 9; i++) { const s = 1 - Math.pow(1 - i / 9, 2); horn.push(new THREE.Vector2(Math.pow(1 - s, 0.7), s - 0.5)); }
    const HORN = new THREE.LatheGeometry(horn, 18);
    const LID = new THREE.SphereGeometry(1, 20, 8, 0, TAU, 0, Math.PI / 2);   // 눈꺼풀 (위쪽 반구)
    const RING = new THREE.TorusGeometry(1, 0.12, 10, 40);
    const HI_MID = new THREE.SphereGeometry(1, 28, 18);      // 배
    const S_MID = new THREE.SphereGeometry(1, 14, 10), S_LOW = new THREE.SphereGeometry(1, 10, 7), S_TINY = new THREE.SphereGeometry(1, 8, 5);
    const RING_LOW = new THREE.TorusGeometry(1, 0.12, 6, 20);   // 왕관 테
    const lodV = new THREE.Vector3();
    let LOD = 0;
    const thin = new Map();
    function thinner(geo, size) {
      if (!LOD || geo.userData.keep) return geo;
      const grade = size > 0.45 ? LOD > 1 ? 'b' : 'a' : LOD > 1 ? 'd' : 'c', few = { a: [9, 18], b: [7, 13], c: [5, 9], d: [4, 6] }[grade];
      const known = thin.get(geo) || thin.set(geo, {}).get(geo);
      if (known[grade]) return known[grade];
      const q = geo.parameters || {}, G0 = geo.userData.grid || (geo.type === 'SphereGeometry' ? [q.heightSegments + 1, q.widthSegments + 1] : geo.type === 'LatheGeometry' ? [q.segments + 1, q.points.length] : geo.type === 'TorusGeometry' ? [q.radialSegments + 1, q.tubularSegments + 1] : null);
      const A = geo.attributes;
      let odd = !G0 || G0[0] * G0[1] !== A.position.count;
      for (let i = 0; !odd && i < A.normal.count; i++) odd = !(Math.hypot(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)) > 0.5);      // 접혀서 사라진 면이 있는 도형은 그대로 둔다
      if (odd) return (known[grade] = geo);
      const pick = (n, few) => { const L = []; const k = LOD > 2 && (n - 1) / 3 >= few ? 3 : (n - 1) / 2 >= few ? 2 : 1; for (let i = 0; i < n - 1; i += k) L.push(i); L.push(n - 1); return L; };
      const R = pick(G0[0], few[0]), C = pick(G0[1], few[1]);
      if (R.length === G0[0] && C.length === G0[1]) return (known[grade] = geo);
      const pos = [], nor = [], uv = [], idx = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(); let side = 0;
      for (const i of R) for (const j of C) { const v = i * G0[1] + j; pos.push(A.position.getX(v), A.position.getY(v), A.position.getZ(v)); nor.push(A.normal.getX(v), A.normal.getY(v), A.normal.getZ(v)); uv.push(A.uv.getX(v), A.uv.getY(v)); }
      const at = (o, v) => o.set(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]), W = C.length;
      for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < W - 1; j++) for (const f of [[0, 1, W], [W, 1, W + 1]]) {
        const v = i * W + j, x = v + f[0], y = v + f[1], z = v + f[2]; at(a, x); at(b, y); at(c, z); b.sub(a); c.sub(a); b.cross(c); if (b.lengthSq() < 1e-12) continue;
        n.set(nor[x * 3] + nor[y * 3] + nor[z * 3], nor[x * 3 + 1] + nor[y * 3 + 1] + nor[z * 3 + 1], nor[x * 3 + 2] + nor[y * 3 + 2] + nor[z * 3 + 2]); side += b.dot(n) > 0 ? 1 : -1; idx.push(x, y, z);
      }
      if (side < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
      return (known[grade] = geoOf(pos, nor, uv, idx));
    }
    function lod(m, r) {
      const geo = m.geometry;
      if (geo !== SPH && geo !== HI && geo !== RING) return geo;
      if (m.material.userData.eye) return geo;   // 눈은 얼굴의 중심이라 그대로
      lodV.setFromMatrixScale(m.matrixWorld);
      const s = Math.max(lodV.x, lodV.y, lodV.z) / r;        // 가장 긴 쪽 (r 대비)
      if (geo === HI) return s < 0.6 ? HI_MID : geo;
      if (geo === RING) return s < 0.3 ? RING_LOW : geo;
      return s < 0.035 ? S_TINY : s < 0.06 ? S_LOW : s < 0.17 ? S_MID : geo;
    }

    const HAIR = { chick: [2200, 0.045, 0.009], bunny: [1700, 0.036, 0.008], cat: [1600, 0.036, 0.008], bear: [1900, 0.042, 0.009], frog: [1400, 0.032, 0.008] };
    for (const id in MORE) HAIR[id] = MORE[id].hair;
    const furAsk = /[?&]fur=(\d{1,3})(&|$)/.exec(location.search);
    const FUR = furAsk ? Math.min(100, Number(furAsk[1])) / 100 : 1;
    function hairs(list, solids, r, spec, rnd) {
      const pos = [], nor = [], uv = [], idx = [], col = [], tint = list[0].material.userData.dye || WHITE1;
      const p = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3(), d = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3();
      const nm = new THREE.Matrix3(), sc = new THREE.Vector3(), inv = solids.map((m) => m.matrixWorld.clone().invert());
      for (const m of list) {
        nm.getNormalMatrix(m.matrixWorld);
        sc.setFromMatrixScale(m.matrixWorld).divideScalar(r);
        const form = FORM.get(m.geometry), count = Math.round(FUR * 1.5 * spec[0] * (sc.x * sc.y + sc.y * sc.z + sc.x * sc.z) / 3);
        for (let i = 0; i < count; i++) {
          const y = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - y * y);
          v.set(Math.sin(a) * s, y, Math.cos(a) * s);
          if (m.userData.head && v.z > 0.68 && v.y > -0.5 && v.y < 0.45) continue;     // 얼굴은 비워 둔다
          form.at(v, p, n);
          p.applyMatrix4(m.matrixWorld); n.applyMatrix3(nm).normalize();
          let buried = false;                                                              // 다른 덩어리 속에 묻힌 자리는 건너뛴다
          for (let j = 0; j < solids.length && !buried; j++) { if (solids[j] === m) continue; q.copy(p).applyMatrix4(inv[j]); const l = q.length() || 1e-6; if (l < 1.7) buried = l < 0.99 * FORM.get(solids[j].geometry).rad(q.multiplyScalar(1 / l)); }
          if (buried) continue;
          d.set(n.x * 0.62 + (rnd() - 0.5) * 0.42, n.y * 0.62 - 0.46 + (rnd() - 0.5) * 0.3, n.z * 0.62 + (rnd() - 0.5) * 0.42).normalize();
          w.crossVectors(d, n);
          if (w.lengthSq() < 1e-6) continue;
          w.normalize().multiplyScalar(spec[2] * r * 1.15);
          const L = spec[1] * r * (0.4 + rnd() * 0.45), b = pos.length / 3, sh = shade(p, r, 1);
          let tu = 0.25 + a / TAU; if (tu > 1) tu -= 1;
          const tv = 1 - Math.acos(y) / Math.PI;
          pos.push(p.x - w.x, p.y - w.y, p.z - w.z, p.x + w.x, p.y + w.y, p.z + w.z, p.x + d.x * L, p.y + d.y * L, p.z + d.z * L);
          for (let j = 0; j < 3; j++) { const k = sh * (j < 2 ? 0.86 : 1.14); nor.push(n.x, n.y, n.z); uv.push(tu, tv); col.push(tint.r * k, tint.g * k, tint.b * k); }      // 뿌리는 짙고 끝은 옅다
          idx.push(b, b + 1, b + 2, b, b + 2, b + 1);        // 앞뒤 어느 쪽에서도 보이게 두 번
        }
      }
      const g = geoOf(pos, nor, uv, idx, col); g.userData.hair = true; return g;      // 털은 겉으로 치지 않는다(claw_fit.js)
    }
    const WHITE1 = new THREE.Color(1, 1, 1);
    const shade = (p, r, k) => { const u = Math.min(Math.max((p.y / r + 1.05) / 0.95, 0), 1); return k * (0.78 + 0.22 * u * u * (3 - 2 * u)); };
    function geoOf(pos, nor, uv, idx, col) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      return g;
    }
    function bake(t, src, only, at) {
      src.updateMatrixWorld(true);
      const byMat = new Map(), fur = new Map(), solids = [], big = [], sz = (m) => { lodV.setFromMatrixScale(m.matrixWorld); return Math.max(lodV.x, lodV.y, lodV.z) / t.r; };
      src.traverse((m) => {
        if (!m.isMesh) return;
        const form = FORM.get(m.geometry), data = m.material.userData;
        if (form && !data.eye && data.kind !== 'flat' && data.kind !== 'clear' && !/^(arm|ear)/.test(m.userData.rig) && sz(m) > 0.13) big.push({ m, form, inv: m.matrixWorld.clone().invert(), k: (lodV.x + lodV.y + lodV.z) / 3 / t.r, c: new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), far: Math.max(lodV.x, lodV.y, lodV.z) * 1.35 });
        if (only(m.userData.rig || '') !== true) return;
        const base = data.base || m.material;
        if (!byMat.has(base)) byMat.set(base, []);
        byMat.get(base).push(m);
        if (!form) return;
        solids.push(m);
        if ((m.material === bodyMats[bk(t)] || m.material === part(SKIN[t.base || t.id].body) || m.userData.hairy) && m.userData.hairy !== false) {
          if (!fur.has(m.material)) fur.set(m.material, []);
          fur.get(m.material).push(m);
        }
      });
      const out = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(), q = new THREE.Vector3(), c = new THREE.Vector3(), mid = new THREE.Vector3();
      const peep = [], hold = new THREE.Vector3(); let held = 0;
      src.traverse((m) => { if (!m.isMesh || !m.material.userData.eye) return; const k = sz(m) * t.r, p = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld), o = peep.find((e) => e.p.distanceTo(p) < Math.max(e.k, k) * 0.7); if (!o) peep.push({ p, k, m: m.matrixWorld.clone() }); else if (k > o.k) { o.p = p; o.k = k; o.m = m.matrixWorld.clone(); } });
      const seat = (p) => { hold.set(0, 0, 0); held = 0; for (const e of peep) { const u = Math.min(Math.max((2.8 - e.p.distanceTo(p) / e.k) / 1.5, 0), 1), w = u * u * (3 - 2 * u); hold.addScaledVector(e.p, w).addScaledVector(p, -w); held += w; } if (held > 1) { hold.divideScalar(held); held = 1; } return hold; };      // p 에서 눈 가운데까지 옮겨 갈 만큼
      const top = Math.max(0, ...big.map((e) => e.k)), trunk = big.filter((e) => e.k > top * 0.55);      // 몸통이 공 모양이 아니면(컵케이크, 푸딩, 유령, 복주머니) 어디가 몸인지 모른다 → 통째로 거의 안 눌린다. 전에는 장식을 몸으로 알아서 집는 순간 체리가 크림 속으로 사라졌다
      const limb = (p) => { if (top < 0.4) return 1; let k = 9; for (const e of trunk) { const l = q.copy(p).applyMatrix4(e.inv).length() || 1e-6; k = Math.min(k, (l - e.form.rad(q.multiplyScalar(1 / l))) * e.k * t.r); } const f = trunk.length ? Math.min(Math.max((k - 0.1) / 0.45, 0), 1) : 0; return f * f * (3 - 2 * f); };
      byMat.forEach((list, mat) => {
        const pos = [], nor = [], uv = [], idx = [], col = [], lay = [], arm = [], lit = mat.isMeshBasicMaterial || mat.transparent;
        for (const m of list) {
          const geo = m.material.userData.eye && LOD < 2 ? m.geometry : thinner(lod(m, t.r), sz(m)), A = geo.attributes, I = geo.index, b = pos.length / 3, flip = m.matrixWorld.determinant() < 0, tint = m.material.userData.dye || WHITE1;
          const size = sz(m), us = mat.userData.cloth && mat !== bodyMats[bk(t)] && m.material.userData.dye ? Math.min(Math.max(size / 0.8, 0.3), 1) : 1;      // 작은 조각에서도 털 결이 같은 굵기로 보이게
          c.setFromMatrixPosition(m.matrixWorld);
          const near = lit || size < 0.07 ? [] : big.filter((e) => e.m !== m && e.c.distanceTo(c) < e.far + size * t.r * 1.4 + 0.2 * t.r);
          nm.getNormalMatrix(m.matrixWorld);
          const own = (lodV.setFromMatrixScale(m.matrixWorld), (lodV.x + lodV.y + lodV.z) / 3 / t.r), under = big.filter((e) => e.m !== m && e.k > own * 1.02 && e.c.distanceTo(c) < e.far + size * t.r * 1.4);
          if (!geo.boundingBox) geo.computeBoundingBox();
          const box = geo.boundingBox.getSize(mid).multiply(lodV).toArray().sort((x, y) => x - y), whole = box[2] < 0.28 * t.r || (box[0] < box[2] * 0.45 && box[2] < 0.62 * t.r), thin = box[1] < 0.24 * t.r; geo.boundingBox.getCenter(mid).applyMatrix4(m.matrixWorld);
          let once = null; const all = whole ? limb(mid) : -1;
          const follow = (p) => {      // [따라갈 점까지, 앞에 그릴지]
            let k = 9, far = 1, e0 = null;
            for (const e of under) { const l = q.copy(p).applyMatrix4(e.inv).length() || 1e-6; if (l > 1.8) continue; const d = (l - e.form.rad(q.multiplyScalar(1 / l))) * e.k * t.r; if (d < k) { k = d; e0 = e; far = l; } }
            const on = Math.min(Math.max((k + 0.06) / 0.08, 0), 1);
            if (whole) {
              const g = e0 && k > 0.35 ? -k / (far * e0.k * t.r) : 0; if (g) q.copy(p).sub(e0.c).multiplyScalar(g); else q.set(0, 0, 0);      // 더듬이 끝 방울처럼 떠 있으면 그 밑의 겉을 따라간다
              const w = e0 && k < 0.9 ? on : 0.35, tiny = box[2] < 0.28 * t.r; if (tiny) once = [q.x + p.x, q.y + p.y, q.z + p.z, Math.max(w, 0.35)];
              if (!tiny) lay.push(mid.x - p.x, mid.y - p.y, mid.z - p.z, w);
              return;
            }
            const f = thin ? 0 : Math.min(Math.max((k - 0.35) / 0.55, 0), 1);      // 가는 더듬이·뿔은 통째로 뿌리를 따라간다
            if (!e0 || f === 1) { lay.push(0, 0, 0, 0); return; }
            const g = -Math.max(k, -1.5) * (1 - f * f * (3 - 2 * f)) / (far * e0.k * t.r); q.copy(p).sub(e0.c).multiplyScalar(g); lay.push(q.x, q.y, q.z, on * (1 - f));
          };
          if (whole && box[2] < 0.28 * t.r) follow(mid);
          for (let i = 0; i < A.position.count; i++) {
            v.fromBufferAttribute(A.position, i).applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); if (once) lay.push(once[0] - v.x, once[1] - v.y, once[2] - v.z, once[3]); else follow(v);
            const la = lay.length - 4; seat(q.set(v.x + lay[la], v.y + lay[la + 1], v.z + lay[la + 2])); lay[la] += hold.x; lay[la + 1] += hold.y; lay[la + 2] += hold.z; lay[la + 3] *= 1 - held; arm.push(all < 0 ? limb(v) : all, held);
            let ao = 1;
            for (const e of near) {
              const l = q.copy(v).applyMatrix4(e.inv).length() || 1e-6;
              if (l > 2.2) continue;
              const far = (l - e.form.rad(q.multiplyScalar(1 / l))) * e.k / 0.15;
              if (far < 1) { const f = Math.max(far, 0); ao *= 0.56 + 0.44 * f * (2 - f); }
            }
            ao = lit ? 1 : shade(v, t.r, Math.max(ao, G.dollRig && t.secret && /^arm/.test(m.userData.rig) ? 0.86 : 0.42));
            col.push(tint.r * Math.pow(ao, 0.8), tint.g * Math.pow(ao, 1.1), tint.b * ao);      // 그늘은 살짝 따뜻하게
            v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
            uv.push(A.uv.getX(i) * us, A.uv.getY(i) * us);
          }
          for (let i = 0, n = I ? I.count : A.position.count; i < n; i += 3) { const x = I ? I.getX(i) : i, y = I ? I.getX(i + 1) : i + 1, z = I ? I.getX(i + 2) : i + 2; if (flip) idx.push(b + x, b + z, b + y); else idx.push(b + x, b + y, b + z); }
        }
        const geo = geoOf(pos, nor, uv, idx, col); geo.setAttribute('lay', new THREE.Float32BufferAttribute(lay, 4)); geo.setAttribute('arm', new THREE.Float32BufferAttribute(arm, 2));
        out.push({ geo, mat, shadow: list.some((m) => m.castShadow), get: list.some((m) => m.receiveShadow) });
      });
      const pile = HAIR[t.base || t.id];
      if (pile && FUR > 0) {
        const rnd = rng(77 + t.id.charCodeAt(0));
        const few = LOD > 1 ? [pile[0] * 0.3, pile[1] * 1.1, pile[2] * 1.9] : LOD ? [pile[0] * 0.45, pile[1] * 1.05, pile[2] * 1.55] : pile;
        fur.forEach((list, mat) => {
          const geo = hairs(list, solids, t.r, few, rnd), A = geo.attributes.position, arm = [], lay = [];
          for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i - i % 3); const a = limb(v); seat(v); arm.push(a, held); lay.push(hold.x, hold.y, hold.z, 1); }      // 한 가닥은 뿌리를 따라간다
          geo.setAttribute('arm', new THREE.Float32BufferAttribute(arm, 2)); geo.setAttribute('lay', new THREE.Float32BufferAttribute(lay, 4)); out.push({ geo, mat: mat.userData.base || mat, shadow: false, get: false });
        });
      }
      if (at) for (const b of out) b.geo.translate(-at[0] * t.r, -at[1] * t.r, -at[2] * t.r); else out.eyes = peep.map((e) => e.m);
      return out;
    }
    const RIG = {
      chick: { arm: [0.86, -0.32, 0.02], lift: 1.3 },
      bunny: { arm: [0.68, -0.42, 0.2], lift: 0.9, ear: [0.324, 0.82, 0] },
      cat:   { arm: [0.56, -0.42, 0.3], lift: 0.9 },
      bear:  { arm: [0.7, -0.34, 0.16], lift: 0.9 },
      frog:  { arm: [0.5, -0.76, 0.6], lift: 0 },
    };
    for (const id in MORE) RIG[id] = MORE[id].rig;

    const INK = dye('gloss', '#2b2140'), WHITE = dye('gloss', '#ffffff'), BEAK = dye('gloss', '#ff9a2e'), BEAK2 = dye('gloss', '#e87a1c'), NOSE = dye('gloss', '#e0607f');
    const GOLD = std(0xffc93c, 0.35, 0.3);
    GOLD.emissive.setHex(0x5a3a00);                                          // 비출 것이 없어도 금빛이 죽지 않게
    const JEWEL = dye('gloss', '#ff789d'), GEM = dye('gloss', '#58d6c4');
    const ARC = new THREE.TorusGeometry(1, 0.3, 6, 12, Math.PI);             // 반원 고리 (입꼬리)
    const JELLY = dye('gloss', '#ff7fa6'), LIP = dye('flat', '#9c2f3c'), TONGUE_MAT = dye('flat', '#f5748a');
    const mouthShape = new THREE.Shape(), tongueShape = new THREE.Shape();
    mouthShape.moveTo(-1, 0.05); mouthShape.quadraticCurveTo(0, -0.28, 1, 0.05); mouthShape.bezierCurveTo(1.05, -1.0, 0.5, -1.55, 0, -1.55); mouthShape.bezierCurveTo(-0.5, -1.55, -1.05, -1.0, -1, 0.05);
    tongueShape.absellipse(0, -1.08, 0.5, 0.4, 0, TAU, false, 0);
    const MOUTH = new THREE.ShapeGeometry(mouthShape, 14), TONGUE = new THREE.ShapeGeometry(tongueShape, 14);
    const CYL = new THREE.CylinderGeometry(1, 1, 1, 28);                     // 왕관 띠

    const TAB = new THREE.BoxGeometry(2, 2, 2);
    function build(t) {
      const g = new THREE.Group(), r = t.r, id = t.base || t.id, S = SKIN[id];
      const group3 = (x, y, z) => { const o = new THREE.Group(); o.position.set(x * r, y * r, z * r); g.add(o); return o; };
      let tag = '';   // d9: 지금 붙이는 조각의 이름표 ('arm-1' 'arm1' 'ear-1' 'ear1', 몸은 '')
      const add = (geo, mat, x, y, z, sx, sy, sz, shadow, to) => {
        const m = new THREE.Mesh(geo, mat);
        m.userData.rig = tag;
        m.position.set(x * r, y * r, z * r);
        m.scale.set(sx * r, sy * r, sz * r);
        if (shadow) { m.castShadow = true; m.receiveShadow = true; }
        (to || g).add(m);
        return m;
      };
      const eyes = (x, y, z, s, to) => {
        const L = Math.hypot(x, y, z), onBall = to === hd && L > 0.9 && L < 1.08 && !S.bare, rimC = dye('fur', S.rim || tone(S.body, 0.55));
        for (const k of [-1, 1]) {
          add(SPH, S.eye ? eye(S.eye, S.spark) : EYE, k * x, y, z, s, s * 1.15, s * 0.8, false, to);
          add(SPH, rimC, k * x * 0.99, y, z - 0.028, s * 1.16, s * 1.31, s * 0.72, false, to);        // d17: 눈을 꿰맨 자리의 짙은 테
          if (!onBall || S.brow === false) continue;
          const bx = x * 1.02, by = y + s * 1.9, bz = Math.sqrt(Math.max(1 - bx * bx - by * by, 0));
          add(SPH, rimC, k * bx, by, bz, s * 0.42, s * 0.16, s * 0.3, false, to).rotation.set(0, k * 0.4, -k * 0.14);      // 눈썹
        }
      };
      const hem = (color, x, y, z, sx, sy, sz, ang, n, to) => {
        const m = dye('fur', color), sa = Math.sin(ang), ca = Math.cos(ang);
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU, X = Math.cos(a) * sa * sx, Y = Math.sin(a) * sa * sy, tx = -Math.sin(a) * sx, ty = Math.cos(a) * sy, len = TAU * sa * (sx + sy) / 2 / n * 0.3;
          const e = add(SPH, m, x + X, y + Y, z + ca * sz, len, 0.013, 0.014, false, to);
          e.rotation.set(0, X / sx * 0.7, Math.atan2(ty, tx));
        }
      };
      const bow = (mat, x, y, z, s, to) => {
        for (const k of [-1, 1]) {
          add(SPH, mat, x + k * 0.85 * s, y + 0.1 * s, z, 0.8 * s, 0.55 * s, 0.36 * s, true, to).rotation.z = k * 0.35;
          add(SPH, mat, x + k * 0.45 * s, y - 0.75 * s, z - 0.05 * s, 0.26 * s, 0.62 * s, 0.18 * s, false, to).rotation.z = k * 0.4;
        }
        add(SPH, mat, x, y, z + 0.12 * s, 0.32 * s, 0.36 * s, 0.36 * s, false, to);
      };
      let hd = g;
      if (S.figure) {
        hd = new THREE.Group();
        hd.position.set(0, S.figure[1] * r, S.figure[2] * r);
        hd.scale.setScalar(S.figure[0]);
        g.add(hd);
      }
      if (!S.bare) add(HI, bodyMat(t), 0, 0, 0, 1, 1, 1, true, hd).userData.head = true;

      const sole = (mat, padMat, k, x, y, z, w, h) => {
        add(SPH, mat, k * x, y, z - 0.12, w, h, 0.24, true).rotation.z = -k * 0.18;
        for (const j of [-1, 1]) add(SPH, dye('fur', tone(S.body, 0.6)), k * x + j * w * 0.3, y + h * 0.86, z - 0.02, 0.011, h * 0.17, 0.05).rotation.set(0.5, 0, -j * 0.3 - k * 0.1);      // d17: 발가락 바느질
        if (!padMat) return;
        add(SPH, padMat, k * x, y - 0.03, z + 0.1, w * 0.72, h * 0.72, 0.05);
        hem(tone(S.body, 0.62), k * x, y - 0.03, z + 0.1, w * 0.72, h * 0.72, 0.05, 1.12, 14);
      };
      const paw = (k, x, y, z, s) => {            // 발바닥 젤리
        add(SPH, JELLY, k * x, y - 0.35 * s, z, 0.42 * s, 0.34 * s, 0.12 * s);
        for (const j of [-1, 0, 1]) add(SPH, JELLY, k * x + j * 0.4 * s, y + (j ? 0.2 : 0.36) * s, z - 0.01, 0.16 * s, 0.18 * s, 0.1 * s);
      };
      const mouth = (y, z, s, to) => {
        add(MOUTH, LIP, 0, y, z, s, s, s, false, to);
        add(TONGUE, TONGUE_MAT, 0, y, z + 0.004, s, s, s, false, to);
      };

      if (id === 'chick') {
        const fuzz = part(S.body);
        for (const k of [-1, 1]) {
          tag = 'arm' + k;
          add(SPH, fuzz, k * 0.86, -0.32, 0.02, 0.2, 0.38, 0.36, true).rotation.z = k * 0.42;
          tag = '';
          add(SPH, BEAK, k * 0.33, -0.76, 0.72, 0.17, 0.18, 0.1, true).rotation.x = -0.35;   // 발
          for (const j of [-1, 0, 1]) add(SPH, BEAK, k * 0.33 + j * 0.115, -0.62 + (j ? 0 : 0.035), 0.8, 0.062, 0.12, 0.07).rotation.set(-0.35, 0, -j * 0.3);
          add(SPH, fuzz, k * 0.14, 1.06, 0, 0.1, 0.2, 0.09, false).rotation.z = -k * 0.62;   // 머리털 양옆
        }
        add(SPH, fuzz, 0, 1.12, 0, 0.11, 0.23, 0.1, true);                              // 머리털 가운데
        eyes(0.37, 0.17, 0.9, 0.115, hd);
        add(SPH, LIP, 0, -0.045, 0.98, 0.115, 0.085, 0.09, false, hd);                  // 벌린 부리: 안쪽 · 혀 · 윗부리 · 아랫부리
        add(SPH, TONGUE_MAT, 0, -0.08, 1.03, 0.07, 0.04, 0.05, false, hd);
        add(SPH, BEAK, 0, 0.045, 1.0, 0.16, 0.07, 0.17, false, hd).rotation.x = -0.12;
        add(SPH, BEAK2, 0, -0.125, 0.98, 0.115, 0.04, 0.12, false, hd).rotation.x = 0.15;
        add(HORN, fuzz, 0, -0.4, -0.96, 0.2, 0.4, 0.12, true).rotation.x = -1.0;        // 꽁지깃
      } else if (id === 'bunny') {
        const outer = part(S.body), inner = part(S.belly), puff = part('#fff0f4');
        add(PEAR, outer, 0, -0.52, 0, 0.72, 0.48, 0.66, true);                          // 몸
        for (const k of [-1, 1]) {
          tag = 'arm' + k;
          add(SPH, outer, k * 0.68, -0.42, 0.2, 0.19, 0.27, 0.2, true).rotation.z = k * 0.6;   // 팔
          tag = '';
          sole(outer, puff, k, 0.42, -0.75, 0.66, 0.25, 0.23);
          paw(k, 0.42, -0.77, 0.81, 0.19);
          add(SPH, inner, k * 0.075, -0.08, 0.95, 0.1, 0.075, 0.08, false, hd);          // 주둥이
        }
        tag = 'deco';
        const mintB = part('#5fd6c0');                                                  // 민트 리본: 통통한 고리 둘 + 매듭
        for (const k of [-1, 1]) {
          add(SPH, mintB, k * 0.17, -0.42, 0.86, 0.16, 0.135, 0.075, true).rotation.z = k * 0.2;
          add(SPH, mintB, k * 0.24, -0.42, 0.85, 0.09, 0.15, 0.07);
        }
        add(SPH, part('#48bfa9'), 0, -0.42, 0.92, 0.065, 0.085, 0.06);
        tag = '';
        tag = 'ear-1';
        add(SPH, outer, -0.37, 1.28, -0.05, 0.25, 0.7, 0.17, true, hd).rotation.z = 0.18;
        add(SPH, inner, -0.37, 1.28, 0.07, 0.14, 0.5, 0.1, false, hd).rotation.z = 0.18;
        tag = 'ear1';
        add(SPH, outer, 0.38, 1.06, -0.05, 0.25, 0.44, 0.17, true, hd).rotation.z = -0.22;   // 접힌 귀의 아래 반
        add(SPH, inner, 0.38, 1.06, 0.07, 0.14, 0.3, 0.1, false, hd).rotation.z = -0.22;
        add(SPH, outer, 0.5, 1.42, 0.16, 0.24, 0.32, 0.17, true, hd).rotation.set(1.1, 0, -0.2);   // 접힌 귀의 위 반
        tag = '';
        eyes(0.38, 0.12, 0.9, 0.115, hd);
        add(SPH, NOSE, 0, -0.02, 1.02, 0.05, 0.035, 0.035, false, hd);
        mouth(-0.12, 0.985, 0.105, hd);
        add(SPH, puff, 0, -0.58, -0.7, 0.26, 0.26, 0.26, true);                         // 솜뭉치 꼬리
      } else if (id === 'cat') {
        const fuzz = part(S.body), light = part(S.belly), pinkEar = part('#ff9fb8'), muzzle = part('#f6efee'), dark = part('#6d6490');
        for (const k of [-1, 1]) {
          add(HORN, fuzz, k * 0.53, 0.86, 0, 0.36, 0.52, 0.22, true, hd).rotation.z = -k * 0.42;
          add(HORN, pinkEar, k * 0.52, 0.84, 0.13, 0.22, 0.36, 0.13, false, hd).rotation.z = -k * 0.42;
          for (const j of [-0.5, 0.5]) {                                                // 수염 둘씩
            const w = add(SPH, INK, k * 0.62, -0.12 + j * 0.13, 0.81, 0.15, 0.011, 0.011, false, hd);
            w.rotation.set(0, k * 0.55, k * j * 0.35);
          }
          tag = 'arm' + k;
          add(SPH, fuzz, k * 0.56, -0.42, 0.3, 0.18, 0.27, 0.19, true).rotation.z = k * 0.5;   // 앞발
          tag = '';
          sole(fuzz, light, k, 0.42, -0.76, 0.66, 0.25, 0.22);
          add(SPH, muzzle, k * 0.1, -0.14, 0.93, 0.155, 0.125, 0.12, false, hd);        // 흰 주둥이
        }
        eyes(0.4, 0.1, 0.89, 0.12, hd);
        add(SPH, NOSE, 0, -0.06, 1.05, 0.06, 0.042, 0.04, false, hd);
        mouth(-0.155, 1.06, 0.095, hd);
        add(PEAR, fuzz, 0, -0.46, -0.06, 0.74, 0.54, 0.7, true);                        // 몸
        add(HI, light, 0, -0.5, 0.26, 0.42, 0.38, 0.42);                                // 배
        hem('#8f86ad', 0, -0.5, 0.26, 0.42, 0.38, 0.42, 0.82, 26);
        for (const z of [-0.36, -0.56]) add(SPH, dark, 0, -0.46, z, 0.72 * Math.sqrt(1 - (z + 0.06) * (z + 0.06) / 0.5), 0.56 * Math.sqrt(1 - (z + 0.06) * (z + 0.06) / 0.5), 0.05);   // 등 줄무늬
        add(SPH, fuzz, 0.34, -0.2, -0.78, 0.14, 0.46, 0.14, true).rotation.x = -0.45;   // 꼬리 (뒤에서 위로 세움)
        for (const e of [[-0.06, -0.85, 0.147], [0.2, -0.97, 0.13]]) add(SPH, dark, 0.34, e[0], e[1], e[2], e[0] > 0 ? 0.13 : 0.06, e[2]).rotation.x = -0.45;
      } else if (id === 'bear') {
        const fuzz = part(S.body), cream = part(S.belly);
        for (const k of [-1, 1]) {
          add(SPH, fuzz, k * 0.6, 0.78, 0, 0.29, 0.29, 0.2, true, hd);                  // 둥근 귀
          add(SPH, cream, k * 0.6, 0.77, 0.13, 0.17, 0.17, 0.1, false, hd);
          sole(fuzz, cream, k, 0.42, -0.76, 0.66, 0.25, 0.23);
          tag = 'arm' + k;
          add(SPH, fuzz, k * 0.7, -0.34, 0.16, 0.19, 0.3, 0.2, true).rotation.z = k * 0.55;   // 팔
          tag = '';
          add(ARC, INK, k * 0.07, -0.13, 1.13, 0.07, 0.07, 0.07, false, hd).rotation.z = Math.PI;   // 입 (ω)
        }
        eyes(0.38, 0.12, 0.9, 0.115, hd);
        add(SPH, part('#f0cda2'), 0, -0.1, 0.88, 0.29, 0.22, 0.22, false, hd);          // 크림색 주둥이
        add(SPH, INK, 0, -0.01, 1.08, 0.095, 0.065, 0.06, false, hd);                   // 코
        add(PEAR, fuzz, 0, -0.42, -0.04, 0.76, 0.58, 0.72, true);                       // 몸
        add(HI, cream, 0, -0.5, 0.28, 0.44, 0.38, 0.45);                                // 배
        hem('#a9794e', 0, -0.5, 0.28, 0.44, 0.38, 0.45, 0.82, 26);
        const knit = part('#f9629a');
        tag = 'deco';
        for (const e of [[-0.06, 0.78], [-0.17, 0.8]]) { const q = add(RING, knit, 0, e[0], 0.02, e[1] - 0.03, e[1], 0.95, true); q.rotation.x = Math.PI / 2 + 0.08; }
        add(SPH, knit, 0.28, -0.16, 0.76, 0.14, 0.14, 0.1, true);
        add(SPH, knit, 0.33, -0.4, 0.78, 0.14, 0.24, 0.06, true).rotation.z = 0.12;
        for (let i = -2; i <= 2; i++) add(SPH, knit, 0.36 + i * 0.05, -0.62 + Math.abs(i) * 0.012, 0.78, 0.022, 0.07, 0.03);
        tag = '';
        add(SPH, fuzz, 0, -0.6, -0.74, 0.16, 0.16, 0.16, true);                         // 꼬리
      } else if (id === 'frog') {
        const fuzz = part(S.body), cream = part(S.belly);
        for (const k of [-1, 1]) {
          add(SPH, fuzz, k * 0.5, 0.74, 0.28, 0.32, 0.32, 0.32, true, hd);              // 튀어나온 눈두덩
          add(SPH, EYE, k * 0.52, 0.78, 0.49, 0.165, 0.175, 0.13, false, hd).rotation.set(0, k * 0.12, 0);
          tag = 'arm' + k;
          add(SPH, fuzz, k * 0.5, -0.76, 0.6, 0.25, 0.2, 0.28, true);                   // 둥근 앞발
          tag = '';
          add(SPH, fuzz, k * 0.7, -0.62, -0.02, 0.27, 0.32, 0.46, true);                // 접은 뒷다리
        }
        add(HI, fuzz, 0, -0.52, 0, 0.88, 0.46, 0.84, true);                             // 넓적한 몸
        add(HI, cream, 0, -0.44, 0.36, 0.5, 0.42, 0.52);                                // 배
        hem('#7f9c4c', 0, -0.44, 0.36, 0.5, 0.42, 0.52, 0.86, 30);
        const crown = new THREE.Group();
        tag = 'deco';
        crown.position.set(0.1 * r, 1.0 * r, -0.12 * r);
        crown.rotation.z = -0.32;
        hd.add(crown);
        add(CYL, GOLD, 0, 0, 0, 0.22, 0.14, 0.22, true, crown);
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU + Math.PI / 2;
          add(CONE, GOLD, Math.cos(a) * 0.17, 0.15, Math.sin(a) * 0.17, 0.08, 0.19, 0.08, false, crown);
          add(SPH, GOLD, Math.cos(a) * 0.17, 0.25, Math.sin(a) * 0.17, 0.034, 0.034, 0.034, false, crown);   // 끝의 금구슬
          if (i) add(SPH, i % 2 ? GEM : JEWEL, Math.cos(a) * 0.215, 0, Math.sin(a) * 0.215, 0.036, 0.036, 0.036, false, crown);
        }
        for (const y of [-0.06, 0.06]) add(RING, GOLD, 0, y, 0, 0.215, 0.215, 0.15, false, crown).rotation.x = Math.PI / 2;   // 띠 위아래 테
        add(SPH, JEWEL, 0, 0, 0.22, 0.05, 0.05, 0.05, false, crown);
        tag = '';
      } else if (MORE[id]) {
        MORE[id].build({ add, eyes, bow, sole, paw, mouth, part, hd, S, TAU, tag: (v) => { tag = v; },
          SPH, HI, PEAR, HORN, RING, CYL, CONE, ARC, INK, WHITE, BEAK, BEAK2, NOSE, GOLD, JELLY, LIP, EYE,
          group: (x, y, z, to) => { const o = new THREE.Group(); o.position.set(x * r, y * r, z * r); (to || g).add(o); return o; },
          body: () => bodyMat(t), dye, weave, tone, eye, hem, blob, boxy, turn, tube, ring, cutout, TONGUE: TONGUE_MAT, MOUTH });
      }
      if (S.label !== false) {
        const at = S.label || [0.72, -0.62, -0.3], tab = group3(at[0], at[1], at[2]);
        tab.rotation.set(0.1, Math.atan2(at[0], at[2]), 0.12);
        add(TAB, dye('felt', '#fff7e8'), 0, 0, 0.09, 0.012, 0.085, 0.11, true, tab);
        add(TAB, dye('felt', S.tagColor || '#ff6f9f'), 0, 0.03, 0.095, 0.0135, 0.018, 0.108, false, tab);
      }
      return g;
    }

    const baked = {};
    const side = (p, k) => [k * p[0], p[1], p[2]];
    function need(t, lv) {      // t.base 가 있으면 색이 다른 인형(이름표는 'bear*'). lv: 가벼운 정도(G.dollLod)
      const key = t.id + '/' + lv;
      if (baked[key] !== undefined) return baked[key];
      baked[key] = null;
      const id = t.base || t.id;
      if (!SKIN[id] || !(PAINT[id] || MORE[id])) return null;
      LOD = lv; swap = t.base && P.ODD && P.ODD[id] ? makeSwap(id, P.ODD[id]) : null;
      try {
        const src = build(t), R = G.dollRig && RIG[id];
        if (!R) return (baked[key] = { body: bake(t, src, () => true) });
        const B = { body: bake(t, src, (n) => n === '' || n === 'deco'), R };
        for (const k of [-1, 1]) {
          B['arm' + k] = bake(t, src, (n) => n === 'arm' + k, side(R.arm, k));
          if (R.ear) B['ear' + k] = bake(t, src, (n) => n === 'ear' + k, side(R.ear, k));
        }
        return (baked[key] = B);
      } catch (e) { warn(e); return null; } finally { swap = null; LOD = 0; }
    }
    function put(list, g) {
      for (const b of list) {
        const m = new THREE.Mesh(b.geo, P.softSkin ? P.softSkin(b.mat) : b.mat);
        m.castShadow = b.shadow; m.receiveShadow = b.get; if (b.mat.userData.eye) m.userData.eye = true;      // 내 방에서 자는 인형은 눈을 감는다(room_use.js)
        g.add(m);
      }
      return g;
    }

    const live = {};      // 화면에 쓴 모양과 마지막으로 쓴 차례(그림만 찍고 버려도 되는지 가른다)
    let used = 0;
    const twin = {}, oddOf = (t) => twin[t.id] || (twin[t.id] = Object.assign({}, t, { id: t.id + '*', base: t.id }));
    const make = G.dollBake = function (t, once, odd) {
      if (odd) t = oddOf(t);
      const far = G.dollLod === 1 && P.STAGES && P.STAGES[t.home - 1], lv = once ? baked[t.id + '/1'] ? 1 : 0 : far && far.lod || G.dollLod || 0, B = need(t, lv);      // 그림을 찍을 때 기계 안에 쓰려고 구워 둔 것이 있으면 그것으로 찍는다
      if (!once) live[t.id + '/' + lv] = ++used;
      if (!B) return null;   // 모르는 종류는 dolls.js 의 임시 모양으로
      const g = put(B.body, new THREE.Group()); g.userData.eyes = B.body.eyes;
      if (B.R) {
        const rig = g.userData.rig = { arms: [], ears: [] };
        for (const k of [-1, 1]) {
          const rest = side(B.R.arm, k), m = put(B['arm' + k], new THREE.Group());
          m.position.set(rest[0] * t.r, rest[1] * t.r, rest[2] * t.r);
          g.add(m);
          rig.arms.push({ m, k, rest, lift: B.R.lift });
          if (!B.R.ear) continue;
          const e = side(B.R.ear, k), piv = put(B['ear' + k], new THREE.Group());
          piv.position.set(e[0] * t.r, e[1] * t.r, e[2] * t.r);
          g.add(piv);
          rig.ears.push({ piv, k });
        }
      }
      const own = MORE[t.base || t.id]; if (own && own.extra) own.extra(THREE, g, t, once);      // 굽지 않고 따로 움직이는 것(비밀 인형의 반짝이)
      return g;
    };
    make.free = (t, odd) => {
      if (odd) t = oddOf(t);
      const key = t.id + '/0', B = baked[key];
      if (!B || live[key]) return;
      melt(B); delete baked[key];
      if (!live[t.id + '/1']) drop(t.id);
    };
    const melt = (B) => { for (const k in B) if (Array.isArray(B[k])) for (const b of B[k]) b.geo.dispose(); };
    const drop = (k) => { if (bodyMats[k]) { bodyMats[k].map.dispose(); bodyMats[k].dispose(); delete bodyMats[k]; } };
    make.sweep = (keep, max) => {
      const L = Object.keys(baked).filter((k) => /\/2$/.test(k)).sort((a, b) => (live[a] || 0) - (live[b] || 0));
      let n = L.length;
      for (const k of L) {
        const id = k.slice(0, -2);
        if (n <= max) break;
        if (keep.has(id)) continue;
        if (baked[k]) melt(baked[k]);
        delete baked[k]; delete live[k]; drop(id + '~'); n--;
      }
    };
    return make;
  }
})();

'use strict';
window.PC && (() => {
  const TOYS = PC.TOYS = PC.TOYS || {};
  PC.toyKit = function ({ THREE, env }) {
    const own = [], keep = (o) => { own.push(o); return o; }, TAU = Math.PI * 2;
    const rgb = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; };      // 선형 색
    const BODY = 0.12;
    const e = (x, y, z, a, b, c, o) => { o = o || {}; const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(o.rot || [0, 0, 0]))).elements; return { t: 0, x, y, z, a, b, c, m, k: o.k === undefined ? BODY : o.k, col: rgb(o.c || '#fff'), f: o.f === undefined ? 1 : o.f, sub: !!o.sub, R: Math.max(a, b, c) }; };
    const cone = (x, y, z, r, X, Y, Z, q, o) => { o = o || {}; const dx = X - x, dy = Y - y, dz = Z - z; return { t: 1, x, y, z, dx, dy, dz, l: dx * dx + dy * dy + dz * dz || 1e-6, r, q, k: o.k === undefined ? BODY : o.k, col: rgb(o.c || '#fff'), f: o.f === undefined ? 1 : o.f, sub: !!o.sub, R: Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.max(r, q) }; };
    const one = (p, x, y, z) => {
      x -= p.x; y -= p.y; z -= p.z;
      if (p.t) { const s = Math.min(1, Math.max(0, (x * p.dx + y * p.dy + z * p.dz) / p.l)), u = x - p.dx * s, v = y - p.dy * s, w = z - p.dz * s; return Math.sqrt(u * u + v * v + w * w) - (p.r + (p.q - p.r) * s); }
      const m = p.m, X = (m[0] * x + m[1] * y + m[2] * z) / p.a, Y = (m[4] * x + m[5] * y + m[6] * z) / p.b, Z = (m[8] * x + m[9] * y + m[10] * z) / p.c;
      const k0 = Math.sqrt(X * X + Y * Y + Z * Z), u = X / p.a, v = Y / p.b, w = Z / p.c, k1 = Math.sqrt(u * u + v * v + w * w);
      return k1 < 1e-6 ? -Math.min(p.a, p.b, p.c) : k0 * (k0 - 1) / k1;
    };
    const field = (L, x, y, z) => {
      let d = 1e3;
      for (let i = 0; i < L.length; i++) {
        const p = L[i], q = one(p, x, y, z), k = p.k;
        if (p.sub) { const n = -q, h = k > 0 ? Math.max(k - Math.abs(d - n), 0) / k : 0; d = Math.max(d, n) + h * h * k * 0.25; } else { const h = k > 0 ? Math.max(k - Math.abs(d - q), 0) / k : 0; d = Math.min(d, q) - h * h * k * 0.25; }
      }
      return d;
    };
    const grad = (L, x, y, z, o) => { const s = 0.012, a = field(L, x + s, y, z) - field(L, x - s, y, z), b = field(L, x, y + s, z) - field(L, x, y - s, z), c = field(L, x, y, z + s) - field(L, x, y, z - s), l = Math.sqrt(a * a + b * b + c * c) || 1; o[0] = a / l; o[1] = b / l; o[2] = c / l; return l / (2 * s); };
    function mesh(L, cell, others, bare) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], ax = ['x', 'y', 'z'], dx = ['dx', 'dy', 'dz'];
      for (const p of L) if (!p.sub) for (let i = 0; i < 3; i++) { const a = p[ax[i]], b = a + (p.t ? p[dx[i]] : 0), r = p.t ? Math.max(p.r, p.q) : p.R; lo[i] = Math.min(lo[i], a - r, b - r); hi[i] = Math.max(hi[i], a + r, b + r); }
      const N = lo.map((v, i) => Math.ceil((hi[i] - v + cell * 6) / cell / 4) * 4 + 1), o = lo.map((v) => v - cell * 3), [nx, ny, nz] = N, F = new Float32Array(nx * ny * nz).fill(1), at = (i, j, k) => (k * ny + j) * nx + i;
      const far = cell * 3.6 + 0.1;
      for (let k = 0; k < nz; k += 4) for (let j = 0; j < ny; j += 4) for (let i = 0; i < nx; i += 4) {
        const v = field(L, o[0] + (i + 1.5) * cell, o[1] + (j + 1.5) * cell, o[2] + (k + 1.5) * cell), skip = Math.abs(v) > far;
        for (let c = k; c < Math.min(nz, k + 4); c++) for (let b = j; b < Math.min(ny, j + 4); b++) for (let a = i; a < Math.min(nx, i + 4); a++) F[at(a, b, c)] = skip ? v : field(L, o[0] + a * cell, o[1] + b * cell, o[2] + c * cell);
      }
      const id = new Int32Array(F.length).fill(-1), pos = [], nor = [], tint = [], fur = [], idx = [], n = [0, 0, 0], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], all = others ? L.concat(others) : L;
      const c8 = new Float32Array(8);
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        let m = 0; for (let q = 0; q < 8; q++) { const v = c8[q] = F[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v < 0) m |= 1 << q; }
        if (!m || m === 255) continue;
        let x = 0, y = 0, z = 0, s = 0;
        for (const [a, b] of E) { const u = c8[a], v = c8[b]; if ((u < 0) === (v < 0)) continue; const t = u / (u - v); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; s++; }
        x = o[0] + (i + x / s) * cell; y = o[1] + (j + y / s) * cell; z = o[2] + (k + z / s) * cell;
        for (let r = 0; r < 2; r++) { const g = grad(L, x, y, z, n), d = field(L, x, y, z) / Math.max(0.5, g); x -= n[0] * d; y -= n[1] * d; z -= n[2] * d; }
        grad(L, x, y, z, n);
        let ao = 1; for (const [r, w] of [[0.09, 0.5], [0.24, 0.42], [0.5, 0.3]]) ao *= 1 - w * Math.min(1, Math.max(0, (r - field(all, x + n[0] * r, y + n[1] * r, z + n[2] * r)) / r));
        let R = 0, G = 0, B = 0, W = 0, fl = 0; for (let j=0;j<L.length;j++) {
          const p=L[j], q=Math.abs(one(p,x,y,z));
          if (p.sub && q<.16) {
            let covered=false;
            for(let t=j+1;t<L.length;t++) if(!L[t].sub && one(L[t],x,y,z)<.05){covered=true;break;}
            if(covered) continue;
          }
          const w = Math.exp(-q * 55) + 1e-9; R += p.col[0] * w; G += p.col[1] * w; B += p.col[2] * w; fl += p.f * w; W += w; }
        id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(n[0], n[1], n[2]); tint.push(R / W, G / W, B / W, ao); fl /= W;
        if (bare && n[2] > 0) for (const b of bare) { const q = Math.hypot(x - b[0], (y - b[1]) / (b[3] || 1)) / b[2]; if (q < 1.45) fl *= Math.max(0.32, Math.min(1, (q - 0.85) / 0.6)); }
        fur.push(fl);
      }
      const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const a = F[at(i, j, k)] < 0;
        if (a !== F[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], a);
        if (a !== F[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], a);
        if (a !== F[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], a);
      }
      return { pos, nor, tint, fur, idx, lo, hi };
    }
    const noise = (() => {      // 자리마다 다른 값. 한 가닥은 겉면의 같은 자리에서 자라므로 껍질이 몇 장이어도 이어진다
      const n = 64, a = new Uint8Array(n * n * n); let s = 77; for (let i = 0; i < a.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; a[i] = s >>> 24; }
      const t = new THREE.Data3DTexture(a, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return keep(t);
    })();
    const BLANK = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return keep(new THREE.CanvasTexture(c)); })();
    const rest = new THREE.Vector4();
    function joints(shader, pose) {
      shader.uniforms.uBend = {value:pose || rest};
      shader.vertexShader = 'uniform vec4 uBend;\n' + shader.vertexShader.replace('#include <project_vertex>', `
        if (uBend.w == 1.) {
          float ear = smoothstep(1.12,1.65,position.y);
          float body = 1. - smoothstep(-.67,-.22,position.y);
          vec2 axis = mix(vec2(0.,-.21),vec2(-.415,1.69),ear);
          float turn = ear * (uBend.x + .28*uBend.y * smoothstep(1.74,2.05,position.y)) + body * uBend.y;
          float cs=cos(turn), sn=sin(turn);
          transformed.xy = axis + mat2(cs,sn,-sn,cs) * (transformed.xy-axis);
          float foot = (1.-smoothstep(-.96,-.55,position.y))*smoothstep(-.02,.33,position.z);
          float kick = foot * uBend.z * clamp(3.*position.x,-1.,1.);
          transformed.y += kick;
          transformed.z += .61*kick;
        }
        #include <project_vertex>`);
    }
    function plush(paint, box, len, dens, pose, rosy) {
      const m = keep(new THREE.MeshLambertMaterial({ color: 0xffffff }));
      m.onBeforeCompile = (s) => {
        joints(s,pose); s.uniforms.uPink={value:rosy?1:0};
        Object.assign(s.uniforms, { uN: { value: noise }, uP: { value: paint || BLANK }, uB: { value: new THREE.Vector4(...(box || [-9, -9, 18, 18])) }, uL: { value: len }, uF: { value: dens } });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aTint; attribute float aFur; attribute float aH; uniform float uL; varying vec3 vB; varying vec4 vT; varying vec3 vK;')
          .replace('#include <begin_vertex>', 'vec3 transformed = position; vB = position; vT = aTint; vK = vec3(aH, aFur, normal.z);\nvec3 dn = vec3(0.0, -0.7, 0.1) + 0.57 * sin(position.yzx * vec3(7.0, 6.0, 8.0) + position.zxy * vec3(5.0, 9.0, 4.0)); dn -= normal * dot(normal, dn); transformed += (normal * aH + dn * aH * aH * 0.55) * aFur * uL;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPink; uniform highp sampler3D uN; uniform sampler2D uP; uniform vec4 uB; uniform float uF; varying vec3 vB; varying vec4 vT; varying vec3 vK;')
          .replace('#include <color_fragment>', [
            'if (vK.x > 0.0 && (vK.y < 0.02 || texture(uN, vB * uF).r < 0.24 + 0.62 * vK.x)) discard;',
            'vec4 pt = texture2D(uP, (vB.xy - uB.xy) / uB.zw); vec3 pc = pow(pt.rgb / max(pt.a, 0.004), vec3(2.2));',
            'vec3 cc = mix(vT.rgb, pc, pt.a * smoothstep(-0.12, 0.12, vK.z) * smoothstep(-0.16, -0.06, vB.z));',
            'float hair = smoothstep(0.04, 0.3, vK.y); cc *= mix(1.0, mix(0.88, 1.12, vK.x) * (0.84 + 0.32 * texture(uN, vB * uF * 0.53 + 0.37).r), hair);',
            'cc *= 0.92 + 0.16 * texture(uN, vB * 0.05).r + 0.05 * (texture(uN, vB * 0.21).r - 0.5);',
            'cc = pow(cc, vec3(1.0 + 0.7 * (1.0 - vT.a))) * mix(0.82, 1.0, vT.a);',
            'diffuseColor.rgb = cc;'].join('\n'))
          .replace('#include <opaque_fragment>', `
            float rim = 1.0 - clamp(dot(normalize(vViewPosition),normal),0.0,1.0);
            float silk = rim * rim * (0.43 + 0.57 * rim);
            float edge = smoothstep(-0.38,0.90,normal.y - 0.45 * normal.x);
            float bounce = max(0.0,-normal.y);
            outgoingLight *= vec3(1.0,.965,.955) * (.903 + .12 * normal.y - .08 * normal.x);
            outgoingLight += diffuseColor.rgb * vec3(.22,.136,.092) * bounce;
            outgoingLight += vT.a * (vec3(.79,.56,.47) * edge + vec3(.19,.086,.15)) * silk;
            outgoingLight += vec3(.144,.08,.056) * edge * edge * vT.a * (.25 + rim);
            outgoingLight += uPink * diffuseColor.rgb * vec3(.36,.30,.34) * clamp(.50-normal.y+.35*normal.x,0.,1.);
            #include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => 'toy';
      return m;
    }
    const attr = (g, k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    function skin(p, opt, pose, rosy) {
      const M = mesh(p.prims, p.cell || opt.cell, null, p.bare), g = keep(new THREE.InstancedBufferGeometry()), n = p.shells || opt.shells, h = new Float32Array(n + 1); for (let i = 0; i <= n; i++) h[i] = i / n;
      attr(g, 'position', M.pos, 3); attr(g, 'normal', M.nor, 3); attr(g, 'aTint', M.tint, 4); attr(g, 'aFur', M.fur, 1); g.setIndex(M.idx); g.instanceCount = n + 1; g.setAttribute('aH', new THREE.InstancedBufferAttribute(h, 1));
      let tex = null, box = null;
      if (p.paint) {
        const x = M.lo[0] - 0.05, y = M.lo[1] - 0.05, w = M.hi[0] - M.lo[0] + 0.1, t = M.hi[1] - M.lo[1] + 0.1, c = document.createElement('canvas'), s = (opt.paint || 512) / Math.max(w, t); c.width = Math.round(w * s); c.height = Math.round(t * s);
        const q = c.getContext('2d'); q.setTransform(s, 0, 0, -s, -x * s, (y + t) * s); q.lineCap = q.lineJoin = 'round'; p.paint(q); tex = keep(new THREE.CanvasTexture(c)); tex.premultiplyAlpha = true; tex.generateMipmaps = true; box = [x, y, w, t];
      }
      const m = new THREE.Mesh(g, plush(tex, box, p.fur === undefined ? 0.025 : p.fur, p.dens || 2.08, pose, rosy)); m.receiveShadow = true; m.frustumCulled = false;
      m.castShadow=true;
      let layers=g.instanceCount;
      m.onBeforeShadow=()=>{layers=g.instanceCount;g.instanceCount=1;};
      m.onAfterShadow=()=>{g.instanceCount=layers;};
      if (pose) {
        const depth=keep(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));
        depth.onBeforeCompile=shader=>joints(shader,pose);
        m.customDepthMaterial=depth;
      }
      return m;
    }
    const SPH = keep(new THREE.SphereGeometry(1, 24, 16)), mats = {};
    const gloss = (c, r, metal) => mats['g' + c + r + metal] || (mats['g' + c + r + metal] = keep(new THREE.MeshPhysicalMaterial({ color: c, roughness: r === undefined ? 0.25 : r, metalness: metal || 0, clearcoat: metal ? 0 : 0.8, clearcoatRoughness: 0.18, envMap: env, envMapIntensity: metal ? 1 : 0.4 })));
    const soft = (c) => mats['s' + c] || (mats['s' + c] = keep(new THREE.MeshLambertMaterial({ color: c })));
    const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const eyeMat = (o) => { const key = 'e' + JSON.stringify(o); return mats[key] || (mats[key] = keep(new THREE.MeshBasicMaterial({ map: canvas(192, 192, (g) => {
      const bead=g.createRadialGradient(98,146,2,96,101,98);
      for(const [t,c] of [[0,'#613745'],[.37,'#392032'],[.73,'#251429'],[.89,'#341929'],[1,'#532c31']]) bead.addColorStop(t,c);
      g.fillStyle=bead; g.fillRect(0,0,192,192);
      const shine=(x,y,a,b,rot,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,rot,0,TAU);g.fill();};
      shine(84,56,69,38,-.28,'#ffebff29');
      shine(72,53,33,29,-.32,'#fffdf6'); shine(115,77,9,9,0,'#fff7efbd');
      shine(115,154,32,8,-.32,'#ffa9bc49');
    }) }))); };
    const EYE = (() => { const g = keep(SPH.clone()), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 0.5 + 0.5, p.getY(i) * 0.5 + 0.5); return g; })();

    function make(id, opt) {
      opt = Object.assign({ cell: 0.055, shells: 14 }, opt); const root = new THREE.Group(), limbs = {}, eyes=[];
      const pose = id==='bunny' ? new THREE.Vector4(0,0,0,1) : null;
      let L = null, box = root;      // 지금 붙이는 자리의 거리장과 무리
      const K = {
        THREE, e, cone, TAU, gloss, soft, keep, canvas, SPH,
        pair: (f) => [...f(-1), ...f(1)],
        ball: (mat, x, y, z, a, b, c, rot, geo) => { const m = new THREE.Mesh(geo || SPH, typeof mat === 'string' ? soft(mat) : mat); m.position.set(x, y, z); m.scale.set(a, b, c); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; box.add(m); return m; },
        front: (x, y) => { let z = 3; for (let i = 0; i < 90 && z > -2; i++) { const d = field(L, x, y, z); if (d < 0.002) break; z -= Math.max(0.004, d * 0.8); } const n = [0, 0, 0]; grad(L, x, y, z, n); return [z, n]; },
        eye: (x, y, s, o) => { o = o || {}; const [z, n] = K.front(x, y), m = new THREE.Mesh(EYE, eyeMat(o.look || {})); m.position.set(x + n[0] * (o.out || 0.03), y + n[1] * (o.out || 0.03), z + n[2] * (o.out || 0.03) - s * 0.14); m.scale.set(s, s * (o.tall || 1.065), s * 0.64); m.rotation.set(-Math.asin(n[1]) * 0.55, Math.atan2(n[0], n[2]) * 0.62, 0, 'YXZ'); box.add(m); eyes.push({m,sy:m.scale.y,sz:m.scale.z,open:m.material}); return m; },
        eyes: (x, y, s, o) => { K.eye(-x, y, s, o); K.eye(x, y, s, o); },
        patch: (x, y, w, h, draw, o) => {
          o = o || {}; const n = 12, pos = [], nor = [], uv = [], idx = [], lift = o.lift === undefined ? 0.026 : o.lift, rot = o.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot);
          const zs = new Float32Array((n + 1) * (n + 1)), at = (i, j) => Math.min(n, Math.max(0, j)) * (n + 1) + Math.min(n, Math.max(0, i)), pt = (i, j) => { const u = (i / n - 0.5) * w, v = (j / n - 0.5) * h; return [x + u * cr - v * sr, y + u * sr + v * cr]; };
          for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) zs[at(i, j)] = K.front(...pt(i, j))[0];
          for (let q = 0; q < (o.flat === undefined ? 0 : o.flat); q++) { const t = zs.slice(); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) zs[at(i, j)] = Math.max(t[at(i, j)], (t[at(i - 1, j)] + t[at(i + 1, j)] + t[at(i, j - 1)] + t[at(i, j + 1)]) / 4); }      // 움푹한 자리에서는 팽팽하게 편다
          const wx = w / n, wy = h / n;
          for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
            const X = pt(i, j), z = zs[at(i, j)], a = -(zs[at(i + 1, j)] - zs[at(i - 1, j)]) / (2 * wx), b = -(zs[at(i, j + 1)] - zs[at(i, j - 1)]) / (2 * wy), l = Math.hypot(a, b, 1), q = [(a * cr - b * sr) / l, (a * sr + b * cr) / l, 1 / l];
            pos.push(X[0] + q[0] * lift, X[1] + q[1] * lift, z + q[2] * lift); nor.push(...q); uv.push(i / n, j / n);
          }
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
          const g = keep(new THREE.BufferGeometry()); attr(g, 'position', pos, 3); attr(g, 'normal', nor, 3); attr(g, 'uv', uv, 2); g.setIndex(idx);
          const s = 256 / Math.max(w, h), t = canvas(Math.round(w * s), Math.round(h * s), (c, W, H) => { c.setTransform(s, 0, 0, -s, W / 2, H / 2); c.lineCap = c.lineJoin = 'round'; draw(c); });
          const m = new THREE.Mesh(g, keep(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false }))); m.receiveShadow = true; m.renderOrder = 2; box.add(m); return m;
        },
        line: (x, y, w, h, c, t, path, o) => K.patch(x, y, w, h, (g) => { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); path(g); g.stroke(); }, Object.assign({ lift: 0.034 }, o)),
        mouth: (x, y, s, o) => { o = o || {}; return K.patch(x, y - s * 0.42, s * 2.6, s * 2.3, (g) => {
          g.translate(0, s * 0.42); const D = () => { g.beginPath(); g.moveTo(-s, s * 0.22); g.quadraticCurveTo(0, -s * 0.16, s, s * 0.22); g.bezierCurveTo(s * 1.06, -s * 0.62, s * 0.56, -s * (o.deep || 1.24), 0, -s * (o.deep || 1.24)); g.bezierCurveTo(-s * 0.56, -s * (o.deep || 1.24), -s * 1.06, -s * 0.62, -s, s * 0.22); g.closePath(); };
          D(); g.fillStyle = o.dark || '#7d1f38'; g.strokeStyle = o.line || '#5b1530'; g.lineWidth = s * 0.14; g.fill(); g.save(); g.clip(); g.fillStyle = o.tongue || '#ff7d95'; g.beginPath(); g.ellipse(0, -s * (o.deep || 1.24) * 0.98, s * 0.66, s * 0.56, 0, 0, TAU); g.fill(); g.restore(); D(); g.stroke(); }, { lift: o.lift === undefined ? 0.03 : o.lift, flat: 30 }); },
        blush: (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.45, `rgba(${c},${a * 0.7})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); },
        stitch: (g, c, w, path, dash) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || [w * 2.6, w * 2.4]); g.beginPath(); path(g); g.stroke(); g.restore(); },
      };
      const D = TOYS[id](K), first = D.parts[0].prims;
      D.parts.forEach((p) => {
        const at = p.at || [0, 0, 0], q = new THREE.Group(); q.position.set(...at); if (p.size) q.scale.setScalar(p.size); L = p.prims; box = q;
        const s = skin(p, opt, L===first?pose:null, id==='bunny' && p.name!=='bow'); q.add(s); root.add(q); if (p.name) limbs[p.name] = q; if (p.extra) { const m = p.extra(K); if (m) q.add(m); }
      });
      L = first; box = root; if (D.extra) D.extra(K);
      const closed = mats.closed || (mats.closed=keep(new THREE.MeshBasicMaterial({color:0x391928})));
      const blink = amount => {
        for(let i=0;i<eyes.length;i++){
          const e=eyes[i];
          e.m.scale.y=e.sy*(1-.905*amount); e.m.scale.z=e.sz*(1-.69*amount);
          e.m.material=amount>.72?closed:e.open;
        }
      };
      return { g: root, limbs, blink, pose, hold: D.hold || [0, 1.4, 0.2], D };
    }
    const thin = () => { for (const g of own) if (g.isInstancedBufferGeometry && g.instanceCount > 4) { const n = Math.ceil((g.instanceCount - 1) / 2), a = g.attributes.aH; for (let i = 0; i <= n; i++) a.setX(i, i / n); a.needsUpdate = true; g.instanceCount = n + 1; } };
    return { make, thin, dispose: () => { for (const o of own) o.dispose && o.dispose(); own.length = 0; } };
  };
})();

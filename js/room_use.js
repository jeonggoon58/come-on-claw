'use strict';
(function () {
  const P = window.PC;
  if (!P || !P.furni) return;
  const TAU = Math.PI * 2, HP = Math.PI / 2, clamp = (v, a, b) => Math.min(Math.max(v, a), b), ease = (u) => u * u * (3 - 2 * u), rnd = (a, b) => a + Math.random() * (b - a);
  const BASE = {
    bed: { do: 'sleep', to: [-1, 0], head: [-5.6, 0], mat: [-7.4, 7.6, -3.7, 3.9], cloth: 0xff9db8, tuck: 0.5 },
    cloud: { do: 'sit' },
    berry: { do: 'sit' },
    tipi: { go: [{ do: 'doze', at: [0, 10.6], face: 0 }] },
    igloo: { go: [{ do: 'doze', at: [-5, 10.6], face: 0.25 }] },
    beach: { do: 'doze' },
    shell: { do: 'sleep', to: [-1, 0], head: [-4.9, 0.4], mat: [-5.6, 4.8, -2.2, 2.3], cloth: 0x9fe8da, tuck: 0.42, over: 1 },
    donut: { do: 'sit' },
    rocketbed: { do: 'sleep', to: [-1, 0], head: [-4, 0], mat: [-4.6, 7.3, -2.9, 2.9], cloth: 0x8fc8ff, over: 1.6 },
    tea: { go: [{ do: 'tea', at: [-9.4, 3], face: 0.6 }, { do: 'tea', at: [9.4, 3], face: -0.6 }] },
    stand: { do: 'cheer' },
    fire: { go: [{ do: 'warm', at: [-8, 7], face: 0.92 }, { do: 'warm', at: [8, 7], face: -0.92 }] },
    piano: { do: 'dance', call: [0], go: [{ do: 'play', at: [-9.4, 2.2], face: 0.72 }, { do: 'play', at: [9.4, 2.2], face: -0.72 }], from: [0, 12, 1] },
    cake: { go: [{ do: 'tea', at: [-10, 3.4], face: 0.6 }, { do: 'tea', at: [10, 3.4], face: -0.6 }] },
    music: { go: [{ do: 'dance', at: [-7.4, 2.4], face: 0.35 }, { do: 'dance', at: [7.4, 2.4], face: -0.35 }], from: [0, 9, 1] },
    machine: { go: [{ do: 'game', at: [-8.4, 6.6], face: 1.05 }] },
    scope: { go: [{ do: 'look', at: [-7.4, -0.2], face: 1.2 }] },
    books: { go: [{ do: 'read', at: [-3.8, 7.2], face: 0.35 }, { do: 'read', at: [4.6, 7.4], face: -0.35 }] },
  };
  P.USE = Object.assign(BASE, P.USE);
  const LAST = { live: [60, 60], sleep: [26, 44], doze: [16, 28], sit: [12, 20], swing: [16, 26], ride: [18, 30], play: [12, 20], tea: [14, 22], cheer: [12, 20], warm: [12, 20], game: [12, 18], look: [10, 16], dance: [10, 16], splash: [10, 16], read: [16, 26] };
  const LIE = { sleep: 1 };
  const LIDS = P.LIDS = {}; [
    'chick:ebbc37 bunny:e991b0 cat:a59dc0 bear:915e42 frog:93d867 hamster:eaa95a bee:e4bc31 owl:fff3dc penguin:eae5e6 octopus:eb6758 puppy:c6b3ad fox:ee8945 pig:e68ca1 koala:aaa1b8 unicorn:e9d9e1 sheep:dcb4a0 panda:4a4458',
    'lion:ebaa44 dino:5dba93 elephant:81a6df snowman:d8e1ef seal:e7deea reindeer:c8875a walrus:8b9ad1 yeti:a8dcf0 tree:40b37d mammoth:b7744e mitten:dd475d crab:eb6758 turtle:bcdd80 whale:5799e3 puffer:eec540 shark:8fa6cf jellyfish:cdadff',
    'clownfish:ee852a conch:ec9136 cupcake:73cbc0 donut:e47da4 icecream:ee95b5 gingerbread:cc8847 macaron:c0a3ef pudding:eed55f gummy:4ee67b lollipop:ee85ad alien:89e5bd rocket:f7e8d6 ufo:bba7f7 astronaut:eddbcb moon:ecdd7d sunny:eecd44 quilty:fbf0fb',
    'mushroom:ebe4ce hedgehog:ede9d0 snail:f0ea9e squirrel:e7b38c ladybug:e9d2c6 raccoon:4b4650 acorn:e8a449 beaver:905f4b camel:d9a063 fennec:efde9f cactus:92c671 scorpion:cb79f1 meerkat:d4c4c5 cobra:3bd0d5 sphinx:ffd67c genie:edca3b ghost:edf9fe',
    'pumpkin:efa84e bat:ac6beb witch:f3d1c1 clown:eee7dd mummy:77d3b9 franken:a5e4b3 popcorn:f2e8dc tiger:eda843 dokkaebi:37b9be magpie:40487b haetae:8dcbae songpyeon:eba4bc crane:e6e5ed pouch:e34561 dragon:62b4ec cloudy:effbff rainbow:e6edfd',
    'angel:f7eadd balloon:f3e2c9 raindrop:4cbefd griffin:f5f3de swan:f1f1fc bolt:efdb34 chick*:8ac64e bunny*:a582de cat*:ee9abf bear*:e8e1d8 frog*:61bdfe penguin*:eae5e6 puppy*:956341 fox*:eedfe4 snowman*:eeb5c9 seal*:eebfcf reindeer*:e7c79f',
    'walrus*:c89076 yeti*:b9a2e6 tree*:6ed0d9 mammoth*:8fa2cf mitten*:4977c6 crab*:4a8fe0 turtle*:bddd80 whale*:ed91b4 puffer*:66c4b2 shark*:eeb087 jellyfish*:8de1ff clownfish*:956dd8 conch*:ec9136 cupcake*:e18ea5 donut*:7accb8 icecream*:7ad2b9 gingerbread*:86523c',
    'macaron*:a7d870 pudding*:eea6bd gummy*:ef506e lollipop*:45b7ee alien*:c4a9f0 rocket*:a3d3f9 ufo*:e7ae96 astronaut*:eddbcb moon*:cbd1e9 sunny*:ee8d66 mushroom*:ebe4ce hedgehog*:ede8f7 snail*:f0ea9e squirrel*:dfe4f0 ladybug*:e9d2c6 raccoon*:d5d3dc acorn*:a2cd57',
    'beaver*:e99ab0 camel*:e58a94 fennec*:c6b7f1 cactus*:ecce58 scorpion*:51a5fb meerkat*:94dcc4 cobra*:ef669f sphinx*:8f88e9 genie*:2dcb94 ghost*:eec6de pumpkin*:baa1df bat*:6fd7bc witch*:f3cee1 clown*:eee6dd mummy*:5fc9a8 franken*:ceb1fb popcorn*:f2e8e1',
    'tiger*:ece9e9 dokkaebi*:eb645d magpie*:e89cbd haetae*:b7a1eb songpyeon*:ebbd58 crane*:a3d2f2 pouch*:4e6dd3 dragon*:ed9bc0 cloudy*:efc9b1 rainbow*:c7bffd angel*:f8e8dc balloon*:f3e2c9 raindrop*:b074fd griffin*:eff3ff swan*:57527e bolt*:ef6d9f',
  ].join(' ').split(' ').forEach((q) => { const [k, v] = q.split(':'); LIDS[k] = v; });

  const LASH = { panda: 0xf0e6dc, raccoon: 0xf0e6dc, camel: 0 }, WIDE = { tiger: 1.34 };      // 어두운 무늬 위의 감은 눈 줄은 밝게, 낙타는 제 속눈썹이 있다
  const MOUTH = { frog: [0.16, 1.12], crab: [0.02, 1.1], cobra: [0.24, 1.02], swan: [0.42, 1.2], crane: [0.44, 1.16] }, TRUNK = { elephant: 0.2, mammoth: 0.2, walrus: 0.12, seal: 0.06 }, STIFF = { cobra: 1 };

  P.roomUse = function (R) {      // R = { THREE, scene, camera, S, G, dolls(), solid(), go(d, act), free(d) 지금 아무 일도 없는 인형인지 }
    const { THREE, scene, camera, S } = R, V = THREE.Vector3, Y = new V(0, 1, 0), v1 = new V(), v2 = new V(), v3 = new V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m1 = new THREE.Matrix4();
    let movers = [], slots = [], wait = 1.2, quiet = true;

    const lidGeo = {}; let lidMat = null;
    const lidCloth = () => lidMat || (lidMat = (P.softSkin || ((m) => m))(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
    const SCREEN = { robot: [0.25, 0.41, 0.7, 0.115, 0.15, 0.036] };      // 눈알이 없고 화면에 그린 눈: 화면 색으로 덮고 빛나는 줄을 긋는다
    const eyesOf = (d) => { const E = d.mesh.userData.eyes, s = SCREEN[d.t.id]; if (E && E.length || !s) return E; return (d.mesh.userData.eyes = [-1, 1].map((k) => new THREE.Matrix4().makeScale(s[3] * d.t.r, s[4] * d.t.r, s[5] * d.t.r).setPosition(k * s[0] * d.t.r, s[1] * d.t.r, s[2] * d.t.r))); };
    function lidOf(d, joy) {
      const key = d.t.id + (d.spot && d.spot.odd ? '*' : ''), k = key + (joy ? '^' : '');
      if (lidGeo[k]) return lidGeo[k];
      const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(), n3 = new THREE.Matrix3(), m = new THREE.Matrix4();
      const add = (g, mt, hex) => { const b = pos.length / 3, A = g.attributes; n3.getNormalMatrix(mt); c.set(hex); for (let i = 0; i < A.position.count; i++) { v1.fromBufferAttribute(A.position, i).applyMatrix4(mt); pos.push(v1.x, v1.y, v1.z); v1.fromBufferAttribute(A.normal, i).applyMatrix3(n3).normalize(); nor.push(v1.x, v1.y, v1.z); col.push(c.r, c.g, c.b); } for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); g.dispose(); };
      const scr = SCREEN[d.t.id], hue = '#' + (scr ? '2b3158' : LIDS[key] || LIDS[d.t.id] || 'fff4ea');
      const pts = []; for (let i = 0; i <= 8; i++) { const a = i / 4 - 1, x = a * 0.72, y = joy ? -0.12 + 0.34 * Math.cos(a * HP) : 0.02 - 0.34 * Math.cos(a * HP); pts.push(new V(x, y, Math.sqrt(1 - x * x - y * y) * 1.03)); }
      for (const e of d.mesh.userData.eyes) {
        const wd = WIDE[d.t.id] || 1; m.copy(e).multiply(m1.makeScale(1.24 * wd, 1.21 * wd, 1.06)); add(new THREE.SphereGeometry(1, 14, 10), m, hue);
        if (LASH[d.t.id] !== 0) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, scr ? 0.15 : 0.1, 5), m, scr ? 0x8ff6ff : LASH[d.t.id] || 0x3a2142);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      return (lidGeo[k] = g);
    }
    function shut(d, how) {      // 0 뜬 눈, 1 감은 눈, 2 웃는 눈. 깜빡이는 동안(d.blink, room_live.js)에는 뜬 눈도 감는다
      how = how | 0; if (!how && d.blink > 0) how = 1; if ((d.lidOn | 0) === how) return;
      const E = eyesOf(d); if (!E || !E.length) return;
      d.lidOn = how;
      if (how && !d.lid) { d.lid = new THREE.Mesh(lidOf(d, how === 2), lidCloth()); d.mesh.add(d.lid); }
      if (d.lid) { d.lid.visible = how > 0; if (how) { const g = lidOf(d, how === 2); d.lid.geometry = R.live ? R.live.wear(d, g) : g; } }
      for (const m of d.mesh.children) if (m.userData.eye) m.visible = !how;
    }

    const skins = {};
    function skin(d) {
      const key = d.t.id; if (skins[key]) return skins[key];
      const out = [], inv = new THREE.Matrix4(), arms = (d.arms || []).map((a) => a.m); d.mesh.updateMatrixWorld(true); inv.copy(d.mesh.matrixWorld).invert();
      d.mesh.traverse((m) => { if (!m.isMesh || m === d.lid || m === d.prop || arms.includes(m) || arms.includes(m.parent) || !m.geometry.attributes.position) return; const A = m.geometry.attributes.position, st = Math.max(1, Math.floor(A.count / 900)); m1.multiplyMatrices(inv, m.matrixWorld); for (let i = 0; i < A.count; i += st) { v1.fromBufferAttribute(A, i).applyMatrix4(m1); out.push(v1.x, v1.y, v1.z); } });
      return (skins[key] = new Float32Array(out));
    }
    function reach(L, x, y, z) { let k = 0; for (let i = 0; i < L.length; i += 3) k = Math.max(k, L[i] * x + L[i + 1] * y + L[i + 2] * z); return k; }

    const at = (p, x, z) => { const c = Math.cos(p.a), s = Math.sin(p.a); return [p.x + x * c + z * s, p.z - x * s + z * c]; };
    const way = (p, x, z) => { const c = Math.cos(p.a), s = Math.sin(p.a); return [x * c + z * s, -x * s + z * c]; };
    const moverOf = (p) => movers.find((m) => m.p === p) || null;

    function lay(d, u) {
      const U = u.p.m.use, h = way(u.p, U.to[0], U.to[1]), L = skin(d), away = Math.abs(h[1]) > 0.7 ? (h[1] < 0 ? 0.62 : 0.12) : 0.24;      // 머리맡이 벽 쪽이면 베개에 기대 얼굴이 보인다
      const up = new V(h[0] * Math.cos(away), Math.sin(away), h[1] * Math.cos(away)).normalize(), f = new V(0, 0.42, 1); f.addScaledVector(up, -f.dot(up)).normalize();
      const x = new V().crossVectors(up, f), q = new THREE.Quaternion().setFromRotationMatrix(m1.makeBasis(x, up, f)), inv = q.clone().invert(), ex = (a, b, c) => { v2.set(a, b, c).applyQuaternion(inv); return reach(L, v2.x, v2.y, v2.z) * S; };
      const mt = U.mat ? [at(u.p, U.mat[0], U.mat[2]), at(u.p, U.mat[1], U.mat[3])] : null, box = mt ? [Math.min(mt[0][0], mt[1][0]), Math.max(mt[0][0], mt[1][0]), Math.min(mt[0][1], mt[1][1]), Math.max(mt[0][1], mt[1][1])] : [-99, 99, -99, 99];
      const hd = U.head ? at(u.p, U.head[0], U.head[1]) : [u.x, u.z], mid = [(box[0] + box[1]) / 2, (box[2] + box[3]) / 2], hx = Math.abs(h[0]) > 0.7;
      let cx = u.x, cz = u.z; const lead = ex(h[0], 0, h[1]) * 0.62;
      if (U.side || u.first) { if (hx) cx = hd[0] - h[0] * lead; else cz = hd[1] - h[1] * lead; }
      if (!U.side && U.mat) { if (hx) cz = mid[1]; else cx = mid[0]; }
      const y = u.y + Math.min(ex(0, -1, 0), d.r * S) - 0.3;      // 날개·꼬리·다리 끝은 요에 조금 묻힌다
      u.lie = { q, c: new V(cx, y, cz), h, box };
      quilt(d, u, L, q);
    }
    let clothMat = null;
    function cloth() {
      if (clothMat) return clothMat;
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = 'rgba(90,40,90,.20)'; g.lineWidth = 3; g.setLineDash([7, 5]); for (const k of [0, 64, 128]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); }
      const moon = (x, y) => { g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.arc(x, y, 15, 0.75, TAU - 0.75); g.arc(x + 9, y, 11.5, -1.1, 1.1, true); g.fill(); };
      for (const [x, y] of [[32, 32], [96, 96]]) { g.fillStyle = 'rgba(120,40,100,.16)'; g.fillRect(x - 30, y - 30, 60, 60); moon(x - 2, y); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      return (clothMat = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }));
    }
    function quilt(d, u, L, q) {
      drop(u);
      const h = u.lie.h, C = u.lie.c, r = d.r * S, B = u.lie.box, sx = -h[1], sz = h[0], n = L.length / 3, y0 = u.y - C.y + 0.1, NL = 22, NS = 25;      // l 머리 쪽, s 그 옆
      const lim = (x, z, k) => { const e = []; if (Math.abs(x) > 0.5) e.push(((x > 0 ? B[1] : B[0]) - C.x) / x); if (Math.abs(z) > 0.5) e.push(((z > 0 ? B[3] : B[2]) - C.z) / z); return Math.min(k, ...e); };
      const face = Math.min(9, ...(d.mesh.userData.eyes || []).map((e) => { v2.setFromMatrixPosition(e).applyQuaternion(q).multiplyScalar(S); return v2.x * h[0] + v2.z * h[1]; })), top = Math.min(-(u.p.m.use.tuck || 0.34) * r, face - (Math.abs(h[1]) > 0.7 ? 0.66 : 0.4) * r), foot = lim(-h[0], -h[1], 3.4 * r) + (u.p.m.use.over || 0), s0 = Math.min(1.42 * r, lim(-sx, -sz, 99) + 1.3), s1 = Math.min(1.42 * r, lim(sx, sz, 99) + 1.3), dl = (top + foot) / (NL - 1), ds = (s0 + s1) / (NS - 1), H = new Float32Array(NL * NS), Y0 = new Float32Array(NL * NS);
      if (!(dl > 0.05)) return;
      for (let x = 0; x < NL; x++) for (let y = 0; y < NS; y++) { const l = top - x * dl, w = y * ds - s0, X = C.x + h[0] * l + sx * w, Z = C.z + h[1] * l + sz * w, out = Math.max(B[0] - X, X - B[1], B[2] - Z, Z - B[3], 0); H[x * NS + y] = Y0[x * NS + y] = y0 - Math.min(2.6, out * 1.6); }      // 매트리스보다 넓으면 옆으로 늘어진다
      for (let i = 0; i < n; i++) {
        v2.set(L[i * 3], L[i * 3 + 1], L[i * 3 + 2]).applyQuaternion(q).multiplyScalar(S); const a = (top - v2.x * h[0] - v2.z * h[1]) / dl, b = (v2.x * sx + v2.z * sz + s0) / ds; if (a < -1 || a > NL || b < 0 || b > NS - 1) continue;
        for (const x of [Math.floor(a), Math.ceil(a)]) for (const y of [Math.floor(b), Math.ceil(b)]) if (x >= 0 && x < NL) H[x * NS + y] = Math.max(H[x * NS + y], v2.y + 0.24);
      }
      const fall = (x, y, k) => { let m = H[k]; for (const [a, b, e] of [[1, 0, dl], [0, 1, ds], [1, 1, Math.hypot(dl, ds)], [1, -1, Math.hypot(dl, ds)]]) for (const g of [1, -1]) { const X = x + a * g, Y = y + b * g; if (X >= 0 && X < NL && Y >= 0 && Y < NS) m = Math.max(m, H[X * NS + Y] - e * 1.9); } H[k] = m; };
      for (let t = 0; t < 2; t++) { for (let x = 0; x < NL; x++) for (let y = 0; y < NS; y++) fall(x, y, x * NS + y); for (let x = NL - 1; x >= 0; x--) for (let y = NS - 1; y >= 0; y--) fall(x, y, x * NS + y); }
      for (let t = 0; t < 2; t++) { const G = H.slice(); for (let x = 0; x < NL; x++) for (let y = 0; y < NS; y++) { let a = 0, c = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = Math.min(NL - 1, Math.max(0, x + i)), Y = y + j; if (Y < 0 || Y >= NS) continue; a += G[X * NS + Y]; c++; } H[x * NS + y] = Math.max(a / c, G[x * NS + y] - 0.12, Y0[x * NS + y]); } }
      const pos = [], uv = [], col = [], idx = [], c0 = new THREE.Color(u.p.m.use.cloth || 0xff9db8), c1 = new THREE.Color(0xfff6ea), rows = [[0, -0.5, -0.05], [0, -0.24, 0.24], [0, 0.06, 0.2]]; for (let x = 1; x < NL; x++) rows.push([x, 0, 0]);
      rows.forEach(([x, dy, out], j) => {
        for (let y = 0; y < NS; y++) {
          const w = y * ds - s0, bend = (u.p.m.use.side ? 0.28 : 1) * Math.min(0.8 * r, 0.54 * r * (w / r) ** 2) + 0.07 * r * Math.sin(w * 2.1 + d.seed), l0 = Math.max(0, bend) * (1 - x / (NL - 1)), xx = Math.min(NL - 1, x + l0 / dl), xa = Math.floor(xx), xb = Math.min(NL - 1, xa + 1), hh = H[xa * NS + y] + (H[xb * NS + y] - H[xa * NS + y]) * (xx - xa), yy = Y0[xa * NS + y];
          const l = top - x * dl - l0 + out, e = Math.min(1, Math.max(0, hh - y0) / (0.5 * r)), a = Math.atan2(w, 0.4 * r - x * dl), fold = 0.13 * e * (1 - e) * 4 * (1 + Math.sin(a * 9 + 1)), up = x > 0 && x < 4 ? 0.2 : j < 3 ? 0.2 : 0;      // 접어 넘긴 단
          pos.push(h[0] * l + sx * w, Math.max(yy - y0, hh - y0 + fold + up + dy), h[1] * l + sz * w); uv.push(w / 5.6, l / 5.6); (x < 4 ? c1 : c0).toArray(col, col.length);
          if (j && y) { const b = j * NS + y; idx.push(b - NS - 1, b - 1, b - NS, b - NS, b - 1, b); }
        }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = u.quilt = new THREE.Mesh(g, cloth()); m.position.set(C.x, C.y + y0, C.z); m.visible = false; m.receiveShadow = false; m.userData.row = (NS - 1) * 6; m.userData.rows = rows.length - 1; u.up = 0; scene.add(m);
    }
    function drop(u) { if (!u.quilt) return; scene.remove(u.quilt); u.quilt.geometry.dispose(); u.quilt = null; }

    const MAX = 26, puffs = {}, ART = {
      say(g, draw) { const p = () => { g.beginPath(); g.ellipse(64, 54, 50, 40, 0, 0.2, TAU - 0.35); g.moveTo(104, 54); g.ellipse(64, 54, 50, 40, 0, 0, TAU); g.moveTo(30, 78); g.quadraticCurveTo(28, 104, 14, 114); g.quadraticCurveTo(44, 112, 58, 90); g.closePath(); }; g.lineJoin = 'round'; p(); g.lineWidth = 11; g.strokeStyle = '#6a549f'; g.stroke(); g.fillStyle = '#fffaf2'; g.fill(); draw(g); },
      talk(g) { ART.say(g, () => { g.fillStyle = '#6a549f'; for (const x of [42, 64, 86]) { g.beginPath(); g.arc(x, 54, 7.5, 0, TAU); g.fill(); } }); },
      heart(g) { ART.say(g, () => { g.fillStyle = '#f0397f'; g.beginPath(); g.moveTo(64, 78); g.bezierCurveTo(30, 54, 40, 28, 64, 42); g.bezierCurveTo(88, 28, 98, 54, 64, 78); g.fill(); }); },
      bang(g) { ART.say(g, () => { g.strokeStyle = g.fillStyle = '#f0397f'; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(64, 32); g.lineTo(64, 54); g.stroke(); g.beginPath(); g.arc(64, 74, 7, 0, TAU); g.fill(); }); },
      z(g) { g.font = '900 100px "Arial Rounded MT Bold", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#6a549f'; g.strokeText('z', 64, 58); g.fillStyle = '#fff6ea'; g.fillText('z', 64, 58); },
      note(g) { g.lineJoin = g.lineCap = 'round'; for (const [w, c] of [[24, '#fff6ea'], [11, '#f0397f']]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(52, 92); g.lineTo(52, 30); g.quadraticCurveTo(72, 40, 86, 58); g.stroke(); g.beginPath(); g.ellipse(41, 94, w > 20 ? 21 : 14, w > 20 ? 17 : 10.5, -0.35, 0, TAU); g.fill(); } },
      cocoa(g) { ART.drop(g, '#a8683f'); },
      drop(g, c) { const p = () => { g.beginPath(); g.moveTo(64, 18); g.bezierCurveTo(84, 52, 98, 66, 98, 82); g.arc(64, 82, 34, 0, Math.PI); g.bezierCurveTo(30, 66, 44, 52, 64, 18); }; p(); g.fillStyle = c || '#7fd0f2'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(52, 78, 8, 13, 0.4, 0, TAU); g.fill(); },
      steam(g) { const r = g.createRadialGradient(64, 64, 4, 64, 64, 56); r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); },
    };
    function puff(kind, x, y, z, vx, vy, life, size, sway) {
      let o = puffs[kind];
      if (!o) {
        const c = document.createElement('canvas'); c.width = c.height = 128; ART[kind](c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
        const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), MAX); m.frustumCulled = false; m.renderOrder = 5; m.count = 0; scene.add(m); o = puffs[kind] = { m, L: [] };
      }
      if (o.L.length < MAX) o.L.push({ x, y, z, vx, vy, t: 0, life, size, s: Math.random() * 9, w: sway === undefined ? 0.5 : sway });
    }
    function drift(dt) {
      for (const k in puffs) {
        const o = puffs[k]; if (!o.L.length) { if (o.m.count) o.m.count = 0; continue; }
        o.L = o.L.filter((p) => (p.t += dt) < p.life); let n = 0;
        for (const p of o.L) { const u = p.t / p.life, g = p.size * Math.min(1, u * 5) * (u > 0.75 ? (1 - u) * 4 : 1); v1.set(p.x + p.vx * p.t + p.w * Math.sin(p.t * 2.4 + p.s), p.y + p.vy * p.t - (k === 'drop' || k === 'cocoa' ? 9 * p.t * p.t : 0), p.z + 0.4 * p.t); m1.compose(v1, camera.quaternion, v2.setScalar(Math.max(g, 0.001))); o.m.setMatrixAt(n++, m1); }
        o.m.count = n; o.m.instanceMatrix.needsUpdate = true;
      }
    }

    let cupGeo = null, bookGeo = null;
    const K = P.furni.kit;
    function tint(g, hex) { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
    function glue(list) { const pos = [], nor = [], col = [], idx = []; for (const g of list) { const b = pos.length / 3, A = g.attributes; pos.push(...A.position.array); nor.push(...A.normal.array); col.push(...A.color.array); for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; }
    let propMat = null;
    function hold(d, what) {
      if (d.inHand === what) return;
      if (d.prop) { d.mesh.remove(d.prop); d.prop = null; }
      d.inHand = what; if (!what) return;
      if (!propMat) propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide });
      if (what === 'cup' && !cupGeo) cupGeo = glue([tint(new THREE.CylinderGeometry(0.26, 0.19, 0.36, 16, 1, true), 0xfff6ea), tint(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 16, 1, true).translate(0, 0.15, 0), 0xff8fb0), tint(new THREE.CircleGeometry(0.25, 16).rotateX(-HP).translate(0, 0.12, 0), 0xb9763f), tint(new THREE.CircleGeometry(0.19, 16).rotateX(HP).translate(0, -0.18, 0), 0xfff6ea), tint(new THREE.TorusGeometry(0.11, 0.035, 6, 12).translate(0.32, 0, 0), 0xff8fb0)]);
      if (what === 'book' && !bookGeo) { const L = []; for (const k of [-1, 1]) { const page = new THREE.BoxGeometry(0.44, 0.56, 0.06).translate(k * 0.23, 0, 0.03).rotateY(-k * 0.3), cover = new THREE.BoxGeometry(0.5, 0.64, 0.035).translate(k * 0.25, 0, -0.02).rotateY(-k * 0.3); L.push(tint(page, 0xfffaf0), tint(cover, 0xf0498c)); } bookGeo = glue(L); }
      const m = d.prop = new THREE.Mesh(what === 'cup' ? cupGeo : bookGeo, propMat); m.scale.setScalar(d.t.r); d.mesh.add(m); set(d, 0);
    }
    function face(d) {
      if (d.faceAt) return d.faceAt;
      let e = 9, z = 0; for (const m of eyesOf(d) || []) { v1.setFromMatrixPosition(m).divideScalar(d.t.r); e = Math.min(e, v1.y); z = Math.max(z, v1.z); } if (e > 5) { e = 0.2; z = 0.8; }
      const M = MOUTH[d.t.id]; return (d.faceAt = { e: M ? M[0] + 0.27 : e, my: M ? M[0] : e - 0.27, mz: M ? M[1] : Math.max(z + 0.37, 1), far: TRUNK[d.t.id] || 0 });
    }
    function set(d, k) {
      const r = d.t.r, f = face(d), H = d.hand || (d.hand = [0, 0, 0, 0]);
      if (d.inHand === 'cup') { const w = Math.min(-0.3, f.e - 0.62), y0 = Math.max(w, -0.74), x0 = Math.min(0.62, (y0 - w) * 1.6), x = x0 * (1 - k), y = y0 + (f.my - 0.13 - y0) * k, z = 1.16 + f.far + (f.mz - 1.16) * k; d.prop.position.set(x * r, y * r, z * r); d.prop.rotation.x = -0.6 * k; H[0] = x; H[1] = y - 0.08 - 0.12 * k; H[2] = z - 0.14; H[3] = 0.32; }
      else if (d.inHand === 'book') { const w = Math.min(-0.26, f.e - 0.5), y = Math.max(w, -0.8), low = clamp(-0.26 - y, 0, 0.55); d.prop.position.set(0, y * r, (1.18 + f.far + low * 0.3) * r); d.prop.rotation.x = -0.75 - low * 1.15; H[0] = 0; H[1] = y - 0.12; H[2] = 1.02; H[3] = 0.5; }
    }

    function free(d) { const u = d.use; if (!u) return; shut(d, 0); hold(d, ''); drop(u); arms(d, true); d.use = null; d.root.rotation.set(0, d.yaw, 0); }
    function arms(d, on) { if ((d.armsOff || false) === !on) return; d.armsOff = !on; for (const a of d.arms || []) a.m.visible = on; }
    function clear() {
      quiet = true;
      for (const d of R.dolls()) if (d.use) { free(d); d.x = d.hx; d.z = d.hz; }
      for (const k in puffs) { puffs[k].L.length = 0; puffs[k].m.count = 0; }
      for (const m of movers) { m.k = 0; m.ang = 0; turn(m); }
      slots = []; movers = [];
    }
    const SIDE = { warm: 1.2, play: 1.2, game: 1.1, look: 1.2, seat: 1 };
    const fold = (y, p, x, act) => { y = Math.atan2(Math.sin(y), Math.cos(y)); return Math.abs(y) <= 1.45 ? y : (Math.abs(p.x - x) > 1.5 ? Math.sign(p.x - x) : Math.sign(y)) * (SIDE[act] || 0.7); };
    function beside(p) {
      const N = p.m.use.near; if (!N) return null;
      for (const q of P.deco.pieces) { if (!N[q.id]) continue; const c = Math.cos(q.a), s = Math.sin(q.a), dx = p.x - q.x, dz = p.z - q.z, x = dx * c - dz * s, z = dx * s + dz * c; if (Math.abs(x) < q.m.w / 2 && z > 0 && z < q.m.d / 2 + p.m.d / 2 + 3) { const y = Math.atan2(q.x - p.x, q.z - p.z); return { act: N[q.id], src: q, yaw: clamp(y, -1.4, 1.4) }; } }
      return null;
    }
    const need = (d, act, p, x, y, z, more) => { d.use = Object.assign({ act, p, x, y, z, t: 0, w: 0, nap: 0, say: rnd(0.4, 1.6), ph: 'use', m: moverOf(p), seed: Math.random() * 9 }, more); return d.use; };
    const doing = (U, i) => Array.isArray(U.do) ? U.do[i] : U.do;
    function begin(stay) {
      movers = []; slots = []; quiet = false; wait = rnd(1, 2);
      const D = P.deco, ps = D ? D.pieces : []; if (!D) return;
      for (const p of ps) { const U = p.m.use, parts = U ? p.obj.children.filter((c) => c.userData.mv) : []; if (parts.length) { const a = at(p, U.pivot[0], U.pivot[2]); movers.push({ p, U, parts, kids: [], k: 0, ph: 0, ang: 0, lift: 0, c: new V(a[0], p.y + (p.up || 0) + U.pivot[1], a[1]), q: new THREE.Quaternion() }); } }
      const T = D.tops(), on = (o, y) => T.find((s) => Math.abs(s.y - y) < 0.2 && o.x > s.q[0] - 0.5 && o.x < s.q[1] + 0.5 && o.z > s.q[2] - 0.5 && o.z < s.q[3] + 0.5);
      for (const o of ps) if (o.f.kind === 'small' && o.y > 0) { const s = on(o, o.y), m = s && moverOf(s.p); if (m) m.kids.push({ o, i: s.i, b: new V(o.x, o.y + (o.up || 0), o.z) }); }
      const lying = [];
      for (const d of R.dolls()) {
        if (!(d.by > 0) || d.big) continue;
        const s = on(d, d.by), U = s && s.p.m.use, b = U && beside(s.p), act = b ? b.act : U && doing(U, s.i); if (!act) continue;
        const u = need(d, act, s.p, d.hx, d.by, d.hz, Object.assign({ i: s.i, home: true }, b && { yaw: b.yaw, src: b.src })); if (LIE[act]) lying.push([d, u]);
      }
      for (const [d, u] of lying) { const h = way(u.p, ...u.p.m.use.to), far = (q) => q.x * h[0] + q.z * h[1]; u.first = !lying.some(([, q]) => q !== u && q.p === u.p && q.i === u.i && far(q) > far(u));
        if (!u.first && !u.p.m.use.side) { u.act = 'doze'; continue; }
        const pl = u.p.m.use.head && at(u.p, ...u.p.m.use.head); if (pl && ps.some((o) => o.f.kind === 'small' && Math.abs(o.y - u.y) < 0.5 && Math.hypot(o.x - pl[0], o.z - pl[1]) < d.r * S + o.m.w * 0.4)) u.first = false;
        lay(d, u); u.w = u.up = 1; }
      for (const p of ps) {
        const U = p.m.use; if (!U || U.call === false) continue;
        for (const g of U.go || []) { const a = at(p, g.at[0], g.at[1]); if (U.go.length > 1 && a[1] < p.z - (Math.round(p.a / HP) % 2 ? p.m.w : p.m.d) * 0.42) continue; slots.push({ p, act: g.do, x: a[0], y: 0, z: a[1], yaw: fold((g.face || 0) + p.a, p, a[0], g.do), floor: true, g }); }
        if (p.f.kind === 'hang' || !p.m.tops) continue;
        const b = beside(p);
        p.m.tops.forEach((t, i) => {
          const act = b ? b.act : doing(U, i); if (!act || t.y > 13 || Array.isArray(U.call) && !U.call[i]) return;
          const lid = Math.min(99, ...p.m.tops.filter((q) => q.y > t.y + 2 && q.b[0] < t.b[1] && q.b[1] > t.b[0] && q.b[2] < t.b[3] + 1 && q.b[3] > t.b[2] - 1).map((q) => q.y - t.y - 0.6)), f = Array.isArray(U.face) ? U.face[i] : U.face;
          const w = t.b[1] - t.b[0], z = (t.b[2] + t.b[3]) / 2, xs = LIE[act] && !U.side ? [(t.b[0] + t.b[1]) / 2] : w > 6.5 ? [t.b[0] + w * 0.12, t.b[1] - w * 0.12] : [(t.b[0] + t.b[1]) / 2];
          for (const x of xs) { const a = at(p, x, z); slots.push({ p, i, act, x: a[0], y: p.y + t.y, z: a[1], yaw: b ? b.yaw : U.spin ? null : U.front ? 0 : fold((f || 0) + p.a, p, a[0], 'seat'), src: b && b.src, lid }); }
        });
      }
      if (!stay) { const n = Math.min(3, Math.ceil(R.dolls().length / 6)); for (let i = 0; i < n; i++) for (let k = 0; k < 8 && !visit(true, k); k++); }
      heat();
    }
    let warm = null, todo = [];
    function heat() {
      if (R.live) { todo = []; for (const d of R.dolls()) for (const j of [false, true]) todo.push([d, j]); }
      const A = new Set(slots.map((s) => s.act).concat(R.dolls().map((d) => d.use && d.use.act))); if (!A.size && !R.live || warm === 0) return;
      const has = (...L) => L.some((k) => A.has(k)), tiny = (m) => { const q = new THREE.Mesh(tint(new THREE.PlaneGeometry(1, 1), 0xffffff), m); q.frustumCulled = false; q.scale.setScalar(1e-4); q.position.y = 1; warm.g.add(q); };
      warm = { g: new THREE.Group(), n: 3 }; scene.add(warm.g); if (R.live) tiny(lidCloth()); if (has('sleep')) tiny(cloth()); if (has('tea', 'read')) tiny(propMat || (propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })));
      const L = !!R.live, p0 = [['z', L || has('sleep', 'doze')], ['note', L || has('play', 'dance')], ['drop', has('splash')], ['steam', L || has('tea')], ['talk', L], ['heart', L], ['bang', L]]; for (const [k, on] of p0) if (on && !puffs[k]) puff(k, 0, -50, 0, 0, 0, 0.1, 0.01);
      todo = []; for (const d of R.dolls()) for (const j of [false, true]) todo.push([d, j]);
    }
    function cool() {
      if (warm && warm.g && --warm.n <= 0) { scene.remove(warm.g); warm.g.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); warm = 0; }
      const t = todo.pop(); if (t && t[0].mesh.userData.eyes) lidOf(t[0], t[1]);
    }

    const lift = (m, i) => m.U.bob ? m.lift * (i % 2 ? -1 : 1) : 0;
    function turn(m) {
      const ax = m.U.swing ? m.U.swing.axis : 'y';
      for (const c of m.parts) { c.rotation[ax] = m.ang; if (m.U.bob) { if (c.userData.y0 === undefined) c.userData.y0 = c.position.y; c.position.y = c.userData.y0 + (/\d$/.test(c.userData.mv) ? lift(m, +c.userData.mv.slice(-1)) : 0); } }
      q1.setFromAxisAngle(Y, m.p.a); q2.setFromAxisAngle(ax === 'x' ? v1.set(1, 0, 0) : ax === 'z' ? v1.set(0, 0, 1) : Y, m.ang); m.q.copy(q1).multiply(q2).multiply(q1.invert());
      for (const k of m.kids) { carry(m, k.b, k.i, v2); k.o.obj.position.copy(v2); k.o.obj.quaternion.copy(m.q).multiply(q1.setFromAxisAngle(Y, k.o.a)); }
    }
    const carry = (m, p, i, out) => { out.copy(p).sub(m.c).applyQuaternion(m.q).add(m.c); out.y += lift(m, i); return out; };
    function move(m, dt) {
      const on = R.dolls().some((d) => d.use && d.use.m === m && d.use.ph === 'use' && !d.use.floor), U = m.U;
      if (U.swing) { m.k += ((on ? U.swing.amp : 0) - m.k) * (1 - Math.exp(-dt * (on ? 0.7 : 1.1))); if (!on && m.k < 0.004) m.k = 0; m.ph = m.k ? m.ph + dt * TAU / U.swing.per : 0; m.ang = m.k * Math.sin(m.ph); }
      if (U.spin) { m.k += ((on ? U.spin : 0) - m.k) * (1 - Math.exp(-dt * 0.9)); if (!on && m.k < 0.004) m.k = 0; m.ang = (m.ang + m.k * dt) % TAU; m.ph += dt * m.k * 7; m.lift = (U.bob || 0) * Math.sin(m.ph) * Math.min(1, m.k / U.spin); }
      if (m.k || m.was) turn(m); m.was = m.k;
    }

    const STEP = 2;
    function route(d, gx, gz, from0, line) {      // from0 = 지금 선 곳(없으면 놓인 자리), line = 곧은 길만
      const sx = from0 ? from0[0] : d.hx, sz = from0 ? from0[1] : d.hz, home = Math.hypot(gx - d.hx, gz - d.hz) < 0.1;
      const Z = P.roomSize, r = d.r * S, X0 = -(Z.RX - 1.6) + r, X1 = -X0, Z0 = Z.Z0 + 1.2 + r * 0.6, Z1 = Z.ZF - r * 0.6, W = Math.floor((X1 - X0) / STEP) + 1, H = Math.floor((Z1 - Z0) / STEP) + 1; if (W < 2 || H < 2) return null;
      const boxes = R.solid().map((s) => [s[0] - r * 0.8, s[1] + r * 0.8, s[2] - r * 0.8, s[3] + r * 0.8]), balls = R.dolls().filter((q) => q !== d && !(q.by > 0)).map((q) => [q.hx, q.hz, (q.r * S + r) * 0.82]).concat(R.dolls().filter((q) => q.use && q.use.floor && q.use.ph === 'use' && q !== d).map((q) => [q.use.x, q.use.z, (q.r * S + r) * 0.88])).concat(from0 ? R.dolls().filter((q) => q !== d && away(q)).map((q) => [q.x, q.z, (q.r * S + r) * 0.9]) : []).filter((b) => Math.hypot(b[0] - sx, b[1] - sz) > b[2] && !(home && Math.hypot(b[0] - gx, b[1] - gz) < b[2]));
      if (R.live && from0) for (const q of R.dolls()) { if (q === d || (q.use ? !away(q) && !(q.use.floor && q.use.ph === 'use') : q.by > 0)) continue; const l = Math.hypot(q.x - sx, q.z - sz), b = q.r * S + r; if (l > b * 0.6 && l <= b * 0.9) balls.push([q.x, q.z, l * 0.97]); }      // 바로 앞의 인형도 뚫지 않고 돌아 나간다
      const tight = R.solid().some((s) => gx > s[0] - r * 0.25 && gx < s[1] + r * 0.25 && gz > s[2] - r * 0.25 && gz < s[3] + r * 0.25), by = (x, z) => !tight && Math.hypot(x - gx, z - gz) < r * 0.9 || from0 && Math.hypot(x - sx, z - sz) < r * 0.95;      // 쓰려는 가구에는 바짝 다가선다
      const bad = (x, z) => !by(x, z) && boxes.some((b) => x > b[0] && x < b[1] && z > b[2] && z < b[3]) || balls.some((b) => (x - b[0]) ** 2 + (z - b[1]) ** 2 < b[2] ** 2);
      if (gx < X0 - 0.6 || gx > X1 + 0.6 || gz < Z0 - 0.6 || gz > Z1 + 0.6 || bad(gx, gz)) return null;
      const seen = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.9); for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (bad(x, z) && Math.hypot(x - sx, z - sz) > 1.2) return false; } return true; };
      if (seen(sx, sz, gx, gz)) return [[sx, sz], [gx, gz]]; if (line) return null;
      const cx = (x) => clamp(Math.round((x - X0) / STEP), 0, W - 1), cz = (z) => clamp(Math.round((z - Z0) / STEP), 0, H - 1), s0 = cx(sx) + cz(sz) * W, s1 = cx(gx) + cz(gz) * W, wall = new Uint8Array(W * H), from = new Int32Array(W * H).fill(-1);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) wall[i + j * W] = bad(X0 + i * STEP, Z0 + j * STEP) ? 1 : 0;
      wall[s0] = wall[s1] = 0; let q = [s0]; from[s0] = s0;
      for (let k = 0; k < q.length && from[s1] < 0; k++) { const c = q[k], i = c % W, j = (c - i) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + a, y = j + b, n = x + y * W; if (x < 0 || y < 0 || x >= W || y >= H || wall[n] || from[n] >= 0) continue; if (a && b && (wall[i + a + j * W] || wall[i + y * W])) continue; from[n] = c; q.push(n); } }
      if (from[s1] < 0) return null;
      const raw = [[gx, gz]]; for (let c = from[s1]; c !== s0; c = from[c]) raw.push([X0 + (c % W) * STEP, Z0 + Math.floor(c / W) * STEP]); raw.push([sx, sz]); raw.reverse();
      const out = [raw[0]]; for (let i = 0; i < raw.length - 1;) { let j = raw.length - 1; while (j > i + 1 && !seen(raw[i][0], raw[i][1], raw[j][0], raw[j][1])) j--; out.push(raw[j]); i = j; }
      return out;
    }
    const away = (q) => q.act === 'sneak' || q.act === 'back' || q.act === 'boo' || !!q.use && (q.use.ph === 'walk' || q.use.ph === 'home' || q.use.ph === 'wait');      // 놓인 자리를 떠나 바닥에 있다
    const step1 = (q) => !!q.use && !!q.use.door && (q.use.ph === 'up' || q.use.ph === 'down');      // 가구 앞에서 오르내리는 중
    const crowd = (d, at) => R.dolls().some((q) => { if (q === d || !away(q) && !step1(q)) return false; const e = step1(q) ? q.use.door : null; return Math.hypot((e ? e[0] : q.x) - at[0], (e ? e[1] : q.z) - at[1]) < (q.r + d.r) * S * 0.86; });
    const deep = (d) => R.dolls().some((q) => q !== d && (q.use ? away(q) || q.use.floor : !(q.by > 0)) && Math.hypot(q.x - d.x, q.z - d.z) < (q.r + d.r) * S * 0.72);
    const along = (q, dx, dz) => { const w = q.use && (q.use.ph === 'walk' || q.use.ph === 'home') && q.act === 'use' && q.use.path[q.use.leg]; return !!w && (w[0] - q.x) * dx + (w[1] - q.z) * dz > 0; };
    const block = (d, dx, dz) => R.dolls().find((q) => { if (q === d || q.use && !away(q) && !q.use.floor && !step1(q) || !q.use && q.by > 0) return false; const e = step1(q) ? q.use.door : null, x = (e ? e[0] : q.x) - d.x, z = (e ? e[1] : q.z) - d.z; return Math.hypot(x, z) < (q.r + d.r) * S * (R.live ? 0.8 : 0.86) && x * dx + z * dz > 0; });
    let solT = -1, solL = null; const solid = (T) => T === solT ? solL : (solT = T, solL = R.solid());      // 한 프레임에 한 번만 만든다
    function around(d, u, q, dx, dz, T) {
      const e = step1(q) ? q.use.door : null, to = Math.atan2((e ? e[0] : q.x) - d.x, (e ? e[1] : q.z) - d.z), r = d.r * S, Z = P.roomSize; if (u.near !== q) { let c = Math.atan2(dx, dz) - to; c = Math.atan2(Math.sin(c), Math.cos(c)); u.near = q; u.side = c > -0.3 ? 1 : -1; }
      const back = Math.hypot((e ? e[0] : q.x) - d.x, (e ? e[1] : q.z) - d.z) < (q.r + d.r) * S * 0.74;
      for (let i = back ? -1 : 0; i < 3; i++) {
        if (i === 1) u.side = -u.side; if (i === 2 && !(u.stop > 0.5 && away(q) && R.dolls().indexOf(d) < R.dolls().indexOf(q))) break;      // 좁은 데서 마주치면 한쪽이 물러난다
        const a = i === 0 || i === 1 ? to + u.side * HP : to + Math.PI, x = d.x + Math.sin(a) * 1.5, z = d.z + Math.cos(a) * 1.5; if (Math.abs(x) > Z.RX - 1.6 - r || z > Z.ZF - r * 0.6 || z < Z.Z0 + 1.2 + r * 0.6) continue;
        let ok = true; for (const s of solid(T)) if (x > s[0] - r * 0.8 && x < s[1] + r * 0.8 && z > s[2] - r * 0.8 && z < s[3] + r * 0.8) { ok = false; break; }
        if (ok) for (const w of R.dolls()) if (w !== d && w !== q && (w.use ? away(w) || w.use.floor : !(w.by > 0)) && Math.hypot(w.x - x, w.z - z) < (w.r + d.r) * S * 0.82) { ok = false; break; }
        if (ok) return a;
      }
      return null;
    }
    const taken = (s) => R.dolls().some((d) => { const u = d.use; if (u && u.slot === s) return true; if (LIE[s.act] && u && u.p === s.p && u.i === s.i) return true; if (s.floor) return !!u && !!u.slot && !!u.slot.floor && Math.hypot(u.slot.x - s.x, u.slot.z - s.z) < d.r * S + 3.8; return Math.abs(d.by - s.y) < 0.3 && d.by > 0 && Math.hypot(d.hx - s.x, d.hz - s.z) < d.r * S + 2.6 || u && u.slot && u.slot.p === s.p && u.slot.i === s.i && Math.hypot(u.slot.x - s.x, u.slot.z - s.z) < d.r * S + 2.6; }) || !s.floor && P.deco.pieces.some((o) => o.f.kind === 'small' && Math.abs(o.y - s.y) < 0.3 && Math.hypot(o.x - s.x, o.z - s.z) < o.m.w / 2 + 2);
    function doors(d, s) {
      if (s.floor) return [[s.x, s.z]];
      const p = s.p, k = Math.round(p.a / HP) % 2, w = (k ? p.m.d : p.m.w) / 2, l = (k ? p.m.w : p.m.d) / 2, g = d.r * S * 0.84 + 0.3, x = clamp(s.x, p.x - w, p.x + w), z = clamp(s.z, p.z - l, p.z + l);
      return [[x, p.z + l + g, -6], [p.x - w - g, z, 0], [p.x + w + g, z, 0], [x, p.z - l - g, 8]].map((a) => [a[0], a[1], Math.hypot(a[0] - d.hx, a[1] - d.hz) + a[2] + 2.2 * Math.hypot(a[0] - s.x, a[1] - s.z)]).sort((a, b) => a[2] - b[2]);      // 앉을 자리에서 가까운 쪽으로 오른다: 먼 쪽이면 가구 한가운데를 뚫는다
    }
    const tall = (d) => { const L = skin(d); return (reach(L, 0, 1, 0) + reach(L, 0, -1, 0)) * S; };
    let lastAct = '';
    let auto = true;      // 시험: 저절로 찾아가지 않게
    function visit(now, k) {
      if (!auto) return false; if (!now && R.dolls().some((d) => d.act === 'sneak' || d.act === 'boo' || d.act === 'back')) return false;      // 장난치러 나온 친구가 돌아간 뒤에
      const who = R.dolls().filter((d) => !d.use && !d.big && !(d.by > 0) && d.r < 4.9 && (R.live ? R.live.idle(d) : R.free(d))), open = slots.filter((s) => !taken(s)); if (!who.length || !open.length) return false;
      const d = who[Math.floor(Math.random() * who.length)], L = open.filter((s) => s.act !== lastAct || k > 4), A = L.length ? L : open, ps = [...new Set(A.map((s) => s.p))], p = ps[Math.floor(Math.random() * ps.length)], B = A.filter((s) => s.p === p), s = B[Math.floor(Math.random() * B.length)]; if (d.rest > 0 && k < 6 || s.lid < 90 && tall(d) > s.lid) return false;
      if (send(d, s, now)) { lastAct = s.act; return true; }
      return false;
    }
    function send(d, s, now) {
      let path = null; for (const g of doors(d, s)) if ((path = route(d, g[0], g[1]))) break; if (!path) return false;
      const u = need(d, s.act, s.p, s.x, s.y, s.z, { i: s.i, slot: s, floor: !!s.floor, yaw: s.yaw, src: s.src, path, out: path, leg: 1, ph: 'walk', len: rnd(...LAST[s.act]) }); R.go(d, 'use');
      if (LIE[u.act]) skin(d);
      if (now) { const g = path[path.length - 1]; u.ph = 'use'; u.t = rnd(0, u.len * 0.5); d.x = u.x; d.z = u.z; u.door = g; if (LIE[u.act]) { u.first = true; lay(d, u); u.w = u.up = 1; } }
      return true;
    }

    function trek(d, x, z, more) {
      const at0 = [d.x, d.z], far = Math.hypot(x - d.x, z - d.z); let path = route(d, x, z, at0, true); if (!path) { path = route(d, x, z, at0); let l = 0; for (let i = 1; path && i < path.length; i++) l += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if (!path || l > far * 1.7 + 4) return null; }      // 너무 돌아가야 하면 그만둔다
      const u = d.use && d.use.act === 'live' ? d.use : need(d, 'live', null, x, 0, z, { floor: true, yaw: 0, len: 60 });
      Object.assign(u, { x, y: 0, z, path, out: path, leg: 1, ph: 'walk', t: 0, len: 60, slot: { p: null, act: 'live', x, y: 0, z, floor: true }, met: 0, run: 0, soft: false, stop: 0, round: 0, pal: null, plan: '' }, more); R.go(d, 'use');
      return u;
    }

    const hop = (d, o, p, h) => { o.hop = d.r * h * 4 * p * (1 - p); o.sq = 0.93 + 0.14 * Math.sin(Math.PI * p); };
    const beat = (u, n) => (u.t + u.seed) % n;
    const DO = {
      live(d, u, o, dt, T) { if (R.live) R.live.there(d, u, o, dt, T); },
      sleep(d, u, o, dt, T) { o.sq = 1; if (u.w > 0.5) { u.nap += dt; shut(d, 1); } if (u.w > 0.9 && (u.say -= dt) < 0) { u.say = rnd(1.5, 2.1); const c = u.lie.c, h = u.lie.h; puff('z', c.x + h[0] * d.r * S * 0.7 + 0.8, c.y + d.r * S * 0.9, c.z + h[1] * d.r * S * 0.7 + 0.6, h[0] * 0.5 + 0.3, 2.1, 2.7, 2.3); } },
      doze(d, u, o, dt, T) { const p = beat(u, 5); o.sq = 1 + 0.025 * Math.sin(T * 1.5 + u.seed); o.tx = 0.1 + 0.12 * Math.sin(T * 0.75 + u.seed); o.tz = 0.05 * Math.sin(T * 0.6); shut(d, u.t > 1 ? 1 : 0); if (u.t > 1 && (u.say -= dt) < 0) { u.say = rnd(1.7, 2.4); puff('z', d.cx + d.r * S * 0.6, d.cy + d.r * S * 0.9, d.cz + 0.8, 0.4, 2, 2.6, 2.1); } },
      sit(d, u, o, dt, T) { const p = beat(u, 7); o.tx = -0.09; o.tz = 0.075 * Math.sin(T * 1.5 + u.seed); if (p < 1.32) { hop(d, o, p / 0.44 % 1, 0.32 * (1 - p / 1.6)); shut(d, 2); } else { shut(d, 0); if (p > 4 && p < 5.6) o.arm[u.seed > 4.5 ? 0 : 1] = 'up'; } },
      swing(d, u, o, dt, T) { const m = u.m, s = m && m.k ? Math.cos(m.ph) * m.k / m.U.swing.amp : 0, x = m && m.U.swing.axis === 'x'; if (x) o.tx = -0.22 * s; else o.tz = 0.12 * s; o.arm[0] = o.arm[1] = Math.abs(m ? m.ang : 0) > 0.55 * (m ? m.U.swing.amp : 1) ? 'up' : 'half'; shut(d, m && m.k > m.U.swing.amp * 0.6 && beat(u, 8) < 5 ? 2 : 0); },
      ride(d, u, o, dt, T) { const p = beat(u, 6); o.sq = 1 + 0.03 * Math.sin(T * 4 + u.seed); if (p < 2) { o.arm[0] = o.arm[1] = 'up'; shut(d, 2); } else { o.arm[0] = o.arm[1] = 'grip'; shut(d, 0); } },
      play(d, u, o, dt, T) { o.arm[0] = 'keyL'; o.arm[1] = 'keyR'; o.tx = 0.1; o.tz = 0.09 * Math.sin(T * 3.1); o.sq = 1 + 0.03 * Math.sin(T * 6.2); shut(d, beat(u, 6) < 3 ? 2 : 0); const p = beat(u, 6.4); if (p > 4.9) { o.yaw = 0.3; o.arm[1] = 'up'; shut(d, 2); } tune(d, u, dt); },
      dance(d, u, o, dt, T) { const b = T * 2.2 + u.seed * 0.02, s = Math.sin(b * Math.PI); o.tz = 0.16 * s; o.hop = d.r * 0.1 * Math.abs(s); o.sq = 1 + 0.05 * Math.abs(s); o.yaw += 0.22 * Math.sin(b * Math.PI / 2); const p = beat(u, 5); if (p < 2.5) o.arm[s > 0 ? 0 : 1] = 'up'; shut(d, p < 2.5 ? 2 : 0); if (u.p.m.use.from) tune(d, u, dt); },
      tea(d, u, o, dt, T) { hold(d, 'cup'); const p = beat(u, 4.6), k = p < 0.6 ? ease(p / 0.6) : p < 1.8 ? 1 : p < 2.4 ? 1 - ease((p - 1.8) / 0.6) : 0; set(d, k); o.arm[0] = o.arm[1] = k > 0.4 ? 'sip' : 'cup'; o.tx = -0.12 * k; o.tz = 0.04 * Math.sin(T * 1.4 + u.seed); shut(d, k > 0.5 || p > 2.4 && p < 3.5 ? 2 : 0); if ((u.say -= dt) < 0) { u.say = 0.8; if (k < 0.1) { const a = Math.sin(d.yaw), b = Math.cos(d.yaw), r = d.r * S, x = d.prop.position.x * S + rnd(-0.12, 0.12) * r, z = d.prop.position.z * S; puff('steam', d.cx + b * x + a * z, d.cy + d.prop.position.y * S + r * 0.2, d.cz - a * x + b * z, 0.3, 0.9, 0.95, 1.05); } } },
      cheer(d, u, o, dt, T) { const p = ((T * 1.05 - u.x * 0.085 + u.y * 0.05) % 2.6 + 2.6) % 2.6; if (p < 0.6) { hop(d, o, p / 0.6, 0.75); o.arm[0] = o.arm[1] = 'up'; shut(d, 2); } else { shut(d, 0); o.tz = 0.05 * Math.sin(T * 3 + u.x); } },
      warm(d, u, o, dt, T) { o.arm[0] = o.arm[1] = 'warm'; o.tz = 0.05 * Math.sin(T * 1.3 + u.seed); o.sq = 1 + 0.02 * Math.sin(T * 2); shut(d, beat(u, 7) < 4.5 ? 2 : 0); },
      game(d, u, o, dt, T) { const p = beat(u, 6.5); if (p < 4.4) { o.arm[1] = 'keyR'; o.arm[0] = 'poke'; o.tx = 0.1; o.tz = 0.08 * Math.sin(T * 2.3); shut(d, 0); } else if (p < 5.72) { o.yaw = 0; hop(d, o, (p - 4.4) / 0.44 % 1, 0.7); o.arm[0] = o.arm[1] = 'up'; shut(d, 2); } else shut(d, 0); },
      look(d, u, o, dt, T) { const p = beat(u, 6); if (p < 4) { o.tx = 0.06; o.arm[0] = o.arm[1] = 'warm'; o.yaw += 0.12 * Math.sin(T * 0.9); shut(d, 0); } else { o.yaw = 0.2; o.arm[1] = 'up'; shut(d, 2); } },
      splash(d, u, o, dt, T) { const p = beat(u, 3.4); if (p < 1.2) { o.arm[0] = o.arm[1] = 'flap'; o.hop = d.r * 0.12 * Math.abs(Math.sin(T * 9)); shut(d, 2); if ((u.say -= dt) < 0) {
        u.say = 0.16; const r = d.r * S, L = [-1, 1].filter((k) => !R.dolls().some((q) => q !== d && q.cx !== undefined && (q.cx - d.cx) * k > 0 && Math.abs(q.cx - d.cx) < r * 3.4 && Math.abs(q.cz - d.cz) < r * 2.6)), k = L[Math.floor(Math.random() * L.length)];
        if (k) puff(u.p.m.use.drip || 'drop', d.cx + k * rnd(1.2, 1.5) * r, d.cy - 0.3 * r, d.cz - 0.3 * r, k * rnd(1, 3.2), rnd(5, 8), 0.9, 1.1);      // 화면의 옆으로만, 옆에 친구가 없는 쪽으로 튄다. 얼굴 앞을 지나면 눈물처럼 보인다
      } } else { shut(d, 0); o.tz = 0.07 * Math.sin(T * 2); } },
      read(d, u, o, dt, T) { hold(d, 'book'); set(d, 0); o.arm[0] = o.arm[1] = 'cup'; o.tx = 0.12; o.tz = 0.03 * Math.sin(T * 1.2 + u.seed); const p = beat(u, 8); shut(d, p < 1.4 ? 2 : 0); },
    };
    const beats = new WeakMap();      // 여럿이 함께 쳐도 음표는 가구마다 한 줄기
    function tune(d, u, dt) { if ((u.say -= dt) > 0) return; u.say = rnd(0.55, 0.95); const p = u.src || u.p, now = performance.now(); if (now - (beats.get(p) || 0) < 480) return; beats.set(p, now); const up = R.dolls().some((q) => q.use && q.use.p === p && !q.use.floor && q.use.ph === 'use'), f = p.m.use.from, a = f ? at(p, f[0], f[2]) : [d.cx, d.cz]; puff('note', a[0] + (up ? (Math.random() < 0.5 ? -1 : 1) * rnd(5, 6.5) : rnd(-2.4, 2.4)), f ? p.y + f[1] + (up ? 2 : 0) : d.cy + d.r * S * 1.2, a[1] + 0.6, rnd(-0.8, 0.8), rnd(2.2, 3), 1.9, 2.4); }

    const TALE = { up: 0.55, down: 0.5 }, wind = () => R.live ? 0.17 : 0;      // wind: 뛰어오르기 전에 웅크리는 시간
    function play(d, o, dt, T) {
      const u = d.use; u.t += dt; d.act = 'use';
      if (u.ph === 'walk' || u.ph === 'home') {
        const L = u.path, back = u.ph === 'home', to = L[u.leg], dx = to[0] - d.x, dz = to[1] - d.z, l = Math.hypot(dx, dz); let sp = (d.t.trait === 'active' ? 8.5 : d.t.trait === 'calm' ? 5.5 : 7) * dt;
        shut(d, 0); if (l > 0.05) o.yaw = Math.atan2(dx, dz);
        const by = block(d, dx, dz), g = L[L.length - 1];
        if (R.live && (by || u.bent)) {      // 바로 다른 길을 찾고, 없으면 옆으로 비켜 간다. 갈 데가 없으면 기다린다
          if (!by) { u.bent = false; const p = route(d, g[0], g[1], [d.x, d.z]); if (p) { u.path = p; u.leg = 1; return; } }
          else {
            u.stop = (u.stop || 0) + dt; if (u.stop > (u.again || 0)) { u.again = u.stop + 1.3; const p = route(d, g[0], g[1], [d.x, d.z]); if (p) { u.path = p; u.leg = 1; return; } }
            if (u.ph === 'walk' && u.stop > 3.5) { leave(d, u); return; }      // 길이 막히면 그만두고 돌아선다
            const a = around(d, u, by, dx, dz, T);
            if (a !== null) { u.bent = true; sp = R.live.gait(d, o, dt, a, sp / Math.max(dt, 1e-4), !!u.run); d.x += Math.sin(a) * sp; d.z += Math.cos(a) * sp; }
            if (u.stop > 1.2 && by.use && by.use.act === 'live' && by.lv && !by.lv.sc) by.use.len = 0;      // 놀러 나온 친구는 길을 내준다
            if (a !== null || u.stop < 5) return;
          }
        } else if (R.live) { if (u.stop) { u.stop = Math.max(0, u.stop - dt * 2); if (!u.stop) u.again = 0; } }
        else if (by) {
          u.stop = (u.stop || 0) + dt;
          if (u.stop > 0.6 && !u.round) { u.round = 1; const p = route(d, g[0], g[1], [d.x, d.z]); if (p) { u.path = p; u.leg = 1; return; } }
          if (u.stop < (deep(d) && !along(by, dx, dz) ? 0.2 : 3)) return;      // 이미 겹쳤으면 서 있지 않고 지나간다. 같은 쪽으로 가는 인형은 먼저 보낸다
        } else if (u.stop) { u.stop = Math.max(0, u.stop - dt); if (!u.stop) u.round = 0; }
        if (R.live && l > 0.05) {      // 걸음은 종류마다 다르다. 놀래 주러 갈 때는 가다 서다 살금살금
          const near1 = u.soft && u.leg === L.length - 1 && l < 13; if (near1 && u.t % 1.5 > 1) { o.sq = 0.93; o.gz = 0; o.hx = 0.45 * Math.sin(u.t * 9); return; }
          sp = R.live.gait(d, o, dt, Math.atan2(dx, dz), sp / Math.max(dt, 1e-4) * (near1 ? 0.6 : 1), !!u.run); if (near1) o.sq -= 0.05;
        } else { o.hop = d.r * 0.2 * Math.abs(Math.sin(d.at * 9)); o.tz = 0.07 * Math.sin(d.at * 9); }
        if (l > Math.max(sp, 0.05)) { d.x += dx / l * sp; d.z += dz / l * sp; return; }
        d.x = to[0]; d.z = to[1];
        if (++u.leg < L.length) return;
        if (back) { free(d); d.x = d.hx; d.z = d.hz; d.rest = 12; R.go(d, 'wait'); d.next = rnd(1, 3); return; }
        u.door = to; u.t = 0; u.ph = u.floor ? 'use' : 'wait'; if (u.floor) { d.x = u.x; d.z = u.z; }
        return;
      }
      if (u.ph === 'wait') {      // 도는 가구는 제 자리가 앞에 올 때 올라탄다
        o.yaw = Math.atan2(u.x - d.x, u.z - d.z) * 0.45;
        if (!near(u)) { const s = slots.find((q) => q.p === u.p && !q.floor && near({ m: u.m, door: u.door, x: q.x, y: q.y, z: q.z, i: q.i }) && !taken(q)); if (s) Object.assign(u, { slot: s, x: s.x, y: s.y, z: s.z, i: s.i }); }      // 먼저 오는 빈자리에 탄다
        if (near(u)) { u.ph = 'up'; u.t = 0; if (LIE[u.act]) { u.first = true; lay(d, u); } } else if (u.t > 24) leave(d, u); return;
      }
      if (u.ph === 'up') { const w = u.t < wind(); o.arm[0] = o.arm[1] = w ? 'half' : 'up'; if (R.live) o.sq = w ? 0.9 : 1.06; o.yaw = Math.atan2(u.x - u.door[0], u.z - u.door[1]) * 0.5; if (u.t >= TALE.up + wind()) { u.ph = 'use'; u.t = 0; d.x = u.x; d.z = u.z; } return; }
      if (u.ph === 'down') { shut(d, 0); o.arm[0] = o.arm[1] = 'half'; if (R.live) o.sq = u.t < wind() ? 0.91 : 1.05; if (u.t >= TALE.down + wind()) { d.x = u.door[0]; d.z = u.door[1]; home(d, u); } return; }
      o.yaw = u.yaw !== null && u.yaw !== undefined ? u.yaw : u.act === 'ride' ? u.m && u.m.U.spin ? tangent(u) : (u.p.m.use.face || 0) + u.p.a : u.slot ? u.p.a : d.hy;
      if (u.wake > 0) { u.wake -= dt; return; }
      DO[u.act](d, u, o, dt, T); if (STIFF[d.t.id]) o.arm[0] = o.arm[1] = 'rest';
      if (u.slot && u.t > u.len && near(u) && (u.t > u.len + 6 || !crowd(d, u.door)) && !(u.w > 0.05 && (u.off = true))) leave(d, u);      // 내려설 자리에 누가 있으면 조금 더 있는다
    }
    function leave(d, u) { hold(d, ''); shut(d, 0); drop(u); if (u.floor || u.ph === 'wait') home(d, u); else { u.ph = 'down'; u.t = 0; } }
    function home(d, u) { const s = [d.x, d.z]; u.path = route(d, d.hx, d.hz, s) || [s, ...u.out.slice(0, -1).reverse()]; u.leg = 1; u.ph = 'home'; u.t = 0; u.stop = u.round = u.again = 0; }
    const near = (u) => { if (!u.m || !u.m.U.spin || !u.door) return true; const a = carry(u.m, v3.set(u.x, u.y, u.z), u.i, v3); return Math.hypot(a.x - u.door[0], a.z - u.door[1]) < Math.hypot(u.x - u.door[0], u.z - u.door[1]) + 1.4; };
    const tangent = (u) => Math.atan2(u.x - u.m.c.x, u.z - u.m.c.z) + HP - 0.75;      // 도는 쪽을 보되 얼굴이 조금 바깥을 향한다

    const seatQ = new THREE.Quaternion(), foot = new V(), mid = new V();
    function place(d, o, dt) {
      const u = d.use; foot.set(d.x, d.by, d.z); d.lying = 0; if (u && d.act === 'touch') { shut(d, 0); hold(d, ''); if (u.ph === 'up' || u.ph === 'down') u.t += dt; }      // 만지면 눈을 뜨고 본다. 오르내리던 중이면 마저 움직인다
      if (!u) { d.cx = d.x; d.cy = d.by + (d.r * d.sq + d.hop) * S; d.cz = d.z; d.fy = d.by; return; }
      seatQ.identity(); const on = u.ph === 'use' || u.ph === 'up' || u.ph === 'down';
      if (on && !u.floor) {
        foot.set(u.x, u.y, u.z); if (u.m) { carry(u.m, foot, u.i, foot); seatQ.copy(u.m.q); if (u.m.U.spin) { u.face = (u.face || 0) + ((d.act === 'touch' ? 1 : 0) - (u.face || 0)) * (1 - Math.exp(-dt * 8)); seatQ.slerp(q1.identity(), u.face); } }      // 도는 가구에서 만지면 사람 쪽을 본다
        if (u.ph !== 'use') { const k = u.ph === 'up' ? clamp((u.t - wind()) / TALE.up, 0, 1) : 1 - clamp((u.t - wind()) / TALE.down, 0, 1), e = ease(k); foot.set(u.door[0] + (foot.x - u.door[0]) * e, foot.y * Math.pow(e, 0.7) + Math.sin(Math.PI * k) * d.r * S * 0.9, u.door[1] + (foot.z - u.door[1]) * e); q1.identity(); seatQ.slerp(q1, 1 - e); }
      }
      const spin = d.root.rotation.y; d.root.position.copy(foot); d.root.quaternion.copy(seatQ).multiply(q1.setFromAxisAngle(Y, spin));
      mid.set(0, d.mesh.position.y * S, 0).applyQuaternion(seatQ).add(foot);
      if (u.lie) {
        const lie = LIE[u.act] && (u.ph === 'use' || u.ph === 'up' && u.t > TALE.up * 0.6 + wind()) && d.act !== 'touch' && !(u.wake > 0) && !u.off; u.w += ((lie ? 1 : 0) - u.w) * (1 - Math.exp(-dt * 7)); if (!lie && u.w < 0.02) u.w = 0;
        const w = ease(clamp(u.w * 1.02, 0, 1)), M = d.mesh, L = u.lie;
        if (w > 0) { q2.copy(d.root.quaternion).multiply(M.quaternion).slerp(L.q, w); mid.lerp(L.c, w); mid.y += Math.sin(Math.PI * w) * d.r * S * 0.3; d.root.quaternion.identity(); d.root.position.copy(mid); M.position.set(0, 0, 0); M.quaternion.copy(q2); }
        if (u.quilt) {      // 이불은 발치에서 가슴까지 끌어올린다
          const Q = u.quilt, D = Q.userData; u.up = clamp(u.up + (w > 0.9 ? dt / 0.5 : -dt / 0.22), 0, 1);
          const n = Math.round(D.rows * ease(u.up)); Q.visible = n > 0; Q.geometry.setDrawRange((D.rows - n) * D.row, n * D.row); Q.scale.y = 1.022 + 0.022 * Math.sin(u.nap * 1.7); arms(d, u.up < 0.7);
        }
        if (w < 0.4) shut(d, 0); d.lying = w;
      }
      d.cx = mid.x; d.cy = mid.y; d.cz = mid.z; d.fy = foot.y;
    }

    let tries = 0;
    function step(dt, T) {
      if (quiet) return;
      for (const d of R.dolls()) if (d.rest > 0) d.rest -= dt;
      for (const m of movers) move(m, dt);
      drift(dt); cool();
      if ((wait -= dt) > 0) return;
      const n = R.dolls().length, out = R.dolls().filter((d) => d.use && d.use.slot).length; const go = out < Math.min(2 + Math.floor(n / 6), 6) && !visit(false, tries) && ++tries < 8; if (!go) tries = 0; wait = go ? 0.05 : rnd(2.2, 4.5);
    }
    return P.roomUseNow = { begin, clear, step, play, place, shut, send, taken, skin, puff, trek, set auto(v) { auto = v; }, get slots() { return slots; }, get movers() { return movers; } };
  };
})();

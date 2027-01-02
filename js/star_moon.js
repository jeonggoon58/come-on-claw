'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initDolls !== 'function' || !P.STAR) return;
  const baseDolls = P.initDolls;
  P.initDolls = function (G) {
    const r = baseDolls(G);
    if (r === false) return r;
    const { THREE } = G, base = G.dollMesh, TAU = Math.PI * 2;
    let kit = null;
    const edge = (th) => 0.84 + 0.33 * Math.pow(0.5 + 0.5 * Math.cos(5 * (th - Math.PI / 2)), 1.35);
    const surf = (th, ph, out) => {
      const q = Math.pow(Math.max(Math.sin(ph), 0), 0.86), f = edge(th);
      return out.set(Math.cos(th) * f * q, Math.sin(th) * f * q, 0.76 * Math.cos(ph) * (1 - 0.1 * q));
    };
    function make() {
      const N = 90, M = 36, pos = [], uv = [], idx = [], v = new THREE.Vector3();
      for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) {
        surf(j / N * TAU, i / M * Math.PI, v); pos.push(v.x, v.y, v.z); uv.push(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
        if (i < M && j < N) { const a = i * (N + 1) + j, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      }
      const body = new THREE.BufferGeometry();
      body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      body.setIndex(idx); body.computeVertexNormals();
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d'), gr = g.createRadialGradient(128, 112, 8, 128, 128, 150);
      gr.addColorStop(0, '#fff3a0'); gr.addColorStop(0.45, '#ffd42e'); gr.addColorStop(1, '#ff9d0a');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,235,.5)' : 'rgba(214,120,0,.22)'; const q = 0.6 + Math.random() * 1.1; g.fillRect(Math.random() * 256, Math.random() * 256, q, q); }
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
      const cloth = new THREE.MeshStandardMaterial({ map, roughness: 0.36, metalness: 0.12, emissive: 0xffa800, emissiveIntensity: 0.4 });
      const ink = new THREE.MeshStandardMaterial({ color: 0x2b1633, roughness: 0.2 }), white = new THREE.MeshBasicMaterial({ color: 0xffffff }), blush = new THREE.MeshBasicMaterial({ color: 0xff7f9c, transparent: true, opacity: 0.55, depthWrite: false });
      const seam = new THREE.MeshStandardMaterial({ color: 0xfff3d2, roughness: 0.5, emissive: 0xffc860, emissiveIntensity: 0.35 });
      class Rim extends THREE.Curve { getPoint(t, o) { return surf(t * TAU, Math.PI / 2, o || new THREE.Vector3()).multiplyScalar(1.002); } }
      kit = { body, cloth, ink, white, blush, seam, rim: new THREE.TubeGeometry(new Rim(), 150, 0.034, 6, true), ball: new THREE.SphereGeometry(1, 20, 14), smile: new THREE.TorusGeometry(0.1, 0.024, 8, 18, Math.PI), disc: new THREE.CircleGeometry(0.11, 20) };
      const w = new THREE.Shape();
      w.moveTo(0, -0.16); w.bezierCurveTo(0.2, -0.36, 0.42, -0.34, 0.5, -0.2); w.bezierCurveTo(0.66, -0.24, 0.8, -0.12, 0.76, 0.02); w.bezierCurveTo(0.98, 0.04, 1.08, 0.3, 0.98, 0.56); w.bezierCurveTo(0.7, 0.62, 0.24, 0.5, 0, 0.18); w.closePath();
      kit.wing = new THREE.ExtrudeGeometry(w, { depth: 0.05, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 8 });
      kit.feather = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, emissive: 0xffdcec, emissiveIntensity: 0.55 });
      kit.halo = new THREE.TorusGeometry(0.36, 0.05, 10, 36);
      kit.gold = new THREE.MeshStandardMaterial({ color: 0xffe27a, roughness: 0.25, metalness: 0.3, emissive: 0xffc93c, emissiveIntensity: 0.75 });
      const pic = (n, draw) => { const q = document.createElement('canvas'); q.width = q.height = n; draw(q.getContext('2d'), n); const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace; return t; };
      const star5 = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? r * 0.52 : r; x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } x.closePath(); };
      kit.aura = new THREE.SpriteMaterial({ depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, map: pic(256, (x) => {
        x.translate(128, 128);
        for (let i = 0; i < 12; i++) { x.rotate(TAU / 12); const r = x.createLinearGradient(0, 0, 0, i % 2 ? 122 : 92); r.addColorStop(0, 'rgba(255,214,110,.55)'); r.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(0, 0); x.lineTo(-15, 124); x.lineTo(15, 124); x.fill(); }
        const h = x.createRadialGradient(0, 0, 20, 0, 0, 118); h.addColorStop(0, 'rgba(255,226,140,.8)'); h.addColorStop(0.55, 'rgba(255,180,90,.3)'); h.addColorStop(1, 'rgba(255,160,90,0)'); x.fillStyle = h; x.fillRect(-128, -128, 256, 256);
      }) });
      kit.tag = new THREE.SpriteMaterial({ depthTest: false, depthWrite: false, transparent: true, map: pic(256, (x) => {
        const bub = (g, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(128, 34 - g); x.arcTo(206 + g, 34 - g, 206 + g, 172 + g, 62 + g); x.arcTo(206 + g, 172 + g, 50 - g, 172 + g, 62 + g); x.lineTo(150 + g, 172 + g); x.lineTo(128, 206 + g * 1.5); x.lineTo(106 - g, 172 + g); x.arcTo(50 - g, 172 + g, 50 - g, 34 - g, 62 + g); x.arcTo(50 - g, 34 - g, 206 + g, 34 - g, 62 + g); x.closePath(); x.fill(); };
        bub(8, '#ee2f7d'); bub(0, '#fff8ea');
        x.lineJoin = 'round'; star5(x, 128, 108, 52); x.lineWidth = 13; x.strokeStyle = '#e58a00'; x.stroke(); x.fillStyle = '#ffd02e'; x.fill();
      }) });
      kit.spark = new THREE.SpriteMaterial({ depthWrite: false, transparent: true, map: pic(64, (x) => { x.translate(32, 32); x.fillStyle = '#fffbe0'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? 6 : 30; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.fill(); }) });
    }
    const _a = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3();
    function fade(tag) {
      let k = 0;
      if (G.camera && G.targets) {
        _x.setFromMatrixColumn(G.camera.matrixWorld, 0); _y.setFromMatrixColumn(G.camera.matrixWorld, 1);
        for (const d of G.targets) {
          if (!d || G.dolls.indexOf(d) < 0) continue;
          _a.set(tag.parent.matrixWorld.elements[12] + tag.position.x - d.x, tag.parent.matrixWorld.elements[13] + tag.position.y - d.y, tag.parent.matrixWorld.elements[14] + tag.position.z - d.z);
          const w = d.r + tag.scale.x * 0.33, h = d.r + tag.scale.y * 0.4, u = Math.max(Math.abs(_a.dot(_x)) / w, Math.abs(_a.dot(_y)) / h);
          k = Math.max(k, Math.min(1, Math.max(0, (1 - u) / 0.25)));
        }
      }
      tag.material.opacity = 1 - 0.6 * k; tag.scale.multiplyScalar(1 - 0.35 * k);
    }
    function starMesh(t) {
      if (!kit) make();
      const k = kit, g = new THREE.Group(), R = t.r;
      const add = (geo, mat, x, y, z, s) => { const m = new THREE.Mesh(geo, mat); m.position.set(x * R, y * R, z * R); if (s) m.scale.set(s[0] * R, s[1] * R, s[2] * R); else m.scale.setScalar(R); g.add(m); return m; };
      const up = new THREE.Group(), at = new THREE.Vector3(), wings = [], pulse = new THREE.Group(), seed = Math.random() * 9; pulse.userData.beat = true;
      const aura = new THREE.Sprite(k.aura), tag = new THREE.Sprite(k.tag), sparks = [0, 1, 2, 3].map(() => new THREE.Sprite(k.spark));
      tag.renderOrder = 20; up.add(aura, tag, ...sparks); g.add(up);
      up.updateMatrixWorld = function () {
        const T = performance.now() / 1000 + seed, b = T % 1.15 / 1.15;
        const beat = Math.exp(-Math.pow((b - 0.12) / 0.07, 2)) + 0.65 * Math.exp(-Math.pow((b - 0.36) / 0.08, 2));      // 두근, 두근
        pulse.scale.setScalar(1 + 0.06 * beat);
        aura.scale.setScalar(R * (4.3 + 0.9 * beat)); k.aura.rotation = T * 0.25;
        tag.visible = at.y > 0; tag.position.y = R * 2.35 + Math.sin(T * 3) * 0.3; tag.scale.setScalar(R * 1.55);
        sparks.forEach((p, i) => { const a = T * 1.1 + i * 1.57, q = 0.5 + 0.5 * Math.sin(T * 4 + i * 2); p.position.set(Math.cos(a) * R * 1.55, Math.sin(a * 1.7 + i) * R * 0.95, Math.sin(a) * R * 1.55); p.scale.setScalar(R * (0.16 + 0.3 * q)); });
        for (const w of wings) { w.n = 0.5 + 0.22 * Math.sin(T * 5); w.o.rotation.y = w.k * (w.f === undefined ? w.n : w.f); }      // f: 집게 날에 닿아 접힌 각도(claw_fit.js)
        at.setFromMatrixPosition(g.matrixWorld); this.matrixWorld.makeTranslation(at.x, at.y, at.z);
        if (G.guideLift) tag.position.y += G.guideLift(tag, at.x, at.y + R * 2.35, at.z, R * .52, R * .6);
        fade(tag);
        for (const c of this.children) c.updateMatrixWorld(true);
      };
      const body = add(k.body, k.cloth, 0, 0, 0); body.castShadow = body.receiveShadow = true;
      body.add(new THREE.Mesh(k.rim, k.seam));
      for (const e of [-1, 1]) {                                       // 천사 날개와 고리
        const o = new THREE.Group(); o.position.set(e * R * 0.62, R * 0.16, -R * 0.2); g.add(o); wings.push({ o, k: e });
        const w = new THREE.Mesh(k.wing, k.feather); w.scale.set(e * R, R, R); w.castShadow = true; w.userData.loose = true; o.add(w);      // 퍼덕이는 날개는 겉으로 치지 않는다(claw_fit.js)
      }
      const ring = add(k.halo, k.gold, 0, 1.36, 0); ring.rotation.x = Math.PI / 2 - 0.35;
      for (const s of [-1, 1]) {                                       // 앞뒤 어느 쪽이 보여도 얼굴이 있다
        const face = new THREE.Group(); face.rotation.y = s < 0 ? Math.PI : 0; g.add(face);
        const put = (geo, mat, x, y, z, sc) => { const m = add(geo, mat, x, y, z, sc); g.remove(m); face.add(m); return m; };
        for (const e of [-1, 1]) {
          put(k.ball, k.ink, e * 0.25, 0.1, 0.725, [0.085, 0.115, 0.05]);
          put(k.ball, k.white, e * 0.25 - 0.028, 0.145, 0.77, [0.03, 0.034, 0.014]);
          const b = put(k.disc, k.blush, e * 0.43, -0.07, 0.69); b.rotation.y = e * 0.5; b.rotation.x = 0.1;
        }
        put(k.smile, k.ink, 0, -0.03, 0.745).rotation.z = Math.PI;
      }
      for (const c of g.children.slice()) if (c !== up) pulse.add(c);
      g.add(pulse); g.wings = wings;
      return g;
    }
    G.dollMesh = (t, once, st) => t.star ? starMesh(t) : base ? base(t, once, st) : null;
    return r;
  };
})();

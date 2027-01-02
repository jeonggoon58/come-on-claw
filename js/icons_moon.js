'use strict';
(function () {
  const P = window.PC;
  if (!P || typeof P.initUI !== 'function') return;

  function warn(e) {
    const el = document.getElementById('err');
    if (el) { el.textContent = P.T('인형 그림 오류: {msg}', { msg: (e && e.message) || e }); el.hidden = false; }
  }
  const baseInit = P.initUI;
  P.initUI = function (G) {
    try { G.dollIcon = G.moonOff && G.moonOff.icons ? null : makeIcons(G); } catch (e) { G.dollIcon = null; warn(e); }
    return baseInit(G);
  };

  function sheet(size, draw) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    draw(c.getContext('2d'));
    return c;
  }
  function dataURL(c) {
    let u = '';
    try { u = c.toDataURL('image/webp', 0.92); } catch (e) { u = ''; }
    return u.indexOf('data:image/') === 0 ? u : c.toDataURL('image/png');
  }

  const VER = 'd24', stuck = {};
  let gone = false; addEventListener('pagehide', (e) => { if (e.soft) gone = true; });
  const add = (css) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }, paste = (id, css) => { if (!gone && !stuck[id]) { stuck[id] = 1; add(css); } };
  const BLANK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cg fill='%239a86c4' opacity='.26'%3E%3Ccircle cx='28' cy='30' r='14'/%3E%3Ccircle cx='72' cy='30' r='14'/%3E%3Cellipse cx='50' cy='55' rx='34' ry='32'/%3E%3C/g%3E%3C/svg%3E\")";
  const blank = () => paste('', '.pic{display:block;width:1.3em;height:1.3em;margin:0 auto;background:' + BLANK + ' center/contain no-repeat}');
  let base = null, store = null;
  const openStore = () => store = store || new Promise((done) => {
    try {
      const rq = indexedDB.open('pocketCrane.pics', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('css');
      rq.onerror = rq.onblocked = () => done();
      rq.onsuccess = () => {
        const db = rq.result, tr = db.transaction('css', 'readwrite'), b = tr.objectStore('css'), v = b.get('ver');
        v.onsuccess = () => { if (v.result !== VER) { b.clear(); b.put(VER, 'ver'); } };
        tr.oncomplete = () => { base = db; done(); }; tr.onerror = tr.onabort = () => done();
      };
      setTimeout(done, 1500);
    } catch (e) { done(); }
  });
  const read = (id) => new Promise((done) => { try { const r = base.transaction('css').objectStore('css').get(id); r.onsuccess = () => done(r.result); r.onerror = () => done(null); } catch (e) { done(null); } });
  const write = (id, css) => { try { base.transaction('css', 'readwrite').objectStore('css').put(css, id); } catch (e) { /* 다음에 또 찍는다 */ } };
  const peeked = {};
  P.picPeek = (t, odd) => {
    const id = t.id + (odd && P.ODD && P.ODD[t.id] ? '-x' : ''); blank();
    if (!peeked[id]) { peeked[id] = 1; openStore().then(() => base ? read(id) : null).then((css) => { if (css) paste(id, css); }); }
    return '<span class="pic pic-' + id + '"></span>';
  };

  function makeIcons(G) {
    const { THREE } = G, mesh3 = G.dollBake || G.dollMesh, MORE = P.MORE || {};
    if (!THREE || typeof G.dollMesh !== 'function') return null;   // 새 모양이 없으면 이모지 그대로
    const S = 448, SIL = 224, FACE = 132, TAU = Math.PI * 2;
    const FACE_AT = { donut: [-0.28, 1.05], cupcake: [-0.2, 1.08], pudding: [-0.1, 1.08], bunny: [0.62, 1.3], conch: [0.1, 1.08] };      // [몸통 한가운데에서 위로, 반지름] (몸통 반지름의 몇 배)
    const BADGE = { chick: '#9FDCF0', bunny: '#A9E6D6', cat: '#FFC2D3', bear: '#FFD98A', frog: '#D3BFF5' };   // 얼굴 배지 바탕(인형 색과 겹치지 않게)
    const TURN = 0.3, TILT = 0.1;          // 얼굴을 옆으로 돌린 정도, 위에서 내려다보는 정도 (rad)
    const SIL_COLOR = '#9a8fbb';           // 실루엣 색 (어두운 인형 칸과 밝은 도감 카드 양쪽에서 보이는 연보라)
    let pr = null, ps = null, cam = null, box = null;
    function open3() {
      if (pr) return;
      pr = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      pr.setPixelRatio(1);
      pr.setSize(S, S, false);
      pr.setClearColor(0x000000, 0);

      ps = new THREE.Scene();
      ps.add(new THREE.HemisphereLight(0xfff8ee, 0x9a8ac8, 1.45));
      const key = new THREE.DirectionalLight(0xffffff, 1.1);
      key.position.set(16, 34, 40);
      const fill = new THREE.DirectionalLight(0xffe4a6, 0.5);
      fill.position.set(-30, 6, 40);
      ps.add(key, fill);
      cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
      box = new THREE.Box3();
    }
    function close3() {      // 그림 전용 3D 화면은 다 찍었으면 버린다(폰은 3D 화면 개수에 제한이 있다)
      if (!pr) return;
      try { pr.dispose(); pr.forceContextLoss(); } catch (e) { /* 정리 실패는 무시한다 */ }
      pr = null;
    }
    function shoot(t, odd, id) {
        open3();
        const mesh = mesh3(t, true, odd);
        if (!mesh) throw new Error(P.T('{name} 모양이 없음', { name: t.name }));
        mesh.rotation.set(TILT, TURN, 0);
        ps.add(mesh);
        try { box.setFromObject(mesh, true); } catch (e) { box.makeEmpty(); }
        if (box.isEmpty()) {
          box.min.set(-1.3 * t.r, -1.1 * t.r, -1.3 * t.r);
          box.max.set(1.3 * t.r, 2 * t.r, 1.3 * t.r);
        }
        const cx = (box.min.x + box.max.x) / 2, cy = (box.min.y + box.max.y) / 2;
        const half = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 2 * 1.12;
        if (!(half > 0) || !isFinite(half) || !isFinite(cx) || !isFinite(cy)) throw new Error(P.T('{name} 크기를 재지 못함', { name: t.name }));
        cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half;
        cam.position.set(cx, cy, 60);
        cam.updateProjectionMatrix();
        if (P.softRest) P.softRest(); pr.render(ps, cam);
        ps.remove(mesh);

        const cut = sheet(S, (g) => g.drawImage(pr.domElement, 0, 0, S, S));
        const px = cut.getContext('2d').getImageData(0, 0, S, S).data;
        let hit = 0;
        for (let y = 8; y < S && hit < 20; y += 16) for (let x = 8; x < S; x += 16) if (px[(y * S + x) * 4 + 3] >= 128) hit++;
        if (hit < 20) throw new Error(P.T('{name} 그림이 비어 있음', { name: t.name }));

        const k = (S / 2) / half;                           // 길이 → 픽셀
        const footY = S / 2 + (cy - box.min.y) * k;         // 인형 바닥
        const bodyX = S / 2 - cx * k, bodyR = t.r * k;      // 몸통 한가운데와 반지름
        const pic = sheet(S, (g) => {
          const rx = bodyR * 0.8;
          g.save();
          g.translate(bodyX, footY - rx * 0.05);
          g.scale(1, 0.16);
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
          gr.addColorStop(0, 'rgba(74,58,106,0.36)');
          gr.addColorStop(1, 'rgba(74,58,106,0)');
          g.fillStyle = gr;
          g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill();
          g.restore();
          g.drawImage(cut, 0, 0);
        });
        const face = sheet(FACE, (g) => {
          const c = FACE / 2, bodyY = S / 2 + cy * k;       // 몸통 한가운데(인형 원점)의 그림 속 높이
          const at = FACE_AT[t.id] || [0.42, 1.08], half2 = bodyR * at[1], top = bodyY - bodyR * at[0] - half2;      // 얼굴이 몸 위쪽에 없는 인형은 자리를 따로 적는다
          g.imageSmoothingQuality = 'high';
          g.beginPath(); g.arc(c, c, c - 1, 0, TAU); g.clip();
          const gr = g.createLinearGradient(0, 0, 0, FACE);
          gr.addColorStop(0, '#FFF8EA'); gr.addColorStop(1, BADGE[t.id] || (MORE[t.id] && MORE[t.id].type.badge) || '#CFC5EE');
          g.fillStyle = gr; g.fillRect(0, 0, FACE, FACE);
          const z = FACE / (half2 * 2);                     // 그림 밖으로 나가는 부분이 있어도 되게 통째로 옮겨 그린다
          g.drawImage(cut, -(bodyX - half2) * z, -top * z, S * z, S * z);
        });
        const sil = sheet(SIL, (g) => {
          g.drawImage(cut, 0, 0, SIL, SIL);
          g.globalCompositeOperation = 'source-in';
          g.fillStyle = SIL_COLOR;
          g.fillRect(0, 0, SIL, SIL);
        });
        if (mesh3.free) mesh3.free(t, odd);
        return (
          '.pic-' + id + '{background-image:url("' + dataURL(pic) + '")}' +
          '.om-ico .pic-' + id + '{background-image:url("' + dataURL(face) + '")}' +
          '.none .pic-' + id + '{background-image:url("' + dataURL(sil) + '")}');
    }

    G.dollShot = (t, odd, N) => {
      open3(); const mesh = mesh3(t, true, odd);
      mesh.rotation.set(TILT * 0.8, TURN * 0.7, 0); ps.add(mesh); box.setFromObject(mesh, true);
      const cx = (box.min.x + box.max.x) / 2, cy = (box.min.y + box.max.y) / 2, half = Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 2 * 1.06;
      cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half; cam.position.set(cx, cy, 60); cam.updateProjectionMatrix();
      pr.setSize(N, N, false); if (P.softRest) P.softRest(); pr.render(ps, cam);
      const c = sheet(N, (g) => g.drawImage(pr.domElement, 0, 0, N, N));
      pr.setSize(S, S, false); ps.remove(mesh); if (mesh3.free) mesh3.free(t, odd); if (!going) close3();
      return c;
    };

    blank();
    document.body.classList.add('pics');


    const asked = {}, need = [], nap = (ms) => new Promise((r) => setTimeout(r, ms));
    const seen = (w) => { for (const e of document.querySelectorAll('.pic-' + w.id)) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > -80 && r.top < innerHeight + 80 && r.right > -40 && r.left < innerWidth + 40) return true; } return false; };
    function pick() {
      let w = need.find((q) => q.now > 2); if (w) return w;
      if (G.state && G.state.phase !== 'idle') return null;
      if (G.picWait && G.picWait()) return null;      // 로비의 기계 줄이 움직이는 동안
      if ((w = need.find((q) => q.now === 2 && seen(q)) || need.find((q) => q.now === 2))) return w;
      if (G.picHold && G.picHold()) return null;
      return need.find((q) => q.now) || need.find(seen);
    }
    let going = false;
    async function run() {
      if (going) return;
      going = true;
      await openStore();
      let rest = 0;
      while (need.length && !gone) {
        const old = base && need.find((q) => !q.read);
        if (old) {
          old.read = true;
          const css = await read(old.id);
          if (css) { need.splice(need.indexOf(old), 1); paste(old.id, css); }
          continue;
        }
        const w = pick();
        if (!w) { if (++rest === 20) close3(); await nap(250); continue; }
        rest = 0;
        need.splice(need.indexOf(w), 1);
        if (w.now < 3) await nap(24);
        let css;
        try { css = shoot(w.t, w.odd, w.id); if (base) write(w.id, css); } catch (e) { css = '.pic-' + w.id + '{background-image:none}.pic-' + w.id + '::before{content:"' + w.t.icon + '"}'; warn(e); }
        paste(w.id, css);
      }
      if (!gone) close3(); going = false;
    }
    return (t, st, odd, now) => {      // odd = 색이 다른 인형. st 는 늘 1(부르는 모양만 남겼다). now 는 위의 급한 정도(true = 2)
      if (!t || t.star) return '';
      const o = !!(odd && P.ODD && P.ODD[t.id]), id = t.id + (o ? '-x' : ''), lv = now === true ? 2 : now || 0;
      let w = asked[id];
      if (!w) { w = asked[id] = { t, odd: o, id, now: lv }; need.push(w); run(); }
      else if (lv > w.now) w.now = lv;
      return '<span class="pic pic-' + id + '"></span>';
    };
  }
})();

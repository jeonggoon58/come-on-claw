'use strict';
PC.initDolls = function (G) {
  const {
    THREE, scene, std, SPH, CONE, TYPES, state, dolls, tips, rand, XW, ZW, CH_X, CH_Z, FENCE_T,
    hubX, hubZ, updateTips,
  } = G;

  const INK = std(0x2b2140, 0.3), BLUSH = std(0xff8fa8, 0.9), WHITE = std(0xffffff, 0.4);
  const BEAK = std(0xff9a2e, 0.6), NOSE = std(0xe0607f, 0.6);
  const dollMats = {};
  function matsOf(t) {
    if (!dollMats[t.id]) dollMats[t.id] = { body: std(t.color, 0.95), belly: std(t.belly, 0.95) };
    return dollMats[t.id];
  }
  function makeDollMesh(t) {
    const g = new THREE.Group(), r = t.r, M = matsOf(t);
    const add = (geo, mat, x, y, z, sx, sy, sz, shadow) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x * r, y * r, z * r);
      m.scale.set(sx * r, sy * r, sz * r);
      if (shadow) { m.castShadow = true; m.receiveShadow = true; }
      g.add(m);
      return m;
    };
    add(SPH, M.body, 0, 0, 0, 1, 1, 1, true);
    add(SPH, M.belly, 0, -0.32, 0.6, 0.6, 0.52, 0.42);
    for (const k of [-1, 1]) {
      add(SPH, BLUSH, k * 0.6, -0.05, 0.76, 0.12, 0.12, 0.12);
      if (t.id !== 'frog') add(SPH, INK, k * 0.34, 0.18, 0.9, 0.1, 0.1, 0.1);
      if (t.id === 'chick') {
        add(SPH, M.body, k * 0.95, -0.1, 0, 0.22, 0.4, 0.34, true);
      } else if (t.id === 'bunny') {
        add(SPH, M.body, k * 0.36, 1.25, -0.05, 0.2, 0.6, 0.15, true);
        add(SPH, M.belly, k * 0.36, 1.25, 0.06, 0.1, 0.42, 0.1);
      } else if (t.id === 'cat') {
        add(CONE, M.body, k * 0.52, 0.9, 0, 0.34, 0.5, 0.22, true).rotation.z = -k * 0.35;
      } else if (t.id === 'bear') {
        add(SPH, M.body, k * 0.64, 0.74, 0, 0.3, 0.3, 0.3, true);
        add(SPH, M.belly, k * 0.64, 0.74, 0.2, 0.16, 0.16, 0.16);
      } else if (t.id === 'frog') {
        add(SPH, M.body, k * 0.48, 0.8, 0.3, 0.3, 0.3, 0.3, true);
        add(SPH, WHITE, k * 0.48, 0.86, 0.48, 0.2, 0.2, 0.2);
        add(SPH, INK, k * 0.48, 0.88, 0.64, 0.1, 0.1, 0.1);
      }
    }
    if (t.id === 'chick') {
      add(CONE, BEAK, 0, 0, 1.0, 0.16, 0.28, 0.16).rotation.x = Math.PI / 2;
      add(SPH, M.body, 0, 1.02, 0, 0.14, 0.14, 0.14);
    } else if (t.id === 'bunny' || t.id === 'cat') {
      add(SPH, NOSE, 0, 0.02, 0.99, 0.07, 0.07, 0.07);
    } else if (t.id === 'bear') {
      add(SPH, M.belly, 0, -0.1, 0.86, 0.28, 0.22, 0.22);
      add(SPH, INK, 0, -0.04, 1.07, 0.08, 0.08, 0.08);
    }
    return g;
  }

  function randomType() {
    let total = 0;
    for (const t of TYPES) total += t.pick;
    let roll = Math.random() * total;
    for (const t of TYPES) { roll -= t.pick; if (roll <= 0) return t; }
    return TYPES[0];
  }
  function makeDoll(type, x, y, z) {
    const k = type.r / 3.2;
    const mesh = (G.dollMesh && G.dollMesh(type)) || makeDollMesh(type);
    scene.add(mesh);
    return {
      type, r: type.r, m: k * k * k * (0.5 + type.weight),
      x, y, z, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0,
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-0.4, 0.4), rand(-0.9, 0.9), rand(-0.4, 0.4))),
      held: false, noClaw: false, mesh,
      asleep: false, rest: 0, mv: 1e9, lx: x, ly: y, lz: z,
    };
  }
  const SPAWN_Y = 34;      // 떨어뜨리기 시작하는 높이
  const CHUTE_GAP = 2.5;   // 칸막이에서 이만큼은 떨어진 자리에만 떨어뜨린다 (v0.4.9: 0.5 → 2.5)
  const SPAWN_GAP = 0.3;   // 이미 있는 인형과 이만큼은 틈이 있어야 한다
  const CLAW_PAD = 0.7;    // 집게(팔꿈치 공 0.36 포함)와 이만큼은 틈이 있어야 한다
  let nextType = null;     // 자리가 없어 미뤄진 인형의 종류 (다시 뽑으면 작은 인형이 더 자주 나오게 된다)
  function spawnOne(force) {
    const t = nextType || (nextType = randomType());
    let bx = 0, bz = 0, bestGap = -Infinity, found = false;
    updateTips();
    const hx = hubX(), hz = hubZ();
    let reach = 0;
    for (const p of tips) reach = Math.max(reach, Math.hypot(p.ex - hx, p.ez - hz));
    const clawGap = reach + CLAW_PAD + t.r;
    for (let tries = 0; tries < 60 && !found; tries++) {
      const x = rand(-XW + t.r, XW - t.r), z = rand(-ZW + t.r, ZW - t.r);
      if (x < CH_X + FENCE_T + t.r + CHUTE_GAP && z > CH_Z - FENCE_T - t.r - CHUTE_GAP) continue;
      if (Math.hypot(x - hx, z - hz) < clawGap) continue;
      let gap = Infinity;
      for (const o of dolls) {
        const g = Math.hypot(o.x - x, o.y - SPAWN_Y, o.z - z) - o.r - t.r;
        if (g < gap) gap = g;
      }
      if (gap > bestGap) { bestGap = gap; bx = x; bz = z; }
      if (gap >= SPAWN_GAP) found = true;
    }
    if (bestGap === -Infinity || (!found && !force)) return false;
    nextType = null;
    dolls.push(makeDoll(t, bx, SPAWN_Y, bz));
    return true;
  }
  function spawnDolls(n) { state.queue += n; state.guard = 3; }

  Object.assign(G, { spawnOne, spawnDolls, makeDoll });
};

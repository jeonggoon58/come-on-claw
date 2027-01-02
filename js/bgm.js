'use strict';
(function () {
  const P = window.PC, AC = window.AudioContext || window.webkitAudioContext;
  if (!P || !P.INS) return;
  const INS = P.INS, SONGS = P.SONGS = P.SONGS || {};
  const KEY = 'pocketCrane.sound', VOL = (n) => SONGS[n].home ? 0.8 : 0.62;
  const MKEY = 'pocketCrane.music'; let mem = null;
  const off = () => { try { const m = localStorage.getItem(MKEY); return (m === null ? mem === null ? localStorage.getItem(KEY) : mem : m) === '0'; } catch (e) { return mem === '0'; } };
  const set = (on) => { mem = on ? '1' : '0'; try { localStorage.setItem(MKEY, mem); } catch (e) { /* 이번 실행 동안만 */ } sync(); };
  const pin = () => { let m = null; try { m = localStorage.getItem(MKEY); } catch (e) { m = mem; } if (m === null) set(!off()); };

  const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pc = (s) => BASE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0), midi = (s) => pc(s) + 12 * (+s.slice(-1) + 1);
  const KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], mM7: [0, 3, 7, 11], m7b5: [0, 3, 6, 10], dim: [0, 3, 6], dim7: [0, 3, 6, 9], aug: [0, 4, 8], aug7: [0, 4, 8, 10],
    sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus4': [0, 5, 7, 10], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], 69: [0, 4, 7, 9, 14], 9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14], '7b9': [0, 4, 7, 10, 13], 5: [0, 7] };
  const num = (s) => { const i = s.indexOf('/'); return i < 0 ? +s : s.slice(0, i) / s.slice(i + 1); };
  function chord(s, up) {
    const r = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(s), kind = r && KIND[r[2]];
    if (!kind) throw new Error('모르는 화음 ' + s);
    const root = (pc(r[1]) + up + 24) % 12, low = r[3] ? (pc(r[3]) + up + 24) % 12 : root, tones = kind.map((x) => (root + x) % 12);
    const vo = tones.map((p) => (p < 4 ? p + 60 : p + 48)).sort((a, b) => a - b), at = (x, m) => m + ((x - m) % 12 + 12) % 12, wide = [at(root, 45)];
    for (const k of [2, 1, 3, 4]) if (tones[k] !== undefined) wide.push(at(tones[k], wide[wide.length - 1] + 3));
    const b = low + (low >= 7 ? 36 : 48), near = (x) => { const m = at(x, b + 1); return m > 55 ? m - 12 : m; };
    return { name: s, root, tones, vo, wide, r: b, five: near(low === root ? tones[tones.length > 2 ? 2 : 1] : root), t: near(tones[1]) };
  }
  function chords(line, N, up, prev) {
    const w = line.split(' ').map((x) => x.split(':')), out = []; let at = 0;
    for (const [s, l] of w) { const len = l ? num(l) : N / w.length, h = s === '%' ? out[out.length - 1] || prev : s === 'N' ? { name: 'N', tones: [], vo: [], wide: [], r: 0, five: 0, t: 0 } : chord(s, up); out.push(Object.assign({}, h, { at, len })); at += len; }
    return out;
  }
  const NOTE = /^([A-G][#b]?\d)(?:([>_])([A-G][#b]?\d))?$/;
  function line(s, acc, up, last, q0) {
    const w = s.trim().split(/\s+/), out = []; let q = q0 || 0;
    for (let k = 0; k < w.length; k += 2) {
      const d = num(w[k + 1] || '1'); let t = w[k];
      if (!(d > 0)) throw new Error('길이가 없는 음: ' + s);
      if (t === '~') { for (const n of last) n.d += d; } else if (t !== 'R') {
        const mark = /[.!?*]*$/.exec(t)[0], v = (Math.abs(q % acc) < 1e-6 ? 1 : 0.84) * (mark.includes('!') ? 1.2 : mark.includes('?') ? 0.7 : 1);
        t = t.slice(0, t.length - mark.length); last = [];
        for (const one of t.split('+')) {
          const r = NOTE.exec(one); if (!r) throw new Error('모르는 음 ' + one + ' : ' + s);
          const a = midi(r[1]) + up, b = r[3] && midi(r[3]) + up, n = { q, d, m: r[2] === '_' ? b : a, v };
          if (r[2] === '>') n.to = b; if (r[2] === '_') n.grace = a; if (mark.includes('.')) n.cut = 0.45; if (mark.includes('*')) n.roll = 1;
          last.push(n); out.push(n);
        }
      } else last = [];
      q += d;
    }
    return { notes: out, last, len: q - (q0 || 0) };
  }

  function score(name) {
    const { score: S, arr } = SONGS[name], N = S.beats || 4, acc = S.acc || 2, beat = 60 / S.bpm, sw = S.swing || 0, s16 = S.swing16 || 0, hum = S.hum || 0, out = [], bars = [], seen = {};
    const at = (b) => { const f = b - Math.floor(b), g = Math.round(f * 4) / 4; return (b + (Math.abs(f - g) > 0.06 ? 0 : g === 0.5 ? sw : g === 0.25 ? s16 + sw / 2 : g === 0.75 ? s16 + sw / 2 : 0)) * beat; };
    const form = (Array.isArray(S.form) ? S.form : S.form.includes(' ') ? S.form.split(' ') : [...S.form]).map((f) => { if (typeof f === 'object') return f; const r = /^(.+?)([+-]\d+)?$/.exec(f); return r[2] ? { p: r[1], up: +r[2] } : { p: r[1] }; });
    const swap = (a, e) => (a && e ? a.slice(0, a.length - e.length).concat(e) : a);
    const lines = { mel: [], cnt: [] }, total = () => bars.length * N;
    let prev;
    form.forEach((f, pi) => {
      const F = Object.assign({}, S[f.p + 'o'], f), p = F.p, up = F.up || 0, H = swap(S[p + 'h'], F.endh), M = swap(S[p], F.end), C = swap(S[p + 'c'], F.endc);
      if (!H && !M) throw new Error('없는 도막 ' + p);
      const n = (H || M).length, nth = seen[p] = p in seen ? seen[p] + 1 : 0, b0 = bars.length;
      for (let i = 0; i < n; i++) { const hs = H ? chords(H[i], N, up, prev) : []; prev = hs[hs.length - 1]; bars.push({ i, n, pi, nth, pn: form.length, part: p, up, F, bar: b0 + i, beats: N, last: i === n - 1, end: pi === form.length - 1, hs, mel: [], cnt: [] }); }
      for (const [g, L, pick, o] of [['mel', M, S[p + 'p'], F.oct], ['cnt', C, S[p + 'cp'], F.coct]]) {
        const u = up + 12 * (o || 0); let last = [];
        if (pick) { const len = line(pick, acc, u, []).len, r = line(pick, acc, u, [], N - len); r.notes.forEach((n) => lines[g].push(Object.assign(n, { b: b0 * N + n.q - N, pick: b0 * N - len, F }))); last = r.last; }
        if (L) L.forEach((s, i) => { const r = line(s, acc, u, last); last = r.last; for (const n of r.notes) { n.b = (b0 + i) * N + n.q; n.F = F; if (bars[b0 + i]) bars[b0 + i][g].push(n); lines[g].push(n); } });
      }
    });
    const all = total();
    for (const g in lines) for (const e of lines[g]) if (e.pick !== undefined && !e.done) {
      const a = (e.pick + all) % all, z = a + (e.b - e.pick + e.d);
      for (const n of lines[g]) if (n.pick === undefined) { if (n.b >= a - 1e-6 && n.b < z - 1e-6 && Math.floor(n.b / N) === Math.floor(a / N)) n.off = 1; else if (n.b < a && n.b + n.d > a) n.d = a - n.b; }
      e.done = 1;
    }
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
    const gain = (F, g) => ((S.level || {})[g] === undefined ? 1 : S.level[g]) * ((F.level || {})[g] === undefined ? 1 : F.level[g]);
    const put = (ins, t, m, d, v, g, x, tune) => { if (!INS[ins]) throw new Error('모르는 악기 ' + ins); if (!m && !INS[ins].drum) return; if (hum && g !== 'mel') { t += rnd() * 0.005 * hum; v *= 1 + rnd() * 0.09 * hum; } out.push(tune ? [ins, t, m, d, v, g, x, 1] : [ins, t, m, d, v, g, x]); };
    for (const [g, dv] of [['mel', 1], ['cnt', 0.7]]) {
      let was = null;
      for (const n of lines[g].slice().sort((a, b) => a.b - b.b)) {
        if (n.off) { was = null; continue; }
        const F = n.F, ins = g === 'mel' ? F.lead || S.lead || 'marimba' : F.counter || S.counter || 'strings', m = n.m, v = n.v * dv * gain(F, g), t = at(n.b), x = {}, I = INS[ins] || {};
        if (n.to) x.to = n.to;
        if (I.porta && was && was.F === F && was.b < n.b && n.b - was.b - was.d < 0.05) x.from = was.x;
        if (n.grace !== undefined) { put(ins, t - 0.065, n.grace, 0.07, v * 0.65, g); }
        if (n.roll) { const c = Math.max(2, Math.round(n.d * beat / 0.085)); for (let k = 0; k < c; k++) put(ins, t + k * n.d * beat / c, m, beat * 0.25, v * (k ? 0.5 + 0.2 * (k % 2) : 0.9), g, undefined, !k); } else put(ins, t, m, n.d * (n.cut || 1) * beat, v, g, x.to || x.from ? x : undefined, 1);
        was = { F, b: n.b, d: n.d * (n.cut || 1), x: n.to ? x.to : m };
      }
    }
    bars.forEach((c, k) => {
      const f = typeof arr === 'function' ? arr : arr && (arr[c.part] || arr['*']); if (!f) return;
      const t0 = c.bar * N, next = bars[(k + 1) % bars.length];
      const add = (ins, q, m, d, v = 1, o) => { const g = o && o.g || (INS[ins] && INS[ins].drum ? 'drum' : 'back'); put(ins, at(t0 + q) + (o && o.t || 0), m || 0, (d || 0) * beat, v * gain(c.F, g), g, o && (o.to || o.from) ? { to: o.to, from: o.from } : undefined); };
      const H = (q) => { let h = c.hs[0]; for (const e of c.hs) if (e.at <= q + 1e-6) h = e; return h; }, stack = (h) => h.vo.concat(h.vo.map((m) => m + 12), h.vo.map((m) => m + 24));
      Object.assign(c, {
        at: H, next: next.hs[0], nextPart: next.part, stack: (q) => stack(H(q || 0)),
        chord(ins, q, d, v = 1, o = {}) { let n = o.wide ? H(q).wide : H(q).vo; if (o.n) n = n.slice(-o.n); n.forEach((m, j) => add(ins, q, m + 12 * (o.oct || 0), d, v, Object.assign({}, o, { t: (o.t || 0) + j * (o.gap || 0) }))); },
        strum(ins, q, d, v = 1, dir = 1, o = {}) { const h = H(q).vo; if (!h.length) return; let n = h.length > 3 ? h : h.concat(h[0] + 12); if (dir < 0) n = n.slice().reverse(); n.forEach((m, j) => add(ins, q, m + 12 * (o.oct === undefined ? 1 : o.oct), d, v * (dir < 0 ? 0.8 : 1) * (1 - j * 0.05), Object.assign({}, o, { t: j * (o.gap || 0.013) }))); },
        beat(map, v = 1) { for (const k2 in map) { const [ins, m] = k2.split(':'), s = map[k2].replace(/[ |]/g, ''), st = N / s.length; for (let j = 0; j < s.length; j++) { const g = { X: 1.25, x: 1, o: 0.65, '-': 0.38 }[s[j]]; if (g) add(ins, j * st, m ? +m : 0, st, g * v); } } },
        pat(ins, s, o = {}) {
          const w = s.replace(/\|/g, ' ').trim().split(/\s+/), st = N / w.length;
          for (let j = 0; j < w.length; j++) {
            const r = /^([rRfta*]|\d)([!?]?)$/.exec(w[j]); if (!r) { if (w[j] !== '.' && w[j] !== '-') throw new Error('모르는 칸 ' + w[j]); continue; }
            let len = 1; while (w[j + len] === '-') len++;
            const q = j * st, h = H(q), v = (o.v === undefined ? 1 : o.v) * (r[2] === '!' ? 1.25 : r[2] === '?' ? 0.6 : 1), d = (len - 1 + (o.d || 0.9)) * st, up = 12 * (o.oct || 0), nr = c.next && c.next.name !== 'N' ? c.next.r : h.r;
            if (!h || h.name === 'N') continue;
            const ms = r[1] === 'r' ? [h.r] : r[1] === 'R' ? [h.r + 12] : r[1] === 'f' ? [h.five] : r[1] === 't' ? [h.t] : r[1] === 'a' ? [nr + (h.r > nr ? 1 : -1)] : r[1] === '*' ? h.vo : [stack(h)[(+r[1] - 1) % (h.vo.length * 3)]];
            for (const m of ms) add(ins, q, m + up, d, v, o);
          }
        },
        run(ins, q, d, m0, m1, v = 1, o = {}) { const set = o.set ? o.set.split(' ').map((x) => (pc(x) + c.up + 24) % 12) : H(q).tones, n = []; for (let m = Math.min(m0, m1); m <= Math.max(m0, m1); m++) if (set.includes(m % 12)) n.push(m); if (m1 < m0) n.reverse(); n.forEach((m, j) => add(ins, q, m, o.ring || 0.8, v * (0.7 + 0.3 * j / n.length), Object.assign({}, o, { t: j * d * beat / n.length }))); },
        roll(ins, q, d, v0, v1, per = 4, m = 0) { const n = Math.round(d * per); for (let j = 0; j < n; j++) add(ins, q, m, 1 / per, v0 + (v1 - v0) * j / Math.max(1, n - 1), { t: j * beat / per }); },
        twin(ins, up = 12, v = 0.3, least = 0) { for (const n of c.mel) if (n.d >= least && !n.off) add(ins, n.q, n.m + up, n.d, v * n.v, { g: 'mel' }); },
        under(ins, v = 0.5, least = 0.5) { for (const n of c.mel) { if (n.d < least || n.off) continue; const t = H(n.q).tones; for (let m = n.m - 3; m > n.m - 10; m--) if (t.includes(m % 12)) { add(ins, n.q, m, n.d, v * n.v, { g: 'mel' }); break; } } },
      });
      f(add, c);
    });
    return { notes: out, sec: total() * beat, bars: bars.map((b) => ({ part: b.part, i: b.i, pi: b.pi, up: b.up, hs: b.hs.map((h) => h.name) })), beats: N, beat, seen: form.map((f) => f.p) };
  }

  const RATE = P.INS_RATE, TARGET = (n) => SONGS[n].home ? 0.039458 : 0.0338;
  function tone(ins, m, d, x) { const I = INS[ins]; return I.make(I.raw ? m : m ? hz(m) : 0, d, x); }
  function pour(to, k, w, v) {                      // 끝을 넘는 울림은 앞머리로 이어져서 이음매가 없다
    const n = to.length, m = w.length;
    for (let i = 0; i < m;) { const z = Math.min(m, i + n - k), o = k - i; for (; i < z; i++) to[i + o] += w[i] * v; k = 0; }
  }
  function hall(g) {
    const A = new Float32Array(887), B = new Float32Array(1021), C = new Float32Array(1151), D = new Float32Array(1279), E = new Float32Array(241), F = new Float32Array(83);
    let s = new Array(11).fill(0);
    return (bus, mix, dry, a, z) => {
      const n = bus.length; let [ia, ib, ic, id, ie, i2, la, lb, lc, ld, hp] = s;
      for (let k = a; k < z; k++) {
        const i = k < 0 ? k + n : k, x = bus[i] + mix[i] * 0.8, va = A[ia], vb = B[ib], vc = C[ic], vd = D[id];
        la += (va - la) * 0.55; A[ia] = x + 0.8 * la; if (++ia === 887) ia = 0;
        lb += (vb - lb) * 0.55; B[ib] = x + 0.8 * lb; if (++ib === 1021) ib = 0;
        lc += (vc - lc) * 0.55; C[ic] = x + 0.8 * lc; if (++ic === 1151) ic = 0;
        ld += (vd - ld) * 0.55; D[id] = x + 0.8 * ld; if (++id === 1279) id = 0;
        const ve = E[ie], u = va + vb + vc + vd + 0.5 * ve, y = ve - 0.5 * u; E[ie] = u; if (++ie === 241) ie = 0;
        const vf = F[i2], w = y + 0.5 * vf, q = vf - 0.5 * w; F[i2] = w; if (++i2 === 83) i2 = 0;
        hp += (q - hp) * 0.06;            // 낮은 웅웅거림은 뺀다
        if (k >= 0) dry[i] += g * (q - hp);
      }
      s = [ia, ib, ic, id, ie, i2, la, lb, lc, ld, hp];
    };
  }
  function echo(D, wet) {
    const ring = new Float32Array(D); let s = [0, 0];
    return (bus, mix, dry, a, z) => {
      const n = bus.length; let [lp, r] = s;
      for (let k = a; k < z; k++) {
        const i = k < 0 ? k + n : k, b = i - D < 0 ? i - D + n : i - D;
        lp += (bus[b] - lp) * 0.48;
        const e = ring[r] = lp + 0.24 * ring[r]; if (++r === D) r = 0;
        if (k >= 0) mix[i] += dry[i] + bus[i] + wet * e;
      }
      s = [lp, r];
    };
  }
  function meter() {
    const o = { sum: 0, peak: 0 }; let s = [0, 0];
    o.run = (x, from, z) => { const hp = 1 - Math.exp(-2 * Math.PI * 300 / RATE); let sum = 0, peak = o.peak, [a, b] = s; for (let i = from; i < z; i++) { const v = x[i]; a += (v - a) * hp; b += (v - a - b) * hp; const u = v - a - b; sum += u * u; if (v > peak) peak = v; else if (-v > peak) peak = -v; } o.sum += sum; o.peak = peak; s = [a, b]; };
    return o;
  }
  function scale(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; }
  async function record(name, opt = {}) {
    const { notes, sec } = score(name), S = SONGS[name].score, n = Math.round(sec * RATE), mix = new Float32Array(n), bus = new Float32Array(n), dry = new Float32Array(n), made1 = {}, turn = {};
    let t0 = performance.now(), busy = 0;
    const rest = async (all) => { const t = performance.now(); if (all || t - t0 > 7) { busy += t - t0; if (!all) await new Promise((r) => setTimeout(r, 0)); t0 = performance.now(); } };
    for (const [ins, t, m, d, v, g, x] of notes) {
      if (opt.only && opt.only !== g) continue;
      const I = INS[ins], c = I.vary ? turn[ins] = ((turn[ins] || 0) + 1) % I.vary : 0, key = ins + m + '/' + d.toFixed(3) + (I.vary ? '#' + c : x ? '>' + x.from + '>' + x.to : '');
      const w = made1[key] || (made1[key] = tone(ins, m, d, I.vary ? { n: c } : x ? { from: x.from && hz(x.from), to: x.to && hz(x.to) } : undefined)), to = g === 'mel' || g === 'cnt' ? bus : g === 'drum' ? dry : mix;
      pour(to, ((Math.round(t * RATE) % n) + n) % n, w, v);
      await rest();
    }
    P.insDone();
    const walk = async (fn, from) => { for (let k = from; k < n; k += 32768) { fn(bus, mix, dry, k, Math.min(n, k + 32768)); await rest(); } };
    if (S.hall && !opt.dry) await walk(hall(S.hall * 0.3), -Math.min(n, 3 * RATE));
    const D = Math.round(60 / S.bpm * (S.echo || 0.75) * RATE);
    await walk(echo(D, opt.dry ? 0 : S.wet === undefined ? 0.14 : S.wet), -Math.min(n, D * 10));
    const M = meter(); await walk((x, y, z, a, b) => M.run(y, a, b), 0);
    const g = opt.gain || Math.min(TARGET(name) / Math.sqrt(M.sum / n || 1e-9), 0.9 / (M.peak || 1));
    scale(mix, g);
    await rest(1);
    return { data: mix, rate: RATE, sec, gain: g, busy };
  }

  const WIN = window.SOFT, shelf = WIN ? WIN.songs : new Map();
  let ctx = null, out = null, src = null, want = null, now = null, made = {}, stopT = 0;
  function keep(name, r) { shelf.delete(name); shelf.set(name, r); if (shelf.size > 3) shelf.delete([...shelf.keys()].find((k) => k !== 'lobby')); return r; }
  const prep = (name) => (made[name] = made[name] || (shelf.has(name) ? Promise.resolve(shelf.get(name)) : record(name)).then((r) => keep(name, r)));      // 누르기 전에 미리 만들어 둔다
  let held = false;      // 광고가 나오는 동안(pay.js)
  const wake = () => { if (want && !off() && !held && !document.hidden) begin(); };
  function begin() {
    if (!AC) return;
    try {
      if (!ctx) { ctx = WIN ? WIN.audio('music') : new AC(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); }
      clearTimeout(stopT);
      if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
      if (now === want) { level(VOL(want), 0.5); return; }
      const name = now = want;
      if (src) { try { src.stop(); } catch (e) { /* 이미 멈춤 */ } src = null; }
      prep(name).then((r) => {
        if (now !== name || src) return;
        if (!r.buf) { r.buf = ctx.createBuffer(1, r.data.length, r.rate); r.buf.getChannelData(0).set(r.data); r.data = null; }
        src = ctx.createBufferSource(); src.buffer = r.buf; src.loop = true; src.connect(out); src.start();
        out.gain.value = 0; if (!off()) level(VOL(name), 1.4);
      }).catch(() => { /* 음악 없이 계속한다 */ });
    } catch (e) { /* 음악 없이 계속한다 */ }
  }
  function level(v, sec) { if (!ctx) return; const g = out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + sec); }
  function hush(sec) { if (!ctx) return; level(0, sec); clearTimeout(stopT); stopT = setTimeout(() => { if (ctx.state === 'running') ctx.suspend().catch(() => {}); }, sec * 1000 + 60); }
  function sync() { if (off() || held) hush(0.15); else wake(); }
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, () => setTimeout(sync, 0), true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(0.05); else sync(); });
  function bye() {
    want = now = null; if (!ctx) return;
    const t = ctx.currentTime, s = src, o = out, on = ctx.state === 'running' && !document.hidden;
    o.gain.cancelScheduledValues(t); o.gain.setTargetAtTime(0, t, 0.02);
    if (s && on) { s.onended = () => o.disconnect(); s.stop(t + 0.12); } else { if (s) s.stop(); o.disconnect(); }
    if (document.hidden) ctx.suspend().catch(() => {});
  }
  window.addEventListener('pagehide', (e) => { if (e.soft) bye(); else hush(0); });
  P.bgm = { off, set, pin, songs: SONGS, play(name) { want = SONGS[name] ? name : 'stage1'; if (AC && !off()) prep(name).catch(() => {}); sync(); }, prep, fade() { want = null; level(0, 0.3); }, hold(v) { held = !!v; sync(); }, sync, score, record, info: () => ({ want, now, state: ctx && ctx.state, gain: out && out.gain.value, on: !!src }) };
})();

'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  P.SONGS = P.SONGS || {};

  {
    P.SONGS.lobby = {
      key: 0,
      home: 1,
      score: {
        bpm: 128, swing: 0.03, lead: 'whistle', counter: 'strings', wet: 0.16, hall: 0.18, hum: 0.5,
        level: { mel: 1, cnt: 0.75, back: 1, drum: 1 },
        form: ['I', 'A', 'A2', 'B', { p: 'A', up: 2, end: ['A5 1 D6 1 F#5 .5 A5 .5 D6 1', 'F6 1 D6 .5 C6 .5 B5 .5 C6 .5 D6 1', 'C6 1 G5. .5 G5. .5 C6 1 R 1'], endh: ['D7', 'Dm7 G7', 'C:2 F6:2'], level: { mel: 1.04, back: 1.1, drum: 1.2 } }],
        Io: { lead: 'glock' },
        I: ['E6 .5 C6 .5 R .5 G5 .5 C6 .5 D6 .5 E6 1', 'R 1 C6 .5 G5 .5 A5 .5 C6 1 E6 .5', 'D6 1 B5. .5 B5. .5 D6 1 R 1', 'G5. .5 G5. .5 A5 .5 C6 .5 D6 1 R 1'],
        Ih: ['C', 'Am7', 'Dm7 G7', 'G7sus4'],
        Ao: { level: { mel: 0.9 } },
        Ap: 'E5 .5 G5 .5',
        A: ['C6 1.5 G5 .5 A5 .5 C6 1 E6 .5', 'D6 1 B5 1 R 2', 'A5 1.5 F5 .5 G5 .5 A5 1 C6 .5', 'B5 1 G5 1 R 2', 'C6 1.5 A5 .5 B5 .5 C6 1 E6 .5', 'D6 1 A5 1 F#5 .5 A5 .5 D6 1', 'C6 1 A5 .5 F5 .5 B5 .5 C6 .5 D6 1', 'C6 1 G5. .5 G5. .5 C6 1 R 1'],
        Ah: ['C', 'Em7', 'F', 'G', 'Am', 'D7', 'Dm7 G7', 'C'],
        A2p: 'E5 .5 G5 .5',
        A2o: { lead: 'glock', level: { cnt: 0.55 } },
        A2: ['C6 1.5 G5 .5 A5 .5 C6 1 E6 .5', 'D6 1 B5 1 R 1 D6 .5 E6 .5', 'F6 1.5 C6 .5 D6 .5 C6 1 A5 .5', 'B5 1 D6 1 R 1 G5 .5 B5 .5', 'E6 1.5 C6 .5 B5 .5 C6 1 A5 .5', 'F#5 .5 A5 .5 D6 1 C6 1 A5 1', 'F6 1 D6 .5 C6 .5 B5 .5 C6 .5 D6 1', 'C6 1 G5. .5 G5. .5 C6 1 R 1'],
        A2h: ['C', 'Em7', 'F', 'G', 'Am', 'D7', 'Dm7 G7', 'C C7'],
        A2c: ['E5 2 C5 2', 'B4 2 G4 1 B4 1', 'C5 2 A4 2', 'D5 2 B4 1 D5 1', 'E5 2 C5 2', 'A4 2 D5 2', 'A4 1 F4 1 G4 1 B4 1', 'C5 1 E5 1 Bb4 2'],
        Bo: { lead: 'vibes', counter: 'ooh', level: { mel: 1.25, cnt: 0.8 } },
        B: ['A5 .5 C6 1 A5 .5 F5 1 A5 1', 'G5 1.5 A5 .5 B5 1 R 1', 'F5 1 G5 .5 A5 .5 D6 1 C6 1', 'A5 .5 B5 .5 C6 1 G5 1 R 1', 'A5 .5 C6 1 A5 .5 C6 1 D6 .5 C6 .5', 'G5 .5 A5 .5 B5 1 D6 1.5 B5 .5', 'C6 1 B5 .5 A5 .5 F#5 1 A5 1', 'D6 1 B5 1 C#6 1 R 1'],
        Bh: ['F', 'Em7', 'Dm7', 'C', 'F', 'Em7', 'D7', 'G7:2 A7:2'],
        Bc: ['C5 3 A4 1', 'B4 3 G4 1', 'A4 3 F4 1', 'G4 3 E4 1', 'C5 3 A4 1', 'B4 3 D5 1', 'A4 2 C5 2', 'B4 2 C#5 2'],
      },
      arr: {
        I(add, c) {
          if (c.i === 0) { add('chimes', 0, 0, 0, 1); add('triangle', 0, 0, 0, 0.9); add('triangle', 0.5, 0, 0, 0.7); }        // 가게 문이 열린다
          if (c.i < 3) c.pat('ebass', c.at(3).r > 50 ? 'r . . r f . r .' : 'r . . r f . R .', { v: 0.6 }); else c.pat('ebass', 'r r . r r . f a', { v: 0.65 });
          for (let q = 0; q < 4; q++) c.chord('piano', q, 0.4, q % 2 ? 0.24 : 0.17);
          c.beat({ claps: c.last ? '. . x . x . x x' : '. . x . . . x .', tamb: '- o x o - o x o', kick4: 'x . . o x . . .' });
          if (c.i === 0) c.run('chip', 1, 0.9, 72, 91, 0.26);
          if (c.last) { c.run('chip', 2.5, 1.4, 67, 91, 0.2); c.roll('snare', 2, 2, 0.2, 0.55, 4); }
        },
        A(add, c) {
          const up = c.up > 0, hole = c.i === 1 || c.i === 3;
          c.pat('ebass', (c.i % 2 ? 'r . r r . f R a' : 'r . . r f . R .').replace('R', c.at(3).r > 50 ? 'f' : 'R'), { v: 0.6 });
          for (let q = 0; q < 4; q++) c.chord('piano', q, 0.4, q % 2 ? 0.2 : 0.14);
          c.strum('guitar', 1, 0.2, 0.16, 1); c.strum('guitar', 3, 0.2, 0.16, 1);
          c.twin('glock', 0, up ? 0.65 : 0.55); c.twin('piano', -12, 0.35);                                                                     // 휘파람만 홀로 울리지 않게 두 악기로 감싼다
          c.beat({ kick4: 'x . . o x . . .', snare: 'o . o . o . o .', tamb: '- o x o - o x o' }, 0.9);
          if (hole) { c.beat({ claps: '. . . . . X X .' }); c.run('chip', 2, 0.9, c.i === 1 ? 71 : 67, 91, 0.17); }                   // 짝짝! 뽑기 기계가 삐로롱
          else c.beat({ claps: '. . x . . . x .' }, 0.8);
          if (up) {                                                                                                                  // 마지막: 현악과 금관까지 모두 나온다
            for (const h of c.hs) c.chord('strings', h.at, h.len, 0.13, { oct: 1 });
            c.under('violin', 0.3, 0.5);
            if (hole) { add('brass', 2.5, c.at(2).vo[1] + 12, 0.3, 0.3); add('brass', 2.5, c.at(2).vo[0] + 12, 0.3, 0.3); add('brass', 3, c.at(2).vo[2] + 12, 0.6, 0.34); add('brass', 3, c.at(2).vo[1] + 12, 0.6, 0.3); }
            if (c.i === 0) add('crash', 0, 0, 0, 0.55);
          }
          if (c.last) c.beat({ 'tom:55': '. . . . . . x .', 'tom:50': '. . . . . . . x', snare: '. . . . . . o o' }, 0.8);
        },
        A2(add, c) {
          const hole = c.i === 1 || c.i === 3;
          c.pat('ebass', ['r . r r . f R .', 'r . r . f . R a'][c.i % 2].replace('R', c.at(3).r > 50 ? 'r' : 'R'), { v: 0.62 });
          c.pat('piano', '* . . * . * . .', { v: 0.18 }); for (let q = 0; q < 4; q++) c.strum('guitar', q + 0.5, 0.18, 0.17, q % 2 ? 1 : -1);
          if (!hole) c.pat('chip', '5 . 6 . 4 . 6 .', { v: 0.1, d: 0.4 });                                                             // 뽑기 기계가 조그맣게 깜빡인다
          c.twin('piano', 0, 0.45);
          c.beat({ kick4: 'x . o . x . . o', snare: '. . x . . . x .', tamb: '. o . o . o . o', claps: '. . o . . . o .' });
          if (hole) for (const [q, k] of [[2, 1], [2.5, 2]]) { add('brass', q, c.at(q).vo[k] + 12, 0.25, 0.32); add('brass', q, c.at(q).vo[k - 1] + 12, 0.25, 0.28); }
          if (c.last) { add('swell', 0, 0, 4, 0.7); c.roll('snare', 3, 1, 0.3, 0.6, 4); }
        },
        B(add, c) {
          c.pat('ebass', c.i > 5 ? 'r . r . r . r a' : c.at(3).r > 50 ? 'r - - f - - r .' : 'r - - f - - R .', { v: 0.58 });
          c.pat('guitar', '1 3 4 5 4 3 4 5', { v: 0.24, d: 1.6 });
          c.pat('chip', c.i % 2 ? '. . . . . . 7 8' : '. . . . . . . .', { v: 0.14, d: 0.5 });
          c.beat({ kick4: 'x . . . o . . .', snap: '. . x . . . x .', maraca: '- o - o - o - o' });
          if (c.i === 3) c.run('harp', 2.5, 1.5, 67, 91, 0.3);
          if (c.i > 5) { c.chord('strings', 0, 2, 0.12, { oct: 1 }); c.chord('strings', 2, 2, 0.15, { oct: 1 }); c.beat({ snare: 'o . o . o . o .', claps: '. . o . . . o .' }, 0.8); }
          if (c.last) { add('swell', 0, 0, 4, 0.8); c.beat({ 'tom:57': '. . . . x . . .', 'tom:52': '. . . . . x . .', 'tom:48': '. . . . . . x x' }, 0.7); }
        },
      },
    };
  }

  {
    P.SONGS.room = {
      key: 0,
      home: 1,
      score: {
        bpm: 92, swing: 0.06, form: 'ABCA', lead: 'musicbox', wet: 0.3,
        A: ['G5 1 E5 .5 G5 .5 C6 1 B5 1', 'A5 1.5 G5 .5 E5 1 R 1', 'F5 1 D5 .5 F5 .5 A5 1 G5 1', 'G5 1 F5 .5 E5 .5 D5 1 R 1', 'E5 1 G5 .5 A5 .5 B5 1 D6 1', 'C6 1.5 B5 .5 A5 1 G5 1', 'F5 .5 A5 .5 G5 1 F5 .5 E5 .5 D5 1', 'C5 2 R .5 E5 .5 G5 1'],
        Ah: ['CM7', 'Am7', 'Dm7', 'G7', 'Em7', 'Am7', 'Dm7 G7', 'C6'],
        B: ['A5 1.5 C6 .5 E6 1 C6 1', 'G5 1.5 B5 .5 D6 1 B5 1', 'F5 1 A5 1 C6 1 A5 1', 'G5 2 E5 1 R 1', 'A5 .5 B5 .5 C6 1 A5 1 F5 1', 'G5 1 B5 1 A5 1 C#6 1', 'D6 1.5 C6 .5 A5 1 F5 1', 'G5 1 A5 .5 B5 .5 D6 1 R 1'],
        Bh: ['FM7', 'Em7', 'Dm7', 'CM7', 'FM7', 'Em7 A7', 'Dm7', 'G7'],
        C: ['E6 1 D6 .5 C6 .5 G5 1 R 1', 'C6 1 B5 .5 A5 .5 E5 1 R 1', 'D6 1 C6 .5 A5 .5 F5 1 A5 1', 'B5 1 A5 .5 G5 .5 D5 1 R 1', 'C6 .5 D6 .5 E6 1 G5 1 C6 1', 'A5 1 C6 1 E6 1 D6 .5 C6 .5', 'A5 1 F5 1 B5 1 D6 1', 'C6 2 R 2'],
        Ch: ['CM7', 'Am7', 'Dm7', 'G7', 'CM7', 'Am7', 'Dm7 G7', 'C6'],
      },
      arr(add, c) {
        for (const h of c.hs) {
          h.vo.forEach((m) => add('pad', h.at, m, h.len, 0.7));
          for (let q = 0; q < h.len; q++) add('pluck', h.at + q + 0.5, h.vo[(q * 2 + 1) % h.vo.length] + 12, 0.5, q % 2 ? 0.7 : 0.9);
          add('bass', h.at, h.r, h.len === 4 ? 1.6 : 0.9, 1);
          if (h.len === 4) add('bass', h.at + 2, h.five, 1.4, 0.8); else add('bass', h.at + 1, h.five, 0.8, 0.7);
        }
        if (c.pi) for (let q = 1; q < 8; q += 2) add('shake', q / 2, 0, 0, 0.32);
        if (c.end) c.mel.forEach((n) => { if (n.d >= 1) add('bell', n.q + 0.5, n.m + 12, 1, 0.32, { g: 'mel' }); });      // 마지막 도막에는 종소리가 반 박 뒤에 따라온다
      },
    };
  }

  {
    P.SONGS.stage1 = {
      key: -5,
      score: {
        bpm: 112, swing: 0.06, lead: 'musicbox', counter: 'celesta', wet: 0.2, hall: 0.24, hum: 0.45, level: { mel: 1, cnt: 1.25, back: 1.9, drum: 2.5 },
        form: ['I', 'A', 'A2', 'B', { p: 'A3' }],
        Io: { level: { drum: 1.4 } },
        I: ['D5 1 G5 1 B5 1 G5 1', 'D6 2 R 2'],
        Ih: ['G', 'D7'],
        Ao: { level: { drum: 1.5 } },
        A: ['D5 .5 G5 .5 B5 .5 G5 .5 D6 1 B5 1', 'E5 .5 G5 .5 B5 .5 G5 .5 E6 1 B5 1', 'C6 .5 E6 .5 C6 .5 A5 .5 G5 1 E5 1', 'F#5 .5 A5 .5 D6 1 A5 1 R 1', 'D5 .5 G5 .5 B5 .5 G5 .5 D6 1 E6 .5 D6 .5', 'B5 1 G5 .5 A5 .5 B5 1 R 1', 'C6 .5 B5 .5 A5 1 D6 .5 C6 .5 A5 1', 'G5 .5 R .5 B5 .5 R .5 G5 1 R 1'],
        Ah: ['G', 'Em7', 'C', 'D', 'G/B', 'Em7', 'Am7 D7', 'G'],
        A2o: { lead: 'marimba', level: { mel: 1.35 } },
        A2: ['D5 .5 G5 .5 B5 .5 G5 .5 D6 1 B5 1', 'E5 .5 G5 .5 B5 .5 G5 .5 E6 1 B5 1', 'E6 .5 D6 .5 C6 .5 B5 .5 A5 1 C6 1', 'F#5 .5 A5 .5 D6 1 C6 .5 A5 .5 R 1', 'D5 .5 G5 .5 B5 .5 G5 .5 D6 1 E6 .5 D6 .5', 'B5 1 G#5 .5 A5 .5 B5 1 R 1', 'C6 .5 D6 .5 E6 .5 C6 .5 A5 .5 B5 .5 C6 .5 A5 .5', 'B5 .5 R .5 A5 .5 R .5 F#5 1 R 1'],
        A2h: ['G', 'Em7', 'C Am7', 'D7', 'G/B', 'E7', 'Am7 D7', 'G B7'],
        A2c: ['R 3 G6 .5 F#6 .5', 'E6 1 R 3', 'R 3 E6 .5 G6 .5', 'F#6 1 R 2 F#6 .5 A6 .5', 'G6 1 R 3', 'R 2 E6 .5 G#6 .5 B6 1', 'R 4', 'R 2 D#6 .5 F#6 .5 B6 1'],
        Bo: { lead: 'marimba', level: { mel: 1.35, cnt: 0.9, drum: 1.35 } },
        B: ['E5. .5 R .5 G5. .5 R .5 B5. .5 A5. .5 G5. .5 R .5', 'F#5. .5 R .5 A5. .5 R .5 B5 1 R 1', 'G5. .5 R .5 B5. .5 R .5 D6. .5 C6. .5 B5. .5 R .5', 'A5. .5 R .5 C#6. .5 R .5 E6 1 R 1', 'E6 1 D6 .5 C6 .5 G5 1 C6 1', 'D6 1 C6 .5 B5 .5 G5 1 B5 1', 'C6 .5 B5 .5 A5 .5 G5 .5 A5 1 E5 1', 'F#5 .5 A5 .5 C6 .5 E6 .5 D6 1 R 1'],
        Bh: ['Em', 'B7/D#', 'G/D', 'A7/C#', 'C', 'G/B', 'Am7', 'D7'],
        Bc: ['R 4', 'R 2 D#6 .5 F#6 .5 B6 1', 'R 4', 'R 2 E6 .5 G6 .5 A6 1', 'R 4', 'R 4', 'R 4', 'R 4'],
        A3o: { counter: 'ooh', level: { mel: 1.1, cnt: 0.7, back: 1.1, drum: 1.15 } },
        A3: ['D5 .5 G5 .5 B5 .5 G5 .5 D6 1 B5 1', 'E5 .5 G5 .5 B5 .5 D6 .5 E6 1 B5 1', 'C6 .5 E6 .5 C6 .5 A5 .5 G5 1 E6 1', 'D6 .5 C6 .5 B5 .5 A5 .5 F#5 1 A5 1', 'D5 .5 G5 .5 B5 .5 D6 .5 G6 1 F#6 .5 E6 .5', 'D6 1 B5 .5 D6 .5 E6 1 B5 1', 'C6 .5 B5 .5 A5 1 D6 .5 C6 .5 F#5 .5 A5 .5', 'G5 .5 R .5 B5 .5 R .5 G5 1 R 1'],
        A3h: ['G', 'Em7', 'C', 'D7', 'G/B', 'Em7', 'Am7 D7', 'G:3 D7:1'],
        A3c: ['B4 2 D5 2', 'B4 2 G4 2', 'C5 2 E5 2', 'D5 2 C5 2', 'D5 2 B4 2', 'B4 2 G4 2', 'C5 2 A4 2', 'B4 3 A4 1'],
      },
      arr: {
        I(add, c) {
          c.beat({ 'block:84': 'x . . . x . . .', 'block:79': '. . x . . . x .' }, 1.4);
          c.pat('pizzi', c.last ? 'r . f . r . f a' : 'r . . . f . . .', { v: 0.55, oct: 1 }); c.pat('upright', 'r . . . f . . .', { v: 0.35 });
          c.chord('halo', 0, 4, 0.15, { oct: 1, n: 2 });                                                                                         // 달빛
          if (!c.i) { add('tube', 0, 67, 4, 0.3); c.pat('pizzi', '. . * . . . * .', { v: 0.24, oct: 1 }); add('ting', 1.5, 91, 0, 0.6); add('ting', 3.5, 86, 0, 0.6); }
          else { for (const [q, v] of [[1, 0.8], [1.5, 0.8], [2, 1]]) add('guiro', q, 0, 0, v); c.run('harp', 2.5, 1.5, 62, 86, 0.26); }                // 드르륵 태엽
        },
        A(add, c) {
          c.pat('pizzi', c.i % 4 === 3 ? 'r . f . r . f a' : 'r . . . f . . .', { v: 0.5, oct: 1 });
          c.pat('pizzi', '. . * . . . * .', { v: 0.27, oct: 1 });
          c.pat('upright', 'r . . . f . . .', { v: 0.4 });
          c.pat('harp', c.i % 2 ? '. 5 . 4 . 5 . 4' : '. 4 . 5 . 4 . 5', { v: 0.2 });
          if (c.i > 3 && !c.last) c.chord('halo', 0, 4, 0.15, { oct: 1, n: 2 });                                                                 // 뒷부분에서 달빛이 들어온다
          c.beat({ 'block:84': 'x . . . x . . .', 'block:79': '. . x . . . x .', brush: '. . o . . . o .' }, 1.2);
          if (c.i === 3) { add('ting', 3, 90, 0, 0.8); add('ting', 3.5, 93, 0, 0.8); }
          if (c.last) { add('triangle', 2, 0, 0, 0.8); c.run('harp', 3, 1, 67, 91, 0.3); }
        },
        A2(add, c) {
          c.twin('musicbox', 0, 0.22);
          c.pat('upright', c.i % 2 ? 'r . f . r . a .' : 'r . f . r . f .', { v: 0.6 });
          c.pat('pizzi', c.i % 2 ? '. . * . . * * .' : '. . * . . . * .', { v: 0.28, oct: 1 });
          if (c.i % 2 === 0) add('bassoon', 0, c.at(0).r, 0.4, 0.4), add('bassoon', 2, c.at(2).five, 0.4, 0.36);
          c.beat({ 'block:84': 'x . . . x . . .', brush: 'o . x o o . x o', kick: 'x . . . x . . .', rim: '. . . . . . . o' }, 1.1);
          if (c.last) c.roll('snare', 2, 2, 0.1, 0.4, 4);
        },
        B(add, c) {
          if (c.i < 4) {                                                                                                                         // 살금살금, 별빛이 대답한다
            c.twin('bassoon', -24, 0.45);
            c.pat('pizzi', 'r . r . r . r .', { v: 0.5, oct: 1 }); c.pat('upright', 'r . . . r . . .', { v: 0.4 });
            c.pat('pizzi', '. . 3 . . . 4 .', { v: 0.35, oct: 1 });
            c.chord('halo', 0, 4, 0.2, { oct: 1, n: 2 });
            c.beat({ 'block:84': 'x . . . x . . .', 'block:79': '. . x . . . x .', snap: c.i % 2 ? '. . . . . . x .' : '. . . . . . . .' }, 1.2);
            if (c.i % 2) add('triangle', 2, 0, 0, 0.6);
          } else {                                                                                                                               // 달빛이 비치고 넓게 노래한다
            c.twin('musicbox', 0, 0.5);
            c.chord('strings', 0, 4, 0.15, { oct: 1 });
            c.pat('upright', 'r . f . r . a .', { v: 0.6 });
            c.pat('harp', '1 3 4 5 6 5 4 3', { v: 0.26, d: 1.6 });
            c.beat({ brush: '. . x . . . x .', triangle: 'o . . . . . . .', kick: 'x . . . x . . .' });
          }
          if (c.last) { add('swell', 0, 0, 4, 0.7); c.roll('snare', 1, 3, 0.08, 0.42, 4); c.run('harp', 3, 1, 62, 90, 0.32); }
        },
        A3(add, c) {
          if (c.i === 0) { add('chimes', 0, 0, 0, 0.8); add('crash', 0, 0, 0, 0.35); }
          c.twin('marimba', 0, 0.6); for (const n of c.mel) if (n.d >= 1 && n.m < 85) add('celesta', n.q, n.m + 12, n.d, 0.22, { g: 'mel' });
          c.pat('upright', c.last ? 'r . f . r . r f' : c.i % 2 ? 'r . f . r f a .' : 'r . f . r . f .', { v: 0.65 });
          if (c.i % 2 === 0) add('bassoon', 0, c.at(0).r, 0.4, 0.4), add('bassoon', 2, c.at(2).five, 0.4, 0.36);
          c.pat('pizzi', '. * * . . * * .', { v: 0.26, oct: 1 });
          c.pat('harp', '1 3 5 4 6 4 5 3', { v: 0.14, d: 1.5 });
          c.beat({ kick: 'x . . . x . . .', brush: '. . x . . . x .', snare: '. - . - . - - -', 'block:84': 'x . . . x . . .', triangle: '. . . . o . . .' }, 1.1);
          if (c.last) { c.beat({ 'tom:52': '. . . . . . x .', 'tom:47': '. . . . . . . x' }, 0.6); }
        },
      },
    };
  }

  {
    P.SONGS.stage2 = {
      key: 5,
      score: {
        bpm: 140, swing: 0.15, lead: 'celesta', counter: 'clarinet', wet: 0.18, hall: 0.22, hum: 0.5,
        form: ['I', 'A', 'B',
          { p: 'A', counter: 'strings', end: ['A5 .5 C6 .5 F6 1 Eb6 .5 D6 .5 C6 1', 'D6 .5 C6 .5 A5 .5 F#5 .5 A5 1 R 1', 'B5 .5 D6 .5 F6 1 E6 .5 D6 .5 C6 .5 E6 .5', 'F6 1.5 C6 .5 F5 1 R 1'], endh: ['F/C F7', 'D7', 'G7 C7', 'F6'], endc: ['C5 2 Eb5 2', 'D5 2 C5 2', 'B4 2 Bb4 2', 'A4 2 C5 2'] },
          'C',
          { p: 'A', up: 2, counter: 'strings', level: { mel: 1.1 }, end: ['D6 1.5 A5 .5 F#5 1 R 1', 'Bb5 .5 C6 .5 D6 1 C6 .5 D6 .5 E6 1', 'F6 1 D6 .5 C6 .5 Bb5 1 R 1'], endh: ['D7', 'Gm7 C7', 'F Bb7'], endc: ['C5 3 A4 1', 'G4 2 Bb4 2', 'A4 2 Ab4 2'] }],
        level: { mel: 1.1, cnt: 0.8, back: 1, drum: 1.35 },
        Io: { lead: 'tube', level: { mel: 1.4, back: 1.25 } },
        I: ['F5 2 C5 2', 'Db5 2 Bb4 2', 'C5 2 A4 2', 'G4 2 C5 2'],
        Ih: ['F', 'Bbm6/F', 'F', 'C7sus4 C7'],
        Ap: 'A5 .5 C6 .5',
        A: ['D6 1 C6 .5 A5 .5 G5 .5 A5 1 R .5', 'D6 1 C6 .5 A5 .5 C6 .5 D6 1 R .5', 'F6 1.5 D6 .5 Bb5 1 D6 1', 'F6 1 Db6 .5 Bb5 .5 G5 .5 Bb5 1 R .5', 'A5 .5 C6 .5 F6 1 E6 .5 D6 .5 C6 1', 'D6 1 C6 .5 A5 .5 F#5 .5 A5 1 R .5', 'Bb5 .5 C6 .5 D6 1 C6 .5 D6 .5 E6 1', 'F6 1 D6 .5 C6 .5 F5 1 R 1'],
        Ah: ['F6', 'Dm7:3 G7:1', 'Bb', 'Bbm6', 'F/C', 'D7', 'Gm7 C7', 'F6'],
        Ac: ['C5 3 A4 1', 'A4 3 B4 1', 'D5 3 Bb4 1', 'Db5 3 Bb4 1', 'A4 2 C5 2', 'C5 3 A4 1', 'G4 2 Bb4 2', 'A4 2 C5 2'],
        Bo: { lead: 'strings', counter: 'glock', level: { mel: 0.95, cnt: 1.1 } },
        B: ['D6 1.5 C6 .5 Bb5 1 D6 1', 'Db6 1.5 C6 .5 Bb5 1 G5 1', 'C6 1.5 Bb5 .5 A5 1 C6 1', 'A5 1 F#5 1 C6 2', 'Bb5 1.5 A5 .5 G5 1 Bb5 1', 'B5 1.5 A5 .5 G5 1 B5 1', 'C6 1 D6 1 E6 1 D6 1', 'C6 2 R 2'],
        Bh: ['Bb', 'Bbm6', 'F/A', 'D7', 'Gm7', 'G7', 'C7', 'C7'],
        Bc: ['R 2 F6 .5 D6 .5 R 1', 'R 2 F6 .5 Db6 .5 R 1', 'R 2 F6 .5 C6 .5 R 1', 'R 2 D6 .5 C6 .5 A5 .5 F#5 .5', 'R 2 D6 .5 Bb5 .5 R 1', 'R 2 F6 .5 D6 .5 R 1', 'R 4', 'R 1 G5 .5 Bb5 .5 C6 .5 E6 .5 R 1'],
        Co: { lead: 'musicbox', counter: 'ooh', level: { mel: 1 } },
        C: ['F5 1 A5 1 D6 2', 'E6 1.5 C6 .5 A5 2', 'C6 1 A5 1 F6 2', 'D6 1.5 Bb5 .5 G5 2', 'D6 1 F6 1 D6 1 Bb5 1', 'Db6 1 F6 1 Db6 1 Bb5 1', 'A5 1 C6 1 F6 1 C6 1', 'G5 1 A5 1 C6 1 D6 1'],
        Ch: ['F6', 'Am7', 'Dm7', 'Gm7:2 C7:2', 'Bb', 'Bbm6', 'F/C', 'D7sus4 D7'],
        Cc: ['A4 4', 'C5 2 G4 2', 'A4 4', 'Bb4 2 G4 2', 'Bb4 4', 'Bb4 2 G4 2', 'A4 2 C5 2', 'C5 2 C5 2'],
      },
      arr: {
        I(add, c) {                                                       // 방울 소리와 말발굽, 종이 한 음씩 울리고 눈송이가 내려온다
          if (c.i === 0) add('chimes', 0, 0, 0, 0.8);
          c.beat({ sleighs: 'X o x o X o x o', 'block:84': 'x . . o x . . o', 'block:79': '. . x . . . x .' }, 1.2);
          c.pat('celesta', c.i % 2 ? '. 9 8 7 . 8 7 6' : '. 8 7 6 . 9 8 7', { v: 0.3, d: 1.5 });
          c.chord('ooh', 0, 4, 0.2);
          c.pat('upright', c.last ? 'r . f . r . a .' : 'r . . . f . . .', { v: 0.7 });
          if (c.last) c.run('harp', 2, 2, 60, 84, 0.3, { set: 'C D E F G A Bb' });
        },
        A(add, c) {                                                       // 스윙: 걷는 베이스, 둘째·넷째 박의 피아노와 솔 북
          const big = c.end, h0 = c.hs[0].len;
          c.pat('upright', c.hs.length > 1 ? 'r . f . r . a .' : c.i % 2 ? 'r . f . t . a .' : 'r . t . f . a .', { v: 0.75 });
          for (const q of [1, 3]) c.chord('piano', q, 0.35, 0.2);
          if (c.nth) c.chord('piano', 2.5, 0.25, 0.14);
          if (!big) for (const h of c.hs) c.chord('strings', h.at, h.len, 0.13);
          c.beat({ sleighs: c.nth === 1 ? 'x . o . x . o .' : 'x o x o x o x o', kick4: 'x . . . o . . .', brush: '. . x . . . x .' });
          if (!big) c.beat({ ride: 'x . x o x . x o' });
          c.twin('glock', 0, 0.45);
          const say = c.nth ? 'brass' : 'aah', v = c.nth ? 0.26 : 0.24;                       // 합창(다음에는 금관)이 가락의 빈칸에서 대답한다
          if (c.last) { c.chord(say, 3, 0.4, v, { n: 3 }); c.chord(say, 3.5, 0.4, v, { n: 3 }); } else if (c.i % 2 && c.i < 6) c.chord(say, 3.5, 0.4, v, { n: 3 });
          if (c.nth) c.beat({ snap: '. . x . . . x .' }, 0.8);
          if (big) {
            c.beat({ claps: '. . x . . . x .', tamb: '. o . o . o . o' }, 0.75); c.chord('aah', 0, h0, 0.16, { n: 3 }); c.twin('strings', -12, 0.4, 1);
            if (c.i % 2 === 0) add('tube', 0, c.at(0).tones[0] + (c.at(0).tones[0] > 7 ? 60 : 72), 3, 0.35);
          }
          if (c.i === 0) add('crash', 0, 0, 0, c.pi === 1 ? 0.3 : 0.45);
          if (c.last) c.beat({ snare: '. . . . . . x o o' }, 0.35);
        },
        B(add, c) {                                                       // 현악이 노래하고 말발굽이 달린다
          c.pat('upright', c.i % 2 ? 'r . f . r . a .' : 'r . f . R . f .', { v: 0.75 });
          c.pat('pizzi', '. 4 5 6 . 6 5 4', { v: 0.6 });
          c.chord('ooh', 0, 4, 0.12);
          c.beat({ sleighs: 'x . o . x . o .', 'block:84': 'x . . o x . . o', 'block:79': '. . x . . . x .', kick4: 'x . . . o . . .', brush: '. . x . . . x .' });
          if (c.last) { add('swell', 0, 0, 4, 0.5); c.roll('snare', 2, 2, 0.1, 0.35, 3); }
        },
        C(add, c) {                                                       // 고요한 밤: 오르골과 합창, 멀리서 종. 뒤로 갈수록 다시 차오른다
          const rise = c.i > 3;
          c.pat('harp', '1 3 5 6 7 6 5 3', { v: 0.28, d: rise ? 1.2 : 2 });
          c.pat('upright', rise ? 'r . . . f . a .' : 'r - - - - - - -', { v: 0.65 });
          if (c.i % 2 === 0) add('tube', 0, c.at(0).tones[0] + (c.at(0).tones[0] > 7 ? 60 : 72), 4, 0.35);
          c.beat({ sleighs: rise ? 'x . o . x . o .' : 'o . . . o . . .' }, 0.9);
          if (c.i === 0) add('chimes', 0, 0, 0, 0.7);
          if (rise) { c.chord('strings', 0, 4, 0.1 + 0.03 * (c.i - 4)); c.beat({ kick4: 'x . . . o . . .', brush: '. . . . x . . .' }); }
          if (c.last) { add('swell', 0, 0, 4, 0.6); c.beat({ 'tom:55': '. . . . x o . .', 'tom:50': '. . . . . . x x' }, 0.6); c.run('harp', 2, 2, 62, 90, 0.3); }
        },
      },
    };
  }

  {
    P.SONGS.stage3 = {
      key: 2,
      score: {
        bpm: 126, swing: 0.02, form: 'I A B C E', lead: 'steelpan', counter: 'trumpet', wet: 0.14, hum: 0.4,
        level: { mel: 1.1, cnt: 0.75, back: 1, drum: 0.95 },
        I: ['A5* 1.5 F#5 .5 A5 .5 D6 1.5', 'B5* 1.5 G5 .5 B5 .5 D6 1.5', 'A5 .5 F#5 .25 A5 .25 B5 .5 A5 1 F#5 .5 A5 1', 'C#6 .75 B5 .75 A5 .5 E5 .5 R 1.5'],
        Ih: ['D', 'G', 'D', 'A7'],
        A: ['A5 .5 F#5 .25 A5 .25 B5 .5 A5 1 F#5 .5 A5 1', 'D6 .5 B5 .25 D6 .25 E6 .5 D6 1 B5 .5 D6 1', 'D6 .75 B5 .75 A5 .5 F#5 .5 A5 .5 B5 1', 'C#6 .75 B5 .75 A5 .5 E5 1 R 1', 'A5 .5 F#5 .25 A5 .25 B5 .5 D6 1 B5 .5 A5 1', 'B5 .75 D6 .75 E6 .5 D6 .5 B5 .5 G5 1', 'E5 .5 G5 .5 B5 .5 D6 .5 C#6 .75 B5 .75 A5 .5', 'D6 .75 A5 .75 B5 .5 D6 1 R 1'],
        Ah: ['D', 'G', 'Bm', 'A', 'D', 'G', 'Em7 A', 'D'],
        Bo: { lead: 'whistle' },
        B: ['D6 1.5 B5 .5 G5 1 B5 1', 'E6 1.5 C#6 .5 A5 1 C#6 1', 'E6 .75 C#6 .75 A5 .5 C#6 2', 'D6 1.5 C#6 .5 B5 1 R 1', 'D6 1.5 E6 .5 D6 1 B5 1', 'C#6 1.5 B5 .5 A5 1 E6 1', 'F#6 1.5 E6 .5 D6 1 A5 1', 'C#6 .5 D6 .5 E6 1 R 2'],
        Bh: ['G', 'A', 'F#m7', 'Bm', 'G', 'A', 'D', 'A7'],
        Co: { lead: 'marimba', level: { mel: 1.05, back: 0.85, drum: 0.95 } },
        C: ['B4 .5 D5 .5 F#5 .5 A5 .75 F#5 .25 D5 .5 F#5 1', 'B4 .5 D5 .5 G5 .5 B5 .75 G5 .25 D5 .5 G5 1', 'A4 .5 D5 .5 F#5 .5 A5 .75 F#5 .25 D5 .5 A5 1', 'C#5 .5 E5 .5 A5 .5 C#6 .75 A5 .25 E5 .5 A5 1', 'D6 .5 B5 .5 A5 .5 F#5 .75 A5 .25 B5 .5 F#5 1', 'D6 .5 B5 .5 G5 .5 D5 .75 G5 .25 B5 .5 D6 1', 'E6 .5 D6 .5 B5 .5 G5 .5 B5 .5 D6 .5 E6 1', 'A5 .5 A5 .5 B5 .5 B5 .5 C#6 .5 C#6 .5 E6 1'],
        Ch: ['Bm7', 'G', 'D', 'A', 'Bm7', 'G', 'Em7', 'A7sus4 A7'],
        Eo: { level: { mel: 1.2, back: 1.25 } },
        E: ['A5 .5 F#5 .25 A5 .25 B5 .5 A5 1 F#5 .5 A5 1', 'D6 .5 B5 .25 D6 .25 E6 .5 D6 1 B5 .5 D6 1', 'D6 .75 B5 .75 A5 .5 F#5 .5 A5 .5 B5 1', 'C#6 .75 B5 .75 A5 .5 E5 1 R 1', 'A5 .5 F#5 .25 A5 .25 B5 .5 D6 .5 E6 .5 D6 .5 A5 1', 'B5 .75 D6 .75 E6 .5 D6 .5 B5 .5 D6 1', 'B5 .5 D6 .5 E6 .5 G5 .5 C#6 .75 E6 .75 C#6 .5', 'D6 1.5 E6 .5 D6 1 R 1', 'D6 .5 B5 .25 D6 .25 E6 .5 D6 1 R 1.5', 'C#6 .5 A5 .25 C#6 .25 D6 .5 E6 1 R 1.5', 'D6 .5 B5 .5 A5 .5 F#5 .5 A5 .75 B5 .75 C#6 .5', 'D6 1 R 1 E6 .5 C#6 .5 A5 .5 G5 .5'],
        Eh: ['D', 'G', 'Bm', 'A', 'D', 'G', 'Em7 A', 'D', 'G', 'A', 'Bm:2 A:2', 'D A7'],
        Ec: ['R 1.5 D5 .5 F#5 1 D5 1', 'R 1.5 G5 .5 B5 1 G5 1', 'R 2 D5 .5 F#5 .5 D5 1', 'R 3 E5 .5 A5 .5', 'F#5 1.5 D5 .5 F#5 1 D5 1', 'G5 1.5 B5 .5 G5 1 G5 1', 'G5 1 E5 1 E5 1 A5 1', 'F#5 1 A5 1 F#5 1 R 1', 'R 2.5 G5 .5 A5 .5 B5 .5', 'R 2.5 E5 .5 A5 .5 B5 .5', 'F#5 1 D5 1 E5 1 A5 1', 'F#5 1 R 3'],
      },
      arr: {
        I(add, c) {                                                       // 파도가 한 번 밀려오고 스틸팬을 떨어 치며 시작
          if (c.i === 0) { add('wave', 0, 0, 0, 2.2); add('crash', 0, 0, 0, 0.4); }
          for (const [q, dir] of [[0, 1], [1, 1], [1.5, -1], [2.5, -1], [3, 1], [3.5, -1]]) c.strum('ukulele', q, 0.4, 0.3, dir);
          c.pat('synbass', 'r . . r . . f . r . . . . . . .', { v: 0.5 });
          c.beat({ claps: '. . x . . . x .', maraca: 'o x o x o x o x', 'conga:262': '. . . . . . x x', 'conga:200': '. . . x . . . .' });
          if (c.i > 1) c.beat({ kick4: 'x . x . x . x .' });
          if (c.last) { c.chord('brass', 2.5, 0.3, 0.25); c.chord('brass', 3, 0.3, 0.28); c.chord('brass', 3.5, 0.4, 0.3); c.beat({ 'tom:57': '. . . . . . . . . . . . x x . .', 'tom:50': '. . . . . . . . . . . . . . x x' }, 0.7); }
        },
        A(add, c) {
          const low = c.i % 2 ? 'r . . r . . f . r . . R . . a .' : c.at(1.5).r > 50 ? 'r . . r . . f . r . . f . . r .' : 'r . . r . . R . r . . f . . r .';
          c.pat('synbass', low, { v: 0.5 }); c.pat('marimba', low.replace('a', '.'), { v: 0.22, oct: 1 });                                  // 전화기에서도 들리게 베이스를 마림바가 한 옥타브 위로 겹친다
          for (const [q, dir] of [[0, 1], [1, 1], [1.5, -1], [2.5, -1], [3, 1], [3.5, -1]]) c.strum('ukulele', q, 0.4, 0.26, dir);
          c.beat({ kick4: 'x...x...x...x...', claps: '....x.......x...', ohat: '..o...o...o...o.', maraca: '-.o--.o--.o--.oo', 'conga:262': '......x.......xx', 'conga:200': '...........o....' });
          if (c.i === 3 || c.last) { c.chord('brass', 3, 0.25, 0.28); c.chord('brass', 3.5, 0.35, 0.3); }
          if (c.i > 3) c.under('steelpan', 0.35, 0.5);                                     // 뒤의 네 마디는 스틸팬 둘이서
          if (c.i === 0) add('crash', 0, 0, 0, 0.5);
          if (c.last) c.beat({ 'tom:57': '............xx..', 'tom:52': '..............xx' }, 0.7);
        },
        B(add, c) {                                                       // 휘파람: 기타가 뜯고 킥은 반으로
          c.pat('guitar', '1 3 4 5 3 4 5 4', { v: 0.32, d: 1.5 });
          c.pat('synbass', 'r - - - - - r . f - - - . . a .', { v: 0.5 });
          c.chord('warm', 0, 4, 0.16);
          c.beat({ kick4: 'x.....x.x.......', rim: '....x.......x..o', maraca: 'o.x.o.x.o.x.o.x.', 'conga:262': '......o.......xx' });
          if (c.i % 4 === 3) c.run('steelpan', 3, 1, 74, 88, 0.3);
          if (c.i > 5) c.roll('snare', 0, c.last ? 3.5 : 4, c.last ? 0.25 : 0.1, c.last ? 0.45 : 0.22, c.last ? 4 : 2);
          if (c.last) { add('swell', 0, 0, 4, 0.6); c.chord('brass', 2.5, 0.25, 0.22); c.chord('brass', 3, 0.25, 0.26); c.chord('brass', 3.5, 0.3, 0.3); }
        },
        C(add, c) {                                                       // 모래밭 북 잔치: 마림바와 콩가, 점점 쌓인다
          const n = c.i >> 1;
          if (c.i === 0) add('wave', 0, 0, 0, 2.2);
          c.beat({ 'conga:200': 'x..x..o...x.....', 'conga:262': '....x..x....x.xx', maraca: 'o-x-o-x-o-x-o-x-', kick4: n ? 'x...x...x...x...' : 'x.......x.......' });
          c.pat('synbass', 'r . . . . . r . . . f . r . . .', { v: 0.5 });
          c.pat('pan', n % 2 ? '. . . * . . * . . . . * . . * .' : '. . . * . . . . . . . * . . * .', { v: 0.26, oct: 1, d: 0.8 });
          if (n) c.beat({ snap: '....x.......x...' });
          if (n) for (const q of [0.5, 1.5, 2.5, 3.5]) c.strum('ukulele', q, 0.3, n > 1 ? 0.28 : 0.24, -1);
          if (n > 1) c.beat({ claps: '....x.......x...' }, 0.8);
          if (n > 1) c.chord('warm', 0, 4, 0.12);
          if (n > 2) c.roll('snare', 0, c.last ? 3.5 : 4, c.last ? 0.25 : 0.1, c.last ? 0.5 : 0.25, c.last ? 4 : 2);
          if (c.last) { add('swell', 0, 0, 4, 0.7); c.beat({ 'tom:57': '........xx......', 'tom:52': '..........xx....', 'tom:47': '............xxx.' }, 0.6); }
        },
        E(add, c) {                                                       // 모두 함께: 금관 화음, 트럼펫의 둘째 가락, 소카 북
          const tag = c.i > 7, low = c.i % 2 ? 'r . . r . . f . r . . R . . a .' : 'r . . r . . f . r . . r . . a .';
          c.pat('synbass', low, { v: 0.5 }); c.pat('marimba', low.replace('a', '.'), { v: 0.22, oct: 1 });
          for (const q of [0.5, 1.5, 2.5, 3.5]) c.strum('ukulele', q, 0.3, 0.3, -1);
          c.under('steelpan', 0.45, 0.5);
          for (const q of [0, 0.75, 1.5]) c.chord('saws', q, 0.35, 0.11);
          for (const q of [2, 2.75, 3.5]) if (!(c.last && q > 2.8)) c.chord('saws', q, 0.35, 0.11);
          c.beat({ kick4: 'x...x...x...x...', claps: '....x.......x...', snare: '...o..o....o..o.', ohat: '..x...x...x...x.', maraca: '-.o--.o--.o--.oo', 'conga:262': '......x.......xx' }, 1.05);
          if (!tag && c.i % 2) { c.chord('brass', 3, 0.25, 0.28); c.chord('brass', 3.5, 0.35, 0.3); }
          if (tag && c.i < 10) { c.chord('brass', 2.5, 0.25, 0.26); c.chord('brass', 3, 0.25, 0.28); c.chord('brass', 3.5, 0.35, 0.3); }
          if (c.i === 0 || c.i === 8) add('crash', 0, 0, 0, 0.6);
          if (c.last) { c.chord('brass', 0, 0.4, 0.3); c.beat({ 'tom:57': '........xx..x...', 'tom:50': '..........xx..xx' }, 0.7); add('swell', 1, 0, 3, 0.5); }
        },
      },
    };
  }

  {
    P.SONGS.stage4 = {
      key: -2,
      score: {
        bpm: 148, swing: 0.05, lead: 'toy', counter: 'strings', wet: 0.14, hall: 0.12, hum: 0.35, level: { mel: 1.1, cnt: 0.8, back: 0.9, drum: 1 },
        form: ['I', 'A', 'B', { p: 'A', end: ['G5. .5 G5. .5 R .5 C6 .5 Eb6 1 D6 .5 C6 .5', 'F6 .5 Eb6 .5 R .5 C6 .5 A5 1 C6 1', 'D6. .5 D6. .5 Bb5. .5 Bb5. .5 F5 .5 G5 .5 Bb5 1', 'D6 .5 C6. .5 R .5 Bb5 1.5 R 1'] }, 'C', 'A2'],
        Io: { level: { mel: 1.4, back: 1.35, drum: 1.1 } },
        I: ['Eb6 .5 Bb5 .5 G5 .5 Bb5 .5 R 2', 'F6 .5 C6 .5 A5 .5 C6 .5 R 2', 'D6 .5 A5 .5 F5 .5 A5 .5 D6 .5 F6 .5 D6 .5 A5 .5', 'Bb5. .5 Bb5. .5 R .5 D6 .5 F6 1 R 1'],
        Ih: ['Eb', 'F', 'Dm7', 'Gm7:2 F7:2'],
        Ao: { level: { mel: 1.25 } },
        A: ['G5. .5 G5. .5 R .5 Bb5 .5 Eb6 1 Bb5 1', 'C6. .5 C6. .5 R .5 A5 .5 F5 1 R 1', 'F5. .5 F5. .5 R .5 A5 .5 D6 1 A5 1', 'Bb5. .5 Bb5. .5 R .5 G5 .5 D5 1 R 1', 'G5. .5 G5. .5 R .5 C6 .5 Eb6 1 D6 .5 C6 .5', 'D6 .5 C6 .5 R .5 A5 .5 C6 1 F6 1', 'D6. .5 D6. .5 Bb5. .5 Bb5. .5 F5 .5 G5 .5 Bb5 1', 'C6 .5 D6. .5 R .5 Bb5 1.5 R 1'],
        Ah: ['Eb', 'F', 'Dm7', 'Gm7', 'Cm7', 'F7', 'Bb', 'Bb'],
        Bo: { lead: 'soft', level: { mel: 0.66 } },
        B: ['G5 1 A5 .5 Bb5 1 A5 .5 G5 1', 'Bb5>Eb6 1.5 D6 .5 Bb5 1 G5 1', 'F5 1 G5 .5 Bb5 1 C6 .5 D6 1', 'C6 2 A5 .5 F5 .5 R 1', 'G5 1 A5 .5 Bb5 1 A5 .5 G5 1', 'Bb5>Eb6 1.5 F6 .5 Eb6 1 Bb5 1', 'C6 1 Eb6 .5 G5 1 Bb5 .5 C6 1', 'A5 .5 C6 .5 Eb6 .5 C6 .5 F6 1 R 1'],
        Bh: ['Gm7', 'Eb', 'Bb', 'F', 'Gm7', 'Eb', 'Cm7', 'F7'],
        Bc: ['R 4', 'R 4', 'R 4', 'R 4', 'Bb4 2 D5 2', 'G4 2 Bb4 2', 'C5 2 Eb5 2', 'A4 2 C5 2'],
        Co: { lead: 'kalimba', level: { mel: 1.25 } },
        C: ['R .5 G5 .5 Bb5 .5 G5 .5 Eb6 1 Bb5 1', 'R .5 G5 .5 Bb5 .5 G5 .5 Db6 1 Bb5 1', 'R .5 F5 .5 Bb5 .5 F5 .5 D6 1 Bb5 1', 'D6 1.5 B5 .5 G5 1 B5 1', 'R .5 G5 .5 C6 .5 G5 .5 Eb6 1 C6 1', 'Eb6 1.5 C6 .5 A5 1 C6 1', 'D6 1 A5 1 B5 1 D6 1', 'Eb6 1 C6 1 A5 .5 C6 .5 D6 .5 Eb6 .5'],
        Ch: ['Eb', 'Edim7', 'Bb/F', 'G7', 'Cm7', 'F7', 'Dm7 G7', 'Cm7 F7'],
        A2o: { level: { mel: 1.35, cnt: 0.8, back: 1.05, drum: 1.12 } },
        A2: ['G5. .5 G5. .5 R .5 Bb5 .5 Eb6 1 Bb5 1', 'C6. .5 C6. .5 R .5 A5 .5 F5 1 A5 .5 C6 .5', 'F5. .5 F5. .5 R .5 A5 .5 D6 1 A5 1', 'Bb5. .5 Bb5. .5 R .5 G5 .5 D5 1 G5 .5 Bb5 .5', 'G5. .5 G5. .5 R .5 C6 .5 Eb6 1 G6 1', 'F6 .5 Eb6 .5 R .5 C6 .5 A5 1 C6 1', 'D6. .5 D6. .5 F6. .5 F6. .5 D6 .5 C6 .5 Bb5 1', 'C6 .5 D6. .5 R .5 Bb5 1.5 R 1'],
        A2h: ['Eb', 'F', 'Dm7', 'Gm7', 'Cm7', 'F7', 'Bb', 'Bb:3 F7:1'],
        A2c: ['Eb5 2 Bb4 2', 'C5 3 A4 1', 'D5 2 A4 1 C5 1', 'D5 2 Bb4 2', 'G4 1 Bb4 1 C5 1 Eb5 1', 'Eb5 2 C5 1 A4 1', 'Bb4 2 D5 1 F5 1', 'D5 3 A4 1'],
      },
      arr(add, c) {
        const bounce = (s, v) => { const w = s.split(' '); w.forEach((k, j) => { const r = c.at(j / 2).r, hi = r + 12 > 62 ? r + 7 : r + 12; if (k !== '.') add('synbass', j / 2, k === 'o' ? r : k === 'f' ? r + 7 : hi, 0.36, v * (k === 'o' ? 0.68 : 1)); }); };
        const pops = (...l) => l.forEach(([q, f, v]) => add('pop', q, f, 0, v || 1.6));
        const shine = (v) => c.mel.forEach((n) => { if (n.m < 85) add('celesta', n.q, n.m + 12, n.d, v * n.v, { g: 'mel' }); });
        const p = c.part, i = c.i;
        if (p === 'I') {
          if (i < 2) pops([2, 480], [2.5, 580], [3, 700], [3.5, 850]);
          bounce(i < 3 ? 'o . . O o . O .' : 'o . o . o O o O', 0.7);
          c.pat('saws', i < 2 ? '. . * . . * . .' : i < 3 ? '. * . * . * . *' : '. . * . . . . .', { v: 0.11, d: 0.6 });
          c.beat({ kick4: i < 2 ? 'x . . . x . . .' : 'x . x . x . x .', claps: c.last ? '. . x . . x x x' : '. . x . . . x .', hat: '. x . x . x . x' });
          if (i === 0) add('boing', 0, 51, 0.8, 0.8);
          if (c.last) { c.run('celesta', 2.5, 1.4, 67, 91, 0.2); c.roll('snare', 2, 2, 0.12, 0.4, 4); }
        }
        if (p === 'A') {
          const two = c.nth > 0;
          c.twin('xylo', 0, 0.3);
          bounce(two ? 'o O . O o O f O' : i % 2 ? 'o O . O o . f O' : 'o O . O o O . O', 0.75);
          c.pat('saws', '. * . * . * . *', { v: 0.12, d: 0.55 });
          c.beat({ kick4: 'x . x . x . x .', claps: '. . x . . . x .', hat: two ? '- x - x - x - x' : '. x . x . x . x' });
          if (two) { c.pat('kalimba', '4 5 4 6 5 7 6 4', { v: 0.18, d: 1.2 }); shine(0.24); }
          if (i === 1 || i === 3) pops([3, 560], [3.5, 760]);
          if (c.last) { pops([3, 520], [3.25, 620], [3.5, 740], [3.75, 880]); add('boing', 3, 46, 0.8, 0.8, { to: 58 }); }
        }
        if (p === 'B') {
          bounce(i % 2 ? 'o . . O . . o O' : 'o . . O . O . .', 0.72);
          c.pat('marimba', '. . * . . * * .', { v: 0.2, oct: 1, d: 0.7 });
          c.pat('pizzi', i % 2 ? '. . 5 . 6 . 5 .' : '. . 4 . 5 . 6 .', { v: 0.34, d: 0.6 });
          c.beat({ kick4: 'x . . o x . . .', snap: '. . x . . . x .', maraca: 'o - x - o - x -' });
          if (i % 4 === 3) pops([3, 500], [3.5, 660]);
          if (i > 3) c.chord('warm', 0, 4, 0.16, { oct: 1 });
          if (c.last) { add('swell', 0, 0, 4, 0.6); c.beat({ claps: '. . . . x . x x' }, 0.9); }
        }
        if (p === 'C') {
          for (const h of c.hs) { add('synbass', h.at, h.r, h.len * 0.4, 0.75); add('synbass', h.at + h.len * 0.75, h.r > 50 ? h.r + 7 : h.r + 12, 0.35, 0.6); c.chord('halo', h.at, h.len, 0.26, { oct: 1 }); }
          c.pat('celesta', '. . . . 7 6 8 7', { v: 0.13, d: 1 });
          c.beat({ kick4: i % 2 ? 'x . . . . o . .' : 'x . . . . . . .', claps: '. . . . x . . .', triangle: '. . . . . . o .' });
          pops([0, 460], [1.5, i % 2 ? 640 : 560, 1.2], [3.5, i % 2 ? 760 : 680, 1.2]);
          if (i > 5) c.beat({ snare: 'o . o . o . o .', kick4: 'x . x . x . x .' }, 0.8);
          if (c.last) { add('swell', 0, 0, 4, 0.8); c.roll('snare', 2, 2, 0.2, 0.55, 4); }
        }
        if (p === 'A2') {
          if (i === 0) { add('crash', 0, 0, 0, 0.5); add('chimes', 0, 0, 0, 0.7); }
          bounce(i % 2 ? 'o O f O o O f O' : 'o O . O o O f O', 0.78);
          c.pat('saws', '. * . * . * . *', { v: 0.1, d: 0.6 }); c.pat('saws', '. * . * . * . *', { v: 0.07, d: 0.6, oct: 1 });
          c.twin('celesta', 0, 0.45); c.under('xylo', 0.4, 0.5);
          c.pat('kalimba', '4 5 4 6 5 7 6 4', { v: 0.18, d: 1.2 });
          for (const h of c.hs) c.chord('warm', h.at, h.len, 0.14, { oct: 1 });
          c.beat({ kick4: 'x . x . x . x .', claps: '. . x . . . x .', hat: '- x - x - x - x', tamb: '. o . o . o . o' });
          if (i % 2) pops([1, 520], [1.5, 700]);
          if (c.last) { pops([3, 880], [3.25, 740], [3.5, 620], [3.75, 520]); c.beat({ 'tom:57': '. . . . . . x .', 'tom:52': '. . . . . . . x' }, 0.6); }
        }
      },
    };
  }

  {
    const pads = (c, ins, v, o) => c.hs.forEach((h) => c.chord(ins, h.at, h.len, v, o));      // 화음마다 받친다
    P.SONGS.stage5 = {
      key: -3,
      score: {
        bpm: 110, lead: 'synlead', counter: 'strings', wet: 0.32, hall: 0.18, hum: 0.3,
        level: { mel: 1, cnt: 0.75, back: 1, drum: 1 },
        form: ['I', 'A', 'B', 'C', { p: 'A', up: 2, lead: 'whistle', counter: 'aah', end: ['C#6 1.5 E6 .5 C#6 1 A5 1', 'D6 3 R 1'], endh: ['F#m7', 'D7sus4:2 D:2'], endc: ['E5 4', 'G4 2 F#4 2'], level: { cnt: 0.9, mel: 1.3, back: 1.2, drum: 1.3 } }],
        Io: { lead: 'fmbell', level: { mel: 2, back: 0.85 } },
        I: ['R 2 B5 1 C#6 1', 'D#6 3 R 1', 'R 2 B5 1 A5 1', 'E5 3 R 1'],
        Ih: ['A', 'B/A', 'D/A', 'E7sus4'],
        Ao: { level: { mel: 1.1, cnt: 0.7, back: 0.8 } },
        A: ['E5 1.5 A5 .5 B5 1 C#6 1', 'D#6 1.5 C#6 .5 B5 2', 'E5 1.5 G#5 .5 B5 1 C#6 1', 'A5 3 R 1', 'E5 1 A5 .5 B5 .5 C#6 1 E6 1', 'D#6 1.5 E6 .5 D#6 .5 C#6 .5 B5 1', 'C#6 1.5 B5 .5 A5 1 F#5 1', 'B5 3 R 1'],
        Ah: ['A', 'B/A', 'C#m7', 'D', 'A', 'B/A', 'F#m7', 'E7sus4:2 E:2'],
        Ac: ['R 4', 'F#5 4', 'E5 4', 'F#5 2 E5 1 D5 1', 'C#5 4', 'F#5 4', 'E5 4', 'A4 2 G#4 2'],
        Bo: { level: { mel: 1.15, cnt: 0.8 } },
        Bp: 'G#5 .5 B5 .5',
        B: ['C6 .75 C6 .75 D6 .5 C6 1 A5 1', 'D6 .75 D6 .75 E6 .5 D6 1 B5 1', 'C#6 .75 E6 .75 C#6 .5 B5 1 A5 1', 'C#6 3 A5 .5 B5 .5', 'C6 .75 C6 .75 D6 .5 C6 1 A5 1', 'D6 .75 D6 .75 E6 .5 D6 1 B5 1', 'D6 .75 B5 .75 A5 .5 F#5 1 A5 1', 'B5 2 E6 2'],
        Bh: ['F', 'G', 'A', 'F#m7', 'F', 'G', 'Bm7', 'E7sus4:2 E:2'],
        Bc: ['A4 4', 'B4 4', 'A4 2 E4 2', 'F#4 2 A4 2', 'F4 2 A4 2', 'G4 2 B4 2', 'F#4 2 A4 2', 'A4 2 G#4 2'],
        Co: { lead: 'musicbox', counter: 'cello', level: { mel: 1.08, cnt: 0.8 } },
        C: ['C5 .5 F5 .5 A5 .5 F5 .5 C6 1 A5 1', 'D5 .5 F5 .5 A5 .5 F5 .5 D6 1 A5 1', 'Bb5 .5 D6 .5 Bb5 .5 G5 .5 F5 1 D5 1', 'E5 .5 G5 .5 C6 2 R 1', 'C5 .5 F5 .5 A5 .5 F5 .5 C6 1 D6 .5 C6 .5', 'A5 1 F5 .5 G5 .5 A5 2', 'Bb5 1 D6 1 F6 2', 'E6 2 D6 1 B5 1'],
        Ch: ['F', 'Dm7', 'Gm7', 'C', 'F', 'Dm7', 'Gm7', 'E7sus4:2 E7:2'],
        Cc: ['A3 2 C4 2', 'F4 2 C4 2', 'D4 2 Bb3 2', 'C4 2 G3 2', 'A3 2 C4 2', 'F4 4', 'D4 2 G4 2', 'E4 2 G#4 2'],
      },
      arr: {
        I(add, c) {
          pads(c, 'warm', 0.5);
          c.pat('arp', '1 3 5 6 5 3 4 3 1 3 5 6 7 6 5 3', { v: 3.4, oct: 1 });
          c.pat('synbass', 'r - - - - - r -', { v: 0.6 });
          if (c.i === 0) add('chimes', 0, 0, 0, 1);
          c.beat({ kick4: c.i < 2 ? 'x...x...' : 'x.x.x.x.', maraca: '..o...o.' }, 0.9);
          if (c.last) { add('swell', 0, 0, 4, 0.7); c.roll('snap', 3, 1, 0.3, 0.8, 4); }
        },
        A(add, c) {
          const up = c.up > 0;
          c.pat('arp', c.i % 2 ? '5 4 3 2 3 4 5 6 5 4 3 2 3 4 5 4' : '1 2 3 4 5 4 3 2 1 2 3 4 5 6 5 4', { v: up ? 3.6 : 3, oct: 1 });
          if (up) {                                                       // 마지막 도막: 두 반음 위, 넓은 화음이 엇박으로 숨 쉰다
            for (const q of [0.5, 1.5, 2.5, 3.5]) c.chord('saws', q, 0.42, 0.17);
            c.pat('synbass', c.at(0).r > 49 ? 'r . r f r . r f' : 'r . r R r . r R', { v: 0.75 });
            c.beat({ kick4: 'x...x...x...x...', claps: '....x.......x...', ohat: '..x...x...x...x.', maraca: 'o-o-o-o-o-o-o-o-' }, 1);
            c.twin('fmbell', 0, 0.3, 1); c.under('synlead', 0.3, 1);
            if (c.i === 0 || c.i === 4) add('crash', 0, 0, 0, 0.7);
            if (c.last) { c.run('harp', 2, 2, 88, 52, 0.4); add('swell', 0, 0, 4, 0.5); }
          } else {
            pads(c, 'warm', 0.6, { n: 3 });
            c.pat('synbass', c.i === 6 ? 'r - . r - . r f' : 'r - . r - . r a', { v: 0.7 });
            c.beat({ kick4: 'x...x...x...x...', snap: '....x.......x...', maraca: '..o...o...o...o.' }, 0.9);
            if (c.i === 3) { add('fmbell', 3, 88, 1, 0.2); add('fmbell', 3.5, 93, 1, 0.16); }
            if (c.last) c.beat({ 'tom:57': '..........x.....', 'tom:52': '............x.x.' }, 0.8);
          }
        },
        B(add, c) {
          if (c.i === 0) add('crash', 0, 0, 0, 0.6);
          c.pat('arp', '1 2 3 1 2 3 2 3 4 2 3 4 3 4 5 3', { v: 3.4, oct: 1 });
          for (const q of [0, 0.75, 1.5, 2.5, 3.25]) c.chord('saws', q, 0.4, q ? 0.13 : 0.17);
          c.pat('synbass', c.at(0).r > 49 ? 'r . . r . . r . r . f . r . r a' : 'r . . r . . r . r . R . r . r a', { v: 0.75 });
          c.beat({ kick4: 'x..x..x.x...x...', snare: '....o.......o...', ohat: '..x...x...x...x.', maraca: 'o-o-o-o-o-o-o-o-' }, 0.85);
          if (c.last) { c.roll('snare', 2, 2, 0.12, 0.5, 4); add('swell', 0, 0, 4, 0.8); }
        },
        C(add, c) {                                                       // 북이 멎고 떠다닌다
          pads(c, 'halo', 0.5, { n: 2 });
          c.pat('epiano', c.i % 2 ? '1 . 3 . 5 . 4 .' : '1 . 3 . 4 . 6 .', { v: 0.32, d: 2 });
          c.pat('synbass', 'r - - - - - f -', { v: 0.7 });
          if (c.i > 3) c.pat('arp', '1 2 3 5 6 5 3 2 1 2 3 5 6 5 3 2', { v: 2 + c.i * 0.25, oct: 1 });
          if (c.i % 2) { add('fmbell', 2.5, c.stack(2)[7], 1, 0.16); add('fmbell', 3.25, c.stack(2)[8], 1, 0.13); }
          c.beat(c.i < 4 ? { kick4: 'x.......', rim: '....x...' } : { kick4: 'x...x...', rim: '....x..o', maraca: '-o-o-o-o' }, 0.8);
          if (c.last) { add('swell', 0, 0, 4, 0.9); c.roll('snare', 1, 3, 0.08, 0.45, 4); }
        },
      },
    };
  }

  {
    const pads = (c, ins, v, o) => c.hs.forEach((h) => c.chord(ins, h.at, h.len, v, o));      // 화음마다 받친다
    const glitter = (add, c, q) => { const s = c.at(q).vo.map((m) => m + 36); [2, 1, 2, 0, 1, 0].forEach((k, j) => add('bell', q + j / 2, s[k], 0.5, 0.3 - j * 0.03)); };
    const ring = (c) => (c.hs[1] || c.i === { A: 5, B: 0, C: 6, D: 5 }[c.part] ? 1.3 : 2.5);      // 다음 화음과 부딪칠 때는 하프를 일찍 놓는다
    P.SONGS.secret = {
      key: 1,
      score: {
        bpm: 168, beats: 6, acc: 3, lead: 'celesta', counter: 'cello', echo: 1.5, wet: 0.34, hall: 0.3, hum: 0.4,
        level: { mel: 1.35, cnt: 0.5, back: 0.85, drum: 1.6 },
        form: ['I', 'A', 'B', 'C', { p: 'D', counter: 'violin', level: { mel: 1.1, cnt: 1.1, back: 1.15, drum: 1.15 } }],
        I: ['R 3 F5 1 Ab5 1 Db6 1', 'E6 3 Eb6 3'],
        Ih: ['Dbadd9', 'Aadd9:3 Ab7sus4:3'],
        A: ['F5 2 Ab5 1 Eb6 3', 'Db6 2 C6 1 Ab5 3', 'Db5 1 E5 1 A5 1 B5 3', 'A5 2 Ab5 1 E5 3', 'Bb5 2 Ab5 1 Gb5 2 Bb5 1', 'Db6 1 Eb6 1 Db6 1 A5 3', 'C6 2 Ab5 1 F5 2 Ab5 1', 'Bb5 2 Db6 1 Eb6 3'],
        Ah: ['Dbadd9', 'Db', 'Aadd9', 'A', 'Gb', 'Gbm6', 'Fm7:3 Bbm7:3', 'Ebm7:3 Ab7sus4:3'],
        Ac: ['Ab4 6', 'F4 6', 'E4 6', 'Db4 6', 'Db4 3 Gb4 3', 'Gb4 6', 'Ab4 3 F4 3', 'Gb4 3 Eb4 3'],
        Bo: { lead: 'violin', level: { mel: 0.6, cnt: 1.3 } },
        B: ['Gb5 2 Bb5 1 Db6 3', 'C6 3 Eb6 1 C6 1 Ab5 1', 'Ab5 2 Db6 1 Eb6 3', 'Db6 3 Ab5 1 Bb5 1 F5 1', 'Gb5 1 Bb5 1 Db6 1 Eb6 2 Db6 1', 'Db6 2 Ab5 1 F5 3', 'Gb5 1 Ab5 1 Bb5 1 Db6 2 Bb5 1', 'Eb6 3 C6 3'],
        Bh: ['Gb', 'Ab/Gb', 'Dbadd9/F', 'Bbm7', 'Gb', 'Db/F', 'Ebm7', 'Ab7sus4:3 Ab7:3'],
        Bc: ['R 6', 'R 6', 'R 6', 'R 3 F4 3', 'Gb4 6', 'Ab4 6', 'Gb4 3 Eb4 3', 'Db4 3 C4 3'],
        Co: { lead: 'fmbell', counter: 'ooh', level: { mel: 1.1, cnt: 1.1 } },
        C: ['Ab5 3 Db6 2 Ab5 1', 'Ab5 3 F5 1 Ab5 1 Bb5 1', 'B5 3 E6 2 B5 1', 'B5 3 Ab5 1 B5 1 C#6 1', 'D6 3 G6 2 D6 1', 'D6 3 B5 1 D6 1 E6 1', 'F6 3 D6 2 F6 1', 'Eb6 3 C6 3'],
        Ch: ['Db', 'Dbadd9', 'E', 'Eadd9', 'G', 'Gadd9', 'Bb', 'Ab7sus4:3 Ab7:3'],
        Cc: ['F4 6', 'Ab4 6', 'Ab4 6', 'B4 6', 'B4 6', 'D5 6', 'D5 6', 'Db5 3 C5 3'],
        D: ['F5 2 Ab5 1 Eb6 2 F6 1', 'Db6 2 C6 1 Ab5 3', 'Db5 1 E5 1 A5 1 B5 3', 'A5 2 Ab5 1 E5 3', 'Bb5 1 Db6 1 Eb6 1 Gb6 3', 'Eb6 2 Db6 1 A5 3', 'C6 1 Db6 1 Eb6 1 F6 2 Db6 1', 'Bb5 1 Db6 1 Gb6 1 Eb6 3'],
        Dh: ['Dbadd9', 'Db', 'Aadd9', 'A', 'Gb', 'Gbm6', 'Fm7:3 Bbm7:3', 'Ebm7:3 Ab7sus4:3'],
        Dc: ['R 3 Ab4 1 Db5 1 Eb5 1', 'F5 3 Eb5 2 Db5 1', 'A4 3 E5 2 Db5 1', 'Db5 3 A4 3', 'R 3 Bb4 1 Db5 1 Gb5 1', 'Gb5 3 Eb5 2 Gb5 1', 'Eb5 3 Db5 2 F5 1', 'Gb5 3 Db5 3'],
      },
      arr: {
        I(add, c) {
          if (c.i === 0) add('chimes', 0, 0, 0, 1.1);
          c.pat('harp', '1 3 4 6 4 3', { v: 0.5, d: ring(c) }); pads(c, 'halo', 0.55, { n: 2 }); for (const h of c.hs) add('cello', h.at, h.r, h.len, 0.3);
          c.beat({ maraca: 'x.ox.o', rim: '..o..o' }, 1);
          if (c.last) c.run('harp', 3, 3, 56, 92, 0.4);
        },
        A(add, c) {
          c.pat('harp', c.i % 2 ? '1 3 5 6 5 3' : '1 2 4 5 4 2', { v: 0.5, d: ring(c) });
          c.pat('upright', 'r - - - - f', { v: 0.75 });
          pads(c, 'halo', 0.55, { n: 2 });
          c.beat({ maraca: 'x.ox.o', rim: '..o..o' }, 1);                       // 바늘땀
          if (c.i % 2) glitter(add, c, 3);
          if (c.i === 1 || c.i === 3) { add('fmbell', 4, c.i > 1 ? 88 : 89, 1, 0.15); add('fmbell', 5, c.i > 1 ? 93 : 92, 1, 0.15); }      // 은하수의 유리종이 대답한다
        },
        D(add, c) {
          c.pat('harp', c.i % 2 ? '1 3 5 6 5 3' : '1 2 4 5 4 2', { v: 0.45, d: ring(c) }); c.twin('harp', 0, 0.35);
          c.pat('upright', 'r - f r - f', { v: 0.75 }); pads(c, 'strings', 0.15, { oct: 1, n: 2 });
          for (const n of c.mel) if (n.m < 84) add('glock', n.q, n.m + 12, n.d, 0.12);
          c.beat({ kick: 'x..o..', maraca: 'x.ox.o', rim: '..o..o', triangle: 'x.....' }, 1);
          for (const q of [0, 2, 3, 5]) add('block', q, q % 3 ? 84 : 79, 0, 0.7);      // 유니콘의 발굽
          if (c.i % 2 && !c.last) glitter(add, c, 3);
          if (c.last) c.run('harp', 3, 3, 92, 56, 0.4);
        },
        B(add, c) {
          c.pat('kalimba', '. 4 5 . 5 4', { v: 0.3, oct: 0 }); c.pat('harp', '1 . 3 4 . 3', { v: 0.5, d: ring(c) });
          c.pat('upright', 'r - - - - -', { v: 0.8 }); pads(c, 'warm', 0.4, { n: 3 });
          c.beat({ maraca: 'x.ox.o', triangle: c.i % 2 ? '...o..' : '......' }, 0.9);
          if (c.last) add('swell', 0, 0, 6, 0.7);
        },
        C(add, c) {
          pads(c, 'aah', 0.17 + c.i * 0.01, { n: 2 }); c.pat('upright', 'r - - r - f', { v: 0.8 });
          if (c.i % 2 === 0) c.run('harp', 0, 3, 52 + c.i * 2, 80 + c.i, 0.42); else c.pat('celesta', '3 5 4 6 5 7', { v: 0.24, oct: 1 });
          c.pat('harp', '1 3 5 . 5 3', { v: 0.35, d: ring(c) });
          c.beat({ kick: 'x.....', maraca: 'x.ox.o', tamb: '...o..' }, 1);
          if (c.i === 6) add('chimes', 0, 0, 0, 1);
          if (c.last) add('swell', 0, 0, 6, 0.8);
        },
      },
    };
  }

  {
    P.SONGS.tower = {
      key: 4,
      home: 1,
      score: {
        bpm: 106, swing: 0.11, lead: 'kalimba', counter: 'clarinet', wet: 0.18, hall: 0.22, hum: 0.4,
        level: { mel: 1.15, cnt: 0.75, back: 1, drum: 1.9 },
        form: ['I', 'A', 'A2', 'B', { p: 'A', end: ['A5 .5 B5 .5 C#6 .5 D#6 .5 E6 1 D#6 1', 'E6 1 B5. .5 B5. .5 E6 1 R 1'], level: { mel: 1.08, back: 1.25, drum: 1.15 } }],
        I: ['E5. .5 R .5 G#5. .5 R .5 B5. .5 R .5 E6. .5 R .5', 'R 2 B4. .5 C#5. .5 D#5. .5 F#5. .5'],
        Ih: ['E', 'B7'],
        A: ['E5. .5 E5. .5 G#5 1 F#5 .5 G#5 .5 B5 1', 'F#5. .5 F#5. .5 A5 1 G#5 .5 A5 .5 C#6 1', 'G#5. .5 G#5. .5 B5 1 A5 .5 B5 .5 D#6 1', 'C#6 1.5 B5 .5 A5 1 F#5. .5 B4. .5', 'E5. .5 E5. .5 G#5 1 F#5 .5 G#5 .5 B5 1', 'G#5. .5 G#5. .5 C#6 1 B5 .5 C#6 .5 E6 1', 'C#6 .5 B5 .5 A5 .5 F#5 .5 B5 .5 A5 .5 D#6 1', 'E6 1 B5. .5 G#5. .5 E5 1 R 1'],
        Ah: ['E', 'F#m7', 'G#m7', 'A:2 B7:2', 'E', 'C#m7', 'F#m7 B7', 'E'],
        A2o: { level: { mel: 1.05 } },
        A2: ['E5. .5 E5. .5 G#5 1 F#5 .5 G#5 .5 B5 1', 'F#5. .5 F#5. .5 A5 1 G#5 .5 A5 .5 C#6 1', 'G#5. .5 G#5. .5 B5 1 A5 .5 B5 .5 D#6 1', 'C#6 1.5 B5 .5 A5 .5 B5 .5 C#6 1', 'B5. .5 B5. .5 E6 1 D#6 .5 C#6 .5 B5 1', 'C#6. .5 C#6. .5 E6 1 D#6 .5 C#6 .5 G#5 1', 'A5 .5 C#6 .5 B5 .5 A5 .5 D#6 .5 C#6 .5 B5 1', 'E6 1.5 B5 .5 G#5 1 R 1'],
        A2h: ['E', 'F#m7', 'G#m7', 'A:2 B7:2', 'E', 'C#m7', 'F#m7 B7', 'E'],
        A2c: ['G#4 2 B4 2', 'A4 2 C#5 2', 'B4 2 D#5 2', 'C#5 2 D#5 2', 'G#4 2 B4 2', 'G#4 2 C#5 2', 'C#5 2 B4 2', 'G#4 2 B4 2'],
        Bo: { lead: 'ocarina', level: { mel: 0.95, drum: 0.8 } },
        B: ['C#6 2 E6 1 B5 1', 'B5 3 F#5 1', 'A5 2 C#6 1 E6 1', 'D#6 1.5 B5 .5 G#5 2', 'E6 2 C#6 1 A5 1', 'D#6 2 B5 1 F#5 1', 'B5 1.5 D#6 .5 E6 2', 'C#6 1 A5 1 B5 1 D#6 1'],
        Bh: ['AM7', 'G#m7', 'F#m7', 'EM7', 'AM7', 'B6', 'G#m7 C#m7', 'F#m7 B7'],
      },
      arr: {
        I(add, c) {
          if (c.i === 0) { [76, 80, 83, 88].forEach((m, q) => add('block', q, m, 0.5, 0.9 + q * 0.1)); c.pat('upright', 'r . f . r . f .', { v: 0.6 }); c.chord('pizzi', 0, 0.4, 0.3); c.chord('pizzi', 2, 0.4, 0.3); } else {
            c.pat('upright', 'r . . . f . f a', { v: 0.62 }); c.chord('pizzi', 0, 0.4, 0.3); c.beat({ brush: '. . x . . . x .', shake: '. . . . o o x x' });
            c.run('harp', 2, 1.8, 66, 87, 0.28);
          }
        },
        A(add, c) {
          const full = c.pi > 2, ask = c.i === 3 || c.last;
          c.pat('upright', c.i % 2 ? 'r . . f r . f a' : 'r . . r f . f .', { v: 0.62 });
          c.pat('pizzi', '. * . * . * . *', { v: 0.24, d: 0.7 });
          c.pat('marimba', c.i % 2 ? '1 . 3 . 4 . 5 .' : '1 . 2 . 3 . 4 .', { v: 0.24, d: 0.9, oct: 1 });                      // 반주도 한 칸씩 올라간다
          c.twin('marimba', -12, 0.32);
          c.beat({ kick: 'x . . o x . . .', brush: '. . x . . . x .', shake: 'o - o - o - o -' }, 0.9);
          if (ask) [76, 80, 83].forEach((m, k) => add('block', 2.5 + k * 0.5, c.last ? m + 3 : m, 0.5, 0.75));
          if (full) { c.twin('glock', 0, 0.4, 0.6); c.beat({ claps: '. . x . . . x .', tamb: '. o . o . o . o' }, 0.7); for (const h of c.hs) c.chord('warm', h.at, h.len, 0.14); if (c.i === 0) add('crash', 0, 0, 0, 0.4); }
        },
        A2(add, c) {
          c.pat('upright', c.i % 2 ? 'r . r . f . r a' : 'r . . r f . f .', { v: 0.62 });
          c.pat('pizzi', '. * . * . * . *', { v: 0.22, d: 0.7 });
          c.pat('xylo', c.i % 4 === 3 ? '. . . . 5 6 7 8' : '. . . . . . . .', { v: 0.2, d: 0.6, oct: 1 });                    // 네 마디마다 또르르 올라간다
          c.twin('glock', 0, 0.38); c.twin('marimba', -12, 0.28);
          c.beat({ kick: 'x . . . x . . o', brush: '. . x . . . x .', shake: 'o - o - o - o -', rim: '. . . . . . . o' });
          if (c.last) { add('swell', 0, 0, 4, 0.55); add('triangle', 3, 0, 0, 0.8); }
        },
        B(add, c) {
          for (const h of c.hs) { c.chord('warm', h.at, h.len, 0.3); c.chord('strings', h.at, h.len, 0.07, { oct: 1 }); }
          c.pat('harp', '1 3 4 5 6 5 4 3', { v: 0.3, d: 2.2 });
          c.pat('upright', 'r - - - f - - .', { v: 0.55 });
          c.beat({ kick: 'x . . . . . . .', rim: '. . . . x . . .', shake: '. - . - . - . -' }, 0.75);
          if (c.i % 2) { add('fmbell', 2, c.at(2).vo[0] + 24, 1.2, 0.2); add('fmbell', 3, c.at(3).vo[2] + 24, 1.2, 0.16); }                // 별이 반짝
          if (c.i === 0) add('chimes', 0, 0, 0, 0.6);
          if (c.last) { add('swell', 0, 0, 4, 0.6); c.beat({ brush: '. . . . o o x x' }, 0.8); [76, 80, 83, 88].forEach((m, q) => add('block', 2 + q * 0.5, m, 0.5, 0.6 + q * 0.1)); }
        },
      },
    };
  }
})();

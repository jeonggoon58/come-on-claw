'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  P.SONGS = P.SONGS || {};

  {
    const MID = (h) => h.vo.map((m) => (m < 57 ? m + 12 : m));      // 화음을 라3 ~ 솔#4 에 모은다(폰에서 들리고 가락과 안 부딪힌다)
    P.SONGS.stage6 = {
      key: 0,
      score: {
        bpm: 330, beats: 6, acc: 3, lead: 'ocarina', counter: 'violin', wet: 0.18, echo: 3, hall: 0.16, hum: 0.5,
        form: ['A', 'A2', 'B', 'B2', 'C', 'D', { p: 'A', up: 2, lead: 'violin', level: { back: 1.1, drum: 1.15 } }, { p: 'B', up: 2, lead: 'violin', end: ['C6 3 C5 1 Eb5 1 F5 1'], endh: ['C:3 Cm:3'], level: { back: 1.1, drum: 1.15 } }],
        level: { mel: 1, cnt: 0.8, back: 1, drum: 1.45 },
        A: ['A5 2 B5 1 A5 1 G5 1 E5 1', 'D5 2 F5 1 E5 2 C5 1', 'D5 2 F5 1 A5 2 C6 1', 'C6_B5 1 A5 1 G5 1 A5 3', 'A5 2 B5 1 A5 1 G5 1 E5 1', 'D5 2 F5 1 E5 2 C5 1', 'D5 1 E5 1 F5 1 G5 1 E5 1 C5 1', 'E5_D5 3 D5 2 R 1'],
        Ah: ['Dm', 'Dm:3 C:3', 'Dm:3 F:3', 'G:3 Dm:3', 'Dm', 'Dm:3 C:3', 'Dm:3 C:3', 'Dm'],
        A2o: { level: { cnt: 0.75 } },
        A2: ['A5 1 D6 1 B5 1 A5 1 G5 1 E5 1', 'D5 1 E5 1 F5 1 E5 1 D5 1 C5 1', 'D5 1 F5 1 A5 1 C6 2 A5 1', 'C6_B5 1 A5 1 G5 1 A5 3', 'A5 2 B5 1 A5 1 G5 1 E5 1', 'D5 2 F5 1 E5 2 C5 1', 'D5 1 E5 1 F5 1 G5 1 E5 1 C5 1', 'E5_D5 3 D5 1 G5 1 B5 1'],
        A2h: ['Dm', 'Dm:3 C:3', 'Dm:3 F:3', 'G:3 Dm:3', 'Dm', 'Dm:3 C:3', 'Dm:3 C:3', 'Dm:3 G7:3'],
        A2c: ['D4 3 F4 2 G4 1', 'A4 3 G4 3', 'F4 3 A4 3', 'D5 3 D5 2 C5 1', 'A4 3 D4 3', 'F4 3 G4 3', 'A4 3 G4 3', 'F4 3 G4 3'],
        Bo: { lead: 'flute' },
        B: ['C6 2 G5 1 E5 2 G5 1', 'C6_B5 1 A5 1 B5 1 G5 3', 'C6 2 A5 1 E5 2 A5 1', 'D6 1 C6 1 B5 1 G5 3', 'E6 2 C6 1 G5 2 C6 1', 'D6 1 C6 1 A5 1 F5 3', 'D5 1 F5 1 A5 1 G5 2 B5 1', 'C6 3 G5 2 R 1'],
        Bh: ['C', 'G/B', 'Am', 'G', 'C/E', 'F', 'Dm:3 G:3', 'C'],
        B2o: { lead: 'violin', counter: 'flute', level: { mel: 1.05, cnt: 0.7 } },
        B2: ['C6 2 G5 1 E5 1 G5 1 C6 1', 'C6_B5 1 A5 1 B5 1 G5 2 D5 1', 'E5 1 A5 1 C6 1 E6 2 C6 1', 'D6 1 C6 1 B5 1 G5 3', 'E6 2 C6 1 G5 1 C6 1 E6 1', 'D6 1 C6 1 A5 1 F5 2 F5 1', 'D5 1 F5 1 A5 1 G5 1 E5 1 C5 1', 'E5_D5 3 D5 2 R 1'],
        B2h: ['C', 'G/B', 'Am', 'G', 'C/E', 'F', 'Dm:3 C:3', 'Dm'],
        B2c: ['E5 3 G5 3', 'D5 3 B4 3', 'C5 3 A5 3', 'G5 3 D5 2 E5 1', 'G5 3 E5 3', 'A5 3 C6 3', 'A4 3 E4 3', 'F4 3 A4 2 R 1'],
        C: ['F5 5 D5 1', 'F5 3 C6 3', 'Bb5 5 A5 1', 'A5 3 F5 3', 'D6 5 C6 1', 'C6 3 A5 3', 'Bb5 2 A5 1 G5 2 F5 1', 'E5 3 A5 3'],
        Ch: ['Bb', 'F/A', 'Gm', 'Dm', 'Bb', 'F/A', 'Gm', 'A7'],
        Co: { counter: 'cello', level: { mel: 0.95, cnt: 0.65, back: 0.92 } },
        Cc: ['D4 3 F4 3', 'C4 6', 'D4 3 G4 3', 'F4 6', 'F4 3 D4 3', 'A4 3 F4 3', 'G4 3 D4 3', 'C#4 3 E4 3'],
        Do: { lead: 'marimba', counter: 'flute', level: { mel: 1.35, cnt: 1.05 } },
        D: ['D5. 1 R 1 D5. 1 F5. 1 R 1 D5. 1', 'A5! 1 R 5', 'C5. 1 R 1 C5. 1 E5. 1 R 1 C5. 1', 'G5! 1 R 5', 'D5. 1 R 1 D5. 1 F5. 1 R 1 Bb5. 1', 'G5. 1 R 1 E5. 1 C5. 1 R 1 E5. 1', 'F5. 1 R 1 A5. 1 D6. 1 R 1 C6. 1', 'A5! 1 R 2 F#5 1 G5 1 A5 1'],
        Dh: ['Dm', 'Dm', 'C', 'C', 'Bb', 'C', 'Dm', 'A7:3 B7:3'],
        Dc: ['R 6', 'R 2 D6 1 C6 1 A5 1 F5 1', 'R 6', 'R 2 C6 1 B5 1 G5 1 E5 1', 'R 6', 'R 6', 'R 6', 'R 6'],
      },
      arr: {
        A(add, c) {                                                       // 숲 어귀: 하프가 또르르, 손북이 콩 닥
          const on = c.up > 0;
          c.pat('upright', c.i % 4 === 3 ? 'r . f r . f' : 'r . . f . r', { v: 0.62 });
          c.pat('harp', c.i % 2 ? '5 4 3 2 3 4' : '2 3 4 5 4 3', { v: on ? 0.42 : 0.5, d: 1.6 });
          c.beat({ ddum: 'x..o..', dtek: c.i % 4 === 3 ? '..x.xx' : '..x..x', dka: '.-..-.' }, on ? 1 : 0.85);
          if (on) {                                                       // 마지막 바퀴: 모두 손잡고 돈다
            c.under('ocarina', 0.55, 1); for (const [q, dir] of [[0, 1], [2, -1], [3, 1], [5, -1]]) c.strum('guitar', q, 0.9, 0.2, dir);
            c.beat({ kick: 'x.....', claps: '...x..', tamb: 'o-xo-x' }, 0.75);
            if (c.i === 0) add('crash', 0, 0, 0, 0.4);
          } else {                                                        // 버섯이 통통: 둘째 마디부터 방울, 넷째·여덟째 마디 끝에는 바순이 폴짝
            if (c.i === 1 || c.i % 4 === 3) { add('pop', 4, 560, 0, c.i === 1 ? 1 : 0.8); add('pop', 5, 760, 0, 1); }
            if (c.i % 4 === 3) [50, 53, 57].forEach((m, j) => add('bassoon', 3 + j, m, 0.45, 0.3 + 0.05 * j));
            if (c.i === 0) add('triangle', 0, 0, 0, 0.5);
          }
        },
        A2(add, c) {                                                      // 바이올린이 낮게 따라붙고 기타가 박을 민다
          c.pat('upright', c.i % 2 ? 'r . f r . f' : 'r . . f . r', { v: 0.62 });
          for (const [q, dir] of [[0, 1], [2, -1], [3, 1], [5, -1]]) c.strum('guitar', q, 0.8, q % 3 ? 0.15 : 0.2, dir);
          c.pat('harp', '. . 5 . . 6', { v: 0.4 });
          c.beat({ ddum: 'x..x..', dtek: '..x..x', dka: 'o-.o-.', tamb: '...o..' }, 0.95);
          if (c.last) { c.beat({ dtek: 'x.xxxx' }, 0.7); c.run('harp', 3, 3, 62, 86, 0.32, { set: 'C D E G A B' }); }
        },
        B(add, c) {                                                       // 빛이 드는 풀밭: 쿵 짝짝, 아코디언
          const on = c.up > 0;
          c.pat('upright', 'r . . f . .', { v: 0.66 });
          for (const q of [2, 5]) MID(c.at(q)).forEach((m) => add('accordion', q, m, 0.55, 0.13));
          c.pat('guitar', '. 3 4 . 3 4', { v: 0.42 });
          c.beat({ ddum: 'x..x..', dtek: '.xx.xx', tamb: on ? 'x-ox-o' : 'o..x..' }, on ? 0.95 : 0.85);
          if (c.i % 4 === 3) add('pop', 5, 700, 0, 0.8);
          if (on) { c.under('flute', 0.6, 1); c.twin('celesta', 0, 0.35, 1); c.beat({ kick: 'x..o..', claps: '...x..' }, 0.8); for (const h of c.hs) MID(h).forEach((m) => add('strings', h.at, m, h.len - 0.2, 0.13)); if (c.i === 0) add('crash', 0, 0, 0, 0.4); }
          if (c.last && on) c.run('harp', 0, 3, 60, 88, 0.4, { set: 'C E G A' });
        },
        B2(add, c) {                                                      // 둘씩 짝지어: 손뼉, 피치카토가 통통
          c.pat('upright', 'r . r f . f', { v: 0.6 });
          c.pat('pizzi', '4 . 5 6 . 5', { v: 0.5 });
          for (const q of [2, 5]) MID(c.at(q)).forEach((m) => add('accordion', q, m, 0.55, 0.13));
          c.beat({ ddum: 'x..x..', dtek: '..x.xx', claps: '...x..', dka: '-o.-..', tamb: '..o..o' }, 0.9);
          if (c.last) c.beat({ 'bongo:67': '...x..', 'bongo:62': '....x.', ddum: '.....X' }, 0.8);
        },
        C(add, c) {                                                       // 이슬 맺힌 버섯 아래: 합창과 하프만, 천천히
          c.at(0).vo.filter((m) => m < 60).forEach((m) => add('ooh', 0, m, 5.8, 0.22));      // 가온 도 위는 첼로에게 비워 준다
          c.pat('harp', c.i % 2 ? '7 6 5 4 3 2' : '1 2 3 4 5 6', { v: 0.55, d: 2.2 });
          c.pat('upright', 'r - - - - .', { v: 0.5 });
          if (c.i % 2) { const h = c.at(3).vo; [h[2] + 24, h[1] + 24, h[0] + 24].forEach((m, j) => add('celesta', 3 + j, m, 1.5, 0.22)); }
          if (c.i === 0) add('chimes', 0, 0, 0, 0.7);
          c.beat({ triangle: c.i % 2 ? '......' : 'o.....', maraca: '..o..o', ddum: 'o.....' }, 0.8);
          if (c.last) { c.roll('dtek', 3, 3, 0.2, 0.7, 2); add('swell', 0, 0, 6, 0.5); }
        },
        D(add, c) {                                                       // 버섯이 통, 통 솟는다: 바순과 마림바, 방울이 대답한다
          c.twin('bassoon', -24, 0.42);
          if (c.i === 1 || c.i === 3) { [520, 620, 740, 880].forEach((m, j) => add('pop', 2 + j, m, 0, 0.7 + j * 0.12)); c.beat({ ddum: 'X.....', dka: '..oooo' }); for (const m of c.i === 1 ? [62, 69] : [60, 67]) add('warm', 0, m, 5.8, 0.3); }
          else { c.pat('pizzi', '. * . . * .', { v: 0.36 }); c.beat({ ddum: 'x..o..', 'block:84': '..x..x', 'block:79': '.o..o.' }, 0.9); }
          if (c.i > 3) { c.pat('upright', 'r . . f . r', { v: 0.6 }); c.beat({ tamb: '..o..o' }, 0.8); for (const h of c.hs) MID(h).forEach((m) => add('accordion', h.at, m, h.len - 0.3, 0.06 + 0.014 * c.i)); }
          if (c.i === 0) add('triangle', 0, 0, 0, 0.6);
          if (c.last) { c.beat({ dtek: '..xxxx', 'tom:50': '...o..', 'tom:55': '....o.', 'tom:59': '.....x' }, 0.8); add('swell', 0, 0, 6, 0.6); }
        },
      },
    };
  }

  {
    const HOLD = (add, c, ins, v) => {
      for (const h of c.hs) h.vo.filter((m) => ![...c.mel, ...c.cnt].some((n) => n.d >= 0.4 && n.q < h.at + h.len && n.q + n.d > h.at && [1, 11].includes((n.m - m) % 12))).forEach((m) => add(ins, h.at, m < 55 ? m + 12 : m, h.len - 0.1, v));
    };
    const LOW = (c, s) => s.replace(/R/g, c.at(0).r > 50 ? 'r' : 'R');
    P.SONGS.stage7 = {
      key: 2,
      score: {
        bpm: 104, swing16: 0.02, form: ['A', 'B', 'C', 'A3'], lead: 'ney', counter: 'cello', wet: 0.2, hall: 0.18, hum: 0.5,
        level: { mel: 1, cnt: 0.8, back: 1, drum: 1.5 },
        Ao: { level: { mel: 0.9 } },
        A: ['A5 1.5 Bb5 .25 A5 .25 G5 .5 A5 .5 F#5 1', 'G5 .5 F#5 .5 Eb5 1 D5 1 R .5 D5 .5', 'D5 .5 F#5 .5 A5 1 C6 .5 Bb5 .5 A5 1', 'Bb5 1.5 A5 .25 G5 .25 A5_G5 2', 'A5 1.5 Bb5 .25 A5 .25 G5 .5 A5 .5 F#5 1', 'G5 .5 F#5 .5 Eb5 1 D5 1 R .5 G5 .5', 'C6 1 Bb5 .5 A5 .5 G5 .5 F#5 .5 Eb5 .5 G5 .5', 'F#5 .5 Eb5 .5 D5 2 R 1'],
        Ah: ['D', 'Eb:2 D:2', 'D', 'Gm', 'D', 'Eb:2 D:2', 'Cm', 'D'],
        Bo: { lead: 'strings', level: { mel: 1.05 } },
        B: ['G5 2 Bb5 1 D6 1', 'C6 .5 Bb5 .5 A5 .5 Bb5 .5 G5 2', 'Eb6 2 D6 .5 C6 .5 Bb5 .5 C6 .5', 'D6 1 C6 .5 Bb5 .5 A5 2', 'G5 2 Bb5 1 D6 1', 'C6 2 A5 1 C6 1', 'Bb5 1.5 C6 .5 Bb5 .5 A5 .5 G5 1', 'F#5 1 A5 1 D6 1.5 R .5'],
        Bh: ['Gm', 'Gm', 'Cm', 'D', 'Gm', 'F', 'Eb', 'D'],
        Bc: ['G4 2 D4 2', 'D4 2 G4 2', 'C4 2 G4 2', 'F#4 2 D4 2', 'D4 2 G4 2', 'A4 2 F4 2', 'G4 2 Eb4 2', 'D4 2 F#4 1.5 R .5'],
        Co: { lead: 'oud', counter: 'ney', level: { mel: 1.62, cnt: 1.5 } },
        C: ['A4 .5 D5 .25 D5 .25 Eb5 .5 D5 .25 C5 .25 D5 .5 C5 .25 Bb4 .25 A4 1', 'R 4', 'G4 .5 C5 .25 C5 .25 D5 .5 C5 .25 Bb4 .25 C5 .5 Bb4 .25 A4 .25 G4 1', 'R 4', 'Eb5 .5 D5 .25 Eb5 .25 D5 .5 C5 .5 Bb4 .5 C5 .5 Bb4 1', 'R 4', 'A4 .5 D5 .5 C5 .5 D5 .5 Bb4 .5 D5 .5 A4 .5 D5 .5', 'C5 .25 C5 .25 Bb4 .25 Bb4 .25 A4 .5 C5 .5 D5* 2'],
        Ch: ['D', 'D', 'Cm', 'Cm', 'Eb', 'Eb', 'D', 'D'],
        Cc: ['R 4', 'A5 .5 A5 .5 Bb5 .5 A5 .5 F#5 1.5 R .5', 'R 4', 'G5 .5 G5 .5 A5 .5 G5 .5 Eb5 1.5 R .5', 'R 4', 'Bb5 .5 Bb5 .5 C6 .5 Bb5 .5 G5 1.5 R .5', 'F#5? 3 G5? 1', 'A5? 4'],
        A3o: { lead: 'strings', counter: 'horn', level: { mel: 1.04, cnt: 0.95, back: 1, drum: 1.15 } },
        A3: ['A5 1.5 Bb5 .25 A5 .25 G5 .5 A5 .5 F#5 1', 'G5 .5 F#5 .5 Eb5 1 D5 1 R .5 D5 .5', 'D5 .5 F#5 .5 A5 1 C6 .5 Bb5 .5 A5 1', 'Bb5 .5 C6 .5 D6 1 Bb5 .5 A5 .5 G5 1', 'Eb6 1.5 D6 .25 C6 .25 D6 .5 C6 .5 G5 1', 'D6 .5 C6 .5 Bb5 .5 C6 .5 A5 2', 'G5 .5 A5 .5 Bb5 1 C6 .5 Bb5 .5 A5 .5 G5 .5', 'F#5 .5 Eb5 .5 D5 1 R .5 D5 .5 F#5 .5 G5 .5'],
        A3h: ['D', 'Eb:2 D:2', 'D', 'Gm', 'Cm', 'D', 'Eb:2 Cm:2', 'D'],
        A3c: ['F#4 2 D4 2', 'Bb4 2 A4 2', 'A4 2 F#4 2', 'G4 2 D4 2', 'C5 2 G4 2', 'F#4 2 D4 2', 'G4 2 Eb4 2', 'A4 2 D4 2'],
      },
      arr: {
        A(add, c) {                                                       // 막숨: 둠 텍 · 텍 둠 · 텍. 우드가 네이를 한 옥타브 아래서 따라간다
          c.twin('oud', -12, 1.1);
          c.pat('ebass', LOW(c, 'r . . r R . f .'), { v: 0.62 });
          c.pat('harp', c.i % 2 ? '. . 3 4 . . 5 4 . . 3 4 . 5 4 3' : '. . 3 4 . . 5 4 . . 3 4 . . 5 .', { v: 0.36 });      // 카눈처럼 엇박을 채운다
          if (c.i > 3) HOLD(add, c, 'warm', 0.36);
          c.beat({ ddum: 'x...x...', dtek: '.x.x..x.' }); c.beat({ dka: '...-.-...-.-.-.-', zill: 'o.....-.o.......' });
          if (c.i > 3) c.beat({ tamb: '-.o.-.o.-.o.-.o.' }, 0.8);
          if (c.i === 0) add('ting', 0, 93, 0, 0.6);
          if (c.i === 3) c.beat({ dtek: '............xoxx' }, 0.9);
          if (c.last) { c.beat({ dtek: '........o.xoxxxx', ddum: '..........x.....' }, 0.7); c.run('harp', 3, 1, 62, 84, 0.34, { set: 'G Bb D' }); }
        },
        B(add, c) {                                                       // 모래 언덕 너머: 말푸프(둠 · · 텍 · · 텍 ·) 위에 현악이 길게 노래한다
          if (c.i > 3) c.twin('violin', 0, 0.45);
          c.pat('ebass', LOW(c, c.i % 2 ? 'r - . f - . r f' : 'r - . f - . R .'), { v: 0.6 });
          c.pat('harp', '1 3 4 5 4 3 5 4', { v: 0.42, d: 1.4 });
          c.pat('oud', c.at(0).r < 45 ? 'R . . f . . R .' : 'r . . f . . r .', { v: 0.5 });
          c.beat({ ddum: 'x.......', dtek: '...x..x.' }, 0.9); c.beat({ dka: '..-...--..--...-', maraca: 'o.-.o.-.o.-.o.-.' }, 0.9);
          if (c.i % 2 === 0) add('zill', 0, 0, 0, 0.8);
          if (c.i > 3) c.chord('aah', 0, 3.8, 0.1, { oct: 0 });
          if (c.last) { c.roll('dtek', 2, 2, 0.3, 1, 4); add('swell', 0, 0, 4, 0.6); }
        },
        C(add, c) {                                                       // 우물가의 밤: 우드가 묻고(사이디) 네이와 손뼉이 답한다
          const ask = c.i % 2 === 0 && c.i < 6;
          if (ask) { c.pat('ebass', 'r - - - . . r .', { v: 0.72 }); c.beat({ ddum: 'x..xx...', dtek: '.x....x.' }, 1); HOLD(add, c, 'warm', 0.42); }
          else if (c.i < 6) {
            c.pat('ebass', LOW(c, 'r . r R . r f .'), { v: 0.62 }); c.twin('oud', 0, 0.5); c.cnt.forEach((n) => add('violin', n.q, n.m, n.d, 0.4 * n.v, { g: 'cnt' }));
            for (const q of [0.5, 1.5, 2.5, 3]) c.strum('oud', q, 0.35, 0.24, 1, { oct: 0 });
            c.beat({ ddum: 'x..xx...', dtek: '.x....x.', claps: '..x..xx.' }); c.beat({ tamb: 'o.-.x.-.o.-.x.-.', dka: '...-...-......--' }, 0.9);
          } else {
            c.pat('ebass', 'r r . r . r . r', { v: 0.5 + 0.06 * (c.i - 6) }); HOLD(add, c, 'warm', 0.32);
            c.beat({ ddum: 'x.x.x.x.', claps: 'o.o.x.x.' }, 0.9); c.beat({ dtek: c.last ? 'xooxxooxxoxoxxxx' : '..o...o...o...o.', tamb: 'o-o-o-o-o-o-o-o-' }, 0.8);
            if (c.last) { add('swell', 0, 0, 4, 0.55); c.run('harp', 2, 2, 60, 86, 0.4, { set: 'D F# A C' }); }
          }
          if (c.i === 0) { add('chimes', 0, 0, 0, 0.5); add('zill', 0, 0, 0, 1); }
        },
        A3(add, c) {                                                      // 오아시스의 잔치: 네이 · 우드 · 현악이 한 가락을 함께, 리크와 손뼉
          c.twin('ney', c.i === 3 || c.i === 4 || c.i === 5 ? -12 : 0, 0.6); c.twin('oud', c.i === 3 || c.i === 4 || c.i === 5 ? -24 : -12, 0.8);
          c.pat('ebass', LOW(c, c.i % 2 ? 'r . r r R . f r' : 'r . . r R . f r'), { v: 0.66 });
          c.pat('harp', '3 4 5 4 3 4 5 4 3 4 5 4 3 4 5 4', { v: 0.3 });
          HOLD(add, c, 'warm', 0.4);
          c.beat({ ddum: 'x...x...', dtek: '.x.x..x.', claps: '..x...x.' }); c.beat({ dka: '...-.-...-.-.-.-', tamb: 'x-o-x-o-x-o-x-o-', zill: 'o.....-.o.....-.' }, 0.85);
          if (c.i === 0) add('crash', 0, 0, 0, 0.45);
          if (c.i === 3) c.beat({ dtek: '............xoxx' }, 0.9);
          if (c.last) c.beat({ dtek: '......o.xoxoxxxx', ddum: '............x.x.' }, 0.75);
        },
      },
    };
  }

  {
    P.SONGS.stage8 = {
      key: 5,
      score: {
        bpm: 176, beats: 3, acc: 3, swing: 0.04, lead: 'calliope', counter: 'clarinet', echo: 1, wet: 0.18, hall: 0.16, hum: 0.4,
        level: { mel: 1, cnt: 0.8, back: 1.15, drum: 1.3 },
        form: ['I', 'A', 'B', 'C', { p: 'A', up: 1, end: ['D5 1 A5 1 D6 1', 'C6>G#5 2 R 1'], endh: ['Dm', 'Ab7'], counter: 'theremin', level: { mel: 1.22, cnt: 0.95, back: 1.15, drum: 1.15 },
          endc: ['A4>D5 3', 'D5 3', 'D5>A4 3', 'C#5 3', 'R 3', 'R 3', 'R 3', 'R 3', 'F5 3', 'E5 2 F5 1', 'F5>D5 3', 'D5>B4 3', 'R 3', 'R 3', 'A4 3', 'Ab4>Eb5 3'] }],
        Io: { lead: 'theremin', level: { mel: 0.85 } },
        I: ['D5>A5 3', 'G#5 2 A5 1', 'A5>D6 3', 'C#6 1 A5 1 G5 1'],
        Ih: ['Dm', 'G#dim7:2 Dm:1', 'Dm', 'A7'],
        Ao: { level: { mel: 1.12, back: 0.88 } },
        A: ['A5.! 1 A5.! 1 A5.! 1', 'G#5 2 A5 1', 'F5.! 1 F5.! 1 F5.! 1', 'E5 2 G5 1', 'F5 .5 E5 .5 F5 .5 G5 .5 A5 .5 F5 .5', 'Bb5 2 D6 1', 'C#6 .5 D6 .5 C#6 .5 Bb5 .5 G5 .5 E5 .5', 'F5 1 R 1 A5 1',
          'D6.! 1 D6.! 1 D6.! 1', 'C#6 2 D6 1', 'A5.! 1 A5.! 1 A5.! 1', 'G#5 2 B5 1', 'Bb5 .5 A5 .5 Bb5 .5 C6 .5 D6 .5 Bb5 .5', 'A5 2 F5 1', 'E5 1 G5 1 C#5 1', 'D5 1 R 1 Bb5 1'],
        Ac: ['R 3', 'R 3', 'R 3', 'R 3', 'R 3', 'R 3', 'R 3', 'R 3', 'F5 2 E5 1', 'E5 2 F5 1', 'F5 1 E5 1 D5 1', 'D5 2 E5 1', 'D5 3', 'F5 2 D5 1', 'C#5 2 A4 1', 'R 3'],
        Ah: ['Dm', 'G#dim7:2 Dm:1', 'Dm', 'A7', 'Dm', 'Gm', 'C#dim7', 'Dm', 'Dm', 'A7:2 Dm:1', 'Dm/F', 'E7/G#', 'Gm', 'Dm/A', 'A7', 'Dm:2 C7:1'],
        Bo: { lead: 'accordion', counter: 'clarinet', level: { mel: 0.95 } },
        B: ['C6 2 A5 1', 'F5 2 A5 1', 'D6 2 Bb5 1', 'G5 2 Bb5 1', 'E5 2 G5 1', 'Bb5 1 D6 1 Bb5 1', 'A5 3', 'R 1 C6 1 B5 1',
          'C6 2 A5 1', 'C6 2 D6 1', 'D6 1.5 C#6 .5 D6 1', 'Bb5 2 G5 1', 'Db6 2 Bb5 1', 'C6 1 A5 1 F5 1', 'G5 1 E5 1 G5 1', 'F5 1 E5 1 C#5 1'],
        Bh: ['F', 'F', 'Gm', 'Gm', 'C7', 'C7', 'F', 'F', 'F', 'D7/F#', 'Gm', 'Gm', 'Bbm', 'F/C', 'C7', 'F:1 A7:2'],
        Bc: ['R 3', 'R 1 C5 1 F5 1', 'R 3', 'R 1 D5 1 G5 1', 'R 3', 'R 3', 'R .5 F5 .5 E5 .5 F5 .5 G5 .5 A5 .5', 'F5 1 R 2', 'R 3', 'F#5 3', 'G5 3', 'R 1 D5 1 F5 1', 'F5 3', 'R 3', 'Bb4 3', 'R 3'],
        Co: { lead: 'theremin', counter: 'xylo', level: { mel: 0.84, cnt: 1.3, back: 0.95 } },
        C: ['F5 2 A5 1', 'A5>D6 3', 'D6 2 C6 1', 'B5 3', 'Bb5 2 F5 1', 'G5>D6 3', 'D6 1 B5 1 G#5 1', 'A5 3', 'F5 2 A5 1', 'A5>D6 3', 'D6 1 C6 1 A5 1', 'B5 2 G#5 1', 'Bb5 2 D6 1', 'Eb6 2 Bb5 1', 'A5 1 G5 1 E5 1', 'C#5>A5 3'],
        Ch: ['Dm', 'Dm/C#', 'Dm/C', 'Bm7b5', 'Bb', 'Gm', 'E7', 'A7', 'Dm', 'Dm/C#', 'Dm/C', 'E7/B', 'Bb', 'Eb', 'A7', 'A7'],
        Cc: ['R 3', 'R 1 F5 .5 D5 .5 A4 1', 'R 3', 'R 1 D5 .5 F5 .5 D5 1', 'R 3', 'R 1 Bb4 .5 D5 .5 G5 1', 'R 3', 'R 1 C#5 .5 E5 .5 G5 1', 'R 3', 'R 1 F5 .5 D5 .5 A4 1', 'R 3', 'R 1 E5 .5 D5 .5 B4 1', 'R 3', 'R 1 G5 .5 Eb5 .5 Bb4 1', 'R 3', 'R 3'],
      },
      arr: {
        I(add, c) {
          c.pat('tuba', 'r . .', { v: 0.75, d: 0.6 }); c.pat('calliope', '. * *', { v: 0.2, d: 0.4, oct: 1 });
          c.beat({ kick4: 'x..', castanet: '.xx' }, 0.9);
          if (c.i === 1) c.run('xylo', 0, 1.8, 90, 67, 0.4);
          if (c.last) { c.run('glock', 0, 3, 72, 93, 0.35); c.roll('snare', 0, 3, 0.12, 0.45, 4); }
        },
        A(add, c) {
          const up = c.up > 0;
          add('tuba', 0, c.i % 2 ? c.at(0).five : c.at(0).r, 0.7, 0.8);                    // 쿵 짝 짝
          c.chord('organ', 1, 0.4, 0.25, { oct: 1 }); c.chord('organ', 2, 0.35, 0.2, { oct: 1 });
          if (c.i % 4 === 1) for (const [q, k] of [[0.5, 3], [1, 2], [1.5, 1]]) add('xylo', q, c.at(0).vo[k] + 24, 0.3, 0.3);      // 뼈다귀가 대답한다
          if (up) {
            for (const h of c.hs) c.chord('strings', h.at, h.len, 0.12, { oct: 1 });
            c.twin('xylo', 0, 0.55); for (const n of c.mel) if (n.m < 85 && n.d >= 1) add('glock', n.q, n.m + 12, n.d, 0.16);
            c.beat({ kick4: 'x.....', snare: '..o.o.', tamb: '..x.xo', castanet: c.i % 2 ? 'x.x.x.' : '..x.xx' }, 1);
            if (c.i % 8 === 0) add('crash', 0, 0, 0, 0.7);
            if (c.i === 14) c.beat({ 'tom:57': 'x.x...', 'tom:52': '...x.x' }, 0.8);
            if (c.last) { c.roll('snare', 0, 3, 0.4, 0.1, 4); }
          } else {
            c.beat({ kick4: 'x.....', brush: '..x.x.', castanet: c.i % 2 ? '..x.xx' : '..x.x.' }, 1);
            if (c.i > 7) c.pat('harpsi', '. 4 5 4 5 4', { v: 0.22 });                 // 둘째 여덟 마디는 하프시코드가 돈다
            if (c.i === 7 || c.last) for (const [q, m] of [[1, 88], [1.5, 84], [2, 79]]) { add('block', q, m, 0, 1.4); add('xylo', q, c.at(q).vo[q > 1.6 ? 0 : 1] + 24, 0.3, 0.6); }
          }
        },
        B(add, c) {
          add('upright', 0, c.i % 2 ? c.at(0).five : c.at(0).r, 1.4, 0.85); if (c.i % 4 === 3) add('upright', 2, c.next.r + (c.at(2).r > c.next.r ? 1 : -1), 0.7, 0.6);
          c.chord('pizzi', 1, 0.4, 0.42, { oct: 1 }); c.chord('pizzi', 2, 0.4, 0.34, { oct: 1 });
          c.pat('glock', c.i % 2 ? '. 6 5 4 5 6' : '. 4 5 6 5 4', { v: 0.13, oct: 1 });       // 돌아가는 종소리
          c.beat({ kick: 'x.....', ride: 'x.o.o.', tamb: '..o.o.', triangle: c.i % 4 ? '......' : 'x.....' }, 1.1);
          if (c.i === 0) add('chimes', 0, 0, 0, 0.9);
          if (c.last) c.run('xylo', 1, 2, 91, 67, 0.4);
        },
        C(add, c) {
          const h = c.at(0), n = c.next;
          add('bassoon', 0, h.r, 0.4, 0.6); add('bassoon', 1, h.r + (c.i % 2 ? 7 : 12), 0.3, 0.38); add('bassoon', 2, n.r + (h.r > n.r ? 1 : -1), 0.35, 0.5);
          if (c.i > 7) { c.pat('harpsi', c.i % 2 ? '. 4 . 5 . 4' : '. 3 . 4 . 5', { v: 0.3 }); }
          c.chord('halo', 0, 3, 0.28);
          for (const [q, m] of c.i % 2 ? [[0, 79], [2, 76]] : [[0, 79], [1, 84], [2.5, 84]]) add('block', q, m, 0, 0.9);
          c.beat({ kick: 'x.....', snap: c.i > 7 ? '..x.x.' : '....x.' }, 0.9);
          if (c.last) { add('swell', 0, 0, 3, 0.9); c.roll('snare', 0, 3, 0.1, 0.5, 4); }
        },
      },
    };
  }

  {
    const FIVE = 'Eb F G Bb C';
    P.SONGS.stage9 = {
      key: 3,
      score: {
        bpm: 222, beats: 12, acc: 3, form: 'A A2 B C C2 D', lead: 'gayageum', counter: 'haegeum', wet: 0.2, echo: 3, hall: 0.18, hum: 0.5,
        level: { mel: 1, cnt: 0.8, back: 1, drum: 1.4 },
        Ao: { level: { mel: 1.55, back: 1.15 } },
        A: ['C6_Bb5 2 C6 1 Bb5 2 G5 1 F5 2 G5 1 Eb5 3', 'C5 2 Eb5 1 F5 2 G5 1 G5>F5 5 R 1', 'C6_Bb5 2 C6 1 Bb5 2 G5 1 F5 2 G5 1 Eb5 2 C5 1', 'Bb4 2 C5 1 Eb5 2 F5 1 F5_Eb5 5 R 1'],
        Ah: ['Eb', 'Cm7:6 Bbsus2:6', 'Eb:6 Cm7:6', 'Bbsus4:6 Eb:6'],
        A2o: { lead: 'daegeum', counter: 'haegeum', level: { mel: 1.08 } },
        A2: ['G5>Bb5 5 C6 .5 Bb5 .5 G5 3 F5 1 Eb5 2', 'C5 2 Eb5 1 F5 2 G5 1 F5 5 R 1', 'Bb5 2 C6 1 Bb5 2 G5 1 F5 2 G5 1 Eb5 2 C5 1', 'Bb4 2 C5 1 Eb5 2 F5 1 Eb5 5 R 1'],
        A2h: ['Eb', 'Cm7:6 Bbsus2:6', 'Eb:6 Cm7:6', 'Bbsus4:6 Eb:6'],
        A2c: ['Eb4 6 Bb4 3 G4 3', 'G4 5 Eb4 1 F4 5 R 1', 'G4 6 C5 3 G4 3', 'F4 5 Eb4 1 G4 5 R 1'],
        Bo: { lead: 'haegeum', counter: 'daegeum', level: { drum: 1.2 } },
        B: ['C5 2 Eb5 1 F5 2 Eb5 1 F5>G5 5 R 1', 'C6 3 Bb5 2 G5 1 Bb5>F5 6', 'G5 3 Bb5 2 G5 1 F5 2 Eb5 1 C5 3', 'Eb5 2 F5 1 G5 2 Bb5 1 G5>F5 5 R 1'],
        Bh: ['Cm7', 'Fsus4', 'Cm7:6 Fsus4:6', 'Eb:6 Bbsus4:6'],
        Bc: ['Eb4 6 C4 6', 'F4 6 Bb4 3 C5 3', 'Bb4 6 F4 6', 'G4 6 Bb4 5 R 1'],
        Co: { level: { mel: 1.6, back: 1.1 } },
        C: ['Bb5 1 C6 .5 Bb5 1 G5 .5 F5 1 G5 .5 Eb5 1.5 C5 1 Eb5 .5 F5 1 G5 .5 F5 2.5 R .5', 'Bb5 1 C6 .5 Bb5 1 G5 .5 F5 1 G5 .5 Eb5 1 C5 .5 Bb4 1 C5 .5 Eb5 1 F5 .5 Eb5 2.5 R .5', 'G5 .5 G5 .5 G5 .5 Bb5 1 G5 .5 C6 1 Bb5 .5 G5 1.5 F5 .5 F5 .5 F5 .5 G5 1 F5 .5 Bb5 1 G5 .5 F5 1.5', 'Eb5 1 F5 .5 G5 1 Bb5 .5 C6 1 Bb5 .5 G5 1 F5 .5 Eb5 1 G5 .5 F5 1 C5 .5 Eb5 2.5 R .5'],
        Ch: ['Eb:6 Bbsus2:6', 'Eb:6 Bbsus4:3 Eb:3', 'Cm7:6 Fsus4:6', 'Eb:6 Bbsus4:3 Eb:3'],
        C2o: { lead: 'haegeum', counter: 'gayageum', level: { mel: 1.68, cnt: 1.6 } },
        C2: ['C5 1 Eb5 .5 F5 1 G5 .5 Bb5 1.5 G5 1.5 R 6', 'C6 1 Bb5 .5 C6 1 Bb5 .5 G5 1.5 F5 1.5 R 6', 'C5 1 Eb5 .5 F5 1 G5 .5 Bb5 1.5 C6 1.5 R 6', 'Bb5 .5 Bb5 .5 Bb5 .5 G5 1 Bb5 .5 F5 .5 F5 .5 F5 .5 Eb5 1 F5 .5 C5 1.5 Eb5 1.5 F5 1.5 G5 1.5'],
        C2h: ['Cm7:6 Eb:6', 'Fsus4:6 Bbsus4:6', 'Cm7:6 Fsus4:6', 'Eb:3 Bbsus4:3 Cm7:3 Bbsus4:3'],
        C2c: ['R 6 Bb5 1 G5 .5 Bb5 1 G5 .5 F5 1 G5 .5 Eb5 1.5', 'R 6 F5 1 G5 .5 F5 1 Eb5 .5 C5 1 Eb5 .5 F5 1.5', 'R 6 Bb5 1 G5 .5 Bb5 1 C6 .5 Bb5 1 G5 .5 F5 1.5', 'R 12'],
        Do: { lead: 'daegeum', counter: 'haegeum', level: { mel: 1.15, cnt: 1, back: 1.1 } },
        D: ['C6_Bb5 2 C6 1 Bb5 2 G5 1 F5 2 G5 1 Eb5 3', 'C5 2 Eb5 1 F5 2 G5 1 Bb5 5 G5 1', 'Bb5 2 C6 1 C6 2 Bb5 1 G5 2 Bb5 1 G5 2 F5 1', 'Eb5 2 F5 1 G5 2 F5 1 Eb5 5 R 1'],
        Dh: ['Eb', 'Cm7:6 Bbsus4:6', 'Eb:6 Cm7:6', 'Bbsus4:6 Eb:6'],
        Dc: ['Bb5 1 C6 1 C6 1 Bb5 1 C6 .5 Bb5 .5 G5 1 F5 2 F5 .5 G5 .5 Eb5 2 C5 1', 'C5 1 Bb4 1 Eb5 1 F5 1 Eb5 .5 F5 .5 G5 1 G5>Bb5 3 C6 1 Bb5 1 G5 1', 'C6 1.5 Bb5 .5 Bb5 1 C6 1 Bb5 .5 C6 .5 Bb5 1 G5 1 F5 1 Bb5 1 G5 1 Bb5 .5 G5 .5 F5 1', 'Eb5 1 C5 1 F5 1 G5 1 Bb5 .5 G5 .5 F5 1 Eb5 3 Bb4 2 R 1'],
      },
      arr: (() => {
        const gut = (add, c, v) => {
          c.beat({ kung: 'X..o..x..o..', deok: 'x...........' }, v);
          for (const q of [2, 8]) { add('deok', q, 0, 0, 0.35 * v, { t: -0.055 }); add('deok', q, 0, 0, 0.9 * v); }
          for (const q of [4, 10]) [0.75, 0.5, 0.42, 0.34].forEach((w, j) => add('deok', q + j * 0.5, 0, 0, w * v));
        };
        const jajin = (add, c, v) => c.beat({ kung: 'X..x..x..x..X..x..x..x..', deok: c.i % 2 ? 'x..x..x.o.x.x..x.ox.x.oo' : 'x..x..x.x.x.x..x..x.x.x.' }, v);
        const low = (add, c, v) => { for (const h of c.hs) { add('cello', h.at, h.r < 50 ? h.r + 12 : h.r, h.len - 0.2, v * 0.5); add('gayageum', h.at, h.r < 50 ? h.r + 12 : h.r, 3, v); } };
        return {
          A(add, c) {                                                     // 징이 울리고, 가야금 혼자 달을 부른다
            if (c.i === 0) add('gong', 0, 51, 0, 1);
            gut(add, c, 1.1); low(add, c, 0.55);
            c.pat('gayageum', '. . . 3 . 4 . . . 4 . 3', { v: 0.45 });
            if (c.i % 2) c.run('gayageum', 9, 2, 51, 75, 0.36, { set: FIVE });      // 줄을 드르렁 훑는다
          },
          A2(add, c) {                                                    // 대금이 받는다: 가야금은 줄을 굴린다
            gut(add, c, 1.1); low(add, c, 0.55);
            c.pat('gayageum', c.i % 2 ? '1 3 4 5 4 3 4 5 6 5 4 3' : '1 3 4 5 4 3 1 3 4 5 4 3', { v: 0.44 });
            c.beat({ zill: c.i % 2 ? 'o.....-.....' : 'o...........' }, 0.8);
          },
          B(add, c) {                                                     // 달이 기와 위로 뜬다: 해금이 길게, 장구는 살살
            if (c.i === 0) add('gong', 0, 60, 0, 0.8);
            c.beat({ kung: 'x.....o.....', deok: '..o...o.-...' }); if (c.last) c.roll('deok', 6, 6, 0.3, 0.85, 1);
            low(add, c, 0.5); for (const h of c.hs) c.chord('ooh', h.at, h.len - 0.3, 0.13);
            c.pat('harp', '1 2 3 4 5 6 7 6 5 4 3 2', { v: 0.45, d: 2 });
            c.beat({ triangle: 'o...........' }, 0.8);
          },
          C(add, c) {                                                     // 자진모리로 몰아친다: 처음 가락이 두 배로 빨라진다
            if (c.i === 0) { add('gong', 0, 51, 0, 1); add('crash', 0, 0, 0, 0.25); }
            jajin(add, c, 0.85); c.beat({ kick: 'x.....x.....', zill: 'o..-.-o..-.-' }, 0.7);
            c.pat('upright', c.i % 2 ? 'r . f r r f . r' : 'r . f . r . f r', { v: 0.55 });
            c.pat('gayageum', c.i % 2 ? '. . 3 . . 4 . . 3 . 5 4 . . 3 . . 4 . 5 4 . 3 2' : '. . 3 . . 4 . . 3 . 5 4 . . 3 . . 4 . . 3 . 5 4', { v: 0.4 });
            for (const h of c.hs) add('cello', h.at, h.r < 50 ? h.r + 12 : h.r, h.len - 0.2, 0.24);
          },
          C2(add, c) {                                                    // 메기고 받기: 해금이 메기면 모두 손뼉 치며 받는다
            jajin(add, c, 0.92);
            c.pat('upright', 'r . . r r f . r', { v: 0.55 });
            c.pat('gayageum', '3 . . 4 . . 3 . 5 4 . . . . . . . . . . . . . .', { v: 0.42 });
            for (const h of c.hs) add('cello', h.at, h.r < 50 ? h.r + 12 : h.r, h.len - 0.2, 0.28);
            for (const n of c.cnt) add('daegeum', n.q, n.m, n.d, 0.35 * n.v, { g: 'cnt' });
            if (c.last) c.beat({ claps: 'x.....x.....x..x..x..x..', 'tom:51': '............x..x..x..x..' }, 0.8);
            else c.beat({ claps: '............x..x..x..x..', tamb: '............x.ox.ox.ox.o', zill: 'o.....o.....x.....x.....' }, 0.65);
          },
          D(add, c) {                                                     // 온 마당이 돈다: 처음 가락이 제 빠르기로 돌아오고 해금은 같은 가락을 제멋대로 꾸민다. 장구는 계속 달린다
            if (c.i % 2 === 0) add('gong', 0, 51, 0, 0.9);
            if (c.last) c.beat({ kung: 'X..x..x..x..X.....x.....', deok: 'x..x..x.x.x.x...o.....--', kick: 'x.....x.....' }, 0.85);
            else { jajin(add, c, 0.85); c.beat({ kick: 'x.....x.....', claps: '...x.....x..', tamb: 'x-ox-ox-ox-o' }, 0.75); }
            c.pat('upright', c.i % 2 ? 'r . f r r . f r' : 'r - f r r - f -', { v: 0.6 });
            for (const h of c.hs) { c.chord('strings', h.at, h.len - 0.2, 0.08); add('cello', h.at, h.r < 50 ? h.r + 12 : h.r, h.len - (c.last && h.at ? 0.5 : 0.2), 0.26); }
            c.pat('gayageum', c.last ? '4 . 5 6 . 5 4 . 5 6 . 5 4 . . 3 . . 2 . . 1 . .' : '4 . 5 6 . 5 4 . 5 7 . 6 4 . 5 6 . 5 4 . 5 7 . 6', { v: 0.42 });
            c.twin('gayageum', 0, 0.6, 1);
          },
        };
      })(),
    };
  }

  {
    P.SONGS.stage10 = {
      key: 0,
      score: {
        bpm: 112, swing: 0, lead: 'strings', counter: 'trumpet', wet: 0.16, hall: 0.2, hum: 0.4, form: 'I A B C Z',
        level: { mel: 1, cnt: 0.95, back: 1.15, drum: 1.6 },
        Io: { lead: 'trumpet' },
        I: ['C6 1 G5 1/3 A5 1/3 B5 1/3 C6 2', 'A5 1 F5 1/3 G5 1/3 A5 1/3 C6 2', 'Ab5 1 Ab5 1/3 Bb5 1/3 C6 1/3 Bb5 2', 'C6 2 B5 2'],
        Ih: ['C', 'F/C', 'Ab Bb', 'G7sus4 G7'],
        Ap: 'G4 1/3 A4 1/3 B4 1/3',
        Ao: { level: { cnt: 1.37 } },
        A: ['C5 1 E5 1/3 G5 1/3 B5 1/3 C6 1.5 B5 .5', 'A5 1 C6 .5 A5 .5 G5 2', 'F5 1 A5 1/3 B5 1/3 C6 1/3 D6 1.5 C6 .5', 'B5 1 D6 .5 B5 .5 G5 2', 'C5 1 E5 1/3 G5 1/3 B5 1/3 C6 1.5 D6 .5', 'C6 1 A5 .5 F5 .5 A5 2', 'D6 1 C6 .5 A5 .5 B5 1 G5 1', 'C6 3 R 1'],
        Ah: ['C', 'F C/E', 'Dm7', 'G', 'C/E', 'F', 'Dm7 G7', 'C'],
        Ac: ['R 4', 'R 2 C5 1/3 D5 1/3 E5 1/3 G5 1', 'R 4', 'R 2 G4 1/3 A4 1/3 B4 1/3 D5 1', 'R 4', 'R 2 F5 1/3 G5 1/3 A5 1/3 C6 1', 'R 4', 'R 1 G5 1/3 A5 1/3 B5 1/3 C6 1 R 1'],
        Bo: { lead: 'musicbox', counter: 'strings', level: { mel: 0.97, cnt: 0.8 } },
        B: ['D5 .5 G5 .5 B5 .5 G5 .5 D6 1 B5 1', 'E5 .5 G5 .5 B5 .5 G5 .5 E6 1 B5 1', 'C6 .5 E6 .5 C6 .5 A5 .5 G5 1 E5 1', 'F#5 .5 A5 .5 D6 1 A5 1 R 1', 'F5 .5 Bb5 .5 D6 .5 Bb5 .5 F6 1 D6 1', 'G5 .5 Bb5 .5 D6 .5 Bb5 .5 F6 1 D6 1', 'Eb6 .5 D6 .5 C6 .5 Bb5 .5 G5 1 C6 1', 'A5 .5 C6 .5 F6 1 D6 1 B5 1'],
        Bh: ['G', 'Em7', 'C', 'D', 'Bb', 'Gm7', 'Eb', 'F G7'],
        Bc: ['B4 4', 'B4 2 D5 2', 'C5 2 G4 2', 'A4 4', 'D5 4', 'D5 2 Bb4 2', 'Bb4 2 G4 2', 'A4 2 B4 2'],
        Co: { lead: 'flute', counter: 'brass', level: { mel: 1.35, cnt: 1.2, back: 1.25 } },
        C: ['C6 1.5 G5 .5 A5 .5 C6 1 E6 .5', 'D6 1 B5 1 R 2', 'A5 1.5 F5 .5 G5 .5 A5 1 C6 .5', 'B5 1 G5 1 R 2', 'C6 1.5 A5 .5 B5 .5 C6 1 E6 .5', 'Eb6 1.5 C6 .5 Ab5 1 C6 1', 'D6 1.5 Bb5 .5 D6 1 F6 1', 'D6 1.5 C6 .5 D6 1 B5 1'],
        Ch: ['C', 'Em7', 'F', 'G', 'Am', 'Ab', 'Bb', 'G7sus4 G7'],
        Cc: ['R 4', 'R 2 G4+B4. .5 G4+B4. .5 B4+D5 1', 'R 4', 'R 2 G4+B4. .5 G4+B4. .5 B4+D5 1', 'R 4', 'R 3 Ab4 1/3 Bb4 1/3 C5 1/3', 'D5 1 R 2 Bb4 1/3 C5 1/3 D5 1/3', 'F5 1 R 3'],
        Zp: 'G4 1/3 A4 1/3 B4 1/3',
        Zo: { lead: 'strings', counter: 'glock', level: { mel: 1.1, cnt: 1.1, back: 1.2, drum: 1.1 } },
        Z: ['C5 1 E5 .5 G5 .5 C6 1.5 B5 .5', 'A5 1 C6 .5 A5 .5 G5 2', 'F5 1 A5 .5 C6 .5 D6 1.5 C6 .5', 'B5 1 D6 .5 B5 .5 G5 2', 'C5 1 E5 .5 G5 .5 C6 1.5 D6 .5', 'E6 1 D6 .5 C6 .5 A5 2', 'C6 1 Eb6 1 D6 1.5 Bb5 .5', 'E6 3 R 1'],
        Zh: ['C', 'F C/E', 'Dm7', 'G', 'C/E', 'Am', 'Ab Bb', 'C'],
        Zc: ['G5 .5 C6 .5 E6 .5 C6 .5 G6 1 E6 1', 'A5 .5 C6 .5 F6 .5 C6 .5 E6 1 C6 1', 'A5 .5 D6 .5 F6 .5 D6 .5 A6 1 F6 1', 'B5 .5 D6 .5 G6 1 D6 1 R 1', 'G5 .5 C6 .5 E6 .5 C6 .5 G6 1 E6 1', 'A5 .5 C6 .5 E6 1 C6 1 R 1', 'Ab5 .5 C6 .5 Eb6 .5 C6 .5 F6 1 D6 1', 'G5 .5 C6 .5 E6 .5 G6 .5 C6 1 R 1'],
      },
      arr: {
        I(add, c) {                                                       // 하프가 무지개를 긋고 팡파르가 울린다
          if (c.i === 0) { add('chimes', 0, 0, 0, 0.9); add('crash', 0, 0, 0, 0.6); c.run('harp', 0, 1.5, 60, 93, 0.35); }
          for (const h of c.hs) { c.chord('aah', h.at, h.len, 0.22, { n: 3 }); add('tuba', h.at, h.r, h.len * 0.9, 0.4); add('timp', h.at, h.r, 1, 0.9); }
          c.under('trumpet', 0.45, 0.3);
          c.beat({ snare: 'x . . o o o x . . . . .' }, 0.5);
          if (c.hs.length < 2) c.pat('timp', '. . . r . f', { v: 0.6, d: 1.5 });
          if (c.last) { c.roll('timp', 2, 1.9, 0.3, 0.8, 6, 43); c.roll('snare', 2, 2, 0.12, 0.5, 6); add('swell', 0, 0, 4, 0.7); c.run('harp', 2, 2, 65, 93, 0.32); }
        },
        A(add, c) {                                                       // 행진: 튜바와 작은북, 하프가 흐른다
          c.twin('brass', -12, 0.45);
          c.pat('brass', c.i % 2 ? '. . * . . * * .' : '. . * . . . * .', { v: 0.17, d: 0.6 });
          c.pat('tuba', c.i % 2 ? 'r . f . r . a .' : 'r . . . f . r .', { v: 0.42 });
          c.pat('harp', '1 3 5 4 6 5 4 3', { v: 0.32, d: 1.5 });
          c.beat({ snare: c.i < 4 ? 'x...x.o.x...x.o.' : c.i % 2 ? 'x..ox.o.x.o.xooo' : 'x..ox.o.x..ox.o.', kick4: 'x.......x.......' }, 0.5);
          add('timp', 0, c.at(0).r, 1, 0.8); if (c.i % 2) add('timp', 3, c.at(3).five, 1, 0.6);
          if (c.i === 0) add('crash', 0, 0, 0, 0.6);
          if (c.last) { c.run('harp', 2, 2, 62, 91, 0.3, { set: 'G A B C D E F#' }); add('triangle', 2, 0, 0, 0.7); }
        },
        B(add, c) {                                                       // stage1 의 고리: 오르골이 속삭이고, 다섯째 마디에 조가 바뀌며 현악이 이어받는다
          const big = c.i > 3;
          c.twin('marimba', 0, 0.5);
          c.pat('pizzi', big ? 'r * f * r * f *' : 'r . * . f . * .', { v: big ? 0.4 : 0.5, oct: 1 });
          if (!big && c.i > 1) c.twin('flute', 0, 0.4);                                   // 추억처럼: 플루트가 살며시 겹치고 하프가 대답한다
          if (c.i === 2) c.run('harp', 3, 1, 72, 88, 0.3); if (c.i === 3) c.run('harp', 3, 1, 69, 86, 0.32, { set: 'D A' });
          if (big) { c.twin('strings', -12, 0.5); c.pat('harp', '1 4 6 4 7 6 5 4', { v: 0.28, d: 1.5 }); for (const h of c.hs) add('tuba', h.at, h.r, h.len * 0.6, 0.4); }
          c.beat(big ? { triangle: 'x...x...', kick4: 'x...x...', brush: '..x...x.', snap: '..x...x.' } : { 'block:84': 'x...x...', 'block:79': '..x...x.', triangle: c.i > 1 ? 'x...x...' : 'x.......' }, 1);
          if (c.i === 4) add('chimes', 0, 0, 0, 0.6);
          if (c.last) { c.roll('timp', 2, 2, 0.2, 0.6, 6, 43); add('swell', 0, 0, 4, 0.5); }
        },
        C(add, c) {                                                       // 로비의 고리: 온 왕국이 손뼉으로 대답하고, 뒤의 네 마디는 라♭·시♭ 화음을 딛고 올라간다
          const climb = c.i > 3, hole = c.i === 1 || c.i === 3;
          c.twin('glock', 0, 0.5);
          c.twin('trumpet', -12, 0.5);
          c.pat('tuba', climb ? 'r r . r r r . r' : 'r . f . r . f .', { v: 0.4 });
          c.pat('piano', climb ? '* . * * * . * *' : '. . * . . . * .', { v: 0.2 });
          for (const h of c.hs) c.chord('strings', h.at, h.len, climb ? 0.19 : 0.15, { n: 3 });
          c.beat({ kick4: 'x . . . x . . .', tamb: '. o x o . o x o', claps: hole ? '. . . . x x X .' : '. . x . . . x .' });
          if (climb) { add('timp', 0, c.at(0).r, 1, 0.8); add('timp', 2, c.at(2).r, 1, 0.7); c.beat({ snare: c.last ? 'oooooooooooooooo' : 'o..oo.o.o..oo.o.' }, 0.35 + 0.05 * (c.i - 4)); }
          if (c.i === 5 || c.i === 6) c.run('harp', 2, 2, 60, c.i === 5 ? 84 : 92, 0.28);
          if (c.last) { c.roll('timp', 2, 1.9, 0.3, 0.9, 6, 43); add('swell', 0, 0, 4, 0.8); }
        },
        Z(add, c) {                                                       // 피날레: 왕국의 주제 위로 stage1 의 고리가 종소리로 겹친다
          c.twin('trumpet', c.mel.some((n) => n.m > 84) ? -12 : 0, 0.5); c.twin('brass', -12, 0.4);
          c.pat('tuba', c.i % 2 ? 'r . f . r . a .' : 'r . r . f . r .', { v: 0.45 });
          for (const h of c.hs) c.chord('aah', h.at, h.len, 0.2, { n: 3 });
          c.pat('harp', '1 3 5 4 6 5 4 3', { v: 0.28, d: 1.5 });
          if (c.i % 2) { c.chord('brass', 2.5, 0.3, 0.3); c.chord('brass', 3, 0.8, 0.34); }
          c.beat({ snare: c.i % 2 ? 'x..ox.o.x.o.xooo' : 'x..ox.o.x..ox.o.', kick4: 'x...x...x...x...', claps: '....x.......x...', tamb: '..x...x...x...x.' }, 0.65);
          add('timp', 0, c.at(0).r, 1, 0.9); add('timp', 2, c.at(2).five, 1, 0.7);
          if (c.i === 0 || c.i === 4) add('crash', 0, 0, 0, 0.7);
          if (c.i === 6) c.run('harp', 2, 2, 60, 86, 0.3);
          if (c.last) { add('crash', 0, 0, 0, 0.6); c.roll('timp', 2, 1.9, 0.2, 0.8, 6, 43); c.roll('snare', 2, 2, 0.1, 0.45, 6); }
        },
      },
    };
  }
})();

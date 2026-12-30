'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  const FAR = P.FAR = { art: {}, song: {}, claw: {} };
  P.addStage = (n, make) => { FAR.art[n] = make; };

  FAR.ST = [
    { n: 6, name: '버섯 숲', short: '버섯', hue: '#4f9a52', piece: '#ff6b6b', phys: {},
      story: ['소원별이 너무 밝았다.<br>무지개 다섯 색이 달아났다.', '“빨강? 나 부른 거야?”', '바늘이<br>나뭇잎 뒤에 숨는다.'],
      end: ['빨강은 버섯인 척했다.<br>키가 제일 컸다.', '숲을 나오니 모래뿐이다.<br>물은 두고 왔다.'],
      rule: { name: '나뭇잎 바늘', tip: '바늘이 나뭇잎 뒤에 숨는다' } },
    { n: 7, name: '모래 사막', short: '사막', hue: '#d98a2b', piece: '#ffc93c', phys: {}, lod: 2,
      story: ['노랑이 사막에 숨었다.<br>모래도 노랗다.', '“찾으면 깨워 줘.”', '바늘이 둘로 보인다.<br>흐린 쪽이 가짜다.'],
      end: ['노랑은 오아시스에서<br>수영 중이었다.', '밤이 되자 음악이 들렸다.<br>사막 한가운데서.'],
      rule: { name: '신기루 바늘', tip: '흐린 바늘은 가짜' } },
    { n: 8, name: '유령 놀이공원', short: '유령', hue: '#7a4fc0', piece: '#63d98a', phys: {},
      story: ['문 닫은 놀이공원에<br>불이 켜져 있다.', '“쉿, 잔치 중이에요.”', '유령이 칸을 밀고 다닌다.<br>바늘과 겹칠 때 잡기.'],
      end: ['전구를 하나 뺐더니<br>초록이었다.', '밖으로 나왔다.<br>달이 집채만 하다.'],
      rule: { name: '움직이는 칸', tip: '칸이 바늘과 겹칠 때 잡기' } },
    { n: 9, name: '달맞이 한옥 마을', short: '달맞이', hue: '#3d6fb5', piece: '#5aa9ff', phys: {}, lod: 3,
      story: ['마을에 잔치가 열렸다.<br>파랑도 어딘가에 와 있다.', '“떡 하나 주면 알려 줄게.”', '칸이 커졌다 작아졌다 한다.<br>클 때 잡기.'],
      end: ['초롱 하나가 코를 골았다.<br>파랑이 자고 있었다.', '지붕에서 하늘까지<br>구름 계단이 이어졌다.'],
      rule: { name: '보름달 칸', tip: '칸이 커질 때 잡기' } },
    { n: 10, name: '무지개 구름 왕국', short: '구름', hue: '#e0609c', piece: '#b784ff', phys: { gravity: 84, bounce: 0.4 }, lod: 2,
      story: ['구름 위에 성이 있다.<br>계단은 3021칸이었다.', '“신발은 벗어.”', '떨어진 인형이 튀어 오른다.<br>게이지도 자꾸 바뀐다.'],
      end: ['보라를 끼웠다.<br>무지개가 다시 떴다.', '“무지개 끝은 어디야?”<br>“네 방 창문.”'],
      rule: { name: '구름 바닥', tip: '떨어지면 튀어 오른다' } },
  ];

  FAR.CHAPTERS = [
    ['이끼 낀 오솔길', '', [1.74, 0.088, 0.282, 0.546, 0, 0.05], [1.65, 0.084, 0.278, 0.537, 0, 0.13]],
    ['낙엽 이불', '위에 있는 인형부터', [1.65, 0.084, 0.273, 0.532, 0, 0.16], [1.55, 0.082, 0.268, 0.523, 0, 0.19]],
    ['우거진 나뭇잎', '더 커진 나뭇잎', [1.55, 0.082, 0.268, 0.519, 0, 0.22], [1.46, 0.079, 0.264, 0.51, 0, 0.26]],
    ['둘이서 소풍', '목표 2개', [1.62, 0.084, 0.273, 0.528, 0, 0.18], [1.5, 0.081, 0.264, 0.514, 0, 0.22]],

    ['아지랑이 언덕', '', [1.64, 0.085, 0.265, 0.518, 0, 0, 0.15], [1.55, 0.083, 0.261, 0.505, 0, 0, 0.38]],
    ['모래 속 보물', '색이 다른 인형을 찾으세요', [1.55, 0.082, 0.261, 0.505, 0, 0, 0.45], [1.46, 0.079, 0.252, 0.492, 0, 0, 0.5]],
    ['모래바람 바늘', '바늘이 빨라졌다 느려졌다 한다', [1.47, 0.08, 0.252, 0.496, 0.2, 0, 0.5], [1.4, 0.076, 0.248, 0.483, 0.28, 0, 0.56]],
    ['오아시스 가는 길', '목표 2개', [1.53, 0.082, 0.261, 0.505, 0, 0, 0.5], [1.42, 0.078, 0.252, 0.487, 0.1, 0, 0.58]],

    ['깜짝 입장권', '', [1.63, 0.086, 0.257, 0.498, 0, 0, 0, 0.05], [1.54, 0.083, 0.249, 0.486, 0, 0, 0, 0.14]],
    ['거울의 방', '색이 다른 인형을 찾으세요', [1.53, 0.082, 0.249, 0.486, 0, 0, 0, 0.17], [1.44, 0.079, 0.245, 0.473, 0, 0, 0, 0.21]],
    ['롤러코스터', '더 멀리 움직이는 칸', [1.44, 0.079, 0.245, 0.473, 0, 0, 0, 0.24], [1.36, 0.076, 0.237, 0.461, 0, 0, 0, 0.29]],
    ['한밤의 퍼레이드', '목표 2개', [1.5, 0.081, 0.249, 0.481, 0, 0, 0, 0.2], [1.39, 0.077, 0.241, 0.465, 0, 0, 0, 0.25]],

    ['초승달 고개', '', [1.53, 0.081, 0.237, 0.466, 0, 0, 0, 0, 0.1], [1.44, 0.078, 0.233, 0.454, 0, 0, 0, 0, 0.27]],
    ['장독대 숨바꼭질', '위에 있는 인형부터', [1.43, 0.077, 0.233, 0.45, 0, 0, 0, 0, 0.32], [1.34, 0.075, 0.225, 0.438, 0, 0, 0, 0, 0.36]],
    ['그믐달 바늘', '더 작아지는 칸', [1.34, 0.074, 0.225, 0.438, 0, 0, 0, 0, 0.4], [1.26, 0.071, 0.221, 0.431, 0, 0, 0, 0, 0.46]],
    ['잔칫날 짝꿍', '목표 2개', [1.4, 0.076, 0.229, 0.446, 0, 0, 0, 0, 0.35], [1.29, 0.073, 0.221, 0.435, 0, 0, 0, 0, 0.42]],

    ['구름 계단', '', [1.39, 0.077, 0.225, 0.435, 0, 0.08], [1.31, 0.075, 0.217, 0.424, 0, 0.19]],
    ['소나기 신기루', '흐린 바늘은 가짜', [1.33, 0.075, 0.217, 0.424, 0.15, 0, 0.5], [1.25, 0.072, 0.214, 0.413, 0.22, 0, 0.58]],
    ['바람 부는 성벽', '칸이 바늘과 겹칠 때 잡기', [1.3, 0.074, 0.217, 0.42, 0, 0, 0, 0.24], [1.21, 0.071, 0.21, 0.409, 0, 0, 0, 0.29]],
    ['무지개 다리', '움직이고 작아지는 칸', [1.31, 0.073, 0.214, 0.42, 0, 0, 0, 0.14, 0.28], [1.21, 0.07, 0.21, 0.409, 0, 0, 0, 0.2, 0.36]],
  ];

  FAR.ROWS = [
    ['acorn', 0, 10, 0, 61], ['ladybug', 0, 11, 1, 21], ['hedgehog', 0, 11, 1, 1], ['mushroom', 0, 12, 1, 11], ['squirrel', 0, 11, 1, 28],
    ['snail', 1, 12, 1, 40], ['ladybug', 1, 12, 0, 14], ['raccoon', 1, 13, 0, 320], ['acorn', 1, 12, 0, 54], ['beaver', 1, 11, 0, 86],
    ['mushroom', 0, 11, 0, 93], ['squirrel', 1, 12, 2, 156], ['snail', 0, 12, 1, 12], ['hedgehog', 1, 13, 0, 87], ['raccoon', 0, 11, 1, 82],
    ['ladybug', 0, 9, 0, 44, 2], ['acorn', 0, 9, 0, 63, 2], ['hedgehog', 0, 8, 0, 188, 2], ['squirrel', 1, 7, 0, 55, 2], ['mushroom', 1, 7, 0, 13, 2],

    ['meerkat', 0, 10, 0, 29], ['fennec', 0, 11, 0, 19], ['genie', 0, 11, 1, 21], ['scorpion', 0, 12, 0, 330], ['cactus', 0, 12, 0, 94],
    ['cobra', 1, 11, 1, 58], ['fennec', 1, 13, 0, 79], ['sphinx', 1, 12, 0, 32], ['meerkat', 1, 10, 0, 80], ['camel', 1, 12, 0, 5],
    ['scorpion', 1, 11, 1, 71], ['genie', 1, 12, 0, 67], ['cactus', 1, 12, 1, 40], ['cobra', 0, 12, 0, 12], ['sphinx', 0, 8, 0, 16, 2],
    ['meerkat', 0, 6, 0, 17, 2, 1.6], ['fennec', 0, 10, 0, 58, 2], ['genie', 0, 10, 0, 69, 2], ['cactus', 0, 7, 0, 77, 2], ['camel', 0, 9, 0, 69, 2, 1.6],

    ['ghost', 0, 10, 0, 9], ['bat', 0, 11, 0, 67], ['popcorn', 0, 11, 1, 7], ['witch', 0, 12, 1, 7], ['clown', 0, 11, 1, 52],
    ['bat', 1, 11, 1, 78], ['pumpkin', 1, 11, 0, 80], ['mummy', 1, 13, 0, 56], ['ghost', 1, 12, 0, 11], ['franken', 1, 8, 0, 164, 2],
    ['witch', 1, 11, 1, 30], ['clown', 1, 12, 1, 44], ['popcorn', 1, 12, 0, 49], ['mummy', 0, 9, 0, 13, 2], ['pumpkin', 0, 8, 1, 77, 2],
    ['bat', 0, 8, 0, 52, 2], ['ghost', 0, 7, 0, 1, 2], ['popcorn', 0, 7, 0, 1, 2], ['witch', 0, 8, 0, 66, 2], ['ghost', 1, 7, 0, 36, 2],

    ['songpyeon', 0, 9, 0, 30], ['magpie', 0, 11, 0, 315], ['pouch', 0, 11, 1, 27], ['crane', 0, 12, 1, 88], ['dokkaebi', 0, 12, 2, 314],
    ['pouch', 1, 12, 0, 216], ['magpie', 1, 13, 0, 72], ['dragon', 1, 13, 0, 16], ['songpyeon', 1, 11, 1, 80], ['tiger', 1, 8, 0, 1, 2],
    ['crane', 1, 11, 1, 5], ['dokkaebi', 1, 9, 0, 48, 2], ['haetae', 1, 13, 0, 313], ['dragon', 0, 12, 1, 307], ['tiger', 0, 11, 1, 30],
    ['songpyeon', 0, 8, 0, 72, 2], ['magpie', 0, 8, 0, 13, 2], ['pouch', 1, 9, 0, 277, 2], ['crane', 0, 9, 0, 26, 2], ['haetae', 0, 9, 0, 85, 2, 1.6],

    ['raindrop', 0, 10, 0, 33], ['cloudy', 0, 11, 1, 29], ['bolt', 0, 11, 1, 310], ['angel', 0, 12, 1, 2], ['rainbow', 0, 11, 1, 51],
    ['cloudy', 1, 11, 1, 76], ['angel', 1, 10, 0, 116], ['balloon', 1, 11, 1, 371], ['bolt', 1, 12, 1, 52], ['swan', 1, 9, 0, 20, 2],
    ['raindrop', 1, 11, 0, 49], ['rainbow', 1, 10, 0, 59], ['griffin', 1, 8, 0, 347, 2], ['balloon', 0, 12, 2, 46], ['swan', 0, 11, 1, 46],
    ['cloudy', 0, 7, 0, 34, 2], ['bolt', 0, 10, 0, 333, 2], ['raindrop', 1, 8, 0, 375, 2], ['angel', 0, 7, 0, 143, 2], ['griffin', 0, 8, 0, 4, 2, 1.6],
  ];
  FAR.WANT = [[88, 83], [86, 80], [84, 77], [82, 74], [80, 70]];      // '보통'이 깨기를 바라는 비율(%). 스테이지의 첫 라운드 → 마지막 라운드

  Object.assign(P.EN = P.EN || {}, {
    '버섯 숲': 'Mushroom Forest', '버섯': 'Forest', '모래 사막': 'Sandy Desert', '사막': 'Desert', '유령 놀이공원': 'Ghostly Funfair', '유령': 'Funfair', '달맞이 한옥 마을': 'Moonlit Hanok Village', '달맞이': 'Hanok', '무지개 구름 왕국': 'Rainbow Cloud Kingdom', '구름': 'Clouds',
    '소원별이 너무 밝았다.<br>무지개 다섯 색이 달아났다.': 'The Wishing Star was too bright.<br>The five rainbow colors ran off.',
    '“빨강? 나 부른 거야?”': '“Red? You mean me?”',
    '바늘이<br>나뭇잎 뒤에 숨는다.': 'The needle hides<br>behind the leaves.',
    '빨강은 버섯인 척했다.<br>키가 제일 컸다.': 'Red posed as a mushroom.<br>The tallest one.', '숲을 나오니 모래뿐이다.<br>물은 두고 왔다.': 'Past the forest, only sand.<br>Forgot the water.',
    '나뭇잎 바늘': 'Leafy Needle', '바늘이 나뭇잎 뒤에 숨는다': 'The needle hides behind leaves',
    '노랑이 사막에 숨었다.<br>모래도 노랗다.': 'Yellow hid in the desert.<br>The sand is yellow, too.', '“찾으면 깨워 줘.”': '“Wake me when you find it.”',
    '바늘이 둘로 보인다.<br>흐린 쪽이 가짜다.': 'There are two needles.<br>The faint one is fake.', '노랑은 오아시스에서<br>수영 중이었다.': 'Yellow was in the oasis.<br>Swimming.', '밤이 되자 음악이 들렸다.<br>사막 한가운데서.': 'That night there was music.<br>In the middle of the desert.',
    '신기루 바늘': 'Mirage Needle', '흐린 바늘은 가짜': 'The faint needle is fake',
    '문 닫은 놀이공원에<br>불이 켜져 있다.': 'The funfair is closed.<br>The lights are on.', '“쉿, 잔치 중이에요.”': '“Shh. We\'re having a party.”',
    '유령이 칸을 밀고 다닌다.<br>바늘과 겹칠 때 잡기.': 'Ghosts push the zones.<br>GRAB when they meet the needle.', '전구를 하나 뺐더니<br>초록이었다.': 'Took out one light bulb.<br>It was Green.', '밖으로 나왔다.<br>달이 집채만 하다.': 'Back outside.<br>The moon is as big as a house.',
    '움직이는 칸': 'Moving Zones', '칸이 바늘과 겹칠 때 잡기': 'GRAB when zone and needle meet',
    '마을에 잔치가 열렸다.<br>파랑도 어딘가에 와 있다.': 'The village is having a feast.<br>Blue is here somewhere.', '“떡 하나 주면 알려 줄게.”': '“One rice cake and I\'ll tell you.”',
    '칸이 커졌다 작아졌다 한다.<br>클 때 잡기.': 'The zones grow and shrink.<br>GRAB when they are big.', '초롱 하나가 코를 골았다.<br>파랑이 자고 있었다.': 'One lantern was snoring.<br>Blue was inside.', '지붕에서 하늘까지<br>구름 계단이 이어졌다.': 'Cloud stairs went<br>from the roof to the sky.',
    '보름달 칸': 'Full Moon Zones', '칸이 커질 때 잡기': 'GRAB when the zone is big',
    '구름 위에 성이 있다.<br>계단은 3021칸이었다.': 'A castle on the clouds.<br>3,021 stairs to get there.', '“신발은 벗어.”': '“Shoes off.”',
    '떨어진 인형이 튀어 오른다.<br>게이지도 자꾸 바뀐다.': 'Dropped dolls bounce.<br>The gauge keeps changing.', '보라를 끼웠다.<br>무지개가 다시 떴다.': 'Violet went in last.<br>The rainbow is back.', '“무지개 끝은 어디야?”<br>“네 방 창문.”': '“Where does the rainbow end?”<br>“Your window.”',
    '구름 바닥': 'Cloud Floor',
    '이끼 낀 오솔길': 'Mossy Path', '낙엽 이불': 'Blanket of Leaves', '우거진 나뭇잎': 'Thick Leaves', '더 커진 나뭇잎': 'Bigger leaves', '둘이서 소풍': 'Picnic for Two',
    '아지랑이 언덕': 'Heat Haze Hill', '모래 속 보물': 'Buried Treasure', '모래바람 바늘': 'Sandstorm Needle', '오아시스 가는 길': 'Road to the Oasis',
    '깜짝 입장권': 'Surprise Ticket', '거울의 방': 'Hall of Mirrors', '롤러코스터': 'Roller Coaster', '더 멀리 움직이는 칸': 'Zones move farther', '한밤의 퍼레이드': 'Midnight Parade',
    '초승달 고개': 'Crescent Pass', '장독대 숨바꼭질': 'Jar Hideout', '그믐달 바늘': 'Dark Moon Needle', '더 작아지는 칸': 'Zones get even smaller', '잔칫날 짝꿍': 'Feast Partners',
    '구름 계단': 'Cloud Stairs', '소나기 신기루': 'Rainy Mirage', '바람 부는 성벽': 'Windy Ramparts', '무지개 다리': 'Rainbow Bridge', '움직이고 작아지는 칸': 'Zones move and shrink',
  });
})();

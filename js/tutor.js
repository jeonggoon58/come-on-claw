'use strict';
(function () {
  const P = window.PC;
  if (!P) return;
  Object.assign(P.EN = P.EN || {}, {
    '튜토리얼': 'Tutorial', '연습': 'Practice',
    '앞뒤로 빗나갔다': 'Depth was off', '옆으로 빗나갔다': 'Off to the side', '바늘이 분홍 칸을 벗어났다': 'Needle missed the pink',
    '옆 인형에 걸렸다': 'Blocked by another doll', '위 인형에 걸렸다': 'Blocked by the doll on top', '다시 한 번': 'Try again', '다시 하기': 'Try again', '표시한 인형이 아니다': 'Not the marked doll',
    '1-1 시작': 'Start 1-1',
    '두 개 모두 뽑기': 'Win both dolls', '별사탕: 별 +1': 'Star Candy: +1 star', '돋보기: 목표가 빛남': 'Magnifier: goal glows',
    '되감기 태엽: 방금 한 번 취소': 'Rewind Key: undo a try', '배치 리셋권: 인형 다시 섞기': 'Shuffle Ticket: mix the dolls',
    '기계 둘러보기': 'The Machine',
    '집게 옮기기': 'Moving the Claw',
    '옆에서 보기': 'Side View',
    '화살표로 맞추기': 'Fine Tuning',
    '혼자 뽑기': 'On Your Own',
    '별과 시간': 'Stars & Time',
    '인형 모으기': 'Collecting',
    '안녕하세요, 삐아리예요!': 'Hi, I\'m Chickie!',
    '인형 뽑는 법, 하나씩 알려 줄게요.': 'I\'ll show you how to win dolls, step by step.',
    '해 보기': 'Try it',
    '좋아요!': 'Got it!',
    '오늘은 <b>{name}</b>부터 뽑아 봐요.': 'Let\'s go for <b>{name}</b> first.',
    '이게 <b>집게</b>예요. 인형 위로 옮긴 다음, 내려서 잡아요.': 'This is the <b>claw</b>. Move it over a doll, then drop it to grab.',
    '잡은 인형이 <b>이 구멍</b>으로 떨어지면 성공!': 'Drop the doll in <b>this hole</b> and you win it!',
    '<b>조이스틱</b>을 밀면 집게가 그쪽으로 움직여요.': 'Push the <b>joystick</b> and the claw goes that way.',
    '집게 밑의 <b>화살표</b> 보이죠? 집게가 내려갈 자리예요. 1스테이지에서만 보여요.': 'See the <b>arrow</b> under the claw? It lands right there. You only get it in Stage 1.',
    '앞에서만 보면 <b>앞뒤</b>가 맞는지 알기 어려워요.': 'From the front it\'s hard to judge <b>depth</b>.',
    '옆에서 보니까 <b>앞뒤</b>가 어긋나 있죠?': 'See? From the side, the <b>depth</b> is off.',
    '옆에서 봐도 잘 맞네요! 잡기 전에 꼭 한 번 돌려 봐요.': 'Lined up from the side too! Always take a look before you grab.',
    '조이스틱 둘레의 <b>화살표</b>는 집게를 조금씩 옮겨요. 꾹 누르면 계속 가요.': 'The <b>arrows</b> around the stick nudge the claw. Hold one to keep going.',
    '딱 맞았어요! 이 막대는 <b>집는 힘</b>이에요. 바늘이 왔다 갔다 하죠?': 'Perfect spot! This bar is your <b>grip</b>. See the needle swing?',
    '<b>분홍 칸</b>에서 누르면 가장 세게 잡아요. 멀어질수록 힘이 빠져요.': 'Press on <b>pink</b> for the strongest grip. The farther off, the weaker.',
    '뽑았다! 이제 <b>목표</b>를 보고 혼자 뽑아 봐요. 위에 나온 인형이 목표예요.': 'You got it! Now try one alone. Your <b>goal</b> is shown up here.',
    '잘했어요! 이제 규칙이에요. <b>별</b>은 잡을 수 있는 횟수예요. 한 번 잡을 때마다 하나씩 꺼져요.': 'Nice! Now the rules. <b>Stars</b> are your tries. Each grab uses one.',
    '별이 다 꺼지기 전에 목표를 뽑으면 <b>클리어</b>!': 'Win the goal before the stars run out to <b>clear</b> the round!',
    '별 하나에 <b>30초</b>예요. 시간이 다 되면 집게가 저절로 내려가요.': 'You get <b>30 seconds</b> per star. When time\'s up, the claw drops by itself.',
    '날개 달린 <b>별 인형</b>을 뽑으면 별이 2개 늘어요.': 'Win a winged <b>star doll</b> for 2 more stars.',
    '막힐 때는 <b>아이템</b>을 써요. 여기에 나와요.': 'Stuck? Use an <b>item</b>. They show up here.',
    '인형을 뽑으면 <b>단추</b>가 하나 생겨요. 같은 인형 단추 넷이면 내 방으로 와요.': 'Each win gives one <b>button</b>. Four of the same doll and it moves into your room.',
    '라운드를 시작할 때 <b>코인</b>을 하나 써요. 코인은 10분에 하나씩 채워져요.': 'Each round costs one <b>coin</b>. You get a new one every 10 minutes.',
    '클리어하면 <b>골드</b>를 받아요. 상점에서 가구를 사서 방을 꾸며요.': 'Clear rounds for <b>gold</b>. Spend it on furniture for your room.',
    '다 배웠어요!': 'That\'s everything!',
    '이제 진짜 기계로 가 볼까요?': 'Ready for the real machine?',
    '분홍 공을 밀어서 집게를 움직여 보세요.': 'Push the pink ball to move the claw.',
    '집게를 <b>{name}</b> 위로 옮겨 보세요.': 'Move the claw over <b>{name}</b>.',
    '유리를 <b>옆으로</b> 밀어서 돌려 보세요.': 'Swipe the glass <b>sideways</b> to turn it.',
    '화살표로 <b>앞뒤</b>를 맞춰 보세요.': 'Fix the <b>depth</b> with the arrows.',
    '화살표로 <b>좌우</b>를 맞춰 보세요.': 'Line up <b>left and right</b> with the arrows.',
    '화살표를 한 번 눌러 보세요.': 'Tap an arrow once.',
    '바늘이 <b>분홍 칸</b>에 올 때 잡기!': 'GRAB when the needle hits <b>pink</b>!',
    '이번에는 혼자 해 봐요!': 'Your turn, all by yourself!',
    '위로 옮기고, 옆에서 보고, 분홍 칸에서 잡기!': 'Move over it, check the side, GRAB on pink!',
    '집게부터 옮겨야 해요.': 'Move the claw first.',
    '잡았다! 구멍까지 지켜봐요.': 'Got it! Watch it to the hole.',
    '내려간다…': 'Going down…',
    '앞뒤가 어긋났어요. 유리를 돌려서 옆에서 보고, 화살표로 맞춰요.': 'The depth was off. Turn the glass, look from the side, then use the arrows.',
    '옆으로 벗어났어요. 인형 한가운데를 노려요.': 'Off to the side. Aim for the middle of the doll.',
    '바늘이 분홍 칸을 벗어났어요. 바늘은 또 오니까 느긋하게 기다려요.': 'The needle missed the pink. It always comes back, so take your time.',
    '옆 인형에 발톱이 걸렸어요. 빈 쪽으로 살짝 비켜서 잡아요.': 'A claw hit the doll next to it. Shift a little toward the open side.',
    '위에 얹힌 인형에 걸렸어요. 위에 있는 것부터 치워요.': 'The doll on top got in the way. Clear that one first.',
    '출구 칸막이에 걸렸어요. 가끔 이럴 때도 있어요.': 'It bumped the wall by the hole. That happens sometimes.',
    '귀나 꼬리는 잘 빠져요. 몸통을 잡아요.': 'Ears and tails slip out. Grab the body.',
    '다른 인형이 나왔어요. 목표 인형을 노려요.': 'That\'s a different doll. Go for the goal.',
    '놓쳤어요. 진짜 기계도 한 번에는 잘 안 돼요.': 'It slipped. Real machines rarely give one up on the first try either.',
  });
  Object.assign(P.JA = P.JA || {}, {
    '튜토리얼': 'チュートリアル', '연습': '練習',
    '앞뒤로 빗나갔다': '前後にずれた', '옆으로 빗나갔다': '左右にずれた', '바늘이 분홍 칸을 벗어났다': '針がピンクを外れた',
    '옆 인형에 걸렸다': 'となりに引っかかった', '위 인형에 걸렸다': '上のぬいぐるみに当たった', '다시 한 번': 'もう一度', '다시 하기': 'もう一度', '표시한 인형이 아니다': '目印のぬいぐるみとちがう',
    '1-1 시작': '1-1 スタート',
    '두 개 모두 뽑기': '両方ともゲット', '별사탕: 별 +1': 'こんぺいとう：星 +1', '돋보기: 목표가 빛남': '虫めがね：目標が光る',
    '되감기 태엽: 방금 한 번 취소': '巻きもどし：1回取り消し', '배치 리셋권: 인형 다시 섞기': 'シャッフル券：まぜ直す',
    '기계 둘러보기': 'マシンの見かた',
    '집게 옮기기': 'アームを動かす',
    '옆에서 보기': '横から見る',
    '화살표로 맞추기': '矢印で調整',
    '혼자 뽑기': 'ひとりで挑戦',
    '별과 시간': '星と時間',
    '인형 모으기': 'あつめよう',
    '안녕하세요, 삐아리예요!': 'こんにちは、ぴよすけです！',
    '인형 뽑는 법, 하나씩 알려 줄게요.': 'ぬいぐるみの取りかた、ひとつずつ教えますね。',
    '해 보기': 'やってみる',
    '좋아요!': 'オッケー！',
    '오늘은 <b>{name}</b>부터 뽑아 봐요.': 'まずは<b>{name}</b>をねらいましょう。',
    '이게 <b>집게</b>예요. 인형 위로 옮긴 다음, 내려서 잡아요.': 'これが<b>アーム</b>。ぬいぐるみの上まで動かして、下ろしてつかみます。',
    '잡은 인형이 <b>이 구멍</b>으로 떨어지면 성공!': 'つかんだ子が<b>この穴</b>に落ちたら成功！',
    '<b>조이스틱</b>을 밀면 집게가 그쪽으로 움직여요.': '<b>スティック</b>をたおすと、アームがそっちへ動きます。',
    '집게 밑의 <b>화살표</b> 보이죠? 집게가 내려갈 자리예요. 1스테이지에서만 보여요.': 'アームの下の<b>矢印</b>、見えますか？そこに下ります。出るのはステージ1だけです。',
    '앞에서만 보면 <b>앞뒤</b>가 맞는지 알기 어려워요.': '正面からだと<b>前後</b>がずれていても気づきにくいです。',
    '옆에서 보니까 <b>앞뒤</b>가 어긋나 있죠?': 'ほら、横から見ると<b>前後</b>がずれてますね。',
    '옆에서 봐도 잘 맞네요! 잡기 전에 꼭 한 번 돌려 봐요.': '横から見てもばっちり！つかむ前に一度は回してみましょう。',
    '조이스틱 둘레의 <b>화살표</b>는 집게를 조금씩 옮겨요. 꾹 누르면 계속 가요.': 'スティックのまわりの<b>矢印</b>で少しずつ動かせます。長押しで動き続けます。',
    '딱 맞았어요! 이 막대는 <b>집는 힘</b>이에요. 바늘이 왔다 갔다 하죠?': 'ぴったり！このバーは<b>つかむ力</b>。針が行ったり来たりしてますね。',
    '<b>분홍 칸</b>에서 누르면 가장 세게 잡아요. 멀어질수록 힘이 빠져요.': '<b>ピンク</b>で押すといちばん強くつかめます。離れるほど弱くなります。',
    '뽑았다! 이제 <b>목표</b>를 보고 혼자 뽑아 봐요. 위에 나온 인형이 목표예요.': '取れた！次はひとりで挑戦。上に出ている子が<b>目標</b>です。',
    '잘했어요! 이제 규칙이에요. <b>별</b>은 잡을 수 있는 횟수예요. 한 번 잡을 때마다 하나씩 꺼져요.': '上手！次はルール。<b>星</b>はつかめる回数で、1回ごとに1つ消えます。',
    '별이 다 꺼지기 전에 목표를 뽑으면 <b>클리어</b>!': '星が全部消える前に目標を取れば<b>クリア</b>！',
    '별 하나에 <b>30초</b>예요. 시간이 다 되면 집게가 저절로 내려가요.': '星1つにつき<b>30秒</b>。時間切れになるとアームが勝手に下ります。',
    '날개 달린 <b>별 인형</b>을 뽑으면 별이 2개 늘어요.': '羽のある<b>星ドール</b>を取ると星が2つ増えます。',
    '막힐 때는 <b>아이템</b>을 써요. 여기에 나와요.': '困ったら<b>アイテム</b>。ここに出ます。',
    '인형을 뽑으면 <b>단추</b>가 하나 생겨요. 같은 인형 단추 넷이면 내 방으로 와요.': '取ると<b>ボタン</b>が1つ。同じ子のボタンが4つでマイルームに来ます。',
    '라운드를 시작할 때 <b>코인</b>을 하나 써요. 코인은 10분에 하나씩 채워져요.': 'ラウンドを始めるたびに<b>コイン</b>を1枚使います。10分に1枚ずつ戻ります。',
    '클리어하면 <b>골드</b>를 받아요. 상점에서 가구를 사서 방을 꾸며요.': 'クリアすると<b>ゴールド</b>がもらえます。家具を買って部屋をかざりましょう。',
    '다 배웠어요!': 'これで全部です！',
    '이제 진짜 기계로 가 볼까요?': 'さあ、本物のマシンへ行きましょう！',
    '분홍 공을 밀어서 집게를 움직여 보세요.': 'ピンクの玉をたおしてアームを動かしてみて。',
    '집게를 <b>{name}</b> 위로 옮겨 보세요.': 'アームを<b>{name}</b>の上へ動かしてみて。',
    '유리를 <b>옆으로</b> 밀어서 돌려 보세요.': 'ガラスを<b>横に</b>スワイプして回してみて。',
    '화살표로 <b>앞뒤</b>를 맞춰 보세요.': '矢印で<b>前後</b>を合わせてみて。',
    '화살표로 <b>좌우</b>를 맞춰 보세요.': '矢印で<b>左右</b>を合わせてみて。',
    '화살표를 한 번 눌러 보세요.': '矢印を1回押してみて。',
    '바늘이 <b>분홍 칸</b>에 올 때 잡기!': '針が<b>ピンク</b>に来たらキャッチ！',
    '이번에는 혼자 해 봐요!': '今度はひとりでやってみて！',
    '위로 옮기고, 옆에서 보고, 분홍 칸에서 잡기!': '上へ動かして、横から見て、ピンクでキャッチ！',
    '집게부터 옮겨야 해요.': '先にアームを動かしましょう。',
    '잡았다! 구멍까지 지켜봐요.': 'つかんだ！穴まで見守りましょう。',
    '내려간다…': '下りていく…',
    '앞뒤가 어긋났어요. 유리를 돌려서 옆에서 보고, 화살표로 맞춰요.': '前後がずれてました。ガラスを回して横から見て、矢印で合わせましょう。',
    '옆으로 벗어났어요. 인형 한가운데를 노려요.': '左右にずれてました。ぬいぐるみのまん中をねらいましょう。',
    '바늘이 분홍 칸을 벗어났어요. 바늘은 또 오니까 느긋하게 기다려요.': '針がピンクを外れました。また来るので、あせらず待ちましょう。',
    '옆 인형에 발톱이 걸렸어요. 빈 쪽으로 살짝 비켜서 잡아요.': 'ツメがとなりの子に当たりました。空いているほうへ少しずらしましょう。',
    '위에 얹힌 인형에 걸렸어요. 위에 있는 것부터 치워요.': '上に乗っている子に当たりました。先に上からどかしましょう。',
    '출구 칸막이에 걸렸어요. 가끔 이럴 때도 있어요.': '落とし口の仕切りに当たりました。たまにあります。',
    '귀나 꼬리는 잘 빠져요. 몸통을 잡아요.': '耳やしっぽは抜けやすいです。体をつかみましょう。',
    '다른 인형이 나왔어요. 목표 인형을 노려요.': 'ちがう子が出ました。目標の子をねらいましょう。',
    '놓쳤어요. 진짜 기계도 한 번에는 잘 안 돼요.': '落としちゃいました。本物のマシンも一回ではなかなか取れません。',
  });

  const T = (s, v) => P.T(s, v);
  const KEY = 'pocketCrane.tutor', GIFT = 100;
  const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } };
  const write = (more) => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ seen: {} }, read(), more))); } catch (e) { /* 이번만 */ } };
  const cleared = () => { try { return parseInt(localStorage.getItem('pocketCrane.round'), 10) || 0; } catch (e) { return 0; } };
  const has = (k) => { try { return !!localStorage.getItem(k); } catch (e) { return false; } };
  const newbie = () => !!P.me && !P.me.name && !P.me.told(1) && !cleared() && !has('pocketCrane.v1') && !(P.admin && P.admin.on);
  const stagePage = typeof location !== 'undefined' && /design\.html/.test(location.pathname);
  const on = stagePage && /[?&]tutor=1(&|$)/.test(location.search);

  const STAR_D = 'M12 2.600c.7 0 1.300.4 1.600 1l1.900 3.900 4.300.6c1.500.2 2.100 2 1 3.100l-3.100 3 .7 4.300c.3 1.500-1.300 2.600-2.600 1.900L12 18.400l-3.800 2c-1.300.7-2.900-.4-2.600-1.900l.7-4.300-3.100-3c-1.100-1.100-.5-2.900 1-3.100l4.300-.6 1.900-3.900c.3-.6.900-1 1.600-1z';
  const STAR_DOLL = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#fff" stroke="#d9b8e6" stroke-width="1.2" stroke-linejoin="round"><path d="M10 17C5 9 1 10 1 14c0 5 4 8 9 8z"/><path d="M22 17c5-8 9-7 9-3 0 5-4 8-9 8z"/></g><g transform="translate(4 5.500)"><path d="' + STAR_D + '" fill="#ffd03a" stroke="#e58a00" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.300 11.200v1.800M14.700 11.200v1.800" stroke="#5a3416" stroke-width="1.700" stroke-linecap="round"/><path d="M10.900 14.300q1.100 1 2.200 0" fill="none" stroke="#5a3416" stroke-width="1.100" stroke-linecap="round"/></g><ellipse cx="16" cy="4" rx="5" ry="1.800" fill="none" stroke="#ffb400" stroke-width="1.500"/></svg>';
  const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR_D + '" fill="#ffc928" stroke="#e07c00" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  function why(q) {
    if (!q || !q.d) return '';
    const side = () => (Math.abs(q.ez) > Math.abs(q.ex) ? '앞뒤로 빗나갔다' : '옆으로 빗나갔다');
    if (q.a > 0.55) return side();
    if (q.top && q.grade !== 'bad') return '위 인형에 걸렸다';
    if (q.grade && q.grade !== 'perfect') return '바늘이 분홍 칸을 벗어났다';
    if (q.near && (q.f > 0.45 || q.a <= 0.3)) return '옆 인형에 걸렸다';
    if (q.a > 0.3) return side();
    return '';
  }

  const RULE = {      // 스테이지의 새 규칙 그림
    2: '<path d="M12 2v20M3.500 7l17 10M3.500 17l17-10M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500" fill="none" stroke="#3f9fe0" stroke-width="2" stroke-linecap="round"/>',
    3: '<path d="M2 9q2.500-4 5 0t5 0 5 0 5 0M2 16q2.500-4 5 0t5 0 5 0 5 0" fill="none" stroke="#2f9fd0" stroke-width="2.400" stroke-linecap="round"/>',
    4: '<path d="M4 20c0-9 3-13 8-13s8 4 8 13z" fill="#ff8fbc" stroke="#c93a7a" stroke-width="1.600" stroke-linejoin="round"/><path d="M8 4l1 2M16 4l-1 2M12 2v3" stroke="#c93a7a" stroke-width="1.800" stroke-linecap="round"/>',
    5: '<circle cx="12" cy="12" r="5" fill="#b79bf0"/><ellipse cx="12" cy="12" rx="10" ry="3.600" fill="none" stroke="#6a4bc0" stroke-width="1.800" transform="rotate(-20 12 12)"/>',
  };
  const gauge = '<rect x="2" y="8" width="20" height="8" rx="4" fill="#6c58a8"/><rect x="9" y="8" width="6" height="8" fill="#ff5f9e"/><path d="M7 4v16" stroke="#d92a72" stroke-width="2.600" stroke-linecap="round"/>';
  const ITEMS = { candy: '별사탕: 별 +1', lens: '돋보기: 목표가 빛남', key: '되감기 태엽: 방금 한 번 취소', ticket: '배치 리셋권: 인형 다시 섞기' };
  const decided = {};      // 이 화면에서 그 라운드에 이미 고른 것(카드를 다시 그려도 그대로)
  function note(i, LIST, pics, tip) {
    const r = read();
    if (!r || !r.n) return '';
    if (!(i in decided)) {
      const seen = r.seen || {}, o = LIST[i], L = [];
      const st = P.stageOf ? P.stageOf(o.st) : null;
      if (i > 0 && i % P.PER === 0 && st && st.rule) L.push(['st' + o.st, '<svg viewBox="0 0 24 24" aria-hidden="true">' + (RULE[o.st] || gauge) + '</svg>', st.rule.tip]);
      if (o.count > 1) L.push(['two', pics + pics, T('두 개 모두 뽑기')]);
      if (i >= 1 || r.s === 'done') L.push(['star', STAR_DOLL, T('별 인형을 뽑으면 별 +2')]);
      const knew = i === 1 && !!seen.star;
      if (i >= 1 && (!tip || knew) && P.me && P.store) for (const k in ITEMS) if (P.me.has(k)) L.push([k, P.store.icon(k), T(ITEMS[k])]);
      const x = L.find((q) => !seen[q[0]]);
      if (x) write({ seen: Object.assign({}, seen, { [x[0]]: 1 }) });
      decided[i] = x ? '<div class="tu-new"><i>' + x[1] + '</i><p>' + x[2] + '</p></div>' : knew ? ' ' : '';
    }
    return decided[i];
  }

  P.tutor = {
    on,
    done: () => { const r = read(); return !!r && r.s === 'done'; },
    route: (q) => (q === '&round=1' && newbie() && !(read() || {}).s ? '&tutor=1&stage=1' : q),
    note, why,
    tourDue() { const r = read(); return !!r && (r.l === 2 || (!!r.n && !!r.s && !r.l && cleared() <= 5)); },
    toured() { write({ l: 1 }); },
  };
  if (!stagePage || typeof P.initUI !== 'function') return;

  const css = document.createElement('style');
  css.textContent =
    '.tu-new{display:flex;align-items:center;justify-content:center;gap:calc(8*var(--p));margin-top:var(--g2);padding:calc(5*var(--p)) calc(12*var(--p));border-radius:calc(16*var(--p));background:#ffe9b8;color:#6a3a00}' +
    '.tu-new i{display:flex;flex:none;align-items:center}.tu-new i>svg,.tu-new i .itm,.tu-new i .tkt{width:calc(34*var(--p));height:calc(34*var(--p))}.tu-new i .rd-tint,.tu-new i .rd-tint .pic{width:calc(32*var(--p));height:calc(32*var(--p));margin:0}' +
    '.tu-new p{margin:0;min-width:0;font:400 var(--f4)/1.25 var(--jua);text-wrap:balance}';
  document.head.appendChild(css);

  let shot = null;
  function hook(G) {
    const s = G.state;
    const baseGrab = G.tryGrab;
    G.tryGrab = function () {
      const was = s.phase;
      baseGrab();
      if (was !== 'idle' || s.phase !== 'drop') return;
      const list = G.dolls.map((d) => ({ d, x: d.x, y: d.y, z: d.z, r: d.r })), x = s.gx + s.sx, z = s.gz + s.sz, goals = (G.targets || []);
      const off = (o) => Math.hypot(o.x - x, o.z - z) / o.r;
      const by = (L) => L.slice().sort((a, b) => off(a) - off(b))[0], g = by(list.filter((o) => goals.includes(o.d))), n = by(list), t = g && (off(g) < 1.7 || !(n && off(n) < 0.45)) ? g : n;
      shot = t ? { list, t, x, z, fx: x, fz: z, shut: false, grade: '' } : null;
      if (shot) shot.grade = G.gauge ? G.gauge.grade : '';
    };
    const sample = () => {
      if (!shot || shot.shut) return;
      if (s.phase === 'drop') { if (s.clawY > shot.t.y + shot.t.r + 7) { shot.x = G.hubX(); shot.z = G.hubZ(); } shot.fx = G.hubX(); shot.fz = G.hubZ(); }
      else shot.shut = true;
    };
    const result = () => {
      if (!shot) return null;
      const t = shot.t, ex = shot.x - t.x, ez = shot.z - t.z;
      const near = shot.list.some((o) => o !== t && !o.d.type.star && Math.hypot(o.x - shot.fx, o.z - shot.fz) < o.r + G.OPEN * 0.6 && o.y + o.r > t.y);
      const top = shot.list.some((o) => o !== t && o.y > t.y + t.r && Math.hypot(o.x - t.x, o.z - t.z) < (o.r + t.r) * 0.65);
      return { d: t.d, ex, ez, a: Math.hypot(ex, ez) / t.r, f: Math.hypot(shot.fx - t.x, shot.fz - t.z) / t.r, grade: shot.grade, near, top };
    };
    return { sample, result };
  }

  function rounds() {
    const baseClaw = P.initClaw;
    P.initClaw = function (G) {
      const r = baseClaw(G);
      if (r === false) return r;
      const h = hook(G), s = G.state, lose = G.onLose, refresh = G.refreshUI;
      let pend = '', pendAt = 0, pendD = null;      // 나르다가 놓친 것은 출구로 떨어질 수 있어 1초 두고 본다
      G.onLose = function (w, d) {
        if (lose) lose(w, d);
        const o = G.roundDbg && G.roundDbg();
        if (!o || !o.live || o.mode !== 'play' || !(o.idx < P.PER) || (P.secret && P.secret.now) || w === 'snag' || w === 'part') return;
        const q = h.result();
        if (q) { pend = why(q); pendD = d || null; pendAt = s.time + (d && s.phase === 'return' ? 1 : 0); }
      };
      G.refreshUI = function () {
        refresh(); h.sample();
        if (pend && s.time >= pendAt) {
          if (!pendD || (G.dolls.includes(pendD) && pendD.y > 0)) { G.toast(T(pend)); s.toastT = 2.2; if (G.toastEl) G.toastEl.classList.add('warn'); }
          pend = '';
        }
      };
      return r;
    };
  }
  if (!on) { rounds(); return; }

  const GAUGE = { lap: 4.6, p: 0.16, gr: 0.4, gd: 0.72, wob: 0 };      // 1-1 은 2.5초에 한 번, PERFECT 끝 0.135
  const BOARD1 = [['frog', 4, -5.5], ['bunny', 11, 5], ['hamster', -11, -7]];
  const BOARD2 = [['bear', 7, 0], ['cat', -9, -7], ['bunny', 11.5, -8], ['hamster', -1.5, 8.5]];

  const baseUI = P.initUI;
  let T0 = null;      // 연습 판(initUI 뒤에 만든다)
  P.initUI = function (G) {
    const r = baseUI(G);
    if (r !== false) {
      G.spawnDolls = function () {};      // 자유 뽑기 인형은 깔지 않는다
      G.ghost = () => true;               // 여기서 한 일은 도감·퀘스트에 적지 않는다
      G.state.free = true;
      G.roundDbg = () => ({ live: true, mode: T0 && T0.step === 'end' ? 'card' : 'play', round: { g: GAUGE } });
    }
    return r;
  };
  const baseClaw = P.initClaw;
  P.initClaw = function (G) {
    const r = baseClaw(G);
    if (r !== false) { try { T0 = practice(G); } catch (e) { const el = document.getElementById('err'); if (el) { el.textContent = (e && e.message) || e; el.hidden = false; } } }
    return r;
  };

  const HAND = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M14 4c3 0 5 2 5 5v16l3-1c2-3 6-2 7 0 2-2 6-1 6 1 3-1 6 1 6 4v10c0 9-6 15-14 15h-3c-6 0-9-2-12-7L4 34c-2-4 3-7 6-4l0 0V9c0-3 1-5 4-5z" fill="#fff" stroke="#38204a" stroke-width="3" stroke-linejoin="round"/></svg>';

  function practice(G) {
    const { THREE, scene, state: s, dolls, TYPES, STEP, HOME } = G, SK = P.skin, ME = P.me;
    const app = document.getElementById('app'), stage = document.getElementById('stage'), hud = document.getElementById('hud'), $ = (id) => document.getElementById(id);
    const first = newbie(), KEEP = (location.search.match(/[?&](release=1|off=[\w,%]+)/g) || []).map((q) => q.slice(1));
    const link = (page, more) => page + '?' + [more].concat(KEEP).join('&');
    const h = hook(G), view = G.view;
    const st = document.createElement('style');
    st.textContent =
      '.om #hud .brand,.om #hud .tag,.om #coins,#toast,#popNote{display:none}' +      // 획득 팝업의 단추 줄도 뺀다: 여기서 뽑은 것은 적지 않는다
      '#tuTitle{flex:1 1 auto;min-width:0;height:max(36px,calc(46*var(--p)));border-radius:99px;background:linear-gradient(#fff9ee,#ffedd4);color:#38204a;text-align:center;font:400 var(--f2)/max(36px,calc(46*var(--p))) var(--jua);white-space:nowrap;box-shadow:0 0 0 calc(1.5*var(--p)) #efc7a4,0 calc(3*var(--p)) 0 calc(1*var(--p)) #d79b78}' +
      '#tuSeat{flex:none;height:max(34px,calc(36*var(--p)))}' +      // 건너뛰기(coach.js)가 앉을 자리
      '.tu-ring,.tu-hand{position:absolute;z-index:11;pointer-events:none;left:0;top:0}' +
      '.tu-ring{box-sizing:border-box;border:calc(4*var(--p)) solid #ffc94d;border-radius:99px;box-shadow:0 0 calc(8*var(--p)) #fff,inset 0 0 calc(6*var(--p)) #fff;animation:tuRing .9s ease-in-out infinite alternate}' +
      '.tu-ring.hot{border-color:#ff3f8c}@keyframes tuRing{to{transform:scale(1.1)}}' +
      '.tu-hand{width:calc(46*var(--p));height:calc(54*var(--p));margin:calc(-4*var(--p)) 0 0 calc(-13*var(--p));filter:drop-shadow(0 calc(3*var(--p)) calc(3*var(--p)) rgba(30,8,60,.45))}.tu-hand svg{display:block;width:100%;height:100%}' +
      '.tu-hand.tap{animation:tuTap .8s ease-in-out infinite}@keyframes tuTap{50%{transform:translate(calc(5*var(--p)),calc(9*var(--p))) scale(.92)}}' +
      '.tu-hand.swipe{animation:tuSwipe 1.5s ease-in-out infinite}@keyframes tuSwipe{0%{transform:translateX(calc(80*var(--p)));opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translateX(calc(-80*var(--p)));opacity:0}}' +
      '.tu-hand.drag{animation:tuDrag 1.2s ease-out infinite}@keyframes tuDrag{0%{transform:translate(0,0)}70%,100%{transform:translate(var(--dx),var(--dy))}}' +
      '#itBar{justify-content:center;align-items:center}#tuDots{position:relative;display:flex;align-items:center;gap:calc(10*var(--p))}#tuDots i{width:calc(12*var(--p));height:calc(12*var(--p));border-radius:99px;background:rgba(255,246,232,.26)}#tuDots i.did{background:#79dfcf}#tuDots i.at{background:#ffc94d;box-shadow:0 0 0 calc(3*var(--p)) rgba(255,201,77,.32)}' +
      '#tuDots.its{gap:calc(26*var(--p))}#tuDots .itm,#tuDots .tkt{width:calc(40*var(--p));height:calc(40*var(--p))}' +
      '@media (prefers-reduced-motion:reduce){.tu-ring,.tu-hand{animation:none!important}}';
    document.head.appendChild(st);
    document.body.classList.add('om');

    const make = (tag, id, cls, parent) => { const el = document.createElement(tag); if (id) el.id = id; if (cls) el.className = cls; parent.appendChild(el); return el; };
    const back = make('button', 'omBack', 'sk-round', hud), title = make('span', 'tuTitle', 'fit1', hud), goal = make('span', 'omGoal', '', hud), seat = make('span', 'tuSeat', '', hud);
    back.type = 'button'; back.setAttribute('aria-label', T('뒤로')); back.innerHTML = SK.ic('back'); goal.hidden = true;
    const life = make('div', 'omLife', '', stage);
    life.hidden = true;
    let stars = '<span class="rd-stars">';
    for (let k = 0; k < 5; k++) stars += '<i class="lv"><svg viewBox="0 0 24 24"><path class="b" d="' + STAR_D + '"/><path class="g" d="M7.600 9.200c.9-.2 1.800-.3 2.400-1.400"/></svg></i>';
    life.innerHTML = stars + '</span>';
    const CH = ['기계 둘러보기', '집게 옮기기', '옆에서 보기', '화살표로 맞추기', '잡기', '혼자 뽑기', '별과 시간', '인형 모으기'];
    const bar = $('itBar'), dots = bar && make('span', 'tuDots', '', bar);
    if (dots) dots.setAttribute('aria-hidden', 'true');
    const rings = [0, 1].map(() => make('i', '', 'tu-ring', app)), hand = make('i', '', 'tu-hand', app);
    hand.innerHTML = HAND;
    rings.forEach((e) => { e.hidden = true; }); hand.hidden = true;
    const marker = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3, 14), new THREE.MeshBasicMaterial({ color: 0x79dfcf }));
    marker.rotation.x = Math.PI; marker.visible = false; scene.add(marker);
    const guide = P.makeGuide ? P.makeGuide(G) : null;
    const face = (t) => '<span class="rd-tint">' + ((G.dollIcon && G.dollIcon(t, 1, false, true)) || t.icon) + '</span>';
    const C = P.coach(app, { face: () => face(TYPES.find((t) => t.id === 'chick')), skip: () => { if (first && !(read() || {}).s) write({ s: 'skip', n: 1 }); leave(first); }, seat, snd: (k) => { if (P.sfx && P.sfx.pop) P.sfx.pop(k); } });      // 이미 마친 것을 '건너뜀'으로 바꾸지 않는다

    let step = '', at = -1, ch = -1, board = BOARD1, target = null, nudged = false, still = 0, last = 0, tried = false, idle = 0, fail = '', failAt = 0, won = null, wonAt = 0, laid = false;
    let path = 0, px = 0, pz = 0, misses = 0, wait = 0, clock = null, gift = false;

    function lay(list) {
      for (const d of dolls) scene.remove(d.mesh);
      dolls.length = 0;
      if (G.rig) G.rig.reset();
      Object.assign(s, { held: null, contacts: [], queue: 0 });
      s.guard = 99;
      for (const [id, x, z] of list) { const t = TYPES.find((q) => q.id === id), d = G.makeDoll(t, x, t.r + 0.1, z); d.q.set(0, 0, 0, 1); dolls.push(d); }
      for (let i = 0; i < 180; i++) G.physStep(STEP);
      s.guard = 0;
      target = dolls[0]; G.targets = [target];
    }

    const A = () => app.getBoundingClientRect();
    const rectOf = (el) => { const r = el.getBoundingClientRect(), a = A(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; };
    const v = new THREE.Vector3();
    function screenOf(x, y, z) {
      v.set(x, y, z).project(G.camera);
      const c = rectOf($('game'));
      return { x: c.x + (v.x + 1) / 2 * c.w, y: c.y + (1 - v.y) / 2 * c.h, k: c };
    }
    const boxOf = (L) => { const x = Math.min(...L.map((p) => p.x)), y = Math.min(...L.map((p) => p.y)); return { x, y, w: Math.max(...L.map((p) => p.x)) - x, h: Math.max(...L.map((p) => p.y)) - y }; };
    const both = (a, b) => boxOf([a, { x: a.x + a.w, y: a.y + a.h }, b, { x: b.x + b.w, y: b.y + b.h }]);
    const span = (x, y, z, r) => { const p = screenOf(x, y, z), q = screenOf(x + r * Math.cos(view.az), y, z - r * Math.sin(view.az)); return Math.hypot(q.x - p.x, q.y - p.y); };
    const dollBox = (d) => { const p = screenOf(d.x, d.y, d.z), R = span(d.x, d.y, d.z, d.r) * 1.45; return { x: p.x - R, y: p.y - R, w: R * 2, h: R * 2 }; };
    const clawBox = () => { const x = G.hubX(), z = G.hubZ(), p = screenOf(x, s.clawY - 2.6, z), R = span(x, s.clawY, z, 7.6); return { x: p.x - R, y: p.y - R * 0.98, w: R * 2, h: R * 1.96 }; };
    const chuteBox = () => boxOf([[-G.XW, 3], [G.CH_X, 3], [-G.XW, -1], [G.CH_X, -1]].reduce((L, [x, y]) => L.concat(screenOf(x, y, G.CH_Z), screenOf(x, y, G.ZW)), []));
    const footBox = () => { const g = guide && guide.at; if (!g || !(g.a > 0.2)) return null; const p = screenOf(g.x, g.y, g.z), R = span(g.x, g.y, g.z, 4.6); return { x: p.x - R, y: p.y - R * 1.7, w: R * 2, h: R * 2.5 }; };
    function ring(i, b, hot) {
      const e = rings[i];
      e.hidden = !b;
      if (!b) return;
      e.style.left = b.x.toFixed(1) + 'px'; e.style.top = b.y.toFixed(1) + 'px'; e.style.width = b.w.toFixed(1) + 'px'; e.style.height = b.h.toFixed(1) + 'px';
      e.classList.toggle('hot', !!hot);
    }
    function point(x, y, kind, dx, dy) {
      hand.hidden = x === null;
      if (x === null) return;
      const c = 'tu-hand ' + kind;
      if (hand.className !== c) hand.className = c;
      hand.style.left = x.toFixed(1) + 'px'; hand.style.top = y.toFixed(1) + 'px';
      if (kind === 'drag') { hand.style.setProperty('--dx', dx.toFixed(0) + 'px'); hand.style.setProperty('--dy', dy.toFixed(0) + 'px'); }
    }
    const none = () => { ring(0, null); ring(1, null); point(null); };
    function aimMarks() {
      const b = dollBox(target), k = rectOf($('knob'));
      ring(0, b); ring(1, null);
      if (G.stick.id !== null) { point(null); return; }
      const c = screenOf(s.gx, target.y, s.gz), ax = b.x + b.w / 2 - c.x, ay = b.y + b.h / 2 - c.y, n = Math.hypot(ax, ay) || 1, m = k.w * 0.55;
      point(k.x + k.w / 2, k.y + k.h / 2, 'drag', ax / n * m, ay / n * m);
    }
    function padMarks() {
      const a = screenOf(s.gx, 0, s.gz), b = screenOf(target.x, 0, target.z), dx = b.x - a.x, dy = b.y - a.y;
      const k = Math.abs(dx) > Math.abs(dy) * 1.6 ? (dx > 0 ? 'pr' : 'pl') : dy > 0 ? 'pd' : 'pu', pad = $('pad');
      if (!pad) { none(); return; }
      const p = rectOf(pad), W = p.w, cx = p.x + W / 2, cy = p.y + p.h / 2, R = W * 0.38, to = { pu: [0, -1], pr: [1, 0], pd: [0, 1], pl: [-1, 0] }[k];
      ring(0, { x: cx + to[0] * R - W * 0.13, y: cy + to[1] * R - W * 0.13, w: W * 0.26, h: W * 0.26 }); ring(1, null);
      point(cx + to[0] * R, cy + to[1] * R, 'tap');
    }
    const pinkBox = () => { const g = document.querySelector('#gauge .perfect'); if (!g) return rectOf($('gauge')); const p = rectOf(g); return { x: p.x - 3, y: p.y - 8, w: p.w + 6, h: p.h + 16 }; };
    function grabMarks() {
      const b = rectOf($('btnGrab')), g = document.querySelector('#gauge .perfect'), nd = document.querySelector('#gauge .nd.rl');
      let hot = false;
      if (g && nd) { const p = rectOf(g), n = rectOf(nd), c = n.x + n.w / 2; hot = c >= p.x && c <= p.x + p.w; ring(1, pinkBox(), true); }
      ring(0, b, hot);
      point(b.x + b.w * 0.55, b.y + b.h * 0.6, 'tap');
    }

    const nm = () => ({ name: target.type.name }), I = (k) => P.store.icon(k);
    const PLAN = [
      { c: 0, page: () => ({ big: 1, h: T('안녕하세요, 삐아리예요!'), t: T('인형 뽑는 법, 하나씩 알려 줄게요.'), btn: T('시작'), no: [T('건너뛰기'), () => skipNow()] }) },
      { c: 0, page: () => ({ at: () => dollBox(target), t: T('오늘은 <b>{name}</b>부터 뽑아 봐요.', nm()) }) },
      { c: 0, page: () => ({ at: clawBox, t: T('이게 <b>집게</b>예요. 인형 위로 옮긴 다음, 내려서 잡아요.') }) },
      { c: 0, page: () => ({ at: chuteBox, t: T('잡은 인형이 <b>이 구멍</b>으로 떨어지면 성공!') }) },
      { c: 1, page: () => ({ at: $('stick'), t: T('<b>조이스틱</b>을 밀면 집게가 그쪽으로 움직여요.'), btn: T('해 보기') }) },
      { c: 1, task: 'free' },
      { c: 1, page: () => ({ at: () => footBox() || clawBox(), t: T('집게 밑의 <b>화살표</b> 보이죠? 집게가 내려갈 자리예요. 1스테이지에서만 보여요.') }) },
      { c: 1, task: 'move' },
      { c: 2, page: () => ({ at: () => dollBox(target), t: T('앞에서만 보면 <b>앞뒤</b>가 맞는지 알기 어려워요.'), btn: T('해 보기') }) },
      { c: 2, task: 'look' },
      { c: 2, page: () => ({ at: () => { const f = footBox(); return f ? both(f, dollBox(target)) : dollBox(target); }, t: Math.abs(s.gz + s.sz - target.z) > 1.8 ? T('옆에서 보니까 <b>앞뒤</b>가 어긋나 있죠?') : T('옆에서 봐도 잘 맞네요! 잡기 전에 꼭 한 번 돌려 봐요.') }) },
      { c: 3, page: () => ({ at: $('pad') || $('stick'), t: T('조이스틱 둘레의 <b>화살표</b>는 집게를 조금씩 옮겨요. 꾹 누르면 계속 가요.'), btn: T('해 보기') }) },
      { c: 3, task: 'nudge' },
      { c: 4, page: () => ({ at: $('gauge'), t: T('딱 맞았어요! 이 막대는 <b>집는 힘</b>이에요. 바늘이 왔다 갔다 하죠?') }) },
      { c: 4, page: () => ({ at: pinkBox, t: T('<b>분홍 칸</b>에서 누르면 가장 세게 잡아요. 멀어질수록 힘이 빠져요.'), btn: T('해 보기') }) },
      { c: 4, task: 'grab' },
      { c: 5, on: solo, page: () => ({ at: goal, t: T('뽑았다! 이제 <b>목표</b>를 보고 혼자 뽑아 봐요. 위에 나온 인형이 목표예요.'), btn: T('해 보기') }) },
      { c: 5, task: 'solo' },
      { c: 6, on: finish, page: () => ({ at: life, t: T('잘했어요! 이제 규칙이에요. <b>별</b>은 잡을 수 있는 횟수예요. 한 번 잡을 때마다 하나씩 꺼져요.') }) },
      { c: 6, page: () => ({ at: life, t: T('별이 다 꺼지기 전에 목표를 뽑으면 <b>클리어</b>!') }) },
      { c: 6, on: ticking, page: () => ({ at: () => { const b = rectOf($('btnGrab')); return { x: b.x - 9, y: b.y - 9, w: b.w + 14, h: b.h + 14 }; }, t: T('별 하나에 <b>30초</b>예요. 시간이 다 되면 집게가 저절로 내려가요.') }) },
      { c: 6, page: () => ({ pic: STAR_DOLL, t: T('날개 달린 <b>별 인형</b>을 뽑으면 별이 2개 늘어요.') }) },
      { c: 6, on: items, page: () => ({ at: bar, pic: '<span class="co-it">' + ['candy', 'lens', 'key', 'ticket'].map((k) => '<span>' + I(k) + T(ITEMS[k]) + '</span>').join('') + '</span>', t: T('막힐 때는 <b>아이템</b>을 써요. 여기에 나와요.') }) },
      { c: 7, page: () => ({ pic: face(target0) + P.adopt.row(P.adopt.NEED) + '<em>→</em>' + SK.ic('home'), t: T('인형을 뽑으면 <b>단추</b>가 하나 생겨요. 같은 인형 단추 넷이면 내 방으로 와요.') }) },
      { c: 7, page: () => ({ pic: P.coins.icon + '<em>→</em>' + SK.ic('play'), t: T('라운드를 시작할 때 <b>코인</b>을 하나 써요. 코인은 10분에 하나씩 채워져요.') }) },
      { c: 7, page: () => ({ pic: P.store.coin + '<em>→</em>' + SK.ic('deco'), t: T('클리어하면 <b>골드</b>를 받아요. 상점에서 가구를 사서 방을 꾸며요.') }) },
      { c: 8, page: () => ({ big: 1, h: T('다 배웠어요!'), t: T('이제 진짜 기계로 가 볼까요?'), pic: gift ? P.store.coin + '<b>+' + GIFT + '</b>' : '', btn: T(first ? '1-1 시작' : '로비'), next: () => leave(first) }) },
    ];
    const target0 = TYPES.find((t) => t.id === BOARD1[0][0]);
    function chapter(n) {
      if (n === ch) return;
      ch = n;
      title.textContent = CH[n] ? T(CH[n]) : T('튜토리얼');
      if (dots) { dots.className = ''; dots.innerHTML = CH.map((q, i) => '<i class="' + (i < n ? 'did' : i === n ? 'at' : '') + '"></i>').join(''); }
    }
    function go(i) {
      at = i; const q = PLAN[i];
      still = 0; tried = false; idle = 0; fail = ''; shot = null; wait = 0;
      G.clearInput(); none();
      if (q.on) q.on();
      chapter(q.c);
      if (q.page) { step = q.c === 8 ? 'end' : 'page'; C.page(Object.assign({ next: () => go(i + 1) }, q.page())); }
      else { step = q.task; path = 0; px = s.gx; pz = s.gz; nudged = false; misses = 0; }
    }
    const task = (name) => PLAN.findIndex((q) => q.task === name);

    G.checkWins = function () {
      for (let i = dolls.length - 1; i >= 0; i--) {
        const d = dolls[i];
        if (d.held || d.y >= -d.r - 5) continue;
        dolls.splice(i, 1); scene.remove(d.mesh);
        won = d === target ? 'yes' : won || 'other'; wonAt = performance.now();
        if (d === target) { G.showPopup(d.type, ''); if (G.ding) G.ding('great'); }
      }
    };
    const HOW = {
      '앞뒤로 빗나갔다': '앞뒤가 어긋났어요. 유리를 돌려서 옆에서 보고, 화살표로 맞춰요.',
      '옆으로 빗나갔다': '옆으로 벗어났어요. 인형 한가운데를 노려요.',
      '바늘이 분홍 칸을 벗어났다': '바늘이 분홍 칸을 벗어났어요. 바늘은 또 오니까 느긋하게 기다려요.',
      '옆 인형에 걸렸다': '옆 인형에 발톱이 걸렸어요. 빈 쪽으로 살짝 비켜서 잡아요.',
      '위 인형에 걸렸다': '위에 얹힌 인형에 걸렸어요. 위에 있는 것부터 치워요.',
      '칸막이에 걸렸다': '출구 칸막이에 걸렸어요. 가끔 이럴 때도 있어요.',
      '귀나 꼬리보다 몸통': '귀나 꼬리는 잘 빠져요. 몸통을 잡아요.',
      '표시한 인형이 아니다': '다른 인형이 나왔어요. 목표 인형을 노려요.',
      '다시 한 번': '놓쳤어요. 진짜 기계도 한 번에는 잘 안 돼요.',
    };
    G.onLose = ((f) => function (w, d) {
      if (f) f(w, d);
      if (!tried || won) return;
      failAt = s.time + (s.phase === 'return' ? 1 : 0);      // 나르다가 놓친 것은 출구로 떨어질 수도 있어 1초 두고 본다
      fail = (w === 'snag' ? '칸막이에 걸렸다' : why(h.result())) || (w === 'part' ? '귀나 꼬리보다 몸통' : '다시 한 번');
    })(G.onLose);
    function watch(dt, now) {
      if (won === 'yes') {
        C.task('');      // 획득 팝업이 말한다
        if (now - wonAt > 1700 && s.phase === 'idle') { won = null; s.popupT = 0; if (G.popupEl) G.popupEl.classList.remove('show'); go(at + 1); }
        return;
      }
      if (s.phase !== 'idle') { if (fail && s.time >= failAt) C.task(T(fail), 1); else C.task(T(s.held ? '잡았다! 구멍까지 지켜봐요.' : '내려간다…')); return; }
      idle += dt;
      if (idle < 1.1 || (idle < 4 && !dolls.every((d) => d.asleep))) return;
      const text = won === 'other' ? '표시한 인형이 아니다' : fail || why(h.result()) || '다시 한 번', back = task(board === BOARD1 ? 'grab' : 'solo'), n = misses + 1;
      won = null; tried = false; lay(board); step = 'page'; none();
      C.page({ t: T(HOW[text] || HOW['다시 한 번']), btn: T('다시 하기'), next: () => { go(back); misses = n; } });
    }
    function solo() {
      board = BOARD2; lay(board); view.target = 0; view.elTarget = view.el0;
      title.hidden = true; goal.hidden = false;
      goal.innerHTML = '<span class="om-ico">' + face(target.type) + '</span><b class="fit1">' + target.type.name + '</b><em class="rd-n sk-pill">' + T('연습') + '</em>';
    }
    function finish() {
      const r = read();
      gift = !(r && r.g) && !(P.admin && P.admin.on);
      if (gift) ME.earn(GIFT);
      write({ s: 'done', n: first || (r && r.n) ? 1 : 0, g: gift || (r && r.g) ? 1 : 0, l: first ? 0 : 2 });
      goal.hidden = true; title.hidden = false; life.hidden = false; marker.visible = false; view.target = 0;
    }
    function ticking() { if (P.initClock) clock = P.initClock(G); }
    function items() { if (clock) { clock.kill(); clock = null; } if (dots) { dots.className = 'its'; dots.innerHTML = ['candy', 'lens', 'key', 'ticket'].map(I).join(''); } }
    let gone = false;
    function leave(toRound, toTitle) {
      if (gone) return;
      gone = true;
      if (P.bgm) P.bgm.fade();
      const cover = P.cover || { go: (to, f) => f() };
      if (toRound) cover.go({ round: 0 }, () => P.hop(link('design.html', 'round=1')));
      else if (toTitle) cover.go('', () => P.hop('index.html'));
      else cover.go('lobby', () => P.backTo(link('index.html', 'at=lobby'), 'index.html?at=lobby'));
    }
    const skipNow = () => { if (first && !(read() || {}).s) write({ s: 'skip', n: 1 }); leave(first); };
    const stepBack = () => { leave(false, first && !(read() || {}).s); return 'go'; };
    back.addEventListener('click', stepBack);
    P.onBack(stepBack);

    const baseGrab = G.tryGrab;
    G.tryGrab = function () {
      if (step !== 'grab' && step !== 'solo') { if (step === 'free' || step === 'move' || step === 'look' || step === 'nudge') wait = 9; return; }      // 옮기기·보기·화살표를 해 본 다음에 잡는다
      if (won || C.on) return;
      if (s.phase === 'idle' && Math.hypot(s.gx - HOME.x, s.gz - HOME.z) < 1.5 && !(s.guard > 0)) { warn = performance.now() + 1800; return; }
      const was = s.phase;
      baseGrab();
      if (was === 'idle' && s.phase === 'drop') { tried = true; idle = 0; }
    };
    G.onNudge = ((f) => function () { if (f) f(); if (step === 'nudge') nudged = true; })(G.onNudge);
    let warn = 0;

    const FAR = 7.5;      // 화살표로 맞출 만한 거리(cm)
    function tick() {
      const now = performance.now(), dt = Math.min((now - last) / 1000, 0.1); last = now;
      if (!laid) { if (!G.started) return; laid = true; lay(board); go(0); if (P.cover) P.cover.done(); }
      h.sample();
      if (guide) guide.tick(ch < 6 && step !== 'end' && !(step === 'look' && Math.abs(view.az) < 0.3));
      const inBox = dolls.indexOf(target) >= 0;
      marker.visible = board === BOARD2 && ch === 5 && inBox && s.phase === 'idle';
      if (marker.visible) { marker.position.set(target.x, target.y + target.r + 3 + Math.sin(now / 250) * 0.5, target.z); if (guide && guide.at.a > 0 && G.guideLift) marker.position.y += G.guideLift(marker, target.x, marker.position.y, target.z, 1, 1.5); }
      if (clock) clock.tick(true, 5, false);
      if (C.on) {
        if (ch === 6) { const L = life.querySelectorAll('.lv'); L[4].classList.toggle('off', PLAN[at].on === finish && Math.floor(now / 700) % 2 === 1); }
        C.tick(); return;
      }
      if (tried || won) { none(); watch(dt, now); C.tick(); return; }
      const dx = Math.abs(s.gx + s.sx - target.x), dz = Math.abs(s.gz + s.sz - target.z), free = G.stick.id === null && !G.inp.x && !G.inp.y;
      const over = T('집게를 <b>{name}</b> 위로 옮겨 보세요.', nm()), deepT = T('화살표로 <b>앞뒤</b>를 맞춰 보세요.');
      if (step === 'free') {
        path += Math.hypot(s.gx - px, s.gz - pz); px = s.gx; pz = s.gz;
        C.task(T('분홍 공을 밀어서 집게를 움직여 보세요.'));
        const k = rectOf($('knob')); ring(0, null); ring(1, null);
        if (G.stick.id === null) point(k.x + k.w / 2, k.y + k.h / 2, 'drag', k.w * 0.6, -k.w * 0.2); else point(null);
        if (path > 16 && Math.hypot(s.gx - HOME.x, s.gz - HOME.z) > 7 && (!guide || guide.at.a > 0.6)) go(at + 1);
      } else if (step === 'move') {
        C.task(over);
        aimMarks();
        const rx = Math.abs(s.gx - target.x), rz = Math.abs(s.gz - target.z);
        if (rx < 1.8 && rz < FAR && (rz > 3 || free)) go(at + 1);
      } else if (step === 'look') {
        C.task(T('유리를 <b>옆으로</b> 밀어서 돌려 보세요.'));
        const c = screenOf(0, 8, 0).k;
        ring(0, null); ring(1, null); point(c.x + c.w / 2, c.y + c.h * 0.56, 'swipe');
        if (Math.abs(view.az) > 0.95) go(at + 1);
      } else if (step === 'nudge') {
        const far = dx > FAR || dz > FAR, off = far ? over : dz > 1.8 ? deepT : dx > 1.8 ? T('화살표로 <b>좌우</b>를 맞춰 보세요.') : nudged ? '' : T('화살표를 한 번 눌러 보세요.');
        if (off) { C.task(off); if (far) aimMarks(); else padMarks(); still = 0; }
        else { none(); still = free ? still + dt : 0; if (nudged && still > 0.45) go(at + 1); }
      } else if (step === 'grab' || step === 'solo') {
        const far = dx > 2.4 || dz > FAR, deep = dz > 2.4, help = step === 'grab' || misses > 1;      // 혼자 뽑기에서도 두 번 놓치면 다시 짚어 준다
        wait = free ? wait + dt : 0;
        if (now < warn) C.task(T('집게부터 옮겨야 해요.'), 1);
        else if (help) C.task(far ? over : deep ? deepT : T('바늘이 <b>분홍 칸</b>에 올 때 잡기!'));
        else C.task(wait % 14 > 8 ? T('위로 옮기고, 옆에서 보고, 분홍 칸에서 잡기!') : T('이번에는 혼자 해 봐요!'));
        if (!help) none(); else if (far) aimMarks(); else if (deep) padMarks(); else grabMarks();
      }
      C.tick();
    }
    const refresh = G.refreshUI;
    G.refreshUI = function () { refresh(); tick(); };
    return { get step() { return step; }, dbg: () => ({ step, at, all: PLAN.length, said: C.text, target, board: board === BOARD1 ? 1 : 2, first, shot: h.result() }), set(n) { won = null; if (n === 2) solo(); else { board = BOARD1; lay(board); } go(task(n === 2 ? 'solo' : 'grab')); }, page(i) { won = null; C.hide(); go(i); } };
  }
  P.tutorDbg = () => T0 && T0.dbg(); P.tutorSet = (n) => T0 && T0.set(n); P.tutorPage = (i) => T0 && T0.page(i);
})();

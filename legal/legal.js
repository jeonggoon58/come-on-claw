var EMAIL = '';          // 문의용 이메일 (스토어에도 공개된다)
var DATE = '';           // 시행일, 예: '2027-02-01'. 비어 있으면 "앱을 처음 출시한 날"
var EARN = false;       // 앱에 광고와 결제를 넣는가. true 로 바꾸면 앱(app/build.py)과 이 글이 함께 바뀐다

(function () {
  var q = new URLSearchParams(location.search), root = document.documentElement, l = q.get('lang'), IN = q.get('in') === '1';
  var OK = /^(ko|en|ja)$/, JA = { Back: 'ゲームへ', mail: 'お問い合わせ用のメールアドレスは、アプリの公開時にここに記載します。', date: 'アプリの初回公開日' };
  if (!l) { try { l = localStorage.getItem('pocketCrane.lang'); } catch (e) { l = ''; } }
  if (l && !OK.test(l)) l = 'en';      // 글은 세 언어로만 있다
  if (!OK.test(l)) l = (/^(ko|ja)/i.exec(navigator.language || 'ko') || ['en'])[0].toLowerCase();
  function lang(x) {
    root.lang = x;
    document.title = document.querySelector('article[lang=' + x + '] h1').textContent + (x !== 'ko' ? ' · Come On, Claw!' : ' · 뽑혀라 얍!');
    document.querySelector('#back span').textContent = x === 'ja' ? JA.Back : x === 'en' ? 'Back' : '게임으로';
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === x); });
    document.querySelectorAll('a[data-page]').forEach(function (a) { a.href = a.getAttribute('data-page') + '.html?lang=' + x + (IN ? '&in=1' : ''); });
  }
  lang(l);
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { lang(b.getAttribute('data-lang')); scrollTo(0, 0); }); });
  document.querySelectorAll('[data-mail]').forEach(function (e) {
    var x = e.closest('article').lang, en = x === 'en';
    if (EMAIL) { var a = document.createElement('a'); a.href = 'mailto:' + EMAIL; a.textContent = EMAIL; e.textContent = ''; e.appendChild(a); }
    else e.textContent = x === 'ja' ? JA.mail : en ? 'The contact email will be shown here when the app is released.' : '문의 이메일은 앱을 출시할 때 이곳에 적습니다.';
  });
  document.querySelectorAll('[data-date]').forEach(function (e) { e.textContent = DATE || (e.closest('article').lang === 'ja' ? JA.date : e.closest('article').lang === 'en' ? 'the day the app is first released' : '앱을 처음 출시한 날'); });
  document.querySelectorAll('[data-earn]').forEach(function (e) { if ((e.getAttribute('data-earn') === '1') !== EARN) e.remove(); else e.hidden = false; });
  var back = document.getElementById('back');
  back.hidden = !IN;
  back.addEventListener('click', function () { if (history.length > 1) history.back(); else location.replace('../index.html?at=lobby'); });
  if (IN) document.querySelectorAll('a[data-page]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); location.replace(a.href); }); });
})();

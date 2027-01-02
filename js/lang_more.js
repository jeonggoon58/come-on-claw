'use strict';
(function () {
  const P = window.PC, l = document.documentElement.lang, f = document.querySelector('link[data-tr="' + l + '"]');
  if (!P) return;
  P.LANGS = { ko: '한국어', en: 'English', ja: '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', ru: 'Русский', tr: 'Türkçe', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', th: 'ไทย' };
  P.nameMax = /^(ko|ja|zh)/.test(l) ? 8 : 12;      // 닉네임 글자 수
  let got = false;
  P.langFont = () => { if (got) return; got = true; const k = document.createElement('link'); k.rel = 'stylesheet'; k.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Chiron+GoRound+TC:wght@800&family=Nunito:wght@900&family=Mali:wght@700&display=swap&text=' + encodeURIComponent(Object.values(P.LANGS).slice(2).join('')); document.head.appendChild(k); };
  if (f) document.write('<script src="' + f.getAttribute('href') + '"><\/script>');
})();

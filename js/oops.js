'use strict';
(function () {
  const root = document.documentElement, KEY = 'pcx.errs';
  const D = {
    ko: ['다시 열기', '로비', '게임을 불러오지 못했습니다', '인터넷 연결을 확인하세요', '오류가 발생했습니다'],
    en: ['Reload', 'Lobby', "Couldn't load the game", 'Check your internet connection', 'Something went wrong'],
    ja: ["開きなおす", "ロビー", "ゲームを読み込めませんでした", "インターネット接続を確認してください", "エラーが発生しました"],
    "zh-Hans": ["重新加载", "大厅", "游戏文件加载失败", "请检查网络连接", "出错了"],
    "zh-Hant": ["重新載入", "大廳", "遊戲檔案載入失敗", "請檢查網路連線", "發生錯誤"],
    "es": ["Recargar", "Lobby", "No se pudieron cargar los archivos", "Revisa tu conexión a internet", "Algo salió mal"],
    "pt": ["Recarregar", "Lobby", "Não deu para carregar os arquivos", "Verifique sua conexão com a internet", "Algo deu errado"],
    "fr": ["Recharger", "Hall", "Fichiers du jeu impossibles à charger", "Vérifie ta connexion internet", "Une erreur est survenue"],
    "de": ["Neu laden", "Lobby", "Spieldateien wurden nicht geladen", "Prüfe deine Internetverbindung", "Etwas ist schiefgelaufen"],
    "it": ["Ricarica", "Hall", "Impossibile caricare i file del gioco", "Controlla la connessione internet", "Qualcosa è andato storto"],
    "ru": ["Обновить", "Лобби", "Не удалось загрузить файлы игры", "Проверь подключение к интернету", "Что-то пошло не так"],
    "tr": ["Yenile", "Lobi", "Oyun dosyaları yüklenemedi", "İnternet bağlantını kontrol et", "Bir şeyler ters gitti"],
    "id": ["Muat Ulang", "Lobi", "File game gagal dimuat", "Cek koneksi internetmu", "Ada yang error"],
    "vi": ["Tải lại", "Sảnh", "Không tải được dữ liệu trò chơi", "Hãy kiểm tra kết nối mạng", "Đã xảy ra lỗi"],
    "th": ["โหลดใหม่", "ล็อบบี้", "โหลดไฟล์เกมไม่ได้", "ลองเช็กอินเทอร์เน็ตดูนะ", "เกิดข้อผิดพลาด"],
  }, W = D[root.lang] || D.en;
  try { if (JSON.parse(localStorage.getItem('pocketCrane.admin')).on) root.classList.add('dev'); } catch (e) { /* 플레이어 */ }
  const list = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  function note(m) {
    m = String(m).slice(0, 300); const a = list(), z = a[a.length - 1];
    if (z && z.m === m) return;
    a.push({ t: Date.now(), v: (window.PC && window.PC.VERSION) || '', at: location.pathname.split('/').pop() + location.search.slice(0, 60), m });
    try { localStorage.setItem(KEY, JSON.stringify(a.slice(-5))); } catch (e) { /* 못 적을 뿐이다 */ }
  }
  let el = null, watch = 0;
  function hide() { clearInterval(watch); if (el) el.remove(); el = null; }
  function show(what, soft) {
    if (el) return;
    const t = what === 'load' ? [W[2], W[3]] : what === 'run' || !what ? [W[4]] : String(what).split('<br>'), stage = /design/.test(location.pathname);
    el = document.createElement('div'); el.id = 'oops'; el.setAttribute('role', 'alertdialog'); el.innerHTML = '<div><h2></h2><p></p><button type="button"></button>' + (stage ? '<a href="index.html?at=lobby"></a>' : '') + '</div>';
    el.querySelector('h2').textContent = t[0]; const p = el.querySelector('p'); if (t[1]) p.textContent = t[1]; else p.remove();
    const b = el.querySelector('button'); b.textContent = W[0]; b.onclick = () => location.reload(); if (stage) el.querySelector('a').textContent = W[1];
    (document.getElementById('app') || document.body).appendChild(el);
    if (window.LOADING) window.LOADING.drop();
    if (soft) watch = setInterval(() => { if (window.PC && window.PC.started) hide(); }, 200);      // 오류가 하나 났어도 게임이 시작됐으면 방해하지 않는다
  }
  document.addEventListener('DOMContentLoaded', () => {
    const e = document.getElementById('err'); if (!e) return;
    const see = () => { if (!e.hidden && e.textContent) note(e.textContent.replace(/^(오류|Error): /, '')); };
    see(); new MutationObserver(see).observe(e, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  });
  window.OOPS = { show, note, list };
})();

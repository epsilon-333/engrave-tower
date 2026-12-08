// node tools/i18n/build.mjs 가 만든다 · 손으로 고치지 않는다
(() => {
  const OK = ["ko","en","zh","ru","es"];
  let L = null; try { L = localStorage.getItem('lang'); } catch { /* 저장소 막힘 */ }
  if (!OK.includes(L)) { const n = (navigator.language || '').toLowerCase(); L = n.startsWith('ko') ? 'ko' : n.startsWith('zh') ? 'zh' : n.startsWith('ru') ? 'ru' : n.startsWith('es') ? 'es' : 'en'; }
  window.__lang = L;
  if (L !== 'ko') document.write('<script src="js/i18n/' + L + '.js"><' + '/script>');
})();

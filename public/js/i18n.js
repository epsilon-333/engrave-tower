// node tools/i18n/build.mjs 가 만든다 · 손으로 고치지 않는다
(() => {
  const OK = ["ko","en","zh","ru","es"];
  let L = null; try { L = localStorage.getItem('lang'); } catch { /* 저장소 막힘 */ }
  if (!OK.includes(L)) { const n = (navigator.language || '').toLowerCase(); L = n.startsWith('ko') ? 'ko' : n.startsWith('zh') ? 'zh' : n.startsWith('ru') ? 'ru' : n.startsWith('es') ? 'es' : 'en'; }
  window.__lang = L;
  if (L !== 'ko') document.write('<script src="js/i18n/' + L + '.js"><' + '/script>'); else koJosa();
  // 한국어: 「토비을(를)」처럼 이름 뒤에 둘 다 적어 둔 조사를 화면에 나갈 때 받침에 맞춰 하나로 (2026-12-23)
  function koJosa() {
    const RE = /을\(를\)|이\(가\)|은\(는\)|과\(와\)|와\(과\)|\(으\)로/g, HAS = /\((를|가|는|와|과|으)\)/;
    const DIGIT = { 0: 21, 1: 8, 2: 0, 3: 16, 4: 0, 5: 0, 6: 1, 7: 8, 8: 8, 9: 0 }; // 숫자를 읽은 소리의 받침 (영 일 이 삼 …)
    const last = (s) => { const m = /([가-힣0-9A-Za-z])[^가-힣0-9A-Za-z]*$/.exec(s); if (!m) return 0; const c = m[1]; if (/\d/.test(c)) return DIGIT[c]; if (/[A-Za-z]/.test(c)) return /[lr]/i.test(c) ? 8 : /[mn]/i.test(c) ? 16 : 0; return (c.charCodeAt(0) - 0xac00) % 28; };
    const fix = (s, before = '') => (HAS.test(s) ? s.replace(RE, (m, at) => { const b = last(before + s.slice(0, at)); return m === '(으)로' ? (b && b !== 8 ? '으로' : '로') : m[0] === '을' ? (b ? '을' : '를') : m[0] === '이' ? (b ? '이' : '가') : m[0] === '은' ? (b ? '은' : '는') : b ? '과' : '와'; }) : s);
    window.__josa = fix;
    const P = CanvasRenderingContext2D.prototype;
    for (const m of ['fillText', 'strokeText', 'measureText']) { const f = P[m]; P[m] = function (t, ...a) { return f.call(this, typeof t === 'string' ? fix(t) : t, ...a); }; }
    const node = (n) => {
      if (n.nodeType === 3) { if (HAS.test(n.data)) { const v = fix(n.data, n.previousSibling?.textContent || ''); if (v !== n.data) n.data = v; } return; }
      if (n.nodeType === 1 && HAS.test(n.textContent)) for (const c of n.childNodes) node(c);
    };
    const go = () => { node(document.documentElement); new MutationObserver((ms) => { for (const m of ms) if (m.type === 'characterData') node(m.target); else for (const n of m.addedNodes) node(n); }).observe(document.documentElement, { subtree: true, childList: true, characterData: true }); };
    if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
  }
})();

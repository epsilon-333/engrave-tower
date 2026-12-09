// 모험 안내서 창 (2026-12-09): 왼쪽은 갈래별 글 목록, 오른쪽은 고른 글. 해 보거나 만난 것만 열린다 (data/guidebook.js)
// 새 글이 열리면 왼쪽 아래에 작은 알림 한 줄 (「모험 안내서에 새 글」 · 키). 창은 게임을 멈춘다
import { GB_CATS, GUIDEBOOK, gbOpen } from '../data/guidebook.js';
import { keyFor, keyLabel } from '../settings.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TOUCH_KEY = { KeyG: '확인', Space: '대시', KeyZ: '물약', KeyH: '음식', KeyQ: '1', KeyE: '2', KeyR: '3', KeyF: '4', KeyJ: '≡', KeyM: '≡', KeyC: '≡', KeyI: '≡', KeyB: '≡', KeyK: '≡', KeyL: '≡', Escape: '✕' };
// 글 속 [KeyG] · [좌클릭] → 키 그림
export function gbKeys(text, touch) {
  const tr = (t) => (typeof window !== 'undefined' && window.__tr ? window.__tr(t) : t);
  return esc(tr(text)).replace(/\[(Key[A-Z]|Space|Escape|Mouse1|Mouse2)\]/g, (m, k) => { /* 번역을 먼저 하고 키 그림으로 (번역이 키 자리를 지나 끊기지 않게) */
    if (k === 'Mouse1') return `<kbd>${tr(touch ? '조이스틱' : '좌클릭')}</kbd>`;
    if (k === 'Mouse2') return `<kbd>${tr(touch ? '무기' : '우클릭')}</kbd>`;
    if (touch) return `<kbd>${TOUCH_KEY[k] || keyLabel(k)}</kbd>`;
    return `<kbd>${k === 'Escape' ? 'Esc' : keyLabel(keyFor(k))}</kbd>`;
  });
}

// ctx: { save(), showModal(html, onClose), hideModal(), writeSave(), touch(), sfx(), canPractice(), practice() }
export function createGuidebook(ctx) {
  let sel = null, toastEl = null, toastT = 0, known = null;

  function open(id) {
    const s = ctx.save(); if (!s) return;
    const list = gbOpen(s), seen = (s.gbSeen ||= {});
    if (id && list.some((e) => e.id === id)) sel = id;
    if (!sel || !list.some((e) => e.id === sel)) sel = (list.find((e) => !seen[e.id]) || list[0])?.id;
    seen[sel] = 1; ctx.writeSave();
    const cur = GUIDEBOOK.find((e) => e.id === sel), touch = ctx.touch();
    const nav = GB_CATS.map(([c, name]) => {
      const all = GUIDEBOOK.filter((e) => e.cat === c), mine = all.filter((e) => list.includes(e));
      return `<div class="gb-cat"><b>${name}</b> <small>${mine.length}/${all.length}</small></div>`
        + all.map((e) => (list.includes(e) ? `<button class="gb-item${e.id === sel ? ' sel' : ''}" data-gb="${e.id}">${!seen[e.id] ? '<i class="gb-dot"></i>' : ''}${esc(e.title)}</button>` : '<div class="gb-item off">???</div>')).join('');
    }).join('');
    const body = cur ? cur.body.map((p) => `<p>${gbKeys(p, touch)}</p>`).join('') : '';
    const prac = cur?.practice && ctx.canPractice() ? '<button class="ghost sm" data-gbprac>연습장에서 해 보기</button>' : '';
    ctx.showModal(`<h2>모험 안내서</h2><div class="gbook"><nav class="gb-nav">${nav}</nav><article class="gb-art"><h3>${cur ? esc(cur.title) : ''}</h3>${body}${prac}</article></div>
      <div class="gb-foot"><small class="muted">새로운 걸 해 보거나 만나면 글이 늘어나요</small><button data-close>닫기</button></div>`, () => { ctx.hideModal(); ctx.sfx('close', { vol: 0.4 }); });
    const ov = document.getElementById('overlay');
    ov.querySelector('.modal')?.classList.add('gb-modal');
    ov.querySelectorAll('[data-gb]').forEach((b) => (b.onclick = () => { sel = b.dataset.gb; ctx.sfx('click', { vol: 0.3, rate: 1.3 }); open(); }));
    ov.querySelector('[data-gbprac]')?.addEventListener('click', () => { ctx.hideModal(); ctx.practice(); });
    hideToast();
  }

  // 새 글 알림: 처음 부를 때 이미 열린 글은 알리지 않는다 (처음부터 열린 기본 글)
  let last = 0;
  function tick(_, quiet) {
    const now = performance.now(), dt = Math.min(0.1, last ? (now - last) / 1000 : 0); last = now;
    const s = ctx.save(); if (!s) return;
    if (toastEl && !toastEl.hidden && (quiet || (toastT -= dt) <= 0)) hideToast(); /* 창이 뜨면 알림은 접는다 */
    const ids = gbOpen(s).map((e) => e.id);
    if (!known) { known = new Set(ids); return; }
    const fresh = ids.filter((id) => !known.has(id));
    if (!fresh.length) return;
    if (quiet) return; // 첫걸음 앞부분 · 창이 떠 있을 때는 알림을 미룬다 (다음에 다시 본다)
    fresh.forEach((id) => known.add(id));
    const e = GUIDEBOOK.find((x) => x.id === fresh[0]);
    showToast(fresh.length > 1 ? `모험 안내서에 새 글 「${e.title}」 외 ${fresh.length - 1}개` : `모험 안내서에 새 글 「${e.title}」`);
  }
  function showToast(text) {
    if (!toastEl) {
      toastEl = document.createElement('button'); toastEl.id = 'gbToast'; document.body.appendChild(toastEl);
      toastEl.addEventListener('click', () => open());
    }
    const k = ctx.touch() ? '≡' : keyLabel(keyFor('KeyL'));
    toastEl.innerHTML = `${esc(text)} <kbd>${k}</kbd>`; toastEl.hidden = false; toastT = 5;
    ctx.sfx('open', { vol: 0.3, rate: 1.7 });
  }
  function hideToast() { if (toastEl) toastEl.hidden = true; }
  return { open, tick, hideToast };
}

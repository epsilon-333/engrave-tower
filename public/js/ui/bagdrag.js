// 가방 칸 끌기: 누른 채 옆으로 끌면 같은 줄 안에서 자리가 바뀐다 → 놓으면 저장 (data/bagorder.js)
export function bagDrag(root, done) {
  let d = null;
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.('.goods.sort .good'); if (!el || e.button || e.target.closest('button')) return;
    e.preventDefault(); d = { el, box: el.parentElement, x: e.clientX, y: e.clientY, on: false, was: [...el.parentElement.children].map((c) => c.dataset.id).join() };
  });
  addEventListener('pointermove', (e) => {
    if (!d) return; if (!d.el.isConnected) { d = null; return; }
    if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    d.on = true; d.el.classList.add('drag');
    d.el.style.transform = ''; const cells = [...d.box.children].filter((c) => c !== d.el);
    for (const c of cells) { const r = c.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue; const after = e.clientX > r.left + r.width / 2, to = after ? c.nextElementSibling : c; if (to !== d.el && d.el.nextElementSibling !== to) d.box.insertBefore(d.el, to); break; }
    const r = d.el.getBoundingClientRect(); d.el.style.transform = `translate(${Math.round(e.clientX - r.left - r.width / 2)}px, ${Math.round(e.clientY - r.top - r.height / 2)}px)`;
  });
  const end = () => {
    if (!d) return; const { el, box, on, was } = d; d = null; if (!on) return;
    el.classList.remove('drag'); el.style.transform = ''; const ids = [...box.children].map((c) => c.dataset.id); if (box.isConnected && ids.join() !== was) done(ids);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('blur', end);
}

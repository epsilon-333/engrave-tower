// 디더 채우기 (2026-12-15 사용자: 검기는 가장자리에서 점이 성겨지며 자연스럽게 녹고 · 가운데는 진하게 · 결이 조금 보이게)
// 4×4 바이어 무늬로 칸을 골라 칠한다 — 무늬는 화면 칸에 붙어 있어(이동 · 회전 · 납작하게 눌러도) 도트가 흐트러지지 않는다
import { hexA } from './color.js';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CACHE = new Map();
function pattern(g, col, density, al) {
  const lv = Math.max(1, Math.min(16, Math.round(density * 16))), key = col + '|' + lv + '|' + Math.round(al * 20);
  let p = CACHE.get(key);
  if (!p) {
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(4, 4) : Object.assign(document.createElement('canvas'), { width: 4, height: 4 });
    const x = c.getContext('2d'); x.fillStyle = hexA(col, Math.round(al * 20) / 20);
    for (let i = 0; i < 16; i++) if (BAYER[i] < lv) x.fillRect(i % 4, i >> 2, 1, 1);
    p = g.createPattern(c, 'repeat'); CACHE.set(key, p); if (CACHE.size > 400) CACHE.delete(CACHE.keys().next().value);
  }
  try { p.setTransform(g.getTransform().inverse()); } catch { /* 옛 브라우저: 무늬가 조금 늘어날 뿐 */ }
  return p;
}
// shapeAt(s) → s 배로 부풀린 모양의 꼭짓점들. 바깥은 성기게 · 안은 진하게 세 겹
export function ditherShape(g, shapeAt, col, al, outer = 1.6) {
  const layers = [[outer, 0.25], [1 + (outer - 1) * 0.5, 0.55], [1, 1]];
  for (const [s, d] of layers) { const pts = shapeAt(s); if (!pts.length) continue; g.fillStyle = d >= 1 ? hexA(col, al) : pattern(g, col, d, al); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
}
export { pattern as ditherPattern };

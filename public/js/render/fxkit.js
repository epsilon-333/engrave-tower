// 70~100층 새 보스 이펙트의 공용 틀 (2026-12-22): 보스마다 파일 하나(render/<보스>fx.js)가 제 그림을 갖고 여기에 등록한다 (render/kitfx.js)
//  fx   = { 이름: { g: 바닥이면 true, s: 사람과 앞뒤를 가리면(y로 줄 세움) true, d(r, g, w, f, k 남은 몫, u 지난 몫) } }
//  objs = { k2Objs 종류: { g(…) 바닥, s(…) 줄 세움, a(…) 맨 앞, slices(o) → y 여럿 } }
import { sprite, frames } from './assets.js';
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
export { ditherShape };
export { hexA };
export const R = Math.round, TAU = Math.PI * 2;
export const hs = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const px = (g, x, y, c, a = 1, s = 1) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(R(x), R(y), s, s); };
export const blob = (x, y, r, sd, sy = 0.55, n = 14, j = 0.45) => (k) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = r * k * (1 - j / 2 + hs(i, sd) * j); o.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy]); } return o; };
export function bmp(g, rows, x, y, P, a = 1, s = 1, flip = 1) { const W = rows[0].length, H = rows.length; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ch = rows[j][i]; if (ch === '.') continue; g.fillStyle = a >= 1 ? P[ch] : hexA(P[ch], a); g.fillRect(R(x + (i - W / 2) * s * flip - (flip < 0 ? s : 0)), R(y + (j - H / 2) * s), s, s); } }
// 미리 찍어 둔 그림(fx_…)을 발 자리에 맞춰: ax · ay = 칸 안에서 발 자리
export function spr(g, base, i, x, y, ax, ay, { flip = 1, a = 1, tint = '', h = null } = {}) {
  const L = frames(base, 'idle'), im = sprite(L[((R(i) % L.length) + L.length) % L.length], tint); if (!im) return;
  g.globalAlpha = a; const X = R(x), Y = R(y); // h: 아래에서 몇 줄만 (떠오르는 중)
  if (flip < 0) { g.save(); g.translate(X, 0); g.scale(-1, 1); if (h == null) g.drawImage(im, -ax, Y - ay); else g.drawImage(im, 0, 0, im.width, h, -ax, Y - ay + (ay - h), im.width, h); g.restore(); }
  else if (h == null) g.drawImage(im, X - ax, Y - ay); else g.drawImage(im, 0, 0, im.width, h, X - ax, Y - ay + (ay - h), im.width, h);
  g.globalAlpha = 1;
}
// 한 번 그려 두고 다시 쓰는 그림판 (넓은 장판 · 소용돌이를 매 장면 칸마다 찍지 않게)
const MEMO = new Map();
export function memo(key, w, h, draw) { let c = MEMO.get(key); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); if (MEMO.size > 360) MEMO.delete(MEMO.keys().next().value); MEMO.set(key, c); } return c; }
// 칸마다 색을 정하는 그림: f(x, y) → [색, 알파] | null
export function pixels(key, w, h, f) { return memo(key, w, h, (g) => { const im = g.createImageData(w, h), D = im.data, C = {}; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = f(x, y); if (!q) continue; const c = (C[q[0]] ||= [parseInt(q[0].slice(1, 3), 16), parseInt(q[0].slice(3, 5), 16), parseInt(q[0].slice(5, 7), 16)]), i = (y * w + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255 * (q[1] ?? 1); } g.putImageData(im, 0, 0); }); }
// 맞물린 사슬: 납작한 고리와 세운 고리가 번갈아 · 두 끝까지 빈틈 없이 (매달거나 끌고 다니는 것은 이것으로 잇는다)
export function chain(g, x1, y1, x2, y2, a = 1, C = ['#16161c', '#5a5a6a', '#9a9aac', '#d8d8e4']) { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, R(L / 5)), v = Math.abs(y2 - y1) > Math.abs(x2 - x1); g.globalAlpha = a; for (const odd of [1, 0]) for (let i = 0; i <= n; i++) { if ((i & 1) !== odd) continue; const x = R(x1 + (x2 - x1) * i / n), y = R(y1 + (y2 - y1) * i / n), w = odd ? (v ? 3 : 8) : v ? 6 : 7, h = odd ? (v ? 8 : 3) : v ? 7 : 6; g.fillStyle = C[0]; g.fillRect(x - (w >> 1), y - (h >> 1), w, h); g.fillStyle = C[odd ? 1 : 2]; g.fillRect(x - (w >> 1) + 1, y - (h >> 1) + 1, w - 2, h - 2); if (!odd) { g.fillStyle = C[3]; g.fillRect(x - (w >> 1) + 1, y - (h >> 1) + 1, w - 3, 1); g.fillStyle = C[0]; g.fillRect(x - 1, y - 1, 2, 2); } } g.globalAlpha = 1; }
// 매끈한 원판 (굵은 몸을 이어 찍을 때 네모 계단이 지지 않게)
export const disc = (r, c) => { const q = Math.max(1, R(r * 2) / 2), W = R(q * 2) + 2; return pixels(`disc${q}_${c}`, W, W, (x, y) => Math.hypot(x + 0.5 - W / 2, y + 0.5 - W / 2) <= q ? [c, 1] : null); };
export const mid = (g, im, x, y, a = 1) => { g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height / 2)); g.globalAlpha = 1; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (x, y, v) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < v;
// 울퉁불퉁한 덩이 하나 (탄 · 독 덩이): 또렷한 외곽선 · 끊어 칠한 네 단 · seed 로 모양이 다르다 → 그림 (디더 덩이는 작으면 빛처럼 번져 보인다)
export const lump = (key, r, P, seed = 0, amp = 0.16) => pixels(`lump_${key}_${r}_${seed}`, r * 2 + 6, r * 2 + 6, (x, y) => {
  const c = r + 2.5, X = x - c, Y = y - c, a = Math.atan2(Y, X), q = Math.hypot(X, Y) / (r * (1 + amp * (Math.sin(a * 3 + seed * 1.7) * 0.6 + Math.sin(a * 5 + seed * 2.9) * 0.5)));
  if (q > 1) return null; if (q > 1 - 1.3 / r) return [P[0], 1];
  const l = (-X * 0.5 - Y * 0.8) / r + Math.sin(X * 0.9 + seed) * Math.sin(Y * 0.8 + seed * 2) * 0.22; return [l > 0.5 ? P[4] : l > 0.12 ? P[3] : l > -0.35 ? P[2] : P[1], 1];
});
// 안전한 자리를 가리키는 화살표 셋 (내 발치에서 그쪽으로 · 깜박이며 흐른다)
export function guideArrow(g, w, tx, ty, c1, c2) {
  const p = w.player, b = Math.atan2(ty - p.y, tx - p.x), c = Math.cos(b), s = Math.sin(b);
  for (let j = 0; j < 3; j++) { const d = 15 + j * 9 + 3 * Math.sin(w.t * 9), x = p.x + c * d, y = p.y - 4 + s * d * 0.85, sh = (k) => () => [[x + c * (5 + k), y + s * (5 + k)], [x - c * (3 + k) - s * (6 + k), y - s * (3 + k) + c * (6 + k)], [x - c * (0.5 - k), y - s * (0.5 - k)], [x - c * (3 + k) + s * (6 + k), y - s * (3 + k) - c * (6 + k)]]; ditherShape(g, sh(1.6), '#1c1418', 1, 1); ditherShape(g, sh(0), (Math.floor(w.t * 9) + 3 - j) % 3 ? c1 : c2, 1, 1); }
}

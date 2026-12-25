// 물에 잠긴 것이 한눈에 보이게 (2026-12-24 사용자: 원래 바다랑 차이가 없어 모르겠다 · 글 없이 눈으로)
//  frontY    밀려와 덮는 물의 앞 끝 (아래에서 위로)  · crest 그 끝의 흰 파도
//  life      물속에서만 보이는 것: 물고기 떼 · 큰 물방울 · 비스듬한 빛줄기
//  pocket    숨 쉴 방울: 안은 마른 땅 그대로 환하고 위에서 빛이 내려온다
//  lungs     머리 위의 물방울 다섯 = 남은 숨 (하나씩 터진다) · 입에서 새는 숨
import { R, TAU, hs, px, pixels, memo } from './fxkit.js';
const W1 = '#ffffff', W2 = '#dffaff', W3 = '#8fdcee', DK = '#0a2450';
export const frontX = (x, t) => Math.sin(x * 0.021 + t * 2.1) * 9 + Math.sin(x * 0.057 - t * 3.3) * 5 + Math.sin(x * 0.13 + t * 5) * 2;
export function crest(g, X, Y, W, y0, t, up) {
  for (let x = 0; x < W; x += 2) { const wx = X + x, y = R(y0 + frontX(wx, t)), h = 7 + 4 * Math.sin(wx * 0.09 + t * 4) + 3 * Math.sin(wx * 0.23 - t * 3); // 말린 파도: 흰 앞머리 → 옅은 거품 결 → 물빛
    g.fillStyle = DK; g.fillRect(wx, y - 2, 2, 2); g.fillStyle = W1; g.fillRect(wx, y, 2, R(h * 0.6)); g.fillStyle = W2; g.fillRect(wx, y + R(h * 0.6), 2, R(h * 0.5)); g.fillStyle = W3; g.fillRect(wx, y + R(h * 1.1), 2, 3); if (Math.sin(wx * 0.31 + t * 6) > 0.2) g.fillRect(wx, y + R(h * 1.1) + 7, 2, 2); }
  for (let i = 0; i < 46; i++) { const u = (t * 1.7 + hs(i, 3)) % 1, x = X + hs(i, 4) * W, z = Math.sin(u * Math.PI) * (8 + hs(i, 5) * 22); px(g, x, y0 + frontX(x, t) - z * (up ? 1 : 0.5), i % 3 ? W1 : W3, 1 - u * 0.5, 1 + i % 3); }
}
const FISH = ['..aaaa...b', '.awbaaab.b', 'aaabaaaabb', '.ccaaacb.b', '..cccc...b'];
const FP = [{ a: '#ffb04a', b: '#e8743a', c: '#ffd890', w: '#fff8e0' }, { a: '#e8f4ff', b: '#7cb4e8', c: '#ffffff', w: '#ffffff' }, { a: '#ff7c88', b: '#c84868', c: '#ffc0b8', w: '#fff0f0' }];
const fish = (k, f) => pixels(`deepfish${k}|${f}`, 11, 7, (x, y) => { const yy = y - 1 + (x > 7 && f ? (y > 3 ? -1 : 1) : 0), c = FISH[yy]?.[x]; if (c === 'b' && yy === 1 && x === 3) return ['#102040', 1]; return c && c !== '.' ? [FP[k][c], 1] : null; });
// 빛줄기: 위에서 비스듬히 · 내려올수록 옅게 (한 줄기를 한 번 그려 두고 넷을 붙인다 · 장면마다 칸 이천 개를 찍던 것) · v 밝기
const shaftI = (H, v) => { const m = Math.ceil(H * 0.34); return memo(`deepshaft${H}|${v}`, m + 48, H, (g) => { g.fillStyle = '#bef0ff'; for (let j = 0; j < H; j += 2) { g.globalAlpha = v * (1 - j / H); for (const [s, wd] of [[0, 26], [7, 11], [38, 8]]) g.fillRect(m - R(j * 0.34) + s, j, wd, 2); } }); };
export function shafts(g, t, X, Y, W, H, v = 0.13, ox = 0, oy = 0) { const im = shaftI(H, v), m = Math.ceil(H * 0.34); for (let s = 0; s < 4; s++) g.drawImage(im, R(X + ((hs(s, 11) * (W + 160) - t * 7) % (W + 160) + W + 160) % (W + 160) - 60) - m - ox, Y - oy); }
// on(x, y): 물속인 자리에만
export function life(g, w, X, Y, W, H, k, on) {
  const t = w.t;
  for (let s = 0; s < 4; s++) { const d = s & 1 ? 1 : -1, v = 26 + hs(s, 21) * 16, span = W + 180, bx = X + (((hs(s, 22) * span + d * v * t) % span) + span) % span - 90, by = Y + H * (0.14 + s * 0.24) + Math.sin(t * 0.7 + s * 2) * 14; // 물고기 떼
    for (let i = 0; i < 6; i++) { const x = bx - d * (hs(i, s + 31) * 52), y = by + (hs(i, s + 41) - 0.5) * 34 + Math.sin(t * 3 + i) * 2; if (!on(x, y)) continue; const im = fish(s % 3, (Math.floor(t * 7 + i) & 1)); g.globalAlpha = 0.95 * k; g.fillStyle = `rgba(6,24,58,${0.3 * k})`; g.fillRect(R(x - 4), R(y + 12), 8, 2); g.fillRect(R(x - 2), R(y + 11), 5, 4); g.save(); g.translate(R(x), R(y)); g.scale(-d, 1); g.drawImage(im, -5, -3); g.restore(); g.globalAlpha = 1; } }
  for (let i = 0; i < 34; i++) { const T = 2.6 + hs(i, 1) * 2.4, n = Math.floor(t / T + hs(i, 2)), u = t / T + hs(i, 2) - n, x = X + hs(i, n + 3) * W + Math.sin(u * 9 + i) * 4, y = Y + hs(i, n + 7) * H - u * 60; if (on(x, y)) bub(g, x, y, 1 + (i % 4), k * Math.min(1, (1 - u) * 4, u * 6)); }
}
const bubI = (r) => pixels('deepbub' + r, r * 2 + 3, r * 2 + 3, (x, y) => { const c = r + 1, dx = x - c, dy = y - c, d = Math.hypot(dx, dy); if (d > r + 0.6) return null; if (d > r - 0.6) return [dx + dy > r * 0.5 ? W3 : W1, 1]; if (r > 2 && dx < 0 && dy < 0 && d > r - 2.2 && d < r - 0.8) return [W1, 1]; return ['#6cc8e8', 0.35]; });
export function bub(g, x, y, r, a = 1) { if (a <= 0) return; const im = bubI(r); g.globalAlpha = a; g.drawImage(im, R(x - r - 1), R(y - r - 1)); g.globalAlpha = 1; }
// 숨 쉴 방울 · cy: 방울 가운데 · ry: 세로 비율 · low: 곧 터진다
//   빛과 테두리는 크기 · 일렁임(여덟 장)마다 한 번 그려 둔다
export function pocket(g, x, cy, q, ry, t, low) {
  q = Math.max(2, R(q)); const L = Math.ceil(q * 0.82) + 2; g.drawImage(memo('deepbeam' + q, L * 2 + 32, 92, (c) => pocketBeam(c, L, q)), R(x) - L, R(cy - q * ry) - 84);
  if (low && Math.floor(t * 12) % 2) return;
  const f = Math.floor((t * 5) / TAU * 8) & 7, A = Math.ceil(q * 1.06) + 6, B = Math.ceil(q * ry * 1.06) + 6; g.drawImage(memo(`deeprim${q}|${ry}|${f}|${low ? 1 : 0}`, A * 2, B * 2, (c) => pocketRim(c, A, B, q, ry, (f / 8) * TAU / 5, low)), R(x) - A, R(cy) - B);
}
function pocketBeam(g, x, q) { for (let j = 0; j < 90; j += 2) { const wd = q * (0.42 + j / 90 * 0.4); g.fillStyle = `rgba(255,246,208,${0.2 * (j / 90)})`; g.fillRect(R(x - wd + (90 - j) * 0.34), j, R(wd * 2), 2); g.fillRect(R(x - wd * 0.5 + (90 - j) * 0.34), j, R(wd * 0.8), 2); } } // 위에서 드는 빛
function pocketRim(g, x, cy, q, ry, t, low) { const n = R(q * 6);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, wb = 1 + 0.016 * Math.sin(a * 5 + t * 5) + (low ? 0.03 * Math.sin(a * 9 + t * 30) : 0), X = x + Math.cos(a) * q * wb, Y = cy + Math.sin(a) * q * ry * wb; px(g, X - 1, Y - 1, DK, 0.7, 4); }
  for (let i = 0; i < n; i++) { const a = i / n * TAU, wb = 1 + 0.016 * Math.sin(a * 5 + t * 5) + (low ? 0.03 * Math.sin(a * 9 + t * 30) : 0), X = x + Math.cos(a) * q * wb, Y = cy + Math.sin(a) * q * ry * wb; px(g, X, Y, low ? '#ffd0c0' : a > 3.3 && a < 5.5 ? W1 : a > 0.4 && a < 2.7 ? W3 : W2, 1, 2); }
  for (let i = 0; i < 14; i++) px(g, x + Math.cos(3.75 + i * 0.06) * q * 0.8, cy + Math.sin(3.75 + i * 0.06) * q * ry * 0.8, W1, 1, 3); for (let i = 0; i < 4; i++) px(g, x + Math.cos(5.2 + i * 0.05) * q * 0.8, cy + Math.sin(5.2 + i * 0.05) * q * ry * 0.8, W1, 1, 2);
}
export function lungs(g, w) {
  const p = w.player; if (p.dead || p.breath == null || !p.breathMax || p.buffs.waterBreath) return; const k = p.breath / p.breathMax; if (!p.inWet && k > 0.98) return;
  const n = 5, low = p.inWet && k < 0.35, y = p.y - 33 + (low ? Math.sin(w.t * 34) : 0);
  for (let i = 0; i < n; i++) { const f = Math.max(0, Math.min(1, k * n - i)), x = p.x - (n - 1) * 5 + i * 10 + 0.5; if (f <= 0) { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) px(g, x + a - 1, y + b - 1, p.inWet && k <= 0 && Math.floor(w.t * 8) % 2 ? '#ff5a48' : '#0a1c38', 0.8, 2); continue; } const r = f > 0.66 ? 4 : f > 0.33 ? 3 : 2; px(g, x - r - 1, y - r + 1, DK, 0.9, r * 2 + 2); px(g, x - r + 1, y - r - 1, DK, 0.9, r * 2 - 1); if (low) { px(g, x - r + 1, y - r + 1, Math.floor(w.t * 8) % 2 ? '#ff6a5a' : '#ffb0a0', 1, r * 2 - 1); } bub(g, x, y, r); }
  if (p.inWet) for (let i = 0; i < 5; i++) { const u = (w.t * 0.9 + i * 0.2) % 1; bub(g, p.x + (p.dir || 1) * (4 + u * 5) + Math.sin(u * 9 + i) * 2, p.y - 13 - u * 24, 1 + (i % 2), (1 - u)); }
}

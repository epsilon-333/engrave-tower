// 70~100층 새 보스 이펙트의 공용 틀 (2026-12-22): 보스마다 파일 하나(render/<보스>fx.js)가 제 그림을 갖고 여기에 등록한다 (render/kitfx.js)
//  fx   = { 이름: { g: 바닥이면 true, s: 사람과 앞뒤를 가리면(y로 줄 세움) true, d(r, g, w, f, k 남은 몫, u 지난 몫) } }
//  objs = { k2Objs 종류: { g(…) 바닥, s(…) 줄 세움, a(…) 맨 앞, slices(o) → y 여럿 } }
import { sprite, frames } from './assets.js';
import { hexA } from './color.js';
import { T_LIQUID } from '../sim/mapgen.js';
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
export function memo(key, w, h, draw) { let c = MEMO.get(key); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); if (MEMO.size > 600) MEMO.delete(MEMO.keys().next().value); MEMO.set(key, c); } return c; }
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
// 이어지는 잡음 0~1 (s 결의 크기 · k 갈래)
export const noise = (x, y, s, k = 0) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, H = (a, b) => hs(a * 3.1 + b * 17.3, k), u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; };
// 먼지구름 여덟 장: 덩이마다 위가 밝고 아래가 그늘 · 낮게 바깥으로 밀려 나가다 속부터 비어 흩어진다 (P: 짙은 색 → 밝은 색 다섯 · flat 이 작을수록 납작)
export const CLOUD_N = 8;
export const cloud = (key, r, f, P, seed = 0, flat = 0.42) => { const W = R(r * 3.4) + 10, H = R(r * 1.9) + 12; return memo(`cloud_${key}_${r}_${f}_${seed}`, W, H, (g) => {
  const bx = W / 2, by = H - R(r * 0.5) - 4, N = 11, t = f / (CLOUD_N - 1), L = []; for (let i = 0; i < N; i++) { const a = i / N * TAU + hs(i, seed) * 0.5, d = r * (0.28 + Math.sqrt(t)) * (0.7 + hs(i, seed + 1) * 0.5), q = r * (0.34 + hs(i, seed + 2) * 0.16) * (0.75 + t * 0.55) * (1 - t * t * 0.45); L.push([bx + Math.cos(a) * d, by + Math.sin(a) * d * flat - q * 0.45 - t * r * 0.22 * hs(i, seed + 3), q, i]); }
  L.push([bx, by - r * 0.35 * (1 - t * 0.6), r * 0.5 * (1 - t * 0.9), 77]); L.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, q, i] of L) { if (q < 1.5) continue; for (let y = Math.max(0, Math.floor(cy - q * 1.2)); y < Math.min(H, cy + q * 1.2); y++) for (let x = Math.max(0, Math.floor(cx - q * 1.2)); x < Math.min(W, cx + q * 1.2); x++) { const X = x + 0.5 - cx, Y = y + 0.5 - cy, m = Math.hypot(X, Y * 1.12) / q + (noise(x, y, 3.2, i + seed) - 0.5) * 0.34; if (m > 1 || (t > 0.45 && noise(x + i * 9, y, 3.4, seed + 5) * 0.75 + m * 0.25 < (t - 0.45) * 1.5)) continue; const l = (-X * 0.45 - Y * 0.95) / q + (noise(x, y, 2.6, i + 3) - 0.5) * 0.5; g.fillStyle = P[l > 0.55 ? 4 : l > 0.1 ? 3 : l > -0.4 ? 2 : 1]; g.fillRect(x, y, 1, 1); } }
}); };
// 깨진 땅 한 장: 판이 조각조각 갈라져 가운데는 꺼지고 · 바깥으로 갈수록 틈이 가늘어진다 (o: dark 틈 · lit 판의 밝은 모서리 · sh 그늘 · deep 꺼진 만큼 · n 고리마다 조각 수 · hot(남은 몫) 틈 속 빛)
export const crater = (key, r, seed = 0, o = {}) => { const { dark = '#120c0a', lit = '#d8c8a8', sh = '#1c1410', deep = 0.34, n = r < 20 ? [4, 7] : r < 48 ? [5, 9, 13] : [6, 11, 17], hot = null, wide = 1 } = o, W = R(r * 2.5) + 8, H = R(r * 1.9) + 10, cx = W / 2, cy = H / 2;
  return memo(`crater_${key}_${r}_${seed}`, W, H, (g) => { const S = [[hs(1, seed) * 2 - 1, hs(2, seed) * 2 - 1, 0]], st = 0.93 / n.length; n.forEach((m, k) => { const d = r * (0.3 + k * st); for (let i = 0; i < m; i++) { const a = (i + hs(i, seed + k * 7) * 0.7) / m * TAU + k * 0.4, q = d * (0.85 + hs(i, seed + k * 9 + 1) * 0.3); S.push([Math.cos(a) * q, Math.sin(a) * q, hs(i, seed + k * 5 + 2)]); } });
    const D = new Float32Array(W * H), E = new Uint8Array(W * H), T = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x + 0.5 - cx, Y = (y + 0.5 - cy) / 0.75, i = y * W + x, a0 = Math.atan2(Y, X), d = D[i] = Math.hypot(X, Y) / (r * (0.86 + 0.34 * noise(Math.cos(a0) * 9 + 20, Math.sin(a0) * 9 + 20, 3.1, seed + 4))); if (d > 1.02) continue; const jx = X + (noise(x, y, 5, seed) - 0.5) * 5, jy = Y + (noise(x, y, 5, seed + 1) - 0.5) * 5; let a = 1e9, b = 1e9; for (const s of S) { const q = (jx - s[0]) ** 2 + (jy - s[1]) ** 2; if (q < a) { b = a; a = q; T[i] = s[2]; } else if (q < b) b = q; } E[i] = Math.sqrt(b) - Math.sqrt(a) < (r < 20 ? 2.4 : 3.4) * wide * (1 - d) + 0.9 * (d < 0.96) ? 1 : 0; }
    const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : E[y * W + x], put = (x, y, c, a) => { g.fillStyle = a >= 1 ? c : hexA(c, a); g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = D[i], f = 1 - d; if (d > 1.02) continue; if (E[i]) { put(x, y, dark, d > 0.8 ? 0.6 : 0.92); if (hot && !(at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1)) === false) put(x, y, hot[d < 0.35 ? 2 : d < 0.65 ? 1 : 0], 1); continue; }
      if (at(x, y + 1) || at(x + 1, y)) put(x, y, sh, 0.55 * Math.min(1, f * 3 + 0.3)); else if (at(x, y - 1) || at(x - 1, y)) put(x, y, lit, 0.5 * Math.min(1, f * 3 + 0.25)); else if (T[i] > 0.72 && d > 0.35) put(x, y, lit, 0.12); else if (deep * Math.min(1, f * 1.6) > 0.05) put(x, y, sh, deep * Math.min(1, f * 1.6) * (0.6 + T[i] * 0.8)); } }); };
// 땅 그림에서 물 · 허공 칸을 잘라 낸다 (다 땅이면 그대로 · 다 물이면 null) — 사건이 날 때 한 번만
export function onLand(w, im, x, y) { const T = 16, x0 = R(x - im.width / 2), y0 = R(y - im.height / 2), cut = []; let any = false; for (let ty = Math.floor(y0 / T); ty <= Math.floor((y0 + im.height) / T); ty++) for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + im.width) / T); tx++) { if (w.tileAt(tx * T + 8, ty * T + 8) === T_LIQUID || w.isWaterAt?.(tx * T + 8, ty * T + 8)) cut.push([tx * T - x0, ty * T - y0]); else any = true; }
  if (!cut.length) return im; if (!any) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); for (const [a, b] of cut) g.clearRect(a, b, T, T); return c; }
// 거꾸로: 물 칸에만 남긴다 (물결 · 물에 번진 독)
export function onWater(w, im, x, y) { const T = 16, x0 = R(x - im.width / 2), y0 = R(y - im.height / 2), cut = []; let any = false; for (let ty = Math.floor(y0 / T); ty <= Math.floor((y0 + im.height) / T); ty++) for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + im.width) / T); tx++) { if (w.tileAt(tx * T + 8, ty * T + 8) === T_LIQUID || w.isWaterAt?.(tx * T + 8, ty * T + 8)) any = true; else cut.push([tx * T - x0, ty * T - y0]); }
  if (!cut.length) return im; if (!any) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); for (const [a, b] of cut) g.clearRect(a, b, T, T); return c; }
// 땅에서 튀어 오르는 물보라 · 용암 · 모래 여덟 장: 가운데 큰 줄기와 둘레 줄기가 던진 대로 솟았다가 방울로 끊어져 떨어진다 (w 굵기 — 키 약 4.4w · 너비 약 7w · P 어두운 색 → 밝은 색 일곱 · 발은 아래에서 9칸 위)
export const SPLASH_N = 8, SPT = [0.1, 0.22, 0.36, 0.5, 0.66, 0.82, 0.98, 1.14];
export const splash = (key, w, f, P, sd = 0, o = {}) => { const { n = 5 + (w > 7 ? 2 : 0) + (w > 11 ? 2 : 0), fan = 1.9, tall = 4.4, mid: core = 1 } = o, hgt = w * tall, W = R(w * 7.6 * Math.min(1.3, fan / 1.9)) + 14, H = R(hgt * 1.15) + 16;
  return memo(`spl_${key}_${w}_${f}_${sd}`, W, H, (g) => { const cx = W / 2, by = H - 9, T = SPT[f], G = 5.2 * hgt, D = new Float32Array(W * H), brk = Math.max(0, Math.min(1, (T - 0.42) * 2.4)); const put = (x, y, rx, ry, h) => { for (let j = Math.max(0, Math.floor(y - ry)); j <= Math.min(H - 1, y + ry); j++) for (let i = Math.max(0, Math.floor(x - rx)); i <= Math.min(W - 1, x + rx); i++) { const v = (1 - Math.hypot((i + 0.5 - x) / rx, (j + 0.5 - y) / ry)) * h, k = j * W + i; if (v > D[k]) D[k] = v; } };
    for (let i = 0; i < n; i++) { const c = core && i === (n >> 1), th = (i / Math.max(1, n - 1) - 0.5) * fan + (hs(i, sd + 1) - 0.5) * 0.3, sp = G * 0.6 * (c ? 1 : 0.58 + 0.34 * hs(i, sd + 2) - Math.abs(th) * 0.1), em = Math.min(T, (c ? 0.46 : 0.3) + 0.14 * hs(i, sd + 3)), q = w * (c ? 0.6 : 0.44) * (1 - Math.max(0, T - 0.5) * 0.4), per = 0.115 + 0.03 * hs(i, sd + 4);
      for (let u = 0; u <= em; u += 0.012) { const a = T - u, x = Math.sin(th) * sp * a * 0.62, y = Math.cos(th) * sp * a - G * a * a / 2; if (y < -1) continue; const v = u / Math.max(0.01, em), r = q * (u < 0.03 ? 1.12 : 0.95 - v * 0.2) * (1 - brk * (0.5 - 0.5 * Math.cos(u / per * TAU)) * 1.15); if (r > 0.9) put(cx + x, by - y, r, r * (1.15 + brk * 0.25), 1.12 - T * 0.5 - (y / hgt) * 0.3 * (1 - brk)); } }
    const pa = T > 0.7 ? Math.max(0, 1 - (T - 0.7) * 2.2) : 1; if (pa > 0) put(cx, by + 1, w * (0.8 + T * 1.1), Math.max(2, w * 0.4 * pa), 0.9 * pa);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d < 0.02) continue; const e = d * 1.05 + (noise(x, y - f * 5, 3, 3) - 0.5) * 0.3; if (e < 0.07) continue; g.fillStyle = e > 0.93 ? P[6] : e > 0.76 ? P[5] : e > 0.56 ? P[4] : e > 0.33 ? P[3] : e > 0.15 ? P[2] : P[1]; g.fillRect(x, y, 1, 1); } }); };
// 땅에서 솟구치는 모래 · 흙 여덟 장: 줄기마다 알갱이가 이어 나오다 끊어지며 흩어진다 (w 굵기 — 키 약 4.6w · P 어두운 색 → 밝은 색 다섯 · 발은 아래에서 8칸 위 · 2026-12-24)
export const GUSH_N = 8, GUT = [0.1, 0.2, 0.32, 0.46, 0.6, 0.75, 0.9, 1.04];
export const gush = (key, w, f, P, sd = 0, o = {}) => { const { fan = 0.8, tall = 4.6 } = o, h = w * tall, W = R(w * 4 + h * 1.5 * Math.min(1.2, fan)) + 14, H = R(h * 1.12) + 14;
  return memo(`gush_${key}_${w}_${f}_${sd}_${fan}_${tall}`, W, H, (g) => { const cx = W / 2, by = H - 8, T = GUT[f], D = new Float32Array(W * H), J = 6 + R(w * 0.5), late = Math.max(0, T - 0.42), put = (x, Y, r, m) => { for (let q = Math.max(0, Math.floor(Y - r)); q <= Math.min(H - 1, Y + r); q++) for (let p = Math.max(0, Math.floor(x - r)); p <= Math.min(W - 1, x + r); p++) { const d = Math.hypot(p + 0.5 - x, q + 0.5 - Y) / r; if (d < 1) { const k = q * W + p; D[k] = Math.min(2.4, D[k] + (1 - d) * m); } } };
    for (let j = 0; j < J; j++) { const v0 = j / (J - 1) - 0.5, a0 = v0 * 2 * fan + (hs(j, sd) - 0.5) * 0.16, V = 4 * h * (1 - 0.3 * Math.abs(v0 * 2) ** 1.5 - 0.26 * hs(j, sd + 1.1)), n = R(26 + w * 4.4), len = 0.34 + 0.2 * hs(j, sd + 2.3); for (let i = 0; i < n; i++) { const m = i + j * 50, t = T - len * hs(m, sd + 3.7), e = hs(m, sd + 4.1); if (t < 0) continue; const v = V * (1 - 0.42 * Math.min(1, (T - t) / 0.5) - 0.12 * e), a = a0 + (hs(m, sd + 5.3) - 0.5) * (0.12 + 0.5 * late), y = Math.cos(a) * v * t - 4 * h * t * t; if (y > -1.5) put(cx + a0 * w * 0.5 + Math.sin(a) * v * t * 0.6, by - y, (w * 0.1 + 0.9) * (0.7 + 0.6 * e) * (1 - late * 0.7), 0.42); } }
    for (let i = 0; i < 20 + w * 3; i++) { const a = (hs(i, sd + 8.1) - 0.5) * 2.7, t = T - 0.15 * hs(i, sd + 9.3), v = 1.44 * h * (0.5 + 0.5 * hs(i, sd + 7.7)), y = Math.cos(a) * v * t - 4 * h * t * t; if (t >= 0 && y > -1.5) put(cx + Math.sin(a) * (v * t * 1.1 + w * 0.7), by - y + (hs(i, sd) - 0.4) * w * 0.3, (w * 0.13 + 1) * (1 - late * 0.8), 0.6); }
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : D[y * W + x]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d < 0.08) continue; const e = hs(x * 1.7 + sd, y * 2.3 + f); if (d < 0.5 && e > d * 1.6) continue; const l = (at(x + 2, y) - at(x - 2, y)) * 0.26 + (at(x, y + 2) - at(x, y - 2)) * (by - y < 4 ? 0.12 : 0.42) + (e - 0.5) * 0.5 + (by - y) / h * 0.7 - 0.24 + (cx - x) / W * 0.5; g.fillStyle = P[l > 0.5 ? 4 : l > 0.14 ? 3 : l > -0.22 ? 2 : l > -0.62 ? 1 : 0]; g.fillRect(x, y, 1, 1); } }); };
// 굴러가는 바위: 모난 윤곽 · 겉무늬가 함께 도는 덩이 여덟 장 (P 다섯 색 · sp 이끼 · 얼음 같은 얼룩 색)
const polyR = (a, sd, n = 8) => { const u = ((a / TAU) % 1 + 1) % 1 * n, i = Math.floor(u), q = TAU / n, r1 = 0.84 + 0.2 * hs(i % n, sd), r2 = 0.84 + 0.2 * hs((i + 1) % n, sd), t = (u - i) * q; return r1 * r2 * Math.sin(q) / (r1 * Math.sin(t) + r2 * Math.sin(q - t)); };
export const tumble = (key, r, P, sp, f, sd = 3) => pixels(`tmb_${key}_${r}_${f}`, r * 2 + 6, r * 2 + 6, (x, y) => { const c = r + 2.5, X = (x - c) / r, Y = (y - c) / r, a = f / 8 * TAU, q = Math.hypot(X, Y) / polyR(Math.atan2(Y, X) - a, sd); if (q > 1) return null; if (q > 1 - 1.35 / r) return [P[0], 1]; const z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)), u = X * Math.cos(a) + Y * Math.sin(a), v = -X * Math.sin(a) + Y * Math.cos(a), n = Math.sin(u * 5.2 + v * 3) * Math.cos(v * 4.7 - z * 3) + Math.sin(v * 6 + u * 3) * 0.35, l = -X * 0.42 - Y * 0.85 + n * 0.24; if (sp && n > 0.6) return [sp[l > 0.1 ? 3 : 2], 1]; if (n < -0.98) return [P[1], 1]; return [P[l > 0.5 ? 4 : l > 0.02 ? 3 : l > -0.5 ? 2 : 1], 1]; });
// 안전한 자리를 가리키는 화살표 셋 (내 발치에서 그쪽으로 · 깜박이며 흐른다)
export function guideArrow(g, w, tx, ty, c1, c2) {
  const p = w.player, b = Math.atan2(ty - p.y, tx - p.x), c = Math.cos(b), s = Math.sin(b);
  for (let j = 0; j < 3; j++) { const d = 15 + j * 9 + 3 * Math.sin(w.t * 9), x = p.x + c * d, y = p.y - 4 + s * d * 0.85, sh = (k) => () => [[x + c * (5 + k), y + s * (5 + k)], [x - c * (3 + k) - s * (6 + k), y - s * (3 + k) + c * (6 + k)], [x - c * (0.5 - k), y - s * (0.5 - k)], [x - c * (3 + k) + s * (6 + k), y - s * (3 + k) - c * (6 + k)]]; ditherShape(g, sh(1.6), '#1c1418', 1, 1); ditherShape(g, sh(0), (Math.floor(w.t * 9) + 3 - j) % 3 ? c1 : c2, 1, 1); }
}

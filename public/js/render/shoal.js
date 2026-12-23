// 얕은 물 (바다 신전 보스 방 · 2026-12-23 사용자: 해룡 몸이 물에 잠겨 있는 것 같지 않다)
//  drawShoal  바닥 위로 흐르는 물빛 · 나와 적의 발밑 물결
//  waterline  물에서 솟은 몸(보스 · 꼬리 · 용머리): 잘린 밑동을 둥글게 물속으로 이어 주고 거품 띠를 두른다
//  sunk       물 밑으로 비치는 몸통 그림자 — 떨어져 솟은 머리와 꼬리가 한 마리로 읽히게
//  crown      물보라 왕관 (뒤 반 · 앞 반)
import { R, TAU, hs, px } from './fxkit.js';
const FO = '#c4e8e0', LI = '#5ea6ac', DK = 'rgba(12,42,58,';
const caust = []; // 물빛 무늬: 끊긴 가는 선이 아주 천천히 일렁인다 (네 장 · 이어 붙는다)
function causticTile(f) {
  if (caust[f]) return caust[f]; const S = 192, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), ph = f / 6 * TAU;
  g.fillStyle = LI; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * TAU, Y = y / S * TAU, a = Math.sin(X * 3 + Math.sin(Y * 2 + ph) * 1.5) + Math.sin(Y * 5 + Math.sin(X * 2 - ph) * 1.7), b = Math.sin(X * 2 - Y * 3 + ph); if (Math.abs(a) < 0.07 && b > 0.1) g.fillRect(x, y, 1, 1); }
  return (caust[f] = c);
}
export function drawShoal(r, g, w, cx, cy, VW, VH) {
  const im = causticTile(Math.floor(w.t * 4) % 6), S = 192; g.globalAlpha = 0.42; for (let y = Math.floor(cy / S) * S; y < cy + VH; y += S) for (let x = Math.floor(cx / S) * S; x < cx + VW; x += S) g.drawImage(im, x, y); g.globalAlpha = 1;
  const p = w.player; if (!p.dead) feet(g, p.x, p.y + 1, 7, w.t, p.moving || Math.hypot(p.walkVx || 0, p.walkVy || 0) > 5);
  for (const e of w.enemies) if (!e.dead && !e.def?.ownKit) feet(g, e.x, e.y + 2, (e.r || 6) + 2, w.t + e.id, e.moving);
}
// 발목을 두른 물결 (움직이면 바깥으로 하나 더 퍼진다)
function feet(g, x, y, q, t, mv) { arc(g, x, y, q, q * 0.42, 0, TAU, FO, 0.75, t); if (mv) { const u = (t * 1.6) % 1; arc(g, x, y, q + 2 + u * 8, (q + 2 + u * 8) * 0.42, 0, TAU, LI, 0.7 * (1 - u), t + 3); } }
function arc(g, x, y, rx, ry, a0, a1, c, al, t, wd = 1) { const n = Math.ceil((a1 - a0) * rx * 0.9); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; if (Math.sin(a * 5 + t * 2.4) < -0.45) continue; px(g, x + Math.cos(a) * rx, y + Math.sin(a) * ry, c, al, wd); } }
const SP = new WeakMap();
function spans(im) { let S = SP.get(im); if (S) return S; const W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H).data, A = (x, y) => d[(y * W + x) * 4 + 3] > 120;
  let row = H - 1; for (; row > 0; row--) { let n = 0; for (let x = 0; x < W; x++) if (A(x, row)) n++; if (n >= 3) break; }
  S = { row, L: [] }; let x0 = -1; for (let x = 0; x <= W; x++) { const on = x < W && (A(x, row) || A(x, row - 1)); if (on && x0 < 0) x0 = x; if (!on && x0 >= 0) { if (x - x0 >= 4) { const L = S.L[S.L.length - 1]; if (L && x0 - L.x1 < 5) L.x1 = x - 1; else S.L.push({ x0, x1: x - 1 }); } x0 = -1; } }
  for (const L of S.L) { L.c = []; for (let x = L.x0; x <= L.x1; x++) { let q = null; for (let y = row; y > row - 6; y--) { const i = (y * W + x) * 4; if (d[i + 3] > 120 && d[i] + d[i + 1] + d[i + 2] > 110) { q = [d[i], d[i + 1], d[i + 2]]; break; } } L.c.push(q); } }
  SP.set(im, S); return S; }
// im 을 (X, Y)에 그린 뒤 부른다 · flip: 그림판을 뒤집어 그렸으면 -1 (X 는 뒤집힌 뒤의 왼쪽) · row 를 주면 그 줄이 물 높이일 때만
export function waterline(g, im, X, Y, t, flip = 1, row = null) {
  const S = spans(im), W = im.width; if (row != null && Math.abs(S.row - row) > 3) return; X = R(X); Y = R(Y);
  for (const L of S.L) { const w = L.x1 - L.x0 + 1; if (w > 70) continue; const D = Math.max(2, Math.min(6, w * 0.2)), y0 = Y + S.row, xc = flip < 0 ? X + W - 1 - (L.x0 + L.x1) / 2 : X + (L.x0 + L.x1) / 2, h = w / 2;
    for (let i = -h - 4; i <= h + 4; i++) { const q = 1 - (i / (h + 4.5)) ** 2, b = R(Math.sqrt(Math.max(0, q)) * (D + 3)); g.fillStyle = DK + '0.4)'; g.fillRect(R(xc + i), y0, 1, b); } // 물속 그늘
    for (let j = 0; j < w; j++) { const c = L.c[flip < 0 ? w - 1 - j : j], u = (j + 0.5) / h - 1, dz = R(D * Math.sqrt(Math.max(0, 1 - u * u))), x = R(xc - h + 0.5) + j; if (c) { g.fillStyle = `rgb(${R(c[0] * 0.55 + 14)},${R(c[1] * 0.62 + 34)},${R(c[2] * 0.62 + 42)})`; g.fillRect(x, y0, 1, dz + 1); } // 물에 잠긴 밑동: 원래 색이 물빛에 물든다
      if (Math.sin(j * 0.7 + t * 3) > -0.75) px(g, x, y0 + dz + 1, FO, 1); if (Math.sin(j * 0.5 - t * 2.3) > 0.35) px(g, x, y0 + dz, '#ffffff', 0.9); }
    px(g, xc - h - 1, y0, FO, 1); px(g, xc + h + 1, y0, FO, 1); px(g, xc - h - 2, y0 - 1, FO, 0.8); px(g, xc + h + 2, y0 - 1, FO, 0.8);
    const u = (t * 0.7 + L.x0 * 0.13) % 1; arc(g, xc, y0 + 1, h + 4 + u * 7, (h + 4 + u * 7) * 0.34 + 2, 0.15, Math.PI - 0.15, LI, 1 - u, t); }
}
// 물 밑 몸통: 점들을 잇는 굵은 그림자 (끝으로 갈수록 가늘게)
export function sunk(g, pts, wd, al = 0.42, taper = true) { if (pts.length < 2) return; const O = [], I = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, q = wd * (taper ? 1 - 0.75 * (i / (n - 1)) ** 2 : 1) / 2; O.push([pts[i][0] - dy / l * q, pts[i][1] + dx / l * q * 0.75]); I.unshift([pts[i][0] + dy / l * q, pts[i][1] - dx / l * q * 0.75]); }
  poly(g, O.concat(I), DK + al + ')'); }
function poly(g, P, col) { let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } g.fillStyle = col; for (let y = Math.floor(y0); y <= y1; y++) { const X = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= y + 0.5) !== (b[1] <= y + 0.5)) X.push(a[0] + (y + 0.5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2) { const a = R(X[i]), b = R(X[i + 1]); if (b > a) g.fillRect(a, y, b - a, 1); } } }
export { poly };
// 물보라 왕관: 둥글게 선 물기둥들이 솟았다 넘어진다 · back 이면 뒤쪽 반만
export function crown(g, x, y, r, u, sd, back, C = ['#1f5670', '#3a8a9c', '#7cc4c8', '#d8f4ec']) { const o = Math.min(1, u * 3.2), up = Math.sin(Math.min(1, u * 1.25) * Math.PI) ** 0.8, n = Math.max(6, R(r / 5)); // 굵은 물혀들이 바깥으로 말리며 솟는다 (끝은 둥근 물방울)
  const lobe = (X, Y, h, le, wd, q) => { const O = [], I = []; for (let j = 0; j <= 6; j++) { const v = j / 6, W = wd * q * (1 - v * 0.55 + (v > 0.7 ? 0.25 : 0)) * (j === 6 ? 0.45 : 1), xx = X + le * v ** 1.7, yy = Y - h * Math.sin(v * 1.5) / 0.9975; O.push([xx - W, yy]); I.unshift([xx + W, yy]); } return O.concat(I); };
  for (let i = 0; i < n; i++) { const a = (back ? Math.PI : 0) + (i + 0.5) / n * Math.PI, d = r * (0.5 + 0.5 * o), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.5, h = r * (0.42 + hs(i, sd) * 0.55) * up, le = Math.cos(a) * h * 0.6, wd = 5 + hs(i, sd + 2) * 3; if (h < 4) continue;
    poly(g, lobe(X, Y + 1, h + 1, le, wd + 1.4, 1), C[0]); poly(g, lobe(X, Y, h, le, wd, 1), C[1]); poly(g, lobe(X - wd * 0.35, Y, h * 0.94, le, wd, 0.42), C[2]); const tx = X + le, ty = Y - h; px(g, tx - 2, ty - 1, C[3], 1, 3); px(g, X + le * 1.7, ty - 5 * u - 3, C[3], 1 - u, 2); px(g, X + le * 1.4 + 3, ty + 4, C[2], 1 - u, 2); }
  if (!back) { const q = r * (0.7 + 0.55 * u); arc(g, x, y, q, q * 0.5, 0, TAU, C[3], 1 - u, sd, 2); } }
// 소용돌이: 감아 도는 물결 세 줄과 어두운 눈
export function vortex(g, x, y, r, t, k) { poly(g, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, q = r * k * (0.92 + 0.08 * Math.sin(a * 5 + t * 6)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.5]; }), DK + '0.5)'); poly(g, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [x + Math.cos(a) * r * 0.42 * k, y + 1 + Math.sin(a) * r * 0.21 * k]; }), 'rgba(4,16,26,0.75)'); for (let s = 0; s < 3; s++) for (let i = 0; i < 26; i++) { const v = i / 26, a = s * TAU / 3 + v * 3.6 - t * 7, q = r * k * (1 - v * 0.75); px(g, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.5, i < 6 ? FO : LI, 0.9 - v * 0.4, i < 14 ? 2 : 1); } }

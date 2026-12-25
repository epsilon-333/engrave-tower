// 늪: 네모난 칸이 아니라 물가가 들쭉날쭉한 진창으로 그린다 (15층 늪 마녀 · w.bog)
// 칸 네 개의 짙기를 이어 한 칸씩 (모서리 짙기 넷 × 자리 무늬 예순넷 → 한 번 그려 두고 다시 쓴다) · 그 위로 독 거품이 부풀다 터진다
import { tileField, memo } from './fxkit.js';
const P = 128, INK = '#0c1406', DEEP = '#18240a', BASE = '#22320e', MUD = '#2a3c11', LINE = '#40581a', WEED = '#5e8226', LIT = '#96cc3c', SHINE = '#e4ffa8';
const hs = (a, b, k) => { const x = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
// 128칸마다 이어지는 잡음 다섯 판을 먼저 만들어 두고 읽는다 (늪이 번지는 동안 칸 그림을 수백 장 굽느라 끊기던 것)
let NZ = null; const F = (sx, sy, k) => tileField(P, sx, sy, (i, j) => hs(i, j, k));
export const bogNoise = () => { if (NZ) return NZ; const a = F(8, 8, 1), b = F(4, 4, 2), d = new Float64Array(P * P); for (let i = 0; i < d.length; i++) d[i] = (a[i] - 0.5) * 0.42 + (b[i] - 0.5) * 0.16 + 0.11; return (NZ = { d, n: F(32, 8, 3), l: F(16, 2, 4), m: F(8, 4, 6), e: F(4, 4, 7) }); };
const BUB = [['.l.', 'dwd'], ['.lw.', 'lsww', 'dwwd', '.kk.'], ['..lww..', '.lsswd.', 'lswwwdk', 'dwwwwdk', '.kdddk.', '..kkk..'], ['s.....s', '..l.l..', 'l.....l', '.dkkkd.', '..ddd..']]; // 반쯤 물 위로 부푼 거품 → 톡
const BC = { k: DEEP, d: LINE, w: WEED, l: LIT, s: SHINE }, bub = (i) => memo('bogbub' + i, 7, 6, (g) => BUB[i].forEach((r, j) => { for (let q = 0; q < r.length; q++) if (r[q] !== '.') { g.fillStyle = BC[r[q]]; g.fillRect(q, j, 1, 1); } }));
const CELL = new Map(), hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function cell(a, b, c, d, vx, vy) { // a b / c d = 모서리 짙기 0~3
  const key = (((((a * 4 + b) * 4 + c) * 4 + d) * 8 + vx) * 8) + vy; let im = CELL.get(key); if (im) return im;
  im = document.createElement('canvas'); im.width = im.height = 16; const g = im.getContext('2d'), I = g.createImageData(16, 16), D = I.data;
  const N = bogNoise(), at = (X, Y) => (Y & 127) * P + (X & 127), den = (x, y) => { const u = (x + 0.5) / 16, v = (y + 0.5) / 16; return ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v) / 3 + N.d[at(vx * 16 + x, vy * 16 + y)]; };
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = den(x, y); if (q < 0.5) continue; const X = vx * 16 + x, Y = vy * 16 + y, q0 = at(X, Y), n = N.n[q0], l = N.l[q0], m = N.m[q0], up = den(x, y - 1), dn = den(x, y + 1), sd = Math.min(den(x - 1, y), den(x + 1, y));
    let col = n > 0.56 ? MUD : BASE; if (l > 0.86 && (Y & 1)) col = LINE; if (m > 0.93) col = WEED; // 탁한 물 · 드문드문한 물결 · 개구리밥
    if (up < 0.5 || sd < 0.5 || dn < 0.5) col = INK; else if (den(x, y - 2) < 0.5 || den(x, y - 3) < 0.5) col = DEEP; else if (den(x, y + 2) < 0.5 || den(x - 2, y) < 0.5 || den(x + 2, y) < 0.5) col = N.e[q0] > 0.35 ? WEED : LINE; // 위쪽 물가는 그늘 · 아래 · 옆은 이끼 거품 띠
    const o = (y * 16 + x) * 4, [r, gg, bb] = hex(col); D[o] = r; D[o + 1] = gg; D[o + 2] = bb; D[o + 3] = 255; }
  g.putImageData(I, 0, 0); if (CELL.size > 4000) CELL.clear(); CELL.set(key, im); return im;
}
export function drawBogTiles(g, w, cx, cy, VW, VH) {
  const bog = w.bog; if (!bog?.size) return; const tw = w.tw;
  const den = (tx, ty) => { const o = bog.get(ty * tw + tx); if (!o || o.d > 0) return 0; const up = (o.max - o.t - (o.dl || 0)) / 0.4, dn = o.t / 0.9; return Math.max(0, Math.min(3, Math.ceil(Math.min(up, dn, 1) * 3))); };
  const x0 = Math.floor((cx - 8) / 16), x1 = Math.floor((cx + VW + 8) / 16), y0 = Math.floor((cy - 8) / 16), y1 = Math.floor((cy + VH + 8) / 16);
  g.fillStyle = INK; for (let ty = y0; ty <= y1 + 1; ty++) for (let tx = x0; tx <= x1 + 1; tx++) if (den(tx, ty) === 3 && !(den(tx - 1, ty) && den(tx + 1, ty) && den(tx, ty - 1) && den(tx, ty + 1) && den(tx - 1, ty - 1) && den(tx + 1, ty - 1) && den(tx - 1, ty + 1) && den(tx + 1, ty + 1))) g.fillRect(tx * 16, ty * 16, 16, 16); // 물가 모서리에 푸른 물이 네모나게 비치지 않게
  for (let ty = y0; ty <= y1; ty++) { let b = den(x0, ty), d = den(x0, ty + 1); for (let tx = x0; tx <= x1; tx++) { const a = b, c = d; b = den(tx + 1, ty); d = den(tx + 1, ty + 1); if (a + b + c + d) g.drawImage(cell(a, b, c, d, tx & 7, ty & 7), tx * 16 + 8, ty * 16 + 8); } }
  for (const [i, o] of bog) { if (o.d > 0 || o.t < 0.7 || o.max - o.t < 0.4) continue; const tx = i % tw, ty = (i / tw) | 0, h = hs(tx, ty, 5); if (h > 0.5) continue; const X = tx * 16, Y = ty * 16; if (X < cx - 16 || X > cx + VW || Y < cy - 16 || Y > cy + VH) continue; // 독 거품: 부풀다 톡 터진다
    const T = 1.3 + h * 2.4, v = w.t / T + h * 9, n = Math.floor(v), u = v - n, x = X + 3 + ((hs(tx, ty, n) * 10) | 0), y = Y + 5 + ((hs(ty, tx, n) * 8) | 0);
    const b = u < 0.2 ? 0 : u < 0.42 ? 1 : u < 0.76 ? 2 : u < 0.86 ? 3 : -1; if (b >= 0) g.drawImage(bub(b), x - (BUB[b][0].length >> 1), y - BUB[b].length + 1); }
}

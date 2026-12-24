// 늪: 네모난 칸이 아니라 물가가 들쭉날쭉한 진창으로 그린다 (15층 늪 마녀 · w.bog)
// 칸 네 개의 짙기를 이어 한 칸씩 (모서리 짙기 넷 × 자리 무늬 예순넷 → 한 번 그려 두고 다시 쓴다) · 그 위로 독 거품이 부풀다 터진다
const P = 128, INK = '#0c1406', DEEP = '#18240a', BASE = '#22320e', MUD = '#2a3c11', LINE = '#40581a', WEED = '#5e8226', LIT = '#96cc3c', SHINE = '#e4ffa8';
const hs = (a, b, k) => { const x = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
const pn = (x, y, sx, sy, k) => { const nx = P / sx, ny = P / sy, X = x / sx, Y = y / sy, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, H = (a, b) => hs(((a % nx) + nx) % nx, ((b % ny) + ny) % ny, k), u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; }; // 128칸마다 이어지는 잡음
const BUB = [['.l.', 'dwd'], ['.lw.', 'lsww', 'dwwd', '.kk.'], ['..lww..', '.lsswd.', 'lswwwdk', 'dwwwwdk', '.kdddk.', '..kkk..'], ['s.....s', '..l.l..', 'l.....l', '.dkkkd.', '..ddd..']]; // 반쯤 물 위로 부푼 거품 → 톡
const CELL = new Map(), hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function cell(a, b, c, d, vx, vy) { // a b / c d = 모서리 짙기 0~3
  const key = (((((a * 4 + b) * 4 + c) * 4 + d) * 8 + vx) * 8) + vy; let im = CELL.get(key); if (im) return im;
  im = document.createElement('canvas'); im.width = im.height = 16; const g = im.getContext('2d'), I = g.createImageData(16, 16), D = I.data;
  const den = (x, y) => { const u = (x + 0.5) / 16, v = (y + 0.5) / 16, X = vx * 16 + x, Y = vy * 16 + y; return ((a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v) / 3 + (pn(X, Y, 8, 8, 1) - 0.5) * 0.42 + (pn(X, Y, 4, 4, 2) - 0.5) * 0.16 + 0.11; };
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = den(x, y); if (q < 0.5) continue; const X = vx * 16 + x, Y = vy * 16 + y, n = pn(X, Y, 32, 8, 3), l = pn(X, Y, 16, 2, 4), m = pn(X, Y, 8, 4, 6), up = den(x, y - 1), dn = den(x, y + 1), sd = Math.min(den(x - 1, y), den(x + 1, y));
    let col = n > 0.56 ? MUD : BASE; if (l > 0.86 && (Y & 1)) col = LINE; if (m > 0.93) col = WEED; // 탁한 물 · 드문드문한 물결 · 개구리밥
    if (up < 0.5 || sd < 0.5 || dn < 0.5) col = INK; else if (den(x, y - 2) < 0.5 || den(x, y - 3) < 0.5) col = DEEP; else if (den(x, y + 2) < 0.5 || den(x - 2, y) < 0.5 || den(x + 2, y) < 0.5) col = pn(X, Y, 4, 4, 7) > 0.35 ? WEED : LINE; // 위쪽 물가는 그늘 · 아래 · 옆은 이끼 거품 띠
    const o = (y * 16 + x) * 4, [r, gg, bb] = hex(col); D[o] = r; D[o + 1] = gg; D[o + 2] = bb; D[o + 3] = 255; }
  g.putImageData(I, 0, 0); if (CELL.size > 4000) CELL.clear(); CELL.set(key, im); return im;
}
export function drawBogTiles(g, w, cx, cy, VW, VH) {
  const bog = w.bog; if (!bog?.size) return; const tw = w.tw;
  const den = (tx, ty) => { const o = bog.get(ty * tw + tx); if (!o || o.d > 0) return 0; const up = (o.max - o.t - (o.dl || 0)) / 0.4, dn = o.t / 0.9; return Math.max(0, Math.min(3, Math.ceil(Math.min(up, dn, 1) * 3))); };
  const x0 = Math.floor((cx - 8) / 16), x1 = Math.floor((cx + VW + 8) / 16), y0 = Math.floor((cy - 8) / 16), y1 = Math.floor((cy + VH + 8) / 16);
  for (let ty = y0; ty <= y1; ty++) { let b = den(x0, ty), d = den(x0, ty + 1); for (let tx = x0; tx <= x1; tx++) { const a = b, c = d; b = den(tx + 1, ty); d = den(tx + 1, ty + 1); if (a + b + c + d) g.drawImage(cell(a, b, c, d, tx & 7, ty & 7), tx * 16 + 8, ty * 16 + 8); } }
  const px = (x, y, c, s = 1, h = s) => { g.fillStyle = c; g.fillRect(x, y, s, h); };
  for (const [i, o] of bog) { if (o.d > 0 || o.t < 0.7 || o.max - o.t < 0.4) continue; const tx = i % tw, ty = (i / tw) | 0, h = hs(tx, ty, 5); if (h > 0.5) continue; const X = tx * 16, Y = ty * 16; if (X < cx - 16 || X > cx + VW || Y < cy - 16 || Y > cy + VH) continue; // 독 거품: 부풀다 톡 터진다
    const T = 1.3 + h * 2.4, v = w.t / T + h * 9, n = Math.floor(v), u = v - n, x = X + 3 + ((hs(tx, ty, n) * 10) | 0), y = Y + 5 + ((hs(ty, tx, n) * 8) | 0);
    const B = u < 0.2 ? BUB[0] : u < 0.42 ? BUB[1] : u < 0.76 ? BUB[2] : u < 0.86 ? BUB[3] : null; if (!B) continue; const C = { k: DEEP, d: LINE, w: WEED, l: LIT, s: SHINE }; B.forEach((r, j) => { for (let q = 0; q < r.length; q++) if (r[q] !== '.') px(x + q - (r.length >> 1), y + j - B.length + 1, C[r[q]]); }); }
}

// 부서진 달 (95층 달의 기사 싸움터 · 2026-12-24): 우주에 떠 있는 깨진 달의 분화구 안
//   바닥 = 높이를 셈해 왼쪽 위 빛으로 밝힌 분화구들 · 한가운데를 지나는 초승달 모양의 도끼 자국(달이 갈라져 밑으로 별이 비친다) · 둘레는 솟은 바위 턱
//   moonGround(world, W, H) 는 바닥 색(한 번) · carveMoon(g, world) 는 둘레와 부서진 밑동(지도를 그릴 때 한 번) · brokenMoon() 은 뒤에 떠 있는 달의 나머지 반쪽
import { TILE, T_WALL } from '../sim/mapgen.js';
import { pixels, polyR } from './fxkit.js';

const h2 = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s, k) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (h2(i, j, k) * (1 - u) + h2(i + 1, j, k) * u) * (1 - v) + (h2(i, j + 1, k) * (1 - u) + h2(i + 1, j + 1, k) * u) * v; };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// 달돌 일곱 단 (어두운 것부터) · 갈라진 속 · 달빛
export const MOONC = { st: ['#171a33', '#232746', '#30355a', '#3d436b', '#4d547f', '#66709a', '#8b95b8'], in: ['#05050f', '#0c0d22'], gl: ['#1e3f86', '#3f7fd4', '#8fd0ff', '#e6fbff'] };
const ST = MOONC.st.map(hex), GL = MOONC.gl.map(hex), SQ = 0.66;
// 분화구: [x, y, 반지름, 깊이] — 가운데에서 잰 자리
const CRS = [[-6, -8, 104, 0.8], [-196, -44, 44, 1], [178, 66, 52, 1], [-120, 96, 34, 1], [96, -106, 30, 0.9], [212, -48, 26, 0.9], [-226, 40, 24, 0.9], [36, 128, 26, 0.9], [-66, -118, 22, 0.8], [246, 14, 17, 0.8], [-40, 60, 13, 0.7], [64, 26, 15, 0.7], [-150, 18, 14, 0.7], [128, 128, 15, 0.7], [-252, -14, 13, 0.7], [140, -46, 12, 0.6], [-176, 128, 13, 0.7], [16, -60, 10, 0.6], [-88, 142, 11, 0.6], [-86, -30, 9, 0.5], [84, 74, 9, 0.5], [-24, 104, 8, 0.5], [196, 124, 11, 0.6], [52, -146, 12, 0.6], [-20, 150, 13, 0.6]];
for (let i = 0; i < 60; i++) CRS.push([(h2(i, 1, 7) - 0.5) * 560, (h2(i, 2, 7) - 0.5) * 360, 3 + h2(i, 3, 7) * 4.5, 0.45]);
const bowl = (d) => (d < 0.84 ? -1 + (d / 0.84) ** 2 * 0.9 : d < 1.0 ? -0.1 + (d - 0.84) / 0.16 * 0.62 : d < 1.45 ? 0.52 * (1 - (d - 1) / 0.45) ** 2 : 0);
// 도끼 자국: 달을 가른 초승달 — 가운데 곡선까지의 거리(부호 있음)와 그 자리의 반 너비
const SC = { x: -34, y: 46, r: 186, a0: -2.72, a1: 0.12, w: 9.5 };
export const scarAt = (x, y) => { const dx = x - SC.x, dy = (y - SC.y) / SQ, a = Math.atan2(dy, dx), v = (a - SC.a0) / (SC.a1 - SC.a0); if (v < -0.02 || v > 1.02) return null; const q = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, v)))) ** 0.62, d = Math.hypot(dx, dy) - SC.r + (vn(x, y, 17, 21) - 0.5) * 13 + (vn(x, y, 5, 22) - 0.5) * 4; return [d, SC.w * q, v]; };
// 자국에서 갈라져 나온 금 (꺾은선 · 끝으로 가늘어진다)
const VEIN = []; for (let i = 0; i < 9; i++) { const v = 0.08 + i * 0.105, a = SC.a0 + (SC.a1 - SC.a0) * v, sd = i % 2 ? 1 : -1, P = []; let x = SC.x + Math.cos(a) * SC.r, y = SC.y + Math.sin(a) * SC.r * SQ, b = a + (sd > 0 ? 0 : Math.PI) + (h2(i, 4, 9) - 0.5) * 0.9; const L = 5 + Math.floor(h2(i, 5, 9) * 7); for (let k = 0; k < L; k++) { P.push([x, y]); const s = 9 + h2(i, k, 10) * 11; x += Math.cos(b) * s; y += Math.sin(b) * s * SQ; b += (h2(i, k, 11) - 0.5) * 1.3; } VEIN.push(P); }

export function moonGround(world, W, H) {
  const c = world.climb?.center || { x: W / 2, y: H / 2 }, hf = new Float32Array(W * H), out = new Uint8ClampedArray(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) hf[y * W + x] = (vn(x, y, 46, 1) - 0.5) * 5 + (vn(x, y, 15, 2) - 0.5) * 2.4;
  for (const [ox, oy, r, dp] of CRS) { const X = c.x + ox, Y = c.y + oy, R = r * 1.5; for (let y = Math.max(0, Math.floor(Y - R * SQ)); y < Math.min(H, Y + R * SQ); y++) for (let x = Math.max(0, Math.floor(X - R)); x < Math.min(W, X + R); x++) { const n = r > 12 ? 1 + (vn(x, y, r * 0.42, 31) - 0.5) * 0.22 : 1, d = Math.hypot(x - X, (y - Y) / SQ) / (r * n); if (d < 1.45) hf[y * W + x] += bowl(d) * dp * (2.6 + Math.sqrt(r) * 1.25); } }
  // 볕: 왼쪽 위에서 — 기울기를 두 칸 너비로 재서 납작한 덩어리로 · 큰 덩이 밝기(바다 · 고원)를 더한다
  const at = (x, y) => hf[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))], ix = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const gx = at(x + 2, y) - at(x - 2, y), gy = at(x, y + 2) - at(x, y - 2), s = gx * 0.55 + gy * 0.8, al = vn(x, y, 82, 5) * 0.7 + vn(x, y, 27, 6) * 0.3; const t = 2.62 + (al > 0.56 ? 0.8 : al < 0.4 ? -0.6 : 0.1) + Math.max(-1.7, Math.min(2.7, s * 0.95)); ix[y * W + x] = Math.max(0, Math.min(6, Math.round(t))); }
  // 외톨이 점은 둘레 색으로 메운다 (지지직하지 않게)
  const n7 = new Uint8Array(7); for (let p = 0; p < 2; p++) { const src = ix.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; n7.fill(0); let top = src[i], n = 0; for (let b = -W; b <= W; b += W) for (let a = -1; a <= 1; a++) { const q = src[i + a + b]; if (++n7[q] > n) { n = n7[q]; top = q; } } if (n >= 5) ix[i] = top; } }
  for (let i = 0; i < W * H; i++) { const q = ST[ix[i]]; out[i * 3] = q[0]; out[i * 3 + 1] = q[1]; out[i * 3 + 2] = q[2]; }
  const put = (x, y, q) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; out[o] = q[0]; out[o + 1] = q[1]; out[o + 2] = q[2]; };
  // 가는 금: 어두운 골 한 칸 + 자국에 가까울수록 달빛이 샌다
  for (const [k, P] of VEIN.entries()) for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], L = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), u = i / P.length; for (let j = 0; j < L; j++) { const X = c.x + x0 + (x1 - x0) * j / L, Y = c.y + y0 + (y1 - y0) * j / L; put(X, Y - 1, ST[1]); put(X, Y, u < 0.35 ? GL[2] : u < 0.7 ? GL[1] : GL[0]); if (u < 0.5) put(X + 1, Y, GL[1]); put(X, Y + 1, ST[u < 0.6 ? 6 : 5]); if (h2(k, i * 40 + j, 12) > 0.97) put(X, Y - 2, ST[0]); } }
  return out;
}

export function carveMoon(g, world) {
  const { tw, th, tiles } = world, W = tw * TILE, H = th * TILE, c = world.climb?.center || { x: W / 2, y: H / 2 }, im = g.getImageData(0, 0, W, H), D = im.data, inn = new Uint8Array(W * H);
  const oc = (x, y) => (x < 0 || y < 0 || x >= tw || y >= th || tiles[y * tw + x] === T_WALL ? 0 : 1);
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += oc(tx + i, ty + j); const x0 = tx * TILE, y0 = ty * TILE; if (s === 0) continue; if (s === 9) { for (let y = y0; y < y0 + TILE; y++) inn.fill(1, y * W + x0, y * W + x0 + TILE); continue; }
    for (let ly = 0; ly < TILE; ly++) for (let lx = 0; lx < TILE; lx++) { const fx = (lx + 0.5) / TILE - 0.5, fy = (ly + 0.5) / TILE - 0.5, ax = tx + (fx < 0 ? -1 : 0), ay = ty + (fy < 0 ? -1 : 0), u = fx < 0 ? fx + 1 : fx, v = fy < 0 ? fy + 1 : fy, x = x0 + lx, y = y0 + ly, b = (oc(ax, ay) * (1 - u) + oc(ax + 1, ay) * u) * (1 - v) + (oc(ax, ay + 1) * (1 - u) + oc(ax + 1, ay + 1) * u) * v; if (b + (vn(x, y, 19, 41) - 0.5) * 0.3 + (vn(x, y, 5, 42) - 0.5) * 0.12 > 0.36) inn[y * W + x] = 1; } }
  // 가장자리까지의 거리 (두 번 훑는 근사)
  const df = new Float32Array(W * H); for (let i = 0; i < df.length; i++) df[i] = inn[i] ? 99 : 0;
  for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (df[i]) df[i] = Math.min(df[i], df[i - 1] + 1, df[i - W] + 1, df[i - W - 1] + 1.4, df[i - W + 1] + 1.4); }
  for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (df[i]) df[i] = Math.min(df[i], df[i + 1] + 1, df[i + W] + 1, df[i + W + 1] + 1.4, df[i + W - 1] + 1.4); }
  const put = (x, y, q) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; }, at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : inn[y * W + x]);
  for (let i = 0; i < inn.length; i++) if (!inn[i]) D[i * 4 + 3] = 0;
  // 둘레의 솟은 턱: 가장자리로 갈수록 솟는 바위 — 모난 돌덩이로 끊어 읽히게 (기울기로 볕)
  const lip = (x, y) => { const d = df[y * W + x]; if (d > 17) return 0; const b = vn(x, y, 11, 43), q = Math.max(0, 1 - Math.abs(d - 5) / (d < 5 ? 5 : 11)); return q * (5 + b * 5) + (Math.floor(vn(x, y, 6.5, 44) * 4) / 4) * 2.4 * q; };
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x, d = df[i]; if (!d || d > 16) continue; const s = (lip(x + 1, y) - lip(x - 1, y)) * 0.6 + (lip(x, y + 1) - lip(x, y - 1)) * 0.85; if (d < 1.5) { put(x, y, ST[0]); continue; } if (d > 12 && Math.abs(s) < 0.5) continue; const t = Math.max(0, Math.min(6, Math.round((d < 9 ? 3.2 : 3) + s * 1.5))); put(x, y, ST[t]); }
  // 도끼 자국: 속은 뚫려 별이 비친다 · 위쪽 턱은 그늘 · 아래쪽 턱은 볕과 달빛
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!at(x, y)) continue; const S = scarAt(x - c.x, y - c.y); if (!S || S[1] < 0.8) continue; const [d, w] = S, e = Math.abs(d); if (e > w + 4) continue; const dn = scarAt(x - c.x, y + 3 - c.y), up = scarAt(x - c.x, y - 3 - c.y), inD = dn && Math.abs(dn[0]) < dn[1], inU = up && Math.abs(up[0]) < up[1];
    if (e < w) { if (!inU) put(x, y, ST[1]); else if (e < w - 1.6 && w > 3) D[(y * W + x) * 4 + 3] = 0; else put(x, y, hex(MOONC.in[1])); if (!inD && inU) put(x, y, GL[vn(x, y, 8, 45) > 0.55 ? 2 : 1]); } else if (e < w + 2.2) put(x, y, inU ? (e < w + 1.1 ? ST[6] : ST[5]) : inD ? ST[1] : ST[5]); }
  // 북쪽 둘레 밖으로 솟은 바위 이 · 남쪽은 부서진 밑동 (층이 진 바위 + 달빛 줄기 · 끝은 뾰족하게 떨어져 나간다)
  for (let x = 2; x < W - 2; x++) for (let y = 2; y < H - 2; y++) {
    if (!inn[y * W + x]) continue;
    if (!inn[(y - 1) * W + x]) { const n = vn(x, 7, 13, 46) * 0.62 + vn(x, 9, 5, 53) * 0.38, hgt = Math.round((n > 0.56 ? (n - 0.56) * 74 : 0) + vn(x, 3, 3, 47) * 2); for (let d = 1; d <= hgt && y - d > 0; d++) { if (inn[(y - d) * W + x]) break; const lf = vn(x - 2, 7, 13, 46) * 0.62 + vn(x - 2, 9, 5, 53) * 0.38 < n; put(x, y - d, d === hgt ? ST[6] : ST[lf ? 4 : 2]); } }
    if (!inn[(y + 1) * W + x]) { let dl = 0, dr = 0; while (dl < 40 && at(x - dl, y - 3)) dl++; while (dr < 40 && at(x + dr, y - 3)) dr++; const tap = Math.min(1, Math.min(dl, dr) / 36) ** 0.6, dep = Math.max(3, Math.round(58 * (0.2 + 0.8 * tap) * (0.3 + 0.62 * vn(x, y >> 6, 21, 48) + 0.32 * vn(x, y >> 6, 6, 49)))); for (let d = 1; d <= dep; d++) { const Y = y + d; if (Y >= H || inn[Y * W + x]) break; const a = vn(x, Y * 0.7, 10, 50), b = vn(x + 3, (Y + 1) * 0.7, 10, 50), lay = Math.sin((Y - y + vn(x, 0, 24, 51) * 12) * 0.55); if (d === dep) { put(x, Y, ST[0]); continue; } if (Math.abs(vn(x * 1.7, Y * 0.42, 15, 52) - 0.5) < 0.03 && vn(x, Y, 22, 54) > 0.45) { put(x, Y, GL[d < dep * 0.5 ? 2 : 1]); continue; } let t = (d < 4 ? 5 : a > 0.56 ? 3 : 2) + (a - b > 0.08 ? 1 : a - b < -0.1 ? -1 : 0) - (lay > 0.8 ? 1 : 0) - (d > dep * 0.62 ? 1 : 0); put(x, Y, ST[Math.max(0, Math.min(6, t))]); } } }
  // 떨어져 나온 조각들이 둘레를 떠돈다
  for (let i = 0, n = 0; i < 160 && n < 26; i++) { const x = Math.floor(h2(i, 5, 61) * (W - 30)) + 15, y = Math.floor(h2(i, 6, 61) * (H - 40)) + 20, r = 3 + Math.floor(h2(i, 7, 61) ** 2 * 12); let ok = true; for (let a = -r - 8; a <= r + 8 && ok; a += 5) for (let b = -r - 9; b <= r + 9; b += 5) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (D[(Y * W + X) * 4 + 3]) { ok = false; break; } } if (!ok) continue; n++;
    const E = []; for (let k = 0; k < 7; k++) E.push(r * (0.68 + h2(i, k, 62) * 0.42)); const rad = (an) => { const q = ((an / 6.2832 + 1) % 1) * 7, k = Math.floor(q), f = q - k; return E[k % 7] * (1 - f) + E[(k + 1) % 7] * f; }; for (let b = -r - 1; b <= r + 1; b++) for (let a = -r - 1; a <= r + 1; a++) { const d = Math.hypot(a, b), m = rad(Math.atan2(b, a)); if (d > m) continue; const s = (-a * 0.5 - b * 0.8) / r + (vn(x + a, y + b, 3.4, 63) - 0.5) * 0.9; put(x + a, y + b, d > m - 1.05 ? ST[0] : ST[s > 0.62 ? 6 : s > 0.22 ? 5 : s > -0.25 ? 3 : 2]); } }
  g.putImageData(im, 0, 0);
}

// 뒤에 떠 있는 달의 나머지: 오른쪽 아래가 뜯겨 나간 큰 달 — 깨진 자리엔 층진 바위와 달빛, 곁에 조각들
const BR = 104, BW = 300, BH = 250;
export const brokenMoon = () => pixels('brmoon95', BW, BH, (() => {
  const C = [[-34, -30, 25], [18, -52, 17], [-62, 14, 19], [-14, 22, 30], [38, -8, 14], [-40, 58, 15], [-78, -26, 10], [2, -84, 9], [-6, -24, 9], [-58, -62, 11], [12, 60, 12], [52, -40, 8], [-24, 84, 8], [-92, 8, 7], [28, 22, 7]];
  const F = [[62, 66, 21], [96, 40, 15], [50, 104, 12], [104, 82, 11], [128, 58, 8], [84, 112, 7], [126, 96, 6], [142, 30, 5], [110, 10, 7], [30, 122, 5]];
  const hgt = (x, y) => { let z = (vn(x + 300, y + 300, 13, 71) - 0.5) * 2.6; for (const [a, b, r] of C) { const d = Math.hypot(x - a, y - b) / r; if (d < 1.45) z += bowl(d) * (1.8 + Math.sqrt(r) * 1.1); } return z; };
  return (px, py) => { const x = px - 120, y = py - 116, d = Math.hypot(x, y), cut = (x * 0.74 + y * 0.67) - 44 + (vn(x + 200, y + 200, 24, 72) - 0.5) * 46 + (vn(x + 200, y + 200, 7, 73) - 0.5) * 12;
    if (d < BR && cut < 0) { if (d > BR - 1.2) return [MOONC.st[x + y > 30 ? 0 : 1], 1]; if (cut > -2) return [MOONC.gl[vn(x + 9, y + 200, 6, 74) > 0.5 ? 3 : 2], 1]; if (cut > -15) { const lay = Math.sin(cut * 0.9 + vn(x + 200, y + 200, 11, 75) * 5); return [Math.abs(vn(x + 200, y + 200, 9, 76) - 0.5) < 0.05 ? MOONC.gl[1] : MOONC.st[lay > 0.3 ? 1 : lay > -0.5 ? 2 : 0], 1]; }
      const s = (hgt(x + 2, y) - hgt(x - 2, y)) * 0.55 + (hgt(x, y + 2) - hgt(x, y - 2)) * 0.8, l = (-x * 0.55 - y * 0.62) / BR, al = vn(x + 300, y + 300, 34, 77), t = 4.3 + l * 2.6 + (al > 0.56 ? 0.5 : al < 0.4 ? -0.7 : 0) + Math.max(-1.6, Math.min(1.8, s * 0.8)) + (vn(x + 300, y + 300, 5, 79) - 0.5) * 0.5; return [['#1c2040', '#2c3258', '#444c78', '#6a749c', '#98a2c0', '#c6cedc', '#f2f4ec'][Math.max(0, Math.min(6, Math.round(t)))], 1]; }
    for (const [i, [a, b, r]] of F.entries()) { const X = x - a, Y = (y - b) * (1.1 + 0.25 * (i % 2)), q = Math.hypot(X, Y); if (q > r * 1.1) continue; const n = 5 + (i % 3), an = Math.atan2(Y, X), m = r * polyR(an, i + 3, n); if (q > m) continue; if (q > m - 1.2) return ['#1c2040', 1]; const u = (((an / 6.28318) % 1) + 1) % 1 * n, md = (Math.floor(u) + 0.5) / n * 6.28318, top = Math.hypot(X + r * 0.16, Y + r * 0.2) < m * 0.46; let s = top ? 3 : 1.9 + 2 * Math.cos(md + 2.3); s += (vn(X + 200, Y + 200 + i * 30, 4, 78) - 0.5) * 1.1; if (r > 10 && Math.abs(X * 0.7 + Y * 0.4 - r * 0.2 + (vn(Y + 90, i * 9 + 4, 4, 80) - 0.5) * 5) < 0.7) return [MOONC.gl[1], 1]; return [['#2c3258', '#444c78', '#6a749c', '#98a2c0', '#c6cedc'][Math.max(0, Math.min(4, Math.round(s)))], 1]; }
    return null; };
})());

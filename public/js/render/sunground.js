// 별의 끝의 천문반 (100층 일식의 왕 싸움터 · 2026-12-25): 우주에 떠 있는 둥근 돌판 — 금으로 새긴 일식 문양 · 별이 도는 길 · 해시계 눈금 · 이지러지는 해 열둘
//   북쪽 둘레에는 왕관처럼 돌 칼날이 솟아 있고, 그 너머에 거대한 해가 떠 있다: 1단계 이지러진 해 → 2단계 개기일식 → 3단계 붉은 테 → 왕이 쓰러지면 해가 돌아온다
//   sunGround(world, W, H) 는 바닥 색(한 번) · carveSun(g, world) 는 둘레와 밑동(지도를 그릴 때 한 번) · greatSun(r, w, g, …) 은 장면마다
import { TILE, T_WALL } from '../sim/mapgen.js';
import { pixels, slow, R, TAU, px } from './fxkit.js';

const h2 = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s, k) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (h2(i, j, k) * (1 - u) + h2(i + 1, j, k) * u) * (1 - v) + (h2(i, j + 1, k) * (1 - u) + h2(i + 1, j + 1, k) * u) * v; };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const SUNC = { st: ['#17151e', '#24212c', '#322e3b', '#403b4a', '#4e4859', '#5e576a', '#756d81', '#988fa2'], gd: ['#33230f', '#5f431f', '#8a672e', '#b58e44', '#e6c981'], ox: ['#08070d', '#100e18', '#1b1728'] };
const ST = SUNC.st.map(hex), GD = SUNC.gd.map(hex), OX = SUNC.ox.map(hex), SQ = 0.62;
// 돌판 고리: [안, 밖, 판 수, 어긋남]
const COURSE = [[88, 151, 14, 0.2], [155, 216, 20, 0.55], [234, 297, 26, 0.1]];
const PH = 12, MED = 265, MR = 15; // 이지러지는 해 열둘
let floorPx = null; // 마지막에 셈한 바닥 (둘레를 깎을 때 벽 칸 자리도 바닥으로 메운다)

export function sunGround(world, W, H) {
  const c = world.climb?.center || { x: W / 2, y: H / 2 }, out = new Uint8ClampedArray(W * H * 3);
  // 원판 열둘의 자리: 위에서부터 시계 쪽으로 — 이지러졌다 돌아온다
  const M = Array.from({ length: PH }, (_, i) => { const a = -Math.PI / 2 + (i + 0.5) / PH * TAU; return [Math.cos(a) * MED, Math.sin(a) * MED * SQ, i]; });
  // 별이 도는 길 위의 별: [거리, 각, 반지름, 색]
  const PL = [[119, 0.7, 5, '#3f7d8c'], [119, 3.6, 4, '#a4543a'], [186, 2.2, 7, '#8a5fae'], [186, 5.4, 5, '#b9b4c4'], [186, 4.0, 4, '#4f8a5e']].map(([d, a, r, q]) => [Math.cos(a) * d, Math.sin(a) * d * SQ, r, hex(q)]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5 - c.x, Y = y + 0.5 - c.y, o = (y * W + x) * 3; let q = ST[3];
    const d = Math.hypot(X, Y / SQ);
    if (d < 400 || (Math.abs(X) < 80 && Math.abs(Y) < 320)) {
      const a = Math.atan2(Y / SQ, X), jt = (vn(x, y, 5, 3) - 0.5) * 1.5, D = d + jt * 0.7;
      const up = Y < 0 ? 1 : -1; // 고리의 어느 쪽 턱이 북쪽(볕)을 보나
      const worn = vn(x, y, 12, 5) * 0.62 + vn(x, y, 4, 6) * 0.38, mott = vn(x, y, 58, 7) * 0.6 + vn(x, y, 19, 8) * 0.4;
      let t = 4 + (mott > 0.6 ? 0.8 : mott < 0.4 ? -0.8 : 0), gold = -1, ox = -1;
      const vein = Math.abs(vn(x, y, 31, 9) - 0.5 + (vn(x, y, 7, 10) - 0.5) * 0.13); // 대리석 결
      if (vein < 0.011) t += 1; else if (vein < 0.02) t += 0.4;
      // 고리 사이의 골: 북쪽을 보는 턱은 밝고 반대쪽은 어둡다
      const groove = (r, w = 0.9) => { const e = D - r; if (Math.abs(e) < w) t = 1; else if (e * up > 0 ? e * up < w + 1.1 : false) t = 2.4; else if (e * up < 0 && -e * up < w + 1.2) t = Math.max(t, 5.6); };
      const inlay = (r, w) => { const e = Math.abs(D - r); if (e < w) gold = worn > 0.74 ? 1 : (D - r) * up < -w * 0.3 ? 3 : 2; else if (e < w + 1) t = (D - r) * up > 0 ? 1.6 : 2.4; };
      for (const [r0, r1, n, of] of COURSE) if (D > r0 - 2 && D < r1 + 2) {
        const v = ((a / TAU + 1) % 1) * n + of, k = Math.floor(v) % n, e = Math.min(v - Math.floor(v), 1 - (v - Math.floor(v))) * TAU * d / n + jt * 0.5; t += (h2(k, r0, 21) - 0.5) * 1.7;
        if (e < 0.8) t = 1.2; else if (e < 1.9) t += Math.cos(a) * (v - Math.floor(v) < 0.5 ? 1 : -1) > 0 ? 0.9 : -0.5;
        if (h2(k, r0, 22) > 0.8) { const cr = Math.abs((v - Math.floor(v) - 0.5) * TAU * d / n * 0.7 + (d - (r0 + r1) / 2) * (h2(k, r0, 23) - 0.5) * 1.8 + (vn(x, y, 8, 24) - 0.5) * 17); if (cr < 0.8) t = 1; else if (cr < 1.8) t += 0.8; } // 금 간 판
      }
      for (const r of [86, 153, 232, 299]) groove(r);
      inlay(119, 0.9); inlay(186, 0.9); inlay(302, 1.8);
      // 해시계 눈금 아흔여섯
      if (D > 217 && D < 232) { t = 3 + (mott - 0.5); const n = 96, v = ((a / TAU + 1) % 1) * n, k = Math.round(v) % n, e = Math.abs(v - Math.round(v)) * TAU * d / n, big = k % 8 === 0; if (D > (big ? 218.5 : 224) && D < 230 && e < (big ? 1.5 : 0.75)) gold = worn > 0.72 ? 1 : big ? 3 : 2; }
      groove(217, 0.7);
      // 이지러지는 해 열둘: 검은 돌에 금으로
      if (d > MED - MR * 1.8 && d < MED + MR * 1.8) for (const [mx, my, i] of M) { const e = Math.hypot(X - mx, (Y - my) / 0.8); if (e > MR + 3) continue; if (e > MR + 1.6) { t = Y < my ? 1.4 : 5.4; gold = -1; continue; } if (e > MR - 0.6) { gold = worn > 0.76 ? 1 : 3; continue; } if (e > MR - 1.8) { ox = 0; gold = -1; continue; }
        const f = i < 6 ? (i + 0.5) / 6 : (11.5 - i) / 6, off = (1 - f) * (MR * 2) * (i < 6 ? 1 : -1), rr = MR - 3.4, cov = Math.hypot(X - mx - off, (Y - my) / 0.8) < rr + 0.6; gold = -1; if (e < rr && !cov) gold = worn > 0.8 ? 2 : e < rr * 0.6 ? 3 : 4; else if (f > 0.9 && e < rr + 1 && e > rr - 0.8) gold = 4; else ox = e < rr ? 1 : 0; }
      // 도는 별
      for (const [mx, my, r, col] of PL) { const e = Math.hypot(X - mx, (Y - my) / 0.85); if (e > r + 2) continue; if (e > r + 0.6) { gold = 1; continue; } gold = -2; q = e > r - 0.7 ? col.map((v) => v * 0.42) : (X - mx) * 0.4 + (Y - my) < -r * 0.25 ? col.map((v) => v * 1.05) : col.map((v) => v * 0.68); }
      // 한가운데: 검은 원판과 금 테 · 빛살 열여섯 (긴 것은 곧고 짧은 것은 물결친다)
      if (d < 86) { t = 3 + (mott - 0.5) * 1.6; const n = 16, w = 0.055 * Math.sin(d * 0.21), v = ((a / TAU + 1) % 1) * n + (0), k = Math.round(v), odd = k & 1, e0 = v - k - (odd ? w * 3.2 : 0), tip = odd ? 60 : 78, hw = 0.33 * (1 - (d - 27) / (tip - 27)) + 0.02, e = Math.abs(e0) * TAU * d / n, L = hw * TAU * d / n;
        if (d > 32 && d < tip && e < L) gold = worn > 0.78 ? 1 : (Math.sin(a) > 0 ? -1 : 1) * e0 * (Math.cos(a) > 0 ? 1 : -1) > 0 ? 3 : 2; else if (d > 31 && d < tip + 2 && e < L + 1.1) t = 1.2;
        if (d < 31) { if (d > 29.4) { t = 1; gold = -1; } else if (d > 24.6) gold = worn > 0.82 ? 2 : Y < -4 || d < 26 ? 4 : 3; else { gold = -1; const s = vn(x, y, 9, 12) + Math.sin(a * 3 + d * 0.3) * 0.12; ox = d > 23 ? 0 : s > 0.68 ? 2 : s > 0.45 ? 1 : 0; } } }
      if (gold === -1 && ox === -1) q = ST[Math.max(0, Math.min(7, Math.round(t)))]; else if (gold >= 0) q = GD[gold]; else if (ox >= 0) q = OX[ox];
      // 북쪽 너머의 해가 비스듬히 비춘다: 가까운 쪽은 따뜻하게 · 덩이진 경계로
      const lit = (-Y + 40) / 260 + (vn(x, y, 44, 13) - 0.5) * 0.42 + (vn(x, y, 11, 14) - 0.5) * 0.08, wv = lit > 0.72 ? 0.17 : lit > 0.45 ? 0.1 : lit > 0.18 ? 0.045 : lit < -0.35 ? -0.12 : 0;
      if (wv > 0) q = [q[0] + (255 - q[0]) * wv, q[1] + (176 - q[1]) * wv, q[2] + (96 - q[2]) * wv * 0.8]; else if (wv < 0) q = [q[0] * (1 + wv), q[1] * (1 + wv), q[2] * (1 + wv * 0.6)];
    }
    out[o] = q[0]; out[o + 1] = q[1]; out[o + 2] = q[2];
  }
  floorPx = out; return out;
}

// 둘레의 돌 칼날: [가운데에서 잰 각, 높이, 반너비] — 왕관처럼 가운데로 갈수록 높다 (문 앞은 비운다)
export const SPIKE = [[-2.86, 20, 5], [-2.62, 30, 6], [-2.38, 42, 7], [-2.13, 58, 8], [-1.88, 76, 9], [-1.26, 76, 9], [-1.01, 58, 8], [-0.76, 42, 7], [-0.52, 30, 6], [-0.28, 20, 5]];
export function carveSun(g, world) {
  const { tw, th, tiles } = world, W = tw * TILE, H = th * TILE, c = world.climb?.center || { x: W / 2, y: H / 2 }, im = g.getImageData(0, 0, W, H), D = im.data, inn = new Uint8Array(W * H);
  const oc = (x, y) => (x < 0 || y < 0 || x >= tw || y >= th || tiles[y * tw + x] === T_WALL ? 0 : 1);
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += oc(tx + i, ty + j); const x0 = tx * TILE, y0 = ty * TILE; if (s === 0) continue; if (s === 9) { for (let y = y0; y < y0 + TILE; y++) inn.fill(1, y * W + x0, y * W + x0 + TILE); continue; }
    for (let ly = 0; ly < TILE; ly++) for (let lx = 0; lx < TILE; lx++) { const x = x0 + lx, y = y0 + ly, d = Math.hypot(x + 0.5 - c.x, (y + 0.5 - c.y) / SQ), yard = Math.abs(x + 0.5 - c.x) < 3.5 * TILE + 3 && y < c.y - 100 && y > 6 * TILE - 4, way = Math.abs(x + 0.5 - c.x) < 2.5 * TILE + 3 && y > c.y && y < 35 * TILE + 4; if (d < 322 || yard || way) inn[y * W + x] = 1; } }
  // 걸을 수 있는 칸은 언제나 그린다 (둥근 가장자리 밖으로 삐져나온 칸까지)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!inn[y * W + x] && Math.hypot(x + 0.5 - c.x, (y + 0.5 - c.y) / SQ) < 326) inn[y * W + x] = 1;
  const df = new Float32Array(W * H); for (let i = 0; i < df.length; i++) df[i] = inn[i] ? 99 : 0;
  for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (df[i]) df[i] = Math.min(df[i], df[i - 1] + 1, df[i - W] + 1, df[i - W - 1] + 1.4, df[i - W + 1] + 1.4); }
  for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (df[i]) df[i] = Math.min(df[i], df[i + 1] + 1, df[i + W] + 1, df[i + W + 1] + 1.4, df[i + W - 1] + 1.4); }
  const put = (x, y, q) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; }, at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : inn[y * W + x]);
  const F = floorPx && floorPx.length === W * H * 3 ? floorPx : null; for (let i = 0; i < inn.length; i++) if (!inn[i]) D[i * 4 + 3] = 0; else if (F) { D[i * 4] = F[i * 3]; D[i * 4 + 1] = F[i * 3 + 1]; D[i * 4 + 2] = F[i * 3 + 2]; D[i * 4 + 3] = 255; }
  // 턱: 바깥 테 → 금띠 → 돌 → 안쪽 그늘
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const d = df[y * W + x]; if (!d || d > 12) continue; const nor = at(x, y - 14) ? 0 : 1, wn = vn(x, y, 6, 41); if (d < 1.2) put(x, y, ST[0]); else if (d < 2.6) put(x, y, nor ? GD[4] : ST[6]); else if (d < 5) put(x, y, nor ? ST[7] : ST[5]); else if (d < 7) put(x, y, wn > 0.8 ? GD[1] : nor ? GD[3] : GD[2]); else if (d < 10) put(x, y, wn > 0.72 ? ST[4] : ST[5]); else put(x, y, ST[1]); }
  // 남쪽 낯: 새긴 띠 두 단 · 그 밑은 부서진 바위 (끝으로 갈수록 떨어져 나간다 · 속에서 불빛이 샌다)
  for (let x = 2; x < W - 2; x++) for (let y = H - 3; y > 2; y--) {
    if (!inn[y * W + x] || inn[(y + 1) * W + x]) continue;
    let dl = 0, dr = 0; while (dl < 60 && at(x - dl, y - 3)) dl++; while (dr < 60 && at(x + dr, y - 3)) dr++; const tap = Math.min(1, Math.min(dl, dr) / 56) ** 0.55, wide = Math.max(0, 1 - Math.abs(x - c.x) / 330), dep = Math.round(16 + 52 * (0.25 + 0.75 * wide) * tap * (0.42 + 0.5 * vn(x, 4, 23, 48) + 0.3 * vn(x, 9, 6, 49)));
    for (let d = 1; d <= dep; d++) { const Y = y + d; if (Y >= H || inn[Y * W + x]) break; const u = Math.abs((x - c.x + 4000) % 16 - 8);
      if (d === dep) { put(x, Y, ST[0]); continue; }
      if (d < 3) put(x, Y, ST[5]); else if (d < 4) put(x, Y, ST[1]); else if (d < 6) put(x, Y, GD[2]); else if (d < 7) put(x, Y, ST[0]); else if (d < 14) put(x, Y, u < 1 ? ST[0] : u < 2.4 ? ST[4] : u > 5.6 && d > 8 && d < 12 ? GD[u > 6.8 ? 2 : 1] : ST[2]); else if (d < 15) put(x, Y, ST[0]); else if (d < 16.5) put(x, Y, GD[1]); else {
        const a = vn(x, Y * 0.8, 10, 50), b = vn(x + 3, (Y + 1) * 0.8, 10, 50), v = Math.abs(vn(x * 1.6, Y * 0.5, 13, 52) - 0.5); if (v < 0.026 && vn(x, Y, 20, 54) > 0.5) { put(x, Y, d < dep * 0.55 ? [224, 92, 24] : [140, 36, 20]); continue; } const t = (a > 0.56 ? 3 : 2) + (a - b > 0.08 ? 1 : a - b < -0.1 ? -1 : 0) - (d > dep * 0.62 ? 1 : 0) - (d < 20 ? 1 : 0); put(x, Y, ST[Math.max(0, Math.min(6, t))]); } } }
  // 북쪽 둘레의 돌 칼날: 왼쪽 낯은 어둡고 오른쪽 낯은 더 어둡다 · 해를 등져 가장자리만 금빛으로 탄다
  for (const [a, h, w] of SPIKE) { const bx = Math.round(c.x + Math.cos(a) * 316), by = Math.round(c.y + Math.sin(a) * 316 * SQ), ln = Math.cos(a) * h * 0.22; for (let d = 0; d <= h; d++) { const u = d / h, hw = Math.max(0, w * (u < 0.14 ? 1.25 : 1.05 - u * 0.95) * (u > 0.82 ? (1 - u) / 0.18 * 0.9 + 0.1 : 1)), X = bx + ln * u * u; for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) { if (Math.abs(i) > hw + 0.3) continue; const ed = hw - Math.abs(i), y = by - d; put(Math.round(X + i), y, ed < 1 ? (d < 3 ? ST[0] : i < 0 ? GD[u > 0.4 ? 4 : 3] : GD[u > 0.4 ? 3 : 2]) : u < 0.14 ? (d === 5 || d === 6 ? GD[2] : ST[3]) : Math.abs(i) < 0.6 ? ST[4] : i < 0 ? ST[2] : ST[1]); } } for (let i = -w - 3; i <= w + 3; i++) for (let j = 0; j < 4; j++) if (Math.abs(i) < w + 3 - j * 0.6) put(bx + i, by + j, j === 0 ? ST[5] : j === 3 ? ST[0] : ST[3]); }
  // 떨어져 나온 판 조각이 떠돈다 (위는 밝은 돌 · 옆은 두께)
  for (let i = 0, n = 0; i < 220 && n < 30; i++) { const x = Math.floor(h2(i, 5, 61) * (W - 40)) + 20, y = Math.floor(h2(i, 6, 61) * (H - 50)) + 24, r = 3 + Math.floor(h2(i, 7, 61) ** 2 * 11), hh = Math.round(r * 0.5) + 1; let ok = true; for (let a = -r - 9; a <= r + 9 && ok; a += 4) for (let b = -r - 9; b <= r + hh + 9; b += 4) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (D[(Y * W + X) * 4 + 3]) { ok = false; break; } } if (!ok) continue; n++;
    const E = Array.from({ length: 6 }, (_, k) => r * (0.72 + h2(i, k, 62) * 0.4)), rad = (an) => { const q = ((an / TAU + 1) % 1) * 6, k = Math.floor(q), f = q - k; return E[k % 6] * (1 - f) + E[(k + 1) % 6] * f; }, ins = (a, b) => Math.hypot(a, b / 0.62) < rad(Math.atan2(b / 0.62, a)); for (let b = -r; b <= r + hh; b++) for (let a = -r - 1; a <= r + 1; a++) { if (ins(a, b)) { const e = !ins(a - 1, b) || !ins(a, b - 1); put(x + a, y + b, e ? (h2(i, 1, 63) > 0.5 ? GD[3] : ST[6]) : ST[vn(x + a, y + b, 4, 64) > 0.55 ? 5 : 4]); continue; } let k = 0; for (let q = 1; q <= hh; q++) if (ins(a, b - q)) { k = q; break; } if (k) put(x + a, y + b, k === hh || !ins(a + 1, b - k) ? ST[0] : ST[a < 0 ? 2 : 1]); } }
  g.putImageData(im, 0, 0); warmSun();
}

// ── 뒤에 떠 있는 거대한 해 ─────
const SR = 82, CW = 400, MD = ['#040308', '#0a0812', '#13101c', '#1e192a'];
const C1 = ['#fff8e4', '#ffe0a0', '#f8ac54', '#c4602c', '#6e2a34', '#34163a'], C2 = ['#ffeedc', '#ffa860', '#ec4c22', '#a01c20', '#560e24', '#260a20'];
// 코로나: 해 둘레로 뻗는 빛줄기 (결이 바깥으로 흐르며 성겨진다) · red = 3단계
const coro = (red) => (x, y) => { const X = x - CW / 2 + 0.5, Y = y - CW / 2 + 0.5, d = Math.hypot(X, Y); if (d < SR - 2 || d > 198) return null; const c = X / d, s = Y / d, q = (k, z, m = 0) => vn(200 + c * k + m, 200 + s * k - m, 1, z), a = q(1.5, 71) * 0.55 + q(4.2, 72) * 0.45, f = q(17, 73, d * 0.006) * 0.6 + q(38, 74, d * 0.012) * 0.4, u = (d - SR) / (198 - SR), L = 0.2 + a * a * (red ? 1.75 : 1.5), b = (1 - u / L) * 0.86 + (f - 0.5) * (0.3 + u * 1.1) + (red ? 0.06 : 0); const P = red ? C2 : C1; if (u < 0.022) return [P[0], 1]; const i = b > 0.86 ? 1 : b > 0.62 ? 2 : b > 0.4 ? 3 : b > 0.22 ? 4 : b > 0.07 ? 5 : -1; return i < 0 ? null : [P[i], 1]; };
// 이지러진 해의 빛무리: 둥글고 넓게 번진다
const halo = (x, y) => { const X = x - CW / 2 + 0.5, Y = y - CW / 2 + 0.5, d = Math.hypot(X, Y); if (d > 199) return null; const c = X / (d || 1), s = Y / (d || 1), u = Math.max(0, d - SR) / (199 - SR), b = 1 - u ** 0.62 + (vn(200 + c * 9, 200 + s * 9, 1, 75) - 0.5) * 0.2 * (0.3 + u) + (vn(x, y, 26, 76) - 0.5) * 0.1; const i = b > 0.8 ? 0 : b > 0.6 ? 1 : b > 0.43 ? 2 : b > 0.27 ? 3 : b > 0.13 ? 4 : b > 0.03 ? 5 : -1; return i < 0 ? null : [['#ffe9b4', '#ffc974', '#ea9450', '#a45440', '#5c2c44', '#2c1a3a'][i], 1]; };
const disc = (x, y) => { const X = x - SR, Y = y - SR, d = Math.hypot(X, Y); if (d > SR - 0.5) return null; const u = d / SR, n = vn(x, y, 7, 77) * 0.5 + vn(x, y, 20, 78) * 0.5, sp = Math.hypot(X + 24, (Y - 30) * 1.3) < 5 || Math.hypot(X + 36, (Y - 26) * 1.3) < 3; return [sp ? '#d88a3c' : u > 0.965 ? '#ffb85c' : u > 0.88 + (n - 0.5) * 0.12 ? '#ffd888' : n > 0.62 ? '#fff0c4' : '#fffbe8', 1]; };
const moonD = (x, y) => { const X = x - SR, Y = y - SR, d = Math.hypot(X, Y); if (d > SR) return null; const n = vn(x, y, 34, 79) * 0.65 + vn(x, y, 11, 80) * 0.35, l = d / SR; return [MD[l > 0.975 ? 0 : n > 0.66 ? 3 : n > 0.52 ? 2 : n > 0.4 ? 1 : 0], 1]; };
const spurt = (f) => pixels('gsspurt' + f, 46, 34, (x, y) => { const X = x - 23, Y = 33 - y, p = f / 8 * TAU, w = 15 + 2 * Math.sin(p), h = 21 + 4 * Math.sin(p + 1), e = Math.abs(Math.hypot(X / w, Y / h) - 1) * 11, n = (vn(x + 40, y + f * 3, 4, 81) - 0.5) * 3, q = 2.7 - e + n; return q > 1.7 ? ['#ffe0a0', 1] : q > 0.8 ? ['#f8843c', 1] : q > 0 ? ['#b0381e', 1] : null; });
export const warmSun = () => { pixels('gshalo', CW, CW, halo); pixels('gscoro0', CW, CW, coro(0)); pixels('gsdisc', SR * 2, SR * 2, disc); pixels('gsmoon', SR * 2, SR * 2, moonD); };
// 하늘의 해가 얼마나 가려졌나 (0 온전한 해 → 1 개기일식) · 붉은 기운: 왕의 단계를 천천히 따라간다
export function sunState(r, w) {
  const e = w.climb?.boss, S = (r._gsun ||= { map: null, cov: 0.4, red: 0, t: w.t }); if (S.map !== w.map) Object.assign(S, { map: w.map, cov: w.climb?.cleared ? 0 : 0.4, red: 0, t: w.t }); const dt = Math.max(0, Math.min(0.1, w.t - S.t)); S.t = w.t;
  const C = w.climb, ph = e ? Math.min(2, e.bphase || 0) : 0, gone = C?.cleared || (e?.dead && !(C.topT > C.topMax - 2.3)), tc = gone ? 0 : ph ? 1 : 0.46 + 0.02 * Math.sin(w.t * 0.1), tr = gone || ph < 2 ? 0 : 1; S.cov += Math.max(-dt * (gone ? (S.cov > 0.9 ? 0.2 : 0.95) : 0.3), Math.min(dt * 0.36, tc - S.cov)); /* 왕이 쓰러지면: 검은 해가 하늘에 닿은 뒤에 걷힌다 */ S.red += Math.max(-dt * 0.8, Math.min(dt * 0.6, tr - S.red)); return S;
}
export function greatSun(r, w, g, cx, cy) {
  const c = w.climb?.center; if (!c) return; const S = sunState(r, w), mx = cx + r.VW / 2, my = cy + r.VH / 2, X = R(c.x + 8 + (mx - c.x - 8) * 0.5), Y = R(c.y - 226 + (my - c.y) * 0.42), H = CW / 2, tot = Math.max(0, Math.min(1, (S.cov - 0.93) / 0.07)), br = 1 + 0.03 * Math.sin(w.t * 0.9); S.X = X; S.Y = Y;
  if (tot < 1) { g.globalAlpha = 1 - tot; g.drawImage(pixels('gshalo', CW, CW, halo), X - H, Y - H); }
  if (tot > 0) { g.globalAlpha = tot; g.drawImage(pixels('gscoro0', CW, CW, coro(0)), X - H, Y - H); const RD = S.red > 0 ? slow('gscoro1', CW, CW, coro(1), 4) : (w.climb?.boss?.bphase === 1 && slow('gscoro1', CW, CW, coro(1), 1.5), null); if (RD) { g.globalAlpha = tot * S.red; g.drawImage(RD, X - H, Y - H); } g.globalAlpha = 1; for (const [i, a] of [0.7, 2.3, 3.5, 5.4].entries()) { const im = spurt(R(w.t * 5 + i * 3) % 8); g.save(); g.translate(R(X + Math.cos(a) * (SR - 5)), R(Y + Math.sin(a) * (SR - 5))); g.rotate(a + Math.PI / 2); g.globalAlpha = tot; g.drawImage(im, -23, -33); g.restore(); } }
  g.globalAlpha = 1; if (tot < 1) g.drawImage(pixels('gsdisc', SR * 2, SR * 2, disc), X - SR, Y - SR);
  const of = (1 - S.cov) * SR * 2.06, ox = R(-of * 0.83), oy = R(-of * 0.56); if (S.cov > 0.01) { g.save(); if (tot < 1) { g.beginPath(); g.arc(X, Y, SR + 0.5, 0, TAU); g.clip(); } g.drawImage(pixels('gsmoon', SR * 2, SR * 2, moonD), X - SR + ox, Y - SR + oy); g.restore(); }
  if (S.cov > 0.9 && S.cov < 0.997) { const k = 1 - Math.abs(S.cov - 0.955) / 0.055, bx = X + SR * 0.82, by = Y + SR * 0.57; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, L = (i % 2 ? 18 : 46) * k * br; for (let j = 0; j < L; j += 2) px(g, bx + Math.cos(a) * j, by + Math.sin(a) * j, j < L * 0.5 ? '#ffffff' : '#ffe0a0', 1 - j / L * 0.8, j < L * 0.3 ? 3 : 2); } } // 다이아몬드 고리
}

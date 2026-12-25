// 떠 있는 섬 (하늘 정원 51~60 · 별의 끝 91~100 · 2026-12-24): 섬 둘레와 밑동을 칸이 아니라 픽셀로 깎고, 하늘은 지도 밑에 깐다
//   예전엔 허공을 16칸 네모로 잘라 그려 섬이 계단처럼 보이고 구름은 네모 셋이었다
//   isleSteps(g, world) 는 지도를 그릴 때 한 번 (쉬어 가며) · drawVoid(R, w, g, cx, cy) 는 장면마다 (지도보다 먼저)
import { TILE, T_LIQUID } from '../sim/mapgen.js';
import { memo, pixels, dith, ditherShape, spr, bmp, TAU, lattice } from './fxkit.js';
import { drawSpace } from './zonefx.js';

const h2 = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// 이어지는 잡음 · P 를 주면 그 너비로 되풀이된다
const vn0 = lattice(h2), vn = (x, y, s, k, PX = 0, PY = 0) => { if (!PX && !PY) return vn0(x, y, s, k); const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), mx = PX ? Math.round(PX / s) : 0, my = PY ? Math.round(PY / s) : 0, q = (a, m) => (m ? ((a % m) + m) % m : a), i0 = q(i, mx), i1 = q(i + 1, mx), j0 = q(j, my), j1 = q(j + 1, my); return (h2(i0, j0, k) * (1 - u) + h2(i1, j0, k) * u) * (1 - v) + (h2(i0, j1, k) * (1 - u) + h2(i1, j1, k) * u) * v; };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// 섬의 재질: rim 둘레 · lip 남쪽 풀 끝 · hi 북쪽 빛 · soil 흙 두 단 · rock 바위 다섯 단(어두운 것부터) · hang 늘어진 풀 · depth 밑동 깊이
const ISLE = {
  day: { rim: '#3c6e34', lip: '#a4d878', hi: '#86c464', soil: ['#7c5a3a', '#5a4230'], rock: ['#2a2630', '#443c44', '#62565a', '#84766e', '#a89a88'], hang: ['#4a863c', '#6aaa52'], depth: 34 },
  storm: { rim: '#24403c', lip: '#7ea87c', hi: '#5c8468', soil: ['#5c4838', '#42342e'], rock: ['#12141f', '#23283a', '#383f56', '#535c78', '#7884a0'], hang: ['#33564a', '#4a7258'], depth: 40 },
  space: { rim: '#2c2448', lip: '#b4a4dc', hi: '#8c80b4', soil: ['#5c4c8c', '#443a70'], rock: ['#0c0820', '#1c1538', '#322856', '#4c4078', '#6c5ea0'], hang: null, vein: ['#1c5c84', '#58c8e8', '#d0fcff'], depth: 30 },
};
const kind = (w) => (w.zone?.gimmick === 'space' ? 'space' : w.climb?.f === 55 ? 'storm' : 'day');

export const isleSoil = (w) => ISLE[kind(w)].soil; // 떨어질 때 같이 부서지는 흙 색
export function* isleSteps(g, world) { // 쉬어 가며 깎는다 (고래가 바닥을 무너뜨릴 때 예고하는 동안 미리)
  yield; const { tw, th, tiles } = world, W = tw * TILE, H = th * TILE, S = ISLE[kind(world)], C = { rim: hex(S.rim), lip: hex(S.lip), hi: hex(S.hi), soil: S.soil.map(hex), rock: S.rock.map(hex), hang: S.hang?.map(hex), vein: S.vein?.map(hex) };
  const oc = (x, y) => (x < 0 || y < 0 || x >= tw || y >= th || tiles[y * tw + x] === T_LIQUID ? 0 : 1);
  const im = g.getImageData(0, 0, W, H), D = im.data, inn = new Uint8Array(W * H), mixed = [];
  // 섬의 안팎: 칸의 채움을 부드럽게 이어 붙이고 잡음으로 흔든다 (모서리가 둥글어진다)
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) { if (tx === 0 && ty % 4 === 0) yield;
    let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += oc(tx + i, ty + j);
    const x0 = tx * TILE, y0 = ty * TILE; if (s === 0 || s === 9) { if (s) for (let y = y0; y < y0 + TILE; y++) inn.fill(1, y * W + x0, y * W + x0 + TILE); continue; }
    mixed.push(x0, y0);
    for (let ly = 0; ly < TILE; ly++) for (let lx = 0; lx < TILE; lx++) { const fx = (lx + 0.5) / TILE - 0.5, fy = (ly + 0.5) / TILE - 0.5, ax = tx + (fx < 0 ? -1 : 0), ay = ty + (fy < 0 ? -1 : 0), u = fx < 0 ? fx + 1 : fx, v = fy < 0 ? fy + 1 : fy, x = x0 + lx, y = y0 + ly;
      const b = (oc(ax, ay) * (1 - u) + oc(ax + 1, ay) * u) * (1 - v) + (oc(ax, ay + 1) * (1 - u) + oc(ax + 1, ay + 1) * u) * v; if (b + (vn(x, y, 13, 1) - 0.5) * 0.34 + (vn(x, y, 4, 2) - 0.5) * 0.14 > 0.5) inn[y * W + x] = 1; }
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : inn[y * W + x]), put = (x, y, c) => { const o = (y * W + x) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; };
  for (let i = 0; i < inn.length; i++) if (!inn[i]) D[i * 4 + 3] = 0;
  yield;
  // 둘레: 북쪽 가장자리는 빛 · 옆은 어둡게 · 남쪽은 풀 끝이 밝다
  for (let m = 0; m < mixed.length; m += 2) for (let y = mixed[m + 1]; y < mixed[m + 1] + TILE; y++) for (let x = mixed[m]; x < mixed[m] + TILE; x++) { if (!at(x, y)) continue; const n = !at(x, y - 1), s = !at(x, y + 1), e = !at(x - 1, y) || !at(x + 1, y);
    if (s) put(x, y, C.lip); else if (n || e) put(x, y, C.rim); else if (!at(x, y - 2) || !at(x - 2, y)) put(x, y, C.hi); else if (!at(x, y + 2) && vn(x, 3, 3, 6) > 0.4) put(x, y, C.lip); else if (!at(x + 2, y)) { const o = (y * W + x) * 4; D[o] *= 0.82; D[o + 1] *= 0.82; D[o + 2] *= 0.86; } }
  // 밑동: 남쪽 끝에서 흙 · 바위가 내려온다 — 섬이 두꺼울수록 깊고 · 끝으로 갈수록 얕아진다
  yield;
  for (let x = 0; x < W; x++) for (let y = H - 2; y >= 0; y--) { if (y === 0 && x % 24 === 0) yield;
    if (!inn[y * W + x] || inn[(y + 1) * W + x]) continue;
    let run = 0; while (run < 60 && at(x, y - run)) run++; let dl = 0, dr = 0; const yy = Math.max(0, y - Math.min(5, run - 1)); while (dl < 22 && at(x - dl, yy)) dl++; while (dr < 22 && at(x + dr, yy)) dr++;
    const tap = Math.min(1, Math.min(dl, dr) / 20) ** 0.7, dep = Math.max(3, Math.round(S.depth * (0.3 + 0.7 * Math.min(1, run / 54)) * (0.22 + 0.78 * tap) * (0.45 + 0.6 * vn(x, y >> 5, 15, 3) + 0.34 * vn(x, y >> 5, 5, 4)))), hg = C.hang ? Math.round(vn(x, y >> 4, 2.4, 7) ** 2 * 8) : 0, so = 3 + Math.round(vn(x, 1, 6, 8) * 4);
    for (let d = 0; d < dep; d++) { const Y = y + 1 + d; if (Y >= H || inn[Y * W + x]) break;
      if (d < hg) { put(x, Y, C.hang[d < hg - 1 ? 0 : 1]); continue; }
      if (d === dep - 1) { put(x, Y, C.rock[0]); continue; }
      if (d < so) { put(x, Y, d < 2 ? C.soil[0] : C.soil[1]); continue; }
      const a = vn(x, Y * 0.72, 8, 5), b = vn(x + 3, (Y + 1) * 0.72, 8, 5), f = a - b, lay = Math.sin((Y + vn(x, 0, 18, 9) * 9) * 0.75) > 0.82; let t = (a > 0.5 ? 2 : 1) + (f > 0.09 ? 1 : f < -0.1 ? -1 : 0) + (d < dep * 0.35 ? 1 : 0) - (d > dep * 0.74 ? 1 : 0) - (lay ? 1 : 0);
      if (C.vein && Math.abs(vn(x, Y, 11, 12) - 0.5) < 0.022) { put(x, Y, C.vein[1]); continue; } put(x, Y, C.rock[Math.max(0, Math.min(4, t))]); }
    if (C.hang && h2(x, y >> 3, 31) > 0.965 && tap > 0.5) { const L = 5 + Math.floor(h2(x, y, 32) * 11); for (let d = 0; d < L; d++) { const X = x + Math.round(Math.sin(d * 0.5 + x) * 1.1), Y = y + dep + d; if (X >= 0 && X < W && Y < H && !at(X, Y)) put(X, Y, C.soil[d > L - 4 ? 0 : 1]); } } // 늘어진 뿌리
  }
  yield;
  // 섬 곁을 떠도는 작은 바위
  for (let i = 0, n = 0; i < 90 && n < 13; i++) { const x = Math.floor(h2(i, 5, 41) * (W - 40)) + 20, y = Math.floor(h2(i, 6, 41) * (H - 50)) + 20, r = 4 + Math.floor(h2(i, 7, 41) * 6); let ok = true; for (const [a, b] of [[-r - 7, -r - 8], [r + 7, -r - 8], [-r - 7, r + 9], [r + 7, r + 9], [0, -r - 34]]) if (at(x + a, y + b) || (D[(Math.max(0, Math.min(H - 1, y + b)) * W + Math.max(0, Math.min(W - 1, x + a))) * 4 + 3])) ok = false; if (!ok) continue; n++;
    for (let X = -r - 1; X <= r + 1; X++) { const e = 1 - (X / (r + 1)) ** 2; if (e <= 0) continue; const top = -Math.round(2.4 * e ** 0.5 + vn(x + X, y, 4, 13) * 1.6), bot = Math.round((r * 1.25) * e * (0.6 + 0.7 * vn(x + X, y, 3, 14))); for (let Y = top; Y <= bot; Y++) { const a = vn(x + X, y + Y, 4, 15); put(x + X, y + Y, Y === bot || X === -r || X === r ? C.rock[0] : Y === top ? C.lip : Y < top + 2 && C.hang ? C.hang[1] : C.rock[Math.max(1, Math.min(4, (a > 0.55 ? 3 : 2) + (X < -r * 0.2 ? 1 : 0) - (Y > bot * 0.5 ? 1 : 0)))]); } } }
  g.putImageData(im, 0, 0);
}

// 떨어지는 몸을 가릴 섬 (2026-12-25 · 사용자: 떨어질 때 땅 위로 떨어진다): 떨어지는 자리보다 앞(남쪽)에 있는 땅은 몸을 가린다 · 뒤(북쪽) 섬의 밑동은 몸 뒤에 있다
//   칸마다 아래로 내려가며 처음 만나는 땅의 윗가장자리를 찾고 그 아래를 모두 채운 그림 (한 번 떨어질 때 한 장)
export const FALL = { w: 168, h: 260, ox: 84, oy: 96 };
export function fallMask(map, w, x, y) {
  const c = document.createElement('canvas'); c.width = FALL.w; c.height = FALL.h; const g = c.getContext('2d', { willReadFrequently: true });
  const X0 = Math.round(x) - FALL.ox, Y0 = Math.round(y) - FALL.oy, foot = FALL.oy + 4, h = FALL.h - foot, D = map.getContext('2d', { willReadFrequently: true }).getImageData(X0, Y0 + foot, FALL.w, h).data, on = (i, j) => D[(j * FALL.w + i) * 4 + 3] > 0;
  g.fillStyle = '#000';
  for (let i = 0; i < FALL.w; i++) for (let j = 1; j < h; j++) {
    if (!on(i, j) || w.tileAt(X0 + i, Y0 + foot + j) === T_LIQUID) continue;
    let t = j; while (t > 1 && j - t < 7 && on(i, t - 1)) t--; // 둥글게 깎은 가장자리는 허공 칸으로 몇 점 나와 있다
    g.fillRect(i, foot + t, 1, h - t); break;
  }
  return c;
}

// ── 부양 물약 (2026-12-25 사용자) ─────
// 발밑: 몸을 받치는 조각구름 두 장 (번갈아 부푼다) · 머리 위: 깃털 다섯 = 남은 시간 (하나에 3초 · 다 된 깃털은 떨어져 날아간다)
const PUFF = [['....aaa.......', '..aaabaaaa....', '.aabbbbabbaaa.', 'aabbbbbbbbbbca', '.cbbccbbbccbc.', '...cc...cc....'], ['......aaa.....', '....aabaaaa...', '.aaabbbbabbaa.', 'acbbbbbbbbbbaa', '.cbccbbbccbbc.', '....cc..cc....']];
const PLUME = ['......a', '...aaca', '..aacab', '.aacab.', '.acab.b', '.cabb..', 'c.b....', 'c......'];
const FP = { a: '#ffffff', b: '#cfeaff', c: '#86b6e0', d: '#3c5a86' }, FL = { a: '#ffe6dc', b: '#ffae96', c: '#dc6450', d: '#7a2c28' };
export function floatFoot(g, w, x, y) { bmp(g, PUFF[Math.floor(w.t * 3) % 2], x, y, FP, 0.95); for (let i = 0; i < 3; i++) { const u = (w.t * 0.8 + i / 3) % 1; g.globalAlpha = 0.8 * (1 - u); g.fillStyle = '#e8f6ff'; g.fillRect(Math.round(x + (i - 1) * 5 + Math.sin(u * 6 + i) * 2), Math.round(y + 3 + u * 11), u < 0.5 ? 2 : 1, 1); } g.globalAlpha = 1; }
export function floatPips(g, w) {
  const p = w.player, F = p.buffs.float, on = p.floating || p.floatShow > 0; if (!on || !F) return;
  const n = 5, k = F.t / F.max * n, low = F.t < 3.1, y = p.y - 38 + (low ? Math.sin(w.t * 34) : 0);
  for (let i = 0; i < n; i++) { const f = k - i, x = p.x - (n - 1) * 4.5 + i * 9; if (f > 0) { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bmp(g, PLUME, x + a, y + b, { a: '#16263c', b: '#16263c', c: '#16263c', d: '#16263c' }, 0.85); bmp(g, PLUME, x, y, low && Math.floor(w.t * 8) % 2 ? FL : FP); } else if (f > -0.22) { const u = -f / 0.22; bmp(g, PLUME, x + Math.sin(u * 7) * 3 + u * 6, y + u * 12, FP, 1 - u); } }
}

// ── 하늘 ─────
const SKY = {
  day: { grad: ['#3a72c4', '#4683d0', '#5594dc', '#68a5e4', '#80b8ec', '#9ccbf4', '#b8dcf8'], cl: ['#ffffff', '#eef6ff', '#d6e7f8', '#b4cfec', '#96b8e0'] },
storm: { sea: ['#6a7aa6', '#4c5a86', '#364268', '#242e4c', '#161d33'], lit: ['#ffffff', '#d4e2ff', '#9cb4ec', '#6680c4', '#3c4e8c'], near: ['#50608a', '#3a4770', '#293454', '#1b233c', '#111728'], bolt: '#fff6c8' },
};
// 뭉게구름 한 덩이: 둥근 덩이 여럿을 겹쳐 왼쪽 위에서 빛을 받게 · 밑은 납작하고 성기다
const cumulus = (i, W, H, P) => pixels(`cum${i}_${W}_${P[0]}${P[4]}`, W, H, (() => {
  const n = 6 + (i % 4), L = []; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, b = Math.sin(Math.PI * u) ** 0.8, r = H * (0.17 + 0.22 * b * (0.7 + 0.6 * h2(i, k, 51))); L.push([W * (0.14 + 0.72 * u) + (h2(i, k, 52) - 0.5) * 6, H * 0.8 - r * (0.55 + 0.9 * b * h2(i, k, 53)), r]); }
  return (x, y) => { if (y > H * 0.82 + (vn(x, i * 9, 7, 54) - 0.5) * 4) return null; let best = -9, t = 0; for (const [cx, cy, r] of L) { const dx = (x - cx) / r, dy = (y - cy) / (r * 0.86), q = 1 - dx * dx - dy * dy; if (q <= 0) continue; const z = Math.sqrt(q) * r + cy * 0.6; if (z > best) { best = z; t = -dx * 0.42 - dy * 0.8 + Math.sqrt(q) * 0.25 + (vn(x, y, 5, 55) - 0.5) * 0.36; } } if (best < -8) return null; t -= Math.max(0, (y - H * 0.6) / (H * 0.3)) * 0.7; return [P[t > 0.62 ? 0 : t > 0.24 ? 1 : t > -0.14 ? 2 : t > -0.55 ? 3 : 4], 1]; };
})());
// 되풀이되는 먹구름 바다: 뭉게구름을 줄줄이 포개 밑동을 앞줄이 가린다 (한 판을 되풀이해 깐다 · 밝은 판은 번개가 칠 때만)
const SW = 480, SH = 288, ROWS = 9;
const sea = (k, P, far) => memo(`csea${k}_${P[0]}`, SW, SH, (g) => {
  g.fillStyle = P[4]; g.fillRect(0, 0, SW, SH);
  for (let r = -2; r < ROWS + 2; r++) { const q = ((r % ROWS) + ROWS) % ROWS, y = r * SH / ROWS; for (let c = 0; c < 6; c++) { const W = Math.round((far ? 104 : 150) * (0.8 + 0.6 * h2(q, c, k))), H = Math.round(W * (0.4 + 0.14 * h2(q, c, k + 1))), x = Math.round((c + h2(q, c, k + 2) * 0.9 + (q & 1) * 0.5) * SW / 6), im = cumulus(k * 60 + q * 6 + c, W, H, P); for (const d of [-SW, 0, SW]) if (x + d < SW && x + d + W > 0) g.drawImage(im, x + d, Math.round(y + (h2(q, c, k + 3) - 0.5) * 12)); } }
});
const flash = (i) => pixels(`skyFlash${i}`, 260, 160, (x, y) => { const d = Math.hypot((x - 130) / 124, (y - 80) / 74) + (vn(x, y, 26, 61 + i) - 0.5) * 0.8; return d < 0.95 && dith(x, y, (0.95 - d) * 2.6) ? ['#ffffff', 1] : null; });
const zig = (g, x, y, L, sd, c) => { let X = x, Y = y; for (let i = 0; i < L; i++) { X += Math.round((h2(i >> 2, sd, 71) - 0.5) * 3.4); g.fillStyle = c; g.fillRect(X, Y + i, i < L * 0.4 ? 2 : 1, 1); if (i % 17 === 9) { let a = X, d = h2(i, sd, 72) > 0.5 ? 1 : -1; for (let j = 0; j < 12; j++) { a += h2(j, sd + i, 73) > 0.4 ? d : 0; g.fillRect(a, Y + i + j, 1, 1); } } } };

export function drawVoid(r, w, g, cx, cy) {
  if (w.zone.gimmick === 'space') return drawSpace(r, w, g, cx, cy);
  const K = SKY[kind(w)], X = Math.floor(cx) - 1, Y = Math.floor(cy) - 1, VW = r.VW + 3, VH = r.VH + 3, t = w.t, wrap = (a, m) => ((a % m) + m) % m;
  if (K.grad) { const n = K.grad.length; g.drawImage(pixels(`skyG${VW}x${VH}`, VW, VH, (x, y) => [K.grad[Math.max(0, Math.min(n - 1, Math.floor(y / VH * n + (vn(x, y, 70, 81) - 0.5) * 1.5 + (dith(x, y, 0.5) ? 0.07 : -0.07))))], 1]), X, Y);
    for (const [n2, sc, sp, W0, sd] of [[11, 0.16, 2, 34, 3], [7, 0.36, 5, 66, 17], [4, 0.7, 11, 104, 29]]) for (let i = 0; i < n2; i++) { const W = W0 + Math.floor(h2(i, sd, 82) * W0 * 0.5), H = Math.round(W * (0.42 + 0.14 * h2(i, sd, 83))), sx = VW + W * 2, sy = VH + H * 2; g.drawImage(cumulus(i + sd, W, H, K.cl), X + Math.round(wrap(h2(i, sd, 84) * 4000 - cx * sc + t * sp, sx)) - W, Y + Math.round(wrap(h2(i, sd, 85) * 4000 - cy * sc, sy)) - H); } }
  if (K.sea) { const T = sea(7, K.sea, 1), qx = Math.round(wrap(cx * 0.22 - t * 7, SW)), qy = Math.round(wrap(cy * 0.22, SH)), lay = (im, g2, X0, Y0, W, H, ox, oy) => { for (let y = -oy; y < H; y += SH) for (let x = -ox; x < W; x += SW) g2.drawImage(im, X0 + x, Y0 + y); };
    lay(T, g, X, Y, VW, VH, qx, qy);
    // 구름 속 번개: 2~5초에 한 번 두 번 깜빡인다 — 같은 구름을 밝은 색으로 그린 판에서 그 자리만 오려 얹는다 · 가끔 줄기가 보인다
    const F = (r._skyFl ||= { at: t + 1.5 }); if (t < F.at - 9) F.at = t + 1;
    if (t >= F.at) { const e = t - F.at; if (!F.on) { F.on = true; F.i = ((F.i || 0) + 1) % 3; F.x = Math.round(Math.random() * VW - 130); F.y = Math.round(Math.random() * VH - 80); F.b = Math.random() < 0.45; F.im ||= Object.assign(document.createElement('canvas'), { width: 260, height: 160 }); const m = F.im.getContext('2d'); m.globalCompositeOperation = 'copy'; m.drawImage(flash(F.i), 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = m.createPattern(sea(7, K.lit, 1), 'repeat'); m.setTransform(1, 0, 0, 1, -wrap(qx + F.x, SW), -wrap(qy + F.y, SH)); m.fillRect(0, 0, SW * 2 + 260, SH * 2 + 160); m.setTransform(1, 0, 0, 1, 0, 0); }
      if (e < 0.07 || (e > 0.13 && e < 0.3)) { g.globalAlpha = e < 0.07 ? 0.7 : 1; g.drawImage(F.im, X + F.x, Y + F.y); g.globalAlpha = 1; if (F.b && e > 0.13) zig(g, X + F.x + 130, Y + F.y + 44, 62, F.i * 7 + (F.x & 15), K.bolt); }
      if (e > 0.34) { F.on = false; F.at = t + 2 + Math.random() * 3.4; } }
    for (let i = 0; i < 7; i++) { const W = 170 + Math.floor(h2(i, 3, 86) * 120), H = Math.round(W * 0.4), sx = VW + W * 2, sy = VH + H * 2; g.drawImage(cumulus(i + 300, W, H, K.near), X + Math.round(wrap(h2(i, 4, 86) * 4000 - cx * 0.55 + t * 22, sx)) - W, Y + Math.round(wrap(h2(i, 5, 86) * 4000 - cy * 0.55, sy)) - H); } }
}

// ── 폭풍의 둥지 (55층): 굵은 나뭇가지를 엮은 큰 둥지 · 마른풀과 솜깃 · 떨어진 깃과 뼈 (바닥에 그린다 · 밟고 다닌다)
const TW = ['#1a1210', '#3a2a20', '#5a4430', '#7e6244', '#a88a62'], ST = ['#4a3c2a', '#665238', '#84704a', '#a69064', '#c8b888'];
export function nestStatic(g, n) {
  const X = n.x * TILE + 8, Y = n.y * TILE + 8, RX = n.r * TILE, RY = RX * 0.72, line = (x0, y0, x1, y1, c, wd = 1) => { const L = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; g.fillStyle = c; for (let i = 0; i <= L; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / (L || 1)), Math.round(y0 + (y1 - y0) * i / (L || 1)), wd, wd); };
  ditherShape(g, (q) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, k = 1.1 + 0.05 * Math.sin(a * 5); return [X + Math.cos(a) * RX * k * q, Y + 5 + Math.sin(a) * RY * k * q]; }), '#0a0c14', 0.5, 1.1);
  for (let y = -RY; y <= RY; y++) for (let x = -RX; x <= RX; x++) { const d = Math.hypot(x / RX, y / RY) + (vn(x, y, 9, 91) - 0.5) * 0.12; if (d > 0.92) continue; const a = Math.atan2(y / RY, x / RX), v = vn(a * 34 + 200, d * 40, 3, 92) * 0.6 + vn(x, y, 14, 93) * 0.5 - (d > 0.62 ? (d - 0.62) * 1.7 : 0) - (y < -RY * 0.5 ? 0.12 : 0); g.fillStyle = v > 0.74 ? ST[3] : v > 0.5 ? ST[2] : v > 0.26 ? ST[1] : ST[0]; g.fillRect(Math.round(X + x), Math.round(Y + y), 1, 1); }
  for (let i = 0; i < 300; i++) { const a = h2(i, 1, 94) * TAU, d = Math.sqrt(h2(i, 2, 94)) * 0.78, x = X + Math.cos(a) * RX * d, y = Y + Math.sin(a) * RY * d, b = a + Math.PI / 2 + (h2(i, 3, 94) - 0.5) * 1.5, L = 4 + h2(i, 4, 94) * 7; line(x - Math.cos(b) * L / 2, y - Math.sin(b) * L * 0.36, x + Math.cos(b) * L / 2, y + Math.sin(b) * L * 0.36, ST[1 + Math.floor(h2(i, 5, 94) * 4)]); }
  const S = []; for (let i = 0; i < 330; i++) { const a = h2(i, 11, 95) * TAU, d = 0.8 + (h2(i, 12, 95) + h2(i, 13, 95)) * 0.15; S.push([a, d, i]); } S.sort((p, q) => Math.sin(p[0]) * p[1] - Math.sin(q[0]) * q[1]);
  for (const [a, d, i] of S) { const x = X + Math.cos(a) * RX * d, y = Y + Math.sin(a) * RY * d - (d < 0.98 ? 2 : 0), t = Math.atan2(Math.cos(a) * RY, -Math.sin(a) * RX) + (h2(i, 14, 95) - 0.5) * 1.25, L = 9 + h2(i, 15, 95) * 13, c = Math.cos(t) * L, s = Math.sin(t) * L, tn = 1 + Math.floor(h2(i, 16, 95) * 2.99) + (Math.sin(a) < -0.2 && d < 0.95 ? -1 : 0), wd = h2(i, 17, 95) > 0.62 ? 3 : 2; line(x - c, y - s + 1, x + c, y + s + 1, TW[0], wd + 1); line(x - c, y - s, x + c, y + s, TW[Math.max(1, tn)], wd); line(x - c * 0.9, y - s * 0.9, x + c * 0.8, y + s * 0.8, TW[Math.min(4, Math.max(1, tn) + 1)]); if (h2(i, 18, 95) > 0.8) line(x + c * 0.4, y + s * 0.4, x + c * 0.4 + (h2(i, 19, 95) - 0.5) * 12, y + s * 0.4 - 6, TW[Math.max(1, tn)]); }
  const bone = ['.ww....ww.', 'wwwwwwwwww', '.wwddddww.', '..........'], P = { w: '#dcd2b4', d: '#9c9074' }; for (const [x, y, f] of [[-34, 14, 1], [22, -20, -1], [38, 10, 1]]) bmp(g, bone, X + x, Y + y, P, 1, 1, f);
  for (const [x, y, k] of [[-14, -22, 0], [30, 24, 1]]) { for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) { const e = Math.hypot((i - 5.5) / 6, (j - 8) / 8.5), z = j < 3 + ((i * 7 + k * 3) % 4); if (e > 1 || z) continue; g.fillStyle = e > 0.82 ? '#2c3a54' : i < 5 ? '#dceaf4' : '#a4bcd4'; g.fillRect(X + x + i, Y + y + j, 1, 1); } } // 깨진 알껍데기
  for (const [x, y, i] of [[-46, -8, 2], [10, 26, 13], [44, -14, 6], [-20, 30, 9], [2, -30, 4]]) spr(g, 'sb_fth', i, X + x, Y + y, 22, 22, { a: 1 });
}

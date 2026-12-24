// 75층 해룡 이펙트 (sim/seadragon.js 의 'sd…' 사건 · k2Objs 의 sd 물건) · 2026-12-24 다시 그림
//   긴 몸은 render/serpent.js 가 지나온 길을 따라 그린다 — 물 밑이면 긴 그림자와 물을 가르는 붉은 지느러미만 · 뚫고 나오는 자리마다 거품이 인다
//   예고는 모두 물이 말한다: 끓어오르는 물(솟을 자리) · 커지는 그림자(떨어질 자리) · 여의주가 남긴 빛길 · 벌어지는 물살 · 먼저 지나가는 그림자
//   물은 청록과 흰 거품 (고래의 짙은 물 · 바다의 왕의 푸른 물과 다르게) · 용이 성나면 비가 온다
import { R, TAU, hs, px, blob, bmp, spr, memo, mid, disc, pixels, splash, SPLASH_N, ditherShape } from './fxkit.js';
import { sfx } from '../audio.js';
import { sunk } from './shoal.js';
import { sprite, frames } from './assets.js';
import { N, ink, relief, lay } from './water.js';
import { mold, bodyShade, bodyPart } from './serpent.js';
import { bend, lashAt } from '../sim/seadragon.js';

const GY = 0.62, FO = '#e4f8f0', LI = '#8cd0d0', MI = '#3a94a0', DK = '#1c5668', DP = '#0c2c3c', SH = '#04141e', GO = ['#8c5a24', '#e0a848', '#ffe08c', '#fff8dc'];
const W7 = ['#0a2230', '#134050', '#1f6272', '#3a94a0', '#86ccd0', '#d0f0e8', '#ffffff'];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const boss = (w, id) => w.enemies.find((e) => e.id === id && !e.dead);
const tipOf = (r, e) => r.bossTip?.(e) || { x: e.x + e.dir * 28, y: e.y - 26 };
// 물보라 한 장 (발 자리에 맞춰)
const spray = (g, x, y, q, f, sd, o) => { const im = splash(`sd${o ? o.fan + '_' + o.tall : ''}`, q, clamp(f, 0, SPLASH_N - 1), W7, sd % 3, o || undefined); g.drawImage(im, R(x - im.width / 2), R(y - im.height + 9)); };
// 퍼지는 물결: 끊기고 비뚤비뚤한 거품 결
const ripple = (g, x, y, q, al, sd, cut = 0.45) => { const n = Math.ceil(q * 5); for (let i = 0; i < n; i++) { const v = N(i * 1.2 + sd * 17, sd * 7 + 3); if (v < cut) continue; const a = i / n * TAU, d = q * (0.92 + 0.16 * N(i * 0.3 + sd * 5, 31)), s = Math.sin(a); px(g, x + Math.cos(a) * d, y + s * d * GY, v > 0.68 ? FO : LI, al, s > 0.25 && v > 0.6 ? 2 : 1); } };
const drops = (add, x, y, n, sp, up, z = 3) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.8); add('drop', { x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * GY, vz: up * (0.4 + Math.random() * 0.8), q: i % 5 === 0 ? 3 : i % 2 ? 2 : 1, max: 1.3 }); } };
// 머리 그림자 (눌린 실루엣 다섯 크기)
const sil = (i, q) => memo(`sdsil${i}_${q}`, 88, 60, (c) => { const L = frames('fd_hd', 'idle'), im = sprite(L[i], ''); if (!im) return; const s = 0.62 + q * 0.1; c.imageSmoothingEnabled = false; c.drawImage(im, 44 - 40 * s, 30 - 28 * s, 80 * s, 80 * s * 0.7); c.globalCompositeOperation = 'source-in'; c.fillStyle = SH; c.fillRect(0, 0, 88, 60); });
// 커지는 그림자 덩이 (가장자리가 물결친다)
const shadow = (g, x, y, q, al, t) => { const P = (k) => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, d = q * k * (0.93 + 0.1 * Math.sin(a * 5 + t * 5) + 0.05 * Math.sin(a * 9 - t * 7)); return [x + Math.cos(a) * d, y + Math.sin(a) * d * GY]; }); ditherShape(g, P, SH, al, 1.25); };
// 물방울 거품 (속이 비치는 둥근 방울 · pop 이면 터진 테)
const bubble = (q, pop) => pixels(`sdbub${q}${pop}`, q * 2 + 3, q * 2 + 3, (x, y) => { const X = x - q - 1, Y = y - q - 1, d = Math.hypot(X, Y); if (pop) return d > q - 0.4 && d < q + 1.1 && (x + y * 2) % 3 ? [FO, 1] : null; if (d > q + 0.35) return null; if (d > q - 0.75) return [Y > q * 0.3 ? MI : LI, 1]; return X < 0 && Y < 0 && d > q * 0.2 && d < q * 0.8 ? ['#ffffff', 1] : [MI, 0.55]; });
// 물마루 한 칸: 밑은 짙고 마루는 흰 거품 · face 면 남쪽 낯이 보인다
const crest = (g, X, Y, h, n, face, wd = 2) => { X = R(X); Y = R(Y); const H = R(h); if (H < 2) return; if (face) { g.fillStyle = DK; g.fillRect(X, Y - H, wd, H + 1); g.fillStyle = MI; g.fillRect(X, Y - H, wd, R(H * 0.62)); if (n > 0.5) { g.fillStyle = LI; g.fillRect(X, Y - H + 2, wd, R(H * 0.34)); } } else { g.fillStyle = MI; g.fillRect(X, Y - H, wd, R(H * 0.6)); } g.fillStyle = n > 0.42 ? '#ffffff' : FO; g.fillRect(X, Y - H - 1, wd, n > 0.6 ? 3 : 2); };
// 벌어지는 물살 한쪽: 마루선을 따라 높이가 있는 물 (바깥은 가파르게 서고 안쪽은 길게 눕는다 · render/water.js relief)
const iW = ink('#ffffff'), iF = ink(FO), iL = ink(LI), iM = ink(MI), iD = ink(DK), iS = ink(SH, 0.4), face = (x, k, n) => (k < 2 ? iF : k < n * 0.4 ? iL : k < n * 0.72 ? iM : iD);
function swell(g, o, sd, front, py) {
  const c = Math.cos(o.a), n = Math.sin(o.a), el = o.el || 0, K = o.K, U = Math.min(o.stop ?? o.len, el * o.spd); if (U < 12) return; const q0 = el * K.spd, q1 = (el - U / o.spd) * K.spd;
  const ax = o.x - n * q0 * sd, ay = o.y + c * q0 * sd, bx = o.x + c * U - n * q1 * sd, by = o.y + n * U + c * q1 * sd, T = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / T, ty = (by - ay) / T, nx = -ty * sd, ny = tx * sd, B = 13, A = 7; // nx,ny: 바깥쪽
  const X0 = Math.min(ax, bx) - 16, X1 = Math.max(ax, bx) + 16, Y0 = Math.max(Math.min(ay, by) - 16, front ? Math.floor(py) - 1 : -1e9), Y1 = Math.min(Math.max(ay, by) + 16, front ? 1e9 : Math.floor(py)); if (Y1 <= Y0) return;
  const span = (y) => { const d = y - ay; if (Math.abs(nx) < 0.04) return [[X0, X1]]; const p = ax + (-B - d * ny) / nx, q = ax + (A - d * ny) / nx; return [[Math.max(X0, Math.min(p, q)), Math.min(X1, Math.max(p, q))]]; };
  const S = relief(`sdw${sd}${front ? 'f' : 'b'}`, X0, Y0, X1 - X0, Y1 - Y0, 18, (x, y, O) => { const dx = x - ax, dy = y - ay, t = dx * tx + dy * ty; if (t < 0 || t > T) return 0; const e = (dx * nx + dy * ny) / (0.22 + 0.78 * Math.min(1, (t + 1) / 34, (T - t + 6) / 22)) + (N(t * 0.24 + el * 8, 7 + sd * 9) - 0.5) * 9 + (N(t * 0.9 - el * 20, 33 + sd * 5) - 0.5) * 3; if (e < -B || e > A) return 0;
    const q = q0 + (q1 - q0) * t / T; if (q > K.far + 8) return 0; const k = Math.min(1, q / 12) * Math.min(1, (K.far + 8 - q) / 30) * Math.min(1, (t + 2) / 30), m = N(t * 0.42 + el * 9, 40 + sd * 6), H = (3 + 12 * m) * k; if (H < 1) return 0; if (e > 4) return e < 4 + 3 * k ? iS : 0;
    const z = O.z = H * (e > 0 ? 1 - (e / 4.6) ** 2 : Math.exp(e / 4.6)), f = N(t * 1.5 - el * 60, e * 2.3 + 20 + sd * 7); if (e > 1.3) return f > 0.7 ? iL : e > 2.8 ? iD : iM; if (e > -1.4) return m < 0.3 ? iL : f > 0.3 ? iW : iF; if (e > -5) return f > 0.7 ? iF : f > 0.36 ? iL : iM; if (e > -9) return f > 0.74 ? iF : f > 0.32 ? iM : 0; return f > 0.72 ? iF : f > 0.62 ? iM : 0; }, face, span); if (S) lay(g, S, 0, 0);
}
const SHARD = [['..k.', '.kgk', 'kgwk', 'kggk', '.kk.'], ['kkk.', 'kwgk', '.kgk', '..k.'], ['.k..', 'kwk.', 'kggk', '.kk.']];

const FX = {
  spl: { s: true, d(r, g, w, f, k, u) { spray(g, f.x, f.y, f.q, Math.floor(u * SPLASH_N), f.seed, f.o); } },
  rip: { g: true, d(r, g, w, f, k, u) { const q = (f.r0 || 4) + (f.r - (f.r0 || 4)) * (1 - (1 - u) ** 2); ripple(g, f.x, f.y, q, Math.min(1, k * 1.8), f.seed, 0.4 + u * 0.22); if (f.r > 34) ripple(g, f.x, f.y, q * 0.72, Math.min(1, k * 1.5) * 0.8, f.seed + 5, 0.5 + u * 0.2); } },
  drop: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 420 * dt; if (f.z <= 0) { if (!f.dn) { f.dn = 1; f.t = Math.min(f.t, 0.22); f.vx = f.vy = 0; } f.z = 0; f.vz = 0; const q = 2 + (1 - f.t / 0.22) * 4; px(g, f.x - q, f.y, LI, 0.8, 1); px(g, f.x + q, f.y, LI, 0.8, 1); px(g, f.x, f.y + q * 0.5, FO, 0.8, 1); return; } px(g, f.x, f.y - f.z, f.q > 1 ? LI : FO, 1, f.q); if (f.q > 1) px(g, f.x, f.y - f.z, '#ffffff', 1, 1); } },
  foam: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 7; i++) { if (hs(i, f.seed) > k * 1.3) continue; const a = hs(i, f.seed + 1) * TAU, d = hs(i, f.seed + 2) * f.r * (1.5 - k * 0.6); px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * GY, i % 3 ? LI : FO, Math.min(1, k * 1.6), i % 3 ? 1 : 2); } } },
  // 덤벼든 자리: 물이 양옆으로 갈라져 밀린다
  lunge: { g: true, d(r, g, w, f, k, u) { const L = Math.hypot(f.x2 - f.x, f.y2 - f.y) + 34, a = Math.atan2(f.y2 - f.y, f.x2 - f.x || f.dir), c = Math.cos(a), s = Math.sin(a); for (const q of [-1, 1]) for (let d = -8; d < L; d += 1.5) { const n = N(d * 1.4 + f.seed, q * 9 + 20); if (n < 0.4 + u * 0.3) continue; const v = q * (7 + u * 16 * (1 - d / L * 0.5) + n * 3); px(g, f.x + c * d - s * v, f.y + (s * d + c * v) * 0.9, n > 0.62 ? FO : LI, Math.min(1, k * 2), n > 0.66 ? 2 : 1); } } },
  // 입안에 모이는 빛 · 빨려 올라가는 물
  glow: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const q = tipOf(r, e); for (let i = 0; i < 16; i++) { const v = (u * 2.2 + hs(i, 3)) % 1, a = hs(i, 1) * TAU + v * 2, d = (1 - v) * 34; px(g, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.8, GO[1 + (i & 1) + (v > 0.7 ? 1 : 0)], v, v > 0.6 ? 2 : 1); } const z = 2 + 5 * u; ditherShape(g, blob(q.x, q.y, z + 3, R(w.t * 14), 0.9, 10, 0.5), GO[1], 0.8, 1.2); ditherShape(g, blob(q.x, q.y, z, R(w.t * 14) + 1, 0.9, 10, 0.4), GO[3], 1, 1.4); } },
  suck: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const q = tipOf(r, e), bx = e.x + e.dir * 44; for (let i = 0; i < 26; i++) { const v = (u * 2.6 + hs(i, 4)) % 1, x0 = bx + (hs(i, 1) - 0.5) * 46, y0 = e.y + (hs(i, 2) - 0.5) * 22, z = v * v; px(g, x0 + (q.x - x0) * z, y0 + (q.y - y0) * z - Math.sin(v * Math.PI) * 6, i % 3 ? LI : FO, 0.4 + v * 0.6, i % 4 ? 1 : 2); } ripple(g, bx, e.y, 26 * (1 - u) + 6, 0.9, 4, 0.5); } },
  shard: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 340 * dt; if (f.z < 0) { f.z = 0; f.vz *= -0.35; f.vx *= 0.5; f.vy *= 0.5; } const v = (f.seed + R(u * 14)) % 6; bmp(g, SHARD[v % 3], f.x, f.y - f.z, { k: GO[0], g: f.seed & 1 ? '#a8f0e8' : GO[2], w: '#ffffff' }, Math.min(1, k * 3), 1, v > 2 ? -1 : 1); } },
  flash: { d(r, g, w, f, k) { const q = f.r * (0.4 + 0.6 * k), s = R(w.t * 30); ditherShape(g, blob(f.x, f.y, q * 1.25, s, 0.85, 14, 0.8), f.c?.[0] || GO[1], k, 1.1); ditherShape(g, blob(f.x, f.y, q * 0.8, s + 1, 0.85, 12, 0.6), f.c?.[1] || GO[3], k, 1.5); } },
  // 꼬리가 훑고 갈 결: 물 밑에서 거품 결이 도는 쪽으로 미끄러진다
  whipTele: { g: true, d(r, g, w, f, k, u) { for (let j = 0; j < 3; j++) { const d = f.len * (0.5 + j * 0.22), h = u * 1.7 - 0.12 * j; for (let i = 0; i < 46; i++) { const b = h - i * 0.011, v = b > 1 ? b - 1 : b; if (v < 0 || v > 1 || b > 1.45) continue; const n = N(i * 2 + j * 30, j * 11); if (n < 0.26 + i * 0.006) continue; const a = lashAt(f.fl, v), z = d + (n - 0.5) * 9; px(g, f.x + Math.cos(a) * z, f.y + 3 + Math.sin(a) * z * GY, i < 12 ? FO : LI, Math.min(1, u * 5) * (1 - i / 56), i < 8 && n > 0.55 ? 2 : 1); } } } },
  crush: { g: true, d(r, g, w, f, k, u) { for (let d = 0; d < f.len; d += 2) { const n = N(d * 1.1 + f.seed, 12), c = Math.cos(f.a), s = Math.sin(f.a) * GY; for (const q of [-1, 1]) { if (n < 0.36 + u * 0.4) continue; const v = q * (8 + d * 0.06 + u * 20 + n * 5); px(g, f.x + c * d - s * v, f.y + s * d + c * v * 0.7, n > 0.6 ? FO : LI, Math.min(1, k * 2), n > 0.62 ? 2 : 1); } } } },
  // 물에 난 구멍 (용이 빠져나간 자리)
  hole: { g: true, d(r, g, w, f, k, u) { const q = f.r * Math.min(1, u * 5) * Math.min(1, k * 2.2); shadow(g, f.x, f.y, q, 0.75, w.t); for (let s = 0; s < 3; s++) for (let i = 0; i < 20; i++) { const v = i / 20, a = s * TAU / 3 + v * 3.4 + w.t * 6, d = q * (0.35 + v * 0.95); if (N(i * 5 + s * 30, 40) < 0.35) continue; px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * GY, v > 0.5 ? FO : LI, k, v > 0.6 ? 2 : 1); } } },
};
// 꼬리 (u_seaTail): 솟아 젖혔다가 내려친다
function slamTail(g, o) { const F = frames('u_seaTail', Math.sin(o.a) > 0 ? 'down' : 'up'), fl = Math.cos(o.a) < 0, im = F.length && sprite(F[clamp(Math.floor(o.el / (o.el + o.t) * F.length), 0, F.length - 1)], '', false, fl); if (im) g.drawImage(im, R(o.x) - (fl ? im.width - 40 : 40), R(o.y) - 130); }
const both = (o, w) => [w.player.y - 0.6, w.player.y + 0.6];
const spawn = (r, k, f) => { const L = (r.kfx ||= {}).drg ||= []; if (L.length < 260) L.push({ seed: (Math.random() * 97) | 0, ...f, k, t: f.max }); };
const OBJS = {
  sdBody: { slices: both,
    g(r, g, w, o, dt) { const S = mold(r, w, o); bodyShade(g, S); if (!(dt > 0)) return; const P = o.P, h = P[0]; let n = 0;
      for (let i = 2; i < P.length && n < 4; i++) if ((P[i - 1][2] > -2) !== (P[i][2] > -2) && Math.random() < 0.34) { n++; const q = P[i]; spawn(r, 'foam', { x: q[0], y: q[1] + 2, r: 12, max: 0.6 }); if (Math.random() < 0.5) spawn(r, 'drop', { x: q[0], y: q[1], z: 2, vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 40, vz: 50 + Math.random() * 70, q: 1 + (Math.random() < 0.4), max: 1 }); } // 물을 뚫는 자리
      if (h[2] > 14) { const q = P[Math.floor(Math.random() * P.length * 0.8)]; if (q[2] > 10) spawn(r, 'drop', { x: q[0], y: q[1], z: q[2] - 6, vx: 0, vy: 0, vz: -10, q: 1 + (Math.random() < 0.3), max: 1.4 }); } // 젖은 몸에서 물이 떨어진다
      else if (h[2] < -4 && Math.random() < 0.3) spawn(r, 'foam', { x: h[0], y: h[1], r: 8, max: 0.5 }); },
    s(r, g, w, o, y) { const S = mold(r, w, o), py = w.player.y, F = y > py; bodyPart(g, S, o, F, py); const e = o.src; if (e?.hitFlash > 0 && w.t - (o.hf ?? -9) > 0.3) o.hf = w.t; if (w.t - (o.hf ?? -9) < 0.05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; bodyPart(g, S, o, F, py); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } } },
  sdShade: { g(r, g, w, o) { bodyShade(g, mold(r, w, o)); } },
  sdMaw: { g(r, g, w, o) { const im = sil(32 + (o.x >= o.src.x ? 0 : 8), clamp(Math.floor(o.u * 5), 0, 4)); g.globalAlpha = 0.3 + 0.45 * o.u; g.drawImage(im, R(o.x) - 44, R(o.y) - 30); g.globalAlpha = 1; if (o.u > 0.5) ripple(g, o.x, o.y, 24 - 8 * o.u, o.u, 7, 0.5); } },
  // 달려올 물골: 두 줄 거품이 앞으로 뻗어 나간다
  sdLane: { g(r, g, w, o) { const c = Math.cos(o.a), s = Math.sin(o.a), L = o.len * clamp(o.u * 1.5); if (L > 20) ditherShape(g, (k) => { const A = [], B = [], n = Math.ceil(L / 9); for (let i = 0; i <= n; i++) { const d = 14 + (L - 14) * i / n, z = k * (7 + 1.5 * Math.sin(d * 0.09 - w.t * 9) + 1.1 * Math.sin(d * 0.21 + 2)) * Math.min(1, (n - i) / 6 + 0.1, i / 2 + 0.4); A.push([o.x + c * d - s * z, o.y + s * d + c * z]); B.unshift([o.x + c * d + s * z, o.y + s * d - c * z]); } return A.concat(B); }, SH, 0.14 + 0.26 * o.u, 1.3); for (const q of [-1, 1]) for (let d = 14; d < L; d += 1.2) { const n = N(d * 1.2 - w.t * 150, 24 + q * 9); if (n < 0.4) continue; const v = q * (9 + Math.sin(d * 0.11 - w.t * 9) * 3); px(g, o.x + c * d - s * v, o.y + s * d + c * v, n > 0.62 ? FO : LI, clamp(o.u * 3), n > 0.7 ? 2 : 1); } } },
  // 양옆으로 벌어지는 물살: 멀어질수록 낮아진다
  sdWake: { slices: both, s(r, g, w, o, y) { const py = w.player.y; for (const sd of [-1, 1]) swell(g, o, sd, y > py, py); },
    g(r, g, w, o) { const c = Math.cos(o.a), n = Math.sin(o.a), el = o.el || 0, K = o.K, U = Math.min(o.stop ?? o.len, el * o.spd); for (let u = 0; u < U; u += 2.2) { const q = (el - u / o.spd) * K.spd; for (let j = 0; j < 3; j++) { const v = N(u * 1.5 + j * 40, j * 13 + 5), d = q * (v * 2 - 1) * 0.94; if (hs(R(u * 3) + j * 71, 5) > 0.42 * (1 - q / (K.far + 20))) continue; px(g, o.x + c * u - n * d, o.y + n * u + c * d, j ? LI : FO, 0.8, j === 1 ? 2 : 1); } } } },
  // 꼬리: 물 밑으로 돌아간 몸이 이어져 있다 · 내려칠 자리에 그림자가 짙어진다
  sdTail: { sy: 3, s(r, g, w, o) { slamTail(g, o); }, g(r, g, w, o) { const e = o.src, el = o.el || 0; if (e && !e.kGone) { const x0 = e.x - e.dir * 20, k = Math.min(1, el * 4, o.t * 4), dx = o.x - x0, dy = o.y - e.y, l = Math.hypot(dx, dy) || 1, sd = Math.sin(o.a) > 0 ? -1 : 1, P = []; for (let i = 0; i <= 16; i++) { const v = i / 16, n = Math.sin(v * Math.PI) * 30 * sd + Math.sin(v * 9 - w.t * 5) * 5; P.push([x0 + dx * v, e.y + 6 + dy * v + n * Math.min(1, Math.abs(dx) / l + 0.4)]); } sunk(g, P, 20, 0.45 * k, false); }
      const u = clamp(el / o.up); if (u >= 1) return; const c = Math.cos(o.a), s = Math.sin(o.a), wd = o.w * (0.16 + 0.42 * u), T = (d, v) => [o.x + c * d - s * v, o.y + (s * d + c * v) * GY]; ditherShape(g, (q) => { const A = [], B = []; for (let i = 0; i <= 9; i++) { const d = o.len * i / 9 * (0.3 + 0.7 * Math.min(1, u * 1.5)), z = wd * q * (i > 6 ? 1.25 : 0.75) * (1 + 0.14 * Math.sin(i * 2 + w.t * 6)) * (i === 9 ? 0.35 : 1); A.push(T(d, z)); B.unshift(T(d, -z)); } return A.concat(B); }, SH, 0.18 + 0.5 * u * u, 1.3); } },
  // 물이 끓어오른다: 이 자리에서 솟는다
  sdBoil: { g(r, g, w, o) { const u = o.u, q = o.r; shadow(g, o.x, o.y, q * (0.45 + 0.5 * u), 0.25 + 0.3 * u, w.t); for (let i = 0; i < 12 + 26 * u; i++) { const T = 0.34 + hs(i, 6) * 0.2, c = w.t / T + hs(i, 7), n = Math.floor(c), v = c - n, a = hs(i + n * 7, 8) * TAU, d = Math.sqrt(hs(i + n * 13, 9)) * q * (0.55 + 0.42 * u), x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d * GY, z = R(1 + v * (1.6 + 2.6 * u) * (0.6 + 0.6 * hs(i, 10))); mid(g, bubble(z, v > 0.84), x, y - v * 2); } ripple(g, o.x, o.y, q * (1.06 - 0.12 * u), 0.5 + 0.5 * u, 3 + (R(w.t * 9) & 3), 0.5 - 0.12 * u); } },
  sdFall: { g(r, g, w, o) { const u = clamp((o.el || 0) / o.dur); shadow(g, o.x, o.y, o.r * (0.28 + 0.72 * u), 0.22 + 0.5 * u, w.t); if (o.big) for (let i = 0; i < 26; i++) { const v = (w.t * 1.5 + hs(i, 2)) % 1, a = hs(i, 1) * TAU, d = o.r * (1.5 - v * 0.6); px(g, o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * GY, i % 3 ? LI : FO, v * u, i % 3 ? 1 : 2); } } }, // 물이 그림자 둘레에서 떤다
  sdPearl: { sy: 1, s(r, g, w, o) { shadow(g, o.x, o.y, 8, 0.4, w.t); spr(g, 'fd_orb', R(w.t * 9), o.x, o.y - o.z + 7, 22, 30); if (o.u < 1) for (let i = 1; i < 7; i++) { const c = bend(o.Q0 || [[o.x, o.y], [o.x, o.y], [o.x, o.y]], o.u); px(g, c[0] + (hs(i, R(w.t * 30)) - 0.5) * 9, c[1] - o.z + i * 2, GO[1 + (i % 3)], 1, i % 2 ? 2 : 1); } },
    g(r, g, w, o) { for (let i = 0; i < 26; i++) { const n = N(i * 6 + w.t * 20, 50), a = i / 26 * TAU, d = 11 + n * 9; px(g, o.x + Math.cos(a) * d, o.y + 1 + Math.sin(a) * d * GY, n > 0.55 ? GO[2] : GO[1], 0.9, n > 0.6 ? 2 : 1); } } },
  // 여의주가 지나간 빛길: 물에 비친 달빛처럼 일렁인다 · 용이 지나간 만큼 꺼진다
  sdPath: { g(r, g, w, o) { const a = clamp(o.eat / o.len), b = clamp(o.orb.u ?? 1), n = Math.ceil(o.len / 2.2); for (let i = Math.floor(a * n); i < b * n; i++) { const u = i / n, c = bend(o.Q, u), d = bend(o.Q, Math.min(1, u + 0.02)), an = Math.atan2(d[1] - c[1], d[0] - c[0]), near = 1 - Math.min(1, (u - a) * 3); for (let j = 0; j < 3; j++) { const z = N(i * 2.4 - w.t * 46, j * 17 + 6); if (z < 0.44 - near * 0.1) continue; const v = (j - 1) * 4.4 + (z - 0.5) * 6 + Math.sin(i * 0.3 - w.t * 7) * 1.4; px(g, c[0] - Math.sin(an) * v, c[1] + Math.cos(an) * v * 0.8, z > 0.72 ? '#ffffff' : z > 0.56 ? GO[2] : j === 1 ? GO[1] : '#a8f0e8', 1, z > 0.62 ? 2 : 1); } } } },
  // 물줄기: 입에서 굵게 뻗어 저만치 떨어지고 → 거기서부터 물을 가르며 뻗는다 (턱 밑은 비어 있다)
  sdJet: { slices: (o) => [o.y + (Math.sin(o.a) > -0.1 ? 1.5 : -1.5)],
    g(r, g, w, o) { if (!o.on) return; const T = (o.tr ||= []); if (T[T.length - 1]?.t !== w.t) T.push({ a: o.a, L: o.L, t: w.t }); while (T.length && w.t - T[0].t > 0.55) T.shift(); for (let j = 0; j < T.length; j += 2) { const q = T[j], k = 1 - (w.t - q.t) / 0.55; for (let d = 46; d < q.L; d += 6) { const n = N(d * 1.7 + j * 9, j * 5); if (n < 0.62 - k * 0.12) continue; px(g, o.x + Math.cos(q.a) * d, o.y + Math.sin(q.a) * d, n > 0.72 ? FO : LI, k, n > 0.7 ? 2 : 1); } } },
    s(r, g, w, o) { if (!o.on) return; const e = boss(w, o.id); if (!e) return; const q = tipOf(r, e), c = Math.cos(o.a), s = Math.sin(o.a), gx = o.x + c * 46, gy = o.y + s * 46, t = w.t; o.k = Math.min(1, (o.k || 0) + 0.12);
      for (const [col, wd] of [[DK, 7], [MI, 5.6], [LI, 4], ['#ffffff', 2.2]]) for (let i = 0; i <= 20; i++) { const v = i / 20, z = wd * (0.72 + 0.4 * v) * (0.88 + 0.24 * N(i * 7 - t * 260, col === DK ? 4 : 4)); mid(g, disc(z, col), q.x + (gx - q.x) * v, q.y + (gy - q.y) * v - Math.sin(v * Math.PI) * 5); }
      for (let i = 0; i < 9; i++) { const v = (t * 4.2 + i / 9) % 1; px(g, q.x + (gx - q.x) * v + (hs(i, 1) - 0.5) * 9, q.y + (gy - q.y) * v + (hs(i, 2) - 0.5) * 9, FO, 1, 2); }
      const L = o.L, up = s < 0, wall = (sd) => { for (let d = 44; d < L; d += 1.7) { const n = N(d * 1.25 - t * 190, 15 + sd * 8), env = Math.min(1, (L - d) / 26 + 0.25); crest(g, o.x + c * d - s * 5.5 * sd, o.y + s * d + c * 5.5 * sd, (5 + 10 * n) * env, n, c * sd > -0.2); } }; const bk = c > 0 ? -1 : 1; wall(bk);
      g.fillStyle = '#ffffff'; for (let d = 44; d < L; d += 2) { const n = N(d * 0.9 - t * 330, 33), z = 2 + R(n * 3); g.fillStyle = n > 0.3 ? '#ffffff' : FO; g.fillRect(R(o.x + c * d) - (z >> 1), R(o.y + s * d) - (z >> 1) - 1, z, z); } wall(-bk); spray(g, gx, gy + 4, 6, 2 + (R(t * 14) % 3), R(t * 7), null); spray(g, o.x + c * L, o.y + s * L + 4, 7, 1 + (R(t * 14) % 4), R(t * 5) + 1, null); if (up) return; } },
  // 도는 물: 거품 결이 몸이 도는 쪽으로 감긴다
  sdSwirl: { g(r, g, w, o) { const k = Math.min(1, (o.el || 0) * 2.5) * Math.min(1, (o.fade ?? 0.5) * 2), q = o.r; shadow(g, o.x, o.y, q * 0.3 * (0.6 + o.u), 0.3 * k + 0.2 * o.u * k, w.t); for (let i = 0; i < 40; i++) { const d = q * (0.16 + 0.78 * hs(i, 3)), a0 = hs(i, 4) * TAU + o.dr * w.t * (1.3 + 1.1 * (1 - d / q) + o.u), L = 0.3 + 0.35 * hs(i, 5), n = R(d * L / 1.6); for (let j = 0; j < n; j++) { const v = j / n; if (N(j * 4 + i * 11, i) < 0.3 + v * 0.3) continue; const a = a0 - o.dr * v * L, z = d + v * 4; px(g, o.x + Math.cos(a) * z, o.y + Math.sin(a) * z * GY, v < 0.35 ? FO : LI, k * (1 - v * 0.7), i % 4 === 0 && v < 0.5 ? 2 : 1); } } } },
};
// 비: 2단계부터 내린다 (용이 성나면 비를 부른다)
function rain(r, g, w, ground) {
  const e = w.enemies.find((z) => z.def?.ownKit === 'drg' && !z.dead); if (!e || !(e.bphase > 0)) return; const hv = e.bphase > 1, W = r.VW, H = r.VH, t = w.t;
  if (ground) { for (let i = 0; i < (hv ? 46 : 22); i++) { const T = 0.42, c = t / T + hs(i, 21), n = Math.floor(c), v = c - n, x = r.cx + hs(i + n * 17, 22) * W, y = r.cy + hs(i + n * 29, 23) * H, q = 1 + v * 5; g.globalAlpha = (1 - v) * 0.8; g.fillStyle = LI; g.fillRect(R(x - q), R(y), 1, 1); g.fillRect(R(x + q), R(y), 1, 1); g.fillRect(R(x - q * 0.5), R(y + q * 0.5), R(q), 1); g.fillRect(R(x - q * 0.5), R(y - q * 0.5), R(q), 1); } g.globalAlpha = 1; return; }
  g.fillStyle = '#bfe4e4'; for (let i = 0; i < (hv ? 90 : 42); i++) { const sp = 430 + hs(i, 24) * 160, y = (hs(i, 25) * (H + 40) + t * sp) % (H + 40) - 20, x = ((hs(i, 26) * (W + 60) - y * 0.16 + t * 14) % (W + 60) + W + 60) % (W + 60) - 30; g.globalAlpha = 0.24 + 0.3 * hs(i, 27); g.fillRect(R(r.cx + x), R(r.cy + y), 1, 5); g.fillRect(R(r.cx + x) - 1, R(r.cy + y) + 5, 1, 4); } g.globalAlpha = 1;
}
const burst = (add, x, y, q, big) => { // 물기둥: 가운데 굵게 · 둘레로 낮게
  add('hole', { x, y, r: q * 0.62, max: 0.7 }); add('spl', { x, y: y - 3, q: R(q * (big ? 0.34 : 0.3)), max: 0.85 }); const n = big ? 7 : 5; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, d = q * 0.72; add('spl', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * GY, q: 5 + (i & 1) + (big ? 2 : 0), max: 0.62 + (i % 3) * 0.08, o: { fan: 1.5, tall: 3.4 } }); }
  add('rip', { x, y, r: q * 1.55, r0: q * 0.5, max: 0.9 }); drops(add, x, y, big ? 34 : 22, 70 + q, 190); };
export const SEADRAGON_FX = {
  name: 'drg', pre: 'sd', evolve: 'sdEvolve', fx: FX, objs: OBJS, shots: {},
  over(r, g, w, ground) { rain(r, g, w, ground); },
  event(r, w, ev, add) {
    switch (ev.t) {
      case 'sdLunge': add('lunge', { ...ev, max: 0.42 }); sfx('dash', { vol: 0.7, rate: 0.8 }); return true;
      case 'sdBite': add('spl', { x: ev.x, y: ev.y + 5, q: 6, max: 0.5 }); add('rip', { x: ev.x, y: ev.y + 3, r: 26, max: 0.5 }); drops(add, ev.x, ev.y, 9, 70, 100, 8); sfx('hitHeavy', { vol: ev.won ? 1 : 0.6, rate: 1.25 }); return true;
      case 'sdWhipTele': add('whipTele', { ...ev, max: ev.dur }); sfx('gurgle', { vol: 0.6, rate: 1.2 }); return true;
      case 'sdWhip': sfx('heavySwing', { vol: 1, rate: 0.75 }); sfx('splash', { vol: 0.8, rate: 0.9 }); return true;
      case 'sdSpray': add('spl', { x: ev.x, y: ev.y + 3, q: ev.low ? 4 : 5, max: 0.45, o: { fan: 2.2, tall: 3 } }); drops(add, ev.x, ev.y, ev.low ? 1 : 3, 60, 80); return true;
      case 'sdRush': add('spl', { x: ev.x, y: ev.y + 4, q: 8, max: 0.6 }); add('rip', { x: ev.x, y: ev.y, r: 34, max: 0.6 }); drops(add, ev.x, ev.y, 12, 90, 120); sfx('dash', { vol: 0.9, rate: 0.6 }); sfx('splash', { vol: 0.9, rate: 0.8 }); return true;
      case 'sdSplash': { const q = ev.r || 14; add('spl', { x: ev.x, y: ev.y + 4, q: R(3 + q * 0.3), max: 0.6 }); add('rip', { x: ev.x, y: ev.y, r: q * 1.7, max: 0.6 }); drops(add, ev.x, ev.y, R(q * 0.6), 50 + q, 100); sfx('splash', { vol: Math.min(1, 0.4 + q * 0.02), rate: 1.2 - q * 0.01 }); return true; }
      case 'sdSink': add('hole', { x: ev.x, y: ev.y, r: 20, max: 0.9 }); add('spl', { x: ev.x, y: ev.y + 4, q: 8, max: 0.65 }); add('rip', { x: ev.x, y: ev.y, r: 36, max: 0.8 }); drops(add, ev.x, ev.y, 10, 60, 110); sfx('splash', { vol: 1, rate: 0.7 }); sfx('gulp', { vol: 0.6, rate: 0.7 }); return true;
      case 'sdBurst': burst(add, ev.x, ev.y, ev.r, ev.big); if (ev.big) r.flash = { color: '200,240,240', t: 0.12, max: 0.12 }; sfx('splash', { vol: 1.3, rate: ev.big ? 0.5 : 0.62 }); if (!ev.soft) sfx('hitHeavy', { vol: 1, rate: ev.big ? 0.5 : 0.7 }); return true;
      case 'sdTailHit': { const c = Math.cos(ev.a), s = Math.sin(ev.a) * GY; add('crush', { ...ev, max: 0.7 }); for (const d of [0.28, 0.55, 0.8, 1]) add('spl', { x: ev.x + c * ev.len * d, y: ev.y + s * ev.len * d + 4, q: R(5 + d * 5), max: 0.6 + d * 0.12, o: { fan: 2.3, tall: 3.2 } }); add('rip', { x: ev.x + c * ev.len * 0.9, y: ev.y + s * ev.len * 0.9, r: 46, max: 0.75 }); drops(add, ev.x + c * ev.len * 0.85, ev.y + s * ev.len * 0.85, 20, 110, 170); sfx('hitHeavy', { vol: 1.1, rate: 0.65 }); sfx('splash', { vol: 1.1, rate: 0.6 }); return true; }
      case 'sdGlow': add('glow', { ...ev, max: ev.dur }); sfx('windup', { vol: 0.6, rate: 1.3 }); return true;
      case 'sdToss': add('flash', { x: ev.x, y: ev.y, r: 15, max: 0.24 }); sfx('swing', { vol: 0.8, rate: 1.2 }); sfx('lore', { vol: 0.5, rate: 1.4 }); return true;
      case 'sdCatch': add('flash', { x: ev.x, y: ev.y, r: 16, max: 0.28 }); sfx('click', { vol: 0.7, rate: 0.7 }); sfx('splash', { vol: 0.6 }); return true;
      case 'sdShatter': add('flash', { x: ev.x, y: ev.y, r: 34, max: 0.42 }); add('flash', { x: ev.x, y: ev.y, r: 20, max: 0.6, c: ['#3cd0d0', '#ffffff'] }); add('rip', { x: ev.x, y: ev.y + 14, r: 60, max: 0.8 }); for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, v = 50 + Math.random() * 110; add('shard', { x: ev.x, y: ev.y + 14, z: 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * GY, vz: 60 + Math.random() * 130, max: 1.1 }); } sfx('crack', { vol: 1.2, rate: 1.4 }); sfx('levelup', { vol: 0.5, rate: 1.3 }); return true;
      case 'sdSuck': add('suck', { ...ev, max: ev.dur }); sfx('gurgle', { vol: 0.9, rate: 0.8 }); return true;
      case 'sdJetOn': sfx('steam', { vol: 1, rate: 0.7 }); sfx('splash', { vol: 1, rate: 0.7 }); return true;
      case 'sdJetOff': add('rip', { x: ev.x, y: ev.y, r: 30, max: 0.5 }); return true;
      case 'sdWhoosh': sfx('swing', { vol: 0.9, rate: 0.5 }); return true;
      case 'sdEvolve': for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = 40 + (i % 2) * 14; add('spl', { x: ev.x + Math.cos(a) * d, y: ev.y + Math.sin(a) * d * GY, q: 7 + (i % 3), max: 0.75 + (i % 3) * 0.1 }); } add('rip', { x: ev.x, y: ev.y, r: 150, r0: 20, max: 1.2 }); add('rip', { x: ev.x, y: ev.y, r: 96, r0: 12, max: 1 }); drops(add, ev.x, ev.y, 36, 150, 210); sfx('foghorn', { vol: 1.2, rate: 0.75 }); return true;
    }
    return false;
  },
};

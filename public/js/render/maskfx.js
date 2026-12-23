// 5층 가면 족장의 새 기술 이펙트 (sim/mask.js 의 'cm…' 사건 · k2Objs 의 cm 물건) · 2026-12-22
// 해골 가면 · 토템 · 매달린 뼈도끼 · 말뚝 · 덤불 고블린 · 모닥불은 tools/fx_mask.py 로 찍은 도트 · 보라 불은 여기서 칸마다 셈한다
import { R, TAU, hs, px, blob, spr, dith, pixels, lump, ditherShape } from './fxkit.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { sfx } from '../audio.js';
const V = ['#1e0a3a', '#4a1890', '#7c34d8', '#b464ff', '#e0a8ff', '#fff0ff'], WD = ['#2c1c1c', '#4c3433', '#6e4c40', '#93684e', '#bc9068'], BN = ['#6a4a48', '#b47870', '#dcbfae', '#efdecd', '#fff8ec'], GR = ['#1c3018', '#33541f', '#4f7a2a', '#76a03a', '#a8cc58'];
const nz = (x, y, s, k) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, H = (a, b) => hs(a * 3.1 + b * 17.3, k), u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; };
const heat = (q) => q > 0.8 ? V[5] : q > 0.58 ? V[4] : q > 0.36 ? V[3] : q > 0.16 ? V[2] : q > 0.04 ? V[1] : V[0];
// 보라 불꽃 (선 불 · 여덟 장 되풀이)
const flame = (w, h, f) => pixels(`cmfl${w}_${h}_${f}`, w * 2 + 6, h + 6, (x, y) => { const X = x - w - 3, v = (h + 2 - y) / h; if (v < 0 || v > 1) return null; const sw = Math.sin(v * 5 - f * TAU / 8) * w * 0.22 * v, wd = w * Math.sin(Math.min(1, v * 1.15 + 0.22) * Math.PI * 0.86) * (1 - v * 0.42); const q = 1 - Math.abs(X - sw) / Math.max(0.5, wd) + (nz(x, y + f * h / 8 * 1.6, 4, 3) - 0.5) * (0.4 + v) - v * 0.28; return q < 0.04 ? null : [heat(Math.min(1, q * 1.2)), 1]; });
// 뿜어 나가는 불 (가로로 len · 여덟 방향으로 돌려 쓴다 → 각마다 한 장씩)
const jet = (len, w, a16, f) => { const W = len * 2 + 24; return pixels(`cmjt${len}_${a16}_${f}`, W, W, (x, y) => { const a = a16 / 8 * Math.PI, X = x - W / 2, Y = (y - W / 2) / 0.8, u = (X * Math.cos(a) + Y * Math.sin(a)), s = -X * Math.sin(a) + Y * Math.cos(a), v = u / len; if (v < 0.04 || v > 1.06) return null; const wd = w * (0.35 + v * 0.75) * (v > 0.8 ? 1 - (v - 0.8) * 2.4 : 1); let q = 1 - Math.abs(s + Math.sin(v * 9 - f * 2) * 2 * v) / wd + (nz(u - f * 11 + 200, s + 50, 5, 7) - 0.5) * 0.95 - v * 0.25 - f * 0.1; return q < 0.06 ? null : [heat(q), 1]; }); };
const mid = (g, im, x, y, a = 1) => { g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height / 2)); g.globalAlpha = 1; };
const gobs = (add, x, y, n, sp, up, P, z = 4) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.25 + Math.random() * 0.75); add('gob', { x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.4 + Math.random() * 0.8), P, q: i, max: 0.45 + Math.random() * 0.6 }); } };
const VP = [V[0], V[1], V[2], V[3], V[4]];
const axN = (u) => Math.max(0, Math.min(8, R(4 - u * 3.6)));
const FX = {
  prick: { s: true, d(r, g, w, f, k, u) { const wob = u < 0.25 ? Math.sin(u * 90) * (0.25 - u) * 10 : 0; spr(g, 'cm_drt', (R(f.ang / TAU * 16) + 16) & 15, f.x, f.y + wob, 20, 20, { a: Math.min(1, k * 4) }); } }, // 벽 · 바닥에 꽂혀 떨다 사라진다
  gob: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 340 * dt; if (!f.z) { f.vx *= 0.7; f.vy *= 0.7; } const a = Math.min(1, k * 4), y = f.y - f.z, s = 2 + f.q % 2; px(g, f.x, y + 1, f.P[0], a, s); px(g, f.x, y, f.P[2 + f.q % 2], a, s); px(g, f.x, y, f.P[4], a, 1); } },
  crack: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 8; i++) { let a = i / 8 * TAU + hs(i, f.seed) * 0.6, x = f.x, y = f.y; const n = f.r * (0.6 + hs(i, f.seed + 4) * 0.7); for (let j = 0; j < n; j++) { a += (hs(j, i + f.seed * 9) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * GY; px(g, x, y, f.v && k > 0.45 ? V[3] : '#140c14', Math.min(0.85, k * 2), j < n * 0.45 ? 2 : 1); } } } },
  puff: { d(r, g, w, f, k, u) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + f.seed, d = f.r * (0.2 + u * 0.8), im = lump('cmpf' + f.q, Math.max(3, R(f.r * (0.46 - u * 0.2) * (0.8 + hs(i, f.seed) * 0.4))), f.P, i); if (k > 0.35 || dith(i, R(u * 14), k * 2.6)) mid(g, im, f.x + Math.cos(a) * d, f.y - 5 - u * 12 + Math.sin(a) * d * 0.5, Math.min(1, k * 2.5)); } } },
  dust: { g: true, d(r, g, w, f, k, u) { const im = blob(f.x, f.y, f.r * (0.5 + u * 0.7), 3, GY, 16, 0.4); ditherShape(g, im, '#8a7a64', k * 0.75, 1.3); } }, // 박히며 깔리는 흙먼지
  bite: { d(r, g, w, f, k, u) { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + f.seed, n = 12 + Math.min(1, u * 5) * (20 + hs(i, f.seed) * 14); for (let j = 10 + u * 20; j < n + u * 8; j++) px(g, f.x + Math.cos(a) * j, f.y - 6 + Math.sin(a) * j * 0.75, j < n * 0.7 ? '#fff8ff' : V[4], k * 1.5, j < n * 0.7 ? 3 : 2); } } },
  graze: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 34; i++) { const v = i / 33, x = f.x + f.d * (v - 0.5) * 52, y = f.y + (hs(i, f.seed) - 0.5) * 2; px(g, x, y, '#140c10', Math.min(0.85, k * 1.8), Math.sin(v * Math.PI) > 0.5 ? 3 : 2); } } },
};
const bushUp = (a) => { const s = Math.sin(a ?? 0); return s < -0.38 ? 0 : s > 0.38 ? 2 : 1; }, BUSH_TIP = [[26, -23], [28, -11], [25, -1]]; // 대롱 끝 (위 · 앞 · 아래를 겨눌 때)
const OBJS = {
  cmTotem: { g(r, g, w, o) { r.shadow?.(o.x, o.y + 1, 14); if (o.gone) return; const q = o.next - o.el; if (q < o.tele && q > 0) { const u = 1 - q / o.tele; for (let j = 0; j < 4; j++) { const b = o.a + j * Math.PI / 2; for (let i = 1; i < 12; i++) { const d = 9 + i * (o.len - 8) / 11; if ((i + R(w.t * 16)) % 3 === 0) continue; for (const s of [1, -1]) px(g, o.x + Math.cos(b) * d - Math.sin(b) * s * o.wd * 0.5, o.y + (Math.sin(b) * d + Math.cos(b) * s * o.wd * 0.5) * 0.8, i / 12 < u ? V[4] : V[2], 0.5 + u * 0.5, 2); } } } },
    s(r, g, w, o) { const up = Math.min(1, o.el / 0.22), hot = o.next - o.el < o.tele || o.el - o.on < 0.3, i = o.gone ? 2 : hot ? 1 : 0; spr(g, 'cm_tot', i, o.x + (hot && !o.gone ? R(w.t * 40) & 1 : 0), o.y + 2 - (1 - up) * 80, 32, 94, { a: Math.min(1, up * 2, o.t * 4) * (Math.abs(w.player.x - o.x) < 26 && w.player.y < o.y && w.player.y > o.y - 96 ? 0.55 : 1) }); const f = (o.el - o.on) / 0.42; if (f < 1 && !o.gone) for (let j = 0; j < 4; j++) { const b = o.fa + j * Math.PI / 2, n = ((R(b / Math.PI * 8) % 16) + 16) % 16; mid(g, jet(o.len, 9, n, Math.min(5, Math.floor(f * 6))), o.x, o.y - 6); } } },
  cmMaw: { g(r, g, w, o) { r.shadow?.(o.x, o.y, o.st === 2 ? 28 : 20 - o.z * 0.08); }, a(r, g, w, o) { const a = Math.min(1, o.el * 3.5, o.t * 3.5), i = o.st === 1 ? 1 : o.st === 2 ? (o.q < 0.3 ? 0 : 2) : 0, sh = o.st === 1 ? (R(w.t * 50) & 1) * 2 - 1 : 0, y = o.y - o.z + (o.st === 2 && o.q > 0.35 ? -(o.q - 0.35) * 130 : 0); for (let j = 0; j < 5; j++) mid(g, flame(9 - Math.abs(j - 2), 34 + (j & 1) * 9, (R(w.t * 13) + j * 3) & 7), o.x + (j - 2) * 12, y - 36, a * 0.95); spr(g, 'cm_msk', i, o.x + sh, y, 58, 62, { a }); } },
  cmAxe: { g(r, g, w, o) { const v = o.el - o.tele, n = 26; for (let i = 0; i < n; i++) { const s = i / (n - 1) * 2 - 1, x = o.x + s * o.span * 0.8; for (const k of [1, -1]) px(g, x, o.y + k * (o.r * 0.55) * Math.sqrt(1 - s * s * 0.8) + (hs(i, 3) - 0.5) * 2, i % 3 ? '#ff5a3a' : '#ffd0a0', v < 0 ? 0.4 + 0.6 * Math.max(0, 1 + v / o.tele) : 0.45, 2); } if (o.ax != null) r.shadow?.(o.ax, o.y + 1, 22 - (o.az || 0) * 0.1); },
    a(r, g, w, o) { const v = o.el - o.tele, u = v < 0 ? -o.dir * 1 : o.u, dn = Math.max(0, 1 - o.t / 0.45), fall = v < 0 ? (1 + v / o.tele) : 1, a = Math.min(1, fall * 1.6) * (1 - dn), ax = o.x + u * o.span, ay = o.y - 26 - (1 - Math.cos(u * 0.9)) * o.len * 0.75 - (1 - fall) * 60, n = axN(u), th = (n - 4) * 0.25, tx = Math.sin(th) * 60, ty = -Math.cos(th) * 60; g.globalAlpha = a; const hx = ax + tx, hy = ay + ty, X = o.x, Y = o.y - o.len - 190; const nC = Math.ceil(Math.hypot(X - hx, Y - hy) / 7); for (let j = 0; j < nC; j++) { const q = j / nC, x = hx + (X - hx) * q, y = hy + (Y - hy) * q; g.fillStyle = '#1c1216'; g.fillRect(R(x) - 2, R(y) - 4, 5, 8); g.fillStyle = j & 1 ? '#8a7a80' : '#5a4c54'; g.fillRect(R(x) - (j & 1 ? 1 : 0), R(y) - 3, j & 1 ? 3 : 1, 6); } g.globalAlpha = 1; if (v > 0 && Math.abs(u) < 0.92) for (let j = 1; j < 7; j++) { const uu = u - o.dir * j * 0.07; for (const s of [-24, 24]) px(g, o.x + uu * o.span + s * 0.3, o.y - 26 - (1 - Math.cos(uu * 0.9)) * o.len * 0.75 + s, V[4 - (j >> 1)], a * (1 - j * 0.13), 3); } spr(g, 'cm_axe', n, ax, ay, 64, 48, { a }); } },
  cmStake: { g(r, g, w, o) { if (o.el < o.show) return; if (!o.hit) { const u = (o.el - o.show) / (o.up - o.show); ditherShape(g, blob(o.x, o.y, 6 + u * 5, o.i, GY, 9, 0.4), '#140c10', 0.7, 1.3); for (let i = 0; i < 4; i++) { const a = hs(i, R(w.t * 14) + o.i) * TAU; px(g, o.x + Math.cos(a) * 8, o.y + Math.sin(a) * 5, u > 0.6 ? '#ffd0a0' : WD[3], 1, 2); } } else r.shadow?.(o.x, o.y + 1, 7); }, s(r, g, w, o) { if (!o.hit) return; const up = Math.min(1, (o.el - o.up) / 0.07) * Math.min(1, o.t / 0.25); g.save(); g.beginPath(); g.rect(R(o.x) - 18, R(o.y) - 70, 36, 76); g.clip(); spr(g, 'cm_stk', o.i, o.x, o.y + 2 + (1 - up) * 46, 16, 55); g.restore(); } },
  // 덤불 매복꾼: 눈만 깜박 → 고개 → 대롱을 겨눠(위 · 앞 · 아래) 볼을 부풀리고 → 훅 → 다시 숨는다
  cmBush: { g(r, g, w, o) { r.shadow?.(o.x, o.y + 1, 14); const q = o.go - o.el; if (q < o.aim && q > 0 && o.a != null) { const hot = q < 0.18, c = Math.cos(o.a), s = Math.sin(o.a), m = BUSH_TIP[bushUp(o.a)], u = 1 - q / o.aim, L = 176 * Math.min(1, u * 2.4); // 겨눈 줄: 가늘어지는 바늘 토막이 흘러간다
      for (let j = (w.t * 90) % 15; j < L; j += 15) { const f = 1 - j / 190; for (let k = 0; k < 8; k++) px(g, o.x + o.dir * m[0] * 0.6 + c * (j + k), o.y - 6 + s * (j + k), hot ? '#fff0c0' : k > 5 ? '#ffb070' : '#ff5a3a', f, k < 3 && !hot ? 1 : 2); } } },
    s(r, g, w, o) { const q = o.go - o.el, k = q > o.aim + 0.32 ? 0 : q > o.aim ? 1 : q > 0.24 ? 2 : q > 0 ? 3 : q > -0.2 ? 4 : q > -0.42 ? 1 : 0, up = Math.min(1, o.el * 5, o.t * 5), sh = !k && R(w.t * 9) % 7 < 2 ? (R(w.t * 30) & 1) * 2 - 1 : k === 3 ? (R(w.t * 34) & 1) : 0, i = k < 2 ? k : 2 + bushUp(o.a) * 3 + k - 2;
      g.save(); g.beginPath(); g.rect(R(o.x) - 40, R(o.y) - 48, 80, 53); g.clip(); spr(g, 'cm_amb', i, o.x + sh + (k === 4 ? -2 * o.dir : 0), o.y + 3 + (1 - up) * 20, 26, 41, { flip: o.dir }); g.restore();
      if (k === 0 && o.el > 0.25) for (let n = 0; n < 2; n++) { const v = (w.t * 0.9 + n / 2 + o.x) % 1; px(g, o.x + (n ? 9 : -10) + Math.sin(v * 8) * 3, o.y - 24 + v * 20, GR[3], 1 - v, 2); } } },
  cmFire: { g(r, g, w, o) { ditherShape(g, blob(o.x, o.y + 2, 34, R(w.t * 6) & 3, GY, 18, 0.35), V[1], 0.55 * Math.min(1, o.t * 2), 1.2); }, s(r, g, w, o) { const up = Math.min(1, o.el / 0.4), b = o.t > 0.5 ? 1 : Math.max(0.2, o.t * 2); spr(g, 'cm_log', 0, o.x, o.y + 3, 32, 30, { a: Math.min(1, up * 2, o.t * 3) }); if (o.el < 0.3) return; for (const [dx, wd, h, k] of [[-10, 8, 34, 2], [11, 8, 38, 5], [0, 14, 62, 0]]) mid(g, flame(wd, R(h * b / 4) * 4, (R(w.t * 14) + k) & 7), o.x + dx, o.y - 4 - R(h * b / 4) * 2); for (let i = 0; i < 9; i++) { const u = (w.t * 0.9 + i / 9) % 1; px(g, o.x + Math.sin(u * 7 + i * 2) * 16, o.y - 20 - u * 62, V[5 - R(u * 2)], 1 - u, u < 0.5 ? 3 : 2); } } },
};
const SHOTS = {
  cmDart(r, g, w, pr) { const a = Math.atan2(pr.vy, pr.vx), c = Math.cos(a), s = Math.sin(a), age = 1.1 - pr.life, m = BUSH_TIP[bushUp(a)], f = Math.max(0, 1 - age / 0.22), X = pr.x + ((c >= 0 ? 1 : -1) * m[0] - c * 12) * f, Y = pr.y + (m[1] + 6 - s * 8) * f; r.shadow?.(pr.x, pr.y + 10, 5);
    for (const k of [1, -1]) for (let j = 0; j < 22; j++) { const d = 10 + j * 1.7, z = k * (2.8 - j * 0.1) + Math.sin(j * 0.7 + w.t * 30) * 0.5; px(g, X - c * d - s * z, Y - s * d + c * z, j < 7 ? '#f4fae4' : '#b4c49c', (1 - j / 22) * 0.8, 1); } // 가른 바람 두 줄
    for (let j = 0; j < 4; j++) { const v = (w.t * 3 + j / 4) % 1, d = 6 + v * 30; px(g, X - c * d, Y - s * d + 2 + v * v * 12, v < 0.5 ? '#98dc34' : '#5c9c1c', 1 - v * 0.7, v < 0.4 ? 2 : 1); } // 흘러 떨어지는 독
    spr(g, 'cm_drt', (R(a / TAU * 16) + 16) & 15, X, Y, 20, 20); },
  cmEmber(r, g, w, pr) { r.shadow?.(pr.x, pr.y + 10, 5); const a = Math.atan2(pr.vy, pr.vx), im = flame(6, 18, (R(w.t * 15) + pr.j) & 7); for (let j = 1; j < 5; j++) px(g, pr.x - Math.cos(a) * j * 5, pr.y - Math.sin(a) * j * 5 - j, V[4 - (j >> 1)], 0.9 - j * 0.18, 4 - (j >> 1)); mid(g, im, pr.x, pr.y - 4); },
};
export const MASK_FX = {
  name: 'chief', pre: 'cm', fx: FX, objs: OBJS, shots: SHOTS,
  event(r, w, ev, add) {
    switch (ev.t) {
      case 'cmCast': gobs(add, ev.x, ev.y - 30, 6, 40, 70, VP, 10); sfx('magnet', { vol: 0.4, rate: 0.8 }); return true;
      case 'cmPlant': add('crack', { ...ev, r: 24, v: 1, max: 1.8 }); add('dust', { ...ev, r: 26, max: 0.6 }); gobs(add, ev.x, ev.y, 9, 90, 120, WD); sfx('hitHeavy', { vol: 1, rate: 0.8 }); return true;
      case 'cmSpew': gobs(add, ev.x, ev.y, 8, 120, 80, VP, 8); sfx('steam', { vol: 0.8, rate: 0.9 }); return true;
      case 'cmSnap': gobs(add, ev.x, ev.y, 14, 90, 130, WD, 30); sfx('crack', { vol: 0.7, rate: 1.1 }); return true;
      case 'cmMawIn': add('puff', { x: ev.x, y: ev.y - 60, r: 26, q: 'v', P: VP, max: 0.5 }); sfx('magnet', { vol: 0.7, rate: 0.5 }); return true;
      case 'cmGape': sfx('crack', { vol: 0.5, rate: 0.7 }); return true;
      case 'cmChomp': add('bite', { ...ev, max: 0.3 }); add('crack', { ...ev, r: ev.r * 1.2, v: 1, max: 2 }); gobs(add, ev.x, ev.y, 18, 150, 160, VP); gobs(add, ev.x, ev.y, 6, 110, 130, BN); sfx('hitHeavy', { vol: 1.2, rate: 0.7 }); sfx('crack', { vol: 0.8, rate: 0.8 }); return true;
      case 'cmWhoosh': sfx('dash', { vol: 1, rate: 0.55 }); return true;
      case 'cmGraze': add('graze', { ...ev, max: 1.6 }); gobs(add, ev.x, ev.y, 8, 100, 90, WD); return true;
      case 'cmCleave': add('bite', { ...ev, max: 0.18 }); sfx('hitHeavy', { vol: 1, rate: 1 }); return true;
      case 'cmStab': gobs(add, ev.x, ev.y, 3, 50, 90, WD); if (ev.q % 3 === 0) sfx('crack', { vol: 0.4, rate: 1.4 }); return true;
      case 'cmWhistle': sfx('zap', { vol: 0.25, rate: 2 }); return true;
      case 'cmRustle': gobs(add, ev.x, ev.y, 7, 60, 90, GR); sfx('dash', { vol: 0.25, rate: 1.8 }); return true;
      case 'cmPrick': gobs(add, ev.x, ev.y, 6, 70, 80, ['#2c5410', '#5c9c1c', '#98dc34', '#d4ff70', '#fbffd8'], 6); if (!ev.hit) add('prick', { ...ev, max: 1.1 }); sfx('crack', { vol: 0.3, rate: 2 }); return true;
      case 'cmPuff': add('puff', { ...ev, r: 7, q: 'w', P: ['#5a6a50', '#8a9a78', '#b4c49c', '#d8e4c0', '#f4fae4'], max: 0.25 }); sfx('dash', { vol: 0.5, rate: 2 }); return true;
      case 'cmCrackle': sfx('steam', { vol: 0.25, rate: 1.4 }); return true;
    }
    return false;
  },
};

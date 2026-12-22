// 30층 뿔 기사의 새 기술 이펙트 (sim/steed.js 의 'hs…' 사건 · k2Objs 의 hs 물건) · 2026-12-22
// 군마 · 뿔은 tools/fx_horn.py 로 찍은 도트 · 불 자취와 갈라진 땅은 여기서 칸마다 그린다
import { R, TAU, hs, px, spr, pixels } from './fxkit.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { sfx } from '../audio.js';
const F = ['#3a0c08', '#7a1808', '#c83810', '#f87820', '#ffc040', '#fff4c0'], RK = ['#120c12', '#221820', '#382830', '#543c42', '#7a5a58'];
const nz = (x, y, s, k) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, H = (a, b) => hs(a * 3.1 + b * 17.3, k), u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; };
const heat = (q) => q > 0.8 ? F[5] : q > 0.6 ? F[4] : q > 0.38 ? F[3] : q > 0.18 ? F[2] : q > 0.06 ? F[1] : F[0];
// 군마 뒤에 눕는 불 자락 (왼쪽으로 옅어진다 · 여섯 장)
const wake = (f) => pixels('hswk' + f, 92, 40, (x, y) => { const v = 1 - x / 92, mid = 26 - (1 - v) * 4, hh = 13 * (1 - v * 0.75) * Math.min(1, Math.sqrt(v * 7 + 0.02)), q = 1 - Math.abs(y - mid + Math.sin(x * 0.12 + f) * 3) / hh + (nz(x + f * 15, y, 6, 5) - 0.5) * 1.1 - v * 0.55; return q < 0.1 ? null : [heat(q), 1]; });
const gobs = (add, x, y, n, sp, up, P, z = 4) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.25 + Math.random() * 0.75); add('gob', { x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.4 + Math.random() * 0.8), P, q: i, max: 0.45 + Math.random() * 0.6 }); } };
const FP = [F[1], F[2], F[3], F[4], F[5]];
const FX = {
  gob: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 340 * dt; if (!f.z) { f.vx *= 0.7; f.vy *= 0.7; } const a = Math.min(1, k * 4), y = f.y - f.z, s = 2 + f.q % 2; px(g, f.x, y + 1, f.P[0], a, s); px(g, f.x, y, f.P[2 + f.q % 2], a, s); px(g, f.x, y, f.P[4], a, 1); } },
  crack: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + hs(i, f.seed) * 0.6, x = f.x, y = f.y; const n = f.r * (0.6 + hs(i, f.seed + 4) * 0.7); for (let j = 0; j < n; j++) { a += (hs(j, i + f.seed * 9) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * GY; px(g, x, y, k > 0.5 ? F[j < n * 0.3 ? 4 : 3] : '#140c10', Math.min(0.85, k * 2), j < n * 0.45 ? 2 : 1); } } } },
  hoof: { g: true, d(r, g, w, f, k) { for (const s of [-3, 3]) for (const d of [-2, 2]) px(g, f.x + d, f.y + s, k > 0.5 ? F[3] : '#1a0e10', Math.min(0.8, k * 1.8), 2); } },
  spark: { d(r, g, w, f, k, u) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + f.seed, n = 10 + Math.min(1, u * 5) * (16 + hs(i, f.seed) * 16); for (let j = 8 + u * 18; j < n; j++) px(g, f.x + Math.cos(a) * j, f.y - 10 + Math.sin(a) * j * 0.8, j < n * 0.6 ? F[5] : F[4], k * 1.6, j < n * 0.6 ? 3 : 2); } } },
};
const OBJS = {
  hsSteed: { g(r, g, w, o) { if (o.el < o.tele) { const u = o.el / o.tele, x0 = o.cx - o.dir * o.from; for (let i = 0; i < 36; i++) { const x = x0 + o.dir * i * 12, on = i / 36 < u * 1.5; if (!on) continue; for (const s of [-1, 1]) px(g, x + ((R(w.t * 60) % 12) * o.dir), o.y + s * o.w, u > 0.7 ? F[4] : F[3], 0.35 + u * 0.5, 2); if (i % 3 === 0) for (let j = -3; j <= 3; j++) px(g, x + o.dir * (6 - Math.abs(j) * 1.6), o.y + j * 1.6, F[2], 0.3 + u * 0.5, 2); } } else r.shadow?.(o.x, o.y + 3, 26); },
    s(r, g, w, o) { if (o.el < o.tele) return; const a = Math.min(1, (o.el - o.tele) * 7, o.t * 7), im = wake(R(w.t * 16 + o.j) % 6); g.save(); g.globalAlpha = a; g.translate(R(o.x - o.dir * 5), R(o.y - 27)); if (o.dir < 0) g.scale(-1, 1); g.drawImage(im, -92, 0); g.restore(); spr(g, 'hs_std', R((o.el * 14 + o.j * 2)) % 6, o.x, o.y + 3, 50, 70, { flip: o.dir, a }); if (Math.random() < 0.18) r._hsAdd?.('hoof', { x: o.x - o.dir * 20, y: o.y + 2, max: 1.2 }); } },
  hsGore: { g(r, g, w, o) { if (!o.hit) { const u = o.el / o.tele; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = hs(i, R(w.t * 12) + 3) * TAU; px(g, o.x + s * 28 + Math.cos(a) * 10 * u, o.y + Math.sin(a) * 7 * u, F[3 + (i & 1)], 0.5 + u * 0.5, 3); } } },
    s(r, g, w, o) { const up = Math.max(0, Math.min(1, (o.el - o.tele + 0.09) / 0.1)), dn = Math.min(1, o.t / 0.3), h = up * dn; if (h <= 0) return; const sq = o.hit ? Math.max(0, 1 - (o.el - o.tele) / 0.12) : 1; for (const s of [1, -1]) { g.save(); g.beginPath(); g.rect(R(o.x) - 90, R(o.y) - 110, 180, 118); g.clip(); spr(g, 'hs_hrn', 0, o.x + s * (33 + sq * 9), o.y + 4 + (1 - h) * 92, 52, 84, { flip: s, a: Math.abs(w.player.x - o.x) < 40 && w.player.y < o.y + 2 && w.player.y > o.y - 60 && o.el > o.tele + 0.25 ? 0.7 : 1 }); g.restore(); } } },
};
export const STEED_FX = {
  name: 'horn', pre: 'hs', fx: FX, objs: OBJS, shots: {},
  event(r, w, ev, add) {
    r._hsAdd = add;
    switch (ev.t) {
      case 'hsCall': gobs(add, ev.x, ev.y - 44, 10, 60, 90, FP, 10); sfx('magnet', { vol: 0.7, rate: 0.45 }); return true;
      case 'hsHorn': sfx('hitHeavy', { vol: 0.5, rate: 0.5 }); return true;
      case 'hsTrample': add('spark', { ...ev, max: 0.25 }); gobs(add, ev.x, ev.y, 10, 130, 130, FP); sfx('hitHeavy', { vol: 1.1, rate: 0.9 }); return true;
      case 'hsClamp': add('crack', { ...ev, r: ev.r * 1.3, max: 2 }); add('spark', { ...ev, max: 0.22 }); gobs(add, ev.x - 30, ev.y, 8, 100, 170, RK); gobs(add, ev.x + 30, ev.y, 8, 100, 170, RK); gobs(add, ev.x, ev.y, 8, 120, 140, FP); sfx('crack', { vol: 1, rate: 0.7 }); sfx('hitHeavy', { vol: 1, rate: 0.7 }); return true;
    }
    return false;
  },
};

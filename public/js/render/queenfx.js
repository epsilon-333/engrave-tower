// 40층 얼음 여왕 이펙트 (sim/queen.js 의 'qn…' 사건 · k2Objs 의 qn 물건) · 2026-12-24 다시 그림
// 무도회장 바닥의 마름모 타일이 차례로 켜진다 = 곧 결정이 솟는 자리 · 커지는 그림자 = 위에서 떨어진다 · 떠서 나를 겨눈 창 = 곧 날아온다
// 결정 · 창 · 고드름 · 얼음벽 · 꽃잎은 tools/fx_queen.py 로 찍은 도트 (다른 보스 그림을 돌려쓰지 않는다)
import { R, TAU, hs, px, blob, spr, pixels, mid, noise, crater, onLand, ditherShape } from './fxkit.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { T_WALL, T_CRACK } from '../sim/mapgen.js';
import { sfx } from '../audio.js';
const I = ['#141c48', '#2c4a8c', '#5a88cc', '#94c4f0', '#d4ecff', '#ffffff'], ICY = { dark: '#1c3a74', lit: '#9cc4ea', sh: '#3a5a90', deep: 0.16 };
const boss = (w, id) => w.enemies.find((e) => e.id === id && !e.dead);
const a16 = (a) => ((R(a / TAU * 16) % 16) + 16) % 16;
const push = (r, k, o) => { const L = r.kfx?.queen; if (L) L.push({ ...o, k, max: o.max, t: o.max, seed: o.seed ?? (Math.random() * 97) | 0 }); };
const wall = (w, x, y) => { const t = w.tileAt(x, y); return t === T_WALL || t === T_CRACK; };
// ── 켜지는 타일: 12×8 마름모 하나 (다섯 단: 테만 → 남색 → 푸른 → 하늘 → 흰빛으로 한 칸 떠오른다) ──
const tile = (s) => pixels(`qntile${s}`, 13, 11, (x, y) => { const up = s === 4 ? 0 : 2, X = Math.abs(x - 6), Y = Math.abs(y - 4 - up / 2 + (up ? 0 : 1)), d = X / 6 + Y / 4; if (d > 1.02) { if (s === 4 && Math.abs(x - 6) / 6 + Math.abs(y - 5.4) / 4 <= 1.02 && y > 3) return [I[2], 1]; return null; }
  const rim = d > 0.74, lit = y < 4 + up / 2; if (s === 0) return rim ? [I[3], 0.55] : null; if (s === 4) return [rim ? (lit ? I[4] : I[3]) : I[5], 1]; if (rim) return [lit ? I[Math.min(5, s + 2)] : I[Math.min(4, s + 1)], s === 1 ? 0.8 : 1]; return [I[s], s === 1 ? 0.62 : s === 2 ? 0.85 : 1]; });
function tiles(w, f) {
  const L = [], c = Math.cos(f.a || 0), s = Math.sin(f.a || 0), q = f.kind === 'lane' ? f.len : f.kind === 'wall' ? f.len : f.r, B = q + f.r + 8, D = f.dur, n = f.kind === 'lane' ? Math.max(1, R((f.len - f.r * 0.6) / 21)) : 0;
  for (let j = Math.floor((f.y - B) / 4); j * 4 <= f.y + B; j++) for (let i = Math.floor((f.x - B) / 12); i * 12 <= f.x + B; i++) { const x = i * 12 + (j & 1) * 6, y = j * 4, X = x - f.x, Y = y - f.y; let u = -1, run = 0;
    if (f.kind === 'lane') { for (let m = 1; m <= n; m++) if (Math.hypot(X - c * 21 * m, (Y - s * 21 * m) / GY) < f.r + 2) { u = (X * c + Y * s) / f.len; run = m / n * (f.run || 0); break; } }
    else if (f.kind === 'wall') { const a = X * c + Y * s, b = -X * s + Y * c; if (a > 0 && a < f.len + 3 && Math.abs(b) < f.r + 3) u = a / f.len; }
    else { const d = Math.hypot(X, Y / GY); if (d < f.r + 2) u = d / f.r; }
    if (u < 0 || wall(w, x, y)) continue; L.push([x - 6, y - 5, Math.min(1, u) * 0.52 * D, D + run]); }
  return L;
}
// ── 스케이트 자국: 얼음에 파인 흰 줄 (지나간 점을 잇는다) ──
const cut = (g, P, now, T) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], al = Math.min(1, (b.t + T - now) * 0.9); if (al <= 0 || b.brk) continue; const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)))); for (let j = 0; j < n; j++) { const v = j / n, x = a.x + (b.x - a.x) * v, y = a.y + (b.y - a.y) * v; px(g, x, y + 1, I[1], al * 0.55); px(g, x, y, I[5], al * 0.95); } } };
// 얼음 터짐: 뾰족한 결정이 사방으로 뻗친 별꼴 (고르지 않다)
const shatter = (r, f, sd) => { const W = r * 2 + 12, H = R(W * 0.74); return pixels(`qnshat${r}_${f}_${sd % 3}`, W, H, (x, y) => { const X = x - W / 2, Y = (y - H / 2) / 0.72, d = Math.hypot(X, Y) / r, a = Math.atan2(Y, X), n = 17, s = ((a / TAU + 1) * n) % 1, i = Math.floor(((a / TAU + 1) * n) % n), L = (0.55 + 0.5 * hs(i, sd % 3 + 4)) * (0.7 + f * 0.1), v = Math.abs(s - 0.5) * 2, edge = L * (1 - v * 0.62), hole = f * 0.2 - 0.18; if (d > edge || d < hole + noise(X, Y, 4, 8) * 0.16) return null;
  if (f > 2 && noise(x, y, 3.4, sd) > 1.3 - f * 0.2) return null; const q = 1 - d / edge + (s < 0.5 ? 0.18 : -0.1); return [q > 0.62 ? I[5] : q > 0.4 ? I[4] : q > 0.16 ? I[3] : I[2], 1]; }); };
const bits = (add, x, y, n, sp, up, o = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.25 + Math.random() * 0.75); add('bit', { x: x + Math.cos(a) * (o.r || 0), y: y + Math.sin(a) * (o.r || 0) * 0.6, z: o.z ?? 4, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v * 0.6 + (o.vy || 0), vz: up * (0.4 + Math.random() * 0.8), l: 1 + (i % 4), rot: Math.random() * 3, max: 0.6 + Math.random() * 0.5 }); } };
const leaves = (add, x, y, n, sp, up, o = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.7), d = o.r || 0; add('leaf', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.6, z: (o.z ?? 8) + Math.random() * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.5 + Math.random()), max: 1.1 + Math.random() * 0.8 }); } };
const spk = (add, x, y, i, o = {}) => add('spk', { x, y, i, dl: 0, max: 0.6, ...o });

const FX = {
  tiles: { g: true, d(r, g, w, f, k, u) { const L = (f.L ||= tiles(w, f)), el = u * f.max; for (const [x, y, t0, th] of L) { if (el < t0) continue; const p = (el - t0) / Math.max(0.05, th - t0), left = th - el; let s = left < 0.09 ? 4 : p < 0.16 ? 0 : p < 0.42 ? 1 : p < 0.72 ? 2 : 3, a = 1; if (left < 0) { a = 1 + left / 0.2; s = 3; if (a <= 0) continue; } g.globalAlpha = a; g.drawImage(tile(s), x, y - (s === 4 ? 2 : 0)); } g.globalAlpha = 1; } },
  // 솟은 결정 한 무더기: 확 솟고 → 조금 섰다가 → 산산이 깨진다
  spk: { s: true, sy: 2, d(r, g, w, f, k, u) { const el = u * f.max - f.dl; if (el < 0) return; if (f.t < 0.05) { if (!f.br) { f.br = true; for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, v = 20 + Math.random() * 50; push(r, 'bit', { x: f.x + (Math.random() - 0.5) * 16, y: f.y, z: 6 + Math.random() * 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 30 + Math.random() * 60, l: 1 + (i % 3), rot: a, max: 0.5 + Math.random() * 0.3 }); } } return; }
    const v = Math.min(1, el / 0.07), h = v < 1 ? Math.max(8, R(66 * v)) : null, sh = f.t < 0.17 ? (R(w.t * 40) & 1) : 0; spr(g, 'qn_spk', f.i, f.x + sh, f.y + 3 + (el > 0.07 && el < 0.12 ? -3 : 0) + (f.dn || 0), 28, 55, { h, flip: f.flip || 1 }); } },
  bit: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 320 * dt; if (f.z > 0) f.rot += dt * 9; else { f.vx *= 0.8; f.vy *= 0.8; } const c = Math.cos(f.rot), s = Math.sin(f.rot), a = Math.min(1, k * 3); for (let i = -f.l; i <= f.l; i++) px(g, f.x + c * i, f.y - f.z + s * i, i < 0 ? I[3] : I[5], a, Math.abs(i) < f.l * 0.5 && f.l > 2 ? 2 : 1); } },
  leaf: { d(r, g, w, f, k, u, dt) { f.x += (f.vx + Math.sin(w.t * 4 + f.seed) * 16) * dt; f.y += f.vy * dt; f.vx *= 0.97; f.vy *= 0.97; f.z = Math.max(0, f.z + f.vz * dt); f.vz = Math.max(-22, f.vz - 70 * dt); spr(g, 'qn_pet', R(f.seed + w.t * 9), f.x, f.y - f.z, 13, 13, { a: Math.min(1, k * 2.5) }); } },
  shatter: { d(r, g, w, f, k, u) { mid(g, shatter(f.r, Math.min(5, Math.floor(u * 6)), f.seed), f.x, f.y - f.r * 0.1); } },
  crack: { g: true, d(r, g, w, f, k) { if (f.im === undefined) f.im = onLand(w, crater('qnc', f.r, f.seed % 3, ICY), f.x, f.y); if (f.im) mid(g, f.im, f.x, f.y, Math.min(0.95, k * 2)); } },
  skate: { g: true, d(r, g, w, f) { while (f.P.length && f.P[0].t < w.t - 2.6) f.P.shift(); if (f.P.length) f.t = f.max; cut(g, f.P, w.t, 2.6); } },
  gather: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) { f.t = 0; return; } for (let i = 0; i < 14; i++) { const v = (u * 1.5 + hs(i, f.seed)) % 1, a = hs(i, 3) * TAU + v * 2.6, d = 62 * (1 - v) ** 1.3 + 8; spr(g, 'qn_pet', a16(a + 1.9), e.x + Math.cos(a) * d, e.y - 12 + Math.sin(a) * d * 0.55 - v * 12, 13, 13, { a: Math.min(1, v * 4) * Math.min(1, k * 4) }); } } }, // 꽃잎이 치맛자락으로 모인다
  // 꽃잎 떼가 날아가는 길 (순간이동 · 등장)
  stream: { d(r, g, w, f, k, u) { const el = u * f.max, dx = f.tx - f.x, dy = f.ty - f.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; for (let i = 0; i < 34; i++) { const dl = hs(i, 1) * 0.34 * f.dur, v = Math.max(0, Math.min(1, (el - dl) / (f.dur * 0.72))); if (v >= 1 && el > f.dur + 0.08) continue; const q = v * v * (3 - 2 * v), sw = Math.sin(q * Math.PI) * (hs(i, 2) - 0.5) * 74 + Math.sin(q * 9 + i) * 4, z = 8 + hs(i, 3) * 38 + Math.sin(q * Math.PI) * 10; spr(g, 'qn_pet', R(i * 3 + w.t * 16), f.x + dx * q + nx * sw + (hs(i, 5) - 0.5) * 18 * (1 - Math.sin(q * Math.PI)), f.y + dy * q + ny * sw * 0.7 - z, 13, 13); if (i % 3 === 0) px(g, f.x + dx * q * 0.95 + nx * sw, f.y + dy * q * 0.95 + ny * sw * 0.7 - z, I[5], 0.9, 2); } } },
  clash: { s: true, d(r, g, w, f, k, u) { const n = 9; for (let i = 0; i < n; i++) { const y = f.y - f.half + (i + 0.5) * f.half * 2 / n; if (Math.abs(y - f.gy) < f.gap / 2) continue; if (hs(i, 3) < 0.7 && u < 0.7) mid(g, shatter(20, Math.min(5, Math.floor(u * 7)), i), f.x + (hs(i, 1) - 0.5) * 12, y - 16); } } },
  // 창끝에서 겨눈 쪽으로 빛 한 줄기가 달린다 (이제 난다)
  gleam: { d(r, g, w, f, k, u) { const d = f.len * u, c = Math.cos(f.a), s = Math.sin(f.a); for (let i = 0; i < 13; i++) { const q = d - i * 3; if (q < 0) break; px(g, f.x + c * q, f.y + s * q, i < 4 ? I[5] : I[3], 1 - i / 13, i < 3 ? 2 : 1); } } },
  star: { d(r, g, w, f, k, u) { const s = R((f.q || 5) * Math.sin(Math.min(1, u * 1.15) * Math.PI)); for (let i = -s; i <= s; i++) { px(g, f.x + i, f.y, I[5]); px(g, f.x, f.y + i, I[5]); if (Math.abs(i) < s / 2.4) { px(g, f.x + i, f.y + i, I[4]); px(g, f.x + i, f.y - i, I[4]); } } } },
  drift: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e || e.mv?.k !== 'bow') { f.t = 0; return; } for (let i = 0; i < 9; i++) { const v = (w.t * 0.42 + hs(i, 4)) % 1, x = e.x + (hs(i, 6) - 0.5) * 84 + Math.sin(w.t * 2 + i) * 6, y = e.y + 10 - (1 - v) * 78 + (hs(i, 7) - 0.5) * 16; spr(g, 'qn_pet', R(i * 5 + w.t * 5), x, y, 13, 13, { a: Math.min(1, v * 5) * Math.min(1, (1 - v) * 5) * Math.min(1, k * 5) }); } } }, // 인사하는 동안 꽃잎이 내려앉는다
};
const drop = (r, g, o, u, q) => ditherShape(g, blob(o.x, o.y + 2, q * (0.35 + 0.65 * u), R(o.x) % 9, GY, 16, 0.16), I[0], 0.3 + 0.5 * u, 1.3);
const spearAt = (w, o) => { const v = Math.min(1, Math.max(0, (o.el - o.born2) * 7)), bk = o.aim ? 8 * Math.min(1, (0.22 - o.t) / 0.14) : Math.sin(w.t * 5 + o.i) * 1.5; return [v, o.x - Math.cos(o.a) * bk, o.y - o.z - Math.sin(o.a) * bk]; };
const drawSpear = (r, g, w, o) => { const [v, x, y] = spearAt(w, o); if (v <= 0) return; if (v < 1) { const s = R(6 * (1 - v)) + 1; for (let i = -s; i <= s; i++) { px(g, x + i, y, I[5]); px(g, x, y + i, I[5]); } } spr(g, 'qn_lan', a16(o.a), x, y, 32, 32, { a: v }); if (o.aim && !o.gl) { o.gl = true; const X = x + Math.cos(o.a) * 27, Y = y + Math.sin(o.a) * 27; push(r, 'gleam', { x: X, y: Y, a: o.a, len: 190, max: 0.19 }); push(r, 'star', { x: X, y: Y, q: 6, max: 0.2 }); } };
const OBJS = {
  // 왈츠: 스케이트 날이 얼음을 깎으며 가루를 흩뿌리고 · 지나간 자리에 고리 무늬가 남는다
  qnWaltz: { g(r, g, w, o) { const a = w.t * 15 * o.dir, x = o.x + Math.cos(a) * 9, y = o.y + 3 + Math.sin(a) * 5, P = (o.P ||= []); if (!P.length || Math.hypot(P[P.length - 1].x - x, P[P.length - 1].y - y) > 2.5) P.push({ x, y, t: w.t }); while (P.length && P[0].t < w.t - 2.6) P.shift(); cut(g, P, w.t, 2.6); if (o.t < 0.1 && !o.left) { o.left = true; push(r, 'skate', { P, x, y, max: 0.5 }); } },
    a(r, g, w, o) { for (let i = 0; i < 2; i++) { const a = w.t * 15 * o.dir + i * Math.PI, c = Math.cos(a), s = Math.sin(a), b = a + o.dir * 1.35, v = 70 + Math.random() * 60; push(r, 'bit', { x: o.x + c * 15, y: o.y + 3 + s * 9, z: 1, vx: Math.cos(b) * v, vy: Math.sin(b) * v * 0.6, vz: 40 + Math.random() * 50, l: Math.random() < 0.5 ? 0 : 1, rot: b, max: 0.4 }); } } },
  qnCrush: { // 두 얼음벽이 바닥을 긁으며 다가와 맞물린다 · 벽이 끊긴 자리가 틈
    g(r, g, w, o) { const run = Math.max(0, o.d - o.at); for (let i = 0; i < 9; i++) { const y = o.y - o.half + (i + 0.5) * o.half * 2 / 9; if (Math.abs(y - o.gy) < o.gap / 2 - 2) continue; for (const s of [-1, 1]) { const x = o.x + s * (o.at + 12), L = Math.min(run, 54), al = Math.min(1, o.t * 3); for (let j = 0; j < 4; j++) { const m = R(L * (0.45 + 0.55 * hs(i * 4 + j, 7))), Y = R(y - 4 + j * 3.2 + hs(i + j, 9) * 2), X = R(x + (s > 0 ? 0 : -m)); if (m < 3) continue; g.globalAlpha = al * (j & 1 ? 0.75 : 0.95); g.fillStyle = I[1]; g.fillRect(X, Y + 1, m, 1); g.fillStyle = j & 1 ? I[4] : I[5]; g.fillRect(X, Y, m, 1); } g.globalAlpha = 1; } } },
    slices: (o) => { const L = []; for (let i = 0; i < 9; i++) { const y = o.y - o.half + (i + 0.5) * o.half * 2 / 9; if (Math.abs(y - o.gy) > o.gap / 2 - 2) L.push(y); } return L; }, s(r, g, w, o, y) { const up = Math.min(1, o.el / 0.3), sink = Math.min(1, o.t / 0.3), h = up * sink < 1 ? Math.max(1, R(74 * up * sink)) : null, i = R(y * 0.31) % 3, cut2 = y > o.gy ? R(12 + (y - o.gy - o.gap / 2) * 1.05) : 74, sh = o.el > o.wait && !o.shut ? (R(w.t * 30 + y) & 1) : 0; for (const s of [-1, 1]) { const x = o.x + s * (o.at + 6); spr(g, 'qn_wal', i, x, y + 4 - sh, 26, 64, { flip: -s, h: cut2 < 74 ? Math.min(h ?? 74, cut2) : h }); if (o.el > o.wait && !o.shut && Math.random() < 0.3) push(r, 'bit', { x: x - s * 12, y: y + 3, z: 1, vx: s * (20 + Math.random() * 40), vy: (Math.random() - 0.5) * 30, vz: 40 + Math.random() * 60, l: 1, rot: 0, max: 0.4 }); } } },
  // 큰 고드름: 그림자가 커지고 → 꽂히고 → 금이 가다 → 깨진다
  qnIcicle: { g(r, g, w, o) { if (!o.down) drop(r, g, o, o.el / o.fall, o.r); }, s(r, g, w, o) { if (!o.down) { const v = o.el / o.fall; if (v < 0.3) return; const z = (v - 0.3) / 0.7; spr(g, 'qn_ici', 0, o.x, o.y - 190 * (1 - z * z), 24, 90); } else { const c = o.boom && o.t < 0.55, sh = c && o.t < 0.42 ? (R(w.t * 40) & 1 ? 1 : -1) : 0; spr(g, 'qn_ici', c ? 2 : 1, o.x + sh, o.y + 3, 24, 90); } } },
  qnSpear: { g(r, g, w, o) { if (o.el > o.born2 && !o.up) r.shadow?.(o.x, o.y + 6, 8); }, s(r, g, w, o) { drawSpear(r, g, w, o); } },
  // 굴러 날아오는 얼음 덩어리
  qnChunk: { sy: 2, g(r, g, w, o) { r.shadow?.(o.x, o.y + 3, 13); }, s(r, g, w, o) { const f = o.vx < 0 ? -1 : 1; spr(g, 'qn_chk', R(o.el * 17) & 7, o.x, o.y - 13, 24, 24, { flip: f }); if (Math.random() < 0.7) push(r, 'bit', { x: o.x - o.vx * 0.05 + (Math.random() - 0.5) * 14, y: o.y, z: 8 + Math.random() * 14, vx: -o.vx * 0.12, vy: -o.vy * 0.12, vz: 10, l: Math.random() * 3 | 0, rot: Math.random() * 3, max: 0.45 }); } },
  // ── 고르지 않는 기술의 물건 (CUT) ──
  qnMirror: { s(r, g, w, o) { const up = Math.min(1, o.el * 3.2), h = up < 1 ? Math.max(1, R(84 * (1 - (1 - up) ** 2))) : null; spr(g, 'qn_mir', 0, o.x, o.y, 30, 76, { h }); if (o.v > 0) spr(g, 'qn_mir', 1, o.x, o.y, 30, 76, { a: o.v }); } },
  qnRose: { s(r, g, w, o) { const u = o.el / o.grow, i = o.done ? (o.t < 0.25 ? 2 : 3) : u < 0.8 ? 0 : 1, h = u < 0.3 ? R(36 * u / 0.3) + 22 : null; spr(g, 'qn_ros', i, o.x, o.y + 4, 58, 70, { h, a: Math.min(1, o.t * 4) }); } },
  qnChand: { g(r, g, w, o) { drop(r, g, o, o.el / o.fall, o.r); }, a(r, g, w, o) { const u = o.el / o.fall, z = u < 0.62 ? 86 : 78 * (1 - ((u - 0.62) / 0.38) ** 2); spr(g, 'qn_chd', 0, o.x, o.y - 40 - z + 6, 56, 48, { a: Math.min(1, u * 5) }); } },
};
const SHOTS = {
  qnPetal(r, g, w, pr) { r.shadow?.(pr.x, pr.y + 11, 4); spr(g, 'qn_pet', pr.shard ? a16(Math.atan2(pr.vy, pr.vx)) : R((w.t * 12 + (pr.vx | 0)) % 16), pr.x, pr.y, 13, 13); if (Math.random() < 0.18) push(r, 'bit', { x: pr.x, y: pr.y + 8, z: 8, vx: 0, vy: 0, vz: 10, l: 1, rot: 0, max: 0.35 }); },
  qnLance(r, g, w, pr) { const a = Math.atan2(pr.vy, pr.vx), c = Math.cos(a), s = Math.sin(a); r.shadow?.(pr.x, pr.y + 13, 9); for (let i = 0; i < 16; i++) { const d = 24 + i * 3; px(g, pr.x - c * d - s * Math.sin(i + w.t * 30) * 1.5, pr.y - s * d + c * Math.sin(i + w.t * 30) * 1.5, i < 5 ? I[5] : I[3], 0.9 - i * 0.055, i < 8 ? 2 : 1); } const [ox, oy] = r.tipOff(pr); spr(g, 'qn_lan', a16(a), pr.x + ox, pr.y + oy, 32, 32); }, // 떠 있던 자리에서 제 길로 들어온다
};
export const QUEEN_FX = {
  name: 'queen', pre: 'qn', evolve: 'qnEvolve', fx: FX, objs: OBJS, shots: SHOTS,
  event(r, w, ev, add) {
    switch (ev.t) {
      case 'qnTiles': add('tiles', { ...ev, max: ev.dur + (ev.run || 0) + 0.22 }); sfx('echo', { vol: ev.kind === 'disc' ? 0.22 : 0.4, rate: ev.kind === 'wall' ? 0.8 : 1.15 }); return true;
      case 'qnLift': sfx('crack', { vol: 0.35, rate: 1.7 }); return true;
      case 'qnSpike': spk(add, ev.x, ev.y, ev.i, { flip: ev.i & 1 ? -1 : 1 }); bits(add, ev.x, ev.y, 4, 60, 100, { z: 8 }); if (ev.i % 2 === 0) sfx('crack', { vol: 0.5, rate: 1.1 + (ev.i % 5) * 0.09 }); return true;
      case 'qnWall': { const n = 6, px0 = -Math.sin(ev.a), py0 = Math.cos(ev.a); for (let i = 0; i < n; i++) { const u = (i / (n - 1) - 0.5) * 2 * ev.half, z = (i & 1 ? 5 : -2); spk(add, ev.x + px0 * u + Math.cos(ev.a) * z, ev.y + py0 * u + Math.sin(ev.a) * z * 0.7, i + 1, { dl: Math.abs(u) / ev.half * 0.05, max: 0.55, flip: i & 1 ? 1 : -1 }); } bits(add, ev.x, ev.y, 16, 130, 130, { r: 14, vx: Math.cos(ev.a) * 80, vy: Math.sin(ev.a) * 60 }); sfx('freeze', { vol: 1 }); sfx('crack', { vol: 0.9, rate: 0.8 }); return true; }
      case 'qnToss': sfx('dash', { vol: 0.6, rate: 0.9 }); bits(add, ev.x, ev.y, 5, 60, 60, { z: 40 }); return true;
      case 'qnBoom': add('shatter', { x: ev.x, y: ev.y - 4, r: ev.r + 6, max: 0.36 }); add('crack', { x: ev.x, y: ev.y, r: R(ev.r * 0.8), max: 1.6 }); bits(add, ev.x, ev.y, 18, 150, 180, { z: 14 }); sfx('freeze', { vol: 1, rate: 0.8 }); sfx('crack', { vol: 0.8, rate: 1.2 }); return true;
      case 'qnPetalPop': bits(add, ev.x, ev.y + 6, 5, 60, 50); return true;
      case 'qnLanceHit': add('shatter', { x: ev.x, y: ev.y, r: 15, max: 0.24 }); bits(add, ev.x, ev.y + 8, 7, 90, 70, { z: 8 }); sfx('crack', { vol: 0.4, rate: 1.6 }); return true;
      case 'qnSpearGo': bits(add, ev.x, ev.y + 10, 4, 50, 40, { z: 10 }); sfx('dash', { vol: 0.55, rate: 1.5 }); return true;
      case 'qnRingOut': add('star', { x: ev.x, y: ev.y - 34, q: 9, max: 0.35 }); sfx('echo', { vol: 0.7, rate: 0.8 }); return true;
      case 'qnIcicleHit': add('crack', { x: ev.x, y: ev.y, r: R(ev.r * 0.8), max: 1.4 }); bits(add, ev.x, ev.y, 7, 80, 100); sfx('crack', { vol: 0.7, rate: 0.9 }); return true;
      case 'qnIcicleBurst': add('shatter', { x: ev.x, y: ev.y - 4, r: ev.r + 4, max: 0.34 }); bits(add, ev.x, ev.y, 14, 140, 170, { z: 30 }); sfx('freeze', { vol: 0.55, rate: 1.2 }); return true;
      case 'qnCrushHit': add('clash', { ...ev, max: 0.42 }); for (let i = 0; i < 7; i++) { const y = ev.y - ev.half + (i + 0.5) * ev.half * 2 / 7; if (Math.abs(y - ev.gy) > ev.gap / 2) bits(add, ev.x, y, 6, 130, 190, { z: 22 }); } sfx('hitHeavy', { vol: 1.2, rate: 0.6 }); sfx('crack', { vol: 1, rate: 0.8 }); return true;
      case 'qnCurtsy': { const e = w.enemies.find((q) => q.def.ownKit === 'queen' && !q.dead); if (e) add('gather', { x: ev.x, y: ev.y, id: e.id, max: ev.dur + 0.1 }); sfx('echo', { vol: 0.6, rate: 1.3 }); return true; }
      case 'qnBow': add('drift', { ...ev, max: ev.dur }); sfx('echo', { vol: 0.5, rate: 0.7 }); return true;
      case 'qnStream': add('stream', { ...ev, max: ev.dur + 0.2 }); bits(add, ev.x, ev.y, 10, 70, 90, { z: 20 }); sfx('dash', { vol: 0.8, rate: 1.3 }); return true;
      case 'qnForm': leaves(add, ev.x, ev.y, 7, 70, 40, { z: 16 }); bits(add, ev.x, ev.y, 8, 90, 80, { z: 18 }); add('star', { x: ev.x, y: ev.y - 26, q: 10, max: 0.28 }); sfx('freeze', { vol: 0.5, rate: 1.4 }); return true;
      case 'qnSkate': { const L = r.kfx?.queen || []; let f = L.find((q) => q.k === 'skate' && q.id === ev.id); if (!f) f = add('skate', { id: ev.id, x: ev.x, y: ev.y, P: [], max: 0.5 }); const q = f.P[f.P.length - 1]; f.P.push({ x: ev.x, y: ev.y + 3, t: w.t, brk: !q || Math.hypot(q.x - ev.x, q.y - 3 - ev.y) > 26 }); if (ev.spray) { bits(add, ev.x, ev.y + 2, 7, 60, 60, { z: 1, vx: ev.vx, vy: ev.vy }); sfx('dash', { vol: 0.4, rate: 1.7 }); } return true; }
      case 'qnEvolve': add('shatter', { x: ev.x, y: ev.y - 14, r: 60, max: 0.42 }); add('crack', { x: ev.x, y: ev.y, r: 46, max: 2.2 }); leaves(add, ev.x, ev.y, 26, 190, 70, { z: 14 }); bits(add, ev.x, ev.y, 30, 210, 230, { z: 14 }); sfx('freeze', { vol: 1.2, rate: 0.6 }); sfx('crack', { vol: 1.1, rate: 0.7 }); return true;
      case 'qnMirrorRise': case 'qnFanTele': case 'qnMirrorAim': case 'qnMirrorShot': case 'qnMirrorBreak': case 'qnSeed': case 'qnFlake': case 'qnFrozen': case 'qnDaze': return true; // 고르지 않는 기술
      case 'qnBloom': add('shatter', { x: ev.x, y: ev.y, r: ev.r + 8, max: 0.32 }); return true;
      case 'qnChandHit': add('shatter', { x: ev.x, y: ev.y, r: ev.r + 14, max: 0.45 }); bits(add, ev.x, ev.y, 38, 190, 260, { r: 18 }); return true;
    }
    return false;
  },
};

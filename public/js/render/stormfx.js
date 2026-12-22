// 55층 폭풍 새 이펙트 (sim/storm.js 의 'sb…' 사건 · k2Objs 의 sb 물건) — 2026-12-22 새 몸(u_stormBird3)에 맞춰 다시 그림
// 재료: 번개 어린 칼깃 · 금빛 갈래 번개 · 먹구름 회오리 · 천둥 알 · 발톱 자국 · 찢긴 먹구름 띠 (도트는 tools/fx_bird.py)
import { R, TAU, hs, px, blob, spr, pixels, dith, ditherShape } from './fxkit.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { sfx } from '../audio.js';
const N = ['#0b0e1e', '#26304f', '#3c4a70', '#5d6f98', '#a8bcd4', '#ffffff'], Y = ['#7a4a10', '#e0a030', '#ffe46a', '#fffbd0', '#ffffff'], B = ['#1e4480', '#3f9be0', '#8fe0ff', '#eaffff'];
const boss = (w, id) => w.enemies.find((e) => e.id === id && !e.dead);
const lift = (e) => e.y - 34 - (e.jumpH || 0); // 몸 가운데 높이
const dirI = (a) => ((R(a / TAU * 16) % 16) + 16) % 16;
// 칼깃 한 장 (어느 쪽이든 16방향)
const fthr = (g, x, y, a, al = 1) => spr(g, 'sb_fth', dirI(a), x, y, 22, 22, { a: al });
// 갈래 번개: 굵기가 들쭉날쭉하고 옆가지가 갈라진다
function bolt(g, x0, y0, x1, y1, sd, a = 1, wd = 2.6) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, R(L / 11)), ux = (x1 - x0) / (L || 1), uy = (y1 - y0) / (L || 1), P = [];
  for (let i = 0; i <= n; i++) { const v = i / n, o = i && i < n ? (hs(i, sd) - 0.5) * 19 : 0; P.push([x0 + ux * L * v - uy * o, y0 + uy * L * v + ux * o]); }
  for (const [c, s] of [[Y[0], 1.9], [Y[1], 1.3], [Y[3], 0.6]]) for (let i = 1; i <= n; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay) || 1, h = wd * s * (0.7 + 0.6 * hs(i, sd + 3)), nx = -(by - ay) / l * h, ny = (bx - ax) / l * h;
    ditherShape(g, (q) => [[ax + nx * q, ay + ny * q], [bx + nx * 0.6 * q, by + ny * 0.6 * q], [bx - nx * 0.6 * q, by - ny * 0.6 * q], [ax - nx * q, ay - ny * q]], c, a, 1.08);
    if (i % 3 === 1 && i < n && wd > 1.2 && s !== 1.9) { const d = hs(i, sd + 9) > 0.5 ? 1 : -1, z = 9 + 10 * hs(i, sd + 7); ditherShape(g, () => [[bx - ny * 0.4, by + nx * 0.4], [bx + (ux * 0.7 - uy * d) * z, by + (uy * 0.7 + ux * d) * z], [bx + ny * 0.5, by - nx * 0.5]], c, a, 1); } }
}
// 바람 결: 양 끝이 가늘고 한쪽 끝이 갈고리로 말린다
function gale(g, x, y, a, L, wd, curl, al, c) { const co = Math.cos(a), s = Math.sin(a), n = 13; ditherShape(g, (q) => { const A = [], D = []; for (let i = 0; i <= n; i++) { const v = i / n, th = v > 0.62 ? (v - 0.62) * 6.4 * curl : 0, u = v > 0.62 ? 0.62 + Math.sin(Math.abs(th)) * 0.13 : v, o = v > 0.62 ? (1 - Math.cos(th)) * 0.13 * L * Math.sign(curl) : 0, h = wd * Math.abs(Math.sin(Math.PI * (0.06 + v * 0.9))) ** 0.8 * q, X = x + co * L * u - s * o, Q = y + (s * L * u + co * o) * 0.8; A.push([X - s * h, Q + co * h]); D.push([X + s * h, Q - co * h]); } return A.concat(D.reverse()); }, c, al, 1.3); }
// 예고: 땅에 박히는 작은 깃 자국이 하나씩 번쩍인다
const nick = (g, x, y, a, on, al) => { const c = Math.cos(a), s = Math.sin(a) * 0.8; ditherShape(g, () => [[x + c * 6, y + s * 6], [x - s * 2.6, y + c * 2.6], [x - c * 6, y - s * 6], [x + s * 1.4, y - c * 1.4]], on ? Y[2] : N[4], al, 1); };
const ringN = (g, x, y, r, u, al, n = 12, t = 0) => { for (let i = 0; i < n; i++) { const b = i / n * TAU + t; nick(g, x + Math.cos(b) * r, y + Math.sin(b) * r * GY, b + 2.2, i / n < u, al); } };
// 흩날리는 깃
const plumes = (add, x, y, n, sp, up = 30) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.8); add('plume', { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - up, sp: (Math.random() - 0.5) * 9, a0: a, sm: i % 5 > 0, max: 0.7 + Math.random() * 0.7 }); } };
const sparks = (add, x, y, n, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.8); add('spark', { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, max: 0.25 + Math.random() * 0.3 }); } };
// 찢어진 초승 바람칼 (날갯짓 한 번이 남기는 것)
const blade = (g, x, y, a, r, arc, h, c, al, sq = GY) => ditherShape(g, (q) => { const O = [], I = [], n = 22; for (let i = 0; i <= n; i++) { const v = i / n, th = a + arc * (v - 0.5), z = h * Math.abs(Math.sin(Math.PI * v)) ** 0.6 * q, t = (i % 4) * 1.5; O.push([x + Math.cos(th) * (r + z * 0.35), y + Math.sin(th) * (r + z * 0.35) * sq]); I.push([x + Math.cos(th) * (r - z - t), y + Math.sin(th) * (r - z - t) * sq]); } return O.concat(I.reverse()); }, c, al, 1.3);

const FX = {
  plume: { d(r, g, w, f, k, u, dt) { f.vx *= 1 - 2.4 * dt; f.vy += (26 - f.vy) * 2.2 * dt; f.x += (f.vx + 14 * Math.sin(f.t * 6 + f.seed)) * dt; f.y += f.vy * dt; const a = f.a0 + f.sp * u; if (!f.sm) fthr(g, f.x, f.y, a, Math.min(1, k * 3)); else { const c = Math.cos(a) * 5, s = Math.sin(a) * 4; ditherShape(g, () => [[f.x - c, f.y - s], [f.x + s * 0.5, f.y - c * 0.5], [f.x + c, f.y + s], [f.x - s * 0.4, f.y + c * 0.4]], hs(f.seed) > 0.5 ? N[3] : N[2], Math.min(1, k * 3), 1); px(g, f.x + c, f.y + s, B[2], Math.min(1, k * 3)); } } },
  spark: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; px(g, f.x, f.y, k > 0.5 ? Y[3] : Y[1], 1, 2); px(g, f.x - f.vx * 0.03, f.y - f.vy * 0.03, Y[2], k); } },
  // 돌진 길: 바람 결이 앞으로 흐르고 가장자리 깃 자국이 차례로 켜진다
  lane: { g: true, d(r, g, w, f, k, u) { const al = Math.min(1, u * 7), c = Math.cos(f.a), s = Math.sin(f.a), n = Math.max(2, R(f.len / 17)); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const d = f.len * i / n; nick(g, f.x + c * d - s * f.w / 2 * e, f.y + s * d + c * f.w / 2 * e, f.a + e * 0.35, i / n < u * 1.2, al); } for (let i = 0; i < n * 0.6; i++) { const v = (w.t * 1.7 + hs(i, 2)) % 1, o = (hs(i, 3) - 0.5) * f.w * 0.6; gale(g, f.x + c * f.len * v * 0.82 - s * o, f.y + s * f.len * v * 0.82 + c * o, f.a, 30, 1.8, hs(i, 4) > 0.5 ? 1 : -1, al * Math.sin(Math.PI * v) * 0.8, N[4]); } } },
  gather: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const s = R(w.t * 18); for (let i = 0; i < 3; i++) { const b = hs(i, s) * TAU, d = 40 * (1 - u * 0.5); bolt(g, e.x + Math.cos(b) * d, lift(e) + Math.sin(b) * d * 0.8, e.x, lift(e), s + i, 1, 0.8 + u); } } },
  // 돌진 자취: 갈라진 공기 두 줄 · 사이에 번개
  trail: { d(r, g, w, f, k, u) { const y = f.y - 26 - (f.h || 0), c = Math.cos(f.a), s = Math.sin(f.a); for (const e of [-1, 1]) gale(g, f.x - s * e * (8 + 9 * u) - c * 10, y + c * e * (7 + 7 * u) - s * 10, f.a + Math.PI - e * 0.18, 34, 2.8 * k + 0.5, e, k, e > 0 ? N[4] : B[1]); if (f.seed % 3 === 0) bolt(g, f.x, y, f.x - c * 26, y - s * 26, f.seed, k, 1.4); } },
  halt: { d(r, g, w, f, k, u) { const y = f.y - 22; for (let i = 0; i < 6; i++) gale(g, f.x + Math.cos(f.a) * 8, y + Math.sin(f.a) * 8, f.a + (i - 2.5) * 0.5, 22 + 26 * u, 3 * k, i % 2 ? 1 : -1, Math.min(1, k * 2), i % 2 ? N[4] : N[3]); } },
  // 날개에 바람을 모은다: 날개 끝으로 빨려 드는 결
  wing: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const z = f.big ? 1.3 : 1; for (let i = 0; i < 8; i++) { const v = 1 - ((w.t * 2 + i / 8) % 1), sd = i % 2 ? 1 : -1, b = (sd > 0 ? -0.4 : Math.PI + 0.4) + (hs(i, 2) - 0.5) * 1.6; gale(g, e.x + sd * 22 + Math.cos(b) * 42 * v * z, lift(e) - 10 + Math.sin(b) * 36 * v * z, b + Math.PI, 18, 1.8 * z, sd, Math.min(1, u * 5) * (1 - v * 0.7), i % 3 ? N[4] : B[2]); } } },
  flap: { d(r, g, w, f, k, u) { const y = f.y - 14; for (const [c, h, o] of [[N[1], 15, 0], [B[1], 10, 1], [N[5], 4, 2]]) blade(g, f.x, y, f.a, 26 + 40 * u + o, 1.7, h * k + 1, c, Math.min(1, k * 2.4), 0.8); } },
  // 깃털 비: 그 자리로 떨어지는 칼깃과 짙어지는 그림자
  rainTele: { g: true, d(r, g, w, f, k, u) { ditherShape(g, blob(f.x, f.y, f.r * (0.3 + 0.6 * u), f.seed, GY, 10, 0.3), N[0], 0.2 + 0.4 * u, 1.25); ringN(g, f.x, f.y, f.r, u, Math.min(1, u * 6), 6, f.seed); } },
  rainDrop: { d(r, g, w, f, k, u) { const v = Math.max(0, (u - 0.72) / 0.28); if (v <= 0) return; const h = 190 * (1 - v * v); fthr(g, f.x - h * 0.16, f.y - 12 - h, Math.PI / 2 + 0.16); for (let i = 1; i < 4; i++) px(g, f.x - (h + i * 12) * 0.16, f.y - 24 - h - i * 9, B[2], 1 - i * 0.25, 2); } },
  stuck: { s: true, d(r, g, w, f, k, u) { spr(g, 'sb_stk', u < 0.12 ? w.t * 24 : 0, f.x, f.y, 18, 40, { a: Math.min(1, k * 4), flip: f.seed % 2 ? 1 : -1 }); } },
  crack: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + f.seed, L = f.r * (0.7 + 0.6 * hs(i, f.seed)); ditherShape(g, () => [[f.x - Math.sin(b) * 1.8, f.y + Math.cos(b) * 1.4], [f.x + Math.cos(b + 0.2) * L * 0.55, f.y + Math.sin(b + 0.2) * L * 0.55 * GY], [f.x + Math.cos(b) * L, f.y + Math.sin(b) * L * GY], [f.x + Math.cos(b - 0.15) * L * 0.5, f.y + Math.sin(b - 0.15) * L * 0.5 * GY + 2]], N[0], Math.min(0.75, k * 2), 1); } } },
  gustTele: { g: true, d(r, g, w, f, k, u) { const al = Math.min(1, u * 6); for (const s of [-1, 1]) for (let i = 1; i < 9; i++) { const b = f.ang + s * f.arc / 2, d = f.r * i / 8.5; nick(g, f.x + Math.cos(b) * d, f.y + Math.sin(b) * d * GY, b, i / 9 < u, al); } for (let i = 0; i < 7; i++) { const b = f.ang + f.arc * (i / 6 - 0.5) * 0.86; nick(g, f.x + Math.cos(b) * f.r, f.y + Math.sin(b) * f.r * GY, b + 1.57, u > 0.8, al); } } },
  // 돌풍: 겹겹의 바람 날이 부챗살로 밀려 나간다
  gust: { d(r, g, w, f, k, u) { for (let j = 0; j < 4; j++) { const v = u * 1.35 - j * 0.13; if (v <= 0 || v > 1.05) continue; const d = 14 + (f.r - 10) * v, al = Math.min(1, (1.1 - v) * 3); blade(g, f.x, f.y - 14, f.ang, d, f.arc * 1.05, 17 - j * 2, N[2], al); blade(g, f.x, f.y - 14, f.ang, d + 2, f.arc, 8 - j, N[4], al); blade(g, f.x, f.y - 14, f.ang, d + 3, f.arc * 0.75, 2.2, N[5], al); } for (let i = 0; i < 6; i++) { const b = f.ang + (i / 5 - 0.5) * f.arc * 0.9, d = 20 + f.r * 0.75 * Math.min(1, u * 1.3) * (0.7 + 0.4 * hs(i, 3)); gale(g, f.x + Math.cos(b) * d, f.y - 14 + Math.sin(b) * d * GY, b, 34, 2.2, i % 2 ? 1 : -1, Math.min(1, k * 2), B[2]); } } },
  // 번개를 부른다: 볏에서 하늘로 치솟는 번개
  call: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const s = f.seed + R(w.t * 15), h = r.bossTip?.(e) || { x: e.x, y: lift(e) - 20 }; bolt(g, h.x, h.y - 4, h.x + (hs(s) - 0.5) * 50, h.y - 130, s, Math.min(1, k * 4), 1.6 + u * 1.4); for (const q of [-1, 1]) bolt(g, e.x + q * 40, lift(e) - 26, h.x, h.y - 6, s + q + 4, 1, 1); } },
  boltTele: { g: true, d(r, g, w, f, k, u) { ditherShape(g, blob(f.x, f.y, f.r * (0.4 + 0.5 * u), f.seed, GY, 12, 0.3), Y[0], 0.45, 1.25); ringN(g, f.x, f.y, f.r, u, Math.min(1, u * 6), 9, w.t); if (u > 0.5) { const s = R(w.t * 20); for (let i = 0; i < 3; i++) { const b = hs(i, s) * TAU; bolt(g, f.x, f.y, f.x + Math.cos(b) * f.r * 0.9, f.y + Math.sin(b) * f.r * 0.55, s + i, 1, 0.8); } } } },
  bolt: { d(r, g, w, f, k, u) { const s = f.seed + R(u * 5) * 3, a = Math.min(1, k * 2); if (u < 0.65) { bolt(g, f.x + (hs(f.seed, 2) - 0.5) * 70, f.y - 190, f.x, f.y, s, a, 4.6); bolt(g, f.x + (hs(f.seed, 4) - 0.5) * 60, f.y - 120, f.x, f.y - 20, s + 7, a, 1.6); } for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + f.seed, d = f.r * (0.35 + 0.8 * u), z = 13 * k + 2; ditherShape(g, () => [[f.x + Math.cos(b - 0.22) * d, f.y + Math.sin(b - 0.22) * d * GY], [f.x + Math.cos(b) * (d + z), f.y + Math.sin(b) * (d + z) * GY - z * 0.8], [f.x + Math.cos(b + 0.22) * d, f.y + Math.sin(b + 0.22) * d * GY]], i % 2 ? Y[2] : Y[3], a, 1.1); } } },
  scorch: { g: true, d(r, g, w, f, k) { ditherShape(g, blob(f.x, f.y, f.r, f.seed, GY, 14, 0.5), N[0], Math.min(0.6, k), 1.3); for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + f.seed; if (k > 0.45) bolt(g, f.x, f.y, f.x + Math.cos(b) * f.r * 1.5, f.y + Math.sin(b) * f.r * 1.5 * GY, f.seed + i, (k - 0.45) * 1.8, 0.8); } } },
  // 급강하: 위에서 본 새 그림자가 커지고 · 내리꽂히면 발톱 자국 넷이 땅을 찢는다
  diveTele: { g: true, d(r, g, w, f, k, u) { const s = 0.5 + 0.75 * u, P = [[0, -13], [4, -8], [16, -10], [30, -2], [34, 6], [22, 3], [10, 3], [5, 8], [7, 17], [0, 14], [-7, 17], [-5, 8], [-10, 3], [-22, 3], [-34, 6], [-30, -2], [-16, -10], [-4, -8]]; ditherShape(g, (q) => P.map(([a, b]) => [f.x + a * s * q, f.y + b * s * q * 0.7]), N[0], 0.25 + 0.45 * u, 1.2); ringN(g, f.x, f.y, f.r, u, Math.min(1, u * 6), 14); } },
  rise: { d(r, g, w, f, k, u) { for (let i = 0; i < 7; i++) { const b = i / 7 * TAU; gale(g, f.x + Math.cos(b) * 16, f.y - 4 + Math.sin(b) * 8, b, 20 + 26 * u, 3 * k, i % 2 ? 1 : -1, Math.min(1, k * 2), i % 2 ? N[4] : N[3]); } } },
  talon: { g: true, d(r, g, w, f, k, u) { const al = Math.min(1, k * 2.5); for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 13, L = f.r * (1.05 - Math.abs(i - 1.5) * 0.18), v = Math.min(1, u * 9); for (const [c, h] of [[N[0], 4.6], [Y[1], k > 0.6 ? 1.8 : 0]]) if (h) ditherShape(g, (q) => { const A = [], D = []; for (let j = 0; j <= 9; j++) { const t = j / 9 * v, z = h * Math.abs(Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.03))) ** 0.7 * q, x = f.x + o + 7 * Math.sin(t * 2.6) * (i < 2 ? -1 : 1) + (j % 2) * 1.6, y = f.y + (t * 2 - 1) * L * GY; A.push([x - z, y]); D.push([x + z, y]); } return A.concat(D.reverse()); }, c, al, 1.1); } } },
  slam: { s: true, sy: 6, d(r, g, w, f, k, u) { for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + 0.2, d = f.r * (0.4 + 0.75 * u), q = Math.sin(Math.PI * Math.min(1, u + 0.15)); gale(g, f.x + Math.cos(b) * d, f.y + Math.sin(b) * d * GY - 8 * q, b - 0.4, 28 * q + 6, 4 * k + 1, Math.cos(b) > 0 ? -1.2 : 1.2, Math.min(1, k * 2.4), i % 3 ? N[4] : N[3]); } } },
  // 사라짐 · 나타남: 깃이 되어 흩어지고 모인다
  scatter: { d(r, g, w, f, k, u) { const v = f.back ? 1 - u : u; for (let i = 0; i < 16; i++) { const b = i * 2.4 + v * 3, d = (12 + 5 * (i % 5)) + 70 * v * (0.5 + hs(i, 2)); fthr(g, f.x + Math.cos(b) * d, f.y - 30 - v * 20 + Math.sin(b) * d * 0.7, b + 1.2, Math.min(1, (1 - v) * 2.4)); } } },
  toss: { d(r, g, w, f, k, u) { const x = f.x + (f.tx - f.x) * u, y = f.y - 16 + (f.ty - f.y + 16) * u - Math.sin(Math.PI * u) * 46; fthr(g, x, y, u * 9 + f.seed); } },
  snap: { d(r, g, w, f, k, u) { const s = f.seed + R(u * 6); for (let i = 0; i < 6; i++) { const b = i / 6 * TAU; bolt(g, f.x, f.y - 8, f.x + Math.cos(b) * (16 + 18 * u), f.y - 8 + Math.sin(b) * (12 + 12 * u), s + i, Math.min(1, k * 2), 1.7); } } },
  // 폭풍 고리 예고: 새 둘레에서 안으로 감겨 드는 바람
  ringTele: { g: true, d(r, g, w, f, k, u) { const al = Math.min(1, u * 6); for (let i = 0; i < 11; i++) { const v = 1 - ((u * 1.6 + i / 11) % 1), b = i * 2.4 - v * 2; gale(g, f.x + Math.cos(b) * f.r * v, f.y + Math.sin(b) * f.r * v * GY, b + 2.4, 24, 2.4, 1, al * (1 - v * 0.6), i % 2 ? N[4] : N[3]); } ringN(g, f.x, f.y, f.r, u, al, 18); } },
  // 천둥 울음: 부리에서 터지는 톱니 소리 결
  hush: { g: true, d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; ringN(g, e.x, e.y, f.r, u, Math.min(1, u * 5), 16); const s = R(w.t * 18); for (let i = 0; i < 4; i++) { const b = hs(i, s) * TAU; bolt(g, e.x + Math.cos(b) * f.r * 0.9, e.y + Math.sin(b) * f.r * 0.9 * GY, e.x + Math.cos(b + 0.3) * f.r * 0.5, e.y + Math.sin(b + 0.3) * f.r * 0.5 * GY, s + i, u, 0.9); } } },
  cry: { d(r, g, w, f, k, u) { for (let j = 0; j < 3; j++) { const v = u * 1.4 - j * 0.18; if (v <= 0 || v > 1) continue; const rr = 10 + f.r * v, al = Math.min(1, (1 - v) * 3); for (const [c, h] of [[Y[0], 7], [Y[2], 4], [Y[4], 1.5]]) ditherShape(g, (q) => { const O = [], I = [], n = 60; for (let i = 0; i <= n; i++) { const b = i / n * TAU, z = (i % 2 ? 5.5 : -3.5) + 4 * Math.sin(b * 5 + j), e = h * (1 - v * 0.6) * q; O.push([f.x + Math.cos(b) * (rr + z + e), f.y - 12 + Math.sin(b) * (rr + z + e) * 0.7]); I.push([f.x + Math.cos(b) * (rr + z - e), f.y - 12 + Math.sin(b) * (rr + z - e) * 0.7]); } return O.concat(I.reverse()); }, c, al, 1.15); } } },
  chainTele: { g: true, d(r, g, w, f, k, u) { for (let i = 0; i < 3; i++) { const p = f.pts[i], q = f.pts[(i + 1) % 3], L = Math.hypot(q.x - p.x, q.y - p.y), n = R(L / 15), a = Math.atan2(q.y - p.y, q.x - p.x); ringN(g, p.x, p.y, 10, u, 1, 6, w.t * 2); for (let j = 1; j < n; j++) nick(g, p.x + (q.x - p.x) * j / n, p.y + (q.y - p.y) * j / n, a, j / n < u, Math.min(1, u * 5)); } } },
  spike: { s: true, d(r, g, w, f, k, u) { const v = Math.min(1, u * 1.8); if (v < 1) fthr(g, f.x, f.y - 12 - 150 * (1 - v * v), Math.PI / 2); else spr(g, 'sb_stk', w.t * 20, f.x, f.y, 18, 40); } },
  eyeTele: { g: true, d(r, g, w, f, k, u) { const al = Math.min(1, u * 5); ringN(g, f.x, f.y, f.r0, u, al, 12, -w.t); ringN(g, f.x, f.y, f.r1, u, al, 30, w.t * 0.4); for (let i = 0; i < 16; i++) { const b = i / 16 * TAU + w.t * (1 + u * 2), d = f.r0 + (f.r1 - f.r0) * hs(i, 5); gale(g, f.x + Math.cos(b) * d, f.y + Math.sin(b) * d * GY, b + 1.57, 34, 2.4, 1, al * 0.8, i % 2 ? N[3] : N[4]); } } },
  brood: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const s = R(w.t * 14); for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + w.t * 3; bolt(g, e.x + Math.cos(b) * 30 * (1 - u * 0.6), e.y - 6 + Math.sin(b) * 16 * (1 - u * 0.6), e.x, e.y - 10, s + i, 1, 1 + u); } } },
  shell: { d(r, g, w, f, k, u) { for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + f.seed, d = 6 + 34 * u * (0.6 + hs(i, 2)), x = f.x + Math.cos(b) * d, y = f.y - 10 + Math.sin(b) * d * 0.6 + 40 * u * u - 14 * u, z = 4.6 * (0.7 + hs(i, 3) * 0.6), t = b + u * 6; ditherShape(g, () => [0, 1.9, 3.6].map((q) => [x + Math.cos(t + q) * z, y + Math.sin(t + q) * z]), i % 2 ? N[2] : N[3], Math.min(1, k * 3), 1); px(g, x, y, Y[2], k); } } },
  blast: { d(r, g, w, f, k, u) { const s = f.seed + R(u * 6), al = Math.min(1, k * 2.2); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + f.seed; bolt(g, f.x, f.y - 8, f.x + Math.cos(b) * f.r * Math.min(1, 0.4 + u * 2), f.y - 8 + Math.sin(b) * f.r * GY * Math.min(1, 0.4 + u * 2), s + i, al, 2.6 * k + 0.8); } if (u < 0.6) bolt(g, f.x, f.y, f.x + (hs(f.seed) - 0.5) * 40, f.y - 180, s + 20, al, 4); } },
  daze: { d(r, g, w, f, k) { const e = boss(w, f.id); if (!e || e.mv?.k !== 'dazed') return; for (let i = 0; i < 5; i++) { const b = w.t * 3.4 + i * TAU / 5; fthr(g, e.x + e.dir * 4 + Math.cos(b) * 21, lift(e) - 24 + Math.sin(b) * 6, b + 1.6, Math.min(1, k * 6)); } } },
  evolve: { d(r, g, w, f, k, u) { const e = boss(w, f.id) || f, al = Math.min(1, k * 3, u * 6), s = R(w.t * 14), y = e.y - 36; for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + hs(i, s) * 0.6; bolt(g, e.x, y, e.x + Math.cos(b) * (60 + 50 * u), y + Math.sin(b) * (46 + 34 * u), s + i, al, 2.8); } for (let i = 0; i < 14; i++) { const b = i / 14 * TAU + u * 5, d = 30 + 60 * u; fthr(g, e.x + Math.cos(b) * d, y + Math.sin(b) * d * 0.7, b + 0.7, al); } } },
};
const OBJS = {
  sbTwister: { g(r, g, w, o) { for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + o.el * 5; gale(g, o.x + Math.cos(b) * 24, o.y + Math.sin(b) * 24 * GY, b + 1.9, 22, 2.2, 1, Math.min(1, o.t * 2), i % 2 ? N[4] : N[2]); } }, s(r, g, w, o) { const q = Math.min(1, o.el * 2.6, o.t * 2.2); spr(g, 'sb_twi', o.el * 13 + o.seed, o.x, o.y + 6, 50, 118, { a: Math.min(1, o.t * 2.4), h: R(127 * q) }); } },
  sbTrap: { g(r, g, w, o) { ringN(g, o.x, o.y, 14, (Math.sin(w.t * 5 + o.seed) + 1) / 2, Math.min(1, o.t * 2), 7, o.seed); }, s(r, g, w, o) { const q = Math.sin(w.t * 9 + o.seed * 2) > 0.8; spr(g, 'sb_stk', q ? w.t * 24 : 0, o.x, o.y, 18, 40, { a: Math.min(1, o.t * 2) }); if (q) bolt(g, o.x, o.y - 26, o.x + (hs(o.seed, R(w.t * 20)) - 0.5) * 24, o.y, R(w.t * 20), 1, 0.9); } },
  // 폭풍 고리: 칼깃이 줄지어 도는 바람 고리가 퍼진다 (뒤쪽 반은 몸 뒤)
  sbRing: { g(r, g, w, o) { const al = Math.min(1, o.t * 8); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + o.el * 3; blade(g, o.x, o.y, b, o.r, 0.8, 11, i % 2 ? N[3] : N[4], al); } }, slices: (o) => [o.y - o.r * GY * 0.6, o.y + o.r * GY * 0.6], s(r, g, w, o, y) { const bk = y < o.y, n = 16; for (let i = 0; i < n; i++) { const b = i / n * TAU + o.el * 5; if ((Math.sin(b) < 0) === bk) fthr(g, o.x + Math.cos(b) * o.r, o.y - 9 + Math.sin(b) * o.r * GY, b + 1.3, Math.min(1, o.t * 8)); } } },
  sbChain: { a(r, g, w, o) { const s = R(w.t * 14), al = Math.min(1, o.t * 5); for (let i = 0; i < 3; i++) { const p = o.pts[i], q = o.pts[(i + 1) % 3]; bolt(g, p.x, p.y - 12, q.x, q.y - 12, s + i * 5, al, 3); bolt(g, p.x, p.y - 12, q.x, q.y - 12, s + i * 5 + 2, al * 0.8, 1); } }, slices: (o) => o.pts.map((p) => p.y), s(r, g, w, o, y) { const p = o.pts.find((q) => q.y === y); if (p) spr(g, 'sb_stk', w.t * 20, p.x, p.y, 18, 40); } },
  // 폭풍의 눈: 먹구름 띠가 겹겹이 돈다 · 가운데는 비어 있다
  sbEye: { g(r, g, w, o) { const al = Math.min(1, o.t * 1.6, o.el * 2.4), c = pixels('sbEye', 344, 210, (x, y) => { const X = x - 172, V = (y - 105) / GY, d = Math.hypot(X, V), b = Math.atan2(V, X); if (d < 45 || d > 168) return null; const e = Math.min(1, (d - 45) / 12, (168 - d) / 22), z = Math.sin(b * 5 + d * 0.085) + 0.5 * Math.sin(b * 9 - d * 0.16); return dith(x, y, e * (0.55 + 0.22 * z)) ? [z > 0.75 ? N[3] : z > 0 ? N[2] : N[1], 1] : null; }); g.globalAlpha = al * 0.85; g.drawImage(c, R(o.x - 172), R(o.y - 105)); g.globalAlpha = 1; for (let i = 0; i < 16; i++) { const b = i / 16 * TAU + o.el * (2.4 - (i % 3) * 0.4), d = 58 + (i * 37 % 98); gale(g, o.x + Math.cos(b) * d, o.y + Math.sin(b) * d * GY, b + 1.7, 38, 2.6, 1, al, i % 4 ? N[4] : B[2]); } },
    slices: (o) => [-0.9, -0.45, 0.45, 0.9].map((v) => o.y + v * 118 * GY), s(r, g, w, o, y) { const al = Math.min(1, o.t * 1.6, o.el * 2.4), v = (y - o.y) / (118 * GY); for (let i = 0; i < 16; i++) { const b = i / 16 * TAU + o.el * 1.7, q = Math.sin(b); if ((q < 0) !== (v < 0) || (Math.abs(q) > 0.7) !== (Math.abs(v) > 0.7)) continue; const d = 128 + 26 * hs(i, 4); spr(g, 'sb_cld', i + w.t * 5, o.x + Math.cos(b) * d, o.y + q * d * GY - 10, 36, 28, { a: al, flip: i % 2 ? 1 : -1 }); } if (v > 0.7 && Math.sin(o.el * 7) > 0.6) { const s = R(o.el * 7), b = hs(s) * TAU, d = 60 + 90 * hs(s, 2); bolt(g, o.x + Math.cos(b) * d + 20, o.y + Math.sin(b) * d * GY - 90, o.x + Math.cos(b) * d, o.y + Math.sin(b) * d * GY, s + R(w.t * 15), al, 2.4); } } },
  // 천둥 알: 금이 갈수록 빠르게 떨고 번개가 샌다
  sbEgg: { g(r, g, w, o) { const u = Math.min(1, o.el / o.life); if (u > 0.35) ringN(g, o.x, o.y, o.r, (u - 0.35) / 0.65, Math.min(1, (u - 0.35) * 5), 16); }, s(r, g, w, o) { const u = Math.min(1, o.el / o.life), sh = u > 0.5 ? R(Math.sin(w.t * (30 + 30 * u)) * 1.4 * u) : 0; spr(g, 'sb_egg', Math.min(3, Math.floor(u * 4)), o.x + sh, o.y + 6, 26, 44); if (hs(R(w.t * 12), o.seed) < u) { const s = R(w.t * 18) + o.seed, b = hs(s) * TAU; bolt(g, o.x, o.y - 10, o.x + Math.cos(b) * (16 + 18 * u), o.y - 12 + Math.sin(b) * (14 + 10 * u), s, 1, 0.8 + u); } } },
};
const SHOTS = { sbFeather(r, g, w, pr) { const a = Math.atan2(pr.vy, pr.vx), y = pr.y - 14, c = Math.cos(a), s = Math.sin(a); gale(g, pr.x - c * 10, y - s * 10, a + Math.PI, 26, 1.8, pr.seed % 2 ? 1 : -1, 0.8, B[1]); fthr(g, pr.x, y, a); } };
export const STORM_FX = {
  name: 'storm', pre: 'sb', evolve: 'sbEvolve', fx: FX, objs: OBJS, shots: SHOTS,
  event(r, w, ev, add) {
    const T = { ...ev, max: ev.dur };
    switch (ev.t) {
      case 'sbLane': add('lane', T); return true;
      case 'sbCrouch': add('gather', T); sfx('heavySwing', { vol: 0.4, rate: 0.6 }); return true;
      case 'sbTrail': { const e = w.enemies.find((z) => z.x === ev.x && z.y === ev.y); add('trail', { ...ev, h: e?.jumpH || 0, max: 0.32 }); if (Math.random() < 0.25) plumes(add, ev.x, ev.y - 26, 1, 20, 6); return true; }
      case 'sbDashEnd': plumes(add, ev.x, ev.y - 24, 5, 70); add('halt', { ...ev, max: 0.4 }); sfx('hit', { vol: 0.4, rate: 0.7 }); return true;
      case 'sbWing': add('wing', T); return true;
      case 'sbFlap': plumes(add, ev.x, ev.y - 14, 4, 60); add('flap', { ...ev, max: 0.35 }); sfx('heavySwing', { vol: 0.6, rate: 1.3 }); return true;
      case 'sbRainTele': add('rainTele', T); add('rainDrop', T); return true;
      case 'sbRainHit': add('crack', { ...ev, r: 13, max: 1.6 }); add('stuck', { ...ev, max: 1.8 }); if (ev.seed % 3 === 0) sfx('hit', { vol: 0.3, rate: 1.4 }); return true;
      case 'sbGustTele': add('gustTele', T); return true;
      case 'sbGust': add('gust', { ...ev, max: 0.6 }); plumes(add, ev.x + Math.cos(ev.ang) * 24, ev.y - 14, 5, 130, 10); sfx('heavySwing', { vol: 0.9, rate: 0.6 }); return true;
      case 'sbCall': add('call', T); sfx('reaction', { vol: 0.5, rate: 1.4 }); return true;
      case 'sbBoltTele': add('boltTele', T); return true;
      case 'sbBolt': add('bolt', { ...ev, max: 0.4 }); add('scorch', { ...ev, r: ev.r * 0.75, max: 1.8 }); sparks(add, ev.x, ev.y, 9, 110); sfx('zap', { vol: 0.8, rate: 0.9 }); return true;
      case 'sbDiveTele': add('diveTele', T); return true;
      case 'sbLift': add('rise', { ...ev, max: 0.5 }); plumes(add, ev.x, ev.y - 20, 5, 50, 40); sfx('heavySwing', { vol: 0.6, rate: 0.8 }); return true;
      case 'sbDiveLand': add('slam', { ...ev, max: 0.5 }); add('talon', { ...ev, max: 1.8 }); plumes(add, ev.x, ev.y - 10, 7, 120, 40); sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); return true;
      case 'sbVanish': add('scatter', { ...ev, max: 0.6 }); sfx('echo', { vol: 0.6, rate: 1.4 }); return true;
      case 'sbAppear': add('scatter', { ...ev, back: true, max: 0.45 }); sfx('heavySwing', { vol: 0.6, rate: 0.5 }); return true;
      case 'sbTrapThrow': add('toss', T); return true;
      case 'sbTrapSnap': add('snap', { ...ev, max: 0.4 }); sparks(add, ev.x, ev.y - 6, 8, 80); sfx('zap', { vol: 0.7, rate: 1.4 }); return true;
      case 'sbRingTele': add('ringTele', T); return true;
      case 'sbScreechTele': add('hush', T); return true;
      case 'sbScreech': add('cry', { ...ev, y: ev.y - 14, max: 0.55 }); sparks(add, ev.x, ev.y - 20, 8, 130); sfx('reaction', { vol: 0.9, rate: 0.6 }); return true;
      case 'sbChainTele': add('chainTele', T); for (const p of ev.pts) add('spike', { x: p.x, y: p.y, max: ev.dur }); sfx('reaction', { vol: 0.4, rate: 1.7 }); return true;
      case 'sbEyeTele': add('eyeTele', T); sfx('lore', { vol: 0.8, rate: 0.8 }); return true;
      case 'sbBrood': add('brood', T); sfx('magnet', { vol: 0.5 }); return true;
      case 'sbEggLay': add('snap', { ...ev, max: 0.3 }); sfx('hit', { vol: 0.4, rate: 0.6 }); return true;
      case 'sbEggBreak': add('shell', { ...ev, max: 0.6 }); sfx('crack', { vol: 0.9, rate: 1.2 }); return true;
      case 'sbEggBlow': add('blast', { ...ev, max: 0.5 }); add('shell', { ...ev, max: 0.6 }); add('scorch', { ...ev, r: ev.r * 0.5, max: 2 }); sparks(add, ev.x, ev.y, 14, 170); sfx('zap', { vol: 1, rate: 0.6 }); sfx('hitHeavy', { vol: 0.7, rate: 0.7 }); return true;
      case 'sbDaze': add('daze', T); return true;
      case 'sbEvolve': add('evolve', { ...ev, max: 1.3 }); plumes(add, ev.x, ev.y - 34, 16, 150, 40); sfx('reaction', { vol: 1, rate: 0.5 }); sfx('zap', { vol: 0.8, rate: 0.6 }); return true;
    }
    return false;
  },
};

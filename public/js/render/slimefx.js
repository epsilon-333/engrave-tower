// 20층 슬라임 왕 이펙트 (sim/slime.js 의 'kj…' 사건 · k2Objs 의 kj 물건) — 2026-12-22 새 몸(u_slimeKing3)에 맞춰 다시 그림
// 재료: 끈적한 젤리 자락(왕관처럼 벌어진 물보라) · 늘어지는 실 · 젤리 손 · 말린 물결 · 분수 · 도는 금관 · 점액 웅덩이 (도트는 tools/fx_slime.py). 연기 구름은 쓰지 않는다
import { R, TAU, hs, px, spr, ditherShape, blob } from './fxkit.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { sfx } from '../audio.js';
import { armAt } from '../sim/slime.js';
const G = { ink: '#102014', dark: '#2c6a3a', mid: '#54a03c', hi: '#86cc4c', shine: '#d0f088' }, GO = ['#6a3c1c', '#e0a84c', '#f8d888', '#fff6d0'];
const cache = new Map();
function oval(g, x, y, rx, ry, col) { g.fillStyle = col; const ri = Math.max(1, R(ry)); for (let dy = -ri; dy <= ri; dy++) { const w = R(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((ri + 0.5) * (ri + 0.5))))); g.fillRect(R(x) - w, R(y) + dy, w * 2 + 1, 1); } }
// 점액 웅덩이 한 장: 고르지 않은 덩이 몇 개를 겹친 테 · 그늘 · 빛 · 옆에 튄 작은 덩이 (2026-12-15 사용자: 잔해가 대충)
export function puddle(r, seed) {
  const key = `p${r}|${seed}`; let c = cache.get(key); if (c) return c;
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const W = r * 3 + 8, H = r * 2 + 8; c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), cx = W / 2, cy = H / 2, lobes = [];
  for (let i = 0; i < 5; i++) { const a = rnd() * Math.PI * 2, d = r * (0.2 + rnd() * 0.45); lobes.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.45, r * (0.45 + rnd() * 0.3), r * (0.2 + rnd() * 0.12)]); }
  const drops = []; for (let i = 0; i < 4; i++) { const a = rnd() * Math.PI * 2, d = r * (1.05 + rnd() * 0.35); drops.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.45, 1 + rnd() * 1.4]); }
  for (const [x, y, rx, ry] of lobes) oval(g, x, y, rx + 1, ry + 1, G.ink);
  for (const [x, y, rr] of drops) oval(g, x, y, rr + 1, rr * 0.6 + 1, G.ink);
  for (const [x, y, rx, ry] of lobes) oval(g, x, y, rx, ry, G.dark);
  for (const [x, y, rr] of drops) oval(g, x, y, rr, rr * 0.6, G.dark);
  for (const [x, y, rx, ry] of lobes) oval(g, x - rx * 0.12, y - ry * 0.3, rx * 0.62, ry * 0.5, G.mid);
  for (const [x, y, rx, ry] of lobes.slice(0, 3)) { oval(g, x - rx * 0.35, y - ry * 0.5, rx * 0.25, Math.max(0.6, ry * 0.18), G.hi); g.fillStyle = G.shine; g.fillRect(R(x - rx * 0.45), R(y - ry * 0.6), 1, 1); }
  for (const [x, y] of drops.slice(0, 2)) { g.fillStyle = G.hi; g.fillRect(R(x) - 1, R(y) - 1, 1, 1); }
  const b = lobes[1]; g.fillStyle = G.ink; g.fillRect(R(b[0] + 2), R(b[1] - 1), 2, 1); g.fillStyle = G.hi; g.fillRect(R(b[0] + 2), R(b[1] - 2), 2, 1); // 거품 하나
  cache.set(key, c); return c;
}


const boss = (w, id) => w.enemies.find((e) => e.id === id && !e.dead);
const sz = (e) => e?.isHalf ? 0.68 : 1;
const solid = (g, pts, c, a = 1) => ditherShape(g, () => pts, c, a, 1);
// 젤리 물보라: 그려 둔 그림(작은 16 · 중간 28 · 큰 50)에서 넓이에 맞는 것 · 뒤쪽 반과 앞쪽 반을 따로 (half -1 뒤 · 1 앞 · 0 둘 다)
const SPL = [['s', 36, 32, 23], ['m', 54, 50, 40], ['b', 87, 72, 999]];
const crownSplash = (g, x, y, r, u, h, n, sd, a, half = 0) => { const [k, cx, cy] = SPL.find((z) => r < z[3]), i = Math.min(4, Math.floor(u * 5)), o = { a, flip: hs(sd, 5) < 0.5 ? -1 : 1 }; if (half <= 0) spr(g, `sl_${k}b`, i, x, y, cx, cy, o); if (half >= 0) spr(g, `sl_${k}f`, i, x, y, cx, cy, o); };
// 예고: 바닥에서 부글거리는 점액 조각이 하나씩 밝아진다
const dab = (g, x, y, r, on, a, t) => { const z = r * (1 + 0.16 * Math.sin(t)); g.globalAlpha = a; oval(g, x, y, z + 1, z * 0.6 + 1, G.ink); oval(g, x, y, z, z * 0.6, on ? G.hi : G.dark); if (on) px(g, x - 1, y - 1, G.shine, 1); g.globalAlpha = 1; };
const ringD = (g, x, y, r, u, a, n, t = 0) => { for (let i = 0; i < n; i++) { const b = i / n * TAU + t * 0.4; dab(g, x + Math.cos(b) * r, y + Math.sin(b) * r * GY, 1.8 + (i % 3) * 0.6, i / n < u, a, t * 6 + i); } };
const drops = (add, x, y, n, sp, up) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random() * 0.8); add('drop', { x, y, z: 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.55, vz: up * (0.4 + Math.random() * 0.7), q: 1 + Math.random() * 1.6, max: 0.5 + Math.random() * 0.5 }); } };
const pool = (g, x, y, r, sd, a) => { const im = puddle(Math.max(4, R(r)), (sd | 0) % 12); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height / 2)); g.globalAlpha = 1; };
// 늘어난 팔: 어깨에서 끝까지 굵어지는 젤리 · 등줄기 빛 · 끝에 뭉친 주먹
function limb(g, P, r0, r1, a) { const n = P.length - 1; for (const [c, z, o] of [[G.ink, 1.3, 0], [G.dark, 0, 0], [G.mid, -1.1, -0.8], [G.hi, -2.7, -1.8]]) { for (let i = 0; i < n; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, A = Math.max(0.5, r0 + (r1 - r0) * i / n + z), B = Math.max(0.5, r0 + (r1 - r0) * (i + 1) / n + z), nx = -(by - ay) / l, ny = (bx - ax) / l; solid(g, [[ax + nx * A, ay + ny * A + o], [bx + nx * B, by + ny * B + o], [bx - nx * B, by - ny * B + o], [ax - nx * A, ay - ny * A + o]], c, a); oval(g, bx, by + o, B, B, c); } } const [ex, ey] = P[n]; oval(g, ex, ey, r1 + 3.4, r1 + 3, G.ink); oval(g, ex, ey, r1 + 2.4, r1 + 2, G.dark); oval(g, ex - 1, ey - 1, r1 + 0.8, r1 + 0.2, G.mid); oval(g, ex - 2, ey - 2.4, r1 * 0.45, r1 * 0.35, G.shine); }

const FX = {
  drop: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz -= 420 * dt; if (f.z < 0) { f.z = 0; f.vx = f.vy = 0; } if (f.z <= 0) { g.globalAlpha = Math.min(1, k * 3); oval(g, f.x, f.y, f.q + 1.4, 1, G.dark); g.globalAlpha = 1; } else { oval(g, f.x, f.y - f.z, f.q + 1, f.q + 1, G.ink); oval(g, f.x, f.y - f.z, f.q, f.q, G.hi); } } },
  splat: { g: true, d(r, g, w, f, k) { pool(g, f.x, f.y, f.r, f.seed, Math.min(1, k * 2.5) * 0.9); } },
  // 부채꼴 예고: 점액 방울이 가장자리를 따라 맺힌다
  fan: { g: true, d(r, g, w, f, k, u) { const a = Math.min(1, u * 6), n = R(f.arc * f.r / 13); for (let i = 0; i <= n; i++) { const b = f.ang + f.arc * (i / n - 0.5); dab(g, f.x + Math.cos(b) * f.r, f.y + Math.sin(b) * f.r * GY, 2.2 + (i % 2), Math.abs(i / n - 0.5) < u * 0.6, a, w.t * 6 + i); } for (const s of [-1, 1]) for (let i = 1; i < f.r / 15; i++) { const b = f.ang + s * f.arc / 2, d = i * 15; dab(g, f.x + Math.cos(b) * d, f.y + Math.sin(b) * d * GY, 1.7, d / f.r < u * 1.2, a, w.t * 6 + i); } } },
  // 내려치기: 앞으로 터져 나가는 자락과 땅에 눌린 자국
  slam: { s: true, sy: 5, d(r, g, w, f, k, u) { const d = f.r * (0.45 + 0.12 * u); crownSplash(g, f.x + Math.cos(f.a) * d * 0.4, f.y + Math.sin(f.a) * d * 0.3, 28, u, 0, 0, f.seed, Math.min(1, k * 2.6)); for (const q of [-0.75, 0.75]) { const v = Math.max(0, u - 0.12) / 0.88; if (u > 0.12) crownSplash(g, f.x + Math.cos(f.a + q) * d, f.y + Math.sin(f.a + q) * d * GY, 16, v, 0, 0, f.seed + q, Math.min(1, k * 2.6)); } } },
  swish: { d() {} },
  spit: { d(r, g, w, f, k, u) { const a = Math.min(1, k * 2.4), z = f.big ? 1.7 : 1; for (let i = 0; i < 6; i++) { const b = f.a + (hs(i, f.seed) - 0.5) * 1.3, d = (6 + 30 * u * (0.5 + hs(i, 3))) * z, x = f.x + Math.cos(b) * d, y = f.y + Math.sin(b) * d * 0.8, l = 10 * k * z; g.globalAlpha = a; solid(g, [[x - Math.sin(b) * 2.6 * z, y + Math.cos(b) * 2.6 * z], [x + Math.cos(b) * 3 * z, y + Math.sin(b) * 3 * z], [x + Math.sin(b) * 2.6 * z, y - Math.cos(b) * 2.6 * z], [x - Math.cos(b) * l, y - Math.sin(b) * l]], i % 2 ? G.hi : G.mid, a); g.globalAlpha = 1; } } },
  // 거대 슬라임공이 머리 위에서 부푼다 (몸 그림이 밀어 올린 덩이 위)
  swell: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; for (let i = 0; i < 7; i++) { const v = (w.t * 1.8 + i / 7) % 1, b = i / 7 * TAU, d = 30 * (1 - v); oval(g, e.x + Math.cos(b) * d, e.y - 48 + Math.sin(b) * d * 0.8, 2.6 * v + 1, 2.6 * v + 1, G.ink); oval(g, e.x + Math.cos(b) * d, e.y - 48 + Math.sin(b) * d * 0.8, 2.6 * v, 2.6 * v, G.hi); } } },
  // 하늘로 뿜기: 굵은 줄기가 관을 밀어 올리며 솟는다
  spout: { s: true, sy: -1, d(r, g, w, f, k, u) { const x = f.x, y = f.y - 34; for (let i = 0; i < 5; i++) { const v = (w.t * 2.6 + i / 5) % 1; spr(g, 'sl_bal', i + R(w.t * 12), x + Math.sin(i * 2.3 + w.t * 6) * 6, y - 190 * v, 15, 22, { a: Math.min(1, k * 4) }); } } },
  fall: { g: true, d(r, g, w, f, k, u) { g.globalAlpha = 0.25 + 0.45 * u; solid(g, blob(f.x, f.y, f.r * (0.3 + 0.6 * u), f.seed, GY, 12, 0.25)(1), G.ink, 0.25 + 0.4 * u); g.globalAlpha = 1; ringD(g, f.x, f.y, f.r, u, Math.min(1, u * 6), 9, w.t); } },
  fallA: { d(r, g, w, f, k, u) { const h = 230 * (1 - u * u); if (h < 215) { for (let i = 1; i < 4; i++) { oval(g, f.x + Math.sin(i * 2 + f.seed) * 2, f.y - h - 12 - i * 9, 3.2 - i * 0.7, 3.6 - i * 0.7, G.mid); } spr(g, 'sl_bal', w.t * 14, f.x, f.y - h, 15, 22); } } },
  crown: { s: true, sy: 5, d(r, g, w, f, k, u) { crownSplash(g, f.x, f.y, f.r, u, f.h || f.r * 0.8, f.n || 9, f.seed, Math.min(1, k * 2.6)); } },
  crownB: { s: true, sy: -4, d(r, g, w, f, k, u) { crownSplash(g, f.x, f.y, f.r, u, f.h, f.n, f.seed, Math.min(1, k * 2.6), -1); } },
  crownF: { s: true, sy: 8, d(r, g, w, f, k, u) { crownSplash(g, f.x, f.y, f.r, u, f.h, f.n, f.seed, Math.min(1, k * 2.6), 1); } },
  melt: { g: true, d(r, g, w, f, k, u) { pool(g, f.x, f.y + 2, 8 + 18 * Math.min(1, u * 1.6), f.seed, Math.min(1, k * 3)); } },
  // 땅속으로 기어가는 볼록한 자국
  creep: { g: true, d(r, g, w, f, k, u) { for (let i = 0; i < 6; i++) { const v = u * 1.15 - i * 0.07; if (v < 0 || v > 1) continue; pool(g, f.x + (f.tx - f.x) * v + Math.sin(v * 14) * 4, f.y + (f.ty - f.y) * v + 2, 12 - i * 1.4, i + f.seed, 0.9); } } },
  tele: { g: true, d(r, g, w, f, k, u) { pool(g, f.x, f.y, f.r * 0.62 * Math.min(1, 0.25 + u), f.seed, 0.55); ringD(g, f.x, f.y, f.r, u, Math.min(1, u * 6), Math.max(8, R(f.r / 3.2)), w.t); if (u > 0.4) for (let i = 0; i < 4; i++) { const v = (w.t * 3 + i / 4) % 1, b = i * 2.2 + f.seed; oval(g, f.x + Math.cos(b) * f.r * 0.4, f.y + Math.sin(b) * f.r * 0.25 - v * 7, 1 + 2 * v, 1 + 2 * v, v > 0.8 ? G.shine : G.hi); } } },
  // 터짐: 몸에서 떨어져 나간 큰 조각들이 사방으로 날며 실을 끈다
  burst: { d(r, g, w, f, k, u) { const a = Math.min(1, k * 2.4); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + 0.2, d = f.r * Math.min(1.1, 0.2 + 1.2 * u) * (0.75 + 0.4 * hs(i, f.seed)), z = 26 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (0.5 + hs(i, 4)), x = f.x + Math.cos(b) * d, y = f.y - 8 - z + Math.sin(b) * d * GY, x0 = f.x + Math.cos(b) * d * 0.55, y0 = f.y - 8 - z * 0.6 + Math.sin(b) * d * 0.55 * GY; g.globalAlpha = a; solid(g, [[x0, y0], [x - Math.sin(b) * 2.4, y + Math.cos(b) * 2], [x + Math.sin(b) * 2.4, y - Math.cos(b) * 2]], G.mid, a); g.globalAlpha = 1; if (i % 3) { oval(g, x, y, 5 * k + 2.4, 4.6 * k + 2, G.ink); oval(g, x, y, 5 * k + 1.4, 4.6 * k + 1, G.mid); oval(g, x - 1, y - 1, 2 * k + 0.8, 1.6 * k + 0.5, G.shine); } else spr(g, 'sl_bal', i, x, y + 7, 15, 22, { a }); } } },
  // 빨아들이기: 바람 대신 끈적한 실이 입으로 당겨진다
  gape: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e || e.mv?.k !== 'gulp' || e.mv.ate) { f.t = 0; return; } const h = r.bossTip?.(e) || { x: e.x + e.dir * 12, y: e.y - 12 }, a = Math.min(1, u * 6); for (let i = 0; i < 11; i++) { const v = 1 - ((w.t * 1.5 + i / 11) % 1), b = f.ang + (hs(i, 3) - 0.5) * f.arc, d = 12 + (f.r - 12) * v, x = h.x + Math.cos(b) * d, y = h.y + 6 + Math.sin(b) * d * GY, l = 13 + 16 * v, c = Math.cos(b), s = Math.sin(b) * 0.8; solid(g, [[x - s * 2.6 * v - s, y + c * 2.4 * v + c], [x + c * l, y + s * l], [x + s * 2.6 * v + s, y - c * 2.4 * v - c], [x - c * 5, y - s * 5]], i % 3 ? G.hi : G.shine, a * (1 - v * 0.6)); } } },
  gapeG: { g: true, d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e || e.mv?.k !== 'gulp') { f.t = 0; return; } const a = Math.min(1, u * 6); for (const s of [-1, 1]) for (let i = 1; i < 11; i++) { const b = f.ang + s * f.arc / 2, d = f.r * i / 10; dab(g, f.x + Math.cos(b) * d, f.y + Math.sin(b) * d * GY, 1.9, (i + R(w.t * 9)) % 3 === 0, a, i); } } },
  lane: { g: true, d(r, g, w, f, k, u) { const a = Math.min(1, u * 7), c = Math.cos(f.a), s = Math.sin(f.a), n = Math.max(2, R(f.len / 16)); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const d = f.len * i / n; dab(g, f.x + c * d - s * f.w / 2 * e, f.y + s * d + c * f.w / 2 * e, 1.7 + (i % 2) * 0.7, i / n < u * 1.2, a, w.t * 6 + i); } } },
  glint: { d(r, g, w, f, k, u) { const a = Math.min(1, k * 3); for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + 0.4, d = 5 + 15 * u; solid(g, [[f.x + Math.cos(b) * (d + 7 * k), f.y + Math.sin(b) * (d + 7 * k)], [f.x + Math.cos(b + 0.3) * d, f.y + Math.sin(b + 0.3) * d], [f.x + Math.cos(b) * (d - 4 * k), f.y + Math.sin(b) * (d - 4 * k)], [f.x + Math.cos(b - 0.3) * d, f.y + Math.sin(b - 0.3) * d]], i % 2 ? GO[2] : GO[3], a); } } },
  hand: { s: true, sy: 2, d(r, g, w, f, k, u) { const i = u < 0.07 ? 0 : u < 0.14 ? 1 : u < (f.got ? 0.22 : 0.36) ? 2 : u < (f.got ? 0.28 : 0.44) ? 3 : u < 0.76 ? 4 : u < 0.88 ? 5 : 6; spr(g, 'sl_fst', i, f.x + (i === 4 ? Math.sin(w.t * 30) * 0.8 : 0), f.y, 36, 64); } },
  geyser: { s: true, sy: 3, d(r, g, w, f, k, u) { spr(g, 'sl_gys', u < 0.12 ? 0 : u < 0.22 ? 1 : u > 0.82 ? 5 : 2 + Math.floor(w.t * 12) % 3, f.x, f.y, 36, 82, { a: Math.min(1, k * 6) }); } },
  whirl: { d(r, g, w, f, k, u) { const e = boss(w, f.id); if (!e) return; const z = sz(e), a = k; for (let j = 0; j < 2; j++) { const b = f.a + j * Math.PI, d = 34 * z + 14 * u, n = 7, O = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, th = b - t * 1.5, q = 5 * z * (1 - t) * k + 0.6, D = d + t * 4; O.push([e.x + Math.cos(th) * (D + q), e.y - 9 * z + Math.sin(th) * (D + q) * GY]); I.push([e.x + Math.cos(th) * (D - q), e.y - 9 * z + Math.sin(th) * (D - q) * GY]); } solid(g, O.concat(I.reverse()), j ? G.hi : G.mid, a); } } },
  heave: { s: true, sy: 4, d(r, g, w, f, k, u) { crownSplash(g, f.x + Math.cos(f.a) * 20, f.y + Math.sin(f.a) * 14, 28, u, 0, 0, f.seed, Math.min(1, k * 2.4)); } },
  drip: { d(r, g, w, f, k, u) { spr(g, 'sl_bal', w.t * 14, f.x + (f.tx - f.x) * u, f.y + (f.ty - f.y) * u - Math.sin(u * Math.PI) * 22 + 6, 15, 22); } },
  slurp: { d(r, g, w, f, k, u) { const e = w.enemies.find((z) => z.x === f.x) || f; for (let i = 0; i < 7; i++) { const b = i / 7 * TAU, v = (u + i / 7) % 1; solid(g, [[e.x + Math.cos(b) * 26 * (1 - v), e.y - 16 - v * 26 - 3], [e.x + Math.cos(b) * 26 * (1 - v) + 2.6, e.y - 16 - v * 26], [e.x + Math.cos(b) * 26 * (1 - v), e.y - 16 - v * 26 + 3], [e.x + Math.cos(b) * 26 * (1 - v) - 2.6, e.y - 16 - v * 26]], G.shine, Math.min(1, k * 2)); } } },
  bump: { d(r, g, w, f, k, u) { const a = Math.min(1, k * 2.4), n = -1; for (let i = 0; i < 7; i++) { const b = f.a + Math.PI + (i / 6 - 0.5) * 2.4, d = 8 + 30 * u * (0.6 + hs(i, f.seed)); g.globalAlpha = a; solid(g, [[f.x, f.y - 14], [f.x + Math.cos(b - 0.12) * d, f.y - 14 + Math.sin(b - 0.12) * d * 0.8], [f.x + Math.cos(b) * (d + 6), f.y - 14 + Math.sin(b) * (d + 6) * 0.8], [f.x + Math.cos(b + 0.12) * d, f.y - 14 + Math.sin(b + 0.12) * d * 0.8]], i % 2 ? G.hi : G.mid, a * k); g.globalAlpha = 1; } } },
  daze: { d(r, g, w, f, k) { const e = boss(w, f.id); if (!e || e.mv?.k !== 'dazed') return; const z = sz(e); for (let i = 0; i < 3; i++) { const b = w.t * 3.2 + i * TAU / 3; spr(g, 'sl_krs', R(w.t * 6) + i, e.x + Math.cos(b) * 21 * z, e.y - 32 * z + Math.sin(b) * 6, 10, 10); } } },
  // 갈라짐: 두 몸 사이로 늘어지다 끊기는 실
  strand: { d(r, g, w, f, k, u) { const A = boss(w, f.ids?.[0]), B = boss(w, f.ids?.[1]); if (!A || !B) return; for (let i = 0; i < 4; i++) { const y0 = -6 - i * 5, sag = 6 + 14 * u + i * 2, cut = Math.max(0, u - 0.35 - i * 0.08) * 1.3, m = 0.5 - cut; if (m <= 0.02) continue; for (const [P, Q] of [[A, B], [B, A]]) { const t = [0, m * 0.5, m].map((v) => [P.x + (Q.x - P.x) * v, P.y + (Q.y - P.y) * v + y0 + sag * 4 * v * (1 - v)]), h = 3.2 * k + 0.7; solid(g, [[t[0][0], t[0][1] - h * 1.6], [t[1][0], t[1][1] - h * 0.8], [t[2][0], t[2][1] - 1], [t[2][0], t[2][1] + 1], [t[1][0], t[1][1] + h * 0.8], [t[0][0], t[0][1] + h * 1.6]], i % 2 ? G.hi : G.mid, 1); } } } },
  evolve: { d(r, g, w, f, k, u) { const e = boss(w, f.id) || f; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + u * 4, d = 26 + 40 * u; spr(g, 'sl_bal', i + w.t * 12, e.x + Math.cos(b) * d, e.y - 4 + Math.sin(b) * d * GY - 34 * Math.sin(Math.PI * u), 15, 22, { a: Math.min(1, k * 3) }); } } },
};
const waveSegs = (o) => { const L = [], s = Math.sin(o.a), c = Math.cos(o.a), n = 9; for (let i = 0; i < n; i++) { const q = (i / (n - 1) - 0.5) * o.span; if (Math.abs(q - o.gap) < o.gapW / 2 + 6) continue; L.push([o.x - s * q, o.y + c * q, i]); } return L; };
const ez = (v) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); };
const armA = (o, el) => { const u = (el - o.wind) / o.sw, back = ez(el / (o.wind * 0.9)) * (1 - ez(u * 3)); return armAt(o.a, o.sd, u) - o.sd * 0.5 * back; };
function armPts(o) {
  const e = o.src, z = sz(e), N = 46, el = o.el, W = o.wind, b = armA(o, el), grow = ez(el / (W * 0.75)), go = ez((el - W) / (o.sw * 0.45)), over = Math.max(0, el - W - o.sw), pull = Math.max(0, 1 - o.t / 0.24), cock = grow * (1 - go);
  const L = o.len * (0.12 + 0.46 * grow + 0.42 * go) * (1 - pull * pull * 0.92), ds = L / N, P = []; const dn = Math.max(0, Math.sin(b)); let x = e.x + Math.cos(b) * 14 * z, y = e.y + Math.sin(b) * (5 + dn * 5) * z;
  for (let i = 0; i <= N; i++) { const v = i / N, a = armA(o, el - v * 0.17) - o.sd * 0.5 * v * cock + 0.22 * v * Math.sin(v * 5 - el * 13) * (1 - go); x += Math.cos(a) * ds; y += Math.sin(a) * ds * GY; const land = ez((el - W - o.sw * 0.7) / (o.sw * 0.5)) * v;
    P.push([x, y, z * ((11 - 8 * dn * (1 - v) + 3 * Math.sin(v * Math.PI)) * (1 - land) + 4 * land * (1 - v * 0.4) + cock * 30 * v ** 1.4 + 2.5 * Math.exp(-over * 9) * Math.sin(v * 9 - over * 26) * (over > 0 ? 1 : 0)), v]); }
  return { P, L, z, go, pull, over, cock };
}
// 마디 굵기: 어깨는 두툼하고 끝으로 갈수록 가늘다 (많이 늘어날수록 가늘다 · 땅을 치면 끝이 납작하게 퍼진다)
const armR = (v, A, t) => { const thin = 1.12 - 0.2 * A.go, sq = A.over > 0 ? 2.6 * Math.exp(-A.over * 7) * v ** 4 : 0; return A.z * ((10.5 - 8 * v ** 0.85) * thin + 0.6 * Math.sin(v * 13 - t * 9) * (1 - v) + sq); };
function arm(g, w, o) {
  const A = armPts(o), S = A.P.map(([x, y, h, v]) => [x, y - h, armR(v, A, w.t), v]), n = S.length, curl = A.cock * 5.2 + (A.over ? 0 : 0.9 * A.go * (1 - A.cock)), sd = o.sd, T = S.map((q) => [q[0], q[1]]);
  for (let i = R(n * 0.4); i < n; i++) { const v = (i / n - 0.4) / 0.6, a = Math.atan2(T[i][1] - T[i - 1][1], T[i][0] - T[i - 1][0]) - sd * curl * v ** 1.5, l = Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]); S[i][0] = S[i - 1][0] + Math.cos(a) * l; S[i][1] = S[i - 1][1] + Math.sin(a) * l; } // 끝이 뒤로 말렸다가 휘두르며 풀린다
  const D = (q, r, dx, dy, c) => oval(g, q[0] + dx, q[1] + dy, r, r, c);
  const drip = [0.3, 0.52, 0.72].map((v, i) => { const q = S[R(v * (n - 1))], c = (w.t * 1.5 + i * 0.37) % 1; return [q[0], q[1] + q[2], (1.8 + i % 2) * A.z, 2 + c * 7]; }); // 밑으로 늘어지는 방울
  for (const [x, y, r, d] of drip) { oval(g, x, y + d * 0.4, r * 0.8 + 1, d * 0.6 + 1, G.ink); oval(g, x, y + d, r + 1, r + 1, G.ink); }
  for (const q of S) D(q, q[2] + 1, 0, 0, G.ink);
  for (const [x, y, r, d] of drip) { oval(g, x, y + d * 0.4, r * 0.8, d * 0.6, G.dark); oval(g, x, y + d, r, r, G.dark); }
  for (const q of S) D(q, q[2], 0, 0, G.dark);
  for (let i = 0; i < n; i++) { const q = S[i], j = 0.9 * ((R(i / 2.5) % 3) - 1); D(q, q[2] * 0.8, 0, -q[2] * 0.26 + j * 0.5, G.mid); } // 몸처럼 아래 가장자리가 들쭉날쭉
  for (const q of S) D(q, q[2] * 0.42, 0, -q[2] * 0.48, G.hi);
  for (const v of [0.12, 0.17, 0.42, 0.66]) { const q = S[R(v * (n - 1))]; px(g, q[0], q[1] - q[2] * 0.62, G.shine, 1, 2); }
}
// 지나간 자리: 팔 끝에서 떨어져 나간 방울이 바깥으로 날아 땅에 떨어진다
function armWake(g, w, o) {
  const e = o.src, A = armPts(o); g.globalAlpha = 0.3; for (let i = 6; i < A.P.length; i += 3) { const q = A.P[i]; oval(g, q[0], q[1] + 4, 5 * A.z, 2, G.ink); } g.globalAlpha = 1;
  for (let i = 0; i < 16; i++) { const t0 = o.wind + o.sw * (0.45 + i / 22), q = (o.el - t0) / 0.42; if (q < 0 || q > 1) continue; const a = armA(o, t0 - 0.14) + o.sd * 0.3 * q, d = o.len * (0.86 + hs(i, 3) * 0.12) + q * 26, h = 10 + q * 26 * (1 - q) * 2 - q * 10, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * GY, r = 1 + hs(i, 5) * 2; oval(g, x, y - h, r + 1, r + 1, G.ink); oval(g, x, y - h, r, r, i % 3 ? G.mid : G.hi); }
}
const OBJS = {
  // 채찍 팔: 어깨에서 살이 밀려 나와 뒤로 젖혀졌다가 → 어깨부터 돌고 말린 끝이 늦게 풀리며 땅을 철썩 → 고무줄처럼 도로 빨려 든다
  kjArm: { slices: (o) => { const b = armA(o, o.el); return [o.src.y + (Math.sin(b) > -0.05 ? 6 : -4)]; }, g(r, g, w, o) { armWake(g, w, o); }, s(r, g, w, o) { arm(g, w, o); } },
  kjCrown: { g(r, g, w, o) { g.globalAlpha = 0.35; oval(g, o.x, o.y + 3, 10, 4, G.ink); g.globalAlpha = 1; }, s(r, g, w, o) { const a = o.back ? Math.atan2(o.src.y - o.y, o.src.x - o.x) : o.a; for (let i = 3; i > 0; i--) spr(g, 'sl_krn', w.t * 22 - i, o.x - Math.cos(a) * i * 8, o.y - 9 - Math.sin(a) * i * 8, 20, 18, { a: 0.45 - i * 0.11 }); spr(g, 'sl_krn', w.t * 22, o.x, o.y - 9, 20, 18); if (R(w.t * 14) % 3 === 0) px(g, o.x + (hs(R(w.t * 14)) - 0.5) * 22, o.y - 12 + (hs(R(w.t * 14), 2) - 0.5) * 14, GO[3], 1, 2); } },
  kjWave: { g(r, g, w, o) { for (const [x, y, i] of waveSegs(o)) pool(g, x - Math.cos(o.a) * 14, y - Math.sin(o.a) * 10 + 2, 13, i, Math.min(1, o.t * 3) * 0.7); }, slices: (o) => waveSegs(o).map((q) => q[1]), s(r, g, w, o, y) { const q = waveSegs(o).find((z) => z[1] === y) || waveSegs(o)[0]; if (!q) return; const v = Math.abs(Math.cos(o.a)) > 0.35 ? [q] : waveSegs(o); if (v.length > 1 && q !== v[0]) return; for (const [x, Y, i] of v) spr(g, 'sl_wav', i + w.t * 9, x, Y + 5 + 1.5 * Math.sin(w.t * 9 + i), 32, 48, { flip: Math.cos(o.a) >= 0 ? 1 : -1, a: Math.min(1, o.t * 3, o.el * 6) }); } },
  kjPool: { g(r, g, w, o) { pool(g, o.x, o.y, 14, o.seed, Math.min(1, o.el * 5)); const v = (w.t * 2 + o.seed) % 1; oval(g, o.x + 3, o.y - 2 - v * 6, 1.2 + v * 2, 1.2 + v * 2, v > 0.8 ? G.shine : G.hi); } },
  kjSquire: { a(r, g, w, o) { const u = o.m; if (u.dead) return; spr(g, 'sl_krs', w.t * 5, u.x, u.y - 11 - (u.jumpH || 0) - Math.abs(Math.sin(w.t * 6 + u.id)) * 2, 10, 12); if (o.el > 5.4 && R(w.t * 8) % 2) px(g, u.x - 1, u.y - 24, GO[2], 1, 3); if (o.eat) limb(g, [0, 1, 2, 3, 4].map((i) => [o.src.x + (u.x - o.src.x) * i / 4, o.src.y - 12 + (u.y - 4 - o.src.y + 12) * i / 4 - Math.sin(i / 4 * Math.PI) * 6]), 4, 2.6, 1); } },
};
const SHOTS = {
  kjBall(r, g, w, pr) { const h = Math.abs(Math.sin(w.t * 7 + pr.seed)) * 6; g.globalAlpha = 0.35; oval(g, pr.x, pr.y + 7, 6 - h * 0.3, 2, G.ink); g.globalAlpha = 1; spr(g, 'sl_bal', w.t * 13 + pr.seed, pr.x, pr.y + 6 - h, 15, 22); },
  kjBig(r, g, w, pr) { const h = Math.abs(Math.sin(w.t * 5)) * 8; g.globalAlpha = 0.4; oval(g, pr.x, pr.y + 13, 13 - h * 0.4, 4, G.ink); g.globalAlpha = 1; spr(g, 'sl_big', w.t * 10, pr.x, pr.y + 14 - h, 27, 42); },
  kjDrop(r, g, w, pr) { const a = Math.atan2(pr.vy, pr.vx), c = Math.cos(a), s = Math.sin(a), y = pr.y - 4; solid(g, [[pr.x - s * 3, y + c * 3], [pr.x - c * 11, y - s * 11], [pr.x + s * 3, y - c * 3]], G.mid, 1); oval(g, pr.x, y, 4, 3.6, G.ink); oval(g, pr.x, y, 3, 2.6, G.hi); px(g, pr.x - 1, y - 1, G.shine, 1); },
};
const ring3 = (add, ev, h, n, max = 0.55) => { add('crownB', { ...ev, h, n, max }); add('crownF', { ...ev, h, n, max }); };
export const SLIME_FX = {
  name: 'slime', pre: 'kj', evolve: 'kjEvolve', fx: FX, objs: OBJS, shots: SHOTS,
  over(r, g, w, ground) { if (!ground) return; for (const o of w.slimeTrail || []) { const a = Math.min(1, o.t / 0.8, (o.max - o.t) / 0.15) * 0.8; if (a > 0) pool(g, o.x, o.y, o.r, o.s, a); } }, // 지나간 길의 점액
  event(r, w, ev, add) {
    const T = { ...ev, max: ev.dur };
    switch (ev.t) {
      case 'kjFanTele': add('fan', T); return true;
      case 'kjSlam': add('slam', { ...ev, max: 0.5 }); add('splat', { ...ev, r: 22, max: 2 }); drops(add, ev.x, ev.y, 8, 110, 130); sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); return true;
      case 'kjSlap': add('crown', { ...ev, h: 14, n: 8, max: 0.42 }); add('splat', { ...ev, r: ev.r * 0.9, max: 1.8 }); drops(add, ev.x, ev.y, 6, 90, 110); sfx('splash', { vol: 0.8, rate: 0.85 }); sfx('hitHeavy', { vol: 0.5, rate: 0.8 }); return true;
      case 'kjSwish': sfx('heavySwing', { vol: 0.8, rate: 0.7 }); sfx('splash', { vol: 0.4, rate: 1.3 }); return true;
      case 'kjSpit': add('spit', { ...ev, max: 0.35 }); sfx('gurgle', { vol: 0.7, rate: 1.3 }); return true;
      case 'kjSwell': add('swell', T); sfx('gurgle', { vol: 0.6, rate: 0.7 }); return true;
      case 'kjBallPop': add('crown', { ...ev, y: ev.y + 4, r: ev.big ? 26 : 14, h: ev.big ? 24 : 13, n: ev.big ? 11 : 7, max: 0.4 }); add('splat', { ...ev, y: ev.y + 5, r: ev.big ? 20 : 11, max: 1.8 }); drops(add, ev.x, ev.y, ev.big ? 9 : 4, 90, 110); sfx('splash', { vol: ev.big ? 0.9 : 0.5, rate: ev.big ? 0.7 : 1.2 }); return true;
      case 'kjSpout': add('spout', T); drops(add, ev.x, ev.y - 30, 8, 60, 260); sfx('wave', { vol: 0.6, rate: 1.3 }); return true;
      case 'kjFall': add('fall', T); add('fallA', T); return true;
      case 'kjLand': add('crown', { ...ev, h: 20, n: 9, max: 0.45 }); add('splat', { ...ev, r: ev.r * 0.7, max: 2 }); drops(add, ev.x, ev.y, 4, 90, 120); sfx('splash', { vol: 0.6, rate: 1 }); return true;
      case 'kjMelt': add('melt', T); sfx('gurgle', { vol: 0.8, rate: 0.6 }); return true;
      case 'kjCreep': add('creep', T); return true;
      case 'kjRiseTele': case 'kjPuffTele': add('tele', T); return true;
      case 'kjBurst': ring3(add, ev, ev.flat ? 18 : 30, 14); add('splat', { ...ev, r: ev.r * 0.65, max: 2.2 }); drops(add, ev.x, ev.y, 7, 130, 150); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); sfx('splash', { vol: 0.6, rate: 0.8 }); return true;
      case 'kjPop': add('burst', { ...ev, max: 0.6 }); ring3(add, ev, 26, 18, 0.6); add('splat', { ...ev, r: ev.r * 0.6, max: 2.5 }); drops(add, ev.x, ev.y, 14, 170, 200); sfx('hitHeavy', { vol: 1, rate: 0.5 }); sfx('splash', { vol: 0.9, rate: 0.6 }); return true;
      case 'kjGape': add('gape', T); add('gapeG', T); sfx('wave', { vol: 0.7, rate: 0.7 }); return true;
      case 'kjGulp': sfx('gulp', { vol: 1 }); drops(add, ev.x, ev.y, 6, 70, 90); return true;
      case 'kjJump': add('crown', { ...ev, r: 18, h: 13, n: 9, max: 0.35 }); sfx('swing', { vol: 0.6, rate: 0.6 }); return true;
      case 'kjLane': add('lane', T); return true;
      case 'kjTurn': add('glint', { ...ev, y: ev.y - 9, max: 0.35 }); sfx('coin', { vol: 0.5, rate: 0.8 }); return true;
      case 'kjCatch': add('glint', { ...ev, y: ev.y - 36, max: 0.4 }); sfx('coin', { vol: 0.7, rate: 1.1 }); return true;
      case 'kjHeave': add('heave', { ...ev, max: 0.45 }); sfx('wave', { vol: 0.9, rate: 0.9 }); return true;
      case 'kjHand': add('hand', { ...ev, max: ev.got ? 0.95 : 0.8 }); add('crown', { ...ev, r: 15, h: 11, n: 8, max: 0.35 }); sfx('splash', { vol: 0.6, rate: 0.9 }); return true;
      case 'kjGeyser': add('geyser', { ...ev, max: 0.95 }); ring3(add, ev, 20, 14); drops(add, ev.x, ev.y - 20, 12, 120, 230); sfx('wave', { vol: 1, rate: 0.8 }); sfx('hitHeavy', { vol: 0.6, rate: 0.7 }); return true;
      case 'kjWhirl': add('whirl', { ...ev, max: 0.28 }); if (Math.random() < 0.5) sfx('swing', { vol: 0.3, rate: 0.9 }); return true;
      case 'kjCall': ring3(add, { ...ev, r: 26 }, 15, 11, 0.4); sfx('foghorn', { vol: 0.5, rate: 1.7 }); return true;
      case 'kjEat': add('slurp', { ...ev, max: 0.8 }); sfx('gulp', { vol: 0.9, rate: 1.2 }); return true;
      case 'kjRut': if (Math.random() < 0.5) drops(add, ev.x - Math.cos(ev.a) * 14, ev.y, 1, 60, 90); return true;
      case 'kjBump': add('bump', { ...ev, max: 0.4 }); drops(add, ev.x, ev.y, 8, 120, 160); sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); return true;
      case 'kjDrip': add('drip', T); return true;
      case 'kjDaze': add('daze', T); return true;
      case 'kjSplit': r.corpses?.push({ defId: 'climbQueen', x: ev.x, y: ev.y, dir: ev.dir || 1, splitFx: true, t: 0.45, max: 0.45 }); add('strand', { ...ev, max: 0.9 }); ring3(add, { ...ev, r: 40 }, 30, 16); drops(add, ev.x, ev.y - 6, 16, 150, 190); sfx('splash', { vol: 1, rate: 0.6 }); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); return true;
      case 'kjEvolve': add('evolve', { ...ev, max: 1.2 }); ring3(add, { ...ev, r: 44 }, 26, 16, 0.7); sfx('gurgle', { vol: 1, rate: 0.5 }); return true;
    }
    return false;
  },
};

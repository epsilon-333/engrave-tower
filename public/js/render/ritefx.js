// 보스마다 하나뿐인 대표 기술의 그림 (sim/rites.js 의 'rt…' 사건 · k2Objs 의 rt 물건) · 2026-12-24
// 무엇을 해야 하는지가 그림만 보고 읽혀야 한다: 때릴 것은 반짝이는 테 · 담을 것은 솥 위 말풍선 · 밟을 것은 발자국
import { R, TAU, hs, px, blob, bmp, spr, chain, disc, mid, dith, pixels, lump, ditherShape, hexA } from './fxkit.js';
import { frames, sprite } from './assets.js';
import { RACE_ART } from '../data/art.js';
import { GROUND_RY as GY } from '../sim/world.js';
import { RITE } from '../sim/rites.js';
import { sfx } from '../audio.js';
import { maw } from './slimefx.js';
import { kitFxEvent } from './kitfx.js';
const INK = '#140e14', ST = ['#1c1a1e', '#46423e', '#6c665c', '#948c7c', '#c0b8a4'], MS = ['#1c2c14', '#3c5c22', '#648c34', '#98c04c', '#d0ec80'], IC = ['#16304c', '#3c78a8', '#7cc0e4', '#c4ecfc', '#ffffff'], GOLD = ['#3c2408', '#8c5a14', '#d89a28', '#ffd860', '#fff8d0'], FLS = ['#24100c', '#6e342a', '#a8604e', '#d49a84', '#f0c4ac'];
const VI = ['#1e0a3a', '#4a1890', '#7c34d8', '#b464ff', '#fff0ff'], GN = ['#142c08', '#3a6c14', '#6cac24', '#a8e040', '#ecffa0'], SO = ['#0c3038', '#14646a', '#2cb4a4', '#84f0d4', '#f0fff4'], RD = ['#3a0608', '#981818', '#e83828', '#ff8858', '#ffe8c0'], BL = ['#081c4c', '#1848a8', '#3c84f0', '#8cc4ff', '#f0f8ff'], EL = ['#2a1c04', '#a87808', '#ffd830', '#fff4a0', '#ffffff'], WT = ['#0e2038', '#1c4468', '#3478a0', '#74b8d0', '#d8f4f4'];
const gobs = (add, x, y, n, sp, up, P, z = 6) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.25 + Math.random() * 0.75); add('gob', { x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.4 + Math.random() * 0.8), P, q: i, max: 0.45 + Math.random() * 0.55 }); } };
// 때릴 수 있다는 표시: 네 귀퉁이 꺾쇠가 숨쉬듯 조인다
const brackets = (g, x, y, r, t, c = '#fff0a0') => { const q = r + 2 + Math.sin(t * 9) * 1.6; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const [s, C] of [[1, INK], [0, c]]) { g.fillStyle = C; const X = R(x + sx * q), Y = R(y + sy * q); g.fillRect(X - (sx > 0 ? 5 : 0) - s, Y - s, 6 + s * 2, 2 + s * 2); g.fillRect(X - s, Y - (sy > 0 ? 5 : 0) - s, 2 + s * 2, 6 + s * 2); } };
const body = (w) => RACE_ART[w.b?.race]?.base;
const FOOT = ['.kkk....kkk.', 'kbabk..kbabk', 'kbaabkkbaabk', 'kbbabkkbabbk', 'kbbbbkkbbbbk', '.kbbbkkbbbk.', '.kkbk..kbkk.', '..kkk..kkk..', '.kbbk..kbbk.', '.kabk..kbak.', '..kk....kk..'];
const CRATE = ['kkkkkkkkkkkkkkkkkkkk', 'kddddddddddddddddddk', 'kdLLLLLLLLLLLLLLLLdk', 'kdkkkkkkkkkkkkkkkkdk', 'kdMdMMMMMMMMMMMMdMdk', 'kdMMdMMMMMMMMMMdMMdk', 'kdMMMdMMMggMMMdMMMdk', 'kdMMMMdMggggMdMMMMdk', 'kdMMMMMdggggdMMMMMdk', 'kdMMMMdMMggMMdMMMMdk', 'kdMMMdMMMMMMMMdMMMdk', 'kdMMdMMMMMMMMMMdMMdk', 'kdMdMMMMMMMMMMMMdMdk', 'kdkkkkkkkkkkkkkkkkdk', 'kddddddddddddddddddk', 'kkkkkkkkkkkkkkkkkkkk'];
const BOMB = ['.............ff.....', '............f..f....', '...........s........', '.........kkskk......', '.......kkmmmmkkk....', '......kmLLmmmmmmk...', '.....kmLWLmmmmmmmk..', '.....kmLLmmmmmmmmk..', '....kmmmmkkmmkkmmdk.', '....kmmmmkrkkrkmmdk.', '....kmmmmmkmmkmmmdk.', '.....kmmmmmmmmmmdk..', '.....kmmmkrrrkmmdk..', '......kmmmkkkmmdk...', '.......kkdddddkk....', '.........kkkkk......'];
// 잘린 팔: 어깨 단면(왼쪽)의 뼈 · 굵은 위팔 · 꿰맨 팔꿈치 · 땅을 움켜쥔 손가락 (f: 0 뻗음 · 1 당김)
const armImg = (f, hit) => pixels(`rtarm${f}${hit ? 'h' : ''}`, 58, 30, (x, y) => {
  const P = hit ? ['#5a2018', '#ffffff', '#ffffff', '#ffe8e0', '#ffffff'] : ['#1c1018', '#54364e', '#805a78', '#a88098', '#ccaabc'], el = f ? 5 : 0, B = [[7, 17, 8], [16, 15 - el * 0.5, 8.5], [25, 14 - el, 7], [33, 14 - el, 5.8], [40, 17 - el * 0.4, 5], [45, 20, 5.6]], F = [[50, 17, 2.4], [53, 21, 2.3], [51, 25, 2.4], [46, 26, 2.4], [55, 24, 1.9], [53, 27, 1.9], [47, 28.4, 1.8]];
  let q = 9, l = 0; const seg = (L) => { for (let i = 0; i < L.length - 1; i++) { const [x1, y1, r1] = L[i], [x2, y2, r2] = L[i + 1], vx = x2 - x1, vy = y2 - y1, u = Math.max(0, Math.min(1, ((x - x1) * vx + (y - y1) * vy) / (vx * vx + vy * vy))), rr = r1 + (r2 - r1) * u, d = Math.hypot(x - x1 - vx * u, y - y1 - vy * u) / rr; if (d < q) { q = d; l = (y1 + vy * u - y) / rr; } } }; seg(B); for (const [X, Y, R0] of F) { const d = Math.hypot(x - X, y - Y) / R0; if (d < q) { q = d; l = (Y - y) / R0; } }
  if (q > 1.22) return null; if (q > 0.94) return [P[0], 1]; if (x < 6) return [Math.hypot(x - 4, y - 17) < 2.6 ? '#f0e4c8' : '#8c1818', 1]; if ((x === 27 || x === 28) && y % 3) return [P[0], 1]; if (x > 24 && x < 31 && (y + el) % 5 === 1) return ['#e8dcc0', 1]; if (x > 35 && x < 38) return ['#5a5a6a', 1]; return [l > 0.45 ? P[4] : l > -0.1 ? P[3] : l > -0.6 ? P[2] : P[1], 1]; });
// 가면 · 바위 · 눈덩이처럼 매 장면 도는 덩이
const ball = (key, r, P, sp) => (f) => pixels(`rtb_${key}_${r}_${f}`, r * 2 + 6, r * 2 + 6, (x, y) => { const c = r + 2.5, X = (x - c) / r, Y = (y - c) / r, q = Math.hypot(X, Y) * (1 + 0.07 * Math.sin(Math.atan2(Y, X) * 5 + f * 0.8)); if (q > 1) return null; if (q > 1 - 1.4 / r) return [P[0], 1]; const a = f / 8 * TAU, z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)), u = X * Math.cos(a) + z * Math.sin(a), v = -X * Math.sin(a) + z * Math.cos(a), n = Math.sin(u * 5.2 + Y * 3) * Math.cos(v * 4.7 - Y * 4) + Math.sin(Y * 7 + u * 3) * 0.4; const l = -X * 0.4 - Y * 0.8 + n * 0.2; if (sp && n > 0.62) return [sp[l > 0.1 ? 3 : 2], 1]; if (n < -0.95) return [P[1], 1]; return [P[l > 0.55 ? 4 : l > 0.05 ? 3 : l > -0.45 ? 2 : 1], 1]; });
const rock = ball('rk', 15, ST, MS), snowB = {}, snowAt = (r) => (snowB[r] ||= ball('sn', r, ['#0c2440', '#5c8cbc', '#a4c8e4', '#e4f4fc', '#ffffff']));
const icon = (g, k, x, y, a = 1) => { if (k === 0) return spr(g, 'hg_frg', 0, x, y, 27, 34, { a }); if (k === 1) return spr(g, 'hg_msh', 3, x, y, 25, 45, { a }); g.save(); g.translate(R(x), R(y)); g.scale(0.62, 0.62); spr(g, 'hg_dol', 0, 0, 0, 22, 54, { a }); g.restore(); };
const ICY = [0, 0, 2];
const blaze = (w, h, f) => pixels(`rtbz${w}_${h}_${f}`, w * 2 + 6, h + 6, (x, y) => { const X = x - w - 3, v = (h + 2 - y) / h; if (v < 0 || v > 1) return null; const sw = Math.sin(v * 5 - f * TAU / 8) * w * 0.24 * v, wd = w * Math.sin(Math.min(1, v * 1.15 + 0.22) * Math.PI * 0.86) * (1 - v * 0.4), q = 1 - Math.abs(X - sw) / Math.max(0.5, wd) + Math.sin(x * 0.9 + y * 0.5 + f * 1.6) * 0.16 * (0.4 + v) - v * 0.26; return q < 0.05 ? null : [q > 0.72 ? '#fffbe0' : q > 0.48 ? '#ffe070' : q > 0.26 ? '#ffac28' : q > 0.13 ? '#e0661c' : '#8c2c10', 1]; });
const zigz = (g, x1, y1, x2, y2, sd, C, wd = 3, amp = 7) => { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, R(L / 9)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; let px0 = x1, py0 = y1; const P = []; for (let i = 1; i <= n; i++) { const o = i === n ? 0 : (hs(i, sd) - 0.5) * 2 * amp; P.push([x1 + (x2 - x1) * i / n + nx * o, y1 + (y2 - y1) * i / n + ny * o]); } for (const [c, s] of [[C[1], wd + 2], [C[2], wd], [C[4], Math.max(1, wd - 2)]]) { g.fillStyle = c; px0 = x1; py0 = y1; for (const [X, Y] of P) { const m = Math.max(1, Math.ceil(Math.max(Math.abs(X - px0), Math.abs(Y - py0)))); for (let j = 0; j < m; j++) g.fillRect(R(px0 + (X - px0) * j / m - s / 2), R(py0 + (Y - py0) * j / m - s / 2), s, s); px0 = X; py0 = Y; } } };
// 안에서 밀어 불룩해진 살: 바깥쪽에만 외곽선 (안쪽은 몸에 이어진다)
const bump = (q, k) => pixels(`slbp${q}_${k}`, q * 2 + 5, q * 2 + 5, (x, y) => { const X = x - q - 2, Y = y - q - 2, d = Math.hypot(X, Y), a = k / 16 * TAU, u = (X * Math.cos(a) + Y * Math.sin(a)) / q; if (d > q + 1) return null; if (d > q) return u > 0.05 ? ['#102014', 1] : null; if (u < -0.45) return null; const l = (-X * 0.5 - Y * 0.85) / q; return [l > 0.5 && d < q * 0.85 ? '#86cc4c' : l < -0.5 ? '#2c6a3a' : '#54a03c', 1]; });
// 남은 시간: 물건 아래 짧은 도화선이 타 들어간다
const fuse = (g, x, y, u, C = GOLD, W = 34) => { g.fillStyle = INK; g.fillRect(R(x - W / 2) - 1, R(y) - 1, W + 2, 5); g.fillStyle = C[1]; g.fillRect(R(x - W / 2), R(y), W, 3); const n = R(W * Math.max(0, 1 - u)); g.fillStyle = C[3]; g.fillRect(R(x - W / 2), R(y), n, 2); g.fillStyle = C[4]; g.fillRect(R(x - W / 2) + n - 1, R(y) - 1, 2, 4); };

const FX = {
  gob: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 340 * dt; if (!f.z) { f.vx *= 0.7; f.vy *= 0.7; } const a = Math.min(1, k * 4), y = f.y - f.z, s = 2 + f.q % 2; px(g, f.x, y + 1, f.P[0], a, s); px(g, f.x, y, f.P[2 + f.q % 2], a, s); px(g, f.x, y, f.P[4], a, 1); } },
  crack: { g: true, d(r, g, w, f, k) { for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + hs(i, f.seed) * 0.6, x = f.x, y = f.y; const n = f.r * (0.6 + hs(i, f.seed + 4) * 0.7); for (let j = 0; j < n; j++) { a += (hs(j, i + f.seed * 9) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * GY; px(g, x, y, f.c && k > 0.5 ? f.c : INK, Math.min(0.85, k * 2), j < n * 0.45 ? 2 : 1); } } } },
  puff: { d(r, g, w, f, k, u) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + f.seed, d = f.r * (0.25 + u * 0.8), im = lump('rtpf' + f.q, Math.max(3, R(f.r * (0.5 - u * 0.24) * (0.8 + hs(i, f.seed) * 0.4))), f.P, i); if (k > 0.35 || dith(i, R(u * 14), k * 2.6)) mid(g, im, f.x + Math.cos(a) * d, f.y - 6 - u * 14 + Math.sin(a) * d * 0.55, Math.min(1, k * 2.5)); } } },
  star: { d(r, g, w, f, k, u) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + f.seed, n = f.r * (0.35 + Math.min(1, u * 5) * (0.5 + hs(i, f.seed) * 0.5)); for (let j = f.r * u * 0.9; j < n; j++) px(g, f.x + Math.cos(a) * j, f.y + Math.sin(a) * j * 0.8, j < n * 0.6 ? f.P[4] : f.P[3], k * 1.6, j < n * 0.6 ? 3 : 2); } } }, // 부딪친 불꽃
  bolt: { d(r, g, w, f, k) { if (k < 0.3 && R(w.t * 50) & 1) return; const s = R(w.t * 24); zigz(g, f.x + 14, f.y - 190, f.x, f.y - (f.h || 0), s, EL, 5, 13); zigz(g, f.x + 6, f.y - 90, f.x + 40, f.y - 48, s + 3, EL, 2, 6); if (f.fx != null) zigz(g, f.fx, f.fy - 10, f.x, f.y - 24, s + 7, EL, 3, 9); } },
  steps: { g: true, d(r, g, w, f, k) { ditherShape(g, blob(f.x, f.y, f.r, f.seed, GY, 14, 0.4), f.c, k * 0.7, 1.4); } },
  ripple: { g: true, d(r, g, w, f, k, u) { const rr = f.r * (0.3 + u); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = rr * (1 + 0.08 * Math.sin(a * 5 + f.seed)); if (hs(i, f.seed) < 0.25) continue; px(g, f.x + Math.cos(a) * q, f.y + Math.sin(a) * q * GY, f.P[3], k * 1.4, 2); } } },
  shardIce: { s: true, d(r, g, w, f, k, u) { spr(g, 'qn_ici', 1, f.x, f.y + 3, 24, 90, { h: R(Math.min(1, u * 9, k * 4) * 60) || 1 }); } },
  hands: { s: true, d(r, g, w, f, k, u) { const i = u < 0.12 ? 0 : u < 0.24 ? 1 : u < 0.45 ? 2 : 4; for (const [dx, fl] of [[-13, 1], [13, -1], [0, 1]]) spr(g, 'nm_hnd', i, f.x + dx * (1 - u * 0.4), f.y + (dx ? 2 : 7), 26, 58, { flip: fl, a: Math.min(1, k * 4) }); } },
  sun: { d(r, g, w, f, k, u) { const h = Math.min(1, u * 6, k * 3); for (const q of f.L) if (!q.ok) for (const [dx, W, H0, p] of [[-11, 8, 40, 2], [11, 8, 44, 5], [0, 13, 70, 0]]) mid(g, blaze(W, Math.max(8, R(H0 * h / 6) * 6), (R(w.t * 15) + p) & 7), q.x + dx, q.y + 12 - R(H0 * h / 6) * 3); } }, // 판에서 솟는 햇불
  cut: { d(r, g, w, f, k, u) { for (let i = 0; i < 46; i++) { const v = i / 45, s = Math.sin(v * Math.PI), x = f.x - 34 + v * 68, y = f.y - 34 + v * 46 - s * 8; if (v > u * 5) break; px(g, x, y, '#ffffff', k * 1.6, 1 + R(s * 3)); px(g, x - 1, y + 3, '#9ab8f0', k, 1 + R(s * 2)); } } },
  glint: { d(r, g, w, f, k, u) { const e = w.enemies.find((q) => q.id === f.id), q0 = e && r.bossTip?.(e), x = q0 ? q0.x : e ? e.x + e.dir * 12 : f.x, y = q0 ? q0.y : e ? e.y - 62 : f.y, n = R((f.r || 22) * Math.sin(Math.min(1, u * 1.25) * Math.PI) + 5); for (const [dx, dy, L] of [[1, 0, n], [-1, 0, n], [0, 1, n * 0.8], [0, -1, n * 0.8], [0.7, 0.7, n * 0.4], [-0.7, 0.7, n * 0.4], [0.7, -0.7, n * 0.4], [-0.7, -0.7, n * 0.4]]) for (let j = 0; j < L; j++) { px(g, x + dx * j - 1, y + dy * j - 1, j < L * 0.5 ? '#ffffff' : f.col || '#9cd0ff', 1, j < L * 0.3 ? 4 : j < L * 0.7 ? 3 : 2); } } },
  dizzy: { d(r, g, w, f, k, u) { const e = w.enemies.find((q) => q.id === f.id); if (!e || e.mv?.k !== 'woozy') { f.t = 0; return; } const top = (e._top ?? e.y - 50) - 5; for (let i = 0; i < 3; i++) { const q = (w.t * 0.9 + i / 3) % 1, x = e.x + (i - 1) * 13 + Math.sin(q * 6 + i) * 4, y = top - q * 14, a = Math.min(1, (1 - q) * 3); bmp(g, ['..k..', '.kyk.', 'kywyk', '.kyk.', '..k..'], x, y, { k: INK, y: GOLD[2], w: GOLD[4] }, a, 1 + (i === 1 ? 1 : 0)); } } }, // 비틀거리는 동안: 머리 위로 별이 톡톡 튀어 오른다
  spit: { d(r, g, w, f, k, u) { for (let i = 0; i < 9; i++) { const v = Math.min(1, u * 1.6 - i * 0.04); if (v <= 0) continue; const x = f.x + (f.ex - f.x) * v, y = f.y - 26 + (f.ey - 20 - f.y + 26) * v - Math.sin(v * Math.PI) * 46; mid(g, lump('rtsp', 7 - (i >> 1), GN, i), x, y, 1); } } },
};
const OBJS = {
  // 10층: 되받아칠 바위
  rtBoulder: { g(r, g, w, o) { r.shadow?.(o.x, o.y + 2, 15 - o.z * 0.1); }, a(r, g, w, o) { const e = o.src, up = o.st === 'in', x = up ? e.x + e.dir * 4 : o.x, y = up ? e.y - 40 - Math.min(1, o.q * 2) * 26 : o.y - o.z; if (!up && o.st !== 'hold') for (let j = 1; j < 5; j++) mid(g, lump('rtrk', 8 - j, o.st === 'him' ? GOLD : ST, j), x - Math.cos(o.a) * j * 9, y - Math.sin(o.a) * j * 9 + 2, 0.8 - j * 0.16); mid(g, rock(((R(o.rot * 2) % 8) + 8) % 8), x, y); if (o.st === 'me' && Math.hypot(o.x - w.player.x, o.y - w.player.y) < 76) brackets(g, x, y, 18, w.t); } },
  // 20층: 입 벌린 그림자 → 뱃속 (젤리에 비친다)
  rtBelly: { g(r, g, w, o) { if (o.st !== 'in') return; const u = Math.min(1, o.q / RITE.slime.wind), q = Math.min(1, 0.35 + u * 2); mid(g, maw(R(RITE.slime.r * q), Math.min(7, Math.floor(u * 8))), o.x, o.y, Math.min(1, u * 8)); }, // 발밑에 입이 벌어지고 · 이빨이 자라며 다문다
    // 뱃속: 부풀어 가는 몸 안에 내가 비친다 · 누를 때마다 그쪽 살이 불룩 튀어나오고 · 곧 터질 듯 하얗게 튼다 (막대 없이 몸으로 보인다)
    a(r, g, w, o) { if (o.st !== 'in2') return; const e = o.src, p = w.player, b = Math.max(0, 1 - (w.t - (o.bump ?? -9)) / 0.16), n = Math.min(1, o.n / o.need), cx = e.x, cy = e.y - 15 - n * 4, W = 24 + n * 9, H = 15 + n * 6; if (o.ln !== o.pl) { o.pl = o.ln; o.pa = Math.atan2(p.aimY, p.aimX) + (hs(o.ln || 0, 2) - 0.5) * 0.9; }
      if (b > 0) { const c = Math.cos(o.pa), s = Math.sin(o.pa), q = R(6 + b * 5); mid(g, bump(q, ((R(o.pa / TAU * 16) % 16) + 16) % 16), cx + c * (W - 4 + b * 5), cy + s * (H - 4 + b * 5)); }
      const L = frames(body(w), 'idle'), im = sprite(L[R(w.t * 9) % L.length] || L[0], '', false, p.dir < 0); if (im) mid(g, im, cx + Math.cos(o.pa || 0) * b * 6, cy + Math.sin(o.pa || 0) * b * 4 + Math.sin(w.t * 5) * 1.5, 0.78);
      for (let i = 0; i < 5; i++) { const q = (w.t * 0.7 + i / 5) % 1, z = 1 + (i % 3) * 0.7; mid(g, disc(z + 0.8, '#2c6a3a'), cx - W * 0.6 + hs(i, 3) * W * 1.2, cy + H * 0.7 - q * H * 1.5, Math.min(1, (1 - q) * 3)); mid(g, disc(z, '#d0f088'), cx - W * 0.6 + hs(i, 3) * W * 1.2, cy + H * 0.7 - q * H * 1.5, Math.min(1, (1 - q) * 3)); }
      for (let i = 0; i < R(n * 8); i++) { let a = i * 2.4 + 0.5, x = cx + Math.cos(a) * (W - 2), y = cy + Math.sin(a) * (H - 1); for (let j = 0; j < 9; j++) { a += (hs(j, i) - 0.5) * 1.1; x -= Math.cos(a); y -= Math.sin(a) * 0.8; px(g, x, y, j < 6 ? '#fbffe0' : GN[4], 1); } } } },
  // 30층: 투우 — 땅을 긁다가 · 달려오는 불길 · 고삐가 풀리는 순간 눈이 번쩍
  rtBull: { g(r, g, w, o) { const e = o.src; if (o.st === 'in') { const u = Math.min(1, o.q / 0.9); for (let i = 0; i < 26 * u; i++) { const d = 24 + i * 4, x = e.x + Math.cos(o.a) * d, y = e.y + Math.sin(o.a) * d; for (const s of [-1, 1]) px(g, x - Math.sin(o.a) * s * (12 - i * 0.2), y + Math.cos(o.a) * s * (12 - i * 0.2) * 0.8, (i + R(w.t * 18)) % 4 ? RD[2] : RD[4], 0.9, 2); } } else for (let j = 1; j < 9; j++) mid(g, lump('rtfl', 9 - j, RD, j + R(w.t * 16) % 3), e.x - Math.cos(o.a) * (j * 9 + 6), e.y - 4 - Math.sin(o.a) * j * 9, 1 - j * 0.1); },
    a(r, g, w, o) { for (let i = 0; i < RITE.horn.n[o.ph]; i++) { const x = w.player.x - RITE.horn.n[o.ph] * 5 + i * 10, y = w.player.y - 38; g.fillStyle = INK; g.fillRect(R(x), R(y), 8, 8); g.fillStyle = i < o.i ? (i < o.g ? GOLD[3] : '#54484c') : RD[1]; g.fillRect(R(x) + 1, R(y) + 1, 6, 6); } } },
  // 45층: 기어가는 팔
  rtArm: { g(r, g, w, o) { for (const m of o.L) if (m.hp > 0) { r.shadow?.(m.x, m.y + 2, 15); if (o.st === 'go') { const e = o.src, L = Math.hypot(e.x - m.x, e.y - m.y); for (let j = 18; j < L - 20; j += 9) { const v = (j + w.t * 26) % 9; px(g, m.x + (e.x - m.x) * (j + v - 4) / L, m.y + (e.y - m.y) * (j + v - 4) / L, FLS[2], 0.8, 2); } } } }, slices: (o) => o.L.filter((m) => m.hp > 0).map((m) => m.y), s(r, g, w, o, y) { const m = o.L.find((q) => q.hp > 0 && q.y === y); if (!m) return; const fl = Math.cos(m.a ?? 0) >= 0 ? 1 : -1, st = Math.sin(o.q * 5), hit = w.t - m.hitT < 0.1, im = armImg(st > 0 ? 1 : 0, hit); g.save(); g.translate(R(m.x), R(m.y - 8 - (m.z || 0) - Math.abs(st) * 3)); if (m.z) g.rotate(o.q * 12); g.scale(fl, 1); g.drawImage(im, -29, -18); g.restore(); },
    a(r, g, w, o) { if (o.st !== 'go') return; for (const m of o.L) if (m.hp > 0) { brackets(g, m.x, m.y - 7, 21, w.t, '#ffc0a0'); for (let i = 0; i < m.hpM; i++) { g.fillStyle = INK; g.fillRect(R(m.x - m.hpM * 3 + i * 6), R(m.y - 36), 6, 5); g.fillStyle = i < m.hp ? '#e84838' : '#4a3434'; g.fillRect(R(m.x - m.hpM * 3 + i * 6) + 1, R(m.y - 35), 4, 3); } } } },
  // 60층: 빈틈 없는 물결
  rtSong: { g(r, g, w, o) { for (const q of o.L) { if (!q.on || q.r > RITE.whale.R) continue; const n = R(q.r * 1.5) + 14, a = Math.min(1, (RITE.whale.R - q.r) / 40), P = q.ok ? ['#0e2038', '#1c4468', '#2c5c80', '#4c88a0', '#80b0c0'] : WT; for (let i = 0; i < n; i++) { const b = i / n * TAU, cr = Math.sin(b * 11 + q.at * 5 + q.r * 0.06), rr = q.r + cr * 2.4, x = o.x + Math.cos(b) * rr, y = o.y + Math.sin(b) * rr * GY, h = 7 + cr * 3; g.globalAlpha = a; g.fillStyle = P[0]; g.fillRect(R(x) - 2, R(y - h) - 1, 5, R(h) + 4); g.fillStyle = P[2]; g.fillRect(R(x) - 2, R(y - h), 5, R(h) + 1); g.fillStyle = P[3]; g.fillRect(R(x) - 2, R(y - h), 5, 3); g.fillStyle = q.ok ? P[4] : '#ffffff'; if ((i * 7) % 5 < 3) g.fillRect(R(x) - 1, R(y - h) - 2, 3, 2); } g.globalAlpha = 1; } } },
};
const SHOTS = {
  rtGoo(r, g, w, pr) { r.shadow?.(pr.x, pr.y + 9, 5); const a = Math.atan2(pr.vy, pr.vx), P = pr.col ? ['#1e2a10', '#4e6a22', '#86a83c', '#c4dc78', '#f4ffc8'] : GN; for (let j = 3; j > 0; j--) mid(g, lump('rtgo' + (pr.col || 0), 6 - j, P, j), pr.x - Math.cos(a) * j * 6, pr.y - 4 - Math.sin(a) * j * 6, 0.9); mid(g, lump('rtgo' + (pr.col || 0), 7, P, R(w.t * 12) % 4), pr.x, pr.y - 4); },
  rtFlake(r, g, w, pr) { r.shadow?.(pr.x, pr.y + 9, 5); mid(g, snowAt(7)(R(w.t * 14) % 8), pr.x, pr.y - 5); for (let j = 1; j < 4; j++) px(g, pr.x - pr.vx * 0.03 * j, pr.y - 5 - pr.vy * 0.03 * j, IC[3], 1 - j * 0.25, 3); },
};
const WINP = { chief: VI, golem: ST, witch: GN, slime: GN, horn: RD, snow: IC, queen: IC, corpse: FLS, necro: SO, storm: EL, whale: WT, lode: BL, factory: RD, drg: IC, whp: GOLD, pha: GOLD, moon: IC, ecl: VI };
export const RITE_FX = {
  name: 'rite', pre: 'rt', fx: FX, objs: OBJS, shots: SHOTS,
  event(r, w, ev, add) {
    const { x, y } = ev, S = (n, vol = 0.8, rate = 1) => sfx(n, { vol, rate });
    switch (ev.t) {
      case 'rtWin': { const P = WINP[ev.own] || GOLD; add('star', { x, y: y - 26, r: 54, P, max: 0.35 }); add('crack', { x, y, r: 34, c: P[3], max: 1.6 }); gobs(add, x, y - 20, 26, 170, 190, P, 16); S('hitHeavy', 1.2, 0.8); S('levelup', 0.5, 1.2); return true; }
      case 'rtDaze': add('dizzy', { ...ev, max: ev.dur }); return true;
      case 'rtReady': S('lore', 0.6, 1.4); return true;
      case 'rtSwish': S('dash', 0.45, 1.5); return true;
      case 'rtMaskBreak': add('star', { x, y: y - 24, r: 32, P: ev.real ? VI : ['#6a4a48', '#b47870', '#dcbfae', '#efdecd', '#fff8ec'], max: 0.25 }); gobs(add, x, y, 18, 130, 160, ['#6a4a48', '#b47870', '#dcbfae', '#efdecd', '#fff8ec'], 24); S('crack', 1, ev.real ? 0.8 : 1.2); return true;
      case 'rtBite': add('star', { x, y: y - 8, r: 36, P: VI, max: 0.28 }); S('hitHeavy', 1, 0.7); return true;
      case 'rtHurl': add('puff', { x, y, r: 18, q: 'st', P: ST, max: 0.35 }); S('heavySwing', 0.9, ev.hit ? 1.1 : 0.7); return true;
      case 'rtRockStop': add('star', { x, y: y - 14, r: 26, P: ST, max: 0.2 }); S('hitArmor', 0.8, 0.7); return true;
      case 'rtReturn': add('star', { x, y: y - 12, r: 34, P: GOLD, max: 0.25 }); gobs(add, x, y, 10, 130, 90, ST); r.shake = Math.max(r.shake || 0, 4); S('hitHeavy', 1.1, 1.2); return true;
      case 'rtRock': add('crack', { x, y, r: ev.big ? 60 : 26, max: 1.8 }); add('puff', { x, y, r: ev.big ? 60 : 24, q: 'st', P: ST, max: 0.5 }); gobs(add, x, y, ev.big ? 34 : 18, 170, 190, ST); S('hitHeavy', 1.1, 0.7); S('crack', 0.8, 0.8); return true;
      case 'rtPick': add('star', { x, y: y - 8, r: 20, P: ev.pearl ? IC : GN, max: 0.2 }); S('coin', 0.7, ev.pearl ? 0.8 : 1.1); return true;
      case 'rtPlop': gobs(add, x, y - 34, ev.good ? 16 : 26, ev.good ? 70 : 150, 170, GN, 8); if (!ev.good) add('puff', { x, y: y - 10, r: 44, q: 'gn', P: GN, max: 0.5 }); S('gulp', 0.9, ev.good ? 1.2 : 0.7); return true;
      case 'rtBoil': if (ev.bad) { add('puff', { x, y: y - 10, r: 90, q: 'gn', P: GN, max: 0.8 }); gobs(add, x, y - 30, 40, 240, 220, GN); } else add('spit', { ...ev, max: 0.5 }); gobs(add, x, y - 34, 20, 120, 220, GN); S('steam', 1, 0.7); return true;
      case 'rtGulp': kitFxEvent(r, w, { t: 'kjBurst', x, y, r: 40, flat: true }); S('gulp', 1.2, 0.6); return true;
      case 'rtPunch': gobs(add, x + (Math.random() - 0.5) * 40, y - 24, 4, 90, 90, GN); S('hit', 0.7, 0.8 + Math.random() * 0.4); return true;
      case 'rtSplit': kitFxEvent(r, w, { t: ev.bad ? 'kjBurst' : 'kjPop', x, y, r: ev.bad ? 40 : 64 }); S('splash', 1.1, 0.8); return true;
      case 'rtSnort': add('puff', { x: x - Math.cos(ev.a) * 14, y, r: 26, q: 'du', P: ['#5c483c', '#6c5648', '#84705f', '#9c8672', '#b49e88'], max: 0.5 }); S('gallop', 1, 1.1); S('steam', 0.7, 0.8); return true;
      case 'rtLock': S('hitArmor', 0.35, 2); return true;
      case 'rtOle': add('star', { x, y: y - 10, r: 28, P: GOLD, max: 0.25 }); S('coin', 0.8, 1.5); S('dash', 0.8, 0.8); return true;
      case 'rtHornStuck': add('crack', { x, y, r: 40, c: RD[3], max: 2.4 }); gobs(add, x, y, 20, 130, 170, ST); S('crack', 1.1, 0.6); return true;
      case 'rtSnowBoom': add('puff', { x, y: y - 10, r: ev.r * 2.4, q: 'sw', P: ['#7ca4c8', '#b4d4ec', '#d8ecf8', '#f0f8ff', '#ffffff'], max: 0.6 }); gobs(add, x, y - 10, 34, 200, 200, IC, 14); r.shake = Math.max(r.shake || 0, 8); S('hitHeavy', 1.1, 0.8); return true;
      case 'rtBoing': gobs(add, x, y, 8, 100, 90, IC); S('hit', 0.7, 0.6); return true;
      case 'rtStep': add('ripple', { x, y, r: 24, P: ev.me ? GOLD : IC, max: 0.5 }); if (ev.me) gobs(add, x, y, 8, 60, 110, GOLD); S('freeze', 0.45, 0.8 + ev.i * 0.13); return true;
      case 'rtCrackIce': add('crack', { x, y, r: 20, c: IC[3], max: 1.2 }); add('shardIce', { x, y, max: 0.7 }); S('crack', 0.9, 1.5); return true;
      case 'rtIceUp': for (const q of ev.L) add('shardIce', { x: q.x, y: q.y, max: 0.9 }); add('shardIce', { x, y, max: 0.9 }); S('freeze', 1.1, 0.7); return true;
      case 'rtThud': add('crack', { x, y, r: 18, max: 1.4 }); gobs(add, x, y, 12, 90, 110, FLS); S('hitHeavy', 0.8, 0.8); return true;
      case 'rtMeat': add('star', { x, y: y - 8, r: 20, P: FLS, max: 0.16 }); gobs(add, x, y, 8, 130, 110, ['#3a0606', '#7a1010', '#b42020', '#e05040', '#ffb0a0']); S('hit', 0.9, 0.8); return true;
      case 'rtArmDie': add('puff', { x, y, r: 24, q: 'fl', P: FLS, max: 0.45 }); gobs(add, x, y, 26, 160, 180, ['#3a0606', '#7a1010', '#b42020', '#d49a84', '#f0c4ac']); S('hitHeavy', 1, 1); return true;
      case 'rtStitch': gobs(add, x, y - 24, 16, 80, 120, FLS); S('gulp', 0.9, 0.5); return true;
      case 'rtRip': add('ripple', { x, y, r: 40, P: SO, max: 0.5 }); gobs(add, x, y - 10, 18, 110, 160, SO); S('echo', 1, 0.7); return true;
      case 'rtRejoin': add('star', { x, y: y - 10, r: 40, P: SO, max: 0.3 }); gobs(add, x, y - 8, 24, 130, 190, SO); S('reaction', 0.9, 1.2); return true;
      case 'rtWail': gobs(add, x, y - 10, 8, 80, 80, SO); S('echo', 0.6, 1.5); return true;
      case 'rtGrabBody': add('hands', { x, y, max: 0.9 }); S('hitHeavy', 1, 0.7); return true;
      case 'rtZap': add('bolt', { x, y, h: ev.fx != null ? 26 : 0, fx: ev.fx, fy: ev.fy, max: 0.35 }); add('crack', { x, y, r: 30, c: EL[2], max: 1.4 }); add('star', { x, y: y - 12, r: 40, P: EL, max: 0.3 }); S('zap', 1.2, 0.7); return true;
      case 'rtNote': S('foghorn', 0.5, 1.5); S('wave', 0.5, 1.2); return true;
      case 'rtHop': add('ripple', { x, y, r: 18, P: WT, max: 0.35 }); gobs(add, x, y, 6, 60, 90, WT); S('coin', 0.5, 1.3); return true;
      case 'rtSplash': gobs(add, x, y, 20, 130, 190, WT); S('splash', 1, 0.9); return true;
      case 'rtSwap': { const P = ev.c ? BL : RD; add('star', { x, y: y - 9, r: 28, P, max: 0.22 }); S('magnet', 0.8, ev.c ? 0.8 : 1.2); return true; }
      case 'rtHum': S('magnet', 0.45, 0.5); return true;
      case 'rtPass': gobs(add, x, y - 8, 10, 90, 80, ev.c ? BL : RD); S('coin', 0.5, 1.2); return true;
      case 'rtShock': add('star', { x, y: y - 9, r: 40, P: ev.c ? BL : RD, max: 0.3 }); S('zap', 1, 0.9); return true;
      case 'rtKick': add('star', { x, y: y - 6, r: 28, P: GOLD, max: 0.2 }); S('hitHeavy', 0.9, 1.4); return true;
      case 'rtBlast': add('star', { x, y: y - 8, r: ev.big ? 58 : 38, P: RD, max: 0.3 }); add('puff', { x, y, r: ev.big ? 48 : 28, q: 'sm', P: ['#3a343e', '#4a444e', '#5e5662', '#746a76', '#8c8290'], max: 0.7 }); gobs(add, x, y, 20, 180, 190, RD); S('hitHeavy', 1, 0.6); return true;
      case 'rtAlarm': add('star', { x, y: y - 6, r: 30, P: ['#20160e', '#6a4626', '#b8834a', '#dca868', '#ffe8b8'], max: 0.25 }); gobs(add, x, y, 16, 120, 130, ['#20160e', '#8c5e30', '#b8834a', '#dca868', '#ffe8b8']); S('foghorn', 0.8, 2); S('zap', 0.7, 1.2); return true;
      case 'rtRoar': S('foghorn', 1, 0.8); r.shake = Math.max(r.shake || 0, 6); return true;
      case 'rtPearlBreak': add('star', { x, y: y - 24, r: 60, P: IC, max: 0.35 }); gobs(add, x, y - 24, 34, 190, 170, IC); S('crack', 1.1, 1.3); return true;
      case 'rtPearlLost': add('ripple', { x: ev.ex, y: ev.ey, r: 60, P: IC, max: 0.6 }); gobs(add, ev.ex, ev.ey - 30, 20, 120, 160, IC); S('gulp', 1, 0.6); return true;
      case 'rtTied': S('hitArmor', 0.6, 1.4); return true;
      case 'rtTug': S('swing', 0.8, 0.7); gobs(add, x, y, 5, 60, 60, GOLD); return true;
      case 'rtYank': S('heavySwing', 1, 0.8); gobs(add, x, y, 14, 120, 100, GOLD); return true;
      case 'rtWrap': gobs(add, x, y - 20, 16, 100, 100, ['#241410', '#54382c', '#8c5230', '#dca060', '#ffe0b0']); S('hitArmor', 1, 0.7); return true;
      case 'rtSun': add('sun', { L: ev.L.map((q) => ({ x: q.x, y: q.y, ok: q.k === ev.want })), x, y, max: 0.55 }); S('steam', 1, 0.8); S('hitHeavy', 0.7, 1.1); return true;
      case 'rtFlip': S('crack', 0.6, 1.2); return true;
      case 'rtGlint': add('glint', { ...ev, max: ev.r ? 0.26 : 0.34 }); S('coin', ev.r ? 0.45 : 1, 1.9); return true;
      case 'rtSpark': add('star', { x, y, r: 46, P: ['#3c4c78', '#88a8f0', '#c8dcff', '#fff0b0', '#ffffff'], max: 0.25 }); gobs(add, x, y, 22, 210, 150, GOLD, 10); S('hitArmor', 1.3, 1.1); return true;
      case 'rtCut': add('cut', { x, y: y - 6, max: 0.3 }); S('hitHeavy', 1, 1); return true;
      case 'rtShade': add('puff', { x, y: y - 6, r: ev.big ? 34 : 18, q: 'vi', P: VI, max: 0.45 }); gobs(add, x, y - 8, ev.big ? 20 : 8, 120, 120, VI); S(ev.big ? 'hitHeavy' : 'echo', 0.9, 1.1); return true;
    }
    return false;
  },
};

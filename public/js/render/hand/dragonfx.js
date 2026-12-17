// 용족 스킬 핵 단계 그림 (sim/hand/dragon.js 의 사건 { t: 'fin', s: 'drg…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 화룡: 불꽃 혀(도트 불 그림) · 비늘 조각 · 불 날개 그림자 · 용암 금 / 용언: 불로 쓰는 용의 글자 · 타고 남은 연기 · 바람 · 바위 · 먹물 · 벼락
// 맨 원 · 막대 · 빛기둥 없음 — 불은 언제나 불꽃 혀(flameSprite)로, 땅에 닿는 것은 바닥 층
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { flameSprite, puffSprite } from '../pxfx.js';
import { sfx } from '../../audio.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const SCALE = ['#2e0c06', '#b8461a', '#ffb066'], LAVA = ['#200604', '#d0400e', '#ffc040'], GOLD = ['#3a2606', '#d8a020', '#fff2a8'];
const RUNE = ['#2a0a04', '#ff7a1e', '#ffe6a0'], WIND = ['#2a4a52', '#bfe6ee', '#ffffff'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'];
const INK = ['#040308', '#1c1424', '#6a4a8a'], BOLT = ['#1a1a4a', '#8ab8ff', '#ffffff'], CHAR = '#140806', WING = ['#1a0604', '#7a1a0e', '#e8602a'];
const fr = (w, s = 0) => (w.t * 12 + s) | 0;
const fade = (A, f, tin = 0.15, tout = 0.4) => cl(A / tin) * (1 - cl((A - f.max + tout) / tout));
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const blob = (x, y, r, sd, s = 1, sy = 0.6) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.76 + rnd(sd + i) * 0.36), y + Math.sin(an) * r * sy * s * (0.76 + rnd(sd * 3 + i) * 0.36)]); } return o; };

// 불꽃 혀 하나 (밑동이 (x, y))
function flame(g, x, y, r, f, heat = 1, a = 1) { if (r < 1 || a <= 0) return; const im = flameSprite(R(r), f, heat); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + r)); g.globalAlpha = 1; }
// 땅의 금 (끝으로 갈수록 가늘게 · glow 면 속이 달아오른다)
function crackPts(x, y, an, len, sd, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(sd * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) {
  if (pts.length < 2) return; const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA(CHAR, a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.95); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 비늘 하나 (둥근 머리 · 뾰족한 꼬리 · 가운데 등줄)
function scale(g, x, y, ang, s, P, a = 1) {
  const c = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = c, pts = [];
  for (let i = 0; i <= 8; i++) { const t = -Math.PI / 2 + i / 8 * Math.PI; pts.push([x + nx * Math.sin(t) * s * 0.75 + c * Math.cos(t) * s * 0.7, y + ny * Math.sin(t) * s * 0.75 + sn * Math.cos(t) * s * 0.7]); }
  pts.push([x - c * s * 1.2, y - sn * s * 1.2]);
  FX.outl(g, pts, P, a);
  g.fillStyle = hexA(P[0], a * 0.8); for (let i = -0.9; i < 0.6; i += 0.35) g.fillRect(R(x + c * s * i), R(y + sn * s * i), 1, 1);
}
// 용의 글자 (씨앗마다 다른 획) — k: 0 ~ 1 쓰인 만큼 · sy: 땅에 새기면 납작하게
function strokes(sd) {
  const r = (i) => rnd(sd * 13 + i), S = [[[r(1) * 0.2 - 0.1, -1], [r(2) * 0.4 - 0.2, 0], [r(3) * 0.2 - 0.1, 1]]];
  const n = 2 + (r(4) < 0.5 ? 1 : 0);
  for (let i = 0; i < n; i++) { const y = -0.65 + i * 1.3 / n + r(5 + i) * 0.2, sd2 = r(9 + i) < 0.5 ? -1 : 1, L = 0.55 + r(12 + i) * 0.4; S.push([[0, y], [sd2 * L * 0.55, y - 0.2], [sd2 * L, y + 0.3 * (r(15 + i) - 0.3)], [sd2 * L * 0.8, y + 0.42]]); }
  S.push([[-0.55, -0.72 - r(20) * 0.15], [0.1, -0.88], [0.6, -0.7 - r(21) * 0.2]]);
  return S;
}
function glyph(g, x, y, s, sd, k, P, a = 1, sy = 1, th = 1.6) {
  const S = strokes(sd);
  S.forEach((st, i) => { const q = cl(k * S.length - i); if (q <= 0) return; const pts = []; const seg = st.length - 1, tt = q * seg;
    for (let j = 0; j <= Math.floor(tt); j++) pts.push([x + st[j][0] * s, y + st[j][1] * s * sy]);
    if (tt % 1 > 0.01 && Math.floor(tt) < seg) { const j = Math.floor(tt), u = tt - j; pts.push([x + lerp(st[j][0], st[j + 1][0], u) * s, y + lerp(st[j][1], st[j + 1][1], u) * s * sy]); }
    if (pts.length > 1) stampLine(g, pts, (t) => th * (1 - t * 0.35), P, a); });
}
const glyphPts = (x, y, s, sd, sy = 1) => { const o = []; for (const st of strokes(sd)) for (const q of st) o.push([x + q[0] * s, y + q[1] * s * sy]); return o; };
// 벼락 (꺾인 줄 · 가지 · 흰 속)
function bolt(g, x1, y1, x2, y2, sd, a = 1, wd = 2, P = BOLT) {
  const n = Math.max(4, R(Math.hypot(x2 - x1, y2 - y1) / 9)), pts = [];
  for (let i = 0; i <= n; i++) { const q = i / n, j = i && i < n ? (rnd(sd + i) - 0.5) * 12 : 0; pts.push([lerp(x1, x2, q) + j, lerp(y1, y2, q)]); }
  stampLine(g, pts, () => wd, [P[0], P[1], P[2]], a);
  for (let i = 2; i < n - 1; i += 3) { const [bx, by] = pts[i], d = rnd(sd * 3 + i) < 0.5 ? -1 : 1; stampLine(g, [[bx, by], [bx + d * 7, by + 5], [bx + d * 10, by + 11]], () => 1, P, a * 0.8); }
}
// 날개 (용의 날개: 어깨에서 뼈 셋 · 사이 막이 안으로 패인다) — (x, y) 어깨 · dir 1 오른쪽 · open 0~1 · s 크기
function wingPts(x, y, dir, open, s, lift = 0) {
  const tips = [[1.0, -0.95], [1.25, -0.35], [1.05, 0.25], [0.55, 0.55]].map(([u, v]) => [u * (0.35 + 0.65 * open), v * (0.5 + 0.5 * open) - lift]);
  const o = [[x, y]], elbow = [x + dir * s * 0.45 * (0.4 + 0.6 * open), y - s * (0.75 + lift) * (0.5 + 0.5 * open)]; o.push(elbow);
  for (let i = 0; i < tips.length; i++) { const t = [x + dir * tips[i][0] * s, y + tips[i][1] * s]; o.push(t); if (i < tips.length - 1) { const n = [x + dir * tips[i + 1][0] * s, y + tips[i + 1][1] * s]; o.push([lerp(t[0], n[0], 0.5) - dir * s * 0.16, lerp(t[1], n[1], 0.5) + s * 0.05]); } }
  return { pts: o, elbow, tips: tips.map(([u, v]) => [x + dir * u * s, y + v * s]) };
}
function wing(g, x, y, dir, open, s, P, a, lift = 0) {
  const W = wingPts(x, y, dir, open, s, lift); FX.outl(g, W.pts, P, a, false);
  for (const t of W.tips) stampLine(g, [W.elbow, t], () => 1, [P[0], P[0], P[2]], a * 0.9);
  stampLine(g, [[x, y], W.elbow], () => 1.6, [P[0], P[0], P[2]], a);
}
const smoke = (r, x, y, n = 3, col = '#4a3a34') => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - Math.random() * 4, vx: (Math.random() - 0.5) * 14, vy: -14 - Math.random() * 12, t: 0.9, max: 0.9, color: col, g: -4, size: 3, puff: true }); };
const embers = (r, x, y, n = 4, sp = 40) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * sp, vy: -20 - Math.random() * sp, t: 0.6, max: 0.6, color: i % 2 ? '#ffb04a' : '#ff6a1e', g: -20, glow: true, size: 1 }); };
// 불꽃 혀 무더기 (터짐): 가운데에서 바깥으로 혀가 뻗는다
function burst(g, x, y, rr, k, sd, f, a = 1) {
  const n = Math.max(6, R(rr / 4));
  for (let i = 0; i < n; i++) { const an = rnd(sd + i) * TAU, d = rr * (0.3 + rnd(sd * 2 + i) * 0.7) * k, s = Math.max(1, (5 - 3 * k) * (0.6 + rnd(i) * 0.6)); flame(g, x + Math.cos(an) * d, y + Math.sin(an) * d * 0.6, s, f + i, k < 0.5 ? 0 : 1, a); }
}

export const DragonFxMethods = {
  // ── 탄 ──
  hp_drgScale(pr) { // 비늘 조각: 돌며 날아간다 (용암 · 금빛)
    const g = this.g, P = pr.gold ? GOLD : pr.lava ? LAVA : SCALE, an = Math.atan2(pr.vy, pr.vx);
    scale(g, pr.x, pr.y, an + Math.sin(this.world.t * 30) * 0.6, 3.2, P);
    if (Math.random() < 0.4) this.parts.push({ x: pr.x, y: pr.y, vx: 0, vy: 0, t: 0.25, max: 0.25, color: P[2], glow: !pr.gold, size: 1 });
  },
  hp_drgGlob(pr) { // 불덩이 침: 녹은 덩이 · 뒤로 불꽃
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), f = fr(this.world);
    for (let i = 1; i <= 3; i++) flame(g, pr.x - c * i * 4, pr.y - s * i * 4 + 3, 4 - i, f + i, 1, 0.8);
    ditherShape(g, (k) => blob(pr.x, pr.y, 3.2, 4, k, 0.9), LAVA[1], 1, 1.2); g.fillStyle = LAVA[2]; g.fillRect(R(pr.x) - 1, R(pr.y) - 1, 2, 1);
  },
  hp_drgFireball(pr) { // 글자 새긴 불덩이: 불꽃 혀 덩이 둘레로 용의 글자 셋이 돈다
    const g = this.g, w = this.world, f = fr(w), an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    for (let i = 0; i < 4; i++) flame(g, pr.x - c * i * 5, pr.y - s * i * 5 + 4, 5 - i, f + i, i ? 1 : 0, 1 - i * 0.18);
    for (let i = 0; i < 3; i++) { const a = w.t * 7 + i * TAU / 3, x = pr.x + Math.cos(a) * 9, y = pr.y - 2 + Math.sin(a) * 5; glyph(g, x, y, 3, i + 2, 1, RUNE, Math.sin(a) > -0.3 ? 0.95 : 0.5, 1, 0.7); }
  },
  hp_drgWindBlade(pr) { // 바람 칼날: 초승달 · 뒤로 바람 결
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    ditherShape(g, FX.crescPts(pr.x, pr.y, an, 7, 3, 2.2), WIND[1], 0.85, 1.4); ditherShape(g, FX.crescPts(pr.x, pr.y, an, 6.5, 1, 1.8), '#ffffff', 0.9, 1.1);
    for (const k of [-1, 1]) for (let i = 2; i < 9; i += 2) { g.fillStyle = hexA(WIND[1], 0.5 - i * 0.05); g.fillRect(R(pr.x - c * i - s * k * 5), R(pr.y - s * i + c * k * 5), 1, 1); }
  },

  // ── 타는 땅 · 금 · 불기둥 ──
  fin_drgBlaze(g, f, A, u, w, ground) { // 불꽃 혀가 듬성듬성 솟은 그을린 땅 (용암이면 녹은 웅덩이 위에)
    const a = fade(A, f, 0.2, 0.5), k = ease(cl(A / 0.25)), F = fr(w, f.seed * 3);
    if (ground) { ditherShape(g, (s) => blob(f.x, f.y, f.r * k, f.seed, s), CHAR, a * 0.6, 1.5);
      if (f.lava) ditherShape(g, (s) => blob(f.x, f.y, f.r * 0.6 * k, f.seed + 4, s), LAVA[1], a * 0.75, 1.4);
      const n = Math.max(3, R(f.r / 5)); for (let i = 0; i < n; i++) { const an = rnd(f.seed + i * 3) * TAU, d = rnd(f.seed + i) * f.r * 0.8 * k; g.fillStyle = hexA(i % 2 ? LAVA[2] : LAVA[1], a * (0.5 + 0.5 * Math.sin(A * 9 + i))); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.6), 1, 1); }
      this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x, f.y, f.r * 0.8, 4)); return; }
    const n = Math.max(3, R(f.r / 6)); for (let i = 0; i < n; i++) { const an = rnd(f.seed * 2 + i) * TAU, d = Math.sqrt(rnd(f.seed + i * 7)) * f.r * 0.75 * k, life = 0.6 + 0.4 * Math.sin(A * 5 + i * 2);
      flame(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, (2 + rnd(i + f.seed) * (f.r > 20 ? 3 : 1.5)) * life * a, F + i, 1); }
    if (Math.random() < 0.05 * f.r / 10) embers(this, f.x + (Math.random() - 0.5) * f.r, f.y, 1);
  },
  fin_drgFissure(g, f, A, u, w, ground) { // 땅이 갈래로 갈라진다 (용암이면 속이 달아올라 불이 새고 · 흙이면 먼지)
    const lava = f.pal === 'lava', a = 1 - cl((A - f.max + 0.4) / 0.4), k = ease(cl(A / 0.16));
    if (ground) { f.rays.forEach(([an, L], i) => crack(g, crackPts(f.x, f.y, an, L, f.seed + i), k, lava ? 3.2 : 2.6, a, lava ? (A < f.max - 0.8 || Math.sin(A * 20 + i) > 0 ? LAVA[2] : LAVA[1]) : null));
      this.finOnce(f, 'd', () => { this.addDecal?.(lava ? 'scorch' : 'crater', f.x, f.y, 14, 4); this.shake = Math.max(this.shake || 0, 3); sfx('crack', { vol: 0.5, rate: lava ? 0.8 : 1.1 }); for (const [an, L] of f.rays) this.finChips(f.x + Math.cos(an) * L * 0.6, f.y + Math.sin(an) * L * 0.42, lava ? LAVA : EARTH, 3, 50, 40); }); return; }
    if (!lava) return; const F = fr(w);
    f.rays.forEach(([an, L], i) => { const pts = crackPts(f.x, f.y, an, L, f.seed + i); for (let j = 2; j < pts.length * k; j += 3) flame(g, pts[j][0], pts[j][1] + 1, 2 * a * (0.6 + 0.4 * Math.sin(A * 8 + j)), F + j, 1);
      if (f.jet && A > 0.28 && A < 0.75) { const q = cl((A - 0.28) / 0.47), e = pts[pts.length - 1], h = Math.sin(Math.PI * q); for (let m = 0; m < 4; m++) flame(g, e[0] + Math.sin(m * 2 + A * 20), e[1] - m * 5 * h, (5 - m) * h, F + m, m < 2 ? 0 : 1); } });
  },
  fin_drgPillar(g, f, A, u, w, ground) { // 불기둥: 땅이 붉게 달다가 불꽃 혀가 겹겹이 솟아오른다
    const F = fr(w, f.seed);
    if (ground) { const k = cl(A / f.at); for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y, f.seed + i * 1.6, 10, f.seed + i, 3), k, 2, 1 - cl((A - f.max + 0.3) / 0.3), LAVA[2]); return; }
    if (A < f.at) { if (Math.random() < 0.3) embers(this, f.x, f.y, 1, 20); return; }
    const q = A - f.at, h = ease(cl(q / 0.12)) * (1 - cl((q - 0.45) / 0.35));
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.4, rate: 1.2 }); embers(this, f.x, f.y - 10, 6, 60); });
    for (let m = 0; m < 6; m++) flame(g, f.x + Math.sin(m * 1.7 + A * 14) * 2, f.y - m * 7 * h, (6 - m * 0.7) * h, F + m, m < 3 ? 0 : 1);
    if (q > 0.4) this.finOnce(f, 'o', () => smoke(this, f.x, f.y - 30, 3));
  },

  // ── 비늘 갑옷 ──
  fin_drgScaleMail(g, f, A, u, w, ground) { // 몸 둘레로 비늘이 날아와 내려앉고 비늘 사이가 달아오른다 (용암 비늘은 틈으로 용암이 흐른다)
    if (ground) return; const p = w.player, P = f.lava ? LAVA : SCALE, a = 1 - cl((A - f.max + 0.3) / 0.3);
    for (let i = 0; i < 9; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7 + (i % 2 ? 0 : Math.PI), side = Math.cos(an) > 0 ? 1 : -1, bx = p.x + side * (6 + (i % 3)), by = p.y - 4 - (i % 4) * 3.2;
      const k = ease(cl((A - i * 0.03) / 0.3)), x = lerp(bx + side * 26, bx, k), y = lerp(by - 14, by, k); scale(g, x, y, Math.PI / 2 + side * 0.4, 2.4, P, a * (k < 1 ? 1 : 0.8)); }
    if (A > 0.4 && Math.random() < (f.lava ? 0.3 : 0.1)) this.parts.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y - 2 - Math.random() * 12, vx: 0, vy: f.lava ? 30 : -16, t: 0.4, max: 0.4, color: P[2], g: f.lava ? 120 : -8, glow: true, size: 1 });
  },
  fin_drgVent(g, f, A, u, w, ground) { // 비늘 틈의 열기: 몸 둘레 여섯 곳에서 불꽃 혀가 바깥으로 뿜는다
    if (ground) return; const p = w.player, F = fr(w), q = cl(A / 0.5), h = Math.sin(Math.PI * q);
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.3, rate: 1.5 }); embers(this, p.x, p.y - 8, 5, 50); });
    for (let i = 0; i < 6; i++) { const an = f.seed + i * TAU / 6, x = p.x + Math.cos(an) * (8 + 14 * q), y = p.y - 6 + Math.sin(an) * (6 + 8 * q); flame(g, x, y + 3, 3.5 * h, F + i, q < 0.4 ? 0 : 1); }
  },
  fin_drgShed(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.45, rate: 1.4 }); this.finChips(w.player.x, w.player.y - 8, SCALE, 8, 90, 40); }); },

  // ── 화염 창 ──
  fin_drgTrail(g, f, A, u, w, ground) { // 달린 길: 그을린 자국 위로 불꽃 혀가 줄지어 탄다
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.max(3, R(L / 10)), a = fade(A, f, 0.1, 0.5), F = fr(w, f.seed);
    if (ground) { const an = Math.atan2(f.y2 - f.y, f.x2 - f.x); crack(g, crackPts(f.x, f.y + 2, an, L, f.seed, 6), cl(A / 0.15), 3, a * 0.7, LAVA[1]); return; }
    for (let i = 0; i <= n; i++) { const q = i / n; if (A < q * 0.15) continue; flame(g, lerp(f.x, f.x2, q) + (rnd(f.seed + i) - 0.5) * 6, lerp(f.y, f.y2, q) + 2 + (rnd(i) - 0.5) * 4, (2 + rnd(f.seed * 2 + i) * 2) * a * (0.7 + 0.3 * Math.sin(A * 7 + i)), F + i, 1); }
  },
  fin_drgSkewer(g, f, A, u, w, ground) { // 창끝에서 불이 앞으로 부채처럼 뿜는다
    if (ground) return; const q = cl(A / 0.4), F = fr(w), c = Math.cos(f.ang), s = Math.sin(f.ang);
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 0.9 }); this.finChips(f.x, f.y - 6, LAVA, 8, 100, 30, true); });
    for (let i = 0; i < 7; i++) { const b = f.ang + (i - 3) * 0.2, d = 4 + 22 * ease(q) * (0.6 + rnd(i) * 0.4); flame(g, f.x + Math.cos(b) * d, f.y - 2 + Math.sin(b) * d * 0.6, 4 * (1 - q) + 1, F + i, q < 0.3 ? 0 : 1); }
    void c; void s;
  },
  fin_drgPlanted(g, f, A, u, w, ground) { // 땅에 비스듬히 꽂힌 불창: 창대를 타고 불이 오르다 터진다
    const F = fr(w), c = Math.cos(f.ang), s = Math.sin(f.ang);
    if (ground) { if (A > f.at) this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x, f.y, 16, 4)); return; }
    if (A < f.at) { const hx = f.x - c * 4, hy = f.y - 3, tx = f.x - c * 20, ty = f.y - 24; const sh = Math.sin(A * 40) * (A > f.at - 0.3 ? 1 : 0);
      stampLine(g, [[hx, hy], [tx + sh, ty]], () => 1.6, ['#1c0e06', '#6a3a1e', '#b07040'], 1); FX.shard(g, hx, hy, Math.PI / 2 - c * 0.3, 6, 2.4, LAVA, 1);
      const heat = cl(A / f.at); for (let i = 0; i < 4; i++) { const q = i / 4; if (q > heat) continue; flame(g, lerp(hx, tx, q), lerp(hy, ty, q) + 2, 2 + heat * 1.5, F + i, heat > 0.7 ? 0 : 1); } void s; return; }
    const q = cl((A - f.at) / 0.5); this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.2 }); this.finChips(f.x, f.y - 6, LAVA, 12, 130, 50); smoke(this, f.x, f.y - 12, 4); });
    burst(g, f.x, f.y, 40, ease(q), 3, F, 1 - q);
  },
  fin_drgWingPass(g, f, A, u, w, ground) { // 불 날개 그림자가 같은 길을 낮게 훑고 지나간다
    const q = cl(A / 0.35), x = lerp(f.x, f.x2, ease(q)), y = lerp(f.y, f.y2, ease(q)), dir = f.x2 >= f.x ? 1 : -1, a = 1 - cl((A - 0.35) / 0.2);
    if (ground) { for (const s2 of [1, -1]) ditherShape(g, () => wingPts(x, y + 4, s2, 1, 26).pts.map(([X, Y]) => [X, y + 4 + (Y - y - 4) * -0.35]), '#000000', a * 0.35, 1.2); return; }
    const flap = Math.sin(A * 22) * 0.25; for (const s2 of [-1, 1]) wing(g, x - dir * 4, y - 14, s2, 0.85 + flap, 19, WING, a * 0.6);
    const F = fr(w); for (let i = 0; i < 4; i++) flame(g, x - dir * (8 + i * 8), y - 6, 3 - i * 0.5, F + i, 1, a);
    if (Math.random() < 0.5) embers(this, x, y - 10, 2, 50);
  },

  // ── 화염 숨결 ──
  fin_drgSplat(g, f, A, u, w, ground) { // 불덩이가 떨어져 철퍽 퍼지며 탄다
    const a = 1 - cl((A - f.max + 0.3) / 0.3), r = f.big ? 14 : 8;
    if (ground) { ditherShape(g, (s) => blob(f.x, f.y, r * ease(cl(A / 0.1)), 5, s), CHAR, a * 0.6, 1.4); return; }
    this.finOnce(f, 's', () => this.finChips(f.x, f.y - 2, LAVA, f.big ? 8 : 4, 60, 30));
    const F = fr(w); for (let i = 0; i < (f.big ? 4 : 2); i++) flame(g, f.x + (i - 1) * 5, f.y + 1, 3 * a, F + i, 1);
  },
  fin_drgWhiteBreath(g, f, A, u, w, ground) { // 숨이 짙어져 희게 타는 불 줄기 — 입에서 겨눈 쪽으로 불꽃 혀가 빽빽이 흐른다
    if (ground) return; const c = Math.cos(f.ang), s = Math.sin(f.ang), q = cl(A / 0.1), a = 1 - cl((A - 0.3) / 0.12), F = fr(w);
    this.finOnce(f, 's', () => sfx('reaction', { vol: 0.7, rate: 0.7 }));
    const n = R(f.len / 5); for (let i = 0; i <= n * q; i++) { const t = i / n, d = t * f.len, wob = Math.sin(i * 1.3 + A * 40) * (1 + t * 3); const x = f.x + c * d - s * wob, y = f.y + s * d + c * wob + 3;
      flame(g, x, y, (2 + t * 3) * a, F + i, t < 0.5 ? 0 : 1); }
    if (Math.random() < 0.6) embers(this, f.x + c * f.len * Math.random(), f.y + s * f.len * Math.random(), 1, 50);
  },
  fin_drgTide(g, f, A, u, w, ground) { // 불의 해일: 앞쪽 땅을 불 물결 마루가 밀고 나간다 (가운데가 앞으로 볼록)
    const c = Math.cos(f.ang), s = Math.sin(f.ang), q = cl(A / 0.8), d = 12 + (f.len - 12) * q, F = fr(w, f.seed), a = 1 - cl((A - 0.85) / 0.25);
    if (ground) { if (q > 0.1 && ((A * 60) | 0) % 6 === 0) this.addDecal?.('scorch', f.x + c * d, f.y + s * d, 10, 4); return; }
    for (let j = -4; j <= 4; j++) { const off = j * 10 + Math.sin(A * 9 + j) * 2, bulge = (1 - (j / 4) ** 2) * 8, x = f.x + c * (d + bulge) - s * off, y = f.y + s * (d + bulge) + c * off * 0.7, hh = 1 - Math.abs(j) / 6;
      for (let m = 0; m < 3; m++) flame(g, x - c * m * 5, y - s * m * 5 + 2, (6 - m * 1.6) * hh * a, F + j + m, m ? 1 : 0); }
    if (Math.random() < 0.5) embers(this, f.x + c * d, f.y + s * d, 2, 60);
  },

  // ── 용의 글자 ──
  fin_drgGlyph(g, f, A, u, w, ground) { // 땅에 불로 용의 글자를 쓴다 → 다 쓰이면 획마다 불꽃이 오르고 → 연기로 사라진다
    const k = cl(A / (f.at * 0.8)), a = 1 - cl((A - f.max + 0.3) / 0.3), s = f.r, F = fr(w, f.seed);
    if (ground) { glyph(g, f.x, f.y, s, f.seed, k, RUNE, a, 0.6, f.small ? 1.2 : 2.2); return; }
    if (k < 1) { const S = strokes(f.seed), i = Math.min(S.length - 1, Math.floor(k * S.length)), st = S[i], q = k * S.length - i, j = Math.min(st.length - 2, Math.floor(q * (st.length - 1))), uu = q * (st.length - 1) - j;
      const tx = f.x + lerp(st[j][0], st[j + 1][0], uu) * s, ty = f.y + lerp(st[j][1], st[j + 1][1], uu) * s * 0.6; flame(g, tx, ty, f.small ? 2 : 3, F, 0); if (Math.random() < 0.5) embers(this, tx, ty, 1, 20); return; }
    const pts = glyphPts(f.x, f.y, s, f.seed, 0.6); pts.forEach(([x, y], i) => { if (i % 2) flame(g, x, y + 1, (f.small ? 1.6 : 2.6) * a * (0.7 + 0.3 * Math.sin(A * 9 + i)), F + i, 1); });
    if (A > f.max - 0.35) this.finOnce(f, 'o', () => smoke(this, f.x, f.y - 4, f.small ? 2 : 4));
  },
  fin_drgGlyphBurst(g, f, A, u, w, ground) { // 글자가 무너지며 획이 불길이 되어 바깥으로 쏟아진다
    if (ground) { this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x, f.y, f.small ? 12 : 40, 4)); return; }
    const q = ease(cl(A / 0.45)), a = 1 - cl((A - 0.4) / 0.3), F = fr(w), n = f.small ? 6 : 12, Rr = f.small ? 26 : 78;
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.6, rate: 0.8 }); smoke(this, f.x, f.y - 6, f.small ? 2 : 5); });
    for (let i = 0; i < n; i++) { const an = f.seed + i * TAU / n + (rnd(i) - 0.5) * 0.3; for (let m = 0; m < 3; m++) { const d = Rr * q * (1 - m * 0.18); flame(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62 + 2, (4 - m) * a * (f.small ? 0.6 : 1), F + i + m, m ? 1 : 0); } }
  },
  fin_drgStar(g, f, A, u, w, ground) { // 대재앙의 별: 비스듬히 떨어지는 불타는 바위 · 긴 불꼬리 · 땅에 닿으면 크게 터진다
    const F = fr(w, f.seed), fall = 0.7, t0 = f.at - fall;
    if (ground) { if (A < f.at && A > t0) { const q = (A - t0) / fall; ditherShape(g, (s) => blob(f.x, f.y + 2, 8 + 20 * q, 2, s, 0.45), '#000000', 0.25 + 0.3 * q, 1.4); }
      if (A >= f.at) { const q = cl((A - f.at) / 0.3); for (let i = 0; i < 9; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 9, 74, f.seed + i), q, 4, 1 - cl((A - f.max + 0.5) / 0.5), LAVA[2]);
        this.finOnce(f, 'd', () => this.addDecal?.('crater', f.x, f.y, 30, 4)); } return; }
    if (A < t0) { if (A > t0 - 0.5) glyph(g, f.x + 50, f.y - 150, 10, f.seed + 7, cl((A - t0 + 0.5) / 0.4), RUNE, 0.9, 1, 1.2); return; }
    if (A < f.at) { const q = (A - t0) / fall, qq = q * q, x = lerp(f.x + 90, f.x, qq), y = lerp(f.y - 170, f.y - 4, qq), an = Math.atan2(170, -90);
      for (let i = 1; i < 10; i++) flame(g, x - Math.cos(an) * i * 7, y - Math.sin(an) * i * 7 + 4, 7 - i * 0.6, F + i, i < 3 ? 0 : 1, 1 - i * 0.07);
      const pts = []; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU; pts.push([x + Math.cos(b) * (9 + rnd(f.seed + i) * 4), y + Math.sin(b) * (8 + rnd(f.seed * 2 + i) * 4)]); } FX.outl(g, pts, ['#1a0604', '#6a1e0e', '#ff8a2a']);
      for (let i = 0; i < 5; i++) { g.fillStyle = LAVA[2]; g.fillRect(R(x + (rnd(i + 3) - 0.5) * 12), R(y + (rnd(i + 9) - 0.5) * 10), 2, 1); } return; }
    const q = cl((A - f.at) / 0.6); this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y - 6, LAVA, 26, 200, 80); smoke(this, f.x, f.y - 20, 10); this.shake = Math.max(this.shake || 0, 8); });
    burst(g, f.x, f.y, 84, ease(q), f.seed, F, 1 - cl((A - f.at - 0.35) / 0.4));
  },
  fin_drgBrand(g, f, A, u, w, ground) { // 맞은 적 머리 위에 글자가 새겨져 타오르다 터진다
    if (ground) return; follow(f, w); const k = cl(A / 0.35), pulse = A > 0.6 ? 0.6 + 0.4 * Math.sin(A * 30) : 1, a = 1 - cl((A - 1.05) / 0.2);
    glyph(g, f.x, f.y - 24, 6, f.seed, k, RUNE, a * pulse, 1, 1.1); if (A > 0.4) flame(g, f.x, f.y - 16, 2.5 * a, fr(w), 0);
  },
  fin_drgEmberArc(g, f, A, u, w, ground) { // 불씨 · 녹은 돌 조각이 둥글게 날아 떨어진다
    const q = cl(A / 0.36), x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q) - Math.sin(Math.PI * q) * 20;
    if (ground) { if (q >= 1) this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x2, f.y2, 6, 4)); return; }
    if (q < 1) { flame(g, x, y + 3, 3, fr(w) + (f.x2 | 0), 0); if (f.rock) FX.outl(g, blob(x, y, 2.6, f.x2, 1, 1), ['#1a0604', '#5a1a0a', LAVA[2]]); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2 - 2, LAVA, 4, 50, 30); });
  },
  fin_drgSun(g, f, A, u, w, ground) { // 떨어지는 태양: 공중에 뜬 불덩이 둘레로 불꽃 혀가 돌고 · 끝에 땅으로 떨어진다
    const F = fr(w), drop = cl((A - 1.85) / 0.15), y = lerp(f.y, f.gy, drop * drop), grow = ease(cl(A / 0.3));
    if (ground) { ditherShape(g, (s) => blob(f.x, f.gy + 2, 10 * grow, 3, s, 0.4), '#000000', 0.25, 1.3); return; }
    if (A > 2.0) return; for (let i = 0; i < 10; i++) { const an = A * 3 + i * TAU / 10, x = f.x + Math.cos(an) * 9 * grow, yy = y + Math.sin(an) * 9 * grow; flame(g, x, yy + 3, 3 * grow, F + i, 1); }
    ditherShape(g, (s) => blob(f.x, y, 7 * grow, 6, s, 1), '#ffd040', 1, 1.3); ditherShape(g, (s) => blob(f.x - 1, y - 1, 4 * grow, 2, s, 1), '#fff6d0', 1, 1.1);
  },
  fin_drgSunRay(g, f, A, u, w, ground) { // 태양에서 떨어지는 불방울 (점선 불티 줄 · 땅에 닿으면 튄다)
    if (ground) return; const q = cl(A / 0.12), x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q);
    for (let i = 0; i < 6; i++) { const t = q - i * 0.06; if (t < 0) break; g.fillStyle = hexA(i ? LAVA[1] : '#fff6d0', 1 - i * 0.15); g.fillRect(R(lerp(f.x, f.x2, t)), R(lerp(f.y, f.y2, t)), i ? 1 : 2, i ? 2 : 3); }
    if (q >= 1) { this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, LAVA, 4, 60, 30, true)); flame(g, f.x2, f.y2 + 1, 3 * (1 - cl((A - 0.12) / 0.2)), fr(w), 0); } void x; void y;
  },

  // ── 비상 · 낚아채기 · 강하 ──
  fin_drgWingShadow(g, f, A, u, w, ground) { // 날아 있는 동안 땅에 불 날개 그림자가 따라가며 불티가 떨어진다
    const p = w.player, a = fade(A, f, 0.15, 0.2), flap = Math.sin(A * 14) * 0.2;
    if (ground) { for (const s of [1, -1]) ditherShape(g, () => wingPts(p.x, p.y + 4, s, 0.9 + flap, 22).pts.map(([X, Y]) => [X, p.y + 4 + (Y - p.y - 4) * -0.3]), '#1a0604', a * 0.45, 1.2); return; }
    if (Math.random() < 0.5) this.parts.push({ x: p.x + (Math.random() - 0.5) * 36, y: p.y - 20, vx: 0, vy: 40, t: 0.45, max: 0.45, color: Math.random() < 0.5 ? '#ffb04a' : '#ff6a1e', g: 60, glow: true, size: 1, floor: p.y + 3 });
  },
  fin_drgScaleFall(g, f, A, u, w, ground) { // 하늘에서 비늘 조각이 떨어져 땅에 박혀 달아오른다
    if (ground) { if (A > f.at) ditherShape(g, (s) => blob(f.x, f.y + 1, 5, 2, s, 0.4), CHAR, 0.5 * (1 - cl((A - f.max + 0.3) / 0.3)), 1.2); return; }
    if (A < f.at) { const q = A / f.at, y = lerp(f.y - 90, f.y, q * q); scale(g, f.x, y, Math.PI / 2, 3.4, SCALE); for (let i = 1; i < 5; i++) { g.fillStyle = hexA(SCALE[2], 0.5 - i * 0.1); g.fillRect(R(f.x), R(y - i * 4 - 4), 1, 2); } return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 2, SCALE, 5, 60, 40); sfx('hitArmor', { vol: 0.3, rate: 1.6 }); });
    const a = 1 - cl((A - f.max + 0.3) / 0.3); scale(g, f.x, f.y - 3, Math.PI / 2 + 0.2, 3.4, SCALE, a); flame(g, f.x, f.y, 2.5 * a * (1 - cl((A - f.at) / 0.6)), fr(w), 0);
  },
  fin_drgGrip(g, f, A, u, w, ground) { // 움켜쥔 적을 불이 휘감는다
    if (ground) return; const e = follow(f, w); if (!e) return; const F = fr(w);
    for (let i = 0; i < 5; i++) { const an = A * 8 + i * TAU / 5, x = f.x + Math.cos(an) * 7, y = f.y - 6 + Math.sin(an) * 4 - (e.carryH || 0); flame(g, x, y + 3, 2.6, F + i, Math.sin(an) > 0 ? 0 : 1, Math.sin(an) > -0.3 ? 1 : 0.5); }
  },
  fin_drgHurl(g, f, A, u, w, ground) { // 내던진 적 뒤로 불꼬리
    if (ground) return; const e = follow(f, w); if (!e) return; (f.tr ||= []).push([f.x, f.y]); if (f.tr.length > 8) f.tr.shift();
    f.tr.forEach(([x, y], i) => flame(g, x, y - 2, 1 + i * 0.5, fr(w) + i, i > 5 ? 0 : 1, 0.4 + i * 0.07));
  },
  fin_drgBoom(g, f, A, u, w, ground) { // 터짐: 불꽃 혀가 바깥으로 쏟아지고 연기가 오른다
    if (ground) { this.finOnce(f, 'd', () => this.addDecal?.('crater', f.x, f.y, 20, 4)); for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, f.seed + i, 30, f.seed + i), cl(A / 0.2), 3, 1 - cl((A - 0.4) / 0.4), LAVA[2]); return; }
    const q = ease(cl(A / 0.5)); this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); this.finChips(f.x, f.y - 6, LAVA, 16, 150, 60); smoke(this, f.x, f.y - 12, 6); });
    burst(g, f.x, f.y, 54, q, f.seed, fr(w), 1 - cl((A - 0.35) / 0.4));
  },
  fin_drgDrip(g, f, A, u, w, ground) { // 뛰는 길에서 불덩이가 떨어진다
    if (ground) return; const q = cl(A / 0.25), y = lerp(f.y - f.h, f.y, q * q);
    if (q < 1) { flame(g, f.x, y + 3, 3, fr(w) + (f.x | 0), 0); return; } this.finOnce(f, 'h', () => this.finChips(f.x, f.y - 2, LAVA, 4, 50, 30));
  },
  fin_drgHellGate(g, f, A, u, w, ground) { // 지옥문: 땅이 녹아 용암 구덩이가 열리고 · 불꽃 고리가 퍼졌다 조여든다
    const a = 1 - cl((A - f.max + 0.6) / 0.6), open = ease(cl(A / 0.3)), F = fr(w, f.seed);
    if (ground) { ditherShape(g, (s) => blob(f.x, f.y, 36 * open, f.seed, s, 0.62), CHAR, a * 0.8, 1.5); ditherShape(g, (s) => blob(f.x, f.y, 28 * open, f.seed + 2, s, 0.62), LAVA[1], a * 0.9, 1.4);
      for (let i = 0; i < 7; i++) { const an = f.seed + i * 0.9, d = rnd(f.seed + i) * 18 * open, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.62; FX.outl(g, blob(x, y, 4, f.seed + i * 3, 1, 0.6), ['#1a0604', '#3a140a', '#6a2a14'], a, false); } // 식은 껍질
      for (let i = 0; i < 10; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 10, 60 * open, f.seed + i), 1, 2.4, a * 0.8, LAVA[2]);
      this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x, f.y, 40, 4)); return; }
    if (A < 1.2) { const r = A < 0.5 ? 90 * (A / 0.5) : 90 - 70 * Math.min(1, (A - 0.5) / 0.6), n = Math.max(8, R(r / 4));
      for (let i = 0; i < n; i++) { const an = i * TAU / n + A * (A < 0.5 ? 1 : -2), x = f.x + Math.cos(an) * r, y = f.y + Math.sin(an) * r * 0.7; flame(g, x, y + 2, 4 + Math.sin(i * 2 + A * 12), F + i, A < 0.5 ? 1 : 0); } }
    if (Math.random() < 0.15) { const an = Math.random() * TAU, d = Math.random() * 24; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.6, vx: 0, vy: -30, t: 0.4, max: 0.4, color: LAVA[2], g: 120, glow: true, size: 1 }); flame(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, 2, F, 1); }
  },

  // ── 용 발톱 ──
  fin_drgClawMarks(g, f, A, u, w, ground) { // 땅에 세 줄 불 발톱 자국 · 자국을 따라 불꽃 혀
    const a = fade(A, f, 0.05, 0.5), c = Math.cos(f.ang), s = Math.sin(f.ang), nx = -s, ny = c, F = fr(w);
    for (let j = -1; j <= 1; j++) { const x1 = f.x - c * 4 + nx * (j * 7 - 12), y1 = f.y + (ny * (j * 7 - 12)) * 0.6, x2 = f.x + c * 4 + nx * (j * 7 + 12), y2 = f.y + (ny * (j * 7 + 12)) * 0.6;
      if (ground) { crack(g, [[x1, y1], [lerp(x1, x2, 0.5) + c * 3, lerp(y1, y2, 0.5)], [x2, y2]], cl(A / 0.1), 2.6 - Math.abs(j) * 0.5, a, LAVA[2]); continue; }
      for (let i = 1; i < 4; i++) flame(g, lerp(x1, x2, i / 4), lerp(y1, y2, i / 4) + 1, 2 * a * (0.7 + 0.3 * Math.sin(A * 9 + i + j)), F + i + j * 3, 1); }
  },
  fin_drgWound(g, f, A, u, w, ground) { // 적 몸에 남은 세 줄 상처가 달아오르다 터진다
    if (ground) return; follow(f, w); const c = Math.cos(f.ang + 1.2), s = Math.sin(f.ang + 1.2), glow = cl(A / 0.6);
    if (A < 0.6) { for (let j = -1; j <= 1; j++) { const ox = j * 3, x1 = f.x + ox - c * 6, y1 = f.y - 8 - s * 6, x2 = f.x + ox + c * 6, y2 = f.y - 8 + s * 6; stampLine(g, [[x1, y1], [x2, y2]], () => 1, ['#2a0604', glow > 0.5 ? LAVA[2] : LAVA[1], '#fff6d0'], 0.9); } return; }
    this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, LAVA, 8, 90, 40, true); sfx('reaction', { vol: 0.35, rate: 1.4 }); });
    burst(g, f.x, f.y - 4, 16, ease(cl((A - 0.6) / 0.15)), f.id || 1, fr(w), 1 - cl((A - 0.6) / 0.15));
  },
  fin_drgClawUp(g, f, A, u, w, ground) { // 뒤집어 올려 할퀴기: 아래에서 위로 휘는 불 발톱 세 줄
    if (ground) return; const p = w.player, q = ease(cl(A / 0.12)), a = 1 - cl((A - 0.15) / 0.2), c = Math.cos(f.ang), dir = c >= 0 ? 1 : -1;
    for (let j = 0; j < 3; j++) { const ox = p.x + dir * (14 + j * 5), oy = p.y - 6; ditherShape(g, FX.crescPts(ox, oy, -Math.PI / 2 + dir * 0.6, 16 + j * 3, 3, 2.0 * q), j === 1 ? LAVA[2] : LAVA[1], a, 1.3); }
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 0.9 }));
  },
  fin_drgGiantClaw(g, f, A, u, w, ground) { // 용의 발톱: 큰 비늘 발이 위에서 내려와 땅을 다섯 줄로 긁는다
    const c = Math.cos(f.ang), dir = c >= 0 ? 1 : -1;
    if (ground) { if (A < f.at) { const q = A / f.at; ditherShape(g, (s) => blob(f.x, f.y + 2, 10 + 16 * q, 4, s, 0.4), '#000000', 0.15 + 0.3 * q, 1.3); return; }
      const q = cl((A - f.at) / 0.12), a = 1 - cl((A - f.max + 0.4) / 0.4); for (let j = 0; j < 5; j++) { const ox = (j - 2) * 8; crack(g, [[f.x + ox - dir * 18, f.y - 6 + j], [f.x + ox, f.y], [f.x + ox + dir * 22, f.y + 6 - j]], q, 3, a, LAVA[2]); }
      this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x, f.y, 26, 4)); return; }
    const q = cl(A / f.at), drop = q * q, by = lerp(f.y - 90, f.y - 10, drop), a = 1 - cl((A - f.at - 0.2) / 0.3);
    if (a <= 0) return; if (A > f.at) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y - 4, LAVA, 16, 150, 60); });
    const rake = A > f.at ? ease(cl((A - f.at) / 0.12)) * dir * 16 : 0, bx = f.x + rake;
    for (let i = 0; i < 4; i++) { const tx = bx - 15 + i * 10, ty = by - 4 + Math.abs(i - 1.5) * 3; // 굽은 발톱 넷 (뼈빛 갈고리 · 밑동은 비늘)
      ditherShape(g, FX.crescPts(tx - dir * 6, ty - 2, dir * 0.3, 14, 4, 1.5), '#e8dcc0', a, 1.2); ditherShape(g, FX.crescPts(tx - dir * 6, ty - 2, dir * 0.3, 13, 1.2, 1.2), '#ffffff', a, 1.0);
      scale(g, tx - dir * 8, ty - 12, -Math.PI / 2, 3.4, SCALE, a); }
    for (let i = 0; i < 3; i++) flame(g, bx - 8 + i * 8, by - 16, 2.5 * a, fr(w) + i, 1);
  },

  // ── 용언: 날개 ──
  fin_drgWingGlyph(g, f, A, u, w, ground) { // 떠난 자리에 바람으로 쓴 날개 글자가 맴돌다 터진다
    if (ground) return; const k = cl(A / 0.3), a = A < f.at ? 1 : 1 - cl((A - f.at) / 0.15), sway = Math.sin(A * 8) * 1.5;
    glyph(g, f.x + sway, f.y - 12, 8, f.seed, k, WIND, a * 0.9, 1, 1.2);
    for (let i = 0; i < 2; i++) { const an = A * 6 + i * Math.PI; ditherShape(g, FX.crescPts(f.x, f.y - 10, an, 14, 2, 1.6, 0.6), WIND[1], a * 0.55, 1.3); }
    if (A > f.at) this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 1.3 }));
  },
  fin_drgWingBeat(g, f, A, u, w, ground) { // 내려앉으며 바람 날개가 펼쳐져 아래로 친다 · 흙먼지
    if (ground) return; const q = cl(A / 0.25), open = q < 0.5 ? q * 2 : 1 - (q - 0.5) * 1.2, a = 1 - cl((A - 0.3) / 0.2);
    for (const s of [-1, 1]) wing(g, f.x, f.y - 12, s, open, 22, WIND, a * 0.8, -0.2 + q * 0.4);
    this.finOnce(f, 'd', () => { this.finChips(f.x, f.y, EARTH, 10, 110, 10); sfx('dash', { vol: 0.5, rate: 0.8 }); });
  },
  fin_drgWindCut(g, f, A, u, w, ground) { // 지나온 길을 바람 칼날이 길게 긋는다
    if (ground) return; const q = ease(cl(A / 0.1)), a = 1 - cl((A - 0.15) / 0.3), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), nx = -(f.y2 - f.y) / (L || 1), ny = (f.x2 - f.x) / (L || 1);
    ditherShape(g, (s) => { const o = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * q; o.push([lerp(f.x, f.x2, t) + nx * 5 * Math.sin(Math.PI * t) * s, lerp(f.y, f.y2, t) - 8 + ny * 5 * Math.sin(Math.PI * t) * s]); } for (let i = 12; i >= 0; i--) { const t = i / 12 * q; o.push([lerp(f.x, f.x2, t) - nx * 1.5 * s, lerp(f.y, f.y2, t) - 8 - ny * 1.5 * s]); } return o; }, WIND[1], a, 1.4);
    for (let i = 0; i < L * q; i += 2) { g.fillStyle = hexA('#ffffff', a); g.fillRect(R(lerp(f.x, f.x2, i / L) + nx * 2), R(lerp(f.y, f.y2, i / L) - 8 + ny * 2), 1, 1); }
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 1.1 }));
  },
  fin_drgStormWings(g, f, A, u, w, ground) { // 폭풍 날개: 큰 바람 날개가 등 뒤로 활짝 폈다가 앞으로 쳐서 돌풍이 앞쪽을 쓸어 간다
    const c = Math.cos(f.ang), s = Math.sin(f.ang), dir = c >= 0 ? 1 : -1;
    if (ground) { if (A > 0.3) this.finOnce(f, 'd', () => this.finChips(f.x + c * 40, f.y + s * 30, EARTH, 14, 160, 10)); return; }
    const raise = ease(cl(A / 0.28)), beat = ease(cl((A - 0.28) / 0.1)), a = 1 - cl((A - 0.55) / 0.25);
    for (const sd of [-1, 1]) wing(g, f.x - dir * 3, f.y - 14, sd, raise * (1 - beat * 0.6), 34, WIND, a * 0.85, 0.3 * raise - beat * 0.6);
    if (A > 0.3) { const q = cl((A - 0.3) / 0.35); this.finOnce(f, 's', () => sfx('dash', { vol: 0.8, rate: 0.6 }));
      for (let i = 0; i < 9; i++) { const b = f.ang + (i - 4) * 0.14, d0 = 20 + q * 110 * (0.7 + rnd(i) * 0.3); ditherShape(g, FX.crescPts(f.x + Math.cos(b) * d0, f.y - 6 + Math.sin(b) * d0 * 0.7, b, 8, 2.5, 1.6), i % 2 ? WIND[1] : '#ffffff', (1 - q) * 0.8, 1.3); } }
  },

  // ── 용언: 하늘 ──
  fin_drgMeteor(g, f, A, u, w, ground) { // 작은 운석: 불꼬리를 끌며 비스듬히 떨어진다
    const fall = 0.45, t0 = f.at - fall, F = fr(w, f.seed);
    if (ground) { if (A > t0 && A < f.at) ditherShape(g, (s) => blob(f.x, f.y + 2, 4 + 10 * (A - t0) / fall, 2, s, 0.45), '#000000', 0.3, 1.3); if (A >= f.at) { this.finOnce(f, 'd', () => this.addDecal?.('crater', f.x, f.y, 12, 4)); for (let i = 0; i < 5; i++) crack(g, crackPts(f.x, f.y, f.seed + i * 1.3, 22, f.seed + i), cl((A - f.at) / 0.15), 2.4, 1 - cl((A - f.max + 0.3) / 0.3), LAVA[2]); } return; }
    if (A < t0) return;
    if (A < f.at) { const q = (A - t0) / fall, x = lerp(f.x + 50, f.x, q * q), y = lerp(f.y - 110, f.y - 3, q * q), an = Math.atan2(110, -50);
      for (let i = 1; i < 6; i++) flame(g, x - Math.cos(an) * i * 5, y - Math.sin(an) * i * 5 + 3, 4.5 - i * 0.6, F + i, i < 2 ? 0 : 1); FX.outl(g, blob(x, y, 4.5, f.seed, 1, 0.9), ['#1a0604', '#5a1a0a', '#ff8a2a']); return; }
    const q = cl((A - f.at) / 0.4); this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.1 }); this.finChips(f.x, f.y - 4, LAVA, 10, 120, 50); smoke(this, f.x, f.y - 8, 3); });
    burst(g, f.x, f.y, 30, ease(q), f.seed, F, 1 - q);
  },
  fin_drgSkyGlyph(g, f, A, u, w, ground) { // 하늘의 글자: 적 머리 위 높이 불 글자가 뜨고 · 글자에서 운석이 내리꽂힌다
    follow(f, w); const gx = f.x, gy = f.y - 60, F = fr(w, f.seed);
    if (ground) { if (A >= f.at) { this.finOnce(f, 'd', () => this.addDecal?.('scorch', f.x, f.y, 12, 4)); for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y, f.seed + i * 1.6, 18, f.seed + i), cl((A - f.at) / 0.1), 2.2, 1 - cl((A - f.max + 0.3) / 0.3), LAVA[2]); } return; }
    const k = cl(A / 0.35), a = A < f.at ? 1 : 1 - cl((A - f.at) / 0.25); glyph(g, gx, gy, 8, f.seed, k, RUNE, a, 1, 1.2);
    if (A > f.at - 0.18 && A < f.at) { const q = (A - f.at + 0.18) / 0.18, y = lerp(gy + 6, f.y - 3, q * q); for (let i = 1; i < 5; i++) flame(g, gx, y - i * 6 + 3, 4 - i * 0.6, F + i, i < 2 ? 0 : 1); FX.outl(g, blob(gx, y, 3.5, f.seed, 1, 0.9), ['#1a0604', '#5a1a0a', '#ff8a2a']); }
    if (A >= f.at) { const q = cl((A - f.at) / 0.35); this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.45, rate: 1.3 }); this.finChips(f.x, f.y - 4, LAVA, 8, 100, 40); }); burst(g, f.x, f.y, 24, ease(q), f.seed, F, 1 - q); }
  },

  // ── 용언: 비늘 ──
  fin_drgGoldMail(g, f, A, u, w, ground) { // 금빛 비늘이 몸 둘레에 겹겹이 내려앉고 반짝인다
    if (ground) return; const p = w.player, a = 1 - cl((A - 0.6) / 0.3);
    for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1, k = ease(cl((A - i * 0.04) / 0.25)), bx = p.x + side * (7 + (i >> 2)), by = p.y - 3 - (i >> 1) * 3.4; scale(g, lerp(bx + side * 18, bx, k), lerp(by - 10, by, k), Math.PI / 2 + side * 0.4, 2.4, GOLD, a); }
    if (A > 0.3 && A < 0.5) FX.glint(g, p.x + 6, p.y - 16, 4, GOLD[2], 1 - cl((A - 0.3) / 0.2));
  },
  fin_drgOrbit(g, f, A, u, w, ground) { // 비늘 여섯이 몸 둘레를 돈다 (뒤쪽 반은 몸 뒤에)
    const p = w.player, a = fade(A, f, 0.15, 0.3);
    for (let i = 0; i < 6; i++) { const an = f.a0 + i * TAU / 6 + A * 4, back = Math.sin(an) < 0; if (back !== !!ground) continue; const x = p.x + Math.cos(an) * 28, y = p.y - 4 + Math.sin(an) * 18;
      scale(g, x, y, an + Math.PI / 2, 3.2, GOLD, a); if (!ground && Math.random() < 0.08) this.parts.push({ x, y, vx: 0, vy: -6, t: 0.3, max: 0.3, color: GOLD[2], size: 1 }); }
  },
  fin_drgMirrors(g, f, A, u, w, ground) { // 황금 비늘 거울 여섯이 솟고 · 빛이 거울 사이를 별 모양으로 튄다
    const M = f.pts, rise = ease(cl(A / 0.3)), a = 1 - cl((A - f.max + 0.3) / 0.3);
    if (ground) { for (const [x, y] of M) ditherShape(g, (s) => blob(x, y + 2, 6, 3, s, 0.35), '#000000', 0.3 * a, 1.2); return; }
    for (const [x, y] of M) { FX.outl(g, [[x - 3, y], [x - 4, y - 9 * rise], [x, y - 13 * rise], [x + 4, y - 9 * rise], [x + 3, y]], GOLD, a); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x - 1), R(y - 9 * rise), 1, R(6 * rise)); }
    for (let k = 0; k < 6; k++) { const t0 = 0.45 + k * 0.08, q = cl((A - t0) / 0.08); if (q <= 0 || A > t0 + 0.5) continue; const [x1, y1] = M[k], [x2, y2] = M[(k + 2) % 6], la = 1 - cl((A - t0 - 0.2) / 0.3);
      FX.dLine(g, x1, y1 - 9, lerp(x1, x2, q), lerp(y1, y2, q) - 9, GOLD[1], 1.4, la * a, GOLD[2]); if (q < 1) FX.glint(g, lerp(x1, x2, q), lerp(y1, y2, q) - 9, 4, GOLD[2], la); else this.finOnce(f, 'g' + k, () => { sfx('freeze', { vol: 0.35, rate: 1.6 }); this.finChips(x2, y2 - 9, GOLD, 4, 60, 20, true); }); }
  },

  // ── 용언: 대지 ──
  fin_drgEarthGlyph(g, f, A, u, w, ground) { // 금 끝에 흙 글자가 파이고 · 흙이 터져 오른다
    if (!ground) { if (A > f.at) this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 2, EARTH, 10, 90, 70); sfx('crack', { vol: 0.35, rate: 1.4 }); }); return; }
    const k = cl(A / 0.4), a = 1 - cl((A - f.at) / 0.4); glyph(g, f.x, f.y, 9, f.seed, k, [CHAR, '#3a2a1a', EARTH[1]], a, 0.6, 1.2);
  },
  fin_drgRock(g, f, A, u, w, ground) { // 솟는 바위: 땅이 갈라지며 뾰족한 바위가 솟았다 가라앉는다 (문장이면 바위에 글자)
    const h0 = f.big ? 26 : 18;
    if (ground) { if (A > f.at - 0.1) for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y, f.seed + i * 1.6, f.big ? 16 : 12, f.seed + i, 3), cl((A - f.at + 0.1) / 0.1), 2.2, 1 - cl((A - f.max + 0.3) / 0.3), null); return; }
    if (A < f.at) { if (Math.random() < 0.2) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y, vx: 0, vy: -20, t: 0.3, max: 0.3, color: EARTH[2], g: 100, size: 1 }); return; }
    const q = A - f.at, h = h0 * ease(cl(q / 0.1)) * (1 - cl((q - 0.6) / 0.3)); if (h < 1) return;
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 2, EARTH, 8, 100, 60); sfx('crack', { vol: 0.4, rate: 1.2 }); });
    const wd = f.big ? 8 : 6; FX.outl(g, [[f.x - wd, f.y + 1], [f.x - wd * 0.6, f.y - h * 0.6], [f.x - 1, f.y - h], [f.x + wd * 0.4, f.y - h * 0.75], [f.x + wd, f.y + 1]], EARTH, 1);
    if (f.glyph && h > 12) glyph(g, f.x, f.y - h * 0.45, 3.5, f.seed + 11, 1, ['#2a1a0a', '#e0b860', '#fff0c0'], 1, 1, 0.6);
  },

  // ── 용언: 침묵 ──
  fin_drgSeal(g, f, A, u, w, ground) { // 침묵의 낙인: 적 머리 위 검은 글자가 차오르다 몸에 찍힌다
    if (ground) return; follow(f, w); const k = cl(A / 0.4);
    if (A < f.at) { const hov = f.y - 26 + Math.sin(A * 4) * 1.5; glyph(g, f.x, hov, 7, f.seed, k, INK, 1, 1, 1.3); for (let i = 0; i < 2; i++) if (Math.random() < 0.1) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: hov + 6, vx: 0, vy: 14, t: 0.4, max: 0.4, color: INK[2], size: 1 }); return; }
    const q = cl((A - f.at) / 0.1); glyph(g, f.x, lerp(f.y - 26, f.y - 8, q), 7 * (1 + q * 0.3), f.seed, 1, INK, 1 - cl((A - f.at - 0.1) / 0.2), 1, 1.6);
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 8, INK, 10, 90, 30); sfx('hitHeavy', { vol: 0.5, rate: 1.1 }); });
  },
  fin_drgMute(g, f, A, u, w, ground) { // 입을 막는 글자: 침묵한 적의 얼굴 앞에 빗장처럼 가로지른 검은 획
    if (ground) return; follow(f, w); const a = fade(A, f, 0.2, 0.4), k = cl(A / 0.3), y = f.y - 12;
    stampLine(g, [[f.x - 5 * k, y - 2], [f.x + 5 * k, y + 2]], () => 1.2, INK, a); stampLine(g, [[f.x - 4 * k, y + 2], [f.x + 4 * k, y - 2]], () => 1, INK, a * 0.9);
    if (Math.random() < 0.04) this.parts.push({ x: f.x, y, vx: (Math.random() - 0.5) * 10, vy: -8, t: 0.6, max: 0.6, color: INK[1], size: 2, puff: true });
  },
  fin_drgInk(g, f, A, u, w, ground) { // 먹물 바다: 내 둘레 땅에 먹물이 번지고 · 글자 조각이 떠다닌다
    const a = fade(A, f, 0.4, 0.6), k = ease(cl(A / 0.5));
    if (ground) { ditherShape(g, (s) => blob(f.x, f.y, f.r * k, f.seed, s, 0.6), INK[0], a * 0.65, 1.6); ditherShape(g, (s) => blob(f.x, f.y, f.r * 0.7 * k, f.seed + 3, s, 0.6), INK[1], a * 0.4, 1.5);
      for (let i = 0; i < 5; i++) { const an = f.seed + i * 1.3 + A * 0.3, d = f.r * (0.3 + rnd(i + f.seed) * 0.45) * k; glyph(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, 5, f.seed + i, 1, [INK[0], INK[1], INK[2]], a * 0.7, 0.6, 0.8); } return; }
    if (Math.random() < 0.15) { const an = Math.random() * TAU, d = Math.random() * f.r * k; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.6, vx: 0, vy: -10, t: 0.8, max: 0.8, color: INK[2], g: -3, size: 1 }); }
  },
  fin_drgDarkGlyph(g, f, A, u, w, ground) { // 침묵의 그늘: 큰 검은 글자가 하늘에서 천천히 내려와 땅에 찍히고 · 땅이 갈라진다
    if (ground) { if (A < f.at) { const q = A / f.at; ditherShape(g, (s) => blob(f.x, f.y + 2, 18 + 30 * q, 4, s, 0.45), '#000000', 0.15 + 0.35 * q, 1.4); return; }
      const q = cl((A - f.at) / 0.15), a = 1 - cl((A - f.max + 0.5) / 0.5); glyph(g, f.x, f.y, 34, f.seed, 1, [INK[0], INK[0], INK[1]], a * 0.85, 0.6, 3.2); for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 8, 70, f.seed + i), q, 3, a, INK[2]); return; }
    if (A < f.at) { const q = A / f.at, y = lerp(f.y - 120, f.y - 4, q * q * q); glyph(g, f.x, y, 30, f.seed, cl(A / 0.4), INK, 1, 0.75, 3); for (let i = 0; i < 2; i++) if (Math.random() < 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * 50, y: y + 10, vx: 0, vy: -16, t: 0.5, max: 0.5, color: INK[2], size: 1 }); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y - 4, INK, 24, 180, 60); for (let i = 0; i < 6; i++) this.parts.push({ x: f.x + (Math.random() - 0.5) * 60, y: f.y, vx: (Math.random() - 0.5) * 40, vy: -20, t: 1, max: 1, color: '#2a2034', g: -4, size: 4, puff: true }); });
  },

  // ── 용언: 벼락 ──
  fin_drgSkyBolt(g, f, A, u, w, ground) { // 하늘(또는 벼락 글자)에서 꺾여 내리꽂히는 벼락 · 땅이 그을린다
    follow(f, w); if (A < f.at) { if (!ground && A > f.at - 0.15) { for (let i = 0; i < 3; i++) { g.fillStyle = hexA(BOLT[2], 0.7); g.fillRect(R(f.x + (rnd(i + A * 30) - 0.5) * 14), R(f.y - 4 - rnd(i * 3 + A * 20) * 10), 1, 1); } } return; }
    const q = A - f.at, a = 1 - cl((q - 0.08) / 0.2);
    if (ground) { this.finOnce(f, 'd', () => this.addDecal?.('char', f.x, f.y, f.big ? 10 : 7, 4)); for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y, f.seed + i * 1.6, f.big ? 16 : 10, f.seed + i, 3), 1, 1.6, a, BOLT[1]); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 2.2 }); this.finChips(f.x, f.y - 4, BOLT, 6, 90, 40, true); });
    if (a > 0) bolt(g, f.fromX ?? f.x + 10, f.fromY ?? f.y - 150, f.x, f.y - 2, f.seed + (q > 0.06 ? 1 : 0), a, f.big ? 2.2 : 1.6);
  },
  fin_drgSpark(g, f, A, u, w, ground) { // 남는 전기: 적 몸 둘레로 짧은 번개가 탁탁 튄다
    if (ground) return; follow(f, w); if ((A * 20 | 0) % 3) return; const sd = (A * 20 | 0) + f.seed, an = rnd(sd) * TAU, x1 = f.x + Math.cos(an) * 6, y1 = f.y - 8 + Math.sin(an) * 8;
    stampLine(g, [[x1, y1], [x1 + (rnd(sd + 1) - 0.5) * 8, y1 + (rnd(sd + 2) - 0.5) * 8], [f.x + (rnd(sd + 3) - 0.5) * 10, f.y - 8 + (rnd(sd + 4) - 0.5) * 10]], () => 1, BOLT, 0.9);
  },
  fin_drgThunderGlyph(g, f, A, u, w, ground) { // 뇌신의 글자: 하늘에 번개로 쓴 글자 · 획을 타고 전기가 흐른다
    if (ground) return; const k = cl(A / 0.45), a = 1 - cl((A - f.max + 0.3) / 0.3), jit = (A * 30 | 0) % 2;
    glyph(g, f.x + jit, f.y, 16, f.seed, k, BOLT, a, 1, 1.8);
    if (k >= 1) { const pts = glyphPts(f.x, f.y, 16, f.seed); for (let i = 0; i < 3; i++) { const [x, y] = pts[(A * 40 + i * 5 | 0) % pts.length]; FX.glint(g, x, y, 3, BOLT[2], a); } }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('crack', { vol: 0.5, rate: 2.2 }));
  },
};

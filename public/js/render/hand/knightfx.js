// 기사 스킬 핵 단계 그림 (sim/hand/knight.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 금빛 칼 · 방패 · 대검 그림 · 칼자국 · 갈라진 땅 · 하늘 조각 (빛기둥 · 맨 고리 없음)
// 몸을 두르는 것(돌던 방패 · 솟는 칼 · 울타리)은 몸 뒤쪽 반은 바닥 층에서, 앞쪽 반만 공중 층에서
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const GOLD = ['#3a2408', '#e8b030', '#fff2b0'], METAL = ['#1a1a22', '#8a909a', '#e8ecf2'], ROCK = ['#14100c', '#6e6458', '#b8ac98'];
const EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], FIELD = ['#10203a', '#3a5a9a', '#9ab8e8'], GLASS = ['#2a3a5a', '#bcd8f0', '#ffffff'], WOOD = ['#1c120a', '#6a4626', '#9a7046'];
const HOLYF = 'sepia(0.25) saturate(1.4) brightness(1.2)'; // 심판 대검: 은빛에 금기만
const GOLDF = 'sepia(0.7) saturate(2.2) hue-rotate(-8deg) brightness(1.15)';

// 땅의 금 (끝으로 갈수록 가늘게)
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 연(鳶) 방패: 가운데 (x, y) · 너비 s · 옆으로 돌면 sq 만큼 좁아진다
function shieldPts(x, y, s, sq = 1, rot = 0) {
  const h = s * 1.25, w = s / 2 * sq, raw = [[-w, -h * 0.45], [-w * 0.6, -h * 0.55], [w * 0.6, -h * 0.55], [w, -h * 0.45], [w * 0.92, h * 0.05], [w * 0.5, h * 0.33], [0, h * 0.5], [-w * 0.5, h * 0.33], [-w * 0.92, h * 0.05]];
  const c = Math.cos(rot), sn = Math.sin(rot); return raw.map(([px, py]) => [x + px * c - py * sn, y + px * sn + py * c]);
}
function shield(g, x, y, s, a = 1, sq = 1, rot = 0, P = GOLD) {
  FX.outl(g, shieldPts(x, y, s, sq, rot), P, a, false);
  FX.outl(g, shieldPts(x, y, s * 0.68, sq, rot), FIELD, a, false);
  if (sq > 0.35) { const c = Math.cos(rot), sn = Math.sin(rot), h = s * 0.55; g.fillStyle = hexA(P[2], a); // 가운데 십자
    for (let i = -h * 0.6; i <= h * 0.5; i++) g.fillRect(R(x - i * sn), R(y + i * c), 1, 1);
    for (let i = -s * 0.22 * sq; i <= s * 0.22 * sq; i++) g.fillRect(R(x + i * c + h * 0.2 * sn), R(y + i * sn - h * 0.2 * c), 1, 1); }
  g.fillStyle = hexA('#ffffff', a * 0.9); const tp = shieldPts(x, y, s, sq, rot)[1]; g.fillRect(R(tp[0] + 1), R(tp[1] + 1), 1, 1);
}
// 그림 한 장을 돌려 그린다 (칼 · 대검 · 망치)
function img(g, name, x, y, rot, sc = 1, a = 1, tint = '') { const im = sprite(name, tint); if (!im) return; g.save(); g.globalAlpha *= a; g.translate(R(x), R(y)); g.rotate(rot); g.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); g.restore(); }
// 땅에 박힌 칼: (x, y) 는 박힌 자리 · 칼끝이 땅속 dep 만큼 · lean 기울기
function stuckSword(g, name, x, y, sc, a, lean = 0, dep = 0.3, tint = GOLDF) {
  const im = sprite(name, tint); if (!im) return; const H = im.height * sc, Wd = im.width * sc;
  g.save(); g.globalAlpha *= a; g.beginPath(); g.rect(x - 80, y - 200, 160, 200 + 1); g.clip(); g.translate(R(x), R(y)); g.rotate(Math.PI + lean); // 칼끝이 아래로
  g.drawImage(im, -Wd / 2, -H * dep, Wd, H); g.restore();
}
// 디더로 녹는 칼빛 (초승달) — 가운데 (x, y) · ang 쪽이 볼록
function slashArc(g, x, y, ang, Rr, th, arc, P, a, sy = 0.8) { ditherShape(g, FX.crescPts(x, y, ang, Rr, th, arc, sy), P[1], a * 0.75, 1.8); ditherShape(g, FX.crescPts(x, y, ang, Rr, th * 0.4, arc * 0.9, sy), P[2], a, 1.3); }
// 칼자국 (휘어진 초승달 · 가운데 굵고 끝이 바늘처럼) — p1 → p2 · bulge 만큼 휜다
function cutLine(g, x1, y1, x2, y2, w, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.8, 1.5);
  g.fillStyle = hexA('#ffffff', a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, w * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
// 길을 따라 잇달아 번쩍이는 짧은 칼자국들 (지나간 길이 늦게 베인다)
function cutsAlong(g, x1, y1, x2, y2, k, P, a, every = 22, len = 18) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, n = Math.max(1, Math.floor(L / every));
  for (let i = 0; i <= n; i++) { const q = i / n; if (q > k) break; const fa = a * (1 - cl((k - q) / 0.5)); if (fa <= 0) continue; const cx = x1 + dx * q, cy = y1 + dy * q, b = Math.atan2(uy, ux) + (i % 2 ? 0.9 : -0.9), hx = Math.cos(b) * len / 2, hy = Math.sin(b) * len / 2 * 0.8;
    cutLine(g, cx - hx, cy - hy, cx + hx, cy + hy, 3, P, fa); }
}
const pl = (w) => w.player;
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };

export const KnightFxMethods = {
  hp_kWave(pr) { // 검기: 금빛 부스러기가 흩날린다 (원래 검기 그림 위에)
    if (Math.random() < 0.5) this.parts.push({ x: pr.x + (Math.random() - 0.5) * 14, y: pr.y + (Math.random() - 0.5) * 10, vx: -pr.vx * 0.1, vy: -14, t: 0.35, max: 0.35, color: Math.random() < 0.4 ? '#fff2b0' : '#e8b030', g: -10, size: 1, glow: true });
    return false;
  },

  // ── 버티기 자세 ──
  fin_kPlant(g, f, A, u, w, ground) { // 대검을 땅에 꽂는다: 둘레 금 · 박힌 칼 (끝날 때 흐려진다)
    const a = cl(A / 0.08) * (1 - cl((A - f.max + 0.4) / 0.4)), sx = f.x + f.dir * 16, sy = f.y + 3;
    if (ground) { f.cr ||= Array.from({ length: 6 }, (_, i) => crackPts(sx, sy, i * TAU / 6 + rnd(i) * 0.5, 16 + rnd(i * 3) * 14, i + 1)); for (const c of f.cr) crack(g, c, ease(cl(A / 0.12)), 2, a, GOLD[1]); return; }
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.8, rate: 0.7 }); this.finChips(sx, sy, ROCK, 12, 110, 50); });
    stuckSword(g, 'weapon_knight_sword', sx, sy, 1.4, a, f.dir * 0.12, 0.25, '');
    if (Math.random() < 0.15) this.parts.push({ x: sx + (Math.random() - 0.5) * 6, y: sy - 4 - Math.random() * 30, vx: 0, vy: -16, t: 0.5, max: 0.5, color: GOLD[2], g: -8, size: 1, glow: true });
  },
  fin_kFlyBlade(g, f, A, u, w, ground) { // 금빛 칼 한 자루가 날아가 꽂힌다
    if (ground) return; const k = cl(A / f.ft), e = enemyAt(w, f.id), x2 = e ? e.x : f.x2, y2 = e ? e.y - 6 : f.y2;
    const x = lerp(f.x, x2, ease(k)), y = lerp(f.y, y2, ease(k)) - Math.sin(Math.PI * k) * 10, an = Math.atan2(y2 - f.y, x2 - f.x);
    if (k < 1) { for (let j = 1; j <= 3; j++) FX.px(g, x - Math.cos(an) * j * 4, y - Math.sin(an) * j * 4, hexA(GOLD[2], 0.5 / j), 2); FX.shard(g, x - Math.cos(an) * 9, y - Math.sin(an) * 9, an, 14, 2.6, GOLD); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.4, rate: 1.4 }); this.finChips(x2, y2, GOLD, 7, 80, 30, true); });
    const a = 1 - cl((A - f.ft) / 0.35); FX.shard(g, x2 - Math.cos(an) * 12, y2 - Math.sin(an) * 12, an, 14, 2.6, GOLD, a); FX.glint(g, x2, y2, 4 * a, GOLD[2], a);
  },
  fin_kCleave(g, f, A, u, w, ground) { // 큰 금빛 칼빛 · 앞으로 갈라지는 땅
    const a = 1 - cl((A - 0.12) / 0.4), k = ease(cl(A / 0.1));
    if (ground) { if (f.small) return; f.cr ||= [-0.45, 0, 0.45].map((d, i) => crackPts(f.x + Math.cos(f.a) * 14, f.y + Math.sin(f.a) * 10, f.a + d, f.len * (i === 1 ? 0.95 : 0.7), i + 3));
      const fa = 1 - cl((A - f.max + 0.5) / 0.5); for (const c of f.cr) crack(g, c, k, 2.6, fa, GOLD[1]); return; }
    this.finOnce(f, 's', () => { sfx('heavySwing', { vol: 0.8, rate: 0.8 }); if (!f.small) this.finChips(f.x + Math.cos(f.a) * f.len * 0.6, f.y + Math.sin(f.a) * f.len * 0.45, ROCK, 14, 120, 50); });
    if (a > 0) slashArc(g, f.x + Math.cos(f.a) * f.len * 0.15, f.y - 6 + Math.sin(f.a) * f.len * 0.12, f.a, f.len * 0.6 * (0.7 + 0.3 * k), f.small ? 8 : 13, 2.0, GOLD, a);
  },
  fin_kShieldOrbit(g, f, A, u, w, ground) { // 방패 넷이 내 둘레를 돈다 (뒤쪽 반은 몸 뒤)
    const p = pl(w), a = cl(A / 0.2) * (A > f.max - 0.05 ? 0 : 1);
    for (let i = 0; i < f.n; i++) { const an = f.a0 + A * 2.4 + i * TAU / f.n, sn = Math.sin(an), back = sn < 0; if (back !== ground) continue;
      const x = p.x + Math.cos(an) * f.r, y = p.y + sn * f.r * 0.6 - 8 + Math.sin(A * 5 + i) * 1; shield(g, x, y, 9, a, 0.45 + 0.55 * Math.abs(sn)); }
  },
  fin_kClang(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.35, rate: 1.6 }); this.finChips(f.x, f.y, f.pal === 'metal' ? METAL : GOLD, 6, 90, 30, true); }); FX.glint(g, f.x, f.y, 4 * (1 - cl(A / f.max)), '#ffffff'); },
  fin_kShieldFly(g, f, A, u, w, ground) { // 방패가 빙글 날아가 땅에 비스듬히 박힌다
    const k = cl(A / f.ft), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (ground) { if (k >= 1) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x2, f.y2 + 2, i * TAU / 4 + 0.4, 12, i + 9)); for (const c of f.cr) crack(g, c, 1, 1.6, 1 - cl((A - f.max + 0.4) / 0.4)); } return; }
    if (k < 1) { const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 8, k) - Math.sin(Math.PI * k) * 8; for (let j = 1; j <= 3; j++) FX.px(g, x - Math.cos(an) * j * 5, y - Math.sin(an) * j * 5, hexA(GOLD[2], 0.45 / j), 2); shield(g, x, y, 10, 1, 0.25 + 0.75 * Math.abs(Math.cos(A * 30))); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.6, rate: 0.9 }); this.finChips(f.x2, f.y2, GOLD, 10, 110, 40, true); });
    const a = 1 - cl((A - f.max + 0.4) / 0.4); g.save(); g.beginPath(); g.rect(f.x2 - 20, f.y2 - 40, 40, 41); g.clip(); shield(g, f.x2, f.y2 - 4, 10, a, 0.9, Math.cos(an) * 0.4); g.restore();
  },

  // ── 철벽 ──
  fin_kCrestFlash(g, f, A, u, w, ground) { // 방패 문장이 앞에 번쩍 커졌다 사라진다
    if (ground) return; const k = ease(cl(A / 0.18)), a = 1 - cl((A - 0.15) / 0.4);
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.7, rate: 0.8 }); this.finChips(f.x, f.y, GOLD, 12, 120, 20, true); });
    shield(g, f.x, f.y, 10 + 12 * k, a * 0.85, 0.7 + 0.3 * Math.abs(Math.sin(f.a)) || 0.7); FX.glint(g, f.x, f.y - 6, 8 * a, '#ffffff', a);
  },
  fin_kIronSpikes(g, f, A, u, w, ground) { // 앞 부채꼴로 쇠 가시가 확 솟았다 들어간다
    const up = ease(cl(A / 0.08)) * (1 - cl((A - 0.35) / 0.3));
    for (let i = 0; i < 5; i++) { const b = f.a + (i - 2) * 0.26, d = 26 + (i % 2) * 12, x = f.x + Math.cos(b) * d, y = f.y + Math.sin(b) * d * 0.7;
      if (ground) { ditherShape(g, FX.discShape(x, y + 1, 4, 2, i, 0.4), '#0a0604', 0.6 * up, 1.2); continue; }
      FX.shard(g, x, y, -Math.PI / 2 + Math.cos(b) * 0.5, (10 + (i % 3) * 3) * up, 2.4, METAL); }
    if (!ground) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.5, rate: 1.2 }));
  },
  fin_kShieldWall(g, f, A, u, w, ground) { // 앞에 서는 쇠 방패벽 (앞쪽이면 몸 앞에, 위를 보면 몸 뒤에)
    const p = pl(w); if (!p.buffs.ironWall) { f.t = Math.min(f.t, 0.01); return; } const behind = p.aimY < -0.2; if (behind !== ground) return;
    const a = cl(A / 0.15), ax = p.aimX, ay = p.aimY, cx = p.x + ax * 18, cy = p.y + ay * 14, nx = -ay, ny = ax;
    for (const o of [-13, 13, 0]) { const x = cx + nx * o, y = cy + ny * o * 0.8 - 9, sq = 0.75 + 0.25 * Math.abs(ay); // 연 방패 셋을 겹쳐 세운 벽 (가운데가 맨 앞)
      shield(g, x, y, o ? 9 : 10, a, sq); }
  },
  fin_kWallCharge(g, f, A, u, w, ground) { // 철벽 돌격: 방패벽을 앞에 대고 달린다 · 바람 결
    if (ground) return; const p = pl(w), a = 1 - cl((A - f.max + 0.1) / 0.1), c = Math.cos(f.a), s = Math.sin(f.a);
    for (let i = 0; i < 6; i++) { const o = (rnd(i + R(A * 20)) - 0.5) * 30, L = 10 + rnd(i * 3) * 12, x = p.x - c * 8 - s * o, y = p.y - 8 - s * 8 + c * o * 0.8; for (let j = 0; j < L; j += 2) FX.px(g, x - c * j, y - s * j, hexA('#e8ecf2', a * 0.5 * (1 - j / L))); }
    const x = p.x + c * 18, y = p.y + s * 14 - 8; for (const o of [-9, 9, 0]) shield(g, x - s * o, y + c * o * 0.8, o ? 8 : 10, a, 0.75 + 0.25 * Math.abs(s));
  },

  // ── 초승달 물결 · 칼바람 (성스러운 일격 · 칼날 폭풍 · 연속베기) ──
  fin_kCrescent(g, f, A, u, w, ground) {
    if (ground) return; const T = f.len / f.speed, k = cl(A / T), d = f.speed * Math.min(A, T), a = 1 - cl((A - T + 0.08) / 0.25);
    const x = f.x + Math.cos(f.a) * d, y = f.y + Math.sin(f.a) * d * 0.8 - 6, P = f.pal === 'metal' ? METAL : GOLD, Rr = f.wd * (f.big ? 1.5 : 1.2);
    for (let j = 1; j <= 2; j++) slashArc(g, x - Math.cos(f.a) * j * 7, y - Math.sin(f.a) * j * 5, f.a, Rr, f.wd * 0.35, 2.2, P, a * 0.3 / j);
    slashArc(g, x, y, f.a, Rr, f.wd * 0.45, 2.3, P, a);
    if (k < 1 && Math.random() < 0.3) this.parts.push({ x: x + (Math.random() - 0.5) * f.wd, y, vx: 0, vy: -12, t: 0.3, max: 0.3, color: P[2], g: -10, size: 1, glow: true });
  },

  // ── 성스러운 일격 ──
  fin_kSigil(g, f, A, u, w, ground) { // 맞은 자리에 새겨진 방패 문장 → 터진다
    const e = enemyAt(w, f.id); if (e && A < f.at) { f.x = e.x; f.y = e.y; }
    if (ground) { if (A > f.at + 0.2) return; const k = ease(cl(A / 0.2)), pu = 0.7 + 0.3 * Math.sin(A * 18);
      g.save(); g.translate(R(f.x), R(f.y + 2)); g.scale(1, 0.55); const pts = shieldPts(0, 0, 18 * k, 1); ditherShape(g, () => pts, GOLD[1], 0.5 * pu, 1.4); g.restore(); return; }
    if (A >= f.at) { this.finOnce(f, 'b', () => { sfx('hitArmor', { vol: 0.6, rate: 1.2 }); this.finChips(f.x, f.y - 4, GOLD, 14, 120, 40, true); }); FX.glint(g, f.x, f.y - 6, 10 * (1 - cl((A - f.at) / 0.4)), GOLD[2]); }
  },
  fin_kGreatShield(g, f, A, u, w, ground) { // 하늘에서 거대한 빛 방패가 떨어져 박힌다
    const k = cl(A / f.at), a = 1 - cl((A - f.max + 0.4) / 0.4), S = 18;
    if (ground) { if (k < 1) ditherShape(g, FX.discShape(f.x, f.y + 1, 18 * k, 6 * k, 0, 0.2), '#000000', 0.3, 1.2);
      else { f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 7 + rnd(i) * 0.4, 14 + rnd(i * 5) * 14, i + 2)); for (const c of f.cr) crack(g, c, ease(cl((A - f.at) / 0.12)), 1.8, a, GOLD[1]); } return; }
    const y = k < 1 ? f.y - 130 * (1 - k * k) - S * 0.8 : f.y - S * 0.8;
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y, ROCK, 22, 160, 70); this.finChips(f.x, f.y - 20, GOLD, 16, 140, 40, true); this.addDecal?.('crater', f.x, f.y + 2, 14, 4); });
    if (k < 1) for (let j = 1; j <= 3; j++) shield(g, f.x, y - j * 14, S, 0.18 / j);
    g.save(); g.beginPath(); g.rect(f.x - 40, f.y - 200, 80, 200 + 1); g.clip(); shield(g, f.x, y + (k >= 1 ? 6 : 0), S, a); g.restore();
    if (k >= 1 && rnd(R(A * 6)) < 0.5) FX.glint(g, f.x - 6, y - 8, 3 + 2 * Math.sin(A * 9), '#ffffff', a);
  },

  // ── 돌진 베기 ──
  fin_kSlashTrail(g, f, A, u, w, ground) { // 지나간 길의 칼자국: 늦게 번쩍 베인다
    const gk = f.grow ? cl(A / f.grow) : 1, x2 = lerp(f.x, f.x2, gk), y2 = lerp(f.y, f.y2, gk), a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { f.cr ||= crackPts(f.x, f.y + 2, Math.atan2(f.y2 - f.y, f.x2 - f.x), Math.hypot(f.x2 - f.x, f.y2 - f.y), 3, 4); const n = Math.max(2, R(f.cr.length * gk)); for (let i = 0; i < n - 1; i++) { const [x, y] = f.cr[i]; FX.px(g, x, y + 2, hexA('#0a0604', 0.55 * a)); if (i % 2) FX.px(g, x, y + 1, hexA(GOLD[1], 0.5 * a)); } return; }
    if (A >= f.at) { this.finOnce(f, 'c', () => { sfx('swing', { vol: 0.6, rate: 1.3 }); }); const k = cl((A - f.at) / 0.18), fa = 1 - cl((A - f.at - 0.15) / 0.3); if (fa > 0) cutsAlong(g, f.x, f.y - 6, f.x2, f.y2 - 6, k, GOLD, fa); }
    else if (gk < 1) FX.glint(g, x2, y2 - 4, 2, GOLD[2], 0.6);
  },
  fin_kZigzag(g, f, A, u, w, ground) { // 꺾인 길 전체가 한꺼번에 베인다
    const P = f.pts; if (P.length < 2) return; const a = 1 - cl((A - f.at - 0.1) / 0.5);
    if (ground) { if (A < f.at + 0.6) for (let i = 1; i < P.length; i++) { const [x1, y1] = P[i - 1], [x2, y2] = P[i], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2); for (let j = 0; j < n; j += 2) FX.px(g, lerp(x1, x2, j / n), lerp(y1, y2, j / n) + 2, hexA(GOLD[1], (A < f.at ? 0.4 : 0.8) * a)); } return; }
    if (A < f.at) { for (const [x, y] of P) FX.glint(g, x, y - 6, 2 + 2 * cl(A / f.at), GOLD[2], 0.8); return; }
    this.finOnce(f, 's', () => { sfx('heavySwing', { vol: 0.9, rate: 1.4 }); for (const [x, y] of P) this.finChips(x, y - 6, GOLD, 8, 120, 30, true); });
    const k = cl((A - f.at) / 0.12); for (let i = 1; i < P.length; i++) { const [x1, y1] = P[i - 1], [x2, y2] = P[i], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let j = 0; j < n; j++) FX.px(g, lerp(x1, x2, j / n), lerp(y1, y2, j / n) - 6, hexA('#ffffff', 0.8 * a)); cutsAlong(g, x1, y1 - 6, x2, y2 - 6, k, GOLD, a, 14, 22); }
    for (const [x, y] of P) FX.glint(g, x, y - 6, 7 * a, '#ffffff', a);
  },

  // ── 칼날 폭풍 ──
  fin_kInward(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 'p', () => { for (let i = 0; i < 14; i++) { const an = Math.random() * TAU, d = f.r * (0.7 + Math.random() * 0.3), t = 0.28; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.6, vx: -Math.cos(an) * d / t * 0.8, vy: -Math.sin(an) * d * 0.6 / t * 0.8, t, max: t, color: i % 3 ? '#c8c0b0' : '#e8ecf2', g: 0, size: 1 }); } }); },
  fin_kThrownSword(g, f, A, u, w, ground) { // 던진 대검이 빙글빙글 날아갔다 돌아온다 (sim 과 같은 길)
    const p = pl(w), T = f.T, at = (age) => { const k = age / T; if (k < 0.5) { const d = f.L * (1 - (1 - k * 2) ** 2); return [f.x0 + Math.cos(f.a) * d, f.y0 + Math.sin(f.a) * d * 0.8]; } const fx = f.x0 + Math.cos(f.a) * f.L, fy = f.y0 + Math.sin(f.a) * f.L * 0.8, q = ((k - 0.5) * 2) ** 2; return [fx + (p.x - fx) * q, fy + (p.y - fy) * q]; };
    const [x, y] = at(Math.min(A, T)), rot = A * 22;
    if (ground) { ditherShape(g, FX.discShape(x, y + 3, 9, 3, 0, 0.2), '#000000', 0.25, 1.2); return; }
    for (let j = 3; j >= 1; j--) { const [xx, yy] = at(Math.max(0, A - j * 0.03)); img(g, 'weapon_anime_sword', xx, yy - 10, rot - j * 0.5, 1.2, 0.18 / j); }
    img(g, 'weapon_anime_sword', x, y - 10, rot, 1.2, 1);
    this.finOnce(f, 's' + ((A * 6) | 0), () => sfx('swing', { vol: 0.35, rate: 1.1 }));
  },

  // ── 천붕참 ──
  fin_kRift(g, f, A, u, w, ground) { // 참격 자리가 깊게 갈라져 남는다 (금빛 가장자리)
    if (!ground) return; const a = 1 - cl((A - f.max + 0.6) / 0.6), k = ease(cl(A / 0.15)), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y);
    f.cr ||= crackPts(f.x, f.y + 2, an, L, 7, 6); f.br ||= Array.from({ length: 6 }, (_, i) => { const q = f.cr[R((i + 0.5) / 6 * (f.cr.length - 1))]; return crackPts(q[0], q[1], an + (i % 2 ? 1 : -1) * (0.9 + rnd(i) * 0.5), 10 + rnd(i * 2) * 10, i + 20); });
    const n = Math.max(2, R(f.cr.length * k)); for (let i = 0; i < n - 1; i++) { const [x, y] = f.cr[i], w2 = 2.6 - Math.abs(i / f.cr.length - 0.5) * 3; ditherShape(g, FX.discShape(x, y, w2 + 0.6, w2 * 0.5 + 0.4, i, 0.3), '#140a04', 0.55 * a, 1.1); FX.px(g, x, y - w2 * 0.5, hexA(GOLD[1], 0.8 * a)); FX.px(g, x + 1, y + w2 * 0.5, hexA(GOLD[2], 0.6 * a * (0.6 + 0.4 * Math.sin(A * 8 + i)))); }
    for (const c of f.br) crack(g, c, k, 1.6, a);
  },
  fin_kSwordDrop(g, f, A, u, w, ground) { // 빛 칼이 하늘에서 내리꽂혀 박힌다
    const e = f.id != null ? enemyAt(w, f.id) : null; if (e && A < f.at) { f.x = e.x; f.y = e.y; }
    const k = cl(A / f.at), sc = f.big ? 2.2 : 1.3, a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { if (k < 1) { if (k > 0.4) ditherShape(g, FX.discShape(f.x, f.y + 1, 7 * k, 2.5 * k, 0, 0.2), '#000000', 0.3, 1.2); } else ditherShape(g, FX.discShape(f.x, f.y + 1, 7, 3, f.x, 0.5), '#1a120a', 0.5 * a, 1.2); return; }
    if (k < 0.35) return; // 하늘 높이에서 나타난다
    if (k < 1) { const kk = (k - 0.35) / 0.65, yy = f.y - 120 * (1 - kk * kk); for (let j = 1; j <= 3; j++) stuckSword(g, 'weapon_knight_sword', f.x, yy - j * 12, sc, 0.18 / j, 0, 0); stuckSword(g, 'weapon_knight_sword', f.x, yy, sc, 1, 0, 0); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.5, rate: 1.1 }); this.finChips(f.x, f.y, GOLD, 8, 90, 40, true); this.finChips(f.x, f.y, ROCK, 6, 80, 40); });
    stuckSword(g, 'weapon_knight_sword', f.x, f.y + 1, sc, a, 0, 0.3); if (A - f.at < 0.25) FX.glint(g, f.x, f.y - 4, 8 * (1 - (A - f.at) / 0.25), '#ffffff');
  },
  fin_kSkyShatter(g, f, A, u, w, ground) { // 하늘이 유리처럼 금 가고 조각이 선을 따라 떨어진다
    const an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), H = 78, a = 1 - cl((A - f.max + 0.4) / 0.4);
    const pt = (k) => [f.x + Math.cos(an) * L * k, f.y + Math.sin(an) * L * k];
    if (ground) { for (let i = 0; i < f.n; i++) { const t = f.at + i * 0.08; if (A < t - 0.4) continue; const [x, y] = pt((i + 0.5) / f.n); if (A < t) ditherShape(g, FX.discShape(x, y + 1, 10 * cl((A - t + 0.4) / 0.4), 3.5, i, 0.3), '#000000', 0.3, 1.2); else { f['c' + i] ||= Array.from({ length: 4 }, (_, j) => crackPts(x, y + 2, j * TAU / 4 + i, 14 + rnd(i + j) * 10, i * 4 + j)); for (const c of f['c' + i]) crack(g, c, 1, 2, a, GLASS[1]); } } return; }
    // 하늘의 금 (참격선 위 H)
    const ck = cl(A / (f.at * 0.8)), fa = A < f.at + 0.3 ? 1 : 1 - cl((A - f.at - 0.3) / 0.3);
    if (fa > 0) { f.sk ||= Array.from({ length: 9 }, (_, i) => { const [x, y] = pt(i / 8); return crackPts(x, y - H, (rnd(i) - 0.5) * TAU, 18 + rnd(i * 7) * 16, i + 40, 4); });
      for (const c of f.sk) { const n = Math.max(2, R(c.length * ck)); for (let i = 0; i < n - 1; i++) { FX.px(g, c[i][0], c[i][1], hexA('#ffffff', 0.9 * fa)); FX.px(g, c[i][0] + 1, c[i][1], hexA(GLASS[1], 0.6 * fa)); } }
      if (A < f.at) for (let i = 0; i < 9; i++) { const [x, y] = pt(i / 8); if (rnd(i + R(A * 12)) < 0.3) FX.glint(g, x, y - H, 3, '#ffffff', 0.8); } }
    // 떨어지는 조각
    for (let i = 0; i < f.n; i++) { const t = f.at + i * 0.08, [x, y] = pt((i + 0.5) / f.n); if (A < t - 0.3) continue; const s = 9 + rnd(i) * 4;
      const sh = (yy, al, rot) => FX.outl(g, [[x - s * 0.5, yy - s], [x + s * 0.35, yy - s * 1.1], [x + s * 0.55, yy - s * 0.2], [x + s * 0.1, yy + s * 0.5], [x - s * 0.45, yy]].map(([px, py]) => [x + (px - x) * Math.cos(rot) - (py - yy) * Math.sin(rot), yy + (px - x) * Math.sin(rot) + (py - yy) * Math.cos(rot)]), GLASS, al);
      if (A < t) { const kk = (A - t + 0.3) / 0.3; sh(y - H * (1 - kk * kk), 0.95, rnd(i) - 0.5); continue; }
      this.finOnce(f, 'h' + i, () => { sfx('freeze', { vol: 0.5, rate: 1.4 - i * 0.05 }); this.finChips(x, y, GLASS, 12, 130, 50, true); this.finChips(x, y, GOLD, 6, 90, 30, true); });
      const bk = cl((A - t) / 0.5); if (bk < 1) for (let j = 0; j < 4; j++) { const b = j * TAU / 4 + i, d = 4 + 10 * ease(bk); FX.shard(g, x + Math.cos(b) * d, y - 2 + Math.sin(b) * d * 0.5, b, 6 * (1 - bk), 2, GLASS, 1 - bk); } }
  },

  // ── 받아치기 ──
  fin_kSwordRing(g, f, A, u, w, ground) { // 받아치는 순간 칼 여덟이 솟았다 바깥으로 넘어지며 벤다
    const up = ease(cl(A / 0.2)), tip = ease(cl((A - 0.25) / 0.15)), a = 1 - cl((A - f.max + 0.4) / 0.4);
    for (let i = 0; i < f.n; i++) { const an = f.a0 + i * TAU / f.n, sn = Math.sin(an), back = sn < 0; if (ground && !back) { if (A > 0.4) { const x = f.x + Math.cos(an) * (f.r + f.len * 0.6), y = f.y + sn * (f.r + f.len * 0.6) * 0.6; FX.px(g, x, y, hexA(GOLD[1], 0.6 * a)); } continue; } if (!ground && back) continue;
      const bx = f.x + Math.cos(an) * f.r, by = f.y + sn * f.r * 0.6;
      if (tip < 0.02) { stuckSword(g, 'weapon_knight_sword', bx, by + 1, 1.3, a, 0, 1 - up * 0.75); continue; }
      const rot = Math.atan2(sn * 0.6, Math.cos(an)) * tip; // 바깥으로 눕는다
      img(g, 'weapon_knight_sword', bx + Math.cos(an) * f.len * 0.4 * tip, by + sn * f.len * 0.24 * tip - 18 * (1 - tip), (Math.PI / 2) * tip * Math.sign(Math.cos(an) || 1) + rot * 0.2 + Math.PI, 1.3, a, GOLDF);
      if (tip > 0.6 && tip < 1) slashArc(g, bx + Math.cos(an) * f.len * 0.5, by + sn * f.len * 0.3 - 4, an, 14, 5, 1.4, GOLD, 1 - tip); }
    if (!ground) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.8, rate: 1.0 }); this.finChips(f.x, f.y - 6, GOLD, 16, 140, 40, true); });
  },
  fin_kGuardBlade(g, f, A, u, w, ground) { // 받아치기 자세: 몸 앞에 금빛 칼 그림자가 선다
    if (ground) return; const p = pl(w), a = 0.55 * cl(A / 0.1) * (1 - cl((A - f.max + 0.15) / 0.15)), d = p.dir || 1;
    FX.shard(g, p.x + d * 9, p.y + 2, -Math.PI / 2, 22, 2.4, GOLD, a); if (rnd(R(A * 10)) < 0.3) FX.glint(g, p.x + d * 9, p.y - 14, 3, '#ffffff', a);
  },

  // ── 십자 베기 ──
  fin_kCut(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 1.4 })); const a = 1 - cl(A / f.max), k = ease(cl(A / 0.06)); cutLine(g, f.x1, f.y1, lerp(f.x1, f.x2, k), lerp(f.y1, f.y2, k), 4 * a + 1, f.pal === 'metal' ? METAL : GOLD, a); },
  fin_kCrossMark(g, f, A, u, w, ground) { // 엇갈린 자리의 십자 칼자국 → 터진다
    const a = A < f.at ? 1 : 1 - cl((A - f.at) / 0.3), k = ease(cl(A / 0.1));
    for (const d of [Math.PI / 4, -Math.PI / 4]) { const b = f.a + d, L = 18 * k, x1 = f.x + Math.cos(b) * L, y1 = f.y + Math.sin(b) * L * 0.6, x2 = f.x - Math.cos(b) * L, y2 = f.y - Math.sin(b) * L * 0.6;
      if (ground) { const n = Math.ceil(L * 2); for (let i = 0; i <= n; i++) FX.px(g, lerp(x1, x2, i / n), lerp(y1, y2, i / n) + 2, hexA(i % 3 ? '#0a0604' : GOLD[1], 0.7 * a)); } else if (A < f.at) cutLine(g, x1, y1 - 6, x2, y2 - 6, 2, GOLD, 0.4 + 0.3 * Math.sin(A * 20)); }
    if (!ground && A >= f.at) { this.finOnce(f, 'b', () => { sfx('hitArmor', { vol: 0.6, rate: 1.3 }); this.finChips(f.x, f.y - 6, GOLD, 12, 120, 30, true); }); FX.glint(g, f.x, f.y - 6, 10 * a, '#ffffff', a); }
  },
  fin_kStarCut(g, f, A, u, w, ground) { // 여덟 갈래 별 칼자국 → 별 전체가 터진다
    const k = ease(cl((A - 0.3) / 0.6)), a = A < f.at ? 1 : 1 - cl((A - f.at) / 0.6), L = 60;
    if (ground) { for (let i = 0; i < 8; i++) { const b = f.a + i * TAU / 8, l = L * (i % 2 ? 0.7 : 1) * k, n = Math.ceil(l); for (let j = 0; j < n; j++) { const x = f.x + Math.cos(b) * j, y = f.y + 2 + Math.sin(b) * j * 0.6; FX.px(g, x, y, hexA('#0a0604', 0.7 * a)); if (j % 2) FX.px(g, x, y - 1, hexA(GOLD[A >= f.at ? 2 : 1], 0.8 * a)); } } return; }
    if (A >= f.at) { this.finOnce(f, 'b', () => { sfx('heavySwing', { vol: 1, rate: 0.9 }); for (let i = 0; i < 8; i++) { const b = f.a + i * TAU / 8; this.finChips(f.x + Math.cos(b) * 30, f.y + Math.sin(b) * 18, GOLD, 5, 100, 30, true); } });
      const bk = cl((A - f.at) / 0.25); for (let i = 0; i < 8; i++) { const b = f.a + i * TAU / 8, l = L * (i % 2 ? 0.7 : 1); cutLine(g, f.x, f.y - 4, f.x + Math.cos(b) * l, f.y - 4 + Math.sin(b) * l * 0.6, 5 * (1 - bk) + 1, GOLD, a); } FX.glint(g, f.x, f.y - 6, 16 * a, '#ffffff', a); }
  },

  // ── 방패 돌진 ──
  fin_kRiders(g, f, A, u, w, ground) { // 금빛 기사 넷이 양옆에서 함께 달린다
    if (ground) return; const k = ease(cl(A / 0.42)), a = 0.85 * (1 - cl((A - 0.45) / 0.3)), c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, flip = c < 0;
    const im = raceImg(w, 'run', R(A * 14), GOLDF, flip); if (!im) return;
    for (const sd of [-1, 1]) for (const o of [22, 44]) { const bx = f.x + nx * o * sd, by = f.y + ny * o * sd * 0.8;
      for (let j = 3; j >= 0; j--) { const kk = Math.max(0, k - j * 0.07), x = bx + c * f.len * kk, y = by + s * f.len * kk * 0.8; g.globalAlpha = a * (j ? 0.16 * (1 - j / 4) : 0.6); g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); if (!j) { g.globalAlpha = a; shield(g, x + c * 7, y - 7, 6, 1, 0.5 + 0.5 * Math.abs(s)); } } }
    g.globalAlpha = 1; this.finOnce(f, 's', () => sfx('dash', { vol: 0.7, rate: 0.8 }));
  },
  fin_kShieldQuake(g, f, A, u, w, ground) { // 방패로 땅을 찍는다: 앞 부채꼴 금 · 문장 번쩍
    const a = 1 - cl((A - f.max + 0.5) / 0.5), k = ease(cl(A / 0.12));
    if (ground) { f.cr ||= [-0.6, -0.3, 0, 0.3, 0.6].map((d, i) => crackPts(f.x, f.y + 2, f.a + d, f.len * (0.32 + rnd(i) * 0.25), i + 30)); for (const c of f.cr) crack(g, c, k, 1.7, a * 0.75, GOLD[1]); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); this.finChips(f.x, f.y, ROCK, 14, 120, 60); });
    if (A < 0.4) shield(g, f.x, f.y - 10, 10 + 8 * k, 1 - A / 0.4, 0.8);
  },

  // ── 방패 강타 ──
  fin_kCrestSlam(g, f, A, u, w, ground) { // 방패 문장 모양 금이 땅에 새겨진다 · 둘레 금
    const a = 1 - cl((A - f.max + 0.5) / 0.5), k = ease(cl(A / 0.12)), S = f.r * 0.8;
    if (ground) { const pts = shieldPts(f.x, f.y - S * 0.05, S, 1).map(([x, y]) => [x, f.y + (y - f.y) * 0.6]);
      const n = pts.length; for (let i = 0; i < n; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let j = 0; j < m * k; j++) { const x = lerp(x1, x2, j / m), y = lerp(y1, y2, j / m); g.fillStyle = hexA('#0a0604', 0.75 * a); g.fillRect(R(x - 1), R(y), 2, 2); if (j % 2) { g.fillStyle = hexA(GOLD[f.big ? 2 : 1], 0.8 * a); g.fillRect(R(x), R(y), 1, 1); } } }
      f.cr ||= Array.from({ length: f.big ? 8 : 5 }, (_, i) => crackPts(f.x, f.y, i * TAU / (f.big ? 8 : 5) + rnd(i) * 0.4, S * (0.35 + rnd(i * 3) * 0.4), i + 50)); for (const c of f.cr) crack(g, c, k, f.big ? 2 : 1.6, a * 0.8); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: f.big ? 1 : 0.6, rate: f.big ? 0.5 : 0.8 }); this.finChips(f.x, f.y, ROCK, f.big ? 26 : 12, f.big ? 180 : 110, 70); if (f.big) this.finChips(f.x, f.y - 6, GOLD, 14, 120, 30, true); });
    if (f.big && A < 0.5) for (let i = 0; i < 10; i++) { const an = i * TAU / 10, d = f.r * (0.4 + 0.6 * ease(cl(A / 0.5))); ditherShape(g, FX.discShape(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55 - 4 - A * 10, 5 + 5 * cl(A / 0.4), 4, i, 0.35), '#9a8060', 0.45 * (1 - A / 0.5), 1.6); }
  },
  fin_kShieldBounce(g, f, A, u, w, ground) { // 던진 방패가 적에서 적으로 튕기고 돌아온다
    if (ground) return; const p = pl(w); let leg = f.legs[f.legs.length - 1]; for (const L of f.legs) if (A < L.t + L.ft) { leg = L; break; }
    const k = cl((A - leg.t) / leg.ft), x2 = leg.x2 ?? p.x, y2 = leg.y2 ?? p.y - 8, x = lerp(leg.x, x2, k), y = lerp(leg.y, y2, k), an = Math.atan2(y2 - leg.y, x2 - leg.x);
    for (let j = 1; j <= 3; j++) FX.px(g, x - Math.cos(an) * j * 5, y - Math.sin(an) * j * 5, hexA(GOLD[2], 0.45 / j), 2);
    shield(g, x, y, 8, 1, 0.25 + 0.75 * Math.abs(Math.cos(A * 28)));
    f.legs.forEach((L, i) => { if (L.x2 != null && A >= L.t + L.ft) this.finOnce(f, 'h' + i, () => { sfx('hitArmor', { vol: 0.5, rate: 1.2 + i * 0.1 }); this.finChips(L.x2, L.y2, GOLD, 8, 100, 30, true); }); });
  },
  fin_kLeapShield(g, f, A, u, w, ground) { // 뛰어오른 동안 방패에 빛이 모이고 내리꽂는다
    if (ground || A > f.at) return; const p = pl(w), k = A / f.at; FX.glint(g, p.x + (p.dir || 1) * 6, p.y - 22 - (p.air || 0), 3 + 4 * k, GOLD[2], 0.9);
    if (k > 0.7) for (let j = 0; j < 4; j++) FX.px(g, p.x + (j - 1.5) * 3, p.y - 30 + j * 4 - (p.air || 0), hexA('#ffffff', 0.6), 1);
  },

  // ── 연속베기 ──
  fin_kGhostSpin(g, f, A, u, w, ground) { // 도는 자리에 남는 잔상
    if (ground) return; const im = raceImg(w, 'idle', 0, 'brightness(1.8) saturate(0.2)', f.dir < 0); if (!im) return; g.globalAlpha = 0.45 * (1 - cl(A / f.max)); g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + 2)); g.globalAlpha = 1;
  },

  // ── 도발 ──
  fin_kAwe(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (!e) return; const a = cl(A / 0.1) * (1 - cl((A - f.max + 0.4) / 0.4)); shield(g, e.x, e.y - e.r * 2 - 10 - A * 4, 6, a, 1, 0, ['#2a0a08', '#a8302a', '#ffb0a0']); },
  fin_kChains(g, f, A, u, w, ground) { // 빛 사슬이 뻗어 적을 끌어온다
    if (ground) return; const a = 1 - cl((A - f.max + 0.15) / 0.15), k = ease(cl(A / 0.1));
    for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const x2 = lerp(f.x, e.x, k), y2 = lerp(f.y, e.y - 6, k), L = Math.hypot(x2 - f.x, y2 - f.y), cs = (x2 - f.x) / (L || 1), sn = (y2 - f.y) / (L || 1);
      for (let d = 3, i = 0; d < L; d += 4, i++) { const x = f.x + cs * d, y = f.y + sn * d; g.fillStyle = hexA(GOLD[0], a); if (i % 2) g.fillRect(R(x - 2), R(y - 1), 4, 3); else g.fillRect(R(x - 1), R(y - 2), 3, 4); g.fillStyle = hexA(GOLD[i % 3 ? 1 : 2], a); g.fillRect(R(x - (i % 2 ? 1 : 0)), R(y - (i % 2 ? 0 : 1)), i % 2 ? 2 : 1, i % 2 ? 1 : 2); } }
    this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.4, rate: 1.6 }));
  },
  fin_kDuelRing(g, f, A, u, w, ground) { // 결투장: 말뚝 열이 떨어져 박히고 금빛 깃발 · 늘어진 밧줄 (뒤쪽 반은 바닥 층)
    const a = 1 - cl((A - f.max + 0.5) / 0.5), drop = cl(A / 0.3), pos = (i) => { const an = i * TAU / f.n; return [f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.62, Math.sin(an)]; };
    if (ground && drop >= 1) for (let i = 0; i < f.n; i++) { const [x1, y1] = pos(i), [x2, y2] = pos(i + 1), m = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2); for (let j = 1; j < m; j++) { const q = j / m; FX.px(g, lerp(x1, x2, q), lerp(y1, y2, q) - 9 + Math.sin(Math.PI * q) * 4, hexA(j % 2 ? GOLD[1] : '#7a5a20', 0.85 * a)); } }
    for (let i = 0; i < f.n; i++) { const [x, y0, sn] = pos(i), back = sn < 0; if (back !== ground) continue; const y = y0 - (1 - drop * drop) * 90;
      FX.outl(g, [[x - 1.5, y - 16], [x + 1.5, y - 16], [x + 1.5, y], [x - 1.5, y]], WOOD, a, false); FX.outl(g, [[x - 2, y - 18], [x + 2, y - 18], [x + 2, y - 15], [x - 2, y - 15]], GOLD, a, false);
      const wv = Math.sin(A * 6 + i) * 1.5; FX.outl(g, [[x + 1.5, y - 15], [x + 9, y - 14 + wv], [x + 8, y - 10 + wv], [x + 1.5, y - 10]], ['#3a0a08', '#b8302a', '#ff9080'], a, false);
      if (drop >= 1) this.finOnce(f, 'h' + i, () => this.finChips(x, y0, EARTH, 4, 60, 30)); }
    if (!ground) this.finOnce(f, 's', () => sfx('hitHeavy', { vol: 0.6, rate: 1.1 }));
  },

  // ── 심판 ──
  fin_kGreatSword(g, f, A, u, w, ground) { // 거대한 빛의 대검이 천천히 내려와 꽂혀 남는다
    const k = cl(A / f.at), sc = 3.6, a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { if (k < 1) ditherShape(g, FX.discShape(f.x, f.y + 1, 22 * k, 7 * k, 0, 0.2), '#000000', 0.32, 1.2);
      else { f.cr ||= Array.from({ length: 10 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 10 + rnd(i) * 0.3, f.r * (0.22 + rnd(i * 5) * 0.28), i + 60)); for (const c of f.cr) crack(g, c, ease(cl((A - f.at) / 0.15)), 2, a * 0.8, GOLD[1]); } return; }
    const yy = k < 1 ? f.y - 170 * (1 - k) ** 2 : f.y + 1;
    if (k < 1) { if (k > 0.5) for (let i = 0; i < 2; i++) FX.glint(g, f.x + (rnd(R(A * 30) + i) - 0.5) * 40, f.y - rnd(R(A * 30) + i + 9) * 60, 3, GOLD[2], 0.8); stuckSword(g, 'weapon_knight_sword', f.x, yy, sc, 1, 0, 0, HOLYF); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.45 }); this.finChips(f.x, f.y, ROCK, 30, 200, 80); this.finChips(f.x, f.y - 20, GOLD, 24, 160, 50, true); this.addDecal?.('crater', f.x, f.y + 2, 18, 4); });
    stuckSword(g, 'weapon_knight_sword', f.x, yy, sc, a, 0, 0.28, HOLYF);
    if (Math.random() < 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r * 1.4, y: f.y + (Math.random() - 0.5) * f.r * 0.8, vx: 0, vy: -24, t: 0.7, max: 0.7, color: Math.random() < 0.4 ? '#ffffff' : GOLD[2], g: -10, size: 1, glow: true });
    if (A - f.at < 0.3) FX.glint(g, f.x, f.y - 30, 16 * (1 - (A - f.at) / 0.3), '#ffffff');
  },

  // ── 불굴 ──
  fin_kRevive(g, f, A, u, w, ground) { if (ground) return; const p = pl(w); this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.7, rate: 1.4 }); for (let i = 0; i < 20; i++) { const an = i * TAU / 20; this.parts.push({ x: p.x + Math.cos(an) * 12, y: p.y - 4 + Math.sin(an) * 6, vx: Math.cos(an) * 10, vy: -40 - Math.random() * 30, t: 0.8, max: 0.8, color: i % 3 ? GOLD[1] : '#ffffff', g: -10, size: i % 4 ? 1 : 2, glow: true }); } }); FX.glint(g, p.x, p.y - 14, 10 * (1 - cl(A / 0.6)), '#ffffff'); },
  fin_kPulse(g, f, A, u, w, ground) { // 쌓인 피해가 금빛 칼빛 여덟으로 터져 나간다 (고리 아님 · 끊긴 조각)
    if (ground) return; const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.2) / 0.4); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 10 + f.r * k * 0.8; slashArc(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6, an, 10, 3, 1.1, GOLD, a); }
    this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.6, rate: 0.9 }));
  },
  fin_kGoldArmor(g, f, A, u, w, ground) { // 금빛 갑주 조각이 어깨 · 가슴에
    if (ground) return; const p = pl(w), a = cl(A / 0.2) * (1 - cl((A - f.max + 0.3) / 0.3)), d = p.dir || 1, y = p.y - (p.air || 0);
    for (const [ox, oy, s] of [[-5, -12, 3], [5, -12, 3], [0, -6, 2.5]]) FX.outl(g, [[p.x + ox * d - s, y + oy], [p.x + ox * d, y + oy - s * 0.8], [p.x + ox * d + s, y + oy], [p.x + ox * d, y + oy + s * 0.7]], GOLD, 0.85 * a);
    if (rnd(R(A * 8)) < 0.15) FX.glint(g, p.x - 5 * d, y - 13, 2, '#ffffff', a);
  },
  fin_kGiantKnight(g, f, A, u, w, ground) { // 수호 거인: 내 뒤에 솟은 금빛 거대 기사 (몸 뒤 · 바닥 층) · 휘두른 칼빛은 공중 층
    const p = pl(w), up = ease(cl(A / f.at)), a = cl(A / 0.2) * (1 - cl((A - f.end) / 0.5));
    if (ground) { const im = raceImg(w, A > f.at && A < f.at + 0.3 ? 'run' : 'idle', R(A * 6), GOLDF, (p.dir || 1) < 0); if (!im) return; const S = 3;
      g.save(); g.globalAlpha = 0.38 * a * (0.85 + 0.15 * Math.sin(A * 9)); g.imageSmoothingEnabled = false; g.drawImage(im, R(p.x - im.width * S / 2), R(p.y - 14 - im.height * S * up + 6), im.width * S, im.height * S); g.restore();
      if (Math.random() < 0.3) this.parts.push({ x: p.x + (Math.random() - 0.5) * 40, y: p.y - 10 - Math.random() * 50, vx: 0, vy: -16, t: 0.6, max: 0.6, color: GOLD[2], g: -8, size: 1, glow: true }); return; }
    if (A > f.at && A < f.at + 0.45) { const k = ease(cl((A - f.at) / 0.25)), fa = 1 - cl((A - f.at - 0.15) / 0.3); this.finOnce(f, 's', () => sfx('heavySwing', { vol: 1, rate: 0.5 }));
      const sw = -Math.PI * 0.2 + k * Math.PI * 1.4; slashArc(g, p.x, p.y - 10, sw, 70, 14, 1.8, GOLD, fa); slashArc(g, p.x, p.y - 10, sw + Math.PI, 60, 10, 1.4, GOLD, fa * 0.6); }
  },

  // ── 검기 날리기 ──
  fin_kBigWave(g, f, A, u, w, ground) { // 세로로 선 거대한 검기가 나아가며 땅을 가른다 · 끝에서 터진다
    const T = f.len / f.speed, d = f.speed * Math.min(A, T), x = f.x + Math.cos(f.a) * d, y = f.y + Math.sin(f.a) * d * 0.8, a = A < T ? 1 : 1 - cl((A - T) / 0.4);
    if (ground) { const n = Math.ceil(d / 2); for (let i = 0; i < n; i++) { const q = i / Math.max(1, n), X = f.x + Math.cos(f.a) * i * 2, Y = f.y + 2 + Math.sin(f.a) * i * 1.6; FX.px(g, X, Y, hexA('#0a0604', 0.6 * a * (0.4 + 0.6 * q))); if (i % 2) FX.px(g, X, Y - 1, hexA(GOLD[1], 0.6 * a * q)); } return; }
    if (A < T) { const c = Math.cos(f.a), s = Math.sin(f.a), wob = Math.sin(A * 30) * 1, H = 46;
      for (let j = 2; j >= 0; j--) { const xx = x - c * j * 8, yy = y - s * j * 6; ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 10; i++) { const q = i / 10, b = Math.sin(Math.PI * q); o.push([xx + c * (b * 9 * sc + wob), yy - H * q - 2]); } for (let i = 10; i >= 0; i--) { const q = i / 10, b = Math.sin(Math.PI * q); o.push([xx - c * b * 3 * sc, yy - H * q - 2]); } return o; }, j ? GOLD[1] : GOLD[2], j ? 0.3 / j : 0.95, 1.6); }
      for (let i = 0; i < 46; i += 3) FX.px(g, x + c * Math.sin(Math.PI * i / 46) * 5, y - i - 2, hexA('#ffffff', 0.9));
      if (Math.random() < 0.5) this.parts.push({ x, y: y - Math.random() * 40, vx: c * 40, vy: -10, t: 0.3, max: 0.3, color: GOLD[2], g: 0, size: 1, glow: true }); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.7 }); this.finChips(x, y - 10, GOLD, 26, 170, 50, true); this.finChips(x, y, ROCK, 14, 130, 60); });
    const bk = cl((A - T) / 0.3); for (let i = 0; i < 8; i++) { const an = i * TAU / 8, dd = 10 + 40 * ease(bk); slashArc(g, x + Math.cos(an) * dd, y - 10 + Math.sin(an) * dd * 0.6, an, 10, 3, 1.2, GOLD, 1 - bk); }
  },

  // ── 파쇄 일격 ──
  fin_kDust(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { this.finChips(f.x, f.y, EARTH, 8, 70, 30); }); for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.4; ditherShape(g, FX.discShape(f.x + Math.cos(an) * (6 + A * 20), f.y - 2 + Math.sin(an) * 3, 4 + A * 6, 3, i, 0.35), '#9a8060', 0.4 * (1 - A / f.max), 1.6); } },
  fin_kAftershock(g, f, A, u, w, ground) { // 여진: 둘레 금이 한 번 더 · 돌이 튀어 오른다
    const a = 1 - cl((A - f.max + 0.5) / 0.5), k = ease(cl(A / 0.15));
    if (ground) { f.cr ||= Array.from({ length: 8 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 8 + rnd(i) * 0.4, f.r * (0.28 + rnd(i * 3) * 0.32), i + 70)); for (const c of f.cr) crack(g, c, k, 1.6, a * 0.75); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.7, rate: 0.8 }); for (let i = 0; i < 14; i++) { const an = Math.random() * TAU, d = Math.random() * f.r; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.6, vx: 0, vy: -70 - Math.random() * 50, t: 0.5, max: 0.5, color: ROCK[1 + (i % 2)], g: 320, size: 2, chunk: true, floor: f.y + Math.sin(an) * d * 0.6 }); } });
  },
  fin_kSlabFlip(g, f, A, u, w, ground) { // 앞의 땅을 큰 돌판으로 떠올렸다 앞으로 엎는다
    const c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, W = 30, D = f.len * 0.55, a = 1 - cl((A - f.max + 0.5) / 0.5);
    const lift = ease(cl(A / f.at)), fall = cl((A - f.at) / 0.12);
    // 돌판: 내 쪽 가장자리(경첩)는 땅에 · 반대편이 들린다 → 넘어지면 앞으로 뒤집혀 눕는다
    const hx = f.x, hy = f.y, ang = fall > 0 ? Math.PI * 0.45 + fall * Math.PI * 0.55 : lift * Math.PI * 0.45; // 0 누움 · π/2 섬 · π 앞으로 뒤집힘
    const proj = (dd, o) => { const along = Math.cos(ang) * dd, up = Math.sin(ang) * dd; return [hx + c * along + nx * o, hy + s * along * 0.8 + ny * o * 0.8 - up]; };
    // 들쭉날쭉한 돌판 테두리 (판 좌표 dd · o) — 맨 사각형으로 보이지 않게
    f.rim ||= (() => { const pts = [], N = 7, sd = (f.seed || 1) * 13; const jit = (i) => (rnd(sd + i) - 0.5);
      for (let i = 0; i < N; i++) pts.push([D * i / N + jit(i) * 4, W + jit(i + 30) * 7]);
      for (let i = 0; i < 4; i++) pts.push([D + jit(i + 60) * 8, W - 2 * W * i / 4 + jit(i + 70) * 4]);
      for (let i = N; i > 0; i--) pts.push([D * i / N + jit(i + 90) * 4, -W + jit(i + 120) * 7]);
      for (let i = 0; i < 3; i++) pts.push([jit(i + 150) * 3, -W + 2 * W * i / 3 + jit(i + 160) * 4]);
      return pts; })();
    f.vein ||= Array.from({ length: 4 }, (_, i) => [[D * (0.15 + rnd(i * 7 + 3) * 0.3), (rnd(i * 7) - 0.5) * W * 1.6], [D * (0.5 + rnd(i * 7 + 1) * 0.4), (rnd(i * 7 + 2) - 0.5) * W * 1.6]]);
    if (ground) { if (A < f.at + 0.05) { const hole = f.rim.map(([dd, o]) => [hx + c * dd + nx * o * 0.95, hy + s * dd * 0.8 + ny * o * 0.76]); ditherShape(g, () => hole, '#0a0604', 0.5 * lift, 1.6); } // 파인 자리 (같은 들쭉날쭉한 모양)
      if (fall >= 1) { f.cr ||= [-0.5, -0.2, 0.2, 0.5].map((d, i) => crackPts(hx + c * D * 1.6, hy + s * D * 1.3, f.a + d, f.len * 0.3, i + 80)); for (const cc of f.cr) crack(g, cc, 1, 1.7, a * 0.75); } return; }
    if (A > f.at + 0.12 + 0.6) return;
    const fa = A > f.at + 0.12 ? 1 - cl((A - f.at - 0.12) / 0.6) : 1, under = ang > Math.PI / 2; // 뒤집히면 흙 묻은 밑면이 보인다
    const q = f.rim.map(([dd, o]) => proj(dd, o)); FX.outl(g, q, under ? EARTH : ROCK, fa, false);
    for (let i = 0; i < 46; i++) { const dd = D * (0.06 + rnd(i * 3 + 400) * 0.88), o = (rnd(i * 3 + 401) - 0.5) * W * 1.7, [x, y] = proj(dd, o), lt = rnd(i * 3 + 402); // 돌 결: 밝은 알갱이 · 움푹한 점
      FX.px(g, x, y, hexA(lt < 0.4 ? (under ? '#8a6a48' : '#a89884') : lt < 0.75 ? (under ? '#2e2014' : '#3e362e') : (under ? '#4a3420' : '#5e554a'), 0.8 * fa), lt > 0.9 ? 2 : 1); }
    for (const [[d1, o1], [d2, o2]] of f.vein) { const [x1, y1] = proj(d1, o1), [x2, y2] = proj(d2, o2), m = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let j = 0; j < m; j++) { const t = j / m, wob = Math.sin(t * 9 + d1) * 1.2; FX.px(g, lerp(x1, x2, t) + wob, lerp(y1, y2, t), hexA('#14100c', 0.75 * fa)); if (j % 3 === 0) FX.px(g, lerp(x1, x2, t) + wob + 1, lerp(y1, y2, t) - 1, hexA(under ? '#8a6a48' : '#b8aa98', 0.6 * fa)); } }
    if (under) for (let i = 0; i < 10; i++) { const [x, y] = proj(D * rnd(i + 200), (rnd(i + 230) - 0.5) * W * 1.6); FX.px(g, x, y, hexA(i % 2 ? '#3a2a1a' : '#6a5032', 0.8 * fa)); } // 흙덩이 · 뿌리
    if (A < f.at && Math.random() < 0.5) { const [x, y] = proj(D * Math.random(), (Math.random() - 0.5) * W * 2); this.parts.push({ x, y, vx: 0, vy: 20, t: 0.4, max: 0.4, color: EARTH[1 + (Math.random() < 0.5 ? 0 : 1)], g: 300, size: 1, chunk: true }); }
    if (fall >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.4 }); const [x, y] = proj(D, 0); this.finChips(x, y, ROCK, 30, 200, 80); for (let i = 0; i < 10; i++) { const an = f.a + (i - 4.5) * 0.25, v = 60 + Math.random() * 60; this.parts.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, t: 0.6, max: 0.6, color: '#9a8060', g: 60, size: 2 }); } });
    if (A < f.at) this.finOnce(f, 'u', () => sfx('crack', { vol: 0.8, rate: 0.6 }));
  },
};

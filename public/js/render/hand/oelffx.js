// 엘프 독창 스킬 핵 단계 그림 (sim/hand/oelf.js 의 사건 { t: 'fin', s: 'oel…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 깃털 · 낙엽 · 덩굴 · 꽃잎 · 바람 결 · 매 · 벼락 · 먹구름 · 우박 · 환영 궁수 · 화살 · 음표 · 종 · 핏방울 (맨 원 · 회오리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd, arrowPx, bigArrow } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const FEATH = ['#2a3440', '#c8d8e4', '#ffffff'], LEAF = ['#142a0e', '#4a8a2a', '#a8d860'], LEAF2 = ['#2a1a06', '#b07a24', '#f0c860'], VINE = ['#0e2010', '#2e6a2a', '#6ab048'];
const WIND = ['#3a5a6a', '#a8dce8', '#f0ffff'], BOLT = ['#20184a', '#8ab0ff', '#ffffff'], CLOUD = ['#14141e', '#34344a', '#5a5a74'], ICE = ['#1a3048', '#9ad0f0', '#ffffff'];
const BLOOD = ['#2a0606', '#a01818', '#f06050'], PETAL = ['#4a1430', '#e070a8', '#ffd0e8'], SHADOW = ['#07050b', '#2e2238', '#8a6aa8'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], GOLD = ['#3a2a08', '#c89a30', '#fff0a0'];
const HAWK = ['#1a1008', '#6a4424', '#c89a60'], SHADEF = 'brightness(0.22) sepia(1) hue-rotate(225deg) saturate(2.4)';
const follow = (f, w, k = 'id', kx = 'x', ky = 'y') => { const e = f[k] != null ? enemyAt(w, f[k]) : null; if (e) { f[kx] = e.x; f[ky] = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
// 깃털 하나: (x, y) 가 깃대 끝 · ang 쪽을 본다 · L 길이
function feather(g, x, y, ang, L, a, P = FEATH) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, at = (i, o) => [x - c * i + nx * o, y - s * i + ny * o], o = [];
  for (let i = 0; i <= 6; i++) o.push(at(L * (0.1 + i / 6 * 0.85), Math.sin(Math.PI * (0.15 + i / 6 * 0.8)) * L * 0.28 * (i === 3 ? 0.7 : 1)));
  for (let i = 6; i >= 0; i--) o.push(at(L * (0.1 + i / 6 * 0.85), -Math.sin(Math.PI * (0.15 + i / 6 * 0.8)) * L * 0.24));
  FX.outl(g, o, P, a); stampLine(g, [at(0, 0), at(L, 0)], () => 0.6, ['#1a2028', '#6a7480', '#e8eef4'], a);
}
function leaf(g, x, y, ang, s, a, P = LEAF) { const c = Math.cos(ang), n = Math.sin(ang); FX.outl(g, [[x - c * s, y - n * s], [x - n * s * 0.45, y + c * s * 0.45], [x + c * s, y + n * s], [x + n * s * 0.4, y - c * s * 0.4]], P, a); }
// 바람 결 한 줄: 휘고 가운데 굵고 끝이 가늘다
function streak(g, x1, y1, x2, y2, bow, wd, a, P = WIND) { const n = 8, nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1, pts = []; for (let i = 0; i <= n; i++) { const q = i / n, b = Math.sin(Math.PI * q) * bow; pts.push([lerp(x1, x2, q) + nx / l * b, lerp(y1, y2, q) + ny / l * b]); } stampLine(g, pts, (q) => Math.max(0.5, wd * Math.sin(Math.PI * q)), P, a); }
// 갈래 번개 (점 둘 이상)
function bolt(g, x1, y1, x2, y2, sd, a, wd = 1.2) { const n = Math.max(3, R(Math.hypot(x2 - x1, y2 - y1) / 9)), pts = []; for (let i = 0; i <= n; i++) { const q = i / n, j = i && i < n ? (rnd(sd + i) - 0.5) * 12 : 0; pts.push([lerp(x1, x2, q) + j, lerp(y1, y2, q) + j * 0.4]); } stampLine(g, pts, () => wd, BOLT, a); if (n > 4) { const k = 2 + R(rnd(sd) * (n - 4)); stampLine(g, [pts[k], [pts[k][0] + (rnd(sd + 9) - 0.5) * 18, pts[k][1] + 10]], () => 0.7, BOLT, a * 0.8); } }
// 덩굴 (잎이 달린 S자)
function vine(g, x1, y1, x2, y2, k, sd, a, wd = 1.6) { const n = 12, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, pts = []; for (let i = 0; i <= R(n * k); i++) { const q = i / n, b = Math.sin(q * TAU + sd) * 4; pts.push([lerp(x1, x2, q) + nx * b, lerp(y1, y2, q) + ny * b]); } if (pts.length < 2) return; stampLine(g, pts, (q) => wd * (1 - q * 0.4), VINE, a); for (let i = 2; i < pts.length - 1; i += 3) leaf(g, pts[i][0] + nx * 3, pts[i][1] + ny * 3, Math.atan2(ny, nx) + i, 2.4, a); }
// 매 (날개를 f 만큼 젖힌다 · face 좌우)
function hawk(g, x, y, f, face, a, sc = 1) { const s = sc, wy = -Math.sin(f) * 7 * s;
  for (const d of [-1, 1]) FX.outl(g, [[x + d * 2 * s, y - 1], [x + d * 9 * s, y + wy - 2 * s], [x + d * 14 * s, y + wy], [x + d * 10 * s, y + wy + 2 * s], [x + d * 3 * s, y + 2 * s]], HAWK, a);
  FX.outl(g, [[x + face * 5 * s, y - 1], [x + face * 2 * s, y - 3 * s], [x - face * 4 * s, y - 1], [x - face * 7 * s, y + 3 * s], [x - face * 3 * s, y + 3 * s], [x + face * 3 * s, y + 2 * s]], HAWK, a);
  g.fillStyle = hexA('#f0c040', a); g.fillRect(R(x + face * 5 * s), R(y - 1), 1, 1); g.fillStyle = hexA('#000000', a); g.fillRect(R(x + face * 3 * s), R(y - 2 * s), 1, 1); }
const raceImg = (w, kind, i, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], SHADEF, false, flip); };
function crackPts(x, y, an, len, sd) { const o = [[x, y]]; let X = x, Y = y; for (let d = 5, i = 0; d <= len; d += 5, i++) { const b = an + (rnd(sd * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * 5; Y += Math.sin(b) * 3.5; o.push([X, Y]); } return o; }

export const OElfFxMethods = {
  // ── 발톱 · 깃 ──
  fin_oelRake(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.08)), a = fade(A, f, 0.3), L = f.big ? 16 : 10, c = Math.cos(f.ang + 1.2), s = Math.sin(f.ang + 1.2);
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.35, rate: 1.6 }); this.finChips(f.x, f.y - 8, BLOOD, f.big ? 10 : 4, 80, 30); });
    for (const cr of f.big ? [0, 1.6] : [0]) { const cc = Math.cos(f.ang + 1.2 + cr), ss = Math.sin(f.ang + 1.2 + cr);
      for (let i = -1; i <= 1; i++) { const ox = -ss * i * 3.5, oy = cc * i * 3.5, x1 = f.x - cc * L + ox, y1 = f.y - 8 - ss * L * 0.8 + oy; streak(g, x1, y1, lerp(x1, f.x + cc * L + ox, k), lerp(y1, f.y - 8 + ss * L * 0.8 + oy, k), -2, 1.6, a, BLOOD); } } void c; void s; },
  fin_oelFeather(g, f, A, u, w, ground) { // 깃털이 떠 내려와 박힌다
    const k = cl(A / f.ft), q = f.drift ? Math.sin(k * 7) * 6 * f.drift * (1 - k) : 0, x = lerp(f.x, f.x2, k) + q, y = lerp(f.y, f.y2, f.drift ? k : k * k), a = fade(A, f);
    if (ground) { if (k >= 1 && f.stick) { g.fillStyle = hexA('#000000', a * 0.3); g.fillRect(R(f.x2) - 2, R(f.y2) + 1, 4, 1); } return; }
    const ang = k >= 1 ? -Math.PI / 2 - 0.4 + rnd(f.x2) * 0.8 : Math.atan2(f.y2 - f.y, f.x2 - f.x) + (f.drift ? Math.sin(k * 7) * 0.8 : 0);
    if (k >= 1) this.finOnce(f, 'l', () => this.finChips(f.x2, f.y2, FEATH, 3, 30, 15));
    feather(g, x, y - (k >= 1 ? 0 : 0), ang, 9, a); },
  fin_oelDive(g, f, A, u, w, ground) { // 하늘로 솟았다 내리꽂는 하피의 그림자 날개
    if (ground) return; const up = cl(A / f.at), e = follow(f, w, 'id', 'x2', 'y2'), y = A < f.at ? f.y - 10 - ease(up) * 60 : lerp(f.y - 70, f.y2 - 8, cl((A - f.at) / 0.08)), x = A < f.at ? f.x : lerp(f.x, f.x2, cl((A - f.at) / 0.08)), a = fade(A, f, 0.15);
    hawk(g, x, y, A * 18, f.x2 >= f.x ? 1 : -1, a * 0.7, 1.3); if (A < f.at) for (let i = 0; i < 3; i++) streak(g, x - 8 + i * 8, y + 6, x - 8 + i * 8, y + 22, 2, 1, a * 0.6); void e; },

  // ── 바람 · 낙엽 ──
  fin_oelLeaves(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3) * cl(A / 0.15), c = Math.cos(f.ang), s = Math.sin(f.ang);
    for (let i = 0; i < 14; i++) { const ph = (A * 1.6 + rnd(i * 3)) % 1, off = (rnd(i) - 0.5) * f.r * 1.6, x = f.x + c * (ph - 0.5) * f.r * 2 - s * off, y = f.y - 6 + s * (ph - 0.5) * f.r * 1.2 + c * off * 0.55 - Math.sin(ph * 9 + i) * 3;
      leaf(g, x, y, f.ang + ph * 8 + i, 2.6, a * Math.sin(Math.PI * ph), i % 3 ? LEAF : LEAF2); }
    for (let i = 0; i < 4; i++) { const ph = (A * 2.2 + i * 0.27) % 1, off = (rnd(i + 20) - 0.5) * f.r * 1.4, x0 = f.x + c * (ph - 0.6) * f.r * 2 - s * off, y0 = f.y - 4 + s * (ph - 0.6) * f.r * 1.2 + c * off * 0.55; streak(g, x0, y0, x0 + c * 26, y0 + s * 16, 3, 1, a * 0.7 * Math.sin(Math.PI * ph)); } },
  fin_oelLeafSlash(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.25)), a = fade(A, f, 0.3); this.finOnce(f, 's', () => sfx('swing', { vol: 0.4, rate: 1.3 }));
    for (let i = 0; i < 10; i++) { const an = f.ang + Math.PI + (i - 4.5) * 0.25, d = 30 * (1 - k) + 4; leaf(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6, an + k * 6, 3, a, i % 2 ? LEAF : LEAF2); }
    if (k > 0.8) for (let i = -1; i <= 1; i++) streak(g, f.x - 14, f.y - 8 + i * 4, f.x + 14, f.y - 10 + i * 4, -3, 1.4, a, LEAF); },
  fin_oelBlade(g, f, A, u, w, ground) { // 바람 칼날 (초승달이 땅을 스치며 지나간다)
    const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), a = 1 - cl((A - f.ft) / 0.1);
    if (ground) { for (let i = 1; i < 6; i++) { const q = Math.max(0, k - i * 0.05); g.fillStyle = hexA(WIND[0], a * 0.4); g.fillRect(R(lerp(f.x, f.x2, q)), R(lerp(f.y, f.y2, q)) + 2, 3, 1); } return; }
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 0.9 }));
    const cr = FX.crescPts(x, y - 6, an, 13, 1.1, 1.8)(1); FX.outl(g, cr, WIND, a); for (let i = 1; i < 4; i++) streak(g, x - Math.cos(an) * (8 + i * 6), y - 6 - Math.sin(an) * (8 + i * 6) + (i - 2) * 4, x - Math.cos(an) * 4, y - 6 + (i - 2) * 3, 1, 1, a * 0.5); },
  fin_oelWingGust(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.35)), a = fade(A, f, 0.3);
    for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + rnd(i) * 0.5, d0 = 8 + k * 10, d1 = 14 + k * (28 + rnd(i * 2) * 14); streak(g, f.x + Math.cos(an) * d0, f.y - 6 + Math.sin(an) * d0 * 0.6, f.x + Math.cos(an) * d1, f.y - 6 + Math.sin(an) * d1 * 0.6, (i % 2 ? 1 : -1) * 3, 1.2, a); }
    for (let i = 0; i < 5; i++) { const an = i * 1.3 + 0.4, d = 6 + k * 34; feather(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.5 - k * 6, an + k * 3, 7, a, HAWK); } },
  fin_oelGale(g, f, A, u, w, ground) { // 앞으로 쫙 뻗는 바람 줄기 (결 여러 줄 · 깃 조각)
    if (ground) return; const k = ease(cl(A / 0.15)), a = fade(A, f, 0.35), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), c = (f.x2 - f.x) / (L || 1), s = (f.y2 - f.y) / (L || 1);
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.7, rate: 0.6 }));
    for (let i = 0; i < (f.thin ? 4 : 8); i++) { const o = (rnd(i) - 0.5) * (f.thin ? 16 : 26), st = rnd(i * 3) * 0.3, en = Math.min(1, st + 0.5 + rnd(i * 5) * 0.5) * k, sl = (A * 3 + rnd(i)) % 1 * 0.2;
      if (en - st < 0.05) continue; streak(g, f.x + c * L * (st + sl) - s * o, f.y + s * L * (st + sl) + c * o * 0.7, f.x + c * L * Math.min(1, en + sl) - s * o, f.y + s * L * Math.min(1, en + sl) + c * o * 0.7, (i % 2 ? 2 : -2), f.thin ? 1.2 : 1.8, a); }
    if (!f.thin) for (let i = 0; i < 4; i++) { const q = ((A * 2 + i * 0.25) % 1) * k; feather(g, f.x + c * L * q, f.y + s * L * q - 4 + (i - 1.5) * 5, Math.atan2(s, c), 7, a); } },
  fin_oelInflow(g, f, A, u, w, ground) { // 둘레에서 바람 결이 나에게 빨려 든다
    if (ground) return; const p = w.player, a = fade(A, f, 0.2);
    for (let i = 0; i < 10; i++) { const ph = (A * 2.4 + rnd(i)) % 1, an = i * TAU / 10 + rnd(i * 7), d = 110 * (1 - ph), x0 = p.x + Math.cos(an) * d, y0 = p.y - 6 + Math.sin(an) * d * 0.6; streak(g, x0, y0, x0 - Math.cos(an) * 18, y0 - Math.sin(an) * 11, 3, 1, a * Math.sin(Math.PI * ph));
      if (i % 3 === 0) leaf(g, x0, y0, an + A * 9, 2.2, a * Math.sin(Math.PI * ph), LEAF); } },
  fin_oelBurst(g, f, A, u, w, ground) { // 꽂힌 자리에서 깃과 바람 결이 흩어진다
    if (ground) return; const k = ease(cl(A / 0.3)), a = fade(A, f, 0.3), n = f.big ? 8 : 5, D = f.big ? 34 : 22;
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 6, FEATH, f.big ? 10 : 5, 90, 30); if (f.big) this.shake = Math.max(this.shake, 2); });
    for (let i = 0; i < n; i++) { const an = i * TAU / n + rnd(i + f.x) * 0.6, d = 4 + k * D * (0.6 + rnd(i) * 0.4); feather(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.55 + k * k * 6, an + k * 2, 7, a);
      streak(g, f.x + Math.cos(an) * d * 0.3, f.y - 6 + Math.sin(an) * d * 0.2, f.x + Math.cos(an + 0.3) * d, f.y - 6 + Math.sin(an + 0.3) * d * 0.55, 2, 1, a * 0.6); } },

  // ── 땅 ──
  fin_oelCrack(g, f, A, u, w, ground) { const k = ease(cl(A / 0.2)), a = fade(A, f, 0.5);
    if (ground) { f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y, i * TAU / 7 + rnd(f.x + i) * 0.5, f.r * (0.6 + rnd(i * 3) * 0.5), i + (f.x | 0)));
      for (const c of f.cr) { const n = Math.max(2, R(c.length * k)); stampLine(g, c.slice(0, n), (q) => Math.max(0.6, 1.8 * (1 - q)), f.scorch ? ['#0a0604', '#3a2a40', '#a8b8ff'] : ['#0a0604', '#2a1c10', '#5a4228'], a); } return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1.1 }); this.finChips(f.x, f.y, EARTH, 12, 100, 50); }); },
  fin_oelDrag(g, f, A, u, w, ground) { // 끌려간 자국 (긁힌 땅 · 핏자국 · 흙)
    if (!ground || f.pts.length < 2) return; const a = fade(A, f, 0.6), P = f.dust ? ['#0a0604', '#4a3420', '#8a6a44'] : ['#1a0404', '#6a1010', '#a03020'];
    for (const o of [-3, 3]) stampLine(g, f.pts.map(([x, y]) => [x, y + o * 0.5 + 3]), (q) => 0.8 + q * 0.8, P, a * 0.85);
    for (let i = 1; i < f.pts.length; i += 2) { const [x, y] = f.pts[i]; g.fillStyle = hexA(P[2], a * 0.7); g.fillRect(R(x + rnd(i) * 4 - 2), R(y + 5), 1, 1); } },
  fin_oelStuck(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.4); for (let i = 0; i < 3; i++) { const x = f.x + (rnd(f.seed * 3 + i) - 0.5) * 28, y = f.y + (rnd(f.seed * 5 + i) - 0.5) * 18; arrowPx(g, x, y, -Math.PI / 2 + 0.5 + (rnd(i + f.seed) - 0.5) * 0.4, 11, a, undefined, 0, true); } },
  fin_oelArrowFall(g, f, A, u, w, ground) { // 하늘에서 화살이 꽂힌다 (big: 큰 화살)
    const k = cl(A / f.ft), a = fade(A, f, 0.4), H = f.big ? 140 : 80, x = f.x + (1 - k) * 18, y = f.y - (1 - k * k) * H, an = Math.atan2(H, -18) ;
    if (ground) { if (k >= 1) { g.fillStyle = hexA('#000000', a * 0.35); g.fillRect(R(f.x) - (f.big ? 5 : 2), R(f.y) + 1, f.big ? 10 : 4, 1); } return; }
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: f.big ? 0.9 : 0.35, rate: f.big ? 0.6 : 1.4 }); this.finChips(f.x, f.y, EARTH, f.big ? 18 : 4, f.big ? 150 : 60, 40); });
    if (f.big) bigArrow(g, x, y, an, 40, 2.2, GOLD, a, { cut: k >= 1 ? 8 : 0 }); else arrowPx(g, x, y, an, 12, a, undefined, 0, k >= 1); },

  // ── 매 · 벼락 · 구름 ──
  fin_oelHawk(g, f, A, u, w, ground) { const e = follow(f, w, 'id', 'x2', 'y2'), k = ease(cl(A / f.ft)), face = f.x2 >= f.x ? 1 : -1, a = fade(A, f, 0.2);
    let x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 14, k);
    if (f.grab && A > f.ft) { const q = cl((A - f.ft) / f.grab); y = f.y2 - 16 - Math.sin(Math.PI * q) * 6; x = f.x2; }
    if (ground) { g.fillStyle = hexA('#000000', 0.25 * a); g.fillRect(R(x) - 6, R(f.y2) + 2, 12, 1); return; }
    if (A >= f.ft) this.finOnce(f, 'h', () => { sfx('swing', { vol: 0.5, rate: 1.4 }); this.finChips(f.x2, f.y2 - 8, HAWK, 6, 70, 30); });
    hawk(g, x, y, A * (A > f.ft ? 22 : 9), face, a, 1); void e; },
  fin_oelArc(g, f, A, u, w, ground) { if (ground) return; if (f.id != null) { follow(f, w); f.y -= 6; } if (f.id2 != null) { follow(f, w, 'id2', 'x2', 'y2'); f.y2 -= 6; }
    const a = f.fence ? fade(A, f, 0.3) : 1 - cl(A / f.max), sd = R(A * (f.fence ? 12 : 30)) + (f.x | 0); bolt(g, f.x, f.y, f.x2, f.y2, sd, a, f.big ? 2 : 1.1);
    this.finOnce(f, 's', () => { sfx('reaction', { vol: f.big ? 0.7 : 0.3, rate: 1.2 }); this.finChips(f.x2, f.y2, BOLT, f.big ? 10 : 3, 80, 20, true); }); },
  fin_oelCloud(g, f, A, u, w, ground) { // 머리 위 먹구름 (울퉁불퉁 덩이 · 빗줄기)
    if (ground) return; const p = w.player, a = cl(A / 0.4) * fade(A, f, 0.5), y = p.y - 70;
    for (let q = 0; q < 3; q++) for (let i = 0; i < 7 - q; i++) { const x = p.x - 36 + q * 5 + i * 12 + Math.sin(A * 1.3 + i) * 2, r = 11 + rnd(i) * 5 - q * 3, yy = y - q * 4 + (rnd(i + 9) - 0.5) * 5; ditherShape(g, (s) => { const o = []; for (let j = 0; j < 12; j++) { const an = j / 12 * TAU, jj = 0.85 + rnd(i * 12 + j) * 0.25; o.push([x + Math.cos(an) * r * s * jj, yy + Math.sin(an) * r * 0.7 * s * jj]); } return o; }, ['#1c2038', '#3c4468', '#6c7ca4'][q], a * 0.95, 1.12); } // 아래는 짙고 위는 밝은 세 겹 덩이
    g.fillStyle = hexA('#8aa0c0', a * 0.6); for (let i = 0; i < 12; i++) { const x = p.x - 36 + rnd(i) * 72, ph = (A * 3 + rnd(i * 3)) % 1, yy = y + 6 + ph * 50; g.fillRect(R(x - ph * 3), R(yy), 1, 3); } },
  fin_oelHail(g, f, A, u, w, ground) { const k = cl(A / f.ft), x = f.x + (1 - k) * 8, y = f.y - 8 - (1 - k * k) * 70, a = fade(A, f, 0.2);
    if (ground) return; if (k < 1) { FX.outl(g, [[x - 2, y], [x, y - 2.5], [x + 2.5, y - 0.5], [x + 1, y + 2], [x - 1.5, y + 1.5]], ICE, a); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.35, rate: 1.8 }); this.finChips(f.x, f.y - 6, ICE, 6, 70, 30); }); },

  // ── 궁수 ──
  fin_oelArcher(g, f, A, u, w, ground) { const a = cl(A / 0.15) * fade(A, f, 0.3) * 0.9, sc = f.big ? 1.4 : 1;
    if (ground) { g.fillStyle = hexA(SHADOW[0], a * 0.5); g.fillRect(R(f.x) - 5, R(f.y) + 1, 10, 2); return; }
    const im = raceImg(w, 'idle', R(A * 8), f.face < 0); if (!im) return;
    g.save(); g.globalAlpha = a; g.drawImage(im, R(f.x - im.width * sc / 2), R(f.y - im.height * sc + 2), im.width * sc, im.height * sc); g.restore();
    const bx = f.x + f.face * 6 * sc, by = f.y - im.height * sc * 0.5; stampLine(g, [[bx - f.face * 2, by - 8 * sc], [bx + f.face * 2, by], [bx - f.face * 2, by + 8 * sc]], () => 1, SHADOW, a);
    g.fillStyle = hexA('#c890ff', a); g.fillRect(R(f.x + f.face * 2), R(f.y - im.height * sc * 0.62), 1, 1);
    if (Math.random() < 0.2) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y - Math.random() * 18, vx: 0, vy: -14, t: 0.5, max: 0.5, color: SHADOW[2], g: -4, size: 1 }); },
  fin_oelShadowPin(g, f, A, u, w, ground) { if (!ground) return; follow(f, w); const a = fade(A, f, 0.4); arrowPx(g, f.x + 4, f.y + 3, -Math.PI / 2 + 0.6, 10, a, { shaft: '#1c1424', shaftL: '#4a3a60', head: '#8a6aa8', headD: '#07050b', fl: '#8a6aa8', flR: '#2e2238' }, 0, true);
    for (let i = 0; i < 5; i++) { g.fillStyle = hexA(SHADOW[1], a * 0.6); g.fillRect(R(f.x - 5 + i * 2.5), R(f.y + 3 + rnd(i) * 2), 2, 1); } },
  fin_oelLance(g, f, A, u, w, ground) { // 환영 대궁: 시위를 당겼다 굵은 그림자 화살이 줄을 그으며 날아간다
    if (ground) return; const an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (A < f.at) { const k = A / f.at; bigArrow(g, f.x + Math.cos(an) * (14 - k * 6), f.y + Math.sin(an) * (14 - k * 6), an, 26, 1.8, SHADOW, 0.9, { light: true }); for (let i = 0; i < 3; i++) { const q = (A * 3 + i / 3) % 1, d = 30 * (1 - q); g.fillStyle = hexA(SHADOW[2], q); g.fillRect(R(f.x + Math.cos(an + i * 2) * d), R(f.y + Math.sin(an + i * 2) * d * 0.6), 1, 1); } return; }
    const k = ease(cl((A - f.at) / 0.12)), a = fade(A, f, 0.3), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k); this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 1.3 }); this.finChips(f.x2, f.y2, SHADOW, 12, 120, 30, true); });
    for (let i = 0; i < 3; i++) streak(g, f.x, f.y + (i - 1) * 3, x, y + (i - 1) * 3, (i - 1) * 2, i === 1 ? 2.4 : 1, a * (i === 1 ? 0.8 : 0.5), SHADOW);
    bigArrow(g, x, y, an, 26, 1.8, SHADOW, a, { light: true }); },

  // ── 노래 · 생기 ──
  fin_oelNotes(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.4);
    for (let i = 0; i < f.n; i++) { const ph = ((A * (f.slow ? 0.5 : 0.9)) + i / f.n) % 1, x = f.x + Math.sin(ph * 5 + i * 2) * (8 + i * 2), y = (f.y ?? 0) - 4 - ph * 22, q = a * Math.sin(Math.PI * ph), C = i % 2 ? '#c8f0d8' : '#fff0b0';
      g.fillStyle = hexA('#14201a', q); g.fillRect(R(x) - 1, R(y), 3, 2); g.fillRect(R(x) + 1, R(y) - 5, 1, 5); g.fillStyle = hexA(C, q); g.fillRect(R(x), R(y), 1, 1); g.fillRect(R(x) + 1, R(y) - 5, 2, 1); } },
  fin_oelMotes(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const p = w.player, k = ease(cl(A / f.max));
    for (let i = 0; i < 4; i++) { const q = cl(k - i * 0.08), x = lerp(f.x, p.x, q) + Math.sin(q * 6 + i) * 4, y = lerp(f.y, p.y - 10, q) - Math.sin(Math.PI * q) * 12; FX.glint(g, x, y, 1.5, '#d8ffb0', 1 - q * 0.5); } },
  fin_oelBell(g, f, A, u, w, ground) { // 머리 위 종이 흔들리며 울린다
    if (ground) return; const p = w.player, sw = Math.sin(A * 18) * 0.5 * (1 - cl(A / f.max)), a = fade(A, f, 0.3), x = p.x, y = p.y - 34;
    this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.8, rate: 0.5 }));
    g.save(); g.translate(R(x), R(y)); g.rotate(sw); FX.outl(g, [[-2, -7], [2, -7], [4, -3], [5, 3], [7, 5], [-7, 5], [-5, 3], [-4, -3]], GOLD, a); g.fillStyle = hexA('#5a3a08', a); g.fillRect(-1, 5, 2, 2); g.restore();
    for (let i = 0; i < 3; i++) { const q = (A * 1.5 + i / 3) % 1, d = 10 + q * 50; for (const s of [-1, 1]) streak(g, x + s * d, y - 8, x + s * (d + 4), y + 10, s * 3, 1, a * (1 - q), ['#3a2a08', '#f0d060', '#fff8d0']); } },
  fin_oelSip(g, f, A, u, w, ground) { // 생기 줄: 핏방울이 줄을 타고 내게로
    if (ground) return; follow(f, w); const p = w.player, a = fade(A, f, 0.2), x1 = f.x, y1 = f.y - 6, x2 = p.x, y2 = p.y - 8;
    if (Math.hypot(x2 - x1, y2 - y1) > 150) return;
    for (let i = 0; i < (f.thin ? 3 : 5); i++) { const q = (A * 1.6 + i / 5) % 1, x = lerp(x1, x2, q), y = lerp(y1, y2, q) - Math.sin(Math.PI * q) * 10 + Math.sin(q * 12) * 1.5, s = f.thin ? 1 : 1.6;
      ditherShape(g, (k) => [[x - s * k, y], [x, y - s * 1.8 * k], [x + s * k, y], [x, y + s * k]], BLOOD[1], a, 1.2); g.fillStyle = hexA(BLOOD[2], a); g.fillRect(R(x), R(y) - 1, 1, 1); } },
  fin_oelYank(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.3)), a = fade(A, f, 0.2), p = w.player; this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.5 }); this.finChips(f.x, f.y - 6, BLOOD, 12, 110, 40); });
    for (let i = 0; i < 6; i++) { const q = cl(k - i * 0.06), an = rnd(i) * 1 - 0.5; FX.glint(g, lerp(f.x, p.x, q) + an * 8, lerp(f.y - 6, p.y - 8, q) - Math.sin(Math.PI * q) * 14, 1.4, BLOOD[2], a); } },
  fin_oelBloom(g, f, A, u, w, ground) { // 꽃이 벌어졌다 꽃잎이 흩날린다
    const sm = f.small, R0 = sm ? 8 : 13, op = ease(cl(A / 0.25)), bk = cl((A - 0.25) / 0.5), a = fade(A, f, 0.3);
    if (ground) return; if (A < 0.25) { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 - Math.PI / 2, d = op * R0, tip = [f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6]; FX.outl(g, [[f.x, f.y - 6], [f.x + Math.cos(an - 0.45) * d * 0.5, f.y - 6 + Math.sin(an - 0.45) * d * 0.3], tip, [f.x + Math.cos(an + 0.45) * d * 0.5, f.y - 6 + Math.sin(an + 0.45) * d * 0.3]], PETAL, 1); } g.fillStyle = GOLD[2]; g.fillRect(R(f.x) - 1, R(f.y) - 7, 2, 2); return; }
    this.finOnce(f, 'b', () => { sfx('reaction', { vol: sm ? 0.4 : 0.7, rate: 1.4 }); this.finChips(f.x, f.y - 6, PETAL, sm ? 6 : 14, 110, 50); if (!sm) this.shake = Math.max(this.shake, 2); });
    for (let i = 0; i < (sm ? 7 : 14); i++) { const an = i * TAU / (sm ? 7 : 14) + rnd(i) * 0.4, d = 4 + ease(bk) * (sm ? 22 : 46) * (0.6 + rnd(i * 3) * 0.4); leaf(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.55 + bk * bk * 8, an + bk * 6, 2.6, a, PETAL); } },
  fin_oelPollen(g, f, A, u, w, ground) { if (ground) return; const a = cl(A / 0.3) * fade(A, f, 0.5);
    for (let i = 0; i < 22; i++) { const an = rnd(i) * TAU, d = Math.sqrt(rnd(i * 3)) * f.r * cl(A / 0.4), x = f.x + Math.cos(an) * d + Math.sin(A * 2 + i) * 3, y = f.y - 4 + Math.sin(an) * d * 0.55 - ((A * 6 + i * 3) % 10);
      g.fillStyle = hexA(i % 3 ? '#e8e070' : '#f8fff0', a * (0.5 + rnd(i * 7) * 0.5)); g.fillRect(R(x), R(y), 1, 1); if (i % 5 === 0) FX.glint(g, x, y, 1.5, '#fff8a0', a * 0.6); } },

  // ── 화살 · 덩굴 ──
  fin_oelNail(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.4); this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y - 6, EARTH, 10, 100, 30); this.shake = Math.max(this.shake, 3); });
    bigArrow(g, f.x - Math.cos(f.ang) * 2, f.y - 4, f.ang, 22, 1.4, GOLD, a, { cut: 6 }); },
  fin_oelVine(g, f, A, u, w, ground) { follow(f, w); follow(f, w, 'id2', 'x2', 'y2'); if (ground) return; const k = ease(cl(A / 0.2)), a = fade(A, f, 0.3); vine(g, f.x, f.y - 4, f.x2, f.y2 - 4, k, f.x * 0.1, a); },
  fin_oelThorns(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = fade(A, f, 0.2);
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + 0.3, x = f.x + Math.cos(an) * 6, y = f.y - 7 + Math.sin(an) * 4, L = 2 + k * 4; FX.outl(g, [[x - Math.sin(an), y + Math.cos(an)], [x + Math.cos(an) * L, y + Math.sin(an) * L * 0.7], [x + Math.sin(an), y - Math.cos(an)]], ['#1a1206', '#6a8a2a', '#e8f0a8'], a); }
    this.finOnce(f, 's', () => this.finChips(f.x, f.y - 6, BLOOD, 3, 50, 20)); },
  fin_oelRoots(g, f, A, u, w, ground) { if (!ground) return; follow(f, w); const k = ease(cl(A / 0.25)), a = fade(A, f, 0.4);
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + rnd(i + (f.id || 0)), pts = crackPts(f.x + Math.cos(an) * 14 * (1.2 - k * 0.2), f.y + Math.sin(an) * 7, an + Math.PI, 12 * k + 2, i + 3); stampLine(g, pts, (q) => Math.max(0.8, 2.2 * (1 - q * 0.5)), ['#140c04', '#5a3c20', '#8a6438'], a); } },
  fin_oelStalk(g, f, A, u, w, ground) { // 땅에서 굵은 줄기가 솟아 적 쪽으로 후려친다
    follow(f, w, 'id', 'x2', 'y2'); const up = ease(cl(A / f.at)), sw = ease(cl((A - f.at) / 0.12)), a = fade(A, f, 0.3), H = 34;
    if (ground) { g.fillStyle = hexA('#0a0604', a * 0.7); g.fillRect(R(f.x) - 3, R(f.y), 7, 2); return; }
    const tx = lerp(f.x, f.x2, sw), ty = lerp(f.y - H * up, f.y2 - 6, sw), mx = lerp(f.x, (f.x + tx) / 2, 0.8) - (tx - f.x) * 0.2, my = lerp(f.y - H * 0.6 * up, (f.y + ty) / 2 - 10, sw), pts = [];
    for (let i = 0; i <= 10; i++) { const q = i / 10, u1 = 1 - q; pts.push([u1 * u1 * f.x + 2 * u1 * q * mx + q * q * tx, u1 * u1 * f.y + 2 * u1 * q * my + q * q * ty]); }
    stampLine(g, pts, (q) => 3.4 * (1 - q * 0.65), VINE, a); for (let i = 3; i < 10; i += 3) leaf(g, pts[i][0] + 3, pts[i][1], i, 3, a);
    if (sw >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.1 }); this.finChips(f.x2, f.y2 - 6, LEAF, 8, 90, 30); }); },
  fin_oelCurve(g, f, A, u, w, ground) { // 크게 휘어 날아가는 깃 화살 (지나온 길에 바람 결)
    if (ground) return; follow(f, w, 'id', 'x2', 'y2'); const k = cl(A / f.ft), a = 1 - cl((A - f.ft) / 0.1), L = Math.hypot(f.x2 - f.x, f.y2 - f.y) || 1, nx = -(f.y2 - f.y) / L, ny = (f.x2 - f.x) / L;
    const at = (q) => [lerp(f.x, f.x2, q) + nx * Math.sin(Math.PI * q) * f.bend, lerp(f.y, f.y2 - 6, q) + ny * Math.sin(Math.PI * q) * f.bend], pts = [];
    for (let i = 0; i <= 8; i++) pts.push(at(Math.max(0, k - 0.3) + (k - Math.max(0, k - 0.3)) * i / 8)); if (k > 0.02) stampLine(g, pts, (q) => q * 1.4, WIND, a * 0.7);
    const [x, y] = at(k), [x0, y0] = at(Math.max(0, k - 0.05)); feather(g, x, y, Math.atan2(y - y0, x - x0), 10, a, ['#1a3030', '#a8e8d0', '#ffffff']); },
};

// 기사 갈래 독창 스킬 핵 단계 그림 (sim/hand/oknight.js 의 사건 { t: 'fin', s: 'okn…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 연(鳶) 방패 · 금빛 문장 · 돌기둥 · 바위 조각 · 쇠 책장 · 등불 나방 · 톱니 · 김 · 불혀 · 깃털 · 바람 낱말 (빛기둥 · 맨 고리 · 원뿔 없음)
// 몸을 두르는 것은 몸 뒤쪽 반은 바닥 층에서, 앞쪽 반만 공중 층에서
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const GOLD = ['#3a2408', '#e8b030', '#fff2b0'], METAL = ['#1a1a22', '#8a909a', '#e8ecf2'], ROCK = ['#14100c', '#6e6458', '#b8ac98'], FIELD = ['#10203a', '#3a5a9a', '#9ab8e8'];
const FIRE = ['#3a0e04', '#e8601a', '#ffd070'], LAVA = ['#2a0604', '#c83010', '#ffb040'], STEAM = ['#5a5a64', '#a8a8b4', '#eeeef4'], HOLY = ['#4a3410', '#f0d070', '#ffffff'];
const WIND = ['#2a4a50', '#9ad8d0', '#f0fffc'], FEATH = ['#5a5a6a', '#e8e8f0', '#ffffff'], GLASS = ['#2a3a5a', '#bcd8f0', '#ffffff'];
const GOLDF = 'sepia(0.7) saturate(2.2) hue-rotate(-8deg) brightness(1.15)';
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const fly = (f, k, arc = 0) => [lerp(f.x, f.x2, k), lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * arc];

function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, wd0, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k))); if (pts.length < 2) return;
  for (let i = 0; i < n - 1 && i < pts.length - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, wd0 * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
function shieldPts(x, y, s, sq = 1, rot = 0) {
  const h = s * 1.25, w = s / 2 * sq, raw = [[-w, -h * 0.45], [-w * 0.6, -h * 0.55], [w * 0.6, -h * 0.55], [w, -h * 0.45], [w * 0.92, h * 0.05], [w * 0.5, h * 0.33], [0, h * 0.5], [-w * 0.5, h * 0.33], [-w * 0.92, h * 0.05]];
  const c = Math.cos(rot), sn = Math.sin(rot); return raw.map(([px, py]) => [x + px * c - py * sn, y + px * sn + py * c]);
}
function shield(g, x, y, s, a = 1, sq = 1, rot = 0, P = GOLD, F2 = FIELD) {
  FX.outl(g, shieldPts(x, y, s, sq, rot), P, a, false); FX.outl(g, shieldPts(x, y, s * 0.68, sq, rot), F2, a, false);
  if (sq > 0.35) { const c = Math.cos(rot), sn = Math.sin(rot), h = s * 0.55; g.fillStyle = hexA(P[2], a); for (let i = -h * 0.6; i <= h * 0.5; i++) g.fillRect(R(x - i * sn), R(y + i * c), 1, 1); for (let i = -s * 0.22 * sq; i <= s * 0.22 * sq; i++) g.fillRect(R(x + i * c + h * 0.2 * sn), R(y + i * sn - h * 0.2 * c), 1, 1); }
}
function cutLine(g, x1, y1, x2, y2, w, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.8, 1.5);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, w * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
// 깨진 바위 한 덩이 (모난 일곱 각 · 위쪽 밝은 면)
function rock(g, x, y, s, sd, a = 1, rot = 0, P = ROCK) { const o = []; for (let i = 0; i < 7; i++) { const an = rot + i / 7 * TAU, r = s * (0.7 + rnd(sd * 5 + i) * 0.45); o.push([x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8]); } FX.outl(g, o, P, a); }
// 불혀 (아래 넓고 위로 휘며 뾰족)
function flame(g, x, y, h, sd, a, P = FIRE, t = 0) { const sw = Math.sin(t * 9 + sd) * h * 0.18, wd = h * 0.32; const o = [[x - wd, y], [x - wd * 0.6, y - h * 0.45], [x + sw, y - h], [x + wd * 0.7, y - h * 0.4], [x + wd, y]]; FX.outl(g, o, P, a);
  ditherShape(g, (s) => [[x - wd * 0.4 * s, y], [x + sw * 0.6, y - h * 0.6 * s], [x + wd * 0.4 * s, y]], P[2], a * 0.9, 1.2); }
// 김 덩이 (외곽선 없이 가운데 짙게)
function puffBlob(g, x, y, r, sd, a, P = STEAM) { ditherShape(g, (s) => blobPts(x, y, r, sd, s, 0.75), P[1], a, 1.6); ditherShape(g, (s) => blobPts(x - r * 0.2, y - r * 0.25, r * 0.5, sd + 3, s, 0.7), P[2], a * 0.6, 1.4); }
// 톱니 (쇠 · 가운데 구멍)
function gear(g, x, y, r, rot, a, P = METAL, teeth = 8) { const o = []; for (let i = 0; i < teeth * 2; i++) { const an = rot + i / (teeth * 2) * TAU, rr = i % 2 ? r * 0.72 : r; o.push([x + Math.cos(an - 0.12) * rr, y + Math.sin(an - 0.12) * rr * 0.8]); o.push([x + Math.cos(an + 0.12) * rr, y + Math.sin(an + 0.12) * rr * 0.8]); } FX.outl(g, o, P, a); g.fillStyle = hexA(P[0], a); g.fillRect(R(x) - 1, R(y) - 1, 2, 2); }
// 깃털 (깃대 + 양 깃 · ang 쪽이 끝)
function feather(g, x, y, ang, L, a, P = FEATH) { const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, W = L * 0.22;
  FX.outl(g, [[x - c * L * 0.5, y - s * L * 0.5], [x - c * L * 0.1 + nx * W, y - s * L * 0.1 + ny * W], [x + c * L * 0.5, y + s * L * 0.5], [x - c * L * 0.1 - nx * W * 0.8, y - s * L * 0.1 - ny * W * 0.8]], P, a);
  stampLine(g, [[x - c * L * 0.65, y - s * L * 0.65], [x + c * L * 0.45, y + s * L * 0.45]], () => 1, ['#6a6a78', '#b8b8c8', '#ffffff'], a); }
// 여덟 갈래 해 문장
function sun(g, x, y, r, rot, a, P = GOLD) { const o = []; for (let i = 0; i < 16; i++) { const an = rot + i / 16 * TAU, rr = i % 2 ? r * 0.5 : r * (i % 4 ? 0.8 : 1); o.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.7]); } FX.outl(g, o, P, a); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x) - 1, R(y) - 1, 2, 2); }
// 금빛 십자 (땅에 새긴)
function crossMark(g, x, y, r, ang, a, P = HOLY) { for (const b of [ang, ang + Math.PI / 2]) { const c = Math.cos(b), s = Math.sin(b) * 0.6; stampLine(g, [[x - c * r, y - s * r], [x + c * r, y + s * r]], (q) => Math.max(1, 2.4 * Math.sin(Math.PI * q) + 0.6), P, a); } }
// 반짝 (네 갈래 별빛)
function twinkle(g, x, y, r, a, col = '#ffffff') { g.fillStyle = hexA(col, a); for (let i = -r; i <= r; i++) { g.fillRect(R(x + i), R(y), 1, 1); g.fillRect(R(x), R(y + i), 1, 1); } }
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
// 휘두른 자리에 남는 초승달 칼빛 (디더로 녹는다)
function arcSlash(g, x, y, ang, Rr, th, arc, P, a) { ditherShape(g, FX.crescPts(x, y, ang, Rr, th, arc, 0.8), P[1], a * 0.75, 1.8); ditherShape(g, FX.crescPts(x, y, ang, Rr, th * 0.4, arc * 0.9, 0.8), P[2], a, 1.3); }

export const OKnightFxMethods = {
  // ── 튕겨 오는 방패 ──
  fin_oknShieldFly(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), [x, y] = fly(f, k, 4); shield(g, x, y, 9, 1, Math.abs(Math.cos(A * 30)) * 0.8 + 0.2);
    for (let i = 1; i < 4; i++) { const [tx, ty] = fly(f, Math.max(0, k - i * 0.12), 4); g.fillStyle = hexA(GOLD[2], 0.5 - i * 0.12); g.fillRect(R(tx), R(ty), 1, 1); } },
  fin_oknCrest(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.15)), a = fade(A, f, 0.25), at = f.at;
    const sq = A < at ? 1 : 1 + cl((A - at) / 0.2) * 0.6; shield(g, f.x, f.y - 10, 5 * k * sq, a * (A < at ? 0.9 : 1 - cl((A - at) / 0.25)), 1, 0, GOLD, GOLD);
    if (A >= at) this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 10, GOLD, 10, 90, 30, true); sfx('hitArmor', { vol: 0.35, rate: 1.4 }); }); },
  fin_oknShieldSlam(g, f, A, u, w, ground) { const at = f.at, k = cl(A / at), a = fade(A, f, 0.5);
    if (ground) { if (A < at) return; const q = ease(cl((A - at) / 0.25)); for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y, i * TAU / 8 + 0.2, 40, i + 3), q, 2.4, a, GOLD[1]); return; }
    if (A < at) { const y = lerp(f.y - 90, f.y - 8, k * k); shield(g, f.x, y, 18, 1, 1, Math.sin(A * 20) * 0.1); for (let i = 1; i < 6; i++) { g.fillStyle = hexA(GOLD[2], 0.4); g.fillRect(R(f.x - 6 + i * 2), R(y - 14 - i * 6), 1, 4); } return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 4, ROCK, 18, 140, 60); this.finChips(f.x, f.y - 6, GOLD, 12, 110, 40, true); sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); });
    shield(g, f.x, f.y - 8, 18, a); },
  // ── 폐허 기둥 ──
  fin_oknRubble(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.5)), a = fade(A, f, 0.2), [x, y] = fly(f, k, 3); rock(g, x, y - 4, 5, f.seed, a, A * 10);
    if (k < 1 && Math.random() < 0.4) this.parts.push({ x, y, vx: 0, vy: -8, t: 0.4, max: 0.4, color: ROCK[1], g: 20, size: 1 }); },
  fin_oknPinned(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3); for (let i = 0; i < 4; i++) { const k = ease(cl((A - i * 0.06) / 0.2)); rock(g, f.x - 6 + i * 4, lerp(f.y - 30, f.y - 3 - (i % 2) * 3, k), 3 + (i % 2), i + 2, a); } },
  fin_oknLog(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3), k = ease(cl((A - 0.05) / 0.6)), c = Math.cos(f.ang), s = Math.sin(f.ang), off = f.roll * k, sx = f.x + c * off, sy = f.y + s * off;
    stampLine(g, [[sx, sy - 4], [sx + c * f.len, sy + s * f.len - 4]], () => 4.2, ROCK, a);
    for (let d = 6; d < f.len; d += 10) { const ph = (d + off * 1.6) % 10; g.fillStyle = hexA(ROCK[0], a); g.fillRect(R(sx + c * (d + ph)), R(sy + s * (d + ph) - 7), 1, 6); }
    if (Math.random() < 0.5) this.parts.push({ x: sx + c * f.len * Math.random(), y: sy + s * f.len * Math.random(), vx: 0, vy: -10, t: 0.5, max: 0.5, color: ROCK[1], g: 20, size: 1 }); },
  fin_oknBlockFall(g, f, A, u, w, ground) { const at = f.at, fall = 0.6, k = cl((A - at) / fall), a = fade(A, f, 0.4), s = f.big ? 11 : 6;
    if (A < at) return;
    if (ground) { const q = cl((A - at) / fall); ditherShape(g, (sc) => blobPts(f.x, f.y + 1, s * (0.4 + q * 0.6), f.seed, sc, 0.4), '#000000', 0.3 * a, 1.2); if (k >= 1 && f.big) for (let i = 0; i < 5; i++) crack(g, crackPts(f.x, f.y, i * 1.25, 34, i + f.seed), 1, 2, a); return; }
    const y = lerp(f.y - 120, f.y - s * 0.6, k * k);
    if (f.big && k < 1) { stampLine(g, [[f.x - s * 1.6, y], [f.x + s * 1.6, y]], () => s * 0.7, ROCK, a); }
    else if (f.big) { stampLine(g, [[f.x - s * 1.6, y + 2], [f.x + s * 1.4, y - 1]], () => s * 0.7, ROCK, a); } else rock(g, f.x, y, s, f.seed, a);
    if (k >= 1) this.finOnce(f, 'l', () => { this.finChips(f.x, f.y - 4, ROCK, f.big ? 20 : 8, f.big ? 150 : 90, 50); sfx('hitHeavy', { vol: f.big ? 0.8 : 0.4, rate: f.big ? 0.7 : 1.1 }); }); },
  // ── 은빛 눈부심 ──
  fin_oknGleam(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.12)), a = fade(A, f, 0.25), n = 10;
    for (let i = 0; i <= n * k; i++) { const q = i / n, x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q); g.fillStyle = hexA(i % 2 ? HOLY[1] : HOLY[2], a); g.fillRect(R(x), R(y), 1, 1); }
    if (k >= 1) twinkle(g, f.x2, f.y2, 3, a); twinkle(g, f.x, f.y, 2, a); },
  fin_oknDazzle(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3); for (let i = 0; i < 3; i++) { const an = A * 3 + i * TAU / 3; twinkle(g, f.x + Math.cos(an) * 6, f.y - 20 + Math.sin(an) * 2, 1 + ((A * 6 + i) % 2 < 1 ? 1 : 0), a, HOLY[1 + (i % 2)]); } },
  fin_oknShard(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / f.ft)), a = fade(A, f, 0.25), [x, y] = fly(f, k, 2), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    FX.outl(g, [[x + Math.cos(an) * 4, y + Math.sin(an) * 4], [x - Math.sin(an) * 2, y + Math.cos(an) * 2], [x - Math.cos(an) * 3, y - Math.sin(an) * 3], [x + Math.sin(an) * 1.5, y - Math.cos(an) * 1.5]], GLASS, a);
    if (k >= 1) this.finOnce(f, 'h', () => this.finChips(x, y, GLASS, 4, 60, 20, true)); },
  fin_oknSunBrand(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const at = f.at, a = fade(A, f, 0.3);
    if (A < at) { const k = ease(cl(A / 0.3)); sun(g, f.x, f.y - 10, 7 * k, A * 2, 0.85); return; }
    const q = ease(cl((A - at) / 0.3)); this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 10, HOLY, 16, 130, 40, true); sfx('reaction', { vol: 0.6, rate: 1.3 }); });
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8, d = 6 + q * 22; FX.outl(g, [[f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.7], [f.x + Math.cos(an + 0.15) * (d - 6), f.y - 10 + Math.sin(an + 0.15) * (d - 6) * 0.7], [f.x + Math.cos(an - 0.15) * (d - 6), f.y - 10 + Math.sin(an - 0.15) * (d - 6) * 0.7]], GOLD, a); } },
  // ── 기공 거대 주먹 ──
  fin_oknVent(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.4);
    if (ground) { const k = ease(cl(A / 0.2)); crack(g, crackPts(f.x - 6, f.y, 0.2, 12 * k + 1, f.seed), 1, 2, a * 0.8, A > at ? STEAM[2] : null); return; }
    if (A < at) { if (Math.random() < 0.2) this.parts.push({ x: f.x + (Math.random() - 0.5) * 6, y: f.y, vx: 0, vy: -12, t: 0.4, max: 0.4, color: STEAM[1], g: -4, size: 1 }); return; }
    const q = cl((A - at) / 0.6); this.finOnce(f, 's', () => sfx('reaction', { vol: 0.3, rate: 1.8 }));
    for (let i = 0; i < 3; i++) puffBlob(g, f.x + (i - 1) * 3, f.y - 4 - q * (10 + i * 6), 3 + q * 4 + i, f.seed + i, (1 - q) * 0.8); },
  fin_oknGear(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.2), k = ease(cl(A / 0.15)); gear(g, f.x, f.y - 8, 7 * k, A * 14, a); if (Math.random() < 0.4) this.finChips(f.x, f.y - 8, ['#3a2408', '#ffb040', '#fff2b0'], 1, 70, 20, true); },
  fin_oknFistBack(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), [x, y] = fly(f, k * k, 0), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an);
    for (let i = 4; i >= 0; i--) puffBlob(g, x - c * i * 6, y - s * i * 6, 5 - i * 0.6, i, 0.35 * (1 - i / 5), ['#5a3010', '#ff9a3a', '#ffe0a0']);
    FX.outl(g, [[x + c * 8 - s * 6, y + s * 8 + c * 6], [x + c * 10 + s * 5, y + s * 10 - c * 5], [x - c * 4 + s * 7, y - s * 4 - c * 7], [x - c * 6 - s * 6, y - s * 6 + c * 6]], ['#5a2a08', '#ff9a3a', '#ffe0a0'], 0.9);
    for (let i = 0; i < 3; i++) { g.fillStyle = hexA('#5a2a08', 0.9); g.fillRect(R(x + c * 8 + s * (i * 4 - 4)), R(y + s * 8 - c * (i * 4 - 4)), 1, 1); } },
  fin_oknBoiler(g, f, A, u, w, ground) { const k = ease(cl(A / 0.4)), a = fade(A, f, 0.6);
    if (ground) { for (let i = 0; i < 9; i++) crack(g, crackPts(f.x, f.y, i * TAU / 9 + 0.3, 44, i + 9), k, 2.4, a, '#ff9a3a'); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 6, METAL, 14, 160, 70); sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); });
    for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + rnd(i) * 0.4, d = 6 + k * 38 * (0.6 + rnd(i * 3) * 0.4); puffBlob(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.5 - k * 8, 5 + k * 5, i, a * 0.75); }
    for (let i = 0; i < 6; i++) { const an = i * 1.05 + 0.3, d = k * 50; gear(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.5 - Math.sin(Math.PI * k) * 14, 2.5, A * 20 + i, a, METAL, 6); } },
  // ── 쇠 책갈피 벽 ──
  fin_oknPages(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3), n = 7;
    for (let i = 0; i < n; i++) { const q = i / (n - 1), x = lerp(f.x1, f.x2, q) + Math.cos(f.ang) * 3, y = lerp(f.y1, f.y2, q) + Math.sin(f.ang) * 3, k = ease(cl((A - i * 0.03) / 0.12)), h = (8 + (i % 3) * 3) * k, lean = (i % 2 ? 0.25 : -0.2);
      FX.outl(g, [[x - 2, y], [x - 2 + lean * h, y - h], [x + 1 + lean * h, y - h - 2], [x + 2, y]], METAL, a); } },
  fin_oknWallFall(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.3)), a = fade(A, f, 0.4), c = Math.cos(f.ang), s = Math.sin(f.ang), n = 9;
    for (let i = 0; i < n; i++) { const q = i / (n - 1), bx = lerp(f.x1, f.x2, q), by = lerp(f.y1, f.y2, q), h = 22, tx = bx + c * h * k, ty = by + s * h * k * 0.6 - h * (1 - k);
      stampLine(g, [[bx, by], [tx, ty]], () => 3, METAL, a); g.fillStyle = hexA(METAL[2], a); g.fillRect(R(tx), R(ty), 1, 1); }
    if (k >= 1) this.finOnce(f, 'l', () => { this.finChips(lerp(f.x1, f.x2, 0.5) + c * 20, lerp(f.y1, f.y2, 0.5) + s * 14, ROCK, 16, 120, 40); sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); }); },
  fin_oknSheet(g, f, A, u, w, ground) { if (ground) return; follow(f, w, 'id'); const k = ease(cl(A / f.ft)), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 10, rot = A * 18 + f.seed, cw = Math.cos(rot);
    FX.outl(g, [[x - 4 * cw, y - 3], [x + 4 * cw, y - 3], [x + 4 * cw, y + 3], [x - 4 * cw, y + 3]], METAL, 1); g.fillStyle = hexA(METAL[0], 0.8); for (let i = -1; i <= 1; i++) g.fillRect(R(x - 2 * cw), R(y + i * 2), Math.max(1, R(3 * Math.abs(cw))), 1);
    if (k >= 1) this.finOnce(f, 'h', () => this.finChips(x, y, METAL, 4, 70, 20, true)); },
  fin_oknVault(g, f, A, u, w, ground) { // 세 쇠 벽이 솟아 둘레를 막고 조여 와 부딪친다
    const at = f.at, c = Math.cos(f.ang), s = Math.sin(f.ang), nx = -s, ny = c, a = fade(A, f, 0.4), rise = ease(cl(A / 0.3)), close = ease(cl((A - 0.4) / (at - 0.4)));
    if (ground) { if (A > at) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, i * 1.05, 40, i + 5), ease(cl((A - at) / 0.2)), 2.2, a); return; }
    const d = lerp(52, 14, close);
    const walls = [[f.x + nx * d, f.y + ny * d * 0.7, f.ang], [f.x - nx * d, f.y - ny * d * 0.7, f.ang], [f.x + c * d, f.y + s * d * 0.7, f.ang + Math.PI / 2]];
    for (const [wx, wy, b] of walls) { const bc = Math.cos(b) * 26, bs = Math.sin(b) * 26 * 0.6, n = 8;
      for (let i = 0; i < n; i++) { const q = i / (n - 1) - 0.5, x = wx + bc * q * 2, y = wy + bs * q * 2, h = 22 * rise; stampLine(g, [[x, y], [x, y - h]], () => 3, METAL, a); g.fillStyle = hexA(GOLD[1], a); g.fillRect(R(x), R(y - h * 0.6), 1, 1); } }
    if (A >= at) this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 10, METAL, 20, 150, 60); sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); }); },
  // ── 파수의 등불 ──
  fin_oknMoth(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w, 'id'); if (e) { f.x2 = e.x; f.y2 = e.y - 8; } const k = cl(A / f.ft), x = lerp(f.x, f.x2, k) + Math.sin(A * 22 + f.seed) * 5, y = lerp(f.y, f.y2, k) + Math.cos(A * 17) * 3, a = k >= 1 ? fade(A, f, 0.3) : 1, fl = Math.abs(Math.sin(A * 40));
    for (const sd of [-1, 1]) FX.outl(g, [[x, y], [x + sd * (2 + fl * 3), y - 2 - fl * 2], [x + sd * (3 + fl * 2), y + 1]], HOLY, a); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x), R(y) - 1, 1, 2);
    if (Math.random() < 0.3) this.parts.push({ x, y, vx: 0, vy: 6, t: 0.4, max: 0.4, color: HOLY[1], g: 0, size: 1 }); },
  fin_oknLightDart(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), [x, y] = fly(f, k, 0), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an), a = k >= 1 ? fade(A, f, 0.25) : 1;
    if (k < 1) { stampLine(g, [[x - c * 10, y - s * 10], [x, y]], (q) => 0.6 + q, HOLY, a); FX.outl(g, [[x + c * 4, y + s * 4], [x - s * 2, y + c * 2], [x + s * 2, y - c * 2]], HOLY, a); }
    else { twinkle(g, f.x2, f.y2, 4, a); this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, HOLY, 6, 80, 20, true)); } },
  fin_oknLampBreak(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 16, GLASS, 12, 100, 40, true); this.finChips(f.x, f.y - 16, HOLY, 8, 80, 30, true); sfx('hitArmor', { vol: 0.5, rate: 1.6 }); }); },
  fin_oknHolyFire(g, f, A, u, w, ground) { const a = fade(A, f, 0.4) * ease(cl(A / 0.2));
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 14, f.seed, s, 0.45), HOLY[0], a * 0.4, 1.3); return; }
    for (let i = 0; i < 4; i++) { const x = f.x - 9 + i * 6, h = 7 + rnd(f.seed * 4 + i) * 6 + Math.sin(A * 8 + i) * 2; flame(g, x, f.y + 1, h, i + f.seed, a * 0.9, HOLY, A); } },
  fin_oknWarden(g, f, A, u, w, ground) { if (ground) return; const a = cl(A / 0.3) * fade(A, f, 0.4) * 0.9, cut = this._oknCut?.[f.oid], face = cut && cut.x < f.x ? -1 : 1, swing = cut && w.t - cut.t < 0.3;
    const im = raceImg(w, swing ? 'run' : 'idle', R(A * 8), GOLDF, face < 0); if (!im) return;
    g.save(); g.globalAlpha = a; g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + 2 - Math.sin(A * 3) * 1)); g.restore();
    if (Math.random() < 0.2) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y - Math.random() * 18, vx: 0, vy: -12, t: 0.5, max: 0.5, color: HOLY[1], g: -4, size: 1 }); },
  fin_oknWardCut(g, f, A, u, w, ground) { if (ground) return; (this._oknCut ||= {})[f.oid] = { x: f.x, t: w.t - A }; follow(f, w); const k = ease(cl(A / 0.12)), a = fade(A, f, 0.25), an = f.i % 2 ? -0.7 : 0.7, L = 14;
    cutLine(g, f.x - Math.cos(an) * L, f.y - 8 - Math.sin(an) * L, lerp(f.x - Math.cos(an) * L, f.x + Math.cos(an) * L, k), lerp(f.y - 8 - Math.sin(an) * L, f.y - 8 + Math.sin(an) * L, k), 2.6, HOLY, a, 4);
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.4, rate: 1.2 }); this.finChips(f.x, f.y - 8, GOLD, 5, 80, 20, true); }); },
  // ── 빛의 십자 각인 ──
  fin_oknRune(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.3); if (!ground) { if (A >= at) { const q = cl((A - at) / 0.3); for (let i = 0; i < 3; i++) twinkle(g, f.x - 4 + i * 4, f.y - 4 - q * 14 - i * 2, 2, (1 - q) * a); this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 4, HOLY, 8, 80, 40, true)); } return; }
    const k = ease(cl(A / 0.3)), c = 0.6 + 0.4 * Math.sin(A * 10); g.fillStyle = hexA(HOLY[1], a * c);
    const pts = [[-4, -2], [0, -4], [4, -2], [2, 2], [-2, 2], [-4, -2]]; for (let i = 0; i < (pts.length - 1) * k; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = 5; for (let j = 0; j < m; j++) g.fillRect(R(f.x + lerp(x1, x2, j / m)), R(f.y + lerp(y1, y2, j / m) * 0.7), 1, 1); }
    g.fillStyle = hexA(HOLY[2], a); g.fillRect(R(f.x), R(f.y), 1, 1); },
  fin_oknNail(g, f, A, u, w, ground) { follow(f, w); const at = f.at, a = fade(A, f, 0.3); if (ground) return;
    const k = cl(A / at), y = A < at ? lerp(f.y - 70, f.y - 6, k * k) : f.y - 6;
    stampLine(g, [[f.x, y - 16], [f.x, y]], (q) => (q > 0.75 ? 1 : 2), GOLD, a); stampLine(g, [[f.x - 4, y - 16], [f.x + 4, y - 16]], () => 1.5, GOLD, a);
    if (A >= at) this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 6, GOLD, 10, 90, 30, true); sfx('hitArmor', { vol: 0.5, rate: 1.1 }); }); },
  fin_oknCrossMark(g, f, A, u, w, ground) { const a = fade(A, f, 0.35); if (ground) { crossMark(g, f.x, f.y, f.r * ease(cl(A / 0.2)), f.ang + Math.PI / 4, a * 0.8); return; } if (A > 0.25) this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 4, HOLY, 8, 70, 40, true)); },
  fin_oknMonument(g, f, A, u, w, ground) { // 하늘에서 금빛 십자가 비석이 꽂혀 세 번 울린다
    const at = f.at, a = fade(A, f, 0.5), k = cl(A / at), H = 44;
    if (ground) { if (A >= at) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, i * 1.05 + 0.3, 36, i + 2), ease(cl((A - at) / 0.2)), 2.4, a, GOLD[1]); return; }
    const y = A < at ? lerp(f.y - 140, f.y, k * k) : f.y;
    FX.outl(g, [[f.x - 3, y], [f.x - 3, y - H * 0.62], [f.x - 13, y - H * 0.62], [f.x - 13, y - H * 0.74], [f.x - 3, y - H * 0.74], [f.x - 3, y - H], [f.x + 3, y - H], [f.x + 3, y - H * 0.74], [f.x + 13, y - H * 0.74], [f.x + 13, y - H * 0.62], [f.x + 3, y - H * 0.62], [f.x + 3, y]], ['#3a2a10', '#d8c080', '#fff4d0'], a);
    g.fillStyle = hexA(GOLD[1], a); for (let i = 4; i < H - 4; i += 3) g.fillRect(R(f.x), R(y - i), 1, 1);
    if (A >= at) { const ph = ((A - at) % 0.9) / 0.9; for (let i = 0; i < 6; i++) twinkle(g, f.x + Math.cos(i * 1.05) * (10 + ph * 26), y - 4 + Math.sin(i * 1.05) * (6 + ph * 14), 2, a * (1 - ph), HOLY[2]);
      this.finOnce(f, 'l', () => { this.finChips(f.x, f.y - 4, ROCK, 16, 140, 50); sfx('hitHeavy', { vol: 0.9, rate: 0.75 }); }); } },
  // ── 손목 꺾기 ──
  fin_oknThud(g, f, A, u, w, ground) { const a = fade(A, f, 0.4); if (!ground) { this.finOnce(f, 's', () => this.finChips(f.x, f.y - 2, ROCK, 8, 80, 30)); return; } const k = ease(cl(A / 0.2)); for (let i = 0; i < 5; i++) crack(g, crackPts(f.x, f.y, i * 1.25 + f.seed, 22, i + f.seed), k, 2, a); },
  fin_oknStomp(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.25), k = cl(A / 0.12), y = lerp(f.y - 22, f.y - 4, k * k);
    FX.outl(g, [[f.x - 4, y - 2], [f.x + 5, y - 2], [f.x + 6, y + 2], [f.x - 4, y + 2]], ['#1e140a', '#6a4a2c', '#b08a5a'], a * 0.9);
    if (k >= 1) this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 2, ROCK, 6, 70, 30); sfx('hitHeavy', { vol: 0.5, rate: 1.2 }); }); },
  fin_oknThrowArc(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (!e) return; const a = fade(A, f, 0.2); for (let i = 0; i < 3; i++) { g.fillStyle = hexA(WIND[1 + (i % 2)], a * 0.6); g.fillRect(R(e.x - e.kbx * 0.004 * i * 10), R(e.y - 6 + i), 3, 1); } },
  fin_oknLift(g, f, A, u, w, ground) { if (ground) return; follow(f, w);
    for (let i = 0; i < 4; i++) { g.fillStyle = hexA(ROCK[1], 0.6); g.fillRect(R(f.x - 4 + i * 3), R(f.y - 2 + Math.sin(A * 20 + i)), 1, 1); } },
  fin_oknSlamCrater(g, f, A, u, w, ground) { const k = ease(cl(A / 0.25)), a = fade(A, f, 0.6);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 26 * k, 7, s, 0.45), '#0a0604', a * 0.45, 1.3); for (let i = 0; i < 10; i++) crack(g, crackPts(f.x, f.y, i * TAU / 10, 48, i + 11), k, 2.6, a); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 4, ROCK, 26, 170, 80); sfx('hitHeavy', { vol: 1, rate: 0.65 }); });
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 18 + k * 18; rock(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5 - Math.sin(Math.PI * cl(A / 0.6)) * 12, 3 + (i % 3), i, a); } },
  // ── 밀며 걷는 방패 ──
  fin_oknSparks(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { const n = f.wide ? 6 : 4; for (let i = 0; i < n; i++) { const an = (f.wide ? f.ang + i * TAU / n : f.ang + Math.PI + (Math.random() - 0.5) * 1.4), v = 60 + Math.random() * 60;
    this.parts.push({ x: f.x, y: f.y - 2, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, t: 0.3, max: 0.3, color: i % 2 ? '#ffd070' : '#fff2b0', g: 200, size: 1 }); } }); },
  fin_oknBash(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.15)), a = fade(A, f, 0.3); shield(g, f.x + Math.cos(f.ang) * k * 8, f.y - 8, 10, a, 0.9);
    arcSlash(g, f.x + Math.cos(f.ang) * 14, f.y - 6, f.ang, 20 + k * 16, 5, 1.2, GOLD, a * 0.8); this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.6, rate: 0.9 })); },
  fin_oknShieldWall(g, f, A, u, w, ground) { if (ground) return; const c = Math.cos(f.ang), s = Math.sin(f.ang), d = f.len * ease(cl(A / 0.5)), a = cl(A / 0.08) * fade(A, f, 0.35) * 0.9;
    for (let i = -1; i <= 1; i++) { const x = f.x + c * d - s * i * 16, y = f.y + s * d + c * i * 16 * 0.6 - 8; shield(g, x, y, 13, a, 0.85, 0, GOLD, ['#40300a', '#c09030', '#ffe090']);
      if (Math.random() < 0.4) this.parts.push({ x: x - c * 8, y: y + 8, vx: -c * 20, vy: -10, t: 0.4, max: 0.4, color: '#b08a5a', g: 20, size: 1 }); } },
  // ── 머무는 칼바퀴 ──
  fin_oknKnife(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), [x, y] = fly(f, k, 3), im = sprite('weapon_knife'); if (!im) return; g.save(); g.translate(R(x), R(y)); g.rotate(A * 30); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore(); },
  fin_oknSaw(g, f, A, u, w, ground) { const p = w.hobj?.[f.oid] || f, a = cl(A / 0.15) * fade(A, f, 0.3), x = p.x, y = p.y;
    if (ground) { crack(g, crackPts(f.x, f.y + 2, Math.atan2(y - f.y, x - f.x), Math.hypot(x - f.x, y - f.y) + 1, 3, 4), 1, 1.6, a * 0.7); return; }
    gear(g, x, y - 6, 11, A * 26, a, METAL, 12); gear(g, x, y - 6, 5, -A * 26, a, ['#3a2408', '#a07848', '#e0c090'], 6);
    if (Math.random() < 0.6) this.parts.push({ x, y: y - 2, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 40, t: 0.3, max: 0.3, color: '#ffd070', g: 260, size: 1 }); },
  // ── 불꽃 거두기 ──
  fin_oknAsh(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const at = f.at, a = fade(A, f, 0.25);
    if (A < at) { for (let i = 0; i < 5; i++) { const ph = (A * 1.2 + i * 0.2) % 1; g.fillStyle = hexA(i % 2 ? '#5a5050' : '#ff7a26', a * (1 - ph)); g.fillRect(R(f.x - 6 + i * 3), R(f.y - 6 - ph * 12), 1, 1); } return; }
    this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, ['#2a2020', '#6a5a58', '#ff9a40'], 12, 90, 40); sfx('reaction', { vol: 0.4, rate: 1.4 }); }); },
  fin_oknFireChain(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const p = w.player, a = fade(A, f, 0.2), n = Math.max(2, R(Math.hypot(p.x - f.x, p.y - f.y) / 6));
    for (let i = 0; i <= n; i++) { const q = i / n, x = lerp(f.x, p.x, q), y = lerp(f.y - 6, p.y - 8, q) + Math.sin(q * 12 + A * 30) * 2; flame(g, x, y + 2, 4 + Math.sin(i) * 1.5, i, a * 0.85, FIRE, A); } },
  fin_oknFlameDart(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), [x, y] = fly(f, k, 0), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    for (let i = 0; i < 4; i++) flame(g, x - Math.cos(an) * i * 4, y - Math.sin(an) * i * 4 + 3, 6 - i, i, 0.9 - i * 0.18, FIRE, A); },
  fin_oknSickle(g, f, A, u, w, ground) { // 거둔 불꽃이 큰 낫이 되어 둘레를 한 번 벤다 (몸 뒤 반은 바닥 층)
    const k = ease(cl(A / 0.3)), a = fade(A, f, 0.3), sw = f.ang - 2.6 + k * 5.2;
    for (let i = 0; i < 14; i++) { const q = i / 13, an = f.ang - 2.6 + q * 5.2 * k, behind = Math.sin(an) < 0; if (behind !== !!ground) continue; const r = 56 + Math.sin(q * Math.PI) * 10, x = f.x + Math.cos(an) * r, y = f.y + Math.sin(an) * r * 0.6;
      flame(g, x, y, 8 + Math.sin(q * Math.PI) * 9, i, a * (0.4 + q * 0.6), q > 0.85 ? LAVA : FIRE, A); }
    if (!ground) { const x = f.x + Math.cos(sw) * 62, y = f.y + Math.sin(sw) * 37 - 6; arcSlash(g, x, y, sw + Math.PI / 2, 16, 5, 1.4, LAVA, a); this.finOnce(f, 's', () => sfx('swing', { vol: 0.8, rate: 0.6 })); } },
  // ── 세 글자 문장 ──
  fin_oknStroke(g, f, A, u, w, ground) { const a = fade(A, f, 0.4); if (ground) { crack(g, crackPts(f.x - 8, f.y, f.seed * 2.1, 16, f.seed + 4, 4), ease(cl(A / 0.2)), 2.2, a, FIRE[2]); return; }
    for (let i = 0; i < 3; i++) flame(g, f.x - 6 + i * 6, f.y + 1, 5 + Math.sin(A * 7 + i) * 2, i + f.seed, a * 0.85, FIRE, A); },
  fin_oknLetter(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / f.ft)), [x, y] = fly(f, k, 18), sh = [[[-3, -3], [3, -3], [0, 3]], [[-3, 0], [3, 0], [0, -4], [0, 4]], [[-3, -3], [3, 3], [-3, 3], [3, -3]]][f.seed % 3];
    for (let i = 0; i < sh.length - 1; i++) stampLine(g, [[x + sh[i][0], y + sh[i][1]], [x + sh[i + 1][0], y + sh[i + 1][1]]], () => 1.4, FIRE, 1);
    if (Math.random() < 0.5) this.parts.push({ x, y, vx: 0, vy: -10, t: 0.4, max: 0.4, color: FIRE[2], g: -6, size: 1 });
    if (k >= 1) this.finOnce(f, 'h', () => this.finChips(x, y, FIRE, 8, 80, 30, true)); },
  fin_oknBigRune(g, f, A, u, w, ground) { // 땅에 큰 문장이 새겨진다: 세 획 + 바깥 글자 띠 · 두 번 타오른다
    const a = fade(A, f, 0.5), k = ease(cl(A / 0.4));
    if (ground) { for (let i = 0; i < 3; i++) { const b1 = f.ang + i * 2.094, b2 = f.ang + (i + 1) * 2.094; stampLine(g, [[f.x + Math.cos(b1) * 52 * k, f.y + Math.sin(b1) * 32 * k], [f.x + Math.cos(b2) * 52 * k, f.y + Math.sin(b2) * 32 * k]], () => 1.6, ['#2a0804', '#c84a14', '#ffb050'], a); }
      for (let i = 0; i < 18 * k; i++) { const an = f.ang + i * TAU / 18, x = f.x + Math.cos(an) * 58, y = f.y + Math.sin(an) * 36; g.fillStyle = hexA(i % 3 ? FIRE[1] : FIRE[2], a); g.fillRect(R(x) - 1, R(y), 3, 1); g.fillRect(R(x), R(y) - (i % 2), 1, 2); } return; }
    for (const t0 of [0.7, 1.5]) { if (A < t0 || A > t0 + 0.5) continue; const q = cl((A - t0) / 0.5); for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + t0, x = f.x + Math.cos(an) * 40, y = f.y + Math.sin(an) * 24; flame(g, x, y, 14 * Math.sin(Math.PI * q), i, a, FIRE, A); } this.finOnce(f, 'f' + t0, () => sfx('reaction', { vol: 0.6, rate: 0.9 })); } },
  // ── 흰 날개 활공 ──
  fin_oknFeather(g, f, A, u, w, ground) { const at = f.at, k = cl(A / at), a = fade(A, f, 0.25); if (ground) return;
    if (A < at) { feather(g, f.x + Math.sin(A * 12 + f.seed) * 4, lerp(f.y, f.gy - 4, k * k), Math.sin(A * 10) * 0.8 + 1.2, 7, a); return; }
    feather(g, f.gx, f.gy - 3, -Math.PI / 2 + 0.3, 7, a); if (A > at + 0.1) this.finOnce(f, 'c', () => { this.finChips(f.gx, f.gy - 4, FEATH, 4, 60, 20, true); }); },
  fin_oknFeatherDart(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), [x, y] = fly(f, k, 0); feather(g, x, y, Math.atan2(f.y2 - f.y, f.x2 - f.x), 8, 1, HOLY); },
  fin_oknGust(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.35)), a = fade(A, f, 0.3); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 10 + k * 40; feather(g, f.x + Math.cos(an) * d, f.y - 4 + Math.sin(an) * d * 0.5, an, 6, a * 0.9); } },
  fin_oknWingSlam(g, f, A, u, w, ground) { // 큰 흰 날개가 펼쳤다 앞으로 접히며 내리친다
    const at = f.at, a = fade(A, f, 0.4), open = A < at ? ease(cl(A / at)) : 1 - ease(cl((A - at) / 0.15));
    if (ground) { if (A > at) for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y, i * TAU / 8, 40, i + 21), ease(cl((A - at) / 0.2)), 2, a, HOLY[1]); return; }
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const q = i / 6, an = -Math.PI / 2 + sd * (0.3 + open * 1.2 + q * 0.5 * open), L = 14 + q * 20, bx = f.x + sd * 4, by = f.y - 14;
      feather(g, bx + Math.cos(an) * L * 0.6, by + Math.sin(an) * L * 0.6, an, 12 - q * 3, a, FEATH); }
    if (A >= at) this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 6, FEATH, 20, 150, 60, true); sfx('hitHeavy', { vol: 0.8, rate: 1 }); }); },
  // ── 달아오르는 발톱 ──
  fin_oknSear(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const at = f.at, a = fade(A, f, 0.25), glow = A < at ? 0.5 + 0.5 * Math.sin(A * 30) : 1;
    for (let i = -1; i <= 1; i++) { const ox = -Math.sin(f.ang) * i * 3, oy = Math.cos(f.ang) * i * 3; cutLine(g, f.x + ox - 5, f.y - 12 + oy, f.x + ox + 5, f.y - 3 + oy, 1.4, A < at ? LAVA : FIRE, a * glow, 2); }
    if (A >= at) this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 8, FIRE, 8, 90, 30, true)); },
  fin_oknMolten(g, f, A, u, w, ground) { const k = cl(A / f.ft), a = fade(A, f, 0.4);
    if (ground) { if (k >= 1) ditherShape(g, (s) => blobPts(f.x2, f.y2 + 1, 6, f.seed + 2, s, 0.5), LAVA[1], a * 0.7, 1.3); return; }
    if (k < 1) { const [x, y] = fly(f, k, 14); ditherShape(g, (s) => blobPts(x, y, 2.2, f.seed, s, 1), LAVA[1], 1, 1.2); g.fillStyle = LAVA[2]; g.fillRect(R(x), R(y) - 1, 1, 1); }
    else this.finOnce(f, 'l', () => this.finChips(f.x2, f.y2, LAVA, 5, 60, 20, true)); },
  fin_oknBigClaw(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.1)), a = fade(A, f, 0.25), c = Math.cos(f.ang), s = Math.sin(f.ang);
    for (let i = -1; i <= 1; i++) { const ox = -s * i * 7, oy = c * i * 5, x1 = f.x + ox - c * 6, y1 = f.y + oy - 18, x2 = f.x + ox + c * 10, y2 = f.y + oy + 10; cutLine(g, x1, y1, lerp(x1, x2, k), lerp(y1, y2, k), 3, LAVA, a, 6); }
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.7, rate: 0.8 }); this.finChips(f.x + c * 10, f.y, FIRE, 10, 110, 30, true); }); },
  fin_oknFireGash(g, f, A, u, w, ground) { const a = fade(A, f, 0.5), k = ease(cl(A / 0.25)), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y);
    if (ground) { crack(g, crackPts(f.x, f.y, an, L, f.seed + 30, 4), k, 2.8, a, LAVA[2]); return; }
    for (let d = 8; d < L * k; d += 12) { const x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d; flame(g, x, y, 6 + Math.sin(A * 7 + d) * 2 + (1 - d / L) * 4, d, a * 0.85, FIRE, A); } },
  // ── 가르는 날개 낱말 ──
  fin_oknWord(g, f, A, u, w, ground) { if (ground) return; const at = f.at, a = fade(A, f, 0.25), bob = Math.sin(A * 6 + f.seed) * 1.5;
    if (A < at) { for (let i = 0; i < 3; i++) { const x = f.x - 5 + i * 5, y = f.y + bob; stampLine(g, [[x - 1, y + 2], [x + 1, y - 2]], () => 1, WIND, a * 0.9); g.fillStyle = hexA(WIND[2], a); g.fillRect(R(x + 1), R(y - 2), 1, 1); } return; }
    const q = ease(cl((A - at) / 0.12)); cutLine(g, f.x - 10, f.y - 4, lerp(f.x - 10, f.x + 10, q), lerp(f.y - 4, f.y + 4, q), 2.2, WIND, a, 3); this.finOnce(f, 's', () => sfx('swing', { vol: 0.35, rate: 1.6 })); },
  fin_oknWindCut(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.15)), a = fade(A, f, 0.25); cutLine(g, f.x, f.y, lerp(f.x, f.x2, k), lerp(f.y, f.y2, k), 3.5, WIND, a, 6); this.finOnce(f, 's', () => sfx('swing', { vol: 0.6, rate: 1.2 })); },
  fin_oknWindWall(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3) * cl(A / 0.1), c = Math.cos(f.ang), s = Math.sin(f.ang);
    for (let i = 0; i < 9; i++) { const q = i / 8 - 0.5, x = f.x + c * q * 110, y = f.y + s * q * 110 * 0.6, h = 10 + Math.sin(A * 14 + i) * 3; feather(g, x, y - h * 0.5, -Math.PI / 2 + Math.sin(A * 10 + i) * 0.3, h, a * 0.8, WIND); } },
  fin_oknRift(g, f, A, u, w, ground) { // 지나온 길이 찢어져 하늘 틈이 벌어졌다 닫히며 벤다
    if (ground) return; const at = f.at, a = fade(A, f, 0.3), open = A < at ? ease(cl(A / 0.3)) : 1 - ease(cl((A - at) / 0.1)), dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = 14;
    const edge = (sd) => { const o = []; for (let i = 0; i <= n; i++) { const q = i / n, wd = Math.sin(Math.PI * q) * 9 * open * (0.75 + rnd(i * 3 + sd) * 0.5); o.push([f.x + dx * q + nx * wd * sd, f.y + dy * q + ny * wd * sd]); } return o; };
    const top = edge(1), bot = edge(-1).reverse(); if (open > 0.05) { ditherShape(g, () => top.concat(bot), '#101830', a * 0.9, 1); for (let i = 0; i < 6; i++) { const q = rnd(i + 7), x = f.x + dx * q, y = f.y + dy * q; g.fillStyle = hexA('#ffffff', a * (0.5 + 0.5 * Math.sin(A * 9 + i))); g.fillRect(R(x), R(y), 1, 1); } }
    stampLine(g, top, () => 1, WIND, a); stampLine(g, edge(-1), () => 1, WIND, a);
    if (A >= at) this.finOnce(f, 's', () => { this.finChips((f.x + f.x2) / 2, (f.y + f.y2) / 2, WIND, 16, 140, 40, true); sfx('hitHeavy', { vol: 0.8, rate: 1.3 }); }); },
  // ── 움켜쥐고 떨구기 ──
  fin_oknEmberDrop(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / 0.3); if (k < 1) { flame(g, f.x, lerp(f.y, f.gy, k * k) + 2, 5, f.x, 0.9, FIRE, A); return; } this.finOnce(f, 'l', () => this.finChips(f.gx, f.gy, FIRE, 5, 60, 20, true)); },
  fin_oknTalon(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = fade(A, f, 0.2), sd = f.i ? 1 : -1;
    for (let j = 0; j < 3; j++) { const x1 = f.x + sd * 8, y1 = f.y - 16 + j * 3; cutLine(g, x1, y1, lerp(x1, f.x - sd * 8, k), lerp(y1, f.y - 4 + j * 3, k), 1.6, FIRE, a, 3); } },
  fin_oknLavaPool(g, f, A, u, w, ground) { const a = fade(A, f, 0.5) * ease(cl(A / 0.25));
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r, f.seed, s), LAVA[0], a * 0.8, 1.4); ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.7, f.seed + 4, s), LAVA[1], a * 0.75, 1.4);
      for (let i = 0; i < 6; i++) { const ph = (A * 1.3 + rnd(i + f.seed)) % 1; if (ph > 0.5) continue; const an = rnd(i * 3 + f.seed) * TAU, d = rnd(i * 5) * f.r * 0.6; g.fillStyle = hexA(LAVA[2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55), 1 + (ph < 0.25 ? 1 : 0), 1); } return; }
    if (Math.random() < 0.15) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y, vx: 0, vy: -14, t: 0.5, max: 0.5, color: FIRE[2], g: -4, size: 1 }); },
  fin_oknPhoenix(g, f, A, u, w, ground) { // 불새가 날개를 펴고 내리꽂혀 불 날개로 터진다
    const a = fade(A, f, 0.5), k = ease(cl(A / 0.35));
    if (ground) { for (let i = 0; i < 10; i++) crack(g, crackPts(f.x, f.y, i * TAU / 10 + 0.1, 50, i + 40), k, 2.6, a, LAVA[2]); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 8, FIRE, 24, 170, 70, true); sfx('hitHeavy', { vol: 1, rate: 0.8 }); });
    for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) { const q = i / 7, x = f.x + sd * (6 + q * 50 * k), y = f.y - 10 - Math.sin(q * Math.PI * 0.9) * 22 * k + q * q * 14; flame(g, x, y + 6, 10 + (1 - q) * 8, i + (sd > 0 ? 9 : 0), a * (1 - q * 0.4), q > 0.6 ? FIRE : LAVA, A); }
    for (let i = 0; i < 4; i++) flame(g, f.x - 4 + i * 3, f.y + 2, 18 - Math.abs(i - 1.5) * 4, i + 20, a, LAVA, A); },
  // ── 꿰뚫고 터지는 창 ──
  fin_oknBrand(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3); for (let i = 0; i < 3; i++) flame(g, f.x - 3 + i * 3, f.y - 4, 4 + Math.sin(A * 9 + i) * 1.5, i, a * 0.8, FIRE, A); },
  fin_oknSpurt(g, f, A, u, w, ground) { const k = cl(A / f.ft), a = fade(A, f, 0.4);
    if (ground) { if (k >= 1) ditherShape(g, (s) => blobPts(f.x2, f.y2 + 1, 5, f.x, s, 0.5), LAVA[1], a * 0.7, 1.3); return; }
    if (k < 1) { const [x, y] = fly(f, k, 16); ditherShape(g, (s) => blobPts(x, y, 2, f.y, s, 1), LAVA[1], 1, 1.2); g.fillStyle = LAVA[2]; g.fillRect(R(x), R(y), 1, 1); } },
  fin_oknLance(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an), a = fade(A, f, 0.3), [x, y] = fly(f, k, 0), dip = k >= 1 ? 4 : 0;
    stampLine(g, [[x - c * 22, y - s * 22 - dip], [x - c * 2, y - s * 2 + dip * 0.3]], () => 1.4, ['#1c120a', '#6a4626', '#9a7046'], a);
    FX.outl(g, [[x + c * 5, y + s * 5 + dip * 0.5], [x - c * 2 - s * 2.4, y - s * 2 + c * 2.4], [x - c * 2 + s * 2.4, y - s * 2 - c * 2.4]], LAVA, a);
    if (k < 1) for (let i = 1; i < 5; i++) flame(g, x - c * (22 + i * 5), y - s * (22 + i * 5) + 2, 5 - i, i, 0.8 - i * 0.15, FIRE, A);
    else this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2, FIRE, 10, 90, 30, true); sfx('hitArmor', { vol: 0.5, rate: 0.9 }); }); },
  fin_oknVolcano(g, f, A, u, w, ground) { const k = ease(cl(A / 0.3)), a = fade(A, f, 0.4);
    if (ground) { for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, i * 1.05 + f.i, 34, i + f.i * 7), k, 2.4, a, LAVA[2]); ditherShape(g, (s) => blobPts(f.x, f.y + 1, 14 * k, f.i + 3, s, 0.5), LAVA[1], a * 0.6, 1.3); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 6, LAVA, 16, 150, 90, true); this.finChips(f.x, f.y - 4, ROCK, 8, 110, 60); sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); });
    for (let i = 0; i < 5; i++) flame(g, f.x - 10 + i * 5, f.y + 2, (16 + (i % 2) * 8) * Math.sin(Math.PI * cl(A / 0.8)), i + f.i * 5, a, i % 2 ? FIRE : LAVA, A); },
};

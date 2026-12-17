// 암살자 독창 스킬 핵 단계 그림 (sim/hand/oassassin.js 의 사건 { t: 'fin', s: 'oas…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 씨앗 · 버섯 · 점액 · 가시 덩굴 · 전갈 꼬리 · 말벌 · 거미줄 · 금화 · 유리 · 눈 · 꽃잎 · 거울 · 종이 · 먹 · 물 · 쇠 덫 (빛기둥 · 맨 고리 · 회오리 없음)
// 땅에 닿는 것은 바닥 층(ground) · 몸 위 · 공중은 공중 층
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const VENOM = ['#122008', '#5aa020', '#c8f070'], SLIME = ['#0a2418', '#38a070', '#b0f0c8'], SEEDC = ['#1e140a', '#7a5a26', '#c8a050'];
const VINE = ['#0e2010', '#2e6a2a', '#6ab048'], BARK = ['#1e140a', '#5a3c20', '#8a6438'], THORN = ['#2a2410', '#a89860', '#f0e8c0'];
const SAND = ['#2a1c0a', '#b08a4a', '#f0d890'], CHITIN = ['#1a0a06', '#8a3c18', '#e09050'], WASP = ['#1a1206', '#e0a818', '#fff0a0'];
const SILK = ['#4a4a56', '#d8d8e2', '#ffffff'], GOLD = ['#3a2406', '#d8a020', '#fff0a0'], BLOOD = ['#2a0606', '#a01818', '#f06050'];
const GLASS = ['#183040', '#86cce8', '#f0ffff'], PETAL = ['#401028', '#e070a8', '#ffd8ea'], POLLEN = ['#4a3a08', '#e8c838', '#fff8b0'];
const SHADOW = ['#07050b', '#2e2238', '#8a6aa8'], INK = ['#040308', '#1c1424', '#5a4470'], PAPER = ['#4a4030', '#e4d8bc', '#ffffff'];
const HOLY = ['#4a3a10', '#f0d060', '#ffffe0'], WATER = ['#0a2040', '#3a80c0', '#bfe8ff'], STEEL = ['#16161e', '#8a90a0', '#eef2ff'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'];
const MIRRORF = 'brightness(1.25) sepia(0.4) hue-rotate(160deg) saturate(1.6)';
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (f, A, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const crackPts = (x, y, an, len, sd, step = 4) => { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(sd * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.6; o.push([X, Y]); } return o; };
function crack(g, pts, a, C = '#0a0604', glow) { for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1)), wd = i < pts.length * 0.4 ? 2 : 1; for (let j = 0; j < m; j++) { g.fillStyle = hexA(C, a); g.fillRect(R(x1 + (x2 - x1) * j / m), R(y1 + (y2 - y1) * j / m), wd, 1); if (glow && i < 2) { g.fillStyle = hexA(glow, a); g.fillRect(R(x1 + (x2 - x1) * j / m), R(y1 + (y2 - y1) * j / m) - 1, 1, 1); } } } }
function drop(g, x, y, s, P, a) { ditherShape(g, (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * k]); } o.push([x, y - s * 2 * k]); return o; }, P[1], a, 1.2); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - s * 0.4), R(y - s * 0.2), 1, 1); }
// 잎 하나 (밑동 x, y · 방향 ang · 길이 L)
function leaf(g, x, y, ang, L, P, a) { const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c; FX.outl(g, [[x, y], [x + c * L * 0.5 + nx * L * 0.32, y + s * L * 0.5 + ny * L * 0.32], [x + c * L, y + s * L], [x + c * L * 0.5 - nx * L * 0.22, y + s * L * 0.5 - ny * L * 0.22]], P, a); }
// 꽃잎 하나 (끝이 둥근 물방울꼴)
function petal(g, x, y, ang, L, P, a) { const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, o = []; for (let i = 0; i <= 8; i++) { const q = i / 8, wd = Math.sin(Math.PI * q) ** 0.7 * L * 0.38 * (q > 0.6 ? 1.1 : 1); o.push([x + c * L * q + nx * wd, y + s * L * q + ny * wd]); } for (let i = 8; i >= 0; i--) { const q = i / 8, wd = Math.sin(Math.PI * q) ** 0.7 * L * 0.38; o.push([x + c * L * q - nx * wd, y + s * L * q - ny * wd]); } FX.outl(g, o, P, a); }
// 버섯 하나 (밑동 x, y · 갓 반지름 r · k 자람)
function mushroom(g, x, y, r, k, P, a, sd = 0) {
  if (k <= 0) return; const h = r * 1.3 * k, cw = r * k;
  stampLine(g, [[x, y], [x + (rnd(sd) - 0.5) * 2, y - h]], (q) => Math.max(1, r * 0.45 * k * (1 - q * 0.3)), ['#2a2418', '#d8d0b0', '#fff8e0'], a);
  const cap = []; for (let i = 0; i <= 12; i++) { const an = Math.PI + i / 12 * Math.PI; cap.push([x + Math.cos(an) * cw, y - h + Math.sin(an) * cw * 0.7]); } cap.push([x + cw * 0.8, y - h + 1.5], [x - cw * 0.8, y - h + 1.5]); FX.outl(g, cap, P, a);
  for (let i = 0; i < 4; i++) { const an = Math.PI * (1.15 + i * 0.22), d = cw * (0.45 + rnd(sd + i) * 0.3); g.fillStyle = hexA('#f8f0d8', a); g.fillRect(R(x + Math.cos(an) * d), R(y - h + Math.sin(an) * d * 0.6), 1 + (i % 2), 1); }
}
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
function meDraw(g, w, x, y, a, face, kind, i) { const im = raceImg(w, kind, i, MIRRORF, face < 0); if (!im) return 0; g.save(); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore(); return im.height; }
// 동전 하나 (옆에서 보면 돌아가며 얇아진다)
function coin(g, x, y, r, spin, a) { const wd = Math.max(0.6, Math.abs(Math.cos(spin)) * r); ditherShape(g, (s) => { const o = []; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; o.push([x + Math.cos(an) * (wd + 0.8) * s, y + Math.sin(an) * (r + 0.8) * s]); } return o; }, GOLD[0], a, 1.05); g.fillStyle = hexA(GOLD[1], a); g.fillRect(R(x - wd + 0.5), R(y - r + 1), Math.max(1, R(wd * 2 - 1)), R(r * 2 - 2)); g.fillStyle = hexA(GOLD[2], a); g.fillRect(R(x - wd * 0.4), R(y - r * 0.5), 1, Math.max(1, R(r * 0.8))); }
// 말벌 한 마리
function wasp(g, x, y, t, a, big) { const s = big ? 1.6 : 1, X = R(x), Y = R(y), fl = (t * 40) % 2 < 1; g.fillStyle = hexA(WASP[0], a); g.fillRect(X - R(2 * s), Y - 1, R(4 * s) + 1, R(2 * s) + 1); g.fillStyle = hexA(WASP[1], a); g.fillRect(X - R(1.5 * s), Y, R(3 * s), R(s)); g.fillStyle = hexA(WASP[0], a); g.fillRect(X, Y, 1, R(s)); g.fillStyle = hexA('#e8f4ff', a * 0.7); g.fillRect(X - 1, Y - (fl ? 2 : 1) - R(s - 1), 2, 1); if (big) { g.fillStyle = hexA('#d84838', a); g.fillRect(X + R(2 * s), Y, 1, 1); } }

export const OAssassinFxMethods = {
  // ── 탄 ──
  hp_oasSeed(pr) { // 썩은 씨앗: 갈색 씨앗 꼬투리 · 꼬리에 잎 하나 · 포자가 샌다
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), k = pr.hst >= 5 ? 1.35 : 1;
    leaf(g, pr.x - c * 3 * k, pr.y - s * 3 * k, an + Math.PI + Math.sin(this.world.t * 18) * 0.3, 6 * k, VINE, 1);
    FX.outl(g, [[pr.x + c * 4 * k, pr.y + s * 4 * k], [pr.x - s * 2.4 * k, pr.y + c * 2.4 * k], [pr.x - c * 3 * k, pr.y - s * 3 * k], [pr.x + s * 2.4 * k, pr.y - c * 2.4 * k]], SEEDC, 1);
    g.fillStyle = VENOM[2]; g.fillRect(R(pr.x + c * 2), R(pr.y + s * 2), 1, 1);
    if (Math.random() < 0.35) this.parts.push({ x: pr.x - c * 4, y: pr.y - s * 4, vx: (Math.random() - 0.5) * 12, vy: -8, t: 0.6, max: 0.6, color: VENOM[1 + (Math.random() < 0.5 ? 1 : 0)], g: -3, size: 1 });
  },
  hp_oasCoinShot(pr) { const g = this.g; coin(g, pr.x, pr.y, 2.4, this.world.t * 20 + pr.rot * 3, 1); if (Math.random() < 0.3) this.parts.push({ x: pr.x, y: pr.y, vx: 0, vy: -10, t: 0.3, max: 0.3, color: GOLD[2], g: 0, size: 1 }); },
  hp_oasShard(pr) { const an = Math.atan2(pr.vy, pr.vx); FX.shard(this.g, pr.x - Math.cos(an) * 5, pr.y - Math.sin(an) * 5, an, 7, 1.6, GLASS, 1); },
  hp_oasLightOrb(pr) { // 삼킨 빛 방울: 떨리는 빛 알갱이 · 디더로 녹는 꼬리
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    for (let i = 1; i < 6; i++) { g.fillStyle = hexA(HOLY[1], 0.7 * (1 - i / 6)); if ((i + R(this.world.t * 30)) % 2) g.fillRect(R(pr.x - c * i * 2), R(pr.y - s * i * 2), 1, 1); }
    FX.glint(g, pr.x, pr.y, 3, HOLY[2], 0.9);
  },
  hp_oasGrow(pr) { // 멀수록 굵은 화살: 날수록 살이 굵어지고 가시 · 잎이 돋는다
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), d = Math.hypot(pr.x - pr.ox, pr.y - pr.oy), k = Math.min(1, d / 240), L = 12 + k * 10, W = 1 + k * 1.8;
    const pts = [[pr.x - c * L, pr.y - s * L], [pr.x - c * 2, pr.y - s * 2]]; stampLine(g, pts, () => W, BARK, 1);
    FX.outl(g, [[pr.x + c * (2 + k * 2), pr.y + s * (2 + k * 2)], [pr.x - c * 3 - s * (2 + k * 2), pr.y - s * 3 + c * (2 + k * 2)], [pr.x - c * 3 + s * (2 + k * 2), pr.y - s * 3 - c * (2 + k * 2)]], VENOM, 1);
    const nl = R(k * 4); for (let i = 0; i < nl; i++) { const q = 5 + i * 4, sd = i % 2 ? 1 : -1; leaf(g, pr.x - c * q - s * sd * W * 0.6, pr.y - s * q + c * sd * W * 0.6, an + Math.PI * 0.75 * sd + Math.PI * (sd > 0 ? 0 : 0), 3 + k * 2, VINE, 1); }
    if (k > 0.5 && Math.random() < 0.3) this.parts.push({ x: pr.x - c * L, y: pr.y - s * L, vx: 0, vy: 14, t: 0.4, max: 0.4, color: VINE[2], g: 60, size: 1 });
  },

  // ── 썩은 씨앗 ──
  fin_oasSprout(g, f, A, u, w, ground) { // 박힌 씨앗에서 싹이 트고 뿌리가 땅을 문다
    follow(f, w); const a = fade(f, A, 0.4), k = ease(cl(A / 0.4));
    if (ground) { for (let i = 0; i < 5; i++) { const an = rnd(f.seed + i) * TAU; stampLine(g, crackPts(f.x, f.y + 1, an, 11 * k, f.seed + i, 3), (q) => Math.max(0.6, 1.6 * (1 - q)), BARK, a * 0.9); } return; }
    for (let i = 0; i < 3; i++) { const ox = (i - 1) * 4, h = (7 + (i % 2) * 4) * k, pts = []; for (let j = 0; j <= 5; j++) { const q = j / 5; pts.push([f.x + ox + Math.sin(q * 3 + i + A * 3) * 1.5 * q, f.y - 2 - h * q]); }
      stampLine(g, pts, (q) => Math.max(0.6, 1.3 * (1 - q * 0.6)), VINE, a); leaf(g, pts[5][0], pts[5][1], -Math.PI / 2 + (i - 1) * 0.9, 4 * k, VINE, a); }
    this.finOnce(f, 's', () => sfx('step', { vol: 0.3, rate: 1.6 }));
  },
  fin_oasSpore(g, f, A, u, w, ground) { // 포자 덩이가 둥실 날아가 다른 적에 붙어 부푼다
    if (ground) return; const e = follow(f, w), k = cl(A / f.ft), x = lerp(f.x0 ??= f.x, e ? e.x : f.x2, ease(k)), y = lerp(f.y0 ??= f.y, (e ? e.y : f.y2) - 8, ease(k)) - Math.sin(Math.PI * k) * 18, a = fade(f, A);
    const X = k < 1 ? x : (e ? e.x : f.x2), Y = k < 1 ? y : (e ? e.y : f.y2) - 8, sw = k < 1 ? 1 : 1 + cl((A - f.ft) / 1.5) * 0.8;
    for (let i = 0; i < 6; i++) { const an = A * 3 + i * TAU / 6, d = 2.5 * sw; g.fillStyle = hexA(VENOM[i % 2 + 1], a); g.fillRect(R(X + Math.cos(an) * d), R(Y + Math.sin(an) * d * 0.8), 2, 1); }
    g.fillStyle = hexA(VENOM[0], a); g.fillRect(R(X) - 1, R(Y) - 1, 2, 2);
  },
  fin_oasShroom(g, f, A, u, w, ground) { // 땅에서 독버섯이 쑥 솟는다 (부풀었다 꺼지기를 되풀이)
    const a = fade(f, A, 0.4), k = ease(cl(A / 0.35)) * (1 - cl((A - f.max + 0.4) / 0.4));
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 7 * k, f.i * 5, s, 0.45), VENOM[0], a * 0.6, 1.3); return; }
    mushroom(g, f.x, f.y + 1, 4.5 + f.i, k * (1 + Math.sin(A * 6.3) * 0.06), [VENOM[0], '#7a3aa0', '#d8a0f0'], a, f.i);
    this.finOnce(f, 's', () => sfx('step', { vol: 0.35, rate: 1.3 }));
  },
  fin_oasPuff(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.5)), a = 1 - cl(A / 0.7); for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.45, d = 3 + k * 16; ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.7, 2 + k * 3, i, s, 0.8), VENOM[1 + (i % 2)], a * 0.6, 1.4); } },
  fin_oasBigShroom(g, f, A, u, w, ground) { // 썩은 큰 버섯: 땅을 가르며 솟고 갓이 터져 포자가 쏟아진다
    const at = f.at, k = ease(cl(A / at)), bk = cl((A - at) / 0.5), a = fade(f, A, 0.5);
    if (ground) { for (let i = 0; i < 7; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 7 + 0.3, 14 + k * 22, i + 3), a); if (A > at) ditherShape(g, (s) => blobPts(f.x, f.y + 2, 44 * ease(bk), 9, s), VENOM[0], a * 0.5, 1.4); return; }
    if (A < at + 0.15) mushroom(g, f.x, f.y + 2, 14, k, [VENOM[0], '#6a2a90', '#d090f0'], a, 3);
    if (A >= at) { this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y - 22, ['#6a2a90', '#d090f0', VENOM[2]], 24, 160, 80); });
      for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + rnd(i) * 0.3, d = 6 + ease(bk) * 46 * (0.6 + rnd(i * 2) * 0.4); ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y - 18 + Math.sin(an) * d * 0.55 + bk * 10, 3 + bk * 4, i, s, 0.8), VENOM[1 + (i % 2)], (1 - bk) * 0.7, 1.4); } }
  },

  // ── 점액 ──
  fin_oasGlue(g, f, A, u, w, ground) { // 발에 점액이 엉겨 실처럼 늘어진다
    if (!ground) { follow(f, w); const a = fade(f, A); for (let i = 0; i < 4; i++) { const x = f.x - 5 + i * 3.3, h = 3 + Math.sin(A * 5 + i) * 1.5; stampLine(g, [[x, f.y + 1], [x + 0.5, f.y - h]], (q) => (q < 0.8 ? 1 : 1.6), SLIME, a * 0.9); } return; }
    follow(f, w); ditherShape(g, (s) => blobPts(f.x, f.y + 1, 9, 2, s, 0.45), SLIME[1], fade(f, A) * 0.8, 1.3);
  },
  fin_oasGlob(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 26; drop(g, x, y + 2, 2.4, SLIME, 1); if (k >= 1) this.finOnce(f, 'l', () => { sfx('hitArmor', { vol: 0.25, rate: 0.6 }); this.finChips(f.x2, f.y2, SLIME, 6, 60, 20); }); },
  fin_oasSlick(g, f, A, u, w, ground) { // 점액 바닥: 번들거리는 웅덩이 · 거품
    if (!ground) return; const k = ease(cl(A / 0.3)), a = fade(f, A, 0.5);
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s), SLIME[0], a * 0.7, 1.4); ditherShape(g, (s) => blobPts(f.x - 1, f.y - 1, f.r * 0.75 * k, f.seed + 4, s), SLIME[1], a * 0.55, 1.4);
    for (let i = 0; i < Math.max(3, R(f.r / 5)); i++) { const an = rnd(f.seed + i) * TAU, d = rnd(i * 3 + f.seed) * f.r * 0.7 * k, ph = (A * 1.2 + rnd(i)) % 1; if (ph > 0.5) continue; g.fillStyle = hexA(SLIME[2], a * 0.8); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55), ph < 0.3 ? 1 : 2, 1); }
    g.fillStyle = hexA('#ffffff', a * 0.5); g.fillRect(R(f.x - f.r * 0.3 * k), R(f.y - f.r * 0.15 * k), R(f.r * 0.25 * k) + 1, 1);
  },
  fin_oasSlimeDrop(g, f, A, u, w, ground) { // 둘레 적에게서 점액 방울이 솟아 위에서 한 덩이로 모였다 떨어진다
    const at = f.at, top = f.y - 70, a = fade(f, A, 0.4);
    if (ground) { const fall = cl((A - at + 0.25) / 0.25); if (A < at) ditherShape(g, (s) => blobPts(f.x, f.y, 10 + 30 * cl(A / at), 3, s, 0.5), '#000000', 0.25 + fall * 0.3, 1.3); else ditherShape(g, (s) => blobPts(f.x, f.y, 54 * ease(cl((A - at) / 0.25)), 5, s), SLIME[0], a * 0.75, 1.4); return; }
    const gk = cl(A / (at - 0.35)), m = 6 + 10 * gk;
    if (A < at - 0.25) for (const [i, [px, py]] of (f.pts || []).entries()) { const q = cl((A - i * 0.06) / (at - 0.4)); if (q <= 0) continue; drop(g, lerp(px, f.x, q * q), lerp(py - 8, top, q), 1.8, SLIME, 1); }
    let y = top; if (A > at - 0.25) y = lerp(top, f.y - 6, ((A - at + 0.25) / 0.25) ** 2);
    if (A < at) { ditherShape(g, (s) => blobPts(f.x, y, m, 6, s, 0.85), SLIME[0], 1, 1.1); ditherShape(g, (s) => blobPts(f.x - 1, y - 1, m * 0.8, 7, s, 0.8), SLIME[1], 1, 1.1); g.fillStyle = SLIME[2]; g.fillRect(R(f.x - m * 0.4), R(y - m * 0.5), 3, 2); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 6, SLIME, 26, 170, 70); });
    const bk = ease(cl((A - at) / 0.4)); for (let i = 0; i < 10; i++) { const an = i * TAU / 10, d = 8 + bk * 40; drop(g, f.x + Math.cos(an) * d, f.y - 4 + Math.sin(an) * d * 0.5 - Math.sin(Math.PI * bk) * 10, 2, SLIME, (1 - bk)); }
  },

  // ── 가시 ──
  fin_oasThornStuck(g, f, A, u, w, ground) { // 몸에 박힌 가시에서 덩굴이 꿈틀 돋는다
    if (ground) return; follow(f, w); const a = fade(f, A), c = Math.cos(f.a), s = Math.sin(f.a), x = f.x + c * 3, y = f.y - 8 + s * 2;
    stampLine(g, [[x - c * 6, y - s * 6], [x, y]], (q) => 1.4 - q * 0.6, THORN, a);
    if (A > 0.4) { const k = ease(cl((A - 0.4) / 0.5)), pts = []; for (let i = 0; i <= 5; i++) { const q = i / 5; pts.push([x - c * 6 * q + Math.sin(q * 5) * 2, y - s * 6 * q - 5 * q * k]); } stampLine(g, pts, (q) => Math.max(0.6, 1.2 * k * (1 - q)), VINE, a); }
  },
  fin_oasThornPop(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.15)), a = 1 - cl((A - 0.2) / 0.3), n = 3 + Math.min(5, f.n); this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.3, rate: 1.4 + f.n * 0.1 }));
    for (let i = 0; i < n; i++) { const an = i * TAU / n + f.n, L = (4 + f.n * 1.5) * k; FX.shard(g, f.x + Math.cos(an) * 3, f.y - 8 + Math.sin(an) * 2, an, L, 1 + f.n * 0.15, THORN, a); } },
  fin_oasVineLink(g, f, A, u, w, ground) { // 맞은 적들 사이로 가시 덩굴이 뻗어 이어지고 조인다
    if (ground) return; const es = f.ids.map((id) => enemyAt(w, id)).filter(Boolean); if (!es.length) return; const k = ease(cl(A / f.at)), a = fade(f, A, 0.4), tight = cl((A - f.at) / 0.15);
    const pts = es.map((e) => [e.x, e.y - 6]); if (pts.length === 1) pts.push([pts[0][0] + 14, pts[0][1] + 4]);
    for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], q = cl(k * (pts.length - 1) - i); if (q <= 0) continue; const L = []; for (let j = 0; j <= 10; j++) { const t = j / 10 * q; L.push([lerp(x1, x2, t), lerp(y1, y2, t) + Math.sin(t * Math.PI) * 6 * (1 - tight) + Math.sin(t * 14 + A * 4) * 1.2]); }
      stampLine(g, L, () => 1.4, VINE, a); for (let j = 2; j < L.length; j += 3) { g.fillStyle = hexA(THORN[2], a); g.fillRect(R(L[j][0]), R(L[j][1]) - 2, 1, 1); } }
    for (const [x, y] of pts) { for (let j = 0; j < 3; j++) { const an = A * 2 + j * 2.1; g.fillStyle = hexA(VINE[1], a); g.fillRect(R(x + Math.cos(an) * 5), R(y + Math.sin(an) * 3), 2, 1); } }
    if (A >= f.at) this.finOnce(f, 's', () => sfx('swing', { vol: 0.4, rate: 0.8 }));
  },
  fin_oasBramble(g, f, A, u, w, ground) { // 가시 덤불이 땅을 뚫고 솟구친다
    const at = f.at, k = ease(cl((A - at + 0.1) / 0.2)), a = fade(f, A, 0.5);
    if (ground) { for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 6 + 0.5, 10 + k * 26, i * 2), a); ditherShape(g, (s) => blobPts(f.x, f.y + 2, 30 * k, 4, s, 0.5), BARK[0], a * 0.5, 1.4); return; }
    this.finOnce(f, 's', () => { if (A >= at) { sfx('crack', { vol: 0.7, rate: 0.9 }); this.finChips(f.x, f.y, EARTH, 14, 120, 60); } }); if (A < at - 0.1) return;
    for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.32, d = rnd(i) * 22, bx = f.x + Math.cos(an + Math.PI / 2) * d * (i % 2 ? 1 : -1) * 0.8, by = f.y + 2 - rnd(i + 7) * 6, h = (16 + rnd(i * 3) * 18) * k, pts = [];
      for (let j = 0; j <= 6; j++) { const q = j / 6; pts.push([bx + Math.cos(an) * h * q * 0.5 + Math.sin(q * 4 + i) * 2, by - h * q]); } stampLine(g, pts, (q) => Math.max(0.7, 2.6 * (1 - q)), VINE, a);
      for (let j = 2; j < 6; j += 2) { const [x, y] = pts[j], sd = j % 4 ? 1 : -1; FX.outl(g, [[x, y], [x + sd * 4, y - 1], [x, y + 1.5]], THORN, a, false); } }
  },

  // ── 전갈 ──
  fin_oasTail(g, f, A, u, w, ground) { // 등 뒤에서 휘어진 전갈 꼬리가 넘어와 찌른다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.16)), a = fade(f, A, 0.2), bx = f.x - f.face * 18, by = f.y, tipX = lerp(bx + f.face * 4, f.x, k), tipY = lerp(by - 30, f.y - 8, k), pts = [];
    for (let i = 0; i <= 8; i++) { const q = i / 8, cx = lerp(bx, tipX, q) - f.face * Math.sin(Math.PI * q) * 6, cy = lerp(by, tipY, q) - Math.sin(Math.PI * q) * 14 * (1 - k * 0.4); pts.push([cx, cy]); }
    for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i]; ditherShape(g, (s) => blobPts(x, y, 2.6 - i * 0.15, i, s, 0.8), CHITIN[1], a, 1.15); g.fillStyle = hexA(CHITIN[0], a); g.fillRect(R(x), R(y) + 1, 2, 1); }
    const [x, y] = pts[8], [px, py] = pts[7], an = Math.atan2(y - py, x - px); FX.shard(g, px, py, an, 6, 1.6, CHITIN, a);
    if (k >= 1) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.5, rate: 1.3 }); this.finChips(f.x, f.y - 8, VENOM, 6, 60, 30); });
  },
  fin_oasSandKick(g, f, A, u, w, ground) { // 발로 모래를 걷어차 얼굴에 뿌린다
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.3) / 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x - Math.cos(f.ang) * 4, f.y + 2, 6, 3, s, 0.4), SAND[1], a * 0.6, 1.3); return; }
    this.finOnce(f, 's', () => sfx('step', { vol: 0.5, rate: 0.8 }));
    for (let i = 0; i < 26; i++) { const an = f.ang + (rnd(i) - 0.5) * 1.2, d = 6 + k * (40 + rnd(i * 3) * 40), x = f.x + Math.cos(an) * d, y = f.y - 2 + Math.sin(an) * d * 0.6 - Math.sin(Math.PI * k) * 10 * rnd(i + 9); g.fillStyle = hexA(SAND[i % 3], a * (0.6 + rnd(i) * 0.4)); g.fillRect(R(x), R(y), 1 + (i % 4 === 0 ? 1 : 0), 1); }
  },
  fin_oasPincer(g, f, A, u, w, ground) { // 땅에서 솟은 두 집게가 철컥 문다
    if (ground) return; follow(f, w); const op = ease(cl(A / 0.15)), sh = ease(cl((A - 0.15) / 0.06)), a = fade(f, A, 0.25);
    for (const sd of [-1, 1]) { const bx = f.x + sd * 14, by = f.y + 2 - op * 6, gap = 5 * (1 - sh);
      stampLine(g, [[bx, by + 4], [bx, by - 4]], () => 3, CHITIN, a);
      const jaw = (dy) => { const o = []; for (let i = 0; i <= 6; i++) { const q = i / 6; o.push([bx - sd * q * 11, by - 4 + dy - Math.sin(q * Math.PI) * 3 * Math.sign(dy || -1)]); } return o; };
      stampLine(g, jaw(-gap - 2), (q) => 2.4 * (1 - q * 0.6), CHITIN, a); stampLine(g, jaw(gap + 2), (q) => 2 * (1 - q * 0.6), CHITIN, a); }
    if (sh >= 1) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.6, rate: 0.9 }); this.finChips(f.x, f.y - 6, CHITIN, 8, 70, 30); });
  },
  fin_oasBigTail(g, f, A, u, w, ground) { // 모래를 뚫고 큰 전갈 꼬리가 솟아 내리찍는다
    const at = f.at, up = ease(cl(A / (at * 0.7))), hit = cl((A - at * 0.7) / (at * 0.3)), a = fade(f, A, 0.35), bx = f.x + f.face * 26, by = f.y + 2;
    if (ground) { ditherShape(g, (s) => blobPts(bx, by, 10 * up, 2, s, 0.45), SAND[0], a * 0.8, 1.3); if (A > at) for (let i = 0; i < 5; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 5, 18, i + 1), a); return; }
    follow(f, w); const pts = []; for (let i = 0; i <= 10; i++) { const q = i / 10, rise = 48 * up, cx = bx - f.face * (q * 30 * hit + Math.sin(q * Math.PI) * 10), cy = by - rise * Math.sin(q * Math.PI * (0.9 - hit * 0.4)) - q * (rise * (1 - hit) * 0.6) + q * hit * 14; pts.push([cx, cy]); }
    for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i], r = 5.5 - i * 0.35; ditherShape(g, (s) => blobPts(x, y, r, i * 2, s, 0.8), CHITIN[1], a, 1.15); g.fillStyle = hexA(CHITIN[2], a); g.fillRect(R(x - 1), R(y - r * 0.5), 2, 1); g.fillStyle = hexA(CHITIN[0], a); g.fillRect(R(x - r * 0.6), R(y + r * 0.4), R(r * 1.2), 1); }
    const [x, y] = pts[10], [px, py] = pts[9]; FX.shard(g, px, py, Math.atan2(y - py, x - px), 12, 3, CHITIN, a); g.fillStyle = hexA(VENOM[2], a); g.fillRect(R(x), R(y), 1, 1);
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); this.finChips(f.x, f.y - 4, SAND, 18, 150, 60); this.finChips(f.x, f.y - 8, VENOM, 8, 80, 40); });
    if (A < 0.1) this.finOnce(f, 'u', () => this.finChips(bx, by, SAND, 12, 90, 70));
  },

  // ── 말벌 ──
  fin_oasWasps(g, f, A, u, w, ground) { // 말벌 떼: 저마다 붕붕 떠다니며 따라간다 (여왕벌은 크고 붉은 침)
    if (ground) return; const p = w.hobj?.[f.oid]; if (p) { f.x = p.x; f.y = p.y; } const a = cl(A / 0.15) * fade(f, A);
    for (let i = 0; i < f.n; i++) { const ph = i * 2.39, x = f.x + Math.sin(A * (7 + i) + ph) * (5 + (i % 3) * 2), y = f.y + Math.cos(A * (9 - i * 0.5) + ph * 1.3) * (3 + (i % 2) * 2); wasp(g, x, y, A + i, a, false); }
    if (f.queen) wasp(g, f.x + Math.sin(A * 3) * 3, f.y - 6 + Math.cos(A * 4) * 2, A, a, true);
    if ((A * 10 | 0) % 7 === 0) this.finOnce(f, 'b' + (A * 10 | 0), () => sfx('dash', { vol: 0.12, rate: 2.2 }));
  },
  fin_oasStinger(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(f, A, 0.2), n = Math.min(6, f.n); for (let i = 0; i < n; i++) { const an = i * 1.9 + 0.4, x = f.x + Math.cos(an) * 4, y = f.y - 8 + Math.sin(an) * 3; g.fillStyle = hexA(WASP[0], a); g.fillRect(R(x), R(y), 1, 2); g.fillStyle = hexA(WASP[1], a); g.fillRect(R(x), R(y) - 1, 1, 1); } },
  fin_oasQueenSting(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.12)), a = 1 - cl((A - 0.2) / 0.25); FX.shard(g, f.x + 10 - k * 8, f.y - 18 + k * 8, Math.PI * 0.75, 8, 1.8, ['#2a0806', '#d84838', '#ffd0c0'], a); if (k >= 1) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.5, rate: 1.6 }); this.finChips(f.x, f.y - 8, WASP, 6, 60, 30); }); },
  fin_oasHive(g, f, A, u, w, ground) { // 벌집이 땅에 떨어져 벌이 들락거린다
    const k = ease(cl(A / 0.3)), a = fade(f, A, 0.4), y = lerp(f.y - 30, f.y, k);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 8, 2, s, 0.4), '#000000', 0.35 * a, 1.2); return; }
    const o = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; o.push([f.x + Math.cos(an) * 6 * (1 - 0.2 * Math.sin(an)), y - 7 + Math.sin(an) * 8]); } FX.outl(g, o, ['#3a2408', '#c08a30', '#f0d080'], a);
    for (let j = 0; j < 4; j++) { g.fillStyle = hexA('#3a2408', a); g.fillRect(R(f.x - 5), R(y - 12 + j * 3.5), 10, 1); } g.fillStyle = hexA('#120a02', a); g.fillRect(R(f.x) - 1, R(y - 4), 3, 2);
    for (let i = 0; i < 3; i++) wasp(g, f.x + Math.sin(A * 5 + i * 2) * 10, y - 10 + Math.cos(A * 6 + i) * 7, A + i, a, false);
    if (k >= 1) this.finOnce(f, 's', () => sfx('step', { vol: 0.4, rate: 0.8 }));
  },
  fin_oasWaspDive(g, f, A, u, w, ground) { // 떼가 한 점으로 내리꽂혀 독이 터진다
    const at = f.at, k = cl(A / at), bk = ease(cl((A - at) / 0.5)), a = 1 - cl((A - at - 0.3) / 0.4);
    if (ground) { if (A > at) ditherShape(g, (s) => blobPts(f.x, f.y, 44 * bk, 3, s), VENOM[0], a * 0.6, 1.4); return; }
    if (A < at) { for (let i = 0; i < 16; i++) { const an = i * TAU / 16, d = 40 * (1 - k * k); wasp(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.5 - (1 - k) * 20, A + i, 1, false); } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 1.2 }); this.finChips(f.x, f.y - 6, VENOM, 20, 160, 60); });
    for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3, d = 6 + bk * 40; drop(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.5 + bk * 6, 1.8, VENOM, a); }
  },

  // ── 거미 ──
  fin_oasFang(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = 1 - cl((A - 0.2) / 0.2); for (const sd of [-1, 1]) FX.shard(g, f.x + sd * (6 - k * 3), f.y - 16 + k * 4, Math.PI / 2 - sd * 0.4, 5, 1.2, ['#101008', '#d8d0b0', '#ffffff'], a); if (k >= 1) this.finOnce(f, 's', () => this.finChips(f.x, f.y - 8, VENOM, 3, 40, 20)); },
  fin_oasCocoon(g, f, A, u, w, ground) { // 실이 몸을 친친 감아 고치가 된다
    if (ground) return; follow(f, w); const k = cl(A / 0.6), a = fade(f, A, 0.25), h = 16, n = R(10 * k);
    for (let i = 0; i < n; i++) { const y = f.y - 1 - i * (h / 10), wd = 5.5 * Math.sin(Math.PI * (i + 0.5) / 10) + 2, tilt = (i % 2 ? 1 : -1) * 1.2; stampLine(g, [[f.x - wd, y + tilt], [f.x + wd, y - tilt]], () => 1, SILK, a * 0.95); }
    if (k >= 1) { g.fillStyle = hexA(SILK[2], a * 0.7); g.fillRect(R(f.x - 2), R(f.y - 12), 1, 6); }
  },
  fin_oasSilkTear(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.2) / 0.4); this.finOnce(f, 's', () => sfx('swing', { vol: 0.35, rate: 1.7 })); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 4 + k * 14; stampLine(g, [[f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.7], [f.x + Math.cos(an) * (d + 4), f.y - 8 + Math.sin(an) * (d + 4) * 0.7 + 2]], () => 1, SILK, a); } },
  fin_oasSilkPull(g, f, A, u, w, ground) { // 가운데에서 실이 팽팽히 당겨진다
    if (ground) return; const a = 1 - cl((A - f.max + 0.25) / 0.25); for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const L = []; for (let j = 0; j <= 8; j++) { const q = j / 8; L.push([lerp(f.x, e.x, q), lerp(f.y - 4, e.y - 8, q) + Math.sin(Math.PI * q) * 3 * cl(1 - A * 4)]); } stampLine(g, L, () => 0.8, SILK, a); }
    FX.glint(g, f.x, f.y - 4, 3, SILK[2], a * 0.8);
  },
  fin_oasSpider(g, f, A, u, w, ground) { // 거미 여왕이 실을 타고 내려와 덮친다
    const at = f.at, k = ease(cl(A / at)), a = fade(f, A, 0.4), y = lerp(f.y - 110, f.y - 8, k * k), sq = A > at ? ease(cl((A - at) / 0.15)) : 0;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 6 + k * 16, 4, s, 0.45), '#000000', 0.35 * a, 1.2); if (A > at) for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 8, 22, i), a); return; }
    if (A < at + 0.3) stampLine(g, [[f.x, f.y - 140], [f.x, y - 6]], () => 0.6, SILK, a * 0.8);
    for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const an = -0.9 + j * 0.55, kx = f.x + sd * (6 + j * 1.5), ky = y + (j - 1.5) * 2, spr = sq ? 1.3 : 1, x2 = f.x + sd * (Math.cos(an) * 16 * spr + 6), y2 = y + Math.sin(an) * 10 - 8 + (sq ? 10 : 0), x3 = f.x + sd * (Math.cos(an) * 22 * spr + 6), y3 = y + Math.sin(an) * 12 + 6 + (sq ? 4 : 0) - Math.sin(A * 18 + j) * (A < at ? 1.5 : 0);
      stampLine(g, [[kx, ky], [x2, y2], [x3, y3]], (q) => 1.4 - q * 0.6, ['#0a0608', '#3a2438', '#8a6a90'], a); }
    ditherShape(g, (s) => blobPts(f.x, y + 4, 9, 2, s, 0.8), '#2a1830', a, 1.1); ditherShape(g, (s) => blobPts(f.x, y - 4, 5, 5, s, 0.8), '#3a2438', a, 1.1);
    g.fillStyle = hexA('#d84838', a); g.fillRect(R(f.x - 2), R(y - 5), 1, 1); g.fillRect(R(f.x + 1), R(y - 5), 1, 1); g.fillRect(R(f.x - 1), R(y - 6), 1, 1); g.fillRect(R(f.x), R(y - 6), 1, 1);
    g.fillStyle = hexA('#d8a020', a); g.fillRect(R(f.x - 1), R(y + 3), 3, 1); g.fillRect(R(f.x), R(y + 2), 1, 3);
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.9 }); this.finChips(f.x, f.y - 4, VENOM, 16, 140, 50); });
  },

  // ── 금화 ──
  fin_oasCoin(g, f, A, u, w, ground) { // 던진 금화가 땅에서 반짝이며 돈다
    const at = f.at, k = cl(A / at), a = fade(f, A, 0.2), x0 = f.x0 ?? f.x, y0 = (f.y0 ?? f.y) - (f.x0 != null ? 0 : 30);
    const x = lerp(x0, f.x, k), y = lerp(y0, f.y, k) - Math.sin(Math.PI * k) * 14 - 3;
    if (ground) { if (A > at) ditherShape(g, (s) => blobPts(f.x, f.y + 1, 4, 1, s, 0.4), '#000000', 0.3 * a, 1.2); return; }
    coin(g, x, y, f.small ? 2.2 : 3, A * (A < at ? 20 : 5), a); if (A > at && (A * 3) % 1 < 0.15) FX.glint(g, x - 1, y - 2, 3, GOLD[2], a);
    if (A >= at) this.finOnce(f, 's', () => sfx('reaction', { vol: 0.3, rate: 2 }));
  },
  fin_oasMimic(g, f, A, u, w, ground) { // 금화 밑에서 보물 상자가 솟았다가 입을 벌려 문다
    const at = f.at, up = ease(cl((A - at + 0.5) / 0.3)), op = A < at ? 0 : Math.sin(Math.PI * cl((A - at) / 0.35)), a = fade(f, A, 0.3);
    if (ground) { if (up > 0) ditherShape(g, (s) => blobPts(f.x, f.y + 1, 13, 2, s, 0.4), '#000000', 0.35 * a, 1.2); return; } if (up <= 0) return;
    const X = R(f.x), Y = R(f.y + 2 - 10 * up), W2 = 11;
    FX.outl(g, [[X - W2, Y], [X + W2, Y], [X + W2, Y - 9], [X - W2, Y - 9]], ['#2a1406', '#8a5420', '#c08040'], a, false);
    g.fillStyle = hexA(GOLD[1], a); g.fillRect(X - W2, Y - 9, 2 * W2, 1); g.fillRect(X - 1, Y - 7, 2, 3);
    const lid = Y - 9 - op * 10, tilt = op * 4; FX.outl(g, [[X - W2, Y - 9], [X + W2, Y - 9 - tilt * 0.5], [X + W2 - 1, lid - 5], [X - W2 + 1, lid - 5 + tilt * 0.2]], ['#2a1406', '#9a6028', '#d09050'], a, false);
    if (op > 0.1) { g.fillStyle = hexA('#3a0610', a); g.fillRect(X - W2 + 2, R(lid), 2 * W2 - 4, R(Y - 9 - lid)); g.fillStyle = hexA('#f0f0e8', a); for (let i = 0; i < 6; i++) { g.fillRect(X - W2 + 3 + i * 3.4, Y - 10, 1, 2); g.fillRect(X - W2 + 4 + i * 3.4, R(lid) + 1, 1, 2); } g.fillStyle = hexA('#d84868', a); g.fillRect(X - 3, Y - 11, 6, 1); }
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.7, rate: 0.7 }); this.finChips(f.x, f.y - 8, GOLD, 10, 90, 40); });
  },
  fin_oasGild(g, f, A, u, w, ground) { // 몸이 발부터 금으로 굳었다가 금 조각으로 깨진다
    if (ground) return; follow(f, w); const at = f.at, k = ease(cl(A / 0.5)), a = fade(f, A, 0.3), h = 18 * k;
    if (A < at) { ditherShape(g, (s) => [[f.x - 7 * s, f.y + 1], [f.x + 7 * s, f.y + 1], [f.x + 6 * s, f.y + 1 - h], [f.x - 6 * s, f.y + 1 - h]], GOLD[1], 0.75, 1.15); g.fillStyle = hexA(GOLD[2], 0.9); for (let i = 0; i < 4; i++) g.fillRect(R(f.x - 4 + i * 2.6), R(f.y - h * rnd(i + 2)), 1, 2); if ((A * 4) % 1 < 0.15) FX.glint(g, f.x + 3, f.y - h + 2, 3, '#ffffff', 0.9); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.6, rate: 1.3 }); this.finChips(f.x, f.y - 8, GOLD, 22, 150, 70); });
    const bk = ease(cl((A - at) / 0.4)); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.4, d = 4 + bk * 20; FX.shard(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6 + bk * bk * 8, an, 4, 1.4, GOLD, a); }
  },

  // ── 칼자국 ──
  fin_oasBackCut(g, f, A, u, w, ground) { // 떠난 자리에서 끝으로 되돌아 긋는 핏빛 잔상
    if (ground) return; const k = ease(cl(A / 0.18)), a = 1 - cl((A - 0.2) / 0.3), face = f.x2 >= f.x ? 1 : -1;
    for (let i = 0; i < 4; i++) { const q = Math.max(0, k - i * 0.1), x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q); meDraw(g, w, x, y, a * (i ? 0.25 : 0.7), face, 'run', R(A * 10)); }
    const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k); stampLine(g, [[f.x, f.y - 8], [x, y - 8]], (q) => (q > 0.2 ? 1.2 : 0.6), BLOOD, a);
    this.finOnce(f, 's', () => sfx('dash', { vol: 0.5, rate: 1.3 }));
  },
  fin_oasBloodKnot(g, f, A, u, w, ground) { // 칼자국에서 핏줄이 뻗어 가운데에서 매듭지어 조인다
    if (ground) { if (A > f.at) ditherShape(g, (s) => blobPts(f.x, f.y, 30 * ease(cl((A - f.at) / 0.3)), 2, s), BLOOD[0], fade(f, A, 0.4) * 0.6, 1.4); return; }
    const k = ease(cl(A / f.at)), a = fade(f, A, 0.3);
    for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const L = []; for (let j = 0; j <= 10; j++) { const q = j / 10 * k; L.push([lerp(e.x, f.x, q) + Math.sin(q * 9 + A * 6) * 2, lerp(e.y - 8, f.y - 8, q)]); } stampLine(g, L, () => 1.2, BLOOD, a); }
    if (A > f.at * 0.8) { const s2 = 4 + Math.sin(A * 30) * 1; for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + A * 3; drop(g, f.x + Math.cos(an) * s2, f.y - 8 + Math.sin(an) * s2 * 0.7, 1.4, BLOOD, a); } }
    if (A >= f.at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 1.1 }); this.finChips(f.x, f.y - 8, BLOOD, 18, 140, 60); });
  },

  // ── 응시 ──
  fin_oasGlassCrack(g, f, A, u, w, ground) { // 시선이 닿은 자리에 유리 금이 번지다 깨진다
    if (ground) return; follow(f, w); const at = f.at, k = cl(A / at), a = fade(f, A, 0.3), cx = f.x, cy = f.y - 9;
    if (A < at) { for (let i = 0; i < 6; i++) { if (k * 6 < i) break; const pts = crackPts(cx, cy, i * 1.05 + 0.3, 3 + k * 8, i * 3, 2); crack(g, pts, 0.9, GLASS[0], GLASS[2]); } return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.6, rate: 1.6 }); this.finChips(cx, cy, GLASS, 16, 120, 50, true); });
    const bk = ease(cl((A - at) / 0.4)); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 3 + bk * 16; FX.shard(g, cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.7 + bk * bk * 8, an, 4, 1.4, GLASS, a); }
  },
  fin_oasEye(g, f, A, u, w, ground) { // 내 어깨 위에 둘째 눈이 떠 다른 적을 노려본다 (시선은 점으로 이어진 결)
    if (ground) return; const p = w.player, e = enemyAt(w, f.id2), a = cl(A / 0.2) * fade(f, A, 0.3), x = p.x - 10, y = p.y - 30 + Math.sin(A * 4) * 1.5;
    const o = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; o.push([x + Math.cos(an) * 5, y + Math.sin(an) * 3.4 * Math.min(1, A * 5)]); } FX.outl(g, o, ['#1a1a20', '#f0ece0', '#ffffff'], a, false);
    const lx = e ? Math.sign(e.x - x) * 1.5 : 0; g.fillStyle = hexA('#7a2a90', a); g.fillRect(R(x + lx) - 1, R(y) - 1, 3, 3); g.fillStyle = hexA('#000000', a); g.fillRect(R(x + lx), R(y), 1, 1); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x + lx) - 1, R(y) - 1, 1, 1);
    if (e) { const L = Math.hypot(e.x - x, e.y - 6 - y), n = R(L / 5); for (let i = 1; i < n; i++) { const q = i / n, ph = (q * 6 - A * 10) % 1; if (ph < 0.6) continue; g.fillStyle = hexA(i % 2 ? GLASS[2] : GLASS[1], a * 0.8); g.fillRect(R(lerp(x, e.x, q)), R(lerp(y, e.y - 6, q)), 1, 1); } }
  },
  fin_oasGlassed(g, f, A, u, w, ground) { // 몸이 유리로 굳어 빛이 비친다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.25)), a = fade(f, A, 0.3), h = 18 * k;
    ditherShape(g, (s) => [[f.x - 7 * s, f.y + 1], [f.x + 7 * s, f.y + 1], [f.x + 5 * s, f.y + 1 - h], [f.x - 5 * s, f.y + 1 - h]], GLASS[1], 0.55 * a, 1.2);
    g.fillStyle = hexA(GLASS[2], a); for (let i = 0; i < R(h); i += 2) g.fillRect(R(f.x - 4 + i * 0.3), R(f.y - i), 1, 1);
    const sw = (A * 0.8) % 1; g.fillStyle = hexA('#ffffff', a * 0.8); g.fillRect(R(f.x - 6 + sw * 12), R(f.y - h * 0.7), 1, R(h * 0.4)); if (A > f.max - 0.3) this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.5, rate: 1.8 }); this.finChips(f.x, f.y - 8, GLASS, 12, 100, 40, true); });
  },
  fin_oasEyes(g, f, A, u, w, ground) { // 둘레 땅에 눈 여섯이 갈라져 뜨고 한꺼번에 번쩍인다
    if (!ground) { if (A > f.at) this.finOnce(f, 's', () => { sfx('cast', { vol: 0.7, rate: 1.6 }); this.finChips(f.x, f.y - 6, GLASS, 20, 160, 60, true); }); if (A > f.at && A < f.at + 0.25) for (let i = 0; i < 6; i++) { const an = i * TAU / 6, x = f.x + Math.cos(an) * 34, y = f.y + Math.sin(an) * 20; FX.glint(g, x, y - 4, 5 * (1 - (A - f.at) / 0.25), '#ffffff', 1); } return; }
    const a = fade(f, A, 0.3);
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6, x = f.x + Math.cos(an) * 34, y = f.y + Math.sin(an) * 20, op = ease(cl((A - i * 0.05) / 0.3)) * (A > f.at + 0.4 ? 1 - cl((A - f.at - 0.4) / 0.2) : 1); if (op <= 0) continue;
      const o = []; for (let j = 0; j < 14; j++) { const b = j / 14 * TAU; o.push([x + Math.cos(b) * 6, y + Math.sin(b) * 2.6 * op]); } FX.outl(g, o, ['#0a0a10', '#f0ece0', '#ffffff'], a, false);
      const lx = Math.sign(f.x - x) * 1.5; g.fillStyle = hexA('#2a6a90', a); g.fillRect(R(x + lx) - 1, R(y) - 1, 3, R(2 * op) + 1); g.fillStyle = hexA('#000000', a); g.fillRect(R(x + lx), R(y), 1, 1); }
  },

  // ── 꽃잎 ──
  fin_oasPetalCut(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.2)), a = 1 - cl((A - 0.15) / 0.2), c = Math.cos(f.a); petal(g, f.x - c * 12 + c * 24 * k, f.y - 9 + Math.sin(f.a) * 4 * (1 - 2 * k), f.a + Math.PI * 2 * k, 5, PETAL, a); if (k > 0.5) this.finOnce(f, 's', () => this.finChips(f.x, f.y - 8, BLOOD, 3, 50, 20)); },
  fin_oasBud(g, f, A, u, w, ground) { // 소용돌이 가운데에서 꽃봉오리가 자라 활짝 피며 터진다
    const at = f.at, gk = ease(cl(A / at)), bk = ease(cl((A - at) / 0.3)), a = fade(f, A, 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 8 + bk * 30, 3, s, 0.5), VINE[0], a * 0.5, 1.3); return; }
    const h = 8 + gk * 10; stampLine(g, [[f.x, f.y + 1], [f.x + Math.sin(A * 2) * 1.5, f.y - h]], () => 1.6, VINE, a); leaf(g, f.x, f.y - h * 0.4, -0.5, 6 * gk, VINE, a); leaf(g, f.x, f.y - h * 0.5, Math.PI + 0.5, 6 * gk, VINE, a);
    const n = 6; for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (i - (n - 1) / 2) * (0.25 + bk * 0.7) + (A > at ? 0 : 0), L = 4 + gk * 6 + bk * 10; petal(g, f.x, f.y - h, an, L * (A > at + 0.5 ? 1 - cl((A - at - 0.5) / 0.4) : 1), PETAL, a); }
    if (A > at) this.finOnce(f, 's', () => { sfx('cast', { vol: 0.6, rate: 1.4 }); for (let i = 0; i < 16; i++) { const an = Math.random() * TAU, v = 50 + Math.random() * 90; this.parts.push({ x: f.x, y: f.y - h, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, t: 0.9, max: 0.9, color: PETAL[1 + (i % 2)], g: 40, size: 2 }); } });
  },
  fin_oasPollen(g, f, A, u, w, ground) { // 꽃가루가 내려앉아 땅을 노랗게 덮고 공중에 떠돈다
    const a = fade(f, A, 0.5), k = ease(cl(A / 0.4));
    if (ground) { for (let i = 0; i < 40; i++) { const an = rnd(i) * TAU, d = Math.sqrt(rnd(i * 3)) * f.r * k; g.fillStyle = hexA(POLLEN[i % 3], a * 0.75); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55), 1 + (i % 5 === 0 ? 1 : 0), 1); } return; }
    for (let i = 0; i < 14; i++) { const an = rnd(i + 50) * TAU, d = Math.sqrt(rnd(i * 7)) * f.r, y = f.y + Math.sin(an) * d * 0.55 - ((A * 6 + i * 3) % 16); g.fillStyle = hexA(POLLEN[2], a * 0.8 * (1 - ((A * 6 + i * 3) % 16) / 16)); g.fillRect(R(f.x + Math.cos(an) * d + Math.sin(A * 2 + i) * 2), R(y), 1, 1); }
  },
  fin_oasPetalBlade(g, f, A, u, w, ground) { // 꽃잎 칼이 하늘에서 비스듬히 내리꽂힌다
    const k = cl(A / f.ft), a = 1 - cl((A - f.ft - 0.2) / 0.3), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (ground) { if (A > f.ft) crack(g, crackPts(f.x2, f.y2 + 2, an, 8, f.i), a); return; }
    if (A < f.ft) { const x = lerp(f.x, f.x2, k * k), y = lerp(f.y, f.y2 - 4, k * k); petal(g, x - Math.cos(an) * 10, y - Math.sin(an) * 10, an, 10, PETAL, 1); for (let i = 1; i < 4; i++) { g.fillStyle = hexA(PETAL[2], 0.5 / i); g.fillRect(R(x - Math.cos(an) * (10 + i * 4)), R(y - Math.sin(an) * (10 + i * 4)), 1, 1); } return; }
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.35, rate: 1.6 }); this.finChips(f.x2, f.y2 - 6, PETAL, 5, 70, 30); });
    petal(g, f.x2 - Math.cos(an) * 6, f.y2 - 3 - Math.sin(an) * 6, an, 6, PETAL, a);
  },

  // ── 유리 깃 ──
  fin_oasFeather(g, f, A, u, w, ground) { // 박힌 유리 깃이 윙윙 떨린다
    if (ground) return; if (f.id != null) follow(f, w); const a = 1 - cl((A - f.max + 0.1) / 0.1), j = Math.sin(A * 60) * (0.4 + A), an = f.a + Math.PI + j * 0.08;
    FX.shard(g, f.x + Math.cos(f.a) * 2, f.y - 8, an, 10, 2, GLASS, a); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(f.x + Math.cos(an) * 9 + j), R(f.y - 8 + Math.sin(an) * 9), 1, 1);
    this.finOnce(f, 's', () => sfx('freeze', { vol: 0.25, rate: 2.2 }));
  },
  fin_oasGlassField(g, f, A, u, w, ground) { // 깨진 유리 조각이 흩어진 땅 · 반짝인다
    if (!ground) return; const a = fade(f, A, 0.4), k = ease(cl(A / 0.2));
    for (let i = 0; i < 12; i++) { const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(f.seed * 2 + i)) * f.r * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55; FX.shard(g, x, y, rnd(i * 5) * TAU, 2.5 + rnd(i) * 2, 1, GLASS, a); if (((A * 2 + rnd(i)) % 1) < 0.08) FX.glint(g, x, y - 1, 2, '#ffffff', a); }
  },
  fin_oasGlassBird(g, f, A, u, w, ground) { // 조각이 모여 유리 새가 되어 박혔던 자리를 차례로 꿰고 날아간다
    if (ground) return; const pts = f.pts; if (pts.length < 2) return; const at = f.at, k = cl((A - at) / f.ft), a = fade(f, A, 0.3);
    if (A < at) { const q = ease(cl(A / at)); for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i]; FX.shard(g, lerp(x, pts[0][0], q), lerp(y - 8, pts[0][1], q), Math.atan2(pts[0][1] - y, pts[0][0] - x), 4, 1.2, GLASS, 1); } return; }
    const seg = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), q = seg - i, [x1, y1] = pts[i], [x2, y2] = pts[i + 1], x = lerp(x1, x2, q), y = lerp(y1, y2, q) - 8 - Math.sin(Math.PI * q) * 8, an = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(an), s = Math.sin(an), fl = Math.sin(A * 30);
    if (k < 1) { for (let j = 1; j < 6; j++) { g.fillStyle = hexA(GLASS[j % 2 + 1], 0.6 * (1 - j / 6)); g.fillRect(R(x - c * j * 4), R(y - s * j * 4), 1, 1); }
      FX.outl(g, [[x + c * 9, y + s * 9], [x - s * 3, y + c * 3], [x - c * 8, y - s * 8], [x + s * 3, y - c * 3]], GLASS, 1);
      for (const sd of [-1, 1]) FX.outl(g, [[x, y], [x - c * 4 - s * sd * (10 + fl * 3), y - s * 4 + c * sd * (10 + fl * 3) - 4], [x - c * 7, y - s * 7]], GLASS, 1, false);
      FX.outl(g, [[x - c * 8, y - s * 8], [x - c * 13 - s * 3, y - s * 13 + c * 3], [x - c * 13 + s * 3, y - s * 13 - c * 3]], GLASS, 1, false); g.fillStyle = '#ffffff'; g.fillRect(R(x + c * 6), R(y + s * 6) - 1, 1, 1);
      if (Math.random() < 0.5) this.parts.push({ x, y, vx: -c * 30, vy: -s * 30, t: 0.4, max: 0.4, color: GLASS[2], g: 30, size: 1, glow: true }); }
    this.finOnce(f, 'v' + i, () => sfx('freeze', { vol: 0.4, rate: 1.4 + i * 0.1 }));
  },

  // ── 거울 ──
  fin_oasMirrorShard(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.25) / 0.25); for (let i = 0; i < 6; i++) { const an = f.ang + (i - 2.5) * 0.35, d = 4 + k * 22; FX.shard(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6, an + A * 8, 4, 1.6, GLASS, a); } this.finOnce(f, 's', () => sfx('freeze', { vol: 0.35, rate: 2 })); },
  fin_oasMirrorMe(g, f, A, u, w, ground) { // 옆쪽 거울에서 또 하나의 내가 튀어나와 벤다
    if (ground) return; const k = ease(cl(A / 0.15)), a = cl(A / 0.06) * (1 - cl((A - 0.3) / 0.15)), face = f.x2 >= f.x ? 1 : -1, x = lerp(f.x, f.x2 - face * 8, k), y = lerp(f.y, f.y2, k);
    const H2 = meDraw(g, w, x, y, a * 0.85, face, 'run', R(A * 12)); if (k > 0.6) { const c0 = face, L = 12; stampLine(g, [[f.x2 - c0 * L, f.y2 - 14], [f.x2 + c0 * L, f.y2 - 2]], (q) => 1.6 * Math.sin(Math.PI * q) + 0.4, GLASS, a); }
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.4, rate: 1.4 })); void H2;
  },
  fin_oasMirrorBox(g, f, A, u, w, ground) { // 거울판 넷이 둘러서 가둔다 · 판에 적이 비친다 · 끝에 깨진다
    if (ground) return; follow(f, w); const at = f.at, k = ease(cl(A / 0.25)), a = fade(f, A, 0.3);
    if (A < at) { for (const [dx, dy, wd] of [[-12, -4, 4], [12, -4, 4], [-6, 4, 10], [6, -10, 10]]) { const x = f.x + dx * k, y = f.y + dy, h = 20 * k; FX.outl(g, [[x - wd / 2, y], [x + wd / 2, y], [x + wd / 2, y - h], [x - wd / 2, y - h]], ['#1a2a38', '#9ad0e8', '#ffffff'], a * 0.7, false); g.fillStyle = hexA('#ffffff', a * 0.8); g.fillRect(R(x - wd / 2 + 1 + ((A * 10) % wd)), R(y - h + 2), 1, R(h * 0.5)); } return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.7, rate: 1.2 }); this.finChips(f.x, f.y - 8, GLASS, 22, 150, 60, true); });
    const bk = ease(cl((A - at) / 0.4)); for (let i = 0; i < 10; i++) { const an = i * TAU / 10, d = 6 + bk * 22; FX.shard(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.6 + bk * bk * 10, an + bk * 4, 5, 1.8, GLASS, a); }
  },
  fin_oasMirrorSelves(g, f, A, u, w, ground) { // 거울 속의 나 여섯이 둘레에 비쳐 나와 한꺼번에 안으로 벤다
    if (ground) { if (A > f.at) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 6 + 0.3, 30 * ease(cl((A - f.at) / 0.2)), i), fade(f, A, 0.4), GLASS[0], GLASS[2]); return; }
    const at = f.at, a = cl(A / 0.12) * fade(f, A, 0.3), k = ease(cl((A - at + 0.12) / 0.12));
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, d = f.r * (1 - k * 0.7), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55, face = Math.cos(an) > 0 ? -1 : 1; meDraw(g, w, x, y, a * 0.85, face, k > 0 ? 'run' : 'idle', R(A * 10) + i);
      if (k > 0.5) stampLine(g, [[x, y - 8], [lerp(x, f.x, 0.8), lerp(y, f.y, 0.8) - 8]], (q) => 1.4 * Math.sin(Math.PI * q) + 0.3, GLASS, a * (1 - cl((A - at) / 0.3))); }
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 1.3 }); this.finChips(f.x, f.y - 8, GLASS, 26, 180, 60, true); });
  },

  // ── 종이 · 먹 ──
  fin_oasBlank(g, f, A, u, w, ground) { // 이름이 지워진 빈 쪽지가 몸에 붙어 펄럭인다
    if (ground) return; follow(f, w); const a = cl(A / 0.15) * fade(f, A, 0.4), x = f.x + 1, y = f.y - 18 + Math.sin(A * 3) * 0.6, fl = Math.sin(A * 7) * 1.2;
    FX.outl(g, [[x - 4, y], [x + 4, y + fl * 0.3], [x + 4 + fl * 0.4, y + 7], [x - 4, y + 7 - fl * 0.3]], PAPER, a, false);
    g.fillStyle = hexA(INK[1], a * 0.8); g.fillRect(R(x - 3), R(y + 2), 2, 1); g.fillRect(R(x + 1), R(y + 2), 2, 1); g.fillStyle = hexA('#8a8070', a * 0.6); g.fillRect(R(x - 2), R(y + 4), 4, 1);
  },
  fin_oasPageTear(g, f, A, u, w, ground) { // 지운 줄이 종이처럼 쭉 찢어지고 조각이 흩날린다
    const k = ease(cl(A / 0.3)), a = fade(f, A, 0.4), dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    if (ground) { for (let i = 0; i < L * k; i += 2) { const j = (rnd(i) - 0.5) * 3; g.fillStyle = hexA(INK[0], a * 0.85); g.fillRect(R(f.x + dx * i / L + nx * j), R(f.y + dy * i / L + ny * j * 0.6), 2, 1); } return; }
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 0.7 }));
    for (let i = 0; i < 10; i++) { const q = (i + 0.5) / 10; if (q > k) break; const t2 = cl((A - q * 0.3) / 0.8), x = f.x + dx * q + nx * (rnd(i) - 0.5) * 8, y = f.y + dy * q - 6 - t2 * 20 + Math.sin(A * 6 + i) * 3, an = A * 4 + i;
      FX.outl(g, [[x - Math.cos(an) * 3, y - Math.sin(an) * 1.5], [x + Math.cos(an) * 3, y + Math.sin(an) * 1.5], [x + Math.cos(an) * 2 + 1, y + 3]], PAPER, a * (1 - t2 * 0.6), false); }
  },
  fin_oasScratch(g, f, A, u, w, ground) { // 큰 붓질이 이름 위를 몇 번이고 그어 지운다
    if (ground) return; follow(f, w); const at = f.at, a = fade(f, A, 0.3), cy = f.y - 10;
    for (let i = 0; i < 4; i++) { const t0 = i * at / 4, k = ease(cl((A - t0) / (at / 4))); if (k <= 0) continue; const y = cy - 6 + i * 4, x1 = f.x - 14, x2 = f.x + 14, sl = (i % 2 ? -1 : 1) * 3;
      stampLine(g, [[x1, y - sl], [lerp(x1, x2, k), lerp(y - sl, y + sl, k)]], (q) => 2.6 * (1 - Math.abs(q - 0.4)) + 0.6, INK, a); if (k >= 1) this.finOnce(f, 'k' + i, () => { sfx('swing', { vol: 0.3, rate: 1.1 + i * 0.1 }); this.finChips(x2, y + sl, INK, 3, 50, 20); }); }
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); this.finChips(f.x, cy, INK, 18, 140, 50); });
  },

  // ── 빛 삼키기 ──
  fin_oasDarkVeil(g, f, A, u, w, ground) { // 내 둘레로 어둠이 번져 빛이 빨려 든다 (외곽선 없는 어둠)
    const p = w.player; f.x = p.x; f.y = p.y; const k = ease(cl(A / 0.25)), a = fade(f, A, 0.25);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 70 * k, 3, s, 0.5), SHADOW[0], a * 0.55, 1.5); return; }
    for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + A * 0.8, d = 70 * (1 - ((A * 1.6 + i * 0.1) % 1)); g.fillStyle = hexA(HOLY[2], a * 0.8); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y - 6 + Math.sin(an) * d * 0.5), 1, 1); }
  },
  fin_oasLightScorch(g, f, A, u, w, ground) { // 토해 낸 빛이 지나간 땅이 하얗게 타며 김이 오른다
    if (!ground) { if (Math.random() < 0.3) { const q = Math.random(); this.parts.push({ x: lerp(f.x, f.x2, q), y: lerp(f.y, f.y2, q), vx: 0, vy: -14, t: 0.5, max: 0.5, color: HOLY[2], g: -4, size: 1, glow: true }); } return; }
    const a = fade(f, A, 0.6), dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    for (let i = 0; i < L; i += 1.5) { const wd = 3 + Math.sin(i * 0.5) * 1.5; for (let j = -wd; j <= wd; j += 1) { if ((R(i) + R(j)) & 1 && Math.abs(j) > wd * 0.5) continue; g.fillStyle = hexA(Math.abs(j) < 1 ? '#ffffff' : Math.abs(j) < wd * 0.5 ? HOLY[2] : HOLY[1], a * (Math.abs(j) < 1 ? 0.8 : 0.5)); g.fillRect(R(f.x + dx * i / L + nx * j), R(f.y + dy * i / L + ny * j * 0.6), 1, 1); } }
  },
  fin_oasMaw(g, f, A, u, w, ground) { // 빛줄기 위로 그림자 아가리가 벌어졌다 콱 다문다 (이빨은 삼킨 빛)
    if (ground) return; const at = f.at, op = A < at ? ease(cl(A / at)) : 1 - ease(cl((A - at) / 0.08)), a = fade(f, A, 0.3), c = Math.cos(f.ang), s = Math.sin(f.ang), L = f.len * 0.55, cy = f.y - 8;
    for (const sd of [-1, 1]) { const gap = (4 + op * 14) * sd, o = []; for (let i = 0; i <= 12; i++) { const q = i / 12 - 0.5, d = q * L * 2, bow = Math.cos(q * Math.PI) * (6 + op * 4) * sd; o.push([f.x + c * d - s * (gap + bow), cy + s * d * 0.6 + c * (gap + bow) * 0.7]); }
      const o2 = o.map(([x, y]) => [x - s * sd * 6, y + c * sd * 4]); ditherShape(g, (k) => [...o, ...o2.reverse()].map(([x, y]) => [lerp(f.x, x, k), lerp(cy, y, k)]), SHADOW[1], a, 1.05);
      stampLine(g, o, () => 1, SHADOW, a); for (let i = 1; i < 12; i++) { const [x, y] = o[i]; FX.shard(g, x, y, Math.atan2(-c * sd, s * sd) + Math.PI, 4 + (i % 2) * 2, 1.2, HOLY, a); } }
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); this.finChips(f.x, cy, HOLY, 22, 160, 50, true); });
  },

  // ── 물 밑의 종 ──
  fin_oasSpout(g, f, A, u, w, ground) { // 종소리에 발밑에서 물줄기가 솟구친다
    const k = Math.sin(Math.PI * cl(A / 0.6)), a = 1 - cl((A - 0.45) / 0.25), h = 22 * k;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 7, 2, s, 0.4), WATER[1], a * 0.7, 1.3); return; }
    stampLine(g, [[f.x, f.y + 1], [f.x + Math.sin(A * 20) * 0.8, f.y - h]], (q) => 3 * (1 - q * 0.5), WATER, a);
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.5, d = 3 + k * 6; drop(g, f.x + Math.cos(an) * d, f.y - h + Math.sin(an) * d + (1 - k) * 6, 1.2, WATER, a); }
    this.finOnce(f, 's', () => sfx('step', { vol: 0.3, rate: 1.7 }));
  },
  fin_oasSink(g, f, A, u, w, ground) { if (!ground) { follow(f, w); const a = 1 - cl((A - 0.5) / 0.3); for (let i = 0; i < 3; i++) { const y = f.y - ((A * 30 + i * 6) % 18); g.fillStyle = hexA(WATER[2], a); g.fillRect(R(f.x - 4 + i * 4), R(y), 1, 1); } return; } follow(f, w); const k = ease(cl(A / 0.2)); ditherShape(g, (s) => blobPts(f.x, f.y + 1, 10 * k, 3, s, 0.45), WATER[0], (1 - cl((A - 0.5) / 0.3)) * 0.8, 1.3); },
  fin_oasBellSlam(g, f, A, u, w, ground) { // 가라앉은 종이 물을 가르고 떠올랐다가 내리찍는다
    const t0 = f.t0, at = f.at, a = fade(f, A, 0.4); let y;
    if (A < t0) y = f.y + 4; else if (A < at - 0.12) y = f.y - 60 * ease(cl((A - t0) / (at - 0.12 - t0))); else y = lerp(f.y - 60, f.y, cl((A - at + 0.12) / 0.12) ** 2);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 14, 2, s, 0.45), WATER[0], (A < t0 ? 0.3 : 0.5) * a, 1.3); if (A > at) for (let i = 0; i < 7; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 7, 26, i + 2), a); return; }
    if (A < t0) return; const X = R(f.x), Y = R(y), o = [[X - 4, Y - 22], [X + 4, Y - 22], [X + 7, Y - 12], [X + 11, Y], [X - 11, Y], [X - 7, Y - 12]];
    FX.outl(g, o, ['#1a1408', '#8a6a30', '#d8b060'], a); g.fillStyle = hexA('#4a3810', a); g.fillRect(X - 10, Y - 3, 20, 1); g.fillRect(X - 1, Y - 25, 2, 3); g.fillStyle = hexA(VINE[1], a * 0.8); g.fillRect(X - 6, Y - 9, 3, 1); g.fillRect(X + 4, Y - 15, 2, 1);
    if (y < f.y - 4 && A < at) for (let i = 0; i < 3; i++) drop(g, X - 8 + i * 8, Y + 2 + ((A * 40 + i * 5) % 12), 1.2, WATER, a);
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.5 }); this.finChips(f.x, f.y - 4, WATER, 24, 170, 70); });
  },
  fin_oasFlood(g, f, A, u, w, ground) { // 종 둘레로 물이 차올라 일렁인다
    if (!ground) return; const k = ease(cl(A / 0.6)), a = fade(f, A, 0.6);
    ditherShape(g, (s) => { const o = []; for (let i = 0; i < 20; i++) { const an = i / 20 * TAU; o.push([f.x + Math.cos(an) * f.r * k * s * (0.9 + 0.1 * Math.sin(A * 2 + i * 1.3)), f.y + Math.sin(an) * f.r * 0.5 * k * s * (0.9 + 0.1 * Math.sin(A * 1.7 + i))]); } return o; }, WATER[0], a * 0.7, 1.4);
    for (let i = 0; i < 18; i++) { const an = rnd(i) * TAU, d = Math.sqrt(rnd(i * 3)) * f.r * 0.85 * k, ph = (A * 0.9 + rnd(i * 5)) % 1; const x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; g.fillStyle = hexA(WATER[ph < 0.5 ? 2 : 1], a * 0.7); g.fillRect(R(x - 2 - ph * 2), R(y), R(3 + ph * 4), 1); }
  },

  // ── 쇠 덫 ──
  fin_oasSpring(g, f, A, u, w, ground) { // 쇠 발판이 용수철로 튀어 오른다
    if (ground) return; const k = Math.sin(Math.PI * cl(A / 0.3)), a = 1 - cl((A - 0.45) / 0.25), s = f.small ? 0.7 : 1, top = f.y - 2 - 14 * k * s;
    for (let i = 0; i < 5; i++) { const y = lerp(f.y, top, (i + 0.5) / 5); g.fillStyle = hexA(STEEL[i % 2 ? 1 : 0], a); g.fillRect(R(f.x - 3 * s), R(y), R(6 * s), 1); }
    FX.outl(g, [[f.x - 9 * s, top], [f.x + 9 * s, top], [f.x + 8 * s, top - 2], [f.x - 8 * s, top - 2]], STEEL, a, false); for (let i = 0; i < 5; i++) FX.outl(g, [[f.x - 8 * s + i * 4 * s, top - 2], [f.x - 7 * s + i * 4 * s, top - 5], [f.x - 6 * s + i * 4 * s, top - 2]], STEEL, a, false);
    this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.5, rate: 1.5 }));
  },
  fin_oasDartUp(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id), x2 = e ? e.x : f.x2, y2 = e ? e.y - 20 : f.y2, k = cl(A / f.ft), x = lerp(f.x, x2, k), y = lerp(f.y, y2, k), an = Math.atan2(y2 - f.y, x2 - f.x); stampLine(g, [[x - Math.cos(an) * 6, y - Math.sin(an) * 6], [x, y]], () => 1, STEEL, 1); if (k >= 1) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.25, rate: 2 }); this.finChips(x, y, VENOM, 3, 40, 10); }); },
  fin_oasLandCrack(g, f, A, u, w, ground) { if (!ground) { this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1 }); this.finChips(f.x, f.y, EARTH, 12, 110, 50); }); return; } const k = ease(cl(A / 0.15)), a = fade(f, A, 0.5); for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 6 + f.seed, 6 + k * 18, f.seed + i), a); ditherShape(g, (s) => blobPts(f.x, f.y + 2, 9 * k, f.seed, s, 0.45), EARTH[0], a * 0.6, 1.3); },
  fin_oasMiniTrap(g, f, A, u, w, ground) { if (!ground) return; const k = ease(cl(A / 0.2)), a = fade(f, A, 0.2); FX.outl(g, [[f.x - 6 * k, f.y], [f.x + 6 * k, f.y], [f.x + 5 * k, f.y - 2], [f.x - 5 * k, f.y - 2]], STEEL, a, false); for (let i = 0; i < 3; i++) { g.fillStyle = hexA(STEEL[2], a); g.fillRect(R(f.x - 4 + i * 4), R(f.y - 3), 1, 1); } if ((A * 3) % 1 < 0.1) { g.fillStyle = hexA('#d84838', a); g.fillRect(R(f.x), R(f.y - 1), 1, 1); } },

  // ── 멀수록 굵은 화살 ──
  fin_oasVineRoot(g, f, A, u, w, ground) { // 화살촉에서 덩굴이 뻗어 발을 땅에 묶는다
    follow(f, w); const k = ease(cl(A / 0.2)), a = fade(f, A, 0.25);
    if (ground) { for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.6; stampLine(g, crackPts(f.x, f.y + 1, an, 9 * k, i + 3, 3), (q) => Math.max(0.6, 1.4 * (1 - q)), VINE, a); } return; }
    for (const sd of [-1, 1]) { const pts = []; for (let j = 0; j <= 6; j++) { const q = j / 6 * k; pts.push([f.x + sd * (6 - q * 6) + Math.sin(q * 8 + sd) * 2, f.y + 1 - q * 10]); } stampLine(g, pts, () => 1.1, VINE, a); }
  },
  fin_oasTrunk(g, f, A, u, w, ground) { // 가시 박힌 나무 둥치가 화살이 지나간 줄로 쿵 쓰러진다
    const at = f.at, k = cl(A / at), fall = k * k, a = fade(f, A, 0.4), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y);
    if (ground) { if (A < at) ditherShape(g, (s) => blobPts((f.x + f.x2) / 2, (f.y + f.y2) / 2 + 2, L * 0.45 * fall, 2, s, 0.35), '#000000', 0.3, 1.2); else for (let i = 0; i < 5; i++) crack(g, crackPts(lerp(f.x, f.x2, i / 4), lerp(f.y, f.y2, i / 4) + 3, an + Math.PI / 2 * (i % 2 ? 1 : -1), 10, i), a); return; }
    const lift = (1 - fall) * 60, pts = [[f.x, f.y - 4 - lift * 0.2], [f.x2, f.y2 - 4 - lift]]; stampLine(g, pts, (q) => 6 - q * 2, BARK, a);
    for (let i = 1; i < 8; i++) { const q = i / 8, x = lerp(pts[0][0], pts[1][0], q), y = lerp(pts[0][1], pts[1][1], q), sd = i % 2 ? 1 : -1; FX.shard(g, x, y + sd * 2, an + sd * 1.6, 4, 1.2, THORN, a); if (i % 3 === 0) leaf(g, x, y - 3, -Math.PI / 2 + sd, 5, VINE, a); }
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips((f.x + f.x2) / 2, (f.y + f.y2) / 2, EARTH, 22, 150, 60); });
  },
};

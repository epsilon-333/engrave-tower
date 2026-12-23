// 공룡 수인 독창 스킬 핵 단계 그림 (sim/hand/odino.js 의 사건 { t: 'fin', s: 'odn…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 점액 · 모래 · 흙덩이 · 바위 · 돌기둥 · 이빨 · 발톱 자국 · 얼음 조각 · 피 · 산호 · 유리 · 톱니 · 먹 · 솜털 구름 · 바람 줄 (맨 원 · 빛기둥 · 회오리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const SLIME = ['#10240a', '#5ab830', '#c8f878'], SAND = ['#3a2a10', '#c09850', '#f0dca0'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], ROCK = ['#1a1814', '#6a6458', '#b0a894'];
const ICE = ['#0e2a40', '#7ac8f0', '#eaffff'], BLOOD = ['#2a0606', '#a01818', '#f06050'], BONE = ['#2a2418', '#c8bc98', '#fffae8'], CORAL = ['#3a0e18', '#e06070', '#ffc0b8'];
const GLASS = ['#1a3040', '#9ad8e8', '#ffffff'], METAL = ['#16161e', '#8a90a0', '#eef2ff'], INK = ['#040308', '#1c1424', '#5a4470'], GOLD = ['#3a2604', '#d0a028', '#fff0a0'];
const CLOUD = ['#5a6070', '#c8ccd8', '#ffffff'], WIND = ['#2a4a50', '#a8e0d8', '#f0fffc'], SPIT = ['#2a2a18', '#c8c890', '#f8f8e0'], WATER = ['#0a2a48', '#4a9ad8', '#d8f4ff'], PAPER = ['#3a3020', '#d8ccb0', '#fff8e8'];
const PAL = { slime: SLIME, sand: SAND, earth: EARTH, rock: ROCK, ice: ICE, blood: BLOOD, bone: BONE, coral: CORAL, glass: GLASS, metal: METAL, ink: INK, gold: GOLD, wind: WIND, spit: SPIT, clod: EARTH, spine: CORAL, saw: METAL, drool: SPIT, snow: ICE, frost: ICE, raptor: BLOOD, horn: BONE, king: GOLD };
const follow = (f, w, key = 'id') => { const e = f[key] != null ? enemyAt(w, f[key]) : null; if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.72 + rnd(sd + i) * 0.4), y + Math.sin(an) * r * sy * s * (0.72 + rnd(sd * 3 + i) * 0.4)]); } return o; };
// 울퉁불퉁한 돌 하나
function rock(g, x, y, s, rot, P = ROCK, a = 1) { const o = []; for (let i = 0; i < 7; i++) { const an = rot + i / 7 * TAU, d = s * (0.7 + rnd(i * 3.1 + s) * 0.4); o.push([x + Math.cos(an) * d, y + Math.sin(an) * d * 0.8]); } FX.outl(g, o, P, a); }
// 점액 덩이 (아래 퍼지고 위에 빛 한 점)
function glob(g, x, y, r, P, a, sd = 1) { FX.outl(g, blobPts(x, y, r, sd, 1, 0.8), P, a); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - r * 0.35), R(y - r * 0.4), 1, 1); }
// 땅 금 (끝으로 가늘게)
function crack(g, pts, k, wd, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k))); if (pts.length < 2) return;
  for (let i = 0; i < n - 1 && i < pts.length - 1; i++) { const q = i / (pts.length - 1), ww = Math.max(1, wd * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - ww / 2), R(y - ww / 2), R(ww), R(ww)); if (glow && ww > 1.2) { g.fillStyle = hexA(glow, a); g.fillRect(R(x), R(y), 1, 1); } } }
}
const crackPts = (x, y, an, len, sd, step = 4) => { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(sd * 7 + i) - 0.5) * 1.0; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.65; o.push([X, Y]); } return o; };
// 발톱 세 줄 (바깥으로 휜 자국 · 가운데 진하고 끝이 바늘처럼)
function claw3(g, x, y, ang, L, k, P, a, wd = 2) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  for (let j = -1; j <= 1; j++) { const ox = nx * j * 4, oy = ny * j * 3, x1 = x - c * L + ox, y1 = y - s * L * 0.7 + oy, x2 = lerp(x1, x + c * L + ox, k), y2 = lerp(y1, y + s * L * 0.7 + oy, k);
    ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 8; i++) { const t = i / 8, b = Math.sin(Math.PI * t) * -3, w2 = wd * sc * Math.sin(Math.PI * t) ** 0.7; o.push([lerp(x1, x2, t) + nx * (b + w2), lerp(y1, y2, t) + ny * (b + w2)]); } for (let i = 8; i >= 0; i--) { const t = i / 8, b = Math.sin(Math.PI * t) * -3; o.push([lerp(x1, x2, t) + nx * (b - wd * 0.3 * sc * Math.sin(Math.PI * t)), lerp(y1, y2, t) + ny * (b - wd * 0.3 * sc * Math.sin(Math.PI * t))]); } return o; }, P[1], a, 1.5);
    g.fillStyle = hexA(P[2], a); g.fillRect(R(lerp(x1, x2, 0.5) + nx * -3), R(lerp(y1, y2, 0.5) + ny * -3), 1, 1); }
}
// 이빨 하나 (아래로 뾰족)
const tooth = (g, x, y, dir, h, a, P = BONE) => FX.outl(g, [[x - 2, y], [x + 2, y], [x, y + dir * h]], P, a);
// 얼음 · 유리 · 산호 조각 (위로 솟는 가시)
const spike = (g, x, y, h, lean, P, a, wd = 3) => FX.outl(g, [[x - wd, y], [x + lean * h * 0.3, y - h], [x + wd, y], [x, y + 1]], P, a);
// 톱니바퀴
function gear(g, x, y, r, rot, a, P = METAL, n = 8) { const o = []; for (let i = 0; i < n * 2; i++) { const an = rot + i / (n * 2) * TAU, d = i % 2 ? r * 0.78 : r; o.push([x + Math.cos(an - 0.12) * d, y + Math.sin(an - 0.12) * d * 0.6]); o.push([x + Math.cos(an + 0.12) * d, y + Math.sin(an + 0.12) * d * 0.6]); }
  FX.outl(g, o, P, a); FX.outl(g, blobPts(x, y, r * 0.3, 2, 1, 0.6), [P[0], P[0], P[1]], a, false); }
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
const TINT = { frost: 'brightness(1.3) sepia(1) hue-rotate(160deg) saturate(2.5)', raptor: 'brightness(0.55) sepia(1) hue-rotate(-30deg) saturate(3)', horn: 'brightness(1.2) sepia(1) saturate(0.6)' };

export const ODinoFxMethods = {
  // ── 날아가는 것 (출발 · 도착을 따로 · 포물선) ──
  fin_odnFly(g, f, A, u, w, ground) {
    if (ground) return; const e = f.id != null ? enemyAt(w, f.id) : null; if (e) { f.x2 = e.x; f.y2 = e.y; }
    const k = cl(A / f.ft), P = PAL[f.kind] || ROCK;
    if (k >= 1) { this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2 - 6, P, f.kind === 'glass' || f.kind === 'ice' ? 6 : 4, 60, 30); if (f.kind === 'slime' || f.kind === 'spit' || f.kind === 'blood' || f.kind === 'ink') this.addDecal?.(f.kind === 'blood' ? 'blood' : f.kind === 'ink' ? 'soot' : 'acid', f.x2, f.y2 + 2, 5, 4); sfx('hitArmor', { vol: 0.2, rate: 1.6 }); }); return; }
    const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 6, k) - Math.sin(Math.PI * k) * (f.arc || 0), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    switch (f.kind) {
      case 'slime': case 'spit': case 'blood': case 'ink': glob(g, x, y, f.kind === 'blood' ? 2 : 3, P, 1, f.x); g.fillStyle = hexA(P[1], 0.5); g.fillRect(R(x - Math.cos(an) * 4), R(y - Math.sin(an) * 3 + 1), 1, 1); break;
      case 'clod': case 'rock': rock(g, x, y, f.kind === 'rock' ? 3.5 : 2.6, A * 9, f.kind === 'rock' ? ROCK : EARTH); break;
      case 'ice': case 'glass': FX.shard(g, x, y, an, 9, 2, P, 1); break;
      case 'spine': FX.shard(g, x, y, an, 10, 1.6, CORAL, 1); break;
      case 'gold': FX.outl(g, [[x, y - 3], [x + 2.5, y], [x, y + 3], [x - 2.5, y]], GOLD, 1); FX.glint(g, x, y, 2, GOLD[2], 0.8); break;
      case 'saw': gear(g, x, y, 6, A * 30, 1, METAL, 6); break;
    }
  },
  // ── 점액 ──
  fin_odnSwell(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = cl(A / f.max), r = 4 + k * 5 + Math.sin(A * (8 + k * 20)) * (0.5 + k); glob(g, f.x + 3, f.y - 10, r, SLIME, 0.9, 3); if (Math.random() < 0.1) this.parts.push({ x: f.x + 3, y: f.y - 10, vx: 0, vy: 16, t: 0.4, max: 0.4, color: SLIME[1], g: 120, size: 1 }); },
  fin_odnGoo(g, f, A, u, w, ground) {
    const P = PAL[f.kind] || SLIME, k = ease(cl(A / 0.3)), a = fade(A, f, 0.5) * 0.85;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s), P[0], a * 0.8, 1.4); ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.7 * k, f.seed + 5, s), P[1], a * 0.6, 1.3);
      const n = Math.max(3, R(f.r / 5)); for (let i = 0; i < n; i++) { const an = rnd(f.seed + i) * TAU, d = rnd(f.seed * 3 + i) * f.r * 0.7 * k, ph = (A * 1.2 + rnd(i)) % 1; if (ph > 0.5) continue; g.fillStyle = hexA(P[2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55), 1 + (ph < 0.25 ? 1 : 0), 1); } return; }
    if (f.pop && A > f.pop && A < f.pop + 0.35) { const q = (A - f.pop) / 0.35; for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + f.seed; glob(g, f.x + Math.cos(an) * f.r * q, f.y - Math.sin(Math.PI * q) * 14 + Math.sin(an) * f.r * 0.5 * q, 2.2, P, 1 - q, i); } this.finOnce(f, 'p', () => sfx('step', { vol: 0.3, rate: 1.8 })); }
  },
  fin_odnGooBind(g, f, A, u, w, ground) {
    if (ground) return; const pts = (f.ids || []).map((id, i) => { const e = enemyAt(w, id); return e ? [e.x, e.y - 6] : f.pts[i] ? [f.pts[i][0], f.pts[i][1] - 6] : null; }).filter(Boolean);
    if (A < f.at) { const k = cl(A / 0.25); for (const [x, y] of pts) { const L = [[x, y]]; for (let i = 1; i <= 6; i++) { const q = i / 6 * k; L.push([lerp(x, f.x, q) + Math.sin(q * 9 + A * 6) * 2, lerp(y, f.y - 6, q) + Math.sin(Math.PI * q) * 5]); } if (L.length >= 2) stampLine(g, L, () => 1.3, SLIME, 0.9); glob(g, x, y, 3, SLIME, 0.8); } glob(g, f.x, f.y - 8, 5 + A * 6, SLIME, 0.9, 4); return; }
    const q = cl((A - f.at) / 0.4); this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, SLIME, 16, 120, 40); this.shake = Math.max(this.shake, 4); sfx('hitHeavy', { vol: 0.5, rate: 1.4 }); });
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + 0.3; glob(g, f.x + Math.cos(an) * 40 * ease(q), f.y - 6 + Math.sin(an) * 22 * ease(q) - Math.sin(Math.PI * q) * 10, 3 * (1 - q) + 1, SLIME, 1 - q, i); }
  },
  // ── 모래 ──
  fin_odnSandEyes(g, f, A, u, w, ground) { if (ground) return; if (!follow(f, w)) return; const a = fade(A, f, 0.5); for (let i = 0; i < 6; i++) { const x = f.x - 4 + i * 1.6 + Math.sin(A * 7 + i) * 1.5, y = f.y - 19 + Math.cos(A * 5 + i * 2) * 1.2; g.fillStyle = hexA(SAND[1 + (i % 2)], a); g.fillRect(R(x), R(y), 1, 1); } if (Math.random() < 0.08) this.parts.push({ x: f.x, y: f.y - 16, vx: (Math.random() - 0.5) * 8, vy: 14, t: 0.4, max: 0.4, color: SAND[1], g: 100, size: 1 }); },
  fin_odnSandJet(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.2)), a = fade(A, f, 0.35);
    for (let i = 0; i < 26; i++) { const q = rnd(i * 3.3) * k, sp = (rnd(i) - 0.5) * 6 * q; const x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q) + sp; g.fillStyle = hexA(SAND[i % 3], a); g.fillRect(R(x), R(y), 1, 1); }
    FX.shard(g, lerp(f.x, f.x2, k), lerp(f.y, f.y2, k), Math.atan2(f.y2 - f.y, f.x2 - f.x), 8, 1.6, SAND, a); },
  fin_odnSpout(g, f, A, u, w, ground) { const P = PAL[f.kind] || SAND, k = cl(A / 0.25), a = fade(A, f, 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, 9 * k, f.x, s), P[0], a * 0.6, 1.3); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 4, P, 8, 50, 110); sfx('step', { vol: 0.3, rate: 1.3 }); });
    for (let i = 0; i < 14; i++) { const q = (A * 2.4 + rnd(i)) % 1, h = 26 * Math.sin(Math.PI * q) * k; g.fillStyle = hexA(P[1 + (i % 2)], a * (1 - q * 0.5)); g.fillRect(R(f.x + (rnd(i * 5) - 0.5) * 8 * (0.5 + q)), R(f.y - h), 1, 1 + (i % 3 === 0 ? 1 : 0)); } },
  fin_odnTomb(g, f, A, u, w, ground) { follow(f, w); const rise = ease(cl(A / f.at)), out = cl((A - f.at) / 0.4), a = 1 - cl((A - f.at - 0.3) / 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 20, 7, s), SAND[0], a * 0.6, 1.4); return; }
    if (out <= 0) { const h = 26 * rise; FX.outl(g, [[f.x - 16, f.y + 3], [f.x - 12, f.y + 3 - h * 0.6], [f.x - 5, f.y + 3 - h], [f.x + 4, f.y + 3 - h * 0.95], [f.x + 12, f.y + 3 - h * 0.55], [f.x + 16, f.y + 3]], SAND, 1);
      for (let i = 0; i < 8; i++) { const q = (A * 1.5 + rnd(i)) % 1; g.fillStyle = hexA(SAND[2], 0.8); g.fillRect(R(f.x - 12 + rnd(i * 3) * 24), R(f.y + 3 - h * (1 - q)), 1, 1); } return; }
    this.finOnce(f, 'c', () => { this.finChips(f.x, f.y - 8, SAND, 18, 110, 50); this.shake = Math.max(this.shake, 4); sfx('crack', { vol: 0.5, rate: 0.8 }); });
    for (let i = 0; i < 9; i++) rock(g, f.x + (rnd(i) - 0.5) * 30 * (1 + out), f.y - 10 + out * 12 + (rnd(i * 2) - 0.5) * 10, 3 * (1 - out * 0.5), i, SAND, a); },
  // ── 흙 · 바위 ──
  fin_odnDust(g, f, A, u, w, ground) { if (ground) return; const P = PAL[f.kind] || EARTH; this.finOnce(f, 'd', () => { const n = f.big ? 12 : 6; for (let i = 0; i < n; i++) { const an = i / n * TAU; this.parts.push({ x: f.x + Math.cos(an) * 4, y: f.y + Math.sin(an) * 2, vx: Math.cos(an) * (f.big ? 60 : 36), vy: Math.sin(an) * 14 - 10, t: 0.5, max: 0.5, color: P[1 + (i % 2)], g: -10, size: 1 }); } if (f.big) this.finChips(f.x, f.y - 2, P, 6, 70, 60); }); },
  fin_odnCracks(g, f, A, u, w, ground) { if (!ground) return; const P = PAL[f.kind] || EARTH, k = ease(cl(A / 0.2)), a = fade(A, f, 0.5);
    f.L ||= Array.from({ length: f.n }, (_, i) => crackPts(f.x, f.y, f.seed + i * TAU / f.n + rnd(i) * 0.5, f.len * (0.6 + rnd(i * 5) * 0.4), f.seed + i));
    for (const pts of f.L) crack(g, pts, k, 2.4, a, f.kind === 'gold' ? GOLD[2] : f.kind === 'ice' ? ICE[2] : null); },
  fin_odnLink(g, f, A, u, w, ground) { if (!ground || !f.pts || f.pts.length < 2) return; const P = PAL[f.kind] || EARTH, k = ease(cl(A / 0.3)), a = fade(A, f, 0.5);
    if (f.kind === 'glass') { for (let i = 0; i < f.pts.length - 1; i++) { const [x1, y1] = f.pts[i], [x2, y2] = f.pts[i + 1]; for (let j = 0; j < 3; j++) { const q = (j + 0.5) / 3, x = lerp(x1, x2, q), y = lerp(y1, y2, q); FX.shard(g, x, y, rnd(i * 3 + j) * TAU, 4, 1.2, GLASS, a * 0.9); } } return; }
    f.L ||= (() => { const o = []; for (let i = 0; i < f.pts.length - 1; i++) { const [x1, y1] = f.pts[i], [x2, y2] = f.pts[i + 1], m = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4)); for (let j = 0; j < m; j++) o.push([lerp(x1, x2, j / m) + (rnd(i * 9 + j) - 0.5) * 2.5, lerp(y1, y2, j / m) + (rnd(i * 7 + j) - 0.5) * 2]); } o.push(f.pts[f.pts.length - 1]); return o; })();
    crack(g, f.L, k, 2.6, a, f.glow ? '#ff9040' : null); },
  fin_odnShellSpikes(g, f, A, u, w, ground) { if (ground) return; const p = w.player, a = fade(A, f, 0.3); for (let i = 0; i < 5; i++) { const an = Math.PI + 0.3 + i * 0.6 + A * 14; spike(g, p.x + Math.cos(an) * 8, p.y - 8 + Math.sin(an) * 6, 5, Math.cos(an), BONE, a, 1.5); } },
  fin_odnShell(g, f, A, u, w, ground) { const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), a = fade(A, f, 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(x, y + 3, 16, 3, s, 0.4), '#000000', 0.35 * a, 1.3); return; }
    if (k >= 1) { this.finOnce(f, 'e', () => { this.finChips(x, y - 10, EARTH, 14, 110, 50); sfx('hitHeavy', { vol: 0.6, rate: 0.7 }); }); return; }
    const rot = A * 18, Y = y - 14; FX.outl(g, blobPts(x, Y, 15, 9, 1, 0.85), ['#1a120a', '#8a6a3a', '#d0b070'], a);
    for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6, c = Math.cos(an); if (c < -0.2) continue; FX.outl(g, blobPts(x + c * 9, Y + Math.sin(an) * 4, 3.5, i, 1, 0.8), ['#2a1a0a', '#5a4020', '#a08050'], a); spike(g, x + c * 12, Y - 8 + Math.sin(an) * 3, 4, c, BONE, a, 1.5); }
    if (Math.random() < 0.5) this.parts.push({ x: x - (f.x2 - f.x) / Math.hypot(f.x2 - f.x, f.y2 - f.y || 1) * 12, y: y + 2, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.4, max: 0.4, color: EARTH[1], g: 80, size: 1 }); },
  fin_odnPillar(g, f, A, u, w, ground) { const rise = ease(cl(A / 0.12)), fall = cl((A - f.stand) / 0.35), h = f.h * rise * (1 - fall * 0.8), wd = 6 * (f.wide || 1);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, wd + 4, f.seed, s, 0.5), EARTH[0], 0.6 * (1 - fall), 1.3); return; }
    this.finOnce(f, 'u', () => { this.finChips(f.x, f.y - 4, ROCK, 6, 60, 80); sfx('crack', { vol: 0.35, rate: 1.2 }); });
    if (fall > 0) this.finOnce(f, 'f', () => this.finChips(f.x, f.y - f.h * 0.5, ROCK, 10, 70, 40));
    if (fall >= 1) return; const top = f.y - h, a = 1 - fall;
    FX.outl(g, [[f.x - wd, f.y + 1], [f.x - wd + 1, top + 4], [f.x - wd * 0.3, top], [f.x + wd * 0.5, top + 2], [f.x + wd, top + 6], [f.x + wd - 1, f.y + 1]], ROCK, a);
    for (let i = 1; i < 4; i++) { g.fillStyle = hexA(ROCK[0], a * 0.7); g.fillRect(R(f.x - wd + 2 + rnd(f.seed + i) * (wd * 2 - 4)), R(lerp(top + 4, f.y, i / 4)), 2, 1); } },
  fin_odnCrater(g, f, A, u, w, ground) { if (!ground) return; const k = ease(cl(A / 0.15)), a = fade(A, f, 0.6);
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s, 0.5), '#0a0604', a * 0.7, 1.3); ditherShape(g, (s) => blobPts(f.x, f.y - 1, f.r * 0.6 * k, f.seed + 3, s, 0.45), EARTH[0], a, 1.2);
    for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + f.seed; rock(g, f.x + Math.cos(an) * f.r * k, f.y + Math.sin(an) * f.r * 0.5 * k, 2, i, EARTH, a); }
    this.finOnce(f, 'c', () => this.addDecal?.('crater', f.x, f.y, f.r * 0.6, 4)); },
  // ── 이빨 · 발톱 · 피 ──
  fin_odnBiteMark(g, f, A, u, w, ground) { if (ground) return; if (!follow(f, w)) return; const P = PAL[f.kind] || BLOOD, k = ease(cl(A / 0.1)), a = fade(A, f, 0.3), s = f.big ? 1.6 : 1, gap = 6 * s * (1 - k);
    for (let i = -2; i <= 2; i++) { tooth(g, f.x + i * 3 * s, f.y - 14 - gap, 1, 4 * s, a); tooth(g, f.x + i * 3 * s + 1.5, f.y - 4 + gap, -1, 4 * s, a); }
    if (k >= 1) this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 8, P, f.big ? 8 : 4, 60, 30, f.kind === 'ice'));
    if (f.kind === 'ice' && A > 0.55) { const q = cl((A - 0.55) / 0.15); for (let i = 0; i < 4; i++) FX.shard(g, f.x, f.y - 9, i * TAU / 4 + 0.4, 9 * q, 2, ICE, a); } },
  fin_odnFang(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = cl(A / 0.22), y = lerp(f.y - 50, f.y - 6, k * k), a = fade(A, f, 0.4);
    if (k < 1) { FX.shard(g, f.x, y, Math.PI / 2, 18, 4, ICE, a); return; } this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 6, ICE, 12, 100, 40, true); sfx('freeze', { vol: 0.5 }); });
    for (let i = 0; i < 5; i++) spike(g, f.x + (i - 2) * 5, f.y + 2, 8 - Math.abs(i - 2) * 2, (i - 2) * 0.5, ICE, a, 2); },
  fin_odnSpikes(g, f, A, u, w, ground) { if (ground || !f.pts?.length) return; const P = PAL[f.kind] || ICE, a = fade(A, f, 0.35), base = f.small ? 6 : 12;
    f.pts.forEach(([x, y], i) => { const k = ease(cl((A - f.at - i * f.gap) / 0.1)); if (k <= 0) return; this.finOnce(f, 's' + i, () => this.finChips(x, y - 3, P, 4, 40, 60, f.kind === 'ice'));
      if (f.kind === 'rock') { rock(g, x, y - base * 0.4 * k, 4 * k, i, ROCK, a); rock(g, x + 4, y - 1, 2.5 * k, i + 3, ROCK, a); }
      else { spike(g, x, y, base * k, (rnd(i) - 0.5), P, a, 2.5); spike(g, x + 4, y + 1, base * 0.55 * k, 0.5, P, a, 1.5); } }); },
  fin_odnClaws(g, f, A, u, w, ground) { const P = PAL[f.kind] || BLOOD; if (!!f.ground !== ground) return; if (!f.ground) follow(f, w);
    const k = ease(cl(A / 0.08)), a = f.stay ? fade(A, f, 0.3) : 1 - cl((A - 0.12) / 0.3), L = f.big ? 16 : 10;
    if (A < 0.05) this.finOnce(f, 's', () => sfx('swing', { vol: 0.3, rate: 1.6 }));
    claw3(g, f.x, f.ground ? f.y : f.y - 9, f.ang, L, k, f.ground ? ['#0a0604', '#2a1a0c', EARTH[1]] : P, a, f.big ? 2.8 : 2); },
  fin_odnTear(g, f, A, u, w, ground) { if (ground) return; follow(f, w); this.finOnce(f, 't', () => { this.finChips(f.x, f.y - 8, BLOOD, 10, 90, 40); this.addDecal?.('blood', f.x, f.y + 2, 7, 4); sfx('hitHeavy', { vol: 0.35, rate: 1.5 }); });
    const k = cl(A / 0.2), a = fade(A, f, 0.4); for (let i = 0; i < 2; i++) FX.shard(g, f.x - 3 + i * 6, f.y - 9, Math.PI / 2 + (i ? 0.4 : -0.4), 10 * (0.5 + k * 0.5), 2.2, BLOOD, a); },
  fin_odnDrag(g, f, A, u, w, ground) { if (!ground) return; const k = ease(cl(A / 0.35)), a = fade(A, f, 0.5); for (let j = -1; j <= 1; j++) { const pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6 * k; pts.push([lerp(f.x, f.x2, q) + j * 3, lerp(f.y, f.y2, q) + 3 + j]); } crack(g, pts, 1, 1.4, a * 0.8, null); } },
  fin_odnJaw(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = A < f.at ? ease(A / f.at) * 0.35 : 0.35 + cl((A - f.at) / 0.07) * 0.65, a = fade(A, f, 0.3), gap = 26 * (1 - k), W2 = 30;
    for (const s of [-1, 1]) { const by = f.y - 8 + s * gap; FX.outl(g, [[f.x - W2, by + s * 2], [f.x - W2 + 4, by - s * 6], [f.x + W2 - 4, by - s * 6], [f.x + W2, by + s * 2]].map(([x, y]) => [x, y]), BLOOD, a); for (let i = 0; i < 8; i++) tooth(g, f.x - W2 + 4 + i * (W2 * 2 - 8) / 7, by, -s, 6 + (i % 2) * 3, a); }
    if (A >= f.at + 0.07) this.finOnce(f, 'c', () => { this.finChips(f.x, f.y - 8, BLOOD, 18, 130, 40); this.addDecal?.('blood', f.x, f.y + 2, 12, 4); sfx('hitHeavy', { vol: 0.6, rate: 0.8 }); }); },
  fin_odnBigClaw(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.4);
    if (A < f.at) { for (let i = 0; i < 4; i++) { const q = A / f.at, an = i * Math.PI / 2 + Math.PI / 4; claw3(g, f.x + Math.cos(an) * 40 * (1 - q), f.y - 9 + Math.sin(an) * 26 * (1 - q), an + Math.PI / 2, 7, 1, BLOOD, 0.6 + q * 0.4); } return; }
    const k = ease(cl((A - f.at) / 0.08)); this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 9, BLOOD, 20, 140, 40); this.addDecal?.('blood', f.x, f.y + 2, 12, 4); sfx('swing', { vol: 0.6, rate: 0.8 }); });
    claw3(g, f.x, f.y - 9, 0.8, 26, k, BLOOD, a, 3.4); claw3(g, f.x, f.y - 9, -0.8, 26, k, BLOOD, a, 3.4); },
  // 잔상 (서리 늑대 · 잔영 랩터 · 뿔 들이받기 — 내 종족 그림에 색만)
  fin_odnGhost(g, f, A, u, w, ground) { if (ground) return; const hold = f.hold || 0, k = cl((A - hold) / f.ft), x = lerp(f.x, f.x2, ease(k)), y = lerp(f.y, f.y2, ease(k)) - Math.sin(Math.PI * k) * (f.arc || 0), flip = f.x2 < f.x;
    const im = raceImg(w, k > 0 && k < 1 ? 'run' : 'idle', R(A * 12), TINT[f.kind] || TINT.raptor, flip); const a = Math.min(cl(A / 0.08), fade(A, f, 0.3)) * 0.85; if (!im) return;
    if (k > 0 && k < 1) for (let i = 1; i <= 3; i++) { g.save(); g.globalAlpha = a * 0.25 / i; g.drawImage(im, R(lerp(f.x, f.x2, ease(Math.max(0, k - i * 0.12))) - im.width / 2), R(lerp(f.y, f.y2, ease(Math.max(0, k - i * 0.12))) - im.height + 2)); g.restore(); }
    g.save(); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore();
    if (f.kind === 'frost' && Math.random() < 0.3) this.parts.push({ x, y: y - 6, vx: 0, vy: -10, t: 0.4, max: 0.4, color: ICE[2], g: -4, size: 1 }); },
  // ── 얼음 · 눈 ──
  fin_odnTrail(g, f, A, u, w, ground) { if (!ground || !f.pts || f.pts.length < 2) return; const P = PAL[f.kind] || ICE, a = fade(A, f, 0.6) * 0.8, n = Math.max(2, R(f.pts.length * cl(A / (f.ft || 0.2))));
    for (let i = 0; i < n && i < f.pts.length; i++) { const [x, y] = f.pts[i]; ditherShape(g, (s) => blobPts(x, y, 8, i * 3 + 1, s, 0.45), P[f.kind === 'snow' ? 2 : 1], a * 0.7, 1.3); if (f.kind === 'snow') { g.fillStyle = hexA(ICE[1], a); g.fillRect(R(x - 3 + rnd(i) * 6), R(y), 1, 1); } } },
  fin_odnIceBlock(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.2)), a = fade(A, f, 0.4);
    if (A < f.at) { for (let i = 0; i < 6; i++) spike(g, f.x + (i - 2.5) * 6, f.y + 2 + (i % 2) * 2, (10 + (i % 3) * 5) * k, (i - 2.5) * 0.25, ICE, 0.9, 3); FX.glint(g, f.x + Math.sin(A * 4) * 8, f.y - 14, 2, ICE[2], 0.8); return; }
    this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, ICE, 18, 120, 50, true); sfx('freeze', { vol: 0.6, rate: 0.7 }); }); const q = cl((A - f.at) / 0.4);
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; FX.shard(g, f.x + Math.cos(an) * 30 * q, f.y - 8 + Math.sin(an) * 18 * q, an, 7, 2, ICE, a); } },
  fin_odnFall(g, f, A, u, w, ground) { const k = cl(A / f.ft), P = PAL[f.kind] || ROCK, a = fade(A, f, 0.4), y = f.y - f.h * (1 - k * k);
    if (ground) { if (k < 1) ditherShape(g, (s) => blobPts(f.x, f.y + 1, (f.kind === 'king' ? 20 : 9) * (0.4 + k * 0.6), 3, s, 0.45), '#000000', 0.3, 1.3); return; }
    if (k >= 1) { this.finOnce(f, 'l', () => { this.finChips(f.x, f.y - 4, P, f.kind === 'king' ? 22 : 12, 120, 60, f.kind === 'snow'); this.shake = Math.max(this.shake, f.kind === 'king' ? 6 : 3); sfx(f.kind === 'snow' ? 'freeze' : 'hitHeavy', { vol: 0.5, rate: 0.8 }); });
      if (f.kind === 'snow') for (let i = 0; i < 6; i++) { const q = cl((A - f.ft) / 0.4), an = i / 6 * TAU; glob(g, f.x + Math.cos(an) * 20 * q, f.y - 4 + Math.sin(an) * 10 * q, 2.5 * (1 - q) + 0.5, ICE, a, i); } return; }
    if (f.kind === 'snow') { glob(g, f.x, y, 8, ['#4a7090', '#e8f4ff', '#ffffff'], 1, 5); for (let i = 1; i < 5; i++) { g.fillStyle = hexA(ICE[2], 0.5 / i); g.fillRect(R(f.x - 3 + i), R(y - 8 - i * 6), 1, 2); } }
    else if (f.kind === 'rock') { rock(g, f.x, y, 10, A * 3, ROCK); for (let i = 1; i < 4; i++) { g.fillStyle = hexA(EARTH[1], 0.5 / i); g.fillRect(R(f.x - 4 + i * 2), R(y - 10 - i * 6), 1, 2); } }
    else { const sq = 1 + Math.sin(k * Math.PI) * 0.1; FX.outl(g, blobPts(f.x, y, 18 * sq, 11, 1, 0.75), SLIME, 0.95); for (let i = 0; i < 3; i++) FX.outl(g, [[f.x - 8 + i * 6, y - 12], [f.x - 6 + i * 6, y - 20], [f.x - 4 + i * 6, y - 12]], GOLD, 1); } },
  // ── 산호 · 물 ──
  fin_odnCoral(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / f.at)), a = fade(A, f, 0.3);
    if (A < f.at) { for (let i = 0; i < 3; i++) { const bx = f.x - 4 + i * 4, pts = [[bx, f.y - 4]]; for (let j = 1; j <= 3; j++) pts.push([bx + Math.sin(j + i) * 2, f.y - 4 - j * 3 * k]); stampLine(g, pts, (q) => 1.6 * (1 - q * 0.5), CORAL, a); } return; }
    this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, CORAL, 10, 90, 40); sfx('crack', { vol: 0.35, rate: 1.6 }); }); const q = cl((A - f.at) / 0.3); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; FX.shard(g, f.x + Math.cos(an) * 14 * q, f.y - 8 + Math.sin(an) * 9 * q, an, 5, 1.5, CORAL, a); } },
  fin_odnCoralBed(g, f, A, u, w, ground) { const k = ease(cl(A / 0.3)), a = fade(A, f, 0.5);
    for (const [x, y] of f.pts) { if (ground) { ditherShape(g, (s) => blobPts(x, y, 9 * k, x, s, 0.45), WATER[0], a * 0.5, 1.3); continue; }
      for (let b = 0; b < 3; b++) { const pts = [[x + (b - 1) * 3, y]]; for (let j = 1; j <= 4; j++) pts.push([x + (b - 1) * (3 + j * 1.5) + Math.sin(A * 2 + j + b) * 0.8, y - j * 4.5 * k]); stampLine(g, pts, (q) => 2 * (1 - q * 0.6), CORAL, a); g.fillStyle = hexA(CORAL[2], a); g.fillRect(R(pts[4][0]), R(pts[4][1]), 1, 1); } }
    if (!ground && Math.random() < 0.2) { const [x, y] = f.pts[(Math.random() * f.pts.length) | 0] || [0, 0]; this.parts.push({ x, y: y - 10, vx: 0, vy: -12, t: 0.6, max: 0.6, color: WATER[2], g: -4, size: 1 }); } },
  fin_odnSplash(g, f, A, u, w, ground) { const q = ease(cl(A / 0.5)), a = fade(A, f, 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * q, f.seed, s, 0.5), WATER[1], a * 0.35, 1.3); return; }
    this.finOnce(f, 's', () => { for (let i = 0; i < 18; i++) { const an = i / 18 * TAU; this.parts.push({ x: f.x, y: f.y - 6, vx: Math.cos(an) * 110, vy: Math.sin(an) * 50 - 60, t: 0.6, max: 0.6, color: WATER[1 + (i % 2)], g: 220, size: 1 }); } sfx('step', { vol: 0.4, rate: 0.7 }); });
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + f.seed; drop2(g, f.x + Math.cos(an) * f.r * q, f.y + Math.sin(an) * f.r * 0.5 * q - Math.sin(Math.PI * q) * 12, a); } },
  // ── 씹기 ──
  fin_odnMimic(g, f, A, u, w, ground) { const rise = ease(cl(A / f.at)), a = fade(A, f, 0.35), chewK = A > f.at ? Math.abs(Math.sin((A - f.at) / f.chew * Math.PI * 4)) : 1, W2 = 26, base = f.y + 2;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, base, 30 * rise, 4, s, 0.4), '#0a0604', 0.6 * a, 1.3); return; }
    const H = 20 * rise, open = H * 0.8 * chewK;
    FX.outl(g, [[f.x - W2, base], [f.x - W2, base - H * 0.5], [f.x + W2, base - H * 0.5], [f.x + W2, base]], ['#1a0c06', '#7a4420', '#c0884a'], a); // 아래턱 상자
    FX.outl(g, [[f.x - W2, base - H * 0.5 - open], [f.x - W2 + 2, base - H * 0.5 - open - 10], [f.x + W2 - 2, base - H * 0.5 - open - 10], [f.x + W2, base - H * 0.5 - open]], ['#1a0c06', '#7a4420', '#c0884a'], a); // 뚜껑
    for (let i = 0; i < 9; i++) { const x = f.x - W2 + 3 + i * (W2 * 2 - 6) / 8; tooth(g, x, base - H * 0.5 - open, 1, 4, a); tooth(g, x + 1, base - H * 0.5, -1, 3, a); }
    g.fillStyle = hexA(GOLD[1], a); g.fillRect(R(f.x - 2), R(base - H * 0.5 - open - 6), 4, 3);
    if (A > f.at && A < f.at + f.chew) { this.finOnce(f, 'c' + R((A - f.at) * 4), () => { this.finChips(f.x, base - 10, BLOOD, 4, 60, 40); sfx('hitArmor', { vol: 0.3, rate: 0.9 }); }); } },
  fin_odnFluff(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.5); for (let i = 0; i < 5; i++) { const an = A * 1.5 + i * 1.3, x = f.x + Math.cos(an) * 8, y = f.y - 12 + Math.sin(an * 1.3) * 4 - A * 6; ditherShape(g, (s) => blobPts(x, y, 2.5, i, s, 0.8), CLOUD[2], a * 0.9, 1.4); } },
  fin_odnCloud(g, f, A, u, w, ground) { const a = Math.min(cl(A / 0.3), fade(A, f, 0.5)), cy = f.y - 50, P = f.storm ? ['#20222e', '#5a5e70', '#9aa0b8'] : CLOUD;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, f.r, f.seed, s, 0.4), '#000000', 0.18 * a, 1.3); return; }
    for (let i = 0; i < 6; i++) { const x = f.x - f.r * 0.7 + i * f.r * 0.28, y = cy + Math.sin(i * 1.7) * 3; ditherShape(g, (s) => blobPts(x, y, 9 + (i % 2) * 3, f.seed + i, s, 0.7), P[1], a * 0.9, 1.3); ditherShape(g, (s) => blobPts(x - 2, y - 3, 5, f.seed + i + 9, s, 0.7), P[2], a * 0.6, 1.2); }
    for (let i = 0; i < 18; i++) { const q = (A * 2 + rnd(i)) % 1, x = f.x - f.r * 0.8 + rnd(i * 3) * f.r * 1.6, y = cy + 6 + q * 46; g.fillStyle = hexA(WATER[2], a * 0.7); g.fillRect(R(x - q * 2), R(y), 1, 2); } },
  fin_odnBolt(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = 1 - cl((A - 0.12) / 0.25); this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 4, ['#202040', '#a0c8ff', '#ffffff'], 8, 80, 40, true); sfx('crack', { vol: 0.5, rate: 1.4 }); });
    const pts = [[f.x + (rnd(f.seed) - 0.5) * 20, f.y - 50]]; for (let i = 1; i <= 7; i++) pts.push([lerp(pts[0][0], f.x, i / 7) + (i < 7 ? (rnd(f.seed * 3 + i) - 0.5) * 10 : 0), lerp(f.y - 50, f.y - 4, i / 7)]); stampLine(g, pts, () => 1.4, ['#202060', '#9ac0ff', '#ffffff'], a); },
  // ── 유리 ──
  fin_odnGlassBurst(g, f, A, u, w, ground) { if (ground) return; const q = ease(cl(A / 0.4)), a = fade(A, f, 0.35); this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.5, rate: 1.6 }); this.finChips(f.x, f.y - 8, GLASS, 12, 100, 40); });
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + f.seed; FX.shard(g, f.x + Math.cos(an) * 34 * q, f.y - 8 + Math.sin(an) * 20 * q, an + A * 6, 6, 1.8, GLASS, a); } },
  fin_odnGlassSpike(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.1)), a = fade(A, f, 0.35); this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 8, GLASS, 8, 70, 60); sfx('freeze', { vol: 0.4, rate: 1.9 }); });
    spike(g, f.x, f.y, 24 * k, f.lean * 0.8, GLASS, a, 3); spike(g, f.x + 4, f.y + 1, 12 * k, f.lean * 0.4 + 0.3, GLASS, a, 2); FX.glint(g, f.x + f.lean * 6, f.y - 18 * k, 2, '#ffffff', a); },
  fin_odnPanes(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.25)), a = fade(A, f, 0.4);
    if (A < f.at + 0.05) for (const [x, y] of f.pts) { const h = 22 * k; FX.outl(g, [[x - 5, y], [x - 6, y - h * 0.8], [x - 1, y - h], [x + 5, y - h * 0.85], [x + 5, y]], GLASS, 0.85); const sh = (A * 3 + x * 0.1) % 1; g.fillStyle = hexA('#ffffff', 0.8); g.fillRect(R(x - 4 + sh * 8), R(y - h * 0.7), 1, R(h * 0.4)); }
    else { this.finOnce(f, 'b', () => { for (const [x, y] of f.pts) this.finChips(x, y - 10, GLASS, 8, 90, 40); sfx('freeze', { vol: 0.6, rate: 1.3 }); }); const q = cl((A - f.at) / 0.4); for (const [x, y] of f.pts) for (let i = 0; i < 4; i++) FX.shard(g, x + (rnd(i + x) - 0.5) * 16 * q, y - 10 + q * 8, rnd(i * 2 + y) * TAU, 5, 1.6, GLASS, a); } },
  // ── 톱니 ──
  fin_odnGear(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3); gear(g, f.x + 6, f.y - 12, 4, A * (A > f.at ? 30 : 4), a, METAL, 6);
    if (A > f.at) this.finOnce(f, 'g', () => { this.finChips(f.x, f.y - 8, ['#3a1a04', '#ff9a30', '#fff0a0'], 8, 80, 30, true); sfx('hitArmor', { vol: 0.35, rate: 1.4 }); }); },
  fin_odnVent(g, f, A, u, w, ground) { const k = ease(cl(A / 0.2)), a = fade(A, f, 0.5);
    if (ground) { f.L ||= [0, 1, 2].map((i) => { const o = []; for (let j = 0; j <= 10; j++) { const an = i * 2.1 + j * 0.25; o.push([f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.6]); } return o; }); for (const pts of f.L) crack(g, pts, k, 2, a, '#ff9040'); return; }
    if (Math.random() < 0.3 * a) { const L = f.L?.[(Math.random() * 3) | 0]; const q = L?.[(Math.random() * L.length) | 0]; if (q) this.parts.push({ x: q[0], y: q[1], vx: (Math.random() - 0.5) * 6, vy: -24, t: 0.7, max: 0.7, color: '#e8e8f0', g: -8, size: 1 + (Math.random() < 0.3 ? 1 : 0) }); } },
  fin_odnBigGear(g, f, A, u, w, ground) { const rise = ease(cl(A / 0.2)), a = fade(A, f, 0.4);
    if (!ground) return; gear(g, f.x, f.y, f.r * rise, A * 7, a, METAL, 12); gear(g, f.x, f.y, f.r * 0.55 * rise, -A * 10, a, ['#1a1208', '#a07838', '#f0d08a'], 8);
    if (Math.random() < 0.5) { const an = Math.random() * TAU; this.parts.push({ x: f.x + Math.cos(an) * f.r, y: f.y + Math.sin(an) * f.r * 0.6, vx: -Math.sin(an) * 80, vy: Math.cos(an) * 30 - 30, t: 0.3, max: 0.3, color: '#ffb040', g: 200, size: 1, glow: true }); }
    this.finOnce(f, 's', () => sfx('windup', { vol: 0.5, rate: 0.7 })); },
  // ── 먹 · 종이 ──
  fin_odnHoles(g, f, A, u, w, ground) { if (ground) return; if (!follow(f, w)) return; const a = fade(A, f, 0.4); for (let i = 0; i < Math.min(5, f.i + 1); i++) { const x = f.x - 6 + rnd(i * 3) * 12, y = f.y - 16 + rnd(i * 7) * 12; FX.outl(g, blobPts(x, y, 1.8, i, 1, 0.8), [PAPER[1], INK[0], INK[1]], a, false); } },
  fin_odnPaper(g, f, A, u, w, ground) { if (!ground) return; const a = fade(A, f, 0.5), k = ease(cl(A / 0.4)); ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s, 0.5), INK[0], a * 0.5, 1.4);
    for (let i = 0; i < 16; i++) { const an = rnd(f.seed + i) * TAU, d = rnd(i * 5) * f.r * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; FX.outl(g, [[x - 2, y - 1], [x + 2, y - 1.5], [x + 1.5, y + 1], [x - 1.5, y + 1]], PAPER, a, false); g.fillStyle = hexA(INK[1], a); g.fillRect(R(x - 1), R(y), 2, 1); } },
  fin_odnBook(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = A < f.at ? ease(A / f.at) : 1, slam = cl((A - f.at + 0.08) / 0.08), a = fade(A, f, 0.35), cy = f.y - 10 - (1 - k) * 30, open = 1 - slam;
    for (const s of [-1, 1]) { const an = -Math.PI / 2 + s * (0.2 + open * 1.2), ex = f.x + Math.cos(an) * 26 * s * -1, x2 = f.x + s * 26 * Math.cos(open * 1.2), y2 = cy - 14 * Math.sin(open * 1.2) ; FX.outl(g, [[f.x, cy + 8], [f.x, cy - 8], [x2, y2 - 8], [x2, y2 + 8]], ['#1a0c10', '#6a2030', '#a8505a'], a, false); if (open > 0.2) FX.outl(g, [[f.x, cy + 6], [f.x, cy - 6], [lerp(f.x, x2, 0.9), y2 - 6], [lerp(f.x, x2, 0.9), y2 + 6]], PAPER, a, false); void ex; }
    if (slam >= 1) this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, INK, 16, 120, 40); this.addDecal?.('soot', f.x, f.y + 2, 12, 4); this.shake = Math.max(this.shake, 4); sfx('hitHeavy', { vol: 0.6, rate: 1.1 }); }); },
  // ── 점액 왕 · 바람 · 꼬리 · 뿔 ──
  fin_odnWobble(g, f, A, u, w, ground) { if (!ground) return; const a = 1 - cl(A / f.max); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU, q = cl(A / 0.4), d = f.r * q, b = Math.sin((A * 14) - i) * 3 * a; ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5 - b, 4, i, s, 0.6), SLIME[1], a * 0.7, 1.3); } },
  fin_odnStreaks(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.15)), a = fade(A, f, 0.35), dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    for (let j = 0; j < (f.n || 1) * 3; j++) { const o = (j - ((f.n || 1) * 3 - 1) / 2) * 3, pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * k; pts.push([f.x + dx * q + nx * (o + Math.sin(q * 6 + j) * 1.5), f.y + dy * q + ny * (o + Math.sin(q * 6 + j) * 1.5)]); }
      for (let i = 0; i < pts.length - 1; i++) { if ((i + j) % 3 === 2) continue; const [x1, y1] = pts[i]; g.fillStyle = hexA(WIND[1 + (j % 2)], a * (0.5 + i / 16)); g.fillRect(R(x1), R(y1), 2, 1); } } },
  fin_odnGust(g, f, A, u, w, ground) { if (ground) return; const q = ease(cl(A / 0.35)), a = fade(A, f, 0.35); this.finOnce(f, 's', () => sfx('dash', { vol: 0.4, rate: 1.4 }));
    for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + f.seed, d0 = 6 + q * 30, L = 8 + rnd(i) * 6; for (let j = 0; j < L; j += 1.5) { const d = d0 + j, b = an + j * 0.04; g.fillStyle = hexA(WIND[j < L * 0.5 ? 2 : 1], a * (1 - j / L)); g.fillRect(R(f.x + Math.cos(b) * d), R(f.y - 6 + Math.sin(b) * d * 0.55), 1, 1); } }
    for (let i = 0; i < 4; i++) { const an = i * 1.6 + f.seed + A * 4; FX.outl(g, [[f.x + Math.cos(an) * 20 * q, f.y - 8 + Math.sin(an) * 10 * q], [f.x + Math.cos(an) * 20 * q + 3, f.y - 10 + Math.sin(an) * 10 * q], [f.x + Math.cos(an) * 20 * q + 1, f.y - 6 + Math.sin(an) * 10 * q]], ['#1a3a10', '#6ab048', '#c0f090'], a); } },
  fin_odnTailArc(g, f, A, u, w, ground) { const a = fade(A, f, 0.5);
    if (ground) { if (A < f.at) return; f.L ||= Array.from({ length: 9 }, (_, i) => { const an = f.ang - 1.6 + i * 0.4; return crackPts(f.x + Math.cos(an) * 20, f.y + Math.sin(an) * 14 + 3, an, f.r * 0.7, f.seed + i, 5); }); for (const p of f.L) crack(g, p, ease(cl((A - f.at) / 0.2)), 2.6, a, null); return; }
    if (A > f.at + 0.25) return; const k = ease(cl(A / f.at)), sw = f.ang - 1.8 + k * 3.6;
    const pts = []; for (let i = 0; i <= 10; i++) { const q = i / 10, an = sw - (1 - q) * 0.9; pts.push([f.x + Math.cos(an) * f.r * (0.2 + q * 0.8), f.y - 4 + Math.sin(an) * f.r * 0.55 * (0.2 + q * 0.8)]); }
    stampLine(g, pts, (q) => 6 * (1 - q * 0.8), ['#1a1408', '#5a7a30', '#a8c060'], 0.95); for (let i = 3; i <= 9; i += 2) spike(g, pts[i][0], pts[i][1] - 2, 5, 0, BONE, 0.95, 1.5);
    if (A >= f.at) this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, EARTH, 20, 140, 60); this.shake = Math.max(this.shake, 5); sfx('hitHeavy', { vol: 0.7, rate: 0.6 }); }); },
  fin_odnHorn(g, f, A, u, w, ground) { if (ground) return; if (!follow(f, w)) return; this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 10, BLOOD, 8, 80, 50); this.addDecal?.('blood', f.x, f.y + 2, 6, 4); });
    const a = fade(A, f, 0.4); for (const dx of [-3, 3]) { FX.outl(g, blobPts(f.x + dx, f.y - 10, 1.6, dx, 1, 1), BLOOD, a, false); if (A < 0.4) { g.fillStyle = hexA(BLOOD[1], a); g.fillRect(R(f.x + dx), R(f.y - 8 + A * 20), 1, 1); } } },
  fin_odnStoneHorns(g, f, A, u, w, ground) { const k = A < f.at ? ease(A / f.at) * 0.25 : 0.25 + ease(cl((A - f.at) / 0.1)) * 0.75, out = cl((A - f.max + 0.4) / 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 26, 6, s, 0.45), EARTH[0], 0.6 * (1 - out), 1.3); return; }
    if (A >= f.at) this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 10, ROCK, 18, 120, 90); sfx('crack', { vol: 0.7, rate: 0.6 }); });
    for (const s of [-1, 1]) { const bx = f.x + s * 12, h = 44 * k * (1 - out * 0.9), pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push([bx + s * -12 * q * q, f.y + 2 - h * q]); }
      if (h > 2) { stampLine(g, pts, (q) => 7 * (1 - q * 0.85), ['#1a1814', '#8a8070', '#d8d0bc'], 1); for (let i = 1; i < 4; i++) { g.fillStyle = hexA('#1a1814', 0.8); g.fillRect(R(pts[i * 2][0] - 2), R(pts[i * 2][1]), 4, 1); } } } },
};
function drop2(g, x, y, a) { FX.outl(g, [[x, y - 3], [x + 1.6, y], [x, y + 1.4], [x - 1.6, y]], WATER, a, false); }

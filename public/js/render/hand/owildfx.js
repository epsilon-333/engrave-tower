// 야생 · 각인 독창 스킬 핵 단계 그림 (sim/hand/owild.js 의 사건 { t: 'fin', s: 'owl…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 용암 덩이 · 굳은 껍질 · 얼음 조각 · 물방울 · 물마루 · 바위 · 돌 손 · 유리 · 빛 조각 · 혀 · 촉수 · 포자 · 버섯 · 균사 · 불씨 · 점액 · 먹 · 해골 (맨 원 · 빛기둥 · 회오리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const LAVA = ['#2a0804', '#e0501a', '#ffd060'], CRUST = ['#140c08', '#3a2a22', '#6a5040'], ICE = ['#0e2a40', '#7ac8f0', '#eaffff'], WATER = ['#0a2a48', '#4a9ad8', '#d8f4ff'];
const ROCK = ['#1a1814', '#6a6458', '#b0a894'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], GLASS = ['#1a3040', '#9ad8e8', '#ffffff'], LIGHT = ['#5a4010', '#f0d060', '#fffbe0'];
const POISON = ['#1a2808', '#78b028', '#d8f080'], SLIME = ['#10240a', '#5ab830', '#c8f878'], INK = ['#040308', '#1c1424', '#5a4470'], BONE = ['#2a2418', '#c8bc98', '#fffae8'];
const FIRE = ['#3a0a04', '#f06018', '#ffe080'], SPORE = ['#2a1a30', '#b088c0', '#f0e0f8'], FLESH = ['#3a0e18', '#d86a80', '#ffc0c8'], JELLY = ['#2a1040', '#b080e0', '#f0e0ff'], METAL = ['#16161e', '#8a90a0', '#eef2ff'];
const SOUL = ['#0a2a2a', '#58e0c8', '#e0fff8'], SHROOM = ['#3a0a10', '#c83040', '#ffe0d0'], STEM = ['#3a3020', '#e8dcc0', '#fffaf0'];
const PAL = { lava: LAVA, ice: ICE, icicle: ICE, snow: ICE, water: WATER, rain: WATER, rock: ROCK, statue: ROCK, earth: EARTH, glass: GLASS, light: LIGHT, lance: LIGHT, star: LIGHT, crown: ROCK, poison: POISON, venom: POISON, slime: SLIME, bigslime: SLIME, ink: INK, bone: BONE, skull: BONE, fire: FIRE, spark: FIRE, ember: FIRE, spore: SPORE, myc: STEM, chain: METAL, vein: ICE, tongue: FLESH, thread: ICE, tendril: JELLY };
const follow = (f, w, key = 'id') => { const e = f[key] != null ? enemyAt(w, f[key]) : null; if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.7 + rnd(sd + i) * 0.45), y + Math.sin(an) * r * sy * s * (0.7 + rnd(sd * 3 + i) * 0.45)]); } return o; };
function rock(g, x, y, s, rot, P = ROCK, a = 1) { const o = []; for (let i = 0; i < 7; i++) { const an = rot + i / 7 * TAU, d = s * (0.7 + rnd(i * 3.1 + s) * 0.4); o.push([x + Math.cos(an) * d, y + Math.sin(an) * d * 0.8]); } FX.outl(g, o, P, a); }
function glob(g, x, y, r, P, a, sd = 1) { FX.outl(g, blobPts(x, y, r, sd, 1, 0.8), P, a); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - r * 0.35), R(y - r * 0.4), 1, 1); }
// 땅 금 (끝으로 가늘게 · 빛나는 속)
function crack(g, pts, k, wd, a, glow, dark = '#0a0604') {
  if (pts.length < 2) return; const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1 && i < pts.length - 1; i++) { const q = i / (pts.length - 1), ww = Math.max(1, wd * (1 - q * 0.75)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m + Math.sin((i * m + j) * 1.7) * 0.6, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA(dark, a); g.fillRect(R(x - ww / 2), R(y - ww / 2), R(ww), R(ww)); if (glow && (ww > 1.2 || j % 2 === 0)) { g.fillStyle = hexA(glow, a); g.fillRect(R(x), R(y), 1, 1); } } }
}
const spike = (g, x, y, h, lean, P, a, wd = 3) => FX.outl(g, [[x - wd, y], [x - wd * 0.3 + lean * h * 0.15, y - h * 0.6], [x + lean * h * 0.3, y - h], [x + wd * 0.5 + lean * h * 0.1, y - h * 0.45], [x + wd, y], [x, y + 1]], P, a);
// 해골 (위아래 턱 · 눈구멍 둘)
function skull(g, x, y, s, a, P = BONE, open = 0) {
  FX.outl(g, [[x - 4 * s, y], [x - 4.5 * s, y - 4 * s], [x - 2 * s, y - 6.5 * s], [x + 2 * s, y - 6.5 * s], [x + 4.5 * s, y - 4 * s], [x + 4 * s, y], [x + 2 * s, y + 1 * s], [x - 2 * s, y + 1 * s]], P, a, false);
  g.fillStyle = hexA('#100a06', a); g.fillRect(R(x - 3 * s), R(y - 3.5 * s), R(Math.max(1, 2 * s)), R(Math.max(1, 2 * s))); g.fillRect(R(x + 1 * s), R(y - 3.5 * s), R(Math.max(1, 2 * s)), R(Math.max(1, 2 * s)));
  FX.outl(g, [[x - 2.5 * s, y + 1 * s + open], [x + 2.5 * s, y + 1 * s + open], [x + 2 * s, y + 3 * s + open], [x - 2 * s, y + 3 * s + open]], P, a, false);
  g.fillStyle = hexA('#100a06', a); for (let i = -1; i <= 1; i++) g.fillRect(R(x + i * 1.4 * s), R(y + 0.6 * s), 1, R(Math.max(1, 1 + open)));
}
// 버섯 하나 (갓 · 점 · 자루)
function shroom(g, x, y, s, a, P = SHROOM) {
  FX.outl(g, [[x - 1.5 * s, y], [x - 1.2 * s, y - 4 * s], [x + 1.2 * s, y - 4 * s], [x + 1.5 * s, y]], STEM, a, false);
  FX.outl(g, [[x - 5 * s, y - 3.5 * s], [x - 4 * s, y - 6.5 * s], [x - 1.5 * s, y - 8 * s], [x + 1.5 * s, y - 8 * s], [x + 4 * s, y - 6.5 * s], [x + 5 * s, y - 3.5 * s], [x, y - 4.2 * s]], P, a);
  g.fillStyle = hexA('#fff0e8', a); for (const [dx, dy] of [[-2.5, -5.5], [1.5, -6.8], [3, -4.6]]) g.fillRect(R(x + dx * s), R(y + dy * s), R(Math.max(1, s * 0.9)), R(Math.max(1, s * 0.9)));
}

export const OWildFxMethods = {
  // ── 날아가는 것 (출발 · 도착을 따로 · 포물선) ──
  fin_owlFly(g, f, A, u, w, ground) {
    if (ground) return; const e = f.id != null ? enemyAt(w, f.id) : null; if (e) { f.x2 = e.x; f.y2 = e.y; }
    const k = cl(A / f.ft), P = PAL[f.kind] || ROCK;
    if (k >= 1) { this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2 - 6, P, f.kind === 'bigslime' ? 14 : 5, f.kind === 'bigslime' ? 110 : 60, 30, f.kind === 'star' || f.kind === 'spark' || f.kind === 'ember');
      if (f.kind === 'slime' || f.kind === 'bigslime' || f.kind === 'venom') this.addDecal?.('acid', f.x2, f.y2 + 2, f.kind === 'bigslime' ? 12 : 5, 4); if (f.kind === 'lava' || f.kind === 'ember') this.addDecal?.('soot', f.x2, f.y2 + 2, 5, 4);
      sfx(f.kind === 'glass' || f.kind === 'star' ? 'freeze' : f.kind === 'rock' ? 'hitArmor' : 'hit', { vol: 0.25, rate: 1.5 }); }); return; }
    const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 6, k) - Math.sin(Math.PI * k) * (f.arc || 0), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    const tail = (n, col, sp = 1) => { for (let i = 1; i <= n; i++) { const kk = Math.max(0, k - i * 0.04 * sp), X = lerp(f.x, f.x2, kk), Y = lerp(f.y, f.y2 - 6, kk) - Math.sin(Math.PI * kk) * (f.arc || 0); g.fillStyle = hexA(col, 0.7 - i * 0.12); g.fillRect(R(X + Math.sin(i * 3 + A * 20)), R(Y), 1, 1); } };
    switch (f.kind) {
      case 'lava': case 'ember': tail(5, FIRE[1]); glob(g, x, y, f.kind === 'ember' ? 3.4 : 2.6, LAVA, 1, f.x); break;
      case 'spark': tail(4, FIRE[2]); g.fillStyle = hexA(FIRE[2], 1); g.fillRect(R(x) - 1, R(y), 2, 1); g.fillRect(R(x), R(y) - 1, 1, 2); break;
      case 'water': glob(g, x, y, 2, WATER, 1, f.x); tail(3, WATER[2]); break;
      case 'slime': case 'venom': glob(g, x, y, f.kind === 'venom' ? 3.2 : 2.4, f.kind === 'venom' ? POISON : SLIME, 1, f.x); tail(3, (f.kind === 'venom' ? POISON : SLIME)[1]); break;
      case 'bigslime': glob(g, x, y, 7 + Math.sin(A * 18) * 0.8, SLIME, 1, 4); glob(g, x - 3, y - 2, 2.2, SLIME, 0.9, 7); break;
      case 'rock': rock(g, x, y, 3.2, A * 9); break;
      case 'glass': FX.shard(g, x, y, an + A * 14, 7, 1.8, GLASS, 1); break;
      case 'star': tail(6, LIGHT[2], 0.6); FX.glint(g, x, y, 3, LIGHT[2], 1); break;
      case 'spore': { for (let i = 0; i < 5; i++) { const ox = Math.sin(A * 6 + i * 1.3) * 3, oy = Math.cos(A * 5 + i * 2) * 2; g.fillStyle = hexA(SPORE[i % 2 ? 1 : 2], 0.9); g.fillRect(R(x + ox), R(y + oy), 1 + (i === 0), 1); } break; }
      case 'skull': skull(g, x, y + 2, 0.7, 1, BONE, Math.sin(A * 24) > 0 ? 1 : 0); tail(3, SOUL[1]); break;
    }
  },
  // 하늘에서 떨어지는 것 (그림자가 먼저 · 떨어지면 조각)
  fin_owlFall(g, f, A, u, w, ground) {
    const k = cl(A / f.ft), P = PAL[f.kind] || ROCK, s = f.big ? 1.6 : 1;
    if (ground) { if (k < 1) ditherShape(g, (sc) => blobPts(f.x, f.y, (6 + 8 * k) * s, f.x, sc), '#000000', 0.25 + k * 0.25, 1.4); else if (f.kind === 'rain') return; else { const a = fade(A, f, 0.4) * 0.8; ditherShape(g, (sc) => blobPts(f.x, f.y, 10 * s, f.y, sc), (f.kind === 'snow' ? ICE : EARTH)[0], a * 0.6, 1.3); } return; }
    if (k >= 1) { this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 4, f.kind === 'crown' || f.kind === 'statue' ? ROCK : P, f.big ? 18 : f.kind === 'rain' ? 3 : 8, f.big ? 140 : 80, 50); if (f.big) { this.shake = Math.max(this.shake, 5); this.addDecal?.('crater', f.x, f.y, 14, 5); }
      sfx(f.kind === 'rain' ? 'step' : f.big ? 'hitHeavy' : f.kind === 'snow' ? 'freeze' : 'hitArmor', { vol: f.kind === 'rain' ? 0.15 : 0.6, rate: f.kind === 'rain' ? 1.8 : 0.8 }); });
      if (f.kind === 'crown' || f.kind === 'statue') { const q = cl((A - f.ft) / 0.6), a = 1 - q; if (a <= 0) return; for (let i = 0; i < 6; i++) rock(g, f.x + Math.cos(i * 1.1) * (10 + q * 18), f.y - 6 + Math.sin(i * 1.1) * 6 - Math.sin(Math.PI * q) * 10, 4 - q * 2, i, ROCK, a); }
      return; }
    const y = f.y - f.h * (1 - k * k), x = f.x;
    switch (f.kind) {
      case 'snow': rock(g, x, y - 6, 6, A * 3, ICE); g.fillStyle = hexA('#ffffff', 0.9); g.fillRect(R(x - 2), R(y - 9), 2, 1); break;
      case 'rain': g.fillStyle = hexA(WATER[2], 0.9); g.fillRect(R(x), R(y - 8), 1, 4); g.fillStyle = hexA(WATER[1], 0.8); g.fillRect(R(x), R(y - 4), 1, 2); break;
      case 'statue': { // 날개를 접은 가고일 돌상
        const S = 1.6; FX.outl(g, [[x - 6 * S, y], [x - 9 * S, y - 10 * S], [x - 5 * S, y - 18 * S], [x - 2 * S, y - 14 * S], [x, y - 20 * S], [x + 2 * S, y - 14 * S], [x + 5 * S, y - 18 * S], [x + 9 * S, y - 10 * S], [x + 6 * S, y]], ROCK, 1);
        g.fillStyle = hexA('#d84020', 1); g.fillRect(R(x - 2), R(y - 15 * S), 1, 1); g.fillRect(R(x + 1), R(y - 15 * S), 1, 1); break; }
      case 'crown': { // 돌 왕관 (뾰족 끝 다섯)
        const W2 = 22, H = 14, o = [[x - W2, y]]; for (let i = 0; i <= 8; i++) o.push([x - W2 + i * W2 / 4, y - (i % 2 ? H * 0.55 : H) - (i === 4 ? 4 : 0)]); o.push([x + W2, y]); FX.outl(g, o, ROCK, 1);
        for (let i = -2; i <= 2; i++) { g.fillStyle = hexA(i % 2 ? '#a02018' : '#e0b030', 1); g.fillRect(R(x + i * 8), R(y - 5), 2, 2); } break; }
    }
  },
  // 포물선 (용암탄 · 빛 조각 · 빛 창 — stay 면 박혀 남는다)
  fin_owlArc(g, f, A, u, w, ground) {
    if (ground) return; const k = cl(A / f.ft), P = PAL[f.kind] || LIGHT;
    if (k >= 1) { this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2 - 4, P, 5, 60, 30, f.kind !== 'lava'));
      if (f.stay) { const a = fade(A, f, 0.4), an = Math.atan2(f.y2 - f.y, f.x2 - f.x); FX.shard(g, f.x2 - Math.cos(an) * 12, f.y2 - Math.sin(an) * 12 - 2, an, 14, 2.2, LIGHT, a); FX.glint(g, f.x2, f.y2 - 2, 2, LIGHT[2], a * 0.6); } return; }
    const arc = f.kind === 'lava' ? 46 : 8, x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * arc, k2 = Math.max(0, k - 0.06), an = Math.atan2(y - (lerp(f.y, f.y2, k2) - Math.sin(Math.PI * k2) * arc), x - lerp(f.x, f.x2, k2));
    if (f.kind === 'lava') { glob(g, x, y, 3.5, LAVA, 1, f.x); g.fillStyle = hexA(FIRE[2], 0.6); g.fillRect(R(x - Math.cos(an) * 5), R(y - Math.sin(an) * 5), 1, 1); }
    else FX.shard(g, x - Math.cos(an) * 10, y - Math.sin(an) * 10, an, f.kind === 'lance' ? 16 : 9, f.kind === 'lance' ? 2.2 : 1.6, LIGHT, 1);
  },
  // ── 바닥 ──
  fin_owlPool(g, f, A, u, w, ground) {
    const P = PAL[f.kind] || WATER, k = ease(cl(A / 0.35)), a = fade(A, f, 0.6) * 0.8;
    if (!ground) { if (f.kind === 'lava' && Math.random() < 0.06) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y, vx: 0, vy: -20, t: 0.5, max: 0.5, color: FIRE[2], g: -10, glow: true, size: 1 }); return; }
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s), P[0], a * 0.85, 1.4); ditherShape(g, (s) => blobPts(f.x + 1, f.y - 1, f.r * 0.72 * k, f.seed + 5, s), P[1], a * (f.kind === 'ink' ? 0.5 : 0.55), 1.3);
    const n = Math.max(3, R(f.r / 6)); for (let i = 0; i < n; i++) { const an = rnd(f.seed + i) * TAU, d = rnd(f.seed * 3 + i) * f.r * 0.7 * k, ph = (A * (f.kind === 'ice' ? 0.6 : 1.3) + rnd(i)) % 1; if (ph > 0.5) continue; g.fillStyle = hexA(P[2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55), 1 + (ph < 0.2 ? 1 : 0), 1); }
    if (f.kind === 'ice') for (let i = 0; i < 4; i++) { const an = rnd(f.seed + i * 7) * TAU; crack(g, [[f.x, f.y], [f.x + Math.cos(an) * f.r * 0.5 * k, f.y + Math.sin(an) * f.r * 0.3 * k], [f.x + Math.cos(an + 0.3) * f.r * 0.8 * k, f.y + Math.sin(an + 0.3) * f.r * 0.45 * k]], 1, 1, a * 0.7, ICE[2], ICE[0]); }
  },
  // 식으며 갈라지는 용암 껍질
  fin_owlCrust(g, f, A, u, w, ground) {
    if (!ground) { this.finOnce(f, 'c', () => { sfx('crack', { vol: 0.5, rate: 1.3 }); for (const [x, y] of f.pts) this.finChips(x, y - 2, CRUST, 4, 50, 30); }); return; }
    const a = fade(A, f, 0.5), k = cl(A / 0.3);
    f.pts.forEach(([x, y], i) => { ditherShape(g, (s) => blobPts(x, y, 14, f.seed + i, s), CRUST[1], a * 0.9, 1.2); for (let j = 0; j < 3; j++) { const an = rnd(f.seed + i * 3 + j) * TAU; crack(g, [[x, y], [x + Math.cos(an) * 6, y + Math.sin(an) * 3], [x + Math.cos(an + 0.4) * 12 * k, y + Math.sin(an + 0.4) * 6 * k]], 1, 1.5, a, LAVA[2]); } });
  },
  // 분화구 (돌 테 · 끓는 속 · 연기)
  fin_owlVent(g, f, A, u, w, ground) {
    const a = fade(A, f, 0.5), k = ease(cl(A / 0.3));
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, 18 * k, 3, s), LAVA[1], a * 0.8, 1.3); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; rock(g, f.x + Math.cos(an) * 18 * k, f.y + Math.sin(an) * 9 * k, 3.5, i, CRUST, a); } return; }
    if (Math.random() < 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * 12, y: f.y - 2, vx: (Math.random() - 0.5) * 10, vy: -30, t: 0.8, max: 0.8, color: Math.random() < 0.5 ? '#4a4040' : FIRE[2], g: -15, size: 1 + (Math.random() < 0.3) });
  },
  // 땅 금 (한 줄이나 여러 줄 · 갈래마다 빛깔)
  fin_owlCrack(g, f, A, u, w, ground) {
    if (!ground) return; const lines = f.lines || (f.pts ? [f.pts] : []), a = fade(A, f, 0.5), k = cl(A / (f.grow || 0.25));
    const glow = { lava: LAVA[2], fire: FIRE[2], ice: ICE[2], light: LIGHT[2], myc: STEM[2], earth: null }[f.kind], dark = f.kind === 'myc' ? '#4a4030' : f.kind === 'light' ? '#7a5a10' : '#0a0604';
    for (const L of lines) crack(g, L, k, f.kind === 'light' ? 3 : f.kind === 'myc' ? 1.4 : 2.4, a, glow, dark);
    if (f.kind === 'fire') for (const L of lines) for (let i = 0; i < L.length - 1; i++) { const ph = (A * 2 + i * 0.37) % 1; if (ph > 0.4) continue; const x = lerp(L[i][0], L[i + 1][0], ph * 2), y = lerp(L[i][1], L[i + 1][1], ph * 2); FX.outl(g, [[x - 2, y], [x, y - 4 - ph * 6], [x + 2, y]], FIRE, a * 0.9, false); }
  },
  // 솟는 가시 (얼음 · 돌) — crumble 초에 무너진다
  fin_owlSpikes(g, f, A, u, w, ground) {
    const P = PAL[f.kind] || ICE, a = fade(A, f, 0.4);
    if (ground) { for (const [x, y] of f.pts) ditherShape(g, (s) => blobPts(x, y + 1, (f.wide ? 7 : 5) , x, s), P[0], a * 0.4, 1.3); return; }
    f.pts.forEach(([x, y], i) => { const t0 = f.at + i * f.gap, k = ease(cl((A - t0) / 0.12)); if (k <= 0) return;
      this.finOnce(f, 's' + i, () => { this.finChips(x, y - 2, P, f.big ? 4 : 2, 50, 30); if (i % 3 === 0) sfx(f.kind === 'ice' ? 'freeze' : 'crack', { vol: 0.35, rate: 1.2 + rnd(i) * 0.4 }); });
      let h = f.h * k * (0.75 + rnd(x + i) * 0.5); if (f.crumble && A > f.crumble) { const q = cl((A - f.crumble) / 0.3); h *= 1 - q; if (q > 0.05) this.finOnce(f, 'c' + i, () => this.finChips(x, y - h, ROCK, 6, 70, 50)); }
      const lean = f.lean ? Math.sign(x - f.cx) * 1.2 : (rnd(i * 5 + x) - 0.5) * 0.8, wd = (f.wide ? 4.5 : 3) * (f.big ? 1.2 : 1);
      spike(g, x, y, h, lean, P, a, wd); if (h > 10) spike(g, x + wd * 1.3, y + 1, h * 0.55, lean + 0.5, P, a, wd * 0.6);
      if (f.kind === 'ice' && h > 8) FX.glint(g, x + lean * h * 0.25, y - h * 0.8, 1.5, '#ffffff', a * 0.6); });
  },
  // 몸에 박힌 것 (얼음 · 고드름 · 유리 · 점액)
  fin_owlStuck(g, f, A, u, w, ground) {
    if (ground || !follow(f, w)) return; const a = fade(A, f, 0.3), P = PAL[f.kind] || ICE;
    if (f.kind === 'slime') { glob(g, f.x - 2, f.y - 10, 3, SLIME, a, 2); glob(g, f.x + 3, f.y - 6, 2, SLIME, a, 5); if (Math.random() < 0.1) this.parts.push({ x: f.x, y: f.y - 6, vx: 0, vy: 10, t: 0.3, max: 0.3, color: SLIME[1], g: 120, size: 1 }); return; }
    if (f.kind === 'icicle') { FX.outl(g, [[f.x - 5, f.y - 20], [f.x + 5, f.y - 20], [f.x + 1, f.y - 9], [f.x, f.y - 7]], ICE, a); return; }
    for (let i = 0; i < 3; i++) { const an = -2.2 + i * 1.1 + f.x * 0.1; FX.shard(g, f.x + Math.cos(an) * 3, f.y - 8 + Math.sin(an) * 3, an, f.kind === 'glass' ? 6 : 7, 1.4, P, a); }
  },
  // 튀는 조각 · 물보라 (한 번)
  fin_owlSplash(g, f, A, u, w, ground) {
    if (ground) return; const P = PAL[f.kind] || WATER;
    this.finOnce(f, 'h', () => { const n = f.big ? 26 : 10; for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = (f.big ? 80 : 40) + Math.random() * 60; this.parts.push({ x: f.x, y: f.y - 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0.5, max: 0.5, color: P[i % 3 === 0 ? 2 : 1], g: f.kind === 'spore' ? -10 : 200, size: 1 + (i % 4 === 0), floor: f.kind === 'spore' ? undefined : f.y + 3, chunk: f.kind === 'bone' || f.kind === 'glass' }); }
      sfx(f.kind === 'glass' ? 'freeze' : f.kind === 'bone' ? 'hitArmor' : 'step', { vol: 0.3, rate: 1.6 }); });
    if (f.kind === 'spore' && f.big) { const q = cl(A / f.max), a = 1 - q; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU, d = 20 + q * 50 * (0.6 + rnd(i) * 0.6); g.fillStyle = hexA(SPORE[i % 2 ? 1 : 2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y - 10 + Math.sin(an) * d * 0.5 - q * 8), 2, 1); } }
  },
  // 땅 밑으로 빨아들이는 눈 (흙 · 눈 조각이 안으로 빨려 든다)
  fin_owlSink(g, f, A, u, w, ground) {
    const a = fade(A, f, 0.4), q = cl(A / 0.6);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * (1 - q * 0.6), f.seed, s), ICE[0], a * 0.5, 1.4); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + q * 1.5; crack(g, [[f.x + Math.cos(an) * f.r * 0.9, f.y + Math.sin(an) * f.r * 0.5], [f.x + Math.cos(an + 0.4) * f.r * 0.5, f.y + Math.sin(an + 0.4) * f.r * 0.28], [f.x, f.y]], 1, 1.4, a, ICE[2], ICE[0]); } return; }
    for (let i = 0; i < 10; i++) { const an = rnd(i + f.seed) * TAU, d = f.r * (1 - ((q + rnd(i * 3)) % 1)); g.fillStyle = hexA(ICE[i % 2 + 1], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55 - 2), 1, 1); }
  },
  // 적 밑에서 솟는 물기둥 (물결 테 · 갈라지는 물 혀 · 떨어지는 방울)
  fin_owlSpout(g, f, A, u, w, ground) {
    const q = cl(A / f.max), up = Math.sin(Math.PI * Math.min(1, q * 1.4)), a = fade(A, f, 0.3);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, 10 + q * 6, f.x, s), WATER[0], a * 0.6, 1.3); return; }
    this.finOnce(f, 's', () => sfx('step', { vol: 0.4, rate: 0.7 }));
    const H = 30 * up; if (H < 2) return; const o = []; for (let i = 0; i <= 6; i++) { const t = i / 6; o.push([f.x - 6 + t * 2 + Math.sin(A * 14 + t * 5) * 1.5, f.y - H * t]); } for (let i = 6; i >= 0; i--) { const t = i / 6; o.push([f.x + 6 - t * 2 + Math.sin(A * 13 + t * 4) * 1.5, f.y - H * t]); }
    FX.outl(g, o, WATER, a * 0.95); for (let i = 0; i < 4; i++) { const an = -Math.PI / 2 + (i - 1.5) * 0.7, d = 4 + (A * 30 + i * 3) % 8; glob(g, f.x + Math.cos(an) * d, f.y - H + Math.sin(an) * d, 1.6, WATER, a, i); }
  },
  // 큰 물마루 (등 뒤에서 겨눈 쪽으로 · 마루가 말려 거품)
  fin_owlCrest(g, f, A, u, w, ground) {
    const k = cl(A / f.ft), a = fade(A, f, 0.5), c = Math.cos(f.ang), s = Math.sin(f.ang), nx = -s, ny = c, X = f.x + c * f.len * k, Y = f.y + s * f.len * k, W2 = 48;
    if (ground) { ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * 2 - 1; o.push([X + nx * t * W2 * sc - c * 6, Y + ny * t * W2 * sc * 0.7 - s * 6 + Math.sin(t * 5 + A * 8) * 2]); } for (let i = 10; i >= 0; i--) { const t = i / 10 * 2 - 1; o.push([X + nx * t * W2 * sc - c * 30 * sc, Y + ny * t * W2 * 0.7 * sc - s * 30 * sc]); } return o; }, WATER[0], a * 0.7, 1.3); return; }
    if (k >= 1) { this.finOnce(f, 'b', () => { this.finChips(X, Y - 10, WATER, 22, 130, 70); sfx('hitHeavy', { vol: 0.6, rate: 0.6 }); }); return; }
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.6, rate: 0.5 }));
    const H = 18 + Math.sin(Math.PI * k) * 10, o = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12 * 2 - 1, h = H * (1 - t * t * 0.6); o.push([X + nx * t * W2 + c * 4, Y + ny * t * W2 * 0.7 + s * 4 - h + Math.sin(t * 7 + A * 10) * 1.5]); }
    for (let i = 12; i >= 0; i--) { const t = i / 12 * 2 - 1; o.push([X + nx * t * W2 - c * 6, Y + ny * t * W2 * 0.7 - s * 6]); }
    FX.outl(g, o, WATER, a * 0.95);
    for (let i = 0; i < 12; i++) { const t = i / 11 * 2 - 1, h = H * (1 - t * t * 0.6), x = X + nx * t * W2 + c * 5, y = Y + ny * t * W2 * 0.7 + s * 5 - h; g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x), R(y - 1 - (i + R(A * 20)) % 2), 2, 1); }
    if (Math.random() < 0.6) this.parts.push({ x: X + nx * (Math.random() * 2 - 1) * W2, y: Y - H, vx: c * 40, vy: -30, t: 0.4, max: 0.4, color: WATER[2], g: 200, size: 1 });
  },
  // 물방울이 하늘로 솟아 모인다
  fin_owlRise(g, f, A, u, w, ground) { if (ground) return; const q = ease(cl(A / f.max)); for (const [x, y] of f.pts) for (let i = 0; i < 3; i++) { const t = cl(q - i * 0.1); glob(g, lerp(x, f.x, t) + i * 2, lerp(y, f.y - 120, t), 1.8, WATER, 1 - t * 0.3, i); } },
  // 돌 막 (몸에 붙는 돌 조각 · 4초 안에 떨어져 나간다)
  fin_owlShell(g, f, A, u, w, ground) { if (ground) return; const p = w.player, a = fade(A, f, 0.4); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + 0.3, d = 7 + (i % 2) * 2; if (Math.sin(an) < -0.2) continue; rock(g, p.x + Math.cos(an) * d * 0.9, p.y - 9 + Math.sin(an) * d * 0.9, 2.2, i, ROCK, a * 0.95); } this.finOnce(f, 'o', () => sfx('hitArmor', { vol: 0.4, rate: 0.7 })); },
  // 적을 둘러 솟는 거울 판 (비치는 빛줄 · 깨지면 조각)
  fin_owlPanes(g, f, A, u, w, ground) {
    if (ground) return; follow(f, w); const up = ease(cl(A / 0.2));
    if (A > f.at) { this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 12, GLASS, 20, 120, 60, true); sfx('freeze', { vol: 0.7, rate: 1.6 }); }); const q = cl((A - f.at) / 0.4); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; FX.shard(g, f.x + Math.cos(an) * (12 + q * 26), f.y - 12 + Math.sin(an) * (8 + q * 16), an + q * 4, 5, 1.4, GLASS, 1 - q); } return; }
    for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + 0.6, x = f.x + Math.cos(an) * 13, y = f.y + Math.sin(an) * 7; if (Math.sin(an) < 0) continue; const H = 22 * up; FX.outl(g, [[x - 3.5, y], [x - 4, y - H], [x + 4, y - H - 1], [x + 3.5, y]], GLASS, 0.75, false); g.fillStyle = hexA('#ffffff', 0.8); for (let j = 0; j < 3; j++) g.fillRect(R(x - 2 + j), R(y - H * (0.3 + j * 0.2) - ((A * 30) % 4)), 1, 3); }
    for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + 0.6; if (Math.sin(an) >= 0) continue; const x = f.x + Math.cos(an) * 13, y = f.y + Math.sin(an) * 7, H = 22 * up; FX.outl(g, [[x - 3.5, y], [x - 4, y - H], [x + 4, y - H - 1], [x + 3.5, y]], GLASS, 0.45, false); }
  },
  // 거울 속 그림자 (어두운 내 모습이 옆에서 나와 벤다)
  fin_owlDouble(g, f, A, u, w, ground) {
    if (ground) return; follow(f, w); const q = cl(A / 0.3), a = fade(A, f, 0.3), x = f.x + f.side * (22 - q * 14), y = f.y;
    FX.outl(g, [[x - 4, y], [x - 5, y - 10], [x - 3, y - 16], [x + 3, y - 16], [x + 5, y - 10], [x + 4, y]], INK, a * 0.85, false); g.fillStyle = hexA('#d040e0', a); g.fillRect(R(x - 2), R(y - 13), 1, 1); g.fillRect(R(x + 1), R(y - 13), 1, 1);
    if (A > 0.3) { const k = cl((A - 0.3) / 0.12); this.finOnce(f, 'c', () => { sfx('swing', { vol: 0.5, rate: 1.3 }); this.finChips(f.x, f.y - 8, GLASS, 6, 70, 30); }); for (let i = 0; i < 10 * k; i++) { const t = i / 10; g.fillStyle = hexA(i % 3 ? GLASS[1] : '#ffffff', a); g.fillRect(R(f.x - f.side * (10 - t * 20)), R(f.y - 18 + t * 16), 2, 1); } }
  },
  // 땅에서 솟는 손 (돌 손 · 그림자 손) — 손가락 넷이 적을 움켜쥔다
  fin_owlHand(g, f, A, u, w, ground) {
    const P = f.kind === 'shadow' ? INK : ROCK, a = fade(A, f, 0.3), up = ease(cl(A / 0.18)), grip = cl((A - 0.18) / 0.12);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 9, f.x, s), P[0], a * 0.5, 1.3); return; }
    if (!follow(f, w)) return; this.finOnce(f, 'u', () => { this.finChips(f.x, f.y, f.kind === 'shadow' ? INK : EARTH, 5, 50, 30); sfx(f.kind === 'shadow' ? 'reaction' : 'crack', { vol: 0.4, rate: 1.2 }); });
    const H = 14 * up; FX.outl(g, [[f.x - 5, f.y + 1], [f.x - 4, f.y - H * 0.6], [f.x + 4, f.y - H * 0.6], [f.x + 5, f.y + 1]], P, a);
    for (let i = 0; i < 4; i++) { const bx = f.x - 4.5 + i * 3, by = f.y - H * 0.6, an = -Math.PI / 2 + (i - 1.5) * 0.35 * (1 - grip) + (i < 2 ? 1 : -1) * grip * 0.9, L = 7 * up; FX.outl(g, [[bx - 1.2, by], [bx + Math.cos(an) * L - 0.6, by + Math.sin(an) * L], [bx + Math.cos(an) * L + 0.6, by + Math.sin(an) * L], [bx + 1.2, by]], P, a, false); }
    if (f.kind === 'shadow') { g.fillStyle = hexA('#b060e0', a * 0.8); g.fillRect(R(f.x), R(f.y - H * 0.4), 1, 1); }
  },
  // 줄 (돌 사슬 · 얼음 핏줄 · 혀 · 얼음 실 · 촉수) — 점이 둘 미만이면 그리지 않는다
  fin_owlTether(g, f, A, u, w, ground) {
    if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x2 = e.x; f.y2 = e.y - 6; } const p = w.player; if (f.kind !== 'thread') { f.x = p.x; f.y = p.y - (f.kind === 'tongue' ? 7 : 6); }
    const P = PAL[f.kind] || METAL, a = fade(A, f, 0.25), k = ease(cl(A / 0.15)), n = Math.max(2, R(Math.hypot(f.x2 - f.x, f.y2 - f.y) / 6)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n * k, wob = f.kind === 'tendril' ? Math.sin(t * 9 + A * 10) * 3 : f.kind === 'tongue' ? Math.sin(t * Math.PI) * -6 : f.kind === 'vein' ? Math.sin(t * 13 + f.x2) * 2 : 0; const dx = f.x2 - f.x, dy = f.y2 - f.y, l = Math.hypot(dx, dy) || 1; pts.push([f.x + dx * t - dy / l * wob, f.y + dy * t + dx / l * wob + (f.kind === 'chain' ? Math.sin(Math.PI * t) * 4 : 0)]); }
    if (pts.length < 2) return;
    if (f.kind === 'chain') { for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; FX.outl(g, i % 2 ? [[x - 2, y - 1], [x + 2, y - 1], [x + 2, y + 1], [x - 2, y + 1]] : [[x - 1, y - 2], [x + 1, y - 2], [x + 1, y + 2], [x - 1, y + 2]], METAL, a, false); } return; }
    const th = f.kind === 'tongue' ? (t) => 2.4 - t : f.kind === 'tendril' ? (t) => 1.6 - t * 0.6 : (t) => 1.2 - t * 0.4;
    stampLine(g, pts, th, P, a);
    if (f.kind === 'vein' || f.kind === 'thread') for (let i = 1; i < pts.length; i += 3) { const [x, y] = pts[i]; g.fillStyle = hexA('#ffffff', a * (0.5 + 0.5 * Math.sin(A * 12 - i))); g.fillRect(R(x), R(y), 1, 1); }
    if (f.kind === 'tongue') glob(g, pts[pts.length - 1][0], pts[pts.length - 1][1], 2.4, FLESH, a, 3);
  },
  // 서리꽃 · 저림 (적 몸에 핀다)
  fin_owlRime(g, f, A, u, w, ground) {
    if (ground || !follow(f, w)) return; const a = fade(A, f, 0.3), k = ease(cl(A / 0.2));
    if (f.kind === 'numb') { for (let i = 0; i < 4; i++) { const x = f.x - 5 + i * 3, y = f.y - 14 + ((A * 20 + i * 3) % 6); g.fillStyle = hexA(JELLY[i % 2 + 1], a); g.fillRect(R(x), R(y), 1, 2); } return; }
    for (let i = 0; i < 3; i++) { const cx = f.x - 4 + i * 4, cy = f.y - 6 - (i % 2) * 6; for (let j = 0; j < 6; j++) { const an = j / 6 * TAU, L = 3 * k; g.fillStyle = hexA(j % 2 ? ICE[2] : ICE[1], a); g.fillRect(R(cx + Math.cos(an) * L), R(cy + Math.sin(an) * L), 1, 1); } g.fillStyle = hexA('#ffffff', a); g.fillRect(R(cx), R(cy), 1, 1); }
  },
  // 적을 감는 얼음 실 (몸을 비스듬히 도는 실 세 가닥)
  fin_owlWrap(g, f, A, u, w, ground) { if (ground || !follow(f, w)) return; const a = fade(A, f, 0.3), k = cl(A / 0.25); for (let j = 0; j < 3; j++) { const pts = []; for (let i = 0; i <= 10 * k; i++) { const t = i / 10; pts.push([f.x - 7 + t * 14, f.y - 3 - j * 5 - t * 4 + Math.sin(t * Math.PI) * 2]); } if (pts.length >= 2) stampLine(g, pts, () => 0.8, ICE, a); } },
  // 얼음 고치 (적을 덮는 각진 얼음 · 깨지면 조각)
  fin_owlBlock(g, f, A, u, w, ground) {
    if (ground) return; follow(f, w);
    if (A > f.at) { this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 10, ICE, 18, 110, 60); sfx('freeze', { vol: 0.7, rate: 0.9 }); }); return; }
    const k = ease(cl(A / 0.2)), H = 22 * k; FX.outl(g, [[f.x - 9, f.y + 2], [f.x - 11, f.y - H * 0.6], [f.x - 5, f.y - H], [f.x + 4, f.y - H - 2], [f.x + 10, f.y - H * 0.55], [f.x + 9, f.y + 2]], ICE, 0.7);
    crack(g, [[f.x - 6, f.y - H * 0.8], [f.x - 1, f.y - H * 0.5], [f.x + 4, f.y - H * 0.3]], 1, 1, 0.8, '#ffffff', ICE[0]); FX.glint(g, f.x + 5, f.y - H * 0.8, 2, '#ffffff', 0.7);
  },
  // 혀 채찍 (부채꼴로 휘는 혀 · 점은 시간에 따라 앞에서 끝까지)
  fin_owlLash(g, f, A, u, w, ground) {
    if (ground) return; const p = w.player, k = ease(cl(A / f.ft)), a = fade(A, f, 0.2), pts = [];
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 0.8 }));
    const an = lerp(f.a0, f.a1, k); for (let i = 0; i <= 12; i++) { const t = i / 12, bend = (f.a1 - f.a0) * -0.35 * t * t, d = f.r * t; pts.push([p.x + Math.cos(an + bend) * d, p.y - 7 + Math.sin(an + bend) * d * 0.75]); }
    stampLine(g, pts, (t) => 2.6 - t * 1.4, FLESH, a); glob(g, pts[12][0], pts[12][1], 2.8, FLESH, a, 2);
    if (Math.random() < 0.5) this.parts.push({ x: pts[12][0], y: pts[12][1], vx: 0, vy: 10, t: 0.3, max: 0.3, color: POISON[1], g: 150, size: 1 });
  },
  // 불도마뱀 (불꽃 몸 · 꼬리가 흔들리며 달린다)
  fin_owlLizard(g, f, A, u, w, ground) {
    if (ground) return; const k = cl(A / f.ft), a = fade(A, f, 0.25), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c;
    this.finOnce(f, 's', () => sfx('dash', { vol: 0.4, rate: 1.5 }));
    if (k >= 1) { this.finOnce(f, 'b', () => this.finChips(x, y - 4, FIRE, 10, 80, 40, true)); return; }
    const body = []; for (let i = 0; i <= 8; i++) { const t = i / 8, wv = Math.sin(t * 5 - A * 30) * 2.5 * t, wd = (i < 2 ? 2.5 : 3.2) * (1 - t * 0.85); body.push([x - c * t * 22 + nx * (wv + wd), y - s * t * 22 * 0.8 + ny * (wv + wd) - 3]); }
    for (let i = 8; i >= 0; i--) { const t = i / 8, wv = Math.sin(t * 5 - A * 30) * 2.5 * t, wd = (i < 2 ? 2.5 : 3.2) * (1 - t * 0.85); body.push([x - c * t * 22 + nx * (wv - wd), y - s * t * 22 * 0.8 + ny * (wv - wd) - 3]); }
    FX.outl(g, body, FIRE, a); for (const sd of [1, -1]) for (const t of [0.25, 0.5]) { const lx = x - c * t * 22, ly = y - s * t * 17 - 3, ph = Math.sin(A * 40 + t * 9) * 2; g.fillStyle = hexA(FIRE[0], a); g.fillRect(R(lx + nx * sd * (4 + ph)), R(ly + ny * sd * (4 + ph)), 2, 1); }
    g.fillStyle = hexA('#fff8c0', a); g.fillRect(R(x + nx * 1.2), R(y + ny * 1.2 - 3), 1, 1);
    if (Math.random() < 0.7) this.parts.push({ x: x - c * 18, y: y - 3, vx: (Math.random() - 0.5) * 10, vy: -20, t: 0.35, max: 0.35, color: Math.random() < 0.5 ? FIRE[2] : FIRE[1], g: -20, glow: true, size: 1 });
  },
  // 촉수 그물 (나와 적들을 잇는 촉수 · 따라 흐르는 독 전기)
  fin_owlNet(g, f, A, u, w, ground) {
    if (ground) return; const p = w.player, pts = [[p.x, p.y - 6], ...(f.ids || []).map((id, i) => { const e = enemyAt(w, id); return e ? [e.x, e.y - 6] : f.pts[i + 1]; })].filter(Boolean); if (pts.length < 2) return; const a = fade(A, f, 0.3);
    for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], L = []; for (let j = 0; j <= 8; j++) { const t = j / 8; L.push([lerp(x1, x2, t) + Math.sin(t * 8 + A * 12 + i) * 2.5, lerp(y1, y2, t) + Math.cos(t * 6 + A * 9) * 2]); }
      stampLine(g, L, () => 1.2, JELLY, a * 0.9); for (let j = 0; j < 3; j++) { const t = (A * 2.2 + j / 3 + i * 0.2) % 1, [x, y] = L[R(t * 8)]; g.fillStyle = hexA(j % 2 ? '#e8ff80' : '#ffffff', a); g.fillRect(R(x) - 1, R(y), 3, 1); g.fillRect(R(x), R(y) - 1, 1, 3); } }
    if (R(A * 60) % 18 === 0) sfx('hitArmor', { vol: 0.25, rate: 1.9 });
  },
  // 여섯 방울이 한 덩이로 모인다
  fin_owlGather(g, f, A, u, w, ground) { if (ground) return; const q = ease(cl(A / f.max)); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + q * 2; glob(g, f.x + Math.cos(an) * 30 * (1 - q), f.y + Math.sin(an) * 18 * (1 - q) - Math.sin(Math.PI * q) * 6, 2.2 + q * 2, SLIME, 1, i); } this.finOnce(f, 's', () => sfx('step', { vol: 0.4, rate: 1.4 })); },
  // 빛살 (가늘게 시작해 굵어졌다 녹는다 · 불 · 얼음 · 독 빛깔)
  fin_owlBeam(g, f, A, u, w, ground) {
    if (ground) return; const col = { white: '#f0f8ff', fire: '#ff7030', ice: '#80d8ff', venom: '#a0f040' }[f.kind] || '#ffffff', q = cl(A / f.max), wd = (f.big ? 4 : 1.6) * Math.sin(Math.PI * Math.min(1, q * 1.6));
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.35, rate: 1.8 }); this.finChips(f.x2, f.y2, [col, col, '#ffffff'], f.big ? 8 : 3, 70, 20, true); });
    if (wd < 0.5) return; FX.dLine(g, f.x, f.y, f.x2, f.y2, col, wd, 0.9, f.big ? '#ffffff' : null); FX.glint(g, f.x, f.y, f.big ? 4 : 2, col, 1 - q);
  },
  // 머리 위 (꺼진 심지 연기 · 혼불 등)
  fin_owlMark(g, f, A, u, w, ground) {
    if (ground || !follow(f, w)) return; const a = fade(A, f, 0.3), x = f.x, y = f.y - 22;
    if (f.kind === 'smoke') { g.fillStyle = hexA('#2a2420', a); g.fillRect(R(x - 1), R(y + 3), 2, 3); for (let i = 0; i < 5; i++) { const t = (A * 0.8 + i / 5) % 1; g.fillStyle = hexA(i % 2 ? INK[2] : '#4a4048', a * (1 - t)); g.fillRect(R(x + Math.sin(t * 6 + i) * 3), R(y - t * 14), 2, 1); } return; }
    const up = ease(cl(A / 0.4)), Y = y - up * 8, burst = A > 0.9; if (burst) { this.finOnce(f, 'b', () => { this.finChips(x, Y, SOUL, 14, 90, 40, true); sfx('reaction', { vol: 0.5, rate: 1.4 }); }); return; }
    FX.outl(g, [[x - 3, Y], [x - 3, Y - 6], [x, Y - 8], [x + 3, Y - 6], [x + 3, Y]], METAL, a, false); const fl = Math.sin(A * 20) * 0.6;
    FX.outl(g, [[x - 1.5, Y - 1], [x + fl, Y - 5.5], [x + 1.5, Y - 1]], SOUL, a, false); g.fillStyle = hexA(SOUL[2], a); g.fillRect(R(x), R(Y - 3), 1, 1);
    g.fillStyle = hexA('#3a3a44', a); g.fillRect(R(x), R(Y - 10), 1, 2);
  },
  // 자라는 것 (버섯 · 거대 버섯 · 프리즘 결정 · 해골 토템)
  fin_owlGrow(g, f, A, u, w, ground) {
    const a = fade(A, f, 0.3), k = ease(cl(A / (f.at ? Math.min(0.5, f.at) : 0.3)));
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, f.kind === 'giant' ? 22 : 8, f.x, s), (f.kind === 'prism' ? LIGHT : f.kind === 'totem' ? INK : SPORE)[0], a * 0.45, 1.4); return; }
    if (f.at && A > f.at) return;
    this.finOnce(f, 'g', () => sfx(f.kind === 'prism' ? 'freeze' : f.kind === 'totem' ? 'crack' : 'step', { vol: 0.5, rate: f.kind === 'giant' ? 0.6 : 1.2 }));
    switch (f.kind) {
      case 'shroom': { const sw = f.at ? 1 + Math.max(0, (A - f.at + 0.3) / 0.3) * 0.25 : 1; shroom(g, f.x, f.y, 1.1 * k * sw, a); break; }
      case 'giant': { const pre = f.at - A < 0.4 ? Math.sin(A * 40) * 0.08 : 0; shroom(g, f.x, f.y, (1 + k * 2.6) * (1 + pre), a); if (Math.random() < 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y - 24 * k, vx: 0, vy: -10, t: 0.6, max: 0.6, color: SPORE[2], g: -10, size: 1 }); break; }
      case 'prism': { const H = 14 * k, x = f.x, y = f.y; FX.outl(g, [[x - 4, y], [x - 5, y - H * 0.6], [x, y - H], [x + 5, y - H * 0.6], [x + 4, y]], GLASS, a * 0.9); const hues = ['#ff7070', '#ffd060', '#70f080', '#70c0ff', '#c080ff']; for (let i = 0; i < 5; i++) { g.fillStyle = hexA(hues[(i + R(A * 8)) % 5], a); g.fillRect(R(x - 2 + i), R(y - H * 0.5 + (i % 2)), 1, 2); } FX.glint(g, x, y - H, 2 + Math.sin(A * 6), '#ffffff', a * 0.7); break; }
      case 'totem': { const H = 30 * k, x = f.x, y = f.y; FX.outl(g, [[x - 2, y], [x - 2, y - H], [x + 2, y - H], [x + 2, y]], EARTH, a, false); for (let i = 0; i < 3; i++) skull(g, x, y - H + 6 + i * 9, 0.75, a, BONE, i === 0 && Math.sin(A * 10) > 0.6 ? 1 : 0);
        for (let i = 0; i < 2; i++) { const t = (A * 0.7 + i / 2) % 1; g.fillStyle = hexA(SOUL[1], a * (1 - t)); g.fillRect(R(x + Math.sin(t * 8 + i) * 6), R(y - H - t * 12), 1, 2); } break; }
    }
  },
  // 거대한 해골 턱 (위아래 턱이 이빨을 드러내고 닫힌다)
  fin_owlJaw(g, f, A, u, w, ground) {
    if (ground) return; const q = A < f.at ? ease(A / f.at) : 1, a = fade(A, f, 0.35), gap = 30 * (1 - q) + 3, W2 = 44, cy = f.y - 10;
    if (A >= f.at) this.finOnce(f, 'c', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, cy, BONE, 20, 120, 60); this.shake = Math.max(this.shake, 4); });
    for (const sd of [-1, 1]) { // 턱 한 짝: 끝이 안으로 휜 뼈 띠 + 안쪽 이빨
      const inner = (t) => cy + sd * (gap - 7 * t * t), o = [];
      for (let i = 0; i <= 12; i++) { const t = i / 6 - 1; o.push([f.x + t * W2, inner(t)]); }
      for (let i = 12; i >= 0; i--) { const t = i / 6 - 1; o.push([f.x + t * W2 * 0.94, inner(t) + sd * (7 + 3 * (1 - t * t))]); }
      for (let i = 0; i < 9; i++) { const t = -0.85 + i * 0.2125, x = f.x + t * W2, y = inner(t), big = i === 1 || i === 7; FX.outl(g, [[x - 2.2, y + sd * 1], [x + 2.2, y + sd * 1], [x, y - sd * (big ? 8 : 5)]], BONE, a, false); }
      FX.outl(g, o, BONE, a, false);
      for (let i = 0; i < 4; i++) { const t = -0.6 + i * 0.4; g.fillStyle = hexA(BONE[0], a); g.fillRect(R(f.x + t * W2), R(inner(t) + sd * 5), 1, 2); } }
    if (A < f.at) for (let i = 0; i < 3; i++) { const t = (A * 1.5 + i / 3) % 1; g.fillStyle = hexA(SOUL[1], a * (1 - t)); g.fillRect(R(f.x - W2 * 0.8 + i * W2 * 0.8), R(cy - t * 10), 1, 2); }
  },

};

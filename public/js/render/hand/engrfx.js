// 각인 스킬 핵 단계 그림 (sim/hand/engr.js 의 사건 { t: 'fin', s: 'eng…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 늪 거품 · 독김 · 진흙 손 · 녹은 땅 · 불똥 · 성에 · 얼음 결정 · 소리결 · 깃발 · 혼령 병사 · 핏줄 · 피의 창 · 그림자 분신 · 거울판 · 유령 낫 · 혼 · 번개 줄기
// 기본 도형(맨 원 · 원뿔 · 흐린 원 덩이) 없이: 짙은 외곽선 + 몸 + 밝은 면 · 디더로 녹는 가장자리 · 땅에 닿는 것은 바닥 층
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const VENOM = ['#122008', '#5aa020', '#c8f070'], MUD = ['#141a08', '#3e5a18', '#8ab040'], FIRE = ['#3a0a04', '#e0501a', '#ffd060'], LAVA = ['#200604', '#a02a08', '#ff9a30'];
const ICE = ['#0e2a44', '#6ab8e8', '#e8f8ff'], GOLD = ['#3a2406', '#c89030', '#ffe8a0'], BLOOD = ['#2a0606', '#a01818', '#f06050'], SHADOW = ['#07050b', '#2e2238', '#8a6aa8'];
const INK = ['#040308', '#1c1424', '#5a4470'], GLASS = ['#24323e', '#9cc6e0', '#ffffff'], SOUL = ['#0a1a1a', '#4ab8a0', '#d8fff0'], CURSE = ['#1a0a24', '#8a3ac0', '#e0a0ff'];
const BOLT = ['#20204a', '#f0e060', '#ffffff'], VINE = ['#0e2010', '#3a7a1e', '#a8e050'], CLOTH = ['#2a0a08', '#b02a1a', '#f07050'], WOOD = ['#1e140a', '#6a4626', '#a07848'];
const SHADEF = 'brightness(0.22) sepia(1) hue-rotate(225deg) saturate(2.4)', GHOSTF = 'brightness(1.6) sepia(1) hue-rotate(5deg) saturate(1.6)';
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
// 땅의 금 (끝으로 갈수록 가늘게 · glow 면 속에 빛)
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow, dark = '#0a0604') {
  if (pts.length < 2) return; const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA(dark, a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 번개 줄기 (꺾인 점들 · 짙은 테 → 노랑 → 흰 심 · 곁가지)
function boltPts(x1, y1, x2, y2, sd, jag = 0.22) { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, R(L / 9)), nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1), o = [[x1, y1]];
  for (let i = 1; i < n; i++) { const q = i / n, j = (rnd(sd + i * 3.7) - 0.5) * L * jag * Math.sin(Math.PI * q); o.push([lerp(x1, x2, q) + nx * j, lerp(y1, y2, q) + ny * j]); } o.push([x2, y2]); return o; }
function drawBolt(g, pts, a, th = 1, P = BOLT) {
  stampLine(g, pts, () => th, [hexA(P[0], 1), P[1], P[2]].map((c) => c), a);
  for (let i = 2; i < pts.length - 1; i += 3) { const [x, y] = pts[i], b = rnd(x * 0.3 + y) * TAU, L = 4 + rnd(y) * 5; stampLine(g, [[x, y], [x + Math.cos(b) * L, y + Math.sin(b) * L * 0.7]], () => 1, P, a * 0.8); }
}
// 불길 한 혀 (아래 넓고 위로 흔들리며 뾰족 · 바깥 빨강 → 속 노랑)
function flame(g, x, y, h, a, sd, t) {
  const sw = Math.sin(t * 14 + sd) * h * 0.12, pts = [];
  for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push([x - h * 0.32 * (1 - q) ** 0.8 + sw * q * q, y - h * q]); }
  for (let i = 8; i >= 0; i--) { const q = i / 8; pts.push([x + h * 0.32 * (1 - q) ** 0.8 + sw * q * q, y - h * q]); }
  FX.outl(g, pts, FIRE, a);
  if (h > 6) FX.outl(g, pts.map(([px, py]) => [x + (px - x) * 0.45, y - (y - py) * 0.55]), ['#e0501a', '#ffb040', '#fff4c0'], a * 0.9, false);
}
// 얼음 결정 하나 (밑동 (x, y) · 키 h · 기울기)
function crystal(g, x, y, h, lean, a, P = ICE) { const w = Math.max(2, h * 0.22); FX.outl(g, [[x - w, y], [x - w * 0.8 + lean * h * 0.5, y - h * 0.65], [x + lean * h, y - h], [x + w * 0.8 + lean * h * 0.5, y - h * 0.6], [x + w, y]], P, a);
  g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x + lean * h * 0.6 - 1), R(y - h * 0.7), 1, R(h * 0.35)); }
// 거품 하나 (얇은 막 · 밝은 반짝 · 터지면 물방울)
function bubble(g, x, y, r, a, P = VENOM) {
  const n = Math.max(10, R(r * 5));
  for (let i = 0; i < n; i++) { const an = i / n * TAU, X = R(x + Math.cos(an) * r), Y = R(y + Math.sin(an) * r * 0.85); g.fillStyle = hexA(an > Math.PI * 1.1 && an < Math.PI * 1.7 ? P[2] : P[an < Math.PI ? 0 : 1], a); g.fillRect(X, Y, 1, 1); }
  ditherShape(g, (s) => blobPts(x, y, r * 0.8, r, s, 0.85), P[1], a * 0.35, 1.2);
  g.fillStyle = hexA('#ffffff', a * 0.9); g.fillRect(R(x - r * 0.4), R(y - r * 0.5), 1, 1);
}
// 물방울 (아래가 둥글고 위가 뾰족) — 떨어지는 쪽 ang
function drop(g, x, y, s, P, a) { ditherShape(g, (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * k]); } o.push([x, y - s * 2 * k]); return o; }, P[1], a, 1.2); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - s * 0.4), R(y - s * 0.2), 1, 1); }
// 거울판 (밑동 (x, y) · 키 H · 반너비 W · 나무 테 + 비친 하늘 + 비스듬한 빛결 두 줄)
function pane(g, x, y, H2, W, a, t) {
  if (H2 < 3) return; FX.outl(g, [[x - W, y], [x - W, y - H2 + 2], [x - W + 2, y - H2], [x + W - 2, y - H2], [x + W, y - H2 + 2], [x + W, y]], ['#2a1a10', '#8a6a40', '#c8a870'], a, false);
  FX.outl(g, [[x - W + 2, y - 2], [x - W + 2, y - H2 + 3], [x + W - 2, y - H2 + 3], [x + W - 2, y - 2]], ['#3a5a78', '#8ab8d8', '#e8f6ff'], a, false);
  const sh = (t * 0.7) % 1; for (const o of [0, 3]) for (let i = 0; i < W * 2 - 4; i++) { const yy = y - 3 - (H2 - 6) * ((sh + o * 0.08) % 1) - i * 0.9; if (yy < y - H2 + 3 || yy > y - 2) continue; g.fillStyle = hexA('#ffffff', a * (o ? 0.5 : 0.85)); g.fillRect(R(x - W + 2 + i), R(yy), 1, 1); }
}
// 날아가는 것: 출발 → 도착을 포물선으로 (k 0~1 · 높이 hh)
const arc = (f, k, hh) => [lerp(f.x, f.x2, k), lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * hh];
// 그림자 · 혼령 분신 (그 종족 그림을 물들여서)
function cloneDraw(r, g, w, x, y, a, face, run, tint, A, P) {
  const im = raceImg(w, run ? 'run' : 'idle', R(A * 10), tint, face < 0); if (!im) return 0;
  ditherShape(g, (s) => blobPts(x, y + 1, 8, 3, s, 0.4), P[0], a * 0.5, 1.3);
  g.save(); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore();
  if (Math.random() < 0.25) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - Math.random() * im.height, vx: 0, vy: -14, t: 0.5, max: 0.5, color: P[2], g: -4, size: 1 });
  return im.height;
}
const puff = (r, x, y, P, n = 4, up = 18) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 20, vy: -up * (0.5 + Math.random()), t: 0.7, max: 0.7, color: P[1 + (i % 2)], g: -6, size: 1 }); };
// 웅덩이 판 (가장자리 들쭉날쭉 · 두 겹)
function puddle(g, x, y, r, sd, a, P) { ditherShape(g, (s) => blobPts(x, y, r, sd, s), P[0], a * 0.75, 1.4); ditherShape(g, (s) => blobPts(x, y, r * 0.75, sd + 5, s), P[1], a * 0.55, 1.4); }

export const EngrFxMethods = {
  // ── 독 분출 ──
  fin_engBubble(g, f, A, u, w, ground) { // 늪 표면에서 부풀었다 터지는 거품
    if (ground) return; const r = f.small ? 4 : f.big ? 7 : 5.5, k = cl(A / f.at);
    if (k < 1) { bubble(g, f.x, f.y - r * k * 0.8, 1 + r * ease(k), 0.9); return; }
    this.finOnce(f, 'p', () => { sfx('hitArmor', { vol: 0.2, rate: 2.2 }); for (let i = 0; i < 7; i++) { const an = i / 7 * TAU; this.parts.push({ x: f.x + Math.cos(an) * r, y: f.y - r * 0.8 + Math.sin(an) * r * 0.6, vx: Math.cos(an) * 40, vy: Math.sin(an) * 25 - 30, t: 0.4, max: 0.4, color: VENOM[i % 2 + 1], g: 200, size: 1 }); } });
    const q = cl((A - f.at) / 0.2); if (q < 1) { const a = 1 - q; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + 0.3, d = r * (1 + q * 1.2); g.fillStyle = hexA(VENOM[2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y - r * 0.8 + Math.sin(an) * d * 0.7), 1, 1); } }
  },
  fin_engFume(g, f, A, u, w, ground) { // 늪 위로 꼬불꼬불 피어오르는 독김 가닥
    if (ground) return; const a = cl(A / 0.6) * fade(A, f, 0.8);
    for (let i = 0; i < 7; i++) { const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(f.seed * 2 + i)) * f.r * 0.7, bx = f.x + Math.cos(an) * d, by = f.y + Math.sin(an) * d * 0.55, ph = (A * 0.5 + rnd(i * 5 + f.seed)) % 1, pts = [];
      for (let j = 0; j <= 6; j++) { const q = j / 6; pts.push([bx + Math.sin(q * 5 + A * 3 + i) * 3 * q, by - 4 - (ph * 14 + q * 16)]); }
      stampLine(g, pts, (q) => Math.max(0, 2.2 * (1 - q) * Math.sin(Math.PI * ph)), ['#1a2a0a', '#6aa02a', '#b8e070'], a * 0.55); }
  },
  fin_engMudHand(g, f, A, u, w, ground) { // 늪에서 솟아 발목을 움켜쥐는 진흙 손
    const e = follow(f, w), k = ease(cl(A / 0.25)), a = fade(A, f, 0.35), sink = cl((A - f.max + 0.35) / 0.35);
    if (ground) { puddle(g, f.x, f.y + 2, 9, f.seed, a * 0.8, MUD); return; }
    for (const s of [-1, 1]) { const bx = f.x + s * 5, by = f.y + 3, h = 10 * k * (1 - sink), tip = [bx - s * 3, by - h];
      stampLine(g, [[bx, by], [bx + s * 0.5, by - h * 0.6], tip], (q) => 3.2 - q * 1.4, MUD, a);
      for (let j = 0; j < 3; j++) stampLine(g, [tip, [tip[0] - s * (1.5 + j * 1.2), tip[1] + 1 + j * 1.5 - 2]], () => 1, MUD, a); }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('step', { vol: 0.4, rate: 0.6 }));
  },
  fin_engBoil(g, f, A, u, w, ground) { // 늪이 점점 끓어오르다 넘쳐 터진다
    const before = A < f.at, k = cl(A / f.at), a = fade(A, f, 0.5);
    if (ground) { if (!before) { const q = ease(cl((A - f.at) / 0.4)); puddle(g, f.x, f.y, f.r * (1 + q * 0.25), f.seed, a * (1 - q * 0.4), VENOM); } return; }
    if (before) { const n = R(3 + k * 12); for (let i = 0; i < n; i++) { const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(i * 3 + f.seed)) * f.r * 0.8, ph = (A * (1 + k * 3) + rnd(i)) % 1; bubble(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55 - ph * 3, 1 + ph * (2 + k * 3), 0.8 * (1 - ph * 0.6)); } return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.6, rate: 0.6 }); this.finChips(f.x, f.y - 6, VENOM, 22, 120, 90); this.addDecal?.('acid', f.x, f.y, f.r, 4); });
    const q = cl((A - f.at) / 0.45);
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + rnd(i) * 0.4, d = f.r * 0.3 + f.r * 0.8 * q, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55 - Math.sin(Math.PI * q) * (16 + rnd(i * 2) * 14); drop(g, x, y, 2.2, VENOM, (1 - q) * 0.95); }
  },
  fin_engGlob(g, f, A, u, w, ground) { // 튀어 날아가는 독 덩이
    if (ground) return; const k = cl(A / f.ft); if (k >= 1) return; const [x, y] = arc(f, k, 22); drop(g, x, y, 2.6, VENOM, 1);
    g.fillStyle = hexA(VENOM[2], 0.5); const [px, py] = arc(f, Math.max(0, k - 0.08), 22); g.fillRect(R(px), R(py), 1, 1);
  },
  fin_engPuddle(g, f, A, u, w, ground) { // 작은 독 웅덩이 (거품이 하나씩)
    const k = ease(cl(A / 0.25)), a = fade(A, f, 0.5);
    if (ground) { puddle(g, f.x, f.y, f.r * k, f.seed, a, VENOM); return; }
    const ph = (A * 1.3 + rnd(f.seed)) % 1; if (ph < 0.5) bubble(g, f.x + (rnd(f.seed + R(A * 1.3)) - 0.5) * f.r, f.y - ph * 3, 1 + ph * 3, a * 0.8);
  },

  // ── 화염 기둥 ──
  fin_engMelt(g, f, A, u, w, ground) { // 녹아 갈라진 땅 (금 사이로 용암빛 · 식으며 어두워진다)
    if (!ground) { if (Math.random() < 0.15) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y + (Math.random() - 0.5) * f.r * 0.5, vx: 0, vy: -18, t: 0.6, max: 0.6, color: FIRE[2], g: -10, size: 1, glow: true }); return; }
    const k = ease(cl(A / 0.3)), a = fade(A, f, 0.8), heat = 1 - cl(A / f.max);
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s), LAVA[0], a * 0.7, 1.4);
    for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, i / 6 * TAU + rnd(f.seed + i), f.r * 0.95, f.seed + i, 4), k, 2.4, a, heat > 0.3 ? LAVA[2] : LAVA[1], LAVA[0]);
  },
  fin_engEmber(g, f, A, u, w, ground) { // 기둥 꼭대기에서 튀어 떨어지는 불똥 (내려앉으면 작게 탄다)
    const k = cl(A / f.ft), hh = f.small ? 14 : 30;
    if (ground) { if (k >= 1) { const a = fade(A, f, 0.3); ditherShape(g, (s) => blobPts(f.x2, f.y2, 6, f.seed, s), LAVA[0], a * 0.7, 1.3); } return; }
    if (k < 1) { const [x, y] = arc(f, k, hh), [px, py] = arc(f, Math.max(0, k - 0.1), hh); stampLine(g, [[px, py], [x, y]], (q) => 1 + q, FIRE, 0.8); flame(g, x, y + 2, f.small ? 5 : 8, 1, f.seed, A); return; }
    this.finOnce(f, 'l', () => this.finChips(f.x2, f.y2 - 2, FIRE, 5, 50, 30, true));
    const a = fade(A, f, 0.3); for (let i = 0; i < 2; i++) flame(g, f.x2 + (i - 0.5) * 4, f.y2 + 1, (f.small ? 4 : 7) * a, a, f.seed + i, A);
  },
  fin_engFireRun(g, f, A, u, w, ground) { // 나부터 겨눈 곳까지 땅을 타고 달리는 불길 (지나간 금에 불이 남는다)
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), run = cl(A / (0.15 + f.n * f.gap)), a = fade(A, f, 0.6);
    const pts = crackPts(f.x, f.y, an, L, f.seed, 5).map(([x, y], i, o) => { const q = i / (o.length - 1); return [lerp(x, lerp(f.x, f.x2, q), 0.6), lerp(y, lerp(f.y, f.y2, q), 0.6)]; });
    if (ground) { crack(g, pts, run, 3, a, run < 1 || A < 1.2 ? LAVA[2] : LAVA[1], LAVA[0]); return; }
    const m = R((pts.length - 1) * run); for (let i = 0; i <= m; i += 2) { const [x, y] = pts[i], q = 1 - cl((A - i / pts.length * run * 0.9) / 1.4); if (q > 0) flame(g, x, y, 4 + 4 * q, a * q, i, A); }
  },

  // ── 서리 파동 ──
  fin_engFrost(g, f, A, u, w, ground) { // 바닥에 번지는 성에 (가지를 치며 자라는 서리 무늬)
    if (!ground) return; const k = ease(cl(A / 0.4)), a = fade(A, f, 0.8) * 0.85;
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s), '#a8d8f0', a * 0.22, 1.6);
    for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + rnd(f.seed + i) * 0.5, pts = crackPts(f.x, f.y, b, f.r * 0.95, f.seed + i, 4);
      crack(g, pts, k, 1.6, a, '#ffffff', ICE[1]);
      for (let j = 3; j < pts.length * k - 1; j += 3) { const [x, y] = pts[j], s2 = j % 2 ? 1 : -1, b2 = b + s2 * 0.9; crack(g, [[x, y], [x + Math.cos(b2) * 5, y + Math.sin(b2) * 3.5]], 1, 1, a * 0.9, null, ICE[2]); } }
  },
  fin_engCrystal(g, f, A, u, w, ground) { // 발밑에서 솟는 얼음 결정 무더기
    const k = ease(cl(A / 0.12)), a = fade(A, f, 0.35), melt = cl((A - f.max + 0.35) / 0.35);
    if (ground) { crack(g, [[f.x - 7, f.y], [f.x, f.y + 1], [f.x + 7, f.y]], 1, 1.5, a, ICE[2], ICE[0]); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.3, rate: 1.6 }); this.finChips(f.x, f.y - 4, ICE, 4, 50, 40); });
    const h = f.h * k * (1 - melt * 0.6); crystal(g, f.x - 4, f.y, h * 0.6, -0.35, a); crystal(g, f.x + 4, f.y, h * 0.7, 0.3, a); crystal(g, f.x, f.y + 1, h, 0.05, a);
  },
  fin_engIceTomb(g, f, A, u, w, ground) { // 적을 가둔 얼음 덩이가 금이 가다 산산이 깨진다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.2)), x = f.x, y = f.y + 2;
    if (A < f.at) { const H2 = 22 * k, W = 10, pts = [[x - W, y], [x - W - 1, y - H2 * 0.6], [x - W * 0.4, y - H2], [x + W * 0.5, y - H2 * 0.95], [x + W + 1, y - H2 * 0.5], [x + W, y]];
      FX.outl(g, pts, ['#3a6a8a', '#a8d8f0', '#ffffff'], 0.55, true);
      const c = cl((A - f.at * 0.5) / (f.at * 0.5)); if (c > 0) crack(g, crackPts(x - 2, y - H2 * 0.8, 1.2, H2 * 0.9, f.seed, 3), c, 1, 0.9, '#ffffff', ICE[0]); return; }
    this.finOnce(f, 'b', () => { sfx('freeze', { vol: 0.5, rate: 0.9 }); });
    const q = cl((A - f.at) / 0.4); for (let i = 0; i < 9; i++) { const an = rnd(f.seed + i) * TAU, d = 4 + q * (16 + rnd(i) * 12), sx = x + Math.cos(an) * d, sy = y - 10 + Math.sin(an) * d * 0.6 + q * q * 14; FX.shard(g, sx, sy, an + q * 4, 5, 1.6, ICE, 1 - q); }
  },
  fin_engIceBranch(g, f, A, u, w, ground) { // 땅을 타고 뻗어 나가는 얼음 가지 (줄을 따라 결정이 차례로 솟는다)
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), k = ease(cl(A / 0.3)), a = fade(A, f, 0.5);
    const pts = crackPts(f.x, f.y, an, L, f.sd + 1, 6);
    if (ground) { crack(g, pts, k, 2.2, a, '#ffffff', ICE[1]); return; }
    for (let i = 4; i < pts.length * k; i += 3) { const [x, y] = pts[i], q = i / pts.length, h = (13 - q * 7) * ease(cl((A - q * 0.3) / 0.12)) * (1 - cl((A - f.max + 0.5) / 0.5) * 0.7); if (h > 1) crystal(g, x, y, h, Math.cos(an) * 0.3, a); }
  },

  // ── 전쟁 나팔 ──
  fin_engHornWave(g, f, A, u, w, ground) { // 나팔 입에서 앞으로 밀려가는 소리결 (끊긴 호 여러 겹 · 흙먼지)
    if (ground) return; const c = Math.cos(f.ang), s = Math.sin(f.ang);
    for (let i = 0; i < 4; i++) { const q = cl((A - i * 0.1) / 0.5); if (q <= 0 || q >= 1) continue; const rr = 10 + q * 64, a = (1 - q) * 0.9, n = R(rr * 1.4);
      for (let j = 0; j < n; j++) { const b = f.ang + (j / n - 0.5) * 1.6; if (((j >> 1) + i) % 3 === 2) continue; const x = f.x + Math.cos(b) * rr, y = f.y + Math.sin(b) * rr * 0.7, mid = 1 - Math.abs(j / n - 0.5) * 2;
        g.fillStyle = hexA(mid > 0.5 ? GOLD[2] : GOLD[1], a * (0.4 + mid * 0.6)); g.fillRect(R(x), R(y), 1, mid > 0.6 ? 2 : 1); } }
    this.finOnce(f, 'd', () => { sfx('windup', { vol: 0.5, rate: 0.8 }); for (let i = 0; i < 8; i++) this.parts.push({ x: f.x + c * 20 + (Math.random() - 0.5) * 20, y: f.y + 10 + (Math.random() - 0.5) * 8, vx: c * 80, vy: s * 50 - 10, t: 0.5, max: 0.5, color: '#a8906a', g: 0, size: 1 }); });
  },
  fin_engFlag(g, f, A, u, w, ground) { // 꽂혀 펄럭이는 전쟁 깃발
    const k = ease(cl(A / 0.2)), a = fade(A, f, 0.4), x = f.x, y = f.y, top = y - 30 + (1 - k) * -20;
    if (ground) { crack(g, [[x - 5, y + 1], [x, y], [x + 5, y + 1]], 1, 1.4, a * k, null); return; }
    stampLine(g, [[x, y], [x, top]], () => 1.4, WOOD, a);
    const pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6; pts.push([x + 1 + q * 14, top + 1 + Math.sin(A * 7 - q * 4) * 2 * q]); } for (let i = 6; i >= 0; i--) { const q = i / 6; pts.push([x + 1 + q * 13, top + 10 + Math.sin(A * 7 - q * 4) * 2 * q - q * 1.5]); }
    FX.outl(g, pts, CLOTH, a); g.fillStyle = hexA(GOLD[2], a); g.fillRect(R(x + 6), R(top + 4 + Math.sin(A * 7 - 1.6) * 0.8), 2, 2); g.fillRect(R(x) - 1, R(top) - 2, 3, 2);
    if (A < 0.22) this.finOnce(f, 's', () => { sfx('step', { vol: 0.5, rate: 0.7 }); this.finChips(x, y, ['#3a2a18', '#7a6040', '#a8906a'], 6, 50, 40); });
  },
  fin_engDrum(g, f, A, u, w, ground) { // 북소리: 발밑 땅이 쿵 울려 흙이 튀고 물결 금
    if (!ground) { this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.4, rate: 0.5 }); this.finChips(f.x, f.y, ['#3a2a18', '#7a6040', '#a8906a'], 10, 70, 60); }); return; }
    const q = ease(cl(A / 0.35)), a = 1 - cl(A / f.max);
    for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + rnd(f.seed) * 0.6, d = 14 + q * 40; crack(g, [[f.x + Math.cos(b) * d * 0.6, f.y + Math.sin(b) * d * 0.4], [f.x + Math.cos(b + 0.15) * d, f.y + Math.sin(b + 0.15) * d * 0.62]], 1, 1.6, a, null, '#2a1e10'); }
  },
  fin_engCharge(g, f, A, u, w, ground) { // 소리에 일어난 혼령 병사가 줄지어 앞으로 내달린다
    if (ground) return; const k = cl((A - f.at) / f.ft); if (k <= 0) return; const face = f.x2 >= f.x ? 1 : -1, x = lerp(f.x, f.x2, ease(k)), y = lerp(f.y, f.y2, ease(k));
    const a = Math.min(cl(k / 0.15), 1 - cl((k - 0.8) / 0.2)) * 0.85;
    for (let i = 1; i <= 3; i++) { const q = Math.max(0, ease(k) - i * 0.07); cloneDraw(this, g, w, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q), a * 0.25 / i, face, true, GHOSTF, A, GOLD); }
    const h = cloneDraw(this, g, w, x, y, a, face, true, GHOSTF, A, GOLD);
    if (h) { const sx = x + face * 7, sy = y - h * 0.5; stampLine(g, [[sx - face * 2, sy + 4], [sx + face * 10, sy - 2]], (q) => (q > 0.75 ? 1 : 1.3), ['#3a2a10', '#d8c890', '#ffffff'], a); }
    if (k < 1 && Math.random() < 0.4) this.parts.push({ x, y: y + 1, vx: -face * 30, vy: -10, t: 0.4, max: 0.4, color: '#a8906a', g: 0, size: 1 });
  },

  // ── 피의 계약 ──
  fin_engBloodBack(g, f, A, u, w, ground) { // 손목에서 흘린 피가 바닥에서 몸으로 다시 스며든다
    if (ground) return; const p = w.player; const a = fade(A, f, 0.6);
    for (let i = 0; i < 6; i++) { const ph = (A * 0.7 + i / 6) % 1, an = rnd(f.seed + i) * TAU, d = 22 * (1 - ph), x = p.x + Math.cos(an) * d, y = p.y + 2 + Math.sin(an) * d * 0.5 - ph * 10; drop(g, x, y, 1.6, BLOOD, a * Math.sin(Math.PI * ph)); }
  },
  fin_engBloodSigil(g, f, A, u, w, ground) { // 땅에 번지는 피의 문양 (가운데서 핏줄이 갈래로 흘러 끝이 고인다)
    if (!ground) return; const k = ease(cl(A / 0.6)), a = fade(A, f, 0.8);
    for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + rnd(f.seed) * 0.5, pts = crackPts(f.x, f.y, b, f.r, f.seed + i * 2, 4); crack(g, pts, k, 2.4, a, BLOOD[2], BLOOD[0]);
      if (k >= 1) { const [x, y] = pts[pts.length - 1]; ditherShape(g, (s) => blobPts(x, y, 3.5, i, s), BLOOD[1], a * 0.8, 1.2); } }
    ditherShape(g, (s) => blobPts(f.x, f.y, 7 * k, f.seed, s), BLOOD[1], a * 0.8, 1.3);
  },
  fin_engVein(g, f, A, u, w, ground) { // 내 몸에서 둘레 적에게 꽂혀 맥박치며 피를 빠는 핏줄
    if (ground) return; follow(f, w); const p = w.player, k = ease(cl(A / 0.15)), a = fade(A, f, 0.3), x1 = p.x, y1 = p.y - 8, x2 = lerp(x1, f.x, k), y2 = lerp(y1, f.y - 6, k);
    const pts = []; for (let i = 0; i <= 10; i++) { const q = i / 10; pts.push([lerp(x1, x2, q), lerp(y1, y2, q) + Math.sin(q * 9 + A * 6) * 2 * Math.sin(Math.PI * q) + Math.sin(Math.PI * q) * 6]); }
    stampLine(g, pts, () => 1.2, BLOOD, a);
    const ph = (A * 2.5) % 1, [bx, by] = pts[R((1 - ph) * 10)]; g.fillStyle = hexA(BLOOD[2], a); g.fillRect(R(bx) - 1, R(by) - 1, 3, 2);
  },
  fin_engBloodSpear(g, f, A, u, w, ground) { // 머리 위에서 핏방울이 솟아 굳어 피의 창이 된다
    if (ground) return; const p = w.player, x = p.x, y = p.y - 34, k = cl(A / f.at);
    for (let i = 0; i < 8; i++) { const q = cl(k * 1.4 - i * 0.06), an = i / 8 * TAU, d = 14 * (1 - q); drop(g, x + Math.cos(an) * d, y + 10 * (1 - q) + Math.sin(an) * d * 0.4, 1.4, BLOOD, 1 - q * 0.6); }
    if (k > 0.4) { const q = ease(cl((k - 0.4) / 0.6)); FX.shard(g, x - 9 * q, y + 1, 0, 18 * q, 2.2, BLOOD, 1); }
  },
  fin_engSpearFly(g, f, A, u, w, ground) { // 피의 창이 날아가 꽂힌다 (꽂힌 창이 피로 녹아내린다)
    if (ground) { if (A > f.ft) { const a = fade(A, f, 0.4); ditherShape(g, (s) => blobPts(f.x2, f.y2 + 8, 9, f.seed, s), BLOOD[1], a * 0.7, 1.3); } return; }
    const an = Math.atan2(f.y2 - f.y, f.x2 - f.x), k = cl(A / f.ft);
    if (k < 1) { const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k); FX.shard(g, x - Math.cos(an) * 18, y - Math.sin(an) * 18, an, 20, 2.4, BLOOD, 1); for (let i = 1; i < 6; i++) { g.fillStyle = hexA(BLOOD[1], 0.6 - i * 0.1); g.fillRect(R(x - Math.cos(an) * (18 + i * 4)), R(y - Math.sin(an) * (18 + i * 4)), 1, 1); } return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.6, rate: 0.9 }); this.finChips(f.x2, f.y2, BLOOD, 14, 110, 50); });
    const q = cl((A - f.ft) / 0.6); FX.shard(g, f.x2 - Math.cos(an) * 14, f.y2 - Math.sin(an) * 14 - q * 0, an, 16 * (1 - q * 0.8), 2.4 * (1 - q * 0.5), BLOOD, 1 - q * 0.5);
  },

  // ── 그림자 걸음 ──
  fin_engShade(g, f, A, u, w, ground) { // 떠난 자리에 남은 그림자 분신 (끝에 먹물로 흩어진다)
    if (ground) return; const a = cl(A / 0.08) * fade(A, f, 0.25) * 0.9; cloneDraw(this, g, w, f.x, f.y, a, f.face, false, SHADEF, A, SHADOW);
    if (A > f.max - 0.25) this.finOnce(f, 'o', () => puff(this, f.x, f.y - 8, SHADOW, 8, 22));
  },
  fin_engInk(g, f, A, u, w, ground) { // 분신이 터지며 튀는 먹물 (바닥 얼룩 + 굽은 먹물 가닥)
    const q = ease(cl(A / 0.25)), a = fade(A, f, 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 6 + q * 10, f.seed, s), INK[0], a * 0.7, 1.4); return; }
    for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + rnd(f.seed + i) * 0.5, L = 6 + q * (12 + rnd(i) * 8), pts = []; for (let j = 0; j <= 4; j++) { const t2 = j / 4; pts.push([f.x + Math.cos(an) * L * t2, f.y - 6 + Math.sin(an) * L * t2 * 0.6 - Math.sin(Math.PI * t2) * 4]); }
      stampLine(g, pts, (t2) => Math.max(0, 2.4 * (1 - t2)), INK, a); }
  },
  fin_engShadowPath(g, f, A, u, w, ground) { // 떠난 자리 → 내린 자리 사이를 긋는 그림자 칼자국 (바닥에 먹 자국)
    const an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), k = ease(cl(A / 0.12)), a = fade(A, f, 0.5);
    if (ground) { crack(g, crackPts(f.x, f.y + 2, an, L * k, f.seed, 6), 1, 2, a * 0.7, SHADOW[2], INK[0]); return; }
    const nx = -Math.sin(an), ny = Math.cos(an);
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 10; i++) { const q = i / 10 * k; pts.push([lerp(f.x, f.x2, q) + nx * s * 4 * Math.sin(Math.PI * q), lerp(f.y, f.y2, q) - 8 + ny * s * 4 * Math.sin(Math.PI * q)]); }
      stampLine(g, pts, (q) => Math.max(0, 2 * Math.sin(Math.PI * q)), SHADOW, a * (s > 0 ? 1 : 0.6)); }
  },
  fin_engBackstab(g, f, A, u, w, ground) { // 등 뒤에서 꿰찌른 칼날이 반대쪽으로 비어져 나온다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.08)), a = fade(A, f, 0.2), y = f.y - 9, x0 = f.x - f.side * 14;
    FX.shard(g, x0, y, f.side > 0 ? 0 : Math.PI, 8 + 20 * k, 2, ['#100818', '#8a6aa8', '#ffffff'], a);
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.5, rate: 1.7 }); this.finChips(f.x + f.side * 6, y, BLOOD, 8, 90, 30); });
  },

  // ── 거울 방벽 ──
  fin_engShardOrbit(g, f, A, u, w, ground) { // 몸 둘레를 돌며 빛을 되비추는 거울 조각
    if (ground) return; const p = w.player, k = cl(A / f.at), a = f.a0 + k * 4.2, x = p.x + Math.cos(a) * 18, y = p.y - 8 + Math.sin(a) * 9;
    if (Math.sin(a) < 0 && false) return; FX.shard(g, x - 3, y, a + Math.PI / 2, 7, 2.4, GLASS, 0.95); if ((A * 9 + f.a0) % 1 < 0.2) FX.glint(g, x, y - 1, 3, '#ffffff', 0.8);
  },
  fin_engShardFly(g, f, A, u, w, ground) { // 날아가 박히는 조각 (거울 · 얼음) — 박히면 반짝 깨진다
    if (ground) return; const P = f.ice ? ICE : GLASS, an = Math.atan2(f.y2 - f.y, f.x2 - f.x), k = cl(A / f.ft);
    if (k < 1) { const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k); FX.shard(g, x - Math.cos(an) * 7, y - Math.sin(an) * 7, an, 8, 2, P, 1); return; }
    this.finOnce(f, 'h', () => { sfx('freeze', { vol: 0.25, rate: 2 }); this.finChips(f.x2, f.y2, P, 5, 60, 20); });
    const q = cl((A - f.ft) / 0.2); if (q < 1) FX.glint(g, f.x2, f.y2, 4 * (1 - q), P[2], 1 - q);
  },
  fin_engGleam(g, f, A, u, w, ground) { // 거울에서 튀어 나가는 빛 한 줄 (끝이 바늘처럼 · 맞은 자리 반짝)
    if (ground) return; const a = 1 - cl(A / f.max); FX.dLine(g, f.x, f.y, f.x2, f.y2, GLASS[1], 1.4, a * 0.8, '#ffffff'); FX.glint(g, f.x2, f.y2, 5 * a, '#ffffff', a);
  },
  fin_engPane(g, f, A, u, w, ground) { // 땅에 솟은 거울판 (테두리 · 비친 빛줄 · 끝에 깨진다)
    const k = ease(cl(A / 0.2)), x = f.x, y = f.y, H2 = 22 * k, W = 6, a = fade(A, f, 0.3);
    if (ground) { ditherShape(g, (s) => blobPts(x, y, 7, f.seed, s, 0.4), '#1a2630', a * 0.5, 1.2); return; }
    if (A > f.max - 0.3) { this.finOnce(f, 'b', () => { sfx('freeze', { vol: 0.35, rate: 1.4 }); this.finChips(x, y - 10, GLASS, 10, 70, 40); }); }
    pane(g, x, y, H2, W, a, A);
  },
  fin_engMirrorHall(g, f, A, u, w, ground) { // 둘레에 선 거울 여섯 사이를 빛이 별 모양으로 튄다 (끝에 거울이 깨진다)
    const k = ease(cl(A / 0.25)), a = fade(A, f, 0.3), pts = f.pts;
    if (ground) { for (const q of pts) ditherShape(g, (s) => blobPts(q.x, q.y, 6, q.x, s, 0.4), '#1a2630', a * 0.45, 1.2); return; }
    for (const q of pts) pane(g, q.x, q.y, 20 * k, 5, a, A + q.x * 0.01);
    for (let j = 0; j < 6; j++) { const t0 = f.at + j * 0.1, q = cl((A - t0) / 0.1); if (q <= 0 || A > f.max - 0.35) continue; const s = pts[(j * 2) % 6], e = pts[(j * 2 + 2) % 6], ex = lerp(s.x, e.x, q), ey = lerp(s.y, e.y, q);
      FX.dLine(g, s.x, s.y - 10, ex, ey - 10, GLASS[1], 1.3, 0.85, '#ffffff'); if (q < 1) FX.glint(g, ex, ey - 10, 4, '#ffffff', 1); }
    if (A > f.max - 0.35) this.finOnce(f, 'b', () => { sfx('freeze', { vol: 0.6, rate: 1.1 }); for (const q of pts) this.finChips(q.x, q.y - 10, GLASS, 6, 70, 40); });
  },

  // ── 영혼 수확 ──
  fin_engSoulPull(g, f, A, u, w, ground) { // 몸에서 뽑혀 나온 혼 (늘어나는 혼 꼬리 · 끝에 몸으로 되돌아간다)
    if (ground) return; follow(f, w); const k = A < f.at ? ease(A / f.at) : 1 - ease(cl((A - f.at) / 0.15)), x = f.x, y = f.y - 8, hx = x, hy = y - 6 - 12 * k;
    const pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6; pts.push([x + Math.sin(q * 4 + A * 10) * 2 * q, lerp(y, hy, q)]); }
    stampLine(g, pts, (q) => 0.8 + q * 1.8, SOUL, 0.75);
    FX.outl(g, blobPts(hx, hy, 3.6, f.seed, 1, 1), SOUL, 0.85); g.fillStyle = '#0a1a1a'; g.fillRect(R(hx) - 2, R(hy) - 1, 1, 1); g.fillRect(R(hx) + 1, R(hy) - 1, 1, 1);
    if (A >= f.at) this.finOnce(f, 'r', () => this.finChips(x, y, SOUL, 4, 40, 20, true));
  },
  fin_engCurseMark(g, f, A, u, w, ground) { // 혼에 새긴 저주 글자 (몸 위에 떠서 일그러진다)
    if (ground) return; follow(f, w); const a = cl(A / 0.1) * fade(A, f, 0.4), x = f.x, y = f.y - 26 - A * 4;
    const glyph = [[-3, -3], [3, -3], [0, -3], [0, 3], [-3, 0], [3, 2], [-2, 3]]; stampLine(g, glyph.slice(0, 4).map(([a2, b]) => [x + a2, y + b]), () => 1, CURSE, a); stampLine(g, glyph.slice(4).map(([a2, b]) => [x + a2, y + b]), () => 1, CURSE, a);
    if (A < 0.1) this.finOnce(f, 's', () => this.finChips(x, y, CURSE, 4, 30, 10, true));
  },
  fin_engScythe(g, f, A, u, w, ground) { // 내 둘레를 휘둘러 지나가는 유령 낫 (날 · 자루 · 지나간 자리에 혼빛 잔상)
    if (ground) return; const p = w.player, k = ease(cl((A - f.at) / 0.3)), a = fade(A, f, 0.2), b0 = f.face > 0 ? -2.2 : -0.9, sw = f.face * TAU * 0.9, b = b0 + sw * k, rr = 30;
    for (let i = 1; i <= 5; i++) { const bb = b - f.face * i * 0.18; if ((bb - b0) * f.face < 0) break; const x = p.x + Math.cos(bb) * rr, y = p.y - 6 + Math.sin(bb) * rr * 0.6; FX.shard(g, x, y, bb + f.face * Math.PI / 2, 12, 2, SOUL, a * 0.3 / i * 2); }
    const hx = p.x + Math.cos(b) * 8, hy = p.y - 6 + Math.sin(b) * 5, tx = p.x + Math.cos(b) * rr, ty = p.y - 6 + Math.sin(b) * rr * 0.6;
    stampLine(g, [[hx, hy], [tx, ty]], () => 1.2, ['#0a1a1a', '#5a7a74', '#b8d8d0'], a);
    const bl = []; for (let i = 0; i <= 8; i++) { const q = i / 8, bb = b + f.face * (Math.PI / 2) * q * 1.1; bl.push([tx + Math.cos(bb) * 16 * q, ty + Math.sin(bb) * 10 * q]); }
    stampLine(g, bl, (q) => Math.max(0.6, 2.6 * Math.sin(Math.PI * (0.2 + q * 0.8))), SOUL, a);
    if (A > f.at) this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.5, rate: 1.1 }));
  },
  fin_engSoulFly(g, f, A, u, w, ground) { // 거둔 혼이 머리 위 낫으로 날아간다
    if (ground) return; const k = cl(A / f.ft); if (k >= 1) return; const [x, y] = arc(f, ease(k), 10), [px, py] = arc(f, ease(Math.max(0, k - 0.15)), 10);
    stampLine(g, [[px, py], [x, y]], (q) => 0.6 + q * 1.4, SOUL, 0.7); FX.outl(g, blobPts(x, y, 2.6, f.seed, 1, 1), SOUL, 0.9);
  },
  fin_engReaper(g, f, A, u, w, ground) { // 머리 위에 혼을 모은 큰 낫이 떠올랐다가 땅을 내려친다
    const p = w.player, x = p.x, y = p.y;
    if (ground) { if (A > f.at + 0.25) { const a = fade(A, f, 0.4); for (let i = 0; i < 6; i++) crack(g, crackPts(x, y + 2, i / 6 * TAU + 0.3, 40, f.seed + i, 5), ease(cl((A - f.at - 0.25) / 0.2)), 2, a, SOUL[1], '#0a1210'); } return; }
    const rise = ease(cl(A / f.at)), sw = ease(cl((A - f.at) / 0.25)), a = fade(A, f, 0.3), b = -Math.PI * 0.55 + sw * Math.PI * 0.95, hx = x - 4, hy = y - 40 * rise + sw * 30;
    const tx = hx + Math.cos(b) * 26, ty = hy + Math.sin(b) * 26;
    stampLine(g, [[hx - Math.cos(b) * 10, hy - Math.sin(b) * 10], [tx, ty]], () => 1.6, ['#0a1a1a', '#5a7a74', '#b8d8d0'], a);
    const bl = []; for (let i = 0; i <= 10; i++) { const q = i / 10, bb = b + Math.PI / 2 * 1.2 * q; bl.push([tx + Math.cos(bb) * 26 * q, ty + Math.sin(bb) * 18 * q]); }
    stampLine(g, bl, (q) => Math.max(0.8, 4 * Math.sin(Math.PI * (0.2 + q * 0.8))), SOUL, a);
    if (A < f.at) for (let i = 0; i < Math.min(8, f.n + 2); i++) { const an = A * 5 + i / Math.max(3, f.n) * TAU; FX.glint(g, tx + Math.cos(an) * 8, ty + Math.sin(an) * 4, 2, SOUL[2], 0.7); }
    if (A > f.at + 0.25) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.7 }); this.finChips(x, y, SOUL, 16, 110, 60, true); });
  },

  // ── 번개 ──
  fin_engBolt(g, f, A, u, w, ground) { // 번개 한 줄기 (하늘에서면 땅에 그을음 · 깜빡이며 꺾임이 바뀐다)
    if (ground) { if (f.sky) { const a = fade(A, f, 0.3); for (let i = 0; i < 5; i++) crack(g, crackPts(f.x2, f.y2 + 2, i / 5 * TAU, 10, f.seed + i, 3), 1, 1.4, a, BOLT[1], '#1a1408'); } return; }
    const a = 1 - cl(A / f.max), sd = f.seed + R(A * 30); if (a <= 0 || (A > 0.08 && R(A * 40) % 3 === 0)) return;
    drawBolt(g, boltPts(f.x, f.y, f.x2, f.y2, sd), a, f.thick); if (A < 0.05) this.finOnce(f, 's', () => { sfx(f.sky ? 'crack' : 'cast', { vol: 0.4, rate: 1.3 }); this.finChips(f.x2, f.y2 - 2, BOLT, 5, 70, 30, true); });
  },
  fin_engStatic(g, f, A, u, w, ground) { // 몸에 남은 잔전류 (몸 둘레를 기는 짧은 전기 가닥)
    if (ground) return; follow(f, w); const a = fade(A, f, 0.3); if (R(A * 30) % 2) return;
    for (let i = 0; i < 2; i++) { const b = rnd(f.seed + R(A * 30) + i) * TAU, x = f.x + Math.cos(b) * 7, y = f.y - 8 + Math.sin(b) * 8; drawBolt(g, boltPts(x, y, x + Math.cos(b + 1.6) * 7, y + Math.sin(b + 1.6) * 6, f.seed + i + R(A * 30), 0.5), a * 0.9, 1); }
  },
  fin_engNet(g, f, A, u, w, ground) { // 맞은 적끼리 이어진 번개 그물 (줄이 저마다 깜빡인다)
    if (ground) return; const a = fade(A, f, 0.3), P = f.ids.map((id, i) => { const e = enemyAt(w, id); return e ? { x: e.x, y: e.y - 6 } : { x: f.pts[i].x, y: f.pts[i].y - 6 }; });
    let n = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { n++; if ((R(A * 24) + n) % 3 === 0) continue; drawBolt(g, boltPts(P[i].x, P[i].y, P[j].x, P[j].y, f.seed + n * 5 + R(A * 24), 0.15), a * 0.8, 1); }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('cast', { vol: 0.5, rate: 0.8 }));
  },
  fin_engSpark(g, f, A, u, w, ground) { // 칠 때 튀는 불티 · 전기 불꽃 (꺾여 튀는 줄 몇 가닥)
    if (ground) return; const P = f.pal === 'fire' ? FIRE : BOLT, q = ease(cl(A / 0.2)), a = 1 - cl(A / f.max);
    for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + rnd(f.seed + i) * 0.7, d1 = 2 + q * 6, d2 = 5 + q * (10 + rnd(i) * 6); if (f.pal === 'fire') { stampLine(g, [[f.x + Math.cos(b) * d1, f.y + Math.sin(b) * d1 * 0.7], [f.x + Math.cos(b) * d2, f.y + Math.sin(b) * d2 * 0.7 + q * q * 6]], (t2) => 1.4 - t2, P, a); }
      else drawBolt(g, boltPts(f.x + Math.cos(b) * d1, f.y + Math.sin(b) * d1, f.x + Math.cos(b) * d2, f.y + Math.sin(b) * d2, f.seed + i, 0.5), a, 1); }
    if (A < 0.05) this.finOnce(f, 's', () => sfx(f.pal === 'fire' ? 'cast' : 'cast', { vol: 0.25, rate: 2 }));
  },

  // ── 무기 부여 ──
  fin_engVenomPop(g, f, A, u, w, ground) { // 짙어진 독이 몸 안에서 부풀어 터진다 (초록 줄기가 사방으로)
    if (ground) { const a = fade(A, f, 0.3); ditherShape(g, (s) => blobPts(f.x, f.y + 3, 14 * ease(cl(A / 0.2)), f.seed, s), VENOM[0], a * 0.7, 1.4); return; }
    follow(f, w); const q = ease(cl(A / 0.25)), a = fade(A, f, 0.3);
    for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + rnd(f.seed + i) * 0.4, L = 4 + q * (16 + rnd(i) * 8), pts = []; for (let j = 0; j <= 4; j++) { const t2 = j / 4; pts.push([f.x + Math.cos(b) * L * t2, f.y - 8 + Math.sin(b) * L * t2 * 0.6 + t2 * t2 * q * 6]); } stampLine(g, pts, (t2) => Math.max(0, 2.2 * (1 - t2)), VENOM, a); }
    this.finOnce(f, 's', () => sfx('hitHeavy', { vol: 0.35, rate: 1.4 }));
  },
  fin_engVine(g, f, A, u, w, ground) { // 땅을 뚫고 솟아 적을 후려치는 독 덩굴 (밑동부터 휘어 끝이 늦게 닿는다)
    const a = fade(A, f, 0.3), k = cl(A / f.at), sink = cl((A - f.max + 0.3) / 0.3);
    if (ground) { crack(g, [[f.x - 6, f.y + 1], [f.x, f.y], [f.x + 6, f.y + 1]], 1, 2, a, VINE[2], MUD[0]); return; }
    const up = ease(cl(k / 0.5)), lash = ease(cl((k - 0.5) / 0.5)), H2 = 30 * up * (1 - sink), pts = [];
    for (let i = 0; i <= 10; i++) { const q = i / 10, tx = lerp(f.x, f.x2, lash * q ** 1.6), ty = lerp(f.y - H2 * q, f.y2, lash * q ** 1.6); pts.push([tx + Math.sin(q * 6 + A * 8) * 2 * q * (1 - lash), ty]); }
    stampLine(g, pts, (q) => Math.max(0.8, 3.4 * (1 - q * 0.75)), VINE, a);
    for (let i = 3; i < 10; i += 3) { const [x, y] = pts[i]; g.fillStyle = hexA(VINE[2], a); g.fillRect(R(x) + 2, R(y) - 1, 2, 1); }
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('swing', { vol: 0.4, rate: 0.9 }); this.finChips(f.x2, f.y2, VENOM, 6, 70, 30); });
  },
  fin_engCrescent(g, f, A, u, w, ground) { // 칼끝에서 날아가는 불 초승달 (지나간 길에 불길 · 끝에서 흩어진다)
    const an = Math.atan2(f.y2 - f.y, f.x2 - f.x), k = cl(A / f.ft), a = fade(A, f, 0.5);
    if (ground) { const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); crack(g, crackPts(f.x, f.y + 6, an, L * k, f.seed, 6), 1, 2, a * 0.8, A < f.ft + 0.8 ? LAVA[2] : LAVA[1], LAVA[0]); return; }
    for (let i = 0; i < 8; i++) { const q = i / 8; if (q > k) break; const qa = 1 - cl((A - q * f.ft) / 1.2); if (qa > 0) flame(g, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q) + 6, 3 + 4 * qa, a * qa, i, A); }
    if (k >= 1) return; const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k);
    ditherShape(g, FX.crescPts(x - Math.cos(an) * 8, y - Math.sin(an) * 8, an, 14, 6, 2.4, 0.9), FIRE[1], 0.95, 1.4);
    ditherShape(g, FX.crescPts(x - Math.cos(an) * 8, y - Math.sin(an) * 8, an, 13, 3, 2.0, 0.9), FIRE[2], 0.95, 1.2);
    if (A < 0.05) this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.5, rate: 1.3 }));
  },
  fin_engShatter(g, f, A, u, w, ground) { // 언 몸을 쳐서 얼음이 깨져 흩어진다
    if (ground) return; const q = ease(cl(A / 0.45)), a = 1 - cl(A / f.max);
    this.finOnce(f, 's', () => sfx('freeze', { vol: 0.45, rate: 1.2 }));
    for (let i = 0; i < 8; i++) { const an = rnd(f.seed + i) * TAU, d = 3 + q * (12 + rnd(i) * 10), x = f.x + Math.cos(an) * d, y = f.y - 10 + Math.sin(an) * d * 0.6 + q * q * 12; FX.shard(g, x, y, an + q * 3, 4 + rnd(i) * 3, 1.4, ICE, a); }
  },
  fin_engIceBloom(g, f, A, u, w, ground) { // 결정 꽃잎이 겹겹이 자랐다가 산산이 깨져 날아간다
    const k = cl(A / f.at), a = fade(A, f, 0.4);
    if (ground) { const q = ease(cl(A / 0.3)); for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y, i / 8 * TAU, 34 * q, f.seed + i, 4), 1, 1.4, a, '#ffffff', ICE[1]); return; }
    if (k < 1) { for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + ring * 0.5, gr = ease(cl(k * 1.6 - ring * 0.5)); if (gr <= 0) continue; const L = (ring ? 12 : 20) * gr, bx = f.x + Math.cos(an) * 3, by = f.y + Math.sin(an) * 2;
      FX.shard(g, bx, by - 4, an - (ring ? 0.6 : 0.3) * Math.PI * 0.5 * (Math.sin(an) > 0 ? -1 : 1) * 0, L, 2.6, ICE, 0.95); } crystal(g, f.x, f.y, 16 * ease(k), 0, 1); return; }
    this.finOnce(f, 'b', () => { sfx('freeze', { vol: 0.7, rate: 0.8 }); this.addDecal?.('frost', f.x, f.y, 30, 4); });
    const q = cl((A - f.at) / 0.5); for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + rnd(i) * 0.3, d = 6 + q * (34 + rnd(i * 3) * 16), x = f.x + Math.cos(an) * d, y = f.y - 6 + Math.sin(an) * d * 0.6 - Math.sin(Math.PI * q) * 10; FX.shard(g, x, y, an + q * 5, 5 + rnd(i) * 3, 1.6, ICE, 1 - q); }
  },
};

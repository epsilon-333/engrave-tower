// 누구나 쓰는 스킬 46~59번째 핵 단계 그림 (sim/hand/common4.js 의 사건 { t: 'fin', s: 'cD…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 갈래마다 재료: 그림자(분신 · 먹물 · 칼) · 얼음(발굽 · 고드름 · 얼음 덩이 · 서리 말) · 저주(종 · 글자 · 사슬 · 무덤 금 · 망자의 손) · 바람(숨 · 잎 · 바람 칼날)
// 금빛 문양 · 금실 · 쇠 갈고리 촉 · 불씨 낙인 · 불새 · 피 웅덩이 · 핏줄기 · 붕대 · 약병 · 빛의 손 · 샘물 · 부적 · 육각 비늘 · 큰 방패 (빛기둥 · 맨 고리 · 원뿔 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const SHADOW = ['#07050b', '#2e2238', '#8a6aa8'], INK = ['#040308', '#1c1424', '#5a4470'];
const ICE = ['#1a3a5a', '#7cc8f0', '#eaffff'], CURSE = ['#120818', '#5a2a7a', '#c890f0'], BRONZE = ['#1a1008', '#5a4a3a', '#a09070'];
const WIND = ['#2a4a3a', '#9ad8b8', '#f0fff4'], LEAF = ['#1a3010', '#4a8a2a', '#a8d860'], GOLD = ['#3a2a06', '#d8a828', '#fff4b0'];
const STEEL = ['#16161e', '#8a90a0', '#eef2ff'], IRON = ['#0e0e12', '#4a4c58', '#a8acb8'], FIRE = ['#3a0e04', '#e8601a', '#ffe070'];
const BLOOD = ['#2a0606', '#a01818', '#f06050'], CLOTH = ['#5a5248', '#d8d0c0', '#ffffff'], WATER = ['#0e2a4a', '#4aa0e0', '#d8f4ff'];
const GHOST = ['#101a18', '#5a7a70', '#c0e0d0'], PAPER = ['#5a4a2a', '#e8dcb0', '#fffbe8'], HEX = ['#1a3050', '#8ad0ff', '#ffffff'];
const SHADEF = 'brightness(0.22) sepia(1) hue-rotate(225deg) saturate(2.4)', FROSTF = 'brightness(1.9) saturate(0.25) sepia(0.3) hue-rotate(170deg)';
const pl = (w) => w.player;
const follow = (f, w, key = 'id', kx = 'x', ky = 'y') => { const e = enemyAt(w, f[key]); if (e) { f[kx] = e.x; f[ky] = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const rot = (pts, x, y, a, sy = 1) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([px, py]) => [x + px * c - py * s, y + (px * s + py * c) * sy]); };
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
const dot = (g, x, y, col, a, s = 1) => { g.fillStyle = hexA(col, a); g.fillRect(R(x), R(y), s, s); };
const spark = (r, x, y, col, vy = -16, t = 0.5, g = -6) => r.parts.push({ x, y, vx: (Math.random() - 0.5) * 16, vy, t, max: t, color: col, g, size: 1 });

// 칼자국 (휘어진 초승달 · 가운데 굵고 끝이 바늘처럼)
function cutLine(g, x1, y1, x2, y2, w, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.85, 1.5);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, w * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
function knife(g, x, y, ang, a = 1, tint = '') { const im = sprite('weapon_knife', tint); if (!im) return; g.save(); g.globalAlpha = a; g.translate(R(x), R(y)); g.rotate(ang + Math.PI / 2); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore(); }
function cloneDraw(r, g, w, x, y, a, face, pose, A, clipY) {
  const im = raceImg(w, pose === 'dash' || pose === 'thrust' ? 'run' : 'idle', R(A * 10), SHADEF, face < 0); if (!im) return;
  g.save(); if (clipY != null) { g.beginPath(); g.rect(x - 30, clipY - 60, 60, 60); g.clip(); }
  g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore();
  dot(g, x + face * 2 - 1, y - im.height * 0.62, '#c890ff', a); dot(g, x + face * 2 + 1, y - im.height * 0.62, '#c890ff', a);
  if (pose === 'thrust') knife(g, x + face * 8, y - im.height * 0.42, face > 0 ? 0 : Math.PI, a, SHADEF);
  if (Math.random() < 0.2) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - Math.random() * im.height, vx: 0, vy: -14, t: 0.5, max: 0.5, color: SHADOW[2], g: -4, size: 1 });
}
function inkPuddle(g, x, y, r, sd, a) { ditherShape(g, (s) => blobPts(x, y, r, sd, s, 0.4), INK[0], a * 0.8, 1.4); ditherShape(g, (s) => blobPts(x - r * 0.2, y - 1, r * 0.5, sd + 2, s, 0.35), INK[1], a * 0.6, 1.2); }
// 얼음 조각 하나 (밑동이 굵고 끝이 뾰족 · 면이 둘)
function icicle(g, x, y, h, lean, a, w = 2.6) { const tx = x + lean * h, ty = y - h; FX.outl(g, [[x - w, y], [tx, ty], [x + w, y]], ICE, a); g.fillStyle = hexA(ICE[2], a); for (let i = 1; i < h * 0.8; i += 2) g.fillRect(R(lerp(x - w * 0.3, tx, i / h)), R(lerp(y, ty, i / h)), 1, 1); }
// 땅의 금
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.6; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) { const n = Math.min(pts.length, Math.max(2, R(pts.length * k))); for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
  for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) dot(g, x, y, glow, a * 0.9); } } }
// 사슬
function chain(g, x1, y1, x2, y2, a, P = IRON, sag = 0) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.floor(L / 3.5)), flat = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  for (let i = 0; i <= n; i++) { const q = i / n, x = R(lerp(x1, x2, q)), y = R(lerp(y1, y2, q) + Math.sin(Math.PI * q) * sag);
    if (i % 2) { g.fillStyle = hexA(P[0], a); if (flat) g.fillRect(x - 1, y - 1, 3, 1); else g.fillRect(x - 1, y - 1, 1, 3); dot(g, x, y, P[2], a); continue; }
    g.fillStyle = hexA(P[0], a); g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3);
    g.fillStyle = hexA(P[1], a); g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); } }
// 손 하나 (손바닥 + 손가락 넷 + 엄지 · curl 0 펼침 → 1 움켜쥠) · 위를 향한다
function hand(g, x, y, s, curl, P, a, flip = 1) {
  ditherShape(g, (k) => [[x - 3 * s * k, y], [x - 3.4 * s * k, y - 4 * s], [x + 3.4 * s * k, y - 4 * s], [x + 3 * s * k, y]], P[1], a, 1.3);
  for (let i = 0; i < 4; i++) { const bx = x + (-2.4 + i * 1.6) * s, by = y - 4 * s, L = (3.2 + (i === 1 || i === 2 ? 0.8 : 0)) * s, lean = (i - 1.5) * 0.12;
    const pts = [[bx, by], [bx + lean * L, by - L * (1 - curl * 0.4)], [bx + lean * L + curl * L * 0.5 * flip * 0, by - L * (1 - curl) * 0.9 - curl * 1]]; stampLine(g, pts, () => Math.max(1, s * 1.1), P, a); }
  stampLine(g, [[x + 3 * s * flip, y - 1.5 * s], [x + (4.6 - curl * 2) * s * flip, y - (3.6 + curl) * s]], () => Math.max(1, s * 1.1), P, a);
}
// 금빛 문양 (네 갈래 획 · k 만큼 그려졌다)
function rune(g, x, y, s, k, a, P = GOLD) { const st = [[[0, -7], [0, 7]], [[0, -3], [-5, -6]], [[0, -3], [5, -6]], [[0, 2], [-4, 6]], [[0, 2], [4, 6]], [[-3, 0], [3, 0]]];
  st.forEach((seg, i) => { const q = cl(k * st.length - i); if (q <= 0) return; const [[ax, ay], [bx, by]] = seg; stampLine(g, [[x + ax * s, y + ay * s], [x + lerp(ax, bx, q) * s, y + lerp(ay, by, q) * s]], () => 1, P, a); });
  if (k >= 1) for (const [dx, dy] of [[0, -9], [-6, 0], [6, 0], [0, 9]]) dot(g, x + dx * s, y + dy * s, P[2], a * (0.5 + 0.5 * Math.sin(Date.now() / 120 + dx))); }
// 불 혀 (아래 둥글고 위로 흔들리며 가늘게)
function flame(g, x, y, h, A, a, P = FIRE, sd = 0) { const sw = Math.sin(A * 14 + sd) * h * 0.18; ditherShape(g, (k) => [[x - h * 0.32 * k, y], [x - h * 0.22 * k + sw * 0.4, y - h * 0.5], [x + sw, y - h * k], [x + h * 0.24 * k + sw * 0.4, y - h * 0.45], [x + h * 0.32 * k, y]], P[1], a, 1.3);
  ditherShape(g, (k) => [[x - h * 0.14 * k, y], [x + sw * 0.6, y - h * 0.55 * k], [x + h * 0.14 * k, y]], P[2], a, 1.1); }
// 물방울 (아래가 둥글고 위가 뾰족)
function drop(g, x, y, s, P, a) { ditherShape(g, (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * k]); } o.push([x, y - s * 2 * k]); return o; }, P[1], a, 1.2); dot(g, x - s * 0.4, y - s * 0.2, P[2], a); }
// 육각 비늘 하나
function hexTile(g, x, y, r, a, P = HEX) { const pts = []; for (let i = 0; i < 6; i++) pts.push([x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * 0.8]); ditherShape(g, () => pts, P[1], a * 0.45, 1); for (let i = 0; i < 6; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % 6]; stampLine(g, [[x1, y1], [x2, y2]], () => 1, [P[1], P[2], '#ffffff'], a * 0.9); } dot(g, x - r * 0.3, y - r * 0.3, '#ffffff', a); }
// 쇠 갈고리 촉이 박힌 화살 (an: 날아온 쪽 · open: 갈고리가 벌어짐)
function barbArrow(g, x, y, an, open, a, heavy) { const c = Math.cos(an), s = Math.sin(an), L = heavy ? 14 : 11;
  stampLine(g, [[x - c * L, y - s * L], [x, y]], () => (heavy ? 1.6 : 1.1), ['#1c120a', '#6a4626', '#9a7046'], a);
  for (const k of [1, -1]) { const b = an + Math.PI + k * (0.4 + open * 0.8); stampLine(g, [[x, y], [x + Math.cos(b) * 4, y + Math.sin(b) * 4]], () => 1, IRON, a); }
  for (const k of [1, -1]) dot(g, x - c * L + s * k * 2, y - s * L - c * k * 2, '#e8e0c8', a); }

export const Common4FxMethods = {
  // ── 분신 ──
  fin_cDLunge(g, f, A, u, w, ground) { // 그림자에서 솟아 적에게 달려들어 찌른다
    const at = f.at, face = f.x2 >= f.x ? 1 : -1; follow(f, w, 'id', 'x2', 'y2');
    if (ground) { if (A < at + 0.2) inkPuddle(g, f.x, f.y + 1, 7 * ease(cl(A / 0.1)), 3, 1 - cl((A - at) / 0.2)); return; }
    if (A < at) { const k = ease(cl(A / at)); cloneDraw(this, g, w, f.x, f.y + (1 - k) * 16, 0.9 * k, face, 'stand', A, f.y + 2); return; }
    const k = ease(cl((A - at) / 0.16)), a = (1 - cl((A - at - 0.25) / 0.25)) * 0.9, tx = f.x2 - face * 10, x = lerp(f.x, tx, k), y = lerp(f.y, f.y2, k);
    for (let i = 1; i <= 3; i++) { const q = Math.max(0, k - i * 0.14); cloneDraw(this, g, w, lerp(f.x, tx, q), lerp(f.y, f.y2, q), a * 0.22, face, 'dash', A); }
    cloneDraw(this, g, w, x, y, a, face, k >= 1 ? 'thrust' : 'dash', A); if (k >= 1) this.finOnce(f, 's', () => sfx('dash', { vol: 0.35, rate: 1.4 }));
  },
  fin_cDCut(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = 1 - cl((A - 0.15) / 0.25), L = 16, c = Math.cos(f.ang), s = Math.sin(f.ang);
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.35, rate: 1.5 }); this.finChips(f.x, f.y - 8, SHADOW, 4, 70, 30); });
    cutLine(g, f.x - c * L, f.y - 8 - s * L * 0.7, lerp(f.x - c * L, f.x + c * L, k), lerp(f.y - 8 - s * L * 0.7, f.y - 8 + s * L * 0.7, k), 2.4, SHADOW, a, 4); },
  fin_cDShadePop(g, f, A, u, w, ground) { // 분신이 다해 먹물로 터지며 칼이 사방으로
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.3) / 0.4);
    if (ground) { for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + 0.3, d = 6 + k * (12 + rnd(i) * 10); ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + 1 + Math.sin(an) * d * 0.45, 2 + rnd(i * 3) * 2, i, s, 0.6), INK[1], a * 0.8, 1.2); } inkPuddle(g, f.x, f.y + 1, 9, 5, a); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.45, rate: 1.3 }); this.finChips(f.x, f.y - 8, SHADOW, 12, 120, 40); });
    if (A < 0.12) cloneDraw(this, g, w, f.x, f.y + A * 60, 1 - A / 0.12, 1, 'stand', A, f.y + 2);
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + 0.6, d = 4 + k * 32; knife(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6, an, a, SHADEF); } },
  fin_cDCross(g, f, A, u, w, ground) { // 분신 둘이 양쪽에서 엇갈려 지나가며 X 로 벤다
    if (ground) return; follow(f, w);
    for (let s = 0; s < 2; s++) { const t0 = 0.08 + s * 0.12, k = cl((A - t0) / 0.16), an = f.ang + s * Math.PI / 2, c = Math.cos(an), sn = Math.sin(an);
      if (k > 0 && k < 1) { const x = f.x + c * lerp(-34, 34, ease(k)), y = f.y + sn * lerp(-34, 34, ease(k)) * 0.5; cloneDraw(this, g, w, x, y, 0.85, c >= 0 ? 1 : -1, 'dash', A); }
      if (k >= 0.5) { const a = 1 - cl((A - t0 - 0.25) / 0.3), q = ease(cl((k - 0.5) * 3)); this.finOnce(f, 'c' + s, () => { sfx('swing', { vol: 0.4, rate: 1.3 + s * 0.2 }); this.finChips(f.x, f.y - 8, ['#2a0606', '#a01818', '#f06050'], 4, 80, 30); });
        cutLine(g, f.x - c * 18, f.y - 8 - sn * 12, lerp(f.x - c * 18, f.x + c * 18, q), lerp(f.y - 8 - sn * 12, f.y - 8 + sn * 12, q), 2.6, SHADOW, a, 3); } } },
  fin_cDLegion(g, f, A, u, w, ground) { // 그 적 둘레의 먹물에서 그림자 여섯이 솟아 한꺼번에 찌른다
    follow(f, w); const at = f.at, a = fade(A, f, 0.35);
    for (let i = 0; i < 6; i++) { const an = f.a0 + i * TAU / 6, rise = ease(cl((A - i * 0.04) / 0.25)), ins = ease(cl((A - at + 0.08) / 0.1)), d = lerp(32, 20, ins), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55;
      if (ground) { inkPuddle(g, f.x + Math.cos(an) * 32, f.y + Math.sin(an) * 32 * 0.55 + 1, 6 * rise, i, a); continue; }
      cloneDraw(this, g, w, x, y + (1 - rise) * 16, a * 0.9 * rise, Math.cos(an) > 0 ? -1 : 1, A > at - 0.08 ? 'thrust' : 'stand', A + i, y + 2); }
    if (ground) return;
    if (A > at) { this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); this.finChips(f.x, f.y - 8, ['#2a0606', '#a01818', '#f06050'], 14, 130, 40); });
      const k = ease(cl((A - at) / 0.12)), b = 1 - cl((A - at - 0.2) / 0.3); for (let i = 0; i < 6; i++) { const an = f.a0 + i * TAU / 6; cutLine(g, f.x + Math.cos(an) * 26, f.y - 8 + Math.sin(an) * 14, f.x + Math.cos(an) * 26 * (1 - k * 2), f.y - 8 + Math.sin(an) * 14 * (1 - k * 2), 1.8, SHADOW, b, 2); } } },

  // ── 서리 돌진 ──
  fin_cDHoof(g, f, A, u, w, ground) { // 발굽 자국이 얼며 얼음 조각이 솟는다
    const a = fade(A, f, 0.5), side = f.i % 2 ? 3 : -3, nx = -Math.sin(f.ang) * side, ny = Math.cos(f.ang) * side * 0.5, x = f.x + nx, y = f.y + ny;
    if (ground) { const c = Math.cos(f.ang), s = Math.sin(f.ang); for (let i = -2; i <= 2; i++) { const b = f.ang + Math.PI / 2 + i * 0.6; dot(g, x + Math.cos(b) * 2.5 - c, y + Math.sin(b) * 1.5, ICE[0], a * 0.8); }
      dot(g, x, y, ICE[1], a * 0.6, 2); if (A > f.at) ditherShape(g, (k) => blobPts(x, y, 5, f.i, k, 0.5), ICE[2], a * 0.35, 1.3); return; }
    if (A < f.at) return; const k = ease(cl((A - f.at) / 0.12)); this.finOnce(f, 's', () => { if (f.i % 3 === 0) sfx('freeze', { vol: 0.3, rate: 1.4 }); this.finChips(x, y, ICE, 3, 40, 30, true); });
    for (let j = 0; j < 3; j++) icicle(g, x + (j - 1) * 3, y + (j === 1 ? 0 : 1), (4 + rnd(f.i * 3 + j) * 6) * k, (j - 1) * 0.25, a, 1.6); },
  fin_cDIcicle(g, f, A, u, w, ground) { // 멈춘 자리에서 고드름이 부채꼴로 뻗어 땅에 꽂힌다
    const k = cl(A / f.ft), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), x = lerp(f.x, f.x2, k), y = lerp(f.y - 6, f.y2, k) - Math.sin(Math.PI * k) * 8, a = fade(A, f, 0.4);
    if (ground) { if (k >= 1) ditherShape(g, (s) => blobPts(f.x2, f.y2 + 1, 5, 2, s, 0.5), ICE[1], a * 0.4, 1.3); return; }
    if (k < 1) { const c = Math.cos(an), s = Math.sin(an); FX.outl(g, [[x + c * 6, y + s * 3], [x - s * 2, y + c * 2], [x - c * 8, y - s * 4], [x + s * 2, y - c * 2]], ICE, 1); if (Math.random() < 0.5) spark(this, x, y, ICE[2], 4, 0.3, 0); return; }
    this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, ICE, 4, 50, 30)); icicle(g, f.x2, f.y2 + 1, 9, Math.cos(an) * 0.5, a, 2.2); },
  fin_cDIceBlock(g, f, A, u, w, ground) { // 처음 받힌 적이 얼음 덩이에 갇힌다
    follow(f, w); const k = ease(cl(A / 0.12)), a = fade(A, f, 0.1), x = f.x, y = f.y + 2, W = 11 * k, H = 22 * k;
    if (ground) { ditherShape(g, (s) => blobPts(x, y, 14 * k, 4, s, 0.45), ICE[1], a * 0.45, 1.4); return; }
    this.finOnce(f, 's', () => sfx('freeze', { vol: 0.6, rate: 0.9 }));
    const body = [[x - W, y], [x - W - 2, y - H * 0.55], [x - W * 0.5, y - H], [x + W * 0.4, y - H - 3], [x + W + 1, y - H * 0.6], [x + W, y]];
    ditherShape(g, () => body, ICE[1], a * 0.45, 1); FX.outl(g, body, [ICE[0], 'rgba(0,0,0,0)', ICE[2]], a, false);
    stampLine(g, [[x - W * 0.5, y - H], [x - W * 0.2, y - 2]], () => 1, [ICE[1], ICE[2], '#ffffff'], a * 0.7); stampLine(g, [[x + W * 0.4, y - H - 3], [x + W * 0.5, y - H * 0.3]], () => 1, [ICE[1], ICE[2], '#ffffff'], a * 0.5);
    if (Math.random() < 0.15) spark(this, x + (Math.random() - 0.5) * W * 2, y - Math.random() * H, '#ffffff', -4, 0.4, 0); },
  fin_cDShatter(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('crack', { vol: 0.7, rate: 1.3 }); this.finChips(f.x, f.y - 10, ICE, 18, 130, 50); });
    const k = ease(cl(A / 0.4)), a = 1 - cl((A - 0.3) / 0.4); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.4, d = 4 + k * 22; icicle(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6 + k * k * 8, 5, Math.cos(an + A * 8), a, 1.6); } },
  fin_cDSteed(g, f, A, u, w, ground) { // 서리 백마가 같은 길을 다시 내달린다 (말 그림을 얼려서)
    if (A < f.at) return; const k = cl((A - f.at) / f.ft), pts = f.pts, n = pts.length - 1; if (n < 1) return;
    const at = (q) => { const t = q * n, i = Math.min(n - 1, Math.floor(t)), r = t - i; return [lerp(pts[i][0], pts[i + 1][0], r), lerp(pts[i][1], pts[i + 1][1], r)]; };
    const [x, y] = at(k), face = pts[n][0] >= pts[0][0] ? 1 : -1, a = 1 - cl((A - f.at - f.ft) / 0.3);
    if (ground) { for (let i = 0; i < 10; i++) { const [sx, sy] = at(k * i / 10); dot(g, sx, sy + 2, ICE[2], a * 0.35 * (i / 10), 2); } return; }
    const fs = frames('c_horse', 'run'); if (!fs?.length) return; this.finOnce(f, 's', () => sfx('dash', { vol: 0.6, rate: 0.8 }));
    for (let i = 3; i >= 0; i--) { const [gx, gy] = at(Math.max(0, k - i * 0.08)), im = sprite(fs[R(A * 14) % fs.length], FROSTF, false, face < 0); if (!im) continue;
      g.save(); g.globalAlpha = (i ? 0.2 : 0.9) * a; g.drawImage(im, R(gx - im.width / 2), R(gy - im.height + 3)); g.restore(); }
    if (Math.random() < 0.7) spark(this, x - face * 8, y - 6 - Math.random() * 10, ICE[2], -6, 0.5, 0); },

  // ── 죽음의 종 ──
  fin_cDBell(g, f, A, u, w, ground) { // 저주받은 종이 내려와 울린다
    const down = ease(cl(A / 0.25)), a = fade(A, f, 0.35), x = f.x, by = f.y - lerp(70, 40, down);
    let hit = -1; f.tolls.forEach((t, i) => { if (A >= t) hit = i; }); const since = hit >= 0 ? A - f.tolls[hit] : 9, sw = Math.sin(A * 5) * 0.08 + (since < 0.5 ? Math.sin(since * 22) * 0.3 * (1 - since / 0.5) : 0);
    if (ground) { ditherShape(g, (s) => blobPts(x, f.y + 2, 14, 3, s, 0.4), '#000000', a * 0.3 * down, 1.4); return; }
    if (hit >= 0) this.finOnce(f, 't' + hit, () => { sfx('hitHeavy', { vol: 0.8, rate: 0.45 }); sfx('echo', { vol: 0.5, rate: 0.6 }); this.finChips(x, by + 14, CURSE, 8, 60, 10, true); });
    g.save(); g.translate(R(x), R(by)); g.rotate(sw);
    stampLine(g, [[0, -10], [0, -16]], () => 1.5, BRONZE, a); // 고리
    const body = [[-3, -10], [-5, -8], [-6, 0], [-8, 8], [-11, 12], [11, 12], [8, 8], [6, 0], [5, -8], [3, -10]];
    FX.outl(g, body, BRONZE, a); stampLine(g, [[-9, 10], [9, 10]], () => 1, ['#1a1008', '#7a6a50', '#c8b890'], a);
    for (let i = -1; i <= 1; i++) dot(g, i * 3, 2, CURSE[2], a * (0.6 + 0.4 * Math.sin(A * 8 + i))); // 새겨진 저주 글자
    stampLine(g, [[Math.sin(-sw * 3) * 3, 8], [Math.sin(-sw * 3) * 4, 14]], () => 1.6, IRON, a); g.restore(); // 추
    if (since < 0.6) for (let i = 0; i < 2; i++) if (Math.random() < 0.5) this.parts.push({ x: x + (Math.random() - 0.5) * 20, y: by + 12, vx: (Math.random() - 0.5) * 30, vy: 20, t: 0.6, max: 0.6, color: CURSE[1 + (i % 2)], g: 30, size: 1 }); },
  fin_cDGlyph(g, f, A, u, w, ground) { // 적 머리 위에 저주 글자가 찍혀 터진다
    if (ground) return; follow(f, w); const x = f.x, y = f.y - 26, k = cl(A / (f.at * 0.8)), a = 1 - cl((A - f.at - 0.1) / 0.25);
    const G = [[[-3, -4], [3, -4], [0, 4]], [[-3, 4], [0, -4], [3, 4], [-3, 0], [3, 0]], [[-3, -4], [3, 4], [0, 0], [3, -4], [-3, 4]], [[0, -5], [0, 5], [-3, -1], [3, -1]]][f.g];
    if (A < f.at) { const n = Math.max(2, R(G.length * k)); stampLine(g, G.slice(0, n).map(([dx, dy]) => [x + dx, y + dy]), () => 1, CURSE, 0.95); return; }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.35, rate: 0.7 }); this.finChips(x, y, CURSE, 8, 90, 20, true); });
    const e = ease(cl((A - f.at) / 0.25)); G.forEach(([dx, dy], i) => { if (i) stampLine(g, [[x + G[i - 1][0] * (1 + e * 2), y + G[i - 1][1] * (1 + e * 2)], [x + dx * (1 + e * 2), y + dy * (1 + e * 2)]], () => 1, CURSE, a); }); },
  fin_cDBellChain(g, f, A, u, w, ground) { // 종에서 사슬이 뻗어 적을 끌어온다
    if (ground) return; follow(f, w, 'id', 'x2', 'y2'); const k = ease(cl(A / 0.25)), a = fade(A, f, 0.35), tx = lerp(f.x, f.x2, k), ty = lerp(f.y, f.y2 - 6, k);
    chain(g, f.x, f.y, tx, ty, a, IRON, A < 0.3 ? 6 : 1); if (k >= 1) { this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.35, rate: 0.8 })); stampLine(g, [[tx - 3, ty - 2], [tx + 3, ty + 2]], () => 1.4, IRON, a); } },
  fin_cDGrave(g, f, A, u, w, ground) { // 두 번째 울림에 땅이 여덟 갈래로 무덤처럼 갈라진다
    const k = ease(cl(A / 0.3)), a = fade(A, f, 0.5);
    if (ground) { for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y + 2, f.a0 + i * TAU / 8, f.len, i + 3), k, 3, a, CURSE[2]); return; }
    this.finOnce(f, 's', () => sfx('crack', { vol: 0.7, rate: 0.6 }));
    for (let i = 0; i < 8; i++) if (Math.random() < 0.35 * a) { const an = f.a0 + i * TAU / 8, d = Math.random() * f.len * k; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.6, vx: 0, vy: -18, t: 0.7, max: 0.7, color: i % 2 ? GHOST[2] : CURSE[1], g: -8, size: 1 }); } },
  fin_cDHands(g, f, A, u, w, ground) { // 땅에서 망자의 손이 솟아 발목을 움켜쥔다
    follow(f, w); const a = fade(A, f, 0.3), up = ease(cl(A / 0.18)), curl = cl((A - 0.15) / 0.12) * 0.6;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 12, 5, s, 0.45), INK[0], a * 0.7, 1.3); return; }
    this.finOnce(f, 's', () => this.finChips(f.x, f.y + 2, ['#1e140a', '#6a4a2c', '#b08a5a'], 5, 40, 30));
    g.save(); g.beginPath(); g.rect(f.x - 30, f.y - 40, 60, 42); g.clip();
    for (const s of [-1, 1]) hand(g, f.x + s * 7, f.y + 2 + (1 - up) * 18, 1.8, curl, GHOST, a, s); g.restore(); },

  // ── 고요한 호흡 ──
  fin_cDInhale(g, f, A, u, w, ground) { // 둘레의 바람이 입으로 모여든다
    if (ground) return; const p = pl(w), mx = p.x + p.dir * 3, my = p.y - 13, a = fade(A, f, 0.2);
    for (let i = 0; i < 6; i++) { const an = f.seed + i * TAU / 6, q = cl((A - i * 0.05) / 0.6); if (q <= 0 || q >= 1) continue; const d = 34 * (1 - ease(q)), pts = [];
      for (let j = 0; j < 6; j++) { const dd = d + j * 3, b = an + j * 0.12; pts.push([mx + Math.cos(b) * dd, my + Math.sin(b) * dd * 0.6]); }
      pts.forEach(([x, y], j) => dot(g, x, y, j ? WIND[1] : WIND[2], a * (1 - j / 6))); }
    if (A > 0.6) this.finOnce(f, 'h', () => { for (let i = 0; i < 4; i++) spark(this, p.x + (Math.random() - 0.5) * 10, p.y - Math.random() * 16, '#b8ffcc', -18, 0.6); }); },
  fin_cDLeaves(g, f, A, u, w, ground) { // 떨어지는 잎이 몸에 내려앉아 막이 된다
    if (ground) return; const p = pl(w), a = fade(A, f, 0.4);
    for (let i = 0; i < 9; i++) { const t0 = i * 0.12, k = ease(cl((A - t0) / 1.0)); if (A < t0) continue;
      const sx = p.x + (rnd(i + f.seed) - 0.5) * 50, sy = p.y - 50, tx = p.x + (rnd(i * 3 + f.seed) - 0.5) * 12, ty = p.y - 4 - rnd(i * 7) * 14, x = lerp(sx, tx, k) + Math.sin(A * 4 + i) * 4 * (1 - k), y = lerp(sy, ty, k);
      const an = A * 3 * (1 - k) + i; for (const [dx, dy, c] of [[0, 0, LEAF[1]], [Math.cos(an), Math.sin(an), LEAF[2]], [-Math.cos(an), -Math.sin(an), LEAF[0]]]) dot(g, x + dx, y + dy, c, a * (k >= 1 ? 0.75 : 1)); } },
  fin_cDExhale(g, f, A, u, w, ground) { // 다 고른 숨을 길게 내뱉는다: 바람줄이 끝을 말며 앞으로
    const c = Math.cos(f.ang), s = Math.sin(f.ang), k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.4) / 0.4);
    if (ground) { for (let i = 0; i < 8; i++) { const d = 20 + k * 80 * rnd(i), o = (rnd(i * 5) - 0.5) * 30; dot(g, f.x + c * d - s * o, f.y + 3 + s * d + c * o * 0.5, '#c8b898', a * 0.5, 2); } return; }
    this.finOnce(f, 's', () => sfx('whoosh', { vol: 0.5, rate: 1.1 }));
    for (let j = -2; j <= 2; j++) { const o = j * 7, L = 100 * k * (0.75 + rnd(j + 3) * 0.25), pts = [];
      for (let d = 6; d < L; d += 3) pts.push([f.x + c * d - s * (o + Math.sin(d * 0.15 + A * 9 + j) * 2), f.y - 8 + s * d + c * (o + Math.sin(d * 0.15 + A * 9 + j) * 2) * 0.6]);
      pts.forEach(([x, y], i) => { if ((i >> 1) % 4 !== 3) dot(g, x, y, i > pts.length - 4 ? WIND[2] : WIND[1], a * (0.4 + 0.6 * i / pts.length)); });
      const e = pts[pts.length - 1]; if (e) for (let q = 0; q < 5; q++) { const b = f.ang + q * 1.1; dot(g, e[0] + Math.cos(b) * 2.5, e[1] + Math.sin(b) * 2, WIND[2], a); } } },
  fin_cDWindBlade(g, f, A, u, w, ground) { // 내뱉은 숨이 바람 칼날이 되어 날아간다
    if (ground) return; const k = cl(A / f.ft), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), a = 1 - cl((A - f.ft) / 0.15);
    cutLine(g, x - s * 10 - c * 3, y + c * 10 * 0.7, x + s * 10 - c * 3, y - c * 10 * 0.7, 2.2, WIND, a, -5);
    for (let i = 0; i < 3; i++) for (let d = 4; d < 16; d += 2) dot(g, x - c * (d + 4) + s * (i - 1) * 5, y - s * (d + 4) - c * (i - 1) * 4, WIND[1], a * (1 - d / 16)); },

  // ── 공명의 표식 ──
  fin_cDRune(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const sc = f.small ? 0.7 : 1, k = cl(A / 0.4), a = fade(A, f, 0.3), bob = Math.sin(A * 3) * 1.5;
    rune(g, f.x, f.y - 30 + bob, sc, k, a); if (Math.random() < 0.1) spark(this, f.x + (Math.random() - 0.5) * 10, f.y - 28, GOLD[2], -10, 0.5); },
  fin_cDRuneFlash(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.25)), a = 1 - cl((A - 0.2) / 0.25), y = f.y - 30, sc = f.small ? 0.7 : 1;
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.4, rate: 1.6 }); this.finChips(f.x, y, GOLD, 8, 90, 10, true); });
    rune(g, f.x, y - k * 3, sc * (1 + k * 0.6), 1, a);
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.5, d = (4 + k * 14) * sc; dot(g, f.x + Math.cos(an) * d, y + Math.sin(an) * d * 0.7, i % 2 ? GOLD[2] : GOLD[1], a, 2); }
    if (A < 0.1) FX.glint(g, f.x, y, 4, '#ffffff', 1 - A / 0.1); },
  fin_cDThread(g, f, A, u, w, ground) { // 문양에서 곁의 적에게 금실이 튄다
    if (ground) return; follow(f, w, 'id2', 'x2', 'y2'); const k = ease(cl(A / 0.15)), a = 1 - cl((A - 0.2) / 0.25), x1 = f.x, y1 = f.y - 22, x2 = f.x2, y2 = f.y2 - 10, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    const n = Math.ceil(L * k); for (let i = 0; i < n; i++) { const q = i / L, o = Math.sin(q * 9 + f.seed + A * 20) * 3 * Math.sin(Math.PI * q); dot(g, lerp(x1, x2, q) + nx * o, lerp(y1, y2, q) + ny * o, i % 3 ? GOLD[1] : GOLD[2], a); }
    if (k >= 1) { this.finOnce(f, 's', () => this.finChips(x2, y2, GOLD, 4, 50, 10, true)); FX.glint(g, x2, y2, 3, '#ffffff', a); } },
  fin_cDRuneBreak(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1.6 }); this.finChips(f.x, f.y - 30, GOLD, 16, 120, 20, true); });
    const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.2) / 0.4); g.save(); for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(s < 0 ? f.x - 20 : f.x, f.y - 50, 20, 40); g.clip(); rune(g, f.x + s * k * 6, f.y - 30 + k * k * 10, 1, 1, a); g.restore(); } g.restore(); },
  fin_cDShard(g, f, A, u, w, ground) { if (ground) return; follow(f, w, 'id2', 'x2', 'y2'); const k = cl(A / f.ft), an = Math.atan2(f.y2 - 8 - f.y, f.x2 - f.x), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 8, k), a = 1 - cl((A - f.ft) / 0.2);
    const c = Math.cos(an), s = Math.sin(an); stampLine(g, [[x - c * 10, y - s * 10], [x, y]], (q) => 0.6 + q * 1.4, GOLD, a); FX.glint(g, x, y, 2, '#ffffff', a);
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hit', { vol: 0.4, rate: 1.5 }); this.finChips(x, y, GOLD, 5, 70, 20, true); }); },

  // ── 흡수의 화살 ──
  hp_cDBarbArrow(pr) { const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), H5 = pr.hst >= 5, L = H5 ? 18 : 14;
    stampLine(g, [[pr.x - c * L, pr.y - s * L], [pr.x - c * 3, pr.y - s * 3]], () => (H5 ? 1.6 : 1.2), ['#1c120a', '#6a4626', '#9a7046'], 1);
    FX.outl(g, [[pr.x + c * 3, pr.y + s * 3], [pr.x - c * 3 - s * 2.6, pr.y - s * 3 + c * 2.6], [pr.x - c * 1.5, pr.y - s * 1.5], [pr.x - c * 3 + s * 2.6, pr.y - s * 3 - c * 2.6]], H5 ? IRON : STEEL, 1);
    for (const k of [1, -1]) { dot(g, pr.x - c * L + s * k * 2, pr.y - s * L - c * k * 2, '#e8e0c8', 1); dot(g, pr.x - c * (L - 2) + s * k * 1.5, pr.y - s * (L - 2) - c * k * 1.5, '#e8e0c8', 1); } },
  fin_cDBarbs(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w); if (!e) return; const open = ease(cl(A / 0.12)), a = fade(A, f, 0.3), x = f.x - Math.cos(f.ang) * 2, y = f.y - 7;
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.4, rate: 1.4 }); this.finChips(x, y, BLOOD, 4, 60, 30); }); barbArrow(g, x, y, f.ang, open, a, f.max >= 3 && f.max < 12); },
  fin_cDSiphon(g, f, A, u, w, ground) { // 박힌 촉에서 쇳빛 실이 나에게 기운을 끌어온다
    if (ground) return; follow(f, w); const p = pl(w), x1 = f.x, y1 = f.y - 7, x2 = p.x, y2 = p.y - 10, a = 1 - cl((A - 0.45) / 0.25), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    for (let i = 0; i < L; i += 2) { const q = i / L, o = Math.sin(q * 6 + f.seed) * 4 * Math.sin(Math.PI * q); dot(g, lerp(x1, x2, q) + nx * o, lerp(y1, y2, q) + ny * o, STEEL[1], a * 0.5); }
    for (let j = 0; j < 3; j++) { const q = cl(A / 0.5 - j * 0.15), o = Math.sin(q * 6 + f.seed) * 4 * Math.sin(Math.PI * q); if (q > 0 && q < 1) { const x = lerp(x1, x2, q) + nx * o, y = lerp(y1, y2, q) + ny * o; dot(g, x - 1, y - 1, STEEL[2], a, 2); dot(g, x - 2, y, '#9ad0ff', a * 0.6); } } },
  fin_cDBarbFly(g, f, A, u, w, ground) { if (ground) return; follow(f, w, 'id2', 'x2', 'y2'); const k = cl(A / f.ft), an = Math.atan2(f.y2 - 6 - f.y, f.x2 - f.x), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 6, k) - Math.sin(Math.PI * k) * 6; barbArrow(g, x, y, an, 0, 1, false); },
  fin_cDSplinter(g, f, A, u, w, ground) { // 박힌 촉이 터져 쇳조각이 뒤로 뿜는다
    const k = ease(cl(A / 0.25)), a = 1 - cl((A - 0.2) / 0.45), c = Math.cos(f.ang), s = Math.sin(f.ang);
    if (ground) { for (let i = 0; i < 9; i++) { const b = f.ang + (rnd(i) - 0.5) * 1.1, d = 10 + k * 26 * rnd(i * 3); dot(g, f.x + Math.cos(b) * d, f.y + 2 + Math.sin(b) * d * 0.5, IRON[0], a * 0.7, 2); } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.4 }); this.finChips(f.x, f.y - 7, BLOOD, 6, 80, 30); this.finChips(f.x, f.y - 7, IRON, 8, 140, 20); });
    for (let i = 0; i < 9; i++) { const b = f.ang + (rnd(i + 2) - 0.5) * 1.1, d = 4 + k * (20 + rnd(i) * 18), x = f.x + Math.cos(b) * d, y = f.y - 7 + Math.sin(b) * d * 0.6; stampLine(g, [[x - Math.cos(b) * 4, y - Math.sin(b) * 3], [x, y]], () => 1, IRON, a); }
    if (A < 0.1) FX.glint(g, f.x + c * 3, f.y - 7 + s * 2, 5, '#ffe8c0', 1 - A / 0.1); },

  // ── 화염 부여 ──
  fin_cDBrand(g, f, A, u, w, ground) { // 친 자리에 불씨 낙인이 찍혔다가 타오른다
    if (ground) return; follow(f, w); const x = f.x, y = f.y - 7;
    if (A < f.at) { const gl = 0.6 + 0.4 * Math.sin(A * 20); stampLine(g, [[x - 2, y - 2], [x, y + 2], [x + 2, y - 2]], () => 1, FIRE, gl); return; }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.35, rate: 1.2 }); this.finChips(x, y, FIRE, 5, 50, 30, true); });
    const k = ease(cl((A - f.at) / 0.12)), a = 1 - cl((A - f.at - 0.15) / 0.25); for (let i = -1; i <= 1; i++) flame(g, x + i * 4, y + 6, (10 - Math.abs(i) * 3) * k, A, a, FIRE, i * 2); },
  fin_cDFirebird(g, f, A, u, w, ground) { // 칼에서 불새가 날아간다: 날개를 치며 꼬리 불을 끈다
    if (ground) return; const k = cl(A / f.ft), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), a = 1 - cl((A - f.ft) / 0.3), fl = Math.sin(A * 30);
    this.finOnce(f, 's', () => sfx('cast', { vol: 0.5, rate: 1.3 }));
    for (let i = 1; i < 9; i++) { const q = i * 3; flame(g, x - c * q + Math.sin(A * 20 + i) * 1.5, y - s * q + 3, 6 - i * 0.5, A + i, a * (1 - i / 10), FIRE, i); }
    for (const sd of [-1, 1]) { const wy = sd * (6 + fl * 4); FX.outl(g, rot([[2, 0], [-2, wy * 0.4], [-6, wy], [-3, wy * 0.3]], x, y, an), FIRE, a); }
    FX.outl(g, rot([[6, 0], [2, -2], [-4, 0], [2, 2]], x, y, an), FIRE, a); dot(g, x + c * 4, y + s * 4 - 1, '#ffffff', a);
    if (k >= 1) this.finOnce(f, 'h', () => this.finChips(x, y, FIRE, 10, 100, 30, true)); },
  fin_cDFlameArc(g, f, A, u, w, ground) { // 켤 때 불을 입은 칼이 앞을 크게 그으며 불길이 남는다
    const k = ease(cl(A / 0.16)), a = 1 - cl((A - 0.2) / 0.4);
    if (ground) { for (let i = 0; i < 9; i++) { const b = f.ang + lerp(-0.7, 0.7, i / 8); if (i / 8 > k) break; dot(g, f.x + Math.cos(b) * 52, f.y + 3 + Math.sin(b) * 52 * 0.6, '#2a1408', a * 0.6, 3); } return; }
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.6, rate: 1.1 }));
    const pts = []; for (let i = 0; i <= 14; i++) { const q = i / 14; if (q > k) break; const b = f.ang + lerp(-0.7, 0.7, q); pts.push([f.x + Math.cos(b) * 50, f.y - 6 + Math.sin(b) * 50 * 0.6]); }
    if (pts.length > 1) cutLine(g, pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], 4, FIRE, a, -10);
    pts.forEach(([x, y], i) => { if (i % 2) flame(g, x, y + 6, 6 + (i % 4), A, a * 0.8, FIRE, i); }); },
  fin_cDEmberStep(g, f, A, u, w, ground) { const a = fade(A, f, 0.6);
    if (ground) { ditherShape(g, (s) => [[f.x - 2 * s, f.y], [f.x - 1.5 * s, f.y - 3 * s], [f.x + 1.5 * s, f.y - 3 * s], [f.x + 2 * s, f.y]], '#1a0a04', a * 0.8, 1.3); dot(g, f.x, f.y - 1, FIRE[1], a * (0.5 + 0.5 * Math.sin(A * 9 + f.seed))); return; }
    if (A < f.max - 0.8) flame(g, f.x, f.y, 4 + Math.sin(A * 7 + f.seed) * 1.2, A, a * 0.8, FIRE, f.seed); },

  // ── 피를 마시는 일격 ──
  fin_cDBloodPool(g, f, A, u, w, ground) { const k = ease(cl(A / 0.25)), a = fade(A, f, 0.6);
    if (ground) { for (let i = 0; i < 9; i++) { const an = rnd(f.seed + i) * TAU, d = f.r * Math.sqrt(rnd(i * 3 + 1)) * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5, sz = 1 + R(rnd(i * 7) * 2);
        g.fillStyle = hexA(BLOOD[0], a * 0.9); g.fillRect(R(x) - sz, R(y), sz * 2 + 1, sz); dot(g, x, y, BLOOD[1], a, sz); if (i % 3 === 0) dot(g, x - 1, y, BLOOD[2], a * 0.7); 
        if (i % 2) for (let j = 1; j < 4; j++) dot(g, x + Math.cos(an) * j * 2, y + Math.sin(an) * j, BLOOD[1], a * (1 - j / 4)); } return; }
    if (Math.random() < 0.05) spark(this, f.x + (Math.random() - 0.5) * f.r, f.y, BLOOD[2], -8, 0.4, 0); },
  fin_cDBackCut(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.12)), a = 1 - cl((A - 0.15) / 0.3), c = Math.cos(f.ang), s = Math.sin(f.ang), L = 30;
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.5, rate: 0.9 }); this.finChips(f.x + c * 24, f.y - 8, BLOOD, 8, 90, 30); });
    const x1 = f.x + c * 26 + s * L * 0.8, y1 = f.y - 8 + s * 16 - c * L * 0.5, x2 = f.x + c * 26 - s * L * 0.8, y2 = f.y - 8 + s * 16 + c * L * 0.5;
    cutLine(g, x1, y1, lerp(x1, x2, k), lerp(y1, y2, k), 3.4, BLOOD, a, 8); },
  fin_cDVein(g, f, A, u, w, ground) { // 적에게서 핏줄기가 나에게 흘러든다
    if (ground) return; follow(f, w); const p = pl(w), x1 = f.x, y1 = f.y - 8, x2 = p.x, y2 = p.y - 10, a = 1 - cl((A - 0.6) / 0.3);
    for (let i = 0; i < 9; i++) { const q = cl(A / 0.6 - i * 0.06); if (q <= 0 || q >= 1) continue; const x = lerp(x1, x2, q), y = lerp(y1, y2, q) - Math.sin(Math.PI * q) * 14; drop(g, x, y, 1.1, BLOOD, a); }
    if (A > 0.6) this.finOnce(f, 'h', () => this.finChips(x2, y2, BLOOD, 4, 30, 20, true)); },
  fin_cDBloodBlade(g, f, A, u, w, ground) { // 마신 피로 세운 피의 대검을 앞으로 내리친다
    const p = pl(w), at = f.at, form = ease(cl(A / 0.3)), sw = ease(cl((A - at) / 0.1)), a = fade(A, f, 0.4), c = Math.cos(f.ang), s = Math.sin(f.ang);
    if (ground) { if (A > at) for (let d = 10; d < 92; d += 6) ditherShape(g, (k) => blobPts(p.x + c * d, p.y + 2 + s * d * 0.6, 3 + rnd(d) * 3, d, k, 0.5), BLOOD[0], a * 0.7, 1.3); return; }
    const tilt = lerp(-Math.PI / 2, Math.atan2(s * 0.6, c), sw), L = 48 * form, bx = p.x, by = p.y - 10, tx = bx + Math.cos(tilt) * L, ty = by + Math.sin(tilt) * L, nx = -Math.sin(tilt), ny = Math.cos(tilt);
    FX.outl(g, [[bx + nx * 2, by + ny * 2], [lerp(bx, tx, 0.85) + nx * 5, lerp(by, ty, 0.85) + ny * 5], [tx, ty], [lerp(bx, tx, 0.85) - nx * 5, lerp(by, ty, 0.85) - ny * 5], [bx - nx * 2, by - ny * 2]], BLOOD, a);
    stampLine(g, [[bx + nx * 7, by + ny * 7], [bx - nx * 7, by - ny * 7]], () => 2, ['#1a0404', '#601010', '#c03030'], a);
    if (A < at) for (let i = 0; i < 2; i++) spark(this, bx + (Math.random() - 0.5) * 30, by + 10, BLOOD[2], -30, 0.4, -20);
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); this.finChips(p.x + c * 50, p.y, BLOOD, 18, 140, 50); }); },

  // ── 응급 처치 ──
  fin_cDBandage(g, f, A, u, w, ground) { // 붕대를 칭칭 감는다 (굳으면 금빛)
    if (ground) return; const p = pl(w), a = fade(A, f, 0.4), P = f.hard && A > 0.5 ? ['#6a5a30', '#e8dca0', '#fff8d0'] : CLOTH;
    for (let i = 0; i < 4; i++) { const k = ease(cl((A - i * 0.1) / 0.2)), y = p.y - 4 - i * 4, W = 6 - Math.abs(i - 1.5); if (k <= 0) continue;
      stampLine(g, [[p.x - W, y + 1], [lerp(p.x - W, p.x + W, k), y - 1 + k]], () => 1.4, P, a); }
    if (A > 0.45) { dot(g, p.x - 1, p.y - 10, '#d83030', a); dot(g, p.x, p.y - 11, '#d83030', a); dot(g, p.x, p.y - 10, '#d83030', a); dot(g, p.x + 1, p.y - 10, '#d83030', a); dot(g, p.x, p.y - 9, '#d83030', a); }
    if (A > 0.4 && A < 0.5) this.finOnce(f, 's', () => { for (let i = 0; i < 5; i++) spark(this, p.x + (Math.random() - 0.5) * 12, p.y - Math.random() * 16, '#9dffb0', -20, 0.6); }); },
  fin_cDStomp(g, f, A, u, w, ground) { // 털고 일어나며 발을 굴러 흙먼지가 옆으로 퍼진다
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.3) / 0.45);
    if (ground) { for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 6 + f.seed, 16, i), k, 2, a * 0.7); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.55, rate: 1.2 }); this.finChips(f.x, f.y, ['#1e140a', '#6a4a2c', '#b08a5a'], 10, 90, 30); });
    for (let i = 0; i < 6; i++) { const an = (i < 3 ? 0 : Math.PI) + (i % 3 - 1) * 0.35, d = 6 + k * (24 + (i % 3) * 8), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.45 - k * 4; ditherShape(g, (s) => blobPts(x, y, 4 + k * 3, i, s, 0.7), '#9a8a6a', a * 0.55, 1.5); } },
  fin_cDPotion(g, f, A, u, w, ground) { // 약병이 날아가 깨지고 약물이 고여 반짝인다
    const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 4, k) - Math.sin(Math.PI * k) * 30, a = fade(A, f, 0.6);
    if (ground) { if (k >= 1) { const q = ease(cl((A - f.ft) / 0.2)); for (let i = 0; i < 14; i++) { const an = rnd(i + 4) * TAU, d = 24 * Math.sqrt(rnd(i * 5 + 2)) * q, x = f.x2 + Math.cos(an) * d, y = f.y2 + 1 + Math.sin(an) * d * 0.5;
        g.fillStyle = hexA('#1e5a34', a * 0.8); g.fillRect(R(x) - 2, R(y), 4, 2); dot(g, x - 1, y, '#5ad08a', a, 2); if (i % 4 === 0) dot(g, x, y - 1, '#e0fff0', a * (0.5 + 0.5 * Math.sin(A * 6 + i))); } } return; }
    if (k < 1) { g.save(); g.translate(R(x), R(y)); g.rotate(A * 12); FX.outl(g, [[-3, 4], [-3, -1], [-1, -3], [-1, -5], [1, -5], [1, -3], [3, -1], [3, 4]], ['#1a2a24', '#5ad08a', '#e0fff0'], 1); dot(g, -1, -6, '#8a6038', 1, 2); g.restore(); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.5, rate: 2 }); this.finChips(f.x2, f.y2 - 4, ['#1a2a24', '#5ad08a', '#e0fff0'], 14, 100, 50); });
    if (Math.random() < 0.2 * a) spark(this, f.x2 + (Math.random() - 0.5) * 30, f.y2 + (Math.random() - 0.5) * 8, '#c8ffd8', -12, 0.6); },

  // ── 치유의 손 ──
  fin_cDCupHands(g, f, A, u, w, ground) { if (ground) return; const p = pl(w), k = ease(cl(A / 0.35)), a = fade(A, f, 0.5) * 0.75;
    for (const s of [-1, 1]) hand(g, p.x + s * lerp(18, 9, k), p.y + 2, 1.6, k * 0.6, GOLD, a, -s);
    if (Math.random() < 0.3) spark(this, p.x + (Math.random() - 0.5) * 16, p.y - Math.random() * 12, GOLD[2], -14, 0.6); },
  fin_cDLightDrip(g, f, A, u, w, ground) { // 넘친 빛이 떨어져 발밑에 빛 꽃이 핀다
    const k = cl(A / 0.25), a = fade(A, f, 0.4);
    if (ground) { if (k >= 1) { const q = ease(cl((A - 0.25) / 0.2)); for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + 0.3; dot(g, f.x + Math.cos(an) * 3 * q, f.gy + Math.sin(an) * 2 * q, GOLD[1], a, 2); } dot(g, f.x, f.gy, '#ffffff', a); } return; }
    if (k < 1) drop(g, f.x, lerp(f.y, f.gy, k * k), 1.4, GOLD, 1); else this.finOnce(f, 's', () => this.finChips(f.x, f.gy, GOLD, 5, 40, 20, true)); },
  fin_cDNeedle(g, f, A, u, w, ground) { if (ground) return; follow(f, w, 'id2', 'x2', 'y2'); const k = cl(A / f.ft), x2 = f.x2, y2 = f.y2 - 8, x = lerp(f.x, x2, k), y = lerp(f.y, y2, k), a = 1 - cl((A - f.ft) / 0.25);
    stampLine(g, [[lerp(f.x, x2, Math.max(0, k - 0.35)), lerp(f.y, y2, Math.max(0, k - 0.35))], [x, y]], (q) => 0.5 + q * 0.6, GOLD, a); FX.glint(g, x, y, 2, '#ffffff', a);
    if (k >= 1) this.finOnce(f, 'h', () => this.finChips(x, y, GOLD, 4, 60, 10, true)); },
  fin_cDPalm(g, f, A, u, w, ground) { // 하늘에서 커다란 빛의 손바닥이 내리누른다
    const at = f.at, k = ease(cl(A / at)), a = fade(A, f, 0.45), y = lerp(f.y - 90, f.y + 6, A < at ? k * k : 1) - (A > at + 0.4 ? (A - at - 0.4) * 30 : 0);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 10 + 14 * k, 2, s, 0.45), '#000000', a * 0.3, 1.4); if (A > at) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 6 + 0.3, 26, i + 1), ease(cl((A - at) / 0.2)), 2, a, GOLD[2]); return; }
    hand(g, f.x, y, 4.2, A > at ? 0.15 : 0, GOLD, a * 0.85);
    if (A > at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); this.finChips(f.x, f.y, GOLD, 16, 130, 30, true); }); },

  // ── 회복의 샘 ──
  fin_cDSpurt(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => sfx('drop', { vol: 0.5, rate: 0.8 }));
    for (let i = 0; i < 10; i++) { const t0 = i * 0.05, q = cl((A - t0) / 0.6); if (q <= 0 || q >= 1) continue; const an = rnd(i) * TAU, d = 6 + q * 18, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5 - Math.sin(Math.PI * q) * (22 + rnd(i * 3) * 10); drop(g, x, y, 1.2, WATER, 1 - q * 0.5); } },
  fin_cDSpit(g, f, A, u, w, ground) { follow(f, w, 'id2', 'x2', 'y2'); const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y - 4, f.y2 - 6, k) - Math.sin(Math.PI * k) * 24, a = 1 - cl((A - f.ft) / 0.4);
    if (ground) { if (k >= 1) ditherShape(g, (s) => blobPts(f.x2, f.y2 + 1, 7, 3, s, 0.5), WATER[1], a * 0.4, 1.3); return; }
    if (k < 1) { drop(g, x, y, 1.8, WATER, 1); for (let i = 1; i < 4; i++) { const q = Math.max(0, k - i * 0.06); dot(g, lerp(f.x, f.x2, q), lerp(f.y - 4, f.y2 - 6, q) - Math.sin(Math.PI * q) * 24, WATER[2], 0.7 - i * 0.15); } return; }
    this.finOnce(f, 's', () => { sfx('drop', { vol: 0.4, rate: 1.4 }); this.finChips(f.x2, f.y2 - 6, WATER, 8, 70, 40); }); },
  fin_cDScald(g, f, A, u, w, ground) { if (ground) return; follow(f, w); for (let i = 0; i < 3; i++) { const q = cl(A / 0.5 - i * 0.15); if (q <= 0) continue; ditherShape(g, (s) => blobPts(f.x + (i - 1) * 4, f.y - 4 - q * 12, 2 + q * 2, i, s, 0.8), '#e8f4ff', (1 - q) * 0.6, 1.3); } },
  fin_cDGeyser(g, f, A, u, w, ground) { // 샘이 간헐천으로 뿜어 오른다: 물기둥이 솟았다 물방울로 쏟아진다
    const up = ease(cl(A / 0.25)), down = cl((A - 0.55) / 0.5), H = 60 * up * (1 - down * 0.8), a = fade(A, f, 0.35);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, f.r * 0.8 * up, 5, s, 0.5), WATER[1], a * 0.45, 1.4); return; }
    this.finOnce(f, 's', () => { sfx('drop', { vol: 0.8, rate: 0.5 }); sfx('hitHeavy', { vol: 0.4, rate: 1.4 }); });
    for (let y = 0; y < H; y += 4) { const wd = 6 + Math.sin(y * 0.3 + A * 20) * 1.5 + (y > H - 10 ? 4 : 0); ditherShape(g, (s) => blobPts(f.x + Math.sin(y * 0.2 + A * 12) * 1.5, f.y - y, wd * 0.6, y, s, 0.7), y > H - 10 ? WATER[2] : WATER[1], a * 0.8, 1.3); }
    for (let i = 0; i < 12; i++) { const q = cl((A - 0.2 - rnd(i) * 0.3) / 0.6); if (q <= 0 || q >= 1) continue; const an = i * TAU / 12, d = q * f.r, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5 - Math.sin(Math.PI * q) * (H + 10) * (1 - q * 0.4); drop(g, x, y, 1.4, WATER, a); } },

  // ── 정화 ──
  fin_cDCleanse(g, f, A, u, w, ground) { if (ground) return; const p = pl(w), a = fade(A, f, 0.3);
    for (let i = 0; i < 10; i++) { const t0 = i * 0.05, q = cl((A - t0) / 0.6); if (q <= 0 || q >= 1) continue; const x = p.x + (rnd(i) - 0.5) * 12 + Math.sin(A * 6 + i) * 3, y = p.y - 4 - rnd(i * 3) * 10 - q * 22;
      dot(g, x, y, q < 0.5 ? '#2a1a30' : q < 0.75 ? '#c8b0a0' : '#ffffff', a * (1 - q * 0.6), q < 0.5 ? 2 : 1); }
    if (A > 0.3) this.finOnce(f, 's', () => sfx('levelup', { vol: 0.25, rate: 1.6 })); },
  fin_cDFling(g, f, A, u, w, ground) { if (ground) return; follow(f, w, 'id2', 'x2', 'y2'); const p = pl(w);
    if (A < f.at) { const k = ease(cl(A / f.at)); dot(g, p.x - 1 + Math.sin(A * 9) * 4, p.y - 16 - k * 4, '#2a1a30', 1, 3); dot(g, p.x + Math.sin(A * 9) * 4, p.y - 15 - k * 4, CURSE[2], 1); return; }
    const k = cl((A - f.at) / f.ft), sx = p.x, sy = p.y - 20, x = lerp(sx, f.x2, k), y = lerp(sy, f.y2 - 8, k) - Math.sin(Math.PI * k) * 10, a = 1 - cl((A - f.at - f.ft) / 0.3);
    if (k < 1) { dot(g, x - 1, y - 1, '#1a0e20', 1, 3); dot(g, x, y, CURSE[2], 1); for (let i = 1; i < 5; i++) { const q = Math.max(0, k - i * 0.05); dot(g, lerp(sx, f.x2, q), lerp(sy, f.y2 - 8, q) - Math.sin(Math.PI * q) * 10, CURSE[1], 0.6 - i * 0.1); } return; }
    this.finOnce(f, 's', () => { sfx('hit', { vol: 0.4, rate: 0.8 }); this.finChips(f.x2, f.y2 - 8, CURSE, 8, 80, 20, true); }); FX.glint(g, f.x2, f.y2 - 8, 3, CURSE[2], a); },
  fin_cDSprinkle(g, f, A, u, w, ground) { // 성수를 사방에 뿌린다: 물방울이 호를 그리며 떨어져 튄다
    const a = 1 - cl((A - 0.6) / 0.3);
    for (let i = 0; i < 14; i++) { const an = rnd(i + 1) * TAU, q = cl((A - rnd(i * 3) * 0.15) / 0.45), d = 8 + q * (20 + rnd(i * 2) * 50), x = f.x + Math.cos(an) * d, gy = f.y + Math.sin(an) * d * 0.5, y = gy - Math.sin(Math.PI * q) * 16 - 8 * (1 - q);
      if (ground) { if (q >= 1) dot(g, x - 1, gy, WATER[1], a * 0.6, 3); continue; }
      if (q < 1) drop(g, x, y, 1.1, ['#4a6a8a', '#cfe8ff', '#ffffff'], 1); else if (A < 0.6) { dot(g, x - 2, gy - 1, '#ffffff', a); dot(g, x + 2, gy - 1, '#ffffff', a); dot(g, x, gy - 3, '#cfe8ff', a); } }
    if (!ground && A > 0.45) this.finOnce(f, 's', () => sfx('drop', { vol: 0.5, rate: 1.6 })); },
  fin_cDSeal(g, f, A, u, w, ground) { // 부적이 날아가 붙었다가 하얀 불로 타 재가 된다
    if (ground) return; const e = follow(f, w, 'id', 'x2', 'y2'); const p = pl(w); if (A < f.at) return;
    const k = cl((A - f.at) / f.ft), bt = f.at + f.ft + f.burn, x = lerp(p.x, f.x2 + 2, k), y = lerp(p.y - 12, f.y2 - 9, k) - Math.sin(Math.PI * k) * 8, burn = cl((A - bt) / 0.5);
    if (burn >= 1) return; const sw = k < 1 ? Math.sin(A * 20) * 0.4 : 0, h = 9 * (1 - burn);
    g.save(); g.translate(R(x), R(y)); g.rotate(sw); FX.outl(g, [[-3, -4.5], [3, -4.5], [3, -4.5 + h], [-3, -4.5 + h]], PAPER, 1, false);
    if (h > 5) { stampLine(g, [[0, -3], [0, 2]], () => 1, ['#5a0a0a', '#c02020', '#e04040'], 1); dot(g, -1, -1, '#c02020', 1); dot(g, 1, 0, '#c02020', 1); } g.restore();
    if (A > bt) { this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.45, rate: 1.4 }); this.finChips(x, y, GOLD, 6, 60, 20, true); });
      flame(g, x, y - 4.5 + h + 2, 6, A, 0.9, ['#4a4030', '#fff0c0', '#ffffff'], f.id || 1); if (Math.random() < 0.5) spark(this, x + (Math.random() - 0.5) * 6, y, '#6a6a6a', -10, 0.6, -4); } },

  // ── 수호막 ──
  fin_cDHexes(g, f, A, u, w, ground) { // 육각 비늘이 몸 앞에 하나씩 맞물린다 (pop: 튕겨 나갔다 돌아온다)
    if (ground) return; const p = pl(w), a = fade(A, f, 0.4) * 0.8, out = f.pop ? Math.sin(Math.PI * cl((A - 0.3) / 0.25)) * 10 : 0;
    const T = [[0, -10], [-6, -7], [6, -7], [-6, -1], [6, -1], [0, -4], [0, 2], [-3, -13], [3, -13]];
    T.forEach(([dx, dy], i) => { const k = ease(cl((A - i * 0.03) / 0.12)); if (k <= 0) return; const l = Math.hypot(dx, dy + 5) || 1, ox = dx / l * out, oy = (dy + 5) / l * out;
      hexTile(g, p.x + dx * k + ox, p.y + dy * k + oy - 2, 2.6, a * k); });
    if (A < 0.4) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.35, rate: 1.7 })); if (f.pop && A > 0.3) this.finOnce(f, 'p', () => sfx('hitArmor', { vol: 0.6, rate: 1.1 })); },
  fin_cDHexFly(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / f.ft)), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), a = 1 - cl((A - f.ft) / 0.2);
    g.save(); g.translate(R(x), R(y)); g.rotate(A * 18); hexTile(g, 0, 0, 3.6, a); g.restore(); dot(g, lerp(f.x, f.x2, k * 0.85), lerp(f.y, f.y2, k * 0.85), HEX[1], a * 0.5); },
  fin_cDHexBurst(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('crack', { vol: 0.8, rate: 1.2 }); this.finChips(f.x, f.y - 8, HEX, 16, 150, 30, true); });
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.3) / 0.5); for (let i = 0; i < 10; i++) { const an = rnd(i + 2) * TAU, d = 6 + k * (14 + rnd(i) * 46); g.save(); g.translate(R(f.x + Math.cos(an) * d), R(f.y - 8 + Math.sin(an) * d * 0.55)); g.rotate(A * 10 + i); hexTile(g, 0, 0, 2.4, a); g.restore(); }
    if (A < 0.12) FX.glint(g, f.x, f.y - 8, 8, '#ffffff', 1 - A / 0.12); },

  // ── 방벽 ──
  fin_cDShieldWall(g, f, A, u, w, ground) { // 큰 방패 셋을 박아 세운다 → 밀고 나간다 → 쇠가시 → 앞으로 쓰러져 짓누른다
    const c = Math.cos(f.ang), s = Math.sin(f.ang), rise = ease(cl(A / 0.18)), push = f.push ? ease(cl((A - 0.3) / 0.15)) * 40 : 0, ft = f.max - 0.8, fall = f.fall ? ease(cl((A - ft) / 0.2)) : 0, a = fade(A, f, 0.3);
    const cx = f.x + c * (push + fall * 18), cy = f.y + s * (push + fall * 18) * 0.7;
    if (ground) { for (let i = -1; i <= 1; i++) { const x = cx - s * i * 12, y = cy + c * i * 7; ditherShape(g, (k) => blobPts(x, y + 2, 8, i + 2, k, 0.35), '#000000', a * 0.3, 1.3); }
      if (fall > 0.9) for (let i = 0; i < 4; i++) crack(g, crackPts(cx + c * 16, cy + 2, f.ang + (i - 1.5) * 0.7, 22, i + 5), ease(cl((A - ft - 0.2) / 0.2)), 2, a); return; }
    if (A > 0.3 && f.push) this.finOnce(f, 'p', () => sfx('hitHeavy', { vol: 0.6, rate: 0.9 })); if (fall > 0.95) this.finOnce(f, 'f', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(cx + c * 18, cy, ['#1e140a', '#6a4a2c', '#b08a5a'], 16, 120, 40); });
    this.finOnce(f, 'r', () => { sfx('hitArmor', { vol: 0.6, rate: 0.7 }); this.finChips(f.x, f.y, ['#1e140a', '#6a4a2c', '#b08a5a'], 8, 60, 30); });
    const H = 22 * rise * (1 - fall * 0.75), spike = f.spike ? ease(cl((A - 0.6) / 0.1)) : 0;
    for (let i = -1; i <= 1; i++) { const x = cx - s * i * 12, y = cy + c * i * 7, top = y - H;
      FX.outl(g, [[x - 5, y], [x - 5, top + 3], [x - 3, top], [x + 3, top], [x + 5, top + 3], [x + 5, y]], STEEL, a);
      stampLine(g, [[x, top + 3], [x, y - 2]], () => 1, ['#6a5020', GOLD[1], GOLD[2]], a); stampLine(g, [[x - 3, top + H * 0.35], [x + 3, top + H * 0.35]], () => 1, ['#6a5020', GOLD[1], GOLD[2]], a);
      if (spike > 0) for (let j = 0; j < 3; j++) { const sy = top + 5 + j * (H - 8) / 2; FX.outl(g, [[x + c * 3, sy - 1.2], [x + c * (3 + 5 * spike), sy], [x + c * 3, sy + 1.2]], IRON, a); } } },
};

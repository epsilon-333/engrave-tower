// 암살자 스킬 핵 단계 그림 (sim/hand/assassin.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 독 방울 · 독 웅덩이 · 마름쇠 · 쇠 이빨 덫 · 사슬 · 칼자국 · 그림자 분신 · 먹물 · 연기 · 수리검 · 칼 (빛기둥 · 맨 고리 없음)
// 몸을 두르는 것은 몸 뒤쪽 반은 바닥 층에서, 앞쪽 반만 공중 층에서
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const VENOM = ['#122008', '#5aa020', '#c8f070'], ACID = ['#1e2006', '#a8c018', '#f4ff8a'], BLOOD = ['#2a0606', '#a01818', '#f06050'];
const SHADOW = ['#07050b', '#2e2238', '#8a6aa8'], INK = ['#040308', '#1c1424', '#5a4470'], STEEL = ['#16161e', '#8a90a0', '#eef2ff'];
const SMOKE = ['#2a2a34', '#6a6a78', '#b8b8c4'], MEAT = ['#3a1010', '#b04838', '#f0a088'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], WOOD = ['#1e140a', '#6a4626', '#a07848'];
const POOLC = { venom: ['#0e1a06', '#3a6a14', '#9ad040'], acid: ['#181a04', '#6a7a0c', '#d8f040'], ink: ['#030206', '#140e1c', '#4a3a60'], smoke: ['#141418', '#34343e', '#7a7a8a'] };
const SHADEF = 'brightness(0.22) sepia(1) hue-rotate(225deg) saturate(2.4)';
const pl = (w) => w.player;
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };

// 땅의 금 (끝으로 갈수록 가늘게)
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 칼자국 (휘어진 초승달 · 가운데 굵고 끝이 바늘처럼)
function cutLine(g, x1, y1, x2, y2, w, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.85, 1.5);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, w * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
// 칼 한 자루 (0x72 단검 그림을 돌려서)
function knife(g, x, y, ang, a = 1, sc = 1, tint = '') { const im = sprite('weapon_knife', tint); if (!im) return; g.save(); g.globalAlpha = a; g.translate(R(x), R(y)); g.rotate(ang + Math.PI / 2); g.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); g.restore(); }
// 수리검 (쇠 네 날 · 가운데 구멍)
function star(g, x, y, r, rot, a, P = STEEL) {
  for (let i = 0; i < 4; i++) { const an = rot + i * TAU / 4, c = Math.cos(an), s = Math.sin(an), b1 = an + 0.75, b2 = an - 0.35;
    FX.outl(g, [[x + Math.cos(b1) * r * 0.32, y + Math.sin(b1) * r * 0.32], [x + c * r, y + s * r], [x + Math.cos(b2) * r * 0.42, y + Math.sin(b2) * r * 0.42]], P, a); }
  g.fillStyle = hexA(P[0], a); g.fillRect(R(x) - 1, R(y) - 1, 2, 2);
}
// 물방울 (아래가 둥글고 위가 뾰족)
function drop(g, x, y, s, P, a) { ditherShape(g, (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * k]); } o.push([x, y - s * 2 * k]); return o; }, P[1], a, 1.2); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - s * 0.4), R(y - s * 0.2), 1, 1); }
// 마름쇠 하나 (세 가시 · 위로 하나)
function caltrop(g, x, y, a, rot = 0) { g.fillStyle = hexA(STEEL[0], a); for (let i = 0; i < 3; i++) { const an = rot + i * TAU / 3; g.fillRect(R(x + Math.cos(an) * 2), R(y + Math.sin(an) * 1.2), 1, 1); g.fillRect(R(x + Math.cos(an) * 1), R(y + Math.sin(an) * 0.6), 1, 1); } g.fillRect(R(x), R(y) - 2, 1, 2); g.fillStyle = hexA(STEEL[2], a); g.fillRect(R(x), R(y) - 2, 1, 1); g.fillStyle = hexA(STEEL[1], a); g.fillRect(R(x), R(y), 1, 1); }
// 사슬
function chain(g, x1, y1, x2, y2, a, P = STEEL, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.floor(L / 3.5)), ux = (x2 - x1) / L, uy = (y2 - y1) / L, flat = Math.abs(ux) > Math.abs(uy);
  for (let i = 0; i <= n; i++) { const q = i / n, x = R(lerp(x1, x2, q)), y = R(lerp(y1, y2, q) + Math.sin(Math.PI * q) * sag);
    if (i % 2) { g.fillStyle = hexA(P[0], a); if (flat) g.fillRect(x - 1, y - 1, 3, 1); else g.fillRect(x - 1, y - 1, 1, 3); g.fillStyle = hexA(P[2], a); g.fillRect(x, y, 1, 1); continue; }
    g.fillStyle = hexA(P[0], a); g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3);
    g.fillStyle = hexA(P[1], a); g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); }
}
// 쇠 이빨 (덫: 위아래 두 줄이 k 만큼 닫힌다)
function jaws(g, x, y, w, k, a) {
  const gap = 7 * (1 - k);
  for (const s of [-1, 1]) { const by = y + s * (gap + 2), n = Math.max(3, R(w / 3));
    stampLine(g, [[x - w / 2, by], [x + w / 2, by]], () => 2, STEEL, a);
    for (let i = 0; i < n; i++) { const tx = x - w / 2 + (i + 0.5) * w / n; FX.outl(g, [[tx - 1.4, by], [tx, by - s * 4], [tx + 1.4, by]], STEEL, a); } }
}
// 연기 덩이 (외곽선 없이 가운데 짙게)
function smokeBlob(g, x, y, r, sd, a, P = SMOKE) { ditherShape(g, (s) => blobPts(x, y, r, sd, s, 0.75), P[1], a, 1.6); ditherShape(g, (s) => blobPts(x - r * 0.2, y - r * 0.25, r * 0.5, sd + 3, s, 0.7), P[2], a * 0.5, 1.4); }
// 먹물 가시 (아래 굵고 위로 휘며 가늘게)
function inkSpike(g, x, y, h, lean, a) { const pts = []; for (let i = 0; i <= 6; i++) { const q = i / 6; pts.push([x + lean * h * q * q, y - h * q]); } stampLine(g, pts, (q) => Math.max(1, 3.2 * (1 - q)), INK, a); }
const puff = (r, x, y, P, n = 4, up = 18) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 20, vy: -up * (0.5 + Math.random()), t: 0.7, max: 0.7, color: P[1 + (i % 2)], g: -6, size: 1 }); };
function cloneDraw(r, g, w, x, y, a, face, pose, A) {
  const kind = pose === 'dash' || pose === 'thrust' ? 'run' : 'idle', im = raceImg(w, kind, R(A * 10), SHADEF, face < 0); if (!im) return;
  ditherShape(g, (s) => blobPts(x, y + 1, 8, 3, s, 0.4), INK[0], a * 0.6, 1.3);
  g.save(); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore();
  g.fillStyle = hexA('#c890ff', a); g.fillRect(R(x + face * 2) - 1, R(y - im.height * 0.62), 1, 1); g.fillRect(R(x + face * 2) + 1, R(y - im.height * 0.62), 1, 1);
  if (pose === 'thrust' || pose === 'blow') knife(g, x + face * 8, y - im.height * 0.42, face > 0 ? 0 : Math.PI, a, 1, SHADEF);
  if (Math.random() < 0.25) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - Math.random() * im.height, vx: 0, vy: -14, t: 0.5, max: 0.5, color: SHADOW[2], g: -4, size: 1 });
}

export const AssassinFxMethods = {
  // ── 탄 ──
  hp_venomArrow(pr) { // 독화살: 화살촉에 독이 맺혀 떨어진다 (5단계: 짙은 독 · 초록 연기 꼬리)
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), L = pr.hst >= 5 ? 20 : 15;
    stampLine(g, [[pr.x - c * L, pr.y - s * L], [pr.x - c * 3, pr.y - s * 3]], () => 1.2, ['#1c120a', '#6a4626', '#9a7046'], 1);
    FX.outl(g, [[pr.x + c * 2, pr.y + s * 2], [pr.x - c * 3 - s * 2.4, pr.y - s * 3 + c * 2.4], [pr.x - c * 3 + s * 2.4, pr.y - s * 3 - c * 2.4]], VENOM, 1);
    for (const k of [1, -1]) { g.fillStyle = hexA('#e8e0c8', 1); g.fillRect(R(pr.x - c * L + s * k * 2), R(pr.y - s * L - c * k * 2), 1, 1); g.fillRect(R(pr.x - c * (L - 1.5) + s * k * 1.5), R(pr.y - s * (L - 1.5) - c * k * 1.5), 1, 1); }
    for (let i = 1; i < (pr.hst >= 5 ? 9 : 5); i++) { const q = i * 3; g.fillStyle = hexA(VENOM[(i % 2) + 1], 0.7 * (1 - i / 9)); g.fillRect(R(pr.x - c * (L + q) + Math.sin(this.world.t * 20 + i) * 1.2), R(pr.y - s * (L + q)), pr.hst >= 5 ? 2 : 1, 1); }
    if (Math.random() < 0.3) this.parts.push({ x: pr.x - c * 2, y: pr.y, vx: 0, vy: 20, t: 0.3, max: 0.3, color: VENOM[2], g: 200, size: 1 });
  },
  hp_pinDart(pr) { // 꿰는 독침: 더 긴 바늘 · 초록 끝
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    stampLine(g, [[pr.x - c * 9, pr.y - s * 9], [pr.x, pr.y]], (q) => (q > 0.7 ? 1 : 1.2), ['#101018', '#8a90a0', '#dfe4f0'], 1); g.fillStyle = VENOM[2]; g.fillRect(R(pr.x + c), R(pr.y + s), 1, 1);
    g.fillStyle = hexA('#d84838', 1); g.fillRect(R(pr.x - c * 9), R(pr.y - s * 9), 1, 1);
  },
  hp_bigNeedle(pr) { // 넷째 숨의 굵은 독바늘: 꼬리에 독 김
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    for (let i = 0; i < 7; i++) { const q = 12 + i * 4; ditherShape(g, (k) => blobPts(pr.x - c * q, pr.y - s * q, 3 + i * 0.5, i, k, 0.8), VENOM[1], 0.5 * (1 - i / 7), 1.3); }
    stampLine(g, [[pr.x - c * 16, pr.y - s * 16], [pr.x + c * 2, pr.y + s * 2]], (q) => 2.4 * (1 - q * 0.6), ['#0e1408', '#7a9a50', '#e0f4a8'], 1);
    FX.glint(g, pr.x + c * 3, pr.y + s * 3, 3, VENOM[2], 0.8);
  },

  // ── 웅덩이 · 마름쇠 ──
  fin_aPool(g, f, A, u, w, ground) { // 웅덩이 (독 · 산성 · 먹물 · 그림자 안개): 작게 생겨 번지고 거품이 터진다
    const P = POOLC[f.kind] || POOLC.venom, k = ease(cl(A / 0.35)), a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, f.seed, s), P[0], a * 0.75, 1.4); ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.78 * k, f.seed + 5, s), P[1], a * 0.6, 1.4);
      const n = Math.max(3, R(f.r / 4)); for (let i = 0; i < n; i++) { const an = rnd(f.seed + i) * TAU, d = rnd(f.seed * 3 + i) * f.r * 0.7 * k, ph = (A * 1.4 + rnd(i + f.seed)) % 1; if (ph > 0.6) continue;
        const x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55, s = ph < 0.45 ? 1 + ph * 2 : 1; g.fillStyle = hexA(P[2], a * (ph < 0.45 ? 0.9 : 0.4)); g.fillRect(R(x - s / 2), R(y - s / 2), R(s), 1); if (ph < 0.45 && s > 1.6) g.fillRect(R(x), R(y) - 1, 1, 1); } return; }
    if (f.kind === 'smoke') { for (let i = 0; i < 3; i++) { const an = A * 0.6 + i * 2.1, x = f.x + Math.cos(an) * f.r * 0.35, y = f.y - 6 + Math.sin(an) * f.r * 0.15 - (A * 4 + i * 3) % 8; smokeBlob(g, x, y, f.r * 0.32, i + 2, a * 0.45, POOLC.smoke); } return; }
    if (f.kind !== 'ink' && Math.random() < 0.06 * (f.r / 12)) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y + (Math.random() - 0.5) * f.r * 0.5, vx: 0, vy: -10, t: 0.6, max: 0.6, color: P[2], g: -3, size: 1 });
  },
  fin_aCaltrop(g, f, A, u, w, ground) { // 마름쇠: 흩뿌려져 튀었다 땅에 박힌다
    if (!ground) return; const a = 1 - cl((A - f.max + 0.4) / 0.4), n = Math.max(6, R(f.r / 3));
    for (let i = 0; i < n; i++) { const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(f.seed * 2 + i)) * f.r, k = ease(cl((A - i * 0.01) / 0.25)), x = f.x + Math.cos(an) * d * k, y = f.y + Math.sin(an) * d * 0.55 * k - Math.sin(Math.PI * k) * 6; caltrop(g, x, y, a, rnd(i) * TAU); }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.3, rate: 1.8 }));
  },

  // ── 칼자국 · 분신 ──
  fin_aCut(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = 1 - cl((A - 0.15) / 0.25), L = f.big ? 22 : 15, c = Math.cos(f.ang), s = Math.sin(f.ang), P = f.pal === 'blood' ? BLOOD : SHADOW;
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.35, rate: 1.5 }); this.finChips(f.x, f.y - 8, BLOOD, f.big ? 6 : 3, 70, 30); });
    cutLine(g, f.x - c * L, f.y - 8 - s * L * 0.7, lerp(f.x - c * L, f.x + c * L, k), lerp(f.y - 8 - s * L * 0.7, f.y - 8 + s * L * 0.7, k), f.big ? 3 : 2.2, P, a, 4); },
  fin_aClone(g, f, A, u, w, ground) { if (ground) return; const a = cl(A / 0.12) * (1 - cl((A - f.max + 0.3) / 0.3)) * 0.92; cloneDraw(this, g, w, f.x, f.y, a, f.face, f.pose, A);
    if (A > f.max - 0.3) this.finOnce(f, 'o', () => puff(this, f.x, f.y - 8, SHADOW, 8, 22)); },
  fin_aDecoyPop(g, f, A, u, w, ground) { // 분신이 터진다: 그림자 조각과 칼이 사방으로
    if (ground) return; this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.2 }); this.finChips(f.x, f.y - 8, SHADOW, 16, 140, 40, true); });
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.25) / 0.35); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.4, d = 6 + k * 30; knife(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6, an, a, 1, SHADEF); } },
  fin_aGhostDash(g, f, A, u, w, ground) { // 떠난 자리의 잔상이 적에게 달려든다
    if (ground) return; const k = ease(cl(A / 0.2)), a = (1 - cl((A - 0.25) / 0.25)) * 0.85, x = lerp(f.x, f.x2 - Math.sign(f.x2 - f.x) * 10, k), y = lerp(f.y, f.y2, k), face = f.x2 >= f.x ? 1 : -1;
    for (let i = 1; i <= 3; i++) { const q = Math.max(0, k - i * 0.12); cloneDraw(this, g, w, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q), a * 0.25, face, 'dash', A); }
    cloneDraw(this, g, w, x, y, a, face, k >= 1 ? 'thrust' : 'dash', A); },

  // ── 맹독 화살 ──
  fin_aDrip(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / 0.3); drop(g, f.x, lerp(f.y, f.gy - 2, k * k), 1.6, VENOM, 1 - cl((A - 0.28) / 0.07)); if (k >= 1) this.finOnce(f, 'p', () => this.finChips(f.x, f.gy, VENOM, 3, 30, 15)); },
  fin_aSpray(g, f, A, u, w, ground) { // 맞은 적 뒤로 독이 부채꼴로 튄다 (꿰뚫을수록 짙게)
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.2) / 0.25), n = 4 + f.n * 3;
    for (let i = 0; i < n; i++) { const an = f.ang + (rnd(i + f.n) - 0.5) * 1.1, d = 6 + k * (14 + rnd(i * 3) * 16 + f.n * 4); drop(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6 + k * k * 6, 1 + (i % 3 === 0 ? 0.6 : 0), VENOM, a); } },
  fin_aInfect(g, f, A, u, w, ground) { // 역병이 몸에 번진다: 초록 혹이 부풀고 김이 샌다
    const e = follow(f, w); if (ground || !e) return; const k = cl(A / f.max), pulse = 0.5 + 0.5 * Math.sin(A * (6 + k * 14));
    for (let i = 0; i < 4; i++) { const an = i * 1.7 + 0.5, x = f.x + Math.cos(an) * 5, y = f.y - 7 + Math.sin(an) * 4, s = 1 + k * 1.6 + pulse * 0.6; ditherShape(g, (q) => blobPts(x, y, s, i, q, 1), VENOM[1], 0.75, 1.2); g.fillStyle = VENOM[2]; g.fillRect(R(x - s * 0.3), R(y - s * 0.4), 1, 1); }
    if (Math.random() < 0.15 + k * 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y - 10, vx: 0, vy: -16, t: 0.5, max: 0.5, color: VENOM[1], g: -6, size: 1 }); },
  fin_aPlague(g, f, A, u, w, ground) { // 독이 터진다: 짙은 독 덩이가 사방으로 · 바닥에 튄 자국
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.3) / 0.45), P = f.dark ? ['#0a0e06', '#2e4a18', '#86b040'] : VENOM;
    if (ground) { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + rnd(i) * 0.5, d = f.r * (0.4 + rnd(i * 3) * 0.6) * k; ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55, 3 + rnd(i) * 3, i, s), P[1], a * 0.7, 1.3); } return; }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.6, rate: 0.7 }); this.finChips(f.x, f.y - 6, P, 20, 150, 50); });
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + rnd(i + 3) * 0.4, d = 4 + k * f.r * (0.6 + rnd(i) * 0.4); smokeBlob(g, f.x + Math.cos(an) * d * 0.7, f.y - 8 + Math.sin(an) * d * 0.4 - k * 6, 4 + k * 3, i, a * 0.7, P); } },
  fin_aBloom(g, f, A, u, w, ground) { // 박힌 화살에서 독꽃이 피었다 터진다
    const at = f.at, k = ease(cl(A / at)), bk = cl((A - at) / 0.5), a = 1 - cl((A - f.max + 0.4) / 0.4), R0 = f.big ? 14 : 10;
    if (ground) { if (A > at) ditherShape(g, (s) => blobPts(f.x, f.y, (f.big ? 40 : 30) * ease(bk), 7, s), VENOM[0], a * 0.55, 1.4); return; }
    const c = Math.cos(f.ang), s = Math.sin(f.ang); if (A < at + 0.1) stampLine(g, [[f.x - c * 9, f.y - 7 - s * 5], [f.x, f.y]], () => 1.2, ['#1c120a', '#6a4626', '#9a7046'], 1);
    if (A < at) { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 - Math.PI / 2, op = k * R0; const tip = [f.x + Math.cos(an) * op, f.y - 3 + Math.sin(an) * op * 0.6], b1 = [f.x + Math.cos(an - 0.45) * op * 0.5, f.y - 3 + Math.sin(an - 0.45) * op * 0.3], b2 = [f.x + Math.cos(an + 0.45) * op * 0.5, f.y - 3 + Math.sin(an + 0.45) * op * 0.3];
        FX.outl(g, [[f.x, f.y - 3], b1, tip, b2], i % 2 ? ['#1a2a08', '#4e8a1c', '#a8e060'] : ['#2a0a2a', '#7a2a8a', '#d080e0'], 1); } g.fillStyle = VENOM[2]; g.fillRect(R(f.x) - 1, R(f.y) - 4, 2, 2); return; }
    this.finOnce(f, 'b', () => { sfx('reaction', { vol: 0.7, rate: 0.8 }); this.finChips(f.x, f.y - 6, VENOM, 18, 130, 60); this.shake = Math.max(this.shake, 2); });
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12, d = 6 + ease(bk) * (f.big ? 36 : 26); smokeBlob(g, f.x + Math.cos(an) * d, f.y - 4 + Math.sin(an) * d * 0.5, 4, i + 9, (1 - bk) * 0.8, VENOM); } },

  // ── 약점 표식 ──
  fin_aEye(g, f, A, u, w, ground) { // 적 머리 위에 갈라진 눈 (뜨고 · 깜박이고 · 감긴다)
    if (ground) return; const e = follow(f, w); if (!e) return; const op = cl(A / 0.25) * (1 - cl((A - f.max + 0.3) / 0.3)), blink = (A % 2.3) > 2.15 ? 0.2 : 1, y = f.y - 26, h = 3 * op * blink;
    ditherShape(g, (s) => { const o = []; for (let i = 0; i <= 10; i++) { const q = i / 10; o.push([f.x - 7 + q * 14, y - Math.sin(Math.PI * q) * h * s]); } for (let i = 10; i >= 0; i--) { const q = i / 10; o.push([f.x - 7 + q * 14, y + Math.sin(Math.PI * q) * h * s]); } return o; }, '#2a0a1a', op, 1.2);
    if (h > 1) { g.fillStyle = hexA('#ff3a5a', op); g.fillRect(R(f.x), R(y - h + 1), 1, R(h * 2 - 1)); g.fillStyle = hexA('#ffd0d8', op); g.fillRect(R(f.x), R(y), 1, 1); }
    g.fillStyle = hexA('#8a1a3a', op * 0.8); for (const s of [-1, 1]) { g.fillRect(R(f.x + s * 8), R(y), 2, 1); g.fillRect(R(f.x + s * 5), R(y - h - 1), 1, 1); g.fillRect(R(f.x + s * 5), R(y + h + 1), 1, 1); } },
  fin_aWeakSpot(g, f, A, u, w, ground) { // 약점이 반짝 드러났다가 베인다
    if (ground) return; follow(f, w); const sp = [[-4, -10], [3, -6], [-2, -14], [4, -12], [-5, -5], [1, -9]][f.i % 6], x = f.x + sp[0], y = f.y + sp[1], k = cl(A / 0.25), a = 1 - cl((A - 0.3) / 0.2);
    FX.glint(g, x, y, 2 + k * 3, '#ff6a7a', a); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x), R(y), 1, 1); },
  fin_aMarkJump(g, f, A, u, w, ground) { // 표식이 다른 적에게 옮는다 (갈라진 눈이 휘며 날아간다)
    if (ground) return; const k = ease(cl(A / 0.45)), b = Math.sin(Math.PI * k) * 20, x = lerp(f.x, f.x2, k), y = lerp(f.y - 26, f.y2 - 26, k) - b;
    for (let i = 1; i < 6; i++) { const q = Math.max(0, k - i * 0.05); g.fillStyle = hexA('#ff3a5a', 0.5 * (1 - i / 6)); g.fillRect(R(lerp(f.x, f.x2, q)), R(lerp(f.y - 26, f.y2 - 26, q) - Math.sin(Math.PI * q) * 20), 1, 1); }
    g.fillStyle = '#2a0a1a'; g.fillRect(R(x) - 3, R(y), 7, 1); g.fillStyle = '#ff3a5a'; g.fillRect(R(x), R(y) - 1, 1, 3); },
  fin_aPierce(g, f, A, u, w, ground) { // 등 뒤 그림자가 길게 꿰뚫는다: 칼이 몸을 지나 앞으로 튀어나온다
    if (ground) return; follow(f, w); if (A < f.at) return; const k = ease(cl((A - f.at) / 0.1)), a = 1 - cl((A - f.at - 0.25) / 0.3), sd = f.side, y = f.y - 9;
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 1.1 }); this.finChips(f.x - sd * 6, y, BLOOD, 18, 150, 40); this.hitstop = Math.max(this.hitstop, 0.06); });
    const tip = f.x + sd * (-20 + 50 * k); stampLine(g, [[f.x - sd * 20, y], [tip, y]], (q) => 2.6 * (1 - q * 0.5), ['#0a0610', '#4a3a68', '#d8c8ff'], a);
    FX.outl(g, [[tip, y - 2], [tip + sd * 7, y], [tip, y + 2]], ['#0a0610', '#8a7aa8', '#ffffff'], a);
    for (let i = 0; i < 4; i++) { const q = i * 9; g.fillStyle = hexA(SHADOW[2], a * 0.5); g.fillRect(R(tip - sd * (12 + q)), R(y - 3 + (i % 2) * 6), 6, 1); } },

  // ── 수리검 ──
  fin_aBigStar(g, f, A, u, w, ground) { // 큰 수리검: 날아가 제자리에서 갈아 대고 돌아온다
    const o = w.hobj?.[f.oid]; if (!o) return; if (ground) { ditherShape(g, (s) => blobPts(o.x, o.y + 10, 12, 2, s, 0.35), '#000000', 0.3, 1.3); return; }
    const rot = A * 26, a = 1 - cl((A - f.max + 0.15) / 0.15); for (let i = 1; i <= 2; i++) star(g, o.x, o.y, 13, rot - i * 0.35, a * 0.25);
    star(g, o.x, o.y, 13, rot, a); for (let i = 0; i < 4; i++) { const an = rot + i * TAU / 4; FX.px(g, o.x + Math.cos(an) * 12, o.y + Math.sin(an) * 12, hexA('#ffffff', a), 1); }
    if (A > 0.35 && A < 1.5 && Math.random() < 0.6) { const an = Math.random() * TAU; this.parts.push({ x: o.x + Math.cos(an) * 12, y: o.y + 6, vx: Math.cos(an) * 90, vy: -40 - Math.random() * 40, t: 0.3, max: 0.3, color: Math.random() < 0.5 ? '#ffe8a0' : BLOOD[1], g: 300, size: 1 }); }
    if (A > 0.35 && A < 1.5) this.finOnce(f, 'g' + R(A * 6), () => sfx('swing', { vol: 0.25, rate: 2 })); },
  fin_aStuck(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w); if (!e || A > 1.5) return; const x = f.x + Math.cos(f.a) * 4, y = f.y - 8 + Math.sin(f.a) * 3; star(g, x, y, 3, f.a, 1); g.fillStyle = BLOOD[1]; g.fillRect(R(x), R(y) + 2, 1, 1 + R(A * 2)); },
  fin_aPop(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / 0.4), x = f.x + Math.cos(f.a) * (4 + k * 14), y = f.y - 8 + Math.sin(f.a) * 3 - Math.sin(Math.PI * k) * 10; star(g, x, y, 3, A * 30, 1 - k); this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 8, BLOOD, 6, 70, 30)); },

  // ── 덫 ──
  fin_aTrapSet(g, f, A, u, w, ground) { if (!ground) return; const a = 1 - cl((A - 0.4) / 0.2), k = ease(cl(A / 0.2)); for (let i = 0; i < 5; i++) { const an = i * TAU / 5, d = 4 + k * (f.small ? 6 : 10); g.fillStyle = hexA(EARTH[2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.5), 1, 1); } },
  fin_aJaws(g, f, A, u, w, ground) { // 쇠 이빨이 철컥 닫힌다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.08)), a = 1 - cl((A - 0.45) / 0.25), W2 = f.small ? 12 : 18;
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.8, rate: 0.8 }); this.finChips(f.x, f.y - 4, BLOOD, 8, 80, 40); this.hitstop = Math.max(this.hitstop, 0.04); });
    jaws(g, f.x, f.y - 3, W2, k, a); },
  fin_aTrapChain(g, f, A, u, w, ground) { // 덫에서 사슬이 튀어 적을 감아 끌어온다
    if (ground) return; const e = follow(f, w, 'id'), x2 = e ? e.x : f.x2, y2 = e ? e.y : f.y2, k = ease(cl(A / 0.15)), a = 1 - cl((A - f.max + 0.3) / 0.3);
    chain(g, f.x, f.y - 2, lerp(f.x, x2, k), lerp(f.y - 2, y2 - 5, k), a, STEEL, 2 * (1 - k));
    if (k >= 1) { g.fillStyle = hexA(STEEL[1], a); for (let i = 0; i < 3; i++) g.fillRect(R(x2 - 4 + i * 4), R(y2 - 3), 2, 1); } },
  fin_aTrapToss(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / 0.4), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 18; jaws(g, x, y, 8, 1, 1); },
  fin_aPit(g, f, A, u, w, ground) { // 땅이 꺼진 가시 구덩이: 갈라진 테 · 어두운 속 · 나무 말뚝이 세 번 솟는다
    const k = ease(cl(A / 0.25)), a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, 4, s, 0.5), '#0a0604', a * 0.9, 1.3); ditherShape(g, (s) => blobPts(f.x, f.y - 1, f.r * 0.7 * k, 9, s, 0.45), '#000000', a * 0.7, 1.2);
      f.cr ||= Array.from({ length: 9 }, (_, i) => crackPts(f.x + Math.cos(i * TAU / 9) * f.r, f.y + Math.sin(i * TAU / 9) * f.r * 0.5, i * TAU / 9, 16, i + 40)); for (const c of f.cr) crack(g, c, k, 1.6, a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y, EARTH, 24, 140, 60); });
    for (let j = 0; j < 3; j++) { const t0 = 0.4 + j * 0.6, q = A - t0; if (q < 0 || q > 0.58) continue; const h = 22 * ease(cl(q / 0.07)) * (1 - cl((q - 0.4) / 0.18));
      for (let i = 0; i < 9; i++) { const an = rnd(i + j * 9) * TAU, d = Math.sqrt(rnd(i * 3 + j)) * f.r * 0.75, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5, hh = h * (0.75 + rnd(i * 5 + j) * 0.4), lean = (rnd(i * 7 + j) - 0.5) * 6;
        g.save(); g.beginPath(); g.rect(x - 12, y - 40, 24, 41); g.clip(); FX.outl(g, [[x - 3, y], [x - 2 + lean * 0.5, y - hh * 0.6], [x + lean, y - hh], [x + 2 + lean * 0.5, y - hh * 0.6], [x + 3, y]], WOOD, a); g.restore(); }
      this.finOnce(f, 'p' + j, () => sfx('hitArmor', { vol: 0.5, rate: 1.2 })); } },

  // ── 후퇴 사격 · 독침 ──
  fin_aPin(g, f, A, u, w, ground) { if (ground) return; follow(f, w); if (A > 1.4) return; const c = Math.cos(f.a), s = Math.sin(f.a), x = f.x - c * 3, y = f.y - 7; stampLine(g, [[x - c * 5, y - s * 5], [x, y]], () => 1, ['#101018', '#8a90a0', '#dfe4f0'], 1); g.fillStyle = '#d84838'; g.fillRect(R(x - c * 5), R(y - s * 5), 1, 1); },
  fin_aPuff(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.35)); for (let i = 0; i < 4; i++) smokeBlob(g, f.x + Math.cos(f.ang) * k * (6 + i * 4), f.y + Math.sin(f.ang) * k * (6 + i * 4) - i, 2 + i, i, (1 - k) * 0.6, VENOM); },
  fin_aSplat(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.25)), a = 1 - cl((A - 0.15) / 0.25); for (let i = 0; i < 4; i++) { const an = f.ang + (i - 1.5) * 0.6, d = 3 + k * 9; drop(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6 + k * 3, 1, VENOM, a); } },
  fin_aQuills(g, f, A, u, w, ground) { // 독이 가득 찬 적에게서 바늘이 고슴도치처럼 솟는다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.35) / 0.25);
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12, L = 3 + k * 6, x = f.x + Math.cos(an) * 5, y = f.y - 7 + Math.sin(an) * 4; stampLine(g, [[x, y], [x + Math.cos(an) * L, y + Math.sin(an) * L * 0.8]], () => 1, ['#0e1408', '#7a9a50', '#e0f4a8'], a); }
    this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.4, rate: 1.9 })); },

  // ── 연막 ──
  fin_aSmokeOut(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => sfx('swing', { vol: 0.25, rate: 1.8 })); const k = ease(cl(A / 0.35)); smokeBlob(g, f.x, f.y - 6, 3 + k * 4, 5, (1 - k) * 0.6); },
  fin_aCough(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = cl(A / 0.6); for (let i = 0; i < 3; i++) { g.fillStyle = hexA(SMOKE[2], (1 - k) * 0.8); g.fillRect(R(f.x + 5 + i * 2 + k * 4), R(f.y - 14 - k * 6 - i), 1 + (i === 1 ? 1 : 0), 1); } },
  fin_aBlackSmoke(g, f, A, u, w, ground) { // 칠흑 연막: 연기가 검게 물들고 그 속에 붉은 눈 · 칼날 번쩍
    const a = cl(A / 0.3) * (1 - cl((A - f.max + 0.5) / 0.5));
    for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + A * 0.4, back = Math.sin(an) < 0; if (back !== ground) continue; const d = f.r * (0.5 + rnd(i) * 0.35), x = f.x + Math.cos(an) * d, y = f.y - 8 + Math.sin(an) * d * 0.45; smokeBlob(g, x, y, 12 + rnd(i * 3) * 6, i + 20, a * 0.75, INK); }
    if (ground) return; for (let i = 0; i < 3; i++) { const ph = (A * 1.3 + i * 0.37) % 1; if (ph > 0.3) continue; const an = rnd(i + R(A * 1.3)) * TAU, x = f.x + Math.cos(an) * f.r * 0.5, y = f.y - 10 + Math.sin(an) * f.r * 0.25; g.fillStyle = hexA('#ff3a5a', a); g.fillRect(R(x) - 2, R(y), 1, 1); g.fillRect(R(x) + 1, R(y), 1, 1); } },
  fin_aShadeBurst(g, f, A, u, w, ground) { // 연막이 한 점으로 모였다 터진다
    const k = ease(cl(A / 0.4)), a = 1 - cl((A - 0.3) / 0.4);
    if (ground) { f.cr ||= Array.from({ length: 8 }, (_, i) => crackPts(f.x, f.y, i * TAU / 8 + 0.2, f.r * 0.6, i + 70)); for (const c of f.cr) crack(g, c, k, 1.6, a, SHADOW[2]); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); this.finChips(f.x, f.y - 8, SHADOW, 24, 180, 50, true); });
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 8 + k * f.r; knife(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.55, an, a, 1, SHADEF); } },

  // ── 급습 ──
  fin_aBloodRip(g, f, A, u, w, ground) { // 쌓인 출혈을 찢어 터뜨린다: 핏줄기가 위로 · 방울이 떨어진다
    if (ground) { if (A > 0.15) ditherShape(g, (s) => blobPts(f.x, f.y + 1, 6 + Math.min(10, f.n) * 1.2, 5, s), BLOOD[0], (1 - cl((A - 0.4) / 0.2)) * 0.7, 1.3); return; }
    follow(f, w); this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.3 }); for (let i = 0; i < 6 + f.n * 2; i++) { const an = -Math.PI / 2 + (Math.random() - 0.5) * 1.4, v = 60 + Math.random() * 80; this.parts.push({ x: f.x, y: f.y - 8, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0.6, max: 0.6, color: Math.random() < 0.3 ? BLOOD[2] : BLOOD[1], g: 320, size: 1, floor: f.y + 3 }); } }); },
  fin_aXCut(g, f, A, u, w, ground) { // 엇갈린 X 칼자국이 몸에 남았다가 터진다
    if (ground) return; follow(f, w); const at = f.at, k = ease(cl(A / 0.12)), a = 1 - cl((A - at - 0.15) / 0.3), y = f.y - 9;
    cutLine(g, f.x - 12, y - 10, lerp(f.x - 12, f.x + 12, k), lerp(y - 10, y + 10, k), 2.4, SHADOW, a, 3); if (A > 0.08) { const k2 = ease(cl((A - 0.08) / 0.12)); cutLine(g, f.x + 12, y - 10, lerp(f.x + 12, f.x - 12, k2), lerp(y - 10, y + 10, k2), 2.4, SHADOW, a, -3); }
    if (A < at) { const p = 0.5 + 0.5 * Math.sin(A * 40); g.fillStyle = hexA('#ff5a7a', p); g.fillRect(R(f.x), R(y), 1, 1); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.9 }); this.finChips(f.x, y, BLOOD, 22, 170, 50); this.finChips(f.x, y, SHADOW, 10, 140, 40, true); });
    const bk = ease(cl((A - at) / 0.25)); for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) cutLine(g, f.x, y, f.x + dx * (10 + bk * 14), y + dy * (8 + bk * 10), 2, BLOOD, (1 - bk) * 0.9, 0); },

  // ── 산성비 ──
  fin_aMelt(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w); if (!e) return; if (Math.random() < 0.25) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y - 4 - Math.random() * 10, vx: 0, vy: -12, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? ACID[2] : SMOKE[2], g: -4, size: 1 });
    const k = cl(A / f.max); for (let i = 0; i < 3; i++) { const x = f.x - 4 + i * 4, y = f.y - 10 + (A * 8 + i * 3) % 8; g.fillStyle = hexA(ACID[1], 1 - k); g.fillRect(R(x), R(y), 1, 2); } },
  fin_aCloud(g, f, A, u, w, ground) { // 산성 비구름: 적을 따라가며 비를 뿌린다
    const o = w.hobj?.[f.oid]; if (!o) return; const a = cl(A / 0.3) * (1 - cl((A - f.max + 0.4) / 0.4));
    if (ground) { ditherShape(g, (s) => blobPts(o.x, o.y, 20, 3, s, 0.4), '#000000', a * 0.25, 1.3); ditherShape(g, (s) => blobPts(o.x, o.y, 14, 8, s, 0.45), ACID[0], a * 0.35, 1.3); return; }
    const cy = o.y - 44; for (let i = 0; i < 5; i++) smokeBlob(g, o.x - 14 + i * 7, cy + (i % 2) * 3 - Math.sin(A * 2 + i) * 1.5, 7 + (i === 2 ? 3 : 0), i + 30, a * 0.9, ['#1a1c10', '#4a5030', '#8a9060']);
    for (let i = 0; i < 10; i++) { const ph = (A * 2.2 + rnd(i)) % 1, x = o.x - 16 + rnd(i * 3) * 32, y = cy + 6 + ph * 38; g.fillStyle = hexA(ACID[i % 3 ? 1 : 2], a * 0.9); g.fillRect(R(x), R(y), 1, 3); } },
  fin_aDeluge(g, f, A, u, w, ground) { // 산성 폭우: 구름 셋이 모이고 장대비 · 땅이 끓어 터진다
    const at = f.at, k = ease(cl(A / at)), bk = cl((A - at) / 0.6), a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * (0.5 + 0.5 * k), 6, s), ACID[0], a * 0.5 * k, 1.4);
      if (A > at) { f.cr ||= Array.from({ length: 10 }, (_, i) => crackPts(f.x, f.y, i * TAU / 10 + 0.3, f.r * 0.8, i + 90)); for (const c of f.cr) crack(g, c, ease(cl(bk * 2)), 1.8, a, ACID[2]); } return; }
    const cy = f.y - 60; for (let j = 0; j < 3; j++) { const an = j * TAU / 3 + 0.5, d = (1 - k) * 50, cx = f.x + Math.cos(an) * d; for (let i = 0; i < 4; i++) smokeBlob(g, cx - 10 + i * 7, cy + Math.sin(an) * d * 0.3 + (i % 2) * 3, 8, i + j * 4 + 40, a * 0.9, ['#141608', '#3e4424', '#7a8250']); }
    const n = R(20 + k * 30); for (let i = 0; i < n; i++) { const ph = (A * 3 + rnd(i)) % 1, x = f.x - f.r + rnd(i * 5) * f.r * 2, y = cy + 6 + ph * 60; if (Math.abs(x - f.x) > f.r * (0.5 + 0.5 * k)) continue; g.fillStyle = hexA(ACID[i % 3 ? 1 : 2], a); g.fillRect(R(x), R(y), 1, 4); }
    if (A > at) { this.finOnce(f, 'b', () => { sfx('reaction', { vol: 1, rate: 0.6 }); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 4, ACID, 28, 190, 70); });
      for (let i = 0; i < 14; i++) { const an = i * TAU / 14, d = f.r * (0.2 + rnd(i) * 0.7), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5, q = cl((bk - rnd(i * 3) * 0.4) / 0.5); if (q <= 0 || q >= 1) continue; smokeBlob(g, x, y - 4 - q * 14, 3 + q * 4, i + 60, (1 - q) * 0.8, ACID); } } },

  // ── 천 갈래 베기 ──
  fin_aScar(g, f, A, u, w, ground) { if (ground) return; follow(f, w); if (A > 0.85) return; const c = Math.cos(f.ang + 1.2), s = Math.sin(f.ang + 1.2), y = f.y - 8, p = 0.5 + 0.5 * Math.sin(A * 30);
    for (let i = -5; i <= 5; i++) { g.fillStyle = hexA(i % 2 ? '#8a6aa8' : '#ff5a7a', 0.5 + p * 0.5); g.fillRect(R(f.x + c * i), R(y + s * i * 0.7), 1, 1); } },
  fin_aScarPop(g, f, A, u, w, ground) { if (ground) return; const c = Math.cos(f.ang + 1.2), s = Math.sin(f.ang + 1.2), k = ease(cl(A / 0.12)); cutLine(g, f.x - c * 12, f.y - 8 - s * 9, lerp(f.x - c * 12, f.x + c * 12, k), lerp(f.y - 8 - s * 9, f.y - 8 + s * 9, k), 2, BLOOD, 1 - cl((A - 0.15) / 0.2), 2); this.finOnce(f, 's', () => this.finChips(f.x, f.y - 8, BLOOD, 6, 80, 30)); },
  fin_aBloodLine(g, f, A, u, w, ground) { // 지나간 길에 핏방울 줄 (바닥에 튀어 남는다)
    if (!ground) return; const a = 1 - cl((A - f.max + 0.4) / 0.4), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.max(3, R(L / 5));
    for (let i = 0; i < n; i++) { const q = i / n, k = cl((A - q * 0.08) / 0.1); if (k <= 0) continue; const x = lerp(f.x, f.x2, q) + (rnd(i + f.x) - 0.5) * 6, y = lerp(f.y, f.y2, q) + 2 + (rnd(i * 3) - 0.5) * 4, s = 1 + (rnd(i * 7) > 0.6 ? 1 : 0);
      g.fillStyle = hexA(BLOOD[i % 3 ? 1 : 0], a * 0.9); g.fillRect(R(x), R(y), s + 1, s); if (s > 1) { g.fillStyle = hexA(BLOOD[1], a * 0.6); g.fillRect(R(x + 2), R(y + 1), 1, 1); } } },
  fin_aDrop(g, f, A, u, w, ground) { // 높이 뛰어올라 칼을 거꾸로 쥐고 내리꽂는다
    const at = f.at, k = cl(A / at), a = 1 - cl((A - f.max + 0.3) / 0.3);
    if (ground) { if (A < at) ditherShape(g, (s) => blobPts(f.x, f.y + 2, 6 + 8 * k, 2, s, 0.4), '#000000', 0.3 + 0.3 * k, 1.3); else { f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 7 + 0.3, 26, i + 120)); for (const c of f.cr) crack(g, c, ease(cl((A - at) / 0.12)), 2, a, SHADOW[2]); } return; }
    if (A < at) { const x = lerp(f.x0, f.x, k), y = lerp(f.y0, f.y, k) - Math.sin(Math.PI * k) * 50 - (1 - k) * 0; cloneDraw(this, g, w, x, y, 0.9, f.x >= f.x0 ? 1 : -1, 'dash', A); knife(g, x, y - 2, Math.PI / 2, 0.9, 1.6, SHADEF); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.7 }); this.finChips(f.x, f.y, EARTH, 20, 150, 70); this.finChips(f.x, f.y - 6, SHADOW, 12, 120, 40, true); });
    if (A < at + 0.5) knife(g, f.x, f.y - 6, Math.PI / 2, 1 - cl((A - at - 0.3) / 0.2), 1.6, SHADEF); },
  fin_aWeb(g, f, A, u, w, ground) { // 벤 적들을 잇는 칼실이 팽팽해졌다 한꺼번에 긋는다
    if (ground) return; const es = f.ids.map((id) => enemyAt(w, id)).filter(Boolean); if (es.length < 1) return; const k = cl(A / f.at), a = 1 - cl((A - f.at - 0.2) / 0.4);
    const pts = es.map((e) => [e.x, e.y - 8]); if (pts.length === 1) pts.push([pts[0][0] + 20, pts[0][1] - 10]);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const [x1, y1] = pts[i], [x2, y2] = pts[j], L = Math.hypot(x2 - x1, y2 - y1); if (L > 160) continue; const m = Math.ceil(L * k);
      for (let t = 0; t < m; t += 2) { const q = t / L; g.fillStyle = hexA(A < f.at ? '#c8b8e8' : '#ffffff', a * (A < f.at ? 0.6 : 1)); g.fillRect(R(lerp(x1, x2, q)), R(lerp(y1, y2, q) + (A < f.at ? Math.sin(q * 20 + A * 30) * 0.6 : 0)), 1, 1); }
      if (A > f.at) cutLine(g, x1, y1, x2, y2, 2.2, SHADOW, a, 0); }
    if (A > f.at) this.finOnce(f, 'b', () => { sfx('swing', { vol: 1, rate: 0.8 }); sfx('hitHeavy', { vol: 0.8, rate: 1 }); for (const [x, y] of pts) this.finChips(x, y, BLOOD, 8, 110, 40); }); },

  // ── 그림자 춤 ──
  fin_aDancer(g, f, A, u, w, ground) { if (ground) return; const o = w.hobj?.[f.oid]; if (!o) return; const a = cl(A / 0.15) * (1 - cl((A - f.max + 0.2) / 0.2)) * 0.85; cloneDraw(this, g, w, o.x, o.y, a, o.fx || 1, 'dash', A); },
  fin_aSurround(g, f, A, u, w, ground) { // 여섯 그림자가 둘레에 서서 한꺼번에 꿰뚫는다
    follow(f, w); const at = f.at, a = cl(A / 0.15) * (1 - cl((A - f.max + 0.3) / 0.3));
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, back = Math.sin(an) < 0; if (back !== ground) continue; const k = A < at ? 0 : ease(cl((A - at) / 0.1)), d = 34 - k * 26, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55;
      cloneDraw(this, g, w, x, y, a * (A > at + 0.3 ? 1 - cl((A - at - 0.3) / 0.3) : 1), Math.cos(an) > 0 ? -1 : 1, A < at ? 'stand' : 'thrust', A); }
    if (ground || A < at) return; this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.8 }); this.finChips(f.x, f.y - 8, BLOOD, 24, 170, 50); this.finChips(f.x, f.y - 8, SHADOW, 14, 150, 40, true); });
    const bk = ease(cl((A - at) / 0.25)); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3 + Math.PI; cutLine(g, f.x, f.y - 8, f.x + Math.cos(an) * (8 + bk * 20), f.y - 8 + Math.sin(an) * (6 + bk * 14), 1.8, SHADOW, 1 - bk, 0); } },

  // ── 그림자 이동 ──
  fin_aShadePool(g, f, A, u, w, ground) { // 떠난 자리의 그림자 웅덩이: 가장자리가 물결치며 일렁인다
    const k = ease(cl(A / 0.25)), a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { ditherShape(g, (s) => { const o = []; for (let i = 0; i < 18; i++) { const an = i / 18 * TAU; o.push([f.x + Math.cos(an) * f.r * k * s * (0.85 + 0.15 * Math.sin(A * 5 + i * 1.7)), f.y + Math.sin(an) * f.r * 0.5 * k * s * (0.85 + 0.15 * Math.sin(A * 4 + i))]); } return o; }, INK[0], a * 0.85, 1.4); return; }
    if (Math.random() < 0.2) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y + (Math.random() - 0.5) * f.r * 0.4, vx: 0, vy: -12, t: 0.6, max: 0.6, color: SHADOW[2], g: -3, size: 1 }); },
  fin_aGrab(g, f, A, u, w, ground) { // 그림자 손가락이 발목을 감는다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.15)), a = 1 - cl((A - 0.7) / 0.3);
    for (let i = 0; i < 4; i++) { const x = f.x - 5 + i * 3.3, pts = []; for (let j = 0; j <= 4; j++) { const q = j / 4 * k; pts.push([x + Math.sin(q * 3 + i) * 1.5, f.y + 2 - q * 8]); } stampLine(g, pts, (q) => Math.max(1, 1.6 * (1 - q * 0.5)), INK, a); } },
  fin_aArc(g, f, A, u, w, ground) { // 나타나며 둘레를 세 번 엇갈려 벤다 (초승달 셋)
    if (ground) return; this.finOnce(f, 's', () => sfx('swing', { vol: 0.7, rate: 1.1 }));
    for (let i = 0; i < 3; i++) { const t0 = i * 0.06, k = ease(cl((A - t0) / 0.1)), a = 1 - cl((A - t0 - 0.12) / 0.2); if (k <= 0) continue; const an = 0.4 + i * 2.1, c = Math.cos(an), s = Math.sin(an), x1 = f.x - c * f.r * 0.7, y1 = f.y - 8 - s * f.r * 0.35, x2 = f.x + c * f.r * 0.7, y2 = f.y - 8 + s * f.r * 0.35;
      cutLine(g, x1, y1, lerp(x1, x2, k), lerp(y1, y2, k), 2.6, SHADOW, a, (i % 2 ? 1 : -1) * 8); } },
  fin_aTendril(g, f, A, u, w, ground) { // 그림자 손(먹물 줄기)이 뻗어 적을 감아 끌어온다
    if (ground) return; const e = follow(f, w, 'id'), x2 = e ? e.x : f.x2, y2 = e ? e.y : f.y2, k = ease(cl(A / 0.18)), a = 1 - cl((A - f.max + 0.25) / 0.25);
    const L = Math.hypot(x2 - f.x, y2 - f.y) || 1, nx = -(y2 - f.y) / L, ny = (x2 - f.x) / L, pts = [];
    for (let i = 0; i <= 10; i++) { const q = i / 10 * k, wv = Math.sin(q * 9 + A * 14) * 3 * (1 - q); pts.push([lerp(f.x, x2, q) + nx * wv, lerp(f.y - 2, y2 - 5, q) + ny * wv]); }
    stampLine(g, pts, (q) => Math.max(1, 2.6 * (1 - q * 0.6)), INK, a);
    if (k >= 1) for (let i = 0; i < 3; i++) { const an = -0.8 + i * 0.8; stampLine(g, [[x2, y2 - 5], [x2 + Math.cos(an) * 4, y2 - 5 + Math.sin(an) * 3 - 2]], () => 1, INK, a); } },
  fin_aGate(g, f, A, u, w, ground) { // 두 자리에 그림자 문(세로로 찢긴 틈)이 열리고 칼이 오간다
    const at = f.at, k = ease(cl(A / at)), a = 1 - cl((A - f.max + 0.3) / 0.3);
    for (const [x, y] of [[f.x, f.y], [f.x2, f.y2]]) {
      if (ground) { ditherShape(g, (s) => blobPts(x, y + 1, 10 * k, 3, s, 0.4), INK[0], a * 0.8, 1.3); continue; }
      const h = 26 * k, wd = 5 * k; ditherShape(g, (s) => { const o = []; for (let i = 0; i <= 8; i++) { const q = i / 8; o.push([x + Math.sin(Math.PI * q) * wd * s * (0.8 + 0.2 * Math.sin(A * 9 + i)), y - q * h]); } for (let i = 8; i >= 0; i--) { const q = i / 8; o.push([x - Math.sin(Math.PI * q) * wd * s * (0.8 + 0.2 * Math.cos(A * 8 + i)), y - q * h]); } return o; }, INK[1], a, 1.3);
      g.fillStyle = hexA(SHADOW[2], a); for (let i = 2; i < h - 2; i += 3) g.fillRect(R(x + Math.sin(i + A * 10)), R(y - i), 1, 1); }
    if (ground || A < at) return; const L = Math.hypot(f.x2 - f.x, f.y2 - f.y) || 1, ang = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    for (let j = 0; j < 4; j++) { const t0 = 0.05 + j * 0.25, q = (A - at - t0) / 0.22; if (q < 0 || q > 1) continue; const fwd = j % 2 === 0, kk = fwd ? q : 1 - q, x = lerp(f.x, f.x2, kk), y = lerp(f.y, f.y2, kk) - 10;
      knife(g, x, y, fwd ? ang : ang + Math.PI, 1, 1.3, SHADEF); for (let i = 1; i < 6; i++) { const qq = fwd ? kk - i * 0.03 : kk + i * 0.03; g.fillStyle = hexA(SHADOW[2], 0.6 * (1 - i / 6)); g.fillRect(R(lerp(f.x, f.x2, qq)), R(lerp(f.y, f.y2, qq) - 10), 2, 1); } this.finOnce(f, 'k' + j, () => sfx('swing', { vol: 0.4, rate: 1.6 })); }
    if (A > at + 1.1) { this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.9 }); this.finChips((f.x + f.x2) / 2, (f.y + f.y2) / 2 - 8, SHADOW, 18, 150, 40, true); }); const bk = cl((A - at - 1.1) / 0.3); cutLine(g, f.x, f.y - 10, f.x2, f.y2 - 10, 3, SHADOW, 1 - bk, L * 0.05); } },

  // ── 은신 ──
  fin_aReveal(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('swing', { vol: 0.6, rate: 1.4 }); puff(this, f.x, f.y - 8, SHADOW, 10, 26); }); const k = ease(cl(A / 0.3)); for (let i = 0; i < 6; i++) smokeBlob(g, f.x + Math.cos(i * 1.05) * k * 14, f.y - 8 + Math.sin(i * 1.05) * k * 6, 3 + k * 2, i, (1 - k) * 0.7, INK); },
  fin_aHugeCut(g, f, A, u, w, ground) { // 드러나는 순간 적 등 뒤에서 거대한 그림자 칼이 내리 벤다
    if (ground) return; follow(f, w); const at = f.at, sd = f.side, a = cl(A / 0.12) * (1 - cl((A - f.max + 0.3) / 0.3)), bx = f.x + sd * 18, by = f.y - 4;
    const sw = ease(cl((A - at + 0.1) / 0.14)), th = -Math.PI / 2 - sd * 0.4 + (-sd) * 2.4 * sw, L = 40;
    const tx = bx + Math.cos(th) * L, ty = by - 14 + Math.sin(th) * L;
    stampLine(g, [[bx, by - 14], [tx, ty]], (q) => 5 * (1 - q * 0.75), ['#06040a', '#3a2a50', '#c8b0f0'], a);
    for (let i = 0; i < 3; i++) { g.fillStyle = hexA('#ffffff', a); g.fillRect(R(lerp(bx, tx, 0.3 + i * 0.2)), R(lerp(by - 14, ty, 0.3 + i * 0.2)), 1, 1); }
    if (A > at) { this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.7 }); this.finChips(f.x, f.y - 8, BLOOD, 24, 180, 50); this.finChips(f.x, f.y - 8, SHADOW, 12, 150, 40, true); });
      const bk = cl((A - at) / 0.4); cutLine(g, bx - sd * 2, f.y - 40, f.x - sd * 22, f.y + 6, 5, SHADOW, 1 - bk, -sd * 12); } },

  // ── 미끼 ──
  fin_aMeat(g, f, A, u, w, ground) { // 독 묻은 고깃덩이 (뼈 · 초록 독이 흐른다)
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 9, 2, s, 0.4), VENOM[0], 0.5, 1.3); return; } const a = 1 - cl((A - f.max + 0.2) / 0.2), x = f.x, y = f.y - 4;
    ditherShape(g, (s) => blobPts(x, y, 6, 5, s, 0.7), MEAT[1], a, 1.2); FX.outl(g, [[x - 9, y - 1], [x - 4, y - 1], [x - 4, y + 1], [x - 9, y + 1]], ['#3a3020', '#e8dcc0', '#ffffff'], a);
    g.fillStyle = hexA(MEAT[2], a); g.fillRect(R(x - 2), R(y - 2), 2, 1); g.fillStyle = hexA(VENOM[2], a); for (let i = 0; i < 3; i++) g.fillRect(R(x - 2 + i * 2), R(y + 2 + ((A * 3 + i) % 1) * 3), 1, 1);
    if (Math.random() < 0.08) this.parts.push({ x: x + (Math.random() - 0.5) * 8, y: y - 4, vx: 0, vy: -10, t: 0.7, max: 0.7, color: VENOM[1], g: -3, size: 1 }); },
  fin_aMeatBurst(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.9 }); sfx('reaction', { vol: 0.5, rate: 0.8 }); this.finChips(f.x, f.y - 4, MEAT, 18, 150, 70); this.finChips(f.x, f.y - 4, VENOM, 14, 130, 50); });
    const k = ease(cl(A / 0.4)); for (let i = 0; i < 10; i++) { const an = i * TAU / 10, d = 4 + k * 40; smokeBlob(g, f.x + Math.cos(an) * d, f.y - 4 + Math.sin(an) * d * 0.5, 3 + k * 2, i + 70, (1 - k) * 0.7, VENOM); } },
  fin_aRainArrow(g, f, A, u, w, ground) { // 하늘에서 화살이 꽂힌다 (나무 화살 · 땅에 박혀 떨린다)
    const at = f.at, k = cl(A / at), a = 1 - cl((A - f.max + 0.2) / 0.2);
    if (ground) { if (A > at) this.finOnce(f, 'h', () => this.finChips(f.x, f.y, EARTH, 4, 40, 20)); return; }
    const y = lerp(f.y - 120, f.y, k * k), sh = A > at ? Math.sin(A * 70) * (1 - cl((A - at) / 0.2)) : 0;
    stampLine(g, [[f.x + sh, y - 13], [f.x, y]], () => 1, ['#1c120a', '#6a4626', '#9a7046'], a); g.fillStyle = hexA('#e8e0c8', a); g.fillRect(R(f.x + sh) - 1, R(y - 13), 1, 2); g.fillRect(R(f.x + sh) + 1, R(y - 13), 1, 2);
    if (A < at) { g.fillStyle = hexA(STEEL[2], a); g.fillRect(R(f.x), R(y), 1, 2); } },

  // ── 맹독 폭발 ──
  fin_aSeed(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id), x2 = e ? e.x : f.x2, y2 = e ? e.y - 6 : f.y2, k = cl(A / f.ft); if (k >= 1) return; const x = lerp(f.x, x2, k), y = lerp(f.y, y2, k) - Math.sin(Math.PI * k) * 16; drop(g, x, y, 2, VENOM, 1); g.fillStyle = hexA(VENOM[1], 0.5); g.fillRect(R(lerp(f.x, x2, k - 0.1)), R(lerp(f.y, y2, k - 0.1) - Math.sin(Math.PI * (k - 0.1)) * 16), 1, 1); },
  fin_aFlower(g, f, A, u, w, ground) { // 맹독의 꽃: 적 발밑에서 큰 꽃잎이 열리고 가운데가 부풀어 터진다
    const e = follow(f, w), at = f.at, k = ease(cl(A / at)), bk = cl((A - at) / 0.6), a = 1 - cl((A - f.max + 0.3) / 0.3), R0 = 30;
    if (ground) { if (A < at + 0.15) for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, op = k * R0, tip = [f.x + Math.cos(an) * op, f.y + Math.sin(an) * op * 0.5], b1 = [f.x + Math.cos(an - 0.35) * op * 0.55, f.y + Math.sin(an - 0.35) * op * 0.28], b2 = [f.x + Math.cos(an + 0.35) * op * 0.55, f.y + Math.sin(an + 0.35) * op * 0.28];
        FX.outl(g, [[f.x, f.y], b1, tip, b2], i % 2 ? ['#1a2a08', '#4e8a1c', '#a8e060'] : ['#2a0a2a', '#7a2a8a', '#d080e0'], a); g.fillStyle = hexA(VENOM[2], a); g.fillRect(R(lerp(f.x, tip[0], 0.6)), R(lerp(f.y, tip[1], 0.6)), 1, 1); }
      else ditherShape(g, (s) => blobPts(f.x, f.y, 80 * ease(bk), 8, s), VENOM[0], a * 0.5, 1.4); return; }
    if (A < at) { const s = 2 + k * 5 + Math.sin(A * 30) * k; ditherShape(g, (q) => blobPts(f.x, f.y - 4, s, 3, q, 0.9), VENOM[1], 0.9, 1.3); g.fillStyle = VENOM[2]; g.fillRect(R(f.x - s * 0.3), R(f.y - 4 - s * 0.4), 1, 1); return; }
    this.finOnce(f, 'b', () => { sfx('reaction', { vol: 1, rate: 0.5 }); sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y - 6, VENOM, 30, 200, 80); this.shake = Math.max(this.shake, 5); });
    for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + rnd(i) * 0.3, d = 8 + ease(bk) * 70 * (0.7 + rnd(i * 3) * 0.3); smokeBlob(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.45 - bk * 8, 5 + bk * 4, i + 80, (1 - bk) * 0.8, i % 4 ? VENOM : ['#2a0a2a', '#7a2a8a', '#d080e0']); } },

  // ── 그림자 꿰기 ──
  fin_aInkSpike(g, f, A, u, w, ground) { follow(f, w); const k = ease(cl(A / 0.1)), sink = cl((A - 0.55) / 0.3), a = 1 - sink * 0.5;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 8 * k, 4, s, 0.4), INK[0], 0.8 * (1 - sink), 1.3); return; }
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.4, rate: 0.7 }); this.finChips(f.x, f.y - 6, INK, 8, 80, 40); });
    for (let i = 0; i < 4; i++) { const x = f.x - 6 + i * 4, h = (8 + (i % 2) * 5) * k * (1 - sink); g.save(); g.beginPath(); g.rect(x - 8, f.y - 30, 16, 32); g.clip(); inkSpike(g, x, f.y + 2, h, (i - 1.5) * 0.15, a); g.restore(); } },
  fin_aInkBurst(g, f, A, u, w, ground) { const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.2) / 0.4);
    if (ground) { for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + rnd(i) * 0.4, d = 8 + k * 28 * (0.6 + rnd(i * 3) * 0.4); ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5, 2 + rnd(i) * 3, i, s), INK[0], a, 1.3); } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.1 }); this.finChips(f.x, f.y - 6, INK, 16, 140, 50); }); for (let i = 0; i < 8; i++) { const an = i * TAU / 8, d = 4 + k * 20; drop(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6 + k * k * 8, 1.6, INK, a); } },
  fin_aInkSea(g, f, A, u, w, ground) { // 먹물 바다: 발밑에서 넓게 번지고 표면이 물결친다
    const k = ease(cl(A / 0.5)), a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (ground) { ditherShape(g, (s) => { const o = []; for (let i = 0; i < 24; i++) { const an = i / 24 * TAU; o.push([f.x + Math.cos(an) * f.r * k * s * (0.85 + 0.15 * Math.sin(A * 3 + i * 1.3) + rnd(i) * 0.08), f.y + Math.sin(an) * f.r * 0.5 * k * s * (0.85 + 0.15 * Math.sin(A * 2.5 + i) + rnd(i * 3) * 0.08)]); } return o; }, INK[0], a * 0.85, 1.4);
      for (let i = 0; i < 14; i++) { const an = rnd(i + 3) * TAU, d = Math.sqrt(rnd(i * 7)) * f.r * 0.85 * k, ph = (A * 0.8 + rnd(i)) % 1, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; g.fillStyle = hexA(INK[2], a * (1 - ph) * 0.8); g.fillRect(R(x - ph * 3), R(y), R(1 + ph * 6), 1); } return; }
    if (Math.random() < 0.25) { const an = Math.random() * TAU, d = Math.random() * f.r * k; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.5, vx: 0, vy: -14, t: 0.6, max: 0.6, color: SHADOW[2], g: -3, size: 1 }); } },
  fin_aInkBlade(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.12)), sink = cl((A - 0.25) / 0.2), h = 16 * k * (1 - sink), x = f.x + (rnd(f.seed) - 0.5) * 6, lean = (rnd(f.seed * 3) - 0.5) * 0.6;
    g.save(); g.beginPath(); g.rect(x - 12, f.y - 30, 24, 32); g.clip(); FX.outl(g, [[x - 2.5, f.y + 2], [x + lean * h * 0.5 - 1, f.y - h * 0.6], [x + lean * h, f.y - h], [x + lean * h * 0.5 + 2, f.y - h * 0.5], [x + 2, f.y + 2]], ['#040308', '#2a2038', '#b8a0e0'], 1); g.restore();
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.2, rate: 1.8 }); this.finChips(f.x, f.y, INK, 4, 50, 30); }); },
};

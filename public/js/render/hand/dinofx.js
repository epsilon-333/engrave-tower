// 공룡 수인 스킬 핵 단계 그림 (sim/hand/dino.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 핏빛 발톱 세 줄 · 잇자국 · 핏방울 (포식자) / 흙먼지 · 흙덩이 · 발굽 자국 · 갈라진 땅(골렘 gCrack) · 돌 비늘 · 바위 · 거수 그림자 (거수) — 빛기둥 · 맨 고리 없음
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const BLOOD = ['#2a0606', '#a01818', '#f06050'], ROCK = ['#2a2218', '#8a7660', '#c8b496'], DIRT = ['#1e140a', '#6a4a2c', '#b08a5a'];
const BONE = ['#3a3428', '#d8ccb0', '#fff8e8'], SKIN = ['#141c0c', '#3e5a24', '#86a84c'], TOOTH = ['#4a4030', '#e8e0c8', '#ffffff'], MEAT = ['#3a1010', '#b04838', '#f0a088'];
const FIRE = ['#3a0e04', '#e05a18', '#ffd060'];
const SHADE = 'brightness(0.28) sepia(1) hue-rotate(-15deg) saturate(1.6)';
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const dinoImg = (i, flip) => { const fs = frames(RACE_ART.dino.base, 'run'); return fs?.length ? sprite(fs[i % fs.length], SHADE, false, flip) : null; };
const dust = (r, x, y, n = 4, P = DIRT, up = 14) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * 26, vy: -up * Math.random(), t: 0.6, max: 0.6, color: P[1 + (i % 2)], g: -4, size: 1 + (i % 3 === 0 ? 1 : 0) }); };

// 발톱 한 줄 (초승달 · 가운데 굵고 끝이 바늘)
function slash(g, x1, y1, x2, y2, w, P, a) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = l * 0.14, n = 10;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.4 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.9, 1.4);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 2; i < m - 2; i++) { const [x, y] = at(i / m, w * 0.25 * Math.sin(Math.PI * i / m)); g.fillRect(R(x), R(y), 1, 1); }
}
// 발톱 세 줄 (k 만큼 그어졌다)
function claws(g, x, y, ang, L, k, a, P = BLOOD, w = 2.4) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  for (let i = -1; i <= 1; i++) { const ox = nx * i * 5, oy = ny * i * 5 * 0.8, LL = L * (i ? 0.85 : 1), x1 = x - c * LL + ox, y1 = y - s * LL * 0.8 + oy; slash(g, x1, y1, lerp(x1, x + c * LL + ox, k), lerp(y1, y + s * LL * 0.8 + oy, k), w, P, a); }
}
// 바위 덩이 (들쭉날쭉한 외곽 · 금 한 줄)
function rockPoly(g, x, y, r, sd, a, rot = 0, P = ROCK) {
  const pts = []; for (let i = 0; i < 9; i++) { const an = rot + i / 9 * TAU; const q = r * (0.72 + rnd(sd * 5 + i) * 0.4); pts.push([x + Math.cos(an) * q, y + Math.sin(an) * q * 0.85]); }
  FX.outl(g, pts, P, a); if (r > 4) { g.fillStyle = hexA(P[0], a * 0.8); const b = rot + rnd(sd) * 3; for (let i = -2; i <= 2; i++) g.fillRect(R(x + Math.cos(b) * i * r * 0.2), R(y + Math.sin(b) * i * r * 0.2 + (i & 1)), 1, 1); }
}
// 이빨 한 줄 (dir 1 = 아래로 · -1 = 위로)
function teeth(g, x, y, w, dir, a, sz = 4) { const n = Math.max(3, R(w / (sz * 1.3))); for (let i = 0; i < n; i++) { const tx = x - w / 2 + (i + 0.5) * w / n, h = sz * (i % 2 ? 0.8 : 1.1); FX.outl(g, [[tx - sz * 0.45, y], [tx, y + dir * h], [tx + sz * 0.45, y]], TOOTH, a, false); } }
// 돌 비늘 하나 (육각 판)
function scale(g, x, y, s, rot, a) { const pts = []; for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6; pts.push([x + Math.cos(an) * s, y + Math.sin(an) * s * 0.8]); } FX.outl(g, pts, ROCK, a); g.fillStyle = hexA(ROCK[2], a); g.fillRect(R(x - s * 0.3), R(y - s * 0.4), 1, 1); }
// 발굽 자국 (두 갈래 패인 반달)
function hoof(g, x, y, ang, a, s = 1) { const c = Math.cos(ang), sn = Math.sin(ang); for (const k of [-1, 1]) { const px = x - sn * k * 2 * s, py = y + c * k * 1.4 * s; ditherShape(g, (q) => blobPts(px, py, 2.6 * s, k + 3, q, 0.6), DIRT[0], a * 0.85, 1.2); g.fillStyle = hexA(DIRT[2], a * 0.7); g.fillRect(R(px + c * 2 * s), R(py - 1), 1, 1); } }
// 거수 그림자 하나 (종족 그림을 흙빛 그림자로)
function sil(r, g, x, y, face, A, a) { const im = dinoImg(R(A * 12), face < 0); if (!im) return; ditherShape(g, (s) => blobPts(x, y + 1, 9, 4, s, 0.35), '#0a0604', a * 0.5, 1.2); g.save(); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore(); g.fillStyle = hexA('#ffb040', a); g.fillRect(R(x + face * 3), R(y - im.height * 0.66), 1, 1); }

export const DinoFxMethods = {
  // ── 탄 ──
  hp_dinoScale(pr) { scale(this.g, pr.x, pr.y, 3.2, this.world.t * 14 + pr.x * 0.1, 1); if (Math.random() < 0.3) dust(this, pr.x, pr.y, 1, ROCK, 6); },
  hp_dinoClod(pr) { rockPoly(this.g, pr.x, pr.y, 3, R(pr.x) % 7, 1, this.world.t * 9, DIRT); if (Math.random() < 0.35) dust(this, pr.x, pr.y, 1, DIRT, 4); },
  hp_dinoMeat(pr) { const g = this.g, t = this.world.t * 12; rockPoly(g, pr.x, pr.y, 3.4, 3, 1, t, MEAT); g.fillStyle = BONE[1]; g.fillRect(R(pr.x + Math.cos(t) * 3), R(pr.y + Math.sin(t) * 2), 2, 1); if (Math.random() < 0.4) this.parts.push({ x: pr.x, y: pr.y, vx: 0, vy: 10, t: 0.3, max: 0.3, color: BLOOD[1], g: 200, size: 1 }); },
  hp_dinoClawWave(pr) { // 발톱 바람 한 줄: 땅을 긁으며 날아가는 핏빛 초승달
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), a = cl(pr.life / 0.12);
    slash(g, pr.x - s * 4.5 - c * 3, pr.y + c * 4.5 - s * 3, pr.x + s * 4.5 + c * 2, pr.y - c * 4.5 + s * 2, 2.2, BLOOD, a);
    for (let i = 1; i < 6; i++) { g.fillStyle = hexA(DIRT[1 + (i & 1)], a * (1 - i / 6)); g.fillRect(R(pr.x - c * i * 4), R(pr.y + 6 - s * i * 4 + (i & 1)), 1, 1); }
    if (Math.random() < 0.3) dust(this, pr.x, pr.y + 6, 1, DIRT, 6);
  },

  // ── 포식자: 발톱 · 이빨 · 피 ──
  fin_dinoClaw(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = 1 - cl((A - 0.2) / 0.25), L = f.big ? 13 : 9;
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.35, rate: 1.3 }); this.finChips(f.x, f.y - 8, BLOOD, f.big ? 7 : 4, 70, 30); });
    claws(g, f.x, f.y - 8, f.ang, L, k, a, BLOOD, f.big ? 3 : 2.2); },
  fin_dinoBleedOut(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = 1 - cl((A - f.max + 0.25) / 0.25);
    this.finOnce(f, 's', () => { const n = f.rip ? 14 : 6; for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (Math.random() - 0.5) * (f.rip ? 3 : 1.4), v = (f.rip ? 70 : 35) * (0.5 + Math.random()); this.parts.push({ x: f.x + (Math.random() - 0.5) * 8, y: f.y - 8, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0.5, max: 0.5, color: BLOOD[1 + (i % 2)], g: 260, floor: f.y + 3, size: 1 + (i % 4 === 0) }); } if (f.rip) sfx('hitHeavy', { vol: 0.4, rate: 1.4 }); });
    for (let i = -1; i <= 1; i++) { const x = f.x + i * 4, y0 = f.y - 11 + i, h = 2 + ease(cl(A / 0.4)) * (3 + (i + 1)); g.fillStyle = hexA(BLOOD[0], a); g.fillRect(R(x), R(y0), 1, R(h) + 1); g.fillStyle = hexA(BLOOD[f.rip ? 2 : 1], a); g.fillRect(R(x), R(y0), 1, R(h)); g.fillRect(R(x), R(y0 + h), 1, 1); } },
  fin_dinoBite(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const W = f.big ? 22 : 15, k = ease(cl(A / 0.14)), a = 1 - cl((A - f.max + 0.2) / 0.2), gap = (f.big ? 12 : 8) * (1 - k), jx = f.shake ? Math.sin(A * 60) * 2 : 0, y = f.y - 8;
    this.finOnce(f, 's', () => { if (k >= 0) sfx('hitHeavy', { vol: 0.35, rate: 1.3 }); });
    if (A >= 0.14) this.finOnce(f, 'b', () => this.finChips(f.x, y, BLOOD, f.big ? 10 : 5, 80, 40));
    teeth(g, f.x + jx, y - gap - 2, W, 1, a, f.big ? 5 : 4); teeth(g, f.x + jx, y + gap + 2, W, -1, a, f.big ? 5 : 4);
    if (A > 0.14) for (let i = 0; i < 4; i++) { g.fillStyle = hexA(BLOOD[1], a); g.fillRect(R(f.x - W / 2 + 3 + i * (W - 6) / 3), R(y + (i & 1)), 1, 2); } },
  fin_dinoJaws(g, f, A, u, w, ground) { // 거대한 턱 그림자가 위아래로 열렸다 닫힌다
    if (ground) { const k = cl(A / f.at); ditherShape(g, (s) => blobPts(f.x, f.y + 2, 30 * k, 2, s, 0.4), '#0a0604', 0.4 * (1 - cl((A - f.at) / 0.4)), 1.4); return; }
    follow(f, w); const t = cl(A / f.at), k = t < 0.6 ? 0 : ease((t - 0.6) / 0.4), op = 26 * (1 - k) + 4, a = cl(A / 0.15) * (1 - cl((A - f.at - 0.25) / 0.3)), y = f.y - 8, W = 44;
    const jaw = (dir) => { const by = y - dir * op, pts = [[f.x - W / 2 - 6, by - dir * 10], [f.x - W / 2, by], [f.x + W / 2, by], [f.x + W / 2 + 10, by - dir * 4], [f.x + W / 2 + 4, by - dir * 16], [f.x - W / 2 + 6, by - dir * 22]];
      FX.outl(g, pts, SKIN, a); teeth(g, f.x + 2, by, W - 4, dir, a, 5); if (dir > 0) { g.fillStyle = hexA('#ffb040', a); g.fillRect(R(f.x + W / 2 - 4), R(by - 14), 2, 1); } };
    jaw(1); jaw(-1);
    if (A >= f.at) this.finOnce(f, 'h', () => { this.finChips(f.x, y, BLOOD, 22, 150, 60); sfx('hitHeavy', { vol: 1, rate: 0.6 }); this.addDecal?.('blood', f.x, f.y + 2, 14, 4); }); },
  fin_dinoPin(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = 1 - cl((A - f.max + 0.2) / 0.2), press = Math.sin(Math.min(1, A / 0.12) * Math.PI / 2) * 3;
    for (const s of [-1, 1]) { const x = f.x + s * 6, pts = []; for (let i = 0; i <= 5; i++) { const q = i / 5; pts.push([x + s * 4 * (1 - q) ** 2, f.y - 18 + press + q * 12]); } stampLine(g, pts, (q) => 2.4 * (1 - q * 0.7), BONE, a); }
    if (A < 0.1) this.finOnce(f, 's', () => { dust(this, f.x, f.y + 2, 6); sfx('hitHeavy', { vol: 0.4, rate: 1 }); }); },
  fin_dinoScarHang(g, f, A, u, w, ground) { // 허공에 남은 발톱 자국: 맥박치다 f.at 에 한꺼번에 다시 긋는다
    if (ground) return; if (A < f.at) { const a = 0.35 + 0.25 * Math.sin(A * 14 + f.i); claws(g, f.x, f.y - 8 - f.i, f.ang, 9, 1, a, ['#1a0404', '#701010', '#c04040'], 1.6); return; }
    const t = A - f.at, a = 1 - cl((t - 0.1) / 0.2); this.finOnce(f, 'h', () => this.finChips(f.x, f.y - 8, BLOOD, 6, 90, 30)); claws(g, f.x, f.y - 8 - f.i, f.ang, 13, ease(cl(t / 0.06)), a, BLOOD, 3); },
  fin_dinoRaptors(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = 1 - cl((A - f.at - 0.2) / 0.25);
    for (let i = 0; i < 3; i++) { const an = i * TAU / 3 + 0.5, k = ease(cl(A / f.at)), d = 70 * (1 - k) + 8, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6; if (a <= 0) break;
      sil(this, g, x, y, Math.cos(an) > 0 ? -1 : 1, A + i, a * cl(A / 0.12)); if (Math.random() < 0.4) dust(this, x, y, 1); }
    if (A >= f.at) this.finOnce(f, 'h', () => { dust(this, f.x, f.y, 10); this.finChips(f.x, f.y - 8, BLOOD, 12, 120, 40); }); },
  fin_dinoPool(g, f, A, u, w, ground) { if (!ground) return; const k = ease(cl(A / 0.4)), a = 1 - cl((A - f.max + 0.6) / 0.6);
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * k, 5, s), BLOOD[0], a * 0.75, 1.4); ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.75 * k, 9, s), BLOOD[1], a * 0.55, 1.4);
    for (let i = 0; i < 6; i++) { const ph = (A * 1.2 + rnd(i)) % 1; if (ph > 0.5) continue; const an = rnd(i + 3) * TAU, d = rnd(i * 7) * f.r * 0.6; g.fillStyle = hexA(BLOOD[2], a * (1 - ph * 2)); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y + Math.sin(an) * d * 0.55), 1, 1); } },
  fin_dinoThrash(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = 1 - cl(A / f.max), s = f.side;
    for (let i = 0; i < 3; i++) { const y = f.y - 12 + i * 5; g.fillStyle = hexA(DIRT[2], a); for (let j = 0; j < 8; j += 2) g.fillRect(R(f.x - s * (10 + j + A * 30)), R(y), 1, 1); }
    this.finOnce(f, 's', () => { dust(this, f.x + s * 8, f.y + 2, 5); sfx('swing', { vol: 0.3, rate: 0.7 }); }); },
  fin_dinoToss(g, f, A, u, w, ground) { // 문 적을 머리 위로 휘둘러 등 뒤로: 날아가는 길의 바람 줄 · 땅 위 그림자
    const k = cl(A / f.at), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), h = Math.sin(Math.PI * k) * 40;
    if (ground) { if (k < 1) ditherShape(g, (s) => blobPts(x, y + 2, 7, 3, s, 0.4), '#0a0604', 0.4, 1.2); return; }
    if (k >= 1) return; for (let i = 1; i < 7; i++) { const q = Math.max(0, k - i * 0.04), xx = lerp(f.x, f.x2, q), yy = lerp(f.y, f.y2, q) - Math.sin(Math.PI * q) * 40 - 8; g.fillStyle = hexA(i % 2 ? BLOOD[1] : '#e8e0d0', 0.8 * (1 - i / 7)); g.fillRect(R(xx), R(yy), 2, 1); }
    FX.glint(g, x, y - h - 8, 4, '#fff0d8', 0.7); },

  // ── 거수: 흙 · 바위 · 발굽 ──
  fin_dinoCrack(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 'c', () => { this.gCrack(f.x, f.y, f.n, f.len, 1.4); if (f.dust) { this.gDust(f.x, f.y, 4 + f.n * f.dust, 50 + f.len * 0.6); this.gChips(f.x, f.y, 3 + f.n, 60 + f.len * 0.5); } if (f.len > 40) sfx('crack', { vol: 0.5, rate: 0.9 }); }); },
  fin_dinoCrater(g, f, A, u, w, ground) { // 땅이 꺼진다: 짙은 구덩이 · 가장자리로 기운 흙판 · 부스러기
    const k = ease(cl(A / 0.25)), a = 1 - cl((A - f.max + 0.6) / 0.6);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.8 * k, 7, s, 0.5), '#0c0806', a * 0.7, 1.5); ditherShape(g, (s) => blobPts(f.x, f.y - 1, f.r * 0.5 * k, 11, s, 0.5), '#000000', a * 0.5, 1.3);
      for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + 0.3, d = f.r * 0.82 * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; rockPoly(g, x, y - (an > Math.PI ? 1 : 0), 3 + rnd(i) * 3, i, a, an + 0.6, DIRT); } return; }
    this.finOnce(f, 'h', () => { this.gCrack(f.x, f.y, 9, f.r * 1.1, 2); this.gDust(f.x, f.y, 18, 110, 30); this.gChips(f.x, f.y, 16, 130); this.addDecal?.('crater', f.x, f.y + 2, f.r * 0.7, 5); sfx('hitHeavy', { vol: 1, rate: 0.45 }); sfx('crack', { vol: 0.7, rate: 0.7 }); }); },
  fin_dinoHerd(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.run), a = cl(A / 0.1) * (1 - cl((A - f.run) / 0.3)), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), nx = -Math.sin(an), ny = Math.cos(an), face = f.x2 >= f.x ? 1 : -1;
    for (let i = 0; i < f.n; i++) { const off = (i - (f.n - 1) / 2) * 12, lag = Math.abs(i - (f.n - 1) / 2) * 0.08, q = cl(k - lag), x = lerp(f.x, f.x2, q) + nx * off, y = lerp(f.y, f.y2, q) + ny * off * 0.7;
      sil(this, g, x, y, face, A * 1.5 + i, a); if (q < 1 && Math.random() < 0.5) dust(this, x - Math.cos(an) * 6, y + 1, 1, DIRT, 10); }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.5, rate: 0.5 })); },
  fin_dinoHoof(g, f, A, u, w, ground) { const a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { hoof(g, f.x - 3, f.y + 2, f.ang, a); hoof(g, f.x + 4, f.y + 4, f.ang, a); return; }
    this.finOnce(f, 's', () => { dust(this, f.x, f.y + 2, f.stomp ? 6 : 3); if (f.stomp) sfx('hitHeavy', { vol: 0.3, rate: 0.8 }); }); },
  fin_dinoHoofPath(g, f, A, u, w, ground) { if (!ground) return; const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), n = Math.max(2, Math.floor(L / 15)), a = 1 - cl((A - f.max + 0.6) / 0.6), nx = -Math.sin(an), ny = Math.cos(an);
    for (let i = 0; i <= n; i++) { const q = i / n; if (q > A / 0.18) break; const s = i % 2 ? 1 : -1; hoof(g, lerp(f.x, f.x2, q) + nx * s * 4, lerp(f.y, f.y2, q) + 3 + ny * s * 3, an, a, 1.2);
      if (A < 0.3) this.finOnce(f, 'p' + i, () => dust(this, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q) + 3, 2)); } },
  fin_dinoDirtFan(g, f, A, u, w, ground) { // 흙이 앞쪽 부채꼴로 쏟아진다: 날아가는 흙덩이 · 바닥에 흩뿌린 흙
    const a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { for (let i = 0; i < 14; i++) { const an = f.ang + (rnd(i) - 0.5) * 1.3, d = f.r * (0.35 + rnd(i * 3) * 0.65) * ease(cl(A / 0.3)); ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + 2 + Math.sin(an) * d * 0.6, 3 + rnd(i * 5) * 3, i, s, 0.5), DIRT[1], a * 0.6, 1.2); } return; }
    for (let i = 0; i < 10; i++) { const an = f.ang + (rnd(i + 9) - 0.5) * 1.3, t = cl((A - i * 0.015) / 0.35), d = f.r * (0.4 + rnd(i * 2) * 0.6) * t; if (t >= 1 || t <= 0) continue;
      rockPoly(g, f.x + Math.cos(an) * d, f.y - Math.sin(Math.PI * t) * 14 + Math.sin(an) * d * 0.6, 2.5 + rnd(i) * 2, i, 1, A * 8 + i, DIRT); }
    this.finOnce(f, 's', () => { this.gDust(f.x + Math.cos(f.ang) * 20, f.y, 10, 90, 20); sfx('heavySwing', { vol: 0.5, rate: 0.7 }); }); },
  fin_dinoDirtWave(g, f, A, u, w, ground) { // 흙의 해일: 흙덩이로 쌓인 마루가 밀려가고 뒤에 팬 고랑
    const k = cl(A / f.run), d = f.len * ease(k), c = Math.cos(f.ang), s = Math.sin(f.ang), nx = -s, ny = c, x = f.x + c * d, y = f.y + s * d, a = 1 - cl((A - f.run) / 0.4);
    if (ground) { for (let i = 0; i < 12; i++) { const q = i / 12 * k; for (const sd of [-1, 1]) { g.fillStyle = hexA(DIRT[0], a * 0.7); g.fillRect(R(f.x + c * f.len * q + nx * sd * (14 + rnd(i) * 4)), R(f.y + s * f.len * q + ny * sd * 10), 2, 1); } } return; }
    for (let i = -4; i <= 4; i++) { const h = (10 - Math.abs(i) * 1.6) * (0.6 + 0.4 * Math.sin(A * 20 + i)), bx = x + nx * i * 6, by = y + ny * i * 4.2;
      for (let j = 0; j < 3; j++) rockPoly(g, bx - c * j * 3, by - h * (1 - j * 0.3), 3.2 - j * 0.6, i * 3 + j, a, A * 6 + i, j ? DIRT : ROCK); }
    if (k < 1 && Math.random() < 0.8) this.gDust?.(x, y, 1, 30, 20);
    this.finOnce(f, 's', () => sfx('hitHeavy', { vol: 0.6, rate: 0.5 })); },
  fin_dinoRoll(g, f, A, u, w, ground) { const k = cl(A / f.run), d = f.len * (1 - (1 - k) ** 2), x = f.x + Math.cos(f.ang) * d, y = f.y + Math.sin(f.ang) * d, a = 1 - cl((A - f.run) / 0.3);
    if (ground) { ditherShape(g, (s) => blobPts(x, y + 2, 8, 2, s, 0.35), '#0a0604', a * 0.45, 1.2); return; }
    rockPoly(g, x, y - 7, 8, 4, a, d * 0.12 * (Math.cos(f.ang) >= 0 ? 1 : -1)); if (k < 1 && Math.random() < 0.6) dust(this, x - Math.cos(f.ang) * 6, y + 1, 1); },
  fin_dinoComet(g, f, A, u, w, ground) { // 멸종의 운석: 비스듬히 불꼬리를 끌며 떨어져 땅을 파고 연기가 오른다
    const k = cl(A / f.at), sx = f.x - 150, sy = f.y - 260, x = lerp(sx, f.x, k * k), y = lerp(sy, f.y - 10, k * k), a2 = 1 - cl((A - f.max + 0.8) / 0.8);
    if (ground) { if (k < 1) ditherShape(g, (s) => blobPts(f.x, f.y + 2, 10 + 30 * k, 3, s, 0.4), '#0a0604', 0.25 + 0.3 * k, 1.4); return; }
    if (k < 1) { const an = Math.atan2(f.y - sy, f.x - sx), c = Math.cos(an), s = Math.sin(an);
      for (let i = 0; i < 14; i++) { const q = i * 5, wob = Math.sin(A * 30 + i) * 2, rr = 10 - i * 0.55; if (rr <= 1) break; ditherShape(g, (t) => blobPts(x - c * q - s * wob, y - s * q + c * wob, rr, i, t, 0.8), FIRE[i < 4 ? 2 : 1], 0.85 * (1 - i / 14), 1.3); }
      rockPoly(g, x, y, 12, 6, 1, A * 4); g.fillStyle = hexA(FIRE[2], 0.9); g.fillRect(R(x + 3), R(y + 5), 4, 1); return; }
    this.finOnce(f, 'h', () => { this.gCrack(f.x, f.y, 12, 90, 3); this.gDust(f.x, f.y, 30, 170, 50); this.gChips(f.x, f.y, 28, 200); this.finChips(f.x, f.y - 6, FIRE, 20, 180, 80, true); this.addDecal?.('crater', f.x, f.y + 2, 30, 5); this.flash = { color: '255,200,140', t: 0.15, max: 0.15 }; sfx('hitHeavy', { vol: 1, rate: 0.35 }); sfx('crack', { vol: 0.9, rate: 0.6 }); });
    rockPoly(g, f.x, f.y - 2, 10, 6, a2, 0.4, ['#140c08', '#4a3426', '#ff8a30']);
    if (Math.random() < 0.5 * a2) this.parts.push({ x: f.x + (Math.random() - 0.5) * 20, y: f.y - 4, vx: (Math.random() - 0.5) * 8, vy: -20, t: 1, max: 1, color: Math.random() < 0.3 ? FIRE[1] : '#4a4440', g: -6, size: 2, puff: true }); },
  fin_dinoShell(g, f, A, u, w, ground) { // 돌 비늘판이 어깨 · 등에 하나씩 돋았다가 풀린다
    if (ground) return; const p = w.player, n = 7, a = 1 - cl((A - f.max + 0.3) / 0.3);
    for (let i = 0; i < n; i++) { const t = cl((A - i * 0.05) / 0.15); if (t <= 0) continue; const an = Math.PI + 0.25 + i / (n - 1) * (Math.PI - 0.5), x = p.x + Math.cos(an) * 9, y = p.y - 12 + Math.sin(an) * 8 - (1 - ease(t)) * 4;
      scale(g, x, y, 3 + (i % 2) * 0.6, an, a * ease(t)); }
    if (A < 0.05) this.finOnce(f, 's', () => { this.gChips(p.x, p.y, 6, 50); sfx('hitArmor', { vol: 0.5, rate: 0.6 }); }); },
  fin_dinoShellBreak(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { this.gChips(f.x, f.y, 10, 120); this.gDust(f.x, f.y, 8, 70); sfx('crack', { vol: 0.7, rate: 0.9 }); });
    if (A < 0.15) FX.glint(g, f.x, f.y - 10, 10 * (1 - A / 0.15), ROCK[2], 1); },
  fin_dinoSlabFall(g, f, A, u, w, ground) { // 솟은 바위판이 바깥으로 쓰러진다
    if (ground) return; const k = A < f.at ? (A / f.at) ** 2 : 1, a = 1 - cl((A - f.max + 0.4) / 0.4), tilt = k * Math.PI / 2, c = Math.cos(f.ang), s = Math.sin(f.ang), H = 18;
    const top = [f.x + c * Math.sin(tilt) * H, f.y + s * Math.sin(tilt) * H * 0.7 - Math.cos(tilt) * H], nx = -s * 11, ny = c * 6;
    FX.outl(g, [[f.x + nx, f.y + ny], [top[0] + nx * 0.8, top[1] + ny * 0.8], [top[0] - nx * 0.8, top[1] - ny * 0.8], [f.x - nx, f.y - ny]], ROCK, a);
    if (A >= f.at) this.finOnce(f, 'h', () => { const tx = f.x + c * H, ty = f.y + s * H * 0.7; this.gDust(tx, ty, 12, 90); this.gChips(tx, ty, 10, 110); this.gCrack(tx, ty, 5, 22, 1.2); sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); }); },
  fin_dinoGouge(g, f, A, u, w, ground) { if (!ground) return; const k = ease(cl(A / 0.15)), a = 1 - cl((A - f.max + 0.5) / 0.5), c = Math.cos(f.ang), s = Math.sin(f.ang);
    for (let i = -1; i <= 1; i++) { const st = 4 + (i + 1) * 5 * rnd(i + 2), ox = -s * i * (5 + Math.abs(i)), oy = c * i * 3.5, L = f.len * k * (i ? 0.7 : 0.9), bend = (rnd(i + 7) - 0.5) * 0.5, pts = [];
      for (let d = st; d <= L; d += 3) { const q = d / f.len, sw = (rnd(i * 11 + d) - 0.5) * 1.4 + Math.sin(q * Math.PI) * bend * 8; pts.push([f.x + c * d + ox - s * sw, f.y + 3 + s * d * 0.8 + oy + c * sw * 0.7]); }
      if (pts.length > 1) stampLine(g, pts, (q) => Math.max(0.4, 1.8 * Math.sin(Math.PI * Math.min(1, q * 1.2 + 0.1))), ['#0a0604', '#3a2818', DIRT[2]], a); }
    if (A < 0.2) this.finOnce(f, 's', () => { for (let d = 10; d < f.len; d += 14) this.gChips(f.x + c * d, f.y + s * d * 0.8, 2, 50); }); },
  fin_dinoSkyLeap(g, f, A, u, w, ground) { if (ground) return; const p = w.player; this.finOnce(f, 's', () => { this.gDust(p.x, p.y + 2, 14, 100, 20); this.gCrack(p.x, p.y + 2, 4, 16, 1); sfx('heavySwing', { vol: 0.7, rate: 0.5 }); }); },
  fin_dinoTailArc(g, f, A, u, w, ground) { // 되돌아 도는 꼬리: 꼬리 끝이 지나간 자리의 흙먼지 결 (한 바퀴의 일부만)
    if (ground) return; const p = w.player, k = cl(A / 0.25), a = 1 - cl((A - 0.25) / 0.2), dir = f.back ? -1 : 1, head = dir * k * TAU;
    for (let i = 0; i < 18; i++) { const an = head - dir * i * 0.09, rr = f.r * (0.92 - i * 0.012), x = p.x + Math.cos(an) * rr, y = p.y + Math.sin(an) * rr * 0.6; g.fillStyle = hexA(DIRT[i < 3 ? 2 : 1], a * (1 - i / 18)); g.fillRect(R(x), R(y), i < 6 ? 2 : 1, 1); }
    if (k < 1 && Math.random() < 0.6) dust(this, p.x + Math.cos(head) * f.r, p.y + Math.sin(head) * f.r * 0.6, 1); },
  fin_dinoTailSlam(g, f, A, u, w, ground) { // 꼬리를 들어 앞을 내리찍는다
    if (ground) return; const p = w.player, k = A < 0.18 ? (A / 0.18) ** 2 : 1, a = 1 - cl((A - 0.35) / 0.25), lift = (1 - k) * 22, pts = [];
    for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push([lerp(p.x, f.x, q), lerp(p.y - 4, f.y - 2, q) - Math.sin(Math.PI * q) * 8 - lift * q * q]); }
    stampLine(g, pts, (q) => 4.2 * (1 - q * 0.7), SKIN, a);
    if (A >= 0.18) this.finOnce(f, 'h', () => { this.gDust(f.x, f.y, 10, 80); this.gChips(f.x, f.y, 8, 100); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); }); },
  fin_dinoSweep(g, f, A, u, w, ground) { // 꼬리가 땅을 크게 쓸며 흙 물결이 한 바퀴 돈다 (마루는 흙덩이 · 지나간 자리는 긁힌 땅)
    const k = cl(A / f.run), head = f.a0 + k * TAU, a = 1 - cl((A - f.run) / 0.4), p = w.player;
    if (ground) { for (let i = 0; i < 40; i++) { const an = f.a0 + i / 40 * TAU; if (an > head) break; const x = p.x + Math.cos(an) * f.r * (0.8 + rnd(i) * 0.2), y = p.y + Math.sin(an) * f.r * 0.6 * (0.8 + rnd(i) * 0.2); g.fillStyle = hexA(DIRT[0], a * 0.6); g.fillRect(R(x), R(y), 2, 1); } return; }
    if (k < 1) for (let j = 0; j < 5; j++) { const an = head - j * 0.08, x = p.x + Math.cos(an) * f.r, y = p.y + Math.sin(an) * f.r * 0.6; rockPoly(g, x, y - (5 - j) * 1.6, 3.4 - j * 0.4, j + R(A * 20), 1, A * 7 + j, j % 2 ? DIRT : ROCK); if (j === 0) this.gDust?.(x, y, 1, 40, 20); }
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.8, rate: 0.45 })); },
  fin_dinoBrow(g, f, A, u, w, ground) { // 박치기: 뼈 볏이 부딪힌 순간 · 짧은 충격 결 · 뼛빛 조각
    if (ground) return; follow(f, w); const a = 1 - cl(A / f.max), c = Math.cos(f.ang), s = Math.sin(f.ang), x = f.x - c * 6, y = f.y - 9;
    this.finOnce(f, 's', () => { this.finChips(x, y, BONE, f.big ? 12 : 7, 110, 40); sfx('hitHeavy', { vol: 0.7, rate: f.big ? 0.6 : 0.8 }); });
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const an = f.ang + sd * (0.5 + i * 0.35), L = (f.big ? 10 : 7) * ease(cl(A / 0.12)); g.fillStyle = hexA(BONE[2], a); for (let d = 3; d < 3 + L; d++) if (d & 1) g.fillRect(R(x + Math.cos(an) * d), R(y + Math.sin(an) * d * 0.8), 1, 1); }
    if (A < 0.1) FX.glint(g, x, y, f.big ? 8 : 5, BONE[2], 1); },
};

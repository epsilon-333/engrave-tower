// 손으로 짠 스킬 핵 단계의 그림 (sim/handstage.js 의 사건 { t: 'fin', s }) — 스킬마다 그 스킬다운 그림 한 벌
// FinaleFxMethods 에 붙는다 (this = Renderer · ground: 바닥 층 / 공중 층)
import { FX } from './finalefx.js';
import { hexA } from './color.js';
import { ditherShape } from './dither.js';
import { sfx } from '../audio.js';
import { spiritSprite } from './spirits.js';
import { SPIRIT_ELEMS } from '../data/spirits.js';
import { StageSeeFx } from './stageseefx.js';
import { WizardFxMethods } from './hand/wizardfx.js';
import { OrcFxMethods } from './hand/orcfx.js';
import { KnightFxMethods } from './hand/knightfx.js';
import { UndeadFxMethods } from './hand/undeadfx.js';
import { AssassinFxMethods } from './hand/assassinfx.js';
import { DinoFxMethods } from './hand/dinofx.js';
import { DragonFxMethods } from './hand/dragonfx.js';
import { WildFxMethods } from './hand/wildfx.js';
import { Common1FxMethods } from './hand/common1fx.js';
import { Common2FxMethods } from './hand/common2fx.js';
import { Common3FxMethods } from './hand/common3fx.js';
import { OAssassinFxMethods } from './hand/oassassinfx.js';
import { EngrFxMethods } from './hand/engrfx.js';
import { ODinoFxMethods } from './hand/odinofx.js';
import { Common4FxMethods } from './hand/common4fx.js';
import { OElfFxMethods } from './hand/oelffx.js';
import { OKnightFxMethods } from './hand/oknightfx.js';
import { OUndeadFxMethods } from './hand/oundeadfx.js';
import { OOrcFxMethods } from './hand/oorcfx.js';
import { OWizardFxMethods } from './hand/owizardfx.js';
import { OWildFxMethods } from './hand/owildfx.js';

const TAU = Math.PI * 2, R = Math.round;
const cl = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => 1 - (1 - u) ** 3;
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, k) => a + (b - a) * k;
const AW = { shaft: '#5a3c22', shaftL: '#8a6440', head: '#c8ccd4', headD: '#2a2a33', fl: '#e8e0c8', flR: '#b8483a' }; // 나무 화살

// 도트 화살 하나 — (x, y) 가 화살촉 끝 · ang 쪽을 본다 · L 길이 · a 투명도 · c 색 (빛 화살이면 빛)
function arrowPx(g, x, y, ang, L, a = 1, c = AW, back = 0, stuck = false) { // stuck: 땅에 박혀 촉 · 앞 살이 안 보인다 ((x, y) 가 땅에 닿은 자리)
  if (stuck) { x -= Math.cos(ang) * -3; y -= Math.sin(ang) * -3; }
  const cs = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = cs;
  const dot = (i, o, col) => { g.fillStyle = hexA(col, a); g.fillRect(R(x - cs * i + nx * o), R(y - sn * i + ny * o), 1, 1); };
  for (let i = stuck ? 3 : 2; i <= L - back; i += 0.7) { dot(i, 0.6, c.shaft); dot(i, -0.2, c.shaftL); }
  if (!stuck) for (let i = 0; i < 3.2; i += 0.5) { const w = i * 0.75; dot(i, 0, c.head); dot(i, w, c.headD); dot(i, -w, c.headD); }
  if (back) return;
  for (let i = L - 3; i <= L; i += 0.6) { const w = 1 + (i - (L - 3)) * 0.4; dot(i + 1, w, c.fl); dot(i + 1, -w, c.flR); }
}
// 큰 화살 · 쇠뇌살 (외곽선 있는 도형) — 촉 끝 (x, y)
function bigArrow(g, x, y, ang, L, W, P, a = 1, opt = {}) {
  const cs = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = cs, at = (i, o) => [x - cs * i + nx * o, y - sn * i + ny * o];
  const shaftC = opt.light ? [P[0], P[1], P[2]] : ['#1c120a', '#6a4626', '#9a7046'];
  const headC = opt.light ? [P[0], P[2], '#ffffff'] : ['#1a1a22', '#9aa0aa', '#e8ecf2'];
  const hl = L * 0.24, cut = opt.cut || 0; // cut: 땅에 박혀 앞이 안 보이는 몫
  if (cut < L * 0.95) FX.outl(g, [at(Math.max(hl * 0.8, cut), W * 0.5), at(L, W * 0.5), at(L, -W * 0.5), at(Math.max(hl * 0.8, cut), -W * 0.5)], shaftC, a, false);
  for (let i = Math.max(hl, cut); i < L; i += 3) { g.fillStyle = hexA(shaftC[2], a * 0.8); const q = at(i, -W * 0.25); g.fillRect(R(q[0]), R(q[1]), 1, 1); } // 나뭇결
  if (cut < hl) FX.outl(g, [at(cut, 0), at(hl, W * 1.9), at(hl * 0.85, W * 0.6), at(hl * 0.85, -W * 0.6), at(hl, -W * 1.9)].map((q, i) => (i === 0 && cut ? at(cut, 0) : q)), headC, a); // 촉
  const fc = opt.light ? [P[0], P[1], '#ffffff'] : ['#3a1a14', '#b8483a', '#f0d8c0'];
  for (const s of [1, -1]) FX.outl(g, [at(L * 0.78, W * 0.5 * s), at(L * 0.96, W * 2.2 * s), at(L * 1.04, W * 2.2 * s), at(L, W * 0.5 * s)], fc, a); // 깃
}
const enemyAt = (w, id) => w.enemies.find((e) => e.id === id && !e.dead);
const BARK = ['#1e140a', '#5a3c20', '#8a6438'], VINE = ['#0e2010', '#2e6a2a', '#6ab048'], THORN = '#d8d0a8';
// 굵은 줄기 · 뿌리를 칸 도장으로: pts 위에 짙은 테 → 몸 → 밝은 결 (th 는 점마다 굵기)
function stampLine(g, pts0, th, C, a = 1) {
  const pts = []; for (let i = 0; i < pts0.length - 1; i++) { const [x1, y1] = pts0[i], [x2, y2] = pts0[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1))); for (let j = 0; j < n; j++) pts.push([lerp(x1, x2, j / n), lerp(y1, y2, j / n)]); } pts.push(pts0[pts0.length - 1]);
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], t2 = th(i / (pts.length - 1)); if (t2 <= 0) continue;
    const s2 = pass === 0 ? t2 + 2 : pass === 1 ? t2 : Math.max(1, t2 * 0.35); g.fillStyle = hexA(C[pass], a); g.fillRect(R(x - s2 / 2 - (pass === 2 ? t2 * 0.2 : 0)), R(y - s2 / 2 - (pass === 2 ? t2 * 0.2 : 0)), R(s2), R(s2)); }
}
const thorns = (g, pts, every, a, seed = 0) => { for (let i = 2; i < pts.length - 1; i += every) { const [x, y] = pts[i], [x2, y2] = pts[i + 1], dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1, sd = (i / every) % 2 ? 1 : -1; const tx = x - dy / l * sd * 3, ty = y + dx / l * sd * 3; g.fillStyle = hexA(VINE[0], a); g.fillRect(R(tx), R(ty), 1, 1); g.fillStyle = hexA(THORN, a); g.fillRect(R(lerp(x, tx, 0.5)), R(lerp(y, ty, 0.5)), 1, 1); } };
const streak = (g, x, y, ang, L, col, a, w = 1) => { const cs = Math.cos(ang), sn = Math.sin(ang); for (let i = 0; i < L; i++) { if ((i >> 1) % 3 === 2) continue; g.fillStyle = hexA(col, a * (1 - i / L)); g.fillRect(R(x - cs * i), R(y - sn * i), w, 1); } };

export const HandFxMethods = {
  // ── 탄 ──
  drawHandProj(pr) {
    if (this['hp_' + pr.hand]) return this['hp_' + pr.hand](pr); // 종족마다 따로 둔 탄 그림 (render/hand/*fx.js)
    if (pr.hand === 'spiritArrow') { this.drawSpiritArrowX(pr); return false; } // 원래 정령 화살 그림 위에 단계 덧그림
    const g = this.g, ang = Math.atan2(pr.vy, pr.vx), cs = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = cs, t = this.world.t;
    if (pr.hand === 'pierce') { // 쇠 화살촉: 빨라진 화살 · 양옆 바람 결 · 꿰뚫을수록 길어지는 빛 꼬리
      const n = pr.hst >= 3 ? pr.pn || 0 : 0, L = 11 + Math.min(4, n);
      for (const s of [1, -1]) streak(g, pr.x - cs * 6 + nx * s * 3, pr.y - sn * 6 + ny * s * 3, ang, 10 + n * 4, '#e8f0ff', 0.45);
      if (n) { ditherShape(g, (sc) => [[pr.x - cs * 3 + nx * 2 * sc, pr.y - sn * 3 + ny * 2 * sc], [pr.x - cs * (14 + n * 6), pr.y - sn * (14 + n * 6)], [pr.x - cs * 3 - nx * 2 * sc, pr.y - sn * 3 - ny * 2 * sc]], n >= 2 ? '#ffe8a0' : '#dfe8ff', 0.5 + 0.12 * Math.min(3, n), 1.6); }
      arrowPx(g, pr.x, pr.y, ang, L);
      return;
    }
    if (pr.hand === 'ballista') { // 거대 쇠뇌살: 무거운 쇠촉 · 앞을 찢는 바람 · 뒤로 늘어지는 결
      for (const s of [1, -1]) streak(g, pr.x - cs * 10 + nx * s * 7, pr.y - sn * 10 + ny * s * 7, ang, 30, '#f0f4ff', 0.5);
      ditherShape(g, FX.crescPts(pr.x + cs * 2, pr.y + sn * 2, ang, 9, 3, 2.2), '#e8f0ff', 0.55, 1.4);
      bigArrow(g, pr.x, pr.y, ang, 40, 2.4, null);
      return;
    }
    if (pr.hand === 'push') { // 밀쳐내기: 화살 앞에 뭉친 바람 덩이 (소용돌이 결)
      for (let i = 0; i < 3; i++) { const a0 = t * 18 + i * TAU / 3; ditherShape(g, FX.crescPts(pr.x + cs * 2, pr.y + sn * 2, a0, 5, 2, 2.4), i ? '#cfe8f0' : '#ffffff', 0.6, 1.3); }
      arrowPx(g, pr.x - cs * 2, pr.y - sn * 2, ang, 11);
      return;
    }
    if (pr.hand === 'ram') { // 공성 화살: 통나무 살 · 쇠 머리 · 앞으로 밀리는 바람 쐐기
      for (let k = 0; k < 3; k++) { const d = 8 + k * 5 + (t * 60 % 5); for (const s of [1, -1]) { const x1 = pr.x + cs * (d - 4) + nx * s * (3 + k * 4), y1 = pr.y + sn * (d - 4) + ny * s * (3 + k * 4); FX.dLine(g, x1, y1, x1 - cs * 10 + nx * s * 5, y1 - sn * 10 + ny * s * 5, '#d8eef4', 1.2, 0.6 - k * 0.15, k ? null : '#ffffff'); } }
      bigArrow(g, pr.x, pr.y, ang, 30, 2.6, null);
      const hx = pr.x - cs * 2, hy = pr.y - sn * 2; FX.outl(g, [[hx + nx * 6, hy + ny * 6], [hx + cs * 4 + nx * 4, hy + sn * 4 + ny * 4], [hx + cs * 4 - nx * 4, hy + sn * 4 - ny * 4], [hx - nx * 6, hy - ny * 6], [hx - cs * 6 - nx * 5, hy - sn * 6 - ny * 5], [hx - cs * 6 + nx * 5, hy - sn * 6 + ny * 5]], ['#141418', '#6a6e78', '#c8ccd4'], 1); // 쇠 머리
      for (const s of [1, -1]) FX.px(g, hx - cs * 2 + nx * s * 3, hy - sn * 2 + ny * s * 3, '#e8ecf2');
      return;
    }
  },

  // ── 사건 ──
  fin_quickArrow(g, f, A, u, w, ground) {
    if (ground) return;
    const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), ang = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (k >= 1) return;
    if (f.heavy) { streak(g, x - Math.cos(ang) * 14, y - Math.sin(ang) * 14, ang, 30, '#e8f0ff', 0.7, 2); bigArrow(g, x, y, ang, 26, 1.8, f.P, 1); return; }
    if (f.glow) { const P = f.P; streak(g, x, y, ang, f.line ? 40 : 16, P[2], 0.8, 1); bigArrow(g, x, y, ang, 13, 0.8, P, 1, { light: true }); return; }
    streak(g, x - Math.cos(ang) * 8, y - Math.sin(ang) * 8, ang, 12, '#e8f0ff', 0.5);
    arrowPx(g, x, y, ang, 11);
  },
  fin_pierceHit(g, f, A, u, w, ground) {
    if (ground) return;
    const big = f.big ? 1.8 : 1, k = ease(cl(A / 0.12)), a = 1 - cl((A - 0.05) / (f.max - 0.05));
    this.finOnce(f, 'c', () => { for (let i = 0; i < (f.big ? 10 : 5); i++) { const an = f.ang + (Math.random() - 0.5) * 1.6, v = 60 + Math.random() * 90; this.parts.push({ x: f.x, y: f.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 30, t: 0.35, max: 0.35, color: i % 2 ? '#e8ecf2' : '#8a6440', g: 300, size: 1 }); } });
    for (let i = 0; i < 2; i++) { const rr = (6 + i * 5) * big * (0.5 + 0.5 * k); ditherShape(g, FX.crescPts(f.x + Math.cos(f.ang) * (2 + i * 3) * big, f.y + Math.sin(f.ang) * (2 + i * 3) * big, f.ang, rr, 2 + big, 2.0), i ? '#dfe8ff' : '#ffffff', a * (i ? 0.6 : 0.9), 1.3); }
    if (f.n >= 3) FX.glint(g, f.x, f.y, 5 * a, '#ffe8a0', a);
  },
  fin_boltStuck(g, f, A, u, w, ground) {
    const fade = cl((f.max - A) / 0.5), imp = cl(A / 0.5);
    if (ground) { // 박힌 자리: 퍼지는 땅 물결 · 사방 금
      if (imp < 1) FX.ringBand(g, f.x, f.y, 6 + 34 * ease(imp), 2, ['#3a2a1a', '#8a7050', '#d8c8a8'], 1 - imp, f.seed);
      for (let i = 0; i < 7; i++) { const an = f.seed + i * TAU / 7 + rnd(i) * 0.5, L = (12 + rnd(i + 9) * 14) * ease(cl(A / 0.15)); let X = f.x, Y = f.y; g.fillStyle = hexA('#1a120a', 0.8 * fade); for (let d = 0; d < L; d++) { X += Math.cos(an + Math.sin(d * 0.6 + i) * 0.4); Y += Math.sin(an + Math.sin(d * 0.6 + i) * 0.4) * 0.6; g.fillRect(R(X), R(Y), 1, 1); } }
      return;
    }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, ['#2a1c10', '#8a7050', '#d8c8a8'], 16, 110, 70); this.addDecal?.('crater', f.x, f.y, 12, 4); sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); });
    const wob = Math.sin(A * 40) * 0.12 * Math.max(0, 1 - A / 0.7), ang = f.ang + wob;
    const tip = 0.35, dx = Math.cos(ang), dy = Math.sin(ang) * 0.5 + 0.55; const l = Math.hypot(dx, dy); // 비스듬히 땅에 꽂힌다 (앞이 땅속)
    bigArrow(g, f.x, f.y, Math.atan2(dy / l, dx / l), 40, 2.4, null, fade, { cut: 40 * tip });
    if (imp < 1) { const P = ['#3a3a44', '#bcc4d0', '#ffffff']; ditherShape(g, FX.discShape(f.x, f.y - 4, 16 * ease(imp), 9 * ease(imp), f.seed, 0.4), '#d8c8a8', 0.6 * (1 - imp), 1.5); FX.glint(g, f.x, f.y - 2, 8 * (1 - imp), P[2]); }
  },
  fin_wallSlam(g, f, A, u, w, ground) {
    if (ground) return;
    const k = ease(cl(A / 0.25)), a = 1 - u;
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, ['#2a2018', '#7a6a58', '#c8b8a0'], 10, 90, 50); sfx('hitArmor', { vol: 0.7, rate: 0.8 }); });
    for (let i = 0; i < 4; i++) { const an = f.ang + Math.PI + (i - 1.5) * 0.7, d = 4 + 10 * k; ditherShape(g, FX.discShape(f.x + Math.cos(an) * d, f.y - 3 + Math.sin(an) * d * 0.6, 5 + 4 * k, 4 + 3 * k, f.seed + i, 0.5), i % 2 ? '#b8a890' : '#8a7a68', 0.7 * a, 1.5); }
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + f.seed; FX.dLine(g, f.x, f.y - 3, f.x + Math.cos(an) * 7 * k, f.y - 3 + Math.sin(an) * 7 * k, '#1a1410', 0.5, a, null); }
  },
  fin_airBurst(g, f, A, u, w, ground) {
    if (ground) return;
    const k = ease(u), a = 1 - u, r = f.r || 14;
    for (let i = 0; i < 3; i++) { const an = f.ang + (i - 1) * 0.9; ditherShape(g, FX.crescPts(f.x + Math.cos(an) * r * k * 0.6, f.y + Math.sin(an) * r * k * 0.4, an, r * (0.4 + 0.6 * k), 2.5, 1.8, 0.7), i === 1 ? '#ffffff' : '#cfe8f0', a * 0.85, 1.4); }
  },
  fin_gust(g, f, A, u, w, ground) {
    if (ground) { const a = (1 - u) * 0.5; for (let i = 0; i < 10; i++) { const an = f.seed + i * 0.63 + A * 3, d = f.r * (0.4 + 0.8 * ease(u)) * (0.6 + rnd(i) * 0.5); FX.px(g, f.x + Math.cos(an) * d, f.y + 3 + Math.sin(an) * d * 0.5, hexA('#c8b898', a), 2); } return; }
    const k = ease(u), a = 1 - u;
    this.finOnce(f, 's', () => sfx('dash', { vol: 0.5, rate: 1.3 }));
    for (let i = 0; i < 5; i++) { const an = f.seed + i * TAU / 5 + A * 7, rr = f.r * (0.3 + 0.7 * k); ditherShape(g, FX.crescPts(f.x + Math.cos(an) * rr * 0.5, f.y - 4 + Math.sin(an) * rr * 0.3, an + 1.2, rr * 0.6, 2.4, 2.2, 0.6), i % 2 ? '#e8f6f8' : '#b8dce4', a * 0.8, 1.4); }
  },
  fin_ghostShot(g, f, A, u, w, ground) {
    if (ground) return;
    this.finOnce(f, 'g', () => this.fx.push({ k: 'ghost', x: f.x, y: f.y, t: f.max, max: f.max, dir: f.dir, tint: 'brightness(1.5) sepia(0.6) hue-rotate(110deg) saturate(1.6)' }));
    if (f.burst && u > 0.7) this.finOnce(f, 'b', () => this.ffx.push({ k: 'gust', P: f.P, x: f.x, y: f.y, r: 18, t: 0.4, max: 0.4, age: 0, seed: f.seed, once: {} }));
  },
  // 쏟아지는 비 (화살 n 개 · 떨어지는 자리마다 그림자가 먼저)
  fin_volley(g, f, A, u, w, ground) {
    const L = f.heavy ? 15 : 10, fadeT = cl((f.max - A) / 0.4);
    const fromA = f.ang + Math.PI; // 쏜 쪽(내 쪽)에서 넘어와 꽂힌다
    for (let i = 0; i < f.n; i++) {
      const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(f.seed + i * 3 + 1)) * f.r * 0.9, X = f.x + Math.cos(an) * d, Y = f.y + Math.sin(an) * d * 0.62;
      const t0 = f.at + i * 0.011, k = (A - t0) / f.fall;
      if (k < 0) continue;
      if (k < 1) {
        if (ground) { g.fillStyle = hexA('#000000', 0.25 * k); g.fillRect(R(X) - 1, R(Y), 3, 1); continue; }
        const h = 70 * (1 - k), ox = Math.cos(fromA) * 24 * (1 - k), ang = Math.atan2(h > 1 ? 0.95 : 1, -Math.cos(fromA) * 0.35);
        arrowPx(g, X + ox, Y - h, ang + 0, L); continue;
      }
      if (k < 1.0 + 1 / (f.fall * 60)) this.finOnce(f, 'd' + i, () => { if (i % 3 === 0) this.parts.push({ x: X, y: Y, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.25, max: 0.25, color: '#b8a888', g: 200, size: 1 }); if (f.heavy && i % 2 === 0) this.finChips(X, Y, ['#2a2018', '#7a6a58', '#c8b8a0'], 3, 50, 30); });
      if (!ground) continue;
      const tilt = Math.atan2(1, -Math.cos(fromA) * 0.35 + (rnd(i * 7) - 0.5) * 0.4); // 꽂힌 화살: 뒤쪽 반만 (깃이 위)
      arrowPx(g, X, Y, tilt, f.heavy ? 12 : 8, fadeT, AW, 0, true);
      g.fillStyle = hexA('#2a1c10', 0.5 * fadeT); g.fillRect(R(X) - 1, R(Y) + 1, 3, 1);
    }
    if (!ground && f.heavy && A > f.at + f.fall) this.finOnce(f, 'hv', () => sfx('hitHeavy', { vol: 0.6, rate: 1.2 }));
  },
  // 하늘을 덮는 비: 넓은 그림자 → 비의 앞줄이 지나가며 쏟아진다 → 화살밭
  fin_arrowSky(g, f, A, u, w, ground) {
    const ux = Math.cos(f.ang), uy = Math.sin(f.ang), nx = -uy, ny = ux, Rr = f.r, fade = cl((f.max - A) / 0.6);
    const front = -Rr + 2 * Rr * cl((A - f.at) / f.sweep), dark = cl(A / f.at) * (1 - cl((A - f.at - f.sweep) / 0.5));
    const N = 56;
    if (ground) {
      if (dark > 0) ditherShape(g, FX.discShape(f.x, f.y, Rr * 1.05, Rr * 0.65, f.seed, 0.12), '#000000', 0.2 * dark, 1.35); // 하늘을 덮은 화살의 그림자
      for (let i = 0; i < N; i++) { // 꽂힌 화살 (앞줄이 지나간 곳)
        const s = (rnd(f.seed + i) * 2 - 1) * Rr, q = (rnd(f.seed + i * 5) * 2 - 1) * Math.sqrt(Math.max(0, Rr * Rr - s * s)), X = f.x + ux * s + nx * q, Y = f.y + (uy * s + ny * q) * 0.62;
        if (s > front - 8 || A < f.at) continue;
        const tilt = Math.atan2(1, ux * 0.45 + (rnd(i * 7) - 0.5) * 0.4); arrowPx(g, X, Y, tilt, 8, fade, AW, 0, true); g.fillStyle = hexA('#2a1c10', 0.5 * fade); g.fillRect(R(X) - 1, R(Y) + 1, 3, 1);
      }
      return;
    }
    if (A < f.at) { // 하늘로 쏘아 올린 화살 떼가 올라간다
      const k = A / f.at, p = w.player; for (let i = 0; i < 9; i++) { const X = p.x + (i - 4) * 3, Y = p.y - 8 - k * 120 - rnd(i) * 20; arrowPx(g, X, Y, -Math.PI / 2 + (i - 4) * 0.04, 10, 1 - k * 0.5); }
      return;
    }
    if (A > f.at + f.sweep + 0.1) return;
    this.finOnce(f, 's', () => { sfx('shoot', { vol: 0.7, rate: 0.6 }); });
    if (Math.random() < 0.5) sfx('hit', { vol: 0.2, rate: 1.5 + Math.random() });
    for (let j = 0; j < 26; j++) { // 앞줄에 쏟아지는 화살
      const q = (rnd(f.seed * 2 + j + ((A * 30) | 0) * 0.37) * 2 - 1) * Rr, s = front + (rnd(j * 3 + ((A * 30) | 0)) - 0.2) * 14; if (s * s + q * q > Rr * Rr) continue;
      const X = f.x + ux * s + nx * q, Y = f.y + (uy * s + ny * q) * 0.62, h = rnd(j + A * 50) * 60;
      arrowPx(g, X - ux * h * 0.4, Y - h, Math.atan2(1, ux * 0.45), 10, 0.9);
    }
  },
  // 별빛 흉터: 한 발이 지나간 땅이 빛으로 탄다
  fin_lightScar(g, f, A, u, w, ground) {
    const dx = f.x2 - f.x, dy = f.y2 - f.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, a = cl((f.max - A) / 1.2) * cl(A / 0.15), P = f.P;
    if (ground) {
      const band = (w0) => (sc) => { const o = []; for (let i = 0; i <= 30; i++) { const k = i / 30, ww = w0 * sc * (0.6 + rnd(f.seed + i) * 0.8) * (k < 0.05 ? k / 0.05 : 1); o.push([f.x + dx * k + nx * ww, f.y + dy * k + ny * ww * 0.6]); } for (let i = 30; i >= 0; i--) { const k = i / 30, ww = w0 * sc * (0.6 + rnd(f.seed + i + 50) * 0.8) * (k < 0.05 ? k / 0.05 : 1); o.push([f.x + dx * k - nx * ww, f.y + dy * k - ny * ww * 0.6]); } return o; };
      ditherShape(g, band(5), '#3a2a10', 0.6 * a, 1.2); ditherShape(g, band(2.5), P[1], 0.9 * a, 1.3); FX.poly(g, band(0.8)(1), hexA('#ffffff', a));
      return;
    }
    if (Math.random() < 0.6 * a) { const k = Math.random(); this.parts.push({ x: f.x + dx * k, y: f.y + dy * k - 1, vx: 0, vy: -18 - Math.random() * 20, t: 0.6, max: 0.6, color: Math.random() < 0.5 ? P[2] : '#ffffff', g: 0, glow: true, size: 1 }); }
  },
  // 하늘에서 내리꽂는 빛 화살 (줄 위)
  fin_skyArrow(g, f, A, u, w, ground) {
    const k = (A - f.at) / f.fall, P = f.P, fade = cl((f.max - A) / 0.5);
    if (k < 0) return;
    if (ground) { if (k < 1) { g.fillStyle = hexA(P[1], 0.3 * k); g.fillRect(R(f.x) - 2, R(f.y), 5, 1); } else { g.fillStyle = hexA(P[1], 0.5 * fade); g.fillRect(R(f.x) - 3, R(f.y), 7, 1); g.fillRect(R(f.x) - 1, R(f.y) - 1, 3, 3); } return; }
    if (k < 1) { const h = 140 * (1 - k * k); streak(g, f.x, f.y - h, Math.PI / 2, 26, P[2], 0.9); bigArrow(g, f.x, f.y - h, Math.PI / 2, 15, 0.9, P, 1, { light: true }); return; }
    this.finOnce(f, 'h', () => { for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 50 + Math.random() * 60; this.parts.push({ x: f.x, y: f.y - 2, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0.4, max: 0.4, color: i % 2 ? P[2] : '#ffffff', g: 120, glow: true, size: 1 }); } this.addDecal?.('holy', f.x, f.y, 6, 2); sfx('hit', { vol: 0.4, rate: 1.6 }); });
    bigArrow(g, f.x, f.y + 4, Math.PI / 2, 15, 0.9, P, fade, { light: true, cut: 6 });
    if (k < 1.6) FX.glint(g, f.x, f.y - 1, 7 * (1.6 - k), '#ffffff', 1);
  },
  // 천공 낙하: 하늘로 쏜 한 발 → 그 자리 하늘이 빛나고 → 거대한 빛 화살이 내리꽂힌다 → 땅이 사방으로 갈라지고 빛 물결
  fin_heavenArrow(g, f, A, u, w, ground) {
    const P = f.P, fall = f.fall, hit = A - fall, fade = cl((f.max - A) / 0.7), L = 54, W = 4.6, TL = Math.PI / 2 - 0.38; // 비스듬히 꽂힌다
    if (ground) {
      if (hit < 0) { // 떨어질 자리에 빛 금이 그어진다 (점점 또렷하게)
        const k = cl(A / fall); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + f.seed, len = 10 + 26 * k * (0.7 + rnd(i) * 0.5); let X = f.x, Y = f.y; for (let d = 0; d < len; d++) { X += Math.cos(an + Math.sin(d * 0.5 + i) * 0.3); Y += Math.sin(an + Math.sin(d * 0.5 + i) * 0.3) * 0.6; if (d % 2) continue; g.fillStyle = hexA(d < 4 ? '#ffffff' : P[1], 0.7 * k * (1 - d / len)); g.fillRect(R(X), R(Y), 1, 1); } }
        return;
      }
      const k = ease(cl(hit / 0.5)); if (k < 1) { ditherShape(g, FX.annulus(f.x, f.y, 10 + 62 * k, 10 * (1 - k * 0.6), f.seed, 0.6), '#c8b48c', 0.75 * (1 - k), 1.6); ditherShape(g, FX.annulus(f.x, f.y, 6 + 44 * k, 5 * (1 - k * 0.5), f.seed + 3, 0.6), P[2], 0.8 * (1 - k), 1.4); } // 흙먼지 물결 · 빛 물결 (테가 녹는다)
      for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + f.seed + rnd(i) * 0.3, len = (30 + rnd(i + 4) * 30) * ease(cl(hit / 0.12)); let X = f.x, Y = f.y; for (let d = 0; d < len; d++) { X += Math.cos(an + Math.sin(d * 0.4 + i) * 0.35); Y += Math.sin(an + Math.sin(d * 0.4 + i) * 0.35) * 0.6; g.fillStyle = hexA('#140e06', 0.85 * fade); g.fillRect(R(X), R(Y), 2, 1); if (d < len * 0.6 && d % 2 === 0) { g.fillStyle = hexA(P[2], fade * (1 - d / len) * cl(1.5 - hit)); g.fillRect(R(X), R(Y) - 1, 1, 1); } } }
      return;
    }
    if (A < 0.18) { const k = A / 0.18; bigArrow(g, f.px, f.py - 10 - k * 140, -Math.PI / 2, 14, 0.8, P, 1, { light: true }); streak(g, f.px, f.py - 10 - k * 140, -Math.PI / 2, 30, P[2], 0.9); }
    if (hit < 0) {
      const k = cl(A / fall); FX.glint(g, f.x, f.y - 150, 3 + 9 * k, P[2], k); // 하늘의 빛
      for (let i = 0; i < 6; i++) { const yy = f.y - 150 + ((A * 160 + i * 30) % 150); FX.px(g, f.x + Math.sin(i * 2.1) * 10 * (1 - k), yy, hexA(i % 2 ? P[2] : '#ffffff', 0.8 * k), 1); }
      if (A > fall - 0.16) { const kk = (A - (fall - 0.16)) / 0.16, d = 210 * (1 - kk * kk), X = f.x - Math.cos(TL) * d, Y = f.y - Math.sin(TL) * d; streak(g, X - Math.cos(TL) * L, Y - Math.sin(TL) * L, TL, 80, P[2], 0.8, 2); this.drawLightArrow(g, X, Y, TL, L, W, P, 1, 0); }
      return;
    }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.55 }); sfx('crack', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y, ['#2a1c10', '#8a7050', '#d8c8a8'], 22, 150, 90); for (let i = 0; i < 24; i++) { const an = Math.random() * TAU, v = 80 + Math.random() * 120; this.parts.push({ x: f.x, y: f.y - 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 40, t: 0.6, max: 0.6, color: i % 3 ? P[2] : '#ffffff', g: 60, glow: true, size: 1 + (i % 4 === 0) }); } this.addDecal?.('holy', f.x, f.y, 26, 6); this.addDecal?.('crater', f.x, f.y, 14, 5); });
    const dis = cl((A - f.max + 1.0) / 1.0); // 마지막 1초: 빛 가루로 흩어진다
    this.drawLightArrow(g, f.x + Math.cos(TL) * 10, f.y + Math.sin(TL) * 10, TL, L, W, P, fade * (1 - dis * 0.6), 14 + Math.sin(Math.min(1, hit * 3) * 9) * 2 * (1 - Math.min(1, hit * 3)));
    if (dis > 0 && Math.random() < 0.8) this.parts.push({ x: f.x + (Math.random() - 0.5) * 8, y: f.y - Math.random() * 40, vx: 0, vy: -30, t: 0.7, max: 0.7, color: Math.random() < 0.5 ? P[2] : '#ffffff', g: 0, glow: true, size: 1 });
    if (hit < 0.3) { const k = hit / 0.3; FX.glint(g, f.x, f.y - 4, 26 * (1 - k), '#ffffff', 1 - k); ditherShape(g, FX.discShape(f.x, f.y - 6, 30 * ease(k), 18 * ease(k), f.seed, 0.3), P[2], 0.7 * (1 - k), 1.5); }
  },
  // 빛으로 빚은 큰 화살: 디더로 녹는 빛무리 + 외곽선 있는 몸 + 흰 심
  drawLightArrow(g, x, y, ang, L, W, P, a, cut) {
    const cs = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = cs, at = (i, o) => [x - cs * i + nx * o, y - sn * i + ny * o];
    ditherShape(g, (sc) => [at(cut, 0), at(L * 0.24, W * 2.2 * sc), at(L * 1.05, W * 1.6 * sc), at(L * 1.05, -W * 1.6 * sc), at(L * 0.24, -W * 2.2 * sc)], P[1], 0.5 * a, 1.5);
    bigArrow(g, x, y, ang, L, W, P, a, { light: true, cut });
    for (let i = Math.max(cut, L * 0.1); i < L * 0.85; i += 1) { const q = at(i, 0); g.fillStyle = hexA('#ffffff', a); g.fillRect(R(q[0]), R(q[1]), 1, 1); }
  },
  // 공성 화살이 처박힌다: 흙먼지 폭발 · 쐐기 바람 · 금 · 나무 조각
  fin_ramCrash(g, f, A, u, w, ground) {
    const k = ease(cl(A / 0.35)), a = 1 - u;
    if (ground) { for (let i = 0; i < 9; i++) { const an = f.ang + Math.PI + (i - 4) * 0.4, len = (14 + rnd(i) * 20) * ease(cl(A / 0.1)); FX.dLine(g, f.x, f.y, f.x + Math.cos(an) * len, f.y + Math.sin(an) * len * 0.6, '#140e08', 0.6, cl((f.max - A) / 0.5), null); } return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y, ['#2a1c10', '#8a6440', '#d8c8a8'], 20, 130, 80); this.addDecal?.('crater', f.x, f.y, 14, 5); });
    for (let i = 0; i < 7; i++) { const an = f.ang + Math.PI + (i - 3) * 0.5, d = 6 + 22 * k * (0.7 + rnd(i) * 0.5); ditherShape(g, FX.discShape(f.x + Math.cos(an) * d, f.y - 4 + Math.sin(an) * d * 0.6, 7 + 7 * k, 5 + 5 * k, f.seed + i, 0.5), i % 2 ? '#c8b8a0' : '#8a7a68', 0.75 * a, 1.5); }
    for (let i = 0; i < 3; i++) { const an = f.ang + (i - 1) * 0.8; ditherShape(g, FX.crescPts(f.x, f.y - 4, an + Math.PI, 14 + 18 * k, 3, 1.6, 0.7), '#e8f6f8', 0.7 * a, 1.4); }
  },

  // ── 엘프 · 정령사 ──
  drawSpiritArrowX(pr) {
    const g = this.g, ang = Math.atan2(pr.vy, pr.vx), cs = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = cs, t = this.world.t, col = pr.color || '#9ef0c0';
    if (Math.random() < 0.7) this.parts.push({ x: pr.x - cs * 10 + (Math.random() - 0.5) * 6, y: pr.y - sn * 10 + (Math.random() - 0.5) * 6, vx: -cs * 20, vy: -sn * 20 - 6, t: 0.4, max: 0.4, color: Math.random() < 0.4 ? '#ffffff' : col, g: 0, glow: true, size: 1 }); // 정령 꼬리
    if (pr.hst === 3 || pr.hst === 4) { const o = Math.sin(t * 16) * 9, wx = pr.x - cs * 6 + nx * o, wy = pr.y - sn * 6 + ny * o * 0.8; this.wispBody(g, wx, wy, col, 1, t * 20); } // 곁을 나는 정령
    if (pr.hst >= 5) { const fl = Math.sin(t * 22); for (const s of [1, -1]) { const bx = pr.x - cs * 8, by = pr.y - sn * 8; ditherShape(g, (sc) => [[bx, by], [bx - cs * 6 + nx * s * (12 + 5 * fl) * sc, by - sn * 6 + ny * s * (12 + 5 * fl) * sc], [bx - cs * 16 + nx * s * (9 + 4 * fl) * sc, by - sn * 16 + ny * s * (9 + 4 * fl) * sc], [bx - cs * 12, by - sn * 12]], col, 0.85, 1.4); FX.dLine(g, bx, by, bx - cs * 6 + nx * s * (11 + 5 * fl), by - sn * 6 + ny * s * (11 + 5 * fl), '#ffffff', 0.4, 0.9, '#ffffff'); } } // 날개
  },
  wispBody(g, x, y, col, a, ph) { // 작은 정령: 흔들리는 불꽃 머리 + 눈 두 점
    const P = [hexA('#10141a', a), hexA(col, a), hexA('#ffffff', a)];
    g.fillStyle = P[0]; g.fillRect(R(x) - 2, R(y) - 2, 5, 5); g.fillRect(R(x) - 1, R(y) - 4 + (Math.sin(ph) > 0 ? 0 : 1), 3, 2);
    g.fillStyle = P[1]; g.fillRect(R(x) - 1, R(y) - 1, 3, 3); g.fillRect(R(x), R(y) - 3 + (Math.sin(ph) > 0 ? 0 : 1), 1, 2);
    g.fillStyle = P[2]; g.fillRect(R(x) - 1, R(y) - 1, 1, 1); g.fillRect(R(x) + 1, R(y) - 1, 1, 1);
  },
  fin_wisp(g, f, A, u, w, ground) {
    if (ground) return;
    const e = enemyAt(w, f.id), tx = e ? e.x : f.x2, ty = e ? e.y - 6 : f.y2, k = cl(A / f.ft); if (k >= 1) return;
    const col = f.col || f.P[2], sx = f.x, sy = f.y, mx = (sx + tx) / 2 + (-(ty - sy)) * 0.35 * f.side, my = (sy + ty) / 2 + (tx - sx) * 0.35 * f.side - 20;
    const at = (q) => [lerp(lerp(sx, mx, q), lerp(mx, tx, q), q), lerp(lerp(sy, my, q), lerp(my, ty, q), q)];
    for (let i = 8; i > 0; i--) { const q = Math.max(0, k - i * 0.03), [X, Y] = at(q); g.fillStyle = hexA(i < 3 ? '#ffffff' : col, 0.8 * (1 - i / 9)); g.fillRect(R(X), R(Y), 1 + (i < 4), 1 + (i < 4)); }
    const [X, Y] = at(k), img = f.sid ? spiritSprite(f.sid, Math.floor(A * 14)) : f.col ? null : spiritSprite(['wind0', 'fire0', 'forest0', 'ice0'][(f.side > 0 ? 1 : 0) + ((f.seed * 3) | 0) % 2 * 2], Math.floor(A * 14));
    if (img) g.drawImage(img, R(X - img.width / 2), R(Y - img.height / 2)); else this.wispBody(g, X, Y, col, 1, A * 30);
  },
  fin_wispHit(g, f, A, u, w, ground) {
    if (ground) return;
    const col = f.col || f.P[2], a = 1 - u;
    this.finOnce(f, 'p', () => { for (let i = 0; i < (f.big ? 12 : 7); i++) { const an = Math.random() * TAU, v = 30 + Math.random() * 60; this.parts.push({ x: f.x, y: f.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 20, t: 0.45, max: 0.45, color: i % 3 ? col : '#ffffff', g: -20, glow: true, size: 1 }); } });
    FX.glint(g, f.x, f.y, (f.big ? 9 : 6) * a, col, a);
  },
  fin_spiritPull(g, f, A, u, w, ground) {
    if (ground) return;
    for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, r0 = f.r * (1 - ease(u)) + 8; FX.dLine(g, f.x + Math.cos(an) * (r0 + 14), f.y + Math.sin(an) * (r0 + 14) * 0.62, f.x + Math.cos(an) * r0, f.y + Math.sin(an) * r0 * 0.62, f.P[1], 0.7, 0.8 * (1 - u), f.P[2]); }
  },
  fin_wispWave(g, f, A, u, w, ground) { // 정령 물결: 네 색 초승달이 겹겹이 퍼진다
    if (ground || A < f.at) return;
    const k = ease(cl((A - f.at) / (f.max - f.at))), rr = lerp(f.r0, f.r1, k), a = 1 - cl((A - f.at - 0.3) / 0.35);
    const els = ['fire', 'ice', 'wind', 'forest'];
    this.finOnce(f, 's', () => sfx('cast', { vol: 0.5, rate: 1.4 }));
    for (let i = 0; i < 8; i++) { const an = f.seed + i * TAU / 8 + k * 0.5, pal = SPIRIT_ELEMS[els[i % 4]].pal; ditherShape(g, FX.crescPts(f.x, f.y - 4, an, rr, 5 * (1 - k * 0.5), 0.75, 0.62), pal[1], 0.85 * a, 1.4); FX.poly(g, FX.crescPts(f.x, f.y - 4, an, rr, 1.2, 0.55, 0.62)(1), hexA(pal[0], a)); }
  },

  // 네 정령 강림: 불 · 물 · 바람 · 숲 정령이 사방에서 달려와 한가운데서 부딪친다
  fin_fourSpirits(g, f, A, u, w, ground) {
    const ids = ['fire2', 'ice2', 'wind2', 'forest2'], els = ['fire', 'ice', 'wind', 'forest'], k = cl(A / f.run), hit = A - f.run;
    if (ground) { if (hit > 0) { const q = ease(cl(hit / 0.5)); for (let i = 0; i < 4; i++) { const pal = SPIRIT_ELEMS[els[i]].pal; ditherShape(g, (sc) => { const o = [], a0 = f.a0 + i * TAU / 4 - 0.8, a1 = a0 + 1.6; for (let j = 0; j <= 10; j++) { const an = lerp(a0, a1, j / 10); o.push([f.x + Math.cos(an) * (14 + 70 * q) * sc, f.y + Math.sin(an) * (14 + 70 * q) * 0.62 * sc]); } o.push([f.x, f.y]); return o; }, pal[1], 0.55 * (1 - q), 1.3); } } return; }
    if (hit < 0) {
      for (let i = 0; i < 4; i++) {
        const an = f.a0 + i * TAU / 4, d = f.d * (1 - k * k), X = f.x + Math.cos(an) * d, Y = f.y - 8 + Math.sin(an) * d * 0.7, pal = SPIRIT_ELEMS[els[i]].pal;
        for (let j = 1; j < 9; j++) { const dd = d + j * 5; g.fillStyle = hexA(j < 3 ? pal[0] : pal[1], 0.7 * (1 - j / 9)); g.fillRect(R(f.x + Math.cos(an) * dd + Math.sin(j * 2 + A * 30) * 2), R(f.y - 8 + Math.sin(an) * dd * 0.7), 2, 2); }
        const img = spiritSprite(ids[i], Math.floor(A * 12) + i);
        if (img) { g.save(); if (Math.cos(an) > 0) { g.translate(R(X), 0); g.scale(-1, 1); g.drawImage(img, -R(img.width / 2), R(Y - img.height / 2)); } else g.drawImage(img, R(X - img.width / 2), R(Y - img.height / 2)); g.restore(); }
      }
      if (k > 0.6) FX.glint(g, f.x, f.y - 8, 10 * (k - 0.6) / 0.4, '#ffffff', 1);
      return;
    }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); sfx('cast', { vol: 0.7, rate: 1.6 }); for (let i = 0; i < 32; i++) { const pal = SPIRIT_ELEMS[els[i % 4]].pal, an = f.a0 + (i % 4) * TAU / 4 + (Math.random() - 0.5) * 1.2, v = 80 + Math.random() * 120; this.parts.push({ x: f.x, y: f.y - 8, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, t: 0.6, max: 0.6, color: Math.random() < 0.3 ? '#ffffff' : pal[1], g: 40, glow: true, size: 1 + (i % 5 === 0) }); } });
    const q = cl(hit / 0.35); FX.glint(g, f.x, f.y - 8, 24 * (1 - q), '#ffffff', 1 - q);
    for (let i = 0; i < 4; i++) { const pal = SPIRIT_ELEMS[els[i]].pal, an = f.a0 + i * TAU / 4; ditherShape(g, FX.crescPts(f.x, f.y - 8, an, 12 + 46 * ease(q), 6, 1.4, 0.7), pal[1], 0.8 * (1 - q), 1.4); }
  },
  // 덩굴이 몸을 감는다 (가시) · crush 면 끝에 조여 터진다
  fin_thornCoil(g, f, A, u, w, ground) {
    const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; }
    const grow = ease(cl(A / 0.25)), end = f.max - A, sq = f.crush ? cl(1 - end / 0.35) : 0, a = f.crush ? 1 : cl(end / 0.3);
    if (f.crush && end < 0.12) { this.finOnce(f, 'b', () => { for (let i = 0; i < 12; i++) { const an = Math.random() * TAU, v = 40 + Math.random() * 70; this.parts.push({ x: f.x, y: f.y - 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 40, t: 0.5, max: 0.5, color: i % 3 ? VINE[1] : VINE[2], g: 260, size: 1 + (i % 4 === 0), chunk: true }); } sfx('crack', { vol: 0.5, rate: 1.4 }); }); return; }
    const rx = (e ? e.r : 8) + 2 - sq * 3, top = 13 * grow;
    for (let s2 = 0; s2 < 2; s2++) { // 덩굴 두 가닥이 몸을 비스듬히 감는다 (가는 줄 · 뒤로 도는 몫은 몸 뒤)
      let px0 = null;
      for (let i = 0; i <= 40; i++) { const k = i / 40, an = k * TAU * 1.15 + s2 * Math.PI + 0.4, back = Math.sin(an) < 0; if (back !== ground) { px0 = null; continue; }
        const X = R(f.x + Math.cos(an) * rx * (1 - k * 0.2)), Y = R(f.y + 2 - k * top + Math.sin(an) * 2.5);
        g.fillStyle = hexA(VINE[0], a); g.fillRect(X, Y, 2, 2); g.fillStyle = hexA(back ? VINE[1] : VINE[2], a); g.fillRect(X, Y, 1, 1); g.fillStyle = hexA(VINE[1], a); g.fillRect(X + 1, Y, 1, 1);
        if (!back && i % 7 === 3) { g.fillStyle = hexA(THORN, a); g.fillRect(X + (Math.cos(an) > 0 ? 2 : -1), Y - 1, 1, 1); } // 가시
        if (!back && i % 13 === 6) { g.fillStyle = hexA(VINE[2], a); g.fillRect(X - 1, Y - 2, 2, 1); g.fillStyle = hexA(VINE[0], a); g.fillRect(X - 1, Y - 1, 2, 1); } // 잎
      } }
  },
  // 뿌리가 땅을 기어 다른 적에게 닿는다
  fin_rootCrawl(g, f, A, u, w, ground) {
    if (!ground) return;
    const k = ease(cl(A / f.ft)), a = cl((f.max - A) / 0.5), dx = f.x2 - f.x, dy = f.y2 - f.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, n = Math.max(4, R(len / 3 * k));
    const pts = []; for (let i = 0; i <= n; i++) { const q = i / n * k, wv = Math.sin(q * 14 + f.seed) * 3; pts.push([f.x + dx * q + nx * wv, f.y + dy * q + ny * wv * 0.6]); }
    stampLine(g, pts, (q) => 2.6 - q * 1.2, BARK, a);
    for (let i = 3; i < pts.length; i += 5) { const [X, Y] = pts[i], sd = i % 2 ? 1 : -1; FX.dLine(g, X, Y, X + nx * sd * 5 + dx / len * 3, Y + ny * sd * 3, BARK[1], 0.4, a, null); }
  },
  // 세계수 뿌리: 거대한 뿌리가 땅을 뚫고 활처럼 솟았다가 내리꽂고 다시 가라앉는다
  fin_greatRoots(g, f, A, u, w, ground) {
    const n = 7, rise = ease(cl((A - 0.1) / 0.25)), slam = A > 1.8 && A < 2.1 ? Math.sin((A - 1.8) / 0.3 * Math.PI) : 0, sink = cl((A - f.max + 0.7) / 0.7);
    if (ground) {
      this.finOnce(f, 'd', () => { this.addDecal?.('crater', f.x, f.y, f.r * 0.6, 6); });
      for (let i = 0; i < n; i++) { const an = f.seed + i * TAU / n, d = f.r * (0.35 + 0.55 * rnd(i + f.seed)), bx = f.x + Math.cos(an) * d, by = f.y + Math.sin(an) * d * 0.62;
        for (const e2 of [-1, 1]) { const ex = bx + Math.cos(an + Math.PI / 2) * 14 * e2, ey = by + Math.sin(an + Math.PI / 2) * 9 * e2; ditherShape(g, FX.discShape(ex, ey + 1, 7, 4, f.seed + i * 3 + e2, 0.5), '#3a2a18', 0.8 * (1 - sink), 1.3); FX.px(g, ex - 2, ey - 1, hexA('#8a7050', 1 - sink), 2); } }
      return;
    }
    if (A < 0.12) return;
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.9, rate: 0.6 }); sfx('hitHeavy', { vol: 0.7, rate: 0.5 }); this.finChips(f.x, f.y, ['#2a1c10', '#6a5038', '#a88a60'], 24, 140, 90); });
    if (slam > 0.9) this.finOnce(f, 'sl', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.shake = Math.max(this.shake, 4); this.finChips(f.x, f.y, ['#2a1c10', '#6a5038', '#a88a60'], 16, 120, 60); });
    for (let i = 0; i < n; i++) {
      const an = f.seed + i * TAU / n, d = f.r * (0.35 + 0.55 * rnd(i + f.seed)), bx = f.x + Math.cos(an) * d, by = f.y + Math.sin(an) * d * 0.62, h = (15 + rnd(i * 5) * 10) * rise * (1 - sink) * (1 - slam * 0.8);
      const sp = 18 + rnd(i * 3) * 6, p1 = [bx + Math.cos(an + Math.PI / 2) * sp, by + Math.sin(an + Math.PI / 2) * sp * 0.62], p2 = [bx - Math.cos(an + Math.PI / 2) * sp, by - Math.sin(an + Math.PI / 2) * sp * 0.62];
      const pts = []; for (let j = 0; j <= 30; j++) { const q = j / 30, hump = Math.sin(q * Math.PI) ** 0.8; pts.push([lerp(p1[0], p2[0], q) + Math.cos(an) * hump * 5 + Math.sin(q * 11 + i) * 1.2, lerp(p1[1], p2[1], q) - hump * h + Math.cos(q * 9 + i) * 1]); }
      const th = (q) => lerp(7, 2.5, q) * (0.85 + 0.25 * Math.sin(q * 17 + i)); // 땅을 뚫고 나온 쪽이 굵고 들어가는 쪽이 가늘다 · 옹이
      stampLine(g, pts, th, BARK, 1);
      for (let j = 3; j < 28; j += 4) { const [X, Y] = pts[j], t2 = th(j / 30); g.fillStyle = BARK[0]; g.fillRect(R(X - t2 * 0.3), R(Y + t2 * 0.1), 1, R(Math.max(1, t2 * 0.4))); } // 껍질 결
      for (let j = 6; j < 26; j += 9) { const [X, Y] = pts[j]; FX.px(g, X - 1, Y - th(j / 30) / 2 - 1, hexA(VINE[1], 1), 2); FX.px(g, X, Y - th(j / 30) / 2 - 2, hexA(VINE[2], 1), 1); } // 이끼
    }
  },
  // 가시 덤불이 돋아 흔들린다 (밟으면 느려진다)
  fin_thornBush(g, f, A, u, w, ground) {
    if (!ground || A < f.at) return;
    const grow = ease(cl((A - f.at) / 0.3)), a = cl((f.max - A) / 0.6);
    for (let i = 0; i < 9; i++) { const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(f.seed + i * 3)) * f.r, bx = f.x + Math.cos(an) * d, by = f.y + Math.sin(an) * d * 0.62;
      for (let s = 0; s < 3; s++) { const pts = [], L = (8 + rnd(i * 7 + s) * 6) * grow, a2 = -Math.PI / 2 + (s - 1) * 0.9 + Math.sin(A * 3 + i) * 0.1; for (let j = 0; j <= 6; j++) { const q = j / 6; pts.push([bx + Math.cos(a2 + q * (s - 1) * 0.8) * L * q, by + Math.sin(a2 + q * (s - 1) * 0.8) * L * q * 0.8]); } stampLine(g, pts, (q) => 1.6 - q * 0.6, VINE, a); thorns(g, pts, 2, a); } }
  },
  // 바깥으로 번지는 가시 (안에서 밖으로 고리 모양으로 솟았다 들어간다)
  fin_thornRing(g, f, A, u, w, ground) {
    if (ground || A < f.at) return;
    const k = (A - f.at) / 0.35;
    for (let i = 0; i < 22; i++) { const an = f.seed + i * TAU / 22, rr = lerp(f.r0 * 0.8, f.r1, cl(k)) + rnd(i) * 8, life = cl(k * 1.4 - rnd(i * 3) * 0.3), up = life < 0.5 ? life * 2 : Math.max(0, 1 - (A - f.at - 0.4) / 0.6);
      if (up <= 0) continue; const X = f.x + Math.cos(an) * rr, Y = f.y + Math.sin(an) * rr * 0.62;
      FX.shard(g, X, Y + 2, -Math.PI / 2 + (rnd(i * 5) - 0.5) * 0.5, 14 * up, 2.4, VINE, 1); }
  },
  // 꽃이 머리 위에 피었다 터져 꽃가루 독 구름
  fin_pollenBloom(g, f, A, u, w, ground) {
    if (ground) return;
    const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; }
    const X = f.x, Y = f.y - 16;
    if (A < f.at) { const k = ease(A / f.at); FX.dLine(g, X, f.y - 8, X, Y + 2, VINE[1], 0.5, 1, null); for (let i = 0; i < 5; i++) { const an = i * TAU / 5 - Math.PI / 2, d = 1 + 3 * k; g.fillStyle = hexA(i % 2 ? '#f070a0' : '#ffa8c8', 1); g.fillRect(R(X + Math.cos(an) * d) - 1, R(Y + Math.sin(an) * d) - 1, 2, 2); } g.fillStyle = '#ffe060'; g.fillRect(R(X), R(Y), 1, 1); return; }
    this.finOnce(f, 'b', () => { sfx('cast', { vol: 0.4, rate: 1.8 }); for (let i = 0; i < 10; i++) { const an = Math.random() * TAU, v = 20 + Math.random() * 40; this.parts.push({ x: X, y: Y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, t: 0.7, max: 0.7, color: i % 2 ? '#e8f070' : '#b8e048', g: -10, glow: true, size: 1 }); } });
    const q = ease(cl((A - f.at) / (f.max - f.at))); ditherShape(g, FX.discShape(X, Y + 6, 8 + 18 * q, 6 + 12 * q, f.seed, 0.5), '#c8e050', 0.6 * (1 - q), 1.5);
  },
  // 가시나무: 한가운데서 굵은 가시나무가 솟고 가지가 땅을 따라 사방으로 꿰뚫는다
  fin_thornTree(g, f, A, u, w, ground) {
    const rise = ease(cl((A - 0.1) / 0.25)), br = ease(cl((A - 0.5) / 0.18)), fade = cl((f.max - A) / 0.7);
    if (ground) {
      if (br > 0) for (let i = 0; i < f.n; i++) { const an = f.a0 + i * TAU / f.n, L = f.len * br * (0.8 + rnd(i * 13) * 0.2), pts = []; for (let j = 0; j <= 24; j++) { const q = j / 24, wv = Math.sin(q * 7 + i * 1.7) * 4 * q; pts.push([f.x + Math.cos(an) * L * q - Math.sin(an) * wv, f.y + (Math.sin(an) * L * q + Math.cos(an) * wv) * 0.7]); }
        stampLine(g, pts, (q) => 4 - q * 3, VINE, fade); thorns(g, pts, 2, fade);
        for (let j = 6; j < 24; j += 6) { const [X, Y] = pts[j]; FX.shard(g, X, Y, -Math.PI / 2 + (rnd(i * 9 + j) - 0.5) * 0.8, 9 * br * fade, 1.8, VINE, fade); } }
      this.finOnce(f, 'd', () => this.addDecal?.('crater', f.x, f.y, 18, 6));
      return;
    }
    if (A < 0.1) return;
    this.finOnce(f, 's', () => { sfx('crack', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, ['#2a1c10', '#6a5038', '#a88a60'], 20, 130, 90); });
    if (br > 0) this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.shake = Math.max(this.shake, 4); });
    const H = 44 * rise * (0.6 + 0.4 * fade), trunk = []; for (let j = 0; j <= 20; j++) { const q = j / 20; trunk.push([f.x + Math.sin(q * 4) * 3, f.y - H * q]); }
    stampLine(g, trunk, (q) => 9 - q * 5, BARK, fade);
    for (let j = 2; j < 20; j += 3) { const [X, Y] = trunk[j], t2 = 9 - (j / 20) * 5; g.fillStyle = hexA(BARK[0], fade); g.fillRect(R(X - t2 * 0.25), R(Y - 1), 1, 3); } // 껍질 결
    const vine = []; for (let j = 0; j <= 30; j++) { const q = j / 30, an = q * TAU * 2.2; if (Math.sin(an) < 0) { vine.push(null); continue; } vine.push([f.x + Math.sin(q * 4) * 3 + Math.cos(an) * (5 - q * 2), f.y - H * q * 0.95]); } // 줄기를 감은 가시덩굴 (앞쪽만)
    { let run = []; for (const q of vine) { if (q) run.push(q); else { if (run.length > 1) { stampLine(g, run, () => 1.4, VINE, fade); thorns(g, run, 2, fade); } run = []; } } if (run.length > 1) { stampLine(g, run, () => 1.4, VINE, fade); thorns(g, run, 2, fade); } }
    for (let b = 0; b < 4; b++) { const bq = 0.5 + b * 0.12, [bx, by] = trunk[R(bq * 20)], sd = b % 2 ? 1 : -1, pts = []; for (let j = 0; j <= 10; j++) { const q = j / 10; pts.push([bx + sd * 15 * q * rise, by - 4 * q - 9 * q * q * rise]); } stampLine(g, pts, (q) => 3.5 - q * 2.5, BARK, fade); thorns(g, pts, 2, fade); }
  },
  // 생기: 적에게서 실이 이어지고 초록 빛이 내게로 흘러온다
  fin_lifeMote(g, f, A, u, w, ground) {
    if (ground) return;
    const e = enemyAt(w, f.id), p = w.player, sx = e ? e.x : f.x, sy = e ? e.y - 6 : f.y, tx = p.x, ty = p.y - 8, a = Math.sin(u * Math.PI);
    for (let i = 0; i <= 20; i++) { const q = i / 20; if ((i + R(A * 40)) % 3) continue; g.fillStyle = hexA('#9be15d', 0.5 * a); g.fillRect(R(lerp(sx, tx, q)), R(lerp(sy, ty, q) - Math.sin(q * Math.PI) * 10), 1, 1); }
    const q = ease(u), X = lerp(sx, tx, q), Y = lerp(sy, ty, q) - Math.sin(q * Math.PI) * 10;
    g.fillStyle = hexA('#1a3a10', 1); g.fillRect(R(X) - 2, R(Y) - 2, 4, 4); g.fillStyle = '#9be15d'; g.fillRect(R(X) - 1, R(Y) - 1, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(R(X) - 1, R(Y) - 1, 1, 1);
  },
  fin_lifeBurst(g, f, A, u, w, ground) {
    if (ground) return;
    const k = ease(u), a = 1 - u;
    for (let i = 0; i < 8; i++) { const an = f.seed + i * TAU / 8; ditherShape(g, FX.crescPts(f.x + Math.cos(an) * f.r * k * 0.5, f.y - 6 + Math.sin(an) * f.r * k * 0.3, an, 8 + f.r * 0.4 * k, 3, 1.6, 0.7), i % 2 ? '#9be15d' : '#d8ffb0', 0.8 * a, 1.4); }
    FX.glint(g, f.x, f.y - 8, 10 * a, '#d8ffb0', a);
  },
  // 세계수의 숨: 내 발밑에서 뿌리가 사방으로 번져 적을 묶고 생기를 끌어온다
  fin_lifeRoots(g, f, A, u, w, ground) {
    // 땅을 뚫고 나간 뿌리가 둘레의 적마다 박혀 생기를 빨아 온다 · 초록 빛이 뿌리를 타고 나에게 흐른다
    const a = cl((f.max - A) / 0.5), ts = (f.ts && f.ts.length) ? f.ts : [0, 1, 2].map((i) => [f.x + Math.cos(f.seed + i * 2.1) * 40, f.y + Math.sin(f.seed + i * 2.1) * 25]);
    const paths = ts.map(([tx0, ty0, id], i) => { const e = id != null && enemyAt(w, id); if (e) { f.ts[i][0] = e.x; f.ts[i][1] = e.y; } const tx = e ? e.x : tx0, ty = e ? e.y + 2 : ty0; const dx = tx - f.x, dy = ty - f.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bend = (rnd(i * 7) - 0.5) * L * 0.35, pts = [], N = Math.max(10, R(L / 1.2)); for (let j = 0; j <= N; j++) { const q = j / N, s = Math.sin(q * Math.PI) * bend + Math.sin(q * 13 + i) * 1.5; pts.push([f.x + dx * q + nx * s, f.y + 3 + dy * q + ny * s]); } return pts; });
    if (!ground) {
      for (let i = 0; i < paths.length; i++) { const pts = paths[i]; for (let m = 0; m < 3; m++) { const q = 1 - ((A * 0.9 + m / 3 + rnd(i) ) % 1); if (A < 0.35) continue; const [X, Y] = pts[Math.min(pts.length - 1, R(q * (pts.length - 1)))]; g.fillStyle = hexA('#7ed84a', a * 0.5); g.fillRect(R(X) - 2, R(Y) - 3, 4, 4); g.fillStyle = hexA('#e8ffc8', a); g.fillRect(R(X) - 1, R(Y) - 2, 2, 2); g.fillStyle = hexA('#7ed84a', a * 0.7); g.fillRect(R(X), R(Y) - 3, 1, 1); } }
      return;
    }
    const grow = ease(cl(A / 0.25));
    for (let i = 0; i < paths.length; i++) { const all = paths[i], pts = all.slice(0, Math.max(2, R(all.length * grow)));
      stampLine(g, pts, (q) => lerp(3, 1.2, q * grow), BARK, a);
      const [ex, ey] = pts[pts.length - 1];
      if (grow >= 1) { for (let k = 0; k < 4; k++) { const an = rnd(i * 5 + k) * TAU; FX.dLine(g, ex, ey, ex + Math.cos(an) * 6, ey + Math.sin(an) * 3.5, BARK[1], 0.4, a, null); } }
      g.fillStyle = hexA('#3a5a1c', a * 0.8); for (let j = 8; j < pts.length - 4; j += 11) g.fillRect(R(pts[j][0]), R(pts[j][1]) - 1, 1, 1); }
    // 내 발밑: 뿌리가 솟아난 흙
    ditherShape(g, (sc) => { const o = []; for (let j = 0; j < 14; j++) { const an = j / 14 * TAU, rr = (9 + rnd(j) * 4) * sc; o.push([f.x + Math.cos(an) * rr, f.y + 3 + Math.sin(an) * rr * 0.55]); } return o; }, BARK[0], 0.5 * a, 1.2);
  },
  // ── 정령 부르기 · 강화 · 품 · 조준 ──
  fin_spiritDescend(g, f, A, u, w, ground) {
    const C = f.cols, fall = f.fall, k = cl(A / fall), land = A - fall;
    if (ground) {
      if (land < 0) { const a = 0.15 + 0.35 * k; ditherShape(g, (sc) => { const o = []; for (let j = 0; j < 16; j++) { const an = j / 16 * TAU, rr = (8 + 16 * k + rnd(j) * 3) * sc; o.push([f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.5]); } return o; }, '#000000', a, 1.2); return; }
      const q = ease(cl(land / 0.45)), a = 1 - cl((land - 0.2) / 0.6);
      for (let i = 0; i < 9; i++) { const an = f.seed + i * TAU / 9, d = 10 + 62 * q; ditherShape(g, FX.crescPts(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55, an, 9 + 6 * q, 3, 2.2), i % 2 ? '#c8b48c' : C[1], a * 0.75, 1.3); } // 사방으로 튀는 흙먼지 · 원소 빛
      return;
    }
    const img = spiritSprite(f.sid, Math.floor(A * 10));
    if (land < 0) { // 하늘에서 비스듬히 내리꽂힌다 · 뒤로 원소 빛 꼬리
      const y = f.y - 120 * (1 - k * k), x = f.x - 40 * (1 - k * k);
      for (let i = 1; i < 10; i++) { const q = Math.max(0, k - i * 0.04), Y = f.y - 120 * (1 - q * q), X = f.x - 40 * (1 - q * q); g.fillStyle = hexA(C[i % 3], 0.7 * (1 - i / 10)); g.fillRect(R(X) - 2, R(Y) - 6, 4, 4); }
      if (img) { g.save(); g.translate(R(x), R(y)); g.scale(1.6, 1.6); g.drawImage(img, -img.width / 2, -img.height); g.restore(); }
      return;
    }
    this.finOnce(f, 'L', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.1 }); for (let i = 0; i < 26; i++) { const an = Math.random() * TAU, v = 50 + Math.random() * 110; this.parts.push({ x: f.x, y: f.y - 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 60, t: 0.7, max: 0.7, color: C[i % 3], g: 140, glow: i % 2 === 0, size: 1 + (i % 5 === 0) }); } });
    const a = 1 - cl((land - 0.6) / 0.4), bob = Math.sin(land * 9) * 1.5 * (1 - cl(land / 0.4));
    if (img) { g.globalAlpha = a; g.save(); g.translate(R(f.x), R(f.y + bob)); g.scale(1.6, 1.6); g.drawImage(img, -img.width / 2, -img.height); g.restore(); g.globalAlpha = 1; }
    if (land < 0.2) FX.glint(g, f.x, f.y - 14, 16 * (1 - land / 0.2), '#ffffff', 1);
  },
  fin_pactSigil(g, f, A, u, w, ground) {
    // 발밑에 그려지는 계약 문양: 세 겹 무늬가 돌며 차오르다가 확 터진다
    const C = f.cols, p = w.player; f.x = p.x; f.y = p.y;
    if (ground) {
      const draw = cl(A / f.at), boom = A - f.at, a = boom < 0 ? 0.35 + 0.4 * draw : 1 - cl(boom / 0.4);
      const rr = f.r * (boom < 0 ? 0.55 + 0.1 * draw : 0.65 + 0.35 * ease(cl(boom / 0.3)));
      for (let i = 0; i < 6; i++) { const a0 = A * 0.8 + i * TAU / 6 + 0.18, pts = []; for (let j = 0; j <= 10; j++) { const an = a0 + j / 10 * (TAU / 6 - 0.36); pts.push([f.x + Math.cos(an) * rr, f.y + 2 + Math.sin(an) * rr * 0.55]); } stampLine(g, pts, () => 1.4, [C[2], C[1], '#ffffff'], a * 0.85); } // 끊긴 호 여섯 (문양 테)
      for (let i = 0; i < 6; i++) { if (i / 6 > draw) break; const an = A * 1.5 + i * TAU / 6, X = f.x + Math.cos(an) * rr * 0.72, Y = f.y + 2 + Math.sin(an) * rr * 0.72 * 0.55; // 문양 글자
        g.fillStyle = hexA(C[2], a); g.fillRect(R(X) - 1, R(Y) - 2, 1, 4); g.fillRect(R(X) - 2, R(Y) - 1, 3, 1); g.fillStyle = hexA(C[0], a); g.fillRect(R(X) + 1, R(Y), 1, 2); }
      const inner = rr * 0.42; for (let i = 0; i < 3; i++) { const a0 = -A * 2 + i * TAU / 3; FX.dLine(g, f.x + Math.cos(a0) * inner, f.y + 2 + Math.sin(a0) * inner * 0.55, f.x + Math.cos(a0 + TAU / 3) * inner, f.y + 2 + Math.sin(a0 + TAU / 3) * inner * 0.55, C[2], 0.6, a * 0.8, null); }
      return;
    }
    if (A > f.at) this.finOnce(f, 'b', () => { for (let i = 0; i < 18; i++) { const an = i / 18 * TAU, v = 90 + Math.random() * 40; this.parts.push({ x: f.x + Math.cos(an) * 10, y: f.y + Math.sin(an) * 5, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.55 - 30, t: 0.5, max: 0.5, color: C[i % 3], g: 40, glow: true, size: 1 }); } sfx('cast', { vol: 0.5 }); });
  },
  fin_waterVeil(g, f, A, u, w, ground) {
    // 물 막: 몸을 감싼 물결이 위로 흐르고 반짝인다 (뒤 반은 몸 뒤)
    const p = w.player; f.x = p.x; f.y = p.y;
    const a = cl(A / 0.15) * cl((f.max - A) / 0.4), rx = 11, top = 22;
    for (let i = 0; i < 70; i++) { const an = i / 70 * TAU, back = Math.sin(an) < 0; if (back !== ground) continue;
      for (let r = 0; r < 4; r++) { const h = ((i * 0.37 + r * 0.25 + A * 0.8) % 1), X = R(f.x + Math.cos(an) * rx * (1 - h * 0.25)), Y = R(f.y + 2 - h * top + Math.sin(an) * 3);
        if ((i + r * 3) % 4) continue; g.fillStyle = hexA(h > 0.8 ? '#ffffff' : (r % 2 ? '#8ad8ff' : '#3a8ae0'), a * (back ? 0.35 : 0.7) * (1 - h * 0.6)); g.fillRect(X, Y, 1, 2); } }
    if (!ground && Math.random() < 0.3 * a) this.parts.push({ x: f.x + (Math.random() - 0.5) * 18, y: f.y - Math.random() * 20, vx: 0, vy: 30, t: 0.4, max: 0.4, color: '#c8f0ff', g: 80, size: 1 });
  },
  fin_waterJet(g, f, A, u, w, ground) {
    if (ground) return;
    const e = enemyAt(w, f.id), tx = e ? e.x : f.x2, ty = e ? e.y - 5 : f.y2, t = A - f.at; if (t < 0) return;
    const k = cl(t / f.ft), end = 1 - cl((t - f.ft) / 0.3), N = 26;
    const pts = []; for (let j = 0; j <= N * 3; j++) { const q = j / (N * 3); if (q > k) break; if (q < k - 0.4 && k < 1) continue; if (k >= 1 && q < 0.6 + 0.4 * cl((t - f.ft) / 0.25)) continue; pts.push([lerp(f.x, tx, q), lerp(f.y, ty, q) + Math.sin(q * 9 - t * 30) * 1.5 * (1 - q * 0.3) - Math.sin(q * Math.PI) * 10]); }
    if (pts.length > 1) { stampLine(g, pts, (q) => lerp(0.8, 3.4, q * q), ['#0c2552', '#3a8ae0', '#c8f0ff'], end); if (k < 1 && Math.random() < 0.6) { const [X, Y] = pts[pts.length - 1]; this.parts.push({ x: X, y: Y, vx: (Math.random() - 0.5) * 40, vy: 10, t: 0.35, max: 0.35, color: '#8ad8ff', g: 220, size: 1 }); } for (let j = 4; j < pts.length; j += 9) { g.fillStyle = hexA('#ffffff', end); g.fillRect(R(pts[j][0]), R(pts[j][1]) - 1, 1, 1); } }
    if (k >= 1) this.finOnce(f, 's', () => { for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 40 + Math.random() * 70; this.parts.push({ x: tx, y: ty, vx: Math.cos(an) * v, vy: Math.sin(an) * v, t: 0.5, max: 0.5, color: i % 3 ? '#8ad8ff' : '#ffffff', g: 260, size: 1 + (i % 4 === 0) }); } sfx('dash', { vol: 0.4 }); });
  },
  fin_waterGeyser(g, f, A, u, w, ground) {
    // 땅이 부풀어 젖었다가 물기둥이 뿜어 오른다 · 꼭대기는 흰 거품 · 떨어지는 물방울
    const t = A - f.at;
    if (ground) {
      if (t < -0.25) return;
      const a = t < 0 ? (t + 0.25) / 0.25 : 1 - cl((t - 0.5) / 0.4);
      ditherShape(g, (sc) => { const o = []; for (let j = 0; j < 14; j++) { const an = j / 14 * TAU, rr = (10 + rnd(j + f.seed * 9) * 4 + (t > 0 ? 6 : 0)) * sc; o.push([f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.5]); } return o; }, '#0c2552', 0.55 * a, 1.2);
      if (t < 0) { for (let i = 0; i < 5; i++) { const an = rnd(i + f.seed) * TAU, X = f.x + Math.cos(an) * 6, Y = f.y + Math.sin(an) * 3 - (t * 40 % 2); g.fillStyle = hexA('#c8f0ff', a); g.fillRect(R(X), R(Y), 1, 1); } }
      return;
    }
    if (t < 0) return;
    const rise = ease(cl(t / 0.14)), fallk = cl((t - 0.35) / 0.4), H = f.h * rise * (1 - fallk * 0.85), a = 1 - cl((t - 0.6) / 0.25);
    if (H < 2) return;
    for (let y = 0; y < H; y++) { const q = y / H, wd = R(5 + 3 * Math.sin(q * 5 + t * 20) * 0.4 + q * 2), Y = R(f.y - y); // 물기둥 (가장자리는 출렁인다)
      const jx = R(Math.sin(y * 0.5 + t * 25) * 1.2);
      g.fillStyle = hexA('#0c2552', a * 0.8); g.fillRect(R(f.x) - wd + jx - 1, Y, wd * 2 + 2, 1);
      g.fillStyle = hexA('#3a8ae0', a); g.fillRect(R(f.x) - wd + jx, Y, wd * 2, 1);
      g.fillStyle = hexA('#8ad8ff', a); g.fillRect(R(f.x) - wd + jx + 1, Y, 2, 1);
      if ((y + R(t * 60)) % 5 === 0) { g.fillStyle = hexA('#ffffff', a); g.fillRect(R(f.x) + jx + (y % 3) - 1, Y, 1, 1); } }
    const ty = f.y - H; for (let i = 0; i < 10; i++) { const an = rnd(i * 3 + f.seed) * TAU, rr = 6 + rnd(i) * 4; g.fillStyle = hexA(i % 3 ? '#e8f8ff' : '#8ad8ff', a); g.fillRect(R(f.x + Math.cos(an) * rr), R(ty + Math.sin(an) * rr * 0.5), 2, 2); } // 거품 꼭대기
    if (t > 0.1) this.finOnce(f, 'd', () => { for (let i = 0; i < 10; i++) this.parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: ty, vx: (Math.random() - 0.5) * 70, vy: -40 - Math.random() * 50, t: 0.7, max: 0.7, color: i % 2 ? '#8ad8ff' : '#e8f8ff', g: 300, size: 1 }); });
  },
  fin_leafWrap(g, f, A, u, w, ground) {
    // 잎이 몸을 감고 돈다 (뒤 반은 몸 뒤) · 고치면 꽃잎이 겹겹이 닫힌다
    const p = w.player; f.x = p.x; f.y = p.y;
    const a = cl(A / 0.2) * cl((f.max - A) / 0.3), n = f.cocoon ? 22 : 12;
    for (let i = 0; i < n; i++) { const an = A * (f.cocoon ? 2.2 : 3.5) + i * TAU / n * 1.0 + (i % 2) * 0.3, back = Math.sin(an) < 0; if (back !== ground) continue;
      const h = f.cocoon ? (i / n) * 22 : 4 + (i % 4) * 4 + Math.sin(A * 3 + i) * 2, rx = (f.cocoon ? 12 - Math.abs(h - 11) * 0.35 : 13) , X = R(f.x + Math.cos(an) * rx), Y = R(f.y + 1 - h + Math.sin(an) * 3);
      const pink = f.cocoon && i % 3 === 0, C0 = pink ? '#4a1638' : '#2a4a14', C1 = pink ? '#f07ab8' : '#5aa83a', C2 = pink ? '#ffe0f0' : '#a8e070';
      const sx = Math.cos(an) > 0 ? 1 : -1; g.fillStyle = hexA(C0, a); g.fillRect(X - 1, Y, 4, 2); g.fillStyle = hexA(C1, a * (back ? 0.7 : 1)); g.fillRect(X, Y, 2, 1); g.fillStyle = hexA(C2, a * (back ? 0.5 : 1)); g.fillRect(X + (sx > 0 ? 1 : 0), Y, 1, 1); }
  },
  fin_leafBurst(g, f, A, u, w, ground) {
    if (ground) return;
    if (f.follow) { f.x = w.player.x; f.y = w.player.y; }
    this.finOnce(f, 'b', () => { sfx('whoosh', { vol: 0.5 }); for (let i = 0; i < 26; i++) { const an = i / 26 * TAU + Math.random() * 0.2, v = f.r * (2 + Math.random()); this.parts.push({ x: f.x + Math.cos(an) * 8, y: f.y - 8 + Math.sin(an) * 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6, t: 0.5, max: 0.5, color: i % 4 === 0 ? '#ffe0f0' : i % 2 ? '#5aa83a' : '#a8e070', g: 30, size: 2 }); } });
    const q = ease(cl(A / 0.35)), a = 1 - cl((A - 0.15) / 0.4);
    for (let i = 0; i < 18; i++) { const an = f.seed + i * TAU / 18 + q * 0.9, d = 8 + f.r * q * (0.7 + rnd(i) * 0.3), X = f.x + Math.cos(an) * d, Y = f.y - 6 + Math.sin(an) * d * 0.6; // 잎이 소용돌이치며 튀어 나간다
      for (let k = 1; k < 5; k++) { const d2 = d - k * 4, a2 = an - k * 0.05; g.fillStyle = hexA('#7be36a', a * (0.5 - k * 0.1)); g.fillRect(R(f.x + Math.cos(a2) * d2), R(f.y - 6 + Math.sin(a2) * d2 * 0.6), 1, 1); }
      g.fillStyle = hexA('#2a4a14', a); g.fillRect(R(X) - 2, R(Y) - 1, 4, 3); g.fillStyle = hexA(i % 4 === 0 ? '#ffe0f0' : '#5aa83a', a); g.fillRect(R(X) - 1, R(Y) - 1, 3, 2); g.fillStyle = hexA('#a8e070', a); g.fillRect(R(X), R(Y) - 1, 1, 1); }
  },
  fin_petalStorm(g, f, A, u, w, ground) {
    // 고치가 열리며 꽃잎 칼날이 나선으로 퍼진다 (네 물결)
    if (ground) return;
    this.finOnce(f, 'o', () => { sfx('cast', { vol: 0.6, rate: 0.8 }); });
    for (let i = 0; i < 24; i++) { const wave = i % 4, t = A - wave * 0.18; if (t < 0) continue; const q = cl(t / 0.55), an = f.a0 + i * TAU / 24 + q * 1.6, rr = 12 + f.r * ease(q), a = 1 - cl((t - 0.35) / 0.25); if (a <= 0) continue;
      const X = f.x + Math.cos(an) * rr, Y = f.y - 6 + Math.sin(an) * rr * 0.62, tang = an + Math.PI / 2;
      ditherShape(g, FX.crescPts(X, Y, tang, 11, 3.5, 2.4), '#4a1638', a * 0.8, 1.2); ditherShape(g, FX.crescPts(X, Y, tang, 10, 2.6, 2.4), i % 3 ? '#f07ab8' : '#ffe0f0', a, 1.2);
      for (let k = 1; k < 5; k++) { const an2 = an - k * 0.07, r2 = rr - k * 3; g.fillStyle = hexA('#f09ac0', a * (0.6 - k * 0.12)); g.fillRect(R(f.x + Math.cos(an2) * r2), R(f.y - 6 + Math.sin(an2) * r2 * 0.62), 1, 1); } }
    if (A < 0.25) FX.glint(g, f.x, f.y - 10, 14 * (1 - A / 0.25), '#ffe0f0', 1);
  },
  fin_pinned(g, f, A, u, w, ground) {
    // 굵은 화살이 몸에 꿰어 박혔다 · 맞는 순간 뒤로 터지는 먼지와 흔들리는 깃
    if (ground) return;
    const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; }
    const a = cl((f.max - A) / 0.35), wob = Math.sin(A * 45) * 0.15 * Math.max(0, 1 - A / 0.5);
    this.finOnce(f, 'h', () => { const cs = Math.cos(f.ang), sn = Math.sin(f.ang); for (let i = 0; i < 10; i++) { const an = f.ang + (Math.random() - 0.5) * 1.2, v = 60 + Math.random() * 80; this.parts.push({ x: f.x + cs * 4, y: f.y - 6 + sn * 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 20, t: 0.35, max: 0.35, color: i % 3 ? '#d8c8a8' : '#ffffff', g: 120, size: 1 }); } sfx('hitHeavy', { vol: 0.5, rate: 1.2 }); });
    bigArrow(g, f.x - Math.cos(f.ang) * 2, f.y - 6 - Math.sin(f.ang) * 2, f.ang + wob, 20, 1.6, f.P, a, { cut: 7 });
    if (A < 0.12) FX.glint(g, f.x, f.y - 6, 8 * (1 - A / 0.12), '#ffffff', 1);
  },
  fin_sightMark(g, f, A, u, w, ground) {
    // 조준 표식: 네 꺾쇠가 바깥에서 조여 들어와 잠기면 붉게 깜박
    if (ground) return;
    const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y - 6; }
    const t = A - f.at; if (t < 0) return;
    const k = ease(cl(t / (f.lock * 0.7))), locked = t > f.lock * 0.7, a = 1 - cl((A - f.max + 0.15) / 0.15);
    const d = lerp(f.big ? 22 : 16, f.big ? 9 : 7, k), L = f.big ? 5 : 4, col = locked ? (Math.floor(t * 16) % 2 ? '#ff4a3a' : '#ffffff') : '#ffe080';
    for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sy = i < 2 ? -1 : 1, X = R(f.x + sx * d), Y = R(f.y + sy * d * 0.8);
      g.fillStyle = hexA('#1a1008', a); g.fillRect(X - (sx > 0 ? L : 0) - 1, Y - 1, L + 2, 3); g.fillRect(X - 1, Y - (sy > 0 ? L : 0) - 1, 3, L + 2);
      g.fillStyle = hexA(col, a); g.fillRect(X - (sx > 0 ? L - 1 : 0), Y, L, 1); g.fillRect(X, Y - (sy > 0 ? L - 1 : 0), 1, L); }
    if (locked) { g.fillStyle = hexA(col, a); g.fillRect(R(f.x), R(f.y), 1, 1); }
  },

};

export { stampLine, streak, enemyAt, lerp, cl, ease, rnd, arrowPx, bigArrow };
Object.assign(HandFxMethods, WizardFxMethods, OrcFxMethods, KnightFxMethods, UndeadFxMethods, AssassinFxMethods); // 마법사 (render/hand/wizardfx.js)
Object.assign(HandFxMethods, DinoFxMethods); // 공룡 (render/hand/dinofx.js)
Object.assign(HandFxMethods, DragonFxMethods); // 용족 (render/hand/dragonfx.js)
Object.assign(HandFxMethods, WildFxMethods); // 거인 갈래 (render/hand/wildfx.js)
Object.assign(HandFxMethods, Common1FxMethods); // 누구나 쓰는 스킬 1~15 (render/hand/common1fx.js)
Object.assign(HandFxMethods, Common2FxMethods); // 누구나 쓰는 스킬 둘째 묶음 (render/hand/common2fx.js)
Object.assign(HandFxMethods, Common3FxMethods); // common.js 31~45 (render/hand/common3fx.js)
Object.assign(HandFxMethods, OAssassinFxMethods); // 암살자 독창 (render/hand/oassassinfx.js)
Object.assign(HandFxMethods, EngrFxMethods); // 각인 스킬 (render/hand/engrfx.js)
Object.assign(HandFxMethods, ODinoFxMethods); // 공룡 수인 독창 (render/hand/odinofx.js)
Object.assign(HandFxMethods, Common4FxMethods); // 누구나 쓰는 스킬 46~59 (render/hand/common4fx.js)
Object.assign(HandFxMethods, WizardFxMethods, OrcFxMethods, KnightFxMethods, UndeadFxMethods, AssassinFxMethods);
Object.assign(HandFxMethods, OElfFxMethods); // 엘프 독창 (render/hand/oelffx.js) // 마법사 (render/hand/wizardfx.js)
Object.assign(HandFxMethods, OKnightFxMethods); // 기사 갈래 독창 스킬 (render/hand/oknightfx.js)
Object.assign(HandFxMethods, OUndeadFxMethods); // 언데드 독창 스킬 (render/hand/oundeadfx.js)
Object.assign(HandFxMethods, OOrcFxMethods); // 오크 독창 (render/hand/oorcfx.js)
Object.assign(HandFxMethods, OWizardFxMethods); // 마법사 독창 스킬 (render/hand/owizardfx.js)
Object.assign(HandFxMethods, OWildFxMethods); // 야생 · 각인 독창 (render/hand/owildfx.js)
Object.assign(HandFxMethods, StageSeeFx); // 단계마다 눈에 띄는 한 가지 (render/stageseefx.js)

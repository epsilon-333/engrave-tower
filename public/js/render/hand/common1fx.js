// 누구나 쓰는 스킬 핵 단계 1 그림 (sim/hand/common1.js 의 사건 { t: 'fin', s: 'cA…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 쇠사슬 · 갈고리 · 닻 · 깃털 · 까마귀 · 도끼날 · 쇠줄 · 칼 · 쇳덩이 · 흙 · 금 · 화살 · 쇠뇌살 · 활 · 종 · 들소 (빛기둥 · 맨 고리 · 회오리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd, arrowPx, bigArrow } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const STEEL = ['#16161e', '#8a90a0', '#eef2ff'], IRON = ['#0e0e14', '#4a4c58', '#9aa0b0'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], DIRT = ['#140e08', '#3a2a1a', '#6a5038'];
const BLOOD = ['#2a0606', '#a01818', '#f06050'], GOLD = ['#3a2a08', '#d8a830', '#fff0b0'], BRONZE = ['#2a1806', '#a8702a', '#f0c070'], FEATH = ['#05040a', '#1e1a2a', '#5a4e78'];
const WOOD = ['#1e140a', '#6a4626', '#a07848'], SPIRIT = ['#2a0e06', '#b0582a', '#ffc890'], WIND = ['#40506a', '#a8c0e0', '#f4fbff'];
const SHADEF = 'brightness(0.22) sepia(1) hue-rotate(225deg) saturate(2.4)';
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };

// 쇠사슬 (고리가 번갈아 눕고 선다)
function chain(g, x1, y1, x2, y2, a, P = STEEL, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.floor(L / 3.5)), flat = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  for (let i = 0; i <= n; i++) { const q = i / n, x = R(lerp(x1, x2, q)), y = R(lerp(y1, y2, q) + Math.sin(Math.PI * q) * sag);
    if (i % 2) { g.fillStyle = hexA(P[0], a); if (flat) g.fillRect(x - 1, y - 1, 3, 1); else g.fillRect(x - 1, y - 1, 1, 3); g.fillStyle = hexA(P[2], a); g.fillRect(x, y, 1, 1); continue; }
    g.fillStyle = hexA(P[0], a); g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3);
    g.fillStyle = hexA(P[1], a); g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); }
}
// 땅의 금 (끝으로 갈수록 가늘게)
function crackPts(x, y, an, len, sd, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(sd * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, wd, a, glow) {
  if (pts.length < 2) return; const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), ww = Math.max(1, wd * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - ww / 2), R(y - ww / 2), R(ww), R(ww)); if (glow && ww > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 0x72 무기 그림을 돌려서 (ang 쪽으로 끝이 향한다)
function spr(g, name, x, y, ang, a = 1, sc = 1, tint = '') { const im = sprite(name, tint); if (!im) return; g.save(); g.globalAlpha = a; g.translate(R(x), R(y)); g.rotate(ang + Math.PI / 2); g.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); g.restore(); }
// 가시 쇳덩이 (몸 + 가시 여덟)
function ball(g, x, y, r, a, rot = 0) {
  for (let i = 0; i < 8; i++) { const an = rot + i * TAU / 8, c = Math.cos(an), s = Math.sin(an); FX.outl(g, [[x + c * r * 0.7 - s * 1.6, y + s * r * 0.7 + c * 1.6], [x + c * (r + 3.5), y + s * (r + 3.5)], [x + c * r * 0.7 + s * 1.6, y + s * r * 0.7 - c * 1.6]], STEEL, a, false); }
  FX.outl(g, blobPts(x, y, r, 4, 1, 1), IRON, a); g.fillStyle = hexA(STEEL[2], a); g.fillRect(R(x - r * 0.4), R(y - r * 0.45), 2, 1);
}
// 바위 조각
const rock = (g, x, y, s, sd, a, P = EARTH) => FX.outl(g, [[x - s, y], [x - s * 0.6, y - s * 0.9], [x + s * (0.2 + rnd(sd) * 0.3), y - s * 1.2], [x + s, y - s * 0.3], [x + s * 0.7, y + s * 0.3]], P, a);
// 깃털 하나 (깃대 + 깃가지)
function feather(g, x, y, ang, L, a) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  ditherShape(g, (k) => [[x, y], [x + c * L * 0.3 + nx * 2.6 * k, y + s * L * 0.3 + ny * 2.6 * k], [x + c * L, y + s * L], [x + c * L * 0.3 - nx * 2.2 * k, y + s * L * 0.3 - ny * 2.2 * k]], FEATH[1], a, 1.2);
  g.fillStyle = hexA(FEATH[0], a); for (let i = 0; i <= L; i++) g.fillRect(R(x + c * i), R(y + s * i), 1, 1);
  g.fillStyle = hexA(FEATH[2], a * 0.8); g.fillRect(R(x + c * L * 0.5 + nx), R(y + s * L * 0.5 + ny), 1, 1);
}
// 까마귀 (몸 · 머리 · 부리 · 날개가 오르내린다)
function crow(g, x, y, face, flap, a) {
  const up = Math.sin(flap) * 4;
  for (const s of [-1, 1]) FX.outl(g, [[x - 2, y], [x + face * 1 + s * 1, y - 2 - up * (s > 0 ? 1 : 0.6)], [x - face * 5 + s * 2, y - 3 - up], [x - face * 6, y + 1]], FEATH, a, false);
  FX.outl(g, [[x - face * 5, y + 1], [x - face * 2, y - 2], [x + face * 3, y - 2], [x + face * 4, y + 1], [x - face * 1, y + 2]], FEATH, a, false);
  g.fillStyle = hexA('#c8a040', a); g.fillRect(R(x + face * 5), R(y - 1), 1, 1); g.fillStyle = hexA('#ff5040', a); g.fillRect(R(x + face * 3), R(y - 2), 1, 1);
}
// 종 (청동 · 어깨 · 허리 · 입이 벌어진 치마)
function bell(g, x, y, h, a, tilt = 0, crackK = 0) {
  const w0 = h * 0.28, w1 = h * 0.62, t = tilt * h * 0.2, pts = [[x - w0 + t * 0.2, y - h], [x + w0 + t * 0.2, y - h], [x + w0 * 1.3, y - h * 0.55], [x + w1 * 0.92 + t, y - h * 0.12], [x + w1 + t, y], [x - w1 + t, y], [x - w1 * 0.92 + t, y - h * 0.12], [x - w0 * 1.3, y - h * 0.55]];
  FX.outl(g, pts, BRONZE, a);
  stampLine(g, [[x - w1 * 0.95 + t, y - h * 0.18], [x + w1 * 0.95 + t, y - h * 0.18]], () => 1, BRONZE, a);
  FX.outl(g, [[x - 2, y - h - 4], [x + 2, y - h - 4], [x + 2, y - h], [x - 2, y - h]], BRONZE, a, false);
  if (crackK > 0) crack(g, crackPts(x + t * 0.5, y - h * 0.9, Math.PI / 2 + 0.2, h * 0.9 * crackK, 3, 3), 1, 1.6, a, '#ffe0a0');
}
// 닻 (굵은 기둥 · 가로대 · 갈고리 팔 둘)
function anchor(g, x, y, s, a) {
  stampLine(g, [[x, y - 26 * s], [x, y]], () => 3 * s, IRON, a);
  stampLine(g, [[x - 9 * s, y - 20 * s], [x + 9 * s, y - 20 * s]], () => 2 * s, IRON, a);
  for (const d of [-1, 1]) { const p = []; for (let i = 0; i <= 8; i++) { const q = (i / 8) * Math.PI / 2; p.push([x + d * Math.sin(q) * 11 * s, y - (1 - Math.cos(q)) * 9 * s]); }
    stampLine(g, p, (q) => 2.6 * s * (1 - q * 0.5), IRON, a); const [ex, ey] = p[8]; FX.outl(g, [[ex - d * 1, ey + 2], [ex + d * 3 * s, ey - 4 * s], [ex - d * 2, ey - 2]], STEEL, a, false); }
  g.fillStyle = hexA(IRON[0], a); g.fillRect(R(x - 3 * s), R(y - 31 * s), R(6 * s), 2); g.fillRect(R(x - 3 * s), R(y - 31 * s), 2, R(5 * s)); g.fillRect(R(x + 1 * s), R(y - 31 * s), 2, R(5 * s));
}
// 칼자국 (휘어진 초승달 · 가운데 굵고 끝이 바늘처럼)
function cutLine(g, x1, y1, x2, y2, wd, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, wd * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -wd * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.85, 1.5);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, wd * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
// 칼날 호 (가운데 굵고 끝이 바늘 · 휘두른 자리) — 중심 (x, y) · 반지름 r · a0 ~ a1
function arcBlade(g, x, y, r, a0, a1, wd, P, a, sy = 0.7) {
  ditherShape(g, (s) => { const o = [], n = 18; for (let i = 0; i <= n; i++) { const t = i / n, an = lerp(a0, a1, t), ww = wd * s * Math.sin(Math.PI * t) ** 0.6; o.push([x + Math.cos(an) * (r + ww), y + Math.sin(an) * (r + ww) * sy]); } for (let i = n; i >= 0; i--) { const t = i / n, an = lerp(a0, a1, t); o.push([x + Math.cos(an) * (r - wd * 0.3 * s * Math.sin(Math.PI * t)), y + Math.sin(an) * (r - wd * 0.3 * s * Math.sin(Math.PI * t)) * sy]); } return o; }, P[1], a * 0.85, 1.5);
  g.fillStyle = hexA(P[2], a); const n = Math.ceil(Math.abs(a1 - a0) * r); for (let i = 2; i < n - 2; i++) { const an = lerp(a0, a1, i / n); g.fillRect(R(x + Math.cos(an) * r), R(y + Math.sin(an) * r * sy), 1, 1); }
}
const dust = (r, x, y, n, P = DIRT, up = 14) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 5, vx: (Math.random() - 0.5) * 34, vy: -up * (0.4 + Math.random()), t: 0.6, max: 0.6, color: P[1 + (i % 2)], g: -4, size: 1 }); };
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
// 들소의 혼 (붉은 흙빛 · 굵은 몸 · 뿔 · 다리가 번갈아)
function bison(g, x, y, face, ph, a) {
  const f = face, lg = Math.sin(ph) * 3;
  for (const [lx, s] of [[-8, 1], [-4, -1], [6, -1], [9, 1]]) stampLine(g, [[x + f * lx, y - 6], [x + f * (lx + s * lg * 0.6), y]], () => 1.6, SPIRIT, a);
  FX.outl(g, [[x - f * 12, y - 6], [x - f * 12, y - 13], [x - f * 4, y - 16], [x + f * 4, y - 19], [x + f * 9, y - 17], [x + f * 12, y - 11], [x + f * 13, y - 6], [x + f * 6, y - 5], [x - f * 6, y - 4]], SPIRIT, a);
  FX.outl(g, [[x + f * 10, y - 15], [x + f * 16, y - 12], [x + f * 16, y - 7], [x + f * 12, y - 6]], SPIRIT, a, false);
  stampLine(g, [[x + f * 12, y - 15], [x + f * 15, y - 19], [x + f * 18, y - 18]], (q) => 1.6 - q, ['#2a2018', '#e8dcc0', '#ffffff'], a);
  g.fillStyle = hexA('#ffe0a0', a); g.fillRect(R(x + f * 14), R(y - 12), 1, 1);
  ditherShape(g, (s) => blobPts(x - f * 16, y - 10, 5, 2, s, 0.7), SPIRIT[1], a * 0.35, 1.5);
}

export const Common1FxMethods = {
  // ── 쇠사슬 낚기 ──
  hp_cAHook(pr) { // 갈고리 작살: 내 손에서 사슬이 따라 나간다
    const g = this.g, p = this.world.player, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    chain(g, p.x, p.y - 8, pr.x - c * 6, pr.y - s * 6, 1, STEEL, 2);
    stampLine(g, [[pr.x - c * 8, pr.y - s * 8], [pr.x + c * 2, pr.y + s * 2]], () => 1.6, IRON, 1);
    for (const k of [1, -1]) FX.outl(g, [[pr.x + c * 4, pr.y + s * 4], [pr.x - c * 2 - s * k * 4, pr.y - s * 2 + c * k * 4], [pr.x - c * 1 - s * k * 1.4, pr.y - s * 1 + c * k * 1.4]], STEEL, 1, false);
  },
  fin_cAHookBite(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3), k = ease(cl(A / 0.12)), c = Math.cos(f.ang), s = Math.sin(f.ang);
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.45, rate: 1.4 }); this.finChips(f.x, f.y - 8, BLOOD, 6, 60, 30); });
    for (const k2 of [1, -1]) { const bx = f.x - c * 3, by = f.y - 8 - s * 3; FX.outl(g, [[bx, by], [bx + (c * 4 - s * k2 * 6) * k, by + (s * 4 + c * k2 * 6) * k], [bx + c * 2 - s * k2 * 2, by + s * 2 + c * k2 * 2]], STEEL, a, false); } },
  fin_cACoil(g, f, A, u, w, ground) { const e = follow(f, w); if (!e) return; const a = fade(A, f, 0.3), k = cl(A / 0.25); // 몸을 감는 사슬 (뒤쪽 반은 바닥 층 · 앞쪽 반은 공중 층 · 고리를 하나씩)
    for (let i = 0; i < 3; i++) { const y = f.y - 3 - i * 5, rr = 7 - i * 0.5, sgn = ground ? -1 : 1, n = R(14 * k);
      for (let j = 0; j <= n; j++) { const an = (j / 14) * Math.PI, x = f.x + Math.cos(an) * rr * sgn, yy = y + Math.sin(an) * 2.2 * sgn - i * 0.4 + (j / 14) * 1.5;
        g.fillStyle = hexA(STEEL[0], a * (ground ? 0.6 : 1)); g.fillRect(R(x), R(yy), 1, 1); if (j % 2 === 0) { g.fillStyle = hexA(ground ? STEEL[1] : STEEL[2], a); g.fillRect(R(x), R(yy) - 1, 1, 1); } } }
    if (!ground && A < 0.3) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.35, rate: 1.1 })); },
  fin_cALash(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.25), k = ease(cl(A / 0.2)); // 끌려온 길을 사슬이 휘며 휩쓴다
    const n = 14, pts = []; for (let i = 0; i <= n; i++) { const q = i / n; pts.push([lerp(f.x2, f.x, q * k), lerp(f.y2 - 8, f.y - 6, q * k) + Math.sin(q * Math.PI * 2 + A * 18) * 5 * (1 - q * 0.5)]); }
    for (let i = 0; i < n; i++) chain(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], a);
    if (k < 1 && Math.random() < 0.5) dust(this, pts[n][0], f.y, 1); },
  fin_cAAnchor(g, f, A, u, w, ground) { const at = f.at, k = cl(A / at), a = fade(A, f, 0.4), hit = A >= at;
    if (ground) { if (!hit) { const s = 0.5 + k * 0.5; ditherShape(g, (q) => blobPts(f.x, f.y + 2, 14 * s, 2, q, 0.45), '#000000', 0.35 * k, 1.4); return; }
      const kk = ease(cl((A - at) / 0.2)); for (let i = 0; i < 7; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 7 + 0.3, 34, f.seed + i), kk, 2.4, a); return; }
    if (!hit) { anchor(g, f.x, f.y - 150 * (1 - k * k), 0.8, 1); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y, EARTH, 18, 120, 50); dust(this, f.x, f.y, 14); });
    anchor(g, f.x, f.y + 4, 0.8, a); // 땅에 박혀 끝이 묻힌다
    const ck = cl((A - at) / 0.35), pa = 1 - cl((A - at - 0.6) / 0.3); // 닻에서 둘레 적에게 사슬
    for (const id of f.ids || []) { const e = enemyAt(w, id); if (!e) continue; const d = Math.hypot(e.x - f.x, e.y - f.y); if (d < 10) continue; chain(g, f.x, f.y - 10, lerp(f.x, e.x, ck), lerp(f.y - 10, e.y - 8, ck), pa * a, STEEL, 3); } },

  // ── 그림자 회피 ──
  fin_cAFeathers(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.4); // 검은 깃털이 터져 흩날리며 떨어진다
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.4, rate: 0.8 }));
    for (let i = 0; i < 14; i++) { const an = rnd(f.seed + i) * TAU, sp = 0.5 + rnd(f.seed * 2 + i) * 0.5, k = ease(cl(A / 0.35)), d = f.r * sp * k, fall = Math.max(0, A - 0.3) * 18;
      const x = f.x + Math.cos(an) * d + Math.sin(A * 5 + i) * 3, y = f.y - 10 + Math.sin(an) * d * 0.55 + fall; feather(g, x, y, an + Math.sin(A * 6 + i) * 0.8, 6, a); }
    if (A < 0.15) { const k = A / 0.15; for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3; cutLine(g, f.x, f.y - 8, f.x + Math.cos(an) * f.r * 0.7 * k, f.y - 8 + Math.sin(an) * f.r * 0.4 * k, 2, FEATH, 1 - k, 3); } } },
  fin_cAShade(g, f, A, u, w, ground) { const a = cl(A / 0.15) * fade(A, f, 0.3) * 0.85;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 9, 3, s, 0.4), FEATH[0], a * 0.6, 1.3); return; }
    const im = raceImg(w, 'idle', R(A * 6), SHADEF, f.face < 0); if (im) { g.save(); g.globalAlpha = a; g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + 2)); g.restore(); }
    if (Math.random() < 0.3) { const x = f.x + (Math.random() - 0.5) * 12, y = f.y - Math.random() * 18; feather(g, x, y, 1.2, 4, a * 0.7); this.parts.push({ x, y, vx: 0, vy: -10, t: 0.5, max: 0.5, color: FEATH[2], g: -4, size: 1 }); } },
  fin_cAFeatherFly(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.2), an = Math.atan2(f.y2 - f.y, f.x2 - f.x); // 깃털이 줄지어 나를 따라온다
    for (let i = 0; i < 10; i++) { const k = ease(cl((A - i * 0.02) / 0.3)), x = lerp(f.x, f.x2, k) + Math.sin(i * 2.3) * 6, y = lerp(f.y, f.y2, k) - 9 + Math.cos(i * 1.7) * 4; feather(g, x, y, an + Math.PI + Math.sin(A * 12 + i) * 0.3, 7, a); } },
  fin_cAShadeBurst(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 0.7 }); });
    const a = fade(A, f, 0.4); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.2, d = 4 + ease(cl(A / 0.4)) * 22; feather(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.6, an, 6, a); } },
  fin_cACrow(g, f, A, u, w, ground) { const e = follow(f, w); if (e) { f.x2 = e.x; f.y2 = e.y; } const k = cl(A / f.ft);
    if (ground) return; const a = fade(A, f, 0.3), x = lerp(f.x, f.x2, k) + Math.sin(Math.PI * k) * 26 * f.side, y = lerp(f.y, f.y2 - 10, k) - Math.sin(Math.PI * k) * 16, face = f.x2 >= f.x ? 1 : -1;
    if (k < 1) crow(g, x, y, face, A * 26, a); else { this.finOnce(f, 'h', () => { sfx('hit', { vol: 0.3, rate: 1.6 }); this.finChips(f.x2, f.y2 - 8, BLOOD, 3, 40, 20); });
      const kk = cl((A - f.ft) / 0.4); crow(g, f.x2 - face * kk * 10, f.y2 - 14 - kk * 26, -face, A * 30, a * (1 - kk)); feather(g, f.x2, f.y2 - 8 + kk * 8, 2, 5, 1 - kk); } },

  // ── 돌아오는 쌍날 ──
  fin_cASaw(g, f, A, u, w, ground) { const o = w.hobj?.[f.oid]; if (!o) return; const a = fade(A, f, 0.15); // 쌍날 톱: 두 도끼날이 맞물려 돈다
    if (ground) { ditherShape(g, (s) => blobPts(o.x, o.y + 10, 12, 2, s, 0.35), '#000000', 0.3 * a, 1.3); return; }
    const rot = A * 30; for (let i = 0; i < 2; i++) spr(g, 'weapon_throwing_axe', o.x + Math.cos(rot + i * Math.PI) * 5, o.y + Math.sin(rot + i * Math.PI) * 5, rot + i * Math.PI, a, 1.4);
    for (let i = 0; i < 3; i++) { const an = rot - i * 0.5; arcBlade(g, o.x, o.y, 15, an - 0.9, an, 1.4, STEEL, a * (0.6 - i * 0.18), 1); }
    if (Math.random() < 0.5) this.parts.push({ x: o.x + (Math.random() - 0.5) * 20, y: o.y + 6, vx: (Math.random() - 0.5) * 80, vy: -40, t: 0.3, max: 0.3, color: '#ffe0a0', g: 200, size: 1 }); },
  fin_cASawSpark(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.25, rate: 1.8 }); this.finChips(f.x, f.y - 8, BLOOD, 2, 60, 20); }); },
  fin_cAXNotch(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3), k = ease(cl(A / 0.12)); // 갈 때와 올 때의 X 자국
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.4, rate: 1.4 }); this.finChips(f.x, f.y - 8, BLOOD, 5, 70, 30); });
    for (const s of [1, -1]) cutLine(g, f.x - 9, f.y - 8 - s * 7, lerp(f.x - 9, f.x + 9, k), lerp(f.y - 8 - s * 7, f.y - 8 + s * 7, k), 2.4, BLOOD, a, 2); },
  fin_cAWire(g, f, A, u, w, ground) { const o = w.hobj?.[f.oid]; if (!o || ground) return; // 두 날 사이 쇠줄 (팽팽하게 떨린다)
    const n = Math.ceil(Math.hypot(o.x2 - o.x1, o.y2 - o.y1)); for (let i = 0; i <= n; i++) { const q = i / n, x = lerp(o.x1, o.x2, q), y = lerp(o.y1, o.y2, q) + Math.sin(q * Math.PI) * Math.sin(A * 50) * 1.2;
      g.fillStyle = hexA(i % 3 ? STEEL[1] : STEEL[2], 0.9); g.fillRect(R(x), R(y), 1, 1); } },
  fin_cACatchSpin(g, f, A, u, w, ground) { if (ground) return; const p = w.player, k = ease(cl(A / 0.3)), a = fade(A, f, 0.2); // 받은 두 날로 한 바퀴
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.5, rate: 1.2 }));
    for (let i = 0; i < 2; i++) { const an = -Math.PI / 2 + k * TAU + i * Math.PI; arcBlade(g, p.x, p.y - 6, 30, an - 1.6, an, 2.6, STEEL, a); spr(g, 'weapon_throwing_axe', p.x + Math.cos(an) * 26, p.y - 6 + Math.sin(an) * 18, an + Math.PI / 2, a); } },

  // ── 발목 꿰기 ──
  fin_cAStuck(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.15); // 다리에 박힌 칼 · 피가 떨어진다
    spr(g, 'weapon_knife', f.x - Math.cos(f.ang) * 4, f.y - 4 - Math.sin(f.ang) * 2, f.ang + 0.2, a);
    if (Math.random() < 0.12) this.parts.push({ x: f.x, y: f.y - 2, vx: 0, vy: 10, t: 0.4, max: 0.4, color: BLOOD[1], g: 120, size: 1 }); },
  fin_cARip(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hit', { vol: 0.4, rate: 1.3 }); this.finChips(f.x, f.y - 4, BLOOD, 8, 80, 50); }); },
  fin_cACage(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.3); // 칼 여섯이 하늘에서 떨어져 둘레에 꽂힌 뒤 안쪽으로 기울어 찌른다
    const pos = (i) => { const an = i * TAU / 6 + 0.26; return [f.x + Math.cos(an) * 20, f.y + Math.sin(an) * 12, an]; };
    if (ground) { for (let i = 0; i < 6; i++) { const t0 = i * 0.05, k = cl((A - t0) / 0.25); if (k < 1) continue; const [x, y] = pos(i); crack(g, crackPts(x, y, pos(i)[2], 7, f.seed + i), 1, 1.4, a); } return; }
    for (let i = 0; i < 6; i++) { const t0 = i * 0.05, k = cl((A - t0) / 0.25), [x, y, an] = pos(i); if (k <= 0) continue;
      if (k < 1) { spr(g, 'weapon_knight_sword', x, y - 120 * (1 - k * k) - 10, Math.PI / 2, 1, 1); continue; }
      this.finOnce(f, 'h' + i, () => { sfx('hitArmor', { vol: 0.3, rate: 1.3 + i * 0.05 }); dust(this, x, y, 3); });
      const lean = ease(cl((A - at + 0.06) / 0.08)); spr(g, 'weapon_knight_sword', x - Math.cos(an) * lean * 12, y - 10 - Math.sin(an) * lean * 6 + lean * 4, Math.PI / 2 + Math.cos(an) * -lean * 1.1, a, 1); }
    if (A >= at) this.finOnce(f, 'x', () => { sfx('hitHeavy', { vol: 0.7, rate: 1.1 }); this.finChips(f.x, f.y - 8, BLOOD, 14, 110, 50); }); },

  // ── 흩뿌리는 칼날 ──
  fin_cAKnifeBurst(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3), k = ease(cl(A / 0.3)); // 박힌 칼이 몸에서 튕겨 나온다
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.5, rate: 1.5 }); this.finChips(f.x, f.y - 8, BLOOD, 10, 90, 40); });
    for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + (i - 1) * 0.9, d = 4 + k * 20; spr(g, 'weapon_knife', f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.8, an, a); } },
  fin_cAGroundKnife(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.25); // 땅에 비스듬히 박힌 칼
    this.finOnce(f, 's', () => dust(this, f.x, f.y, 2)); spr(g, 'weapon_knife', f.x - Math.cos(f.ang) * 3, f.y - 4, Math.PI / 2 + (Math.cos(f.ang) > 0 ? -0.5 : 0.5), a);
    if (A > f.max - 0.08) this.finOnce(f, 'u', () => sfx('swing', { vol: 0.2, rate: 1.8 })); },
  fin_cAKnifeWeb(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.25), P = f.pts; if (ground) return; // 박힌 칼끼리 쇠줄이 이어졌다 한꺼번에 조인다
    const k = cl(A / at), tight = cl((A - at) / 0.08);
    for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * k);
      for (let j = 0; j <= n; j++) { const q = j / Math.max(1, Math.hypot(x2 - x1, y2 - y1)), sag = (1 - tight) * Math.sin(Math.PI * q) * 4; g.fillStyle = hexA(j % 3 ? STEEL[1] : STEEL[2], a); g.fillRect(R(lerp(x1, x2, q)), R(lerp(y1, y2, q) - 4 + sag), 1, 1); } }
    if (A >= at) { this.finOnce(f, 'x', () => { sfx('swing', { vol: 0.6, rate: 1.6 }); for (const [x, y] of P) this.finChips(x, y - 4, STEEL, 3, 60, 20, true); });
      const kk = cl((A - at) / 0.15); for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; if (kk < 1) cutLine(g, x1, y1 - 4, x2, y2 - 4, 1.8, STEEL, 1 - kk, 0); } } },

  // ── 사슬 끌기 ──
  hp_cAFlail(pr) { const g = this.g, p = this.world.player; chain(g, p.x, p.y - 8, pr.x, pr.y, 1, STEEL, 3); ball(g, pr.x, pr.y, 4, 1, this.world.t * 12); },
  fin_cABallSwing(g, f, A, u, w, ground) { const p = w.player, k = ease(cl(A / 0.35)), a = fade(A, f, 0.15), an = f.a0 + k * TAU, x = p.x + Math.cos(an) * 34, y = p.y - 4 + Math.sin(an) * 22;
    if (ground) { ditherShape(g, (s) => blobPts(x, y + 8, 5, 1, s, 0.4), '#000000', 0.3 * a, 1.3); return; }
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.5, rate: 0.9 }));
    for (let i = 1; i <= 4; i++) { const b = an - i * 0.25; const bx = p.x + Math.cos(b) * 34, by = p.y - 4 + Math.sin(b) * 22; g.fillStyle = hexA(STEEL[1], a * (0.5 - i * 0.1)); g.fillRect(R(bx), R(by), 2, 2); }
    chain(g, p.x, p.y - 8, x, y, a); ball(g, x, y, 4.5, a, A * 10); },
  fin_cASlamDown(g, f, A, u, w, ground) { const a = fade(A, f, 0.4); // 내동댕이친 자리 (금 · 흙 튐)
    if (ground) { for (let i = 0; i < 5; i++) crack(g, crackPts(f.x, f.y + 2, i * TAU / 5 + 0.5, 20, f.seed + i), ease(cl(A / 0.15)), 2, a); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.0 }); this.finChips(f.x, f.y, EARTH, 10, 90, 40); dust(this, f.x, f.y, 8); }); },
  fin_cABowl(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3), k = ease(cl(A / 0.2)); // 부딪혀 튕겨 나간다: 별 튀김 + 흙
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.35, rate: 1.4 }); dust(this, f.x, f.y, 4); });
    for (let i = 0; i < 5; i++) { const an = f.ang + (i - 2) * 0.45, d = 4 + k * 12; FX.glint(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.6, 2 * (1 - k) + 1, '#ffe8b0', a); } },
  fin_cAHurl(g, f, A, u, w, ground) { if (ground) return; const p = w.player, e = enemyAt(w, f.id), k = cl(A / f.T), an = f.a0 + k * k * TAU * 1.6; // 붙잡아 돌린다: 사슬 + 바람 자국
    const x = e && e.def.boss ? e.x : p.x + Math.cos(an) * f.Rr, y = e && e.def.boss ? e.y - 8 : p.y + Math.sin(an) * f.Rr * 0.7 - 8;
    chain(g, p.x, p.y - 8, x, y, 1); this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.6, rate: 0.7 }));
    for (let i = 1; i < 6; i++) { const b = an - i * 0.2 * (0.4 + k); arcBlade(g, p.x, p.y - 8, f.Rr, b - 0.2, b, 1, WIND, 0.25 * (1 - i / 6), 0.7); } },
  fin_cAHurlFly(g, f, A, u, w, ground) { const k = cl(A / f.ft), a = fade(A, f, 0.4); // 날아가 떨어진 자리
    if (ground) { if (k >= 1) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x2, f.y2 + 2, i * TAU / 6 + 0.2, 28, f.seed + i), ease(cl((A - f.ft) / 0.15)), 2.4, a); return; }
    if (k < 1) { for (let i = 0; i < 6; i++) { const q = Math.max(0, k - i * 0.05); g.fillStyle = hexA(WIND[2], 0.5 * (1 - i / 6)); g.fillRect(R(lerp(f.x, f.x2, q)), R(lerp(f.y, f.y2, q) - 8 - Math.sin(Math.PI * q) * 20), 2, 1); } return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.finChips(f.x2, f.y2, EARTH, 18, 120, 60); dust(this, f.x2, f.y2, 14); }); },

  // ── 파쇄 원심 ──
  fin_cATrench(g, f, A, u, w, ground) { const a = fade(A, f, 0.5), k = cl(A / 1.0); // 쇳덩이가 긁고 간 고랑 (흙이 파이고 바깥으로 흙이 쌓인다) → 들고일어난다
    if (ground) { const n = R(64 * k); for (let i = 0; i < n; i++) { const an = i / 64 * TAU - Math.PI / 2, wob = (rnd(f.seed + i) - 0.5) * 4, x = f.x + Math.cos(an) * (f.r + wob), y = f.y + Math.sin(an) * (f.r + wob) * 0.6;
        if (rnd(f.seed * 5 + (i >> 2)) < 0.2) continue; const tw = 2 + R(rnd(f.seed + i * 3) * 2); // 쇳덩이가 튄 곳은 끊기고 굵기가 제각각
        g.fillStyle = hexA(DIRT[0], a * 0.9); g.fillRect(R(x - 1), R(y - 1), tw + 1, tw); g.fillStyle = hexA(DIRT[1], a * 0.8); g.fillRect(R(x), R(y), tw - 1, 1); g.fillStyle = hexA(DIRT[2], a * 0.8); g.fillRect(R(x + Math.cos(an) * 4), R(y + Math.sin(an) * 3), 2, 1);
        if (i % 5 === 0) { g.fillStyle = hexA(EARTH[1], a); g.fillRect(R(x + Math.cos(an) * 4), R(y + Math.sin(an) * 3 - 1), 2, 2); } } return; }
    if (f.burst && A >= f.burst) { const kk = cl((A - f.burst) / 0.2), fall = cl((A - f.burst - 0.5) / 0.4); this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); for (let i = 0; i < 6; i++) dust(this, f.x + Math.cos(i) * f.r, f.y + Math.sin(i) * f.r * 0.6, 3); });
      for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.2, x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.6, h = (8 + rnd(f.seed + i) * 6) * ease(kk) * (1 - fall);
        if (h > 1) FX.outl(g, [[x - 5, y + 1], [x - 2, y - h], [x + 2, y - h * 0.8], [x + 5, y + 1]], EARTH, a); } } },
  fin_cAShards(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.25), k = ease(cl(A / 0.35)); // 갑옷 조각이 튀어 나간다
    this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.3, rate: 1.0 + Math.random() * 0.3 }));
    for (let i = 0; i < 4; i++) { const an = f.ang + (i - 1.5) * 0.5, d = 4 + k * 22, x = f.x + Math.cos(an) * d, y = f.y - 10 + Math.sin(an) * d * 0.6 + k * k * 8;
      FX.outl(g, [[x - 2, y], [x, y - 2], [x + 2, y + 1], [x, y + 2]].map(([px, py]) => [x + (px - x) * Math.cos(A * 20 + i) - (py - y) * Math.sin(A * 20 + i), y + (px - x) * Math.sin(A * 20 + i) + (py - y) * Math.cos(A * 20 + i)]), IRON, a, true); } },
  hp_cABall(pr) { const g = this.g; ball(g, pr.x, pr.y - 2, 6, 1, this.world.t * 9); if (Math.random() < 0.4) dust(this, pr.x, pr.y + 4, 1); },
  fin_cARollMark(g, f, A, u, w, ground) { if (!ground) return; const a = 0.7 * fade(A, f, 0.5); // 굴러간 자국 (눌린 흙)
    const n = Math.ceil(Math.hypot(f.x2 - f.x, f.y2 - f.y)); for (let i = 0; i < n; i++) { const q = i / n, x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q); g.fillStyle = hexA(DIRT[0], a); g.fillRect(R(x), R(y) - 1, 1, 3); if (i % 3 === 0) { g.fillStyle = hexA(DIRT[2], a); g.fillRect(R(x), R(y) + 2, 1, 1); } } },

  // ── 쇳덩이 떨구기 ──
  fin_cADent(g, f, A, u, w, ground) { if (!ground) return; const a = fade(A, f, 0.6), k = ease(cl(A / 0.12)); // 움푹 꺼진 자리 (안은 짙고 테두리에 흙이 솟았다)
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.7 * k, f.seed, s, 0.5), DIRT[0], a * 0.8, 1.3);
    for (let i = 0; i < 18; i++) { const an = i / 18 * TAU, d = f.r * 0.72 * k + rnd(f.seed + i) * 3, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; g.fillStyle = hexA(i % 2 ? EARTH[2] : EARTH[1], a); g.fillRect(R(x), R(y) - 1, 2, 2); }
    for (let i = 0; i < 5; i++) crack(g, crackPts(f.x + Math.cos(i * 1.3) * f.r * 0.7, f.y + Math.sin(i * 1.3) * f.r * 0.35, i * 1.3, 14, f.seed + i), k, 1.6, a); },
  fin_cABounce(g, f, A, u, w, ground) { const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 34;
    if (ground) { if (k < 1) ditherShape(g, (s) => blobPts(lerp(f.x, f.x2, k), lerp(f.y, f.y2, k), 6, 1, s, 0.4), '#000000', 0.3, 1.3); else for (let i = 0; i < 4; i++) crack(g, crackPts(f.x2, f.y2, i * 1.6, 16, f.seed + i), 1, 1.8, fade(A, f, 0.3)); return; }
    if (k < 1) { ball(g, x, y - 4, 6, 1, A * 14); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.1 }); this.finChips(f.x2, f.y2, EARTH, 8, 80, 40); dust(this, f.x2, f.y2, 6); });
    ball(g, f.x2, f.y2 - 4, 6, fade(A, f, 0.2)); },
  fin_cAYank(g, f, A, u, w, ground) { const p = w.player, k = ease(cl(A / 0.35)), x = lerp(f.x, p.x, k), y = lerp(f.y, p.y, k); // 사슬로 끌어 당긴다: 땅을 긁는 자국
    if (ground) { const n = Math.ceil(Math.hypot(x - f.x, y - f.y)); for (let i = 0; i < n; i++) { const q = i / Math.max(1, n); g.fillStyle = hexA(DIRT[0], 0.7 * fade(A, f, 0.3)); g.fillRect(R(lerp(f.x, x, q)), R(lerp(f.y, y, q)), 2, 1); } return; }
    this.finOnce(f, 's', () => sfx('dash', { vol: 0.5, rate: 0.8 })); if (k < 1) { chain(g, p.x, p.y - 8, x, y - 4, 1); ball(g, x, y - 4, 6, 1, -A * 20); if (Math.random() < 0.6) dust(this, x, y, 1); } },
  fin_cAMeteorBall(g, f, A, u, w, ground) { const at = f.at, p = w.player, a = fade(A, f, 0.5); // 머리 위로 돌린 쇳덩이를 하늘로 던져 떨어진다
    if (ground) { if (A < at) { const k = cl(A / at); ditherShape(g, (s) => blobPts(f.x, f.y, 26 * (0.4 + k * 0.6), 2, s, 0.5), '#000000', 0.4 * k, 1.4); return; }
      const kk = ease(cl((A - at) / 0.2)); ditherShape(g, (s) => blobPts(f.x, f.y, 24 * kk, f.seed, s, 0.5), DIRT[0], a * 0.55, 1.3);
      for (let i = 0; i < 9; i++) crack(g, crackPts(f.x, f.y, i * TAU / 9 + 0.15, 56, f.seed + i), kk, 3, a, '#ff9a40'); return; }
    if (A < at * 0.45) { const k = A / (at * 0.45), an = k * TAU * 2; const x = p.x + Math.cos(an) * 16, y = p.y - 26 + Math.sin(an) * 6; chain(g, p.x, p.y - 12, x, y, 1); ball(g, x, y, 6, 1, A * 20); this.finOnce(f, 'w', () => sfx('heavySwing', { vol: 0.6, rate: 0.6 })); return; }
    if (A < at) { const k = cl((A - at * 0.45) / (at * 0.55)), y = f.y - 200 * (1 - k * k); ball(g, f.x, y, 9, 1, A * 8); for (let i = 1; i < 6; i++) { g.fillStyle = hexA('#ffb060', 0.6 * (1 - i / 6)); g.fillRect(R(f.x - 2 + Math.sin(i * 3) * 2), R(y - 10 - i * 6), 4, 3); } return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, EARTH, 26, 160, 80); dust(this, f.x, f.y, 20); });
    ball(g, f.x, f.y - 2, 9, a); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.4, kk = ease(cl((A - at) / 0.5)), x = f.x + Math.cos(an) * kk * 40, y = f.y + Math.sin(an) * kk * 20 - Math.sin(Math.PI * kk) * 24; rock(g, x, y, 3, i, 1 - kk); } },

  // ── 세 갈래 쏘기 ──
  fin_cASkyArrow(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.4), k = cl(A / at); // 하늘에서 큰 화살이 떨어져 꽂힌다
    if (ground) { if (A < at) ditherShape(g, (s) => blobPts(f.x, f.y + 1, 8 * k + 2, 1, s, 0.4), '#000000', 0.35 * k, 1.3); else for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y + 1, i * 1.6 + 0.3, 16, f.seed + i), ease(cl((A - at) / 0.12)), 1.8, a); return; }
    if (A < at) { bigArrow(g, f.x, f.y - 160 * (1 - k * k), Math.PI / 2, 30, 1.6, GOLD, 1); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.6, rate: 0.9 }); this.finChips(f.x, f.y, EARTH, 8, 70, 30); dust(this, f.x, f.y, 6); });
    bigArrow(g, f.x, f.y, Math.PI / 2, 30, 1.6, GOLD, a, { cut: 8 }); },
  fin_cAFletch(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.3), k = ease(cl(A / 0.3)); // 두 발이 박힌 자리에서 깃이 터져 흩어진다
    this.finOnce(f, 's', () => { sfx('hit', { vol: 0.4, rate: 1.4 }); this.finChips(f.x, f.y - 8, BLOOD, 5, 60, 30); });
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, d = 3 + k * 14; g.fillStyle = hexA(i % 2 ? '#e8e0c8' : '#b8483a', a); g.fillRect(R(f.x + Math.cos(an) * d), R(f.y - 9 + Math.sin(an) * d * 0.6 + k * 4), 2, 1); } },
  fin_cASplitPuff(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.2), k = ease(cl(A / 0.2)); this.finOnce(f, 's', () => sfx('shoot', { vol: 0.3, rate: 1.6 }));
    for (const s of [-0.35, 0, 0.35]) { const an = f.ang + s; for (let i = 0; i < 6; i++) { g.fillStyle = hexA(WIND[2], a * (1 - i / 6)); g.fillRect(R(f.x + Math.cos(an) * (k * 10 - i * 2)), R(f.y + Math.sin(an) * (k * 10 - i * 2)), 1, 1); } } },
  fin_cAString(g, f, A, u, w, ground) { const o = w.hobj?.[f.oid]; if (!o || ground) return; // 양쪽 화살을 잇는 시위 실 (가운데가 앞으로 휘어 떨린다)
    const n = Math.ceil(Math.hypot(o.x2 - o.x1, o.y2 - o.y1)); for (let i = 0; i <= n; i++) { const q = i / n, x = lerp(o.x1, o.x2, q), y = lerp(o.y1, o.y2, q) + Math.sin(q * Math.PI) * Math.sin(A * 40) * 1.5; g.fillStyle = hexA(i % 4 ? '#e8e0c8' : '#ffffff', 0.85); g.fillRect(R(x), R(y), 1, 1); } },

  // ── 꿰뚫는 장전 ──
  hp_cAHeavy(pr) { const g = this.g, an = Math.atan2(pr.vy, pr.vx); bigArrow(g, pr.x, pr.y, an, 22, 1.1, STEEL, 1);
    for (let i = 0; i < 3; i++) { const b = an + Math.PI + (i - 1) * 0.12; for (let j = 0; j < 10; j++) if ((j >> 1) % 2) { g.fillStyle = hexA(WIND[2], 0.5 * (1 - j / 10)); g.fillRect(R(pr.x + Math.cos(b) * (24 + j * 2)), R(pr.y + Math.sin(b) * (24 + j * 2)), 1, 1); } } },
  fin_cASkewer(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const a = fade(A, f, 0.2); // 꿰인 몸 뒤로 화살대가 박혀 끌려간다
    this.finOnce(f, 's', () => { sfx('hit', { vol: 0.4, rate: 1.0 }); this.finChips(f.x, f.y - 8, BLOOD, 4, 50, 20); });
    arrowPx(g, f.x + Math.cos(f.ang) * 6, f.y - 8 + Math.sin(f.ang) * 6, f.ang, 16, a); dust(this, f.x, f.y, Math.random() < 0.3 ? 1 : 0); },
  fin_cAWake(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.3); // 지나간 길에 남은 바람 칼자국 → 터진다
    if (ground) { if (A >= at) { const n = Math.ceil(Math.hypot(f.x2 - f.x, f.y2 - f.y)); for (let i = 0; i < n; i += 2) { const q = i / n; g.fillStyle = hexA(DIRT[0], 0.5 * a); g.fillRect(R(lerp(f.x, f.x2, q)), R(lerp(f.y, f.y2, q) + 4), 1, 1); } } return; }
    const an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y);
    if (A < at) { const n = Math.ceil(L); for (let i = 0; i < n; i++) { if ((i >> 2) % 3 === 2) continue; g.fillStyle = hexA(WIND[1], 0.5 * (1 - A / at)); g.fillRect(R(f.x + Math.cos(an) * i), R(f.y - 6 + Math.sin(an) * i), 1, 1); } return; }
    this.finOnce(f, 'b', () => sfx('swing', { vol: 0.5, rate: 0.8 })); const k = ease(cl((A - at) / 0.15));
    for (let d = 10; d < L; d += 22) { const x = f.x + Math.cos(an) * d, y = f.y - 6 + Math.sin(an) * d, s = (d / 22) % 2 ? 1 : -1; cutLine(g, x - Math.cos(an) * 9, y - Math.sin(an) * 9 - s * 5 * k, x + Math.cos(an) * 9, y + Math.sin(an) * 9 + s * 5 * k, 1.8, WIND, a, 2); } },
  fin_cAPlanted(g, f, A, u, w, ground) { if (ground) return; const at = f.at, a = fade(A, f, 0.3); // 박힌 화살에서 꿰인 적들에게 실 → 당긴다
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.4, rate: 1.2 }); dust(this, f.x, f.y, 3); }); arrowPx(g, f.x, f.y - 2, f.ang + 0.3, 16, a, undefined, 0, true);
    const tk = A < at ? cl(A / 0.2) : 1, pull = A >= at ? 1 : 0; for (const id of f.ids || []) { const e = enemyAt(w, id); if (!e) continue; const x2 = lerp(f.x, e.x, tk), y2 = lerp(f.y - 4, e.y - 8, tk), n = Math.ceil(Math.hypot(x2 - f.x, y2 - f.y));
      for (let i = 0; i <= n; i++) { const q = i / Math.max(1, n), sag = (1 - pull) * Math.sin(Math.PI * q) * 5; g.fillStyle = hexA(i % 3 ? '#e8e0c8' : '#ffffff', a); g.fillRect(R(lerp(f.x, x2, q)), R(lerp(f.y - 4, y2, q) + sag), 1, 1); } }
    if (A >= at) this.finOnce(f, 'p', () => sfx('dash', { vol: 0.5, rate: 1.4 })); },
  fin_cABallista(g, f, A, u, w, ground) { const k = cl(A / f.ft), a = fade(A, f, 0.4), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y); // 거대한 쇠뇌살이 같은 길을 뚫고 박힌다
    if (ground) { if (k >= 1) for (const s of [-1, 1]) crack(g, crackPts(f.x2, f.y2 + 2, an + Math.PI + s * 0.6, 22, f.seed + s), 1, 2, a); return; }
    const x = f.x + Math.cos(an) * L * k, y = f.y - 6 + Math.sin(an) * L * k;
    if (k < 1) { for (let i = 0; i < 40; i++) { if ((i >> 2) % 3 === 2) continue; g.fillStyle = hexA(WIND[2], 0.6 * (1 - i / 40)); g.fillRect(R(x - Math.cos(an) * (40 + i * 2)), R(y - Math.sin(an) * (40 + i * 2) + ((i % 2) ? 2 : -2)), 1, 1); } }
    else this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); this.finChips(f.x2, f.y2 - 6, STEEL, 12, 110, 40, true); dust(this, f.x2, f.y2, 8); });
    bigArrow(g, x, y, an, 44, 2.4, STEEL, k < 1 ? 1 : a, { cut: k < 1 ? 0 : 6 }); },

  // ── 표적 화살비 ──
  fin_cAArrowField(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.5); // 땅에 꽂힌 화살 밭 (기울기가 제각각)
    for (let i = 0; i < 16; i++) { const an = rnd(f.seed + i) * TAU, d = Math.sqrt(rnd(f.seed * 3 + i)) * f.r, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55, t = (rnd(i + 7) - 0.5) * 0.7;
      arrowPx(g, x, y, Math.PI / 2 + t, 12, a, undefined, 0, true); } },
  fin_cALightShaft(g, f, A, u, w, ground) { if (f.id != null) follow(f, w); const at = f.at, a = fade(A, f, 0.3); // 빛 화살 한 대가 내리꽂힌다
    if (ground) { if (A >= at) for (let i = 0; i < 3; i++) crack(g, crackPts(f.x, f.y + 1, i * 2.1 + 0.4, 10, f.seed + i), 1, 1.4, a, GOLD[2]); return; }
    const k = cl(A / at), L = f.big ? 24 : 18; if (A < at) { bigArrow(g, f.x, f.y - 130 * (1 - k), Math.PI / 2, L, f.big ? 1.2 : 0.9, GOLD, 1, { light: true }); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.35, rate: 1.6 }); this.finChips(f.x, f.y - 2, GOLD, 6, 60, 30, true); });
    bigArrow(g, f.x, f.y, Math.PI / 2, L, f.big ? 1.2 : 0.9, GOLD, a, { light: true, cut: 5 }); FX.glint(g, f.x, f.y - 3, 5 * (1 - cl((A - at) / 0.3)), GOLD[2], a); },
  fin_cAGreatArrow(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.4), k = cl(A / at); // 큰 금빛 화살
    if (ground) { if (A < at) ditherShape(g, (s) => blobPts(f.x, f.y, 16 * k + 4, 2, s, 0.45), '#000000', 0.35 * k, 1.3); else for (let i = 0; i < 7; i++) crack(g, crackPts(f.x, f.y + 1, i * TAU / 7, 30, f.seed + i), ease(cl((A - at) / 0.15)), 2.4, a, GOLD[2]); return; }
    if (A < at) { bigArrow(g, f.x, f.y - 200 * (1 - k * k), Math.PI / 2, 48, 2.6, GOLD, 1, { light: true }); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.9 }); this.finChips(f.x, f.y, GOLD, 16, 120, 50, true); dust(this, f.x, f.y, 10); });
    bigArrow(g, f.x, f.y, Math.PI / 2, 48, 2.6, GOLD, a, { light: true, cut: 12 }); },
  fin_cASkyBow(g, f, A, u, w, ground) { if (ground) return; const at = f.at, a = cl(A / 0.3) * fade(A, f, 0.5), x = f.x, y = f.y - 110; // 하늘에 뜬 큰 금빛 활: 시위를 당겼다 놓는다
    const draw = A < at ? ease(cl((A - 0.25) / (at - 0.25))) : Math.max(0, 1 - (A - at) / 0.08) , nx = 1, half = 60;
    const lim = []; for (let i = 0; i <= 20; i++) { const q = i / 20 * 2 - 1; lim.push([x + q * half, y - (1 - q * q) * 18 - draw * 4 * (1 - q * q)]); }
    stampLine(g, lim, (q) => 2.6 - Math.abs(q - 0.5) * 2.2, GOLD, a); void nx;
    const sx = x, sy = y + draw * 14; for (const [ex, ey] of [lim[0], lim[20]]) { const n = Math.ceil(Math.hypot(sx - ex, sy - ey)); for (let i = 0; i <= n; i++) { g.fillStyle = hexA('#fff8e0', a); g.fillRect(R(lerp(ex, sx, i / n)), R(lerp(ey, sy, i / n)), 1, 1); } }
    if (A < at) for (let i = -3; i <= 3; i++) bigArrow(g, x + i * 8, sy + 18, Math.PI / 2 + i * 0.05, 18, 0.8, GOLD, a * draw, { light: true });
    if (A >= at) this.finOnce(f, 'f', () => sfx('shoot', { vol: 0.8, rate: 0.6 })); },

  // ── 땅 울림 ──
  fin_cAOuterCrack(g, f, A, u, w, ground) { const a = fade(A, f, 0.5), k = ease(cl(A / 0.2)); // 바깥으로 한 번 더: 땅 조각이 들썩이고 금이 뻗는다
    if (ground) { for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + rnd(f.seed + i) * 0.3, x = f.x + Math.cos(an) * f.r0, y = f.y + Math.sin(an) * f.r0 * 0.6; crack(g, crackPts(x, y, an, (f.r1 - f.r0) * (0.6 + rnd(i) * 0.5), f.seed + i), k, 2, a); } return; }
    this.finOnce(f, 's', () => sfx('hitHeavy', { vol: 0.5, rate: 0.8 }));
    for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3, d = lerp(f.r0, f.r1, (i % 3) / 3), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6, h = Math.sin(Math.PI * cl(A / 0.4)) * 5; if (h > 0.5) rock(g, x, y - h, 3 + (i % 2), i, a); } },
  fin_cAHum(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w); if (!e) return; const at = f.at, a = fade(A, f, 0.2); // 기절한 몸이 떨리며 울린다 → 터진다
    if (A < at) { const v = Math.sin(A * 70) * (1 + A); for (const s of [-1, 1]) { const x = f.x + s * (9 + v), y0 = f.y - 14; for (let i = 0; i < 3; i++) { g.fillStyle = hexA(STEEL[2], 0.6 * cl(A / 0.2)); g.fillRect(R(x + s * i * 2), R(y0 + i * 3 - Math.abs(v)), 1, 2); } } return; }
    this.finOnce(f, 'b', () => { sfx('hitArmor', { vol: 0.5, rate: 0.7 }); this.finChips(f.x, f.y - 8, STEEL, 8, 80, 30, true); });
    const k = ease(cl((A - at) / 0.2)); for (let i = 0; i < 6; i++) { const an = i * TAU / 6, d = 6 + k * 14; FX.glint(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6, 2, '#e8ecf4', a * (1 - k)); } },
  fin_cABell(g, f, A, u, w, ground) { const p = w.player, k = cl(A / 0.3), a = fade(A, f, 0.3), x = f.x, y = f.y + 4, H = 30; // 큰 종이 내려앉아 세 번 운다
    if (f.br && A >= f.br) return;
    if (ground) { if (k >= 1) for (let i = 0; i < 3; i++) { const t0 = 0.4 + i * 0.38, kk = cl((A - t0) / 0.3); if (kk <= 0 || kk >= 1) continue; for (let j = 0; j < 8; j++) crack(g, crackPts(x, y, j * TAU / 8 + i * 0.3, 20 + kk * 50, f.seed + j + i * 9), kk, 1.6, 1 - kk); } return; }
    if (k < 1) { bell(g, x, y - 140 * (1 - k * k), H, 1); return; }
    this.finOnce(f, 'l', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); dust(this, x, y, 12); });
    let tilt = 0; for (let i = 0; i < 3; i++) { const t0 = 0.4 + i * 0.38; if (A >= t0) { this.finOnce(f, 't' + i, () => sfx('echo', { vol: 0.7, rate: 0.6 })); tilt += Math.sin((A - t0) * 40) * Math.max(0, 1 - (A - t0) / 0.3) * 0.3; } }
    const crackK = f.br ? cl((A - f.br + 0.25) / 0.25) : 0; bell(g, x, y, H, a * 0.92, tilt, crackK); void p; },
  fin_cABellBreak(g, f, A, u, w, ground) { if (ground) return; const a = fade(A, f, 0.3), k = ease(cl(A / 0.5)); // 종이 깨져 청동 조각이 사방으로
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.9, rate: 0.6 }); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 20, BRONZE, 24, 160, 60, true); });
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + rnd(f.seed + i) * 0.3, d = 6 + k * (60 + rnd(i) * 40), x = f.x + Math.cos(an) * d, y = f.y - 20 + Math.sin(an) * d * 0.6 + k * k * 14, rot = A * (8 + i), s = 3 + (i % 3);
      FX.outl(g, [[x + Math.cos(rot) * s, y + Math.sin(rot) * s], [x + Math.cos(rot + 2.2) * s * 0.7, y + Math.sin(rot + 2.2) * s * 0.7], [x + Math.cos(rot + 4) * s, y + Math.sin(rot + 4) * s]], BRONZE, a); } },

  // ── 세 번 두들기기 ──
  fin_cARockHop(g, f, A, u, w, ground) { const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 18;
    if (ground) return; if (k < 1) { rock(g, x, y, 3, f.seed, 1); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2, EARTH, 4, 50, 20); dust(this, f.x2, f.y2, 2); }); rock(g, f.x2, f.y2, 3, f.seed, fade(A, f, 0.25)); },
  fin_cACaveIn(g, f, A, u, w, ground) { const a = fade(A, f, 0.5), k = ease(cl(A / 0.18)); // 앞의 땅이 조각나 꺼진다
    if (!ground) { this.finOnce(f, 's', () => { sfx('crack', { vol: 0.7, rate: 0.7 }); dust(this, f.x, f.y, 10); }); return; }
    for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + rnd(f.seed + i) * 0.4, d = f.r * 0.55, x = f.x + Math.cos(an) * d * k, y = f.y + Math.sin(an) * d * 0.5 * k + k * 2;
      FX.outl(g, [[x - 6, y - 2], [x - 1, y - 5], [x + 6, y - 3], [x + 5, y + 3], [x - 4, y + 3]], DIRT, a); }
    ditherShape(g, (s) => blobPts(f.x, f.y + 1, f.r * 0.35 * k, f.seed, s, 0.5), '#000000', a * 0.6, 1.3);
    for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, i * TAU / 6 + 0.5, f.r, f.seed + i), k, 2.2, a); },
  fin_cALeapSlam(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.4); // 뛰어올라 망치를 크게 내리찍는다 (망치 그림이 크게 휘어 내려온다)
    if (ground) { if (A >= at) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x2, f.y2 + 2, i * TAU / 6 + 0.2, 30, f.seed + i), ease(cl((A - at) / 0.15)), 2.4, a); return; }
    const p = w.player, face = f.x2 >= f.x ? 1 : -1;
    if (A < at) { const k = A / at, ang = -Math.PI / 2 - face * (1.8 - k * 2.6); spr(g, 'weapon_hammer', p.x + Math.cos(ang) * 14, p.y - 14 + Math.sin(ang) * 14, ang, 1, 1.6); arcBlade(g, p.x, p.y - 14, 18, ang - face * 0.9, ang, 1.4, STEEL, 0.4 * k, 1); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); this.finChips(f.x2, f.y2, EARTH, 16, 120, 50); dust(this, f.x2, f.y2, 12); });
    spr(g, 'weapon_hammer', f.x2, f.y2 - 6, Math.PI / 2, a, 1.6); },
  fin_cAFissure(g, f, A, u, w, ground) { const a = fade(A, f, 0.5), c = Math.cos(f.ang), s = Math.sin(f.ang); // 앞으로 땅이 쪼개지며 바위가 차례로 솟는다
    const L = f.len, head = cl(A / (L / 24 * 0.05 + 0.05)) * L;
    if (ground) { const pts = crackPts(f.x, f.y, f.ang, L, f.seed, 4); crack(g, pts, head / L, 4, a, '#ff9a40'); for (let d = 30; d < head; d += 36) crack(g, crackPts(f.x + c * d, f.y + s * d, f.ang + ((d / 36) % 2 ? 1 : -1) * 1.1, 18, f.seed + d), 1, 2, a); return; }
    this.finOnce(f, 's', () => sfx('crack', { vol: 0.9, rate: 0.5 }));
    for (let d = 20, k = 0; d <= L; d += 24, k++) { if (d > head + 1) break; const t0 = k * 0.05, kk = cl((A - t0) / 0.12), down = cl((A - t0 - 0.6) / 0.4), h = (14 + rnd(f.seed + k) * 8) * ease(kk) * (1 - down), x = f.x + c * d + (k % 2 ? 4 : -4) * -s, y = f.y + s * d * 0.7;
      if (kk > 0 && kk < 0.3) this.finOnce(f, 'r' + k, () => { this.finChips(x, y, EARTH, 5, 70, 40); dust(this, x, y, 3); });
      if (h > 1) FX.outl(g, [[x - 6, y + 1], [x - 3, y - h * 0.7], [x, y - h], [x + 4, y - h * 0.6], [x + 6, y + 1]], EARTH, a); } },

  // ── 어깨 들이받기 ──
  fin_cADustTrail(g, f, A, u, w, ground) { const a = fade(A, f, 0.6) * 0.8; // 달린 길에 흙먼지가 낮게 깔려 일렁인다
    if (ground) { const n = Math.ceil(Math.hypot(f.x2 - f.x, f.y2 - f.y) / 3); for (let i = 0; i < n; i++) { const q = i / n, x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q) + (rnd(f.seed + i) - 0.5) * 8; g.fillStyle = hexA(DIRT[1], a * 0.6); g.fillRect(R(x), R(y), 2, 1); } return; }
    for (let i = 0; i < 5; i++) { const q = (i + 0.5) / 5, x = lerp(f.x, f.x2, q) + Math.sin(A * 2 + i) * 3, y = lerp(f.y, f.y2, q) - 3 - (A * 3 + i) % 4; ditherShape(g, (s) => blobPts(x, y, 7, i + f.seed, s, 0.5), EARTH[2], a * 0.35, 1.6); } },
  fin_cACracks(g, f, A, u, w, ground) { const a = fade(A, f, 0.5), k = ease(cl(A / 0.15)); // 여섯 갈래로 갈라진 땅
    if (!ground) { this.finOnce(f, 's', () => { sfx('crack', { vol: 0.7, rate: 0.8 }); dust(this, f.x, f.y, 10); }); return; }
    for (let i = 0; i < f.n; i++) crack(g, crackPts(f.x, f.y, i * TAU / f.n + 0.4, f.len, f.seed + i), k, 3, a); },
  fin_cABison(g, f, A, u, w, ground) { const k = cl(A / f.ft), a = cl(A / 0.08) * (k < 1 ? 0.9 : 1 - cl((A - f.ft) / 0.3)), c = Math.cos(f.ang), s = Math.sin(f.ang), x = f.x + c * f.len * k, y = f.y + s * f.len * k, face = c >= 0 ? 1 : -1;
    if (ground) { if (k < 1) for (let i = 0; i < 4; i++) { g.fillStyle = hexA(DIRT[0], 0.5); g.fillRect(R(x - c * i * 10), R(y - s * i * 10) + (i % 2 ? 2 : -1), 3, 1); } return; }
    this.finOnce(f, 's', () => sfx('hitHeavy', { vol: 0.6, rate: 0.5 }));
    for (let i = 1; i <= 3; i++) bison(g, x - c * i * 9, y - s * i * 9, face, A * 30 - i, a * (0.3 - i * 0.07)); bison(g, x, y, face, A * 30, a);
    if (k < 1 && Math.random() < 0.7) dust(this, x - c * 10, y, 2, DIRT, 10); },

  // ── 횡베기 ──
  fin_cAWave(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.3)), a = fade(A, f, 0.2), d = f.len * k, x = f.x + Math.cos(f.ang) * d, y = f.y + Math.sin(f.ang) * d; // 칼바람 (휘어진 칼날 하나가 날아간다)
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 1.1 }));
    arcBlade(g, x - Math.cos(f.ang) * 16, y - Math.sin(f.ang) * 16, 16, f.ang - 1.1, f.ang + 1.1, 2.6, WIND, a, 1);
    for (let i = 1; i < 4; i++) arcBlade(g, x - Math.cos(f.ang) * (16 + i * 7), y - Math.sin(f.ang) * (16 + i * 7), 16, f.ang - 0.9, f.ang + 0.9, 1, WIND, a * 0.25 * (1 - i / 4), 1); },
  fin_cABackCut(g, f, A, u, w, ground) { if (ground) return; const p = w.player, k = ease(cl(A / 0.15)), a = fade(A, f, 0.2), h = 1.5; // 되베기: 반대쪽으로 휘두른다
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.5, rate: 1.3 }));
    arcBlade(g, p.x, p.y - 6, f.r * 0.8, f.ang + h, lerp(f.ang + h, f.ang - h, k), 3.2, STEEL, a, 0.7); },
  fin_cAGash(g, f, A, u, w, ground) { const at = f.at, a = fade(A, f, 0.4), h = 1.4; // 벤 자리 땅에 남은 칼금 → 터진다
    if (ground) { const n = 20; for (let i = 0; i <= n; i++) { const an = lerp(f.ang - h, f.ang + h, i / n), wob = (rnd(f.seed + i) - 0.5) * 3, x = f.x + Math.cos(an) * (f.r + wob), y = f.y + Math.sin(an) * (f.r + wob) * 0.6; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - 1), R(y), 3, 1); g.fillStyle = hexA(A >= at ? '#ffe8b0' : STEEL[1], a); g.fillRect(R(x), R(y), 1, 1); } return; }
    if (A < at) return; this.finOnce(f, 'b', () => sfx('crack', { vol: 0.6, rate: 1.2 })); const k = ease(cl((A - at) / 0.25));
    for (let i = 0; i < 7; i++) { const an = lerp(f.ang - h, f.ang + h, (i + 0.5) / 7), x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.6; if (k < 1) { rock(g, x, y - k * 10, 2.5, i, 1 - k); this.finOnce(f, 'c' + i, () => dust(this, x, y, 2)); } } },
  fin_cASwordFence(g, f, A, u, w, ground) { const a = fade(A, f, 0.4), h = 1.45; // 칼금을 따라 땅에서 칼이 차례로 솟는다
    for (let i = 0; i < 9; i++) { const an = lerp(f.ang - h, f.ang + h, i / 8), x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.6, t0 = Math.abs(i - 4) * 0.04, k = ease(cl((A - t0) / 0.12)), down = cl((A - 1.0) / 0.4);
      if (k <= 0) continue; if (ground) { crack(g, crackPts(x - 4, y + 1, 0, 8, f.seed + i), 1, 1.4, a); continue; }
      if (k < 1 && k > 0.2) this.finOnce(f, 'r' + i, () => { dust(this, x, y, 2); this.finChips(x, y, STEEL, 2, 50, 30, true); });
      const lift = (16 * k) * (1 - down); g.save(); g.beginPath(); g.rect(x - 12, y - 60, 24, 60); g.clip(); spr(g, 'weapon_knight_sword', x, y + 12 - lift, -Math.PI / 2 + (an - f.ang) * 0.3, a, 1); g.restore(); }
    if (!ground) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.7, rate: 0.8 })); },
};

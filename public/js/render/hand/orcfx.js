// 오크 스킬 핵 단계 그림 (sim/hand/orc.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 피 · 흙먼지 · 바위 · 갈라진 땅 · 쇠사슬 · 진짜 도끼 그림 (빛 막대 · 맨 고리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { flameSprite } from '../pxfx.js';
import { stampLine, streak, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const BLOOD = ['#2a0408', '#a8141c', '#ff6a5a'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], ROCK = ['#14100c', '#6e6458', '#b8ac98'];
const METAL = ['#1a1a22', '#8a909a', '#e8ecf2'], LAVA = ['#3a0a04', '#e8501a', '#ffd060'], ICEC = ['#123056', '#78c4ff', '#eef9ff'];
const DUST = '#9a8060';

// 울퉁불퉁한 바위 하나 (가운데 (x, y) · 크기 s)
function rock(g, x, y, s, seed, a = 1, P = ROCK) {
  const o = []; for (let i = 0; i < 7; i++) { const an = seed + i * TAU / 7, j = 0.7 + rnd(seed * 3 + i) * 0.5; o.push([x + Math.cos(an) * s * j, y + Math.sin(an) * s * j * 0.8]); }
  FX.outl(g, o, P, a);
}
// 땅의 금: (x, y) 에서 an 쪽으로 len (아래위는 0.7배 · sim 과 같다)
function crackPts(x, y, an, len, seed, step = 5) {
  const o = [[x, y]]; let X = x, Y = y;
  for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); }
  return o;
}
function crack(g, pts, k, w, C, a) { const n = Math.min(pts.length, Math.max(2, R(pts.length * k))); stampLine(g, pts.slice(0, n), (q) => w * 0.5 * (1 - q * 0.8), C, a); } // 가는 금 (끝으로 갈수록 가늘게)
// 흙먼지 덩이 (디더로 녹는다)
function puff(g, x, y, r, col, a, seed = 0) { ditherShape(g, FX.discShape(x, y, r, r * 0.75, seed, 0.35), col, a, 1.6); }
// 쇠사슬 (손 → 끝) · 고리를 번갈아 세로 · 가로로
function chain(g, x1, y1, x2, y2, P = METAL, a = 1, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1), cs = (x2 - x1) / (L || 1), sn = (y2 - y1) / (L || 1);
  for (let d = 3, i = 0; d < L - 2; d += 4, i++) { const k = d / L, x = x1 + cs * d, y = y1 + sn * d + Math.sin(Math.PI * k) * sag;
    g.fillStyle = hexA(P[0], a); if (i % 2) g.fillRect(R(x - 2), R(y - 1), 4, 3); else g.fillRect(R(x - 1), R(y - 2), 3, 4);
    g.fillStyle = hexA(P[1], a); g.fillRect(R(x - (i % 2 ? 1 : 0)), R(y - (i % 2 ? 0 : 1)), i % 2 ? 2 : 1, i % 2 ? 1 : 2);
    if (i % 3 === 0) { g.fillStyle = hexA(P[2], a); g.fillRect(R(x), R(y - 1), 1, 1); } }
}
const handAt = (w) => { const p = w.player; return [p.x + (p.dir || 1) * 5, p.y - 8]; };
// 진짜 도끼 그림 (돌아간 각 rot · 크기 sc)
function axeImg(g, name, x, y, rot, sc = 1, a = 1) {
  const img = sprite(name); if (!img) return;
  g.save(); g.globalAlpha *= a; g.translate(R(x), R(y)); g.rotate(rot); g.drawImage(img, -img.width * sc / 2, -img.height * sc / 2, img.width * sc, img.height * sc); g.restore();
}
// 핏방울 하나 (떨어지는 쪽이 둥근 눈물 모양)
function drop(g, x, y, an, s, a = 1) {
  const c = Math.cos(an), sn = Math.sin(an), nx = -sn, ny = c;
  FX.outl(g, [[x + c * s * 1.4, y + sn * s * 1.4], [x + nx * s, y + ny * s], [x - c * s * 1.6, y - sn * s * 1.6], [x - nx * s, y - ny * s]], BLOOD, a);
}
// 핏빛 칼날 (반달 · an 쪽으로 볼록 · 날 방향 tan)
function bladeArc(g, x, y, an, L, th, a) {
  const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8, b = an - 0.9 + 1.8 * k, r = L; pts.push([x + Math.cos(b) * r * 0.5 - Math.cos(an) * r * 0.35, y + (Math.sin(b) * r * 0.5 - Math.sin(an) * r * 0.35) * 0.8]); }
  const inner = pts.map(([px, py], i) => { const k = Math.sin(Math.PI * i / 8); return [px - Math.cos(an) * th * k, py - Math.sin(an) * th * k * 0.8]; }).reverse();
  FX.outl(g, pts.concat(inner), BLOOD, a);
  for (let i = 2; i < 7; i++) FX.px(g, pts[i][0], pts[i][1], hexA('#ffd0c8', a));
}

export const OrcFxMethods = {
  // ── 탄 ──
  hp_harpoon(pr) { // 작살: 손에서 쇠사슬이 따라간다 (작살 그림은 원래 것)
    const g = this.g, [hx, hy] = handAt(this.world); chain(g, hx, hy, pr.x, pr.y, METAL, 1, 2);
    if (pr.hst >= 2 && Math.random() < 0.25) this.parts.push({ x: pr.x, y: pr.y, vx: 0, vy: 10, t: 0.3, max: 0.3, color: BLOOD[1], g: 120, size: 1 });
    return false;
  },
  hp_orcAxe(pr) { // 오크 도끼: 진짜 도끼 그림 · 단계에 피 · 바람 결
    const g = this.g, big = pr.skind === 'bigaxe', sc = (big ? 2 : 1) * (pr.giant || 1), spin = pr.spin || this.world.t * 18;
    if (pr.hst >= 2) { const an = Math.atan2(pr.vy, pr.vx); for (const s of [1, -1]) streak(g, pr.x - Math.cos(an) * 6 * sc - Math.sin(an) * s * 4 * sc, pr.y - Math.sin(an) * 6 * sc + Math.cos(an) * s * 4 * sc, an, 8 + 6 * sc, '#e8e0d4', 0.4); }
    axeImg(g, big ? 'weapon_double_axe' : 'weapon_throwing_axe', pr.x, pr.y, big ? spin * 0.6 : spin, sc);
    if (pr.hst >= 2 && Math.random() < 0.4) this.parts.push({ x: pr.x + (Math.random() - 0.5) * 8 * sc, y: pr.y, vx: (Math.random() - 0.5) * 40, vy: -10, t: 0.4, max: 0.4, color: BLOOD[Math.random() < 0.3 ? 2 : 1], g: 220, size: 1 });
  },

  // ── 피의 회전 ──
  fin_bloodDrop(g, f, A, u, w, ground) {
    const k = cl(A / f.ft);
    if (ground) { if (k >= 1) ditherShape(g, FX.discShape(f.x2, f.y2, 6, 3.5, f.x2, 0.5), BLOOD[1], 0.7 * (1 - cl((A - f.ft) / 0.5)), 1.3); return; }
    if (k >= 1) { this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2 - 2, BLOOD, 6, 70, 30)); return; }
    const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 18, an = Math.atan2(f.y2 - f.y - 18 * Math.PI * Math.cos(Math.PI * k), f.x2 - f.x);
    drop(g, x, y, an, 2.2);
  },
  fin_bloodPool(g, f, A, u, w, ground) {
    if (!ground) return; const a = cl(A / 0.15) * (1 - cl((A - f.max + 0.8) / 0.8));
    ditherShape(g, FX.discShape(f.x, f.y, f.r, f.r * 0.55, f.seed, 0.5), BLOOD[1], 0.6 * a, 1.3);
    ditherShape(g, FX.discShape(f.x - 1, f.y - 1, f.r * 0.35, f.r * 0.2, f.seed + 1, 0.4), BLOOD[2], 0.35 * a, 1.1);
  },
  fin_bloodDrink(g, f, A, u, w, ground) { // 벤 적에게서 핏방울이 내게 빨려 온다
    if (ground) return; const p = w.player;
    this.finOnce(f, 'd', () => { for (let i = 0; i < f.n * 4; i++) { const an = Math.random() * TAU, d = 34 + Math.random() * 20, t = 0.35 + Math.random() * 0.15; this.parts.push({ x: p.x + Math.cos(an) * d, y: p.y - 6 + Math.sin(an) * d * 0.6, vx: -Math.cos(an) * d / t, vy: -Math.sin(an) * d * 0.6 / t, t, max: t, color: i % 3 ? BLOOD[1] : BLOOD[2], g: 0, size: i % 4 ? 1 : 2, glow: i % 3 === 0 }); } });
  },
  fin_bloodStorm(g, f, A, u, w, ground) { // 핏빛 칼날이 소용돌이치며 사방으로 날아간다
    const k = cl(A / (f.max * 0.8)), a = 1 - cl((A - f.max * 0.7) / (f.max * 0.3));
    for (let i = 0; i < f.n; i++) { const b = f.a0 + i * TAU / f.n + (f.straight ? 0 : ease(k) * 1.4), d = 10 + f.R * ease(k), x = f.x + Math.cos(b) * d, y = f.y - 6 + Math.sin(b) * d * 0.62;
      if (ground) { if (k > 0.2) ditherShape(g, FX.discShape(x, f.y + Math.sin(b) * d * 0.62, 3, 1.6, i, 0.6), BLOOD[1], 0.4 * a, 1.2); continue; }
      const tan = f.straight ? b : b + 0.6; // 칼날은 나는 쪽으로 볼록
      for (let j = 1; j <= 3; j++) { const bb = b - (f.straight ? 0 : j * 0.08), dd = d - j * 7; FX.px(g, f.x + Math.cos(bb) * dd, f.y - 6 + Math.sin(bb) * dd * 0.62, hexA(BLOOD[1], 0.5 * a * (1 - j / 4)), 2); }
      bladeArc(g, x, y, tan, 18, 5, a); }
    if (!ground) this.finOnce(f, 's', () => { sfx('heavySwing', { vol: 0.7, rate: 0.8 }); this.finChips(f.x, f.y - 4, BLOOD, 16, 140, 40); });
  },

  // ── 땅 · 바위 ──
  fin_dirtTrail(g, f, A, u, w, ground) { // 돌진한 길: 파인 자국 둘 · 튄 흙
    const a = 1 - cl((A - f.max + 0.5) / 0.5), c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, L = f.len * cl(A / 0.18);
    if (ground) { for (const sd of [1, -1]) for (let d = 0; d <= L; d += 1.5) { if (rnd(d * 3 + sd) < 0.3) continue; const x = f.x + c * d + nx * sd * 3, y = f.y + 3 + s * d * 0.7 + ny * sd * 2 + (rnd(d + sd) - 0.5); FX.px(g, x, y, hexA(rnd(d + sd * 5) < 0.3 ? '#6a4a2c' : '#2a1c10', 0.55 * a * (0.5 + 0.5 * d / L))); }
      for (let d = 10; d < L; d += 14) puff(g, f.x + c * d + nx * (rnd(d) - 0.5) * 14, f.y + 3 + s * d * 0.7, 3, EARTH[1], 0.4 * a, d); return; }
    if (A < 0.3) for (let d = 0; d < L; d += 12) if (Math.random() < 0.15) this.parts.push({ x: f.x + c * d, y: f.y + s * d * 0.7, vx: nx * (Math.random() < 0.5 ? 1 : -1) * 40, vy: -40 - Math.random() * 30, t: 0.4, max: 0.4, color: Math.random() < 0.5 ? EARTH[1] : EARTH[2], g: 300, size: 2, chunk: true });
  },
  fin_groundCrack(g, f, A, u, w, ground) { // 땅의 금 (얼음이면 푸른 결 · 넓으면 바위 테)
    const t = A - (f.at || 0); if (t < 0) return;
    f.pts ||= crackPts(f.x, f.y, f.a, f.len, f.seed || 1);
    const k = ease(cl(t / 0.14)), a = 1 - cl((A - f.max + 0.5) / 0.5), C = f.ice ? ['#1a3a5a', '#78b4e0', '#eef9ff'] : ['#0a0604', '#2a1c10', '#6a4a2c'];
    if (ground) { crack(g, f.pts, k, f.wide ? 3 : 1.8, C, a);
      if (f.wide) for (let i = 2; i < f.pts.length * k; i += 3) rock(g, f.pts[i][0] + (i % 2 ? 4 : -4), f.pts[i][1] + 1, 1.8, i + f.seed, a);
      return; }
    this.finOnce(f, 's', () => { const e = f.pts[f.pts.length - 1]; this.finChips(e[0], e[1], f.ice ? ICEC : EARTH, 5, 60, 40); });
    if (f.ice && k >= 1) for (let i = 4; i < f.pts.length; i += 7) { const [x, y] = f.pts[i], h = 4 + rnd(i) * 3; FX.outl(g, [[x - 2, y], [x, y - h * a], [x + 2, y]], ICEC, a); }
  },
  fin_bigSlam(g, f, A, u, w, ground) { // 크게 내려찍기: 꺼진 땅 · 사방 금 · 튀는 바위 · 흙먼지 덩이
    const P = f.pal === 'blood' ? BLOOD : EARTH, a = 1 - cl((A - f.max + 0.4) / 0.4), k = ease(cl(A / 0.15));
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, f.r * (P === BLOOD ? 0.3 : 0.55) * k, f.r * (P === BLOOD ? 0.18 : 0.32) * k, f.seed, 0.4), '#1a120a', 0.55 * a, 1.5);
      if (P === BLOOD) for (let i = 0; i < 9; i++) { const an = f.seed + i * 0.7, d = f.r * 0.7 * k * (0.4 + rnd(i) * 0.6); ditherShape(g, FX.discShape(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, 3 + rnd(i) * 2, 1.6, i, 0.6), BLOOD[1], 0.55 * a, 1.1); }
      f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y, f.seed + 0.4 + i * TAU / 5 + (rnd(i) - 0.5) * 0.5, f.r * (0.35 + rnd(i * 5) * 0.25), f.seed + i));
      for (const c of f.cr) crack(g, c, k, 2, ['#0a0604', '#2a1c10', P[1]], a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y, P === BLOOD ? BLOOD : ROCK, 22, 170, 70); this.addDecal?.('crater', f.x, f.y + 2, f.r * 0.3, 4); });
    if (P === BLOOD) { this.finOnce(f, 'b', () => this.parts.push(...Array.from({ length: 24 }, (_, i) => { const an = i * TAU / 24 + rnd(i) * 0.3, v = 80 + rnd(i * 3) * 120; return { x: f.x, y: f.y - 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 40, t: 0.45, max: 0.45, color: i % 3 ? BLOOD[1] : BLOOD[2], g: 260, size: 2, floor: f.y + Math.sin(an) * 14 }; }))); return; }
    for (let i = 0; i < 9; i++) { const an = f.seed + i * 0.7, d = f.r * (0.3 + 0.7 * ease(cl(A / 0.5))) * (0.7 + rnd(i) * 0.5); puff(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55 - 4 - A * 10, 6 + 6 * cl(A / 0.4), P === BLOOD ? '#7a2020' : DUST, 0.5 * a * (1 - cl(A / f.max)), i); }
  },
  fin_rockArc(g, f, A, u, w, ground) { // 바위가 포물선으로 날아가 떨어진다
    const k = cl(A / f.ft), s = f.big ? 4.5 : 3;
    if (ground) { if (k < 1) ditherShape(g, FX.discShape(f.x2, f.y2, s * 1.2 * k, s * 0.6 * k, 0, 0), '#000000', 0.25, 1.2); else ditherShape(g, FX.discShape(f.x2, f.y2 + 1, s * 1.6, s * 0.8, f.x2, 0.5), '#2a1c10', 0.5 * (1 - cl((A - f.ft) / 0.6)), 1.3); return; }
    if (k >= 1) { this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2, ROCK, f.big ? 10 : 6, 90, 40); if (f.big) sfx('crack', { vol: 0.4, rate: 1.3 }); }); return; }
    const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * (f.big ? 44 : 26);
    rock(g, x, y, s, f.x + A * 9, 1);
  },
  fin_stoneSpike(g, f, A, u, w, ground) { // 땅에서 솟는 돌가시
    const t = A - f.at; if (t < 0) { if (ground) ditherShape(g, FX.discShape(f.x, f.y, 6 * cl(A / f.at + 0.3), 3, f.x, 0.5), '#2a1c10', 0.5, 1.2); return; }
    const up = ease(cl(t / 0.08)), down = cl((t - 0.7) / 0.3), h = f.h * up * (1 - down), w2 = 4 + f.h * 0.12;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 1, w2 * 1.6, w2 * 0.7, f.x, 0.5), '#1a120a', 0.6 * (1 - down), 1.3); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y, ROCK, 6, 70, 50); });
    if (h < 1) return; const sd = rnd(f.x * 1.7 + f.y), tilt = (sd - 0.5) * 0.5, tx = f.x + Math.sin(tilt) * h, ty = f.y - h;
    // 깨진 돌 조각: 들쭉날쭉한 옆면 · 한쪽 밝은 면 · 쪼개진 끝
    const L = [[f.x - w2, f.y + 1], [f.x - w2 * 0.9, f.y - h * 0.3], [f.x - w2 * 0.45, f.y - h * 0.42], [f.x - w2 * 0.55, f.y - h * 0.7], [tx - 1, ty + 2], [tx, ty]];
    const Rr = [[tx + 1.5, ty + 3], [f.x + w2 * 0.35, f.y - h * 0.62], [f.x + w2 * 0.7, f.y - h * 0.45], [f.x + w2 * 0.6, f.y - h * 0.2], [f.x + w2, f.y + 1]];
    FX.outl(g, L.concat(Rr), ROCK, 1, false);
    FX.poly(g, [[tx, ty], [f.x - w2 * 0.55, f.y - h * 0.7], [f.x - w2 * 0.45, f.y - h * 0.42], [f.x - w2 * 0.1, f.y + 1], [f.x + w2 * 0.1, f.y - h * 0.5]], hexA(ROCK[2], 0.8)); // 빛 받는 면
    g.fillStyle = hexA(ROCK[0], 0.8); for (let k = 0.2; k < 0.75; k += 0.18) g.fillRect(R(lerp(f.x + w2 * 0.2, tx + 1, k)), R(lerp(f.y, ty, k)), 1, 2); // 금
  },
  fin_boulderRise(g, f, A, u, w, ground) { // 앞에 바위가 솟았다가 내려쳐 부서진다
    if (A >= f.at) return; const up = ease(cl(A / 0.2)), s = 13 * up, y = f.y - s * 0.6;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 2, 16 * up, 7 * up, f.seed, 0.4), '#1a120a', 0.6, 1.3); return; }
    this.finOnce(f, 'u', () => { this.finChips(f.x, f.y, ROCK, 10, 80, 60); sfx('crack', { vol: 0.6, rate: 0.9 }); });
    const shake = A > f.at - 0.12 ? (Math.random() - 0.5) * 2 : 0;
    rock(g, f.x + shake, y, s, f.seed, 1); rock(g, f.x - 7 + shake, y + 4, s * 0.45, f.seed + 2, 1); rock(g, f.x + 8 + shake, y + 3, s * 0.4, f.seed + 4, 1);
  },
  fin_rockBlast(g, f, A, u, w, ground) { // 부서진 바위가 부채꼴로 날아간다
    const k = ease(cl(A / 0.45)), a = 1 - cl((A - f.max + 0.25) / 0.25);
    for (let i = 0; i < 18; i++) { const b = f.a + (rnd(f.seed + i) - 0.5) * f.arc, d = f.len * (0.35 + rnd(i * 3) * 0.65) * k, x = f.x + Math.cos(b) * d, y = f.y + Math.sin(b) * d * 0.7;
      if (ground) { if (i % 3 === 0) { const pts = []; for (let dd = 8; dd < d; dd += 4) pts.push([f.x + Math.cos(b) * dd, f.y + 2 + Math.sin(b) * dd * 0.7]); if (pts.length > 1) stampLine(g, pts, () => 0.8, ['#1a120a', '#3e2a18', '#6a4a2c'], 0.5 * a); } continue; }
      rock(g, x, y - Math.sin(Math.PI * k) * 10 * rnd(i), 2 + rnd(i * 7) * 4, f.seed + i + A * 6, a); }
    if (!ground) for (let i = 0; i < 4; i++) puff(g, f.x + Math.cos(f.a) * 20 * (i + 1) * k, f.y - 6 + Math.sin(f.a) * 14 * (i + 1) * k, 7 + i * 2, DUST, 0.35 * a * (1 - k * 0.6), i);
  },
  fin_stomp(g, f, A, u, w, ground) { // 발 구르기: 흙먼지 덩이가 들쭉날쭉 퍼지고 자갈이 튄다 (피면 붉은 김 · 쇠면 불똥)
    const P = f.pal === 'blood' ? BLOOD : f.pal === 'metal' ? METAL : EARTH, k = ease(cl(A / 0.35)), a = 1 - cl((A - f.max * 0.4) / (f.max * 0.6));
    if (ground) { if (f.pal !== 'blood') { f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y, i * 1.3 + (f.x % 3), f.r * 0.45, i + f.x)); for (const c of f.cr) crack(g, c, k, 1.2, ['#0a0604', '#2a1c10', P[1]], a); } return; }
    this.finOnce(f, 's', () => { sfx(f.pal === 'metal' ? 'hitArmor' : 'step', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y, f.pal === 'metal' ? ['#3a1a04', '#ffb040', '#fff0a0'] : P === BLOOD ? BLOOD : ROCK, f.big ? 16 : 10, 120, 50, f.pal === 'metal'); });
    if (P === BLOOD) { this.finOnce(f, 'b', () => { for (let i = 0; i < 16; i++) { const an = i * TAU / 16, v = f.r * (1.6 + rnd(i) * 1.4); this.parts.push({ x: f.x, y: f.y - 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, t: 0.4, max: 0.4, color: i % 3 ? BLOOD[1] : '#ff9a8a', g: 240, size: i % 2 + 1, floor: f.y + Math.sin(an) * 10 }); } }); return; }
    const n = f.big ? 14 : 10; for (let i = 0; i < n; i++) { const an = i * TAU / n + rnd(i + f.x) * 0.4, d = f.r * k * (0.75 + rnd(i * 3) * 0.35);
      puff(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 - 2 - k * 3, 2 + rnd(i) * 2 + k * 1.5, P === BLOOD ? '#8a2a24' : f.pal === 'metal' ? '#a8a8b0' : DUST, 0.5 * a, i); }
  },
  fin_stoneSkin(g, f, A, u, w, ground) { // 바위 피부: 몸 앞쪽에 돌 판 · 이따금 돌가루
    if (ground) return; const p = w.player, a = cl(A / 0.2) * (1 - cl((A - f.max + 0.3) / 0.3)), d = p.dir || 1;
    const plates = [[-4, -11, 1.8], [4, -10, 1.8], [-3, -2, 1.5], [3, -2, 1.5]];
    for (let i = 0; i < plates.length; i++) { const [ox, oy, s] = plates[i]; rock(g, p.x + ox * d, p.y + oy + Math.sin(A * 3 + i) * 0.3, s, i * 2.3, 0.85 * a); }
    if (Math.random() < 0.08) this.parts.push({ x: p.x + (Math.random() - 0.5) * 10, y: p.y - 8, vx: 0, vy: 10, t: 0.4, max: 0.4, color: ROCK[1], g: 200, size: 1 });
  },
  fin_crater(g, f, A, u, w, ground) { // 꺼진 땅
    if (!ground) return; const k = ease(cl(A / 0.15)), a = 1 - cl((A - f.max + 0.6) / 0.6);
    ditherShape(g, FX.discShape(f.x, f.y, f.r * k, f.r * 0.55 * k, f.seed, 0.3), '#14100a', 0.32 * a, 1.3);
    for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, j = 0.9 + rnd(i) * 0.2; rock(g, f.x + Math.cos(an) * f.r * k * j, f.y + Math.sin(an) * f.r * 0.55 * k * j, 2 + rnd(i * 3) * 2, i + f.seed, a); }
  },
  fin_hopArc(g, f, A, u, w, ground) { // 한 번 더 뛰기: 떠난 자리 흙먼지 + 내 잔상
    if (ground) return; this.finOnce(f, 'g', () => { this.fx.push({ k: 'ghost', x: f.x, y: f.y, t: 0.25, max: 0.25, dir: f.x2 > f.x ? 1 : -1 }); this.finChips(f.x, f.y, EARTH, 6, 60, 40); });
    puff(g, f.x, f.y - 2 - A * 12, 5 + A * 10, DUST, 0.5 * (1 - cl(A / f.max)), 3);
  },
  fin_meteorLand(g, f, A, u, w, ground) { // 운석 착지: 떨어지는 동안 땅에 그림자 · 불꼬리 → 땅이 깨지고 불혀
    const t = A - f.at;
    if (t < 0) { const k = cl(A / f.at);
      if (ground) { ditherShape(g, FX.discShape(f.x, f.y, 6 + 18 * k, 3 + 10 * k, f.seed, 0.3), '#000000', 0.3 + 0.2 * k, 1.3); return; }
      if (k > 0.55) { const kk = (k - 0.55) / 0.45, y = f.y - 90 * (1 - kk); for (let i = 0; i < 5; i++) puff(g, f.x + (rnd(i) - 0.5) * 6, y - 10 - i * 9, 6 - i, i < 2 ? '#ffb040' : '#7a3a1a', 0.55 * kk * (1 - i / 6), i); }
      return; }
    const a = 1 - cl((t - f.max + f.at + 0.6) / 0.6);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, 34, 19, f.seed, 0.35), '#140c06', 0.6 * a, 1.6);
      f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y, f.seed + i * TAU / 7, 34 + rnd(i) * 20, i + f.seed));
      for (const c of f.cr) crack(g, c, ease(cl(t / 0.12)), 2.2, ['#0a0604', '#7a2a0a', '#ffb040'], a);
      for (let i = 0; i < 14; i++) { const an = f.seed + i * TAU / 14; rock(g, f.x + Math.cos(an) * 34, f.y + Math.sin(an) * 19, 2.5 + rnd(i) * 2, i, a); } return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, ROCK, 26, 200, 80); this.finChips(f.x, f.y, LAVA, 14, 140, 60, true); });
    for (let i = 0; i < 7; i++) { const an = f.seed + i * 0.9, d = 14 + rnd(i) * 16, img = flameSprite(8 + rnd(i) * 4, (A * 12 + i) | 0); if (img && t < 0.9) { g.globalAlpha = (1 - cl(t / 0.9)); g.drawImage(img, R(f.x + Math.cos(an) * d - img.width / 2), R(f.y + Math.sin(an) * d * 0.55 - img.height + 2)); g.globalAlpha = 1; } }
    for (let i = 0; i < 8; i++) { const an = i * 0.8 + f.seed, d = 20 + 40 * ease(cl(t / 0.6)); puff(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55 - 6 - t * 12, 8 + t * 8, DUST, 0.45 * a * (1 - cl(t / 1.2)), i); }
  },

  // ── 작살 ──
  fin_chainReel2(g, f, A, u, w, ground) { // 맞은 적마다 사슬이 팽팽히 감긴다
    if (ground) return; const [hx, hy] = handAt(w), a = 1 - cl((A - f.max + 0.1) / 0.1);
    for (const id of f.ids) { const e = enemyAt(w, id); if (e) chain(g, hx, hy, e.x, e.y - 6, METAL, a, 0); }
  },
  fin_barbHit(g, f, A, u, w, ground) { // 미늘이 박힌다: 피 튐 + 쇠 반짝
    if (ground) return; this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, BLOOD, 12, 120, 40); sfx('hitArmor', { vol: 0.6, rate: 1.4 }); });
    FX.glint(g, f.x, f.y, 6 * (1 - cl(A / 0.25)), '#e8ecf2', 1);
  },
  fin_swingFoe(g, f, A, u, w, ground) { // 끌어온 적을 사슬째 한 바퀴 휘두른다 (지나간 길에 바람 결)
    if (ground) return; const e = enemyAt(w, f.id), [hx, hy] = handAt(w); if (!e) return;
    chain(g, hx, hy, e.x, e.y - 6, METAL, 1, 0);
    const k = cl(A / f.max); for (let j = 1; j <= 6; j++) { const an = f.a0 + (k - j * 0.04) * TAU; if (k - j * 0.04 < 0) break; const x = f.x + Math.cos(an) * f.R, y = f.y + Math.sin(an) * f.R * 0.7 - 6; streak(g, x, y, an + Math.PI / 2, 6, '#e8e0d4', 0.5 * (1 - j / 7)); }
  },

  // ── 전투 함성 ──
  fin_shoutWave(g, f, A, u, w, ground) { // 함성의 소리 결: 끊긴 짧은 활 세 겹이 퍼진다 (점으로 찍은 결)
    if (ground) return; this.finOnce(f, 's', () => sfx('reaction', { vol: 0.8, rate: 0.6 }));
    for (let L = 0; L < 3; L++) { const k = cl((A - L * 0.1) / 0.45); if (k <= 0 || k >= 1) continue; const r = 12 + f.r * ease(k), a = 1 - k;
      for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + L * 0.6 + 0.3, arc = 0.55 * (1 - k * 0.3);
        for (let j = 0; j <= 10; j++) { const b = an - arc / 2 + arc * j / 10, th = j === 0 || j === 10 ? 1 : 2; for (let q = 0; q < th; q++) { const rr = r - q; FX.px(g, f.x + Math.cos(b) * rr, f.y - 8 + Math.sin(b) * rr * 0.62, hexA(q ? '#c89a50' : '#fff0c8', a * (j % 3 === 2 ? 0.5 : 0.9))); } } } }
  },
  fin_fearMark(g, f, A, u, w, ground) { // 겁에 질린 적: 머리 위 떨리는 땀방울 셋
    if (ground) return; const e = enemyAt(w, f.id); if (!e) return; const a = 1 - cl((A - f.max + 0.3) / 0.3);
    for (let i = 0; i < 3; i++) { const x = e.x - 5 + i * 5 + Math.sin(A * 40 + i) * 0.8, y = e.y - (e.r || 8) - 14 - (i === 1 ? 3 : 0); FX.outl(g, [[x, y - 3], [x + 2, y + 1], [x, y + 2], [x - 2, y + 1]], ['#140a24', '#8a6ac8', '#e8dcff'], a); }
  },
  fin_drumBeat(g, f, A, u, w, ground) { // 북소리: 땅이 둥 울려 흙이 튀어 오른다
    const k = ease(cl(A / 0.3)), a = 1 - cl(A / f.max);
    if (ground) { for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + f.k * 0.3, d = f.r * k * (0.85 + rnd(i + f.k * 9) * 0.3); FX.px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6, hexA(EARTH[0], 0.8 * a), 2); } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.5 + f.k * 0.08 }); for (let i = 0; i < 10; i++) { const an = Math.random() * TAU, d = Math.random() * f.r; this.parts.push({ x: f.x + Math.cos(an) * d, y: f.y + Math.sin(an) * d * 0.6, vx: 0, vy: -50 - Math.random() * 40, t: 0.4, max: 0.4, color: EARTH[1 + (i % 2)], g: 300, size: 2, chunk: true, floor: f.y + Math.sin(an) * d * 0.6 }); } });
  },
  fin_warGhost(g, f, A, u, w, ground) { // 붉은 혼 전사: 내 모습이 붉게 비쳐 바깥으로 돌격한다
    const t = A - f.at; if (t < 0 || ground) return; const k = ease(cl(t / 0.5)), a = 0.85 * (1 - cl((t - 0.5) / 0.4));
    const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, 'run') : null; if (!fs?.length) return;
    const flip = Math.cos(f.a) < 0, img = sprite(fs[((t * 14) | 0) % fs.length], 'brightness(0.7) sepia(1) saturate(7) hue-rotate(-25deg)', false, flip); if (!img) return;
    for (let j = 3; j >= 0; j--) { const kk = Math.max(0, k - j * 0.06), x = f.x + Math.cos(f.a) * f.len * kk, y = f.y + Math.sin(f.a) * f.len * kk * 0.7;
      g.globalAlpha = a * (j ? 0.25 * (1 - j / 4) : 1); g.drawImage(img, R(x - img.width / 2), R(y - img.height + 2)); }
    g.globalAlpha = 1;
    if (Math.random() < 0.5) this.parts.push({ x: f.x + Math.cos(f.a) * f.len * k, y: f.y + Math.sin(f.a) * f.len * k * 0.7 - 8, vx: 0, vy: -20, t: 0.4, max: 0.4, color: '#ff5a3a', g: -20, glow: true, size: 1 });
  },

  // ── 광전사화 ──
  fin_rageSteam(g, f, A, u, w, ground) { // 붉은 김이 몸에서 솟는다
    if (ground) return; const p = w.player; if (A > f.max - 0.2) return;
    if (Math.random() < 0.35) this.parts.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y - 4 - Math.random() * 10, vx: (Math.random() - 0.5) * 8, vy: -22 - Math.random() * 14, t: 0.6, max: 0.6, color: Math.random() < 0.3 ? '#ff8a6a' : '#c42a20', g: -10, size: Math.random() < 0.3 ? 2 : 1 });
  },
  fin_bloodPulse(g, f, A, u, w, ground) { // 피의 맥동: 핏방울이 사방으로 튄다
    if (ground) return; this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.3, rate: 1.2 }); for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + Math.random() * 0.3, v = f.r * (2 + Math.random()); this.parts.push({ x: f.x, y: f.y - 8, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 30, t: 0.35, max: 0.35, color: i % 3 ? BLOOD[1] : BLOOD[2], g: 200, size: 2, floor: f.y + Math.sin(an) * 10 }); } });
  },

  // ── 대지 쪼개기 ──
  fin_lavaSeam(g, f, A, u, w, ground) { // 틈이 용암으로 붉게 남는다
    f.pts ||= (() => { const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); return crackPts(f.x, f.y, Math.atan2((f.y2 - f.y) / 0.7, f.x2 - f.x), L, f.seed || 1, 6); })();
    const a = cl(A / 0.2) * (1 - cl((A - f.max + 0.6) / 0.6));
    if (ground) { const fl = 0.75 + 0.25 * Math.sin(A * 9); stampLine(g, f.pts, (q) => 2.6 - Math.abs(q - 0.5) * 2, ['#1a0604', LAVA[1], LAVA[2]], a * fl); return; }
    if (Math.random() < 0.3) { const q = f.pts[(Math.random() * f.pts.length) | 0]; this.parts.push({ x: q[0], y: q[1], vx: (Math.random() - 0.5) * 10, vy: -20 - Math.random() * 20, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? LAVA[1] : LAVA[2], g: -10, glow: true, size: 1 }); }
  },
  fin_chasm(g, f, A, u, w, ground) { // 대지 가르기: 금 → 땅이 벌어져 검은 틈 → 쾅 닫힌다
    f.pts ||= (() => { const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); return crackPts(f.x, f.y, Math.atan2((f.y2 - f.y) / 0.7, f.x2 - f.x), L, f.seed || 1, 6); })();
    const t = A - f.at, open = t < 0 ? 0 : t < f.hold ? ease(cl(t / 0.18)) * (1 - cl((t - f.hold + 0.08) / 0.08)) : 0, a = 1 - cl((A - f.max + 0.4) / 0.4);
    const n = f.pts.length, side = (s, wd) => f.pts.map(([x, y], i) => { const k = Math.sin(Math.PI * i / (n - 1)) ** 0.6; return [x, y + s * wd * k]; });
    if (ground) {
      if (t < 0) { crack(g, f.pts, cl(A / f.at), 1.5, ['#0a0604', '#2a1c10', '#6a4a2c'], 1); return; }
      if (open > 0) { const W = 12 * open, top = side(-1, W), bot = side(1, W).reverse();
        FX.outl(g, top.concat(bot), ['#3a2a18', '#000000', '#000000'], 1, false);
        stampLine(g, top, () => 2, ['#1a120a', '#6a4a2c', '#b08a5a'], 1); stampLine(g, side(1, W), () => 2, ['#1a120a', '#5a3c22', '#8a6438'], 1);
        for (let i = 1; i < n - 1; i += 2) FX.px(g, f.pts[i][0], f.pts[i][1], hexA('#ff6a2a', 0.5 * open), 2); // 깊은 곳의 붉은 빛
      } else { stampLine(g, f.pts, () => 2.4, ['#0a0604', '#2a1c10', '#8a6438'], a); for (let i = 1; i < n; i += 3) rock(g, f.pts[i][0] + (i % 2 ? 3 : -3), f.pts[i][1] + (i % 2 ? -3 : 3), 2.2, i, a); }
      return; }
    if (t >= 0) this.finOnce(f, 'o', () => { sfx('crack', { vol: 0.9, rate: 0.5 }); for (let i = 0; i < n; i += 2) this.finChips(f.pts[i][0], f.pts[i][1], ROCK, 2, 60, 50); });
    if (t >= f.hold) { this.finOnce(f, 'c', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); for (let i = 0; i < n; i += 2) this.finChips(f.pts[i][0], f.pts[i][1], ROCK, 3, 90, 60); });
      const k = cl((t - f.hold) / 0.6); for (let i = 0; i < n; i += 3) puff(g, f.pts[i][0], f.pts[i][1] - 4 - k * 10, 5 + k * 8, DUST, 0.5 * (1 - k), i); }
  },

  // ── 도끼 ──
  fin_scrape(g, f, A, u, w, ground) { // 큰 도끼가 땅을 긁은 자국 (짧게 · 촘촘히 이어져 한 줄이 된다)
    if (!ground) return; const a = 1 - cl((A - f.max + 0.5) / 0.5), c = Math.cos(f.a), s = Math.sin(f.a);
    for (let i = -3; i <= 3; i++) FX.px(g, f.x + c * i, f.y + s * i * 0.7 + (i & 1 ? 0.5 : 0), hexA(i % 3 ? '#2a1c10' : '#6a4a2c', 0.6 * a));
  },
  fin_axeChop(g, f, A, u, w, ground) { // 도끼가 떨어져 땅에 박힌다 (거인이면 하늘에서 세로로)
    const fall = f.big ? 0.3 : 0.15, t = A - fall, sc = f.big ? 3.4 : 2, a = 1 - cl((A - f.max + 0.3) / 0.3);
    if (ground) { if (t >= 0) { ditherShape(g, FX.discShape(f.x, f.y + 1, 8 * sc / 2, 3.5 * sc / 2, f.seed, 0.4), '#1a120a', 0.6 * a, 1.3);
      f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y, f.seed + i * 1.6, 14 * sc, i + f.seed)); for (const c of f.cr) crack(g, c, ease(cl(t / 0.1)), 1.4, ['#0a0604', '#2a1c10', '#6a4a2c'], a); }
      else ditherShape(g, FX.discShape(f.x, f.y, 6 * sc * cl(A / fall), 3 * sc * cl(A / fall), 0, 0), '#000000', 0.3, 1.2); return; }
    if (t < 0) { const k = A / fall; axeImg(g, 'weapon_double_axe', f.x, f.y - 12 * sc - 80 * (1 - k) * (f.big ? 1.5 : 0.4), -Math.PI / 2 * 0 + (1 - k) * 4, sc); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, ROCK, f.big ? 20 : 10, 120, 60); sfx('hitHeavy', { vol: 0.8, rate: f.big ? 0.5 : 0.8 }); });
    g.save(); g.beginPath(); g.rect(f.x - 40 * sc, f.y - 60 * sc, 80 * sc, 60 * sc + 1); g.clip(); // 땅 밑은 안 보인다
    axeImg(g, 'weapon_double_axe', f.x, f.y - 5 * sc + (t < 0.05 ? -2 : 0), 0, sc, a); g.restore();
  },
  fin_axeReturn(g, f, A, u, w, ground) { // 박힌 도끼가 뽑혀 손으로 돌아온다
    if (ground) return; const p = w.player, k = cl(A / f.ft); this.finOnce(f, 'u', () => this.finChips(f.x, f.y, ROCK, 6, 60, 50));
    axeImg(g, 'weapon_double_axe', lerp(f.x, p.x, k), lerp(f.y - 10, p.y - 8, k), A * 20, (f.big ? 3.4 : 2) * (1 - k * 0.5), 1 - cl((k - 0.85) / 0.15));
  },
  fin_slashMark(g, f, A, u, w, ground) { // 회전 도끼가 지나간 칼자국 (허공에 잠깐 · 땅에 핏자국)
    const a = 1 - cl(A / f.max);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 4, 4, 1.5, f.x, 0.6), BLOOD[1], 0.4 * a, 1.2); return; }
    ditherShape(g, FX.crescPts(f.x, f.y - 6, f.a + Math.PI / 2, 9, 2.5, 1.6, 0.6), BLOOD[1], 0.8 * a, 1.5);
  },
  fin_axeFly(g, f, A, u, w, ground) { // 도는 도끼가 날아간다 (back 이면 손으로 돌아온다)
    if (ground) return; const p = w.player, sc = f.big || 1, k1 = cl(A / f.ft), tx = f.x2 ?? p.x, ty = f.y2 ?? p.y - 8; let x, y;
    if (k1 < 1) { x = lerp(f.x, tx, k1); y = lerp(f.y, ty, k1); }
    else if (f.back) { const k = cl((A - f.ft) / f.ft); if (k >= 1) return; x = lerp(tx, p.x, k); y = lerp(ty, p.y - 8, k); }
    else return;
    axeImg(g, 'weapon_throwing_axe', x, y, A * 22, sc);
    if (Math.random() < 0.3) this.parts.push({ x, y, vx: 0, vy: 0, t: 0.18, max: 0.18, color: '#e8e0d4', g: 0 });
  },
  fin_grindDisc(g, f, A, u, w, ground) { // 피의 원반: 커진 도끼가 한 자리에서 갈아 댄다 · 불똥 · 피
    const a = 1 - cl((A - f.max + 0.15) / 0.15);
    if (ground) { for (let i = 0; i < 10; i++) { const an = rnd(i + f.x) * TAU, d = 6 + rnd(i * 3) * 24, x = f.x + Math.cos(an) * d, y = f.y + 4 + Math.sin(an) * d * 0.6; if (A > i * 0.15) stampLine(g, [[x - 3, y - 1], [x + 3, y + 1]], () => 0.8, ['#1a0606', '#5a1410', BLOOD[1]], 0.6 * a); } return; }
    axeImg(g, 'weapon_throwing_axe', f.x, f.y, A * 30, 2.2, a);
    if (Math.random() < 0.6) { const an = Math.random() * TAU; this.parts.push({ x: f.x + Math.cos(an) * 10, y: f.y + Math.sin(an) * 7, vx: Math.cos(an) * 90, vy: Math.sin(an) * 50 - 30, t: 0.3, max: 0.3, color: Math.random() < 0.5 ? '#ffd27a' : BLOOD[1], g: 200, glow: Math.random() < 0.5, size: 1 }); }
    if (((A * 8) | 0) !== ((A * 8 - 1 / 60 * 8) | 0)) sfx('swing', { vol: 0.25, rate: 1.6 });
  },
  fin_axeDrop(g, f, A, u, w, ground) { // 하늘에서 도끼가 돌며 떨어져 땅에 박힌다
    const t = A - f.at, sc = f.big || 1.2;
    if (ground) { if (t < 0) ditherShape(g, FX.discShape(f.x, f.y, 5 * sc * cl(A / f.at), 2.5 * sc * cl(A / f.at), 0, 0), '#000000', 0.3, 1.2);
      else if (f.stick || f.big) ditherShape(g, FX.discShape(f.x, f.y + 1, 5 * sc, 2.4 * sc, f.x, 0.5), '#1a120a', 0.55 * (1 - cl((t - (f.stick || 0.4)) / 0.3)), 1.3); return; }
    const name = f.big ? 'weapon_double_axe' : 'weapon_throwing_axe';
    if (t < 0) { const k = cl(A / f.at); axeImg(g, name, f.x + 20 * (1 - k), f.y - 6 * sc - 130 * (1 - k), A * 18, sc); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, f.big ? ROCK : EARTH, f.big ? 18 : 5, f.big ? 140 : 60, 50); sfx(f.big ? 'hitHeavy' : 'hitArmor', { vol: f.big ? 0.9 : 0.35, rate: f.big ? 0.5 : 1.3 }); });
    const life = f.stick || (f.big ? 0.6 : 0.15); if (t > life) return; const a = 1 - cl((t - life + 0.25) / 0.25);
    g.save(); g.beginPath(); g.rect(f.x - 30 * sc, f.y - 50 * sc, 60 * sc, 50 * sc + 1); g.clip(); axeImg(g, name, f.x, f.y - 3 * sc, 0.5, sc, a); g.restore();
  },
};

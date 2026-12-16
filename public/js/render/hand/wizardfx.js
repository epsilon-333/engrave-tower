// 마법사 스킬 핵 단계 그림 (sim/hand/wizard.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { fireballSprite, cometSprite, fireRingSprite, flameSprite } from '../pxfx.js';
import { stampLine, streak, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const ARC = ['#1c0626', '#a046e0', '#f2d4ff'], ICE = ['#123056', '#78c4ff', '#eef9ff'], BOLT = ['#2a2008', '#f6dc3a', '#ffffff'];
const SAND = ['#3e2c10', '#d8b060', '#fff0c0'], BRASS = ['#2a1a06', '#b8862a', '#ffe08a'], GLASS = ['#22324e', '#a4d4f0', '#ffffff'], VOID = ['#000000', '#140a20', '#3a2458'];
const EL = { fire: ['#4a1206', '#ff6a1a', '#ffe08a'], ice: ICE, bolt: BOLT };
const fr = (A, k = 12) => Math.floor(A * k) & 3;

// 지그재그 번개 한 줄 (짙은 테 · 몸 · 흰 심) — 0.05초마다 모양이 바뀐다
function zigPts(x1, y1, x2, y2, seed, jag = 6, step = 7) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(2, R(L / step)), o = [[x1, y1]];
  for (let i = 1; i < n; i++) { const k = i / n, j = (rnd(seed * 13 + i) - 0.5) * 2 * jag * Math.sin(Math.PI * k) ** 0.5; o.push([x1 + dx * k + nx * j, y1 + dy * k + ny * j]); }
  o.push([x2, y2]); return o;
}
function zig(g, x1, y1, x2, y2, seed, P, a = 1, th = 2, jag = 6) {
  const pts = zigPts(x1, y1, x2, y2, seed, jag);
  ditherShape(g, (s) => { const o = []; for (const [x, y] of pts) o.push([x - 3 * s, y]); for (let i = pts.length - 1; i >= 0; i--) o.push([pts[i][0] + 3 * s, pts[i][1]]); return o; }, P[1], a * 0.25, 1.8);
  stampLine(g, pts, () => th, [P[0], P[1], '#ffffff'], a);
  return pts;
}
// 갈라진 틈 (비전) — 가운데 하얀 금 · 양옆 보라 · 깨진 유리 조각
function rift(g, pts, open, P, a) {
  if (open <= 0) return;
  ditherShape(g, (s) => { const o = []; for (let i = 0; i < pts.length; i++) { const k = Math.sin(Math.PI * i / (pts.length - 1)); o.push([pts[i][0], pts[i][1] - (open * 5 * k + 1) * s]); } for (let i = pts.length - 1; i >= 0; i--) { const k = Math.sin(Math.PI * i / (pts.length - 1)); o.push([pts[i][0], pts[i][1] + (open * 5 * k + 1) * s]); } return o; }, P[1], a * 0.8, 1.7);
  stampLine(g, pts, (q) => Math.max(1, open * 2.2 * Math.sin(Math.PI * q)), [VOID[1], P[2], '#ffffff'], a);
}
// 시계판 (바닥) — 눈금 열둘 · 짧은 눈금 · 끊긴 테
function dial(g, x, y, r, P, a, seed) {
  ditherShape(g, FX.annulus(x, y, r, 3, seed), P[1], a * 0.55, 1.5);
  for (let i = 0; i < 60; i++) { const an = i / 60 * TAU, big = i % 5 === 0, r0 = r - (big ? 9 : 4), r1 = r - 1;
    if (big) stampLine(g, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0 * 0.62], [x + Math.cos(an) * r1, y + Math.sin(an) * r1 * 0.62]], () => 1.5, [P[0], P[1], P[2]], a);
    else FX.px(g, x + Math.cos(an) * (r - 2), y + Math.sin(an) * (r - 2) * 0.62, hexA(P[2], a * 0.7)); }
}
function hand(g, x, y, an, L, th, P, a, sy = 0.62) { // 시곗바늘: 가는 몸 · 끝 앞의 마름모 · 뒤 고리 추
  const c = Math.cos(an), s = Math.sin(an) * sy, l = Math.hypot(c, s) || 1, ux = c / l, uy = s / l, nx = -uy, ny = ux, at = (d, o) => [x + ux * d + nx * o, y + uy * d + ny * o], W = Math.max(1, th * 0.6);
  const D = L * Math.hypot(Math.cos(an), Math.sin(an) * sy);
  FX.outl(g, [at(-D * 0.2, W), at(D * 0.68, W * 0.6), at(D * 0.74, W * 2.4), at(D, 0), at(D * 0.74, -W * 2.4), at(D * 0.68, -W * 0.6), at(-D * 0.2, -W)], P, a, false);
  const t = at(-D * 0.2, 0); ditherShape(g, FX.discShape(t[0], t[1], W * 2, W * 2, 0, 0), P[0], a, 1); ditherShape(g, FX.discShape(t[0], t[1], W, W, 0, 0), P[1], a, 1);
  const q = at(D * 0.78, 0); FX.px(g, q[0], q[1], hexA(P[2], a));
}
// 얼음 결정 하나 (밑동 (x, y) · 위로 h · 기울기 tilt)
function crystal(g, x, y, h, w2, tilt, a) {
  const tx = x + Math.sin(tilt) * h, ty = y - Math.cos(tilt) * h;
  FX.outl(g, [[x - w2, y], [x - w2 * 0.7, y - h * 0.55 + Math.sin(tilt) * 0], [tx, ty], [x + w2 * 0.8, y - h * 0.5], [x + w2, y]], ICE, a);
  g.fillStyle = hexA('#ffffff', a); for (let k = 0.2; k < 0.85; k += 1 / h) g.fillRect(R(lerp(x - w2 * 0.3, tx, k)), R(lerp(y, ty, k)), 1, 1);
}
// 내 모습 잔상
function ghost(self, f, tint, life) { self.finOnce(f, 'g', () => self.fx.push({ k: 'ghost', x: f.x, y: f.y, t: life, max: life, dir: f.dir, tint })); }
// 톱니바퀴 (r 바깥 · 이빨 n · 돌아간 각 rot)
function gear(g, x, y, r, n, rot, P, a, sy = 1) {
  const o = []; for (let i = 0; i < n * 4; i++) { const k = i % 4, an = rot + (i / (n * 4)) * TAU, rr = k === 1 || k === 2 ? r : r * 0.78; o.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr * sy]); }
  FX.outl(g, o, P, a, false);
  ditherShape(g, FX.discShape(x, y, r * 0.35, r * 0.35 * sy, 0, 0), P[0], a, 1);
  FX.px(g, x - r * 0.5, y - r * 0.5 * sy, hexA(P[2], a), 2);
}

export const WizardFxMethods = {
  // ── 서리 사슬 탄: 손에서 이어진 얼음 사슬 + 갈고리 끝 ──
  hp_frostChain(pr) {
    const g = this.g, p = this.world.player, hx = p.x + (p.dir || 1) * 5, hy = p.y - 8, ang = Math.atan2(pr.y - hy, pr.x - hx), L = Math.hypot(pr.x - hx, pr.y - hy);
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let d = 4, i = 0; d < L - 4; d += 5, i++) { const x = hx + cs * d, y = hy + sn * d + Math.sin(d * 0.08) * 1.2; // 고리 (번갈아 세로 · 가로)
      if (i % 2) { g.fillStyle = hexA(ICE[0], 1); g.fillRect(R(x - 2), R(y - 1), 5, 3); g.fillStyle = hexA(ICE[1], 1); g.fillRect(R(x - 1), R(y - 1), 3, 1); g.fillRect(R(x - 1), R(y + 1), 3, 1); g.fillStyle = hexA(ICE[2], 1); g.fillRect(R(x - 1), R(y - 1), 1, 1); }
      else { g.fillStyle = hexA(ICE[0], 1); g.fillRect(R(x - 1), R(y - 1), 3, 3); g.fillStyle = hexA(ICE[2], 1); g.fillRect(R(x), R(y - 1), 1, 1); } }
    const nx = -sn, ny = cs, X = pr.x, Y = pr.y; // 갈고리: 얼음 촉 + 휜 미늘 둘
    FX.outl(g, [[X + cs * 6, Y + sn * 6], [X + nx * 3, Y + ny * 3], [X - cs * 3, Y - sn * 3], [X - nx * 3, Y - ny * 3]], ICE, 1);
    for (const s of [1, -1]) FX.outl(g, [[X - cs * 2 + nx * s * 2, Y - sn * 2 + ny * s * 2], [X - cs * 6 + nx * s * 7, Y - sn * 6 + ny * s * 7], [X - cs * 3 + nx * s * 3, Y - sn * 3 + ny * s * 3]], ICE, 1, false);
    if (pr.hst >= 2 && (this.world.t * 30 | 0) % 2) FX.px(g, X - cs * 8 + (Math.random() - 0.5) * 6, Y - sn * 8 + (Math.random() - 0.5) * 6, '#eef9ff');
  },

  // ── 점멸 ──
  fin_arcGhost(g, f, A, u, w, ground) { // 잔상 (터질 때까지 떨며 금이 간다)
    const steam = f.gear, P = steam ? BRASS : ARC;
    ghost(this, f, steam ? 'brightness(1.3) sepia(1) saturate(1.4)' : 'brightness(1.4) sepia(1) hue-rotate(230deg) saturate(2.4)', f.at);
    const k = cl(A / f.at); if (k >= 1) return;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 3, 9, 4, 0, 0.2), P[0], 0.4 * k, 1.5); return; }
    if (steam) { gear(g, f.x, f.y - 22, 4, 8, A * 4, BRASS, 0.9); hand(g, f.x, f.y - 22, -Math.PI / 2 + k * TAU, 5, 1, BRASS, 0.9, 1); return; }
    const n = R(k * 6); for (let i = 0; i < n; i++) { const an = rnd(i + f.x) * TAU, l = 3 + rnd(i * 2) * 5; stampLine(g, [[f.x, f.y - 10], [f.x + Math.cos(an) * l, f.y - 10 + Math.sin(an) * l * 1.3]], () => 1, [ARC[0], ARC[2], '#ffffff'], 0.8); }
  },
  fin_arcBurst(g, f, A, u, w, ground) { // 깨지듯 터진다: 보라 조각 · 초승달 셋 · 톱니면 쇳조각
    const P = f.gear ? BRASS : ARC, k = ease(u), a = 1 - u;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 2, f.r * 0.45, f.r * 0.25, f.seed || 1, 0.5), P[0], a * 0.45, 1.5); return; }
    this.finOnce(f, 'c', () => { this.finChips(f.x, f.y - 8, P, 14, 120, 60, true); sfx(f.gear ? 'hitArmor' : 'echo', { vol: 0.6, rate: 1.3 }); });
    for (let i = 0; i < 5; i++) { const an = (f.seed || 0) + i * TAU / 5 + 0.4, d = f.r * 0.3 * k; ditherShape(g, FX.crescPts(f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.7, an, f.r * (0.25 + 0.4 * k), 2.5, 0.8, 0.7), i % 2 ? P[1] : P[2], a * 0.85, 1.4); }
    for (let i = 0; i < 7; i++) { const an = (f.seed || 0) * 2 + i * TAU / 7, d = f.r * 0.8 * k; FX.shard(g, f.x + Math.cos(an) * d * 0.4, f.y - 8 + Math.sin(an) * d * 0.3, an, 4 + 4 * (1 - u), 1.6, P, a); }
    if (u < 0.3) FX.glint(g, f.x, f.y - 8, 10 * (1 - u / 0.3), P[2]);
  },
  fin_arcSeam(g, f, A, u, w, ground) { // 지나온 길의 금: 가늘게 빛나다 벌어진다
    if (ground) return;
    const pts = zigPts(f.x, f.y - 6, f.x2, f.y2 - 6, f.seed, 4, 9), t = A - f.at;
    if (t < 0) { const k = cl(A / 0.3); stampLine(g, pts.slice(0, Math.max(2, R(pts.length * k))), () => 1, [ARC[0], ARC[1], ARC[2]], 0.5 + 0.3 * Math.sin(A * 20)); return; }
    this.finOnce(f, 'o', () => { sfx('crack', { vol: 0.6, rate: 1.4 }); for (const [x, y] of pts) if (Math.random() < 0.5) this.finChips(x, y, ARC, 2, 60, 30, true); });
    const open = Math.sin(Math.PI * cl(t / 0.5)); rift(g, pts, open, ARC, 1);
  },
  fin_arcPull(g, f, A, u, w, ground) { // 둘레를 빨아들이는 줄
    if (ground) return; const a = 1 - u;
    for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + i * 0.3, d = f.r * (1 - ((u + rnd(i) * 0.4) % 1)); streak(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.62, an, 9, ARC[2], a * 0.9, 1); }
  },
  fin_arcFold(g, f, A, u, w, ground) { // 공간 접기: 길 양쪽 하늘이 벌어졌다가 닫힌다 (닫힐 때 하얀 줄)
    const t = A, open = t < f.at ? ease(cl(t / 0.35)) : 1 - cl((t - f.at) / 0.12), L = Math.hypot(f.x2 - f.x, f.y2 - f.y) || 1, nx = -(f.y2 - f.y) / L, ny = (f.x2 - f.x) / L;
    const pts = zigPts(f.x, f.y - 6, f.x2, f.y2 - 6, f.seed, 3, 10);
    if (ground) { if (t > f.at) { const a = 1 - cl((t - f.at) / 0.6); stampLine(g, pts.map(([x, y]) => [x, y + 6]), () => 2, ['#0c0410', ARC[0], ARC[1]], a * 0.8); } return; }
    if (open > 0.02) { const W = 13 * open; // 벌어진 틈 속은 별 없는 어둠
      ditherShape(g, (s) => [...pts.map(([x, y], i) => { const k = Math.sin(Math.PI * i / (pts.length - 1)) ** 0.6; return [x + nx * W * k * s, y + ny * W * k * s]; }), ...pts.slice().reverse().map(([x, y], i, arr) => { const k = Math.sin(Math.PI * (arr.length - 1 - i) / (arr.length - 1)) ** 0.6; return [x - nx * W * k * s, y - ny * W * k * s]; })], VOID[1], 0.9, 1.3);
      for (const sg of [1, -1]) stampLine(g, pts.map(([x, y], i) => { const k = Math.sin(Math.PI * i / (pts.length - 1)) ** 0.6; return [x + nx * W * k * sg, y + ny * W * k * sg]; }), () => 1.5, [ARC[0], ARC[1], ARC[2]], 1);
      for (let i = 0; i < 8; i++) { const q = pts[1 + (i * 3) % Math.max(1, pts.length - 2)], k = (A * 2 + rnd(i)) % 1; FX.px(g, q[0] + nx * W * (1 - k) * (i % 2 ? 1 : -1), q[1] + ny * W * (1 - k) * (i % 2 ? 1 : -1), hexA(ARC[2], 0.9)); } }
    if (t >= f.at) { const k = cl((t - f.at) / 0.5); this.finOnce(f, 'cl', () => { sfx('heavySwing', { vol: 0.8, rate: 1.6 }); for (const [x, y] of pts) this.finChips(x, y, ARC, 2, 90, 40, true); });
      stampLine(g, pts, (q) => Math.max(1, 3 * (1 - k) * Math.sin(Math.PI * q) + 1), ['#ffffff', ARC[2], '#ffffff'], 1 - k); }
  },

  // ── 거대 화염구 ──
  fin_scorch(g, f, A, u, w, ground) { // 불탄 땅: 검게 탄 판 · 붉게 숨쉬는 금 · 혀를 날름거리는 작은 불
    const a = 1 - cl((A - f.max + 0.6) / 0.6);
    if (ground) {
      ditherShape(g, FX.discShape(f.x, f.y, f.r, f.r * 0.6, f.seed, 0.35), '#1a0c06', 0.75 * a, 1.4);
      for (let i = 0; i < 9; i++) { const an = f.seed + i * TAU / 9, pts = [[f.x, f.y]]; let X = f.x, Y = f.y; for (let d = 0; d < f.r * 0.9; d += 4) { X += Math.cos(an + Math.sin(d * 0.3 + i) * 0.5) * 4; Y += Math.sin(an + Math.sin(d * 0.3 + i) * 0.5) * 2.4; pts.push([X, Y]); }
        stampLine(g, pts, (q) => 1.4 * (1 - q), ['#2a0802', '#e04a14', '#ffd070'], a * (0.6 + 0.4 * Math.sin(A * 5 + i))); }
      return;
    }
    for (let i = 0; i < 6; i++) { const an = f.seed * 3 + i * 1.7, d = f.r * (0.2 + rnd(i) * 0.6), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6, h = 3 + 3 * Math.abs(Math.sin(A * 9 + i));
      const im = flameSprite(R(h * 0.7), fr(A + i * 0.3), 1); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.globalAlpha = 1; }
    if (Math.random() < 0.3 * a) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r * 1.4, y: f.y + (Math.random() - 0.5) * f.r * 0.6, vx: 0, vy: -24, t: 0.8, max: 0.8, color: Math.random() < 0.5 ? '#ffb040' : '#ff6a1a', g: -10, size: 1 });
  },
  fin_lavaChunk(g, f, A, u, w, ground) { // 녹은 돌 덩이가 포물선으로 날아가 떨어진다 (떨어진 자리 작은 불)
    const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), H = (f.big ? 50 : 34) * Math.sin(Math.PI * k), y = lerp(f.y, f.y2, k) - H, s = f.big ? 4 : 3;
    if (ground) { if (k < 1) ditherShape(g, FX.discShape(x, lerp(f.y, f.y2, k) + 2, s, s * 0.5, 0, 0), '#000000', 0.3, 1.2); else { const a = 1 - cl((A - f.ft) / 0.7); ditherShape(g, FX.discShape(f.x2, f.y2, 7, 4, f.x2, 0.4), '#e04a14', a * 0.7, 1.4); } return; }
    if (k < 1) { streak(g, x, y, Math.atan2(-H + (f.big ? 50 : 34) * Math.sin(Math.PI * cl(k - 0.05)), x - lerp(f.x, f.x2, k - 0.05)), 8, '#ff8a2a', 0.8, 2);
      FX.outl(g, [[x - s, y], [x - s * 0.4, y - s], [x + s, y - s * 0.6], [x + s * 0.8, y + s * 0.6], [x - s * 0.2, y + s]], ['#2a0802', '#a02a10', '#ffb040'], 1); return; }
    this.finOnce(f, 'l', () => { this.finChips(f.x2, f.y2, ['#2a0802', '#e04a14', '#ffd070'], 6, 70, 40); });
  },
  fin_fireWave(g, f, A, u, w, ground) { // 불 물결: 그려 둔 불 고리가 크게 퍼진다
    if (ground) return; const t = A - f.at; if (t < 0) return;
    const k = cl(t / 0.8), r = lerp(f.r0, f.r1, ease(k)); g.globalAlpha = 1 - k * k;
    const im = fireRingSprite(R(r), fr(A), 20); g.save(); g.translate(R(f.x), R(f.y)); g.scale(1, 0.62); g.drawImage(im, -im.ox, -im.oy); g.restore(); g.globalAlpha = 1;
  },
  fin_fallingSun(g, f, A, u, w, ground) { // 떨어지는 태양: 하늘이 붉어지고 → 해만 한 불덩이가 꼬리를 끌며 내려온다 → 땅을 덮는 폭발 · 용암 웅덩이
    const t = A - f.at, cam = this.cam || { x: 0, y: 0 };
    if (ground) { // 그림자가 커진다 · 떨어진 뒤 용암 웅덩이
      if (t < 0) ditherShape(g, FX.discShape(f.x, f.y, f.r * 0.5 * cl(A / f.at), f.r * 0.3 * cl(A / f.at), 0, 0.1), '#200400', 0.5, 1.4);
      else { const a = 1 - cl((t - 1.6) / 0.6); ditherShape(g, FX.discShape(f.x, f.y, 72, 44, f.seed, 0.4), '#3a0a02', 0.85 * a, 1.5); ditherShape(g, FX.discShape(f.x, f.y, 52, 30, f.seed + 3, 0.5), '#e0401a', 0.8 * a, 1.4); ditherShape(g, FX.discShape(f.x, f.y, 26, 14, f.seed + 6, 0.6), '#ffd070', 0.7 * a * (0.7 + 0.3 * Math.sin(A * 6)), 1.3);
        if (t < 0.6) FX.ringBand(g, f.x, f.y, 40 + f.r * ease(t / 0.6), 4, ['#2a0802', '#e04a14', '#ffd070'], 1 - t / 0.6, f.seed); }
      return;
    }
    const sky = t < 0 ? cl(A / 0.4) * 0.28 : 0.28 * (1 - cl(t / 0.8)); // 하늘 붉게
    if (sky > 0) { g.fillStyle = hexA('#ff3a0a', sky); g.fillRect(R(cam.x) - 4, R(cam.y) - 4, 4000, 4000); }
    if (t < 0) { const k = A / f.at, kk = k * k, x = f.x - 70 * (1 - kk), y = f.y - 200 * (1 - kk) - 10, ang = Math.atan2(200, 70);
      this.finOnce(f, 'w', () => sfx('windup', { vol: 0.8, rate: 0.5 }));
      g.save(); g.translate(R(x), R(y)); g.rotate(ang + Math.PI); g.scale(2, 2); const tail = cometSprite(60, 12, fr(A)); g.drawImage(tail, -tail.ox, -tail.oy); g.restore();
      const im = fireballSprite(24, fr(A)), sc = 1.6 + 0.4 * k; g.save(); g.translate(R(x), R(y)); g.scale(sc, sc); g.drawImage(im, -im.ox, -im.oy); g.restore(); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, ['#2a0802', '#e04a14', '#ffd070'], 30, 220, 120); this.addDecal?.('crater', f.x, f.y, 30, 4); });
    if (t < 0.6) { const k = t / 0.6, im = fireballSprite(24, fr(A)), sc = 1.8 + 0.8 * ease(k); g.globalAlpha = 1 - k * k; g.save(); g.translate(R(f.x), R(f.y - 14)); g.scale(sc, sc); g.drawImage(im, -im.ox, -im.oy); g.restore(); g.globalAlpha = 1; }
    if (t < 0.9) { const k = t / 0.9, ring = fireRingSprite(R(30 + (f.r - 20) * ease(k)), fr(A), 24); g.globalAlpha = 1 - k; g.save(); g.translate(R(f.x), R(f.y)); g.scale(1, 0.62); g.drawImage(ring, -ring.ox, -ring.oy); g.restore(); g.globalAlpha = 1; }
  },

  // ── 서리 사슬 ──
  fin_iceBlock(g, f, A, u, w, ground) { // 적을 가둔 얼음 덩이 (적을 따라간다)
    const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; }
    if (ground) return; const k = ease(cl(A / 0.15)), a = 1 - cl((A - f.max + 0.1) / 0.1), r = 9 * k + 2, H = 18 * k;
    const X = f.x, Y = f.y + 2, O = [[X - r, Y], [X - r * 1.15, Y - H * 0.45], [X - r * 0.75, Y - H * 0.8], [X - r * 0.35, Y - H * 1.15], [X, Y - H * 0.85], [X + r * 0.3, Y - H * 1.3], [X + r * 0.8, Y - H * 0.75], [X + r * 1.15, Y - H * 0.4], [X + r, Y]];
    ditherShape(g, (s) => O.map(([x, y]) => [X + (x - X) * s, Y + (y - Y) * s]), '#a8dcff', 0.55 * a, 1.15);
    stampLine(g, [...O, O[0]], () => 1, [ICE[0], ICE[1], ICE[2]], a);
    for (const [i, j] of [[3, 0], [5, 8], [4, 1]]) stampLine(g, [[X + (O[i][0] - X) * 0.6, Y + (O[i][1] - Y) * 0.7], [X + (O[j][0] - X) * 0.3, Y - H * 0.15]], () => 0.6, ['#5a9ad0', '#d8f0ff', '#ffffff'], 0.7 * a); // 면 금
    for (const k of [3, 5]) FX.px(g, O[k][0], O[k][1] + 1, hexA('#ffffff', a), 1);
    stampLine(g, [[X - r * 0.6, Y - H * 0.7], [X - r * 0.3, Y - H * 0.35]], () => 1, ['#ffffff', '#ffffff', '#ffffff'], 0.8 * a);
  },
  fin_iceShatter(g, f, A, u, w, ground) {
    const k = ease(u), a = 1 - u, n = f.big ? 16 : 9;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 6, f.r * (0.4 + 0.5 * k), f.r * 0.35 * (0.4 + 0.5 * k), n, 0.5), '#cfeaff', a * 0.5, 1.5); return; }
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y, ICE, n * 2, f.big ? 200 : 120, 70); sfx('freeze', { vol: 0.8, rate: f.big ? 0.8 : 1.3 }); });
    for (let i = 0; i < n; i++) { const an = i * TAU / n + rnd(i) * 0.4, d = f.r * k; FX.shard(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, an, (f.big ? 9 : 6) * (1 - u * 0.6), 2, ICE, a); }
    if (u < 0.25) FX.glint(g, f.x, f.y, (f.big ? 16 : 9) * (1 - u / 0.25), '#ffffff');
  },
  fin_chainReel(g, f, A, u, w, ground) { // 되감기는 사슬: 맞은 적에게서 손으로 줄어든다
    if (ground) return; const p = w.player;
    for (const id of f.ids || []) { const e = enemyAt(w, id); if (!e) continue; const k = 1 - u, x = lerp(p.x, e.x, k), y = lerp(p.y - 8, e.y - 6, k);
      for (let d = 0, L = Math.hypot(x - p.x, y - p.y + 8); d < L; d += 4) { const q = d / L; FX.px(g, lerp(p.x, x, q), lerp(p.y - 8, y, q), hexA(ICE[(d / 4) % 2 ? 2 : 1], 1), 2); } }
  },
  fin_iceLink(g, f, A, u, w, ground) { // 적과 적을 잇는 얼음 사슬 (뻗어 가서 이어진다)
    if (ground) return; const a0 = enemyAt(w, f.a), b0 = enemyAt(w, f.b); if (!a0 || !b0) return;
    const k = ease(cl(A / 0.18)), x2 = lerp(a0.x, b0.x, k), y2 = lerp(a0.y - 6, b0.y - 6, k), L = Math.hypot(x2 - a0.x, y2 - a0.y + 6), al = 1 - cl((A - f.max + 0.15) / 0.15);
    for (let d = 0, i = 0; d < L; d += 5, i++) { const q = d / L, x = lerp(a0.x, x2, q), y = lerp(a0.y - 6, y2, q) + Math.sin(q * Math.PI) * 4;
      g.fillStyle = hexA(ICE[0], al); g.fillRect(R(x - 2), R(y - 1), i % 2 ? 5 : 3, 3); g.fillStyle = hexA(i % 2 ? ICE[1] : ICE[2], al); g.fillRect(R(x - 1), R(y), i % 2 ? 3 : 1, 1); }
  },

  // ── 얼음 혜성 ──
  fin_iceSpikes(g, f, A, u, w, ground) { // 얼음 결정이 둥글게 돋았다가 녹아 꺼진다
    const t = A - (f.at || 0); if (t < 0) return;
    const up = ease(cl(t / 0.12)), down = cl((t - f.max + (f.at || 0) + 0.35) / 0.35), n = f.n || 7;
    if (ground) { const a2 = 1 - cl((t - f.max + (f.at || 0) + 0.4) / 0.4); ditherShape(g, FX.discShape(f.x, f.y, f.r * 1.05, f.r * 0.65, f.seed || 2, 0.4), '#cfeaff', 0.35 * a2, 1.5); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.6, rate: 1.5 }); this.finChips(f.x, f.y, ICE, 10, 90, 50); });
    const items = []; for (let i = 0; i < n; i++) { const an = (f.seed || 0) + i * TAU / n, d = f.r * (0.75 + rnd(i) * 0.4); items.push([f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, an, i]); }
    if (!f.ring) items.push([f.x, f.y, 0, n]); items.sort((p, q) => p[1] - q[1]);
    for (const [x, y, an, i] of items) { const h = (i === n ? 22 : 12 + rnd(i * 3) * 8) * up * (1 - down); if (h > 1) crystal(g, x, y, h, i === n ? 5 : 3, i === n ? 0 : Math.cos(an) * 0.5, 1 - down * 0.5); }
  },
  fin_iceSheet(g, f, A, u, w, ground) { // 얼음판: 반들반들한 판 · 금 · 반짝
    if (!ground) { if ((A * 4 | 0) % 2 && Math.random() < 0.1) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r * 1.6, y: f.y + (Math.random() - 0.5) * f.r, vx: 0, vy: -8, t: 0.5, max: 0.5, color: '#ffffff', g: -5, size: 1 }); return; }
    const k = ease(cl(A / 0.3)), a = 1 - cl((A - f.max + 0.5) / 0.5);
    ditherShape(g, FX.discShape(f.x, f.y, f.r * k, f.r * 0.6 * k, f.seed, 0.25), '#bfe6ff', 0.45 * a, 1.3);
    ditherShape(g, FX.discShape(f.x - 6, f.y - 3, f.r * 0.5 * k, f.r * 0.22 * k, f.seed + 2, 0.3), '#ffffff', 0.25 * a, 1.2);
    for (let i = 0; i < 6; i++) { const an = f.seed + i * 1.05, pts = [[f.x + Math.cos(an) * 4, f.y + Math.sin(an) * 2]]; let X = pts[0][0], Y = pts[0][1]; for (let d = 0; d < f.r * 0.8 * k; d += 4) { X += Math.cos(an + (rnd(i * 9 + d) - 0.5)) * 4; Y += Math.sin(an + (rnd(i * 9 + d) - 0.5)) * 2.5; pts.push([X, Y]); }
      stampLine(g, pts, () => 0.6, ['#4a86c0', '#8ac8f0', '#ffffff'], 0.6 * a); }
    FX.glint(g, f.x + Math.cos(A * 2) * f.r * 0.4, f.y + Math.sin(A * 2) * f.r * 0.2, 3 + 2 * Math.sin(A * 7), '#ffffff', 0.7 * a);
  },
  fin_iceFall(g, f, A, u, w, ground) { // 작은 얼음 혜성 (비스듬히 떨어진다)
    const t = A - f.at, sz = f.sz || 1;
    if (ground) { if (t < 0) ditherShape(g, FX.discShape(f.x, f.y, 10 * sz * cl(A / f.at), 5 * sz * cl(A / f.at), 0, 0), ICE[0], 0.35, 1.3); else ditherShape(g, FX.discShape(f.x, f.y, 16 * sz, 9 * sz, 3, 0.5), '#cfeaff', 0.45 * (1 - cl(t / 0.6)), 1.5); return; }
    if (t < 0) { const k = 1 - A / f.at, x = f.x + 40 * k, y = f.y - 120 * k, ang = Math.atan2(120, -40);
      for (let i = 1; i < 8; i++) FX.px(g, x - Math.cos(ang) * i * 3 * sz + (i % 2), y - Math.sin(ang) * i * 3 * sz, hexA(ICE[2 - (i % 2)], 1 - i / 8), 2);
      FX.outl(g, [[x, y + 6 * sz], [x - 5 * sz, y - 1], [x - 2 * sz, y - 6 * sz], [x + 4 * sz, y - 4 * sz], [x + 5 * sz, y + 1]], ICE, 1); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, ICE, 10, 100, 60); sfx('freeze', { vol: 0.5, rate: 1.4 }); });
    if (t < 0.4) for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.5; crystal(g, f.x + Math.cos(an) * 4, f.y + 1, 9 * sz * (1 - t / 0.4), 2, (i - 2) * 0.4, 1 - t / 0.4); }
  },
  fin_glacier(g, f, A, u, w, ground) { // 빙하: 큰 얼음 바위가 떨어져 박힌다 → 금이 번진다 → 사방으로 깨진다
    const t = A - f.at, S = 20, rock = (x, y, a, crack) => { // 얼음 바위 몸 (모난 덩이 · 면마다 다른 밝기 · 금)
      const v = (i, j) => [x + i * S, y - j * S], top = v(0.15, 1.15), c = v(0.1, 0.55);
      const pts = [v(-1, 0), v(-1.1, 0.6), v(-0.6, 1.25), top, v(0.55, 1.5), v(1, 0.9), v(0.95, 0)];
      FX.outl(g, pts, ['#0e2448', '#5a9ee0', '#eef9ff'], a, false);
      const face = (q, col) => { g.fillStyle = hexA(col, a); g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (const z of q.slice(1)) g.lineTo(z[0], z[1]); g.closePath(); g.fill(); };
      face([v(-1.1, 0.6), v(-0.6, 1.25), top, c], '#bfe6ff'); face([top, v(0.55, 1.5), v(1, 0.9), c], '#8ac8f4'); face([v(1, 0.9), v(0.95, 0), v(0.2, 0), c], '#3a78c0'); face([v(-1, 0), v(-1.1, 0.6), c, v(0.2, 0)], '#6aaee8');
      for (const [i, j] of [[-0.75, 0.95], [0.3, 1.25], [-0.3, 0.45]]) stampLine(g, [v(i, j), v(i + 0.25, j - 0.3)], () => 0.6, ['#ffffff', '#ffffff', '#ffffff'], a * 0.8);
      for (const z of [top, v(0.55, 1.5)]) FX.px(g, z[0], z[1] + 1, hexA('#ffffff', a), 2);
      for (let i = 0; i < crack; i++) { const an = -Math.PI / 2 + (rnd(i + f.seed) - 0.5) * 2.6, pts2 = [[x, y - S * 0.7]]; let X = x, Y = y - S * 0.7; for (let d = 0; d < S * 0.9; d += 4) { X += Math.cos(an + (rnd(i * 7 + d) - 0.5) * 1.2) * 4; Y += Math.sin(an + (rnd(i * 7 + d) - 0.5) * 1.2) * 4; pts2.push([X, Y]); } stampLine(g, pts2, () => 0.8, [ICE[0], '#ffffff', '#ffffff'], a); } };
    if (ground) {
      if (t < 0) ditherShape(g, FX.discShape(f.x, f.y, 34 * cl(A / f.at), 20 * cl(A / f.at), 0, 0.1), ICE[0], 0.4, 1.4);
      else if (t < f.hold + 1) { const a = 1 - cl((t - f.hold - 0.3) / 0.7); ditherShape(g, FX.discShape(f.x, f.y, 46, 26, f.seed, 0.4), '#bfe6ff', 0.4 * a, 1.4); for (let i = 0; i < 8; i++) { const an = f.seed + i * TAU / 8, L = 22 + rnd(i) * 18, pts = [[f.x + Math.cos(an) * 14, f.y + Math.sin(an) * 8]]; let X = pts[0][0], Y = pts[0][1]; for (let d = 0; d < L * ease(cl(t / 0.2)); d += 4) { X += Math.cos(an + (rnd(i * 5 + d) - 0.5)) * 4; Y += Math.sin(an + (rnd(i * 5 + d) - 0.5)) * 2.4; pts.push([X, Y]); } stampLine(g, pts, (q) => 1.2 * (1 - q), ['#1a4a80', '#78c4ff', '#ffffff'], a); } }
      return;
    }
    if (t < 0) { const k = 1 - (A / f.at) ** 1.6, y = f.y - 220 * k; this.finOnce(f, 'w', () => sfx('windup', { vol: 0.6, rate: 1.3 }));
      for (let i = 1; i < 10; i++) FX.px(g, f.x + (rnd(i) - 0.5) * 30, y - S - i * 7, hexA('#ffffff', 0.8 - i * 0.08), 2);
      rock(f.x, y, 1, 0); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.7 }); this.finChips(f.x, f.y, ICE, 24, 160, 80); });
    if (t < f.hold) { const sink = Math.min(4, t * 20), sh = t > f.hold - 0.4 ? Math.sin(t * 60) * 1.2 : 0; rock(f.x + sh, f.y + sink, 1, R(cl(t / f.hold) * 7)); return; }
    const k = ease(cl((t - f.hold) / 0.5)), a = 1 - cl((t - f.hold) / 0.6);
    this.finOnce(f, 'x', () => { sfx('freeze', { vol: 1, rate: 0.7 }); this.finChips(f.x, f.y - 20, ICE, 36, 220, 100); });
    for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, d = 10 + 90 * k; FX.shard(g, f.x + Math.cos(an) * d, f.y - 14 + Math.sin(an) * d * 0.62, an, 12 * (1 - k * 0.5), 3, ICE, a); }
    if (k < 0.3) FX.glint(g, f.x, f.y - 20, 24 * (1 - k / 0.3), '#ffffff');
  },

  // ── 시간 정지 ──
  fin_clockMark(g, f, A, u, w, ground) { // 멈춘 적 머리 위 작은 시계 (바늘이 멈춰 있다가 끝에 째깍)
    if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; } const y = f.y - 22, a = cl(A / 0.2);
    ditherShape(g, FX.discShape(f.x, y, 5, 5, 0, 0), GLASS[1], 0.35 * a, 1.3);
    stampLine(g, Array.from({ length: 13 }, (_, i) => [f.x + Math.cos(i / 12 * TAU) * 5, y + Math.sin(i / 12 * TAU) * 5]), () => 1, [GLASS[0], GLASS[1], GLASS[2]], a);
    const an = -Math.PI / 2 + (u > 0.9 ? (u - 0.9) * 40 : 0.6); FX.dLine(g, f.x, y, f.x + Math.cos(an) * 4, y + Math.sin(an) * 4, GLASS[2], 0.5, a, '#ffffff'); FX.px(g, f.x, y - 4, hexA('#ffffff', a));
  },
  fin_glassPop(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 'p', () => { this.finChips(f.x, f.y, GLASS, 8, 80, 40); sfx('freeze', { vol: 0.4, rate: 1.8 }); }); for (let i = 0; i < 5; i++) { const an = i * TAU / 5; FX.shard(g, f.x + Math.cos(an) * 8 * u, f.y + Math.sin(an) * 8 * u, an, 4, 1.5, GLASS, 1 - u); } },
  fin_clockDial(g, f, A, u, w, ground) { // 바닥 시계판 · 초침이 한 바퀴 쓸고 지나간 자리가 옅게 빛난다
    const p = w.player, x = f.x, y = f.y, r = f.r, k = cl((A - 0.25) / f.spin), a = cl(A / 0.25) * (1 - cl((A - f.max + 0.3) / 0.3));
    if (ground) {
      dial(g, x, y, r, GLASS, a, 5);
      if (k > 0) for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + i * TAU / 12, d = ((k * TAU - i * TAU / 12) + TAU) % TAU, lit = k >= 1 ? 0.5 : d < 1.2 ? 1 - d / 1.2 : 0; if (lit <= 0) continue; FX.glint(g, x + Math.cos(an) * (r - 5), y + Math.sin(an) * (r - 5) * 0.62, 3 + 3 * lit, GLASS[2], lit * a); } // 지나간 눈금이 빛난다
      if (f.big) dial(g, x, y, r * 0.55, GLASS, a * 0.7, 8);
      return;
    }
    const sec = -Math.PI / 2 + k * TAU, minute = -Math.PI / 2 + k * TAU / 12;
    hand(g, x, y, minute, r * 0.3, 3, BRASS, a); hand(g, x, y, sec, r * 0.48, 2, BRASS, a);
    gear(g, x, y, 4, 6, A * 3, BRASS, a, 0.62);
    if (k > 0 && k < 1 && (A * 10 | 0) !== f.tk) { f.tk = A * 10 | 0; if (f.tk % 2 === 0) sfx('step', { vol: 0.35, rate: 2.2 }); }
  },
  fin_bellToll(g, f, A, u, w, ground) { // 시간의 종: 머리 위 종이 흔들리며 울리고 소리 물결이 퍼진다
    if (ground) { for (let i = 0; i < 3; i++) { const k = cl((A - i * 0.15) / 0.7); if (k > 0 && k < 1) FX.ringBand(g, f.x, f.y + 30, f.r * ease(k), 2, BRASS, (1 - k) * 0.8, 7 + i); } return; }
    this.finOnce(f, 'b', () => { sfx('echo', { vol: 0.9, rate: 0.5 }); sfx('hitArmor', { vol: 0.6, rate: 0.6 }); });
    const sw = Math.sin(A * 14) * 0.5 * (1 - u), a = 1 - cl((u - 0.7) / 0.3), x = f.x, y = f.y - 14;
    g.save(); g.translate(R(x), R(y - 6)); g.rotate(sw);
    FX.outl(g, [[-2, 0], [2, 0], [5, 5], [6, 12], [9, 15], [-9, 15], [-6, 12], [-5, 5]], BRASS, a);
    g.fillStyle = hexA(BRASS[0], a); g.fillRect(-1, 15, 3, 3); g.fillStyle = hexA('#ffffff', a * 0.8); g.fillRect(-4, 6, 1, 6);
    g.restore();
  },
  fin_timeShatter(g, f, A, u, w, ground) { // 깨지는 시간: 둘레 공기가 유리판처럼 금 가고 산산이 흩어진다
    const x = f.x, y = f.y, r = f.r, k = ease(cl(A / 0.15)), br = cl((A - 0.18) / 0.8);
    if (ground) { if (br > 0) FX.ringBand(g, x, y, r * (0.4 + 0.6 * br), 3, GLASS, (1 - br) * 0.8, f.seed); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 1, rate: 0.6 }); sfx('crack', { vol: 0.9, rate: 0.9 }); });
    if (br <= 0) { for (let i = 0; i < 14; i++) { const an = f.seed + i * TAU / 14, pts = [[x, y - 10]]; let X = x, Y = y - 10; for (let d = 0; d < r * k; d += 6) { X += Math.cos(an + (rnd(i * 5 + d) - 0.5) * 0.8) * 6; Y += Math.sin(an + (rnd(i * 5 + d) - 0.5) * 0.8) * 6 * 0.62; pts.push([X, Y]); } stampLine(g, pts, () => 1, [GLASS[0], '#ffffff', '#ffffff'], 0.9); } return; }
    this.finOnce(f, 'c', () => { for (let i = 0; i < 40; i++) { const an = Math.random() * TAU, d = Math.random() * r; this.parts.push({ x: x + Math.cos(an) * d, y: y - 10 + Math.sin(an) * d * 0.62, vx: Math.cos(an) * 60, vy: -40 - Math.random() * 40, t: 0.8, max: 0.8, color: i % 3 ? '#cfe8ff' : '#ffffff', g: 300, size: 1 + (i % 4 === 0) }); } });
    for (let i = 0; i < 22; i++) { const an = f.seed + i * TAU / 22 + rnd(i) * 0.3, d = r * (0.25 + rnd(i * 2) * 0.7) + 30 * br, fall = 50 * br * br;
      const X = x + Math.cos(an) * d, Y = y - 10 + Math.sin(an) * d * 0.62 + fall, s = 5 + rnd(i * 3) * 5, rot = an + br * 4 * (rnd(i) - 0.5);
      FX.outl(g, [[X + Math.cos(rot) * s, Y + Math.sin(rot) * s], [X + Math.cos(rot + 2.2) * s * 0.7, Y + Math.sin(rot + 2.2) * s * 0.7], [X + Math.cos(rot + 4) * s * 0.8, Y + Math.sin(rot + 4) * s * 0.8]], GLASS, (1 - br) * 0.9); }
  },

  // ── 특이점 ──
  fin_voidPull(g, f, A, u, w, ground) { if (ground) return; const a = 1 - u; for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + A * 2, d = f.r * (1 - ((u * 1.6 + rnd(i) * 0.5) % 1)); streak(g, f.x + Math.cos(an + 0.4) * d, f.y - 6 + Math.sin(an + 0.4) * d * 0.62, an + 0.4, 10, i % 2 ? ARC[2] : '#ffffff', a * 0.8, 1); } },
  fin_accretion(g, f, A, u, w, ground) { // 강착 원반: 검은 점 둘레를 도는 빛 조각 → 터질 때 흩어진다
    if (ground) return; const t = A - f.at;
    if (t < 0) { for (let i = 0; i < 18; i++) { const an = A * (5 + (i % 3)) + i * TAU / 18, d = f.r * (0.6 + rnd(i) * 0.5) * (1 - A / f.at * 0.4); FX.px(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.4, hexA(i % 3 ? ARC[2] : '#ffffff', 0.9), 2); } return; }
    const k = ease(cl(t / 0.5)), a = 1 - cl(t / 0.6); for (let i = 0; i < 18; i++) { const an = f.at * (5 + (i % 3)) + i * TAU / 18, d = f.r * (0.6 + 1.8 * k); FX.shard(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.5, an + 1.2, 6, 1.5, ARC, a); }
  },
  fin_blackHole(g, f, A, u, w, ground) { // 검은 구: 가장자리에 비틀린 빛 고리 · 빨려드는 빛줄 · 끝에 하얗게 터진다
    const x = f.x, y = f.y - (f.small ? 8 : 16), grow = ease(cl(A / 0.4)), end = A - f.hold, rr = f.r * grow * (end > 0 ? 1 - cl(end / 0.1) : 1);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, f.rr * 0.5 * grow, f.rr * 0.3 * grow, f.seed, 0.3), '#0a0410', 0.5 * (end > 0 ? 1 - cl(end / 0.3) : 1), 1.6);
      if (end > 0 && end < 0.6 && !f.small) FX.ringBand(g, f.x, f.y, 30 + 90 * ease(end / 0.6), 4, ARC, 1 - end / 0.6, f.seed); return; }
    if (end > 0 && !f.small) { const k = cl(end / 0.6); this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.6 }); this.finChips(x, y, ['#ffffff', ARC[2], '#ffffff'], 30, 220, 60, true); });
      ditherShape(g, FX.discShape(x, y, 50 * ease(k) + 10, 36 * ease(k) + 8, f.seed, 0.4), '#ffffff', 1 - k, 1.6); FX.glint(g, x, y, 30 * (1 - k), '#ffffff'); return; }
    if (rr < 1) return;
    for (let i = 0; i < (f.small ? 8 : 18); i++) { const an = i * TAU / 18 + A * 1.5, d = f.rr * 0.8 * (1 - ((A * 0.9 + rnd(i)) % 1)); streak(g, x + Math.cos(an) * d, y + Math.sin(an) * d * 0.6, an + 0.5, 8, i % 3 ? ARC[2] : '#ffffff', 0.7, 1); }
    const disk = (half) => { for (let i = 0; i < 46; i++) { const an = i / 46 * TAU + A * 2.4, sn = Math.sin(an); if ((sn < 0) !== (half < 0)) continue; for (let j = 0; j < 3; j++) { const d = rr * (1.35 + j * 0.28 + rnd(i * 3 + j) * 0.15); FX.px(g, x + Math.cos(an) * d, y + sn * d * 0.28, hexA(j === 0 ? '#ffffff' : j === 1 ? ARC[2] : ARC[1], 0.9 - j * 0.2), j ? 1 : 2); } } };
    disk(-1); // 원반 뒤쪽 반
    ditherShape(g, FX.discShape(x, y, rr + 2, rr + 2, f.seed, 0.05), ARC[1], 0.7, 1.5); // 빛 테
    ditherShape(g, FX.discShape(x, y, rr, rr, f.seed, 0.02), '#000000', 1, 1.05);
    disk(1); // 원반 앞쪽 반 (검은 구 앞을 가로지른다)
  },

  // ── 번개 ──
  fin_chainBolt(g, f, A, u, w, ground) { // 마디를 잇는 번개 (떨린다)
    if (ground) return; this.finOnce(f, 's', () => { sfx('cast', { vol: f.thin ? 0.3 : 0.6, rate: 2 }); for (const q of f.pts.slice(1)) this.finChips(q.x, q.y, BOLT, f.thin ? 2 : 5, 90, 30, true); });
    const a = 1 - cl((u - 0.5) / 0.5), sd = Math.floor(A * 24);
    for (let i = 0; i < f.pts.length - 1; i++) { const p1 = f.pts[i], p2 = f.pts[i + 1]; zig(g, p1.x, p1.y, p2.x, p2.y, sd + i * 7, BOLT, a, f.thin ? 1 : 2, f.thin ? 4 : 7); }
    for (const q of f.pts.slice(1)) FX.glint(g, q.x, q.y, (f.thin ? 4 : 7) * a, '#ffffff', a);
  },
  fin_skyBolt(g, f, A, u, w, ground) { // 하늘에서 내리치는 벼락 (갈라진 잔가지 · 땅에 별꼴 금 · 번쩍)
    const big = f.big ? 1.8 : 1, top = f.y - 160, a = 1 - cl((u - 0.25) / 0.75);
    if (ground) { const k = ease(cl(A / 0.2)); for (let i = 0; i < 6; i++) { const an = (f.seed || 0) + i * TAU / 6, pts = [[f.x, f.y]]; let X = f.x, Y = f.y; for (let d = 0; d < 14 * big * k; d += 3) { X += Math.cos(an + (rnd(i * 9 + d) - 0.5)) * 3; Y += Math.sin(an + (rnd(i * 9 + d) - 0.5)) * 1.8; pts.push([X, Y]); } stampLine(g, pts, () => 0.8, ['#1a1404', '#c8a020', '#fff0a0'], a); }
      ditherShape(g, FX.discShape(f.x, f.y, 16 * big, 8 * big, 0, 0.2), '#fff8c0', 0.5 * a * (1 - u), 1.6); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.7 * big, rate: 1.6 }); sfx('cast', { vol: 0.5, rate: 2.2 }); this.finChips(f.x, f.y, BOLT, 8 * big, 120, 60, true); });
    if (u > 0.55) return; const sd = Math.floor(A * 20) + (f.seed || 0) * 31;
    const pts = zig(g, f.x + 10, top, f.x, f.y, sd, BOLT, 1, 2 * big, 12 * big);
    for (let i = 0; i < 2 + (f.big ? 2 : 0); i++) { const q = pts[2 + i * 2] || pts[1]; zig(g, q[0], q[1], q[0] + (rnd(sd + i) - 0.5) * 50, q[1] + 20 + rnd(i + sd) * 20, sd + i * 5, BOLT, 0.8, 1, 5); }
    FX.glint(g, f.x, f.y - 2, 12 * big * (1 - u), '#ffffff');
  },
  fin_discharge(g, f, A, u, w, ground) { if (ground) return; const a = 1 - u, sd = Math.floor(A * 30); this.finOnce(f, 's', () => sfx('cast', { vol: 0.3, rate: 2.6 })); for (let i = 0; i < 5; i++) { const an = (f.seed || 0) + i * TAU / 5 + sd * 0.3, d = f.r * (0.4 + 0.6 * ease(u)); zig(g, f.x, f.y, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, sd + i, BOLT, a, 1, 3); } },
  fin_boltNet(g, f, A, u, w, ground) { // 번개 그물: 마디를 잇는 줄이 떨며 남는다
    const L = (f.ids || []).map((id) => enemyAt(w, id)).filter(Boolean); if (L.length < 2) return; const a = 0.55 + 0.45 * Math.sin(A * 30), sd = Math.floor(A * 16);
    if (ground) { for (const e of L) ditherShape(g, FX.discShape(e.x, e.y + 2, 9, 4, 0, 0.2), '#fff4a0', 0.3 * a, 1.4); return; }
    for (let i = 0; i < L.length - 1; i++) zig(g, L[i].x, L[i].y - 6, L[i + 1].x, L[i + 1].y - 6, sd + i * 3, BOLT, a * 0.8, 1, 5);
    for (const e of L) FX.glint(g, e.x, e.y - 6, 3 + 2 * Math.sin(A * 20 + e.id), '#ffffff', 0.9);
  },
  fin_stormCloud(g, f, A, u, w, ground) { // 먹구름 (내리칠 자리 위 · 안에서 번쩍)
    const a = cl(A / 0.3) * (1 - cl((A - f.max + 0.4) / 0.4)), y = f.y - 120;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, f.r * 0.8, f.r * 0.45, f.seed || 1, 0.3), '#10141c', 0.35 * a, 1.6); return; }
    const fl = (A * 7 | 0) % 5 === 0 ? 1 : 0;
    for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + A * 0.3, d = f.r * 0.45 * (0.5 + rnd(i) * 0.5), cx = f.x + Math.cos(an) * d, cy = y + Math.sin(an) * d * 0.3, rr = f.r * 0.22 * (0.8 + rnd(i * 3) * 0.5);
      ditherShape(g, FX.discShape(cx, cy, rr, rr * 0.6, i, 0.3), fl ? '#5a6478' : '#232838', 0.85 * a, 1.4);
      ditherShape(g, FX.discShape(cx - 2, cy - rr * 0.3, rr * 0.6, rr * 0.3, i + 4, 0.3), fl ? '#c8d0e0' : '#3a4256', 0.7 * a, 1.2); }
  },
  fin_shockPool(g, f, A, u, w, ground) { // 전기 웅덩이: 바닥에 지지직 기는 짧은 번개
    const a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, f.r, f.r * 0.6, f.seed, 0.3), '#3a3410', 0.35 * a, 1.5); return; }
    const sd = Math.floor(A * 14); for (let i = 0; i < 4; i++) { const an = rnd(sd + i) * TAU, d = rnd(sd * 3 + i) * f.r * 0.8, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6, b = an + 1.5; zig(g, x, y, x + Math.cos(b) * 12, y + Math.sin(b) * 6, sd + i, BOLT, a * 0.9, 1, 3); }
  },

  // ── 원소 폭주 ──
  fin_elemRing(g, f, A, u, w, ground) { // 불은 불 고리 그림 · 서리는 결정 고리 · 번개는 갈라진 고리
    const k = ease(u), r = f.r * (0.3 + 0.7 * k), a = 1 - u;
    if (f.el === 'fire') { if (ground) return; g.globalAlpha = a; const im = fireRingSprite(R(r), fr(A), 16); g.save(); g.translate(R(f.x), R(f.y)); g.scale(1, 0.62); g.drawImage(im, -im.ox, -im.oy); g.restore(); g.globalAlpha = 1; return; }
    if (f.el === 'ice') { if (ground) { FX.ringBand(g, f.x, f.y, r, 2, ICE, a, 4); return; } for (let i = 0; i < 10; i++) { const an = i * TAU / 10; crystal(g, f.x + Math.cos(an) * r, f.y + Math.sin(an) * r * 0.62, 8 * (1 - u), 2, Math.cos(an) * 0.6, a); } return; }
    if (ground) return; const sd = Math.floor(A * 24); for (let i = 0; i < 8; i++) { const a0 = i * TAU / 8, a1 = a0 + TAU / 8; zig(g, f.x + Math.cos(a0) * r, f.y - 4 + Math.sin(a0) * r * 0.62, f.x + Math.cos(a1) * r, f.y - 4 + Math.sin(a1) * r * 0.62, sd + i, BOLT, a, 1, 3); }
  },
  fin_elemOrbs(g, f, A, u, w, ground) { // 둘레를 도는 세 원소 구슬 (불 · 얼음 · 번개)
    if (ground) return; const p = w.player, a = 1 - cl((A - f.max + 0.3) / 0.3);
    for (let i = 0; i < 3; i++) { const an = w.t * 3.2 + i * TAU / 3, x = p.x + Math.cos(an) * f.r, y = p.y - 6 + Math.sin(an) * f.r * 0.62, back = Math.sin(an) < 0, P = [EL.fire, ICE, BOLT][i];
      if (back !== !!this._orbBack) { /* 앞 · 뒤 순서는 한 장면 안에서 위아래로만 */ }
      for (let j = 1; j < 5; j++) { const b = an - j * 0.18; FX.px(g, p.x + Math.cos(b) * f.r, p.y - 6 + Math.sin(b) * f.r * 0.62, hexA(P[1], a * (1 - j / 5)), 2); }
      if (i === 0) { const im = fireballSprite(5, fr(A)); g.globalAlpha = a; g.drawImage(im, R(x - im.ox), R(y - im.oy)); g.globalAlpha = 1; }
      else if (i === 1) FX.outl(g, [[x, y - 5], [x + 3, y], [x, y + 5], [x - 3, y]], ICE, a);
      else { ditherShape(g, FX.discShape(x, y, 3, 3, 0, 0), BOLT[1], a, 1.6); zig(g, x - 4, y - 3, x + 4, y + 3, Math.floor(A * 20) + i, BOLT, a, 1, 2); }
    }
  },
  fin_elemPop(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 'p', () => this.finChips(f.x, f.y, EL[f.el] || BOLT, 5, 70, 30, true)); FX.glint(g, f.x, f.y, 5 * (1 - u), (EL[f.el] || BOLT)[2]); },
  fin_elemShot(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / f.ft); if (k >= 1) return; const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 14, P = EL[f.el] || BOLT; streak(g, x, y, Math.atan2(f.y2 - f.y, f.x2 - f.x), 12, P[1], 0.8, 2); ditherShape(g, FX.discShape(x, y, 3, 3, 0, 0), P[1], 1, 1.8); FX.px(g, x - 1, y - 1, '#ffffff'); },
  fin_elemSigil(g, f, A, u, w, ground) { // 발밑 원소 삼각 문양 (꼭짓점마다 불 · 얼음 · 번개)
    const p = w.player, x = p.x, y = p.y + 2, a = cl(A / 0.3) * (1 - cl((A - f.max + 0.4) / 0.4));
    if (!ground) { for (let i = 0; i < 3; i++) { const an = -Math.PI / 2 + i * TAU / 3 + A * 0.8, X = x + Math.cos(an) * f.r, Y = y + Math.sin(an) * f.r * 0.62, P = [EL.fire, ICE, BOLT][i]; if (Math.random() < 0.25) this.parts.push({ x: X, y: Y, vx: 0, vy: -30, t: 0.5, max: 0.5, color: P[2], g: -10, size: 1 }); } return; }
    ditherShape(g, FX.annulus(x, y, f.r, 2, 3), '#e8a8ff', 0.6 * a, 1.4);
    const V = [0, 1, 2].map((i) => { const an = -Math.PI / 2 + i * TAU / 3 + A * 0.8; return [x + Math.cos(an) * f.r, y + Math.sin(an) * f.r * 0.62]; });
    for (let i = 0; i < 3; i++) { const P = [EL.fire, ICE, BOLT][i], [x1, y1] = V[i], [x2, y2] = V[(i + 1) % 3]; for (let j = 1; j < 9; j++) { const q = j / 9, X = lerp(x1, x2, q), Y = lerp(y1, y2, q); if (j % 3 === 0) { FX.px(g, X - 1, Y - 1, hexA(P[0], a), 3); FX.px(g, X, Y, hexA(P[2], a)); } else FX.px(g, X, Y, hexA(P[1], a * 0.8)); } ditherShape(g, FX.discShape(x1, y1, 4, 3, i, 0.2), P[1], a, 1.5); FX.px(g, x1, y1 - 1, hexA('#ffffff', a)); }
  },
  fin_emberFall(g, f, A, u, w, ground) { // 작은 불덩이가 내리꽂힌다
    const t = A - f.at; if (ground) { if (t < 0) ditherShape(g, FX.discShape(f.x, f.y, 8, 4, 0, 0), '#200400', 0.4, 1.3); else { const a = 1 - cl(t / 0.5); ditherShape(g, FX.discShape(f.x, f.y, 14, 8, f.seed, 0.4), '#e04a14', a * 0.6, 1.4); } return; }
    if (t < 0) { const k = 1 - A / f.at, x = f.x + 30 * k, y = f.y - 110 * k; g.save(); g.translate(R(x), R(y)); g.rotate(Math.atan2(110, -30) + Math.PI); const tl = cometSprite(24, 5, fr(A)); g.drawImage(tl, -tl.ox, -tl.oy); g.restore(); const im = fireballSprite(6, fr(A)); g.drawImage(im, R(x - im.ox), R(y - im.oy)); return; }
    this.finOnce(f, 'h', () => { sfx('hit', { vol: 0.6, rate: 0.8 }); this.finChips(f.x, f.y, EL.fire, 10, 100, 50); });
    if (t < 0.35) { const im = fireballSprite(R(6 + 10 * t / 0.35), fr(A)); g.globalAlpha = 1 - t / 0.35; g.drawImage(im, R(f.x - im.ox), R(f.y - 4 - im.oy)); g.globalAlpha = 1; }
  },

  // ── 시간 감속장 ──
  fin_hourglass(g, f, A, u, w, ground) { // 모래시계: 모래가 위에서 아래로 · 끝에 뒤집힌다 / 멈춘 모래면 장판 위 모래알이 공중에 떠 있다
    const T = f.T, k = cl(A / T), a = cl(A / 0.3) * (1 - cl((A - T - 0.3) / 0.3));
    if (ground) { if (f.hang) for (let i = 0; i < 30; i++) { const an = rnd(i) * TAU, d = Math.sqrt(rnd(i * 3)) * f.r * 0.9; FX.px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, hexA('#000000', 0.25 * a), 2); } return; }
    if (f.hang && A < T) for (let i = 0; i < 30; i++) { const an = rnd(i) * TAU, d = Math.sqrt(rnd(i * 3)) * f.r * 0.9, h = 18 + rnd(i * 5) * 26 + Math.sin(A * 2 + i) * 1.5; FX.px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62 - h * ease(cl(A / 0.6)), hexA(i % 3 ? SAND[1] : SAND[2], a), i % 4 ? 1 : 2); }
    const flip = f.flip && A > T ? ease(cl((A - T) / 0.25)) * Math.PI : 0, x = f.x, y = f.y - 30 + Math.sin(A * 2) * 1.5;
    g.save(); g.translate(R(x), R(y)); g.rotate(flip);
    FX.outl(g, [[-7, -12], [7, -12], [7, -10], [-7, -10]], BRASS, a, false); FX.outl(g, [[-7, 10], [7, 10], [7, 12], [-7, 12]], BRASS, a, false);
    for (const s of [-1, 1]) { g.fillStyle = hexA(BRASS[0], a); g.fillRect(s * 6 - 1, -10, 2, 20); }
    g.fillStyle = hexA(GLASS[1], a * 0.45); g.beginPath(); g.moveTo(-5, -10); g.lineTo(5, -10); g.lineTo(1, 0); g.lineTo(5, 10); g.lineTo(-5, 10); g.lineTo(-1, 0); g.closePath(); g.fill();
    const top = 1 - k, bot = k; g.fillStyle = hexA(SAND[1], a);
    if (top > 0.02) { g.beginPath(); g.moveTo(-4 * top - 1, -1 - 8 * top); g.lineTo(4 * top + 1, -1 - 8 * top); g.lineTo(0, -1); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(-5, 10); g.lineTo(5, 10); g.lineTo(0, 10 - 8 * bot); g.closePath(); g.fill();
    if (k < 1) { g.fillStyle = hexA(SAND[2], a); g.fillRect(0, -1, 1, 11 - 8 * bot); }
    g.fillStyle = hexA('#ffffff', a * 0.7); g.fillRect(-4, -8, 1, 5);
    g.restore();
  },
  fin_sandBurst(g, f, A, u, w, ground) { // 모래가 쏟아져 터진다 (멈춘 모래면 위에서 한꺼번에 내리꽂힌다)
    const k = ease(u), a = 1 - u;
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, f.r * (0.5 + 0.5 * k), f.r * 0.6 * (0.5 + 0.5 * k), f.seed, 0.4), SAND[1], a * 0.55, 1.6); for (let i = 0; i < 14; i++) { const an = f.seed + i * TAU / 14, d = f.r * (0.5 + 0.55 * k) * (0.85 + rnd(i) * 0.3); ditherShape(g, FX.discShape(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, 5, 3, i, 0.5), SAND[i % 2 ? 1 : 2], a * 0.7, 1.4); } return; }
    this.finOnce(f, 'b', () => { sfx(f.big ? 'hitHeavy' : 'crack', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y, SAND, f.big ? 40 : 20, f.big ? 200 : 130, 80); });
    if (f.big && u < 0.3) for (let i = 0; i < 30; i++) { const an = rnd(i) * TAU, d = Math.sqrt(rnd(i * 3)) * f.r * 0.9, h = (18 + rnd(i * 5) * 26) * (1 - u / 0.3); streak(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62 - h, Math.PI / 2, 8, SAND[2], 0.9, 1); }
    for (let i = 0; i < 10; i++) { const an = f.seed + i * TAU / 10; ditherShape(g, FX.discShape(f.x + Math.cos(an) * f.r * 0.6 * k, f.y - 6 + Math.sin(an) * f.r * 0.4 * k - 10 * Math.sin(Math.PI * u), 6 + 4 * (1 - u), 4, i, 0.5), i % 2 ? SAND[1] : SAND[2], a * 0.8, 1.6); }
  },
  fin_gearRing(g, f, A, u, w, ground) { // 장판 가장자리를 도는 톱니 여섯 (반은 몸 뒤 · 반은 앞 — 바닥 층에 다 둔다)
    if (!ground) return; const a = cl(A / 0.3) * (1 - cl((A - f.max + 0.3) / 0.3));
    for (let i = 0; i < 6; i++) { const an = A * 0.9 + i * TAU / 6; gear(g, f.x + Math.cos(an) * f.r * 0.88, f.y + Math.sin(an) * f.r * 0.88 * 0.62, 7, 8, -A * 4 + i, BRASS, a, 0.62); }
  },

  // ── 중력 붕괴 ──
  fin_crunch(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 'c', () => { sfx('hitArmor', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 6, ARC, 6 + f.n * 2, 100, 40, true); }); for (let i = 0; i < 6; i++) { const an = i * TAU / 6; ditherShape(g, FX.crescPts(f.x, f.y - 6, an, 8 + 14 * ease(u), 2.5, 1.2, 0.7), ARC[2], 1 - u, 1.3); } },
  fin_gravCrater(g, f, A, u, w, ground) { // 꺼진 땅: 둥글게 내려앉은 바닥 · 갈라진 금 · 떠올랐다 떨어지는 돌
    const t = A - f.at; if (t < 0) return; const a = 1 - cl((A - f.max + 0.6) / 0.6), k = ease(cl(t / 0.2));
    if (ground) { const Rr = f.r * 0.75 * k; // 꺼진 바닥: 가운데로 갈수록 짙고 · 테는 들쭉날쭉한 흙덩이 · 밖으로 금
      ditherShape(g, FX.discShape(f.x, f.y, Rr, Rr * 0.58, f.seed, 0.45), '#2a1c18', 0.55 * a, 1.5); ditherShape(g, FX.discShape(f.x, f.y + 1, Rr * 0.5, Rr * 0.28, f.seed + 2, 0.5), '#0e0808', 0.6 * a, 1.4);
      for (let i = 0; i < 16; i++) { const an = f.seed + i * TAU / 16 + rnd(i) * 0.2, d = Rr * (0.92 + rnd(i * 2) * 0.16), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.58, sz = 1.5 + rnd(i * 3) * 2; FX.outl(g, [[x - sz, y], [x - sz * 0.3, y - sz], [x + sz, y - sz * 0.3], [x + sz * 0.5, y + sz * 0.6]], ['#1a1010', '#6a5a50', '#a89880'], a, false); }
      for (let i = 0; i < 7; i++) { const an = f.seed * 2 + i * TAU / 7, pts = [[f.x + Math.cos(an) * Rr, f.y + Math.sin(an) * Rr * 0.58]]; let X = pts[0][0], Y = pts[0][1]; for (let d = 0; d < 16 * k; d += 3) { X += Math.cos(an + (rnd(i * 4 + d) - 0.5)) * 3; Y += Math.sin(an + (rnd(i * 4 + d) - 0.5)) * 1.9; pts.push([X, Y]); } stampLine(g, pts, (q) => 1 * (1 - q), ['#0a0606', '#3a2a24', '#6a5a50'], a * 0.9); }
      return; }
    this.finOnce(f, 'h', () => { sfx('crack', { vol: 0.8, rate: 0.6 }); this.addDecal?.('crater', f.x, f.y, f.r * 0.6, 4); });
    for (let i = 0; i < 7; i++) { const an = f.seed * 2 + i * TAU / 7, d = f.r * (0.3 + rnd(i) * 0.6), x = f.x + Math.cos(an) * d, y0 = f.y + Math.sin(an) * d * 0.6, up = cl(t / 0.3), dn = cl((t - 0.3) / 0.12), h = 18 * up * (1 - dn); if (dn >= 1 && t > 0.6) continue;
      const s = 2 + rnd(i * 3) * 2; FX.outl(g, [[x - s, y0 - h], [x - s * 0.3, y0 - h - s], [x + s, y0 - h - s * 0.4], [x + s * 0.6, y0 - h + s * 0.6]], ['#1a1010', '#6a5a50', '#b8a890'], a); }
  },
  fin_gravLift(g, f, A, u, w, ground) { // 중력 역전: 보랏빛 기둥 같은 끌림 없이 — 땅에서 돌 조각이 떠오르고 · 내리꽂히면 땅이 꺼진다
    const t = A - f.at;
    if (ground) { const a = t < 0 ? cl(A / 0.3) : 1 - cl(t / 0.8); for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12 + A * 0.6, d = f.r * (0.2 + rnd(i) * 0.75); ditherShape(g, FX.discShape(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 + 2, 3, 1.5, i, 0.2), '#000000', 0.3 * a, 1.3); }
      if (t > 0 && t < 0.5) FX.ringBand(g, f.x, f.y, f.r * (0.5 + ease(t / 0.5)), 3, ['#1a1010', '#6a5a50', '#b8a890'], 1 - t / 0.5, f.seed); return; }
    if (t >= 0) { this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.6 }); this.finChips(f.x, f.y, ['#1a1010', '#6a5a50', '#b8a890'], 30, 180, 60); this.addDecal?.('crater', f.x, f.y, f.r * 0.5, 4); }); return; }
    const k = A / f.at, h = 34 * Math.sin(Math.PI * k * 0.5) ** 0.7;
    for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12 + A * 0.6, d = f.r * (0.2 + rnd(i) * 0.75), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6 - h * (0.6 + rnd(i * 5) * 0.6), s = 3 + rnd(i * 3) * 3, rot = A * (2 + rnd(i));
      FX.outl(g, [[x + Math.cos(rot) * s, y + Math.sin(rot) * s], [x + Math.cos(rot + 2) * s, y + Math.sin(rot + 2) * s], [x + Math.cos(rot + 4) * s, y + Math.sin(rot + 4) * s]], ['#1a1010', '#6a5a50', '#b8a890'], 1);
      FX.px(g, x, y + 3 + (A * 20 + i) % 6, hexA(ARC[2], 0.6)); }
  },
  fin_slamDust(g, f, A, u, w, ground) { if (ground) { FX.ringBand(g, f.x, f.y, 6 + 18 * ease(u), 2, ['#1a1010', '#6a5a50', '#b8a890'], 1 - u, f.x); return; } for (let i = 0; i < 4; i++) { const an = Math.PI + i * Math.PI / 3; ditherShape(g, FX.discShape(f.x + Math.cos(an) * 10 * ease(u), f.y - 2 + Math.sin(an) * 3, 4 + 3 * u, 3, i, 0.4), '#a89880', (1 - u) * 0.6, 1.5); } },

  // ── 되감기 ──
  fin_gearShield(g, f, A, u, w, ground) { // 돌아오면 몸을 감싸는 톱니 둘 (앞뒤로 나눠 그린다)
    const p = w.player, a = 1 - u; const back = ground; // 뒤 톱니는 바닥 층(몸 뒤), 앞 톱니는 공중 층
    const an = A * 3 + (back ? Math.PI : 0), x = p.x + Math.cos(an) * 12, y = p.y - 8 + Math.sin(an) * 5;
    if ((Math.sin(an) < 0) === back) gear(g, x, y, 5, 8, A * 6, BRASS, a);
  },
  fin_handTrace(g, f, A, u, w, ground) { // 되감은 길을 따라 시곗바늘 칼날이 거꾸로 달린다
    if (ground) return; const pts = f.pts, n = pts.length - 1, k = ease(cl(A / 0.45)), i = Math.min(n - 1, Math.floor(k * n)), q = k * n - i, a = 1 - cl((A - 0.45) / 0.25);
    const x = lerp(pts[i].x, pts[i + 1].x, q), y = lerp(pts[i].y, pts[i + 1].y, q) - 8, ang = Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
    stampLine(g, pts.slice(0, i + 2).map((p) => [p.x, p.y - 8]), (t) => (t > 0.7 ? 1 : 0), [BRASS[0], BRASS[1], BRASS[2]], a * 0.6);
    const sp = A * 20; for (let j = 0; j < 2; j++) hand(g, x, y, sp + j * Math.PI, j ? 9 : 13, 2, j ? BRASS : GLASS, a, 1);
    gear(g, x, y, 3, 6, -sp, BRASS, a);
  },
  fin_timeRipple(g, f, A, u, w, ground) { // 돌아온 자리에서 퍼지는 시간 물결 (거꾸로 도는 눈금)
    const k = ease(u), a = 1 - u, r = f.r * (0.3 + 0.7 * k);
    if (ground) return;
    this.finOnce(f, 's', () => { sfx('echo', { vol: 0.7, rate: 0.7 }); this.finChips(f.x, f.y - 6, BRASS, 12, 140, 50); });
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, d = r * 0.9; gear(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.62, 3 + (i % 2), 6, -A * 9, BRASS, a); }
    for (let i = 0; i < 4; i++) { const an = -A * 6 + i * TAU / 4; ditherShape(g, FX.crescPts(f.x, f.y - 6, an, r * 0.7, 3, 1.1, 0.62), BRASS[2], a * 0.7, 1.4); }
  },
};

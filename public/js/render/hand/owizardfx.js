// 마법사 독창 스킬 핵 단계 그림 (sim/hand/owizard.js 의 사건 { t: 'fin', s: 'owz…' }) — HandFxMethods 에 붙는다 (this = Renderer)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { flameSprite } from '../pxfx.js';
import { stampLine, streak, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const fr = (A, k = 12) => Math.floor(A * k) & 3;
const at = (w, f) => { const e = f.id != null ? enemyAt(w, f.id) : null; return e ? { x: e.x, y: e.y } : { x: f.x, y: f.y }; };
// 포물선으로 날아가는 자리 (f.x, f.y → f.x2, f.y2 · f.ft 동안 · 높이 h)
const arc = (f, A, h) => { const k = cl(A / f.ft), H = h * Math.sin(Math.PI * k); return { k, x: lerp(f.x, f.x2, k), y: lerp(f.y, f.y2, k) - H, gy: lerp(f.y, f.y2, k), H }; };
// 들쭉날쭉 금 (끝으로 가늘어진다)
function crackPts(x1, y1, x2, y2, seed, jag = 4, step = 6) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(2, R(L / step)), o = [[x1, y1]];
  for (let i = 1; i < n; i++) { const k = i / n, j = (rnd(seed * 7 + i) - 0.5) * 2 * jag; o.push([x1 + dx * k + nx * j, y1 + dy * k + ny * j]); }
  o.push([x2, y2]); return o;
}
const crack = (g, pts, th, C, a, upto = 1) => { const n = Math.min(pts.length, Math.max(2, R(pts.length * upto))); if (pts.length < 2) return; stampLine(g, pts.slice(0, n), (q) => Math.max(0.6, th * (1 - q * 0.8)), C, a); };
function flame(g, x, y, h, A, i, a = 1, hue) { const im = flameSprite(R(h), fr(A + i * 0.31), 1, hue); if (!im) return; g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.globalAlpha = 1; }
function star5(g, x, y, r, rot, P, a) { const o = []; for (let i = 0; i < 10; i++) { const an = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; o.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]); } FX.outl(g, o, P, a); }
function blot(g, x, y, r, seed, P, a) { // 먹 · 쇳물 얼룩: 들쭉날쭉 판 + 튄 방울
  ditherShape(g, FX.discShape(x, y, r * 0.8, r * 0.48, seed, 0.9), P[0], a * 0.8, 1.25);
  ditherShape(g, FX.discShape(x - r * 0.15, y - r * 0.1, r * 0.45, r * 0.26, seed + 3, 0.8), P[1], a * 0.7, 1.2);
  for (let i = 0; i < 3; i++) { const an = seed * 2 + i * 2.1 + rnd(seed + i), L = r * (0.8 + rnd(seed * 3 + i) * 0.5); // 튀어 나간 손가락 자국 (끝에 방울)
    stampLine(g, [[x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.3], [x + Math.cos(an) * L, y + Math.sin(an) * L * 0.6]], (q) => Math.max(0.5, 2 * (1 - q)), [P[0], P[0], P[1]], a * 0.85);
    g.fillStyle = hexA(P[0], a); g.fillRect(R(x + Math.cos(an) * (L + 2)), R(y + Math.sin(an) * (L + 2) * 0.6), 2, 1); }
  FX.px(g, x - r * 0.3, y - r * 0.25, hexA(P[2], a * 0.7));
}
function scale(g, x, y, ang, s, P, a) { // 용 비늘: 끝이 뾰족한 방패꼴 + 가운데 골
  const c = Math.cos(ang), n = Math.sin(ang), at2 = (u, v) => [x + c * u - n * v, y + n * u + c * v];
  FX.outl(g, [at2(-s, -s * 0.7), at2(s * 0.2, -s * 0.8), at2(s * 1.2, 0), at2(s * 0.2, s * 0.8), at2(-s, s * 0.7), at2(-s * 0.6, 0)], P, a);
  const q1 = at2(-s * 0.5, 0), q2 = at2(s * 0.8, 0); stampLine(g, [q1, q2], () => 1, [P[0], P[0], P[1]], a * 0.8);
}
function feather(g, x, y, ang, L, P, a) { // 깃: 깃대 + 양옆 깃가지 (끝으로 짧아진다)
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  for (let i = 0; i <= L; i++) { const bx = x - c * i, by = y - s * i, w2 = i < 2 ? 0 : Math.min(3, (L - i) * 0.5 + 1) * (i > L - 2 ? 0.4 : 1);
    g.fillStyle = hexA(P[0], a); g.fillRect(R(bx + nx * (w2 + 1)), R(by + ny * (w2 + 1)), 1, 1); g.fillRect(R(bx - nx * (w2 + 1)), R(by - ny * (w2 + 1)), 1, 1);
    for (let k = -w2; k <= w2; k++) { if ((i + R(k)) % 3 === 0 && Math.abs(k) > 0.5) continue; g.fillStyle = hexA(Math.abs(k) < 0.6 ? P[2] : P[1], a); g.fillRect(R(bx + nx * k - c * Math.abs(k) * 0.4), R(by + ny * k - s * Math.abs(k) * 0.4), 1, 1); } }
}
const beam = (g, x1, y1, x2, y2, P, a, th = 1.2) => stampLine(g, [[x1, y1], [x2, y2]], () => th, [P[0], P[1], P[2]], a);
const ghostFx = (self, f, key, x, y, dir, life, tint) => self.finOnce(f, key, () => self.fx.push({ k: 'ghost', x, y, t: life, max: life, dir: dir || 1, tint }));
const SHADE = 'brightness(0.35) sepia(1) hue-rotate(220deg) saturate(2.2)';
// 시계판 (바닥 · 타원) — 끊긴 테 · 큰 눈금 열둘
function dialG(g, x, y, r, P, a, seed, sy = 0.62) {
  for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, r0 = r - (i % 3 ? 6 : 11); stampLine(g, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0 * sy], [x + Math.cos(an) * (r - 2), y + Math.sin(an) * (r - 2) * sy]], () => (i % 3 ? 1 : 2), [P[0], P[1], P[2]], a); }
}

export const OWizardFxMethods = {
  // ── 환영 분신 ──
  fin_owzGash(g, f, A, u, w, ground) { // 그림자 금: 비스듬한 칼자국이 벌어졌다 먹빛으로 아문다
    if (ground) return; const k = ease(cl(A / 0.12)), a = 1 - cl((A - 0.15) / 0.3), c = Math.cos(f.ang), s = Math.sin(f.ang), L = 13 * k;
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.4, rate: 1.4 }); this.finChips(f.x, f.y, f.P, 5, 60, 20, true); });
    ditherShape(g, (sc) => [[f.x - c * L, f.y - s * L], [f.x - s * 2.5 * sc, f.y + c * 2.5 * sc], [f.x + c * L, f.y + s * L], [f.x + s * 2.5 * sc, f.y - c * 2.5 * sc]], f.P[1], a, 1.6);
    stampLine(g, [[f.x - c * L * 0.9, f.y - s * L * 0.9], [f.x + c * L * 0.9, f.y + s * L * 0.9]], (q) => 1.4 * Math.sin(Math.PI * q) + 0.4, [f.P[0], f.P[2], '#ffffff'], a);
  },
  fin_owzLure(g, f, A, u, w, ground) { // 홀리는 실: 적에게서 환영 쪽으로 먹빛 실이 감겨 든다
    if (ground) return; const a = Math.sin(Math.PI * u);
    for (const id of f.ids || []) { const e = enemyAt(w, id); if (!e) continue; // 적의 몸에서 뜯겨 나온 그림자 가닥 둘이 꼬불꼬불 환영 쪽으로 흘러간다 (줄이 아니라 짧은 가닥)
      const dx = f.x - e.x, dy = f.y - 10 - (e.y - 8), L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      for (let j = 0; j < 2; j++) { const k0 = cl(u * 1.3 - j * 0.3), pts = []; if (k0 <= 0) continue;
        for (let i = 0; i <= 5; i++) { const k = k0 * (0.55 + i * 0.09), wv = Math.sin(k * 9 + A * 14 + id + j * 2) * 5 * (1 - k); pts.push([e.x + dx * k + nx * wv, e.y - 8 + dy * k + ny * wv]); }
        stampLine(g, pts, (q) => 0.4 + q * 1.1, [f.P[0], f.P[1], f.P[2]], a * 0.85); } }
  },
  fin_owzPhantom(g, f, A, u, w, ground) { // 둘째 환영: 내 모습 그림자 · 발밑에서 먹빛 김이 올라온다
    ghostFx(this, f, 'g', f.x, f.y, f.dir, f.max, SHADE);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 3, 8, 3, 2, 0.4), f.P[0], 0.45 * (1 - u), 1.4); return; }
    for (let i = 0; i < 4; i++) { const k = (A * 0.9 + i / 4) % 1; FX.px(g, f.x - 5 + i * 3 + Math.sin(A * 4 + i) * 2, f.y - k * 18, hexA(f.P[i % 2 ? 1 : 2], (1 - k) * (1 - u))); }
  },
  fin_owzSiege(g, f, A, u, w, ground) { // 환영 포위: 잔상 여섯이 둘러섰다가 한꺼번에 가운데를 꿰뚫고 지나간다
    if (ground) return; const c = at(w, f);
    for (let i = 0; i < 6; i++) { const an = f.seed + i * TAU / 6, ox = c.x + Math.cos(an) * 42, oy = c.y + Math.sin(an) * 28;
      if (A < f.at) { ghostFx(this, f, 'g' + i, ox, oy, Math.cos(an) > 0 ? -1 : 1, f.at, SHADE); continue; }
      const k = cl((A - f.at) / 0.12), tx = c.x - Math.cos(an) * 42, ty = c.y - Math.sin(an) * 28, hx = lerp(ox, tx, k), hy = lerp(oy, ty, k), b = 1 - cl((A - f.at - 0.12) / 0.4);
      stampLine(g, [[ox, oy - 8], [hx, hy - 8]], (q) => 0.5 + q * 1.5, [f.P[0], f.P[1], f.P[2]], b * 0.9); }
    if (A >= f.at) { this.finOnce(f, 'h', () => { sfx('dash', { vol: 0.7, rate: 0.8 }); this.finChips(c.x, c.y - 8, f.P, 14, 110, 30, true); }); const b = 1 - cl((A - f.at) / 0.4); FX.glint(g, c.x, c.y - 8, 12 * b, f.P[2], b); }
  },

  // ── 자리 바꾸기 장난 ──
  fin_owzEmberRoad(g, f, A, u, w, ground) { // 바꾼 두 자리 사이 땅에 불씨가 줄지어 남는다 (드문드문 · 크기가 다르다)
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); if (L < 4) return; const a = 1 - cl((A - f.max + 0.5) / 0.5), n = Math.max(2, R(L / 9));
    for (let i = 0; i < n; i++) { const k = (i + rnd(f.seed + i) * 0.7) / n, x = lerp(f.x, f.x2, k) + (rnd(i * 3 + f.seed) - 0.5) * 6, y = lerp(f.y, f.y2, k) + (rnd(i * 5 + f.seed) - 0.5) * 4;
      if (ground) { ditherShape(g, FX.discShape(x, y + 1, 3 + rnd(i) * 2, 2, i, 0.5), '#2a0a04', a * 0.7, 1.3); FX.px(g, x, y, hexA('#ff8a2a', a * (0.5 + 0.5 * Math.sin(A * 9 + i)))); continue; }
      if (rnd(i + f.seed * 2) < 0.45) flame(g, x, y, 2 + rnd(i * 7 + f.seed) * 3, A, i, a); }
  },
  fin_owzFuse(g, f, A, u, w, ground) { // 도화선: 머리 위에 꼬인 심지가 타 들어가며 불똥이 튄다
    if (ground) return; const c = at(w, f), x = c.x, y = c.y - 22, left = 1 - u;
    const pts = []; for (let i = 0; i <= 10; i++) { const k = i / 10; pts.push([x - 6 + k * 12, y - Math.sin(k * 5) * 3]); }
    const n = Math.max(2, R(11 * left)); stampLine(g, pts.slice(0, n), () => 1, ['#2a1a0a', '#8a6a3a', '#c8a060'], 1);
    const tip = pts[n - 1]; FX.glint(g, tip[0], tip[1], 3 + (fr(A, 20) & 1) * 2, '#ffe08a');
    if (fr(A, 30) === 0) this.finChips(tip[0], tip[1], f.P, 2, 50, 30, true);
  },
  fin_owzCracker(g, f, A, u, w, ground) { // 폭죽: 붉은 종이 조각이 흩날리고 불꽃 별이 터진다
    if (ground) { if (u < 0.6) ditherShape(g, FX.discShape(f.x, f.y + 8, 9, 4, f.seed, 0.6), '#1a0804', 0.5 * (1 - u), 1.4); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.6 }); this.finChips(f.x, f.y, ['#3a0804', '#e02a2a', '#ffe08a'], 12, 130, 60); });
    const k = ease(u), a = 1 - u;
    for (let i = 0; i < 7; i++) { const an = f.seed + i * TAU / 7, d = 6 + k * 20; star5(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.8, 2.5 * a + 1, an, f.P, a); }
    if (u < 0.25) FX.glint(g, f.x, f.y, 9 * (1 - u * 4), '#fff4c0');
  },
  fin_owzCrackerString(g, f, A, u, w, ground) { // 폭죽 줄: 지나온 자리를 잇는 붉은 폭죽 일곱이 차례로 터진다
    const P = f.pts; if (!P || P.length < 2) return; const n = 7;
    for (let i = 0; i < n; i++) { const k = i / (n - 1) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(k)), fk = k - j, x = lerp(P[j][0], P[j + 1][0], fk), y = lerp(P[j][1], P[j + 1][1], fk), T = 0.2 + i * 0.12, t = A - T;
      if (ground) { if (t > 0) ditherShape(g, FX.discShape(x, y + 1, 6 + (i === n - 1 ? 8 : 0), 3, i, 0.6), '#1a0804', 0.6 * (1 - cl(t / 1)), 1.3); continue; }
      if (t < 0) { FX.outl(g, [[x - 2, y - 5], [x + 2, y - 5], [x + 2, y], [x - 2, y]], ['#3a0804', '#c82a1a', '#ffb090'], 1, false); FX.px(g, x, y - 6, hexA('#ffe08a', 0.6 + 0.4 * Math.sin(A * 30 + i))); continue; }
      this.finOnce(f, 'p' + i, () => { sfx(i === n - 1 ? 'hitHeavy' : 'hit', { vol: 0.5, rate: 1.7 }); this.finChips(x, y - 3, ['#3a0804', '#e02a2a', '#ffe08a'], i === n - 1 ? 16 : 5, i === n - 1 ? 150 : 90, 50); });
      const b = 1 - cl(t / 0.35), big = i === n - 1 ? 2 : 1; if (b > 0) for (let s = 0; s < 5; s++) { const an = i + s * TAU / 5, d = (4 + 10 * big) * ease(1 - b); star5(g, x + Math.cos(an) * d, y - 3 + Math.sin(an) * d * 0.7, 1.5 + b * 1.5 * big, an, f.P, b); } }
  },

  // ── 역린의 불길 ──
  fin_owzScaleMail(g, f, A, u, w, ground) { // 비늘 갑옷: 어깨 · 등에 붉게 달아오른 비늘 몇 장이 박혀 숨쉰다
    if (ground) return; const p = w.player, d = p.dir || 1, a = 1 - cl((A - f.max + 0.4) / 0.4);
    for (const [ox, oy, an] of [[-4, -15, -2.2], [4, -15, -0.9], [-6 * d, -10, d > 0 ? 3 : 0], [-3 * d, -6, d > 0 ? 2.6 : 0.5]]) scale(g, p.x + ox, p.y + oy, an, 2.2, ['#3a0a04', '#c83a14', '#ffd070'], a * (0.75 + 0.25 * Math.sin(A * 8 + ox)));
  },
  fin_owzScale(g, f, A, u, w, ground) { // 불붙은 비늘이 빙글 돌며 튀어 땅에 꽂힌다
    const q = arc(f, A, 22);
    if (ground) { if (q.k >= 1) ditherShape(g, FX.discShape(f.x2, f.y2 + 1, 4, 2, f.x2, 0.5), '#2a0a04', 0.6 * (1 - u), 1.3); return; }
    if (q.k < 1) { scale(g, q.x, q.y, A * 14 + f.spin, 3, ['#3a0a04', '#e04a14', '#ffd070'], 1); flame(g, q.x, q.y + 2, 3, A, f.spin, 0.8); return; }
    this.finOnce(f, 'l', () => this.finChips(f.x2, f.y2, ['#2a0802', '#e04a14', '#ffd070'], 4, 50, 30));
    const a = 1 - cl((A - f.ft) / (f.max - f.ft)); scale(g, f.x2, f.y2 - 2, -Math.PI / 2 + 0.3, 3, ['#2a0802', '#a02a10', '#ff9040'], a); flame(g, f.x2, f.y2, 3, A, 1, a * 0.7);
  },
  fin_owzBreath(g, f, A, u, w, ground) { // 용의 숨: 입에서 불혀가 길게 뻗어 나가며 끝이 갈라진다
    const L = f.len * ease(cl(A / 0.2)), c = Math.cos(f.ang), s = Math.sin(f.ang), a = 1 - cl((A - 0.45) / 0.35);
    if (ground) { for (let d = 10; d < L; d += 12) ditherShape(g, FX.discShape(f.x + c * d, f.y + 10 + s * d, 4 + d * 0.06, 2.5, d, 0.6), '#2a0a04', a * 0.5, 1.3); return; }
    for (let d = 4, i = 0; d < L; d += 6, i++) { const wob = Math.sin(d * 0.15 - A * 20) * (2 + d * 0.05), x = f.x + c * d - s * wob, y = f.y + s * d + c * wob;
      flame(g, x, y + 4 + d * 0.02, 4 + d * 0.05 + rnd(i + f.seed) * 2, A, i, a); }
    this.finOnce(f, 'o', () => sfx('windup', { vol: 0.6, rate: 1.4 }));
  },
  fin_owzScaleRain(g, f, A, u, w, ground) { // 비늘 소나기: 하늘에서 비늘이 비스듬히 꽂힌다
    const k = cl(A / f.ft), x = f.x2, y = lerp(f.y, f.y2, k * k);
    if (ground) { if (k < 1) ditherShape(g, FX.discShape(x, f.y2 + 1, 2 + k * 3, 1.5 + k, f.spin, 0.3), '#000000', 0.3 * k, 1.2); else ditherShape(g, FX.discShape(x, f.y2 + 1, 5, 2.5, f.spin, 0.6), '#2a0a04', 0.6 * (1 - cl((A - f.ft) / 0.9)), 1.3); return; }
    if (k < 1) { streak(g, x, y, -Math.PI / 2, 10, '#ff8a2a', 0.7, 1); scale(g, x, y, Math.PI / 2 + Math.sin(f.spin) * 0.3, 3.5, ['#3a0a04', '#e04a14', '#ffd070'], 1); return; }
    this.finOnce(f, 'l', () => { this.finChips(x, f.y2, ['#2a0802', '#e04a14', '#ffd070'], 5, 70, 40); if (f.spin % 4 === 0) sfx('hit', { vol: 0.4, rate: 1.5 }); });
    const a = 1 - cl((A - f.ft) / 0.9); scale(g, x, f.y2 - 3, -Math.PI / 2 + Math.sin(f.spin) * 0.4, 3.5, ['#2a0802', '#a02a10', '#ff9040'], a); flame(g, x, f.y2, 4, A, f.spin, a);
  },

  // ── 깨지는 잔영 ──
  fin_owzShadeKnife(g, f, A, u, w, ground) { // 깨진 잔영이 그림자 칼이 되어 날아간다
    if (ground) return; const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 6, k), an = Math.atan2(f.y2 - 6 - f.y, f.x2 - f.x);
    if (k < 1) { streak(g, x, y, an, 14, f.P[1], 0.8, 1); FX.shard(g, x - Math.cos(an) * 6, y - Math.sin(an) * 6, an, 9, 2, f.P, 1); return; }
    this.finOnce(f, 'h', () => { sfx('hit', { vol: 0.4, rate: 1.3 }); this.finChips(x, y, f.P, 6, 70, 20, true); });
    const b = 1 - cl((A - f.ft) / 0.2); FX.glint(g, x, y, 5 * b, f.P[2], b);
  },
  fin_owzInkBlot(g, f, A, u, w, ground) { // 칼이 박힌 자리에 번진 먹
    if (!ground) return; const k = ease(cl(A / 0.25)), a = 1 - cl((A - f.max + 0.5) / 0.5); blot(g, f.x, f.y, f.r * k, f.seed, f.P, a * 0.85);
  },
  fin_owzMirrorShards(g, f, A, u, w, ground) { // 남은 잔영이 깨져 거울 조각이 사방에서 한 적에게 쏟아진다
    if (ground) return; const c = at(w, f), n = f.n || 6;
    for (let i = 0; i < n; i++) { const an = f.seed + i * TAU / n + rnd(i) * 0.3, d0 = 60 + rnd(i * 3) * 20, k = ease(cl((A - i * 0.015) / f.at)), d = d0 * (1 - k);
      if (k >= 1) continue; const x = c.x + Math.cos(an) * d, y = c.y - 8 + Math.sin(an) * d * 0.65, dir = an + Math.PI;
      streak(g, x, y, dir, 8, f.P[2], 0.7, 1); FX.shard(g, x, y, dir, 6, 2.5, ['#0e0818', '#8a6ac8', '#ffffff'], 1); }
    if (A >= f.at) { this.finOnce(f, 'h', () => { sfx('freeze', { vol: 0.6, rate: 1.5 }); this.finChips(c.x, c.y - 8, ['#0e0818', '#8a6ac8', '#ffffff'], 16, 130, 40, true); }); const b = 1 - cl((A - f.at) / 0.4); FX.glint(g, c.x, c.y - 8, 13 * b, '#ffffff', b); }
  },

  // ── 세 번의 날갯짓 ──
  fin_owzFeather(g, f, A, u, w, ground) { // 깃털 칼: 날아가 땅에 꽂힌다 (서리면 꽂힌 깃에 성에)
    const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 2, k), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), P = f.frost ? f.P : ['#1a2030', '#c8d0e0', '#ffffff'];
    if (ground) { if (k >= 1 && f.frost) ditherShape(g, FX.discShape(f.x2, f.y2 + 1, 5, 2.5, f.x2, 0.6), '#a4d4f0', 0.5 * (1 - cl((A - f.max + 0.4) / 0.4)), 1.3); return; }
    if (k < 1) { feather(g, x, y, an, 8, P, 1); return; }
    const a = 1 - cl((A - f.max + 0.3) / 0.3); feather(g, f.x2, f.y2 - 5, an * 0.3 + 1.2, 7, P, a);
    if (f.frost && fr(A, 4) === 0) FX.px(g, f.x2 + (rnd(R(A * 4)) - 0.5) * 6, f.y2 - 4, hexA('#ffffff', a));
  },
  fin_owzFrostPin(g, f, A, u, w, ground) { // 얼어붙은 적: 발밑에서 서리 결정이 솟아 무릎까지 덮는다
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 2, 10, 4, f.x, 0.5), f.P[1], 0.5 * (1 - u), 1.4); return; }
    const k = ease(cl(A / 0.15)), a = 1 - cl((A - 0.6) / 0.3);
    for (let i = 0; i < 5; i++) { const ox = (i - 2) * 4, h = (6 + rnd(i + f.x) * 6) * k; FX.shard(g, f.x + ox, f.y + 2, -Math.PI / 2 + (i - 2) * 0.25, h, 2, f.P, a); }
  },
  fin_owzDownbeat(g, f, A, u, w, ground) { // 내리치는 날갯짓: 바람 결이 위에서 눌러 오고 땅에 먼지 물결
    if (A < f.at) { if (ground) return; const k = A / f.at; for (let i = 0; i < 7; i++) { const x = f.x + (i - 3) * 9 + Math.sin(i * 2) * 3, y = f.y - 50 + k * 44; streak(g, x, y, -Math.PI / 2, 10, '#e8f0ff', 0.8 * k, 1); } return; }
    const t = (A - f.at) / (f.max - f.at), a = 1 - t;
    if (ground) { FX.ringBand(g, f.x, f.y, f.r * ease(t) + 4, 2, ['#5a4a30', '#a08a60', '#e0d0a8'], a * 0.8, f.seed); return; }
    this.finOnce(f, 'h', () => { sfx('heavySwing', { vol: 0.6, rate: 1.2 }); this.finChips(f.x, f.y, ['#5a4a30', '#a08a60', '#e0d0a8'], 12, 120, 20); });
    for (let i = 0; i < 8; i++) { const an = f.seed + i * TAU / 8, d = f.r * ease(t); streak(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, an, 7, '#e8f0ff', a, 1); }
  },
  fin_owzGreatWing(g, f, A, u, w, ground) { // 큰 날개 둘이 양옆에서 펼쳐졌다 앞에서 가위처럼 닫힌다 (깃 결 · 끝 깃 갈라짐)
    if (ground) return; const p = { x: f.x, y: f.y - 10 }, close = A < f.at ? A / f.at : 1, a = 1 - cl((A - f.at) / (f.max - f.at));
    for (const s of [1, -1]) { const base = f.ang + s * (1.6 - close * 1.5);
      for (let i = 0; i < 9; i++) { const k = i / 8, L = f.r * (0.45 + 0.55 * Math.sin(Math.PI * (0.25 + k * 0.6))), an = base - s * k * 0.5;
        feather(g, p.x + Math.cos(an) * L, p.y + Math.sin(an) * L * 0.7, an, 12 + R(k * 6), f.P, a * (0.65 + 0.35 * k)); } }
    if (A >= f.at) { this.finOnce(f, 'h', () => { sfx('swing', { vol: 0.8, rate: 0.7 }); this.finChips(p.x + Math.cos(f.ang) * 70, p.y + Math.sin(f.ang) * 50, f.P, 14, 140, 20, true); }); }
  },

  // ── 흘러내리는 금모래 ──
  fin_owzSandPour(g, f, A, u, w, ground) { // 위에서 쏟아지는 모래 줄기 셋 (알갱이가 성기게 흘러내리고 바닥에 모래 더미가 쌓인다)
    const P = f.pts; if (!P?.length) return; const a = 1 - cl((A - f.max + 0.4) / 0.4);
    for (let j = 0; j < P.length; j++) { const [x, y] = P[j];
      if (ground) { ditherShape(g, FX.discShape(x, y + 1, 5 + cl(A / 2) * 6, 2.5 + cl(A / 2) * 2, j * 5, 0.7), f.P[1], a * 0.7, 1.3); continue; }
      for (let i = 0; i < 18; i++) { const k = (A * 1.4 + rnd(i * 7 + j)) % 1, gx = x + (rnd(i + j * 31) - 0.5) * 5 * (0.4 + k); if (rnd(i * 3 + R(A * 6)) < 0.2) continue;
        FX.px(g, gx, y - 64 + k * 64, hexA(f.P[i % 4 === 0 ? 2 : 1], a * (0.2 + 0.8 * k))); }
      if (fr(A, 8) === j % 4) FX.px(g, x + (rnd(R(A * 8) + j) - 0.5) * 10, y - 1, hexA(f.P[2], a)); }
  },
  fin_owzSandFunnel(g, f, A, u, w, ground) { // 개미지옥: 둘레의 모래 결이 짧게 끌리며 가운데로 흘러들고 · 가운데가 꺼진다
    const a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 1, 14, 8, f.seed, 0.6), f.P[0], a * 0.55, 1.3); return; }
    for (let i = 0; i < 26; i++) { const an = f.seed + i * 2.39, k = 1 - ((A * 0.6 + rnd(i)) % 1), d = f.r * (0.15 + 0.85 * k), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.62;
      streak(g, x, y, an + Math.PI + 0.35, 4 + k * 5, f.P[i % 3 ? 1 : 2], a * (0.4 + 0.5 * (1 - k)), 1); }
  },
  fin_owzHourglass(g, f, A, u, w, ground) { // 모래시계가 떠올라 뒤집히고 모래가 다시 흐른다
    if (ground || A < f.at - 0.4) return; const x = f.x, y = f.y - 50, t = A - (f.at - 0.4), rot = Math.PI * ease(cl(t / 0.4)), a = 1 - cl((A - f.max + 0.4) / 0.4);
    const c = Math.cos(rot), s = Math.sin(rot), P = (u2, v) => [x + u2 * c - v * s, y + u2 * s + v * c];
    for (const sg of [1, -1]) FX.outl(g, [P(-7, -10 * sg), P(7, -10 * sg), P(1.5, -1 * sg), P(-1.5, -1 * sg)], ['#5a3c06', '#e8d8a0', '#ffffff'], a * 0.85, false);
    for (const sg of [1, -1]) stampLine(g, [P(-9, -11 * sg), P(9, -11 * sg)], () => 2, ['#2a1a06', '#b8862a', '#ffe08a'], a);
    if (t > 0.4) { const fl = cl((t - 0.4) / 1.5); ditherShape(g, (sc) => [P(-5 * (1 - fl), -8 * sc), P(5 * (1 - fl), -8 * sc), P(1, -2), P(-1, -2)], f.P[1], a, 1.2); ditherShape(g, (sc) => [P(-6 * fl, 9 * sc), P(6 * fl, 9 * sc), P(1, 9 - 6 * fl), P(-1, 9 - 6 * fl)], f.P[1], a, 1.2);
      for (let i = 0; i < 5; i++) FX.px(g, x, y + ((A * 3 + i / 5) % 1) * 40, hexA(f.P[2], a)); }
  },
  fin_owzSandTomb(g, f, A, u, w, ground) { // 모래 무덤: 적 둘레로 모래가 솟아 덮었다가 무너져 내린다
    const k = A < f.at ? ease(A / f.at) : 1 - cl((A - f.at) / 0.6), a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 2, 16, 7, f.seed, 0.4), f.P[1], a * 0.6, 1.4); return; }
    if (k <= 0.02) return; const H = 24 * k;
    ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 12; i++) { const q = i / 12, an = Math.PI * q; o.push([f.x - Math.cos(an) * 14 * sc, f.y + 3 - Math.sin(an) * H * (0.8 + rnd(f.seed + i) * 0.3) * sc]); } return o; }, f.P[1], a, 1.25);
    for (let i = 0; i < 8; i++) FX.px(g, f.x - 10 + i * 3, f.y + 2 - H * 0.6 * Math.sin(Math.PI * (i + 1) / 9) - rnd(i) * 3, hexA(f.P[2], a));
    if (A >= f.at) this.finOnce(f, 'h', () => { sfx('step', { vol: 0.6, rate: 0.7 }); this.finChips(f.x, f.y - 6, f.P, 12, 100, 40); });
  },

  // ── 갚아야 할 시간 ──
  fin_owzDebtClock(g, f, A, u, w, ground) { // 언 적 머리 위의 회중시계: 초침이 째깍째깍 돈다
    if (ground) return; const c = at(w, f), x = c.x, y = c.y - 26, a = 1 - cl((A - f.max + 0.2) / 0.2);
    ditherShape(g, FX.discShape(x, y, 6, 6, 1, 0), f.P[0], a, 1); ditherShape(g, FX.discShape(x, y, 5, 5, 1, 0), '#fff4d0', a * 0.95, 1);
    FX.px(g, x - 1, y - 8, hexA(f.P[1], a), 2); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; FX.px(g, x + Math.cos(an) * 4, y + Math.sin(an) * 4, hexA(f.P[0], a)); }
    const an = -Math.PI / 2 + Math.floor(A * 3) * (TAU / 12); stampLine(g, [[x, y], [x + Math.cos(an) * 4, y + Math.sin(an) * 4]], () => 1, ['#2a1a06', '#2a1a06', '#5a3c06'], a);
  },
  fin_owzDebtChain(g, f, A, u, w, ground) { // 빚진 적들을 잇는 금 사슬 (고리가 번갈아 서고 눕는다) → 2초에 끊긴다
    if (ground || A > 2.05) { if (!ground && A > 2.05) this.finOnce(f, 'b', () => sfx('hitArmor', { vol: 0.6, rate: 1.3 })); return; }
    const pts = [[f.x, f.y]]; for (const id of f.ids || []) { const e = enemyAt(w, id); if (e) pts.push([e.x, e.y]); } if (pts.length < 2) return;
    const a = ease(cl(A / 0.3));
    for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], L = Math.hypot(x2 - x1, y2 - y1), sag = Math.min(10, L * 0.08);
      for (let d = 3, j = 0; d < L - 3; d += 5, j++) { const k = d / L, x = lerp(x1, x2, k), y = lerp(y1, y2, k) - 8 + Math.sin(Math.PI * k) * sag;
        if (j % 2) { g.fillStyle = hexA('#2a1a06', a); g.fillRect(R(x - 2), R(y - 1), 5, 3); g.fillStyle = hexA('#e0b040', a); g.fillRect(R(x - 1), R(y - 1), 3, 1); g.fillRect(R(x - 1), R(y + 1), 3, 1); }
        else { g.fillStyle = hexA('#2a1a06', a); g.fillRect(R(x - 1), R(y - 2), 3, 5); g.fillStyle = hexA('#ffe08a', a); g.fillRect(R(x), R(y - 1), 1, 3); } } }
  },
  fin_owzDebtCrack(g, f, A, u, w, ground) { // 이자: 적 앞에 유리처럼 금이 쩍 간다
    if (ground) return; const a = 1 - u;
    this.finOnce(f, 'c', () => { sfx('crack', { vol: 0.5, rate: 1.5 }); this.finChips(f.x, f.y, f.P, 8, 80, 30, true); });
    for (let i = 0; i < 6; i++) { const an = f.seed + i * TAU / 6, L = 8 + rnd(i + f.seed) * 6; crack(g, crackPts(f.x, f.y, f.x + Math.cos(an) * L, f.y + Math.sin(an) * L, f.seed + i, 1.5, 3), 1.2, [f.P[0], f.P[1], '#ffffff'], a, ease(cl(A / 0.1))); }
  },
  fin_owzReckon(g, f, A, u, w, ground) { // 청산: 내 둘레 땅에 큰 시계판 · 2초째부터 긴 바늘이 한 바퀴 쓸고 간다
    const p = w.player, x = p.x, y = p.y, a = A < 0.3 ? A / 0.3 : 1 - cl((A - f.max + 0.3) / 0.3);
    if (ground) { dialG(g, x, y, f.r, f.P, a * 0.8, 3); return; }
    const t = A - f.at, an = t < 0 ? -Math.PI / 2 : -Math.PI / 2 + Math.min(1, t) * TAU, c = Math.cos(an), s = Math.sin(an) * 0.62;
    if (t >= 0) { this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.8, rate: 0.6 }));
      for (let i = 1; i <= 8; i++) { const b = an - i * 0.07; for (let d = 20; d < f.r; d += 9) FX.px(g, x + Math.cos(b) * d, y + Math.sin(b) * d * 0.62, hexA(f.P[2], a * (1 - i / 9))); } }
    FX.outl(g, [[x - s * 3, y + c * 3], [x + c * f.r * 0.85 - s * 2, y + s * f.r * 0.85 + c * 2], [x + c * f.r, y + s * f.r], [x + c * f.r * 0.85 + s * 2, y + s * f.r * 0.85 - c * 2], [x + s * 3, y - c * 3]], ['#2a1a06', '#b8862a', '#ffe08a'], a);
  },

  // ── 번지는 먹물 ──
  fin_owzInkDrop(g, f, A, u, w, ground) { // 튄 먹 방울이 떨어져 얼룩이 된다
    const q = arc(f, A, 18);
    if (ground) { if (q.k >= 1) blot(g, f.x2, f.y2, 9 * ease(cl((A - f.ft) / 0.2)), f.x2, f.P, 0.85 * (1 - cl((A - f.max + 0.4) / 0.4))); return; }
    if (q.k < 1) { ditherShape(g, FX.discShape(q.x, q.y, 2.5, 3, 1, 0.2), f.P[0], 1, 1); FX.px(g, q.x - 1, q.y - 1, hexA(f.P[2], 0.8)); }
  },
  fin_owzInkHand(g, f, A, u, w, ground) { // 먹 속에서 손이 솟아 적의 발목을 움켜쥔다 (양옆에서 손가락이 휘어 감기고 · 끝이 안으로 굽는다)
    const c = at(w, f), k = A < 0.2 ? ease(A / 0.2) : A > 0.75 ? 1 - cl((A - 0.75) / 0.25) : 1, grip = ease(cl((A - 0.15) / 0.2));
    if (ground) { blot(g, c.x, c.y + 2, 9, f.seed, f.P, 0.7 * k); return; }
    if (k <= 0.05) return;
    for (let i = 0; i < 4; i++) { const sd = i < 2 ? -1 : 1, j = i % 2, bx = c.x + sd * (6 + j * 2), by = c.y + 3 - j, h = (7 + j * 3 + rnd(i + f.seed) * 2) * k, tipx = c.x + sd * (6 - grip * 7) * (1 - j * 0.3), tipy = by - h;
      stampLine(g, [[bx, by], [bx + sd * 2, by - h * 0.55], [lerp(bx + sd * 2, tipx, 0.6), tipy - 1], [tipx, tipy + 2 * grip]], (q) => 1.8 - q * 1.1, [f.P[0], f.P[1], f.P[2]], 1); }
    if (A > 0.2) this.finOnce(f, 'g', () => sfx('reaction', { vol: 0.5, rate: 0.8 }));
  },
  fin_owzBrush(g, f, A, u, w, ground) { // 붓질 한 획: 굵게 눌렀다 가늘게 빠지는 먹 획 · 끝에 갈라진 붓 자국
    if (!ground) { if (A < 0.25) { const k = A / 0.25; FX.px(g, lerp(f.x, f.x2, k), lerp(f.y, f.y2, k) - 2, hexA('#ffffff', 0.8)); } return; }
    const k = ease(cl(A / 0.25)), a = 1 - cl((A - f.max + 0.5) / 0.5), L = Math.hypot(f.x2 - f.x, f.y2 - f.y) || 1, nx = -(f.y2 - f.y) / L, ny = (f.x2 - f.x) / L;
    const th = (q) => (q < 0.12 ? 3 + q * 40 : 7.8 * (1 - q) ** 0.6 + 1) * (0.85 + rnd(R(q * 30) + f.seed) * 0.3);
    ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 20; i++) { const q = i / 20 * k; o.push([lerp(f.x, f.x2, q) + nx * th(q) * sc, lerp(f.y, f.y2, q) + ny * th(q) * sc]); } for (let i = 20; i >= 0; i--) { const q = i / 20 * k; o.push([lerp(f.x, f.x2, q) - nx * th(q) * sc, lerp(f.y, f.y2, q) - ny * th(q) * sc]); } return o; }, f.P[0], a, 1.25);
    for (let j = -2; j <= 2; j++) { const pts = []; for (let i = 0; i <= 10; i++) { const q = (0.7 + i * 0.03) * k; if (q > k) break; pts.push([lerp(f.x, f.x2, q) + nx * j * 2.5, lerp(f.y, f.y2, q) + ny * j * 2.5]); } if (pts.length >= 2 && j % 2) stampLine(g, pts, () => 0.6, [f.P[1], f.P[1], f.P[2]], a * 0.7); }
  },
  fin_owzInkTide(g, f, A, u, w, ground) { // 먹물 바다: 먹이 고르지 않게 밀려 나갔다 빨려 든다 (가장자리는 물결 마루 · 거품 · 끊긴 곳)
    const out = A < f.at ? ease(A / f.at) : 1 - ease(cl((A - f.at) / 0.6)) * 0.8, a = 1 - cl((A - f.max + 0.4) / 0.4), r = f.r * out;
    const rr = (i) => r * (0.78 + rnd(f.seed + i) * 0.3 + Math.sin(A * 5 + i * 1.3) * 0.05);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y, r * 0.8, r * 0.48, f.seed, 0.8), f.P[0], a * 0.6, 1.25); return; }
    if (A >= f.at) this.finOnce(f, 'h', () => { sfx('heavySwing', { vol: 0.7, rate: 0.5 }); this.finChips(f.x, f.y, f.P, 14, 110, 40); });
    for (let i = 0; i < 14; i++) { if (rnd(f.seed * 2 + i) < 0.25) continue; const an = f.seed + i * TAU / 14 + rnd(i) * 0.3, d = rr(i), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6; // 마루 하나: 짧은 휜 결 + 거품
      ditherShape(g, FX.crescPts(x, y, an, 5 + rnd(i) * 3, 2, 1.6, 0.6), f.P[1], a * 0.8, 1.3); FX.px(g, x + Math.cos(an) * 3, y + Math.sin(an) * 2 - 1, hexA(f.P[2], a), 1 + (i % 3 === 0)); }
  },

  // ── 별 지도 떨구기 ──
  fin_owzStarChip(g, f, A, u, w, ground) { // 떨어진 별의 조각이 반짝이며 미끄러진다
    if (ground) return; const k = ease(cl(A / f.ft)), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), a = 1 - cl((A - f.ft) / 0.25);
    star5(g, x, y, 3, A * 10, f.P, a); streak(g, x, y, Math.atan2(f.y2 - f.y, f.x2 - f.x), 7, f.P[2], a * 0.6, 1);
  },
  fin_owzStarLink(g, f, A, u, w, ground) { // 떨어진 자리를 별빛 실로 잇는다 (실 위에 작은 별이 드문드문 · 반짝임이 실을 따라 달린다)
    const P = f.pts; if (ground || !P || P.length < 2) return; const k = ease(cl(A / 0.5)), a = 1 - cl((A - f.max + 0.3) / 0.3), segs = P.length - 1, upto = k * segs;
    for (let i = 0; i < segs; i++) { const m = cl(upto - i); if (m <= 0) break; const [x1, y1] = P[i], [x2, y2] = P[i + 1], ex = lerp(x1, x2, m), ey = lerp(y1, y2, m);
      beam(g, x1, y1 - 3, ex, ey - 3, f.P, a * 0.8, 1);
      for (let j = 1; j < 4; j++) { const q = (j + rnd(i * 4 + j + f.seed) * 0.5 - 0.25) / 4; if (q < m) star5(g, lerp(x1, x2, q), lerp(y1, y2, q) - 3, 1.6 + rnd(j + i) * 1.2, A * 3 + j, f.P, a); }
      if (m < 1) FX.glint(g, ex, ey - 3, 4, f.P[2], a); }
    if (A > 0.5) this.finOnce(f, 'l', () => sfx('echo', { vol: 0.5, rate: 1.5 }));
  },
  fin_owzBigStar(g, f, A, u, w, ground) { // 가운데 큰 별: 높이서 빛 꼬리를 끌고 떨어져 땅에 박히며 터진다
    const k = cl(A / f.at), y = lerp(f.y - 160, f.y - 8, k * k);
    if (ground) { if (k < 1) ditherShape(g, FX.discShape(f.x, f.y + 1, 4 + k * 14, 2 + k * 6, 1, 0.2), '#000000', 0.25 * k, 1.3); else FX.ringBand(g, f.x, f.y, 48 * ease(cl((A - f.at) / 0.4)), 2, f.P, 1 - cl((A - f.at) / 0.7), f.seed); return; }
    if (k < 1) { for (let i = 1; i < 6; i++) star5(g, f.x + Math.sin(i * 2) * 2, y - i * 9, 4 - i * 0.6, A * 4 + i, f.P, 0.8 - i * 0.12); star5(g, f.x, y, 8, A * 6, f.P, 1); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.9 }); this.finChips(f.x, f.y - 6, f.P, 18, 140, 50, true); this.addDecal?.('crater', f.x, f.y + 2, 14, 4); });
    const b = 1 - cl((A - f.at) / 0.6); for (let i = 0; i < 8; i++) { const an = f.seed + i * TAU / 8, d = 10 + 30 * ease(1 - b); star5(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6, 3 * b + 0.5, an, f.P, b); } FX.glint(g, f.x, f.y - 6, 16 * b, f.P[2], b);
  },
  fin_owzStarMap(g, f, A, u, w, ground) { // 별 지도: 땅에 별자리 금이 새겨지고 · 별 자리마다 빛이 위로 솟구쳐 터진다
    const P = f.pts; if (!P || P.length < 2) return; const k = ease(cl(A / f.at)), a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { for (let i = 1; i < P.length; i++) crack(g, crackPts(P[i - 1][0], P[i - 1][1] + 2, P[i][0], P[i][1] + 2, f.seed + i, 2, 7), 1.6, [f.P[0], f.P[1], f.P[2]], a, k); for (const [x, y] of P) for (let i = 0; i < 5; i++) { const an = i * TAU / 5 - Math.PI / 2; crack(g, [[x, y + 2], [x + Math.cos(an) * 12 * k, y + 2 + Math.sin(an) * 8 * k]], 1.4, [f.P[0], f.P[1], f.P[2]], a); } return; }
    if (A < f.at) { for (const [x, y] of P) star5(g, x, y - 4, 2 + k * 3, A * 3, f.P, k); return; }
    this.finOnce(f, 'h', () => { sfx('cast', { vol: 0.8, rate: 0.8 }); for (const [x, y] of P) this.finChips(x, y - 6, f.P, 10, 120, 70, true); });
    const t = cl((A - f.at) / 0.5), b = 1 - t; for (const [x, y] of P) { for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.35; streak(g, x + Math.cos(an) * 30 * t, y - 4 + Math.sin(an) * 40 * t, an + Math.PI, 8, f.P[2], b, 1); } star5(g, x, y - 4 - 20 * t, 6 * b + 1, A * 5, f.P, b); FX.glint(g, x, y - 4, 10 * b, f.P[2], b); }
  },

  // ── 별자리 긋기 ──
  fin_owzStarDust(g, f, A, u, w, ground) { // 이은 줄을 따라 남은 별가루 (반짝이며 내려앉는다)
    const P = f.pts; if (!P || P.length < 2) return; const a = 1 - cl((A - f.max + 0.4) / 0.4);
    for (let i = 1; i < P.length; i++) { const [x1, y1] = P[i - 1], [x2, y2] = P[i], n = Math.max(2, R(Math.hypot(x2 - x1, y2 - y1) / 7));
      for (let j = 0; j < n; j++) { const q = (j + rnd(j * 3 + i + f.seed)) / n, x = lerp(x1, x2, q) + (rnd(j + i * 9) - 0.5) * 8, y = lerp(y1, y2, q) + (rnd(j * 7 + i) - 0.5) * 6, tw = Math.sin(A * 6 + j * 1.7 + i);
        if (ground) { FX.px(g, x, y + 1, hexA(f.P[1], a * 0.5)); continue; }
        if (tw > 0.6) FX.glint(g, x, y - 2, 2, f.P[2], a); else FX.px(g, x, y - 2 - ((A + rnd(j)) % 1) * 3, hexA(f.P[tw > 0 ? 2 : 1], a)); } }
  },
  fin_owzConClose(g, f, A, u, w, ground) { // 별자리가 닫힌다: 마지막 별에서 첫 별로 줄이 돌아오고 · 한가운데에서 별빛이 터진다
    if (ground) return; const P = f.pts, a = 1 - u;
    if (P && P.length >= 3) { const [x1, y1] = P[P.length - 1], [x2, y2] = P[0], k = ease(cl(A / 0.25)); beam(g, x1, y1 - 26, lerp(x1, x2, k), lerp(y1, y2, k) - 26, f.P, a, 1.4); }
    if (A > 0.2) { this.finOnce(f, 'c', () => { sfx('echo', { vol: 0.6, rate: 1.2 }); this.finChips(f.x, f.y - 10, f.P, 12, 100, 40, true); }); const b = 1 - cl((A - 0.2) / 0.5); star5(g, f.x, f.y - 12, 6 * b + 2, A * 4, f.P, b); FX.glint(g, f.x, f.y - 12, 14 * b, f.P[2], b); }
  },
  fin_owzStarGrav(g, f, A, u, w, ground) { // 별의 무게: 새긴 적마다 가운데로 끌리는 빛 결
    if (ground) return; const a = 1 - u;
    for (const id of f.ids || []) { const e = enemyAt(w, id); if (!e) continue; const an = Math.atan2(f.y - e.y, f.x - e.x); for (let i = 0; i < 3; i++) streak(g, e.x - Math.cos(an) * (i * 5 + 4), e.y - 8 - Math.sin(an) * (i * 5 + 4), an, 8, f.P[2], a * (1 - i * 0.3), 1); }
    FX.glint(g, f.x, f.y - 10, 5 + 4 * Math.sin(A * 20), f.P[2], a);
  },
  fin_owzConSlam(g, f, A, u, w, ground) { // 별자리의 형상: 줄과 별이 하늘 높이 떠올랐다가 땅으로 내려찍힌다 (찍힌 자리 금)
    const P = f.pts; if (!P || P.length < 2) return; const k = A < f.at ? (A < f.at * 0.6 ? -ease(A / (f.at * 0.6)) : -1 + ease((A - f.at * 0.6) / (f.at * 0.4))) : 0, H = -k * 70, a = 1 - cl((A - f.max + 0.4) / 0.4);
    if (ground) { if (A >= f.at) for (let i = 1; i < P.length; i++) crack(g, crackPts(P[i - 1][0], P[i - 1][1] + 2, P[i][0], P[i][1] + 2, f.seed + i, 3, 6), 2, ['#2a1a06', f.P[1], f.P[2]], a, ease(cl((A - f.at) / 0.15))); return; }
    if (A < f.at) { for (let i = 1; i < P.length; i++) beam(g, P[i - 1][0], P[i - 1][1] - 20 - H, P[i][0], P[i][1] - 20 - H, f.P, 0.9, 1.6); for (const [x, y] of P) star5(g, x, y - 20 - H, 5, A * 3, f.P, 1); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); for (const [x, y] of P) this.finChips(x, y, f.P, 8, 120, 50, true); });
    const b = 1 - cl((A - f.at) / 0.4); for (const [x, y] of P) FX.glint(g, x, y - 4, 11 * b, f.P[2], b);
  },

  // ── 달궈지는 쐐기 ──
  fin_owzWedgeGlow(g, f, A, u, w, ground) { // 박힌 쐐기가 점점 하얗게 달아오르고 1초마다 불똥이 튄다
    if (ground) return; const c = at(w, f), h = Math.min(1, u * 1.2), x = c.x, y = c.y - 4;
    const col = h < 0.4 ? ['#2a0a04', '#a03a14', '#ff8a2a'] : h < 0.8 ? ['#4a1206', '#ff6a1a', '#ffe08a'] : ['#6a2a06', '#ffd070', '#ffffff'];
    FX.outl(g, [[x - 3, y - 6], [x + 3, y - 6], [x + 1, y + 2], [x - 1, y + 2]], col, 1);
    const tick = Math.floor(A / (f.max / 3)); this.finOnce(f, 't' + tick, () => { if (tick) { sfx('hitArmor', { vol: 0.35, rate: 1.6 }); this.finChips(x, y - 4, ['#4a1206', '#ff8a2a', '#ffe08a'], 6, 90, 50, true); } });
    if (h > 0.5) FX.glint(g, x, y - 6, 2 + h * 3, '#ffe08a', 0.6 + 0.4 * Math.sin(A * 30));
  },
  fin_owzMolten(g, f, A, u, w, ground) { // 쇳물 방울이 날아가 땅에서 끓는 웅덩이가 된다
    const q = arc(f, A, 20);
    if (ground) { if (q.k >= 1) { const a = 1 - cl((A - f.max + 0.5) / 0.5); blot(g, f.x2, f.y2, 8, f.x2, ['#2e0802', '#e0401a', '#ffd070'], a * 0.85); } return; }
    if (q.k < 1) { FX.outl(g, [[q.x - 2, q.y], [q.x, q.y - 2.5], [q.x + 2, q.y], [q.x, q.y + 2]], f.P, 1); streak(g, q.x, q.y, Math.atan2(q.y - f.y, q.x - f.x) , 5, '#ff8a2a', 0.7, 1); return; }
    const a = 1 - cl((A - f.max + 0.5) / 0.5); if (fr(A, 5) === 0) FX.px(g, f.x2 + (rnd(R(A * 5)) - 0.5) * 8, f.y2 - 1, hexA('#ffd070', a));
  },
  fin_owzWedgeFly(g, f, A, u, w, ground) { // 새 쐐기가 쇠빛으로 날아간다
    if (ground) return; const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    streak(g, x, y, an, 12, '#ff8a2a', 0.8, 1); FX.shard(g, x - Math.cos(an) * 7, y - Math.sin(an) * 7, an, 9, 3, f.P, 1);
  },
  fin_owzWedgeSplit(g, f, A, u, w, ground) { // 터진 자리에서 땅이 다섯 갈래로 쩍 갈라지고 금 속이 용암으로 빛난다
    const k = ease(cl(A / 0.2)), a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (!ground) { if (A < 0.4) for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + 0.3; flame(g, f.x + Math.cos(an) * f.len * k, f.y + Math.sin(an) * f.len * 0.7 * k, 6, A, i, 1 - A / 0.4); } return; }
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + 0.3; crack(g, crackPts(f.x, f.y, f.x + Math.cos(an) * f.len, f.y + Math.sin(an) * f.len * 0.7, f.seed + i, 3, 5), 3, ['#1a0402', '#e0401a', '#ffd070'], a, k); }
  },

  // ── 통통 튀는 불씨 ──
  fin_owzSpark(g, f, A, u, w, ground) { // 튈 때 양옆으로 튀는 불똥
    if (ground) return; const q = arc(f, A, 10), a = q.k < 1 ? 1 : 1 - cl((A - f.ft) / 0.2);
    if (q.k < 1) { FX.px(g, q.x, q.y, '#ffe08a', 2); streak(g, q.x, q.y, Math.atan2(f.y2 - f.y, f.x2 - f.x), 5, '#ff8a2a', 0.8, 1); }
    else flame(g, f.x2, f.y2, 4, A, 1, a);
  },
  fin_owzHopScorch(g, f, A, u, w, ground) { // 튄 자리가 그을려 작은 불이 잦아든다
    const a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (ground) { ditherShape(g, FX.discShape(f.x, f.y + 1, 9, 4.5, f.seed, 0.6), '#1a0804', a * 0.7, 1.35); for (let i = 0; i < 4; i++) FX.px(g, f.x - 6 + i * 4, f.y + (rnd(i + f.seed) - 0.5) * 4, hexA('#ff6a1a', a * (0.5 + 0.5 * Math.sin(A * 7 + i)))); return; }
    for (let i = 0; i < 2; i++) { const an = f.seed * 3 + i * 2.6; flame(g, f.x + Math.cos(an) * (3 + rnd(i + f.seed) * 4), f.y + 1 + Math.sin(an) * 2, (2 + rnd(i * 5 + f.seed) * 3) * (1 - u * 0.6), A, i, a); }
  },
  fin_owzHop(g, f, A, u, w, ground) { // 불씨 한 뜀: 포물선 · 꼬리 불티 · 떨어진 자리 작은 불 터짐
    const q = arc(f, A, f.h || 20), big = f.big ? 1.6 : 1;
    if (ground) { if (q.k >= 1 && f.big) ditherShape(g, FX.discShape(f.x2, f.y2 + 1, 18, 8, 3, 0.6), '#1a0804', 0.6 * (1 - u), 1.35); return; }
    if (q.k < 1) { streak(g, q.x, q.y, Math.atan2(q.y - lerp(f.y, f.y2, q.k - 0.05) + q.H, q.x - lerp(f.x, f.x2, q.k - 0.05)) + Math.PI, 7 * big, '#ff8a2a', 0.8, 1); flame(g, q.x, q.y + 3, 4 * big, A, 2, 1); return; }
    this.finOnce(f, 'l', () => { sfx(f.big ? 'hitHeavy' : 'hit', { vol: 0.5, rate: 1.5 }); this.finChips(f.x2, f.y2, ['#4a1206', '#ff6a1a', '#ffe08a'], f.big ? 14 : 5, f.big ? 120 : 70, 40); });
    const b = 1 - cl((A - f.ft) / 0.35); for (let i = 0; i < (f.big ? 6 : 3); i++) { const an = i * TAU / (f.big ? 6 : 3) + f.x2; flame(g, f.x2 + Math.cos(an) * 8 * big * (1 - b * 0.5), f.y2 + Math.sin(an) * 4 * big, 5 * big * b, A, i, b); }
  },
};

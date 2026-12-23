// 스킬 핵 5단계 마무리 그림 (sim/finale.js 의 'fin' 사건 · 2026-12-15 사용자: 크기 · 개수가 아니라 독창적으로)
// 원칙: 맨 원 · 막대 금지 — 짙은 외곽선 + 가운데 색 + 밝은 면, 빛은 디더로 녹게 · 땅에 닿는 것은 바닥 층
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { OPAL } from './origfx.js';
import { hexA } from './color.js';
import { disc } from './renderer.js';
import { ditherShape, ditherPattern } from './dither.js';
import { sprite } from './assets.js';
import { tornadoSprite, TWIST } from './pxfx.js';
import { sfx } from '../audio.js';
import { HandFxMethods } from './handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const cl = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => 1 - (1 - u) ** 3;
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const DECAL = { fire: 'scorch', lava: 'scorch', ice: 'frost', glass: 'frost', poison: 'acid', slime: 'acid', bolt: 'char', holy: 'holy', gold: 'holy', curse: 'arcane', shadow: 'soot', ink: 'soot', blood: 'blood', water: 'wet', bone: 'grave', earth: 'crater', sand: 'crater', metal: 'scuff' };
const HARDP = new Set(['earth', 'sand', 'metal', 'bone']);
const GROUND = new Set(['fissure', 'brand', 'ripple', 'nova2', 'slam', 'spiral', 'eclipse', 'grid0']);
const SND = { constel: ['echo', 1.4], guillo: ['heavySwing', 0.7], bloom: ['cast', 1.2], tide: ['heavySwing', 0.5], hop: ['crack', 1.5], lances: ['cast', 0.9], encircle: ['dash', 0.8], fissure: ['crack', 0.7], bladefall: ['swing', 1.3],
  spiral: ['cast', 1.4], dome: ['windup', 0.6], tether: ['windup', 1.1], disc: ['swing', 0.8], boulder: ['step', 0.6], brand: ['cast', 0.7], comet: ['windup', 0.5], cross: ['cast', 1.6], ripple: ['hitHeavy', 0.6], pendulum: ['heavySwing', 0.6],
  levitate: ['windup', 0.8], nova2: ['echo', 0.8], grid: ['crack', 1.0], harvest: ['reaction', 1.2], crescents: ['swing', 1.1], eclipse: ['windup', 0.4], giant: ['windup', 0.5], xcut: ['swing', 1.5], chains: ['hitArmor', 0.8], echo: ['echo', 0.6],
  maw: ['windup', 0.9], prism: ['cast', 1.8], firework: ['shoot', 0.7], wander: ['windup', 1.2], crystal: ['freeze', 1.0], gather: ['reaction', 0.8], rift: ['windup', 0.5], totem: ['crack', 0.6], mirrors: ['freeze', 1.4] };

// ── 그리기 재료 ──
const poly = (g, pts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); };
function outl(g, pts, P, a = 1, hi = true) { // 짙은 외곽선 + 몸 + 밝은 면
  let cx = 0, cy = 0; for (const q of pts) { cx += q[0]; cy += q[1]; } cx /= pts.length; cy /= pts.length;
  const grow = (s) => pts.map(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + dx / l * s, y + dy / l * s]; });
  poly(g, grow(1.2), hexA(P[0], a)); poly(g, pts, hexA(P[1], a));
  if (hi) poly(g, pts.map(([x, y]) => [cx + (x - cx) * 0.45 - 0.6, cy + (y - cy) * 0.45 - 0.8]), hexA(P[2], a * 0.9));
}
const px = (g, x, y, col, s = 1) => { g.fillStyle = col; g.fillRect(R(x), R(y), s, s); };
// 반짝 (네 갈래 빛 · 가늘게 줄어드는 끝)
function glint(g, x, y, r, col, a = 1) {
  if (r < 1) return; g.fillStyle = hexA(col, a);
  for (let i = -r; i <= r; i++) { const w = Math.abs(i) < r * 0.25 ? 2 : 1; g.fillRect(R(x + i), R(y - (w - 1) / 2), 1, w); g.fillRect(R(x - (w - 1) / 2), R(y + i * 0.8), w, 1); }
  g.fillStyle = hexA('#ffffff', a); g.fillRect(R(x) - 1, R(y) - 1, 2, 2);
  const d = R(r * 0.35); for (let i = 1; i <= d; i++) { g.fillRect(R(x + i), R(y + i), 1, 1); g.fillRect(R(x - i), R(y + i), 1, 1); g.fillRect(R(x + i), R(y - i), 1, 1); g.fillRect(R(x - i), R(y - i), 1, 1); }
}
// 디더로 녹는 굵은 줄 (빛줄기 · 실)
function dLine(g, x1, y1, x2, y2, col, w, a = 1, core = '#ffffff') {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  ditherShape(g, (s) => [[x1 + nx * w * s, y1 + ny * w * s], [x2 + nx * w * s * 0.6, y2 + ny * w * s * 0.6], [x2 - nx * w * s * 0.6, y2 - ny * w * s * 0.6], [x1 - nx * w * s, y1 - ny * w * s]], col, a, 2.2);
  if (core) { g.fillStyle = hexA(core, a); const n = Math.ceil(l); for (let i = 0; i <= n; i += 1) g.fillRect(R(x1 + dx * i / n), R(y1 + dy * i / n), 1, 1); }
}
// 뾰족한 조각 (창 · 칼날 · 가시) — 밑동 (x, y) 에서 ang 쪽으로 L
function shard(g, x, y, ang, L, W, P, a = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c;
  outl(g, [[x - c * L * 0.15 + nx * W * 0.3, y - s * L * 0.15 + ny * W * 0.3], [x + nx * W, y + ny * W], [x + c * L, y + s * L], [x - nx * W, y - ny * W], [x - c * L * 0.15 - nx * W * 0.3, y - s * L * 0.15 - ny * W * 0.3]], P, a);
  g.fillStyle = hexA('#ffffff', a * 0.8); for (let i = 0.2; i < 0.85; i += 1 / L) g.fillRect(R(x + c * L * i + nx * W * 0.3), R(y + s * L * i + ny * W * 0.3), 1, 1);
}
// 초승달 (가운데 ang 쪽이 볼록) — R 바깥 반지름 · th 두께 · arc 벌어진 각
const crescPts = (x, y, ang, Rr, th, arc, sy = 1) => (s) => { const pts = [], n = 14; for (let i = 0; i <= n; i++) { const a = ang - arc / 2 + arc * i / n; pts.push([x + Math.cos(a) * Rr * (1 + 0.08 * (s - 1)), y + Math.sin(a) * Rr * sy * (1 + 0.08 * (s - 1))]); } for (let i = n; i >= 0; i--) { const a = ang - arc / 2 + arc * i / n, k = Math.sin(Math.PI * i / n); pts.push([x + Math.cos(a) * (Rr - th * k * s), y + Math.sin(a) * (Rr - th * k * s) * sy]); } return pts; };
// 고르지 않은 고리 띠 (땅 물결) — 바닥에 찍는 점들 · 끊긴 곳 · 두께가 다르다
function ringBand(g, x, y, rr, th, P, a, seed, sy = 0.62) {
  th += 1; const n = Math.max(40, R(rr * 6.5));
  for (let i = 0; i < n; i++) { const an = (i / n) * TAU, nz = rnd(seed + Math.floor(i / 3)); if (nz < 0.12) continue; const t2 = th * (0.6 + nz * 0.9);
    for (let k = 0; k < t2; k++) { const r2 = rr - k, X = R(x + Math.cos(an) * r2), Y = R(y + Math.sin(an) * r2 * sy); if (k > t2 * 0.55 && ((X + Y) & 1)) continue; g.fillStyle = hexA(k < 1 ? '#ffffff' : k < 2 ? P[2] : k < t2 * 0.55 ? P[1] : P[0], a * (k < 1 ? 0.7 : 1)); g.fillRect(X, Y, 1, 1); }
    if (i % 13 === 0 && nz > 0.55) { const X = R(x + Math.cos(an) * (rr + 1)), Y = R(y + Math.sin(an) * (rr + 1) * sy); g.fillStyle = hexA(P[0], a); g.fillRect(X - 1, Y - 3, 3, 3); g.fillStyle = hexA(P[2], a); g.fillRect(X, Y - 3, 1, 1); } } // 물결에 실린 조각
}
const enemyAt = (w, id) => w.enemies.find((e) => e.id === id && !e.dead);

// 타원 판 (디더 가장자리 · 가운데는 옅은 칠) — 넓은 바닥은 성긴 무늬만 깔면 그물처럼 보여서
const discShape = (x, y, rx, ry, seed = 0, rough = 0.1) => (s) => { const pts = []; for (let i = 0; i < 26; i++) { const a = i * TAU / 26, j = 1 + (rnd(seed + i) - 0.5) * rough; pts.push([x + Math.cos(a) * rx * j * s, y + Math.sin(a) * ry * j * s]); } return pts; };

// 고리 띠 (가운데 진하고 안팎이 디더로 녹는다 · 바깥 가장자리가 들쭉날쭉)
const annulus = (x, y, rr, th, seed, sy = 0.62) => (s) => { const o = [], n = 40; for (let i = 0; i <= n; i++) { const a = i * TAU / n, j = (rnd(seed + (i % n)) - 0.5) * 3; o.push([x + Math.cos(a) * (rr + th / 2 * s + j), y + Math.sin(a) * (rr + th / 2 * s + j) * sy]); } for (let i = n; i >= 0; i--) { const a = i * TAU / n; o.push([x + Math.cos(a) * Math.max(0, rr - th / 2 * s), y + Math.sin(a) * Math.max(0, rr - th / 2 * s) * sy]); } return o; };

export const FX = { poly, outl, px, glint, dLine, shard, crescPts, ringBand, discShape, annulus, cl, ease, rnd, DECAL, HARDP };
export const FinaleFxMethods = {
  finEvent(w, ev) {
    if (ev.t === 'finMove') { const f = this.ffx?.find((q) => q.id === ev.id); if (f) { f.x = ev.x; f.y = ev.y; } return true; }
    if (ev.t !== 'fin') return false;
    const f = { ...ev, k: ev.s, P: OPAL[ev.pal] || OPAL.holy, t: ev.dur, max: ev.dur, age: 0, seed: ev.seed ?? Math.random() * 99, once: {} };
    (this.ffx ||= []).push(f);
    const sd = SND[ev.s]; if (sd) sfx(sd[0], { vol: 0.6, rate: sd[1] });
    return true;
  },
  // 한 번만 (조각 · 자국 · 흔들림)
  finOnce(f, key, fn) { if (!f.once[key]) { f.once[key] = true; fn(); } },
  finChips(x, y, P, n, sp, up = 60, glow = false, floor = true) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.8); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - up * Math.random(), t: 0.45 + Math.random() * 0.3, max: 0.75, color: P[i % 3 === 0 ? 2 : 1], g: glow ? -10 : 260, floor: glow || !floor ? undefined : y + 4 + Math.sin(a) * 5, glow, size: 1 + (i % 3 === 0 ? 1 : 0), chunk: !glow }); } },
  finMark(f, x, y, r) { const k = DECAL[f.pal] || 'scuff'; this.addDecal?.(k, x, y, r, 4); },

  drawFinFx(w, dt, ground) {
    const L = this.ffx; if (!L?.length) return;
    const g = this.g;
    for (const f of L) {
      if (!ground) { f.age += dt; f.t -= dt; }
      const fn = this['fin_' + f.k]; if (!fn) continue;
      const u = cl(f.age / f.max);
      g.save(); fn.call(this, g, f, f.age, u, w, ground); g.restore();
    }
    if (!ground) this.ffx = L.filter((f) => f.t > 0);
  },

  // ── 마무리마다 ──
  fin_constel(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, stars = f.pts.map((q) => { const e = q.id != null ? enemyAt(w, q.id) : null; return { x: e ? e.x : q.x, y: (e ? e.y : q.y) - 30, gx: e ? e.x : q.x, gy: e ? e.y : q.y }; });
    const fade = A > 0.9 ? cl((f.max - A) / 0.25) : 1;
    for (let i = 1; i < stars.length; i++) { const t0 = 0.18 + i * 0.07, k = cl((A - t0) / 0.08); if (k <= 0 || A > 0.78) continue; const a = stars[i - 1], b = stars[i]; dLine(g, a.x, a.y, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, P[1], 0.6, 0.55 * fade, P[2]); }
    stars.forEach((s, i) => { const t0 = 0.04 + i * 0.06, k = cl((A - t0) / 0.12); if (k <= 0) return;
      if (A < 0.62) { glint(g, s.x, s.y, 3 + k * 4 + Math.sin(A * 30 + i) * 1, P[2]); return; }
      const fk = cl((A - 0.62) / 0.1); // 내리꽂는다
      if (fk < 1) { const yy = s.y + (s.gy - 4 - s.y) * fk * fk; dLine(g, s.x, s.y, s.x, yy, P[1], 2, 0.9, '#ffffff'); glint(g, s.x, yy, 5, P[2]); }
      else { this.finOnce(f, 's' + i, () => { this.finChips(s.gx, s.gy - 3, P, 8, 80, 30, true); this.finMark(f, s.gx, s.gy + 2, 10); }); glint(g, s.gx, s.gy - 4, 9 * (1 - cl((A - 0.72) / 0.35)), P[2], fade); } });
  },
  fin_guillo(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, sq = 0.82 + 0.18 * Math.abs(Math.cos(f.ang)), x = f.x;
    const drop = cl((A - 0.36) / 0.14), hang = A < 0.36, yy = hang ? f.y - 56 + Math.sin(A * 10) * 2 : f.y - 56 + 52 * drop * drop, rot = hang ? Math.sin(A * 9) * 0.12 : 0;
    const fade = A > 0.6 ? cl((f.max - A) / 0.4) : cl(A / 0.12);
    const blade = (by, a) => { g.save(); g.translate(R(x), R(by)); g.rotate(rot); g.scale(sq, 1); outl(g, crescPts(0, -20, Math.PI / 2, 32, 13, 2.1)(1), P, a, false); poly(g, crescPts(0, -20, Math.PI / 2, 32, 3.5, 1.9)(1), hexA(P[2], a)); poly(g, crescPts(0, -20, Math.PI / 2, 29, 1.2, 1.5)(1), hexA('#ffffff', a * 0.8)); poly(g, [[-7, -42], [7, -42], [5, -22], [-5, -22]], hexA(P[0], a)); poly(g, [[-5, -41], [5, -41], [3.5, -24], [-3.5, -24]], hexA(P[1], a)); g.restore(); };
    if (!hang && drop < 1) for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.25 / i; blade(yy - i * 10, 1); g.globalAlpha = 1; }
    if (A < 0.5) { g.fillStyle = hexA('#000000', 0.15 + 0.25 * drop); g.beginPath(); g.ellipse(x, f.y + 2, 12 + 14 * drop, 3 + 2 * drop, 0, 0, TAU); g.fill(); blade(yy, fade); }
    else {
      g.save(); g.beginPath(); g.rect(x - 60, f.y - 120, 120, 122); g.clip(); blade(f.y - 4, fade); g.restore();
      this.finOnce(f, 'hit', () => { this.finChips(x, f.y, P, 16, 130, 50); this.addDecal?.('crater', x, f.y + 2, 14, 4); this.shake = Math.max(this.shake, 6); this.hitstop = Math.max(this.hitstop, 0.05); });
      const k = cl((A - 0.5) / 0.08), c = Math.cos(f.ang) * 46, s = Math.sin(f.ang) * 32, a2 = 1 - cl((A - 0.55) / 0.35);
      if (a2 > 0) ditherShape(g, (sc) => [[x - c * k * sc, f.y - s * k], [x, f.y - 3 * sc], [x + c * k * sc, f.y + s * k], [x, f.y + 3 * sc]], P[2], a2, 1.8);
    }
  },
  fin_bloom(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, n = f.n, open = ease(cl(A / 0.42)), close = cl((A - 0.45) / 0.4), rr = f.r * (open * (1 - close * 0.72)), tilt = close;
    const fade = A > 0.85 ? cl((f.max - A) / 0.3) : 1; if (A > 0.9) { this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 6, P, 16, 140, 30, true); }); glint(g, f.x, f.y - 6, 14 * fade, P[2], fade); return; }
    const petal = (a, len, wd, P2, al) => { const c = Math.cos(a), s = Math.sin(a) * 0.62, nx = -s, ny = c * 0.62, bx = f.x, by = f.y - 4, pt = (t, side) => { const ww = Math.sin(Math.PI * Math.min(1, t * 1.15)) * wd * side; return [bx + c * len * t + nx * ww, by + s * len * t + ny * ww - t * 4]; };
      const pts = []; for (let i = 0; i <= 6; i++) pts.push(pt(i / 6, 1)); for (let i = 5; i >= 1; i--) pts.push(pt(i / 6, -1)); outl(g, pts, P2, al);
      for (let i = 2; i < 6; i++) { const [X, Y] = pt(i / 7, 0); px(g, X, Y, hexA(P2[0], al * 0.5)); } };
    for (let i = 0; i < n; i++) petal((i / n) * TAU + A * 0.8 + 0.3, rr * 0.72, 5 + tilt * 3, P, 0.7 * fade);
    for (let i = 0; i < n; i++) petal((i / n) * TAU - A * 1.2, rr, 7 + tilt * 3, P, fade);
    g.fillStyle = hexA(P[0], fade); disc(g, f.x, f.y - 4, 4 + close * 2); g.fillStyle = hexA(P[2], fade); disc(g, f.x, f.y - 4, 2.6 + close * 2);
    glint(g, f.x, f.y - 6, 2 + close * 6, '#ffffff', fade);
  },
  fin_tide(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, d = Math.min(f.len, A * f.spd), c = Math.cos(f.ang), s = Math.sin(f.ang), hw = f.w / 2, fade = A > f.len / f.spd ? cl((f.max - A) / 0.35) : cl(A / 0.08);
    const pt = (pe, dd) => [f.x + c * dd - s * pe, f.y + (s * dd + c * pe) * 0.85];
    // 뒤에 끌리는 물 (가장자리만 성기게 녹는다)
    ditherShape(g, (sc) => { const L = []; for (let pe = -hw; pe <= hw; pe += 6) L.push(pt(pe * sc, d - 6 - (pe / hw) ** 2 * 10)); for (let pe = hw; pe >= -hw; pe -= 6) L.push(pt(pe * sc, Math.max(0, d - 34 * sc - (pe / hw) ** 2 * 10))); return L; }, P[1], 0.45 * fade, 1.35);
    // 마루: 앞으로 갈수록 높아지다 꼭대기가 말린다 (몸통 · 밝은 면 · 거품)
    for (let pe = -hw; pe <= hw; pe += 1) { const k = 1 - (pe / hw) ** 2, H0 = (9 + 12 * k) * fade, front = d - (pe / hw) ** 2 * 10;
      for (let dd = -12; dd <= 0; dd += 1) { const z = (dd + 12) / 12, h = H0 * (0.25 + 0.75 * z * z), [X, Y] = pt(pe, front + dd);
        for (let yy = 0; yy < h; yy++) { const zz = yy / h; g.fillStyle = hexA(dd === 0 ? (zz < 0.5 ? P[0] : P[1]) : zz > 0.85 ? P[2] : zz > 0.4 ? P[1] : P[0], fade * (dd < -8 ? 0.6 : 1)); g.fillRect(R(X), R(Y - yy), 1, 1); } }
      const [X, Y] = pt(pe, front + 1), h = H0; g.fillStyle = hexA('#ffffff', fade * 0.9); g.fillRect(R(X), R(Y - h), 1, 1 + (rnd(f.seed + R(pe)) > 0.5)); if (rnd(f.seed + R(pe) * 3 + R(A * 18)) > 0.7) px(g, X + c * 2, Y - h + 2, hexA(P[2], fade)); }
    if (Math.random() < 0.7 && d < f.len) { const pe = (Math.random() - 0.5) * f.w, [X, Y] = pt(pe, d); this.parts.push({ x: X, y: Y - 16, vx: c * 70 + (Math.random() - 0.5) * 30, vy: -50, t: 0.45, max: 0.45, color: Math.random() < 0.5 ? '#ffffff' : P[2], g: 260, floor: Y + 2, size: 1 + (Math.random() < 0.3) }); }
  },
  fin_hop(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, pts = [{ x: f.x, y: f.y }, ...f.pts.map((q) => { const e = q.id != null ? enemyAt(w, q.id) : null; return { x: e ? e.x : q.x, y: (e ? e.y : q.y) - 6 }; })];
    for (let i = 1; i < pts.length; i++) { const t0 = (i - 1) * f.gap, k = cl((A - t0) / 0.05), al = 1 - cl((A - t0 - 0.12) / 0.22); if (k <= 0 || al <= 0) continue;
      const a = pts[i - 1], b = pts[i], ex = a.x + (b.x - a.x) * k, ey = a.y + (b.y - a.y) * k;
      if (f.pal === 'bolt') { const seg = 9, pp = [[a.x, a.y]], L = Math.hypot(ex - a.x, ey - a.y) || 1; for (let j = 1; j < seg; j++) { const t = j / seg, jj = (rnd(f.seed + i * 9 + j + R(A * 30)) - 0.5) * 16; pp.push([a.x + (ex - a.x) * t - (ey - a.y) / L * jj, a.y + (ey - a.y) * t + (ex - a.x) / L * jj]); } pp.push([ex, ey]);
        for (const [col, wd] of [[P[0], 3], [P[1], 2], ['#ffffff', 1]]) { g.fillStyle = hexA(col, al); for (let j = 1; j < pp.length; j++) { const [x1, y1] = pp[j - 1], [x2, y2] = pp[j], n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)); for (let q = 0; q <= n; q++) g.fillRect(R(x1 + (x2 - x1) * q / n - (wd - 1) / 2), R(y1 + (y2 - y1) * q / n - (wd - 1) / 2), wd, wd); } }
        if (rnd(f.seed + i) > 0.4) { const j = 2 + (i % 5), [bx2, by2] = pp[j]; for (let q = 0; q < 8; q++) px(g, bx2 + q * (rnd(i + q) - 0.3) * 1.5, by2 + q * 1.2, hexA(P[2], al * (1 - q / 8))); } }
      else { const mx = (a.x + ex) / 2, my = Math.min(a.y, ey) - 18, n = 16; let lx = a.x, ly = a.y; for (let j = 1; j <= n; j++) { const t = j / n, X = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx + t * t * ex, Y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my + t * t * ey; dLine(g, lx, ly, X, Y, P[1], 1.3, al, P[2]); lx = X; ly = Y; } }
      if (k >= 1) { this.finOnce(f, 'h' + i, () => this.finChips(b.x, b.y, P, 6, 70, 20, true)); glint(g, b.x, b.y, 7 * al, P[2], al); } }
  },
  fin_lances(g, f, A, u, w, ground) {
    if (ground) return;
    const p = w.player, n = f.n, grow = ease(cl(A / 0.2));
    for (let i = 0; i < n; i++) { if (A > f.hold + i * f.gap) continue; const a = (i / n) * TAU + Math.min(A, f.hold) * 4.2 + Math.max(0, A - f.hold) * 4.2, X = p.x + Math.cos(a) * 22 * grow, Y = p.y - 10 + Math.sin(a) * 12 * grow;
      px(g, X, p.y + 2, 'rgba(0,0,0,0.25)', 2); shard(g, X - Math.cos(a) * 6, Y - Math.sin(a) * 3, Math.atan2(Math.sin(a) * 0.55, Math.cos(a)), 14 * grow, 2.5, f.P); }
  },
  fin_lanceFly(g, f, A, u, w, ground) {
    if (ground) return;
    const k = cl(A / (f.dur * 0.9)), X = f.x + (f.x2 - f.x) * k, Y = f.y + (f.y2 - f.y) * k, a = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (k < 1) { for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.3 / i; shard(g, X - Math.cos(a) * i * 7, Y - Math.sin(a) * i * 7, a, 16, 2.5, f.P); } g.globalAlpha = 1; shard(g, X - Math.cos(a) * 8, Y - Math.sin(a) * 8, a, 16, 2.5, f.P); }
    else { this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, f.P, 8, 90, 30)); glint(g, f.x2, f.y2, 6, f.P[2], cl(f.t / 0.1)); }
  },
  fin_encircle(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P;
    const figure = (X, Y, h, a) => { // 그림자 사람: 머리 · 두건 쓴 몸 · 발치는 땅에 녹는다 · 눈 하나 빛남
      const body = [[X - 5, Y], [X - 4, Y - h * 0.55], [X - 3, Y - h * 0.82], [X, Y - h], [X + 3, Y - h * 0.82], [X + 4, Y - h * 0.55], [X + 5, Y]];
      ditherShape(g, (s) => body.map(([bx, by]) => [X + (bx - X) * s, Y + (by - Y) * (s > 1 ? 1 : s)]), P[0], a * 0.95, 1.35);
      poly(g, [[X - 3, Y - h * 0.5], [X - 2.5, Y - h * 0.8], [X, Y - h * 0.95], [X + 1, Y - h * 0.8], [X, Y - h * 0.5]], hexA(P[1], a * 0.8));
      px(g, X + (Math.cos(a) > 0 ? 1 : -1), Y - h * 0.82, hexA(P[2], a), 1); };
    for (let i = 0; i < f.n; i++) { const a = f.a0 + (i / f.n) * TAU, X = f.x + Math.cos(a) * f.r, Y = f.y + Math.sin(a) * f.r * 0.62;
      if (A < 0.42) { const k = cl((A - i * 0.04) / 0.18); if (k <= 0) continue; figure(X, Y, 22 * ease(k), 1); if (k < 1) for (let q = 0; q < 2; q++) px(g, X + (Math.random() - 0.5) * 10, Y - Math.random() * 4, hexA(P[1], 0.8)); }
      else { const k = cl((A - 0.42) / 0.08), al = 1 - cl((A - 0.52) / 0.4), ox = f.x - Math.cos(a) * f.r, oy = f.y - Math.sin(a) * f.r * 0.62;
        const ex = X + (ox - X) * k, ey = Y + (oy - Y) * k; if (al > 0) { ditherShape(g, (s) => { const dx = ex - X, dy = ey - Y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 3 * s, ny = dx / l * 3 * s; return [[X, Y - 10], [(X + ex) / 2 + nx, (Y + ey) / 2 - 10 + ny], [ex, ey - 10], [(X + ex) / 2 - nx, (Y + ey) / 2 - 10 - ny]]; }, P[1], al, 1.8); if (k >= 1) figure(ex, ey, 22, al * 0.8); } } }
    if (A >= 0.5) { this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 6, P, 16, 120, 30, true); }); glint(g, f.x, f.y - 10, 13 * (1 - cl((A - 0.5) / 0.3)), P[2]); }
  },
  fin_fissure(g, f, A, u, w, ground) {
    const P = f.P, d = A * f.spd, fade = cl(f.t / 0.5), hot = f.pal === 'fire' || f.pal === 'lava' || f.pal === 'bolt' || f.pal === 'holy' || f.pal === 'curse';
    const seg = (X, Y, wd) => { g.fillStyle = hexA('#140c08', 0.9 * fade); g.fillRect(R(X) - wd, R(Y) - 1, wd * 2 + 1, 3); g.fillStyle = hexA(hot ? P[2] : P[1], (hot ? 1 : 0.7) * fade); g.fillRect(R(X) - (wd > 1 ? 1 : 0), R(Y), wd > 1 ? 3 : 1, 1); };
    if (ground) {
      let acc = 0; for (let i = 1; i < f.pts.length; i++) { const [x1, y1] = f.pts[i - 1], [x2, y2] = f.pts[i], sl = Math.hypot(x2 - x1, y2 - y1); if (acc > d) break; const k = cl((d - acc) / sl), ex = x1 + (x2 - x1) * k, ey = y1 + (y2 - y1) * k; acc += sl;
        const n = Math.ceil(sl * k); for (let j = 0; j <= n; j++) { const t = j / Math.max(1, n); seg(x1 + (ex - x1) * t, y1 + (ey - y1) * t, i % 3 === 1 ? 2 : 1); }
        if (i % 2 === 0 && k >= 1) { const a = rnd(f.seed + i) * TAU; for (let j = 0; j < 6; j++) px(g, x2 + Math.cos(a) * j, y2 + Math.sin(a) * j * 0.6, hexA('#140c08', 0.8 * fade)); } } // 잔금
      for (const b of f.br) { const k = cl((d - b.d) / 50); if (k <= 0) continue; const n = 16; for (let j = 0; j <= n * k; j++) { const t = j / n; seg(b.ax + (b.x - b.ax) * t + Math.sin(t * 9 + b.d) * 2, b.ay + (b.y + 2 - b.ay) * t, 1); } }
      if (hot && Math.random() < 0.5) { const q = f.pts[(Math.random() * f.pts.length) | 0]; if (q && Math.hypot(q[0] - f.pts[0][0], q[1] - f.pts[0][1]) < d) this.parts.push({ x: q[0], y: q[1], vx: (Math.random() - 0.5) * 10, vy: -25, t: 0.5, max: 0.5, color: P[2], g: -10, glow: true, size: 1 }); }
      return;
    }
    for (const b of f.br) { const t0 = b.d / f.spd + 0.08, k = cl((A - t0) / 0.1), al = 1 - cl((A - t0 - 0.3) / 0.3); if (k <= 0 || al <= 0) continue;
      this.finOnce(f, 'b' + b.id, () => { this.finChips(b.x, b.y, P, 8, 70, 60); this.finMark(f, b.x, b.y + 2, 9); });
      const h = 18 * ease(k) * al; shard(g, b.x, b.y + 3, -Math.PI / 2, h, 4, P); shard(g, b.x - 6, b.y + 4, -Math.PI / 2 - 0.4, h * 0.6, 3, P); shard(g, b.x + 6, b.y + 4, -Math.PI / 2 + 0.4, h * 0.6, 3, P); }
  },
  // 칼날 비 (2026-12-16 사용자: 장난감 칼 말고 멋있게) — 무기 그림 대신 길고 날 선 큰 칼: 가늘어지는 날 · 홈(흰 줄) · 넓은 코등이 · 감은 손잡이
  // 떨어질 때 빛 꼬리 · 꽂히면 땅에 반쯤 박히고 빛이 터진다 · 꽂힌 뒤 날에서 빛이 녹아 사라진다
  fin_bladefall(g, f, A, u, w, ground) {
    const P = f.P, L = 46;
    if (ground) { for (const q of f.pts) { const k = A - q.at - f.fall; if (k < 0) continue; const a = 1 - cl((k - 0.4) / 0.5); if (a <= 0) continue; const r = 5 + 7 * ease(cl(k / 0.15)); ditherShape(g, discShape(q.x, q.y + 3, r, r * 0.45, q.at * 99, 0.25), P[1], a * 0.4, 1.4); } return; }
    for (const q of f.pts) { if (A < q.at) continue; const k = cl((A - q.at) / f.fall), land = k >= 1, sk = A - q.at - f.fall, al = land ? 1 - cl((sk - 0.45) / 0.4) : 1; if (al <= 0) continue;
      const lean = (rnd(q.at * 50) - 0.5) * 0.18, ty = land ? q.y + 6 : q.y + 6 - 110 * (1 - k * k), sh = land && sk < 0.1 ? Math.sin(A * 90) * 1.2 : 0;
      g.save(); g.translate(R(q.x + sh), R(ty)); g.rotate(lean);
      if (land) { g.beginPath(); g.rect(-20, -L - 30, 40, L + 30 - 1); g.clip(); } // 날 끝이 땅에 박힌다
      if (!land) ditherShape(g, (sc) => [[-2.5 * sc, -L - 4], [2.5 * sc, -L - 4], [1.2 * sc, -L - 60], [-1.2 * sc, -L - 60]], P[1], 0.6, 1.6); // 빛 꼬리
      const gl = land ? 1 - cl(sk / 0.5) : 0.5; ditherShape(g, (sc) => [[0, 2 * sc], [5.5 * sc, -L * 0.7], [5 * sc, -L - 2 * sc], [-5 * sc, -L - 2 * sc], [-5.5 * sc, -L * 0.7]], P[2], 0.45 * gl * al, 1.7); // 날을 감싼 빛
      outl(g, [[0, 0], [3.4, -8], [3.8, -L + 2], [-3.8, -L + 2], [-3.4, -8]], P, al, false); // 날
      poly(g, [[0, -1], [-1.6, -8], [-2, -L + 3], [0, -L + 3]], hexA(P[2], al)); g.fillStyle = hexA('#ffffff', al); g.fillRect(0, -L + 4, 1, L - 9); // 밝은 면 · 홈
      outl(g, [[-11, -L + 3], [-12, -L], [-9, -L - 2], [9, -L - 2], [12, -L], [11, -L + 3]], ['#1a1206', P[1], P[2]], al, false); // 코등이
      outl(g, [[-2, -L - 2], [-2, -L - 12], [2, -L - 12], [2, -L - 2]], ['#1a1206', '#5a3a1e', '#8a6038'], al, false); for (let y = -L - 4; y > -L - 12; y -= 3) { g.fillStyle = hexA('#2a1a0c', al); g.fillRect(-2, y, 4, 1); } // 감은 손잡이
      outl(g, [[-3, -L - 12], [0, -L - 16], [3, -L - 12]], ['#1a1206', P[1], P[2]], al, false); // 머리
      g.restore();
      if (land) { this.finOnce(f, 'q' + q.at, () => { this.finChips(q.x, q.y + 4, P, 10, 110, 40, true); this.finChips(q.x, q.y + 4, ['#1a120a', '#7a6248', '#b49a76'], 5, 60, 30); this.finMark(f, q.x, q.y + 5, 9); this.shake = Math.max(this.shake, 2.5); });
        if (sk < 0.2) glint(g, q.x, q.y + 2, 12 * (1 - sk / 0.2), P[2]); }
    }
  },
  fin_spiral(g, f, A, u, w, ground) {
    if (!ground) return;
    const P = f.P, p = w.player, al = cl(f.t / 0.3) * cl(A / 0.15);
    for (let arm = 0; arm < f.arms; arm++) for (let j = 0; j < 26; j++) { const t = j / 26, a = (arm / f.arms) * TAU + A * 5 + t * 3.4, r = 4 + t * 22; const X = R(p.x + Math.cos(a) * r), Y = R(p.y + 2 + Math.sin(a) * r * 0.55); if (t > 0.6 && ((X + Y) & 1)) continue; g.fillStyle = hexA(t < 0.3 ? P[2] : P[1], al * (1 - t * 0.6)); g.fillRect(X, Y, t < 0.5 ? 2 : 1, 1); }
  },
  fin_dome(g, f, A, u, w, ground) {
    const P = f.P, form = ease(cl(A / 0.3)), sh = cl((A - 0.3) / 0.65), rr = Math.max(1, f.r * form * (1 - sh * 0.9)), H = rr * 0.8;
    if (A > 0.95) { if (!ground) { this.finOnce(f, 'b', () => { this.finChips(f.x, f.y - 8, P, 24, 180, 40, true); this.finMark(f, f.x, f.y + 2, 20); this.shake = Math.max(this.shake, 6); }); glint(g, f.x, f.y - 8, 20 * cl((f.max - A) / 0.3), P[2]); ringBand(g, f.x, f.y + 2, 10 + (A - 0.95) * 200, 3, P, cl((f.max - A) / 0.3), f.seed); } return; }
    if (ground) { ditherShape(g, discShape(f.x, f.y + 1, rr, rr * 0.6, f.seed), P[0], 0.25 + sh * 0.3, 1.2); return; }
    const shape = (s) => { const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + Math.PI * i / 20, j = 1 + (rnd(f.seed + i + R(A * 12)) - 0.5) * 0.08; pts.push([f.x + Math.cos(a) * rr * j * s, f.y + Math.sin(a) * H * j * s]); } for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; pts.push([f.x + Math.cos(a) * rr * s, f.y + Math.sin(a) * rr * 0.25 * s]); } return pts; };
    ditherShape(g, shape, P[1], 0.2 + sh * 0.35, 1.12);
    for (let i = 0; i <= 40; i++) { const a = Math.PI + Math.PI * i / 40, X = R(f.x + Math.cos(a) * rr), Y = R(f.y + Math.sin(a) * H); if (rnd(f.seed + i * 3 + R(A * 8)) < 0.2) continue; g.fillStyle = hexA(i % 7 === 0 ? '#ffffff' : P[2], 0.95); g.fillRect(X, Y, 1, 1 + (i % 3 === 0)); }
    for (let k = 0; k < 5; k++) { const a = Math.PI * (1.15 + k * 0.17), b = a + 0.1; for (let t = 0; t < 1; t += 0.08) { const r2 = rr * (1 - t * 0.9); px(g, f.x + Math.cos(a + t * 0.2) * r2, f.y + Math.sin(a + t * 0.2) * H * (1 - t * 0.9) + t * H * 0.05, hexA(P[2], 0.4)); } void b; } // 막에 흐르는 결
    glint(g, f.x - rr * 0.35, f.y - H * 0.6, 2 + sh * 3, P[2], 0.7);
  },
  fin_geyser(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, up = ease(cl(A / 0.14)), down = cl((A - 0.45) / 0.3), H = 48 * up * (1 - down * down);
    if (H < 1) return;
    const side = (sgn) => { const L = []; for (let y = 0; y <= H; y += 2) { const t = y / H, wd = 6.5 - t * 3 + Math.sin(A * 34 + y * 0.5 + sgn) * 1.3; L.push([f.x + Math.sin(y * 0.25 + A * 18) * 1.5 + sgn * wd, f.y - y]); } return L; };
    const Lp = side(-1), Rp = side(1), body = [...Lp, ...Rp.reverse()];
    outl(g, body, P, 0.95, false);
    for (let y = 2; y < H; y += 2) { const t = y / H, X = f.x + Math.sin(y * 0.25 + A * 18) * 1.5 - (6.5 - t * 3) * 0.45 + Math.sin(y * 0.7 + A * 30); g.fillStyle = hexA(P[2], 0.85); g.fillRect(R(X), R(f.y - y), 1, 2); if ((y + R(A * 40)) % 7 === 0) px(g, X + 3, f.y - y, hexA('#ffffff', 0.7)); }
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55, r = 4 + (i % 2) * 2; g.fillStyle = hexA(P[0], 1); disc(g, f.x + Math.cos(a) * r, f.y - H + Math.sin(a) * r * 0.6 + 2, 3.2); g.fillStyle = hexA(i % 2 ? P[1] : P[2], 1); disc(g, f.x + Math.cos(a) * r, f.y - H + Math.sin(a) * r * 0.6 + 2, 2.2); } // 꼭대기 물보라
    this.finOnce(f, 'b', () => { for (let i = 0; i < 12; i++) { const a = Math.random() * TAU; this.parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * 60, vy: -40 - Math.random() * 50, t: 0.5, max: 0.5, color: i % 3 ? P[1] : P[2], g: 300, floor: f.y + 3 + Math.sin(a) * 4, size: 1 + (i % 3 === 0) }); } this.finMark(f, f.x, f.y + 2, 10); });
    if (Math.random() < 0.6 && down < 0.5) this.parts.push({ x: f.x + (Math.random() - 0.5) * 6, y: f.y - H, vx: (Math.random() - 0.5) * 80, vy: -30 - Math.random() * 40, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? P[2] : P[1], g: 300, floor: f.y + 3, size: 1 });
  },
  fin_tether(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, p = w.player, x0 = p.x, y0 = p.y - 8;
    for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const x1 = e.x, y1 = e.y - 6;
      if (A < f.snap) { const tens = cl(A / f.snap), sag = 14 * (1 - tens) + Math.sin(A * 40) * tens * 1.5, n = Math.max(6, R(Math.hypot(x1 - x0, y1 - y0) / 4));
        for (let i = 0; i <= n; i++) { const t = i / n, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag; g.fillStyle = hexA(P[0], 1); g.fillRect(R(X) - 1, R(Y) - 1, 3, 3); g.fillStyle = hexA(i % 2 ? P[1] : P[2], 1); g.fillRect(R(X), R(Y), 1, 1 + (i % 2)); }
        if (tens > 0.7) glint(g, x1, y1, 3 + Math.sin(A * 50) * 1.5, P[2]); }
      else { const k = cl((A - f.snap) / 0.18); if (k >= 1) continue; this.finOnce(f, 's' + id, () => this.finChips((x0 + x1) / 2, (y0 + y1) / 2, P, 10, 120, 30, true));
        for (const [ax, ay, bx, by] of [[x0, y0, (x0 + x1) / 2, (y0 + y1) / 2], [x1, y1, (x0 + x1) / 2, (y0 + y1) / 2]]) { const ex = bx + (ax - bx) * k, ey = by + (ay - by) * k + Math.sin(k * 9) * 4; dLine(g, ex, ey, ax, ay, P[1], 1, 1 - k, P[2]); } } }
  },
  fin_disc(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, T = f.T; f.st ||= { x: f.x, y: f.y };
    if (A <= T) { const k = 1 - (1 - A / T) ** 2; f.st.x = f.x + Math.cos(f.ang) * f.len * k; f.st.y = f.y + Math.sin(f.ang) * f.len * k; } else { const q = w.player, k = ((A - T) / T) ** 2; f.st.x += (q.x - f.st.x) * Math.min(1, k + 0.15); f.st.y += (q.y - 8 - f.st.y) * Math.min(1, k + 0.15); }
    (f.trail ||= []).push([f.st.x, f.st.y]); if (f.trail.length > 4) f.trail.shift();
    const draw = (X, Y, a, full) => { const rot = A * 26; g.fillStyle = hexA(P[0], a); g.beginPath(); g.ellipse(X, Y, 15, 7.5, 0, 0, TAU); g.fill(); g.fillStyle = hexA(P[1], a); g.beginPath(); g.ellipse(X, Y, 13, 6.3, 0, 0, TAU); g.fill();
      for (let i = 0; i < 10; i++) { const b = rot + i * TAU / 10, ex = X + Math.cos(b) * 15.5, ey = Y + Math.sin(b) * 7.8, ex2 = X + Math.cos(b + 0.18) * 13, ey2 = Y + Math.sin(b + 0.18) * 6.5; g.fillStyle = hexA(P[0], a); g.fillRect(R(ex) - 1, R(ey) - 1, 3, 3); g.fillStyle = hexA(P[2], a); g.fillRect(R(ex2), R(ey2), 1, 1); if (full) { g.fillStyle = hexA(P[0], a * 0.6); g.fillRect(R(X + Math.cos(b) * 8), R(Y + Math.sin(b) * 4), 1, 1); } }
      if (full) { g.fillStyle = hexA(P[2], a); g.beginPath(); g.ellipse(X - 3, Y - 2, 5, 2, 0, 0, TAU); g.fill(); g.fillStyle = hexA(P[0], a); g.fillRect(R(X) - 1, R(Y) - 1, 3, 2); } };
    f.trail.forEach(([X, Y], i) => { if (i < f.trail.length - 1) draw(X, Y, 0.18 + i * 0.08, false); });
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(R(f.st.x - 10), R(f.st.y + 14), 20, 2);
    draw(f.st.x, f.st.y, 1, true);
    if (Math.random() < 0.5) this.parts.push({ x: f.st.x + (Math.random() - 0.5) * 20, y: f.st.y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 50, vy: -20, t: 0.25, max: 0.25, color: P[2], g: 60, glow: true, size: 1 });
  },
  fin_boulder(g, f, A, u, w, ground) {
    if (ground) return;
    const P = HARDP.has(f.pal) ? f.P : f.P, d = Math.min(f.len, A * 260), X = f.x + Math.cos(f.ang) * d, Y = f.y + Math.sin(f.ang) * d, b = Math.abs(Math.sin(A * 14)) * 3, rot = d / 7 * (Math.cos(f.ang) >= 0 ? 1 : -1), fade = A > f.len / 260 ? cl(f.t / 0.25) : 1;
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(R(X - 7), R(Y + 1), 14, 2);
    const pts = []; for (let i = 0; i < 9; i++) { const a = rot + i * TAU / 9, r = 7.5 * (0.8 + rnd(f.seed + i) * 0.35); pts.push([X + Math.cos(a) * r, Y - 7 - b + Math.sin(a) * r]); }
    outl(g, pts, P, fade);
    for (let i = 0; i < 3; i++) { const a = rot + i * 2.1; px(g, X + Math.cos(a) * 3, Y - 7 - b + Math.sin(a) * 3, hexA(P[0], fade)); }
    if (Math.random() < 0.5 && fade >= 1) this.parts.push({ x: X - Math.cos(f.ang) * 6, y: Y, vx: -Math.cos(f.ang) * 20 + (Math.random() - 0.5) * 20, vy: -14, t: 0.5, max: 0.5, color: HARDP.has(f.pal) ? '#a8946e' : P[1], puff: true, size: 2, g: 0 });
    if (A >= f.len / 260) this.finOnce(f, 'e', () => this.finChips(X, Y - 6, P, 10, 90, 50));
  },
  fin_brand(g, f, A, u, w, ground) {
    const P = f.P;
    f.pts.forEach((q, i) => { const e = q.id != null ? enemyAt(w, q.id) : null, X = e ? e.x : q.x, Y = (e ? e.y : q.y) + 2, at = f.at + i * f.gap, app = ease(cl((A - 0.05 - i * 0.05) / 0.2));
      if (A < at + 0.05 && ground) { const r = 17 * app, rot = A * 2 + i, hot = A > at - 0.12 ? 1 : 0;
        for (let k = 0; k < 40; k++) { const a = k * TAU / 40; if (k % 5 === 4) continue; for (let j = 0; j < 2; j++) px(g, X + Math.cos(a) * (r - j), Y + Math.sin(a) * (r - j) * 0.55, hexA(j ? P[1] : hot ? '#ffffff' : P[2], 0.95)); }
        for (let k = 0; k < 6; k++) { const a = rot + k * TAU / 6; for (let j = 0; j < 4; j++) px(g, X + Math.cos(a) * (r - 3 - j * 0.6) + (j === 3 ? Math.cos(a + 1.6) * 1.5 : 0), Y + Math.sin(a) * (r - 3 - j) * 0.55, hexA(P[2], 0.9)); }
        for (let k = 0; k < 3; k++) { const a1 = -rot * 1.5 + k * TAU / 3, a2 = a1 + TAU / 3; const x1 = X + Math.cos(a1) * r * 0.62, y1 = Y + Math.sin(a1) * r * 0.34, x2 = X + Math.cos(a2) * r * 0.62, y2 = Y + Math.sin(a2) * r * 0.34; for (let t = 0; t <= 1; t += 0.08) px(g, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, hexA(hot ? P[2] : P[1], 0.9)); } }
      if (A >= at && !ground) { this.finOnce(f, 'i' + i, () => { this.finChips(X, Y - 4, P, 14, 120, 80, i % 2 === 0); this.finMark(f, X, Y, 14); this.shake = Math.max(this.shake, 3); }); const k = cl((A - at) / 0.28); glint(g, X, Y - 6 - k * 8, 12 * (1 - k), P[2]); if (k < 0.6) ringBand(g, X, Y, 6 + k * 30, 3, P, 1 - k / 0.6, f.seed + i); } });
  },
  fin_comet(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, k = cl(A / f.fall);
    if (k < 1) { const hx = f.x + f.sd * 170 * (1 - k), hy = f.y - 150 * (1 - k) ** 1.4, a = Math.atan2(f.y - hy + 1, f.x - hx), c = Math.cos(a), s = Math.sin(a);
      ditherShape(g, (sc) => [[hx - s * 8 * sc, hy + c * 8 * sc], [hx - c * 80, hy - s * 80], [hx + s * 8 * sc, hy - c * 8 * sc]], P[1], 0.9, 1.7);
      ditherShape(g, (sc) => [[hx - s * 4 * sc, hy + c * 4 * sc], [hx - c * 46, hy - s * 46], [hx + s * 4 * sc, hy - c * 4 * sc]], P[2], 0.95, 1.4);
      g.fillStyle = hexA(P[0], 1); disc(g, hx, hy, 9.5); g.fillStyle = hexA(P[1], 1); disc(g, hx, hy, 8); g.fillStyle = hexA(P[2], 1); disc(g, hx - 2, hy - 2, 4.5); g.fillStyle = '#ffffff'; disc(g, hx - 2.5, hy - 2.5, 2);
      if (Math.random() < 0.8) this.parts.push({ x: hx, y: hy, vx: -c * 40 + (Math.random() - 0.5) * 40, vy: -s * 40 + (Math.random() - 0.5) * 40, t: 0.4, max: 0.4, color: Math.random() < 0.5 ? P[2] : P[1], g: -10, glow: true, size: 1 });
      g.fillStyle = hexA('#000000', 0.3 * k); g.beginPath(); g.ellipse(f.x, f.y + 2, 4 + 14 * k, 2 + 5 * k, 0, 0, TAU); g.fill(); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 4, P, 30, 200, 90); this.addDecal?.('crater', f.x, f.y + 2, 22, 5); this.finMark(f, f.x, f.y + 2, 26); this.shake = Math.max(this.shake, 9); this.hitstop = Math.max(this.hitstop, 0.06); this.flash = { color: '255,240,215', t: 0.12, max: 0.12 }; });
    const q = cl((A - f.fall) / 0.6); glint(g, f.x, f.y - 8, 26 * (1 - q), P[2]); if (q < 0.5) ringBand(g, f.x, f.y + 2, 20 + q * 70, 4, P, 1 - q * 2, f.seed);
  },
  fin_cross(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, k = ease(cl(A / 0.3));
    if (A < 0.42) for (const q of f.src) { const ex = q.x + (f.x - q.x) * k, ey = q.y + (f.y - q.y) * k, a = Math.atan2(f.y - q.y, f.x - q.x), c = Math.cos(a), s = Math.sin(a), tl = Math.min(46, Math.hypot(ex - q.x, ey - q.y));
      ditherShape(g, (sc) => [[ex - c * tl, ey - s * tl], [ex - s * 2.4 * sc, ey + c * 2.4 * sc], [ex + c * 3, ey + s * 3], [ex + s * 2.4 * sc, ey - c * 2.4 * sc]], P[1], 0.75, 2); // 꼬리 (끝으로 갈수록 가늘고 엷다)
      shard(g, ex - c * 10, ey - s * 10, a, 18, 3.2, P, 1); glint(g, ex + c * 8, ey + s * 8, 3, '#ffffff', 0.9); }
    if (A >= 0.42) { const z = cl((A - 0.42) / 0.4); this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, P, 22, 160, 30, true); this.finMark(f, f.x, f.y + 10, 18); this.shake = Math.max(this.shake, 5); });
      for (let i = 0; i < 4; i++) shard(g, f.x, f.y, f.src ? Math.atan2(f.src[i].y - f.y, f.src[i].x - f.x) : i * Math.PI / 2, 24 * (1 - z) + 4, 4 * (1 - z) + 1, P, 1 - z); // 부딪쳐 되튀는 네 날
      glint(g, f.x, f.y, 22 * (1 - z), P[2]); }
    else glint(g, f.x, f.y, 3 + k * 4, P[2], k);
  },
  fin_ripple(g, f, A, u, w, ground) {
    if (!ground) return;
    for (let i = 0; i < f.n; i++) { const t = (A - i * f.gap) / f.T; if (t < 0 || t > 1) continue; const rr = 6 + f.r * t, th = 20 - t * 10, al = 1 - t * t;
      ditherShape(g, annulus(f.x, f.y + 2, rr - th * 0.3, th, f.seed + i * 13), f.P[1], 0.9 * al, 1.7); ditherShape(g, annulus(f.x, f.y + 2, rr - 2, 3, f.seed + i * 7), f.P[2], 0.8 * al, 1.3); // 물결 몸 (안쪽으로 녹는다)
      ringBand(g, f.x, f.y + 2, rr, 2, f.P, al, f.seed + i * 13); } // 마루
    if (A < 0.1) this.finOnce(f, 'm', () => this.finMark(f, f.x, f.y + 2, 14));
  },
  fin_pendulum(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, Lr = 96, pvx = f.x, pvy = f.y - 100, t = A - 0.2, pass = Math.floor(t / f.T), sw = t < 0 ? -1 : pass >= f.n ? (f.n % 2 ? 1 : -1) : (pass % 2 ? 1 : -1) * Math.cos(Math.PI * (t / f.T - pass));
    const phi = t < 0 ? -0.95 : sw * 0.95, fade = t < 0 ? cl(A / 0.2) : pass >= f.n ? cl(f.t / 0.3) : 1;
    const at = (ph) => [pvx + Math.sin(ph) * Lr, pvy + Math.cos(ph) * Lr * 0.98];
    if (t > 0 && pass < f.n) { const dir = pass % 2 ? -1 : 1; ditherShape(g, (s) => { const pts = []; for (let j = 0; j <= 10; j++) { const [X, Y] = at(phi - dir * j * 0.07); pts.push([X, Y - 8 - 3 * s]); } for (let j = 10; j >= 0; j--) { const [X, Y] = at(phi - dir * j * 0.07); pts.push([X, Y - 8 + (10 - j) * 0.35 * s]); } return pts; }, P[2], 0.4, 1.5); }
    const [bx, by] = at(phi), M = ['#20242c', '#8a96a8', '#eef2f8'];
    for (let i = 0; i < 30; i++) { const k = i / 30, X = pvx + (bx - pvx) * k, Y = pvy + (by - pvy) * k; if (k < 0.35 && (i % 3)) continue; const a = fade * cl(k * 2.5); g.fillStyle = hexA(M[0], a); g.fillRect(R(X) - 1, R(Y) - 1, i % 2 ? 3 : 2, i % 2 ? 2 : 3); g.fillStyle = hexA(i % 2 ? M[1] : M[2], a); g.fillRect(R(X), R(Y), 1, 1); }
    g.save(); g.translate(R(bx), R(by)); g.rotate(-phi); outl(g, crescPts(0, -14, Math.PI / 2, 27, 11, 2.3)(1), P, fade, false); poly(g, crescPts(0, -14, Math.PI / 2, 27, 3, 2.1)(1), hexA(P[2], fade)); poly(g, crescPts(0, -14, Math.PI / 2, 25, 1, 1.6)(1), hexA('#ffffff', fade * 0.8)); g.restore();
    if (t > 0 && pass < f.n && Math.abs(sw) < 0.4) this.finOnce(f, 'p' + pass, () => { this.finChips(bx, f.y, P, 8, 100, 30); this.shake = Math.max(this.shake, 3); });
  },
  fin_levitate(g, f, A, u, w, ground) {
    if (ground) { const al = cl(A / 0.2) * (1 - cl((A - 0.85) / 0.2)); ditherShape(g, discShape(f.x, f.y + 2, f.r * 0.7, f.r * 0.4, f.seed, 0.25), f.P[1], 0.18 * al, 1.25); for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + A * 1.5; px(g, f.x + Math.cos(a) * f.r * 0.8, f.y + 2 + Math.sin(a) * f.r * 0.45, hexA(f.P[2], al), 2); } return; }
    if (A < 0.88) for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; if (Math.random() < 0.6) this.parts.push({ x: e.x + (Math.random() - 0.5) * 12, y: e.y + 2, vx: 0, vy: -50 - Math.random() * 30, t: 0.4, max: 0.4, color: Math.random() < 0.5 ? f.P[2] : f.P[1], g: -20, glow: true, size: 1 }); const h = Math.sin(Math.PI * Math.min(1, A / 0.9)) * 30; for (let j = 0; j < 4; j++) { const a = A * 8 + j * TAU / 4; px(g, e.x + Math.cos(a) * 9, e.y - h - 4 + Math.sin(a) * 4, hexA(f.P[2], 0.9), 2); } }
  },
  fin_slam(g, f, A, u, w, ground) {
    if (!ground) return;
    const P = f.P, k = ease(cl(A / 0.12)), al = cl(f.t / 0.3);
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, P, 10, 90, 40); for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; this.parts.push({ x: f.x + Math.cos(a) * 6, y: f.y + 2, vx: Math.cos(a) * 50, vy: Math.sin(a) * 20, t: 0.6, max: 0.6, color: '#a8946e', puff: true, size: 2.5, g: 0 }); } });
    for (let i = 0; i < 6; i++) { const a = rnd(f.seed + i) * TAU, L = 10 + rnd(f.seed + i * 7) * 8; let X = f.x, Y = f.y + 2; for (let j = 0; j < L * k; j++) { X += Math.cos(a + Math.sin(j * 0.8) * 0.4); Y += Math.sin(a + Math.sin(j * 0.8) * 0.4) * 0.6; g.fillStyle = hexA('#140c08', 0.8 * al); g.fillRect(R(X), R(Y), 1, 1); } }
  },
  fin_mortar(g, f, A, u, w, ground) {
    if (ground) return;
    const k = cl(A / (f.dur * 0.98)), pos = (kk) => [f.x + (f.x2 - f.x) * kk, f.y + (f.y2 - f.y) * kk - Math.sin(Math.PI * kk) * f.h];
    if (k < 1) { const [X, Y] = pos(k), [X0, Y0] = pos(Math.max(0, k - 0.04)); g.fillStyle = hexA('#000000', 0.3 * k); g.beginPath(); g.ellipse(f.x2, f.y2 + 2, 1 + 4 * k, 1 + k, 0, 0, TAU); g.fill();
      for (let i = 1; i <= 3; i++) { const [Xi, Yi] = pos(Math.max(0, k - i * 0.03)); px(g, Xi, Yi, hexA(f.P[2], 0.6 / i), 2); }
      shard(g, X, Y, Math.atan2(Y - Y0, X - X0), f.small ? 8 : 13, f.small ? 1.8 : 2.6, f.P); }
    else this.finOnce(f, 'h', () => { this.finChips(f.x2, f.y2, f.P, 10, 80, 50); this.finMark(f, f.x2, f.y2 + 2, 8); this.shake = Math.max(this.shake, 2); });
  },
  fin_nova2(g, f, A, u, w, ground) {
    const P = f.P, out = A <= f.T, t = out ? A / f.T : 1 - (A - f.T) / f.T;
    if (!ground) {
      if (A > f.T * 2) { this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 4, P, 18, 110, 30, true); this.shake = Math.max(this.shake, 4); }); glint(g, f.x, f.y - 4, 16 * cl(f.t / 0.15), P[2]); return; }
      if (!out && t > 0) { const rr = f.r * t, n = 14; for (let i = 0; i < n; i++) { const a = i * TAU / n + f.seed, bx = f.x + Math.cos(a) * (rr + 4), by = f.y + 2 + Math.sin(a) * (rr + 4) * 0.62; shard(g, bx, by - 4, Math.atan2(f.y + 2 - by, f.x - bx), 10 + 4 * (1 - t), 2.6, P, 0.95); } } // 안으로 조여드는 이빨
      return;
    }
    if (t <= 0) return; const rr = f.r * t, th = out ? 9 : 6;
    ditherShape(g, annulus(f.x, f.y + 2, rr, th, f.seed), P[1], out ? 0.85 : 0.7, 1.8);
    ringBand(g, f.x, f.y + 2, rr + th / 2, 1, P, 0.9, f.seed); // 흰 마루
  },
  fin_grid(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P;
    for (const q of f.pts) { const k = cl((A - q.at) / 0.08), al = 1 - cl((A - q.at - 0.4) / 0.3); if (k <= 0 || al <= 0) continue; this.finOnce(f, 'q' + q.x, () => { this.finChips(q.x, q.y, P, 4, 50, 50); this.addDecal?.('scuff', q.x, q.y + 2, 6, 2); });
      const h = 14 * ease(k) * (0.4 + 0.6 * al); shard(g, q.x, q.y + 3, -Math.PI / 2, h, 3, P); shard(g, q.x - 4, q.y + 4, -Math.PI / 2 - 0.5, h * 0.55, 2, P); shard(g, q.x + 4, q.y + 4, -Math.PI / 2 + 0.5, h * 0.55, 2, P); }
  },
  fin_harvest(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, p = w.player, k = cl(A / 0.7);
    f.pts.forEach((q, i) => { if (k >= 1) return; const mx = (q.x + p.x) / 2 + (i % 2 ? 30 : -30), my = Math.min(q.y, p.y) - 40, at = (t) => [(1 - t) ** 2 * q.x + 2 * (1 - t) * t * mx + t * t * p.x, (1 - t) ** 2 * q.y + 2 * (1 - t) * t * my + t * t * (p.y - 8)];
      for (let j = 7; j >= 1; j--) { const [X, Y] = at(Math.max(0, k - j * 0.03)); g.fillStyle = hexA(j < 3 ? P[1] : P[2], 0.9 * (1 - j / 8)); disc(g, X, Y, 3.2 - j * 0.35); }
      const [X, Y] = at(k); g.fillStyle = hexA(P[0], 1); disc(g, X, Y, 4.2); g.fillStyle = hexA(P[1], 1); disc(g, X, Y, 3.2); g.fillStyle = hexA(P[2], 1); disc(g, X - 1, Y - 1, 1.6); px(g, X - 1, Y - 1, '#ffffff'); });
    if (k >= 1) { this.finOnce(f, 'h', () => { for (let i = 0; i < 16; i++) this.parts.push({ x: p.x + (Math.random() - 0.5) * 16, y: p.y - Math.random() * 14, vx: 0, vy: -30 - Math.random() * 20, t: 0.6, max: 0.6, color: i % 2 ? P[2] : '#c8ffc8', g: -20, glow: true, size: 1 }); }); glint(g, p.x, p.y - 12, 9 * cl(f.t / 0.2), P[2]); }
  },
  fin_crescents(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, k = cl(A / f.T);
    f.paths.forEach((q) => { if (k >= 1) return; for (let j = 3; j >= 0; j--) { const t = Math.max(0, k - j * 0.06), bx = (1 - t) ** 2 * q[0] + 2 * (1 - t) * t * q[2] + t * t * q[4], by = (1 - t) ** 2 * q[1] + 2 * (1 - t) * t * q[3] + t * t * q[5], tx = 2 * (1 - t) * (q[2] - q[0]) + 2 * t * (q[4] - q[2]), ty = 2 * (1 - t) * (q[3] - q[1]) + 2 * t * (q[5] - q[3]), a = Math.atan2(ty, tx);
      const sh = crescPts(bx, by, a, 18, 7, 2.3, 0.85); if (j) ditherShape(g, sh, P[1], 0.5 / j, 1.3); else { poly(g, sh(1.12), hexA(P[0], 0.9)); ditherShape(g, sh, P[1], 1, 1.4); poly(g, crescPts(bx, by, a, 18, 2.2, 2.1, 0.85)(1), hexA('#ffffff', 0.95)); } } });
    if (A > f.T * 0.72) { this.finOnce(f, 'x', () => { const q = f.paths[0]; this.finChips(q[4], q[5], P, 14, 120, 20, true); }); }
  },
  fin_eclipse(g, f, A, u, w, ground) {
    const P = f.P, grow = ease(cl(A / 0.4)), rr = f.r * grow, flash = A >= 0.82, fade = A > 0.82 ? cl((f.max - A) / 0.38) : 1;
    if (ground) { ditherShape(g, discShape(f.x, f.y, rr, rr * 0.6, f.seed, 0.15), '#0a0610', 0.36 * fade, 1.22); return; }
    if (A > 0.3 && !flash) for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + A * 0.6, L = 6 + rnd(f.seed + i + R(A * 14)) * 12, X = f.x + Math.cos(a) * rr, Y = f.y + Math.sin(a) * rr * 0.6; for (let j = 0; j < L; j++) { const al = 1 - j / L; g.fillStyle = hexA(j < L * 0.35 ? '#ffffff' : j < L * 0.7 ? P[2] : P[1], al); g.fillRect(R(X + Math.cos(a) * j * 0.5 + Math.sin(j * 0.7 + i) * 0.8), R(Y - j * 0.9), j < 3 ? 2 : 1, 1); } }
    if (flash) { this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, P, 26, 170, 40, true); this.finMark(f, f.x, f.y + 2, 24); this.shake = Math.max(this.shake, 6); this.flash = { color: '255,250,235', t: 0.1, max: 0.1 }; }); ringBand(g, f.x, f.y, rr + (A - 0.82) * 90, 5, P, fade, f.seed); }
  },
  fin_giant(g, f, A, u, w, ground) {
    if (ground) return;
    const img = sprite(f.img); if (!img) return;
    const sc = 3, H = img.height * sc, fall = cl((A - 0.32) / (f.at - 0.32)), fade = A > f.at + 0.3 ? cl(f.t / 0.35) : cl(A / 0.12);
    // 하늘에서 머리를 위로 천천히 돌다가 → 뒤집혀 머리부터 내리꽂힌다 → 머리가 땅에 박힌다
    let rot, y; if (A < 0.32) { rot = Math.sin(A * 6) * 0.15; y = f.y - 96 + A * 20; } else if (A < f.at) { rot = Math.PI * ease(fall); y = f.y - 90 + (90 - H / 2 + 6) * fall * fall; } else { rot = Math.PI; y = f.y - H / 2 + 6; }
    g.fillStyle = hexA('#000000', 0.15 + 0.3 * fall); g.beginPath(); g.ellipse(f.x, f.y + 2, 6 + 14 * fall, 2 + 3 * fall, 0, 0, TAU); g.fill();
    const drawW = (yy, r, a) => { g.save(); g.globalAlpha = a; g.translate(R(f.x), R(yy)); g.rotate(r); g.scale(sc, sc); g.drawImage(img, -img.width / 2, -img.height / 2); g.restore(); };
    if (A >= 0.32 && A < f.at) for (let i = 1; i <= 3; i++) drawW(y - i * 14, rot, 0.2 / i);
    if (A >= f.at) { g.save(); g.beginPath(); g.rect(f.x - 80, f.y - 200, 160, 203); g.clip(); drawW(y, rot, fade); g.restore(); } else drawW(y, rot, fade);
    if (A >= f.at) { this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, f.P, 24, 160, 70); this.addDecal?.('crater', f.x, f.y + 2, 20, 5); this.shake = Math.max(this.shake, 10); this.hitstop = Math.max(this.hitstop, 0.07); for (let i = 0; i < 16; i++) { const s2 = i % 2 ? 1 : -1; this.parts.push({ x: f.x, y: f.y + 2, vx: s2 * (80 + Math.random() * 120), vy: -Math.random() * 10, t: 0.6, max: 0.6, color: '#a8946e', puff: true, size: 3, g: 0 }); } });
      const k = cl((A - f.at) / 0.25); for (const s2 of [-1, 1]) { let X = f.x, Y = f.y + 2; for (let j = 0; j < 90 * k; j++) { X += s2; Y += Math.sin(j * 0.5 + f.seed) * 0.5; g.fillStyle = hexA('#140c08', 0.8 * fade); g.fillRect(R(X), R(Y) - (j % 7 === 0 ? 1 : 0), 1, 2); if (j % 9 === 4) px(g, X, Y - 1, hexA(f.P[1], 0.8 * fade)); } } }
  },
  fin_xcut(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P;
    for (const q of f.cuts) { const k = cl((A - q.at) / 0.05), al = 1 - cl((A - q.at - 0.05) / 0.22); if (k <= 0 || al <= 0) continue; const c = Math.cos(q.a) * 26, s = Math.sin(q.a) * 26, nx = -Math.sin(q.a), ny = Math.cos(q.a);
      ditherShape(g, (sc) => [[q.x - c, q.y - s], [q.x + nx * 3.5 * sc, q.y + ny * 3.5 * sc], [q.x - c + 2 * c * k, q.y - s + 2 * s * k], [q.x - nx * 1.5 * sc, q.y - ny * 1.5 * sc]], P[1], al, 1.9);
      for (let i = 0; i <= 26 * k * 2; i++) px(g, q.x - c + c * i / 26, q.y - s + s * i / 26, hexA('#ffffff', al * 0.9)); }
  },
  fin_chains(g, f, A, u, w, ground) {
    if (ground) { const al = cl(A / 0.15) * cl(f.t / 0.3); for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + A; px(g, f.x + Math.cos(a) * 14, f.y + 2 + Math.sin(a) * 7, hexA(k % 2 ? f.P[1] : f.P[2], al), 2); } return; }
    const P = ['#1a1e26', '#7a8698', '#e4eaf2'], tint = f.P[1];
    if (A < 0.95) for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const k = ease(cl(A / 0.28)), x1 = f.x + (e.x - f.x) * k, y1 = f.y + (e.y - 6 - f.y) * k, L = Math.hypot(x1 - f.x, y1 - f.y), n = Math.max(3, R(L / 6));
      for (let i = 0; i <= n; i++) { const t = i / n, X = f.x + (x1 - f.x) * t, Y = f.y + (y1 - f.y) * t - Math.sin(Math.PI * t) * 5, side = i % 2; // 사슬 고리: 가로 · 세로가 엇갈린다
        g.fillStyle = P[0]; g.fillRect(R(X) - (side ? 3 : 2), R(Y) - (side ? 2 : 3), side ? 6 : 4, side ? 4 : 6); g.fillStyle = i % 4 === 0 ? tint : P[1]; g.fillRect(R(X) - (side ? 2 : 1), R(Y) - (side ? 1 : 2), side ? 4 : 2, side ? 2 : 4); g.fillStyle = side ? P[0] : P[0]; g.fillRect(R(X) - (side ? 1 : 0), R(Y) - (side ? 0 : 1), side ? 2 : 1, side ? 1 : 2); g.fillStyle = P[2]; g.fillRect(R(X) - (side ? 2 : 1), R(Y) - (side ? 1 : 2), 1, 1); }
      if (k >= 1) for (let j = 0; j < 3; j++) { const a = A * 6 + j * 2.1; px(g, e.x + Math.cos(a) * 7, e.y - 8 + Math.sin(a) * 3, P[1], 2); } }
    if (A >= 0.9) { this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, f.P, 18, 130, 50); this.addDecal?.('crater', f.x, f.y + 2, 14, 4); this.shake = Math.max(this.shake, 5); }); glint(g, f.x, f.y - 6, 15 * cl(f.t / 0.2), f.P[2]); }
  },
  fin_whip(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, up = cl(A / 0.13), lash = cl((A - 0.13) / 0.09), back = cl((A - 0.3) / 0.25);
    const tipX = lash > 0 ? f.x + (f.x2 - f.x) * lash : f.x + Math.sin(A * 20) * 3, tipY = lash > 0 ? (f.y - 34) + (f.y2 - (f.y - 34)) * lash : f.y - 34 * ease(up);
    const ex = tipX + (f.x - tipX) * back, ey = tipY + (f.y - tipY) * back, mx = f.x + (ex - f.x) * 0.3 - (lash > 0 ? (f.x2 - f.x) * 0.15 : 0), my = f.y - 26 * (1 - back);
    const n = 14, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([(1 - t) ** 2 * f.x + 2 * (1 - t) * t * mx + t * t * ex, (1 - t) ** 2 * f.y + 2 * (1 - t) * t * my + t * t * ey]); }
    const vine = f.pal === 'petal' || f.pal === 'poison' ? ['#10200c', '#2c5a1e', '#8cc850'] : P;
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n; i++) { const t = i / n, wd = (3.2 - t * 2.2) * [1.4, 1, 0.4][pass]; g.fillStyle = hexA(vine[pass], 1); disc(g, pts[i][0] - (pass === 2 ? 0.6 : 0), pts[i][1] - (pass === 2 ? 0.6 : 0), wd); }
    for (let i = 3; i < n; i += 3) { const [X, Y] = pts[i]; px(g, X + (i % 2 ? 2 : -2), Y - 1, hexA(vine[0], 1)); }
    if (lash >= 1 && back < 0.2) { this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, P, 8, 90, 30)); glint(g, f.x2, f.y2, 6, P[2]); }
    this.finOnce(f, 'g', () => this.finChips(f.x, f.y, P, 5, 40, 40));
  },
  fin_echo(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P;
    for (let i = 0; i < f.n; i++) { const t = A - i * f.gap; if (t < 0) continue; const rr = t * f.spd + 8; if (rr > f.len) continue; const al = 1 - (rr / f.len) ** 2, n = Math.max(12, R(rr * f.arc * 1.2));
      for (let j = 0; j <= n; j++) { const v = j / n - 0.5, a = f.ang + v * f.arc, edge = 1 - Math.abs(v) * 2; if (rnd(f.seed + i * 50 + j) < 0.12) continue; const th = 2 + edge * 3;
        for (let k = 0; k < th; k++) { if (k > th * 0.6 && ((j + k) & 1)) continue; px(g, f.x + Math.cos(a) * (rr - k), f.y + Math.sin(a) * (rr - k) * 0.8, hexA(k === 0 ? '#ffffff' : k < 2 ? P[2] : P[1], al * Math.min(1, edge * 2))); } } }
  },
  fin_maw(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, k = cl(A / f.at) ** 3, open = cl((A - f.at - 0.12) / 0.3), fade = A > f.at + 0.15 ? cl(f.t / 0.3) : cl(A / 0.1), W = 28, gap = 34 * (1 - k) + 12 * open;
    const jaw = (dir, yb) => { // 휘어진 잇몸 + 크기가 다른 이빨 (가운데 송곳니)
      const gum = [], N = 16; for (let i = 0; i <= N; i++) { const t = i / N, x = f.x - W + 2 * W * t; gum.push([x, yb - dir * (7 + Math.sin(Math.PI * t) * 5)]); }
      const edge = []; for (let i = N; i >= 0; i--) { const t = i / N, x = f.x - W + 2 * W * t; edge.push([x, yb - dir * Math.sin(Math.PI * t) * 3]); }
      poly(g, [...gum, ...edge].map(([X, Y], i) => [X + (i < gum.length ? 0 : 0), Y - dir * 1.2]), hexA(P[0], fade)); poly(g, [...gum, ...edge], hexA(P[1], fade));
      poly(g, gum.slice(2, N - 1).map(([X, Y]) => [X, Y + dir * 2]).concat(gum.slice(2, N - 1).reverse().map(([X, Y]) => [X, Y + dir * 4])), hexA(P[2], fade * 0.5));
      const teeth = 9; for (let i = 0; i < teeth; i++) { const t = (i + 0.5) / teeth, x = f.x - W + 2 * W * t, y0 = yb - dir * Math.sin(Math.PI * t) * 3, fang = i === 2 || i === teeth - 3, L = fang ? 9 : 4 + (i % 2) * 1.5, wd = fang ? 2.6 : 2;
        poly(g, [[x - wd - 0.8, y0], [x + wd + 0.8, y0], [x, y0 + dir * (L + 1)]], hexA(P[0], fade)); poly(g, [[x - wd, y0], [x + wd, y0], [x, y0 + dir * L]], hexA('#f4ece0', fade)); px(g, x - 1, y0 + dir, hexA('#ffffff', fade)); } };
    if (k > 0.4 && open < 1) { g.fillStyle = hexA('#0a0408', 0.55 * fade); g.beginPath(); g.ellipse(f.x, f.y, W * 0.9, Math.max(1, gap * 0.45), 0, 0, TAU); g.fill(); }
    jaw(1, f.y - gap * 0.55); jaw(-1, f.y + gap * 0.45);
    if (A >= f.at) this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, P, 14, 110, 30); this.shake = Math.max(this.shake, 6); this.hitstop = Math.max(this.hitstop, 0.05); });
  },
  fin_prism(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, k = ease(cl(A / 0.08)), al = 1 - cl((A - 0.25) / 0.35), HUE = [P[2], '#ff9a8a', '#ffe08a', '#9affb0', '#9ac8ff'];
    if (al <= 0) return;
    dLine(g, f.x, f.y, f.x + (f.tx - f.x) * k, f.y + (f.ty - f.y) * k, P[1], 2.4, al, '#ffffff');
    if (A > 0.08) { const k2 = ease(cl((A - 0.08) / 0.1)); f.rays.forEach((r, i) => dLine(g, f.tx, f.ty, f.tx + (r.x2 - f.tx) * k2, f.ty + (r.y2 - f.ty) * k2, HUE[i], 1.6, al, '#ffffff'));
      g.save(); g.translate(R(f.tx), R(f.ty)); outl(g, [[0, -6], [4, 0], [0, 6], [-4, 0]], ['#22324e', '#c8ecff', '#ffffff'], al); g.restore(); this.finOnce(f, 'h', () => this.finChips(f.tx, f.ty, P, 10, 90, 20, true)); }
  },
  fin_firework(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, ty = f.y - f.top;
    if (A < f.up) { const k = ease(A / f.up), Y = f.y + (ty - f.y) * k; shard(g, f.x, Y + 6, -Math.PI / 2, 8, 2, P); this.parts.push({ x: f.x + (Math.random() - 0.5) * 2, y: Y + 8, vx: (Math.random() - 0.5) * 10, vy: 30, t: 0.3, max: 0.3, color: Math.random() < 0.5 ? P[2] : '#ffffff', g: 0, glow: true, size: 1 }); return; }
    this.finOnce(f, 'b', () => { for (let i = 0; i < 28; i++) { const a = i * TAU / 28, v = 60 + (i % 3) * 30; this.parts.push({ x: f.x, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.6, max: 0.6, color: i % 2 ? P[2] : P[1], g: 60, glow: true, size: 1 + (i % 4 === 0) }); } });
    glint(g, f.x, ty, 12 * (1 - cl((A - f.up) / 0.3)), P[2]);
    for (const q of f.pts) { const k = cl((A - q.at) / 0.22); if (k <= 0) continue; if (k < 1) { const X = f.x + (q.x - f.x) * k, Y = ty + (q.y - ty) * k * k; dLine(g, X - (q.x - f.x) * 0.06, Y - 10, X, Y, P[1], 1, 0.9, P[2]); glint(g, X, Y, 3, P[2]); } else { this.finOnce(f, 'q' + q.at, () => { this.finChips(q.x, q.y, P, 6, 60, 30, true); this.finMark(f, q.x, q.y + 2, 6); }); } }
  },
  fin_wander(g, f, A, u, w, ground) {
    const fade = cl(A / 0.2) * cl(f.t / 0.3);
    if (ground) { g.fillStyle = ditherPattern(g, f.P[0], 0.4, 0.6 * fade); g.beginPath(); g.ellipse(f.x, f.y + 2, 12, 5, 0, 0, TAU); g.fill(); return; }
    const pal = TWIST[f.pal] ? f.pal : f.pal === 'fire' || f.pal === 'lava' ? 'blood' : f.pal === 'earth' || f.pal === 'metal' ? 'sand' : f.pal === 'glass' ? 'ice' : f.pal === 'gold' ? 'holy' : f.pal === 'bone' ? 'sand' : f.pal === 'slime' ? 'poison' : f.pal === 'steam' ? 'wind' : 'wind';
    const im = tornadoSprite(36, (A * 14) | 0, pal); g.globalAlpha = fade; g.drawImage(im, R(f.x - im.width / 2), R(f.y + 3 - im.height)); g.globalAlpha = 1;
    if (Math.random() < 0.6) { const a = Math.random() * TAU; this.parts.push({ x: f.x + Math.cos(a) * 14, y: f.y + 2, vx: -Math.sin(a) * 40, vy: -10, t: 0.4, max: 0.4, color: f.P[1], puff: true, size: 1.5, g: 0 }); }
  },
  fin_crystal(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.pal === 'ice' || f.pal === 'glass' ? ['#123056', '#78c4ff', '#eef9ff'] : f.P, k = ease(cl(A / 0.5));
    if (A < f.at) { const n = 7; const L = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42, h = (i === 3 ? 26 : 12 + rnd(f.seed + i) * 10) * k; L.push([a, h, i]); }
      L.sort((p, q) => Math.abs(q[0] + Math.PI / 2) - Math.abs(p[0] + Math.PI / 2)); for (const [a, h, i] of L) shard(g, f.x + Math.cos(a) * 3, f.y + 2, a, h, 3 + (i === 3 ? 1.5 : 0), P);
      if (k > 0.9) glint(g, f.x + 2, f.y - 24, 3 + Math.sin(A * 30) * 1.5, P[2]); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y - 8, P, 22, 150, 60); this.finMark(f, f.x, f.y + 2, 16); this.shake = Math.max(this.shake, 4); });
    glint(g, f.x, f.y - 12, 16 * cl(f.t / 0.28), P[2]);
  },
  fin_gather(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, ox = f.x, oy = f.y - 72, n = f.src.length, got = cl((A - 0.25) / 0.45), orbR = 4 + 8 * (n ? got : 1) + Math.sin(A * 18) * 0.8;
    f.src.forEach((q, i) => { const t = cl((A - i * 0.03) / 0.65); if (t >= 1) return; const rise = Math.min(1, t * 2.5); const X = t < 0.4 ? q.x : q.x + (ox - q.x) * ((t - 0.4) / 0.6), Y = t < 0.4 ? q.y - 18 * rise : (q.y - 18) + (oy - (q.y - 18)) * ((t - 0.4) / 0.6) ** 1.5; g.fillStyle = hexA(P[0], 1); disc(g, X, Y, 2.6); g.fillStyle = hexA(P[1], 1); disc(g, X, Y, 1.8); px(g, X - 1, Y - 1, P[2]); });
    if (A < f.drop) { g.fillStyle = hexA(P[0], 1); disc(g, ox, oy, orbR + 1.2); g.fillStyle = hexA(P[1], 1); disc(g, ox, oy, orbR); g.fillStyle = hexA(P[2], 1); disc(g, ox - orbR * 0.35, oy - orbR * 0.35, orbR * 0.35); return; }
    const k = cl((A - f.drop) / 0.25); if (k < 1) { const Y = oy + (f.y - oy) * k * k; g.fillStyle = hexA(P[0], 1); disc(g, ox, Y, 13.2); g.fillStyle = hexA(P[1], 1); disc(g, ox, Y, 12); g.fillStyle = hexA(P[2], 1); disc(g, ox - 4, Y - 4, 4); g.fillStyle = hexA('#000000', 0.3 * k); g.beginPath(); g.ellipse(ox, f.y + 2, 6 + 10 * k, 3 + 3 * k, 0, 0, TAU); g.fill(); return; }
    this.finOnce(f, 'h', () => { for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 50 + Math.random() * 110; this.parts.push({ x: ox, y: f.y, vx: Math.cos(a) * v, vy: -40 - Math.random() * 80, t: 0.6, max: 0.6, color: i % 3 ? P[1] : P[2], g: 320, floor: f.y + 3 + Math.sin(a) * 8, size: 1 + (i % 3 === 0) }); } this.finMark(f, ox, f.y + 2, 24); this.shake = Math.max(this.shake, 6); });
  },
  fin_rift(g, f, A, u, w, ground) {
    if (ground) return;
    const P = f.P, open = ease(cl(A / 0.3)), shut = cl((A - f.shut + 0.05) / 0.05), wd = (10 + Math.sin(A * 30) * 1) * open * (1 - shut), dx = f.x2 - f.x1, dy = f.y2 - f.y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = (f.x1 + f.x2) / 2, my = (f.y1 + f.y2) / 2;
    const lens = (W0) => (s) => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, b = Math.sin(Math.PI * t) * W0 * s + (i % 2 ? 1 : -1) * (s > 1 ? 1.2 : 0); pts.push([f.x1 + dx * t + nx * b, f.y1 + dy * t + ny * b]); } for (let i = 14; i >= 0; i--) { const t = i / 14, b = Math.sin(Math.PI * t) * W0 * s + (i % 2 ? -1 : 1) * (s > 1 ? 1.2 : 0); pts.push([f.x1 + dx * t - nx * b, f.y1 + dy * t - ny * b]); } return pts; };
    if (wd > 0.5) { ditherShape(g, lens(wd), P[1], 0.95, 1.5); poly(g, lens(wd * 0.62)(1), '#05030a'); for (let i = 0; i < 7; i++) { const t = 0.15 + rnd(f.seed + i) * 0.7, b = (rnd(f.seed + i * 3) - 0.5) * wd * 0.7; px(g, f.x1 + dx * t + nx * b, f.y1 + dy * t + ny * b, hexA(P[2], 0.5 + 0.5 * Math.sin(A * 20 + i))); }
      if (Math.random() < 0.8) { const t = Math.random(), side = Math.random() < 0.5 ? 1 : -1, sx = f.x1 + dx * t + nx * side * 40, sy = f.y1 + dy * t + ny * side * 40; this.parts.push({ x: sx, y: sy, vx: -nx * side * 110, vy: -ny * side * 110, t: 0.32, max: 0.32, color: P[2], g: 0, glow: true, size: 1 }); } }
    if (A >= f.shut) { this.finOnce(f, 'h', () => { this.finChips(mx, my, P, 20, 150, 20, true); this.shake = Math.max(this.shake, 5); }); const a2 = 1 - cl((A - f.shut) / 0.18); if (a2 > 0) { const ang = Math.atan2(dy, dx); ditherShape(g, crescPts(mx - Math.cos(ang + Math.PI / 2) * 30, my - Math.sin(ang + Math.PI / 2) * 30, ang + Math.PI / 2, 34, 4, 1.6), P[2], a2, 1.6); glint(g, mx, my, 10 * a2, '#ffffff', a2); } }
  },
  fin_totem(g, f, A, u, w, ground) {
    const P = f.P, rise = ease(cl(A / 0.35)), sink = cl((A - (f.at + f.n * f.gap)) / 0.3), h = 34 * rise * (1 - sink);
    if (ground) { for (let i = 0; i < f.n; i++) { const t = (A - f.at - i * f.gap) / 0.32; if (t >= 0 && t <= 1) ringBand(g, f.x, f.y + 2, 8 + f.r * t, 3, P, 1 - t, f.seed + i * 7); } return; }
    if (h < 1) return;
    const S = ['#24160a', '#6a5a48', '#a8946e']; g.save(); g.beginPath(); g.rect(f.x - 20, f.y - 60, 40, 62); g.clip();
    outl(g, [[f.x - 6, f.y + 2], [f.x - 4, f.y + 2 - h], [f.x, f.y - 3 - h], [f.x + 4, f.y + 2 - h], [f.x + 6, f.y + 2]], S, 1, false);
    poly(g, [[f.x - 5, f.y + 2], [f.x - 3.2, f.y + 2 - h], [f.x - 1, f.y + 2 - h], [f.x - 2, f.y + 2]], hexA(S[2], 0.8));
    const pulse = f.n ? Math.max(0, ...[...Array(f.n)].map((_, i) => 1 - Math.abs(A - f.at - i * f.gap) * 6)) : 0;
    for (let y = 6; y < h - 4; y += 5) px(g, f.x, f.y - y, hexA(pulse > 0 ? '#ffffff' : P[2], 0.5 + 0.5 * pulse), 1 + (y % 10 === 6));
    g.restore(); if (pulse > 0.8) glint(g, f.x, f.y - h * 0.6, 6, P[2]);
    this.finOnce(f, 'r', () => this.finChips(f.x, f.y, ['#24160a', '#6a5a48', '#a8946e'], 8, 60, 50));
  },
  fin_mirrors(g, f, A, u, w, ground) {
    if (ground) return;
    const app = ease(cl(A / 0.3)), fade = cl(f.t / 0.3), M = ['#22324e', '#a4d4f0', '#ffffff'];
    for (const m of f.ms) { const h = 14 * app; outl(g, [[m.x - 3, m.y + 6], [m.x - 4, m.y + 6 - h], [m.x, m.y + 3 - h - 2], [m.x + 4, m.y + 6 - h], [m.x + 3, m.y + 6]], M, fade); px(g, m.x - 2, m.y + 6 - h * 0.8, hexA(f.P[2], fade), 1); }
    for (let k = 0; k < 6; k++) { const t0 = f.at + k * f.gap, al = 1 - cl((A - t0) / 0.18); if (A < t0 || al <= 0) continue; const a = f.ms[f.order[k]], b = f.ms[f.order[k + 1]]; dLine(g, a.x, a.y, b.x, b.y, f.P[1], 1.4, al, '#ffffff'); glint(g, b.x, b.y, 4 * al, f.P[2], al); }
  },
  // ── 질풍 사격 (2026-12-16 사용자: 바람 하나로 · 레이저처럼 굵게 · 둘레를 도는 회오리 · 파인 길) ──
  // 화살: 2 바람 꼬리 · 3 둘레를 도는 바람 칼날 둘 · 4 굵은 바람 화살 (세 가닥이 꼬인다)
  drawGaleProj(pr) {
    const g = this.g, P = OPAL.wind, sp = Math.hypot(pr.vx, pr.vy) || 1, ux = pr.vx / sp, uy = pr.vy / sp, nx = -uy, ny = ux, t = this.world.t, x = pr.x, y = pr.y;
    const big = pr.gale >= 4, L = big ? 70 : 30, W = big ? 7 : 2.6, fade = cl((pr.maxLife - pr.life) / 0.06) * cl(pr.life / 0.12);
    // 꼬리: 화살 뒤로 가늘어지며 녹는 바람 (가운데 진하고 가장자리 디더)
    ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 8; i++) { const k = i / 8, wv = Math.sin(k * 7 - t * 30) * (big ? 1.5 : 0.6), ww = W * (1 - k) * sc + 0.4; o.push([x - ux * L * k + nx * (ww + wv), y - uy * L * k + ny * (ww + wv)]); } for (let i = 8; i >= 0; i--) { const k = i / 8, wv = Math.sin(k * 7 - t * 30) * (big ? 1.5 : 0.6), ww = W * (1 - k) * sc + 0.4; o.push([x - ux * L * k - nx * (ww - wv), y - uy * L * k - ny * (ww - wv)]); } return o; }, P[1], 0.75 * fade, 1.5);
    for (let i = 0; i < L; i += 2) { const k = i / L; if (rnd(i + (t * 40 | 0)) < k * 0.8) continue; px(g, x - ux * i, y - uy * i, hexA(k < 0.3 ? '#ffffff' : P[2], fade * (1 - k))); } // 결: 끊어진 밝은 줄
    if (pr.gale >= 3 || big) { // 꼬인 가닥 (3: 칼날 둘이 화살을 감아 돈다 · 4: 세 가닥이 꼬여 뒤로 끌린다)
      const n = big ? 3 : 2, R2 = big ? 9 : 7;
      for (let j = 0; j < n; j++) for (let i = 0; i < (big ? 46 : 18); i++) { const d = i * 1.5, ph = j * TAU / n + t * 26 - d * (big ? 0.16 : 0.32), off = Math.sin(ph) * R2 * (1 - d / (big ? 90 : 34)), front = Math.cos(ph) > 0;
        const X = x - ux * d + nx * off, Y = y - uy * d + ny * off * 0.8; if (!front && (i & 1)) continue; px(g, X, Y, hexA(i < 3 ? '#ffffff' : front ? P[2] : P[1], fade * (1 - d / (big ? 75 : 30))), front && i < 10 ? 2 : 1); }
      if (pr.gale === 3) for (let j = 0; j < 2; j++) { const ph = j * Math.PI + t * 26, off = Math.sin(ph) * 7; if (Math.cos(ph) > 0) { const bx = x + nx * off, by = y + ny * off * 0.8; poly(g, crescPts(bx - ux * 3, by - uy * 3, Math.atan2(uy, ux), 5, 2.2, 2.2)(1), hexA('#f2fffa', fade)); } } // 칼날 머리
    }
    if (big) { // 굵은 화살촉: 짙은 외곽선 · 바람빛 몸 · 흰 날
      const tip = [x + ux * 12, y + uy * 12], bk = (d, wd) => [x - ux * d + nx * wd, y - uy * d + ny * wd];
      outl(g, [tip, bk(2, 6), bk(0, 2.5), bk(16, 2.5), bk(20, 4), bk(18, 0), bk(20, -4), bk(16, -2.5), bk(0, -2.5), bk(2, -6)], P, fade);
      g.fillStyle = hexA('#ffffff', fade); for (let i = -10; i < 11; i++) g.fillRect(R(x + ux * i), R(y + uy * i), 1, 1);
      if (Math.random() < 0.5) { const sd = Math.random() < 0.5 ? 1 : -1; this.parts.push({ x: x + nx * sd * 30, y: y + ny * sd * 30, vx: -nx * sd * 140 + pr.vx * 0.3, vy: -ny * sd * 140 + pr.vy * 0.3, t: 0.22, max: 0.22, color: P[2], g: 0, size: 1 }); } // 곁에서 빨려 드는 바람 결
    }
  },
  // 바람 칼날에 베인 자리: 작은 초승달 칼자국
  fin_galeCut(g, f, A, u, w, ground) {
    if (ground) return;
    const k = ease(cl(A / 0.08)), a = 1 - cl((A - 0.06) / (f.max - 0.06)), rr = (f.big ? 16 : 10) * (0.6 + 0.4 * k), th = f.big ? 5 : 3;
    ditherShape(g, crescPts(f.x - Math.cos(f.ang) * rr * 0.4, f.y - Math.sin(f.ang) * rr * 0.4, f.ang + 0.4, rr, th, 2.4), f.P[1], a, 1.5);
    poly(g, crescPts(f.x - Math.cos(f.ang) * rr * 0.4, f.y - Math.sin(f.ang) * rr * 0.4, f.ang + 0.4, rr, 1.2, 2.0)(1), hexA('#ffffff', a));
  },
  // 질풍 줄기: 모으기(바람이 활 끝으로 빨려 든다) → 굵은 줄기가 쫙 → 둘레를 도는 두 겹 회오리가 끝까지 달린다 → 파인 길이 남았다 메워진다
  fin_galeBeam(g, f, A, u, w, ground) {
    const P = f.P, dx = f.x2 - f.x, dy = f.y2 - f.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const gx2 = f.gx + dx, gy2 = f.gy + dy; // 땅에 닿는 줄 (발 높이)
    if (ground) { // 파인 길: 짙은 고랑 + 양쪽으로 밀려 올라간 흙 테 · 흩어진 자갈 · 끝에서부터 메워진다
      if (A < f.at) return;
      const open = ease(cl((A - f.at) / 0.12)), heal = cl((A - f.max + 0.9) / 0.9), wd = 5.5 * open, a = 1 - heal;
      const S = ['#1a120a', '#3a2a1a', '#7a6248', '#b49a76'];
      ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 20; i++) { const k = i / 20, j = (rnd(f.seed + i) - 0.5) * 2, ww = (wd + 3) * sc * (k < 0.08 ? k / 0.08 : 1) + j; o.push([f.gx + dx * k + nx * ww, f.gy + dy * k + ny * ww * 0.7]); } for (let i = 20; i >= 0; i--) { const k = i / 20, j = (rnd(f.seed + i + 40) - 0.5) * 2, ww = (wd + 3) * sc * (k < 0.08 ? k / 0.08 : 1) + j; o.push([f.gx + dx * k - nx * ww, f.gy + dy * k - ny * ww * 0.7]); } return o; }, S[1], 0.85 * a, 1.25);
      ditherShape(g, (sc) => { const o = []; for (let i = 0; i <= 20; i++) { const k = i / 20, ww = wd * 0.55 * sc * (k < 0.08 ? k / 0.08 : 1); o.push([f.gx + dx * k + nx * ww, f.gy + dy * k + ny * ww * 0.7]); } for (let i = 20; i >= 0; i--) { const k = i / 20, ww = wd * 0.55 * sc * (k < 0.08 ? k / 0.08 : 1); o.push([f.gx + dx * k - nx * ww, f.gy + dy * k - ny * ww * 0.7]); } return o; }, S[0], a, 1.1);
      for (let i = 4; i < len; i += 3) { const k = i / len, sd = (i & 2) ? 1 : -1, ww = (wd + 3.5 + rnd(f.seed + i) * 2) * (k < 0.08 ? k / 0.08 : 1); if (rnd(f.seed * 3 + i) < 0.35) continue; const X = R(f.gx + dx * k + nx * ww * sd), Y = R(f.gy + dy * k + ny * ww * sd * 0.7); g.fillStyle = hexA(S[3], a); g.fillRect(X, Y - 1, 1, 1); g.fillStyle = hexA(S[2], a); g.fillRect(X, Y, 2, 1); } // 밀려 올라간 흙 테 (밝은 윗면)
      for (let i = 0; i < 14; i++) { const k = rnd(f.seed + i * 7), sd = rnd(f.seed + i * 11) < 0.5 ? 1 : -1, ww = wd + 6 + rnd(f.seed + i * 5) * 7; const X = R(f.gx + dx * k + nx * ww * sd), Y = R(f.gy + dy * k + ny * ww * sd * 0.7); g.fillStyle = hexA(S[0], a); g.fillRect(X - 1, Y - 1, 3, 2); g.fillStyle = hexA(S[3], a); g.fillRect(X, Y - 1, 1, 1); } // 튄 자갈
      return;
    }
    if (A < f.at) { // 모으기: 바람 결이 활 끝으로 빨려 든다 · 빛이 커진다
      const k = A / f.at; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + A * 9, r0 = 34 * (1 - k) + 6, r1 = r0 + 10; dLine(g, f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1 * 0.7, f.x + Math.cos(an + 0.5) * r0, f.y + Math.sin(an + 0.5) * r0 * 0.7, P[1], 0.7, 0.8, P[2]); }
      glint(g, f.x, f.y, 2 + k * 6, P[2]); return;
    }
    const bt = A - f.at, beam = 1 - cl((bt - 0.3) / 0.3), head = cl(bt / f.spin), fade = cl((f.max - A) / 0.5);
    this.finOnce(f, 'go', () => { sfx('heavySwing', { vol: 0.8, rate: 1.5 }); sfx('dash', { vol: 0.6, rate: 0.6 }); for (let i = 0; i < 20; i++) { const k = Math.random(), sd = Math.random() < 0.5 ? 1 : -1; this.parts.push({ x: f.gx + dx * k + nx * sd * 4, y: f.gy + dy * k + ny * sd * 3, vx: nx * sd * (40 + Math.random() * 60), vy: ny * sd * 30 - 30 * Math.random(), t: 0.5, max: 0.5, color: ['#3a2a1a', '#7a6248', '#b49a76'][i % 3], g: 260, floor: f.gy + dy * k + 6, size: 1 + (i % 3 === 0), chunk: true }); } });
    if (beam > 0) { // 굵은 줄기 (가운데 흰 심 · 바람빛 몸 · 가장자리가 디더로 녹는다 · 출렁인다)
      const W = 6.5 * beam + 1.5, wob = (k) => Math.sin(k * 22 - bt * 50) * 1.2 * beam;
      const band = (w0) => (sc) => { const o = []; for (let i = 0; i <= 24; i++) { const k = i / 24, ww = w0 * sc * (k < 0.05 ? 0.5 + k * 10 : 1) + wob(k); o.push([f.x + dx * k + nx * ww, f.y + dy * k + ny * ww]); } for (let i = 24; i >= 0; i--) { const k = i / 24, ww = w0 * sc * (k < 0.05 ? 0.5 + k * 10 : 1) - wob(k); o.push([f.x + dx * k - nx * ww, f.y + dy * k - ny * ww]); } return o; };
      ditherShape(g, band(W), P[1], 0.85, 1.5); ditherShape(g, band(W * 0.6), P[2], 1, 1.2); poly(g, band(Math.max(1, W * 0.28))(1), hexA('#ffffff', beam));
      for (let i = 0; i < len; i += 2) if (rnd(i + (bt * 60 | 0)) < 0.25) px(g, f.x + dx * i / len + nx * (rnd(i * 3) - 0.5) * W * 1.4, f.y + dy * i / len + ny * (rnd(i * 3) - 0.5) * W * 1.4, hexA('#ffffff', beam)); // 바람 결
      glint(g, f.x2, f.y2, 9 * beam, P[2], beam); glint(g, f.x, f.y, 7 * beam, '#ffffff', beam);
    }
    if (bt < f.spin + 0.35) { // 회오리: 줄을 축으로 두 겹 나선이 돌며 끝까지 달린다 (앞쪽 반은 진하게 · 뒤쪽 반은 성기게)
      const tail = cl((bt - f.spin) / 0.35), hd = len * head, R0 = 24;
      const pts = [];
      for (let j = 0; j < 2; j++) for (let d = 0; d < hd; d += 1) { const k = d / len, lag = (hd - d) / 70, ph = j * Math.PI + d * 0.16 - bt * 30, rr = R0 * Math.min(1, 0.3 + (hd - d) / 36) * (1 - tail);
        const al = (1 - cl(lag / 2.6)) * (1 - tail); if (rr < 1 || al <= 0.05) continue; const off = Math.sin(ph) * rr, depth = Math.cos(ph);
        pts.push([depth, f.x + dx * k + nx * off, f.y + dy * k + ny * off * 0.75 - depth * rr * 0.3, al, lag]); }
      pts.sort((p, q) => p[0] - q[0]); // 뒤쪽 가닥부터 (줄기 뒤로 돌아가는 몫은 옅게 · 앞으로 오는 몫은 짙은 테 + 밝은 몸)
      for (const [dp, X, Y, al, lag] of pts) { const front = dp > 0, s2 = front ? 3 : 2;
        g.fillStyle = hexA(P[0], al * (front ? 0.9 : 0.35)); g.fillRect(R(X) - 1, R(Y) - 1, s2 + 1, s2 + 1);
        g.fillStyle = hexA(front ? (lag < 0.5 ? '#ffffff' : P[2]) : P[1], al * (front ? 1 : 0.55)); g.fillRect(R(X), R(Y), s2 - 1, s2 - 1); }
      if (head < 1 && Math.random() < 0.9) for (let i = 0; i < 2; i++) { const sd = Math.random() < 0.5 ? 1 : -1, k = head * (0.6 + Math.random() * 0.4), r0 = 50 + Math.random() * 20; this.parts.push({ x: f.x + dx * k + nx * sd * r0, y: f.y + dy * k + ny * sd * r0 * 0.75, vx: -nx * sd * 220, vy: -ny * sd * 160, t: 0.22, max: 0.22, color: Math.random() < 0.5 ? P[2] : P[1], g: 0, size: 1 }); } // 둘레 바람이 줄로 빨려 든다
    }
  },
  fin_drop(g, f, A, u, w, ground) {
    if (ground) return;
    const k = cl(A / f.fall), P = HARDP.has(f.pal) ? ['#24160a', '#8a6a40', '#e0c8a0'] : f.P;
    g.fillStyle = hexA('#000000', 0.3 * k * cl(f.t / 0.2)); g.beginPath(); g.ellipse(f.x, f.y + 2, 2 + 6 * k, 1 + 2 * k, 0, 0, TAU); g.fill();
    if (k < 1) { const Y = f.y - f.h * (1 - k * k); const pts = []; for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + f.rs + A * 6, r = 6.5 * (0.75 + rnd(f.rs * 9 + i) * 0.4); pts.push([f.x + Math.cos(a) * r, Y - 5 + Math.sin(a) * r]); } outl(g, pts, P, 1); return; }
    this.finOnce(f, 'h', () => { this.finChips(f.x, f.y, P, 9, 80, 50); this.addDecal?.(HARDP.has(f.pal) ? 'crater' : DECAL[f.pal] || 'scuff', f.x, f.y + 2, 8, 3); this.shake = Math.max(this.shake, 2); });
  },
};
Object.assign(FinaleFxMethods, HandFxMethods);

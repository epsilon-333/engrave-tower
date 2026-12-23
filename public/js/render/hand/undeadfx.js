// 언데드 스킬 핵 단계 그림 (sim/hand/undead.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 저주 문양 · 해골 손 · 혼불 · 뼈 · 묘비 · 사슬 · 역병 거품 · 파리 떼 · 사신 (빛기둥 · 맨 고리 없음)
// 몸을 두르는 것(갈비뼈 우리 · 해골 파도)은 몸 뒤쪽 반은 바닥 층에서, 앞쪽 반만 공중 층에서
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const BONE = ['#2a2216', '#c8bc9a', '#f6eed6'], CURSE = ['#1e0a2a', '#8a3ac8', '#e8b8ff'], SOUL = ['#06302a', '#3ee0a4', '#d8fff0'];
const SHADOW = ['#07050b', '#34263f', '#8a6aa8'], POISON = ['#142408', '#6aae28', '#d4f282'], FLESH = ['#2a100c', '#8a4a38', '#c88a68'];
const STONE = ['#141218', '#62606c', '#a6a4b2'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], GLASS = ['#2a1438', '#c8a8f0', '#ffffff'];
const HANDP = { bone: BONE, curse: ['#1e0a2a', '#b8a0c8', '#f0e0ff'], shadow: SHADOW };
const pl = (w) => w.player;
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };

// 땅의 금 (끝으로 갈수록 가늘게)
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 도트 그림 (o 테 · b 몸 · h 빛 · e 눈)
const SKULL = ['..ooooo..', '.obbbbho.', 'obbbbbbho', 'obeebeebo', 'obeebeebo', '.obbobbo.', '..obbbo..', '..ohoho..'];
const JAW = ['..obobo..', '..obbbo..', '...ooo...'];
function bitmap(g, rows, x, y, s, a, P, eye = '#0a0a10') {
  const W = rows[0].length, Hh = rows.length, x0 = R(x - W * s / 2), y0 = R(y - Hh * s / 2);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = hexA(c === 'o' ? P[0] : c === 'b' ? P[1] : c === 'h' ? P[2] : eye, a); g.fillRect(x0 + i * s, y0 + j * s, s, s); }
}
const skull = (g, x, y, s, a, eye, jawOpen = 0) => { bitmap(g, SKULL, x, y, s, a, BONE, eye); if (jawOpen >= 0) bitmap(g, JAW, x, y + 5.5 * s + jawOpen * s, s, a, BONE); };
// 혼불: 둥근 아래 · 흔들리는 끝 · 작은 얼굴
function wisp(g, x, y, s, a, P, t, face = true, lean = 0) {
  const tip = [x + Math.sin(t * 9) * s * 0.5 + lean * s, y - s * 2.6];
  const body = (k) => { const o = []; for (let i = 0; i <= 10; i++) { const an = Math.PI * 0.1 + i / 10 * Math.PI * 0.8; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * 0.9 * k]); } o.push([x - s * 0.8 * k + lean * s * 0.3, y - s * 1.1 * k]); o.push([tip[0], tip[1] + s * (1 - k)]); o.push([x + s * 0.8 * k + lean * s * 0.3, y - s * 1.1 * k]); return o; };
  ditherShape(g, body, P[1], a * 0.8, 1.5); ditherShape(g, (k) => body(k * 0.55).map(([px, py]) => [px, py + s * 0.25]), P[2], a, 1.2);
  if (face && s >= 3) { g.fillStyle = hexA(P[0], a); g.fillRect(R(x - s * 0.4), R(y - s * 0.3), 1, 2); g.fillRect(R(x + s * 0.4) - 1, R(y - s * 0.3), 1, 2); }
}
// 해골 손: (x, y) 땅 · h 키 · open 1 펴짐 ~ 0 쥠 · dir 기울기
function boneHand(g, x, y, h, open, a, P, dir = 0) {
  const sc = h / 24, wx = x + dir * 3 * sc, wy = y - h * 0.55, px = wx + dir * 1.5 * sc, py = y - h * 0.74;
  stampLine(g, [[x, y], [wx, wy]], (q) => 3 * sc * (1 - q * 0.2), P, a);
  stampLine(g, [[wx, wy], [px, py]], () => 4.2 * sc, P, a);
  for (let i = 0; i < 4; i++) { const off = (i - 1.5) * 1.6 * sc, sp = (i - 1.5) * 0.32 * open + dir * 0.2, bx = px + off, by = py + 1;
    const a1 = -Math.PI / 2 + sp, L1 = (4.2 - Math.abs(i - 1.5) * 0.5) * sc, mx = bx + Math.cos(a1) * L1, my = by + Math.sin(a1) * L1;
    const a2 = a1 + (1 - open) * 1.9 * (i < 2 ? 1 : 1), L2 = L1 * 0.85, ex = mx + Math.cos(a2) * L2, ey = my + Math.sin(a2) * L2;
    stampLine(g, [[bx, by], [mx, my], [ex, ey]], () => Math.max(1, 1.3 * sc), P, a); }
  const ta = -Math.PI / 2 - 1.1 * open - 0.3, tx = px - 3 * sc, ty = py + 3 * sc; stampLine(g, [[tx, ty], [tx + Math.cos(ta) * 3.5 * sc, ty + Math.sin(ta) * 3.5 * sc], [tx + Math.cos(ta + (1 - open) * 1.6) * 6 * sc, ty + Math.sin(ta + (1 - open) * 1.6) * 6 * sc]], () => Math.max(1, 1.3 * sc), P, a);
}
// 뼈 가시 (위로 가늘어지는 뼈 · 마디 띠)
function boneSpike(g, x, y, h, lean, a) {
  const tx = x + lean * h, ty = y - h, w = Math.max(2, h * 0.2);
  FX.outl(g, [[x - w, y], [x - w * 0.6 + lean * h * 0.4, y - h * 0.45], [tx, ty], [x + w * 0.6 + lean * h * 0.4, y - h * 0.45], [x + w, y]], BONE, a);
  g.fillStyle = hexA(BONE[0], a * 0.7); for (const q of [0.3, 0.55]) g.fillRect(R(x + lean * h * q - w * (1 - q) * 0.7), R(y - h * q), R(w * (1 - q) * 1.4), 1);
}
// 갈비뼈 하나 (땅에서 휘어 오르는 뼈)
function rib(g, x, y, h, side, a, k = 1, bend = 2.3, th = 2.6) { const pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * k; pts.push([x + side * Math.sin(q * bend) * h * 0.45, y - q * h]); } stampLine(g, pts, (q) => Math.max(1, th * (1 - q * 0.6)), BONE, a); }
// 묘비: (x, y) 밑동 · h 키 · rot 기울기 · sq 앞뒤로 쓰러진 만큼 납작하게
function tombDraw(g, x, y, h, a, rot = 0, sq = 1) {
  const w = h * 0.38, c = Math.cos(rot), s = Math.sin(rot), at = (px, py) => [x + px * c - py * sq * s, y + px * s + py * sq * c];
  const pts = [at(-w, 0), at(-w, -h * 0.68)]; for (let i = 0; i <= 6; i++) { const an = Math.PI + i / 6 * Math.PI; pts.push(at(Math.cos(an) * w, -h * 0.68 + Math.sin(an) * w * 0.9)); } pts.push(at(w, -h * 0.68), at(w, 0));
  FX.outl(g, pts, STONE, a);
  g.fillStyle = hexA(STONE[0], a * 0.8); for (let i = 0; i < h * 0.42; i++) { const [px, py] = at(0, -h * 0.25 - i); g.fillRect(R(px), R(py), 1, 1); } for (let i = -w * 0.45; i <= w * 0.45; i++) { const [px, py] = at(i, -h * 0.55); g.fillRect(R(px), R(py), 1, 1); }
  g.fillStyle = hexA('#4a6a2a', a * 0.9); for (let i = 0; i < 4; i++) { const [px, py] = at(-w + 1 + rnd(i + h) * w * 1.8, -1 - rnd(i * 3) * 3); g.fillRect(R(px), R(py), 1, 1); }
}
// 사슬 (고리가 번갈아 눕고 선다)
function chain(g, x1, y1, x2, y2, a, P = STONE, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.floor(L / 3.5)), ux = (x2 - x1) / L, uy = (y2 - y1) / L, flat = Math.abs(ux) > Math.abs(uy);
  for (let i = 0; i <= n; i++) { const q = i / n, x = R(lerp(x1, x2, q)), y = R(lerp(y1, y2, q) + Math.sin(Math.PI * q) * sag);
    if (i % 2) { g.fillStyle = hexA(P[0], a); if (flat) g.fillRect(x - 1, y - 1, 3, 1); else g.fillRect(x - 1, y - 1, 1, 3); g.fillStyle = hexA(P[2], a); g.fillRect(x, y, 1, 1); continue; }
    g.fillStyle = hexA(P[0], a); g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3);
    g.fillStyle = hexA(P[1], a); g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
    g.fillStyle = hexA(P[2], a); g.fillRect(x - 1, y - 1, 1, 1); }
}
// 저주 글자 (작은 도트 글자 여섯 가지)
const GLYPH = [[[0, 0], [1, 1], [2, 2], [0, 2], [2, 0]], [[1, 0], [1, 1], [1, 2], [0, 1], [2, 1], [0, 0]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [2, 2]], [[0, 2], [0, 1], [1, 0], [2, 1], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 2]], [[1, 0], [0, 1], [2, 1], [1, 2], [1, 1]]];
function glyph(g, x, y, i, col, a, s = 1) { g.fillStyle = hexA(col, a); for (const [gx, gy] of GLYPH[i % GLYPH.length]) g.fillRect(R(x + (gx - 1) * s), R(y + (gy - 1) * s), s, s); }
// 문양: 다섯 꼭짓점 별 + 둘레에 떠도는 글자 (맨 고리 없이)
function sigil(g, x, y, r, rot, a, P, k = 1) {
  const pt = (i) => { const an = rot + i * TAU / 5 - Math.PI / 2; return [x + Math.cos(an) * r * 0.82, y + Math.sin(an) * r * 0.82 * 0.6]; };
  ditherShape(g, (s) => { const o = []; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; o.push([x + Math.cos(an) * r * 0.9 * s * (0.92 + rnd(i) * 0.12), y + Math.sin(an) * r * 0.55 * s * (0.92 + rnd(i * 5) * 0.12)]); } return o; }, P[0], a * 0.35, 1.4);
  for (let i = 0; i < 5; i++) { const [ax, ay] = pt(i), [bx, by] = pt(i + 2), m = Math.ceil(Math.hypot(bx - ax, by - ay) * k);
    for (let j = 0; j < m; j++) { const q = j / Math.hypot(bx - ax, by - ay); g.fillStyle = hexA(j % 5 === 0 ? P[2] : P[1], a); g.fillRect(R(lerp(ax, bx, q)), R(lerp(ay, by, q)), 1, 1); } }
  const n = Math.max(8, R(r / 5)); for (let i = 0; i < n; i++) { if (i / n > k) break; const an = -rot * 0.6 + i * TAU / n; glyph(g, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.6, i, i % 3 ? P[1] : P[2], a); }
}
// 불규칙한 웅덩이 모양
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const POOLC = { plague: ['#14240a', '#3e6a18', '#a8d858'], bog: ['#10180a', '#2e4416', '#86a848'], corpse: ['#1e0e18', '#4a2440', '#b07a98'] };
// 칼자국 (휘어진 초승달 · 가운데 굵고 끝이 바늘처럼)
function cutLine(g, x1, y1, x2, y2, w, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.8, 1.5);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, w * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
// 날아가는 곡선 (휘는 쪽 curl)
const arcAt = (x1, y1, x2, y2, k, curl, up = 0) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, b = Math.sin(Math.PI * k) * Math.min(40, l * 0.35) * curl; return [x1 + dx * k - dy / l * b, y1 + dy * k + dx / l * b - Math.sin(Math.PI * k) * up]; };
const skelImg = (kind, i, tint, flip) => { const fs = frames('skelet', kind); return fs?.length ? sprite(fs[i % fs.length], tint, false, flip) : null; };
const SOULF = 'brightness(1.4) sepia(0.6) hue-rotate(110deg) saturate(1.8)';
const allyAt = (w, id) => w.allies.find((a) => a.id === id && a.t > 0);
const puff = (r, x, y, col, n = 4, up = 18) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 20, vy: -up * (0.5 + Math.random()), t: 0.7, max: 0.7, color: col, g: -6, size: 1, glow: true }); };

export const UndeadFxMethods = {
  // ── 탄 ──
  hp_boneSpear(pr) { // 뼈 창 (5단계: 마디진 거대한 등뼈)
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c, big = pr.big, L = big ? 44 : 24;
    const tail = [pr.x - c * L, pr.y - s * L];
    stampLine(g, [tail, [pr.x - c * 4, pr.y - s * 4]], (q) => (big ? 3.4 : 2) * (0.7 + q * 0.3), BONE, 1);
    FX.outl(g, [[pr.x + c * 6, pr.y + s * 6], [pr.x - c * 4 + nx * (big ? 5 : 3), pr.y - s * 4 + ny * (big ? 5 : 3)], [pr.x - c * 4 - nx * (big ? 5 : 3), pr.y - s * 4 - ny * (big ? 5 : 3)]], BONE, 1);
    if (big) for (let i = 1; i <= 5; i++) { const x = pr.x - c * i * 7, y = pr.y - s * i * 7; for (const sd of [1, -1]) { const px = x + nx * sd * 6, py = y + ny * sd * 6; stampLine(g, [[x, y], [px, py], [px - c * 3, py - s * 3]], () => 1.4, BONE, 1); } }
    else { for (let i = 1; i <= 3; i++) { g.fillStyle = BONE[0]; const x = pr.x - c * i * 6, y = pr.y - s * i * 6; g.fillRect(R(x + nx), R(y + ny), 1, 1); } }
    if (Math.random() < 0.5) this.parts.push({ x: tail[0], y: tail[1], vx: -pr.vx * 0.05, vy: -12, t: 0.4, max: 0.4, color: SOUL[1], g: -8, size: 1, glow: true });
  },
  hp_soulDrain(pr) { // 원래 혼불 탄 + 단계에 따라 꼬리 혼
    if (pr.hst >= 2 && Math.random() < 0.6) this.parts.push({ x: pr.x + (Math.random() - 0.5) * 6, y: pr.y + (Math.random() - 0.5) * 4, vx: -pr.vx * 0.15, vy: -14, t: 0.45, max: 0.45, color: Math.random() < 0.4 ? SOUL[2] : SOUL[1], g: -10, size: 1, glow: true });
    return false;
  },
  hp_soulMaw(pr) { // 해골 아가리: 턱이 딱딱 · 초록 불꼬리
    const g = this.g, t = this.world.t, an = Math.atan2(pr.vy, pr.vx);
    for (let j = 1; j <= 4; j++) wisp(g, pr.x - Math.cos(an) * j * 5, pr.y - Math.sin(an) * j * 5 + 2, 3.2 - j * 0.5, 0.5 - j * 0.08, SOUL, t + j, false);
    skull(g, pr.x, pr.y - 4, 2, 1, SOUL[2], Math.abs(Math.sin(t * 16)) * 2.5);
  },

  // ── 공통 ──
  fin_uHand(g, f, A, u, w, ground) { // 땅에서 해골 손이 솟아 움켜쥔다
    follow(f, w); const P = HANDP[f.pal] || BONE, k = ease(cl(A / 0.14)), sink = cl((A - f.hold) / 0.35), h = 22 * k * (1 - sink);
    if (ground) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y + 3, i * TAU / 4 + 0.3, 10, i + f.id)); for (const c of f.cr) crack(g, c, k, 1.5, 1 - sink, f.pal === 'curse' ? CURSE[1] : null); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.4, rate: 1.3 }); this.finChips(f.x, f.y + 2, EARTH, 6, 60, 40); });
    if (h < 1) return; const open = A < 0.14 ? 1 : 1 - cl((A - 0.14) / 0.12);
    g.save(); g.beginPath(); g.rect(f.x - 30, f.y - 60, 60, 63); g.clip();
    for (const sd of [-1, 1]) boneHand(g, f.x + sd * 8, f.y + 4, h * 0.62 * (sd > 0 ? 1 : 0.9), open, 1, P, -sd * (0.3 + 0.6 * (1 - open)));
    g.restore();
  },
  fin_uWisp(g, f, A, u, w, ground) { // 혼불 하나가 휘어 날아가 닿는다
    if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x2 = e.x; f.y2 = e.y; } const k = cl(A / f.ft), P = f.pal === 'curse' ? CURSE : SOUL;
    if (k < 1) { const [x, y] = arcAt(f.x, f.y, f.x2, f.y2 - 8, ease(k), f.curl, 10); for (let j = 1; j <= 3; j++) { const [px, py] = arcAt(f.x, f.y, f.x2, f.y2 - 8, Math.max(0, ease(k) - j * 0.05), f.curl, 10); FX.px(g, px, py, hexA(P[1], 0.5 / j), 2); } wisp(g, x, y, 3, 1, P, A + f.curl, true, -Math.cos(Math.atan2(f.y2 - f.y, f.x2 - f.x)) * 0.4); return; }
    this.finOnce(f, 'h', () => { sfx('reaction', { vol: 0.25, rate: 1.6 }); this.finChips(f.x2, f.y2 - 8, P, 7, 70, 20, true); });
    FX.glint(g, f.x2, f.y2 - 8, 5 * (1 - cl((A - f.ft) / 0.3)), P[2]);
  },
  fin_uSoulBack(g, f, A, u, w, ground) { // 혼이 내게 돌아온다
    if (ground) return; const p = pl(w), k = cl(A / f.ft);
    if (k < 1) { const [x, y] = arcAt(f.x, f.y, p.x, p.y - 10, ease(k), -1, 16); wisp(g, x, y, 2.6, 0.95, SOUL, A * 2, true); return; }
    this.finOnce(f, 'h', () => { puff(this, p.x, p.y - 8, SOUL[2], 6, 22); });
  },
  fin_uPool(g, f, A, u, w, ground) { // 썩은 웅덩이 (번져 나오고 · 거품이 터지고 · 가장자리부터 마른다)
    const C = POOLC[f.kind] || POOLC.plague, s = ease(cl(A / 0.3)) * (1 - cl((A - f.max + 0.6) / 0.6) * 0.4), a = 1 - cl((A - f.max + 0.6) / 0.6);
    if (ground) { ditherShape(g, (k) => blobPts(f.x, f.y, f.r, f.seed, s * k), C[0], a * 0.55, 1.5); ditherShape(g, (k) => blobPts(f.x + 2, f.y - 1, f.r * 0.62, f.seed + 4, s * k), C[1], a * 0.4, 1.6);
      const E = blobPts(f.x, f.y, f.r * 0.92, f.seed, s); for (let i = 0; i < E.length; i++) if (i % 3 !== 2) { const [x1, y1] = E[i], [x2, y2] = E[(i + 1) % E.length]; for (let j = 0; j < 3; j++) FX.px(g, lerp(x1, x2, j / 3), lerp(y1, y2, j / 3), hexA(C[2], a * 0.45), 1); }
      for (let i = 0; i < 7; i++) { const an = f.seed + i * 1.7, d = f.r * 0.6 * rnd(i + f.seed); FX.px(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5, hexA(C[2], a * 0.7), 1); } return; }
    for (let i = 0; i < 5; i++) { const ph = (A * 0.9 + rnd(i + f.seed)) % 1, an = f.seed * 3 + i * 2.3, d = f.r * 0.7 * rnd(i * 7 + f.seed), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5, br = 1 + ph * 2;
      if (ph < 0.85) { g.fillStyle = hexA(C[2], a * 0.8); g.fillRect(R(x - br), R(y - br * 0.7), 1, 1); g.fillRect(R(x + br) - 1, R(y - br * 0.7), 1, 1); g.fillRect(R(x - br * 0.5), R(y - br * 1.2), R(br), 1); } else FX.px(g, x, y - 3, hexA(C[2], a), 1); }
  },
  fin_uShards(g, f, A, u, w, ground) { // 뼈 조각이 사방으로
    const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.35) / 0.2);
    for (let i = 0; i < f.n; i++) { const an = f.a0 + i * TAU / f.n, d = f.len * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.7 - Math.sin(Math.PI * k) * 8;
      if (ground) { FX.px(g, f.x + Math.cos(an) * d, f.y + 4 + Math.sin(an) * d * 0.7, hexA('#000000', 0.25 * a), 2); continue; }
      FX.shard(g, x, y, an + A * 14, 6, 1.8, BONE, a); }
    if (!ground) this.finOnce(f, 's', () => { sfx('crack', { vol: 0.5, rate: 1.5 }); this.finChips(f.x, f.y, BONE, 8, 90, 50); });
  },
  fin_uTomb(g, f, A, u, w, ground) { // 묘비가 솟는다 (쓰러지기도 한다)
    const k = ease(cl(A / 0.18)), a = 1 - cl((A - f.max + 0.4) / 0.4), hgt = f.big ? 26 : 18;
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 1, 11, 3, s * k, 0.4), EARTH[1], a * 0.7, 1.4); if (f.fall && A > f.fall) { f.cr ||= [0, 1, 2].map((i) => crackPts(f.x + Math.cos(f.fa) * 18, f.y + Math.sin(f.fa) * 12, f.fa + (i - 1) * 0.6, 12, i + 5)); for (const c of f.cr) crack(g, c, 1, 1.6, a); } return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 0.8 }); this.finChips(f.x, f.y, EARTH, 8, 70, 50); });
    let rot = 0, sq = 1; if (f.fall) { const fk = ease(cl((A - f.fall) / 0.22)); rot = Math.cos(f.fa) * fk * 1.45; sq = 1 - Math.abs(Math.sin(f.fa)) * fk * 0.75; if (fk >= 1) this.finOnce(f, 'f', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.1 }); this.finChips(f.x + Math.cos(f.fa) * 16, f.y + Math.sin(f.fa) * 10, STONE, 10, 90, 40); }); }
    g.save(); g.beginPath(); g.rect(f.x - 40, f.y - 50, 80, 52); g.clip(); tombDraw(g, f.x, f.y + 2 + (1 - k) * hgt, hgt, a, rot, sq); g.restore();
  },

  // ── 저주 ──
  fin_uSigil(g, f, A, u, w, ground) { // 저주 문양: 그려지고 · 조여들고 · (터진다)
    const draw = ease(cl(A / 0.35)), a = 1 - cl((A - f.max + 0.3) / 0.3), tight = A > 1.0 && A < 1.25 ? 1 - (A - 1.0) / 0.25 : 0, rr = f.r * (1 - tight * 0.12);
    if (ground) { sigil(g, f.x, f.y, rr, f.seed + A * 0.5, a, CURSE, draw); return; }
    if (tight > 0) this.finOnce(f, 't', () => { sfx('reaction', { vol: 0.4, rate: 0.7 }); for (let i = 0; i < 10; i++) { const an = i * TAU / 10; this.parts.push({ x: f.x + Math.cos(an) * f.r, y: f.y + Math.sin(an) * f.r * 0.6, vx: -Math.cos(an) * 60, vy: -Math.sin(an) * 36 - 10, t: 0.4, max: 0.4, color: CURSE[2], g: 0, size: 1, glow: true }); } });
    if (f.burst && A > f.burst) { this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.7 }); this.finChips(f.x, f.y, CURSE, 18, 140, 70, true); });
      const bk = cl((A - f.burst) / 0.35); for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, d = f.r * (0.3 + bk * 0.9); glyph(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 - bk * 14, i, CURSE[2], 1 - bk, 2); } }
  },
  fin_uChains(g, f, A, u, w, ground) { // 이어진 적들 사이의 사슬 (늘어졌다 조였다)
    if (ground) return; const L = f.ids.map((id) => enemyAt(w, id)).filter(Boolean), a = cl(A / 0.15) * (1 - cl((A - f.max + 0.3) / 0.3));
    for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1]; chain(g, p.x, p.y - 8, q.x, q.y - 8, a, STONE, 4 + Math.sin(A * 3 + i) * 2); }
    for (const e of L) glyph(g, e.x, e.y - 22, e.id, CURSE[2], a * (0.6 + 0.4 * Math.sin(A * 6)), 1);
  },
  fin_uChainTug(g, f, A, u, w, ground) { if (ground) return; const L = f.ids.map((id) => enemyAt(w, id)).filter(Boolean), a = 1 - u; this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.4, rate: 0.6 })); for (let i = 0; i < L.length - 1; i++) chain(g, L[i].x, L[i].y - 8, L[i + 1].x, L[i + 1].y - 8, a, CURSE, 0); },
  fin_uPainBurst(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 0.6 }); this.finChips(f.x, f.y - 8, CURSE, 14, 120, 40, true); });
    for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const k = cl(A / 0.25); const x = lerp(f.x, e.x, k), y = lerp(f.y - 8, e.y - 8, k); wisp(g, x, y, 2.4, 1 - u, CURSE, A, false); } },
  fin_uChainSnap(g, f, A, u, w, ground) { // 사슬이 한꺼번에 당겨져 끊어진다
    if (ground) { if (A > 0.25) { f.cr ||= Array.from({ length: 6 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 6, 18, i + 40)); for (const c of f.cr) crack(g, c, 1, 1.8, 1 - u, CURSE[1]); } return; }
    if (A < 0.25) { for (const id of f.ids) { const e = enemyAt(w, id); if (e) chain(g, e.x, e.y - 8, f.x, f.y - 8, 1, STONE, 0); } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); this.finChips(f.x, f.y - 8, STONE, 16, 150, 60); });
    const k = ease(cl((A - 0.25) / 0.4)), a = 1 - cl((A - 0.45) / 0.4); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + 0.2, d = 6 + k * 34; g.fillStyle = hexA(STONE[i % 2 ? 1 : 2], a); g.fillRect(R(f.x + Math.cos(an) * d) - 1, R(f.y - 8 + Math.sin(an) * d * 0.7 - Math.sin(Math.PI * k) * 6), i % 2 ? 3 : 2, 2); }
    FX.glint(g, f.x, f.y - 8, 10 * (1 - k), CURSE[2]);
  },

  // ── 영혼 찢기 ──
  fin_uSoulOut(g, f, A, u, w, ground) { // 혼이 몸 밖으로 끌려 나왔다 다시 처박힌다
    if (ground) return; const e = follow(f, w), out = ease(cl(A / 0.35)), back = cl((A - 0.65) / 0.15);
    const sx = f.x, sy = f.y - 14 - 16 * out * (1 - back), a = 1 - cl((A - 0.85) / 0.25);
    if (f.reap && A > 0.8) return;
    for (let i = 0; i < 8; i++) { const q = i / 8; FX.px(g, lerp(f.x, sx, q) + Math.sin(A * 20 + i) * 1.5, lerp(f.y - 8, sy + 4, q), hexA(SOUL[1], a * 0.6), 1); }
    wisp(g, sx, sy, 4, a, SOUL, A * 1.5, true);
    if (back >= 1) this.finOnce(f, 'h', () => { sfx('hit', { vol: 0.4, rate: 0.7 }); this.finChips(f.x, f.y - 8, SOUL, 10, 90, 30, true); });
  },
  fin_uRendLine(g, f, A, u, w, ground) { if (ground) return; const a = 1 - u; ditherShape(g, (s) => { const o = [], n = 8; for (let i = 0; i <= n; i++) { const q = i / n; o.push([lerp(f.x, f.x2, q) + (i % 2 ? 3 : -3) * s, lerp(f.y, f.y2, q) + (i % 2 ? -2 : 2) * s]); } return o.concat(o.slice().reverse().map(([x, y]) => [x + 1, y + 1])); }, SOUL[1], a, 1.6); FX.glint(g, f.x2, f.y2, 6 * a, SOUL[2]); },
  fin_uSoulGather(g, f, A, u, w, ground) { // 둘레 적의 혼이 뽑혀 내 머리 위로 모인다
    if (ground) return; const p = pl(w), k = ease(cl(A / 0.9)), gx = p.x, gy = p.y - 30;
    f.src ||= f.ids.map((id) => { const e = enemyAt(w, id); return e ? [e.x, e.y - 12] : null; }).filter(Boolean);
    if (k < 1) f.src.forEach(([x, y], i) => { const [px, py] = arcAt(x, y, gx, gy, k, i % 2 ? 1 : -1, 14); wisp(g, px, py, 2.6, 1, SOUL, A + i, true); });
    const s = 2 + 4 * k * Math.min(1, f.src.length / 3); if (A < 1.05) wisp(g, gx, gy + s, s, 0.9, SOUL, A * 2, true);
    this.finOnce(f, 's', () => sfx('cast', { vol: 0.5, rate: 0.6 }));
  },
  fin_uBigSoul(g, f, A, u, w, ground) { // 큰 혼불이 날아가 터진다
    if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x2 = e.x; f.y2 = e.y; } const k = cl(A / f.ft);
    if (k < 1) { const x = lerp(f.x, f.x2, ease(k)), y = lerp(f.y, f.y2 - 8, ease(k)); for (let j = 1; j <= 4; j++) wisp(g, lerp(f.x, f.x2, Math.max(0, ease(k) - j * 0.06)), lerp(f.y, f.y2 - 8, Math.max(0, ease(k) - j * 0.06)) + 3, 5 - j, 0.4, SOUL, A + j, false); wisp(g, x, y + 6, 6, 1, SOUL, A * 2, true); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); this.finChips(f.x2, f.y2 - 8, SOUL, 22, 160, 50, true); });
    const b = cl((A - f.ft) / 0.6); for (let i = 0; i < 10; i++) { const an = i * TAU / 10, d = 8 + b * 34; wisp(g, f.x2 + Math.cos(an) * d, f.y2 - 8 + Math.sin(an) * d * 0.6 - b * 8, 2.4, 1 - b, SOUL, A + i, false); }
  },

  // ── 역병 ──
  fin_uBubbles(g, f, A, u, w, ground) { // 터진 땅에 거품이 끓다 터진다
    const a = 1 - cl((A - 1.05) / 0.25);
    if (ground) { for (let i = 0; i < 9; i++) { const an = f.seed + i * 0.7, d = f.r * (0.25 + 0.7 * rnd(i + f.seed)), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55; ditherShape(g, (s) => blobPts(x, y, 9, i + f.seed, s * ease(cl(A / 0.3)), 0.5), POISON[0], a * 0.6, 1.3); } return; }
    for (let i = 0; i < 18; i++) { const ph = (A * 1.6 + rnd(i)) % 1, an = f.seed + i * 0.7, d = f.r * (0.25 + 0.7 * rnd(i + f.seed)), x = f.x + Math.cos(an) * d + (rnd(i * 3) - 0.5) * 8, y = f.y + Math.sin(an) * d * 0.55 - ph * 3, br = 1 + ph * 2.5;
      if (A > 1.0) continue; g.fillStyle = hexA(POISON[2], a * (1 - ph * 0.5)); g.fillRect(R(x - br), R(y), 1, 1); g.fillRect(R(x + br), R(y), 1, 1); g.fillRect(R(x - br * 0.5), R(y - br), R(br) + 1, 1); }
    if (A > 1.0) this.finOnce(f, 'p', () => { sfx('reaction', { vol: 0.5, rate: 1.3 }); for (let i = 0; i < 16; i++) { const an = f.seed + i * 0.7, d = f.r * (0.25 + 0.7 * rnd(i + f.seed)); this.finChips(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55, POISON, 2, 60, 50); } });
  },
  fin_uFlies(g, f, A, u, w, ground) { // 파리 떼: 웅웅 맴도는 검은 점 · 날개 반짝
    if (ground) return; const sw = w.hobj?.[f.hid]; if (!sw) return; f.sx = sw.x; f.sy = sw.y; const a = cl(A / 0.3) * (1 - cl((A - f.max + 0.4) / 0.4));
    ditherShape(g, (k) => blobPts(sw.x, sw.y, 14, 3, k, 0.7), '#1a2010', a * 0.25, 1.4);
    for (let i = 0; i < 24; i++) { const an = A * (6 + rnd(i) * 5) * (i % 2 ? 1 : -1) + i, rx = 4 + rnd(i * 3) * 11, x = sw.x + Math.cos(an) * rx, y = sw.y + Math.sin(an * 1.3) * rx * 0.6;
      g.fillStyle = hexA('#0a0a06', a); g.fillRect(R(x), R(y), 2, 1); g.fillStyle = hexA((A * 30 + i) % 2 < 1 ? '#e8f0d8' : '#6a7a5a', a * 0.85); g.fillRect(R(x), R(y) - 1, 1, 1); }
  },
  fin_uPlagueCloud(g, f, A, u, w, ground) { // 역병 구름이 부풀어 오르다 넓게 터진다
    const sw = ease(cl(A / 0.9)), bk = cl((A - 0.9) / 0.6), a = 1 - bk;
    if (ground) { if (bk > 0) for (let i = 0; i < 8; i++) { const an = f.seed + i * TAU / 8, d = f.r * (0.4 + bk * 0.6); ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55, 18, i, s, 0.45), POISON[1], a * 0.4, 1.4); } return; }
    if (A < 0.9) for (let i = 0; i < 7; i++) { const an = f.seed + i * TAU / 7 + A, d = 18 * sw, x = f.x + Math.cos(an) * d, y = f.y - 14 - 10 * sw + Math.sin(an) * d * 0.5; ditherShape(g, (s) => blobPts(x, y, 10 + 10 * sw, i + 3, s, 0.7), i % 2 ? POISON[1] : POISON[0], 0.7, 1.4); }
    if (A < 0.9) ditherShape(g, (s) => blobPts(f.x, f.y - 18 - 8 * sw, 12 * sw, 9, s, 0.7), POISON[2], 0.5, 1.2);
    if (bk > 0) { this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y - 10, POISON, 30, 220, 60, true); }); for (let i = 0; i < 14; i++) { const an = f.seed + i * TAU / 14, d = 20 + bk * (f.r - 20); ditherShape(g, (s) => blobPts(f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.55, 8 + bk * 6, i, s, 0.6), POISON[1], a * 0.6, 1.4); } }
  },

  // ── 파멸의 낙인 ──
  fin_uDoomSkull(g, f, A, u, w, ground) { // 머리 위 해골이 셋을 센다 (혼불 셋이 하나씩 꺼진다)
    if (ground) return; follow(f, w); if (A > f.at) return; const x = f.x, y = f.y - 30 + Math.sin(A * 4) * 1, left = 3 - Math.floor(A / f.at * 3);
    skull(g, x, y, 1, 0.9 + 0.1 * Math.sin(A * 12), A / f.at > 0.66 ? '#ff4a8a' : CURSE[1]);
    for (let i = 0; i < 3; i++) { const fx = x + (i - 1) * 6, fy = y - 9; if (i < left) wisp(g, fx, fy, 1.6, 1, CURSE, A * 3 + i, false); else FX.px(g, fx, fy, hexA('#3a3040', 0.7), 1); }
    if (Math.floor(A / f.at * 3) !== f.lc) { f.lc = Math.floor(A / f.at * 3); sfx('click', { vol: 0.4, rate: 0.6 + f.lc * 0.15 }); }
  },
  fin_uDoomPop(g, f, A, u, w, ground) { if (ground) { f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 5 + 0.2, 14, i + 20)); for (const c of f.cr) crack(g, c, 1, 1.6, 1 - u, CURSE[1]); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 0.9 }); this.finChips(f.x, f.y - 24, BONE, 10, 110, 30); this.finChips(f.x, f.y - 10, CURSE, 12, 120, 40, true); });
    const k = ease(cl(A / 0.25)); for (const sd of [-1, 1]) bitmap(g, SKULL.map((r) => (sd < 0 ? r.slice(0, 5) + '....' : '....' + r.slice(4))), f.x + sd * k * 8, f.y - 30 + k * 10, 1, 1 - u, BONE, CURSE[2]); },
  fin_uReaper(g, f, A, u, w, ground) { // 사신이 적 뒤에 서서 낫을 들어 내리 벤다
    const e = follow(f, w), p = pl(w), side = f.x >= p.x ? 1 : -1, rx = f.x + side * 16, ry = f.y + 1, a = cl(A / 0.25) * (1 - cl((A - f.max + 0.35) / 0.35));
    if (ground) { ditherShape(g, (s) => blobPts(rx, ry + 2, 12, 5, s, 0.4), '#000000', a * 0.45, 1.3); return; }
    const fs = frames('necromancer', 'idle'), im = fs?.length ? sprite(fs[R(A * 6) % fs.length], 'hue-rotate(-40deg) brightness(0.6) contrast(1.4)', false, side > 0) : null, d = -side;
    const sc = 1.7; if (im) { g.save(); g.globalAlpha = a; g.drawImage(im, R(rx - im.width * sc / 2), R(ry - im.height * sc), R(im.width * sc), R(im.height * sc)); g.restore(); }
    const hy = ry - (im ? im.height * sc * 0.72 : 26); g.fillStyle = hexA('#ff3a6a', a); g.fillRect(R(rx + d * 2) - 2, R(hy), 1, 2); g.fillRect(R(rx + d * 2) + 1, R(hy), 1, 2);
    const sw = ease(cl((A - f.swing + 0.18) / 0.18)), th = -Math.PI / 2 - d * 0.5 + d * 2.7 * sw, vx = Math.cos(th), vy = Math.sin(th), px = rx + d * 5, py = ry - 18; // 낫: 손잡이를 쥔 자리에서 위로 들었다 앞으로 휘두른다
    const tx = px + vx * 22, ty = py + vy * 22, bx = px - vx * 9, by = py - vy * 9; stampLine(g, [[bx, by], [tx, ty]], () => 1.5, ['#0a0806', '#3a2a1c', '#6a5038'], a);
    const ba = th + d * 1.75, bc = th + d * 1.25; FX.outl(g, [[tx, ty], [tx + Math.cos(ba) * 20, ty + Math.sin(ba) * 20], [tx + Math.cos(bc) * 11, ty + Math.sin(bc) * 11 + 2]], ['#14141c', '#8a90a0', '#f0f4ff'], a);
    if (A > f.swing) { this.finOnce(f, 'h', () => { sfx('heavySwing', { vol: 0.9, rate: 0.6 }); this.finChips(f.x, f.y - 10, CURSE, 16, 140, 40, true); });
      const sa = 1 - cl((A - f.swing) / 0.4); cutLine(g, rx + d * 2, f.y - 44, f.x + d * 14, f.y + 4, 6, CURSE, sa, d * 14); }
  },

  // ── 죽음의 안개 ──
  fin_uWither(g, f, A, u, w, ground) { if (ground) return; follow(f, w); for (let i = 0; i < 3; i++) { const q = cl(A / f.max - i * 0.15); if (q <= 0 || q >= 1) continue; FX.px(g, f.x + (i - 1) * 4 + Math.sin(A * 8 + i) * 2, f.y - 6 - q * 16, hexA(i % 2 ? CURSE[1] : '#1a1020', 1 - q), 2); } },
  fin_uFogWraiths(g, f, A, u, w, ground) { // 망령 둘이 안개 속을 돈다
    if (ground) return; const a = cl(A / 0.5) * (1 - cl((A - f.max + 0.5) / 0.5));
    for (let i = 0; i < 2; i++) { const an = f.a0 + A * 1.6 + i * Math.PI, x = f.x + Math.cos(an) * f.r, y = f.y + Math.sin(an) * f.r * 0.7 - 10, dx = -Math.sin(an);
      for (let j = 4; j >= 1; j--) { const ba = an - j * 0.14; FX.px(g, f.x + Math.cos(ba) * f.r, f.y + Math.sin(ba) * f.r * 0.7 - 8, hexA(SOUL[1], a * 0.4 * (1 - j / 5)), 2); }
      wisp(g, x, y, 4, a * 0.9, SOUL, A * 2 + i, true, dx > 0 ? -0.6 : 0.6); }
  },
  fin_uShroud(g, f, A, u, w, ground) { // 안개가 한 점으로 빨려 들어 해골 얼굴로 터진다
    const k = ease(cl(A / 0.6)), bk = cl((A - 0.6) / 0.6);
    if (ground) { if (A < 0.6) ditherShape(g, (s) => blobPts(f.x, f.y, f.r * (1 - k * 0.85), 7, s, 0.6), '#140a1c', 0.6, 1.4); else { f.cr ||= Array.from({ length: 8 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 8, 30, i + 60)); for (const c of f.cr) crack(g, c, ease(bk * 2), 2, 1 - bk, CURSE[1]); } return; }
    if (A < 0.6) { for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + A, d = f.r * (1 - k) * (0.6 + rnd(i) * 0.4); FX.px(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6, hexA(i % 2 ? CURSE[1] : '#2a1838', 0.8), 2); } return; }
    this.finOnce(f, 'b', () => { sfx('death', { vol: 0.7, rate: 0.6 }); sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 20, CURSE, 24, 180, 60, true); });
    const s = R(2 + bk * 2), a = 1 - cl((bk - 0.5) / 0.5); skull(g, f.x, f.y - 26 - bk * 6, s, a, CURSE[2], 1 + bk * 3);
    for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3, d0 = 18 + bk * 30; FX.dLine(g, f.x + Math.cos(an) * d0, f.y - 20 + Math.sin(an) * d0 * 0.6, f.x + Math.cos(an) * (d0 + 10), f.y - 20 + Math.sin(an) * (d0 + 10) * 0.6, CURSE[1], 1, a * 0.8, CURSE[2]); }
  },

  // ── 뼈 창 ──
  fin_uBoneSpike(g, f, A, u, w, ground) { const k = ease(cl(A / 0.12)), sink = cl((A - f.max + 0.3) / 0.3), h = 14 * k * (1 - sink);
    if (ground) { f.cr ||= [0, 1, 2].map((i) => crackPts(f.x, f.y, i * 2.1 + 0.4, 7, i + f.x)); for (const c of f.cr) crack(g, c, k, 1.3, 1 - sink); return; }
    if (h < 1) return; this.finOnce(f, 's', () => { sfx('crack', { vol: 0.25, rate: 1.6 }); this.finChips(f.x, f.y, EARTH, 3, 40, 30); }); g.save(); g.beginPath(); g.rect(f.x - 20, f.y - 30, 40, 31); g.clip(); boneSpike(g, f.x, f.y + 1, h, f.lean, 1); g.restore(); },
  fin_uSpearStuck(g, f, A, u, w, ground) { // 끝에 박힌 창 (떨리다 터진다)
    if (ground) { f.cr ||= [0, 1, 2, 3].map((i) => crackPts(f.x, f.y, i * TAU / 4 + 0.5, 9, i + 11)); for (const c of f.cr) crack(g, c, 1, 1.3, 1 - cl((A - 1.1) / 0.3)); return; }
    if (A > 1.1) return; const sh = A > 0.7 ? Math.sin(A * 80) * 1 : 0, c = Math.cos(f.a), s = Math.sin(f.a), L = f.big ? 30 : 18;
    stampLine(g, [[f.x - c * L + sh, f.y - L * 0.7 + sh], [f.x, f.y]], (q) => (f.big ? 3 : 2) * (1 - q * 0.3), BONE, 1);
  },
  fin_uRibCage(g, f, A, u, w, ground) { // 갈비뼈가 솟아 가둔다 (뒤쪽은 몸 뒤)
    follow(f, w); const k = ease(cl(A / 0.2)), a = 1 - cl((A - f.max + 0.35) / 0.35);
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, back = Math.sin(an) < 0; if (back !== ground) continue; const x = f.x + Math.cos(an) * 12, y = f.y + Math.sin(an) * 7 + 2; rib(g, x, y, 19, -Math.cos(an) > 0 ? 1 : -1, a, k, 2.0, 1.8); }
    if (!ground) this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1.1 }); this.finChips(f.x, f.y, BONE, 8, 70, 40); });
  },
  fin_uRib(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.15)), a = 1 - cl((A - f.max + 0.4) / 0.4); g.save(); g.beginPath(); g.rect(f.x - 20, f.y - 40, 40, 41); g.clip(); rib(g, f.x, f.y + 1, 20, f.side * (Math.abs(Math.cos(f.a)) > 0.5 ? 1 : 0.6), a, k, 1.5, 2.2); g.restore(); this.finOnce(f, 's', () => this.finChips(f.x, f.y, EARTH, 3, 40, 30)); },

  // ── 해골 ──
  fin_uGraveRise(g, f, A, u, w, ground) { // 해골이 땅을 깨고 솟는다
    if (ground) { f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y + 3, i * TAU / 5, 12, i + f.x * 0.1)); for (const c of f.cr) crack(g, c, ease(cl(A / 0.15)), 1.6, 1 - u); ditherShape(g, (s) => blobPts(f.x, f.y + 3, 9, 2, s, 0.4), EARTH[0], (1 - u) * 0.6, 1.3); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 0.9 }); this.finChips(f.x, f.y, EARTH, 12, 90, 70); this.finChips(f.x, f.y - 4, BONE, 4, 60, 50); });
  },
  fin_uBoneBurst(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1.2 }); this.finChips(f.x, f.y - 6, BONE, 16, 130, 70); });
    const k = cl(A / 0.6), x = f.x + k * 14, y = f.y - 10 - Math.abs(Math.sin(k * Math.PI * 2)) * 10 * (1 - k) + k * 8; skull(g, x, y, 1, 1 - cl((A - 0.45) / 0.25), '#0a0a10', -1); },
  fin_uArcher(g, f, A, u, w, ground) { // 해골 궁수: 뒤에서 뼈 화살을 쏜다
    if (ground) return; const A2 = w.hobj?.[f.hid]; if (!A2) return; const a = cl(A / 0.4) * (1 - cl((A - f.max + 0.5) / 0.5)), flip = A2.dir < 0;
    const im = skelImg('idle', R(A * 6), '', flip); if (im) { g.save(); g.globalAlpha = a; g.drawImage(im, R(A2.x - im.width / 2), R(A2.y + 6 - im.height)); g.restore(); }
    const bx = A2.x + A2.dir * 5, by = A2.y - 2, pull = A2.drawT > 0 ? 3 : 0; g.fillStyle = hexA('#5a3c22', a);
    for (let i = -5; i <= 5; i++) g.fillRect(R(bx + A2.dir * (1.8 - (i * i) / 14)), R(by + i), 1, 1);
    g.fillStyle = hexA('#e8e0d0', a * 0.9); for (let i = -5; i <= 5; i++) g.fillRect(R(bx - A2.dir * pull * (1 - Math.abs(i) / 5)), R(by + i), 1, 1);
  },
  fin_uBoneArrow(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x2 = e.x; f.y2 = e.y - 6; } const k = cl(A / f.ft), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (k < 1) { const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k); stampLine(g, [[x - Math.cos(an) * 9, y - Math.sin(an) * 9], [x, y]], () => 1, BONE, 1); FX.px(g, x - Math.cos(an) * 10, y - Math.sin(an) * 10, hexA(SOUL[1], 0.8), 2); if (!f.sh) { f.sh = 1; sfx('shoot', { vol: 0.3, rate: 1.4 }); } return; }
    this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, BONE, 5, 60, 20)); },
  fin_uLegion(g, f, A, u, w, ground) { // 해골 군단이 무덤에서 솟아 줄지어 돌격한다
    const c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, flip = c < 0, a = 1 - cl((A - 1.0) / 0.4);
    if (ground) { for (let i = -2; i <= 2; i++) { const x = f.x - c * 14 + nx * i * 14, y = f.y - s * 10 + ny * i * 11; ditherShape(g, (k) => blobPts(x, y + 3, 7, i + 4, k * ease(cl(A / 0.2)), 0.4), EARTH[0], a * 0.7, 1.3); } return; }
    this.finOnce(f, 's', () => { sfx('step', { vol: 0.8, rate: 0.6 }); sfx('dash', { vol: 0.6, rate: 0.7 }); });
    const im = skelImg('run', R(A * 14), SOULF, flip); if (!im) return;
    for (let row = 0; row < 2; row++) for (let i = -2; i <= 2; i++) { const st = 0.3 + row * 0.06 + Math.abs(i) * 0.03, k = ease(cl((A - st) / 0.55)), rise = cl((A - 0.05 - row * 0.04) / 0.2);
      if (rise <= 0) continue; const d = f.len * k - row * 14, x = f.x + c * d + nx * i * 14, y = f.y + s * d * 0.8 + ny * i * 11;
      g.save(); g.globalAlpha = a * 0.75; g.beginPath(); g.rect(x - 20, y - 40, 40, 40 + 1); g.clip(); g.drawImage(im, R(x - im.width / 2), R(y - im.height * rise + 1)); g.restore();
      if (k > 0 && k < 1 && Math.random() < 0.3) this.parts.push({ x, y, vx: -c * 20, vy: -10, t: 0.4, max: 0.4, color: EARTH[2], g: 60, size: 1 }); }
  },

  // ── 영혼 흡수 ──
  fin_uLeech(g, f, A, u, w, ground) { // 들러붙은 혼이 빨아 올린 생기를 실에 실어 보낸다
    if (ground) return; follow(f, w); const p = pl(w), a = cl(A / 0.2) * (1 - cl((A - f.max + 0.3) / 0.3));
    wisp(g, f.x + 5, f.y - 14, 2.4, a, SOUL, A * 3, true, 0.4);
    const ph = (A % 0.5) / 0.5; for (let i = 0; i < 10; i++) { const q = i / 10, x = lerp(f.x + 5, p.x, q), y = lerp(f.y - 12, p.y - 10, q) - Math.sin(Math.PI * q) * 12; FX.px(g, x, y, hexA(SOUL[1], a * 0.35), 1); }
    const q = ph, bx = lerp(f.x + 5, p.x, q), by = lerp(f.y - 12, p.y - 10, q) - Math.sin(Math.PI * q) * 12; FX.px(g, bx, by, hexA(SOUL[2], a), 2);
  },
  fin_uSoulChain(g, f, A, u, w, ground) { if (ground) return; const a = 1 - u, e1 = enemyAt(w, f.id), e2 = enemyAt(w, f.id2), x1 = e1?.x ?? f.x, y1 = (e1?.y ?? f.y) - 8, x2 = e2?.x ?? f.x2, y2 = (e2?.y ?? f.y2) - 8;
    ditherShape(g, (s) => { const o = []; for (let i = 0; i <= 8; i++) { const q = i / 8; o.push([lerp(x1, x2, q), lerp(y1, y2, q) - Math.sin(Math.PI * q) * 8 + (i % 2 ? 1.5 : -1.5) * s]); } return o.concat(o.slice().reverse().map(([x, y]) => [x, y + 2 * s])); }, SOUL[1], a, 1.6);
    const k = cl(A / 0.5); wisp(g, lerp(x2, x1, k), lerp(y2, y1, k) - Math.sin(Math.PI * k) * 8, 2, a, SOUL, A, false); },
  fin_uBite(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const ph = (A % 0.1) / 0.1, open = A < 0.32 ? (ph < 0.5 ? ph * 2 : 2 - ph * 2) : 0, a = 1 - cl((A - 0.35) / 0.15);
    bitmap(g, SKULL, f.x, f.y - 14 - open * 4, 2, a, BONE, SOUL[2]); bitmap(g, JAW, f.x, f.y - 2 + open * 4, 2, a, BONE);
    if (ph < 0.15 && A < 0.32) this.finOnce(f, 'b' + Math.floor(A / 0.1), () => { sfx('hit', { vol: 0.4, rate: 1.3 }); this.finChips(f.x, f.y - 8, SOUL, 5, 70, 20, true); }); },
  fin_uSoulReturn(g, f, A, u, w, ground) { if (ground) return; const p = pl(w), k = cl(A / f.ft), x = lerp(f.x, p.x, k), y = lerp(f.y, p.y - 6, k);
    if (f.maw) skull(g, x, y - 4, 2, 1, SOUL[2], Math.abs(Math.sin(A * 16)) * 2); else wisp(g, x, y + 3, 3.2, 1, SOUL, A * 2, true);
    if (Math.random() < 0.5) this.parts.push({ x, y, vx: 0, vy: -10, t: 0.35, max: 0.35, color: SOUL[1], g: -8, size: 1, glow: true }); },

  // ── 시체 ──
  fin_uCorpsePop(g, f, A, u, w, ground) { // 시체처럼 터진다: 살점 · 뼈 · 보라 김
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 14, f.x, s * ease(cl(A / 0.2)), 0.45), POOLC.corpse[0], (1 - u) * 0.6, 1.3); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.1 }); this.finChips(f.x, f.y - 8, FLESH, 10, 120, 60); this.finChips(f.x, f.y - 8, BONE, 6, 100, 60); });
    const k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.25) / 0.45); ditherShape(g, (s) => blobPts(f.x, f.y - 10 - k * 6, 8 + k * 12, f.y, s, 0.8), POOLC.corpse[1], a * 0.75, 1.4);
  },
  fin_uQuake(g, f, A, u, w, ground) { if (!ground) { this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, EARTH, 20, 150, 80); }); return; }
    f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y + 3, i * TAU / 7 + f.seed, f.r * (0.3 + rnd(i + f.seed) * 0.25), i + 70)); for (const c of f.cr) crack(g, c, ease(cl(A / 0.2)), 1.6, 1 - cl((A - f.max + 0.5) / 0.5)); },
  fin_uRotAura(g, f, A, u, w, ground) { if (ground) return; const al = allyAt(w, f.aid); if (!al) { f.t = 0; return; }
    if (Math.random() < 0.35) this.parts.push({ x: al.x + (Math.random() - 0.5) * 30, y: al.y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 8, vy: -10 - Math.random() * 10, t: 1, max: 1, color: Math.random() < 0.3 ? POISON[2] : POISON[1], g: -4, size: 1, glow: true });
    for (let i = 0; i < 6; i++) { const an = A * (5 + i) + i, x = al.x + Math.cos(an) * (10 + i), y = al.y - 22 + Math.sin(an * 1.4) * 5; g.fillStyle = '#0e0e08'; g.fillRect(R(x), R(y), 1, 1); } },
  fin_uFlesh(g, f, A, u, w, ground) { // 썩은 살덩이가 날아가 철퍼덕
    const k = cl(A / f.ft), a = 1 - cl((A - f.max + 0.5) / 0.5);
    if (ground) { if (k >= 1) { ditherShape(g, (s) => blobPts(f.x2, f.y2, 18, 3, s * ease(cl((A - f.ft) / 0.15)), 0.5), POISON[0], a * 0.7, 1.3); ditherShape(g, (s) => blobPts(f.x2, f.y2, 12, 6, s, 0.5), FLESH[0], a * 0.5, 1.3); } else FX.px(g, lerp(f.x, f.x2, k), lerp(f.y + 18, f.y2, k), hexA('#000000', 0.3), 3); return; }
    if (k < 1) { const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 40; FX.outl(g, blobPts(x, y, 5, A * 30 | 0, 1, 0.8), FLESH, 1); FX.px(g, x + 1, y - 1, hexA(POISON[2], 0.8), 1); return; }
    this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.3 }); this.finChips(f.x2, f.y2, FLESH, 10, 100, 50); this.finChips(f.x2, f.y2, POISON, 8, 80, 40); });
  },
  fin_uCleaver(g, f, A, u, w, ground) { // 하늘에서 거대한 식칼이 내리꽂혀 땅을 가른다
    const at = 0.45, k = cl(A / at), sc = f.big ? 2 : 1.5, a = 1 - cl((A - f.max + 0.4) / 0.4), tl = (f.x % 2 ? 1 : -1) * 0.38;
    if (ground) { if (A < at) ditherShape(g, (s) => blobPts(f.x, f.y + 2, 10 + 10 * k, 1, s, 0.35), '#000000', 0.25 + 0.25 * k, 1.3);
      else { f.cr ||= [-1, 1].map((d, i) => crackPts(f.x, f.y + 2, d > 0 ? 0 : Math.PI, f.big ? 46 : 34, i + 80)).concat([0, 1, 2].map((i) => crackPts(f.x, f.y + 2, 1 + i * 0.6, 14, i + 85))); for (const c of f.cr) crack(g, c, ease(cl((A - at) / 0.15)), 2.4, a); } return; }
    const im = sprite('weapon_saw_sword', 'sepia(0.55) brightness(0.8) saturate(1.3)'); if (!im) return; const H2 = im.height * sc, W2 = im.width * sc, y = lerp(f.y - 140, f.y + 4, k * k);
    g.save(); g.globalAlpha = a; g.beginPath(); g.rect(f.x - 60, f.y - 200, 120, 204); g.clip(); g.translate(R(f.x - Math.sin(tl) * (f.y - y)), R(y)); g.rotate(Math.PI + tl); g.drawImage(im, -W2 / 2, -H2 * 0.18, W2, H2); g.restore();
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); sfx('crack', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y, EARTH, 24, 170, 90); this.finChips(f.x, f.y, STONE, 10, 140, 70); });
  },

  // ── 붙잡는 망령 ──
  fin_uHandRow(g, f, A, u, w, ground) { // 끌려가는 길을 따라 그림자 손이 줄줄이 솟는다
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.max(2, Math.floor(L / 16)), a = 1 - cl((A - f.max + 0.35) / 0.35);
    for (let i = 0; i <= n; i++) { const q = i / n, x = lerp(f.x, f.x2, q) + (i % 2 ? 5 : -5), y = lerp(f.y, f.y2, q), st = q * 0.4, k = ease(cl((A - st) / 0.12)); if (k <= 0) continue;
      if (ground) { ditherShape(g, (s) => blobPts(x, y + 2, 5, i, s * k, 0.4), SHADOW[0], a * 0.7, 1.3); continue; }
      const open = 1 - cl((A - st - 0.15) / 0.15); g.save(); g.beginPath(); g.rect(x - 15, y - 30, 30, 32); g.clip(); boneHand(g, x, y + 2, 16 * k, open, a, SHADOW, i % 2 ? 0.4 : -0.4); g.restore(); }
  },
  fin_uClaw(g, f, A, u, w, ground) { if (ground) return; follow(f, w); this.finOnce(f, 's', () => { sfx('swing', { vol: 0.5, rate: 1.3 }); this.finChips(f.x, f.y - 8, SHADOW, 8, 90, 30, true); });
    const k = cl(A / 0.15), a = 1 - cl((A - 0.25) / 0.4); for (let i = 0; i < 3; i++) { const o = (i - 1) * 5; cutLine(g, f.x - 10 + o, f.y - 22, lerp(f.x - 10 + o, f.x + 8 + o, k), lerp(f.y - 22, f.y + 2, k), 2.2, CURSE, a, 3); } },
  fin_uCrush(g, f, A, u, w, ground) { // 거대한 손이 솟아 쥐어 터뜨린다
    follow(f, w); const k = ease(cl(A / 0.15)), open = 1 - cl((A - 0.15) / 0.12), a = 1 - cl((A - 0.45) / 0.25);
    if (ground) { f.cr ||= Array.from({ length: 6 }, (_, i) => crackPts(f.x, f.y + 3, i * TAU / 6, 16, i + 90)); for (const c of f.cr) crack(g, c, k, 2, a, CURSE[1]); return; }
    g.save(); g.beginPath(); g.rect(f.x - 40, f.y - 70, 80, 73); g.clip(); boneHand(g, f.x, f.y + 3, 44 * k, open, a, SHADOW, 0); g.restore();
    if (open <= 0) this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y - 20, CURSE, 18, 150, 40, true); });
  },

  // ── 죽음의 파동 ──
  fin_uSkullWave(g, f, A, u, w, ground) { // 해골 얼굴이 실린 파도 (뒤쪽 반은 몸 뒤)
    const k = ease(cl(A / 0.5)), a = 1 - cl((A - 0.4) / 0.4);
    for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, back = Math.sin(an) < 0; if (back !== ground) continue; const d = 10 + (f.r - 10) * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.62 - 6;
      for (let j = 1; j <= 3; j++) { const dd = Math.max(0, d - j * 7); FX.px(g, f.x + Math.cos(an) * dd, f.y + Math.sin(an) * dd * 0.62 - 6, hexA(SOUL[1], a * 0.5 / j), 2); }
      skull(g, x, y, 1, a, SOUL[2], 1); }
    if (!ground) this.finOnce(f, 's', () => sfx('death', { vol: 0.4, rate: 1.2 }));
  },
  fin_uEbb(g, f, A, u, w, ground) { // 어둠이 밖에서 밀려 들어와 한 점에서 터진다
    const p = pl(w), cx = p.x, cy = p.y;
    if (A < 0.9) return; const k = ease(cl((A - 0.9) / 0.55)), bk = cl((A - 1.45) / 0.45);
    if (ground) { if (bk <= 0) for (let i = 0; i < 18; i++) { const an = f.seed + i * TAU / 18 + (rnd(i) - 0.5) * 0.3, kk = ease(cl((A - 0.9 - rnd(i * 3) * 0.15) / 0.45)), d1 = (f.r * (0.7 + rnd(i * 5) * 0.4)) * (1 - kk) + 6, d2 = d1 + (18 + rnd(i * 7) * 30) * (1 - kk * 0.5), wb = 2 + rnd(i) * 3, cv = (rnd(i * 11) - 0.5) * 0.5;
        ditherShape(g, (s) => { const o = []; for (let j = 0; j <= 5; j++) { const q = j / 5, dd = lerp(d2, d1, q), aa = an + cv * Math.sin(Math.PI * q), ww = wb * s * (1 - q * 0.85); o.push([cx + Math.cos(aa) * dd - Math.sin(aa) * ww, cy + Math.sin(aa) * dd * 0.6 + Math.cos(aa) * ww * 0.6]); } for (let j = 5; j >= 0; j--) { const q = j / 5, dd = lerp(d2, d1, q), aa = an + cv * Math.sin(Math.PI * q), ww = wb * s * (1 - q * 0.85); o.push([cx + Math.cos(aa) * dd + Math.sin(aa) * ww, cy + Math.sin(aa) * dd * 0.6 - Math.cos(aa) * ww * 0.6]); } return o; }, i % 3 ? '#120a1a' : SHADOW[1], 0.85, 1.4); }
      else { f.cr ||= Array.from({ length: 10 }, (_, i) => crackPts(cx, cy + 2, i * TAU / 10 + f.seed, 26 + rnd(i) * 14, i + 100)); for (const c of f.cr) crack(g, c, ease(cl(bk * 3)), 2.2, 1 - bk, CURSE[1]); } return; }
    if (bk > 0) { this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.55 }); this.finChips(cx, cy - 8, CURSE, 26, 200, 70, true); this.finChips(cx, cy - 8, SOUL, 12, 160, 50, true); });
      for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, d = 10 + bk * 50; wisp(g, cx + Math.cos(an) * d, cy - 6 + Math.sin(an) * d * 0.6, 2.4, 1 - bk, i % 2 ? CURSE : SOUL, A + i, false); } }
    else this.finOnce(f, 's', () => sfx('cast', { vol: 0.7, rate: 0.5 }));
  },

  // ── 리치 군주 ──
  fin_uDescent(g, f, A, u, w, ground) { if (ground) { f.cr ||= Array.from({ length: 8 }, (_, i) => crackPts(f.x, f.y + 3, i * TAU / 8 + f.seed, 22 + rnd(i) * 10, i + 110)); for (const c of f.cr) crack(g, c, ease(cl(A / 0.15)), 2, 1 - u, SOUL[1]); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y, BONE, 10, 120, 70); });
    const k = ease(cl(A / 0.5)), a = 1 - cl((A - 0.4) / 0.6); for (let i = 0; i < 10; i++) { const an = f.seed + i * TAU / 10, d = 8 + k * 46; wisp(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6 - k * 10, 2.8, a, SOUL, A + i, true); } },
  fin_uCrown(g, f, A, u, w, ground) { // 망자의 부름: 리치 둘레에서 초록 혼의 불티가 땅에서 피어오른다
    if (ground) return; const al = allyAt(w, f.aid); if (!al) { f.t = 0; return; }
    if (Math.random() < 0.25) { const an = Math.random() * TAU, d = 8 + Math.random() * 10; this.parts.push({ x: al.x + Math.cos(an) * d, y: al.y + Math.sin(an) * d * 0.5, vx: 0, vy: -16 - Math.random() * 10, t: 0.8, max: 0.8, color: Math.random() < 0.3 ? SOUL[2] : SOUL[1], g: -6, size: 1, glow: true }); }
  },
  fin_uSkullMark(g, f, A, u, w, ground) { // 해골 낙인이 적 위로 떨어져 터진다
    follow(f, w); const k = cl(A / f.at);
    if (ground) { if (k < 1) glyph(g, f.x, f.y + 2, f.id, CURSE[1], 0.4 + 0.5 * k, 2); else { f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 5, 12, i + f.id)); for (const c of f.cr) crack(g, c, 1, 1.5, 1 - cl((A - f.at) / 0.6), CURSE[1]); } return; }
    if (k < 1) { const y = lerp(f.y - 60, f.y - 12, k * k); skull(g, f.x, y, 2, 0.6 + 0.4 * k, CURSE[2], 0); FX.px(g, f.x, y - 12, hexA(CURSE[1], 0.5), 2); return; }
    this.finOnce(f, 'h', () => { sfx('crack', { vol: 0.6, rate: 0.9 }); this.finChips(f.x, f.y - 10, BONE, 10, 110, 40); this.finChips(f.x, f.y - 10, CURSE, 10, 110, 40, true); });
  },

  // ── 전염 ──
  fin_uRot(g, f, A, u, w, ground) { if (ground) return; follow(f, w); for (let i = 0; i < 3; i++) { const ph = cl(A / f.max - i * 0.12); if (ph <= 0 || ph >= 1) continue; const x = f.x + (rnd(i + f.id) - 0.5) * 10, y = f.y - 4 - ph * 10; g.fillStyle = hexA(i % 2 ? CURSE[2] : POISON[1], 1 - ph); g.fillRect(R(x) - 1, R(y), 1, 1); g.fillRect(R(x) + 1, R(y), 1, 1); g.fillRect(R(x), R(y) - 1, 1, 1); } },
  fin_uCurseBurst(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.6, rate: 0.7 }); this.finChips(f.x, f.y - 8, CURSE, 18, 140, 50, true); });
    const k = ease(cl(A / 0.4)); for (let i = 0; i < 8; i++) { const an = i * TAU / 8, d = 6 + k * 40; glyph(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6, i, CURSE[2], 1 - u, 2); } },
  fin_uLeap(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.12)), a = 1 - cl((A - 0.15) / 0.3), s = Math.min(8, f.size * 0.7);
    for (let j = 0; j < 6; j++) { const q = Math.max(0, k - j * 0.12); const [x, y] = arcAt(f.x, f.y, f.x2, f.y2, q, 1, 14); FX.px(g, x, y, hexA(CURSE[1], a * (0.6 - j * 0.08)), 2); }
    const [x, y] = arcAt(f.x, f.y, f.x2, f.y2, k, 1, 14); wisp(g, x, y + s * 0.6, s, a + 0.2, CURSE, A * 3, s >= 3);
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('reaction', { vol: 0.35, rate: 1.4 - f.size * 0.03 }); this.finChips(f.x2, f.y2, CURSE, 6 + f.size, 90, 30, true); }); },

  // ── 응보 ──
  fin_uThornBrand(g, f, A, u, w, ground) { // 가시 낙인이 맥박치다 가시로 터진다
    if (ground) return; follow(f, w); const x = f.x, y = f.y - 10;
    if (A < f.at) { const pulse = 0.6 + 0.4 * Math.sin(A * 8); for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.785; for (let j = 1; j <= 4; j++) FX.px(g, x + Math.cos(an) * j, y + Math.sin(an) * j, hexA(j === 4 ? CURSE[2] : CURSE[1], pulse), 1); } return; }
    this.finOnce(f, 'b', () => { sfx('crack', { vol: 0.4, rate: 1.5 }); this.finChips(x, y, CURSE, 8, 90, 20, true); });
    const k = ease(cl((A - f.at) / 0.15)), a = 1 - cl((A - f.at - 0.15) / 0.3); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2; FX.shard(g, x + Math.cos(an) * 3, y + Math.sin(an) * 2, an, 4 + k * 8, 1.3, CURSE, a); }
  },
  fin_uBind(g, f, A, u, w, ground) { // 땅의 말뚝에서 사슬이 뻗어 적을 묶는다
    follow(f, w); const k = ease(cl(A / 0.15)), a = 1 - cl((A - f.max + 0.3) / 0.3);
    for (let i = 0; i < 3; i++) { const an = i * TAU / 3 + 0.5, px = f.x + Math.cos(an) * 22, py = f.y + Math.sin(an) * 13 + 2;
      if (ground) { g.fillStyle = hexA(STONE[0], a); g.fillRect(R(px) - 1, R(py) - 3, 3, 4); g.fillStyle = hexA(STONE[2], a); g.fillRect(R(px), R(py) - 3, 1, 1); continue; }
      chain(g, px, py - 2, lerp(px, f.x, k), lerp(py - 2, f.y - 6, k), a, STONE, 1); }
    if (!ground) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.5, rate: 0.7 }));
  },
  fin_uEye(g, f, A, u, w, ground) { // 심판의 눈 (위아래 눈꺼풀이 열리고 · 눈동자가 표적을 본다)
    if (ground) return; const op = ease(cl(A / 0.35)) * (1 - cl((A - f.max + 0.3) / 0.3)), W = 14, Hh = 6 * op;
    const lid = (s) => { const o = []; for (let i = 0; i <= 10; i++) { const q = i / 10 * 2 - 1; o.push([f.x + q * W * s, f.y - (1 - q * q) * Hh * s]); } for (let i = 10; i >= 0; i--) { const q = i / 10 * 2 - 1; o.push([f.x + q * W * s, f.y + (1 - q * q) * Hh * s]); } return o; };
    ditherShape(g, (s) => lid(s * 1.25), CURSE[0], 0.7, 1.4); if (Hh < 1) return; FX.outl(g, lid(1), ['#1e0a2a', '#e8d8f0', '#ffffff'], 1, false);
    const p = w.enemies.find((e) => !e.dead && Math.hypot(e.x - f.x, e.y - f.y) < 160), dx = p ? cl01((p.x - f.x) / 60) : 0, dy = p ? cl01((p.y - f.y) / 60) : 0;
    const ix = f.x + dx * 5, iy = f.y + dy * Hh * 0.4; ditherShape(g, (s) => blobPts(ix, iy, 4 * s, 2, 1, 1), CURSE[1], 1, 1.1); FX.px(g, ix, iy, '#14061e', 2); FX.px(g, ix - 1, iy - 2, '#ffffff', 1);
    this.finOnce(f, 's', () => sfx('cast', { vol: 0.5, rate: 0.6 }));
  },
  fin_uEyeBeam(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x2 = e.x; f.y2 = e.y - 6; } const a = 1 - u; FX.dLine(g, f.x, f.y, f.x2, f.y2, CURSE[1], 1.6, a, CURSE[2]); FX.glint(g, f.x2, f.y2, 6 * a, CURSE[2]); this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.35, rate: 1.7 }); this.finChips(f.x2, f.y2, CURSE, 5, 70, 20, true); }); },
  fin_uMirrors(g, f, A, u, w, ground) { // 거울 여섯 사이를 빛이 별 모양으로 튄다
    const M = f.pts, rise = ease(cl(A / 0.3)), a = 1 - cl((A - f.max + 0.4) / 0.4), order = [0, 2, 4, 1, 3, 5, 0];
    if (ground) { for (const [x, y] of M) ditherShape(g, (s) => blobPts(x, y + 2, 6, x, s, 0.4), '#000000', 0.3 * a, 1.3); return; }
    for (const [x, y] of M) { const h = 18 * rise; FX.outl(g, [[x, y + 1], [x - 4, y - h * 0.4], [x, y - h], [x + 4, y - h * 0.4]], GLASS, a); FX.px(g, x - 1, y - h * 0.6, hexA('#ffffff', a), 1); }
    for (let i = 0; i < 6; i++) { const st = 0.6 + i * 0.16; if (A < st) break; const [ax, ay] = M[order[i]], [bx, by] = M[order[i + 1]], k = cl((A - st) / 0.1), ta = a * (1 - cl((A - st - 0.1) / 0.3));
      const hx = lerp(ax, bx, k), hy = lerp(ay, by, k) - 8, k0 = Math.max(0, k - 0.35); if (ta > 0) ditherShape(g, (s) => { const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 1.6 * s, ny = dx / l * 1.6 * s, sx = lerp(ax, bx, k0), sy = lerp(ay, by, k0) - 8; return [[sx, sy], [hx + nx, hy + ny], [hx + dx / l * 3, hy + dy / l * 3], [hx - nx, hy - ny]]; }, CURSE[1], ta, 1.5);
      if (k < 1) FX.glint(g, hx, hy, 4, '#ffffff'); else this.finOnce(f, 'l' + i, () => { sfx('reaction', { vol: 0.3, rate: 1.5 + i * 0.08 }); this.finChips(bx, by - 8, GLASS, 5, 70, 20, true); }); }
    if (A > 1.65) this.finOnce(f, 'e', () => { sfx('hitHeavy', { vol: 0.7, rate: 1.1 }); this.finChips(f.x, f.y - 8, GLASS, 20, 160, 50, true); });
  },
};
const cl01 = (v) => Math.max(-1, Math.min(1, v));

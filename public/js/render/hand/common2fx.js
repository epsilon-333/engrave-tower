// 누구나 쓰는 스킬 둘째 묶음 그림 (sim/hand/common2.js 의 사건 { t: 'fin', s: 'cB…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 뼈 손 · 뼈 창 · 납골 더미 · 뼈 종 · 망령 · 부적 · 쇠 추 · 얼음 줄 · 돌판 · 땅 금 · 주먹 · 그림자 분신 · 바람 칼 · 공허의 틈 · 귀신 칼 · 피 (빛기둥 · 맨 고리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { RACE_ART } from '../../data/art.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const BONE = ['#2a2216', '#c8bc9a', '#f6eed6'], STONE = ['#141218', '#62606c', '#a6a4b2'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], DUST = ['#3a2c1e', '#8a7458', '#c8b090'];
const CURSE = ['#1e0a2a', '#8a3ac8', '#e8b8ff'], GHOST = ['#1a1430', '#a898d0', '#f0eaff'], ICE = ['#0e2438', '#7ac8f0', '#eaf8ff'], ROPE = ['#1e140a', '#7a5a34', '#b89868'];
const WIND = ['#1a3a44', '#bfe6ee', '#ffffff'], VOID = ['#06020c', '#3a1a5a', '#b080ff'], STEEL = ['#16161e', '#8a90a0', '#eef2ff'], BLOOD = ['#2a0606', '#a01818', '#f06050'];
const SHADOW = ['#07050b', '#2e2238', '#8a6aa8'], INK = ['#040308', '#1c1424', '#5a4470'], PAPER = ['#3a2a12', '#e8d8a8', '#fff8e0'], FIRE = ['#5a1a06', '#f08a20', '#fff0a0'];
const SHADEF = 'brightness(0.22) sepia(1) hue-rotate(225deg) saturate(2.4)', BLOODF = 'brightness(0.45) sepia(1) hue-rotate(-40deg) saturate(5)';
const follow = (f, w, key = 'id') => { if (f.x == null) { f.x = f.x2; f.y = f.y2; } const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const allyAt = (w, id) => w.allies.find((a) => a.id === id && a.t > 0);
const fade = (A, f, d = 0.35) => 1 - cl((A - f.max + d) / d);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const raceImg = (w, kind, i, tint, flip) => { const base = RACE_ART[w.b.race]?.base, fs = base ? frames(base, kind) : null; if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
const puff = (r, x, y, P, n = 4, up = 18, sp = 20) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * sp, vy: -up * (0.5 + Math.random()), t: 0.7, max: 0.7, color: P[1 + (i % 2)], g: -6, size: 1 }); };

// 땅의 금 (끝으로 갈수록 가늘게)
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 곧은 길을 따라 들쭉날쭉한 금
function linePts(x1, y1, x2, y2, seed, jag = 3) { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, R(L / 6)), nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1), o = []; for (let i = 0; i <= n; i++) { const q = i / n, j = (i && i < n) ? (rnd(seed + i) - 0.5) * jag * 2 : 0; o.push([lerp(x1, x2, q) + nx * j, lerp(y1, y2, q) + ny * j]); } return o; }
// 해골 (o 테 · b 몸 · h 빛 · e 눈)
const SKULL = ['..ooooo..', '.obbbbho.', 'obbbbbbho', 'obeebeebo', 'obeebeebo', '.obbobbo.', '..obbbo..', '..ohoho..'];
const JAW = ['..obobo..', '..obbbo..', '...ooo...'];
function bitmap(g, rows, x, y, s, a, P, eye = '#0a0a10') { const W = rows[0].length, Hh = rows.length, x0 = R(x - W * s / 2), y0 = R(y - Hh * s / 2); for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = hexA(c === 'o' ? P[0] : c === 'b' ? P[1] : c === 'h' ? P[2] : eye, a); g.fillRect(x0 + i * s, y0 + j * s, s, s); } }
const skull = (g, x, y, s, a, eye, jaw = 0, P = BONE) => { bitmap(g, SKULL, x, y, s, a, P, eye); bitmap(g, JAW, x, y + 5.5 * s + jaw * s, s, a, P); };
// 해골 손: (x, y) 땅 · h 키 · open 1 펴짐 ~ 0 쥠 · dir 기울기
function boneHand(g, x, y, h, open, a, P, dir = 0) {
  const sc = h / 24, wx = x + dir * 3 * sc, wy = y - h * 0.55, px = wx + dir * 1.5 * sc, py = y - h * 0.74;
  stampLine(g, [[x, y], [wx, wy]], (q) => 3 * sc * (1 - q * 0.2), P, a); stampLine(g, [[wx, wy], [px, py]], () => 4.2 * sc, P, a);
  for (let i = 0; i < 4; i++) { const off = (i - 1.5) * 1.6 * sc, sp = (i - 1.5) * 0.32 * open + dir * 0.2, bx = px + off, by = py + 1, a1 = -Math.PI / 2 + sp, L1 = (4.2 - Math.abs(i - 1.5) * 0.5) * sc, mx = bx + Math.cos(a1) * L1, my = by + Math.sin(a1) * L1, a2 = a1 + (1 - open) * 1.9, L2 = L1 * 0.85;
    stampLine(g, [[bx, by], [mx, my], [mx + Math.cos(a2) * L2, my + Math.sin(a2) * L2]], () => Math.max(1, 1.3 * sc), P, a); }
}
// 뼈 한 토막 (양끝 마디)
function boneBar(g, x1, y1, x2, y2, a, th = 1.6, P = BONE) { stampLine(g, [[x1, y1], [x2, y2]], () => th, P, a); for (const [x, y] of [[x1, y1], [x2, y2]]) { g.fillStyle = hexA(P[0], a); g.fillRect(R(x) - 1, R(y) - 1, 3, 3); g.fillStyle = hexA(P[2], a); g.fillRect(R(x) - 1, R(y) - 1, 2, 1); } }
function boneSpike(g, x, y, h, lean, a) { const tx = x + lean * h, ty = y - h, w = Math.max(2, h * 0.2); FX.outl(g, [[x - w, y], [x - w * 0.6 + lean * h * 0.4, y - h * 0.45], [tx, ty], [x + w * 0.6 + lean * h * 0.4, y - h * 0.45], [x + w, y]], BONE, a); g.fillStyle = hexA(BONE[0], a * 0.7); for (const q of [0.3, 0.55]) g.fillRect(R(x + lean * h * q - w * (1 - q) * 0.7), R(y - h * q), R(w * (1 - q) * 1.4), 1); }
function rib(g, x, y, h, side, a, k = 1, bend = 2.3, th = 2.2) { const pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8 * k; pts.push([x + side * Math.sin(q * bend) * h * 0.45, y - q * h]); } stampLine(g, pts, (q) => Math.max(1, th * (1 - q * 0.6)), BONE, a); }
function chain(g, x1, y1, x2, y2, a, P = STONE, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.floor(L / 3.5)), flat = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  for (let i = 0; i <= n; i++) { const q = i / n, x = R(lerp(x1, x2, q)), y = R(lerp(y1, y2, q) + Math.sin(Math.PI * q) * sag);
    if (i % 2) { g.fillStyle = hexA(P[0], a); if (flat) g.fillRect(x - 1, y - 1, 3, 1); else g.fillRect(x - 1, y - 1, 1, 3); g.fillStyle = hexA(P[2], a); g.fillRect(x, y, 1, 1); continue; }
    g.fillStyle = hexA(P[0], a); g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3); g.fillStyle = hexA(P[1], a); g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x - 1, y + 1, 3, 1); }
}
// 칼자국 (휘어진 초승달 · 가운데 굵고 끝이 바늘처럼)
function cutLine(g, x1, y1, x2, y2, w, P, a, bulge) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, bg = bulge ?? l * 0.12, n = 12;
  const at = (t, o) => [x1 + dx * t + nx * (bg * Math.sin(Math.PI * t) + o), y1 + dy * t + ny * (bg * Math.sin(Math.PI * t) + o)];
  ditherShape(g, (s) => { const o = []; for (let i = 0; i <= n; i++) o.push(at(i / n, w * s * Math.sin(Math.PI * i / n) ** 0.7)); for (let i = n; i >= 0; i--) o.push(at(i / n, -w * 0.35 * s * Math.sin(Math.PI * i / n))); return o; }, P[1], a * 0.85, 1.5);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 1; i < m; i++) { const t = i / m; if (t < 0.08 || t > 0.92) continue; const [x, y] = at(t, w * 0.3 * Math.sin(Math.PI * t)); g.fillRect(R(x), R(y), 1, 1); }
}
function knife(g, x, y, ang, a = 1, sc = 1, tint = '') { const im = sprite('weapon_knife', tint); if (!im) return; g.save(); g.globalAlpha = a; g.translate(R(x), R(y)); g.rotate(ang + Math.PI / 2); g.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); g.restore(); }
function drop(g, x, y, s, P, a) { ditherShape(g, (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * k]); } o.push([x, y - s * 2 * k]); return o; }, P[1], a, 1.2); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - s * 0.4), R(y - s * 0.2), 1, 1); }
function smokeBlob(g, x, y, r, sd, a, P) { ditherShape(g, (s) => blobPts(x, y, r, sd, s, 0.75), P[1], a, 1.6); ditherShape(g, (s) => blobPts(x - r * 0.2, y - r * 0.25, r * 0.5, sd + 3, s, 0.7), P[2], a * 0.5, 1.4); }
function rock(g, x, y, r, sd, a, P = STONE, rot = 0) { const o = []; for (let i = 0; i < 7; i++) { const an = rot + i * TAU / 7; o.push([x + Math.cos(an) * r * (0.7 + rnd(sd + i) * 0.4), y + Math.sin(an) * r * 0.8 * (0.7 + rnd(sd * 2 + i) * 0.4)]); } FX.outl(g, o, P, a); }
// 망령: 아래가 찢긴 천 · 텅 빈 눈 · 벌린 입
function ghost(g, x, y, s, a, t, face = 1, mouth = 0.4) {
  const body = (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI + i / 8 * Math.PI; o.push([x + Math.cos(an) * s * k, y - s * 1.4 + Math.sin(an) * s * 1.1 * k]); } for (let i = 0; i <= 6; i++) { const q = i / 6; o.push([x + s * k - q * 2 * s * k - face * s * 0.6 * Math.sin(q * 3 + t * 8), y + s * 0.9 + Math.sin(i * 2.4 + t * 12) * s * 0.35 + (i % 2) * s * 0.5]); } return o; };
  ditherShape(g, body, GHOST[1], a * 0.75, 1.6); ditherShape(g, (k) => body(k * 0.55).map(([px, py]) => [px + face, py - s * 0.4]), GHOST[2], a * 0.7, 1.3);
  g.fillStyle = hexA(GHOST[0], a); g.fillRect(R(x + face * s * 0.15 - s * 0.45), R(y - s * 1.5), 2, 2); g.fillRect(R(x + face * s * 0.15 + s * 0.25), R(y - s * 1.5), 2, 2); g.fillRect(R(x + face * s * 0.15 - 1), R(y - s * 0.9), 2, Math.max(1, R(s * mouth)));
}
// 부적 한 장 (종이 · 붉은 글자) — (x, y) 위끝 · ang 기울기
function talisman(g, x, y, ang, a, burn = 0, sc = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), W = 2.5 * sc, Hh = 9 * sc * (1 - burn), at = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  if (Hh < 1) return; FX.outl(g, [at(-W, 0), at(W, 0), at(W, Hh), at(-W, Hh)], PAPER, a, false);
  g.fillStyle = hexA('#c02020', a); for (let i = 1; i < Hh - 1; i += 2) { const [px, py] = at((i % 4 ? -0.5 : 0.5) * sc, i); g.fillRect(R(px), R(py), 1, 1); }
  if (burn > 0) { const [bx, by] = at(0, Hh); for (let i = -2; i <= 2; i++) { g.fillStyle = hexA(FIRE[i & 1 ? 1 : 2], a); g.fillRect(R(bx + i * sc), R(by - (i & 1)), 1, 2); } }
}
// 주먹 (바람 · 피) — (x, y) 가 주먹 앞 · ang 쪽을 본다
function fist(g, x, y, ang, s, a, P) {
  const c = Math.cos(ang), sn = Math.sin(ang), at = (u, v) => [x + c * u * s - sn * v * s, y + sn * u * s + c * v * s];
  FX.outl(g, [at(0, -3), at(0.5, -1.5), at(0.5, 1.5), at(0, 3), at(-3.4, 3.4), at(-5.5, 2), at(-9, 1.6), at(-9, -1.6), at(-5.5, -2.4), at(-3.4, -3.4)], P, a);
  g.fillStyle = hexA(P[0], a * 0.8); for (const v of [-1.5, 0, 1.5]) { const [px, py] = at(-1.2, v); g.fillRect(R(px), R(py), 1, 1); }
}
function cloneDraw(r, g, w, x, y, a, face, tint, A, P = SHADOW) {
  const im = raceImg(w, 'run', R(A * 10), tint, face < 0); if (!im) return;
  ditherShape(g, (s) => blobPts(x, y + 1, 8, 3, s, 0.4), P[0], a * 0.5, 1.3);
  g.save(); g.globalAlpha = a; g.drawImage(im, R(x - im.width / 2), R(y - im.height + 2)); g.restore();
  if (Math.random() < 0.25) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y - Math.random() * im.height, vx: 0, vy: -14, t: 0.5, max: 0.5, color: P[2], g: -4, size: 1 });
}
// 날 선 바람 줄 (빈틈이 있는 줄)
const streak = (g, x, y, ang, L, col, a, w = 1) => { const cs = Math.cos(ang), sn = Math.sin(ang); for (let i = 0; i < L; i++) { if ((i >> 1) % 3 === 2) continue; g.fillStyle = hexA(col, a * (1 - i / L)); g.fillRect(R(x - cs * i), R(y - sn * i), w, 1); } };
// 지그재그 소리 줄 (외침 · 종소리)
function zig(g, x, y, ang, L, a, P) { const c = Math.cos(ang), s = Math.sin(ang), nx = -s, ny = c, n = Math.max(3, R(L / 3)), pts = []; for (let i = 0; i <= n; i++) { const q = i / n, o = (i % 2 ? 1.6 : -1.6) * (1 - q * 0.5); pts.push([x + c * L * q + nx * o, y + s * L * q * 0.7 + ny * o]); } stampLine(g, pts, (q) => Math.max(1, 1.4 * (1 - q)), P, a); }

export const Common2FxMethods = {
  // ── 탄 ──
  hp_cBBolas(pr) { // 올가미: 줄 셋 끝에 돌 추가 돌며 날아간다 (3단계부터 추에 서리)
    const g = this.g, t = this.world.t * 22, P = pr.hst >= 3 ? ICE : STONE;
    for (let i = 0; i < 3; i++) { const an = t + i * TAU / 3, x = pr.x + Math.cos(an) * 7, y = pr.y - 4 + Math.sin(an) * 4; stampLine(g, [[pr.x, pr.y - 4], [x, y]], () => 1, ROPE, 1); rock(g, x, y, 2.4, i, 1, P, an); }
    g.fillStyle = ROPE[0]; g.fillRect(R(pr.x) - 1, R(pr.y) - 5, 2, 2);
    if (pr.hst >= 3 && Math.random() < 0.4) this.parts.push({ x: pr.x, y: pr.y - 4, vx: 0, vy: 6, t: 0.4, max: 0.4, color: ICE[2], g: 0, size: 1 });
  },

  // ── 망자 부르기 ──
  fin_cBHand(g, f, A, u, w, ground) { // 땅에서 뼈 손 둘이 솟아 다리를 움켜쥔다
    follow(f, w); const k = ease(cl(A / 0.14)), sink = cl((A - f.hold) / 0.35), h = (f.big ? 28 : 20) * k * (1 - sink);
    if (ground) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y + 3, i * TAU / 4 + 0.3, f.big ? 14 : 9, i + f.id)); for (const c of f.cr) crack(g, c, k, 1.5, 1 - sink); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.4, rate: 1.3 }); this.finChips(f.x, f.y + 2, EARTH, 6, 60, 40); });
    if (h < 1) return; const open = A < 0.14 ? 1 : 1 - cl((A - 0.14) / 0.12);
    g.save(); g.beginPath(); g.rect(f.x - 30, f.y - 60, 60, 64); g.clip(); for (const sd of [-1, 1]) boneHand(g, f.x + sd * 7, f.y + 4, h * 0.62 * (sd > 0 ? 1 : 0.9), open, 1 - sink, BONE, -sd * (0.3 + 0.6 * (1 - open))); g.restore();
  },
  fin_cBShieldBash(g, f, A, u, w, ground) { // 뼈 방패병이 방패를 앞으로 내밀어 들이받는다
    if (ground) return; const al = f.aid != null ? allyAt(w, f.aid) : w.player, bx = al ? al.x : f.x, by = (al ? al.y : f.y) - 9, c = Math.cos(f.ang), s = Math.sin(f.ang);
    const k = A < 0.22 ? ease(A / 0.22) : 1 - cl((A - 0.3) / 0.3), x = bx + c * (8 + k * 22), y = by + s * (8 + k * 22) * 0.7, a = fade(A, f, 0.25), nx = -s, ny = c;
    const at = (u2, v) => [x + c * u2 + nx * v, y + s * u2 * 0.7 + ny * v * 0.7 + (v ? 0 : 0)];
    FX.outl(g, [at(0, -9), at(2, -7), at(2, 7), at(0, 11), at(-2, 7), at(-2, -7)].map(([px, py], i) => [px, py + (i === 3 ? 2 : 0)]), BONE, a);
    skull(g, x + c * 1.5, y - 2, 1, a, '#3a2a1a', 0);
    if (A > 0.2) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.7, rate: 0.7 }); this.finChips(x + c * 6, y, BONE, 10, 110, 30); this.finChips(x + c * 6, y + 8, DUST, 8, 60, 20); });
    if (A > 0.12 && A < 0.35) for (let i = 0; i < 4; i++) streak(g, x - c * 4 + nx * (i - 1.5) * 5, y - s * 4 + ny * (i - 1.5) * 5, f.ang, 10, BONE[2], a * 0.6);
  },
  fin_cBBoneSpear(g, f, A, u, w, ground) { // 해골 전사가 던진 뼈 창이 휘어 날아가 박힌다
    if (ground) return; const e = follow(f, w), x2 = f.x, y2 = f.y - 6, k = cl(A / f.ft), x = lerp(f.sx, x2, k), y = lerp(f.sy, y2, k) - Math.sin(Math.PI * k) * 14;
    const an = k < 1 ? Math.atan2((y2 - f.sy) - Math.cos(Math.PI * k) * 14 * Math.PI, x2 - f.sx) : (f.la ??= Math.atan2(y2 - f.sy + 14 * Math.PI, x2 - f.sx)), c = Math.cos(an), s = Math.sin(an), a = fade(A, f, 0.2);
    if (!e && k >= 1) return; const L = 18, dep = k >= 1 ? 6 : 0; boneBar(g, x - c * L, y - s * L, x - c * dep, y - s * dep, a, 1.6); if (k < 1) FX.shard(g, x - c * 2, y - s * 2, an, 6, 2, BONE, a);
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.4 }); this.finChips(x2, y2, BONE, 8, 90, 30); });
  },
  fin_cBOssuary(g, f, A, u, w, ground) { // 납골 더미: 땅을 밀고 솟은 뼈와 해골 무더기 · 눈구멍에서 혼불이 샌다
    const k = ease(cl(A / 0.35)), a = fade(A, f, 0.5);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y, 22 * k, f.seed, s, 0.45), EARTH[0], a * 0.8, 1.5); f.cr ||= Array.from({ length: 6 }, (_, i) => crackPts(f.x + Math.cos(i * 1.05) * 18, f.y + Math.sin(i * 1.05) * 8, i * 1.05, 16, i + f.seed)); for (const c of f.cr) crack(g, c, k, 1.5, a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y, EARTH, 18, 110, 60); });
    const rise = (1 - k) * 18; g.save(); g.beginPath(); g.rect(f.x - 40, f.y - 50, 80, 52); g.clip();
    for (let i = 0; i < 14; i++) { const an = rnd(f.seed + i) * Math.PI, d = 4 + rnd(i * 3 + f.seed) * 18, hx = f.x + Math.cos(an) * d * (i % 2 ? 1 : -1), hy = f.y + rise - 2 - (1 - d / 22) * 10 - rnd(i) * 4, ba = rnd(i * 5) * Math.PI;
      boneBar(g, hx - Math.cos(ba) * 5, hy - Math.sin(ba) * 3, hx + Math.cos(ba) * 5, hy + Math.sin(ba) * 3, a, 1.4); }
    for (let i = 0; i < 3; i++) { const sx = f.x + (i - 1) * 9, sy = f.y + rise - 9 - (i === 1 ? 7 : 0); skull(g, sx, sy, 1, a, '#062a20', 0); if (Math.random() < 0.08) this.parts.push({ x: sx + (Math.random() < 0.5 ? -2 : 2), y: sy - 1, vx: 0, vy: -14, t: 0.7, max: 0.7, color: '#3ee0a4', g: -5, size: 1, glow: true }); }
    g.restore();
  },

  // ── 망자의 부름 ──
  fin_cBThread(g, f, A, u, w, ground) { // 등뼈 같은 뼈 실이 적을 부하 앞으로 끌어온다 (출렁이다 팽팽해진다)
    if (ground) return; const e = follow(f, w), x1 = f.x, y1 = f.y - 8, x2 = f.x2, y2 = f.y2 - 8, k = ease(cl(A / 0.15)), tight = cl((A - 0.1) / 0.3), a = fade(A, f, 0.3), n = 14, L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    for (let i = 0; i <= n * k; i++) { const q = i / n, wv = Math.sin(q * 9 + A * 20) * 4 * (1 - tight) * Math.sin(Math.PI * q), x = lerp(x2, x1, q) + nx * wv, y = lerp(y2, y1, q) + ny * wv;
      g.fillStyle = hexA(BONE[0], a); g.fillRect(R(x) - 1, R(y) - 1, 3, 2); g.fillStyle = hexA(i % 3 ? BONE[1] : BONE[2], a); g.fillRect(R(x), R(y) - 1, 1, 1); }
    if (e && k >= 1) boneHand(g, f.x, f.y - 4, 10, 1 - tight, a, BONE, 0);
  },
  fin_cBSpikes(g, f, A, u, w, ground) { // 부하 발밑에서 뼈 가시가 비스듬히 솟는다
    if (A < f.at) return; const k = ease(cl((A - f.at) / 0.08)), sink = cl((A - f.at - 0.5) / 0.3), a = 1 - sink;
    if (ground) { f.cr ||= Array.from({ length: f.n }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / f.n + 0.3, f.r, i + 3)); for (const c of f.cr) crack(g, c, k, 1.4, a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.5, rate: 1.2 }); this.finChips(f.x, f.y, BONE, 10, 90, 50); });
    const L = []; for (let i = 0; i < f.n; i++) { const an = i * TAU / f.n + 0.3; L.push([f.x + Math.cos(an) * f.r * 0.8, f.y + 2 + Math.sin(an) * f.r * 0.45, Math.cos(an)]); } L.sort((p, q) => p[1] - q[1]);
    for (const [x, y, cx] of L) { g.save(); g.beginPath(); g.rect(x - 10, y - 30, 20, 31); g.clip(); boneSpike(g, x, y, 15 * k * (1 - sink * 0.8), cx * 0.35, a); g.restore(); }
  },
  fin_cBCangue(g, f, A, u, w, ground) { // 적 목에 뼈 칼(형틀)이 채워진다
    if (ground) return; const e = follow(f, w); if (!e) return; const k = ease(cl(A / 0.15)), a = fade(A, f, 0.4) * k, y = f.y - 11 - (1 - k) * 8;
    boneBar(g, f.x - 8, y, f.x + 8, y, a, 2); boneBar(g, f.x - 8, y + 3, f.x + 8, y + 3, a, 1.4); g.fillStyle = hexA(BONE[0], a); g.fillRect(R(f.x) - 2, R(y) - 1, 1, 5); g.fillRect(R(f.x) + 2, R(y) - 1, 1, 5);
    if (A < 0.2) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.4, rate: 1.6 }));
  },
  fin_cBBell(g, f, A, u, w, ground) { // 머리 위에 뼈 종이 걸려 세 번 운다 (흔들릴 때마다 소리 줄 · 땅에 먼지)
    const p = w.player, x = p.x, y = p.y - 46, k = ease(cl(A / 0.3)), a = fade(A, f, 0.4) * k, T = [0.45, 1.05, 1.65];
    let sw = 0, last = -1; for (let i = 0; i < 3; i++) { const q = A - T[i]; if (q >= 0) { last = i; sw = Math.sin(q * 18) * Math.exp(-q * 5) * 0.5 * (i % 2 ? -1 : 1); } }
    if (ground) { if (last >= 0) { const q = A - T[last]; if (q < 0.5) for (let i = 0; i < 18; i++) { const an = i * TAU / 18 + rnd(i + last) * 0.3, d = 20 + q * 180 * (0.7 + rnd(i * 3) * 0.3); g.fillStyle = hexA(DUST[1 + (i % 2)], (1 - q / 0.5) * 0.8); g.fillRect(R(p.x + Math.cos(an) * d), R(p.y + Math.sin(an) * d * 0.55), 2, 1); } } return; }
    for (let i = 0; i < 3; i++) if (A >= T[i]) this.finOnce(f, 't' + i, () => { sfx('echo', { vol: 0.7, rate: 0.6 }); this.finChips(x, y + 10, BONE, 6, 60, 10); });
    g.save(); g.translate(R(x), R(y - 10)); g.rotate(sw);
    stampLine(g, [[0, -14], [0, -2]], () => 1, BONE, a); // 매단 뼈 줄
    FX.outl(g, [[-3, 0], [3, 0], [5, 6], [6, 14], [9, 18], [-9, 18], [-6, 14], [-5, 6]], BONE, a);
    g.fillStyle = hexA(BONE[0], a); for (let i = -7; i <= 7; i += 2) g.fillRect(i, 15, 1, 2); skull(g, 0, 9, 1, a, '#2a1a3a', -1);
    stampLine(g, [[0, 12], [-sw * 30, 20]], () => 1.5, BONE, a); g.restore();
    if (last >= 0) { const q = A - T[last]; if (q < 0.45) for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + last * 0.3, d = 14 + q * 120; zig(g, x + Math.cos(an) * d, y + Math.sin(an) * d * 0.6, an, 8, (1 - q / 0.45) * 0.8, BONE); } }
  },

  // ── 망령 소환 ──
  fin_cBWail(g, f, A, u, w, ground) { // 망령이 흐느낀다: 입에서 출렁이는 소리 줄이 양옆으로
    if (ground) return; const al = allyAt(w, f.aid); if (al) { f.x = al.x; f.y = al.y; } const k = cl(A / f.max), a = (1 - k) * 0.8;
    for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) { const pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push([f.x + sd * (4 + q * (12 + k * 14) + j * 5), f.y - 16 + Math.sin(q * 7 + A * 18 + j) * 2.5 + j * 4]); } stampLine(g, pts, (q) => Math.max(1, 1.2 * (1 - q)), GHOST, a); }
    this.finOnce(f, 's', () => sfx('windup', { vol: 0.25, rate: 1.6 }));
  },
  fin_cBMist(g, f, A, u, w, ground) { // 망령이 지나간 자리의 서늘한 안개 (외곽선 없이 낮게 깔린다)
    if (ground) return; const a = cl(A / 0.2) * fade(A, f, 0.6) * 0.45;
    for (let i = 0; i < 3; i++) { const an = f.seed + i * 2.1 + A * 0.8, x = f.x + Math.cos(an) * 7, y = f.y - 2 + Math.sin(an) * 2 - A * 3; smokeBlob(g, x, y, 5 + i, i + f.seed, a, GHOST); }
  },
  fin_cBPossess(g, f, A, u, w, ground) { // 사라지던 망령이 가까운 적에게 날아들어 씌었다 몸 안에서 터진다
    if (ground) return; const e = follow(f, w), ex = f.x, ey = f.y;
    if (A < f.at) { const k = ease(A / f.at); ghost(g, lerp(f.sx, ex, k), lerp(f.sy, ey - 8, k), 5, 0.85, A, ex >= f.sx ? 1 : -1, 0.6); return; }
    const q = A - f.at, boom = f.max - 0.15;
    if (A < boom && e) { g.save(); g.globalAlpha = (Math.sin(q * 40) > 0.3 ? 1 : 0.4) * 0.55; ghost(g, ex + Math.sin(q * 30) * 1.5, ey - 6, 6, 1, A, 1, 0.8); g.restore(); if (Math.random() < 0.2) this.parts.push({ x: ex + (Math.random() - 0.5) * 10, y: ey - 12, vx: 0, vy: -16, t: 0.5, max: 0.5, color: GHOST[1], g: -4, size: 1 }); }
    if (A > boom) this.finOnce(f, 'b', () => { sfx('reaction', { vol: 0.7, rate: 0.7 }); this.finChips(ex, ey - 8, GHOST, 20, 150, 40, true); this.finChips(ex, ey - 8, CURSE, 10, 100, 30, true); });
  },
  fin_cBProcession(g, f, A, u, w, ground) { // 망령 다섯이 줄지어 앞으로 흘러간다
    const c = Math.cos(f.ang), s = Math.sin(f.ang);
    for (let i = 0; i < 5; i++) { const d = (A - i * 0.12) * 160; if (d < 0 || d > f.len + 10) continue; const x = f.x + c * d, y = f.y + s * d + Math.sin(i * 2.1) * 14, a = cl(d / 20) * (1 - cl((d - f.len + 20) / 30));
      if (ground) { ditherShape(g, (k) => blobPts(x, y + 4, 6, i, k, 0.35), '#000000', a * 0.3, 1.3); continue; }
      ghost(g, x, y - 6 + Math.sin(A * 9 + i) * 2, 5.5, a, A + i, c >= 0 ? 1 : -1, 0.7); if (Math.random() < 0.3) this.parts.push({ x: x - c * 8, y: y - 4, vx: -c * 20, vy: -6, t: 0.5, max: 0.5, color: GHOST[1 + (i % 2)], g: -3, size: 1 }); }
    if (!ground) this.finOnce(f, 's', () => sfx('windup', { vol: 0.6, rate: 0.7 }));
  },

  // ── 뼈 감옥 ──
  fin_cBSqueeze(g, f, A, u, w, ground) { // 갈비 창살이 조여든다 (적 둘레 갈비가 안으로 휜다)
    follow(f, w); const k = Math.sin(Math.PI * cl(A / f.max)), a = 0.9;
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.26, back = Math.sin(an) < 0; if (ground !== back) continue; const x = f.x + Math.cos(an) * (13 - k * 4), y = f.y + 2 + Math.sin(an) * (7 - k * 2); rib(g, x, y, 22, -Math.sign(Math.cos(an)) * (0.8 + k), back ? a * 0.6 : a, 1, 2.3 + k, 2); }
    if (!ground) this.finOnce(f, 's', () => { sfx('crack', { vol: 0.35, rate: 1.8 }); this.finChips(f.x, f.y - 8, BONE, 5, 50, 20); });
  },
  fin_cBThorns(g, f, A, u, w, ground) { // 창살 안쪽으로 뼈 가시가 돋아 찌른다 (피가 듣는다)
    if (ground) return; const e = follow(f, w); if (!e) return; const k = ease(cl(A / 0.12)), a = fade(A, f, 0.3);
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.26, x = f.x + Math.cos(an) * 12, y = f.y - 8 + Math.sin(an) * 6 + (i % 2 ? -6 : 2); FX.shard(g, x, y, an + Math.PI, 5 * k, 1.4, BONE, a); }
    if (A < 0.15) this.finOnce(f, 's', () => this.finChips(f.x, f.y - 8, BLOOD, 8, 60, 20)); if (Math.random() < 0.08) this.parts.push({ x: f.x + (Math.random() - 0.5) * 8, y: f.y - 6, vx: 0, vy: 10, t: 0.5, max: 0.5, color: BLOOD[1], g: 120, size: 1 });
  },
  fin_cBToss(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = cl(A / 0.3), x = lerp(f.sx, f.x, k), y = lerp(f.sy, f.y - 10, k) - Math.sin(Math.PI * k) * 16; if (k >= 1) return; for (let i = 0; i < 3; i++) { const b = A * 20 + i * 2.1; boneBar(g, x - Math.cos(b) * 4, y - Math.sin(b) * 3, x + Math.cos(b) * 4, y + Math.sin(b) * 3, 1, 1.2); } },
  fin_cBMiniCage(g, f, A, u, w, ground) { // 곁의 적 둘레로 갈비뼈가 솟아 작은 감옥
    follow(f, w); const k = ease(cl(A / 0.15)), a = fade(A, f, 0.3);
    for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + 0.4, back = Math.sin(an) < 0; if (ground !== back) continue; rib(g, f.x + Math.cos(an) * 10, f.y + 2 + Math.sin(an) * 5, 18, -Math.sign(Math.cos(an)) * 0.9, back ? a * 0.6 : a, k, 2.3, 1.8); }
    if (!ground) this.finOnce(f, 's', () => { sfx('crack', { vol: 0.5, rate: 1.4 }); this.finChips(f.x, f.y, BONE, 8, 70, 40); });
  },
  fin_cBCollapse(g, f, A, u, w, ground) { // 감옥이 떨리다 안으로 무너져 뼈 더미로 내리찍는다
    follow(f, w); const q = A - f.at, a = fade(A, f, 0.5);
    if (q < 0) { if (ground) return; const sh = q > -0.6 ? Math.sin(A * 60) * 1.2 : 0; for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.26; if (Math.sin(an) < 0) continue; g.fillStyle = hexA(BONE[2], 0.7); g.fillRect(R(f.x + Math.cos(an) * 14 + sh), R(f.y - 22 + Math.sin(an) * 4), 1, 1); } if (q > -0.6 && Math.random() < 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * 24, y: f.y - 24, vx: 0, vy: 20, t: 0.4, max: 0.4, color: BONE[1], g: 200, size: 1 }); return; }
    const k = ease(cl(q / 0.15));
    if (ground) { f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 7, 22, i + 11)); for (const c of f.cr) crack(g, c, k, 1.8, a); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.6 }); this.finChips(f.x, f.y - 4, BONE, 24, 160, 60); this.finChips(f.x, f.y, DUST, 14, 100, 40); this.shake = Math.max(this.shake, 4); });
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, d = 14 * (1 - k * 0.6), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5, top = y - 22 * (1 - k * 0.85); boneBar(g, x, y, lerp(x, f.x, k * 0.7), top, a, 1.8); }
    if (k >= 1) for (let i = 0; i < 2; i++) skull(g, f.x + (i ? 6 : -5), f.y - 3 - i * 3, 1, a, '#1a1010', 0);
  },

  // ── 기절 일격 ──
  fin_cBFling(g, f, A, u, w, ground) { // 맞은 적이 뒤로 날아간다: 몸 뒤로 바람 줄 · 맞은 자리에 짐승 발톱 같은 충격 조각
    if (ground) return; follow(f, w); const a = fade(A, f, 0.3), c = Math.cos(f.ang), s = Math.sin(f.ang);
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 1 }); this.finChips(f.x, f.y - 8, DUST, 10, 120, 30); });
    for (let i = 0; i < 4; i++) streak(g, f.x - c * 8 + -s * (i - 1.5) * 4, f.y - 8 - s * 8 + c * (i - 1.5) * 4, f.ang, 14, '#f0e0c0', a * 0.8);
  },
  fin_cBDent(g, f, A, u, w, ground) { // 투구가 우그러진다: 머리 위 금이 가고 조각이 떨어진다
    if (ground) return; if (!follow(f, w)) return; const a = fade(A, f, 0.3), k = ease(cl(A / 0.1)), y = f.y - 17;
    stampLine(g, [[f.x - 4, y - 1], [f.x - 1, y + 1], [f.x + 1, y - 2], [f.x + 4 * k, y + 1]], () => 1, ['#000000', '#2a2a30', '#5a5a60'], a);
    if (Math.random() < 0.06) this.parts.push({ x: f.x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.4, max: 0.4, color: STEEL[1], g: 300, size: 1 });
  },
  fin_cBBack(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.08)), a = fade(A, f, 0.3), c = Math.cos(f.ang), s = Math.sin(f.ang);
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.3 }); this.finChips(f.x, f.y - 8, DUST, 8, 90, 30); });
    cutLine(g, f.x - s * 12 - c * 6, f.y - 8 + c * 8, lerp(f.x - s * 12 - c * 6, f.x + s * 12 - c * 6, k), lerp(f.y - 8 + c * 8, f.y - 8 - c * 8, k), 3, ['#3a2a1a', '#e8d8b8', '#ffffff'], a, 6); },
  fin_cBPound(g, f, A, u, w, ground) { // 땅에 박는다: 적 발밑이 꺼지며 금이 사방으로 · 바위 조각이 튀어 오른다
    follow(f, w); const k = ease(cl(A / 0.12)), a = fade(A, f, 0.6);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 14 * k, f.seed, s, 0.5), '#0a0604', a * 0.8, 1.3); f.cr ||= Array.from({ length: 8 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 8 + f.seed, 26 + rnd(i) * 14, i + f.seed)); for (const c of f.cr) crack(g, c, k, 2, a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 1, rate: 0.6 }); this.finChips(f.x, f.y, EARTH, 22, 150, 80); this.finChips(f.x, f.y, DUST, 12, 90, 40); });
    if (A < 0.6) for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + f.seed, q = A / 0.6, d = 10 + q * 26, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5 - Math.sin(Math.PI * q) * (12 + rnd(i) * 10); rock(g, x, y, 2.5 + rnd(i * 3) * 1.5, i, 1 - q * 0.5, EARTH, A * 8 + i); }
  },

  // ── 올가미 ──
  fin_cBTie(g, f, A, u, w, ground) { // 줄이 두 적을 한데 감아 서로 끌어당긴다
    if (ground) return; const e1 = follow(f, w), e2 = enemyAt(w, f.id2); if (e2) { f.x2 = e2.x; f.y2 = e2.y; } const k = ease(cl(A / 0.15)), a = fade(A, f, 0.3);
    stampLine(g, [[f.x, f.y - 6], [lerp(f.x, f.x2, k), lerp(f.y - 6, f.y2 - 6, k) + Math.sin(Math.PI * k) * 3]], () => 1, ROPE, a);
    if (k >= 1) for (const [x, y] of [[f.x, f.y], [f.x2, f.y2]]) for (let i = 0; i < 3; i++) { g.fillStyle = hexA(ROPE[i === 1 ? 2 : 1], a); g.fillRect(R(x) - 4, R(y) - 9 + i * 3, 8, 1); }
    if (A > 0.18) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.5, rate: 1.4 }); this.finChips((f.x + f.x2) / 2, (f.y + f.y2) / 2 - 6, DUST, 8, 80, 30); }); if (!e1 && !e2) f.t = 0;
  },
  fin_cBFrostBloom(g, f, A, u, w, ground) { // 감긴 몸에서 서리꽃 결정이 돋는다
    if (ground) return; if (!follow(f, w)) return; const k = ease(cl(A / 0.2)), a = fade(A, f, 0.4);
    for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.5, x = f.x + Math.cos(an + Math.PI / 2) * (i - 3) * 2, y = f.y - 6 + (Math.abs(i - 3)) * 1.5; FX.shard(g, x, y, an, (4 + (i % 3) * 2) * k, 1.4, ICE, a); }
    this.finOnce(f, 's', () => sfx('freeze', { vol: 0.5, rate: 1.3 }));
  },
  fin_cBShatter(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.3)), a = fade(A, f, 0.3); this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.8, rate: 0.8 }); this.finChips(f.x, f.y - 6, ICE, 16, 120, 50, true); });
    for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + 0.2, d = 4 + k * 26; FX.shard(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6, an, 5, 1.6, ICE, a); }
    for (let i = 0; i < 4; i++) { g.fillStyle = hexA(ROPE[1], a); g.fillRect(R(f.x + Math.cos(i * 1.7) * k * 14), R(f.y - 6 + Math.sin(i * 1.7) * k * 8 + k * k * 8), 2, 1); } },
  fin_cBIceWeb(g, f, A, u, w, ground) { // 얼음 줄이 둘레 적들에게 뻗어 감았다가 한 점으로 끌어당긴다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.2)), pull = ease(cl((A - f.at) / 0.25)), a = fade(A, f, 0.3);
    f.ids.forEach((id, i) => { const e = enemyAt(w, id); if (e) f.pts[i] = [e.x, e.y]; const [x2, y2] = f.pts[i], ex = lerp(f.x, x2, k), ey = lerp(f.y - 6, y2 - 6, k);
      FX.dLine(g, f.x, f.y - 6, ex, ey, ICE[1], 1.2, a * 0.8, ICE[2]); for (let j = 1; j < 4; j++) FX.glint(g, lerp(f.x, ex, j / 4), lerp(f.y - 6, ey, j / 4), 1.5, ICE[2], a * (1 - pull));
      if (k >= 1) for (let j = 0; j < 3; j++) FX.shard(g, x2 + (j - 1) * 3, y2 - 4, -Math.PI / 2 + (j - 1) * 0.4, 4, 1.2, ICE, a); });
    this.finOnce(f, 's', () => sfx('freeze', { vol: 0.6, rate: 1.1 })); if (A > f.at) this.finOnce(f, 'p', () => sfx('windup', { vol: 0.5, rate: 1.4 }));
  },
  fin_cBIceCrush(g, f, A, u, w, ground) { // 끌려온 자리에서 얼음 가시가 한데 솟아 부서진다
    const k = ease(cl(A / 0.1)), a = fade(A, f, 0.4);
    if (ground) { ditherShape(g, (s) => blobPts(f.x, f.y + 2, 22 * k, 4, s, 0.5), ICE[1], a * 0.4, 1.4); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 1, rate: 0.6 }); this.finChips(f.x, f.y - 8, ICE, 26, 160, 60, true); });
    g.save(); g.beginPath(); g.rect(f.x - 40, f.y - 50, 80, 53); g.clip(); for (let i = 0; i < 9; i++) { const x = f.x + (i - 4) * 4.5 + rnd(i) * 3, h = (10 + (4 - Math.abs(i - 4)) * 6 + rnd(i * 3) * 5) * k; FX.shard(g, x, f.y + 3, -Math.PI / 2 + (i - 4) * 0.12, h, 2.2, ICE, a); } g.restore();
  },

  // ── 발 구르기 ──
  fin_cBCracks(g, f, A, u, w, ground) { // 구른 자리에서 금 여섯 갈래가 달려 나간다
    const k = ease(cl(A / 0.2)), a = fade(A, f, 0.6);
    if (ground) { f.cr ||= f.lens.map((L, i) => crackPts(f.x, f.y, f.a0 + i * TAU / 6, L, i + 21)); for (const c of f.cr) crack(g, c, k, 2.2, a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.8, rate: 0.8 }); for (let i = 0; i < 6; i++) { const an = f.a0 + i * TAU / 6; puff(this, f.x + Math.cos(an) * f.lens[i] * 0.6, f.y + Math.sin(an) * f.lens[i] * 0.4, DUST, 3, 14, 30); } });
  },
  fin_cBPebble(g, f, A, u, w, ground) { // 땅에서 돌이 튀어 올라 적 머리 위로 떨어진다
    follow(f, w); const k = cl(A / f.ft), x = lerp(f.sx, f.x, k), y = lerp(f.sy, f.y - 8, k) - Math.sin(Math.PI * k) * 34;
    if (ground) { if (A < 0.3) ditherShape(g, (s) => blobPts(f.sx, f.sy, 4, f.seed, s, 0.5), '#0a0604', 0.6, 1.2); return; }
    if (k < 1) rock(g, x, y, 3.4, f.seed, 1, EARTH, A * 10); else this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.4, rate: 1.5 }); this.finChips(f.x, f.y - 6, EARTH, 10, 90, 40); });
  },
  fin_cBStomp(g, f, A, u, w, ground) { // 두 번째 발: 흙먼지가 굴러 나가고 돌조각이 튄다 (먼지는 띠가 아니라 덩이로)
    const k = ease(cl(A / 0.5)), a = 1 - cl((A - 0.3) / 0.6);
    if (ground) { f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y, f.seed + i * 1.25, 30, i + 31)); for (const c of f.cr) crack(g, c, cl(A / 0.15), 1.8, a); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.9, rate: 0.5 }); this.finChips(f.x, f.y, EARTH, 16, 140, 50); });
    for (let i = 0; i < 11; i++) { const an = i * TAU / 11 + rnd(i + f.seed) * 0.4, d = 10 + k * 66 * (0.8 + rnd(i * 3) * 0.3); smokeBlob(g, f.x + Math.cos(an) * d, f.y - 3 + Math.sin(an) * d * 0.5, 4 + k * 3, i, a * 0.55, DUST); }
  },
  fin_cBSlab(g, f, A, u, w, ground) { // 앞으로 땅판이 들려 뒤집힌다 (먼 쪽 모서리를 축으로 섰다가 떨어진다)
    const c = Math.cos(f.ang), s = Math.sin(f.ang), nx = -s, ny = c, q = A - f.at, a = fade(A, f, 0.5), W = 11, D = 10;
    const P0 = (u2, v) => [f.x + c * u2 + nx * v, f.y + (s * u2 + ny * v) * 0.6];
    if (ground) { if (q < 0) { const pre = cl((A - f.at + 0.25) / 0.25); if (pre > 0) { f.cr ||= linePts(...P0(-D, -W), ...P0(D, -W), f.seed).concat(linePts(...P0(D, -W), ...P0(D, W), f.seed + 1)).concat(linePts(...P0(D, W), ...P0(-D, W), f.seed + 2)).concat(linePts(...P0(-D, W), ...P0(-D, -W), f.seed + 3)); crack(g, f.cr, 1, 1.2, pre * 0.8); } return; }
      ditherShape(g, (k) => [P0(-D * k, -W * k), P0(D * k, -W * k), P0(D * k, W * k), P0(-D * k, W * k)], '#0a0604', a * 0.9, 1.2); return; }
    if (q < 0) return; const up = q < 0.35 ? Math.sin(Math.PI * q / 0.35 * 0.5) : Math.max(0, 1 - (q - 0.35) / 0.25), lift = up * 1.3;
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.7, rate: 0.7 }); this.finChips(f.x, f.y, EARTH, 12, 100, 60); });
    if (q > 0.6) this.finOnce(f, 'd', () => { sfx('hitHeavy', { vol: 0.5, rate: 0.8 }); this.finChips(f.x, f.y, DUST, 12, 90, 30); });
    const hz = (u2) => -(u2 + D) * Math.sin(lift) * 1.1; // 뒤 모서리(-D)가 축이 아니라 앞 모서리(+D) 쪽이 들린다
    const pt = (u2, v) => { const [x, y] = P0(-D + (u2 + D) * Math.cos(lift), v); return [x, y + hz(u2) * 0.9]; };
    FX.outl(g, [pt(-D, -W), pt(D, -W), pt(D, W), pt(-D, W)], EARTH, a);
    g.fillStyle = hexA('#3a5a22', a); for (let i = 0; i < 6; i++) { const [x, y] = pt(-D + rnd(i + f.seed) * D * 2, -W + rnd(i * 3) * W * 2); g.fillRect(R(x), R(y), 1, 1); } // 판 위 풀
  },

  // ── 공포의 외침 ──
  fin_cBShiver(g, f, A, u, w, ground) { // 겁먹은 적: 다리가 떨리고 식은땀이 튄다
    if (ground) return; if (!follow(f, w)) return; const a = fade(A, f, 0.3), j = Math.sin(A * 60) * 1.2;
    for (const sd of [-1, 1]) { g.fillStyle = hexA(CURSE[1], a * 0.8); g.fillRect(R(f.x + sd * 8 + j), R(f.y - 4), 1, 3); g.fillRect(R(f.x + sd * 9 - j), R(f.y - 9), 1, 2); }
    if (Math.random() < 0.12) this.parts.push({ x: f.x + (Math.random() < 0.5 ? -5 : 5), y: f.y - 16, vx: (Math.random() - 0.5) * 40, vy: -30, t: 0.4, max: 0.4, color: '#bfe6ff', g: 300, size: 1 });
  },
  fin_cBBrand(g, f, A, u, w, ground) { // 등에 새겨진 공포: 찢긴 눈 문양이 깜박인다
    if (ground) return; if (!follow(f, w)) return; const a = fade(A, f, 0.3) * (0.6 + 0.4 * Math.sin(A * 10)), y = f.y - 26;
    bitmap(g, ['.ooooo.', 'obhhhbo', 'ohoeohoo'.slice(0, 7), 'obhhhbo', '.ooooo.'], f.x, y, 1, a, CURSE, '#ff3a6a');
    stampLine(g, [[f.x - 1, y + 3], [f.x, y + 6], [f.x + 1, y + 8]], () => 1, CURSE, a);
  },
  fin_cBEcho(g, f, A, u, w, ground) { // 메아리: 지그재그 소리 줄이 끊기며 바깥으로 (고리가 아니라 흩어진 줄)
    if (ground) return; const k = ease(cl(A / f.max)), a = (1 - k) * 0.85; this.finOnce(f, 's', () => sfx('echo', { vol: 0.5, rate: 0.8 }));
    for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + rnd(i + f.seed) * 0.3, d = 14 + k * f.r * (0.75 + rnd(i * 3 + f.seed) * 0.25); zig(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6, an, 7 + rnd(i) * 5, a, CURSE); }
  },
  fin_cBSkull(g, f, A, u, w, ground) { // 내 뒤로 거대한 해골 얼굴이 떠올라 턱을 벌리고 울부짖는다
    const p = w.player, x = p.x, k = ease(cl(A / f.at)), a = fade(A, f, 0.5) * k, open = cl((A - f.at + 0.05) / 0.1) * (1 - cl((A - f.at - 0.6) / 0.3)), y = p.y - 30 - k * 10;
    if (ground) { ditherShape(g, (s) => blobPts(x, p.y + 2, 26 * k, 7, s, 0.4), CURSE[0], a * 0.5, 1.5); return; }
    for (let i = 0; i < 4; i++) smokeBlob(g, x + Math.cos(A * 2 + i * 1.6) * 16, y + 8 + Math.sin(A * 2 + i) * 4, 7, i, a * 0.35, CURSE);
    skull(g, x, y - 4, 3, a * 0.85, '#ff3aa0', open * 2, ['#1e0a2a', '#b8a8c8', '#f4ecff']);
    if (A > f.at) { this.finOnce(f, 's', () => { sfx('windup', { vol: 1, rate: 0.45 }); this.shake = Math.max(this.shake, 4); });
      const q = A - f.at; if (q < 0.6) for (let i = 0; i < 12; i++) { const an = i * TAU / 12, d = 20 + q * 150; zig(g, x + Math.cos(an) * d, y + 10 + Math.sin(an) * d * 0.6, an, 10, (1 - q / 0.6) * 0.9, CURSE); } }
  },

  // ── 침묵의 인장 ──
  fin_cBMouth(g, f, A, u, w, ground) { if (ground) return; if (!follow(f, w)) { f.t = 0; return; } const k = ease(cl(A / 0.15)); talisman(g, f.x, f.y - 16 - (1 - k) * 10, Math.sin(A * 6) * 0.15, k * fade(A, f, 0.15)); },
  fin_cBBurn(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = cl(A / 0.4), a = 1 - cl((A - 0.4) / 0.2); talisman(g, f.x, f.y - 16, 0, a, k);
    this.finOnce(f, 's', () => { sfx('cast', { vol: 0.5, rate: 1.5 }); this.finChips(f.x, f.y - 12, FIRE, 10, 70, 30, true); }); if (Math.random() < 0.4) this.parts.push({ x: f.x + (Math.random() - 0.5) * 4, y: f.y - 14, vx: 0, vy: -16, t: 0.6, max: 0.6, color: '#3a3a3a', g: -4, size: 1 }); },
  fin_cBBind(g, f, A, u, w, ground) { if (ground) return; if (!follow(f, w)) return; const k = ease(cl(A / 0.12)), a = fade(A, f, 0.3); for (let i = 0; i < 2; i++) chain(g, f.x - 9 * k, f.y - 5 - i * 6, f.x + 9 * k, f.y - 7 - i * 6, a, ['#2a0a0a', '#8a2020', '#e86060'], 1); this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.4, rate: 1.6 })); },
  fin_cBWard(g, f, A, u, w, ground) { // 둘레에 부적 여덟이 박혀 붉은 실로 이어진 결계
    const k = ease(cl(A / 0.3)), a = fade(A, f, 0.4), P = []; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2; P.push([f.x + Math.cos(an) * f.r, f.y + Math.sin(an) * f.r * 0.55]); }
    if (ground) { for (let i = 0; i < 8; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 8], n = R(Math.hypot(x2 - x1, y2 - y1) * k); for (let j = 0; j < n; j += 2) { g.fillStyle = hexA('#c02020', a * 0.8); g.fillRect(R(lerp(x1, x2, j / n * k)), R(lerp(y1, y2, j / n * k)), 1, 1); } } return; }
    const L = P.map((q, i) => [...q, i]).sort((p, q) => p[1] - q[1]); for (const [x, y, i] of L) { const d = ease(cl((A - i * 0.03) / 0.2)); talisman(g, x, y - 9 - (1 - d) * 30, Math.sin(A * 5 + i) * 0.12, a * d); }
    this.finOnce(f, 's', () => sfx('cast', { vol: 0.6, rate: 0.8 }));
  },
  fin_cBTalisman(g, f, A, u, w, ground) { // 하늘에서 부적이 팔랑이며 내려와 박히고 한꺼번에 불탄다
    if (ground) return; if (!follow(f, w) && A < f.at) { f.t = 0; return; } const k = ease(cl(A / f.fall)), y = f.y - 12 - (1 - k) * 80, burn = cl((A - f.at) / 0.35), a = 1 - cl((A - f.at - 0.3) / 0.2);
    talisman(g, f.x + (1 - k) * Math.sin(A * 9) * 8, y, (1 - k) * Math.sin(A * 7) * 0.8, a, burn, 1.3);
    if (A > f.at) { this.finOnce(f, 'b', () => { sfx('cast', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 10, FIRE, 16, 120, 50, true); }); if (burn < 1) for (let i = 0; i < 3; i++) { const x = f.x + (i - 1) * 4, h = 6 + rnd(i + R(A * 20)) * 6; FX.outl(g, [[x - 2, f.y - 4], [x, f.y - 4 - h], [x + 2, f.y - 4]], FIRE, (1 - burn) * 0.9); } }
  },

  // ── 백열권 ──
  fin_cBAirFist(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.22)), a = 1 - cl((A - 0.18) / 0.12), c = Math.cos(f.ang), s = Math.sin(f.ang), x = f.x + c * f.len * k, y = f.y + s * f.len * k * 0.8;
    for (let i = 0; i < 3; i++) streak(g, x - c * 6 + -s * (i - 1) * 3, y - s * 6 + c * (i - 1) * 3, f.ang, 12 + k * 10, WIND[1], a * 0.7); fist(g, x, y, f.ang, 1, a * 0.85, WIND); },
  fin_cBPhantom(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / 0.25), a = (1 - k) * 0.6; fist(g, f.x + Math.cos(f.ang) * k * 6, f.y + Math.sin(f.ang) * k * 6, f.ang, 0.9, a, ['#3a1a10', '#f0c8a0', '#fff4e8']); if (A < 0.05) this.finOnce(f, 'h', () => this.finChips(f.x + Math.cos(f.ang) * 8, f.y, WIND, 3, 60, 10, true)); },
  fin_cBBore(g, f, A, u, w, ground) { // 마지막 일격이 공기를 뚫고 앞으로: 흙이 양옆으로 갈라 튄다
    const c = Math.cos(f.ang), s = Math.sin(f.ang), k = ease(cl(A / 0.2)), a = fade(A, f, 0.4), d = f.len * k;
    if (ground) { for (let i = 0; i * 7 < d; i++) for (const sd of [-1, 1]) { const x = f.x + c * i * 7 - s * sd * (6 + rnd(i) * 3), y = f.y + 4 + s * i * 7 + c * sd * (4 + rnd(i) * 2); g.fillStyle = hexA(DUST[1], a * 0.7); g.fillRect(R(x), R(y), 2, 1); } return; }
    this.finOnce(f, 's', () => { sfx('heavySwing', { vol: 0.9, rate: 0.8 }); });
    for (let i = 0; i < 6; i++) streak(g, f.x + c * d + -s * (i - 2.5) * 3, f.y - 6 + s * d + c * (i - 2.5) * 2, f.ang, d * 0.8, i % 2 ? WIND[1] : WIND[2], a * 0.6);
    fist(g, f.x + c * d, f.y - 6 + s * d, f.ang, 1.5, a, WIND);
  },
  fin_cBSkyFist(g, f, A, u, w, ground) { // 하늘에서 거대한 바람 주먹이 내리꽂힌다
    const q = A - f.at, a = fade(A, f, 0.5);
    if (ground) { if (q < 0) { const k = cl(A / f.at); ditherShape(g, (s) => blobPts(f.x, f.y, 26 * k, 5, s, 0.45), '#000000', 0.35 * k, 1.4); } else { f.cr ||= Array.from({ length: 9 }, (_, i) => crackPts(f.x, f.y, i * TAU / 9 + f.seed, 30 + rnd(i) * 16, i + 51)); for (const c of f.cr) crack(g, c, ease(cl(q / 0.15)), 2.4, a); } return; }
    if (q < 0) { const k = cl(A / f.at), y = f.y - 140 * (1 - k * k); fist(g, f.x, y, Math.PI / 2, 3.2, cl(A / 0.2), WIND); for (let i = 0; i < 5; i++) streak(g, f.x - 10 + i * 5, y - 28, -Math.PI / 2, 24, WIND[2], 0.5); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, EARTH, 30, 200, 80); this.finChips(f.x, f.y - 6, WIND, 20, 220, 30, true); });
    if (q < 0.25) fist(g, f.x, f.y - 2, Math.PI / 2, 3.2, 1 - q / 0.25, WIND);
    const k = ease(cl(q / 0.4)); for (let i = 0; i < 14; i++) { const an = i * TAU / 14, d = 16 + k * 60; streak(g, f.x + Math.cos(an) * d, f.y - 3 + Math.sin(an) * d * 0.5, an, 12, WIND[1], (1 - k) * 0.8); }
  },

  // ── 무영보 ──
  fin_cBSteps(g, f, A, u, w, ground) { // 그림자 발자국이 남았다가 먹물 가시로 터진다
    const n = f.n, a = fade(A, f, 0.4);
    for (let i = 0; i <= n; i++) { const q = i / n, L = Math.hypot(f.x2 - f.x1, f.y2 - f.y1) || 1, nx = -(f.y2 - f.y1) / L, ny = (f.x2 - f.x1) / L, sd = i % 2 ? 2.5 : -2.5, x = lerp(f.x1, f.x2, q) + nx * sd, y = lerp(f.y1, f.y2, q) + ny * sd + 2;
      if (ground) { if (A < f.at + 0.1) { g.fillStyle = hexA(INK[1], 0.85); g.fillRect(R(x) - 1, R(y), 3, 2); g.fillRect(R(x), R(y) - 1, 1, 1); } continue; }
      if (A < f.at) continue; const k = ease(cl((A - f.at - q * 0.1) / 0.08)), h = 9 * k * (1 - cl((A - f.at - 0.3) / 0.3));
      if (h > 1) for (const l of [-0.3, 0.3]) { const pts = []; for (let j = 0; j <= 5; j++) { const t = j / 5; pts.push([x + l * h * t * t, y - h * t]); } stampLine(g, pts, (t) => Math.max(1, 2.2 * (1 - t)), INK, a); } }
    if (!ground && A > f.at) this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 0.9 }));
  },
  fin_cBPin(g, f, A, u, w, ground) { // 지나간 적의 그림자에 칼이 꽂혀 발이 묶인다
    if (!follow(f, w)) return; const a = fade(A, f, 0.3), k = ease(cl(A / 0.1));
    if (ground) { ditherShape(g, (s) => blobPts(f.x + 3, f.y + 3, 9, 2, s, 0.4), INK[0], a * 0.7, 1.3); return; }
    knife(g, f.x + 6, f.y + 2 - (1 - k) * 20, Math.PI / 2, a, 1, SHADEF); if (A < 0.12) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.4, rate: 1.8 }); this.finChips(f.x + 6, f.y + 2, SHADOW, 6, 50, 20); });
  },
  fin_cBReturn(g, f, A, u, w, ground) { if (ground || A < f.at) return; const k = ease(cl((A - f.at) / 0.15)), a = fade(A, f, 0.25) * 0.85, x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), face = f.x2 >= f.x ? 1 : -1;
    for (let i = 1; i <= 3; i++) { const q = Math.max(0, k - i * 0.12); cloneDraw(this, g, w, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q), a * 0.25, face, SHADEF, A); } cloneDraw(this, g, w, x, y, a, face, SHADEF, A); this.finOnce(f, 's', () => sfx('dash', { vol: 0.5, rate: 1.3 })); },
  fin_cBCut(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const k = ease(cl(A / 0.08)), a = 1 - cl((A - 0.12) / 0.2), c = Math.cos(f.ang), s = Math.sin(f.ang), L = 14;
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.35, rate: 1.5 }); this.finChips(f.x, f.y - 8, BLOOD, 4, 70, 30); });
    cutLine(g, f.x - c * L, f.y - 8 - s * L * 0.7, lerp(f.x - c * L, f.x + c * L, k), lerp(f.y - 8 - s * L * 0.7, f.y - 8 + s * L * 0.7, k), 2.4, SHADOW, a, 4); },
  fin_cBRing6(g, f, A, u, w, ground) { // 잔상 여섯이 둘러서서 한꺼번에 꿰뚫는다
    if (ground) return; follow(f, w); const k = cl(A / 0.15), dash = ease(cl((A - f.at + 0.08) / 0.08)), a = fade(A, f, 0.3) * 0.85;
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.5, d = 30 * (1 - dash * 0.6), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; cloneDraw(this, g, w, x, y, a * k, Math.cos(an) > 0 ? -1 : 1, SHADEF, A); if (dash > 0) knife(g, lerp(x, f.x, dash * 0.7), lerp(y, f.y, dash * 0.7) - 9, an + Math.PI, a, 1, SHADEF); }
    if (A > f.at) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.9, rate: 1.1 }); this.finChips(f.x, f.y - 8, BLOOD, 20, 150, 40); this.finChips(f.x, f.y - 8, SHADOW, 14, 120, 30, true); });
  },

  // ── 질풍참 ──
  fin_cBScar(g, f, A, u, w, ground) { // 지나간 길에 남은 바람 자국이 늦게 한 번 더 긋는다
    if (ground) return; const a0 = (1 - cl(A / 0.3)) * 0.6, q = A - f.at;
    if (a0 > 0) FX.dLine(g, f.x1, f.y1 - 8, f.x2, f.y2 - 8, WIND[1], 0.8, a0, WIND[2]);
    if (q >= 0) { const k = ease(cl(q / 0.1)), a = 1 - cl((q - 0.15) / 0.3); this.finOnce(f, 's', () => sfx('swing', { vol: 0.5, rate: 1.4 }));
      cutLine(g, f.x1, f.y1 - 8, lerp(f.x1, f.x2, k), lerp(f.y1 - 8, f.y2 - 8, k), 3, WIND, a, 5); }
  },
  fin_cBSuck(g, f, A, u, w, ground) { // 길 양옆의 바람이 길 쪽으로 빨려 든다
    if (ground) return; const k = cl(A / f.max), a = (1 - k) * 0.8, L = Math.hypot(f.x2 - f.x1, f.y2 - f.y1) || 1, nx = -(f.y2 - f.y1) / L, ny = (f.x2 - f.x1) / L;
    for (let i = 0; i < 10; i++) { const q = (i + 0.5) / 10, sd = i % 2 ? 1 : -1, d = 50 * (1 - k), x = lerp(f.x1, f.x2, q) + nx * sd * d, y = lerp(f.y1, f.y2, q) - 6 + ny * sd * d * 0.7; streak(g, x, y, Math.atan2(ny * sd, nx * sd), 14, WIND[i % 3 ? 1 : 2], a); }
  },
  fin_cBCrescent(g, f, A, u, w, ground) { const o = w.hobj?.[f.oid]; if (!o || ground) return; const a = 1 - cl((A - 0.55) / 0.2);
    ditherShape(g, FX.crescPts(o.x, o.y, o.ang, 11, 4, 2.4), WIND[1], a * 0.85, 1.6); ditherShape(g, FX.crescPts(o.x + Math.cos(o.ang), o.y + Math.sin(o.ang), o.ang, 10, 2, 2.0), WIND[2], a, 1.2);
    if (Math.random() < 0.5) this.parts.push({ x: o.x, y: o.y, vx: 0, vy: -10, t: 0.3, max: 0.3, color: WIND[2], g: 0, size: 1 }); this.finOnce(f, 's', () => sfx('swing', { vol: 0.4, rate: 1.1 })); },

  // ── 공허 일격 ──
  fin_cBVCrack(g, f, A, u, w, ground) { const k = ease(cl(A / 0.12)), a = fade(A, f, 0.6);
    if (ground) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y, f.a0 + i * TAU / 4, 52, i + 61)); for (const c of f.cr) crack(g, c, k, 2.4, a, VOID[2]); return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y, VOID, 12, 100, 40, true); });
    if (Math.random() < 0.3 * a) { const c = f.cr?.[R(Math.random() * 3)]; const q = c?.[R(Math.random() * (c.length - 1))]; if (q) this.parts.push({ x: q[0], y: q[1], vx: 0, vy: -18, t: 0.6, max: 0.6, color: VOID[2], g: -4, size: 1, glow: true }); } },
  fin_cBRift(g, f, A, u, w, ground) { // 공허의 틈: 세로로 찢긴 어둠이 열려 둘레를 끌어당긴다 (5단계: 닫히며 한 점으로)
    if (ground) return; const open = ease(cl(A / 0.25)), close = f.close ? cl((A - f.close) / 0.08) : cl((A - f.max + 0.3) / 0.3), wd = 5 * open * (1 - close), Hh = 22 * (1 - close * 0.7), x = f.x, y = f.y - 14;
    if (wd > 0.4) { const pts = (s) => { const o = []; for (let i = 0; i <= 10; i++) { const q = i / 10; o.push([x + Math.sin(Math.PI * q) * wd * s * (0.8 + rnd(i) * 0.4), y - Hh / 2 + Hh * q]); } for (let i = 10; i >= 0; i--) { const q = i / 10; o.push([x - Math.sin(Math.PI * q) * wd * s * (0.8 + rnd(i + 9) * 0.4), y - Hh / 2 + Hh * q]); } return o; };
      ditherShape(g, (s) => pts(s * 1.6), VOID[1], 0.6, 1.4); ditherShape(g, pts, '#000000', 0.95, 1.1); g.fillStyle = hexA(VOID[2], 0.9); for (let i = 0; i < 4; i++) g.fillRect(R(x + (rnd(i + R(A * 8)) - 0.5) * wd), R(y - Hh / 2 + rnd(i * 3 + R(A * 8)) * Hh), 1, 1); }
    if (Math.random() < 0.5 * (1 - close)) { const an = Math.random() * TAU, d = 30 + Math.random() * 20; this.parts.push({ x: x + Math.cos(an) * d, y: y + Math.sin(an) * d * 0.6, vx: -Math.cos(an) * d * 2, vy: -Math.sin(an) * d * 1.2, t: 0.45, max: 0.45, color: Math.random() < 0.5 ? VOID[2] : VOID[1], g: 0, size: 1, glow: true }); }
    this.finOnce(f, 's', () => sfx('windup', { vol: 0.6, rate: 0.6 }));
    if (f.close && A > f.close) { const q = A - f.close; this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(x, y + 10, VOID, 30, 200, 40, true); this.finChips(x, y + 14, ['#000', '#1a0a2a', '#6a4a9a'], 16, 120, 30); });
      const k = ease(cl(q / 0.35)), a = 1 - k; for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.2, d = 6 + k * 46; FX.shard(g, x + Math.cos(an) * d, y + 10 + Math.sin(an) * d * 0.55, an, 7 * (1 - k * 0.5), 1.8, VOID, a); } }
  },
  fin_cBVHand(g, f, A, u, w, ground) { // 틈에서 공허의 손이 거꾸로 내리꽂혀 적을 친다
    if (ground) return; follow(f, w); const k = A < 0.2 ? ease(A / 0.2) : 1, a = fade(A, f, 0.25), x = f.x, y = f.y - 46 + k * 30;
    g.save(); g.translate(R(x), R(y)); g.scale(1, -1); boneHand(g, 0, 0, 22, A < 0.2 ? 1 : 0.2, a, VOID, 0); g.restore();
    if (A > 0.2) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); this.finChips(f.x, f.y - 10, VOID, 14, 120, 30, true); });
  },

  // ── 귀참 ──
  fin_cBWound(g, f, A, u, w, ground) { // 참격이 지나간 자리에 칼자국이 걸려 있다가 벌어지며 피를 뿜는다
    if (ground) return; const q = A - f.at, L = Math.hypot(f.x2 - f.x, f.y2 - f.y) || 1, n = Math.max(3, R(L / 30));
    for (let i = 0; i < n; i++) { const t0 = (i + 0.2) / n, t1 = (i + 0.8) / n, x1 = lerp(f.x, f.x2, t0), y1 = lerp(f.y, f.y2, t0) - 8, x2 = lerp(f.x, f.x2, t1), y2 = lerp(f.y, f.y2, t1) - 8 + (i % 2 ? 3 : -3);
      if (q < 0) { g.fillStyle = hexA(STEEL[2], 0.6 * cl(A / 0.15)); const m = R(Math.hypot(x2 - x1, y2 - y1)); for (let j = 0; j < m; j += 2) g.fillRect(R(lerp(x1, x2, j / m)), R(lerp(y1, y2, j / m)), 1, 1); continue; }
      const a = 1 - cl((q - 0.2) / 0.4); cutLine(g, x1, y1, x2, y2, 2.4 * ease(cl(q / 0.1)), BLOOD, a, 2); }
    if (q >= 0) this.finOnce(f, 'o', () => { sfx('swing', { vol: 0.6, rate: 0.8 }); for (let i = 0; i < n; i++) this.finChips(lerp(f.x, f.x2, (i + 0.5) / n), lerp(f.y, f.y2, (i + 0.5) / n) - 8, BLOOD, 4, 60, 30); });
  },
  fin_cBRend(g, f, A, u, w, ground) { if (!ground) return; const k = ease(cl(A / 0.2)), a = fade(A, f, 0.5); f.cr ||= linePts(f.x, f.y, f.x2, f.y2, f.seed, 3); crack(g, f.cr, k, 3, a, STEEL[1]);
    f.c2 ||= linePts(f.x, f.y + 1, f.x2, f.y2 + 1, f.seed + 9, 2); crack(g, f.c2, k, 1.4, a * 0.7); },
  fin_cBXCut(g, f, A, u, w, ground) { if (ground || A < f.d) return; const q = A - f.d, k = ease(cl(q / 0.08)), a = 1 - cl((q - 0.12) / 0.25);
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.7, rate: 1.1 })); cutLine(g, f.x, f.y - 8, lerp(f.x, f.x2, k), lerp(f.y - 8, f.y2 - 8, k), 4, ['#10101a', '#b8c0d8', '#ffffff'], a, 8); },
  fin_cBGuillo(g, f, A, u, w, ground) { // 하늘에 큰 귀신 칼이 걸려 떨다가 떨어져 땅을 가른다
    const q = A - f.at, a = fade(A, f, 0.4), c = Math.cos(f.ang), s = Math.sin(f.ang);
    if (ground) { if (q < 0) { const k = cl(A / f.at); g.fillStyle = hexA('#000000', 0.3 * k); const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); for (let i = 0; i < L; i += 2) g.fillRect(R(f.x + c * i), R(f.y + s * i), 1, 2); }
      else { f.cr ||= linePts(f.x, f.y + 2, f.x2, f.y2 + 2, 77, 4); crack(g, f.cr, ease(cl(q / 0.15)), 4, a, '#9ab0ff'); } return; }
    const drop = q < 0 ? 0 : ease(cl(q / 0.08)), sh = q < 0 && q > -0.4 ? Math.sin(A * 70) * 1.5 : 0, y = f.my - 90 + drop * 84, im = sprite('weapon_knight_sword', 'brightness(1.6) saturate(0.3) hue-rotate(180deg)');
    if (im && (q < 0.25)) { g.save(); g.globalAlpha = (q < 0 ? cl(A / 0.3) : 1 - cl(q / 0.25)) * 0.9; g.translate(R(f.mx + sh), R(y)); g.rotate(Math.PI); g.drawImage(im, -im.width * 2, -im.height * 4, im.width * 4, im.height * 4); g.restore(); }
    if (q < 0 && Math.random() < 0.3) this.parts.push({ x: f.mx + (Math.random() - 0.5) * 16, y: f.my - 70, vx: 0, vy: 12, t: 0.5, max: 0.5, color: '#c8d8ff', g: 0, size: 1, glow: true });
    if (q >= 0) this.finOnce(f, 'b', () => { sfx('heavySwing', { vol: 1, rate: 0.5 }); const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); for (let i = 0; i < 6; i++) this.finChips(f.x + c * L * i / 5, f.y + s * L * i / 5, EARTH, 6, 100, 60); this.finChips(f.mx, f.my, STEEL, 16, 160, 40, true); });
  },

  // ── 광란 ──
  fin_cBSpray(g, f, A, u, w, ground) { if (ground) return; const p = w.player, k = cl(A / 0.15), a = 1 - cl((A - 0.3) / 0.3); this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.6, rate: 1.4 }); this.finChips(p.x, p.y - 10, BLOOD, 14, 120, 50); });
    f.pts.forEach(([x2, y2], i) => { for (let j = 0; j < 4; j++) { const q = cl(k - j * 0.06); drop(g, lerp(p.x, x2, q), lerp(p.y - 10, y2 - 8, q) - Math.sin(Math.PI * q) * 8, 1.6 - j * 0.2, BLOOD, a); } }); },
  fin_cBSteam(g, f, A, u, w, ground) { if (ground) return; const p = w.player, a = fade(A, f, 0.5); if (Math.random() < 0.5 * a) this.parts.push({ x: p.x + (Math.random() - 0.5) * 10, y: p.y - 4 - Math.random() * 14, vx: (Math.random() - 0.5) * 8, vy: -18, t: 0.6, max: 0.6, color: Math.random() < 0.6 ? BLOOD[1] : BLOOD[2], g: -6, size: 1 });
    if (Math.random() < 0.08 * a) this.parts.push({ x: p.x + (Math.random() - 0.5) * 8, y: p.y - 10, vx: 0, vy: 10, t: 0.5, max: 0.5, color: BLOOD[1], g: 200, size: 1, floor: p.y + 2 }); },
  fin_cBBlade(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const x2 = f.x, y2 = f.y - 6, k = cl(A / f.ft), x = lerp(f.sx, x2, k), y = lerp(f.sy, y2, k), an = Math.atan2(y2 - f.sy, x2 - f.sx);
    if (k < 1) { knife(g, x, y, an, 1, 1, BLOODF); for (let i = 1; i < 5; i++) { g.fillStyle = hexA(BLOOD[1], 0.6 * (1 - i / 5)); g.fillRect(R(x - Math.cos(an) * i * 3), R(y - Math.sin(an) * i * 3), 1, 1); } }
    else this.finOnce(f, 'h', () => { sfx('swing', { vol: 0.4, rate: 1.6 }); this.finChips(x2, y2, BLOOD, 8, 80, 30); }); },
  fin_cBBurst(g, f, A, u, w, ground) { // 끓던 피가 터진다: 핏방울이 사방으로 · 바닥에 튄 자국
    const p = w.player, k = ease(cl(A / 0.35)), a = 1 - cl((A - 0.35) / 0.5);
    if (ground) { for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + rnd(i) * 0.4, d = 30 + rnd(i * 3) * 46 * k; ditherShape(g, (s) => blobPts(p.x + Math.cos(an) * d, p.y + 2 + Math.sin(an) * d * 0.5, 2 + rnd(i) * 3, i, s * k, 0.5), BLOOD[0], a * 0.8, 1.3); } return; }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.9, rate: 0.6 }); this.finChips(p.x, p.y - 10, BLOOD, 28, 180, 60); });
    for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + rnd(i + 5) * 0.3, d = 6 + k * 72 * (0.6 + rnd(i) * 0.4); drop(g, p.x + Math.cos(an) * d, p.y - 10 + Math.sin(an) * d * 0.55 + k * k * 10, 1.8, BLOOD, a); }
  },
  fin_cBRaid(g, f, A, u, w, ground) { // 피 잔상이 둘레 적을 차례로 베고 내 자리로 돌아온다
    if (ground) return; const p = w.player, pts = f.ids.map((id, i) => { const e = enemyAt(w, id); return e ? [e.x, e.y] : f.pts[i]; }), seq = [[p.x, p.y], ...pts, [p.x, p.y]], T = 0.16, t = A - 0.14;
    if (t < 0) return; const i = Math.min(seq.length - 2, Math.floor(t / T)), k = ease(cl((t - i * T) / (T * 0.6))), [x1, y1] = seq[i], [x2, y2] = seq[i + 1], x = lerp(x1, x2, k), y = lerp(y1, y2, k), a = fade(A, f, 0.25) * 0.9;
    for (let j = 1; j <= 3; j++) { const q = Math.max(0, k - j * 0.15); cloneDraw(this, g, w, lerp(x1, x2, q), lerp(y1, y2, q), a * 0.25, x2 >= x1 ? 1 : -1, BLOODF, A, BLOOD); }
    cloneDraw(this, g, w, x, y, a, x2 >= x1 ? 1 : -1, BLOODF, A, BLOOD);
    if (k >= 1 && i < pts.length) this.finOnce(f, 'h' + i, () => { sfx('swing', { vol: 0.6, rate: 1.2 }); this.finChips(x2, y2 - 8, BLOOD, 12, 120, 40); f.cut ||= []; f.cut.push([x2, y2, A]); });
    for (const [cx, cy, t0] of f.cut || []) { const q = A - t0; if (q < 0.3) cutLine(g, cx - 12, cy - 14, cx + 12, cy - 2, 3, BLOOD, 1 - q / 0.3, 4); }
  },
};

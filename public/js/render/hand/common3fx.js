// 누구나 쓰는 스킬 (common.js 31~45번째 · 숨은 각인) 핵 단계 그림 (sim/hand/common3.js 의 사건 { t: 'fin', s: 'cC…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 고기 · 뼈 · 식칼 · 금 · 쇠 거울 · 낙인 · 족쇄 · 무덤 손 · 혼 · 물 · 독 · 피 · 칼금 · 북 · 깃창 · 도끼 · 마력 방울 · 낫 · 먹물 손 · 빛 화살 · 발굽 · 짐승 뿔 · 용암 (맨 원 · 원뿔 · 빛기둥 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite, frames } from '../assets.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const BLOOD = ['#2a0606', '#a01818', '#f06050'], MEAT = ['#3a1010', '#b04838', '#f0a088'], BONE = ['#3a3426', '#c8bc9a', '#f4ecd6'], STEEL = ['#16161e', '#8a90a0', '#eef2ff'];
const MIRROR = ['#1a2238', '#8ab0d8', '#ffffff'], CURSE = ['#14061e', '#7a2aa8', '#e0a0ff'], BRAND = ['#2a0a04', '#e05a1a', '#ffd070'], SOUL = ['#06141e', '#3a9ab8', '#c8f4ff'];
const WATER = ['#0a2038', '#3a8ad0', '#c8ecff'], VENOM = ['#122008', '#5aa020', '#c8f070'], GOLD = ['#3a2a06', '#d8a830', '#fff4c0'], ARC = ['#140a2a', '#8a5ae8', '#ecdcff'];
const INK = ['#040308', '#1c1424', '#5a4470'], EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], LAVA = ['#2a0804', '#e0501a', '#ffe070'], OBS = ['#06060a', '#2a2436', '#8a80a8'], WOOD = ['#1e140a', '#6a4626', '#a07848'];
const follow = (f, w, key = 'id') => { const e = enemyAt(w, f[key]); if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const blob = (g, x, y, r, sd, col, a, sy = 0.55) => ditherShape(g, (s) => blobPts(x, y, r, sd, s, sy), col, a, 1.35);
// 땅의 금 (끝으로 갈수록 가늘게)
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, wd, a, glow) {
  const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), ww = Math.max(1, wd * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - ww / 2), R(y - ww / 2), R(ww), R(ww)); if (glow && ww > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 줄을 따라 흔들리는 금 (from → to)
function seamPts(x1, y1, x2, y2, seed, n = 14, amp = 2) { const o = []; for (let i = 0; i <= n; i++) { const q = i / n; o.push([lerp(x1, x2, q) + (i && i < n ? (rnd(seed + i) - 0.5) * amp * 2 : 0), lerp(y1, y2, q) + (i && i < n ? (rnd(seed * 3 + i) - 0.5) * amp : 0)]); } return o; }
// 무기 그림 하나 (0x72) 를 돌려서 — (x, y) 가운데
function weapon(g, name, x, y, ang, a = 1, sc = 1, tint = '') { const im = sprite(name, tint); if (!im) return; g.save(); g.globalAlpha = a; g.translate(R(x), R(y)); g.rotate(ang); g.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); g.restore(); }
// 사슬 (작은 고리들)
function chain(g, x1, y1, x2, y2, a, P = STEEL, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.floor(L / 3.5)), flat = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  for (let i = 0; i <= n; i++) { const q = i / n, x = R(lerp(x1, x2, q)), y = R(lerp(y1, y2, q) + Math.sin(Math.PI * q) * sag);
    g.fillStyle = hexA(P[0], a); if (i % 2) { if (flat) g.fillRect(x - 1, y - 1, 3, 1); else g.fillRect(x - 1, y - 1, 1, 3); continue; }
    g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 1, y + 2, 3, 1); g.fillRect(x - 2, y - 1, 1, 3); g.fillRect(x + 2, y - 1, 1, 3); g.fillStyle = hexA(P[1], a); g.fillRect(x - 1, y - 1, 3, 1); g.fillStyle = hexA(P[2], a); g.fillRect(x, y, 1, 1); }
}
// 물방울 (아래 둥글고 위 뾰족)
function drop(g, x, y, s, P, a) { ditherShape(g, (k) => { const o = []; for (let i = 0; i <= 8; i++) { const an = Math.PI * 0.15 + i / 8 * Math.PI * 0.7; o.push([x + Math.cos(an) * s * k, y + Math.sin(an) * s * k]); } o.push([x, y - s * 2 * k]); return o; }, P[1], a, 1.2); g.fillStyle = hexA(P[2], a); g.fillRect(R(x - s * 0.4), R(y - s * 0.2), 1, 1); }
// 손 (손바닥 + 손가락 넷 + 엄지) — (x, y) 손목 · ang 손가락 쪽 · s 크기 · open 0 쥠 ~ 1 폄
function hand(g, x, y, ang, s, open, P, a) {
  const c = Math.cos(ang), sn = Math.sin(ang), nx = -sn, ny = c, at = (f, o) => [x + c * f * s + nx * o * s, y + sn * f * s + ny * o * s];
  FX.outl(g, [at(0, -2), at(0, 2), at(4, 3), at(5, 0), at(4, -3)], P, a, false);
  for (let i = 0; i < 4; i++) { const o = -2.2 + i * 1.45, L = (i === 1 || i === 2 ? 5 : 4) * (0.35 + open * 0.65), bend = (1 - open) * 2.5, b = at(4.5, o), t = at(4.5 + L, o + (i - 1.5) * open * 0.6 - bend * 0.2), t2 = [t[0] - c * bend * s, t[1] - sn * bend * s];
    stampLine(g, [b, t, t2], () => Math.max(1, s * 0.9), P, a); }
  stampLine(g, [at(1.5, 2.4), at(3.5, 4 + open * 1.5)], () => Math.max(1, s * 0.9), P, a);
}
// 혼 (눈 둘 · 꼬리가 흔들리며 가늘게)
function wisp(g, x, y, s, t, a, P = SOUL) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([x + Math.sin(t * 9 + i * 0.8) * i * 0.5, y + i * s * 1.2]); stampLine(g, pts, (q) => Math.max(1, s * 2.2 * (1 - q * 0.8)), P, a); g.fillStyle = hexA('#04080c', a); g.fillRect(R(x - s * 0.7), R(y - s * 0.2), 1, 1); g.fillRect(R(x + s * 0.5), R(y - s * 0.2), 1, 1); }
// 혼이 섞인 사람 그림 (그림 이름 base 의 동작 kind)
const spriteOf = (base, kind, i, tint, flip) => { const fs = frames(base, kind); if (!fs?.length) return null; return sprite(fs[i % fs.length], tint, false, flip); };
const GHOST_RED = 'brightness(0.55) sepia(1) hue-rotate(-30deg) saturate(3) brightness(1.4)', GHOST_BLUE = 'grayscale(1) brightness(0.9) sepia(1) hue-rotate(160deg) saturate(2.4) brightness(1.3)';
const puff = (r, x, y, P, n = 4, up = 18) => { for (let i = 0; i < n; i++) r.parts.push({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 20, vy: -up * (0.5 + Math.random()), t: 0.7, max: 0.7, color: P[1 + (i % 2)], g: -6, size: 1 }); };
// 칼금 (가는 빛 줄 · 가운데 굵게)
function slit(g, x1, y1, x2, y2, wd, P, a) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  ditherShape(g, (s) => [[x1, y1], [lerp(x1, x2, 0.5) + nx * wd * s, lerp(y1, y2, 0.5) + ny * wd * s], [x2, y2], [lerp(x1, x2, 0.5) - nx * wd * s * 0.5, lerp(y1, y2, 0.5) - ny * wd * s * 0.5]], P[1], a, 1.8);
  g.fillStyle = hexA(P[2], a); const m = Math.ceil(l); for (let i = 2; i < m - 2; i++) g.fillRect(R(x1 + dx * i / m), R(y1 + dy * i / m), 1, 1); }

export const Common3FxMethods = {
  // ── 도륙 ──
  fin_cCHook(g, f, A, u, w, ground) { // 고기 갈고리가 날아가 걸고 끌어온다
    if (ground) return; follow(f, w); const p = w.player, k = ease(cl(A / 0.12)), a = fade(A, f, 0.15);
    const hx = lerp(p.x, f.x, k), hy = lerp(p.y - 8, f.y - 6, k); chain(g, p.x, p.y - 8, hx, hy, a, STEEL, 3 * (1 - k));
    const an = Math.atan2(hy - p.y + 8, hx - p.x); stampLine(g, [[hx, hy], [hx + Math.cos(an) * 4, hy + Math.sin(an) * 4], [hx + Math.cos(an + 2.2) * 5, hy + Math.sin(an + 2.2) * 5]], () => 1.6, STEEL, a);
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.6, rate: 0.9 }); this.finChips(f.x, f.y - 6, BLOOD, 6, 70, 30); }); },
  fin_cCGore(g, f, A, u, w, ground) { // 바퀴에 베인 피가 바닥에 뿌려진 자국
    const a = fade(A, f, 0.8), k = ease(cl(A / 0.2));
    if (ground) { for (let i = 0; i < 5; i++) { const d = 4 + i * 4 * k, x = f.x + Math.cos(f.ang + (rnd(f.seed + i) - 0.5) * 0.5) * d, y = f.y + Math.sin(f.ang) * d * 0.5 + 2; blob(g, x, y, 2.6 - i * 0.35, f.seed + i, BLOOD[i ? 1 : 0], a * 0.8, 0.6); } return; }
    if (A < 0.3) for (let i = 0; i < 3; i++) { const an = f.ang + (i - 1) * 0.35, d = 4 + k * 14; drop(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.5 + k * k * 6, 1.2, BLOOD, 1 - cl(A / 0.3)); } },
  fin_cCBones(g, f, A, u, w, ground) { // 뼈를 발라낸다: 갈비 · 뼈 조각이 몸에서 사방으로
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.3)), a = fade(A, f, 0.3);
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1.4 }); this.finChips(f.x, f.y - 8, BONE, 10, 120, 50); this.finChips(f.x, f.y - 8, BLOOD, 6, 80, 30); });
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, d = 4 + k * 22, x = f.x + Math.cos(an) * d, y = f.y - 8 + Math.sin(an) * d * 0.6 + k * k * 8, r = an + A * 12;
      stampLine(g, [[x - Math.cos(r) * 3, y - Math.sin(r) * 3], [x + Math.cos(r) * 3, y + Math.sin(r) * 3]], () => 1.4, BONE, a); g.fillStyle = hexA(BONE[2], a); g.fillRect(R(x + Math.cos(r) * 3.5), R(y + Math.sin(r) * 3.5), 1, 1); } },
  fin_cCCleaver(g, f, A, u, w, ground) { // 도살장의 큰 식칼이 하늘에서 내리찍혀 땅에 박힌다
    const at = f.at, k = cl(A / at), a = fade(A, f, 0.35);
    if (ground) { if (A < at) { blob(g, f.x, f.y + 2, 6 + k * 10, 3, '#000000', 0.3 * k); return; } f.cr ||= Array.from({ length: 6 }, (_, i) => crackPts(f.x, f.y + 1, i * TAU / 6 + 0.3, 22 + rnd(i) * 12, i + 9));
      for (const c of f.cr) crack(g, c, ease(cl((A - at) / 0.15)), 2, a, BLOOD[1]); blob(g, f.x, f.y + 1, 14, 5, BLOOD[0], a * 0.6, 0.5); return; }
    const y = A < at ? lerp(f.y - 110, f.y - 16, k * k) : f.y - 16, sc = 3.2;
    weapon(g, 'weapon_cleaver', f.x, y, Math.PI + f.ang * (A < at ? 1 : 0.6), a, sc, A < at ? 'brightness(1.15)' : '');
    if (A < at) for (let i = 1; i < 5; i++) { g.fillStyle = hexA(STEEL[2], 0.4 * (1 - i / 5)); g.fillRect(R(f.x - 6 + i * 3), R(y - 20 - i * 7), 1, 6); }
    else this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 1, rate: 0.55 }); this.finChips(f.x, f.y, EARTH, 18, 150, 70); this.finChips(f.x, f.y - 6, BLOOD, 14, 140, 50); }); },

  // ── 반격의 벽 ──
  fin_cCWallRise(g, f, A, u, w, ground) { // 앞에 서는 쇠벽 (5단계는 거울) — 막을 때마다 새김이 쌓인다
    if (ground) return; const p = w.player; if (!p.buffs.ironWall) { f.t = 0; return; }
    const an = Math.atan2(p.aimY, p.aimX), c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c, cx = p.x + c * 16, cy = p.y - 8 + s * 10, k = ease(cl(A / 0.25)), H2 = 14 * k, W2 = 12, a = fade(A, f, 0.3) * 0.92, P = f.mirror ? MIRROR : STEEL;
    const cols = []; for (let t = -W2; t <= W2; t += 1) cols.push([cx + nx * t - c * 2, cy + ny * t * 0.6 + 6, Math.abs(t) > W2 - 1.5 || R(t + W2) % 6 === 0]); // 판을 한 줄씩 (두께는 겨눈 쪽으로 3)
    g.fillStyle = hexA(P[0], a); for (const [x, y] of cols) g.fillRect(R(x) - 1, R(y - H2) - 1, 5, R(H2) + 2);
    for (const [x, y, sm] of cols) { g.fillStyle = hexA(sm ? P[1] : P[1], a); g.fillRect(R(x), R(y - H2), 3, R(H2)); g.fillStyle = hexA(P[2], a * 0.85); g.fillRect(R(x), R(y - H2), sm ? 1 : 3, 1); if (sm) { g.fillStyle = hexA(P[0], a * 0.7); g.fillRect(R(x) + 1, R(y - H2) + 1, 1, R(H2) - 1); } }
    const tops = cols.map(([x, y]) => [x + 1, y - H2]);
    if (f.mirror) { const sh = (A * 30) % 40 - 10; for (let i = 0; i < 4; i++) { const t2 = cl((sh + i) / 24), q = tops[R(t2 * (tops.length - 1))]; g.fillStyle = hexA('#ffffff', a * 0.7); g.fillRect(R(q[0]), R(q[1] + 2 + i), 1, 1); } }
    const n = this._cCNotch?.[f.sid] || 0; for (let i = 0; i < n; i++) { const q = tops[R((i + 0.5) / 5 * (tops.length - 1))]; g.fillStyle = hexA('#ff7a3a', a); g.fillRect(R(q[0]), R(q[1] + 3), 1, 4); g.fillStyle = hexA('#ffe0a0', a); g.fillRect(R(q[0]), R(q[1] + 4), 1, 1); } },
  fin_cCWallNotch(g, f) { (this._cCNotch ||= {})[f.sid] = f.n; f.t = 0; },
  fin_cCCounterCrack(g, f, A, u, w, ground) { // 막은 자리에서 때린 놈 발밑까지 땅이 갈라져 튄다
    const e = follow(f, w), a = fade(A, f, 0.3), k = ease(cl(A / 0.2)); f.x2 = e ? e.x : f.x2; f.y2 = e ? e.y : f.y2;
    if (ground) { f.pts ||= seamPts(f.x, f.y + 2, f.x2, f.y2 + 2, f.seed, 12, 4); crack(g, f.pts, k, 2.4, a, '#ffb060'); return; }
    if (A > 0.2) this.finOnce(f, 'h', () => { sfx('crack', { vol: 0.5, rate: 1.2 }); this.finChips(f.x2, f.y2, EARTH, 10, 110, 70); });
    if (A > 0.2 && A < 0.45) for (let i = 0; i < 4; i++) FX.shard(g, f.x2 + (i - 1.5) * 4, f.y2 + 2, -Math.PI / 2 + (i - 1.5) * 0.3, 8 * (1 - cl((A - 0.2) / 0.25)) + 2, 2, EARTH, a); },
  fin_cCGlint(g, f, A, u, w, ground) { if (!ground) FX.glint(g, f.x, f.y, 4 * (1 - A / f.max) + 1, '#cfe8ff', 1 - A / f.max); },
  fin_cCMirrorRay(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w, 'id'), x2 = e ? e.x : f.x2, y2 = e ? e.y - 8 : f.y2 - 8, k = ease(cl(A / 0.08)), a = fade(A, f, 0.25); slit(g, f.x, f.y, lerp(f.x, x2, k), lerp(f.y, y2, k), 2, MIRROR, a); },
  fin_cCWallBurst(g, f, A, u, w, ground) { // 쌓인 분노로 벽째 앞으로 들이받는다: 쇠판 조각 · 흙 물결
    const c = Math.cos(f.a), s = Math.sin(f.a), k = ease(cl(A / 0.25)), a = fade(A, f, 0.4);
    if (ground) { for (let i = -3; i <= 3; i++) { const an = f.a + i * 0.18, d = 20 + k * (56 + f.n * 4); f['c' + i] ||= crackPts(f.x + Math.cos(an) * 14, f.y + Math.sin(an) * 10, an, d, f.seed + i); crack(g, f['c' + i], k, 2, a); } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 0.7 }); this.finChips(f.x + c * 30, f.y + s * 20, EARTH, 14 + f.n * 3, 150, 60); });
    for (let i = 0; i < 5 + f.n; i++) { const an = f.a + (rnd(i + f.seed) - 0.5) * 1.1, d = 14 + k * (40 + rnd(i) * 30); FX.shard(g, f.x + Math.cos(an) * d, f.y - 6 + Math.sin(an) * d * 0.6 - Math.sin(Math.PI * k) * 6, an + A * 9, 6, 2, STEEL, a); } },
  fin_cCMirrorBurst(g, f, A, u, w, ground) { // 거울 성벽이 앞으로 깨져 날아간다: 빛을 비추는 거울 조각
    if (ground) return; const k = ease(cl(A / 0.3)), a = fade(A, f, 0.4);
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.9, rate: 1.4 }); this.finChips(f.x, f.y - 8, MIRROR, 20, 160, 40, true); });
    for (let i = 0; i < 9 + f.n; i++) { const an = f.a + (rnd(i * 3 + f.seed) - 0.5) * 1.5, d = 10 + k * (60 + rnd(i) * 50), x = f.x + Math.cos(an) * d, y = f.y - 8 + Math.sin(an) * d * 0.6, r = an + A * (6 + i);
      FX.outl(g, [[x + Math.cos(r) * 4, y + Math.sin(r) * 4], [x + Math.cos(r + 2.2) * 3, y + Math.sin(r + 2.2) * 3], [x + Math.cos(r + 4) * 2.5, y + Math.sin(r + 4) * 2.5]], MIRROR, a); if ((i + R(A * 20)) % 4 === 0) FX.glint(g, x, y, 3, '#ffffff', a); } },

  // ── 반역의 낙인 ──
  fin_cCBrand(g, f, A, u, w, ground) { // 몸에 찍힌 불 낙인 (부서진 왕관 모양) — 점점 달아오른다
    if (ground) return; if (!follow(f, w)) { f.t = 0; return; } const heat = cl(A / f.max), a = cl(A / 0.15), x = f.x, y = f.y - 22, P = [BRAND[0], heat > 0.6 ? '#ff8a2a' : BRAND[1], BRAND[2]];
    stampLine(g, [[x - 4, y + 2], [x - 4, y - 2], [x - 2, y], [x, y - 3], [x + 1, y - 0.5], [x + 3, y - 2], [x + 4, y + 2], [x - 4, y + 2]], () => 1, P, a);
    g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x) + 1, R(y) - 3, 1, 5); // 금 간 자리
    if (Math.random() < heat * 0.4) this.parts.push({ x: x + (Math.random() - 0.5) * 8, y: y - 2, vx: 0, vy: -16, t: 0.4, max: 0.4, color: BRAND[2], g: -10, size: 1 }); },
  fin_cCBrandBurn(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 1.3 }); this.finChips(f.x, f.y - 16, BRAND, 10, 90, 40, true); }); const k = ease(cl(A / 0.3)), a = fade(A, f, 0.3);
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.5, h = 6 + k * 10; FX.shard(g, f.x + (i - 2) * 3, f.y - 10, an, h, 2, BRAND, a); } },
  fin_cCShackle(g, f, A, u, w, ground) { // 끊어진 족쇄 반쪽이 사슬을 끌며 적에게 날아가 박힌다
    if (ground) return; const e = follow(f, w, 'id'), x2 = e ? e.x : f.x2, y2 = e ? e.y - 8 : f.y2 - 8, k = ease(cl(A / 0.3)), a = fade(A, f, 0.2), x = lerp(f.x, x2, k), y = lerp(f.y, y2, k) - Math.sin(Math.PI * k) * 10;
    if (A < 0.06) this.finOnce(f, 'b', () => { sfx('hitArmor', { vol: 0.5, rate: 1.2 + f.i * 0.1 }); this.finChips(f.x, f.y, STEEL, 4, 80, 20); });
    const tl = Math.max(0, k - 0.25); chain(g, lerp(f.x, x2, tl), lerp(f.y, y2, tl) - Math.sin(Math.PI * tl) * 10, x, y, a, STEEL);
    const an = A * 16 + f.i; stampLine(g, Array.from({ length: 7 }, (_, i) => [x + Math.cos(an + i * 0.5) * 4, y + Math.sin(an + i * 0.5) * 3]), () => 2, STEEL, a); },
  fin_cCCrown(g, f, A, u, w, ground) { // 가장 센 적 머리 위에 왕관이 내려앉았다가 깨진다
    if (ground) return; follow(f, w); const at = f.at, k = ease(cl(A / at)), a = fade(A, f, 0.3), y = f.y - 34 + k * 10;
    if (A < at) { const pts = [[-7, 3], [-7, -3], [-4, 0], [-2, -5], [0, -1], [2, -5], [4, 0], [7, -3], [7, 3]].map(([dx, dy]) => [f.x + dx, y + dy]); FX.outl(g, pts, GOLD, a);
      for (const dx of [-4, 0, 4]) { g.fillStyle = hexA('#d02040', a); g.fillRect(R(f.x + dx), R(y + 1), 1, 1); } if (A > at - 0.25) FX.glint(g, f.x, y - 2, 3 + (A - at + 0.25) * 16, '#fff4c0', 0.8); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.9, rate: 1.1 }); this.finChips(f.x, y, GOLD, 18, 150, 50); this.finChips(f.x, y, CURSE, 10, 100, 30, true); });
    const q = cl((A - at) / 0.5); for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.6, d = q * 24, x = f.x + Math.cos(an) * d, yy = y + Math.sin(an) * d * 0.6 + q * q * 22;
      FX.outl(g, [[x - 2, yy], [x, yy - 3], [x + 2, yy], [x, yy + 1]], GOLD, a * (1 - q)); } },

  // ── 영혼 소집 ──
  fin_cCGraveHand(g, f, A, u, w, ground) { // 적 발밑 땅이 갈라지고 망자의 손이 솟아 발목을 잡는다
    const k = ease(cl(A / 0.2)), a = fade(A, f, 0.35);
    if (ground) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 4 + f.seed, 10, f.seed + i)); for (const c of f.cr) crack(g, c, k, 1.6, a); blob(g, f.x, f.y + 2, 7, f.seed, '#0a0604', a * 0.7, 0.45); return; }
    follow(f, w); if (A < 0.05) this.finOnce(f, 's', () => { sfx('crack', { vol: 0.4, rate: 1.6 }); this.finChips(f.x, f.y + 2, EARTH, 6, 60, 40); });
    for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(f.x - 14, f.y - 30, 28, 33); g.clip(); hand(g, f.x + s * 4, f.y + 3 + (1 - k) * 8, -Math.PI / 2 + s * 0.25, 1, cl(1 - (A - 0.15) / 0.2), ['#14100c', '#7a8068', '#c8ccb0'], a); g.restore(); } },
  fin_cCWail(g, f, A, u, w, ground) { // 혼들이 곡을 한다: 내 둘레로 혼 여섯이 고개를 젖히며 소리를 내뿜는다 (금 간 음파 조각)
    if (ground) return; const k = ease(cl(A / 0.5)), a = fade(A, f, 0.4);
    this.finOnce(f, 's', () => sfx('reaction', { vol: 0.5, rate: 0.6 }));
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.2, d = 12 + k * 50, x = f.x + Math.cos(an) * d, y = f.y - 10 + Math.sin(an) * d * 0.55; wisp(g, x, y - Math.sin(A * 8 + i) * 2, 1.4, A + i, a * 0.85);
      for (let j = 0; j < 3; j++) { const q = 6 + j * 4, ax = x + Math.cos(an) * q, ay = y + Math.sin(an) * q * 0.6, bx = -Math.sin(an) * (2 + j), by = Math.cos(an) * (2 + j) * 0.6; g.fillStyle = hexA(SOUL[2], a * (0.7 - j * 0.2)); g.fillRect(R(ax - bx), R(ay - by), 1, 1); g.fillRect(R(ax), R(ay), 1, 1); g.fillRect(R(ax + bx), R(ay + by), 1, 1); } } },
  fin_cCSoulPop(g, f, A, u, w, ground) { // 흩어지는 혼: 얼굴 조각이 터져 날아간다
    if (ground) return; const k = ease(cl(A / 0.3)), a = fade(A, f, 0.4);
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.6, rate: 1.0 }); this.finChips(f.x, f.y - 8, SOUL, 14, 130, 40, true); });
    for (let i = 0; i < 7; i++) { const an = i * TAU / 7, d = 4 + k * 26; wisp(g, f.x + Math.cos(an) * d, f.y - 10 + Math.sin(an) * d * 0.6 - k * 6, 1, A + i, a * 0.8, CURSE); } },
  fin_cCProcession(g, f, A, u, w, ground) { // 망자의 행렬: 희뿌연 혼 다섯이 줄지어 걸어가며 지나간 자리를 얼린다
    const a = fade(A, f, 0.5), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), nx = -Math.sin(an), ny = Math.cos(an), kk = cl(A / 1.6);
    for (let i = 0; i < f.n; i++) { const q = cl(kk * 1.25 - i * 0.06), off = (i - 2) * 9, x = lerp(f.x, f.x2, q) + nx * off, y = lerp(f.y, f.y2, q) + ny * off;
      if (ground) { for (let j = 1; j < 6; j++) { const qq = Math.max(0, q - j * 0.05); g.fillStyle = hexA(SOUL[1], a * 0.4 * (1 - j / 6)); g.fillRect(R(lerp(f.x, f.x2, qq) + nx * off), R(lerp(f.y, f.y2, qq) + ny * off + 1), 2, 1); } continue; }
      const im = spriteOf('skelet', 'run', R(A * 9 + i), GHOST_BLUE, Math.cos(an) < 0); if (im) { g.save(); g.globalAlpha = a * 0.75 * cl(q * 6); g.drawImage(im, R(x - im.width / 2), R(y - im.height + Math.sin(A * 10 + i) * 1)); g.restore(); }
      else wisp(g, x, y - 12, 2, A + i, a); if (Math.random() < 0.2) this.parts.push({ x, y: y - 8, vx: 0, vy: -10, t: 0.5, max: 0.5, color: SOUL[2], g: -4, size: 1 }); } },

  // ── 물풍선 ──
  fin_cCBubble(g, f, A, u, w, ground) { // 몸을 감싼 물풍선 (출렁이는 테 · 빛 반사 · 안에서 오르는 거품) — 조이면 오그라들고 · 들면 떠오른다
    if (ground) { blob(g, f.x, f.y + 2, f.small ? 7 : 10, 3, '#0a2038', 0.35); return; } const e = follow(f, w); if (!e) { f.t = 0; return; }
    const k = ease(cl(A / 0.2)), q = cl(A / f.max), sq = f.squeeze ? 1 - q * 0.25 : 1, lift = e.jumpH || 0, r0 = (f.small ? 9 : 13) * k * sq, cx = f.x, cy = f.y - 9 - lift, a = 0.85;
    const pts = (s) => { const o = []; for (let i = 0; i < 20; i++) { const an = i / 20 * TAU, wob = 1 + Math.sin(an * 3 + A * 7) * 0.06; o.push([cx + Math.cos(an) * r0 * wob * s, cy + Math.sin(an) * r0 * 1.05 * wob * s]); } return o; };
    ditherShape(g, pts, WATER[1], 0.28, 1.15);
    const ring = pts(1); for (let i = 0; i < ring.length; i++) { const [x, y] = ring[i]; g.fillStyle = hexA(i % 5 === 0 ? WATER[2] : WATER[1], a); g.fillRect(R(x), R(y), 1, 1); }
    stampLine(g, [[cx - r0 * 0.6, cy - r0 * 0.3], [cx - r0 * 0.4, cy - r0 * 0.6], [cx - r0 * 0.1, cy - r0 * 0.75]], () => 1, ['#c8ecff', '#ffffff', '#ffffff'], 0.8);
    for (let i = 0; i < 3; i++) { const t2 = (A * 0.9 + i / 3) % 1; g.fillStyle = hexA(WATER[2], 0.8 * (1 - t2)); g.fillRect(R(cx + Math.sin(i * 2 + A * 3) * r0 * 0.4), R(cy + r0 * 0.6 - t2 * r0 * 1.2), 1, 1); } },
  fin_cCDrips(g, f, A, u, w, ground) { if (ground) return; const k = cl(A / 0.4); for (let i = 0; i < 3; i++) drop(g, f.x + (i - 1) * 5, f.y + k * k * 10, 1.2, WATER, 1 - k); },
  fin_cCBubbleHop(g, f, A, u, w, ground) { // 거품 하나가 떨어져 나와 통통 튀며 옆 적에게
    if (ground) return; const k = cl(A / 0.35), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 9, k) - Math.abs(Math.sin(Math.PI * k * 2)) * 12; blob(g, x, y, 4, 2, WATER[1], 0.6, 1); g.fillStyle = WATER[2]; g.fillRect(R(x - 1), R(y - 2), 1, 1); },
  fin_cCPop(g, f, A, u, w, ground) { // 풍선이 터진다: 얇은 막 조각 · 물보라 · 젖은 바닥
    const k = ease(cl(A / 0.25)), a = fade(A, f, 0.35);
    if (ground) { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + rnd(i) * 0.4, d = 6 + k * 18; blob(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5, 2.5, i, WATER[1], a * 0.5, 0.5); } return; }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.6, rate: 1.6 }); this.finChips(f.x, f.y - 9, WATER, 16, 120, 50); });
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8, d = 8 + k * 14, x = f.x + Math.cos(an) * d, y = f.y - 9 + Math.sin(an) * d * 0.8; stampLine(g, [[x, y], [x + Math.cos(an + 1.4) * 3, y + Math.sin(an + 1.4) * 3]], () => 1, WATER, a); } },
  fin_cCSlam(g, f, A, u, w, ground) { // 떠올랐던 풍선이 내리꽂혀 터진다: 물기둥이 아니라 사방으로 넘치는 물 · 바닥 물결
    const k = ease(cl(A / 0.35)), a = fade(A, f, 0.4);
    if (ground) { for (let j = 0; j < 2; j++) { const q = cl(k - j * 0.25); for (let i = 0; i < 26; i++) { const an = i / 26 * TAU, rr = 8 + q * (40 + j * 10) * (0.9 + rnd(i + j) * 0.2); if (rnd(i * 3 + j) < 0.2) continue; g.fillStyle = hexA(i % 3 ? WATER[1] : WATER[2], a * (1 - q * 0.6)); g.fillRect(R(f.x + Math.cos(an) * rr), R(f.y + Math.sin(an) * rr * 0.5), 2, 1); } } return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.8 }); this.finChips(f.x, f.y, WATER, 30, 190, 90); });
    for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + (i - 4.5) * 0.3, h = Math.sin(Math.PI * cl(A / 0.5)) * (14 + rnd(i) * 12), x = f.x + Math.cos(an) * 8 + (i - 4.5) * 2; stampLine(g, [[x, f.y], [x + (i - 4.5) * 1.5, f.y - h]], (q) => 2.4 * (1 - q * 0.7), WATER, a); } },

  // ── 독룡의 숨 ──
  fin_cCDew(g, f, A, u, w, ground) { // 숨 끝에서 떨어진 독 이슬이 고여 끓는다
    const a = fade(A, f, 0.5), k = ease(cl((A - 0.25) / 0.3));
    if (!ground) { if (A < 0.3) drop(g, f.x, lerp(f.y - 30, f.y, (A / 0.3) ** 2), 1.6, VENOM, 1); return; }
    if (A < 0.25) return; blob(g, f.x, f.y, 9 * k, f.seed, VENOM[0], a * 0.6, 0.45); for (let i = 0; i < 5; i++) { const an = rnd(f.seed + i) * TAU, d = 3 + rnd(i * 3) * 5; blob(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.45, 2.2 * k, f.seed + i, VENOM[1], a * 0.8, 0.6); }
    for (let i = 0; i < 3; i++) { const ph = (A * 1.3 + rnd(i + f.seed)) % 1; if (ph > 0.5) continue; g.fillStyle = hexA(VENOM[2], a); g.fillRect(R(f.x + (rnd(i * 5 + f.seed) - 0.5) * 14), R(f.y + (rnd(i * 7) - 0.5) * 6), ph < 0.3 ? 1 : 2, 1); } },
  fin_cCCorrode(g, f, A, u, w, ground) { // 갑옷이 녹아내린다: 몸에 산이 흘러내리고 연기가 오른다
    if (ground) return; if (!follow(f, w)) { f.t = 0; return; } const a = cl(A / 0.2) * fade(A, f, 0.5);
    for (let i = 0; i < 3; i++) { const x = f.x - 4 + i * 4, t2 = (A * 0.7 + i * 0.33) % 1; stampLine(g, [[x, f.y - 12], [x, f.y - 12 + t2 * 9]], (q) => 1.4 * (1 - q * 0.5), VENOM, a * 0.85); }
    if (Math.random() < 0.15) this.parts.push({ x: f.x + (Math.random() - 0.5) * 8, y: f.y - 12, vx: 0, vy: -12, t: 0.5, max: 0.5, color: '#8a9a6a', g: -4, size: 1 }); },
  fin_cCFangs(g, f, A, u, w, ground) { // 독 안개에서 독룡의 송곳니 한 쌍이 나와 물어뜯는다
    if (ground) return; follow(f, w); const at = f.at, k = A < at ? ease(cl(A / at)) : 1, close = A < at ? 0 : ease(cl((A - at) / 0.07)), a = fade(A, f, 0.25), y = f.y - 9, gap = 14 * (1 - close);
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.7, rate: 1.3 }); this.finChips(f.x, y, VENOM, 12, 100, 40); });
    for (const s of [-1, 1]) { const by = y + s * (gap + 4); blob(g, f.x, by + s * 3, 12 * k, 2 + s, VENOM[0], a * 0.6, 0.35);
      for (let i = 0; i < 3; i++) { const tx = f.x - 8 + i * 8; FX.outl(g, [[tx - 2, by], [tx, by - s * (6 - Math.abs(i - 1) * 2)], [tx + 2, by]], ['#1a2010', '#e8f0c8', '#ffffff'], a * k); g.fillStyle = hexA(VENOM[2], a); g.fillRect(R(tx), R(by - s * 5), 1, 1); } } },
  fin_cCWyrm(g, f, A, u, w, ground) { // 독 안개가 독룡의 머리가 되어 앞으로 덮쳐 간다 (뿔 · 갈기 · 벌린 입)
    if (ground) return; const k = ease(cl(A / 0.5)), a = fade(A, f, 0.6), x = lerp(f.x, f.x2, k), y = lerp(f.y - 10, f.y2 - 10, k), c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, at = (fw, o) => [x + c * fw + nx * o, y + s * fw * 0.7 + ny * o * 0.7];
    for (let i = 1; i < 9; i++) { const q = Math.max(0, k - i * 0.06); blob(g, lerp(f.x, f.x2, q) + Math.sin(A * 8 + i) * 2, lerp(f.y - 10, f.y2 - 10, q), 7 - i * 0.5, i, VENOM[1], a * 0.45 * (1 - i / 9), 0.8); }
    const jaw = 0.4 + Math.sin(A * 10) * 0.2;
    FX.outl(g, [at(-10, -6), at(4, -7), at(14, -3 - jaw * 5), at(6, -1), at(14, 2 + jaw * 5), at(4, 6), at(-10, 6)], ['#0a1406', '#4e8a1c', '#b8e870'], a);
    stampLine(g, [at(-4, -6), at(-12, -12), at(-16, -11)], (q) => 2 * (1 - q * 0.6), ['#1a1a10', '#8a8460', '#e0dcb0'], a); // 뿔
    g.fillStyle = hexA('#ffe060', a); const ey = at(2, -4); g.fillRect(R(ey[0]), R(ey[1]), 2, 1);
    if (k < 1 && Math.random() < 0.5) this.parts.push({ x, y, vx: -c * 30, vy: -10, t: 0.6, max: 0.6, color: VENOM[2], g: -6, size: 1 }); },
  fin_cCWyrmBreath(g, f, A, u, w, ground) { // 독룡이 다시 뿜는 숨: 앞으로 넘실대는 독 덩이들
    const k = ease(cl(A / 0.4)), a = fade(A, f, 0.4);
    for (let i = 0; i < 12; i++) { const an = f.a + (rnd(i) - 0.5) * 1.1, d = 6 + k * (20 + rnd(i * 3) * 50), x = f.x + Math.cos(an) * d, y = f.y - (ground ? 0 : 8) + Math.sin(an) * d * 0.6;
      if (ground) { if (i % 2) blob(g, x, y, 5, i, VENOM[0], a * 0.4); } else blob(g, x, y - k * 4, 4 + k * 3, i + 2, VENOM[i % 3 ? 1 : 2], a * 0.55, 0.75); } },

  // ── 피의 축제 ──
  fin_cCBloodStream(g, f, A, u, w, ground) { // 적에게서 핏줄기가 굽이쳐 내게 빨려 든다
    if (ground) return; follow(f, w); const p = w.player, a = fade(A, f, 0.3);
    for (let j = 0; j < 7; j++) { const q = cl(A / 0.6 - j * 0.06); if (q <= 0 || q >= 1) continue; const b = Math.sin(Math.PI * q) * 14, x = lerp(f.x, p.x, q) + b * Math.sin(j), y = lerp(f.y - 8, p.y - 8, q) - b * 0.6; drop(g, x, y, 1.3, BLOOD, a); } },
  fin_cCFeastPool(g, f, A, u, w, ground) { // 잔칫상 피웅덩이: 번지며 표면에 핏방울이 떨어져 파문
    if (!ground) return; const k = ease(cl(A / 0.4)), a = fade(A, f, 0.6);
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + rnd(f.seed + i) * 0.6, d = f.r * (0.35 + rnd(f.seed * 2 + i) * 0.5) * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5, r = 3 + rnd(i * 7) * 4; // 흩어진 핏물 웅덩이 여덟 (한 덩이로 칠하지 않는다)
      blob(g, x, y, r * k, f.seed + i, BLOOD[0], a * 0.8, 0.5); blob(g, x - 0.5, y - 0.5, r * 0.6 * k, f.seed + i + 9, BLOOD[1], a * 0.7, 0.5); g.fillStyle = hexA(BLOOD[2], a * 0.7); g.fillRect(R(x - r * 0.3), R(y - 1), 1, 1); }
    for (let i = 0; i < 6; i++) { const ph = (A * 1.2 + rnd(i + f.seed)) % 1, an = rnd(i * 3 + f.seed) * TAU, d = rnd(i * 5) * f.r * 0.7 * k, x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.5; if (ph > 0.6) continue;
      const rr = ph * 6; for (let j = 0; j < 8; j++) { const b = j / 8 * TAU; g.fillStyle = hexA(BLOOD[2], a * (1 - ph / 0.6)); g.fillRect(R(x + Math.cos(b) * rr), R(y + Math.sin(b) * rr * 0.45), 1, 1); } } },
  fin_cCBloodFang(g, f, A, u, w, ground) { // 피로 된 송곳니가 위아래로 물었다 흩어진다
    if (ground) return; follow(f, w); const k = ease(cl(A / 0.1)), a = fade(A, f, 0.25), y = f.y - 9;
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.4, rate: 1.6 }); this.finChips(f.x, y, BLOOD, 8, 80, 30); });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const tx = f.x - 3 + i * 6, by = y + s * (9 - k * 6); FX.outl(g, [[tx - 2, by], [tx, by - s * 6], [tx + 2, by]], BLOOD, a); } },
  fin_cCHeart(g, f, A, u, w, ground) { // 심장 뽑기: 핏빛 손이 몸에서 심장을 끄집어내 쥐어 터뜨리고 · 피가 내게 흘러든다
    if (ground) return; follow(f, w); const p = w.player, at = f.at, a = fade(A, f, 0.3), hy = f.y - 9;
    const beat = 1 + Math.max(0, Math.sin(A * 18)) * 0.25, out = ease(cl(A / at)), hx = f.x - (f.x - p.x) * 0.25 * out, hyy = hy - out * 10;
    if (A < at + 0.05) { const s = 2.6 * beat; ditherShape(g, (q) => { const o = []; for (let i = 0; i <= 16; i++) { const t2 = i / 16 * TAU, x = 16 * Math.sin(t2) ** 3, y = -(13 * Math.cos(t2) - 5 * Math.cos(2 * t2) - 2 * Math.cos(3 * t2) - Math.cos(4 * t2)); o.push([hx + x * s * q / 16, hyy + y * s * q / 16]); } return o; }, BLOOD[1], 1, 1.4);
      g.fillStyle = hexA(BLOOD[2], 1); g.fillRect(R(hx - 1), R(hyy - 1), 1, 1); stampLine(g, [[f.x, hy], [hx, hyy + 2]], () => 1, BLOOD, 0.8 * out); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.9 }); this.finChips(hx, hyy, BLOOD, 26, 170, 50); this.hitstop = Math.max(this.hitstop, 0.06); });
    for (let j = 0; j < 9; j++) { const q = cl((A - at) / 0.6 - j * 0.05); if (q <= 0 || q >= 1) continue; drop(g, lerp(hx, p.x, q) + Math.sin(j * 2) * Math.sin(Math.PI * q) * 10, lerp(hyy, p.y - 8, q) - Math.sin(Math.PI * q) * 8, 1.5, BLOOD, a); } },

  // ── 발도 ──
  fin_cCSeam(g, f, A, u, w, ground) { // 베고 지나간 자리에 남은 칼금이 늦게 벌어진다
    if (ground) return; const at = f.at, a = fade(A, f, 0.25), op = A < at ? 0 : ease(cl((A - at) / 0.1));
    if (A < at) { const fl = (A * 20) % 2 < 1 ? 0.5 : 0.3; g.fillStyle = hexA('#e8f4ff', fl); const n = R(Math.hypot(f.x2 - f.x, f.y2 - f.y)); for (let i = 0; i < n; i += 2) g.fillRect(R(lerp(f.x, f.x2, i / n)), R(lerp(f.y - 8, f.y2 - 8, i / n)), 1, 1); return; }
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.7, rate: 0.8 }));
    slit(g, f.x, f.y - 8, f.x2, f.y2 - 8, 1 + op * 2.5, ['#06060a', '#7aa8e8', '#ffffff'], a); },
  fin_cCSpark(g, f, A, u, w, ground) { // 칼끝에서 튄 번개가 적 몸을 꺾어 지나간다
    if (ground) return; const a = 1 - A / f.max; this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.4, rate: 2 }));
    const pts = [[f.x - 6, f.y - 22]]; for (let i = 1; i < 6; i++) pts.push([f.x - 6 + i * 2.4 + (rnd(f.seed + i + R(A * 30)) - 0.5) * 6, f.y - 22 + i * 4]); stampLine(g, pts, () => 1, ['#0a1430', '#8ac8ff', '#ffffff'], a); FX.glint(g, f.x, f.y - 6, 3, '#cfe8ff', a); },
  fin_cCCrossCut(g, f, A, u, w, ground) { // 처음 벤 적 자리에서 엇갈린 두 번째 칼
    if (ground) return; const at = f.at, c = Math.cos(f.a), s = Math.sin(f.a); if (A < at) { FX.glint(g, f.x, f.y - 8, 2 + A * 10, '#e8f4ff', 0.6); return; }
    const k = ease(cl((A - at) / 0.06)), a = fade(A, f, 0.3); this.finOnce(f, 's', () => { sfx('swing', { vol: 0.8, rate: 1.4 }); this.finChips(f.x, f.y - 8, BLOOD, 8, 110, 30); });
    slit(g, f.x - c * 50, f.y - 8 - s * 34, lerp(f.x - c * 50, f.x + c * 50, k), lerp(f.y - 8 - s * 34, f.y - 8 + s * 34, k), 3, ['#06060a', '#9ac0f0', '#ffffff'], a); },
  fin_cCIssen(g, f, A, u, w, ground) { // 일섬: 세상이 잠깐 흑백으로 · 줄 위 적 몸에 칼금 · 칼을 넣는 소리와 함께 한꺼번에
    const at = f.at, a = fade(A, f, 0.35);
    if (ground) { if (A < at) { g.fillStyle = hexA('#000000', 0.25 * cl(A / 0.2)); g.fillRect(R(Math.min(f.x, f.x2) - 300), R(Math.min(f.y, f.y2) - 200), 600 + Math.abs(f.x2 - f.x), 400 + Math.abs(f.y2 - f.y)); } return; }
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), k = ease(cl(A / 0.15));
    if (A < at) { g.fillStyle = hexA('#ffffff', 0.9); for (let i = 0; i < L * k; i += 1) g.fillRect(R(f.x + (f.x2 - f.x) * i / L), R(f.y - 8 + (f.y2 - f.y) * i / L), 1, 1);
      for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; const ph = cl((A - 0.2) / 0.5); slit(g, e.x - 7, e.y - 14, lerp(e.x - 7, e.x + 7, ph), lerp(e.y - 14, e.y - 3, ph), 1, ['#000000', '#e8f4ff', '#ffffff'], 0.9); } return; }
    this.finOnce(f, 's', () => { sfx('heavySwing', { vol: 1, rate: 0.6 }); for (const id of f.ids) { const e = enemyAt(w, id); if (e) this.finChips(e.x, e.y - 8, BLOOD, 16, 160, 50); } });
    const q = cl((A - at) / 0.4); for (const id of f.ids) { const e = enemyAt(w, id); if (!e) continue; slit(g, e.x - 12 - q * 6, e.y - 18 - q * 4, e.x + 12 + q * 6, e.y + 1 + q * 4, 3 * (1 - q) + 1, ['#06060a', '#ffffff', '#ffffff'], a); } },

  // ── 대족장의 외침 ──
  fin_cCDrum(g, f, A, u, w, ground) { // 전쟁 북: 등 뒤에 큰 북이 서고 북채가 내리칠 때마다 땅이 울린다
    const k = cl(A / 0.12), a = fade(A, f, 0.3), p = w.player, x = p.x - 14 * (p.face || 1), y = p.y - 4;
    if (ground) { const q = ease(cl(A / 0.5)); for (let i = 0; i < 36; i++) { const an = i / 36 * TAU, rr = 10 + q * 90; if (rnd(i + f.i * 7) < 0.3) continue; g.fillStyle = hexA(i % 4 ? EARTH[1] : EARTH[2], (1 - q) * 0.8); g.fillRect(R(p.x + Math.cos(an) * rr), R(p.y + Math.sin(an) * rr * 0.55), 2, 1); } return; }
    if (A > 0.1) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); this.finChips(p.x, p.y, EARTH, 8, 90, 30); });
    FX.outl(g, [[x - 7, y - 4], [x + 7, y - 4], [x + 6, y + 8], [x - 6, y + 8]], WOOD, a, false); g.fillStyle = hexA('#e8d8b0', a); g.fillRect(R(x - 6), R(y - 5), 13, 2); g.fillStyle = hexA(BLOOD[1], a); for (let i = -4; i <= 4; i += 4) g.fillRect(R(x + i), R(y), 1, 6);
    const sa = -1.4 + k * 1.2; stampLine(g, [[x + 4, y - 16], [x + 4 + Math.cos(sa) * 10, y - 16 + Math.sin(sa) * 10 + 9]], () => 1.4, WOOD, a); },
  fin_cCBanner(g, f, A, u, w, ground) { // 땅에 꽂힌 깃창 셋: 핏빛 깃발이 펄럭이고 · 다가온 적을 꿴다
    const k = ease(cl((A - f.i * 0.1) / 0.18)), a = fade(A, f, 0.5); if (k <= 0) return;
    if (ground) { blob(g, f.x, f.y + 1, 4, f.i, '#0a0604', a * 0.5, 0.4); if (k < 1) return; this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.4, rate: 0.8 + f.i * 0.1 }); this.finChips(f.x, f.y, EARTH, 6, 70, 40); }); return; }
    const top = f.y - 30 + (1 - k) * -40; stampLine(g, [[f.x, f.y], [f.x, top]], () => 1.4, WOOD, a); FX.outl(g, [[f.x - 2, top], [f.x, top - 6], [f.x + 2, top]], STEEL, a);
    const fl = []; for (let i = 0; i <= 6; i++) fl.push([f.x + 1 + i * 1.6, top + 3 + Math.sin(A * 7 + i * 0.8 + f.i) * (i * 0.35)]); const fb = fl.map(([x, y], i) => [x, y + 7 - i * 0.5]).reverse();
    FX.outl(g, [...fl, ...fb], ['#2a0606', '#a82018', '#e85a3a'], a, false); g.fillStyle = hexA('#f0d8a0', a); g.fillRect(R(f.x + 4), R(top + 6 + Math.sin(A * 7 + 2) * 1), 2, 2); },
  fin_cCAxe(g, f, A, u, w, ground) { // 던진 도끼가 빙글 날아가 박혔다 돌아온다
    if (ground) return; const p = w.player, h = A < 0.5 ? A / 0.5 : 1 - (A - 0.5) / 0.5, k = h, x = lerp(p.x, f.x2, k), y = lerp(p.y - 8, f.y2 - 8, k) - Math.sin(Math.PI * k) * 10;
    for (let i = 1; i < 4; i++) weapon(g, 'weapon_throwing_axe', x - (f.x2 - p.x) * 0.03 * i * (A < 0.5 ? 1 : -1), y, A * 26 - i * 0.6, 0.2, 1.3);
    weapon(g, 'weapon_throwing_axe', x, y, A * 26, 1, 1.3); if (Math.abs(A - 0.5) < 0.03) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.6, rate: 0.9 }); this.finChips(f.x2, f.y2 - 8, BLOOD, 8, 90, 30); }); },
  fin_cCAncestor(g, f, A, u, w, ground) { // 조상 전사의 혼: 붉게 타는 가면 족장 그림이 곁에 서서 도끼를 내리친다
    const a = cl(A / 0.4) * fade(A, f, 0.6) * 0.7; if (ground) { blob(g, f.x, f.y + 1, 9, 2, '#2a0606', a * 0.5, 0.4); return; }
    const ph = ((A - 0.8) % 1.5 + 1.5) % 1.5, swing = ph < 0.25 ? 'attack' : 'idle', im = spriteOf('masked_orc', swing === 'attack' ? 'run' : 'idle', R(A * 8), GHOST_RED, f.face < 0);
    if (im) { g.save(); g.globalAlpha = a; g.drawImage(im, R(f.x - im.width / 2), R(f.y - im.height + 2 - (ph < 0.15 ? 2 : 0))); g.restore(); }
    const fy = f.y - (im ? im.height : 24); if (Math.random() < 0.35) this.parts.push({ x: f.x + (Math.random() - 0.5) * 12, y: fy + Math.random() * 20, vx: 0, vy: -20, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? '#ff6a3a' : '#ffd070', g: -8, size: 1, glow: true });
    const sa = ph < 0.15 ? -1.6 + (ph / 0.15) * 2.2 : 0.6; weapon(g, 'weapon_double_axe', f.x + f.face * 6 + Math.cos(sa) * f.face * 4, fy + 10 + Math.sin(sa) * 6, f.face * (sa + 0.8), a, 1, GHOST_RED); },
  fin_cCAncestorSlam(g, f, A, u, w, ground) { const k = ease(cl(A / 0.2)), a = fade(A, f, 0.35);
    if (ground) { f.cr ||= Array.from({ length: 5 }, (_, i) => crackPts(f.x, f.y, i * TAU / 5 + f.seed, 18 + rnd(i) * 10, f.seed + i)); for (const c of f.cr) crack(g, c, k, 2, a, '#ff6a3a'); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 0.7 }); this.finChips(f.x, f.y, EARTH, 12, 110, 60); this.finChips(f.x, f.y - 4, ['#2a0606', '#ff6a3a', '#ffd070'], 8, 80, 30, true); }); },

  // ── 마력 폭주 ──
  fin_cCSurgeAura(g, f, A, u, w, ground) { // 몸에서 마력이 넘쳐 흘러내린다: 손끝 · 어깨에서 보랏빛 방울이 떨어지고 · 발밑에 고인다
    const p = w.player; if (!p.buffs.hSurge) { f.t = 0; return; } const a = cl(A / 0.3) * 0.85;
    if (ground) { const r = 7 + Math.sin(A * 3) * 1; blob(g, p.x, p.y + 2, r + 3, 4, ARC[0], a * 0.4, 0.4); blob(g, p.x, p.y + 2, r, 7, ARC[1], a * 0.3, 0.4); return; }
    if (Math.random() < 0.5) this.parts.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y - 6 - Math.random() * 12, vx: (Math.random() - 0.5) * 6, vy: 20 + Math.random() * 20, t: 0.4, max: 0.4, color: Math.random() < 0.4 ? ARC[2] : ARC[1], g: 120, size: 1, floor: p.y + 2 });
    if (f.st >= 3 && Math.random() < 0.2) this.parts.push({ x: p.x + (Math.random() - 0.5) * 6, y: p.y - 14, vx: 0, vy: -22, t: 0.5, max: 0.5, color: ARC[2], g: -6, size: 1, glow: true }); },
  fin_cCManaDrop(g, f, A, u, w, ground) { // 넘친 마력 방울 하나가 휘어 날아간다
    if (ground) return; const e = follow(f, w, 'id'), x2 = e ? e.x : f.x2, y2 = e ? e.y - 8 : f.y2 - 8, k = cl(A / 0.3), x = lerp(f.x, x2, k), y = lerp(f.y, y2, k) - Math.sin(Math.PI * k) * 14;
    if (k < 1) { drop(g, x, y, 1.8, ARC, 1); for (let i = 1; i < 4; i++) { const q = Math.max(0, k - i * 0.06); g.fillStyle = hexA(ARC[1], 0.5 - i * 0.12); g.fillRect(R(lerp(f.x, x2, q)), R(lerp(f.y, y2, q) - Math.sin(Math.PI * q) * 14), 1, 1); } }
    else this.finOnce(f, 'h', () => this.finChips(x2, y2, ARC, 6, 70, 20, true)); },
  fin_cCBackflow(g, f, A, u, w, ground) { // 마력 역류: 몸에서 보랏빛 금이 땅으로 터져 나가며 룬 조각이 튄다
    const k = ease(cl(A / 0.25)), a = fade(A, f, 0.4);
    if (ground) { f.cr ||= Array.from({ length: 8 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 8 + f.seed, 40 + rnd(i) * 30, f.seed + i)); for (const c of f.cr) crack(g, c, k, 2.2, a, ARC[2]); return; }
    this.finOnce(f, 's', () => { sfx('cast', { vol: 0.8, rate: 0.7 }); this.finChips(f.x, f.y - 6, ARC, 14, 140, 40, true); });
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + f.seed, d = 6 + k * 40, x = f.x + Math.cos(an) * d, y = f.y - 8 + Math.sin(an) * d * 0.55 - Math.sin(Math.PI * k) * 6; g.fillStyle = hexA(ARC[2], a); // 룬 한 글자
      g.fillRect(R(x), R(y - 2), 1, 5); g.fillRect(R(x - 1 + (i % 2) * 2), R(y - 2 + (i % 3)), 2, 1); g.fillStyle = hexA(ARC[1], a); g.fillRect(R(x + 1), R(y + 1), 1, 1); } },
  fin_cCArcBolt(g, f, A, u, w, ground) { // 마력 낙뢰: 하늘에 룬이 그려지고 꺾인 보랏빛 번개가 내리꽂힌다
    const at = f.at, a = fade(A, f, 0.3);
    if (ground) { if (A > at) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y, i * TAU / 4 + f.seed, 14, f.seed + i)); for (const c of f.cr) crack(g, c, ease(cl((A - at) / 0.1)), 1.6, a, ARC[2]); } return; }
    const ty = f.y - 70; if (A < at) { const k = cl(A / at); for (let i = 0; i < 12 * k; i++) { const an = i / 12 * TAU; g.fillStyle = hexA(ARC[2], 0.8); g.fillRect(R(f.x + Math.cos(an) * 8), R(ty + Math.sin(an) * 3), 1, 1); } return; }
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.6, rate: 1.7 }); this.finChips(f.x, f.y, ARC, 10, 110, 50, true); });
    if (A < at + 0.15) { const pts = [[f.x, ty]]; for (let i = 1; i <= 7; i++) pts.push([f.x + (i < 7 ? (rnd(f.seed + i + R(A * 40)) - 0.5) * 12 : 0), ty + (f.y - ty) * i / 7]); stampLine(g, pts, (q) => 2 - q, ['#140a2a', '#b08aff', '#ffffff'], 1); } },
  fin_cCSurgeEnd(g, f, A, u, w, ground) { // 폭주의 끝: 넘친 마력이 한꺼번에 터진다 — 별 모양으로 갈라지는 땅 · 사방으로 흩어지는 마력 결정
    const k = ease(cl(A / 0.3)), a = fade(A, f, 0.5);
    if (ground) { f.cr ||= Array.from({ length: 10 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 10 + f.seed, 60 + rnd(i) * 40, f.seed + i, 6)); for (const c of f.cr) crack(g, c, k, 3, a, ARC[2]); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y - 8, ARC, 30, 200, 60, true); });
    for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + f.seed, d = 8 + k * (70 + rnd(i) * 30); FX.shard(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.55, an, 7 * (1 - k * 0.5), 2.4, ARC, a); } },

  // ── 망자의 낫 ──
  fin_cCSoulReap(g, f, A, u, w, ground) { // 베인 적에게서 혼이 뽑혀 내 쪽으로 끌려온다
    if (ground) return; const p = w.player, k = ease(cl(A / 0.6)), a = fade(A, f, 0.2);
    wisp(g, lerp(f.x, p.x, k), lerp(f.y - 12, p.y - 10, k) - Math.sin(Math.PI * k) * 10, 1.5, A, a, CURSE); },
  fin_cCReaperShade(g, f, A, u, w, ground) { // 등 뒤에 선 사신의 그림자가 큰 낫을 한 번 더 휘두른다
    if (ground) return; const p = w.player, at = f.at, a = fade(A, f, 0.3) * 0.85, c = Math.cos(f.a), s = Math.sin(f.a), bx = p.x - c * 10, by = p.y - 4 - s * 6;
    const sh = cl(A / 0.15), sway = Math.sin(A * 6) * 1.5, H = 30; // 두건 쓴 사신의 그림자 (해진 옷자락 · 빈 얼굴에 눈 둘)
    const cloak = [[bx - 3, by - H], [bx + 3, by - H + 1], [bx + 7, by - H + 9], [bx + 8 + sway, by - 4], [bx + 6 + sway, by], [bx + 3 + sway, by - 3], [bx + sway, by + 1], [bx - 3 + sway, by - 3], [bx - 6 + sway, by], [bx - 8 + sway, by - 5], [bx - 7, by - H + 9]];
    ditherShape(g, (q) => cloak.map(([x, y]) => [bx + (x - bx) * q, by - H / 2 + (y - by + H / 2) * q]), '#0a0610', a * sh * 0.9, 1.2);
    FX.outl(g, [[bx - 2, by - H + 3], [bx + 3, by - H + 4], [bx + 4, by - H + 10], [bx - 2, by - H + 10]], ['#000000', '#05030a', '#1a1028'], a * sh, false);
    g.fillStyle = hexA(CURSE[2], a * sh); g.fillRect(R(bx), R(by - H + 6), 1, 1); g.fillRect(R(bx + 2), R(by - H + 6), 1, 1);
    if (Math.random() < 0.3) this.parts.push({ x: bx + (Math.random() - 0.5) * 12, y: by - Math.random() * 6, vx: 0, vy: -10, t: 0.5, max: 0.5, color: CURSE[1], g: -4, size: 1 });
    const sw = A < at ? -1.4 : -1.4 + ease(cl((A - at) / 0.12)) * 2.8, ang = f.a + sw, L = 34, hx = bx + Math.cos(ang) * 18, hy = by - 14 + Math.sin(ang) * 12;
    stampLine(g, [[bx, by - 14], [hx, hy]], () => 1.2, ['#0a0610', '#3a2a4a', '#8a7aa8'], a);
    const blade = []; for (let i = 0; i <= 8; i++) { const t2 = ang + 1.6 + i * 0.16; blade.push([hx + Math.cos(t2) * (L * 0.5) * (1 - i / 16), hy + Math.sin(t2) * (L * 0.3) * (1 - i / 16)]); } stampLine(g, blade, (q) => 2.4 * (1 - q), CURSE, a);
    if (A >= at) this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.7, rate: 0.9 })); },
  fin_cCDeathMark(g, f, A, u, w, ground) { // 머리 위 모래시계가 다 떨어지면 거둔다
    if (ground) return; if (!follow(f, w)) { f.t = 0; return; } const at = f.at, q = cl(A / at), a = cl(A / 0.2) * fade(A, f, 0.3), x = f.x, y = f.y - 26;
    if (A < at) { g.fillStyle = hexA(CURSE[0], a); g.fillRect(R(x - 3), R(y - 5), 7, 1); g.fillRect(R(x - 3), R(y + 5), 7, 1); for (let i = -4; i <= 4; i++) { const ww = Math.max(1, R(Math.abs(i) * 0.7)); g.fillStyle = hexA(CURSE[0], a); g.fillRect(R(x - ww), R(y + i), 1, 1); g.fillRect(R(x + ww), R(y + i), 1, 1); }
      g.fillStyle = hexA(CURSE[2], a); const top = R(3 * (1 - q)), bot = R(3 * q); for (let i = 0; i < top; i++) g.fillRect(R(x - (2 - i)), R(y - 4 + i), 1 + (2 - i) * 2, 1); for (let i = 0; i < bot; i++) g.fillRect(R(x - i), R(y + 4 - i), 1 + i * 2, 1); return; }
    this.finOnce(f, 's', () => { sfx('swing', { vol: 0.6, rate: 0.7 }); this.finChips(x, y + 10, CURSE, 10, 100, 30, true); }); const k = ease(cl((A - at) / 0.1)); slit(g, x - 12, f.y - 20, lerp(x - 12, x + 12, k), lerp(f.y - 20, f.y + 2, k), 2.5, CURSE, a); },
  fin_cCScythes(g, f, A, u, w, ground) { // 땅에서 솟은 큰 낫 세 자루가 가운데로 모여 쓸어 낸다
    const at = f.at, a = fade(A, f, 0.4);
    if (ground) { for (let i = 0; i < 3; i++) { const an = i * TAU / 3 - Math.PI / 2, x = f.x + Math.cos(an) * 46, y = f.y + Math.sin(an) * 30; f['c' + i] ||= crackPts(x, y, an + Math.PI, 30, i + 7); crack(g, f['c' + i], cl(A / at), 1.6, a, CURSE[2]); } return; }
    if (A >= at) this.finOnce(f, 's', () => { sfx('heavySwing', { vol: 0.9, rate: 0.7 }); this.finChips(f.x, f.y - 6, CURSE, 18, 140, 40, true); });
    for (let i = 0; i < 3; i++) { const an = i * TAU / 3 - Math.PI / 2, rise = ease(cl(A / 0.3)), sw = A < at ? 0 : ease(cl((A - at) / 0.2)), d = 46 * (1 - sw * 0.7), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.65, bl = an + Math.PI + (sw - 0.5) * 2.4;
      g.save(); g.beginPath(); g.rect(x - 40, y - 60, 80, 61); g.clip(); stampLine(g, [[x, y + 6 - rise * 6], [x, y - 28 * rise]], () => 1.4, ['#0a0610', '#3a2a4a', '#8a7aa8'], a);
      const blade = []; for (let j = 0; j <= 10; j++) { const t2 = bl + j * 0.13; blade.push([x + Math.cos(t2) * 18 * (1 - j / 22), y - 28 * rise + Math.sin(t2) * 10 * (1 - j / 22)]); } stampLine(g, blade, (q) => 2.8 * (1 - q), CURSE, a); g.restore(); } },

  // ── 그림자 손 ──
  fin_cCInkPrint(g, f, A, u, w, ground) { // 끌려온 자리에 남은 먹물 손자국 (다섯 손가락)
    if (!ground) return; const a = fade(A, f, 0.6) * 0.85, k = ease(cl(A / 0.15)); blob(g, f.x, f.y + 1, 5 * k, f.seed, INK[1], a, 0.5);
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.42 + (rnd(f.seed) - 0.5) * 0.4, L = 7 + (i === 2 ? 2 : 0) - Math.abs(i - 2); stampLine(g, [[f.x + Math.cos(an) * 4, f.y + 1 + Math.sin(an) * 2], [f.x + Math.cos(an) * (4 + L * k), f.y + 1 + Math.sin(an) * (2 + L * 0.5 * k)]], (q) => 1.6 * (1 - q * 0.4), INK, a); } },
  fin_cCGrip(g, f, A, u, w, ground) { // 땅에서 솟은 그림자 손 둘이 몸통을 움켜쥐고 조인다
    if (ground) return; if (!follow(f, w)) { f.t = 0; return; } const a = cl(A / 0.15) * fade(A, f, 0.3), sq = Math.max(0, Math.sin(A * 7)) * 1.5;
    for (const s of [-1, 1]) { g.save(); g.beginPath(); g.rect(f.x - 16, f.y - 30, 32, 33); g.clip(); hand(g, f.x + s * (7 - sq), f.y + 2, -Math.PI / 2 - s * 0.55, 1.1, 0.3, INK, a); g.restore(); } },
  fin_cCDragPath(g, f, A, u, w, ground) { // 끌려온 길에 그림자가 고랑처럼 남았다가 가시로 솟는다
    const at = f.at, a = fade(A, f, 0.35), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.max(2, R(L / 20)), an = Math.atan2(f.y2 - f.y, f.x2 - f.x);
    if (ground) { for (let i = 0; i <= n; i++) { const q = i / n; blob(g, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q) + 1, 2.6, f.seed + i, INK[1], a * 0.55, 0.45); } return; }
    if (A < at) return; this.finOnce(f, 's', () => sfx('crack', { vol: 0.5, rate: 1.4 }));
    const k = cl((A - at) / 0.1), h = 9 * ease(k) * (1 - cl((A - at - 0.25) / 0.2));
    for (let i = 0; i <= n; i++) { const q = i / n, x = lerp(f.x, f.x2, q) + Math.sin(an) * (i % 2 ? 2 : -2), y = lerp(f.y, f.y2, q) + 1, hh = h * (0.7 + rnd(f.seed + i) * 0.5), lean = (rnd(i * 3) - 0.5) * 4;
      if (hh > 0.5) stampLine(g, [[x, y], [x + lean * 0.5, y - hh * 0.6], [x + lean, y - hh]], (t) => Math.max(1, 2.2 * (1 - t)), INK, a); } },
  fin_cCAbyssHand(g, f, A, u, w, ground) { // 심연의 손: 모아 둔 적들 위로 그림자 큰 손이 솟아 쥐었다가 내리친다
    const at = f.at, a = fade(A, f, 0.4);
    if (ground) { const k = ease(cl(A / 0.3)); blob(g, f.x, f.y + 2, 34 * k, 3, INK[0], a * 0.8, 0.45); if (A > at) { f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y + 2, i * TAU / 7, 38, i + 3)); for (const c of f.cr) crack(g, c, ease(cl((A - at) / 0.12)), 2.4, a); } return; }
    const rise = ease(cl(A / 0.5)), drop2 = A < at ? 0 : ease(cl((A - at) / 0.08)), y = f.y - 46 * rise + drop2 * 40, open = A < at ? 1 - cl((A - 0.5) / 0.25) * 0.2 : 0;
    stampLine(g, [[f.x - 4, f.y + 4], [f.x - 2, y + 18]], (q) => 7 - q * 2, INK, a); hand(g, f.x - 2, y + 16, -Math.PI / 2 + (A < at ? 0 : 0.1), 3.2, Math.max(0, open), INK, a);
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, INK, 26, 170, 60); });
    if (Math.random() < 0.4) this.parts.push({ x: f.x + (Math.random() - 0.5) * 20, y: y + Math.random() * 20, vx: 0, vy: -14, t: 0.5, max: 0.5, color: INK[2], g: -6, size: 1 }); },

  // ── 천궁의 화살비 ──
  fin_cCStuckLight(g, f, A, u, w, ground) { // 쏟아진 빛 화살이 땅에 꽂혀 남았다가 하나씩 터진다
    const at = f.at, a = fade(A, f, 0.25);
    if (ground) { if (A > at) blob(g, f.x, f.y, 6 * ease(cl((A - at) / 0.15)), f.i, GOLD[1], a * 0.45); return; }
    if (A < at) { const an = Math.PI / 2 + (rnd(f.i) - 0.5) * 0.4, c = Math.cos(an), s = Math.sin(an); stampLine(g, [[f.x, f.y], [f.x - c * 9, f.y - s * 9]], () => 1, GOLD, 0.9); g.fillStyle = hexA('#ffffff', 0.9); g.fillRect(R(f.x - c * 9) - 1, R(f.y - s * 9), 3, 1);
      if ((A * 6 + f.i) % 1 < 0.2) FX.glint(g, f.x, f.y - 4, 2, '#fff4c0', 0.7); return; }
    this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.3, rate: 2 }); this.finChips(f.x, f.y - 2, GOLD, 6, 70, 30, true); }); const k = cl((A - at) / 0.25); FX.glint(g, f.x, f.y - 4, 5 * (1 - k) + 1, '#fff4c0', 1 - k); },
  fin_cCStarMark(g, f, A, u, w, ground) { // 별 표적: 적 머리 위에 네 갈래 별이 박히고 화살이 모여 든다
    if (ground) return; if (!follow(f, w)) { f.t = 0; return; } const at = f.at, k = cl(A / at), a = fade(A, f, 0.2), y = f.y - 28;
    FX.glint(g, f.x, y, 3 + k * 3, '#fff4c0', a); for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.78, d = 22 * (1 - k) + 5; g.fillStyle = hexA(GOLD[2], a); g.fillRect(R(f.x + Math.cos(an) * d), R(y + Math.sin(an) * d * 0.7), 2, 1); } },
  fin_cCLightLance(g, f, A, u, w, ground) { // 표적에 꽂히는 빛 화살 하나 (위에서 비스듬히)
    const k = ease(cl(A / 0.1)), a = fade(A, f, 0.3);
    if (ground) { if (A > 0.1) { f.cr ||= Array.from({ length: 4 }, (_, i) => crackPts(f.x, f.y, i * TAU / 4 + 0.4, 12, i + 5)); for (const c of f.cr) crack(g, c, 1, 1.4, a, GOLD[2]); } return; }
    const x = lerp(f.x + 30, f.x, k), y = lerp(f.y - 80, f.y - 4, k), an = Math.atan2(76, -30); FX.outl(g, [[x, y], [x - Math.cos(an) * 26 + 2, y - Math.sin(an) * 26], [x - Math.cos(an) * 26 - 2, y - Math.sin(an) * 26]], GOLD, a);
    if (k >= 1) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.5 }); this.finChips(f.x, f.y - 4, GOLD, 14, 130, 50, true); }); },
  fin_cCSkyBow(g, f, A, u, w, ground) { // 내 위로 빛의 활이 그려지고 시위를 당긴다
    if (ground) return; const p = w.player, at = f.at, a = fade(A, f, 0.3), x = p.x, y = p.y - 26, c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, draw = A < at ? ease(cl(A / at)) : 0, bow = [];
    for (let i = 0; i <= 10; i++) { const q = i / 10 - 0.5; bow.push([x + nx * q * 28 + c * Math.cos(q * Math.PI) * 8, y + ny * q * 20 + s * Math.cos(q * Math.PI) * 6]); } stampLine(g, bow, () => 1.4, GOLD, a);
    const sx = x - c * draw * 8, sy = y - s * draw * 6; g.fillStyle = hexA('#fff4c0', a); for (const e of [bow[0], bow[10]]) { const n = 10; for (let i = 0; i <= n; i++) g.fillRect(R(lerp(e[0], sx, i / n)), R(lerp(e[1], sy, i / n)), 1, 1); }
    if (A < at) FX.outl(g, [[sx + c * 22, sy + s * 16], [sx + c * 16 + nx * 2, sy + s * 12 + ny * 2], [sx + c * 16 - nx * 2, sy + s * 12 - ny * 2]], GOLD, a); },
  fin_cCBowShot(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.1)), a = fade(A, f, 0.3), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2 - 8, k), an = Math.atan2(f.y2 - 8 - f.y, f.x2 - f.x);
    slit(g, f.x, f.y, x, y, 2 * (1 - cl(A / 0.4)) + 0.5, GOLD, a); FX.outl(g, [[x + Math.cos(an) * 6, y + Math.sin(an) * 6], [x - Math.sin(an) * 3, y + Math.cos(an) * 3], [x + Math.sin(an) * 3, y - Math.cos(an) * 3]], GOLD, a); this.finOnce(f, 's', () => sfx('shoot', { vol: 0.8, rate: 0.7 })); },
  fin_cCConstel(g, f, A, u, w, ground) { // 천궁 개방: 하늘에 화살촉 별자리가 이어지고 · 모두 한꺼번에 떨어져 엇갈려 박힌다
    const at = f.at, a = fade(A, f, 0.4), pts = f.pts ||= Array.from({ length: 9 }, (_, i) => [f.x + (rnd(f.seed + i) - 0.5) * 140, f.y + (rnd(f.seed * 2 + i) - 0.5) * 70]);
    if (ground) { if (A > at) for (const [x, y] of pts) { f['c' + x] ||= crackPts(x, y, rnd(x) * TAU, 14, x); crack(g, f['c' + x], ease(cl((A - at) / 0.1)), 1.6, a, GOLD[2]); } return; }
    if (A < at) { const k = cl(A / (at * 0.7)), sky = -90; for (let i = 0; i < pts.length; i++) { if (i / pts.length > k) break; const [x, y] = pts[i]; FX.glint(g, x, y + sky, 3, '#fff4c0', 0.9); if (i) { const [x0, y0] = pts[i - 1]; g.fillStyle = hexA(GOLD[1], 0.6); const n = 16; for (let j = 0; j <= n; j += 2) g.fillRect(R(lerp(x0, x, j / n)), R(lerp(y0, y, j / n) + sky), 1, 1); } }
      if (A > at * 0.7) for (const [x, y] of pts) FX.outl(g, [[x, y + sky + 6], [x - 2, y + sky], [x + 2, y + sky]], GOLD, cl((A - at * 0.7) / 0.2)); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 1, rate: 1.2 }); for (const [x, y] of pts) this.finChips(x, y, GOLD, 5, 90, 40, true); });
    const k = ease(cl((A - at) / 0.08)); for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], an = Math.PI / 2 + (i % 2 ? 0.35 : -0.35), c = Math.cos(an), s = Math.sin(an), tx = lerp(x - c * 90, x, k), ty = lerp(y - s * 90, y, k);
      FX.outl(g, [[tx, ty], [tx - c * 22 + s * 2, ty - s * 22 - c * 2], [tx - c * 22 - s * 2, ty - s * 22 + c * 2]], GOLD, a); } },

  // ── 원시의 돌진 ──
  fin_cCHoof(g, f, A, u, w, ground) { // 지나간 길에 패인 발굽 자국 · 흙먼지
    if (!ground) { if (A < 0.3 && Math.random() < 0.6) { const q = Math.random(); this.parts.push({ x: lerp(f.x, f.x2, q), y: lerp(f.y, f.y2, q) + 2, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.6, max: 0.6, color: EARTH[2], g: -4, size: 2 }); } return; }
    const a = fade(A, f, 0.8), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.floor(L / 14), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), nx = -Math.sin(an), ny = Math.cos(an);
    for (let i = 1; i <= n; i++) { if (i / n > cl(A / 0.22)) break; const q = i / n, s = i % 2 ? 1 : -1, x = lerp(f.x, f.x2, q) + nx * 4 * s, y = lerp(f.y, f.y2, q) + ny * 3 * s + 2; // 갈라진 발굽 한 쌍
      const c = Math.cos(an), sn = Math.sin(an); for (const d of [-1.2, 1.2]) { const hx = x + nx * d, hy = y + ny * d * 0.6; // 갈라진 발굽: 앞이 뾰족한 반달 둘 + 밀려난 흙
        g.fillStyle = hexA(EARTH[0], a * 0.75); g.fillRect(R(hx), R(hy), 1, 1); g.fillRect(R(hx - c), R(hy - sn), 1, 1); g.fillRect(R(hx + c), R(hy + sn * 0.5), 1, 1); }
      g.fillStyle = hexA(EARTH[2], a * 0.6); g.fillRect(R(x - c * 3), R(y - sn * 2 - 1), 2, 1); } },
  fin_cCToss(g, f, A, u, w, ground) { // 뿔에 걸린 적이 떠올랐다 떨어진다 (그림자 · 땅에 닿는 먼지)
    const at = f.at, k = cl(A / at), h = Math.sin(Math.PI * k) * 26; follow(f, w);
    if (ground) { if (A < at) blob(g, f.x, f.y + 2, 6 - h * 0.08, 2, '#000000', 0.35, 0.4); return; }
    if (A >= at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.8 }); this.finChips(f.x, f.y, EARTH, 16, 120, 60); }); },
  fin_cCRubble(g, f, A, u, w, ground) { // 멈춘 자리에서 흙과 돌덩이가 파도처럼 앞으로 쏟아진다
    const k = ease(cl(A / 0.35)), a = fade(A, f, 0.4);
    if (ground) { for (let i = -3; i <= 3; i++) { const an = f.a + i * 0.15; f['c' + i] ||= crackPts(f.x, f.y + 2, an, 50 + rnd(i + f.seed) * 25, f.seed + i); crack(g, f['c' + i], k, 2, a); } return; }
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.9, rate: 0.7 }); this.finChips(f.x, f.y, EARTH, 20, 160, 70); });
    for (let i = 0; i < 10; i++) { const an = f.a + (rnd(i + f.seed) - 0.5) * 1.0, d = 10 + k * (40 + rnd(i * 3) * 30), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.6 - Math.sin(Math.PI * k) * (6 + rnd(i) * 8);
      FX.outl(g, blobPts(x, y, 2.5 + rnd(i * 5) * 2, i, 1, 0.8), EARTH, a); } },
  fin_cCBeast(g, f, A, u, w, ground) { // 태고의 짐승: 흙먼지 갈기를 두른 거대한 뿔 해골이 내 길을 따라 덮쳐 지나간다
    const k = ease(cl(A / 0.55)), a = fade(A, f, 0.45), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k), c = Math.cos(f.a), s = Math.sin(f.a), fl = c < 0 ? -1 : 1;
    if (ground) { blob(g, x, y + 3, 20, 5, '#000000', a * 0.35, 0.35); for (let i = 1; i < 6; i++) { const q = Math.max(0, k - i * 0.05); blob(g, lerp(f.x, f.x2, q), lerp(f.y, f.y2, q) + 2, 6, i, EARTH[1], a * 0.3, 0.4); } return; }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('heavySwing', { vol: 1, rate: 0.4 }));
    for (let i = 0; i < 8; i++) { const q = Math.max(0, k - i * 0.04); blob(g, lerp(f.x, f.x2, q) - c * 10, lerp(f.y, f.y2, q) - 14 - Math.sin(A * 12 + i) * 3, 9 - i * 0.6, i + 9, EARTH[1 + (i % 2)], a * 0.5 * (1 - i / 8), 0.8); }
    const hx = x + c * 6, hy = y - 16, at = (dx, dy) => [hx + dx * fl, hy + dy];
    FX.outl(g, [at(-10, -6), at(6, -8), at(14, -2), at(13, 4), at(4, 6), at(-8, 4)], BONE, a); // 머리뼈
    g.fillStyle = hexA('#1a0a04', a); const e1 = at(3, -3); g.fillRect(R(e1[0]) - 1, R(e1[1]), 3, 2); g.fillStyle = hexA('#ff5a2a', a); g.fillRect(R(e1[0]), R(e1[1]), 1, 1);
    for (const sg of [-1, 1]) stampLine(g, [at(-4, -5), at(-12, -12 - sg * 2), at(-6, -20 - sg * 2), at(4, -18 - sg)], (q) => 3.2 * (1 - q * 0.7), BONE, a * (sg > 0 ? 1 : 0.7)); // 휘어 감긴 뿔
    for (let i = 0; i < 3; i++) FX.outl(g, [at(8 + i * 2, 4), at(9 + i * 2, 8), at(10 + i * 2, 4)], BONE, a); },

  // ── 용암 균열 ──
  fin_cCMagmaPop(g, f, A, u, w, ground) { // 갈라진 금 속에서 용암 방울이 부풀어 터진다
    const k = cl(A / 0.25), a = fade(A, f, 0.3);
    if (ground) { blob(g, f.x, f.y, 6 + k * 3, f.seed, LAVA[1], a * 0.6, 0.45); return; }
    if (A < 0.25) { const s = 2 + k * 4; ditherShape(g, (q) => blobPts(f.x, f.y - s * 0.6, s, f.seed, q, 0.8), LAVA[1], 1, 1.2); g.fillStyle = LAVA[2]; g.fillRect(R(f.x - s * 0.3), R(f.y - s), 1, 1); return; }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 0.9 }); this.finChips(f.x, f.y - 3, LAVA, 12, 100, 70, true); }); },
  fin_cCObsidian(g, f, A, u, w, ground) { // 균열 가장자리가 식으며 흑요석 가시가 양쪽으로 비스듬히 솟는다
    const a = fade(A, f, 0.6), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), nx = -Math.sin(an), ny = Math.cos(an), n = Math.max(4, R(L / 14));
    if (ground) return;
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const rr = rnd(f.seed * 5 + i * 2 + s); if (rr < 0.4) continue; const q = (i + rnd(f.seed + i + s * 3)) / n, tA = q * 0.25, k = ease(cl((A - tA) / 0.12)); if (k <= 0) continue; const off = 9 + rnd(i * 11 + s) * 10; // 띄엄띄엄 · 거리도 제각각 (줄 맞춘 기찻길이 되지 않게)
      const x = lerp(f.x, f.x2, q) + nx * off * s, y = lerp(f.y, f.y2, q) + ny * off * 0.7 * s, h = (8 + rnd(f.seed + i * 2 + s) * 7) * k, lean = nx * s * 5;
      g.save(); g.beginPath(); g.rect(x - 10, y - 24, 20, 25); g.clip(); FX.outl(g, [[x - 2.5, y + 1], [x + lean * 0.5 - 1, y - h * 0.6], [x + lean, y - h], [x + 2.5, y + 1]], OBS, a); g.restore();
      if (k < 1) this.finOnce(f, 'b' + i + s, () => this.finChips(x, y, LAVA, 2, 40, 20, true)); } },
  fin_cCFork(g, f, A, u, w, ground) { // 균열 끝이 두 갈래로 갈라져 달린다 (금 속 용암)
    if (!ground) { if (A > f.at && A < f.at + 0.05) this.finOnce(f, 's', () => { sfx('crack', { vol: 0.6, rate: 1.0 }); this.finChips(f.x2, f.y2, LAVA, 8, 80, 40, true); }); return; }
    const a = fade(A, f, 0.6), k = ease(cl(A / f.at)); f.pts ||= seamPts(f.x, f.y, f.x2, f.y2, f.seed, 12, 5); crack(g, f.pts, k, 3, a, LAVA[2]);
    const n = R(f.pts.length * k); for (let i = 1; i < n; i += 2) { g.fillStyle = hexA(LAVA[1], a * (0.6 + 0.4 * Math.sin(A * 6 + i))); g.fillRect(R(f.pts[i][0]), R(f.pts[i][1]), 1, 1); } },
  fin_cCGeyser(g, f, A, u, w, ground) { // 분화: 금에서 용암이 솟구쳐 휘며 쏟아진다 (기둥이 아니라 덩어리 물줄기)
    const a = fade(A, f, 0.4), k = cl(A / 0.6);
    if (ground) { blob(g, f.x, f.y + 1, 10 * ease(cl(A / 0.2)), f.seed, LAVA[0], a * 0.8, 0.45); blob(g, f.x, f.y + 1, 7 * ease(cl(A / 0.2)), f.seed + 3, LAVA[1], a * 0.7, 0.45); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 4, LAVA, 14, 130, 120, true); });
    for (let i = 0; i < 10; i++) { const t2 = cl(k * 1.4 - i * 0.07); if (t2 <= 0 || t2 >= 1) continue; const vx = (rnd(f.seed + i) - 0.5) * 30, h = 50 + rnd(i * 3) * 20, x = f.x + vx * t2, y = f.y - h * 4 * t2 * (1 - t2), s = 2.6 - t2 * 1.2;
      ditherShape(g, (q) => blobPts(x, y, s, i, q, 1), LAVA[1], a, 1.3); g.fillStyle = hexA(LAVA[2], a); g.fillRect(R(x), R(y - 1), 1, 1); } },
  fin_cCLavaBomb(g, f, A, u, w, ground) { // 날아온 용암 덩이가 떨어져 튀고 · 작은 웅덩이
    const k = cl(A / 0.25), a = fade(A, f, 0.3);
    if (ground) { if (k >= 1) blob(g, f.x, f.y, 6, 4, LAVA[1], a * 0.6, 0.45); return; }
    if (k < 1) { const y = f.y - (1 - k) * 50; ditherShape(g, (q) => blobPts(f.x, y, 2.4, 3, q, 1), LAVA[1], 1, 1.3); return; }
    this.finOnce(f, 's', () => this.finChips(f.x, f.y - 2, LAVA, 6, 70, 40, true)); },
};

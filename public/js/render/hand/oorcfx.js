// 오크 독창 스킬 핵 단계 그림 (sim/hand/oorc.js 의 사건 { t: 'fin', s: 'oor…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 흙 · 바위 · 갈라진 땅 · 쇠사슬 · 쇠붙이(볼트 · 톱니 · 모루 · 피스톤) · 증기 · 이끼 · 칼 · 금화 (빛 막대 · 맨 고리 없음)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { sprite } from '../assets.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const EARTH = ['#1e140a', '#6a4a2c', '#b08a5a'], ROCK = ['#14100c', '#6e6458', '#b8ac98'], METAL = ['#1a1a22', '#8a909a', '#e8ecf2'];
const IRON = ['#14141a', '#4a4a56', '#9aa0ae'], RUST = ['#2a1408', '#8a4a20', '#d89050'], GOLD = ['#3a2404', '#d8a020', '#fff0a0'];
const STEAM = ['#5a6068', '#c8ccd4', '#ffffff'], SLAG = ['#3a0a04', '#e8501a', '#ffd060'], MOSS = ['#0e2010', '#3a7a2a', '#9ad05a'];
const WOOD = ['#1e140a', '#6a4626', '#a07848'], BANNER = ['#2a0606', '#a01818', '#f06050'], SHROOM = ['#2a0a10', '#c03040', '#f8e0c8'];
const fade = (A, f, t = 0.4) => 1 - cl((A - f.max + t) / t);
const disc = (g, x, y, rx, ry, col, a, seed = 0, rough = 0.35) => ditherShape(g, FX.discShape(x, y, rx, ry, seed, rough), col, a, 1.5);
function rock(g, x, y, s, seed, a = 1, P = ROCK) { const o = []; for (let i = 0; i < 7; i++) { const an = seed + i * TAU / 7, j = 0.7 + rnd(seed * 3 + i) * 0.5; o.push([x + Math.cos(an) * s * j, y + Math.sin(an) * s * j * 0.8]); } FX.outl(g, o, P, a); }
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, wd, a, C = ['#0a0604', '#2a1c10', '#6a4a2c']) { const n = Math.min(pts.length, Math.max(2, R(pts.length * k))); if (pts.length < 2) return; stampLine(g, pts.slice(0, n), (q) => wd * 0.5 * (1 - q * 0.8), C, a); }
// 김 덩이 (외곽선 없이 가운데 희고 가장자리 녹는다)
function steam(g, x, y, r, a, sd2) { ditherShape(g, FX.discShape(x, y, r, r * 0.8, sd2, 0.45), STEAM[1], a * 0.7, 1.6); ditherShape(g, FX.discShape(x - r * 0.2, y - r * 0.25, r * 0.5, r * 0.4, sd2 + 3, 0.4), STEAM[2], a * 0.5, 1.4); }
function chain(g, x1, y1, x2, y2, a = 1, sag = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return; const cs = (x2 - x1) / L, sn = (y2 - y1) / L;
  for (let d = 2, i = 0; d < L - 1; d += 4, i++) { const k = d / L, x = x1 + cs * d, y = y1 + sn * d + Math.sin(Math.PI * k) * sag;
    g.fillStyle = hexA(METAL[0], a); if (i % 2) g.fillRect(R(x - 2), R(y - 1), 4, 3); else g.fillRect(R(x - 1), R(y - 2), 3, 4);
    g.fillStyle = hexA(METAL[1], a); g.fillRect(R(x), R(y), 1, 1); if (i % 3 === 0) { g.fillStyle = hexA(METAL[2], a); g.fillRect(R(x), R(y - 1), 1, 1); } }
}
// 갈고리 (끝에서 an 쪽으로 휜 쇠 · 미늘)
function hook(g, x, y, an, a = 1) { const c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c;
  stampLine(g, [[x - c * 5, y - s * 5], [x, y], [x + nx * 3 - c * 2, y + ny * 3 - s * 2], [x + nx * 4 - c * 5, y + ny * 4 - s * 5]], () => 1.4, METAL, a);
  FX.outl(g, [[x + nx * 4 - c * 5, y + ny * 4 - s * 5], [x + nx * 6 - c * 3, y + ny * 6 - s * 3], [x + nx * 3 - c * 4, y + ny * 3 - s * 4]], METAL, a); }
// 톱니바퀴 (n 이빨 · 가운데 구멍) — 반만 보이게 cut(땅 위 y 아래는 안 그린다)
function gearPts(x, y, r, n, rot, sy = 1) { const o = []; for (let i = 0; i < n * 4; i++) { const an = rot + i * TAU / (n * 4), tooth = (i % 4) < 2 ? 1 : 0.78; o.push([x + Math.cos(an) * r * tooth, y + Math.sin(an) * r * tooth * sy]); } return o; }
function knife(g, x, y, ang, a = 1, sc = 1) { const im = sprite('weapon_knife'); if (!im) return; g.save(); g.globalAlpha *= a; g.translate(R(x), R(y)); g.rotate(ang + Math.PI / 2); g.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc); g.restore(); }
function coin(g, x, y, s, spin, a) { const wd = Math.max(1, Math.abs(Math.cos(spin)) * s); FX.outl(g, [[x - wd, y], [x - wd * 0.7, y - s * 0.7], [x, y - s], [x + wd * 0.7, y - s * 0.7], [x + wd, y], [x + wd * 0.7, y + s * 0.7], [x, y + s], [x - wd * 0.7, y + s * 0.7]], GOLD, a); if (wd > 1.5) FX.px(g, x - wd * 0.3, y - s * 0.3, hexA('#ffffff', a)); }
// 이끼 뭉치 (울퉁불퉁 · 밝은 끝 점)
function mossTuft(g, x, y, s, seed, a) { disc(g, x, y, s, s * 0.6, MOSS[1], a, seed, 0.6); for (let i = 0; i < 3; i++) FX.px(g, x + (rnd(seed + i) - 0.5) * s * 1.4, y - rnd(seed * 2 + i) * s * 0.6, hexA(MOSS[2], a)); g.fillStyle = hexA(MOSS[0], a); g.fillRect(R(x - s * 0.6), R(y + s * 0.4), R(s * 1.2), 1); }

export const OOrcFxMethods = {
  // ── 탄 ──
  hp_oorBolt(pr) { const g = this.g, a = this.world.t * 18; FX.outl(g, [[pr.x - 2.5, pr.y - 1.5], [pr.x + 2.5, pr.y - 1.5], [pr.x + 2.5, pr.y + 1.5], [pr.x - 2.5, pr.y + 1.5]].map(([x, y]) => [pr.x + (x - pr.x) * Math.cos(a) - (y - pr.y) * Math.sin(a), pr.y + (x - pr.x) * Math.sin(a) + (y - pr.y) * Math.cos(a)]), RUST, 1);
    for (let i = 1; i < 4; i++) { g.fillStyle = hexA(STEAM[1], 0.5 - i * 0.12); g.fillRect(R(pr.x - pr.vx / 120 * i * 3), R(pr.y - pr.vy / 120 * i * 3), 2, 2); } },
  hp_oorRivet(pr) { const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    stampLine(g, [[pr.x - c * 4, pr.y - s * 4], [pr.x, pr.y]], () => 1.2, IRON, 1); FX.outl(g, [[pr.x - s * 2, pr.y + c * 2], [pr.x + c * 2, pr.y + s * 2], [pr.x + s * 2, pr.y - c * 2]], METAL, 1);
    if (Math.random() < 0.3) this.parts.push({ x: pr.x, y: pr.y, vx: 0, vy: 0, t: 0.15, max: 0.15, color: '#ffc060', size: 1 }); },
  hp_oorKnife(pr) { knife(this.g, pr.x, pr.y, Math.atan2(pr.vy, pr.vx)); },

  // ── 걷어차 굴리기 ──
  fin_oorFurrow(g, f, A, u, w, ground) { // 굴러간 고랑: 두 줄 파임 · 양옆 흙 둔덕 → 흙이 솟아 터진다
    const a = fade(A, f, 0.5), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y) * cl(A / 0.4), c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c;
    if (ground) { for (let d = 0; d < L; d += 1.5) for (const k of [-1, 1]) { if (rnd(d * 5 + k) < 0.25) continue; FX.px(g, f.x + c * d + nx * k * 3, f.y + 3 + s * d + ny * k * 2, hexA('#1a1008', 0.6 * a)); }
      for (let d = 6; d < L; d += 9) for (const k of [-1, 1]) rock(g, f.x + c * d + nx * k * (6 + rnd(d) * 2), f.y + 3 + s * d + ny * k * 4, 1.6, d + k, a * 0.8, EARTH); return; }
    if (f.burst && A >= f.at) { this.finOnce(f, 'b', () => { for (let d = 10; d < L; d += 14) this.finChips(f.x + c * d, f.y + s * d, EARTH, 3, 60, 70); sfx('crack', { vol: 0.4, rate: 1.2 }); });
      const k = cl((A - f.at) / 0.5); for (let d = 8; d < L; d += 16) disc(g, f.x + c * d, f.y + s * d - 4 - k * 8, 4 + k * 4, 3 + k * 3, '#9a8060', 0.5 * (1 - k), d); }
  },
  fin_oorBonk(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; } const a = 1 - cl(A / f.max), k = ease(cl(A / 0.12)), r = 6 + k * 5;
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.5, rate: 1.4 }); this.finChips(f.x, f.y - 6, ROCK, 6, 90, 40); });
    const o = []; for (let i = 0; i < 10; i++) { const an = i * TAU / 10, rr = i % 2 ? r * 0.45 : r; o.push([f.x + Math.cos(an) * rr, f.y - 8 + Math.sin(an) * rr * 0.8]); } FX.outl(g, o, ['#3a2a10', '#f0d070', '#ffffff'], a * 0.9); },
  fin_oorBoulder(g, f, A, u, w, ground) { // 걷어찬 적을 감싼 큰 바위가 굴러간다 · 흙먼지 꼬리
    const T = f.len / f.sp, k = cl(A / T), d = f.len * k, x = f.x + Math.cos(f.a) * d, y = f.y + Math.sin(f.a) * d; if (A > T) return;
    if (ground) { disc(g, x, y + 4, 13, 5, '#000000', 0.3, 0, 0.1); for (let q = 4; q < d; q += 3) FX.px(g, f.x + Math.cos(f.a) * q, f.y + 5 + Math.sin(f.a) * q, hexA('#2a1c10', 0.5)); return; }
    const rot = d / 12 * (Math.cos(f.a) >= 0 ? 1 : -1), o = []; for (let i = 0; i < 9; i++) { const an = rot + i * TAU / 9, j = 0.85 + rnd(i * 3.3) * 0.25; o.push([x + Math.cos(an) * 13 * j, y - 10 + Math.sin(an) * 12 * j]); }
    FX.outl(g, o, ROCK, 1); for (let i = 0; i < 3; i++) { const an = rot + i * 2.1; crack(g, crackPts(x + Math.cos(an) * 3, y - 10 + Math.sin(an) * 3, an, 8, i + 1, 3), 1, 1.6, 1); }
    FX.px(g, x - 4, y - 16, hexA(ROCK[2], 1)); FX.px(g, x - 3, y - 17, hexA('#ffffff', 0.7));
    if (Math.random() < 0.6) this.parts.push({ x: x - Math.cos(f.a) * 12, y: y - 2, vx: -Math.cos(f.a) * 30 + (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, t: 0.4, max: 0.4, color: Math.random() < 0.5 ? EARTH[1] : EARTH[2], g: 200, size: 2, chunk: true });
    if (rnd(R(A * 10)) < 0.2) this.finOnce(f, 'r' + R(A * 10), () => sfx('hitHeavy', { vol: 0.25, rate: 0.6 })); },

  // ── 약탈 돌격 ──
  fin_oorHook(g, f, A, u, w, ground) { // 쇠 갈고리가 날아가 걸리고 사슬째 끌려온다
    if (ground) return; const e = enemyAt(w, f.id), go = 0.15, k = A < go ? A / go : 1, back = cl((A - go) / (f.max - go));
    const tx = e ? e.x : f.x2, ty = (e ? e.y : f.y2) - 6, hx = lerp(f.x, tx, k), hy = lerp(f.y - 8, ty, k), a = 1 - cl((A - f.max + 0.15) / 0.15);
    chain(g, f.x, f.y - 8, hx, hy, a, 4 * (1 - back)); hook(g, hx, hy, Math.atan2(hy - f.y + 8, hx - f.x), a);
    if (A >= go) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.4, rate: 1.3 }); this.finChips(hx, hy, METAL, 4, 50, 20, true); }); },
  fin_oorCoin(g, f, A, u, w, ground) { // 금화가 돌며 떨어져 땅에 박히고 튄다
    const t = A - f.at; if (t < 0) return; const fall = 0.3, k = cl(t / fall), a = fade(A, f, 0.3);
    if (ground) { if (k < 1) disc(g, f.x, f.y + 2, 3 * k + 1, 1.5, '#000000', 0.3, 0, 0); else disc(g, f.x, f.y + 2, 5, 2.2, '#2a1c10', 0.4 * a, f.seed); return; }
    if (k < 1) { const y = f.y - (1 - k * k) * 90; coin(g, f.x, y, 3, t * 22 + f.seed, 1); FX.px(g, f.x, y - 5, hexA(GOLD[2], 0.5)); return; }
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.3, rate: 2 }); this.finChips(f.x, f.y, GOLD, 5, 70, 50, true); });
    const b = cl((t - fall) / 0.3); coin(g, f.x + b * 4, f.y - 2 - Math.sin(Math.PI * b) * 7, 3, 1.4, a); if (b < 0.4) FX.glint(g, f.x, f.y - 4, 5 * (1 - b / 0.4), GOLD[2], 1); },

  // ── 압력 배출 ──
  fin_oorDroplet(g, f, A, u, w, ground) { // 끓는 물방울이 튀어 떨어져 데인 자국 · 김
    const k = cl(A / f.ft), a = fade(A, f, 0.5);
    if (ground) { if (k >= 1) { disc(g, f.x2, f.y2 + 1, 5, 2.4, '#3a4a58', 0.5 * a, f.x2); FX.px(g, f.x2 + 1, f.y2, hexA('#a8d0f0', a)); } return; }
    if (k < 1) { const x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 18; FX.outl(g, [[x, y - 2], [x + 1.5, y], [x, y + 1.5], [x - 1.5, y]], ['#2a3a4a', '#9ad0f0', '#ffffff'], 1); return; }
    this.finOnce(f, 'h', () => this.finChips(f.x2, f.y2, ['#2a3a4a', '#9ad0f0', '#ffffff'], 4, 40, 30)); const s = cl((A - f.ft) / 0.8); steam(g, f.x2, f.y2 - 3 - s * 10, 2 + s * 4, 0.6 * (1 - s), f.x2); },
  fin_oorPop(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.35, rate: 1.6 }); this.finChips(f.x, f.y, ['#3a1a04', '#ffb040', '#fff0a0'], 5, 80, 30, true); }); steam(g, f.x, f.y - A * 20, 3 + A * 10, 0.7 * (1 - u), 4); },
  fin_oorSteamCloud(g, f, A, u, w, ground) { // 고이는 김: 낮게 깔린 덩이가 일렁이며 솟는다 · 바닥은 젖어 번들
    const a = fade(A, f, 0.6) * cl(A / 0.3);
    if (ground) { disc(g, f.x, f.y + 2, f.r * 0.8, f.r * 0.35, '#2a3440', 0.2 * a, 7, 0.5); return; }
    for (let i = 0; i < 7; i++) { const ph = (A * 0.5 + rnd(i)) % 1, an = rnd(i * 3) * TAU, d = f.r * 0.6 * rnd(i * 7); steam(g, f.x + Math.cos(an) * d, f.y - 4 + Math.sin(an) * d * 0.5 - ph * 16, 6 + ph * 6, 0.45 * a * (1 - ph), i); } },
  fin_oorJet(g, f, A, u, w, ground) { // 길게 뿜는 증기 줄기: 김 덩이가 앞으로 밀려가며 부풀고 · 끝에 쇠 불똥
    if (ground) return; const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), c = Math.cos(an), s = Math.sin(an), on = A < 0.8, a = 1 - cl((A - 0.8) / 0.3);
    this.finOnce(f, 's', () => sfx('reaction', { vol: 0.6, rate: 0.5 }));
    for (let i = 0; i < 14; i++) { const ph = ((A * 2.4 + i / 14) % 1), d = ph * L, wob = Math.sin(i * 1.7 + A * 9) * 3 * ph; if (!on && ph > a) continue;
      steam(g, f.x + c * d - s * wob, f.y + s * d + c * wob, 3 + ph * 9, 0.65 * a * (1 - ph * 0.6), i); }
    if (on && Math.random() < 0.4) this.parts.push({ x: f.x2, y: f.y2, vx: c * 60 + (Math.random() - 0.5) * 60, vy: s * 60 - 30, t: 0.3, max: 0.3, color: '#ffd080', size: 1, glow: true }); },

  // ── 고쳐 놓는 손 ──
  fin_oorWrench(g, f, A, u, w, ground) { // 커다란 렌치를 한 바퀴 휘두른다 (지나간 자리 쇠 결)
    if (ground) return; const p = w.player, k = ease(cl(A / 0.25)), rot = -Math.PI * 0.8 + k * TAU * 0.9, a = 1 - cl((A - 0.28) / 0.12), L = 20;
    for (let j = 1; j < 5; j++) { const b = rot - j * 0.25 * f.face; FX.px(g, p.x + Math.cos(b) * f.face * L, p.y - 8 + Math.sin(b) * L * 0.6, hexA(METAL[2], a * (0.6 - j * 0.12))); }
    const c = Math.cos(rot) * f.face, s = Math.sin(rot) * 0.6, x2 = p.x + c * L, y2 = p.y - 8 + s * L;
    stampLine(g, [[p.x + c * 4, p.y - 8 + s * 4], [x2, y2]], () => 2, IRON, a); FX.outl(g, [[x2 - 3, y2 - 3], [x2 + 3, y2 - 3], [x2 + 3, y2 + 3], [x2 + 1, y2 + 3], [x2 + 1, y2], [x2 - 1, y2], [x2 - 1, y2 + 3], [x2 - 3, y2 + 3]], METAL, a);
    this.finOnce(f, 's', () => sfx('swing', { vol: 0.4, rate: 0.8 })); },
  fin_oorPlates(g, f, A, u, w, ground) { // 덧댄 쇠판: 몸 앞쪽에 리벳 박힌 쇠판 넷
    if (ground) return; const p = w.player, a = cl(A / 0.2) * fade(A, f, 0.4), d = p.dir || 1;
    for (const [ox, oy] of [[-4, -12], [4, -11], [-3, -4], [3, -4]]) { const x = p.x + ox * d, y = p.y + oy + (A < 0.2 ? (0.2 - A) * -30 : 0); FX.outl(g, [[x - 2.5, y - 2], [x + 2.5, y - 2.4], [x + 2.5, y + 2], [x - 2.5, y + 2.2]], IRON, 0.9 * a); FX.px(g, x - 1.5, y - 1, hexA(METAL[2], a)); FX.px(g, x + 1.5, y + 1, hexA(METAL[2], a)); }
    if (A < 0.05) this.finOnce(f, 's', () => sfx('hitArmor', { vol: 0.5, rate: 0.9 })); },
  fin_oorGear(g, f, A, u, w, ground) { // 땅을 가르고 솟은 큰 톱니바퀴가 돌며 갈아 댄다 · 불똥 · 흙 튐
    const up = ease(cl(A / 0.25)), down = cl((A - f.max + 0.35) / 0.35), r = 20, cy = f.y + r * (1 - up * 0.85 + down * 0.85), rot = A * 9;
    if (ground) { disc(g, f.x, f.y + 2, 26, 7, '#14100a', 0.55 * (1 - down), 3); crack(g, crackPts(f.x - 24, f.y + 2, 0, 48, 2), 1, 2, 1 - down); return; }
    this.finOnce(f, 'u', () => { sfx('crack', { vol: 0.7, rate: 0.7 }); this.finChips(f.x, f.y, ROCK, 12, 100, 70); });
    g.save(); g.beginPath(); g.rect(f.x - 40, f.y - 60, 80, 60 + 2); g.clip();
    FX.outl(g, gearPts(f.x, cy, r, 10, rot), RUST, 1); FX.outl(g, gearPts(f.x, cy, r * 0.42, 6, -rot * 0.5), IRON, 1); disc(g, f.x, cy, 2.5, 2.5, '#0a0806', 1, 1, 0);
    for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6; FX.px(g, f.x + Math.cos(an) * r * 0.65, cy + Math.sin(an) * r * 0.65, hexA(RUST[2], 0.9)); } g.restore();
    if (A < f.max - 0.35 && Math.random() < 0.7) for (const sgn of [-1, 1]) this.parts.push({ x: f.x + sgn * 14, y: f.y - 1, vx: sgn * (40 + Math.random() * 60), vy: -60 - Math.random() * 50, t: 0.35, max: 0.35, color: Math.random() < 0.5 ? '#ffc060' : EARTH[1], g: 300, size: 1, glow: Math.random() < 0.5 });
    if (R(A * 7) !== f.lt) { f.lt = R(A * 7); if (A < f.max - 0.4) sfx('hitArmor', { vol: 0.2, rate: 1.7 }); } },

  // ── 증기 발사 내려찍기 ──
  fin_oorSteamDrop(g, f, A, u, w, ground) { // 날아가는 동안 떨어진 김 덩이가 땅에 닿아 퍼진다
    const t = A - f.at; if (t < 0) return; const k = cl(t / 0.2), a = fade(A, f, 0.6);
    if (ground) { if (k >= 1) disc(g, f.x, f.y + 2, 12, 4, '#3a4048', 0.35 * a, f.x); return; }
    if (k < 1) { steam(g, f.x, f.y - f.h * (1 - k), 4, 0.8, 2); return; } this.finOnce(f, 'h', () => this.finChips(f.x, f.y, STEAM, 5, 70, 20, true));
    const s = cl((t - 0.2) / 0.7); for (let i = 0; i < 4; i++) { const an = i * TAU / 4 + 0.4; steam(g, f.x + Math.cos(an) * s * 16, f.y - 2 + Math.sin(an) * s * 6 - s * 4, 3 + s * 4, 0.6 * (1 - s), i); } },
  fin_oorSlag(g, f, A, u, w, ground) { // 녹은 쇳물 자국: 붉게 끓고 식으며 검게 굳는다 · 거품
    const k = ease(cl(A / 0.25)), cool = cl((A - 1) / (f.max - 1)), a = fade(A, f, 0.5);
    if (!ground) { if (Math.random() < 0.15 * (1 - cool)) this.parts.push({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y + (Math.random() - 0.5) * f.r * 0.4, vx: 0, vy: -16, t: 0.5, max: 0.5, color: '#ffb040', size: 1, glow: true }); return; }
    disc(g, f.x, f.y + 2, f.r * k, f.r * 0.4 * k, '#1a0a06', 0.7 * a, 5, 0.5); disc(g, f.x, f.y + 2, f.r * 0.75 * k, f.r * 0.3 * k, cool > 0.6 ? '#4a1a0a' : SLAG[1], 0.7 * a * (1 - cool * 0.6), 9, 0.6);
    for (let i = 0; i < 7; i++) { const an = rnd(i) * TAU, d = rnd(i * 3) * f.r * 0.6 * k, ph = (A * 1.2 + rnd(i + 5)) % 1; if (ph > 0.5) continue; FX.px(g, f.x + Math.cos(an) * d, f.y + 2 + Math.sin(an) * d * 0.4, hexA(SLAG[2], a * (1 - cool))); } },
  fin_oorPiston(g, f, A, u, w, ground) { // 하늘에서 쇠 피스톤이 내리꽂혀 김을 뿜고 다시 올라간다
    const t = A - f.at, down = t < 0 ? ease(cl((A - f.at + 0.15) / 0.15)) : 1, up = cl((t - 0.3) / 0.4), off = (1 - down) * 70 + up * 80, a = 1 - up;
    if (ground) { disc(g, f.x, f.y + 2, 11 * (0.5 + down * 0.5), 4, '#000000', 0.35 * a, 0, 0.1); if (t >= 0) { disc(g, f.x, f.y + 2, 14, 5, '#14100a', 0.5 * fade(A, f, 0.5), 6); for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y + 2, i * 1.57 + 0.4, 18, i + f.x, 4), 1, 1.6, fade(A, f, 0.5)); } return; }
    if (t >= 0) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y, ROCK, 10, 110, 50); });
    if (a > 0) { const y = f.y - off; stampLine(g, [[f.x, y - 70], [f.x, y - 14]], () => 3, METAL, a); FX.outl(g, [[f.x - 9, y - 14], [f.x + 9, y - 14], [f.x + 9, y], [f.x - 9, y]], IRON, a);
      for (const ox of [-6, 0, 6]) FX.px(g, f.x + ox, y - 11, hexA(METAL[2], a)); FX.outl(g, [[f.x - 6, y - 20], [f.x + 6, y - 20], [f.x + 5, y - 14], [f.x - 5, y - 14]], RUST, a); }
    if (t >= 0 && t < 0.6) for (const s of [-1, 1]) steam(g, f.x + s * (10 + t * 30), f.y - 3 - t * 10, 3 + t * 8, 0.7 * (1 - t / 0.6), s + 2); },

  // ── 이끼 가면의 외침 ──
  fin_oorSpore(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; } const k = cl(A / f.max);
    this.finOnce(f, 's', () => sfx('reaction', { vol: 0.3, rate: 1.8 }));
    for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + rnd(i) , d = 4 + ease(k) * 16 * (0.6 + rnd(i * 3) * 0.4); FX.px(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6 - k * 6, hexA(i % 3 ? '#c8e070' : '#f0f8c0', 1 - k)); if (i % 3 === 0) FX.px(g, f.x + Math.cos(an) * d + 1, f.y - 8 + Math.sin(an) * d * 0.6 - k * 6, hexA('#c8e070', 0.6 * (1 - k))); } },
  fin_oorMossLine(g, f, A, u, w, ground) { // 이끼 붙은 적끼리 이끼 덩굴이 땅을 기어 이어졌다 조인다
    if (!ground) return; const pts = f.ids.map((id, i) => { const e = enemyAt(w, id); return e ? [e.x, e.y + 2] : [f.pts[i][0], f.pts[i][1] + 2]; }); if (pts.length < 2) return;
    const k = cl(A / 0.35), a = fade(A, f, 0.3), squeeze = A > 0.4 ? 1 - cl((A - 0.4) / 0.2) * 0.4 : 1;
    for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) continue; const m = Math.ceil(L / 3), line = [];
      for (let j = 0; j <= m * k; j++) { const q = j / m; line.push([lerp(x1, x2, q) + Math.sin(q * 9 + i) * 2.5 * squeeze, lerp(y1, y2, q) + Math.cos(q * 7 + i) * 1.5 * squeeze]); }
      if (line.length > 1) { stampLine(g, line, () => 1.6, MOSS, a); for (let j = 3; j < line.length; j += 6) mossTuft(g, line[j][0], line[j][1], 2.2, j + i, a); } } },
  fin_oorShroom(g, f, A, u, w, ground) { // 발밑에서 버섯이 쑥 솟아 갓이 부풀다 포자를 터뜨린다
    const up = ease(cl(A / 0.25)), pop = A >= f.at, a = pop ? 1 - cl((A - f.at) / 0.3) : 1;
    if (ground) { disc(g, f.x, f.y + 2, 7, 3, '#14200a', 0.5 * fade(A, f), 4); return; }
    if (a > 0) { const h = 9 * up, sw = pop ? 1 + cl((A - f.at) / 0.1) * 0.4 : 1 + Math.sin(A * 30) * 0.06 * up; stampLine(g, [[f.x, f.y], [f.x, f.y - h]], () => 2, ['#3a2a1a', '#e8dcc0', '#ffffff'], a);
      FX.outl(g, [[f.x - 7 * sw, f.y - h + 1], [f.x - 5 * sw, f.y - h - 5 * sw], [f.x, f.y - h - 7 * sw], [f.x + 5 * sw, f.y - h - 5 * sw], [f.x + 7 * sw, f.y - h + 1]], SHROOM, a);
      for (const ox of [-3, 2]) FX.px(g, f.x + ox * sw, f.y - h - 4 * sw, hexA(SHROOM[2], a)); }
    if (pop) this.finOnce(f, 'p', () => { sfx('reaction', { vol: 0.4, rate: 1.4 }); for (let i = 0; i < 14; i++) { const an = Math.random() * TAU, v = 30 + Math.random() * 50; this.parts.push({ x: f.x, y: f.y - 12, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 - 20, t: 0.6, max: 0.6, color: i % 2 ? '#c8e070' : '#e8a0b0', g: -10, size: 1, glow: true }); } }); },
  fin_oorMask(g, f, A, u, w, ground) { // 숲의 탈: 이끼 덮인 커다란 나무 탈이 내 뒤 땅에서 솟아 입을 벌려 외친다
    const up = ease(cl(A / f.at)), a = fade(A, f, 0.5), x = f.x, y = f.y - 6 - 30 * up, roar = A > f.at ? Math.min(1, (A - f.at) / 0.15) : 0;
    if (ground) { disc(g, x, f.y + 2, 26, 8, '#14100a', 0.55 * a, 3); for (let i = 0; i < 5; i++) crack(g, crackPts(x, f.y + 2, i * 1.26, 30, i + 2, 5), 1, 2, a); return; }
    if (A < 0.02) this.finOnce(f, 'u', () => sfx('crack', { vol: 0.7, rate: 0.5 }));
    g.save(); g.beginPath(); g.rect(x - 40, f.y - 90, 80, 90); g.clip(); const H2 = 28;
    const face = [[x - 18, y + 14], [x - 21, y - 4], [x - 16, y - H2 + 6], [x - 6, y - H2 - 2], [x + 6, y - H2 - 2], [x + 16, y - H2 + 6], [x + 21, y - 4], [x + 18, y + 14], [x + 8, y + 20], [x - 8, y + 20]];
    FX.outl(g, face, WOOD, a); for (let i = 0; i < 6; i++) stampLine(g, [[x - 14 + i * 5.5, y - H2 + 4], [x - 15 + i * 5.8, y + 14]], () => 0.7, [WOOD[1], WOOD[0], WOOD[0]], a * 0.5);
    for (const s of [-1, 1]) { FX.outl(g, [[x + s * 4, y - 10], [x + s * 13, y - 13], [x + s * 12, y - 6], [x + s * 5, y - 5]], ['#000000', '#0a0604', '#0a0604'], a); FX.px(g, x + s * 9, y - 9, hexA(roar ? '#f0ff90' : '#9ad05a', a)); }
    const mo = 3 + roar * 6; FX.outl(g, [[x - 8, y + 3], [x + 8, y + 3], [x + 6, y + 3 + mo], [x - 6, y + 3 + mo]], ['#000000', '#0a0604', '#1a0a04'], a);
    for (let i = 0; i < 8; i++) mossTuft(g, x - 18 + i * 5.2, y - H2 + 2 + Math.abs(i - 3.5) * 1.4, 3, i * 2.7, a); mossTuft(g, x - 19, y + 6, 3, 9, a); mossTuft(g, x + 18, y + 2, 3, 11, a);
    g.restore(); if (roar) this.finOnce(f, 'r', () => { sfx('reaction', { vol: 0.9, rate: 0.45 }); this.shake = Math.max(this.shake, 5); }); },
  fin_oorMossWave(g, f, A, u, w, ground) { // 이끼 물결: 뭉치가 땅을 타고 바깥으로 번지며 자란다 (뒤엔 이끼가 남는다)
    if (!ground) return; const t = A - f.at; if (t < 0) return; const k = ease(cl(t / 0.45)), a = fade(A, f, 0.6);
    for (let i = 0; i < 40; i++) { const an = i * TAU / 40 + rnd(i) * 0.15, rr = f.r * k * (0.85 + rnd(i * 3) * 0.2); mossTuft(g, f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.6, 3.2, i, a);
      if (i % 2 === 0) mossTuft(g, f.x + Math.cos(an) * rr * 0.55, f.y + Math.sin(an) * rr * 0.33, 2, i + 50, a * 0.7); } },

  // ── 모여라 외침 ──
  fin_oorBanner(g, f, A, u, w, ground) { // 전쟁 깃발: 꽂히며 흙이 튀고 · 찢긴 붉은 천이 펄럭인다
    const drop = ease(cl(A / 0.15)), a = fade(A, f, 0.4), y = f.y - (1 - drop) * 30;
    if (ground) { disc(g, f.x, f.y + 2, 5, 2, '#14100a', 0.5 * a, 1); return; }
    if (drop >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.5, rate: 0.8 }); this.finChips(f.x, f.y, EARTH, 8, 80, 50); });
    stampLine(g, [[f.x, y], [f.x, y - 34]], () => 1.6, WOOD, a); const pts = [];
    for (let i = 0; i <= 6; i++) { const q = i / 6, wv = Math.sin(A * 9 - q * 4) * 2.5 * q; pts.push([f.x + 1 + q * 16, y - 33 + wv]); }
    const lower = pts.map(([x, yy], i) => [x - (i === 6 ? 2 : 0), yy + 11 - (i % 2) * 2 * (i / 6)]).reverse(); FX.outl(g, pts.concat(lower), BANNER, a);
    FX.outl(g, [[f.x + 5, y - 30], [f.x + 9, y - 30], [f.x + 7, y - 25]], ['#3a2404', '#e8e0c8', '#ffffff'], a * 0.9); FX.px(g, f.x, y - 35, hexA(METAL[2], a)); },
  fin_oorFistSlam(g, f, A, u, w, ground) { // 뛰어올라 두 주먹으로 짓찧기: 그림자 → 꽝 · 주먹 자국 둘 · 사방으로 들리는 흙판
    const p = w.player, t = A - f.at, a = fade(A, f, 0.5);
    if (ground) { if (t < 0) { disc(g, f.x, f.y + 2, 8 + 10 * (A / f.at), 4, '#000000', 0.3, 0, 0.1); return; }
      disc(g, f.x, f.y + 2, f.r * 0.45, f.r * 0.22, '#14100a', 0.6 * a, f.seed); for (const s of [-1, 1]) disc(g, f.x + s * 8, f.y + 2, 6, 3, '#0a0604', 0.8 * a, s + 4, 0.5);
      f.cr ||= Array.from({ length: 7 }, (_, i) => crackPts(f.x, f.y + 2, f.seed + i * TAU / 7, f.r * (0.6 + rnd(i) * 0.3), i + f.seed)); for (const c of f.cr) crack(g, c, ease(cl(t / 0.15)), 2.4, a); return; }
    if (t < 0) { this.finOnce(f, 'j', () => this.fx.push({ k: 'ghost', x: p.x, y: p.y, t: 0.2, max: 0.2, dir: p.dir || 1 })); return; }
    this.finOnce(f, 'h', () => { sfx('crack', { vol: 1, rate: 0.5 }); this.finChips(f.x, f.y, ROCK, 24, 180, 80); this.addDecal?.('crater', f.x, f.y + 2, 14, 5); });
    const k = ease(cl(t / 0.5)); for (let i = 0; i < 12; i++) { const an = f.seed + i * TAU / 12, d = f.r * k * (0.7 + rnd(i) * 0.3), lift = Math.sin(Math.PI * cl(t / 0.5)) * 6;
      FX.outl(g, [[-4, 0], [-3, -3], [3, -4], [4, 0]].map(([ox, oy]) => [f.x + Math.cos(an) * d + ox, f.y + Math.sin(an) * d * 0.6 + oy - lift]), EARTH, a * (1 - k * 0.5)); } },

  // ── 네 갈래 금 ──
  fin_oorWedge(g, f, A, u, w, ground) { // 금 사이 땅이 쐐기 모양으로 들렸다 쿵 내려앉는다
    if (!ground) return; const lift = Math.sin(Math.PI * cl(A / 0.5)) * 5, a = fade(A, f, 0.4), b1 = f.a - 0.6, b2 = f.a + 0.6, r = f.r;
    const pts = [[f.x + Math.cos(f.a) * 10, f.y + Math.sin(f.a) * 7], [f.x + Math.cos(b1) * r, f.y + Math.sin(b1) * r * 0.65], [f.x + Math.cos(f.a) * r * 1.08, f.y + Math.sin(f.a) * r * 0.7], [f.x + Math.cos(b2) * r, f.y + Math.sin(b2) * r * 0.65]].map(([x, y], i) => [x + (rnd(f.seed + i) - 0.5) * 3, y - lift]);
    const rim = []; for (let i = 0; i <= 10; i++) { const q = i / 10, [x1, y1] = q < 0.5 ? pts[1] : pts[2], [x2, y2] = q < 0.5 ? pts[2] : pts[3], j = q < 0.5 ? q * 2 : (q - 0.5) * 2; rim.push([lerp(x1, x2, j) + (rnd(f.seed * 5 + i) - 0.5) * 4, lerp(y1, y2, j) + (rnd(f.seed * 9 + i) - 0.5) * 3]); } stampLine(g, rim.map(([x, y]) => [x, y + lift + 2]), () => 2, ['#0a0604', '#1a1008', '#2a1c10'], 0.6 * a); stampLine(g, rim, (q) => 0.8 + Math.sin(Math.PI * q) * 0.9, EARTH, a);
    for (let i = 0; i < 6; i++) { const q = i / 5, j = i < 3 ? q * 2 : (q - 0.5) * 2, [x1, y1] = i < 3 ? pts[1] : pts[2], [x2, y2] = i < 3 ? pts[2] : pts[3]; rock(g, lerp(x1, x2, j) + (rnd(f.seed + i) - 0.5) * 4, lerp(y1, y2, j) - 1, 1.6 + rnd(i) * 1.4, i + f.seed, a, EARTH); }
    if (A > 0.5) this.finOnce(f, 'd', () => { this.finChips(pts[2][0], pts[2][1], EARTH, 4, 50, 40); sfx('hitHeavy', { vol: 0.3, rate: 0.8 }); }); },
  fin_oorStarPit(g, f, A, u, w, ground) { // 별 모양으로 땅이 꺼진다: 다섯 갈래 별 금 → 가운데가 검게 내려앉고 · 가장자리 바위가 미끄러져 들어간다
    const k = ease(cl(A / 0.3)), a = fade(A, f, 0.6), r = f.r;
    const star = (s) => { const o = []; for (let i = 0; i < 10; i++) { const an = f.a + i * TAU / 10, rr = (i % 2 ? r * 0.42 : r) * s * k * (0.9 + rnd(f.seed + i) * 0.2); o.push([f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr * 0.6]); } return o; };
    if (ground) { ditherShape(g, star, '#0a0604', 0.75 * a, 1.4); ditherShape(g, (s) => star(s * 0.55), '#000000', 0.8 * a, 1.2);
      for (let i = 0; i < 5; i++) crack(g, crackPts(f.x + Math.cos(f.a + i * TAU / 5) * r * k, f.y + Math.sin(f.a + i * TAU / 5) * r * 0.6 * k, f.a + i * TAU / 5, 24, i + f.seed), 1, 2.2, a);
      for (let i = 0; i < 10; i++) { const an = f.a + i * TAU / 10 + 0.3, sl = cl((A - 0.3) / 0.8), d = r * 0.8 * (1 - sl * 0.5); rock(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 + sl * 3, 2.5, i, a * (1 - sl * 0.6)); } return; }
    this.finOnce(f, 'h', () => { sfx('crack', { vol: 1, rate: 0.4 }); this.finChips(f.x, f.y, ROCK, 20, 140, 60); });
    if (A < 0.9) for (let i = 0; i < 5; i++) { const an = f.a + i * TAU / 5, d = r * 0.6 * k; disc(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.6 - 6 - A * 12, 6, 4, '#9a8060', 0.45 * (1 - A / 0.9), i); } },

  // ── 작살 타고 날기 ──
  fin_oorBarb(g, f, A, u, w, ground) { if (ground) return; this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.5, rate: 1.1 }); this.finChips(f.x, f.y - 6, ['#2a0606', '#a01818', '#f06050'], 8, 80, 30); });
    const a = 1 - cl(A / f.max), c = Math.cos(f.a), s = Math.sin(f.a); for (const k of [-1, 1]) FX.outl(g, [[f.x, f.y - 6], [f.x - c * 7 - s * k * 5, f.y - 6 - s * 7 + c * k * 5], [f.x - c * 4, f.y - 6 - s * 4]], METAL, a); },
  fin_oorRopeWhip(g, f, A, u, w, ground) { // 남은 밧줄이 물결치듯 휘어 땅을 후려친다
    if (ground) return; const L = Math.hypot(f.x2 - f.x, f.y2 - f.y); if (L < 4) return; const an = Math.atan2(f.y2 - f.y, f.x2 - f.x), nx = -Math.sin(an), ny = Math.cos(an), k = cl(A / 0.2), a = 1 - cl((A - 0.3) / 0.2), pts = [];
    for (let i = 0; i <= 16; i++) { const q = i / 16, wv = Math.sin(q * Math.PI * 2 - k * Math.PI * 2) * 10 * (1 - k) * Math.sin(Math.PI * q); pts.push([lerp(f.x, f.x2, q) + nx * wv, lerp(f.y, f.y2, q) + ny * wv + k * 4 * Math.sin(Math.PI * q)]); }
    stampLine(g, pts, () => 1.2, ['#2a1a0a', '#a07848', '#e0c898'], a); if (k >= 1) this.finOnce(f, 'h', () => { sfx('swing', { vol: 0.5, rate: 1.4 }); for (let i = 2; i < 16; i += 4) this.finChips(pts[i][0], pts[i][1], EARTH, 2, 50, 30); }); },
  fin_oorSwing(g, f, A, u, w, ground) { // 작살을 축으로 한 바퀴: 팽팽한 밧줄 · 꽂힌 작살 · 지나간 길에 흙 긁힘
    const p = w.player, k = cl(A / f.T), a = A > f.T ? 1 - cl((A - f.T) / 0.4) : 1;
    if (ground) { const n = R(24 * k); if (n < 2) return; const pts = []; for (let i = 0; i <= n; i++) { const b = f.a0 + TAU * i / 24; pts.push([f.x + Math.cos(b) * f.r, f.y + 3 + Math.sin(b) * f.r * 0.7]); } crack(g, pts, 1, 2, a * 0.8, ['#0a0604', '#2a1c10', '#6a4a2c']); return; }
    stampLine(g, [[f.x, f.y], [f.x, f.y - 10]], () => 1.4, WOOD, a); hook(g, f.x, f.y + 1, Math.PI / 2, a);
    if (A <= f.T) { stampLine(g, [[f.x, f.y - 8], [p.x, p.y - 8]], () => 0.8, ['#2a1a0a', '#a07848', '#e0c898'], 1); if (Math.random() < 0.6) this.parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 40, vy: -30, t: 0.3, max: 0.3, color: EARTH[1 + (Math.random() < 0.5)], g: 200, size: 2, chunk: true }); }
    this.finOnce(f, 's', () => sfx('heavySwing', { vol: 0.6, rate: 0.9 })); },

  // ── 부채 뿌리기 ──
  fin_oorStuck(g, f, A, u, w, ground) { if (ground) return; const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; } const pull = A > 1 ? cl((A - 1) / 0.1) : 0, a = 1 - pull;
    knife(g, f.x - Math.cos(f.a) * (3 + pull * 10), f.y - 8 - Math.sin(f.a) * (3 + pull * 10), f.a, a, 0.8); if (pull > 0) this.finOnce(f, 'p', () => this.finChips(f.x, f.y - 8, ['#2a0606', '#a01818', '#f06050'], 5, 60, 30)); },
  fin_oorPlanted(g, f, A, u, w, ground) { // 땅에 비스듬히 꽂힌 칼 (5단계면 끝에 들썩)
    const a = fade(A, f, 0.15), shake = A > f.max - 0.2 ? (Math.random() - 0.5) * 2 : 0;
    if (ground) { disc(g, f.x, f.y + 1, 3, 1.2, '#14100a', 0.5 * a, 1, 0); return; }
    knife(g, f.x + shake - Math.cos(f.a) * 3, f.y - 4, f.a + 0.9, a, 0.8); if (A < 0.05) this.finOnce(f, 's', () => { sfx('hitArmor', { vol: 0.15, rate: 2 }); this.finChips(f.x, f.y, EARTH, 2, 30, 20); }); },

  // ── 세 걸음 망치 ──
  fin_oorRipple(g, f, A, u, w, ground) { // 쇳소리 땅 물결: 흙이 차례로 들썩이며 앞으로 달린다
    if (!ground) return; const k = cl(A / 0.25), a = fade(A, f, 0.3), c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c;
    for (let d = 4; d < f.len; d += 6) { const q = d / f.len; if (q > k) break; const h = Math.max(0, 1 - Math.abs(q - k) * 4) * 3;
      for (const o of [-6, 0, 6]) rock(g, f.x + c * d + nx * (o + (rnd(d + o) - 0.5) * 3), f.y + 2 + s * d + ny * o * 0.6 - h, 1.6 + h * 0.3, d + o, a * (0.5 + h * 0.15), EARTH); } },
  fin_oorPrint(g, f, A, u, w, ground) { // 짓밟은 발자국: 금 간 자국 → 0.6초 뒤 자국째 들고 일어나 부서진다
    const a = fade(A, f, 0.4), pop = A >= f.at;
    if (ground) { disc(g, f.x, f.y + 2, 7, 4, '#14100a', 0.55 * a, f.seed, 0.5); for (let i = 0; i < 4; i++) crack(g, crackPts(f.x, f.y + 2, f.seed + i * 1.57, 12, i + f.seed, 3), 1, 1.6, a); return; }
    if (!pop) return; this.finOnce(f, 'h', () => { sfx('crack', { vol: 0.5, rate: 1.1 }); this.finChips(f.x, f.y, ROCK, 8, 90, 70); });
    const k = cl((A - f.at) / 0.4); for (let i = 0; i < 4; i++) rock(g, f.x + (i - 1.5) * 5 * (1 + k), f.y - Math.sin(Math.PI * k) * 10 - i % 2 * 2, 2.5, i + f.seed, 1 - k); },
  fin_oorAnvil(g, f, A, u, w, ground) { // 하늘에서 모루가 떨어져 땅에 박힌다 · 불똥 · 꺼진 땅
    const t = A - f.at, k = t < 0 ? cl(A / f.at) : 1, a = fade(A, f, 0.4), y = f.y - (1 - k * k) * 120;
    if (ground) { if (t < 0) disc(g, f.x, f.y + 2, 6 + 10 * k, 3 + 3 * k, '#000000', 0.3, 0, 0.1); else { disc(g, f.x, f.y + 2, 30, 12, '#14100a', 0.55 * a, 7); f.cr ||= Array.from({ length: 6 }, (_, i) => crackPts(f.x, f.y + 2, i * 1.05 + 0.3, 34, i + 3)); for (const c of f.cr) crack(g, c, ease(cl(t / 0.12)), 2.4, a); } return; }
    if (t >= 0) this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 1, rate: 0.5 }); sfx('crack', { vol: 0.8, rate: 0.5 }); this.finChips(f.x, f.y - 6, ['#3a1a04', '#ffb040', '#fff0a0'], 18, 160, 60, true); this.finChips(f.x, f.y, ROCK, 14, 120, 50); this.addDecal?.('crater', f.x, f.y + 2, 18, 5); });
    const yy = t >= 0 ? f.y + 3 : y; // 박혀서 조금 묻힌다
    FX.outl(g, [[f.x - 16, yy - 14], [f.x + 12, yy - 14], [f.x + 20, yy - 18], [f.x + 14, yy - 9], [f.x + 6, yy - 8], [f.x + 7, yy - 4], [f.x + 11, yy], [f.x - 11, yy], [f.x - 7, yy - 4], [f.x - 6, yy - 8], [f.x - 13, yy - 9]], IRON, a);
    stampLine(g, [[f.x - 14, yy - 13], [f.x + 12, yy - 13]], () => 0.6, [METAL[2], METAL[2], '#ffffff'], a * 0.8);
    if (t < 0) for (let i = 1; i < 6; i++) FX.px(g, f.x + (i % 2 ? -8 : 8), y - 16 - i * 6, hexA(METAL[2], 0.5 - i * 0.08)); },

  // ── 땅판 뒤집기 ──
  fin_oorDirtRain(g, f, A, u, w, ground) { // 들린 판 가장자리에서 흙 · 자갈이 쏟아진다
    if (ground) return; if (A < f.max - 0.1 && Math.random() < 0.9) for (let i = 0; i < 2; i++) { const an = Math.random() * TAU; this.parts.push({ x: f.x + Math.cos(an) * f.r * 0.8, y: f.y - 12 + Math.sin(an) * f.r * 0.3, vx: Math.cos(an) * 10, vy: 10, t: 0.5, max: 0.5, color: Math.random() < 0.5 ? EARTH[1] : EARTH[2], g: 300, size: 1 + (Math.random() < 0.3), floor: f.y + 4 + Math.sin(an) * f.r * 0.5, chunk: true }); } },
  fin_oorSlab(g, f, A, u, w, ground) { // 땅판: 금 → 판이 기울어 들렸다(flip 이면 뒤집혀 넘어가며) 쾅 덮인다
    const a = fade(A, f, 0.4), t = A - f.at, c = Math.cos(f.a), s = Math.sin(f.a), nx = -s, ny = c, W2 = f.w / 2;
    const lift = t < 0 ? ease(cl(A / Math.max(0.1, f.at))) : 1 - ease(cl(t / 0.08)), tilt = f.flip ? lift * 14 : lift * 9;
    const base = []; for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3, j = 0.8 + rnd(f.x * 0.37 + i) * 0.35, u2 = Math.cos(an) * W2 * j, v = Math.sin(an) * W2 * 0.6 * j; base.push([f.x + c * u2 + nx * v, f.y + (s * u2 + ny * v) * 0.6]); }
    if (ground) { ditherShape(g, (k) => base.map(([x, y]) => [f.x + (x - f.x) * k, f.y + (y - f.y) * k]), '#0a0604', 0.45 * (t < 0 ? lift : a), 1.6); if (t >= 0) for (let i = 0; i < 4; i++) crack(g, crackPts(base[i * 2][0], base[i * 2][1], f.a + i * 1.57, 12, i + f.x), 1, 1.6, a); return; }
    if (t >= 0) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.7, rate: 0.6 }); this.finChips(f.x, f.y, EARTH, 12, 110, 40); });
    if (lift < 0.05) return; const top = base.map(([x, y]) => [x, y - (y < f.y ? tilt * 1.2 : tilt * 0.3) - lift * 4]);
    FX.outl(g, top, EARTH, 1); // 판 윗면: 들쭉날쭉한 가장자리 · 금 · 풀 · 매달린 흙덩이
    crack(g, crackPts(top[2][0], top[2][1], f.a + Math.PI * 0.6, W2 * 0.9, f.x + 1, 3), 1, 1.4, 1);
    for (let i = 0; i < 6; i++) FX.px(g, lerp(top[0][0], top[5][0], rnd(i + f.x)), lerp(top[2][1], top[7][1], rnd(i * 3 + f.x)), hexA(i % 2 ? '#4a7a2a' : EARTH[2], 1));
    for (let i = 5; i < 10; i += 2) rock(g, top[i][0], top[i][1] + 2 + lift * 2, 1.8, i + f.x, 1, EARTH);
    if (Math.random() < 0.3) this.parts.push({ x: top[6][0], y: top[6][1] + 2, vx: 0, vy: 10, t: 0.4, max: 0.4, color: EARTH[1], g: 300, size: 1, floor: f.y + 4, chunk: true }); },
};

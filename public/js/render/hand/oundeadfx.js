// 언데드 독창 스킬 핵 단계 그림 (sim/hand/oundead.js 의 사건 { t: 'fin', s: 'oud…' }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 저주 실 · 바늘 · 저주 인형 · 부푼 주머니 · 뼈 주머니 · 봉인 문장 · 그림자 성소 (맨 원 · 고른 줄 없이)
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { stampLine, enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const CURSE = ['#1e0a2a', '#8a3ac8', '#e8b8ff'], BONE = ['#2a2216', '#c8bc9a', '#f6eed6'], SHADOW = ['#07050b', '#34263f', '#8a6aa8'];
const POISON = ['#142408', '#6aae28', '#d4f282'], CLOTH = ['#2a1a10', '#8a6a44', '#c8a874'], STEEL = ['#1a1a22', '#9aa0b0', '#f0f4ff'];
const follow = (f, w, key = 'id', ox = 'x', oy = 'y') => { const e = enemyAt(w, f[key]); if (e) { f[ox] = e.x; f[oy] = e.y; } return e; };
const blob = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };
const GLYPH = [[[0, 0], [1, 1], [2, 2], [0, 2], [2, 0]], [[1, 0], [1, 1], [1, 2], [0, 1], [2, 1], [0, 0]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [2, 2]], [[0, 2], [0, 1], [1, 0], [2, 1], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 2]], [[1, 0], [0, 1], [2, 1], [1, 2], [1, 1]]];
function glyph(g, x, y, i, col, a, s = 1) { g.fillStyle = hexA(col, a); for (const [gx, gy] of GLYPH[i % GLYPH.length]) g.fillRect(R(x + (gx - 1) * s), R(y + (gy - 1) * s), s, s); }
// 땅의 금 (끝으로 갈수록 가늘게)
function crack(g, x, y, an, len, sd, k, a, glow) { let X = x, Y = y; for (let d = 0, i = 0; d < len * k; d += 4, i++) { const b = an + (rnd(sd * 7 + i) - 0.5) * 0.9, wd = Math.max(1, 2 * (1 - d / len)); X += Math.cos(b) * 4; Y += Math.sin(b) * 2.8; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(X), R(Y), R(wd), R(wd)); if (glow) { g.fillStyle = hexA(glow, a * 0.8); g.fillRect(R(X), R(Y), 1, 1); } } }
// 저주 실: 늘어진 끈 · 결이 고르지 않게 흔들리고 · 매듭(글자)이 실을 타고 흐른다
function thread(g, x1, y1, x2, y2, A, a, sd, taut) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return; const n = Math.ceil(L), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, sag = taut ? 0 : Math.min(10, L * 0.12);
  const at = (q) => { const wob = Math.sin(q * 9 + A * 7 + sd) * (taut ? 0.8 : 2) * Math.sin(Math.PI * q) + Math.sin(q * 23 + sd * 3) * 0.6; return [lerp(x1, x2, q) + nx * wob, lerp(y1, y2, q) + ny * wob + Math.sin(Math.PI * q) * sag]; };
  for (let i = 0; i <= n; i++) { const q = i / n, [x, y] = at(q), r = rnd(i * 0.37 + sd); if (r < 0.12) continue; g.fillStyle = hexA(r > 0.8 ? CURSE[2] : r < 0.3 ? CURSE[0] : CURSE[1], a); g.fillRect(R(x), R(y), 1, 1); }
  for (let j = 0; j < 2; j++) { const q = ((A * 0.7 + j * 0.5 + rnd(sd) * 0.3) % 1), [x, y] = at(q); glyph(g, x, y, j + R(sd), CURSE[2], a); }
}
// 바늘: 은빛 몸 · 짙은 귀
function needleDraw(g, x, y, an, a, L = 8) { const c = Math.cos(an), s = Math.sin(an); stampLine(g, [[x - c * L, y - s * L], [x, y]], () => 1, STEEL, a); g.fillStyle = hexA(STEEL[0], a); g.fillRect(R(x - c * (L - 1)), R(y - s * (L - 1)), 1, 1); g.fillStyle = hexA(CURSE[1], a); g.fillRect(R(x - c * (L + 1)), R(y - s * (L + 1)), 1, 1); }
// 저주 인형 (o 테 · b 천 · h 빛 · x 단추 눈 · s 꿰맨 자국)
const DOLL = ['..ooo..', '.obbbo.', 'oxbbxbo', 'obsssbo', '.obbbo.', 'oobbboo', 'obbsbbo', 'oobbboo', '.ob.bo.', '.oo.oo.'];
function doll(g, x, y, s, a, sh = 0) { const W = DOLL[0].length, x0 = R(x - W * s / 2 + sh), y0 = R(y - DOLL.length * s / 2);
  for (let j = 0; j < DOLL.length; j++) for (let i = 0; i < W; i++) { const c = DOLL[j][i]; if (c === '.') continue; g.fillStyle = hexA(c === 'o' ? CLOTH[0] : c === 'b' ? CLOTH[1] : c === 'h' ? CLOTH[2] : c === 'x' ? '#0a0a10' : CURSE[1], a); g.fillRect(x0 + i * s, y0 + j * s, s, s); } }

export const OUndeadFxMethods = {
  fin_oudThread(g, f, A, u, w, ground) { if (ground) return; if (f.id != null) follow(f, w); if (f.id2 != null) follow(f, w, 'id2', 'x2', 'y2');
    const dy = f.id != null ? -8 : 0, a = Math.min(1, A / 0.12) * (1 - cl((A - f.max + 0.3) / 0.3)); thread(g, f.x, f.y + dy, f.x2, f.y2 + dy, A, a, f.seed || 0, f.taut);
    this.finOnce(f, 's', () => { if (!f.taut) sfx('hitArmor', { vol: 0.2, rate: 1.6 }); }); },
  fin_oudSnap(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.15)), a = 1 - u, mx = lerp(f.x, f.x2, 0.5), my = lerp(f.y, f.y2, 0.5) - 8; // 실이 가운데서 끊겨 양쪽으로 튄다
    thread(g, f.x, f.y - 8, lerp(mx, f.x, k * 0.8), lerp(my, f.y - 8, k * 0.8) + k * 4, A, a, 2, false); thread(g, f.x2, f.y2 - 8, lerp(mx, f.x2, k * 0.8), lerp(my, f.y2 - 8, k * 0.8) + k * 4, A, a, 5, false);
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.4, rate: 1.5 }); this.finChips(mx, my, CURSE, 6, 80, 30, true); }); },
  fin_oudNeedle(g, f, A, u, w, ground) { if (ground) return; follow(f, w, 'id', 'x2', 'y2'); const k = cl(A / f.ft), an = Math.atan2(f.y2 - 8 - f.y, f.x2 - f.x);
    if (k < 1) { needleDraw(g, lerp(f.x, f.x2, k), lerp(f.y, f.y2 - 8, k), an, 1); return; }
    const a = 1 - cl((A - f.ft) / (f.max - f.ft)), q = A - f.ft, sh = q < 0.15 ? Math.sin(q * 90) * 1.2 : 0; // 박혀 떨린다
    needleDraw(g, f.x2 - Math.cos(an) * 3, f.y2 - 8 - Math.sin(an) * 3 + sh, an + sh * 0.1, a, 6);
    this.finOnce(f, 'h', () => { sfx('hitArmor', { vol: 0.3, rate: 1.9 }); this.finChips(f.x2, f.y2 - 8, CURSE, 3, 50, 10, true); }); },
  fin_oudDoll(g, f, A, u, w, ground) { if (ground) return; const e = follow(f, w); const k = ease(cl(A / 0.25)), a = 1 - cl((A - f.max + 0.25) / 0.25), y = f.y - 34 - (1 - k) * 10 + Math.sin(A * 3) * 1.5;
    if (e && Math.random() < 0.15) this.parts.push({ x: f.x + (Math.random() - 0.5) * 8, y: y + 6, vx: 0, vy: -10, t: 0.5, max: 0.5, color: CURSE[1], g: -4, size: 1, glow: true });
    doll(g, f.x, y, 1, a * k, A < 0.3 ? 0 : Math.sin(A * 40) * (A % 0.5 < 0.08 ? 1 : 0)); // 바늘에 찔리면 움찔
    const n = Math.min(5, Math.floor((A - 0.3) / 0.5) + 1); for (let i = 0; i < n; i++) { const an = 0.5 + i * 1.3; needleDraw(g, f.x + Math.cos(an) * 2, y + Math.sin(an) * 3, an + Math.PI, a, 5); } },
  fin_oudDollTear(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.2)), a = 1 - u, y = f.y - 34;
    for (const sd of [-1, 1]) { g.save(); g.beginPath(); g.rect(sd < 0 ? f.x - 10 : f.x, y - 8, 10, 16); g.clip(); doll(g, f.x + sd * k * 6, y + k * 6, 1, a); g.restore(); }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 0.9 }); this.finChips(f.x, y, CLOTH, 8, 90, 50); this.finChips(f.x, y, STEEL, 6, 140, 30, true); }); },
  fin_oudSac(g, f, A, u, w, ground) { if (ground) return; follow(f, w); const sz = (f.small ? 4 : 5) + u * (f.small ? 3 : f.big ? 7 : 5), wob = 1 + Math.sin(A * (6 + u * 14)) * 0.08 * (0.4 + u), x = f.x + 3, y = f.y - 10;
    if (A < f.max - 0.05) { const pts = (s) => blob(x, y, sz * wob, 11, s, 0.9);
      ditherShape(g, pts, POISON[1], 1, 1.4); ditherShape(g, (s) => blob(x - sz * 0.25, y - sz * 0.25, sz * 0.4, 4, s, 0.8), POISON[2], 0.9, 1.2);
      g.fillStyle = hexA('#3a1a30', 0.8); for (let i = 0; i < 3; i++) { const an = i * 2.1 + 0.4; for (let d = 1; d < sz * 0.8; d++) if (rnd(d + i * 9) > 0.3) g.fillRect(R(x + Math.cos(an + d * 0.15) * d), R(y + Math.sin(an + d * 0.15) * d * 0.9), 1, 1); } // 핏줄
      if (Math.random() < 0.1 + u * 0.3) this.parts.push({ x: x + (Math.random() - 0.5) * sz, y: y + sz * 0.6, vx: 0, vy: 20, t: 0.4, max: 0.4, color: POISON[1], g: 200, size: 1 }); return; }
    this.finOnce(f, 'b', () => { sfx('hitHeavy', { vol: 0.6, rate: 1.4 }); this.finChips(x, y, POISON, f.small ? 8 : 16, 120, 50); }); },
  fin_oudSeal(g, f, A, u, w, ground) { follow(f, w); const big = !f.small, s = big ? 2 : 1, drop = big ? 0.3 : 0.1, k = ease(cl(A / drop)), a = 1 - cl((A - f.max + 0.3) / 0.3), hgt = (1 - k) * (big ? 70 : 18);
    if (ground) { if (big && A > drop) for (let i = 0; i < 6; i++) crack(g, f.x, f.y + 2, i * TAU / 6 + 0.3, 26, i + 40, ease(cl((A - drop) / 0.2)), a, CURSE[1]); return; }
    const cx = f.x, cy = f.y - 10 - hgt, half = big ? 3 : 1; // 글자를 엇갈려 쌓은 봉인 도장 (가운데가 비고 가장자리 글자가 큰 것)
    for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) { if (big && Math.abs(i) < 2 && Math.abs(j) < 2 && (i || j)) continue; const gi = (i + 7) * 3 + (j + 7) + (f.n || 0);
      glyph(g, cx + i * 4 * s + (j % 2) * s, cy + j * 3 * s, gi, Math.abs(i) === half || Math.abs(j) === half ? CURSE[2] : CURSE[1], a, s); }
    if (A > drop) this.finOnce(f, 'h', () => { sfx(big ? 'hitHeavy' : 'hitArmor', { vol: big ? 0.9 : 0.4, rate: big ? 0.6 : 1.3 }); this.finChips(cx, f.y - 8, CURSE, big ? 22 : 5, big ? 160 : 70, big ? 70 : 20, true); }); },
  fin_oudRot(g, f, A, u, w, ground) { const k = ease(cl(A / 0.25)), a = 1 - u;
    if (ground) { for (let i = 0; i < 4; i++) crack(g, f.x, f.y + 2, i * TAU / 4 + f.seed, 18, f.seed * 3 + i, k, a, CURSE[1]); return; }
    for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + f.seed, d = 4 + k * (18 + rnd(i + f.seed) * 10); glyph(g, f.x + Math.cos(an) * d, f.y - 8 + Math.sin(an) * d * 0.6 - k * 4, i, i % 2 ? CURSE[2] : CURSE[1], a, 1); }
    this.finOnce(f, 's', () => { sfx('reaction', { vol: 0.5, rate: 0.8 }); this.finChips(f.x, f.y - 8, CURSE, 10, 110, 40, true); }); },
  fin_oudSanct(g, f, A, u, w, ground) { const k = ease(cl(A / 0.6)), a = Math.min(1, k) * (1 - cl((A - f.max + 0.5) / 0.5));
    if (ground) { for (let i = 0; i < 9; i++) { const an = i * 2.4 + f.seed, rr = f.r * (0.15 + rnd(i + f.seed) * 0.7) * k, px = f.x + Math.cos(an) * rr, py = f.y + 2 + Math.sin(an) * rr * 0.55; // 흩어진 그림자 웅덩이 (손이 솟는 자리)
        ditherShape(g, (s) => blob(px, py, 4 + rnd(i * 3) * 3, f.seed + i, s, 0.5), SHADOW[1], a * 0.55, 1.3); }
      for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + A * 0.2 + rnd(i) * 0.3, rr = f.r * k * (0.86 + rnd(i * 2) * 0.12); glyph(g, f.x + Math.cos(an) * rr, f.y + 2 + Math.sin(an) * rr * 0.55, i, i % 3 ? SHADOW[2] : CURSE[2], a); } return; }
    if (Math.random() < 0.4) { const an = Math.random() * TAU, rr = Math.random() * f.r * k; this.parts.push({ x: f.x + Math.cos(an) * rr, y: f.y + Math.sin(an) * rr * 0.55, vx: 0, vy: -16, t: 0.8, max: 0.8, color: Math.random() < 0.3 ? SHADOW[2] : SHADOW[1], g: -6, size: 1 }); }
    this.finOnce(f, 's', () => sfx('reaction', { vol: 0.4, rate: 0.5 })); },
  fin_oudCollapse(g, f, A, u, w, ground) { if (ground) return; const k = ease(cl(A / 0.4)), a = 1 - cl((A - 0.4) / 0.5); // 줄이 먼 성표 쪽으로 감겨 들어간다
    const sx = lerp(f.x, f.x2, k), sy = lerp(f.y, f.y2, k); if (k < 1) thread(g, sx, sy - 10, f.x2, f.y2 - 10, A, a, 7, true);
    for (let i = 0; i < 6; i++) { const q = cl(k - i * 0.06); glyph(g, lerp(f.x, f.x2, q) + Math.sin(i * 2.3) * 4, lerp(f.y, f.y2, q) - 10 + Math.cos(i * 1.7) * 3, i, CURSE[2], a * (1 - i * 0.12)); }
    if (k >= 1) this.finOnce(f, 'h', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.7 }); this.finChips(f.x2, f.y2 - 8, CURSE, 18, 150, 50, true); }); },
  fin_oudBag(g, f, A, u, w, ground) { const k = cl(A / f.ft), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k) - Math.sin(Math.PI * k) * 26;
    if (ground) { if (k < 1) FX.px(g, lerp(f.x, f.x2, k), lerp(f.y + 8, f.y2, k), hexA('#000000', 0.3), 3); return; }
    if (k < 1) { const sp = A * 14; FX.outl(g, blob(x, y, 5, 3, 1, 0.9), CLOTH, 1); for (let i = 0; i < 3; i++) { const an = sp + i * 2.1; stampLine(g, [[x + Math.cos(an) * 3, y + Math.sin(an) * 3], [x + Math.cos(an) * 7, y + Math.sin(an) * 7]], () => 1, BONE, 1); } return; }
    this.finOnce(f, 'h', () => { sfx('crack', { vol: 0.6, rate: 1.1 }); this.finChips(f.x2, f.y2, CLOTH, 8, 90, 50); this.finChips(f.x2, f.y2, BONE, 10, 120, 60); }); },
};

// 거인 갈래 (얼음 · 바위) 스킬 핵 단계 그림 (sim/hand/wild.js 의 사건 { t: 'fin', s }) — HandFxMethods 에 붙는다 (this = Renderer)
// 재료: 면이 둘인 얼음 결정 · 고드름 · 서리 깃(땅에 번지는 고사리 무늬) · 얼음 판 · 바위 덩이 · 땅의 금 · 흙먼지 · 바위 주먹 (빛기둥 · 맨 고리 · 회오리 없음)
// 바닥 층(ground)에는 땅에 붙은 것(서리 · 금 · 그림자 · 몸 뒤 결정) · 공중 층에는 솟은 것
import { FX } from '../finalefx.js';
import { hexA } from '../color.js';
import { ditherShape } from '../dither.js';
import { sfx } from '../../audio.js';
import { enemyAt, lerp, cl, ease, rnd } from '../handfx.js';

const TAU = Math.PI * 2, R = Math.round;
const ICE = ['#16263a', '#78c0e8', '#e4f8ff'], GLASS = ['#1c2230', '#a8d4ea', '#ffffff'], ROCK = ['#1a140e', '#6a5a46', '#a8967a'], DIRT = ['#2a2016', '#6a5438', '#9a8462'];
const RIME = '#d8f2ff';
const palK = (k) => (k === 'glass' ? GLASS : k === 'rock' ? ROCK : ICE);
const pl = (w) => w.player;
const follow = (f, w) => { const e = enemyAt(w, f.id); if (e) { f.x = e.x; f.y = e.y; } return e; };
const fade = (A, f, t = 0.3) => 1 - cl((A - f.max + t) / t);
const blobPts = (x, y, r, sd, s = 1, sy = 0.55) => { const o = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; o.push([x + Math.cos(an) * r * s * (0.78 + rnd(sd + i) * 0.34), y + Math.sin(an) * r * sy * s * (0.78 + rnd(sd * 3 + i) * 0.34)]); } return o; };

// 얼음 결정 하나: 밑동 (x, y) 에서 위로 h · 그늘 면과 빛 면 · 등줄기 한 줄
function crystal(g, x, y, h, wd, lean, P, a) {
  if (h < 1.5 || a <= 0) return;
  const lx = lean * h, tx = x + lx, ty = y - h, sx = x + lx * 0.72, sy = y - h * 0.72;
  FX.outl(g, [[x - wd, y], [sx - wd * 0.85, sy], [tx, ty], [sx + wd * 0.85, sy], [x + wd, y]], P, a, false);
  FX.poly(g, [[x - wd, y], [sx - wd * 0.85, sy], [tx, ty], [sx, sy], [x - wd * 0.15, y]], hexA(P[2], a * 0.55));
  g.fillStyle = hexA('#ffffff', a * 0.8); for (let i = 0.25; i < 0.9; i += 1 / h) g.fillRect(R(x + lx * i * 0.9), R(y - h * i), 1, 1);
}
// 바위 덩이 (밑이 평평 · 위가 울퉁불퉁)
function rock(g, x, y, r, sd, P, a, flat = true) {
  if (r < 1 || a <= 0) return; const pts = [];
  for (let i = 0; i < 9; i++) { const an = Math.PI + i / 8 * Math.PI * (flat ? 1 : 2), k = 0.75 + rnd(sd + i) * 0.35; pts.push([x + Math.cos(an) * r * k, y + Math.min(flat ? 0 : 99, Math.sin(an) * r * 0.85 * k)]); }
  if (flat) pts.push([x + r * 0.8, y + 1], [x - r * 0.8, y + 1]);
  FX.outl(g, pts, P, a, true);
  g.fillStyle = hexA(P[0], a * 0.8); g.fillRect(R(x + (rnd(sd + 3) - 0.5) * r), R(y - r * 0.35), 1, 1); if (r > 4) g.fillRect(R(x + (rnd(sd + 7) - 0.5) * r), R(y - r * 0.6), 2, 1);
}
// 땅의 금
function crackPts(x, y, an, len, seed, step = 5) { const o = [[x, y]]; let X = x, Y = y; for (let d = step, i = 0; d <= len; d += step, i++) { const b = an + (rnd(seed * 7 + i) - 0.5) * 0.9; X += Math.cos(b) * step; Y += Math.sin(b) * step * 0.7; o.push([X, Y]); } return o; }
function crack(g, pts, k, w, a, glow) {
  if (pts.length < 2) return; const n = Math.min(pts.length, Math.max(2, R(pts.length * k)));
  for (let i = 0; i < n - 1; i++) { const q = i / (pts.length - 1), wd = Math.max(1, w * (1 - q * 0.8)), [x1, y1] = pts[i], [x2, y2] = pts[i + 1], m = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let j = 0; j < m; j++) { const x = x1 + (x2 - x1) * j / m, y = y1 + (y2 - y1) * j / m; g.fillStyle = hexA('#0a0604', a); g.fillRect(R(x - wd / 2), R(y - wd / 2), R(wd), R(wd)); if (glow && wd > 1.2) { g.fillStyle = hexA(glow, a * 0.9); g.fillRect(R(x), R(y), 1, 1); } } }
}
// 서리 깃: 한 줄기에서 양옆으로 잔가지 (땅에 납작하게)
function fern(g, x, y, an, len, a, col = RIME) {
  const c = Math.cos(an), s = Math.sin(an) * 0.6; g.fillStyle = hexA(col, a);
  for (let i = 0; i < len; i++) { g.fillRect(R(x + c * i), R(y + s * i), 1, 1); if (i > 1 && i % 3 === 0) { const L = Math.min(5, Math.max(1, R((len - i) * 0.35))); for (const sd of [-1, 1]) { const b = an + sd * 0.9, bc = Math.cos(b), bs = Math.sin(b) * 0.6; for (let j = 1; j <= L; j++) g.fillRect(R(x + c * i + bc * j), R(y + s * i + bs * j), 1, 1); } } }
}
// 서리 땅 (옅은 얼음 막 + 바깥으로 뻗은 서리 깃 + 반짝)
function frostPatch(g, x, y, r, sd, a, k = 1, t = 0) {
  if (r < 2 || a <= 0) return;
  ditherShape(g, (s) => blobPts(x, y, r * k * 0.85, sd, s), '#a8dcf4', a * 0.32, 1.5);
  const n = Math.min(14, Math.max(4, R(r / 5))); // 서리 깃은 짧게 여럿 (길게 그리면 점이 수만 개 · 렉)
  for (let i = 0; i < n; i++) { const an = rnd(sd + i * 1.7) * TAU, d0 = r * k * 0.7 * rnd(sd + i), L = Math.min(26, r * k * (0.3 + rnd(sd * 2 + i) * 0.3)); fern(g, x + Math.cos(an) * d0, y + Math.sin(an) * d0 * 0.55, an, R(L), a * 0.55); }
  const gi = Math.floor(t * 3 + sd) % n, ga = rnd(sd + gi * 5) * TAU; if (k > 0.9) FX.glint(g, x + Math.cos(ga) * r * 0.5, y + Math.sin(ga) * r * 0.3, 2, '#ffffff', a * 0.7 * (1 - (t * 3 % 1)));
}
// 그림자 (떨어지는 것 · 솟는 것 아래)
const shade = (g, x, y, r, a, sd = 1) => ditherShape(g, (s) => blobPts(x, y, r, sd, s, 0.45), '#000000', a, 1.4);
// 흙먼지 덩이 (외곽선 없이)
const dustPuff = (g, x, y, r, sd, a, P = DIRT) => { ditherShape(g, (s) => blobPts(x, y, r, sd, s, 0.75), P[1], a, 1.6); ditherShape(g, (s) => blobPts(x - r * 0.25, y - r * 0.25, r * 0.5, sd + 3, s, 0.7), P[2], a * 0.5, 1.4); };
// 바위 주먹 (sc 배 · down 이면 주먹이 아래를 본다)
function fist(g, x, y, sc, a, down, sd) {
  const W = 9 * sc, Hh = 11 * sc, top = down ? y - Hh * 1.8 : y - Hh, bot = down ? y : y + 2;
  FX.outl(g, [[x - W, bot], [x - W * 1.05, top + Hh * 0.3], [x - W * 0.6, top], [x + W * 0.6, top], [x + W * 1.05, top + Hh * 0.3], [x + W, bot]], ROCK, a, true);
  const ky = down ? bot - 2 * sc : top + 1; for (let i = 0; i < 4; i++) rock(g, x - W * 0.75 + i * W * 0.5, ky + (down ? 3 * sc : 0), 3 * sc, sd + i, ROCK, a, !down);
  rock(g, x + (down ? -1 : 1) * W * 1.05, top + Hh * 0.75, 2.6 * sc, sd + 9, ROCK, a, false); // 엄지
  g.fillStyle = hexA(ROCK[0], a); for (let i = 1; i < 4; i++) g.fillRect(R(x - W * 0.75 + i * W * 0.5 - W * 0.25), R(down ? bot - 6 * sc : top + 3), 1, R(4 * sc));
}

export const WildFxMethods = {
  // ── 탄 ──
  hp_wildShard(pr) { // 얼음 · 유리 조각은 뾰족한 날, 돌 조각은 구르는 덩이
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), t = this.world.t;
    if (pr.wk === 'rock') { rock(g, pr.x, pr.y, 3, R(t * 14) % 7, ROCK, 1, false); g.fillStyle = hexA(DIRT[2], 0.5); g.fillRect(R(pr.x - c * 6), R(pr.y - s * 6), 1, 1); return; }
    const P = palK(pr.wk); FX.shard(g, pr.x - c * 6, pr.y - s * 6, an, 10, 2.2, P);
    for (let i = 1; i < 4; i++) { g.fillStyle = hexA(P[2], 0.5 * (1 - i / 4)); g.fillRect(R(pr.x - c * (6 + i * 3)), R(pr.y - s * (6 + i * 3)), 1, 1); }
  },
  hp_wildChunk(pr) { // 얼음 덩이: 면이 진 덩이가 굴러가고 서리 김이 흩날린다
    const g = this.g, t = this.world.t, r = pr.child ? 4 : 6;
    rock(g, pr.x, pr.y + r * 0.4, r, R(t * 9) % 5 + 20, ICE, 1, false);
    crystal(g, pr.x - 1, pr.y - r * 0.3, r * 0.9, 1.4, 0.3, ICE, 0.9);
    if (Math.random() < 0.4) this.parts.push({ x: pr.x + (Math.random() - 0.5) * r, y: pr.y, vx: -pr.vx * 0.05, vy: -6, t: 0.4, max: 0.4, color: RIME, g: -4, size: 1 });
  },
  hp_wildIce(pr) { // 얼음 파편: 가늘고 긴 결정 + 서리 꼬리
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an);
    for (let i = 0; i < 5; i++) { g.fillStyle = hexA(RIME, 0.6 * (1 - i / 5)); g.fillRect(R(pr.x - c * (10 + i * 3) + Math.sin(i * 2 + this.world.t * 30)), R(pr.y - s * (10 + i * 3)), 1, 1); }
    FX.shard(g, pr.x - c * 9, pr.y - s * 9, an, 12, 2, ICE);
  },
  hp_wildLance(pr) { // 큰 얼음 창: 굵은 결정 몸에 옆 결정이 돋고 뒤로 서리가 찢겨 나간다
    const g = this.g, an = Math.atan2(pr.vy, pr.vx), c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c;
    for (const k of [1, -1]) for (let i = 0; i < 14; i++) { if ((i >> 1) % 3 === 2) continue; g.fillStyle = hexA(RIME, 0.6 * (1 - i / 14)); g.fillRect(R(pr.x - c * (30 + i * 2) + nx * k * 4), R(pr.y - s * (30 + i * 2) + ny * k * 4), 1, 1); }
    FX.shard(g, pr.x - c * 30, pr.y - s * 30, an, 34, 4.5, ICE);
    for (const k of [1, -1]) FX.shard(g, pr.x - c * 22 + nx * k * 3, pr.y - s * 22 + ny * k * 3, an + k * 0.5, 9, 1.6, ICE);
  },

  // ── 땅 ──
  fin_wildFrost(g, f, A, u, w, ground) { if (!ground) return; frostPatch(g, f.x, f.y, f.r, f.seed, fade(A, f, 0.5), ease(cl(A / 0.35)), A); },
  fin_wildRime(g, f, A, u, w, ground) { // 갑옷에서 발밑으로 번지는 서리 깃
    if (!ground) return; const k = ease(cl(A / 0.3)), a = 1 - cl((A - 0.3) / 0.5), n = 6;
    ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.5 * k, f.seed, s), '#a8dcf4', a * 0.25, 1.5);
    for (let i = 0; i < n; i++) { const an = f.seed + i * TAU / n + (rnd(f.seed + i) - 0.5) * 0.8; fern(g, f.x + Math.cos(an) * 6, f.y + Math.sin(an) * 3, an, R(f.r * k * (0.35 + rnd(i + f.seed) * 0.35)), a * 0.5); }
  },
  fin_wildCrack(g, f, A, u, w, ground) {
    if (!ground || A < f.at) return; const k = ease(cl((A - f.at) / 0.15)), a = fade(A, f, 0.5);
    crack(g, crackPts(f.x, f.y, f.an, f.len, f.seed), k, 3, a, f.ice ? '#bfe8ff' : '#8a6a44');
    this.finOnce(f, 's', () => { sfx('crack', { vol: 0.25, rate: 1.2 }); this.finChips(f.x + Math.cos(f.an) * f.len, f.y + Math.sin(f.an) * f.len * 0.7, ROCK, 3, 40, 40); });
  },
  fin_wildDust(g, f, A, u, w, ground) { // 내려친 자리에서 흙먼지가 바깥으로 낮게 번진다
    if (ground) return; const k = ease(cl(A / 0.6)), a = (1 - cl(A / f.max)) * 0.55, n = 9;
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 2, ROCK, 8, 90, 60); });
    for (let i = 0; i < n; i++) { const an = f.seed + i * TAU / n, d = f.r * (0.3 + 0.7 * k) * (0.8 + rnd(i + f.seed) * 0.3); dustPuff(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.5 - 2 - k * 3, 4 + k * 4, i + 2, a); }
  },
  fin_wildTremor(g, f, A, u, w, ground) { // 땅이 울린다: 짧은 금 다섯 · 튀는 돌 알 · 먼지
    if (ground) { const a = fade(A, f, 0.4), k = ease(cl(A / 0.12)); for (let i = 0; i < 5; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 5, f.r * 0.55, f.seed + i, 4), k, 2, a * 0.8, '#8a6a44'); return; }
    this.finOnce(f, 's', () => { sfx('step', { vol: 0.35, rate: 0.6 }); this.finChips(f.x, f.y - 2, ROCK, 6, 50, 90); });
    const a = (1 - cl(A / f.max)) * 0.45; for (let i = 0; i < 4; i++) { const an = f.seed * 2 + i * 1.6; dustPuff(g, f.x + Math.cos(an) * f.r * 0.5, f.y + Math.sin(an) * f.r * 0.25 - 3, 4, i, a); }
  },
  fin_wildSink(g, f, A, u, w, ground) { // 끌려온 적 발밑이 꺼진다: 패인 구덩이 + 가장자리 돌
    follow(f, w); const a = fade(A, f, 0.3), k = ease(cl(A / 0.15));
    if (ground) { shade(g, f.x, f.y + 2, 11 * k, a * 0.6, f.seed); ditherShape(g, (s) => blobPts(f.x, f.y + 2, 8 * k, f.seed + 2, s, 0.4), '#0a0604', a * 0.8, 1.2); return; }
    for (let i = 0; i < 5; i++) { const an = Math.PI * 0.1 + i / 4 * Math.PI * 0.8; rock(g, f.x + Math.cos(an) * 11 * k, f.y + 3 + Math.sin(an) * 4, 2.5, f.seed + i, ROCK, a); }
    this.finOnce(f, 's', () => this.finChips(f.x, f.y, ROCK, 5, 40, 50));
  },
  fin_wildIcePath(g, f, A, u, w, ground) { // 얼음 바닥 길: 반들거리는 얼음 띠 · 금 · 가장자리에 작은 결정
    const k = ease(cl(A / 0.2)), a = fade(A, f, 0.5), x2 = lerp(f.x, f.x2, k), y2 = lerp(f.y, f.y2, k), L = Math.hypot(x2 - f.x, y2 - f.y) || 1, nx = -(y2 - f.y) / L, ny = (x2 - f.x) / L;
    if (ground) { ditherShape(g, (s) => [[f.x + nx * 9 * s, f.y + 3 + ny * 9 * s * 0.6], [x2 + nx * 9 * s, y2 + 3 + ny * 9 * s * 0.6], [x2 - nx * 9 * s, y2 + 3 - ny * 9 * s * 0.6], [f.x - nx * 9 * s, f.y + 3 - ny * 9 * s * 0.6]], '#a8dcf4', a * 0.45, 1.4);
      crack(g, crackPts(f.x, f.y + 3, Math.atan2(y2 - f.y, x2 - f.x), L, f.seed, 6), 1, 1, a * 0.6, '#e4f8ff');
      const t = (A * 0.8) % 1; FX.glint(g, lerp(f.x, x2, t), lerp(f.y, y2, t) + 3, 2, '#ffffff', a * 0.6); return; }
    for (let d = 8, i = 0; d < L; d += 13, i++) { const q = d / L, sd = i % 2 ? 1 : -1; crystal(g, lerp(f.x, x2, q) + nx * sd * 8, lerp(f.y, y2, q) + 3 + ny * sd * 5, 4 + rnd(f.seed + i) * 3, 1.4, sd * nx * 0.3, ICE, a); }
  },
  fin_wildGlaze(g, f, A, u, w, ground) { // 미끄러운 얼음판: 판 위로 반사 줄이 천천히 지나간다
    if (!ground) return; const a = fade(A, f, 0.5) * cl(A / 0.3);
    for (let i = 0; i < 4; i++) { const t = (A * 0.35 + i / 4) % 1, cx = f.x - f.r + t * f.r * 2, cy = f.y + (rnd(f.seed + i) - 0.5) * f.r * 0.6, L = 8 + i * 2; g.fillStyle = hexA('#ffffff', a * 0.55 * Math.sin(Math.PI * t));
      for (let j = 0; j < L; j++) g.fillRect(R(cx + j * 0.7), R(cy - j * 0.5), 1, 1); }
  },
  fin_wildCreep(g, f, A, u, w, ground) { // 절대 영도: 내 발밑에서 서리가 기어 나가고 앞줄에 결정이 돋는다
    const k = ease(cl(A / f.max)), a = fade(A, f, 0.2);
    if (ground) { frostPatch(g, f.x, f.y, f.r, f.seed, a * 0.9, k, A); return; }
    const n = 14; for (let i = 0; i < n; i++) { const an = f.seed + i * TAU / n, d = f.r * k * (0.85 + rnd(i) * 0.15); crystal(g, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.55, 3 + k * 5, 1.3, Math.cos(an) * 0.5, ICE, a * 0.9); }
  },

  // ── 솟는 것 ──
  fin_wildSpike(g, f, A, u, w, ground) { // 얼음 결정 · 바위 가시: 밑동이 갈라지고 솟았다가 금 가며 가라앉는다
    const P = f.glass ? GLASS : f.rock ? ROCK : ICE, a = fade(A, f, 0.3), k = A < f.at ? 0 : ease(cl((A - f.at) / 0.09)), sink = cl((A - f.max + 0.3) / 0.3);
    if (ground) { if (f.rock) crack(g, crackPts(f.x, f.y, f.seed, 8 + f.h * 0.4, f.seed), cl(A / Math.max(0.05, f.at)), 2, a * 0.8); else frostPatch(g, f.x, f.y, 6 + f.h * 0.3, f.seed, a * 0.8, cl(A / Math.max(0.05, f.at) + 0.3)); return; }
    if (k <= 0) return;
    this.finOnce(f, 's', () => { this.finChips(f.x, f.y - 3, P, f.rock ? 5 : 4, 50, 70); if (f.h > 14) sfx(f.rock ? 'crack' : 'freeze', { vol: 0.25, rate: 1.4 }); });
    crystal(g, f.x, f.y, f.h * k * (1 - sink * 0.7), f.rock ? 2.2 + f.h * 0.14 : 1.6 + f.h * 0.1, f.lean, P, a);
    if (f.h > 14 && !f.rock) crystal(g, f.x + 3, f.y + 1, f.h * 0.45 * k * (1 - sink), 1.4, f.lean + 0.4, P, a);
  },
  fin_wildBloom(g, f, A, u, w, ground) { // 얼음 송이: 결정 다섯이 부채처럼 차례로 돋는다
    const a = fade(A, f, 0.3), H = f.big ? 22 : 12;
    if (ground) { frostPatch(g, f.x, f.y, f.big ? 26 : 14, f.seed, a * 0.8, ease(cl(A / 0.2)), A); return; }
    this.finOnce(f, 's', () => sfx('freeze', { vol: 0.3, rate: 1.3 }));
    for (let i = 0; i < 5; i++) { const q = i - 2, k = ease(cl((A - Math.abs(q) * 0.05) / 0.12)); crystal(g, f.x + q * (f.big ? 5 : 3), f.y + Math.abs(q), H * (1 - Math.abs(q) * 0.22) * k, f.big ? 2.6 : 1.7, q * 0.28, ICE, a); }
    if (A > f.max - 0.3) this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 6, ICE, 8, 70, 50));
  },
  fin_wildWall(g, f, A, u, w, ground) { // 돌진 끝 얼음 벽: 앞을 가로막는 결정 다섯
    const a = fade(A, f, 0.3), nx = -Math.sin(f.an), ny = Math.cos(f.an), k = ease(cl(A / 0.12));
    if (ground) { frostPatch(g, f.x, f.y, 26, f.seed, a * 0.8, k, A); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.4, rate: 0.9 }); this.finChips(f.x, f.y - 6, ICE, 10, 90, 60); });
    const L = [-2, 2, -1, 1, 0]; for (const q of L) crystal(g, f.x + nx * q * 8, f.y + ny * q * 5, (30 - Math.abs(q) * 5) * k * (1 - cl((A - f.max + 0.3) / 0.3) * 0.8), 3.2, q * 0.12 + Math.cos(f.an) * 0.2, ICE, a);
    if (A > f.max - 0.3) this.finOnce(f, 'b', () => this.finChips(f.x, f.y - 12, ICE, 14, 90, 40));
  },
  fin_wildHeave(g, f, A, u, w, ground) { // 서리 장판이 깨져 얼음 판이 비스듬히 솟는다
    const a = fade(A, f, 0.4), k = ease(cl(A / 0.15));
    if (ground) { for (let i = 0; i < 7; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 7, f.r, f.seed + i, 6), k, 2, a, '#bfe8ff'); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.5, rate: 0.7 }); this.finChips(f.x, f.y - 4, ICE, 16, 120, 70); });
    for (let i = 0; i < 9; i++) { const an = f.seed * 3 + i * 2.39, d = f.r * (0.2 + 0.7 * rnd(f.seed + i)), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d * 0.55, s = 7 + rnd(i) * 5, h = (6 + rnd(i * 3) * 9) * k, tilt = Math.cos(an) * 4;
      FX.outl(g, [[x - s, y], [x - s * 0.7 + tilt, y - h], [x + s * 0.8 + tilt, y - h - 2], [x + s, y]], ICE, a, true); }
  },
  fin_wildBerg(g, f, A, u, w, ground) { // 빙산: 떨어진 자리에서 큰 결정 덩이가 솟는다
    const a = fade(A, f, 0.4), k = A < f.at ? 0 : ease(cl((A - f.at) / 0.12));
    if (ground) { frostPatch(g, f.x, f.y, 40, f.seed, a * 0.9, cl(A / 0.2), A); crack(g, crackPts(f.x, f.y, f.seed, 30, f.seed), k, 2, a, '#bfe8ff'); return; }
    if (!k) return; this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.5, rate: 0.6 }); this.finChips(f.x, f.y - 8, ICE, 14, 110, 80); });
    const B = [[-12, 18, -0.35], [12, 20, 0.3], [-5, 30, -0.1], [6, 26, 0.12], [0, 38, 0]], sink = cl((A - f.max + 0.4) / 0.4);
    for (const [dx, h, l] of B) crystal(g, f.x + dx, f.y + Math.abs(dx) * 0.15, h * k * (1 - sink * 0.8), 4 + h * 0.08, l, ICE, a);
  },
  fin_wildSpire(g, f, A, u, w, ground) { // 결정 첨탑: 감옥 위로 솟고 금이 번지다 무너져 덩이로 떨어진다
    const a = fade(A, f, 0.3), rise = ease(cl(A / 0.4)), brk = cl((A - f.at) / 0.5);
    if (ground) { frostPatch(g, f.x, f.y, 30, f.seed, a * 0.7, rise, A); if (brk > 0) crack(g, crackPts(f.x, f.y, f.seed, 60, f.seed), ease(cl(brk * 3)), 3, a, '#ffffff'); return; }
    if (brk <= 0) { crystal(g, f.x, f.y, 62 * rise, 8, 0, GLASS, a); crystal(g, f.x - 7, f.y + 1, 30 * rise, 4, -0.3, GLASS, a); crystal(g, f.x + 7, f.y + 1, 26 * rise, 4, 0.3, GLASS, a);
      const cr = cl((A - f.at + 0.6) / 0.6); if (cr > 0) { g.fillStyle = hexA(GLASS[0], a); for (let i = 0; i < 18 * cr; i++) g.fillRect(R(f.x + Math.sin(i * 1.7) * 3), R(f.y - 60 + i * 3), 1, 2); } return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.6, rate: 0.5 }); this.finChips(f.x, f.y - 30, GLASS, 20, 130, 60); });
    for (let i = 0; i < 4; i++) { const y0 = f.y - 52 + i * 13, yy = Math.min(f.y - 2, y0 + 220 * brk * brk), x = f.x + (i - 1.5) * 9 * brk; rock(g, x, yy, 6 - i * 0.6, f.seed + i, GLASS, a * (1 - brk * 0.5), false); }
  },
  fin_wildEncase(g, f, A, u, w, ground) { // 얼음 · 결정 속에 갇힌다: 비치는 덩이에 결정이 삐죽 돋고 풀리면 깨진다
    const e = follow(f, w), P = f.glass || f.inner ? GLASS : ICE, a = cl(A / 0.12) * fade(A, f, 0.15), x = f.x, y = f.y;
    if (ground) { frostPatch(g, x, y + 2, 16, f.seed, a * 0.8, 1, A); return; }
    const hgt = (e?.r || 8) * 2.6 + 6, wd = (e?.r || 8) + 5;
    ditherShape(g, () => [[x - wd, y + 3], [x - wd - 1, y - hgt * 0.6], [x - wd * 0.4, y - hgt], [x + wd * 0.5, y - hgt - 2], [x + wd + 1, y - hgt * 0.55], [x + wd, y + 3]], P[1], a * 0.42, 1.25);
    g.fillStyle = hexA(P[2], a * 0.8); for (let i = 0; i < hgt * 0.7; i++) g.fillRect(R(x - wd * 0.55 + i * 0.15), R(y - 2 - i), 1, 1);
    crystal(g, x - wd, y + 3, hgt * 0.7, 3, -0.3, P, a); crystal(g, x + wd, y + 3, hgt * 0.6, 3, 0.35, P, a); crystal(g, x + 2, y + 4, hgt * 0.35, 2.5, 0.1, P, a);
    if (A > f.max - 0.15) this.finOnce(f, 'b', () => { sfx('freeze', { vol: 0.4, rate: 1.5 }); this.finChips(x, y - hgt * 0.5, P, 12, 90, 50); });
  },
  fin_wildStuck(g, f, A, u, w, ground) { // 몸에 박힌 얼음 조각 (깨지기 전 떨린다)
    if (ground) return; follow(f, w); const sh = A > f.max - 0.35 ? Math.sin(A * 90) * 0.8 : 0, c = Math.cos(f.a), s = Math.sin(f.a);
    FX.shard(g, f.x - c * 12 + sh, f.y - 8 - s * 8, f.a, 9, 2, ICE, fade(A, f, 0.1));
  },
  fin_wildPop(g, f, A, u, w, ground) { // 박힌 얼음 · 결정이 깨진다: 날카로운 조각이 튀어 떨어진다
    if (ground) return; const P = f.glass ? GLASS : ICE, a = 1 - cl(A / f.max);
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.3, rate: 1.7 }); this.finChips(f.x, f.y - 8, P, 6, 70, 40); });
    for (let i = 0; i < 6; i++) { const an = f.seed + i * TAU / 6, d = 4 + A * 60, x = f.x + Math.cos(an) * d, y = f.y - 8 + Math.sin(an) * d * 0.6 + A * A * 120; FX.shard(g, x, y, an + A * 9, 4, 1.2, P, a); }
  },
  fin_wildSpread(g, f, A, u, w, ground) { // 결정이 땅을 타고 다음 적에게 번진다 (작은 결정이 차례로 돋는다)
    const L = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.max(3, R(L / 10)), a = fade(A, f, 0.2);
    for (let i = 0; i <= n; i++) { const q = i / n, k = ease(cl((A - q * 0.3) / 0.08)); if (!k) continue; const x = lerp(f.x, f.x2, q), y = lerp(f.y, f.y2, q);
      if (ground) frostPatch(g, x, y + 2, 6, f.seed + i, a * 0.6); else crystal(g, x + (i % 2 ? 2 : -2), y + 2, (5 + (i % 3) * 2) * k, 1.5, (i % 2 ? 0.3 : -0.3), GLASS, a); }
  },

  // ── 떨어지는 것 ──
  fin_wildFall(g, f, A, u, w, ground) { // 고드름 · 우박 · 바위 · 얼음 창: 그림자가 먼저 짙어지고 떨어져 박힌다
    const kd = f.kind, rock_ = kd === 'rock', big = f.big || kd === 'lance', k = cl(A / f.at), a = fade(A, f, 0.3), hit = A >= f.at;
    if (ground) { if (!hit) shade(g, f.x, f.y + 1, f.r * (0.4 + 0.6 * k), 0.35 * k, f.seed); else if (rock_) crack(g, crackPts(f.x, f.y, f.seed, f.r * 1.2, f.seed), ease(cl((A - f.at) / 0.1)), 2, a); else frostPatch(g, f.x, f.y, f.r * (kd === 'hail' ? 0.6 : 1.1), f.seed, a * 0.8, ease(cl((A - f.at) / 0.15)), A); return; }
    const H = big ? 150 : 110, ang = kd === 'lance' ? Math.PI / 2 - 0.35 : Math.PI / 2, dy = hit ? 0 : H * (1 - k * k), dx = kd === 'lance' ? -Math.cos(ang) * dy : 0;
    if (hit) this.finOnce(f, 's', () => { sfx(rock_ ? 'hitHeavy' : 'freeze', { vol: big ? 0.5 : 0.25, rate: rock_ ? 0.8 : big ? 0.8 : 1.6 }); this.finChips(f.x, f.y - 3, rock_ ? ROCK : ICE, big ? 14 : kd === 'hail' ? 3 : 7, big ? 110 : 60, 60); });
    if (kd === 'hail') { if (!hit) rock(g, f.x, f.y - dy - 2, 2.5, f.seed, ICE, 1, false); return; }
    if (rock_) { const r = f.r * 0.5; if (!hit) { rock(g, f.x + dx, f.y - dy, r, f.seed, ROCK, 1, false); for (let i = 1; i < 6; i++) { g.fillStyle = hexA(DIRT[2], 0.5 * (1 - i / 6)); g.fillRect(R(f.x + (rnd(i) - 0.5) * r), R(f.y - dy - r - i * 5), 1, 2); } } else rock(g, f.x, f.y + 2, r * (1 - cl((A - f.at) / 0.4) * 0.4), f.seed, ROCK, a); return; }
    const L = kd === 'lance' ? 44 : big ? 30 : 16, W = kd === 'lance' ? 4.5 : big ? 4 : 2.4, sunk = hit ? L * 0.3 : 0;
    const tx = f.x + dx, ty = f.y - dy + sunk, c = Math.cos(ang), s = Math.sin(ang);
    if (!hit) for (const q of [-1, 1]) for (let i = 0; i < 10; i++) { g.fillStyle = hexA(RIME, 0.5 * (1 - i / 10)); g.fillRect(R(tx - c * (L + i * 3) + q * W), R(ty - s * (L + i * 3)), 1, 1); }
    FX.shard(g, tx - c * L, ty - s * L, ang, L - sunk, W, ICE, hit ? a : 1);
    if (hit && kd === 'lance') for (const q of [-1, 1]) crystal(g, f.x + q * 6, f.y + 2, 8, 1.6, q * 0.5, ICE, a);
  },
  fin_wildRock(g, f, A, u, w, ground) { // 박힌 운석: 패인 자리에 덩이가 남아 조금씩 부서진다
    const a = fade(A, f, 0.4);
    if (ground) { shade(g, f.x, f.y + 2, 24, a * 0.5, f.seed); for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, f.seed + i * 1.05, 34, f.seed + i), 1, 2, a * 0.8); return; }
    const wear = cl(A / f.max); rock(g, f.x, f.y + 2, 15 * (1 - wear * 0.35), R(f.seed), ROCK, a); rock(g, f.x - 9, f.y + 3, 6, R(f.seed) + 3, ROCK, a); rock(g, f.x + 10, f.y + 3, 5, R(f.seed) + 5, ROCK, a);
    g.fillStyle = hexA(ROCK[0], a); for (let i = 0; i < 8 * wear; i++) g.fillRect(R(f.x - 6 + i * 1.5), R(f.y - 6 - Math.sin(i) * 3), 1, 1);
  },
  fin_wildRoll(g, f, A, u, w, ground) { // 쪼개진 운석 덩이가 땅을 갈며 굴러간다
    const k = ease(cl(A / 0.5)), a = fade(A, f, 0.4), x = lerp(f.x, f.x2, k), y = lerp(f.y, f.y2, k);
    if (ground) { const L = Math.hypot(x - f.x, y - f.y); if (L > 2) { const an = Math.atan2(y - f.y, x - f.x); crack(g, crackPts(f.x, f.y, an, L, f.seed, 4), 1, 4, a * 0.9); } return; }
    rock(g, x, y - Math.abs(Math.sin(k * 12)) * 3, 7 * (1 - cl((A - 0.6) / 0.6) * 0.5), R(A * 14) % 6 + 1, ROCK, a, false);
    if (k < 1 && Math.random() < 0.5) this.parts.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -30, t: 0.4, max: 0.4, color: DIRT[2], g: 200, size: 1 });
  },
  fin_wildCollapse(g, f, A, u, w, ground) { // 둘레 땅이 무너져 내려앉는다: 금이 번지고 · 바위가 쏟아지고 · 패인 자리
    const a = fade(A, f, 0.4), pre = cl(A / f.at), hit = A >= f.at;
    if (ground) { for (let i = 0; i < 9; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 9, f.r * 0.95, f.seed + i, 6), ease(pre), 3, a); if (hit) ditherShape(g, (s) => blobPts(f.x, f.y, f.r * 0.4, f.seed, s), '#0a0604', a * 0.25, 1.3); return; }
    for (let i = 0; i < 7; i++) { const an = f.seed + i * 0.9, d = f.r * 0.6 * rnd(i + f.seed), tx = f.x + Math.cos(an) * d, ty = f.y + Math.sin(an) * d * 0.55;
      if (!hit) { const yy = ty - 110 * (1 - pre * pre); if (pre > 0.3) rock(g, tx, yy, 5 + rnd(i) * 4, i + 2, ROCK, 1, false); } else rock(g, tx, ty + 2, 5 + rnd(i) * 4, i + 2, ROCK, a); }
    if (hit) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.6, rate: 0.6 }); this.finChips(f.x, f.y - 4, ROCK, 22, 140, 80); });
  },

  // ── 바위 손 · 주먹 ──
  fin_wildFist(g, f, A, u, w, ground) { // 땅에서 바위 주먹이 솟아 올려친다
    const a = fade(A, f, 0.3), pre = cl(A / f.at), up = A < f.at ? 0 : ease(cl((A - f.at) / 0.1)), dn = cl((A - f.at - 0.35) / 0.4);
    if (ground) { crack(g, crackPts(f.x, f.y, f.seed, 14, f.seed), pre, 2, a); crack(g, crackPts(f.x, f.y, f.seed + 2.5, 12, f.seed + 1), pre, 2, a); shade(g, f.x, f.y + 1, 12, 0.4 * a, f.seed); return; }
    if (!up) { if (Math.random() < 0.3) this.parts.push({ x: f.x + (Math.random() - 0.5) * 14, y: f.y, vx: 0, vy: -30, t: 0.3, max: 0.3, color: DIRT[2], g: 200, size: 1 }); return; }
    this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.4, rate: 1.1 }); this.finChips(f.x, f.y - 4, ROCK, 9, 80, 110); });
    const h = 20 * up * (1 - dn); g.save(); g.beginPath(); g.rect(f.x - 30, f.y - 80, 60, 82); g.clip(); fist(g, f.x, f.y + 22 - h - 8, 1, a, false, R(f.seed)); g.restore();
  },
  fin_wildSkyFist(g, f, A, u, w, ground) { // 하늘에서 산 같은 바위 주먹이 내리친다
    const a = fade(A, f, 0.4), k = cl(A / f.at), hit = A >= f.at;
    if (ground) { if (!hit) shade(g, f.x, f.y + 2, 18 + 26 * k, 0.45 * k, f.seed); else { for (let i = 0; i < 8; i++) crack(g, crackPts(f.x, f.y, f.seed + i * TAU / 8, 56, f.seed + i, 6), ease(cl((A - f.at) / 0.12)), 4, a); ditherShape(g, (s) => blobPts(f.x, f.y + 2, 16, f.seed, s), '#0a0604', a * 0.25, 1.3); } return; }
    const yy = hit ? f.y + Math.min(6, (A - f.at) * 20) : f.y - 170 * (1 - k * k);
    if (!hit) for (let i = 0; i < 8; i++) { g.fillStyle = hexA(DIRT[2], 0.4); g.fillRect(R(f.x - 14 + i * 4), R(yy - 70 - (i % 3) * 8), 1, 6); }
    if (hit) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); this.finChips(f.x, f.y - 6, ROCK, 26, 170, 100); this.finChips(f.x, f.y - 6, DIRT, 14, 120, 60); });
    const sink = hit ? cl((A - f.max + 0.6) / 0.6) : 0; fist(g, f.x, yy, 1.8 * (1 - sink * 0.3), hit ? a : 1, true, R(f.seed));
  },
  fin_wildClap(g, f, A, u, w, ground) { // 땅에서 솟은 바위 팔 둘이 앞에서 맞잡는다
    const a = fade(A, f, 0.4), nx = 1, ny = 0, rise = ease(cl(A / 0.25)), k = A < f.at ? ease(cl((A - 0.2) / (f.at - 0.2))) ** 2 : 1;
    const arms = [-1, 1].map((s) => { const bx = f.x + nx * s * 58, by = f.y + ny * s * 58, hx = lerp(bx, f.x + nx * s * 10, k), hy = lerp(by, f.y + ny * s * 10, k) - 18 * rise; return { s, bx, by, hx, hy }; });
    if (ground) { for (const m of arms) { crack(g, crackPts(m.bx, m.by, f.seed + m.s, 16, f.seed + m.s), rise, 3, a); shade(g, m.bx, m.by + 2, 12, 0.4 * a); } if (A >= f.at) for (let i = 0; i < 6; i++) crack(g, crackPts(f.x, f.y, f.seed + i, 40, f.seed + i * 2, 5), ease(cl((A - f.at) / 0.12)), 3, a); return; }
    for (const m of arms) { for (let i = 0; i <= 5; i++) { const q = i / 5; rock(g, lerp(m.bx, m.hx, q), lerp(m.by, m.hy, q) - Math.sin(Math.PI * q) * 14 * rise, 6 - q * 1.5, R(f.seed) + i + m.s * 7, ROCK, a, false); }
      g.save(); g.translate(R(m.hx), R(m.hy)); g.scale(-m.s, 1); fist(g, 0, 8, 1.6, a, false, R(f.seed) + m.s); g.restore(); }
    if (A >= f.at) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.8, rate: 0.6 }); this.finChips(f.x, f.y - 12, ROCK, 24, 160, 90); });
  },
  fin_wildGrip(g, f, A, u, w, ground) { // 바위 손이 적 발밑에서 솟아 손가락을 오므려 움켜쥔다
    follow(f, w); const a = fade(A, f, 0.3), rise = ease(cl(A / 0.25)), sq = A < f.at ? 0 : ease(cl((A - f.at) / 0.1));
    if (ground) { shade(g, f.x, f.y + 2, 14, 0.5 * a, f.seed); crack(g, crackPts(f.x, f.y + 2, f.seed, 16, f.seed), rise, 2, a); return; }
    for (let i = 0; i < 5; i++) { const q = i / 4 - 0.5, x = f.x + q * 30, lean = -q * (0.5 + sq * 1.4); crystal(g, x, f.y + 4 - Math.abs(q) * 3, 20 * rise * (1 - Math.abs(q) * 0.3), 1.8, lean, ROCK, a); rock(g, x - lean * 14 * rise, f.y - 16 * rise, 2.2, i + 3, ROCK, a, false); }
    if (sq > 0) this.finOnce(f, 's', () => { sfx('hitHeavy', { vol: 0.5, rate: 0.9 }); this.finChips(f.x, f.y - 10, ROCK, 12, 90, 60); });
  },

  // ── 몸에 두른 것 ──
  fin_wildArmor(g, f, A, u, w, ground) { // 얼음 · 바위 · 결정 갑옷: 어깨와 등에 결정 · 돌판이 돋는다 (등 쪽은 몸 뒤 층에)
    const p = pl(w), P = palK(f.kind), a = cl(A / 0.2) * fade(A, f, 0.3), x = p.x, y = p.y, more = f.st >= 4;
    if (ground) { if (f.kind !== 'rock') frostPatch(g, x, y + 3, 12, f.seed, a * 0.6, 1, A);
      if (f.kind === 'rock') { rock(g, x - 5, y - 12, 4, 3, P, a, false); rock(g, x + 5, y - 13, 4, 5, P, a, false); if (more) rock(g, x, y - 17, 3.5, 7, P, a, false); }
      else { crystal(g, x - 3, y - 10, 9, 1.8, -0.35, P, a); crystal(g, x + 3, y - 10, 11, 1.8, 0.3, P, a); if (more) crystal(g, x, y - 12, 13, 2, 0, P, a); } return; }
    if (f.kind === 'rock') { rock(g, x - 7, y - 9, 3, 11, P, a * 0.9, false); rock(g, x + 7, y - 9, 3, 13, P, a * 0.9, false); }
    else { crystal(g, x - 7, y - 8, 5, 1.3, -0.6, P, a * 0.9); crystal(g, x + 7, y - 8, 5, 1.3, 0.6, P, a * 0.9); }
    if (f.kind === 'glass') FX.glint(g, x + Math.sin(A * 3) * 7, y - 12, 2, '#ffffff', a * (0.5 + 0.5 * Math.sin(A * 7)));
    else if (Math.random() < 0.05) this.parts.push({ x: x + (Math.random() - 0.5) * 14, y: y - 10, vx: 0, vy: f.kind === 'rock' ? 30 : -8, t: 0.5, max: 0.5, color: P[2], g: f.kind === 'rock' ? 200 : -4, size: 1 });
  },
  fin_wildShed(g, f, A, u, w, ground) { // 갑옷이 깨져 떨어진다: 판 여섯이 몸에서 벗겨져 튄다
    if (ground) return; const P = palK(f.kind), a = 1 - cl(A / f.max);
    this.finOnce(f, 's', () => sfx(f.kind === 'rock' ? 'crack' : 'freeze', { vol: 0.45, rate: 1.1 }));
    for (let i = 0; i < 6; i++) { const an = f.seed + i * TAU / 6, d = 6 + A * 70, x = f.x + Math.cos(an) * d, y = f.y - 10 + Math.sin(an) * d * 0.5 + A * A * 150, s = 3, r = an + A * 8;
      if (f.kind === 'rock') rock(g, x, y, 3, i + 4, P, a, false); else FX.outl(g, [[x + Math.cos(r) * s, y + Math.sin(r) * s], [x + Math.cos(r + 2) * s, y + Math.sin(r + 2) * s], [x + Math.cos(r + 3.8) * s * 0.7, y + Math.sin(r + 3.8) * s * 0.7]], P, a); }
  },
  fin_wildGather(g, f, A, u, w, ground) { // 큰 얼음 창이 손 앞에서 자라난다
    if (ground) return; const k = ease(cl(A / 0.3)), c = Math.cos(f.an), s = Math.sin(f.an);
    FX.shard(g, f.x - c * 16 * k, f.y - s * 16 * k, f.an, 26 * k + 2, 3.5 * k + 0.5, ICE, 1 - cl((A - 0.33) / 0.07));
  },
  fin_wildSnow(g, f, A, u, w, ground) { // 눈보라가 남아 한쪽으로 몰아친다 (눈발 줄 · 발밑에 쌓인 눈)
    const p = pl(w), a = cl(A / 0.2) * fade(A, f, 0.5), r = f.r;
    if (ground) { for (let i = 0; i < 6; i++) { const an = f.seed + i * 1.05, d = r * (0.3 + 0.55 * rnd(i + f.seed)); ditherShape(g, (s) => blobPts(p.x + Math.cos(an) * d, p.y + Math.sin(an) * d * 0.5, 8, i + 2, s, 0.4), '#f4fbff', a * 0.35, 1.5); } return; }
    for (let i = 0; i < 34; i++) { const ox = ((rnd(i + f.seed) * 2 * r + A * (140 + rnd(i) * 80)) % (2 * r)) - r, oy = (rnd(i * 3 + f.seed) - 0.5) * r * 1.0 - 8, lim = 1 - (ox / r) ** 2 - (oy / (r * 0.6)) ** 2; if (lim <= 0) continue;
      const x = p.x + ox, y = p.y + oy + Math.sin(A * 4 + i) * 3, L = 2 + (i % 3); g.fillStyle = hexA(i % 4 ? '#f4fbff' : '#a8dcf4', a * Math.min(1, lim * 3) * 0.85); g.fillRect(R(x - L), R(y), L, 1); if (i % 5 === 0) g.fillRect(R(x), R(y) - 1, 1, 1); }
  },
  fin_wildRift(g, f, A, u, w, ground) { // 빙하 균열: 가시가 솟은 줄이 갈라지고 양쪽 얼음 판이 들린다
    const a = fade(A, f, 0.4), k = ease(cl(A / 0.15)), an = Math.atan2(f.y2 - f.y, f.x2 - f.x), L = Math.hypot(f.x2 - f.x, f.y2 - f.y), nx = -Math.sin(an), ny = Math.cos(an);
    if (ground) { crack(g, crackPts(f.x, f.y + 2, an, L, f.seed, 6), k, 5, a, '#bfe8ff'); return; }
    this.finOnce(f, 's', () => { sfx('freeze', { vol: 0.7, rate: 0.5 }); for (let d = 0; d < L; d += 24) this.finChips(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d - 4, ICE, 4, 80, 70); });
    for (let d = 8, i = 0; d < L; d += 11 + rnd(f.seed + i) * 10, i++) { if (d / L > k) break; for (const sd of [-1, 1]) { if (rnd(f.seed * 5 + i * 2 + sd) < 0.3) continue; // 판은 들쭉날쭉 (줄 맞춰 늘어서면 기찻길처럼 보여서)
      const j = rnd(f.seed + i * 3 + sd), wd = 4 + j * 5, off = 4 + j * 6, x = f.x + Math.cos(an) * (d + j * 4) + nx * sd * off, y = f.y + Math.sin(an) * d + 2 + ny * sd * off * 0.6, h = (5 + rnd(i * 2 + sd + f.seed) * 11) * (1 - cl((A - f.max + 0.4) / 0.4) * 0.7), tl = sd * (2 + j * 4);
      FX.outl(g, [[x - Math.cos(an) * wd, y - Math.sin(an) * wd * 0.7], [x - Math.cos(an) * wd * 0.8 + nx * tl, y - h], [x + Math.cos(an) * wd * 0.6 + nx * tl, y - h - j * 4], [x + Math.cos(an) * wd, y + Math.sin(an) * wd * 0.7]], ICE, a, true); } }
  },
};

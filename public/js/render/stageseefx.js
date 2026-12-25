// 단계마다 눈에 띄는 한 가지 (2026-12-23 사용자: 1~5단계 차이가 잘 안 보인다) — sim/stagesee.js 의 사건 { t: 'fin', s: 'see', verb, what, pal, … }
// 물건은 손으로 찍은 작은 도트(짙은 외곽선 · 세 단 색)를 16방향으로 미리 돌려 두고, 움직임(verb)만 그때그때 놓는다 · 맨 원 · 막대 없음
// FinaleFxMethods 에 붙는다 (this = Renderer · ground: 바닥 층 / 공중 층)
import { OPAL } from './origfx.js';
import { FX } from './finalefx.js';
import { hexA } from './color.js';
import { late } from './late.js';
import { ditherShape } from './dither.js';

const TAU = Math.PI * 2, R = Math.round, cl = (v) => Math.max(0, Math.min(1, v)), ease = (u) => 1 - (1 - u) ** 3;
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// 1 가운데 색 · 2 밝은 면 · 3 외곽선 색 · 4 흰빛 · a 나무 · b 나무 밝은 쪽 · m 쇠 · n 쇠 밝은 쪽 (모두 위를 본다)
const PAT = {
  sword: '..2../..2../.12../.12../.12../.12../.12../.12../.12../bbbbb/..a../..a../..b..',
  bigsword: '...2.../..122../..122../..122../..122../..122../..122../..122../..122../..122../..122../..122../bbbbbbb/.b.a.b./...a.../...a.../...b...',
  dagger: '.2./.2./12./12./12./bbb/.a./.a.',
  axe: '.11.a.../1112a.../1122a.../1122a11./.112a21./....a1../....a.../....a.../....a.../....b...',
  spear: '..2../..2../.122./.122./..1../.bab./..a../..a../..a../..a../..a../..a..',
  arrow: '..2../.122./..1../..a../..a../..a../..a../.1a1./1.a.1/1.a.1',
  shuriken: '...2.../...1.../..121../2114112/..121../...1.../...2...',
  shield: '1111111/1222221/1242211/1224211/1222211/1122211/.12211./.11211./..111../...1...',
  hammer: '.mmmmmm./mnnnnnmm/mnnnnmmm/.mmmmmm./...ab.../...ab.../...ab.../...ab.../...ab...',
  fist: '.22.22.22./122122122d/122122122d/1d11d11d1d/122222221d/1dd222111d/1221111dd./.1dd1111d./..111111d./..111111d.',
  feather: '..2../.122./.1221/12221/12211/12211/.1211/.121./..2../..2..',
  leaf: '...2./..122/.1221/12221/12211/1211./.1.../3....',
  petal: '.12./1222/1242/1221/.11.',
  flower: '..11.../.1221../.121211/11244221/12144.21/.112211./..1.11..',
  thorn: '..2../..2../.12../.12../.121./1121./11211',
  bone: '12.21/12221/.121./.12../.12../.12../.12../.121./12221/12.21',
  skull: '.12221./1222221/1222221/1332331/1332331/1223221/.12221./.13131.',
  hand: '1.1.1../212121./212121./2121211/2222212/12222.2/.12222./..121../..121..',
  tomb: '..111../.12221./1223211/1233321/1223211/1223211/1222211/1222211/1111111',
  ghost: '..111../.12221./1222221/1232321/1222221/1222221/12222211/.12211../..121.../...1....',
  wisp: '...1.../..1.1../..11.../.121.../.1221../12421../12442../.1221../..11...',
  drop: '..1../..1../.121./.121./12211/12211/.111.',
  splat: '..1...1./.11.11../1122221./.1222211/11222.1./.122211./1.111..1/...1....',
  flame: '...1.../...11../..121../.1121.1/.122111/1224211/1244221/.124421/..1221.',
  icicle: '..2../..4../.124./.124./.122./.122./11221/11221/.111.',
  crystal: '...2.../..124../..124.1/2.12412/4112242/4212242/1212221/.11221.',
  snow: '...2.../.2.2.2./..222../2224222/..222../.2.2.2./...2...',
  rock: '..1111./.122211/1222111/1221113/1211133/.113333/..333..',
  pillar: '..22.../.2221../.2211d./.221d1./122.1dd/12211dd/1221ddd/122111d/1121ddd/11211dd/1111ddd',
  gear: '...11.../.112211./.1....1./12.11.21/12.11.21/.1....1./.112211./...11...',
  clock: '..1111../.122221./12232221/12232221/12233321/12222221/.122221./..1111..',
  hourglass: 'bbbbbbb/.12221./.12221./..121../...1.../..1.1../.1.2.1./.12221./bbbbbbb',
  star: '...2.../...2.../..121../2222222/.12421./..222../.12.21./.1...1.',
  spark: '...2.../...2.../..121../2224222/..121../...2.../...2...',
  bolt: '...122/..122./.122../122222/..122./.122../122.../12..../2.....',
  coin: '..111../.12221./1242221/1224221/1224211/1222211/.12111./..111..',
  page: '1222221/1333321/1222221/1333321/1222221/1332221/1222221/1111111',
  rune1: '1.....1/11...11/.11.11./..121../..121../.11.11./11...11/1..1..1',
  rune2: '...1.../..111../.1.1.1./1..1..1/...1.../.11211./...1.../...1...',
  rune3: '1111111/1....11/....11./...12../..11.../.11...1/1111111/...1...',
  eye: '...11111.../.1122222211./122233322221/122234332221/122233332221/.1122222211./...111111...',
  fang: '12221/12221/1222./.122./.122./..12./..12./...2.',
  claw: '1...1...1/12..12..12/.12..12..12/.122.122.12/..12..12..12/..122.122.12/...12..12.12/....1...1..1',
  scale: '.11111./1222221/1242221/1222211/.12211./.12111./..111../...1...',
  bubble: '..1111../.1....1./1.44...1/1.4....1/1......1/1....2.1/.1....1./..1111..',
  shard: '..2../.24./.24./1241/1221/1221/.121/.11./..1.',
  spore: '.1.1./12221/.2421/12221/.1.1.',
  mush: '..1111../.122221./12422221/12221421/11111111/..b22b../..b22b../...bb...',
  wasp: '.4...4./.44.44./..444../.12321./1212121/.12321./..111../...3...',
  link: '.111./12.21/1...1/1...1/12.21/.111.',
  bell: '...b.../..121../.12421./.12421./.12221./1222221/1111111/...3...',
  note: '...122/...1.2/...1../...1../...1../.111../1221../.11...',
  wave: '....111../..1122221/.12222.12/122221..1/122221.../.122222../..1112222',
  wing: '......2/....122/..12222/.122221/1222221/122121./12121../121.../1....',
  print: '1..1..1/2..2..2/12.2.21/.12221./..222../...2...',
  horn: '2..../22.../122../.122./.1221/..122/.1222/11221/1221.',
  cross: '..121../..121../1112111/2224222/1112111/..121../..121../..121../..121../..111..',
  moon: '..122../.1221../1221.../1221.../1221.../.1221../..1222.',
  sun: '...2.../2..1..2/..121../.12421./2142412/.12421./..121../2..1..2/...2...',
  crown: '1..1..1/2.121.2/1212121/1222221/1242421/1111111',
  mask: '1.....1/21.1.12/1222221/1332331/1222221/1223221/.13331./..111..',
  jaw: '1111111111/2.2.2.2.2./2.2.2.2.2./........../.2.2.2.2.2/.2.2.2.2.2/1111111111',
  flag: 'b1111../b12221./b12421./b12221./b1111../b....../b....../b....../b......',
  bomb: '....22./...b.4./..11.../.1221../124221./122211./.1111..',
  web: '1..1..1/.1.1.1./..121../1121211/..121../.1.1.1./1..1..1',
  ink: '..1..../.111.1./11111../1121111/.111111/111111./.1.11../...1...',
  key: '.111./1...1/1...1/.111./..1../..1../..11./..1../..11.',
  potion: '..b../..1../..1../.1.1./12221/12421/12221/.111.',
  whip: '1....../11...../.12..../..12.../...12../...12../..12.../.12..11/..12.1./...1112',
};
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const BM = { a: '#6a4428', b: '#a8743c', m: '#5c6674', n: '#c8d2de' };
// 크게 쓸 때 도트가 뭉툭하지 않게: 계단을 다듬으며 두 배씩 세 번 키워 두고(Scale2x) 거기서 뽑는다
const HI = new Map();
const hiSize = (what) => { if (/^rock\d$/.test(what)) return [8, 8]; if (what === 'flower') return [12, 12]; if (what === 'hand') return [11, 13]; const rows = (PAT[what] || PAT.spark).split('/'); return [Math.max(...rows.map((r) => r.length)), rows.length]; }; // hiGrid 의 w · h
// 돌은 크게 키우면 감자처럼 둥글어져서 따로 깎는다: 모난 외곽 · 면마다 한 색 · 갈라진 금 (네 가지)
function rockGrid(v) {
  const n = 7, pt = []; for (let i = 0; i < n; i++) { const a = i * TAU / n + rnd(v * 13 + i) * 0.55, r = 25 + rnd(v * 7 + i * 3) * 8; pt.push([32 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.86]); }
  const cx = 28 + rnd(v) * 7, cy = 25 + rnd(v + 5) * 6, rows = [], sd = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
  for (let y = 0; y < 64; y++) { let r = ''; for (let x = 0; x < 64; x++) { let q = '.'; if (pt.every((p, i) => sd(p, pt[(i + 1) % n], x, y) > 0)) for (let i = 0; i < n; i++) { const a = pt[i], b = pt[(i + 1) % n]; if (sd([cx, cy], a, x, y) >= 0 && sd([cx, cy], b, x, y) < 0) { const m = Math.atan2((a[1] + b[1]) / 2 - cy, (a[0] + b[0]) / 2 - cx), l = Math.cos(m + 2.2); q = l > 0.55 ? '2' : l > -0.45 ? '1' : 'd'; break; } } if (q === '2' && Math.abs(x - 24 - Math.round(Math.sin(y * 0.3) * 3)) < 3 && y > 14 && y < 34) q = '1'; r += q; } rows.push(r); }
  return { rows, w: 8, h: 8 };
}
// 해골 같은 큰 손: 마디 있는 손가락 다섯 + 손바닥 + 손목 (끝은 뾰족한 손톱)
function handGrid() {
  const W = 88, H = 104, C = [], cap = (x0, y0, x1, y1, r0, r1) => C.push([x0, y0, x1, y1, r0, r1]);
  [[-1.15, 24, 58, 15], [-0.42, 32, 46, 21], [-0.05, 44, 42, 23], [0.32, 56, 46, 20], [0.72, 65, 54, 16]].forEach(([a, x, y, L]) => { const x1 = x + Math.sin(a) * L, y1 = y - Math.cos(a) * L, b = a * 0.35, x2 = x1 + Math.sin(b) * L * 0.9, y2 = y1 - Math.cos(b) * L * 0.9; cap(x, y, x1, y1, 6, 4.6); cap(x1, y1, x2, y2, 5.4, 1); });
  cap(33, 62, 40, 54, 9, 8); cap(44, 64, 44, 52, 11, 9); cap(55, 63, 52, 54, 9, 8); cap(44, 68, 43, 100, 9, 8);
  const rows = []; for (let y = 0; y < H; y++) { let r = ''; for (let x = 0; x < W; x++) { let q = '.', bd = 1; for (const [x0, y0, x1, y1, r0, r1] of C) { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy, t = cl(((x - x0) * dx + (y - y0) * dy) / L2), rr = r0 + (r1 - r0) * t, ox = x - x0 - dx * t, oy = y - y0 - dy * t, d = Math.hypot(ox, oy) / rr; if (d < bd) { bd = d; const s = (ox * 0.8 + oy * 0.6) / rr; q = s > 0.42 ? 'd' : s > -0.25 ? '1' : '2'; } } r += q; } rows.push(r); }
  return { rows, w: 11, h: 13 };
}
// 꽃: 겹치는 꽃잎 여섯 + 노란 술 (크게 키워도 꽃으로 읽히게)
function flowerGrid() {
  const rows = [], N = 96; for (let y = 0; y < N; y++) { let r = ''; for (let x = 0; x < N; x++) { const dx = x - 48, dy = y - 48, d = Math.hypot(dx, dy); let q = '.'; if (d < 11) q = d < 6 && dx + dy < 2 ? '4' : 'b'; else for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - 0.3, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a), k = ((u - 27) / 19) ** 2 + (v / 13.5) ** 2; if (k < 1) { q = v > 6 ? 'd' : k < 0.45 && v < 2 ? '2' : '1'; break; } } r += q; } rows.push(r); }
  return { rows, w: 12, h: 12 };
}
function hiGrid(what) {
  let G = HI.get(what); if (G) return G; if (/^rock\d$/.test(what)) { G = rockGrid(+what[4]); HI.set(what, G); return G; } if (what === 'flower') { G = flowerGrid(); HI.set(what, G); return G; } if (what === 'hand') { G = handGrid(); HI.set(what, G); return G; } let rows = (PAT[what] || PAT.spark).split('/'); const W0 = Math.max(...rows.map((r) => r.length)); rows = rows.map((r) => r.padEnd(W0, '.')); const w = W0, h = rows.length;
  for (let k = 0; k < 3; k++) { const at = (x, y) => rows[y]?.[x] ?? '.', o = []; for (let y = 0; y < rows.length; y++) { let r0 = '', r1 = ''; for (let x = 0; x < rows[0].length; x++) { const e = at(x, y), b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), q = at(x, y + 1), ok = b !== q && d !== f; r0 += (ok && d === b ? d : e) + (ok && b === f ? f : e); r1 += (ok && d === q ? d : e) + (ok && q === f ? f : e); } o.push(r0, r1); } rows = o; }
  G = { rows, w, h }; HI.set(what, G); return G;
}
const CACHE = new Map();
/** 물건 그림: 이름 · 색 · 방향(16) · 크기(정수 배) */
export function seeSprite(what, pal, dir = 0, z = 1) {
  z = Math.min(z, /arrow|sword|spear/.test(what) ? 7 : 5); // 너무 크게는 안 쓴다
  if (what === 'rock') { what = 'rock' + (dir * 5 + z) % 4; dir = (dir >> 2) * 4; } const key = what + pal + dir + '|' + z; let c = CACHE.get(key); if (c) return c;
  const [W, H] = hiSize(what), N = (Math.ceil(Math.hypot(W, H)) + 4) * z; c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); CACHE.set(key, c);
  return late(c, function* () { const { rows } = hiGrid(what), P = OPAL[pal] || OPAL.holy, col = { d: mix(P[0], P[1], 0.42), 1: P[1], 2: P[2], 3: P[0], 4: '#ffffff', ...BM }, a = -dir * TAU / 16, cs = Math.cos(a), sn = Math.sin(a), G = [], MX = new Map(), tone = (q, to, k) => { const s = q + k; let v = MX.get(s); if (!v) MX.set(s, (v = mix(q, to, k))); return v; }; yield;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x + 0.5 - N / 2, dy = y + 0.5 - N / 2, u = Math.floor(((dx * cs - dy * sn) / z + W / 2) * 8), v = Math.floor(((dx * sn + dy * cs) / z + H / 2) * 8), q = rows[v]?.[u]; if (q && q !== '.') G[y * N + x] = col[q]; }
  yield;
  const e = z < 2 || /^rock|^hand|^flower/.test(what) ? 0 : Math.ceil(z * 0.55), has = (x, y) => x >= 0 && y >= 0 && x < N && y < N && G[y * N + x]; // 큰 그림: 위 왼쪽 가장자리는 밝게 · 아래 오른쪽은 어둡게 한 단
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (G[i]) g.fillStyle = !e ? G[i] : !has(x + e, y + e) ? tone(G[i], P[0], 0.42) : !has(x - e, y - e) ? tone(G[i], '#ffffff', 0.45) : G[i]; else if ((x > 0 && G[i - 1]) || (x < N - 1 && G[i + 1]) || G[i - N] || G[i + N]) g.fillStyle = P[0]; else continue; g.fillRect(x, y, 1, 1); } });
}
const D16 = (an) => ((R((an + Math.PI / 2) / TAU * 16) % 16) + 16) % 16; // 위를 보는 그림을 an 쪽으로
function put(g, what, pal, x, y, an = -Math.PI / 2, z = 1, a = 1) { const c = seeSprite(what, pal, D16(an), z), ga = g.globalAlpha; if (a <= 0.02) return; g.globalAlpha = ga * cl(a); g.drawImage(c, R(x - c.width / 2), R(y - c.height / 2)); g.globalAlpha = ga; }
// 뒤로 끌리는 빛 (디더로 녹는 꼬리)
function tail(g, x, y, an, L, P, a = 1, w = 2.6) { const c = Math.cos(an), s = Math.sin(an); ditherShape(g, (k) => [[x - s * w * k, y + c * w * k], [x - c * L, y - s * L], [x + s * w * k, y - c * w * k]], P[1], a, 2); }
// 갈라진 금 (밝은 속 · 가늘어지는 끝)
function crack(g, x, y, an, L, P, seed, k, a) { let cx = x, cy = y, d = an; const n = Math.max(3, R(L / 5)); for (let i = 0; i < n * k; i++) { d += (rnd(seed + i * 3) - 0.5) * 0.9; d += (an - d) * 0.35; const nx = cx + Math.cos(d) * 5, ny = cy + Math.sin(d) * 3.1, w = i < n * 0.4 ? 3 : i < n * 0.75 ? 2 : 1; for (let j = 0; j < 5; j++) { const X = R(cx + (nx - cx) * j / 5), Y = R(cy + (ny - cy) * j / 5); g.fillStyle = hexA(P[0], a); g.fillRect(X - (w >> 1), Y - 1, w + 1, w); if (w > 1) { g.fillStyle = hexA(i & 1 ? P[1] : P[2], a); g.fillRect(X, Y, 1, 1); } } cx = nx; cy = ny; } }
const patch = (x, y, r, seed) => (s) => { const o = []; for (let i = 0; i < 30; i++) { const a = i * TAU / 30, j = 0.78 + rnd(seed + (i >> 1)) * 0.3 + Math.sin(a * 3 + seed) * 0.08; o.push([x + Math.cos(a) * r * j * s, y + Math.sin(a) * r * j * 0.62 * s]); } return o; };

const V = {
  // 하늘에서 떨어져 박힌다
  fall(g, f, A, w, ground) { for (let i = 0; i < f.n; i++) { const s = f.seed + i * 7, t0 = i * (f.gap ?? 0.05), at = 0.2, an = f.n < 2 ? 0 : i * TAU / f.n * 1.62 + f.seed, rr = f.n < 2 ? 0 : f.r * (0.35 + 0.65 * rnd(s)), x = f.x + Math.cos(an) * rr, y = f.y + Math.sin(an) * rr * 0.62, t = A - t0; if (t < 0) continue;
    const k = cl(t / at), a = cl((f.max - A) / 0.25), z = f.z;
    if (ground) { if (k >= 1) { for (let c = 0; c < 4; c++) crack(g, x, y, c * TAU / 4 + s, 9 + 5 * z, f.P, s + c, cl((t - at) / 0.1), a); } else ditherShape(g, FX.discShape(x, y, 4 * z * k, 2.4 * z * k, s), f.P[0], 0.5, 1.6); continue; }
    const H = seeSprite(f.what, f.pal, 8, z).height * 0.32; put(g, f.what, f.pal, x, y - H - (1 - k * k) * 110, f.up ? -Math.PI / 2 : Math.PI / 2, z, a); if (k < 1) tail(g, x, y - H - (1 - k * k) * 110 - 6, Math.PI / 2, 26 * z, f.P, 0.6, 2 + z); else this.finOnce(f, 'h' + i, () => this.finChips(x, y, f.P, 4, 70, 40)); } },
  // 땅에서 솟는다 (고리 또는 줄)
  rise(g, f, A, w, ground) { for (let i = 0; i < f.n; i++) { const an = f.line ? 0 : f.ang + i * TAU / f.n, d = f.line ? 20 + i * f.r / f.n : f.r, x = f.x + (f.line ? Math.cos(f.ang) * d : Math.cos(an) * d), y = f.y + (f.line ? Math.sin(f.ang) * d : Math.sin(an) * d * 0.62), t = A - i * (f.gap ?? 0.04); if (t < 0) continue;
    const k = ease(cl(t / 0.16)), out = cl((f.max - A) / 0.22), sp = seeSprite(f.what, f.pal, 0, f.z), h = R(sp.height * k * out);
    if (ground) { for (let c = 0; c < 3; c++) crack(g, x, y, c * TAU / 3 + i, 8 + 4 * f.z, f.P, f.seed + i * 3 + c, k, out); continue; }
    if (h > 1) g.drawImage(sp, 0, 0, sp.width, h, R(x - sp.width / 2), R(y - h + sp.height * 0.14), sp.width, h); this.finOnce(f, 'r' + i, () => this.finChips(x, y, f.P, 3, 40, 60)); } },
  // 가운데서 바깥으로 흩어진다
  burst(g, f, A, w, ground) { if (ground) return; const at = f.max * 0.75, k = ease(cl(A / at)), a = cl((f.max - A) / 0.2); for (let i = 0; i < f.n; i++) { const an = f.ang + i * TAU / f.n, d = 8 + f.r * k * (0.85 + 0.15 * rnd(f.seed + i)), x = f.x + Math.cos(an) * d, y = f.y - 6 + Math.sin(an) * d * 0.7, hd = Math.atan2(Math.sin(an) * 0.7, Math.cos(an)); if (k < 0.96) tail(g, x, y, hd, 14 * f.z * (1 - k) + 6, f.P, 0.8 * a, 2 * f.z); put(g, f.what, f.pal, x, y, f.spin ? A * 18 + i * 1.7 : hd, f.what === 'rock' ? Math.max(1, f.z - (i % 2)) : f.z, a); } },
  // 바깥에서 가운데로 모여 번쩍
  gather(g, f, A, w, ground) { if (ground) return; const at = f.max * 0.7, k = cl(A / at) ** 2, a = A < at ? cl(A / 0.08) : cl((f.max - A) / (f.max - at)); for (let i = 0; i < f.n && A < at; i++) { const an = f.ang + i * TAU / f.n + k * 1.6, d = f.r * (1 - k), x = f.x + Math.cos(an) * d, y = f.y - 8 + Math.sin(an) * d * 0.62; tail(g, x, y, an + Math.PI + 0.5, 12, f.P, 0.6 * a); put(g, f.what, f.pal, x, y, f.up ? -Math.PI / 2 : an + Math.PI, f.z, a); }
    if (A >= at) { put(g, f.what, f.pal, f.x, f.y - 12, -Math.PI / 2, f.z + 1, a); FX.glint(g, f.x, f.y - 12, R(16 * a), f.P[2], a); this.finOnce(f, 'g', () => this.finChips(f.x, f.y - 10, f.P, 8, 90, 40, true)); } },
  // 내 둘레를 돈다 (뒤 반은 몸 뒤)
  orbit(g, f, A, w, ground) { const p = w.player, a = cl(A / 0.15) * cl((f.max - A) / 0.25), X = f.stay ? f.x : p.x, Y = f.stay ? f.y : p.y; for (let i = 0; i < f.n; i++) { const an = f.ang + i * TAU / f.n + A * (f.sp || 4), back = Math.sin(an) < 0; if (back !== !!ground) continue; const rr = f.r * ease(cl(A / 0.25)), x = X + Math.cos(an) * rr, y = Y - 7 + Math.sin(an) * rr * 0.5, hd = an + Math.PI / 2; for (let q = 1; q < 4; q++) put(g, f.what, f.pal, X + Math.cos(an - q * 0.14) * rr, Y - 7 + Math.sin(an - q * 0.14) * rr * 0.5, f.up ? -Math.PI / 2 : hd - q * 0.14, f.z, a * (0.34 - q * 0.09)); put(g, f.what, f.pal, x, y, f.up ? -Math.PI / 2 : hd, f.z, a); } },
  // 머리 위에 큰 표가 찍힌다
  stamp(g, f, A, w, ground) { if (ground) return; const k = cl(A / 0.12), e = f.eid != null && w.enemies.find((q) => q.id === f.eid), x = e ? e.x : f.x, y = (e ? e.y : f.y) - 24, a = cl((f.max - A) / 0.25), z = k < 0.5 ? f.z + 1 : f.z, bob = A > 0.12 ? Math.sin(A * 7) * 1.2 : 0; put(g, f.what, f.pal, x, y - (1 - k) * 14 + bob, f.dn ? Math.PI / 2 : -Math.PI / 2, z, a); if (A < 0.3) FX.glint(g, x, y, R(14 * (1 - A / 0.3)), f.P[2], a); },
  // 맞은 자리를 긋고 지나간다
  slash(g, f, A, w, ground) { if (ground) return; const k = ease(cl(A / 0.14)), a = cl((f.max - A) / 0.2), L = f.r; for (let i = 0; i < f.n; i++) { const t = cl((A - i * 0.05) / 0.12), an = f.ang + (f.n > 1 ? (i - (f.n - 1) / 2) * (f.fan ?? 0.9) : 0), c = Math.cos(an), s = Math.sin(an) * 0.8, x0 = f.x - c * L / 2, y0 = f.y - 8 - s * L / 2; if (t <= 0) continue; const x1 = x0 + c * L * t, y1 = y0 + s * L * t; FX.poly(g, [[x0, y0], [(x0 + x1) / 2 - s * 4, (y0 + y1) / 2 + c * 4], [x1, y1], [(x0 + x1) / 2 + s * 1.5, (y0 + y1) / 2 - c * 1.5]], hexA(f.P[0], a)); FX.poly(g, [[x0, y0], [(x0 + x1) / 2 - s * 2.6, (y0 + y1) / 2 + c * 2.6], [x1, y1]], hexA(f.P[1], a)); FX.poly(g, [[x0 + c * 4, y0 + s * 4], [(x0 + x1) / 2 - s, (y0 + y1) / 2 + c], [x1, y1]], hexA(f.P[2], a)); if (t < 1 || A < 0.3) put(g, f.what, f.pal, x1, y1, an, f.z, a); } this.finOnce(f, 's', () => this.finChips(f.x, f.y - 8, f.P, 5, 80, 40)); },
  // 바닥에 물든 자리 + 흩어진 물건
  floor(g, f, A, w, ground) { if (!ground) return; const k = ease(cl(A / 0.25)), a = cl((f.max - A) / 0.4); ditherShape(g, patch(f.x, f.y, f.r * k, f.seed), f.P[0], 0.62 * a, 2); ditherShape(g, patch(f.x, f.y, f.r * 0.72 * k, f.seed + 5), f.P[1], 0.42 * a, 2); for (let i = 0; i < f.n; i++) { const an = i * 2.4 + f.seed, d = f.r * k * Math.sqrt((i + 0.6) / f.n) * 0.86, tw = 0.75 + 0.25 * Math.sin(A * 5 + i * 1.7); put(g, f.what, f.pal, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62, f.up ? -Math.PI / 2 : an * 3, f.z, a * tw); } },
  // 갈라진 땅
  crack(g, f, A, w, ground) { const k = ease(cl(A / 0.2)), a = cl((f.max - A) / 0.4); if (!ground) { for (let i = 0; i < f.n; i++) { const an = f.ang + i * TAU / f.n, d = f.r * 0.8, t = A - 0.12; if (t < 0 || t > 0.5) continue; put(g, f.what, f.pal, f.x + Math.cos(an) * d, f.y + Math.sin(an) * d * 0.62 - 60 * t * (1 - t * 2) * 2, t * 12 + i * 1.7, Math.max(1, f.z - (i % 3)), 1 - t * 2 + 0.3); } return; } for (let i = 0; i < f.n; i++) crack(g, f.x, f.y, f.ang + i * TAU / f.n, f.r, f.P, f.seed + i * 9, k, a); },
  // 앞으로 줄지어 달려간다 (부채꼴)
  wave(g, f, A, w, ground) { if (ground) return; const k = cl(A / (f.max * 0.85)), a = cl((f.max - A) / 0.2), fan = f.fan ?? 1.1; for (let row = 0; row < 2; row++) for (let i = 0; i < f.n; i++) { const an = f.ang + (f.n < 2 ? 0 : (i / (f.n - 1) - 0.5) * fan), d = 14 + f.r * Math.max(0, k - row * 0.14), x = f.x + Math.cos(an) * d, y = f.y + Math.sin(an) * d - Math.abs(Math.sin(k * 9 + i + row)) * 4; if (d < 15) continue; if (!row) tail(g, x, y, an, 16, f.P, 0.6 * a, 3); put(g, f.what, f.pal, x, y, f.up ? -Math.PI / 2 : an, f.z, a * (row ? 0.55 : 1)); } },
  // 지나온 길에 남는다
  trail(g, f, A, w, ground) { if (!ground && !f.up) return; if (ground && f.up) return; const a = cl((f.max - A) / 0.35), dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy) || 1; for (let i = 0; i < f.n; i++) { const q = (i + 0.5) / f.n, t = cl((A - q * 0.12) / 0.12), sd = (i & 1 ? 1 : -1) * 4, z = f.z; if (t <= 0) continue; const x = f.x + dx * q - dy / L * sd, y = f.y + dy * q + dx / L * sd * 0.6; put(g, f.what, f.pal, x, y - (f.up ? 6 + (1 - t) * 6 : 0), f.up ? -Math.PI / 2 : Math.atan2(dy, dx), z, a * t); } },
  // 맞은 적끼리 이어진다
  link(g, f, A, w, ground) { if (ground) return; const k = cl(A / 0.18), a = cl((f.max - A) / 0.2), pt = f.pts; for (let j = 0; j + 1 < pt.length; j++) { const [x0, y0] = pt[j], [x1, y1] = pt[j + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, R(L / (7 * f.z))), an = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n * k; i++) { const q = i / n; put(g, f.what, f.pal, x0 + (x1 - x0) * q, y0 - 8 + (y1 - y0) * q + Math.sin(q * Math.PI) * 6 + Math.sin(A * 20 + i) * 0.8, an + (i & 1 ? Math.PI / 2 : 0), f.z, a); } } },
  // 몸에서 피어오른다
  aura(g, f, A, w, ground) { const p = w.player, a0 = cl(A / 0.12) * cl((f.max - A) / 0.3); for (let i = 0; i < f.n; i++) { const T = 0.7, t = ((A + i * T / f.n * 1.3) % T) / T, an = i * 2.4 + Math.floor((A + i * T / f.n * 1.3) / T) * 1.3, back = Math.sin(an) < 0; if (back !== !!ground) continue; put(g, f.what, f.pal, p.x + Math.cos(an) * f.r * (1 + t * 0.25), p.y + Math.sin(an) * f.r * 0.5 - t * 30, f.up === 0 ? an + A * 5 : -Math.PI / 2, f.z, a0 * Math.sin(Math.PI * cl(t * 1.1))); } },
};
export const StageSeeFx = {
  fin_see(g, f, A, u, w, ground) { V[f.verb]?.call(this, g, f, A, w, ground); },
};

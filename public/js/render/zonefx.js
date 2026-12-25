// 탑 71~100층 구역 그리기 (sim/zone3.js · 2026-12-22): 바다 신전의 잠긴 물 · 사막의 모래 구덩이 · 모래폭풍 · 우주의 별하늘 · 별똥별 · 무중력
import { brokenMoon } from './moonground.js';
import { greatSun } from './sunground.js';
import { tileField, R, TAU, hs, px, pixels, dith, ditherShape, blob, hexA, memo, guideArrow, lattice } from './fxkit.js';
import { TILE, T_WALL, T_CRACK, T_LIQUID } from '../sim/mapgen.js';
import { sfx } from '../audio.js';
import { airAt } from '../sim/wet.js';
import { life, shafts, pocket, lungs } from './deep.js';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const h2 = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = (t) => t * t * (3 - 2 * t);
const n0 = lattice(h2), noise = (x, y, sc, s, W = 0) => { if (!W) return n0(x, y, sc, s); const fx = x / sc, fy = y / sc, x0 = Math.floor(fx), y0 = Math.floor(fy), u = sm(fx - x0), v = sm(fy - y0), m = W ? Math.round(W / sc) : 0, q = (a) => (m ? ((a % m) + m) % m : a); const a = h2(q(x0), q(y0), s), b = h2(q(x0 + 1), q(y0), s), c = h2(q(x0), q(y0 + 1), s), d = h2(q(x0 + 1), q(y0 + 1), s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

// ── 물에 잠긴 곳: 칸의 깊이를 픽셀로 부드럽게 펴 두고 · 지도를 128칸 판으로 나눠 화면에 보이는 판만 지금 물 높이로 그린다
//    (예전엔 물 높이가 바뀔 때마다 지도 전체를 다시 그려 밀물 · 썰물 때 뚝뚝 끊겼다 · 물이 움직이는 동안엔 한 장면에 네 판씩 고친다)
const wetC = new WeakMap(), WB = 128;
const WCOL = [[40, 162, 220, 142], [6, 98, 196, 154], [0, 58, 162, 162]].map(([r, g, b, a]) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0), W_FOAM = ((255 << 24) | (240 << 16) | (244 << 8) | 210) >>> 0, W_LINE = ((150 << 24) | (240 << 16) | (244 << 8) | 210) >>> 0;
function wetBlock(w, C, bx, by) { // 판 하나의 깊이 (처음 보일 때 한 번)
  const W = w.tw * TILE, H = w.th * TILE, lv = w.map.climb.wet.lv, X0 = bx * WB, Y0 = by * WB, bw = Math.min(WB, W - X0), bh = Math.min(WB, H - Y0), F = new Float32Array(bw * bh).fill(-9); let top = -9;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const x = X0 + i, y = Y0 + j, t = w.tiles[((y / TILE) | 0) * w.tw + ((x / TILE) | 0)]; if (t === T_WALL || t === T_CRACK) continue;
    const fx = Math.max(0, x / TILE - 0.5), fy = Math.max(0, y / TILE - 0.5), x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, x1 = Math.min(w.tw - 1, x0 + 1), y1 = Math.min(w.th - 1, y0 + 1), a = lv[y0 * w.tw + x0], b = lv[y0 * w.tw + x1], c = lv[y1 * w.tw + x0], d = lv[y1 * w.tw + x1];
    const q = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v + (noise(x, y, 11, 3) - 0.5) * 0.05; F[j * bw + i] = q; if (q > top) top = q; }
  const B = { F, bw, bh, X0, Y0, top, q: null, P: null }; C.set(by * 4096 + bx, B); return B;
}
function wetPaint(B, q) {
  B.q = q; const th = 1 - q / 60; if (B.top < th) { B.on = false; return; } B.on = true; const { F, bw, bh, X0, Y0 } = B;
  if (!B.P) { B.P = canvas(bw, bh); B.g = B.P.getContext('2d'); B.im = B.g.createImageData(bw, bh); B.u = new Uint32Array(B.im.data.buffer); } const D = B.u; D.fill(0);
  for (let j = 0, i = 0; j < bh; j++) for (let x = 0; x < bw; x++, i++) { const d = F[i] - th; if (d < 0) continue;
    if (d < 0.02) { D[i] = W_FOAM; continue; } if (d > 0.034 && d < 0.046 && noise(X0 + x, Y0 + j, 6, 9) > 0.45) { D[i] = W_LINE; continue; }
    D[i] = WCOL[d > 0.3 ? 2 : d > 0.12 ? (dith(X0 + x, Y0 + j, (d - 0.12) / 0.18) ? 2 : 1) : d > 0.05 ? 1 : 0]; }
  B.g.putImageData(B.im, 0, 0);
}
function wetDraw(w, tide, t, X, Y, VW, VH) { // 보이는 판을 t 에 (t 의 왼쪽 위 = 세계의 X, Y)
  let C = wetC.get(w.map); if (!C) wetC.set(w.map, (C = new Map())); const q = Math.round(tide * 60), x1 = Math.min(Math.ceil(w.tw * TILE / WB) - 1, Math.floor((X + VW) / WB)), y1 = Math.min(Math.ceil(w.th * TILE / WB) - 1, Math.floor((Y + VH) / WB)); let left = 4;
  for (let by = Math.max(0, Math.floor(Y / WB)); by <= y1; by++) for (let bx = Math.max(0, Math.floor(X / WB)); bx <= x1; bx++) { const B = C.get(by * 4096 + bx) || wetBlock(w, C, bx, by); if (B.q == null || (B.q !== q && (left-- > 0 || Math.abs(B.q - q) > 2))) wetPaint(B, q); if (B.on) t.drawImage(B.P, B.X0 - X, B.Y0 - Y); }
}
// 물빛 그물(되풀이되는 128칸 무늬 여덟 장)
const caustic = (f) => pixels('caustic' + f, 128, 128, (x, y) => { const p = (f / 8) * TAU, a = Math.sin((x / 128) * TAU * 3 + Math.sin((y / 128) * TAU * 2 + p) * 1.6 + Math.cos(p) * 0.6), b = Math.sin((y / 128) * TAU * 4 + Math.sin((x / 128) * TAU * 3 - p) * 1.5 + Math.sin(p) * 0.6), v = Math.abs(a + b), m = Math.sin((x / 128) * TAU * 2 - (y / 128) * TAU + p) + Math.sin((y / 128) * TAU * 3 + (x / 128) * TAU); return m < 0.35 ? null : v < 0.1 ? ['#b8f0ff', 0.6] : v < 0.2 ? ['#6cc4e8', 0.32] : null; });
let tmp = null;
function drawWet(r, w, g, cx, cy) {
  const Z = w.climb.gz, X = Math.floor(cx) - 1, Y = Math.floor(cy) - 1, VW = r.VW + 3, VH = r.VH + 3; if (!tmp || tmp.width !== VW || tmp.height !== VH) tmp = canvas(VW, VH);
  const t = tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, VW, VH); wetDraw(w, Z.tide, t, X, Y, VW, VH); t.globalCompositeOperation = 'source-atop'; const C = caustic(Math.floor(w.t * 5) % 8), ox = -(((X - R(w.t * 5)) % 128) + 128) % 128, oy = -((Y % 128) + 128) % 128; for (let y = oy; y < VH; y += 128) for (let x = ox; x < VW; x += 128) t.drawImage(C, x, y);
  shafts(t, w.t, X, Y, VW, VH, 0.21, X, Y); // 빛줄기는 물이 있는 자리에만 묻는다
  t.globalCompositeOperation = 'destination-out'; for (const a of Z.airs) { if (a.x < X - 30 || a.x > X + VW + 30 || a.y < Y - 30 || a.y > Y + VH + 40) continue; t.beginPath(); t.ellipse(a.x - X, a.y - 8 - Y, 25, 20.8, 0, 0, TAU); t.fill(); } g.drawImage(tmp, X, Y); // 방울 안은 마른 땅 그대로
  const lv = w.map.climb.wet.lv, wet = (x, y) => { const i = Math.floor(y / TILE) * w.tw + Math.floor(x / TILE); return lv[i] > 1 - Z.tide + 0.06 && w.tiles[i] !== T_WALL; };
  life(g, w, X, Y, VW, VH, 1, (x, y) => wet(x, y) && !Z.airs.some((a) => Math.hypot(x - a.x, (y - a.y + 8) * 1.2) < 25));
  for (const a of Z.airs) if (a.x > X - 60 && a.x < X + VW + 60 && a.y > Y - 40 && a.y < Y + VH + 130 && wet(a.x, a.y)) pocket(g, a.x, a.y - 8, 25 + Math.sin(w.t * 3), 0.83, w.t);
}
// 공기방울이 새는 바닥 틈 (물이 빠져도 보인다)
const ventI = () => memo('ventring', 28, 22, (g) => { for (let i = 0; i < 9; i++) { const an = (i / 9) * TAU + 0.3, x = 13 + Math.cos(an) * 8, y = 10 + Math.sin(an) * 5; px(g, x - 2, y - 2, '#0a2028', 1, 6); px(g, x - 1, y - 2, i % 2 ? '#d88c78' : '#b86a68', 1, 4); px(g, x - 1, y - 2, '#f4bca0', 1, 2); } });
function drawVents(r, w, g) { for (const a of w.climb.gz.airs) { if (a.x < r.cx - 20 || a.x > r.cx + r.VW + 20 || a.y < r.cy - 20 || a.y > r.cy + r.VH + 50) continue; g.drawImage(ventI(), R(a.x) - 13, R(a.y) - 10); for (let i = 0; i < 9; i++) { const u = (w.t * 0.9 + i / 9) % 1; px(g, a.x + Math.sin(i * 2.3 + u * 5) * 4, a.y - u * 34, '#e8fffc', 1 - u, 1 + (i % 3)); } } }

// ── 사막: 가운데로 흘러내리는 모래 구덩이 (여덟 장) · 폭풍은 흐르는 모래 결 무늬 두 겹
const SD = ['#7a5428', '#96703a', '#b48a4c', '#cda664', '#e4c484'];
const sinkPic = (r, f) => { const W = r * 2 + 2, H = R(W * 0.74); return pixels(`sink${r}|${f}`, W, H, (x, y) => { const dx = x - W / 2, dy = (y - H / 2) * 1.4, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / r; if (d > 1) return null; if (d > 0.84 && !dith(x, y, (1 - d) / 0.16)) return null; const k = Math.sin(d * 26 + (f / 8) * TAU + Math.sin(a * 3 + d * 5) * 0.9); if (d < 0.13) return ['#2c1a0c', 1]; if (d < 0.2) return ['#4a3016', 1]; const base = d < 0.4 ? 0 : d < 0.62 ? 1 : 2; return [SD[Math.max(0, Math.min(4, base + (k > 0.55 ? 1 : k < -0.6 ? -1 : 0)))], 1]; }); };
const stormN = [], stormPic = (s) => pixels('storm' + s, 256, 256, (x, y) => { const F = (stormN[s] ??= [[32, 40], [8, 50], [64, 60]].map(([q, k]) => tileField(256, q, q, (a, b) => h2(a, b, k + s)))), i = y * 256 + x, n = F[0][i] * 0.55 + F[1][i] * 0.2 + F[2][(y * 4 & 255) * 256 + x] * 0.45; const v = (n - 0.52) * 3.2; if (v <= 0 || !dith(x, y, Math.min(0.8, v))) return null; return [v > 0.75 ? '#e8cc90' : v > 0.4 ? '#cda664' : '#a87e44', 0.75]; });
function drawStorm(r, w, g, cx, cy) {
  const S = r.sandS; if (!S) return; const Z = w.climb.gz, k = Math.min(1, S.t / 0.6, (S.max - S.t) / 0.5) * (Z.lee ? 0.62 : 1) * (w.climb.boss ? 0.42 : 1), c = Math.cos(S.ang), s = Math.sin(S.ang), X = Math.floor(cx) - 1, Y = Math.floor(cy) - 1, el = S.max - S.t;
  g.globalAlpha = 0.28 * k; g.fillStyle = '#c09450'; g.fillRect(X, Y, r.VW + 3, r.VH + 3);
  for (const [i, v, a] of [[0, 330, 0.7], [1, 520, 0.85]]) { const P = stormPic(i), ox = -((((X - c * v * el) % 256) + 256) % 256), oy = -((((Y - s * v * el) % 256) + 256) % 256); g.globalAlpha = a * k; for (let y = oy; y < r.VH + 3; y += 256) for (let x = ox; x < r.VW + 3; x += 256) g.drawImage(P, R(X + x), R(Y + y)); }
  g.globalAlpha = 1; for (let i = 0; i < 60; i++) { const v = 460 + hs(i, 1) * 260, L = 9 + hs(i, 2) * 18, x = X + ((((hs(i, 3) * (r.VW + 60) + c * v * el) % (r.VW + 60)) + r.VW + 60) % (r.VW + 60)) - 30, y = Y + ((((hs(i, 4) * r.VH + s * v * el) % r.VH) + r.VH) % r.VH); const n = Math.ceil(L / 2) * 2, sz = i % 4 ? 1 : 2, im = memo(`sdstk${S.ang.toFixed(2)}|${n}|${sz}`, n * 2 + 6, n * 2 + 6, (q) => { for (let j = 0; j < n; j += 2) px(q, n + 3 - c * j, n + 3 - s * j, j < 5 ? '#fff0c4' : '#dcb878', 1 - j / n, sz); }); g.globalAlpha = k; g.drawImage(im, R(x) - n - 3, R(y) - n - 3); g.globalAlpha = 1; }
}
// ── 우주: 별하늘 (세 겹 시차 · 성운 · 먼 고리 행성) · 섬 밑동은 보랏빛 바위와 수정
const SP = ['#04030a', '#070616', '#0b0a22', '#110f34', '#1a1646'];
const nebula = (W, H) => pixels(`neb${W}x${H}`, W, H, (x, y) => { const n = noise(x, y, 90, 71) * 0.6 + noise(x, y, 34, 72) * 0.28 + noise(x, y, 12, 73) * 0.12, m = noise(x, y, 70, 77) * 0.7 + noise(x, y, 20, 78) * 0.3, e = (n - 0.42) * 2.4 + (dith(x, y, 0.5) ? 0.06 : -0.06); let c = e < 0 ? SP[0] : e < 0.22 ? SP[1] : e < 0.5 ? SP[2] : e < 0.8 ? SP[3] : SP[4]; if (m > 0.63 && e > 0.18) c = m > 0.78 ? '#4a2450' : dith(x, y, (m - 0.63) / 0.15) ? '#2c1a44' : c; if (m < 0.3 && e > 0.1) c = m < 0.2 ? '#143858' : dith(x, y, (0.3 - m) / 0.1) ? '#0e2442' : c; return [c, 1]; });
const planet = () => pixels('planet3', 120, 84, (x, y) => { const X = x - 60, Y = y - 42, d = Math.hypot(X, Y) / 27, ring = Math.hypot(X * 0.94 + Y * 0.34, (Y * 0.94 - X * 0.34) * 3.6), on = ring > 40 && ring < 54 && !(ring > 46 && ring < 48), front = Y * 0.94 - X * 0.34 > 0; if (on && (front || d > 1)) return [ring < 46 ? '#d8b48c' : '#a47c70', 1]; if (d > 1) return null; const l = (-X * 0.6 - Y * 0.7) / 27 + (dith(x, y, 0.5) ? 0.07 : -0.07), b = Math.sin(Y * 0.42 + X * 0.12 + noise(x, y, 9, 5) * 2.5); return [l > 0.35 ? (b > 0.2 ? '#f0a878' : '#d88468') : l > -0.2 ? (b > 0.2 ? '#b45c60' : '#984a5c') : l > -0.55 ? '#5c2c50' : '#2c1838', 1]; });
export function drawSpace(r, w, g, cx, cy) {
  const X = Math.floor(cx), Y = Math.floor(cy), W = 720, H = 460, N = nebula(W, H);
  const sx = Math.max(1, (r.VW + 40) / W), sy = Math.max(1, (r.VH + 40) / H), q = Math.ceil(Math.max(sx, sy)); g.drawImage(N, X - R((cx * 0.06) % 20) - 10, Y - R((cy * 0.06) % 20) - 10, W * q, H * q);
  for (const [n, sc, sd] of [[90, 0.12, 1], [46, 0.3, 5], [20, 0.55, 9]]) for (let i = 0; i < n; i++) { const span = r.VW + 20, vs = r.VH + 20, x = X - 10 + ((((hs(i, sd) * 4000 - cx * sc) % span) + span) % span), y = Y - 10 + ((((hs(i, sd + 1) * 4000 - cy * sc) % vs) + vs) % vs), tw = Math.sin(w.t * (1 + hs(i, 3) * 3) + i), c = ['#ffffff', '#c8d8ff', '#ffe0b8', '#e0b8ff'][i & 3]; if (sd === 1) px(g, x, y, c, tw > 0 ? 0.9 : 0.5); else { px(g, x, y, c, 1, sd === 9 ? 2 : 1); if (tw > 0.4) { const z = sd === 9 ? 3 : 2; g.drawImage(memo(`spstar${c}|${z}`, z * 2 + 1, z * 2 + 1, (q) => { for (let j = 1; j <= z; j++) for (const [a, b] of [[j, 0], [-j, 0], [0, j], [0, -j]]) px(q, z + a, z + b, c, 0.7 - j * 0.18); }), R(x) - z, R(y) - z); } } }
  if (w.map.moon) { if (!(r._moonUp > w.t)) g.drawImage(brokenMoon(), X + R(-34 - (cx * 0.12) % 200 + Math.sin(w.t * 0.13) * 4), Y + R(-46 - (cy * 0.12) % 60 + Math.sin(w.t * 0.21) * 3)); return; } // 부서진 달 위: 뒤에 달의 나머지 반쪽이 떠 있다 (달이 떨어지는 동안엔 자리를 비운다)
  if (w.map.sun) return greatSun(r, w, g, cx, cy); // 별의 끝의 천문반: 뒤에 거대한 해 (100층)
  const PL = planet(), pxx = X + r.VW * 0.72 - (cx * 0.1) % 200, py = Y + 40 - (cy * 0.1) % 60; g.drawImage(PL, R(pxx), R(py));
}
// ── 사건 · 두 층 ─────
export function zone3Event(r, w, ev) {
  switch (ev.t) {
    case 'wetIn': case 'wetOut': r.zfx ||= []; r.zfx.push({ k: 'rip', x: ev.x, y: ev.y, t: 0.5, max: 0.5 }); sfx('splash', { vol: ev.t === 'wetIn' ? 0.5 : 0.3, rate: 1.2 }); return true;
    case 'tideTurn': sfx('wave', { vol: 0.8, rate: ev.up ? 0.6 : 0.9 }); return true;
    case 'sinkGulp': (r.zfx ||= []).push({ k: 'sand', x: ev.x, y: ev.y, t: 0.6, max: 0.6, sd: (Math.random() * 99) | 0 }); sfx('steam', { vol: 0.6, rate: 0.5 }); return true;
    case 'stormTele': r.gustTele = { ang: ev.ang, t: ev.dur, max: ev.dur, col: '#f4d48c' }; sfx('wave', { vol: 0.6, rate: 1.5 }); return true;
    case 'stormOn': r.gustTele = null; r.sandS = { ang: ev.ang, t: ev.dur, max: ev.dur }; sfx('steam', { vol: 0.9, rate: 0.35 }); setTimeout(() => sfx('steam', { vol: 0.7, rate: 0.3 }), 1200); return true;
    case 'starTele': (r.zfx ||= []).push({ k: 'star', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur, sd: (Math.random() * 99) | 0 }); return true;
    case 'starHit': (r.zfx ||= []).push({ k: 'boom', x: ev.x, y: ev.y, r: ev.r, t: 0.5, max: 0.5, sd: (Math.random() * 99) | 0 }); r.shake = Math.max(r.shake || 0, 3); sfx('hitHeavy', { vol: 0.7, rate: 0.9 }); return true;
    case 'zeroG': if (ev.on) r.zeroS = { t: ev.dur, max: ev.dur }; sfx('magnet', { vol: 0.7, rate: ev.on ? 1.4 : 0.7 }); return true;
  }
  return false;
}
const STC = ['#5c2c9c', '#b46cf0', '#f4c8ff', '#ffffff'];
export function drawZone3(r, w, g, cx, cy, over, dt) {
  const Z = w.climb?.gz; if (!Z) return; const L = (r.zfx ||= []);
  if (!over) {
    if (Z.airs) drawVents(r, w, g);
    for (const s of Z.sinks || []) { const P = sinkPic(R(s.r), Math.floor(w.t * 9) % 8); g.drawImage(P, R(s.x - P.width / 2), R(s.y - P.height / 2)); }
    for (const f of L) { const u = 1 - f.t / f.max;
      if (f.k === 'star') { const q = f.r * (1.5 - 0.5 * u); for (let i = 0; i < 5; i++) for (let j = 0; j < 12; j++) { const a0 = -1.57 + i * TAU * 2 / 5 + w.t * 0.8, a1 = a0 + TAU * 2 / 5, v = j / 12; if ((j + R(w.t * 14)) % 4 === 0) continue; px(g, f.x + (Math.cos(a0) * (1 - v) + Math.cos(a1) * v) * q, f.y + (Math.sin(a0) * (1 - v) + Math.sin(a1) * v) * q * 0.7, u > 0.7 ? '#ffffff' : STC[1], 1, 2); } ditherShape(g, blob(f.x, f.y, f.r * u, f.sd, 0.7), STC[0], 0.55, 1.3); }
      if (f.k === 'boom') { const a = Math.min(1, f.t / f.max * 2); ditherShape(g, blob(f.x, f.y, f.r * 0.8, f.sd, 0.62), '#140a28', a * 0.8, 1.2); }
      if (f.k === 'rip') for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; if (i % 5 === 0) continue; px(g, f.x + Math.cos(a) * (5 + u * 13), f.y + Math.sin(a) * (3 + u * 7), '#d8fffa', 1 - u, u < 0.4 ? 2 : 1); } }
    return;
  }
  if (Z.tide != null && w.map.climb?.wet) { drawWet(r, w, g, cx, cy); const p = w.player; if (!w.seaFlood) lungs(g, w); if (p.inWet && !w.seaFlood && !p.buffs.waterBreath && p.breath < p.breathMax * 0.65) { if (!(r.airT > w.t && r.airT < w.t + 0.4)) { r.airT = w.t + 0.3; r.airP = airAt(w, p); } if (r.airP) guideArrow(g, w, r.airP.x, r.airP.y, '#6cf0ff', '#ffffff'); } } // 숨이 줄면 가까운 숨 쉴 곳을 가리킨다
  for (const f of L) { const u = 1 - f.t / f.max;
    if (f.k === 'star') { const v = Math.max(0, (u - 0.45) / 0.55), x = f.x + (1 - v) * 130, y = f.y - (1 - v) * 210; if (v > 0) { for (let i = 0; i < 34; i++) { const k = i / 34, o = (hs(i, f.sd) - 0.5) * 7 * k; px(g, x + i * 1.6 + o, y - i * 2.6 + o, STC[k < 0.2 ? 3 : k < 0.5 ? 2 : 1], 1 - k, k < 0.4 ? 3 : 2); } ditherShape(g, (s) => { const o = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + w.t * 9, q = (i & 1 ? 4 : 10) * s; o.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return o; }, STC[2], 1, 1.25); px(g, x - 2, y - 2, '#ffffff', 1, 4); } }
    if (f.k === 'boom') { for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU + hs(i, f.sd), d = f.r * (0.2 + u * (0.7 + hs(i, 2) * 0.6)), z = Math.sin(u * 3.1) * (6 + hs(i, 4) * 20); for (let j = 0; j < 4; j++) px(g, f.x + Math.cos(a) * (d - j * 2), f.y + Math.sin(a) * (d - j * 2) * 0.62 - z, STC[3 - j], 1 - u, j < 1 ? 3 : 2); } }
    if (f.k === 'sand') for (let i = 0; i < 34; i++) { const a = hs(i, f.sd) * TAU, d = u * (12 + hs(i, 3) * 26), z = Math.sin(u * 3.1) * (10 + hs(i, 5) * 26); px(g, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 - z, SD[2 + (i % 3)], 1 - u * u, i % 3 ? 2 : 3); }
    f.t -= dt; }
  if (L.length) r.zfx = L.filter((f) => f.t > 0);
  if (r.sandS) { r.sandS.t -= dt; if (r.sandS.t <= 0) r.sandS = null; else drawStorm(r, w, g, cx, cy); }
  if (r.zeroS) { const S = r.zeroS; S.t -= dt; if (S.t <= 0) r.zeroS = null; else { const k = Math.min(1, S.t / 0.4, (S.max - S.t) / 0.4), warn = S.t < 1.5 && Math.floor(w.t * 10) % 2; for (let i = 0; i < 70; i++) { const T = 3 + hs(i, 1) * 3, n = Math.floor(w.t / T + hs(i, 2)), u = w.t / T + hs(i, 2) - n, x = cx + hs(i, n) * r.VW + Math.sin(w.t + i) * 5, y = cy + hs(i, n + 4) * r.VH - u * 22, s = 1 + R(hs(i, 6) * 2); px(g, x, y, warn ? '#ff9cb0' : ['#8c7cb4', '#c8b8ff', '#58c8e8'][i % 3], k * Math.min(1, u * 5, (1 - u) * 5), s); if (s > 2) px(g, x, y + 2, '#3a3060', k, 2); } } } // 떠오르는 돌가루 (끝나기 1.5초 전엔 붉게)
}

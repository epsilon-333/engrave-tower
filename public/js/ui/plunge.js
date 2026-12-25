// 탑에서 떨어지는 장면 (2026-12-23 사용자): 하늘 층에서 떨어지면 죽지 않고 탑 바깥 들판으로 떨어진다
//   0~1.4초 탑 벽을 스치며 구름 사이로 곤두박질 → 1.4~1.9초 구름바다를 뚫는다(그동안 바깥 세계를 연다) → 섬이 위에서 내려다보이며 확 다가온다
//   섬은 진짜 지도(땅 · 나무 · 물)를 그대로 내려다본 것 · 아무 키나 누르면 건너뛴다
//   끝 장면은 게임 화면과 같은 자리 · 같은 크기로 맞춘다(land.aim): 땅이 다 다가오면 몸이 제 그림자 속으로 떨어지고 그대로 쿵 — 화면이 바뀐 뒤 한 번 더 떨어지지 않는다 (2026-12-25 사용자)
import { pixels, dith, hs } from '../render/fxkit.js';
import { sprite, frames } from '../render/assets.js';
import { RACE_ART } from '../data/art.js';
import { G } from '../data/maps/overworld.js';
import { T_LIQUID, T_DEEP, T_BUILD, T_WALL, TILE } from '../sim/mapgen.js';

const W = 320, H = 180, NS = 128, T_DECK = 1.4, T_OPEN = 1.85, T_END = 3.45;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// 이어지는 잡음 (칸 128 · 되풀이)
let NZ = null;
function noise() {
  if (NZ) return NZ;
  NZ = new Float32Array(NS * NS);
  for (const [cell, amp] of [[32, 0.5], [16, 0.27], [8, 0.15], [4, 0.08]]) { const n = NS / cell, v = (x, y) => hs(((y % n) * n + (x % n)) * 1.37 + cell, cell);
    for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const gx = x / cell, gy = y / cell, ix = gx | 0, iy = gy | 0; let u = gx - ix, w = gy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); NZ[y * NS + x] += amp * mix(mix(v(ix, iy), v(ix + 1, iy), u), mix(v(ix, iy + 1), v(ix + 1, iy + 1), u), w); } }
  return NZ;
}
const nz = (x, y) => NZ[((y | 0) & 127) * NS + ((x | 0) & 127)];

// 뭉게구름: 부푼 덩이 여럿을 합친 높이로 빛을 끊어 칠한다 (아래는 푸른 그늘)
const CP = ['#7f9cc4', '#a6c0de', '#cfe0f0', '#f0f7fc', '#ffffff'];
function cloud(v, w, h, back) {
  // 큰 덩이 넷 위에 작은 덩이를 송이송이 얹는다 (꽃양배추처럼 · 한쪽이 높다)
  const pk = 0.3 + 0.4 * hs(v, 5), B = [], n = 9, hgt = (k) => Math.max(0.12, 1 - Math.abs(k - pk) / (k < pk ? pk : 1 - pk)) ** 0.8;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, q = hgt(k), r = h * (0.13 + 0.13 * q); B.push([w * (0.1 + 0.8 * k), h * 0.78 - r * 0.7, r * 1.1]); for (let e = 1; e <= Math.round(q * 3.4); e++) B.push([w * (0.1 + 0.8 * k) + (hs(i * 7 + e, v) - 0.5) * h * 0.3, h * 0.74 - r - e * h * 0.13 * q, h * (0.09 + 0.09 * hs(i * 5 + e, v + 3)) * (1.25 - e * 0.13)]); }
  return pixels(`plunge_c${v}_${w}_${back ? 1 : 0}`, w, h, (x, y) => {
    let z = 0, lx = 0, ly = 0; const j = (nz(x * 5 + v * 17, y * 5) - 0.5) * 4;
    for (const [bx, by, r] of B) { const d = Math.hypot(x - bx, (y - by) * 1.15) + j; if (d < r) { const q = Math.sqrt(r * r - d * d); if (q > z) { z = q; lx = (x - bx) / r; ly = (y - by) / r; } } }
    if (!z || y > h * 0.88 + j * 0.5) return null;
    const l = 0.52 - lx * 0.28 - ly * 0.62 + (nz(x * 5, y * 5 + v * 31) - 0.5) * 0.5, s = cl(l * 4.2 + (dith(x, y, 0.5) ? 0.22 : -0.22), 0, 4) | 0;
    return [CP[Math.max(0, back ? Math.min(2, s) : s)], 1];
  });
}
// 탑 벽 한 자락: 바깥에서 본 탑과 같은 돌 · 청록 문양 줄 · 창 · 층 사이 돌림띠 · 덩굴 (세로로 되풀이)
const TH2 = 192;
const wall = () => pixels('plunge_wall', 96, TH2, (x, y) => {
  const row = (y / 12) | 0, by = y % 12, bx = (x + (row % 2) * 13 + row * 5) % 26, edge = 7 + (row % 8 === 0 ? -5 : 0);
  if (x < edge) return null; if (x === edge) return ['#1c1814', 1];
  if (row % 8 === 0) return [by < 2 ? '#d0c8b8' : by < 8 ? '#b4aca0' : by < 11 ? '#8c8478' : '#1c1814', 1];
  const vine = Math.sin(y * 0.09) * 5 + 34 + Math.sin(y * 0.31) * 2, vd = Math.abs(x - vine) - (nz(x * 9, y * 9) * 7); if (y > 100 && y < 176 && vd < 1) return [vd < -2 ? '#7ab84a' : vd < -1 ? '#4e8a34' : '#2c5424', 1];
  const wx = x - 62, wy = y - 44; if (wx > -9 && wx < 9 && wy > -4 - Math.sqrt(Math.max(0, 81 - wx * wx)) && wy < 26) { const in2 = Math.abs(wx) < 6 && wy > -2 - Math.sqrt(Math.max(0, 36 - wx * wx)) && wy < 23; return [in2 ? (Math.abs(wx) < 1 || (wy > 9 && wy < 11) ? '#3a2c20' : wy < 4 ? '#ffd88a' : '#e8a850') : '#5a5248', 1]; }
  const rx = Math.abs(x - 86); if (rx < 2) return [y % 48 < 40 ? '#78ffdc' : '#4a9a88', 1]; if (rx < 4) return ['#4a4640', 1]; if (y % 48 === 20 && rx < 9) return ['#5ac8b0', 1];
  if (by === 11 || bx === 0) return ['#6e665c', 1]; if (by === 0 || bx === 1) return ['#b4aca0', 1];
  const l = hs(row * 7 + (((x + (row % 2) * 13 + row * 5) / 26) | 0), 3) + (nz(x * 4, y * 4) - 0.5) * 0.5 - (x < 14 ? 0.35 : 0); return [l > 0.62 ? '#a49c90' : l > 0.25 ? '#9a9286' : '#8c8478', 1];
});
// 떠 있는 하늘 정원의 밑동: 풀 · 흙 · 거꾸로 선 바위 뿌리
const island = () => pixels('plunge_isle', 150, 84, (x, y) => {
  const k = (x - 75) / 75, d = 14 + (1 - Math.abs(k) ** 1.6) * 54 * (0.55 + nz(x * 3, 5) * 0.9), top = 8 + (nz(x * 4, 40) - 0.5) * 6; if (Math.abs(k) > 0.97 || y < top || y > d) return null;
  if (y < top + 5 + nz(x * 11, 9) * 7) return [y < top + 2 ? '#a8dc6a' : dith(x, y, 0.5) ? '#5d9e3b' : '#457f2e', 1]; if (y > d - 1.2) return ['#2a2430', 1];
  const l = nz(x * 6, y * 2 + 30) - k * 0.25 - (y / 84) * 0.35; return [l > 0.5 ? '#a08a78' : l > 0.32 ? '#7c6a60' : l > 0.16 ? '#5c4e50' : '#403844', 1];
});
// 땅 색 [그늘 · 보통 · 밝음]
const GC = { [G.DIRT]: '#6e5236#8e6c48#ac8a60', [G.SAND]: '#c0a468#dcc488#f0dca8', [G.ROCK]: '#5e5a56#807a72#a09a90', [G.STONE]: '#86786e#a89a90#c4b8ac', [G.COBBLE]: '#86786e#a89a90#c4b8ac', [G.BRIDGE]: '#6e4c2c#94683e#b88a58', [G.FOREST]: '#2c5a26#3c7430#549040', [G.JUNGLE]: '#245224#34702c#4c903c', [G.SNOW]: '#c0d0e4#e0eaf4#ffffff', [G.ICE]: '#90bcdc#b4dcf0#e0f6ff', [G.THIN]: '#90bcdc#b4dcf0#e0f6ff', [G.ASH]: '#3c3636#544c4a#6e6460', [G.BURNT]: '#3c3636#544c4a#6e6460', [G.REDSAND]: '#9c5430#c07444#dc9860', [G.MUD]: '#3c3c26#565434#706c44', [G.BOG]: '#3c3c26#565434#706c44', [G.DEADGRASS]: '#7a7440#989254#b4ae70', [G.LAVA]: '#c83c14#f07820#ffd060', [G.OBSIDIAN]: '#1c1824#2c2638#443c54', [G.BLACKROCK]: '#241f24#383034#504648' };
const pal3 = (s) => { const a = s.split('#').slice(1).map((h) => rgb('#' + h)); return a; };
const GRASS3 = pal3('#4f8c34#5d9e3b#6bae46'), WATER3 = pal3('#1f5a88#2c74a4#5ab4d0');
let PALS = null;

export function playPlunge({ race, sfx, onWhite, onEnd }) {
  noise(); PALS ||= Object.fromEntries(Object.entries(GC).map(([k, v]) => [k, pal3(v)]));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = 'plunge';
  Object.assign(cv.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', objectFit: 'cover', zIndex: 8500, imageRendering: 'pixelated', background: '#a8d0f0', opacity: '0', transition: 'opacity .18s' });
  document.body.appendChild(cv); requestAnimationFrame(() => { cv.style.opacity = '1'; });
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const im = g.createImageData(W, H), D = im.data, art = RACE_ART[race] || RACE_ART.human || Object.values(RACE_ART)[0], F = frames(art.base, 'run');
  const back = [0, 1, 2].map((v) => cloud(v, 74, 34, true)), front = [3, 4, 5, 6].map((v) => cloud(v, 132, 62, false)), wl = wall(), isle = island();
  let t = 0, last = 0, land = null, trees = null, done = false, dist = 0;
  const open = () => { if (land) return; land = onWhite(); const m = land.map; trees = new Set(); for (const p of m.props) if (p.kind === 'tree') trees.add(p.y * m.tw + p.x); };
  const end = () => { if (done) return; done = true; open(); removeEventListener('keydown', skip, true); cv.onpointerdown = null; cv.style.pointerEvents = 'none'; cv.style.opacity = '0'; setTimeout(() => cv.remove(), 200); onEnd(); };
  const skip = (e) => { e.preventDefault(); e.stopImmediatePropagation(); if (t > 0.35 && !e.repeat) end(); };
  addEventListener('keydown', skip, true); cv.onpointerdown = skip;
  const put = (i, c) => { D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  const SKY = ['#5f9ed8', '#74aee2', '#8cc0ea', '#a6d0f0', '#c0dff4', '#d8ebf6'].map(rgb), DECK = ['#a9c2de', '#c8dbec', '#e4eff8', '#f8fcff'].map(rgb);

  function body(x, y, s, ang) {
    const n = sprite(F[Math.floor(t * 18) % F.length], art.tint || ''); if (!n) return;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round(ang * 16 / Math.PI) * Math.PI / 16); g.drawImage(n, Math.round(-n.width * s / 2), Math.round(-n.height * s / 2), Math.round(n.width * s), Math.round(n.height * s)); g.restore();
  }
  function sky() { // 탑 벽을 스치며 떨어진다
    for (let y = 0; y < H; y++) { const v = (y + dist * 0.03) / 38; for (let x = 0; x < W; x++) { const b = cl((v + (dith(x, y, v - Math.floor(v)) ? 1 : 0)) | 0, 0, 5); put((y * W + x) * 4, SKY[b]); } }
    g.putImageData(im, 0, 0);
    back.forEach((c, i) => { for (let k = 0; k < 2; k++) { const y = H + 40 - ((dist * 0.22 + i * 96 + k * 150) % 300); g.drawImage(c, 6 + ((i * 83 + k * 47) % 190), Math.round(y)); } });
    const iy = 24 - dist * 0.55; if (iy > -90) g.drawImage(isle, 62, Math.round(iy) - 40);
    for (let y = -(dist % TH2); y < H; y += TH2) g.drawImage(wl, W - 88 + Math.round(Math.sin(t * 5) * 1.5), Math.round(y));
    wind(0);
    const sw = Math.sin(t * 4.2) * 9; body(128 + sw, 84 + Math.sin(t * 6.1) * 4, 2, 0.5 + t * 4.4);
    front.forEach((c, i) => { const y = H + 70 - ((dist * 1.35 + i * 210) % 840); if (y > -70 && y < H) g.drawImage(c, [-54, 176, 20, 120][i], Math.round(y)); });
  }
  function wind(C) { // 바람 결: 길이가 제각각인 가는 줄 (위로 · 내려다볼 때는 가운데에서 밖으로)
    for (let i = 0; i < 26; i++) { const s = hs(i, 4), k = (hs(i, 8) + t * (1.6 + s * 1.6)) % 1, n = 5 + s * 16;
      if (!C) { const x = (hs(i, 2) * W) | 0, y = H + 20 - k * (H + 40); for (let j = 0; j < n; j++) if (dith(x + i, y + j, 0.9 - j / n)) { g.fillStyle = '#ffffff'; g.fillRect(x, (y + j) | 0, 1, 1); } }
      else { const a = hs(i, 2) * 6.283, r = 46 + k * k * 190; for (let j = 0; j < n * (0.4 + k); j++) { const X = (160 + Math.cos(a) * (r + j)) | 0, Y = (90 + Math.sin(a) * (r + j)) | 0; if (dith(X, Y, 0.75)) { g.fillStyle = '#ffffff'; g.fillRect(X, Y, 1, 1); } } } }
  }
  function deck(cov, C) { // 구름바다: 결이 있는 흰 덩이가 화면을 덮었다 갈라진다 (C: 가운데부터 걷힌다)
    const o = g.getImageData(0, 0, W, H), P = o.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - 160, dy = (y - 90) * 1.3, d = Math.hypot(dx, dy), q = C ? 90 / (40 + C * 260) : 1, X = C ? 160 + dx * q : x * 0.8, Y = C ? 90 + dy * q : y * 1.1 + dist * 0.9, n = nz(X + 200, Y + 200);
      const need = C ? n + cov * 1.5 - 0.95 + (d / 190 - 0.5) * 0.9 : n + cov * 1.7 - 1.15 + (y / H - 0.5) * 0.5 * (1 - cov);
      if (need < 0 || (need < 0.07 && !dith(x, y, need / 0.07))) continue;
      const l = cl((n - nz(X + 203, Y + 206)) * 7 + n * 2.6 + (dith(x, y, 0.5) ? 0.2 : -0.2) + 0.4, 0, 3) | 0, c = DECK[l], i = (y * W + x) * 4; P[i] = c[0]; P[i + 1] = c[1]; P[i + 2] = c[2];
    }
    g.putImageData(o, 0, 0);
  }
  // 게임 화면에서 내가 있는 자리 [이 그림판의 x, y] 와 세계 한 칸이 이 그림판의 몇 점인지
  function aim() { const A = land.aim?.(), q = Math.max(innerWidth / W, innerHeight / H); return A ? [(A.x - (innerWidth - W * q) / 2) / q, (A.y - (innerHeight - H * q) / 2) / q, A.s / q] : [160, 90, 0.84]; }
  function ground(k) { // 진짜 지도를 내려다본다
    const A = aim(), se = k * k * (3 - 2 * k), OX = mix(160, A[0], se), OY = mix(90, A[1], se), m = land.map, z = 0.9 * Math.pow(A[2] * TILE / 0.9, k * k * 0.55 + k * 0.45), ang = 0.55 * (1 - k) ** 2, ca = Math.cos(ang) / z, sa = Math.sin(ang) / z, sx = land.x / TILE, sy = land.y / TILE, far = cl(1 - (z - 1) / 5), hz = [168, 200, 226];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x - OX, dy = y - OY, wx = sx + dx * ca - dy * sa, wy = sy + dx * sa + dy * ca, jx = (nz(wx * 9 + 50, wy * 9) - 0.5) * 1.6, jy = (nz(wx * 9, wy * 9 + 70) - 0.5) * 1.6, tx = Math.floor(wx + jx), ty = Math.floor(wy + jy);
      let c, f = nz(wx * 14 + 9, wy * 14) * 0.7 + nz(wx * 3, wy * 3) * 0.5;
      if (tx < 1 || ty < 1 || tx >= m.tw - 1 || ty >= m.th - 1) { c = WATER3; f -= 0.1; } else { const i = ty * m.tw + tx, a = m.tiles[i]; c = a === T_LIQUID || a === T_DEEP ? WATER3 : PALS[m.ground[i]] || GRASS3; if (a === T_WALL) f -= 0.25; if (a === T_BUILD) c = PALS[G.STONE]; }
      let p = c[f > 0.74 ? 2 : f > 0.47 ? 1 : 0];
      if (c === GRASS3 && z > 5) { const q = hs(Math.floor(wx * 7), Math.floor(wy * 7)); if (q > 0.93) p = [134, 196, 88]; else if (q < 0.06) p = [62, 118, 42]; } // 가까워지면 풀잎이 보인다
      if (c !== WATER3) { const cx = Math.floor(wx), cy = Math.floor(wy); for (let j = 0; j < 4; j++) { const X = cx - (j & 1), Y = cy - (j >> 1) + 1; if (!trees.has(Y * m.tw + X)) continue; const ux = wx - X - 0.9, uy = wy - Y + 0.1, r = Math.hypot(ux, uy) + (f - 0.6) * 0.7; if (r < 1.05) { p = r > 0.85 ? [24, 52, 26] : ux + uy < -0.25 ? [104, 168, 72] : ux + uy < 0.5 ? [62, 124, 50] : [38, 86, 38]; break; } } }
      const i = (y * W + x) * 4, h = far * 0.5; D[i] = mix(p[0], hz[0], h); D[i + 1] = mix(p[1], hz[1], h); D[i + 2] = mix(p[2], hz[2], h); D[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // 탑: 밑에서 꼭대기까지 켜켜이 (높은 켜일수록 가운데에서 멀어지며 커진다)
    const qx = land.tower.x / TILE - sx, qy = land.tower.y / TILE - 2 - sy, C = Math.cos(-ang) * z, S = Math.sin(-ang) * z, bx = qx * C - qy * S, by = qx * S + qy * C;
    for (let s = 0; s < 30; s++) { const e = 1 + s * (0.012 + 0.05 * k), r = z * 2.7 * e * (1 - s * 0.012), X = Math.round(OX + bx * e), Y = Math.round(OY + by * e); g.fillStyle = s === 29 ? '#1c1814' : s % 7 === 6 ? '#b4aca0' : s % 2 ? '#8c8478' : '#7c7468'; g.fillRect(Math.round(X - r), Math.round(Y - r), Math.round(r * 2), Math.round(r * 2)); if (s === 29) { g.fillStyle = '#a49c90'; g.fillRect(Math.round(X - r) + 1, Math.round(Y - r) + 1, Math.max(1, Math.round(r * 2) - 2), Math.max(1, Math.round(r * 2) - 2)); g.fillStyle = '#78ffdc'; const q = Math.max(1, Math.round(r * 0.35)); g.fillRect(X - q, Y - q, q * 2, q * 2); } }
    if (k > 0.5) { const u = (k - 0.5) * 2, r = mix(2, 7 * A[2], u), qx = OX + (1 - u) * 16, qy = OY + 3 * A[2] + (1 - u) * 22; g.fillStyle = `rgba(16,28,20,${0.35 + 0.4 * u})`; for (let y = -r; y <= r; y++) for (let x = -r * 1.6; x <= r * 1.6; x++) if (Math.hypot(x / 1.6, y) + (nz(x * 9 + 60, y * 9 + 60) - 0.5) * 2.4 < r) g.fillRect((qx + x) | 0, (qy + y) | 0, 1, 1); } // 땅에 비친 내 그림자: 떨어질수록 몸 밑으로 모인다
    wind(1); return [OX, OY, A[2]];
  }
  function frame(now) {
    if (done) return;
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0; last = now; t += dt; dist += dt * (120 + Math.min(1, t) * 420);
    draw(); if (t >= T_END) { end(); return; } requestAnimationFrame(frame);
  }
  function draw() {
    if (t < T_OPEN - 0.15) { sky(); if (t > T_DECK - 0.55) deck(cl((t - T_DECK + 0.55) / 0.55), 0); if (t > T_DECK - 0.35) body(mix(128, 160, cl((t - T_DECK + 0.35) / 0.6)) + Math.sin(t * 4.2) * 9 * cl((T_OPEN - 0.15 - t) / 0.5), 88 + Math.sin(t * 6.1) * 3, 2.2, 0.5 + t * 4.4); if (t > T_DECK + 0.1) open(); }
    else { open(); const k = cl((t - T_OPEN + 0.15) / (T_END - T_OPEN + 0.15)); const [OX, OY, s1] = ground(k), c = 1 - cl((t - T_OPEN + 0.15) / 0.6), u = cl((k - 0.66) / 0.34); if (c > 0) deck(c, 1 - c + 0.05); body(OX + Math.sin(t * 5) * 4 * (1 - k), OY - 6 * (1 - k), mix(mix(2.4, 2.1, k), s1, u * u), 0.5 + t * 4.4); }
  }
  sfx?.('wave', { vol: 0.8, rate: 1.5 }); setTimeout(() => { if (!done) sfx?.('wave', { vol: 0.9, rate: 1.9 }); }, 1300);
  requestAnimationFrame(frame);
  return { end, seek: (v) => { t = v; dist = v * 480; draw(); } };
}

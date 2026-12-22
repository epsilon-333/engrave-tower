// 몬스터가 땅을 벌리고 나타나는 자국 (2026-12-22): 구역마다 색 · 장면 아홉 장을 한 번 그려 두고 다시 쓴다
// 색: [속, 속빛, 벌어진 벽, 테, 밝은 테]
const ZONE = [
  ['#0c0a08', '#2c4a2c', '#3a2c1e', '#6a5436', '#9a8252'], ['#080c0a', '#3c6a30', '#28301e', '#4e5a34', '#86985a'], ['#180806', '#e0601c', '#3a201a', '#5c3c34', '#94705c'],
  ['#0c1834', '#4c9cd0', '#34507c', '#a4c4dc', '#f0faff'], ['#08060e', '#7a4cc0', '#2a2430', '#4e4654', '#847a88'], ['#4c6c9c', '#a4c8ec', '#90acd0', '#d4e4f4', '#ffffff'],
  ['#0a080e', '#a05ce8', '#2c2834', '#544e60', '#948ca4'], ['#04141e', '#2ca4b4', '#143c4c', '#3c7c84', '#9cd8d0'], ['#1c100a', '#c87828', '#6a4626', '#b88a4c', '#f0d494'], ['#04030c', '#8c6cf4', '#1c1838', '#443c70', '#a89cdc'],
];
export const riftPal = (w) => ZONE[w?.tower?.f ? Math.min(9, Math.floor((w.tower.f - 1) / 10)) : 0];
const C = new Map(), W = 48, H = 28, N = 9, h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
function frame(P, seed, f) {
  const key = P[1] + seed + '|' + f; let c = C.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), u = f / (N - 1);
  const open = u < 0.3 ? (u / 0.3) ** 0.6 : u < 0.55 ? 1 : Math.max(0, 1 - (u - 0.55) / 0.45); // 확 벌어졌다 스르르 아문다
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - W / 2, dy = (y + 0.5 - H / 2) / 0.5, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), n = h2(x + seed * 9, y);
    const m = 6 + (seed % 2), v = (a / (Math.PI * 2) + 1 + 0.035 * Math.sin(a * 3 + seed * 2)) * m + 0.5, ray = 1 - Math.abs(v % 1 - 0.5) * 2, len = 0.35 + 0.65 * h2(Math.floor(v) % m, seed + 3); // 고르지 않게 찢어진 틈
    const R = (9.5 + 10 * len * ray ** 1.7 + 0.9 * Math.sin(a * 9 + seed * 2)) * open; let q = null;
    if (R > 1.5 && d < R) { const k = R - d; q = dy < -1 && k < 3 ? P[2] : d < R * 0.45 ? (n < 0.55 * open ? P[1] : P[0]) : P[0]; if (k < 1) q = P[2]; }
    else if (d < R + 2.6 * open + n * 1.6 && open > 0.12) q = dy < 0 ? P[3] : n > 0.5 ? P[4] : P[3];
    else if (u > 0.5 && d < 9 + 11 * ray ** 3 && Math.abs(ray - 1) < 0.13 && n > (u - 0.5) * 1.9) q = P[2]; // 남는 금
    if (q) { g.fillStyle = q; g.fillRect(x, y, 1, 1); }
  }
  if (C.size > 200) C.clear(); C.set(key, c); return c;
}
export function drawRift(g, f) { g.drawImage(frame(f.pal, f.seed, Math.min(N - 1, Math.floor((1 - f.t / f.max) * N))), Math.round(f.x) - W / 2, Math.round(f.y) - H / 2); }

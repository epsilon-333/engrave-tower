// 입체 채찍 (2026-12-23 사용자: 「채찍 모션 다 3d로」): 점마다 땅 자리(x · y)와 높이 z가 있는 줄을 둥근 마디로 빛을 셈해 1:1 도트로 찍는다
// 색 · 굵기 · 마디 간격은 몸째 찍은 후려치기(tools/boss_whiplash.py)와 같다 · 땅 그림자는 줄의 높이를 따라 옅어지고 · 사람 · 보스 앞뒤로 잘라 그린다
import { R, TAU, spr } from './fxkit.js';
const CH = ['#240c1a', '#541a26', '#8c3028', '#c85c30', '#f4a04c'], DK = ['#0e0a14', '#1c1622', '#302634', '#4c3e4a', '#705c60'], SAND = ['#3c241c', '#7c5030', '#b07c44', '#d8a860', '#f4d890'], OUT = '#0c070e';
export const ss = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
export const mix = (a, b, t) => a + (b - a) * t;
const pal = (o) => (o.sand ? SAND : CH);
// 줄 하나 → 칸 목록: [x, y, 색, 땅 y]
function raster(P, o) {
  const M = new Map(), K = o.skin, C0 = pal(o), sh = new Map(); let C = C0, al = 0; /* skin: 구슬 · 천 (C 번갈아 쓰는 색 · len 한 알 길이 · r 굵기 · flat 고른 굵기 · end 끝에 다는 것) */ const set = (x, y, c, d, gy, a, h) => { const k = x * 4096 + y, q = M.get(k); if (!q || (Math.abs(q[5] - a) < 6 ? d < q[3] : h >= q[6])) M.set(k, [x, y, c, d, gy, a, h]); }; // 이웃 마디끼리는 가까운 쪽 · 겹쳐 지나가면 앞에 있는 쪽
  let tot = 0; for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i][2] - P[i - 1][1] + P[i - 1][2]); if (tot < 5) return null;
  for (let i = 1; i < P.length; i++) {
    const A = P[i - 1], B = P[i], L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - B[2] - A[1] + A[2]) / 0.6));
    for (let j = 0; j < n; j++) {
      const t = j / n, X = mix(A[0], B[0], t), G = mix(A[1], B[1], t), z = mix(A[2], B[2], t), Z = Math.max(0, z), v = (i - 1 + t) / (P.length - 1), a = al + L * t, b = K ? (a / K.len) % 1 : 0, jt = K ? b < (K.flat ? 0.1 : 0.12) : Math.sin(a * 1.37) > 0.55, r = K ? K.r * (K.flat ? 1 : 0.66 + 0.5 * Math.sin(Math.PI * b)) : (2.25 - 0.75 * v) * (jt ? 0.9 : 1.06), Y = G - Z; if (K) C = K.C[Math.floor(a / K.len) % K.C.length];
      if (z < 0) continue; // 땅속에 있는 몫
      const x0 = R(X), y0 = R(Y), q = Math.ceil(r); for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const ex = x0 + dx - X, ey = y0 + dy - Y, d = Math.hypot(ex, ey); if (d > r) continue; const s = (-0.86 * ey - 0.4 * ex) / r; let c = s > 0.75 ? 4 : s > 0.3 ? 3 : s < -0.4 ? 1 : 2; if (jt) c = 0; set(x0 + dx, y0 + dy, (a < 6 && !o.sand && !o.noGrip ? DK : C)[c], d, v < 0.1 && o.front ? 1e6 : G, a, G); }
      const sx = R(X), sy = R(G + 1), w = Math.max(0, 2.2 - Z / 40); for (let dx = -R(w); dx <= R(w); dx++) for (let dy = 0; dy <= (w > 1.2 ? 1 : 0); dy++) sh.set((sx + dx) * 4096 + sy + dy, [sx + dx, sy + dy]);
    }
    al += L;
  }
  for (const q of [...M.values()]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (q[0] + dx) * 4096 + q[1] + dy; if (!M.has(k)) M.set(k, [q[0] + dx, q[1] + dy, OUT, -1e9, q[4]]); }
  const e = P[P.length - 1], b = P[P.length - 4]; return { px: [...M.values()], sh: [...sh.values()], tip: o.tip === false ? null : [e[0], e[1] - e[2], R(Math.atan2(e[1] - e[2] - b[1] + b[2], e[0] - b[0]) / TAU * 16), e[1]] };
}
// 앞뒤로 자른 한 조각을 그린다 (lo < 땅 y <= hi)
function paint(g, Q, o, lo, hi) {
  if (!Q) return; const B = {}; for (const q of Q.px) if (q[4] > lo && q[4] <= hi) (B[q[2]] ||= []).push(q); g.globalAlpha = o.a ?? 1;
  for (const c in B) { g.fillStyle = c; for (const q of B[c]) g.fillRect(q[0], q[1], 1, 1); }
  g.globalAlpha = 1; if (Q.tip && Q.tip[3] > lo && Q.tip[3] <= hi) if (o.skin) o.skin.end?.(g, Q.tip, o); else spr(g, 'fw_stg', Q.tip[2], Q.tip[0], Q.tip[1], 14, 14, { a: o.a ?? 1, tint: o.sand ? 'grayscale(1) sepia(1) saturate(1.4) brightness(1.1)' : '' });
}
// 그릴 거리마다 한 장면에 한 번만 셈한다: get() → [{ P, …옵션 }] · 줄에 세울 조각을 list에 넣는다
export function ropeSort(r, w, f, get, list) {
  const L = get(); if (!L?.length) return; const S = L.map((o) => [raster(o.P, o), o]).filter((q) => q[0]); if (!S.length) return;
  const cut = [...new Set([...w.enemies.filter((e) => (e.def?.ownKit === 'whp' || e.def?.ownKit === 'pha') && !e.dead && !e.kGone).map((e) => e.y), w.player.y])].sort((a, b) => a - b), g = r.g;
  list.push({ y: -1e8, kf: () => { g.fillStyle = '#1a0c10'; g.globalAlpha = 0.36; for (const [Q, o] of S) if (o.shadow !== false) for (const q of Q.sh) g.fillRect(q[0], q[1], 1, 1); g.globalAlpha = 1; } });
  let lo = -1e9; for (let i = 0; i <= cut.length; i++) { const a = lo, hi = i < cut.length ? cut[i] : 1e9; list.push({ y: i ? cut[i - 1] + 0.5 : cut[0] - 1, kf: () => { for (const [Q, o] of S) paint(g, Q, o, a, hi); } }); lo = hi; }
}
// ── 채찍이 움직이는 길 (H: 손 [x, 땅 y, 높이] · T: 닿는 자리 [x, y]) ──
const N = 44, line = (f) => Array.from({ length: N + 1 }, (_, i) => f(i / N));
// 위로 말린 채찍이 밑동부터 풀리며 땅을 친다 (q 0 → 1)
export function fling(H, T, q) { const D = Math.hypot(T[0] - H[0], T[1] - H[1]) || 1, c = (T[0] - H[0]) / D, s = (T[1] - H[1]) / D; let a = 0, z = 0; const st = D / N; return line((v) => { const ph = 2.5 * (1 - ss(q * 1.75 - v * 0.75)); if (v) { a += Math.cos(ph) * st; z += Math.sin(ph) * st * (0.75 + 0.25 * q); } return [H[0] + c * a, H[1] + s * a, Math.max(1.6, H[2] * (1 - ss(v * 1.5)) * mix(1, 1 - v, q) + z)]; }); }
// 땅에 누운 채찍이 뱀처럼 끌려 돌아온다 (b 0 → 1)
export function drag(H, T, b, t = 0) { const D = Math.hypot(T[0] - H[0], T[1] - H[1]) || 1, c = (T[0] - H[0]) / D, s = (T[1] - H[1]) / D, m = 1 - 0.86 * ss(b); return line((v) => { const w = Math.sin(v * 10 - t * 16) * (1.2 + 9 * Math.sin(Math.PI * Math.min(1, b))) * Math.sin(Math.PI * Math.min(1, v * 1.1)), a = D * m * v; return [H[0] + c * a - s * w, H[1] + s * a + c * w * 0.62, 1.6 + H[2] * (1 - Math.min(1, v * 1.7)) ** 1.5 + 9 * b * v * (1 - v)]; }); }
// 팽팽하게 당긴 줄
export const taut = (H, T, tz = 0, j = 0, t = 0, sag = 0) => line((v) => { const w = Math.sin(v * Math.PI * 3 + t * 60) * j * Math.sin(Math.PI * v); return [mix(H[0], T[0], v), mix(H[1], T[1], v), Math.max(1.6, mix(H[2], tz, v) + w - sag * Math.sin(Math.PI * v))]; });
// 끝이 먼저 가고 몸이 늦게 따라온다 (tip(t) → [x, y, z])
export const trail = (H, tip, t, lag = 0.09) => line((v) => { const q = tip(t - (1 - v) * lag), m = v ** 0.85; return [mix(H[0], q[0], m), mix(H[1], q[1], m), Math.max(1.6, mix(H[2], q[2], ss(v * 1.4)))]; });
export { line };

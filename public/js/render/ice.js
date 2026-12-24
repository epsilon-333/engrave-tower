// 얼음판 (w.frostIce · sim/ice.js): 눈사람 · 얼음 여왕이 얼린 바닥 — 밟으면 미끄러진다
// 겹쳐도 한 장으로 이어진다: 테두리를 모두 먼저 깔고 속을 나중에 덮는다 · 속의 결은 세계 자리에 붙어 있다 (판마다 다시 시작하지 않는다)
import { R, hs, pixels, px, TAU } from './fxkit.js';
import { sfx } from '../audio.js';
const C = ['#16305c', '#3a78b4', '#62a4da', '#8ec8f0', '#c4e8fc', '#ffffff'], T = 128;
// 이어 붙는 결 한 장 (128칸마다 되풀이): 넓은 음영 · 비스듬한 빛 줄 · 실금 · 공기 방울
let TEX = null;
const lat = (x, y, s, k) => { const n = T / s, X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, H = (a, b) => hs(((a % n) + n) % n * 3.1 + ((b % n) + n) % n * 17.3, k), u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; };
function tex() {
  if (TEX) return TEX; TEX = new Uint8Array(T * T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const a = lat(x, y, 32, 1) * 0.65 + lat(x, y, 16, 2) * 0.35, b = lat(x, y, 16, 5), c = lat(x, y, 32, 7), g = ((x + y * 2 + a * 26) % 64 + 64) % 64; // 빛 줄: 64칸마다 비스듬히
    let q = a > 0.56 ? 3 : 2; if (g < 3 && b > 0.42) q = 5; else if (g > 5 && g < 7 && b > 0.5) q = 4; if (Math.abs(b - 0.5) < 0.012 && c > 0.52) q = 4; if (Math.abs(c - 0.47) < 0.008 && b < 0.6) q = 1; if (hs(x * 3.7 + 1, y * 1.9) > 0.996) q = 5;
    TEX[y * T + x] = q;
  }
  return TEX;
}
// 판 하나의 두 겹: [테두리, 속] · k = 다 자란 크기의 몇 배 (0.25씩 자라고 · 녹을 때도 가장자리부터)
function sheet(o, q) {
  const r = Math.max(4, o.r * q / 8), W = R(r * 2) + 6, H = R(r * 2 / 1.3) + 6, X0 = R(o.x - W / 2), Y0 = R(o.y - H / 2), sd = (o.x * 7 + o.y * 13) | 0, t = tex(), n = 24;
  const lim = Array.from({ length: n + 1 }, (_, i) => 0.9 + 0.12 * hs(i % n, sd)), key = `ice${sd}_${R(o.r)}_${q}`;
  const at = (x, y) => { const dx = (x + 0.5 - W / 2) / r, dy = (y + 0.5 - H / 2) * 1.3 / r, a = (Math.atan2(dy, dx) / 6.2832 + 1) % 1 * n, i = Math.floor(a), f = a - i; return Math.hypot(dx, dy) / (lim[i] * (1 - f) + lim[i + 1] * f); }, e = 2.6 / r;
  return [pixels(key + 'a', W, H, (x, y) => { const d = at(x, y); if (d > 1 || d < 1 - e * 1.6) return null; return [y < H / 2 && d > 1 - e * 0.9 ? C[5] : d > 1 - e * 0.55 ? C[0] : C[4], 1]; }),
    pixels(key + 'b', W, H, (x, y) => { const d = at(x, y); if (d > 1 - e) return null; const c = t[((Y0 + y) & 127) * T + ((X0 + x) & 127)]; return [C[c], 1]; }), X0, Y0];
}
export function drawIce(g, w, cx, cy, vw, vh) {
  const L = w.frostIce; if (!L?.length) return; const S = [];
  for (const o of L) { if (o.x + o.r < cx - 8 || o.x - o.r > cx + vw + 8 || o.y + o.r < cy - 8 || o.y - o.r > cy + vh + 8) continue; const el = o.max - o.t, q = Math.max(2, Math.min(8, Math.min(3 + Math.floor(el * 34), 2 + Math.ceil(o.t * 7)))); S.push((o.im ||= {})[q] ||= sheet(o, q)); } // 확 번지고 · 끝에는 가장자리부터 녹는다
  for (const s of S) g.drawImage(s[0], s[2], s[3]); for (const s of S) g.drawImage(s[1], s[2], s[3]);
}
export const ICE_FX = {
  name: 'ice', pre: 'ice',
  fx: { chip: { d(r, g, w, f, k, u, dt) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 300 * dt; if (!f.z) { f.vx *= 0.7; f.vy *= 0.7; } const a = Math.min(1, k * 3), y = f.y - f.z; px(g, f.x, y, f.snow ? C[5] : C[4], a, f.q); if (f.q > 1) px(g, f.x + 1, y + 1, C[2], a); } } }, // 튀는 얼음 조각
  event(r, w, ev, add) {
    const bits = (n, sp, up, snow) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.6), d = snow ? 2 : ev.r * 0.8; add('chip', { x: ev.x + Math.cos(a) * d, y: ev.y + Math.sin(a) * d * 0.62, z: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.5 + Math.random() * 0.7), q: 1 + (i & 1), snow, max: 0.4 + Math.random() * 0.3 }); } };
    if (ev.t === 'iceNew') { if (ev.r > 24) { bits(R(ev.r / 5), 50, 90); sfx('crack', { vol: 0.5, rate: 1.4 }); } else if (Math.random() < 0.3) bits(1, 30, 60); return true; }
    if (ev.t === 'iceHop') { bits(3, 26, 40, true); return true; }
    return false;
  },
};

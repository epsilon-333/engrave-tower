// 흐르는 물 재료 (2026-12-24): 되풀이되는 잡음 한 판을 흘려 읽으며 칸마다 색을 정한다 — 보스마다 색과 모양은 제 파일에서 정한다 (고래 · 바다의 왕 · 해룡)
//   strip  = 한쪽으로 뻗는 띠 (물줄기 · 강 · 젖은 길)
//   relief = 높이가 있는 물 (물마루 · 이마로 미는 물결): 땅 칸마다 색과 높이를 받아 북쪽 줄부터 밀어 올려 그린다 → 앞줄이 뒷줄을 가리고 남쪽 낯이 선다
import { R, hs } from './fxkit.js';
const TW = 128, TH = 64; let TX = null;
const lat = (i, j, k, nx, ny) => hs((((i % nx) + nx) % nx) * 5.3 + (((j % ny) + ny) % ny) * 19.7, k);
const vn = (x, y, sx, sy, k) => { const X = x / sx, Y = y / sy, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), nx = TW / sx, ny = TH / sy; return (lat(i, j, k, nx, ny) * (1 - u) + lat(i + 1, j, k, nx, ny) * u) * (1 - v) + (lat(i, j + 1, k, nx, ny) * (1 - u) + lat(i + 1, j + 1, k, nx, ny) * u) * v; };
const make = () => { TX = new Float32Array(TW * TH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) TX[y * TW + x] = Math.max(0, Math.min(1, (vn(x, y, 16, 4, 1) * 0.52 + vn(x, y, 8, 2, 2) * 0.32 + vn(x, y, 4, 2, 3) * 0.16 - 0.5) * 1.5 + 0.5)); };
// 물결 0~1: 앞의 값은 결을 따라 길고(16칸) 뒤의 값은 짧다(4칸)
export const N = (u, v) => { if (!TX) make(); return TX[((Math.floor(v) & 63) << 7) | (Math.floor(u) & 127)]; };
const C32 = {};
export const ink = (h, a = 1) => (C32[h + a] ??= ((Math.round(a * 255) << 24) | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0);
const PADS = new Map();
// 같은 것을 장면마다 다시 셈하지 않는다 (2026-12-25 렉): 한 장면 건너 한 번만 셈하고 그 사이엔 먼저 셈한 그림을 그대로 낸다 (초당 30장)
//   한 장면에 두 번 쓰인 열쇠(같은 이름을 나눠 쓰는 두 물건)는 언제나 새로 셈한다
let FR = 0; export const waterTick = () => { FR++; };
const kept = (key) => { const P = PADS.get(key); if (!P) return null; if (P.fr === FR) { P.sh = FR; return null; } return P.res && FR - P.fr === 1 && !(FR - P.sh < 40) ? P.res : null; };
const hold = (P, res) => { P.fr = FR; P.res = res; res.P = P; return res; };
function pad(key, w, h) {
  let P = PADS.get(key); const sh = P?.sh ?? -99; if (!P || P.im.width < w || P.im.height < h) { const im = document.createElement('canvas'); im.width = Math.max(8, w, P?.im.width || 0); im.height = Math.max(8, h, P?.im.height || 0); const g = im.getContext('2d', { willReadFrequently: true }), D = g.createImageData(im.width, im.height); P = { im, g, D, B: new Uint32Array(D.data.buffer) }; if (PADS.size > 72) PADS.delete(PADS.keys().next().value); PADS.set(key, P); }
  P.sh = sh; P.res = null; P.B.fill(0); return P;
}
// (0,0)에서 a 쪽으로 길이 L · 반너비 H 의 띠를 그린다 — f(앞으로 간 거리, 옆으로 벗어난 거리, x, y) → 색 · more 는 아래 · 오른쪽으로 더 비워 둘 자리(폭포)
export function strip(key, a, L, H, f, more = 0) {
  const old = kept(key); if (old) return old; if (!(L > 0)) L = 1; const c = Math.cos(a), s = Math.sin(a), ax = Math.abs(s) * H, ay = Math.abs(c) * H, X0 = Math.floor(Math.min(0, c * L) - ax) - 2 - (c < 0 ? more : 0), X1 = Math.ceil(Math.max(0, c * L) + ax) + 2, Y0 = Math.floor(Math.min(0, s * L) - ay) - 2, Y1 = Math.ceil(Math.max(0, s * L) + ay) + 2, w = X1 - X0 + (c < 0 ? 0 : more), h = Y1 - Y0 + more, P = pad(key, w, h), B = P.B, WW = P.im.width;
  for (let j = 0; j <= Y1 - Y0; j++) { const y = j + Y0; let lo = X0, hi = X1; if (Math.abs(s) > 1e-3) { const p = (y * c - H) / s, q = (y * c + H) / s; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); } else if (Math.abs(y) > H) continue; if (Math.abs(c) > 1e-3) { const p = -y * s / c, q = (L - y * s) / c; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); } else if (y * s < 0 || y * s > L) continue;
    for (let x = Math.ceil(lo); x <= hi; x++) { const k = f(x * c + y * s, -x * s + y * c, x, y); if (k) B[j * WW + x - X0] = k; } }
  return hold(P, { im: P.im, x: X0, y: Y0, w, h, put(x, y, k) { if (this.ok) return; const i = Math.floor(x) - X0, j = Math.floor(y) - Y0; if (i >= 0 && j >= 0 && i < WW && j < P.im.height) B[j * WW + i] = k; }, done() { if (this.ok) return this; this.ok = true; P.g.putImageData(P.D, 0, 0, 0, 0, w, h); return this; } });
}
// (0,0) 둘레의 땅을 거리와 각으로 훑는다: a 쪽을 가운데로 양옆 half 만큼 — f(땅 거리, a 에서 벗어난 각, x, y) → 색 (거리 · 각은 한 번 셈한 표에서 읽는다)
//   표는 둘: 132칸까지 · 260칸까지 (가면의 시선처럼 넓은 것)
const PT = {}; const ptab = (PR) => { let T = PT[PR]; if (T) return T; const PW = PR * 2 + 1, PH = R(PR * 0.62) * 2 + 1, PD = new Float32Array(PW * PH), PA = new Float32Array(PW * PH); for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const x = i - PR, y = (j - (PH >> 1)) / 0.62; PD[j * PW + i] = Math.hypot(x, y); PA[j * PW + i] = Math.atan2(y, x); } return (PT[PR] = { PR, PW, PH, PD, PA }); };
export const polarWarm = () => { ptab(260); };
export function polar(key, r, a, half, f, big = 0) {
  const old = kept(key); if (old) return old; const { PR, PW, PH, PD, PA } = ptab(big && r > 132 ? 260 : 132); r = Math.min(PR, r);
  a = Math.atan2(Math.sin(a), Math.cos(a)); const ry = Math.floor(r * 0.62), rx = Math.floor(r), P = pad(key, rx * 2 + 1, ry * 2 + 1), B = P.B, WW = P.im.width, all = half >= Math.PI;
  let x0 = -rx, x1 = rx, y0 = -ry, y1 = ry; if (half < 1.5) { x0 = x1 = y0 = y1 = 0; for (const t of [a - half, a + half, -Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI]) { let d = t - a; d -= 6.283185307179586 * Math.round(d / 6.283185307179586); if (Math.abs(d) > half + 1e-6) continue; const X = Math.cos(t) * r, Y = Math.sin(t) * r * 0.62; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } x0 = Math.max(-rx, Math.floor(x0) - 1); x1 = Math.min(rx, Math.ceil(x1) + 1); y0 = Math.max(-ry, Math.floor(y0) - 1); y1 = Math.min(ry, Math.ceil(y1) + 1); } // 부채꼴이 닿는 네모만 훑는다
  for (let y = y0; y <= y1; y++) { const m = Math.floor(Math.sqrt(Math.max(0, r * r - (y / 0.62) ** 2))), q = (y + (PH >> 1)) * PW + PR, o = (y + ry) * WW + rx; for (let x = Math.max(x0, -m), I = Math.min(x1, m); x <= I; x++) { let t = PA[q + x] - a; if (t > Math.PI) t -= Math.PI * 2; else if (t < -Math.PI) t += Math.PI * 2; if (!all && (t > half || t < -half)) continue; const c = f(PD[q + x], t, x, y); if (c) B[o + x] = c; } }
  return hold(P, { im: P.im, x: -rx, y: -ry, w: rx * 2 + 1, h: ry * 2 + 1, done() { if (this.ok) return this; this.ok = true; P.g.putImageData(P.D, 0, 0, 0, 0, rx * 2 + 1, ry * 2 + 1); return this; } });
}
export const lay = (g, S, x, y, al = 1) => { if (!S.ok) S.done(); g.globalAlpha = al; g.drawImage(S.im, 0, 0, S.w, S.h, R(x) + S.x, R(y) + S.y, S.w, S.h); g.globalAlpha = 1; };
// 땅 칸 x0~x0+w · y0~y0+h 를 북쪽부터 훑는다: f(x, y, O) → 색 (높이는 O.z 에) · face(x, 꼭대기에서 내려온 칸, 낯의 높이) → 남쪽으로 뚝 떨어지는 낯의 색 · span(y) → [[왼, 오], …] 로 훑을 칸을 줄인다
export function relief(key, x0, y0, w, h, top, f, face, span) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); w = Math.ceil(w); h = Math.ceil(h); if (!(w > 0 && h > 0)) return null; const old = kept(key); if (old) return old; const P = pad(key, w, h + top + 1), B = P.B, WW = P.im.width, last = new Int16Array(w).fill(-1), O = { z: 0 }, all = [[x0, x0 + w - 1]];
  for (let j = 0; j < h; j++) for (const [a, b] of span ? span(j + y0) : all) for (let i = Math.max(0, Math.ceil(a) - x0), I = Math.min(w - 1, Math.floor(b) - x0); i <= I; i++) { O.z = 0; const c = f(i + x0, j + y0, O); if (!c) { last[i] = -1; continue; } const Y = Math.max(0, j + top - R(O.z)), q = last[i]; if (q >= 0 && Y > q + 1) { const n = Y - q - 1; for (let k = 1; k <= n; k++) B[(q + k) * WW + i] = face && n > 7 ? face(i + x0, k, n) : c; } B[Y * WW + i] = c; last[i] = Y; }
  return hold(P, { im: P.im, x: x0, y: y0 - top, w, h: h + top + 1, done() { if (this.ok) return this; this.ok = true; P.g.putImageData(P.D, 0, 0, 0, 0, w, h + top + 1); return this; } });
}

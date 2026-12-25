// 도트 입자: 불꽃 혀 · 연기 · 먼지 덩이 · 반짝이 빛을 손으로 찍은 듯한 작은 도트 그림으로 만든다.
// 크기 · 색 · 모양마다 한 번만 그려 두고 다시 쓴다 (네모 · 동그라미 입자 대신).
import { late } from './late.js';
const cache = new Map();
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgbOf = (hex) => { const n = parseInt(String(hex || '#ffffff').slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const shade = ([r, g, b], k) => [Math.max(0, Math.min(255, r + k)), Math.max(0, Math.min(255, g + k)), Math.max(0, Math.min(255, b + k))];
const H = (a, b, c = 0) => { let h = (Math.imul(a + 7, 374761393) + Math.imul(b + 3, 668265263) + Math.imul(c + 1, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function paint(w, h, fn) { // fn(x, y) → [r,g,b,a] 또는 null
  const c = canvasOf(w, h), g = c.getContext('2d');
  return late(c, function* () { // 한 장면에 몰아 굽지 않는다 (late.js)
    const img = g.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) { const p = fn(x, y); if (!p) continue; const i = (y * w + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] ?? 255; } if ((y & 7) === 7) yield; }
    g.putImageData(img, 0, 0);
  });
}

// 불꽃 혀: 둥근 밑동 · 위로 갈라지는 끝 · 가운데가 가장 밝다. heat 0(희게 뜨거움) ~ 3(식어서 연기)
const FLAME = [
  ['#fff6d0', '#ffd040', '#ff8a1a', '#e0401a'],
  ['#ffe080', '#ffa030', '#f0601a', '#b8301a'],
  ['#ff9a30', '#e8501a', '#b8301a', '#6a2a1e'],
  ['#7a6a66', '#62544f', '#4e4240', '#3a3030'],
].map((row) => row.map(rgbOf));
// 보라 불 (가면 족장의 불덩이 · 제물): 흰 보라 → 연보라 → 보라 → 짙은 자주, 식으면 검보라 연기
const FLAME_VOID = [
  ['#fbeaff', '#e2a8ff', '#b56cff', '#7a34d0'],
  ['#e8b8ff', '#c27cff', '#8e44e0', '#5a2496'],
  ['#b06aff', '#7a34d0', '#5a2496', '#341a52'],
  ['#4a3a5a', '#3c2e4c', '#30263e', '#241c30'],
].map((row) => row.map(rgbOf));
export function flameSprite(R, frame, heat, hue, max = 8) { // max: 큰 불덩이(마도서 평타)만 더 크게
  R = Math.max(1, Math.min(max, R | 0)); frame &= 3; heat = Math.max(0, Math.min(3, heat | 0));
  const key = `f${R}|${frame}|${heat}|${hue || ''}`;
  let c = cache.get(key);
  if (c) return c;
  const w = R * 2 + 1, h = Math.round(R * 2.7) + 2, cx = R + 0.5, cy = h - R - 0.5, tip = 1.5 + 0.35 * H(frame, R, 1);
  const pal = (hue === 'void' ? FLAME_VOID : FLAME)[heat];
  c = paint(w, h, (x, y) => {
    const dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - cy) / R;
    const sway = Math.sin(dy * 2.4 + frame * 1.7) * 0.22 * Math.max(0, -dy);
    let inside;
    if (dy >= 0) inside = dx * dx + dy * dy <= 1.02;
    else { const half = (1 - Math.pow(-dy / tip, 1.15)) * (1 - 0.18 * H(y, frame, 2)); inside = Math.abs(dx - sway) <= half; }
    if (!inside) return null;
    const d = Math.hypot(dx - sway * 0.6, (dy - 0.15) * 0.75);
    const z = d < 0.32 ? 0 : d < 0.58 ? 1 : d < 0.84 ? 2 : 3;
    return pal[R <= 1 ? Math.min(3, z + 1) : z];
  });
  cache.set(key, c);
  return c;
}
// 연기 · 먼지 덩이: 서너 개의 둥근 덩이가 뭉친 울퉁불퉁한 구름. 위 왼쪽은 밝고 아래 오른쪽은 그늘
export function puffSprite(R, hex, v = 0) {
  R = Math.max(1, Math.min(14, R | 0)); v &= 3;
  const key = `p${R}|${hex}|${v}`;
  let c = cache.get(key);
  if (c) return c;
  const base = rgbOf(hex), hi = shade(base, 30), lo = shade(base, -28);
  const lobes = [[0, 0, 1], [-0.55 - 0.1 * H(v, 1), 0.2, 0.7], [0.55 + 0.1 * H(v, 2), 0.25, 0.68], [0.12 - 0.2 * H(v, 3), -0.45, 0.62]];
  const w = Math.ceil(R * 3.4) + 2, h = Math.ceil(R * 2.6) + 2, ox = w / 2, oy = h / 2 + R * 0.12;
  const inAny = (px, py) => lobes.some(([lx, ly, lr]) => (px - lx) ** 2 + (py - ly) ** 2 <= lr * lr);
  c = paint(w, h, (x, y) => {
    const px = (x + 0.5 - ox) / R, py = (y + 0.5 - oy) / R;
    if (R === 1) { if (Math.abs(px) + Math.abs(py) > 1.1) return null; return base; }
    if (!inAny(px, py)) return null;
    const e = 1 / R; // 한 칸
    const lit = !inAny(px - e, py - e), dark = !inAny(px + e, py + e);
    return lit ? hi : dark ? lo : base;
  });
  cache.set(key, c);
  return c;
}
// 반짝이: 밝은 심 + 십자 빛살 (작은 것은 + 모양, 큰 것은 마름모 심에 긴 빛살)
export function sparkSprite(size, hex) {
  size = Math.max(1, Math.min(3, size | 0));
  const key = `s${size}|${hex}`;
  let c = cache.get(key);
  if (c) return c;
  const col = rgbOf(hex), core = shade(col, 90).map((v, i) => Math.round((v + 255) / 2));
  const S = size * 2 + 3, m = (S - 1) / 2;
  c = paint(S, S, (x, y) => {
    const dx = Math.abs(x - m), dy = Math.abs(y - m);
    if (dx + dy <= size - 1) return [...core, 255];
    if ((dx === 0 || dy === 0) && dx + dy <= size + 1) return [...col, dx + dy === size + 1 ? 110 : 200];
    if (size >= 2 && dx === 1 && dy === 1) return [...col, 90];
    return null;
  });
  cache.set(key, c);
  return c;
}
// 발 먼지: 처음엔 뭉친 흙 몇 칸 → 퍼지며 → 듬성듬성 흩어진다 (단계 3개, 같은 모양이 커지기만 해서 깜빡이지 않는다)
export function dustSprite(stage, hex, v = 0) {
  stage = Math.max(0, Math.min(2, stage | 0)); v &= 3;
  const key = `d${stage}|${hex}|${v}`;
  let c = cache.get(key);
  if (c) return c;
  const base = rgbOf(hex), hi = shade(base, 26), lo = shade(base, -18);
  const rx = [1.6, 2.6, 3.4][stage], ry = [1.1, 1.6, 2][stage], keep = [1, 0.72, 0.4][stage];
  const w = Math.ceil(rx * 2) + 2, h = Math.ceil(ry * 2) + 2, cx = w / 2, cy = h / 2;
  c = paint(w, h, (x, y) => {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
    if (d > 1) return null;
    if (H(x, y, v + 11) > keep * (1.15 - d * 0.5)) return null; // 바깥으로 갈수록, 늦을수록 성기게
    return dy < -0.3 ? hi : dy > 0.4 ? lo : base;
  });
  cache.set(key, c);
  return c;
}
// 빛 번짐 디더링에 쓰는 4×4 바둑 문턱값 (0~1)
export const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));

// 불장판 (가면 족장 불길 시계바늘 · 2026-12-14 사용자: 불꽃 입자를 뿌리지 말고 그린 그림 하나로): 납작한 도트 땅불 + 그 위에 박힌 불혀들.
// 크기 · 장면 · 열기마다 한 번만 그려 둔다 · 그림판 가운데 아래가 장판 가운데(c.ox · c.oy)
export function fireFieldSprite(r, frame, heat, hue = 'void') {
  r = Math.max(8, Math.round(r / 2) * 2); frame &= 3; heat = Math.max(0, Math.min(3, heat | 0));
  const key = `ff${r}|${frame}|${heat}|${hue}`;
  let c = cache.get(key);
  if (c) return c;
  const ry = Math.round(r * 0.75), top = 12, w = r * 2 + 3, h = ry * 2 + top + 3, cx = r + 1, cy = ry + top + 1;
  const pal = (hue === 'void' ? FLAME_VOID : FLAME);
  const hot = pal[heat], cool = pal[Math.min(3, heat + 1)], ash = pal[3];
  const base = paint(w, h, (x, y) => {
    const dx = (x - cx) / r, dy = (y - cy) / ry, rawd = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx), edge = 1 - 0.07 * H(Math.round(a * 9), r, 5) - 0.04 * H(Math.round(a * 23), frame, 6); // 울퉁불퉁한 가장자리
    if (rawd > edge) return null;
    const d = rawd / edge, n = H(x, y, frame), b = BAYER4[y & 3][x & 3];
    if (d > 0.82) return b < 0.55 ? [...ash[1], 255] : null; // 그을린 가장자리 (바둑판으로 성겨진다)
    const crack = H(x >> 1, y >> 1, 9) > 0.86 || H((x + y) >> 2, (x - y) >> 2, 11) > 0.9; // 붉게 벌어진 틈
    if (crack) return [...(n > 0.5 ? hot[1] : hot[2]), 255];
    const k = d + (n - 0.5) * 0.25;
    return [...(k < 0.35 ? cool[1] : k < 0.6 ? cool[2] : b < 0.6 ? cool[3] : ash[2]), 255];
  });
  c = canvasOf(w, h); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0);
  const n = Math.max(6, Math.round((r * ry) / 70)), spots = [];
  for (let i = 0; i < n; i++) { const a = H(i, r, 21) * Math.PI * 2, d = Math.sqrt(H(i, r, 22)) * 0.85; spots.push([cx + Math.cos(a) * d * r, cy + Math.sin(a) * d * ry, i]); }
  spots.sort((p, q) => p[1] - q[1]); // 뒤(위)부터
  for (const [x, y, i] of spots) { const R = 2 + Math.round(H(i, 3, 23) * 2), f = flameSprite(R, frame + i, Math.min(3, heat + (H(i, 7, 24) > 0.7 ? 1 : 0)), hue); g.drawImage(f, Math.round(x - f.width / 2), Math.round(y - f.height + R)); }
  c.ox = cx; c.oy = cy; cache.set(key, c);
  return c;
}
// 늪의 파동 너울 (2026-12-14 사용자: 렉 · 새로 그려): 퍼지는 반지름마다 한 장 — 앞쪽 마루는 거품 · 뒤로 갈수록 짙은 늪물이 성겨진다
export function swampWaveSprite(rr, thick, cols) {
  rr = Math.max(6, Math.round(rr / 3) * 3); thick = Math.max(4, Math.round(thick / 2) * 2);
  const key = `sw${rr}|${thick}|${cols.join()}`;
  let c = cache.get(key);
  if (c) return c;
  const [ink, dark, mid, hi, glow] = cols.map(rgbOf), ry = 0.62, w = rr * 2 + 5, h = Math.ceil(rr * 2 * ry) + 9, cx = rr + 2, cy = Math.ceil(rr * ry) + 6;
  const I = ([r, g, b], a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0, GL = I(glow), HI = I(hi), MI = I(mid), DK = I(dark), I2 = I(ink, 230), I1 = I(ink, 200), far = rr * 1.066 + 2.1 + thick * 0.02, near = Math.max(0, rr * 0.934 - thick);
  c = canvasOf(w, h); const g = c.getContext('2d');
  late(c, function* () { const im = g.createImageData(w, h), B = new Uint32Array(im.data.buffer), J = []; for (let i = -95; i <= 95; i++) J.push(0.03 * (H(i, rr, 3) - 0.5));
    for (let y = 0; y < h; y++) { if ((y & 15) === 15) yield; const dy = (y - cy) / ry; for (let x = 0; x < w; x++) { const dx = x - cx, d = Math.sqrt(dx * dx + dy * dy); if (d > far || d < near) continue; const a = Math.atan2(dy, dx);
      const crest = rr * (1 + 0.05 * Math.sin(a * 7 + rr * 0.3) + J[Math.round(a * 30) + 95]); // 물결치는 마루
      const lift = d > crest - 3 && dy < 0 ? 2 : 0, t = (crest + lift - d) / thick; // 마루는 조금 솟아 보인다 (위쪽 반) · 0 = 마루 끝 · 1 = 뒤쪽 끝
      if (t < -0.02 || t > 1) continue; const b = BAYER4[y & 3][x & 3], o = y * w + x;
      if (t < 0.08) { const n = H(x, y, rr); B[o] = n > 0.75 ? GL : n > 0.35 ? HI : MI; } // 부서지는 거품
      else if (t < 0.2) B[o] = b < 0.3 ? HI : MI; else if (t < 0.45) B[o] = b < 0.25 ? MI : DK; else if (t < 0.75) B[o] = b < 0.75 - t * 0.6 ? DK : I2; else if (b < (1 - t) * 1.6) B[o] = I1; } } // 뒤로 갈수록 성겨진다
    g.putImageData(im, 0, 0); });
  c.ox = cx; c.oy = cy; cache.set(key, c);
  return c;
}

// ── 뿔 기사의 불 그림 (2026-12-14 사용자: 다양한 불꽃) — 크기 · 장면마다 한 번만 그려 둔다 ──
// 불기둥: 땅에서 솟는 굵은 불줄기 · 가운데는 희게 뜨겁고 가장자리는 붉게 흔들리며 · 꼭대기는 혀로 갈라진다 (그림판 가운데 아래가 밑동)
export function pillarSprite(h, frame) {
  h = Math.max(12, Math.round(h / 4) * 4); frame &= 3;
  const key = `pl${h}|${frame}`; let c = cache.get(key); if (c) return c;
  const W = 15, cx = 7, P = FLAME;
  c = paint(W, h, (x, y) => {
    const v = 1 - y / h; // 0 밑동 → 1 꼭대기
    const sway = Math.sin(y * 0.45 + frame * 1.6) * 1.2 * v;
    let half = 6.5 * (1 - v * 0.55) - (v > 0.7 ? (v - 0.7) * 14 * H(Math.round(y / 3), frame, 31) : 0);
    half -= H(y, frame, 32) * 1.2;
    const dx = Math.abs(x - cx - sway);
    if (dx > half || half < 0.5) return null;
    const z = dx / half, n = H(x, y + frame * 7, 33);
    const heat = v > 0.85 ? 2 : v > 0.6 ? 1 : 0;
    return [...P[heat][z < 0.28 + n * 0.1 ? 0 : z < 0.55 ? 1 : z < 0.82 ? 2 : 3], 255];
  });
  cache.set(key, c); return c;
}
// 불덩이: 희게 달아오른 속 · 노란 테 · 주황 껍질 · 가장자리마다 들쭉날쭉한 불혀 (위로 솟는 혀가 더 길다)
export function fireballSprite(R, frame) {
  R = Math.max(4, Math.min(24, R | 0)); frame &= 3;
  const key = `fb${R}|${frame}`; let c = cache.get(key); if (c) return c;
  const S = R * 2 + Math.ceil(R * 0.9) + 2, cx = S / 2, cy = S / 2 + R * 0.25, P = FLAME[0], P1 = FLAME[1];
  c = paint(S, S, (x, y) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) / R, a = Math.atan2(dy, dx);
    const up = Math.max(0, -Math.sin(a)); // 위쪽일수록 혀가 길다
    const tongue = 1 + (0.12 + 0.45 * up) * H(Math.round((a + Math.PI) * 5), frame, 41) + 0.08 * Math.sin(a * 7 + frame * 2);
    if (d > tongue) return null;
    const k = d / tongue, n = H(x, y, frame + 42) * 0.12;
    return [...(k < 0.32 + n ? P[0] : k < 0.55 + n ? P[1] : k < 0.78 ? P[2] : k < 0.92 ? P1[3] : FLAME[2][3]), 255];
  });
  c.ox = cx; c.oy = cy; cache.set(key, c); return c;
}
// 불꽃 회오리: 아래는 가늘고 위로 벌어지는 깔때기 · 비스듬한 띠가 돌며 올라간다 (그림판 가운데 아래가 발밑)
// 회오리 색 (불 말고): 밝은 결 → 가운데 → 그늘 → 바깥 테 · 네 줄 (불과 같은 꼴)
const TW = (a, b, c, d) => [[a, b, b, c], [b, b, c, d], [c, c, d, d], [d, d, d, d]].map((row) => row.map(rgbOf));
export const TWIST = {
  wind: TW('#ffffff', '#d8fff0', '#8ee8c8', '#3a9a80'), curse: TW('#f4d8ff', '#c27cff', '#7a34d0', '#3a1a5a'), shadow: TW('#c8b8e0', '#6a5a8a', '#3a2c52', '#1a1226'),
  poison: TW('#e8ffb0', '#9ee050', '#4a9a2a', '#1e4a18'), petal: TW('#fff0f8', '#ffb0d8', '#e060a0', '#6a2a4a'), water: TW('#f0fbff', '#9ad8ff', '#3a8ae0', '#163a7a'),
  holy: TW('#ffffff', '#fff2b0', '#f0c850', '#9a6a1a'), blood: TW('#ffd0d0', '#e05050', '#9a1a2a', '#4a0a14'), ice: TW('#ffffff', '#c8ecff', '#6ab0e8', '#24508a'),
  bolt: TW('#ffffff', '#fff8a0', '#a8a0ff', '#4a3a9a'), sand: TW('#fff4d0', '#e8c880', '#b08a40', '#5a4020'), ink: TW('#a0a0b8', '#4a4a62', '#26263a', '#0e0e18'),
};
export function tornadoSprite(h, frame, pal) { // 2026-12-22: 고른 줄무늬 원뿔 → 세 겹으로 감긴 불/바람 자락 · 끝이 바깥으로 풀려 나간다
  h = Math.max(16, Math.round(h / 4) * 4); frame &= 7;
  const key = `tn3${h}|${frame}|${pal || ''}`; let c = cache.get(key); if (c) return c;
  const W = Math.round(h * 0.95) | 1, cx = W / 2, P = TWIST[pal] || FLAME, T = Math.PI * 2, ph = frame / 8;
  const mid = (v) => cx + Math.sin(v * 5 + ph * T) * h * 0.035 * v, half = (v) => h * (0.05 + 0.3 * Math.pow(v, 1.35)) + 1.5;
  c = paint(W, h, (x, y) => {
    const v = 1 - (y + 0.5) / h, dx = x + 0.5 - mid(v), hw = half(v), u = dx / hw, au = Math.abs(u);
    if (au < 1) { // 앞면: 자락은 가운데가 처진 활 모양으로 감긴다
      const sag = Math.sqrt(1 - u * u) * hw * 0.34, vv = v + sag / h, n = nz(x + frame * 9, y * 2, 7, 21, 72);
      const s = (vv * 4.6 * (1.25 - v * 0.35) + u * 0.34 - ph + n * 0.35) % 1, q = s < 0 ? s + 1 : s, w = 0.52 + 0.2 * nz(y, 3, 9, 22, 0);
      if (v > 0.82 && nz(x, y, 4, 23, 0) < (v - 0.82) * 5) return null; // 꼭대기는 찢어진다
      if (q > w) { const z = nz(x + frame * 5, y * 1.6, 6, 24, 0) - au * 0.25; return [...P[2][au < 0.9 && z > 0.46 ? 1 : au < 0.9 && z > 0.24 ? 2 : 3], 255]; } // 자락 사이도 속이 차 있다 (비우면 띠가 따로 떠 보인다)
      const e = q / w, k = e < 0.16 ? 0 : e < 0.42 ? 1 : e < 0.74 ? 2 : 3, side = au > 0.86 ? 2 : au > 0.62 ? 1 : 0;
      return [...P[Math.min(2, side)][Math.min(3, k + (side === 2 ? 1 : 0))], 255];
    }
    const s = (v * 4.6 * (1.25 - v * 0.35) + Math.sign(u) * 0.34 - ph) % 1, q = s < 0 ? s + 1 : s; // 자락 끝이 몸 밖으로 풀린다
    if (q < 0.3 && au < 1 + (0.45 - q) * (0.5 + 0.5 * nz(y, 1, 5, 25, 0)) * (v > 0.12 ? 1 : 0.3)) return [...P[2][q < 0.12 ? 1 : 2], 255];
    return null;
  });
  cache.set(key, c); return c;
}
// 부드러운 잡음 (가로 px마다 되풀이 · 0이면 안 되풀이)
//   칸 하나의 네 모서리를 기억해 둔다 (값은 그대로 · 굽는 시간만 준다)
const NA = new Float64Array(2048).fill(NaN), NB = new Float64Array(2048), NC = new Float64Array(2048), NM = new Float64Array(2048), NV = new Float64Array(8192);
export const nz = (x, y, s, k, px) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), m = px ? Math.round(px / s) : 0, q = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k * 97 + m, 83492791), c = (q ^ (q >>> 13)) & 2047, o = c << 2;
  if (NA[c] !== i || NB[c] !== j || NC[c] !== k || NM[c] !== m) { const a = m ? ((i % m) + m) % m : i, b = m ? (((i + 1) % m) + m) % m : i + 1; NV[o] = H(a, j, k); NV[o + 1] = H(b, j, k); NV[o + 2] = H(a, j + 1, k); NV[o + 3] = H(b, j + 1, k); NA[c] = i; NB[c] = j; NC[c] = k; NM[c] = m; }
  return (NV[o] * (1 - u) + NV[o + 1] * u) * (1 - v) + (NV[o + 2] * (1 - u) + NV[o + 3] * u) * v; };
export const hot = (q, x, y) => { const d = q + (((x + y) & 1) - 0.5) * 0.05; return d > 0.8 ? FLAME[0][0] : d > 0.62 ? FLAME[0][1] : d > 0.44 ? FLAME[0][2] : d > 0.28 ? FLAME[1][2] : d > 0.15 ? FLAME[1][3] : d > 0.06 ? FLAME[2][3] : null; };
// 불숨 (용암 거북 브레스): 입(c.ox, c.oy)에서 +x로 뿜는 부채꼴 불길 한 장 · 여덟 장면이 이어진다 · 그릴 때 돌린다
export function fireConeSprite(len, arc, frame) {
  len = Math.max(32, Math.round(len / 32) * 32); frame &= 7; const key = `cone${len}|${arc.toFixed(2)}|${frame}`; let c = cache.get(key); if (c) return c;
  const hh = Math.ceil(Math.sin(Math.min(1.5, arc)) * len) + 8, w = len + 12, oy = hh;
  c = paint(w, hh * 2, (x, y) => {
    const X = x + 0.5 - 2, Y = y + 0.5 - oy, d = Math.hypot(X, Y), a = Math.atan2(Y, X), t = d / len; if (X < 0 || t > 1.05) return null;
    const flow = d - frame * 8, nA = nz(flow, a * 26 + 40, 16, 31, 64), nB = nz(flow, a * 48 + 90, 8, 32, 64), n = nA * 0.62 + nB * 0.38;
    const side = Math.abs(a) / (arc * (0.62 + 0.38 * Math.min(1, t * 3))), q = (1.12 - side * side * 0.75 - t * 0.52) * (0.42 + n * 0.86) - Math.max(0, t - 0.72) * 1.5 * (1 - nA) - Math.max(0, side - 0.8) * 0.9;
    const p = hot(q, x, y); return p && [...p, 255];
  });
  c.ox = 2; c.oy = oy; cache.set(key, c); return c;
}
// ── 큰 불 그림 한 장씩 (2026-12-14 사용자: 큰 스킬을 작은 불을 촘촘히 겹쳐 만들지 말 것) ──
// 띠 불: band(x, y) → 띠 안이면 0~1(가운데일수록 1) · 아니면 -1. 띠에서 (dx, dy) 쪽으로 불혀가 길이 T까지 솟는다 (혀마다 길이가 다르다)
function bandFire(w, h, band, dx, dy, T, frame) {
  return paint(w, h, (x, y) => {
    for (let k = 0; k <= T; k++) {
      const bx = Math.round(x - dx * k), by = Math.round(y - dy * k), d = band(bx, by);
      if (d < 0) continue;
      const lim = T * (0.3 + 0.7 * H(Math.round(bx / 3), Math.round(by / 3), frame + 61)), z = k / Math.max(1, lim);
      if (k > lim) return null;
      if (z > 0.55 && H(x, y, frame + 62) > 1.25 - z) return null; // 혀 끝은 갈라진다
      if (k === 0) return [...FLAME[0][d > 0.45 ? 0 : 1], 255];
      return [...(z < 0.22 ? FLAME[0][1] : z < 0.45 ? FLAME[0][2] : z < 0.7 ? FLAME[1][2] : FLAME[2][z < 0.88 ? 2 : 3]), 255];
    }
    return null;
  });
}
// 불 고리 (화염장막 · 힘 모으기): 납작한 고리 둘레에서 불혀가 위로 솟는다 · 가운데(c.ox, c.oy)가 고리 가운데
export function fireRingSprite(r, frame, T = 18) { // 2026-12-22: 매끈한 타원 띠 → 키가 제각각인 불혀가 둘러서서 탄다 · 군데군데 끊긴다
  r = Math.max(10, Math.round(r / 2) * 2); frame &= 3;
  const key = `fr2${r}|${frame}|${T}`; let c = cache.get(key); if (c) return c;
  const w = r * 2 + 16, cx = w / 2, cy = T + 6 + Math.ceil(r * 0.75), h = cy + Math.ceil(r * 0.75) + 8; c = canvasOf(w, h); const g = c.getContext('2d');
  const N = Math.round(r * 2.4), L = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, arcPx = a * r, per = Math.PI * 2 * r, m = nz(arcPx, 0, 15, 51, Math.round(per / 15) * 15), f = nz(arcPx + 3, frame * 7, 5, 52, 0), rr = r + (nz(arcPx, 9, 9, 53, 0) - 0.5) * 6; if (r < 45 && m < 0.24) continue; L.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75, T * (r < 45 ? Math.min(1, (m - 0.2) * 1.5) : 0.4 + 0.6 * m) * (0.35 + 0.75 * f), i]); }
  L.sort((p, q) => p[1] - q[1]); const col = (z) => { const q = z < 0.14 ? FLAME[0][1] : z < 0.4 ? FLAME[0][2] : z < 0.68 ? FLAME[1][2] : z < 0.88 ? FLAME[1][3] : FLAME[2][3]; return `rgb(${q[0]},${q[1]},${q[2]})`; };
  g.fillStyle = '#2a120c'; for (const [x, y, t, i] of L) if (H(i, 3, 54) > 0.3) g.fillRect(Math.round(x) - 2, Math.round(y), 4 + (i % 3), 2); // 그을린 땅
  for (const [x, y, t, i] of L) for (let k = 0; k < t; k++) { const z = k / t, wd = Math.max(1, Math.round(3.6 * (1 - z ** 1.4))), sw = Math.sin(k * 0.35 + frame * 1.57 + i * 0.4) * 1.6 * z; if (z > 0.7 && H(i, k, frame + 55) > 0.6) continue; g.fillStyle = col(z); g.fillRect(Math.round(x + sw - wd / 2), Math.round(y - k), wd, 1); }
  c.ox = cx; c.oy = cy; cache.set(key, c); return c;
}
// 불벽 부채꼴 (화염 파동 · 불꽃검기): +x 쪽을 보는 부채꼴 띠 · 불혀는 앞으로 · 그릴 때 돌린다 (c.ox, c.oy = 부채꼴 꼭짓점)
export function fireArcSprite(r, arc, frame, T = 18, thick = 6) { // 2026-12-22: 희고 매끈한 활 모양 띠 → 앞으로 넘실대는 불물결
  r = Math.max(8, r < 40 ? Math.round(r / 6) * 6 : Math.round(r / 14) * 14); frame &= 3;
  const key = `fa2${r}|${arc}|${frame}|${T}|${thick}`; let c = cache.get(key); if (c) return c;
  const half = Math.ceil((r + T) * Math.sin(Math.min(Math.PI / 2, arc / 2))) + 4, w = r + T + 4, oy = half, B = thick * 2.6;
  c = paint(w, half * 2, (x, y) => {
    const X = x + 0.5, Y = y + 0.5 - oy, d = Math.hypot(X, Y), a = Math.atan2(Y, X), e = (arc / 2 - Math.abs(a)) * r; if (e < 0 || d < r - B) return null;
    const s = a * r + 400, L = T * (0.35 + 0.85 * nz(s, frame * 4, 6, 71, 0)), k = d - r + 2, n = nz(s, d - frame * 5, 5, 72, 0) * 0.6 + nz(s, d - frame * 5, 2.5, 73, 0) * 0.4;
    const q = (k < 0 ? 0.92 + k / B * 0.95 : 0.92 * (1 - k / L)) * Math.min(1, 0.35 + e / 14) + (n - 0.5) * 0.7, p = hot(q, x, y); return p && [...p, 255];
  });
  c.ox = 0; c.oy = oy; cache.set(key, c); return c;
}
// 화염 분출: 가운데에서 사방으로 뻗는 굵은 불줄기 열여섯 (납작하게 · 가운데 c.ox, c.oy)
export function flareSprite(r, frame) { // 2026-12-22: 꽃잎처럼 고른 줄기 → 길이 · 굵기가 다른 불길이 터져 나간다
  r = Math.max(12, Math.round(r / 4) * 4); frame &= 3;
  const key = `fl2${r}|${frame}`; let c = cache.get(key); if (c) return c;
  const w = r * 2 + 8, h = Math.ceil(r * 1.5) + 8, cx = w / 2, cy = h / 2, P = Math.PI * 2;
  c = paint(w, h, (x, y) => {
    const X = x + 0.5 - cx, Y = (y + 0.5 - cy) / 0.72, d = Math.hypot(X, Y), t = d / r, a = Math.atan2(Y, X); if (t > 1.02) return null;
    const s = ((a / P) % 1 + 1) % 1 * 96, L = 0.42 + 0.62 * nz(s, 1, 6, 61, 96), n = nz(d - frame * 6, s * 1.6, 4, 62, 0) * 0.6 + nz(X, Y - frame * 3, 3, 63, 0) * 0.4, q = (1 - t / L) * 1.05 + (n - 0.5) * 0.85; const p = hot(q, x, y); return p && [...p, 255];
  });
  c.ox = cx; c.oy = cy; cache.set(key, c); return c;
}
// 불꼬리 (떨어지는 불덩이 · 폭염구 뒤): +x 쪽이 머리 · 뒤로 가늘어지며 흔들린다 · 그릴 때 돌린다 (c.ox, c.oy = 머리)
export function cometSprite(len, R, frame) {
  len = Math.max(12, Math.round(len / 4) * 4); frame &= 3;
  const key = `cm${len}|${R}|${frame}`; let c = cache.get(key); if (c) return c;
  const w = len + R + 2, h = R * 2 + 6, ox = len, oy = h / 2;
  c = paint(w, h, (x, y) => {
    const t = (ox - x) / len; if (t < 0 || t > 1) return null;
    const half = R * Math.pow(1 - t, 0.7) * (0.85 + 0.3 * H(Math.round(x / 3), frame, 81)), off = Math.sin(t * 9 + frame * 1.6) * 1.5 * t;
    const e = Math.abs(y + 0.5 - oy - off); if (e > half) return null;
    const z = t + (e / Math.max(1, half)) * 0.3;
    if (z > 0.7 && H(x, y, frame + 82) > 0.5) return null;
    return [...(z < 0.25 ? FLAME[0][1] : z < 0.5 ? FLAME[0][2] : z < 0.75 ? FLAME[1][2] : FLAME[2][3]), 255];
  });
  c.ox = ox; c.oy = oy; cache.set(key, c); return c;
}

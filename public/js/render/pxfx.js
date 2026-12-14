// 도트 입자: 불꽃 혀 · 연기 · 먼지 덩이 · 반짝이 빛을 손으로 찍은 듯한 작은 도트 그림으로 만든다.
// 크기 · 색 · 모양마다 한 번만 그려 두고 다시 쓴다 (네모 · 동그라미 입자 대신).
const cache = new Map();
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgbOf = (hex) => { const n = parseInt(String(hex || '#ffffff').slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const shade = ([r, g, b], k) => [Math.max(0, Math.min(255, r + k)), Math.max(0, Math.min(255, g + k)), Math.max(0, Math.min(255, b + k))];
const H = (a, b, c = 0) => { let h = (Math.imul(a + 7, 374761393) + Math.imul(b + 3, 668265263) + Math.imul(c + 1, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function paint(w, h, fn) { // fn(x, y) → [r,g,b,a] 또는 null
  const c = canvasOf(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = fn(x, y); if (!p) continue; const i = (y * w + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] ?? 255; }
  g.putImageData(img, 0, 0);
  return c;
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
  c = paint(w, h, (x, y) => {
    const dx = x - cx, dy = (y - cy) / ry, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const crest = rr * (1 + 0.05 * Math.sin(a * 7 + rr * 0.3) + 0.03 * (H(Math.round(a * 30), rr, 3) - 0.5)); // 물결치는 마루
    const lift = d > crest - 3 && dy < 0 ? 2 : 0; // 마루는 조금 솟아 보인다 (위쪽 반)
    const t = (crest + lift - d) / thick; // 0 = 마루 끝 · 1 = 뒤쪽 끝
    if (t < -0.02 || t > 1) return null;
    const n = H(x, y, rr), b = BAYER4[y & 3][x & 3];
    if (t < 0.08) return n > 0.35 ? [...(n > 0.75 ? glow : hi), 255] : [...mid, 255]; // 부서지는 거품
    if (t < 0.2) return [...(b < 0.3 ? hi : mid), 255];
    if (t < 0.45) return [...(b < 0.25 ? mid : dark), 255];
    if (t < 0.75) return b < 0.75 - t * 0.6 ? [...dark, 255] : [...ink, 230];
    return b < (1 - t) * 1.6 ? [...ink, 200] : null; // 뒤로 갈수록 성겨진다
  });
  c.ox = cx; c.oy = cy; cache.set(key, c);
  return c;
}

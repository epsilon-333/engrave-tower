// 보통 몬스터의 공격 몸짓 (2026-12-22): 준비(움츠림) → 치기(뻗음) → 거두기
// 공격 그림(attack 줄)이 있으면 그 장면을, 없으면 지금 그림을 칸(도트) 단위로만 옮겨 몸짓을 만든다 — 늘이기 · 돌리기로 도트를 뭉개지 않는다.
const poses = new WeakMap(), boxes = new WeakMap();

// 지금 공격의 어느 때인가: 0 준비 · 1 치기 · 2 뻗은 끝 · 3 거두기 · -1 아님
export function mobStage(w, e) {
  const M = (e._mob ||= { at: -9, wind: false });
  if (e.windT > 0) { M.wind = true; return 0; }
  if (M.wind) { M.wind = false; M.at = w.t; }
  if (e.shotAt > M.at) M.at = e.shotAt;
  const k = w.t - M.at;
  if (k >= 0 && k < 0.34) return k < 0.09 ? 1 : k < 0.22 ? 2 : 3;
  if (e.def?.ai === 'ranged' && e.state === 'chase' && e.shotCd > 0 && e.shotCd < 0.3 && !(e.st?.stun > 0) && !(e.st?.frozen > 0)) return 0; // 쏘기 직전: 겨눈다
  return -1;
}

// 그림에서 실제로 칠해진 곳: 왼 · 위 · 오른 · 아래, 발 너비
export function bodyBox(img) {
  let b = boxes.get(img); if (b) return b;
  const W = img.width, H = img.height, d = img.getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1; const on = (x, y) => d[(y * W + x) * 4 + 3] > 40;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) b = { x0: 0, y0: 0, x1: W - 1, y1: H - 1 }; else b = { x0, y0, x1, y1 };
  b.w = b.x1 - b.x0 + 1; b.h = b.y1 - b.y0 + 1;
  boxes.set(img, b); return b;
}

// 얼어붙은 몸: 몸 모양 그대로 얼음 빛 · 아래쪽부터 끼는 서리 (그림 칸을 네모로 덮지 않는다)
const iced = new WeakMap();
export function iceImg(img) {
  let c = iced.get(img); if (c) return c;
  const W = img.width, H = img.height, b = bodyBox(img); c = document.createElement('canvas'); c.width = W; c.height = H; iced.set(img, c);
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); const D = g.getImageData(0, 0, W, H), d = D.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (d[i + 3] < 40) continue;
    const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, up = y === 0 || d[i - W * 4 + 3] < 40, dn = (y - b.y0) / b.h, fr = ((x * 7 + (y >> 1) * 13) % 11) / 11 < dn * 0.7 - 0.12;
    const t = up ? [232, 248, 255] : fr ? [196, 232, 250] : l < 0.16 ? [38, 70, 112] : l < 0.4 ? [84, 140, 190] : l < 0.7 ? [132, 192, 226] : [204, 238, 252], k = up || fr ? 0.9 : 0.68;
    for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - k) + t[j] * k;
  }
  g.putImageData(D, 0, 0); return c;
}

// 몸을 칸 단위로 옮긴 그림 (img는 sprite() · beastImg()가 기억해 둔 그림판)
export function poseImg(img, stage, dir) {
  let m = poses.get(img); if (!m) poses.set(img, m = {});
  const key = stage + (dir < 0 ? 'L' : 'R'); if (m[key]) return m[key];
  const b = bodyBox(img), P = 4, c = document.createElement('canvas'); c.width = img.width + P * 2; c.height = img.height + P;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (b.w > b.h * 1.2) { // 네발짐승 · 벌레: 앞쪽을 낮추고 움츠렸다가 → 앞을 들며 길게 뻗는다
    const front = [2, -2, -1, 0][stage], lean = [-2, 3, 2, 0][stage] * (dir < 0 ? -1 : 1), foot = b.y1 - 2; // 발(아래 세 줄)은 제자리
    const put = (x, y, Y) => { const up = Math.max(0, foot - Y) / Math.max(1, foot - b.y0); g.drawImage(img, x, y, 1, 1, x + P + Math.round(lean * Math.min(1, up * 1.6)), Y + P, 1, 1); };
    for (let x = b.x0; x <= b.x1; x++) {
      const k = (dir < 0 ? b.x1 - x : x - b.x0) / Math.max(1, b.w - 1), dy = Math.round(front * Math.max(0, k - 0.35) / 0.65);
      for (let y = foot; y <= b.y1; y++) put(x, y, y);
      if (dy > 0) for (let y = b.y0; y < foot - dy; y++) put(x, y, y + dy); // 앞다리만 굽힌다
      else { for (let y = b.y0; y < foot; y++) put(x, y, y + dy); for (let q = 1; q <= -dy; q++) put(x, foot, foot - q); }
    }
  } else { // 서 있는 것: 뒤로 젖히며 주저앉았다가 → 앞으로 기울며 솟는다
    const tiny = b.h < 15, lean = (tiny ? [-1, 2, 1, 0] : [-2, 3, 2, 1])[stage] * (dir < 0 ? -1 : 1), add = [tiny ? -1 : -2, 1, 0, 0][stage], at = Math.max(b.y0 + 1, b.y1 - Math.max(3, Math.round(b.h * 0.25))), ys = [];
    for (let y = b.y0; y <= b.y1; y++) { if (add < 0 && y >= at + add && y < at) continue; ys.push(y); if (add > 0 && y === at) for (let q = 0; q < add; q++) ys.push(y); }
    ys.forEach((y, i) => { const up = ys.length - 1 - i; g.drawImage(img, 0, y, img.width, 1, P + Math.round(lean * up / Math.max(1, ys.length - 1)), b.y1 - up + P, img.width, 1); });
  }
  return (m[key] = c);
}

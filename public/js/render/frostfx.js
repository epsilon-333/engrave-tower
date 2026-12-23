// 서리 회랑 보스 이펙트 (sim/frost.js): 눈사람 · 얼음 여왕
// 도트로: 눈덩이 · 얼음 결정 · 얼음판(울퉁불퉁한 테두리 · 금 · 반짝) · 눈가루 입자 · 고드름 · 얼음벽(결정이 줄지어 솟는다)
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';

const R = Math.round;
const ICE = { ink: '#16203c', dark: '#34548e', mid: '#6e9ede', lite: '#b4d8fa', white: '#f4faff' };
const SNOW = { ink: '#1c2238', shade: '#8e9cc8', mid: '#cdd8f2', lite: '#eef4ff', white: '#ffffff' };
const hsh = (a, b) => { let h = (Math.imul(a + 11, 374761393) + Math.imul(b + 5, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// 눈덩이: 울퉁불퉁한 둥근 덩이 · 위 왼쪽 밝게 · 아래 그늘 · 작은 덩이 몇 개
const BALL = new Map();
function ballSprite(r, seed = 0) {
  r = Math.max(3, R(r)); const key = r * 10 + (seed % 4); if (BALL.has(key)) return BALL.get(key);
  const W = r * 2 + 3, [c, g] = cv(W, W), o = r + 1;
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const a = Math.atan2(y, x), rr = r * (0.9 + 0.12 * hsh(R(a * 3) + seed, 3)), d = Math.hypot(x, y);
    if (d > rr + 0.6) continue;
    const edge = d > rr - 0.6, lit = (-x - y) / (r * 1.4) + 0.2 - d / (r * 3);
    g.fillStyle = edge ? SNOW.ink : lit > 0.45 ? SNOW.white : lit > 0.05 ? SNOW.lite : lit > -0.45 ? SNOW.mid : SNOW.shade;
    g.fillRect(o + x, o + y, 1, 1);
  }
  for (let i = 0; i < Math.max(2, r >> 1); i++) { const a = hsh(i, seed + 7) * 6.28, d = r * 0.55 * hsh(i, seed + 9); g.fillStyle = SNOW.shade; g.fillRect(R(o + Math.cos(a) * d), R(o + Math.sin(a) * d), 1, 1); }
  BALL.set(key, c); return c;
}
// 얼음 결정 하나: 밑이 넓고 끝이 뾰족 · 한쪽 면은 밝고 반대쪽 그늘 · 가운데 빛줄
function drawCrystal(g, x, y, w, h, seed, lean = 0) {
  x = R(x); y = R(y); h = Math.max(2, R(h));
  for (let j = 0; j < h; j++) {
    const k = 1 - j / h, hw = Math.max(0, R(w * Math.pow(k, 0.8) + (hsh(j, seed) - 0.5))), yy = y - j, xx = x + R(lean * j / h);
    g.fillStyle = ICE.ink; g.fillRect(xx - hw - 1, yy, hw * 2 + 3, 1);
    if (hw > 0) { g.fillStyle = ICE.dark; g.fillRect(xx, yy, hw + 1, 1); g.fillStyle = ICE.mid; g.fillRect(xx - hw, yy, hw + 1, 1); g.fillStyle = ICE.lite; g.fillRect(xx - hw, yy, Math.max(1, R(hw * 0.5)), 1); }
    if (j > 1 && j < h - 2 && (j + seed) % 4 !== 0) { g.fillStyle = ICE.white; g.fillRect(xx - 1, yy, 1, 1); }
  }
  g.fillStyle = ICE.white; g.fillRect(x + R(lean), y - h, 1, 1);
}
// 얼음판: 고르지 않은 테두리 · 반투명 얼음 · 금 · 반짝이 (반지름마다 한 번 그려 둔다)
const PATCH = new Map();
function patchSprite(r, seed) {
  r = R(r); const key = r * 8 + (seed % 8); if (PATCH.has(key)) return PATCH.get(key);
  const W = r * 2 + 4, H = R(r * 1.5) + 4, [c, g] = cv(W, H), cx = W / 2, cy = H / 2, ry = r * 0.72;
  const rad = (a) => 0.82 + 0.1 * Math.sin(a * 3 + seed) + 0.08 * hsh(R(a * 5) & 31, seed);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - cx) / r, dy = (y - cy) / ry, d = Math.hypot(dx, dy), lim = rad(Math.atan2(dy, dx));
    if (d > lim) continue;
    const rim = lim - d, glint = hsh(x * 7 + seed, y) < 0.025 && d < lim * 0.75;
    if (rim < 0.14 && ((x + y) & 1) && hsh(x, y + seed) < 0.6) continue; // 가장자리는 점이 성겨지며 녹는다 (테두리 선 없음)
    g.fillStyle = glint ? 'rgba(255,255,255,0.6)' : rim < 0.25 ? 'rgba(190,222,252,0.32)' : 'rgba(160,204,244,0.38)';
    g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = 'rgba(52,84,142,0.6)'; // 금
  for (let i = 0; i < 4; i++) { let x = cx + (hsh(i, seed) - 0.5) * r, y = cy + (hsh(i, seed + 1) - 0.5) * ry, a = hsh(i, seed + 2) * 6.28;
    for (let s = 0; s < r * 0.6; s++) { a += (hsh(s, i + seed) - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a) * 0.7; const dx = (x - cx) / r, dy = (y - cy) / ry; if (Math.hypot(dx, dy) > rad(Math.atan2(dy, dx)) - 0.1) break; g.fillRect(R(x), R(y), 1, 1); } }
  for (let i = 0; i < 5; i++) { const x = R(cx + (hsh(i, seed + 5) - 0.5) * r * 1.2), y = R(cy + (hsh(i, seed + 6) - 0.5) * ry * 1.1); g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
  PATCH.set(key, c); return c;
}

// 눈 뿜기: 입에서 부채꼴로 굴러 나가는 눈보라 한 덩이 (장면마다 그림판 하나에 찍는다 · 뭉게뭉게한 앞머리 · 결 · 가장자리는 성겨진다)
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hsh(i, j) * (1 - a) + hsh(i + 1, j) * a) * (1 - b) + (hsh(i, j + 1) * (1 - a) + hsh(i + 1, j + 1) * a) * b; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], RGB = ['#8e9cc8', '#b7c3e2', '#e3eaf8', '#ffffff'].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
let GUST = null;
function gustImg(f, u) { // u 0~1: 앞머리가 나아가고 → 뒤에서부터 걷힌다
  const L = f.len, W = L * 2 + 25, H = R(L * 1.6) + 41, ox = L + 12, oy = R(L * 0.8) + 24; GUST ||= cv(1, 1); const [c, g] = GUST; c.width = W; c.height = H; const im = g.createImageData(W, H), D = im.data;
  const front = L * Math.min(1.08, 0.18 + u * 2.6), tail = L * Math.max(0, (u - 0.42) / 0.58) * 1.15, half = f.arc / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - ox, dy = (y - oy) / 0.8, d = Math.hypot(dx, dy); if (d > front + 8 || d < tail - 6) continue;
    const da = Math.atan2(Math.sin(Math.atan2(dy, dx) - f.ang), Math.cos(Math.atan2(dy, dx) - f.ang)); if (Math.abs(da) > half + 0.35 && d > 12) continue;
    const n = vn(d * 0.11 - u * 9 + f.seed, da * 7 + 40), n2 = vn(d * 0.05 - u * 6, da * 17 + 90 + f.seed), side = (half * (0.72 + n * 0.5) - Math.abs(da)) * Math.max(8, d) / 9;
    const v = Math.min(1, side, (front - d + n * 11 - 4) / 8, (d - tail + n * 12 - 4) / 9), th = (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    if (v <= th * 0.85) continue;
    const s = n * 0.55 + n2 * 0.65 - Math.max(0, da * Math.sign(Math.cos(f.ang) || 1)) * 0.35 + (d > front - 9 ? 0.22 : 0), q = RGB[s > 0.74 ? 3 : s > 0.46 ? 2 : s > 0.3 ? 1 : 0], i = (y * W + x) * 4; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return [c, ox, oy];
}
export const FrostFxMethods = {
  fPart(x, y, n, sp, up, kind = 'snow', z = 0) { const L = (this.frfx ||= []);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (0.3 + Math.random() * 0.7);
      L.push({ k: 'p', x, y, z: z + Math.random() * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.4 + Math.random() * 0.8), t: 0.5 + Math.random() * 0.5, max: 1, kind, s: Math.random() < 0.3 ? 2 : 1 }); } },
  fChunks(x, y, n, sp, kind = 'snow') { const L = (this.frfx ||= []);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (0.4 + Math.random() * 0.6); L.push({ k: 'chunk', x, y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 60 + Math.random() * 80, t: 0.7, max: 0.7, kind, s: 2 + ((Math.random() * 2) | 0), seed: (Math.random() * 99) | 0 }); } },
  frostEvent(w, ev) {
    const L = (this.frfx ||= []);
    switch (ev.t) {
      case 'frostIce': L.push({ k: 'patchIn', x: ev.x, y: ev.y, r: ev.r, t: 0.25, max: 0.25 }); this.fPart(ev.x, ev.y, 10, 60, 30); sfx('crack', { vol: 0.4, rate: 1.4 }); return true;
      case 'frostPop': this.fPart(ev.x, ev.y, 7, 50, 40); this.fChunks(ev.x, ev.y, 3, 50); return true;
      case 'frostBoom': { const big = ev.big ? 1.5 : 1;
        L.push({ k: 'ring', x: ev.x, y: ev.y, r: ev.r, t: 0.3, max: 0.3 });
        this.fPart(ev.x, ev.y, R(14 * big), ev.r * 2.2, 70); this.fChunks(ev.x, ev.y, R(6 * big), ev.r * 2);
        sfx('hitHeavy', { vol: 0.6 * big, rate: 1.1 }); sfx('crack', { vol: 0.35, rate: 1.5 }); return true; }
      case 'frostHop': this.fPart(ev.x, ev.y + 2, 3, 25, 15); return true;
      case 'frostTrail': this.fPart(ev.x + (Math.random() - 0.5) * 10, ev.y + 2, 2, 30, 25); return true;
      case 'frostGather': L.push({ k: 'gather', x: ev.x, y: ev.y, t: ev.dur, max: ev.dur, big: ev.big, ice: ev.ice, seed: (Math.random() * 99) | 0 }); return true;
      case 'frostSlam': L.push({ k: 'ring', x: ev.x, y: ev.y, r: ev.r, t: 0.35, max: 0.35 }); this.fPart(ev.x, ev.y, 30, ev.r * 2.6, 90); this.fChunks(ev.x, ev.y, 10, ev.r * 2.4);
        for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + Math.random() * 0.5, d = ev.r * (0.5 + Math.random() * 0.4); L.push({ k: 'spike', x: ev.x + Math.cos(a) * d, y: ev.y + Math.sin(a) * d * 0.7, h: 8 + Math.random() * 6, w: 2, t: 0.7, max: 0.7, seed: (Math.random() * 99) | 0, lean: Math.cos(a) * 3 }); }
        sfx('hitHeavy', { vol: 1, rate: 0.7 }); sfx('crack', { vol: 0.6, rate: 1.1 }); return true;
      case 'frostBreath': L.push({ k: 'gust', x: ev.x, y: ev.y, ang: ev.ang, arc: ev.arc, len: ev.len, t: 0.62, max: 0.62, seed: (Math.random() * 99) | 0 }); for (let i = 0; i < 12; i++) { const a = ev.ang + (Math.random() - 0.5) * ev.arc, v = ev.len * (2.2 + Math.random() * 1.0); // 끌림 2.5 · 0.55초 → 0.66~0.96 len (맞는 거리 len까지)
          L.push({ k: 'p', x: ev.x, y: ev.y, z: 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, vz: (Math.random() - 0.5) * 20, t: 0.55, max: 0.55, kind: 'snow', s: Math.random() < 0.4 ? 2 : 1, drag: 2.5 }); }
        sfx('dash', { vol: 0.7, rate: 0.6 }); return true;
      case 'frostThrow': this.fPart(ev.x, ev.y, 4, 30, 30, ev.ice ? 'ice' : 'snow', 8); sfx('dash', { vol: 0.4, rate: 1.2 }); return true;
      case 'frostFall': L.push({ k: 'fall', x: ev.x, y: ev.y, t: ev.fall, max: ev.fall, kind: ev.kind, seed: (Math.random() * 99) | 0 }); return true;
      case 'frostWallTele': L.push({ k: 'wtele', x: ev.x, y: ev.y, ang: ev.ang, len: ev.len, t: ev.dur, max: ev.dur }); sfx('crack', { vol: 0.3, rate: 1.6 }); return true;
      case 'frostWall': { const n = 8, px = -Math.sin(ev.ang), py = Math.cos(ev.ang), ca = Math.cos(ev.ang), sa = Math.sin(ev.ang), list = [];
        for (let i = 0; i < n; i++) { const u = (i / (n - 1) - 0.5) * ev.len + (Math.random() - 0.5) * 4, mid = 1 - Math.abs(u) / ev.len, back = (i % 2) * 5 - 2 + Math.random() * 3; // 들쭉날쭉: 앞뒤로 엇갈리고 키가 다르다
          list.push({ k: 'spike', x: ev.x + px * u + ca * back, y: ev.y + py * u * 0.8 + sa * back * 0.6, h: 8 + mid * 18 + (i % 3 === 1 ? 6 : 0) + Math.random() * 5, w: 3 + R(mid * 2 + Math.random()), t: 1.0, max: 1.0, seed: (Math.random() * 99) | 0, lean: ca * (2 + Math.random() * 5) + (Math.random() - 0.5) * 3, rise: 0.06 + Math.abs(u) * 0.002, bright: true }); }
        list.sort((a, b) => a.y - b.y); L.push(...list);
        this.fPart(ev.x, ev.y, 16, 90, 60, 'ice'); this.fChunks(ev.x, ev.y, 5, 70, 'ice'); sfx('hitHeavy', { vol: 0.9, rate: 1.2 }); sfx('crack', { vol: 0.7, rate: 1.3 }); return true; }
      case 'frostSpikeTele': L.push({ k: 'stele', x: ev.x, y: ev.y, r: ev.r, t: ev.dur, max: ev.dur, seed: (Math.random() * 99) | 0 }); return true;
      case 'frostSpike': for (let i = 0; i < 3; i++) L.push({ k: 'spike', x: ev.x + (i - 1) * 6 + (Math.random() - 0.5) * 3, y: ev.y + (Math.random() - 0.5) * 4, h: (i === 1 ? 26 : 15) + Math.random() * 6, w: i === 1 ? 4 : 3, t: 0.75, max: 0.75, seed: (Math.random() * 99) | 0, lean: (i - 1) * 3, rise: 0.06, bright: true });
        this.fPart(ev.x, ev.y, 6, 60, 70, 'ice'); if (Math.random() < 0.5) sfx('crack', { vol: 0.5, rate: 1.4 + Math.random() * 0.3 }); return true;
      case 'frostCast': L.push({ k: 'gather', x: ev.x, y: ev.y - 24, t: ev.dur, max: ev.dur, ice: true, seed: (Math.random() * 99) | 0 }); return true;
      case 'frostBlinkOut': case 'frostBlinkIn': this.fPart(ev.x, ev.y - 16, 26, 90, 40, 'snow', 10); L.push({ k: 'ring', x: ev.x, y: ev.y, r: 22, t: 0.25, max: 0.25 }); sfx('dash', { vol: 0.5, rate: 1.5 }); return true;
    }
    return false;
  },
  // 탄: 눈덩이 · 얼음 조각 · 얼음 창
  drawFrostProj(pr) {
    const g = this.g;
    if (pr.skind === 'snowball') { const img = ballSprite(pr.rad || 6, (pr.x | 0) & 3); this.shadow?.(pr.x, pr.y + 12, img.width * 0.35); g.drawImage(img, R(pr.x - img.width / 2), R(pr.y - img.height / 2)); return; }
    const a = Math.atan2(pr.vy, pr.vx), len = pr.skind === 'iceLance' ? 18 : 8, w = pr.skind === 'iceLance' ? 2 : 2;
    g.save(); g.translate(R(pr.x), R(pr.y)); g.rotate(a + Math.PI / 2); drawCrystal(g, 0, len / 2, w, len, 3); g.restore();
    if (pr.skind === 'iceLance' && Math.random() < 0.4) this.fPart(pr.x, pr.y + 10, 1, 10, 5, 'ice', 6);
  },
  drawFrostFx(w, dt, ground) {
    const g = this.g;
    if (ground) { // 얼음판 (시뮬레이션이 들고 있는 것) · 굴러가는 눈덩이의 그림자
      for (const o of w.frostIce || []) { const img = patchSprite(o.r, (o.x | 0) % 8), a = Math.min(1, o.t / 0.8); g.globalAlpha = a; g.drawImage(img, R(o.x - img.width / 2), R(o.y - img.height / 2)); g.globalAlpha = 1; }
    } else if (!this._one) for (const o of w.frostObjs || []) {
      if (o.k === 'roll') { const img = ballSprite(o.r, ((o.spin || 0) * 1.3 | 0) & 3); this.shadow?.(o.x, o.y + 2, o.r * 0.9); g.drawImage(img, R(o.x - img.width / 2), R(o.y - o.r * 2 + 2 - img.height / 2 + o.r)); if (Math.random() < 0.3) this.fPart(o.x, o.y + 2, 1, 20, 20); }
      else if (o.k === 'chunk') { this.shadow?.(o.x, o.y + 12, 7); g.save(); g.translate(R(o.x), R(o.y)); g.rotate(o.spin || 0);
        for (let i = 0; i < 5; i++) { g.save(); g.rotate((i / 5) * 6.28); drawCrystal(g, 0, 2, 3, 9 + (i % 2) * 3, i); g.restore(); } g.restore(); }
    }
    const L = this.frfx; if (!L?.length) return;
    for (const f of this._one ? [this._one] : L) { if (!this._one && !ground && f.dz) continue;
      const gr = f.k === 'patchIn' || f.k === 'ring' || f.k === 'wtele' || f.k === 'stele' || (f.k === 'fall' && true);
      if (f.k === 'fall') { // 그림자는 땅 · 떨어지는 것은 공중
        if (ground) { const u = 1 - f.t / f.max; this.shadow?.(f.x, f.y, 4 + u * (f.kind === 'comet' ? 16 : 8)); continue; }
      } else if (gr !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      switch (f.k) {
        case 'gust': { const [c, ox, oy] = gustImg(f, u); g.drawImage(c, R(f.x) - ox, R(f.y) - oy); break; }
        case 'p': case 'chunk': {
          if (f.drag) { f.vx *= 1 - Math.min(1, f.drag * dt); f.vy *= 1 - Math.min(1, f.drag * dt); }
          f.x += f.vx * dt; f.y += f.vy * dt; f.z = Math.max(0, f.z + f.vz * dt); f.vz -= (f.k === 'chunk' ? 300 : 90) * dt;
          const y = R(f.y - f.z), x = R(f.x);
          if (f.k === 'chunk') { const ice = f.kind === 'ice', m = f.seed % 3; // 고르지 않은 눈 · 얼음 덩이 (네모 아님)
            g.fillStyle = ice ? ICE.dark : SNOW.shade; g.fillRect(x, y + 1, f.s, 1); if (m) g.fillRect(x + f.s, y, 1, 1);
            g.fillStyle = ice ? ICE.lite : SNOW.lite; g.fillRect(x, y, f.s, 1); if (f.s > 2) g.fillRect(x + 1, y - 1, f.s - 2 + (m > 1), 1); g.fillStyle = SNOW.white; g.fillRect(x + (m ? 0 : 1), y - (f.s > 2 ? 1 : 0), 1, 1); }
          else { g.globalAlpha = Math.min(1, k * 2); g.fillStyle = f.kind === 'ice' ? (f.s > 1 ? ICE.lite : ICE.white) : f.s > 1 ? SNOW.lite : SNOW.white; g.fillRect(x, y, f.s, f.s); g.globalAlpha = 1; }
          break; }
        case 'ring': { const r = f.r * (0.5 + u * 0.7); // 눈가루 고리 (흩어진 점 · 맨 원 아님)
          for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.28 + hsh(i, 3), rr = r * (0.85 + hsh(i, 5) * 0.3); if (hsh(i, R(u * 6)) < u * 0.8) continue; g.fillStyle = i % 3 ? SNOW.lite : SNOW.white; g.fillRect(R(f.x + Math.cos(a) * rr), R(f.y + Math.sin(a) * rr * 0.7), 2, 1); }
          break; }
        case 'patchIn': { const img = patchSprite(f.r, (f.x | 0) % 8), s = Math.min(1, u * 1.2); g.globalAlpha = 0.5 * k; g.drawImage(img, R(f.x - img.width * s / 2), R(f.y - img.height * s / 2), R(img.width * s), R(img.height * s)); g.globalAlpha = 1; break; }
        case 'spike': { const rise = f.rise ? Math.min(1, (f.max - f.t) / f.rise) : 1, sink = f.t < 0.2 ? f.t / 0.2 : 1, h = f.h * rise * sink;
          if (h >= 2) drawCrystal(g, f.x, f.y, f.w, h, f.seed, f.lean * rise);
          if (f.t < 0.2 && Math.random() < 0.3) this.fPart(f.x, f.y, 1, 30, 40, 'ice');
          break; }
        case 'gather': { // 눈가루 · 얼음가루가 모여든다
          for (let i = 0; i < (f.big ? 16 : 10); i++) { const a = hsh(i, f.seed) * 6.28 + u * 2, d = (f.big ? 40 : 26) * (1 - ((u + hsh(i, f.seed + 1)) % 1)); g.fillStyle = f.ice ? (i % 2 ? ICE.lite : ICE.white) : (i % 2 ? SNOW.lite : SNOW.white); g.fillRect(R(f.x + Math.cos(a) * d), R(f.y + Math.sin(a) * d * 0.7), i % 3 ? 1 : 2, 1); }
          break; }
        case 'fall': { const h = 150 * k, y = f.y - h;
          if (f.kind === 'snow') { const img = ballSprite(9, f.seed & 3); g.drawImage(img, R(f.x - img.width / 2), R(y - img.height)); }
          else if (f.kind === 'icicle') { g.save(); g.translate(R(f.x), R(y)); g.scale(1, -1); drawCrystal(g, 0, 0, 4, 26, f.seed); g.restore(); }
          else { g.save(); g.translate(R(f.x), R(y)); g.scale(1, -1); for (const [dx, q, L] of [[-9, 5, 26], [9, 5, 28], [0, 12, 44]]) drawCrystal(g, dx, 0, q, L, f.seed + dx); g.restore(); for (let i = 1; i < 12; i++) { g.fillStyle = i < 6 ? ICE.white : ICE.lite; g.fillRect(R(f.x + (hsh(i, f.seed) - 0.5) * 18), R(y - 34 - i * 5), i < 6 ? 3 : 2, 5); } }
          break; }
        case 'wtele': { // 얼음벽이 솟을 줄: 서리가 번진다
          const px = -Math.sin(f.ang), py = Math.cos(f.ang);
          for (let i = 0; i < 26; i++) { const t = (hsh(i, 1) - 0.5) * f.len; if (Math.abs(t) > f.len * 0.5 * Math.min(1, u * 2)) continue; g.fillStyle = i % 3 ? 'rgba(180,216,250,0.8)' : ICE.white; g.fillRect(R(f.x + px * t + (hsh(i, 2) - 0.5) * 4), R(f.y + py * t * 0.8 + (hsh(i, 3) - 0.5) * 3), 2, 1); }
          break; }
        case 'stele': { // 얼음 가시가 솟을 자리: 서리 금이 별 모양으로
          g.fillStyle = 'rgba(52,84,142,0.85)';
          for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + f.seed, n = R(f.r * Math.min(1, u * 1.6)); for (let s = 0; s < n; s++) g.fillRect(R(f.x + Math.cos(a + Math.sin(s + i) * 0.2) * s), R(f.y + Math.sin(a) * s * 0.7), 1, 1); }
          if (u > 0.6) { g.fillStyle = ICE.white; g.fillRect(R(f.x), R(f.y), 1, 1); }
          break; }
      }
    }
    if (!this._one) this.frfx = L.filter((f) => f.t > 0 && !(f.k === 'p' && f.z <= 0 && f.vz < 0 && f.t < f.max * 0.3));
  },
};

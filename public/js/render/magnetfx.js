// 70층 뇌철 군주 이펙트 (sim/magnet.js): 도트 번개 · 쇳조각 · 피뢰침 · 떨어져 날아가는 주먹 · 말굽자석 표식 · 쇳가루 자기장 무늬
// 번개는 금빛 테 + 흰 심 지그재그 · 자기장은 고리나 원이 아니라 쇳가루가 결을 따라 늘어선 무늬(그려 둔 한 장)
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';
import { stormPieces, LODE } from '../sim/magnet.js';
import { sprite, frames } from './assets.js';

const R = Math.round, TAU = Math.PI * 2, RY = 0.7;
const C = { ink: '#181422', dark: '#3f4560', mid: '#66708e', lite: '#9ba8c2', white: '#e0eaf4', cop: '#c87e40', copL: '#f2bc70', copD: '#8e4a2c', red: '#dc4a3c', redD: '#a0242f', redL: '#ff8a68', blue: '#3f86e4', blueD: '#2648a4', blueL: '#80c4ff', e0: '#e89a20', e1: '#ffd040', e2: '#ffee90', e3: '#fffbd8' };
const hsh = (a, b) => { let h = (Math.imul(a + 11, 374761393) + Math.imul(b + 5, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const pix = (rows, pal) => { const [c, g] = cv(rows[0].length, rows.length); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); return c; };
const P = { k: C.ink, d: C.dark, m: C.mid, l: C.lite, w: C.white, c: C.cop, C: C.copL, r: C.red, R: C.redD, b: C.blue, B: C.blueD };

// 도트 번개: 마디마다 꺾이고 · 금빛 테 안에 흰 심 · 가지 몇 (굵기 w)
export function zigzag(g, x1, y1, x2, y2, seed, w = 1, wob = 6, forks = 1) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, R(L / 11)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, pts = [];
  for (let i = 0; i <= n; i++) { const o = i === 0 || i === n ? 0 : (hsh(i, seed) - 0.5) * 2 * wob; pts.push([x1 + (x2 - x1) * i / n + nx * o, y1 + (y2 - y1) * i / n + ny * o]); }
  const cells = []; const walk = (a, b, k) => { const m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i < m; i++) cells.push([R(a[0] + (b[0] - a[0]) * i / m), R(a[1] + (b[1] - a[1]) * i / m), k]); };
  for (let i = 0; i < n; i++) walk(pts[i], pts[i + 1], w);
  if (forks) for (let i = 1; i < n; i++) if (hsh(i, seed + 40) < 0.4 * forks) { const a = Math.atan2(y2 - y1, x2 - x1) + (hsh(i, seed + 3) < 0.5 ? 1 : -1) * (0.6 + hsh(i, seed + 5) * 0.5), l = 6 + hsh(i, seed + 7) * 9, m = [pts[i][0] + Math.cos(a) * l, pts[i][1] + Math.sin(a) * l]; walk(pts[i], m, 0); walk(m, [m[0] + Math.cos(a - 0.7) * l * 0.6, m[1] + Math.sin(a - 0.7) * l * 0.6], 0); }
  g.fillStyle = C.e0; for (const [x, y, k] of cells) g.fillRect(x - k - 1, y - k, k * 2 + 3, k * 2 + 1);
  g.fillStyle = C.e1; for (const [x, y, k] of cells) g.fillRect(x - k, y - k - (k ? 0 : 0), k * 2 + 1, k * 2 + 1);
  g.fillStyle = C.e3; for (const [x, y, k] of cells) g.fillRect(x - (k >> 1), y - (k >> 1), k + (k ? 0 : 1), k + (k ? 0 : 1));
}
// 쇳조각 네 가지(부러진 칼날 · 톱니바퀴 · 찌그러진 판 · 너트 박힌 쇠막대) · 여덟 방향 (미리 그려 둔다)
const SCRAP = [['......kk......', '.....kwlk.....', '.....kwlk.....', '....kwlmk.....', '....kwlmk.....', '....kwlmdk....', '....kwlmdk....', '....kwlmdk....', '...kwllmdk....', '...kwllmmdk...', '...kwllmmdk...', '...klkllmdk...', '....k.klkk....', '.......k......'],
  ['....kkkkk.....', '.kk.klwlk.kk..', 'klwkkllmkklmk.', 'kllllllmmmmdk.', '.klllkkkmmdk..', 'kkllk...kmdkk.', 'klllk...kmmdk.', 'klmlk...kmmdk.', 'kkmmk...kmdkk.', '.kmmmkkkmddk..', 'kmmmmmmmddddk.', 'kmdkkmmdkkddk.', '.kk.kmddk.kk..', '....kkkkk.....'],
  ['..kkkkk.......', '.kwwllmkkk....', 'kwlllllmmmkk..', 'klCllllmmmmdk.', 'kllllkkmmmmmdk', '.klllkkmmmmmdk', '.kllllmmmmCddk', '..klmmmmmmdddk', '..kmmmmmdddkk.', '...kmmdddkk...', '....kkkkk.....'],
  ['.kkkk.........', 'kwlmdk........', 'klkkmk........', 'klkkmkk.......', 'kmmmdlmk......', '.kkkklmmk.....', '....kwlmmk....', '.....kwlmmk...', '......kwlmkkk.', '.......kcCcdk.', '........kCcddk', '.........kddk.', '..........kk..']];
const SC = new Map();
function scrapImg(kind, rot) { const k = kind % SCRAP.length * 8 + rot; if (SC.has(k)) return SC.get(k);
  const b = pix(SCRAP[kind % SCRAP.length], P), [c, g] = cv(18, 18), src = b.getContext('2d').getImageData(0, 0, b.width, b.height).data, a = -rot * TAU / 8, ca = Math.cos(a), sa = Math.sin(a);
  for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++) { const dx = x - 8.5, dy = y - 8.5, u = Math.floor(dx * ca - dy * sa + b.width / 2), v = Math.floor(dx * sa + dy * ca + b.height / 2); if (u < 0 || v < 0 || u >= b.width || v >= b.height) continue; const i = (v * b.width + u) * 4; if (src[i + 3]) { g.fillStyle = `rgb(${src[i]},${src[i + 1]},${src[i + 2]})`; g.fillRect(x, y, 1, 1); } }
  SC.set(k, c); return c; }
// 피뢰침: 구리 코일을 감은 쇠막대 · 꼭대기 구슬
const ROD = pix(['...kkk...', '..kCwCk..', '..kcCck..', '...kck...', '...klk...', '..kcCck..', '...kmk...', '..kcCck..', '...kmk...', '..kcCck..', '...kmk...', '..kcCck..', '...kmk...', '...klk...', '...kmk...', '...kmk...', '...klk...', '...kmk...', '..klmdk..', '.klmmddk.', '.kkkkkkk.'], P);
// 말굽자석 표식 (빨강 = 밀림 · 파랑 = 끌림)
const magnet = (a, b) => pix(['.kkkkkk.....kkkkkk.', 'kwwwwlk.....kwwwwlk', 'kwlllmk.....kwlllmk', 'kwlllmk.....kwlllmk', 'kkkkkkk.....kkkkkkk', 'kaabbbk.....kaabbbk', 'kaabbbk.....kaabbbk', 'kaabbbk.....kaabbbk', 'kaabbbbk...kabbbbbk', 'kaaabbbbkkkabbbbbbk', '.kaabbbbbbbbbbbbbk.', '.kaaabbbbbbbbbbbbk.', '..kkaabbbbbbbbbkk..', '....kkbbbbbbbkk....', '......kkkkkkk......'], { ...P, a, b });
const MAG = { 1: magnet(C.redL, C.red), [-1]: magnet(C.blueL, C.blue) };
// 쇳가루 무늬: 자석의 두 극에서 휘어 나오는 결을 따라 짧은 쇳가루가 늘어선다 (둥근 고리가 아니다)
const FIL = new Map();
function filings(r, pol) { const k = r * 4 + pol; if (FIL.has(k)) return FIL.get(k); const W = r * 2 + 4, H = R(W * RY), [c, g] = cv(W, H), cols = pol > 0 ? [C.redL, C.red, C.redD] : pol < 0 ? [C.blueL, C.blue, C.blueD] : [C.white, C.lite, C.mid];
  const dn = r < 45 ? 2 : 3; for (let y = 1; y < H; y += dn) for (let x = 1 + (y % 2); x < W; x += dn + 1) { const u = (x - W / 2) / r + (hsh(x, y) - 0.5) * 0.06, v = (y - H / 2) / r / RY, d = Math.hypot(u, v); if (d > 0.97 || d < 0.16 || hsh(x + 5, y) < 0.18 + Math.max(0, d - 0.7) * 1.8) continue;
    const p = 0.34, a1 = Math.hypot(u + p, v) ** 3 + 0.02, a2 = Math.hypot(u - p, v) ** 3 + 0.02, fx = (u + p) / a1 - (u - p) / a2, fy = (v / a1 - v / a2) * RY, l = Math.hypot(fx, fy) || 1, n = 2 + (hsh(x, y + 9) < 0.5 ? 1 : 0);
    g.fillStyle = cols[d < 0.45 ? 0 : d < 0.75 ? 1 : 2]; for (let i = -n / 2; i < n / 2; i++) g.fillRect(R(x + fx / l * i), R(y + fy / l * i), 1, 1); }
  FIL.set(k, c); return c; }
// 방전 · 척력 파문: 끊어진 번개 마디들이 바깥으로 (그려 둔 네 장)
const BUR = new Map();
function burst(r, f, pol) { const k = r * 32 + f * 4 + pol; if (BUR.has(k)) return BUR.get(k); const W = r * 2 + 16, H = R(W * RY) + 8, [c, g] = cv(W, H), cx = W / 2, cy = H / 2, n = Math.max(9, R(r / 5)), a0 = 0.15 + f * 0.62 / 3, a1 = Math.min(1, a0 + 0.42);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hsh(i, 3) * 0.3, s = 0.8 + hsh(i, 8) * 0.2, ca = Math.cos(a), sa = Math.sin(a) * RY;
    if (pol) { // 척력: 쐐기꼴 쇳가루 결이 바깥으로 밀려난다
      const cols = pol > 0 ? [C.redD, C.red, C.redL] : [C.blueD, C.blue, C.blueL]; for (let j = 0; j < 3; j++) { const q = a + (j - 1) * 0.1, L0 = r * a0 * s, L1 = r * a1 * s * (j === 1 ? 1 : 0.9); g.fillStyle = cols[j]; for (let d = L0; d < L1; d += 1) if (hsh(d | 0, i * 3 + j) > 0.12 + f * 0.12) { const w = 1 + (d - L0) / (L1 - L0) * 2; g.fillRect(R(cx + Math.cos(q) * d - w / 2), R(cy + Math.sin(q) * RY * d), R(w), 1 + (d > (L0 + L1) / 2 ? 1 : 0)); } }
    } else zigzag(g, cx + ca * r * a0 * s, cy + sa * r * a0 * s, cx + ca * r * a1 * s, cy + sa * r * a1 * s, i * 7 + f, f < 2 ? 1 : 0, 5, f < 3 ? 1 : 0); }
  BUR.set(k, c); return c; }
// 그을린 자리: 갈래진 번개 자국
const SCORCH = []; const scorch = (v) => SCORCH[v] ||= (() => { const [c, g] = cv(52, 38); for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + hsh(i, v) * 0.5, x = 26, y = 19; const n = 8 + hsh(i, v + 4) * 15; for (let j = 0; j < n; j++) { a += (hsh(j, i + v * 9) - 0.5) * 1.1; x += Math.cos(a); y += Math.sin(a) * RY; g.fillStyle = j < 6 ? 'rgba(20,14,24,0.75)' : 'rgba(40,28,34,0.55)'; g.fillRect(R(x), R(y), j < 5 ? 2 : 1, 1); } } return c; })();
const mid = (g, img, x, y) => g.drawImage(img, R(x - img.width / 2), R(y - img.height / 2));

export const LodeFxMethods = {
  loSpark(x, y, n, sp = 90, z = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.8), t = 0.2 + Math.random() * 0.25; this.parts.push({ x, y: y - z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 20, t, max: t, color: Math.random() < 0.4 ? C.e3 : C.e1, g: 160, glow: true, size: 1 }); } },
  loFiling(x, y, n, tx, ty, T, col) { for (let i = 0; i < n; i++) { const jx = x + (Math.random() - 0.5) * 16, jy = y + (Math.random() - 0.5) * 12; this.parts.push({ x: jx, y: jy, vx: (tx - jx) / T, vy: (ty - jy) / T, t: T, max: T, color: col, g: 0, size: Math.random() < 0.4 ? 2 : 1 }); } },
  lodeEvent(w, ev) {
    const F = (this.lofx ||= []), add = (k, t, o = {}) => F.push({ seed: (Math.random() * 999) | 0, ...ev, ...o, k, t, max: t });
    switch (ev.t) {
      case 'lodeGather': add('gather', ev.dur); sfx('magnet', { vol: 0.4, rate: 0.9 }); return true;
      case 'lodeCharge': add('charge', ev.dur); sfx('magnet', { vol: 0.7, rate: 1.3 }); return true;
      case 'lodeFist': add('fist', ev.out + ev.back); sfx('dash', { vol: 0.8, rate: 0.8 }); return true;
      case 'lodePush': add('burst', 0.34, { pol: ev.soft ? 0 : 1 }); if (!ev.soft) add('fil', 0.5, { pol: 1 }); this.loSpark(ev.x, ev.y, 14, 160); sfx('hitHeavy', { vol: 1, rate: 0.6 }); return true;
      case 'lodeBlast': add('burst', 0.34, { pol: 0 }); add('scorch', 2.5); this.loSpark(ev.x, ev.y, 22, 170); sfx('zap', { vol: 0.8, rate: 1.3 }); return true;
      case 'lodeSpark': this.loSpark(ev.x, ev.y, ev.n); sfx('hitHeavy', { vol: 0.5, rate: 1.5 }); return true;
      case 'lodeThrow': this.loSpark(ev.x, ev.y - 24, 8); sfx('dash', { vol: 0.7, rate: 1.3 }); return true;
      case 'lodeYank': sfx('dash', { vol: 0.8, rate: 0.6 }); return true;
      case 'lodePole': add('pole', ev.dur); sfx('magnet', { vol: 0.6, rate: ev.pol > 0 ? 1.5 : 0.8 }); return true;
      case 'lodeSnap': add('snap', 0.25); add('fil', 0.45, { r: 34 }); sfx('hitHeavy', { vol: 0.9, rate: 0.8 }); return true;
      case 'lodePull': add('pull', ev.dur); sfx('magnet', { vol: 0.7, rate: 0.6 }); return true;
      case 'lodeRodHit': add('fil', 0.4, { r: 26, pol: 0 }); this.loSpark(ev.x, ev.y, 9); sfx('hitHeavy', { vol: 0.5, rate: 1.2 }); return true;
      case 'lodeLink': add('link', 0.32); this.loSpark(ev.x1, ev.y1 - 18, 4); sfx('zap', { vol: 0.35, rate: 1.6 }); return true;
      case 'lodeBoltTele': add('btele', ev.dur); return true;
      case 'lodeBolt': add('bolt', 0.3); add('scorch', 2.2); this.loSpark(ev.x, ev.y, 12, 130); sfx('zap', { vol: 0.5, rate: 1.2 }); return true;
      case 'lodeRail': add('rail', 0.45); this.loSpark(ev.x2, ev.y2 - 14, 24, 190); this.loSpark(ev.x1, ev.y1 - 20, 12, 150); sfx('zap', { vol: 1, rate: 0.8 }); return true;
      case 'lodeOver': add('over', ev.dur); sfx('steam', { vol: 0.6 }); return true;
      case 'lodeDrop': { const ps = ev.o.k === 'storm' ? stormPieces(ev.o) : ev.o.ps || []; for (const q of ps) add('drop', 0.9, { x: q.x, y: q.y, rod: ev.o.k === 'rods', i: q.i || 0 }); return true; } // 군주가 쓰러지면 떠 있던 쇠가 떨어진다
    }
    return false;
  },
  drawLodeProj(pr) { const g = this.g, a = Math.atan2(pr.vy, pr.vx), s = (pr.x * 3 + pr.y | 0) >> 3; zigzag(g, pr.x - Math.cos(a) * 12, pr.y - 4 - Math.sin(a) * 12, pr.x, pr.y - 4, s, 0, 4, 0); g.fillStyle = C.e3; g.fillRect(R(pr.x) - 1, R(pr.y) - 5, 3, 3); },
  drawLodeFx(w, dt, ground) {
    const g = this.g, T = w.t, tick = Math.floor(T * 24), me = w.player.y;
    for (const o of this._one ? [] : w.lodeObjs || []) {
      if (o.k === 'scrap') { if (ground) { for (const q of o.ps) this.shadow?.(q.x, q.y + 2, 4); continue; }
        const M = LODE.scrap, hang = o.el >= M.out && o.el < M.out + M.hang, back = o.el >= M.out + M.hang;
        for (const q of o.ps) { const sh = hang ? (hsh(tick, q.i) - 0.5) * 2 * (o.el - M.out) / M.hang : 0, img = scrapImg(q.i, hang ? q.i % 8 : (tick + q.i * 3) % 8);
          if (hang && o.el > M.out + M.hang * 0.45 && (tick + q.i) % 3 === 0) { const a = Math.atan2(o.src.y - q.y, o.src.x - q.x); zigzag(g, q.x, q.y - 10, q.x + Math.cos(a) * 20, q.y - 10 + Math.sin(a) * 20, tick + q.i, 0, 4, 0); } // 되당기기 전: 군주 쪽으로 전기가 튄다
          mid(g, img, q.x + sh, q.y - 10); if (dt > 0 && back && Math.random() < 0.5) this.loSpark(q.x, q.y - 10, 1, 30); }
      } else if (o.k === 'rods') { const M = LODE.rods;
        for (const q of o.ps) { const front = q.y > me; if (ground) this.shadow?.(q.x, q.y + 1, o.down ? 5 : 2 + 4 * Math.min(1, o.el / M.fall)); if (front === ground) continue; // 나보다 앞에 있으면 내 위로
          const u = Math.max(0, (M.fall - o.el) / 0.22), sink = o.t < 0.3 ? (0.3 - o.t) / 0.3 : 0; if (u > 1) continue; const h = R(ROD.height * (1 - sink)); if (h < 1) continue;
          g.drawImage(ROD, 0, 0, ROD.width, h, R(q.x - 4.5), R(q.y + 3 - h - u * 150), ROD.width, h); if (o.down && !sink && (tick + (q.x | 0)) % 5 < 2) zigzag(g, q.x - 5, q.y - 20, q.x + 5, q.y - 12, tick, 0, 4, 0); }
      } else if (o.k === 'storm') { const fade = Math.min(1, o.t / 0.5);
        for (const s of stormPieces(o)) { const behind = s.y < o.y; if (ground) this.shadow?.(s.x, s.y + 2, 4); if (behind !== ground) continue; // 뒤쪽 반은 몸 뒤 · 앞쪽 반은 몸 앞
          g.globalAlpha = fade; mid(g, scrapImg(s.i, (tick >> 1) + s.i & 7), s.x, s.y - 9 + Math.sin(T * 5 + s.i) * 2);
          if ((tick + s.i * 2) % 7 < 2) { const b = s.a - Math.sign(LODE.storm.rings[s.ring].v) * 0.35, rr = Math.hypot(s.x - o.x, (s.y - o.y) / RY); zigzag(g, s.x, s.y - 9, o.x + Math.cos(b) * rr, o.y + Math.sin(b) * rr * RY - 9, tick + s.i, 0, 4, 0); } g.globalAlpha = 1; } }
    }
    const F = this.lofx; if (!F?.length) return;
    for (const f of this._one ? [this._one] : F) { if (!this._one && !ground && f.dz) continue;
      const u = 1 - f.t / f.max, e = f.id != null ? w.enemies.find((x) => x.id === f.id && !x.dead) : null; if (f.id != null && !e) { f.t = 0; continue; }
      const low = f.k === 'fil' || f.k === 'scorch' || f.k === 'gather' || f.k === 'pole' || f.k === 'btele';
      if (f.k === 'burst') { // 몸을 두른 터짐: 뒤쪽 반은 바닥 층 · 앞쪽 반은 공중 층
        const img = burst(R(f.r), Math.min(3, Math.floor(u * 4)), f.pol), h = img.height >> 1, x = R(f.x - img.width / 2), y = R(f.y) - h; if (ground) g.drawImage(img, 0, 0, img.width, h, x, y, img.width, h); else g.drawImage(img, 0, h, img.width, img.height - h, x, y + h, img.width, img.height - h);
      } else if (f.k === 'pull') { // 인력: 파란 쇳가루 결이 바깥에서 군주 쪽으로 거듭 조여 든다 (뒤 반은 몸 뒤)
        const c = (T * 2.4) % 1, img = burst(96, 3 - Math.floor(c * 4), -1), h = img.height >> 1, x = R(e.x - img.width / 2), y = R(e.y) - h; g.globalAlpha = Math.min(0.85, u * 6, f.t * 6); if (ground) { g.drawImage(img, 0, 0, img.width, h, x, y, img.width, h); g.globalAlpha = 1; continue; } g.drawImage(img, 0, h, img.width, img.height - h, x, y + h, img.width, img.height - h); g.globalAlpha = 1;
      } else if (f.k === 'charge' || f.k === 'over') { /* 아래에서 */ }
      else if (low !== ground) continue;
      switch (f.k) {
        case 'fil': g.globalAlpha = 1 - u * u; mid(g, filings(R(f.r), f.pol), f.x, f.y); g.globalAlpha = 1; break;
        case 'scorch': g.globalAlpha = Math.min(1, f.t / 0.8); mid(g, scorch(f.seed % 4), f.x, f.y); g.globalAlpha = 1; break;
        case 'gather': { g.globalAlpha = 0.25 + 0.65 * u; mid(g, filings(R(Math.min(70, f.r)), f.pol), e ? e.x : f.x, e ? e.y : f.y); g.globalAlpha = 1; // 쇳가루가 몸 둘레 땅에 결을 이룬다 · 모이거나(당김) 튄다(밀침)
          if (dt > 0 && Math.random() < 0.7) { const a = Math.random() * TAU, r = f.r * (0.6 + Math.random() * 0.4); this.loFiling(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * RY, 1, f.x, f.y - 20, 0.3, f.pol > 0 ? C.redL : f.pol < 0 ? C.blueL : C.lite); } break; }
        case 'pole': { const p = w.player, late = u > 0.7; f.x = p.x; f.y = p.y; g.globalAlpha = 0.5 + 0.4 * u; mid(g, filings(26, f.pol), p.x, p.y + 1); g.globalAlpha = 1; f.top = true; if (late && dt > 0 && Math.random() < 0.5) this.loSpark(p.x, p.y, 1, 60); break; }
        case 'btele': if (u > 0.35 && tick % 3 === 0) for (let i = 0; i < 2; i++) { const a = hsh(tick, f.seed + i) * TAU; zigzag(g, f.x, f.y, f.x + Math.cos(a) * 14 * u, f.y + Math.sin(a) * 10 * u, tick + i, 0, 3, 0); } break;
        case 'bolt': { const v = Math.floor(f.t * 30), wd = u < 0.35 ? 2 : u < 0.7 ? 1 : 0; zigzag(g, f.x + (hsh(f.seed, 1) - 0.5) * 50, f.y - 190, f.x, f.y, f.seed + v, wd, 11, 1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + f.seed; zigzag(g, f.x, f.y, f.x + Math.cos(a) * f.r * (0.6 + u * 0.4), f.y + Math.sin(a) * f.r * RY * (0.6 + u * 0.4), f.seed + v + i, 0, 4, 0); } break; }
        case 'link': { const v = Math.floor(f.t * 30); zigzag(g, f.x1, f.y1 - 16, f.x2, f.y2 - 16, f.seed + v, u < 0.5 ? 2 : u < 0.8 ? 1 : 0, 7, 1); break; }
        case 'rail': { const a = Math.atan2(f.y2 - f.y1, f.x2 - f.x1), nx = -Math.sin(a), ny = Math.cos(a), L = Math.hypot(f.x2 - f.x1, f.y2 - f.y1), v = Math.floor(f.t * 30), dn = Math.min(L, 44), hz = (d) => d >= dn ? -8 : -20 + 12 * d / dn; // 손에서 나와 사람 가슴 높이로 내려와 예고선 위를 곧게 지난다 · 굵은 번개 한 줄기 + 꼬며 감는 두 줄
          if (u < 0.75) { for (const s of [-1, 1]) { let px = f.x1, py = f.y1 + hz(0); for (let d = 14; d <= L; d += 14) { const o = Math.sin(d * 0.11 + f.t * 40) * s * 9 * (1 - u), x = f.x1 + Math.cos(a) * d + nx * o, y = f.y1 + hz(d) + Math.sin(a) * d + ny * o; zigzag(g, px, py, x, y, v + d, 0, 3, 0); px = x; py = y; } }
            const wd = u < 0.3 ? 4 : u < 0.5 ? 3 : 1, mx = f.x1 + Math.cos(a) * dn, my = f.y1 + Math.sin(a) * dn - 8; zigzag(g, f.x1, f.y1 - 20, mx, my, f.seed + v, wd, 2, 0); zigzag(g, mx, my, f.x2, f.y2 - 8, f.seed + v, wd, 4, 1); }
          else if (dt > 0) for (let i = 0; i < 6; i++) { const d = Math.random() * L; this.loSpark(f.x1 + Math.cos(a) * d, f.y1 - 8 + Math.sin(a) * d, 1, 25); } break; }
        case 'snap': zigzag(g, f.x, f.y - 8, f.x2, f.y2 - 28, f.seed + tick, u < 0.5 ? 1 : 0, 8, 1); break;
        case 'pull': { const p = w.player; if (dt > 0) for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, r = 60 + Math.random() * 120; this.loFiling(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * RY, 1, e.x, e.y - 24, 0.4, i ? C.blueL : C.white); } // 내 발에서 군주까지 쇳가루가 줄지어 끌려간다
          if (dt > 0) this.loFiling(p.x, p.y, 4, e.x, e.y - 24, 0.35, C.blueL); if (tick % 4 < 2) zigzag(g, e.x, e.y - 28, e.x + (p.x - e.x) * 0.35, e.y - 28 + (p.y + 20 - e.y) * 0.35, tick, 0, 7, 1); break; }
        case 'fist': { const M = LODE.fist, el = f.max - f.t, k = el < f.out ? 1 - (1 - el / f.out) ** 2 : Math.max(0, 1 - ((el - f.out) / f.back) ** 2), hx = e.x + (e._bm?.vd || e.dir) * 14, hy = e.y - 26, x = hx + (e.x + Math.cos(f.ang) * f.len - hx) * k, y = hy + (e.y - 8 + Math.sin(f.ang) * f.len - hy) * k;
          const img = sprite(frames('u_lodeFist', 'idle')[((R(f.ang / TAU * 16) % 16) + 16) % 16]); if (k > 0.12) zigzag(g, hx, hy, x - Math.cos(f.ang) * 9, y - Math.sin(f.ang) * 9, f.seed + tick, 0, 5, 0); // 주먹과 몸을 잇는 전기
          this.shadow?.(x, y + 14, 6); if (img) mid(g, img, x, y); break; }
        case 'charge': case 'over': if (ground) break;
          if (f.k === 'over') { if (dt > 0 && Math.random() < 0.6) this.parts.push({ x: e.x + (Math.random() - 0.5) * 26, y: e.y - 18 - Math.random() * 26, vx: (Math.random() - 0.5) * 10, vy: -26, t: 0.8, max: 0.8, color: Math.random() < 0.3 ? '#ffb040' : '#8a8898', g: -8, puff: true, size: 2 }); break; }
          if (dt > 0) for (let i = 0; i < 2; i++) { const a = Math.random() * TAU; this.loFiling(e.x + Math.cos(a) * 46, e.y - 26 + Math.sin(a) * 40, 1, e.x + (e._bm?.vd || 1) * 22, e.y - 24, 0.22, i ? C.e1 : C.e3); }
          if (e.railAim && w.t - e.railAim.t < 0.05) { const A = e.railAim, off = tick % 8; g.fillStyle = 'rgba(255,90,70,0.75)'; for (let d = 26 + off; d < A.len; d += 8) g.fillRect(R(e.x + Math.cos(A.a) * d), R(e.y + Math.sin(A.a) * d), 2, 1); } break; // 겨누는 점선
        case 'drop': { const z = Math.max(0, 9 * (1 - (u * 3) ** 2)); g.globalAlpha = Math.min(1, f.t / 0.3); if (f.rod) g.drawImage(ROD, R(f.x - 4.5), R(f.y - 18)); else mid(g, scrapImg(f.i, f.seed % 8), f.x, f.y - z); g.globalAlpha = 1; break; }
      }
    }
    if (this._one) return;
    if (!ground) { for (const f of F) if (f.k === 'pole') { const p = w.player, u = 1 - f.t / f.max, bob = R(Math.sin(T * 6) * 1.5), img = MAG[f.pol]; mid(g, img, p.x + (u > 0.7 ? (tick & 1) * 2 - 1 : 0), p.y - 40 + bob); } } // 머리 위 말굽자석
    if (ground) return; // 시간은 공중 층에서 한 번만
    for (const f of F) f.t -= dt; this.lofx = F.filter((f) => f.t > 0);
  },
};

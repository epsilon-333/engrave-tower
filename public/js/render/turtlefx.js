// 용암 거북 이펙트 (sim/turtle.js): 용암 브레스 · 화염구슬 · 땅 내려치기 · 구르기 · 용암 가시
// 모양은 도트로: 불은 flameSprite(불꽃 혀) · 빛은 점묘(dfill) · 금은 들쭉날쭉한 도트 · 방울은 2~3칸 덩이 · 땅에는 그을음 자국(addDecal 'scorch')
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';
import { flameSprite, fireConeSprite } from './pxfx.js';

const R = Math.round;
const LAVA = { ink: '#2a0e08', dark: '#7a1a0a', red: '#c8280e', mid: '#ff5a14', hi: '#ffb030', white: '#fff0b0' };
const hsh = (a, b) => { let h = (Math.imul(a + 11, 374761393) + Math.imul(b + 5, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const heatOf = (u) => (u < 0.22 ? 0 : u < 0.55 ? 1 : u < 0.82 ? 2 : 3); // 불꽃 혀: 하얗게 → 노랗게 → 붉게 → 그을음

// 붉은 용암 가시: 밑이 넓고 끝이 뾰족한 들쭉날쭉한 도트 · 한쪽은 그늘 · 가운데 달아오른 결 · 끝은 하얗게
function drawSpike(g, x, y, w, h, seed, lean) {
  x = R(x); y = R(y);
  for (let j = 0; j < h; j++) {
    const k = 1 - j / h, hw = Math.max(0, R(w * k + (hsh(j, seed) - 0.5) * 1.2)), yy = y - j, xx = x + R(lean * j / Math.max(1, h));
    g.fillStyle = LAVA.ink; g.fillRect(xx - hw - 1, yy, hw * 2 + 3, 1);
    if (hw > 0) { g.fillStyle = LAVA.dark; g.fillRect(xx - hw, yy, hw * 2 + 1, 1); g.fillStyle = LAVA.red; g.fillRect(xx - hw, yy, hw + 1, 1); }
    if (hw > 1 && j % 3 !== 2) { g.fillStyle = j > h * 0.55 ? LAVA.hi : LAVA.mid; g.fillRect(xx - R(hw * 0.35), yy, 1, 1); }
  }
  const tx = x + R(lean); g.fillStyle = LAVA.ink; g.fillRect(tx, y - h - 1, 1, 1); g.fillStyle = LAVA.white; g.fillRect(tx, y - h, 1, 1);
}
// 솟은 돌기둥 (16칸 땅 한 칸을 막는다): 들쭉날쭉한 현무암 기둥 · 왼쪽 위가 밝고 오른쪽이 그늘 · 깎인 면 · 작은 용암 금 하나 (seed마다 모양이 다르다)
const ROCK = { ink: '#1a110a', dark: '#2e2226', mid: '#4a3a3c', lite: '#6a5654', hi: '#8e7a72' };
const ROCK_IMG = new Map();
function rockSprite(seed, plain = false, big = false) { // big: 2×2칸을 막는 큰 바위 (거북 돌 솟기 · 2026-12-16 사용자) — 같은 결로 도트를 다시 찍는다 (늘리지 않는다)
  const key = (seed % 6) + (plain ? 10 : 0) + (big ? 20 : 0); if (ROCK_IMG.has(key)) return ROCK_IMG.get(key);
  const Z = big ? 2 : 1, W = 18 * Z - (big ? 2 : 0), H = 26 * Z - (big ? 6 : 0), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const half = [], top = 3 + R(hsh(key, 1) * 3 * Z), lean = (hsh(key, 2) - 0.5) * 3 * Z;
  for (let y = top; y < H; y++) { const k = (y - top) / (H - top), base = (3.5 + k * 4.5) * Z + (y > H - 4 ? 0.8 : 0); half[y] = Math.max(2, base + (hsh(y >> (Z - 1), key + 3) - 0.5) * 1.6 * Z); }
  const cxOf = (y) => W / 2 + lean * (1 - (y - top) / (H - top));
  for (let y = top; y < H; y++) { // 외곽선 + 면
    const hw = half[y], x0 = R(cxOf(y) - hw), x1 = R(cxOf(y) + hw);
    g.fillStyle = ROCK.ink; g.fillRect(x0 - 1, y, x1 - x0 + 2, 1);
    for (let x = x0; x < x1; x++) { const u = (x - x0) / Math.max(1, x1 - x0), facet = ((y + R(hsh(x >> 2, key) * 5)) >> 2) % 2;
      g.fillStyle = u < 0.22 ? (y < top + 6 ? ROCK.hi : ROCK.lite) : u < 0.62 ? (facet ? ROCK.mid : ROCK.lite) : u < 0.85 ? ROCK.mid : ROCK.dark; g.fillRect(x, y, 1, 1); }
  }
  g.fillStyle = ROCK.ink; g.fillRect(R(cxOf(top) - half[top]), top - 1, R(half[top] * 2), 1); // 꼭대기 외곽선
  for (let i = 0; i < 3 * Z; i++) { const y = top + 5 + R(hsh(i, key + 7) * (H - top - 9)), x = R(cxOf(y) + (hsh(i, key + 9) - 0.5) * half[y]); g.fillStyle = ROCK.ink; g.fillRect(x, y, 1, 3); g.fillRect(x + 1, y + 2, 1, 2); } // 금
  if (!plain) { const ly = top + 8 + R(hsh(key, 11) * 8), lx = R(cxOf(ly) + (hsh(key, 12) - 0.3) * half[ly] * 0.6); // 작은 용암 금
  g.fillStyle = LAVA.ink; g.fillRect(lx - 1, ly, 3, 4); g.fillStyle = LAVA.mid; g.fillRect(lx, ly, 1, 3); g.fillStyle = LAVA.hi; g.fillRect(lx, ly + 1, 1, 1); } // 스킬 단계 돌기둥은 용암 금 없이 (plain)
  const out = { c, W, H }; ROCK_IMG.set(key, out); return out;
}
// 갈라진 땅의 금 (점마다 미리 정해 둔다 · 땅에서만): 가지를 치며 뻗는다
function cracks(cx, cy, r, n, world) {
  const lines = [], walk = (x, y, a, L, depth) => {
    const pts = [];
    for (let s = 0; s < L; s++) { a += (Math.random() - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a) * 0.7; if (world && (world.isWaterAt?.(x, y) || world.wallAt?.(x, y))) break; pts.push([R(x), R(y)]);
      if (depth < 1 && s > 4 && Math.random() < 0.035) walk(x, y, a + (Math.random() < 0.5 ? 0.8 : -0.8), L * 0.45, depth + 1); }
    lines.push(pts);
  };
  for (let i = 0; i < n; i++) walk(cx, cy, (i / n) * Math.PI * 2 + Math.random() * 0.6, r * (0.55 + Math.random() * 0.4), 0);
  return lines;
}

// 용암 웅덩이 한 장: 들쭉날쭉한 식은 테 안에 납작한 용암 · 위에 뜬 식은 껍질 조각 사이로 밝은 금 (넓이 = 실제로 데는 넓이 · f 네 장으로 금이 일렁인다)
const lavaPools = new Map();
export function lavaPool(r, seed, f) {
  const key = `${r}|${seed}|${f}`; let c = lavaPools.get(key); if (c) return c;
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const ry = r * 0.56, W = r * 2 + 6, H = Math.ceil(ry * 2) + 6, cx = W / 2, cy = H / 2, ph = [rnd() * 6, rnd() * 6, rnd() * 6], n = Math.max(5, Math.round(r * 0.55)), pts = [];
  for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.95; pts.push([Math.cos(a) * d * r, Math.sin(a) * d * r, rnd()]); }
  c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - cx, dy = (y + 0.5 - cy) / 0.56, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), e = r * (0.9 + 0.07 * Math.sin(a * 3 + ph[0]) + 0.05 * Math.sin(a * 5 + ph[1]) + 0.04 * Math.sin(a * 9 + ph[2])) - d;
    if (e < 0) continue;
    let d1 = 1e9, d2 = 1e9, q = null; for (const p of pts) { const v = Math.hypot(p[0] - dx, p[1] - dy); if (v < d1) { d2 = d1; d1 = v; q = p; } else if (v < d2) d2 = v; }
    const seam = d2 - d1, hot = 0.5 + 0.5 * Math.sin(f * 1.57 + q[2] * 6.28);
    g.fillStyle = e < 1.3 ? '#1a0a08' : e < 2.8 ? '#5a1a10' : seam < 1.3 ? (hot > 0.7 ? '#fff0b0' : '#ffb43c') : seam < 3 ? '#e2571c' : q[2] < 0.55 ? (seam > 5 ? '#4a1a14' : '#7a2412') : '#b83b16';
    g.fillRect(x, y, 1, 1);
  }
  lavaPools.set(key, c); return c;
}

export const TurtleFxMethods = {
  tEmbers(x, y, n, sp = 60, up = 80) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = sp * (0.3 + Math.random() * 0.8); this.parts.push({ x, y, vx: Math.cos(a) * s, vy: -up * (0.4 + Math.random() * 0.8), t: 0.5 + Math.random() * 0.5, max: 1, color: Math.random() < 0.5 ? LAVA.hi : LAVA.mid, g: 160, glow: true, size: 1 }); } },
  tDrops(x, y, n, sp = 90) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = sp * (0.4 + Math.random() * 0.8); this.parts.push({ x, y: y - 3, vx: Math.cos(a) * s, vy: -70 - Math.random() * 90, t: 0.7, max: 0.7, color: Math.random() < 0.6 ? LAVA.mid : LAVA.hi, g: 320, chunk: true, floor: y + 1 + Math.sin(a) * 6 }); } },
  tFlame(x, y, size, life, vx = 0, vy = -30) { (this.tfx ||= []).push({ k: 'flame', x, y, vx, vy, t: life, max: life, s: size, f: (Math.random() * 4) | 0 }); },
  tBurst(x, y, r, n = 8) { // 불꽃 터짐: 가운데서 불꽃 혀가 사방으로 피어오른다
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, s = r * (1.2 + Math.random() * 1.2); this.tFlame(x + Math.cos(a) * 3, y + Math.sin(a) * 2, 4 + Math.random() * 3, 0.45 + Math.random() * 0.2, Math.cos(a) * s, Math.sin(a) * s * 0.6 - 25); }
    (this.tfx ||= []).push({ k: 'glow', x, y, r: r * 1.4, t: 0.35, max: 0.35 });
  },
  turtleEvent(w, ev) {
    const L = (this.tfx ||= []);
    if (ev.t === 'turtleBreath' || ev.t === 'turtleInhale' || ev.t === 'turtleSpit' || (ev.t === 'turtleRoar' && ev.breath)) { // 입에서 나는 것은 그 장면의 입 끝에서
      const q = this.bossTip(w.enemies.find((o) => o.id === ev.id)); if (q) ev = ev.t === 'turtleInhale' ? { ...ev, mx: q.x, my: q.y } : { ...ev, x: q.x, y: q.y }; }
    switch (ev.t) {
      case 'turtleRoar': { // 브레스 준비: 입가에 불씨가 모인다 (불은 입에서만) / 화염구슬 · 가시 준비: 등딱지 틈에서 불티가 솟는다
        if (ev.breath) { this.shake = Math.max(this.shake, 2); this.tEmbers(ev.x, ev.y, 8, 20, 40); (this.tfx ||= []).push({ k: 'glow', x: ev.x, y: ev.y + 8, r: 10, t: 0.5, max: 0.5 }); sfx('hitHeavy', { vol: 0.6, rate: 0.35 }); return true; }
        this.tEmbers(ev.x, ev.y - 16, 10, 40, 110);
        for (let i = 0; i < 3; i++) this.tFlame(ev.x + (Math.random() - 0.5) * 30, ev.y - 18 - Math.random() * 8, 3, 0.5, 0, -40);
        sfx('hitHeavy', { vol: 0.4, rate: 0.35 }); return true; }
      case 'turtleBreath': { // 한 틱: 입에서 부채꼴로 불꽃 혀가 쏟아진다 (입가는 하얗게 · 끝은 붉게 · 그을음)
        let B = L.find((f) => f.k === 'cone' && f.id === ev.id); if (!B) L.push(B = { k: 'cone', id: ev.id, t0: performance.now() / 1000 }); // 불길 한 장이 입에서 이어 뿜어진다 (2026-12-22: 동그란 불덩이 더미 대신)
        Object.assign(B, { x: ev.x, y: ev.y, ang: ev.ang, len: ev.len, arc: ev.arc, t: 0.16, max: 0.16 });
        if (Math.random() < 0.4) { const d = ev.len * (0.3 + Math.random() * 0.7), a = ev.ang + (Math.random() - 0.5) * ev.arc; this.tEmbers(ev.x + Math.cos(a) * d, ev.y + 6 + Math.sin(a) * d * 0.75, 1, 30, 60); }
        if (Math.random() < 0.06) { const d = ev.len * (0.4 + Math.random() * 0.5), a = ev.ang + (Math.random() - 0.5) * ev.arc; this.addDecal?.('scorch', ev.x + Math.cos(a) * d, ev.y + 8 + Math.sin(a) * d * 0.75, 7, 2); }
        if (Math.random() < 0.08) sfx('reaction', { vol: 0.4, rate: 0.5 });
        return true; }
      case 'turtleOrbs': this.tBurst(ev.x, ev.y, 14, 8); this.tEmbers(ev.x, ev.y, 16, 70, 60); sfx('reaction', { vol: 0.7, rate: 0.6 }); return true;
      case 'lavaPop': this.tDrops(ev.x, ev.y, 6, 70); this.tBurst(ev.x, ev.y, 8, 5); return true;
      case 'turtleSlam': // 내려찍었다: 땅이 가지 치며 갈라지고 금 사이로 용암이 끓어오른다 · 금 끝에서 불이 솟는다
        L.push({ k: 'crack', lines: cracks(ev.x, ev.y, ev.r * 0.5, 8, w), t: 1.6, max: 1.6, grow: 0.12, erupt: 0.18 });
        L.push({ k: 'glow', x: ev.x, y: ev.y, r: ev.r * 0.8, t: 0.4, max: 0.4 });
        this.tBurst(ev.x, ev.y, 18, 10); this.gDust?.(ev.x, ev.y, 18, 110, 30); this.gChips?.(ev.x, ev.y, 14, 130); this.tDrops(ev.x, ev.y, 10, 110);
        this.addDecal?.('scorch', ev.x, ev.y + 2, ev.r * 0.55, 3);
        sfx('hitHeavy', { vol: 1, rate: 0.45 }); sfx('crack', { vol: 0.7, rate: 0.7 }); return true;
      case 'turtleStomp': this.gDust?.(ev.x, ev.y, 10, 70); L.push({ k: 'crack', lines: cracks(ev.x, ev.y, 18, 5, w), t: 1.4, max: 1.4, grow: 0.1 }); this.tEmbers(ev.x, ev.y, 8, 50, 70); sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); return true;
      case 'turtleEmber': // 구르는 몸: 뒤로 불꽃이 끌리고 · 지나간 땅은 그을린다
        this.tFlame(ev.x + (Math.random() - 0.5) * 10, ev.y + 2, 3 + Math.random() * 2, 0.35, (Math.random() - 0.5) * 20, -30);
        if (Math.random() < 0.7) this.tEmbers(ev.x, ev.y, 1, 40, 60);
        if (Math.random() < 0.35) this.addDecal?.('scorch', ev.x + (Math.random() - 0.5) * 6, ev.y + 3, 6, 1);
        return true;
      case 'turtleCrash': if (ev.soft) { this.gDust?.(ev.x, ev.y, 6, 50); return true; }
        this.gChips?.(ev.x, ev.y, 16, 120); this.tBurst(ev.x, ev.y - 6, 14, 8); this.tDrops(ev.x, ev.y, 8, 90); this.gDust?.(ev.x, ev.y, 12, 80);
        sfx('hitHeavy', { vol: 1, rate: 0.6 }); return true;
      case 'turtleRollTele': { // 구를 길: 땅이 일직선으로 달아오른다 (점묘 띠 + 가운데 금)
        const len = Math.hypot(ev.x2 - ev.x1, ev.y2 - ev.y1), a = Math.atan2(ev.y2 - ev.y1, ev.x2 - ev.x1), pts = [];
        let off = 0; for (let d = 0; d < len; d += 1) { off += (Math.random() - 0.5) * 0.8; off *= 0.9; pts.push([R(ev.x1 + Math.cos(a) * d - Math.sin(a) * off), R(ev.y1 + Math.sin(a) * d + Math.cos(a) * off * 0.7)]); }
        L.push({ k: 'path', x1: ev.x1, y1: ev.y1, a, len, wd: ev.w, pts, t: ev.dur, max: ev.dur }); return true; }
      case 'turtleSpikeTele': L.push({ k: 'tele', x: ev.x, y: ev.y, r: ev.r, lines: cracks(ev.x, ev.y, ev.r * 1.1, 6, w), t: ev.dur, max: ev.dur }); sfx('crack', { vol: 0.35, rate: 1.2 }); return true;
      case 'turtleSpike': L.push({ k: 'spike', x: ev.x, y: ev.y, r: ev.r, h: ev.h || 1, t: ev.dur + 0.15, max: ev.dur + 0.15, seed: (Math.random() * 1000) | 0 });
        L.push({ k: 'glow', x: ev.x, y: ev.y, r: ev.r * 1.2, t: 0.3, max: 0.3 });
        this.tEmbers(ev.x, ev.y, 10, 50, 130); this.gChips?.(ev.x, ev.y, 8, 90); sfx('hitHeavy', { vol: 0.6, rate: 0.9 }); return true;
      case 'turtleShellIn': this.gDust?.(ev.x, ev.y, 8, 60); this.tEmbers(ev.x, ev.y - 8, 6, 40, 60); sfx('hitHeavy', { vol: 0.5, rate: 0.8 }); return true; // 머리 · 다리를 집어넣는다
      case 'turtleShellOut': this.gDust?.(ev.x, ev.y, 8, 60); sfx('hitHeavy', { vol: 0.4, rate: 0.9 }); return true;
      case 'turtleShellBounce': this.gChips?.(ev.x, ev.y, 8, 100); this.tEmbers(ev.x, ev.y - 4, 5, 70, 60); sfx('hitHeavy', { vol: 0.7, rate: 1.1 }); return true; // 벽 · 돌에 튕겼다
      case 'turtleFlip': this.gDust?.(ev.x, ev.y, 16, 90, 30); this.gChips?.(ev.x, ev.y, 10, 110); sfx('hitHeavy', { vol: 1, rate: 0.5 }); return true; // 벌렁 뒤집혔다
      case 'turtleRockTele': { // 돌이 솟을 자리: 땅이 갈라지고 자갈이 들썩인다 (용암 빛 없이 흙빛)
        L.push({ k: 'rtele', x: ev.x, y: ev.y, z: ev.big ? 2 : 1, lines: cracks(ev.x, ev.y, ev.big ? 22 : 11, ev.big ? 8 : 5, w), t: ev.dur, max: ev.dur }); sfx('crack', { vol: 0.3, rate: 1.4 }); return true; }
      case 'turtleRockRise': this.gChips?.(ev.x, ev.y, ev.big ? 22 : 12, ev.big ? 150 : 120); this.gDust?.(ev.x, ev.y + (ev.big ? 10 : 4), ev.big ? 20 : 10, ev.big ? 100 : 70, 20); sfx('hitHeavy', { vol: 0.7, rate: 0.75 }); sfx('crack', { vol: 0.5, rate: 0.8 }); return true; // 돌기둥이 땅을 뚫고 솟는다
      case 'turtleRockSink': this.gDust?.(ev.x, ev.y + 4, 8, 50, 20); sfx('crack', { vol: 0.35, rate: 0.6 }); return true; // 땅속으로 가라앉는다
      case 'turtleBomb': L.push({ k: 'bomb', x0: ev.x0, y0: ev.y0, x1: ev.x1, y1: ev.y1, h: ev.h, t: ev.dur, max: ev.dur, f: (Math.random() * 4) | 0 }); this.tEmbers(ev.x0, ev.y0, 4, 30, 90); return true; // 화산탄: 등딱지에서 솟는다
      case 'turtleBombLand': L.push({ k: 'crack', lines: cracks(ev.x, ev.y, ev.r * 0.6, 6, w), t: 1.3, max: 1.3, grow: 0.08 }); L.push({ k: 'glow', x: ev.x, y: ev.y, r: ev.r, t: 0.35, max: 0.35 });
        this.tBurst(ev.x, ev.y - 2, 14, 8); this.tDrops(ev.x, ev.y, 7, 80); this.gChips?.(ev.x, ev.y, 6, 90); this.addDecal?.('scorch', ev.x, ev.y + 2, ev.r * 0.6, 2);
        sfx('hitHeavy', { vol: 0.7, rate: 0.7 }); return true;
      case 'turtleCrawl': { // 기어오는 균열: 지나간 땅에 붉은 금이 남는다 (머리에는 불이 끓는다)
        const pts = [], n = Math.max(2, R(Math.hypot(ev.x2 - ev.x1, ev.y2 - ev.y1)));
        for (let i = 0; i <= n; i++) pts.push([R(ev.x1 + (ev.x2 - ev.x1) * i / n + (Math.random() - 0.5) * 1.6), R(ev.y1 + (ev.y2 - ev.y1) * i / n + (Math.random() - 0.5) * 1.2)]);
        L.push({ k: 'crack', lines: [pts], t: 1.1, max: 1.1, grow: 0.02 });
        if (Math.random() < 0.5) this.tFlame(ev.x2 + (Math.random() - 0.5) * 4, ev.y2, 3 + Math.random() * 2, 0.35, 0, -40);
        if (Math.random() < 0.5) this.tEmbers(ev.x2, ev.y2, 1, 30, 70);
        if (Math.random() < 0.15) this.addDecal?.('scorch', ev.x2, ev.y2 + 1, 4, 1);
        if (Math.random() < 0.12) sfx('crack', { vol: 0.25, rate: 1.3 });
        return true; }
      case 'turtleCrawlBurst': // 균열 끝이 터진다: 사방으로 금 · 불기둥처럼 불꽃 혀가 겹쳐 솟는다
        L.push({ k: 'crack', lines: cracks(ev.x, ev.y, ev.r * 0.7, 8, w), t: 1.5, max: 1.5, grow: 0.1, erupt: 0.15 }); L.push({ k: 'glow', x: ev.x, y: ev.y, r: ev.r * 1.1, t: 0.45, max: 0.45 });
        for (let i = 0; i < 6; i++) this.tFlame(ev.x + (Math.random() - 0.5) * 12, ev.y - i * 3, 5 + Math.random() * 3, 0.55 + i * 0.04, (Math.random() - 0.5) * 20, -70 - i * 10);
        this.tBurst(ev.x, ev.y, 16, 9); this.tDrops(ev.x, ev.y, 10, 100); this.addDecal?.('scorch', ev.x, ev.y + 2, ev.r * 0.6, 3);
        sfx('hitHeavy', { vol: 0.9, rate: 0.55 }); sfx('reaction', { vol: 0.5, rate: 0.6 }); return true;
      case 'turtleInhale': { const d = Math.hypot(ev.mx - ev.x, ev.my - ev.y) || 1, T0 = 0.3 + d / 400; // 들이마시기: 불티 · 먼지가 입으로 빨려 든다
        for (let i = 0; i < 3; i++) { const j = i * 4, x = ev.x + (ev.mx - ev.x) * j / d, y = ev.y + (ev.my - ev.y) * j / d; // 줄지어 빨려 드는 바람결 (앞이 밝고 뒤가 어둡다)
          this.parts.push({ x, y, vx: (ev.mx - ev.x) / T0, vy: (ev.my - ev.y) / T0, t: T0, max: T0, color: i === 0 ? '#fff0c8' : i === 1 ? '#d8c4a8' : '#8a7868', g: 0, size: i === 0 ? 2 : 1 }); }
        if (Math.random() < 0.5) this.parts.push({ x: ev.x + 4, y: ev.y + 3, vx: (ev.mx - ev.x) / T0, vy: (ev.my - ev.y) / T0, t: T0, max: T0, color: Math.random() < 0.5 ? LAVA.hi : LAVA.mid, g: 0, glow: true, size: 2 });
        if (Math.random() < 0.3) this.parts.push({ x: ev.x, y: ev.y + 6, vx: (ev.mx - ev.x) / T0 * 0.8, vy: (ev.my - ev.y) / T0 * 0.8, t: T0, max: T0, color: '#7a6a58', g: 0, puff: true, size: 3 }); // 흙먼지
        if (Math.random() < 0.25) L.push({ k: 'glow', x: ev.mx, y: ev.my + 8, r: 9, t: 0.2, max: 0.2 }); // 입 안이 달아오른다
        if (Math.random() < 0.08) sfx('reaction', { vol: 0.25, rate: 0.4 }); return true; }
      case 'turtleSpit': this.tBurst(ev.x, ev.y + 4, 10, 6); this.tEmbers(ev.x, ev.y, 10, 60, 50); this.shake = Math.max(this.shake, 3); sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); return true;
      case 'turtleBallBurst': // 큰 불덩이가 터진다
        L.push({ k: 'crack', lines: cracks(ev.x, ev.y + 4, ev.r * 0.6, 7, w), t: 1.4, max: 1.4, grow: 0.1, erupt: 0.15 }); L.push({ k: 'glow', x: ev.x, y: ev.y + 4, r: ev.r * 1.2, t: 0.45, max: 0.45 });
        this.tBurst(ev.x, ev.y, 22, 12); this.tDrops(ev.x, ev.y + 4, 12, 120); this.tEmbers(ev.x, ev.y, 16, 90, 90); this.addDecal?.('scorch', ev.x, ev.y + 6, ev.r * 0.6, 3);
        sfx('hitHeavy', { vol: 1, rate: 0.5 }); sfx('reaction', { vol: 0.7, rate: 0.55 }); return true;
      case 'turtleSpikeBurst': this.tBurst(ev.x, ev.y - 6 * (ev.h || 1), ev.drops ? 14 : 9, ev.drops ? 9 : 6); this.tDrops(ev.x, ev.y - 8, ev.drops ? 12 : 5, ev.drops ? 110 : 60); this.tEmbers(ev.x, ev.y - 10, 12, 90, 90); // 1단계: 가시가 부서지기만 · 2단계부터 용암 방울이 튄다
        L.push({ k: 'pool', x: ev.x, y: ev.y + 1, r: ev.r * 0.75, t: 2.6, max: 2.6, seed: Math.random() * 100 }); this.addDecal?.('scorch', ev.x, ev.y + 2, ev.r * 0.7, 2);
        sfx('reaction', { vol: 0.6, rate: 0.7 }); return true;
    }
    return false;
  },
  // 솟은 돌기둥: 솟는 동안 땅에서 위로 밀려 나오고(꼭대기부터) · 가라앉을 때는 떨며 땅속으로 (밑은 땅에 묻혀 안 보인다)
  drawTurtleRock(w, rk, dt) {
    const g = this.g, S = rockSprite(rk.seed, rk.plain, rk.big), riseT = 0.22, sinkT = 0.5;
    const vis = rk.st === 'rise' ? Math.min(1, rk.k / riseT) ** 0.6 * 1.08 : rk.st === 'sink' ? Math.max(0, 1 - rk.k / sinkT) : 1;
    const h = Math.max(0, Math.min(S.H, R(S.H * vis))); if (!h) return;
    const bx = R(rk.x - S.W / 2) + (rk.st === 'sink' ? (Math.random() < 0.5 ? -1 : 1) : 0), by = R(rk.y + (rk.big ? 15 : 8));
    g.fillStyle = 'rgba(10,6,4,0.35)'; g.fillRect(bx + 2, by - 1, S.W - 4, 2); // 발치 그늘
    g.drawImage(S.c, 0, 0, S.W, h, bx, by - h, S.W, h);
    if (rk.st === 'sink' && dt > 0 && Math.random() < 0.4) this.parts.push({ x: rk.x + (Math.random() - 0.5) * (rk.big ? 28 : 14), y: rk.y + (rk.big ? 14 : 7), vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.4, max: 0.4, color: '#7a6a58', g: 60, puff: true, size: 2 });
    rk._top = by - h;
  },
  drawLavaProj(pr) {
    const g = this.g, t = performance.now() / 1000;
    if (pr.skind === 'lavaBall') { // 뱉은 큰 불덩이: 넓은 불빛 · 큰 불꽃 혀 · 굵게 끌리는 불꽃
      const [ox, oy] = this.tipOff(pr); this.dfill?.(pr.x + ox, pr.y + oy + 8, 18, 10, '#ff6a1a', 0.3);
      const img = flameSprite(11, (t * 14) | 0, 0, '');
      g.drawImage(img, R(pr.x + ox - img.width / 2), R(pr.y + oy - img.height + 9));
      this.tFlame(pr.x + (Math.random() - 0.5) * 6, pr.y + 2, 4 + Math.random() * 2, 0.35, -pr.vx * 0.2, -pr.vy * 0.2 - 20);
      if (Math.random() < 0.6) this.tEmbers(pr.x, pr.y, 1, 40, 50);
      return;
    }
    if (pr.skind === 'lavaOrb') { // 화염구슬: 점묘 빛 · 타오르는 불덩이 · 뒤로 끌리는 불꽃
      this.dfill?.(pr.x, pr.y + 2, 11, 7, '#ff6a1a', 0.28);
      const img = flameSprite(6, ((t * 12) | 0) + (pr.orbit?.w > 0 ? 0 : 2), 0, '');
      g.drawImage(img, R(pr.x - img.width / 2), R(pr.y - img.height + 6));
      if (Math.random() < 0.7) this.tFlame(pr.x + (Math.random() - 0.5) * 4, pr.y + 1, 3, 0.3, -pr.vx * 0.15, -pr.vy * 0.15 - 20);
      if (Math.random() < 0.4) this.tEmbers(pr.x, pr.y, 1, 30, 40);
      return;
    }
    // 용암 방울: 2~3칸 덩이 · 밝은 점 하나 · 뒤에 불티
    g.fillStyle = LAVA.ink; g.fillRect(R(pr.x) - 2, R(pr.y) - 1, 4, 3); g.fillRect(R(pr.x) - 1, R(pr.y) - 2, 2, 5);
    g.fillStyle = LAVA.mid; g.fillRect(R(pr.x) - 1, R(pr.y) - 1, 2, 2); g.fillStyle = LAVA.white; g.fillRect(R(pr.x) - 1, R(pr.y) - 1, 1, 1);
    if (Math.random() < 0.3) this.parts.push({ x: pr.x, y: pr.y, vx: 0, vy: -10, t: 0.25, max: 0.25, color: LAVA.hi, g: 0, size: 1 });
  },
  drawTurtleFx(w, dt, ground) {
    const L = this.tfx; if (!L?.length) return;
    const g = this.g;
    for (const f of this._one ? [this._one] : L) { if (!this._one && !ground && f.dz) continue;
      const gr = f.k === 'crack' || f.k === 'tele' || f.k === 'pool' || f.k === 'glow' || f.k === 'path' || f.k === 'rtele';
      if (gr !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      if (f.k === 'path') { // 구를 길: 점묘가 앞으로 번지며 짙어지고 · 가운데 금이 달아오른다
        const reach = Math.min(1, u * 2.2) * f.len;
        for (let d = 0; d < reach; d += f.wd * 0.5) this.dfill?.(f.x1 + Math.cos(f.a) * d, f.y1 + Math.sin(f.a) * d * 0.9, f.wd * 0.55, f.wd * 0.32, '#ff3a10', 0.1 + 0.3 * u);
        const n = Math.floor(f.pts.length * Math.min(1, u * 2.2));
        for (let i = 0; i < n; i++) { const [x, y] = f.pts[i]; g.fillStyle = LAVA.ink; g.fillRect(x, y - 1, 1, 3); g.fillStyle = u > 0.7 && (i + ((w.t * 30) | 0)) % 6 < 2 ? LAVA.hi : LAVA.mid; g.fillRect(x, y, 1, 1); }
        continue;
      }
      if (f.k === 'glow') { this.dfill?.(f.x, f.y, f.r, f.r * 0.6, '#ff7a1a', 0.45 * k); continue; } // 땅에 비친 불빛 (점묘)
      if (f.k === 'rtele') { // 돌이 솟을 자리: 흙빛 그늘(점묘) · 뻗는 금 · 들썩이는 자갈 (솟기 직전 더 크게 떤다)
        const z = f.z || 1; this.dfill?.(f.x, f.y + 2 * z, (z > 1 ? 15 : 10) * z, (z > 1 ? 9 : 6) * z, '#1a110a', z > 1 ? 0.35 + 0.45 * u : 0.18 + 0.32 * u);
        const show = Math.min(1, u * 2);
        for (const pts of f.lines) { const n = Math.floor(pts.length * show); for (let i = 0; i < n; i++) { const [x, y] = pts[i]; g.fillStyle = ROCK.ink; g.fillRect(x - 1, y, 3, 1); g.fillStyle = ROCK.hi; g.fillRect(x, y - 1, 1, 1); } }
        for (let i = 0; i < (z > 1 ? 14 : 4); i++) { const a = i * 1.7 + f.x, rr = (z > 1 ? 13 : 5) * (0.4 + (i % 4) * 0.22), j = u > (z > 1 ? 0.2 : 0.6) ? (Math.random() < 0.5 ? -1 : 0) : 0; g.fillStyle = ROCK.ink; g.fillRect(R(f.x + Math.cos(a) * rr) - 1, R(f.y + Math.sin(a) * rr * 0.6) + j - 1, 3, 3); g.fillStyle = ROCK.lite; g.fillRect(R(f.x + Math.cos(a) * rr), R(f.y + Math.sin(a) * rr * 0.6) + j - 1, 1, 1); }
        continue;
      }
      if (f.k === 'crack' || f.k === 'tele') { // 금: 빠르게 뻗고 · 안에서 용암이 빛난다 (예고는 점점 밝아지며 끓는다)
        const show = f.k === 'tele' ? Math.min(1, u * 1.8) : Math.min(1, (f.max - f.t) / f.grow), glow = f.k === 'tele' ? 0.3 + u * 0.7 : Math.min(1, k * 1.6);
        if (f.k === 'tele') this.dfill?.(f.x, f.y, f.r, f.r * 0.6, '#ff3a10', 0.12 + 0.3 * u);
        const a = f.k === 'tele' ? 1 : Math.min(1, k * 2.5);
        g.globalAlpha = a;
        for (const pts of f.lines) { const n = Math.floor(pts.length * show);
          for (let i = 0; i < n; i++) { const [x, y] = pts[i], hot = glow * (1 - i / pts.length * 0.5);
            g.fillStyle = LAVA.ink; g.fillRect(x - 1, y, 3, 1);
            g.fillStyle = hot > 0.75 ? LAVA.white : hot > 0.5 ? LAVA.hi : hot > 0.25 ? LAVA.mid : LAVA.red; g.fillRect(x, y, 1, 1); }
          if (f.erupt && n === pts.length && !pts.done && pts.length > 4 && Math.random() < 0.7) { pts.done = true; const [x, y] = pts[pts.length - 1]; this.tFlame(x, y, 3 + Math.random() * 2, 0.6, 0, -45); this.tEmbers(x, y, 3, 30, 90); } // 금 끝에서 불이 솟는다
          if (f.k === 'tele' && n > 2 && Math.random() < 0.08) { const [x, y] = pts[(Math.random() * n) | 0]; this.parts.push({ x, y, vx: 0, vy: -20, t: 0.3, max: 0.3, color: LAVA.hi, g: 0, size: 1 }); } // 끓는 방울
        }
        g.globalAlpha = 1;
      } else if (f.k === 'pool') { // 식어 가는 용암 자국: 점묘 빛 위에 들쭉날쭉한 용암 방울 몇 덩이 · 가운데가 오래 빛난다
        const rr = f.r * (0.8 + 0.2 * Math.min(1, u * 6)), hot = k > 0.35;
        this.dfill?.(f.x, f.y, rr * 1.2, rr * 0.7, '#ff4a10', 0.25 * k);
        g.globalAlpha = Math.min(1, k * 2);
        for (let b = 0; b < 5; b++) { const a = hsh(b, f.seed | 0) * 6.28, d = b ? rr * (0.35 + 0.3 * hsh(b + 9, f.seed | 0)) : 0, bx = R(f.x + Math.cos(a) * d), by = R(f.y + Math.sin(a) * d * 0.5), br = Math.max(1, R(rr * (b ? 0.28 : 0.42)));
          for (let dy = -R(br * 0.5); dy <= R(br * 0.5); dy++) { const hw = R(br * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((br * 0.5 + 0.5) ** 2))));
            g.fillStyle = LAVA.dark; g.fillRect(bx - hw - 1, by + dy, hw * 2 + 3, 1);
            if (hot) { g.fillStyle = (R(f.t * 5) + dy + b) % 3 ? LAVA.mid : LAVA.hi; g.fillRect(bx - R(hw * 0.6), by + dy, R(hw * 1.2) + 1, 1); } } }
        g.globalAlpha = 1;
        if (hot && Math.random() < 0.06) this.parts.push({ x: f.x + (Math.random() - 0.5) * rr, y: f.y, vx: 0, vy: -25, t: 0.4, max: 0.4, color: LAVA.hi, g: 0, size: 1 });
      } else if (f.k === 'spike') { // 가시 다섯이 땅을 뚫고 솟는다 (튀어 올랐다 조금 내려앉고 · 터지기 직전 떨린다)
        const e1 = Math.min(1, u / 0.12), up = e1 < 1 ? e1 * 1.15 : 1.15 - 0.15 * Math.min(1, (u - 0.12) / 0.1), shake = k < 0.45 ? (Math.random() - 0.5) * 2 : 0;
        const S = [[0, 0, 4.5, 26, 0], [-0.55, 0.2, 2.8, 15, -3], [0.55, 0.15, 2.8, 16, 3], [-0.3, -0.4, 2.2, 11, -2], [0.35, -0.35, 2.2, 12, 2]];
        const z = f.r / 18; // 가시 크기 1.5배 (sim r 27 · 2026-12-16)
        for (const [ox, oy, sw, sh, ln] of S.sort((a, b) => a[1] - b[1])) drawSpike(g, f.x + ox * f.r + shake, f.y + oy * f.r * 0.6, sw * z * (f.h > 1 ? 1.2 : 1), R(sh * z * up * f.h), f.seed + sh, ln * z * f.h);
      } else if (f.k === 'bomb') { // 화산탄: 포물선으로 날아 떨어진다 (떨어질수록 크게 · 뒤로 불꽃)
        const x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * Math.PI) * f.h - (1 - u) * 6;
        const img = flameSprite(R(5 + u * 3), f.f + ((u * 10) | 0), 0, '');
        g.drawImage(img, R(x - img.width / 2), R(y - img.height + 5));
const D = [' kkk ', 'kommk', 'kmwok', 'kookk', ' kkk '], C = { k: LAVA.ink, m: LAVA.mid, w: LAVA.white, o: LAVA.dark || '#8a2a10' }; D.forEach((row, j) => { for (let i = 0; i < 5; i++) if (C[row[i]]) { g.fillStyle = C[row[i]]; g.fillRect(R(x) - 2 + i, R(y) - 2 + j, 1, 1); } }); // 불 속의 둥근 용암 덩이
        if (dt > 0 && Math.random() < 0.7) this.tFlame(x, y + 2, 3, 0.3, 0, 10);
      } else if (f.k === 'cone') {
        const age = performance.now() / 1000 - f.t0, im = fireConeSprite(f.len * Math.min(1, 0.25 + age * 3.2), f.arc, (age * 15) | 0);
        g.save(); g.globalAlpha = Math.min(1, k * 1.6); g.translate(R(f.x), R(f.y)); g.scale(1, 0.75); g.rotate(f.ang); g.drawImage(im, -im.ox, -im.oy); g.restore();
      } else if (f.k === 'flame') { // 불꽃 혀: 날아가며 커지고 · 식으며 붉게 · 끝은 그을음
        f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - dt * 1.2; f.vy *= 1 - dt * 1.2;
        const s = f.grow ? (u < 0.6 ? 2 + (f.grow - 2) * (u / 0.6) : f.grow * (1 - (u - 0.6) / 0.4) + 1) : f.s * (u < 0.3 ? 0.6 + u * 1.3 : 1 - (u - 0.3) * 0.9);
        const img = flameSprite(R(s), f.f + ((u * 8) | 0), heatOf(u), '');
        g.drawImage(img, R(f.x - img.width / 2), R(f.y - img.height + 3));
      }
    }
    if (!this._one) this.tfx = L.filter((f) => f.t > 0);
  },
};

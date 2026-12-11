// 용암 거북 이펙트 (sim/turtle.js): 용암 브레스(불꽃 혀가 부채꼴로) · 화염구슬 · 땅 내려치기(갈라진 땅에 용암 빛) · 구르기 불티 · 용암 가시(붉게 갈라짐 → 솟는 가시 → 터지는 방울)
// 모양은 도트로: 불꽃은 flameSprite · 가시는 들쭉날쭉한 도트 삼각 · 방울은 2~3칸 덩이. Renderer.prototype 에 붙는다 — this 는 Renderer
import { sfx } from '../audio.js';
import { flameSprite } from './pxfx.js';

const R = Math.round;
const LAVA = { ink: '#2a0e08', dark: '#7a1a0a', red: '#c8280e', mid: '#ff5a14', hi: '#ffb030', white: '#fff0b0' };
const hsh = (a, b) => { let h = (Math.imul(a + 11, 374761393) + Math.imul(b + 5, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// 붉은 용암 가시: 밑이 넓고 끝이 뾰족한 들쭉날쭉한 도트 (h: 지금 높이)
function drawSpike(g, x, y, w, h, seed) {
  x = R(x); y = R(y);
  for (let j = 0; j < h; j++) {
    const k = 1 - j / h, hw = Math.max(0, R(w * k + (hsh(j, seed) - 0.5) * 1.2)), yy = y - j;
    g.fillStyle = LAVA.ink; g.fillRect(x - hw - 1, yy, hw * 2 + 3, 1);
    if (hw > 0) { g.fillStyle = LAVA.dark; g.fillRect(x - hw, yy, hw * 2 + 1, 1); g.fillStyle = LAVA.red; g.fillRect(x - hw, yy, hw + 1, 1); }
    if (j % 3 !== 2 && hw > 1) { g.fillStyle = j > h * 0.6 ? LAVA.hi : LAVA.mid; g.fillRect(x - R(hw * 0.4), yy, 1, 1); } // 가운데 달아오른 결
  }
  g.fillStyle = LAVA.ink; g.fillRect(x, y - h - 1, 1, 1); g.fillStyle = LAVA.white; g.fillRect(x, y - h, 1, 1);
}
// 갈라진 땅의 금 (점마다 미리 정해 둔다): 짙은 금 안에 용암 빛
function cracks(cx, cy, r, n, world) {
  const lines = [];
  for (let i = 0; i < n; i++) { let a = (i / n) * Math.PI * 2 + Math.random() * 0.6, x = cx, y = cy; const pts = [], L = r * (0.6 + Math.random() * 0.5);
    for (let s = 0; s < L; s++) { a += (Math.random() - 0.5) * 0.4; x += Math.cos(a); y += Math.sin(a) * 0.7; if (world && (world.isWaterAt?.(x, y) || world.wallAt?.(x, y))) break; pts.push([R(x), R(y)]); }
    lines.push(pts); }
  return lines;
}

export const TurtleFxMethods = {
  tEmbers(x, y, n, sp = 60, up = 80) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = sp * (0.3 + Math.random() * 0.8); this.parts.push({ x, y, vx: Math.cos(a) * s, vy: -up * (0.4 + Math.random() * 0.8), t: 0.5 + Math.random() * 0.4, max: 0.9, color: Math.random() < 0.5 ? LAVA.hi : LAVA.mid, g: 160 }); } },
  tDrops(x, y, n, sp = 90) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = sp * (0.4 + Math.random() * 0.8); this.parts.push({ x, y: y - 3, vx: Math.cos(a) * s, vy: -60 - Math.random() * 80, t: 0.6, max: 0.6, color: Math.random() < 0.6 ? LAVA.mid : LAVA.red, g: 320, chunk: true, floor: y + 1 + Math.sin(a) * 6 }); } },
  turtleEvent(w, ev) {
    const L = (this.tfx ||= []);
    switch (ev.t) {
      case 'turtleRoar': { if (!ev.soft) this.shake = Math.max(this.shake, 3); this.tEmbers(ev.x, ev.y - 14, ev.soft ? 6 : 12, 50, 90); sfx('hitHeavy', { vol: ev.soft ? 0.4 : 0.7, rate: 0.35 }); return true; }
      case 'turtleBreath': { // 한 틱: 입에서 부채꼴로 불꽃 혀가 뻗는다 (날아가며 커지고 · 끝에서 사그라진다)
        for (let i = 0; i < 2; i++) { const a = ev.ang + (Math.random() - 0.5) * ev.arc * 1.6, sp = ev.len / 0.42 * (0.75 + Math.random() * 0.35);
          L.push({ k: 'flame', x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75, t: 0.42, max: 0.42, f: (Math.random() * 4) | 0 }); }
        if (Math.random() < 0.3) this.parts.push({ x: ev.x + Math.cos(ev.ang) * ev.len * 0.7, y: ev.y + 4, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, t: 0.8, max: 0.8, color: '#5a4a44', g: -10, puff: true, size: 3 }); // 그을음
        if (Math.random() < 0.08) sfx('reaction', { vol: 0.35, rate: 0.5 });
        return true; }
      case 'turtleOrbs': this.tEmbers(ev.x, ev.y, 14, 70, 60); sfx('reaction', { vol: 0.6, rate: 0.6 }); return true;
      case 'lavaPop': this.tDrops(ev.x, ev.y, 5, 60); this.tEmbers(ev.x, ev.y, 4, 40, 40); return true;
      case 'turtleSlam': // 앞발로 내려찍었다: 땅이 갈라지고 금 사이로 용암 빛 · 흙 · 불티
        L.push({ k: 'crack', lines: cracks(ev.x, ev.y, ev.r, 8, w), t: 2.2, max: 2.2, grow: 0.12 });
        this.gDust?.(ev.x, ev.y, 16, 90); this.gChips?.(ev.x, ev.y, 12, 120); this.tEmbers(ev.x, ev.y, 14, 90, 110);
        sfx('hitHeavy', { vol: 1, rate: 0.45 }); sfx('crack', { vol: 0.7, rate: 0.7 }); return true;
      case 'turtleStomp': this.gDust?.(ev.x, ev.y, 10, 70); L.push({ k: 'crack', lines: cracks(ev.x, ev.y, 22, 5, w), t: 1.4, max: 1.4, grow: 0.1 }); sfx('hitHeavy', { vol: 0.8, rate: 0.5 }); return true;
      case 'turtleEmber': if (Math.random() < 0.6) this.tEmbers(ev.x, ev.y, 1, 30, 50); if (Math.random() < 0.25) L.push({ k: 'scorch', x: ev.x + (Math.random() - 0.5) * 10, y: ev.y + 3, r: 3 + Math.random() * 3, t: 2.5, max: 2.5 }); return true;
      case 'turtleCrash': this.gChips?.(ev.x, ev.y, ev.soft ? 4 : 14, 110); this.tEmbers(ev.x, ev.y - 6, ev.soft ? 4 : 12, 80, 90); if (!ev.soft) sfx('hitHeavy', { vol: 1, rate: 0.6 }); return true;
      case 'turtleSpikeTele': L.push({ k: 'tele', x: ev.x, y: ev.y, r: ev.r, lines: cracks(ev.x, ev.y, ev.r, 6, w), t: ev.dur, max: ev.dur }); sfx('crack', { vol: 0.35, rate: 1.2 }); return true;
      case 'turtleSpike': L.push({ k: 'spike', x: ev.x, y: ev.y, r: ev.r, t: ev.dur + 0.15, max: ev.dur + 0.15, seed: (Math.random() * 1000) | 0 }); this.tEmbers(ev.x, ev.y, 8, 50, 120); this.gChips?.(ev.x, ev.y, 6, 80); sfx('hitHeavy', { vol: 0.6, rate: 0.9 }); return true;
      case 'turtleSpikeBurst': this.tDrops(ev.x, ev.y - 8, 12, 100); this.tEmbers(ev.x, ev.y - 10, 10, 90, 90); L.push({ k: 'pool', x: ev.x, y: ev.y + 1, r: ev.r * 0.7, t: 2.4, max: 2.4, seed: Math.random() * 100 }); sfx('reaction', { vol: 0.6, rate: 0.7 }); return true;
    }
    return false;
  },
  drawLavaProj(pr) {
    const g = this.g;
    if (pr.skind === 'lavaOrb') { // 화염구슬: 불덩이 + 뒤로 남는 불티
      const img = flameSprite(4, ((performance.now() / 90) | 0) + (pr.orbit?.w > 0 ? 0 : 2), 2, '');
      g.drawImage(img, R(pr.x - img.width / 2), R(pr.y - img.height + 4));
      if (Math.random() < 0.5) this.parts.push({ x: pr.x + (Math.random() - 0.5) * 4, y: pr.y, vx: 0, vy: -20, t: 0.35, max: 0.35, color: Math.random() < 0.5 ? LAVA.hi : LAVA.mid, g: 0 });
      return;
    }
    // 용암 방울: 2~3칸 덩이 · 밝은 점 하나
    g.fillStyle = LAVA.ink; g.fillRect(R(pr.x) - 2, R(pr.y) - 1, 4, 3); g.fillRect(R(pr.x) - 1, R(pr.y) - 2, 2, 5);
    g.fillStyle = LAVA.mid; g.fillRect(R(pr.x) - 1, R(pr.y) - 1, 2, 2); g.fillStyle = LAVA.white; g.fillRect(R(pr.x) - 1, R(pr.y) - 1, 1, 1);
  },
  drawTurtleFx(w, dt, ground) {
    const L = this.tfx; if (!L?.length) return;
    const g = this.g;
    for (const f of L) {
      const gr = f.k === 'crack' || f.k === 'tele' || f.k === 'pool' || f.k === 'scorch';
      if (gr !== !!ground) continue;
      f.t -= dt; const k = Math.max(0, f.t / f.max), u = 1 - k;
      if (f.k === 'crack' || f.k === 'tele') { // 금: 빠르게 뻗고 · 안에서 용암이 빛난다 (예고는 점점 밝아진다)
        const show = f.k === 'tele' ? Math.min(1, u * 1.6) : Math.min(1, (f.max - f.t) / f.grow), glow = f.k === 'tele' ? u : k;
        const a = f.k === 'tele' ? 1 : Math.min(1, k * 2.5);
        for (const pts of f.lines) { const n = Math.floor(pts.length * show);
          for (let i = 0; i < n; i++) { const [x, y] = pts[i]; g.globalAlpha = a; g.fillStyle = LAVA.ink; g.fillRect(x, y, 1, 1);
            if (i % 2 === 0 && glow > 0.15) { g.fillStyle = glow > 0.7 ? LAVA.hi : glow > 0.4 ? LAVA.mid : LAVA.red; g.fillRect(x, y - 1, 1, 1); } } }
        g.globalAlpha = 1;
      } else if (f.k === 'pool' || f.k === 'scorch') { // 식어 가는 용암 자국 · 구른 자리의 그을음: 들쭉날쭉한 도트 덩이
        const rr = f.r, hot = f.k === 'pool' && k > 0.4;
        g.globalAlpha = Math.min(1, k * 2);
        for (let dy = -R(rr * 0.5); dy <= R(rr * 0.5); dy++) { const hw = R(rr * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((rr * 0.5 + 0.5) ** 2))) * (0.85 + 0.25 * hsh(dy, f.seed | 0)));
          g.fillStyle = f.k === 'scorch' ? 'rgba(30,18,14,0.55)' : LAVA.dark; g.fillRect(R(f.x) - hw, R(f.y) + dy, hw * 2 + 1, 1);
          if (hot && Math.abs(dy) < rr * 0.25) { g.fillStyle = (R(f.t * 6) + dy) % 3 ? LAVA.mid : LAVA.hi; g.fillRect(R(f.x) - R(hw * 0.5), R(f.y) + dy, R(hw), 1); } }
        g.globalAlpha = 1;
      } else if (f.k === 'spike') { // 가시 셋~다섯이 솟았다가 터지기 직전 떨린다
        const up = Math.min(1, u / 0.18), shake = k < 0.4 ? (Math.random() - 0.5) * 2 : 0, n = 4;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + f.seed, d = i === 0 ? 0 : f.r * 0.45, sx = f.x + Math.cos(a) * d + shake, sy = f.y + Math.sin(a) * d * 0.5;
          drawSpike(g, sx, sy, i === 0 ? 4 : 2.5, R((i === 0 ? 22 : 13) * up), f.seed + i); }
      } else if (f.k === 'flame') { // 브레스의 불꽃 혀: 날아가며 커지고 끝에서 작아진다
        f.x += f.vx * dt; f.y += f.vy * dt;
        const s = u < 0.7 ? 2 + u * 6 : 6 * (1 - (u - 0.7) / 0.3) + 1, img = flameSprite(R(s), f.f + ((u * 6) | 0), u < 0.5 ? 3 : u < 0.8 ? 2 : 1, '');
        g.drawImage(img, R(f.x - img.width / 2), R(f.y - img.height + 3));
      }
    }
    this.tfx = L.filter((f) => f.t > 0);
  },
};

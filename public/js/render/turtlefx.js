// 용암 거북 이펙트를 렌더러에 잇는 자리 (sim/turtle.js): 'turtle…' 사건은 'mt…' 로 바꿔 render/magmafx.js 가 그린다 · 용암 웅덩이 · 솟은 돌 · 날아다니는 용암 바위 (2026-12-24 다시 씀)
// Renderer.prototype 에 붙는다 — this 는 Renderer
import { spr, disc, mid } from './fxkit.js';
import { kitFxEvent } from './kitfx.js';
import { molten, ribbon } from './magmafx.js';

const R = Math.round;
const LAVA = { ink: '#2a0e08', mid: '#ff5a14', hi: '#ffb030' };
const hsh = (a, b) => { let h = (Math.imul(a + 11, 374761393) + Math.imul(b + 5, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// 솟은 돌기둥 (16칸 땅 한 칸을 막는다): 들쭉날쭉한 현무암 기둥 · 왼쪽 위가 밝고 오른쪽이 그늘 · 깎인 면 · 작은 용암 금 하나 (seed마다 모양이 다르다)
const ROCK = { ink: '#1a110a', dark: '#2e2226', mid: '#4a3a3c', lite: '#6a5654', hi: '#8e7a72' };
const ROCK_IMG = new Map();
function rockSprite(seed, plain = false, big = false) { // 스킬 단계의 돌기둥 (거북의 큰 돌은 fx_turtle.py stn)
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
  turtleEvent(w, ev) { return ev.t === 'lavaPop' ? kitFxEvent(this, w, { ...ev, t: 'mtPop' }) : ev.t?.startsWith?.('turtle') ? kitFxEvent(this, w, { ...ev, t: 'mt' + ev.t.slice(6) }) : false; },
  // 솟은 돌: 솟는 동안 땅에서 위로 밀려 나오고(꼭대기부터) · 가라앉을 때는 떨며 땅속으로 (밑은 땅에 묻혀 안 보인다)
  drawTurtleRock(w, rk, dt) {
    const g = this.g, vis = rk.st === 'rise' ? Math.min(1, rk.k / 0.22) ** 0.6 * 1.06 : rk.st === 'sink' ? Math.max(0, 1 - rk.k / 0.5) : 1, sh = rk.st === 'sink' || rk.st === 'rise' || rk.hotT > 0 && rk.hotT < 0.6 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    if (rk.big) { const h = Math.max(0, Math.min(62, R(62 * vis))); if (!h) return; this.shadow?.(rk.x, rk.y + 9, 21); spr(g, 'mt_stn', rk.hotT > 0 ? 1 : 0, rk.x + sh * (rk.st === 'up' ? 0.6 : 1), rk.y + 8, 32, 62, { h, flip: rk.seed & 1 ? -1 : 1 }); rk._top = rk.y + 8 - h; return; } // 거북의 큰 돌 (2×2칸)
    const S = rockSprite(rk.seed, rk.plain), h = Math.max(0, Math.min(S.H, R(S.H * vis))); if (!h) return;
    const bx = R(rk.x - S.W / 2) + (rk.st === 'sink' ? sh : 0), by = R(rk.y + 8);
    g.fillStyle = 'rgba(10,6,4,0.35)'; g.fillRect(bx + 2, by - 1, S.W - 4, 2); // 발치 그늘
    g.drawImage(S.c, 0, 0, S.W, h, bx, by - h, S.W, h);
    if (rk.st === 'sink' && dt > 0 && Math.random() < 0.4) this.parts.push({ x: rk.x + (Math.random() - 0.5) * 14, y: rk.y + 7, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.4, max: 0.4, color: '#7a6a58', g: 60, puff: true, size: 2 });
    rk._top = by - h;
  },
  // 화염구슬 · 뱉은 불덩이 = 불 꼬리를 끄는 용암 바위 · 용암 방울
  drawLavaProj(pr) {
    const g = this.g, t = this.world.t;
    if (pr.skind === 'lavaOrb' || pr.skind === 'lavaBall') { const big = pr.skind === 'lavaBall', q = big ? 11 : 8, P = [], O = pr.orbit, c = pr.src, [ox, oy] = big ? this.tipOff(pr) : [0, 0]; this.shadow?.(pr.x, pr.y + 12, big ? 9 : 7);
      for (let i = 0; i < 15; i++) { if (O && c) { const s = i * 0.024, a = O.a - O.w * s, rr = O.r - O.vr * s; if (rr < 5) break; P.push([c.x + Math.cos(a) * rr, c.y - 8 + Math.sin(a) * rr * 0.7]); } else { const s = i * 0.02; if (s > t - (pr._t0 ??= t)) break; P.push([pr.x + ox * (1 - i / 13) - pr.vx * s, pr.y + oy * (1 - i / 13) - pr.vy * s]); } }
      ribbon(g, P, q * 1.05, t * 22); mid(g, molten(q, R(t * 14) + (pr.id || 0)), pr.x + ox, pr.y + oy); return; }
    const a = Math.atan2(pr.vy, pr.vx); for (const [k, r, col] of [[2, 1.4, '#d84420'], [1, 2, '#f07c28'], [0, 2.8, '#fcb749']]) mid(g, disc(r, col), pr.x - Math.cos(a) * k * 4, pr.y - Math.sin(a) * k * 4); mid(g, disc(1.4, '#ffe9a0'), pr.x, pr.y); // 용암 방울
  },
  drawTurtleFx() {}, // 이제 render/kitfx.js 가 그린다
};

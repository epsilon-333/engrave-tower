// 렌더러 — 땅에 남는 자국 (2026-12-09 · 사용자: 「스킬이 게임 위에서 일어나는 게 아닌 것 같다 · 현실처럼」)
// 스킬이 땅을 치면 그 자리에 흔적이 남았다가 천천히 사라진다: 불 = 그을음 + 식어 가는 불씨 · 얼음 = 서리 · 번개 = 갈래로 탄 자국
// · 독 = 삭은 얼룩 · 어둠 = 검댕 · 피 = 튄 핏자국 · 빛 = 바랜 자국 · 물 = 젖은 땅 · 무거운 타격 = 움푹 팬 자리와 금.
// 자국은 한 번만 도트로 그려 둔 작은 그림판(밑 그림 + 빛 그림)을 얹는다 · 걸을 수 있는 땅에만(renderer 의 clipTiles 안에서 그린다) · 기본 도형 없이 점 · 디더로.
// this 는 Renderer
import { late } from './late.js';
const CAP = 44;
const rnd = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]; // 바둑판 디더 (가장자리를 성기게)

// 자국 종류: 밑(땅에 스민 색) · 테(가장자리 조각) · 빛(처음 잠깐 · 'lighter') · 줄(갈래 금) · 튐(바깥 방울)
const KIND = {
  scorch: { base: ['#120a06', '#2a1a10', '#3e2a1a'], a: 0.66, glow: ['#ff7a1e', '#ffc04a', '#a83010'], glowN: 0.10, rays: 0, rayCol: '#0c0604', spat: 0, life: 1 },
  crater: { base: ['#1a120a', '#3a2c1e', '#54442e'], a: 0.5, rim: '#a8946e', rays: 0, rayCol: '#120c06', spat: 0.35, spatCol: ['#5a4a36', '#8a7656'], life: 1 },
  scuff: { base: ['#2a2016', '#463828'], a: 0.42, rays: 0, spat: 0.4, spatCol: ['#5a4a36', '#7a6a50'], life: 0.7 },
  frost: { base: ['#cfefff', '#9fd4f0', '#e8f8ff'], a: 0.38, rim: '#ffffff', glow: ['#bff0ff', '#ffffff'], glowN: 0.05, rays: 6, rayCol: '#e8f8ff', spat: 0.3, spatCol: ['#ffffff', '#bfe6f8'], life: 1.2 },
  char: { base: ['#0e0c10', '#24202a'], a: 0.5, glow: ['#fff8a0', '#ffffff', '#c8c8ff'], glowN: 0.0, rays: 5, branch: true, rayCol: '#08060a', rayGlow: '#fff4a0', spat: 0, life: 0.9 },
  acid: { base: ['#1e3a0c', '#3a6a14', '#5a8a20'], a: 0.6, rim: '#a8e050', glow: ['#c8ff60'], glowN: 0.04, rays: 0, spat: 0.45, spatCol: ['#78c428', '#4a7a1a'], life: 1.1 },
  soot: { base: ['#0a0610', '#1e1428', '#2e2040'], a: 0.5, glow: ['#a060ff', '#e0a0ff'], glowN: 0.03, rays: 0, rayCol: '#06040a', spat: 0.3, spatCol: ['#140c1e', '#2a1a3a'], life: 1 },
  blood: { base: ['#3a0408', '#6a0a12', '#8e141e'], a: 0.55, rays: 0, spat: 0.9, spatCol: ['#6a0a12', '#a8162a'], dir: true, life: 1 },
  holy: { base: ['#e8d8a0', '#f8ecc0', '#c8b070'], a: 0.34, glow: ['#fff0a0', '#ffffff'], glowN: 0.08, rays: 8, rayCol: '#fff4c8', spat: 0, life: 0.8 },
  arcane: { base: ['#1a1030', '#3a2860'], a: 0.42, glow: ['#c8a0ff', '#ffffff'], glowN: 0.05, rays: 4, branch: true, rayCol: '#2a1848', rayGlow: '#d0b0ff', spat: 0, life: 0.8 },
  wet: { base: ['#14202a', '#1c2c38'], a: 0.42, rim: '#6a9ab8', rays: 0, spat: 0.5, spatCol: ['#1c2c38', '#2a4458'], life: 1 },
  grave: { base: ['#0c140c', '#1e2a18', '#2e3a22'], a: 0.6, glow: ['#6aff9a'], glowN: 0.04, rays: 0, rayCol: '#060a06', spat: 0.3, spatCol: ['#3a3020', '#d8ccaa'], life: 1 },
};

// 한 번 그리기: 가로 2r · 세로 r(위에서 비스듬히 본 땅) · 가장자리는 들쭉날쭉 + 디더
//   같은 종류 · 크기(3칸씩) · 방향(열여섯)이면 다섯 가지 무늬를 나눠 쓴다 (2026-12-25 렉: 맞을 때마다 새로 그리던 것)
const SPR = new Map();
function paint(kind, r, seed, ang) {
  const K = KIND[kind]; r = Math.max(4, Math.round(r / 3) * 3); seed %= 5; if (K.dir && ang != null) ang = Math.round(ang / Math.PI * 8) * Math.PI / 8; else ang = null;
  const key = `${kind}|${r}|${seed}|${ang ?? ''}`; let S = SPR.get(key); if (S) return S; const W = Math.ceil(r * 2.6) + 4, H = Math.ceil(r * 1.5) + 4, cv = document.createElement('canvas'), gl = K.glow ? document.createElement('canvas') : null; cv.width = W; cv.height = H; if (gl) { gl.width = W; gl.height = H; }
  const g = cv.getContext('2d'), G = gl && gl.getContext('2d'); S = { cv, gl, W, H }; SPR.set(key, S); if (SPR.size > 140) SPR.delete(SPR.keys().next().value); late(cv, () => dab(K, r, seed * 104729 + 11, ang, g, G, W, H)); return S;
}
function* dab(K, r, seed, ang, g, G, W, H) {
  const rr = rnd(seed), cx = W / 2, cy = H / 2, img = g.createImageData(W, H), D = img.data, gimg = G && G.createImageData(W, H);
  const base = K.base.map(hex);
  const lobes = []; for (let i = 0; i < 9; i++) lobes.push(0.72 + rr() * 0.5); // 외곽의 혹 (원이 아니게)
  const edge = (a) => { const u = ((a / (Math.PI * 2)) % 1 + 1) % 1 * 9, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return lobes[i % 9] * (1 - s) + lobes[(i + 1) % 9] * s; };
  const put = (A, x, y, c, al) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; if (A[o + 3] / 255 >= al) return; A[o] = c[0]; A[o + 1] = c[1]; A[o + 2] = c[2]; A[o + 3] = Math.round(al * 255); };
  for (let y = 0; y < H; y++) { if ((y & 15) === 15) yield; for (let x = 0; x < W; x++) {
    const dx = (x - cx) / r, dy = (y - cy) / (r * 0.55), d = Math.hypot(dx, dy); if (d > 1.29) continue; const e = edge(Math.atan2(dy, dx));
    if (d > e * 1.05) continue;
    const u = d / e; // 0 가운데 → 1 가장자리
    const th = (B4[y & 3][x & 3] + 0.5) / 16;
    if (u > 0.55 && (u - 0.55) / 0.5 > th) continue; // 가장자리는 디더로 성기게
    const n = rr();
    const ci = u < 0.35 ? (n < 0.7 ? 0 : 1) : u < 0.75 ? (n < 0.55 ? 1 : n < 0.85 ? 0 : 2) : (n < 0.6 ? 1 : 2);
    put(D, x, y, base[Math.min(base.length - 1, ci)], K.a * (1 - u * 0.35));
    if (gimg && K.glowN && rr() < K.glowN * (1 - u)) put(gimg.data, x, y, hex(K.glow[(rr() * K.glow.length) | 0]), 0.9); // 식어 가는 불씨 · 반짝이는 서리 · 빛 알갱이
  } }
  if (K.rim) { const c = hex(K.rim); for (let i = 0; i < 20 + r; i++) { const a = rr() * Math.PI * 2, e = edge(a) * (0.85 + rr() * 0.2); put(D, Math.round(cx + Math.cos(a) * r * e), Math.round(cy + Math.sin(a) * r * 0.55 * e), c, 0.55); } } // 가장자리에 밀려난 흙 · 서리 테
  if (K.rays) { // 갈래 금 · 그을린 줄 · 탄 자국: 가운데서 바깥으로 지그재그
    const c = hex(K.rayCol), cg = K.rayGlow ? hex(K.rayGlow) : null;
    const walk = (x, y, a, L, depth) => {
      for (let s = 0; s < L; s++) {
        a += (rr() - 0.5) * 0.35; x += Math.cos(a); y += Math.sin(a) * 0.55;
        put(D, Math.round(x), Math.round(y), c, 0.85);
        if (s < L * 0.5) put(D, Math.round(x), Math.round(y) + 1, c, 0.7); // 밑동은 굵게 (머리카락처럼 가늘지 않게)
        if (cg && gimg && s < L * 0.7) put(gimg.data, Math.round(x), Math.round(y) - 1, cg, 0.8);
        if (K.branch && depth < 1 && rr() < 0.05) walk(x, y, a + (rr() < 0.5 ? 0.8 : -0.8), L * 0.45, depth + 1);
      }
    };
    for (let i = 0; i < K.rays; i++) { const a = (i / K.rays) * Math.PI * 2 + rr() * 0.6; walk(cx + Math.cos(a) * r * 0.25, cy + Math.sin(a) * r * 0.14, a, r * (0.35 + rr() * 0.4), 0); }
  }
  if (K.spat) { // 바깥으로 튄 방울 · 흙 부스러기 (방향이 있으면 그쪽으로 길게)
    const cs = K.spatCol.map(hex), n = Math.round(r * K.spat * 1.4) + 3;
    for (let i = 0; i < n; i++) {
      const a = K.dir && ang != null ? ang + (rr() - 0.5) * 1.3 : rr() * Math.PI * 2, d = r * (0.75 + rr() * 0.55), x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.55), s = rr() < 0.3 ? 2 : 1;
      for (let q = 0; q < s; q++) for (let p = 0; p < s; p++) put(D, x + p, y + q, cs[i % cs.length], 0.8);
      if (K.dir) { const tx = Math.round(x - Math.cos(a) * 2), ty = Math.round(y - Math.sin(a) * 1); put(D, tx, ty, cs[0], 0.6); } // 꼬리
    }
  }
  g.putImageData(img, 0, 0); if (G) G.putImageData(gimg, 0, 0);
}

// 성질 · 갈래 · 기술 모양 → 자국 종류
const HEAVY_FX = new Set(['quake', 'smash', 'slam', 'meteor', 'pillar', 'skyfall', 'leap', 'stomp', 'rocks', 'burst', 'impact']);
const SKIP_FX = new Set(['taunt', 'provoke', 'absorb', 'spread', 'roar', 'buff', 'heal', 'shield', 'gravity', 'smoke', 'timestop', 'rage']);
const CLS_KIND = { predator: 'scuff', berserker: 'scuff', // 2026-12-09: 맞은 적이 없는데 땅에 피가 고여 있었다 → 긁힌 자국
  behemoth: 'crater', wild: null, greatsword: 'scuff', thrower: 'scuff', shadowblade: 'soot', hexer: 'soot', necromancer: 'grave', venomHunter: 'acid', dragoon: 'scorch', dragonSage: 'scorch', guardian: 'holy', elementalist: null, spiritcaller: null, ranger: null };
export function markKind(ev, cls) {
  const el = ev.elem, fx = ev.fx;
  if (SKIP_FX.has(fx)) return null;
  if (fx === 'meteor' || el === 'fire' || el === 'lava') return 'scorch';
  if (el === 'ice' || el === 'frost' || fx === 'ice' || fx === 'shatter' || fx === 'zero' || fx === 'crystal') return 'frost';
  if (el === 'lightning' || el === 'shock' || el === 'bolt') return 'char';
  if (el === 'poison' || el === 'acid' || fx === 'fog' || fx === 'miasma') return 'acid';
  if (el === 'dark' || el === 'curse' || el === 'void' || el === 'shadow' || fx === 'doom' || fx === 'corpse') return cls === 'necromancer' ? 'grave' : 'soot';
  if (el === 'blood' || fx === 'blood') return 'blood';
  if (el === 'holy' || el === 'light' || fx === 'holy') return 'holy';
  if (el === 'water' || fx === 'splash') return 'wet';
  if (el === 'arcane') return 'arcane';
  if (cls && CLS_KIND[cls]) return CLS_KIND[cls];
  if (HEAVY_FX.has(fx)) return 'crater';
  return null;
}

export const DecalMethods = {
  dropStream(x1, y1, x2, y2, col, n) { // 핏방울 · 물방울이 x1 → x2로 날아간다 (줄 · 막대 그림 없이 · 2026-12-09)
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, T = Math.min(0.45, 0.12 + d / 400);
    for (let i = 0; i < n; i++) { const dl = i * 0.025, j = (Math.random() - 0.5) * 6; this.parts.push({ x: x1 + j, y: y1 + j * 0.5, vx: (x2 - x1) / T, vy: (y2 - y1) / T - 30, t: T + dl * 0, max: T, color: i % 3 ? col : '#ff6a6a', g: 130, size: 1 + (i % 2), floor: y2 + 10 }); }
  },
  // 자국 하나 남기기: kind · 자리 · 크기(반지름) · 등급(1~5) · 방향(피 튀는 쪽)
  addDecal(kind, x, y, r, tier = 2, ang) {
    const w = this.world; if (!KIND[kind] || x == null || y == null) return;
    if (w && (w.wallAt?.(x, y) || w.solid?.(x, y) || w.isWaterAt?.(x, y))) return; // 땅이 아니면 남지 않는다 (물 · 벽 · 허공)
    r = Math.max(5, Math.min(64, r));
    const L = (this.decals ||= []);
    for (const d of L) if (d.kind === kind && Math.abs(d.x - x) < r * 0.4 && Math.abs(d.y - y) < r * 0.3 && d.r >= r * 0.8) { d.t = Math.min(d.t, 0.3); d.max = Math.max(d.max, 3); return; } // 같은 자리에 또: 새로 그리지 않고 다시 짙게
    const life = (4.5 + tier * 1.3) * (KIND[kind].life || 1);
    L.push({ kind, x, y, r, t: 0, max: life, img: paint(kind, Math.round(r), (Math.random() * 1e9) | 0, ang) });
    if (L.length > CAP) L.shift();
  },
  // 스킬 사건 → 자국 (events.js consume 이 사건마다 부른다)
  groundMark(ev, cls) {
    const T = ev.tier || 2;
    if (ev.t === 'skillAoe') {
      if (!ev.r || (ev.lite && ev.r > 90)) return;
      const k = markKind(ev, cls); if (!k) return;
      const r = Math.min(ev.r * (0.4 + T * 0.06), 20 + T * 5);
      this.addDecal(k, ev.x, ev.y + 2, r, T);
    } else if (ev.t === 'skillCone') {
      const k = markKind(ev, cls) || 'scuff', d = (ev.range || 40) * 0.6;
      this.addDecal(k, ev.x + Math.cos(ev.ang) * d, ev.y + Math.sin(ev.ang) * d * 0.8 + 3, (ev.range || 40) * 0.3, T, ev.ang);
    } else if (ev.t === 'skillLine') { // 줄 전체를 칠하면 검은 막대처럼 보였다 (2026-12-09) → 끝에 하나 + 줄 위에 흩어진 작은 자국 둘
      const k = markKind(ev, cls); if (!k) return;
      const ang = Math.atan2(ev.y2 - ev.y1, ev.x2 - ev.x1), W = Math.min(18, (ev.w || 16) * 0.6);
      this.addDecal(k, ev.x2, ev.y2 + 3, W, T, ang);
      for (let i = 0; i < 2; i++) { const u = 0.3 + Math.random() * 0.45, o = (Math.random() - 0.5) * W; this.addDecal(k, ev.x1 + (ev.x2 - ev.x1) * u - Math.sin(ang) * o, ev.y1 + (ev.y2 - ev.y1) * u + Math.cos(ang) * o * 0.5 + 3, W * 0.5, 1, ang); }
    } else if (ev.t === 'skillSingle') {
      const k = markKind(ev, cls); if (!k || k === 'scuff') return;
      this.addDecal(k, ev.x, ev.y + 4, 8 + T * 2, T, w2ang(this.world, ev));
    }
  },
  // 걸을 수 있는 땅 칸으로 잘린 바닥 층에서 그린다 (renderer)
  drawDecals(g, dt) {
    const L = this.decals; if (!L?.length) return;
    for (const d of L) {
      d.t += dt; const k = d.t / d.max; if (k >= 1) continue;
      const a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, x = Math.round(d.x - d.img.W / 2), y = Math.round(d.y - d.img.H / 2);
      const pop = Math.min(1, d.t / 0.08); // 생기는 순간 아주 잠깐 (번쩍 커지지 않고 바로 스민다)
      g.globalAlpha = a * pop; g.drawImage(d.img.cv, x, y);
      if (d.img.gl && d.t < 1.6) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - d.t / 1.6) ** 1.5 * (0.7 + 0.3 * Math.sin(d.t * 20 + d.x)); g.drawImage(d.img.gl, x, y); g.globalCompositeOperation = 'source-over'; } // 식어 가는 불씨 · 남은 빛
    }
    g.globalAlpha = 1;
    this.decals = L.filter((d) => d.t < d.max);
  },
};
function w2ang(w, ev) { const p = w?.player; return p ? Math.atan2(ev.y - p.y, ev.x - p.x) : 0; }

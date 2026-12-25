// 맵 전체를 한 장의 캔버스로 미리 그린다 (0x72 타일 + 지역 색조)
import { TILE, T_FLOOR, T_WALL, T_LIQUID, T_CRACK, T_BUILD } from '../sim/mapgen.js';
import { sprite } from './assets.js';
import { ZONE_TINT } from '../data/art.js';
import { hasGroundTheme, groundSteps } from './towerground.js';
import { noise } from './fxkit.js';
import { isleSteps, nestStatic } from './skyisle.js';
import { carveMoon } from './moonground.js';
import { carveSun } from './sunground.js';

export function hash(x, y, s = 0) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

const FLOORS = [...Array(20).fill('floor_1'), ...Array(8).fill('floor_5'), 'floor_2', 'floor_3', 'floor_3', 'floor_4', 'floor_6', 'floor_7', 'floor_8'];
const VOID = '#1c1720';

// 한 번에 다 그리기 · mapSteps 는 쉬어 가며 그린다 (바닥이 무너지거나 셔터가 내릴 때 예고하는 동안 미리 그려 둔다 → 바뀌는 순간 끊기지 않게)
export function renderMap(world) { const it = mapSteps(world); for (;;) { const q = it.next(); if (q.done) return q.value; } }
const same = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
// 곧 바뀔 지도를 미리 (tiles 의 칸이 from 이면 to 로) → 바뀌는 순간 mapNow 가 꺼낸다 · 되돌아올 때는 먼저 그려 둔 것을 다시 쓴다
export function mapSoon(R, w, ev) { const T = w.tiles.slice(); for (const i of ev.tiles) if (ev.from == null || T[i] === ev.from) T[i] = ev.to; if ((R.mapOld || []).some((q) => q.w === w && same(q.T, T))) return; R.mapJob = { w, T, it: mapSteps(Object.assign(Object.create(w), { tiles: T })), c: null }; }
export function mapStep(R, ms = 1.8) { const J = R.mapJob; if (!J || J.c) return; if (J.w !== R.world) { R.mapJob = null; return; } const t0 = performance.now(); do { const q = J.it.next(); if (q.done) { J.c = q.value; break; } } while (performance.now() - t0 < ms); }
export function mapNow(R, w) { const J = R.mapJob, O = (R.mapOld ||= []).filter((q) => q.w === w), hit = O.find((q) => same(q.T, w.tiles)); let c = hit?.c; if (!c && J && J.w === w && same(J.T, w.tiles)) { mapStep(R, 1e9); c = J.c; } if (!hit) O.push({ w, T: w.tiles.slice(), c: (c ||= renderMap(w)) }); if (J && same(J.T, w.tiles)) R.mapJob = null; R.mapOld = O.slice(-3); return c; }

function* mapSteps(world) {
  const { tw, th, tiles } = world;
  const z = world.zone;
  const raw = document.createElement('canvas');
  raw.width = tw * TILE; raw.height = th * TILE;
  const g = raw.getContext('2d');
  g.imageSmoothingEnabled = false;
  const at = (x, y) => (x < 0 || y < 0 || x >= tw || y >= th ? T_WALL : tiles[y * tw + x]);
  const solid = (t) => t === T_WALL || t === T_CRACK;
  const open = (t) => !solid(t);
  const face = (x, y) => solid(at(x, y)) && open(at(x, y + 1));
  const put = (name, x, y) => { const s = sprite(name); if (s) g.drawImage(s, x, y); };

  g.fillStyle = VOID; g.fillRect(0, 0, raw.width, raw.height);
  const themed = hasGroundTheme(world); // 탑 · 굴: 땅 · 이끼 · 옛 돌바닥 · 벽을 픽셀로 직접 (render/towerground.js)
  if (themed) {
    yield* groundSteps(world, g);
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (at(x, y) === T_CRACK) crackLines(g, x * TILE, y * TILE);
  } else {
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const t = at(x, y), px = x * TILE, py = y * TILE;
    if (open(t)) {
      const h = hash(x, y);
      put(FLOORS[h % FLOORS.length], px, py);
    } else if (face(x, y)) {
      const l = open(at(x - 1, y)), r = open(at(x + 1, y));
      const h = hash(x, y, 3);
      let name = l && !r ? 'wall_left' : r && !l ? 'wall_right' : 'wall_mid';
      if (name === 'wall_mid' && !world.map.plaza && h % 11 === 0) name = h % 2 ? 'wall_hole_1' : 'wall_hole_2';
      if (name === 'wall_mid' && z && z.id === 'swamp' && h % 7 === 0) name = 'wall_goo';
      put(name, px, py);
      if (t === T_CRACK) crackLines(g, px, py);
    } else {
      // 벽 윗면: 바로 아래가 벽면이면 윗단(캡) 표시
      if (face(x, y + 1)) put('wall_top_mid', px, py);
      if (t === T_CRACK) crackLines(g, px, py);
    }
  }
  // 큰 판석: 바닥 두 칸 × 두 칸을 한 장처럼 (16px마다 이음선이 있어 모눈종이처럼 보이던 것)
  // 짝이 맞는 이웃끼리 사이의 이음선을, 같은 판 안쪽 무늬를 옮겨 덮는다
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    if (!open(at(x, y))) continue;
    const px = x * TILE, py = y * TILE;
    if (x % 2 === 1 && open(at(x - 1, y))) g.drawImage(raw, px + 4, py, 4, TILE, px - 2, py, 4, TILE);
  }
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    if (!open(at(x, y))) continue;
    const px = x * TILE, py = y * TILE;
    if (y % 2 === 1 && open(at(x, y - 1))) g.drawImage(raw, px, py + 4, TILE, 4, px, py - 2, TILE, 4);
  }
  // 바닥 그림자 + 벽 테두리 (밝은 돌 테두리)
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const t = at(x, y), px = x * TILE, py = y * TILE;
    if (open(t)) {
      if (face(x, y - 1)) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(px, py, TILE, 4); }
      if (solid(at(x - 1, y)) && !face(x - 1, y)) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px, py, 3, TILE); }
      continue;
    }
    if (face(x, y)) continue;
    g.fillStyle = '#8f8070';
    if (open(at(x + 1, y))) g.fillRect(px + TILE - 2, py, 2, TILE);
    if (open(at(x - 1, y))) g.fillRect(px, py, 2, TILE);
    if (open(at(x, y - 1))) g.fillRect(px, py, TILE, 2);
    g.fillStyle = '#5e5248';
    if (open(at(x + 1, y))) g.fillRect(px + TILE - 3, py, 1, TILE);
    if (open(at(x - 1, y))) g.fillRect(px + 2, py, 1, TILE);
  }
  }

  if (world.map.plaza) plazaStatic(g, world.map);
  for (const d of world.map.deco) drawDeco(g, d);
  yield;

  if (!z) return raw;
  const out = document.createElement('canvas');
  out.width = raw.width; out.height = raw.height;
  const og = out.getContext('2d');
  og.filter = (!themed && ZONE_TINT[z.id]) || 'none';
  og.drawImage(raw, 0, 0);
  og.filter = 'none';
  // 물·용암은 색조 없이 원래 색으로
  if (world.map.moon) carveMoon(og, world); // 부서진 달 (95층)
  else if (world.map.sun) carveSun(og, world); // 별의 끝의 천문반 (100층)
  else if (z.liquid === 'void') yield* isleSteps(og, world); // 떠 있는 섬: 허공은 비워 두고(하늘은 지도 밑에 그린다) 둘레와 밑동을 깎는다
  else for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (at(x, y) === T_LIQUID) liquid(og, x * TILE, y * TILE, x, y, z, at);
  if (world.map.palace) palaceStatic(og, world.map.palace);
  if (world.map.crypt) cryptStatic(og, world.map.crypt, at);
  if (world.map.nest) nestStatic(og, world.map.nest);
  if (z.gimmick) towerStatic(og, world, at, z);
  if (world.map.ship) shipStatic(og, world, at);
  if (world.map.bridges) for (const b of world.map.bridges) { // 수로 위 돌다리
    const px = b.x * TILE, py = b.y * TILE, has = (dx) => world.map.bridges.some((q) => q.x === b.x + dx && q.y === b.y);
    og.fillStyle = '#6e645a'; og.fillRect(px, py, TILE, TILE); og.fillStyle = '#7e7468'; og.fillRect(px + 1, py + 1, 6, 6); og.fillRect(px + 9, py + 9, 6, 6);
    og.fillStyle = 'rgba(0,0,0,0.25)'; og.fillRect(px, py + 7, TILE, 1); og.fillRect(px + 8, py, 1, TILE);
    if (!has(-1)) { og.fillStyle = '#2a221c'; og.fillRect(px, py, 3, TILE); og.fillStyle = '#9a8e80'; og.fillRect(px, py, 2, TILE); }
    if (!has(1)) { og.fillStyle = '#2a221c'; og.fillRect(px + TILE - 3, py, 3, TILE); og.fillStyle = '#9a8e80'; og.fillRect(px + TILE - 2, py, 2, TILE); }
  }
  return out;
}

// 탑 51~100층: 책장(별의 서고) · 거울 벽의 빛(거울 미궁)
function towerStatic(g, world, at, z) {
  const P = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (z.gimmick === 'library') for (const sh of world.map.climb?.shelves || []) {
    const books = ['#8a2a2a', '#2a4a8a', '#2a6a3a', '#6a4a8a', '#8a6a2a', '#3a5a6a'];
    for (let x = sh.x0; x < sh.x0 + sh.len; x++) {
      const px = x * TILE, py = sh.y * TILE - 8; // 책장은 한 칸 반 높이 (위 칸에 걸친다)
      P('#120c08', px, py, TILE, TILE + 8); P('#5a3a22', px, py + 1, TILE, TILE + 6); P('#7a5232', px, py + 1, TILE, 1);
      for (let row = 0; row < 3; row++) {
        const ry = py + 3 + row * 7;
        P('#2a1a10', px + 1, ry, TILE - 2, 6);
        for (let i = 0; i < 4; i++) { const h = hash(x, sh.y * 7 + row, i), c = books[h % books.length], bw = 2 + (h >> 4) % 2, bx = px + 1 + i * 4 - (h >> 6) % 2; if (bx + bw > px + TILE - 1) continue; P(c, bx, ry + 1 + (h >> 8) % 2, bw, 5 - (h >> 8) % 2); P('#e8d8a8', bx, ry + 2, 1, 1); }
        P('#3a2416', px, ry + 6, TILE, 1);
      }
    }
  }
  if (z.gimmick === 'mirror' && !world.map.coils && world.climb?.f !== 65) for (let y = 1; y < world.th - 1; y++) for (let x = 0; x < world.tw; x++) { // 벽면마다 비스듬한 빛줄기 (거울)
    const t = at(x, y); if (t !== T_WALL || at(x, y + 1) === T_WALL) continue;
    const px = x * TILE, py = y * TILE, h = hash(x, y, 9);
    g.fillStyle = 'rgba(200,225,255,0.22)'; g.fillRect(px, py + 2, TILE, TILE - 4);
    g.fillStyle = 'rgba(255,255,255,0.55)'; for (let k = 0; k < 6; k++) g.fillRect(px + 3 + k + (h % 5), py + 3 + k, 1, 1);
    if (h % 3 === 0) { g.fillStyle = 'rgba(255,255,255,0.4)'; for (let k = 0; k < 4; k++) g.fillRect(px + 9 + k, py + 4 + k, 1, 1); }
  }
}

// 배 갑판: 길게 이어진 널빤지 · 못 · 나무 난간, 아래쪽 바다로 드러난 뱃전(선체)과 물 높이 선
function shipStatic(g, world, at) {
  const { tw, th } = world;
  const plank = ['#9a7046', '#8c6440', '#a47a4c', '#86603c'];
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const t = at(x, y), px = x * TILE, py = y * TILE;
    if (t === T_FLOOR || t === T_BUILD) {
      for (let k = 0; k < 4; k++) {
        const row = y * 4 + k, col = plank[(row * 7 + ((x + row * 3) >> 2)) % 4];
        g.fillStyle = col; g.fillRect(px, py + k * 4, TILE, 4);
        g.fillStyle = 'rgba(40,22,10,0.55)'; g.fillRect(px, py + k * 4 + 3, TILE, 1); // 널빤지 사이 틈
        if ((x + row * 5) % 6 === 0) { g.fillStyle = 'rgba(40,22,10,0.6)'; g.fillRect(px + ((row * 3) % 12), py + k * 4, 1, 3); g.fillStyle = '#5a4a3a'; g.fillRect(px + ((row * 3) % 12) + 2, py + k * 4 + 1, 1, 1); }
      }
      if (at(x, y - 1) === T_WALL) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px, py, TILE, 3); }
    } else if (t === T_WALL) {
      // 난간: 굵은 나무 테 + 기둥
      g.fillStyle = '#24160c'; g.fillRect(px, py, TILE, TILE);
      g.fillStyle = '#6a4226'; g.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
      g.fillStyle = '#8a5a32'; g.fillRect(px + 1, py + 1, TILE - 2, 4);
      g.fillStyle = '#c89a3a'; g.fillRect(px + 1, py + 6, TILE - 2, 1);
      if (x % 3 === 0) { g.fillStyle = '#4a2a16'; g.fillRect(px + 6, py + 7, 4, 8); }
    }
  }
  // 아래쪽 뱃전: 난간 바로 아래 바다 칸에 선체 옆면을 그린다
  for (let y = 0; y < th - 1; y++) for (let x = 0; x < tw; x++) {
    if (at(x, y) !== T_WALL || at(x, y + 1) !== T_LIQUID) continue;
    const px = x * TILE, py = (y + 1) * TILE;
    g.fillStyle = '#24160c'; g.fillRect(px, py, TILE, 14);
    g.fillStyle = '#5a3620'; g.fillRect(px, py, TILE, 12);
    g.fillStyle = '#4a2a16'; g.fillRect(px, py + 4, TILE, 1); g.fillRect(px, py + 8, TILE, 1);
    if (x % 4 === 1) { g.fillStyle = '#1a2a3a'; g.fillRect(px + 5, py + 3, 5, 4); g.fillStyle = '#c89a3a'; g.fillRect(px + 4, py + 2, 7, 1); }
    g.fillStyle = 'rgba(230,246,255,0.5)'; g.fillRect(px, py + 13, TILE, 1);
  }
}

// 망자의 예배당 (50층 사령술사): 닳은 돌길 · 양옆으로 줄지은 무덤 덮개(더러는 깨져 속이 보인다) · 앞쪽의 뼈 제단
const SLAB = ['#0c090f', '#241f2a', '#332d3b', '#433c4d', '#5a5166', '#776c84'];
const RELIEF = ['..kkkkk..', '.kwwwwwk.', 'kwwwwwwwk', 'kwddwddwk', 'kwddwddwk', '.kwwdwwk.', '..kwwwk..', '...kdk...', '....w....', '..wwwww..', '.w..w..w.', '....w....', '...www...', '....w....', '...www...', '....w....', '....w....', '..w...w..', '..w...w..', '..w...w..'];
function cryptStatic(g, c, at) {
  const H = (i, s) => hash(i, s) / 4294967296, dot = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); }, floor = (x, y) => at(Math.floor(x / TILE), Math.floor(y / TILE)) === T_FLOOR;
  // 돌길: 고르지 않은 넓적돌 — 가장자리로 갈수록 빠져 흙이 드러난다
  const mx = c.cx * TILE + 8, X0 = mx - 46, X1 = mx + 46, Y0 = c.y0 * TILE, Y1 = (c.y1 + 1) * TILE;
  for (let y = Y0; y < Y1; y++) { const r = Math.floor(y / 15), fy = y - r * 15, off = H(r, 5) * 24; for (let x = X0; x < X1; x++) { const k = Math.floor((x + off) / 25), fx = x + off - k * 25, id = r * 71 + k, edge = Math.abs((k + 0.5) * 25 - off - mx) / 46, jx = (noise(x, y, 5, 3) - 0.5) * 3; if (H(id, 9) < (edge - 0.42) * 1.5 || !floor(x, y)) continue; const e = Math.min(fx + jx, 24 - fx - jx, fy + jx * 0.6, 14 - fy - jx * 0.6); if (e < 0.6) { dot(x, y, SLAB[0]); continue; } const n = noise(x, y, 4, 8) * 0.6 + noise(x, y, 11, 2) * 0.4, t = H(id, 4) * 0.5 + n * 0.55; dot(x, y, e < 1.7 && (fy < 4 || fx < 4) ? SLAB[4] : t > 0.66 ? SLAB[3] : t > 0.34 ? SLAB[2] : SLAB[1]); } }
  // 무덤 덮개: 길 양옆에 두 줄씩
  let n = 0; for (let y = Y0 + 58; y < Y1 - 40; y += 64) for (const sx of [-128, -78, 78, 128]) { const x0 = mx + sx - 15 + Math.floor(H(++n, 1) * 5) - 2, y0 = y + Math.floor(H(n, 2) * 9) - 4; let ok = true; for (const [a, b] of [[-3, -3], [32, -3], [-3, 48], [32, 48], [15, 22]]) if (!floor(x0 + a, y0 + b)) ok = false; if (ok) tombSlab(g, x0, y0, n, H, dot); }
  // 뼈 제단: 낮은 돌상 위에 해골과 촛농 · 둘레에 흩어진 뼈
  const ax = mx - 34, ay = Y0 + 12; g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(ax - 2, ay + 22, 74, 6);
  for (let y = 0; y < 26; y++) for (let x = 0; x < 68; x++) { const e = Math.min(x, 67 - x, y, 25 - y), chip = noise(x + 50, y + 9, 3, 6) > 0.74 && e < 3; if (chip) continue; const topf = y < 13, q = noise(x, y, 4, 7); dot(ax + x, ay + y, e < 1 ? SLAB[0] : topf ? (y < 2 ? SLAB[5] : q > 0.62 ? SLAB[4] : SLAB[3]) : y === 13 ? SLAB[0] : q > 0.6 ? SLAB[2] : SLAB[1]); }
  const sk = ['.kkkkk.', 'kwwwwwk', 'kwwwwwk', 'kddwddk', 'kwwdwwk', '.kwwwk.', '.kdwdk.'], P = { k: '#17110f', w: '#d8ccaa', d: '#3a2c28' };
  const skull = (x, y, s = 1) => sk.forEach((row, j) => [...row].forEach((ch, i) => { if (P[ch]) dot(x + i * s, y + j, s < 0 ? P[ch] : P[ch]); }));
  for (const [i, x] of [6, 15, 25, 36, 46, 55].entries()) skull(ax + x, ay + 14 + (i % 2)); skull(ax + 30, ay - 1); skull(ax + 24, ay + 3); skull(ax + 37, ay + 2);
  for (const [i, x] of [4, 11, 53, 60].entries()) { const h = 6 + Math.floor(H(i, 13) * 5); g.fillStyle = '#17110f'; g.fillRect(ax + x - 1, ay + 6 - h, 5, h + 2); g.fillStyle = '#cfc4a4'; g.fillRect(ax + x, ay + 7 - h, 3, h); g.fillStyle = '#8a7e68'; g.fillRect(ax + x + 2, ay + 8 - h, 1, h - 1); g.fillStyle = '#1c7a72'; g.fillRect(ax + x, ay + 2 - h, 3, 4); g.fillStyle = '#8ff4da'; g.fillRect(ax + x + 1, ay + 1 - h, 1, 4); }
  for (let i = 0; i < 26; i++) { const x = Math.floor(mx + (H(i, 21) - 0.5) * 300), y = Math.floor(Y0 + 30 + H(i, 22) * (Y1 - Y0 - 60)); if (Math.abs(x - mx) < 50 || !floor(x, y) || !floor(x + 6, y)) continue; const l = 3 + (i % 3); g.fillStyle = '#17110f'; g.fillRect(x - 1, y - 1, l + 4, 4); g.fillStyle = '#a89c80'; g.fillRect(x, y, l + 2, 1); dot(x - 1, y - 1, '#c8bc9a'); dot(x - 1, y + 1, '#c8bc9a'); dot(x + l + 2, y - 1, '#c8bc9a'); dot(x + l + 2, y + 1, '#8a7e68'); }
}
// 무덤 덮개 한 장: 두꺼운 돌 · 누운 해골을 새긴 판 · 셋에 하나는 비스듬히 깨져 속이 비었다
function tombSlab(g, x0, y0, n, H, dot) {
  const W = 30, L = 44, broke = H(n, 3) < 0.36, cut = 14 + H(n, 6) * 14, sl = (H(n, 7) - 0.5) * 0.9, worn = H(n, 8);
  g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(x0 + 2, y0 + L + 3, W, 3); g.fillRect(x0 + W, y0 + 4, 3, L);
  for (let y = 0; y < L + 4; y++) for (let x = 0; x < W; x++) {
    const side = y >= L, e = Math.min(x, W - 1 - x, y, L + 3 - y), nz = noise(x + n * 31, y + n * 17, 3.4, 5); if (e < 2 && nz > 0.78) continue;
    if (side) { dot(x0 + x, y0 + y, y === L ? SLAB[0] : e < 1 ? SLAB[0] : SLAB[1]); continue; }
    const q = y - cut - (x - W / 2) * sl + (nz - 0.5) * 6;
    if (broke && Math.abs(q) < 5.5) { dot(x0 + x, y0 + y, q < -3.6 ? SLAB[1] : q > 3.8 ? SLAB[5] : '#060408'); continue; }
    const inn = Math.min(x - 4, W - 5 - x, y - 4, L - 5 - y); dot(x0 + x, y0 + y, e < 1 ? SLAB[0] : e < 2 ? (y < 3 || x < 3 ? SLAB[5] : SLAB[1]) : inn === 0 ? (y < 6 || x < 6 ? SLAB[1] : SLAB[4]) : nz > 0.7 ? SLAB[4] : nz > 0.3 ? SLAB[3] : SLAB[2]);
  }
  RELIEF.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; const x = 6 + i * 2, y = 9 + Math.round(j * 1.35), q = y - cut - (x - W / 2) * sl; if ((broke && Math.abs(q) < 9) || noise(x + n * 9, y, 3, 4) > 0.78 - worn * 0.2) return; g.fillStyle = ch === 'w' ? SLAB[5] : ch === 'k' ? SLAB[1] : SLAB[0]; g.fillRect(x0 + x, y0 + y, 2, 1); }));
  if (broke) { const y = Math.round(y0 + cut); g.fillStyle = '#7c705c'; g.fillRect(x0 + 9, y, 9, 1); g.fillStyle = '#b4a888'; g.fillRect(x0 + 8, y - 1, 2, 1); g.fillRect(x0 + 17, y - 1, 2, 1); g.fillRect(x0 + 17, y + 1, 2, 1); }
}

// 용궁: 붉은 비단길(금빛 테 · 구름무늬)과 용왕의 옥좌
function palaceStatic(g, p) {
  const rug = ([x0, y0, x1, y1]) => {
    const x = x0 * TILE + 3, y = y0 * TILE + 3, w = (x1 - x0 + 1) * TILE - 6, h = (y1 - y0 + 1) * TILE - 6;
    g.fillStyle = '#1a0a0e'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle = '#7a1824'; g.fillRect(x, y, w, h);
    g.fillStyle = '#9a2834'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    g.fillStyle = '#e8c060'; g.fillRect(x + 3, y + 3, w - 6, 1); g.fillRect(x + 3, y + h - 4, w - 6, 1); g.fillRect(x + 3, y + 3, 1, h - 6); g.fillRect(x + w - 4, y + 3, 1, h - 6);
    g.fillStyle = 'rgba(240,200,110,0.5)';
    for (let yy = y + 9; yy < y + h - 8; yy += 14) for (let xx = x + 8; xx < x + w - 8; xx += 12) { g.fillRect(xx - 2, yy, 5, 1); g.fillRect(xx - 1, yy - 1, 1, 1); g.fillRect(xx + 1, yy - 1, 1, 1); g.fillRect(xx, yy + 1, 1, 1); }
  };
  for (const r of p.rugs) rug(r);
  const tx = p.throne.x * TILE + 8, ty = p.throne.y * TILE + 8;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(tx - 15, ty + 12, 30, 4);
  g.fillStyle = '#1a0a0e'; g.fillRect(tx - 14, ty - 16, 28, 30);
  g.fillStyle = '#b8862e'; g.fillRect(tx - 13, ty - 15, 26, 28);               // 금빛 등받이
  g.fillStyle = '#e8c060'; g.fillRect(tx - 11, ty - 13, 22, 2); g.fillRect(tx - 1, ty - 18, 2, 4); g.fillRect(tx - 4, ty - 17, 8, 2);
  g.fillStyle = '#2a8a6a'; g.fillRect(tx - 2, ty - 10, 4, 4); g.fillStyle = '#8affd8'; g.fillRect(tx - 1, ty - 9, 1, 1); // 비취 구슬
  g.fillStyle = '#7a1824'; g.fillRect(tx - 9, ty - 4, 18, 14);                 // 붉은 방석
  g.fillStyle = '#a8303a'; g.fillRect(tx - 7, ty - 2, 14, 6);
  for (const sx of [-1, 1]) {                                                   // 용머리 팔걸이
    const ax = tx + sx * 13;
    g.fillStyle = '#1a0a0e'; g.fillRect(ax - 3, ty - 2, 6, 12);
    g.fillStyle = '#e8c060'; g.fillRect(ax - 2, ty - 1, 4, 10); g.fillRect(ax - 2 + sx, ty - 3, 4, 3);
    g.fillStyle = '#2a8a6a'; g.fillRect(ax + sx, ty - 2, 1, 1);
  }
}

function crackLines(g, px, py) {
  g.fillStyle = '#0d0b10';
  const cx = px + 7;
  g.fillRect(cx, py + 3, 1, 4); g.fillRect(cx - 1, py + 6, 1, 4); g.fillRect(cx, py + 9, 1, 4); g.fillRect(cx + 1, py + 12, 1, 4);
  g.fillRect(cx - 4, py + 8, 3, 1); g.fillRect(cx + 2, py + 11, 3, 1);
  g.fillStyle = 'rgba(255,220,140,0.55)';
  g.fillRect(cx + 1, py + 4, 1, 2); g.fillRect(cx, py + 10, 1, 2); g.fillRect(cx - 3, py + 9, 2, 1);
}

const LIQ = {
  water: ['rgba(40,110,150,0.78)', 'rgba(140,210,240,0.5)'],
  lava: ['rgba(230,80,20,0.92)', 'rgba(255,210,80,0.8)'],
  snow: ['rgba(225,240,255,0.85)', 'rgba(255,255,255,0.9)'],
  mist: ['rgba(90,70,130,0.55)', 'rgba(170,150,220,0.4)'],
  void: ['rgba(104,168,232,0.97)', 'rgba(236,248,255,0.55)'], // 하늘 정원: 발밑이 하늘
  oil: ['rgba(30,26,22,0.92)', 'rgba(150,128,92,0.45)'], // 태엽 시계탑: 기름 웅덩이
  ink: ['rgba(24,16,40,0.92)', 'rgba(130,100,200,0.45)'], // 별의 서고: 쏟은 먹
};
// 물 · 용암: 칸 모양이 보이지 않게 물가를 들쭉날쭉하게 · 얕은 곳 → 깊은 곳 · 용암은 식은 껍질 조각이 떠 있다 (2026-12-22)
// [물가 그늘, 물가 거품/달아오른 테, 얕은 곳, 가운데, 깊은 곳, 물결]
const LQ = { water: ['#0e2030', '#a8dcee', '#4a9cc4', '#357fae', '#2a6a98', '#5cacd0'], lava: ['#1c0c0a', '#ffe078', '#ff9a2c', '#ee601c', '#d24414', '#ffc048'], snow: ['#7c94b0', '#ffffff', '#e4eef8', '#dae6f2', '#cbdaea', '#ffffff'], mist: ['#181228', '#6c5c9c', '#483a70', '#3e3262', '#342a56', '#8676b8'] }, LQ_RGB = {};
const lh = (x, y, k) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lvn = (x, y, s, k) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), f = X - i, h = Y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (lh(i, j, k) * (1 - u) + lh(i + 1, j, k) * u) * (1 - v) + (lh(i, j + 1, k) * (1 - u) + lh(i + 1, j + 1, k) * u) * v; };
function liquidTile(g, px, py, tx, ty, pal, at) {
  const C = (LQ_RGB[pal[0]] ||= pal.map((c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; })), lava = pal === LQ.lava;
  const im = g.createImageData(TILE, TILE), D = im.data, near = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && at(tx + i, ty + j) !== T_LIQUID) near.push([i, j]);
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const X = tx * TILE + x, Y = ty * TILE + y; let d = 16;
    for (const [i, j] of near) { const dx = i < 0 ? x + 0.5 : i > 0 ? TILE - x - 0.5 : 0, dy = j < 0 ? y + 0.5 : j > 0 ? TILE - y - 0.5 : 0, q = Math.hypot(dx, dy); if (q < d) d = q; }
    d -= lvn(X, Y, 5, 1) * 4.2; const n = lvn(X, Y, 19, 2) * 0.7 + lvn(X, Y, 7, 3) * 0.3, dt = ((X + Y) & 1) * 0.05; let c;
    if (d < 0.2) c = C[0]; else if (d < 1.3) c = C[1];
    else if (lava) { // 껍질: 큰 조각 사이로 밝은 금
      const cx = Math.floor(X / 17), cy = Math.floor(Y / 13); let a1 = 99, a2 = 99, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const e = Math.hypot(X - (cx + i + lh(cx + i, cy + j, 4)) * 17, (Y - (cy + j + lh(cx + i, cy + j, 5)) * 13) * 1.2); if (e < a1) { a2 = a1; a1 = e; id = lh(cx + i, cy + j, 6); } else if (e < a2) a2 = e; }
      const w = a2 - a1; c = d < 3.2 ? C[2] : id < 0.42 && w > 3.4 && d > 5 ? (w < 4.6 ? [110, 34, 16] : lh(X, Y, 8) > 0.86 ? [92, 40, 28] : [62, 24, 20]) : w < 1.2 ? C[5] : n + dt > 0.56 ? C[3] : n + dt > 0.42 ? C[4] : C[3];
    } else c = d < 4 + n * 3 ? C[2] : n + dt > 0.56 ? C[3] : n + dt > 0.4 ? (d < 9 ? C[3] : C[4]) : C[4];
    if (!lava && d > 4 && lh(X >> 2, Y, 9) > 0.975) c = C[5];
    const k = (y * TILE + x) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255;
  }
  g.putImageData(im, px, py);
}
function liquid(g, px, py, x, y, z, at) {
  if (LQ[z?.liquid || 'water']) return liquidTile(g, px, py, x, y, LQ[z?.liquid || 'water'], at);
  const [c0, c1] = LIQ[z?.liquid || 'water'];
  g.fillStyle = c0; g.fillRect(px, py, TILE, TILE);
  for (let i = 0; i < 2; i++) {
    const hh = hash(x, y, i + 20);
    g.fillStyle = c1; g.fillRect(px + (hh % 10), py + 2 + ((hh >> 4) % 12), 3 + (hh >> 9) % 4, 1);
  }
  const edge = (t) => t === T_FLOOR || t === T_BUILD;
  g.fillStyle = 'rgba(0,0,0,0.3)';
  if (edge(at(x, y - 1))) g.fillRect(px, py, TILE, 2);
  g.fillStyle = 'rgba(255,255,255,0.18)';
  if (edge(at(x, y + 1))) g.fillRect(px, py + TILE - 1, TILE, 1);
}

function plazaStatic(g, m) {
  // 양탄자
  for (const r of m.rugs) {
    const x = r.x * TILE + 4, y = r.y * TILE + 4, w = r.w * TILE - 8, h = r.h * TILE - 8;
    g.fillStyle = '#0d0b10'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle = r.c; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,220,150,0.35)'; g.strokeStyle = 'rgba(255,220,150,0.35)';
    g.fillRect(x + 3, y + 3, w - 6, 1); g.fillRect(x + 3, y + h - 4, w - 6, 1); g.fillRect(x + 3, y + 3, 1, h - 6); g.fillRect(x + w - 4, y + 3, 1, h - 6);
    for (let i = x + 8; i < x + w - 8; i += 8) { g.fillRect(i, y + 6, 2, 2); g.fillRect(i, y + h - 8, 2, 2); }
  }
  // 깃발 / 무기 거치대
  for (const d of m.wallDeco) {
    const px = d.x * TILE, py = d.y * TILE;
    if (d.kind === 'banner') { const s = sprite(`wall_banner_${d.c}`); if (s) g.drawImage(s, px, py); }
    if (d.kind === 'rack') {
      g.fillStyle = '#4a3020'; g.fillRect(px - 8, py + 3, 48, 2);
      ['weapon_regular_sword', 'weapon_axe', 'weapon_spear', 'weapon_hammer', 'weapon_bow'].forEach((n, i) => {
        const s = sprite(n); if (!s) return;
        const sc = Math.min(1, 14 / s.height);
        g.drawImage(s, px - 6 + i * 9, py + 1, s.width * sc, s.height * sc);
      });
    }
  }
}

const CRYST = [['....kk.....', '...kwck....', '...kwck.kk.', '..kwwcdkwck', '..kwccdkwck', 'k.kwccdkwcd', 'wkkwccdkccd', 'wckwccdkcdk', 'ccdkccdkcdk', '.kdkcddkdk.', '..kkkkkkk..'], ['.....kk.', '....kwck', '...kwwck', '...kwcdk', '..kwccdk', '..kwcdk.', '.kkwcdk.', 'kwkccdk.', 'kcdkddk.', '.kkkkk..'], ['..k....', '.kwk...', '.kwck.k', 'kwcdkwk', 'kwcdkck', '.kkkkk.']];
export function drawDeco(g, d) {
  const { x, y, v } = d;
  const P = (c, dx, dy, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
  switch (d.kind) {
    // 탑 51~100층
    case 'flower': { const c = ['#ff9ad8', '#fff0a0', '#a8d8ff', '#ffffff'][v]; P('#2a5a2a', 0, -3, 1, 3); P('#3a7a3a', 1, -2, 1, 1); P('#1a1410', -2, -6, 5, 3); P(c, -1, -6, 3, 1); P(c, -2, -5, 1, 1); P(c, 2, -5, 1, 1); P(c, -1, -4, 3, 1); P('#ffe060', 0, -5, 1, 1); break; }
    case 'petal': P('#ffb0d8', -2, 0, 2, 1); P('#ffd0e8', 1, -1, 1, 1); P('#ff9ac8', 3, 1, 2, 1); break;
    case 'cloudTuft': P('#1a2030', -3, -2, 7, 3); P('#ffffff', -2, -2, 5, 2); P('#e0ecf8', -3, -1, 1, 1); P('#c8d8e8', -1, 0, 4, 1); break;
    case 'mirrorShard': P('#1a2030', -2, -4, 5, 5); P('#c8dcf0', -1, -3, 3, 3); P('#ffffff', -1, -3, 1, 1); P('#8aa0c0', 1, -1, 1, 1); P('#e8f4ff', 2, -4, 1, 1); break;
    case 'gear': { P('#1a140e', -3, -3, 7, 7); P('#a88040', -2, -2, 5, 5); P('#d8b060', -2, -2, 5, 1); P('#1a140e', 0, 0, 1, 1); P('#a88040', -4, 0, 1, 1); P('#a88040', 4, 0, 1, 1); P('#a88040', 0, -4, 1, 1); P('#a88040', 0, 4, 1, 1); break; }
    case 'bolt': P('#1a140e', -1, -2, 3, 3); P('#b8b0a0', 0, -1, 1, 1); P('#7a6a58', -1, -2, 1, 1); break;
    case 'book': { const c = ['#8a2a2a', '#2a4a8a', '#2a6a3a', '#6a4a8a'][v]; P('#120e08', -3, -3, 7, 4); P(c, -2, -3, 5, 3); P('#e8dcc0', -2, -1, 5, 1); P('#d8a840', 2, -3, 1, 3); break; }
    case 'scroll': P('#1a140e', -3, -2, 7, 3); P('#e8d8b0', -2, -2, 5, 2); P('#a88a5a', -3, -2, 1, 2); P('#a88a5a', 3, -2, 1, 2); P('#8a3a2a', 0, -2, 1, 2); break;
    case 'starDust': P('#dce8ff', 0, -1, 1, 1); P('#9ab0ff', -3, 1, 1, 1); P('#ffffff', 2, 0, 1, 1); break;
    case 'lightShard': P('#2a2010', -1, -5, 3, 6); P('#fff0b0', 0, -4, 1, 4); P('#ffffff', 0, -4, 1, 1); P('#d8b040', -1, -1, 1, 1); break;
    case 'featherGold': P('#1a1410', -3, -1, 7, 2); P('#fff4d8', -2, -1, 5, 1); P('#e8c060', 2, 0, 2, 1); P('#c89a40', -3, 0, 1, 1); break;
    case 'moss': P('#4a7a3a', -2, 0, 4, 1); P('#5f9a48', -1, -1, 2, 1); P('#3a5a2a', 1, 1, 2, 1); break;
    // 바닷속
    case 'kelp': { const hgt = 9 + v * 3; for (let i = 0; i < hgt; i++) { const sx = Math.round(Math.sin(i * 0.5 + v) * 1.2); P('#1e3a1e', sx - 1, -i, 3, 1); P(i % 3 ? '#3a7a3a' : '#4e9a48', sx, -i, 1, 1); } for (let i = 2; i < hgt; i += 3) { const sx = Math.round(Math.sin(i * 0.5 + v) * 1.2); P('#5aaa50', sx + 1, -i, 2, 1); P('#5aaa50', sx - 2, -i - 1, 2, 1); } break; }
    case 'coralFan': { const col = ['#e86a7a', '#f0a050', '#c85ab8', '#ff8a6a'][v]; P('#1a1410', -4, -7, 9, 7); for (let i = 0; i < 4; i++) P(col, -3 + i * 2, -6 + (i % 2), 1, 6); P(col, -3, -6, 7, 1); P('#ffffff', -2, -6, 1, 1); P('#5a3a2a', 0, -1, 1, 2); break; }
    case 'coralBranch': { const col = ['#ff7a8a', '#ffb070', '#e080d8', '#ff9a7a'][v]; P('#1a1410', -1, -8, 3, 9); P(col, 0, -8, 1, 8); P('#1a1410', -4, -6, 4, 2); P(col, -3, -6, 3, 1); P(col, -3, -8, 1, 2); P('#1a1410', 1, -5, 4, 2); P(col, 2, -5, 2, 1); P(col, 3, -7, 1, 2); break; }
    case 'seaShell': P('#1a1410', -2, -2, 5, 3); P('#f0d8c0', -1, -2, 3, 2); P('#c89a7a', 0, -1, 1, 1); break;
    case 'starfish': P('#e8603a', 0, -3, 1, 5); P('#e8603a', -2, -1, 5, 1); P('#e8603a', -1, 0, 1, 1); P('#e8603a', 1, 0, 1, 1); P('#ffb08a', 0, -1, 1, 1); break;
    case 'seaRock': P('#1a1410', -3, -2, 6, 3); P('#6a707a', -2, -2, 4, 2); P('#8a9098', -2, -2, 2, 1); break;
    case 'glowPlant': P('#2a4a5a', 0, -5, 1, 5); P('#7af0ff', -1, -6, 3, 2); P('#ffffff', 0, -6, 1, 1); P('#5ac8e8', 2, -3, 1, 1); break;
    case 'lakeWeed': P('#3a6a3a', 0, -6, 1, 6); P('#4a8a42', -2, -4, 2, 1); P('#4a8a42', 1, -3, 2, 1); P('#3a6a3a', 2, -5, 1, 3); break;
    case 'fern': P('#3e7a32', 0, -4, 1, 4); P('#5aa048', -2, -3, 2, 1); P('#5aa048', 1, -2, 2, 1); P('#5aa048', -2, -1, 2, 1); break;
    case 'pebble': P('#0d0b10', -2, -1, 4, 3); P('#7a6a5a', -1, -1, 2, 2); P('#a8988a', -1, -1, 1, 1); break;
    case 'glowshroom': P('#e8e0d0', 0, -2, 1, 3); P('#0d0b10', -2, -4, 5, 2); P(v % 2 ? '#5affd0' : '#8affa0', -1, -4, 3, 1); P('#ffffff', 0, -4, 1, 1); break;
    case 'reed': P('#5a7a2a', 0, -6, 1, 6); P('#4a6a22', 2, -5, 1, 5); P('#8a6a3a', 0, -7, 1, 2); break;
    case 'lily': P('#3a7a3a', -2, 0, 5, 2); P('#e88ab8', 0, -1, 1, 1); break;
    case 'ember': P('#ff7a2a', 0, 0, 2, 1); P('#ffd24a', 0, 0, 1, 1); break;
    case 'bone': case 'skullDeco': { const s = sprite('skull'); if (s && v % 2 === 0) g.drawImage(s, x - 8, y - 12); else { P('#d8d2bf', -3, 0, 6, 1); P('#d8d2bf', -4, -1, 1, 3); P('#d8d2bf', 2, -1, 1, 3); } break; }
    case 'crystalR': case 'crystalB': case 'icicle': { const c = d.kind === 'crystalR' ? { k: '#1a0c10', w: '#ffd0a8', c: '#ff6e30', d: '#a82c18' } : d.kind === 'crystalB' ? { k: '#0e1824', w: '#f2fcff', c: '#86d8f8', d: '#3c88bc' } : { k: '#1c3448', w: '#ffffff', c: '#c4ecfc', d: '#7cb8d8' }, L = d.kind === 'icicle' ? CRYST[2] : CRYST[v & 1]; L.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') P(c[r[i]], i - (r.length >> 1), j - L.length + 1); }); break; } // 깨진 수정 무더기
    case 'tomb': P('#0d0b10', -4, -9, 9, 10); P('#6a6478', -3, -8, 7, 8); P('#8a849a', -3, -8, 7, 1); P('#4a4458', 0, -6, 1, 4); P('#4a4458', -1, -5, 3, 1); break;
    case 'candle': P('#e8e0c8', 0, -3, 2, 3); P('#ffd24a', 0, -5, 1, 2); break;
    case 'brazier': { // 결투장 화로: 돌 받침 · 쇠 그릇 · 숯불
      P('#0d0b10', -4, -9, 9, 11); P('#5a5048', -2, -3, 5, 5); P('#7a6e62', -2, -3, 1, 5); P('#3a322c', 2, -3, 1, 5);
      P('#3a3036', -4, -7, 9, 3); P('#6a5e58', -4, -7, 9, 1);
      P('#c83a1a', -3, -9, 7, 2); P('#ff8a2a', -2, -10, 5, 2); P('#ffd24a', -1 + v, -11, 2, 2); P('#fff2b0', v, -11, 1, 1);
      P('#2a2224', -3, 1, 7, 1);
      break;
    }
    case 'coral': { // 산호 (용궁)
      const c = ['#ff7a8a', '#ff9a5a', '#c86aff', '#5ad8c8'][v % 4];
      P('#1a1410', -1, -7, 3, 8); P(c, 0, -6, 1, 7); P('#1a1410', -4, -5, 3, 2); P(c, -3, -5, 2, 1); P('#1a1410', 2, -4, 3, 2); P(c, 2, -4, 2, 1); P('#ffffff', 0, -6, 1, 1);
      break;
    }
    case 'chalk': { // 먼저 오른 사람이 남긴 분필 화살표 (v: 0 오른쪽 · 1 위 · 2 왼쪽 · 3 아래)
      const c = 'rgba(236,230,214,0.75)';
      if (v === 0) { P(c, -4, 0, 7, 1); P(c, 1, -2, 1, 1); P(c, 2, -1, 1, 1); P(c, 2, 1, 1, 1); P(c, 1, 2, 1, 1); }
      else if (v === 2) { P(c, -3, 0, 7, 1); P(c, -1, -2, 1, 1); P(c, -2, -1, 1, 1); P(c, -2, 1, 1, 1); P(c, -1, 2, 1, 1); }
      else if (v === 1) { P(c, 0, -4, 1, 7); P(c, -2, -2, 1, 1); P(c, -1, -3, 1, 1); P(c, 1, -3, 1, 1); P(c, 2, -2, 1, 1); }
      else { P(c, 0, -3, 1, 7); P(c, -2, 1, 1, 1); P(c, -1, 2, 1, 1); P(c, 1, 2, 1, 1); P(c, 2, 1, 1, 1); }
      P(c, 4, 3, 1, 1); P(c, 5, 3, 1, 1); break; // 작은 S 자 서명
    }
  }
}

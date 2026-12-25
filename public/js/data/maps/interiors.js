// 안쪽 세계: 잊힌 미궁 (직접 만든 생성기)과 그 지역 정보.
// 동굴 · 구멍 · 던전은 기존 동굴 생성기(generateField)를 크기만 바꿔 쓴다.
import { TILE, T_FLOOR, T_WALL, T_LIQUID, T_CRACK } from '../../sim/mapgen.js';
import { createRng } from '../../sim/rng.js';

export const LABY_ZONE = {
  id: 'labyrinth', name: '잊힌 미궁', floor: 3, rec: 22, pal: ['#3a3440', '#443e4a', '#322c38'], wall: ['#16121c', '#2e2836', '#4a4256'], liquid: 'water', liquidPal: ['#1d3a4a', '#2a5a6a'],
  dark: 0.66, deco: ['bone', 'candle', 'pebble', 'skullDeco'], portal: '#b58aff', pool: ['bandit', 'shieldDemon', 'chortShaman', 'skeleton'], regions: ['잊힌 미궁'], elite: 'labyrinthLord',
};
const base = (tw, th) => ({ tw, th, tiles: new Uint8Array(tw * th).fill(T_WALL) });

// 잊힌 미궁: 세 칸 너비 통로의 미로 (갈림길이 조금 이어져 있다). 가운데 군주의 방, 막다른 길 끝에 상자
export function buildLabyrinth(zone, seed) {
  const rng = createRng(seed ^ 0x1abe), CW = 23, CH = 17, C = 4; // 칸 하나 = 3칸 통로 + 1칸 벽
  const tw = CW * C + 1, th = CH * C + 1, m = base(tw, th), t = m.tiles;
  const I = (x, y) => y * tw + x, setT = (x, y, v) => { if (x > 0 && y > 0 && x < tw - 1 && y < th - 1) t[I(x, y)] = v; };
  const cell = (cx, cy, v = T_FLOOR) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) setT(cx * C + 1 + x, cy * C + 1 + y, v); };
  const open = (cx, cy, dx, dy) => { for (let k = 0; k < 3; k++) { if (dx) setT(cx * C + 1 + (dx > 0 ? 3 : -1), cy * C + 1 + k, T_FLOOR); else setT(cx * C + 1 + k, cy * C + 1 + (dy > 0 ? 3 : -1), T_FLOOR); } };
  const seen = new Uint8Array(CW * CH), deg = new Uint8Array(CW * CH);
  const ccx = (CW / 2) | 0, ccy = (CH / 2) | 0;
  const inCenter = (cx, cy) => Math.abs(cx - ccx) <= 1 && Math.abs(cy - ccy) <= 1;
  // 미로 파기 (뒤로 돌아가며)
  const sx = ccx, sy = CH - 1, stack = [[sx, sy]]; seen[sy * CW + sx] = 1; cell(sx, sy);
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < CW && ny < CH && !seen[ny * CW + nx]; });
    if (!nb.length) { stack.pop(); continue; }
    const [dx, dy] = rng.pick(nb), nx = cx + dx, ny = cy + dy;
    seen[ny * CW + nx] = 1; cell(nx, ny); open(cx, cy, dx, dy); deg[cy * CW + cx]++; deg[ny * CW + nx]++;
    stack.push([nx, ny]);
  }
  // 고리 몇 개 (막다른 길만 있으면 지루하다) · 일부는 부서지는 벽(지름길)
  const secrets = [];
  for (let k = 0; k < 40; k++) {
    const cx = rng.int(0, CW - 2), cy = rng.int(0, CH - 1);
    const wx = cx * C + 4, wy = cy * C + 2;
    if (t[I(wx, wy)] !== T_WALL) continue;
    if (k % 4 === 0) { setT(wx, wy, T_CRACK); setT(wx, wy - 1, T_WALL); setT(wx, wy + 1, T_WALL); secrets.push({ x: wx, y: wy }); }
    else for (let j = 0; j < 3; j++) setT(wx, cy * C + 1 + j, T_FLOOR);
  }
  // 가운데 군주의 방 (3×3 칸을 하나로)
  for (let y = (ccy - 1) * C + 1; y <= (ccy + 1) * C + 3; y++) for (let x = (ccx - 1) * C + 1; x <= (ccx + 1) * C + 3; x++) setT(x, y, T_FLOOR);
  // 막다른 길 → 상자
  const chests = [], camps = [], deco = [];
  for (let cy = 0; cy < CH; cy++) for (let cx = 0; cx < CW; cx++) {
    if (inCenter(cx, cy) || (cx === sx && cy === sy)) continue;
    const x = cx * C + 2, y = cy * C + 2;
    let walls = 0; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (t[I(x + dx, y + dy)] === T_WALL) walls++;
    if (walls >= 3 && rng.chance(0.55)) chests.push({ x, y, rich: rng.chance(0.25), trap: rng.chance(0.25) });
    else if (rng.chance(0.13) && Math.hypot(cx - sx, cy - sy) > 3) camps.push({ x, y, type: rng.pick(zone.pool), n: rng.int(2, 3), region: 0 });
    if (rng.chance(0.3)) deco.push({ x: x * TILE + rng.int(-10, 10), y: y * TILE + rng.int(-10, 10), kind: rng.pick(zone.deco), v: rng.int(0, 3) });
  }
  const lair = { x: ccx * C + 2, y: ccy * C + 2 };
  const start = { x: sx * C + 2, y: sy * C + 2 };
  const regions = new Int8Array(tw * th).fill(0);
  return { ...m, start, lair, stairs: null, camps, champions: [], chests, secrets, deco, regions,
    regionInfo: [{ name: '잊힌 미궁', x: lair.x, y: lair.y, types: zone.pool, place: true }], camp: [], merchant: [], goblins: [] };
}


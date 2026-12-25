// 탑 안 · 굴 바닥을 픽셀로 직접 그린다 (예전: 0x72 판석 타일에 색조만 입혀 모든 구역이 같은 격자로 보였다)
// 구역마다: 땅(노이즈 3색 · 디더링) → 덮개(이끼 · 물이끼 · 재 · 눈 · 풀) → 옛 돌바닥(불규칙한 판석, 구역마다 남은 정도가 다르다)
// → 벽 가까이 그늘 → 작은 것(자갈 · 금 · 풀 · 버섯 · 뼈 · 불씨 금 …) · 벽면(바위 층 · 벽돌) · 벽 윗면(바위 덩어리)
import { moonGround } from './moonground.js';
import { sunGround } from './sunground.js';
import { TILE, T_WALL, T_CRACK } from '../sim/mapgen.js';
import { TOMB, tombAt } from './tomb.js';

function hash(x, y, s = 0) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}
const rnd = (x, y, s) => hash(x, y, s) / 4294967296;
const sm = (t) => t * t * (3 - 2 * t);
function noise(x, y, sc, salt) { // 값 노이즈 0~1
  const fx = x / sc, fy = y / sc, x0 = Math.floor(fx), y0 = Math.floor(fy), u = sm(fx - x0), v = sm(fy - y0);
  const a = rnd(x0, y0, salt), b = rnd(x0 + 1, y0, salt), c = rnd(x0, y0 + 1, salt), d = rnd(x0 + 1, y0 + 1, salt);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((b) => ((b + 0.5) / 16 - 0.5) * 0.02);

// base: 땅 [보통, 밝음, 어두움] · patch: 덮개 (cover: 얼마나 덮나 · wall: 벽 가까이 더) · slab: 옛 돌바닥 [보통, 밝음, 어두움, 틈] (amt: 남은 정도)
// face: 벽면 [틈 · 어두움, 보통, 밝음, 윗단] · kind rock(바위 층) | brick(돌을 쌓은 벽) · mass: 벽 윗면 [어두움, 보통, 테두리]
// drip: 벽면 위에서 늘어지는 것 · bits: 작은 것 [종류, 칸당 확률]
const THEMES = {
  cave: { // 이끼 굴: 축축한 흙 · 짙은 이끼 · 무너진 옛 판석
    base: ['#4b4536', '#5a523f', '#3a352a'], patch: { cols: ['#3a5a29', '#4a7034', '#2c4422'], cover: 0.36, wall: 0.35, sc: 30 },
    face: { cols: ['#221e19', '#3e382f', '#544c3f', '#6a6150'], kind: 'rock' }, mass: ['#16130f', '#1f1b16', '#3c4a2c'],
    rock: { cols: ['#57513f', '#655e4a', '#3a3528'], amt: 0.2, sc: 34 }, drip: 'moss', bits: [['pebble', 0.22], ['crack', 0.12], ['tuft', 0.18], ['shroom', 0.04], ['root', 0.06], ['leaf', 0.06]],
  },
  swamp: { // 독늪: 진흙 · 물이끼 · 갈대
    base: ['#3f3a26', '#4b4630', '#2f2b1c'], patch: { cols: ['#4d5a22', '#67782e', '#363f19'], cover: 0.5, wall: 0.3, sc: 26 },
    face: { cols: ['#1c1a10', '#36331f', '#4a462c', '#5e6a2c'], kind: 'rock' }, mass: ['#121108', '#1a190e', '#3e4a1e'],
    rock: { cols: ['#4a4632', '#56523a', '#2e2b1c'], amt: 0.12, sc: 30 }, drip: 'slime', bits: [['reed', 0.22], ['bubble', 0.12], ['pebble', 0.12], ['tuft', 0.2], ['crack', 0.06]],
  },
  rift: { // 화산 균열: 현무암 · 재 · 빛나는 금
    base: ['#3a2c29', '#47362f', '#2a1f1d'], patch: { cols: ['#56504d', '#6c6461', '#433c3a'], cover: 0.3, wall: 0.15, sc: 28 },
    face: { cols: ['#1a1212', '#3a2826', '#523834', '#7a4a34'], kind: 'rock' }, mass: ['#120c0c', '#1c1414', '#6a3020'],
    rock: { cols: ['#2c2222', '#3a2c2a', '#140e0e'], amt: 0.3, sc: 26 }, veins: { col: '#9a3a18', sc: 56, w: 0.006 }, drip: 'glow', bits: [['ember', 0.16], ['pebbleDark', 0.2], ['crack', 0.14], ['ash', 0.14]],
  },
  frost: { // 서리 회랑: 푸른 돌 · 쌓인 눈 · 얼음 조각
    base: ['#6d8193', '#7b90a2', '#5a6c7e'], patch: { cols: ['#d8e4ee', '#f2f7fb', '#b8c8d8'], cover: 0.36, wall: 0.4, sc: 24 },
    face: { cols: ['#2a3442', '#4a5a6c', '#6a7c90', '#c8dcec'], kind: 'rock' }, mass: ['#141a22', '#1c2430', '#8aa6be'],
    rock: { cols: ['#a8cce0', '#c4e2f2', '#7aa0b8'], amt: 0.3, sc: 30 }, drip: 'ice', bits: [['sparkle', 0.2], ['iceShard', 0.08], ['crack', 0.1], ['pebble', 0.1]],
  },
  ball: { // 얼음 여왕의 무도회장 (40층): 반들거리는 큰 마름모 얼음 마루 · 벽 가까이만 눈 (작은 마름모 타일은 render/queenfx.js 가 이 줄에 맞춰 켠다)
    base: ['#50688e', '#5f799f', '#42587c'], ball: ['#465c82', '#6681a8', '#42587c', '#7693b8', '#c0d8ea', '#33476a', '#546c94'], patch: { cols: ['#d8e4ee', '#f2f7fb', '#b8c8d8'], cover: 0.02, wall: 0.62, sc: 22 },
    face: { cols: ['#1c2844', '#40587e', '#6c8ab2', '#dcecf8'], kind: 'column' }, mass: ['#10182a', '#182238', '#8aa6be'], drip: 'ice', bits: [['sparkle', 0.05]],
  },
  grave: { // 그림자 묘지: 검은 흙 · 마른 풀 · 무덤 돌바닥 · 뼈
    base: ['#2f2a33', '#3a3440', '#231f28'], patch: { cols: ['#47402f', '#59503b', '#352f24'], cover: 0.3, wall: 0.2, sc: 26 },
    face: { cols: ['#16131a', '#2e2a34', '#423c4a', '#5a5266'], kind: 'brick' }, mass: ['#0e0c12', '#16131a', '#4a3e5a'],
    rock: { cols: ['#3e3844', '#4a4452', '#26222c'], amt: 0.18, sc: 30 }, drip: 'web', bits: [['bone', 0.08], ['crack', 0.14], ['tuftDead', 0.18], ['pebble', 0.12], ['fungus', 0.05]],
  },
  sky: { // 하늘 정원: 풀밭 · 흰 돌길 · 꽃
    base: ['#5a9a48', '#6aaa52', '#4a863c'], patch: { cols: ['#7ab85a', '#90cc6c', '#5c9a46'], cover: 0.4, wall: 0, sc: 22 },
    face: { cols: ['#5a5e68', '#9aa0aa', '#c4c8d0', '#e8ecf2'], kind: 'brick' }, mass: ['#3a3e48', '#4a4e58', '#dce2ea'],
    rock: { cols: ['#a8a090', '#bab2a2', '#7e7868'], amt: 0.1, sc: 28 }, drip: 'vine', bits: [['flower', 0.16], ['tuft', 0.3], ['pebble', 0.06]],
  },
  nest: { // 폭풍의 둥지 (55층): 바람에 눕고 바랜 풀 · 드러난 푸른 바위 · 마른풀
    base: ['#46664e', '#527458', '#385444'], patch: { cols: ['#64845e', '#789868', '#4c6c50'], cover: 0.3, wall: 0, sc: 24 },
    face: { cols: ['#3a4050', '#6a7488', '#949eb2', '#c4ccd8'], kind: 'brick' }, mass: ['#242834', '#30343f', '#aab4c4'],
    rock: { cols: ['#5e6a80', '#74829a', '#3e4860'], amt: 0.24, sc: 26 }, drip: 'vine', bits: [['tuftDead', 0.12], ['tuft', 0.14], ['pebble', 0.14], ['crack', 0.06]],
  },
  mirror: { // 거울 미궁: 은빛 수정 바위 · 빛나는 결 · 반짝이는 조각
    base: ['#7a8598', '#8a96a8', '#667086'], patch: null, rock: { cols: ['#a4b4cc', '#c8d6ea', '#7a88a0'], amt: 0.26, sc: 26 }, veins: { col: '#c8dcf4', sc: 48, w: 0.006 },
    face: { cols: ['#2a3040', '#58627a', '#8a96ae', '#d8e4f4'], kind: 'brick' }, mass: ['#141824', '#1c2230', '#aab8d0'],
    drip: null, bits: [['sparkle', 0.18], ['shard', 0.06], ['crack', 0.06]],
  },
  lode: { // 자기장의 방 (70층 뇌철 군주): 검푸른 자철석 바닥에 구리로 새긴 자기력선 (두 극 사이를 활처럼 잇는다) · 가운데 나침반 · 벽은 구리 코일
    base: ['#3a4155', '#434b61', '#31374a'], flux: ['#a4683a', '#c98a50', '#20242f', '#6e4a30'], patch: { cols: ['#30364a', '#353c50', '#2a3040'], cover: 0.2, wall: 0.2, sc: 34 },
    face: { cols: ['#151926', '#3a4054', '#535c76', '#b87a40'], kind: 'coil' }, mass: ['#0d1019', '#141824', '#6e7a98'],
    drip: null, bits: [['bolt', 0.04], ['filing', 0.12]],
  },
  factory: { // 공장 홀 (65층 공장관리자): 못 박은 철판 · 배수 창살 · 기름 얼룩 (격자 32칸)
    base: ['#4e5363', '#5a6072', '#434856'], plate: { cols: ['#2a2d38', '#6e7588', '#363a47'], hz: ['#b08a34', '#26262c'] }, patch: { cols: ['#3a3a44', '#40404b', '#343540'], cover: 0.13, wall: 0.1, sc: 26 },
    face: { cols: ['#1c1e28', '#3e4252', '#585e72', '#b08a34'], kind: 'brick' }, mass: ['#101218', '#181a22', '#6e7588'],
    drip: null, bits: [['bolt', 0.06], ['gear', 0.02]],
  },
  clock: { // 바다 신전: 물이 빠지면 드러나는 밝은 모래 바닥 · 하얀 대리석 판 · 산호 · 조개 (2026-12-24 사용자: 물이 찬 곳과 딱 달라 보이게 — 마른 곳은 모래빛 · 잠긴 곳만 푸르다)
    base: ['#a8987a', '#b8a888', '#94866a'], patch: { cols: ['#c4b492', '#d0c29e', '#ac9c7c'], cover: 0.24, wall: 0.1, sc: 28 },
    face: { cols: ['#0e2430', '#28525e', '#3c7078', '#c8a868'], kind: 'column' }, mass: ['#08141c', '#0e1e28', '#5c9490'],
    rock: { cols: ['#c8c4b0', '#dcd8c4', '#98927e'], amt: 0.24, sc: 30 }, drip: 'kelp', bits: [['shell', 0.08], ['coral', 0.07], ['starfish', 0.04], ['pebble', 0.1], ['crack', 0.06], ['kelp', 0.05]],
  },
  shoal: { // 바다 신전의 보스 방 (75층): 바닥이 얕은 물에 잠겨 있다 — 물 밑으로 대리석 판이 비친다 (움직이는 물빛은 render/shoal.js)
    base: ['#276070', '#2f7080', '#1f5062'], patch: { cols: ['#1d4c5c', '#235666', '#183f50'], cover: 0.22, wall: 0.25, sc: 34 },
    face: { cols: ['#0e2430', '#28525e', '#3c7078', '#c8a868'], kind: 'column' }, mass: ['#08141c', '#0e1e28', '#5c9490'],
    rock: { cols: ['#4a8a90', '#589a9c', '#33707c'], amt: 0.26, sc: 34 }, drip: 'kelp', bits: [['kelp', 0.03]],
  },
  library: { // 태양의 사막: 바람결이 진 모래 · 묻힌 사암 판 · 뼈 · 깨진 항아리
    base: ['#cda664', '#dcb878', '#b48a4c'], grain: true, patch: { cols: ['#e4c484', '#f0d49c', '#c89c58'], cover: 0.3, wall: 0.35, sc: 34 },
    face: { cols: ['#4a3018', '#a0743c', '#c49450', '#3c9c9c'], kind: 'glyph' }, mass: ['#2c1c10', '#3a2614', '#d8b068'],
    rock: { cols: ['#a07c4c', '#b8905a', '#745430'], amt: 0.2, sc: 30 }, drip: 'sand', bits: [['ribs', 0.012], ['skull', 0.008], ['pot', 0.012], ['tuftDead', 0.07], ['pebbleSand', 0.14], ['crack', 0.03]],
  },
  tomb: { // 태양의 무덤 (90층 파라오): 어두운 사암 판돌 · 한가운데 해 모자이크와 글자 고리 (render/tomb.js) · 벽 밑에만 새어 든 모래
    base: ['#6b513a', '#775b42', '#5f4733'], tomb: TOMB, patch: { cols: ['#a8824e', '#bc965e', '#8c6a40'], cover: 0.02, wall: 0.66, sc: 24 },
    face: { cols: ['#2a1a12', '#7c5a34', '#9a7442', '#2f8a86'], kind: 'glyph' }, mass: ['#17100c', '#201711', '#a8844e'],
    drip: null, bits: [['pebbleSand', 0.05]],
  },
  moon: { // 부서진 달 (95층 달의 기사): 바닥은 높이를 셈해 그린 분화구들 (render/moonground.js) · 둘레는 carveMoon 이 깎는다
    moon: true, base: ['#30355a', '#3d436b', '#232746'], patch: null, face: { cols: ['#171a33', '#30355a', '#4d547f', '#66709a'], kind: 'rock' }, mass: ['#171a33', '#171a33', '#30355a'], drip: null, bits: [],
  },
  sun: { // 별의 끝의 천문반 (100층 일식의 왕): 바닥 · 둘레 모두 render/sunground.js
    sun: true, base: ['#403b4a', '#4e4859', '#322e3b'], patch: null, face: { cols: ['#17151e', '#322e3b', '#4e4859', '#8a672e'], kind: 'brick' }, mass: ['#17151e', '#17151e', '#322e3b'], drip: null, bits: [],
  },
  summit: { // 별의 끝: 떠 있는 검보랏빛 바위 · 별빛이 도는 금 · 수정
    base: ['#5a5080', '#6a5f92', '#463e68'], patch: { cols: ['#7a6ea4', '#8c80b4', '#5c5288'], cover: 0.26, wall: 0.1, sc: 26 }, veins: { col: '#7cb8e8', sc: 52, w: 0.007 },
    face: { cols: ['#141030', '#3a3064', '#5a4c88', '#a898d8'], kind: 'rock' }, mass: ['#0a0818', '#120e28', '#7c6cb0'],
    rock: { cols: ['#a89cc4', '#c0b4d8', '#6a5f92'], amt: 0.14, sc: 24 }, drip: null, bits: [['starDust', 0.2], ['crystalV', 0.05], ['crater', 0.06], ['pebbleDark', 0.1], ['crack', 0.06]],
  },
};
const GLY = [[30, 33, 45, 33, 30, 12], [12, 30, 12, 12, 12, 30], [63, 33, 63, 4, 4, 28], [2, 5, 10, 20, 40, 48], [18, 63, 18, 18, 63, 18], [28, 34, 28, 8, 28, 8], [48, 12, 3, 48, 12, 3], [8, 28, 62, 28, 20, 34]]; // 그림글자 (6×6 비트)
export const isShoal = (w) => w.zone?.id === 'clock' && w.climb?.f === 75;
const themeOf = (w) => THEMES[isShoal(w) ? 'shoal' : w.zone.id === 'frost' && w.climb?.f === 40 ? 'ball' : w.zone.id === 'mirror' && w.climb?.f === 65 ? 'factory' : w.zone.id === 'mirror' && w.climb?.f === 70 ? 'lode' : w.zone.id === 'sky' && w.climb?.f === 55 ? 'nest' : w.zone.id === 'library' && w.climb?.f === 90 ? 'tomb' : w.map?.moon ? 'moon' : w.map?.sun ? 'sun' : w.zone.id];
export const hasGroundTheme = (world) => !!(world.zone && THEMES[world.zone.id] && !world.map.outdoor && !world.map.plaza && !world.map.ship && !world.map.underwater);

// 땅 · 덮개 · 판석은 맵의 칸과 상관없는 고정 무늬라 한 번만 셈한다 (책장 · 무너지는 벽으로 다시 그릴 때는 벽만 다시)
const groundCache = new WeakMap();
function groundLayer(world, T, W, H) {
  const key = world.map, c = groundCache.get(key);
  if (c && c.id === world.zone.id) return c.px;
  if (T.moon) { const px = moonGround(world, W, H); groundCache.set(key, { id: world.zone.id, px }); return px; }
  if (T.sun) { const px = sunGround(world, W, H); groundCache.set(key, { id: world.zone.id, px }); return px; }
  const px = new Uint8ClampedArray(W * H * 3), B = T.base.map(hex), P = T.patch && T.patch.cols.map(hex), S = T.slab && T.slab.cols.map(hex);
  const { tw, th } = world;
  // 벽 가까움 (칸마다 5×5 둘레의 벽 비율 → 픽셀에서 부드럽게 보간: 칸 경계가 드러나지 않게)
  const near = new Float32Array(tw * th);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= tw || yy >= th || world.tiles[yy * tw + xx] === T_WALL) n++; } near[y * tw + x] = n / 25; }
  const nearAt = (x, y) => { const fx = Math.max(0, Math.min(tw - 1.001, x / TILE - 0.5)), fy = Math.max(0, Math.min(th - 1.001, y / TILE - 0.5)), x0 = fx | 0, y0 = fy | 0, u = fx - x0, v = fy - y0, x1 = Math.min(tw - 1, x0 + 1), y1 = Math.min(th - 1, y0 + 1); const a = near[y0 * tw + x0], b = near[y0 * tw + x1], c2 = near[y1 * tw + x0], d = near[y1 * tw + x1]; return a + (b - a) * u + (c2 - a) * v + (a - b - c2 + d) * u * v; };
  const L = T.ball && T.ball.map(hex), G = T.plate && T.plate.cols.map(hex), HZ = G && T.plate.hz.map(hex), R = T.rock && T.rock.cols.map(hex), V = T.veins && hex(T.veins.col), ALL = [...B, ...(P || []), ...(R || []), ...(V ? [V] : []), ...(G ? [...G, ...HZ] : []), ...(L || []), ...(T.tomb || []).map(hex), ...(T.flux || []).map(hex)], F = T.flux && ALL.slice(-T.flux.length), Q = T.tomb && ALL.slice(-T.tomb.length), fc = (F || Q) && (world.climb?.center || { x: W / 2, y: H / 2 }), ix = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dz = BAYER[(y & 3) * 4 + (x & 3)];
    let n = noise(x, y, 40, 11) * 0.7 + noise(x, y, 13, 12) * 0.3;
    if (T.grain) n = n * 0.55 + noise(x, y * 7, 18, 14) * 0.45; // 나뭇결 · 얼음결: 한쪽으로 길게 늘어난 무늬 (이음매 없이)
    let col = n < 0.4 ? B[2] : n < 0.62 ? B[0] : B[1];
    let hard = false;
    if (L) { const a = (x + 6) / 48 + y / 32, b = (x + 6) / 48 - y / 32, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, dk = (i + j) & 1, e = Math.min(u, v, 1 - u, 1 - v), sh = noise(x * 1.6 + y * 0.5, y * 0.32, 15, 61); // 큰 마름모 바둑판 · 가는 틈 · 위쪽 두 모서리만 밝은 턱 · 비스듬히 비친 빛 · 한 칸 걸러 만나는 자리에 은빛 마름모
      col = e < 0.03 ? L[5] : e < 0.064 && (e === u || e === 1 - v) ? (dk ? L[1] : L[3]) : sh > 0.66 ? L[dk ? 6 : 3] : L[dk ? 0 : 1]; hard = e < 0.03; const c4 = Math.abs(u - Math.round(u)) + Math.abs(v - Math.round(v)); if (c4 < 0.15 && ((Math.round(a) + Math.round(b)) & 1)) { col = c4 < 0.06 ? L[4] : c4 < 0.11 ? L[3] : L[5]; hard = true; } }
    if (G) { const gx = Math.floor(x / 32), gy = Math.floor(y / 32), lx = x % 32, ly = y % 32, v = rnd(gx, gy, 81); col = v < 0.2 ? B[2] : v > 0.78 ? B[1] : B[0]; // 철판: 이음새 · 윗단 빛 · 네 귀 못 · 가끔 창살 · 가끔 미끄럼 막이 무늬
      if (lx === 0 || ly === 0) { col = G[0]; hard = true; } else if (ly === 1 || lx === 1) { col = v < 0.2 ? B[0] : B[1]; hard = true; } else if ((lx === 4 || lx === 28) && (ly === 4 || ly === 28)) { col = G[1]; hard = true; } else if ((lx === 4 || lx === 28 || lx === 5 || lx === 29) && (ly === 5 || ly === 29)) { col = G[0]; hard = true; }
      else if (v > 0.93) { if (lx > 6 && lx < 27 && ly > 6 && ly < 27) { col = ly % 4 < 2 ? G[0] : lx === 7 || lx === 26 || lx === 16 ? G[2] : G[1]; if (ly % 4 === 3) col = G[2]; hard = true; } } else if (v > 0.6 && v < 0.78) { const q = (lx + (ly >> 3 & 1) * 4) % 8, p = ly % 8; if (lx > 6 && lx < 27 && ly > 6 && ly < 27 && ((ly >> 3 & 1) ? q === p % 4 + 2 && p < 4 : q === 5 - p % 4 && p < 4)) { col = B[1]; hard = true; } } }
    if (Q) { const q = tombAt(x + 0.5 - fc.x, y + 0.5 - fc.y); col = Q[q]; hard = q > 4 && q !== 0; }
    if (F) { const X = x + 0.5 - fc.x, Y = (y + 0.5 - fc.y) / 0.8, q = Math.hypot(X, Y), A = 236, r1 = Math.hypot(X + A, Y), r2 = Math.hypot(X - A, Y), an = Math.atan2(Y, X); // 자기력선: 두 극(좌우 벽 쪽)을 잇는 활 — 선까지의 거리를 셈해 어디서나 같은 굵기로
      if (q > 60) { const psi = (Math.atan2(Y, X + A) - Math.atan2(Y, X - A)) / (Math.PI / 9), k = Math.round(psi), d = (psi - k) * (Math.PI / 9) * r1 * r2 / (2 * A); if (r1 > 26 && r2 > 26 && Math.abs(d) < 2.1) { col = Math.abs(d) < 1.1 ? (noise(x, y, 14, 71) > 0.6 ? F[1] : F[0]) : F[2]; hard = true; } for (const rr of [r1, r2]) if (Math.abs(rr - 27) < 2.4) { col = Math.abs(rr - 27) < 1.3 ? F[1] : F[2]; hard = true; } else if (rr < 25) { col = rr < 9 ? (rr < 7 ? F[0] : F[2]) : B[2]; hard = rr < 9; } }
      else { const t = ((an / (Math.PI * 2) * 32 + 64) % 1 + 1) % 1, big = Math.abs(((an / (Math.PI * 2) * 8 + 16.5) % 1 + 1) % 1 - 0.5) * q * 0.785 < 1.1, s4 = Math.abs(Math.sin(an * 2)), lim = 40 / (1 + s4 * 4.4); // 가운데 나침반: 두 겹 고리 · 눈금 · 네 갈래 별
        if (q > 57.8) { col = F[2]; hard = true; } else if (q > 55.4) { col = F[1]; hard = true; } else if (q > 54) { col = F[2]; hard = true; } else if (q > 46 && q < 53 && (big || (q > 50 && Math.abs(t - 0.5) * q * 0.196 < 0.7))) { col = F[0]; hard = true; } else if (Math.abs(q - 44) < 0.9) { col = F[3]; hard = true; } else if (q < lim) { const side = Math.sin(an * 4) > 0; col = q > lim - 1.6 ? F[2] : side ? F[1] : F[3]; hard = true; } } }
    // 드러난 바위 · 얼음판: 땅에서 자연스럽게 솟은 덩어리 (모서리는 디더링, 아래쪽 가장자리만 살짝 그늘)
    if (R) {
      const r = noise(x, y, T.rock.sc, 21) * 0.86 + noise(x, y, 8, 22) * 0.14, th0 = 1 - T.rock.amt;
      if (r > th0) {
        const below = noise(x, y + 2, T.rock.sc, 21) * 0.86 + noise(x, y + 2, 8, 22) * 0.14;
        const tone = noise(x, y, 9, 23);
        col = below <= th0 ? R[2] : r < th0 + 0.03 ? R[2] : tone > 0.7 ? R[1] : R[0];
      }
    }
    // 결 (대리석 · 수정): 가는 선이 구불구불 지나간다
    const vein = V && Math.abs(noise(x, y, T.veins.sc, 31) * 0.8 + noise(x, y, 9, 32) * 0.2 - 0.5) < T.veins.w;
    // 덮개 (이끼 · 눈 …): 벽 가까이 더 덮인다 · 가장자리는 디더링
    if (P) {
      const m = noise(x, y, T.patch.sc, 41) * 0.82 + noise(x, y, 9, 42) * 0.18 + nearAt(x, y) * T.patch.wall;
      const th0 = 1 - T.patch.cover;
      if (m > th0 && !hard) col = m > th0 + 0.16 ? (noise(x, y, 9, 43) > 0.62 ? P[1] : P[0]) : m > th0 + 0.04 ? P[0] : P[2];
    }
    if (vein && !(P && P.includes(col))) col = V;
    ix[y * W + x] = ALL.indexOf(col);
  }
  // 외톨이 점을 둘레 색으로 메워 납작한 덩어리로 (2026-12-23 사용자: 전체적으로 너무 지지직하다)
  const cnt = new Uint8Array(ALL.length), vi = V ? ALL.indexOf(V) : -1; for (let pass = 0; pass < 2; pass++) { const src = ix.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, me = src[i]; if (me === vi || G || L || Q) continue; cnt.fill(0); let top = me, n = 0; for (let dy = -W; dy <= W; dy += W) for (let dx = -1; dx <= 1; dx++) { const c = src[i + dy + dx]; if (c !== vi && ++cnt[c] > n) { n = cnt[c]; top = c; } } if (n >= 5) ix[i] = top; } }
  for (let i = 0; i < W * H; i++) { const c = ALL[ix[i]]; px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2]; }
  groundCache.set(key, { id: world.zone.id, px });
  return px;
}

export function paintTowerGround(world, g) {
  const T = themeOf(world), { tw, th, tiles } = world, W = tw * TILE, H = th * TILE;
  const post = new Set(); for (const c of world.map.coils || []) for (const [i, j] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) post.add((c.y / TILE + j) * tw + c.x / TILE + i); // 전자석 기둥 밑은 바닥으로 그린다 (기둥은 따로 세운다 · render/magnetfx.js)
  const at = (x, y) => (x < 0 || y < 0 || x >= tw || y >= th ? T_WALL : post.has(y * tw + x) ? 0 : tiles[y * tw + x]);
  const solid = (t) => t === T_WALL || t === T_CRACK, open = (x, y) => !solid(at(x, y)), face = (x, y) => solid(at(x, y)) && open(x, y + 1);
  const ground = groundLayer(world, T, W, H);
  const img = g.createImageData(W, H), d = img.data;
  const F = T.face.cols.map(hex), M = T.mass.map(hex);
  const put = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; if (a >= 1) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; } else { d[o] += (c[0] - d[o]) * a; d[o + 1] += (c[1] - d[o + 1]) * a; d[o + 2] += (c[2] - d[o + 2]) * a; } d[o + 3] = 255; };
  const shade = (x, y, k) => { const o = (y * W + x) * 4; d[o] *= k; d[o + 1] *= k; d[o + 2] *= k; };

  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const px0 = tx * TILE, py0 = ty * TILE;
    if (open(tx, ty)) {
      // 바닥 + 벽 가까이 그늘 (위 벽은 그림자를 길게 드리운다)
      const wN = !open(tx, ty - 1), wS = !open(tx, ty + 1), wW = !open(tx - 1, ty), wE = !open(tx + 1, ty);
      const cNW = !open(tx - 1, ty - 1), cNE = !open(tx + 1, ty - 1), cSW = !open(tx - 1, ty + 1), cSE = !open(tx + 1, ty + 1);
      for (let ly = 0; ly < TILE; ly++) for (let lx = 0; lx < TILE; lx++) {
        const x = px0 + lx, y = py0 + ly, s = (y * W + x) * 3, o = (y * W + x) * 4;
        d[o] = ground[s]; d[o + 1] = ground[s + 1]; d[o + 2] = ground[s + 2]; d[o + 3] = 255;
        let k = 0;
        if (wN) k = Math.max(k, (1 - ly / 7) * 0.5);
        if (wW) k = Math.max(k, (1 - lx / 4) * 0.3);
        if (wE) k = Math.max(k, (1 - (15 - lx) / 4) * 0.3);
        if (wS) k = Math.max(k, (1 - (15 - ly) / 3) * 0.18);
        if (cNW && !wN && !wW) k = Math.max(k, (1 - Math.hypot(lx, ly) / 6) * 0.35);
        if (cNE && !wN && !wE) k = Math.max(k, (1 - Math.hypot(15 - lx, ly) / 6) * 0.35);
        if (cSW && !wS && !wW) k = Math.max(k, (1 - Math.hypot(lx, 15 - ly) / 4) * 0.2);
        if (cSE && !wS && !wE) k = Math.max(k, (1 - Math.hypot(15 - lx, 15 - ly) / 4) * 0.2);
        if (k > 0) { const dz = BAYER[(y & 3) * 4 + (x & 3)] * 0.6; shade(x, y, 1 - Math.max(0, Math.min(0.6, k + dz))); }
      }
    } else if (face(tx, ty)) wallFace(tx, ty, px0, py0);
    else wallMass(tx, ty, px0, py0);
  }
  // 작은 것: 칸마다 확률로 한두 개 (칸 안에서만 · 둘레가 바닥일 때)
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    if (!open(tx, ty)) continue;
    T.bits.forEach(([k, p], i) => { const h = hash(tx, ty, 100 + i); if (h / 4294967296 < p * 0.55) bit(k, tx * TILE + 3 + (h >>> 4) % 10, ty * TILE + 4 + (h >>> 9) % 9, h, !open(tx, ty - 1)); });
  }
  g.putImageData(img, 0, 0);

  function wallFace(tx, ty, px0, py0) {
    const l = open(tx - 1, ty), r = open(tx + 1, ty);
    for (let ly = 0; ly < TILE; ly++) for (let lx = 0; lx < TILE; lx++) {
      const x = px0 + lx, y = py0 + ly, dz = BAYER[(y & 3) * 4 + (x & 3)];
      let c;
      if (T.face.kind === 'brick') { // 돌을 쌓은 벽: 4줄 · 줄마다 엇갈린 돌 · 돌마다 다른 밝기
        const row = ly >> 2, bx = (x + (row & 1) * 5 + ty * 3), bw = 9, stone = Math.floor(bx / bw), inX = bx % bw, inY = ly & 3;
        const v = rnd(stone, ty * 4 + row, 51) + dz;
        c = inY === 3 || inX === 0 ? F[0] : inY === 0 ? F[2] : v < 0.35 ? F[0].map((q, i) => (q + F[1][i]) >> 1) : v > 0.8 ? F[2] : F[1];
      } else if (T.face.kind === 'column') { // 홈이 파인 기둥이 늘어선 벽 · 위는 금띠 물결무늬
        const cxx = (px0 + lx) % 12; c = ly < 4 ? (ly === 2 ? (((x >> 1) + (ly & 1)) % 3 ? F[3] : F[0]) : F[2]) : ly > 12 ? (ly === 13 ? F[2] : F[1]) : cxx < 2 ? F[0] : cxx === 2 || cxx === 5 || cxx === 8 ? F[2] : cxx === 11 ? F[0] : F[1]; if (dz + rnd(x >> 1, y >> 1, 57) * 0.5 > 0.47) c = F[0].map((q, i) => (q + F[1][i]) >> 1);
      } else if (T.face.kind === 'coil') { // 쇠기둥 사이마다 구리 줄을 촘촘히 감은 벽
        const q = x % 32; c = q < 7 ? (q === 0 || q === 6 ? F[0] : q === 1 || (ly === 8 && q === 3) ? F[2] : F[1]) : ly < 3 || ly > 12 ? F[1] : hex((ly - 3) % 3 === 0 ? '#c98a50' : (ly - 3) % 3 === 1 ? '#8e5630' : '#3a2418'); if (q === 7 && ly > 1) c = F[0];
      } else if (T.face.kind === 'glyph') { // 사암 벽: 새긴 그림글자가 한 줄 · 청록 칠이 남아 있다
        const gx = Math.floor(x / 8), ix = x % 8, iy = ly - 5, h = hash(gx, ty, 58), on = iy >= 0 && iy < 6 && ix > 0 && ix < 7 && ((GLY[h % GLY.length][iy] >> (6 - ix)) & 1); c = ly === 3 || ly === 12 ? F[0] : ly === 2 ? F[3] : on ? (h % 5 === 0 ? F[3] : F[0]) : rnd(x >> 1, y >> 1, 59) + dz > 0.75 ? F[2] : F[1]; if (ly > 12 && (x + (ty & 1) * 6) % 13 === 0) c = F[0];
      } else { // 바위 층: 비스듬한 결 · 어두운 틈
        const n = noise(x, y * 2.2, 9, 52) * 0.7 + noise(x, y, 3, 53) * 0.3 + dz, strata = Math.sin((y + noise(x, 0, 14, 54) * 6) * 0.9);
        c = n < 0.32 || strata > 0.93 ? F[0] : n > 0.72 ? F[2] : F[1];
      }
      if (ly === 0) c = F[3]; else if (ly === 1) c = F[2];
      if (ly >= 14) c = F[0];
      if ((l && lx === 0) || (r && lx === 15)) c = F[0];
      put(x, y, c);
    }
    // 위에서 늘어지는 것 (이끼 · 점액 · 고드름 · 덩굴 · 거미줄 · 용암빛)
    if (T.drip) for (let lx = 0; lx < TILE; lx++) {
      const h = hash(px0 + lx, py0, 61), len = T.drip === 'glow' ? 0 : (h % 9 < 4 ? 1 + (h >>> 4) % (T.drip === 'ice' ? 6 : T.drip === 'kelp' ? 11 : T.drip === 'sand' ? 13 : 5) : 0);
      for (let k = 0; k < len; k++) {
        const x = px0 + lx, y = py0 + 1 + k;
        const col = T.drip === 'moss' ? (k === len - 1 ? '#2a4a20' : k ? '#3d6a2b' : '#57883a') : T.drip === 'slime' ? (k === len - 1 ? '#8a9a3a' : '#5e6a2a') : T.drip === 'ice' ? (k === len - 1 ? '#ffffff' : '#bfe0f4') : T.drip === 'kelp' ? (k === len - 1 ? '#7cb86c' : k & 1 ? '#2c6a4c' : '#3c8458') : T.drip === 'sand' ? (k ? '#e4c484' : '#f0d8a0') : T.drip === 'vine' ? (k % 3 === 2 ? '#7ab85a' : '#4a863c') : '#cfcad8';
        if (T.drip === 'ice' && k > 0 && lx % 2) continue; // 고드름은 가늘게
        if (T.drip === 'web' && (h >>> 12) % 7) continue;
        put(x, y, hex(col), T.drip === 'web' ? 0.5 : 1);
      }
    }
    if (T.drip === 'glow') for (let lx = 0; lx < TILE; lx++) for (let k = 0; k < 4; k++) put(px0 + lx, py0 + 15 - k, [255, 110, 40], (0.28 - k * 0.06) * (0.6 + noise(px0 + lx, 0, 5, 63) * 0.8)); // 벽 밑동에 용암빛
  }
  function wallMass(tx, ty, px0, py0) { // 벽 윗면: 어두운 바위 덩어리 · 바닥에 닿는 가장자리는 밝은 테
    const eN = open(tx, ty - 1), eW = open(tx - 1, ty), eE = open(tx + 1, ty), capS = face(tx, ty + 1);
    for (let ly = 0; ly < TILE; ly++) for (let lx = 0; lx < TILE; lx++) {
      const x = px0 + lx, y = py0 + ly, n = noise(x, y, 7, 71) + BAYER[(y & 3) * 4 + (x & 3)];
      let c = n > 0.6 ? M[1] : M[0], a = 1;
      if ((eN && ly < 2) || (eW && lx < 2) || (eE && lx > 13) || (capS && ly > 13)) { c = (eN && ly === 0) || (eW && lx === 0) || (eE && lx === 15) ? F[0] : M[2]; }
      else if ((eN && ly < 4) || (eW && lx < 4) || (eE && lx > 11) || (capS && ly > 11)) c = F[1].map((q, i) => (q + M[1][i]) >> 1);
      put(x, y, c, a);
    }
  }
  function bit(k, x, y, h, underWall) {
    const C = (col, dx, dy, w = 1, hh = 1, a = 1) => { const c = hex(col); for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) put(x + dx + i, y + dy + j, c, a); };
    const v = (h >>> 14) % 4, art = (rows, col) => { const f = h & 64; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (col[r[i]]) C(col[r[i]], (f ? r.length - 1 - i : i) - (r.length >> 1), j - rows.length + 3); }); }; // 글자 그림 (좌우 뒤집기)
    switch (k) {
      case 'pebble': C('#1a1612', -1, 0, 3, 2); C(T.base[1], -1, 0, 2, 1); C('#8a8070', -1, 0, 1, 1, 0.5); break;
      case 'pebbleDark': C('#0e0a0a', -1, 0, 3, 2); C('#3a3236', 0, 0, 1, 1); break;
      case 'crack': { let cx = 0, cy = 0; for (let i = 0; i < 5 + v; i++) { C('#000000', cx, cy, 1, 1, 0.45); cx += (hash(x, y, i) & 1) ? 1 : 0; cy += 1; if (i % 2) cx -= 1; } break; }
      case 'tuft': if (underWall) break; { const g0 = T.patch ? T.patch.cols[1] : '#5a8a3a', g1 = T.patch ? T.patch.cols[2] : '#2a4a20'; C(g1, -1, 0, 3, 1); C(g0, -1, -2, 1, 2); C(g0, 1, -3, 1, 3); C(g1, 0, -1, 1, 1); break; }
      case 'tuftDead': { const D = T.grain && T.drip === 'sand' ? ['#8c7038', '#a88a48', '#7a5c30'] : ['#6a6040', '#7a7050', '#4a4430']; C(D[0], -2, -1, 1, 1); C(D[0], -1, -2, 1, 2); C(D[1], 1, -3, 1, 3); C(D[1], 2, -4, 1, 1); C(D[2], -1, 0, 3, 1); break; }
      case 'shroom': C('#e0d8c8', 0, -1, 1, 2); C('#1a1410', -2, -3, 5, 2); C(v % 2 ? '#5affd0' : '#8affa0', -1, -3, 3, 1); C('#ffffff', 0, -3, 1, 1); break;
      case 'root': for (let i = 0; i < 7; i++) C('#3a2a1a', i - 3, Math.round(Math.sin(i * 0.9 + v) * 1.2), 1, 1); break;
      case 'leaf': C('#6a7a2a', 0, 0, 2, 1); C('#8a9a3a', 1, -1, 1, 1); break;
      case 'reed': C('#4a6a22', 0, -6, 1, 6); C('#5a7a2a', 2, -5, 1, 5); C('#8a6a3a', 0, -7, 1, 2); break;
      case 'bubble': C('#1a1a0e', 0, 0, 2, 2, 0.5); C('#9aaa5a', 0, 0, 1, 1); break;
      case 'ember': { for (let i = 0; i < 6; i++) { const cx = i - 3, cy = Math.round(Math.sin(i * 1.3 + v)); C('#1a0e0a', cx, cy, 1, 1); C(i % 2 ? '#ff7a2a' : '#ffb84a', cx, cy - 1, 1, 1, 0.9); } break; }
      case 'ash': C('#7a7270', 0, 0, 2, 1, 0.7); C('#5a5250', 2, 1, 1, 1, 0.7); break;
      case 'sparkle': C('#ffffff', 0, 0, 1, 1, 0.8); if (v === 0) { C('#ffffff', -1, 0, 1, 1, 0.35); C('#ffffff', 1, 0, 1, 1, 0.35); C('#ffffff', 0, -1, 1, 1, 0.35); C('#ffffff', 0, 1, 1, 1, 0.35); } break;
      case 'iceShard': C('#2a3a4a', -1, -3, 3, 4); C('#bfe8ff', 0, -3, 1, 3); C('#ffffff', 0, -3, 1, 1); break;
      case 'bone': C('#1a1418', -3, 0, 7, 2); C('#d8d2bf', -2, 0, 5, 1); C('#d8d2bf', -3, -1, 1, 1); C('#d8d2bf', 3, -1, 1, 1); C('#d8d2bf', -3, 1, 1, 1); C('#d8d2bf', 3, 1, 1, 1); break;
      case 'fungus': C('#6a3a8a', 0, -1, 2, 1); C('#a86ad8', 0, -2, 1, 1); break;
      case 'flower': { const c = ['#ff9ad8', '#fff0a0', '#a8d8ff', '#ffffff'][v]; C('#2a5a2a', 0, -2, 1, 2); C(c, -1, -4, 3, 1); C(c, 0, -5, 1, 3); C('#ffe060', 0, -4, 1, 1); break; }
      case 'shard': C('#1a2030', -1, -2, 3, 3); C('#d8ecff', 0, -2, 1, 2); C('#ffffff', 0, -2, 1, 1); break;
      case 'gear': C('#1a140e', -2, -2, 5, 5); C('#a88040', -1, -1, 3, 3); C('#d8b060', -1, -1, 3, 1); C('#1a140e', 0, 0, 1, 1); C('#a88040', -3, 0, 1, 1); C('#a88040', 3, 0, 1, 1); C('#a88040', 0, -3, 1, 1); C('#a88040', 0, 3, 1, 1); break;
      case 'filing': for (let i = 0; i < 4; i++) { const a = rnd(x, i, 5) * 6.3, X = Math.round((rnd(y, i, 6) - 0.5) * 9), Y = Math.round((rnd(x + y, i, 7) - 0.5) * 6); C('#171b26', X, Y, 2, 1); C('#171b26', X + Math.round(Math.cos(a)), Y - 1, 1, 1); C('#7a86a4', X, Y - 1, 1, 1, 0.7); } break;
      case 'bolt': C('#1a140e', 0, 0, 2, 2); C('#c8b8a0', 0, 0, 1, 1); break;
      case 'paper': C('#1a1410', -2, -1, 5, 3, 0.5); C('#e8dcc0', -2, -1, 4, 2); C('#a89a80', -1, 0, 3, 1); break;
      case 'inkDot': C('#0a0818', -1, 0, 3, 2, 0.8); C('#0a0818', 2, 1, 1, 1, 0.6); break;
      case 'starDust': C('#dce8ff', 0, 0, 1, 1, 0.8); C('#9ab0ff', -3, 2, 1, 1, 0.6); break;
      case 'lightShard': C('#2a2010', -1, -4, 3, 5); C('#fff0b0', 0, -3, 1, 3); C('#ffffff', 0, -3, 1, 1); break;
      case 'shell': C('#12242c', -3, -2, 7, 5); C('#f0d8c0', -2, -2, 5, 3); C('#fff4e4', -1, -2, 1, 3); C('#d8a898', 1, -2, 1, 3); C('#c08c84', -1, 1, 3, 1); break;
      case 'starfish': C('#e0784c', 0, -3, 1, 7); C('#e0784c', -3, -1, 7, 1); C('#e0784c', -2, 2, 1, 2); C('#e0784c', 2, 2, 1, 2); C('#f8b078', -1, -1, 3, 2); C('#8c3c34', -3, 0, 7, 1, 0.5); break;
      case 'coral': { const c = v % 2 ? ['#a83c5c', '#e4708c', '#fcb0b8'] : ['#b8602c', '#ec9850', '#fcd49c']; C(c[0], -3, 0, 7, 2); C(c[1], 0, -7, 2, 8); C(c[1], -3, -5, 2, 5); C(c[1], -2, -2, 3, 1); C(c[1], 3, -6, 2, 5); C(c[1], 1, -3, 3, 1); C(c[2], 0, -8, 1, 3); C(c[2], -3, -6, 1, 2); C(c[2], 3, -7, 1, 2); break; }
      case 'kelp': if (underWall) break; for (const [dx, n] of [[-2, 6], [0, 9], [2, 7]]) for (let i = 0; i < n; i++) C(i > n - 3 ? '#8cc87c' : i & 1 ? '#3c8458' : '#2c6a4c', dx + ((i >> 1) & 1), -i, 1, 1); break;
      case 'pebbleSand': C('#8a6434', -1, 1, 3, 1); C('#a07c4c', -1, -1, 3, 2); C('#ecd09c', -1, -1, 2, 1); break;
case 'pot': art(['...dd.....', '..dkkd....', '..dabd....', '.dabbcd...', 'dabbbccd..', 'dabbccdds.', '.sssssss..'], { d: '#7c5030', k: '#4a3020', a: '#d08c5c', b: '#b87048', c: '#965838', s: '#b48a4c' }); break; // 반쯤 묻힌 항아리
      case 'ribs': art(['..w.w..w...', '.w..w..w.w.', '.w.w..w..w.', 'gw.w.gw.gw.', 'g..g.g..g..', 'sssssssssss', '.sss.sss...'], { w: '#f0e4c4', g: '#c4ac80', s: '#b48a4c' }); break; // 모래에 묻힌 갈비뼈
      case 'skull': art(['w.......w', 'ww.www.ww', '.wwwwwww.', '..wkwkw..', '..gwwwg..', '...wwg...', '...gkg...', '..sssss..'], { w: '#f0e4c4', g: '#c4ac80', k: '#5a4028', s: '#b48a4c' }); break; // 뿔 달린 머리뼈
      case 'scarab': C('#1c1410', -2, -2, 5, 5); C('#2c8c8c', -1, -1, 3, 3); C('#7ce0d0', -1, -1, 1, 1); C('#d8a840', 0, -2, 1, 1); break;
      case 'crystalV': { const c = v % 2 ? ['#1c4c74', '#58b8e0', '#d0f8ff'] : ['#5c2878', '#c068e0', '#f8d0ff']; for (const [dx, n] of [[-3, 5], [0, 9], [3, 6]]) { C('#0c0820', dx - 1, -n, 4, n + 1); C(c[1], dx, -n + 1, 2, n); C(c[2], dx, -n + 1, 1, n - 2); C(c[0], dx + 1, -2, 1, 2); } break; }
      case 'crater': C('#1c1838', -4, -1, 9, 3); C('#1c1838', -2, -2, 5, 5); C('#6c5c9c', -3, 2, 7, 1); C('#6c5c9c', 4, 0, 1, 2); break;
      case 'featherGold': C('#1a1410', -3, 0, 7, 2, 0.5); C('#fff4d8', -2, 0, 5, 1); C('#e8c060', 2, 1, 2, 1); break;
    }
  }
}

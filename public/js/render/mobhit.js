// 보통 몬스터가 치는 순간: 무엇으로 치는지에 맞는 자국 (2026-12-23 · 예전엔 버섯이 받아도 박쥐가 물어도 똑같은 빨간 줄 셋이었다)
// 할퀴기 = 휜 발톱 자국 · 베기 = 칼자국 하나 · 찌르기 = 가는 줄 · 내려치기 = 흙먼지와 돌 조각 · 물기 = 위아래 이빨 · 몸통 = 부딪혀 튄 부스러기
import { gash } from './classfx.js';
import { ditherShape } from './dither.js';
import { hexA } from './color.js';
const S = (s) => new Set(s.split(' '));
const CLAW = S('bat fireBat shadeWraith wraith iceGolem yeti ghoul caveLurker mudLurker snowLurker shardBird frostWolf frostWitch dgFrostGiant dgIceMatron swampQueen');
const BLUNT = S('magmaGolem rockGolem raidGolem swampTroll ruinSentinel gargoyle steamGolem lightWarden boneGuard goblinChief dgMossChief dgSlimeKing dgStoneChief graveKeeper dgCryptWarden labyrinthLord coralCrab gearSpider archiveKeeper');
const STAB = S('imp jungleWasp royalGuard dragonGuard clockSoldier sandScorpion desertScorpion bandit lizardWarrior timeBat');
const BITE = S('leech glassSpider hyena raptor raptorAlpha poisonSpider mimic lavaLizard sandWorm glassCrawler lightEater raidDragon seaSerpent');
const BUMP = S('slime spikeSlime mirrorSlime shroom toxShroom jellyfish bigBeetle ironBeetle bookworm chargeBoar boarRunner cloudSheep wingedApostle townsfolk');
const kindOf = (id) => (CLAW.has(id) ? 'claw' : BLUNT.has(id) ? 'blunt' : STAB.has(id) ? 'stab' : BITE.has(id) ? 'bite' : BUMP.has(id) ? 'bump' : 'cut');
const INK = '#2a1414', P = [INK, '#5a2a24', '#a8564a', '#e8c8b0', '#f4e0cc', '#fff4e6'], rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
export function mobHit(g, f, k) { // k 1 → 0
  const u = 1 - k, al = k > 0.55 ? 1 : k / 0.55, c = Math.cos(f.ang), s = Math.sin(f.ang), d = Math.max(8, f.r - 12), x = f.x + c * d, y = f.y - 7 + s * d * 0.8, kd = kindOf(f.mob), grow = Math.min(1, u / 0.35);
  if (kd === 'cut') { gash(g, x, y, f.ang + Math.PI / 2, 24 * grow, 2.4, -6, P, al * 0.95, false, 1.5, 2); return; }
  if (kd === 'claw') { for (let i = -1; i <= 1; i++) gash(g, x - c * i * 1.5 - s * i * 5, y - s * i * 1.5 + c * i * 5, f.ang + 0.95, (i ? 12 : 15) * grow, 1.3, -3, P, al * 0.95, false, 1.3, 0); return; }
  if (kd === 'stab') { gash(g, x - c * 3, y - s * 3, f.ang, 20 * grow, 1.4, 0.6, P, al, false, 1.3, 1); return; }
  if (kd === 'bite') { const gap = 7 * (1 - Math.min(1, u / 0.3)) + 1; for (const v of [-1, 1]) for (let i = -2; i <= 2; i++) { const h = i % 2 ? 4 : 6, tx = Math.round(x + i * 3.2), ty = Math.round(y + v * gap); for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(3 * (1 - j / h))); g.fillStyle = hexA(INK, al); g.fillRect(tx - (w >> 1) - 1, ty + v * (h - j), w + 2, 1); g.fillStyle = hexA(P[j > h / 2 ? 5 : 3], al); g.fillRect(tx - (w >> 1), ty + v * (h - j), w, 1); } } return; }
  const big = kd === 'blunt', R = (big ? 11 : 7) * (0.5 + 0.5 * grow), gy = big ? f.y + s * d * 0.8 + 2 : y + 4, seed = (f.x * 7 + f.y * 3) | 0; // 흙먼지 · 부스러기
  ditherShape(g, (q) => Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2, r = R * q * (0.7 + rnd(i + seed) * 0.5); return [x + Math.cos(a) * r, gy + Math.sin(a) * r * 0.5 - (big ? 2 : 0)]; }), '#cbb79a', al * 0.5, 1.6);
  for (let i = 0; i < (big ? 9 : 6); i++) { const a = f.ang + (rnd(i + seed + 9) - 0.5) * 3, v = R * (0.6 + rnd(i * 3 + seed)) * (0.5 + u), px = Math.round(x + Math.cos(a) * v), py = Math.round(gy + Math.sin(a) * v * 0.5 - Math.sin(Math.min(1, u * 1.2) * Math.PI) * (big ? 9 : 6) * rnd(i + 5)), z = big && i % 3 === 0 ? 2 : 1; g.fillStyle = hexA(INK, al); g.fillRect(px - 1, py, z + 2, z + 1); g.fillStyle = hexA(i % 2 ? '#e2cfae' : '#a58c6a', al); g.fillRect(px, py, z, z); }
}

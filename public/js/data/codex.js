// 도감 = 탑의 기록. 몬스터 · 장소 · 물고기를 알아갈수록 도감 점수가 쌓이고, 점수로 레벨이 오른다.
import { MONSTERS, ZONES } from './monsters.js';
import { CAVE1_PLACES } from './maps/cave1.js';
import { OW_PLACES, WORLD_ZONE } from './maps/overworld.js';
import { FISH } from './goods.js';
export const PLACE_ZONES = [WORLD_ZONE, ...ZONES];

// 몬스터 도감 단계: 처치 수 1 / 5 / 15 / 50 / 100 (정예 · 보물 고블린은 1마리로 완성) · 100마리 뒤에도 100마리마다 1점
export const STAGE_KILLS = [1, 5, 15, 50, 100];
export const STAGE_POINTS = [1, 1, 2, 2, 3];
export const STAGE_MAX = STAGE_KILLS.length;
export const extraKillPts = (id, kills) => (MONSTERS[id] && !oneKill(MONSTERS[id]) && kills >= 200 ? Math.floor((kills - 100) / 100) : 0);
export const PLACE_POINTS = 3; // 새 장소 (예전 2 · 석판 · 유물 · 사람 칸을 없앤 몫을 여기로, 2026-12-25)
export const FISH_POINTS = 1; // 새 물고기

function oneKill(m) { return m.elite || m.treasure; }
export function monsterStage(id, kills) {
  const m = MONSTERS[id];
  if (!m || !kills) return 0;
  if (oneKill(m)) return STAGE_MAX;
  return STAGE_KILLS.filter((k) => kills >= k).length;
}
const stagePts = (stage) => STAGE_POINTS.slice(0, stage).reduce((a, b) => a + b, 0);

// 층마다의 장소 이름 (1층은 직접 설계한 방들, 나머지는 구역 이름)
export function zonePlaces(z) { return z.id === 'world' ? OW_PLACES : z.id === 'cave' ? CAVE1_PLACES : z.regions || []; }
export const placeKey = (zoneId, name) => `${zoneId}:${name}`;

export function codexPoints(s) {
  const c = s.codex || {};
  let pts = 0;
  for (const [id, n] of Object.entries(c.kills || {})) pts += stagePts(monsterStage(id, n)) + extraKillPts(id, n);
  pts += Object.keys(c.places || {}).length * PLACE_POINTS;
  pts += Object.keys(s.fishLog || {}).filter((id) => FISH[id]).length * FISH_POINTS;
  pts += c.old || 0; // 없앤 칸(석판 · 유물 · 사람)에서 이미 얻은 점수 — 레벨이 내려가지 않게 (data/removed.js)
  return pts;
}

// 레벨 L → L+1 에 필요한 점수: 3 + L
export const levelCost = (L) => Math.min(20, 3 + L); // 17레벨부터는 한 레벨에 20점 (끝없이 오른다)
export function levelFor(points) {
  let L = 1, need = levelCost(1);
  while (points >= need) { points -= need; L++; need = levelCost(L); }
  return { level: L, into: points, need };
}

// 도감 전체 칸 수 (진행률 표시용)
export function codexTotals(s) {
  const c = s.codex || {};
  const mons = Object.keys(MONSTERS).filter((id) => !MONSTERS[id].gone);
  return {
    monsters: { done: mons.filter((id) => monsterStage(id, c.kills?.[id]) >= STAGE_MAX).length, seen: mons.filter((id) => c.kills?.[id]).length, all: mons.length },
    places: { done: Object.keys(c.places || {}).length, all: PLACE_ZONES.reduce((a, z) => a + zonePlaces(z).length, 0) },
    fish: { done: Object.keys(s.fishLog || {}).filter((id) => FISH[id]).length, all: Object.keys(FISH).length },
  };
}

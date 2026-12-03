// 핵 (2026-12-03): 각인을 잔향으로 새기지 않는다. 몬스터가 낮은 확률로 「핵」을 떨구고, 핵을 끼우면 그 각인이 된다.
// - 핵 하나는 한 몬스터(같은 종의 탑 · 던전 판 포함)에서만 나온다. 핵 이름 = 「<몬스터>의 핵」
// - 보통 몬스터는 핵 하나 · 정예 · 보스는 여럿 (CORE_CAP)
// - 한 번에 최대 하나 떨어진다 · 이미 있는 핵이 또 나오면 그 핵이 한 단계 강해진다(최대 CORE_LV_MAX · 단계마다 수치 +8%)
// - 몬스터 주제가 없는 종족 스킬 각인(스킬을 주는 시작 · 레벨 각인)은 「종족의 핵」: 여정 보상과 종족 성지 일일 의뢰로만 얻는다
// - 종족 성지 일일 의뢰는 그 종족 스킬 각인의 핵 하나를 준다 (몬스터가 떨구는 것이어도) — raceCoreIds(save.js)
// - 숨은 각인은 조건을 채우면 그 핵을 바로 받는다
import { ENGRAVINGS } from './engravings.js';
import { ENGRAVING_SKILLS } from './skills.js';
import { MONSTERS, ECHOES } from './monsters.js';
import { PART_LIST } from './monsterparts.js';
import { DUNGEON_BOSSES } from './dungeons.js';

export const CORE_LV_MAX = 5;
export const CORE_LV_K = 0.08; // 단계마다 능력치 · 효과 수치 +8%
export const coreMul = (lv) => 1 + CORE_LV_K * (Math.max(1, Math.min(CORE_LV_MAX, lv || 1)) - 1);
// 떨어질 확률: 보통 3% · 정예 · 이름난 적 10% · 수호자 · 주인 · 던전 우두머리 25%
export const CORE_RATE = { normal: 0.03, elite: 0.1, boss: 0.25 };
const CORE_CAP = { normal: 2, elite: 5 };

const isStrong = (id) => { const d = MONSTERS[id]; return !!(d && (d.elite || d.boss || DUNGEON_BOSSES[id])); };
export const isRaceCore = (eid) => { const e = ENGRAVINGS[eid]; return !!(e && (e.start || e.lvEng) && !e.passiveOnly && ENGRAVING_SKILLS[eid]); }; // 스킬을 주는 시작 · 레벨 각인 (패시브로 바뀐 것은 몬스터가 떨군다)

// 같은 종의 다른 판(탑 · 던전 우두머리)은 같은 핵을 떨군다
const ALIAS = {}; // 몬스터 id → 핵 주인 id
for (const p of PART_LIST) for (const id of p.ids) ALIAS[id] = p.ids[0];
for (const [id, B] of Object.entries(DUNGEON_BOSSES)) if (B.base && !ALIAS[id]) ALIAS[id] = id; // 던전 우두머리는 따로 (자기 핵)
export const coreOwner = (mid) => ALIAS[mid] || mid;

// 핵 → 떨구는 몬스터(주인 id) · 몬스터 → 핵 목록
export const CORE_FROM = {};
export const MONSTER_CORES = {};
{
  const add = (eid, mid) => { CORE_FROM[eid] = mid; (MONSTER_CORES[mid] ||= []).push(eid); };
  // 1) 몬스터 부산물 각인: 그 몬스터 · 떨굴 몬스터를 정해 둔 각인(coreFrom · 지원 각인)
  for (const p of PART_LIST) if (ENGRAVINGS[p.eng]) add(p.eng, p.ids[0]);
  for (const [id, e] of Object.entries(ENGRAVINGS)) if (e.coreFrom && !CORE_FROM[id] && MONSTERS[e.coreFrom]) add(id, coreOwner(e.coreFrom));
  // 2) 나머지(문양 · 패시브 · 자원 각인): 재료 잔향을 주는 몬스터 중 핵이 가장 적은 몬스터 (센 각인은 정예 · 보스에게 먼저)
  const echoMons = {};
  for (const [mid, d] of Object.entries(MONSTERS)) {
    if (!d.echo || d.townsfolk || d.summonOnly) continue;
    const o = coreOwner(mid); if (o !== mid) continue;
    for (const k of [d.echo.id, d.part, d.condEcho?.id].filter(Boolean)) (echoMons[k] ||= []).push(mid);
  }
  const allMons = [...new Set(Object.values(echoMons).flat())];
  const ids = Object.keys(ENGRAVINGS).filter((id) => !CORE_FROM[id] && !ENGRAVINGS[id].hidden && !isRaceCore(id)).sort((a, b) => ENGRAVINGS[b].grade - ENGRAVINGS[a].grade || (a < b ? -1 : 1));
  const cnt = (m) => (MONSTER_CORES[m] || []).length, cap = (m) => (isStrong(m) ? CORE_CAP.elite : CORE_CAP.normal);
  for (const id of ids) {
    const e = ENGRAVINGS[id], big = e.grade >= 4;
    let cand = [...new Set(Object.keys(e.recipe || {}).flatMap((k) => echoMons[k] || []))];
    if (!cand.length) cand = allMons;
    const score = (m) => cnt(m) / cap(m) + (cnt(m) >= cap(m) ? 10 : 0) + (big && !isStrong(m) ? 0.6 : 0) + (!big && isStrong(m) ? 0.3 : 0);
    let best = cand.sort((x, y) => score(x) - score(y) || (x < y ? -1 : 1))[0];
    if (score(best) >= 10) best = allMons.sort((x, y) => score(x) - score(y) || (x < y ? -1 : 1))[0]; // 그 계열이 다 찼으면 아무 몬스터 중 가장 빈 곳
    add(id, best);
  }
}

export const coreName = (eid) => { const m = CORE_FROM[eid]; return m && MONSTERS[m] ? `${MONSTERS[m].name}의 핵` : isRaceCore(eid) ? `종족의 핵 · ${ENGRAVINGS[eid]?.name || ''}` : `${ENGRAVINGS[eid]?.name || ''}의 핵`; };

// 이 몬스터를 쓰러뜨렸을 때 떨어질 핵 (없으면 null). rnd: 0~1 난수 함수
export function rollCore(mid, rank, rnd) {
  const list = MONSTER_CORES[coreOwner(mid)]; if (!list?.length) return null;
  if (rnd() >= (CORE_RATE[rank] ?? CORE_RATE.normal)) return null;
  return list[Math.floor(rnd() * list.length) % list.length];
}

// 핵을 얻는다: 처음이면 가진 것으로 · 있으면 한 단계 강화 · 최대면 금화로. 돌려주는 것: { eid, lv, isNew, gold }
export const CORE_GOLD = (grade) => 40 * grade * grade;
export function gainCore(s, eid) {
  if (!ENGRAVINGS[eid]) return null;
  s.owned ||= {}; s.coreLv ||= {};
  if (!((s.owned[eid] || 0) > 0)) { s.owned[eid] = 1; s.coreLv[eid] = 1; ((s.codex ||= {}).cores ||= {})[eid] = 1; (s.newEng ||= []).push(eid); return { eid, lv: 1, isNew: true, gold: 0 }; }
  const lv = s.coreLv[eid] || 1;
  if (lv >= CORE_LV_MAX) { const g = CORE_GOLD(ENGRAVINGS[eid].grade); s.gold = (s.gold || 0) + g; return { eid, lv, isNew: false, gold: g }; }
  s.coreLv[eid] = lv + 1;
  return { eid, lv: lv + 1, isNew: false, gold: 0 };
}

// 예전 저장 옮기기: 남은 잔향 · 부산물 · 증표는 금화로(증표는 그 숨은 각인의 핵으로) · 가진 각인은 1단계 핵
export const ECHO_GOLD = (id) => (ECHOES[id]?.part ? 12 : ECHOES[id]?.rare ? 30 : 4);
export function migrateCores(s, hiddenEcho) {
  if (s.cores) return 0;
  s.cores = 1; s.owned ||= {}; s.coreLv ||= {};
  for (const [id, n] of Object.entries(s.owned)) if (n > 0) s.coreLv[id] ||= 1;
  let gold = 0;
  for (const [id, n] of Object.entries(s.echoes || {})) {
    if (!(n > 0)) continue;
    const hid = hiddenEcho?.(id); // 숨은 각인 증표 → 그 핵
    if (hid && ENGRAVINGS[hid]) { if (!(s.owned[hid] > 0)) { s.owned[hid] = 1; s.coreLv[hid] = 1; } continue; }
    gold += ECHO_GOLD(id) * n;
  }
  s.echoes = {}; s.gold = (s.gold || 0) + gold;
  return gold;
}

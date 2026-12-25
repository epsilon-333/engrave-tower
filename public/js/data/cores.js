// 핵 (2026-12-03): 각인을 잔향으로 새기지 않는다. 몬스터가 낮은 확률로 「핵」을 떨구고, 핵을 끼우면 그 각인이 된다.
// - 핵 하나는 한 몬스터(같은 종의 탑 · 던전 판 포함)에서만 나온다. 핵 이름 = 「<몬스터>의 핵」
// - 보통 몬스터는 핵 하나 · 정예 · 보스는 여럿 (CORE_CAP)
// - 한 번에 최대 하나 떨어진다 · 핵은 언제나 1단계 낱개로 가방(s.coreBag)에 쌓인다 (2026-12-05)
// - 작업대에서 같은 핵 · 같은 단계 둘을 합치면 한 단계 위 하나 (최대 5 · 5단계에 1단계 16개) · 하나를 넣으면 금화
// - 각인은 가진 그 핵 중 가장 높은 단계로 쓴다 · 단계마다 눈에 보이는 능력이 열린다 (data/coreasc.js · 수치만 오르는 +8%는 없앴다)
// - 몬스터 주제가 없는 종족 스킬 각인(스킬을 주는 시작 · 레벨 각인)은 「종족의 핵」: 여정 보상과 종족 성지 일일 의뢰로만 얻는다
// - 종족 성지 일일 의뢰는 그 종족 스킬 각인의 핵 하나를 준다 (몬스터가 떨구는 것이어도) — raceCoreIds(save.js)
// - 숨은 각인은 조건을 채우면 그 핵을 바로 받는다
import { ENGRAVINGS } from './engravings.js';
import { ENGRAVING_SKILLS } from './skills.js';
import { MONSTERS, ECHOES } from './monsters.js';
import { PART_LIST } from './monsterparts.js';
import { DUNGEON_BOSSES } from './dungeons.js';
import { CORE_MAP } from './coremap.js';

export const CORE_LV_MAX = 5;
export const CORE_LV_K = 0; // (예전 단계마다 +8% · 2026-12-05 단계 능력으로 바꿈)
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
export const GONE_TO = { iceWolf: 'frostWolf', shadowPanther: 'lightEater', harpy: 'hawkRider', harpyWarrior: 'shardBird', mirrorSelf: 'engraveKing' }; // 없앤 몬스터(gone · 2026-12-15 사용자)의 핵은 닮은 몬스터가 떨군다
for (const [a, b] of Object.entries(GONE_TO)) ALIAS[a] = b;
export const coreOwner = (mid) => ALIAS[mid] || mid;

// 핵 → 떨구는 몬스터(주인 id) · 몬스터 → 핵 목록
export const CORE_FROM = {};
export const MONSTER_CORES = {};
{
  const add = (eid, mid) => { CORE_FROM[eid] = mid; (MONSTER_CORES[mid] ||= []).push(eid); };
  // 1) 몬스터 부산물 각인: 그 몬스터 · 떨굴 몬스터를 정해 둔 각인(coreFrom · 지원 각인)
  for (const p of PART_LIST) if (ENGRAVINGS[p.eng]) add(p.eng, coreOwner(p.ids[0]));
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
// 몬스터 세기에 맞춘 다시 배정 (2026-12-05 · tools/coreassign.mjs gen → data/coremap.js): 핵 등급은 그대로, 떨구는 몬스터만 옮긴다
// 한 몬스터의 핵은 이웃한 두 색 등급 안 · 등급은 그 몬스터의 세기(만나는 곳 레벨 + 정예 · 보스)에 맞는다
export const BASE_FROM = { ...CORE_FROM };
for (const [eid, mid] of Object.entries(CORE_MAP)) {
  if (!CORE_FROM[eid] || !MONSTERS[mid]) continue;
  const old = MONSTER_CORES[CORE_FROM[eid]]; old.splice(old.indexOf(eid), 1); if (!old.length) delete MONSTER_CORES[CORE_FROM[eid]];
  CORE_FROM[eid] = mid; (MONSTER_CORES[mid] ||= []).push(eid);
}

// 이름이 떨구는 몬스터와 어긋나던 것 · 20층 주인이 1등급만 주던 것을 손으로 바로잡는다 (2026-12-23 · coreassign을 다시 돌려도 남는다)
const FIX_FROM = { frostFang: 'frostWolf', m_frostWolf: 'frostWolf', m_clockSoldier: 'clockSoldier', eSkeletons: 'necroAcolyte', supRegen: 'swampQueen', toxicFlask: 'swampQueen', m_jellyfish: 'swampQueen',
  demonHorn: 'chortShaman', emberHeart: 'salamander', leechFang: 'hyena', pKillBreath: 'raptor',
  // 바닷속 · 용궁을 없애며 옮긴 핵 (2026-12-25)
  m_seaSerpent: 'hourglassSpirit', wThrowPin: 'rockThrower', m_fallenKnight: 'wraithKnight', m_gearSpider: 'desertScorpion', rQuiet: 'iceShaman', m_dragonGuard: 'steamGolem', eBlizzard: 'frostWitch', queenCrown: 'clockmaker', pGills: 'jellyfish' };
for (const [eid, mid] of Object.entries(FIX_FROM)) {
  const from = CORE_FROM[eid]; if (!from || !MONSTERS[mid] || from === mid) continue;
  const old = MONSTER_CORES[from]; old.splice(old.indexOf(eid), 1); if (!old.length) delete MONSTER_CORES[from];
  CORE_FROM[eid] = mid; (MONSTER_CORES[mid] ||= []).push(eid);
}

// 숨은 각인의 핵도 몬스터가 떨군다 (2026-12-13 · 사용자): 탑 보스 · 던전 우두머리 하나에 숨은 핵 하나 · 쓰러뜨릴 때 3% · 조건을 채워 받는 길도 그대로
export const HIDDEN_RATE = 0.03;
export const HIDDEN_FROM = {}; const HIDDEN_OF = {};
{
  const hid = Object.keys(ENGRAVINGS).filter((id) => ENGRAVINGS[id].hidden).sort();
  const bosses = [...Object.keys(MONSTERS).filter((id) => MONSTERS[id].boss && !MONSTERS[id].summonOnly && !MONSTERS[id].townsfolk), ...Object.keys(DUNGEON_BOSSES).sort()];
  hid.forEach((eid, i) => { const m = bosses[(bosses.length - 1 - i) % bosses.length]; if (!m || HIDDEN_OF[m]) return; HIDDEN_FROM[eid] = m; HIDDEN_OF[m] = eid; }); // 센 보스(뒤쪽)부터
}
export const coreName = (eid) => { const m = CORE_FROM[eid] || HIDDEN_FROM[eid]; return m && MONSTERS[m] ? `${MONSTERS[m].name}의 핵` : isRaceCore(eid) ? `종족의 핵 · ${ENGRAVINGS[eid]?.name || ''}` : `${ENGRAVINGS[eid]?.name || ''}의 핵`; };

// 이 몬스터를 쓰러뜨렸을 때 떨어질 핵 (없으면 null). rnd: 0~1 난수 함수
export function rollCore(mid, rank, rnd) {
  const h = HIDDEN_OF[mid]; if (h && rnd() < HIDDEN_RATE) return h;
  const list = MONSTER_CORES[coreOwner(mid)]; if (!list?.length) return null;
  if (rnd() >= (CORE_RATE[rank] ?? CORE_RATE.normal)) return null;
  return list[Math.floor(rnd() * list.length) % list.length];
}

// 핵 가방: bag[lv] = 그 단계 핵의 수 (1~5) · 각인 단계 = 가진 핵 중 가장 높은 단계
export const coreBag = (s, eid) => { s.coreBag ||= {}; const b = (s.coreBag[eid] ||= [0, 0, 0, 0, 0, 0]); return b; };
export const ensureBag = (s, eid) => { if (s.owned?.[eid] > 0 && !coreCount(s, eid)) coreBag(s, eid)[Math.max(1, Math.min(CORE_LV_MAX, s.coreLv?.[eid] || 1))] = 1; }; // 핵 없이 가진 각인(여정 · 체험실이 바로 준 것): 그 단계 핵 하나
export const coreCount = (s, eid) => (s.coreBag?.[eid] || []).reduce((a, n) => a + (n || 0), 0);
function syncCore(s, eid) {
  const b = coreBag(s, eid); let top = 0; for (let l = CORE_LV_MAX; l >= 1; l--) if (b[l] > 0) { top = l; break; }
  s.owned ||= {}; s.coreLv ||= {};
  if (top) { s.owned[eid] = 1; s.coreLv[eid] = top; } else { delete s.owned[eid]; delete s.coreLv[eid]; }
  return top;
}
// 핵을 얻는다: 언제나 1단계 낱개. 돌려주는 것: { eid, lv: 지금 각인 단계, isNew, n1: 가방의 1단계 수 }
export const CORE_GOLD = (grade) => 40 * grade * grade;
export const coreSellGold = (eid, lv) => CORE_GOLD(ENGRAVINGS[eid]?.grade || 1) * 2 ** ((lv || 1) - 1);
export function gainCore(s, eid) {
  if (!ENGRAVINGS[eid]) return null;
  migrateBag(s); ensureBag(s, eid);
  const isNew = !(coreCount(s, eid) > 0);
  coreBag(s, eid)[1]++;
  if (isNew) { ((s.codex ||= {}).cores ||= {})[eid] = 1; (s.newEng ||= []).push(eid); }
  return { eid, lv: syncCore(s, eid), isNew, gold: 0, n1: s.coreBag[eid][1] };
}
// 작업대: 같은 단계 둘 → 한 단계 위 하나
export function mergeCore(s, eid, lv, other = eid) { // 같은 색 등급 · 같은 단계 둘 → 왼쪽(eid)이 한 단계 위 · 오른쪽(other)은 재료로 사라진다 (2026-12-05)
  if (!ENGRAVINGS[eid] || other !== eid) return null; // 완전히 같은 핵 · 같은 단계 둘만 (2026-12-13 사용자)
  ensureBag(s, eid); ensureBag(s, other); const a = coreBag(s, eid), b = coreBag(s, other);
  if (!(lv >= 1 && lv < CORE_LV_MAX) || (other === eid ? a[lv] < 2 : a[lv] < 1 || b[lv] < 1)) return null;
  if (other !== eid && coreCount(s, other) <= 1) return null; // 마지막 하나는 재료로 못 쓴다 (각인을 잃는다)
  a[lv]--; b[lv]--; a[lv + 1]++; const top = syncCore(s, eid); syncCore(s, other);
  return { eid, lv: lv + 1, top, opened: lv + 1 > (s.coreSeen?.[eid] || 1) };
}
// 작업대: 하나 → 금화 (마지막 하나는 팔 수 없다)
export function sellCore(s, eid, lv) {
  ensureBag(s, eid); const b = coreBag(s, eid); if (!(b[lv] >= 1) || coreCount(s, eid) <= 1) return 0;
  b[lv]--; syncCore(s, eid); const g = coreSellGold(eid, lv); s.gold = (s.gold || 0) + g; return g;
}
// 예전 저장: 가진 각인마다 그 단계 핵 하나
export function migrateBag(s) {
  if (s.coreBag) return;
  s.coreBag = {};
  for (const [id, n] of Object.entries(s.owned || {})) if (n > 0 && ENGRAVINGS[id]) coreBag(s, id)[Math.max(1, Math.min(CORE_LV_MAX, s.coreLv?.[id] || 1))] = 1;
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

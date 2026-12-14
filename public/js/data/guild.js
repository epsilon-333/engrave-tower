// 길드 · 용병 (2026-12-03 · docs/NEXT.md 3)
// - 왕도에서 길드를 세운다(금화). 길드 등급 1~4 = 함께 오르는 용병 1~4명
// - 길드 명성 (2026-12-04 · 사용자): 길드가 있으면 활동할 때마다 쌓인다(탑 층 · 수호자 · 주인 · 던전 정복 · 성지 일일 의뢰 · 용병과 함께면 더).
//   명성이 다음 등급의 기준을 넘으면 왕도 길드 회관에서 금화를 내고 등급을 올린다 (저장 키는 예전 그대로 guild.merit)
// - 용병은 길드 회관에서 뽑고(매일 여섯 명 · 레벨은 내 레벨이 아니라 길드 등급을 따른다 `hire` · 내 레벨을 넘지 않는다 · 레벨이 높을수록 비싸다) 계약을 해지한다
// - 용병은 핵 없이 온다 (2026-12-05 · 사용자): 내가 「선물」로 핵을 나눠 줘야 스킬을 쓴다
// - 용병을 내 팀으로 키운다 (2026-12-05 · 사용자): 처음엔 약하고 함께 오르며 자란다 · 층의 권장 레벨보다 낮을수록 경험을 많이 받는다(mercXpGain) · 내 레벨을 넘지 못한다
// - 포지션 넷: 방패(적을 끌어 붙잡는다) · 근접(소환체 · 가까운 적부터) · 원거리(멀리서 쏜다) · 지원(회복 · 보호막)
// - 용병과 함께 오르면 적이 많아지고 세진다 (perMerc) — 용병이 다 해 주지 않게, 나도 싸워야 한다
// - 층의 주인(10층마다)을 용병과 함께 쓰러뜨리면 길드 상자: 금화 + 그 구역 몬스터의 핵(50%)
// - 쓰러진 용병은 그 등반 동안 일어나지 않는다 (2026-12-14 사용자 · 탑을 나갔다 다시 들어오면 함께한다)
// - 선물: 장비(무기 · 왼손 · 방어구)는 내 가방에서 용병에게 넘어간다 · 핵은 공명을 나눠 준다(내 것은 그대로, 용병 하나에 넷까지)
import { RACES } from './races.js';
import { pickMercName, MERC_NAMES } from './mercnames.js';

export const GUILD = {
  foundCost: 3000,
  levels: [ // 길드 등급마다: 함께 오르는 용병 수 · 올리는 값(금화 · 명성 기준) · 명부(데리고 있을 수 있는 용병 수)
    { lv: 1, party: 1, roster: 3, hire: [1, 6] }, // hire: 용병소에 오는 용병의 레벨 (내 레벨을 넘지 않는다)
    { lv: 2, party: 2, roster: 4, gold: 5000, merit: 80, hire: [4, 12] },
    { lv: 3, party: 3, roster: 6, gold: 15000, merit: 400, hire: [10, 22] },
    { lv: 4, party: 4, roster: 8, gold: 40000, merit: 1200, hire: [18, 32] },
  ],
  // 명성: 층 · 수호자 · 주인 · 던전 정복 · 성지 일일 의뢰 (용병과 함께 깬 층은 ×2)
  // 난이도를 따른다 (2026-12-04 · 사용자): 그 일의 레벨 10마다 한 단계 — 탑은 층 · 던전은 던전 레벨(+지하 한 층마다 2) · 의뢰는 내 레벨 (fameTier)
  //   MMO의 평판 · 기여도처럼 어려운 일일수록 많이: 1~10층 한 바퀴 약 20 · 41~50층 약 100
  fame: { floor: 1, guardian: 3, lord: 8, dungeon: 5, daily: 3, mercK: 2 },
  // 용병과 함께 오르면 적이 따라 세진다 (2026-12-05 · 사용자: 용병이 소환수처럼 다 해 주지 않게 · 나도 싸워야 한다)
  // 용병 한 명마다 적 수 +30% · 체력 +35% · 공격력 +10% → 넷이면 수 ×2.2 · 체력 ×2.4 · 공격 ×1.4 (예전: 체력만 ×(1 + 0.6명))
  perMerc: { count: 0.3, hp: 0.35, atk: 0.1 },
  chestGold: (f) => 60 * f,
  chestCoreRate: 0.5,
};
export const fameTier = (lv) => 1 + Math.floor(Math.max(0, (lv || 1) - 1) / 10); // 1~10 → 1 · 41~50 → 5
// 명성 더하기: 다음 등급의 기준을 막 넘었으면 알릴 글
export function addFame(s, n) {
  const g = s.guild; if (!g || !Array.isArray(g.members) || !(n > 0)) return null;
  const nx = GUILD.levels[guildLv(s).lv], before = g.merit || 0;
  g.merit = before + n;
  return nx && before < nx.merit && g.merit >= nx.merit ? `길드 명성 ${g.merit} — 왕도 길드 회관에서 ${nx.lv}등급으로 올릴 수 있다` : null;
}
export const guildLv = (s) => GUILD.levels[Math.max(0, Math.min(3, (s.guild?.lv || 1) - 1))];

export const ROLES = {
  tank: { name: '방패', color: '#7ab0ff', alloc: { vit: 0.45, str: 0.3, pres: 0.25 }, weapons: ['knightSword', 'ironLongsword', 'mace'], off: 'buckler', range: 22, period: 1.0, desc: '적에게 붙어 끌어당긴다 (8초마다 둘레의 적이 4초 동안 이 용병을 노린다)' },
  melee: { name: '근접', color: '#ff8a5a', alloc: { str: 0.6, agi: 0.2, vit: 0.2 }, weapons: ['battleAxe', 'knightSword', 'spear', 'doubleAxe'], range: 24, period: 0.85, desc: '소환체 · 가까운 적부터 친다' },
  ranged: { name: '원거리', color: '#9ae06a', alloc: { agi: 0.5, sen: 0.25, vit: 0.25 }, weapons: ['huntBow', 'longbow', 'huntersBow'], range: 150, period: 1.0, desc: '거리를 두고 멀리서 쏜다' },
  support: { name: '지원', color: '#9dffd8', alloc: { spi: 0.4, mag: 0.3, vit: 0.3 }, weapons: ['apprenticeStaff', 'mossStaff', 'frostWand'], range: 130, period: 1.2, desc: '체력이 줄어든 쪽을 고치고(4초마다 최대 체력 12%) 보호막을 씌운다(10초마다 15%)' },
};
export const ROLE_LIST = Object.keys(ROLES);


export const mercPrice = (lv) => Math.round(10 * Math.pow(Math.max(1, lv), 1.6) / 10) * 10;
export const mercXpNeed = (lv) => 3 + Math.floor(lv / 5); // 함께 깬 층 수
export const MERC_CORE_MAX = 4; // 선물로 나눠 줄 수 있는 핵 수
// 함께 깬 층 하나의 경험: 1 · 층의 권장 레벨보다 4레벨 낮을 때마다 +1 (뒤처진 용병이 빨리 따라온다) · 수호자 ×2 · 주인 ×3
export const mercXpGain = (mlv, floorLv, kind) => (1 + Math.floor(Math.max(0, floorLv - mlv) / 4)) * (kind === 'lord' ? 3 : kind === 'guardian' ? 2 : 1);
export const mercLvCap = (playerLv) => Math.max(1, playerLv || 1); // 용병은 내 레벨을 넘지 못한다

// 오늘 용병소에 온 여섯 명 (날짜 · 저장 씨앗으로 정해진다 — 같은 날엔 같은 얼굴) · 레벨은 길드 등급의 hire 범위(내 레벨까지) · 핵 없음
export const MERC_ROSTER_V = 4; // 3: 판타지 이름 하나 (2026-12-09)
export function mercRoster(seed, day, guildGrade, playerLv, taken = []) {
  let r = ((seed >>> 0) ^ (day * 2654435761)) >>> 0;
  const rnd = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
  const pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
  const races = Object.keys(RACES), out = [], used = new Set(taken);
  for (let i = 0; i < 6; i++) {
    const role = ROLE_LIST[i % 4 === 0 ? 0 : i % 4 === 3 ? 3 : Math.floor(rnd() * 4)];
    const race = pick(races), R = ROLES[role];
    const [lo, hi] = GUILD.levels[Math.max(0, Math.min(3, (guildGrade || 1) - 1))].hire, cap = mercLvCap(playerLv);
    const mlv = Math.max(1, Math.min(cap, Math.round(lo + rnd() * (hi - lo))));
    const name = pickMercName(race, rnd, used); used.add(name);
    out.push({ id: `m${day}_${i}`, name, race, role, lv: mlv, xp: 0, weapon: pick(R.weapons), off: R.off || null, armor: null, cores: [], price: mercPrice(mlv) });
  }
  return out;
}

// 용병 능력치 배분 (레벨만큼 찍은 점수를 포지션 비율로)
export function mercAlloc(role, points) {
  const A = ROLES[role]?.alloc || ROLES.melee.alloc, out = {};
  let left = points;
  const ks = Object.keys(A);
  ks.forEach((k, i) => { const v = i === ks.length - 1 ? left : Math.floor(points * A[k]); out[k] = v; left -= v; });
  return out;
}
// 예전 이름(「도윤 바람손」처럼 이름 + 별칭)을 가진 용병은 새 이름 표에서 하나로 바꾼다 (2026-12-09 · 사용자)
export function renameOldMercs(g) {
  if (!g || !Array.isArray(g.members)) return 0;
  const all = new Set(Object.values(MERC_NAMES).flat()), used = new Set([...(g.usedNames || []), ...g.members.filter((m) => all.has(m.name)).map((m) => m.name)]), seen = new Set(); let n = 0;
  for (const m of g.members) {
    if (all.has(m.name) && !seen.has(m.name)) { seen.add(m.name); continue; } // 이름표에 있고 아직 겹치지 않은 이름은 그대로 (같은 이름 둘째부터 바꾼다)
    let h = 2166136261; for (const c of String(m.id || m.name)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h & 0x7fffffff) / 0x7fffffff; };
    m.name = pickMercName(m.race, rnd, used); used.add(m.name); seen.add(m.name); n++;
  }
  g.usedNames = [...new Set([...(g.usedNames || []), ...g.members.map((m) => m.name)])]; // 한 번 쓴 이름은 다시 뽑히지 않는다
  return n;
}
// 한 번이라도 데려온 이름 + 지금 명부 → 용병소에 같은 이름이 다시 나오지 않게
export function takenNames(g) { return new Set([...(g?.usedNames || []), ...(g?.members || []).map((m) => m.name)]); }
// 이미 뽑아 둔 오늘 명단에서 겹치는 이름(계약 안 한 것)만 다시 고른다
export function fixRosterNames(list, g) {
  const used = takenNames(g); let h = 7;
  for (const m of list) { if (m.hired) continue; if (used.has(m.name)) { const rnd = () => { h = (Math.imul(h, 1103515245) + 12345 + m.id.length) >>> 0; return (h & 0x7fffffff) / 0x7fffffff; }; m.name = pickMercName(m.race, rnd, used); } used.add(m.name); }
  return list;
}
export const raceName = (r) => RACES[r]?.name || r;

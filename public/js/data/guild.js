// 길드 · 용병 (2026-12-03 · docs/NEXT.md 3)
// - 왕도에서 길드를 세운다(금화). 길드 레벨 1~4 = 함께 오르는 용병 1~4명. 레벨은 금화 + 길드 공적(용병과 함께 깬 층)으로 올린다
// - 용병소: 매일 여섯 명이 온다(내 레벨 ±10). 레벨이 높을수록 비싸다. 데려오면 길드 명부에 남고, 함께 오르면 레벨이 오른다
// - 포지션 넷: 방패(적을 끌어 붙잡는다) · 근접(소환체 · 가까운 적부터) · 원거리(멀리서 쏜다) · 지원(회복 · 보호막)
// - 용병과 함께 오르면 적이 단단해진다: 체력 ×(1 + 0.6 × 용병 수) — 머릿수로 밀어붙이지 못하게
// - 층의 주인(10층마다)을 용병과 함께 쓰러뜨리면 길드 상자: 금화 + 그 구역 몬스터의 핵(50%)
// - 쓰러진 용병은 그 등반에서 빠진다 (다음 등반엔 돌아온다)
// - 선물: 장비(무기 · 왼손 · 방어구)는 내 가방에서 용병에게 넘어간다 · 핵은 공명을 나눠 준다(내 것은 그대로, 용병 하나에 넷까지)
import { RACES } from './races.js';

export const GUILD = {
  foundCost: 3000,
  levels: [ // 길드 레벨마다: 함께 오르는 용병 수 · 올리는 값(금화 · 공적) · 명부(데리고 있을 수 있는 용병 수)
    { lv: 1, party: 1, roster: 3 },
    { lv: 2, party: 2, roster: 4, gold: 6000, merit: 30 },
    { lv: 3, party: 3, roster: 6, gold: 15000, merit: 100 },
    { lv: 4, party: 4, roster: 8, gold: 40000, merit: 250 },
  ],
  meritFloor: 1, meritLord: 5, // 용병과 함께 깬 층 하나 · 주인 하나
  hpPerMerc: 0.6,
  chestGold: (f) => 60 * f,
  chestCoreRate: 0.5,
};
export const guildLv = (s) => GUILD.levels[Math.max(0, Math.min(3, (s.guild?.lv || 1) - 1))];

export const ROLES = {
  tank: { name: '방패', color: '#7ab0ff', alloc: { vit: 0.45, str: 0.3, pres: 0.25 }, weapons: ['knightSword', 'ironLongsword', 'mace'], off: 'buckler', range: 22, period: 1.0, desc: '적에게 붙어 끌어당긴다 (8초마다 둘레의 적이 4초 동안 이 용병을 노린다)' },
  melee: { name: '근접', color: '#ff8a5a', alloc: { str: 0.6, agi: 0.2, vit: 0.2 }, weapons: ['battleAxe', 'knightSword', 'spear', 'doubleAxe'], range: 24, period: 0.85, desc: '소환체 · 가까운 적부터 친다' },
  ranged: { name: '원거리', color: '#9ae06a', alloc: { agi: 0.5, sen: 0.25, vit: 0.25 }, weapons: ['huntBow', 'longbow', 'huntersBow'], range: 150, period: 1.0, desc: '거리를 두고 멀리서 쏜다' },
  support: { name: '지원', color: '#9dffd8', alloc: { spi: 0.4, mag: 0.3, vit: 0.3 }, weapons: ['apprenticeStaff', 'mossStaff', 'frostWand'], range: 130, period: 1.2, desc: '체력이 줄어든 쪽을 고치고(4초마다 최대 체력 12%) 보호막을 씌운다(10초마다 15%)' },
};
export const ROLE_LIST = Object.keys(ROLES);

const FIRST = ['아린', '브람', '세오', '도윤', '카이', '레아', '모르', '하넬', '이브', '로칸', '유나', '테오', '미르', '산하', '가렌', '벨라', '오웬', '지안', '라온', '케일', '단', '루', '나비', '토르'];
const LAST = ['바람손', '철갑', '은빛', '잿날', '한줄기', '붉은매', '돌방패', '새벽', '긴그림자', '가시덤불', '푸른창', '외눈'];

export const mercPrice = (lv) => Math.round(40 * Math.pow(Math.max(1, lv), 1.6) / 10) * 10;
export const mercXpNeed = (lv) => 3 + Math.floor(lv / 5); // 함께 깬 층 수
export const MERC_CORES = { min: 2, max: 4 };

// 오늘 용병소에 온 여섯 명 (날짜 · 저장 씨앗으로 정해진다 — 같은 날엔 같은 얼굴)
export function mercRoster(seed, day, lv, pickCores) {
  let r = ((seed >>> 0) ^ (day * 2654435761)) >>> 0;
  const rnd = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
  const pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
  const races = Object.keys(RACES), out = [];
  for (let i = 0; i < 6; i++) {
    const role = ROLE_LIST[i % 4 === 0 ? 0 : i % 4 === 3 ? 3 : Math.floor(rnd() * 4)];
    const race = pick(races), R = ROLES[role];
    const mlv = Math.max(1, Math.min(150, Math.round(lv + (rnd() * 20 - 10))));
    const nCore = MERC_CORES.min + Math.floor(rnd() * (MERC_CORES.max - MERC_CORES.min + 1));
    out.push({ id: `m${day}_${i}`, name: `${pick(FIRST)} ${pick(LAST)}`, race, role, lv: mlv, xp: 0, weapon: pick(R.weapons), off: R.off || null, armor: null, cores: pickCores(role, race, nCore, rnd), price: mercPrice(mlv) });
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
export const raceName = (r) => RACES[r]?.name || r;

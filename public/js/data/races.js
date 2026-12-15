// 종족: 기본 스탯, 레벨당 자동 성장, 종족 자원(스킬 콤보의 연료), 고유 특성
// res: 자원 규칙 (max 100) — 2026-11-19 통일: 모든 종족 처치 +5 · 초당 +2(보스와 싸우는 중엔 초당 +5, sim/resource.js) · 저절로 줄지 않는다. 적중으로는 얻지 않는다. 그 밖의 획득은 자원 각인(data/resengs.js)
//   (코드는 hurt 피격 · dodge 회피 · crit · dash 도 읽지만 지금은 쓰지 않는다)
export const RACES = {
  dino: {
    name: '공룡 수인', origin: '원시림',
    desc: '사냥으로 살아남는다. 적을 때릴 때마다 최대 체력 0.5% 회복.',
    strong: '근력 · 민첩', weak: '마법 저항 낮음',
    base: { str: 15, mag: 3, agi: 15, vit: 12, sen: 10, spi: 5, pres: 6, mres: 4 },
    growth: { str: 1 },
    mult: { str: 1.1, agi: 1.1, mag: 0.7, spi: 0.85 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '사냥의 피',
    res: { key: 'instinct', name: '본능', color: '#ff9a3a', regen: 2, kill: 5 },
  },
  wizard: {
    name: '마법사', origin: '인간',
    desc: '마력으로 주문을 시전한다. 시전 중에는 움직일 수 없다. 마법 피해 +20% · 시전 시간 -20%.',
    strong: '마력 · 정신 · 마법 피해 +10%', weak: '물리 저항이 가장 낮음',
    base: { str: 3, mag: 18, agi: 8, vit: 6, sen: 9, spi: 15, pres: 3, mres: 9 },
    growth: { mag: 1 },
    mult: { mag: 1.0, spi: 1.1, str: 0.7, vit: 1.15, pres: 1 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '주문 증폭',
    res: { key: 'mana', name: '마력', color: '#4a8aff', regen: 2, kill: 5, start: 100 },
  },
  knight: {
    name: '기사', origin: '인간',
    desc: '때리고 쓰러뜨릴수록 오러가 쌓이고, 오러를 실어 강타한다. 최대 체력 +35%, 받는 물리 피해 -15%.',
    strong: '최대 체력 +50% · 물리 피해 -20%', weak: '마력 낮음 · 마법 저항 낮음',
    base: { str: 17, mag: 3, agi: 9, vit: 16, sen: 6, spi: 7, pres: 15, mres: 7 },
    growth: { str: 1 },
    mult: { str: 1.1, pres: 1.15, vit: 1.1, mag: 0.75 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '수호의 맹세',
    res: { key: 'grit', name: '오러', color: '#ffd84a', regen: 2, kill: 5 },
  },
  orc: {
    name: '오크', origin: '황야',
    desc: '체력이 낮을수록 피해가 커진다(체력 10% 이하에서 +80%). 맞으면 3초 동안 분노: 피해 +30% · 흡혈 10%.',
    strong: '근력 · 체력', weak: '마력 거의 없음 · 마법 저항 낮음',
    base: { str: 16, mag: 2, agi: 9, vit: 15, sen: 7, spi: 5, pres: 6, mres: 3 },
    growth: { str: 1 },
    mult: { str: 1.1, vit: 1.1, mag: 0.6, mres: 0.8 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '피의 분노',
    res: { key: 'rage', name: '분노', color: '#ff4a3a', regen: 2, kill: 5 },
  },
  undead: {
    name: '언데드', origin: '묘지',
    desc: '영혼을 거둬 저주를 터뜨린다. 물리 공격 회피 +5%. 독 · 저주 · 출혈 피해 -30%.',
    strong: '물리 회피 +30% · 독 · 저주 · 출혈 피해 -30%', weak: '마법 저항 낮음 · 느림',
    base: { str: 6, mag: 17, agi: 6, vit: 11, sen: 6, spi: 10, pres: 15, mres: 6 },
    growth: { mag: 1 },
    mult: { pres: 1.15, mag: 1.2, agi: 0.85, vit: 1.1 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '썩은 몸',
    res: { key: 'soul', name: '영혼', color: '#c45cff', regen: 2, kill: 5 }, // 맞힐 때마다 · 쓰러뜨리면 많이 오르고, 저절로 줄지 않는다
  },
  assassin: {
    name: '암살자', origin: '뒷골목',
    desc: '피하고 파고들며 그림자를 모은다. 모든 공격 회피 +5%. 대시가 그림자 순간이동이다(벽 · 허공도 건너뛴다).',
    strong: '민첩 · 감각', weak: '체력 낮음 · 저항 낮음',
    base: { str: 9, mag: 4, agi: 20, vit: 8, sen: 16, spi: 6, pres: 4, mres: 5 },
    growth: { agi: 1 },
    mult: { agi: 1.1, sen: 1.2, vit: 0.9, pres: 0.8 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '그림자 사냥꾼',
    res: { key: 'shadow', name: '그림자', color: '#8a6aff', regen: 2, kill: 5 },
  },
  elf: {
    name: '엘프', origin: '숲',
    desc: '정령과 함께 싸운다. 멀리서 맞힐수록 투사체 피해가 커진다(거리 260에서 +50%, 그 사이는 고르게).',
    strong: '민첩 · 마력', weak: '체력 낮음 · 가까이에서 약함',
    base: { str: 5, mag: 14, agi: 15, vit: 7, sen: 12, spi: 11, pres: 4, mres: 8 },
    growth: { agi: 1 },
    mult: { agi: 1.1, sen: 1.1, mag: 1.1, str: 0.75, vit: 1.1 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '먼 사격',
    res: { key: 'spirit', name: '정령력', color: '#7be38a', regen: 2, kill: 5 },
  },
  dragon: {
    name: '용족', origin: '화산',
    desc: '불을 다루는 고대 혈통. 화염 피해 +50%, 화상 지속 2배. 화상 · 냉기 피해 -30%.',
    strong: '화염 피해 +50% · 화상 지속 2배 · 화상 · 냉기 피해 -30%', weak: '느림 · 회피 낮음',
    base: { str: 13, mag: 13, agi: 10, vit: 11, sen: 6, spi: 7, pres: 7, mres: 9 },
    growth: { str: 1, mag: 1 },
    mult: { str: 1.15, mag: 1.1, mres: 1.1, vit: 1.15 }, // 능력치 비율 보정 (높아지는 것 · 낮아지는 것)
    passive: '용의 피',
    res: { key: 'dragon', name: '용기', color: '#ff6a2a', regen: 2, kill: 5 },
  },
};

// 종족 특성 수치 (2026-11-10 개편: 종족마다 특성 하나 · 둘을 숫자로 분명하게, 예전 특성은 모두 뺐다)
export const RACE_FX = {
  assassinDodge: 0.05, // 암살자: 모든 공격 회피 +5% (2026-12-11 사용자)
  assassinBlink: 64,     // 암살자: 대시 = 그림자 순간이동 (벽 · 허공 · 물도 건너뛴다 · 내릴 자리는 땅)
  undeadPhysDodge: 0.05, // 언데드: 물리 공격 회피 +5% (2026-12-11 사용자)
  wizardMag: 1.2,        // 마법사: 마법 피해 +20% (2026-12-11 사용자)
  wizardCast: 0.8,       //        캐스팅 시간 -20%
  wizardStaffMana: 0,   // 마법사: 지팡이 평타가 쓰는 마력 배율 (2026-11-24: 0 — 자원 통일(초당 +2) 뒤로 한 발 5~7 마력이 공격 속도를 못 따라가 평타가 자꾸 「지팡이 휘두르기」로 바뀌고 스킬 쓸 마력도 남지 않았다)
  wizardHp: 1.0,         //        최대 체력 -10%
  dragonFire: 1.5,       // 용족: 화염 피해 +50% (화상은 아래 dragonBurn)
  knightAtkSpd: 0.7,     // 기사: 평타가 느리다 (×0.7) · 대신 한 방이 그만큼 세다 (1초 평균 피해는 같다)
  dragonBurn: 1,         // 용족: 화상 피해 배율 (2026-11-16 2배 → 2026-12-13 사용자: 너무 세서 1배 · 지속 2배만 남김)
  dragonBurnT: 2,        // 용족: 화상 지속 시간 2배 (3초 → 6초)
  knightPhys: 0.85,       // 기사: 받는 물리 피해 -20%
  knightHp: 1.35,         //      최대 체력 +50%
  dinoHitHeal: 0.005,     // 공룡 수인: 때릴 때마다 최대 체력 0.5% 회복 (2026-12-15 사용자 · 예전 처치마다)
  elfFar: 0.5,           // 엘프: 맞힌 거리에 따라 투사체 피해 +0~50% (2026-12-11 사용자)
  elfFarRange: 260,      //      가장 긴 무기 사거리에서 최대
  orcLow: 0.8,           // 오크: 체력이 낮을수록 피해 +0~80% (2026-11-16 예전 100%) (체력 100% → 0 · 10% 이하 → 최대)
  orcLowAt: 0.1,
  orcHurtT: 3,           //      맞으면 3초 (2026-12-08) 동안 분노: 피해 +30%
  orcHurtMul: 1.3,
  orcRageLs: 10,         //      분노 중 흡혈 (평타 · 범위) (2026-12-08 · 광전사: 맞으며 버틴다)
};
// 종족 내성 상태이상 (그 피해 -30% · 2026-12-13 예전 면역)
export const RACE_IMMUNE = { undead: ['poison', 'curse', 'bleed'], dragon: ['burn', 'chill'] };

// 예전 저장 데이터의 종족 이름 변환
export const RACE_MIGRATE = { human: 'knight', dwarf: 'knight', beast: 'dino' };

export const POINTS_PER_LEVEL = 1; // 레벨이 오르면 스탯 포인트 하나
// 자동 성장을 절반으로 줄인 만큼(레벨마다 0.75)을 자유 포인트로 돌려준다 → 레벨마다 1.75점
export const GROWTH_MUL = 0; // 저절로 오르는 스탯 없음 (2026-12-13 사용자 · 예전 0.5)
export const pointsAt = (level) => 2 * Math.max(0, level - 1); // 레벨마다 2점 (2026-12-13 사용자 · 예전 1.75)

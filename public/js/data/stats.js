// 스탯 정의, 구간 효율, 각성. 서버와 클라이언트가 함께 쓰는 순수 데이터.

export const BASE_STATS = ['str', 'mag', 'agi', 'vit', 'sen', 'spi'];

export const STAT_INFO = {
  str: { name: '근력', short: '근', desc: '물리 공격력 · 덤: 물리 방어 · 넉백 · 경직 (살짝)' },
  mag: { name: '마력', short: '마', desc: '마법 공격력 · 덤: 마법 방어 · 스킬 범위 (살짝)' },
  agi: { name: '민첩', short: '민', desc: '회피 (20 → 12% · 60 → 30% · 최대 60%), 공격 속도 (최대 +110%), 이동 속도 (최대 +30% · 높을수록 덜 오른다)' },
  vit: { name: '체력', short: '체', desc: '최대 HP, 자연 회복' },
  sen: { name: '감각', short: '감', desc: '치명타 확률 · 피해, 약점 찌르기(방어 무시 최대 30%), 숨은 상자를 멀리서 알아챈다' },
  spi: { name: '정신', short: '정', desc: '상태이상 저항·지속 감소, 캐스팅 시간' },
  pres: { name: '근력', short: '근', desc: '받는 물리 피해 감소' },
  mres: { name: '마력', short: '마', desc: '받는 마법 피해 감소' },
};

// 흡혈 1 = 평타로 준 피해의 0.3%를 체력으로 되찾는다 (세계 계산과 화면 설명이 이 값 하나를 쓴다)
export const LIFESTEAL_PER = 0.003;
export const SPECIAL_INFO = {
  lifesteal: { name: '흡혈', unit: '', desc: `1마다 평타로 준 피해의 ${LIFESTEAL_PER * 100}%를 체력으로 (범위 공격 · 한 번에 맞힌 두 번째 적부터는 그 35%, 한 번에 최대 체력 2.5%까지)` },
  reflect: { name: '반사', unit: '%' },
  // 상태이상 스탯 (2026-12-13 사용자): 지속 피해 · 둔화는 이 값만 따른다 · 한 중첩 초당 1 + 0.25 × 스탯
  toxicity: { name: '독성', unit: '', desc: '중독 피해: 한 중첩 초당 1 + 독성 × 0.25' },
  fireAff: { name: '화염 친화', unit: '', desc: '화상 피해: 한 중첩 초당 1 + 화염 친화 × 0.25' },
  sharp: { name: '날카로움', unit: '', desc: '출혈 피해: 한 중첩 초당 1 + 날카로움 × 0.25' },
  iceAff: { name: '냉기 친화', unit: '', desc: '냉기: 1마다 둔화 +1% · 지속 +2%' },
  pierce: { name: '관통', unit: '%' },
  tenacity: { name: '강인함', unit: '' },
};

// 스탯이 높을수록 포인트당 가치가 커진다 → 한쪽으로 몰수록 강해짐
export const TIERS = [[20, 1.0], [40, 1.3], [60, 1.7], [Infinity, 2.2]];

export function eff(v) {
  let total = 0, prev = 0;
  for (const [cap, m] of TIERS) {
    if (v <= prev) break;
    total += (Math.min(v, cap) - prev) * m;
    prev = cap;
  }
  return Math.max(0, total);
}

// 스탯 각성: 30/50/70/90 도달 시 열림. 고르게 올리면 하나도 못 연다.
export const AWAKENINGS = {
  str: [
    { at: 30, name: '단련', desc: '물리 공격력 +10%', effects: [{ type: 'mul', key: 'physAtk', v: 1.1 }] },
    { at: 50, name: '강타', desc: '4번째 공격마다 피해 2배', effects: [{ type: 'flag', flag: 'heavyHit' }] },
    { at: 70, name: '괴력', desc: '물리 공격력 +15%, 넉백 강화', effects: [{ type: 'mul', key: 'physAtk', v: 1.15 }, { type: 'add', key: 'knockback', v: 80 }] },
    { at: 90, name: '파쇄', desc: '적 물리 저항 25% 무시', effects: [{ type: 'add', key: 'physPen', v: 0.25 }] },
    { at: 110, name: '거인의 힘', desc: '물리 공격력 +10%', effects: [{ type: 'mul', key: 'physAtk', v: 1.1 }] },
    { at: 150, name: '갑옷 분쇄', desc: '적 물리 저항 15% 더 무시', effects: [{ type: 'add', key: 'physPen', v: 0.15 }] },
    { at: 200, name: '산을 쪼개는 팔', desc: '물리 공격력 +15%', effects: [{ type: 'mul', key: 'physAtk', v: 1.15 }] },
    { at: 250, name: '파멸의 일격', desc: '치명타 피해 +40%', effects: [{ type: 'add', key: 'critDmg', v: 0.4 }] },
    { at: 300, name: '전설의 근력', desc: '물리 공격력 +20%, 받는 피해 -5%', effects: [{ type: 'mul', key: 'physAtk', v: 1.2 }, { type: 'mul', key: 'dmgTakenMul', v: 0.95 }] },
  ],
  mag: [
    { at: 30, name: '마력 각성', desc: '마법 공격력 +10%', effects: [{ type: 'mul', key: 'magAtk', v: 1.1 }] },
    { at: 50, name: '원소 이해', desc: '원소 반응 피해 +50%', effects: [{ type: 'mul', key: 'reactionMul', v: 1.5 }] },
    { at: 70, name: '마력 폭주', desc: '마법 투사체가 작게 폭발', effects: [{ type: 'flag', flag: 'magicBurst' }] },
    { at: 90, name: '대마도', desc: '적 마법 저항 25% 무시, 마법 공격력 +10%', effects: [{ type: 'add', key: 'magPen', v: 0.25 }, { type: 'mul', key: 'magAtk', v: 1.1 }] },
    { at: 110, name: '깊은 마력', desc: '마법 공격력 +10%', effects: [{ type: 'mul', key: 'magAtk', v: 1.1 }] },
    { at: 150, name: '원소 지배', desc: '원소 반응 피해 +30%', effects: [{ type: 'mul', key: 'reactionMul', v: 1.3 }] },
    { at: 200, name: '마력의 바다', desc: '마법 공격력 +15%', effects: [{ type: 'mul', key: 'magAtk', v: 1.15 }] },
    { at: 250, name: '결계 붕괴', desc: '적 마법 저항 15% 더 무시', effects: [{ type: 'add', key: 'magPen', v: 0.15 }] },
    { at: 300, name: '전설의 마력', desc: '마법 공격력 +20%, 스킬 자원 -10%', effects: [{ type: 'mul', key: 'magAtk', v: 1.2 }, { type: 'mul', key: 'costMul', v: 0.9 }] },
  ],
  agi: [
    { at: 30, name: '경쾌', desc: '이동 속도 +15%, 대시 쿨타임 -10%', effects: [{ type: 'mul', key: 'moveSpeed', v: 1.15 }, { type: 'mul', key: 'dashCd', v: 0.9 }] },
    { at: 50, name: '날렵함', desc: '회피 +5%, 대시 쿨타임 -15%', effects: [{ type: 'add', key: 'dodge', v: 0.05 }, { type: 'mul', key: 'dashCd', v: 0.85 }] },
    { at: 70, name: '연격', desc: '공격 속도 +20%', effects: [{ type: 'mul', key: 'atkSpeed', v: 1.2 }] },
    { at: 90, name: '질풍', desc: '30% 확률로 한 번 더 공격', effects: [{ type: 'flag', flag: 'doubleAttack' }] },
    { at: 110, name: '바람걸음', desc: '이동 속도 +10%', effects: [{ type: 'mul', key: 'moveSpeed', v: 1.1 }] },
    { at: 150, name: '잔상', desc: '회피 +5%', effects: [{ type: 'add', key: 'dodge', v: 0.05 }] },
    { at: 200, name: '폭풍 연격', desc: '공격 속도 +15%', effects: [{ type: 'mul', key: 'atkSpeed', v: 1.15 }] },
    { at: 250, name: '순간이동', desc: '대시 쿨타임 -20%', effects: [{ type: 'mul', key: 'dashCd', v: 0.8 }] },
    { at: 300, name: '전설의 민첩', desc: '공격 속도 +15%, 회피 +5%', effects: [{ type: 'mul', key: 'atkSpeed', v: 1.15 }, { type: 'add', key: 'dodge', v: 0.05 }] },
  ],
  vit: [
    { at: 30, name: '재생', desc: '초당 최대 HP 0.18% 회복', effects: [{ type: 'add', key: 'regen', v: 0.0018 }] },
    { at: 50, name: '거구', desc: '최대 HP +20%', effects: [{ type: 'mul', key: 'maxHp', v: 1.2 }] },
    { at: 70, name: '철혈', desc: '받는 피해 -10%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.9 }] },
    { at: 90, name: '불굴', desc: '치명상을 1 HP로 버팀 (90초마다)', effects: [{ type: 'flag', flag: 'lastStand' }] },
    { at: 110, name: '단단한 몸', desc: '최대 HP +10%', effects: [{ type: 'mul', key: 'maxHp', v: 1.1 }] },
    { at: 150, name: '강철 피부', desc: '받는 피해 -7%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.93 }] },
    { at: 200, name: '거인의 몸', desc: '최대 HP +15%', effects: [{ type: 'mul', key: 'maxHp', v: 1.15 }] },
    { at: 250, name: '끈질긴 생명', desc: '초당 최대 HP 0.11% 회복', effects: [{ type: 'add', key: 'regen', v: 0.0011 }] },
    { at: 300, name: '전설의 체력', desc: '최대 HP +20%, 받는 피해 -5%', effects: [{ type: 'mul', key: 'maxHp', v: 1.2 }, { type: 'mul', key: 'dmgTakenMul', v: 0.95 }] },
  ],
  sen: [
    { at: 30, name: '예리함', desc: '치명타 확률 +5%', effects: [{ type: 'add', key: 'crit', v: 0.05 }] },
    { at: 50, name: '약점 간파', desc: '치명타가 적에게 표식(+20% 피해)', effects: [{ type: 'flag', flag: 'markOnCrit' }] },
    { at: 70, name: '급소', desc: '치명타 피해 +50%', effects: [{ type: 'add', key: 'critDmg', v: 0.5 }] },
    { at: 90, name: '마무리', desc: 'HP 30% 이하인 적에게 주는 피해 +25%', effects: [{ type: 'add', key: 'lowHunt', v: 0.25 }] },
    { at: 110, name: '매의 눈', desc: '치명타 확률 +5%', effects: [{ type: 'add', key: 'crit', v: 0.05 }] },
    { at: 150, name: '급소 연구', desc: '치명타 피해 +30%', effects: [{ type: 'add', key: 'critDmg', v: 0.3 }] },
    { at: 200, name: '사냥꾼의 직감', desc: 'HP 30% 이하 적에게 피해 +15%', effects: [{ type: 'add', key: 'lowHunt', v: 0.15 }] },
    { at: 250, name: '꿰뚫는 시선', desc: '치명타 확률 +7%', effects: [{ type: 'add', key: 'crit', v: 0.07 }] },
    { at: 300, name: '전설의 감각', desc: '치명타 피해 +50%', effects: [{ type: 'add', key: 'critDmg', v: 0.5 }] },
  ],
  spi: [
    { at: 30, name: '평정', desc: '받는 상태이상 지속 -30%, 얻는 종족 자원 +10%', effects: [{ type: 'add', key: 'statusRes', v: 0.3 }, { type: 'mul', key: 'resGain', v: 1.1 }] },
    { at: 50, name: '정화', desc: '8초마다 상태이상 해제', effects: [{ type: 'flag', flag: 'cleanse' }] },
    { at: 70, name: '절약', desc: '스킬에 쓰는 종족 자원 -30%', effects: [{ type: 'mul', key: 'costMul', v: 0.7 }] },
    { at: 90, name: '명경지수', desc: '상태이상 면역', effects: [{ type: 'flag', flag: 'statusImmune' }] },
    { at: 110, name: '고요한 마음', desc: '스킬 자원 -10%', effects: [{ type: 'mul', key: 'costMul', v: 0.9 }] },
    { at: 150, name: '흐름', desc: '얻는 종족 자원 +20%', effects: [{ type: 'mul', key: 'resGain', v: 1.2 }] },
    { at: 200, name: '깨달음', desc: '스킬 자원 -10%', effects: [{ type: 'mul', key: 'costMul', v: 0.9 }] },
    { at: 250, name: '무념', desc: '받는 상태이상 지속 -30%', effects: [{ type: 'add', key: 'statusRes', v: 0.3 }] },
    { at: 300, name: '전설의 정신', desc: '얻는 종족 자원 +30%', effects: [{ type: 'mul', key: 'resGain', v: 1.3 }] },
  ],
  pres: [
    { at: 40, name: '철벽', desc: '물리 공격 15% 확률로 완전 방어', effects: [{ type: 'flag', flag: 'blockPhys' }] },
    { at: 70, name: '가시 갑주', desc: '반사 +10%', effects: [{ type: 'add', key: 'reflect', v: 10 }] },
    { at: 110, name: '두꺼운 갑주', desc: '받는 피해 -5%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.95 }] },
    { at: 150, name: '가시 강화', desc: '반사 +10%', effects: [{ type: 'add', key: 'reflect', v: 10 }] },
    { at: 200, name: '요새', desc: '받는 피해 -8%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.92 }] },
    { at: 250, name: '반격 갑주', desc: '반사 +15%', effects: [{ type: 'add', key: 'reflect', v: 15 }] },
    { at: 300, name: '전설의 갑주', desc: '받는 피해 -10%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.9 }] },
  ],
  mres: [
    { at: 40, name: '마력 결계', desc: '마법 공격 15% 확률로 완전 방어', effects: [{ type: 'flag', flag: 'blockMag' }] },
    { at: 70, name: '역류', desc: '마법 피해를 받으면 주변에 냉기 파동', effects: [{ type: 'on', event: 'hurtMag', chance: 1, action: { aoe: { r: 50, mul: 0.5, type: 'mag', status: 'chill' } } }] },
    { at: 110, name: '마력 피막', desc: '받는 피해 -5%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.95 }] },
    { at: 150, name: '평온', desc: '받는 상태이상 지속 -20%', effects: [{ type: 'add', key: 'statusRes', v: 0.2 }] },
    { at: 200, name: '마력 방벽', desc: '받는 피해 -8%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.92 }] },
    { at: 250, name: '흡수', desc: '초당 최대 HP 0.07% 회복', effects: [{ type: 'add', key: 'regen', v: 0.0007 }] },
    { at: 300, name: '전설의 결계', desc: '받는 피해 -10%', effects: [{ type: 'mul', key: 'dmgTakenMul', v: 0.9 }] },
  ],
};

// 극한: 가장 높은 기본 스탯이 두 번째의 2배 이상 → 주력 스탯 +20%
export const EXTREME = { ratio: 2, bonus: 0.15 };

export const SLOT_INFO = {
  head: '머리', arm: '팔', heart: '심장', leg: '다리', back: '등', extra: '보조',
};

export const GRADES = [
  null,
  { name: '회색', color: '#a0a4ab' },
  { name: '초록', color: '#6fd06a' },
  { name: '파랑', color: '#5aa8ff' },
  { name: '보라', color: '#c27bff' },
  { name: '금색', color: '#ffc84a' },
];

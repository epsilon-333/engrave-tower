// 엘프 성지 · 무기 속성 강화 (2026-12-15 사용자): 정령석 10개로 무기에 속성 하나 · 다시 하면 원래 것은 사라지고 새로 · 바로 앞 속성은 다시 안 나온다
const mul = (key, v, text) => ({ type: 'mul', key, v, text });
const add = (key, v, text) => ({ type: 'add', key, v, text });
const on = (event, chance, action, text) => ({ type: 'on', event, chance, action, text });
const strike = (r, m, elem, fx, rar, extra = {}) => ({ strike: { r, mul: m, elem, fx, rar, type: elem && elem !== 'phys' ? 'mag' : 'phys', ...extra } });
export const ELEM_COST = 10;
export const WELEM = {
  ember: { name: '불씨', color: '#ff8a3a', fx: [on('hit', 0.15, { status: 'burn' }, '맞히면 15% 화상')] },
  blaze: { name: '불꽃', color: '#ff5a2a', fx: [on('hit', 0.07, strike(40, 1.3, 'fire', 'burst', 3), '맞히면 7% 불꽃 폭발')] },
  inferno: { name: '업화', color: '#ff3a1a', fx: [on('kill', 0.4, strike(60, 1.8, 'fire', 'burst', 4, { status: 'burn' }), '처치하면 40% 큰 불꽃 폭발')] },
  magma: { name: '용암', color: '#e8501a', fx: [on('hit', 0.06, strike(44, 1.4, 'fire', 'pillar', 3), '맞히면 6% 용암 기둥')] },
  frost: { name: '서리', color: '#9ad8ff', fx: [on('hit', 0.15, { status: 'chill' }, '맞히면 15% 냉기')] },
  glacier: { name: '빙하', color: '#6ab8ff', fx: [on('hit', 0.06, strike(42, 1.4, 'ice', 'shatter', 3), '맞히면 6% 얼음 파편')] },
  blizzard: { name: '눈보라', color: '#c8ecff', fx: [on('kill', 0.35, strike(56, 1.5, 'ice', 'ice', 4, { status: 'chill' }), '처치하면 35% 눈보라')] },
  spark: { name: '불티 번개', color: '#ffe85a', fx: [on('hit', 0.15, { status: 'shock' }, '맞히면 15% 감전')] },
  thunder: { name: '천둥', color: '#fff07a', fx: [on('hit', 0.07, strike(40, 1.4, 'lightning', 'burst', 3), '맞히면 7% 벼락')] },
  storm: { name: '폭풍', color: '#d8e85a', fx: [on('crit', 0.5, strike(46, 1.5, 'lightning', 'burst', 4), '치명타면 50% 벼락')] },
  venom: { name: '맹독', color: '#8ae84a', fx: [on('hit', 0.18, { status: 'poison' }, '맞히면 18% 중독')] },
  miasma: { name: '독기', color: '#6ac83a', fx: [on('hit', 0.06, strike(48, 1.2, 'poison', 'miasma', 3, { status: 'poison' }), '맞히면 6% 독 안개')] },
  plague: { name: '역병', color: '#9ab83a', fx: [on('kill', 0.45, strike(56, 1.3, 'poison', 'fog', 3, { status: 'poison' }), '처치하면 45% 역병 구름')] },
  blood: { name: '피', color: '#d83a3a', fx: [on('hit', 0.18, { status: 'bleed' }, '맞히면 18% 출혈')] },
  thorn: { name: '가시', color: '#8a6a3a', fx: [on('hit', 0.08, strike(44, 1.4, 'phys', 'thorns', 3), '맞히면 8% 가시')] },
  bone: { name: '뼈', color: '#e8e0c8', fx: [on('hit', 0.07, strike(44, 1.4, 'phys', 'bones', 3), '맞히면 7% 뼈 창')] },
  stone: { name: '바위', color: '#a8987a', fx: [on('hit', 0.06, strike(46, 1.5, 'phys', 'rocks', 3), '맞히면 6% 바위')] },
  quake: { name: '지진', color: '#8a7a5a', fx: [on('kill', 0.35, strike(60, 1.6, 'phys', 'quake', 4), '처치하면 35% 땅울림')] },
  gale: { name: '돌풍', color: '#bff0d0', fx: [on('hit', 0.07, strike(44, 1.3, 'wind', 'gale', 3), '맞히면 7% 돌풍'), mul('moveSpeed', 1.05, '이동 속도 +5%')] },
  zephyr: { name: '산들바람', color: '#d8ffe8', fx: [mul('atkSpeed', 1.1, '공격 속도 +10%')] },
  forest: { name: '숲', color: '#5ab84a', fx: [on('hit', 0.07, strike(44, 1.3, 'forest', 'vines', 3), '맞히면 7% 덩굴')] },
  holy: { name: '성스러움', color: '#fff0a8', fx: [on('hit', 0.07, strike(40, 1.4, 'holy', 'starfall', 3), '맞히면 7% 별빛')] },
  dawn: { name: '새벽', color: '#ffd8a8', fx: [on('kill', 0.35, strike(52, 1.6, 'holy', 'holy', 4), '처치하면 35% 빛 폭발')] },
  shadow: { name: '그림자', color: '#7a5aa8', fx: [add('crit', 0.06, '치명타 +6%')] },
  doom: { name: '파멸', color: '#5a3a7a', fx: [on('kill', 0.3, strike(56, 1.6, 'dark', 'doom', 4), '처치하면 30% 어둠의 문')] },
  curse: { name: '저주', color: '#a85ac8', fx: [on('hit', 0.15, { status: 'curse' }, '맞히면 15% 저주')] },
  arcane: { name: '비전', color: '#c8a8ff', fx: [on('hit', 0.07, strike(40, 1.4, 'arcane', 'shards', 3), '맞히면 7% 비전 조각')] },
  void: { name: '공허', color: '#6a4aa8', fx: [on('crit', 0.45, strike(46, 1.6, 'arcane', 'implode', 4), '치명타면 45% 공허 붕괴')] },
  tide: { name: '물결', color: '#5ab8e8', fx: [on('hit', 0.08, strike(44, 1.3, 'phys', 'splash', 3), '맞히면 8% 물보라')] },
  star: { name: '별', color: '#ffe8ff', fx: [add('critDmg', 0.2, '치명타 피해 +20%')] },
  moon: { name: '달빛', color: '#d8e8ff', fx: [add('dodge', 0.04, '회피 +4%')] },
  life: { name: '생명', color: '#9affa8', fx: [add('regen', 0.002, '초당 최대 체력 0.2% 회복')] },
};
export const WELEM_IDS = Object.keys(WELEM);
// 다음 속성: 지금 것은 다시 안 나온다
export function rollElem(cur, rnd = Math.random) { const pool = WELEM_IDS.filter((k) => k !== cur); return pool[Math.floor(rnd() * pool.length)]; }
export const elemText = (id) => WELEM[id] ? WELEM[id].fx.map((e) => e.text).join(' · ') : '';

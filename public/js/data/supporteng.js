// 지원 각인 10개 (2026-12-03) — 회복 · 보호막 · 정화. 종족 상관없이 누구나 쓴다. 용병(동료)에게도 닿는 것은 「곁의 동료」로 적었다.
// 핵은 회복을 하는 몬스터(치유사 특성 · 방패 특성)가 떨군다 (from: 그 몬스터 · data/cores.js)
// 보호막은 1초에 최대 체력의 1%씩 저절로 줄어든다 (sim/world.js · SHIELD_DECAY) — 오래 쌓아 두지 못한다
// 효과 키(빌드의 d.*): supRegen 초당 최대 체력 비율 회복 · healTaken 받는 회복 +비율 · killHeal 처치 회복 · lifeLink 피해의 비율만큼 회복(동료에게도)
const on = (event, chance, action, text, extra = {}) => ({ type: 'on', event, chance, action, text, ...extra });
const add = (key, v, text) => ({ type: 'add', key, v, text });
const LOAD = { 1: 2, 2: 3, 3: 5, 4: 7, 5: 10 };

// [아이디, 이름, 부위, 등급, 능력치, 효과, 딸린 스킬(없으면 null), 핵을 떨구는 몬스터]
export const SUP_ENGS = [
  // ── 스킬 ──
  ['supFirstAid', '응급 처치', 'arm', 2, { vit: 4, spi: 2 }, [], 'firstAid', 'petalSprite'],
  ['supMend', '치유의 손', 'head', 3, { spi: 4, vit: 3 }, [], 'mendHand', 'vineSpirit'],
  ['supSpring', '회복의 샘', 'heart', 4, { spi: 6, vit: 4 }, [], 'healSpring', 'waterSpirit'],
  ['supPurify', '정화', 'head', 2, { spi: 4, sen: 2 }, [], 'purify', 'starlightSpirit'],
  ['supWard', '수호막', 'back', 3, { vit: 4, pres: 3 }, [], 'wardShell', 'boneGuard'],
  ['supBulwark', '방벽', 'back', 4, { vit: 6, pres: 4 }, [], 'bulwark', 'royalGuard'],
  // ── 패시브 (딸린 스킬 없음) ──
  ['supRegen', '재생', 'heart', 2, { vit: 4 }, [add('supRegen', 0.006, '1초마다 최대 체력 0.6% 회복 (싸우는 중에도 그대로)')], null, 'necroAcolyte'],
  ['supLink', '생명 연결', 'heart', 4, { vit: 5, spi: 4 }, [add('lifeLink', 0.03, '주는 피해의 3%만큼 회복 · 곁의 동료도 같은 만큼')], null, 'vineSpirit'],
  ['supBoost', '치유 강화', 'head', 3, { spi: 5 }, [add('healTaken', 0.3, '받는 회복 +30% (물약 · 요리 · 스킬 · 재생 모두)')], null, 'waterSpirit'],
  ['supKillHeal', '처치 회복', 'arm', 2, { str: 3, vit: 2 }, [on('kill', 1, { heal: 0.04 }, '적을 쓰러뜨리면 최대 체력 4% 회복')], null, 'necroAcolyte'],
];

export const SUP_SKILLS = {
  firstAid: { engraving: true, name: '응급 처치', role: '방어', cd: 14, cost: 1, scale: 'best', fx: 'holy', aim: 'none', mo: 'crouch',
    desc: '상처를 싸맨다. 바로 최대 체력 20% 회복 (회복 한도와 상관없이).', do: [{ op: 'supHeal', pct: 0.2 }] },
  mendHand: { engraving: true, name: '치유의 손', role: '방어', cd: 18, cost: 1, scale: 'best', fx: 'holy', aim: 'none', mo: 'power',
    desc: '5초 동안 1초마다 최대 체력 6% 회복 (모두 30%) · 움직이며 싸울 수 있다 · 곁의 동료도 같이.', do: [{ op: 'supHeal', pct: 0.3, over: 5, allies: true }] },
  healSpring: { engraving: true, name: '회복의 샘', role: '장판', cd: 22, cost: 1, scale: 'best', fx: 'splash', aim: 'none', mo: 'point',
    desc: '발밑에 8초 동안 샘이 솟는다(반지름 52). 안에 있으면 1초마다 최대 체력 5% 회복 · 동료도.', do: [{ op: 'supSpring', r: 52, dur: 8, pct: 0.05 }] },
  purify: { engraving: true, name: '정화', role: '방어', cd: 15, cost: 1, scale: 'best', fx: 'holy', aim: 'none', mo: 'power',
    desc: '몸에 걸린 상태이상(화상 · 중독 · 출혈 · 냉기 · 저주 …)을 모두 풀고 3초 동안 새로 걸리지 않는다 · 동료도.', do: [{ op: 'purify', dur: 3 }] },
  wardShell: { engraving: true, name: '수호막', role: '방어', cd: 16, cost: 1, scale: 'best', fx: 'buff', aim: 'none', mo: 'power',
    desc: '최대 체력 25% 보호막 (보호막은 1초에 최대 체력 1%씩 줄어든다) · 곁의 동료에게도 절반.', do: [{ op: 'supShield', v: 0.25, allies: 0.5 }] },
  bulwark: { engraving: true, name: '방벽', role: '방어', cd: 20, cost: 1, scale: 'best', fx: 'buff', aim: 'none', mo: 'crouch',
    desc: '2.5초 동안 받는 피해 -60% · 움직임 -30%.', do: [{ op: 'buff', id: 'bulwark', dur: 2.5, mods: { dmgTakenMul: 0.4, moveSpeed: 0.7 }, color: '#bfe0ff', bubble: true }] },
};

export function registerSupEngravings(ENGRAVINGS) {
  for (const [id, name, slot, grade, stats, effects, , from] of SUP_ENGS) ENGRAVINGS[id] = { name, slot, grade, load: LOAD[grade], tags: [], stats, effects, recipe: {}, weapons: 'all', supEng: true, coreFrom: from, ...(effects.length && !SUP_ENGS.find((e) => e[0] === id)[6] ? { passiveOnly: true } : {}) };
}
export function registerSupSkills(SKILLS, ENGRAVING_SKILLS) {
  Object.assign(SKILLS, SUP_SKILLS);
  for (const e of SUP_ENGS) if (e[6]) ENGRAVING_SKILLS[e[0]] = e[6];
}

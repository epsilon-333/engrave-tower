// 보스 기술이 닿는 거리 (2026-12-23 사용자: 근거리에 붙었을 때 스킬을 너무 적게 쓴다 · 맞지도 않을 공격이 꽤 있다)
// REACH: 기술 → [가장 가까운, 가장 먼] 거리 — 밖이면 고르지 않는다. 적혀 있지 않은 기술은 방 어디서나 닿는다 (재기: node tools/bossfight/near.mjs reach <층>)
// CLOSE: 붙어 있을 때(NEAR_D 안) 먼저 고르는 기술 — 몸으로 치거나 둘레를 치는 것
export const NEAR_D = 82, NEAR_REST = 2.6; // 붙어 있으면 기술 사이 쉬는 시간이 이 배로 빨리 준다
const REACH = {
  golem: { spear: [0, 240] },
  slime: { slam: [0, 56], lash: [0, 116], ball: [0, 230], puff: [0, 58], gulp: [0, 64], toss: [0, 185], spin: [0, 130] },
  snow: { saws: [0, 140], domino: [0, 135], fort: [50, 400] },
  queen: { fan: [0, 170], waltz: [0, 190] },
  corpse: { hook: [0, 58], upper: [0, 60], slam: [0, 110], breath: [0, 92], spikes: [0, 195], grab: [45, 128], stomp: [0, 84], burst: [0, 92] },
  necro: { swipe: [0, 54], ring: [0, 84], march: [0, 150] },
  storm: { dash: [0, 200], dash3: [0, 190], fan: [0, 230], gust: [0, 116], ring: [0, 84], screech: [0, 76], eye: [0, 200] },
  whale: { ram: [0, 175], tail: [0, 66], spout: [0, 245], song: [0, 180], swallow: [0, 160], shadow: [0, 190], drops: [0, 185], inhale: [0, 185], thunder: [0, 125] },
  lode: { gears: [0, 125], coils: [0, 260] },
  factory: { punch: [0, 62], combo: [0, 84], rocket: [0, 165], zap: [0, 74], spin: [0, 235], magnet: [0, 90] },
  drg: { bite: [0, 74], whip: [0, 90], coil: [0, 125], pearl: [0, 240] },
  sea: { thrust: [0, 116], sweep: [0, 78], slam: [0, 235], geyser: [0, 235] },
  whp: { lash: [0, 116], crack: [0, 175], hook: [30, 175], swing: [0, 120], kick: [0, 48], whirl: [30, 400] },
  pha: { hook: [34, 118], flail: [0, 175], obel: [40, 210], wraps: [0, 122], wing: [0, 116], gaze: [0, 200], scarab: [60, 400] },
  moon: { cleave: [0, 116], chop: [0, 125], wave: [0, 125], judge: [0, 225], pull: [0, 150], guard: [0, 90], spin: [0, 82], orbit: [0, 240], shatter: [0, 90], throw: [105, 330], stomp: [0, 150] },
  ecl: { slash: [0, 120], corona: [0, 235], thrust: [55, 235], dial: [0, 170], annular: [0, 220], pulse: [0, 66] },
};
const CLOSE = {
  golem: ['clap', 'ripple'], witch: ['mush', 'broom'], turtle: ['spout', 'wyrm'], horn: ['gore'], chief: ['stake', 'axe', 'maw'],
  slime: ['slam', 'lash', 'puff', 'gulp', 'spin', 'bounce'], snow: ['saws', 'domino', 'hole'], queen: ['waltz', 'fan', 'rose', 'crush'],
  corpse: ['hook', 'upper', 'slam', 'breath', 'stomp', 'burst', 'eat'], necro: ['swipe', 'ring', 'hands', 'lance', 'sac', 'boom'], storm: ['gust', 'ring', 'screech', 'dash', 'fan', 'dive'],
  whale: ['tail', 'swallow', 'inhale', 'thunder', 'ram', 'song'], lode: ['gears', 'junk', 'poles'], factory: ['punch', 'combo', 'zap', 'spin', 'press'],
  drg: ['bite', 'whip', 'roar', 'coil', 'tail'], sea: ['thrust', 'sweep', 'slam', 'geyser'], whp: ['lash', 'kick', 'crack', 'cross', 'fan', 'burrow'],
  pha: ['wing', 'wraps', 'flail', 'hook', 'pyra'], moon: ['cleave', 'spin', 'shatter', 'chop', 'pull', 'stomp', 'wave'], ecl: ['slash', 'pulse', 'plunge', 'annular', 'dial', 'corona'],
};
export const reachOk = (kit, k, d) => { const r = REACH[kit]?.[k]; return !r || (d >= r[0] && d <= r[1]); };
export const nearK = (kit, k, d) => (d < NEAR_D ? (CLOSE[kit]?.includes(k) ? 2.6 : 0.7) : 1);

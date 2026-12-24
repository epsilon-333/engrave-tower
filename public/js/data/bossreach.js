// 보스 기술이 닿는 거리 (2026-12-23 사용자: 근거리에 붙었을 때 스킬을 너무 적게 쓴다 · 맞지도 않을 공격이 꽤 있다)
// REACH: 기술 → [가장 가까운, 가장 먼] 거리 — 밖이면 고르지 않는다. 적혀 있지 않은 기술은 방 어디서나 닿는다 (재기: node tools/bossfight/near.mjs reach <층>)
// CLOSE: 붙어 있을 때(NEAR_D 안) 먼저 고르는 기술 — 몸으로 치거나 둘레를 치는 것
export const NEAR_D = 82, NEAR_REST = 2.6; // 붙어 있으면 기술 사이 쉬는 시간이 이 배로 빨리 준다
const REACH = {
  slime: { slam: [0, 56], lash: [0, 116], ball: [0, 230], puff: [0, 58] },
  snow: { butt: [0, 80], slam: [0, 88], breath: [0, 118], slide: [58, 400], domino: [0, 230], fort: [58, 400] },
  queen: { wall: [0, 78], waltz: [0, 210], spikes: [0, 230] },
  corpse: { hook: [0, 60], upper: [0, 54], slam: [0, 90], breath: [0, 106], grab: [56, 235], stomp: [0, 96], burst: [0, 130] },
  necro: { swipe: [0, 60] },
  storm: { dash: [0, 215], carpet: [0, 250], fan: [0, 235], gust: [0, 118], screech: [0, 84], circle: [0, 215] },
  whale: { push: [0, 235], tail: [0, 84], spout: [0, 240], fount: [0, 215] },
  lode: { palm: [0, 58], push: [0, 92], pull: [44, 240], shards: [0, 210], clap: [0, 260], sling: [54, 330], rail: [0, 400] },
  factory: { punch: [0, 66], combo: [0, 84], rocket: [0, 230] },
  drg: { bite: [0, 104], whip: [0, 96], surge: [60, 280], tail: [60, 270], pearl: [54, 230], breath: [54, 250] },
  sea: { thrust: [0, 128], sweep: [0, 92], slam: [0, 190], javelin: [60, 250], geyser: [0, 236], part: [0, 260] },
  whp: { lash: [26, 140], crack: [0, 212], hook: [46, 200], swing: [36, 196], kick: [0, 52], whirl: [0, 190], tail: [0, 240], fan: [38, 230] },
  pha: { hook: [34, 118], flail: [0, 175], obel: [40, 210], wraps: [0, 122], wing: [0, 116], gaze: [0, 200], scarab: [60, 400] },
  moon: { cleave: [0, 116], chop: [0, 125], wave: [0, 125], judge: [0, 225], pull: [0, 150], guard: [0, 90], spin: [0, 82], orbit: [0, 240], shatter: [0, 90], throw: [105, 330], stomp: [0, 150] },
  ecl: { slash: [0, 120], corona: [0, 235], thrust: [55, 235], dial: [0, 170], annular: [0, 220], pulse: [0, 66] },
};
const CLOSE = {
  golem: ['clap', 'ripple'], witch: ['broom', 'croc'], horn: ['butt', 'rush', 'spin', 'leap'], chief: ['stake', 'axe', 'maw'],
  slime: ['slam', 'lash', 'puff', 'bounce'], snow: ['butt', 'slam', 'breath'], queen: ['wall', 'spikes', 'blink', 'waltz'],
  corpse: ['hook', 'upper', 'slam', 'breath', 'stomp', 'burst', 'eat'], necro: ['swipe', 'hands', 'order', 'boom', 'raise', 'giant'], storm: ['gust', 'screech', 'dash', 'dive', 'fan'],
  whale: ['tail', 'fount', 'push'], lode: ['palm', 'push', 'clap', 'rods', 'shards'], factory: ['punch', 'combo'],
  drg: ['bite', 'whip', 'dive'], sea: ['thrust', 'sweep', 'slam', 'geyser', 'part'], whp: ['kick', 'lash', 'whirl', 'burrow', 'crack'],
  pha: ['wing', 'wraps', 'flail', 'hook', 'pyra'], moon: ['cleave', 'spin', 'shatter', 'chop', 'pull', 'stomp', 'wave'], ecl: ['slash', 'pulse', 'plunge', 'annular', 'dial', 'corona'],
};
export const reachOk = (kit, k, d) => { const r = REACH[kit]?.[k]; return !r || (d >= r[0] && d <= r[1]); };
export const nearK = (kit, k, d) => (d < NEAR_D ? (CLOSE[kit]?.includes(k) ? 2.6 : 0.7) : 1);

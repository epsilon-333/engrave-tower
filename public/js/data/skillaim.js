// 스킬 조준선 (2026-12-23 사용자: 조준선이 이상한 것 모두) — 실제로 맞는 자리와 같은 모양 · 확인은 node tools/tests/aim.mjs (스킬마다 써 보고 잰다)
//   line 일직선(n · spread 여러 갈래) · cone 부채꼴 · spot 고른 자리의 원 · front 바로 앞의 원(dist 고정) · bar 겨눈 자리를 가로지르는 띠(half) · dash 돌진 · 순간이동 · pick 겨눈 쪽의 적 하나
// 독창 스킬(실행 종류 k): sim/origrun.js 의 숫자 그대로 · 없으면 바로 쓰는 스킬(둘레 · 저절로 겨누는 것 · 바로 앞을 무는 것)
const L = (range, w = 6, n = 1, spread = 0) => ({ k: 'line', range, w, n, spread }), S = (range, r) => ({ k: 'spot', range, r }), C = (range, angle) => ({ k: 'cone', range, angle }), D = (range) => ({ k: 'dash', range }), P = (range) => ({ k: 'pick', range });
export const ORIG_AIM = {
  // 날아가는 것
  stickyGlob: L(160), tongue: L(130), rotSeed: L(220), growArrow: L(260), ricochet: L(160), inkSpread: L(150), blankPage: L(160), snowballRoll: L(200, 14), wedgeHeat: L(180), emberHop: L(180, 24), skewerPin: L(170), curseSpread: L(180), toppleColumn: L(130, 18), prismSplit: L(150, 8),
  spiritFist: L(240, 14), pushBlast: L(200), lavaFlow: L(150, 22), shotgun: L(170, 6, 3, 0.12), shardBurst: L(110, 6, 5, 0.22), sweepKnives: L(170, 6, 5, 0.25), flankArchers: L(200), sigilLine: L(140),
  // 앞으로 퍼지는 것
  absorbWave: C(90, 1.6), tide: C(120, 1.4), wingBeats: C(120, 0.9), steamVent: C(90, 1), glareBash: C(100, 1.2), inhaleExhale: C(110, 1.3), wall: C(66, 1.5),
  // 고른 자리
  sporeMines: S(120, 40), vortex: S(150, 70), slimeTrap: S(110, 40), launchTrap: S(110, 36), web: S(150, 46), burrow: S(110, 40), spiralIce: S(150, 66), featherNova: S(90, 50), coinLure: S(120, 40), dawnFall: S(140, 80), burningGlyphs: S(130, 60), starMap: S(140, 64), launchSlam: S(160, 40),
  liftSlab: S(120, 50), sandSlow: S(140, 70), bellToll: S(130, 80), holyCross: S(120, 70), hoverBlade: S(110, 26), crossWind: S(100, 70), boulderSplit: S(140, 40), boneShrapnel: S(110, 24), sweepRain: { k: 'bar', range: 130, half: 76, w: 22 },
  // 돌진
  rollBack: D(90), bounce3: D(215), emberTrail: D(100), pierceBlast: D(110), iceSlide: D(120), plunderDash: D(120), delayedCuts: D(100), harpoonAnchor: D(140), glideLine: D(150), splitBlink: D(120), hammerSteps: D(74), shieldPush: D(72),
  // 적 하나
  hexShare: P(150), gazeBeam: P(160), shieldBounce: P(110), tetherChain: P(140), bowlingHit: P(120), curveArrow: P(200), swap: P(140), moveHurt: P(150), boneCage: P(140), bloatSac: P(140), ankleDrag: P(160),
};
// 닿는 적이 없으면 쓰이지 않는 스킬 (자원 · 재사용 · 체력 대가를 쓰지 않는다 · 2026-12-23 사용자: 써도 아무것도 안 나온다) — 값은 닿는 거리
export const ORIG_NEED = { packBite: 60, statusStab: 60, swap: 140, tendrils: 80, hexShare: 150, moveHurt: 150, gazeBeam: 160, shieldBounce: 110, swarm: 220, hop3: 100, soulOrbs: 120, curseCombo: 60, chewSpit: 60, tossOver: 50, tetherChain: 140, circleBite: 60, latchOn: 60, gnaw: 60, constellation: 160, boneCage: 140, mirrorPincer: 150, skullRattle: 120, bloatSac: 140, ankleDrag: 160, shadowRelay: 120, lifeSip: 120, hawkStrike: 220 };
const OP_NEED = { behind: 'range', single: 'range', snatch: 'range', bubble: 'range', danceStrike: 'r', chain: 170, shadowHands: 180, link: 'link', spread: 'curse', detonate: 'what', taunt: 'ally', blastSummons: 'blast' };
export function needOf(def) {
  if (!def?.do?.length) return null;
  const o0 = def.do[0], o = o0.op === 'channel' ? o0.sub || o0 : o0;
  if (def.orig) return ORIG_NEED[o.k] ? { r: ORIG_NEED[o.k] } : null;
  const v = OP_NEED[o.op]; if (!v) return null;
  if (typeof v === 'number') return { r: v };
  if (v === 'range' || v === 'r') return { r: o[v] || 60 };
  if (v === 'curse' || v === 'what') return { st: o.what || 'curse' };
  return { kind: v, r: o.r || 60 };
}
/** 2단계부터는 부하 · 저주 · 독이 없어도 이 거리 안의 적에게 스스로 거는 스킬 (sim/hand) */
export const STAGE2_REACH = { deathCall: 110, contagion: 200, venomBurst: 140 };

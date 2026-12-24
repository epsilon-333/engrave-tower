import { matFor } from './wpnmat.js';
import { HIDDEN_ART } from './hidden.js';
import { registerDungeonArt } from './dungeons.js';
import { MOB_F3 } from './mobart.js';
// 데이터 ↔ 스프라이트 연결 (렌더 전용). tint 는 CSS filter
export const RACE_ART = {
  elf: { base: 'elf_m' },
  orc: { base: 'orc_warrior' },
  dino: { base: 'lizard_m', tint: 'hue-rotate(-40deg) saturate(1.3)' },
  assassin: { base: 'hood_assassin' },
  dragon: { base: 'dragonkin' },
  undead: { base: 'necromancer' },
  knight: { base: 'knight_m' },
  wizard: { base: 'wizzard_m' },
};

export const MONSTER_ART = { // 2026-12-12 사용자: 옛 그림(c_ · 짐승) 대신 사용자 시트 · 에셋에 색만 바꿔 쓴다
  slime: { base: 'u_mossSlime', hopAtk: true },
  bat: { base: 'f_bat', fly: true, fpsIdle: 9, fpsRun: 9 }, // 버섯 · 박쥐 · 황금 고블린은 사용자 시트(tools/mon_cut.py · 2026-12-12)
  goblin: { base: 'goblin' },
  goblinChief: { base: 'masked_orc', scale: 1.6 },
  toad: { base: 'f_toad', fpsIdle: 6, fpsRun: 9 },
  leech: { base: 'c_leech' },
  shroom: { base: 'u_shroom' },
  swampQueen: { base: 'u_swampQueen', sheet: true },  // 사용자 시트 (tools/swamp_cut.py)
  salamander: { base: 'c_salamander' },
  magmaGolem: { base: 'u_iceGolem', sheet: true, idleRun: true, tint: 'lava:hue-rotate(150deg) saturate(1.4) brightness(0.38) contrast(1.5)' },
  imp: { base: 'imp' },
  riftGuard: { base: 'big_demon', scale: 1.35 },
  frostWolf: { base: 'f_frostWolf' },
  glassSpider: { base: 'f_spGlass' },
  iceGolem: { base: 'u_iceGolem', sheet: true, idleRun: true }, // 사용자 동작 시트 (tools/mon_cut.py · 2026-12-12): 서기 · 걷기 · 공격 · 맞음 · 쓰러짐
  frostWitch: { base: 'p_m_frostWitch', scale: 1.7 },
  skeleton: { base: 'p_m_skelSoldier' },
  wraith: { base: 'p_m_wraith', ghost: true },
  ghoul: { base: 'p_m_ghoul' },
  mossSlug: { base: 'c_mossSlug' },
  goblinShaman: { base: 'p_m_goblinShaman' },
  caveLurker: { base: 'c_caveLurker' },
  gasBloat: { base: 'c_gasBloat', fly: true, fpsIdle: 7, fpsRun: 9 },
  bogWitch: { base: 'p_m_bogWitch' },
  mudLurker: { base: 'u_mole', scale: 0.5, digArt: true, idleRun: true }, // 사용자 두더지 시트 (tools/mole_cut.py · 2026-12-13)
  pumpkinFiend: { base: 'pumpkin_dude' },
  chortShaman: { base: 'p_m_chortShaman' },
  shieldDemon: { base: 'p_m_shieldDemon' },
  frostSlug: { base: 'c_frostSlug' },
  iceShaman: { base: 'p_m_iceShaman' },
  snowLurker: { base: 'c_snowLurker' },
  tinyCorpse: { base: 'tiny_zombie' },
  necroAcolyte: { base: 'p_m_necroAcolyte' },
  boneGuard: { base: 'p_m_boneGuard', scale: 1.05 },
  treasureGoblin: { base: 'goblin', tint: 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.25)' }, // 작은 고블린을 황금색으로 (2026-12-12 사용자)
  graveKeeper: { base: 'p_m_graveKeeper', scale: 1.5 },
  sandScorpion: { base: 'f_sandScorpion' },
  hyena: { base: 'f_hyena' },
  orcRaider: { base: 'p_m_orcRaider' },
  raptor: { base: 'f_raptor' },
  jungleWasp: { base: 'c_jungleWasp', fly: true },
  bigBeetle: { base: 'c_bigBeetle' },
  bandit: { base: 'p_m_bandit' },
  royalGuard: { base: 'p_royalGuard' },
  coralCrab: { base: 'c_coralCrab' },
  jellyfish: { base: 'c_jelly', fly: true, fpsIdle: 7, fpsRun: 9 },
  seaSerpent: { base: 'f_seaSerpent' },
  dragonGuard: { base: 'p_m_dragonGuard', scale: 1.5 },
  labyrinthLord: { base: 'u_labyrinthLord', sheet: true, px: 2, atkT: 0.18, dieFps: 20, noIdle: true } /* 사용자 미노타우로스 시트 */,
  orcWarlord: { base: 'p_m_orcWarlord', scale: 1.35 },
  raptorAlpha: { base: 'f_raptorAlpha', scale: 1.25 },
  // 새 몬스터 2 (직접 그린 그림)
  poisonSpider: { base: 'f_spider' }, chargeBoar: { beast: 'boar' }, iceWolf: { beast: 'wolf' }, fireBat: { base: 'f_batFire', fly: true, fpsIdle: 9, fpsRun: 9 }, toxShroom: { base: 'u_shroom', tint: 'hue-rotate(280deg) saturate(1.2)' },
  rockGolem: { base: 'u_rockGolem', sheet: true }, // 사용자 시트 (2026-12-12)
  desertScorpion: { beast: 'scorpion' }, shadeWraith: { base: 'c_ghost', ghost: true, fly: true }, spikeSlime: { base: 'u_spikeSlime', hopAtk: true }, // hopAtk: 통통 뛰는 걸음 · 가시를 세우는 공격 그림 (2026-12-22)
  ironBeetle: { beast: 'beetle' }, fireSpirit: { base: 'f_elemFire', fly: true, fpsIdle: 9, fpsRun: 9 }, waterSpirit: { base: 'f_elemWater', fly: true, fpsIdle: 9, fpsRun: 9 }, watcherEye: { base: 'c_eye', fly: true, fpsIdle: 7, fpsRun: 9 }, shadowPanther: { beast: 'panther' },
  lizardWarrior: { base: 'p_m_lizardWarrior' }, darkArcher: { base: 'p_m_darkArcher' }, mimic: { mimic: true },
  // 레이드 보스
  raidGolem: { base: 'u_rockGolem', sheet: true, px: 2, tint: 'sepia(0.7) brightness(1.05)' },
  raidQueen: { base: 'p_m_raidQueen', scale: 2.1 },
  raidDragon: { base: 'c_raidDragon', scale: 1.25 },
  // 새 몬스터
  boarRunner: { base: 'c_boarRunner' },
  thornSprite: { base: 'u_vineSpirit', sheet: true, tint: 'hue-rotate(-30deg) saturate(1.2)' },
  vineSpirit: { base: 'u_vineSpirit', sheet: true }, // 사용자 시트 · 식인꽃 (2026-12-12)
  forestArcher: { base: 'p_m_forestArcher' },
  swampTroll: { base: 'u_rockGolem', sheet: true, tint: 'hue-rotate(40deg) saturate(1.8) brightness(0.9)' },
  ruinSentinel: { base: 'u_rockGolem', sheet: true, tint: 'sepia(0.4) saturate(0.6) brightness(1.1)' },
  cultist: { base: 'p_m_cultist' },
  wraithKnight: { base: 'p_m_wraithKnight', ghost: true },
  boneArcher: { base: 'p_m_boneArcher' },
  iceArcher: { base: 'p_m_iceArcher' },
  yeti: { base: 'u_iceGolem', sheet: true, idleRun: true, tint: 'saturate(0.25) brightness(1.3)' },
  rockThrower: { base: 'p_m_rockThrower' },
  harpy: { base: 'f_harpyWarrior', fly: true, sheet: true }, // 없앤 몬스터 (2026-12-22 사용자)
  lavaLizard: { base: 'p_m_lavaLizard' },
  sandWorm: { base: 'c_sandWorm', scale: 1.1 },
  venomSpitter: { base: 'f_frog', fpsIdle: 6, fpsRun: 9 },
  fallenKnight: { base: 'p_m_fallenKnight', scale: 1.5 },
  // 탑 등반: 수호자 · 구역의 주인
  climbChief: { base: 'masked_orc', scale: 1.7 },
  mossLord: { base: 'c_swampTroll', scale: 1.9, tint: 'hue-rotate(20deg) saturate(1.3) brightness(1.05)' },
  bogHag: { base: 'p_m_bogWitch', scale: 1.7 },
  climbQueen: { base: 'c_swampQueen', scale: 1.2 },
  lavaTurtle: { base: 'c_swampTroll', scale: 1.7 }, // 시트가 없을 때만 (아래 BOSS_SHEET가 덮는다)
  climbRift: { base: 'big_demon', scale: 1.45 },
  frostOgre: { base: 'c_yeti', scale: 1.5 },
  climbWitch: { base: 'p_m_frostWitch', scale: 1.9 },
  wraithLord: { base: 'p_m_wraithKnight', scale: 1.8, ghost: true },
  engraveKing: { base: 'p_m_fallenKnight', scale: 2.1, tint: 'sepia(1) saturate(2.6) hue-rotate(-12deg) brightness(1.15)' },
  // 탑 51~100층 (지금은 있는 그림에 색을 입혀 쓴다 · 새 그림은 나중에)
  windSpirit: { base: 'f_elemWind', fly: true, fpsIdle: 9, fpsRun: 9 },
  harpyWarrior: { base: 'f_harpyWarrior', fly: true, sheet: true }, // 사용자 검은 새 시트 (tools/harpy_cut.py · 2026-12-15)
  petalSprite: { base: 'f_elemLeaf', fly: true, fpsIdle: 9, fpsRun: 9 },
  cloudSheep: { beast: 'boar', tint: 'grayscale(1) brightness(2.3) contrast(0.75)' },
  hawkRider: { base: 'p_m_hawkRider' },
  gargoyle: { base: 'u_rockGolem', sheet: true, tint: 'hue-rotate(200deg) saturate(0.8) brightness(1.1)' },
  stormHarpy: { base: 'c_harpy', fly: true, scale: 1.9, tint: 'hue-rotate(190deg) saturate(1.8) brightness(1.15) contrast(1.15)' },
  skyWhale: { base: 'f_seaSerpent', fly: true, scale: 2.3, tint: 'hue-rotate(10deg) saturate(0.7) brightness(1.35)' },
  mirrorKnight: { base: 'p_m_mirrorKnight' },
  glassCrawler: { base: 'f_spCrawl' },
  mirrorSlime: { base: 'u_spikeSlime', hopAtk: true, tint: 'grayscale(0.85) brightness(1.9)' },
  shardBird: { base: 'f_shardBird', fly: true, fpsIdle: 9, fpsRun: 9 },
  phantomArcher: { base: 'p_m_darkArcher', ghost: true, tint: 'hue-rotate(160deg) brightness(1.7) saturate(0.6)' },
  mirrorWitch: { base: 'p_m_frostWitch', tint: 'grayscale(0.7) brightness(1.3)' },
  mirrorShade: { mirrorPlayer: true, ghost: true, tint: 'brightness(0.22) contrast(1.6) saturate(0)' }, // 거울 미궁: 내 그림자
  shardQueen: { base: 'p_m_raidQueen', scale: 2.0, tint: 'grayscale(0.85) brightness(1.5) contrast(1.2)' },
  foreman: { base: 'c_raidGolem', scale: 1.5, tint: 'sepia(1) saturate(1.6) hue-rotate(-10deg) brightness(1.05)' },
  clockKeeper: { base: 'p_m_iceShaman', scale: 2.0, tint: 'sepia(1) saturate(2.2) hue-rotate(5deg) brightness(1.25)' },
  archivist: { base: 'p_royalMage', scale: 1.9, tint: 'hue-rotate(200deg) saturate(1.3) brightness(1.05)' },
  starReader: { base: 'p_lead_wizard', scale: 2.1, tint: 'hue-rotate(200deg) saturate(1.2) brightness(1.25)' },
  starlightSpirit: { base: 'c_spStar', fly: true, fpsIdle: 7, fpsRun: 9 },
  highPriest: { base: 'p_cultist', scale: 1.9, tint: 'saturate(1.5) brightness(0.85) contrast(1.25)' },
  lastKing: { base: 'p_king', scale: 2.3, tint: 'sepia(0.5) saturate(1.4) brightness(1.4) contrast(1.1)' },
};
// 1~70층 일반 몬스터 (2026-12-22): 보스와 같은 방법으로 찍은 도트 (tools/mob_cave.py · mob_swamp.py · mob_rift.py · mob_frost.py · mob_grave.py · mob_sky.py · mob_mirror.py). 줄을 지우면 위의 예전 그림으로 돌아간다
const F3 = (id, o) => ({ base: 'u_f3' + id, sheet: true, mob: true, noLook: true, dieFps: 9, ...MOB_F3[id], ...o }); // 처음 그림을 다듬어 그대로 입체로 옮긴 것 (tools/mob_rig.py · mob_f_*.py · 2026-12-23)
Object.assign(MONSTER_ART, {
  slime: F3('slime', { hopAtk: true }),
  bat: F3('bat', { fly: true }),
  goblin: F3('goblin', { stride: 5 }),
  goblinShaman: F3('goblinShaman'),
  mossSlug: F3('mossSlug', { stride: 4 }),
  caveLurker: F3('caveLurker', { stride: 5 }),
  toad: F3('toad', { stride: 7 }),
  leech: F3('leech', { stride: 4 }),
  shroom: F3('shroom', { stride: 5 }),
  gasBloat: F3('gasBloat', { fly: true }),
  bogWitch: F3('bogWitch'),
  mudLurker: F3('mudLurker', { stride: 5 }),
  salamander: F3('salamander', { stride: 5 }),
  magmaGolem: F3('magmaGolem', { stride: 7 }),
  imp: F3('imp'),
  pumpkinFiend: F3('pumpkinFiend', { fly: true, walk: true }),
  chortShaman: F3('chortShaman'),
  shieldDemon: F3('shieldDemon'),
  frostWolf: F3('frostWolf', { stride: 6 }),
  glassSpider: F3('glassSpider', { stride: 4 }),
  iceGolem: F3('iceGolem', { stride: 7 }),
  frostSlug: F3('frostSlug', { stride: 4 }),
  iceShaman: F3('iceShaman'),
  snowLurker: F3('snowLurker', { stride: 5 }),
  skeleton: F3('skeleton'),
  wraith: F3('wraith', { fly: true, walk: true }),
  ghoul: F3('ghoul', { stride: 6 }),
  tinyCorpse: F3('tinyCorpse', { stride: 4 }),
  necroAcolyte: F3('necroAcolyte'),
  boneGuard: F3('boneGuard'),
  windSpirit: F3('windSpirit', { fly: true }),
  shardBird: F3('shardBird', { fly: true }),
  petalSprite: F3('petalSprite', { fly: true }),
  cloudSheep: F3('cloudSheep', { stride: 6 }),
  hawkRider: F3('hawkRider'),
  gargoyle: F3('gargoyle', { stride: 7 }),
  mirrorKnight: F3('mirrorKnight'),
  glassCrawler: F3('glassCrawler', { stride: 5 }),
  mirrorSlime: F3('mirrorSlime', { hopAtk: true }),
  phantomArcher: F3('phantomArcher', { fly: true, walk: true }),
  mirrorWitch: F3('mirrorWitch'),
  // ── 탑 밖 (들판 · 던전 · 섬) — tools/mob_beast.py · tools/mob_folk.py
  poisonSpider: F3('poisonSpider', { stride: 4 }),
  fireBat: F3('fireBat', { fly: true }),
  toxShroom: F3('toxShroom', { stride: 5 }),
  spikeSlime: F3('spikeSlime', { hopAtk: true }),
  venomSpitter: F3('venomSpitter', { stride: 7 }),
  lavaLizard: F3('lavaLizard', { stride: 5 }),
  coralCrab: F3('coralCrab', { stride: 5 }),
  sandWorm: F3('sandWorm', { stride: 5 }),
  hyena: F3('hyena', { stride: 6 }),
  raptor: F3('raptor', { stride: 7 }),
  raptorAlpha: F3('raptorAlpha', { stride: 9 }),
  jungleWasp: F3('jungleWasp', { fly: true }),
  sandScorpion: F3('sandScorpion', { stride: 5 }),
  desertScorpion: F3('desertScorpion', { stride: 5 }),
  bigBeetle: F3('bigBeetle', { stride: 5 }),
  ironBeetle: F3('ironBeetle', { stride: 5 }),
  chargeBoar: F3('chargeBoar', { stride: 6 }),
  boarRunner: F3('boarRunner', { stride: 6 }),
  jellyfish: F3('jellyfish', { fly: true }),
  seaSerpent: F3('seaSerpent'),
  fireSpirit: F3('fireSpirit', { fly: true, walk: true }),
  waterSpirit: F3('waterSpirit'),
  vineSpirit: F3('vineSpirit'),
  thornSprite: F3('thornSprite'),
  watcherEye: F3('watcherEye', { fly: true }),
  shadeWraith: F3('shadeWraith', { fly: true }),
  forestArcher: F3('forestArcher'),
  darkArcher: F3('darkArcher'),
  iceArcher: F3('iceArcher'),
  boneArcher: F3('boneArcher'),
  bandit: F3('bandit'),
  royalGuard: F3('royalGuard'),
  lizardWarrior: F3('lizardWarrior'),
  orcRaider: F3('orcRaider'),
  orcWarlord: F3('orcWarlord'),
  treasureGoblin: F3('treasureGoblin', { stride: 5 }),
  cultist: F3('cultist'),
  wraithKnight: F3('wraithKnight', { fly: true, walk: true }),
  fallenKnight: F3('fallenKnight'),
  rockGolem: F3('rockGolem', { stride: 7 }),
  swampTroll: F3('swampTroll', { stride: 7 }),
  ruinSentinel: F3('ruinSentinel', { stride: 7 }),
  yeti: F3('yeti', { stride: 7 }),
  rockThrower: F3('rockThrower', { stride: 7 }),
  raidGolem: F3('raidGolem', { stride: 10 }),
  graveKeeper: F3('graveKeeper'),
  dgCryptWarden: F3('dgCryptWarden'),
  frostWitch: F3('frostWitch'),
  dgFrostGiant: F3('dgFrostGiant', { stride: 10 }),
  dgTempleWitch: F3('dgTempleWitch'),
  dgIceMatron: F3('dgIceMatron'),
  riftGuard: F3('riftGuard'),
  dgRiftWarden: F3('dgRiftWarden'),
  goblinChief: F3('goblinChief'),
  dgMossChief: F3('dgMossChief'),
  dgStoneChief: F3('dgStoneChief'),
  dgSlimeKing: F3('dgSlimeKing'),
  dragonGuard: F3('dragonGuard'),
  // ── 사용자 그림 · 71층부터
  swampQueen: F3('swampQueen', { stride: 7, px: 1 }),
  labyrinthLord: F3('labyrinthLord', { stride: 7 }),
  dgGoblinSage: F3('dgGoblinSage', { stride: 5 }),
  clockSoldier: F3('clockSoldier'),
  gearSpider: F3('gearSpider', { stride: 3 }),
  timeBat: F3('timeBat', { fly: true }),
  hourglassSpirit: F3('hourglassSpirit', { fly: true }),
  steamGolem: F3('steamGolem', { stride: 6 }),
  clockmaker: F3('clockmaker', { fly: true, walk: true }),
  bookworm: F3('bookworm', { stride: 4 }),
  grimoire: F3('grimoire', { stride: 5 }),
  inkWraith: F3('inkWraith', { fly: true }),
  stargazer: F3('stargazer'),
  archiveKeeper: F3('archiveKeeper', { stride: 6 }),
  erasedRecord: F3('erasedRecord', { stride: 6 }),
  lightWarden: F3('lightWarden', { stride: 6 }),
  engravedShade: F3('engravedShade'),
  wingedApostle: F3('wingedApostle', { fly: true }),
  cultShade: F3('cultShade', { fly: true, walk: true }),
  lightEater: F3('lightEater', { stride: 6 }),
});
Object.assign(MONSTER_ART, HIDDEN_ART); // 숨은 각인의 몬스터 (data/hidden.js)
registerDungeonArt(MONSTER_ART); // 탑 밖 던전의 우두머리: 바탕 몬스터 그림에 색만 (data/dungeons.js)
// 탑 보스 20명: 사용자가 준 시트에서 자세마다 통째로 (tools/cut_bosses.py · 서기 두 자세 · 공격 · 기술) — 위 줄의 예전 그림을 덮는다
const BOSS_SHEET = { climbChief: {}, mossLord: {}, bogHag: {}, climbQueen: {}, lavaTurtle: {}, climbRift: {}, frostOgre: {}, climbWitch: {}, wraithLord: {}, engraveKing: {}, stormHarpy: {}, skyWhale: {}, shardQueen: {}, foreman: {}, clockKeeper: {}, archivist: {}, starReader: {}, highPriest: {}, lastKing: {} };
// 80층(뼈 용)은 보내 주신 동작 시트 하나로 (예전 시계지기의 3단계 그림은 쓰지 않는다)
// 그림에 맞춘 동작: 기술마다 공격 줄 · 기술 줄 중 어느 그림을 쓸까 (적지 않은 기술은 근접이면 공격 · 나머지는 기술)
Object.assign(BOSS_SHEET, {
  climbChief: { atk: ['swing'], skl: ['roar', 'curse', 'summon', 'sacrifice', 'jumps3'] }, // 지팡이 휘두르기 = 공격 줄 · 포효 · 저주 · 소환 · 제물 · 뛰기 = 기술 줄(지팡이를 든 자세) · 돌진은 달리기
  mossLord: { atk: ['punch', 'throw'], skl: ['meteor', 'scatter', 'jump', 'stomp'], as: { repair: 'idle' } }, // 이끼 골렘 (tools/boss_cut.py): 주먹 내려치기 = 공격 줄 · 두 팔 땅 찍기 = 기술 줄 · 돌진은 달려드는 그림(dash)
  bogHag: { atk: ['melee'], skl: ['bind', 'swamp', 'roots', 'orbs', 'orbFan', 'wave'] }, // 지팡이 휘두르기 · 초록 마법진
  climbQueen: { atk: ['slam'], skl: ['ball', 'big', 'rain'], as: { sink: 'dash' } }, // 슬라임 왕: 내려치기 · 슬라임공 · 순간이동 (sim/slime.js)
  slimeHalf: { atk: ['slam'], skl: ['ball', 'big', 'rain'], as: { sink: 'dash' } }, // 갈라진 슬라임 왕 (그림만 · 몬스터는 climbQueen 그대로 isHalf)
  lavaTurtle: { atk: ['slam', 'crawl'], skl: ['breath', 'inhale'], as: { bash: 'run', orbs: 'roar', spikes: 'roar', rocks: 'roar', bombs: 'roar', charge: 'dash' } }, // 용암 거북 (tools/boss_cut.py · 시트 두 장): 일어서 내려치기 = 공격 줄 · 브레스 = 기술 줄 · 구르기 = 말린 몸(dash) · 화염구슬 = 포효 · 용암 가시 = 포효
  climbRift: { atk: ['swing', 'lash', 'grab', 'embers'], skl: ['spin', 'crack'] }, // 불채찍 악마: 공격 줄 = 채찍 휘두르기 · 기술 줄 = 채찍 돌리기 (sim/whip.js)
  frostOgre: { atk: ['combo', 'shove', 'grab', 'charge', 'cleave'], skl: ['leap', 'jumps3', 'quake', 'nova'] }, // 얼음 주먹 · 뛰어올라 내려찍기
  climbWitch: { atk: ['fan', 'split', 'spiral'], skl: ['donut', 'nova', 'rain', 'mark', 'ripple', 'meteorRain', 'crossBeam', 'adds'] }, // 얼음 조각 던지기 · 서리 고리
  wraithLord: { atk: ['combo', 'leap', 'charge', 'cleave', 'whirl', 'spikeTrail'], skl: ['soar', 'nova', 'mark', 'clones', 'adds'], ghostSoar: true, ghost: true }, // 대검 베기 · 혼령화
  engraveKing: { atk: ['combo', 'leap', 'charge', 'cleave'], skl: ['spinBeam', 'fan', 'beam', 'sweep', 'crossBeam', 'rain', 'nova', 'mark', 'spiral', 'split', 'donut', 'ripple', 'channel', 'ritual', 'meteorRain', 'soar', 'mirror', 'clones', 'adds'] }, // 왕의 검 · 빛의 폭발
}); // 3단계: 검을 든 어두운 시계지기로 바뀐다
// 대사제: 보내 주신 흰 금빛 그림 그대로 (예전 어둡게 하던 색 보정은 뺀다)
// 51~100층: 기술마다 공격 줄(휘두르기) · 기술 줄(마법 · 큰 기술) 중 어느 그림을 쓸까
Object.assign(BOSS_SHEET, {
  stormHarpy: { fly: true, atk: ['fan', 'dive3', 'leap'], skl: ['featherStorm', 'galeLanes', 'gust', 'tornado', 'soar', 'adds'] },
  skyWhale: { fly: true, atk: ['swallow'], skl: ['waterSpouts', 'songWave', 'whalePass', 'collapse', 'adds'] },
  shardQueen: { atk: ['iceLance'], skl: ['crystalRain', 'iceCage', 'shardHide', 'donut'] },
  foreman: { atk: ['quake', 'charge'], skl: ['pipesFloor', 'pipesWall', 'gearRoll', 'beltFlip'] },
  clockKeeper: { atk: ['boneBreath', 'leap'], skl: ['boneSpikes', 'boneRain', 'roarWave', 'soar', 'adds'] },
  archivist: { atk: ['split', 'spiral'], skl: ['tomeOrbs', 'sealCircle', 'shelfFall', 'adds'] },
  starReader: { atk: ['beam', 'starFall'], skl: ['constellation', 'starGate', 'starSpin', 'meteorRain', 'adds'] },
  highPriest: { atk: ['wheelThrow'], skl: ['judgePillars', 'douse', 'crossBeam', 'rain', 'adds'] },
  lastKing: { atk: ['flameCrescent', 'combo', 'charge', 'leap'], skl: ['spinBeam', 'raceArt', 'lightCore', 'ripple', 'adds'] },
});
for (const [id, o] of Object.entries(BOSS_SHEET)) MONSTER_ART[id] = { base: 'b_' + id, sheet: true, ...o };
// 30층 주인 뿔 기사 (2026-12-14 사용자 시트 · tools/hornknight_cut.py): 공격 줄 = 뛰어오르기 · 회전 베기 줄
MONSTER_ART.climbRift = { base: 'u_hornKnight3', sheet: true, motes: ['#ffb040', '#ff6a1e', '#b8301a'], motesUp: true, fy: 3, topPad: 26, shW: 40, bigDie: true, dieFps: 7, as: { rush: 'rush', butt: 'butt', spin: 'spin', leap: 'leap', dash: 'dash', wave: 'wave', rain: 'rain', slash: 'slash', pillars: 'pillars', tornado: 'tornado', orb: 'orb', ignite: 'ignite', cage: 'cage', flare: 'flare', gore: 'gore', dazed: 'dizzy' }, glint: '#ffd060', loop: ['dazed'], loopFps: 8, beat: { gore: 3, butt: 3, spin: 3, leap: 2, dash: 3, wave: 3, rain: 3, slash: 3, pillars: 3, tornado: 3, orb: 4, ignite: 3, cage: 4, flare: 3 }, beatFps: { all: 11, spin: 14, dash: 13, slash: 12 }, hold: { slash: [3, 4] } }; // 새 동작 (tools/boss_horn.py · 2026-12-22)
// 35층 서리 눈사람 · 40층 얼음 여왕 (2026-12-16 사용자 시트 · tools/frost_cut.py · 줄: 서기 · 던지기/주문 · 내려찍기/망토 · 맞음+쓰러짐)
MONSTER_ART.mossLord = { base: 'u_mossGolem3', sheet: true, fy: 13, topPad: 26, shW: 20, bigDie: true, dieFps: 6, as: { punch: 'punch', throw: 'throw', meteor: 'meteor', charge: 'charge', jump: 'jump', scatter: 'scatter', stomp: 'stomp', slab: 'slab', butt: 'butt', shell: 'shell', roar: 'roar', repair: 'repair', dazed: 'dazed', clap: 'clap', ripple: 'heave' }, glint: '#f4ecd0', beat: { clap: 3, ripple: 3, punch: 3, throw: 4, meteor: 4, charge: 3, jump: 2, scatter: 4, stomp: 3, slab: 3, butt: 3, shell: 1, roar: 3, repair: 3 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, hold: { charge: [4, 8], shell: [1, 4], repair: [3, 4] } }; // 이끼 골렘: 원래 생김새 그대로 입체 · 기술마다 제 줄 (tools/boss_golem.py · 2026-12-22)
MONSTER_ART.climbChief = { base: 'u_chief3', sheet: true, motes: ['#6a3cc0', '#a070f0', '#d8c0ff'], motesUp: true, fy: 18, topPad: 27, shW: 15, bigDie: true, dieFps: 6, as: { swing: 'swing', roar: 'roar', hop: 'hop', jumps3: 'jumps3', charge: 'charge', curse: 'curse', ring: 'ring', summon: 'summon', sacrifice: 'sacrifice', dazed: 'hit', totem: 'plant', maw: 'mawcall', axe: 'sway', stake: 'squeeze', rest: 'rest', ambush: 'point', fire: 'dance' }, beat: { totem: 3, maw: 3, axe: 3, stake: 3, ambush: 3, fire: 5, swing: 3, roar: 3, hop: 2, jumps3: 2, charge: 3, curse: 3, ring: 3, summon: 3, sacrifice: 3 }, glint: '#e2a8ff', loop: ['dazed', 'rest'], loopFps: 8, beatFps: { all: 11 }, shot: 'voidfire', shotAt: 2, hold: { charge: [3, 8], ring: [3, 4], roar: [3, 5] }, prog: { hop: { at: [0, 0.1, 0.25, 0.45, 0.72], tail: 5 }, jumps3: { at: [0, 0.1, 0.25, 0.45, 0.72], tail: 5 }, summon: { at: [0, 0.1, 0.2, 0.3], loop: [3, 4], tail: 5 }, sacrifice: { at: [0, 0.3, 0.42, 0.5], loop: [3, 4], tail: 5 } } }; // 가면 족장: 원래 생김새 그대로 입체 · 기술마다 제 줄 (tools/boss_mask.py · 2026-12-22)
MONSTER_ART.bogHag = { base: 'u_witch3', sheet: true, fy: 18, topPad: 38, shW: 17, bigDie: true, dieFps: 6, as: { melee: 'melee', bind: 'bind', swamp: 'swamp', roots: 'roots', spray: 'spray', circle: 'circle', orbs: 'orbs', orbFan: 'orbFan', ring: 'ring', wave: 'wave', croc: 'stir', broom: 'broom', trap: 'stab', dazed: 'dazed' }, glint: '#d8ff84', beat: { croc: 5, broom: 3, trap: 3, melee: 3, bind: 3, swamp: 3, roots: 3, spray: 2, circle: 3, orbs: 3, orbFan: 3, ring: 3, wave: 4 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 } }; // 사용자 그림을 그대로 부풀려 기술마다 제 동작 (tools/boss_witch.py · 2026-12-22)
MONSTER_ART.lavaTurtle = { base: 'u_turtle3', sheet: true, fy: 17, topPad: 31, shW: 22, bigDie: true, dieFps: 6, glint: '#ffe9a0', as: { slam: 'slam', bash: 'bash', breath: 'breath', orbs: 'orbs', charge: 'charge', spikes: 'spikes', rocks: 'rocks', bombs: 'bombs', erupt: 'erupt', crawl: 'crawl', inhale: 'inhale', dazed: 'hit', heat: 'heat' }, beat: { heat: 8, slam: 4, bash: 3, breath: 3, orbs: 3, charge: 3, spikes: 2, rocks: 2, bombs: 3, erupt: 5, crawl: 3, inhale: 7 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11, charge: 15 }, hold: { breath: [3, 6], charge: [3, 10], heat: [8, 12] } }; // 사용자 그림을 그대로 부풀려 기술마다 제 동작 (tools/boss_turtle.py · 2026-12-22)
MONSTER_ART.clockKeeper = { base: 'u_seaKing3', sheet: true, fy: 20, topPad: 53, shW: 30, bigDie: true, dieFps: 6, as: { thrust: 'thrust', sweep: 'sweep', slam: 'slam', javelin: 'javelin', maw: 'maw', tide: 'tide', whirl: 'whirl', sharks: 'sharks', kraken: 'kraken', clams: 'clams', rain: 'rain', geyser: 'geyser', part: 'horses', flood: 'flood', eel: 'eel', ship: 'ship', dazed: 'hit' }, beat: { thrust: 3, sweep: 3, slam: 4, javelin: 3, maw: 4, tide: 4, whirl: 3, sharks: 3, kraken: 4, clams: 3, rain: 4, geyser: 3, part: 3, flood: 4, eel: 3, ship: 5 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, hold: { whirl: [3, 8], flood: [4, 7] } }; // 80층 바다의 왕 (tools/boss_sea.py · 2026-12-22)
// 몸째 찍은 꼬리 훑기 (tools/boss_dragonlash.py · 시간은 sim/seadragon.js C.whip)
const seaLash = (m) => m.el < 0.6 ? ['wind', m.el / 0.6] : m.el < 1.1 ? ['sweep', (m.el - 0.6) / 0.5] : ['after', (m.el - 1.1) / 0.5];
MONSTER_ART.foreman = { base: 'u_seaDragon3', big: { whip: { base: 'u_seaLash', fy: 82, top: 60, f: seaLash } }, water: true, sheet: true, fy: 20, topPad: 40, shW: 34, bigDie: true, dieFps: 6, as: { bite: 'bite', whip: 'tail', dive: 'dive', breath: 'breath', ring: 'ring', tail: 'tail', pearl: 'pearl', mist: 'mist', scales: 'scales', roar: 'roar', bolts: 'bolts', balls: 'balls', coil: 'coil', sky: 'sky', heads: 'heads', current: 'current', dazed: 'hit' }, beat: { bite: 3, whip: 2, dive: 2, breath: 3, ring: 3, tail: 2, pearl: 3, mist: 2, scales: 2, roar: 2, bolts: 3, balls: 2, coil: 2, sky: 2, heads: 2, current: 2 }, loop: ['dazed'], loopFps: 8, motes: ['#3a94a0', '#a8e4d0'], beatFps: { all: 11 }, hold: { breath: [3, 6], scales: [2, 5], coil: [2, 4], current: [2, 5], bolts: [3, 4] } }; // 75층 해룡 (tools/boss_dragon.py · 2026-12-22)
MONSTER_ART.highPriest = { base: 'u_moonKnight3', sheet: true, fy: 28, topPad: 50, shW: 34, bigDie: true, dieFps: 6, as: { cleave: 'cleave', chop: 'chop', leap: 'leap', wave: 'wave', call: 'call', judge: 'judge', pull: 'pull', guard: 'guard', spin: 'spin', throw: 'throw', shatter: 'punch', sigil: 'sigil', orbit: 'orbit', fall: 'sky', stomp: 'stomp', night: 'night', dazed: 'dazed' }, beat: { cleave: 4, chop: 5, leap: 2, wave: 4, call: 3, judge: 4, pull: 3, guard: 2, spin: 2, throw: 3, shatter: 3, sigil: 3, orbit: 2, fall: 5, stomp: 2, night: 2 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11, cleave: 7, chop: 6, wave: 7, shatter: 6, stomp: 4.84 }, motes: ['#8c94ac', '#64b4f4', '#c4ccd4'], hold: { fall: [5, 6], judge: [4, 6], pull: [3, 5], guard: [2, 5] } }; // 95층 부서진 달의 기사 (tools/boss_moon.py · 2026-12-22)
MONSTER_ART.lastKing = { base: 'u_eclipseKing3', sheet: true, fy: 30, topPad: 46, shW: 34, bigDie: true, dieFps: 6, as: { slash: 'slash', plunge: 'plunge', corona: 'corona', arch: 'arch', crown: 'crown', eclipse: 'eclipse', fall: 'fall', shades: 'shades', step: 'step', thrust: 'thrust', stars: 'stars', dial: 'dial', annular: 'annular', eye: 'eye', twins: 'twins', dawn: 'dawn', roll: 'roll', pulse: 'pulse', dazed: 'dazed' }, beat: { slash: 4, plunge: 4, corona: 2, arch: 3, crown: 3, eclipse: 3, fall: 4, shades: 3, step: 2, thrust: 4, stars: 4, dial: 3, annular: 3, eye: 3, twins: 3, dawn: 3, roll: 3, pulse: 2 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11, slash: 6, thrust: 7, plunge: 7, dawn: 7, roll: 7, shades: 7 }, hold: { eclipse: [3, 5], dial: [3, 6], eye: [3, 5], corona: [2, 4], twins: [3, 4], fall: [5, 7], stars: [4, 5], crown: [3, 5], arch: [3, 4], annular: [3, 4] }, motes: ['#e05c18', '#ffa830', '#3a2064'], motesUp: true }; // 일식의 왕 (tools/boss_eclipse.py)
// 몸째 찍은 후려치기 (tools/boss_whiplash.py · 시간은 sim/whipper.js C.lash): 번갈아 뒤→앞 · 앞→뒤
const whipLash = (m) => { if (m.el < 0.55) return ['wind', m.el / 0.55]; const j = Math.min(m.n - 1, Math.floor((m.el - 0.55) / 0.5)), t = m.el - 0.55 - j * 0.5; return j === m.n - 1 ? [j % 2 ? 'endR' : 'endF', t / 0.55] : [j % 2 ? 'rev' : 'fwd', t / 0.5]; };
MONSTER_ART.archivist = { base: 'u_whipper3', big: { lash: { base: 'u_whipLash', fy: 94, top: 90, f: whipLash } }, sheet: true, fy: 32, topPad: 30, shW: 24, bigDie: true, dieFps: 6, as: { lash: 'lash', crack: 'crack', hook: 'hook', whirl: 'whirl', fan: 'fan', lasso: 'lasso', swing: 'swing', tail: 'tail', veil: 'veil', cross: 'cross', snake: 'snake', rain: 'rain', giant: 'giant', wire: 'wire', dazed: 'dazed', stuck: 'stuck', burrow: 'dive', kick: 'kick', crabs: 'call', pit: 'point' }, beat: { burrow: 1, kick: 1, crabs: 2, pit: 1, lash: 3, crack: 3, hook: 1, whirl: 2, dive: 1, rise: 1, fan: 1, lasso: 3, swing: 1, tail: 3, veil: 1, cross: 2, snake: 1, rain: 2, giant: 2, wire: 1 }, loop: ['dazed', 'stuck'], loopFps: 8, beatFps: { all: 11 }, motes: ['#b07c44', '#d8a860', '#8c3028'], hold: { hook: [2, 3], point: [1, 2], wire: [2, 3] } }; // 전갈 채찍꾼 (tools/boss_whipper.py)
MONSTER_ART.starReader = { base: 'u_pharaoh3', sheet: true, fy: 28, topPad: 30, shW: 22, bigDie: true, dieFps: 6, as: { hook: 'hook', flail: 'flail', mummy: 'mummy', storm: 'storm', curse: 'curse', scarab: 'scarab', ray: 'ray', pyra: 'pyra', obel: 'obel', coffin: 'coffin', wraps: 'wraps', cobra: 'cobra', glyph: 'glyph', wing: 'wing', boat: 'boat', trace: 'trace', gaze: 'gaze', dazed: 'dazed' }, beat: { hook: 3, flail: 4, mummy: 3, storm: 3, curse: 2, scarab: 3, ray: 4, pyra: 3, obel: 3, coffin: 3, wraps: 3, cobra: 2, glyph: 2, wing: 3, boat: 3, trace: 2, gaze: 3 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, motes: ['#f0bc48', '#fff0a0', '#28d49c'], hold: {} }; // 파라오 (tools/boss_pharaoh.py)
// 몸째 찍은 휩쓸기 (tools/boss_slimelash.py · 시간은 sim/slime.js SL.lash)
const slimeLash = (m) => m.el < 0.55 ? ['wind', m.el / 0.55] : m.el < 1.05 ? ['sweep', (m.el - 0.55) / 0.5] : ['after', (m.el - 1.05) / 0.5];
MONSTER_ART.climbQueen = { base: 'u_slimeKing3', big: { lash: { base: 'u_slimeLash', fy: 90, top: 74, f: slimeLash, tip: [-9, -40] } }, sheet: true, noLook: true, motes: ['#86cc4c', '#54a03c', '#d0f088'], fy: 20, topPad: 4, glint: '#f4d0ff', shW: 30, bigDie: true, dieFps: 6, as: { slam: 'slam', ball: 'ball', big: 'big', rain: 'rain', lash: 'lash', gulp: 'gulp', toss: 'toss', wave: 'wave', grab: 'fist', pools: 'pools', call: 'call', dazed: 'dazed', sink: 'sink', puff: 'puff', bounce: 'bounce', spin: 'spin', roll: 'curl', pair: 'bounce', rest: 'rest' }, beat: { spin: 1, slam: 3, ball: 2, big: 3, rain: 2, lash: 2, gulp: 2, toss: 2, wave: 2, grab: 1, pools: 3, call: 1 }, hold: { gulp: [2, 6], call: [1, 4] }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, prog: { sink: { at: [0, 0.10, 0.19, 0.27] }, puff: { at: [0, 0.14, 0.30, 0.44, 0.56, 0.63, 0.69, 0.79, 0.9] } } }; // 20층 슬라임 왕 (tools/boss_slime.py)
MONSTER_ART.slimeHalf = { base: 'u_slimeHalf3', big: { lash: { base: 'u_slimeLashHalf', fy: 64, top: 60, f: slimeLash, tip: [-6, -29] } }, sheet: true, noLook: true, motes: ['#86cc4c', '#54a03c', '#d0f088'], fy: 20, topPad: 4, glint: '#f4d0ff', shW: 20, bigDie: true, dieFps: 6, as: { slam: 'slam', ball: 'ball', big: 'big', rain: 'rain', lash: 'lash', gulp: 'gulp', toss: 'toss', wave: 'wave', grab: 'fist', pools: 'pools', call: 'call', dazed: 'dazed', sink: 'sink', puff: 'puff', bounce: 'bounce', spin: 'spin', roll: 'curl', pair: 'bounce', rest: 'rest' }, beat: { spin: 1, slam: 3, ball: 2, big: 3, rain: 2, lash: 2, gulp: 2, toss: 2, wave: 2, grab: 1, pools: 3, call: 1 }, hold: { gulp: [2, 6], call: [1, 4] }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, prog: { sink: { at: [0, 0.10, 0.19, 0.27] }, puff: { at: [0, 0.14, 0.30, 0.44, 0.56, 0.63, 0.69, 0.79, 0.9] } } }; // 갈라진 작은 몸 (그림만)
MONSTER_ART.frostOgre = { base: 'u_snowman3', sheet: true, fy: 13, topPad: 34, shW: 34, bigDie: true, dieFps: 6, glint: '#a8e8ff', as: { throw: 'throw', fan: 'fan', butt: 'butt', slam: 'slam', breath: 'breath', roll: 'roll', adds: 'adds', slide: 'slide', fort: 'fort', domino: 'lift', hole: 'carve', hat: 'magic', gifts: 'fan', saws: 'throw', globe: 'shake' }, beat: { throw: 3, fan: 3, butt: 3, slam: 3, breath: 3, roll: 3, adds: 4, slide: 3, fort: 3, domino: 2, hole: 3, hat: 4, gifts: 3, saws: 3, globe: 3 }, beatFps: { all: 11, domino: 5 }, hold: { breath: [3, 5] } }; // 모자 쓴 눈사람 (tools/boss_snowman.py · 2026-12-22 사용자가 고름 · 무너지기 · 부채질 · 얼음 타기 2026-12-24) · 미니 눈골렘은 예전 그림
MONSTER_ART.climbWitch = { base: 'u_iceQueen3', sheet: true, shW: 26, bigDie: true, dieFps: 6, glint: '#dff4ff', gait: { row: (K) => (K.turn > 0 ? 'waltz' : 'run'), f: (K) => (K.turn > 0 ? 2 + Math.floor((0.5 - K.turn) / 0.5 * 7.99) : Math.floor((K.push ?? 0.5) * 5.99)) }, as: { wall: 'wall', spikes: 'spikes', lance: 'lance', chunk: 'chunk', blink: 'blink', waltz: 'waltz', bow: 'bow', crush: 'crush', icicles: 'comet', ring: 'ring', fan: 'fan', mirrors: 'blink', rose: 'bloom', chandelier: 'comet', zero: 'zero', dazed: 'hit' }, beat: { wall: 2, spikes: 3, lance: 3, chunk: 3, blink: 4, waltz: 2, crush: 3, icicles: 3, ring: 4, fan: 2, mirrors: 4, rose: 3, chandelier: 3, zero: 2 }, beatFps: { all: 11, chunk: 12 }, loop: ['dazed'], loopFps: 4, hold: { fan: [2, 4] } }; // 40층 여왕 새 그림 (tools/ice_queen.py · 2026-12-22): 기술마다 제 줄 · beat = 예고 동안 넘기는 장수
// 70층 뇌철 군주 (2026-12-22 · tools/lodestorm.py · 어느 장면인지는 기술이 정한다 mv.pose, sim/magnet.js)
MONSTER_ART.lodestorm = { base: 'u_lodestorm', sheet: true, shW: 44, bigDie: true, dieFps: 7, noLook: true, atk: ['fist'], skl: ['push', 'scrap', 'rods', 'bolts', 'pole', 'storm'], as: { pull: 'pull', rail: 'rail', over: 'over' } };
// 45층 수호자 시체골렘 (2026-12-22 사용자 시트 · tools/boss_cut.py · sim/corpse.js): 줄 서기 · 걷기 · 공격 · 기술 · 맞음 · 쓰러짐 · 돌진 · 일어서기 · 발 구르기
MONSTER_ART.engraveKing = { base: 'u_necro3', sheet: true, fy: 9, topPad: 24, shW: 19, glint: '#b0fff0', bigDie: true, dieFps: 6, as: { raise: 'raise', archers: 'archers', order: 'order', lance: 'lance', wraith: 'wraith', hands: 'hands', swipe: 'swipe', boom: 'boom', chain: 'chain', sac: 'sac', giant: 'giant', rest: 'rest', broken: 'broken', dazed: 'broken' }, beat: { raise: 3, archers: 3, order: 3, lance: 3, wraith: 3, hands: 3, swipe: 3, boom: 4, chain: 3, sac: 3, giant: 4 }, loop: ['rest', 'broken', 'dazed'], loopFps: 7, hold: { giant: [4, 6] }, beatFps: { all: 11, raise: 8, archers: 8, wraith: 9, giant: 8 } }; // 사령술사: 기술마다 제 줄 (tools/boss_necro.py · 2026-12-24 부하 뒤에 숨어 부린다)
MONSTER_ART.boneGiant = { base: 'u_boneGiant', sheet: true, mob: true, noLook: true, fy: 28, topPad: 30, shW: 24, stride: 6, dieFps: 9, bigDie: true }; // 뼈 거인 (tools/boss_bonegiant.py)
MONSTER_ART.stormHarpy = { base: 'u_stormBird3', sheet: true, fy: 26, topPad: 8, shW: 26, bigDie: true, dieFps: 6, as: { dive: 'dive', eye: 'eye', vanish: 'glide', circle: 'circle', carpet: 'carpet', dash: 'dash', dash3: 'dash3', fan: 'fan', rain: 'rain', twister: 'twister', gust: 'gust', bolt: 'bolt', trap: 'trap', ring: 'ring', screech: 'screech', egg: 'egg', chain: 'chain', dazed: 'hit' }, beat: { dash: 3, dash3: 1, fan: 2, rain: 2, twister: 2, gust: 3, bolt: 2, trap: 2, ring: 3, screech: 3, egg: 3, chain: 3 }, loop: ['dazed', 'vanish', 'circle', 'carpet'], loopFps: 8, beatFps: { all: 11 }, fly: true, prog: { dive: { at: [0, 0.08, 0.16, 0.32, 0.45, 0.665, 0.72, 0.785, 0.9, 0.96] }, eye: { at: [0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.54, 0.7, 0.8, 0.92] } } }; // 55층 폭풍 새 (tools/boss_bird.py)
MONSTER_ART.shardQueen = { glint: '#e8d0ff', base: 'u_factory3', sheet: true, fy: 15, topPad: 32, shW: 13, bigDie: true, dieFps: 6, as: { punch: 'punch', dazed: 'dazed', combo: 'combo', rocket: 'rocket', zap: 'zap', lasers: 'lasers', spikes: 'spikes', spin: 'spin', drones: 'drones', oil: 'oil', grid: 'grid', press: 'press', missiles: 'missiles', magnet: 'magnet', shutter: 'shutter', overload: 'overload', dazed: 'hit' }, beat: { punch: 3, combo: 1, rocket: 3, zap: 4, lasers: 2, spikes: 2, spin: 3, drones: 3, oil: 3, grid: 2, press: 2, missiles: 3, magnet: 3, shutter: 3, overload: 4 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, hold: { spin: [3, 6], overload: [4, 7] }, prog: { combo: { at: [0, 0.21, 0.31, 0.38, 0.45, 0.57, 0.68], tail: 7 } } }; // 사용자 그림의 안전모 · 몸통을 부풀리고 렌치 · 팔다리를 이어 기술마다 제 동작 (tools/boss_factory.py · 2026-12-22)
MONSTER_ART.skyWhale = { base: 'u_skyWhale3', sheet: true, fy: 28, topPad: 6, shW: 30, bigDie: true, dieFps: 6, as: { ram: 'ram', tail: 'tail', spout: 'spout', song: 'song', swallow: 'swallow', bubble: 'bubble', cloud: 'cloud', collapse: 'collapse', calves: 'calves', band: 'band', tide: 'tide', thunder: 'thunder', dazed: 'dazed', breach: 'breach', shadow: 'shadow', drops: 'drops', inhale: 'inhale', twister: 'twister' }, beat: { ram: 3, tail: 3, spout: 3, song: 2, swallow: 2, bubble: 2, cloud: 2, collapse: 2, calves: 2, band: 2, tide: 2, thunder: 3 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, fly: true, prog: { breach: { at: [0, 0.15, 0.31, 0.48, 0.61, 0.72, 0.87] }, shadow: { at: [0, 0.01, 0.02, 0.03, 0.042] }, drops: { at: [0, 0.13, 0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 0.82] }, inhale: { at: [0, 0.06, 0.12, 0.35, 0.55, 0.76, 0.825, 0.92] }, twister: { at: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875] } }, hold: { ram: [3, 6], spout: [3, 7], song: [2, 6], swallow: [2, 5], tide: [2, 5] }, motes: ['#74b8d0', '#d8f4f4', '#9896b0'] }; // 하늘 고래 (tools/boss_whale.py)
MONSTER_ART.wraithLord = { base: 'u_corpseGolem3', sheet: true, fy: 20, topPad: 44, shW: 44, bigDie: true, dieFps: 6, glint: '#e6f27a', as: { hook: 'hook', upper: 'upper', slam: 'slam', rush: 'rush', toss: 'toss', breath: 'breath', grab: 'grab', adds: 'adds', eat: 'eat', stomp: 'stomp', burst: 'burst', hold: 'lift', dazed: 'hit', down: 'down', rise: 'rise', ambush: 'grab' }, beat: { hook: 3, upper: 3, slam: 4, rush: 3, toss: 4, breath: 3, grab: 3, ambush: 3, adds: 3, eat: 3, stomp: 3, burst: 4 }, loop: ['dazed'], loopFps: 8, beatFps: { all: 11 }, hold: { rush: [3, 8], breath: [3, 5] } }; // 시체골렘: 기술마다 제 줄 (tools/boss_corpse.py) · 뻗는 팔 · 엎어짐 · 텅 빈 가슴은 sim/corpse.js 가 mv.show 로 고른다
MONSTER_ART.miniSnowman = { base: 'u_snowman', scale: 0.5 };
// 제 걸음 (2026-12-24 · sim/gait.js): 발이 닿는 때(on)에 맞춰 걷는 장면을 고른다 — n 몇 번째 걸음 · u 그 걸음이 얼마나 지났나
const step2 = (on) => (K) => (K.u < on ? ((K.n || 0) & 1) * 4 + Math.floor(K.u / on * 4) : (((K.n || 0) + 1) & 1) * 4);
MONSTER_ART.mossLord.gait = { f: step2(0.55) }; MONSTER_ART.highPriest.gait = { f: step2(0.45) }; MONSTER_ART.lastKing.gait = { f: step2(0.5) };
MONSTER_ART.climbRift.gait = { row: (K) => (K.far ? 'bull' : 'run'), f: (K) => Math.floor(K.u * 8) };
MONSTER_ART.frostOgre.gait = { row: (K) => (K.ice ? 'skate' : 'run'), f: (K) => (K.ice ? Math.floor(K.t * 7) % 6 : Math.floor(K.u * 8)) }; // 얼음판 위에서는 두 팔을 벌리고 미끄러진다
MONSTER_ART.wraithLord.gait = { f: (K) => (K.u < 0.62 ? 1 + Math.floor(K.u / 0.62 * 4) : [5, 6, 7, 0][Math.min(3, Math.floor((K.u - 0.62) / 0.38 * 4))]) }; // 끌고 · 끌고 · 와락
MONSTER_ART.climbQueen.gait = MONSTER_ART.slimeHalf.gait = { row: 'bounce', f: (K) => (K.u < 0.16 ? 4 : K.u < 0.4 ? 0 : K.u < 0.58 ? 1 : K.u < 0.8 ? 2 : 3) }; // 철퍽 · 움츠림 · 솟구침 · 공중
// 각인 망령 · 마지막 왕이 빌려 쓰는 8종족의 옛 전사 그림
export const RACE_LOOK = { wizard: 'p_keep_wizard', elf: 'p_keep_elf', knight: 'p_keep_knight', orc: 'p_keep_orc', undead: 'p_keep_undead', assassin: 'p_keep_assassin', dino: 'p_keep_dino', dragon: 'p_keep_dragon' };

export const NPC_ART = {
  // 모두 tools/people.py 로 하나하나 그린 사람 (색만 바꾼 재활용 없음)
  altar: { base: 'p_altar' },
  library: { base: 'p_library' },
  board: { base: 'p_board' },
  shop: { base: 'p_shop' },
  store: { base: 'p_store' },
  trainer: { base: 'p_trainer' },
  merchant: { base: 'p_merchant' },
  chief: { base: 'p_chief' }, // 바람결 마을 촌장
  farmer: { base: 'p_farmer' },
  farmer2: { base: 'p_farmer2' },
  innkeeper: { base: 'p_innkeeper' },
  smith: { base: 'p_smith' },
  rumorer: { base: 'p_rumorer' },
  portMaster: { base: 'p_portMaster' },
  shipCaptainE: { base: 'p_shipCaptainE' },
  shipCaptain: { base: 'p_shipCaptain' },
  sailor: { base: 'p_sailor' },
  trader: { base: 'p_trader' },
  infoMerchant: { base: 'p_infoMerchant' },
  broker: { base: 'p_broker' },
  fence: { base: 'p_fence' },
  forger: { base: 'p_forger' },
  healer: { base: 'p_healer' },
  pitBoss: { base: 'p_pitBoss' },
  rebel: { base: 'p_rebel' },
  rebel2: { base: 'p_rebel2' },
  kaila: { base: 'p_kaila' },
  quartermaster: { base: 'p_quartermaster' },
  spymaster: { base: 'p_spymaster' },
  recruiter: { base: 'p_recruiter' },
  king: { base: 'p_king' },
  taxChief: { base: 'p_taxChief' },
  treasurer: { base: 'p_treasurer' },
  knightCommander: { base: 'p_knightCommander' },
  royalMage: { base: 'p_royalMage' },
  royalGuard: { base: 'p_royalGuard' },
  guildMaster: { base: 'p_guildMaster' },
  auctioneer: { base: 'p_auctioneer' },
  shipwright: { base: 'p_shipwright' },
  mercCaptain: { base: 'p_mercCaptain' },
  sultanHost: { base: 'p_sultanHost' },
  caravanMaster: { base: 'p_caravanMaster' },
  spiceSeller: { base: 'p_spiceSeller' },
  pirateQueen: { base: 'p_pirateQueen' },
  bountyHunter: { base: 'p_bountyHunter' },
  cultist: { base: 'p_cultist' },
  ferryman: { base: 'p_ferryman' },
  dinoTamer: { base: 'p_dinoTamer' },
  dragonElder: { base: 'p_dragonElder' },
  wagonDriver: { base: 'p_wagonDriver' },
  taxman: { base: 'p_taxman' },
  peasantKid: { base: 'p_peasantKid' },
  keep_wizard: { base: 'p_keep_wizard' },
  keep_elf: { base: 'p_keep_elf' },
  keep_knight: { base: 'p_keep_knight' },
  keep_orc: { base: 'p_keep_orc' },
  keep_undead: { base: 'p_keep_undead' },
  keep_assassin: { base: 'p_keep_assassin' },
  keep_dino: { base: 'p_keep_dino' },
  keep_dragon: { base: 'p_keep_dragon' },
  goldHarbor: { base: 'p_goldHarbor' }, goldTrader: { base: 'p_goldTrader' }, goldShop: { base: 'p_goldShop' }, frostHarbor: { base: 'p_frostHarbor' }, frostTrader: { base: 'p_frostTrader' }, sandHarbor: { base: 'p_sandHarbor' }, skullHarbor: { base: 'p_skullHarbor' },
  kingArt: { base: 'p_king' }, official: { base: 'p_treasurer' },
  turtle: { base: 'c_turtle' },
};

// 무기 그림: 직접 만든 무기는 장비 정보(art)에 그림이 들어 있다
const rawWeaponArt = (id, ITEMS) => WEAPON_ART[id] || WEAPON_ART[String(id).split('#')[0]] || ITEMS?.[id]?.art || WEAPON_ART.rustySword; // 'id#2': 같은 장비의 둘째 낱개
// 그림 모양 바로잡기: 마도서는 책 · 보주는 구슬 · 너클은 주먹 (예전엔 지팡이 · 가시 몽둥이 그림을 빌려 썼다)
const SHAPE_FIX = { tome: { s: 'cw_tome', tome: true }, orb: { s: 'cw_orb', orb: true }, fist: { s: 'cw_knuckle', fist: true } };
const ORB_IDS = new Set(['triOrb', 'elderHeartstone']);
const WA_CACHE = new Map();
// 지팡이 머리 모양: 이름으로 고른다 (해골 · 수정 · 뿌리 · 홀 · 달 · 구슬)
const staffShape = (id) => /skull|lich|dead|bone|grave|soul|necro|doll/i.test(id) ? 'skull' : /crystal|frost|ice|glacier|aurora|star|apprenticeWand|spark|storm/i.test(id) ? 'crystal' : /moss|willow|root|thorn|plague|spore|poison|elem|world|bog|swamp|hive/i.test(id) ? 'root' : /king|queen|scepter|royal|gold|holy|tower|light/i.test(id) ? 'scepter' : /hourglass|aeon|pendulum|void|rift|shadow|night|hex|doom|ash/i.test(id) ? 'moon' : 'orb';
// 재질(data/wpnmat.js): 형광으로 물드는 CSS 틴트 대신 쇠 · 손잡이 · 보석을 가려 재질 색으로 칠한다 (tint 'mat:<재질>')
export const weaponArt = (id, ITEMS) => {
  const a = rawWeaponArt(id, ITEMS); let c = WA_CACHE.get(a); if (c) return c;
  const it = ITEMS?.[id] || ITEMS?.[String(id).split('#')[0]], cat = it?.weapon && (it.cat || it.weapon.cat);
  const base = String(id).split('#')[0], fix = ORB_IDS.has(base) ? SHAPE_FIX.orb : a.fist || a.orb || a.tome ? null : SHAPE_FIX[cat === 'fist' ? 'fist' : cat === 'tome' ? 'tome' : ''] || null;
  const mat = matFor(base, { ...a, ...(fix || {}) });
  c = { ...a, ...(a.s === 'weapon_big_hammer' ? { s: 'cw_maul' } : a.s === 'weapon_spear' ? { s: 'cw_spear' } : /magic_staff/.test(a.s || '') ? { s: 'cw_staff_' + staffShape(base) } : {}), ...(fix || {}), ...(mat ? { mat, tint: 'mat:' + mat + (a.bow ? ':kl' : '') } : /magic_staff|weapon_spear/.test(a.s || '') ? { tint: '' } : {}) }; // 새로 그린 지팡이 · 창은 예전 색 돌리기를 받지 않는다
  WA_CACHE.set(a, c); return c;
};
export const WEAPON_ART = {
  boneKnuckle: { s: 'weapon_baton_with_spikes', tint: 'sepia(0.6) brightness(1.2)' },
  predatorFang: { s: 'weapon_saw_sword', tint: 'hue-rotate(-30deg) saturate(1.4)' },
  warHammer: { s: 'weapon_big_hammer' },
  towerShield: { s: 'cw_shield' },
  stoneClub: { s: 'weapon_hammer', tint: 'grayscale(0.8) brightness(0.9)' },
  tectonicHammer: { s: 'weapon_big_hammer' },
  elemStaff: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(30deg) saturate(1.3)' },
  triOrb: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(160deg) saturate(1.6) brightness(1.15)' },
  hourglassStaff: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(160deg) saturate(1.2)' },
  aeonPendulum: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(200deg) saturate(1.8) brightness(1.2)' },
  guardSword: { s: 'weapon_knight_sword' },
  bastionBlade: { s: 'weapon_golden_sword' },
  steelGreatsword: { s: 'weapon_greatsword', great: true },
  mountainCleaver: { s: 'weapon_greatsword', great: true, tint: 'brightness(0.62) contrast(1.25) sepia(0.35) hue-rotate(-30deg) saturate(1.8)' },
  twoHandAxe: { s: 'weapon_axe' },
  bloodthirstAxe: { s: 'weapon_double_axe', tint: 'hue-rotate(-20deg) saturate(2) brightness(0.9)' },
  throwHatchet: { s: 'weapon_throwing_axe' },
  twinReturnAxe: { s: 'weapon_waraxe', tint: 'hue-rotate(20deg) saturate(1.3)' },
  skullStaff: { s: 'weapon_red_magic_staff', tint: 'grayscale(0.8) brightness(1.2)' },
  deadScepter: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(250deg) saturate(1.6)' },
  cursedDoll: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(220deg) saturate(1.4) brightness(0.8)' },
  doomTome: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(270deg) saturate(2) brightness(0.8)' },
  twinDaggers: { s: 'weapon_duel_sword' },
  nightPiercer: { s: 'weapon_knife', tint: 'hue-rotate(230deg) saturate(2) brightness(0.8)' },
  blowgun: { s: 'weapon_blowgun' },
  viperBlowgun: { s: 'weapon_blowgun', tint: 'hue-rotate(60deg) saturate(1.6)' },
  spiritBow: { s: 'weapon_bow', bow: true, tint: 'kl:hue-rotate(70deg) saturate(1.5) brightness(1.1)' },
  worldTreeBow: { s: 'weapon_bow_2', bow: true, tint: 'kl:hue-rotate(40deg) saturate(1.8) brightness(1.2)' },
  rangerBow: { s: 'weapon_bow', bow: true },
  galeLongbow: { s: 'weapon_bow_2', bow: true, tint: 'kl:hue-rotate(90deg) saturate(1.4)' },
  dragonSpear: { s: 'weapon_dragon_spear', spear: true },
  wyrmFang: { s: 'weapon_dragon_spear', spear: true, tint: 'saturate(1.6) brightness(1.15) hue-rotate(-8deg)' },
  dragonTome: { s: 'weapon_red_magic_staff', tint: 'saturate(1.5)' },
  elderHeartstone: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(-20deg) saturate(2) brightness(1.15)' },
  rustySword: { s: 'weapon_rusty_sword' },
  ironLongsword: { s: 'weapon_duel_sword' },
  bareHands: { s: 'cw_knuckle', fist: true, metal: '#e8b48a' }, // 맨손: 주먹을 살빛으로
  knightSword: { s: 'weapon_knight_sword' },
  heavySword: { s: 'weapon_anime_sword' },
  handAxe: { s: 'weapon_throwing_axe' },
  dualBlades: { s: 'weapon_duel_sword' },
  katana: { s: 'weapon_katana' },
  spear: { s: 'weapon_spear', spear: true }, // 두 손으로 쥐고 조준한 쪽으로 찌른다 (예전엔 한손 칼처럼 들렸다)
  doubleAxe: { s: 'weapon_double_axe' },
  mace: { s: 'weapon_mace' },
  longbow: { s: 'weapon_bow_2', bow: true },
  throwingAxe: { s: 'weapon_waraxe' },
  apprenticeWand: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(110deg) saturate(1.3)' },
  oldTome: { s: 'weapon_red_magic_staff', tint: 'saturate(0.6) brightness(0.9)' },
  mossStaff: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(-30deg) brightness(0.85)' },
  poisonStaff: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(40deg) saturate(1.6)' },
  archStaff: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(240deg) saturate(1.4) brightness(1.15)' },
  huntBow: { s: 'weapon_bow', bow: true },
  apprenticeStaff: { s: 'weapon_green_magic_staff' },
  dagger: { s: 'weapon_knife' },
  battleAxe: { s: 'weapon_axe' },
  tome: { s: 'weapon_red_magic_staff' },
  rotDagger: { s: 'weapon_knife', tint: 'hue-rotate(80deg) saturate(1.5)' },
  riftGreatsword: { s: 'weapon_lavish_sword', great: true },
  frostWand: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(110deg) saturate(1.4)' },
  // 대장간에서 만든 장비
  copperDagger: { s: 'weapon_knife', tint: 'sepia(1) saturate(2.6) hue-rotate(-14deg) brightness(0.95)' },
  copperSword: { s: 'weapon_regular_sword', tint: 'sepia(1) saturate(2.3) hue-rotate(-12deg)' },
  huntersBow: { s: 'weapon_bow', bow: true, tint: 'kl:sepia(0.5) brightness(0.88)' },
  ironSword: { s: 'weapon_knight_sword', tint: 'grayscale(0.5) brightness(1.08)' },
  ironWaraxe: { s: 'weapon_waraxe', tint: 'grayscale(0.7) brightness(1.05)' },
  silverRapier: { s: 'weapon_red_gem_sword', tint: 'grayscale(0.85) brightness(1.4)' },
  crystalStaff: { s: 'weapon_green_magic_staff', tint: 'hue-rotate(150deg) saturate(1.7) brightness(1.2)' },
  coralTrident: { s: 'weapon_spear', spear: true, tint: 'hue-rotate(-40deg) saturate(2.2) brightness(1.25)' },
  obsidianBlade: { s: 'weapon_greatsword', great: true, tint: 'brightness(0.42) saturate(0.6) hue-rotate(220deg) contrast(1.5)' },
  starTome: { s: 'weapon_red_magic_staff', tint: 'hue-rotate(200deg) saturate(1.8) brightness(1.3)' },
};

// 지역별 색조 (맵 전체에 적용)
export const ZONE_TINT = {
  cave: 'hue-rotate(55deg) saturate(0.75) brightness(0.95)',
  swamp: 'hue-rotate(35deg) saturate(0.9) brightness(0.8)',
  rift: 'hue-rotate(-25deg) saturate(1.5) brightness(0.9)',
  frost: 'hue-rotate(170deg) saturate(0.55) brightness(1.2)',
  grave: 'hue-rotate(225deg) saturate(0.45) brightness(0.75)',
  labyrinth: 'sepia(0.5) saturate(0.8) brightness(0.85)',
  palace: 'hue-rotate(150deg) saturate(1.3) brightness(1.1)',
  arena: 'sepia(0.35) saturate(0.7) brightness(1.6)', // 연습 실험장: 밝은 모래빛 돌바닥
  sky: 'grayscale(1) brightness(1.75) sepia(0.2) hue-rotate(170deg) saturate(1.8)', // 하늘 정원: 흰빛 도는 푸른 돌
  mirror: 'grayscale(0.9) brightness(1.55) contrast(1.1) sepia(0.15) hue-rotate(180deg)', // 거울 미궁: 푸른 은빛 돌
  clock: 'sepia(0.85) saturate(1.3) hue-rotate(-12deg) brightness(0.9)', // 태엽 시계탑: 구리 · 놋쇠
  library: 'hue-rotate(215deg) saturate(0.55) brightness(0.8)', // 별의 서고: 남보랏빛 돌
  summit: 'sepia(0.7) saturate(1.2) brightness(1.4)', // 빛의 정상: 금빛 흰 돌
};

// 보스마다 하나뿐인 대표 기술(sig · sim/rites.js)과 비틀거림(woozy)에 쓸 그림 줄 (2026-12-24)
for (const [id, row, pre] of [['climbChief', 'mawcall', 3], ['mossLord', 'throw', 4], ['bogHag', 'stir', 5], ['climbQueen', 'gulp', 2], ['climbRift', 'paw'], ['frostOgre', 'fort', 3], ['climbWitch', 'waltz', 2], ['wraithLord', 'toss', 4], ['engraveKing', 'giant', 4], ['stormHarpy', 'screech', 3], ['skyWhale', 'song', 2], ['lodestorm', 'pull'], ['shardQueen', 'lasers', 2], ['foreman', 'pearl', 3], ['archivist', 'hook', 1], ['starReader', 'glyph', 2], ['highPriest', 'guard', 2], ['lastKing', 'shades', 3]]) {
  const A = MONSTER_ART[id]; (A.as ||= {}).sig = row; A.as.woozy = A.as.dazed || 'hit'; if (A.beat && pre) A.beat.sig = pre; A.loop = [...(A.loop || ['dazed']), 'woozy']; A.loopFps ||= 8;
}

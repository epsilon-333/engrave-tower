// 보스의 흐름 (2026-12-24 사용자: 보스마다 개성) — 앞 기술이 나를 몰아넣은 자리에 뒤 기술이 이어지고(chain) · 큰 기술 뒤에는 숨을 고른다(rest = 눈에 보이는 빈틈)
// FLOW[own] = {
//   chain: { 앞 기술: [[뒤 기술, 확률 | [1·2·3단계 확률], { wait 초, when(w, e, p, mv, ph) }], …] },   위에서부터 하나만 · 한 번 이으면 every초 동안 다시 안 잇는다
//   rest:  { 기술: 초 | [1·2·3단계 초] | (w, e, p, mv, ph) → 초 }, row: { 기술: 그림 줄 }              줄이 없으면 'rest'
//   every: 이음 사이 (기본 5초) · 이음에 free: true 를 두면 그 사이와 상관없이 잇는다 (세 수를 잇는 보스) }
// 크게 비틀거리는 것(받는 피해 ×1.4)은 sim/rites.js woozy · 여기 rest 는 그냥 쉬는 것이다
import { DT } from './world.js';
import { reachOk } from '../data/bossreach.js';

const at = (v, ph) => (Array.isArray(v) ? v[Math.min(v.length - 1, ph)] : v);
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), GD = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / 0.62); // GD: 땅에서 잰 거리

const caged = (w, e, p) => (w.hornCages || []).some((c) => c.t > 0.5 && [e, p].every((q) => Math.hypot(q.x - c.x, (q.y - c.y) / 0.75) < c.r));
const objs = (w, k) => (w.k2Objs || []).filter((o) => o.kind === k && o.t > 0);

export const FLOW = {
  // 10 이끼 골렘: 느리고 큰 한 방 — 주먹은 땅에 박히고 · 벽을 들이받으면 천장이 무너지고 저도 못 일어난다 · 돌손에서 빠져나온 자리로 뛰어내린다 · 바위 물결의 틈으로 돌진해 온다
  golem: { every: 3.5, busy: (e) => !!e.gk?.next,
    chain: { ripple: [['charge', [0.45, 0.65, 0.85], { wait: 0.1, when: (w, e, p) => D(e, p) > 80 && w.bodyRay(e, Math.atan2(p.y - e.y, p.x - e.x), 200) > 120 }]], clap: [['jump', [0.4, 0.6, 0.8], { wait: 0 }]], punch: [['butt', [0.2, 0.35, 0.5], { wait: 0.05, when: (w, e, p) => D(e, p) < 66 }]] },
    rest: { punch: [0.75, 0.65, 0.55], jump: 0.75, charge: (w, e, p, mv) => (mv.crash ? 1.7 : mv.pushed ? 0 : 0.4), sig: 0.6 }, row: { punch: 'stuck', charge: (mv) => (mv.crash ? 'dazed' : null) } },
  // 15 늪 마녀: 땅을 빼앗는다 — 내 둘레를 늪으로 바꾸고 거기서 악어 · 덩굴로 묶고 줄기로 내려친다 · 물결로 떠밀어 낸 자리를 늪으로. 빗자루에서 마른 땅에 내리면 지팡이에 기대 숨을 고른다
  witch: { every: 3.2,
    chain: { swamp: [['croc', [0.7, 0.85, 1], { wait: 0.3 }]], bind: [['roots', [0, 0.7, 0.85], { wait: 0 }], ['spray', 0.7, { wait: 0, when: (w, e, p) => D(e, p) < 120 }]], wave: [['swamp', [0.6, 0.75, 0.9], { wait: 0.1, when: (w, e, p) => !w.bogUnder(p) }]] },
    rest: { broom: 1.4, ring: 0.8 } },
  // 20 슬라임 왕: 통통 튀며 덮친다 — 하늘 공이 튀는 사이 저도 뛰어들고 · 땅에서 솟자마자 곁을 휩쓴다 · 큰 뛰기와 터진 뒤에는 철퍼덕 퍼져 다시 뭉친다
  slime: { every: 2.8,
    chain: { rain: [['bounce', [0.45, 0.6, 0.6], { wait: 0.15 }]], sink: [['lash', [0.6, 0.75, 0.9], { wait: 0, when: (w, e, p) => D(e, p) < 112 && Math.atan2(Math.abs(p.y - e.y) / 0.62, Math.abs(p.x - e.x)) < 1.15 }]], ball: [['bounce', [0.3, 0.45, 0.5], { wait: 0.1, when: (w, e, p) => D(e, p) > 60 }]] },
    rest: { bounce: [1.45, 1.3, 1.2], puff: [1.1, 1, 0.9], big: 0.5 }, up: ['rise', 3, 8] },
  // 25 용암 거북: 밀고 오는 벽 — 발밑에 돌을 세우고 굴러온다(돌에 처박으면 뒤집힌다) · 들이받아 쭉 밀어내고 그대로 굴러 쫓는다 · 헛디딘 발은 균열로 쫓는다 · 터뜨려 밀어낸 자리에 화산탄
  turtle: { every: 2.4,
    chain: { rocks: [['charge', [0.7, 0.85, 1], { wait: 0.12 }]], bash: [['charge', [0.5, 0.65, 0.8], { wait: 0.15, when: (w, e, p) => D(e, p) > 90 }]], slam: [['crawl', [0.45, 0.6, 0.75], { wait: 0, when: (w, e, p) => D(e, p) > 58 }]], erupt: [['bombs', [0.6, 0.75, 0.9], { wait: 0.05 }]] },
    rest: { shell: [1.2, 1.1, 1], heat: [1.4, 1.3, 1.2], breath: 0.6, charge: 0.45 }, row: { shell: 'dizzy', charge: 'dizzy' } },
  // 30 뿔 기사: 쉬지 않고 들이받는 황소 — 불 고리로 가두고 뛰어들어 불벽에 처박는다 · 내리꽂자마자 둘레를 벤다 · 주먹 넷 뒤에 뿔 · 날려 보내면 돌며 쫓아가 검기. 헛친 뿔은 땅에 박혀 끙끙 뽑는다
  horn: { every: 2,
    chain: { cage: [['leap', 1, { wait: 0, when: (w, e, p) => D(e, p) > 74 }], ['butt', 1, { wait: 0.05 }]],
      leap: [['butt', 1, { wait: 0.05, free: true, when: (w, e, p) => caged(w, e, p) && D(e, p) < 86 }], ['spin', [0.55, 0.7, 0.85], { wait: 0, when: (w, e, p) => D(e, p) < 70 }]],
      rush: [['butt', [0.45, 0.6, 0.75], { wait: 0, when: (w, e, p) => D(e, p) < 86 }]],
      butt: [['dash', [0.65, 0.8, 0.95], { wait: 0.1, free: true, when: (w, e, p, mv) => mv.won && D(e, p) < 172 }], ['slash', 0.8, { wait: 0.1, free: true, when: (w, e, p, mv) => mv.won }]],
      dash: [['slash', [0.4, 0.55, 0.7], { wait: 0, free: true, when: (w, e, p) => D(e, p) > 66 }]] },
    rest: { butt: (w, e, p, mv, ph) => (mv.stuck ? [1.15, 1.05, 0.95][ph] : 0), flare: [0.8, 0.7, 0.6], spin: (w, e, p, mv) => (mv.from ? 0 : 0.4) }, row: { butt: 'stuck', spin: 'dizzy' } },
  // 35 서리 눈사람: 던지고 미끄러진다 — 엉덩방아로 바닥을 얼리고 그 위를 쌩 미끄러져 온다 · 눈보라로 밀어낸 자리에 눈덩이 · 배로 튕겨 낸 뒤 눈덩이를 굴리고 저도 뒤따라 미끄러진다
  //    벽 · 기둥에 처박히면 와르르 무너진다(sim/snowman.js crumble) — 이 보스에게서 가장 큰 빈틈은 얼음 위에서 스스로 만든다
  snow: { every: 2.2,
    chain: { slam: [['slide', [0.6, 0.75, 0.9], { wait: 0.05, when: (w, e, p) => D(e, p) > 62 }]], breath: [['throw', [0.7, 0.85, 1], { wait: 0, when: (w, e, p) => D(e, p) > 70 }]], butt: [['roll', [0.5, 0.65, 0.8], { wait: 0.05, when: (w, e, p, mv) => mv.won }]],
      roll: [['slide', [0, 0.5, 0.7], { wait: 0.2, free: true, when: (w, e, p) => D(e, p) > 80 }]], hole: [['fan', [0, 0.7, 0.9], { wait: 0 }]] },
    rest: { domino: [0.9, 0.8, 0.7], fort: [1.1, 1, 0.9] } },
  // 40 얼음 여왕: 멀리서 손짓 하나로 부린다 — 밀쳐 낸 자리에 창 · 밀치지 못하면 꽃잎이 되어 물러나 곧바로 창 · 맞물리는 벽을 빠져나온 자리에도 창. 왈츠를 추고 나면 깊이 인사한다(sim/queen.js bow)
  queen: { every: 2.4,
    chain: { wall: [['lance', [0.5, 0.7, 0.9], { wait: 0.05, free: true, when: (w, e, p, mv) => mv.won }], ['blink', [0.7, 0.85, 1], { wait: 0, free: true, when: (w, e, p) => D(e, p) < 92 }]], blink: [['lance', [0.7, 0.85, 1], { wait: 0, free: true }]], crush: [['lance', [0.5, 0.65, 0.8], { wait: 0.05 }]], spikes: [['chunk', [0.3, 0.45, 0.6], { wait: 0.05, when: (w, e, p) => D(e, p) > 74 }]] },
    rest: { ring: [0.95, 0.85, 0.75] }, row: { ring: ['rest', 7, null] } },
  // 45 시체골렘: 붙잡고 끈다 — 후려쳐 밀고 올려쳐 띄운 뒤 떨어질 자리를 내리찍는다 · 던진 시체와 독안개에 정신이 팔린 사이 그 속에서 팔이 튀어나온다
  //    잡히면 치켜들려 곁의 독 웅덩이에 던져진다 · 헛친 팔은 벽에 박히고 · 헛디디면 엎어지고 · 몸을 터뜨리면 살이 기어 돌아올 때까지 텅 비어 있다 (sim/corpse.js 가 제 손으로 만드는 빈틈)
  corpse: { every: 2.4, busy: (e) => !!e.cgDown,
    chain: { hook: [['upper', [0.45, 0.6, 0.75], { wait: 0, free: true, when: (w, e, p) => D(e, p) < 56 }]], upper: [['slam', [0.65, 0.8, 0.95], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], toss: [['grab', [0.5, 0.65, 0.8], { wait: 0.05 }]], breath: [['grab', [0.6, 0.75, 0.9], { wait: 0.15 }]] },
    rest: { slam: [0.6, 0.5, 0.4], hold: 0.35 } },
  // 50 사령술사: 부하 뒤에 숨어 부린다 — 해골 벽을 세우고 사슬로 잇는다 · 무덤 손에 붙잡히면 부하가 차례로 뛰어들고(부하가 없으면 뼈 창) · 밀쳐 낸 자리에도 손이 솟는다 · 망령을 풀고 그 사이로 뼈 창
  //    부하를 다 잃으면 지팡이 불이 꺼지고 주저앉는다 (sim/necro.js broken)
  necro: { every: 2, busy: (e) => !!e.nmBreak,
    chain: { hands: [['order', 1, { wait: 0, free: true, when: (w, e, p, mv) => mv.won && w.k2Minions(e).length }], ['lance', 1, { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], raise: [['chain', [0, 0.85, 1], { wait: 0.15, free: true, when: (w, e) => !(e.nmChainT > 0) && w.k2Minions(e).length > 1 }]],
      swipe: [['hands', [0.5, 0.65, 0.8], { wait: 0.1, when: (w, e, p, mv) => mv.won }]], wraith: [['lance', [0.45, 0.6, 0.75], { wait: 0.05 }]], boom: [['lance', [0, 0.35, 0.5], { wait: 0, when: (w, e, p) => D(e, p) > 74 }]] },
    rest: { boom: [0.75, 0.6, 0.5], giant: 0.5 } },
  // 55 폭풍 새: 스치고 간다 — 돌풍으로 날려 보낸 쪽으로 쏜살같이 쫓아가 스치고 · 벼락에 굳은 나를 하늘에서 덮친다 · 회오리를 풀고 그 둘레를 감아 돌며 깃을 쏘다 스쳐 지나간다. 스친 끝에는 발톱으로 미끄러져 내려앉아 숨을 고른다
  storm: { every: 2.2,
    chain: { gust: [['dash', [0.7, 0.85, 1], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], screech: [['dive', 1, { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], twister: [['circle', [0.5, 0.7, 0.85], { wait: 0 }]], circle: [['dash', [0.5, 0.7, 0.85], { wait: 0 }]],
      vanish: [['dive', [0, 0.45, 0.65], { wait: 0.05 }]], snatch: [['carpet', [0.4, 0.6, 0.8], { wait: 0 }]] },
    rest: { dash: [0.95, 1.1, 1.25], eye: 2 }, row: { dash: ['rest', 11, [3, 7], true], eye: ['dazed', 7] } },
  // 60 하늘 고래: 가운데를 차지하고 밖으로 밀어낸다 — 이마로 밀어 가장자리에 떨구고 그 끝에서 물줄기 · 꼬리로 쳐낸 자리까지 물기둥이 줄지어 쫓는다 · 강물에 실려 가는 나를 밀고 온다 · 무너진 구멍 쪽으로 물줄기 · 물마루로 쓸어 모아 꼬리로 쳐낸다
  //    밀고 가다 헛치면 숨을 고르고 · 배로 떨어지면 한참 파닥인다 (sim/whale.js belly)
  whale: { every: 2.4,
    chain: { push: [['spout', [0.6, 0.8, 1], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], tail: [['fount', [0.5, 0.65, 0.8], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], band: [['push', [0.55, 0.7, 0.85], { wait: 0.1 }]],
      collapse: [['spout', [0, 0.75, 0.9], { wait: 0.05 }]], calves: [['band', [0.35, 0.5, 0.65], { wait: 0.1 }]], tide: [['tail', 1, { wait: 0, free: true, when: (w, e, p) => D(e, p) < 78 }]], belly: [['tail', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => D(e, p) < 78 }]] },
    rest: { push: (w, e, p, mv, ph) => (mv.won ? 0 : [1, 0.9, 0.8][ph]), spout: 0.4, tide: 0.7 } },
  // 65 공장관리자: 두 수를 이어 둔다 — 압착기로 벽에서 몰아내고 주먹 · 가시로 줄을 비우고 그 줄에 주먹 · 셔터를 내리고 문에 미사일 · 기름으로 밀어 넣고 레이저
  factory: { every: 2.4,
    chain: { press: [['rocket', 0.85, { wait: 0.25 }]], spikes: [['rocket', [0.8, 0.9, 1], { wait: 0 }]], shutter: [['missiles', 1, { wait: 0.1 }]],
      punch: [['lasers', 1, { wait: 0.05, when: (w, e, p) => objs(w, 'fmOil').some((o) => !o.lit && D(o, p) < o.r + 14) }]], oil: [['lasers', [0.55, 0.75, 0.9], { wait: 0.35, when: (w, e, p) => objs(w, 'fmOil').some((o) => !o.lit && D(o, p) < o.r) }]] },
    rest: { overload: 2.4, rocket: (w, e, p, mv) => (mv.from ? 0.85 : 0), missiles: (w, e, p, mv) => (mv.from ? 0.7 : 0) } },
  // 70 뇌철 군주: 밀고 당긴다 — 척력으로 벽에 처박고 그 벽으로 제 몸을 날린다 · 끌어당겨 지지고 다시 밀어낸다 · 떠 있는 고철 쪽으로 밀어 넣는다 · 피뢰침 밖으로 나가면 도로 끌어오고 · 두 자석 사이에 묶어 둔 채 전자기포
  //    손바닥 · 척력 · 인력이 빗나가면 숨을 고르고 · 전자기포 뒤엔 축 늘어지고 · 벽에 들러붙으면 한참 못 떨어진다 (sim/magnet.js over · sling)
  lode: { every: 2.4,
    chain: { push: [['sling', [0.65, 0.8, 0.95], { wait: 0.1, free: true, when: (w, e, p, mv) => mv.won && D(e, p) > 60 }]], pull: [['push', [0.55, 0.7, 0.85], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], clap: [['pull', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p, mv) => mv.won && D(e, p) > 60 }]],
      shards: [['push', [0.6, 0.75, 0.9], { wait: 0, when: (w, e, p) => D(e, p) < 90 }], ['sling', [0, 0.35, 0.5], { wait: 0.05 }]], rods: [['pull', [0.35, 0.5, 0.65], { wait: 0.5, when: (w, e, p) => D(e, p) > 60 }], ['push', 0.7, { wait: 0.4 }]], poles: [['rail', [0.5, 0.65, 0.8], { wait: 0.25 }], ['clap', 0.6, { wait: 0.2 }]] },
    rest: { palm: (w, e, p, mv, ph) => (mv.won ? 0 : [0.6, 0.5, 0.42][ph]), push: (w, e, p, mv, ph) => (mv.won ? 0 : [0.55, 0.48, 0.4][ph]), pull: (w, e, p, mv, ph) => (mv.won ? 0 : [0.7, 0.6, 0.5][ph]), clap: 0.35 } },
  // 75 해룡: 물 밑의 긴 몸 — 내 발밑에서 솟자마자 덥석 문다 · 물면 꼬리로 훑고 · 헛치면 도로 물속으로 · 꼬리로 쳐낸 쪽으로 물살을 가르며 쫓는다 · 지나간 자리에서 돌아 꼬리로 훑는다 · 물줄기를 피해 파고들면 문다
  //    솟은 뒤에는 물 위에 떠서 숨을 고르고 · 여의주가 깨지면 비틀거리고 · 하늘에서 처박히면 한참 어질어질하다 (sim/seadragon.js stagger)
  drg: { every: 2.2,
    chain: { dive: [['bite', [0.55, 0.7, 0.85], { wait: 0, free: true, when: (w, e, p) => D(e, p) < 92 }]], bite: [['whip', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p, mv) => mv.won && D(e, p) < 84 }], ['dive', [0.35, 0.5, 0.65], { wait: 0, when: (w, e, p, mv) => !mv.won && D(e, p) > 92 }]],
      whip: [['surge', [0.6, 0.75, 0.9], { wait: 0, free: true, when: (w, e, p, mv) => mv.won && D(e, p) > 66 }]], tail: [['surge', [0.5, 0.65, 0.8], { wait: 0.05, when: (w, e, p) => D(e, p) > 66 }]], surge: [['whip', 0.6, { wait: 0, when: (w, e, p) => D(e, p) < 78 }], ['tail', [0.35, 0.5, 0.65], { wait: 0, when: (w, e, p) => D(e, p) > 90 }]],
      breath: [['bite', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p) => D(e, p) < 84 }]], whirl: [['bite', 1, { wait: 0, free: true, when: (w, e, p, mv) => mv.won && D(e, p) < 92 }]] },
    rest: { dive: [1.3, 1.15, 1], bite: (w, e, p, mv) => (mv.won ? 0 : 0.45), surge: 0.5, breath: 0.4, pearl: 0.6, whirl: 1.4 } },
  // 80 바다의 왕: 쓸어 날려 보내고 창을 던진다 → 맨손으로 창을 찾으러 온다 · 물로 묶고 솟아 내려찍는다
  sea: { every: 2.2, busy: (e) => !!e.bare,
    chain: { sweep: [['javelin', [0.55, 0.7, 0.85], { wait: 0, free: true, when: (w, e, p, mv) => mv.won && D(e, p) > 84 }], ['thrust', [0.3, 0.45, 0.6], { wait: 0, when: (w, e, p, mv) => !mv.won && D(e, p) < 124 }]], thrust: [['sweep', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => D(e, p) < 74 }]],
      geyser: [['slam', [0.6, 0.75, 0.9], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }], ['thrust', [0.35, 0.5, 0.6], { wait: 0, when: (w, e, p) => D(e, p) < 118 }]], slam: [['geyser', [0.3, 0.45, 0.6], { wait: 0, when: (w, e, p) => D(e, p) > 70 }]],
      tide: [['sweep', [0.7, 0.8, 0.9], { wait: 0, free: true, when: (w, e, p) => D(e, p) < 88 }], ['thrust', [0.6, 0.75, 0.9], { wait: 0, free: true, when: (w, e, p) => D(e, p) < 126 }]], part: [['thrust', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => D(e, p) < 126 }]], fetch: [['thrust', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => D(e, p) < 126 }], ['geyser', [0.3, 0.45, 0.6], { wait: 0, when: (w, e, p) => D(e, p) >= 126 }]] },
    rest: { thrust: 0.4, sweep: (w, e, p, mv) => (mv.won ? 0 : 0.45), part: 0.5, tide: 0.5, geyser: 0.4, ship: 1.3, flood: 0.8 } },
  // 85 전갈 채찍꾼: 채찍 끝 거리에 세워 두고 때린다 — 감아 끌어와 차서 도로 끝 거리로 날리고 거기에 내려친다 · 회오리가 풀리면 곁의 나는 차고 밖의 나는 후려친다 · 솟구쳐 띄운 자리에 내려치고 헛치면 땅속으로 꼬리 · 침을 털어 세워 두고 그 옆으로 날아 돈다
  //    내려친 채찍이 박히면 두 손으로 당기고(sim/whipper.js stuck) · 헛던진 채찍은 되감고 · 돌고 나면 숨을 고른다
  whp: { every: 2.2,
    chain: { hook: [['kick', 1, { wait: 0, free: true, when: (w, e, p, mv) => mv.won }]], kick: [['crack', [0.75, 0.9, 1], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }], ['lash', [0.45, 0.6, 0.75], { wait: 0, when: (w, e, p) => GD(e, p) > 48 && GD(e, p) < 138 }]],
      whirl: [['kick', [0.6, 0.75, 0.9], { wait: 0, free: true, when: (w, e, p) => GD(e, p) < 50 }], ['lash', [0.65, 0.8, 0.95], { wait: 0, free: true, when: (w, e, p) => GD(e, p) >= 50 && GD(e, p) < 138 }]], lash: [['crack', [0.35, 0.5, 0.65], { wait: 0, when: (w, e, p) => GD(e, p) > 104 }], ['hook', [0.25, 0.4, 0.5], { wait: 0, when: (w, e, p) => GD(e, p) > 128 }]],
      burrow: [['crack', [0.55, 0.7, 0.85], { wait: 0, free: true, when: (w, e, p, mv) => mv.won && GD(e, p) > 58 }], ['tail', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p, mv) => !mv.won && GD(e, p) > 46 }]], fan: [['swing', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p) => GD(e, p) > 58 }]],
      swing: [['kick', [0.6, 0.75, 0.9], { wait: 0, free: true, when: (w, e, p) => GD(e, p) < 50 }], ['lash', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => GD(e, p) < 138 }]], tail: [['hook', [0.45, 0.6, 0.75], { wait: 0, when: (w, e, p) => GD(e, p) > 76 && GD(e, p) < 198 }]] },
    rest: { swing: [0.8, 0.7, 0.6], whirl: 0.55, tail: 0.4, fan: 0.35, lash: 0.3, kick: (w, e, p, mv) => (mv.won ? 0 : 0.3) } },
  // 90 파라오: 제 손은 까딱하지 않는다 — 날개로 밀어낸 자리에 도리깨 · 관에 가뒀다 뱉은 자리에 오벨리스크 · 미라를 부르고 저주를 건다(저주를 미라 곁에서 버리면 같이 터진다) · 피라미드로 흩어 놓고 글자를 쓴다
  //    큰 부름(배 · 피라미드 · 오벨리스크) 뒤에는 왕좌에 앉아 턱을 괸다 — 느긋한 것이 이 왕의 빈틈이다 · 가면의 빛을 다 쏟으면 주저앉는다 (sim/pharaoh.js dazed)
  pha: { every: 2.2,
    chain: { wing: [['flail', [0.65, 0.8, 0.95], { wait: 0, free: true, when: (w, e, p, mv) => mv.won && GD(e, p) > 46 && GD(e, p) < 170 }], ['glyph', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => GD(e, p) > 90 }]], coffin: [['obel', [0.9, 1, 1], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }], ['pyra', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p, mv) => !mv.won }]],
      flail: [['wing', [0.55, 0.7, 0.85], { wait: 0, when: (w, e, p) => GD(e, p) < 66 }]], mummy: [['curse', [0.55, 0.75, 0.9], { wait: 0.05 }]], ray: [['glyph', [0.35, 0.5, 0.65], { wait: 0.05 }]], glyph: [['flail', [0.3, 0.45, 0.6], { wait: 0, when: (w, e, p) => GD(e, p) < 160 }]], curse: [['flail', [0.4, 0.55, 0.7], { wait: 0, when: (w, e, p) => GD(e, p) < 160 }], ['pyra', [0.3, 0.45, 0.6], { wait: 0 }]] },
    rest: { boat: [2, 1.8, 1.6], obel: [1.15, 1, 0.9], pyra: [1, 0.9, 0.8], flail: 0.3 }, row: { boat: ['rest', 3], obel: ['rest', 3], pyra: ['rest', 3], flail: ['idle', 4] } },
  // 95 달의 기사: 자루로 밀어낸 자리를 벤다 · 금을 피해 달아난 자리로 뛰어든다 · 맨손으로 도끼를 받자마자 내려찍는다 · 반달이 꺼지는 사이 뛰어오른다
  //    도끼가 땅에 박히면 한참 뽑는다 (sim/moon.js pluck) · 어둠 속에서 다 베고 나면 도끼를 짚고 숨을 고른다
  moon: { every: 2.4,
    chain: { haft: [['cleave', [0.8, 0.9, 1], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }], ['chop', [0.4, 0.5, 0.6], { wait: 0.05 }]], cleave: [['cut', [0.3, 0.4, 0.5], { wait: 0, when: (w, e, p) => GD(e, p) > 96 }], ['haft', [0.6, 0.75, 0.9], { wait: 0, when: (w, e, p) => GD(e, p) < 50 }]], cut: [['leap', [0.45, 0.6, 0.75], { wait: 0, when: (w, e, p) => GD(e, p) > 70 }], ['cleave', [0.45, 0.55, 0.65], { wait: 0, when: (w, e, p) => GD(e, p) <= 104 }]],
      throw: [['chop', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p) => GD(e, p) < 180 }]], judge: [['leap', [0.5, 0.65, 0.8], { wait: 0 }]], guard: [['cut', [0.4, 0.5, 0.6], { wait: 0, when: (w, e, p, mv) => mv.ct == null }]] },
    rest: { night: [1.2, 1.1, 1], judge: 0.5, cleave: 0.25, cut: 0.3 }, row: { night: ['rest', 7], judge: ['rest', 7] } },  // 100 일식의 왕: 서두르지 않는다 — 밀쳐 낸 자리를 벤다 · 불길을 남긴 뒤 칼을 꽂아 함께 터뜨린다 · 다리가 무너지는 사이 해를 타고 곁에 와 있다 · 꿰뚫고 지나가면 돌아서며 벤다
  //     해를 부린 뒤에는 칼에 기대 숨을 고른다 · 검은 해를 떨구면 해를 잃고 무릎을 꿇는다 (sim/eclipse.js dazed)
  ecl: { every: 2.2,
    chain: { pulse: [['slash', [0.8, 0.9, 1], { wait: 0, free: true, when: (w, e, p, mv) => mv.won }], ['plunge', [0.4, 0.5, 0.6], { wait: 0 }]], slash: [['plunge', [0.35, 0.45, 0.3], { wait: 0, when: (w, e, p, mv) => mv.i < 3 && GD(e, p) < 130 }]],
      arch: [['step', [0.4, 0.5, 0.6], { wait: 0, when: (w, e, p) => GD(e, p) > 105 }], ['slash', 0.6, { wait: 0, when: (w, e, p) => GD(e, p) < 112 }]], twins: [['thrust', [0, 0.65, 0.8], { wait: 0, when: (w, e, p) => GD(e, p) > 60 && GD(e, p) < 200 }], ['step', 0.4, { wait: 0, when: (w, e, p) => GD(e, p) > 120 }]],
      thrust: [['slash', [0.5, 0.65, 0.8], { wait: 0, when: (w, e, p) => GD(e, p) < 116 }]], crown: [['step', [0.4, 0.5, 0.6], { wait: 0, when: (w, e, p) => GD(e, p) > 116 }]], shades: [['slash', 1, { wait: 0.1, when: (w, e, p) => GD(e, p) < 120 }], ['thrust', 1, { wait: 0.1, when: (w, e, p) => GD(e, p) < 210 }]], dawn: [['thrust', 0.7, { wait: 0, when: (w, e, p) => GD(e, p) > 60 }]] },
    rest: { plunge: [0.95, 0.8, 0.65], flare: [1.3, 1.2, 1.1], eclipse: [1.35, 1.2, 1.1], crown: 0.45, slash: 0.2 } },
};

const REST = {
  start(w, e, p, mv) { mv.t = e.kRest || 1; e.jumpH = 0; mv.row = e.kRestRow; if (mv.row) { const [r, f, l, inn] = [].concat(mv.row); mv.show = r; mv.showAt = w.t; mv.showFps = f || 8; mv.showLoop = l === undefined ? 'all' : l; mv.showIn = inn; /* inn: 되풀이 앞의 장면을 먼저 보여 준다 */ } w.emit({ t: 'bossRest', own: e.def.ownKit, id: e.id, x: e.x, y: e.y, dur: mv.t }); return 0; },
  tick(w, e, p, mv) { const U = FLOW[e.def.ownKit]?.up; if (U && !mv.row && !mv.upd && mv.t < 0.28) { mv.upd = true; mv.show = U[0]; mv.showAt = w.t - U[1] / U[2]; mv.showFps = U[2]; mv.showLoop = null; } // up: [줄, 몇째 장면부터, 빠르기] = 쉬다가 몸을 일으키는 그림
    if (mv.t <= 0) e.mvCd = Math.min(e.mvCd ?? 0, 0.15); }, // 쉬고 나면 곧바로 다시 움직인다
};

// 기술이 제 손으로 끝났을 때만 (기절 · 빙결로 끊긴 것은 잇지 않는다)
function flowEnd(w, e, p, mv, n, F) {
  const ph = Math.min(2, e.bphase || 0), k = mv.k, row = F.row?.[k]; if (k === 'rest' || k === 'woozy' || k === 'dazed' || F.busy?.(e)) return; // busy: 옛 코드가 제 손으로 이어 갈 때
  const late = w.t - (e.flowAt ?? -99) > (F.every ?? 5); if (!p.down) for (const [to, q, o = {}] of F.chain?.[k] || []) {
    if (!late && !o.free) continue; if (o.when && !o.when(w, e, p, mv, ph)) continue; if (!w.rng.chance(at(q, ph))) continue;
    e.flowAt = w.t; e.k2Next = { k: to, at: w.t + (o.wait ?? 0.1), till: w.t + (o.wait ?? 0.1) + 1.4, from: k }; return;
  }
  const r = F.rest?.[k], t = typeof r === 'function' ? r(w, e, p, mv, ph) : r != null ? at(r, ph) : 0;
  if (t > 0) { e.kRest = t; e.kRestRow = (typeof row === 'function' ? row(mv) : row) || null; const dir = e.dir; w.k2Start(e, p, n, 'rest'); if (e.kRestRow === 'stuck') e.dir = dir; } // 박힌 채로는 돌아보지 못한다
}

export function installFlow(W) {
  for (const [n, K] of Object.entries(W.k2Kits)) {
    const F = FLOW[n]; (K.extra ||= {}).rest ||= REST; const pick = W[n + 'Pick'], tick0 = W[n + 'Tick'];
    const tick = W[n + 'Tick'] = function (e, p, mv, ...a) { if (e.gt?.hop) { e.gt.hop = 0; e.jumpH = 0; } return tick0.call(this, e, p, mv, ...a); }; // 통통 튀며 걷다 기술을 시작하면 땅에 내려선 채로
    if (!F) continue;
    W[n + 'Pick'] = function (e, p, dist) { const q = e.k2Next; // 이어질 기술이 있으면 그것부터
      if (q) { if (this.t < q.at) return false; e.k2Next = null; if (this.t <= q.till && !(e.windT > 0) && !p.down && reachOk(n, q.k, dist) && this[n + 'Start'](e, p, q.k)) { if (e.mv) e.mv.from = q.from; return true; } }
      return pick.call(this, e, p, dist); };
    W[n + 'Tick'] = function (e, p, mv, ...a) { const r = tick.call(this, e, p, mv, ...a); if (!e.mv && !e.dead && !e.isHalf) flowEnd(this, e, p, mv, n, F); return r; };
  }
}

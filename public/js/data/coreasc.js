// 핵 단계 능력 (2026-12-05 · 사용자): 같은 핵 · 같은 단계 둘을 작업대에서 합치면 한 단계 위 하나 (최대 5)
// - 1단계 = 각인 그대로. 2 · 3 · 4 · 5단계마다 「눈에 보이는」 능력이 하나씩 열린다 — 수치만 오르는 단계는 없다
// - 힘은 단계마다 기하급수로: 단계 몫 STEP(단위 = 기준 초당 피해) × 등급 배율 GR. 5단계(각성)는 아래 단계 능력도 커진다(AW)
// - 같은 등급 · 같은 단계면 몫이 같다: 능력마다 「얼마나 자주 · 몇 명에게」를 어림해(RATE · T) 위력을 거꾸로 정한다
// - 핵마다 컨셉: 테마(이름 · 태그 · 스킬 속성) + 떨구는 몬스터의 특성 · 탄 + 각인 스킬(3단계는 그 스킬에 붙는다)
// - 같은 테마끼리는 단계 넷 중 둘까지만 겹치게 고른다 (「얘랑 얘는 다를 게 없는데」 금지 · tools/tests/coreasc.mjs)
// 다음 단계 능력은 보여 주지 않는다 (ui: 열린 것만)
import { ENGRAVINGS } from './engravings.js';
import { ENGRAVING_SKILLS, SKILLS } from './skills.js';
import { MONSTERS } from './monsters.js';
import { CORE_FROM } from './cores.js';
import { STAGES } from './skillstage.js';

export const STEP = [0, 0, 0.2, 0.45, 1.0, 2.4];
export const GR = [0, 0.75, 0.9, 1, 1.15, 1.3];
export const REF = 1.6; // 기준 초당 피해 = 공격력 × 1.6
export const AW = 1.6;  // 5단계(각성): 2~4단계 능력의 위력 · 수 ×1.6

// ── 테마: 이름 · 탄 겉모습 · 색 · 상태이상 · 피해 종류 ──
export const THEMES = {
  fire: { bit: '불덩이', noun: '불꽃', skin: 'comet', pal: 'fire', st: 'burn', type: 'mag' },
  lava: { bit: '용암 덩이', noun: '용암', skin: 'rock', pal: 'lava', st: 'burn', type: 'mag' },
  ice: { bit: '얼음 조각', noun: '서리', skin: 'shard', pal: 'ice', st: 'chill', type: 'mag' },
  water: { bit: '물덩이', noun: '물', skin: 'glob', pal: 'water', st: 'chill', type: 'mag' },
  poison: { bit: '독 방울', noun: '독', skin: 'seed', pal: 'poison', st: 'poison', type: 'mag' },
  slime: { bit: '점액 덩이', noun: '점액', skin: 'glob', pal: 'slime', st: 'slow', type: 'phys' },
  shadow: { bit: '그림자 칼', noun: '그림자', skin: 'knife', pal: 'shadow', st: 'weak', type: 'mag' },
  curse: { bit: '원혼', noun: '원혼', skin: 'wisp', pal: 'curse', st: 'curse', type: 'mag' },
  holy: { bit: '빛살', noun: '빛', skin: 'arrow', pal: 'holy', st: null, type: 'mag' },
  earth: { bit: '바위', noun: '바위', skin: 'rock', pal: 'earth', st: null, type: 'phys' },
  wind: { bit: '바람 칼날', noun: '바람', skin: 'feather', pal: 'wind', st: null, type: 'phys' },
  blood: { bit: '핏방울', noun: '피', skin: 'spine', pal: 'blood', st: 'bleed', type: 'phys' },
  bolt: { bit: '벼락', noun: '번개', skin: 'shard', pal: 'bolt', st: 'shock', type: 'mag' },
  glass: { bit: '유리 조각', noun: '유리', skin: 'shard', pal: 'glass', st: 'bleed', type: 'phys' },
  steam: { bit: '증기 덩이', noun: '증기', skin: 'glob', pal: 'steam', st: 'burn', type: 'mag' },
  gold: { bit: '금화', noun: '황금', skin: 'shard', pal: 'gold', st: null, type: 'phys' },
  ink: { bit: '먹물 방울', noun: '먹물', skin: 'knife', pal: 'ink', st: 'curse', type: 'mag' },
  bone: { bit: '뼈 조각', noun: '뼈', skin: 'bone', pal: 'bone', st: 'bleed', type: 'phys' },
  petal: { bit: '꽃잎', noun: '꽃잎', skin: 'thorn', pal: 'petal', st: 'poison', type: 'mag' },
  sand: { bit: '모래 덩이', noun: '모래', skin: 'rock', pal: 'sand', st: 'slow', type: 'phys' },
  metal: { bit: '칼날', noun: '강철', skin: 'knife', pal: 'metal', st: 'bleed', type: 'phys' },
  beast: { bit: '발톱 자국', noun: '야성', skin: 'spine', pal: 'earth', st: 'bleed', type: 'phys' },
};
const NAME_TH = [
  [/용암|마그마|화산|녹아/, 'lava'], [/번개|천둥|벼락|전격|폭풍|뇌/, 'bolt'], [/서리|얼음|빙|눈보라|설원|냉기|겨울|한기|백마/, 'ice'],
  [/불|화염|불꽃|불씨|화룡|태양|작열|끓|그을|재/, 'fire'], [/독|역병|포자|버섯|썩|맹독|전염/, 'poison'], [/점액|슬라임|젤|끈적/, 'slime'],
  [/바다|파도|물결|물|해파리|조수|심해|산호|거품|가라앉|숨결|늪/, 'water'], [/피|혈|흡혈|출혈|굶주|송곳니|이빨/, 'blood'],
  [/뼈|해골|사령|망자|시체|무덤|납골/, 'bone'], [/먹물|잉크|기록|글|책|언령|이름|문장/, 'ink'], [/저주|원한|망령|혼|영혼|유령|넋|원혼|명부/, 'curse'],
  [/그림자|암흑|어둠|밤|은신|그늘/, 'shadow'], [/거울|유리|수정|비추/, 'glass'], [/증기|톱니|태엽|시계/, 'steam'], [/금화|황금|탐욕|돈|보물|왕관/, 'gold'],
  [/빛|신성|축복|별|천상|광휘|은총|하늘/, 'holy'], [/꽃|덩굴|나무|숲|잎|가시|씨앗|뿌리/, 'petal'], [/모래|사막|전갈/, 'sand'],
  [/바람|깃|날개|구름|회오리|질풍|솜털/, 'wind'], [/돌|바위|대지|흙|골렘|땅|지축|거인/, 'earth'], [/쇠|강철|칼|검|방패|철|창|도끼|망치|화살|시위/, 'metal'],
];
const TAG_TH = { poison: 'poison', bleed: 'blood', slime: 'slime', wind: 'wind', drain: 'blood', fire: 'fire', ice: 'ice', curse: 'curse', shadow: 'shadow', undying: 'bone', giant: 'earth', brawl: 'beast', reflect: 'glass', light: 'holy' };
const ELEM_TH = { fire: 'fire', ice: 'ice', lightning: 'bolt', poison: 'poison', dark: 'shadow', light: 'holy', wind: 'wind', earth: 'earth', water: 'water', blood: 'blood' };

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const skillOf = (eid) => { const s = ENGRAVING_SKILLS[eid]; return !s ? null : typeof s === 'string' ? s : Object.values(s)[0]; };
export function themeOf(eid) {
  const E = ENGRAVINGS[eid]; if (!E) return 'beast';
  for (const [re, th] of NAME_TH) if (re.test(E.name)) return th;
  for (const t of E.tags || []) if (TAG_TH[t]) return TAG_TH[t];
  const el = SKILLS[skillOf(eid)]?.elem; if (ELEM_TH[el]) return ELEM_TH[el];
  return ['beast', 'metal', 'holy', 'earth'][hash(eid) % 4];
}
// 이름 · 태그 · 속성에서 나온 테마만 (아무것도 없으면 null — 어느 몬스터에게나 어울린다)
export function themeStrict(eid) {
  const E = ENGRAVINGS[eid]; if (!E) return null;
  for (const [re, th] of NAME_TH) if (re.test(E.name)) return th;
  for (const t of E.tags || []) if (TAG_TH[t]) return TAG_TH[t];
  return ELEM_TH[SKILLS[skillOf(eid)]?.elem] || null;
}
export const textThemes = (s) => NAME_TH.filter(([re]) => re.test(s)).map(([, th]) => th);

// ── 깨어나는 때: 어림 빈도(초당) ──
export const TRIG = {
  hit: { rate: 2.0, text: '맞히면' }, crit: { rate: 0.6, text: '치명타 때' }, kill: { rate: 0.3, text: '처치하면' }, hurt: { rate: 0.5, text: '맞으면' },
  dash: { rate: 0.3, text: '구르면' }, tick: { rate: 9, text: '' }, move: { rate: 2, text: '걸으면' }, own: { rate: 0.12, text: '이 스킬을 쓰면' },
  low: { rate: 0.05, text: '체력 40% 아래로 떨어지면' }, always: { rate: 1, text: '늘' }, lethal: { rate: 0.01, text: '쓰러질 때' },
  cast: { rate: 0.15, text: '쓸 때' }, skHit: { rate: 0.3, text: '맞힌 적에게' }, skKill: { rate: 0.12, text: '이 스킬로 쓰러뜨리면' },
};
// 스킬 핵: 능력이 그 스킬에 붙는다 (새 스킬이 아니라 원래 스킬이 강해진다 · 2026-12-05 사용자)
export const SK_TRIG = {
  skHit: ['blast', 'pillar', 'zone', 'chain', 'mark', 'cage', 'nova', 'vortex', 'petrify', 'bugs', 'clone', 'star', 'meteor', 'bell', 'crack'],
  cast: ['wave', 'shell', 'trail', 'orbit', 'stealth', 'frontwall', 'bolt', 'glyph', 'beam', 'blade', 'rain', 'fist', 'spikes', 'mend'],
  skKill: ['ghost', 'split', 'healorb', 'coin', 'nova', 'blast', 'zone'],
};
// ── 능력 종류 ── trig: 어울리는 때 · T: 한 번에 맞는 적 수(어림) · cd: 다시 깨어나기까지 · dmg: 피해를 주는가 · th: 이 테마에서만
export const KINDS = {
  bolt: { trig: ['hit', 'crit', 'dash'], T: 0.8, cd: 1.2, n: 2, name: (h) => `${h.noun} 탄`, d: (P) => `가까운 적에게 ${P.th.noun} 탄 ${P.n}발${patText(P.pat)}` },
  nova: { trig: ['kill', 'dash', 'hurt', 'crit'], T: 0.35, cd: 1.5, n: 6, name: (h) => `${h.noun} 파편`, d: (P) => `사방으로 ${P.th.bit} ${P.n}개` },
  blast: { trig: ['hit', 'crit', 'kill'], T: 1.6, cd: 1.6, r: 30, name: (h) => `${h.noun} 폭발`, d: (P) => `그 자리가 터진다 (반경 ${P.r})` },
  pillar: { trig: ['crit', 'hit'], T: 1.3, cd: 2.2, r: 20, name: (h) => `${h.noun} 기둥`, d: (P) => `적 발밑에서 ${P.th.noun} 기둥이 솟는다` },
  zone: { trig: ['kill', 'dash', 'hit'], T: 1.4, cd: 3, r: 30, dur: 4, name: (h) => `${h.noun} 웅덩이`, d: (P) => `${P.dur}초 동안 ${P.th.noun} 웅덩이 (반경 ${P.r})` },
  trail: { trig: ['dash', 'kill', 'hurt'], T: 0.6, cd: 0.3, r: 12, dur: 2.5, name: (h) => `${h.noun} 발자국`, d: (P) => `4초 동안 지나간 자리에 ${P.th.noun} 자국이 ${P.dur}초 남는다` },
  orbit: { trig: ['kill', 'hurt', 'dash'], T: 0.6, cd: 8, n: 2, r: 26, name: (h) => `떠도는 ${h.noun}`, d: (P) => `${P.th.noun} ${P.n}개가 내 둘레를 돌며 벤다` },
  more: { trig: ['cast'], T: 0, cd: 0, dmg: false, name: () => '하나 더', d: (P) => `부르는 수 +${P.n}`, sum: true },
  bigger: { trig: ['cast'], T: 0, cd: 0, dmg: false, name: () => '덩치', d: (P) => `불려 나온 것이 ${P.v}배 크고 그만큼 세다`, sum: true },
  horde: { trig: ['cast'], T: 0, cd: 0, dmg: false, name: (h) => `${h.noun}의 군세`, d: (P) => `부르는 수 +${P.n} · 불려 나온 것이 쓰러질 때 ${P.th.noun} 폭발 (공격력 ${Math.round(P.mul * 100)}%)`, sum: true },
  chain: { trig: ['crit', 'hit'], T: 0.8, cd: 2, n: 3, name: (h) => `${h.noun} 사슬`, d: (P) => `적 ${P.n}명을 잇는 ${P.th.noun} 사슬` },
  beam: { trig: ['crit', 'dash', 'kill'], T: 1.6, cd: 5, len: 140, name: (h) => `${h.noun} 광선`, d: (P) => `가장 가까운 적 쪽으로 ${P.th.noun} 광선 (길이 ${P.len})` },
  meteor: { trig: ['kill', 'crit'], T: 1.8, cd: 6, r: 34, name: (h) => `떨어지는 ${h.noun}`, d: (P) => `하늘에서 ${P.th.noun} 덩이가 떨어진다 (반경 ${P.r})` },
  spikes: { trig: ['hurt', 'dash', 'kill'], T: 1.5, cd: 3, r: 30, th: ['ice', 'bone'], name: (h) => `${h.noun} 가시`, d: (P) => `내 둘레에서 ${P.th.noun} 가시가 솟는다 (반경 ${P.r})` },
  wave: { trig: ['hurt', 'dash', 'low'], T: 1.8, cd: 4, r: 44, name: (h) => `${h.noun} 파동`, d: (P) => `둘레 적을 밀쳐 낸다 (반경 ${P.r})` },
  vortex: { trig: ['crit', 'kill'], T: 1.8, cd: 7, r: 56, name: (h) => `${h.noun} 소용돌이`, d: (P) => `적들을 한데 빨아들였다 터진다 (반경 ${P.r})` },
  mark: { trig: ['hit', 'crit'], T: 1.2, cd: 2.5, name: (h) => `${h.noun} 낙인`, d: () => `적에게 낙인 · 2초 뒤 터진다` },
  cage: { trig: ['crit', 'hit', 'hurt'], T: 1, cd: 5, dur: 2, name: (h) => `${h.noun} 감옥`, d: (P) => `적을 ${P.dur}초 가둔다` },
  clone: { trig: ['hit', 'crit', 'dash'], T: 1, cd: 2, name: (h) => `${h.noun} 분신`, d: () => `분신이 튀어나와 한 번 더 벤다` },
  shell: { trig: ['hurt', 'low', 'dash'], T: 0, cd: 10, dmg: false, name: (h) => `${h.noun} 껍질`, d: (P) => `${P.th.noun} 판이 솟아 보호막 (최대 체력 ${pct(P.v)})` },
  bell: { trig: ['crit', 'kill', 'hurt'], T: 1.8, cd: 8, r: 50, name: (h) => `${h.noun} 종`, d: (P) => `종이 울려 둘레 적이 ${P.stun}초 멈춘다` },
  ghost: { trig: ['kill'], T: 1, cd: 0.5, name: (h) => `${h.noun} 넋`, d: () => `쓰러진 적에게서 넋이 날아가 다른 적을 친다` },
  bugs: { trig: ['hit', 'kill', 'crit'], T: 1, cd: 3, dur: 4, th: ['poison', 'petal', 'sand', 'beast', 'slime', 'blood'], name: () => '벌레 떼', d: (P) => `벌레 떼가 ${P.dur}초 적을 물어뜯는다` },
  fist: { trig: ['crit', 'kill'], T: 1.5, cd: 6, r: 28, name: (h) => `${h.noun} 주먹`, d: () => `거대한 주먹이 내리친다` },
  blade: { trig: ['crit', 'dash'], T: 1.8, cd: 5, r: 40, name: (h) => `${h.noun} 칼바퀴`, d: (P) => `칼바퀴가 앞으로 굴러간다 (반경 ${P.r})` },
  star: { trig: ['kill', 'crit'], T: 0.8, cd: 5, n: 3, name: (h) => `${h.noun} 별똥`, d: (P) => `별똥 ${P.n}개가 적에게 떨어진다` },
  glyph: { trig: ['dash', 'kill'], T: 1.6, cd: 4, r: 28, name: (h) => `${h.noun} 덫`, d: () => `그 자리에 문양 덫 · 밟으면 터진다` },
  crack: { trig: ['crit', 'dash'], T: 1.6, cd: 4, len: 110, name: (h) => `${h.noun} 균열`, d: (P) => `땅이 앞으로 갈라진다 (길이 ${P.len})` },
  rain: { trig: ['kill', 'crit'], T: 1.6, cd: 8, r: 40, dur: 3, name: (h) => `${h.noun} 비`, d: (P) => `${P.dur}초 동안 ${jo(P.th.bit, '이', '가')} 비처럼 쏟아진다 (반경 ${P.r})` },
  coin: { trig: ['kill', 'crit'], T: 0.5, cd: 1.5, n: 6, th: ['gold'], name: () => '금화 소나기', d: (P) => `금화 ${P.n}닢이 사방으로 튀어 적을 친다 · 금화 +${P.n}` },
  healorb: { trig: ['kill'], T: 0, cd: 1, dmg: false, name: (h) => `${h.noun} 생명 구슬`, d: (P) => `쓰러진 적에게서 구슬이 날아와 체력 ${pct(P.v)}` },
  // 몬스터 특성 · 탄에서 온 능력
  petrify: { trig: ['crit', 'hit'], T: 1, cd: 6, dur: 2.5, name: () => '석화의 눈', d: (P) => `적이 ${P.dur}초 돌이 되고 · 풀릴 때 부서진다`, trait: 'stone' },
  burrow: { trig: ['dash', 'kill'], T: 1.6, cd: 6, r: 32, name: () => '땅굴 습격', d: () => '땅속으로 숨어 가까운 적 발밑에서 솟는다', trait: 'dig' },
  feign: { trig: ['lethal'], T: 0, cd: 90, dmg: false, name: () => '죽은 척', d: (P) => `쓰러질 피해를 받으면 쓰러진 척했다가 체력 ${pct(P.v)}로 일어난다 (90초)`, trait: 'feign' },
  split: { trig: ['kill'], T: 0.8, cd: 1, n: 2, name: (h) => `${h.noun} 분열`, d: (P) => `쓰러진 적이 ${P.n}덩이로 갈라져 다른 적에게 달려든다`, trait: 'split' },
  rammer: { trig: ['dash'], T: 1.6, cd: 3, len: 70, name: () => '돌진', d: () => '구른 뒤 그대로 앞으로 들이받는다', trait: 'rammer' },
  mend: { trig: ['low', 'hurt'], T: 0, cd: 8, dmg: false, name: (h) => `${h.noun} 치유의 맥`, d: (P) => `${P.th.noun} 꽃이 피어 체력 ${pct(P.v)}`, trait: 'healer' },
  bomb: { trig: ['hurt', 'dash', 'kill'], T: 1.8, cd: 4, r: 38, name: (h) => `${h.noun} 폭탄`, d: (P) => `1.2초 뒤 터지는 폭탄을 떨군다 (반경 ${P.r})`, trait: 'bomber' },
  stealth: { trig: ['kill', 'low'], T: 1, cd: 8, name: () => '그늘 숨기', d: (P) => `2초 숨는다 · 다음 한 방 피해 ×${P.k}`, trait: 'stalker' },
  plates: { trig: ['hurt'], T: 0, cd: 1, dmg: false, n: 4, name: (h) => `${h.noun} 갑각`, d: (P) => `맞을 때마다 판이 붙는다 (하나에 받는 피해 -${Math.round(P.v * 100)}% · ${P.n}장까지)`, trait: 'carapace' },
  frontwall: { trig: ['hurt', 'low'], T: 0, cd: 9, dmg: false, dur: 3, name: (h) => `${h.noun} 방벽`, d: (P) => `앞에 벽이 솟아 ${P.dur}초 탄을 막는다`, trait: 'shield' },
  // 5단계(각성)
  storm: { trig: ['kill', 'hurt'], T: 1.6, cd: 18, dur: 6, name: (h) => `${h.noun} 폭풍`, d: (P) => `${P.dur}초 동안 내 둘레에 ${jo(P.th.bit, '이', '가')} 쏟아진다` },
  ring: { trig: ['kill', 'hurt'], T: 0.6, cd: 10, n: 6, r: 34, big: true, name: (h) => `${h.noun} 왕관`, d: (P) => `${P.th.noun} ${P.n}개가 크게 둘레를 돌며 벤다` },
  echo: { trig: ['cast'], T: 0, cd: 0, dmg: false, name: () => '메아리', d: (P) => `0.5초 뒤 같은 스킬이 저절로 한 번 더 (위력 ${pct(P.kk)}) · 스킬 범위 ×1.3` },
};
const patText = (p) => (p ? { split: ' · 날아가다 세 갈래', homing: ' · 끝까지 쫓아간다', bounce: ' · 벽에서 두 번 튕김', helix: ' · 두 줄로 꼬여 날아간다', laser: ' · 꿰뚫는 레이저', burst: ' · 끝에서 터진다' }[p] : '');
const jo = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
const bigName = (m, h) => (m ? (m.startsWith('거대') ? `${m} 우두머리` : `거대 ${m}`) : `${h.noun} 거인`);
const pct = (v) => `${Math.round(v * 1000) / 10}%`;
const TRAIT_KIND = { stone: 'petrify', dig: 'burrow', feign: 'feign', split: 'split', rammer: 'rammer', healer: 'mend', bomber: 'bomb', stalker: 'stealth', carapace: 'plates', shield: 'frontwall', callHelp: 'clone', caster: 'bolt' };
// 테마마다 어울리는 능력 (앞일수록 잘 어울린다)
const POOL = {
  fire: ['blast', 'zone', 'meteor', 'trail', 'orbit', 'pillar', 'nova', 'bolt', 'wave', 'glyph', 'star'],
  lava: ['pillar', 'zone', 'meteor', 'crack', 'blast', 'trail', 'fist', 'bomb', 'nova'],
  ice: ['nova', 'spikes', 'zone', 'cage', 'orbit', 'pillar', 'crack', 'bolt', 'star', 'shell', 'trail'],
  water: ['wave', 'vortex', 'zone', 'bolt', 'cage', 'rain', 'nova', 'beam', 'pillar', 'healorb'],
  poison: ['zone', 'bugs', 'bolt', 'mark', 'trail', 'nova', 'cage', 'vortex', 'rain', 'bomb'],
  slime: ['zone', 'bolt', 'split', 'trail', 'nova', 'cage', 'vortex', 'bomb', 'bugs'],
  shadow: ['clone', 'vortex', 'mark', 'blade', 'bolt', 'ghost', 'cage', 'chain', 'stealth', 'crack'],
  curse: ['mark', 'ghost', 'chain', 'glyph', 'bell', 'zone', 'orbit', 'cage', 'bolt', 'star'],
  holy: ['pillar', 'star', 'beam', 'healorb', 'bell', 'glyph', 'shell', 'nova', 'chain', 'mend'],
  earth: ['pillar', 'crack', 'wave', 'fist', 'bolt', 'shell', 'meteor', 'vortex', 'plates', 'nova'],
  wind: ['wave', 'vortex', 'orbit', 'nova', 'rain', 'blade', 'bolt', 'clone', 'trail', 'beam'],
  blood: ['mark', 'blade', 'bolt', 'healorb', 'nova', 'chain', 'clone', 'bugs', 'zone', 'spikes'],
  bolt: ['chain', 'beam', 'pillar', 'star', 'mark', 'orbit', 'nova', 'bell', 'bolt', 'glyph'],
  glass: ['nova', 'beam', 'clone', 'orbit', 'blade', 'cage', 'shell', 'star', 'bolt', 'crack'],
  steam: ['wave', 'zone', 'blast', 'bomb', 'beam', 'orbit', 'trail', 'fist', 'pillar', 'glyph'],
  gold: ['coin', 'star', 'bell', 'shell', 'blast', 'orbit', 'beam', 'healorb', 'fist', 'nova'],
  ink: ['mark', 'clone', 'glyph', 'chain', 'cage', 'ghost', 'crack', 'zone', 'bolt', 'blade'],
  bone: ['nova', 'spikes', 'orbit', 'cage', 'ghost', 'fist', 'bolt', 'shell', 'wave'],
  petal: ['bugs', 'healorb', 'zone', 'rain', 'bolt', 'cage', 'orbit', 'mend', 'nova', 'vortex'],
  sand: ['vortex', 'trail', 'wave', 'zone', 'bugs', 'crack', 'burrow', 'rain', 'bolt', 'blast'],
  metal: ['blade', 'orbit', 'nova', 'clone', 'rain', 'fist', 'frontwall', 'bolt', 'chain', 'shell'],
  beast: ['clone', 'wave', 'bugs', 'fist', 'blast', 'nova', 'rammer', 'crack', 'healorb'],
};

// ── 수치: 단계 몫(budget)을 빈도 · 맞는 수로 나눠 위력을 정한다 ──
export const budgetOf = (grade, lv) => STEP[lv] * GR[Math.max(1, Math.min(5, grade || 1))];
function tune(P, grade, lv) {
  const K = KINDS[P.k], B = budgetOf(grade, lv) * REF; // 초당 「공격력 ×B」 만큼
  const rate = P.on === 'orbitCast' ? 1 : P.on === 'tick' ? 1 / P.cd : P.on === 'always' ? 1 : Math.min(TRIG[P.on].rate, P.cd > 0 ? 1 / P.cd : 9);
  P.val = budgetOf(grade, lv);
  switch (P.k) {
    case 'orbit': case 'ring': P.mul = B / (P.n * 0.7 * (P.on !== 'always' ? Math.min(1, 6 * rate) : 1)); break; // 깨어나면 6초 동안만 돈다 (늘 도는 것은 없앴다 · 2026-12-15 사용자) // 하나가 초당 0.7번쯤 닿는다
    case 'trail': P.mul = B / (1.2 * Math.min(1, 4 * rate)); break; // 쓴 뒤 4초 동안 // 자국 안 적에게 초당
    case 'zone': case 'rain': case 'bugs': P.mul = B / (rate * P.dur * (K.T || 1)); break; // 초당 피해
    case 'storm': P.mul = B / (rate * P.dur * 2.5); break; // 0.4초마다 한 덩이 × 1.0명
    case 'more': P.n = P.lv >= 4 ? 2 : 1; break;
    case 'bigger': P.v = Math.round((1.2 + 0.1 * P.lv) * 10) / 10; break;
    case 'horde': P.n = 2; P.mul = B / (rate * 3 * 1.6); break; // 한 번 부를 때 셋쯤 쓰러진다
    case 'shell': P.v = Math.min(0.6, (B / REF) * 0.06 / rate); break;
    case 'healorb': case 'mend': P.v = Math.min(0.3, (B / REF) * 0.03 / rate); break;
    case 'feign': P.v = Math.min(0.9, 0.2 + (B / REF) * 0.15); break;
    case 'plates': P.v = Math.min(0.08, 0.012 + (B / REF) * 0.012); break;
    case 'frontwall': P.mul = B / (rate * 3); break; // 벽이 막는 동안 앞의 적을 민다 (피해는 작게)
    case 'stealth': P.mulK = Math.round((1 + B / rate) * 10) / 10; break; // 다음 한 방이 공격력 ×(1+B/빈도) 만큼 더
    case 'echo': P.kk = Math.min(1, 0.45 + 0.1 * grade); break;
    case 'nova': case 'coin': P.mul = B / (rate * P.n * K.T); break;
    case 'bolt': case 'star': case 'chain': case 'split': P.mul = B / (rate * P.n * K.T); break;
    default: P.mul = B / (rate * (K.T || 1));
  }
  if (P.mul != null) P.mul = Math.round(P.mul * 100) / 100;
  if (P.k === 'bell') P.stun = Math.round((0.8 + 0.2 * lv) * 10) / 10;
  return P;
}

// ── 핵 하나의 단계 능력 넷을 고른다 ──
let TABLE = null;
const sigKey = (P) => `${P.k}:${P.on}`;
const DMG_OPS = new Set(['aoe', 'proj', 'single', 'cone', 'line', 'chain', 'dash', 'leap', 'rush', 'orig', 'channel', 'danceStrike', 'comboSpin', 'snatch', 'singularity', 'kingDescend', 'detonate', 'spread', 'spiritArrow', 'dive', 'soar', 'bubble', 'bloodWhirl', 'blastSummons', 'ram', 'shadowHands']);
const SUM_OPS = new Set(['summon']);
export function skillKindOf(sk) { const ops = (SKILLS[sk]?.do || []).map((o) => o.op); return ops.some((o) => SUM_OPS.has(o)) ? 'summon' : ops.some((o) => DMG_OPS.has(o) || o === 'hid' || o === 'hidden') ? 'hit' : 'self'; }
// 패시브 핵: 원래 효과가 깨어나는 때에 붙는다 (없으면 그 각인의 능력치를 보고)
function passiveTrigs(E) {
  const ev = new Set((E.effects || []).filter((e) => e.type === 'on').map((e) => e.event).filter((e) => TRIG[e]));
  if (ev.size) return [...ev];
  const st = E.stats || {}, top = Object.entries(st).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const by = { agi: 'dash', vit: 'hurt', pres: 'hurt', mres: 'hurt', str: 'hit', sen: 'crit', mag: 'hit', spi: 'kill', lifesteal: 'kill', regen: 'hurt' };
  const out = [...new Set(top.map((k) => by[k]).filter(Boolean))];
  return out.length ? out : ['hit', 'kill'];
}
function build() {
  TABLE = {};
  const kindUse = {}, signs = [];
  const ids = Object.keys(ENGRAVINGS).sort((a, b) => (hash(a) % 997) - (hash(b) % 997) || (a < b ? -1 : 1));
  for (const id of ids) {
    const E = ENGRAVINGS[id], th = themeOf(id), TH = THEMES[th], mid = CORE_FROM[id], M = mid && MONSTERS[mid], sk = skillOf(id), hasSkill = !!(sk && SKILLS[sk] && !E.passiveOnly);
    const skind = hasSkill ? skillKindOf(sk) : null;
    const traitK = M?.trait && TRAIT_KIND[M.trait], shot = M?.proj?.pat || null, h = hash(id);
    const fits = (k) => KINDS[k] && (!KINDS[k].th || KINDS[k].th.includes(th)) && !KINDS[k].sum;
    // 고를 수 있는 (능력, 때) 짝
    let pairs = [];
    if (hasSkill) {
      for (const [tr, ks] of Object.entries(SK_TRIG)) for (const k of ks) if (fits(k) && (skind === 'hit' || tr === 'cast')) pairs.push([k, tr]);
    } else {
      const evs = passiveTrigs(E);
      for (const k of POOL[th]) if (fits(k)) for (const tr of KINDS[k].trig) if (evs.includes(tr) || ['kill', 'hurt', 'dash', 'lethal', 'low'].includes(tr)) pairs.push([k, tr]);
      for (const k of Object.keys(KINDS)) if (fits(k) && KINDS[k].trait && k === traitK) for (const tr of KINDS[k].trig) pairs.push([k, tr]);
    }
    const inPool = (k) => POOL[th].includes(k) || k === traitK;
    pairs = pairs.filter(([k]) => inPool(k) || hasSkill);
    const score = (pr) => (inPool(pr[0]) ? 0 : 2) + (pr[0] === traitK ? -3 : 0) + (kindUse[th + pr[0]] || 0) * 0.7 + ((hash(id + pr[0] + pr[1]) % 100) / 100) * 1.5 + (pr[1] === 'tick' && !hasSkill ? 0.8 : 0);
    pairs = pairs.map((p) => [score(p), p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); // 점수는 한 번만 셈한다 (견줄 때마다 셈하면 50ms 넘게 멈칫한다)
    const mk = (k, on, lv) => { const K = KINDS[k]; const P = { k, on, lv, pal: TH.pal, skin: TH.skin, st: TH.st, type: TH.type, th: TH, thId: th, cd: K.cd, n: K.n, r: K.r, dur: K.dur, len: K.len };
      if (k === 'bolt' && shot) P.pat = shot;
      if (hasSkill && /도끼/.test(SKILLS[sk].name)) P.skin = 'axe'; // 도끼 스킬의 능력은 진짜 도끼가 날고 돈다 (2026-12-15 사용자)
      if (on === 'tick' && k !== 'storm') P.cd = Math.max(P.cd, 4 + (lv - 2) * 0.5);
      if (['cast', 'skHit', 'skKill'].includes(on)) P.cd = 0; // 스킬에 붙은 것은 그 스킬의 쿨타임을 따른다
      return P; };
    let best = null;
    for (let tries = 0; tries < 60 && !best; tries++) {
      const chosen = [];
      for (let i = tries % 3; chosen.length < 3 && i < pairs.length * 2; i++) { const pr = pairs[(i + Math.floor(tries / 3)) % pairs.length]; if (!pr || chosen.some((c) => c[0] === pr[0])) continue; chosen.push(pr); }
      if (skind === 'summon') { chosen.splice(1, 0, ['more', 'cast']); chosen.splice(2, 0, ['bigger', 'cast']); chosen.length = 3; }
      if (chosen.length < 3) break;
      const awK = skind === 'summon' ? 'horde' : skind === 'hit' ? 'echo' : chosen.some((c) => c[0] === 'orbit') ? 'storm' : (kindUse.awring || 0) <= (kindUse.awstorm || 0) ? 'ring' : 'storm';
      const tiers = [mk(chosen[0][0], chosen[0][1], 2), mk(chosen[1][0], chosen[1][1], 3), mk(chosen[2][0], chosen[2][1], 4), mk(awK, hasSkill ? 'cast' : KINDS[awK].trig[0], 5)];
      const sig = tiers.map(sigKey);
      if (tries < 59 && !hasSkill && signs.some((x) => x.th === th && x.sig.filter((y) => sig.includes(y)).length >= 3)) continue;
      best = tiers;
    }
    if (hasSkill && STAGES[sk]) best = [2, 3, 4, 5].map((lv) => ({ k: 'stage', on: 'stage', lv, sk, name: STAGES[sk][lv].name, d: STAGES[sk][lv].d })); // 손으로 짠 단계 (data/skillstage.js)
    for (const P of best) { if (P.k === 'stage') continue; tune(P, E.grade, P.lv); const key = (P.lv === 5 ? 'aw' : th) + P.k; kindUse[key] = (kindUse[key] || 0) + 1; }
    signs.push({ th, sig: best.map(sigKey), id });
    TABLE[id] = { id, theme: th, skill: hasSkill ? sk : null, skind, tiers: best };
  }
  return TABLE;
}
export function coreAsc(eid) { if (!TABLE) build(); return TABLE[eid] || null; }
export function allCoreAsc() { if (!TABLE) build(); return TABLE; }

// 한 단계 능력의 글 (짧게 · 숫자만)
export function tierText(P) {
  if (P.k === 'stage') return P.d;
  const K = KINDS[P.k], tr = P.on === 'tick' ? `${P.cd}초마다` : TRIG[P.on]?.text || '';
  let s = `${tr ? tr + ' · ' : ''}${K.d(P)}`;
  if (P.mul && K.dmg !== false && !['horde', 'stealth'].includes(P.k)) s += ` · 공격력 ${Math.round(P.mul * 100)}%${['zone', 'rain', 'bugs', 'trail', 'storm'].includes(P.k) ? '/초' : ''}`;
  if (P.k === 'echo') s = K.d(P);
  if (P.lv === 5) s += ` · 2~4단계 ×${AW}`;
  if (P.k === 'stealth') s = `${TRIG[P.on].text} · 2초 숨는다 · 다음 한 방 피해 ×${P.mulK}`;
  return s;
}
export const tierName = (P) => P.k === 'stage' ? P.name : KINDS[P.k].name(P.th);
// lv 까지 열린 능력 (2단계부터) — 다음 단계는 보여 주지 않는다
export function openTiers(eid, lv) { const A = coreAsc(eid); return A ? A.tiers.filter((P) => P.lv <= (lv || 1)) : []; }

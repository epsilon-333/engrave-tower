// 스킬 핵 단계 (2026-12-15 사용자): 스킬마다 손으로 짠 2~5단계 — 이름 · 글 · 동작
// 여기 있는 스킬의 핵은 덧붙는 일반 능력(data/coreasc.js) 대신 이 단계를 쓴다 · 실행은 sim/skillstage.js
// 한 단계: { name, d, en: [영어 이름, 영어 글], big(범위 ×) · more(탄 · 사슬 수 +) · pow(피해 ×) · stk(상태이상 중첩 +) · dur(지속 ×) · echo([초, 세기]) · fx: [[때, 종류, {…}]] }
// 단계는 앞 단계를 물려받는다 (같은 때 · 종류의 fx 는 바꿔 쓴다 · id 를 주면 그 이름으로) · drop: 빼는 fx 열쇠
// 때: cast(쓸 때 내 자리) · aim(쓸 때 겨눈 자리) · first(처음 맞힌 적) · hit(맞힌 적 · 셋까지) · kill(쓰러뜨린 적) · end(탄이 끝난 자리 · 없으면 처음 맞힌 자리) · trail(날아가는 탄 뒤)
// 종류: sim/skillstage.js STG_KINDS (pillars · meteor · vortex · blast · flare · field · split · quake · strike · bell · rain · ring · clone · guard · mend) 와 corePerk(chain · beam · nova · spikes · wave · orbit · cage · mark · fist · blade · star · glyph · crack · bugs · ghost · petrify …)
import { RACE_STAGES } from './skillstage/index.js';
import { VAR_FIX } from './skillstage/vars.js';

export const STAGES = {
  flameBurst: {
    2: { name: '불씨 꼬리', d: '불덩이가 커지고 · 날아간 길에 불씨가 남아 밟은 적을 태운다', en: ['Ember Tail', 'The fireball grows and leaves embers along its path that burn enemies who step on them'] },
    3: { name: '겹불', d: '터진 자리 둘레에서 불기둥 셋이 차례로 솟는다 · 기둥마다 공격력 45% · 화상 1', en: ['Twin Flames', 'Three fire pillars rise one after another around the impact · 45% attack per pillar · Burn 1'] },
    4: { name: '불바다', d: '터진 자리가 3초 동안 불바다 · 0.5초마다 공격력 14% · 화상 1', en: ['Sea of Fire', 'The impact point becomes a sea of fire for 3s · 14% attack every 0.5s · Burn 1'] },
    5: { name: '작은 태양', d: '큰 불덩이 둘레를 작은 불덩이 셋이 돈다 · 터지면 사방 불줄기 · 공격력 110% · 화상 2 · 작은 불덩이도 흩어져 터진다 · 불기둥 다섯', en: ['Little Sun', 'Three small fireballs orbit the big fireball · On impact, fire bursts in all directions · 110% attack · Burn 2 · The small fireballs scatter and explode too · Five fire pillars'] },
  },
  ...RACE_STAGES,
};

// 2~4단계의 같은 종류를 여러 스킬이 나눠 쓰면 움직임을 갈래로 나눈다 (2026-12-15 사용자: 돌려쓰기 줄이기 · 한 갈래 30 스킬까지) — sim/skillstage.js 의 o.var
const VARS = { split: 5, blast: 4, field: 4, pillars: 4, guard: 2, ring: 2, quake: 2 };
{ const seen = {}; for (const id of Object.keys(STAGES).sort()) for (let lv = 2; lv <= 4; lv++) for (const f of STAGES[id][lv]?.fx || []) { const k = f[1]; if (!VARS[k] || f[2]?.var != null) continue; const key = id + ':' + k; seen[k] ||= new Map(); if (!seen[k].has(key)) seen[k].set(key, VAR_FIX[key] ?? seen[k].size % VARS[k]); f[2] = { ...(f[2] || {}), var: seen[k].get(key) }; } }
const TRIGS = ['cast', 'aim', 'first', 'hit', 'kill', 'end', 'trail', 'swing']; // swing = 부여(enchant) 중 무기로 칠 때 (o.every 초에 한 번)
const cache = new Map();
// 그 단계까지 물려받아 합친 것 (sim/skillstage.js)
export function stageSpec(sk, st) {
  const S = STAGES[sk]; if (!S || st < 2) return null;
  const key = sk + st; if (cache.has(key)) return cache.get(key);
  const m = { th: S.th, fx: new Map() };
  for (let lv = 2; lv <= st; lv++) {
    const L = S[lv]; if (!L) continue;
    for (const k of ['big', 'more', 'pow', 'stk', 'dur', 'echo']) if (L[k] != null) m[k] = L[k];
    for (const f of L.fx || []) m.fx.set(f[2]?.id || f[0] + ':' + f[1], f);
    for (const k of L.drop || []) m.fx.delete(k);
  }
  m.byT = Object.fromEntries(TRIGS.map((t) => [t, []]));
  for (const f of m.fx.values()) m.byT[f[0]].push(f);
  m.has = Object.fromEntries(TRIGS.map((t) => [t, m.byT[t].length > 0]));
  cache.set(key, m); return m;
}

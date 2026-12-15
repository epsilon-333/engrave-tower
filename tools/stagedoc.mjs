// 스킬 핵 단계 정리 문서: node tools/stagedoc.mjs → docs/SKILL_STAGES.md (손으로 고치지 않는다)
import { writeFileSync } from 'node:fs';
import { STAGES } from '../public/js/data/skillstage.js';
import { SKILLS, engravingSkillFor } from '../public/js/data/skills.js';
import { ENGRAVINGS } from '../public/js/data/engravings.js';

const GROUPS = [
  ['마법사', 'wizard', 'WIZARD'], ['오크', 'orc', 'ORC'], ['기사', 'knight', 'KNIGHT'], ['엘프', 'elf', 'ELF'], ['언데드', 'undead', 'UNDEAD'],
  ['암살자', 'assassin', 'ASSASSIN'], ['공룡 수인', 'dino', 'DINO'], ['용족', 'dragon', 'DRAGON'], ['야생 각인', 'wild', 'WILD'],
  ['누구나 (무기 갈래 · 사령 · 제어 · 숨은 각인 · 자원 · 지원)', 'common', 'COMMON'], ['각인 · 무기 부여', 'engraving', 'ENGRAVING'],
  ['독창: 마법사', 'orig_wizard', 'ORIG_WIZARD'], ['독창: 기사', 'orig_knight', 'ORIG_KNIGHT'], ['독창: 용족', 'orig_knight', 'ORIG_DRAGON'],
  ['독창: 오크', 'orig_orc', 'ORIG_ORC'], ['독창: 언데드', 'orig_undead', 'ORIG_UNDEAD'], ['독창: 엘프', 'orig_elf', 'ORIG_ELF'],
  ['독창: 암살자', 'orig_assassin', 'ORIG_ASSASSIN'], ['독창: 공룡 수인', 'orig_dino', 'ORIG_DINO'], ['독창: 야생', 'orig_wild', 'ORIG_WILD'], ['독창: 각인', 'orig_wild', 'ORIG_ENGRAVING'],
];
const TH = { fire: '불', lava: '용암', ice: '얼음', water: '물', poison: '독', slime: '점액', shadow: '그림자', curse: '저주', holy: '빛', earth: '땅', wind: '바람', blood: '피', bolt: '번개', glass: '유리', steam: '증기', gold: '금', ink: '먹', bone: '뼈', petal: '꽃잎 · 덩굴', sand: '모래', metal: '쇠', beast: '짐승' };
const RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
const engOf = {}; // 스킬 → 그 스킬을 주는 각인(핵) 이름
for (const id in ENGRAVINGS) for (const r of RACES) { const s = engravingSkillFor(id, r); if (s && !engOf[s]) engOf[s] = ENGRAVINGS[id].name; }

const out = ['# 스킬 핵 단계 (2~5단계)', '', '> `node tools/stagedoc.mjs`로 다시 만든다 · 손으로 고치지 않는다. 데이터는 `public/js/data/skillstage/*.js`, 실행은 `public/js/sim/skillstage.js`.', '',
  '같은 핵을 작업대에서 합쳐 단계를 올리면 그 각인의 스킬이 이렇게 바뀐다. 단계는 앞 단계를 물려받는다(2단계의 기술은 3 · 4 · 5단계에도 있다 · 같은 기술은 더 센 것으로 바뀐다).', ''];
const seen = new Set();
let total = 0;
const rows = [];
for (const [title, file, name] of GROUPS) {
  const mod = await import(`../public/js/data/skillstage/${file}.js`); const G = mod[name];
  const ids = Object.keys(G); rows.push(`| ${title} | ${ids.length} |`);
}
out.push('| 묶음 | 스킬 수 |', '|---|---|', ...rows, '');
const first = ['flameBurst'];
const section = (title, ids) => {
  out.push(`## ${title}`, '');
  for (const sk of ids) {
    if (seen.has(sk)) continue; seen.add(sk); total++;
    const S = STAGES[sk], def = SKILLS[sk] || {};
    out.push(`### ${def.name || sk} \`${sk}\``, '');
    const meta = [engOf[sk] ? `핵: ${engOf[sk]}` : null, S.th ? `성질: ${TH[S.th] || S.th}` : null].filter(Boolean).join(' · ');
    if (meta) out.push(meta, '');
    if (def.desc) out.push(`> 1단계: ${def.desc}`, '');
    for (const lv of [2, 3, 4, 5]) { const L = S[lv]; if (L) out.push(`- **${lv}단계 ${L.name}** — ${L.d}`); }
    out.push('');
  }
};
section('처음 손으로 짠 것', first);
for (const [title, file, name] of GROUPS) { const mod = await import(`../public/js/data/skillstage/${file}.js`); section(title, Object.keys(mod[name])); }
out.splice(4, 0, `모두 ${total}개 스킬.`, '');
writeFileSync(new URL('../docs/SKILL_STAGES.md', import.meta.url), out.join('\n'));
console.log('docs/SKILL_STAGES.md', total);

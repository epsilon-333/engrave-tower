// 모든 핵 목록 문서: node tools/coredoc.mjs → docs/CORES.md
// 핵 이름 · 떨구는 몬스터 · 각인 · 스킬/패시브 · 테마 · 2~5단계 능력 (data/coreasc.js 그대로)
import { writeFileSync } from 'node:fs';
const root = new URL('../public/js', import.meta.url).href;
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { SKILLS } = await import(root + '/data/skills.js');
const { MONSTERS } = await import(root + '/data/monsters.js');
const { GRADES } = await import(root + '/data/stats.js');
const A = await import(root + '/data/coreasc.js');
const C = await import(root + '/data/cores.js');

const T = A.allCoreAsc(), ids = Object.keys(T);
const kindOf = (id) => { const E = ENGRAVINGS[id]; return E.hidden ? '숨은' : C.isRaceCore(id) ? '종족' : T[id].skill ? '스킬' : '패시브'; };
const SK = { hit: '공격', self: '몸 강화', summon: '소환' };
const byGrade = {}; for (const id of ids) (byGrade[ENGRAVINGS[id].grade] ||= []).push(id);
const count = (f) => ids.filter(f).length;

let md = `# 모든 핵 (${ids.length}개)\n\n`;
md += `\`node tools/coredoc.mjs\`로 만든다 · 손으로 고치지 않는다 · 능력은 \`public/js/data/coreasc.js\`\n\n`;
md += `## 한눈에\n\n`;
md += `| 등급 | 수 | 낱개 금화 (1단계) |\n|---|---|---|\n`;
for (let g = 1; g <= 5; g++) md += `| ${GRADES[g].name} | ${(byGrade[g] || []).length} | ${C.CORE_GOLD(g)} |\n`;
md += `\n- 종류: 스킬 핵 ${count((id) => kindOf(id) === '스킬')} · 종족 핵 ${count((id) => kindOf(id) === '종족')} · 패시브 핵 ${count((id) => kindOf(id) === '패시브')} · 숨은 핵 ${count((id) => kindOf(id) === '숨은')}\n`;
md += `- 떨어질 확률: 보통 ${C.CORE_RATE.normal * 100}% · 정예 · 이름난 적 ${C.CORE_RATE.elite * 100}% · 보스 · 수호자 · 주인 · 던전 우두머리 ${C.CORE_RATE.boss * 100}%\n`;
md += `- 작업대: 같은 핵 · 같은 단계 둘 → 한 단계 위 · 하나 → 금화(단계마다 ×2) · 5단계 하나 = 1단계 16개\n`;
md += `- 단계 몫(2~5단계): ${A.STEP.slice(2).join(' · ')} × 등급(${A.GR.slice(1).join(' · ')}) · 5단계면 2~4단계 ×${A.AW}\n`;
md += `- 다음 단계 능력은 게임에서 보이지 않는다(이 문서에만)\n\n`;
const kinds = {}; for (const id of ids) for (const P of T[id].tiers) { const nm = A.KINDS[P.k]?.name ?? '스킬마다 손으로 짠 단계', k = typeof nm === 'function' ? nm({ noun: '○' }) : nm; kinds[k] = (kinds[k] || 0) + 1; }
md += `<details><summary>능력 종류 ${Object.keys(kinds).length}개 · 쓰인 수 (○ = 테마)</summary>\n\n${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(' · ')}\n\n</details>\n\n`;

for (let g = 5; g >= 1; g--) {
  const list = (byGrade[g] || []).sort((a, b) => kindOf(a).localeCompare(kindOf(b)) || ENGRAVINGS[a].name.localeCompare(ENGRAVINGS[b].name));
  md += `## ${GRADES[g].name} (${list.length})\n\n`;
  for (const id of list) {
    const E = ENGRAVINGS[id], a = T[id], mid = C.CORE_FROM[id], M = mid && MONSTERS[mid];
    const sk = a.skill ? `${SKILLS[a.skill]?.name || a.skill} (${SK[a.skind] || ''})` : '패시브';
    md += `### ${C.coreName(id)} — 「${E.name}」\n`;
    md += `${kindOf(id)} · ${sk} · 테마 ${A.THEMES[a.theme]?.noun || a.theme}${M ? ` · 떨굼 ${M.name}` : ''} · \`${id}\`\n\n`;
    for (const P of a.tiers) md += `- **${P.lv}단계 ${A.tierName(P)}** — ${A.tierText(P)}\n`;
    md += `\n`;
  }
}
writeFileSync(new URL('../docs/CORES.md', import.meta.url), md);
console.log(`docs/CORES.md · 핵 ${ids.length}개`);

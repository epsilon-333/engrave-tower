// 화면 글(코드에서 뽑은 조각 · 문장 틀)을 번역기에 통과시켜 한글이 남거나 비는 것을 찾는다: node tools/release/i18n_ui.mjs <언어>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const L = process.argv[2] || 'en'; process.argv[2] = L; const D = path.resolve(import.meta.dirname, '../i18n');
const log = console.log; console.log = () => {}; const { translator } = await import('./i18n.mjs'); console.log = log;
const { STAGES } = await import('../../public/js/data/skillstage.js'), { JOURNALS } = await import('../../public/js/data/story.js');
const skip = JSON.stringify([STAGES, JOURNALS]); // 단계 글은 데이터의 en · 일지는 게임에 안 나온다
const tr = translator(L), J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')); let n = 0;
for (const k of new Set([...J('ko.json'), ...J('tpl.json')])) {
  if (!/[가-힣]{2}/.test(k)) continue;
  const t = k.replace(/\{(\d)\}/g, (_, d) => String(7 + +d)), r = tr(t);
  if (skip.includes(k.slice(1, 60))) continue;
  if (/[가-힣]/.test(r) && ['"', '."', '!"', '?"', '.', ')', '%)', '%', '%).', ').', '점)', '원)', '…'].some((e) => !/[가-힣]/.test(tr(t + e)))) continue; // 뽑을 때 끝 부호가 떨어진 조각: 온 글이면 잘 나온다
  const bad = /[가-힣]/.test(r) ? '한글' : r.replace(/[^\p{L}]/gu, '').length < t.replace(/[^\p{L}]/gu, '').length * (L === 'zh' ? 0.25 : 0.4) ? '짧음' : '';
  if (bad) { n++; console.log(`${bad} | ${k} → ${r.slice(0, 120)}`); }
}
console.log(`${L}: 이상 ${n}`);

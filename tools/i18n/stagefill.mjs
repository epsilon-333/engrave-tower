// 스킬 핵 단계 글의 빈 번역 칸 채우기: node tools/i18n/stagefill.mjs (sync.mjs 뒤 · build.mjs 앞)
// 뽑힌 조각(끝의 % · 문장 부호를 뗀 것)이 단계 이름 · 설명(또는 그 마디 묶음)과 같으면 data 의 en 을 넣는다
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('.', import.meta.url));
const { STAGES } = await import(new URL('../../public/js/data/skillstage.js', import.meta.url).href);
const ko = JSON.parse(fs.readFileSync(path.join(HERE, 'ko.json'), 'utf8'));
const files = fs.readdirSync(path.join(HERE, 'en')).sort(), en = files.flatMap((f) => JSON.parse(fs.readFileSync(path.join(HERE, 'en', f), 'utf8')));
const trim = (t) => t.replace(/^[\s·:,()\[\]—\-+/%=|]+|[\s·:,()\[\]—\-+/%=|.!?…]+$/g, '');
const map = new Map();
for (const S of Object.values(STAGES)) for (let st = 2; st <= 5; st++) {
  const t = S[st]; if (!t?.en) continue;
  map.set(trim(t.name), t.en[0]); map.set(trim(t.d), t.en[1]);
  const a = t.d.split(' · '), b = t.en[1].split(' · ');
  if (a.length === b.length) for (let i = 0; i < a.length; i++) for (let j = i + 1; j <= a.length; j++) { const k = trim(a.slice(i, j).join(' · ')); if (!map.has(k)) map.set(k, b.slice(i, j).join(' · ')); }
}
let n = 0, left = [];
for (let i = 0; i < ko.length; i++) { if (en[i]) continue; const v = map.get(ko[i]); if (v) { en[i] = v.replace(/%$/, ''); n++; } }
for (let f = 0; f < files.length; f++) fs.writeFileSync(path.join(HERE, 'en', files[f]), '[\n' + en.slice(f * 400, f * 400 + 400).map((s) => JSON.stringify(s)).join(',\n') + '\n]\n');
for (const [k] of map) { const i = ko.indexOf(k); if (i >= 0 && !en[i]) left.push(k); }
console.log(`단계 글 ${n}개 채움 · 남은 빈 칸 ${left.length}`); if (left.length) console.log(left.slice(0, 20).join('\n'));

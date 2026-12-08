// 다른 언어 번역 넣기 (2026-12-08): node tools/i18n/put.mjs <zh|ru|es> <파일> — 파일은 한 줄에 「번호<TAB>"JSON 글"」
// 번호는 ko.json 전체 순서 · 넣은 뒤 영어와 모양(태그 · {n} · ${…} · 숫자)이 같은지 본다 · 보기: node tools/i18n/put.mjs dump <시작> <끝>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('.', import.meta.url));
const J = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const write = (f, a) => fs.writeFileSync(path.join(HERE, f), '[\n' + a.map((s) => JSON.stringify(s)).join(',\n') + '\n]\n');
const ko = J('ko.json'), en = fs.readdirSync(path.join(HERE, 'en')).sort().flatMap((f) => J('en/' + f));
const [, , L, file, to] = process.argv;
if (L === 'dump') { for (let i = +file; i < Math.min(+to, en.length); i++) console.log(i + '\t' + JSON.stringify(en[i])); process.exit(0); }
if (!/^(zh|ru|es)$/.test(L)) throw new Error('언어: zh | ru | es');
const dir = path.join(HERE, L); fs.mkdirSync(dir, { recursive: true });
const cur = fs.readdirSync(dir).sort().flatMap((f) => J(`${L}/${f}`));
while (cur.length < ko.length) cur.push('');
const shape = (t) => [...(t.match(/<\/?[a-z][a-z0-9]*|\{\d+\}|\$\{[^}]*\}|\d+(?:\.\d+)?|data-\w+=|class=|title=|placeholder=|◆|%|「|」/g) || [])].sort().join(' ');
let n = 0, bad = 0;
for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
  const m = /^(\d+)\t(.*)$/.exec(line.trim()); if (!m) continue;
  const i = +m[1]; let v; try { v = JSON.parse(m[2]); } catch { console.log('✗ JSON', i, m[2].slice(0, 60)); bad++; continue; }
  if (i >= ko.length) { console.log('✗ 번호', i); bad++; continue; }
  if (shape(v) !== shape(en[i])) { console.log(`? 모양 ${i}: ${shape(en[i])} ≠ ${shape(v)} :: ${v.slice(0, 70)}`); }
  cur[i] = v; n++;
}
for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f));
for (let i = 0; i < cur.length; i += 400) write(`${L}/${String(i / 400).padStart(2, '0')}.json`, cur.slice(i, i + 400));
console.log(`${L}: ${n}개 넣음 · 틀림 ${bad} · 채운 것 ${cur.filter(Boolean).length} / ${ko.length}`);

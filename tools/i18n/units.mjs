// 마디 사전 (2026-12-22): 영어 글을 「 · 」 마디로 나누고 숫자를 #1 #2 …로 묶어 zh · ru · es로 옮긴다 (같은 마디는 한 번만)
// units/<언어>.json = { 영어 마디: 번역 } · node tools/i18n/units.mjs → 아직 없는 마디를 보여 준다
//   node tools/i18n/units.mjs put <파일> : 한 줄에 「번호|중국어|러시아어|스페인어」 (번호는 units/todo.json 순서)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = fileURLToPath(new URL('.', import.meta.url)), DIR = path.join(HERE, 'units');
const J = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);
const NUM = /\d+(?:\.\d+)?/g;
export const unit = (s) => { const v = []; return [s.replace(NUM, (m) => { v.push(m); return '#' + v.length; }), v]; };
export const loadUnits = (l) => J(path.join(DIR, l + '.json'), {});
/** 영어 글 → 그 언어 (모르는 마디가 하나라도 있으면 null · part면 그 마디만 영어로) */
export function compose(en, U, part) {
  let miss = false;
  const out = en.split('\n').map((ln) => ln.split(' · ').map((p) => { const [k, v] = unit(p); const lead = /^\s*/.exec(k)[0], tail = /\s*$/.exec(k)[0], c = k.trim(); if (!/[A-Za-z]/.test(c.replace(/<[^>]*>|\$?\{[^}]*\}/g, ''))) return p; const t = U[c]; if (t == null) { miss = true; return p; } return (lead + t + tail).replace(/#(\d+)/g, (_, n) => v[n - 1] ?? _); }).join(' · ')).join('\n');
  return miss && !part ? null : out;
}
export async function sources() { // 번역이 필요한 영어 글 모두
  const rd = (l) => fs.readdirSync(path.join(HERE, l)).sort().flatMap((f) => J(path.join(HERE, l, f), []));
  const en = rd('en'), have = ['zh', 'ru', 'es'].map(rd), out = [];
  en.forEach((e, i) => { if (e && have.some((h) => !h[i])) out.push(e); });
  const te = J(path.join(HERE, 'tpl_en.json'), []), th = ['zh', 'ru', 'es'].map((l) => J(path.join(HERE, `tpl_${l}.json`), []));
  te.forEach((e, i) => { if (e && th.some((h) => !h[i])) out.push(e); });
  const { STAGES } = await import(new URL('../../public/js/data/skillstage.js', import.meta.url).href);
  for (const S of Object.values(STAGES)) for (let st = 2; st <= 5; st++) if (S[st]?.en) out.push(...S[st].en);
  return out;
}
export async function todo() {
  const U = loadUnits('zh'), R = loadUnits('ru'), E = loadUnits('es'), s = new Map();
  for (const t of await sources()) for (const ln of t.split('\n')) for (const p of ln.split(' · ')) { const c = unit(p)[0].trim(); if (/[A-Za-z]/.test(c.replace(/<[^>]*>|\$?\{[^}]*\}/g, '')) && (U[c] == null || R[c] == null || E[c] == null)) s.set(c, (s.get(c) || 0) + 1); }
  return [...s].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(DIR, { recursive: true });
  const TD = path.join(DIR, 'todo.json');
  if (process.argv[2] === 'put') {
    const td = J(TD, []), D = ['zh', 'ru', 'es'].map(loadUnits); let n = 0, bad = 0;
    const shape = (t) => (t.match(/<\/?[a-z][a-z0-9]*|\{\d+\}|\$\{[^}]*\}|#\d+|%|data-\w+=|class=|◆/g) || []).sort().join(' ');
    for (const line of fs.readFileSync(process.argv[3], 'utf8').split('\n')) {
      if (!line.trim()) continue;
      const [i, ...v] = line.split('|'), k = td[+i];
      if (!k || v.length !== 3 || v.some((x) => !x.trim())) { console.log('✗ 꼴', line.slice(0, 120)); bad++; continue; }
      if (v.some((x) => shape(x) !== shape(k))) { console.log('✗ 숫자 · 태그', i, k.slice(0, 90), '→', v.map(shape).join(' / ')); bad++; continue; }
      v.forEach((x, j) => { D[j][k] = x.trim(); }); n++;
    }
    ['zh', 'ru', 'es'].forEach((l, j) => fs.writeFileSync(path.join(DIR, l + '.json'), '{\n' + Object.entries(D[j]).map(([a, b]) => JSON.stringify(a) + ': ' + JSON.stringify(b)).join(',\n') + '\n}\n'));
    console.log(`넣음 ${n} · 틀림 ${bad} · 모두 ${Object.keys(D[0]).length}`);
  } else { const t = await todo(); if (!fs.existsSync(TD) || process.argv[2] === 'new') fs.writeFileSync(TD, JSON.stringify(t, null, 0)); console.log('남은 마디', t.length, t.join('').length, '글자'); }
}

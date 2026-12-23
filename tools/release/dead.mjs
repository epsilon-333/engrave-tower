// 출시 점검 7: 글에는 있는데 아무 일도 안 하는 효과를 찾는다 — node tools/release/dead.mjs
// 각인 · 장비의 mul/add/flag 키가 sim/ 어디에서든 읽히는지 본다
import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '../../public/js'), imp = (f) => import(path.join(R, f));
const { ENGRAVINGS } = await imp('data/engravings.js'), { ITEMS } = await imp('data/items.js'), { AWAKENINGS } = await imp('data/stats.js'), { CORE_FROM } = await imp('data/cores.js');
let src = ''; const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) src += fs.readFileSync(p, 'utf8').replace(/^\s*\/\/.*$/gm, '') + '\n'; } }; walk(path.join(R, 'sim'));
const build = fs.readFileSync(path.join(R, 'sim/build.js'), 'utf8'), rest = src.replace(build, '');
const uses = {}; const add = (k, w) => (uses[k] ??= []).push(w);
const each = (list, who) => { for (const e of list || []) { if (e.type === 'mul' || e.type === 'add') add('키 ' + e.key, who + ' 「' + (e.text || e.desc || '') + '」'); else if (e.type === 'flag') add('표 ' + e.flag, who + ' 「' + (e.text || '') + '」'); if (e.action?.buff?.mods) for (const k of Object.keys(e.action.buff.mods)) add('버프 ' + k, who); } };
for (const [id, e] of Object.entries(ENGRAVINGS)) { each(e.effects, e.name + (CORE_FROM[id] ? '' : '(안 떨어짐)')); for (const k of Object.keys(e.stats || {})) add('스탯 ' + k, e.name); }
for (const it of Object.values(ITEMS)) { each(it.effects, it.name); for (const k of Object.keys(it.stats || {})) add('스탯 ' + k, it.name); }
for (const l of Object.values(AWAKENINGS)) for (const a of l) each(a.effects.map((x) => ({ ...x, text: a.desc })), '각성 ' + a.name);
let bad = 0; for (const [k, who] of Object.entries(uses).sort()) { const key = k.split(' ')[1], inSim = new RegExp(`\\b${key}\\b`).test(rest), inBuild = (build.match(new RegExp(`\\b${key}\\b`, 'g')) || []).length; const ok = k.startsWith('버프') || k.startsWith('표') ? inSim || inBuild : inSim || inBuild > 1; if (!ok) { bad++; console.log(k, `(build ${inBuild})`, who.length, who.slice(0, 6).join(' | ')); } }
console.log(`키 ${Object.keys(uses).length} · 읽는 곳 없음 ${bad}`); process.exitCode = bad ? 1 : 0;

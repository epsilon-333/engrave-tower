// 출시 점검 6: 글과 데이터가 어긋난 곳을 찾는다 — node tools/release/facts.mjs
// 무기가 강화하는 스킬이 게임에 있나 · 글이 말하는 몬스터 · 스킬이 있나 · 「○○에게서 얻는다」가 정말 떨구나 · 의뢰 대상이 사는 곳이 있나
import fs from 'node:fs'; import path from 'node:path';
const D = path.resolve(import.meta.dirname, '../../public/js/data'), imp = (f) => import(path.join(D, f));
const { MONSTERS } = await imp('monsters.js'), { SKILLS, ENGRAVING_SKILLS, engravingSkillFor } = await imp('skills.js'), { ENGRAVINGS } = await imp('engravings.js'), I = await imp('items.js'), G = await imp('goods.js'), S = await imp('sanctums.js');
const bad = [], say = (...a) => bad.push(a.join(' · ')), mon = new Map(Object.entries(MONSTERS).filter(([, m]) => !m.gone).map(([k, m]) => [m.name, k])), gone = new Map(Object.entries(MONSTERS).filter(([, m]) => m.gone).map(([k, m]) => [m.name, k]));
const reach = new Set(); for (const id of Object.keys(ENGRAVINGS)) for (const r of ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon']) { const k = engravingSkillFor(id, r); if (k) reach.add(k); }
// 1. 무기 → 스킬 강화
const items = I.ITEMS || {}; for (const [id, w] of Object.entries(items)) { const b = w.boost || w.weapon?.boost; if (b) for (const k of Object.keys(b)) if (!SKILLS[k]) say('없는 스킬 강화', id, w.name, k); else if (!reach.has(k)) say('얻을 수 없는 스킬 강화', id, w.name, k, SKILLS[k].name); }
// 1-2. 강화 글(bdesc)의 이름 · 숫자가 실제와 같은가
for (const [id, w] of Object.entries(items)) { const b = w.boost, d = w.bdesc; if (!b || !d) continue; const nums = d.match(/\d+(?=%)/g) || []; for (const [k, v] of Object.entries(b)) { if (!d.includes(`「${SKILLS[k]?.name}」`)) say('강화 글에 빠진 스킬', id, w.name, SKILLS[k]?.name, d); if (!nums.includes(String(Math.round(v * 100)))) say('강화 글 숫자 다름', id, w.name, v, d); } }
// 2. 「○○에게서 얻는다」
for (const [id, g] of Object.entries(G.GOODS || {})) { const m = /^(.+?)에게서 얻는다/.exec(g.desc || ''); if (m) for (const n of m[1].split(/ · /)) { const ids = Object.keys(MONSTERS).filter((k) => MONSTERS[k].name === n.trim()); if (ids.length && !ids.some((k) => (G.MONSTER_DROPS[k] || []).some((x) => x[0] === id))) say('떨구지 않는 몬스터', id, g.name, n); const nm = n.replace(/\s*\(.*\)$/, '').trim(); if (!mon.has(nm) && id !== 'wispEssence' /* 밤 도깨비불: 지금은 나오지 않는 옛 물건 */) say(gone.has(nm) ? '없앤 몬스터에게서' : '없는 몬스터 이름', id, g.name, nm); } }
// 3. 성지 의뢰 · 글이 말하는 몬스터가 대상과 같은가
const walk = (o, f, p = '') => { if (!o || typeof o !== 'object') return; f(o, p); for (const k in o) walk(o[k], f, p + '.' + k); };
walk(S, (o, p) => { if (!Array.isArray(o.targets)) return; for (const t of o.targets) { if (!MONSTERS[t]) say('없는 대상', p, o.title, t); else if (MONSTERS[t].gone) say('없앤 대상', p, o.title, t, MONSTERS[t].name); } const nm = o.targets.map((t) => MONSTERS[t]?.name); if (o.text) console.log(`의뢰 ${o.title} [${nm.join(', ')}] ${o.text}`); });
// 4. 스킬 · 각인 설명 속 「이름」
const names = new Set([...Object.values(SKILLS), ...Object.values(ENGRAVINGS), ...Object.values(MONSTERS), ...Object.values(items), ...Object.values(G.GOODS || {})].map((x) => x?.name));
for (const [k, s] of Object.entries(SKILLS)) if (reach.has(k)) for (const m of (s.desc || '').matchAll(/「([^」]+)」/g)) if (!names.has(m[1]) && !/^용언/.test(s.name)) say('설명 속 없는 이름', k, s.name, m[1]);
for (const [k, e] of Object.entries(ENGRAVINGS)) for (const m of (e.desc || e.text || '').matchAll(/「([^」]+)」/g)) if (!names.has(m[1])) say('각인 설명 속 없는 이름', k, e.name, m[1]);
console.log('\n' + bad.join('\n')); console.log(`어긋남 ${bad.length}`); process.exitCode = bad.length ? 1 : 0;

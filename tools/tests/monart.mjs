// 몬스터마다 그림이 이어져 있는지 (2026-12-22: 주석이 줄을 삼켜 사막 전갈 · 망령 · 가시 슬라임이 고블린으로 나왔다)
import { readFileSync } from 'node:fs';
import { MONSTERS } from '../../public/js/data/monsters.js';
import { MONSTER_ART } from '../../public/js/data/art.js';
const sheets = JSON.parse(readFileSync(new URL('../../public/assets/custom/sprites.json', import.meta.url)));
const SKIP = new Set(['townsfolk']); // 화난 주민은 주민 그림으로 그린다
const bad = Object.entries(MONSTERS).filter(([id, d]) => !d.gone && !['dummy', 'target'].includes(d.ai) && !SKIP.has(id) && !MONSTER_ART[id]).map(([id, d]) => `${id} ${d.name}`);
const sp = sheets.sheets.find((s) => s.prefix === 'u_spikeSlime');
if (!sp || sp.anims.hop?.n !== 6 || sp.anims.attack?.n !== 4) bad.push('가시 슬라임 뜀 · 공격 그림');
// 사람 모양 몬스터: 서기 · 걷기 4장과 공격 4장(준비 → 치기 → 뻗은 끝 → 거두기)이 모두 있다 · 이름이 겹치지 않는다
const all = sheets.sheets.map((s) => s.prefix), twice = all.filter((p, i) => all.indexOf(p) !== i); if (twice.length) bad.push('겹친 그림 ' + twice.join(' '));
for (const s of sheets.sheets.filter((s) => s.img === 'mon_people.png')) for (const k of ['idle', 'run', 'attack']) if (s.anims[k]?.n !== 4) bad.push(`${s.prefix} ${k}`);
for (const [id, a] of Object.entries(MONSTER_ART)) if (/^[pcu]_/.test(a.base || '') && !all.includes(a.base)) bad.push(`${id} → ${a.base} 그림 없음`);
if (bad.length) { console.log('FAIL 그림 없는 몬스터:', bad.join(', ')); process.exit(1); }
console.log('ALL OK');

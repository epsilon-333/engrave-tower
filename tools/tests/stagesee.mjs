// 단계마다 눈에 띄는 한 가지(data/stagesee.js) 표 점검: 스킬 · 물건 · 움직임 · 자리 · 색 이름이 모두 있는지 + 실제로 그 단계에서만 사건이 나는지
import { readFileSync } from 'node:fs';
import { SEE } from '../../public/js/data/stagesee.js';
import { SKILLS } from '../../public/js/data/skills.js';
import { SEE_SPEC, StageSeeMethods } from '../../public/js/sim/stagesee.js';
const src = readFileSync(new URL('../../public/js/render/stageseefx.js', import.meta.url), 'utf8'), opal = readFileSync(new URL('../../public/js/render/origfx.js', import.meta.url), 'utf8').match(/OPAL = \{([\s\S]*?)\n\};/)[1];
const names = (re, t) => new Set([...t.matchAll(re)].map((m) => m[1])), PAT = names(/^  (\w+): '/gm, src), VERB = names(/^  (\w+)\(g, f, A/gm, src), PAL = names(/(\w+): \[/g, opal);
{ // 한 스킬의 단계 글이 두 파일(묶음)에 있으면 뒤의 것이 앞의 것을 덮어 글과 동작이 어긋난다
  const { readdirSync } = await import('node:fs'), dir = new URL('../../public/js/data/skillstage/', import.meta.url), at = {};
  for (const f of readdirSync(dir)) if (!/^(index|vars)\.js$/.test(f)) for (const [n, o] of Object.entries(await import(new URL(f, dir).href))) for (const k in o) { if (at[k]) { console.log('FAIL 단계 글이 두 번', k, at[k], f); process.exitCode = 1; } at[k] = f + ':' + n; }
}
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };
for (const id in SEE) {
  ok(SKILLS[id], `${id}: 없는 스킬`);
  for (const q of SEE_SPEC[id]) {
    const t = `${id} ${q.st} ${q.at} ${q.verb} ${q.what}`;
    ok(q.st >= 2 && q.st <= 5, `${t}: 단계`); ok(/^(me|aim|path|hit|first|link)$/.test(q.at), `${t}: 자리`); ok(VERB.has(q.verb), `${t}: 움직임`); ok(PAT.has(q.what), `${t}: 물건`); ok(PAL.has(q.pal), `${t}: 색 ${q.pal}`);
    ok((q.at === 'link') === (q.verb === 'link'), `${t}: 잇기는 link 끼리`); ok(q.verb !== 'trail' || q.at === 'path', `${t}: 길은 path`); ok(Object.values(q.o).every(Number.isFinite), `${t}: 숫자`);
  }
  const run = (cs) => { const n = [], later = []; const w = { ...StageSeeMethods, player: { x: 0, y: 0, aimX: 1, aimY: 0 }, enemies: [], emit: (e) => n.push(e), cpLater: (_, f) => later.push(f), rayLen: () => 100, handAim: () => ({ x: 50, y: 0 }) }, ctx = { id, cs }; w.seeCast(ctx); for (const x of [30, 60, 90]) w.seeHit({ x, y: 0, id: x }, ctx); for (const f of later) f(); return n; };
  ok(!run(1).length, `${id}: 1단계에 나온다`); const a = [2, 3, 4, 5].map((s) => run(s).length); for (const s of new Set(SEE_SPEC[id].map((q) => q.st))) ok(a[s - 2] > (s > 2 ? a[s - 3] : 0), `${id}: ${s}단계가 앞 단계와 같다`);
}
console.log(fails ? `${fails}개 실패` : 'ALL OK'); process.exit(fails ? 1 : 0);

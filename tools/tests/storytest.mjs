// 이야기: 여정을 맡기는 사람(말 걸기 → 하기 → 알리기) · 없앤 부차 기능이 남지 않았는지 · 예전 저장 돌려주기
const root = process.argv[2] || new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { T_FLOOR } = await import(root + '/sim/mapgen.js');
const { newStory } = await import(root + '/data/story.js');
const { journeyNow, JOURNEY, GIVERS } = await import(root + '/data/journey.js');
let bad = 0;
const ok = (c, t) => { if (!c) { bad++; console.log('FAIL', t); } };
const b = computeBuild({ race: 'knight', level: 30, alloc: { str: 30 }, engravings: {}, gear: { weapon: 'rustySword' } });

// 1) 없앤 것 (2026-12-25): 이끼 동굴에 사람 · 막힌 길 · 석판 · 제단이 없고 숨은 방까지 걸어간다 · 바깥에 파는 흙이 없다
{
  const w = new World({ build: b, mode: 'field', zoneId: 'cave', seed: 1, story: newStory(), codex: {} });
  ok(!w.objects.some((o) => ['npc', 'barrier', 'lore', 'shrine', 'journal', 'dig'].includes(o.kind)), '이끼 동굴: 없앤 것이 남지 않았다');
  const m = w.map, seen = new Uint8Array(w.tw * w.th), q = [m.start.y * w.tw + m.start.x]; seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) for (const d of [1, -1, w.tw, -w.tw]) { const j = q[h] + d; if (!seen[j] && w.tiles[j] === T_FLOOR) { seen[j] = 1; q.push(j); } }
  for (const r of m.regionInfo) ok(seen[r.y * w.tw + r.x] || w.tiles[r.y * w.tw + r.x] !== T_FLOOR, `이끼 동굴: ${r.name}까지 걸어간다`);
}
{
  const { buildOverworld, WORLD_ZONE } = await import(root + '/data/maps/overworld.js');
  const life = { bag: {}, tools: { axe: 1 }, nodes: {}, chopped: {}, farm: {}, fishLog: {} };
  const w = new World({ build: b, mode: 'field', zone: WORLD_ZONE, zoneId: 'world', seed: 7, map: buildOverworld(WORLD_ZONE), life, codex: {} });
  ok(!w.objects.some((o) => ['lore', 'shrine', 'dig', 'journal'].includes(o.kind)), '바깥: 석판 · 제단 · 파는 흙 없음');
}
// 2) 예전 저장: 없앤 것은 금화로 · 도감 점수는 그대로
{
  const { refundRemoved } = await import(root + '/data/removed.js'), { codexPoints } = await import(root + '/data/codex.js');
  const s = { gold: 10, bag: { clay: 4, scroll_fly: 2, wood: 3 }, chest: { scroll_light: 1 }, tools: { axe: 2, shovel: 3 }, artifacts: { oldPot: true, starStone: true }, knack: { n: { fish: 7 }, got: { cook: true, haggler: true } }, nodes: { d3: 1, n4: 2 }, codex: { kills: {}, lore: ['a', 'b', 'c'], journals: {} }, story: { items: { rustyKey: 1 }, flags: { chiefMet: true, chiefTower: true, 'open:ironGate': true } } };
  const g = refundRemoved(s);
  ok(g === 4 * 5 + 75 + 310 + 200 + 600 && s.gold === 10 + g, `돌려준 금화 ${g}`);
  ok(s.bag.floatPotion === 2 && s.bag.wood === 3 && !s.tools.shovel && s.tools.axe === 2 && !s.artifacts && s.knack.n.fish === 7 && !s.knack.got && !s.nodes.d3 && s.nodes.n4, '없앤 것만 치웠다');
  ok(codexPoints(s) === 3 + 4 + 3, `도감 점수는 그대로 ${codexPoints(s)}`);
  ok(refundRemoved(s) === 0 && codexPoints(s) === 10, '두 번 돌려주지 않는다');
  const q = { gold: 0, bag: {}, abilities: { waterBlessing: true }, learned: ['dive', 'sweep'], effects: [{ id: 'waterBreath' }], codex: { kills: {}, places: { 'palace:용궁': 1 } }, zoneMemory: { seabed: {}, world: {} }, jobs: { eil: { dg: 'palace' }, gar: { kind: 'kill' } } }, was = codexPoints(q);
  refundRemoved(q); ok(q.bag.pearl === 1 && !q.abilities && q.learned.length === 1 && !q.effects.length && !q.zoneMemory.seabed && !q.jobs.eil && q.jobs.gar && codexPoints(q) === was, '바닷속: 진주를 돌려주고 기술 · 기록만 치운다');
  const { CORE_FROM } = await import(root + '/data/cores.js'), { MONSTERS } = await import(root + '/data/monsters.js');
  const lost = Object.entries(CORE_FROM).filter(([, m]) => !MONSTERS[m] || MONSTERS[m].gone); ok(!lost.length, `없앤 몬스터에게 묶인 핵 ${lost.length} ${lost}`);
}

// 5) 여정을 맡기는 사람: 말 걸기 → 하기 → 알리기 (새 저장만)
{
  const s = { npcJourney: 1, journey: {}, codex: { kills: {} }, story: newStory(), climb: {} };
  let J = journeyNow(s);
  ok(J.step.id === 'hunt' && J.stage === 'talk' && !J.done, '처음: 촌장에게 말 걸기');
  s.jAccept = { hunt: 1 }; J = journeyNow(s);
  ok(J.stage === 'do', '말을 걸면 사냥이 걸린다');
  const huntCheck = JOURNEY[0].check; JOURNEY[0].check = () => true; J = journeyNow(s);
  ok(J.stage === 'report' && !J.done, '사냥을 마치면 촌장에게 알리기 (자동 보상 없음)');
  JOURNEY[0].check = huntCheck;
  const old = { journey: {}, codex: { kills: {} }, story: newStory(), climb: {} };
  ok(journeyNow(old).stage === 'do', '예전 저장은 지금처럼 바로');
  ok(JOURNEY.filter((j) => j.giver).every((j) => GIVERS[j.giver] && j.talk?.length && (j.autoReport || j.report?.length)), '맡기는 여정마다 대사');
}

console.log(bad ? `${bad} FAIL` : 'ALL OK');
process.exit(bad ? 1 : 0);

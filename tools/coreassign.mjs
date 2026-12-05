// 핵 → 몬스터 다시 배정 (2026-12-05): 핵(각인) 등급은 그대로 두고, 떨구는 몬스터를 그 몬스터의 세기에 맞춘다
//   node tools/coreassign.mjs        → 바뀔 것만 보여 준다
//   node tools/coreassign.mjs gen    → public/js/data/coremap.js 에 쓴다
// 세기 = 처음 만나는 곳의 레벨(들판 · 던전 · 탑 층 권장) + 정예 8 · 보스 15 → 색 등급 (POWER_CUT)
// 규칙: 한 몬스터의 핵 등급은 이웃한 두 색 안 · 세기 등급 ±1 안 · 부산물 · 정해 둔 핵(coreFrom)은 되도록 그 몬스터에 남긴다
//       핵이 하나도 없는 몬스터가 생기지 않게 · 옮길 때는 같은 테마 · 같은 재료 계열 · 핵이 적은 몬스터부터
import { writeFileSync } from 'node:fs';
const root = new URL('../public/js', import.meta.url).href;
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { MONSTERS, ZONES, ALL_ZONES } = await import(root + '/data/monsters.js');
const { ACTS } = await import(root + '/data/climb.js');
const { DUNGEONS, DUNGEON_BOSSES } = await import(root + '/data/dungeons.js');
const { BIOME_LIST, ENTRANCES } = await import(root + '/data/maps/overworld.js');
const { PART_LIST } = await import(root + '/data/monsterparts.js');
const { RAIDS } = await import(root + '/data/raid.js');
const { LABY_ZONE, PALACE_ZONE } = await import(root + '/data/maps/interiors.js');
const C = await import(root + '/data/cores.js');
const { themeOf } = await import(root + '/data/coreasc.js');

export const POWER_CUT = [12, 24, 38, 52]; // 이 세기 이상이면 초록 · 파랑 · 보라 · 금색
const RANK = (m) => (MONSTERS[m]?.boss ? 15 : MONSTERS[m]?.elite || DUNGEON_BOSSES[m] ? 8 : 0);

// 1) 몬스터마다 처음 만나는 곳의 레벨
const LV = {};
const put = (id, l) => { if (!id || l == null || !MONSTERS[id]) return; const o = C.coreOwner(id), p = l + RANK(id); LV[o] = Math.min(LV[o] ?? 999, p); }; // 세기는 그 자리에 나오는 판(정예 · 보스)으로
for (const b of BIOME_LIST) for (const id of b.pool || []) put(id, b.lv?.[0]);
for (const [k, en] of Object.entries(ENTRANCES)) { const d = DUNGEONS[k]; if (!d) continue; const z = ZONES.find((x) => x.id === en.theme); for (const id of en.pool || z?.pool || []) put(id, d.lv); put(d.boss, d.lv + 2); }
for (const a of ACTS) { const z = ALL_ZONES.find((x) => x.id === a.zone); for (const id of z.pool) put(id, a.rec); put(z.elite, a.rec + 2); put(a.guardian, a.rec + 4); put(a.lord, a.rec + 9); }
for (const r of Object.values(RAIDS)) put(r.boss, r.rec);
for (const z of [LABY_ZONE, PALACE_ZONE]) { for (const id of z.pool || []) put(id, z.rec); put(z.elite, z.rec + 2); }
const powerOf = (m) => LV[m] ?? null;
const gradeOf = (p) => 1 + POWER_CUT.filter((t) => p >= t).length;
const PG = {}; for (const m of Object.keys(C.BASE_FROM).map((e) => C.BASE_FROM[e])) { const p = powerOf(m); if (p != null) PG[m] = gradeOf(p); }

// 2) 처음 배정(BASE_FROM)에서 시작
const FROM = { ...C.BASE_FROM }, G = (e) => ENGRAVINGS[e].grade;
const fixed = new Set([...PART_LIST.map((p) => p.eng), ...Object.keys(ENGRAVINGS).filter((e) => ENGRAVINGS[e].coreFrom)]);
const coresOf = (m) => Object.keys(FROM).filter((e) => FROM[e] === m);
const mons = [...new Set(Object.values(FROM))];
const span = (gs) => (gs.length ? Math.max(...gs) - Math.min(...gs) : 0);
// 이 몬스터가 이 등급들을 가져도 되나: 세기 ±1 · 이웃한 두 색 안
const okSet = (m, gs) => span(gs) <= 1 && (PG[m] == null || gs.every((g) => Math.abs(g - PG[m]) <= 1));
// 3) 몬스터마다 남길 것 고르기: 세기 등급을 가운데로 한 두 색 창 중 남는 것이 많은 쪽 (부산물 · 정해 둔 것을 먼저 센다)
const out = [];
for (const m of mons) {
  const cs = coresOf(m); let best = null;
  const los = PG[m] != null ? [PG[m] - 1, PG[m]] : [1, 2, 3, 4]; // 세기를 모르면 가장 많이 남는 두 색
  for (const lo of los) {
    const keep = cs.filter((e) => G(e) === lo || G(e) === lo + 1), sc = keep.filter((e) => fixed.has(e)).length * 10 + keep.length + (lo === PG[m] ? 0.1 : 0) - (PG[m] == null ? 0 : 0);
    if (!best || sc > best.sc) best = { keep, sc };
  }
  for (const e of cs) if (!best.keep.includes(e)) out.push(e);
}
// 4) 쫓겨난 핵을 맞는 몬스터로: 같은 테마 · 재료 계열 · 핵이 적은 곳
const echoMons = {};
for (const [mid, d] of Object.entries(MONSTERS)) { if (!d.echo || C.coreOwner(mid) !== mid) continue; for (const k of [d.echo.id, d.part, d.condEcho?.id].filter(Boolean)) (echoMons[k] ||= []).push(mid); }
const themesOf = (m) => new Set(coresOf(m).map(themeOf));
const strong = (m) => !!(MONSTERS[m]?.elite || MONSTERS[m]?.boss || DUNGEON_BOSSES[m]);
const cap = (m) => (strong(m) ? 5 : 2);
for (const e of out) delete FROM[e];
const pool = Object.keys(PG); // 세기를 아는 몬스터만 받는다
for (const e of out.sort((a, b) => G(b) - G(a) || (a < b ? -1 : 1))) {
  const g = G(e), th = themeOf(e), bt = MONSTERS[C.BASE_FROM[e]]?.trait, rec = new Set(Object.keys(ENGRAVINGS[e].recipe || {}).flatMap((k) => echoMons[k] || []));
  const cands = pool.filter((m) => okSet(m, [...coresOf(m).map(G), g]));
  const score = (m) => { const n = coresOf(m).length; return n / cap(m) * 2 + (n >= cap(m) ? 6 : 0) - (themesOf(m).has(th) ? 2 : 0) - (rec.has(m) ? 1 : 0) + Math.abs(g - PG[m]) * 0.8 - (bt && MONSTERS[m].trait === bt ? (ENGRAVINGS[e].coreFrom ? 5 : 1.5) : 0); }; // 원래 몬스터와 같은 특성(치유사 · 방패 …)이면 먼저
  const m = cands.sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0];
  FROM[e] = m || C.BASE_FROM[e]; // 맞는 곳이 없으면 그대로
}
// 5) 핵이 없어진 몬스터: 여유 있는 몬스터(둘 이상)에게서 맞는 핵 하나를 데려온다
for (const m of mons) {
  if (coresOf(m).length) continue;
  const give = Object.keys(FROM).filter((e) => !fixed.has(e) && coresOf(FROM[e]).length > 1 && okSet(m, [G(e)]) && okSet(FROM[e], coresOf(FROM[e]).filter((x) => x !== e).map(G)))
    .sort((a, b) => coresOf(FROM[b]).length - coresOf(FROM[a]).length || Math.abs(G(a) - (PG[m] ?? G(a))) - Math.abs(G(b) - (PG[m] ?? G(b))) || (a < b ? -1 : 1));
  if (give[0]) FROM[give[0]] = m;
}

// 결과
const MAP = {}; for (const [e, m] of Object.entries(FROM)) if (m !== C.BASE_FROM[e]) MAP[e] = m;
const bad = [...new Set(Object.values(FROM))].filter((m) => !okSet(m, coresOf(m).map(G)));
const empty = mons.filter((m) => !coresOf(m).length);
const byG = {}; for (const m of Object.keys(PG)) { const gs = coresOf(m).map(G); if (gs.length) byG[PG[m]] = (byG[PG[m]] || 0) + 1; }
console.log(`옮김 ${Object.keys(MAP).length} · 규칙 어김 ${bad.length}${bad.length ? ' ' + bad.join(',') : ''} · 핵 없는 몬스터 ${empty.length}${empty.length ? ' ' + empty.join(',') : ''}`);
if (process.argv[2] !== 'gen') { for (const [e, m] of Object.entries(MAP).slice(0, 40)) console.log(`  ${ENGRAVINGS[e].name}(${G(e)}) ${MONSTERS[C.BASE_FROM[e]]?.name}(${PG[C.BASE_FROM[e]] ?? '?'}) → ${MONSTERS[m].name}(${PG[m] ?? '?'})`); }
else {
  const body = Object.entries(MAP).sort().map(([e, m]) => `  ${e}: '${m}',`).join('\n');
  writeFileSync(new URL('../public/js/data/coremap.js', import.meta.url), `// node tools/coreassign.mjs gen 으로 만든다 (손으로 고치지 않는다)\n// 핵 → 떨구는 몬스터: 몬스터 세기에 맞춰 옮긴 것만 (핵 등급은 그대로 · 한 몬스터의 핵은 이웃한 두 색 안)\nexport const CORE_MAP = {\n${body}\n};\n`);
  console.log('public/js/data/coremap.js');
}
if (process.argv[2] === 'fixed') for (const e of Object.keys(MAP).filter((x) => fixed.has(x))) console.log(`  [고정] ${ENGRAVINGS[e].name}(${G(e)}) ${MONSTERS[C.BASE_FROM[e]]?.name}(${PG[C.BASE_FROM[e]] ?? '?'}) → ${MONSTERS[MAP[e]].name}(${PG[MAP[e]] ?? '?'})`);

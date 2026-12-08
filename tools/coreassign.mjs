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
const { themeOf, themeStrict, textThemes } = await import(root + '/data/coreasc.js');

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

// 6) 몬스터 성격에 맞는 핵만 (2026-12-08 · 사용자: 「멧돼지가 왜 시간감속장을 쓰니」)
//    성격 = 이름에 든 말(불 · 얼음 · 독 …) · 짐승 · 무기 든 자 · 상태이상 · 그 몬스터의 부산물 · 정해 둔 핵의 테마
const BEAST = /멧돼지|늑대|랩터|곰|거미|전갈|딱정벌레|도마뱀|박쥐|워골|말벌|벌레|개구리|거머리|하피|예티|오우거|트롤|뱀|두더지|쥐|새|짐승|갑충|사마귀/;
const ARMED = /고블린|오크|도적|기사|궁수|족장|병|파수|수문장|전사|사냥꾼|악귀|골렘|기수/;
const ST_TH = { poison: ['poison'], burn: ['fire'], chill: ['ice'], bleed: ['blood'], slow: ['slime', 'sand'], curse: ['curse'], shock: ['bolt'] };
const fitOf = (m) => {
  const d = MONSTERS[m] || {}, nm = DUNGEON_BOSSES[m]?.name || d.name || '', f = new Set(textThemes(nm));
  if (BEAST.test(nm)) { f.add('beast'); f.add('blood'); }
  if (ARMED.test(nm)) { f.add('metal'); f.add('beast'); }
  for (const t of ST_TH[d.status] || []) f.add(t);
  if (d.proj?.status) for (const t of ST_TH[d.proj.status] || []) f.add(t);
  for (const e of Object.keys(FROM)) if (FROM[e] === m && fixed.has(e)) { const t = themeStrict(e); if (t) f.add(t); }
  if (!f.size) f.add(d.type === 'mag' ? 'curse' : 'beast');
  if ((d.boss || DUNGEON_BOSSES[m]) && !/슬라임|점액|정령|망령|유령|혼/.test(nm)) f.add('metal');
  return f;
};
const FIT = {}; for (const m of new Set([...pool, ...mons])) FIT[m] = fitOf(m);
const fits = (e, m) => { const t = themeStrict(e); return !t || FIT[m]?.has(t); };
for (const e of Object.keys(FROM).filter((x) => !fixed.has(x) && !fits(x, FROM[x])).sort((a, b) => G(b) - G(a) || (a < b ? -1 : 1))) {
  const g = G(e), cs = pool.filter((m) => m !== FROM[e] && fits(e, m));
  const score = (m) => { const n = coresOf(m).length; return (okSet(m, [...coresOf(m).map(G), g]) ? 0 : 30) + Math.abs(g - PG[m]) * 2 + n / cap(m) * 3 + (n >= cap(m) ? 12 + (n - cap(m)) * 6 : 0); };
  const m = cs.sort((a, b) => score(a) - score(b) || (a < b ? -1 : 1))[0];
  if (m) FROM[e] = m;
}
// 7) 핵이 없어진 몬스터: 어울리는 핵을 둘 이상 가진 몬스터에게서 하나
for (const m of mons) {
  if (coresOf(m).length) continue;
  const give = Object.keys(FROM).filter((e) => !fixed.has(e) && fits(e, m) && coresOf(FROM[e]).length > 1 && okSet(m, [G(e)]))
    .sort((a, b) => coresOf(FROM[b]).length - coresOf(FROM[a]).length || (a < b ? -1 : 1));
  if (give[0]) FROM[give[0]] = m;
}
if (process.argv[2] === "bad") for (const m of [...new Set(Object.values(FROM))].filter((m) => !okSet(m, coresOf(m).map(G)))) console.log(MONSTERS[m].name, PG[m], coresOf(m).map((e) => ENGRAVINGS[e].name + G(e) + (fixed.has(e) ? "*" : "")).join(" "));
const misfit = Object.keys(FROM).filter((e) => !fits(e, FROM[e]));

// 결과
const MAP = {}; for (const [e, m] of Object.entries(FROM)) if (m !== C.BASE_FROM[e]) MAP[e] = m;
const bad = [...new Set(Object.values(FROM))].filter((m) => !okSet(m, coresOf(m).map(G)));
const empty = mons.filter((m) => !coresOf(m).length);
const byG = {}; for (const m of Object.keys(PG)) { const gs = coresOf(m).map(G); if (gs.length) byG[PG[m]] = (byG[PG[m]] || 0) + 1; }
console.log(`안 어울림 ${misfit.length}${misfit.length ? ' ' + misfit.map((e) => ENGRAVINGS[e].name + '→' + MONSTERS[FROM[e]]?.name).join(', ') : ''}`);
console.log(`옮김 ${Object.keys(MAP).length} · 규칙 어김 ${bad.length}${bad.length ? ' ' + bad.join(',') : ''} · 핵 없는 몬스터 ${empty.length}${empty.length ? ' ' + empty.join(',') : ''}`);
if (process.argv[2] !== 'gen') { for (const [e, m] of Object.entries(MAP).slice(0, 40)) console.log(`  ${ENGRAVINGS[e].name}(${G(e)}) ${MONSTERS[C.BASE_FROM[e]]?.name}(${PG[C.BASE_FROM[e]] ?? '?'}) → ${MONSTERS[m].name}(${PG[m] ?? '?'})`); }
else {
  const body = Object.entries(MAP).sort().map(([e, m]) => `  ${e}: '${m}',`).join('\n');
  writeFileSync(new URL('../public/js/data/coremap.js', import.meta.url), `// node tools/coreassign.mjs gen 으로 만든다 (손으로 고치지 않는다)\n// 핵 → 떨구는 몬스터: 몬스터 세기에 맞춰 옮긴 것만 (핵 등급은 그대로 · 한 몬스터의 핵은 이웃한 두 색 안)\nexport const CORE_MAP = {\n${body}\n};\n`);
  console.log('public/js/data/coremap.js');
}
if (process.argv[2] === 'fixed') for (const e of Object.keys(MAP).filter((x) => fixed.has(x))) console.log(`  [고정] ${ENGRAVINGS[e].name}(${G(e)}) ${MONSTERS[C.BASE_FROM[e]]?.name}(${PG[C.BASE_FROM[e]] ?? '?'}) → ${MONSTERS[MAP[e]].name}(${PG[MAP[e]] ?? '?'})`);

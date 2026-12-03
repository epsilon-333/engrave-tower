// 핵 체계 (2026-12-03): 각인은 몬스터가 떨군 핵으로 얻는다 · 중복은 강화 · 예전 저장 옮기기 · 몬스터가 자기 핵 스킬을 쓴다
import { ENGRAVINGS } from '../../public/js/data/engravings.js';
import { MONSTERS, ZONES } from '../../public/js/data/monsters.js';
import { computeBuild } from '../../public/js/sim/build.js';
import { World } from '../../public/js/sim/world.js';
import { generateField } from '../../public/js/sim/mapgen.js';
import { CORE_FROM, MONSTER_CORES, CORE_RATE, CORE_LV_MAX, coreMul, rollCore, gainCore, migrateCores, isRaceCore, coreName } from '../../public/js/data/cores.js';
import { monCoreSkills } from '../../public/js/sim/moncores.js';
import { newSave, raceCoreIds, grantDailyRaceCore, toLoadout } from '../../public/js/save.js';

let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };

// 1) 모든 각인은 얻는 길이 있다: 몬스터 핵 · 종족의 핵 · 숨은 각인
for (const [id, e] of Object.entries(ENGRAVINGS)) ok(CORE_FROM[id] || isRaceCore(id) || e.hidden, `${id}: 얻는 길이 없다`);
for (const [id, m] of Object.entries(CORE_FROM)) ok(MONSTERS[m], `${id}: 떨구는 몬스터 ${m} 없음`);
ok(coreName(Object.keys(CORE_FROM)[0]).endsWith('의 핵'), '핵 이름');
// 들판 · 던전 몬스터는 모두 핵이 있다
for (const z of ZONES) for (const m of [...z.pool, z.elite].filter(Boolean)) ok((MONSTER_CORES[m] || MONSTER_CORES[Object.keys(MONSTER_CORES).find((k) => k === m)] || []).length || rollCore(m, 'boss', () => 0), `${z.id}/${m}: 핵 없음`);

// 2) 떨어질 확률
{
  const m = Object.keys(MONSTER_CORES)[0];
  let r = 0; const rnd = (() => { let x = 1; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })();
  for (let i = 0; i < 20000; i++) if (rollCore(m, 'normal', rnd)) r++;
  ok(Math.abs(r / 20000 - CORE_RATE.normal) < 0.008, `보통 확률 ${r / 20000}`);
  ok(rollCore(m, 'boss', () => 0.2) && !rollCore(m, 'elite', () => 0.2), '보스 25% · 정예 10%');
}

// 3) 얻기 · 강화 · 금화
{
  const s = newSave('orc'), eid = Object.keys(CORE_FROM)[5];
  let r = gainCore(s, eid); ok(r.isNew && s.owned[eid] === 1 && s.coreLv[eid] === 1, '처음 얻음');
  for (let i = 2; i <= CORE_LV_MAX; i++) { r = gainCore(s, eid); ok(!r.isNew && r.lv === i, `${i}단계`); }
  const g0 = s.gold; r = gainCore(s, eid); ok(r.gold > 0 && s.gold === g0 + r.gold && s.coreLv[eid] === CORE_LV_MAX, '최고 단계면 금화');
  ok(Math.abs(coreMul(5) - 1.32) < 1e-9, '5단계 +32%');
  // 단계가 능력치에 붙는다
  const id = Object.keys(ENGRAVINGS).find((k) => Object.values(ENGRAVINGS[k].stats || {}).some((v) => v >= 4) && CORE_FROM[k]);
  const st = Object.keys(ENGRAVINGS[id].stats).find((k) => ENGRAVINGS[id].stats[k] >= 4);
  const lo = (lv) => ({ ...toLoadout({ ...s, slots: { head: id }, coreLv: { [id]: lv } }) });
  const b1 = computeBuild(lo(1)), b5 = computeBuild(lo(5));
  ok(b5.stats[st] > b1.stats[st], `${id} 5단계 ${st} ${b1.stats[st]} → ${b5.stats[st]}`);
}

// 4) 종족 성지 일일 의뢰: 종족 스킬의 핵
{
  const s = newSave('orc'), L = raceCoreIds('orc');
  ok(L.length >= 10, `오크 종족 핵 ${L.length}`);
  const got = new Set(); for (let i = 0; i < L.length; i++) got.add(grantDailyRaceCore(s, () => 0).eid);
  ok(got.size === L.length, '없는 것부터 하나씩');
}

// 5) 예전 저장: 잔향 → 금화 · 증표 → 숨은 핵 · 가진 각인은 1단계
{
  const s = { owned: { m_orcWarlord: 1 }, echoes: { goo: 10, hx_gale: 1 }, gold: 0 };
  const g = migrateCores(s, (ex) => (ex.startsWith('hx_') ? 'h_' + ex.slice(3) : null));
  ok(g > 0 && s.gold === g && !Object.keys(s.echoes).length, '잔향은 금화로');
  ok(s.owned.h_gale === 1 && s.coreLv.m_orcWarlord === 1 && s.cores === 1, '증표 → 핵 · 1단계');
  ok(migrateCores(s) === 0, '한 번만');
}

// 6) 처치하면 핵이 떨어진다 (보스 · 정예 확률대로) · 몬스터가 자기 핵 스킬을 쓰고 맞힌다
{
  const zone = ZONES[0], map = generateField(zone, 3, 0, null);
  const w = new World({ build: computeBuild({ race: 'orc', level: 10, alloc: { vit: 10 }, engravings: {}, gear: {} }), mode: 'field', zone, zoneId: zone.id, seed: 3, map });
  let drops = 0;
  for (let i = 0; i < 400; i++) { const e = w.makeEnemy(zone.pool[0], w.player.x + 300, w.player.y); w.enemies.push(e); e.hp = 0; w.killEnemy(e); }
  drops = w.drops.filter((d) => d.kind === 'core').length;
  ok(drops >= 4 && drops <= 30, `보통 몬스터 400마리 → 핵 ${drops}개 (약 12)`);
  ok(!w.drops.some((d) => d.kind === 'echo'), '잔향은 더 떨어지지 않는다');
  // 핵 스킬
  const shapes = {};
  for (const id of Object.keys(MONSTERS)) for (const x of monCoreSkills(id)) shapes[x.shape] = 1;
  ok(['dash', 'ray', 'circle', 'nova', 'buff'].every((k) => shapes[k]), `모양 ${Object.keys(shapes)}`);
  const mid = Object.keys(MONSTERS).find((id) => !MONSTERS[id].boss && MONSTERS[id].elite && monCoreSkills(id).some((x) => x.shape === 'circle'));
  w.enemies = []; w.drops = [];
  const e = w.makeEnemy(mid, w.player.x + 60, w.player.y); w.enemies.push(e); w.aggro(e);
  e.mc = { s: monCoreSkills(mid).find((x) => x.shape === 'circle'), cd: 0, t: 0, strong: true };
  const hp0 = w.player.hp; let cast = false;
  w.player.invuln = 0;
  for (let i = 0; i < 120; i++) { w.step({ moveX: 0, moveY: 0 }); if (e.mc.t > 0) cast = true; w.player.hp = Math.max(w.player.hp, 1); }
  ok(cast, `${mid}: 핵 스킬을 썼다`);
  ok(w.player.hp < hp0, `${mid}: 가만히 서 있으면 맞는다 (${hp0} → ${Math.round(w.player.hp)})`);
}

console.log(fails ? `FAIL ${fails}` : 'ALL OK');
process.exit(fails ? 1 : 0);

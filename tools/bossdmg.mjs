// 탑 보스 피해 맞추기 (2026-12-16 사용자: 30층 수호자가 5층과 비슷하게 때렸다)
// 보스 층마다 권장 레벨 오크(근력 · 체력 반반 · 맨몸)가 가만히 서서 40초 맞고, 제대로 맞은 대(최대 체력 2% 넘는 것 · 지속 피해 틱은 뺀다)의 평균을 최대 체력 비율로 잰다.
// 쉬워지게는 하지 않는다(보정 1 아래 없음). 목표 = 5층 값 × (1 + 0.035 × (층 - 5)), 50층에서 멈춘다 → 30층은 5층의 약 1.9배.
// node tools/bossdmg.mjs        재기만
// FLOORS=65 node tools/bossdmg.mjs gen  그 층만
// node tools/bossdmg.mjs gen    public/js/data/bossdmg.js 에 쓴다 (나눠서 나란히 돌릴 때는 OUT=파일 로 따로 쓰고 합친다)
import { writeFileSync } from 'node:fs';
const root = new URL('../public/js/', import.meta.url).href;
const { World } = await import(root + 'sim/world.js');
const { computeBuild } = await import(root + 'sim/build.js');
const { ALL_ZONES } = await import(root + 'data/monsters.js');
const { buildClimbFloor } = await import(root + 'sim/climbmap.js');
const C = await import(root + 'data/climb.js');
const { BOSS_DMG_K } = await import(root + 'data/bossdmg.js');
if (process.argv[2] !== 'check') for (const k of Object.keys(BOSS_DMG_K)) if (!process.env.FLOORS || process.env.FLOORS.split(',').includes(k)) delete BOSS_DMG_K[k]; // 보정 없이 잰다 (check: 지금 보정으로)
const GEN = process.argv[2] === 'gen', T = 40, SEEDS = [3, 7];
const floors = []; for (let f = 5; f <= 100; f += 5) if (!process.env.FLOORS || f === 5 || process.env.FLOORS.split(',').includes('' + f)) floors.push(f); // FLOORS=65 처럼 주면 그 층만 다시 잰다 (5층은 기준)
function measure(f, seed) {
  const lv = C.recLevel(f);
  const b = computeBuild({ race: 'orc', level: lv, alloc: { str: lv, vit: lv }, engravings: {}, gear: {} });
  const z = ALL_ZONES.find((x) => x.id === C.actOf(f).zone), run = { f, seed };
  const w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed, map: buildClimbFloor(z, seed, f, C.floorKind(f)), tower: { f }, climb: { run, f, kind: C.floorKind(f) } });
  const hits = []; let boss = null;
  for (let i = 0; i < T * 60; i++) {
    boss = w.climb?.boss || boss; if (boss) boss.hp = boss.maxHp;
    const h0 = w.player.hp; w.player.ccT = 0; w.player.invuln = 0; w.player.buffs.skyWalk ||= { t: 1e9, max: 1e9, mods: {} }; // 하늘에 떨어지는 건 맞은 대가 아니다 (60층 고래가 밀어 떨어뜨린다)
    w.step(boss ? { moveX: 0, moveY: 0, aimX: boss.x, aimY: boss.y, attack: false } : { moveX: 0, moveY: 0, aimX: 0, aimY: 0 });
    const d = h0 - w.player.hp; if (d > 0) hits.push(d / w.d.maxHp * 100);
    w.player.hp = w.d.maxHp;
    for (const e of w.enemies) if (e !== boss && !e.def?.boss) e.dead = true;
  }
  hits.sort((a, c) => c - a);
  const big = hits.filter((x) => x >= 2); // 지속 피해 틱은 빼고 제대로 맞은 대만
  if (process.env.DBG) console.log(f, seed, 'n', hits.length, 'max', (hits[0]||0).toFixed(1), hits.slice(0, 12).map((x) => x.toFixed(1)).join(' '));
  return { name: boss?.def.name || '?', v: big.length ? big.reduce((a, c) => a + c, 0) / big.length : 0 };
}
const meas = () => floors.map((f) => { const ms = SEEDS.map((s) => measure(f, s)); return { f, name: ms[0].name, v: ms.reduce((a, m) => a + m.v, 0) / ms.length }; });
const target = (f, base) => base * (1 + 0.035 * (Math.min(50, f) - 5));
let rows = meas();
const base = rows[0].v, out = { ...BOSS_DMG_K }, best = {};
if (GEN) for (let round = 0; round < 3; round++) { // 세지면 작은 대도 2%를 넘어 평균이 흔들린다 → 세 번 다시 잰다
  for (const r of rows) out[r.f] = +(Math.max(1, Math.min(4, (out[r.f] || 1) * (r.v > 0 ? target(r.f, base) / r.v : 1)))).toFixed(2);
  Object.assign(BOSS_DMG_K, out); rows = meas();
  for (const r of rows) { const d = Math.abs(r.v / target(r.f, base) - 1); if (!(best[r.f]?.d <= d)) best[r.f] = { d, k: out[r.f], r }; } // 오르내리면 목표에 가장 가까웠던 값을 쓴다
}
if (GEN) rows = rows.map((r) => { out[r.f] = best[r.f].k; return best[r.f].r; });
for (const r of rows) console.log(String(r.f).padStart(3), r.name.padEnd(12), '잰 값', r.v.toFixed(1) + '%', '목표', target(r.f, base).toFixed(1) + '%', '보정', out[r.f] || 1);
if (GEN) {
  writeFileSync(process.env.OUT || new URL('../public/js/data/bossdmg.js', import.meta.url), `// 탑 보스 피해를 층에 맞춘다 (2026-12-16 사용자: 30층 수호자가 5층과 비슷하게 때렸다)
// 손으로 고치지 않는다: node tools/bossdmg.mjs gen 이 보스 층마다 실제로 맞아 보고 쓴다 (층 → 피해 배율)
export const BOSS_DMG_K = ${JSON.stringify(out)};
`);
  console.log('썼다: ' + (process.env.OUT || 'public/js/data/bossdmg.js'));
}

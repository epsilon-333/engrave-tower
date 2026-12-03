// 지원 각인 10개 (2026-12-03, data/supporteng.js): 회복 · 보호막(1초에 최대 체력 1%씩 줄어든다) · 정화 · 방벽 · 패시브
const root = new URL('../../public/js', import.meta.url).href;
const { World, SHIELD_DECAY } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { SUP_ENGS } = await import(root + '/data/supporteng.js');
const { CORE_FROM } = await import(root + '/data/cores.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };

ok(SUP_ENGS.length === 10, `지원 각인 10개 (${SUP_ENGS.length})`);
for (const [id] of SUP_ENGS) { ok(ENGRAVINGS[id], `${id} 각인`); ok(CORE_FROM[id], `${id}: 핵을 떨구는 몬스터`); }

const mk = (eng) => {
  const b = computeBuild({ race: 'orc', level: 30, alloc: { vit: 20 }, engravings: { head: eng }, gear: {} });
  const w = new World({ build: b, mode: 'field', zoneId: 'world', seed: 5 }); w.enemies = []; return w;
};
const idle = { moveX: 0, moveY: 0, attack: false };
const run = (w, sec) => { for (let i = 0; i < sec * 60; i++) { w.step(idle); w.events.length = 0; } };
const cast = (w, sk, until = null) => { w.player.res = 100; w.player.cds = {}; w.castSkillId(sk, 0); for (let i = 0; i < 60; i++) { w.step(idle); w.events.length = 0; if (until?.()) break; } };

// 보호막: 1초에 최대 체력 1%씩
{
  const w = mk('supWard'), p = w.player, M = w.d.maxHp;
  ok(SHIELD_DECAY === 0.01, '보호막 감소 1%/초');
  cast(w, 'wardShell', () => p.shield > 0); const s0 = p.shield;
  ok(Math.abs(s0 - M * 0.25) < M * 0.02, `수호막 25% (${(s0 / M).toFixed(3)})`);
  run(w, 5); ok(Math.abs(p.shield - (s0 - M * 0.05)) < M * 0.01, `5초 뒤 -5% (${(p.shield / M).toFixed(3)})`);
  run(w, 30); ok(p.shield === 0, '다 줄면 0');
}
// 응급 처치: 바로 20% (회복 한도와 상관없이)
{ const w = mk('supFirstAid'), p = w.player, M = w.d.maxHp; p.hp = M * 0.3; cast(w, 'firstAid'); ok(p.hp >= M * 0.49, `응급 처치 (${(p.hp / M).toFixed(2)})`); }
// 치유의 손: 5초에 30%
{ const w = mk('supMend'), p = w.player, M = w.d.maxHp; p.hp = M * 0.2; cast(w, 'mendHand'); run(w, 5.2); ok(p.hp >= M * 0.48, `치유의 손 (${(p.hp / M).toFixed(2)})`); }
// 회복의 샘: 안에 서 있으면 초당 5%
{ const w = mk('supSpring'), p = w.player, M = w.d.maxHp; p.hp = M * 0.2; cast(w, 'healSpring'); run(w, 4); ok(p.hp >= M * 0.36, `회복의 샘 (${(p.hp / M).toFixed(2)})`); ok(w.zones.some((z) => z.kind === 'healSpring'), '샘 장판'); }
// 정화: 상태이상이 풀리고 3초 동안 안 걸린다
{ const w = mk('supPurify'), p = w.player; w.applyPlayerStatus('poison', 10); ok(p.st.poison, '독 걸림'); cast(w, 'purify', () => p.purifyT > 0); ok(!p.st.poison, '풀림'); w.applyPlayerStatus('burn', 10); ok(!p.st.burn, '3초 동안 안 걸린다'); run(w, 3.2); w.applyPlayerStatus('burn', 10); ok(p.st.burn, '3초 뒤엔 다시 걸린다'); }
// 방벽: 받는 피해 -60%
{
  const a = mk('supBulwark'), b = mk('supBulwark');
  cast(b, 'bulwark');
  const h0 = a.player.hp; a.hurtPlayer(100, 'phys', null); const da = h0 - a.player.hp;
  const h1 = b.player.hp; b.hurtPlayer(100, 'phys', null); const db = h1 - b.player.hp;
  ok(da > 0 && Math.abs(db / da - 0.4) < 0.05, `방벽 (${da.toFixed(1)} → ${db.toFixed(1)})`);
}
// 패시브: 재생 · 치유 강화 · 처치 회복 · 생명 연결
{ const w = mk('supRegen'), p = w.player, M = w.d.maxHp; p.hp = M * 0.5; p.lastFight = w.t; run(w, 10); ok(p.hp >= M * 0.55, `재생 10초 (${(p.hp / M).toFixed(3)})`); }
{ const w = mk('supBoost'), p = w.player, M = w.d.maxHp; p.hp = M * 0.2; w.heal(M * 0.1, 'potion'); ok(Math.abs(p.hp - M * 0.33) < M * 0.005, `치유 강화 +30% (${(p.hp / M).toFixed(3)})`); }
{
  const w = mk('supKillHeal'), p = w.player, M = w.d.maxHp; p.hp = M * 0.5; p.healBank = M;
  const e = w.makeEnemy('slime', p.x + 20, p.y); w.enemies.push(e); w.damageEnemy(e, e.hp + 10, 'true', { src: 'attack' }); w.step(idle);
  ok(p.hp >= M * 0.535, `처치 회복 (${(p.hp / M).toFixed(3)})`);
}
{
  const w = mk('supLink'), p = w.player, M = w.d.maxHp; p.hp = M * 0.5; p.healBank = M;
  const e = w.makeEnemy('slime', p.x + 20, p.y); e.hp = e.maxHp = 1e6; w.enemies.push(e); w.damageEnemy(e, 200, 'true', { src: 'attack' });
  ok(p.hp > M * 0.5, `생명 연결 (${(p.hp / M).toFixed(3)})`);
}
console.log(fails ? `FAIL ${fails}` : 'ALL OK');
process.exit(fails ? 1 : 0);

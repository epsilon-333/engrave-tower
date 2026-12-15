// 스킬 핵 단계 (data/skillstage.js · sim/skillstage.js): 손으로 짠 단계가 World 에서 실제로 돌고 단계가 오를수록 세진다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { STAGES } = await import(root + '/data/skillstage.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { engravingSkillFor } = await import(root + '/data/skills.js');
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };
const RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
for (const sk of Object.keys(STAGES)) {
  let eid = null, race = null;
  for (const r of RACES) { for (const id in ENGRAVINGS) if (engravingSkillFor(id, r) === sk) { eid = id; race = r; break; } if (eid) break; }
  ok(eid, `${sk}: 주는 각인`); if (!eid) continue;
  const dmg = [];
  for (let st = 1; st <= 5; st++) {
    const b = computeBuild({ race, level: 40, alloc: { mag: 40, str: 40 }, engravings: { head: eid }, coreLv: { [eid]: st }, gear: { weapon: 'apprenticeStaff' } });
    const w = new World({ build: b, mode: 'field', zoneId: 'world', seed: 7 }); w.enemies = [];
    const p = w.player, es = [];
    for (const [dx, dy] of [[90, 0], [110, -20], [110, 20], [130, 0]]) { const e = w.makeEnemy('goblin', p.x + dx, p.y + dy, { noAffix: true }); e.maxHp = e.hp = 1e9; e.mvCd = 99; e.atkCd = 99; e.speed = 0; es.push(e); w.enemies.push(e); }
    p.aimX = 1; p.aimY = 0; p.res = 999;
    let err = null;
    try { w.execSkill(w.skillDef ? w.skillDef(sk) : (await import(root + '/data/skills.js')).SKILLS[sk], 0, sk, {}); for (let i = 0; i < 360; i++) { w.step({ moveX: 0, moveY: 0 }); w.events.length = 0; } } catch (e) { err = e; }
    ok(!err, `${sk} ${st}단계 실행: ${err?.stack?.split('\n').slice(0, 3).join(' | ')}`);
    dmg.push(es.reduce((s, e) => s + (e.maxHp - e.hp), 0));
  }
  console.log(sk, dmg.map((d) => Math.round(d)).join(' → '));
  for (let i = 1; i < 5; i++) ok(dmg[i] > dmg[i - 1], `${sk}: ${i + 1}단계가 더 세다`);
}
console.log(fails ? `FAIL ${fails}` : 'ALL OK'); process.exit(fails ? 1 : 0);

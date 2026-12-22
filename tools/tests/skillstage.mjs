// 스킬 핵 단계 (data/skillstage.js · sim/skillstage.js): 손으로 짠 단계가 World 에서 실제로 돌고 단계가 오를수록 세진다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { STAGES } = await import(root + '/data/skillstage.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { engravingSkillFor, kindOf, SKILLS } = await import(root + '/data/skills.js');
const WPN = { spell: 'apprenticeStaff', shoot: 'huntBow', throw: 'handAxe', shield: 'towerShield' };
const NODMG = new Set(['rewind', 'riposte', 'summonSpirit', 'spiritEmpower', 'spiritGuard', 'snare', 'smokeBomb', 'stealth', 'headbutt', 'hBubble', 'stunStrike']); // 피해 없이 단계가 붙는 것(보호막 · 회복)도 있다
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };
const NEAR = new Set(['o_heatClaws']); // 발톱처럼 손이 짧은 것은 앞 적을 가까이
const ENCH = (sk) => SKILLS[sk]?.do?.some((o) => o.op === 'enchant'); // 부여는 무기로 칠 때 단계가 붙는다
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
for (const sk of Object.keys(STAGES).filter((k) => !ONLY || ONLY.includes(k))) {
  let eid = null, race = null;
  for (const r of RACES) { for (const id in ENGRAVINGS) if (engravingSkillFor(id, r) === sk) { eid = id; race = r; break; } if (eid) break; }
  ok(eid, `${sk}: 주는 각인`); if (!eid) continue;
  const measure = (seed) => { const dmg = [];
  for (let st = 1; st <= 5; st++) {
    const b = computeBuild({ race, level: 40, alloc: { mag: 40, str: 40 }, engravings: { head: eid }, coreLv: { [eid]: st }, gear: { weapon: WPN[kindOf(SKILLS[sk])] || 'spear' } });
    b.dodge = 0; // 치명타 운은 아래 w.d.crit 으로 뺀다
    const w = new World({ build: b, mode: 'field', zoneId: 'world', seed }); w.enemies = []; w.d.crit = 0;
    const p = w.player, es = [];
    for (const [dx, dy] of [[NEAR.has(sk) ? 34 : 50, 0], [80, -22], [80, 22], [110, 0], [135, 0]]) { const e = w.makeEnemy('goblin', p.x + dx, p.y + dy, { noAffix: true }); e.maxHp = e.hp = 1e9; e.mvCd = 99; e.atkCd = 99; e.speed = 0; e.hx = e.x; e.hy = e.y; es.push(e); w.enemies.push(e); }
    p.aimX = 1; p.aimY = 0; p.res = 999;
    let err = null;
    try { w.execSkill(SKILLS[sk], 0, sk, {}); for (let i = 0; i < 600; i++) { w.step({ moveX: 0, moveY: 0 }); if (ENCH(sk) && i >= 90 && i % 30 === 0) w.weaponExtras(es[0], 100, false, false); w.events.length = 0; for (const e of es) { e.x = e.hx; e.y = e.hy; } } } catch (e) { err = e; }
    ok(!err, `${sk} ${st}단계 실행: ${err?.stack?.split('\n').slice(0, 3).join(' | ')}`);
    dmg.push(es.reduce((s, e) => s + (e.maxHp - e.hp), 0));
  } return dmg; };
  let dmg = measure(7);
  const weak = (d) => d.some((v, i) => i && v < d[i - 1] * 0.98) || d[4] <= d[0] * 1.3;
  if (!NODMG.has(sk) && weak(dmg)) { const all = [7, 8, 9, 10, 11, 12, 13, 14].map(measure); dmg = dmg.map((_, i) => all.reduce((s, d) => s + d[i], 0) / all.length); } // 겨눌 적을 무작위로 고르는 스킬은 한 번으로는 운이다 → 씨앗 여덟의 평균으로 본다
  console.log(sk, dmg.map((d) => Math.round(d)).join(' → '));
  for (let i = 1; i < 5; i++) if (!NODMG.has(sk)) ok(dmg[i] >= dmg[i - 1] * 0.98, `${sk}: ${i + 1}단계가 약해지지 않는다`);
  if (!NODMG.has(sk)) ok(dmg[4] > dmg[0] * 1.3, `${sk}: 5단계가 1단계보다 확실히 세다`);
}
console.log(fails ? `FAIL ${fails}` : 'ALL OK'); process.exit(fails ? 1 : 0);

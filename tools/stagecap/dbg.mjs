// 스킬 하나의 단계별 피해 · 일어난 fin 사건 수 보기 (브라우저 없이)
// SK=<스킬> RACE=<종족> [ST=1,2,3,4,5] node tools/stagecap/dbg.mjs  → 단계마다: 겨눈 자리 · 적 다섯이 받은 피해 · {fin 이름: 횟수}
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
const sk = process.env.SK, RACE = process.env.RACE || 'wizard';
let eid; for (const id in ENGRAVINGS) if (engravingSkillFor(id, RACE) === sk) { eid = id; break; }
for (const st of (process.env.ST || '1,2,3,4,5').split(',').map(Number)) {
  const b = computeBuild({ race: RACE, level: 40, alloc: { mag: 40, str: 40 }, engravings: { head: eid }, coreLv: { [eid]: st }, gear: { weapon: WPN[kindOf(SKILLS[sk])] || 'spear' } }); b.crit = 0; b.dodge = 0;
  const w = new World({ build: b, mode: 'field', zoneId: 'world', seed: 7 }); w.enemies = []; const p = w.player, es = [];
  for (const [dx, dy] of [[50, 0], [80, -22], [80, 22], [110, 0], [135, 0]]) { const e = w.makeEnemy('goblin', p.x + dx, p.y + dy, { noAffix: true }); e.maxHp = e.hp = 1e9; e.mvCd = 99; e.atkCd = 99; e.speed = 0; e.hx = e.x; e.hy = e.y; es.push(e); w.enemies.push(e); }
  p.aimX = 1; p.aimY = 0; p.res = 999; const ap = w.aimPoint(220);
  w.execSkill(SKILLS[sk], 0, sk, {}); const fins = {};
  for (let i = 0; i < 600; i++) { w.step({ moveX: 0, moveY: 0 }); for (const ev of w.events) if (ev.t === 'fin') fins[ev.s] = (fins[ev.s] || 0) + 1; w.events.length = 0; for (const e of es) { e.x = e.hx; e.y = e.hy; } }
  console.log(st, 'aim', Math.round(ap.x - p.x), Math.round(ap.y - p.y), es.map((e) => Math.round(e.maxHp - e.hp)).join(' '), JSON.stringify(fins));
}

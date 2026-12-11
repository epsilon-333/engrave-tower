// 용암 거북 (25층 수호자 · sim/turtle.js): 거리마다 기술 · 여섯 기술 모두 · 화염구슬 나선 · 용암 가시 터져 방울 · 구르다 벽에 부딪히면 빈틈
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const fight = (dx, secs, seed = 7) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('lavaTurtle', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; w.enemies.push(e); e.speedMul = 0.05;
  const moves = {}, seen = {}; let orbMaxR = 0;
  for (let f = 0; f < secs * 55; f++) {
    w.player.hp = w.d.maxHp;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const pr of w.projs) if (pr.skind === 'lavaOrb') orbMaxR = Math.max(orbMaxR, Math.hypot(pr.x - e.x, pr.y - e.y));
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { moves, seen, orbMaxR };
};
const all = {};
{ const { moves } = fight(40, 15); Object.assign(all, moves); ok(moves.slam && !moves.spikes && !moves.charge, `가까우면 내려치기 · 박치기 · 브레스 (${JSON.stringify(moves)})`); }
{ const r = fight(110, 25); Object.assign(all, r.moves); ok(r.moves.breath && (r.moves.orbs || r.moves.spikes), `가운데 (${JSON.stringify(r.moves)})`); }
{ const r = fight(220, 30); Object.assign(all, r.moves); ok(r.moves.spikes && !r.moves.slam, `멀면 가시 · 구슬 · 구르기 (${JSON.stringify(r.moves)})`);
  ok(r.seen.turtleSpikeBurst?.length >= 3, `가시가 터진다 (${r.seen.turtleSpikeBurst?.length})`);
  ok(r.orbMaxR > 60, `화염구슬이 나선으로 벌어진다 (${r.orbMaxR | 0})`); }
ok(['slam', 'bash', 'breath', 'orbs', 'charge', 'spikes'].every((k) => all[k]), `여섯 기술 모두 (${Object.keys(all).join(',')})`);
console.log(fails ? `\n${fails}개 실패` : '\nALL OK');
process.exitCode = fails ? 1 : 0;

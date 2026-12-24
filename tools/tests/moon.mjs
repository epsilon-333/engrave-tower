// 95층 부서진 달의 기사 (sim/moon.js): 기술 열여섯 · 받아치기 자세의 앞과 뒤 · 숨은 채 남지 않는다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (dx, ph = 0) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 70, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('highPriest', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const fight = (dx, secs, ph = 0, hpK = 1) => {
  const { w, e } = mk(dx, ph), moves = {}; let hurt = 0, held = 0, stuckMax = 0; e.hp = e.maxHp * hpK;
  for (let f = 0; f < secs * 60; f++) {
    const h0 = w.player.hp = w.d.maxHp; w.player.ccT = 0; w.player.bindT = 0; for (const m of w.enemies) if (m.summoner === e.id && f % 600 === 300) { m.hp = 0; w.killEnemy(m); }
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); held = e.mv && e.mv === before && e.mv.k !== 'down' ? held + 1 : 0; stuckMax = Math.max(stuckMax, held); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1; if (w.player.hp < h0) hurt++;
    w.events.length = 0;
  }
  return { w, e, moves, hurt, stuckMax };
};
const all = {};
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [200, 1], [200, 2]]) { const r = fight(dx, 70, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(!r.e.kGone || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y), '자리가 숫자'); }
const SK = ['cleave', 'chop', 'leap', 'wave', 'call', 'judge', 'pull', 'guard', 'spin', 'orbit', 'sigil', 'shatter', 'throw', 'night', 'fall', 'stomp'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
{ // 받아치기 자세: 앞에서 맞으면 반격 · 등 뒤에서 맞으면 무너진다
  const run = (behind) => { const { w, e } = mk(50), p = w.player; e.kGone = false; w.k2Start(e, p, 'moon', 'guard'); const d = e.dir; for (let i = 0; i < 40; i++) { p.hp = w.d.maxHp; w.step(idle(w)); } p.x = e.x + d * (behind ? -40 : 40); e.dir = d; w.step(idle(w)); e.hp -= 100; let hit = false; for (let i = 0; i < 40; i++) { const h = p.hp = w.d.maxHp; w.step(idle(w)); if (p.hp < h) hit = true; if (e.mv?.k === 'dazed') return 'dazed'; } return hit ? 'hit' : 'none'; };
  ok(run(false) === 'hit', '앞에서 때리면 반격한다'); ok(run(true) === 'dazed', '등 뒤에서 때리면 자세가 무너진다');
}
{ const r = fight(120, 90, 2); ok(!r.e.kGone || r.e.mv, '숨은 채 남지 않는다'); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

// 보스 밀쳐내기 · 물러서기 (2026-12-14): 붙어서 계속 치면 밀쳐내고, 그래도 붙어 있으면 뒤로 뛰어 거리를 벌린다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
for (const id of ['mossLord', 'bogHag', 'climbQueen', 'lavaTurtle', 'climbRift']) {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy(id, w.player.x + 30, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; w.enemies.push(e);
  let back = 0, maxD = 0;
  for (let f = 0; f < 20 * 60; f++) {
    w.player.hp = w.d.maxHp; w.player.ccT = 0;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x - Math.cos(a) * 30; w.player.y = e.y - Math.sin(a) * 30; w.player.x = e.x + (w.player.x - e.x) * -1; w.player.y = e.y + (w.player.y - e.y) * -1; }
    const before = e.mv; w.step({ moveX: 0, moveY: 0, aimX: e.x, aimY: e.y, attack: false });
    if (e.mv && e.mv !== before && e.mv.k === 'backOff') { back++; maxD = Math.max(maxD, Math.hypot(e.mv.tx - w.player.x, e.mv.ty - w.player.y)); }
    w.events.length = 0;
  }
  ok(back >= 1 && maxD > 90, `${id}: 붙어 있으면 뒤로 뛴다 (${back}번 · 거리 ${maxD | 0})`);
}
console.log(fails ? fails + '개 실패' : 'ALL OK'); if (fails) process.exit(1);

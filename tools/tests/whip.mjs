// 불채찍 악마 (sim/whip.js · 30층 주인): 거리마다 기술 · 감아 끌기 · 단계
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (dx, hp = 1e9) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('climbRift', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = hp; e.speedMul = 0.0001; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const fight = (dx, secs) => {
  const { w, e } = mk(dx), moves = {}, seen = {};
  for (let f = 0; f < secs * 60; f++) {
    w.player.hp = w.d.maxHp; w.player.ccT = 0;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { w, e, moves, seen };
};
{ const { moves } = fight(40, 14); ok(moves.swing >= 2 && !moves.crack, `가까우면 후려치기 (${JSON.stringify(moves)})`); ok(moves.spin, '붙어 있으면 채찍 돌리기'); }
{ const { moves, seen } = fight(120, 20); ok(moves.lash && moves.grab, `가운데 불채찍 · 감아 끌기 (${JSON.stringify(moves)})`); ok(seen.whipLash?.length >= 1, '채찍이 그려진다'); }
{ const { moves, seen } = fight(220, 20); ok(moves.crack && !moves.swing, `멀면 용암 균열 (${JSON.stringify(moves)})`); ok(seen.skillLine?.some((v) => v.fx === 'lava'), '균열은 땅 갈라짐'); }
{ // 감아 끌기: 맞으면 끌려와 기절 → 후려치기
  const { w, e } = mk(150); w.whipStart(e, w.player, 'grab'); let pulled = false, swing = false;
  for (let f = 0; f < 120; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); if (w.events.some((v) => v.t === 'whipPull')) pulled = true; if (e.mv?.k === 'swing') swing = true; w.events.length = 0; }
  ok(pulled && Math.hypot(w.player.x - e.x, w.player.y - e.y) < 80, `끌려온다 (${Math.round(Math.hypot(w.player.x - e.x, w.player.y - e.y))})`); ok(swing, '끌고 바로 후려친다'); }
{ // 2단계: 불채찍 두 번 · 3단계: 용암
  const { w, e } = mk(120); e.bphase = 2; w.whipStart(e, w.player, 'lash'); let n = 0;
  for (let f = 0; f < 120; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); n += w.events.filter((v) => v.t === 'whipLash').length; w.events.length = 0; }
  ok(n === 2, `불채찍 두 번 (${n})`); ok(w.ooze?.some((o) => o.lava), '3단계 채찍 자리에 용암'); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

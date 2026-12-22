// 100층 일식의 왕 (sim/eclipse.js): 기술 열여덟 · 숨은 채 남지 않는다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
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
  const e = w.makeEnemy('lastKing', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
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
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [200, 1], [200, 2]]) { const r = fight(dx, 45, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(!r.e.kGone || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y), '자리가 숫자'); }
const SK = ['slash', 'plunge', 'corona', 'arch', 'crown', 'eclipse', 'fall', 'shades', 'step', 'thrust', 'stars', 'dial', 'annular', 'eye', 'twins', 'dawn', 'roll', 'pulse'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술 열여덟 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
{ // 해의 눈: 가만히 있으면 안 맞고 · 움직이면 탄다 / 개기일식: 빛 안이면 안 맞고 · 어둠 속이면 맞는다 / 금환: 금빛 고리 위만 안전
  const run = (k, ph, move) => { const { w, e } = mk(90, ph); let hurt = 0; w.k2Start(e, w.player, 'ecl', k); for (let i = 0; i < 60 * 12 && e.mv?.k === k; i++) { const h = w.player.hp = w.d.maxHp; const inp = move(w, e, i) || idle(w); w.step(inp); if (w.player.hp < h) hurt++; } return hurt; };
  const go = (w) => ({ ...idle(w), moveX: w.t % 2 < 1 ? 1 : -1 });
  ok(run('eye', 0, () => null) === 0, '해의 눈: 서 있으면 안 맞는다'); ok(run('eye', 0, go) > 0, '해의 눈: 움직이면 탄다');
  const pool = (w) => { const o = (w.k2Objs || []).find((q) => q.kind === 'ekDark'); if (o?.pools[0]) { w.player.x = o.pools[0].x; w.player.y = o.pools[0].y; } };
  ok(run('eclipse', 1, pool) === 0, '개기일식: 빛 안은 안전하다'); ok(run('eclipse', 1, () => null) > 0, '개기일식: 어둠 속은 맞는다');
  const ring = (w, e) => { const o = (w.k2Objs || []).find((q) => q.kind === 'ekAnnular' && !q.done); if (o) { w.player.x = o.x + (o.r0 + o.r1) / 2; w.player.y = o.y; } };
  ok(run('annular', 2, ring) === 0, '금환: 고리 위는 안전하다'); ok(run('annular', 0, (w, e) => { w.player.x = e.x + 200; }) > 0, '금환: 고리 밖은 맞는다');
}
{ const { w, e } = mk(60, 2); w.k2Start(e, w.player, 'ecl', 'fall'); let dz = false; for (let i = 0; i < 60 * 9; i++) { w.player.hp = w.d.maxHp; w.step(idle(w)); if (e.mv?.k === 'dazed') dz = true; } ok(dz, '검은 해가 떨어지면 왕이 무릎을 꿇는다'); }
{ const r = fight(120, 90, 2); ok(!r.e.kGone || r.e.mv, '숨은 채 남지 않는다'); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

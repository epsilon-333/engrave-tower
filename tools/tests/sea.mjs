// 80층 바다의 왕 (sim/sea.js): 기술 열여섯 · 물이 빠지면 숨이 돌아온다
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
  const e = w.makeEnemy('clockKeeper', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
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
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [200, 1], [200, 2]]) { const r = fight(dx, 45, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(!r.e.fmHot || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y), '자리가 숫자'); }
const SK = ['thrust', 'sweep', 'slam', 'javelin', 'maw', 'tide', 'whirl', 'sharks', 'kraken', 'clams', 'rain', 'geyser', 'part', 'flood', 'ship'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
{ // 물에 잠기면 숨이 줄고 · 공기방울 안에서는 차고 · 물이 빠지면 끝난다
  const { w } = mk(120), p = w.player, F = { t: 99, k: 1, spots: [], air: 4, dmg: 0.07 }; w.enemies = []; w.seaFlood = F; for (let i = 0; i < 180; i++) w.step(idle(w)); ok(p.breath < 1.2 && p.inWet, `물속 3초면 숨이 준다 (${p.breath?.toFixed(1)})`);
  F.spots.push({ x: p.x, y: p.y, r: 30, t: 9 }); for (let i = 0; i < 60; i++) w.step(idle(w)); ok(p.breath === 4 && !p.inWet, '공기방울 안에서는 숨이 찬다');
  F.spots.length = 0; const h = p.hp = w.d.maxHp; for (let i = 0; i < 330; i++) w.step(idle(w)); ok(p.hp < h * 0.96, '숨이 다하면 다친다'); w.seaFlood = null; w.step(idle(w)); ok(!p.wetOn && p.breath == null, '물이 빠지면 숨 막대가 사라진다'); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

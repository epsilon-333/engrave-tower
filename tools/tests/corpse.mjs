// 45층 시체골렘 (sim/corpse.js): 기술 열하나 · 붙잡기 · 가짜 문 장치 · 마지막 속박 박치기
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
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 45, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('wraithLord', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const fight = (dx, secs, ph = 0, hpK = 1) => {
  const { w, e } = mk(dx, ph), moves = {}; let hurt = 0, held = 0, stuckMax = 0; e.hp = e.maxHp * hpK;
  for (let f = 0; f < secs * 60; f++) {
    const h0 = w.player.hp = w.d.maxHp; w.player.ccT = 0; w.player.bindT = 0;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); held = e.mv && e.mv === before && e.mv.k !== 'down' ? held + 1 : 0; stuckMax = Math.max(stuckMax, held); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1; if (w.player.hp < h0) hurt++;
    w.events.length = 0;
  }
  return { w, e, moves, hurt, stuckMax };
};
const all = {};
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [220, 1], [220, 2], [90, 1]]) { const r = fight(dx, 30, ph, dx === 90 ? 0.5 : 1); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(r.w.enemies.filter((m) => m.defId === 'ghoul' && !m.dead).length <= 4, '부하 넷까지'); }
const SK = ['hook', 'upper', 'slam', 'rush', 'toss', 'breath', 'grab', 'adds', 'eat', 'stomp', 'burst', 'hold'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
{ // 붙잡기: 뻗은 팔에 잡히면 끌려가 치켜들렸다 메쳐진다 · 그동안 아무것도 못 하고 · 끝나면 풀린다
  const { w, e } = mk(110, 0); w.corpsePick = () => false; e.mv = null; e.windT = 0; w.player.invuln = 0; e.speedMul = 0.0001; w.k2Start(e, w.player, 'corpse', 'grab'); let held = false, hold = false, flung = false, dmg = 0, moved = 0;
  for (let f = 0; f < 240; f++) { const h = w.player.hp = w.d.maxHp, x = w.player.x; const was = !!w.player.held; w.step({ ...idle(w), attack: true, dash: true }); if (w.player.held) { held = true; if (e.mv?.k === 'hold') hold = true; if (was && w.player.dashT > 0) moved++; } if (w.player.flung) flung = true; if (w.player.hp < h) dmg++; w.events.length = 0; }
  ok(held && hold && flung && dmg >= 2, `붙잡아 끌고 · 치켜들고 · 메친다 (맞은 때 ${dmg})`); ok(!moved && !w.player.held && !w.player.flung && !(w.player.air > 0), '붙잡힌 동안 구르지 못하고 · 끝나면 풀려난다');
  // 앞에 무덤 벽이 있으면 팔이 박힌다
  const q = mk(110, 0); q.w.corpsePick = () => false; q.e.mv = null; q.e.windT = 0; q.w.rayLen = () => 60; q.w.k2Start(q.e, q.w.player, 'corpse', 'grab'); let stuck = 0; for (let f = 0; f < 200; f++) { q.w.step(idle(q.w)); if (q.e.mv?.st === 'stuck') { stuck++; ok(stuck > 1 || q.e.takeK > 1.2, '박힌 동안 받는 피해가 커진다'); } q.w.events.length = 0; } ok(stuck > 60, `헛친 팔은 벽에 박힌다 (${(stuck / 60).toFixed(1)}초)`);
}
{ // 가짜 문: 처음 쓰러지면 문이 열리고 G → 썩어 가라앉고 다시 일어나 3단계 · 진짜로 쓰러지면 묶고 박치기
  const { w, e } = mk(80, 1); e.hp = e.maxHp = 1000;
  w.climb = { f: 45, doorSpots: [{ x: e.x - 60, y: e.y - 80 }, { x: e.x, y: e.y - 80 }] };
  e.hp = 1; w.killEnemy(e);
  const door = w.objects.find((o) => o.cgFake); ok(!e.dead && e.cgDown && door, '처음엔 쓰러진 척 · 문이 열린다');
  w.corpseDoorRot(door); for (let f = 0; f < 200; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; }
  ok(e.cgRisen && !e.cgDown && e.bphase === 2 && !w.objects.some((o) => o.cgFake), `문이 썩고 다시 일어나 3단계 (${e.bphase})`);
  e.hp = 1; e.invulnT = 0; w.player.x = e.x - 50; w.player.y = e.y; const h0 = w.player.hp = w.d.maxHp; w.killEnemy(e);
  ok(e.dead && w.player.bindT > 0, '진짜로 쓰러지면 묶인다'); let hit = false;
  for (let f = 0; f < 110; f++) { const h = w.player.hp; w.step(idle(w)); if (w.player.hp < h) hit = true; w.events.length = 0; }
  ok(hit, '가만있으면 마지막 박치기에 맞는다');
}
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

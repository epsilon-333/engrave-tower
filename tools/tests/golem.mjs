// 이끼 골렘 (sim/golem.js): 거리마다 고르는 기술 · 돌진에 벽까지 밀림 + 기절 · 자가수복 끊김 · 연계
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (dx, seed = 7) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('mossLord', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const fight = (dx, secs, hold = true) => {
  const { w, e } = mk(dx), moves = {}, seen = {};
  if (hold) e.speedMul = 0.05;
  for (let f = 0; f < secs * 55; f++) {
    w.player.hp = w.d.maxHp;
    if (hold && !e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { w, e, moves, seen };
};
{ const { moves } = fight(40, 15); ok(moves.punch && (moves.stomp || moves.butt) && !moves.throw && !moves.meteor && !moves.charge, `가까우면 때리기 · 발구르기 (${JSON.stringify(moves)})`); ok(moves.shell || moves.butt, '붙어 있으면 돌껍질 · 박치기'); }
{ const { moves } = fight(110, 20); ok(moves.jump && moves.throw && !moves.punch && !moves.stomp && (moves.scatter || 0) <= (moves.throw || 0) + (moves.meteor || 0), `가운데면 점프 · 돌던지기 · 돌떨구기 · 돌뿌리기(돌뿌리기가 너무 잦지 않게) (${JSON.stringify(moves)})`); }
{ const { moves } = fight(200, 25); ok(['throw', 'charge', 'jump'].filter((k) => moves[k]).length >= 3 && !moves.punch && !moves.meteor, `멀면 돌던지기 · 돌진 · 점프 (${JSON.stringify(moves)})`); }
{ // 돌진: 맞으면 벽까지 밀려나고 벽에 부딪히면 기절
  let found = false;
  for (let seed = 1; seed <= 10 && !found; seed++) {
    const { w, e } = mk(0, seed); const p = w.player;
    for (let k = 0; k < 300 && !found; k++) { // 내 뒤 70~140에 벽이 있는 자리
      const a = w.rng.range(0, 6.28), back = w.rayLen(p.x, p.y, a, 200); if (back < 50 || back > 140) continue;
      const ex = p.x - Math.cos(a) * 170, ey = p.y - Math.sin(a) * 170; if (w.blocked(ex, ey, e.r) || w.bodyRay({ x: ex, y: ey, r: e.r }, a, 170) < 164) continue;
      e.x = ex; e.y = ey; e.gk.cd = { throw: 99, meteor: 99, charge: 0, jump: 99, scatter: 99, stomp: 99, repair: 99 }; e.mvCd = 0; e.speedMul = 0.0001; found = true;
      let stunned = false, x0 = p.x, y0 = p.y, maxPush = 0;
      for (let f = 0; f < 4 * 55; f++) { p.hp = w.d.maxHp; w.step(idle(w)); if (p.ccT > 0.5) stunned = true; maxPush = Math.max(maxPush, Math.hypot(p.x - x0, p.y - y0)); w.events.length = 0; }
      ok(stunned && maxPush > 40, `돌진에 벽까지 밀려 기절 (밀린 거리 ${Math.round(maxPush)} · 벽까지 ${Math.round(back)})`);
    }
  }
  if (!found) ok(false, '돌진 시험 자리를 못 찾음');
}
{ // 자가수복: 5% 맞으면 끊기고 빈틈 · 안 맞으면 회복
  const { w, e } = mk(200); e.hp = e.maxHp * 0.5; e.gk.cd = { throw: 99, meteor: 99, charge: 99, jump: 99, scatter: 99, stomp: 99, repair: 0 }; e.mvCd = 0; w.rng.chance = () => true; e.speedMul = 0.0001;
  for (let f = 0; f < 30 && e.mv?.k !== 'repair'; f++) { w.step(idle(w)); w.events.length = 0; }
  ok(e.mv?.k === 'repair', '체력이 줄고 멀면 자가수복');
  const h0 = e.hp; for (let f = 0; f < 2 * 55; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; }
  ok(e.hp > h0, `수복하며 체력이 찬다 (+${(((e.hp - h0) / e.maxHp) * 100).toFixed(1)}%)`);
  w.damageEnemy(e, e.maxHp * 0.06, 'true', {}); w.step(idle(w));
  ok(e.mv?.k !== 'repair' && e.exposedT > 0, '5% 넘게 맞으면 끊기고 빈틈');
}
{ // 연계: 점프 → 돌뿌리기 (연계 확률을 1로)
  const { w, e } = mk(110); e.gk.cd = { throw: 99, meteor: 99, charge: 99, jump: 0, scatter: 99, stomp: 99, repair: 99 }; e.mvCd = 0; e.speedMul = 0.0001; w.rng.chance = () => true;
  const seq = []; for (let f = 0; f < 4 * 55; f++) { w.player.hp = w.d.maxHp; const b = e.mv; w.step(idle(w)); if (e.mv && e.mv !== b) seq.push(e.mv.k + (e.mv.mul > 1 ? '+' : '')); w.events.length = 0; }
  ok(seq[0] === 'jump' && seq[1] === 'scatter+', `점프 → 돌뿌리기 연계 (${seq.join(' → ')})`);
}
{ // 물리 피해에도 체력이 숫자로 남는다 (데이터 줄의 저항값이 주석에 먹혀 NaN이 됐던 일)
  const { w, e } = mk(30); w.damageEnemy(e, 10, 'phys', {}); w.damageEnemy(e, 10, 'mag', {});
  ok(Number.isFinite(e.hp) && e.def.pres > 0 && e.def.mres > 0 && e.def.xp > 0, `물리 · 마법 피해 뒤 체력 ${Math.round(e.hp)} (저항 ${e.def.pres} · ${e.def.mres})`);
}
{ // 단계: 2단계 돌뿌리기 큰 돌 · 돌던지기 둘레 셋 / 3단계 돌떨구기 1.5배 · 돌판 · 착지 파편
  const NO = { throw: 99, meteor: 99, charge: 99, jump: 99, scatter: 99, stomp: 99, repair: 99, slab: 99 };
  const go = (ph, k, secs, dx = 100) => { const { w, e } = mk(dx); e.forms = null; e.bphase = ph; e.gk.cd = { ...NO }; e.mv = null; e.windT = 0; w.golemStart(e, w.player, k); const ev = [], pr = new Set();
    for (let f = 0; f < secs * 55; f++) { e.bphase = ph; w.player.hp = w.d.maxHp; w.player.invuln = 1e9; e.gk.cd = { ...NO }; e.gk.next = null; w.step(idle(w)); ev.push(...w.events); w.events.length = 0; for (const q of w.projs) pr.add(q); } return { ev, pr: [...pr] }; };
  { const a = go(0, 'scatter', 1.2).pr.filter((q) => q.big).length, b = go(1, 'scatter', 1.2).pr.filter((q) => q.big).length; ok(!a && b === 12, `2단계 돌뿌리기 큰 돌 ${a} → ${b}`); }
  { const n0 = go(0, 'throw', 2).ev.filter((v) => v.t === 'golemRockLand').length, n1 = go(1, 'throw', 2).ev.filter((v) => v.t === 'golemRockLand').length; ok(n0 === 1 && n1 === 4, `돌던지기 ${n0} → 2단계 ${n1}`); }
  { const r = go(2, 'meteor', 3).ev.find((v) => v.t === 'golemMeteor')?.r; ok(r === 54, `3단계 돌떨구기 크기 ${r}`); }
  { const { pr } = go(2, 'slab', 1.2, 120); ok(pr.some((q) => q.skind === 'stoneSlab'), '3단계 돌판'); }
  { const n = go(2, 'jump', 1.6).pr.filter((q) => q.shard).length, n0 = go(1, 'jump', 1.6).pr.filter((q) => q.shard).length; ok(n === 10 && !n0, `3단계 착지 파편 ${n} (2단계 ${n0})`); }
}
{ // 돌손 · 바위 물결 (sim/moss.js): 맞히고 · 피할 길이 있다
  const run = (k, ph, secs, dx, act) => { const { w, e } = mk(dx); e.forms = null; e.bphase = ph; w.golemTimers(e); e.golemK.cd = Object.fromEntries(Object.keys(e.golemK.cd).map((q) => [q, 99])); for (const q in e.gk.cd) e.gk.cd[q] = 99; e.mv = null; e.windT = 0; e.speedMul = 0.0001; w.golemStart(e, w.player, k); const ev = []; let hurt = 0, objs = new Set();
    const p = w.player, x0 = p.x, y0 = p.y; for (let f = 0; f < secs * 60; f++) { e.bphase = ph; p.ccT = 0; act?.(w, e, p, f, x0, y0); const h = p.hp = w.d.maxHp; w.step(idle(w)); if (p.hp < h) hurt++; for (const o of w.k2Objs || []) objs.add(o); ev.push(...w.events); w.events.length = 0; for (const q in e.gk.cd) e.gk.cd[q] = 99; for (const q in e.golemK.cd) e.golemK.cd[q] = 99; e.gk.next = null; } return { w, e, ev, hurt, objs: [...objs], left: (w.k2Objs || []).length }; };
  for (const [k, dx, s, ev] of [['clap', 100, 5, 'mgClap'], ['ripple', 90, 5, 'mgRise']]) { const r = run(k, 2, s, dx); ok(r.ev.some((v) => v.t === ev) && r.hurt > 0 && !r.left, `새 기술 ${k}: 맞은 ${r.hurt} · 남은 물건 ${r.left}`); }
  { const r = run('clap', 0, 3, 100, (w, e, p, f, x0, y0) => { if (f > 60) p.y = y0 + 34; }); ok(!r.hurt, `돌손은 위아래로 빠지면 안 맞는다 (${r.hurt})`); }
}
{ // 빈틈 (2026-12-24): 때린 주먹이 땅에 박힌다 · 벽을 들이받으면 천장에서 돌이 쏟아지고 한참 비틀거린다
  { const { w, e } = mk(40); e.speedMul = 0.0001; e.mv = null; e.mvCd = 9; w.golemStart(e, w.player, 'punch'); let r = null; for (let f = 0; f < 60 && !r; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); if (e.mv?.k === 'rest') r = e.mv; } ok(r && r.row === 'stuck' && r.t > 0.5, `주먹이 박힌다 (${r?.row} · ${r?.t.toFixed(2)}초)`); }
  let done = false; for (let seed = 1; seed <= 12 && !done; seed++) { const { w, e } = mk(100, seed), p = w.player; for (let k = 0; k < 300 && !done; k++) { const a = w.rng.range(0, 6.28), L = w.bodyRay(e, a, 260); if (L > 150 || L < 60) continue; done = true; p.x = e.x + Math.cos(a) * 40; p.y = e.y + Math.sin(a) * 40; e.speedMul = 0.0001; e.mv = null; w.golemStart(e, p, 'charge'); p.x = e.x - Math.cos(a) * 60; p.y = e.y - Math.sin(a) * 60; p.invuln = 1e9; const ev = []; let rest = null; for (let f = 0; f < 200; f++) { p.hp = w.d.maxHp; w.step(idle(w)); if (e.mv?.k === 'rest') rest ||= { row: e.mv.row, t: e.mv.t }; ev.push(...w.events); w.events.length = 0; } ok(rest?.row === 'dazed' && rest.t > 1.4 && ev.filter((v) => v.t === 'golemMeteorHit').length >= 2, `벽을 들이받으면 비틀 ${rest?.t.toFixed(1)}초 · 돌 ${ev.filter((v) => v.t === 'golemMeteorHit').length}`); } }
  if (!done) ok(false, '벽에 박는 시험 자리를 못 찾음');
}
if (fails) { console.log(`${fails} FAIL`); process.exit(1); } else console.log('ALL OK');

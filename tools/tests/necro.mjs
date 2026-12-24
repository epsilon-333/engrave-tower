// 50층 사령술사 (sim/necro.js): 기술 열하나 · 부하 넷까지 · 영혼 사슬 · 뼈 더미 · 부하를 모두 잃으면 주저앉는다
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
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 50, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('engraveKing', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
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
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [200, 1], [200, 2], [90, 1], [140, 0]]) { const r = fight(dx, 30, ph, dx === 90 || dx === 140 ? 0.5 : 1); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(r.w.enemies.filter((m) => m.summoner === r.e.id && !m.dead).length <= 4, '부하 넷까지'); }
const SK = ['raise', 'archers', 'order', 'lance', 'wraith', 'hands', 'swipe', 'boom', 'chain', 'sac', 'giant', 'broken'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
const run = (w, n, f = () => {}) => { for (let i = 0; i < n; i++) { w.player.hp = w.d.maxHp; w.player.ccT = 0; w.player.bindT = 0; w.step(idle(w)); f(i); w.events.length = 0; } };
const minions = (w, e) => w.enemies.filter((m) => m.summoner === e.id && !m.dead), piles = (w, e) => (w.k2Objs || []).filter((o) => o.kind === 'nmBody' && o.src === e && o.t > 0);
{ // 영혼 사슬: 부하가 살아 있으면 받는 피해 -50% · 부하가 다 쓰러지면 풀리고 주저앉는다(받는 피해 ×1.4) · 뼈 더미가 남는다
  const { w, e } = mk(100, 1); w.necroPick = () => false; w.bossBackOff = () => false; w.necroStart(e, w.player, 'raise'); run(w, 120);
  const L = minions(w, e); ok(L.length >= 2, `해골이 일어난다 (${L.length})`);
  e.mv = null; w.necroStart(e, w.player, 'chain'); run(w, 50); ok(e.takeK === 0.5, `사슬이면 받는 피해 절반 (${e.takeK})`);
  for (const m of minions(w, e)) { m.invulnT = 0; m.hp = 0; w.killEnemy(m); } run(w, 6);
  ok(e.mv?.k === 'broken' && e.takeK === 1.4 && !(e.nmChainT > 0), `부하를 모두 잃으면 사슬이 풀리고 주저앉는다 (${e.mv?.k} · ×${e.takeK})`); ok(piles(w, e).length >= 2, `뼈 더미가 남는다 (${piles(w, e).length})`);
  run(w, 150); ok(e.takeK === 1 && e.mv?.k !== 'broken', '잠시 뒤 다시 일어선다'); const n0 = piles(w, e).length; e.mv = null; w.necroStart(e, w.player, 'raise'); run(w, 90); ok(piles(w, e).length < n0 && minions(w, e).length >= 2, '뼈 더미에서 도로 일어난다');
}
{ // 가라: 해골이 차례로 뛰어들고 · 헛디디면 엎드린다
  const { w, e } = mk(110, 0); w.necroPick = () => false; w.bossBackOff = () => false; w.necroStart(e, w.player, 'raise'); run(w, 110); const L = minions(w, e), far = L.map((m) => Math.hypot(m.x - w.player.x, m.y - w.player.y));
  e.mv = null; w.necroStart(e, w.player, 'order'); let leapt = 0; run(w, 90, () => { leapt = Math.max(leapt, L.filter((m) => m.nm?.leap?.st === 'go' || m.nm?.leap?.st === 'fly' || m.jumpH > 0).length); }); ok(leapt > 0, `해골이 뛰어든다 (${leapt} · 거리 ${far.map((v) => v | 0).join(' ')})`);
}
{ // 뼈 거인: 부하와 뼈 더미를 뭉친다 · 쓰러지면 술사도 주저앉는다
  const { w, e } = mk(110, 2); w.necroPick = () => false; w.bossBackOff = () => false; w.necroStart(e, w.player, 'raise'); run(w, 110); e.mv = null; w.necroStart(e, w.player, 'giant'); run(w, 150); const G = minions(w, e).find((m) => m.nm?.giant); ok(!!G, '뼈 거인이 선다');
  if (G) { for (const m of minions(w, e)) { m.invulnT = 0; m.hp = 0; w.killEnemy(m); } run(w, 6); ok(e.mv?.k === 'broken', '거인이 무너지면 술사도 주저앉는다'); }
}
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

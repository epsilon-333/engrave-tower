// 55층 폭풍 새 (sim/storm.js): 기술 열일곱 · 숨은 채 남지 않는다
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
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 55, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('stormHarpy', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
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
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [200, 1], [200, 2]]) { const r = fight(dx, 30, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(!r.e.sbGone || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y), '자리가 숫자'); }
{ // 융단 깃은 곧은 길이 있어야 쓴다: 트인 쪽을 골라 바로 시켜 본다
  const { w, e } = mk(120, 0); let a = 0, L = 0; for (let i = 0; i < 16; i++) { const q = w.k2Ray(e, i * 0.3927, 340); if (q > L) { L = q; a = i * 0.3927; } } w.player.x = e.x + Math.cos(a) * L * 0.6; w.player.y = e.y + Math.sin(a) * L * 0.6; e.mv = null;
  w.stormTimers(e); w.stormStart(e, w.player, 'carpet'); if (e.mv?.k === 'carpet') all.carpet = 1; let f = 0, n = 0; const x0 = e.x, y0 = e.y; while (e.mv?.k === 'carpet' && f++ < 400) { w.player.hp = w.d.maxHp; w.step(idle(w)); n += w.events.filter((v) => v.t === 'sbRainTele').length; w.events.length = 0; } ok(n >= 3 && Math.hypot(e.x - x0, e.y - y0) > 60 && f < 400, `융단 깃이 줄지어 떨어진다 (${n}개 · ${Math.hypot(e.x - x0, e.y - y0) | 0}칸)`);
}
{ // 급강하: 내 자리로 솟았다 내리꽂는다
  const { w, e } = mk(70, 1); e.mv = null; w.stormTimers(e); w.stormStart(e, w.player, 'dive'); if (e.mv?.k === 'dive') all.dive = 1; let top = 0, f = 0; while (e.mv?.k === 'dive' && f++ < 300) { top = Math.max(top, e.jumpH || 0); w.player.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; } ok(top > 60 && !(e.jumpH > 0), '급강하는 솟았다 땅으로 돌아온다');
}
{ // 천둥 알을 모두 밟아 깨면 비틀거린다
  const { w, e } = mk(60, 2); e.mv = null; w.stormTimers(e); w.stormStart(e, w.player, 'egg'); let daze = false; for (let f = 0; f < 240 && !daze; f++) { w.player.hp = w.d.maxHp; const o = (w.k2Objs || []).find((q) => q.kind === 'sbEgg' && q.el > 0.4); if (o) { w.player.x = o.x; w.player.y = o.y; } w.step(idle(w)); daze = e.mv?.k === 'dazed'; w.events.length = 0; } ok(daze && e.takeK > 1, '천둥 알을 다 깨면 비틀거린다');
}
const SK = ['dash', 'dash3', 'fan', 'rain', 'twister', 'gust', 'dive', 'vanish', 'trap', 'ring', 'screech', 'circle', 'chain', 'eye', 'egg', 'carpet'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

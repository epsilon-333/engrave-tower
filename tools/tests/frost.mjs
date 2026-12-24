// 서리 회랑 보스 (sim/frost.js): 35층 서리 눈사람 · 40층 얼음 여왕
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
const { QUEEN } = await import(root + '/sim/frost.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (id, dx, ph = 0) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 35, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy(id, w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const fight = (id, dx, secs, ph = 0) => {
  const { w, e } = mk(id, dx, ph), moves = {}, seen = {}; let hurt = 0;
  for (let f = 0; f < secs * 60; f++) {
    const h0 = w.player.hp = w.d.maxHp; w.player.ccT = 0;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1; if (w.player.hp < h0) hurt++;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { w, e, moves, seen, hurt };
};
{ const r = fight('frostOgre', 40, 16); ok(r.moves.butt || r.moves.slam, `눈사람 가까이 (${JSON.stringify(r.moves)})`); ok(r.hurt > 0, '맞는다'); }
{ const r = fight('frostOgre', 110, 30); ok(r.moves.throw && r.moves.roll && r.moves.adds, `눈사람 가운데 (${JSON.stringify(r.moves)})`); ok(r.w.enemies.some((m) => m.defId === 'miniSnowman'), '미니 눈골렘'); ok(r.w.enemies.filter((m) => m.defId === 'miniSnowman' && !m.dead).length <= 4, '미니 넷까지'); }
{ const r = fight('frostOgre', 220, 110, 2); ok(r.moves.fan || r.moves.slide, `눈사람 멀리 (${JSON.stringify(r.moves)})`); ok(r.moves.rain, '3단계 눈덩이 비'); }
{ const { w, e } = mk('frostOgre', 40); w.snowStart(e, w.player, 'slam'); for (let f = 0; f < 60; f++) w.step(idle(w)); ok(w.frostIce?.length, '내려찍으면 얼음판'); }
{ const r = fight('climbWitch', 40, 12); ok(r.moves.wall && r.moves.spikes, `여왕 가까이 얼음벽 · 가시 (${JSON.stringify(r.moves)})`); }
{ const r = fight('climbWitch', 130, 70); ok(['lance', 'chunk', 'comet'].filter((k) => r.moves[k]).length >= 2 && Object.keys(r.moves).length >= 9, `여왕 가운데 (${JSON.stringify(r.moves)})`); }
{ // 2단계 얼음벽: 밀려나고 0.5초 뒤 고드름 · 대시하면 피한다
  for (const dash of [false, true]) { const { w, e } = mk('climbWitch', 30, 1); w.queenStart(e, w.player, 'wall'); let pushed = 0, hits = 0, t0 = null;
    for (let f = 0; f < 90; f++) { const h0 = w.player.hp; const inp = idle(w); if (dash && t0 != null && f === t0 + 4) { inp.dash = true; inp.moveX = 0; inp.moveY = 1; }
      w.step(inp); if (w.player.kb && t0 == null) t0 = f; if (w.player.hp < h0) hits++; w.events.length = 0; }
    pushed = Math.hypot(w.player.x - e.x, w.player.y - e.y);
    ok(pushed > 90, `밀려났다 (${Math.round(pushed)})`); ok(dash ? hits === 1 : hits === 2, `${dash ? '대시하면 고드름을 피한다' : '가만있으면 고드름에 맞는다'} (${hits})`); }
}
{ // 얼음 덩어리: 3단계면 조각이 한 번 더 터진다
  for (const ph of [0, 2]) { const { w, e } = mk('climbWitch', 140, ph); w.queenStart(e, w.player, 'chunk'); let pops = 0;
    for (let f = 0; f < 150; f++) { w.player.hp = w.d.maxHp; w.player.x += 0; w.step(idle(w)); pops += w.events.filter((v) => v.t === 'frostPop').length; w.events.length = 0; }
    ok(ph ? pops >= 6 : pops < 6, `${ph ? 3 : 1}단계 조각 터짐 ${pops}`); }
}
{ // 2026-12-22 새 기술 아홉(떼 기술 백조는 뺐다): 모두 시작되고 끝난다 · 가만히 있으면 맞는다
  const { QUEEN_KIT } = await import(root + '/sim/queen.js'), ks = Object.keys(QUEEN_KIT.skills).filter((k) => k !== 'sig'); ok(ks.length === 9, `새 기술 ${ks.length}`);
  for (const k of ks) { const { w, e } = mk('climbWitch', 80, 2); w.player.y += 0; const on = w.queenStart(e, w.player, k); let hurt = 0, end = 0; const mv = e.mv;
    for (let f = 0; f < 60 * 9; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.boCd = 9; e.qk.cd.wall = 9; w.step(idle(w)); if (w.player.hp < w.d.maxHp) hurt++; if (!end && e.mv !== mv) end = f; w.events.length = 0; }
    ok(on && end > 0 && hurt > 0 && !e.kGone, `${k}: 끝 ${(end / 60).toFixed(1)}초 · 맞은 ${hurt}`); }
  { const { w, e } = mk('climbWitch', 80, 0); w.queenStart(e, w.player, 'mirrors'); let dazed = false; for (let f = 0; f < 300 && !dazed; f++) { w.player.hp = w.d.maxHp; const o = (w.k2Objs || []).find((z) => z.kind === 'qnMirror' && z.on); if (o && f > 80) { w.player.x = o.x; w.player.y = o.y; } w.step(idle(w)); dazed = e.mv?.k === 'dazed'; w.events.length = 0; } ok(dazed && !e.kGone && e.takeK > 1, '비친 거울을 들이받으면 여왕이 비틀거린다'); }
  { const run = (walk) => { const { w, e } = mk('climbWitch', 80, 1); w.queenStart(e, w.player, 'zero'); let fz = 0; for (let f = 0; f < 330; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; const i = idle(w); if (walk) i.moveX = f % 80 < 40 ? 1 : -1; w.step(i); fz += w.events.filter((v) => v.t === 'qnFrozen').length; w.events.length = 0; } return fz; }; const a = run(false), b = run(true); ok(a >= 1 && b === 0, `숨 멎는 추위: 서 있으면 ${a} · 걸으면 ${b}`); }
}
{ // 눈사람 새 기술 일곱
  const { SNOW_KIT } = await import(root + '/sim/snowman.js'), ks = Object.keys(SNOW_KIT.skills).filter((k) => k !== 'sig'); ok(ks.length === 7, `눈사람 새 기술 ${ks.length}`);
  for (const k of ks) { const { w, e } = mk('frostOgre', 80, 2); const on = w.snowStart(e, w.player, k); let hurt = 0, end = 0; const mv = e.mv;
    for (let f = 0; f < 60 * 9; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.boCd = 9; e.sk.meleeT = 0; w.step(idle(w)); if (w.player.hp < w.d.maxHp) hurt++; if (!end && e.mv !== mv) end = f; w.events.length = 0; }
    ok(on && end > 0 && hurt > 0, `${k}: 끝 ${(end / 60).toFixed(1)}초 · 맞은 ${hurt}`); }
  for (const [k, kind] of [['fort', 'smFort'], ['gifts', 'smGift']]) { const { w, e } = mk('frostOgre', 110, 0); w.snowStart(e, w.player, k); let got = false; for (let f = 0; f < 260 && !got; f++) { w.player.hp = w.d.maxHp; const o = (w.k2Objs || []).find((z) => z.kind === kind && (k === 'fort' || (z.go && z.dn))); if (o) { w.player.x = k === 'fort' ? e.x + (e.mv?.ang > 1.57 || e.mv?.ang < -1.57 ? -36 : 36) : o.x; w.player.y = k === 'fort' ? e.y : o.y; } w.step(idle(w)); got = e.mv?.k === 'buried'; w.events.length = 0; } ok(got, `${k}: 되받아치면 눈사람이 묻힌다`); }
}
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

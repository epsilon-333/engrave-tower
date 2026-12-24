// 서리 회랑 보스: 35층 서리 눈사람 (sim/snowman.js) · 40층 얼음 여왕 (sim/queen.js)
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
const { QUEEN, QUEEN_KIT } = await import(root + '/sim/queen.js');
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
{ const r = fight('frostOgre', 220, 40, 2); ok(r.moves.fan && r.moves.slide, `눈사람 멀리 (${JSON.stringify(r.moves)})`); ok(!['hat', 'gifts', 'saws', 'globe', 'rain'].some((k) => r.moves[k]), '뺀 기술은 안 쓴다'); }
{ const { w, e } = mk('frostOgre', 40); w.snowStart(e, w.player, 'slam'); for (let f = 0; f < 60; f++) w.step(idle(w)); ok(w.frostIce?.length && w.onIce(e.x, e.y), '엉덩방아 자리가 얼음판'); }
{ // 배 미끄러지기: 눈 위에서는 멈춰 일어나고 · 얼음 위에서는 훨씬 멀리 간다 · 벽에 처박히면 무너진다(받는 피해 ×1.4)
  const run = (ice, wall) => { const { w, e } = mk('frostOgre', 0); const p = w.player; w.blocked = (x, y, r) => wall && x > e.x0t + 150; w.bodyRay = (q, a, L) => (wall ? Math.min(L, e.x0t + 150 - q.x) : L); e.x0t = e.x; p.x = e.x + 130; p.y = e.y - 40; e.mvCd = 9;
    if (ice) for (let i = 0; i < 40; i++) w.frostIce = [...(w.frostIce || []), { x: e.x + i * 30, y: e.y - i * 9, r: 40, t: 9, max: 9 }]; const on = w.snowStart(e, p, 'slide'); let kinds = new Set(), dz = 0, v = 0; for (let f = 0; f < 60 * 8; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.boCd = 9; p.x = e.x0t + 130; p.y = e.y + 90; w.step(idle(w)); if (e.mv) kinds.add(e.mv.k); if (f === 80) v = e.mv?.v || 0; if (e.mv?.k === 'crumble') dz = Math.max(dz, e.takeK); if (!e.mv && f > 30) break; w.events.length = 0; }
    return { on, v, d: Math.hypot(e.x - e.x0t, 0), kinds, dz, after: e.takeK }; };
  const a = run(false, false), b = run(true, false), c = run(false, true);
  ok(a.on && a.d > 180 && a.d < 340 && !a.kinds.has('crumble'), `눈 위: ${Math.round(a.d)}만큼 미끄러지고 일어난다`); ok(b.v > a.v + 100, `얼음 위에서는 거의 느려지지 않는다 (0.8초 뒤 속도 ${Math.round(a.v)} → ${Math.round(b.v)})`); ok(c.kinds.has('crumble') && c.dz > 1.3 && !(c.after > 1), '벽에 처박히면 무너졌다가 다시 뭉친다');
}
{ const r = fight('climbWitch', 40, 16); ok(r.moves.wall && r.moves.spikes && r.moves.blink, `여왕 가까이 얼음벽 · 가시 · 꽃잎 (${JSON.stringify(r.moves)})`); }
{ const r = fight('climbWitch', 130, 80); ok(['spikes', 'lance', 'chunk', 'icicles', 'ring', 'crush', 'waltz', 'bow'].every((k) => r.moves[k]), `여왕 가운데 (${JSON.stringify(r.moves)})`); ok(!['fan', 'mirrors', 'rose', 'chandelier', 'zero'].some((k) => r.moves[k]), '뺀 기술은 안 쓴다'); ok(r.moves.bow === r.moves.waltz, '왈츠 뒤에는 언제나 인사'); }
{ // 2단계 얼음벽: 밀려나고 0.5초 뒤 고드름 · 대시하면 피한다
  for (const dash of [false, true]) { const { w, e } = mk('climbWitch', 30, 1); w.queenStart(e, w.player, 'wall'); let pushed = 0, hits = 0, t0 = null;
    for (let f = 0; f < 90; f++) { const h0 = w.player.hp; e.mvCd = 9; e.boCd = 9; e.k2Next = null; const inp = idle(w); if (dash && t0 != null && f === t0 + 4) { inp.dash = true; inp.moveX = 0; inp.moveY = 1; }
      w.step(inp); if (w.player.kb && t0 == null) t0 = f; if (w.player.hp < h0) hits++; w.events.length = 0; }
    pushed = Math.hypot(w.player.x - e.x, w.player.y - e.y);
    ok(pushed > 90, `밀려났다 (${Math.round(pushed)})`); ok(dash ? hits === 1 : hits === 2, `${dash ? '대시하면 고드름을 피한다' : '가만있으면 고드름에 맞는다'} (${hits})`); }
}
{ // 얼음 덩어리: 3단계면 조각이 한 번 더 터진다 · 가시: 단계마다 내 쪽으로 한 번 더 가지를 친다
  for (const ph of [0, 2]) { const { w, e } = mk('climbWitch', 140, ph); w.queenStart(e, w.player, 'chunk'); let pops = 0;
    for (let f = 0; f < 150; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.k2Next = null; w.step(idle(w)); pops += w.events.filter((v) => v.t === 'qnPetalPop' && v.r).length; w.events.length = 0; }
    ok(ph ? pops >= 6 : pops < 6, `${ph ? 3 : 1}단계 조각 터짐 ${pops}`); }
  const rows = [0, 1, 2].map((ph) => { const { w, e } = mk('climbWitch', 90, ph); w.queenStart(e, w.player, 'spikes'); let n = 0; for (let f = 0; f < 200; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.k2Next = null; w.step(idle(w)); n += w.events.filter((v) => v.t === 'qnTiles').length; w.events.length = 0; } return n; }); ok(rows.join() === '1,2,3', `가시 줄 수 ${rows}`);
}
{ // 여왕 기술 모두: 시작되고 끝난다 · 가만히 있으면 맞는다
  const ks = Object.keys(QUEEN_KIT.skills).filter((k) => k !== 'sig'); ok(ks.length === 9, `여왕 기술 ${ks.length}`);
  for (const k of ks) { const { w, e } = mk('climbWitch', k === 'wall' ? 40 : 80, 2); e.speedMul = 1; const on = w.queenStart(e, w.player, k), mv = e.mv, x0 = e.x, y0 = e.y; let hurt = 0, end = 0, gone = 0;
    for (let f = 0; f < 60 * 9; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.boCd = 9; e.queenK.meleeT = 0; e.k2Next = null; if (k !== 'waltz') w.chiefWalk = () => [0, 0]; w.step(idle(w)); if (w.player.hp < w.d.maxHp) hurt++; if (e.kGone) gone++; if (!end && e.mv !== mv) end = f; w.events.length = 0; }
    ok(on && end > 0 && !e.kGone && (k === 'blink' ? gone > 15 && Math.hypot(e.x - x0, e.y - y0) > 50 : hurt > 0), `${k}: 끝 ${(end / 60).toFixed(1)}초 · 맞은 ${hurt}${gone ? ` · 사라진 ${gone}장면` : ''}`); }
  { const { w, e } = mk('climbWitch', 80, 0); w.queenStart(e, w.player, 'waltz'); let bow = 0, tk = 0; for (let f = 0; f < 400; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.boCd = 9; e.k2Next = null; w.step(idle(w)); if (e.mv?.k === 'bow') { bow++; tk = Math.max(tk, e.takeK); } w.events.length = 0; } ok(bow > 70 && tk > 1.3 && !(e.takeK > 1), `왈츠 끝에 깊이 인사한다 (${(bow / 60).toFixed(1)}초 · 받는 피해 ×${tk})`); }
  { const { w, e } = mk('climbWitch', 60, 0); w.queenStart(e, w.player, 'blink'); let g = 0; for (let f = 0; f < 60; f++) { if (f === 36) { g = e.kGone ? 1 : 0; e.mv = null; } w.step(idle(w)); w.events.length = 0; } ok(g && !e.kGone, '꽃잎인 채로 끊겨도 다시 나타난다'); }
}
{ // 눈사람 기술 모두: 시작되고 끝난다 · 가만히 있으면 맞는다
  const { SNOW_KIT } = await import(root + '/sim/snowman.js'), ks = Object.keys(SNOW_KIT.skills).filter((k) => k !== 'sig'); ok(ks.length === 11, `눈사람 기술 ${ks.length}`);
  for (const k of ks) { const { w, e } = mk('frostOgre', ['butt', 'slam', 'breath'].includes(k) ? 46 : 80, 2); e.atk = 40; const on = w.snowStart(e, w.player, k); let hurt = 0, end = 0; const mv = e.mv;
    for (let f = 0; f < 60 * 9; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.boCd = 9; e.snowK.meleeT = 0; e.k2Next = null; w.step(idle(w)); if (w.player.hp < w.d.maxHp) hurt++; if (!end && e.mv !== mv) end = f; w.events.length = 0; }
    ok(on && end > 0 && hurt > 0, `${k}: 끝 ${(end / 60).toFixed(1)}초 · 맞은 ${hurt}`); }
  { const { w, e } = mk('frostOgre', 110, 0); w.snowStart(e, w.player, 'fort'); let got = false; for (let f = 0; f < 260 && !got; f++) { w.player.hp = w.d.maxHp; const o = (w.k2Objs || []).find((z) => z.kind === 'smFort'); if (o) { w.player.x = e.x + (e.mv?.ang > 1.57 || e.mv?.ang < -1.57 ? -36 : 36); w.player.y = e.y; } w.step(idle(w)); got = e.mv?.k === 'crumble'; w.events.length = 0; } ok(got, '눈 요새를 들이받으면 눈사람이 무너진다'); }
}
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

// 65층 뇌철 군주 (sim/magnet.js): 거리마다 기술 · 극성 · 되당기는 쇳조각 · 피뢰침 · 과열 · 폭풍
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { MONSTERS, ZONES } = await import(root + '/data/monsters.js');
const { CLIMB_ACTS, actOf, floorKind } = await import(root + '/data/climb.js');
const { buildClimbFloor } = await import(root + '/sim/climbmap.js');
const { CORE_FROM } = await import(root + '/data/cores.js');
const { ALL_ZONES } = await import(root + '/data/monsters.js');
const { LODE, stormPieces } = await import(root + '/sim/magnet.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian, z = ALL_ZONES.find((x) => x.id === actOf(65).zone);
const go = (w, o = {}) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false, ...o });
const mk = (dx, ph = 0) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 50, alloc: { vit: 40 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed: 7, map: buildClimbFloor(z, 7, 65, floorKind(65)) });
  w.enemies = []; const cx = w.map.tw ? w.map.tw * 8 : w.player.x, cy = w.map.th ? w.map.th * 8 + 48 : w.player.y;
  w.player.x = cx + dx / 2; w.player.y = cy;
  const e = w.makeEnemy('lodestorm', cx - dx / 2, cy, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
  w.step(go(w)); w.d.dodge = 0; return { w, e };
};
const run = (w, secs, inp = () => ({})) => { const seen = {}; let hits = 0, kick = 0; for (let f = 0; f < secs * 60; f++) { const h = w.player.hp = w.d.maxHp; w.step(go(w, inp(f))); if (w.player.hp < h) hits++; for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0; } return { seen, hits, kick }; };
const fight = (dx, secs, ph) => { const { w, e } = mk(dx, ph), X0 = e.x, Y0 = e.y, moves = {}; let last = null, hurt = 0;
  for (let f = 0; f < secs * 60; f++) { const h = w.player.hp = w.d.maxHp; w.player.ccT = 0; if (!e.mv) { e.x = X0; e.y = Y0; w.player.x = e.x + dx; w.player.y = e.y; w.player.kb = null; } w.step(go(w)); if (w.player.hp < h) hurt++; if (e.mv && e.mv !== last) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1; last = e.mv; w.events.length = 0; }
  return { moves, hurt }; };
ok(MONSTERS.lodestorm.r > 0 && !MONSTERS.mirrorSelf, '새 보스가 거울 기사 자리에'); ok(actOf(65).guardian === 'lodestorm', '65층 수호자');
ok(CORE_FROM.m_mirrorSelf === 'engraveKing', '「또 하나의 나」는 사령술사가 떨군다'); ok(Object.values(CORE_FROM).includes('lodestorm'), '제 핵이 있다');
for (const id of Object.keys(MONSTERS)) if (MONSTERS[id].boss && !(MONSTERS[id].r > 0 && MONSTERS[id].xp > 0 && MONSTERS[id].pres >= 0)) ok(false, `${id} 보스 정의가 비었다`);
{ const r = fight(45, 25, 0); ok(r.moves.fist && r.moves.push, `가까이 ${JSON.stringify(r.moves)}`); ok(r.hurt > 3, '맞는다'); }
{ const r = fight(120, 70, 0); ok(r.moves.scrap && r.moves.bolts && r.moves.rods && !r.moves.pole && !r.moves.storm, `가운데 1단계 ${JSON.stringify(r.moves)}`); }
{ const r = fight(210, 100, 1); ok(r.moves.rail && !r.moves.pull && r.moves.over && !r.moves.storm, `멀리 2단계 ${JSON.stringify(r.moves)}`); }
{ const r = fight(130, 30, 2); ok(r.moves.storm, `3단계 폭풍 ${JSON.stringify(r.moves)}`); }
{ // 극성: 빨강은 밀고 파랑은 끈다
  for (const pol of [1, -1]) { const { w, e } = mk(110, 1); e.mvCd = 99; w.lodeTimers(e).pol = -pol; w.lodeStart(e, w.player, 'pole'); e.mvCd = 99; const d0 = Math.hypot(w.player.x - e.x, w.player.y - e.y); const r = run(w, 1.35 + 0.42); const d1 = Math.hypot(w.player.x - e.x, w.player.y - e.y); ok(pol > 0 ? d1 > d0 + 50 : d1 < d0 - 50, `${pol > 0 ? '빨강 밀림' : '파랑 끌림'} ${R(d0)} → ${R(d1)}`); if (pol < 0) ok(r.seen.lodeBlast || run(w, 0.8).seen.lodeBlast, '끌려온 뒤 방전'); }
}
{ // 쇳조각: 가만있으면 나갈 때 · 돌아올 때 한 번씩
  const { w, e } = mk(100, 0); w.lodeStart(e, w.player, 'scrap'); e.mvCd = 99; const r = run(w, 2.6); ok(r.hits >= 2, `쇳조각 두 번 (${r.hits})`); ok(!w.lodeObjs.length, '다 거둬들였다'); }
{ // 피뢰침: 번개 줄 세 번 · 군주가 쓰러지면 사라진다
  const { w, e } = mk(120, 0); w.lodeStart(e, w.player, 'rods'); e.mvCd = 99; const r = run(w, 6); ok(new Set(r.seen.lodeLink?.map((v) => v.x1 + ',' + v.x2)).size >= 3 && r.seen.lodeLink.length >= 9, `번개 줄 ${r.seen.lodeLink?.length}`);
  const b = mk(120, 0); b.w.lodeStart(b.e, b.w.player, 'rods'); run(b.w, 1); b.e.dead = true; run(b.w, 0.2); ok(!b.w.lodeObjs.length, '쓰러지면 피뢰침도 사라진다'); }
{ // 전자기포: 쏘고 나면 과열 (받는 피해가 커진다) · 옆으로 걸으면 피한다
  const { w, e } = mk(200, 0); w.lodeStart(e, w.player, 'rail'); e.mvCd = 99; const r = run(w, 1.6); ok(r.hits === 1, `가만있으면 맞는다 (${r.hits})`); ok(e.mv?.k === 'over' && e.exposedT > 0, '과열 = 빈틈'); run(w, 2); ok(!e.mv && !(e.exposedT > 0), '과열이 풀린다');
  const b = mk(200, 0); b.w.lodeStart(b.e, b.w.player, 'rail'); b.e.mvCd = 99; ok(run(b.w, 1.3, (f) => (f > 32 ? { moveY: 1, dash: f === 34 } : {})).hits === 0, '예고선이 굳은 뒤 구르면 피한다'); }
{ // 폭풍: 고리마다 빈 틈
  const o = { x: 0, y: 0, a0: 0, age: 1, t: LODE.storm.dur - 1 }, a = stormPieces(o).filter((s) => s.ring === 0).map((s) => s.a).sort((x, y) => x - y); ok(Math.PI * 2 - (a[a.length - 1] - a[0]) > 1.5, '빈 틈'); }
{ // 2026-12-22 새 기술 일곱: 모두 시작되고 끝난다 · 가만히 있으면 맞는다
  const { LODE_KIT } = await import(root + '/sim/lode2.js'), ks = Object.keys(LODE_KIT.skills); ok(ks.length === 7, `새 기술 ${ks.length}`);
  for (const k of ks) { const { w, e } = mk(100, 2), on = w.lodeStart(e, w.player, k), mv = e.mv; let hurt = 0, end = 0; for (let f = 0; f < 540; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.lk.meleeT = 0; w.step(go(w)); if (w.player.hp < w.d.maxHp) hurt++; if (!end && e.mv !== mv) end = f; w.events.length = 0; } ok(on && end > 0 && hurt > 0, `${k}: 끝 ${(end / 60).toFixed(1)}초 · 맞은 ${hurt}`); ok(!(w.k2Objs || []).length, `${k}: 남은 것 없음`); }
  { const { w, e } = mk(100, 0); w.lodeStart(e, w.player, 'coils'); let got = false; for (let f = 0; f < 420 && !got; f++) { w.player.hp = w.d.maxHp; w.player.ccT = 0; e.mvCd = 9; const o = (w.k2Objs || []).find((q) => q.kind === 'ldCoil' && q.dn && !q.off && !q.on); if (o) { w.player.x = o.x + 8; w.player.y = o.y; } w.step(go(w)); got = e.mv?.k === 'short'; } ok(got, '코일을 다 넘어뜨리면 합선'); }
  { const f0 = (safe) => { const { w, e } = mk(100, 1); w.lodeStart(e, w.player, 'ground'); let h = 0; for (let f = 0; f < 200; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; const o = (w.k2Objs || []).find((q) => q.kind === 'ldRod'); if (o) { w.player.x = o.x + (safe ? 6 : 70); w.player.y = o.y; } w.step(go(w)); if (w.player.hp < w.d.maxHp) h++; } return h; }; ok(f0(true) === 0 && f0(false) === 1, '대방전: 구리판 위만 안전'); }
}
function R(v) { return Math.round(v); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

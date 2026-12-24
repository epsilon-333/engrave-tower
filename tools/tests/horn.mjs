// 뿔 기사 (sim/horn.js · 30층 주인): 거리마다 기술 · 불꽃화 · 화염장막 · 단계
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
const { HORN } = await import(root + '/sim/horn.js');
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
const fight = (dx, secs, setup) => {
  const { w, e } = mk(dx), moves = {}, seen = {}; setup?.(w, e);
  for (let f = 0; f < secs * 60; f++) {
    w.player.hp = w.d.maxHp; w.player.ccT = 0;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { w, e, moves, seen };
};
ok(new World({ build: computeBuild({ race: c.race, cls: 'guardian', level: 1, alloc: {}, engravings: {}, gear: {} }), mode: 'field', zoneId: ZONES[0].id, seed: 1 }).makeEnemy('climbRift', 0, 0).def.name === '뿔 기사', '이름 뿔 기사');
{ const { moves } = fight(40, 40); ok((moves.butt || 0) + (moves.rush || 0) >= 2 && !moves.rain, `가까우면 박치기 · 연속 펀치 (${JSON.stringify(moves)})`); ok(moves.spin, '붙어 있으면 회전 베기'); }
{ const { moves, seen } = fight(120, 40); ok(moves.leap && moves.wave && moves.slash, `가운데 도약 · 화염 파동 · 검기 (${JSON.stringify(moves)})`); ok(seen.hsWave && seen.hsLand, '파동 · 착지가 그려진다'); }
{ const { moves, seen } = fight(220, 22); ok(moves.rain && !moves.butt, `멀면 불꽃 세례 (${JSON.stringify(moves)})`); ok(seen.hsBlast?.length >= 6, '불덩이가 떨어져 터진다'); }
{ // 연속 펀치: 뒤로 뺐다가 앞으로 · 네 번
  const { w, e } = mk(50); const D = () => Math.hypot(w.player.x - e.x, w.player.y - e.y), d0 = D(); w.hornStart(e, w.player, 'rush'); let far = d0, punches = 0;
  for (let f = 0; f < 90; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); far = Math.max(far, D()); punches += w.events.filter((v) => v.t === 'hsJab').length; w.events.length = 0; }
  ok(far < d0 + 3 && D() < 20, `뒤로 빼지 않고 돌진 (${Math.round(d0)} → ${Math.round(far)} → ${Math.round(D())})`); ok(punches === HORN.rush.hits, `주먹 ${punches}번`); }
{ // 불꽃화: 70% 아래에서 한 번 · 20초 · 화상
  const { w, e } = mk(40); e.hp = e.maxHp * 0.65; let ign = 0, burned = false;
  for (let f = 0; f < 60 * 8; f++) { w.player.hp = w.d.maxHp; const b = e.mv; w.step(idle(w)); if (e.mv && e.mv !== b && e.mv.k === 'ignite') ign++; if (w.player.st?.burn) burned = true; w.events.length = 0; }
  ok(ign === 1 && e.fireT > 10, `불꽃화 한 번 (${ign} · ${e.fireT?.toFixed(1)}초 남음)`); ok(burned, '불꽃화 중 근접 공격도 화상'); }
{ // 화염장막: 40% 아래 · 고리를 넘으면 피해 · 5초 뒤 사라진다
  const { w, e } = mk(100); e.hp = e.maxHp * 0.35; e.hk = null; w.hornTimers(e); e.hk.ignited = true; e.mvCd = 0;
  let cage = null; for (let f = 0; f < 120 && !cage; f++) { w.step(idle(w)); cage = w.hornCages?.[0]; w.events.length = 0; }
  ok(cage && Math.abs(cage.r - HORN.cage.r) < 1, '내 둘레에 불 고리');
  e.speedMul = 0; e.mv = { k: 'rain', own: 'horn', t: 99 }; w.player.x = cage.x; w.player.y = cage.y; w.step(idle(w));
  const hp0 = w.player.hp = w.d.maxHp; w.player.x = cage.x + cage.r + 30; w.player.y = cage.y; e.speedMul = 0; e.mv = { k: 'rain', own: 'horn', t: 99 }; w.step(idle(w));
  ok(w.player.hp < hp0, `고리를 넘으면 피해 (${Math.round(hp0 - w.player.hp)})`);
  for (let f = 0; f < 60 * 5.5; f++) { w.step(idle(w)); w.events.length = 0; }
  ok(!w.hornCages?.length, '5초 뒤 사라진다'); }
{ // 단계: 검기 1 → 3
  const { w, e } = mk(150); e.bphase = 2; w.hornStart(e, w.player, 'slash'); let n = 0;
  for (let f = 0; f < 90; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); n += w.events.filter((v) => v.t === 'hsSwing').length; w.events.length = 0; }
  ok(n === 3, `3단계 검기 셋 (${n})`); }
{ // 새 기술: 불기둥 · 회오리 · 폭염구 · 화염 분출 (밀어낸다)
  for (const k of ['pillars', 'tornado', 'orb', 'flare']) { const { w, e } = mk(k === 'flare' ? 40 : 150); const d0 = Math.hypot(w.player.x - e.x, w.player.y - e.y); w.hornStart(e, w.player, k); let hurt = 0, ev = {};
    for (let f = 0; f < 60 * 3; f++) { const h0 = w.player.hp = w.d.maxHp; w.step(idle(w)); if (w.player.hp < h0) hurt++; for (const v of w.events) ev[v.t] = 1; w.events.length = 0; }
    ok(hurt > 0, `${k}: 맞는다`); if (k === 'flare') ok(Math.hypot(w.player.x - e.x, w.player.y - e.y) > d0 + 50, '화염 분출이 밀어낸다'); }
}
{ // 박치기: 벽 · 불벽까지 날아가 부딪히면 기절
  const { w, e } = mk(100); (w.hornCages ||= []).push({ x: e.x, y: e.y, r: 90, t: 5, max: 5, tick: 9, src: e, ins: true }); w.player.x = e.x + 30; w.player.y = e.y;
  w.knockPlayer(e.x, e.y, 420, { t: 0.7, wallStun: 0.8 }); w.player.kb.horn = 0.8; let stop = 0;
  for (let f = 0; f < 60; f++) { w.step(idle(w)); if (!w.player.kb && !stop) stop = Math.hypot(w.player.x - e.x, w.player.y - e.y); w.events.length = 0; }
  ok(stop > 70 && stop < 100, `불벽에 부딪혀 멈춘다 (${Math.round(stop)})`); }
{ // 헛친 뿔은 땅에 박힌다 (그때가 빈틈) · 맞히면 쫓아온다 (sim/flow.js)
  const run = (dodge) => { const { w, e } = mk(70); w.hornTimers(e); w.k2Kits.horn.extra.woozy; e.mvCd = 9; w.hornStart(e, w.player, 'butt'); let rest = 0, stuck = 0, next = null, won = null; const m0 = e.mv;
    for (let f = 0; f < 60 * 3; f++) { w.player.hp = w.d.maxHp; if (dodge && f === 20) w.player.y += 60; const before = e.mv; w.step(idle(w)); if (e.mv !== before && e.mv && e.mv !== m0) next ??= e.mv.k; if (e.mv?.k === 'rest') { rest += 1 / 60; if (e.mv.show === 'stuck') stuck++; } if (w.events.some((v) => v.t === 'hsStick')) won = false; if (w.events.some((v) => v.t === 'hsRam')) won = true; w.events.length = 0; }
    return { rest, stuck, next, won }; };
  const miss = run(true), hit = run(false); ok(miss.won === false && miss.rest > 0.9 && miss.stuck > 40, `비키면 뿔이 박혀 ${miss.rest.toFixed(2)}초 빈틈`); ok(hit.won === true && hit.next !== 'rest', `맞히면 쉬지 않는다 (다음 ${hit.next})`);
}
{ // 불 고리로 가두면 뛰어들거나 들이받는다 · 뺀 기술(거대한 뿔 · 회오리 · 폭염구)은 안 나온다
  let good = 0, all = 0; for (let i = 0; i < 6; i++) { const { w, e } = mk(100 + i * 12); w.hornTimers(e); w.hornStart(e, w.player, 'cage'); let seq = [], last = null; for (let f = 0; f < 60 * 4; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); if (e.mv && e.mv !== last) { last = e.mv; seq.push(e.mv.k); } w.events.length = 0; } all++; if (['leap', 'butt'].includes(seq[1])) good++; } ok(good === all, `불 고리 다음은 도약 · 박치기 (${good}/${all})`);
  const { moves } = fight(130, 80); ok(!moves.gore && !moves.tornado && !moves.orb, `뺀 기술은 안 나온다 (${JSON.stringify(moves)})`);
}
{ // 투우: 끝까지 비키면 뿔이 박혀 크게 비틀거린다 · 서 있으면 맞는다
  const { w, e } = mk(130); w.hornTimers(e); w.hornStart(e, w.player, 'sig'); let hurt = 0, ev = new Set(); for (let f = 0; f < 60 * 9 && e.mv?.k === 'sig'; f++) { w.player.hp = w.d.maxHp; w.player.ccT = 0; w.step(idle(w)); if (w.player.hp < w.d.maxHp) hurt++; for (const v of w.events) ev.add(v.t); w.events.length = 0; } ok(hurt > 0 && ev.has('hsPaw') && ev.has('hsRam'), `투우: 서 있으면 받힌다 (${hurt})`);
  { const { w, e } = mk(130); w.hornTimers(e); w.hornStart(e, w.player, 'sig'); let win = 0, stuck = 0, runs = 0, side = 1; for (let f = 0; f < 60 * 12; f++) { w.player.hp = w.d.maxHp; w.player.ccT = 0; const o = (w.k2Objs || []).find((q) => q.kind === 'rtBull'), i = idle(w); if (o?.st === 'run' && Math.hypot(w.player.x - e.x, w.player.y - e.y) < 96) { i.moveX = -Math.sin(o.a) * side; i.moveY = Math.cos(o.a) * side; i.dash = true; w.player.dashCd = 0; } w.step(i); if (e.mv?.k === 'woozy') { win++; if (e.mv.show === 'stuck') stuck++; } if (w.events.some((v) => v.t === 'hsCharge')) { runs++; side = -side; } w.events.length = 0; if (win > 60) break; } ok(win > 30 && stuck > 30, `투우: 끝까지 비키면 뿔이 박혀 비틀거린다 (돌진 ${runs}번 · ${win})`); }
}
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

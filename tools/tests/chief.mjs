// 가면 족장 (sim/chief.js): 가까우면 휘두르기 · 포효, 멀면 세 번 뛰기 · 돌진 · 저주, 고블린 다섯 → 5초 뒤 남은 수만큼 제물 폭발, 평타는 보라 불덩이
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const mk = (dx, seed = 7) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('climbChief', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; w.enemies.push(e);
  return { w, e };
};
// 플레이어를 족장에게서 일정 거리에 붙잡아 두고 사건을 모은다
const fight = (dx, secs, hold = true) => {
  const { w, e } = mk(dx), seen = {}, moves = {};
  if (hold) e.speedMul = 0.05; // 걸어서 다가오지 않게 (거리를 지킨 채로 고르는 기술을 본다)
  for (let f = 0; f < secs * 55; f++) {
    w.player.hp = w.d.maxHp;
    if (hold && !e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * Math.abs(dx); w.player.y = e.y + Math.sin(a) * Math.abs(dx); }
    w.step({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
    if (e.mv) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const v of w.events) (seen[v.t] ||= []).push(v);
    w.events.length = 0;
  }
  return { w, e, seen, moves };
};
{ const { seen, moves } = fight(40, 12); ok(moves.swing && moves.roar, `가까우면 휘두르기 · 포효 (${Object.keys(moves)})`); ok(!moves.jumps3 && !moves.charge && !moves.curse, '가까우면 뛰기 · 돌진 · 저주를 안 쓴다'); ok(seen.chiefRoar?.length, '포효 이펙트'); ok(moves.ring && seen.chiefRing?.length, '붙어 있으면 불길 고리 (2026-12-13)'); }
{ const { seen, moves } = fight(180, 25); ok(['jumps3', 'charge', 'curse'].filter((k) => moves[k]).length >= 2, `멀면 뛰기 · 돌진 · 저주 (${Object.keys(moves)})`); ok(!moves.swing && !moves.roar, '멀면 휘두르기 · 포효를 안 쓴다'); ok((seen.voidCast?.length || 0) > 5, `평타는 보라 불덩이 (${seen.voidCast?.length})`); }
{ // 소환 → 5초 뒤 제물: 고블린이 다 남아 있으면 제물 5 · 고블린은 죽는다
  const { w, e, seen } = fight(180, 22, false);
  ok(seen.chiefRise?.length === 5, `고블린 다섯 소환 (${seen.chiefRise?.length})`);
  ok(seen.chiefSacBlast?.[0]?.n === 5, `남은 다섯이 제물 (${seen.chiefSacBlast?.[0]?.n})`);
  ok(seen.chiefSacBurn?.length === 5, '제물이 된 고블린은 죽는다');
}
{ // 고블린을 다 잡으면 제물이 없어 족장이 빈틈을 보인다
  const { w, e } = mk(180); let exposed = false;
  for (let f = 0; f < 20 * 55; f++) {
    w.player.hp = w.d.maxHp; for (const o of w.enemies) if (o.sacOf === e.id && !o.dead) { o.dead = true; o.hp = 0; }
    w.step({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false }); if (e.exposedT > 0) exposed = true; w.events.length = 0;
  }
  ok(exposed, '제물이 없으면 빈틈');
}

{ // 벽 너머에 있으면 돌아오거나(길찾기) 뛰어넘어서 온다 (2026-12-14: 무빙 — 85~150을 지키므로 120 안까지)
  let tried = 0, came = 0;
  for (let seed = 1; seed <= 6 && tried < 4; seed++) {
    const { w, e } = mk(0, seed); const p = w.player;
    let spot = null;
    for (let k = 0; k < 400 && !spot; k++) { const a = w.rng.range(0, 6.28), d = w.rng.range(90, 170), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (!w.blocked(x, y, e.r) && !w.clearLine(x, y, p.x, p.y)) spot = { x, y }; }
    if (!spot) continue; tried++;
    e.x = spot.x; e.y = spot.y; w.step({ moveX: 0, moveY: 0, aimX: p.x, aimY: p.y, attack: false });
    e.ck.cd = { roar: 99, jumps: 99, charge: 99, curse: 99 }; e.ck.sumT = 99; let best = 1e9;
    for (let f = 0; f < 10 * 55; f++) { p.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: p.x, aimY: p.y, attack: false }); best = Math.min(best, Math.hypot(p.x - e.x, p.y - e.y)); w.events.length = 0; }
    if (best < 120) came++; else console.log('     못 옴', seed, Math.round(best));
  }
  ok(tried && came === tried, `벽 너머에서 다가온다 (${came}/${tried})`);
}
{ // 돌진은 나까지 몸이 벽에 안 닿을 때만
  let bad = 0, n = 0;
  for (let seed = 1; seed <= 4; seed++) { const { w, e } = mk(180, seed); e.speedMul = 0.3;
    for (let f = 0; f < 25 * 55; f++) { w.player.hp = w.d.maxHp; const before = e.mv; w.step({ moveX: 0, moveY: 0, aimX: w.player.x, aimY: w.player.y, attack: false }); if (!before && e.mv?.k === 'charge') { n++; if (e.mv.dist < 60) bad++; } w.events.length = 0; } }
  ok(n > 0 && !bad, `바로 앞이 벽인데 돌진하지 않는다 (돌진 ${n} · 짧은 돌진 ${bad})`);
}
{ // 제물: 멀리 있으면 뛰어와서 터뜨린다
  const { w, e } = mk(200); e.ck = null; w.step({ moveX: 0, moveY: 0, aimX: w.player.x, aimY: w.player.y, attack: false });
  e.ck.cd = { roar: 99, jumps: 99, charge: 99, curse: 99 }; e.ck.sumT = 0; e.speedMul = 0.0001; let hop = false, at = null;
  for (let f = 0; f < 14 * 55; f++) { w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: w.player.x, aimY: w.player.y, attack: false }); if (e.mv?.k === 'hop' && e.mv.then === 'sac') hop = true; for (const v of w.events) if (v.t === 'chiefSacBlast') at = Math.hypot(w.player.x - v.x, w.player.y - v.y); w.events.length = 0; }
  ok(hop && at != null && at < 60, `멀면 뛰어와서 제물 폭발 (뛰기 ${hop} · 폭발과 나의 거리 ${at && Math.round(at)})`);
}
{ // 뛰기: 1단계 한 번 · 2단계부터 세 번 · 높이 솟는다
  for (const [ph, want] of [[0, 1], [1, 3]]) {
    const { w, e } = mk(180); e.forms = null; e.bphase = ph; e.mvCd = 0; e.ck = null; w.chiefTimers(e); e.ck.cd = { roar: 99, jumps: 0, charge: 99, curse: 99 }; e.ck.sumT = 99;
    let lands = 0, top = 0; w.chiefPick(e, w.player, 180);
    for (let f = 0; f < 4 * 55 && e.mv; f++) { e.bphase = ph; w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); top = Math.max(top, e.jumpH || 0); lands += w.events.filter((v) => v.t === 'chiefLand').length; w.events.length = 0; }
    ok(lands === want && top > 60, `${ph + 1}단계 뛰기 ${lands}번 · 높이 ${top | 0}`);
  }
}
{ // 3단계: 고블린 열 · 제물 선택 2초 뒤 폭발 · 둘레가 더 넓다
  const { w, e } = mk(40); e.forms = null; e.bphase = 2; e.mvCd = 0; w.chiefTimers(e); e.ck.p3 = true; e.ck.sumT = 0; e.ck.cd = { roar: 99, jumps: 99, charge: 99, curse: 99 };
  w.chiefPick(e, w.player, 40); for (let f = 0; f < 1.2 * 55; f++) { w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); w.events.length = 0; }
  const gob = w.enemies.filter((o) => o.sacOf === e.id && !o.dead).length; ok(gob === 10, `3단계 고블린 ${gob}`);
  for (const o of w.enemies) if (o.sacOf === e.id) o.speedMul = 0;
  w.player.invuln = 1e9; let tSel = null, tBlast = null, r = 0;
  for (let f = 0; f < 9 * 55; f++) { e.bphase = 2; w.player.x = e.x + 20; w.player.y = e.y; w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 });
    for (const v of w.events) { if (v.t === 'chiefSacMark' && tSel == null) tSel = w.t; if (v.t === 'chiefSacBlast' && tBlast == null) { tBlast = w.t; r = v.r; } } w.events.length = 0; if (tBlast) break; }
  ok(tSel != null && tBlast != null && Math.abs(tBlast - tSel - 2) < 0.1, `제물 선택 → 폭발 ${(tBlast - tSel).toFixed(2)}초`);
  ok(r > 70 + 18 * 10, `3단계 폭발 둘레 ${r}`);
}
{ // 3단계가 되면 뒤로 뛰어 거리를 벌리고 곧바로 대소환
  const { w, e } = mk(40); e.forms = null; w.chiefTimers(e); e.ck.sumT = 20; e.bphase = 2; e.mvCd = 0;
  const d0 = Math.hypot(e.x - w.player.x, e.y - w.player.y); let tSum = null, dMax = d0;
  for (let f = 0; f < 4 * 55; f++) { e.bphase = 2; w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); dMax = Math.max(dMax, Math.hypot(e.x - w.player.x, e.y - w.player.y)); if (tSum == null && e.mv?.k === 'summon') tSum = w.t; }
  ok(dMax > d0 + 60, `3단계 거리 벌리기 ${d0.toFixed(0)} → ${dMax.toFixed(0)}`);
  ok(tSum != null && tSum < 3, `3단계 곧바로 대소환 ${tSum?.toFixed(2)}초`);
}
{ // 불길 시계바늘: 내 자리를 가운데로 · 막대에 맞으면 화상 · 끝나면 불장판에 서 있으면 화상
  const { w, e } = mk(40); e.forms = null; w.chiefTimers(e); const px = w.player.x, py = w.player.y;
  w.chiefRing(e); ok(Math.abs(e.mv.cx - px) < 1 && Math.abs(e.mv.cy - py) < 1, '시계바늘 가운데 = 내 자리');
  let hit = 0; const hp0 = () => (w.player.hp = w.d.maxHp);
  for (let f = 0; f < 60 * 2.5; f++) { hp0(); w.player.x = px + 30; w.player.y = py; const h = w.player.hp; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); if (w.player.hp < h) hit++; if (e.mv?.k !== 'ring') break; }
  ok(hit >= 1 && e.mv?.k !== 'ring', `막대 · 타오름에 맞음 ${hit}`);
  ok(!!e.ck.fire, '불장판 남음');
  delete w.player.st.burn; let burnHits = 0;
  for (let f = 0; f < 55 * 2; f++) { const h = (w.player.hp = w.d.maxHp); w.player.x = px + 30; w.player.y = py; e.mv = null; e.mvCd = 9; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); if (w.player.hp < h) burnHits++; }
  ok(burnHits >= 2 && !!w.player.st.burn, `불장판 화상 ${burnHits}번`);
}
{ // 새 기술 여섯 (sim/mask.js): 맞히고 · 피할 길이 있다 · 싸움에서 섞여 나온다
  const go = (k, ph, secs, act) => { const { w, e } = mk(90); e.forms = null; e.bphase = ph; e.speedMul = 0.0001; const stop = () => { for (const q in e.ck.cd) e.ck.cd[q] = 99; for (const q in e.chiefK.cd) e.chiefK.cd[q] = 99; e.ck.sumT = 99; e.ck.sacT = null; e.ck.p3 = true; e.ck.meleeT = 0; e.ck.stuckT = 0; e.mvCd = 9; e.atkCd = 9; }; w.chiefTimers(e); stop(); w.chiefStart(e, w.player, k); const ev = []; let hurt = 0;
    for (let i = 0; i < secs * 60; i++) { e.bphase = ph; e.forms = null; stop(); const p = w.player; p.ccT = 0; w.projs = w.projs.filter((q) => q.hand || q.owner === 'p'); act?.(w, e, p, i); p.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: p.x + 10, aimY: p.y, attack: false }); if (p.hp < w.d.maxHp) hurt++; ev.push(...w.events); w.events.length = 0; } return { hurt, ev, left: (w.k2Objs || []).filter((o) => o.kind.startsWith('cm')).length }; };
  for (const [k, s, ev] of [['totem', 8, 'cmSpew'], ['maw', 9, 'cmChomp'], ['axe', 7, 'cmWhoosh'], ['stake', 7, 'cmStab'], ['ambush', 6, 'cmPuff'], ['fire', 9, 'cmCrackle']]) { const r = go(k, 2, s); ok(r.ev.some((v) => v.t === ev) && r.hurt > 0 && !r.left, `새 기술 ${k}: 맞은 ${r.hurt} · 남은 물건 ${r.left}`); }
  { const r = go('axe', 0, 5, (w, e, p, f) => { const o = (w.k2Objs || []).find((q) => q.kind === 'cmAxe'); if (o) p.y = o.y + 50; }); ok(!r.hurt, `진자 도끼는 옆으로 비키면 안 맞는다 (${r.hurt})`); }
  { const { w, e } = mk(120); const seen = {}; for (let f = 0; f < 60 * 70; f++) { w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); if (e.mv) seen[e.mv.k] = 1; w.events.length = 0; } ok(['totem', 'maw', 'axe', 'stake', 'ambush', 'fire'].filter((k) => seen[k]).length >= 5 && seen.summon, `섞여 나온다 (${Object.keys(seen)})`); }
}
if (fails) { console.log(`${fails} FAIL`); process.exit(1); } else console.log('ALL OK');

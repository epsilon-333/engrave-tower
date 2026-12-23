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
{ const { moves } = fight(40, 16); ok((moves.butt || 0) + (moves.rush || 0) >= 2 && !moves.rain, `가까우면 박치기 · 연속 펀치 (${JSON.stringify(moves)})`); ok(moves.spin, '붙어 있으면 회전 베기'); }
{ const { moves, seen } = fight(120, 40); ok(moves.leap && moves.wave && moves.slash, `가운데 도약 · 화염 파동 · 검기 (${JSON.stringify(moves)})`); ok(seen.hornWave && seen.hornLand, '파동 · 착지가 그려진다'); }
{ const { moves, seen } = fight(220, 22); ok(moves.rain && !moves.butt, `멀면 불꽃 세례 (${JSON.stringify(moves)})`); ok(seen.hornBlast?.length >= 6, '불덩이가 떨어져 터진다'); }
{ // 연속 펀치: 뒤로 뺐다가 앞으로 · 네 번
  const { w, e } = mk(50); const D = () => Math.hypot(w.player.x - e.x, w.player.y - e.y), d0 = D(); w.hornStart(e, w.player, 'rush'); let far = d0, punches = 0;
  for (let f = 0; f < 90; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); far = Math.max(far, D()); punches += w.events.filter((v) => v.t === 'hornPunch').length; w.events.length = 0; }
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
  for (let f = 0; f < 90; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); n += w.events.filter((v) => v.t === 'hornSwing').length; w.events.length = 0; }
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
{ // 새 기술 둘 (sim/steed.js): 맞히고 · 비켜서면 안 맞고 · 섞여 나온다
  const go = (k, ph, secs, act) => { const { w, e } = mk(110); w.hornTimers(e); e.forms = null; const stop = () => { for (const q in e.hk.cd) e.hk.cd[q] = 99; for (const q in e.hornK.cd) e.hornK.cd[q] = 99; e.hk.meleeT = 0; e.mvCd = 9; e.atkCd = 9; e.bphase = ph; e.boCd = 9; }; stop(); w.hornStart(e, w.player, k); let hurt = 0; const ev = new Set();
    for (let i = 0; i < secs * 60; i++) { stop(); w.projs = w.projs.filter((q) => q.owner === 'p'); w.player.ccT = 0; act?.(w, w.player); w.player.hp = w.d.maxHp; w.step(idle(w)); if (w.player.hp < w.d.maxHp) hurt++; for (const v of w.events) ev.add(v.t); w.events.length = 0; } return { hurt, ev, left: (w.k2Objs || []).filter((o) => o.kind.startsWith('hs')).length }; };
  { const r = go('steeds', 2, 7), r2 = go('gore', 2, 6); ok(r2.hurt > 0 && r2.ev.has('hsClamp') && !r2.left, `거대한 뿔: 맞은 ${r2.hurt}`); ok(r.ev.has('hsHorn') && !r.left, `유령 군마 세 물결 (맞은 ${r.hurt})`); }
  { const r = go('steeds', 0, 4, (w, p) => { const o = (w.k2Objs || []).find((q) => q.kind === 'hsSteed'); if (o) p.y = o.y; }); ok(r.hurt > 0, `군마 줄에 서 있으면 맞는다 (${r.hurt})`); }
  { const r = go('gore', 0, 4, (w, p) => { const o = (w.k2Objs || []).filter((q) => q.kind === 'hsGore' && !q.hit); if (o.length) { p.x = o[o.length - 1].x + 60; } }); ok(!r.hurt, `뿔 밖으로 나가면 안 맞는다 (${r.hurt})`); }
  { const { moves } = fight(130, 80); ok(moves.steeds && moves.gore, `섞여 나온다 (${JSON.stringify(moves)})`); }
}
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

// 슬라임 왕 (sim/slime.js): 거리마다 고르는 기술 · 슬라임공이 터져 방울 · 맞으면 작은 슬라임 · 첫 죽음에 둘로 · 점액 길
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
const mk = (dx, hp = 1e9) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('climbQueen', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = hp; e.speedMul = 0.0001; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const fight = (dx, secs, ph = 0) => {
  const { w, e } = mk(dx), moves = {}, seen = {};
  for (let f = 0; f < secs * 60; f++) {
    w.player.hp = w.d.maxHp; w.player.ccT = 0; e.bphase = ph; w.enemies = w.enemies.filter((m) => m === e || w.t % 8 > 0.02);
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { w, e, moves, seen };
};
const all = {};
for (const [dx, ph] of [[40, 0], [40, 1], [110, 0], [110, 1], [170, 1]]) { const { e, moves, seen } = fight(dx, 30, ph); Object.assign(all, moves); ok(Object.keys(moves).length >= 4 && Number.isFinite(e.x + e.y) && !(e.kGone && !e.mv), `거리 ${dx} · ${ph + 1}단계 (${Object.keys(moves).join(' ')})`); if (ph === 0) ok(!moves.big && !moves.call && !moves.gulp, '1단계에는 거대 슬라임공이 없다'); void seen; }
const run = (k, secs, o = {}) => { const { w, e } = mk(o.d ?? 80); e.flowAt = 1e9; e.bphase = o.ph ?? 1; e.mv = null; if (o.half) e.isHalf = true; w.slimeTimers(e); const st = w.slimeStart(e, w.player, k), seen = {}, ks = new Set(); let hurt = 0, f = 0; const mv0 = e.mv; if (st) all[k] = 1;
  for (; f < secs * 60; f++) { if (e.mv) ks.add(e.mv.k); e.mvCd = 99; if (e.slimeK) e.slimeK.meleeT = 0; const h = w.player.hp = w.d.maxHp; o.each?.(w, e, f); w.step(idle(w)); if (w.player.hp < h - 2) hurt++; for (const v of w.events) seen[v.t] = (seen[v.t] || 0) + 1; w.events.length = 0; } return { w, e, st, seen, hurt, ks, mv0 }; };
{ const q = run('big', 4); const n = q.w.enemies.filter((o) => !o.dead && o.slimeOf === q.e.id).length; ok(n === 3 && q.seen.kjBallPop, `거대 슬라임공: 터지고 슬라임 셋 (${n})`); for (let i = 0; i < 10; i++) q.w.damageEnemy(q.e, 5, 'phys', {}); ok(q.w.enemies.filter((o) => !o.dead && o.slimeOf === q.e.id).length === n, '맞아도 슬라임이 생기지 않는다'); }
{ const q = run('rain', 5, { ph: 0 }); ok(q.seen.kjLand === 12 && q.seen.kjHop === 6 && q.hurt >= 1, `하늘에서 여섯 개 · 저마다 한 번 더 튄다 (${q.seen.kjLand} · 맞음 ${q.hurt})`); }
{ let top = 0, chase = 0; const q = run('bounce', 7, { each: (w, e) => { top = Math.max(top, e.jumpH || 0); if (e.mv?.st === 'air' && e.mv.i >= e.mv.n && e.mv.u < 0.6) { w.player.x += 1.2; chase = Math.max(chase, Math.abs(e.mv.x1 - e.mv.x0)); } } }); ok(q.seen.kjBurst === 4 && top > 120 && chase > 20 && q.ks.has('rest') && !q.e.mv, `통통 뛰기 셋 + 크게 하나 · 그림자가 쫓고 · 퍼져서 쉰다 (${q.seen.kjBurst} · 높이 ${top | 0} · 쫓은 ${chase | 0})`); }
{ let gone = false; const q = run('sink', 3, { d: 120, each: (w, e) => { gone ||= e.kGone; } }); ok(gone && !q.e.kGone && q.seen.kjBurst >= 1 && Math.hypot(q.e.x - q.w.player.x, q.e.y - q.w.player.y) < 130, '땅속으로 들어가 내 곁에서 솟는다'); }
{ const g = run('pools', 5, { each: (w, e, f) => { if (f === 0) (w.slimeTrail ||= []).push({ x: w.player.x + 60, y: w.player.y + 8, t: 9, max: 9, r: 10, s: 1 }); } }); ok(g.seen.kjGeyser >= 4 && g.hurt >= 1, `점액 길이 차례로 솟는다 (${g.seen.kjGeyser})`); const l = run('lash', 2, { d: 70 }); ok(l.seen.kjSwish === 1 && l.hurt === 1, '채찍 팔은 한 번 맞힌다'); const u = run('puff', 3, { d: 40 }); ok(u.ks.has('rest'), '터진 뒤 퍼져서 쉰다'); run('slam', 1, { d: 30 }); run('ball', 3); }
{ // 3단계: 둘이 양쪽에서 뛰어들어 부딪힌다 → 둘 다 퍼진다
  const { w, e } = mk(100, 1e6); e.climb = true; e.bphase = 2; w.step(idle(w)); const H = w.enemies.filter((o) => !o.dead && o.isHalf); for (const h of H) { h.invulnT = 0; h.mvCd = 99; } const st = w.slimeStart(H[0], w.player, 'pair'); all.pair = st ? 1 : 0; let side = 0, burst = 0, hurt = 0, rest = 0;
  for (let f = 0; f < 60 * 4; f++) { for (const h of H) h.mvCd = 99; const h0 = w.player.hp = w.d.maxHp; w.step(idle(w)); if (w.player.hp < h0 - 2) hurt++; if (H.every((h) => h.mv?.st === 'sq')) side = (H[0].x - w.player.x) * (H[1].x - w.player.x) + (H[0].y - w.player.y) * (H[1].y - w.player.y); if (H.every((h) => h.mv?.k === 'rest')) rest++; for (const v of w.events) if (v.t === 'kjBurst') burst++; w.events.length = 0; }
  ok(st && side < 0 && burst === 1 && hurt >= 1 && rest > 30 && H.every((h) => !h.mv && !(h.jumpH > 0)), `둘이 덮치기: 나를 사이에 두고 (${side | 0}) · 터짐 ${burst} · 퍼져서 쉼 ${(rest / 60).toFixed(1)}초`);
}
{ const SK = ['slam', 'lash', 'ball', 'big', 'rain', 'sink', 'puff', 'bounce', 'pair', 'pools'], miss = SK.filter((k) => !all[k]), cut = ['toss', 'wave', 'grab', 'spin', 'call', 'roll', 'gulp'].filter((k) => all[k]); ok(!miss.length && !cut.length, `기술이 모두 (빠짐: ${miss.join(' ') || '없음'} · 뺀 것: ${cut.join(' ') || '안 나온다'})`); }
{ // 3단계가 되면 둘로 · 남은 체력을 반씩 · 체력바는 원래 것 (barMax)
  const { w, e } = mk(120, 900); e.climb = true; e.hp = 280; e.bphase = 2; e.morphT = 0; e.mvCd = 99;
  w.step(idle(w));
  const halves = w.enemies.filter((o) => !o.dead && o.isHalf);
  ok(e.dead && halves.length === 2 && halves.every((h) => Math.abs(h.maxHp - 140) < 1 && h.barMax === 900 && h.climb), `3단계: 둘로 갈라진다 (${halves.map((h) => Math.round(h.maxHp)).join(', ')} · 막대 ${halves[0]?.barMax})`);
  for (const h of halves) { h.invulnT = 0; w.damageEnemy(h, 5000, 'true', {}); }
  ok(halves.every((h) => h.dead) && !w.enemies.some((o) => !o.dead && o.isHalf), '갈라진 몸은 다시 갈라지지 않는다');
}
{ // 점액 길: 밟으면 느려진다
  const { w, e } = mk(120); e.speedMul = 1; e.mvCd = 99;
  for (let f = 0; f < 90; f++) { w.player.hp = w.d.maxHp; e.mvCd = 99; w.step(idle(w)); w.events.length = 0; }
  ok(w.slimeTrail?.length > 3, `지나간 길에 점액 (${w.slimeTrail?.length})`);
  const o = w.slimeTrail[0]; w.player.x = o.x; w.player.y = o.y; e.x += 400; w.step(idle(w)); ok(w.player.oozeT > 0, '점액 위: 느려진다');
  for (let f = 0; f < 200; f++) w.step(idle(w)); ok(!w.slimeTrail.some((q) => q === o), '3초 뒤 사라진다');
}
if (fails) { console.log(`${fails} FAIL`); process.exit(1); } else console.log('ALL OK');

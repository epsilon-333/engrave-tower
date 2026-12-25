// 용암 거북 (25층 수호자 · sim/turtle.js): 거리마다 기술 · 여덟 기술 모두 · 화염구슬 나선 · 용암 가시 터져 방울 · 구르다 부딪히면 뒤집혀 버둥 · 등딱지 날기 · 돌 솟기
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { TURTLE } = await import(root + '/sim/turtle.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ALL_ZONES } = await import(root + '/data/monsters.js');
const { buildClimbFloor } = await import(root + '/sim/climbmap.js');
const C = await import(root + '/data/climb.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const fight = (dx, secs, seed = 7, ph = 0, mixed = false) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const f = 25, z = ALL_ZONES.find((x) => x.id === C.actOf(f).zone), run = { f, seed };
  const w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed, map: buildClimbFloor(z, seed, f, C.floorKind(f)), tower: { f }, climb: { run, f, kind: C.floorKind(f) } }); // 25층 둥지 그대로
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const cx = w.tw * 8, cy = w.th * 8 + 40; w.player.x = cx - dx / 2; w.player.y = cy; // 기둥 사이 줄
  const e = w.makeEnemy('lavaTurtle', cx + dx / 2, cy, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; w.enemies.push(e); e.speedMul = 0.05; e.bphase = ph; e.forms = null;
  const moves = {}, seen = {}; let orbMaxR = 0, orbN = 0, drops = 0, kb0 = null, push = 0, badBreath = 0;
  for (let f = 0; f < secs * 55; f++) {
    w.player.hp = w.d.maxHp; e.bphase = ph; e.forms = null; if (w.enemies.length > 1) w.enemies = [e]; // 층이 나중에 내보내는 거북은 치운다
    if (!e.mv && !w.player.kb) { e.x = cx + dx / 2; e.y = cy; const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    w.turtleTimers(e); if (!mixed) for (const q in e.turtleK.cd) e.turtleK.cd[q] = 99; // 먼저 있던 기술만 본다
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const pr of w.projs) if (pr.skind === 'lavaOrb') orbMaxR = Math.max(orbMaxR, Math.hypot(pr.x - e.x, pr.y - e.y));
    orbN = Math.max(orbN, w.projs.filter((pr) => pr.skind === 'lavaOrb' && pr.life > TURTLE.orbs.life - 0.05).length); drops += w.projs.filter((pr) => pr.skind === 'lavaDrop').length; // 구슬은 한 번에 나온 수
    const P = w.player; if (P.kb && !kb0 && e.mv?.k === 'bash') kb0 = { x: P.x, y: P.y }; if (kb0 && !P.kb) { push = Math.max(push, Math.hypot(P.x - kb0.x, P.y - kb0.y)); kb0 = null; }
    for (const v of w.events) if (v.t === 'turtleBreath' && (Math.sign(v.x - e.x) !== v.dir || Math.cos(v.ang) * v.dir < 0.6)) badBreath++;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { moves, seen, orbMaxR, orbN, drops, push, badBreath };
};
const all = {};
{ const { moves } = fight(40, 15); Object.assign(all, moves); ok(moves.slam && !moves.spikes && !moves.charge, `가까우면 내려치기 · 박치기 · 브레스 (${JSON.stringify(moves)})`); ok(moves.erupt, '붙어 있으면 껍질 분출 (2026-12-13)'); }
{ const r = fight(110, 40); Object.assign(all, r.moves); ok(r.moves.spikes && r.moves.shell && !r.moves.slam, `가운데 (${JSON.stringify(r.moves)})`); ok(!r.moves.orbs || r.orbMaxR > 60, `화염구슬이 나선으로 벌어진다 (${r.orbMaxR | 0})`); }
{ const r = fight(220, 60); Object.assign(all, r.moves); ok(r.moves.spikes && !r.moves.slam, `멀면 가시 · 구슬 · 구르기 (${JSON.stringify(r.moves)})`);
  ok(r.seen.turtleBoom?.length >= 3, `가시가 터진다 (${r.seen.turtleBoom?.length})`);
  ok(!r.moves.orbs && !r.moves.breath, '멀면 구슬 · 브레스를 안 쓴다 (닿지 않는다 · 2026-12-16)'); }
{ const r = fight(30, 70); Object.assign(all, fight(150, 60, 11, 1).moves, fight(90, 60, 5, 1).moves); Object.assign(all, r.moves); ok(r.push > 200, `박치기에 쭉 밀려난다 (${r.push | 0})`); ok(r.badBreath === 0 && r.seen.turtleBreath?.length, `브레스는 입에서 앞으로만 (${r.seen.turtleBreath?.length} · 어긋남 ${r.badBreath})`); }
for (const [ph, on, sn, dr] of [[0, 2, 5, false], [1, 4, 5, true], [2, 6, 8, true]]) {
  const r = fight(110, 90, 7, ph), sp = r.seen.turtleSpike || [], per = sp.length / Math.max(1, r.moves.spikes || 0), h = sp[0]?.h;
  ok((!r.moves.orbs || r.orbN === on) && per > sn - 2 && per <= sn && (r.drops > 0) === dr && h === (ph ? 1.5 : 1), `${ph + 1}단계: 구슬 ${r.orbN} · 가시 ${per.toFixed(1)} · 키 ×${h} · 방울 ${r.drops > 0}`);
}
{ const r = fight(30, 30, 9, 2), b = r.seen.turtleBreath || []; ok(b.length && b.every((v) => v.big === 1.5) && Math.max(...b.map((v) => v.len)) > 150, `3단계 브레스 크기 ×1.5 (${Math.max(...b.map((v) => v.len)) | 0} · ${[...new Set(b.map((v) => v.big))]})`); ok(r.push > 260, `3단계 박치기 ×1.3 (${r.push | 0})`); }
for (let s = 13; s < 17 && !all.inhale; s++) Object.assign(all, fight(80, 40, s).moves);
ok(['slam', 'bash', 'breath', 'orbs', 'charge', 'spikes', 'shell', 'rocks', 'bombs', 'crawl', 'inhale'].every((k) => all[k]), `열한 기술 모두 (${Object.keys(all).join(',')})`);
// 2026-12-11 사용자: 뒤집혀 버둥 3초 · 등딱지 날기(받는 피해 -30%) · 돌 솟기(벽 · 다시 쓰면 가라앉음 · 용암엔 없음)
const { T_FLOOR } = await import(root + '/sim/mapgen.js');
const arena = (ph = 0) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const f = 25, z = ALL_ZONES.find((x) => x.id === C.actOf(f).zone), seed = 7;
  const w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed, map: buildClimbFloor(z, seed, f, C.floorKind(f)), tower: { f }, climb: { run: { f, seed }, f, kind: C.floorKind(f) } });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const cx = w.tw * 8, cy = w.th * 8 + 40; w.player.x = cx - 60; w.player.y = cy;
  const e = w.makeEnemy('lavaTurtle', cx + 60, cy, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; w.enemies.push(e); e.speedMul = 0.05; e.bphase = ph; e.forms = null;
  const run = (secs, each) => { for (let i = 0; i < secs * 60; i++) { w.player.hp = w.d.maxHp; e.bphase = ph; e.forms = null; if (w.enemies.length > 1) w.enemies = [e]; e.mvCd = 99; w.step(idle(w)); each?.(i); } };
  return { w, e, run, cx, cy };
};
const hit1 = (w, e) => { const h0 = e.hp; w.damageEnemy(e, 100, 'true', {}); const d = h0 - e.hp; e.hp = h0; return d; };
{ // 돌 솟기 (2026-12-16 사용자): 큰 돌(2×2칸) 하나가 내 발밑에서 · 맞고 밀려난다 · 벽이 된다 · 다시 쓰면 먼저 것은 가라앉는다 · 거북이 쓰러지면 모두 가라앉는다
  const { w, e, run } = arena(); let hurt = 0;
  const p0 = { x: w.player.x, y: w.player.y }; w.turtleStart(e, w.player, 'rocks');
  run(1.6, () => { if (w.player.hp < w.d.maxHp) hurt++; });
  const uniq = () => [...new Set(w.rocks?.values() || [])], up = uniq().filter((r) => r.st === 'up');
  ok(up.length === 1 && up[0].big && up[0].keys.length === 4 && up[0].keys.every((k) => w.tiles[k] === T_FLOOR) && Math.hypot(up[0].x - p0.x, up[0].y - p0.y) < 20, `큰 돌 하나가 내 발밑에서 (${up.length} · ${up[0] ? Math.hypot(up[0].x - p0.x, up[0].y - p0.y) | 0 : '-'})`);
  ok(up[0] && [[-10, -10], [10, -10], [-10, 10], [10, 10]].every(([dx, dy]) => w.wallAt(up[0].x + dx, up[0].y + dy)), '네 칸 모두 벽');
  ok(hurt > 0 && !w.blocked(w.player.x, w.player.y, 4), `맞고 밀려나 갇히지 않는다 (${hurt})`);
  const first = up[0]; w.player.x = p0.x + 60; w.turtleStart(e, w.player, 'rocks'); run(0.5);
  ok(first?.st === 'sink', '다시 쓰면 먼저 솟은 돌은 가라앉는다');
  run(1.2); ok(uniq().filter((r) => r.st === 'up').length === 1 && !uniq().includes(first), `새 돌 하나 · 먼저 돌은 사라짐 (${uniq().length})`);
  { const r0 = uniq().find((r) => r.st === 'up'); ok(r0 && w.rayLen(r0.x - 40, r0.y, 0, 80) < 40, '솟은 돌은 브레스 · 화살을 막는다'); }
  e.dead = true; run(0.7); ok(!w.rocks.size, '거북이 쓰러지면 돌이 모두 가라앉는다');
  { const { w, e, run } = arena(); let lava = 0; for (let k = 0; k < 6; k++) { w.player.x = w.tw * 8 + (k % 2 ? 1 : -1) * (w.tw * 8 - 6 * 16); w.player.y = w.th * 8 + 40; w.turtleStart(e, w.player, 'rocks'); run(1.6); for (const r of new Set(w.rocks.values())) for (const kk of r.keys) if (w.tiles[kk] !== T_FLOOR) lava++; } ok(lava === 0, `용암 도랑 곁에서도 용암 위에는 안 솟는다 (${lava})`); }
}
{ // 구르다 솟은 돌에 부딪히면 벌렁 뒤집혀 3초 버둥 · 받는 피해 ×1.5 · 그 뒤 일어선다
  const { w, e, run, cx, cy } = arena(); const base = hit1(w, e);
  w.player.x = cx - 140; w.player.y = cy; e.x = cx + 120; e.y = cy; // 돌은 멀리 (바로 앞이면 구르지 않는다)
  const ti = Math.floor(cy / 16) * w.tw + Math.floor((cx - 20) / 16); (w.rocks ||= new Map()).set(ti, { i: ti, x: (ti % w.tw) * 16 + 8, y: Math.floor(ti / w.tw) * 16 + 8, st: 'up', k: 0, seed: 1 });
  w.turtleStart(e, w.player, 'charge'); let flipAt = -1, upAt = -1, mul = 0;
  run(5, (i) => { if (e.mv?.k === 'flip' && flipAt < 0) { flipAt = i; mul = hit1(w, e) / base; } if (flipAt >= 0 && upAt < 0 && !e.mv) upAt = i; });
  const dur = (upAt - flipAt) / 60;
  { const { w, e, cx, cy } = arena(); e.x = cx + 60; e.y = cy; w.player.x = cx - 100; const ti = Math.floor(cy / 16) * w.tw + Math.floor((cx + 30) / 16); (w.rocks ||= new Map()).set(ti, { i: ti, x: (ti % w.tw) * 16 + 8, y: Math.floor(ti / w.tw) * 16 + 8, st: 'up', k: 0, seed: 1 });
    const lane = w.turtleLane(e, Math.PI); ok(lane == null || w.bodyRay(e, lane, 90) >= 90, `바로 앞 돌에는 구르지 않는다 (${lane == null ? '안 구름' : lane.toFixed(2)})`); }
  ok(flipAt > 0 && Math.abs(mul - 1.5) < 0.01 && dur > 1.8 && dur < 2.0, `돌에 부딪혀 뒤집힌다 (1.5초 · 2026-12-16) · 피해 ×${mul.toFixed(2)} · ${dur.toFixed(2)}초 뒤 일어선다`);
}
{ // 등딱지 날기: 받는 피해 -30% · 벽 · 돌 · 용암 가장자리에 튕긴다 · 나를 친다 · 끝나면 원래대로
  const { w, e, run } = arena(); const base = hit1(w, e); let bounce = 0, hitP = 0, mul = 0, inLava = 0;
  w.turtleStart(e, w.player, 'shell');
  run(6.2, () => { e.tk.meleeT = 0; for (const v of w.events) { if (v.t === 'turtleBounce') bounce++; } if (e.mv?.ph === 'fly' && !mul) mul = hit1(w, e) / base; if (w.player.hp < w.d.maxHp) hitP++; if (w.turtleLava(e.x, e.y, e.r - 3)) inLava++; w.events.length = 0; });
  ok(Math.abs(mul - 0.7) < 0.01, `등딱지 속 받는 피해 ×${mul.toFixed(2)}`);
  ok(bounce >= 2 && inLava === 0, `벽 · 용암 가장자리에 튕긴다 (${bounce}번 · 용암 ${inLava})`);
  ok(hitP > 0, '날아가는 등딱지에 맞는다');
  ok(!e.mv && (e.takeK || 1) === 1 && Math.abs(hit1(w, e) / base - 1) < 0.01, `끝나면 받는 피해 원래대로 (${e.mv?.k} · ${e.takeK} · ×${(hit1(w, e) / base).toFixed(2)})`);
}
{ // 공중에 뜬 채 굳지 않는다 (2026-12-16): 기절하면 뛰던 자세는 바로 내려오고 · 떠오른 높이(flyT)는 그림 없이도 줄어든다
  const { w, e, run } = arena(); e.mv = null; w.mobPose(e, 'rear', 1.2); e.st.stun = 1; run(0.1); const poseGone = !e.pose;
  const g = w.makeEnemy('goblin', e.x - 40, e.y, { noAffix: true }); g.state = 'chase'; w.enemies.push(g); g.flyT = g.flyMax = 0.5; g.flyH = 20; g.st.stun = 2; w.enemies = [e, g]; for (let i = 0; i < 40; i++) { e.mvCd = 99; w.step(idle(w)); }
  ok(poseGone && !(g.flyT > 0), `기절하면 공중 자세가 풀리고 떠오른 몸도 내려온다 (자세 ${poseGone} · flyT ${g.flyT})`);
}
{ // 구르다 솟은 돌에 처박히면 그 돌은 부서진다 (2026-12-24)
  const { w, e, run, cx, cy } = arena(); e.x = cx + 110; e.y = cy; w.player.x = cx - 120; w.player.y = cy; w.rockRaise(e, w.rockSpot(cx - 20, cy, e), 0.05); run(0.6); const n0 = new Set(w.rocks.values()).size; let sh = 0; w.turtleStart(e, w.player, 'charge'); run(2.4, () => { for (const v of w.events) if (v.t === 'turtleShatter') sh++; w.events.length = 0; });
  ok(n0 === 1 && sh === 1 && !w.rocks.size, `돌에 처박히면 돌이 부서진다 (${n0} → ${w.rocks.size} · ${sh})`);
}
{ // 열기 폭풍 (sim/magma.js): 맞히고 · 돌 뒤로 피할 길이 있다 · 싸움에서 섞여 나온다
  const go = (k, ph, secs, act) => { const { w, e, cx, cy } = arena(ph); e.x = cx + 45; e.speedMul = 0.0001; w.turtleTimers(e); const stop = () => { for (const q in e.tk.cd) e.tk.cd[q] = 99; for (const q in e.turtleK.cd) e.turtleK.cd[q] = 99; e.tk.meleeT = 0; e.mvCd = 9; }; stop(); w.turtleStart(e, w.player, k); const ev = []; let hurt = 0;
    for (let i = 0; i < secs * 60; i++) { e.bphase = ph; e.forms = null; if (w.enemies.length > 1) w.enemies = [e]; stop(); const p = w.player; p.ccT = 0; act?.(w, e, p, i); p.hp = w.d.maxHp; w.step(idle(w)); if (p.hp < w.d.maxHp - 5) hurt++; ev.push(...w.events); w.events.length = 0; } return { hurt, ev, left: (w.k2Objs || []).filter((o) => o.kind.startsWith('mt')).length }; };
  for (const [k, s, ev] of [['heat', 6, 'mtWave']]) { const r = go(k, 2, s); ok(r.ev.some((v) => v.t === ev) && r.hurt > 0 && !r.left, `새 기술 ${k}: 맞은 ${r.hurt} · 남은 물건 ${r.left}`); }
  { const r = go('heat', 0, 6, (w, e, p) => { const o = [...(w.rocks?.values() || [])].find((q) => q.big && q.st !== 'sink'); if (o) { const a = Math.atan2(o.y - e.y, o.x - e.x); p.x = o.x + Math.cos(a) * 30; p.y = o.y + Math.sin(a) * 30; } else { p.x = e.x - 100; p.y = e.y; } }); ok(r.ev.some((v) => v.t === 'mtWave') && !r.hurt, `솟은 돌 뒤에 숨으면 안 맞는다 (${r.hurt})`); }
  { const { moves } = fight(110, 60, 7, 1, true); ok(moves.heat && !moves.wyrm && !moves.spout && !moves.blade, `열기 폭풍은 나오고 뺀 기술은 안 나온다 (${JSON.stringify(moves)})`); }
}
console.log(fails ? `\n${fails}개 실패` : '\nALL OK');
process.exitCode = fails ? 1 : 0;

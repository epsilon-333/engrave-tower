// 70층 공장관리자 (sim/factory.js): 기술 열다섯 · 숨은 채 남지 않는다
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
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 70, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 7 });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('shardQueen', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; w.enemies.push(e);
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
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [200, 1], [200, 2]]) { const r = fight(dx, 45, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.keys(r.moves).join(' ')})`); ok(!r.e.fmHot || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y), '자리가 숫자'); }
const SK = ['punch', 'combo', 'rocket', 'lasers', 'spikes', 'drones', 'oil', 'press', 'missiles', 'shutter', 'overload'];
ok(!['zap', 'spin', 'grid', 'magnet'].some((k) => all[k]), '겹치는 옛 기술 넷은 안 나온다');

// ── 진짜 공장 홀에서: 내 자리를 읽고 기계를 고른다 (2026-12-24)
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const { fmRead } = await import(root + '/sim/factory.js');
const hall = (x, y, ph = 0, ex = 0, ey = -20, seed = 5) => { const { w, boss: e, free } = open(65, seed), c = w.climb.center, C = { x: Math.round((c.x - 8) / 16) * 16, y: Math.round((c.y - 8) / 16) * 16 }, p = w.player, put = () => { e.x = C.x + ex; e.y = C.y + ey; p.x = C.x + x; p.y = C.y + y; }; w.bossIntro = null; e.state = 'chase'; e.hp = e.maxHp = 1e9; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0]; for (let i = 0; i < 260 && e.mvCd == null; i++) { put(); free(); w.step(idle(w)); } put(); e.bphase = ph; w.events.length = 0; return { w, e, p, C }; }; // 들어서는 장면이 끝날 때까지 기다린다
const step = (w, n, f) => { for (let i = 0; i < n; i++) { w.player.hp = w.d.maxHp; w.player.ccT = 0; f?.(i); w.step({ ...idle(w) }); w.events.length = 0; } };
{ // 문이 닫혔다가 · 쓰러지면 열린다
  const { w, e } = hall(0, 60); step(w, 5); ok(!!w.fmSeal, '싸움이 시작되면 홀의 문이 셔터로 막힌다'); const n0 = w.tiles.filter((t) => t === 1).length; e.dead = true; step(w, 3); ok(!w.fmSeal && w.tiles.filter((t) => t === 1).length !== n0, '쓰러지면 문이 열린다'); }
const first = (x, y, ph, ex, ey) => { const cnt = {}; for (let s = 0; s < 14; s++) { const { w, e, p } = hall(x, y, ph, ex, ey, 3 + s * 4); w.factoryTimers(e); for (const k in e.factoryK.cd) e.factoryK.cd[k] = 0; for (let i = 0; i < s; i++) w.rng.range(0, 1); let got = null; const X = p.x, Y = p.y; for (let f = 0; f < 240 && !got; f++) { p.x = X; p.y = Y; step(w, 1); if (e.mv && !['rest', 'woozy'].includes(e.mv.k)) got = e.mv.k; } cnt[got] = (cnt[got] || 0) + 1; } return cnt; };
const top = (c) => Object.entries(c).sort((a, b) => b[1] - a[1])[0][0], show = (c) => Object.entries(c).map(([k, n]) => k + ' ' + n).join(' · ');
{ const c = first(0, 134, 0, 0, 20); ok(top(c) === 'press', `벽 앞에 서 있으면 압착기 (${show(c)})`); }
{ const c = first(-110, 0, 0, 0, 0); ok(['spikes', 'oil', 'drones', 'rocket'].includes(top(c)), `가운데 바닥에서는 가시 · 기름 (${show(c)})`); }
{ const c = first(150, 10, 1, -130, 0); ok(['shutter', 'missiles'].includes(top(c)), `멀리 있으면 셔터 · 미사일 (${show(c)})`); }
for (const [x, y, ph, ex, ey] of [[-100, 0, 1, 0, 0], [60, 60, 2, 0, 0], [180, 20, 1, -60, 0], [0, 130, 2, 0, 0]]) { const { w, e, p } = hall(x, y, ph, ex, ey); for (let f = 0; f < 60 * 40; f++) { const a = f / 90; p.x += Math.cos(a) * 1.1; p.y += Math.sin(a) * 0.7; const b = e.mv; step(w, 1); if (e.mv && e.mv !== b) all[e.mv.k] = 1; } }
{ const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`); }
{ // 기름: 저절로는 안 붙고 · 레이저가 닿으면 붙고 · 곁의 기름으로 옮겨붙는다
  const { w, e, p } = hall(60, 40, 1, -90, -40); w.factoryPick = () => false; step(w, 10); w.k2Start(e, p, 'factory', 'oil'); step(w, 130, () => { p.x = e.x + 150; p.y = e.y + 80; }); const O = () => (w.k2Objs || []).filter((o) => o.kind === 'fmOil'); ok(O().length >= 3 && !O().some((o) => o.lit), `기름은 저절로 불붙지 않는다 (${O().length}개)`);
  const q = O()[0]; p.x = q.x; p.y = q.y; ok(fmRead(w, e, p, 200) === 'oil', '기름 위에 있는 것을 안다'); w.k2Start(e, p, 'factory', 'lasers'); step(w, 60, () => { p.x = q.x; p.y = q.y; }); ok(O().some((o) => o.lit), '레이저가 닿으면 불이 붙는다'); }
{ // 제 기계에 당한다: 압착기 밑으로 끌어들이면 크게 비틀거린다
  const { w, e, p } = hall(0, 60, 0, 6, 50); w.factoryPick = () => false; step(w, 10); w.k2Start(e, p, 'factory', 'press'); let wz = false; step(w, 200, () => { if (e.mv?.k === 'woozy') wz = true; }); ok(wz, '제 압착기 밑에 있으면 저도 비틀거린다'); }
{ // 붙어 있고 곁에 기름이 있으면 기름 쪽으로 민다
  const { w, e, p } = hall(0, 40, 0, 40, 40); w.factoryPick = () => false; step(w, 10); w.k2Start(e, p, 'factory', 'oil'); step(w, 70, () => { p.x = e.x - 45; }); const L = (w.k2Objs || []).filter((o) => o.kind === 'fmOil'), D = () => Math.min(...L.map((z) => Math.hypot(z.x - p.x, (z.y - p.y) / 0.62) - z.r)); const z = L[1] || L[0]; p.x = z.x - 60; p.y = z.y; e.x = p.x + 30; e.y = p.y + 4; e.mv = null; const d0 = D(); w.k2Start(e, p, 'factory', 'punch'); ok(!!e.mv?.to, '기름 반대편으로 돌아선다'); step(w, 70); ok(D() < 0 && D() < d0, `기름 위로 밀렸다 (${d0.toFixed(0)} → ${D().toFixed(0)})`); }
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

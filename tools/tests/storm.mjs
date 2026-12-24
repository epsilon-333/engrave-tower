// 55층 폭풍 새 (sim/storm.js · 2026-12-24 다시 씀): 기술 열 · 스친 뒤 내려앉아 쉼 · 낚아채기 · 헛치면 박힘 · 바람길 · 둥지 안은 잔잔
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { SB } = await import(root + '/sim/storm.js');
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
  w.map.nest = { x: Math.floor(w.player.x / 16), y: Math.floor(w.player.y / 16), r: 4.2 };
  w.step(idle(w)); return { w, e };
};
// 한 기술만 시켜 본다 (고르기 끔): each(w, e, f) 가 장면마다 · 그 기술에서 갈아탄 것까지 본다
const one = (dx, ph, k, secs, each, input) => { const { w, e } = mk(dx, ph); w.stormPick = () => false; e.mv = null; e.windT = 0; e.mvCd = 99; w.stormTimers(e); w.player.invuln = 0; w.k2Start(e, w.player, 'storm', k); const seen = {}, n = {}; let dmg = 0, last = null;
  for (let f = 0; f < secs * 60; f++) { const h = w.player.hp = w.d.maxHp; w.player.ccT = Math.min(w.player.ccT || 0, 0.05); w.step(input ? input(w, e, f) : idle(w)); if (e.mv && e.mv !== last) seen[e.mv.k] = (seen[e.mv.k] || 0) + 1; last = e.mv; if (w.player.hp < h) dmg++; for (const v of w.events) n[v.t] = (n[v.t] || 0) + 1; w.events.length = 0; if (each?.(w, e, f, h) === false) break; }
  return { w, e, seen, n, dmg }; };
const fight = (dx, secs, ph = 0) => {
  const { w, e } = mk(dx, ph), moves = {}; let hurt = 0, held = 0, stuckMax = 0;
  for (let f = 0; f < secs * 60; f++) {
    const h0 = w.player.hp = w.d.maxHp; w.player.ccT = 0; w.player.bindT = 0;
    if (!e.mv && !w.player.held && !w.player.flung) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); for (let i = 0; i < 24; i++) { const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.26, x = e.x + Math.cos(b) * dx, y = e.y + Math.sin(b) * dx; if (w.blocked(x, y, 8)) continue; w.player.x = x; w.player.y = y; break; } }
    const before = e.mv; w.step(idle(w)); held = e.mv && e.mv === before && e.mv.k !== 'down' ? held + 1 : 0; stuckMax = Math.max(stuckMax, held); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1; if (w.player.hp < h0) hurt++;
    w.events.length = 0;
  }
  return { w, e, moves, hurt, stuckMax };
};
const all = {};
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [190, 1], [190, 2]]) { const r = fight(dx, 30, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.entries(r.moves).map(([k, n]) => k + n).join(' ')})`); ok(!r.e.kGone || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y + r.w.player.x), '자리가 숫자'); }
{ // 스침: 나를 지나 멀리 내려앉아 숨을 고른다 · 지나간 길에 바람이 남아 새 쪽으로 실려 간다
  let side = 0, wake = 0, x0 = null, rest = 0, takeK = 0; const r = one(90, 0, 'dash', 4, (w, e) => { if (side === 0) side = Math.sign(w.player.x - e.x); if ((w.k2Objs || []).some((o) => o.kind === 'sbWake')) wake++; if (e.mv?.k === 'rest') { rest++; } });
  ok(r.seen.rest === 1 && rest > 45, `스친 뒤 내려앉아 숨을 고른다 (${(rest / 60).toFixed(2)}초)`); ok(wake > 60, `지나간 길에 바람이 남는다 (${(wake / 60).toFixed(1)}초)`); ok(r.n.sbGo === 1, '1단계는 한 번'); const q = one(90, 2, 'dash', 6); ok(q.n.sbGo === 3 && q.seen.rest === 1, `3단계는 세 번 스치고 쉰다 (${q.n.sbGo})`);
  // 바람길 위에 서 있으면 밀려간다 (맞지 않게 무적으로)
  let moved = 0; const p = one(90, 0, 'dash', 2.4, (w, e) => { const o = (w.k2Objs || []).find((z) => z.kind === 'sbWake'); if (o && o.len > 100 && x0 == null) { w.player.kb = null; w.player.x = o.x + Math.cos(o.a) * 60; w.player.y = o.y + Math.sin(o.a) * 60; x0 = { x: w.player.x, y: w.player.y, a: o.a }; } w.player.invuln = 1; if (x0) moved = (w.player.x - x0.x) * Math.cos(x0.a) + (w.player.y - x0.y) * Math.sin(x0.a); }); ok(moved > 25, `바람길에 서면 새가 간 쪽으로 실려 간다 (${moved | 0}칸)`);
}
{ // 융단 깃: 줄지어 꽂히고 처음 것부터 차례로 터진다
  const T = []; const r = one(120, 0, 'carpet', 3, (w) => { for (const o of w.k2Objs || []) if (o.kind === 'sbQuill') T[o.i] = w.t; }); ok(r.n.sbPop >= 6, `깃이 줄지어 터진다 (${r.n.sbPop}개)`); ok(T.every((t, i) => !i || t >= T[i - 1]), '처음 꽂힌 것부터 차례로'); ok(!(r.e.jumpH > 0), '땅으로 내려온다');
}
{ // 덮치기: 가만히 있으면 낚아채여 솟구쳤다 떨어진다 · 그동안 구르지 못하고 · 끝나면 풀린다
  let held = 0, top = 0, roll = 0, flung = 0; const r = one(70, 0, 'dive', 5, (w, e) => { const p = w.player; if (p.held) { held++; top = Math.max(top, e.jumpH); if (p.dashT > 0) roll++; } if (p.flung) flung++; }, (w) => ({ ...idle(w), attack: true, dash: !!w.player.held }));
  ok(r.seen.snatch === 1 && held > 40 && top > 60 && flung > 5, `낚아채 솟구쳤다 떨어뜨린다 (${(held / 60).toFixed(2)}초 · 높이 ${top | 0})`); ok(!roll && !r.w.player.held && !r.w.player.flung && !(r.w.player.air > 0), '매달린 동안 구르지 못하고 · 끝나면 풀려난다'); ok(r.dmg >= 2, `잡힐 때 · 떨어질 때 다친다 (${r.dmg})`);
  // 그림자가 멎은 뒤 비키면 부리째 박혀 버둥댄다 (받는 피해가 커진다)
  let stuck = 0, tk = 0, lock = false; const q = one(70, 0, 'dive', 5, (w, e) => { if (e.mv?.k === 'dive' && e.mv.st === 'lock' && !lock) { lock = true; const s = w.k2Objs.find((o) => o.kind === 'sbShade'); w.player.x = s.x + 90; } if (e.mv?.k === 'stuck') { stuck++; tk = Math.max(tk, e.takeK); } }); ok(q.seen.stuck === 1 && stuck > 60 && tk > 1.2, `헛치면 박힌다 (${(stuck / 60).toFixed(2)}초 · ×${tk})`); ok(!(q.e.takeK > 1) && !q.e.kGone, '뽑은 뒤에는 보통으로 돌아온다');
}
{ // 가로지르기: 사라졌다 넓은 길로 지나간다 · 3단계는 두 번
  let gone = 0; const r = one(80, 1, 'vanish', 5, (w, e) => { if (e.kGone) gone++; }); ok(gone > 40 && r.n.sbSweepTele === 1 && !r.e.kGone, `구름 위로 사라졌다 한 번 가로지른다 (숨음 ${(gone / 60).toFixed(1)}초)`); const q = one(80, 2, 'vanish', 7); ok(q.n.sbSweepTele === 2 && !q.e.kGone, '3단계는 두 번');
}
{ // 폭풍의 눈: 둥지 안은 번개가 안 치고 · 밖은 친다 · 끝나면 지쳐 쓰러진다
  let on = 0; const stay = (d) => (w, e) => { const o = (w.k2Objs || []).find((z) => z.kind === 'sbEye'); if (o) { on++; w.player.kb = null; w.player.x = o.x + d; w.player.y = o.y; } }; const a = one(60, 2, 'eye', 9, stay(30)), b = one(60, 2, 'eye', 9, stay(110)); ok(!a.n.sbZap, '둥지 안에서는 벼락을 맞지 않는다'); ok(b.n.sbZap >= 6, `둥지 밖에서는 벼락을 맞는다 (${b.n.sbZap})`); ok(a.n.sbBeat >= 3 && a.seen.rest === 1, `날갯짓으로 밀어내다 지친다 (${a.n.sbBeat}번)`);
}
{ // 이음: 돌풍에 맞아 날아가면 곧장 스치러 온다
  const { w, e } = mk(50, 2); e.mv = null; e.windT = 0; w.stormTimers(e); w.player.invuln = 0; w.k2Start(e, w.player, 'storm', 'gust'); let next = null; for (let f = 0; f < 90 && !next; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); if (e.mv && e.mv.k !== 'gust') next = e.mv.k; w.events.length = 0; } ok(next === 'dash', `돌풍 뒤에 스침 (${next})`);
}
const SK = ['dash', 'carpet', 'vanish', 'dive', 'fan', 'gust', 'twister', 'circle', 'screech', 'eye'];
const miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`); ok(SB.dash.n.length === 3, '숫자표');
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

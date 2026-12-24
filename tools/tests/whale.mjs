// 60층 하늘 고래 (sim/whale.js · 2026-12-24 다시 씀): 기술 아홉 · 이마에 실려 가장자리에 떨어짐 · 옆으로 구르면 빠져나옴 · 안으로 파고들면 사는 물기둥 · 강물은 밖으로 · 배로 떨어지면 파닥
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { SW } = await import(root + '/sim/whale.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const CL = await import(root + '/data/climb.js'), { ALL_ZONES } = await import(root + '/data/monsters.js'), { buildClimbFloor } = await import(root + '/sim/climbmap.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian, T_LIQ = (await import(root + '/sim/mapgen.js')).T_LIQUID;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
// 진짜 60층 섬에서 싸운다 · 섬 한가운데에 고래를 세운다
const mk = (dx, ph = 0, dy = 0) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 60, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const z = ALL_ZONES.find((q) => q.id === CL.actOf(60).zone), run = { f: 60, seed: 7 }, w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed: 7, map: buildClimbFloor(z, 7, 60, CL.floorKind(60)), tower: { f: 60 }, climb: { run, f: 60, kind: CL.floorKind(60) } }); for (let i = 0; i < 400 && !w.climb?.boss; i++) { w.step(idle(w)); w.events.length = 0; }
  const e = w.climb.boss, pick = w.whalePick; w.whalePick = () => false; w.bossBackOff = () => false; for (let i = 0; i < 300; i++) { w.player.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; } w.whalePick = pick; // 들어서는 장면이 끝날 때까지
  const cc = w.climb.center; e.x = cc.x; e.y = cc.y; e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; e.bphase = ph; e.spawnT = 0; w.player.x = cc.x + dx; w.player.y = cc.y + dy; w.player.drop = null; w.state = 'play';
  w.step(idle(w)); return { w, e, cc };
};
const sky = (w, x, y) => w.tileAt(x, y + 3) === T_LIQ;
const one = (dx, ph, k, secs, each, input, dy = 0) => { const { w, e, cc } = mk(dx, ph, dy), P0 = w.whalePick; w.whalePick = function (...a) { return e.k2Next ? P0.apply(this, a) : false; }; e.mv = null; e.windT = 0; e.mvCd = 99; w.whaleTimers(e); w.player.invuln = 0; w.k2Start(e, w.player, 'whale', k); const seen = {}, n = {}; let dmg = 0, last = null, fell = false;
  for (let f = 0; f < secs * 60; f++) { const h = w.player.hp = w.d.maxHp; w.player.ccT = Math.min(w.player.ccT || 0, 0.05); w.step(input ? input(w, e, f) : idle(w)); if (e.mv && e.mv !== last) seen[e.mv.k] = (seen[e.mv.k] || 0) + 1; last = e.mv; if (w.player.hp < h) dmg++; if (w.player.skyFall) { fell = true; w.player.skyFall = null; w.player.x = cc.x + 60; w.player.y = cc.y; } for (const v of w.events) n[v.t] = (n[v.t] || 0) + 1; w.events.length = 0; if (each?.(w, e, f, h) === false) break; }
  return { w, e, seen, n, dmg, fell, cc }; };
const fight = (dx, secs, ph = 0) => {
  const { w, e, cc } = mk(dx, ph), moves = {}; let hurt = 0, held = 0, stuckMax = 0;
  for (let f = 0; f < secs * 60; f++) {
    const h0 = w.player.hp = w.d.maxHp; w.player.ccT = 0; w.player.bindT = 0; w.player.skyFall = null; if (w.state !== 'play') w.state = 'play';
    if (!e.mv && !w.player.held && !w.player.flung) { if (!e.kGone && Math.hypot(e.x - cc.x, e.y - cc.y) > 150) { e.x = cc.x; e.y = cc.y; } const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); for (let i = 0; i < 24; i++) { const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.26, x = e.x + Math.cos(b) * dx, y = e.y + Math.sin(b) * dx; if (w.blocked(x, y, 8) || sky(w, x, y)) continue; w.player.x = x; w.player.y = y; break; } }
    const before = e.mv; w.step(idle(w)); held = e.mv && e.mv === before && e.mv.k !== 'down' ? held + 1 : 0; stuckMax = Math.max(stuckMax, held); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1; if (w.player.hp < h0) hurt++;
    w.events.length = 0;
  }
  return { w, e, moves, hurt, stuckMax };
};
const all = {};
for (const [dx, ph] of [[40, 0], [40, 1], [40, 2], [120, 0], [120, 1], [120, 2], [190, 1], [190, 2]]) { const r = fight(dx, 30, ph); Object.assign(all, r.moves); ok(r.stuckMax < 600, `기술 하나가 10초 넘게 붙잡지 않는다 (${(r.stuckMax / 60).toFixed(1)}초)`); ok(r.hurt > 0, `거리 ${dx} · ${ph + 1}단계 맞는다 (${Object.entries(r.moves).map(([k, n]) => k + n).join(' ')})`); ok(!r.e.kGone || r.e.mv, '숨은 채 남지 않는다'); ok(Number.isFinite(r.e.x + r.e.y), '자리가 숫자'); }
const SK = ['push', 'tail', 'spout', 'fount', 'breach', 'belly', 'collapse', 'calves', 'band', 'tide'], miss = SK.filter((k) => !all[k]); ok(!miss.length, `기술이 모두 나온다 (빠짐: ${miss.join(' ') || '없음'})`);
{ // 밀고 가기: 가만히 있으면 이마에 실려 가 떨궈진다 · 가장자리를 넘지는 않는다 → 곧 물줄기
  let ride = 0, x0 = null, x1 = null, fl = 0; const r = one(90, 2, 'push', 3.4, (w, e) => { if (e.mv?.ride) { ride++; x0 ??= w.player.x; } if (w.player.flung) fl++; x1 = w.player.x; });
  ok(ride > 10 && fl > 5, `이마에 실려 간다 (${(ride / 60).toFixed(2)}초 · ${Math.round(x1 - x0)}칸 · 띄움 ${(fl / 60).toFixed(2)}초)`); ok(!r.fell || r.seen.spout, '쳐올린 것만으로는 떨어지지 않는다'); ok(r.seen.spout === 1, `떨군 자리로 물줄기 (${Object.keys(r.seen).join(' ')})`);
  // 옆으로 구르면 빠져나온다 → 헛친 고래는 숨을 고른다
  let rode = false; const q = one(90, 0, 'push', 3.4, (w, e) => { if (e.mv?.ride) rode = true; }, (w, e) => ({ ...idle(w), moveY: e.mv?.ride || w.player.dashT > 0 ? 1 : 0, dash: !!e.mv?.ride })); ok(rode && !q.n.swToss && q.seen.rest === 1, `옆으로 구르면 빠져나오고 고래는 숨을 고른다 (${Object.keys(q.seen).join(' ')})`);
}
{ // 꼬리: 등을 돌려 내려친다 · 밖으로 튕긴다 · 3단계 두 번
  let back = false; const r = one(44, 0, 'tail', 1.4, (w, e) => { if (e.mv?.k === 'tail' && e.windT > 0) back = e.dir < 0; }); ok(back, '등을 돌린다'); ok(r.n.swSlam === 1 && r.dmg >= 1 && r.w.player.x - r.e.x > 90, `맞으면 밖으로 튕겨 나간다 (거리 ${Math.round(r.w.player.x - r.e.x)})`); const q = one(44, 2, 'tail', 2.2); ok(q.n.swSlam === 2, `3단계는 두 번 (${q.n.swSlam})`);
}
{ // 물줄기: 가만히 있으면 밖으로 떠밀린다 · 옆으로 걸으면 빠져나온다
  const r = one(80, 0, 'spout', 2); const moved = r.w.player.x - r.cc.x - 80; ok(moved > 45 || r.fell, `떠밀린다 (${Math.round(moved)}칸)`); const q = one(80, 0, 'spout', 2, null, (w, e) => ({ ...idle(w), moveY: e.windT > 0 || e.mv ? 1 : 0 })); ok(q.dmg < r.dmg, `옆으로 걸으면 덜 맞는다 (${q.dmg} < ${r.dmg})`);
}
{ // 숨구멍 분수: 곁에 파고들면 하나도 안 맞고 · 밖으로 물러서면 맞는다
  const near = one(24, 2, 'fount', 3.4), far = one(100, 2, 'fount', 3.4); ok(near.dmg === 0, `고래 곁은 안전하다 (${near.dmg})`); ok(far.dmg >= 1, `바깥은 맞는다 (${far.dmg})`); ok(far.n.swDrop >= 12, `물기둥 ${far.n.swDrop}개`); const T = []; one(100, 0, 'fount', 3, (w) => { for (const v of w.events) if (v.t === 'swRow') T.push(w.t); }); void T;
}
{ // 솟아오르기: 사라졌다 가장자리에서 솟아 덮치고 · 배로 떨어져 파닥인다 (받는 피해가 커진다)
  let gone = 0, top = 0, bel = 0, tk = 0; const r = one(90, 0, 'breach', 7, (w, e) => { if (e.kGone) gone++; top = Math.max(top, e.jumpH || 0); if (e.mv?.k === 'belly') { bel++; tk = Math.max(tk, e.takeK); } }); ok(gone > 25 && top > 80 && r.n.swBurst === 1, `구름 밑으로 사라졌다 솟는다 (${(gone / 60).toFixed(2)}초 · 높이 ${top | 0})`); ok(bel > 70 && tk > 1.3, `배로 떨어져 파닥인다 (${(bel / 60).toFixed(2)}초 · 받는 피해 ×${tk})`); ok(r.dmg >= 1, '가만히 있으면 깔린다'); ok(!r.e.kGone && !(r.e.takeK > 1), '끝나면 멀쩡하다'); ok(!sky(r.w, r.e.x, r.e.y), '땅에 떨어진다');
}
{ // 구름 강: 들어서 있으면 바깥으로 실려 간다 · 단계마다 한 줄기씩 더
  let x0 = null, x1 = 0; const r = one(80, 0, 'band', 2.6, (w, e) => { const o = (w.k2Objs || []).find((z) => z.kind === 'swRiver'); if (o?.on) { x0 ??= Math.hypot(w.player.x - e.x, w.player.y - e.y); x1 = Math.max(x1, Math.hypot(w.player.x - e.x, w.player.y - e.y)); } }); ok(x1 - x0 > 50 || r.fell, `강물에 실려 간다 (${Math.round(x1 - x0)}칸)`); let n = 0; one(80, 2, 'band', 1.6, (w) => { n = Math.max(n, (w.k2Objs || []).filter((z) => z.kind === 'swRiver').length); }); ok(n >= 2, `3단계는 여러 줄기 (${n})`);
}
{ // 무너뜨리기: 땅이 하늘이 되었다 돌아온다 · 가운데는 남는다
  let hole = 0; const cnt = (w) => w.tiles.reduce((s, t) => s + (t === T_LIQ), 0); let n0 = null; const r = one(130, 1, 'collapse', 9.5, (w) => { n0 ??= cnt(w); hole = Math.max(hole, cnt(w) - n0); }, (w, e, f) => ({ ...idle(w), moveX: f < 130 ? -1 : 0 })); ok(hole >= 8, `땅덩이가 떨어져 나간다 (${hole}칸)`); ok(cnt(r.w) === n0, '6초 뒤 돌아온다'); ok(!sky(r.w, r.cc.x, r.cc.y), '가운데는 남는다');
}
{ // 새끼들: 통통 뛰어와 들이받고 · 다 뛰면 떠난다
  let mx = 0; const r = one(110, 1, 'calves', 7, (w) => { mx = Math.max(mx, (w.k2Objs || []).filter((o) => o.kind === 'swCalf').length); }); ok(mx === 3 && r.dmg >= 1, `새끼 ${mx}마리 · 맞은 수 ${r.dmg}`); ok(!(r.w.k2Objs || []).some((o) => o.kind === 'swCalf'), '다 뛰면 떠난다');
}
{ // 물마루: 틈에 서면 안 맞고 · 틈 밖이면 맞는다
  const inGap = (yes) => (w, e) => { let near = null, nd = 1e9; for (const o of w.k2Objs || []) if (o.kind === 'swTide' && o.on && !o.hit && o.f > 0.05) { const D = o.f * o.v.L, ac = (o.v.ax ? w.player.y - o.cy : w.player.x - o.cx) * o.v.d; if (ac > 0 && D - ac < nd && D > ac - 16) { nd = D - ac; near = o; } } if (near) { const p = w.player, t = (yes ? near.v.gap : near.v.gap + 70); p.kb = null; if (near.v.ax) p.x = near.cx + t; else p.y = near.cy + t; } };
  const a = one(70, 2, 'tide', 7, inGap(true)), b = one(70, 2, 'tide', 7, inGap(false)); ok(a.dmg < b.dmg, `틈으로 지나면 덜 맞는다 (${a.dmg} < ${b.dmg})`); ok(b.n.swSurge === 4, `물벽 넷 (${b.n.swSurge})`);
}
void SW; console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

// 70층 뇌철 군주 (sim/magnet.js): 밀고 당긴다 — 손바닥 · 손뼉 · 척력 · 인력 · 고철 · 두 자석 · 피뢰침 · 전자기포 · 제 몸 튕기기 · 폭풍
const root = new URL('../../public/js', import.meta.url).href;
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { MONSTERS } = await import(root + '/data/monsters.js');
const { actOf } = await import(root + '/data/climb.js');
const { CORE_FROM } = await import(root + '/data/cores.js');
const { LODE, LODE_KIT, stormPieces } = await import(root + '/sim/magnet.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const R = Math.round, hyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
// 방 한가운데에서: 군주는 가운데 왼쪽 (x, y 는 군주에게서 떨어진 거리)
const mk = (x, y = 0, ph = 0, ex = -40, ey = 30, seed = 5) => {
  const { w, boss: e, free } = open(70, seed), c = w.climb.center, p = w.player; for (let i = 0; i < 400 && (e.introT > 0 || w.bossIntro > 0); i++) { w.step(idle(w)); w.events.length = 0; }
  e.hp = e.maxHp = 1e9; e.bphase = ph; e.speedMul = 0.0001; e.mv = null; e.windT = 0; e.k2Next = null; e.takeK = 1; w.k2Objs = []; e.x = c.x + ex; e.y = c.y + ey; p.x = e.x + x; p.y = e.y + y; p.ccT = 0; p.kb = null; p.held = null; p.flung = null; w.projs && (w.projs.length = 0); w.k2Rest = () => false; w.d.dodge = 0; return { w, e, p };
};
// 기술 하나를 끝까지: inp(f) 로 내 움직임
const one = (M, k, secs = 6, inp = () => ({}), f0 = null) => { const { w, e, p } = M; e.mv = null; w.k2Next = null; const on = w.k2Start(e, p, 'lode', k); let hits = 0, end = 0, stun = 0; const ev = {}; for (let f = 0; f < secs * 60; f++) { const h = p.hp = w.d.maxHp; e.mvCd = 9; e.k2Next = null; if (e.lodeK) for (const q in e.lodeK.cd) e.lodeK.cd[q] = 99; w.d.dodge = 0; w.step({ ...idle(w), ...inp(f) }); f0?.(f); if (p.hp < h) hits++; if (p.ccT > stun) stun = p.ccT; for (const v of w.events) (ev[v.t] ||= []).push(v); w.events.length = 0; if (!end && !e.mv) end = f / 60; } return { on, hits, end, ev, stun }; };

ok(MONSTERS.lodestorm.r > 0 && actOf(70).lord === 'lodestorm', '70층 주인'); ok(CORE_FROM.m_mirrorSelf === 'engraveKing', '「또 하나의 나」는 사령술사가 떨군다'); ok(Object.values(CORE_FROM).includes('lodestorm'), '제 핵이 있다');
for (const id of Object.keys(MONSTERS)) if (MONSTERS[id].boss && !(MONSTERS[id].r > 0 && MONSTERS[id].xp > 0 && MONSTERS[id].pres >= 0)) ok(false, `${id} 보스 정의가 비었다`);
{ const { w } = mk(60); ok(w.map.coils?.length === 4 && w.map.coils.every((c) => w.blocked(c.x, c.y, 6)) && !w.blocked(w.climb.center.x, w.climb.center.y, 6), '전자석 기둥 넷이 길을 막는다'); }
ok(Object.keys(LODE_KIT.skills).filter((k) => k !== 'sig').length === 10, `기술 ${Object.keys(LODE_KIT.skills)}`);

{ // 손바닥: 날아갔다 되끌려와 두 번 맞는다 · 끌려오는 동안 구르면 줄이 끊겨 군주가 휘청인다
  const A = mk(40), r = one(A, 'palm', 3); ok(r.hits === 2 && r.ev.ldGrip && r.ev.ldBlast && !r.ev.ldSnap, `손바닥 두 번 (${r.hits})`); ok(r.end < 2.4, `끝난다 ${r.end}`);
  const B = mk(40); let g = 0, rolled = false; const q = one(B, 'palm', 1.9, () => (g && !rolled ? (rolled = true, { moveX: 1, dash: true }) : {}), () => { if (B.w.k2Objs.some((o) => o.kind === 'ldTether' && o.u > 0.5)) g++; }); ok(q.ev.ldSnap && q.hits === 1, `구르면 끊긴다 (맞음 ${q.hits})`); ok(q.ev.rtDaze || B.e.mv?.k === 'woozy' || B.e.mv === null, '군주가 휘청인다'); }
{ // 손뼉: 가만있으면 맞고 (2단계는 두 번) · 옆으로 구르면 산다
  const a = one(mk(120), 'clap', 4), b = one(mk(120, 0, 1), 'clap', 5); ok(a.hits === 1 && b.hits === 2, `손뼉 ${a.hits} · ${b.hits}`); ok(b.ev.ldClap[0].v !== b.ev.ldClap[1].v, '두 번째는 위아래에서');
  const M = mk(120), o = () => M.w.k2Objs.find((q) => q.kind === 'ldHands'); let lk = 0; const d = one(M, 'clap', 3, () => (o()?.lock ? { moveY: 1, dash: lk++ === 2 } : {})); ok(d.hits === 0, `굳은 뒤 구르면 피한다 (${d.hits})`); }
{ // 척력: 멀리 밀려난다
  const M = mk(60, 0, 0, -10), d0 = hyp(M.e, M.p), r = one(M, 'push', 1.6); ok(r.hits === 1 && hyp(M.e, M.p) > d0 + 90, `밀려난다 ${R(d0)} → ${R(hyp(M.e, M.p))}`); const N = mk(60, 0, 0, -10); ok(one(N, 'push', 1.6, (f) => ({ moveX: 1, dash: f === 12 })).hits === 0, '밖으로 구르면 산다'); }
{ // 인력: 끌려와서 방전 · 거슬러 걸으며 구르면 벗어난다
  const M = mk(150), d0 = hyp(M.e, M.p); let near = 999; const r = one(M, 'pull', 3, () => ({}), () => { near = Math.min(near, hyp(M.e, M.p)); }); ok(r.hits === 1 && near < 66 && d0 > 140, `끌려온다 ${R(d0)} → ${R(near)}`); const N = mk(120); ok(one(N, 'pull', 3, (f) => ({ moveX: 1, dash: f % 40 === 30 })).hits === 0, '거슬러 구르면 산다'); }
{ // 고철: 갈 때 · 되돌아올 때
  const M = mk(100), r = one(M, 'shards', 3); ok(r.hits === 2, `고철 두 번 (${r.hits})`); ok(!M.w.k2Objs.length, '다 거둬들였다'); }
{ // 두 자석: 빨강은 밀고 파랑은 끈다 · 2단계부터 뒤바뀐다 · 군주가 쓰러지면 사라진다
  for (const n of [1, 0]) { const M = mk(110, 0, 0); one(M, 'poles', 1.05); const o = M.w.k2Objs.find((q) => q.kind === 'ldPoles'); ok(!!o, '자석이 솟았다'); const m = [o.A, o.B].find((q) => q.n === n), far = [o.A, o.B].find((q) => q !== m); far.x += 4000; M.p.x = m.x + 46; M.p.y = m.y; M.p.kb = null; const d0 = hyp(m, M.p); for (let f = 0; f < 30; f++) { M.p.hp = 1e6; M.e.mvCd = 9; M.w.step(idle(M.w)); } const d1 = hyp(m, M.p); ok(n ? d1 > d0 + 8 : d1 < d0 - 8, `${n ? '빨강은 민다' : '파랑은 끈다'} ${R(d0)} → ${R(d1)}`); }
  const M = mk(110, 0, 1), r = one(M, 'poles', 6); ok(r.ev.ldFlip?.length >= 1, `뒤바뀐다 ${r.ev.ldFlip?.length}`); const N = mk(110, 0, 0); one(N, 'poles', 2); N.e.dead = true; N.w.step(idle(N.w)); N.w.step(idle(N.w)); ok(!N.w.k2Objs.some((o) => o.kind === 'ldPoles'), '쓰러지면 사라진다'); }
{ // 피뢰침: 박자마다 번개 줄 · 둘레 밖으로 나가면 산다
  const r = one(mk(110, 0, 1), 'rods', 6); ok(r.ev.ldLink?.length === LODE.rods.beats[1] * LODE.rods.lines[1], `번개 줄 ${r.ev.ldLink?.length}`); ok(r.hits >= 1, `가만있으면 맞는다 ${r.hits}`); const N = mk(110, 0, 0), q = one(N, 'rods', 5, (f) => (f > 34 ? { moveX: 1, dash: f === 40 || f === 90 } : {})); ok(q.hits === 0, `밖으로 나가면 산다 (${q.hits})`); }
{ // 전자기포: 기둥 뒤는 안전 · 쏘고 나면 과열 (받는 피해가 커진다)
  const M = mk(200), r = one(M, 'rail', 1.35); ok(r.hits === 1 && M.e.mv?.k === 'over' && M.e.takeK === LODE.rail.takeK, `맞고 · 과열 ${M.e.mv?.k} ×${M.e.takeK}`); const M2 = one(M, 'rail', 5); ok(M.e.takeK === 1 && !M.e.mv, `식는다 ${M2.end}`);
  const N = mk(0, 0), c = N.w.map.coils[1]; N.e.x = c.x - 70; N.e.y = c.y; N.p.x = c.x + 40; N.p.y = c.y; ok(one(N, 'rail', 1.4).hits === 0, '기둥이 막아 준다'); ok(one(mk(200, 0, 2), 'rail', 3).ev.ldRail.length === 2, '3단계는 두 번'); }
{ // 제 몸 튕기기: 벽에 들러붙는다 (빈틈) · 단계마다 한 번 더
  for (const ph of [0, 1, 2]) { const M = mk(110, 0, ph); let k = 1, wall = false; const r = one(M, 'sling', 6, () => ({}), () => { k = Math.max(k, M.e.takeK || 1); if (M.e.mv?.st === 'stuck') wall ||= [0, 1, 2, 3, 4, 5, 6, 7].some((i) => M.w.blocked(M.e.x + Math.cos(i * 0.785) * 30, M.e.y + Math.sin(i * 0.785) * 30, 4)); }); ok(r.ev.ldLeap?.length === ph + 1 && k > 1.2 && wall && r.hits >= 1, `튕기기 ${r.ev.ldLeap?.length}번 · 빈틈 ×${k} · 벽 ${wall} · 맞음 ${r.hits} · ${r.end.toFixed(1)}초`); ok(!M.w.blocked(M.e.x, M.e.y, 4), '벽 속에 끼지 않는다'); } }
{ // 폭풍: 3단계만 · 고리마다 빈 틈
  const o = { x: 0, y: 0, a0: 0, spin: 1, el: 5 }, a = stormPieces(o).filter((s) => s.ring === 0).map((s) => s.a).sort((x, y) => x - y); ok(Math.PI * 2 - (a[a.length - 1] - a[0]) > 1.5, '빈 틈'); const M = mk(60, 0, 2), r = one(M, 'storm', 10); ok(r.hits >= 3 && r.ev.ldStormWarn && !M.w.k2Objs.length, `폭풍 ${r.hits}번 · 튕겨 나가고 끝`); ok(LODE_KIT.skills.storm.ph === 2, '3단계부터'); }

// 실제 싸움: 거리 · 단계마다 여러 기술을 쓰고 · 하나가 오래 붙잡지 않는다
const all = {}; for (const [dx, ph] of [[40, 0], [40, 2], [120, 1], [120, 2], [200, 0], [200, 1]]) { const M = mk(dx, 0, ph), { w, e, p } = M; delete w.k2Rest; const mv = {}; let last = null, hurt = 0, held = 0, mx = 0; for (let f = 0; f < 45 * 60; f++) { const h = p.hp = w.d.maxHp; p.ccT = 0; if (!e.mv && f % 30 === 0) { const c = w.climb.center; e.x = c.x - 40; e.y = c.y + 30; p.x = e.x + dx; p.y = e.y; } w.step(idle(w)); w.events.length = 0; if (p.hp < h) hurt++; held = e.mv && e.mv === last ? held + 1 : 0; mx = Math.max(mx, held); if (e.mv && e.mv !== last) mv[e.mv.k] = (mv[e.mv.k] || 0) + 1; last = e.mv; } Object.assign(all, mv); ok(hurt > 5 && mx < 600 && Object.keys(mv).length >= 5, `거리 ${dx} · ${ph + 1}단계 · 맞음 ${hurt} · ${JSON.stringify(mv)}`); if (ph < 2) ok(!mv.storm, '폭풍은 아직'); }
for (const k of Object.keys(LODE_KIT.skills)) if (k !== 'sig') ok(all[k], `${k} 을(를) 쓴다`);
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);

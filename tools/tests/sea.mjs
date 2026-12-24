// 80층 바다의 왕 (sim/sea.js): 삼지창은 하나뿐 — 찌르기 · 휘두르기 · 내려찍기 · 던지기 → 맨손으로 가지러 가기(크라켄 다리) · 아귀 · 해일 · 솟는 물 · 바다 가르기 · 방에 물 채우기(2단계~) · 유령선(3단계) · 숨
const root = new URL('../../public/js', import.meta.url).href;
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null;
const { MONSTERS } = await import(root + '/data/monsters.js');
const { CORE_FROM } = await import(root + '/data/cores.js');
const { SEA, SEA_KIT } = await import(root + '/sim/sea.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const R = Math.round, hyp = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / 0.62);
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (x, y = 0, ph = 0, ex = -50, seed = 5) => {
  const { w, boss: e } = open(80, seed), c = w.climb.center, p = w.player; for (let i = 0; i < 400 && (e.introT > 0 || w.bossIntro > 0); i++) { w.step(idle(w)); w.events.length = 0; }
  e.hp = e.maxHp = 1e9; e.bphase = ph; e.skDid = { ship: true, flood: true }; e.speedMul = 0.0001; e.mv = null; e.windT = 0; e.k2Next = null; e.takeK = 1; e.bare = null; e.invulnT = 0; w.k2Objs = []; w.seaFlood = null; e.x = c.x + ex; e.y = c.y + 20; p.x = e.x + x; p.y = e.y + y; p.ccT = 0; p.kb = null; p.held = null; p.flung = null; w.k2Rest = () => false; w.bossBackOff = () => false; w.d.dodge = 0; return { w, e, p };
};
const one = (M, k, secs = 6, inp = () => ({}), f0 = null) => { const { w, e, p } = M; e.mv = null; const on = w.k2Start(e, p, 'sea', k), mv = e.mv; let hits = 0, end = 0; const ev = {}, at = []; for (let f = 0; f < secs * 60; f++) { const h = p.hp = w.d.maxHp; e.mvCd = 9; e.k2Next = null; if (e.seaK) for (const q in e.seaK.cd) e.seaK.cd[q] = 99; w.d.dodge = 0; w.step({ ...idle(w), ...inp(f) }); f0?.(f); if (p.hp < h * 0.97) { hits++; at.push(+(f / 60).toFixed(2)); } for (const v of w.events) (ev[v.t] ||= []).push(v); w.events.length = 0; if (!end && e.mv !== mv) end = f / 60; } return { on, hits, end, ev, at }; };
const obj = (M, k) => M.w.k2Objs.find((o) => o.kind === k), go = (M, x, y, r = 4) => { const dx = x - M.p.x, dy = y - M.p.y, d = Math.hypot(dx, dy); return d > r ? { moveX: dx / d, moveY: dy / d } : {}; };

ok(MONSTERS.clockKeeper.boss, '80층 주인'); ok(Object.values(CORE_FROM).includes('clockKeeper'), '제 핵이 있다'); ok(Object.keys(SEA_KIT.skills).filter((k) => k !== 'sig').length === 11, `기술 ${Object.keys(SEA_KIT.skills)}`);
{ // 찌르기: 1단계 한 번 · 2단계부터 헛치면 다시 · 맞히면 그친다
  ok(one(mk(70), 'thrust', 1.6).hits === 1, '찌르기에 맞는다'); ok(one(mk(70), 'thrust', 1.6, (f) => (f > 20 ? { moveY: 1, dash: f === 24 } : {})).hits === 0, '옆으로 비키면 산다'); const b = one(mk(70, 0, 2), 'thrust', 2, (f) => (f > 12 && f < 40 ? { moveY: 1, dash: f === 16 } : {})); ok(b.ev.skThrust.length === 2, `헛치면 또 찌른다 (${b.ev.skThrust.length})`); ok(one(mk(70, 0, 2), 'thrust', 2).ev.skThrust.length === 1, '맞히면 그친다'); }
{ // 휘두르기: 앞에 있으면 물벽에 실려 멀리 · 닿지 않는 데 서면 산다
  const M = mk(50), d = hyp(M.e, M.p), a = one(M, 'sweep', 1.6); ok(a.hits === 1 && hyp(M.e, M.p) > d + 90, `실려 간다 ${R(d)} → ${R(hyp(M.e, M.p))}`); ok(one(mk(112), 'sweep', 1.6).hits === 0, '창이 안 닿으면 산다'); }
{ // 내려찍기: 그림자가 쫓아온다 · 구르면 산다 · 창을 뽑을 때까지 서 있다
  const a = one(mk(90), 'slam', 2.4); ok(a.hits === 1 && a.end > 1.6, `내려찍고 창을 뽑는다 (${a.end.toFixed(1)}초)`); const M = mk(90), b = one(M, 'slam', 2.4, (f) => (f >= 36 && f < 60 ? { moveX: 1, dash: f === 40 } : {})); ok(b.at.every((t) => t > 0.95), `구르면 그림자 밖 (${b.at.join(' ') || '안 맞음'})`); }
{ // 던지기 → 맨손 → 가지러 가기: 그동안 받는 피해가 크다 · 뽑으면 물이 터진다 · 다시 삼지창
  const M = mk(120), a = one(M, 'javelin', 1.0); ok(a.on && M.e.bare?.kind === 'skSpear', '던지면 맨손'); ok(SEA_KIT.skills.thrust.when(M.w, M.e, M.p, 60, 0) === 0 && SEA_KIT.skills.sweep.when(M.w, M.e, M.p, 60, 0) === 0, '맨손이면 다른 기술이 안 나온다'); M.p.x = M.e.x - 60; let bare = 0, tk = 0; const b = one(M, 'fetch', 6, () => ({}), () => { if (M.e.bare) { bare++; tk = Math.max(tk, M.e.takeK); } }); ok(!M.e.bare && M.e.takeK === 1 && b.ev.skBurst, `창을 뽑아 든다 (맨손 ${(bare / 60).toFixed(1)}초)`); ok(tk >= 1.3 && bare > 60, `그동안 받는 피해 ×${tk}`);
  const N = mk(120, 0, 1); one(N, 'javelin', 1.0); let legs = 0; const c = one(N, 'fetch', 6, () => ({}), () => { legs = Math.max(legs, N.w.k2Objs.filter((o) => o.kind === 'skLeg').length); }); ok(legs === 2 && c.ev.skPound, `2단계는 크라켄 다리 ${legs}`); ok(!N.w.k2Objs.some((o) => o.kind === 'skLeg'), '창을 되찾으면 다리가 잠긴다'); ok(!N.e.bare, '창이 돌아왔다');
  const L = mk(120, 0, 1); let zap = 0; const z = one(L, 'javelin', 2.4, () => ({}), () => {}); zap = z.ev.skZap?.length || 0; ok(zap === 1, '2단계는 꽂힌 창에 벼락');
  const K = mk(110); one(K, 'javelin', 1.0); delete K.w.k2Rest; K.e.st = K.e.st || {}; let back = 0; for (let f = 0; f < 420; f++) { K.p.hp = K.w.d.maxHp; if (f === 20) { K.e.mv = null; K.e.windT = 0; } K.w.step(idle(K.w)); K.w.events.length = 0; if (!K.e.bare) { back = f; break; } } ok(back > 0, `끊겨도 다시 창부터 찾으러 간다 (${(back / 60).toFixed(1)}초)`); }
{ // 아귀: 쫓아온 검은 물에서 솟아 삼키고 뱉는다 · 멈춘 뒤 걸어 나오면 산다
  const M = mk(110); let ate = 0; const a = one(M, 'maw', 4, () => ({}), () => { if (M.p.eatenAt === M.w.t) ate++; }); ok(a.hits === 2 && ate > 30, `삼켰다 뱉는다 (${a.hits}번 · ${(ate / 60).toFixed(1)}초)`); ok(one(mk(110), 'maw', 4, (f) => (f > 48 && f < 96 ? { moveX: -1, dash: f === 52 } : {})).hits === 0, '멈춘 뒤 굴러 나오면 산다'); ok(one(mk(110, 0, 2), 'maw', 5).ev.skMawUp.length === 2, '3단계는 두 번'); }
{ // 해일: 왕의 등 뒤만 마른다 · 3단계는 반대쪽에서 한 번 더
  const way = (M, o) => { const { e, p } = M, d = o.dir; if ((p.x - e.x) * d < 14 && Math.abs(p.y - e.y) < 26) return { moveX: d * 0.2, moveY: p.y >= e.y ? 1 : -1 }; return go(M, e.x + d * 40, e.y); };
  for (const [x, y] of [[60, 0], [-90, 20], [170, 60]]) { const M = mk(x, y); ok(one(M, 'tide', 5).hits === 1, `해일에 휩쓸린다 (${x})`); const N = mk(x, y); ok(one(N, 'tide', 5, () => { const o = N.e.mv?.o; return o ? way(N, o) : {}; }).hits === 0, `왕의 등 뒤로 돌아가면 산다 (${x})`); }
  const M = mk(60, 0, 2), a = one(M, 'tide', 8, () => { const o = M.e.mv?.o; return o ? way(M, o) : {}; }); ok(a.ev.skTideGo.length === 2 && a.hits === 0, `3단계는 두 번 · 두 번 다 돌아가면 산다 (${a.ev.skTideGo.length} · 맞음 ${a.hits})`); }
{ // 솟는 물: 갈래 위면 맞고 떠오른다 · 갈래 사이는 산다
  const a = one(mk(110), 'geyser', 2.6); ok(a.hits === 1, '금 위에 서면 솟구친다'); const M = mk(110); ok(one(M, 'geyser', 2.6, () => { const L = M.w.k2Objs.filter((o) => o.kind === 'skJet').sort((p, q) => p.a - q.a); if (L.length < 3) return {}; const b = (L[1].a + L[2].a) / 2, D = 110; return go(M, M.e.x + Math.cos(b) * D, M.e.y + Math.sin(b) * D); }).hits === 0, '갈래 사이로 비키면 산다'); ok(one(mk(110, 0, 2), 'geyser', 1).ev.skStamp?.length === 1, '쿵 찧는다'); }
{ // 바다 가르기: 가르는 순간과 닫히는 순간 · 골 밖으로 나오면 산다
  const a = one(mk(110), 'part', 3.2); ok(a.hits === 2 && a.ev.skPart.length === 1 && a.ev.skPartShut.length === 1, `갈리고 닫힌다 (${a.at.join(' ')})`); ok(one(mk(110), 'part', 3.2, (f) => (f > 8 && f < 76 ? { moveY: 1 } : {})).hits === 0, '골 밖으로 나오면 산다'); ok(one(mk(110, 0, 2), 'part', 5).ev.skPart.length === 2, '3단계는 가로질러 한 번 더'); }
{ // 방에 물 채우기: 물속은 숨이 준다 · 방울 안은 찬다 · 숨이 다하면 다친다 · 물이 빠지면 끝
  const M = mk(110, 0, 1), { w, p } = M; let wet = 0, low = 9; one(M, 'flood', 5, () => ({}), () => { if (p.inWet) wet++; if (p.breath != null) low = Math.min(low, p.breath); }); ok(wet > 90 && low < SEA.flood.air - 1.5, `물속에서 숨이 준다 (${low.toFixed(1)} / ${SEA.flood.air})`);
  let full = 0; for (let f = 0; f < 200 && !full; f++) { const s = w.seaFlood?.spots.filter((o) => o.t > 0.6).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (s) { p.x = s.x; p.y = s.y; } p.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; if (s && !p.inWet && p.breath >= SEA.flood.air - 0.05) full = 1; } ok(full, '방울 안에서는 숨이 찬다');
  for (let f = 0; f < 700 && w.seaFlood; f++) { p.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; } for (let f = 0; f < 60; f++) { w.step(idle(w)); w.events.length = 0; } ok(!w.seaFlood && !p.wetOn && p.breath == null, '물이 빠지면 숨 막대가 사라진다');
  const N = mk(110); N.w.seaFlood = { t: 99, k: 1, spots: [], air: 4, dmg: 0.07 }; const h = N.p.hp = N.w.d.maxHp; for (let f = 0; f < 330; f++) { N.w.step(idle(N.w)); N.w.events.length = 0; } ok(N.p.hp < h * 0.96, '숨이 다하면 다친다'); }
{ // 유령선: 물길에 있으면 치인다 · 물길 밖이면 산다
  ok(one(mk(100, 0, 2), 'ship', 5).hits === 1, '유령선에 치인다'); const M = mk(100, 0, 2); ok(one(M, 'ship', 5, () => { const o = obj(M, 'skShip'); return o ? { moveY: -1, dash: o.el > 0.7 && o.el < 0.74 } : {}; }).hits === 0, '물길 밖으로 나오면 산다'); }
{ // 단계가 바뀌면 그 단계의 큰 기술부터
  for (const [ph, k] of [[1, 'flood'], [2, 'ship']]) { const { w, e } = mk(90, 0, ph); delete w.k2Rest; e.skDid = null; e.mvCd = 0.05; let first = null; for (let f = 0; f < 120 && !first; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; first = e.mv?.k; } ok(first === k, `${ph + 1}단계는 ${k}부터 (${first})`); } }
{ // 모든 단계 · 거리에서 저 혼자 45초: 벽에 끼지 않고 · 멈추지 않고 · 맨손으로 남지 않는다
  for (const [d, ph] of [[40, 0], [120, 1], [200, 2], [40, 2]]) { const { w, e, p } = mk(d, 0, ph, -50, 7 + d); delete w.k2Rest; delete w.bossBackOff; e.speedMul = 1; e.skDid = null; let still = 0, mx = 0, bad = 0, hurt = 0, bare = 0, mb = 0; const seen = new Set(); for (let f = 0; f < 45 * 60; f++) { const h = p.hp = w.d.maxHp; if (p.breath != null) p.breath = 4; const a = Math.atan2(p.y - e.y, p.x - e.x), D = Math.hypot(p.x - e.x, p.y - e.y), s = D > d + 8 ? -1 : D < d - 12 ? 1 : 0; w.step({ ...idle(w), moveX: Math.cos(a) * s, moveY: Math.sin(a) * s }); if (p.hp < h * 0.97) hurt++; if (e.mv) seen.add(e.mv.k); still = e.mv ? 0 : still + 1; mx = Math.max(mx, still); bare = e.bare ? bare + 1 : 0; mb = Math.max(mb, bare); if (!Number.isFinite(e.x + e.y) || w.blocked(e.x, e.y, 3)) { if (!bad++) console.log('     벽', e.mv?.k, e.mv?.st, R(e.x - w.climb.center.x), R(e.y - w.climb.center.y)); } w.events.length = 0; } ok(!bad && mx < 180 && hurt > 5 && mb < 480, `거리 ${d} · ${ph + 1}단계: 맞음 ${hurt} · 쉼 ${(mx / 60).toFixed(1)}초 · 맨손 ${(mb / 60).toFixed(1)}초 · ${[...seen].join(' ')}`); } }
console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);

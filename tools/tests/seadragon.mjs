// 75층 해룡 (sim/seadragon.js): 물 밑의 긴 몸 — 덥석 · 꼬리 훑기 · 물살 돌진 · 꼬리 내려치기 · 파고들기 · 여의주 · 물줄기 · 두르기(2단계~) · 승천(3단계)
const root = new URL('../../public/js', import.meta.url).href;
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null;
const { MONSTERS } = await import(root + '/data/monsters.js');
const { actOf } = await import(root + '/data/climb.js');
const { CORE_FROM } = await import(root + '/data/cores.js');
const { DRAGON, DRG_KIT } = await import(root + '/sim/seadragon.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const R = Math.round, hyp = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / 0.62);
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (x, y = 0, ph = 0, ex = -50, seed = 5) => {
  const { w, boss: e } = open(75, seed), c = w.climb.center, p = w.player; for (let i = 0; i < 400 && (e.introT > 0 || w.bossIntro > 0); i++) { w.step(idle(w)); w.events.length = 0; }
  e.hp = e.maxHp = 1e9; e.bphase = ph; e.speedMul = 0.0001; e.mv = null; e.windT = 0; e.k2Next = null; e.takeK = 1; e.kGone = false; e.invulnT = 0; w.k2Objs = []; e.x = c.x + ex; e.y = c.y + 20; p.x = e.x + x; p.y = e.y + y; p.ccT = 0; p.kb = null; p.held = null; p.flung = null; w.projs && (w.projs.length = 0); w.k2Rest = () => false; w.d.dodge = 0; return { w, e, p };
};
const one = (M, k, secs = 6, inp = () => ({}), f0 = null) => { const { w, e, p } = M; e.mv = null; const on = w.k2Start(e, p, 'drg', k), mv = e.mv; let hits = 0, end = 0, hidden = 0; const ev = {}; for (let f = 0; f < secs * 60; f++) { const h = p.hp = w.d.maxHp; e.mvCd = 9; e.k2Next = null; if (e.drgK) for (const q in e.drgK.cd) e.drgK.cd[q] = 99; w.d.dodge = 0; w.step({ ...idle(w), ...inp(f) }); f0?.(f); if (p.hp < h * 0.97) hits++; if (e.kGone && !e.mv) hidden++; for (const v of w.events) (ev[v.t] ||= []).push(v); w.events.length = 0; if (!end && e.mv !== mv) end = f / 60; } ok(!hidden && !e.kGone, `${k}: 숨은 채 남지 않는다`); return { on, hits, end, ev }; };
const obj = (M, k) => M.w.k2Objs.find((o) => o.kind === k);

ok(MONSTERS.foreman.r > 0 && actOf(75).guard === 'foreman' || MONSTERS.foreman.boss, '75층 수호자'); ok(Object.values(CORE_FROM).includes('foreman'), '제 핵이 있다');
ok(Object.keys(DRG_KIT.skills).filter((k) => k !== 'sig').length === 9, `기술 ${Object.keys(DRG_KIT.skills)}`);

{ // 덥석: 1단계 한 번 · 헛치면 단계만큼 다시 문다 · 물면 그친다
  const a = one(mk(80), 'bite', 2), b = one(mk(80, 0, 2), 'bite', 3); ok(a.hits === 1 && b.hits === 1 && b.ev.sdBite.length === 1, `물면 그친다 (${a.hits} · ${b.hits})`);
  const M = mk(80, 0, 2); let n = 0; const c = one(M, 'bite', 3, (f) => { const m = obj(M, 'sdMaw'); return m && m.u > 0.62 && n < 9 ? { moveY: M.p.y > M.w.climb.center.y + 40 ? -1 : 1, dash: M.p.dashCharges > 0 && !(M.p.dashT > 0) } : {}; }); ok(c.ev.sdBite.length >= 2, `헛치면 또 문다 (${c.ev.sdBite.length}번)`); }
{ // 꼬리 훑기: 앞에 있으면 맞고 · 뒤로 돌아가면 안 맞는다 · 밀려난다
  const A = mk(60), d0 = hyp(A.e, A.p), a = one(A, 'whip', 2.2); ok(a.hits === 1 && hyp(A.e, A.p) > d0 + 40, `쓸려 난다 ${R(d0)} → ${R(hyp(A.e, A.p))}`); const B = mk(118); ok(one(B, 'whip', 2.2).hits === 0, '꼬리가 안 닿는 데 서면 산다'); }
{ // 물살 돌진: 몸 한 번 · 옆으로 비켜도 벌어지는 물살이 한 번 더 · 물살도 넘으면 산다
  const a = one(mk(110), 'surge', 3); ok(a.hits >= 1 && a.ev.sdRush.length === 1, `돌진 ${a.hits}번 맞음`); const M = mk(110); const b = one(M, 'surge', 3, (f) => (f < 44 ? { moveY: 1 } : {})); ok(b.hits === 1, `비켜 선 자리에 물살이 온다 (${b.hits})`);
  const N = mk(110); let g = 0; const c = one(N, 'surge', 3, (f) => { const o = obj(N, 'sdWake'); if (!o) return f < 40 ? { moveY: 1 } : {}; const v = Math.abs(-(N.p.x - o.x) * Math.sin(o.a) + (N.p.y - o.y) * Math.cos(o.a)), u = (N.p.x - o.x) * Math.cos(o.a) + (N.p.y - o.y) * Math.sin(o.a), q = ((o.el || 0) - u / o.spd) * o.K.spd; return q > v - 26 && q < v && !g ? (g = 1, { moveY: -1, dash: true }) : {}; }); ok(c.hits <= b.hits, `물살 쪽으로 굴러 넘는다 (${c.hits})`);
  ok(one(mk(110, 0, 2), 'surge', 4.5).ev.sdRush.length === 2, '3단계는 돌아서 한 번 더'); }
{ // 꼬리 내려치기: 등 뒤에서 솟는다
  const M = mk(120); let back = 0; const a = one(M, 'tail', 3, () => ({}), () => { const o = obj(M, 'sdTail'); if (o) back = o.x - M.p.x; }); ok(a.hits === 1 && back > 20, `등 뒤에서 솟아 내려친다 (${R(back)})`); ok(one(mk(120, 0, 1), 'tail', 4).ev.sdTailHit.length === 2, '2단계는 두 번'); ok(one(mk(120), 'tail', 3, (f) => (f > 40 && f < 78 ? { moveY: 1 } : {})).hits === 0, '옆으로 비키면 산다'); }
{ // 파고들기: 그림자로 쫓아와 솟는다 · 잠긴 동안은 안 맞는다 · 끓는 자리에서 나오면 산다
  const M = mk(120); let safe = 0, seen = 0; const a = one(M, 'dive', 4, () => ({}), () => { if (M.e.kGone) { seen++; if (M.e.invulnT > 0) safe++; } }); ok(a.hits === 1 && seen > 60 && safe >= seen - 4, `잠겨서 쫓아온다 (${seen}장면)`); const N = mk(120); const b = one(N, 'dive', 4, () => (obj(N, 'sdBoil') ? { moveX: 1, dash: obj(N, 'sdBoil').u > 0.35 && obj(N, 'sdBoil').u < 0.4 } : {})); ok(b.hits === 0, `끓는 자리에서 구르면 산다 (${b.hits})`);
  const c = one(mk(120, 0, 2), 'dive', 7); ok(c.ev.sdBurst.length === 3, `3단계는 세 번 솟는다 (${c.ev.sdBurst.length})`); }
{ // 여의주: 가만있으면 길에서 치인다 · 먼저 건드리면 깨지고 용이 비틀거린다
  const a = one(mk(110), 'pearl', 4); ok(a.hits === 1 && a.ev.sdCatch, `길에서 치인다 (${a.hits})`); const M = mk(110); let daze = 0; const b = one(M, 'pearl', 4, () => { const o = obj(M, 'sdPearl'); if (!o) return {}; const dx = o.x - M.p.x, dy = o.y - M.p.y, d = Math.hypot(dx, dy) || 1; return { moveX: dx / d, moveY: dy / d, dash: o.u >= 1 && !(M.p.dashT > 0) }; }, () => { if (M.e.mv?.k === 'woozy') daze++; }); ok(b.ev.sdShatter && daze > 100 && !b.ev.sdCatch, `먼저 건드리면 깨진다 (비틀 ${(daze / 60).toFixed(1)}초)`); }
{ // 물줄기: 앞은 맞고 턱 밑은 안 맞는다 · 2단계는 되돌아온다
  ok(one(mk(110), 'breath', 3).hits === 1, '앞에 서면 맞는다'); ok(one(mk(36, 6), 'breath', 3).hits === 0, '턱 밑은 비어 있다'); ok(one(mk(110, 0, 1), 'breath', 4).hits === 2, '2단계는 되돌아온다'); }
{ // 두르기: 가만있으면 솟는 데 맞는다 · 꼬리가 지나간 뒤로 빠져나가면 일찍 끝난다
  const a = one(mk(70, 0, 1), 'whirl', 6.5); ok(a.hits >= 1, `갇히면 맞는다 (${a.hits})`); const M = mk(70, 0, 1); const T2 = Math.PI * 2, md = (v) => ((v % T2) + T2) % T2; const b = one(M, 'whirl', 6.5, () => { const s = obj(M, 'sdSwirl'); if (!s || M.e.mv?.st !== 'ring') return {}; const an = (q) => Math.atan2((q.y - s.y) / 0.62, q.x - s.x), pa = an(M.p), D = hyp(M.p, s), past = md(s.dr * (an(M.e) - pa)), arc = DRAGON.whirl.L / s.r * 1.2, go = past > arc + 0.1 && T2 - past > 1.1; return D < s.r - 26 || go || D > s.r + 6 ? { moveX: Math.cos(pa), moveY: Math.sin(pa) * 0.62, dash: go && D > s.r - 30 } : {}; }); ok(b.hits <= 1, `꼬리 뒤로 빠져나간다 (맞음 ${b.hits} · 끝 ${b.end})`); ok(b.end && b.end < a.end - 0.5, `빠져나가면 일찍 끝난다 ${b.end.toFixed(1)} < ${a.end.toFixed(1)}`); }
{ // 승천: 온몸이 두 · 세 번 가로지르고 처박혀 비틀거린다
  const M = mk(100, 0, 2); let daze = 0; const a = one(M, 'sky', 13, () => ({}), () => { if (M.e.mv?.k === 'woozy') daze++; }); ok(a.hits >= 3 && a.ev.sdWhoosh.length === 3, `가로지르기 ${a.ev.sdWhoosh?.length} · 맞음 ${a.hits}`); ok(daze > 100, `처박혀 어질어질 (${(daze / 60).toFixed(1)}초)`); }
{ // 모든 단계 · 거리에서 저 혼자 45초: 숨은 채 남지 않고 · 벽에 끼지 않고 · 멈추지 않는다
  for (const [d, ph] of [[40, 0], [120, 1], [200, 2], [40, 2]]) { const { w, e, p } = mk(d, 0, ph, -50, 7 + d); delete w.k2Rest; e.speedMul = 1; let still = 0, mx = 0, bad = 0, hurt = 0; const seen = new Set(); for (let f = 0; f < 45 * 60; f++) { const h = p.hp = w.d.maxHp; const a = Math.atan2(p.y - e.y, p.x - e.x), D = Math.hypot(p.x - e.x, p.y - e.y), s = D > d + 8 ? -1 : D < d - 12 ? 1 : 0; w.step({ ...idle(w), moveX: Math.cos(a) * s, moveY: Math.sin(a) * s }); if (p.hp < h * 0.97) hurt++; if (e.mv) seen.add(e.mv.k); still = e.mv ? 0 : still + 1; mx = Math.max(mx, still); if (!Number.isFinite(e.x + e.y) || (!e.kGone && w.blocked(e.x, e.y, 3))) { if (!bad++) console.log('     벽', e.mv?.k, e.mv?.st, R(e.x - w.climb.center.x), R(e.y - w.climb.center.y)); } w.events.length = 0; } ok(!bad && mx < 180 && hurt > 5, `거리 ${d} · ${ph + 1}단계: 맞음 ${hurt} · 쉼 ${(mx / 60).toFixed(1)}초 · ${[...seen].join(' ')}`); } }
console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);

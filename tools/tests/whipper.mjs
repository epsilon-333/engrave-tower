// 85층 전갈 채찍꾼 (sim/whipper.js): 채찍은 끝이 가장 아프다 — 후려치기 · 내려치기(헛치면 땅에 박힌다) · 감아 끌기 → 발차기 · 회오리 · 날아 돌기 · 모래 속 기습 · 꼬리 찌르기 · 침 털기 · 거대 전갈(2단계~)
const root = new URL('../../public/js', import.meta.url).href;
process.argv[2] = 'lib'; const { open } = await import('../bossfight/near.mjs');
const { World } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null;
const { MONSTERS } = await import(root + '/data/monsters.js');
const { CORE_FROM } = await import(root + '/data/cores.js');
const { WHIPPER, WHP_KIT } = await import(root + '/sim/whipper.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const R = Math.round, G = 0.62, hyp = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / G);
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const mk = (x, y = 0, ph = 0, ex = -40, seed = 5) => {
  const { w, boss: e } = open(85, seed), c = w.climb.center, p = w.player; for (let i = 0; i < 400 && (e.introT > 0 || w.bossIntro > 0); i++) { w.step(idle(w)); w.events.length = 0; }
  e.hp = e.maxHp = 1e9; e.bphase = ph; e.whpDid = { 1: true, 2: true }; e.speedMul = 0.0001; e.mv = null; e.windT = 0; e.k2Next = null; e.takeK = 1; e.invulnT = 0; w.k2Objs = []; e.x = c.x + ex; e.y = c.y + 10; p.x = e.x + x; p.y = e.y + y; p.ccT = 0; p.kb = null; w.k2Rest = () => false; w.bossBackOff = () => false; w.d.dodge = 0; return { w, e, p };
};
const one = (M, k, secs = 6, inp = () => ({}), f0 = null) => { const { w, e, p } = M; e.mv = null; const on = w.k2Start(e, p, 'whp', k), mv = e.mv; let hits = 0, end = 0, lost = 0; const ev = {}, at = [], dmg = []; for (let f = 0; f < secs * 60; f++) { const h = p.hp = w.d.maxHp; e.mvCd = 9; e.k2Next = null; if (e.whpK) for (const q in e.whpK.cd) e.whpK.cd[q] = 99; w.d.dodge = 0; w.step({ ...idle(w), ...inp(f) }); f0?.(f); if (p.hp < h * 0.985) { hits++; at.push(+(f / 60).toFixed(2)); dmg.push((h - p.hp) / h); lost += h - p.hp; } for (const v of w.events) (ev[v.t] ||= []).push(v); w.events.length = 0; if (!end && e.mv !== mv) end = f / 60; } return { on, hits, end, ev, at, dmg, lost }; };
const obj = (M, k) => M.w.k2Objs.find((o) => o.kind === k && !o.done), go = (M, x, y, r = 4) => { const dx = x - M.p.x, dy = y - M.p.y, d = Math.hypot(dx, dy); return d > r ? { moveX: dx / d, moveY: dy / d } : {}; };

ok(MONSTERS.archivist.boss, '85층 수호자'); ok(Object.values(CORE_FROM).includes('archivist'), '제 핵이 있다'); ok(Object.keys(WHP_KIT.skills).filter((k) => k !== 'sig').length === 10, `기술 ${Object.keys(WHP_KIT.skills)}`);
{ // 후려치기: 끝이 세다 · 안쪽은 덜 · 곁은 안 닿는다
  const tip = one(mk(114), 'lash', 0.7), mid = one(mk(74), 'lash', 0.7), in_ = one(mk(26), 'lash', 1.6); ok(tip.hits === 1 && mid.hits === 1 && tip.dmg[0] > mid.dmg[0] * 1.5, `끝 ${R(tip.dmg[0] * 1000) / 10}% · 안쪽 ${R(mid.dmg[0] * 1000) / 10}%`); ok(in_.hits === 0, '바로 곁은 닿지 않는다'); ok(one(mk(90, 0, 2), 'lash', 2.4).ev.jkLash.length === 3, '3단계는 세 번'); }
{ // 내려치기: 끝으로 못 맞히면 채찍이 땅에 박힌다 = 빈틈
  const a = one(mk(110), 'crack', 1.2); ok(a.hits === 1 && !a.ev.jkCrack[0].stuck, '맞히면 안 박힌다'); const M = mk(110); let st = 0, tk = 0; const b = one(M, 'crack', 4, (f) => (f > 22 && f < 60 ? { moveY: 1, dash: f === 26 } : {}), () => { if (M.e.mv?.k === 'stuck') { st++; tk = Math.max(tk, M.e.takeK); } }); ok(b.hits === 0 && b.ev.jkCrack[0].stuck && st > 80 && tk === 1.4, `비키면 땅에 박힌다 (${(st / 60).toFixed(1)}초 · 받는 피해 ×${tk})`); ok(M.e.takeK === 1, '빼내면 도로 1');
  const N = mk(24); let s2 = 0; one(N, 'crack', 1.6, () => ({}), () => { if (N.e.mv?.k === 'stuck') s2++; }); ok(s2 > 20, '파고들면 끝이 나를 지나쳐 땅에 박힌다'); ok(one(mk(110, 0, 2), 'crack', 2.4).ev.jkCrack.length === 3, '3단계는 세 번'); }
{ // 감아 끌기 → 발밑까지 · 옆으로 구르면 안 감긴다 / 발차기 → 끝 거리로 날아간다
  const M = mk(140), a = one(M, 'hook', 1.2); ok(a.hits === 1 && hyp(M.e, M.p) < 46, `발밑까지 끌려온다 (${R(hyp(M.e, M.p))})`); ok(one(mk(140), 'hook', 1.6, (f) => (f > 18 && f < 44 ? { moveY: 1, dash: f === 26 } : {})).hits === 0, '옆으로 구르면 안 감긴다');
  const K = mk(30), b = one(K, 'kick', 1.2), D = hyp(K.e, K.p); ok(b.hits === 1 && D > 90 && D < 150, `차여서 채찍 끝 거리로 (${R(D)})`); const L = mk(-34), c = one(L, 'kick', 1); ok(c.hits === 1 && L.p.x < L.e.x - 60, '왼쪽도 찬다'); }
{ // 회오리: 안쪽은 잔잔 · 날 위는 맞는다
  ok(one(mk(16), 'whirl', 3, () => ({}), null).hits === 0, '곁에 붙어 있으면 안 맞는다'); const M = mk(74); M.e.speedMul = 1; ok(one(M, 'whirl', 3).hits >= 1, '도는 채찍에 맞는다'); }
{ // 날아 돌기: 길 위면 맞고 밀려난다 · 박힌 침 곁이 안전 · 벽 앞에서 멈춘다
  const a = one(mk(120), 'swing', 2.4); ok(a.on && a.hits === 1 && a.ev.jkLeap.length === 1, `쓸고 간다 (${a.at.join(' ')})`); const M = mk(120); let o = null; ok(one(M, 'swing', 2.4, () => { o ||= obj(M, 'jkArc'); return o ? go(M, o.x, o.y, 3) : {}; }).hits === 0, '침 곁으로 파고들면 산다'); ok(one(mk(120, 0, 2), 'swing', 4.6).ev.jkLeap.length === 2, '3단계는 두 번'); }
{ // 모래 속 기습: 쫓아와 솟는다 · 꺼질 때 구르면 산다 · 다시 나온다
  const M = mk(120), a = one(M, 'burrow', 3.4); ok(a.hits === 1 && a.ev.jkBurst.length === 1 && !M.e.kGone, `솟구쳐 친다 (${a.at.join(' ')})`); const N = mk(120); let dashed = 0; const b = one(N, 'burrow', 3.4, () => { if (N.e.mv?.st !== 'warn') return {}; dashed++; return { moveY: 1, dash: dashed === 3 }; }); ok(b.hits === 0, '꺼질 때 구르면 산다'); let gone = 0; const L = mk(120); one(L, 'burrow', 3.4, () => ({}), () => { if (L.e.kGone) gone++; }); ok(gone > 30 && !L.e.kGone && !(L.e.invulnT > 0.31), `모래 속 ${(gone / 60).toFixed(1)}초`); }
{ // 꼬리 찌르기 · 침 털기: 걸으면 줄어든다
  const a = one(mk(110, 0, 2), 'tail', 4), b = one(mk(110, 0, 2), 'tail', 4, (f) => ({ moveY: f % 110 < 55 ? 1 : -1 })); ok(a.hits >= 4 && b.hits < a.hits, `서 있으면 ${a.hits} · 움직이면 ${b.hits}`); const c = one(mk(110), 'fan', 2.4); ok(c.on && c.ev.jkFling.length === 2 && c.hits >= 1, `침 ${c.ev.jkFling.length}번 털기 (맞음 ${c.hits})`); const E = c.ev.jkFling; ok(E[0].s === -E[1].s, '갔다가 되돌아온다'); }
{ // 거대 전갈: 집게는 위아래로 · 끝나면 지친다 · 3단계는 꼬리까지
  const a = one(mk(110, 0, 1), 'giant', 5); ok(a.hits === 2 && a.ev.jkClamp.length === 2 && !a.ev.jkBigStab && a.ev.rtDaze?.length === 1, `집게 둘 → 지친다 (${a.at.join(' ')})`); const b = one(mk(110, 0, 2), 'giant', 6); ok(b.ev.jkBigStab?.length === 2, '3단계는 꼬리까지'); const M = mk(110, 0, 1); let q = null, n = 0; ok(one(M, 'giant', 4, () => { const o = obj(M, 'jkClaws'); if (o && o !== q) { q = o; n = 0; } if (!o) return {}; n++; return { moveY: 1, dash: n === 6 }; }).hits === 0, '위아래로 빠지면 산다'); }
{ // 단계가 바뀌면 거대 전갈부터
  for (const ph of [1, 2]) { const { w, e } = mk(90, 0, ph); delete w.k2Rest; e.whpDid = null; e.mvCd = 0.05; let first = null; for (let f = 0; f < 120 && !first; f++) { w.player.hp = w.d.maxHp; w.step(idle(w)); w.events.length = 0; first = e.mv?.k; } ok(first === 'giant', `${ph + 1}단계는 거대 전갈부터 (${first})`); } }
{ // 모든 단계 · 거리에서 저 혼자 45초: 벽에 끼지 않고 · 멈추지 않고 · 숨은 채 남지 않는다
  for (const [d, ph] of [[34, 0], [110, 0], [110, 1], [190, 2], [34, 2]]) { const { w, e, p } = mk(d, 0, ph, -40, 7 + d); delete w.k2Rest; delete w.bossBackOff; e.speedMul = 1; e.whpDid = null; let still = 0, mx = 0, bad = 0, hurt = 0, hid = 0, mh = 0, tip = 0; const seen = new Set(); for (let f = 0; f < 45 * 60; f++) { const h = p.hp = w.d.maxHp; const a = Math.atan2(p.y - e.y, p.x - e.x), D = Math.hypot(p.x - e.x, p.y - e.y), s = D > d + 8 ? -1 : D < d - 12 ? 1 : 0; w.step({ ...idle(w), moveX: Math.cos(a) * s, moveY: Math.sin(a) * s }); if (p.hp < h * 0.985) { hurt++; if (p.hp < h * 0.93) tip++; } if (e.mv) seen.add(e.mv.k); still = e.mv ? 0 : still + 1; mx = Math.max(mx, still); hid = e.kGone ? hid + 1 : 0; mh = Math.max(mh, hid); if (!Number.isFinite(e.x + e.y) || w.blocked(e.x, e.y, 3)) { if (!bad++) console.log('     벽', e.mv?.k, e.mv?.st, R(e.x - w.climb.center.x), R(e.y - w.climb.center.y)); } w.events.length = 0; } ok(!bad && mx < 180 && hurt > 5 && mh < 150, `거리 ${d} · ${ph + 1}단계: 맞음 ${hurt}(세게 ${tip}) · 쉼 ${(mx / 60).toFixed(1)}초 · 모래 속 ${(mh / 60).toFixed(1)}초 · ${[...seen].join(' ')}`); } }
console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);

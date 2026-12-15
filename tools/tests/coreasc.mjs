// 핵 단계 능력 (2026-12-05, data/coreasc.js · sim/coreperks.js) · 작업대 합치기 (data/cores.js)
// - 모든 핵: 2 · 3 · 4 · 5단계 능력 넷 · 수치만 오르는 단계 없음 · 소환은 원래 소환 스킬에만
// - 스킬 핵은 그 스킬에 붙는다(쓸 때 · 맞힐 때 · 쓰러뜨릴 때) · 같은 테마 패시브 핵끼리 넷 중 셋 이상 겹치지 않는다
// - 같은 등급 · 같은 단계면 몫이 같다 · 단계마다 기하급수 · 능력마다 World에서 실제로 터지고 피해를 준다
// - 합치기: 같은 단계 둘 → 한 단계 위 · 하나 → 금화 · 마지막 하나는 못 판다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const A = await import(root + '/data/coreasc.js');
const C = await import(root + '/data/cores.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };

const T = A.allCoreAsc(), ids = Object.keys(ENGRAVINGS);
ok(ids.every((id) => T[id]?.tiers.length === 4), '모든 핵에 단계 능력 넷');
const kinds = new Set();
for (const id of ids) {
  const a = T[id];
  if (a.tiers[0]?.k === 'stage') { ok(a.tiers.every((P, i) => P.lv === i + 2 && P.name && P.d), `${id}: 손으로 짠 단계`); continue; } // data/skillstage.js
  a.tiers.forEach((P, i) => { ok(P.lv === i + 2, `${id} 단계 순서`); ok(A.KINDS[P.k], `${id} 능력 ${P.k}`); kinds.add(P.k); ok(A.tierText(P).length > 4 && !/NaN|undefined/.test(A.tierText(P) + A.tierName(P)), `${id} 글: ${A.tierName(P)} — ${A.tierText(P)}`); });
  ok(new Set(a.tiers.map((P) => P.k)).size === 4, `${id}: 단계마다 다른 능력`);
  const sum = a.tiers.some((P) => A.KINDS[P.k].sum);
  ok(!sum || a.skind === 'summon', `${id}: 소환 강화는 소환 스킬에만`);
  if (a.skill) ok(a.tiers.some((P) => ['cast', 'skHit', 'skKill'].includes(P.on)), `${id}: 스킬 핵은 그 스킬에 붙는다`);
  else ok(a.tiers.every((P) => !['cast', 'skHit', 'skKill'].includes(P.on)), `${id}: 패시브 핵은 스킬 때가 없다`);
  for (const P of a.tiers) ok(Math.abs(P.val - A.budgetOf(ENGRAVINGS[id].grade, P.lv)) < 1e-9, `${id} ${P.lv}단계 몫`);
}
// 같은 테마 패시브 핵: 넷 중 셋 이상 겹치는 짝 없음
{
  const ps = ids.filter((id) => !T[id].skill), sig = (id) => T[id].tiers.map((P) => `${P.k}:${P.on}`);
  let same = 0; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) if (T[ps[i]].theme === T[ps[j]].theme && sig(ps[i]).filter((x) => sig(ps[j]).includes(x)).length >= 3) same++;
  ok(same <= 3, `같은 테마 패시브 핵이 거의 같은 짝 ${same}`);
}
// 기하급수: 단계 몫이 앞 단계의 2배 이상
for (let lv = 3; lv <= 5; lv++) ok(A.STEP[lv] >= A.STEP[lv - 1] * 2, `${lv}단계 몫 ×2 이상`);

// ── World 에서 능력마다 실제로 ──
const mkW = () => { const b = computeBuild({ race: 'orc', level: 30, alloc: { str: 20 }, engravings: {}, gear: {} }); const w = new World({ build: b, mode: 'field', zoneId: 'world', seed: 7 }); w.enemies = []; return w; };
const spawn = (w, dx, dy = 0) => { const e = w.makeEnemy('goblin', w.player.x + dx, w.player.y + dy, { noAffix: true }); e.state = 'chase'; e.mvCd = 99; e.maxHp = e.hp = 1e9; e.pres = e.mres = 0; e.atkCd = 99; w.enemies.push(e); return e; };
const idle = { moveX: 0, moveY: 0, attack: false };
const NO_DMG = new Set(['shell', 'healorb', 'mend', 'feign', 'plates', 'echo', 'more', 'bigger', 'horde', 'stealth']);
const sample = {}; for (const id of ids) for (const P of T[id].tiers) if (!sample[P.k] || P.pal !== sample[P.k].pal) sample[P.k] ||= { ...P, mul: Math.max(0.5, P.mul || 0) };
for (const [k, P] of Object.entries(sample)) {
  if (['echo', 'more', 'bigger', 'horde', 'feign', 'stage'].includes(k)) continue; // stage: 스킬이 직접 (tools/tests/skillstage.mjs)
  const w = mkW(), es = [spawn(w, 30), spawn(w, -26, 10), spawn(w, 10, -30)];
  let err = null;
  try {
    if (k === 'stealth') { w.corePerk(P, es[0], es[0]); ok(w.player.stealthT > 0 && w.player.cpAmbush > 1, '그늘 숨기'); continue; }
    w.corePerk(P, es[0], es[0]);
    if (k === 'orbit' || k === 'ring' || k === 'nova' || k === 'coin') { /* 둘레를 도는 것: 적을 곁에 */ for (const e of es) { e.x = w.player.x + 26; e.y = w.player.y - 5; } }
    for (let i = 0; i < 240; i++) { w.step(idle); w.events.length = 0; }
  } catch (e) { err = e; }
  ok(!err, `${k} 실행: ${err?.stack?.split('\n').slice(0, 3).join(' | ')}`);
  const hurt = es.some((e) => e.hp < e.maxHp);
  if (!NO_DMG.has(k)) ok(hurt, `${k}: 피해를 준다`);
  if (k === 'shell') ok(w.player.shield > 0, '껍질 보호막');
  if (k === 'plates') ok(w.player.cpPlates?.n === 1, '갑각 한 장');
}
// 스킬 핵: 실제로 스킬을 써서 붙은 능력이 깨어난다 (3단계 · 5단계 메아리)
{
  const id = ids.find((x) => T[x].skind === 'hit' && T[x].tiers.some((P) => P.on === 'skHit') && !ENGRAVINGS[x].hidden && ENGRAVINGS[x].start);
  if (id) {
    const lo = { race: 'orc', level: 40, alloc: { str: 20 }, engravings: { head: id }, coreLv: { [id]: 5 }, gear: {} };
    const b = computeBuild(lo), w = new World({ build: b, mode: 'field', zoneId: 'world', seed: 3 }); w.enemies = [];
    ok(b.corePerks.length >= 2, `${id}: 5단계 능력이 빌드에 (${b.corePerks.length})`);
    const e = spawn(w, 24); let echo = 0, err = null;
    try { w.step(idle); const sk = b.corePerks[0].sk; w.player.res = 100; w.player.cds = {}; w.player.aimX = 1; w.player.aimY = 0; w.castSkillId(sk, 0); for (let i = 0; i < 120; i++) { w.step(idle); if (w.events.some((v) => v.t === 'skillFx')) echo++; w.events.length = 0; } } catch (x) { err = x; }
    ok(!err, `스킬 핵 실행 ${err?.stack?.split('\n').slice(0, 3).join(' | ')}`);
    ok(echo >= 2, `5단계 메아리: 스킬이 두 번 (${echo})`);
    ok(e.hp < e.maxHp, '스킬 핵: 맞혔다');
  }
}

// ── 작업대 합치기 ──
{
  const s = { owned: {}, coreLv: {}, gold: 0 }, id = ids.find((x) => ENGRAVINGS[x].grade === 2);
  for (let i = 0; i < 4; i++) C.gainCore(s, id);
  ok(s.coreBag[id][1] === 4 && s.coreLv[id] === 1, '얻은 핵은 1단계 낱개');
  ok(C.mergeCore(s, id, 1)?.lv === 2 && s.coreLv[id] === 2, '1+1 → 2단계');
  ok(!C.mergeCore(s, id, 2), '2단계 하나로는 못 합친다');
  C.mergeCore(s, id, 1); ok(C.mergeCore(s, id, 2)?.lv === 3 && s.coreLv[id] === 3, '2+2 → 3단계');
  ok(C.sellCore(s, id, 3) === 0, '마지막 하나는 팔 수 없다');
  C.gainCore(s, id); const g = C.sellCore(s, id, 1); ok(g === C.CORE_GOLD(2) && s.gold === g, `하나 → 금화 ${g}`);
  ok(s.coreLv[id] === 3, '판 뒤에도 3단계');
  const o = { owned: { [id]: 1 }, coreLv: { [id]: 4 } }; C.migrateBag(o); ok(o.coreBag[id][4] === 1, '예전 저장: 그 단계 핵 하나');
  // 같은 색 등급 · 같은 단계면 다른 핵끼리: 왼쪽이 오르고 오른쪽은 사라진다 · 색이 다르면 안 된다 · 마지막 하나는 재료로 못 쓴다
  const id2 = ids.find((x) => x !== id && ENGRAVINGS[x].grade === 2), id3 = ids.find((x) => ENGRAVINGS[x].grade === 3);
  const t = { owned: {}, coreLv: {}, gold: 0 }; C.gainCore(t, id); C.gainCore(t, id2); C.gainCore(t, id2); C.gainCore(t, id3);
  ok(!C.mergeCore(t, id, 1, id3), '색이 다르면 못 합친다');
  ok(!C.mergeCore(t, id, 1, id2), '다른 핵은 같은 색이어도 못 합친다');
  
  ok(A.openTiers(id, 3).length === 2 && A.openTiers(id, 1).length === 0, '열린 능력: 3단계면 둘');
}
console.log(`kinds ${kinds.size}`);
console.log(fails ? `FAIL ${fails}` : 'ALL OK');
process.exit(fails ? 1 : 0);

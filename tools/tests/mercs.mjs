// 길드 · 용병 (2026-12-03, data/guild.js · sim/mercs.js · ui/guild.js): 명부 · 값 · 포지션 AI · 적 체력 배율 · 쓰러짐 · 층 넘기 · 길드 상자
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { ZONES } = await import(root + '/data/monsters.js');
const { generateField } = await import(root + '/sim/mapgen.js');
const { GUILD, ROLES, mercRoster, mercPrice, guildLv } = await import(root + '/data/guild.js');
const { pickMercCores, guildParty, guildOnCleared, guildActivity } = await import(root + '/ui/guild.js');
const { mercBuild, mercSkills } = await import(root + '/sim/mercs.js');
const { newSave } = await import(root + '/save.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };

// 1) 오늘의 용병 여섯: 같은 날엔 같은 얼굴 · 레벨 ±10 · 포지션 넷이 다 나온다(며칠 모아서) · 레벨이 높을수록 비싸다
const R1 = mercRoster(7, 3, 30, pickMercCores), R2 = mercRoster(7, 3, 30, pickMercCores);
ok(R1.length === 6 && JSON.stringify(R1) === JSON.stringify(R2), '같은 날 같은 명단');
ok(R1.every((m) => Math.abs(m.lv - 30) <= 10), '레벨 ±10');
ok(R1.every((m) => m.cores.length >= 2 && m.cores.length <= 4 && m.cores.every((c) => ENGRAVINGS[c])), '핵 2~4');
ok(R1.filter((m) => m.role === 'support').every((m) => m.cores.some((c) => ENGRAVINGS[c].supEng)), '지원은 지원 각인을 가진다');
const roles = new Set(); for (let d = 1; d < 8; d++) for (const m of mercRoster(7, d, 30, pickMercCores)) roles.add(m.role);
ok(roles.size === 4, `포지션 넷 (${[...roles]})`);
ok(mercPrice(50) > mercPrice(20) && mercPrice(20) > mercPrice(5), '값은 레벨을 따른다');
for (const m of R1) { const b = mercBuild(m); ok(b.derived.maxHp > 100 && Math.max(b.derived.physAtk, b.derived.magAtk) > 10, `${m.name}: 능력치`); }

// 2) 길드 레벨 · 함께 오르는 수
const s = newSave('orc'); s.level = 30; s.guild = { lv: 2, merit: 0, members: R1.slice(0, 4).map((m) => ({ ...m, xp: 0 })), party: R1.slice(0, 4).map((m) => m.id) };
ok(guildLv(s).party === 2 && guildParty(s).length === 2, '길드 레벨 2 = 함께 둘');

// 3) 세계에서: 적 체력 · 공격 · 수가 용병 수만큼 (GUILD.perMerc) · 포지션마다 움직임 · 적을 때린다 · 지원이 회복한다
const zone = ZONES[0], map = generateField(zone, 3, 0, null);
const mk = () => new World({ build: computeBuild({ race: 'orc', level: 30, alloc: { vit: 30, str: 20 }, engravings: {}, gear: {} }), mode: 'field', zone, zoneId: zone.id, seed: 3, map });
{
  const w = mk(), p = w.player; w.enemies = [];
  const foes = []; for (let i = 0; i < 4; i++) { const e = w.makeEnemy(zone.pool[0], p.x + 70 + i * 10, p.y + (i - 2) * 10); w.applyLevel?.(e, 28); w.enemies.push(e); foes.push(e); }
  const hp0 = foes[0].maxHp, atk0 = foes[0].atk;
  const team = [R1.find((m) => m.role === 'tank') || { ...R1[0], role: 'tank' }, { ...R1[1], role: 'support', cores: ['supWard', ...R1[1].cores.slice(0, 1)] }].map((m) => ({ ...m, hpFrac: 1 }));
  w.addMercs(team);
  ok(Math.abs(foes[0].maxHp / hp0 - (1 + GUILD.perMerc.hp * 2)) < 1e-6, `적 체력 ×${(foes[0].maxHp / hp0).toFixed(2)}`);
  ok(Math.abs(foes[0].atk / atk0 - (1 + GUILD.perMerc.atk * 2)) < 1e-6, `적 공격 ×${(foes[0].atk / atk0).toFixed(2)}`);
  const late = w.makeEnemy(zone.pool[0], p.x + 300, p.y); ok(late.mercScaled, '나중에 나온 적도 단단해진다');
  const ms = w.mercList(); ok(ms.length === 2, '용병 둘이 섰다');
  p.hp = w.d.maxHp * 0.4; p.healBank = w.d.maxHp;
  const tot0 = foes.reduce((a, e) => a + e.hp, 0); let taunted = false;
  for (let i = 0; i < 60 * 8; i++) { w.step({ moveX: 0, moveY: 0 }); w.events.length = 0; if (foes.some((e) => e.taunt?.kind === 'merc')) taunted = true; p.hp = Math.min(p.hp, w.d.maxHp * 0.6); }
  const tot1 = foes.reduce((a, e) => a + Math.max(0, e.hp), 0);
  ok(tot1 < tot0, `용병이 적을 때렸다 (${Math.round(tot0)} → ${Math.round(tot1)})`);
  ok(taunted, '방패가 적을 끌었다');
  const tank = w.mercList().find((a) => a.role === 'tank');
  ok(!tank || foes.every((e) => e.dead) || Math.min(...foes.filter((e) => !e.dead).map((e) => Math.hypot(e.x - tank.x, e.y - tank.y))) < 60, '방패는 적에게 붙는다');
  // 층 넘기 · 쓰러짐
  const snap = w.mercSnapshot(team); ok(snap.length === 2 && snap.every((m) => m.hpFrac > 0), '층 넘기 기록');
  const a = w.mercList()[0]; w.mercHurt(a, a.maxHp * 10, 'phys'); w.step({ moveX: 0, moveY: 0 });
  const snap2 = w.mercSnapshot(team); ok(snap2.filter((m) => m.down).length === 1, '쓰러진 용병은 그 등반에서 빠진다');
  const w2 = mk(); w2.addMercs(snap2); ok(w2.mercList().length === 1, '다음 층엔 남은 하나만');
}
// 4) 원거리: 거리를 둔다
{
  const w = mk(), p = w.player; w.enemies = [];
  const e = w.makeEnemy(zone.pool[0], p.x + 40, p.y); e.hp = e.maxHp = 1e7; e.atk = 0; w.enemies.push(e);
  w.addMercs([{ ...R1[0], role: 'ranged', weapon: 'huntBow', off: null, hpFrac: 1 }]);
  for (let i = 0; i < 60 * 4; i++) { w.step({ moveX: 0, moveY: 0 }); w.events.length = 0; }
  const r = w.mercList()[0], d = Math.hypot(r.x - e.x, r.y - e.y);
  ok(d > 70, `원거리는 거리를 둔다 (${Math.round(d)})`); ok(e.hp < 1e7 * e.maxHp / 1e7, '원거리가 맞혔다');
}
// 5) 핵 스킬 모양
{ const sk = mercSkills({ cores: Object.keys(ENGRAVINGS).filter((k) => ENGRAVINGS[k].supEng).slice(0, 3) }); ok(sk.length && sk.every((x) => x.shape === 'sup'), '지원 각인 스킬 = 지원 행동'); }
// 6) 층을 깨면: 공적 · 경험 · 주인이면 길드 상자
{
  const s2 = newSave('orc'); s2.level = 30; s2.gold = 0; s2.guild = { lv: 1, merit: 0, members: [{ ...R1[0], lv: 30, xp: 0 }], party: [R1[0].id] };
  const run = { mercs: [{ ...R1[0], down: false }] };
  guildOnCleared(s2, run, 3, 'fight'); ok(s2.guild.merit === GUILD.fame.floor * GUILD.fame.mercK && s2.guild.members[0].xp === 1, `명성 · 경험 (${s2.guild.merit})`);
  const t = guildOnCleared(s2, run, 10, 'lord'); ok(s2.gold >= GUILD.chestGold(10) && /길드 상자/.test(t), `길드 상자 (${t})`);
  const m0 = s2.guild.merit, gold0 = s2.gold;
  guildOnCleared(s2, { mercs: [{ ...R1[0], down: true }] }, 20, 'lord'); ok(s2.guild.merit === m0 + GUILD.fame.lord * 2 && s2.gold === gold0, '용병 없이도 명성은 쌓이고(20층 = 2단계) · 상자는 없다');
  { const a = newSave('orc'); a.guild = { lv: 1, merit: 0, members: [], party: [] }; guildOnCleared(a, null, 3, 'fight'); const one = a.guild.merit; guildOnCleared(a, null, 47, 'fight'); ok(a.guild.merit - one === 5 * one, `50층대는 1층대의 다섯 배 (${one} → ${a.guild.merit - one})`); }
  // 명성 기준을 넘으면 알린다 · 등급 올리기는 회관에서 금화로
  const s3 = newSave('orc'); s3.guild = { lv: 1, merit: GUILD.levels[1].merit - 1, members: [], party: [] };
  ok(/2등급/.test(guildActivity(s3, 'dungeon') || ''), '명성이 기준을 넘으면 알림');
  ok(guildActivity(s3, 'daily') === null, '한 번만 알린다');
}
// 7) 움직임: 한 프레임에 튀지 않는다(예전 속도 버그 · 지지직 · 순간이동) · 먼저 다가간다 · 예고 원 안에 서 있으면 밖으로 피한다
{
  const w = mk(), p = w.player; w.enemies = [];
  const e = w.makeEnemy(zone.pool[0], p.x + 90, p.y); e.atk = 0; w.enemies.push(e);
  w.addMercs([{ ...R1[0], role: 'melee', hpFrac: 1 }]);
  const a = w.mercList()[0]; let maxStep = 0, px = a.x, py = a.y;
  for (let i = 0; i < 90; i++) { w.step({ moveX: 0, moveY: 0 }); w.events.length = 0; maxStep = Math.max(maxStep, Math.hypot(a.x - px, a.y - py)); px = a.x; py = a.y; }
  ok(maxStep < 6, `한 프레임 이동 ${maxStep.toFixed(1)} (순간이동 없음)`);
  ok(e.dead || Math.hypot(a.x - e.x, a.y - e.y) < 50, '먼저 적에게 다가간다');
  w.emit({ t: 'telegraphCircle', x: a.x, y: a.y, r: 30, dur: 1 });
  const x0 = a.x, y0 = a.y; for (let i = 0; i < 40; i++) { w.step({ moveX: 0, moveY: 0 }); w.events.length = 0; }
  ok(Math.hypot(a.x - x0, a.y - y0) >= 34, `예고 원에서 피했다 (${Math.round(Math.hypot(a.x - x0, a.y - y0))})`);
}
// 8) 예전 온라인 길드 { id, name, rank }가 save.guild에 있어도 터지지 않는다
{ const o = { guild: { id: 'g1', name: '옛길드', rank: 'member' }, gold: 5000, level: 20 };
  ok(guildParty(o).length === 0 && guildOnCleared(o, null, 5, 'fight') === null && guildActivity(o, 'daily') === null, '예전 온라인 길드: 용병 길드 없음으로 본다'); }
// 9) 탑 싸움터: 용병 수만큼 적이 많아진다 · 보스 층은 보스 하나 그대로
{ const { buildClimbFloor } = await import(root + '/sim/climbmap.js'); const C = await import(root + '/data/climb.js'); const { ALL_ZONES } = await import(root + '/data/monsters.js');
  const at = (f, n) => { const act = C.actOf(f), z = ALL_ZONES.find((x) => x.id === act.zone), fk = C.floorKind(f), seed = 77 + f;
    const w = new World({ build: computeBuild({ race: 'orc', level: 30, alloc: {}, engravings: {}, gear: {} }), mode: 'field', zone: z, zoneId: z.id, seed, map: buildClimbFloor(z, seed, f, fk), tower: { f }, climb: { run: { f, seed: 1 }, f, kind: fk } });
    const base = w.climb.waves.reduce((a, wv) => a + wv.length, 0);
    if (n) w.addMercs(R1.slice(0, n).map((m) => ({ ...m, hpFrac: 1 })));
    return { base, now: w.climb.total, boss: w.climb.waves.some((wv) => wv.some((s) => s.boss)) }; };
  const a = at(13, 4); ok(Math.abs(a.now / a.base - (1 + GUILD.perMerc.count * 4)) < 0.25, `용병 넷: 적 수 ${a.base} → ${a.now}`);
  const b = at(13, 0); ok(b.now === b.base, '혼자면 적 수 그대로');
  const c = at(10, 4); ok(c.boss && c.now === 1, `주인 층은 보스 하나 (${c.now})`); }
console.log(fails ? `FAIL ${fails}` : 'ALL OK');
process.exit(fails ? 1 : 0);

// 용암 거북 (25층 수호자 · sim/turtle.js): 거리마다 기술 · 여섯 기술 모두 · 화염구슬 나선 · 용암 가시 터져 방울 · 구르다 벽에 부딪히면 빈틈
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ALL_ZONES } = await import(root + '/data/monsters.js');
const { buildClimbFloor } = await import(root + '/sim/climbmap.js');
const C = await import(root + '/data/climb.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const fight = (dx, secs, seed = 7, ph = 0) => {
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
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const pr of w.projs) if (pr.skind === 'lavaOrb') orbMaxR = Math.max(orbMaxR, Math.hypot(pr.x - e.x, pr.y - e.y));
    orbN = Math.max(orbN, w.projs.filter((pr) => pr.skind === 'lavaOrb' && pr.life > 4.15).length); drops += w.projs.filter((pr) => pr.skind === 'lavaDrop').length; // 구슬은 한 번에 나온 수
    const P = w.player; if (P.kb && !kb0 && e.mv?.k === 'bash') kb0 = { x: P.x, y: P.y }; if (kb0 && !P.kb) { push = Math.max(push, Math.hypot(P.x - kb0.x, P.y - kb0.y)); kb0 = null; }
    for (const v of w.events) if (v.t === 'turtleBreath' && (Math.sign(v.x - e.x) !== v.dir || Math.cos(v.ang) * v.dir < 0.6)) badBreath++;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { moves, seen, orbMaxR, orbN, drops, push, badBreath };
};
const all = {};
{ const { moves } = fight(40, 15); Object.assign(all, moves); ok(moves.slam && !moves.spikes && !moves.charge, `가까우면 내려치기 · 박치기 · 브레스 (${JSON.stringify(moves)})`); }
{ const r = fight(110, 25); Object.assign(all, r.moves); ok(r.moves.breath && (r.moves.orbs || r.moves.spikes), `가운데 (${JSON.stringify(r.moves)})`); }
{ const r = fight(220, 30); Object.assign(all, r.moves); ok(r.moves.spikes && !r.moves.slam, `멀면 가시 · 구슬 · 구르기 (${JSON.stringify(r.moves)})`);
  ok(r.seen.turtleSpikeBurst?.length >= 3, `가시가 터진다 (${r.seen.turtleSpikeBurst?.length})`);
  ok(r.orbMaxR > 60, `화염구슬이 나선으로 벌어진다 (${r.orbMaxR | 0})`); }
{ const r = fight(30, 15); ok(r.push > 200, `박치기에 쭉 밀려난다 (${r.push | 0})`); ok(r.badBreath === 0 && r.seen.turtleBreath?.length, `브레스는 입에서 앞으로만 (${r.seen.turtleBreath?.length} · 어긋남 ${r.badBreath})`); }
for (const [ph, on, sn, dr] of [[0, 2, 5, false], [1, 4, 5, true], [2, 6, 8, true]]) {
  const r = fight(220, 30, 7, ph), sp = r.seen.turtleSpike || [], per = sp.length / Math.max(1, r.moves.spikes || 0), h = sp[0]?.h;
  ok(r.orbN === on && per > sn - 1 && per <= sn && (r.drops > 0) === dr && h === (ph ? 1.5 : 1), `${ph + 1}단계: 구슬 ${r.orbN} · 가시 ${per.toFixed(1)} · 키 ×${h} · 방울 ${r.drops > 0}`);
}
{ const r = fight(30, 30, 9, 2), b = r.seen.turtleBreath || []; ok(b.length && b.every((v) => v.big === 1.5) && Math.max(...b.map((v) => v.len)) > 150, `3단계 브레스 크기 ×1.5 (${Math.max(...b.map((v) => v.len)) | 0} · ${[...new Set(b.map((v) => v.big))]})`); ok(r.push > 260, `3단계 박치기 ×1.3 (${r.push | 0})`); }
ok(['slam', 'bash', 'breath', 'orbs', 'charge', 'spikes'].every((k) => all[k]), `여섯 기술 모두 (${Object.keys(all).join(',')})`);
console.log(fails ? `\n${fails}개 실패` : '\nALL OK');
process.exitCode = fails ? 1 : 0;

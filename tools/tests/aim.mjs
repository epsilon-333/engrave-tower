// 조준선 = 실제로 맞는 자리 (data/skillaim.js · data/skills.js aimShape) · 닿는 적이 없으면 자원 · 체력을 쓰지 않는다 (2026-12-23)
// 스킬마다 빈 방에서 자동 조준을 끄고 멀리 겨눠 쓰며, 앞쪽 20칸마다 허수아비 하나를 두고 어디까지 맞는지 잰다. ONLY=스킬,스킬 로 몇 개만
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const N = 4, me = process.env.AIM_PART;
if (me == null) {
  const r = await Promise.all([...Array(N)].map((_, i) => new Promise((ok) => fork(fileURLToPath(import.meta.url), { env: { ...process.env, AIM_PART: i } }).on('exit', ok))));
  console.log(r.some(Boolean) ? 'FAIL' : 'ALL OK'); process.exit(r.some(Boolean) ? 1 : 0);
}
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { engravingSkillFor, kindOf, SKILLS } = await import(root + '/data/skills.js');
const { needOf } = await import(root + '/data/skillaim.js');
const { ARENA_ZONE, buildArena } = await import(root + '/data/maps/arena.js');
const WPN = { spell: 'apprenticeStaff', shoot: 'huntBow', throw: 'handAxe', shield: 'towerShield' }, RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
// 피해가 없는 이동 · 미끼 · 감속 / 본 동작 뒤에 더 멀리 튀는 것이 있는 스킬 (조준선은 본 동작을 보여 준다)
const NOHIT = new Set(['bait', 'slowField', 'windStep', 'wordWing', 'shadowStep', 'shadowEvade', 'eShadowStep', 'blinkBlast']);
const EXTRA = new Set(['o_launchSlam', 'o_topple', 'o_prism', 'o_boneShrapnel', 'stampede', 'o_inkSpread', 'o_hoverBlade', 'o_boulderSplit', 'thunderStorm', 'crossCut', 'hButcher', 'skyPiercer']);
let fails = 0; const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } };
const owner = (sk) => { for (const r of [SKILLS[sk].race, ...RACES]) { if (!RACES.includes(r)) continue; for (const id in ENGRAVINGS) if (engravingSkillFor(id, r) === sk) return [id, r]; } return null; };
const T = 60; const bigMap = () => { const m = buildArena(); m.tw = m.th = T; m.tiles = new Uint8Array(T * T).fill(buildArena().tiles[m.start.y * 60 + m.start.x]); m.deco = []; m.start = { x: 30, y: 30 }; return m; };
const list = Object.keys(SKILLS).filter((k) => owner(k)).filter((k) => !process.env.ONLY || process.env.ONLY.split(',').includes(k)).filter((_, i) => i % N === +me);
for (const sk of list) {
  const [eid, race] = owner(sk);
  const run = (x, sec) => {
    const b = computeBuild({ race, level: 40, alloc: { mag: 40, str: 40 }, engravings: { head: eid }, coreLv: { [eid]: 1 }, gear: { weapon: WPN[kindOf(SKILLS[sk])] || 'spear' } }); b.dodge = 0;
    const w = new World({ build: b, mode: 'field', zone: ARENA_ZONE, zoneId: 'arena', seed: 7, map: bigMap() }); w.enemies = []; const p = w.player, x0 = p.x, y0 = p.y; let e = null, sh = null, text = ''; p.res = 100; p.hp = w.d.maxHp;
    if (x) { e = w.makeEnemy('goblin', x0 + x, y0, { noAffix: true }); e.maxHp = e.hp = 1e9; e.mvCd = e.atkCd = 99; e.speed = 0; w.enemies.push(e); }
    let r0 = 0, h0 = 0, rMin = 1e9, hMin = 1e9;
    for (let i = 0; i < sec * 60; i++) {
      if (i === 1) { r0 = p.res; h0 = p.hp; }
      w.step({ moveX: 0, moveY: 0, autoAim: false, aimX: x0 + 400, aimY: y0, s1: i === 1, attack: !!p.armed && i >= 4 }); if (i === 3) sh = p.armed?.shape || null;
      for (const v of w.events) if (v.t === 'noRes') text = v.text || '자원'; w.events.length = 0; rMin = Math.min(rMin, p.res); hMin = Math.min(hMin, p.hp);
      if (e) { if (e.hp < e.maxHp) return { hit: true, sh }; e.x = x0 + x; e.y = y0; e.kbx = e.kby = 0; }
    }
    return { hit: false, sh, text, spent: r0 - rMin, hurt: h0 - hMin };
  };
  const none = run(0, 0.6), need = needOf(SKILLS[sk]);
  if (need) ok(none.text && none.spent < 1 && none.hurt < 1, `${sk}: 닿는 적이 없는데 자원 ${none.spent.toFixed(0)} · 체력 ${none.hurt.toFixed(0)}을 썼다`);
  const s = none.sh; if (!s || NOHIT.has(sk) || s.k === 'pick') continue;
  const hit = []; for (let x = 20; x <= 340; x += 20) if (run(x, 2.6).hit) hit.push(x);
  const mx = Math.max(0, ...hit), mn = Math.min(999, ...hit); ok(hit.length, `${sk}: 조준선 앞의 적이 안 맞는다`); if (!hit.length || EXTRA.has(sk)) continue;
  if (s.k === 'spot') ok(Math.abs((mx + mn) / 2 - s.range) <= 16, `${sk}: 원은 ${s.range} · 맞는 곳은 ${mn}~${mx}`);
  else if (s.k === 'line' || s.k === 'cone' || s.k === 'dash') ok(mx >= Math.min(340, s.range) - 28 && mx <= s.range + (s.k === 'line' ? 30 : 50), `${sk}: 조준선 ${Math.round(s.range)} · 맞는 끝 ${mx}`);
}
process.exit(fails ? 1 : 0);

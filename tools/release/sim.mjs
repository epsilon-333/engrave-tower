// 출시 점검 3: 모든 스킬 × 1~5단계와 모든 몬스터를 실제로 싸움 붙여 깨진 수치(NaN) · 오류 · 무반응을 찾는다 — node tools/release/sim.mjs <skill|mon|boss> [i/n]
const root = new URL('../../public/js', import.meta.url).href, imp = (f) => import(root + f);
const { World } = await imp('/sim/world.js'), { computeBuild } = await imp('/sim/build.js'), { ENGRAVINGS } = await imp('/data/engravings.js'), { engravingSkillFor, kindOf, SKILLS } = await imp('/data/skills.js'), { MONSTERS, ZONES } = await imp('/data/monsters.js');
const [mode = 'skill', part = '0/1'] = process.argv.slice(2), [pi, pn] = part.split('/').map(Number), RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
const WPN = { spell: 'apprenticeStaff', shoot: 'huntBow', throw: 'handAxe', shield: 'towerShield' }, bad = new Map(), say = (k, m) => { if (!bad.has(k + m)) { bad.set(k + m, 1); console.log(`${k} · ${m}`); } };
const nums = (o, keys) => keys.filter((k) => typeof o[k] === 'number' && !Number.isFinite(o[k]) && !(o[k] === Infinity));
const PK = ['x', 'y', 'hp', 'res', 'shield', 'vx', 'vy'], EK = ['x', 'y', 'hp', 'vx', 'vy', 'face', 'maxHp'];
const chk = (w, k) => { const a = nums(w.player, PK); if (a.length) { say(k, '나 ' + a); return true; } for (const e of w.enemies) { const q = nums(e, EK); if (q.length) { say(k, `적 ${e.type || e.def?.name} ${q}`); return true; } } for (const e of w.allies || []) { const q = nums(e, EK); if (q.length) { say(k, '동료 ' + q); return true; } }
  for (const v of w.projectiles || w.projs || []) if (nums(v, ['x', 'y', 'dmg', 'vx', 'vy']).length) { say(k, '탄 ' + nums(v, ['x', 'y', 'dmg', 'vx', 'vy'])); return true; } for (const v of w.events) for (const q in v) if ((typeof v[q] === 'number' && Number.isNaN(v[q])) || (v[q] === undefined && /^([xyr]|[xy][012]|w)$/.test(q))) { say(k, `사건 ${v.t} ${v.s || ''}.${q} ${v[q]}`); break; } return false; };
const go = (w, k, n, f) => { try { for (let i = 0; i < n; i++) { f?.(i); w.step({ moveX: 0, moveY: 0, aimX: w.player.x + 60, aimY: w.player.y }); if (chk(w, k)) return; w.events.length = 0; } } catch (e) { say(k, '오류 ' + e.stack.split('\n').slice(0, 3).join(' | ')); } };
if (mode === 'skill') {
  const ids = Object.keys(ENGRAVINGS).filter((_, i) => i % pn === pi); let c = 0;
  for (const id of ids) { let sk = null, race = 'orc'; for (const r of RACES) { const q = engravingSkillFor(id, r); if (q) { sk = q; race = r; break; } }
    for (const st of sk ? [1, 2, 3, 4, 5] : [1, 5]) { const k = `${id}/${sk || '패시브'} ${st}단계`; c++;
      try { const b = computeBuild({ race, level: 40, alloc: { mag: 40, str: 40 }, engravings: { head: id }, coreLv: { [id]: st }, gear: { weapon: WPN[kindOf(SKILLS[sk] || {})] || 'spear' } });
        const w = new World({ build: b, mode: 'field', zoneId: 'world', seed: 7 }); w.enemies = []; const p = w.player; p.res = 999; p.aimX = 1; p.aimY = 0;
        for (const [t, x, y] of [['goblin', 40, 0], ['goblin', 70, 20], ['toxShroom', 90, -20], ['skeletonArcher', 120, 0]]) { if (!MONSTERS[t]) continue; const e = w.makeEnemy(t, p.x + x, p.y + y, { noAffix: true }); e.maxHp = e.hp = 4000; e.state = 'chase'; w.enemies.push(e); }
        if (sk) w.execSkill(SKILLS[sk], 0, sk, {});
        go(w, k, 300, (i) => { if (i % 40 === 20) { p.invuln = 0; w.hurtPlayer(20, i % 80 === 20 ? 'phys' : 'magic', w.enemies.find((e) => !e.dead)); } if (i % 30 === 5) { const e = w.enemies.find((e) => !e.dead); if (e) w.damageEnemy(e, 100, 'phys', { src: 'attack' }); } if (i === 200) for (const e of w.enemies) if (!e.dead) { w.damageEnemy(e, 1e6, 'true', {}); break; } if (p.hp < 200) p.hp = 600; });
      } catch (e) { say(k, '오류 ' + e.stack.split('\n').slice(0, 3).join(' | ')); } } }
  console.log(`스킬 ${part}: ${c}번 · 문제 ${bad.size}`);
} else if (mode === 'boss') { // 탑 보스 스물: 제 층에서 단계마다 60초
  const { bossOf } = await imp('/data/tower.js').catch(() => ({})); const ids = Object.keys(MONSTERS).filter((m) => MONSTERS[m].boss && !MONSTERS[m].gone).filter((_, i) => i % pn === pi); const b = computeBuild({ race: 'orc', level: 60, alloc: { str: 40 }, engravings: {}, gear: { weapon: 'spear' } });
  for (const id of ids) for (const hk of [1, 0.6, 0.28]) { const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 11 }); w.enemies = []; const p = w.player, k = `${id} ${MONSTERS[id].name} ${hk * 100}%`, e = w.makeEnemy(id, p.x + 90, p.y, { noAffix: true }), kinds = {}; e.state = 'chase'; w.enemies.push(e); e.hp = e.maxHp * hk; let last = null, idle = 0, mx = 0;
    const a0 = 1; go(w, k, 3600, (i) => { if (w.state !== 'play') { if (!w._said) { w._said = 1; if (w.state !== 'dead') say(k, '상태 ' + w.state); } w.state = 'play'; p.dead = false; } p.hp = w.d.maxHp = 1e6; if (!e.dead) e.hp = Math.max(1, e.maxHp * hk); if (e.mv && e.mv !== last) kinds[e.mv.k] = (kinds[e.mv.k] || 0) + 1; last = e.mv; idle = e.mv ? 0 : idle + 1; mx = Math.max(mx, idle); if (i % 45 === 10) { const t = (i / 1100) * 6.28; p.x = Math.max(60, p.x + Math.cos(t) * 14); p.y += Math.sin(t) * 14; if (w.blocked(p.x, p.y, 6)) { p.x -= Math.cos(t) * 14; p.y -= Math.sin(t) * 14; } } if (i % 20 === 0) w.damageEnemy(e, 50, 'phys', { src: 'attack' }); for (const q of w.enemies) if (q !== e && w.enemies.length > 14) q.dead = true; w.enemies = w.enemies.filter((q) => !q.dead || q === e); });
    const n = Object.keys(kinds).length; if (MONSTERS[id].ownKit && (n < 6 || mx > 300)) say(k, `기술 종류 ${n} · 가장 긴 쉼 ${(mx / 60).toFixed(1)}초 · ${JSON.stringify(kinds)}`); }
  console.log(`보스 ${part}: ${ids.length} · 문제 ${bad.size}`);
} else {
  const ids = Object.keys(MONSTERS).filter((m) => !MONSTERS[m].gone).filter((_, i) => i % pn === pi); const b = computeBuild({ race: 'orc', level: 40, alloc: { str: 40 }, engravings: {}, gear: { weapon: 'spear' } });
  for (const id of ids) { const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed: 11 }); w.enemies = []; const p = w.player, d0 = () => 0; let hit = 0, far = 0, stuck = 0; const o = w.hurtPlayer; w.hurtPlayer = function (...a) { hit++; return o.apply(this, a); };
    const e = w.makeEnemy(id, p.x + 130, p.y, { noAffix: true }); if (!e) { say(id, '못 만든다'); continue; } e.state = 'chase'; w.enemies.push(e); const x0 = e.x, y0 = e.y;
    go(w, `${id} ${MONSTERS[id].name}`, 1200, (i) => { p.hp = w.d.maxHp; for (const q of w.enemies) if (q !== e && w.enemies.length > 12) q.dead = true; if (i % 60 === 30) w.damageEnemy(e, e.maxHp * 0.015, i % 120 === 30 ? 'phys' : 'magic', { src: 'attack' }); });
    if (!hit && MONSTERS[id].ai !== 'dummy') say(`${id} ${MONSTERS[id].name}`, `20초 동안 한 번도 안 때린다 (ai ${MONSTERS[id].ai} · 간 거리 ${Math.round(Math.hypot(e.x - x0, e.y - y0))} · 남은 거리 ${Math.round(Math.hypot(e.x - p.x, e.y - p.y))})`);
    try { w.damageEnemy(e, 1e9, 'true', {}); go(w, id + ' 쓰러짐', 90); } catch (x) { say(id, '쓰러질 때 ' + x.message); } }
  console.log(`몬스터 ${part}: ${ids.length}마리 · 문제 ${bad.size}`);
}

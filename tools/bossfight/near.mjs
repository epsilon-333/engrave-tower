// 보스가 붙어 있을 때 · 가운데 · 멀리에서 기술을 얼마나 쓰고 얼마나 맞히나 (2026-12-23 사용자: 근거리에 붙었을 때 스킬을 너무 적게 쓴다 · 맞지도 않을 공격이 꽤 있다)
// node tools/bossfight/near.mjs [층,층] — 봇이 d 만큼 떨어져 따라다닌다: 1분에 쓴 기술 수 · 쉬는 시간 비율 · 가장 길게 쉰 시간
// node tools/bossfight/near.mjs reach [층,층] — 기술 하나씩 거리마다 써 보고 천천히 걷는 나에게 닿는 비율
const root = new URL('../../public/js/', import.meta.url).href;
const { World } = await import(root + 'sim/world.js'), { computeBuild } = await import(root + 'sim/build.js'), { ALL_ZONES } = await import(root + 'data/monsters.js'), { buildClimbFloor } = await import(root + 'sim/climbmap.js');
const C = await import(root + 'data/climb.js');
const LIB = process.argv[2] === 'lib', REACH = process.argv[2] === 'reach', arg = process.argv[REACH ? 3 : 2], floors = arg ? arg.split(',').map(Number) : Array.from({ length: 20 }, (_, i) => 5 + i * 5);
export function open(f, seed) {
  const lv = C.recLevel(f), b = computeBuild({ race: 'orc', level: lv, alloc: { str: lv, vit: lv }, engravings: {}, gear: {} }), z = ALL_ZONES.find((x) => x.id === C.actOf(f).zone), run = { f, seed };
  const w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed, map: buildClimbFloor(z, seed, f, C.floorKind(f)), tower: { f }, climb: { run, f, kind: C.floorKind(f) } });
  const free = () => { const p = w.player; p.hp = w.d.maxHp; p.ccT = 0; p.buffs.skyWalk ||= { t: 1e9, max: 1e9, mods: {} }; };
  let boss = null; for (let i = 0; i < 600 && !boss; i++) { free(); w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); boss = w.climb?.boss; }
  return { w, boss, free };
}
if (LIB) ; else if (!REACH) for (const f of floors) {
  const line = [];
  for (const ph of [0, 2]) for (const D of [30, 100, 190]) {
    let n = 0, hit = 0, idle = 0, tot = 0, run = 0, long = 0; const by = {};
    for (const seed of [3, 7]) { const { w, boss, free } = open(f, seed); if (!boss) { line.push('보스 없음'); continue; } let last = null, hits = 0;
      const H = w.hurtPlayer; w.hurtPlayer = function (...a) { const r = H.apply(this, a); if (this.hurtLanded) hits++; return r; };
      for (let i = 0; i < 60 * 40; i++) { free(); boss.hp = boss.maxHp * (ph ? 0.3 : 0.99); const p = w.player, dx = boss.x - p.x, dy = boss.y - p.y, d = Math.hypot(dx, dy) || 1, s = d > D + 6 ? 1 : d < D - 12 ? -1 : 0;
        w.step({ moveX: dx / d * s, moveY: dy / d * s, aimX: boss.x, aimY: boss.y, attack: false }); for (const e of w.enemies) if (e !== boss && !e.isHalf) e.dead = true; if (boss.dead) break;
        const m = boss.mv; if (m && m !== last && (d < D + 45)) { n++; by[m.k] = (by[m.k] || 0) + 1; } last = m; if (d < D + 40) { tot++; if (!m) { idle++; run++; long = Math.max(long, run); } else run = 0; } }
      hit += hits; }
    line.push(`${ph ? '3단계' : '1단계'} ${D}: ${(n / Math.max(1, tot) * 3600).toFixed(0)}/분 쉼 ${(idle / Math.max(1, tot) * 100).toFixed(0)}% 최장 ${(long / 60).toFixed(1)}초 맞음 ${hit}` + (process.env.BY ? ' ' + JSON.stringify(by) : ''));
  }
  console.log(f + '층\n  ' + line.join('\n  '));
} else for (const f of floors) {
  const { boss: b0, w: w0 } = open(f, 3), name = b0.def.ownKit, ONLY = process.env.ONLY?.split(','), PH = +(process.env.PH ?? 2), ST = process.env.STILL ? 0 : 0.6; w0[name + 'Timers'](b0); const keys = new Set(Object.keys(w0.k2Kits[name]?.skills || {}));
  for (const s of (process.env.KEYS || '').split(',')) if (s) keys.add(s); for (const o of ['ck', 'gk', 'wk', 'tk', 'hk', 'sk', 'qk', 'lk', 'kk']) for (const k in (b0[o]?.cd || {})) keys.add(k);
  console.log(f + '층', b0.def.name, name);
  for (const k of keys) { if (ONLY && !ONLY.includes(k)) continue; const out = [];
    for (const D of [30, 70, 110, 160, 220, 290]) { let hit = 0, N = 0;
      for (const seed of [3, 7, 11, 5]) { const { w, boss, free } = open(f, seed); w[name + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0]; for (let i = 0; i < 90; i++) { free(); w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); }
        for (const e of w.enemies) if (e !== boss) e.dead = true; let q = null; for (let j = 0; j < 24 && !q; j++) { const a = seed + j * 0.7, x = boss.x + Math.cos(a) * D, y = boss.y + Math.sin(a) * D; if (!w.blocked(x, y, 7) && w.bodyRay(boss, a, D) >= D - 8) q = { x, y }; } if (!q) continue;
        const p = w.player; p.x = q.x; p.y = q.y; boss.mv = null; boss.windT = 0; boss.mvCd = 99; boss.bphase = PH; 
        let got = false; const H = w.hurtPlayer; w.hurtPlayer = function (d, t, ...a) { got = true; return H.call(this, d, t, ...a); };
        w[name + 'Timers']?.(boss); let ok; try { ok = w[name + 'Start'](boss, p, k); } catch (err) { ok = false; } if (!ok && !boss.mv) continue; N++;
        for (let i = 0; i < 60 * 7 && !got; i++) { free(); boss.state = 'chase'; const u = i / 60, a = Math.floor(u / 0.9) * 2.4 + seed; w.step({ moveX: Math.cos(a) * ST, moveY: Math.sin(a) * ST, aimX: boss.x, aimY: boss.y }); } if (got) hit++; }
      out.push(N ? hit + '/' + N : '-'); }
    console.log('  ' + k.padEnd(10), out.map((s) => s.padStart(5)).join('')); }
}

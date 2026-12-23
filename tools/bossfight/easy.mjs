// 피하기 너무 쉬운 보스 기술 찾기 (2026-12-23 사용자: 예고는 긴데 맞는 자리는 작은 것) — node tools/bossfight/easy.mjs [층,층] [기술,…]
// 예고가 뜬 뒤 T초를 멍하니 있다가 여덟 방향 중 하나로 그냥 걸어서(대시 없이) 한 대도 안 맞는 가장 늦은 T = 여유 · 가만히 서 있으면 맞는 비율
//   노리는 자리가 계속 나를 따라오는 기술은 그 자리가 굳은 때부터 센다 (걷다가 T초에 멈춰도 맞는 가장 늦은 T)
// 여유가 0.6초를 넘으면 너무 쉽다 · 가만히 있어도 안 맞으면 겨누지 못하는 기술
import { readFileSync } from 'node:fs';
process.argv = [process.argv[0], process.argv[1], 'lib', ...process.argv.slice(2)];
const { open } = await import('./near.mjs'), { reachOk } = await import('../../public/js/data/bossreach.js');
const [, , , fa, ka] = process.argv, floors = fa ? fa.split(',').map(Number) : Array.from({ length: 20 }, (_, i) => 5 + i * 5), PH = +(process.env.PH ?? 1), SEEDS = [3, 7], DS = [55, 110], TS = [0, 0.3, 0.5, 0.7, 0.9, 1.2, 1.5, 1.9, 2.4, 3];
const KIT = { chief: 'ck', golem: 'gk', witch: 'wk', turtle: 'tk', horn: 'hk', snow: 'sk', queen: 'qk', lode: 'lk' };
for (const f of floors) {
  const o0 = open(f, 3), name = o0.boss.def.ownKit; o0.w[name + 'Timers']?.(o0.boss); const keys = new Set(Object.keys(o0.w.k2Kits[name]?.skills || {}));
  for (const o of [KIT[name], 'ck', 'gk', 'wk', 'tk', 'hk', 'sk', 'qk', 'lk', 'kk']) if (o) for (const k in (o0.boss[o]?.cd || {})) keys.add(k);
  console.log(`${f}층 ${o0.boss.def.name} (${name}) · ${PH + 1}단계`);
  for (const k of keys) { if (ka && !ka.split(',').includes(k)) continue;
    let stand = 0, n = 0; const slack = [], first = [];
    for (const seed of SEEDS) for (const D of DS) { if (!reachOk(name, k, D)) continue; let base = null, best = -1;
      const go = (T, dir, stop = 99) => { const { w, boss, free } = open(f, seed); w[name + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0]; for (let i = 0; i < 240; i++) { free(); boss.mvCd = 99; w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); } for (const e of w.enemies) if (e !== boss) e.dead = true;
        let q = null; for (let j = 0; j < 24 && !q; j++) { const a = seed + j * 0.7, x = boss.x + Math.cos(a) * D, y = boss.y + Math.sin(a) * D; if (!w.blocked(x, y, 7) && w.bodyRay(boss, a, D) >= D - 8) q = { x, y }; } if (!q) return null;
        const p = w.player; p.x = q.x; p.y = q.y; w.d.moveSpeed = w.d.moveSpeed || 0; boss.mv = null; boss.windT = 0; boss.mvCd = 99; boss.bphase = PH; boss.hp = boss.maxHp * 0.6; let hit = 0; const H = w.hurtPlayer; w.hurtPlayer = function (d, t, a, o = {}) { if (o.src !== 'dot' && !hit && a) hit = u; return H.call(this, d, t, a, o); };
        let u = 0, ok; w[name + 'Timers']?.(boss); try { ok = w[name + 'Start'](boss, p, k); } catch { ok = false; } if (!ok && !boss.mv) return null;
        for (let i = 0; i < 60 * 6 && !hit; i++) { u = (i + 1) / 60; free(); boss.state = 'chase'; boss.mvCd = 99; const m = u > T && u < stop ? 1 : 0; w.step({ moveX: m * Math.cos(dir), moveY: m * Math.sin(dir), aimX: boss.x, aimY: boss.y }); if (!boss.mv && !(w.k2Objs || []).length && !w.projs?.length && u > 3.5) break; } if (process.env.DBG) console.log(k, 'T', T, 'dir', dir.toFixed(1), 'hit', hit.toFixed(2), '걸은 거리', Math.hypot(p.x - q.x, p.y - q.y).toFixed(0)); return hit; };
      base = go(99, 0); if (base == null) continue; n++; if (!base) continue; stand++; first.push(base);
      for (const T of TS) { if (T >= base) break; let safe = 0; for (let j = 0; j < 8; j++) if (go(T, j * Math.PI / 4) === 0) safe++; if (safe >= 2) best = T; else if (!safe) break; } let lock = 0; for (const T of TS) { if (!T || T >= base) continue; let h = 0; for (let j = 0; j < 4; j++) if (go(0, j * Math.PI / 2 + 0.4, T)) h++; if (h >= 2) lock = T; } slack.push(best < 0 ? -1 : Math.max(0, best - lock)); }
    if (!n) { console.log('  ' + k.padEnd(10) + ' (안 써짐)'); continue; } const S = slack.sort((a, b) => a - b), m = S.length ? S[S.length >> 1] : null, F = first.sort((a, b) => a - b);
    console.log('  ' + k.padEnd(10) + ` 서 있으면 ${stand}/${n} · 첫 대 ${F.length ? F[F.length >> 1].toFixed(2) + '초' : '-'} · 여유 ${m == null ? '-' : m < 0 ? '걸어서 못 피함' : m.toFixed(1) + '초'}${stand / n < 0.5 ? '  ← 안 맞음' : m >= 0.6 ? '  ← 너무 쉬움' : ''}`); }
}

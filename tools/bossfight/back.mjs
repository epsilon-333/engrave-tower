// 보스가 기술 도중 뒤로 가나 (2026-12-23 사용자: 돌진 같은 데서 뒤로 움직이는 거 빼) — node tools/bossfight/back.mjs [층,층]
// 뒷걸음 = 바라보는 쪽(e.dir) 반대로 움직인 길이 · 빼기 = 나를 향한 기술인데 나에게서 멀어진 길이 · 튐 = 한 장면에 26 넘게 옮겨 간 횟수(숨은 동안은 뺀다)
process.argv.splice(2, 0, 'lib'); const { open } = await import('./near.mjs'); process.argv.splice(2, 1);
const fl = (process.argv[2] || Array.from({ length: 20 }, (_, i) => (i + 1) * 5).join(',')).split(',').map(Number);
for (const f of fl) {
  const { boss: b0, w: w0 } = open(f, 3), name = b0.def.ownKit; w0[name + 'Timers'](b0); const keys = new Set(Object.keys(w0.k2Kits[name]?.skills || {})); for (const o of ['ck', 'gk', 'wk', 'tk', 'hk', 'sk', 'qk', 'lk', 'kk']) for (const k in (b0[o]?.cd || {})) keys.add(k);
  console.log(f + '층', b0.def.name);
  for (const k of keys) { let bk = 0, aw = 0, jp = 0, tot = 0, n = 0, bkAt = null, awAt = null;
    for (const [seed, D] of [[3, 60], [7, 130], [11, 200]]) { const { w, boss, free } = open(f, seed); w[name + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0];
      for (let i = 0; i < 240; i++) { free(); w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0 }); } for (const e of w.enemies) if (e !== boss) e.dead = true;
      let q = null; for (let j = 0; j < 24 && !q; j++) { const a = seed + j * 0.7, x = boss.x + Math.cos(a) * D, y = boss.y + Math.sin(a) * D; if (!w.blocked(x, y, 7) && w.bodyRay(boss, a, D) >= D - 8) q = { x, y }; } if (!q) continue;
      const p = w.player; p.x = q.x; p.y = q.y; boss.mv = null; boss.windT = 0; boss.mvCd = 99; boss.bphase = 2; let ok; try { ok = w[name + 'Start'](boss, p, k); } catch { ok = false; } if (!ok && !boss.mv) continue; n++;
      for (let i = 0; i < 60 * 6 && boss.mv; i++) { const x = boss.x, y = boss.y, d0 = Math.hypot(p.x - x, p.y - y), px = p.x, py = p.y; free(); boss.state = 'chase'; w.step({ moveX: 0, moveY: 0, aimX: boss.x, aimY: boss.y }); p.x = px; p.y = py;
        const dx = boss.x - x, dy = boss.y - y, l = Math.hypot(dx, dy); if (l < 0.25 || boss.kGone || boss.hidden) continue; if (l > 26) { jp++; continue; } tot += l; if (dx * boss.dir < -0.2) { bk -= dx * boss.dir; bkAt ??= (i / 60).toFixed(2); } const d1 = Math.hypot(p.x - boss.x, p.y - boss.y); if (d1 > d0 + 0.2 && d0 > 30) { aw += d1 - d0; awAt ??= (i / 60).toFixed(2); } } }
    if (n && (bk / n > 3 || aw / n > 8 || jp)) console.log('  ' + k.padEnd(10), `움직임 ${(tot / n).toFixed(0)} · 뒷걸음 ${(bk / n).toFixed(0)}(${bkAt}) · 멀어짐 ${(aw / n).toFixed(0)}(${awAt}) · 튐 ${jp}`); } }

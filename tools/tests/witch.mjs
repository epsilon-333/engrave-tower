// 늪 마녀 수장 (sim/witch.js): 거리마다 고르는 기술 · 속박 경직 + 지속 피해 · 늪 바꾸기 · 맹독 구슬이 터진다 · 늪의 파동
const root = new URL('../../public/js', import.meta.url).href;
const { World, T_LIQUID } = await import(root + '/sim/world.js');
World.prototype.riteDue = () => null; // 대표 기술은 rites.mjs 가 따로 본다
const { computeBuild } = await import(root + '/sim/build.js');
const { CLASSES } = await import(root + '/data/skills.js');
const { ZONES } = await import(root + '/data/monsters.js');
let fails = 0;
const ok = (v, m) => { if (!v) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const c = CLASSES.guardian;
const idle = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 10, aimY: w.player.y, attack: false });
const ALL = (v) => ({ bind: v, swamp: v, roots: v, orbs: v, wave: v, ring: v });
const mk = (dx, seed = 7) => {
  const b = computeBuild({ race: c.race, cls: 'guardian', level: 30, alloc: { vit: 30 }, engravings: {}, gear: { weapon: c.weapons[0], off: c.off } });
  const w = new World({ build: b, mode: 'field', zoneId: ZONES[0].id, seed });
  for (const o of w.enemies) o.dead = true; w.enemies = [];
  const e = w.makeEnemy('bogHag', w.player.x + dx, w.player.y, { noAffix: true }); e.state = 'chase'; e.hp = e.maxHp = 1e9; e.speedMul = 0.0001; w.enemies.push(e);
  w.step(idle(w)); return { w, e };
};
const run = (w, e, secs, fn) => { for (let f = 0; f < secs * 60; f++) { const b = e.mv; w.step(idle(w)); if (fn) fn(b); w.events.length = 0; } };
const fight = (dx, secs, ph = 0) => {
  const { w, e } = mk(dx), moves = {}, seen = {}; e.forms = null;
  for (let f = 0; f < secs * 60; f++) {
    w.player.hp = w.d.maxHp; w.player.ccT = 0; e.bphase = ph;
    if (!e.mv) { const a = Math.atan2(w.player.y - e.y, w.player.x - e.x); w.player.x = e.x + Math.cos(a) * dx; w.player.y = e.y + Math.sin(a) * dx; }
    const before = e.mv; w.step(idle(w)); if (e.mv && e.mv !== before) moves[e.mv.k] = (moves[e.mv.k] || 0) + 1;
    for (const v of w.events) (seen[v.t] ||= []).push(v); w.events.length = 0;
  }
  return { w, e, moves, seen };
};
{ const { moves } = fight(35, 15); ok(moves.melee && moves.wave, `가까우면 휘두르기 · 늪의 파동 · 구슬도 (${JSON.stringify(moves)})`); }
{ const { moves } = fight(200, 20); ok(!moves.roots, `1단계: 뿌리 조종 없음 (${JSON.stringify(moves)})`); }
{ const { moves, seen } = fight(200, 20, 1); ok((moves.orbs || 0) + (moves.orbFan || 0) >= 2 && moves.roots && !moves.melee && !moves.wave, `2단계 멀면 맹독 구슬 · 뿌리 (${JSON.stringify(moves)})`);
  ok(seen.witchOrbPop?.length >= 3, `맹독 구슬이 터진다 (${seen.witchOrbPop?.length})`); ok(seen.witchRootSlam?.length >= 3, `줄기가 내려친다 (${seen.witchRootSlam?.length})`); }
{ // 맹독 구슬이 나에 닿으면 한 번만 맞는다 (닿을 때 + 터질 때 두 번이 아니라)
  const { w, e } = mk(80); e.wk.cd = ALL(99); e.wk.cd.orbs = 0; e.mvCd = 0; w.rng.int = () => 0; // 'orbs'를 고르게
  const p = w.player; let hits = 0; const h0 = p.hp; p.hp = 1e6; const before = p.hp;
  run(w, e, 0.05); e.mv = null; e.windT = 0; w.witchStart(e, p, 'orbFan');
  let n = 0; for (let f = 0; f < 4 * 60; f++) { const hp = p.hp; w.step(idle(w)); if (hp - p.hp > 3) n++; w.events.length = 0; } // 독 틱은 작다 · 한 대만 센다
  ok(n >= 1 && n <= 3 && p.st.poison, `부채꼴 구슬: 맞은 횟수 ${n} · 중독`);
}
{ // 속박: 경직 + 묶인 동안 조금씩
  const { w, e } = mk(100); e.wk.cd = ALL(99); e.mvCd = 0; const p = w.player;
  w.witchStart(e, p, 'bind'); let stiff = 0, ticks = 0;
  for (let f = 0; f < 2.5 * 60; f++) { const hp = p.hp; w.step(idle(w)); if (p.ccT > 0.5) stiff++; if (p.hp < hp) ticks++; w.events.length = 0; }
  ok(stiff > 0 && ticks >= 4, `속박: 경직 · 피해 ${ticks}번`);
}
{ // 늪 바꾸기: 둘레 물이 늪이 되고 · 들어가면 느려지고 중독 · 12초 뒤 물로
  const { w, e } = mk(110); e.wk.cd = ALL(99); const p = w.player;
  const tx = Math.floor(p.x / 16), ty = Math.floor(p.y / 16); for (let y = ty - 4; y <= ty + 4; y++) for (let x = tx - 4; x <= tx + 4; x++) w.tiles[y * w.tw + x] = T_LIQUID;
  e.witchK = { cd: { croc: 99, broom: 99, trap: 99 }, meleeT: 0 }; e.flowAt = 1e9; w.witchStart(e, p, 'swamp'); e.wk.cd.swamp = 99; run(w, e, 1.8);
  ok(w.bog?.size >= 6, `물이 늪으로 (${w.bog?.size}칸)`);
  ok(p.bogT > 0 && !!p.st.poison, '늪 위: 느려지고 중독');
  run(w, e, 13); ok(!w.bog.size, '12초 뒤 다시 물');
}
{ // 늪의 파동: 밀려나고 중독
  const { w, e } = mk(70); e.wk.cd = ALL(99); const p = w.player, x0 = p.x;
  w.witchStart(e, p, 'wave'); let pushed = 0; for (let f = 0; f < 2 * 60; f++) { w.step(idle(w)); pushed = Math.max(pushed, Math.abs(p.x - x0)); w.events.length = 0; }
  ok(pushed > 15 && !!p.st.poison, `늪의 파동: 밀려남 ${Math.round(pushed)} · 중독`);
}
{ // 줄기가 솟은 채 마녀가 쓰러지면 줄기도 사라진다
  const { w, e } = mk(100); e.wk.cd = ALL(99); e.bphase = 1; w.witchStart(e, w.player, 'roots'); const seen = [];
  for (let f = 0; f < 0.9 * 60; f++) { w.step(idle(w)); seen.push(...w.events.map((v) => v.t)); w.events.length = 0; }
  e.dead = true; for (let f = 0; f < 3 * 60; f++) { w.step(idle(w)); seen.push(...w.events.map((v) => v.t)); w.events.length = 0; }
  const rise = seen.filter((t) => t === 'witchRootRise').length, gone = seen.filter((t) => t === 'witchRootGone').length, slam = seen.filter((t) => t === 'witchRootSlam').length;
  ok(rise >= 1 && gone + slam === rise, `쓰러지면 솟은 줄기가 사라진다 (솟음 ${rise} · 사라짐 ${gone} · 내려침 ${slam})`);
}
{ // 2단계 속박 범위 1.5배
  const { w, e } = mk(100); e.wk.cd = ALL(99); e.bphase = 1; w.witchStart(e, w.player, 'bind'); ok(e.mv.r === 60, `2단계 속박 범위 ${e.mv.r}`);
}
{ // 3단계: 가까운 물부터 독늪 · 구슬 여덟 · 파동 두 번
  const { w, e } = mk(110); e.wk.cd = ALL(99); const p = w.player;
  for (let y = 0; y < w.th; y++) for (let x = 0; x < w.tw; x++) { const d = Math.hypot(x * 16 - e.x, y * 16 - e.y); if (d > 60 && d < 200) w.tiles[y * w.tw + x] = T_LIQUID; }
  e.bphase = 2; e.forms = null; w.step(idle(w));
  const L = [...w.bog.entries()].map(([i, o]) => [Math.hypot((i % w.tw) * 16 + 8 - e.x, ((i / w.tw) | 0) * 16 + 8 - e.y), o.d]).sort((a, b) => a[0] - b[0]);
  ok(L.length > 20 && L[0][1] < L[L.length - 1][1] && L.every(([, d], j) => j === 0 || d >= L[j - 1][1] - 1e-9), `3단계: 가까운 물부터 독늪 (${L.length}칸 · ${L[0][1].toFixed(2)}초 → ${L[L.length - 1][1].toFixed(2)}초)`);
  e.mv = null; e.windT = 0; w.witchStart(e, p, 'ring'); run(w, e, 0.75); ok(w.projs.filter((q) => q.pv).length === 8, `3단계: 보라초록 구슬 여덟 (${w.projs.filter((q) => q.pv).length})`);
  let n2 = 0, tries = 0; for (let k = 0; k < 20; k++) { e.mv = null; e.windT = 0; e.wk.cd = ALL(99); e.witchK = { cd: { croc: 99, broom: 99, trap: 99 }, meleeT: 0 }; e.flowAt = 1e9; w.witchStart(e, p, 'wave'); tries++; let waves = 0; for (let f = 0; f < 2.8 * 60; f++) { w.step(idle(w)); waves += w.events.filter((v) => v.t === 'witchWave').length; w.events.length = 0; } if (waves === 2) n2++; }
  ok(n2 > 3 && n2 < 17, `3단계 파동: 두 번 나간 판 ${n2}/${tries}`);
}
{ const { w, e } = mk(30); w.damageEnemy(e, 10, 'phys', {}); ok(Number.isFinite(e.hp) && e.def.mres > 0, '피해 뒤 체력이 숫자'); }
{ // 2026-12-13: 붙고 1초면 파동 · 맞으면 기절 / 독 뿜기 부채꼴
  const { w, e } = mk(30); e.speedMul = 0.05; let waved = false, stun = 0, sprayed = 0;
  for (let f = 0; f < 55 * 4; f++) { w.player.hp = w.d.maxHp; w.step({ moveX: 0, moveY: 0, aimX: w.player.x + 9, aimY: w.player.y, attack: false }); if (e.mv?.k === 'wave') waved = true; stun = Math.max(stun, w.player.ccT || 0); w.events.length = 0; }
  ok(waved && stun > 1, `붙으면 파동 · 기절 (${stun.toFixed(2)})`);
  const r = mk(90); r.e.wk.cd = ALL(99); r.e.wk.cd.spray = 0; r.w.witchStart(r.e, r.w.player, 'spray'); for (let f = 0; f < 60; f++) { r.w.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 0, attack: false }); } sprayed = r.w.projs.filter((q) => q.owner === 'e' && q.rad === 4).length;
  ok(sprayed >= 5, `독 뿜기 방울 (${sprayed})`);
}
const pond = (w, x, y, r = 5) => { const tx = Math.floor(x / 16), ty = Math.floor(y / 16); for (let j = ty - 2; j <= ty + 2; j++) for (let i = tx - r; i <= tx + r; i++) w.tiles[j * w.tw + i] = T_LIQUID; };
{ // 새 기술 셋 (가마솥 · 인형 · 버섯은 뺐다)
  const { HAG_KIT } = await import(root + '/sim/hag.js'), ks = Object.keys(HAG_KIT.skills).filter((k) => k !== 'sig'); ok(ks.join() === 'croc,broom,trap', `새 기술 ${ks.join()}`); const still = (w) => ({ moveX: 0, moveY: 0, aimX: w.player.x + 9, aimY: w.player.y, attack: false });
  for (const k of ks) { const { w, e } = mk(90); e.bphase = 1; if (k === 'croc') pond(w, w.player.x, w.player.y); e.wk ||= w.witchTimers(e); e.flowAt = 1e9; const on = w.witchStart(e, w.player, k), mv = e.mv; let hurt = 0, end = 0; for (let f = 0; f < 800; f++) { w.player.hp = w.d.maxHp; e.mvCd = 9; e.wk.closeT = 0; e.wk.cd = ALL(99); w.step(still(w)); if (w.player.hp < w.d.maxHp) hurt++; if (!end && e.mv !== mv) end = f; w.events.length = 0; } ok(on && end > 0 && hurt > 0 && !(w.k2Objs || []).length, `${k}: 끝 ${(end / 60).toFixed(1)}초 · 맞은 ${hurt} · 남은 것 ${(w.k2Objs || []).length}`); }
  const { w, e } = mk(90); e.wk ||= w.witchTimers(e); ok(w.witchStart(e, w.player, 'croc') === false, '마른 땅 한가운데면 악어가 안 나온다');
}
{ // 땅을 빼앗는다: 구슬이 터진 자리가 늪 · 땅의 늪에서도 느려지고 중독 · 늪으로 바꾸면 악어가 이어진다 · 빗자루에서 내리면 쉰다
  const { w, e } = mk(90); e.wk.cd = ALL(99); e.flowAt = 1e9; const p = w.player; w.witchStart(e, p, 'orbFan'); let land = 0, bog = 0; for (let f = 0; f < 60 * 3; f++) { p.hp = w.d.maxHp; w.step(idle(w)); for (const [i, o] of w.bog || []) if (o.d <= 0 && w.tiles[i] !== T_LIQUID) land++; if (p.bogT > 0) bog++; w.events.length = 0; } ok(land > 0 && bog > 0 && p.st.poison, `구슬이 터진 자리가 늪 (${land} · 밟은 ${bog})`);
  let next = 0, rest = 0; for (let q = 0; q < 6; q++) { const r = mk(90, q + 3); pond(r.w, r.w.player.x, r.w.player.y); r.e.bphase = 2; r.e.forms = null; r.e.wk.cd = ALL(99); r.e.flowAt = undefined; r.w.witchStart(r.e, r.w.player, 'swamp'); let mv0 = r.e.mv; for (let f = 0; f < 60 * 3; f++) { r.w.player.hp = r.w.d.maxHp; r.w.step(idle(r.w)); r.w.events.length = 0; if (r.e.mv && r.e.mv !== mv0) { if (r.e.mv.k === 'croc') next++; break; } }
    const z = mk(90, q + 3); z.e.wk.cd = ALL(99); z.w.witchStart(z.e, z.w.player, 'broom'); mv0 = z.e.mv; for (let f = 0; f < 60 * 9; f++) { z.w.player.hp = z.w.d.maxHp; z.w.step(idle(z.w)); z.w.events.length = 0; if (z.e.mv && z.e.mv !== mv0) { if (z.e.mv.k === 'rest') rest++; break; } } }
  ok(next >= 5, `늪으로 바꾸고 악어 (${next}/6)`); ok(rest === 6, `빗자루에서 내리면 쉰다 (${rest}/6)`);
}
if (fails) { console.log(`${fails} FAIL`); process.exit(1); } else console.log('ALL OK');

// 탑 등반 자동 플레이: 간단한 봇이 층을 깨고 → 열린 문으로 다음 층에 오른다.
// 오류가 없는지 · 층마다 얼마나 걸리고 얼마나 맞는지 · 어디서 쓰러지는지를 잰다 (밸런스 맞추기용)
// 사용: node tools/tests/climbsim.mjs [클래스=greatsword] [레벨=자동] [등반 수=3] [최대 층=100] [시작 층=1]
// 탑 안에는 각인 · 보상이 없다: 탑 밖에서 갖춘 빌드 그대로 층마다 몬스터만 상대한다
const root = new URL('../../public/js', import.meta.url).href;
const { World } = await import(root + '/sim/world.js');
const { computeBuild } = await import(root + '/sim/build.js');
const { buildClimbFloor } = await import(root + '/sim/climbmap.js');
const { createRng } = await import(root + '/sim/rng.js');
const { ZONES, ALL_ZONES } = await import(root + '/data/monsters.js');
const { CLASSES, SKILLS, RACE_CLASSES } = await import(root + '/data/skills.js');
const { classEngravingFor, grantRaceMats } = await import(root + '/save.js');
const { ENGRAVINGS } = await import(root + '/data/engravings.js');
const { SLOTS } = await import(root + '/sim/build.js');
const { ITEMS } = await import(root + '/data/items.js');
const C = await import(root + '/data/climb.js');
const { TOWER_WEAPONS } = await import(root + '/data/weapons.js');
const { weaponStat } = await import(root + '/data/statscale.js');
// WT=auto: 그 층보다 한 단계 아래 탑 무기를 든다 · WT=숫자: 그 단계 무기 고정 (클래스 시작 무기와 같은 계열 중 가장 좋은 것)
const WT = process.env.WT;

const { CLEAR_PLAN } = await import(root + '/data/clearplan.js'); if (process.env.HPK) Object.assign((await import(root + '/data/bosshp.js')).BOSS_HP_K, JSON.parse(process.env.HPK));
const args = process.argv.slice(2);
const clsArg = args[0] || 'greatsword', lvArg = args[1] && args[1] !== 'auto' ? +args[1] : null, RUNS = +(args[2] || 3), TOP = +(args[3] || 100), START_F = +(args[4] || 1);
const QUIET = process.env.QUIET;
if (process.env.RBAL) { const S = await import(root + '/data/skills.js'); S.RACE_BAL_PVE[CLASSES[clsArg]?.race || clsArg] = +process.env.RBAL; } // 종족 보정을 바꿔 보기 (RACE_BAL_PVE 맞추기용)

function towerWeaponFor(cid, f) {
  if (!WT) return null;
  const tier = WT === 'auto' ? Math.max(1, Math.ceil(f / 10) - 1) : +WT;
  const base = ITEMS[CLASSES[cid].weapons[1] || CLASSES[cid].weapons[0]];
  const cat = base.weapon.cat || base.cat, kind = base.weapon.kind, dmg = base.weapon.dmg;
  const list = Object.keys(TOWER_WEAPONS).filter((id) => TOWER_WEAPONS[id].t === tier).map((id) => ITEMS[id]);
  const pick = list.filter((it) => it.cat === cat).sort((a, b) => b.rarity - a.rarity)[0] || list.filter((it) => it.weapon.kind === kind && it.weapon.dmg === dmg).sort((a, b) => b.rarity - a.rarity)[0];
  return pick ? Object.keys(ITEMS).find((k) => ITEMS[k] === pick) : null;
}
function loadout(cid, level, f = 1) {
  const RACE_MODE = !CLASSES[cid]; // 종족 이름이면: 클래스가 없다 — 그 종족 각인 전체에서 섞어 끼운다 (무기는 첫 갈래의 것)
  const race = RACE_MODE ? cid : CLASSES[cid].race; if (RACE_MODE) cid = RACE_CLASSES(race)[0];
  const c = CLASSES[cid], R = race;
  const pool = RACE_MODE ? RACE_CLASSES(race).flatMap((k) => CLASSES[k].skills) : c.skills;
  const tw = towerWeaponFor(cid, f);
  // 주력 스탯 둘에 반씩 (무기 계열에 맞춰)
  const wpn = ITEMS[tw || c.weapons[1] || c.weapons[0]];
  const main = wpn.weapon.dmg === 'mag' ? 'mag' : wpn.weapon.scale === 'agi' ? 'agi' : 'str';
  const pts = (process.env.PLAN ? 2 : 1) * (level - 1); // PLAN: 실제로 받는 점수 그대로 (레벨마다 2점 · 예전엔 절반만 찍고 쟀다 2026-12-23)
  // 공격 스탯 60% · 체력 40% (무기가 따라가는 스탯이 공격 스탯과 다르면 공격 35% · 무기 스탯 25%)
  const ws = weaponStat(wpn), alloc = { vit: Math.floor(pts * 0.4) };
  if (ws === main || ws === 'vit') alloc[main] = Math.ceil(pts * 0.6); else { alloc[main] = Math.ceil(pts * 0.35); alloc[ws] = (alloc[ws] || 0) + Math.floor(pts * 0.25); }
  // 클래스가 없다: 그 갈래 스킬의 각인을 레벨에 맞게 Q · E · R · F에 (궁극 · 마무리 먼저) · 다섯째 칸에 갈래 특성 각인
  const DMG = new Set(['공격', '마무리', '궁극', '연타', '이동', '소환']); // 사람처럼: 때리는 스킬부터 끼운다 (궁극 · 마무리 먼저)
  const sks = pool.filter((id) => (SKILLS[id].unlock || 1) <= level).sort((a, b) => (DMG.has(SKILLS[b].role) - DMG.has(SKILLS[a].role)) || (!!SKILLS[b].ult - !!SKILLS[a].ult) || ((SKILLS[b].role === '마무리') - (SKILLS[a].role === '마무리')) || ((SKILLS[b].unlock || 1) - (SKILLS[a].unlock || 1)));
  // 2026-12-14: 종족이면 여정으로 실제로 받는 각인만 (첫 핵 · 10/20/30층 주인 · 레벨 20 궁극) — 모든 각인을 끼우면 봇이 너무 세다
  let engs = sks.map(classEngravingFor).filter(Boolean).slice(0, 4);
  if (RACE_MODE && !process.env.ALL_ENG) { const fs = { race: R, classEng: {}, owned: {}, coreBag: {} }, got = [grantRaceMats(fs, 1)]; fs.raceMatsN = 0; if (f > 10) got.push(grantRaceMats(fs, 1)); if (f > 20) got.push(grantRaceMats(fs, 1)); if (level >= 20) got.push(grantRaceMats(fs, 'ult')); if (f > 30) got.push(grantRaceMats(fs, 1)); engs = got.filter(Boolean).slice(-4); }
  const plan = process.env.PLAN && CLEAR_PLAN[f]; let coreLv = {}; // PLAN=1: 그 층을 깰 만한 차림 (data/clearplan.js) — 여정 핵에 떨어진 핵을 보태고 · 무기 희귀도 · 핵 단계를 맞춘다
  if (plan) { const ld = (l) => l.reduce((a, e) => a + (ENGRAVINGS[e].load || 0), 0); for (const e of sks.map(classEngravingFor).filter(Boolean)) if (engs.length < plan.cores && !engs.includes(e) && ENGRAVINGS[e].grade <= plan.grade && ld([...engs, e]) <= 25) engs.push(e); while (ld(engs) > 25) engs.shift(); }
  const trait = pool.map(classEngravingFor).find((e) => ENGRAVINGS[e]?.effects?.some((x) => x.type === 'flag' && /갈래 특성/.test(x.text || '')));
  const engravings = Object.fromEntries(engs.map((e, i) => [SLOTS[i], e])); if (trait && !engs.includes(trait) && (!plan || engs.reduce((a, e) => a + ENGRAVINGS[e].load, ENGRAVINGS[trait].load) <= 25)) engravings[SLOTS[4]] = trait;
  if (plan) { for (const e of engs) coreLv[e] = plan.coreLv; const M = [1, 1.5, 2, 3][plan.rar], w0 = c.weapons[1] || c.weapons[0], same = (k, m) => k !== 'bloodEater' && ITEMS[k].weapon?.mul === m && ITEMS[k].weapon.cat === ITEMS[w0].weapon.cat && ITEMS[k].weapon.dmg === ITEMS[w0].weapon.dmg && ITEMS[k].weapon.kind === ITEMS[w0].weapon.kind && (ITEMS[k].weapon.scale || '') === (ITEMS[w0].weapon.scale || ''),
      id = c.weapons.find((x) => ITEMS[x].weapon.mul === M) || [3, 2, 1.5, 1].filter((m) => m <= M).map((m) => Object.keys(ITEMS).find((k) => same(k, m))).find(Boolean) /* 같은 갈래에서만 고른다 — 갈래가 다르면 스킬이 안 나간다 */; if (process.env.SHOW) console.error(f, R, id || w0 + '?', engs.map((e) => ENGRAVINGS[e].name + ENGRAVINGS[e].grade).join(' · '));
    return { race: R, cls: cid, level, allSkills: false, alloc, engravings, coreLv, spirit: null, gear: { weapon: id || w0, off: c.off }, skills: null }; }
  return { race: R, cls: cid, level, allSkills: false, alloc, engravings, spirit: { id: 'fire2', star: 1 }, gear: { weapon: tw || c.weapons[1] || c.weapons[0], off: c.off }, skills: null };
}

function makeWorld(run, lo) {
  const f = run.f, act = C.actOf(f), z = ALL_ZONES.find((x) => x.id === act.zone);
  const fk = C.floorKind(f);
  const seed = (run.seed + f * 7919) >>> 0;
  const b = computeBuild({ ...lo, extraEffects: C.runEffects(run) });
  const w = new World({ build: b, mode: 'field', zone: z, zoneId: z.id, seed, map: buildClimbFloor(z, seed, f, fk), tower: { f }, climb: { run, f, kind: fk } });
  w.player.hp = Math.max(1, (run.hpFrac ?? 1) * w.d.maxHp);
  if (run.res != null) w.player.res = run.res;
  return w;
}

// 봇: 가장 가까운 적에게 다가가 때리고, 스킬을 돌리고, 예고가 보이면 구른다
function botInput(w, st) {
  const p = w.player, inp = { moveX: 0, moveY: 0, aimX: p.x + 1, aimY: p.y, attack: false, autoAim: true };
  let tgt = null, bd = 1e9;
  for (const e of w.enemies) { if (e.dead || e.hidden) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; tgt = e; } }
  for (const ev of w.events) if (ev.t === 'telegraphCircle' || ev.t === 'lineTele' || ev.t === 'windup') st.danger.push({ ...ev, t0: w.t });
  st.danger = st.danger.filter((d) => w.t - d.t0 < (d.dur || 0.5));
  if (!tgt) return inp;
  const melee = w.b.weapon.kind === 'melee', want = melee ? (w.b.weapon.range || 30) * 0.7 : 110;
  const dx = tgt.x - p.x, dy = tgt.y - p.y, l = Math.hypot(dx, dy) || 1;
  inp.aimX = tgt.x; inp.aimY = tgt.y;
  if (l > want) { inp.moveX = dx / l; inp.moveY = dy / l; } else if (!melee && l < want * 0.6) { inp.moveX = -dx / l; inp.moveY = -dy / l; }
  else { inp.moveX = -dy / l * 0.4; inp.moveY = dx / l * 0.4; }
  inp.attack = l < (melee ? want * 1.6 : 220);
  // 위험 피하기 (보통 사람 수준: 0.25초 늦게 알아채고, 둘에 하나는 제때 구른다)
  // 예고 원 → 밖으로 · 예고선 → 옆으로 · 바로 앞의 예비 동작 → 뒤로. 늦었으면 대시 (무적)
  const REACT = st.react ?? 0.25, sp = w.d.moveSpeed || 80;
  let ex = 0, ey = 0, urgent = false;
  for (const d of st.danger) {
    const age = w.t - d.t0, left = (d.dur || 0.45) - age;
    if (age < REACT || left < 0) continue;
    if (d.t === 'telegraphCircle') {
      const cx = d.follow === 'p' ? d.x : d.x, cy = d.y, ddx = p.x - cx, ddy = p.y - cy, dl = Math.hypot(ddx, ddy) || 1, out = (d.r || 30) + 8 - dl;
      if (d.follow === 'p') { if (left < 0.2) urgent = true; ex += ddx / dl; ey += ddy / dl; continue; } // 따라오는 표식: 끝날 때 구른다
      if (out > 0) { ex += ddx / dl * 2; ey += ddy / dl * 2; if (out / sp > left - 0.05) urgent = true; }
    } else if (d.t === 'lineTele') {
      const vx = d.x2 - d.x1, vy = d.y2 - d.y1, L2 = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((p.x - d.x1) * vx + (p.y - d.y1) * vy) / L2));
      const qx = d.x1 + vx * k, qy = d.y1 + vy * k, ddx = p.x - qx, ddy = p.y - qy, dl = Math.hypot(ddx, ddy), half = (d.w || 6) / 2 + 10;
      if (dl < half) { const nx = dl > 0.5 ? ddx / dl : -vy / Math.sqrt(L2), ny = dl > 0.5 ? ddy / dl : vx / Math.sqrt(L2); ex += nx * 2; ey += ny * 2; if ((half - dl) / sp > left - 0.05) urgent = true; }
    } else if (d.t === 'windup') {
      const e = w.enemies.find((o) => o.id === d.id); if (!e || e.dead) continue;
      const ddx = p.x - e.x, ddy = p.y - e.y, dl = Math.hypot(ddx, ddy) || 1;
      if (dl < e.r + 30) { ex += ddx / dl; ey += ddy / dl; if (left < 0.15) urgent = true; }
    }
  }
  if (ex || ey) { const el = Math.hypot(ex, ey) || 1; inp.moveX = ex / el; inp.moveY = ey / el; if (urgent && (st.dodgeOk ?? 0.6) > Math.random()) inp.dash = true; }
  if ((st.skillT -= 1 / 60) <= 0) { st.skillT = 0.4; const k = 1 + (st.si++ % 4); inp['s' + k] = true; inp['h' + k] = true; inp.wskill = st.si % 3 === 0; }
  return inp;
}

// HITS=1: 몇 대 때려야 이기나(보스 체력 ÷ 한 대 평균 · 지속 피해 빼고) · 몇 대 맞으면 쓰러지나 (HITS=basic: 스킬 없이 평타만) — tools/bosshp.mjs hits
function hitWatch(w, inp) {
  const BASIC = process.env.HITS === 'basic';
  if (BASIC) for (const k of ['s1', 's2', 's3', 's4', 'h1', 'h2', 'h3', 'h4', 'wskill']) inp[k] = false;
  if (!w._h) { w._h = { hit: [], cur: 0, got: [], max: 0 }; const o = w.damageEnemy.bind(w); w.damageEnemy = (e, am, ty, op = {}) => { const h0 = e.hp, r = o(e, am, ty, op), d = h0 - Math.max(0, e.hp); if ((e.def.boss || e.isHalf) && op.src !== 'dot' && !op.fromDot && !op.linked && (!BASIC || op.src === 'attack') && d > 0) w._h.cur += d; return r; }; }
  const b = w.climb.boss, h0 = w.player.hp; if (b) w._h.max = Math.max(w._h.max, b.barMax || b.maxHp);
  w._h.cur = 0; w.step(inp); if (w._h.cur > 0) w._h.hit.push(w._h.cur);
  const l = (h0 - w.player.hp) / w.d.maxHp * 100; if (l >= 2) w._h.got.push(l);
}

function simRun(cid, seed) {
  const run = C.newRun({ seed, startF: START_F });
  const log = [];
  let w = null;
  while (run.f < TOP) {
    run.f++;
    const lv = lvArg || (process.env.PLAN && CLEAR_PLAN[run.f]?.lv) || C.recLevel(run.f);
    const lo = loadout(cid, lv, run.f);
    w = makeWorld(run, lo);
    const st = { danger: [], skillT: 0, si: 0, skill: 0.7 };
    let frames = 0, next = null;
    const T0 = w.t;
    while (frames < 60 * 240 && w.state === 'play' && !next) {
      const inp = w.climb.phase === 'fight' ? botInput(w, st) : { moveX: 0, moveY: 0, aimX: w.player.x, aimY: w.player.y };
      w.events.length = 0;
      if (process.env.GOD) { w.player.hp = w.d.maxHp; w.player.buffs.skyWalk = { t: 9, max: 9, mods: {} }; } // 죽지 않고 시간만 잰다 (tools/bossfight/hp.mjs)
      if (process.env.HITS) hitWatch(w, inp, run.f, lo); else w.step(inp);
      frames++;
      for (const s of w.signals.splice(0)) {
        if (s.t === 'climbDoor') next = s.next;
        else if (s.t === 'climbTop') next = 'top';
      }
      if (w.climb.topT > 0) next = 'top'; // 꼭대기의 마지막 장면은 싸움 시간에 넣지 않는다
      { const fk = w.objects.find((o) => o.cgFake && w.t - (o.born || 0) > 2); if (fk) w.interact(fk); } // 45층: 가짜 문을 열어야 다시 일어난다
      if (w.climb.phase !== 'fight' && w.climb.doorsOpen && !next) { const d = w.objects.find((o) => o.kind === 'climbDoor'); if (d) w.interact(d); }
    }
    if (process.env.HITS) { const h = w._h, m = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN); console.log('@' + JSON.stringify({ f: run.f, r: cid, win: h.max / m(h.hit), die: 100 / m(h.got), got: h.got.length, sec: w.t - T0 })); }
    const took = (w.t - T0), hurt = w.tower.hurt, maxHp = w.d.maxHp;
    log.push({ f: run.f, kind: w.climb.kind, took: Math.round(took), hurtPct: Math.round((hurt / maxHp) * 100), hpLeft: Math.round((w.player.hp / maxHp) * 100), dead: w.state !== 'play', lv, timeout: frames >= 60 * 240 });
    if (w.state !== 'play' || !next || frames >= 60 * 240) break;
    run.hpFrac = Math.max(0.05, w.player.hp / w.d.maxHp); run.res = w.player.res;
    if (next === 'top') break;
  }
  const last = log[log.length - 1];
  return { reached: !last ? 0 : last.dead || last.timeout ? last.f - 1 : last.f, log, run };
}

const results = [];
for (let i = 0; i < RUNS; i++) {
  const r = simRun(clsArg, 1000 + i * 77);
  results.push(r);
  if (!QUIET) {
    console.log(`\n# ${clsArg} 등반 ${i + 1}: ${START_F}층부터 ${r.reached}층까지`);
    for (const x of r.log) if (process.env.ALL || x.f % 5 === 0 || x.dead || x.timeout || x.f <= 3) console.log(`  ${String(x.f).padStart(2)}층 ${x.kind.padEnd(8)} Lv${String(x.lv).padStart(2)} ${String(x.took).padStart(4)}초 · 받은 피해 ${String(x.hurtPct).padStart(4)}% · 남은 체력 ${x.hpLeft}%${x.dead ? ' · 쓰러짐' : ''}${x.timeout ? ' · 시간 초과' : ''}`);
  }
}
const avg = results.reduce((a, r) => a + r.reached, 0) / results.length;
console.log(`\n${clsArg} · 레벨 ${lvArg || '권장'} · ${START_F}층부터 · 평균 ${avg.toFixed(1)}층 (${results.map((r) => r.reached).join(', ')})`);

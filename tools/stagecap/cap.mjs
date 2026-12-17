// 스킬 핵 단계 찍기 (체험실 · 서버 node server.js 가 5180 에 떠 있어야 한다)
// 쓰는 법: cd <빈 폴더> && ST=2,3,4,5 node <저장소>/tools/stagecap/cap.mjs c 200,600,1200 bloodSpin,leap
//   → 지금 폴더에 c_<스킬>_<단계>_<ms>.png · 합치기는 python3 <저장소>/tools/stagecap/comb.py <스킬> 2,3,4,5 200,600,1200
//   WALK=1 이면 쓰고 0.7초 뒤 앞 적 하나가 내가 섰던 자리로 (덫) · HURT=1 이면 찍는 동안 적이 나를 때린다 (막기 · 받아치기 · 맞으면 깨어나는 단계) · CLIP='{"x":380,"y":180,"width":680,"height":320}' 로 찍을 곳을 바꾼다 · 콘솔 오류는 ERR / CON 으로 찍힌다
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const JS = new URL('../../public/js/', import.meta.url).href;
const { SKILLS, engravingSkillFor, kindOf } = await import(JS + 'data/skills.js');
const { ENGRAVINGS } = await import(JS + 'data/engravings.js');
const [out, times, list] = process.argv.slice(2);
const CLIP = process.env.CLIP ? JSON.parse(process.env.CLIP) : { x: 560, y: 220, width: 480, height: 260 };
const T = times.split(',').map(Number);
const RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'];
const WPN = { spell: 'apprenticeStaff', shoot: 'huntBow', throw: 'handAxe', shield: 'towerShield' };
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 400)); });
await pg.goto('http://localhost:' + (process.env.PORT || 5180) + '/lab.html?lab&debug'); await pg.waitForFunction(() => window.__lab && window.__game, null, { timeout: 60000 }); await pg.waitForTimeout(1200);
await pg.addStyleTag({ content: '#lab{display:none!important}' });
if (process.env.HURT) await pg.evaluate(() => { window.__capHurt = true; });
if (process.env.WALK) await pg.evaluate(() => { window.__capWalk = true; }); // WALK=1: 쓰고 0.7초 뒤 앞 적 하나를 내가 섰던 자리로 옮긴다 (덫 단계) // HURT=1: 찍는 동안 적이 나를 때린다 (막기 · 받아치기 단계)
for (const sk of list.split(',')) {
  let eid = null, race = null;
  for (const r of [SKILLS[sk].race, ...RACES]) { if (!r) continue; for (const id in ENGRAVINGS) if (engravingSkillFor(id, r) === sk) { eid = id; race = r; break; } if (eid) break; }
  if (!RACES.includes(race)) race = 'wizard';
  const weapon = WPN[kindOf(SKILLS[sk])] || 'spear';
  await pg.evaluate(([race, weapon, eid]) => window.__lab.build({ race, level: 40, weapon, coreLv: 1, slots: { head: eid } }), [race, weapon, eid]);
  await pg.evaluate(() => window.__lab.practice()); await pg.waitForTimeout(3500);
  for (const st of (process.env.ST || '5').split(',').map(Number)) {
    await pg.evaluate(([eid, st]) => { const w = window.__game.world, p = w.player; w.b.lo.coreLv = { ...(w.b.lo.coreLv || {}), [eid]: st }; if (!w._capX) { w._capX = p.x + 160; w._capY = p.y; } p.x = w._capX; p.y = w._capY; p.cds = {}; p.hp = w.d.maxHp; w.enemies.length = 0; w.projs.length = 0; w.allies = w.allies.filter((a) => a.kind === 'merc'); w.cpZones = []; w.stgZones = []; w.zones = []; p.buffs = {};
      for (const [dx, dy] of [[100, 0], [125, -28], [125, 28], [150, 0], [180, -10]]) { const e = w.makeEnemy('goblin', p.x + dx, p.y + dy, { noAffix: true }); e.hp = e.maxHp = 1e7; e.state = 'idle'; e.speed = 0; e.atkCd = 99; w.enemies.push(e); } p.face = 1; if (!w._noNum) { w._noNum = true; const o = w.emit.bind(w); w.emit = (ev) => { if (ev.t === 'dmg' || ev.t === 'text') return; return o(ev); }; } }, [eid, st]);
    await pg.waitForTimeout(250);
    await pg.evaluate(() => { let n = 0; window.__bot = (inp, w) => { const p = w.player; p.res = 999; inp.aimX = p.x + 125; inp.aimY = p.y; inp.mx = 765; inp.my = 360; if (n++ < 3 || (n < 50 && !p.armed && !p.cds[Object.keys(p.cds)[0]] && n % 8 === 0)) inp.s1 = true; if (p.armed) inp.attack = n % 2 === 0; if (window.__capWalk && n === 40) { const e = w.enemies.find((q) => !q.dead); if (e) { e.x = w._capX; e.y = w._capY + 2; } } if (window.__capHurt && n > 20 && n % 18 === 0) { const e = w.enemies.find((q) => !q.dead); if (e) w.hurtPlayer(8, 'phys', e, { fromX: p.x + 30, fromY: p.y }); } }; });
    let last = 0;
    for (const t of T) { await pg.waitForTimeout(t - last); last = t; await pg.screenshot({ path: `c_${sk}_${st}_${t}.png`, clip: CLIP }); }
    await pg.evaluate(() => { window.__bot = null; });
    await pg.waitForTimeout(Math.max(0, 2600 - last));
  }
  console.log('done', sk);
}
await b.close();

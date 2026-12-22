// 보스 기술 찍기 (체험실 · node server.js 가 5180 에 떠 있어야 한다)
// 쓰는 법: node tools/bosscap.mjs <층> <기술,기술,...> [ms,ms,...] [단계] → art/preview/cap/<층>_<기술>_<ms>.png
//   기술마다 보스를 멈춰 두고 그 기술만 쓰게 한다 · 나는 보스 앞 (거리 DIST, 기본 90) · 무적
import { createRequire } from 'module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const [f, list, times = '300,700,1200', ph = '0'] = process.argv.slice(2);
const T = times.split(',').map(Number), DIST = +(process.env.DIST || 90), OUT = 'art/preview/cap';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 400)); });
await pg.goto('http://localhost:5180/lab.html?lab&debug'); await pg.waitForFunction(() => window.__lab && window.__game, null, { timeout: 60000 }); await pg.waitForTimeout(1000);
await pg.addStyleTag({ content: '#lab{display:none!important}' });
await pg.evaluate(() => window.__lab.build({ race: 'orc', level: 45, weapon: 'spear' }));
await pg.evaluate((f) => window.__lab.tower(+f), f); await pg.waitForTimeout(4500);
for (const k of list.split(',')) {
  const ok = await pg.evaluate(([k, ph, DIST]) => {
    const w = window.__game.world, p = w.player, e = w.enemies.find((z) => z.def?.ownKit && !z.dead); if (!e) return 'no boss';
    e.introT = 0; e.mv = null; e.windT = 0; e.bphase = +ph; e.cgRisen = +ph >= 2; w.k2Objs = []; w.projs.length = 0; p.hp = w.d.maxHp; p.ccT = 0;
    for (const m of w.enemies) if (m !== e && !m.dead && !m.def?.dummy && m.summoner !== e.id) m.dead = true;
    p.x = e.x - DIST; p.y = e.y + 4; w._capBoss = e.id; w._capK = k;
    if (!w._capHooked) { w._capHooked = true; const oh = w.hurtPlayer.bind(w); w.hurtPlayer = (...a) => { const r = oh(...a); w.player.hp = w.d.maxHp; return r; }; }
    const kit = e.def.ownKit, K = e[kit + 'K'] || w[kit + 'Timers'](e); for (const c in K.cd) K.cd[c] = 99; e.mvCd = 99;
    if (k === 'eat') { const m = w.k2Summon(e, 'ghoul', e.x + 60, e.y + 10); m.speed = 0; }
    return w.k2Start(e, p, kit, k) ? 'ok' : 'start false';
  }, [k, ph, DIST]);
  if (ok !== 'ok') { console.log(k, ok); continue; }
  let last = 0;
  for (const t of T) { await pg.waitForTimeout(t - last); last = t;
    const c = await pg.evaluate(() => { const w = window.__game.world, R = window.__game.renderer, e = w.enemies.find((z) => z.id === w._capBoss) || w.player, p = w.player; const s = R.toScreen ? R.toScreen((e.x + p.x) / 2, (e.y + p.y) / 2) : null; return s; });
    await pg.screenshot({ path: `${OUT}/${f}_${k}_${t}.png`, clip: { x: 340, y: 130, width: 600, height: 400 } }); }
  await pg.waitForTimeout(800);
  console.log('done', k);
}
await b.close();

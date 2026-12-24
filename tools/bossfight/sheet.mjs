// 보스 하나의 모든 기술을 한 장에: 기술마다 다섯 장면 (node tools/bossfight/sheet.mjs <층> <그림.png> [단계] [기술,…] [시각,…])
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [,, f, out, ph = '2', only = '', times = '0.35,0.7,1.05,1.5,2.1'] = process.argv, T = times.split(',').map(Number);
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 960, height: 540 } }); pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => m.type() === 'error' && !/404|Failed to load/.test(m.text()) && console.log('C', m.text().slice(0, 200)));
await pg.goto(`http://localhost:${process.env.PORT || 5290}/lab.html?lab&debug`); await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(500);
await pg.evaluate((f) => { window.__lab.build({ race: 'orc', level: 90, weapon: 'spear', coreLv: 1, slots: {} }); document.getElementById('lab').style.display = 'none'; window.__lab.tower(+f); }, f); await pg.waitForFunction(() => window.__game.world?.climb?.boss, null, { timeout: 40000 });
const R = await pg.evaluate(async ({ only, T, ph }) => {
  const G = window.__game, w = G.world, e = w.climb.boss, n = e.def.ownKit, p = w.player, KS = only ? only.split(',') : Object.keys((await import('/js/data/art.js')).MONSTER_ART[e.defId]?.as || {}).filter((k) => !/dazed|stuck|flip|shell/.test(k)); w[n + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0]; p.buffs.skyWalk = { t: 1e9, max: 1e9, mods: {} };
  await new Promise((r) => setTimeout(r, 3400)); const X = e.x, Y = e.y, out = [], raf = () => new Promise((r) => requestAnimationFrame(r)), keep = () => { p.hp = w.d.maxHp; p.ccT = 0; e.hp = e.maxHp = 1e9; e.bphase = +ph; };
  for (const k of KS) { keep(); e.mv = null; e.windT = 0; e.state = 'chase'; e.kGone = false; e.x = X; e.y = Y; w.k2Objs = []; w.projs && (w.projs.length = 0); for (const m of w.enemies) if (m !== e) m.dead = true; G.renderer && (G.renderer.kfx = null); let q = null; for (let j = 0; j < 30 && !q; j++) { const a = j * 0.5 + 0.2, x = X + Math.cos(a) * 75, y = Y + Math.sin(a) * 52; if (!w.blocked(x, y, 8)) q = { x, y }; } if (q) { p.x = q.x; p.y = q.y; } for (let i = 0; i < 25; i++) await raf(); w[n + 'Timers']?.(e); let ok = false; try { ok = w[n + 'Start'](e, p, k); } catch {} const t0 = w.t, S = [];
    for (const t of T) { while (w.t - t0 < t) { keep(); await raf(); } const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], d = document.createElement('canvas'); d.width = 400; d.height = 260; d.getContext('2d').drawImage(c, c.width * 0.17, c.height * 0.12, c.width * 0.66, c.height * 0.76, 0, 0, 400, 260); S.push(d.toDataURL('image/png')); } out.push([k, String(ok), S]); }
  return out;
}, { only, T, ph });
await b.close(); R.forEach(([k, ok, S], i) => S.forEach((u, j) => writeFileSync(`${out}.${i}.${j}.png`, Buffer.from(u.split(',')[1], 'base64'))));
execSync(`python3 -c "
from PIL import Image,ImageDraw
import os
N='${R.map((r) => r[0] + (r[1] === 'false' ? '(x)' : '')).join(',')}'.split(','); o=Image.new('RGB',(400*${T.length},260*len(N))); D=ImageDraw.Draw(o)
for i,n in enumerate(N):
  for j in range(${T.length}): f='${out}.%d.%d.png'%(i,j); o.paste(Image.open(f).convert('RGB'),(400*j,260*i)); os.remove(f)
  D.rectangle((0,260*i,90,260*i+14),fill=(0,0,0)); D.text((3,260*i+2),n,fill=(255,255,0))
o.save('${out}')"`);

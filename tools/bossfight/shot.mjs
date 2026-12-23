// 보스 기술 하나를 체험실에서 장면마다 찍는다 (PORT=5290 서버) — node tools/bossfight/shot.mjs <층> <기술> <시각,시각,…(초)> <나온 파일.png> [거리] [단계 0~2]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [f, k, ts, out, D = 90, ph = 0] = process.argv.slice(2), T = ts.split(',').map(Number), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 960, height: 540 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => m.type() === 'error' && console.log('C', m.text().slice(0, 300)));
await pg.goto(`http://localhost:${process.env.PORT || 5290}/lab.html?lab&debug`); await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(500);
await pg.evaluate((f) => { window.__lab.build({ race: 'orc', level: 90, weapon: 'spear', coreLv: 1, slots: {} }); document.getElementById('lab').style.display = 'none'; window.__lab.tower(+f); }, f); await pg.waitForFunction(() => window.__game.world?.climb?.boss, null, { timeout: 15000 }); await pg.waitForTimeout(300);
const imgs = await pg.evaluate(async ({ k, T, D, ph }) => {
  const G = window.__game, w = G.world, e = w.climb.boss, n = e.def.ownKit, p = w.player; w[n + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0];
  p.buffs.skyWalk = { t: 1e9, max: 1e9, mods: {} }; e.mv = null; e.windT = 0; e.state = 'chase'; e.hp = e.maxHp = 1e9; w.bossIntro = null;
  let q = null; for (let j = 0; j < 30 && !q; j++) { const a = j * 0.5 + 0.2, x = e.x + Math.cos(a) * D, y = e.y + Math.sin(a) * D * 0.7; if (!w.blocked(x, y, 8)) q = { x, y }; } if (q) { p.x = q.x; p.y = q.y; }
  await new Promise((r) => setTimeout(r, 3300)); if (+ph) e.bphase = +ph; w[n + 'Timers']?.(e); const ok = w[n + 'Start'](e, p, k), t0 = w.t, out = [String(ok)];
  for (const t of T) { while (w.t - t0 < t) { p.hp = w.d.maxHp; p.ccT = 0; await new Promise((r) => requestAnimationFrame(r)); } const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; out.push(c.toDataURL('image/png')); }
  return out;
}, { k, T, D: +D, ph });
console.log(imgs[0]); const { writeFileSync } = await import('node:fs'); imgs.slice(1).forEach((u, i) => writeFileSync(`${out}.${i}.png`, Buffer.from(u.split(',')[1], 'base64')));
execSync(`python3 -c "
from PIL import Image
I=[Image.open('${out}.%d.png'%i).convert('RGB') for i in range(${T.length})]; w,h=I[0].size; c=3; o=Image.new('RGB',(w*c,h*(-(-len(I)//c)))); [o.paste(q,((i%c)*w,(i//c)*h)) for i,q in enumerate(I)]; o.save('${out}'); print(o.size)
import os; [os.remove('${out}.%d.png'%i) for i in range(len(I))]"`, { stdio: 'inherit' });
await b.close();

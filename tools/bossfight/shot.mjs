// 보스 기술 하나를 체험실에서 장면마다 찍는다 (PORT=5290 서버) — node tools/bossfight/shot.mjs <층> <기술> <시각,시각,…(초)> <나온 파일.png> [거리] [단계 0~2]
//   기술을 이어 부르기: oil@0+punch@1.2+lasers@2 (@ 뒤는 부르는 때) · 가운데만 크게: CROP=1 · 내가 걷는 쪽: WALK=0.5,-1 · 몇 초부터 마구 치기: TAP=1.5 · 부하를 모두 쓰러뜨리는 때: KILL=1.9 · 내가 서는 쪽: ANG=1.57(아래)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [f, k, ts, out, D = 90, ph = 0] = process.argv.slice(2), T = ts.split(',').map(Number), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 960, height: 540 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => m.type() === 'error' && console.log('C', m.text().slice(0, 300)));
await pg.goto(`http://localhost:${process.env.PORT || 5290}/lab.html?lab&debug`); await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(500);
await pg.evaluate((f) => { window.__lab.build({ race: 'orc', level: 90, weapon: 'spear', coreLv: 1, slots: {} }); document.getElementById('lab').style.display = 'none'; window.__lab.tower(+f); }, f); await pg.waitForFunction(() => window.__game.world?.climb?.boss, null, { timeout: 40000 }); await pg.waitForTimeout(300);
const imgs = await pg.evaluate(async ({ k, T, D, ph, WALK, TAP, KILL, ANG }) => {
  const G = window.__game, w = G.world; let e = w.climb.boss; const n = e.def.ownKit, p = w.player; w[n + 'Pick'] = () => false; w.bossBackOff = () => false; w.chiefWalk = () => [0, 0];
  p.buffs.skyWalk = { t: 1e9, max: 1e9, mods: {} }; e.mv = null; e.windT = 0; e.state = 'chase'; e.hp = e.maxHp = 1e9; w.bossIntro = null;
  let q = null; for (let j = 0; j < 30 && !q; j++) { const a = j * 0.5 + ANG, x = e.x + Math.cos(a) * D, y = e.y + Math.sin(a) * D * 0.7; if (!w.blocked(x, y, 8)) q = { x, y }; } if (q) { p.x = q.x; p.y = q.y; }
  await new Promise((r) => setTimeout(r, 3300)); if (+ph) e.bphase = +ph; w[n + 'Timers']?.(e); if (e.dead) { e = w.climb.boss; for (const h of w.enemies) { h.invulnT = 0; h.mvCd = 9; w[n + 'Timers']?.(h); } } /* 3단계에 갈라진 슬라임 왕 */ const Q = k.split('+').map((q) => { const [a, b] = q.split('@'); return { k: a, at: +(b || 0) }; }), t0 = w.t, out = [], go = () => { while (Q.length && w.t - t0 >= Q[0].at) { const q = Q.shift(); if (e.mv) { e.mv.end?.(); e.mv = null; e.windT = 0; } out[0] = (out[0] || '') + q.k + ':' + w[n + 'Start'](e, p, q.k) + ' '; } }; go(); if (WALK) window.__bot = (inp) => { inp.moveX = WALK[0]; inp.moveY = WALK[1]; }; if (TAP) window.__bot = (inp) => { inp.attack = w.t - t0 > TAP && Math.floor(w.t * 14) % 2 === 0; };
  let killed = !KILL; for (const t of T) { while (w.t - t0 < t) { go(); if (!killed && w.t - t0 >= KILL) { killed = true; for (const m of w.enemies) if (m.summoner === e.id && !m.dead) { m.hp = 0; w.killEnemy(m); } } p.hp = w.d.maxHp; p.ccT = 0; await new Promise((r) => requestAnimationFrame(r)); } const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; out.push(c.toDataURL('image/png')); }
  return out;
}, { k, T, D: +D, ph, WALK: process.env.WALK ? process.env.WALK.split(',').map(Number) : null, TAP: +process.env.TAP || 0, KILL: +process.env.KILL || 0, ANG: +(process.env.ANG ?? 0.2) });
console.log(imgs[0]); const { writeFileSync } = await import('node:fs'); imgs.slice(1).forEach((u, i) => writeFileSync(`${out}.${i}.png`, Buffer.from(u.split(',')[1], 'base64')));
execSync(`python3 -c "
from PIL import Image
I=[Image.open('${out}.%d.png'%i).convert('RGB')${process.env.CROP ? '.crop((150,90,750,470))' : ''} for i in range(${T.length})]; w,h=I[0].size; c=${process.env.CROP ? 4 : 3}; o=Image.new('RGB',(w*c,h*(-(-len(I)//c)))); [o.paste(q,((i%c)*w,(i//c)*h)) for i,q in enumerate(I)]; o.save('${out}'); print(o.size)
import os; [os.remove('${out}.%d.png'%i) for i in range(len(I))]"`, { stdio: 'inherit' });
await b.close();

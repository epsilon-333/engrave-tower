// 출시 점검 2: 캔버스에 그린 글자(HUD · 이름표 · 알림 · 피해 숫자 빼고)끼리 겹치는지 장면마다 잰다 — node tools/release/hud.mjs <언어> <그림 폴더> [가로x세로]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [lang = 'ko', OUT, size = '1280x720', only] = process.argv.slice(2), [vw, vh] = size.split('x').map(Number);
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: vw, height: vh } }), errs = new Set(); let at = '';
pg.on('pageerror', (e) => errs.add(`${at} · ${e.message.slice(0, 200)}`)); pg.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load|ERR_/.test(m.text())) errs.add(`${at} · ${m.text().slice(0, 200)}`); });
await pg.addInitScript((l) => { localStorage.setItem('lang', l); localStorage.setItem('et-vol', '{"sfx":0,"music":0}'); }, lang);
await pg.goto(`http://localhost:${process.env.PORT || 5290}/lab.html?lab&debug&i18n`); await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(500);
await pg.addStyleTag({ content: '#lab{display:none!important}' });
await pg.evaluate(() => {
  const L = window.__lab; L.build({ race: 'elf', level: 60, weapon: 'huntingBow', coreLv: 3, slots: {} });
  const G = window.__game, R = G.renderer, o = Object.getPrototypeOf(R).text; window.__hits = new Map(); let fr = [], left = false;
  const T = window.__tr || ((s) => s), cv = document.createElement('canvas').getContext('2d');
  R.text = function (s, x, y, n, c, al = 'left', ol, bo) {
    o.call(this, s, x, y, n, c, al, ol, bo); if (s == null || s === '' || this.g.globalAlpha < 0.25) return;
    const t = T(String(s)); if (/^[-+]?[\d,.]+!?$/.test(t)) return; cv.font = `${bo ? 'bold ' : ''}${11 * n}px Galmuri11`; const m = this.g.getTransform(), w = cv.measureText(t).width, l = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
    fr.push([t, m.a * l + m.e, m.d * (y - 5 * n) + m.f, m.a * (l + w) + m.e, m.d * (y + 5 * n) + m.f, this.g.canvas.width]);
  };
  const tick = () => { for (let i = 0; i < fr.length; i++) { const a = fr[i]; if (a[5] === R.g.canvas.width && a[1] < -3 && a[3] > 10 && a[4] > 0 || a[3] > a[5] + 3 && a[1] < a[5] - 10) add('밖', a, a);
    for (let j = i + 1; j < fr.length; j++) { const c = fr[j]; if (a[0] === c[0] || a[5] !== c[5]) continue; const w = Math.min(a[3], c[3]) - Math.max(a[1], c[1]), h = Math.min(a[4], c[4]) - Math.max(a[2], c[2]); if (w > 3 && h > 3) add('겹침', a, c); } } fr = []; requestAnimationFrame(tick); };
  const add = (k, a, c) => { const id = `${k} · ${a[0].slice(0, 40)}${a === c ? '' : ' ✕ ' + c[0].slice(0, 40)}`; window.__hits.set(id, (window.__hits.get(id) || 0) + 1); }; tick();
});
const S = [['마을', 'L.home()'], ['집', "L.house('home')"], ['탑3', 'L.tower(3)'], ['탑14', 'L.tower(14)'], ['탑55', 'L.tower(55)'], ['탑72', 'L.tower(72)'], ['보스5', 'L.tower(5)'], ['보스20', 'L.tower(20)'], ['보스80', 'L.tower(80)'], ['보스100', 'L.tower(100)'], ['용병12', 'L.mercTower(12,4)'], ['용병30', 'L.mercTower(30,4)'], ['연습장', 'L.practice()'], ['스승', "L.trial('sword')"], ['던전', "L.dungeon((window.__dg||'forestCave'))"], ['지도', "L.home();setTimeout(()=>{window.__game.renderer.bigMap=true},300)"]];
let n = 0;
for (const [name, js] of S) { if (only && !new RegExp(only).test(name)) continue; at = name; const e = await pg.evaluate((js) => { const L = window.__lab; L.close(); window.__game.renderer.bigMap = false; window.__hits.clear(); try { eval(js); return ''; } catch (e) { return e.message; } }, js); if (e) console.log(name, '열기 실패', e);
  await pg.waitForTimeout(3400); if (OUT) await pg.screenshot({ path: `${OUT}/hud_${lang}_${name}.png` });
  const h = await pg.evaluate(() => [...window.__hits].sort((a, b) => b[1] - a[1]).filter((x) => x[1] > 4).slice(0, 14)); for (const [k, c] of h) { n++; console.log(`${lang} ${name} · ${k} · ${c}장면`); } }
for (const e of errs) console.log('오류', e); console.log(`${lang} ${size}: ${n}곳 · 오류 ${errs.size}`); await b.close();

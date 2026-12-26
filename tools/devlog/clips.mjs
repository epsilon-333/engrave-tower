// 개발 과정 영상 장면. 옛 버전 포트: 5301 = 1f541d7(10-17 첫날) · 5303 = 33a5e26(10-19 첫 섬) · 5306 = d2fa7a4^(가시 슬라임이 고블린으로 나오던 때)
// 스포 규칙: 지금 게임은 시작 마을 · 이끼 숲 · 탑 1~10층만. 15층 이후 보스와 구역은 이름도 그림도 넣지 않는다
import { CLIPS as T } from '../trailer/clips.mjs';
const click = (pg, re) => pg.evaluate((s) => [...document.querySelectorAll('button')].find((b) => b.offsetParent && new RegExp(s).test(b.textContent))?.click(), re);
const FL = T.st3, WK = T.village; // 틀만 빌린다: 층 · 걷기
const floor = (secs, arg, bot, more = {}) => ({ ...FL, slow: 1, secs, arg: { hpK: 1, ...arg }, bot: { skills: [9], every: 9999, noDash: 1, ...bot }, zoom: 5, warm: 0.6, hud: 'none', ...more });
const walk = (secs, arg, path, more = {}) => ({ ...WK, secs, arg, bot: { path }, hud: 'none', ...more });
const stage = (st) => ({ ...FL, slow: 4, secs: 9.8, zoom: 7, arg: { ...FL.arg, st, off2: 58 }, each2: `(t) => { for (const e of window.__game.world.enemies) { e.atkCd = 9; e.coreCd = 9; e.tele = null; e.state = 'idle'; } }` });
const ELF = T.st3.arg.e, ORC = T.rOrc.arg.e;
const day1 = async (pg, race) => { await click(pg, race); await pg.waitForTimeout(500); await click(pg, '시작'); await pg.waitForTimeout(700); };
const PX = [720, 315, 28], EYE = [[7, 10], [7, 11], [9, 10], [9, 11]]; // 편집기에서 버섯 그림의 자리와 칸 크기 · 눈 네 칸
const key = (pg, k, on) => pg.keyboard[on ? 'down' : 'up'](k);
export const CLIPS = {
  // 첫날
  d1pick: { port: 5301, page: '', secs: 4, warm: 0, css: 'body{zoom:.84}' },
  d1hall: { port: 5301, page: '', secs: 9, warm: 0.3, enter: (pg) => day1(pg, '오크'), tick: async (pg, f) => { const at = { 4: ['KeyS', 1], 50: ['KeyD', 1], 74: ['KeyS', 0], 100: ['KeyD', 0], 190: ['KeyA', 1], 215: ['KeyW', 1], 300: ['KeyA', 0], 345: ['KeyW', 0], 372: ['KeyD', 1], 480: ['KeyS', 1], 520: ['KeyD', 0] }[f]; if (at) await key(pg, ...at); } },
  d1fight: { port: 5301, page: '', secs: 7, warm: 0.5, enter: async (pg) => { await day1(pg, '오크');
    await pg.evaluate(() => { const w = __game.world, g = (w.objects || w.map.objects).find((o) => /gate/.test(JSON.stringify(o))); w.player.x = g.x; w.player.y = g.y + 14; }); await pg.waitForTimeout(300); await pg.keyboard.press('KeyE'); await pg.waitForTimeout(900); await click(pg, '들어|입장|출발|탐험'); await pg.waitForTimeout(900);
    await pg.evaluate(() => { const w = __game.world, p = w.player; const MW = (w.map.w || w.map.tw || w.tw) * 16, MH = (w.map.h || w.map.th || w.th) * 16, open = (x, y) => { let n = 0; for (let r = 20; r <= 100; r += 20) for (let k = 0; k < 16; k++) if (w.blocked(x + Math.cos(k * 0.393) * r, y + Math.sin(k * 0.393) * r * 0.8, 6)) n++; return n; }; let B = [1e9]; for (let y = 200; y < MH - 200; y += 16) for (let x = 340; x < MW - 340; x += 16) { const n = open(x, y); if (n < B[0]) B = [n, x, y]; } console.log('빈 자리', MW, MH, B.join(' ')); p.x = B[1]; p.y = B[2]; w.enemies.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 9).forEach((e, i) => { const g = i * 0.7, r = 44 + (i % 3) * 14; e.maxHp *= 2; e.hp = e.maxHp; e.x = p.x + Math.cos(g) * r; e.y = p.y + Math.sin(g) * r * 0.8; }); }); await pg.mouse.move(1140, 530); await pg.mouse.down(); },
    tick: (pg, f) => (f % 3 ? null : pg.evaluate(() => { const w = __game.world, p = w.player; p.hp = Math.max(p.hp, 60); let b = null, d = 1e9; for (const e of w.enemies) { const q = Math.hypot(e.x - p.x, e.y - p.y); if (!e.dead && q < d) { d = q; b = e; } } window.__near = b && { x: b.x - p.x, y: b.y - p.y, d }; return window.__near; }).then(async (n) => { if (!n) return; await pg.mouse.move(960 + n.x * 3, 540 + n.y * 3); await key(pg, 'KeyD', n.x > 22); await key(pg, 'KeyA', n.x < -22); await key(pg, 'KeyS', n.y > 14); await key(pg, 'KeyW', n.y < -14); })) },
  // 이틀 뒤: 첫 섬
  isle0: { port: 5303, page: '?debug', secs: 7, warm: 0.5, enter: async (pg) => { await pg.evaluate(() => document.querySelector('#lgGuest')?.click()); await pg.waitForTimeout(800); for (const re of ['엘프', '시작|선택|다음|고르', '사수|궁수|정령|숲', '시작|선택|다음|떠나']) { await click(pg, re); await pg.waitForTimeout(700); } },
    tick: async (pg, f) => { if (f === 5) await key(pg, 'KeyD', 1); if (f === 150) await key(pg, 'KeyS', 1); if (f === 300) await key(pg, 'KeyD', 0); } },
  // 지금
  now1: floor(7, { f: 1, st: 1, race: 'orc', w: 'battleAxe', e: [], n: 8, ring: 1, hpK: 1.5 }, { range: 34, reach: 60 }, { zoom: 6, text: 1 }),
  village: walk(8, { race: 'knight', w: 'vowLong', x: 3985, y: 5200, min: 560 }, [[2.6, 0, -1], [5, -1, -0.15], [9, -0.3, -1]]),
  forest: walk(6, T.forest.arg, T.forest.bot.path),
  fish: { ...T.fish, text: 1 }, farm: T.farm,
  hunt: { ...T.hunt, text: 1 },
  fuse2: { ...T.fuse2, text: 1 }, fuse3: { ...T.fuse3, text: 1 },
  st1: stage(1), st2: stage(2), st3: stage(3),
  golem: { ...T.golem, text: 1, zoom: 8, secs: 7, arg: { ...T.golem.arg, race: 'orc', w: 'avalancheAxe', e: [], ph: 0, mv: [[0.1, 'smash']], dx: 70, dy: 20 }, bot: { range: 60, skills: [9], every: 9999 } },
  gate: walk(9, { race: 'knight', w: 'vowLong', x: 3845, y: 3085, min: 1130 }, [[9, 0, -1]], { zoom: 5 }),
  floor0: floor(1, { f: 1, st: 1, race: 'orc', e: [], n: 0 }, {}, { zoom: 6, setup2: () => { const R = window.__game.renderer; R.drawPlayer = () => {}; } }),
  grass0: walk(1, { race: 'elf', x: 3440, y: 4470 }, [[9, 0, 0]], { zoom: 6, setup2: () => { const R = window.__game.renderer; R.drawPlayer = () => {}; window.__game.world.enemies.length = 0; } }),
  // 도트 편집기: 지워 둔 버섯 눈을 한 칸씩 다시 찍는다 (저장은 누르지 않는다)
  pixel: { page: 'pixel.html', dom: true, secs: 7, warm: 0, enter: async (pg) => { await pg.evaluate(() => { const s = document.getElementById('spr'), o = [...s.options].find((o) => o.value === 'u_shroom'); s.value = o.value; s.onchange(); }); await pg.waitForTimeout(900);
    const [ox, oy, z] = PX; const at = (x, y) => [ox + (x + 0.5) * z, oy + (y + 0.5) * z], pick = async (x, y) => { await pg.keyboard.down('Alt'); await pg.mouse.click(...at(x, y)); await pg.keyboard.up('Alt'); };
    await pick(8, 10); for (const c of EYE) await pg.mouse.click(...at(...c)); await pick(4, 10);
    await pg.evaluate(() => { const c = document.createElement('div'); c.id = 'cur'; c.style.cssText = 'position:fixed;z-index:99;width:26px;height:26px;pointer-events:none;background:#fff4d8;clip-path:polygon(0 0,0 80%,22% 62%,38% 98%,54% 90%,40% 56%,68% 56%);filter:drop-shadow(0 0 1px #000)'; document.body.append(c); }); },
    tick: async (pg, f) => { const T = [50, 95, 135, 175], i = T.findIndex((t) => f < t), k = i < 0 ? 3 : i, a = k ? EYE[k - 1] : [13, 14], b = EYE[k], t0 = k ? T[k - 1] : 0, u = Math.min(1, Math.max(0, (f - t0 - 6) / (T[k] - t0 - 14))), e = u * u * (3 - 2 * u), [ox, oy, z] = PX, x = ox + (a[0] + (b[0] - a[0]) * e + 0.5) * z, y = oy + (a[1] + (b[1] - a[1]) * e + 0.5) * z;
      await pg.evaluate(([x, y]) => { const c = document.getElementById('cur'); c.style.left = x + 'px'; c.style.top = y + 'px'; }, [x, y]); const n = T.indexOf(f); if (n >= 0) await pg.mouse.click(ox + (EYE[n][0] + 0.5) * z, oy + (EYE[n][1] + 0.5) * z); } },
  // 버그: 가시 슬라임을 불렀는데 고블린
  bug: { port: 5306, page: 'lab.html?lab&debug', dom: false, secs: 5, warm: 0.4, zoom: 7, setup: () => { window.__lab.build({ race: 'elf', level: 10, coreLv: 1, slots: {} }); window.__lab.home(); }, ready: () => { window.__quiet(); const w = window.__game.world; w.player.x -= 40; w.player.y += 90; for (const e of w.enemies) e.x += 1e4; window.__lab.spawn('spikeSlime', 3); w.enemies.slice(-3).forEach((e, i) => { e.x = w.player.x + 60 + i * 26; e.y = w.player.y - 14 + (i % 2) * 26; e.hp = e.maxHp *= 9; }); } },
  // 같은 자리에서 지금: 가시 슬라임이 제대로 나온다
  bugfix: walk(5, { race: 'elf', x: 3440, y: 4470 }, [[9, 0, 0]], { zoom: 7, setup2: () => { const w = window.__game.world; window.__game.renderer.drawPlayer = () => {}; w.player.hp = 1e6; w.enemies.length = 0; window.__lab.spawn('spikeSlime', 3); w.enemies.slice(-3).forEach((e, i) => { e.x = w.player.x + 34 + i * 24; e.y = w.player.y - 14 + (i % 2) * 28; e.hp = e.maxHp *= 9; }); } }),
  villagew: walk(6, { race: 'knight', w: 'vowLong', x: 3985, y: 5200, min: 560 }, [[2.6, 0, -1], [9, -1, -0.15]], { zoom: 3 }),
};

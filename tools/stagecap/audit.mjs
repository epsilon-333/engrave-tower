// 핵 단계 1~5가 눈에 보이게 다른지 재기: node tools/stagecap/audit.mjs <나올 폴더> <몇째/몇 묶음> [스킬,스킬] (PORT=5290 서버 먼저)
// 스킬 × 단계마다 허수아비 다섯에게 한 번 쓰고, 쓰기 전 그림과 달라진 칸을 모은다 → <스킬>.png(1~5단계 나란히 · 칸마다 가장 크게 달라진 순간) + <스킬>.json(달라진 양 · 넓이 · 앞 단계와의 차이)
import { existsSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const JS = new URL('../../public/js/', import.meta.url).href, { SKILLS, engravingSkillFor, kindOf } = await import(JS + 'data/skills.js'), { ENGRAVINGS } = await import(JS + 'data/engravings.js'), { STAGES } = await import(JS + 'data/skillstage.js'), { needOf } = await import(JS + 'data/skillaim.js');
const [OUT, part = '0/1', only] = process.argv.slice(2), [pi, pn] = part.split('/').map(Number); mkdirSync(OUT, { recursive: true });
const RACES = ['wizard', 'orc', 'knight', 'elf', 'undead', 'assassin', 'dino', 'dragon'], WPN = { spell: 'apprenticeStaff', shoot: 'huntBow', throw: 'handAxe', shield: 'towerShield' };
const set = (k) => new Set((process.env[k] || '').split(',')), PRE = set('PRE'), ACT = set('ACT'), WALK = set('WALK'); // PRE 미리 상태이상 · ACT 쓰고 나서 때리고 맞기(버프 · 방어) · WALK 덫 밟기
const list = (only ? only.split(',') : Object.keys(STAGES)).filter((_, i) => i % pn === pi), res = {};
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 700, height: 400 } }); const errs = new Set();
pg.on('pageerror', (e) => errs.add(e.message.slice(0, 200))); pg.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load|ERR_/.test(m.text())) errs.add(m.text().slice(0, 900)); });
await pg.addInitScript(() => { localStorage.setItem('et-autoaim', '1'); localStorage.setItem('et-vol', '{"sfx":0,"music":0}'); });
await pg.addInitScript({ content: readFileSync(new URL('../trailer/inject.js', import.meta.url), 'utf8').replace('16.6668', '33.3336') });
await pg.goto(`http://localhost:${process.env.PORT || 5290}/lab.html?lab&debug`); await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(900);
await pg.addStyleTag({ content: '#lab,#toast,#practicePanel,#cloudChip,#saveWarn,#errToast{display:none!important}' });
await pg.evaluate(() => { window.__cap.seed(1); window.__cap.arm(); }); while (!await pg.evaluate(() => window.__cap.ready())) await pg.waitForTimeout(40);
for (const sk of list) { if (process.env.SKIP && existsSync(`${OUT}/${sk}.json`)) continue;
  let eid = null, race = null; for (const r of [SKILLS[sk].race, ...RACES]) { if (!RACES.includes(r)) continue; for (const id in ENGRAVINGS) if (engravingSkillFor(id, r) === sk) { eid = id; race = r; break; } if (eid) break; } if (!eid) continue;
  await pg.evaluate(([race, weapon, eid]) => { window.__lab.build({ race, level: 40, weapon, coreLv: 1, slots: { head: eid } }); window.__lab.practice(); }, [race, WPN[kindOf(SKILLS[sk])] || 'spear', eid]);
  for (let i = 0; i < 12; i++) { await pg.evaluate(() => { for (let k = 0; k < 4; k++) window.__cap.step(); }); await pg.waitForTimeout(12); }
  const r = await pg.evaluate(async ([eid, sk, SECS, PRE, ACT, WALK]) => {
    const G = window.__game, C = window.__cap, W = 260, H = 160, sm = document.createElement('canvas'); sm.width = W; sm.height = H; const g = sm.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
    const out = document.createElement('canvas'); out.width = W * 5; out.height = H; const og = out.getContext('2d'), R = [], rd = G.renderer; rd.drawHud = () => {}; window.__kfr ||= (await import('/js/render/kitfx.js')).kitFxReset;
    const grab = () => { const w = G.world; g.clearRect(0, 0, W, H); g.drawImage(rd.lo, rd.cx - Math.round(w._ax) + 70, rd.cy - Math.round(w._ay) + 95); return g.getImageData(0, 0, W, H).data; }; // 세계 판(1배 칸)에서 같은 자리를 잘라 온다 — 카메라가 움직여도 바닥은 그대로
    for (let st = 1; st <= 5; st++) {
      const w = G.world, p = w.player; w.b.lo.coreLv = { ...(w.b.lo.coreLv || {}), [eid]: st }; w._ax ??= p.x + 160; w._ay ??= p.y;
      const put = () => { p.x = w._ax; p.y = w._ay; p.cds = {}; p.hp = w.d.maxHp; p.buffs = {}; p.shield = 0; w.enemies.length = 0; w.projs.length = 0; w.allies.length = 0; w.minions.length = 0; w.cpZones = []; w.stgZones = []; w.zones = []; w.hand = []; w.delayed.length = 0; p.st = {}; p.face = 1; p.rush = p.leap = p.channel = p.combo = null; p.stealthT = 0; };
      put(); if (!w._q) { w._q = true; const o = w.emit.bind(w); w.emit = (ev) => (ev.t === 'dmg' || ev.t === 'text' || ev.t === 'banner' || ev.t === 'shake' ? undefined : o(ev)); }
      window.__bot = (inp) => { inp.aimX = p.x + 100; inp.aimY = p.y; }; for (let i = 0; i < 4; i++) C.step(); for (const k of Object.keys(rd)) if (Array.isArray(rd[k]) && !/fog/i.test(k)) rd[k] = []; window.__kfr(rd); put(); // 앞 단계 이펙트를 비운다 (맵 그림은 그대로)
      for (const [dx, dy] of [[44, 0], [80, -22], [80, 22], [118, 0], [150, -10]]) { const e = w.makeEnemy('goblin', p.x + dx, p.y + dy, { noAffix: true }); e.hp = e.maxHp = 1e9; e.speed = 0; e.atkCd = e.mvCd = 1e9; e.hx = e.x; e.hy = e.y; e.xp = 0; w.enemies.push(e); }
      C.seed(3); window.__bot = (inp) => { p.res = 999; inp.aimX = w._ax + 100; inp.aimY = w._ay; }; for (let i = 0; i < 8; i++) C.step();
      const ref = grab().slice(), lo = ref.slice(), hi = ref.slice(), best = new Uint8ClampedArray(ref), bd = new Float32Array(W * H), T = []; let n = 0;
      for (let i = 0; i < 32; i++) { C.step(); for (const e of w.enemies) { e.x = e.hx; e.y = e.hy; } if (i % 3) continue; const d = grab(); for (let j = 0; j < d.length; j++) { if (!d[j | 3]) continue; if (d[j] < lo[j]) lo[j] = d[j]; if (d[j] > hi[j]) hi[j] = d[j]; } } // 가만히 있을 때 흔들리는 몫(숨쉬기)
      const out1 = (v, j) => (v < lo[j] ? lo[j] - v : v > hi[j] ? v - hi[j] : 0);
      if (PRE) for (const e of w.enemies) for (const k of ['poison', 'bleed', 'burn', 'curse']) w.applyStatus(e, k, 3);
      window.__bot = (inp) => { p.res = 999; inp.aimX = p.x + 100; inp.aimY = p.y; inp.s1 = n < 2; if (ACT && n > 14) { inp.attack = true; if (n % 20 === 0) { p.invuln = 0; w.hurtPlayer(8, 'phys', w.enemies[0], { fromX: p.x + 30, fromY: p.y }); } } if (WALK && n === 20) { const e = w.enemies[0]; e.hx = w._ax; e.hy = w._ay + 2; } for (const e of w.enemies) if (e.hx != null) { e.x = e.hx; e.y = e.hy; e.vx = e.vy = e.kbx = e.kby = 0; e.atkCd = 1e9; e.state = 'idle'; } };
      const hist = new Float32Array(64);
      for (; n < SECS * 30; n++) { C.step(); if (n % 3) continue; const d = grab(); let m = 0; for (let i = 0, q = 0; q < W * H; q++, i += 4) { if (!d[i + 3] || !ref[i + 3]) continue; const v = out1(d[i], i) + out1(d[i + 1], i + 1) + out1(d[i + 2], i + 2); if (v < 40) continue; m++; hist[(d[i] >> 6) * 16 + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6)]++; if (v > bd[q]) { bd[q] = v; best[i] = d[i]; best[i + 1] = d[i + 1]; best[i + 2] = d[i + 2]; } } T.push(m); }
      og.putImageData(new ImageData(best, W, H), W * (st - 1), 0); let area = 0; const mask = []; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { let c = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 8 && x + i < W; i++) if (bd[(y + j) * W + x + i] > 60) c++; mask.push(c); } for (const v of bd) if (v) area++;
      R.push({ mass: T.reduce((a, c) => a + c, 0), area, T, hist: [...hist], mask });
    }
    window.__bot = null; return { R, png: out.toDataURL('image/png').slice(22) };
  }, [eid, sk, ACT.has(sk) ? 4 : 2.8, !!PRE.has(sk) || !!needOf(SKILLS[sk]), ACT.has(sk), WALK.has(sk)]).catch((e) => ({ err: String(e).slice(0, 200) }));
  if (r.err) { res[sk] = r; console.log(sk, r.err); continue; }
  writeFileSync(`${OUT}/${sk}.png`, Buffer.from(r.png, 'base64')); res[sk] = r.R; writeFileSync(`${OUT}/${sk}.json`, JSON.stringify(r.R)); if (errs.size) { console.log(sk, [...errs].join(' | ')); errs.clear(); }
}
console.log('끝', part, Object.keys(res).length); await b.close();

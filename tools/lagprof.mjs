// 렉 재기 (2026-12-09): 체험실에서 자동 전투 봇을 돌리며 장면마다 프레임 시간을 잰다 (CPU 4배 느리게 · 약한 컴퓨터 흉내)
// 쓰기: node tools/lagtest.mjs [포트 5199] [CPU 배율 4]
// 결과: 장면마다 draw(그리기) · step(시뮬레이션) 평균 · 95% · 최악 ms, 프레임 간격, 알갱이 · 이펙트 · 자국 수
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const PORT = +(process.argv[2] || 5199), THROTTLE = +(process.argv[3] || 4);
const srv = spawn('node', ['server.js'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1200);
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
try {
  await page.goto(`http://localhost:${PORT}/lab.html`);
  await page.waitForFunction(() => window.__lab && window.__game, null, { timeout: 30000 });
  // 종족 스킬 넷: 창으로 쓸 수 있는 것 (몸 · 베기 · 찌르기 · 내려찍기 · 일격 · 던지기)
  const slots = await page.evaluate(async () => {
    const S = await import('/js/data/skills.js'), ok = new Set(['body', 'slash', 'thrust', 'smash', 'strike', 'throw']), out = [];
    for (const [eid, sk] of Object.entries(S.ENGRAVING_SKILLS)) { const d = S.SKILLS[sk]; if (d && d.race === 'orc' && ok.has(S.kindOf(d)) && !/buff|heal/.test(d.role || '') && d.role === '공격') out.push(eid); if (out.length >= 4) break; }
    return out;
  });
  const SL = ['head', 'arm', 'heart', 'leg'], slotObj = Object.fromEntries(slots.map((e, i) => [SL[i], e]));
  console.log('skills', slots.join(','));
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    document.querySelectorAll('#lab,.lab').forEach((e) => { e.style.display = 'none'; });
    const G = window.__game, R = G.renderer, W0 = () => G.world;
    if (!R.__lag) { const o = R.draw.bind(R); R.draw = (...a) => { const t = performance.now(); try { return o(...a); } finally { const w = W0(); (window.__ft ||= []).push(performance.now() - t); const C = (window.__cnt ||= {}); C.parts = Math.max(C.parts || 0, R.parts.length); C.fx = Math.max(C.fx || 0, R.fx.length); C.anims = Math.max(C.anims || 0, R.anims.list.length + R.anims.ground.length + R.anims.px.list.length); C.decals = Math.max(C.decals || 0, R.decals?.length || 0); C.enemies = Math.max(C.enemies || 0, w?.enemies?.length || 0); } }; R.__lag = 1; }
    let last = performance.now(); const loop = () => { const n = performance.now(); (window.__fi ||= []).push(n - last); last = n; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    let k = 0;
    window.__bot = (inp, w) => { // 가장 가까운 적에게 다가가 평타 · 스킬 넷을 돌려 쓰고 가끔 구른다
      const p = w.player; let best = null, bd = 1e9; for (const e of w.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
      k++; inp.s1 = inp.s2 = inp.s3 = inp.s4 = false; inp.dash = false;
      if (!best) { inp.moveX = Math.sin(k / 40); inp.moveY = Math.cos(k / 53); inp.attack = false; return; }
      inp.aimX = best.x; inp.aimY = best.y; const dx = best.x - p.x, dy = best.y - p.y, L = Math.hypot(dx, dy) || 1;
      inp.moveX = bd > 30 ? dx / L : -dy / L * 0.5; inp.moveY = bd > 30 ? dy / L : dx / L * 0.5; inp.attack = bd < 60;
      if (k % 20 === 0) inp['s' + (1 + ((k / 20) % 4))] = true; if (k % 150 === 0) inp.dash = true;
      p.hp = Math.max(p.hp, (p.maxHp || 999) * 0.5); p.res = p.resMax || p.res; // 죽지 않게 · 자원 넉넉히
    };
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
  const ONLY = process.env.ONLY; const scenes0 = [
    ['연습장 (허수아비 · 무리)', (s) => { window.__lab.build({ race: 'orc', level: 60, weapon: 'spear', slots: s }); window.__lab.practice(); }],
    ['탑 35층 + 용병 셋', (s) => { window.__lab.build({ race: 'orc', level: 60, weapon: 'spear', slots: s }); window.__lab.mercTower(35, 3); }],
    ['탑 60층', (s) => { window.__lab.build({ race: 'orc', level: 80, weapon: 'spear', slots: s }); window.__lab.tower(60); }],
    ['바깥 세계', (s) => { window.__lab.build({ race: 'orc', level: 60, weapon: 'spear', slots: s }); const z = document.querySelector('[data-sel=zone]') || document.querySelector('select#zone'); window.__lab.zone(z?.value || z?.options?.[1]?.value); }],
  ];
  const scenes = scenes0.filter(([n]) => !ONLY || n.includes(ONLY));
  for (const [name, fn] of scenes) {
    try { await page.evaluate(`(${fn})(${JSON.stringify(slotObj)})`); } catch (e) { console.log(name, 'ERR', String(e.message).slice(0, 120)); continue; }
    await sleep(2500);
    await page.evaluate(() => { window.__ft = []; window.__fi = []; window.__cnt = {}; });
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
    await sleep(8000);
    const { profile } = await cdp.send('Profiler.stop'); const self = new Map(), byId = new Map(profile.nodes.map((n) => [n.id, n])), dt = profile.timeDeltas; const cnt = new Map();
    profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) || 0) + (dt[i] || 0)));
    for (const [id, t] of cnt) { const n = byId.get(id), cf = n.callFrame, k = `${cf.functionName || '(anon)'} ${cf.url.split('/').pop()}:${cf.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + t); }
    const par = new Map(); for (const n of profile.nodes) for (const c of n.children || []) par.set(c, n.id);
    const callers = new Map(); for (const [id, t] of cnt) { const n = byId.get(id); if (!/fillRect|drawImage/.test(n.callFrame.functionName)) continue; let pid = par.get(id), chain = []; for (let d = 0; d < 3 && pid; d++) { const q = byId.get(pid).callFrame; chain.push(`${q.functionName || 'anon'}:${q.url.split('/').pop()}:${q.lineNumber + 1}`); pid = par.get(pid); } const k = n.callFrame.functionName + ' <- ' + chain.join(' <- '); callers.set(k, (callers.get(k) || 0) + t); }
    const tot = [...self.values()].reduce((a, b) => a + b, 0); console.log('  top:', [...self].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, v]) => `${k} ${(v / tot * 100).toFixed(1)}%`).join('\n       '));
    console.log('  callers:', [...callers].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${(v / tot * 100).toFixed(1)}%`).join(' | '));
    const r = await page.evaluate(() => { const st = (a) => { a = a.slice().sort((x, y) => x - y); const n = a.length; return n ? { avg: +(a.reduce((x, y) => x + y, 0) / n).toFixed(1), p95: +a[Math.floor(n * 0.95)].toFixed(1), max: +a[n - 1].toFixed(1), n } : null; }; return { draw: st(window.__ft), frame: st(window.__fi), cnt: window.__cnt }; });
    console.log(`${name}\n  그리기 ${JSON.stringify(r.draw)}\n  프레임 간격 ${JSON.stringify(r.frame)}\n  최대 수 ${JSON.stringify(r.cnt)}`);
  }
  if (errs.length) console.log('오류', errs.slice(0, 5));
} finally { await browser.close(); srv.kill(); }

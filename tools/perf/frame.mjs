// 렉 재기: 장면마다 한 장면(시뮬레이션 + 그리기)에 드는 시간 · 초당 장면 수 · 끊긴 장면의 까닭
//   node tools/perf/frame.mjs <장면,장면…> [초]      예) node tools/perf/frame.mjs tower:48,boss:20:2,village 6
//   장면: village night capital region:<이름> tower:<층> boss:<층>[:단계 0~2]
//   GPU=1   그래픽 카드가 있는 컴퓨터처럼 (느린 소프트웨어 카드로 흉내 · 하나씩만 돌린다) — 이것 없이 재면 카드 쪽에서 밀리는 렉이 안 보인다
//   PROF=30 함수마다 걸린 시간 위에서 서른 · SPIKE=16 그보다 오래 걸린 장면마다 까닭 · EN=<각인,…> 끼울 각인(넷) · PORT · VW · VH
// 느린 기계에서 재는 것이라 값은 견주는 데만 쓴다 (사람 컴퓨터는 두세 배 빠르다)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { existsSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [list = 'village', secs = 6] = process.argv.slice(2), { env } = process, PROF = +env.PROF || 0, SPIKE = +env.SPIKE || 0;
const exe = chromium.executablePath(), icd = [exe.replace(/\/[^/]*$/, '/vk_swiftshader_icd.json'), exe.replace(/chromium_headless_shell-(\d+).*/, 'chromium-$1/real/chrome-linux64/vk_swiftshader_icd.json'), exe.replace(/\/[^/]*\/[^/]*$/, '/real/chrome-linux64/vk_swiftshader_icd.json')].find(existsSync);
const b = await chromium.launch(env.GPU ? { channel: 'chromium', env: { ...env, VK_ICD_FILENAMES: icd, VK_DRIVER_FILES: icd }, args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--disable-gpu-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=vulkan'], ignoreDefaultArgs: ['--disable-gpu'] } : {});
const pg = await b.newPage({ viewport: { width: +(env.VW || (env.GPU ? 640 : 1280)), height: +(env.VH || (env.GPU ? 360 : 720)) } }), cdp = await pg.context().newCDPSession(pg), bs = await b.newBrowserCDPSession();
if (env.GPU) console.log('그래픽 카드 길:', (await bs.send('SystemInfo.getInfo')).gpu.featureStatus['2d_canvas']);
pg.on('pageerror', (e) => console.log('오류', e.message.slice(0, 200))); pg.on('console', (m) => m.type() === 'error' && console.log('오류', m.text().slice(0, 200)));
await pg.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window), P = (window.__pf = { T: [], S: [], on: false, sp: 1e9 }); window.requestAnimationFrame = (cb) => raf((t) => { const a = performance.now(); cb(t); const d = performance.now() - a; if (!P.on || cb.name !== 'frame') return; P.T.push(d); if (d > P.sp) P.S.push([a, d, window.__game?.world?.t]); }); window.__mark = function __mark(ms) { const t = performance.now(); while (performance.now() - t < ms); return t; }; });
await pg.goto(`http://localhost:${env.PORT || 5290}/lab.html?lab&debug`); await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(500);
const EN = (env.EN || 'm_goblinChief,rageFang,eBladeStorm,eRageBurst').split(','), hold = (level) => pg.evaluate(([level, slots]) => { window.__lab.build({ race: 'orc', level, weapon: 'twoHandAxe', coreLv: 5, slots }); document.getElementById('lab').style.display = 'none'; }, [level, Object.fromEntries(EN.map((id, i) => [['head', 'arm', 'heart', 'leg'][i], id]))]);
for (const sc of list.split(',')) {
  const [k, a, c] = sc.split(':');
  if (k === 'tower' || k === 'boss') { await hold(Math.min(90, 5 + +a)); await pg.waitForTimeout(900);
    for (let i = 0; i < 4; i++) { await pg.evaluate((f) => window.__lab.tower(+f), a); if (await pg.waitForFunction((f) => window.__game.world?.climb?.f === +f, a, { timeout: 9000 }).then(() => 1, () => 0)) break; }
    await pg.waitForTimeout(k === 'boss' ? 3800 : 1500); // 적 둘레를 돌며 치고 스킬을 차례로 쓴다 (안 죽고 · 보스 체력은 그대로)
    await pg.evaluate((c) => { const e = window.__game.world.climb?.boss; if (e && c != null) { e.hp = e.maxHp * [1, 0.6, 0.3][+c]; e.bphase = +c; } const k0 = e?.hp;
      window.__bot = (input, w) => { const p = w.player; if (!p) return; p.hp = w.d.maxHp; p.res = p.resMax || 100; p.buffs.skyWalk = { name: ' ', color: '#ffffff', t: 99, max: 99, persist: 1, mods: {} }; if (e && e.hp < k0) e.hp = k0; let n = null, bd = 1e9; for (const q of w.enemies) { const d = q.dead ? 1e9 : Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; n = q; } }
        const t = w.t, r = (n ? Math.atan2(n.y - p.y, n.x - p.x) : t * 0.6) + (n && bd < 46 ? (Math.sin(t * 0.7) > 0 ? 1.5 : -1.5) : 0), F = Math.floor(t * 60); input.moveX = Math.cos(r); input.moveY = Math.sin(r); if (n) { input.aimX = n.x; input.aimY = n.y - 6; } input.attack = !!n && bd < 90; for (let i = 0; i < 4; i++) input['s' + (i + 1)] = !!n && bd < 150 && F % 40 < 2 && i === Math.floor(F / 40) % 4; }; }, k === 'boss' ? c : null);
  } else { await hold(60); await pg.waitForTimeout(1500);
    await pg.evaluate(([k, a]) => { const w = window.__game.world, p = w.player, S = window.__lab.save; S.time.min = k === 'night' ? 1380 : 720; if (k === 'capital') { p.x = 330 * 16; p.y = 265 * 16; }
      if (k === 'region') { const r = w.map.regionInfo.find((q) => q.id === a || (q.name || '').includes(a)); for (let j = 0; r && j < 400; j++) { const x = r.x * 16 + 8 + Math.cos(j) * j * 3, y = r.y * 16 + 8 + Math.sin(j) * j * 3; if (!w.blocked(x, y, 8)) { p.x = x; p.y = y; break; } } }
      const t0 = w.t; window.__bot = (input, w) => { w.player.hp = w.d.maxHp; const q = ((Math.floor((w.t - t0) / 1.6) % 4) + 4) % 4; input.moveX = [1, 0, -1, 0][q]; input.moveY = [0, 1, 0, -1][q]; input.attack = false; }; }, [k, a]); }
  if (PROF || SPIKE) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start'); }
  const mark = SPIKE ? await pg.evaluate((s) => { window.__pf.sp = s; return window.__mark(12); }, SPIKE) : 0, cpu = async () => (await bs.send('SystemInfo.getProcessInfo')).processInfo.reduce((n, q) => n + (q.type === 'GPU' ? q.cpuTime : 0), 0), g0 = await cpu();
  const r = await pg.evaluate(async (s) => { const P = window.__pf; P.T = []; P.S = []; P.on = true; const t0 = performance.now(); await new Promise((q) => setTimeout(q, s * 1000)); P.on = false; const T = [...P.T].sort((x, y) => x - y), at = (q) => T[Math.min(T.length - 1, Math.floor(T.length * q))]; return { n: T.length, s: (performance.now() - t0) / 1000, avg: T.reduce((x, y) => x + y, 0) / T.length, p95: at(0.95), p99: at(0.99), max: at(1), over: T.filter((x) => x > 16.6).length, S: P.S }; }, +secs);
  const gpu = ((await cpu()) - g0) / r.n * 1000;
  console.log(`${sc.padEnd(14)} ${(r.n / r.s).toFixed(1).padStart(5)}fps · 평균 ${r.avg.toFixed(1)} · 95% ${r.p95.toFixed(1)} · 99% ${r.p99.toFixed(1)} · 최대 ${r.max.toFixed(0)}ms · 16.6ms 넘은 장면 ${(100 * r.over / r.n).toFixed(1)}% · 카드 일꾼 ${gpu.toFixed(1)}ms`);
  if (PROF || SPIKE) { const { profile: P } = await cdp.send('Profiler.stop'), N = new Map(P.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const q of n.children || []) up.set(q, n.id);
    const nm = (n) => `${n.callFrame.functionName || '(이름 없음)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`, chain = (id) => { const s = []; for (; id != null; id = up.get(id)) s.push(nm(N.get(id))); return s; }, sum = (from, to) => { const m = {}; let t = P.startTime / 1000; P.samples.forEach((id, i) => { const d = P.timeDeltas[i] / 1000; t += d; if (t < from || t > to) return; for (const q of new Set(chain(id))) m[q] = (m[q] || 0) + d; }); return Object.entries(m).filter(([q]) => !/^\((root|idle|program)|^(frame|tick|draw|drawFrame) (main|renderer)|^\(이름 없음\) :/.test(q)).sort((x, y) => y[1] - x[1]); };
    if (PROF) for (const [q, v] of sum(-1, 1e15).slice(0, PROF)) console.log(`   ${(v / r.n).toFixed(2)}ms/장면  ${q}`);
    if (SPIKE) { let t = P.startTime / 1000, off = null; P.samples.some((id, i) => { t += P.timeDeltas[i] / 1000; if (chain(id)[0].startsWith('__mark')) { off = t - mark; return true; } return false; }); for (const [a0, d, wt] of r.S.sort((x, y) => y[1] - x[1]).slice(0, 10)) console.log(`   ${d.toFixed(0)}ms (${wt?.toFixed(1)}초) ` + sum(a0 + off, a0 + off + d).slice(0, 8).map(([q, v]) => `${q} ${v.toFixed(0)}`).join(' · ')); } }
}
await b.close();

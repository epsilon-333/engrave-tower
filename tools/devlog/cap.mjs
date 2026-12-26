// 개발 과정 영상 장면 찍기: node tools/devlog/cap.mjs <나올 폴더> <장면,…|all> [--still 초] [--lang en]
// 지금 게임은 PORT=5290, 옛 버전은 커밋을 풀어 놓은 폴더에서 clips.mjs에 적힌 포트로 server.js를 먼저 띄운다. 시계를 멈춰 한 장씩 찍는 것은 tools/trailer/inject.js를 같이 쓴다
import { spawn, execSync } from 'node:child_process'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
import { CLIPS } from './clips.mjs'; import { PRE } from '../trailer/clips.mjs';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [OUT, WANT] = process.argv.slice(2), opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, STILL = +opt('still', 0), LANG = opt('lang', 'ko');
mkdirSync(OUT, { recursive: true });
const wav = (pcm) => { const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); return Buffer.concat([h, pcm]); };
for (const id of WANT === 'all' ? Object.keys(CLIPS) : WANT.split(',')) {
  const C = CLIPS[id]; if (!C) { console.log('없음', id); continue; }
  const name = id + (C.text && LANG !== 'ko' ? '_' + LANG : ''), b = await chromium.launch({ args: ['--disable-gpu-vsync'] }), pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = new Set();
  pg.on('pageerror', (e) => errs.add(e.message.slice(0, 160)));
  await pg.addInitScript((l) => { localStorage.setItem('lang', l); localStorage.setItem('et-autoaim', '1'); localStorage.setItem('et-vol', '{"sfx":0.7,"music":0}'); }, LANG);
  if (!C.port) await pg.route(/lab\.html/, async (r) => { const q = await r.fetch(); r.fulfill({ response: q, body: (await q.text()).replace('<link rel="stylesheet"', '<script src="js/i18n.js"></script><link rel="stylesheet"') }); });
  await pg.addInitScript({ path: new URL('../trailer/inject.js', import.meta.url).pathname });
  const lab = C.page == null || /^lab/.test(C.page); await pg.goto(`http://localhost:${C.port || process.env.PORT || 5290}/${C.page ?? 'lab.html?lab&debug'}`);
  if (lab) await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(1200);
  await pg.addStyleTag({ content: '#lab,#toast,#practicePanel,#cloudChip,#saveWarn,#errToast{display:none!important}' + (C.css || '') });
  if (!C.port) await pg.evaluate(async () => { (await import('/js/audio.js')).unlockAudio?.(); });
  await pg.evaluate((n) => window.__cap.seed(n), C.seed || 1); if (C.enter) await C.enter(pg); // 옛 버전: 단추를 눌러 들어간다
  await pg.evaluate((n) => { window.__cap.seed(n); window.__cap.arm(); }, C.seed || 1);
  for (let i = 0; i < 100 && !await pg.evaluate(() => window.__cap.ready()); i++) await pg.waitForTimeout(40);
  if (C.setup) await pg.evaluate(C.setup, C.arg);
  for (let i = 0; i < 90; i++) { await pg.evaluate(() => window.__cap.step()); if (i < 40) await pg.waitForTimeout(25); }
  if (lab) await pg.evaluate(`window.__quiet = ${PRE}`); if (C.ready) await pg.evaluate(C.ready, C.arg);
  if (C.setup2) await pg.evaluate(C.setup2); if (C.zoom) await pg.evaluate((z) => { const R = window.__game.renderer; R.baseS = z; R.applyZoom(R.world); }, C.zoom);
  if (C.hud) await pg.evaluate((m) => { const R = window.__game.renderer, f = R.drawHud; R.drawHud = function (w, dt) { if (m === 'none') return; const g = this.g, W = this.c.width; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); if (m === 'boss') g.rect(W * 0.3, 0, W * 0.4, this.c.height * 0.17); else g.rect(W * 0.15, this.c.height * 0.1, W * 0.7, this.c.height * 0.75); g.clip(); f.call(this, w, dt); g.restore(); }; if (m !== 'fish') Object.defineProperty(R, 'banner', { get: () => null, set() {}, configurable: true }); }, C.hud);
  await pg.evaluate(([o, n]) => { window.__cap.seed(n + 50); if (o) window.__bot = window.__pilot(o); }, [C.bot || null, C.seed || 1]);
  for (let i = 0; i < Math.round((C.warm ?? 0.5) * 60); i++) await pg.evaluate(() => window.__cap.step());
  const T0 = await pg.evaluate(() => (window.__recT = window.__cap.t())); if (C.go) await pg.evaluate(C.go, C.arg);
  const N = Math.round(C.secs * 60), s0 = Date.now(), dom = C.dom ?? !!C.port;
  const ff = STILL ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-qp', '8', '-pix_fmt', 'yuv444p', `${OUT}/${name}.mkv`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    if (C.tick) await C.tick(pg, f); if (C.each) await pg.evaluate(C.each, f / 60 / (C.slow || 1)); if (C.each2) await pg.evaluate(`(${C.each2})(${f / 60 / (C.slow || 1)})`);
    await pg.evaluate((k) => window.__cap.step(k), 1 / (C.slow || 1));
    if (STILL && f % Math.round(STILL * 60)) continue;
    const buf = dom ? await pg.screenshot({ type: 'png' }) : Buffer.from(await pg.evaluate(() => window.__cap.grab()), 'base64');
    if (STILL) writeFileSync(`${OUT}/${name}_${String(Math.round(f / 6)).padStart(3, '0')}.png`, buf); else if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  if (ff) {
    const done = new Promise((r) => ff.on('close', r)); ff.stdin.end(); await done;
    let pcm = null; try { pcm = Buffer.from(await pg.evaluate(([a, n]) => window.__cap.audio(a, n), [T0, C.secs / (C.slow || 1)]), 'base64'); } catch { /* 소리를 안 켠 옛 버전 */ }
    writeFileSync(`${OUT}/${name}.wav`, wav(pcm || Buffer.alloc(Math.round(C.secs * 48000) * 4)));
  }
  console.log(name, N, ((Date.now() - s0) / 1000).toFixed(0) + 's', [...errs].slice(0, 3).join(' | ')); await b.close();
}

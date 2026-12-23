// 트레일러 장면 찍기: node tools/trailer/cap.mjs <나올 폴더> <장면,장면…|all> [--still 0.5] (서버는 PORT=5290 node server.js 로 먼저)
// 장면은 clips.mjs. 1920×1080 · 60fps · 장면마다 <이름>.mkv + <이름>.wav. --still 이면 그 초마다 PNG 한 장씩만
import { spawn, execSync } from 'node:child_process'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { CLIPS, PRE } from './clips.mjs';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const [OUT, WANT] = process.argv.slice(2), si = process.argv.indexOf('--still'), STILL = si > 0 ? +process.argv[si + 1] : 0, PORT = process.env.PORT || 5290; mkdirSync(OUT, { recursive: true });
const here = new URL('.', import.meta.url).pathname;
// 「cuts」면 cuts.json의 컷마다 쓰는 구간만 <장면>_<시작>.mkv 로 (cuts:0-9 = 그 번호만)
const CUTS = JSON.parse(readFileSync(new URL('cuts.json', import.meta.url))), M = /^cuts(?::(\d+)-(\d+))?$/.exec(WANT);
const JOBS = M ? CUTS.slice(+(M[1] || 0), M[2] ? +M[2] + 1 : 99).map(([id, a, b]) => ({ id, a, b: a + b * 40 / 60 + 0.05, name: `${id}_${a}` })) : (WANT === 'all' ? Object.keys(CLIPS) : WANT.split(',')).map((id) => ({ id, a: 0, b: 0, name: id }));
for (const { id, a: FROM, b: TO, name } of JOBS) {
  const C = CLIPS[id]; if (!C) { console.log('없음', id); continue; }
  const b = await chromium.launch({ args: ['--disable-gpu-vsync'] }), pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = new Set();
  pg.on('pageerror', (e) => errs.add(e.message.slice(0, 160))); pg.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load|ERR_/.test(m.text())) errs.add(m.text().slice(0, 160)); });
  await pg.addInitScript(() => { localStorage.setItem('lang', 'en'); localStorage.setItem('et-autoaim', '1'); localStorage.setItem('et-vol', '{"sfx":0.7,"music":0}'); });
  await pg.route(/lab\.html/, async (r) => { const q = await r.fetch(); r.fulfill({ response: q, body: (await q.text()).replace('<link rel="stylesheet"', '<script src="js/i18n.js"></script><link rel="stylesheet"') }); }); // 체험실도 영어로
  await pg.addInitScript({ path: here + 'inject.js' });
  await pg.goto(`http://localhost:${PORT}/${C.page || 'lab.html?lab&debug'}`);
  if (!C.page) await pg.waitForFunction(() => window.__lab && window.__game); await pg.waitForTimeout(900);
  await pg.addStyleTag({ content: '#lab,#toast,#practicePanel,#cloudChip,#saveWarn,#errToast{display:none!important}' + (C.css || '') });
  await pg.evaluate(async () => { (await import('/js/audio.js')).unlockAudio(); });
  await pg.waitForTimeout(400); await pg.evaluate((n) => { window.__cap.seed(n); window.__cap.arm(); }, C.seed || 1);
  while (!await pg.evaluate(() => window.__cap.ready())) await pg.waitForTimeout(40);
  if (C.setup) await pg.evaluate(C.setup, C.arg);
  for (let i = 0; i < 90; i++) { await pg.evaluate(() => window.__cap.step()); if (i < 40) await pg.waitForTimeout(25); } // 그림 · 맵이 다 들어올 때까지
  await pg.evaluate(`window.__quiet = ${PRE}`); if (C.ready) await pg.evaluate(C.ready, C.arg);
  if (C.zoom) await pg.evaluate((z) => { const R = window.__game.renderer; R.baseS = z; R.applyZoom(R.world); }, C.zoom); // 카메라를 당긴다 (도트는 정수 배 그대로)
  if (C.hud) await pg.evaluate((m) => { const R = window.__game.renderer, f = R.drawHud; R.drawHud = function (w, dt) { const g = this.g, W = this.c.width; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); if (m === 'boss') g.rect(W * 0.3, 0, W * 0.4, this.c.height * 0.17); else if (m === 'fish') g.rect(W * 0.15, this.c.height * 0.1, W * 0.7, this.c.height * 0.75); else g.rect(0, 0, 0, 0); g.clip(); f.call(this, w, dt); g.restore(); }; if (m !== 'fish') Object.defineProperty(R, 'banner', { get: () => null, set() {}, configurable: true }); }, C.hud); // 화면 표시는 보스 체력바만 (또는 모두 감춘다)
  await pg.evaluate(([o, n]) => { window.__cap.seed(n + 50); if (o) window.__bot = window.__pilot(o); }, [C.bot || null, C.seed || 1]);
  const warm = Math.round((C.warm ?? 0.5) * 60), N = Math.round((TO || C.secs) * 60), F0 = Math.round(FROM * 60);
  for (let i = 0; i < warm; i++) await pg.evaluate(() => window.__cap.step());
  const T0 = await pg.evaluate(() => (window.__recT = window.__cap.t())); if (C.go) await pg.evaluate(C.go, C.arg);
  const ff = STILL ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-qp', '8', '-pix_fmt', 'yuv444p', `${OUT}/${name}.mkv`], { stdio: ['pipe', 'inherit', 'inherit'] });
  const K = C.slow || 1, beats = (C.beats || []).slice(); const s0 = Date.now();
  for (let f = 0; f < N; f++) {
    while (beats.length && beats[0][0] <= f / 60 / K) { const [, fn, a] = beats.shift(); await pg.evaluate(fn, a); }
    if (C.each) await pg.evaluate(C.each, f / 60 / K);
    await pg.evaluate((k) => window.__cap.step(k), 1 / K);
    if (f < F0 || (STILL && (f - F0) % Math.round(STILL * 60))) continue;
    const buf = C.dom ? await pg.screenshot({ type: 'png' }) : Buffer.from(await pg.evaluate(() => window.__cap.grab()), 'base64');
    if (STILL) writeFileSync(`${OUT}/${name}_${String(Math.round(f / 6)).padStart(3, '0')}.png`, buf); else if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  if (ff) {
    const done = new Promise((r) => ff.on('close', r)); ff.stdin.end(); await done;
    const pcm = Buffer.from(await pg.evaluate(([a, n]) => window.__cap.audio(a, n), [T0 + F0 / 60 / K, (N - F0) / 60 / K]), 'base64'), h = Buffer.alloc(44);
    h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000 / K, 24); h.writeUInt32LE(192000 / K, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
    writeFileSync(`${OUT}/${name}.wav`, Buffer.concat([h, pcm]));
  }
  console.log(id, N, 'frames', ((Date.now() - s0) / 1000).toFixed(0) + 's', [...errs].slice(0, 3).join(' | ')); await b.close();
}

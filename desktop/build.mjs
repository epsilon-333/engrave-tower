// 상점에 올릴 윈도우 파일 만들기:  node desktop/build.mjs <나올 폴더> [win32|linux]
// 먼저 다른 폴더에서  npm i --ignore-scripts electron@45.8.2 @electron/packager@20.3.1  → NODE_MODULES=<그 폴더>/node_modules 로 알려 준다
// ELECTRON_ZIPS=<폴더> 를 주면 받아 둔 electron-v….zip을 쓴다
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = fileURLToPath(new URL('.', import.meta.url)), PUB = path.join(HERE, '../public'), OUT = path.resolve(process.argv[2]), platform = process.argv[3] || 'win32';
const VERSION = JSON.parse(fs.readFileSync(path.join(HERE, 'package.json'), 'utf8')).version, ELECTRON = '45.8.2';
const { packager } = await import(pathToFileURL(createRequire(path.join(process.env.NODE_MODULES, 'x.js')).resolve('@electron/packager')));
// 게임에 쓰는 파일만 (체험실 · 도트 편집기 · 시안 · 시연 화면은 넣지 않는다)
const app = path.join(OUT, 'app'); fs.rmSync(app, { recursive: true, force: true }); fs.mkdirSync(path.join(app, 'game'), { recursive: true });
for (const f of ['main.cjs', 'preload.cjs', 'package.json']) fs.copyFileSync(path.join(HERE, f), path.join(app, f));
const SKIP = new Set(['assets/ui-proposal', 'js/lab.js', 'js/stagedemo.js']);
for (const f of ['index.html', 'style.css', 'js', 'assets']) fs.cpSync(path.join(PUB, f), path.join(app, 'game', f), { recursive: true, filter: (s) => !SKIP.has(path.relative(PUB, s)) });
const [dir] = await packager({ dir: app, out: OUT, overwrite: true, name: 'ARCHE', platform, arch: 'x64', electronVersion: ELECTRON, electronZipDir: process.env.ELECTRON_ZIPS, asar: true, prune: false, icon: path.join(HERE, 'icon.ico'),
  appVersion: VERSION, appCopyright: 'ARCHE', win32metadata: { CompanyName: 'ARCHE', ProductName: 'ARCHE', FileDescription: 'ARCHE', OriginalFilename: 'ARCHE.exe', InternalName: 'ARCHE' } });
// 쓰지 않는 창 언어는 뺀다 (게임 언어 다섯만 남긴다)
const LOC = path.join(dir, 'locales'), KEEP = new Set(['ko', 'en-US', 'zh-CN', 'ru', 'es', 'es-419'].map((l) => l + '.pak'));
for (const f of fs.readdirSync(LOC)) if (!KEEP.has(f)) fs.rmSync(path.join(LOC, f));
fs.writeFileSync(path.join(dir, 'LICENSES.game.txt'), [['Graphics', 'assets/0x72/LICENSE.txt'], ['Sound effects', 'assets/sfx/LICENSE.txt'], ['Fonts (Galmuri)', 'assets/fonts/OFL.txt'], ['Effects (pixelfx)', 'js/vendor/pixelfx/LICENSE']].map(([t, f]) => `===== ${t} =====\r\n${fs.readFileSync(path.join(PUB, f), 'utf8').replace(/\r?\n/g, '\r\n')}`).join('\r\n\r\n'));
console.log(dir);

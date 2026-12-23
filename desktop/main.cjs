// 윈도우 실행 파일(Electron)의 시작 파일. 게임은 public/ 그대로이고 여기서는 창 하나를 띄워 파일을 건네주기만 한다
const { app, BrowserWindow, protocol, ipcMain, Menu, session } = require('electron');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, 'game');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', txt: 'text/plain; charset=utf-8', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', ogg: 'audio/ogg', mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2' };
// 저장(localStorage)은 이 주소 앞에 쌓인다 → 이름을 바꾸면 산 사람의 저장이 사라진다. 바꾸지 말 것
const SCHEME = 'arche', HOME = `${SCHEME}://game/index.html`;
protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.setName('ARCHE');
app.setPath('userData', path.join(app.getPath('appData'), 'ARCHE')); // 저장 자리도 언제나 같게
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win = null;
const cfgFile = () => path.join(app.getPath('userData'), 'window.json');
const cfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch { return {}; } };
const setFull = (on) => { win.setFullScreen(on); try { fs.writeFileSync(cfgFile(), JSON.stringify({ full: on })); } catch { /* 못 써도 게임은 된다 */ } };

async function serve(req) {
  const rel = decodeURIComponent(new URL(req.url).pathname), file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
  let buf; try { buf = await fs.promises.readFile(file); } catch { return new Response('', { status: 404 }); }
  const headers = { 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); // 영상 되감기(되풀이)는 조각으로 달라고 한다
  if (m && +m[1] < buf.length) { const a = +m[1], b = m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1; return new Response(buf.subarray(a, b + 1), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${a}-${b}/${buf.length}`, 'Content-Length': String(b - a + 1) } }); }
  return new Response(buf, { headers: { ...headers, 'Content-Length': String(buf.length) } });
}

function open() {
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 960, minHeight: 540, title: 'ARCHE', backgroundColor: '#000000', show: false, fullscreen: cfg().full !== false, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged } });
  win.once('ready-to-show', () => win.show());
  win.on('page-title-updated', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(`${SCHEME}://game/`)) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || (k.alt && k.key === 'Enter'))) { e.preventDefault(); setFull(!win.isFullScreen()); } });
  win.on('closed', () => { win = null; });
  win.loadURL(HOME);
}

if (!app.requestSingleInstanceLock()) app.quit(); // 두 번 켜면 저장이 엇갈린다 → 먼저 켠 창을 앞으로
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle(SCHEME, serve);
    ipcMain.on('quit', () => win?.close());
    ipcMain.on('full', (_, on) => win && setFull(!!on));
    ipcMain.on('isFull', (e) => { e.returnValue = !!win?.isFullScreen(); });
    open();
  });
  app.on('before-quit', () => session.defaultSession.flushStorageData());
  app.on('window-all-closed', () => app.quit());
}

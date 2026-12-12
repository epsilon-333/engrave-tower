// 정적 파일 서버 + 온라인 중계(WebSocket, /ws).
// 온라인: 같은 지도(바깥 세계 · 파티의 탑 층)에 있는 사람끼리 위치 · 채팅을 나누고, 1:1 결투 · 파티 · 길드를 중계한다.
// 싸움 계산은 각자의 브라우저가 하고 서버는 메시지를 상대에게 건네주기만 한다 (외부 패키지 없이 직접 만든 WebSocket).
// 길드는 server-data/guilds.json 에 남는다 (서버가 새로 떠서 파일이 없어져도 길드원의 저장에 남은 길드로 되살린다).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const PORT = process.env.PORT || 5180;
const HOST = process.env.RENDER ? '0.0.0.0' : undefined;
const ROOT = path.join(__dirname, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2',
  '.mjs': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.md': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};
const ZIP = new Set(['.html', '.js', '.mjs', '.css', '.json', '.txt', '.svg', '.md', '.webmanifest']); // 글자 파일은 gzip으로 눌러 보낸다 (JS만 5MB)
// 파일 캐시: 바뀌지 않았으면 디스크를 다시 읽지 않고, 브라우저가 이미 가진 파일이면 304 (매번 11MB를 통째로 받던 것 → 바뀐 것만)
const fileCache = new Map(); // 경로 → { mtime, size, etag, buf, gz }
function serveFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file), etag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
    const head = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: etag };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); return res.end(); }
    const gzOk = ZIP.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const done = (c) => {
      const body = gzOk && c.gz ? c.gz : c.buf;
      if (gzOk && c.gz) { head['Content-Encoding'] = 'gzip'; head.Vary = 'Accept-Encoding'; }
      head['Content-Length'] = body.length;
      res.writeHead(200, head); res.end(req.method === 'HEAD' ? undefined : body);
    };
    const c = fileCache.get(file);
    if (c && c.etag === etag) return done(c);
    fs.readFile(file, (err2, buf) => {
      if (err2) { res.writeHead(404); return res.end('not found'); }
      const entry = { etag, buf, gz: ZIP.has(ext) && buf.length > 1024 ? zlib.gzipSync(buf, { level: 6 }) : null };
      if (buf.length < 4 * 1024 * 1024) fileCache.set(file, entry); // 아주 큰 파일은 담아 두지 않는다
      done(entry);
    });
  });
}

// 도트 편집기 저장 (2026-12-12): 그림 시트 전체 PNG → public/assets/custom/<img> · 고친 몬스터 칸 → art/edit/<id>.png (tools/mon_cut.py가 다시 잘라도 이 그림을 쓴다)
// 배포 서버(Render)나 다른 컴퓨터에서 온 요청은 받지 않는다
function pixelSave(req, res) {
  const no = (code, msg) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(msg); };
  const ip = req.socket.remoteAddress || '';
  if (process.env.RENDER || !/^(::1|127\.0\.0\.1|::ffff:127\.0\.0\.1)$/.test(ip)) return no(403, '내 컴퓨터에서 띄운 서버에서만 저장할 수 있어요');
  if (req.method !== 'POST') return no(405, 'POST');
  let size = 0; const parts = [];
  req.on('data', (c) => { size += c.length; if (size > 8 * 1024 * 1024) { req.destroy(); return; } parts.push(c); });
  req.on('end', () => {
    try {
      const b = JSON.parse(Buffer.concat(parts).toString('utf8'));
      if (!/^u_[A-Za-z0-9]+$/.test(b.id || '') || !/^[a-z0-9_]+\.png$/.test(b.img || '')) return no(400, '이름이 이상해요');
      const sheet = path.join(ROOT, 'assets', 'custom', b.img);
      if (!fs.existsSync(sheet)) return no(404, '그림 시트가 없어요');
      const png = (s) => { const buf = Buffer.from(String(s).replace(/^data:image\/png;base64,/, ''), 'base64'); if (buf.slice(1, 4).toString() !== 'PNG') throw new Error('png'); return buf; };
      const sheetBuf = png(b.sheet), partBuf = png(b.part);
      const dir = path.join(__dirname, 'art', 'edit'); fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(sheet, sheetBuf); fs.writeFileSync(path.join(dir, b.id + '.png'), partBuf);
      fileCache.delete(sheet);
      no(200, 'ok');
    } catch (e) { no(400, '저장하지 못했어요: ' + e.message); }
  });
}

const server = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end('bad request'); } // 잘못된 주소 하나로 서버가 꺼지지 않게
  if (url === '/') url = '/index.html';
  if (url === '/pixel/save') return pixelSave(req, res); // 도트 편집기 (pixel.html) 저장: 내 컴퓨터에서 띄운 서버에서만
  if (url === '/online') { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(JSON.stringify({ online: clients.size })); }
  const file = path.normalize(path.join(ROOT, url));
  const rel = path.relative(ROOT, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) { res.writeHead(403); return res.end(); } // public 밖(옆 폴더 포함)으로 나가지 못하게
  serveFile(req, res, file);
});
server.keepAliveTimeout = 65000; // 앞단 프록시(Render)보다 길게: 연결이 중간에 끊겨 파일 받기가 실패하지 않게
server.headersTimeout = 66000;

// ───── WebSocket (RFC 6455): 손 맞잡기 · 글자 프레임 · 핑 · 닫기만 ─────
const clients = new Map(); // id → { sock, buf, name, race, cls, weapon, lv, map, x, y, dir, mo, duel }
let nextId = 1, nextDuel = 1;
const MAX_MSG = 64 * 1024; // 파티 탑의 몬스터 상황(방장 → 동료)이 가장 크다
function frame(op, data) {
  const n = data.length;
  const head = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : (() => { const h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); return h; })();
  return Buffer.concat([head, data]);
}
function send(c, msg) {
  if (!c || c.closed) return;
  const q = c.sock.writableLength || 0;
  if (q > 4 * 1024 * 1024) { drop(c); return; } // 받지 못하고 쌓이기만 하는 연결: 서버 메모리가 차서 모두가 느려지지 않게 끊는다
  if (q > 256 * 1024 && msg.t === 'pos') return; // 느린 연결에는 위치(가장 많은 메시지)부터 건너뛴다
  try { c.sock.write(frame(0x1, Buffer.from(JSON.stringify(msg)))); } catch { /* 끊긴 연결 */ }
}
function drop(c) {
  if (c.closed) return;
  c.closed = true; clients.delete(c.id);
  if (c.map) toMap(c.map, { t: 'leave', id: c.id }, c);
  if (c.duel) { const o = clients.get(c.duel.opp); if (o) { send(o, { t: 'dend', reason: 'left' }); o.duel = null; } }
  if (c.trade) { const o = clients.get(c.trade); if (o) { send(o, { t: 'tradeCancel', from: c.id }); o.trade = null; } }
  partyLeave(c);
  const g = c.guild && guilds[c.guild];
  if (g) { if (g.members[c.uid]) g.members[c.uid].seen = Date.now(); saveGuilds(); guildSync(g); }
  try { c.sock.destroy(); } catch { /* 이미 닫힘 */ }
}

// ───── 파티 (최대 4명 · 서버가 켜져 있는 동안만) ─────
const parties = new Map();
let nextParty = 1;
const PARTY_MAX = 4;
const partyOf = (c) => (c.party ? parties.get(c.party) : null);
function partyCast(pt, msg, except) { for (const id of pt.members) { const o = clients.get(id); if (o && o !== except) send(o, msg); } }
function partySync(pt) {
  if (!pt) return;
  const list = pt.members.map((id) => clients.get(id)).filter(Boolean);
  partyCast(pt, { t: 'party', id: pt.id, leader: pt.leader, members: list.map((o) => ({ id: o.id, name: o.name, race: o.race, lv: o.lv, map: o.map })) });
  for (const o of list) pinfo(o);
}
function partyLeave(c, why) {
  const pt = partyOf(c); if (!pt) return;
  pt.members = pt.members.filter((id) => id !== c.id); c.party = null;
  if (!c.closed) { send(c, { t: 'party', id: null, why }); pinfo(c); }
  if (pt.members.length <= 1) { // 혼자 남으면 파티는 흩어진다
    for (const id of pt.members) { const o = clients.get(id); if (o) { o.party = null; send(o, { t: 'party', id: null, why: '파티가 흩어졌다' }); pinfo(o); } }
    parties.delete(pt.id); return;
  }
  if (pt.leader === c.id) pt.leader = pt.members[0];
  partySync(pt);
}

// ───── 길드 (파일에 남는다) ─────
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'server-data'), GUILD_FILE = path.join(DATA_DIR, 'guilds.json');
// 파일 쓰기: 임시 파일에 다 쓴 뒤 이름을 바꾼다 (쓰는 중에 서버가 꺼져도 반쯤 쓴 깨진 파일이 남지 않게) · 바로 전 것은 .bak 으로
function readJson(file, def) {
  for (const f of [file, file + '.bak']) { try { const v = JSON.parse(fs.readFileSync(f, 'utf8')); if (v && typeof v === 'object') { if (f !== file) console.warn('깨진 파일 대신 백업을 읽었다:', f); return v; } } catch { /* 없거나 깨짐: 다음 */ } }
  return def;
}
const writing = new Map(); // 파일 → 쓰는 중에 또 쓸 내용
function writeJson(file, data, cb) {
  const text = JSON.stringify(data);
  if (writing.has(file)) { writing.set(file, text); return; }
  writing.set(file, null);
  const go = (t) => fs.mkdir(DATA_DIR, { recursive: true }, () => {
    const tmp = file + '.tmp';
    fs.writeFile(tmp, t, (err) => {
      if (err) { console.warn('저장 실패:', file, err.message); return next(); }
      fs.copyFile(file, file + '.bak', () => fs.rename(tmp, file, (err2) => { if (err2) console.warn('저장 실패:', file, err2.message); next(); }));
    });
  });
  const next = () => { const more = writing.get(file); if (more != null) { writing.set(file, null); go(more); } else { writing.delete(file); cb?.(); } };
  go(text);
}
function writeJsonSync(file, data) { try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(data)); fs.renameSync(file + '.tmp', file); } catch (e) { console.warn('저장 실패:', file, e.message); } }
let guilds = readJson(GUILD_FILE, {});
// 바뀌면 바로 쓴다 (쓰는 중에 또 바뀌면 끝난 뒤 한 번 더) · 서버가 꺼질 때도 한 번 쓴다
function saveGuilds() { writeJson(GUILD_FILE, guilds); }
// 서버가 꺼질 때(새 버전 배포 · 재시작) 길드 · 랭킹 · 섬의 역사 · 운영자 보상을 모두 써 두고 끈다 (예전엔 길드만 → 마지막 5초의 랭킹이 사라졌다)
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { writeJsonSync(GUILD_FILE, guilds); writeJsonSync(RANK_FILE, ranking); writeJsonSync(WORLD_FILE, shared); writeJsonSync(GRANT_FILE, grants); process.exit(0); });
// 메시지 하나를 처리하다 생긴 오류로 서버 전체가 꺼지지 않게 (모두의 접속이 끊기고 저장이 날아가던 것)
process.on('uncaughtException', (e) => console.error('오류 (서버는 계속):', e?.stack || e));
process.on('unhandledRejection', (e) => console.error('오류 (서버는 계속):', e?.stack || e));
const RANKS = ['leader', 'officer', 'member'];

// ───── 랭킹: 돈 · 각인의 탑 최고 층 · 레이드 최단 처치 시간 (저장마다 하나 · 파일에 남는다) ─────
// 함께 쓰는 섬의 역사: 고위 관계자의 생사(직책은 남고 사람은 바뀐다) · 연대기
const WORLD_FILE = path.join(DATA_DIR, 'world.json');
let shared = { officials: {}, chronicle: [] };
shared = { officials: {}, chronicle: [], ...readJson(WORLD_FILE, {}) };
let sharedDirty = false;
setInterval(() => { if (!sharedDirty) return; sharedDirty = false; writeJson(WORLD_FILE, shared); }, 5000);
const RANK_FILE = path.join(DATA_DIR, 'ranking.json');
let ranking = {};
ranking = readJson(RANK_FILE, {});
let rankDirty = false;
setInterval(() => { if (!rankDirty) return; rankDirty = false; writeJson(RANK_FILE, ranking); }, 5000);
function rankBoard() {
  const all = Object.values(ranking);
  const top = (key, desc = true, n = 20) => all.filter((r) => key(r) != null && key(r) > 0).sort((a, b) => (desc ? key(b) - key(a) : key(a) - key(b))).slice(0, n).map((r) => ({ name: r.name, race: r.race, v: key(r) }));
  const raid = {}; for (const id of ['golem', 'queen', 'dragon']) raid[id] = top((r) => r.raid?.[id], false);
  return { t: 'rank', gold: top((r) => r.gold), tower: top((r) => r.tower), raid };
}
// 운영자 보상: 운영자가 준 물건을 받는 사람(uid 또는 계정 이름)마다 적어 두었다가, 접속해 있으면 바로 · 아니면 다음 접속 때 건넨다
// 받는 쪽이 받았다고 알려 주면(grantOk) 지운다 — 교환이 아니라서 운영자의 가방에서 빠지지 않는다
const GRANT_FILE = path.join(DATA_DIR, 'grants.json');
let grants = {};
grants = readJson(GRANT_FILE, {});
const saveGrants = () => writeJson(GRANT_FILE, grants);
// shortcut: 계정 이름으로 맡긴 보상은 그 이름으로 먼저 접속한 사람이 받는다 (서버가 계정 로그인을 확인하지 않는다) — 서버가 로그인을 직접 확인하게 되면 그때 막는다
const grantKeys = (c) => [c.uid, c.name && c.name !== '여행자' ? 'name:' + c.name.toLowerCase() : null].filter(Boolean);
function grantDeliver(c) { for (const k of grantKeys(c)) for (const g of grants[k] || []) send(c, { t: 'grant', ...g }); }
// 운영자: 서버 설정(ADMIN_KEY)의 열쇠를 아는 「운영자」만
const ADMIN_KEY = process.env.ADMIN_KEY || '';
const guildByName = (name) => Object.values(guilds).find((g) => g.name.toLowerCase() === name.toLowerCase());
const canManage = (g, uid) => ['leader', 'officer'].includes(g?.members[uid]?.rank);
// 공개 번호: 길드 창에는 uid 대신 이것을 보낸다 (uid는 저장의 비밀 열쇠 — 알면 그 사람으로 접속할 수 있다)
const PUB_SALT = process.env.PUB_SALT || crypto.randomBytes(16).toString('hex');
const pubUid = (uid) => crypto.createHash('sha256').update(PUB_SALT + uid).digest('hex').slice(0, 16);
const uidOfPub = (g, pid) => Object.keys(g?.members || {}).find((u) => pubUid(u) === pid);
function guildState(g, forUid) {
  const on = new Set([...clients.values()].filter((o) => o.guild === g.id).map((o) => o.uid));
  const members = Object.entries(g.members).map(([uid, m]) => ({ uid: pubUid(uid), me: uid === forUid, name: m.name, rank: m.rank, race: m.race, lv: m.lv, online: on.has(uid), seen: m.seen || 0 }))
    .sort((a, b) => RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank) || b.online - a.online || b.lv - a.lv);
  return { t: 'guild', id: g.id, name: g.name, notice: g.notice || '', members };
}
function guildSync(g) { for (const o of clients.values()) if (o.guild === g.id) send(o, guildState(g, o.uid)); }
function guildJoin(c, g, rank) {
  g.members[c.uid] = { name: c.name, rank, race: c.race, lv: c.lv, seen: Date.now() };
  c.guild = g.id; saveGuilds(); guildSync(g); pinfo(c);
}
function guildRemove(g, uid, why) {
  const was = g.members[uid]; if (!was) return;
  delete g.members[uid];
  for (const o of clients.values()) if (o.uid === uid && o.guild === g.id) { o.guild = null; send(o, { t: 'guild', id: null, why }); pinfo(o); }
  const rest = Object.entries(g.members);
  if (!rest.length) { delete guilds[g.id]; saveGuilds(); return; }
  if (was.rank === 'leader') { // 길드장이 나가면 부길드장 → 가장 오래된 길드원이 잇는다
    const next = rest.find(([, m]) => m.rank === 'officer') || rest[0];
    next[1].rank = 'leader';
  }
  saveGuilds(); guildSync(g);
}
// 받침에 따라 이/가 (한글이 아니면 이(가))
const iga = (s) => { const c = String(s).charCodeAt(String(s).length - 1) - 0xac00; return c >= 0 && c < 11172 ? s + (c % 28 ? "이" : "가") : s + "이(가)"; };
const pub = (c) => ({ id: c.id, admin: !!c.admin, name: c.name, race: c.race, cls: c.cls, weapon: c.weapon, lv: c.lv, x: c.x, y: c.y, dir: c.dir, mo: c.mo, duel: !!c.duel, party: c.party || 0, gname: (c.guild && guilds[c.guild]?.name) || '' });
function toMap(map, msg, except) { for (const o of clients.values()) if (o.map === map && o !== except) send(o, msg); }
// 파티 · 길드가 바뀌면 같은 지도의 사람에게 (이름표 · 초대 버튼)
function pinfo(c) { if (c && !c.closed && c.map) toMap(c.map, { t: 'pinfo', id: c.id, party: c.party || 0, gname: (c.guild && guilds[c.guild]?.name) || '' }, c); }
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);

server.on('upgrade', (req, sock) => {
  if (req.url.split('?')[0] !== '/ws' || !req.headers['sec-websocket-key']) { sock.destroy(); return; }
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write(['HTTP/1.1 101 Switching Protocols', 'Upgrade: websocket', 'Connection: Upgrade', `Sec-WebSocket-Accept: ${accept}`, '', ''].join('\r\n'));
  sock.setNoDelay(true); sock.setKeepAlive(true, 30000);
  const c = { id: nextId++, sock, buf: Buffer.alloc(0), name: '여행자', map: null, x: 0, y: 0, dir: 1, mo: '', duel: null, last: Date.now() };
  clients.set(c.id, c);
  sock.on('data', (d) => onData(c, d));
  sock.on('close', () => drop(c));
  sock.on('error', () => drop(c));
});
function onData(c, d) {
  c.buf = Buffer.concat([c.buf, d]);
  for (;;) {
    const b = c.buf;
    if (b.length < 2) return;
    const op = b[0] & 0x0f, masked = b[1] & 0x80;
    let len = b[1] & 0x7f, off = 2;
    if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (b.length < 10) return; len = Number(b.readBigUInt64BE(2)); off = 10; }
    if (len > MAX_MSG) { drop(c); return; }
    if (b.length < off + (masked ? 4 : 0) + len) return;
    const mask = masked ? b.subarray(off, off + 4) : null; if (masked) off += 4;
    const data = Buffer.from(b.subarray(off, off + len));
    if (mask) for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
    c.buf = b.subarray(off + len);
    c.last = Date.now();
    if (op === 0x8) { drop(c); return; }
    if (op === 0x9) { try { c.sock.write(frame(0xA, data)); } catch { /* 무시 */ } continue; }
    const fin = b[0] & 0x80;
    let msg = data;
    if (op === 0x1 && !fin) { c.frag = data; continue; } // 나뉘어 온 메시지: 조각을 모은다
    if (op === 0x0) { if (!c.frag) continue; c.frag = Buffer.concat([c.frag, data]); if (c.frag.length > MAX_MSG) { drop(c); return; } if (!fin) continue; msg = c.frag; c.frag = null; }
    else if (op !== 0x1) continue;
    let m; try { m = JSON.parse(msg.toString('utf8')); } catch { continue; }
    try { handle(c, m); } catch (e) { console.error('메시지 처리 오류:', m?.t, e?.message); }
  }
}
// 속도 제한: 한 사람이 1초에 보낼 수 있는 메시지 (넘치면 버린다 · 계속 넘치면 끊는다)
const RATE = { pos: 40, chron: 0.2, officialKill: 0.2, all: 120 };
function allow(c, k) {
  const now = Date.now(), b = (c.rate ||= {}), r = (b[k] ||= { n: 0, t: now });
  const per = RATE[k] || RATE.all, cap = Math.max(1, per * 2);
  r.n = Math.max(0, r.n - ((now - r.t) / 1000) * per); r.t = now;
  if (r.n + 1 > cap) return false;
  r.n += 1; return true;
}
function handle(c, m) {
  if (!m || typeof m.t !== 'string') return;
  if (!allow(c, 'all')) { c.flood = (c.flood || 0) + 1; if (c.flood > 600) drop(c); return; }
  if (RATE[m.t] && !allow(c, m.t)) return;
  switch (m.t) {
    case 'hello': { // 이름 · 종족 · 클래스 · 무기 · 레벨 · 저장마다 붙은 고유 번호(uid) · 저장에 남은 길드
      c.name = clean(m.name, 16) || '여행자'; c.race = clean(m.race, 12);
      c.admin = !!ADMIN_KEY && c.name === '운영자' && String(m.adminKey || '') === ADMIN_KEY;
      if (c.name.includes('운영자') && !c.admin) c.name = '여행자'; // 열쇠 없이 운영자 이름은 쓸 수 없다
      c.cls = clean(m.cls, 20); c.weapon = clean(m.weapon, 30); c.lv = Math.max(1, Math.min(999, Math.floor(+m.lv) || 1));
      const uid = clean(m.uid, 40);
      c.uid = uid.length >= 8 ? uid : null;
      send(c, { t: 'welcome', id: c.id, online: clients.size, admin: c.admin });
      grantDeliver(c); // 못 받은 운영자 보상
      if (c.party) partySync(partyOf(c));
      const mg = m.guild && typeof m.guild === 'object' ? m.guild : null, gid = mg && clean(mg.id, 24);
      if (!c.uid || !gid) { c.guild = null; break; }
      let g = guilds[gid];
      if (g && g.members[c.uid]) { Object.assign(g.members[c.uid], { name: c.name, race: c.race, lv: c.lv, seen: Date.now() }); c.guild = g.id; saveGuilds(); guildSync(g); pinfo(c); }
      else if (!g || g.recovered) { // 서버에 없는 길드(서버가 새로 떴다): 저장에 남은 길드로 되살린다
        const name = clean(mg.name, 12).trim();
        if (!g && (!name || guildByName(name))) { c.guild = null; send(c, { t: 'guild', id: null, why: '길드 기록을 찾을 수 없다' }); break; }
        if (!g) g = guilds[gid] = { id: gid, name, notice: '', created: Date.now(), members: {}, recovered: true };
        const hasLeader = Object.values(g.members).some((x) => x.rank === 'leader');
        guildJoin(c, g, mg.rank === 'leader' && !hasLeader ? 'leader' : mg.rank === 'officer' ? 'officer' : 'member');
      } else { c.guild = null; send(c, { t: 'guild', id: null, why: '길드에서 내보내졌다' }); }
      break;
    }
    case 'map': { // 다른 지도로 옮겼다 (null이면 혼자만의 곳: 집 · 던전 · 탑)
      const map = m.map ? clean(m.map, 20) : null;
      if (c.map === map) break;
      if (c.map) toMap(c.map, { t: 'leave', id: c.id }, c);
      c.map = map; c.x = +m.x || 0; c.y = +m.y || 0;
      if (map) { toMap(map, { t: 'join', p: pub(c) }, c); send(c, { t: 'players', list: [...clients.values()].filter((o) => o !== c && o.map === map).map(pub) }); }
      if (c.party) partySync(partyOf(c)); // 파티 창에 어디 있는지
      break;
    }
    case 'pos':
      c.x = +m.x || 0; c.y = +m.y || 0; c.dir = m.dir < 0 ? -1 : 1; c.mo = clean(m.mo, 16);
      if (c.map) toMap(c.map, { t: 'pos', id: c.id, x: c.x, y: c.y, dir: c.dir, mo: c.mo }, c);
      break;
    case 'chat': {
      const text = clean(String(m.text ?? "").replace(/<\/?[a-z][^>]*>/gi, ""), 120).trim(); if (!text) break;
      const now = Date.now(); if (now - (c.chatT || 0) < 600) break; c.chatT = now; // 도배 막기
      const ch = m.ch === 'party' && c.party ? 'party' : m.ch === 'guild' && c.guild ? 'guild' : 'all';
      const msg = { t: 'chat', id: c.id, name: c.name, text, ch };
      if (ch === 'party') partyCast(partyOf(c), msg);
      else if (ch === 'guild') { for (const o of clients.values()) if (o.guild === c.guild) send(o, msg); }
      else for (const o of clients.values()) send(o, msg);
      break;
    }
    // ── 교환 (두 사람이 내놓을 것을 정하고 둘 다 확정하면 각자의 화면이 주고받는다) ──
    case 'tradeInvite': {
      const o = clients.get(+m.to), now = Date.now();
      if (now - (c.tInvT || 0) < 1000) break; c.tInvT = now;
      if (!o || o === c || o.trade || c.trade) { send(c, { t: 'tradeNo', reason: o?.trade ? '상대가 교환 중이다' : '상대를 찾을 수 없다' }); break; }
      c.tInv = o.id; send(o, { t: 'tradeInvite', from: c.id, name: c.name });
      break;
    }
    case 'tradeAnswer': {
      const o = clients.get(+m.to);
      if (!o || o.tInv !== c.id) break;
      o.tInv = null;
      if (!m.ok) { send(o, { t: 'tradeNo', reason: `${iga(c.name)} 거절했다` }); break; }
      if (o.trade || c.trade) break;
      o.trade = c.id; c.trade = o.id;
      send(o, { t: 'tradeStart', with: c.id, name: c.name }); send(c, { t: 'tradeStart', with: o.id, name: o.name });
      break;
    }
    case 'tradeOffer': case 'tradeConfirm': { const o = c.trade && clients.get(c.trade); if (o) send(o, { ...m, from: c.id }); break; }
    case 'tradeCancel': case 'tradeDone': { const o = c.trade && clients.get(c.trade); if (o) { send(o, { t: m.t, from: c.id }); o.trade = null; } c.trade = null; break; }
    // ── 랭킹 ──
    case 'rankSet': { // 내 기록 (돈 · 탑 최고 층 · 레이드 최단 시간)
      if (!c.uid) break;
      const r = (ranking[c.uid] ||= { raid: {} });
      r.name = c.name; r.race = c.race; r.gold = Math.max(0, Math.min(1e9, +m.gold || 0)); r.tower = Math.max(r.tower || 0, Math.min(100, Math.floor(+m.tower) || 0));
      for (const id of ['golem', 'queen', 'dragon']) { const v = +m.raid?.[id]; if (v > 0 && (!r.raid[id] || v < r.raid[id])) r.raid[id] = Math.round(v); }
      r.at = Date.now(); rankDirty = true;
      break;
    }
    case 'rankGet': send(c, rankBoard()); break;
    // ── 함께 쓰는 섬의 역사 ──
    case 'worldGet': send(c, { t: 'worldState', officials: shared.officials, chronicle: shared.chronicle }); break;
    case 'officialKill': { // 누군가 고위 관계자를 쓰러뜨렸다 → 모두에게 자리가 비어 보인다
      const id = clean(m.id, 24), gen = Math.max(1, Math.min(9999, +m.gen || 1));
      if (!id) break;
      const cur = shared.officials[id];
      if (!cur || gen >= cur.gen) { shared.officials[id] = { gen, deadAt: Date.now() }; sharedDirty = true; }
      for (const o of clients.values()) send(o, { t: 'worldState', officials: shared.officials });
      break;
    }
    case 'chron': { // 연대기 한 줄
      const text = clean(m.text, 160); if (!text) break;
      const entry = { t: Date.now(), text }; shared.chronicle.unshift(entry); shared.chronicle.length = Math.min(shared.chronicle.length, 120); sharedDirty = true;
      for (const o of clients.values()) if (o !== c) send(o, { t: 'chron', entry });
      break;
    }
    // ── 운영자 ──
    case 'adminList': {
      if (!c.admin) break;
      const list = [...clients.values()].map((o) => ({ ...pub(o), uid: o.uid, map: o.map, guild: (o.guild && guilds[o.guild]?.name) || '', partyN: o.party ? parties.get(o.party)?.members.length : 0, rank: o.uid ? ranking[o.uid] || null : null, idle: Math.round((Date.now() - o.last) / 1000) }));
      send(c, { t: 'adminList', list, online: clients.size, guilds: Object.keys(guilds).length, ranked: Object.keys(ranking).length });
      break;
    }
    case 'adminInfo': { // 한 사람의 자세한 정보 (그 사람의 화면에 물어본다)
      if (!c.admin) break;
      const o = clients.get(+m.id); if (o) send(o, { t: 'adminAsk', from: c.id });
      break;
    }
    case 'adminGrant': { // 운영자 보상 주기: to(접속한 사람 번호) 또는 name(계정 이름 — 접속하지 않아도 된다)
      if (!c.admin) break;
      const item = clean(m.item, 40), note = clean(m.note, 80), o = m.to != null ? clients.get(+m.to) : null, name = clean(m.name, 16).trim();
      if (!item || (!o && !name)) { send(c, { t: 'adminGrantRes', ok: false, why: '받을 사람이나 물건이 없다' }); break; }
      const key = o ? o.uid || (o.name !== '여행자' ? 'name:' + o.name.toLowerCase() : null) : 'name:' + name.toLowerCase();
      const g = { gid: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, item, note, at: Date.now() };
      if (key) { (grants[key] ||= []).push(g); saveGrants(); }
      const live = o || [...clients.values()].find((x) => grantKeys(x).includes(key));
      if (live) send(live, { t: 'grant', ...g });
      send(c, { t: 'adminGrantRes', ok: true, who: o ? o.name : name, item, now: !!live, kept: !!key });
      break;
    }
    case 'grantOk': { // 받았다: 목록에서 지운다
      const gid = clean(m.gid, 24); let changed = false;
      for (const k of grantKeys(c)) if (grants[k]) { const n = grants[k].length; grants[k] = grants[k].filter((g) => g.gid !== gid); if (grants[k].length !== n) changed = true; if (!grants[k].length) delete grants[k]; }
      if (changed) saveGrants();
      break;
    }
    case 'adminReply': { const o = clients.get(+m.to); if (o?.admin) send(o, { t: 'adminInfo', id: c.id, info: m.info }); break; }
    // ── 파티 ──
    case 'partyInvite': {
      const o = clients.get(+m.to), pt = partyOf(c), now = Date.now();
      if (now - (c.pInvT || 0) < 1000) break; c.pInvT = now;
      const why = !o || o === c ? '상대를 찾을 수 없다' : o.party ? `${iga(o.name)} 이미 파티에 있다` : pt && pt.leader !== c.id ? '파티장만 초대할 수 있다' : pt && pt.members.length >= PARTY_MAX ? `파티는 ${PARTY_MAX}명까지` : null;
      if (why) { send(c, { t: 'partyNo', reason: why }); break; }
      c.pInv = o.id;
      send(o, { t: 'partyInvite', from: c.id, name: c.name, race: c.race, lv: c.lv });
      break;
    }
    case 'partyAnswer': {
      const o = clients.get(+m.to);
      if (!o || o.pInv !== c.id) break;
      o.pInv = null;
      if (!m.ok) { send(o, { t: 'partyNo', reason: `${iga(c.name)} 거절했다` }); break; }
      if (c.party) break;
      let pt = partyOf(o);
      if (!pt) { pt = { id: nextParty++, leader: o.id, members: [o.id] }; parties.set(pt.id, pt); o.party = pt.id; }
      if (pt.members.length >= PARTY_MAX) { send(c, { t: 'partyNo', reason: '파티가 가득 찼다' }); break; }
      pt.members.push(c.id); c.party = pt.id;
      partySync(pt);
      break;
    }
    case 'partyLeave': partyLeave(c); break;
    case 'partyKick': {
      const pt = partyOf(c), o = clients.get(+m.id);
      if (pt && pt.leader === c.id && o && o.party === pt.id && o !== c) partyLeave(o, '파티에서 내보내졌다');
      break;
    }
    case 'partyLead': {
      const pt = partyOf(c), o = clients.get(+m.id);
      if (pt && pt.leader === c.id && o && o.party === pt.id) { pt.leader = o.id; partySync(pt); }
      break;
    }
    case 'co': { // 파티끼리 함께 오르는 탑: 방장 ↔ 동료 (to가 있으면 그 사람에게만)
      const pt = partyOf(c); if (!pt) break;
      const out = { ...m, from: c.id };
      if (m.to) { const o = clients.get(+m.to); if (o && o.party === pt.id) send(o, out); }
      else partyCast(pt, out, c);
      break;
    }
    // ── 길드 ──
    case 'guildCreate': {
      const name = clean(m.name, 12).trim();
      if (!c.uid) { send(c, { t: 'guildNo', reason: '저장 정보가 없어 길드를 만들 수 없다' }); break; }
      if (c.guild) { send(c, { t: 'guildNo', reason: '이미 길드에 있다' }); break; }
      if (name.length < 2) { send(c, { t: 'guildNo', reason: '길드 이름은 두 글자 이상' }); break; }
      if (guildByName(name)) { send(c, { t: 'guildNo', reason: '같은 이름의 길드가 있다' }); break; }
      const g = { id: crypto.randomBytes(6).toString('hex'), name, notice: '', created: Date.now(), members: {} };
      guilds[g.id] = g;
      guildJoin(c, g, 'leader');
      send(c, { t: 'guildMade', name });
      break;
    }
    case 'guildInvite': {
      const g = c.guild && guilds[c.guild], o = clients.get(+m.to), now = Date.now();
      if (now - (c.gInvT || 0) < 1000) break; c.gInvT = now;
      const why = !g ? '길드가 없다' : !canManage(g, c.uid) ? '길드장 · 부길드장만 초대할 수 있다' : !o || o === c ? '상대를 찾을 수 없다' : !o.uid ? '상대가 길드에 들 수 없다' : o.guild ? `${iga(o.name)} 이미 길드에 있다` : null;
      if (why) { send(c, { t: 'guildNo', reason: why }); break; }
      c.gInv = o.id;
      send(o, { t: 'guildInvite', from: c.id, name: c.name, guild: g.name });
      break;
    }
    case 'guildAnswer': {
      const o = clients.get(+m.to), g = o?.guild && guilds[o.guild];
      if (!o || o.gInv !== c.id) break;
      o.gInv = null;
      if (!m.ok) { send(o, { t: 'guildNo', reason: `${iga(c.name)} 거절했다` }); break; }
      if (!g || c.guild || !c.uid) break;
      guildJoin(c, g, 'member');
      break;
    }
    case 'guildLeave': { const g = c.guild && guilds[c.guild]; if (g) guildRemove(g, c.uid, '길드에서 나왔다'); break; }
    case 'guildKick': {
      const g = c.guild && guilds[c.guild], uid = uidOfPub(g, clean(m.uid, 40)), t = uid && g?.members[uid];
      if (!t || uid === c.uid || !canManage(g, c.uid) || t.rank === 'leader' || (t.rank === 'officer' && g.members[c.uid].rank !== 'leader')) break;
      guildRemove(g, uid, '길드에서 내보내졌다');
      break;
    }
    case 'guildRank': { // 길드장: 부길드장 세우기 · 내리기 · 길드장 넘기기
      const g = c.guild && guilds[c.guild], uid = uidOfPub(g, clean(m.uid, 40)), t = uid && g?.members[uid];
      if (!t || uid === c.uid || g.members[c.uid]?.rank !== 'leader') break;
      if (m.rank === 'leader') { t.rank = 'leader'; g.members[c.uid].rank = 'officer'; }
      else if (m.rank === 'officer' || m.rank === 'member') t.rank = m.rank;
      saveGuilds(); guildSync(g);
      break;
    }
    case 'guildNotice': {
      const g = c.guild && guilds[c.guild];
      if (!g || !canManage(g, c.uid)) break;
      g.notice = clean(m.text, 80); saveGuilds(); guildSync(g);
      break;
    }
    case 'duelInvite': { // 결투 신청 → 상대에게
      const o = clients.get(+m.to);
      if (!o || o.duel || c.duel || o === c) { send(c, { t: 'duelNo', reason: o?.duel ? '상대가 결투 중이다' : '상대를 찾을 수 없다' }); break; }
      c.invited = o.id;
      send(o, { t: 'duelInvite', from: c.id, name: c.name, race: c.race, lv: c.lv });
      break;
    }
    case 'duelAnswer': {
      const o = clients.get(+m.to);
      if (!o || o.invited !== c.id || o.duel || c.duel) break;
      o.invited = null;
      if (!m.ok) { send(o, { t: 'duelNo', reason: `${iga(c.name)} 거절했다` }); break; }
      const id = nextDuel++;
      o.duel = { id, opp: c.id, side: 0 }; c.duel = { id, opp: o.id, side: 1 };
      send(o, { t: 'duelStart', id, side: 0, opp: { ...pub(c), maxHp: +m.maxHp || 100 } });
      send(c, { t: 'duelStart', id, side: 1, opp: { ...pub(o), maxHp: +m.oppHp || 100 } });
      break;
    }
    case 'duelHp': // 시작할 때 내 최대 체력을 상대에게
    case 'dstate': case 'dhit': case 'dskill': case 'dproj': { // 결투 중: 상대에게 그대로
      if (!c.duel) break;
      const o = clients.get(c.duel.opp); if (!o) break;
      send(o, { ...m, from: c.id });
      break;
    }
    case 'dend': { // 졌다(또는 나갔다)
      if (!c.duel) break;
      const o = clients.get(c.duel.opp);
      if (o) { send(o, { t: 'dend', loser: m.win ? o.id : c.id, reason: String(m.reason || 'down').slice(0, 8) }); o.duel = null; }
      c.duel = null;
      break;
    }
  }
}
// 오래 말이 없는 연결은 정리한다
// 서버가 25초마다 핑을 보낸다: 브라우저가 알아서 퐁으로 답하므로 뒤로 간 창(타이머가 느려진다)도 끊기지 않고, 앞단 프록시가 조용한 연결을 끊지 않는다
// 2분 동안 아무 답이 없으면 정말 끊긴 연결로 보고 정리한다 (예전 1분: 뒤로 간 창 · 느린 휴대폰 망이 자꾸 끊겼다)
setInterval(() => { const now = Date.now(); for (const c of clients.values()) { if (now - c.last > 120000) { drop(c); continue; } try { c.sock.write(frame(0x9, Buffer.alloc(0))); } catch { drop(c); } } }, 25000);

server.listen(PORT, HOST, () => console.log(`각인의 탑: http://localhost:${PORT}`));

// 로그인 + 서버 저장
// 1) claude.ai 공유 페이지: 보는 사람의 Claude 계정 (user / db 기능)
// 2) 일반 웹(Render 등): 아이디·비밀번호 계정 (Supabase DB 함수)
// 어느 쪽도 안 되면 브라우저 저장만 사용
const SUPABASE_URL = 'https://mfsnnsargtvxedmawpkp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_tL_9GLvGGo0ndLQYBULpjQ_UAt-uPz7'; // 공개용 키 (DB 함수 호출만 가능)
const TOKEN_KEY = 'et-token';

const listeners = new Set();
export const cloud = { mode: 'local', state: 'local', name: '', avatar: '', id: null };
// state: local | connecting | ready | saving | saved | error | readonly | expired | stale
// expired: 다른 기기 로그인 · 만료로 세션이 끊김 → 저장을 버리지 않고 들고 있다가 다시 로그인하면 올린다
// stale: 같은 브라우저의 다른 창이 더 새 진행을 저장했다 → 이 창은 서버에 쓰지 않는다 (옛 진행으로 덮어쓰지 않게)
let ref = null, token = null, pending = null, writing = false, timer = null;

function emit() { for (const f of listeners) f(cloud); }
export function onCloud(f) { listeners.add(f); f(cloud); return () => listeners.delete(f); }
const within = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* 무시 */ } } };

// 응답이 끝내 안 오면(휴대폰 망이 끊긴 채 매달림) 20초 뒤 끊고 실패로 본다 — 안 그러면 「저장 중…」에서 영영 멈춘다
async function rpc(fn, args, keepalive = false) {
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const tm = ac && setTimeout(() => ac.abort(), 20000);
  let r;
  try {
    r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args), signal: ac?.signal, keepalive, // keepalive: 창을 닫는 중에도 끝까지 보낸다 (64KB까지)
    });
  } catch { const e = new Error('network'); e.code = 'network'; throw e; }
  finally { clearTimeout(tm); }
  const body = await r.json().catch(() => null);
  if (!r.ok) { const e = new Error(body?.message || 'network'); e.code = body?.message || 'network'; throw e; }
  return body;
}

export const isClaudePage = () => !!window.claude?.use;

// 시작 시 호출: 로그인된 상태면 서버 저장을 돌려준다 (없으면 null)
import { LAB } from './save.js';
export async function initCloud() {
  if (LAB) return null; // 체험실: 서버 저장을 쓰지 않는다
  if (isClaudePage()) {
    try {
      const use = window.claude.use;
      const [user, d] = (await within(Promise.all([use('user'), use('db')]), 6000)) || [];
      if (!user || !d) return null;
      const me = await user.me();
      if (!me.id) return null;
      cloud.mode = 'claude'; cloud.name = me.name; cloud.avatar = me.avatarUrl; cloud.id = me.id;
      ref = d.doc(`data/users/${me.id}/save`);
      const snap = await ref.get();
      cloud.state = 'ready'; emit();
      return snap.exists ? readRemote(snap.data().save || null) : null;
    } catch { return null; }
  }
  token = ls.get(TOKEN_KEY);
  if (!token) return null;
  try {
    const r = await within(rpc('game_session', { p_token: token }), 8000);
    if (!r) { reconnectLater(); return null; } // 서버가 늦다: 이 판을 저장 없이 두지 말고 뒤에서 다시 붙는다
    loggedIn(r.username);
    return readRemote(r.save || null);
  } catch (e) {
    if (e.code === 'invalid_session') { token = null; ls.set(TOKEN_KEY, null); }
    else reconnectLater();
    return null;
  }
}
// 시작할 때 서버에 못 붙었으면 10초마다 다시 해 본다. 붙으면 onReconnect(서버 저장)으로 알린다 (어느 쪽을 쓸지는 main이 정한다)
let onReconnect = null;
export function setReconnectHandler(f) { onReconnect = f; }
function reconnectLater() {
  cloud.mode = 'account'; cloud.state = 'connecting'; emit();
  const tryOnce = async () => {
    if (!token) return;
    try {
      const r = await within(rpc('game_session', { p_token: token }), 10000);
      if (!r) { setTimeout(tryOnce, 10000); return; }
      loggedIn(r.username); onReconnect?.(await readRemote(r.save || null));
    } catch (e) {
      if (e.code === 'invalid_session') { cloud.state = 'expired'; emit(); } else setTimeout(tryOnce, 10000);
    }
  };
  setTimeout(tryOnce, 3000);
}
// 세션이 끊겼을 때 다시 로그인: 들고 있던 저장을 바로 올린다
export async function relogin(username, password) {
  const r = await rpc('game_login', { p_username: username.trim(), p_password: password });
  token = r.token; ls.set(TOKEN_KEY, token); loggedIn(r.username);
  return readRemote(r.save || null);
}

function loggedIn(username) {
  cloud.mode = 'account'; cloud.name = username; cloud.id = username; cloud.avatar = ''; cloud.state = 'ready'; emit();
}

const ERR = {
  invalid_login: '아이디 또는 비밀번호가 맞지 않습니다.',
  username_taken: '이미 있는 아이디입니다.',
  bad_username: '아이디는 2~16자의 한글·영문·숫자·_ 만 쓸 수 있습니다.',
  password_too_short: '비밀번호는 4자 이상이어야 합니다.',
  network: '서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.',
  save_too_large: '저장이 너무 커서 서버가 받지 않습니다.',
};
export const errorText = (e) => ERR[e?.code] || ERR.network;

// 로그인 / 회원가입: 성공하면 서버에 있던 저장(없으면 null)을 돌려준다
export async function login(username, password) {
  const r = await rpc('game_login', { p_username: username.trim(), p_password: password });
  token = r.token; ls.set(TOKEN_KEY, token); loggedIn(r.username);
  return readRemote(r.save || null);
}
export async function register(username, password) {
  const r = await rpc('game_register', { p_username: username.trim(), p_password: password });
  token = r.token; ls.set(TOKEN_KEY, token); loggedIn(r.username);
  return null;
}
export async function logout() {
  if (token) rpc('game_logout', { p_token: token }).catch(() => {});
  token = null; ls.set(TOKEN_KEY, null);
  cloud.mode = 'local'; cloud.state = 'local'; cloud.name = ''; cloud.id = null; emit();
}

// 저장 요청이 몰리면 마지막 상태만 1.5초 뒤 한 번에 쓴다
export function cloudSave(save) {
  if (LAB) return;
  if (cloud.mode === 'local' || cloud.state === 'readonly' || cloud.state === 'stale') return;
  if (cloud.id) save.acct = cloud.id; // 이 저장이 어느 계정 것인지 (같은 브라우저에서 다른 계정 진행과 섞이지 않게)
  pending = cloneSave(save);
  if (!pending) { cloud.state = 'error'; cloud.err = 'bad_save'; emit(); return; }
  if (cloud.state === 'expired' || cloud.state === 'connecting') return; // 다시 붙을 때까지 마지막 저장을 들고 있는다
  cloud.state = 'saving'; emit();
  clearTimeout(timer);
  timer = setTimeout(flush, 1500);
}
// 서버에는 저장을 gzip으로 눌러 올린다 (탐험 기록 같은 큰 칸이 많아 「save_too_large」로 거절되던 것 · 보통 10~40배 작아진다)
// 받을 때는 눌린 것이든 예전처럼 그대로든 다 읽는다
const canZip = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
export async function packSave(obj) {
  if (!obj || !canZip) return obj;
  try {
    const buf = new Uint8Array(await new Response(new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return { gz: 1, z: btoa(bin), updatedAt: obj.updatedAt || 0, level: obj.level || 1, race: obj.race, acct: obj.acct };
  } catch { return obj; }
}
export async function unpackSave(v) {
  if (!v || !v.gz) return v || null;
  if (!canZip) { const e = new Error('old_browser'); e.code = 'old_browser'; throw e; }
  const bin = atob(v.z), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return JSON.parse(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
// 서버 저장을 풀다가 실패하면(아주 옛 브라우저) 이 창은 서버에 쓰지 않는다 — 빈 저장으로 서버를 덮지 않게
async function readRemote(v) {
  try { return await unpackSave(v); } catch (e) { console.warn('서버 저장을 읽지 못함:', e); cloud.state = 'readonly'; cloud.err = e?.code || 'unpack'; emit(); return null; }
}
// 저장을 깊은 복사한다. 순환 참조처럼 JSON으로 못 바꾸는 것이 섞여도 저장이 통째로 멈추지 않게 그 부분만 뺀다
function cloneSave(save) {
  try { return JSON.parse(JSON.stringify(save)); } catch (e) { console.warn('저장 복사 실패, 문제 부분을 빼고 저장:', e); }
  try {
    const seen = new WeakSet();
    return JSON.parse(JSON.stringify(save, (k, v) => { if (typeof v === 'bigint') return Number(v); if (v && typeof v === 'object') { if (seen.has(v)) return undefined; seen.add(v); } return v; }));
  } catch { return null; }
}
// 같은 브라우저의 다른 창이 더 새 진행을 저장했다: 이 창은 더 쓰지 않는다
export function markStale() { cloud.state = 'stale'; pending = null; clearTimeout(timer); emit(); }
// 즉시 저장 (사냥 결과처럼 중요한 순간)
export function cloudSaveNow(save) { if (LAB) return; cloudSave(save); clearTimeout(timer); return flush(); }
// 창을 닫거나 다른 앱으로 넘어갈 때: 1.5초 기다리던 저장을 바로 보낸다 (예전엔 기다리는 사이 창을 닫으면 마지막 진행이 서버에 안 올라갔다)
export function cloudFlushOnHide(save) {
  if (save) cloudSave(save);
  if (!pending || cloud.mode === 'local') return;
  clearTimeout(timer);
  if (cloud.mode === 'claude') { flush(); return; }
  if (writing || cloud.state === 'expired' || cloud.state === 'connecting' || cloud.state === 'stale') return;
  const body = pending;
  packSave(body).then((packed) => {
    const json = JSON.stringify({ p_token: token, p_save: packed });
    if (json.length > 60000) { flush(); return; } // 너무 크면 keepalive가 안 된다: 보통 저장으로
    pending = null; writing = true;
    rpc('game_store', { p_token: token, p_save: packed }, true).then(() => { cloud.state = pending ? 'saving' : 'saved'; cloud.syncedAt = body?.updatedAt || 0; }, () => { pending ||= body; cloud.state = 'error'; }).finally(() => { writing = false; emit(); if (pending) flush(); });
  });
}

async function flush() {
  if (writing || !pending || cloud.state === 'expired' || cloud.state === 'connecting' || cloud.state === 'stale') return;
  writing = true;
  const body = pending; pending = null;
  try {
    const packed = await packSave(body);
    if (cloud.mode === 'claude') await ref.set({ save: packed, updatedAt: Date.now() });
    else await rpc('game_store', { p_token: token, p_save: packed });
    cloud.state = pending ? 'saving' : 'saved'; cloud.err = null; cloud.syncedAt = body?.updatedAt || 0; // 서버에 마지막으로 올린 진행
  } catch (e) {
    cloud.err = e?.code || 'network';
    if (cloud.mode === 'claude' && e?.code === 'not_granted') cloud.state = 'readonly';
    else if (e?.code === 'invalid_session') { cloud.state = 'expired'; pending ||= body; token = null; ls.set(TOKEN_KEY, null); } // 로그아웃하지 않고 저장을 들고 있는다
    else { cloud.state = 'error'; pending ||= body; setTimeout(flush, 4000 + Math.random() * 2000); }
  }
  writing = false; emit();
  if (pending) flush();
}

export async function cloudDelete() {
  if (LAB) return;
  if (cloud.mode === 'claude' && ref) { try { await ref.delete(); } catch { /* 무시 */ } }
  else if (cloud.mode === 'account' && token) { try { await rpc('game_store', { p_token: token, p_save: null }); } catch { /* 무시 */ } }
}

export function cloudLabel() {
  switch (cloud.state) {
    case 'saving': return '저장 중…';
    case 'saved': return '서버에 저장됨';
    case 'ready': return '로그인됨';
    case 'error': return `저장 실패 · 다시 시도 중${cloud.err && cloud.err !== 'network' ? ` (${cloud.err})` : ''}`;
    case 'connecting': return '서버에 연결 중 · 진행은 들고 있어요';
    case 'expired': return '로그인이 풀림 · 다시 로그인하면 저장돼요';
    case 'stale': return '다른 창에서 진행 중 · 이 창은 저장 안 됨';
    case 'readonly': return '보기 권한이라 이 브라우저에만 저장';
    default: return window.__desk ? '게스트 · 이 컴퓨터에만 저장' : '게스트 · 이 브라우저에만 저장'; // __desk: 윈도우 실행 파일(desktop/)
  }
}

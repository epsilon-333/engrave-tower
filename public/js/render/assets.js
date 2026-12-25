import { recolorMat } from '../data/wpnmat.js';
// 에셋 로더: 0x72 DungeonTileset II (CC0) 시트 + 좌표 목록
// sprite(name, opts) → 색조·피격 흰색·좌우반전 처리된 캔버스 (캐시)
export const atlas = {};
let sheet = null;
const cache = new Map();
import { registerCustomArt } from './customart.js';

export async function loadAssets() {
  const [img, list] = await Promise.all([
    new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'assets/0x72/sheet.png'; }),
    fetch('assets/0x72/tile_list.txt').then((r) => r.text()),
  ]);
  sheet = img;
  for (const line of list.split('\n')) {
    const [name, x, y, w, h] = line.trim().split(/\s+/);
    if (name && h) atlas[name] = { x: +x, y: +y, w: +w, h: +h };
  }
  // 원본 목록의 오타 보정 (zombie_anim_f10 → zombie_anim_f0)
  for (const k of Object.keys(atlas)) {
    const m = k.match(/^(.*)_f10$/);
    if (m && !atlas[`${m[1]}_f0`] && atlas[`${m[1]}_f1`]) atlas[`${m[1]}_f0`] = atlas[k];
  }
  registerCustomArt(atlas);
  // 직접 그린 · 잘라 낸 도트 시트: 목록 하나(assets/custom/sprites.json, tools/sprites.py가 만든다)를 읽어 같은 방식으로 올린다
  // 시트마다 { img, prefix, w, h, y0, anims: { 동작: { row, n } } } → 프레임 이름 {prefix}_{동작}_anim_f{i}, 자리 (i*w, y0 + row*h)
  const man = await fetch('assets/custom/sprites.json').then((r) => r.json()).catch(() => null);
  if (!man) return;
  man.sheets = man.sheets.filter((sh) => !/^b_/.test(sh.prefix)); // 옛 보스 시트(b_…)는 이제 게임에서 쓰지 않는다 — 7MB 를 받아 두지 않는다 (도트 편집기는 따로 읽는다)
  const imgs = {};
  await Promise.all([...new Set(man.sheets.map((sh) => sh.img))].map((src) => new Promise((res) => { const i = new Image(); i.onload = () => { imgs[src] = i; res(); }; i.onerror = () => res(); i.src = 'assets/custom/' + src; })));
  // 도트 편집기(pixel.html)로 고쳐 이 브라우저에 둔 그림: 원래 시트 위에 그 몬스터 칸만 덮어 쓴다
  for (const sh of man.sheets) {
    let ed = null; try { ed = JSON.parse(localStorage.getItem('arche-pixel:' + sh.prefix) || 'null'); } catch { /* 없음 */ }
    if (!ed?.png || !imgs[sh.img]) continue;
    const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = ed.png; });
    if (!im) continue;
    let c = imgs[sh.img];
    if (!(c instanceof HTMLCanvasElement)) { const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); imgs[sh.img] = c = cv; }
    const g = c.getContext('2d'); g.clearRect(0, sh.y0 || 0, im.width, im.height); g.drawImage(im, 0, sh.y0 || 0);
  }
  for (const sh of man.sheets) {
    const img = imgs[sh.img]; if (!img) continue;
    for (const [anim, { row, n, col = 0, tip, pts }] of Object.entries(sh.anims)) for (let i = 0; i < n; i++) atlas[`${sh.prefix}_${anim}_anim_f${i}`] = { x: (col + i) * sh.w, y: (sh.y0 || 0) + row * sh.h, w: sh.w, h: sh.h, src: img, tip: tip?.[i], pts: pts?.[i] }; // col: 그 줄의 몇째 칸부터 (원본 배치를 그대로 쓰는 시트)
  }
  if (man.meta.true_dragon) atlas.true_dragon_meta = man.meta.true_dragon; // 용 · 정령왕: 크기 · 보폭 같은 그리기 정보
  if (man.meta.king) atlas.king_meta = man.meta.king;
}

// ── 큰 시트 미리 풀기 (2026-12-25 렉): 시트는 처음 그리는 순간 통째로 풀려서(보스 시트 10~50ms) 싸우다 뚝 끊겼다
//    층에 들어오면 뒤에서 풀어 둔 그림으로 바꿔 끼우고 · 장면마다 조금씩 칸 그림을 미리 만든다 · 다른 층으로 가면 돌려놓고 놓아준다
let WARM = [], warmN = 0;
export function warmArt(list) { // list: [[그림 이름 앞부분, 색], …]
  const id = ++warmN; for (const q of WARM) q.drop(); WARM = []; for (const [k, c] of cache) if (c.width * c.height > 5000) cache.delete(k); // 앞 층 보스의 큰 칸 그림은 놓아준다
  const by = new Map(); if (!list.length) return;
  for (const k in atlas) { const a = atlas[k], img = a?.img0 || a?.src; if (!(img instanceof HTMLImageElement)) continue; const b = list.find((q) => k.startsWith(q[0] + '_')); if (!b) continue; if (!by.has(img)) by.set(img, { keys: [], tint: b[1] || '' }); by.get(img).keys.push(k); }
  for (const [img, { keys, tint }] of by) { const big = img.naturalWidth * img.naturalHeight > 250000; const q = { keys, i: 0, tint, ready: !big, bm: null, drop() { for (const k of keys) if (atlas[k].img0) { atlas[k].src = atlas[k].img0; } this.bm?.close?.(); this.bm = null; } }; WARM.push(q);
    if (big && window.createImageBitmap) fetch(img.src).then((r) => r.blob()).then((b) => createImageBitmap(b)).then((bm) => { if (id !== warmN) { bm.close(); return; } q.bm = bm; for (const k of keys) { atlas[k].img0 = img; atlas[k].src = bm; } q.ready = true; }).catch(() => { /* 못 풀면 예전처럼 쓸 때 풀린다 */ }); }
}
export function warmLook(base, tint) { const keys = Object.keys(atlas).filter((k) => k.startsWith(base + '_')); WARM.push({ keys, i: 0, tint, ready: true, drop() {} }); } // 단계가 바뀌어 색이 짙어지면 그 색으로도
export function warmStep(ms = 1) { // 장면마다 조금씩
  if (!WARM.length) return; const t0 = performance.now();
  for (const q of WARM) { if (!q.ready) continue; while (q.i < q.keys.length * 2) { const k = q.keys[q.i >> 1]; sprite(k, q.tint, false, !!(q.i & 1)); q.i++; if (performance.now() - t0 > ms) return; } }
}

// 애니메이션 프레임 이름 목록: base_idle_anim_f0.. / base_run_anim_f0.. / base_anim_f0..
const FRAMES = new Map(); // 매 장면 몬스터마다 이름 줄을 새로 만들지 않게 (그림을 다 불러온 뒤에만 기억한다)
export function frames(base, kind) {
  const fk = base + '|' + kind;
  const hit = FRAMES.get(fk); if (hit) return hit;
  const r = framesOf(base, kind);
  if (r.length > 1 || atlas[r[0]]) FRAMES.set(fk, r);
  return r;
}
// 서기 넉 장을 아예 쓰지 않는 그림 (얼음 오우거 · 2026-12-15 사용자): 서기 · 없는 동작은 걷기 그림으로
const SKIP_IDLE = new Set(['u_iceGolem']);
const RUN_IS_IDLE = new Set([]); // 걷기 줄 없이 서기만 쓰는 그림
function framesOf(base, kind) {
  const idle = SKIP_IDLE.has(base) ? 'run' : 'idle';
  if (kind === 'idle') kind = idle;
  if (kind === 'run' && RUN_IS_IDLE.has(base)) kind = 'idle';
  for (const key of [`${base}_${kind}_anim`, `${base}_${idle}_anim`, `${base}_anim`]) {
    if (atlas[key + '_f0']) {
      const out = [];
      for (let i = 0; atlas[`${key}_f${i}`]; i++) out.push(`${key}_f${i}`);
      return out;
    }
  }
  return [base];
}

// tint: CSS filter 문자열 (예: 'hue-rotate(180deg) saturate(1.2)')
function keepLight(g, a, flip) {
  const o = document.createElement('canvas'); o.width = a.w; o.height = a.h;
  const og = o.getContext('2d'); if (flip) { og.translate(a.w, 0); og.scale(-1, 1); }
  og.drawImage(a.src || sheet, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h);
  const src = og.getImageData(0, 0, a.w, a.h).data, img = g.getImageData(0, 0, a.w, a.h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = src[i], gg = src[i + 1], b = src[i + 2];
    if (src[i + 3] && Math.min(r, gg, b) > 160 && Math.max(r, gg, b) - Math.min(r, gg, b) < 50) { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = src[i + 3]; }
  }
  g.putImageData(img, 0, 0);
}
export function sprite(name, tint = '', flash = false, flip = false) {
  const key = name + '|' + tint + '|' + flash + '|' + flip;
  let c = cache.get(key);
  if (c) return c;
  const a = atlas[name];
  if (!a) return null;
  c = document.createElement('canvas');
  c.width = a.w; c.height = a.h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  if (flip) { g.translate(a.w, 0); g.scale(-1, 1); }
  const lava = tint.startsWith('lava:'); if (lava) tint = tint.slice(5); // 용암 몸: 거뭇한 몸에 갈라진 붉은 줄 (용암 오우거 · 2026-12-15 사용자)
  let mat = tint.startsWith('mat:') ? tint.slice(4) : null; // 무기 재질 (data/wpnmat.js)
  const kl = tint.startsWith('kl:') || !!mat?.endsWith(':kl');
  if (mat?.endsWith(':kl')) mat = mat.slice(0, -3); // kl: = 색을 입혀도 흰 칸(활 시위 등)은 그대로
  const filt = kl ? tint.slice(3) : tint;
  if (filt && !mat) g.filter = filt;
  g.drawImage(a.src || sheet, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h);
  g.filter = 'none';
  if (mat) recolorMat(g, a.w, a.h, mat);
  if (kl) keepLight(g, a, flip);
  if (lava) lavaVeins(g, a.w, a.h, flip, name);
  if (flash) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = flash === true ? '#ffffff' : flash;
    g.fillRect(0, 0, a.w, a.h);
  }
  cache.set(key, c);
  return c;
}


// 용암 줄: 몸 안쪽에만 · 모든 장면에서 같은 자리 (줄은 몸의 테두리 상자에 맞춘 비율 좌표로 한 번 정해 두고 장면마다 그 몸 상자에 펼친다 · 2026-12-15 사용자)
let VEINS = null;
function veinPaths() {
  if (VEINS) return VEINS;
  let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  VEINS = [];
  const SEED = [[0.15, 0.35], [0.3, 0.25], [0.55, 0.2], [0.8, 0.3], [0.88, 0.5], [0.12, 0.6], [0.4, 0.5], [0.65, 0.55], [0.3, 0.8], [0.7, 0.85], [0.5, 0.35]];
  for (let k = 0; k < SEED.length; k++) { let [x, y] = SEED[k], a = rnd() * Math.PI * 2; const pts = [];
    for (let j = 0; j < 4 + Math.floor(rnd() * 3); j++) { pts.push([x, y]); a += (rnd() - 0.5) * 1.3; x += Math.cos(a) * 0.035; y += Math.sin(a) * 0.04; }
    VEINS.push(pts); }
  return VEINS;
}
// 장면마다 얼굴 자리(눈 · 입 · 머리 테, 오른쪽을 본 그림의 칸 좌표 x0 y0 x1 y1) — 장면을 하나씩 보고 정했다 (2026-12-15 사용자)
const LAVA_FACE = {
  u_iceGolem_idle_anim_f0: [21, 7, 35, 18], u_iceGolem_idle_anim_f1: [22, 11, 35, 21], u_iceGolem_idle_anim_f2: [23, 10, 36, 21], u_iceGolem_idle_anim_f3: [24, 11, 37, 21],
  u_iceGolem_run_anim_f0: [25, 12, 35, 21], u_iceGolem_run_anim_f1: [24, 11, 34, 20], u_iceGolem_run_anim_f2: [25, 11, 35, 21], u_iceGolem_run_anim_f3: [24, 13, 34, 22],
  u_iceGolem_attack_anim_f0: [20, 14, 30, 23], u_iceGolem_attack_anim_f1: [24, 18, 35, 28], u_iceGolem_attack_anim_f2: [22, 15, 34, 26], u_iceGolem_attack_anim_f3: [25, 16, 35, 24],
};
function lavaVeins(g, W, H, flip, name) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const im = g.getImageData(0, 0, W, H), d = im.data;
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 200;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (op(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return;
  const inner = (x, y) => op(x, y) && op(x - 1, y) && op(x + 1, y) && op(x, y - 1) && op(x, y + 1) && op(x - 1, y - 1) && op(x + 1, y + 1) && op(x + 1, y - 1) && op(x - 1, y + 1);
  const put = (x, y, r, gg, b) => { if (!inner(x, y) || face(x, y)) return; const i = (y * W + x) * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = b; };
  // 울퉁불퉁한 바위 결: 몸 상자 비율 좌표로 정한 덩이마다 검정 · 검붉음 · 밝은 모서리 (장면마다 같은 자리)
  const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
  // 얼굴(오른쪽 위 머리)은 결 · 줄을 넣지 않는다 — 눈 · 입이 보이게
  const fb = LAVA_FACE[name];
  const face = (x, y) => { if (!fb) return false; const fx = flip ? W - 1 - x : x; return fx >= fb[0] && fx <= fb[2] && y >= fb[1] && y <= fb[3]; };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (face(x, y)) { const i = (y * W + x) * 4; if (d[i + 3] > 200) { d[i] = Math.min(255, d[i] * 1.6 + 10); d[i + 1] = Math.min(255, d[i + 1] * 1.4); d[i + 2] = Math.min(255, d[i + 2] * 1.3); } continue; } // 얼굴은 조금 밝게
    if (!inner(x, y)) continue;
    const u = (flip ? x1 - x : x - x0) / bw, v = (y - y0) / bh, cu = Math.floor(u * 9), cv = Math.floor(v * 9), r = hsh(cu, cv), i = (y * W + x) * 4;
    const fu = u * 9 - cu, fv = v * 9 - cv, edge = fu < 0.18 || fv < 0.18; // 덩이 사이 금
    if (edge && hsh(cu * 7, cv * 3) < 0.7) { d[i] = d[i] * 0.35; d[i + 1] = d[i + 1] * 0.25; d[i + 2] = d[i + 2] * 0.25; continue; }
    if (r < 0.35) { d[i] = d[i] * 0.55; d[i + 1] = d[i + 1] * 0.45; d[i + 2] = d[i + 2] * 0.45; }
    else if (r < 0.65) { d[i] = Math.min(255, d[i] * 1.15 + 18); d[i + 1] = d[i + 1] * 0.6; d[i + 2] = d[i + 2] * 0.55; }
    if (fu > 0.7 && fv > 0.55 && r > 0.5) { d[i] = Math.min(255, d[i] + 26); d[i + 1] = Math.min(255, d[i + 1] + 12); d[i + 2] = Math.min(255, d[i + 2] + 8); } // 덩이 밝은 모서리
  }
  const core = [];
  for (const pts of veinPaths()) for (let j = 0; j < pts.length; j++) {
    const [u, v] = pts[j], px = Math.round(x0 + (flip ? 1 - u : u) * (x1 - x0)), py = Math.round(y0 + v * (y1 - y0));
    if (j) { const [pu, pv] = pts[j - 1], qx = Math.round(x0 + (flip ? 1 - pu : pu) * (x1 - x0)), qy = Math.round(y0 + pv * (y1 - y0)), n = Math.max(Math.abs(px - qx), Math.abs(py - qy), 1);
      for (let t = 1; t <= n; t++) core.push([Math.round(qx + (px - qx) * t / n), Math.round(qy + (py - qy) * t / n)]); } else core.push([px, py]);
  }
  for (const [x, y] of core) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + dx, y + dy, 120, 24, 12);
  for (const [x, y] of core) put(x, y, 240, 80, 18);
  for (let i = 0; i < core.length; i += 4) put(core[i][0], core[i][1], 255, 210, 90);
  g.putImageData(im, 0, 0);
}

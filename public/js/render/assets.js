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
    for (const [anim, { row, n, col = 0 }] of Object.entries(sh.anims)) for (let i = 0; i < n; i++) atlas[`${sh.prefix}_${anim}_anim_f${i}`] = { x: (col + i) * sh.w, y: (sh.y0 || 0) + row * sh.h, w: sh.w, h: sh.h, src: img }; // col: 그 줄의 몇째 칸부터 (원본 배치를 그대로 쓰는 시트)
  }
  if (man.meta.true_dragon) atlas.true_dragon_meta = man.meta.true_dragon; // 용 · 정령왕: 크기 · 보폭 같은 그리기 정보
  if (man.meta.king) atlas.king_meta = man.meta.king;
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
function framesOf(base, kind) {
  for (const key of [`${base}_${kind}_anim`, `${base}_idle_anim`, `${base}_anim`]) {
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
  let mat = tint.startsWith('mat:') ? tint.slice(4) : null; // 무기 재질 (data/wpnmat.js)
  const kl = tint.startsWith('kl:') || !!mat?.endsWith(':kl');
  if (mat?.endsWith(':kl')) mat = mat.slice(0, -3); // kl: = 색을 입혀도 흰 칸(활 시위 등)은 그대로
  const filt = kl ? tint.slice(3) : tint;
  if (filt && !mat) g.filter = filt;
  g.drawImage(a.src || sheet, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h);
  g.filter = 'none';
  if (mat) recolorMat(g, a.w, a.h, mat);
  if (kl) keepLight(g, a, flip);
  if (flash) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = flash === true ? '#ffffff' : flash;
    g.fillRect(0, 0, a.w, a.h);
  }
  cache.set(key, c);
  return c;
}


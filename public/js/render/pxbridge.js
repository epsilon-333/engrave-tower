// pixelfx(MIT · vendor/pixelfx/LICENSE · NOTICE.md)의 이펙트를 게임 화면에 그린다.
// 이펙트마다 제 크기의 픽셀 틀(color + light)에 그리고, 합친 그림을 세계 좌표에 1:1로 얹는다 (도트가 게임과 같은 크기).
// 필름 (2026-12-25 · 렉): 같은 이펙트는 한 번만 그린다. 종류 · 색마다 필름 몇 벌을 두고 장면을 차례로 찍어 두면, 뒤에 나온 같은 이펙트는 찍어 둔 장면을 넘기기만 한다
//   (예전엔 폭발 · 마법탄 하나하나가 제 불꽃을 처음부터 셈해, 여럿이 겹치면 화면이 끊겼다)
import { createFrame, clearFrame, createFx, composite } from '../vendor/pixelfx/core/index.js';
import { soon } from './late.js';

const mods = {}; // 'explosions/small-explosion' → 모듈 (처음 쓸 때 불러 둔다)
const loading = {};
export function preload(ids) { for (const id of ids) load(id); }
function load(id) {
  if (mods[id] || loading[id]) return mods[id];
  loading[id] = import(`../vendor/pixelfx/fx/${id}.js`).then((m) => { mods[id] = m; warm(id, m); }).catch(() => { mods[id] = null; });
  return null;
}

const TAKES = { 'impacts/hit-spark': 4 }, REELS = new Map(), FRAMES = {}; // 필름 벌 수(없으면 둘) · 찍어 둔 필름 · 크기마다 하나만 쓰는 픽셀 틀
let clock = 0, stock = 0; // stock: 찍어 둔 장면의 칸 수 (너무 쌓이면 오래 안 쓴 필름부터 버린다)
const ROOM = 2e7;
class Reel {
  constructor(id, mod, opts, floor, take) {
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin; Object.assign(this, { w, h, ox, oy, floor, loop: !!mod.meta.loop });
    this.step = w * h > 20000 ? 1 / 20 : 1 / 30; // 큰 이펙트는 초당 20장 · 작은 것은 30장
    this.n = this.loop ? Math.round(mod.meta.duration / this.step) : 1e9; // 되풀이하는 것은 한 바퀴만 찍는다
    this.fx = createFx(mod, { ...opts, x: ox, y: oy, seed: opts.seed ?? 17 + take * 7919 }); this.F = (FRAMES[`${w}x${h}`] ||= { f: createFrame(w, h), im: new ImageData(w, h), of: null });
    this.shots = []; this.at = -1; this.full = false; this.used = clock; this.px = 0; }
  // 다음 장면 하나를 두 번에 나눠: 셈하고 그리기 → 색을 합쳐 필름에 붙이기
  roll(want) {
    const F = this.F;
    if (this.half) { this.print(); return; } if (F.of) F.of.print(); // 같은 크기의 다른 필름이 틀을 쓰는 중이면 그것부터 붙인다
    let skip = this.loop ? 0 : Math.max(0, want - this.at - 1); // 늦었으면 사이 장면은 그리지 않고 시간만 흘린다 (빈 자리는 앞 장면을 보여 준다)
    do { this.at++; this.fx.update(this.at ? this.step : this.loop ? 0 : 1 / 60); } while (skip-- > 0);
    if (!this.loop && this.fx.done()) { this.full = true; this.fx = null; return; }
    clearFrame(F.f); this.fx.draw(F.f); F.of = this; this.half = true; }
  print() {
    const { w, h, ox, oy, floor, F } = this, D = F.im.data; this.half = false; composite(F.f, D, null); F.of = null;
    if (floor) { // pixelfx는 옆에서 본 그림이라 땅(기준선)을 따라 먼지 · 그을음이 길게 깔린다 → 위에서 보는 이 게임에서는 막대처럼 보여서 기준선 근처의 멀리 뻗은 부분을 지운다
      const y0 = Math.max(0, oy - 10), y1 = Math.min(h, oy + 8), xl = ox - floor, xr = ox + floor; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) if (x < xl || x > xr) D[(y * w + x) * 4 + 3] = 0; }
    let xa = w, xb = -1, ya = h, yb = -1; const U = new Uint32Array(D.buffer); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (U[i] >>> 24) { if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; yb = y; }
    if (xb < 0) this.shots[this.at] = { c: null }; else { const c = document.createElement('canvas'); c.width = xb - xa + 1; c.height = yb - ya + 1; c.getContext('2d').putImageData(F.im, -xa, -ya, xa, ya, c.width, c.height); this.shots[this.at] = { c, x: xa, y: ya }; this.px += c.width * c.height; stock += c.width * c.height; }
    if (this.at + 1 >= this.n) { this.full = true; this.fx = null; } }
  // 지금 보여 줄 장면: 아직이면 그 앞의 것
  shot(i) { const S = this.shots; if (this.loop) i = this.full ? i % this.n : Math.min(i, S.length - 1); else i = Math.min(i, S.length - 1); while (i >= 0 && !S[i]) i--; return i < 0 ? null : S[i]; }
  need(i) { return !this.full && (this.half || (this.loop ? this.shots.length <= Math.min(i + 1, this.n - 1) : this.at < i + 1)); }
}
// 늘 나오는 것은 싸우기 전에 한가할 때 찍어 둔다 (처음 때리는 순간 끊기지 않게)
const WARM = { 'impacts/hit-spark': [{}, 0], 'explosions/small-explosion': [{ stone: '#4a4038' }, 46] };
function warm(id, mod) { const q = WARM[id]; if (q) for (let i = 0; i < (TAKES[id] || 2); i++) soon(function* () { for (let n = 0; n < 500; n++) { const R = reel(id, mod, q[0], q[1], i); if (R.full) return; R.used = clock; R.roll(R.at + 1); yield; } }); }
function reel(id, mod, opts, floor, i) {
  const n = opts.seed != null || mod.meta.loop ? 1 : TAKES[id] || 2, take = i ?? (Math.random() * n) | 0, key = `${id}|${floor}|${take}|${JSON.stringify(opts)}`; let R = REELS.get(key);
  if (!R) { REELS.set(key, (R = new Reel(id, mod, opts, floor, take))); if (stock > ROOM) for (const [k, q] of [...REELS].sort((a, b) => a[1].used - b[1].used)) { if (stock <= ROOM * 0.7) break; if (q !== R && clock - q.used > 600) { REELS.delete(k); stock -= q.px; } } }
  return R; }

const HEAVY = { 'shadow/shadow-tendrils': 2, 'explosions/small-explosion': 6, 'lightning/lightning-strike': 4 }; // 한꺼번에 살아 있을 수 있는 수 (어지럽지 않게)
export class PxFx {
  constructor() { this.list = []; }
  // id: pixelfx 이펙트 · x, y: 세계 좌표(이펙트의 기준점) · o: { palette, flip, angle, scale, speed, max(초), ...이펙트 옵션 }
  add(id, x, y, o = {}) {
    const mod = mods[id] ?? load(id);
    if (!mod) return false; // 아직 못 불렀으면 이번에는 건너뛴다 (preload로 미리 불러 둔다)
    const { scale = 1, sy = 1, speed = 1, max, floor = 46, rot = 0, sortY, ...opts } = o; // rot: 화면에 얹을 때 돌린다 (이펙트 틀 안에서 돌리면 틀 밖으로 나간 부분이 잘린다)
    delete opts.angle; delete opts.flip;
    for (const k of Object.keys(opts)) if (opts[k] === undefined) delete opts[k]; // 빈 값이 이펙트의 기본값(팔레트 등)을 덮지 않게
    const cap = HEAVY[id]; if (cap && this.list.reduce((n, q) => n + (q.id === id), 0) >= cap) return false;
    const R = reel(id, mod, opts, floor), D = mod.meta.duration ?? 2;
    const e = { id, R, x, y, scale, sy, speed, rot, sortY, t: 0, ph: R.loop && R.full ? Math.random() * D : 0, max: Math.min(max ?? D, R.loop ? 1e9 : D) };
    this.list.push(e);
    if (this.list.length > 18) this.list.shift(); // 한꺼번에 너무 많으면 어지럽다 — 가장 오래된 것부터 뺀다
    return e;
  }
  // 매 프레임 한 번: 시간을 흘리고 아직 안 찍은 장면을 찍는다. 실제로 얹는 것은 drawOne (렌더러가 건물 · 사람과 함께 y 순서로 부른다)
  update(dt) {
    clock++; const t0 = performance.now(), n = this.list.length, first = (this.turn = ((this.turn || 0) + 1) % Math.max(1, n)); // 한 프레임에 1.6ms까지만 찍는다 (차례를 돌려 모두 고르게)
    for (let i = 0; i < n; i++) {
      const e = this.list[(first + i) % n], R = e.R; e.t += dt * e.speed; R.used = clock; const f = Math.floor((R.full ? e.t + e.ph : e.t) / R.step); e.f = f;
      if (!R.need(f) || (i > 0 && performance.now() - t0 > 1.6)) continue;
      try { R.roll(f); if (R.half && !R.shots.length && R.w * R.h < 12000) R.roll(f); /* 작은 것의 첫 장면은 바로 */ } catch (err) { e.keep = -1; e.max = 0; R.full = true; R.fx = null; console.warn('pixelfx', err?.message); } // 이펙트 하나가 잘못돼도 게임은 멈추지 않는다
    }
    this.list = this.list.filter((e) => (e.keep != null ? e.t < e.keep : e.t < e.max));
  }
  // 따라다니는 이펙트(날아가는 탄 · 떨어지는 운석): 매 프레임 hold(e, x, y, angle)로 자리를 옮긴다. 붙잡지 않으면 곧 사라진다
  hold(e, x, y, angle) { e.x = x; e.y = y; if (angle != null) e.rot = angle; e.keep = e.t + 0.06; }
  drawOne(g, e) { // sy: 세로 배율 (바닥에 깔리는 이펙트는 눌러서 눕힌다)
    const R = e.R, q = R.shot(e.f || 0), s = e.scale, sy = s * e.sy; if (!q?.c) return; const ax = (R.ox - q.x) * s, ay = (R.oy - q.y) * sy, W = Math.round(q.c.width * s), H = Math.round(q.c.height * sy);
    if (!e.rot) { g.drawImage(q.c, Math.round(e.x - ax), Math.round(e.y - ay), W, H); return; }
    // 돌린 그림은 따로 만든 일반 캔버스에서 돌려(도트 그대로 · 투명 유지) 똑바로 얹는다 — 게임 화면 층에서 바로 돌리면 투명한 곳이 검게 나온다
    if (e.rq !== q || e.ra !== e.rot || e.rs !== s) { // 같은 장면 · 같은 각이면 돌려 둔 것을 그대로
      e.rq = q; e.ra = e.rot; e.rs = s; const rad = Math.ceil(Math.hypot(Math.max(ax, W - ax), Math.max(ay, H - ay))), D = rad * 2 + 2, rc = (e.rc ||= document.createElement('canvas')); e.rr = rad; if (rc.width < D || rc.width > D + 60) { rc.width = D + 12; rc.height = D + 12; }
      const c2 = rc.getContext('2d'); c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, rc.width, rc.height); c2.imageSmoothingEnabled = false;
      c2.translate(rad + 1, rad + 1); c2.rotate(e.rot); c2.drawImage(q.c, Math.round(-ax), Math.round(-ay), W, H); }
    g.drawImage(e.rc, Math.round(e.x - e.rr - 1), Math.round(e.y - e.rr - 1));
  }
}

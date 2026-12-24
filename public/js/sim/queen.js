// 40층 얼음 여왕 (climbWitch.ownKit = 'queen' · 2026-12-24 다시 씀): 멀리서 손짓 하나로 부린다
//   무도회장을 스케이트 타듯 크게 돌며 창 · 결정 · 고드름을 부린다. 다가가면 얼음벽으로 밀쳐 내고 꽃잎이 되어 멀어진다 — 먼저 다가오는 것은 왈츠를 출 때뿐이고, 춤이 끝나면 치맛자락을 펼쳐 깊이 인사한다(가장 큰 빈틈)
//   바닥의 마름모 타일이 켜진 자리 = 곧 결정이 솟는 자리 · 커지는 그림자 = 위에서 떨어진다 · 떠서 나를 겨눈 창 = 곧 날아온다 (render/queenfx.js 'qn…')
//   얼음벽 밀치기(2단계부터 밀려난 자리에 고드름 · 바로 굴러야 한다: 사용자) · 얼음 가시(단계마다 내 쪽으로 가지를 친다) · 얼음 창 · 얼음 덩어리 · 고드름 줄 · 창의 원무 · 맞물리는 얼음벽 · 서리 왈츠 · 꽃잎 순간이동
//   뺀 것(코드는 남김 · CUT, sim/rites.js): 서리 부채 · 거울 방 · 얼음 장미 · 샹들리에 · 숨 멎는 추위
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const QUEEN = {
  wall: { wind: 0.4, off: 20, half: 27, reach: 66, k: 1.1, push: 120, kt: 0.35, ice: 0.5, ir: 26, ik: 1.6 },
  spikes: { wind: 0.5, n: [7, 8, 9], step: 21, gap: 0.035, r: 16, k: 1.2, legs: [1, 2, 3], ln: 5, tele: 0.44 },
  lance: { wind: 0.55, n: [3, 4, 6], arc: 0.25, spd: 340, life: 1.1, rad: 6, k: 1.0, every: [0, 0.22, 0.17], lock: 0.17 },
  chunk: { wind: 0.55, spd: 215, life: 1.6, r: 11, boom: 50, k: 1.4, n: 8, sspd: 170, slife: 0.7, sk: 0.55, burst: 20 },
  icicles: { wind: 0.55, n: [5, 6, 8], every: 0.17, fall: 0.5, r: 27, k: 1.1, stay: 0.9, step: 0.16, br: 36, bk: 1.1 },
  ring: { wind: 0.6, n: [8, 10, 12], r: 92, hold: 0.75, every: 0.17, k: 0.85 },
  crush: { wind: 0.7, d: 150, wait: 0.45, spd: 175, half: 78, w: 22, k: 1.9, gap: 40, n: [1, 1, 2] },
  waltz: { wind: 0.65, t: [2.4, 2.9, 3.4], spd: [72, 82, 92], r: 30, k: 1.0, every: 0.13, pspd: 128, pk: 0.55, arms: [2, 2, 3] },
  bow: { t: [1.5, 1.4, 1.3], takeK: 1.35 },
  blink: { wind: 0.4, fly: 0.42, back: 0.1 },
  fan: { wind: 0.6, t: [1.5, 1.8, 2.1], arc: 1.25, len: 210, push: [74, 84, 94], k: 0.5, tickT: 0.45, shard: 0.22 },
  mirrors: { wind: 0.6, n: [3, 4, 5], r: 104, look: 0.6, shots: [4, 6, 8], every: 0.5, k: 1.0, hit: 18, daze: 2.4, takeK: 1.4 },
  rose: { wind: 0.6, n: [1, 2, 3], every: 0.45, grow: 1.05, r: 34, k: 1.2, petals: [12, 14, 16], pspd: 118, pk: 0.65, rings: [1, 2, 2] },
  chandelier: { wind: 0.55, fall: 0.8, r: 62, k: 2.1, shards: [10, 12, 16], sspd: 150, sk: 0.6, n: [1, 1, 2] },
  zero: { wind: 0.95, t: [4, 4.5, 5.5], fill: 1.15, thaw: 1.4, k: 1.6, stun: 1.0, flakes: 0.34 },
};
const C = QUEEN, PI2 = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const hide = (e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const only = (w) => (q) => q === w.player;
const petal = (w, e, x, y, a, spd, k, o = {}) => w.k2Shot(e, x, y, a, spd, { k, life: 2.1, rad: 5, status: 'chill', hand: 'qnPetal', hitFx: 'qnPetalPop', ...o });
// 창 하나를 쏜다: (vx, vy) = 떠 있던 자리 — 보이는 창이 그 자리에서 제 길로 들어온다 (맞는 길은 몸 높이에서 곧장)
const lance = (w, e, x, y, a, k, vx = x, vy = y) => { w.k2Shot(e, x, y, a, C.lance.spd, { k, life: C.lance.life, rad: C.lance.rad, status: 'chill', hand: 'qnLance', hitFx: 'qnLanceHit', _tip: { x: vx - x, y: vy - y, t: w.t } }); w.emit({ t: 'qnSpearGo', x: vx, y: vy, a }); };
// 큰 고드름 하나: 그림자가 커지다 떨어져 박힌다 → (boom 이 있으면) 금이 가고 · 타일이 켜지고 · 깨지며 둘레를 친다
const icicle = (w, e, x, y, o) => w.k2Obj({ kind: 'qnIcicle', src: e, x, y, r: o.r, fall: o.fall, boom: o.boom || 0, br: o.br || 0, t: o.boom || o.fall + 0.5, tick(_, q) {
  if (!q.down && q.el >= q.fall) { q.down = true; w.k2Circle(e, q.x, q.y, q.r, o.k, 'chill'); w.emit({ t: 'qnIcicleHit', x: q.x, y: q.y, r: q.r }); w.emit({ t: 'shake', v: o.shake || 2 }); }
  if (q.boom && !q.lit && q.t < 0.42) { q.lit = true; w.emit({ t: 'qnTiles', kind: 'disc', x: q.x, y: q.y, r: q.br, dur: 0.42 }); }
  if (q.t <= DT * 1.01) { if (q.boom) w.k2Circle(e, q.x, q.y, q.br, o.bk, 'chill'); w.emit({ t: 'qnIcicleBurst', x: q.x, y: q.y, r: q.br || 14 }); return false; } } });
// 가시 한 줄: 타일이 켜지고 → 차례로 솟는다 → 단계가 오르면 내게서 가장 가까운 가시에서 내 쪽으로 가지를 친다
function row(w, e, x0, y0, a, n, i, ph) {
  const K = C.spikes, L = [], wait = i ? K.tele : K.wind, H = { hit: false };
  for (let j = 1; j <= n; j++) { const x = x0 + Math.cos(a) * K.step * j, y = y0 + Math.sin(a) * K.step * j; if (w.blocked(x, y, 2)) break; L.push({ x, y }); }
  if (!L.length) return false;
  w.emit({ t: 'qnTiles', kind: 'lane', x: x0, y: y0, a, r: K.r, len: L.length * K.step + K.r * 0.6, dur: wait, run: L.length * K.gap });
  L.forEach((s, j) => w.k2Later(e, wait + j * K.gap, () => { if (!H.hit) H.hit = w.k2Circle(e, s.x, s.y, K.r, K.k, 'chill'); w.emit({ t: 'qnSpike', x: s.x, y: s.y, i: j + i }); if (j % 3 === 0) w.emit({ t: 'shake', v: 3 }); }));
  if (i + 1 < K.legs[ph]) w.k2Later(e, wait + L.length * K.gap * 0.7, () => { const q = ahead(w, 0.2); let b = L[0], d0 = 1e9; for (const s of L) { const d = Math.hypot(q.x - s.x, q.y - s.y); if (d < d0) { d0 = d; b = s; } } row(w, e, b.x, b.y, d0 < 12 ? a + (w.rng.chance(0.5) ? 1.2 : -1.2) : Math.atan2(q.y - b.y, q.x - b.x), K.ln, i + 1, ph); });
  return true;
}
const SK = {
  wall: { cd: 5, cd0: 1, when: (w, e, p, d) => d < 72 ? 3 : 0, // 손등으로 밀쳐 낸다: 우리 사이에 얼음벽이 솟는다
    start(w, e, p, mv) { const K = C.wall; mv.t = K.wind + 0.34; w.emit({ t: 'qnTiles', kind: 'wall', x: e.x, y: e.y, a: mv.ang, r: K.half, len: K.reach, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.wall, a = mv.ang, ca = Math.cos(a), sa = Math.sin(a), pl = w.player; w.emit({ t: 'qnWall', x: e.x + ca * K.off, y: e.y + sa * K.off, a, half: K.half }); w.emit({ t: 'shake', v: 6 });
      mv.won = w.k2Hit(e, (q) => { const dx = q.x - e.x, dy = q.y - e.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; return u > -4 && u < K.reach + (q.r || 5) && Math.abs(v) < K.half + (q.r || 5); }, K.k, e.x, e.y, 'chill');
      if (!mv.won) return; const L = Math.max(10, w.rayLen(pl.x, pl.y, a, K.push)), x = pl.x + ca * (L - 6), y = pl.y + sa * (L - 6); w.knockPlayer(e.x, e.y, K.push, { t: K.kt, ang: a });
      if (ph >= 1) icicle(w, e, x, y, { r: K.ir, k: K.ik, fall: K.kt + K.ice, shake: 5 }); } }, // 밀려난 자리에 고드름 (밀려난 뒤 0.5초)
  spikes: { cd: 5.5, cd0: 1, when: (w, e, p, d) => d < 190 ? 2.8 : 0.5, // 손끝으로 들어 올리면 땅에서 결정이 솟아 온다
    start(w, e, p, mv, ph) { const K = C.spikes; mv.t = K.wind + 0.5; if (!row(w, e, e.x, e.y, mv.ang, K.n[ph], 0, ph)) return false; w.emit({ t: 'qnLift', dur: K.wind }); return K.wind; } },
  lance: { cd: 3.6, cd0: 0.5, when: (w, e, p, d) => d > 60 ? 2.6 : 0.6, // 등 뒤로 창이 부채처럼 펼쳐져 나를 겨눈다 → 가리키면 날아간다 (1단계는 한꺼번에 부채꼴 · 그다음부터는 하나씩 다시 겨눈다)
    start(w, e, p, mv, ph) { const K = C.lance, n = K.n[ph], dir = Math.cos(mv.ang) >= 0 ? 1 : -1; mv.t = K.wind + (n - 1) * K.every[ph] + 0.34;
      const rows = n > 4 ? 2 : 1, per = n / rows; mv.la = mv.ang;
      for (let i = 0; i < n; i++) { const s = i - (n - 1) / 2, q0 = (i % per) - (per - 1) / 2, bk = (i / per | 0) * 26 - (rows - 1) * 13, go = K.wind + i * K.every[ph];
        w.k2Obj({ kind: 'qnSpear', src: e, up: true, x: e.x, y: e.y - 1, z: 30, i, born2: i * 0.05, go, t: go, a: mv.ang, tick(_, o) { if (e.mv !== mv) return false;
          if (!i || o.i === mv.lead) { const pl = w.player; mv.la = Math.atan2(pl.y - (e.y - 14), pl.x - e.x); } const c = Math.cos(mv.la), sn = Math.sin(mv.la); o.x = e.x - sn * q0 * (c < 0 ? -17 : 17) - c * bk; o.y = e.y - 1; o.z = 31 - Math.abs(c) * q0 * 17 + sn * bk; // 겨눈 쪽과 직각으로 나란히 (넷이 넘으면 두 줄)
          if (o.t > K.lock) { const pl = w.player, q = ahead(w, 0.22); o.a = Math.atan2((ph ? q.y : pl.y) - (e.y - 14), (ph ? q.x : pl.x) - e.x) + (ph ? 0 : s * K.arc); if (!i) e.dir = Math.cos(o.a) >= 0 ? 1 : -1; } else o.aim = true;
          if (o.t <= DT * 1.01) { lance(w, e, e.x + Math.cos(o.a) * 12, e.y - 14 + Math.sin(o.a) * 8, o.a, K.k, o.x, o.y - o.z); mv.lead = i + 1; if (ph || !i) show(w, mv, 'lance', 11, null, 2.8); return false; } } }); }
      mv.turn = true; return K.wind; } },
  chunk: { cd: 6, cd0: 2, when: (w, e, p, d) => d > 70 ? 2.2 : 0.3, // 손바닥 위에서 키운 얼음 덩어리를 넘긴다 → 터지며 조각 여덟
    start(w, e, p, mv) { mv.t = C.chunk.wind + 0.34; return C.chunk.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.chunk, a = w.k2Lead(e, K.spd, 0.7), x = e.x + Math.cos(a) * 14, y = e.y + Math.sin(a) * 9; w.emit({ t: 'qnToss', x: e.x, y: e.y });
      w.k2Obj({ kind: 'qnChunk', src: e, x, y, vx: Math.cos(a) * K.spd, vy: Math.sin(a) * K.spd, t: K.life, tick(_, o) { const nx = o.x + o.vx * DT, ny = o.y + o.vy * DT, pl = w.player, hit = w.blocked(nx, ny, 3); if (!hit && pd(pl, o.x, o.y) > K.r + 6 && o.t > DT * 1.01) { o.x = nx; o.y = ny; return; }
        w.k2Circle(e, o.x, o.y, K.boom, K.k, 'chill'); w.emit({ t: 'qnBoom', x: o.x, y: o.y, r: K.boom }); w.emit({ t: 'shake', v: 6 }); const b0 = w.rng.range(0, 1); for (let i = 0; i < K.n; i++) { const b = b0 + i * PI2 / K.n; petal(w, e, o.x + Math.cos(b) * 12, o.y - 8 + Math.sin(b) * 9, b, K.sspd, K.sk, { life: K.slife, shard: 1, ...(ph >= 2 ? { burst: K.burst, burstFx: 'qnPetalPop' } : {}) }); } return false; } }); } },
  icicles: { cd: 11, cd0: 2.5, when: () => 2, // 떨어져 박힌 차례대로 깨진다
    start(w, e, p, mv, ph) { const K = C.icicles, n = K.n[ph]; mv.t = K.wind + n * 0.1 + 0.55; for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.every, () => { const q = ahead(w, 0.3), a = i * 2.4 + mv.ang, d = i % 3 === 0 ? 0 : 44 + (i % 2) * 26, s = w.k2Spot(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.7, 5); if (s) icicle(w, e, s.x, s.y, { r: K.r, k: K.k, fall: K.fall, br: K.br, bk: K.bk, boom: K.fall + (n - 1 - i) * K.every + K.stay + i * K.step, shake: i % 2 ? 0 : 3 }); }); return K.wind; } },
  ring: { cd: 12, cd0: 3, when: () => 1.9, // 나를 둘러싼 창이 차례로 날아든다 · 빈 쪽으로 빠져나간다
    start(w, e, p, mv, ph) { const K = C.ring, n = K.n[ph]; mv.t = K.wind + 0.55; w.k2Later(e, K.wind, () => { const pl = w.player, cx = pl.x, cy = pl.y, a0 = w.rng.range(0, PI2), dir = w.rng.chance(0.5) ? 1 : -1; w.emit({ t: 'qnRingOut', x: cx, y: cy });
      for (let i = 0; i < n; i++) { const a = a0 + dir * i * (PI2 * 0.86) / n, go = K.hold + i * K.every; w.k2Obj({ kind: 'qnSpear', src: e, x: cx + Math.cos(a) * K.r, y: cy + Math.sin(a) * K.r * 0.72, z: 10, i, born2: i * 0.03, go, t: go, a: a + Math.PI, tick(_, o) { if (o.t > 0.22) { const q = w.player; o.a = Math.atan2(q.y - o.y, q.x - o.x); } else o.aim = true; if (o.t <= DT * 1.01) { lance(w, e, o.x, o.y - 10, o.a, K.k); return false; } } }); } }); return K.wind; } },
  crush: { cd: 14, cd0: 4, when: (w, e, p, d) => d > 50 ? 2 : 1.1, // 손뼉을 치면 양쪽에서 얼음벽이 밀려와 맞물린다: 뚫린 틈으로 빠진다
    start(w, e, p, mv, ph) { const K = C.crush; mv.t = K.wind + (K.n[ph] - 1) * 1.1 + 0.7; for (let j = 0; j < K.n[ph]; j++) w.k2Later(e, K.wind - 0.35 + j * 1.3, () => { const q = ahead(w, 0.15), gy = q.y + (w.rng.chance(0.5) ? 1 : -1) * w.rng.range(0.45, 0.75) * K.half; /* 틈은 내 자리를 비켜서 */
      w.k2Obj({ kind: 'qnCrush', src: e, x: q.x, y: q.y, d: K.d, half: K.half, gy, gap: K.gap, w: K.w, wait: K.wait, t: K.wait + (K.d - K.w / 2) / K.spd + 0.55, tick(_, o) { o.at = K.d - Math.max(0, o.el - K.wait) * K.spd; if (o.at <= K.w / 2) { o.at = K.w / 2; if (!o.shut) { o.shut = true; w.emit({ t: 'qnCrushHit', x: o.x, y: o.y, half: K.half, gy, gap: K.gap }); w.emit({ t: 'shake', v: 11 }); } }
        if (o.el < K.wait || o.t < 0.35) return; const pl = w.player, dx = Math.abs(pl.x - o.x), dy = Math.abs(pl.y - o.y); if (o.hit || dy > K.half || Math.abs(pl.y - gy) < K.gap / 2 || Math.abs(dx - o.at) > K.w / 2 + 4) return; o.hit = true; const s = Math.sign(pl.x - o.x) || 1; if (w.k2Hit(e, only(w), K.k, o.x + s * (o.at + 20), pl.y, 'chill')) w.knockPlayer(o.x + s * (o.at + 20), pl.y, 60); } }); }); return K.wind; } },
  waltz: { cd: 12, cd0: 3, when: (w, e, p, d) => d < 190 ? 2.2 : 0.6, // 빙글빙글 돌며 다가온다 · 치맛자락에서 꽃잎이 나선으로 → 깊은 인사
    start(w, e, p, mv, ph) { mv.t = C.waltz.wind + C.waltz.t[ph] + 0.02; mv.sh = 0; mv.a = mv.ang; mv.hc = 0; mv.dir = w.rng.chance(0.5) ? 1 : -1; w.emit({ t: 'qnCurtsy', x: e.x, y: e.y, dur: C.waltz.wind }); return C.waltz.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.waltz, T = K.t[ph], u = el - K.wind; if (u < 0) return; if (u > T) { e.mv = null; e.jumpH = 0; w.k2Start(e, w.player, 'queen', 'bow'); return true; }
      if (!mv.on) { mv.on = true; show(w, mv, 'waltz', 15, [2, 10]); w.k2Obj({ kind: 'qnWaltz', src: e, x: e.x, y: e.y, r: K.r, dir: mv.dir, t: T, tick(_, o) { if (e.mv !== mv) return false; o.x = e.x; o.y = e.y; } }); }
      const a = k2ang(e, w.player) + Math.sin(u * 3.2) * 0.75 * mv.dir, v = K.spd[ph] * DT * Math.min(1, u * 3); if (Math.abs(Math.cos(a)) > 0.2) e.dir = Math.cos(a) > 0 ? 1 : -1; w.k2Move(e, e.x + Math.cos(a) * v, e.y + Math.sin(a) * v) || w.k2Move(e, e.x + Math.cos(a + 1.2) * v, e.y + Math.sin(a + 1.2) * v);
      mv.hc -= DT; if (mv.hc <= 0 && pd(w.player, e.x, e.y) < K.r) { mv.hc = 0.6; if (w.k2Circle(e, e.x, e.y, K.r, K.k, 'chill')) w.knockPlayer(e.x, e.y, 60); }
      if ((mv.sh -= DT) <= 0) { mv.sh = K.every; mv.a += 0.42 * mv.dir; for (let i = 0; i < K.arms[ph]; i++) { const b = mv.a + i * PI2 / K.arms[ph]; petal(w, e, e.x + Math.cos(b) * 16, e.y - 8 + Math.sin(b) * 11, b, K.pspd, K.pk); } } } },
  blink: { cd: 9, cd0: 4, when: (w, e, p, d) => d < 80 ? 1.6 : d > 200 ? 1 : 0, // 망토로 몸을 감싸 꽃잎으로 흩어진다 → 꽃잎이 날아간 자리에서 다시 선다
    start(w, e, p, mv) { const K = C.blink; let to = null; const back = k2ang(p, e); for (let i = 0; i < 12 && !to; i++) { const a = back + w.rng.range(-1.5, 1.5), d = w.rng.range(118, 158), q = w.k2Spot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.7, e.r); if (q && !w.blocked(q.x, q.y, e.r) && Math.hypot(q.x - e.x, q.y - e.y) > 50) to = q; } if (!to) return false; mv.to = to; mv.t = K.wind + K.fly + K.back; return K.wind; },
    tick(w, e, p, mv, el) { const K = C.blink, u = (el - K.wind) / K.fly; if (u < 0) return; if (!mv.on) { mv.on = true; mv.x0 = e.x; mv.y0 = e.y; w.emit({ t: 'qnStream', x: e.x, y: e.y, tx: mv.to.x, ty: mv.to.y, dur: K.fly }); }
      if (u < 1) { hide(e, true); const v = u * u * (3 - 2 * u); e.x = mv.x0 + (mv.to.x - mv.x0) * v; e.y = mv.y0 + (mv.to.y - mv.y0) * v; return; }
      if (!mv.done) { mv.done = true; e.x = mv.to.x; e.y = mv.to.y; hide(e, false); e.dir = w.player.x >= e.x ? 1 : -1; mv.turn = true; show(w, mv, 'waltz', 15, null, 7); w.emit({ t: 'qnForm', x: e.x, y: e.y }); } } },
  // ── 아래는 고르지 않는다 (CUT) ──
  fan: { cd: 12, cd0: 4, when: (w, e, p, d) => d < 175 ? 2 : 0.3, // 눈보라에 떠밀린다: 거슬러 걷거나 옆으로 빠진다
    start(w, e, p, mv, ph) { const K = C.fan; mv.t = K.wind + K.t[ph] + 0.3; w.emit({ t: 'qnFanTele', x: e.x, y: e.y, a: mv.ang, arc: K.arc, len: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.fan, T = K.t[ph], u = el - K.wind; if (u < 0 || u > T) return; if (!mv.on) { mv.on = true; w.k2Obj({ kind: 'qnGale', src: e, x: e.x, y: e.y, a: mv.ang, arc: K.arc, len: K.len, t: T, tick(_, o) { if (e.mv !== mv) return false; o.a = mv.ang; } }); }
      mv.ang += Math.max(-0.5 * DT, Math.min(0.5 * DT, wrap(k2ang(e, w.player) - mv.ang))); const pl = w.player, d = pd(pl, e.x, e.y), da = Math.abs(wrap(Math.atan2((pl.y - e.y) / GROUND_RY, pl.x - e.x) - mv.ang));
      if (d < K.len && da < K.arc / 2) { const f = K.push[ph] * Math.min(1, u * 4) * DT; shove(w, Math.cos(mv.ang) * f, Math.sin(mv.ang) * f); }
      if ((mv.hc = (mv.hc || 0.2) - DT) <= 0) { mv.hc = K.tickT; w.k2Fan(e, e.x, e.y, mv.ang, K.arc, K.len, K.k, 'chill', { noKb: true }); }
      if (ph && (mv.sh = (mv.sh || 0) - DT) <= 0) { mv.sh = K.shard; petal(w, e, e.x + Math.cos(mv.ang) * 18, e.y - 10, mv.ang + w.rng.range(-0.5, 0.5) * K.arc, 210, 0.5, { life: 1.1 }); } } },
  mirrors: { cd: 24, cd0: 5, when: () => 2.2, // 거울 방: 여왕이 비친 거울을 들이받으면 깨지고 여왕이 튕겨 나온다
    start(w, e, p, mv, ph) { const K = C.mirrors, n = K.n[ph], L = [], a0 = w.rng.range(0, PI2), pl = w.player; for (let i = 0; i < n; i++) { let s = null; for (let j = 0; j < 5 && !s; j++) { const a = a0 + i * PI2 / n + j * 0.17, d = K.r * (1 - j * 0.12), q = w.k2Spot(pl.x + Math.cos(a) * d, pl.y + Math.sin(a) * d * 0.72, 8); if (q && L.every((z) => Math.hypot(z.x - q.x, z.y - q.y) > 34)) s = q; } if (s) L.push(s); } if (L.length < 2) return false;
      mv.t = 40; mv.L = L.map((s) => w.k2Obj({ kind: 'qnMirror', src: e, x: s.x, y: s.y, t: 40, on: 0, v: 0 })); w.emit({ t: 'qnMirrorRise', L }); mv.at = -1; mv.n = 0; mv.next = K.wind + 0.35; w.emit({ t: 'qnForm', x: e.x, y: e.y }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.mirrors; if (e.windT > 0) return true; const pl = w.player; if (!mv.done) hide(e, true); else return;
      const end = (o, hurt) => { mv.done = true; for (const z of mv.L) { z.t = 0; w.emit({ t: 'qnMirrorBreak', x: z.x, y: z.y }); } const s = w.k2Spot(o.x, o.y + 8, e.r) || w.floorNear(o.x, o.y, e.r) || { x: mv.x0 ?? e.x, y: mv.y0 ?? e.y }; e.x = s.x; e.y = s.y; hide(e, false); if (hurt) { w.emit({ t: 'shake', v: 9 }); e.mv = null; e.kDaze = K.daze; w.k2Start(e, w.player, 'queen', 'dazed'); } else { w.emit({ t: 'qnForm', x: e.x, y: e.y }); mv.t = 0.3; show(w, mv, 'idle', 8); } };
      for (const o of mv.L) o.v = Math.max(0, Math.min(1, o.v + (o.on ? 5 : -5) * DT));
      const cur = mv.L[mv.at]; if (cur && cur.on && pd(pl, cur.x, cur.y) < K.hit) { end(cur, true); return true; }
      if (el < mv.next) return true; if (mv.n >= K.shots[ph]) { end(cur || mv.L[0], false); return true; }
      if (cur) cur.on = 0; mv.at = (Math.max(0, mv.at) + (mv.at < 0 ? 0 : w.rng.int(1, mv.L.length - 1))) % mv.L.length; const o = mv.L[mv.at]; o.on = 1; mv.n++; mv.next = el + (mv.n === 1 ? K.look : K.every); const lead = mv.n === 1 ? K.look - 0.1 : K.every - 0.12;
      const q = ahead(w, 0.2), a = Math.atan2(q.y - o.y + 22, q.x - o.x); w.emit({ t: 'qnMirrorAim', x: o.x, y: o.y - 24, a, len: 230, dur: lead });
      w.k2Later(e, lead, () => { if (e.mv !== mv || mv.done) return; w.emit({ t: 'qnMirrorShot', x: o.x, y: o.y - 24, a }); for (const s of ph >= 2 ? [-0.2, 0, 0.2] : [0]) lance(w, e, o.x + Math.cos(a) * 10, o.y - 24 + Math.sin(a) * 10, a + s, K.k); }); return true; } },
  rose: { cd: 11, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.rose; mv.t = K.wind + K.n[ph] * 0.3 + 0.5; for (let i = 0; i < K.n[ph]; i++) w.k2Later(e, K.wind + i * K.every, () => { const q = ahead(w, 0.35), a = w.rng.range(0, PI2), d = i ? w.rng.range(50, 90) : 0, s = w.k2Spot(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.7, 6); if (!s) return; w.emit({ t: 'qnSeed', x: e.x + e.dir * 12, y: e.y - 26, tx: s.x, ty: s.y, dur: 0.3 }); w.k2Obj({ kind: 'qnRose', src: e, x: s.x, y: s.y, r: K.r, grow: K.grow, t: K.grow + 1.1, tick(_, o) { if (o.done || o.el < K.grow) return; o.done = true; w.k2Circle(e, o.x, o.y, K.r, K.k, 'chill'); w.emit({ t: 'qnBloom', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 5 }); const n = K.petals[ph], b0 = w.rng.range(0, 1); for (let r = 0; r < K.rings[ph]; r++) w.k2Later(e, r * 0.35, () => { for (let j = 0; j < n; j++) petal(w, e, o.x + Math.cos(b0 + (j + r / 2) * PI2 / n) * 14, o.y - 8 + Math.sin(b0 + (j + r / 2) * PI2 / n) * 10, b0 + (j + r / 2) * PI2 / n, K.pspd, K.pk); }); } }); }); return K.wind; } },
  chandelier: { cd: 13, cd0: 4, when: () => 1.9, // 그림자가 먼저 · 떨어지면 산산조각이 사방으로
    start(w, e, p, mv, ph) { const K = C.chandelier; mv.t = K.wind + 0.7 + (K.n[ph] - 1) * 0.6; for (let j = 0; j < K.n[ph]; j++) w.k2Later(e, K.wind + j * 0.75, () => { const q = ahead(w, 0.3), s = w.k2Spot(q.x, q.y, 6) || q; w.k2Obj({ kind: 'qnChand', src: e, x: s.x, y: s.y, r: K.r, fall: K.fall, t: K.fall, tick(_, o) { if (o.t > DT * 1.01) return; w.k2Circle(e, o.x, o.y, K.r, K.k, 'chill'); w.emit({ t: 'qnChandHit', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 13 }); const n = K.shards[ph], b = w.rng.range(0, 1); for (let i = 0; i < n; i++) petal(w, e, o.x + Math.cos(b + i * PI2 / n) * 30, o.y - 4 + Math.sin(b + i * PI2 / n) * 22, b + i * PI2 / n, K.sspd, K.sk, { life: 1.3, shard: 1 }); return false; } }); }); return K.wind; } },
  zero: { cd: 26, cd0: 6, ph: 1, when: () => 3, // 숨 멎는 추위: 멈추면 발부터 얼어 올라온다 · 계속 움직인다
    start(w, e, p, mv, ph) { const K = C.zero; mv.t = K.wind + K.t[ph] + 0.3; w.k2Obj({ kind: 'qnZero', src: e, id: e.id, x: e.x, y: e.y, wind: K.wind, f: 0, t: K.wind + K.t[ph], tick(_, o) { if (e.mv !== mv) return false; const pl = w.player; if (o.el < K.wind) { o.px = pl.x; o.py = pl.y; return; } const mvd = Math.hypot(pl.x - o.px, pl.y - o.py) > 14 * DT; o.px = pl.x; o.py = pl.y; if (o.lock > 0) { o.lock -= DT; return; } o.f = Math.max(0, Math.min(1, o.f + (mvd ? -K.thaw : 1 / K.fill) * DT)); if (o.f >= 1) { o.f = 0; o.lock = K.stun; w.k2Hit(e, only(w), K.k, pl.x, pl.y, 'chill', { sure: true }); w.ccPlayer?.({ stun: K.stun }); w.emit({ t: 'qnFrozen', dur: K.stun }); w.emit({ t: 'shake', v: 7 }); }
      if ((o.fl = (o.fl || 0) - DT) <= 0) { o.fl = K.flakes; const a = w.rng.range(0, PI2), q = w.k2Spot(pl.x + Math.cos(a) * 78, pl.y + Math.sin(a) * 56, 4); if (q) { w.emit({ t: 'qnFlake', x: q.x, y: q.y }); w.k2Later(e, 0.45, () => petal(w, e, q.x, q.y - 8, k2ang(q, w.player), 105, 0.55, { life: 1.6 })); } } } }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT <= 0 && !mv.on) { mv.on = true; show(w, mv, 'zero', 8, [2, 6]); } } },
};
const EXTRA = {
  bow: { // 왈츠 끝의 인사: 치맛자락을 펼쳐 깊이 무릎을 굽힌다 (받는 피해 ×1.35)
    start(w, e, p, mv, ph) { mv.t = C.bow.t[ph]; e.takeK = C.bow.takeK; show(w, mv, 'bow', 10); w.emit({ t: 'qnBow', id: e.id, x: e.x, y: e.y, dur: mv.t }); return 0; },
    tick(w, e, p, mv, el) { e.takeK = C.bow.takeK; if (el > 0.36 && !mv.lp && mv.t > 0.4) { mv.lp = true; show(w, mv, 'bow', 4, [3, 6]); } if (mv.t < 0.28 && !mv.up) { mv.up = true; show(w, mv, 'bow', 9, null, 6); } if (mv.t <= 0) e.mvCd = Math.min(e.mvCd ?? 0, 0.15); } },
  dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 2.4; e.takeK = C.mirrors.takeK; w.emit({ t: 'qnDaze', id: e.id, x: e.x, y: e.y, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = C.mirrors.takeK; } },
};
export const QUEEN_KIT = { gap: [0.45, 0.85], skills: SK, extra: EXTRA, melee: { r: 62, t: 1.4, use: ['wall', 'blink', 'spikes'] } };
const kit = makeKit('queen', QUEEN_KIT);
export const QueenMethods = { ...kit, queenTimers(e) { if (e.kGone && e.mv?.k !== 'blink' && e.mv?.k !== 'mirrors') hide(e, false); if (!e.mv && e.takeK > 1) e.takeK = 1; return kit.queenTimers.call(this, e); } }; // 꽃잎으로 흩어진 채 기술이 끊겨도 반드시 다시 나타난다

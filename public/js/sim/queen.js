// 40층 얼음 여왕의 새 기술 열 (climbWitch.ownKit = 'queen' · 2026-12-22 사용자: 스킬은 열다섯 개 이상 · 각기 다른 이펙트) — 먼저 있던 여섯(얼음벽 밀치기 · 가시 · 창 · 덩어리 · 혜성 · 순간이동)은 sim/frost.js
//   서리 왈츠(빙글빙글 돌며 다가온다 · 꽃잎이 나선으로) · 서리 부채(눈보라에 떠밀린다 · 거슬러 걷는다) · 거울 방(여왕이 거울 속으로 · 여왕이 비친 거울에 몸을 부딪치면 깨지고 비틀) · 맞물리는 얼음벽(양쪽에서 밀려와 가운데에서 맞물린다)
//   얼음 장미(봉오리가 활짝 피며 꽃잎을 쏜다) · 백조 행렬(지나간 자리가 언다) · 샹들리에(떨어져 산산조각) · 고드름 줄(박혔다가 차례로 깨진다) · 창의 원무(나를 둘러싼 창이 차례로) · 숨 멎는 추위(멈춰 서 있으면 얼어붙는다 · 2단계~)
// 그림은 render/queenfx.js ('qn…' 사건 · k2Objs 의 qn 물건)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const QUEEN2 = {
  waltz: { wind: 0.65, t: [2.4, 2.9, 3.4], spd: [58, 66, 76], r: 30, k: 1.0, every: 0.13, pspd: 128, pk: 0.55, arms: [2, 2, 3] },
  fan: { wind: 0.6, t: [1.5, 1.8, 2.1], arc: 1.25, len: 210, push: [74, 84, 94], k: 0.5, tickT: 0.45, shard: 0.22 },
  mirrors: { wind: 0.6, n: [3, 4, 5], r: 104, look: 0.85, shots: [4, 6, 8], every: 0.62, spd: 340, k: 1.0, hit: 15, daze: 2.4, takeK: 1.4 },
  crush: { wind: 0.7, d: 150, wait: 0.7, spd: 130, half: 78, w: 22, k: 1.9, gap: 40, n: [1, 1, 2] },
  rose: { wind: 0.6, n: [1, 2, 3], every: 0.45, grow: 1.05, r: 34, k: 1.2, petals: [12, 14, 16], pspd: 118, pk: 0.65, rings: [1, 2, 2] },
  swans: { wind: 0.6, n: [3, 4, 5], every: 0.34, tele: 0.8, spd: 215, len: 400, w: 22, k: 1.1, sp: 40, ice: 5 },
  chandelier: { wind: 0.55, fall: 1.25, r: 50, k: 2.1, shards: [10, 12, 16], sspd: 150, sk: 0.6, n: [1, 1, 2] },
  icicles: { wind: 0.55, n: [5, 6, 8], every: 0.17, fall: 0.6, r: 19, k: 1.1, stay: 0.9, step: 0.16, br: 36, bk: 1.1 },
  ring: { wind: 0.6, n: [8, 10, 12], r: 92, hold: 0.75, every: 0.17, spd: 380, k: 0.85 },
  zero: { wind: 0.95, t: [4, 4.5, 5.5], fill: 1.15, thaw: 1.4, k: 1.6, stun: 1.0, flakes: 0.34 },
};
const C = QUEEN2, PI2 = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const hide = (w, e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const show = (w, mv, k, fps = 11, loop = null) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; mv.showLoop = loop; };
const only = (w) => (q) => q === w.player;
const petal = (w, e, x, y, a, spd, k, o = {}) => w.k2Shot(e, x, y, a, spd, { k, life: 2.1, rad: 5, status: 'chill', hand: 'qnPetal', hitFx: 'qnPetalPop', ...o });
const lance = (w, e, x, y, a, spd, k) => w.k2Shot(e, x, y, a, spd, { k, life: 1.1, rad: 6, status: 'chill', hand: 'qnLance', hitFx: 'qnPetalPop' });

const SK = {
  waltz: { cd: 12, cd0: 3, when: (w, e, p, d) => d < 190 ? 2 : 0.6,
    start(w, e, p, mv, ph) { mv.t = C.waltz.wind + C.waltz.t[ph] + 0.35; mv.sh = 0; mv.a = mv.ang; mv.hc = 0; mv.dir = w.rng.range(0, 1) < 0.5 ? 1 : -1; w.emit({ t: 'qnCurtsy', x: e.x, y: e.y, dur: C.waltz.wind }); return C.waltz.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.waltz, T = K.t[ph], u = el - K.wind; if (u < 0) return; if (u > T) { if (!mv.off) { mv.off = true; show(w, mv, 'idle', 8); } return; }
      if (!mv.on) { mv.on = true; show(w, mv, 'waltz', 15, [2, 10]); w.k2Obj({ kind: 'qnWaltz', src: e, x: e.x, y: e.y, t: T, tick(_, o) { if (e.mv !== mv) return false; o.x = e.x; o.y = e.y; } }); }
      const a = k2ang(e, w.player) + Math.sin(u * 3.2) * 0.75 * mv.dir, v = K.spd[ph] * DT * Math.min(1, u * 3); w.k2Move(e, e.x + Math.cos(a) * v, e.y + Math.sin(a) * v) || w.k2Move(e, e.x + Math.cos(a + 1.2) * v, e.y + Math.sin(a + 1.2) * v);
      mv.hc -= DT; if (mv.hc <= 0 && pd(w.player, e.x, e.y) < K.r) { mv.hc = 0.6; if (w.k2Circle(e, e.x, e.y, K.r, K.k, 'chill')) w.knockPlayer(e.x, e.y, 60); }
      if ((mv.sh -= DT) <= 0) { mv.sh = K.every; mv.a += 0.42 * mv.dir; for (let i = 0; i < K.arms[ph]; i++) { const b = mv.a + i * PI2 / K.arms[ph]; petal(w, e, e.x + Math.cos(b) * 16, e.y - 8 + Math.sin(b) * 11, b, K.pspd, K.pk); } } } },
  fan: { cd: 12, cd0: 4, when: (w, e, p, d) => d < 175 ? 2 : 0.3, // 눈보라에 떠밀린다: 거슬러 걷거나 옆으로 빠진다
    start(w, e, p, mv, ph) { const K = C.fan; mv.t = K.wind + K.t[ph] + 0.3; w.emit({ t: 'qnFanTele', x: e.x, y: e.y, a: mv.ang, arc: K.arc, len: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.fan, T = K.t[ph], u = el - K.wind; if (u < 0 || u > T) return; if (!mv.on) { mv.on = true; w.k2Obj({ kind: 'qnGale', src: e, x: e.x, y: e.y, a: mv.ang, arc: K.arc, len: K.len, t: T, tick(_, o) { if (e.mv !== mv) return false; o.a = mv.ang; } }); }
      mv.ang += Math.max(-0.5 * DT, Math.min(0.5 * DT, wrap(k2ang(e, w.player) - mv.ang))); const pl = w.player, d = pd(pl, e.x, e.y), da = Math.abs(wrap(Math.atan2((pl.y - e.y) / GROUND_RY, pl.x - e.x) - mv.ang));
      if (d < K.len && da < K.arc / 2) { const f = K.push[ph] * Math.min(1, u * 4) * DT; shove(w, Math.cos(mv.ang) * f, Math.sin(mv.ang) * f); }
      if ((mv.hc = (mv.hc || 0.2) - DT) <= 0) { mv.hc = K.tickT; w.k2Fan(e, e.x, e.y, mv.ang, K.arc, K.len, K.k, 'chill', { noKb: true }); }
      if (ph && (mv.sh = (mv.sh || 0) - DT) <= 0) { mv.sh = K.shard; petal(w, e, e.x + Math.cos(mv.ang) * 18, e.y - 10, mv.ang + w.rng.range(-0.5, 0.5) * K.arc, 210, 0.5, { life: 1.1 }); } } },
  mirrors: { cd: 24, cd0: 5, when: (w, e, p, d) => 2.2, // 거울 방: 여왕이 비친 거울을 들이받으면 깨지고 여왕이 튕겨 나온다
    start(w, e, p, mv, ph) { const K = C.mirrors, n = K.n[ph], L = [], a0 = w.rng.range(0, PI2), pl = w.player; for (let i = 0; i < n; i++) { let s = null; for (let j = 0; j < 5 && !s; j++) { const a = a0 + i * PI2 / n + j * 0.17, d = K.r * (1 - j * 0.12), q = w.k2Spot(pl.x + Math.cos(a) * d, pl.y + Math.sin(a) * d * 0.72, 8); if (q && L.every((z) => Math.hypot(z.x - q.x, z.y - q.y) > 34)) s = q; } if (s) L.push(s); } if (L.length < 2) return false;
      mv.t = 40; mv.L = L.map((s) => w.k2Obj({ kind: 'qnMirror', src: e, x: s.x, y: s.y, t: 40, on: 0, v: 0 })); w.emit({ t: 'qnMirrorRise', L }); mv.at = -1; mv.n = 0; mv.next = K.wind + 0.35; w.emit({ t: 'frostBlinkOut', x: e.x, y: e.y }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.mirrors; if (e.windT > 0) return true; const pl = w.player; if (!mv.done) hide(w, e, true); else return;
      const end = (o, hurt) => { mv.done = true; for (const z of mv.L) { z.t = 0; w.emit({ t: 'qnMirrorBreak', x: z.x, y: z.y }); } const s = w.k2Spot(o.x, o.y + 8, e.r) || w.floorNear(o.x, o.y, e.r) || { x: mv.x0 ?? e.x, y: mv.y0 ?? e.y }; e.x = s.x; e.y = s.y; hide(w, e, false); if (hurt) { w.emit({ t: 'shake', v: 9 }); e.mv = null; e.kDaze = K.daze; w.k2Start(e, w.player, 'queen', 'dazed'); } else { w.emit({ t: 'frostBlinkIn', x: e.x, y: e.y }); mv.t = 0.3; show(w, mv, 'idle', 8); } };
      for (const o of mv.L) o.v = Math.max(0, Math.min(1, o.v + (o.on ? 5 : -5) * DT));
      const cur = mv.L[mv.at]; if (cur && cur.on && pd(pl, cur.x, cur.y) < K.hit) { end(cur, true); return true; }
      if (el < mv.next) return true; if (mv.n >= K.shots[ph]) { end(cur || mv.L[0], false); return true; }
      if (cur) cur.on = 0; mv.at = (Math.max(0, mv.at) + (mv.at < 0 ? 0 : w.rng.int(1, mv.L.length - 1))) % mv.L.length; const o = mv.L[mv.at]; o.on = 1; mv.n++; mv.next = el + (mv.n === 1 ? K.look : K.every); const lead = mv.n === 1 ? K.look - 0.1 : K.every - 0.12;
      const q = ahead(w, 0.2), a = Math.atan2(q.y - o.y + 22, q.x - o.x); w.emit({ t: 'qnMirrorAim', x: o.x, y: o.y - 24, a, len: 230, dur: lead });
      w.k2Later(e, lead, () => { if (e.mv !== mv || mv.done) return; w.emit({ t: 'qnMirrorShot', x: o.x, y: o.y - 24, a }); for (const s of ph >= 2 ? [-0.2, 0, 0.2] : [0]) lance(w, e, o.x + Math.cos(a) * 10, o.y - 24 + Math.sin(a) * 10, a + s, K.spd, K.k); }); return true; } },
  crush: { cd: 14, cd0: 4, when: (w, e, p, d) => d > 50 ? 2 : 1.1, // 양쪽에서 밀려와 맞물린다: 위 아래로 빠지거나 뚫린 틈으로
    start(w, e, p, mv, ph) { const K = C.crush; mv.t = K.wind + (K.n[ph] - 1) * 1.1 + 0.8; for (let j = 0; j < K.n[ph]; j++) w.k2Later(e, K.wind - 0.35 + j * 1.3, () => { const q = ahead(w, 0.15), gy = q.y + w.rng.range(-0.75, 0.75) * K.half; w.k2Obj({ kind: 'qnCrush', src: e, x: q.x, y: q.y, d: K.d, half: K.half, gy, gap: K.gap, w: K.w, wait: K.wait, t: K.wait + (K.d - K.w / 2) / K.spd + 0.55, tick(_, o) { o.at = K.d - Math.max(0, o.el - K.wait) * K.spd; if (o.at <= K.w / 2) { o.at = K.w / 2; if (!o.shut) { o.shut = true; w.emit({ t: 'qnCrushHit', x: o.x, y: o.y, half: K.half, gy, gap: K.gap }); w.emit({ t: 'shake', v: 11 }); } }
        if (o.el < K.wait || o.t < 0.35) return; const pl = w.player, dx = Math.abs(pl.x - o.x), dy = Math.abs(pl.y - o.y); if (o.hit || dy > K.half || Math.abs(pl.y - gy) < K.gap / 2 || Math.abs(dx - o.at) > K.w / 2 + 4) return; o.hit = true; const s = Math.sign(pl.x - o.x) || 1; if (w.k2Hit(e, only(w), K.k, o.x + s * (o.at + 20), pl.y, 'chill')) w.knockPlayer(o.x + s * (o.at + 20), pl.y, 60); } }); }); return K.wind; } },
  rose: { cd: 11, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.rose; mv.t = K.wind + K.n[ph] * 0.3 + 0.5; for (let i = 0; i < K.n[ph]; i++) w.k2Later(e, K.wind + i * K.every, () => { const q = ahead(w, 0.35), a = w.rng.range(0, PI2), d = i ? w.rng.range(50, 90) : 0, s = w.k2Spot(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.7, 6); if (!s) return; w.emit({ t: 'qnSeed', x: e.x + e.dir * 12, y: e.y - 26, tx: s.x, ty: s.y, dur: 0.3 }); w.k2Obj({ kind: 'qnRose', src: e, x: s.x, y: s.y, r: K.r, grow: K.grow, t: K.grow + 1.1, tick(_, o) { if (o.done || o.el < K.grow) return; o.done = true; w.k2Circle(e, o.x, o.y, K.r, K.k, 'chill'); w.emit({ t: 'qnBloom', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 5 }); const n = K.petals[ph], b0 = w.rng.range(0, 1); for (let r = 0; r < K.rings[ph]; r++) w.k2Later(e, r * 0.35, () => { for (let j = 0; j < n; j++) petal(w, e, o.x + Math.cos(b0 + (j + r / 2) * PI2 / n) * 14, o.y - 8 + Math.sin(b0 + (j + r / 2) * PI2 / n) * 10, b0 + (j + r / 2) * PI2 / n, K.pspd, K.pk); }); } }); }); return K.wind; } },
  swans: { cd: 13, cd0: 3, when: (w, e, p, d) => d > 60 ? 2 : 0.8, // 백조들이 줄지어 미끄러져 지나간다 · 지나간 자리는 얼음판
    start(w, e, p, mv, ph) { const K = C.swans, n = K.n[ph], dir = e.dir || 1, y0 = w.player.y, x0 = w.player.x - dir * K.len * 0.5, o0 = w.rng.range(0, 1) < 0.5 ? 1 : -1; mv.t = K.wind + n * K.every + 0.4; for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.every, () => { const y = y0 + (i - (n - 1) / 2) * o0 * K.sp + (i === 0 ? 0 : w.rng.range(-6, 6)); w.emit({ t: 'qnSwanTele', x: x0, y, dir, len: K.len, w: K.w, dur: K.tele }); w.k2Obj({ kind: 'qnSwan', src: e, x: x0, y, dir, i, tele: K.tele, t: K.tele + K.len / K.spd, max: K.tele + K.len / K.spd, tr: 0, tick(_, o) { if (o.el < K.tele) return; o.x += dir * K.spd * DT; const pl = w.player; if (!o.hit && Math.abs(pl.x - o.x) < 22 && Math.abs(pl.y - o.y) < K.w / 2 + 4) { o.hit = true; if (w.k2Hit(e, only(w), K.k, o.x - dir * 10, o.y, 'chill')) w.knockPlayer(o.x - dir * 20, o.y, 50); }
      if ((o.tr -= DT) <= 0) { o.tr = 0.11; w.emit({ t: 'qnSwanWake', x: o.x, y: o.y, dir }); if ((o.ic = (o.ic || 0) + 1) % 4 === 2 && !w.wallAt?.(o.x, o.y)) w.frostIceAt?.(o.x, o.y, 17, K.ice); } } }); }); return K.wind; } },
  chandelier: { cd: 13, cd0: 4, when: () => 1.9, // 그림자가 먼저 · 떨어지면 산산조각이 사방으로
    start(w, e, p, mv, ph) { const K = C.chandelier; mv.t = K.wind + 0.7 + (K.n[ph] - 1) * 0.6; for (let j = 0; j < K.n[ph]; j++) w.k2Later(e, K.wind + j * 0.75, () => { const q = ahead(w, 0.3), s = w.k2Spot(q.x, q.y, 6) || q; w.k2Obj({ kind: 'qnChand', src: e, x: s.x, y: s.y, r: K.r, fall: K.fall, t: K.fall, tick(_, o) { if (o.t > DT * 1.01) return; w.k2Circle(e, o.x, o.y, K.r, K.k, 'chill'); w.emit({ t: 'qnChandHit', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 13 }); const n = K.shards[ph], b = w.rng.range(0, 1); for (let i = 0; i < n; i++) petal(w, e, o.x + Math.cos(b + i * PI2 / n) * 30, o.y - 4 + Math.sin(b + i * PI2 / n) * 22, b + i * PI2 / n, K.sspd, K.sk, { life: 1.3, shard: 1 }); return false; } }); }); return K.wind; } },
  icicles: { cd: 11, cd0: 2, when: () => 2, // 박힌 고드름이 박힌 차례대로 깨진다
    start(w, e, p, mv, ph) { const K = C.icicles, n = K.n[ph]; mv.t = K.wind + n * 0.1 + 0.6; for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.every, () => { const q = ahead(w, 0.3), a = i * 2.4 + mv.ang, d = i % 3 === 0 ? 0 : 44 + (i % 2) * 26, s = w.k2Spot(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.7, 5); if (!s) return; const boom = K.fall + (n - 1 - i) * K.every + K.stay + i * K.step; w.k2Obj({ kind: 'qnIcicle', src: e, x: s.x, y: s.y, r: K.r, fall: K.fall, boom, br: K.br, t: boom, tick(_, o) { if (!o.down && o.el >= K.fall) { o.down = true; w.k2Circle(e, o.x, o.y, K.r, K.k, 'chill'); w.emit({ t: 'qnIcicleHit', x: o.x, y: o.y }); if (i % 2 === 0) w.emit({ t: 'shake', v: 3 }); } if (o.t <= DT * 1.01) { w.k2Circle(e, o.x, o.y, K.br, K.bk, 'chill'); w.emit({ t: 'qnIcicleBurst', x: o.x, y: o.y, r: K.br }); return false; } } }); }); return K.wind; } },
  ring: { cd: 12, cd0: 3, when: (w, e, p, d) => 1.9, // 나를 둘러싼 창들이 차례로 날아든다 · 빈 쪽으로 빠져나간다
    start(w, e, p, mv, ph) { const K = C.ring, n = K.n[ph]; mv.t = K.wind + 0.9; w.k2Later(e, K.wind, () => { const pl = w.player, cx = pl.x, cy = pl.y, a0 = w.rng.range(0, PI2), dir = w.rng.range(0, 1) < 0.5 ? 1 : -1; w.emit({ t: 'qnRingOut', x: cx, y: cy }); for (let i = 0; i < n; i++) { const a = a0 + dir * i * (PI2 * 0.86) / n, go = K.hold + i * K.every; w.k2Obj({ kind: 'qnSpear', src: e, x: cx + Math.cos(a) * K.r, y: cy + Math.sin(a) * K.r * 0.72, i, born2: i * 0.03, go, t: go, a: a + Math.PI, tick(_, o) { if (o.el < go - 0.22) { const q = w.player; o.a = Math.atan2(q.y - o.y, q.x - o.x); } else o.aim = true; if (o.t <= DT * 1.01) { lance(w, e, o.x, o.y - 10, o.a, K.spd, K.k); w.emit({ t: 'qnSpearGo', x: o.x, y: o.y - 10, a: o.a }); return false; } } }); } }); return K.wind; } },
  zero: { cd: 26, cd0: 6, ph: 1, when: () => 3, // 숨 멎는 추위: 멈추면 발부터 얼어 올라온다 · 계속 움직인다
    start(w, e, p, mv, ph) { const K = C.zero; mv.t = K.wind + K.t[ph] + 0.3; w.k2Obj({ kind: 'qnZero', src: e, id: e.id, x: e.x, y: e.y, wind: K.wind, f: 0, t: K.wind + K.t[ph], tick(_, o) { if (e.mv !== mv) return false; const pl = w.player; if (o.el < K.wind) { o.px = pl.x; o.py = pl.y; return; } const mvd = Math.hypot(pl.x - o.px, pl.y - o.py) > 14 * DT; o.px = pl.x; o.py = pl.y; if (o.lock > 0) { o.lock -= DT; return; } o.f = Math.max(0, Math.min(1, o.f + (mvd ? -K.thaw : 1 / K.fill) * DT)); if (o.f >= 1) { o.f = 0; o.lock = K.stun; w.k2Hit(e, only(w), K.k, pl.x, pl.y, 'chill', { sure: true }); w.ccPlayer?.({ stun: K.stun }); w.emit({ t: 'qnFrozen', dur: K.stun }); w.emit({ t: 'shake', v: 7 }); }
      if ((o.fl = (o.fl || 0) - DT) <= 0) { o.fl = K.flakes; const a = w.rng.range(0, PI2), q = w.k2Spot(pl.x + Math.cos(a) * 78, pl.y + Math.sin(a) * 56, 4); if (q) { w.emit({ t: 'qnFlake', x: q.x, y: q.y }); w.k2Later(e, 0.45, () => petal(w, e, q.x, q.y - 8, k2ang(q, w.player), 105, 0.55, { life: 1.6 })); } } } }); return K.wind; },
    tick(w, e, p, mv, el) { if (e.windT <= 0 && !mv.on) { mv.on = true; show(w, mv, 'zero', 8, [2, 6]); } } },
};
const EXTRA = { dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 2.4; e.takeK = C.mirrors.takeK; w.emit({ t: 'qnDaze', id: e.id, x: e.x, y: e.y, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = C.mirrors.takeK; } } };
export const QUEEN_KIT = { gap: [0.45, 0.85], skills: SK, extra: EXTRA };
const kit = makeKit('queen', QUEEN_KIT);
// sim/frost.js 의 여섯 기술(queenTimers · queenPick · queenStart · queenTick)과 한 몸으로 굴린다
export const joinQueen = (old) => ({
  queenTimers(e) { const K = old.queenTimers.call(this, e); kit.queenTimers.call(this, e); if (e.kGone && e.mv?.k !== 'mirrors') hide(this, e, false); if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return K; },
  queenPick(e, p, dist) { const ready = !(e.windT > 0) && (e.mvCd ?? 1) <= 0 && dist <= 340; if (ready && !(dist < 70 && e.qk.cd.wall <= 0) && this.rng.chance(0.68) && kit.queenPick.call(this, e, p, dist)) return true; return old.queenPick.call(this, e, p, dist); },
  queenStart(e, p, k) { if (!SK[k] && !EXTRA[k]) return old.queenStart.call(this, e, p, k); if (!e.queenK) kit.queenTimers.call(this, e); return kit.queenStart.call(this, e, p, k); },
  queenTick(e, p, mv) { return SK[mv.k] || EXTRA[mv.k] ? kit.queenTick.call(this, e, p, mv) : old.queenTick.call(this, e, p, mv); },
});

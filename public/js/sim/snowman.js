// 35층 서리 눈사람 (frostOgre.ownKit = 'snow' · 2026-12-24 다시 씀): 던지고 미끄러진다
//   눈밭의 장난꾸러기 — 배로 미끄러져 오다 벽이나 기둥에 처박히면 와르르 무너진다(제 몸을 다시 뭉치는 동안이 빈틈) · 그가 지나간 자리는 모두 얼음판이 되고, 얼음 위에서는 더 멀리 미끄러진다
//   서리 무늬가 자란 바닥 = 곧 맞는 자리 (둥근 눈 결정 = 엉덩방아 · 부채 = 눈 뿜기 · 길게 뻗은 길 = 배 미끄러지기)
//   배치기 · 엉덩방아(얼음판) · 눈 뿜기 · 던지기 · 셋 던지기 · 눈덩이 굴리기 · 미니 눈골렘 · 배 미끄러지기 · 눈 요새(벽을 들이받으면 묻힌다) · 눈사람 도미노 · 얼음 도려내기
//   뺀 것(코드는 남김 · CUT, sim/rites.js): 모자 마술 · 선물 상자 · 톱날 눈송이 · 스노우볼
// 그림은 render/snowfx.js ('sm…' 사건 · k2Objs 의 sm 물건) · 얼음판은 render/ice.js (w.frostIce)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const SNOWMAN = {
  butt: { wind: 0.42, dist: 62, dur: 0.17, w: 17, k: 1.3, push: 100 },
  slam: { wind: 0.7, r: 72, k: 1.5, ice: 68, iceT: 8, again: 0.62 },
  breath: { wind: 0.5, len: 112, arc: [1.0, 1.1, 1.25], k: 0.9, push: 84 },
  throw: { wind: 0.42, spd: 250, life: 1.3, rad: 8, k: 1.1, burst: 24, kids: 4, kspd: 150, kk: 0.5 },   // 2단계부터 터지며 작은 눈덩이 넷
  fan: { wind: 0.5, n: [3, 3, 5], arc: 0.28 },
  roll: { wind: 0.6, spd: 138, turn: 1.35, life: 4.2, r0: 8, r1: 24, grow: 6.8, k: 1.4, boom: 1.6 },   // 구를수록 커진다 · 천천히 나를 따라온다
  adds: { wind: 0.7, n: [2, 3, 4], max: 4 },
  slide: { wind: 0.55, v0: 430, fr: 300, ice: 70, stop: 60, crash: 150, lane: 17, laneT: 5.5, w: 20, k: 1.25, push: 110, min: 70, daze: [2.3, 2.1, 1.9] }, // 눈 위에서는 약 300 · 얼음 위에서는 거의 줄지 않는다
  crumble: { takeK: 1.4 },
  hat: { wind: 0.75, n: [4, 6, 8], every: 0.24, hop: 46, ht: 0.34, rest: 0.1, hops: 6, r: 12, br: 34, k: 0.8 },
  fort: { wind: 0.6, t: [3.2, 3.8, 4.4], r: 33, arc: 1.5, every: 0.34, fall: 0.62, br: 19, k: 0.75, takeK: 0.45, daze: 2.2, bricks: 12 },
  gifts: { wind: 0.6, n: [4, 5, 7], every: 0.12, fuse: 1.15, r: 46, k: 1.15, touch: 14, daze: 1.8 },
  saws: { wind: 0.5, n: [2, 3, 4], arc: 0.42, spd: 135, r: 20, k: 1.0, t: 4.2 },
  domino: { wind: 0.65, n: 9, step: 23, rise: 0.05, wait: 0.25, fall: 0.11, w: 30, k: 1.3, lines: [1, 2, 3], end: 34, ek: 1.2 },
  hole: { wind: 0.4, cut: 0.9, r: 54, k: 1.5, stay: 3.6, tick: 0.55, tk: 0.45, n: [1, 2, 3], every: 0.95 },
  globe: { wind: 0.8, t: 6.2, r: 100, ry: 0.75, beat: 1.45, warn: 0.55, push: [0, 78, 92], k: 1.2, cd: 0.7, flake: 0.5 },
};
const C = SNOWMAN, PI2 = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const gang = (e, p) => Math.atan2((p.y - e.y) / GROUND_RY, p.x - e.x); // 납작한 땅에서 잰 각 (k2Fan)
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const show = (w, mv, k, fps, loop) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; mv.showLoop = loop; };
const only = (w) => (q) => q === w.player;
const hand = (e, a) => ({ x: e.x + Math.cos(a) * 16, y: e.y - 14 + Math.sin(a) * 6 });
const crumble = (w, e, t) => { e.mv = null; e.kDaze = t; w.k2Start(e, w.player, 'snow', 'crumble'); };
const boom = (w, e, x, y, r, k, big) => { w.k2Circle(e, x, y, r, k, 'chill'); w.emit({ t: 'smPuff', x, y, r, big }); };
// 눈덩이 하나 · split: 터지며 작은 눈덩이 넷
const ball = (w, e, x, y, a, split, kid) => { const K = C.throw; w.k2Shot(e, x, y, a, kid ? K.kspd : K.spd, { k: kid ? K.kk : K.k, life: kid ? 0.8 : K.life, rad: kid ? 4 : K.rad, status: 'chill', hand: 'smBall', hitFx: 'smBit', ...(split ? { burst: K.burst, burstFx: 'smBit', onBurst: (pr) => { for (let i = 0; i < K.kids; i++) ball(w, e, pr.x, pr.y, Math.PI / 4 + i / K.kids * PI2, false, true); } } : {}) }); };
// 배로 미끄러져 갈 거리 (눈 위에서는 멈추고 · 얼음 위에서는 거의 줄지 않는다 · 막히면 거기까지)
const glide = (w, e, a, free) => { const K = C.slide; let v = K.v0, d = 0; while (v > K.stop && d < free) { v -= (w.onIce(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d) ? K.ice : K.fr) * DT; d += v * DT; } return Math.min(d, free + 6); };
const SK = {
  butt: { cd: 3.2, cd0: 0.6, when: (w, e, p, d) => d < 80 ? 3 : 0, // 배를 뒤로 뺐다가 튕겨 낸다
    start(w, e, p, mv) { const K = C.butt; mv.L = w.k2Ray(e, mv.ang, K.dist); mv.x0 = e.x; mv.y0 = e.y; mv.t = K.wind + K.dur + 0.26; return K.wind; },
    tick(w, e, p, mv, el) { const K = C.butt, s = (el - K.wind) / K.dur; if (s < 0 || mv.done) return; const u = Math.min(1, s), v = mv.L * (1 - (1 - u) * (1 - u)), c = Math.cos(mv.ang), n = Math.sin(mv.ang), pl = w.player; w.k2Move(e, mv.x0 + c * v, mv.y0 + n * v);
      if (!mv.hit && Math.hypot(pl.x - e.x, pl.y - e.y) < K.w + e.r * 0.5) { mv.hit = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y)) { mv.won = true; w.knockPlayer(e.x, e.y, K.push, { t: 0.3 }); } w.emit({ t: 'smBump', x: e.x + c * 18, y: e.y - 10 + n * 10, a: mv.ang }); w.emit({ t: 'shake', v: 4 }); }
      if (s >= 1) mv.done = true; } },
  slam: { cd: 6, cd0: 1.6, when: (w, e, p, d) => d < 88 ? 2.4 : 0, // 뛰어올라 엉덩방아: 눈 결정이 자란 자리가 그대로 얼음판이 된다
    start(w, e, p, mv, ph) { const K = C.slam; mv.n = ph >= 2 ? 2 : 1; mv.t = K.wind + (mv.n - 1) * K.again + 0.42; w.emit({ t: 'smFrost', kind: 'star', x: e.x, y: e.y, r: K.r, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.slam, i = mv.i || 0; if (i >= mv.n || el < K.wind + i * K.again) return; mv.i = i + 1; w.k2Circle(e, e.x, e.y, K.r, K.k, 'chill'); w.frostIceAt(e.x, e.y + 2, K.ice, K.iceT); w.emit({ t: 'smSlam', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id });
      if (mv.i < mv.n) { w.emit({ t: 'smFrost', kind: 'star', x: e.x, y: e.y, r: K.r, dur: K.again }); w.k2Later(e, 0.12, () => { if (e.mv === mv) show(w, mv, 'slam', 6, null); }); } else if (i) { show(w, mv, 'slam', 11, null); mv.showAt = w.t - 3.1 / 11; } } },
  breath: { cd: 5, cd0: 1, when: (w, e, p, d) => d < 118 ? 1.7 : 0, // 볼을 부풀렸다 눈보라를 뿜어 밀어낸다
    start(w, e, p, mv, ph) { const K = C.breath; mv.ga = gang(e, p); mv.arc = K.arc[ph]; mv.t = K.wind + 0.5; w.emit({ t: 'smFrost', kind: 'fan', x: e.x, y: e.y, a: mv.ga, arc: mv.arc, r: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.breath; if (w.k2Fan(e, e.x, e.y, mv.ga, mv.arc, K.len, K.k, 'chill')) w.knockPlayer(e.x, e.y, K.push, { t: 0.32 }); w.emit({ t: 'smGust', id: e.id, x: e.x, y: e.y, a: mv.ga, arc: mv.arc, r: K.len }); w.emit({ t: 'shake', v: 3 }); } },
  throw: { cd: 2.6, cd0: 0.5, when: (w, e, p, d) => d > 48 ? 2.2 : 0.2,
    start(w, e, p, mv) { mv.t = C.throw.wind + 0.3; return C.throw.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const h = hand(e, mv.ang), a = w.k2Lead(e, C.throw.spd, 0.6, h); ball(w, e, h.x, h.y, a, ph >= 1); w.emit({ t: 'smThrow', x: h.x, y: h.y, a }); } },
  fan: { cd: 5, cd0: 2, when: (w, e, p, d) => d > 110 ? 2 : 0.4,
    start(w, e, p, mv) { mv.t = C.fan.wind + 0.3; return C.fan.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.fan, n = K.n[ph], h = hand(e, mv.ang), a = Math.atan2(w.player.y - h.y, w.player.x - h.x); for (let i = 0; i < n; i++) ball(w, e, h.x, h.y, a + (i - (n - 1) / 2) * K.arc, false); w.emit({ t: 'smThrow', x: h.x, y: h.y, a, big: true }); } },
  roll: { cd: 9, cd0: 3, when: (w, e, p, d) => d > 56 ? 2 : 0.3, // 굴릴수록 커지며 쫓아온다 · 벽이나 기둥에 부딪히게 만든다
    start(w, e, p, mv) { mv.t = C.roll.wind + 0.35; return C.roll.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.roll, a = k2ang(e, w.player); w.emit({ t: 'smThrow', x: e.x + Math.cos(a) * 18, y: e.y, a, big: true });
      w.k2Obj({ kind: 'smRoll', src: e, x: e.x + Math.cos(a) * 20, y: e.y + 2 + Math.sin(a) * 10, a, r: K.r0, d: 0, t: K.life, tick(_, o) { const pl = w.player, da = wrap(k2ang(o, pl) - o.a), v = K.spd * (w.onIce(o.x, o.y) ? 1.25 : 1) * DT, nx = o.x + Math.cos(o.a) * v, ny = o.y + Math.sin(o.a) * v; o.a += Math.max(-K.turn * DT, Math.min(K.turn * DT, da)); o.r = Math.min(K.r1, o.r + K.grow * DT); o.d += v;
        if (w.blocked(nx, ny, o.r * 0.6) || Math.hypot(pl.x - o.x, pl.y - o.y) < o.r + 6 || o.t <= DT * 1.01) { const br = o.r * K.boom; w.k2Hit(e, (q) => Math.hypot(q.x - o.x, q.y - o.y) < br + (q.r || 5), K.k * (0.6 + 0.4 * o.r / K.r1), o.x, o.y, 'chill') && w.knockPlayer(o.x, o.y, 60, { t: 0.3 }); w.emit({ t: 'smPuff', x: o.x, y: o.y, r: br, big: true }); w.emit({ t: 'shake', v: 5 }); return false; }
        o.x = nx; o.y = ny; if (o.d - (o.gd || 0) > 7) { o.gd = o.d; w.emit({ t: 'smGroove', x: o.x, y: o.y, a: o.a, r: o.r }); } } }); } },
  adds: { cd: 15, cd0: 4, when: (w, e) => w.k2Minions(e).length < C.adds.max - 1 ? 1.6 : 0, // 눈을 퍼 올려 미니 눈골렘을 빚는다
    start(w, e, p, mv) { mv.t = C.adds.wind + 0.4; return C.adds.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const n = Math.min(C.adds.n[ph], C.adds.max - w.k2Minions(e).length), a0 = w.rng.range(0, 1); for (let i = 0; i < n; i++) { const a = a0 + i / n * PI2, m = w.k2Summon(e, 'miniSnowman', e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 28, { atk: 0.45, hp: 0.035 }); w.emit({ t: 'smPuff', x: m.x, y: m.y, r: 15 }); } } },
  slide: { cd: 5.5, cd0: 2.4, when: (w, e, p, d) => d > 64 ? 4 : 0.2, // 몸을 던져 배로 미끄러진다: 벽 · 기둥에 처박히면 무너진다
    start(w, e, p, mv) { const K = C.slide, free = w.k2Ray(e, mv.ang, 520), L = glide(w, e, mv.ang, free); if (free < K.min) return false; mv.v = K.v0; mv.lx = e.x; mv.ly = e.y; mv.t = 60; w.emit({ t: 'smFrost', kind: 'lane', x: e.x, y: e.y, a: mv.ang, r: L, w: K.w + e.r * 0.5 - 3, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.slide, c = Math.cos(mv.ang), n = Math.sin(mv.ang), pl = w.player; if (el < K.wind) return; if (!mv.on) { mv.on = true; show(w, mv, 'slide', 14, [4, 8]); w.emit({ t: 'smWhee', x: e.x, y: e.y, a: mv.ang }); }
      if (mv.up != null) { return (mv.up -= DT) > 0; } // 멈춰 엎드렸다가 짚고 일어난다
      mv.v -= (w.onIce(e.x, e.y, mv) ? K.ice : K.fr) * DT; if (mv.v < K.stop) { mv.up = 0.62; show(w, mv, 'rise', 9.6, null); return true; }
      if (!mv.hit && Math.hypot(pl.x - e.x, pl.y - e.y) < K.w + e.r * 0.5) { mv.hit = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y)) w.knockPlayer(e.x, e.y, K.push, { t: 0.3, ang: mv.ang + Math.PI / 2 * (Math.sin(mv.ang - k2ang(e, pl)) > 0 ? -1 : 1) }); w.emit({ t: 'smBump', x: pl.x, y: pl.y - 6, a: mv.ang }); }
      if (!w.k2Move(e, e.x + c * mv.v * DT, e.y + n * mv.v * DT)) { if (mv.v < K.crash) { mv.up = 0.62; show(w, mv, 'rise', 9.6, null); return true; } w.emit({ t: 'smCrash', x: e.x + c * (e.r + 6), y: e.y - 8 + n * e.r, a: mv.ang }); w.emit({ t: 'shake', v: 10 }); w.emit({ t: 'hitstop', v: 0.07, id: e.id }); crumble(w, e, K.daze[ph]); return true; }
      if (Math.hypot(e.x - mv.lx, e.y - mv.ly) > 13) { mv.lx = e.x; mv.ly = e.y; w.frostIceAt(e.x, e.y + 2, K.lane, K.laneT, mv); w.emit({ t: 'smSpray', x: e.x, y: e.y + 2, a: mv.ang, v: mv.v }); }
      return true; } },
  fort: { cd: 20, cd0: 5, when: (w, e, p, d) => d > 58 ? 2 : 0.4,
    start(w, e, p, mv, ph) { const K = C.fort; mv.t = K.wind + K.t[ph] + 0.4; mv.sh = 0.35; w.k2Later(e, K.wind - 0.12, () => { if (e.mv !== mv) return; mv.o = w.k2Obj({ kind: 'smFort', src: e, x: e.x, y: e.y, a: mv.ang, arc: K.arc, r: K.r, t: K.t[ph] + 0.12, tick(_, o) { if (e.mv !== mv) return false; } }); w.emit({ t: 'smFortUp', x: e.x, y: e.y, a: mv.ang, arc: K.arc, r: K.r }); w.emit({ t: 'shake', v: 5 }); }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.fort, u = el - K.wind; if (u < 0) return; const pl = w.player; if (!mv.on) { mv.on = true; e.takeK = K.takeK; show(w, mv, 'fort', 5.8, [4, 6]); }
      if (mv.o && u < K.t[ph]) { const d = pd(pl, e.x, e.y), da = Math.atan2((pl.y - e.y) / GROUND_RY, pl.x - e.x) - mv.ang; if (d < K.r + 10 && Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < K.arc) { mv.o.t = 0; w.emit({ t: 'smFortFall', x: e.x, y: e.y, a: mv.ang, arc: K.arc, r: K.r }); w.emit({ t: 'shake', v: 9 }); crumble(w, e, K.daze); return true; } // 벽을 들이받았다: 와르르 묻힌다
        if ((mv.sh -= DT) <= 0) { mv.sh = K.every / (1 + ph * 0.2); mv.i = (mv.i || 0) + 1; const q = ahead(w, mv.i % 3 ? 0.55 : 0.1), g = w.k2Spot(q.x + w.rng.range(-18, 18), q.y + w.rng.range(-13, 13), 3) || q; w.k2Obj({ kind: 'smLob', src: e, x: g.x, y: g.y, fx: e.x + (mv.i % 2 ? 14 : -14), fy: e.y - 26, r: K.br, max: K.fall, t: K.fall, seed: mv.i, tick(_, o) { if (o.t <= DT * 1.01) { boom(w, e, o.x, o.y, K.br, K.k); return false; } } }); } }
      if (u >= K.t[ph] && !mv.fin) { mv.fin = true; e.takeK = 1; w.emit({ t: 'smFortBurst', x: e.x, y: e.y, a: mv.ang, arc: K.arc, r: K.r }); w.emit({ t: 'shake', v: 6 }); for (let i = 0; i < K.bricks; i++) { const a = mv.ang + ((i + 0.5) / K.bricks - 0.5) * 2 * K.arc; w.k2Shot(e, e.x + Math.cos(a) * K.r, e.y - 8 + Math.sin(a) * K.r * 0.75, a, 175, { k: 0.7, life: 1.2, rad: 6, status: 'chill', hand: 'smBrick', hitFx: 'smBit' }); } } } },
  domino: { cd: 12, cd0: 3, when: (w, e, p, d) => d > 60 ? 2.1 : 0.8, // 눈사람 도미노: 줄지어 솟았다 차례로 쓰러져 온다
    start(w, e, p, mv, ph) { const K = C.domino, L = K.lines[ph]; mv.T0 = K.wind + K.n * K.rise + K.wait; mv.t = mv.T0 + 0.45; w.k2Later(e, K.wind, () => { w.emit({ t: 'shake', v: 3 }); const a0 = k2ang(e, w.player); for (let l = 0; l < L; l++) { let a = a0 + [0, 0.62, -0.62][l], x = e.x + Math.cos(a) * 26, y = e.y + Math.sin(a) * 20; const bend = (l % 2 ? 1 : -1) * 0.07; for (let i = 0; i < K.n; i++) { if (w.wallAt?.(x, y)) break; const last = i === K.n - 1, at = K.n * K.rise + K.wait + i * K.fall, up = i * K.rise, ax = a, ox = x, oy = y; w.k2Obj({ kind: 'smTotem', src: e, x, y, a, up, at, t: at + 0.75, i, tick(_, o) { if (o.done || o.el < at + K.fall) return; o.done = true; w.k2Seg(e, ox, oy, ox + Math.cos(ax) * 40, oy + Math.sin(ax) * 30, K.w, K.k, 'chill'); w.emit({ t: 'smTopple', x: ox + Math.cos(ax) * 34, y: oy + Math.sin(ax) * 26, i }); if (i % 2 === 0) w.emit({ t: 'shake', v: 3 }); if (last) { boom(w, e, ox + Math.cos(ax) * 40, oy + Math.sin(ax) * 30, K.end, K.ek, true); w.emit({ t: 'shake', v: 7 }); } } }); a += bend; x += Math.cos(a) * K.step; y += Math.sin(a) * K.step * 0.85; } } }); return K.wind; },
    tick(w, e, p, mv, el) { if (!mv.pk && el > mv.T0 - 0.22) { mv.pk = true; show(w, mv, 'poke', 10, null); } } }, // 다 세우고 맨 앞 것을 톡
  hole: { cd: 14, cd0: 3, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.hole, n = K.n[ph]; mv.t = K.wind + K.cut + (n - 1) * K.every; for (let j = 0; j < n; j++) w.k2Later(e, K.wind + j * K.every, () => { const q = ahead(w, 0.25), s = w.k2Spot(q.x, q.y, 6) || q; w.k2Obj({ kind: 'smHole', src: e, x: s.x, y: s.y, r: K.r, cut: K.cut, a0: w.rng.range(0, PI2), t: K.cut + K.stay, cd: K.tick, tick(_, o) { if (o.el < K.cut) return; const pl = w.player, inn = pd(pl, o.x, o.y) < K.r - 4; if (!o.dn) { o.dn = true; w.k2Circle(e, o.x, o.y, K.r - 6, K.k, 'chill'); w.emit({ t: 'smPlunge', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 8 }); return; } if (!inn || o.t < 0.3) return; if ((o.cd -= DT) <= 0) { o.cd = K.tick; w.ccPlayer?.({ slow: K.tick }); w.k2Hit(e, only(w), K.tk, o.x, o.y, 'chill'); w.emit({ t: 'smSplash', x: pl.x, y: pl.y }); } } }); }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT <= 0 && !mv.on) { mv.on = true; show(w, mv, 'carve', 7, [2, 7]); } } },
  // ── 아래 넷은 뺐다 (CUT) ──
  hat: { cd: 14, cd0: 2, when: () => 2,
    start(w, e, p, mv, ph) { const K = C.hat, n = K.n[ph], q = w.k2Spot(e.x + (p.x - e.x) * 0.35, e.y + (p.y - e.y) * 0.35, 8) || e; mv.t = K.wind + 0.55 + n * K.every + 0.6; w.k2Later(e, K.wind, () => { if (e.mv !== mv) return; show(w, mv, 'magic', 5, [5, 7]); w.k2Obj({ kind: 'smHat', src: e, id: e.id, x: q.x, y: q.y, fx: e.x + e.dir * 14, fy: e.y - 30, fly: 0.45, out: 0.55 + n * K.every, t: 1.0 + n * K.every, tick(_, o) { if (!o.dn && o.el > o.fly) { o.dn = true; w.emit({ t: 'smLand', x: o.x, y: o.y }); } o.lit = o.dn && o.el < o.out + 0.1; } });
      for (let i = 0; i < n; i++) w.k2Later(e, 0.55 + i * K.every, () => { const a0 = i * 2.4; w.emit({ t: 'smPop', x: q.x, y: q.y }); w.k2Obj({ kind: 'smRabbit', src: e, x: q.x, y: q.y, z: 0, u: 0, n: 0, sx: q.x, sy: q.y, tx: q.x + Math.cos(a0) * 26, ty: q.y + Math.sin(a0) * 18, i, t: 9, tick(_, o) { const pl = w.player; o.u += DT / K.ht; o.dir = o.tx >= o.sx ? 1 : -1; if (o.u < 1) { o.x = o.sx + (o.tx - o.sx) * o.u; o.y = o.sy + (o.ty - o.sy) * o.u; o.z = Math.sin(o.u * Math.PI) * 13; }
        else { o.z = 0; if (o.n && pd(pl, o.x, o.y) < K.r + 4 || o.n >= K.hops) { boom(w, e, o.x, o.y, K.br, K.k); return false; } if (o.u < 1 + K.rest / K.ht) return; o.n++; o.u = 0; o.sx = o.x; o.sy = o.y; const g = ahead(w, 0.25), a = Math.atan2(g.y - o.y, g.x - o.x) + w.rng.range(-0.35, 0.35), d = Math.min(K.hop, Math.hypot(g.x - o.x, g.y - o.y)); const s = w.blocked(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, 4) ? o : { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d }; o.tx = s.x; o.ty = s.y; w.emit({ t: 'frostHop', x: o.x, y: o.y }); } } }); }); }); return K.wind; } },
  gifts: { cd: 14, cd0: 4, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.gifts, n = K.n[ph]; mv.t = K.wind + 0.7; const gold = w.rng.int(1, n - 1), a0 = w.rng.range(0, PI2); w.k2Later(e, K.wind, () => { for (let i = 0; i < n; i++) { const pl = w.player, a = a0 + i * PI2 / (n - 1), d = i ? w.rng.range(56, 84) : 0, s = w.k2Spot(pl.x + Math.cos(a) * d, pl.y + Math.sin(a) * d * 0.75, 7); if (!s) continue; const fly = 0.45 + i * K.every; w.k2Obj({ kind: 'smGift', src: e, x: s.x, y: s.y, fx: e.x, fy: e.y - 44, go: i === gold ? 1 : 0, fly, fuse: K.fuse, r: K.r, t: fly + K.fuse + 0.3, tick(_, o) { const pl2 = w.player; if (o.el < fly) return; if (!o.dn) { o.dn = true; w.emit({ t: 'smLand', x: o.x, y: o.y }); }
        if (o.go && !o.back && !o.pop && pd(pl2, o.x, o.y) < K.touch) { o.back = o.el; o.bx = o.x; o.by = o.y; o.t = 0.5; w.emit({ t: 'smGold', x: o.x, y: o.y }); }
        if (o.back) { if (o.t <= DT * 1.01) { w.emit({ t: 'smPuff', x: e.x, y: e.y, r: 40, big: true, go: 1 }); w.emit({ t: 'shake', v: 8 }); if (!e.mv || e.mv.k !== 'crumble') crumble(w, e, K.daze); return false; } return; }
        if (!o.pop && o.el > fly + K.fuse) { o.pop = true; if (o.go) w.emit({ t: 'smGold', x: o.x, y: o.y }); else { boom(w, e, o.x, o.y, K.r, K.k, true); w.emit({ t: 'smSpring', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 4 }); } } } }); } }); return K.wind; } },
  saws: { cd: 11, cd0: 2, when: (w, e, p, d) => d > 40 ? 2 : 1, // 톱날 눈송이: 땅을 갈며 미끄러지고 벽에 튕긴다
    start(w, e, p, mv, ph) { const K = C.saws; mv.t = K.wind + 0.5; for (let i = 0; i < K.n[ph]; i++) w.k2Later(e, K.wind + i * 0.1, () => { const n = K.n[ph], a = k2ang(e, w.player) + (i - (n - 1) / 2) * K.arc; w.emit({ t: 'smThrow', x: e.x, y: e.y - 12, a }); w.k2Obj({ kind: 'smSaw', src: e, x: e.x + Math.cos(a) * 20, y: e.y + Math.sin(a) * 14, vx: Math.cos(a), vy: Math.sin(a), t: K.t, cd: 0, tr: 0, tick(_, o) { const v = K.spd * (1 + Math.min(0.5, o.el * 0.12)) * DT, nx = o.x + o.vx * v, ny = o.y + o.vy * v, wx = w.wallAt?.(nx + Math.sign(o.vx) * 8, o.y), wy = w.wallAt?.(o.x, ny + Math.sign(o.vy) * 6); if (wx || wy) { if (wx) o.vx *= -1; if (wy) o.vy *= -1; w.emit({ t: 'smSpark', x: o.x, y: o.y }); return; } o.x = nx; o.y = ny; o.cd -= DT; if ((o.tr -= DT) <= 0) { o.tr = 0.09; w.emit({ t: 'smScar', x: o.x, y: o.y, a: Math.atan2(o.vy, o.vx) }); } if (o.cd <= 0 && pd(w.player, o.x, o.y) < K.r) { o.cd = 0.6; w.k2Hit(e, only(w), K.k, o.x, o.y, 'chill'); } } }); }); return K.wind; } },
  globe: { cd: 28, cd0: 5, ph: 1, when: (w, e, p, d) => d > 40 ? 3 : 1.5, // 스노우볼: 유리 속에 갇혀 이리저리 쏠린다 · 유리에 부딪히면 다친다
    start(w, e, p, mv, ph) { const K = C.globe, q = w.k2Spot(p.x, p.y, 10) || p; mv.t = K.wind + K.t + 0.3; w.k2Obj({ kind: 'smGlobe', src: e, x: q.x, y: q.y, r: K.r, ry: K.ry, wind: K.wind, t: K.wind + K.t, dir: 0, cd: 0, sn: 0, tick(_, o) { if (e.mv !== mv && o.t > 0.3) o.t = 0.3; if (o.el < K.wind || o.t < 0.3) { o.dir = 0; return; } const pl = w.player, z = o.el - K.wind, i = Math.floor(z / K.beat), u = z - i * K.beat; if (i !== o.i) { o.i = i; o.sgn = i % 3 === 2 ? 0 : (i % 2 ? 1 : -1) * (o.s0 ??= w.rng.range(0, 1) < 0.5 ? 1 : -1); w.emit({ t: 'smTilt', x: o.x, y: o.y, s: o.sgn }); } o.warn = u < K.warn; o.dir = o.warn ? 0 : o.sgn; o.lean = o.sgn * Math.min(1, u / K.warn);
      if (o.dir) shove(w, o.dir * K.push[ph] * DT, 0); const dx = (pl.x - o.x) / K.r, dy = (pl.y - o.y) / (K.r * K.ry), d = Math.hypot(dx, dy); o.cd -= DT; if (d > 0.93) { const nx = o.x + dx / d * 0.92 * K.r, ny = o.y + dy / d * 0.92 * K.r * K.ry; if (!w.blocked(nx, ny, pl.r || 5)) { pl.x = nx; pl.y = ny; } if (o.cd <= 0) { o.cd = K.cd; w.k2Hit(e, only(w), K.k, o.x + dx * 200, o.y + dy * 200, 'chill', { sure: true }); w.emit({ t: 'smGlass', x: pl.x, y: pl.y - 14 }); w.emit({ t: 'shake', v: 5 }); w.knockPlayer(o.x + dx * 200, o.y + dy * 200, 26); } }
      if ((o.sn -= DT) <= 0) { o.sn = K.flake; const g = w.rng.chance(0.4) ? pl : { x: o.x + w.rng.range(-0.6, 0.6) * K.r, y: o.y + w.rng.range(-0.6, 0.6) * K.r * K.ry }; w.k2Obj({ kind: 'smLob', src: e, x: g.x, y: g.y, fx: g.x - o.sgn * 20, fy: g.y - 96, flat: 1, r: 16, max: 0.75, t: 0.75, seed: o.i, tick(_, b) { if (b.t <= DT * 1.01) { boom(w, e, b.x, b.y, 16, 0.6); return false; } } }); } } }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT <= 0 && !mv.on) { mv.on = true; show(w, mv, 'shake', 5.5, [3, 7]); } } },
};
const EXTRA = { crumble: { // 와르르 무너졌다가 다시 뭉친다 (받는 피해 ×1.4)
  start(w, e, p, mv) { mv.t = e.kDaze || 2; e.takeK = C.crumble.takeK; const dir = e.dir; show(w, mv, 'crumble', 13, null); w.emit({ t: 'smCrumble', id: e.id, x: e.x, y: e.y }); w.k2Later(e, 0, () => { e.dir = dir; }); return 0; },
  tick(w, e, p, mv, el) { e.takeK = C.crumble.takeK; if (el > 0.23 && !mv.lp && mv.t > 0.5) { mv.lp = true; show(w, mv, 'crumble', 6, [3, 7]); } if (mv.t < 0.45 && !mv.up) { mv.up = true; show(w, mv, 'crumble', 11, null); mv.showAt = w.t - 7.05 / 11; w.emit({ t: 'smMend', id: e.id, x: e.x, y: e.y }); } } } };
export const SNOW_KIT = { gap: [0.42, 0.78], skills: SK, extra: EXTRA, melee: { r: 60, t: 2, use: ['breath', 'butt', 'slam'] } };
export const SnowMethods = makeKit('snow', SNOW_KIT);

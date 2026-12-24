// 75층 수호자 해룡 (foreman.ownKit = 'drg' · 2026-12-24 다시 씀 · 사용자: 동양 용 · 바닥으로 들어가서 딴 데서 나온다): 물 밑의 긴 몸을 보고 읽는다
//   물에 잠기면 긴 그림자로만 보인다 — 그림자가 쫓아와 내 발밑에서 똬리를 틀면 그 자리에서 솟는다 · 돌고래처럼 넘어가 다시 잠긴다(2단계~)
//   내 앞을 덥석 문다 · 꼬리로 둘레를 훑는다 · 반쯤 잠겨 쏜살같이 지나가면 양옆으로 물살이 벌어진다(비켜도 한 번 더 비킨다)
//   여의주를 굽은 길로 던지고 온몸으로 그 길을 따라 달린다(용보다 먼저 건드리면 깨지고 용이 비틀거린다) · 물줄기는 턱 밑으로 파고들면 안 맞는다
//   제 몸으로 나를 빙 둘러 조인다(2단계~ · 꼬리가 지나간 바로 뒤로 빠져나간다) · 하늘에서 그림자가 지나간 길을 온몸으로 가로지르다 머리부터 처박힌다(3단계 · 가장 큰 빈틈)
// 긴 몸 그리기 render/serpent.js · 이펙트 render/seadragonfx.js ('sd…' 사건 · k2Objs 의 sd 물건) · 그림 tools/boss_dragon.py · boss_dragonlash.py · fx_dragon.py
import { DT, GROUND_RY } from './world.js';
import { TILE } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const DRAGON = {
  len: 205,
  bite: { wind: [0.46, 0.42, 0.38], lock: 0.15, go: 0.12, slide: 74, mouth: 40, r: 19, k: 1.15, n: [1, 2, 3], again: 0.3 },
  whip: { wind: 0.6, sweep: 0.5, after: 0.5, lag: 0.1, from: -1.75, to: 1.0, len: 98, k: 1.1, push: 210 },
  surge: { wind: 0.5, lock: 0.1, dip: 0.15, spd: 320, past: 94, w: 11, k: 1.15, side: 52, n: [1, 1, 2], turn: 0.55, wave: { spd: 60, far: 76, w: 7, k: 0.55, push: 34 } },
  tail: { wind: 0.5, n: [1, 2, 2], gap: 1.2, up: 0.85, stay: 0.5, off: 54, len: 96, w: 24, k: 1.25, stun: 0.4 },
  dive: { wind: 0.36, sink: 0.34, spd: [120, 132, 144], turn: 3.4, chase: [1.5, 1.3, 1.1], coil: [0.78, 0.72, 0.66], r: 40, k: 1.5, n: [1, 2, 3], leap: { T: 0.62, h: 64, min: 58, max: 108, r: 23, k: 0.8 } },
  pearl: { wind: 0.62, fly: 0.46, wait: 0.42, spd: 330, k: 1.2, w: 11, side: 50, past: [92, 112], bend: 30, n: [1, 2, 3], again: 0.5, daze: 2.6 },
  breath: { wind: 0.64, T: [1.1, 1.1, 0.95], back: 0.85, turn: 0.22, arc: 1.12, near: 46, len: 250, w: 10, k: 1.15, push: 84 },
  whirl: { wind: 0.46, sink: 0.36, r0: 118, r1: 44, t: [3.3, 3.3, 3], hold: 0.7, spd: 255, L: 300, side: [44, 70], pull: 18, w: 9, k: 0.7, every: 0.7, coil: 0.44, r: 48, bk: 1.6 },
  sky: { wind: 0.52, up: 0.95, lanes: [2, 2, 3], spd: 640, lag: 0.56, next: 0.62, w: 13, k: 1.25, side: 70, fall: 0.95, lock: 0.3, drop: 0.26, r: 52, fk: 1.75, daze: 2.2 },
};
const C = DRAGON, TAU = Math.PI * 2, STEP = 3.2;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const arena = (w) => { const c = w.climb?.center || w.map?.climb?.center || { x: w.tw / 2, y: w.th / 2 }, k = c.x < 200 && w.tw * TILE > 400 ? TILE : 1; return { x: c.x * k, y: c.y * k, rx: 20 * TILE, ry: 12 * TILE }; };
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const only = (w) => (q) => q === w.player;
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const still = (mv, k, i) => { mv.show = k; mv.showAt = 0; mv.showFps = 1; mv.showLoop = [i, i + 1]; }; // 한 장면에 멈춰 세운다
const free = (p) => !p.held && !p.flung && !p.down && !p.leap && !(p.airT > 0) && !(p.dashT > 0) && !p.kb;
const stagger = (w, e, t) => { e.mv = null; e.takeK = 1; e.kDaze = t; w.k2Start(e, w.player, 'drg', 'woozy'); return true; };
/** 휩쓰는 꼬리의 각: u 0→1 (느리게 떠나 가운데서 가장 빠르다) */
export const lashAt = (sd, u) => { const v = Math.max(0, Math.min(1, u)), a = C.whip.from + (C.whip.to - C.whip.from) * v * v * (3 - 2 * v); return sd > 0 ? a : Math.PI - a; };
/** 굽은 길 (앞점 · 가운데 · 끝) 위의 한 점 */
export const bend = (Q, u) => { const v = 1 - u; return [v * v * Q[0][0] + 2 * v * u * Q[1][0] + u * u * Q[2][0], v * v * Q[0][1] + 2 * v * u * Q[1][1] + u * u * Q[2][1]]; };

// ── 긴 몸: 머리가 지나온 길 P ([x, 땅 y, 높이] · 머리부터) 을 따라 이어진다
const seg = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / GROUND_RY, (a[2] - b[2]) / 0.785);
const coiled = (x, y, dir, L, z = -9) => { const P = []; let X = 0, Y = 0, h = dir > 0 ? Math.PI : 0; for (let s = 0; s < L; s += STEP) { P.push([x + X, y + Y * GROUND_RY, z]); X += Math.cos(h) * STEP; Y += Math.sin(h) * STEP; h += dir * STEP * clamp((s - 10) / 30, 0, 1) / (17 + s * 0.05); } return P; }; // 그림 밑에 감아 둔 몸 (머리는 바라보는 쪽을 향한다)
const put = (o, x, y, z) => { const P = o.P, B = P[1] || P[0], d = Math.hypot(x - B[0], y - B[1], z - B[2]); P[0] = [x, y, z]; for (let i = 1, n = Math.floor(d / STEP); i <= n; i++) { const u = i * STEP / d; P.splice(1, 0, [B[0] + (x - B[0]) * u, B[1] + (y - B[1]) * u, B[2] + (z - B[2]) * u]); } let L = 0, i = 1; for (; i < P.length; i++) if ((L += seg(P[i - 1], P[i])) > o.L) break; P.length = Math.min(P.length, i + 1); o.x = x; o.y = y; };
const swim = (w, e, mv, P, opt = {}) => (mv.o = w.k2Obj({ kind: 'sdBody', src: e, x: P[0][0], y: P[0][1], P, L: C.len, t: 60, ...opt, tick(_, o) { if (e.mv === mv && !o.out) return; let cut = 620 * DT; while (o.P.length > 2 && cut > 0) { cut -= seg(o.P[o.P.length - 1], o.P[o.P.length - 2]); o.P.pop(); } return o.P.length > 3; } })); // 다 쓴 몸은 꼬리부터 물 밑으로 딸려 든다
const touch = (w, o, r, to = 1e9) => { const p = w.player, P = o.P; let L = 0; for (let i = 0; i < P.length; i++) { if (i) L += seg(P[i - 1], P[i]); if (L > to) return null; const q = P[i]; if (q[2] < 19 && q[2] > -8 && Math.hypot(p.x - q[0], p.y - q[1]) < r + (p.r || 5)) return q; } return null; };
const gone = (e, on, safe = true) => { e.kGone = on; e.invulnT = on && safe ? 0.3 : 0; }; // safe: 물 밑 · 하늘이라 안 맞는다
const at = (e, x, y) => { e.x = x; e.y = y; };
const nose = (w, e, d) => (w.blocked(e.x + e.dir * d, e.y, 6) ? e.x : e.x + e.dir * d); // 머리가 물에 닿는 자리 (벽 속이면 제자리)
const bump = (w, e, q, k, push, a) => { const p = w.player; if (!w.k2Hit(e, only(w), k, q[0], q[1])) return false; w.knockPlayer(q[0], q[1], push, a == null ? {} : { ang: a }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'sdSplash', x: p.x, y: p.y, r: 12 }); return true; };
const rise = (w, e, mv, x, y, o = {}) => { const q = w.k2Spot(x, y, 12) || { x, y }; at(e, q.x, q.y); gone(e, false); if (mv.o) mv.o.out = true; e.dir = w.player.x >= e.x ? 1 : -1; show(w, mv, 'rise', o.fps || 11, null, o.from || 0); w.emit({ t: o.r ? 'sdBurst' : 'sdSplash', x: e.x, y: e.y, r: o.r || 20 }); if (o.r) { w.emit({ t: 'shake', v: 8 }); if (w.k2Circle(e, e.x, e.y, o.r, o.k)) { mv.won = true; w.knockPlayer(e.x, e.y, 110); w.player.flyT = 0.45; } } }; // 물을 뚫고 그림 몸으로 솟는다

const SK = {
  // 덥석: 목을 움츠리고 → 내 자리로 온몸을 미끄러뜨려 제 입으로 문다 (헛치면 다음 입질 · 물면 거기서 그친다)
  bite: { cd: 2.4, cd0: 0.4, when: (w, e, p, d) => d < 104 ? 2.8 : 0,
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.n = C.bite.n[ph]; mv.i = 0; mv.tx = p.x; mv.ty = p.y; mv.st = 'wind'; mv.m = w.k2Obj({ kind: 'sdMaw', src: e, x: p.x, y: p.y, u: 0, t: 30, tick: (_, o) => e.mv === mv && !o.off }); return C.bite.wind[ph]; },
    tick(w, e, p, mv) { const K = C.bite, m = mv.m;
      if (e.windT > 0) { if (e.windT > K.lock) { const q = ahead(w, 0.16), dx = q.x - e.x, dy = q.y - e.y, s = Math.min(1, (K.slide + K.mouth) / (Math.hypot(dx, dy) || 1)); mv.tx = e.x + dx * s; mv.ty = e.y + dy * s; e.dir = mv.tx >= e.x ? 1 : -1; } m.x = mv.tx; m.y = mv.ty; m.u = 1 - e.windT / e.windMax; return true; }
      if (mv.st === 'wind') { mv.st = 'go'; mv.q = 0; mv.x0 = e.x; mv.y0 = e.y; mv.gx = e.dir > 0 ? Math.max(e.x, mv.tx - K.mouth) : Math.min(e.x, mv.tx + K.mouth); show(w, mv, 'bite', 9, null, 3); w.emit({ t: 'sdLunge', x: e.x, y: e.y, x2: mv.gx, y2: mv.ty, dir: e.dir }); }
      mv.q += DT;
      if (mv.st === 'go') { const u = Math.min(1, mv.q / K.go), k = 1 - (1 - u) ** 2; w.k2Move(e, mv.x0 + (mv.gx - mv.x0) * k, mv.y0 + (mv.ty - mv.y0) * k); if (u < 1) return true;
        mv.st = 'bit'; mv.q = 0; mv.i++; m.off = true; const X = e.x + e.dir * K.mouth; if (w.k2Seg(e, e.x + e.dir * 6, e.y, X + e.dir * 4, e.y, K.r * 1.5, K.k, 'bleed')) { mv.won = true; w.knockPlayer(e.x, e.y, 46); } w.emit({ t: 'sdBite', x: X, y: e.y, dir: e.dir, won: mv.won }); w.emit({ t: 'shake', v: mv.won ? 5 : 3 }); return true; }
      if (mv.q < 0.2) return true; if (mv.i < mv.n && !mv.won && dist(w.player, e.x, e.y) < 130) { mv.st = 'wind'; e.windT = e.windMax = K.again; show(w, mv, 'bite', 3 / K.again, null, 0); mv.m = w.k2Obj({ kind: 'sdMaw', src: e, x: mv.tx, y: mv.ty, u: 0, t: 30, tick: (_, o) => e.mv === mv && !o.off }); return true; }
      return mv.q < 0.34; } },
  // 꼬리 훑기: 뒤에서 앞으로 물 위를 쓸어 간다 (그림은 몸째 한 장 · tools/boss_dragonlash.py)
  whip: { cd: 5, cd0: 1.5, when: (w, e, p, d) => d < 100 && Math.atan2((p.y - e.y) / 0.62, Math.abs(p.x - e.x)) < 1.2 ? 2.1 : 0,
    start(w, e, p, mv) { const T = C.whip; mv.t = T.wind + T.sweep + T.after; mv.fl = p.x >= e.x ? 1 : -1; mv.ang = mv.fl > 0 ? 0 : Math.PI; w.emit({ t: 'sdWhipTele', id: e.id, x: e.x, y: e.y, fl: mv.fl, len: T.len, dur: T.wind }); return T.wind; },
    tick(w, e, p, mv, el) { const T = C.whip; if (el < T.wind) return; if (!mv.on) { mv.on = true; w.emit({ t: 'sdWhip', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 4 }); }
      const u = (el - T.wind - T.lag) / T.sweep; if (u < 0 || u > 1.05) return; const a = lashAt(mv.fl, u); if (mv.g === undefined) mv.g = 0; if (mv.g < 9 && u > 0.12 + mv.g * 0.095) { const d = T.len * (0.6 + (mv.g % 2) * 0.34); mv.g++; w.emit({ t: 'sdSpray', x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d * GROUND_RY, a: a + mv.fl * 1.2, r: 9 }); }
      if (!mv.hit && w.k2Seg(e, e.x, e.y, e.x + Math.cos(a) * T.len, e.y + Math.sin(a) * T.len * GROUND_RY, 24, T.k)) { mv.hit = mv.won = true; w.knockPlayer(e.x, e.y, T.push); } } },
  // 물살 돌진: 반쯤 잠긴 몸으로 나를 지나 저 뒤까지 → 지나간 줄 양옆으로 물살이 벌어진다 (3단계는 물속에서 돌아 한 번 더)
  surge: { cd: 6.5, cd0: 1.6, when: (w, e, p, d) => d > 62 && d < 280 ? 2.5 : 0,
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.n = C.surge.n[ph]; mv.i = 0; mv.st = 'wind'; mv.L = w.k2Obj({ kind: 'sdLane', src: e, x: e.x, y: e.y, a: mv.ang, len: 60, u: 0, t: 30, tick: (_, o) => e.mv === mv && !o.off }); return C.surge.wind; },
    aim(w, e, mv) { mv.ang = w.k2Lead(e, C.surge.spd, 0.7); const d = Math.hypot(w.player.x - e.x, w.player.y - e.y) + C.surge.past; mv.len = Math.max(60, Math.min(d, w.rayLen(e.x, e.y, mv.ang, d + 20) - 16)); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; const o = mv.L; o.x = e.x; o.y = e.y; o.a = mv.ang; o.len = mv.len; },
    tick(w, e, p, mv) { const K = C.surge; if (e.windT > 0) { if (e.windT > K.lock) this.aim(w, e, mv); mv.L.u = 1 - e.windT / e.windMax; return true; }
      if (mv.st === 'wind') { mv.st = 'dip'; mv.q = 0; show(w, mv, 'surge', 18, null, 3); w.emit({ t: 'sdSplash', x: e.x + e.dir * 22, y: e.y, r: 14 }); } mv.q += DT;
      if (mv.st === 'dip') { if (mv.q < K.dip) return true; const x = nose(w, e, 20); swim(w, e, mv, coiled(x, e.y, e.dir, C.len, -6), { fin: 1, roar: 1 }); at(e, x, e.y); this.run(w, e, mv); return true; }
      const c = Math.cos(mv.ang), s = Math.sin(mv.ang), o = mv.o;
      if (mv.st === 'run') { gone(e, true, false); mv.go += K.spd * DT; const v = Math.sin(mv.go * 0.05) * 6 * Math.min(1, mv.go / 40), x = mv.x0 + c * mv.go - s * v, y = mv.y0 + s * mv.go + c * v, end = mv.go >= mv.len || w.blocked(x + c * 6, y + s * 6, 6); if (!end) { put(o, x, y, 3 + Math.sin(mv.go * 0.075) * 4); at(e, x, y); }
        if (!mv.b) { const q = touch(w, o, K.w, 90); if (q) { mv.b = true; const pl = w.player, sd = (pl.x - mv.x0) * -s + (pl.y - mv.y0) * c >= 0 ? 1 : -1; if (bump(w, e, q, K.k, K.side, mv.ang + sd * 1.25)) mv.won = true; } } if (!end) return true;
        if (++mv.i < mv.n) { mv.st = 'turn'; mv.q = 0; mv.h = mv.ang; mv.W.end = mv.W.el || 0; return true; } mv.st = 'up'; mv.q = 0; mv.W.end = mv.W.el || 0; mv.W.stop = mv.go; rise(w, e, mv, e.x, e.y); return true; }
      if (mv.st === 'turn') { gone(e, true, false); const pl = w.player, d = wrap(k2ang(e, pl) - mv.h); mv.h += clamp(d, -7 * DT, 7 * DT); const x = e.x + Math.cos(mv.h) * 170 * DT, y = e.y + Math.sin(mv.h) * 170 * DT; if (!w.blocked(x, y, 6)) { put(o, x, y, -7); at(e, x, y); } else mv.h += 4 * DT; if (mv.q < K.turn) return true; mv.L = w.k2Obj({ kind: 'sdLane', src: e, x: e.x, y: e.y, a: 0, len: 60, u: 1, t: 0.3 }); this.aim(w, e, mv); this.run(w, e, mv); return true; }
      return mv.q < 0.42; },
    run(w, e, mv) { const K = C.surge.wave; mv.st = 'run'; mv.go = 0; mv.x0 = e.x; mv.y0 = e.y; mv.b = false; mv.L.off = true; const a = mv.ang, c = Math.cos(a), s = Math.sin(a), len = mv.len; w.emit({ t: 'sdRush', x: e.x, y: e.y, a }); w.emit({ t: 'shake', v: 4 });
      mv.W = w.k2Obj({ kind: 'sdWake', src: e, x: e.x, y: e.y, a, len, spd: C.surge.spd, K, t: len / C.surge.spd + K.far / K.spd, tick(_, o) { const pl = w.player, dx = pl.x - o.x, dy = pl.y - o.y, u = dx * c + dy * s, v = -dx * s + dy * c, q = ((o.el || 0) - u / o.spd) * K.spd; if (o.stop && u > o.stop) return; if (o.b || u < 0 || u > len || q < 9 || q > K.far) return; if (Math.abs(Math.abs(v) - q) < K.w + 3 && free(pl)) { o.b = true; if (w.k2Hit(e, only(w), K.k, pl.x - Math.sign(v) * -s * 10, pl.y - Math.sign(v) * c * 10)) w.knockPlayer(o.x, o.y, K.push, { ang: a + Math.sign(v) * 1.2 }); } } }); } }, // 양옆으로 벌어지는 물살: 빗겨 선 자리를 한 박자 뒤에 쓸고 간다
  // 꼬리 내려치기: 물 밑으로 돌아간 몸이 내 등 뒤에서 솟아 → 젖혔다가 → 용 쪽으로 내리친다
  tail: { cd: 8, cd0: 2.5, when: (w, e, p, d) => d > 66 && d < 270 ? 2 : 0,
    start(w, e, p, mv, ph) { const T = C.tail, src = e; mv.t = T.wind + T.n[ph] * T.gap;
      for (let i = 0; i < T.n[ph]; i++) w.k2Later(e, T.wind + i * T.gap, () => { if (src.mv !== mv) return; if (i) show(w, mv, 'tail', 9, null, 1); const q = ahead(w, 0.35), sd = Math.abs(src.x - q.x) > 40 ? Math.sign(src.x - q.x) : i % 2 ? -1 : 1, a = (sd > 0 ? 0 : Math.PI) + (i % 2 ? -0.38 : 0.38), cx = Math.cos(a), cy = Math.sin(a) * GROUND_RY, s = w.k2Spot(q.x - cx * T.off, q.y - cy * T.off, 6) || { x: q.x - cx * 40, y: q.y - cy * 40 }; w.emit({ t: 'sdSplash', x: s.x, y: s.y, r: 13 });
        w.k2Obj({ kind: 'sdTail', src, x: s.x, y: s.y, a, len: T.len, w: T.w, up: T.up, t: T.up + T.stay, tick(_, o) { if (src.mv !== mv && !o.done && o.el < T.up * 0.6) return false; if (o.done || (o.el || 0) < T.up) return; o.done = true; if (w.k2Seg(src, o.x, o.y, o.x + cx * T.len, o.y + cy * T.len, T.w, T.k)) { mv.won = true; w.ccPlayer({ stun: T.stun }); } w.emit({ t: 'sdTailHit', x: o.x, y: o.y, a, len: T.len }); w.emit({ t: 'shake', v: 7 }); } }); }); return T.wind; } },
  // 파고들기: 가라앉아 긴 그림자로 쫓아온다 → 내 발밑에서 똬리를 튼다 → 솟는다 (2단계부터 나를 넘어가 다시 잠겨 한 번 더)
  dive: { cd: 8, cd0: 0.8, when: (w, e, p, d) => d > 90 ? 3 : 1.3,
    start(w, e, p, mv, ph) { mv.t = 60; mv.n = C.dive.n[ph]; mv.i = 0; mv.st = 'sink'; mv.q = 0; return C.dive.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.dive, pl = w.player; if (e.windT > 0) return true; mv.q += DT; const go = (s) => { mv.st = s; mv.q = 0; };
      if (mv.st === 'sink') { if (!mv.fx) { mv.fx = 1; w.emit({ t: 'sdSink', x: e.x + e.dir * 28, y: e.y }); } if (mv.q < K.sink) return true; const x = nose(w, e, 24); swim(w, e, mv, coiled(x, e.y, e.dir, C.len)); at(e, x, e.y); mv.h = e.dir > 0 ? 0 : Math.PI; go('chase'); return true; }
      const o = mv.o;
      if (mv.st === 'chase') { gone(e, true); mv.h += clamp(wrap(k2ang(e, pl) - mv.h), -K.turn * DT, K.turn * DT); const v = K.spd[ph] * DT * Math.min(1, 0.4 + mv.q * 2), a = mv.h + Math.sin(mv.q * 6) * 0.35, x = e.x + Math.cos(a) * v, y = e.y + Math.sin(a) * v; if (!w.blocked(x, y, 6)) { at(e, x, y); put(o, x, y, -8); } else mv.h += 4 * DT;
        if (mv.q > K.chase[ph] || (mv.q > 0.4 && dist(pl, e.x, e.y) < 18)) { const q = ahead(w, 0.22), s = w.k2Spot(q.x, q.y, 10) || { x: e.x, y: e.y }; mv.cx = s.x; mv.cy = s.y; mv.a = Math.atan2((e.y - s.y) / GROUND_RY, e.x - s.x); mv.r = Math.min(70, dist(e, s.x, s.y)); mv.dr = wrap(mv.h - mv.a) > 0 ? 1 : -1; mv.T = K.coil[ph]; mv.c = w.k2Obj({ kind: 'sdBoil', src: e, x: s.x, y: s.y, r: K.r, u: 0, t: 30, tick: (_, z) => e.mv === mv && !z.off }); go('coil'); } return true; }
      if (mv.st === 'coil') { gone(e, true); const u = Math.min(1, mv.q / mv.T), r = 8 + (Math.max(26, mv.r) - 8) * (1 - u) ** 0.8, b = Math.max(0, 1 - u * 5); mv.a += mv.dr * (8 + 7 * u) * DT; const tx = mv.cx + Math.cos(mv.a) * r, ty = mv.cy + Math.sin(mv.a) * r * GROUND_RY; at(e, tx + (e.x - tx) * b * 0.8, ty + (e.y - ty) * b * 0.8); put(o, e.x, e.y, -8 + 5 * u); mv.c.u = u; if (u < 1) return true; mv.c.off = true; // 똬리: 몸이 한 점으로 감겨든다
        if (++mv.i >= mv.n) { put(o, mv.cx, mv.cy, -9); rise(w, e, mv, mv.cx, mv.cy, { r: K.r, k: K.k }); go('up'); return true; }
        w.emit({ t: 'sdBurst', x: mv.cx, y: mv.cy, r: K.r }); w.emit({ t: 'shake', v: 7 }); if (w.k2Circle(e, mv.cx, mv.cy, K.r, K.k)) { mv.won = true; w.knockPlayer(mv.cx, mv.cy, 100); pl.flyT = 0.45; }
        const L = K.leap, q = ahead(w, 0.45), a = Math.atan2(q.y - mv.cy, q.x - mv.cx), d = clamp(Math.hypot(q.x - mv.cx, q.y - mv.cy), L.min, L.max), s = w.k2Spot(mv.cx + Math.cos(a) * d, mv.cy + Math.sin(a) * d, 10) || { x: mv.cx, y: mv.cy }; mv.lx = s.x; mv.ly = s.y; mv.h = a; o.roar = 1; w.k2Obj({ kind: 'sdFall', src: e, x: s.x, y: s.y, r: L.r, dur: L.T, t: L.T, tick: () => e.mv === mv }); go('leap'); return true; }
      if (mv.st === 'leap') { const L = K.leap, u = Math.min(1, mv.q / L.T), z = Math.sin(u * Math.PI) ** 0.85 * L.h - 6; gone(e, true, z < 4); const x = mv.cx + (mv.lx - mv.cx) * u, y = mv.cy + (mv.ly - mv.cy) * u; at(e, x, y); put(o, x, y, z); if (u < 1) return true; o.roar = 0; w.emit({ t: 'sdSplash', x, y, r: 24 }); w.emit({ t: 'shake', v: 4 }); if (w.k2Circle(e, x, y, L.r, L.k)) { mv.won = true; w.knockPlayer(x, y, 60); } mv.h += (w.rng.chance(0.5) ? 1 : -1) * 0.8; go('chase'); return true; } // 나를 넘어 물속으로
      return mv.q < 0.55; } },
  // 여의주: 굽은 길로 내 머리 위를 지나 저 뒤에 띄운다 → 그 빛길을 온몸으로 달려간다 · 용보다 먼저 여의주를 건드리면 깨진다
  pearl: { cd: 14, cd0: 3.5, when: (w, e, p, d) => d > 56 && d < 230 ? 2.1 : 0,
    start(w, e, p, mv, ph) { mv.t = 60; mv.turn = true; mv.n = C.pearl.n[ph]; mv.i = 0; mv.st = 'wind'; w.emit({ t: 'sdGlow', id: e.id, dur: C.pearl.wind }); return C.pearl.wind; },
    path(w, e, mv, x, y) { const K = C.pearl, m = ahead(w, 0.3), a = Math.atan2(m.y - y, m.x - x), sd = w.rng.chance(0.5) ? 1 : -1; let T = null; for (const [b, k] of [[sd, 1], [-sd, 1], [sd, 0.7], [-sd, 0.7], [0, 0.5]]) { const d = w.rng.range(K.past[0], K.past[1]) * k, X = m.x + Math.cos(a) * d - Math.sin(a) * K.bend * b, Y = m.y + (Math.sin(a) * d + Math.cos(a) * K.bend * b) * 0.85; if (!w.blocked(X, Y, 12) && w.rayLen(m.x, m.y, Math.atan2(Y - m.y, X - m.x), d) > d * 0.94) { T = [X, Y]; break; } } if (!T) T = [m.x, m.y];
      const S = [x, y], Q = [S, [2 * m.x - (S[0] + T[0]) / 2, 2 * m.y - (S[1] + T[1]) / 2], T]; let L = 0, b = S; for (let i = 1; i <= 24; i++) { const c = bend(Q, i / 24); L += Math.hypot(c[0] - b[0], c[1] - b[1]); b = c; } mv.Q = Q; mv.len = L; const pl = w.player;
      const orb = mv.orb = w.k2Obj({ kind: 'sdPearl', src: e, x, y, z: 26, u: 0, Q0: Q, t: 60, tick(_, o) { if (o.off || e.mv !== mv) return false; if (o.u < 1) { o.u = Math.min(1, (o.el || 0) / K.fly); const c = bend(Q, o.u); o.x = c[0]; o.y = c[1]; o.z = 24 + Math.sin(o.u * Math.PI) * 26 - o.u * 9; return; } o.z = 15 + Math.sin(w.t * 5) * 2; if (dist(pl, o.x, o.y) < 14 && !pl.down) { w.emit({ t: 'sdShatter', x: o.x, y: o.y - o.z }); w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.06, id: e.id }); if (mv.o) { mv.o.out = true; } const s = w.k2Spot(e.x, e.y, 12); if (s) at(e, s.x, s.y); gone(e, false); w.emit({ t: 'sdSplash', x: e.x, y: e.y, r: 22 }); stagger(w, e, K.daze); return false; } } });
      w.k2Obj({ kind: 'sdPath', src: e, x, y, Q, len: L, orb, eat: 0, t: 60, tick: (_, o) => { o.eat = mv.Q === Q ? mv.s || 0 : 1e9; return e.mv === mv && (!orb.off || mv.Q === Q); } }); w.emit({ t: 'sdToss', x, y: y - 24 }); },
    tick(w, e, p, mv) { const K = C.pearl; if (e.windT > 0) return true; if (mv.st === 'wind') { mv.st = 'toss'; mv.q = 0; mv.s = 0; show(w, mv, 'pearl', 10, null, 3); this.path(w, e, mv, e.x + e.dir * 26, e.y); } mv.q += DT; const pl = w.player;
      if (mv.st === 'toss') { if (mv.q > 0.26 && mv.show === 'pearl') { show(w, mv, 'surge', 14, null, 2); w.emit({ t: 'sdSplash', x: e.x + e.dir * 22, y: e.y, r: 13 }); } if (mv.q < K.fly + K.wait * 0.5) return true; const x = mv.Q[0][0], y = mv.Q[0][1]; swim(w, e, mv, coiled(x, y, e.dir, C.len, -7), { fin: 1 }); at(e, x, y); mv.st = 'run'; mv.s = 0; mv.b = false; w.emit({ t: 'sdRush', x, y, a: Math.atan2(mv.Q[1][1] - y, mv.Q[1][0] - x) }); return true; }
      const o = mv.o;
      if (mv.st === 'run') { gone(e, true, false); mv.s += K.spd * DT; const u = Math.min(1, mv.s / mv.len), c = bend(mv.Q, u), z = 5 + 13 * Math.sin(mv.s * 0.055) * Math.min(1, mv.s / 50); if (z > 0 !== (mv.z || 0) > 0) w.emit({ t: 'sdSplash', x: c[0], y: c[1], r: 11 }); mv.z = z; put(o, c[0], c[1], Math.max(-6, z)); at(e, c[0], c[1]);
        if (!mv.b) { const q = touch(w, o, K.w, 100); if (q) { mv.b = true; const B = o.P[Math.min(o.P.length - 1, 6)], a = Math.atan2(c[1] - B[1], c[0] - B[0]), sd = (pl.x - q[0]) * -Math.sin(a) + (pl.y - q[1]) * Math.cos(a) >= 0 ? 1 : -1; if (bump(w, e, q, K.k, K.side, a + sd * 1.2)) mv.won = true; } } if (u < 1) return true;
        mv.orb.off = true; w.emit({ t: 'sdCatch', x: e.x, y: e.y - 14 }); if (++mv.i < mv.n) { mv.st = 'again'; mv.q = 0; const B = o.P[Math.min(o.P.length - 1, 6)]; mv.h = Math.atan2(e.y - B[1], e.x - B[0]); return true; } mv.st = 'up'; mv.q = 0; rise(w, e, mv, e.x, e.y); return true; }
      if (mv.st === 'again') { gone(e, true, false); mv.h += clamp(wrap(k2ang(e, pl) - mv.h), -8 * DT, 8 * DT); const v = 130 * DT, x = e.x + Math.cos(mv.h) * v, y = e.y + Math.sin(mv.h) * v; if (!w.blocked(x, y, 6)) { at(e, x, y); put(o, x, y, 4); } if (!mv.q2 && mv.q > K.again * 0.5) { mv.q2 = 1; mv.s = 0; this.path(w, e, mv, e.x, e.y); mv.hold = mv.q; } if (!mv.q2 || mv.q < mv.hold + K.fly + 0.12) { return true; } mv.q2 = 0; mv.st = 'run'; mv.s = 0; mv.b = false; const S = mv.Q[0]; S[0] = e.x; S[1] = e.y; return true; }
      return mv.q < 0.42; } },
  // 물줄기: 고개를 젖혀 머금었다가 앞을 가로로 휩쓴다 — 물은 저만치에서야 떨어진다 (턱 밑이 비어 있다 · 2단계부터 되돌아온다)
  breath: { cd: 9, cd0: 2.2, when: (w, e, p, d) => d > 58 ? 2.2 : 0,
    start(w, e, p, mv, ph) { const K = C.breath; mv.t = 30; mv.ang = p.x >= e.x ? 0 : Math.PI; e.dir = p.x >= e.x ? 1 : -1; mv.v0 = p.y >= e.y ? 0 : 1; mv.v = mv.v0; mv.n = ph ? 2 : 1; mv.i = 0; mv.st = 'wind'; w.emit({ t: 'sdSuck', id: e.id, dur: K.wind }); mv.j = w.k2Obj({ kind: 'sdJet', src: e, id: e.id, x: e.x, y: e.y, a: 0, L: 0, on: false, u: 0, t: 30, tick: (_, o) => e.mv === mv && !o.off }); this.pose(w, e, mv); return K.wind; },
    pose(w, e, mv) { const K = C.breath, off = (mv.v * 2 - 1) * K.arc, o = mv.j; o.x = e.x + e.dir * 10; o.y = e.y; o.a = e.dir > 0 ? off : Math.PI - off; o.dir = e.dir; },
    tick(w, e, p, mv, el, ph) { const K = C.breath, o = mv.j, pl = w.player; if (e.windT > 0) { o.u = 1 - e.windT / e.windMax; if (o.u > 0.66) still(mv, 'breath', mv.v0 ? 9 : 3); return true; } if (mv.st === 'wind') { mv.st = 'sweep'; mv.q = 0; mv.T = K.T[ph]; o.on = true; w.emit({ t: 'sdJetOn', id: e.id }); w.emit({ t: 'shake', v: 4 }); } mv.q += DT;
      if (mv.st === 'sweep') { const u = Math.min(1, mv.q / mv.T), s = u * u * (3 - 2 * u) * 0.6 + u * 0.4; mv.v = mv.v0 ? 1 - s : s; this.pose(w, e, mv); still(mv, 'breath', 3 + Math.min(6, Math.floor(mv.v * 6.99))); const c = Math.cos(o.a), n = Math.sin(o.a), far = w.rayLen(o.x, o.y, o.a, K.len); o.L += (far - o.L) * Math.min(1, 14 * DT); if (o.L < K.near) o.L = K.near;
        const x = pl.x - o.x, y = pl.y - o.y, a = x * c + y * n, v = -x * n + y * c; if (!mv.b && a > K.near - 4 && a < o.L + 6 && Math.abs(v) < K.w + (pl.r || 5)) { mv.b = true; if (w.k2Hit(e, only(w), K.k, o.x, o.y, 'chill')) { mv.won = true; w.knockPlayer(o.x, o.y, K.push, { ang: o.a + (mv.v0 ? -1 : 1) * e.dir * 0.7 }); } }
        if (u < 1) return true; mv.i++; mv.b = false; if (mv.i < mv.n) { mv.v0 = mv.v0 ? 0 : 1; mv.st = 'turn'; mv.q = 0; return true; } mv.st = 'end'; mv.q = 0; o.off = true; w.emit({ t: 'sdJetOff', x: o.x, y: o.y }); show(w, mv, 'rest', 8, [0, 1]); return true; }
      if (mv.st === 'turn') { if (mv.q < K.turn) return true; mv.st = 'sweep'; mv.q = 0; mv.T = K.back; return true; } return mv.q < 0.3; } },
  // 몸으로 두르기 (2단계~): 정해진 길이의 몸이 나를 가운데 두고 헤엄쳐 돌며 조인다 · 물이 나를 싣고 돈다 → 꼬리가 지나간 바로 뒤로 빠져나간다
  whirl: { cd: 15, cd0: 1.5, ph: 1, when(w, e, p) { const c = this.mid(w, p); return Math.hypot(c.x - p.x, c.y - p.y) < 50 ? (e.drgDid?.whirl ? 2.6 : 40) : 0; }, mid(w, p) { const A = arena(w), r = C.whirl.r0 + 14; return { x: clamp(p.x, A.x - A.rx + r + 20, A.x + A.rx - r - 20), y: clamp(p.y, A.y - A.ry + r * GROUND_RY + 18, A.y + A.ry - r * GROUND_RY - 18) }; },
    start(w, e, p, mv, ph) { mv.t = 60; mv.st = 'sink'; mv.q = 0; mv.T = C.whirl.t[ph]; (e.drgDid ||= {}).whirl = 1; return C.whirl.wind; },
    tick(w, e, p, mv) { const K = C.whirl, pl = w.player; if (e.windT > 0) return true; mv.q += DT;
      if (mv.st === 'sink') { if (!mv.fx) { mv.fx = 1; w.emit({ t: 'sdSink', x: e.x + e.dir * 20, y: e.y }); } if (mv.q < K.sink) return true; const c = this.mid(w, pl); mv.cx = c.x; mv.cy = c.y; const x = nose(w, e, 20); swim(w, e, mv, coiled(x, e.y, e.dir, K.L), { L: K.L }); at(e, x, e.y); mv.a = Math.atan2((e.y - mv.cy) / GROUND_RY, e.x - mv.cx) + 0.5; mv.dr = w.rng.chance(0.5) ? 1 : -1; mv.s = w.k2Obj({ kind: 'sdSwirl', src: e, x: mv.cx, y: mv.cy, r: K.r0, dr: mv.dr, u: 0, t: 60, tick: (_, o) => (e.mv === mv && !o.off) || ((o.fade = (o.fade ?? 0.5) - DT) > 0) }); mv.st = 'ring'; mv.q = 0; return true; }
      const o = mv.o;
      if (mv.st === 'ring') { const u = clamp((mv.q - K.hold) / (mv.T - K.hold), 0, 1), r = K.r0 + (K.r1 - K.r0) * u, b = Math.min(1, mv.q / 0.5), om = Math.min(5, K.spd / r); mv.a += mv.dr * om * DT; const tx = mv.cx + Math.cos(mv.a) * r, ty = mv.cy + Math.sin(mv.a) * r * GROUND_RY, dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1, v = b < 1 ? Math.min(d, 420 * DT) : d; at(e, e.x + dx / d * v, e.y + dy / d * v); gone(e, true, b < 1); put(o, e.x, e.y, b < 1 ? -7 : 2 + Math.sin(mv.q * 9) * 4); mv.s.r = r; mv.s.u = u;
        const D = dist(pl, mv.cx, mv.cy), pa = Math.atan2((pl.y - mv.cy) / GROUND_RY, pl.x - mv.cx), f = K.side[0] + (K.side[1] - K.side[0]) * u; if (D < r + 10 && D > 8 && free(pl)) w.move(pl, (-Math.sin(pa) * mv.dr * f * Math.min(1, D / 40) - Math.cos(pa) * K.pull) * DT, (Math.cos(pa) * mv.dr * f * Math.min(1, D / 40) - Math.sin(pa) * K.pull) * DT * GROUND_RY);
        if ((mv.cd = (mv.cd || 0) - DT) <= 0 && b >= 1) { const q = touch(w, o, K.w); if (q) { mv.cd = K.every; const inn = dist(pl, mv.cx, mv.cy) < r ? 1 : -1, ia = Math.atan2(mv.cy - pl.y, mv.cx - pl.x); if (bump(w, e, q, K.k, 30, inn > 0 ? ia : ia + Math.PI)) mv.won = true; } }
        mv.free = D > r + 22 ? (mv.free || 0) + DT : 0; if (mv.free > 0.3 && mv.q > 1) mv.esc = true; if (u < 1 && !mv.esc) return true; mv.st = 'coil'; mv.q = 0; mv.r = r; mv.c = w.k2Obj({ kind: 'sdBoil', src: e, x: mv.cx, y: mv.cy, r: K.r, u: 0, t: 30, tick: (_, z) => e.mv === mv && !z.off }); return true; }
      if (mv.st === 'coil') { const u = Math.min(1, mv.q / K.coil), r = 8 + (mv.r - 8) * (1 - u); gone(e, true); mv.a += mv.dr * (5 + 9 * u) * DT; at(e, mv.cx + Math.cos(mv.a) * r, mv.cy + Math.sin(mv.a) * r * GROUND_RY); put(o, e.x, e.y, -6); mv.c.u = u; mv.s.r = Math.max(30, r); if (u < 1) return true; mv.c.off = mv.s.off = true; put(o, mv.cx, mv.cy, -9); rise(w, e, mv, mv.cx, mv.cy, { r: K.r, k: K.bk }); mv.st = 'up'; mv.q = 0; return true; }
      return mv.q < 0.55; } },
  // 승천 (3단계): 하늘로 솟구친다 → 물 위로 그림자가 먼저 지나가고 온몸이 그 길을 가로지른다 → 머리부터 처박혀 어질어질하다
  sky: { cd: 26, cd0: 0.5, ph: 2, when: (w, e) => (e.drgDid?.sky ? 5 : 60), // 단계가 바뀌면 그 단계의 큰 기술부터
    start(w, e, p, mv, ph) { mv.t = 90; mv.st = 'up'; mv.q = 0; mv.i = 0; mv.n = C.sky.lanes[ph]; mv.g = []; (e.drgDid ||= {}).sky = 1; return C.sky.wind; },
    tick(w, e, p, mv) { const K = C.sky, pl = w.player, A = arena(w); if (e.windT > 0) return true; mv.q += DT;
      if (mv.st === 'up') { if (!mv.o) { if (mv.q < 0.12) return true; const x = nose(w, e, 12); mv.x = x; mv.y = e.y; swim(w, e, mv, [[x, e.y, 0], [x, e.y, -3], [x, e.y, -6]], { roar: 1, legs: 1 }); mv.o.H = 20; w.emit({ t: 'sdBurst', x, y: e.y, r: 30, soft: true }); w.emit({ t: 'shake', v: 7 }); mv.v = 260; } gone(e, true); mv.v += 620 * DT; const o = mv.o; o.H += mv.v * DT; o.P = column(mv.x, mv.y, o.H, -1, w.t); if (o.H < 330 + C.len) return true; o.P = [[mv.x, mv.y, 900], [mv.x, mv.y, 903], [mv.x, mv.y, 906], [mv.x, mv.y, 909]]; mv.st = 'lane'; mv.q = K.next; return true; }
      gone(e, true); const o = mv.o;
      for (const g of mv.g) { g.q += DT; g.s.P = across(g, g.q * K.spd - g.S, -14); if (g.q < K.lag) continue; if (!g.b) g.b = w.k2Obj({ kind: 'sdBody', src: e, x: g.x, y: g.y, P: across(g, -g.S, 14), L: C.len, roar: 1, legs: 1, t: 60, tick: () => e.mv === mv && !g.off }); const h = (g.q - K.lag) * K.spd - g.S; g.b.P = across(g, h, 14); if (Math.abs(h) < 300) { const c = g.b.P[0]; if (!w.blocked(c[0], c[1], 6)) at(e, c[0], c[1]); gone(e, true, false); } if (!g.hit) { const q = touch(w, g.b, K.w); if (q) { g.hit = true; const sd = (pl.x - g.x) * -Math.sin(g.a) + (pl.y - g.y) * Math.cos(g.a) >= 0 ? 1 : -1; if (bump(w, e, q, K.k, K.side, g.a + sd * 1.1)) mv.won = true; } } if ((g.fx = (g.fx || 0) - DT) <= 0 && Math.abs(h) < 320) { g.fx = 0.045; const c = g.b.P[0]; w.emit({ t: 'sdSpray', x: c[0], y: c[1], a: g.a, r: 8, low: true }); } if (h > g.S + C.len) g.off = g.s.off = true; }
      if (mv.st === 'lane') { if (mv.q < K.next + (mv.i ? 0.12 : 0)) return true; if (mv.i < mv.n) { const q = ahead(w, 0.35), a0 = [0, 0.62, -0.62][(mv.i + (mv.r0 ??= Math.floor(w.rng.range(0, 3)))) % 3], g = { x: q.x, y: q.y, a: a0 + (w.rng.chance(0.5) ? Math.PI : 0), q: 0, S: 360, ph: w.rng.range(0, 6) }; g.s = w.k2Obj({ kind: 'sdShade', src: e, x: q.x, y: q.y, P: across(g, -g.S, -14), L: C.len, shade: true, t: 60, tick: (_, z) => e.mv === mv && !z.off }); mv.g.push(g); mv.i++; mv.q = 0; w.emit({ t: 'sdWhoosh' }); return true; }
        if (mv.g.some((g) => !g.off)) return true; mv.st = 'fall'; mv.q = 0; mv.f = w.k2Obj({ kind: 'sdFall', src: e, x: pl.x, y: pl.y, r: K.r, dur: K.fall, big: true, t: K.fall + K.drop, tick: () => e.mv === mv }); return true; }
      if (mv.st === 'fall') { if (mv.q < K.fall - K.lock) { const q = ahead(w, 0.2), s = w.k2Spot(q.x, q.y, 10) || q; mv.f.x += (s.x - mv.f.x) * Math.min(1, 9 * DT); mv.f.y += (s.y - mv.f.y) * Math.min(1, 9 * DT); } if (mv.q < K.fall) return true; const H = 300 * (1 - (mv.q - K.fall) / K.drop); at(e, mv.f.x, mv.f.y); o.roar = 1; o.P = column(mv.f.x, mv.f.y, Math.max(-4, H), 1, w.t); if (H > 0) return true;
        mv.st = 'in'; mv.q = 0; mv.H = 0; w.emit({ t: 'sdBurst', x: e.x, y: e.y, r: K.r, big: true }); w.emit({ t: 'shake', v: 12 }); w.emit({ t: 'hitstop', v: 0.07, id: e.id }); if (w.k2Circle(e, e.x, e.y, K.r, K.fk)) { mv.won = true; w.knockPlayer(e.x, e.y, 120); pl.flyT = 0.45; } return true; }
      if (mv.st === 'in') { mv.H -= 900 * DT; o.P = column(e.x, e.y, mv.H, 1, w.t); if (mv.H > -C.len * 1.02) return true; o.P = coiled(e.x, e.y, 1, 40); rise(w, e, mv, e.x, e.y, { from: 3 }); mv.st = 'out'; mv.q = 0; return true; } // 온몸이 물속으로 딸려 들어간 뒤 비틀거리며 떠오른다
      return mv.q < 0.3 ? true : stagger(w, e, K.daze); } },
};
// 곧게 선 몸: 위로 솟거나(up -1: 머리가 맨 위) 머리부터 떨어진다(1) · z 는 머리 높이
const column = (x, y, z, up, t) => { const P = []; for (let s = 0; s <= C.len; s += STEP) { const h = up < 0 ? z - s * 0.785 : z + s * 0.785; if (up < 0 && h < -9) { P.push([x, y, -9]); break; } P.push([x + Math.sin(s * 0.055 + t * 5) * Math.min(9, 1 + s * 0.12), y, h]); } while (P.length < 4) P.push([x, y, -9]); return P; };
// 하늘에서 가로지르는 몸: 길 위로 h 만큼 간 머리부터 뒤로 굽이친다
const across = (g, h, z) => { const c = Math.cos(g.a), n = Math.sin(g.a), P = []; for (let s = 0; s <= C.len; s += STEP) { const d = h - s, v = Math.sin(d * 0.03 + g.ph) * 12; P.push([g.x + c * d - n * v, g.y + n * d + c * v, z < 0 ? z : z + Math.sin(d * 0.042) * 6]); } return P; };

export const DRG_KIT = { gap: [0.4, 0.75], melee: { r: 62, t: 1.8, use: ['whip', 'bite'] }, skills: SK, extra: {} };
const kit = makeKit('drg', DRG_KIT), BODY = new Set(['surge', 'dive', 'pearl', 'whirl', 'sky']);
export const SeaDragonMethods = {
  ...kit,
  drgTimers(e) { const S = kit.drgTimers.call(this, e); if (e.kGone && !BODY.has(e.mv?.k)) gone(e, false); if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return S; }, // 끊겨도 잠긴 채로 남지 않게
};

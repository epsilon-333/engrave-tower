// 85층 수호자 전갈 채찍꾼 (archivist.ownKit = 'whp' · 2026-12-24 다시 씀 · 사용자: 80층대 사막 · 채찍 휘두르는 자 · 채찍은 몸째 입체로): 채찍은 끝이 가장 아프다 — 안으로 파고들어라
//   끝이 지나는 자리는 모래가 달아오른다(세게 아프다) · 채찍 몸이 지나는 안쪽은 덜 아프고 · 바로 곁은 닿지 않는다
//   그래서 채찍꾼은 끝 거리를 지키려 하고(sim/gait.js) · 파고들면 차서 도로 끝 거리로 날려 보낸다 → 거기에 내려친다
//   내려치기 끝이 나를 못 맞히면 채찍이 땅에 박힌다 = 빈틈(받는 피해 ×1.4) · 거대 전갈을 부린 뒤에도 지친다
//   후려치기 · 내려치기 · 감아 끌기(→ 발차기 → 내려치기) · 회오리(안쪽은 잔잔 · 끝나면 찬다) · 침을 박고 그 둘레를 날아 돈다(침 곁이 안전) · 모래 속 기습(헛치면 꼬리) · 꼬리 찌르기 · 침 털기 · 거대 전갈(2단계 집게 · 3단계 꼬리까지)
// 그림 tools/boss_whipper.py · boss_whiplash.py · fx_whipper.py · 이펙트 render/whipperfx.js ('jk…' 사건 · k2Objs 의 jk 물건) · 이음은 sim/flow.js FLOW.whp
import { DT } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const WHIPPER = {
  lash: { wind: 0.55, next: 0.5, n: [2, 2, 3], arc: 3.0, r0: 42, r1: 95, r: 132, k: 0.75, tk: 1.55, step: 26 },
  crack: { wind: 0.62, again: 0.36, n: [1, 2, 3], min: 78, len: 184, lock: 0.24, w: 13, r: 27, k: 0.6, tk: 1.75, stuck: [1.7, 1.6, 1.5] },
  hook: { wind: 0.56, lock: 0.13, len: 200, w: 19, k: 0.45, pull: 0.28, miss: 0.55 },
  kick: { wind: 0.36, lock: 0.1, r: 54, arc: 2.3, k: 1.0, to: 126 },
  whirl: { wind: 0.62, t: [2.1, 2.5, 2.9], r0: 44, r1: 102, k: 0.9, every: 0.42, spd: [78, 86, 94] },
  swing: { wind: 0.46, again: 0.34, n: [1, 1, 2], R: [62, 106], turn: [3.5, 4.3, 4.3], spd: 315, w: 30, k: 1.3, push: 150 },
  burrow: { wind: 0.36, n: [1, 1, 2], chase: [1.4, 1.25, 1.1], spd: 176, warn: 0.4, r: 52, k: 1.55, push: 110 },
  tail: { wind: 0.55, n: [4, 5, 7], every: 0.32, tele: 0.42, r: 19, k: 1.0 },
  fan: { wind: 0.48, n: [9, 11, 13], waves: [2, 2, 3], arc: 2.1, sweep: 0.26, gap: 0.5, from: 42, spd: 215, k: 0.7, life: 0.95 },
  giant: { wind: 0.7, n: [0, 2, 2], grip: 0.56, r: 50, k: 1.7, sting: 0.6, sr: 42, sk: 2.1, gap: 0.42, daze: 2.4 },
};
const C = WHIPPER, G = 0.62; // G = GROUND_RY (서로 부르는 파일이라 처음에 읽지 못한다)
const GO = 0.1; // 채찍은 맞기 0.1초 앞에 손을 떠난다 (render/whipperfx.js 의 줄)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / G); // 땅에서 잰 거리
const gA = (a) => Math.atan2(Math.sin(a) / G, Math.cos(a)); // 화면의 각 → 땅의 각
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const only = (w) => (q) => q === w.player;
const SOFT = { capK: 0.5 }; // 채찍 몸통에 맞으면 끝에 맞은 것의 절반
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const face = (e, mv) => { e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; };
const hide = (e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const flat = (e, p) => Math.atan2(Math.abs(p.y - e.y) / G, Math.abs(p.x - e.x)) < 1.4;
const stagger = (w, e, t) => { e.mv = null; e.takeK = 1; e.kDaze = t; w.k2Start(e, w.player, 'whp', 'woozy'); return true; };
const free = (p) => !p.held && !p.flung && !p.down && !p.leap && !(p.airT > 0);
/** 휘두르는 쪽: 그림이 몸째 한 장이라 바라보는 쪽을 가운데로 뒤에서 앞까지 (tools/boss_whiplash.py) */
const side = (e, p, mv) => { e.dir = p.x >= e.x ? 1 : -1; mv.ang = e.dir > 0 ? -0.1 : Math.PI + 0.1; };

/** 침을 박을 자리: 채찍꾼과 나를 함께 지나는 원의 가운데 — 벽에 덜 걸리고 내가 걷는 쪽이 아닌 곳 */
export function swingPlan(w, e, turn) {
  const K = C.swing, q = ahead(w, 0.3), ex = e.x, ey = e.y / G, dx = q.x - ex, dy = q.y / G - ey, d = Math.hypot(dx, dy) || 1, RR = Math.max(d / 2 + 2, clamp(d * 0.62, K.R[0], K.R[1])), hh = Math.sqrt(Math.max(0, RR * RR - d * d / 4)), pl = w.player; let best = null;
  for (const s of [1, -1]) {
    const ax = ex + dx / 2 - s * dy / d * hh, ay = ey + dy / 2 + s * dx / d * hh, a0 = Math.atan2(ey - ay, ex - ax), da = wrap(Math.atan2(q.y / G - ay, q.x - ax) - a0), sg = da >= 0 ? 1 : -1;
    if (w.blocked(ax, ay * G, 4)) continue;
    let run = 0; for (let i = 1; i <= 28; i++) { const a = a0 + sg * turn * i / 28; if (w.blocked(ax + Math.cos(a) * RR, (ay + Math.sin(a) * RR) * G, e.r || 10)) break; run = turn * i / 28; }
    if (run < Math.abs(da) + 0.35) continue; // 나를 지나가지도 못하고 벽에 걸린다
    const v = run / turn - 0.004 * ((pl.walkVx || 0) * (ax - pl.x) + (pl.walkVy || 0) * (ay * G - pl.y)) / RR + w.rng.range(0, 0.12);
    if (!best || v > best.v) best = { v, ax, ay: ay * G, RR, a0, sg, run };
  }
  return best;
}
const arcAt = (o, a) => ({ x: o.ax + Math.cos(a) * o.RR, y: o.ay + Math.sin(a) * o.RR * G });

const SK = {
  // 가로 후려치기: 채찍 끝이 앞을 크게 쓸고 간다 — 끝이 지나는 띠는 세게 · 안쪽은 덜 · 곁은 안 닿는다
  lash: { cd: 3, cd0: 0.3, when: (w, e, p) => { const d = pd(p, e.x, e.y); return d > 46 && d < C.lash.r + 8 && flat(e, p) ? 3 : 0; },
    start(w, e, p, mv, ph) { const K = C.lash; side(e, p, mv); mv.n = K.n[ph]; mv.i = 0; mv.at = K.wind; mv.t = K.wind + (mv.n - 1) * K.next + 0.55; SK.lash.warn(w, e, mv, K.wind); return K.wind; },
    warn(w, e, mv, dur) { w.emit({ t: 'jkBand', id: e.id, x: e.x, y: e.y, dir: e.dir, dur, flip: mv.i % 2 === 1 }); },
    tick(w, e, p, mv, el) { const K = C.lash; if (mv.i >= mv.n) return;
      if (mv.i && el > mv.at - 0.32 && el < mv.at - 0.06 && pd(p, e.x, e.y) > 110) { const a = k2ang(e, p), v = K.step / 0.26 * DT; w.k2Move(e, e.x + Math.cos(a) * v, e.y + Math.sin(a) * v); } // 물러나면 한 걸음 따라 들어온다
      if (el < mv.at) return; const th = gA(mv.ang), on = (q, a, b) => { const X = q.x - e.x, Y = (q.y - e.y) / G, d = Math.hypot(X, Y); return d > a && d < b + (q.r || 5) && Math.abs(wrap(Math.atan2(Y, X) - th)) < K.arc / 2 + 7 / Math.max(d, 20); };
      if (w.k2Hit(e, (q) => on(q, K.r1 - 4, K.r), K.tk, e.x, e.y, 'bleed')) mv.won = true; else if (w.k2Hit(e, (q) => on(q, K.r0, K.r1 - 4), K.k, e.x, e.y, 'bleed', SOFT)) mv.won = true;
      w.emit({ t: 'jkLash', id: e.id, x: e.x, y: e.y, dir: e.dir, flip: mv.i % 2 === 1 }); w.emit({ t: 'shake', v: 4 }); mv.i++;
      if (mv.i < mv.n) { mv.at = el + K.next; w.k2Later(e, 0.2, () => { if (e.mv !== mv) return; side(e, p, mv); SK.lash.warn(w, e, mv, K.next - 0.2); }); } } },

  // 내려치기: 하늘로 세운 채찍의 그림자가 나를 따라온다 → 「딱」 · 마지막 것이 끝으로 나를 못 맞히면 땅에 박힌다 (빈틈)
  crack: { cd: 4.4, cd0: 1, when: (w, e, p) => { const d = pd(p, e.x, e.y); return d > 58 && d < C.crack.len + 26 ? 3 : 0.4; },
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.i = 0; mv.n = C.crack.n[ph]; SK.crack.up(w, e, mv, C.crack.wind); return C.crack.wind; },
    up(w, e, mv, T) { mv.st = 'up'; mv.q = 0; mv.T = T; mv.go = false; SK.crack.aim(w, e, mv); const o = mv.o = w.k2Obj({ kind: 'jkShade', src: e, x: e.x, y: e.y, tx: mv.tx, ty: mv.ty, r: C.crack.r, u: 0, t: T + 0.05, tick: (_, z) => e.mv === mv && mv.o === z && mv.st === 'up' }); return o; },
    aim(w, e, mv) { const K = C.crack, q = ahead(w, 0.2), dx = q.x - e.x, dy = (q.y - e.y) / G, d = Math.hypot(dx, dy) || 1, L = clamp(d, K.min, K.len); mv.tx = e.x + dx / d * L; mv.ty = e.y + dy / d * L * G; mv.ang = Math.atan2(mv.ty - e.y, mv.tx - e.x); face(e, mv); },
    tick(w, e, p, mv, el, ph) { const K = C.crack; mv.q += DT;
      if (mv.st === 'up') { const left = mv.T - mv.q; if (left > K.lock) SK.crack.aim(w, e, mv); Object.assign(mv.o, { x: e.x, y: e.y, tx: mv.tx, ty: mv.ty, u: clamp(mv.q / mv.T, 0, 1) });
        if (!mv.go && left <= GO) { mv.go = true; w.emit({ t: 'jkGo', id: e.id, k: 'crack', x: e.x, y: e.y, tx: mv.tx, ty: mv.ty }); }
        if (left > 0) return true;
        const hit = w.k2Circle(e, mv.tx, mv.ty, K.r, K.tk, 'bleed'); if (!hit) w.k2Seg(e, e.x, e.y, mv.tx, mv.ty, K.w, K.k, 'bleed', SOFT); mv.won = hit; mv.i++;
        const last = mv.i >= mv.n, stuck = last && !hit; w.emit({ t: 'jkCrack', id: e.id, x: e.x, y: e.y, tx: mv.tx, ty: mv.ty, r: K.r, stuck }); w.emit({ t: 'shake', v: 7 });
        if (mv.i > 1) show(w, mv, 'crack', 11, null, 3); mv.st = stuck ? 'jam' : 'back'; mv.q = 0; return true; }
      if (mv.st === 'jam') { if (mv.q < 0.16) return true; e.mv = null; e.kDaze = K.stuck[ph]; w.k2Start(e, p, 'whp', 'stuck'); return true; }
      if (mv.i >= mv.n) return mv.q < 0.36; if (mv.q < 0.18) return true; SK.crack.up(w, e, mv, K.again); show(w, mv, 'crack', 3 / K.again); return true; } },

  // 감아 끌기: 채찍이 낮게 날아와 몸을 감고 → 발밑까지 끌어온다 (→ 곧바로 발차기 · 놓이는 순간 굴러라)
  hook: { cd: 8, cd0: 2.2, when: (w, e, p) => { const d = pd(p, e.x, e.y); return d > 74 && d < 200 && free(p) ? 2.4 : 0; },
    start(w, e, p, mv) { const K = C.hook; mv.t = 30; mv.turn = true; mv.st = 'up'; mv.q = 0; SK.hook.aim(w, e, mv); mv.o = w.k2Obj({ kind: 'jkLane', src: e, x: e.x, y: e.y, a: mv.ang, len: mv.L, w: K.w, u: 0, t: K.wind + 0.05, tick: () => e.mv === mv && mv.st === 'up' }); return K.wind; },
    aim(w, e, mv) { const K = C.hook; mv.ang = w.k2Lead(e, 700); mv.L = Math.min(K.len * Math.hypot(Math.cos(mv.ang), Math.sin(mv.ang) * 0.8), w.k2Ray(e, mv.ang, K.len)); face(e, mv); },
    tick(w, e, p, mv) { const K = C.hook, pl = w.player; mv.q += DT;
      if (mv.st === 'up') { const left = K.wind - mv.q; if (left > K.lock) SK.hook.aim(w, e, mv); Object.assign(mv.o, { x: e.x, y: e.y, a: mv.ang, len: mv.L, u: clamp(mv.q / K.wind, 0, 1) }); const tx = e.x + Math.cos(mv.ang) * mv.L, ty = e.y + Math.sin(mv.ang) * mv.L;
        if (!mv.go && left <= GO) { mv.go = true; w.emit({ t: 'jkGo', id: e.id, k: 'throw', x: e.x, y: e.y, tx, ty }); } if (left > 0) return true;
        mv.got = w.k2Seg(e, e.x, e.y, tx, ty, K.w, K.k, null, { capK: 0.35 }) && free(pl); mv.q = 0; mv.st = mv.got ? 'pull' : 'miss'; w.emit({ t: 'jkHook', id: e.id, x: e.x, y: e.y, tx: mv.got ? pl.x : tx, ty: mv.got ? pl.y : ty, got: mv.got }); if (mv.got) { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id }); } return true; }
      if (mv.st === 'miss') return mv.q < K.miss;
      if (pl.down) return false; pl.ccT = Math.max(pl.ccT || 0, 0.05); const s = 1 - Math.exp(-13 * DT), tx = e.x + Math.cos(mv.ang) * 30, ty = e.y + Math.sin(mv.ang) * 20; shove(w, (tx - pl.x) * s, (ty - pl.y) * s);
      if (mv.q < K.pull) return true; mv.won = true; return false; } },

  // 발차기: 파고든 나를 차서 채찍 끝 거리로 날려 보낸다
  kick: { cd: 3.2, cd0: 0.8, when: (w, e, p) => (pd(p, e.x, e.y) < 50 ? 2.6 : 0),
    start(w, e, p, mv) { const K = C.kick; mv.t = 30; mv.turn = true; mv.o = w.k2Obj({ kind: 'jkFoot', src: e, x: e.x, y: e.y, a: gA(mv.ang), r: K.r, arc: K.arc, u: 0, t: K.wind + 0.05, tick: () => e.mv === mv && !mv.done }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.kick; if (e.windT > 0) { if (e.windT > K.lock) { mv.ang = k2ang(e, w.player); face(e, mv); } Object.assign(mv.o, { x: e.x, y: e.y, a: gA(mv.ang), u: 1 - e.windT / e.windMax }); return true; }
      if (!mv.done) { mv.done = true; mv.at = el; const d = pd(w.player, e.x, e.y); if (w.k2Fan(e, e.x, e.y, gA(mv.ang), K.arc, K.r, K.k, null, { capK: 0.65 })) { mv.won = true; w.knockPlayer(e.x, e.y, Math.max(46, K.to - d), { t: 0.34 }); w.player.flyT = 0.3; } w.emit({ t: 'jkKick', id: e.id, x: e.x, y: e.y, ang: mv.ang, hit: mv.won }); w.emit({ t: 'shake', v: mv.won ? 8 : 4 }); }
      return el < mv.at + 0.3; } },

  // 채찍 회오리: 돌리며 쫓아온다 — 채찍 안쪽은 잔잔하다 (끝나면 곁에 있는 나를 찬다)
  whirl: { cd: 10, cd0: 3, when: (w, e, p) => (pd(p, e.x, e.y) < 150 ? 2 : 0.6),
    start(w, e, p, mv, ph) { const K = C.whirl; mv.t = 30; mv.left = K.t[ph]; mv.cd = 0; mv.o = w.k2Obj({ kind: 'jkWhirl', src: e, x: e.x, y: e.y, r0: K.r0, r1: K.r1, u: 0, on: 0, t: 30, tick(_, o) { if (e.mv !== mv) { o.t = Math.min(o.t, 0.2); return; } o.x = e.x; o.y = e.y; } }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.whirl, pl = w.player; if (e.windT > 0) { mv.o.u = 1 - e.windT / e.windMax; return true; }
      if (!mv.on) { mv.on = true; mv.o.on = w.t; mv.o.u = 1; show(w, mv, 'whirl', 13, [2, 6]); w.emit({ t: 'jkSpin', x: e.x, y: e.y }); }
      const a = k2ang(e, pl), d = pd(pl, e.x, e.y); if (d > 8) w.k2Move(e, e.x + Math.cos(a) * K.spd[ph] * DT, e.y + Math.sin(a) * K.spd[ph] * DT); mv.cd -= DT;
      if (mv.cd <= 0 && d > K.r0 && d < K.r1 + 4) { mv.cd = K.every; w.k2Hit(e, only(w), K.k, e.x, e.y, 'bleed', { capK: 0.75 }); } mv.left -= DT; return mv.left > 0; } },

  // 침을 박고 그 둘레를 날아 돈다: 줄 하나 길이의 원을 그리며 발로 쓸고 간다 — 박힌 침 곁이 안전하다
  swing: { cd: 8.5, cd0: 2, when: (w, e, p) => { const d = pd(p, e.x, e.y); return d > 58 && d < 196 ? 2.3 : 0; },
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.left = C.swing.n[ph]; return SK.swing.aim(w, e, mv, C.swing.wind, ph) ? C.swing.wind : false; },
    aim(w, e, mv, T, ph) { const o = swingPlan(w, e, C.swing.turn[ph]); if (!o) return false; mv.st = 'aim'; mv.q = 0; mv.T = T; mv.go = false; mv.hit = false; mv.left--; mv.ang = Math.atan2(o.ay - e.y, o.ax - e.x); face(e, mv);
      mv.o = w.k2Obj({ kind: 'jkArc', src: e, x: o.ax, y: o.ay, ...o, w: C.swing.w, u: 0, at: 0, sd: w.rng.range(0, 90) | 0, t: 30, tick(_, z) { if (e.mv !== mv || mv.o !== z) z.t = Math.min(z.t, 0.5); } }); return true; },
    tick(w, e, p, mv, el, ph) { const K = C.swing, o = mv.o, pl = w.player; mv.q += DT;
      if (mv.st === 'aim') { const left = mv.T - mv.q; o.u = clamp(mv.q / mv.T, 0, 1); if (!mv.go && left <= 0.2) { mv.go = true; w.emit({ t: 'jkGo', id: e.id, k: 'peg', x: e.x, y: e.y, tx: o.ax, ty: o.ay }); } if (left > 0) return true;
        mv.st = 'fly'; mv.q = 0; o.a = 0; show(w, mv, 'swing', 8, [1, 3]); w.emit({ t: 'jkLeap', x: e.x, y: e.y }); return true; }
      if (mv.st === 'fly') { const v = K.spd / o.RR * Math.min(1, 0.35 + mv.q * 5); o.a += v * DT; const a = o.a0 + o.sg * Math.min(o.run, o.a), q = arcAt(o, a), x0 = e.x, y0 = e.y, ok = w.k2Move(e, q.x, q.y); e.dir = q.x >= x0 ? 1 : -1; e.jumpH = 11 * Math.min(1, mv.q * 8, (o.run - o.a) * 4 + 0.1); o.at = o.a / o.run;
        if (!mv.hit && !pl.down && pd(pl, e.x, e.y) < K.w) { mv.hit = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y, 'bleed')) { mv.won = true; w.knockPlayer(x0, y0, K.push, { ang: Math.atan2(e.y - y0, e.x - x0) + o.sg * -0.5 }); w.emit({ t: 'shake', v: 6 }); } }
        if (ok && o.a < o.run) return true; mv.st = 'land'; mv.q = 0; e.jumpH = 0; mv.vx = e.x - x0; mv.vy = e.y - y0; mv.o = null; show(w, mv, 'swing', 12, null, 3); w.emit({ t: 'jkLand', x: e.x, y: e.y, vx: mv.vx, vy: mv.vy }); return true; }
      if (mv.q < 0.24) { const k = 1 - mv.q / 0.24; w.k2Move(e, e.x + mv.vx * k * 0.6, e.y + mv.vy * k * 0.6); return true; } // 발로 모래를 가르며 멈춘다
      if (mv.left <= 0 || !SK.swing.aim(w, e, mv, K.again, ph)) return false; show(w, mv, 'swing', 1); return true; } },

  // 모래 속 기습: 침만 지느러미처럼 내놓고 쫓아온다 → 침이 쏙 들어가면 발밑이 꺼지고 솟구친다 (헛치면 꼬리로 찌른다)
  burrow: { cd: 9, cd0: 1.4, when: (w, e, p, d) => (d > 110 ? 2.8 : 0.9),
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.left = C.burrow.n[ph]; mv.st = 'in'; mv.q = 0; return C.burrow.wind; },
    mound(w, e, mv) { mv.o = w.k2Obj({ kind: 'jkMound', src: e, x: e.x, y: e.y, h: 0, dir: e.dir, t: 30, tick(_, o) { if (e.mv !== mv || !e.kGone) { o.t = Math.min(o.t, 0.25); return; } const dx = e.x - o.x; if (Math.abs(dx) > 0.15) o.dir = dx > 0 ? 1 : -1; o.x = e.x; o.y = e.y; o.st = mv.st; o.q = mv.q; } }); },
    tick(w, e, p, mv, el, ph) { const K = C.burrow, pl = w.player, go = (s) => { mv.st = s; mv.q = 0; }; mv.q += DT;
      if (mv.st === 'in') { if (e.windT > 0) return true; go('dive'); w.emit({ t: 'jkDive', x: e.x + e.dir * 10, y: e.y }); return true; }
      if (mv.st === 'dive') { if (mv.q < 0.16) return true; hide(e, true); SK.burrow.mound(w, e, mv); go('go'); return true; }
      if (mv.st === 'go') { hide(e, true); const d = pd(pl, e.x, e.y), a = k2ang(e, pl) + Math.sin(mv.q * 7) * 0.7 * clamp((d - 30) / 60, 0, 1), v = K.spd * (0.6 + 0.4 * Math.min(1, mv.q * 2)) * DT; if (d > 6) w.k2Move(e, e.x + Math.cos(a) * v, e.y + Math.sin(a) * v); if (mv.q > K.chase[ph] || d < 9 && mv.q > 0.45) { go('warn'); w.emit({ t: 'jkSink', x: e.x, y: e.y, r: K.r, dur: K.warn }); } return true; }
      if (mv.st === 'warn') { hide(e, true); if (mv.q < K.warn) return true; hide(e, false); mv.ang = k2ang(e, pl); face(e, mv); show(w, mv, 'rise'); mv.won = w.k2Circle(e, e.x, e.y, K.r, K.k, 'bleed'); if (mv.won) { pl.flyT = 0.4; w.knockPlayer(e.x, e.y, K.push, { t: 0.36 }); } w.emit({ t: 'jkBurst', id: e.id, x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 9 }); mv.left--; go('up'); return true; }
      if (mv.st === 'up') { e.jumpH = 24 * Math.max(0, Math.sin(Math.min(1, mv.q / 0.34) * Math.PI)); if (mv.q < 0.46) return true; e.jumpH = 0; if (mv.left <= 0 || mv.won) return false; show(w, mv, 'dive'); go('again'); return true; }
      if (mv.q < 0.28) return true; w.emit({ t: 'jkDive', x: e.x + e.dir * 10, y: e.y }); hide(e, true); SK.burrow.mound(w, e, mv); go('go'); return true; } },

  // 꼬리 찌르기: 채찍을 제 앞 땅속에 박아 넣으면 끝이 내 발밑마다 솟는다 (지금 자리 · 갈 자리를 번갈아)
  tail: { cd: 7.5, cd0: 1.6, when: (w, e, p) => { const d = pd(p, e.x, e.y); return d > 46 && d < 230 ? 2 : 0.4; },
    start(w, e, p, mv, ph) { const K = C.tail; mv.t = K.wind + K.n[ph] * K.every + K.tele + 0.1; mv.i = 0; mv.lx = e.x + e.dir * 40; mv.ly = e.y + 8; return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.tail; if (!mv.go && e.windT <= GO) { mv.go = true; w.emit({ t: 'jkGo', id: e.id, k: 'plunge', x: e.x, y: e.y, dir: e.dir, tx: e.x + e.dir * 40, ty: e.y + 8 }); } if (e.windT > 0) return true;
      if (!mv.on) { mv.on = true; show(w, mv, 'tail', 8, [3, 7]); }
      while (mv.i < K.n[ph] && el >= K.wind + mv.i * K.every) { const q = ahead(w, mv.i % 2 ? 0.4 : 0.12), i = mv.i++; w.k2Obj({ kind: 'jkSting', src: e, x: q.x, y: q.y, fx: mv.lx, fy: mv.ly, r: K.r, tele: K.tele, i, dir: i % 2 ? 1 : -1, t: K.tele + 0.5, tick(_, o) { if (o.done || o.el < K.tele) return; o.done = true; w.k2Circle(e, o.x, o.y, K.r, K.k, 'poison'); w.emit({ t: 'jkStab', x: o.x, y: o.y }); } }); mv.lx = q.x; mv.ly = q.y; } } },

  // 침 털기: 휘두르는 채찍에서 침이 차례로 떨어져 나온다 — 채찍이 지나간 쪽으로 비켜 선다 (갔다가 되돌아온다)
  fan: { cd: 7, cd0: 1.2, when: (w, e, p) => (pd(p, e.x, e.y) > 62 ? 1.9 : 0),
    start(w, e, p, mv, ph) { const K = C.fan; mv.t = 30; mv.turn = true; mv.i = -1; mv.n = K.waves[ph]; mv.side = w.rng.chance(0.5) ? 1 : -1; return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.fan; if (e.windT > 0) { mv.ang = w.k2Lead(e, K.spd); face(e, mv); return true; } const u = el - K.wind, j = Math.floor(u / K.gap), N = K.n[ph];
      if (j >= mv.n) return false; if (j !== mv.i) { mv.i = j; mv.s = j % 2 ? -mv.side : mv.side; mv.c = 0; mv.ang = w.k2Lead(e, K.spd); face(e, mv); if (j) show(w, mv, 'fan', 11, null, 1); w.emit({ t: 'jkFling', id: e.id, x: e.x, y: e.y, ang: mv.ang, s: mv.s, arc: K.arc, r: K.from, dur: K.sweep }); }
      const v = (u - j * K.gap) / K.sweep; while (mv.c < N && v >= mv.c / (N - 1)) { const a = mv.ang + mv.s * (mv.c / (N - 1) - 0.5) * K.arc; mv.c++; const x = e.x + Math.cos(a) * K.from, y = e.y + Math.sin(a) * K.from * 0.8; if (!w.wallAt?.(x, y)) w.k2Shot(e, x, y, a, K.spd, { k: K.k, capK: 0.6, life: K.life, rad: 4, hand: 'jkDart', status: 'poison', onEnd: (pr) => w.emit({ t: 'jkDartIn', x: pr.x, y: pr.y, a }) }); }
      return true; } },

  // 거대 전갈: 두 집게가 양옆에서 솟아 문다 (위아래로 빠진다) · 3단계는 뒤이어 꼬리가 내리꽂힌다 → 채찍꾼이 지친다
  giant: { cd: 24, cd0: 0, ph: 1, when: () => 4,
    start(w, e, p, mv, ph) { const K = C.giant; (e.whpDid ||= {})[ph] = true; mv.t = 30; mv.i = 0; mv.q = 0; mv.st = 'claw'; w.emit({ t: 'jkCall', id: e.id, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.giant; if (e.windT > 0) return true; mv.q -= DT; if (mv.q > 0) return true;
      if (mv.st === 'claw') { if (mv.i >= K.n[ph]) return stagger(w, e, K.daze); mv.i++; show(w, mv, 'giant', 9, null, 1); const q = ahead(w, 0.25); w.k2Obj({ kind: 'jkClaws', src: e, x: q.x, y: q.y, grip: K.grip, r: K.r, t: K.grip + 0.75, tick(_, o) { if (o.done || o.el < K.grip) return; o.done = true; if (w.k2Circle(e, o.x, o.y, K.r, K.k, 'bleed')) w.ccPlayer({ stun: 0.3 }); w.emit({ t: 'jkClamp', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 10 }); } }); mv.q = K.grip + (ph >= 2 ? 0.08 : K.gap); if (ph >= 2) mv.st = 'tail'; return true; }
      const q = ahead(w, 0.35); w.k2Obj({ kind: 'jkTail', src: e, x: q.x, y: q.y, dir: q.x > e.x ? 1 : -1, sting: K.sting, r: K.sr, t: K.sting + 0.85, tick(_, o) { if (o.done || o.el < K.sting) return; o.done = true; w.k2Circle(e, o.x, o.y, K.sr, K.sk, 'poison'); w.emit({ t: 'jkBigStab', x: o.x, y: o.y, r: K.sr }); w.emit({ t: 'shake', v: 13 }); } }); mv.q = K.sting + K.gap; mv.st = 'claw'; return true; } },
};
const EXTRA = { stuck: { start(w, e, p, mv) { mv.t = e.kDaze || 1.6; e.takeK = 1.4; return 0; }, tick(w, e) { e.takeK = 1.4; } } }; // 채찍이 땅에 박혔다: 두 손으로 당긴다
export const WHP_KIT = { gap: [0.32, 0.6], melee: { r: 54, t: 1.5, use: ['kick', 'burrow', 'whirl'] }, skills: SK, extra: EXTRA,
  idle(w, e, p) { const ph = Math.min(2, e.bphase || 0); if (!ph || e.whpDid?.[ph] || e.windT > 0 || e.k2Next || p.down) return false; return w.k2Start(e, p, 'whp', 'giant'); } }; // 단계가 바뀌면 거대 전갈부터
const kit = makeKit('whp', WHP_KIT);
export const WhipperMethods = {
  ...kit,
  whpTimers(e) { const S = kit.whpTimers.call(this, e), k = e.mv?.k; if (e.kGone && k !== 'burrow') hide(e, false); if (e.jumpH && k !== 'swing' && k !== 'burrow' && !(e.mv?.own && e.mv.own !== 'whp')) e.jumpH = 0; if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return S; },
};

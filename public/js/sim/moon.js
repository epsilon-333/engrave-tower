// 95층 수호자 부서진 달의 기사 (highPriest.ownKit = 'moon' · u_moonKnight3 · 2026-12-22 사용자: 약간 느리지만 엄청 강력하게 · 동작이 절도 있게)
// 크게 들고 → 딱 멈췄다가 → 한 번에 내려친다. 한 대가 아주 아프고 예고가 길다 · 벤 자국 · 갈라진 땅 · 떨어진 달 조각이 한 박자 뒤에 다시 터진다
//   초승달 베기(자국이 뒤늦게 터진다) · 내려찍기(땅이 갈라져 달린다) · 달처럼 떨어지기(빈 틈 있는 충격 고리) · 떠나갔다 돌아오는 초승달 · 달 조각(떨어졌다 기사에게 되돌아간다)
//   반달 심판(방의 절반씩) · 끌어당겨 치기 · 받아치기 자세(앞에서 때리면 반격 · 등 뒤에서 때리면 무너진다) · 보름달 회전(곁은 안전) · 떠도는 조각 · 맞물리는 초승달 · 땅 엎기 · 도끼 던지기
//   그믐(2단계~ · 어둠 속 칼금) · 달 떨어뜨리기(3단계 · 끝나면 무릎을 꿇는다) · 성큼 딛기
// 그림 · 이펙트는 render/moonfx.js ('mk…' 사건 · k2Objs 의 mk 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const MOON = {
  cleave: { wind: 0.95, arc: 2.7, len: 102, k: 1.7, push: 200, scar: 0.75, sk: 1.1, next: 0.72 },
  chop: { wind: 1.15, len: 74, w: 38, k: 2.2, stun: 0.6, steps: 13, step: 18, gap: 0.05, wk: 1.3, rays: [1, 1, 3] },
  leap: { wind: 0.6, air: 0.95, lock: 0.5, r: 50, k: 2.3, ring: 185, max: 165, gaps: [3, 3, 2], gw: 0.5, rk: 1.1 },
  wave: { wind: 0.9, out: 190, spd: 215, r: 24, k: 1.5, n: [1, 2, 2], spread: 0.42 },
  call: { wind: 0.85, n: [6, 8, 10], every: 0.2, tele: 0.85, r: 23, k: 1.2, stay: 1.0, back: 250, bk: 1.0 },
  judge: { wind: 0.9, tele: 1.15, gap: 1.05, r: 230, k: 2.0, n: [2, 2, 3] },
  pull: { wind: 0.65, t: 1.5, pull: [72, 80, 88], r: 62, k: 2.0, push: 240 },
  guard: { wind: 0.4, t: 1.9, take: 0.25, tele: 0.3, arc: 1.9, len: 112, k: 2.0, daze: 1.5 },
  spin: { wind: 1.0, r0: 44, r1: 108, turn: 0.62, n: [2, 3, 3], k: 1.5 },
  orbit: { wind: 0.55, n: [4, 5, 6], t: 4.4, r0: 34, r1: 88, w: 1.9, hr: 9, k: 0.8, spd: 250 },
  sigil: { wind: 0.4, chase: 0.75, lock: 0.55, r: 32, k: 1.8, n: [1, 2, 3], gap: 1.45 },
  shatter: { wind: 0.95, arc: 2.1, rows: [30, 68, 106], h: 22, gap: 0.3, k: 1.6 },
  throw: { wind: 0.95, out: 195, t: 1.05, hold: [0, 0.6, 0.9], r: 25, k: 1.3 },
  night: { wind: 0.4, sink: 0.5, n: [3, 3, 5], gap: 0.5, tele: 0.75, len: 330, w: 24, k: 1.6, fin: 0.7 },
  fall: { wind: 1.1, t: 2.3, r: 92, k: 3.0, boul: 8, spd: 125, br: 14, bk: 1.2, daze: 2.4 },
  stomp: { wind: 0.5, every: 0.62, step: 42, r: 40, k: 1.3 },
};
const C = MOON;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const arena = (w) => { const c = w.climb?.center || w.map?.climb?.center || { x: w.tw / 2, y: w.th / 2 }, k = c.x < 200 && w.tw * TILE > 400 ? TILE : 1; return { x: c.x * k, y: c.y * k }; };
const hide = (w, e, on) => { e.kGone = on; if (on) e.invulnT = 0.3; else e.invulnT = 0; };
const show = (w, mv, k, fps = 11) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; };
const face = (w, e, mv) => { mv.ang = k2ang(e, w.player); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; };
// 벤 자국: 바깥 띠에 빛금이 남았다가 한 박자 뒤에 터진다
const scar = (w, e, x, y, a, arc, r) => { w.emit({ t: 'mkScar', x, y, ang: a, arc, r, dur: C.cleave.scar }); w.k2Later(e, C.cleave.scar, () => { w.k2Hit(e, (q) => { const d = pd(q, x, y), da = wrap(Math.atan2((q.y - y) / GROUND_RY, q.x - x) - a); return d > r * 0.66 && d < r * 1.1 && Math.abs(da) < arc / 2 + 0.06; }, C.cleave.sk, x, y); w.emit({ t: 'mkScarPop', x, y, ang: a, arc, r }); }); };
const slash = (w, e, mv, up) => { const K = C.cleave; if (w.k2Fan(e, e.x, e.y, mv.ang, K.arc, K.len, K.k)) w.knockPlayer(e.x, e.y, K.push); w.emit({ t: 'mkCleave', x: e.x, y: e.y - 6, ang: mv.ang, arc: K.arc, r: K.len, up }); w.emit({ t: 'shake', v: 8 }); scar(w, e, e.x, e.y, mv.ang, K.arc, K.len); };
// 땅이 갈라지며 달려 나간다
const crack = (w, e, x, y, a) => { const K = C.chop; let hit = false; w.emit({ t: 'mkCrack', x, y, a, len: K.steps * K.step, dur: K.steps * K.gap }); for (let j = 1; j <= K.steps; j++) { const X = x + Math.cos(a) * j * K.step, Y = y + Math.sin(a) * j * K.step; if (w.wallAt?.(X, Y)) break; w.k2Later(e, 0.12 + j * K.gap, () => { if (!hit && w.k2Circle(e, X, Y, 14, K.wk)) { hit = true; w.player.flyT = 0.35; } if (j % 2) w.emit({ t: 'mkSlab', x: X, y: Y, i: j }); }); } };

// 달이 떨어진 순간: 달이 제 시간에 스스로 부딪힌다 (기사가 맞아 기술이 끊겨도 달은 떨어진다 — 예전엔 그냥 사라졌다)
function moonLand(w, e, mv) { const K = C.fall; if (w.k2Circle(e, mv.x, mv.y, K.r, K.k)) { w.knockPlayer(mv.x, mv.y, 260); w.ccPlayer({ stun: 0.6 }); } w.emit({ t: 'mkMoonHit', x: mv.x, y: mv.y, r: K.r }); w.emit({ t: 'shake', v: 18 });
      const a0 = w.rng.range(0, 6.28); for (let i = 0; i < K.boul; i++) { const a = a0 + i / K.boul * 6.2832; w.k2Obj({ kind: 'mkBoul', src: e, i, x: mv.x + Math.cos(a) * 24, y: mv.y + Math.sin(a) * 16, a, t: 1.9, tick(_, o) { const X = o.x + Math.cos(a) * K.spd * DT, Y = o.y + Math.sin(a) * K.spd * DT * 0.8; if (w.wallAt?.(X, Y)) { w.emit({ t: 'mkRockHit', x: o.x, y: o.y }); return false; } o.x = X; o.y = Y; if (!o.hit && pd(w.player, X, Y) < K.br) { o.hit = true; if (w.k2Hit(e, (q) => q === w.player, K.bk, X, Y)) w.knockPlayer(X - Math.cos(a) * 9, Y - Math.sin(a) * 9, 120); } } }); } }
const SK = {
  cleave: { cd: 3.2, when: (w, e, p, d) => d < 112 ? 3 : 0,
    start(w, e, p, mv, ph) { const K = C.cleave; mv.n = 1 + Math.min(2, ph); mv.i = 0; mv.at = K.wind; mv.t = K.wind + 0.75 + (mv.n - 1) * K.next; w.emit({ t: 'mkArcTele', x: e.x, y: e.y, ang: mv.ang, arc: K.arc, r: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.cleave; if (mv.i >= mv.n || el < mv.at) return; if (mv.i === 2) { SK.chop.hit(w, e, mv, 1); } else slash(w, e, mv, mv.i === 1); mv.i++;
      if (mv.i < mv.n) { mv.at = el + K.next; const third = mv.i === 2; w.k2Later(e, 0.22, () => { if (e.mv !== mv) return; face(w, e, mv); show(w, mv, third ? 'chop' : 'back', third ? 10 : 8); const d = K.next - 0.22; if (third) w.emit({ t: 'mkLineTele', x: e.x, y: e.y, a: mv.ang, len: C.chop.len, w: C.chop.w, dur: d }); else w.emit({ t: 'mkArcTele', x: e.x, y: e.y, ang: mv.ang, arc: K.arc, r: K.len, dur: d }); }); } } },
  chop: { cd: 6, when: (w, e, p, d) => d < 200 ? 2 : 0.6,
    hit(w, e, mv, rays) { const K = C.chop, c = Math.cos(mv.ang), s = Math.sin(mv.ang); if (w.k2Seg(e, e.x, e.y, e.x + c * K.len, e.y + s * K.len, K.w, K.k)) w.ccPlayer({ stun: K.stun }); const x = e.x + c * K.len * 0.8, y = e.y + s * K.len * 0.8; w.emit({ t: 'mkChop', x, y, a: mv.ang }); w.emit({ t: 'shake', v: 12 }); for (let i = 0; i < rays; i++) crack(w, e, x, y, mv.ang + (i - (rays - 1) / 2) * 0.55); },
    start(w, e, p, mv, ph) { const K = C.chop; mv.t = K.wind + 0.95; mv.rays = K.rays[ph]; for (let i = 0; i < mv.rays; i++) w.emit({ t: 'mkLineTele', x: e.x, y: e.y, a: mv.ang + (i - (mv.rays - 1) / 2) * 0.55, len: K.len + K.steps * K.step, w: i === (mv.rays - 1) / 2 ? K.w : 26, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; SK.chop.hit(w, e, mv, mv.rays); } },
  leap: { cd: 10, cd0: 2, when: (w, e, p, d) => d > 90 ? 3 : 1,
    start(w, e, p, mv) { mv.t = 14; mv.st = 'crouch'; w.emit({ t: 'mkCrouch', x: e.x, y: e.y, dur: C.leap.wind }); return C.leap.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.leap, pl = w.player, u = el - (mv.at || 0);
      if (mv.st === 'crouch') { if (el < K.wind) return; mv.st = 'rise'; mv.at = el; w.emit({ t: 'mkJump', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 5 }); return; }
      if (mv.st === 'rise') { e.jumpH = u * u * 900; e.invulnT = 0.2; if (u < 0.32) return; e.jumpH = 0; hide(w, e, true); mv.st = 'air'; mv.at = el; mv.x = e.x; mv.y = e.y; w.k2Obj({ kind: 'mkShadow', src: e, x: e.x, y: e.y, r: K.r, t: K.air + K.lock, air: K.air, tick(_, o) { if (e.mv !== mv) return false; o.x = mv.x; o.y = mv.y; } }); return; }
      if (mv.st === 'air') { hide(w, e, true); if (u < K.air) { const q = ahead(w, 0.25), v = Math.min(1, 5 * DT); mv.x += (q.x - mv.x) * v; mv.y += (q.y - mv.y) * v; } else if (!mv.lk) { mv.lk = true; const s = w.k2Spot(mv.x, mv.y, 14) || { x: e.x, y: e.y }; mv.x = s.x; mv.y = s.y; }
        if (u < K.air + K.lock) return; e.x = mv.x; e.y = mv.y; hide(w, e, false); face(w, e, mv); show(w, mv, 'land', 7); if (w.k2Circle(e, e.x, e.y, K.r, K.k)) { w.knockPlayer(e.x, e.y, 200); w.player.flyT = 0.4; } w.emit({ t: 'mkLand', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 14 }); mv.st = 'land'; mv.at = el;
        const g0 = w.rng.range(0, 6.28), n = K.gaps[ph]; w.k2Obj({ kind: 'mkRing', src: e, x: e.x, y: e.y, r: 30, g0, n, gw: K.gw, t: K.max / K.ring, tick(_, o) { o.r = 30 + o.el * K.ring; if (o.hit) return; const d = pd(pl, o.x, o.y); if (Math.abs(d - o.r) > 8) return; const a = Math.atan2((pl.y - o.y) / GROUND_RY, pl.x - o.x); for (let i = 0; i < n; i++) if (Math.abs(wrap(a - g0 - i * 6.2832 / n)) < K.gw) return; o.hit = true; if (w.k2Hit(e, (q) => q === pl, K.rk, o.x, o.y)) w.knockPlayer(o.x, o.y, 120); } }); return; }
      if (mv.st === 'land' && u > 0.85) return false; } },
  wave: { cd: 7, cd0: 1, when: (w, e, p, d) => d > 70 ? 2.4 : 0.6,
    start(w, e, p, mv, ph) { const K = C.wave; mv.t = K.wind + 0.7; mv.n = K.n[ph]; mv.a = Array.from({ length: mv.n }, (_, i) => mv.ang + (i - (mv.n - 1) / 2) * K.spread * 2); for (const a of mv.a) w.emit({ t: 'mkLineTele', x: e.x, y: e.y, a, len: K.out + 24, w: K.r * 1.7, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.done) return; mv.done = true; const K = C.wave, x0 = e.x, y0 = e.y - 4; w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'mkFling', x: e.x, y: e.y });
      const T = K.out / K.spd, R_ = w.rayLen ? (a) => Math.min(K.out, Math.max(40, w.rayLen(x0, y0, a, K.out))) : () => K.out;
      for (const a of mv.a) { const L = R_(a); w.k2Obj({ kind: 'mkBlade', src: e, x: x0, y: y0, a, t: T * 2 + 0.5, cd: 0, tick(_, o) { const u = Math.min(1, o.el / T), v = o.el > T + 0.35 ? Math.min(1, (o.el - T - 0.35) / T) : 0, k = v ? 1 - v * v : 1 - (1 - u) * (1 - u), side = (v ? -1 : 1) * Math.sin(k * Math.PI) * 26; o.x = x0 + Math.cos(a) * L * k - Math.sin(a) * side; o.y = y0 + (Math.sin(a) * L * k + Math.cos(a) * side); o.cd -= DT; if (o.cd <= 0 && pd(w.player, o.x, o.y) < K.r) { o.cd = 0.55; w.k2Hit(e, (q) => q === w.player, K.k, o.x, o.y, 'bleed'); } } }); } } },
  call: { cd: 11, cd0: 3, when: () => 1.9,
    start(w, e, p, mv, ph) { const K = C.call, n = K.n[ph]; w.emit({ t: 'mkLift', x: e.x, y: e.y, dur: K.wind });
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.every, () => { const q = ahead(w, i % 3 ? 0 : 0.45), a = w.rng.range(0, 6.28), d = i % 3 ? w.rng.range(34, 96) : 0, s = w.k2Spot(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.7, 6); if (!s) return; const back = K.tele + (n - i) * K.every + K.stay;
        w.k2Obj({ kind: 'mkRock', src: e, x: s.x, y: s.y, i, r: K.r, tele: K.tele, t: back + 1.6, tick(_, o) { if (!o.down) { if (o.el < K.tele) return; o.down = true; w.k2Circle(e, o.x, o.y, K.r, K.k); w.emit({ t: 'mkRockHit', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 3 }); return; } if (o.el < back) { o.shiver = o.el > back - 0.45; return; } // 되돌아간다
          const b = k2ang(o, e), sp = K.back * Math.min(1, (o.el - back) * 3) * DT; o.x += Math.cos(b) * sp; o.y += Math.sin(b) * sp; o.fly = true; if (!o.hit && pd(w.player, o.x, o.y) < 11) { o.hit = true; w.k2Hit(e, (z) => z === w.player, K.bk, o.x, o.y); } if (Math.hypot(e.x - o.x, e.y - o.y) < 16) { w.emit({ t: 'mkJoin', x: e.x, y: e.y - 20 }); return false; } } }); }); return K.wind; }, dur: 0.7 },
  judge: { cd: 14, cd0: 5, when: () => 1.7,
    start(w, e, p, mv, ph) { const K = C.judge; mv.n = K.n[ph]; mv.t = K.wind + K.tele + (mv.n - 1) * K.gap + 0.8; const a0 = w.rng.range(0, Math.PI), A = arena(w), x = e.x, y = e.y; w.emit({ t: 'mkOrbUp', id: e.id, dur: mv.t - 0.6 });
      for (let i = 0; i < mv.n; i++) { const a = a0 + i * Math.PI + (i === 2 ? Math.PI / 2 : 0); w.k2Later(e, i ? K.wind + K.tele + (i - 1) * K.gap + 0.05 : K.wind, () => { if (e.mv !== mv) return; const tl = i ? K.gap - 0.05 : K.tele; w.k2Obj({ kind: 'mkHalf', src: e, x, y, a, r: K.r, tele: tl, t: tl + 0.35, tick(_, o) { if (o.done || o.el < tl) return; o.done = true; w.k2Hit(e, (q) => { const dx = q.x - x, dy = (q.y - y) / GROUND_RY; return Math.hypot(dx, dy) < K.r && dx * Math.cos(a) + dy * Math.sin(a) > 0; }, K.k, x, y); w.emit({ t: 'mkHalfHit', x, y, a, r: K.r }); w.emit({ t: 'shake', v: 9 }); } }); }); } return K.wind; },
  },
  pull: { cd: 9, cd0: 3, when: (w, e, p, d) => d > 50 && d < 210 ? 2.2 : 0.5,
    start(w, e, p, mv) { mv.t = C.pull.wind + C.pull.t + 1.0; return C.pull.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.pull, pl = w.player; if (e.windT > 0) return; if (el < K.wind + K.t) { if (!mv.on) { mv.on = true; w.k2Obj({ kind: 'mkPull', src: e, x: e.x, y: e.y, r: K.r, t: K.t, tick() { return e.mv === mv; } }); } const d = pd(pl, e.x, e.y); if (d > 26 && d < 240) { const b = k2ang(pl, e); shove(w, Math.cos(b) * K.pull[ph] * DT, Math.sin(b) * K.pull[ph] * DT); } return; }
      if (mv.done) return; mv.done = true; if (w.k2Circle(e, e.x, e.y, K.r, K.k)) { w.knockPlayer(e.x, e.y, K.push); } w.emit({ t: 'mkRepel', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 10 }); } },
  guard: { cd: 13, cd0: 4, when: (w, e, p, d) => d < 130 ? 2 : 0.5, // 앞에서 때리면 반격 · 등 뒤에서 때리면 자세가 무너진다
    start(w, e, p, mv) { mv.t = C.guard.wind + C.guard.t; w.emit({ t: 'mkGuard', id: e.id, dur: mv.t }); return C.guard.wind; },
    tick(w, e, p, mv, el) { const K = C.guard, pl = w.player; if (e.windT > 0) { mv.hp = e.hp; return; }
      if (mv.ct != null) { if (mv.cd1 || el < mv.ct) return; mv.cd1 = true; if (w.k2Fan(e, e.x, e.y, mv.ang, K.arc, K.len, K.k)) { w.knockPlayer(e.x, e.y, 260); w.player.flyT = 0.4; } w.emit({ t: 'mkCounter', x: e.x, y: e.y - 6, ang: mv.ang, arc: K.arc, r: K.len }); w.emit({ t: 'shake', v: 12 }); return; }
      e.takeK = K.take; if (e.hp < (mv.hp ?? e.hp)) { if ((pl.x - e.x) * e.dir > -4) { e.takeK = 1; face(w, e, mv); mv.ct = el + K.tele; mv.t = K.tele + 0.7; show(w, mv, 'back', 14); w.emit({ t: 'mkParry', x: e.x + e.dir * 18, y: e.y - 18 }); w.emit({ t: 'mkArcTele', x: e.x, y: e.y, ang: mv.ang, arc: K.arc, r: K.len, dur: K.tele }); } else { e.takeK = 1; e.mv = null; w.emit({ t: 'mkBreak', x: e.x, y: e.y }); e.kDaze = K.daze; w.k2Start(e, pl, 'moon', 'dazed'); return true; } } mv.hp = e.hp; } },
  spin: { cd: 9, cd0: 2, when: (w, e, p, d) => d < 130 ? 1.9 : 0.4,
    start(w, e, p, mv, ph) { const K = C.spin; mv.n = K.n[ph]; mv.i = 0; mv.t = K.wind + mv.n * K.turn + 0.55; w.emit({ t: 'mkDonut', x: e.x, y: e.y, r0: K.r0, r1: K.r1, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.spin; if (e.windT > 0) return; if (!mv.on) { mv.on = true; show(w, mv, 'spin', 6 / K.turn); mv.showLoop = [2, 8]; w.k2Obj({ kind: 'mkSpin', src: e, x: e.x, y: e.y, r0: K.r0, r1: K.r1, turn: K.turn, t: mv.n * K.turn, tick() { return e.mv === mv; } }); } if (mv.i < mv.n && el > K.wind + (mv.i + 0.35) * K.turn) { mv.i++; if (w.k2Ring(e, e.x, e.y, K.r0, K.r1, K.k)) w.knockPlayer(e.x, e.y, 130); w.emit({ t: 'shake', v: 6 }); } if (mv.i >= mv.n && !mv.off && el > K.wind + mv.n * K.turn) { mv.off = true; mv.showLoop = null; show(w, mv, 'cleave', 8); mv.showAt = w.t - 0.52; } } },
  orbit: { cd: 15, cd0: 3, when: () => 1.6,
    start(w, e, p, mv, ph) { const K = C.orbit, n = K.n[ph]; w.k2Later(e, K.wind, () => { w.emit({ t: 'mkOrbit', x: e.x, y: e.y }); for (let i = 0; i < n; i++) w.k2Obj({ kind: 'mkSat', src: e, i, x: e.x, y: e.y, t: K.t + i * 0.28 + 1.2, cd: 0, tick(_, o) { const pl = w.player, fire = K.t + i * 0.28; o.cd -= DT;
        if (o.el < fire) { const r = K.r0 + (K.r1 - K.r0) * (0.5 - 0.5 * Math.cos(Math.min(1, o.el / K.t) * Math.PI * 3)), a = i / n * 6.2832 + o.el * K.w; o.x = e.x + Math.cos(a) * r; o.y = e.y + Math.sin(a) * r * GROUND_RY; o.ready = o.el > fire - 0.5; } else { if (o.va == null) { const q = ahead(w, 0.2); o.va = Math.atan2(q.y - o.y, q.x - o.x); w.emit({ t: 'mkShoot', x: o.x, y: o.y }); } o.x += Math.cos(o.va) * K.spd * DT; o.y += Math.sin(o.va) * K.spd * DT; o.shot = true; if (w.wallAt?.(o.x, o.y)) { w.emit({ t: 'mkRockHit', x: o.x, y: o.y, sm: true }); return false; } }
        if (o.cd <= 0 && pd(pl, o.x, o.y) < K.hr + 4) { o.cd = 0.8; w.k2Hit(e, (q) => q === pl, K.k, o.x, o.y); if (o.shot) { w.emit({ t: 'mkRockHit', x: o.x, y: o.y, sm: true }); return false; } } } }); }); return K.wind; }, dur: 0.5 },
  sigil: { cd: 8, cd0: 2, when: (w, e, p, d) => d > 60 ? 2.2 : 0.9,
    start(w, e, p, mv, ph) { const K = C.sigil; mv.t = K.wind + (K.n[ph] - 1) * 0.55 + 0.9;
      for (let i = 0; i < K.n[ph]; i++) w.k2Later(e, K.wind + i * 0.55, () => w.k2Obj({ kind: 'mkJaw', src: e, x: w.player.x, y: w.player.y, r: K.r, chase: K.chase, lock: K.lock, t: K.chase + K.lock + 0.6, tick(_, o) { if (o.el < K.chase) { o.x += (w.player.x - o.x) * Math.min(1, 7 * DT); o.y += (w.player.y - o.y) * Math.min(1, 7 * DT); return; } if (o.done || o.el < K.chase + K.lock) return; o.done = true; w.k2Circle(e, o.x, o.y, K.r, K.k, 'bleed'); w.emit({ t: 'mkSnap', x: o.x, y: o.y }); w.emit({ t: 'shake', v: 6 }); } })); return K.wind; } },
  shatter: { cd: 8, cd0: 2, when: (w, e, p, d) => d < 140 ? 2 : 0.3,
    start(w, e, p, mv) { const K = C.shatter; mv.t = K.wind + 1.1; K.rows.forEach((r, i) => w.emit({ t: 'mkPlateTele', x: e.x, y: e.y, ang: mv.ang, arc: K.arc, r, h: K.h, dur: K.wind + i * K.gap })); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; const K = C.shatter, x = e.x, y = e.y, a = mv.ang; w.emit({ t: 'mkPunch', x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 10 });
      K.rows.forEach((r, i) => w.k2Later(e, i * K.gap, () => { if (w.k2Hit(e, (q) => { const d = pd(q, x, y), da = wrap(Math.atan2((q.y - y) / GROUND_RY, q.x - x) - a); return Math.abs(d - r) < K.h && Math.abs(da) < K.arc / 2; }, K.k, x, y)) { w.player.flyT = 0.5; w.knockPlayer(x, y, 90); } w.emit({ t: 'mkPlate', x, y, ang: a, arc: K.arc, r }); w.emit({ t: 'shake', v: 7 + i * 2 }); })); } },
  throw: { cd: 10, cd0: 3, when: (w, e, p, d) => d > 80 ? 2.4 : 0.5,
    start(w, e, p, mv, ph) { const K = C.throw; mv.t = K.wind + K.t * 2 + K.hold[ph] + 0.6; w.emit({ t: 'mkLineTele', x: e.x, y: e.y, a: mv.ang, len: K.out + 20, w: K.r * 1.6, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.done) return; mv.done = true; const K = C.throw, x0 = e.x, y0 = e.y, a = mv.ang, L = Math.max(50, w.rayLen(x0, y0, a, K.out)), H = K.hold[ph]; mv.t = K.t * 2 + H + 0.55; w.emit({ t: 'mkFling', x: x0, y: y0 });
      w.k2Obj({ kind: 'mkAxe', src: e, x: x0, y: y0, a, t: K.t * 2 + H, cd: 0, tick(_, o) { const u = Math.min(1, o.el / K.t); if (o.el < K.t) { const k = Math.sin(u * Math.PI / 2); o.x = x0 + Math.cos(a) * L * k; o.y = y0 + Math.sin(a) * L * k; } else if (o.el < K.t + H) { o.hold = true; const q = w.player, d = pd(q, o.x, o.y); if (d < 130 && d > 8) { const b = k2ang(q, o); shove(w, Math.cos(b) * 60 * DT, Math.sin(b) * 60 * DT); } } else { o.hold = false; const v = Math.min(1, (o.el - K.t - H) / K.t); o.bx ??= o.x; o.by ??= o.y; const k = v * v, sd = Math.sin(v * Math.PI) * 58; o.x = o.bx + (e.x - o.bx) * k - Math.sin(a) * sd; o.y = o.by + (e.y - o.by) * k + Math.cos(a) * sd; }
        o.cd -= DT; if (o.cd <= 0 && pd(w.player, o.x, o.y) < K.r) { o.cd = 0.5; w.k2Hit(e, (q) => q === w.player, K.k, o.x, o.y, 'bleed'); } if (o.t <= DT * 1.5 && e.mv === mv) { show(w, mv, 'catch', 9); w.emit({ t: 'mkCatch', x: e.x, y: e.y - 26 }); } } }); } },
  night: { cd: 17, cd0: 1, ph: 1, when: () => 2.4, // 그믐: 어둠에 녹아 · 방을 가르는 칼금 · 마지막엔 내 곁에서 나타나 벤다
    start(w, e, p, mv) { mv.t = 14; mv.st = 'sink'; return C.night.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.night, pl = w.player, n = K.n[ph], u = el - (mv.at || 0);
      if (mv.st === 'sink') { if (el < K.wind + K.sink) return; hide(w, e, true); mv.st = 'dark'; mv.at = el; mv.i = 0; const A = pl; w.k2Obj({ kind: 'mkNight', src: e, x: A.x, y: A.y, t: 0.5 + n * K.gap + K.tele + 0.7, tick(_, o) { if (e.mv !== mv) return false; if (mv.st !== 'dark') o.t = Math.min(o.t, 0.22); } }); return; }
      if (mv.st === 'dark') { hide(w, e, true); if (mv.i < n && u > 0.35 + mv.i * K.gap) { const q = ahead(w, mv.i % 2 ? 0.35 : 0), a = w.rng.range(0, Math.PI) * 0.5 + mv.i * 1.15, c = Math.cos(a), s = Math.sin(a); mv.i++; w.k2Obj({ kind: 'mkCut', src: e, x: q.x, y: q.y, a, len: K.len, w: K.w, tele: K.tele, t: K.tele + 0.45, tick(_, o) { if (o.done || o.el < K.tele) return; o.done = true; w.k2Seg(e, q.x - c * K.len / 2, q.y - s * K.len / 2, q.x + c * K.len / 2, q.y + s * K.len / 2, K.w, K.k, 'bleed'); w.emit({ t: 'mkCutHit', x: q.x, y: q.y }); w.emit({ t: 'shake', v: 5 }); } }); }
        if (u < 0.35 + n * K.gap + K.tele) return; const sd = pl.x > arena(w).x ? -1 : 1, s = w.k2Spot(pl.x + sd * 58, pl.y, 14) || { x: e.x, y: e.y }; e.x = s.x; e.y = s.y; hide(w, e, false); face(w, e, mv); show(w, mv, 'cleave', 4 / K.fin * 0.98); w.emit({ t: 'mkAppear', x: e.x, y: e.y }); w.emit({ t: 'mkArcTele', x: e.x, y: e.y, ang: mv.ang, arc: C.cleave.arc, r: C.cleave.len, dur: K.fin }); mv.st = 'fin'; mv.at = el; return; }
      if (mv.st === 'fin') { if (u >= K.fin && !mv.done) { mv.done = true; mv.showFps = 9; mv.showAt = w.t - 4 / 9; slash(w, e, mv, false); } if (u > K.fin + 0.8) return false; } } },
  fall: { cd: 26, cd0: 1, ph: 2, when: () => 5, // 달 떨어뜨리기: 큰 그림자 밖으로 · 깨진 조각이 사방으로 구른다 · 끝나면 무릎을 꿇는다
    start(w, e, p, mv) { const K = C.fall; mv.t = K.wind + K.t + 0.4; const A = w.k2Spot(p.x, p.y, 10) || p; mv.x = A.x; mv.y = A.y; w.k2Obj({ kind: 'mkMoon', src: e, x: A.x, y: A.y, r: K.r, fall: K.wind + K.t, t: K.wind + K.t + 0.12, tick(_, o) { if (o.done || o.el < o.fall) return; o.done = true; moonLand(w, e, o); } }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.fall; if (el < K.wind + K.t - 0.35) return; if (!mv.pl) { mv.pl = true; show(w, mv, 'sky', 9); mv.showAt = w.t - 7 / 9; } if (el < K.wind + K.t || mv.done) { if (mv.done && el > K.wind + K.t + 0.35) { e.mv = null; e.kDaze = K.daze; w.k2Start(e, w.player, 'moon', 'dazed'); return true; } return; } mv.done = true; } },
  stomp: { cd: 6, when: (w, e, p, d) => d > 110 ? 3.4 : 0.4, // 성큼 딛기: 세 걸음 · 디딜 때마다 땅이 꺼진다
    start(w, e, p, mv) { const K = C.stomp; mv.t = K.wind + K.every * 2 + 0.6; mv.i = 0; return K.wind; },
    tick(w, e, p, mv, el) { const K = C.stomp, beat = K.wind + mv.i * K.every; if (mv.i > 2) return; if (el > beat - 0.3) { const a = mv.a ??= k2ang(e, w.player), s = K.step / 0.3 * DT; if (!mv.tl) { mv.tl = true; face(w, e, mv); w.emit({ t: 'mkStepTele', x: e.x + Math.cos(a) * K.step, y: e.y + Math.sin(a) * K.step, r: K.r, dur: 0.3 }); } if (pd(w.player, e.x, e.y) > 20) w.k2Move(e, e.x + Math.cos(a) * s, e.y + Math.sin(a) * s); } if (el < beat) return; mv.i++; mv.a = null; mv.tl = false; if (w.k2Circle(e, e.x, e.y, K.r, K.k)) { w.knockPlayer(e.x, e.y, 110); w.player.flyT = 0.3; } w.emit({ t: 'mkStep', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); } },
};
const EXTRA = { dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 1.6; e.takeK = 1.4; w.emit({ t: 'mkDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } } };
export const MOON_KIT = { gap: [0.55, 0.95], melee: { r: 60, t: 2.2, use: ['pull', 'shatter', 'cleave'] }, skills: SK, extra: EXTRA };
const kit = makeKit('moon', MOON_KIT);
export const MoonMethods = {
  ...kit,
  moonTimers(e) { const S = kit.moonTimers.call(this, e); if (e.kGone && !['leap', 'night'].includes(e.mv?.k)) { e.kGone = false; e.invulnT = 0; } if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return S; },
};

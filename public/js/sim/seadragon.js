// 75층 수호자 해룡 (foreman.ownKit = 'drg' · u_seaDragon3 · 2026-12-22 사용자: 동양 용 · 바닥으로 들어가서 딴 데서 나온다 · 아이디는 예전 증기 거신 그대로)
// 물어뜯기 · 목 휘두르기 · 땅속으로 파고들어 쫓아와 솟기 · 휘어지는 물줄기 · 몸으로 둘러싸 조이기(빈 틈) · 꼬리 · 여의주(건드리면 깨지고 용이 비틀거린다)
//   · 안개 속 세 쌍의 눈(진짜는 하나 · 2단계~) · 비늘 나선 · 포효(천장 산호) · 뿔 벼락 줄 · 튀는 물덩이 · 똬리(버티다 터진다) · 하늘을 가로지르기(3단계) · 물 용머리 · 물살 띠
// 그림 · 이펙트는 render/seadragonfx.js ('sd…' 사건 · k2Objs 의 sd 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const DRAGON = {
  bite: { wind: 0.5, arc: 1.0, len: 80, k: 1.2, again: 0.45 },
  whip: { wind: 0.6, sweep: 0.5, after: 0.5, lag: 0.1, from: -1.75, to: 1.0, len: 98, k: 1.1, push: 210 },
  dive: { wind: 0.4, sink: 0.5, spd: [92, 104, 112], turn: 2.6, chase: [1.7, 1.3, 1.1], tele: 0.7, r: 40, k: 1.6, n: [1, 2, 3], scrape: 0.45 },
  breath: { wind: 0.85, t: 2.6, turn: [0.5, 0.62, 0.75], w: 22, len: 330, k: 0.45, tick: 0.22, push: 70 },
  ring: { wind: 0.95, n: 13, gap: 2, r0: 104, r1: 44, t: 3.1, spin: [0.35, 0.5, 0.65], hr: 15, k: 0.8, crush: 1.6 },
  tail: { wind: 0.55, n: [2, 2, 3], gap: 1.4, up: 0.85, stay: 0.5, off: 54, len: 96, w: 24, k: 1.2, wave: 9, step: 20, wk: 0.7 },
  pearl: { wind: 0.7, life: 10, every: 1.55, shots: [7, 9, 12], spd: 105, k: 0.6, flee: 30, daze: 2.6 },
  mist: { wind: 0.5, sink: 0.55, rounds: 3, look: 1.0, gap: 0.55, d: 104, w: 30, k: 1.3 },
  scales: { wind: 0.55, t: 2.3, arms: [3, 4, 5], every: 0.085, spd: 135, k: 0.5, spin: 1.9 },
  roar: { wind: 0.7, r: 66, k: 0.6, stun: 0.5, push: 150, n: [8, 11, 15], tele: 0.85, rr: 18, rk: 0.95 },
  bolts: { wind: 0.8, step: 40, gapY: 54, every: 0.15, tele: 0.65, r: 16, k: 1.0 },
  balls: { wind: 0.5, n: [3, 4, 5], every: 0.36, fly: 0.6, hop: 46, hops: 3, r: 23, k: 0.75 },
  coil: { wind: 0.45, t: 2.0, take: 0.45, brk: 0.025, r: 78, k: 1.3, shots: [16, 22, 28] },
  sky: { wind: 0.5, up: 0.5, lanes: 4, tele: 0.8, spd: 470, w: 40, half: 118, k: 1.3, landR: 52, landK: 1.7 },
  heads: { wind: 0.55, n: [2, 3, 4], sets: 2, up: 0.75, d: 52, reach: 52, k: 1.0 },
  current: { wind: 0.8, t: 5, band: 40, push: 74, every: 1.25, spd: 120, r: 9, k: 0.8 },
};
const C = DRAGON;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const arena = (w) => { const c = w.climb?.center || w.map?.climb?.center || { x: w.tw / 2, y: w.th / 2 }, k = c.x < 200 && w.tw * TILE > 400 ? TILE : 1; return { x: c.x * k, y: c.y * k, rx: 20 * TILE, ry: 12 * TILE }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
/** 휩쓰는 꼬리의 각: u 0→1 (느리게 떠나 가운데서 가장 빠르다) */
export const lashAt = (sd, u) => { const v = Math.max(0, Math.min(1, u)), a = C.whip.from + (C.whip.to - C.whip.from) * v * v * (3 - 2 * v); return sd > 0 ? a : Math.PI - a; };
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const hide = (w, e, on) => { e.kGone = on; if (on) e.invulnT = 0.3; };
const show = (w, mv, k, fps = 11) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; };
const mouth = (e, mv) => ({ x: e.x + e.dir * 28, y: e.y - 24 });
const SCALE = (w, e, x, y, a, spd, k) => w.k2Shot(e, x, y, a, spd, { k, life: 2.3, rad: 4, hand: 'sdScale' });
// 땅에서 솟는다: 둘레를 치고 몸이 드러난다
const surface = (w, e, mv, x, y, r, k) => { e.x = x; e.y = y; hide(w, e, false); e.invulnT = 0; e.dir = w.player.x >= x ? 1 : -1; show(w, mv, 'rise'); if (w.k2Circle(e, x, y, r, k)) { w.knockPlayer(x, y, 130); w.player.flyT = 0.45; } w.emit({ t: 'sdBurst', x, y, r }); w.emit({ t: 'shake', v: 8 }); };

const SK = {
  bite: { cd: 3, when: (w, e, p, d) => d < 96 ? 2.6 : 0,
    start(w, e, p, mv, ph) { mv.n = ph >= 1 ? 2 : 1; w.emit({ t: 'sdBiteTele', x: e.x, y: e.y, ang: mv.ang, arc: C.bite.arc, r: C.bite.len, dur: C.bite.wind }); mv.t = C.bite.wind + 0.4 + (mv.n - 1) * C.bite.again; mv.at = C.bite.wind; return C.bite.wind; },
    tick(w, e, p, mv, el) { if (!mv.n || el < mv.at) return; mv.n--; if (w.k2Fan(e, e.x, e.y, mv.ang, C.bite.arc, C.bite.len, C.bite.k, 'bleed')) w.knockPlayer(e.x, e.y, 70); w.emit({ t: 'sdBite', x: e.x + Math.cos(mv.ang) * 46, y: e.y + Math.sin(mv.ang) * 34, ang: mv.ang }); w.emit({ t: 'shake', v: 3 });
      if (mv.n) { mv.at = el + C.bite.again; mv.ang = k2ang(e, w.player); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; show(w, mv, 'bite', 13); w.emit({ t: 'sdBiteTele', x: e.x, y: e.y, ang: mv.ang, arc: C.bite.arc, r: C.bite.len, dur: C.bite.again }); } } },
  whip: { cd: 5, when: (w, e, p, d) => d < 104 && Math.atan2((p.y - e.y) / 0.62, Math.abs(p.x - e.x)) < 1.2 ? 2.1 : 0,
    start(w, e, p, mv) { const T = C.whip; mv.t = T.wind + T.sweep + T.after; mv.fl = p.x >= e.x ? 1 : -1; mv.ang = lashAt(mv.fl, 0.5); w.emit({ t: 'sdWhipTele', x: e.x, y: e.y, ang: mv.ang, arc: T.to - T.from, r: T.len, dur: T.wind }); return T.wind; }, // 언제나 뒤에서 앞으로 (그림은 몸째 한 장)
    tick(w, e, p, mv, el) { const T = C.whip; if (el < T.wind) return; if (!mv.on) { mv.on = true; w.emit({ t: 'sdWhip', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 4 }); }
      const u = (el - T.wind - T.lag) / T.sweep; if (u < 0 || u > 1.05) return; const a = lashAt(mv.fl, u); if (mv.g === undefined) mv.g = 0; if (mv.g < 7 && u > 0.2 + mv.g * 0.11) { const d = T.len * (0.62 + (mv.g % 2) * 0.3); mv.g++; w.emit({ t: 'sdWake', x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d * GROUND_RY }); } if (!mv.hit && w.k2Seg(e, e.x, e.y, e.x + Math.cos(a) * T.len, e.y + Math.sin(a) * T.len * GROUND_RY, 24, T.k)) { mv.hit = true; w.knockPlayer(e.x, e.y, T.push); } } }, // 물 위를 훑는 꼬리가 지나갈 때 맞는다
  dive: { cd: 9, cd0: 1, when: (w, e, p, d) => d > 90 ? 3 : 1.6, // 파고들기: 몸이 땅속으로 빨려 들고 → 흙 고랑이 쫓아와 → 발밑에서 솟는다 (단계마다 한 번 더)
    start(w, e, p, mv, ph) { mv.t = 14; mv.st = 'sink'; mv.left = C.dive.n[ph]; mv.ph = ph; w.emit({ t: 'sdDig', x: e.x + e.dir * 26, y: e.y, dur: C.dive.wind + C.dive.sink }); return C.dive.wind; },
    tick(w, e, p, mv, el) { const D = C.dive, pl = w.player, go = (s) => { mv.st = s; mv.at = el; }, u = el - (mv.at || 0);
      if (mv.st === 'sink') { if (el < D.wind + D.sink) return; hide(w, e, true); w.emit({ t: 'sdSink', x: e.x, y: e.y }); mv.a = k2ang(e, pl); go('chase'); return; }
      if (mv.st === 'chase') { hide(w, e, true); const da = wrap(k2ang(e, pl) - mv.a); mv.a += Math.max(-D.turn * DT, Math.min(D.turn * DT, da)); const s = D.spd[mv.ph] * DT, nx = e.x + Math.cos(mv.a) * s, ny = e.y + Math.sin(mv.a) * s; if (!w.blocked(nx, ny, 6)) { e.x = nx; e.y = ny; } else mv.a += 3 * DT;
        if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.055; w.emit({ t: 'sdFurrow', x: e.x, y: e.y, a: mv.a }); } if ((mv.cd = (mv.cd || 0) - DT) <= 0 && dist(pl, e.x, e.y) < 12) { mv.cd = 0.5; w.k2Hit(e, (q) => q === pl, D.scrape, e.x, e.y); }
        if (u > D.chase[mv.ph] || (u > 0.5 && dist(pl, e.x, e.y) < 14)) { const q = ahead(w, 0.3), s2 = w.k2Spot(q.x, q.y, 10) || { x: e.x, y: e.y }; mv.tx = s2.x; mv.ty = s2.y; w.emit({ t: 'sdRiseTele', x: mv.tx, y: mv.ty, r: D.r, dur: D.tele }); go('tele'); } return; }
      if (mv.st === 'tele') { hide(w, e, true); if (u < D.tele) return; surface(w, e, mv, mv.tx, mv.ty, D.r, D.k); mv.left--; go('up'); return; }
      if (mv.st === 'up' && u > (mv.left > 0 ? 0.5 : 0.75)) { if (mv.left <= 0) return false; w.emit({ t: 'sdDig', x: e.x + e.dir * 26, y: e.y, dur: 0.6 }); show(w, mv, 'dive', 14); mv.st = 'again'; mv.at = el; }
      if (mv.st === 'again' && u > 0.5 && mv.at !== el) { hide(w, e, true); w.emit({ t: 'sdSink', x: e.x, y: e.y }); mv.a = k2ang(e, pl); go('chase'); } } },
  breath: { cd: 10, cd0: 2.5, when: (w, e, p, d) => d > 60 ? 2 : 0.7, // 물줄기: 입에서 뻗은 굵은 줄기가 나를 천천히 따라 돈다
    start(w, e, p, mv, ph) { const B = C.breath, src = e; mv.t = B.wind + B.t; e.dir = p.x >= e.x ? 1 : -1; const bx = e.x + e.dir * 28; mv.ang = Math.atan2(p.y - e.y, p.x - bx); w.emit({ t: 'sdSuck', id: e.id, dur: B.wind }); w.emit({ t: 'lineTele', x1: bx, y1: e.y, x2: bx + Math.cos(mv.ang) * 240, y2: e.y + Math.sin(mv.ang) * 240, dur: B.wind, color: '#f0c060', w: 12 });
      w.k2Later(e, B.wind, () => { if (src.mv !== mv) return; w.k2Obj({ kind: 'sdBeam', src, id: src.id, a: mv.ang, x: mouth(src).x, y: src.y, L: 40, w: B.w, t: B.t, cd: 0,
        tick(w, o) { if (src.mv !== mv) return false; const pl = w.player, m = mouth(src); o.x = m.x; o.y = src.y; let da = wrap(k2ang(o, pl) - o.a); o.a += Math.max(-B.turn[ph] * DT, Math.min(B.turn[ph] * DT, da)); const base = src.dir > 0 ? 0 : Math.PI, off = wrap(o.a - base); if (Math.abs(off) > 1.1) o.a = base + Math.sign(off) * 1.1;
          o.L = Math.min(o.L + 620 * DT, w.rayLen(o.x, o.y, o.a, B.len)); const c = Math.cos(o.a), s = Math.sin(o.a), u = (pl.x - o.x) * c + (pl.y - o.y) * s, v = Math.abs(-(pl.x - o.x) * s + (pl.y - o.y) * c); if (u > -4 && u < o.L && v < B.w / 2 + 4) { shove(w, c * B.push * DT, s * B.push * DT); if ((o.cd -= DT) <= 0) { o.cd = B.tick; w.k2Hit(src, (q) => q === pl, B.k, o.x, o.y, 'chill'); } }
          if ((o.fx = (o.fx || 0) - DT) <= 0) { o.fx = 0.09; w.emit({ t: 'sdBeamEnd', x: o.x + c * o.L, y: o.y + s * o.L, a: o.a }); } } }); }); return B.wind; } },
  ring: { cd: 14, cd0: 4, when: () => 1.9, // 몸으로 둘러싸기: 등이 바닥을 뚫고 솟아 나를 가두고 돌며 조인다 · 빈 틈으로 빠져나가라 · 끝에 가운데를 으깬다
    start(w, e, p, mv, ph) { const G = C.ring, src = e, q = w.k2Spot(p.x, p.y, 6) || p, dir = w.rng.range(0, 1) < 0.5 ? 1 : -1, P = { x: q.x, y: q.y }, turn = dir * G.spin[ph] * 1.4, hd = (dir > 0 ? -0.5 : G.gap - 0.5) / G.n * Math.PI * 2; mv.t = G.wind + G.t + 0.75;
      let a0 = 0, best = -1; for (let k = 0; k < 12; k++) { const a = w.rng.range(0, 6.28); let s = 0; for (let j = 0; j <= 6; j++) { const b = a + hd + turn * G.t * j / 6, R = G.r0 + (G.r1 - G.r0) * j / 6; if (!w.blocked(P.x + Math.cos(b) * R, P.y + Math.sin(b) * R * GROUND_RY, 8)) s++; } if (s > best) { best = s; a0 = a; } } // 머리가 벽 속으로 가지 않는 쪽
      show(w, mv, 'dive', 9); w.emit({ t: 'sdDig', x: e.x + e.dir * 20, y: e.y, dur: G.wind }); w.emit({ t: 'sdRingTele', x: P.x, y: P.y, r: G.r0, r1: G.r1, dur: G.wind });
      w.k2Later(e, G.wind, () => { if (src.mv !== mv) return; w.emit({ t: 'sdSink', x: src.x, y: src.y }); w.emit({ t: 'shake', v: 5 }); show(w, mv, 'rise', 12); w.k2Obj({ kind: 'sdRing', src, x: P.x, y: P.y, r: G.r0, t: G.t, r1: G.r1, a: a0, dir, cd: 0,
        tick(w, o) { if (src.mv !== mv) return false; const pl = w.player, u = Math.min(1, o.el / G.t); o.r = G.r0 + (G.r1 - G.r0) * Math.max(0, (u - 0.15) / 0.85); o.a = a0 + turn * o.el; o.cd -= DT; const d = dist(pl, o.x, o.y), an = Math.atan2((pl.y - o.y) / GROUND_RY, pl.x - o.x), i = ((an - o.a) / (Math.PI * 2) * G.n % G.n + G.n) % G.n, inGap = i < G.gap - 0.5 || i > G.n - 0.5;
          { const b = o.a + hd, x = o.x + Math.cos(b) * o.r, y = o.y + Math.sin(b) * o.r * GROUND_RY; if (!w.blocked(x, y, 6)) { src.x = x; src.y = y; } src.dir = pl.x >= src.x ? 1 : -1; hide(w, src, false); if (o.el > 0.45 && mv.show === 'rise') show(w, mv, 'ring', 8); } // 머리는 몸의 끝에 붙어 함께 돈다
          if (o.el > 0.25 && !inGap && Math.abs(d - o.r) < G.hr) { const b = k2ang(o, pl), s = d < o.r ? -1 : 1; shove(w, Math.cos(b) * s * 150 * DT, Math.sin(b) * s * 110 * DT); if (o.cd <= 0) { o.cd = 0.6; w.k2Hit(src, (z) => z === pl, G.k, o.x, o.y); } }
          if (o.t <= DT * 1.5 && !o.end) { o.end = true; w.k2Circle(src, o.x, o.y, G.r1 - 4, G.crush); w.emit({ t: 'sdCrush', x: o.x, y: o.y, r: G.r1 }); w.emit({ t: 'shake', v: 8 }); } } }); }); return G.wind; } },
  tail: { cd: 9, cd0: 2, when: (w, e, p, d) => d > 66 ? 2.2 : 0, // 꼬리: 몸이 물 밑으로 나를 돌아가 건너편에서 꼬리만 솟아 · 뒤로 젖혔다가 용 쪽으로 내려치고 · 땅이 갈라지며 산호 가시가 앞으로 달려 나간다
    start(w, e, p, mv, ph) { const T = C.tail, src = e; mv.t = T.wind + T.n[ph] * T.gap;
      for (let i = 0; i < T.n[ph]; i++) w.k2Later(e, T.wind + i * T.gap, () => { if (src.mv !== mv) return; if (i) { show(w, mv, 'tail', 9); mv.showAt -= 2 / 9; } const q = ahead(w, 0.35), sd = Math.abs(src.x - q.x) > 40 ? Math.sign(src.x - q.x) : i % 2 ? -1 : 1, A0 = (sd > 0 ? 0 : Math.PI) + (i % 2 ? -0.38 : 0.38), at = w.k2Spot(q.x - Math.cos(A0) * T.off, q.y - Math.sin(A0) * T.off * GROUND_RY, 6) || { x: q.x - Math.cos(A0) * 40, y: q.y - Math.sin(A0) * 26 }, a = A0, cx = Math.cos(a), cy = Math.sin(a) * GROUND_RY; let far = 0; while (far < T.wave && dist(src, at.x + cx * (T.len + (far + 1) * T.step), at.y + cy * (T.len + (far + 1) * T.step)) >= 34) far++; w.emit({ t: 'sdTailTele', x: at.x, y: at.y, a, len: T.len, n: far, wave: T.wave * T.step, w: T.w, dur: T.up });
        w.k2Obj({ kind: 'sdTail', src, x: at.x, y: at.y, a, len: T.len, up: T.up, t: T.up + T.stay, tick(w, o) { if (src.mv !== mv && !o.done) return false; if (o.done || o.el < T.up) return; o.done = true; let hit = w.k2Seg(src, o.x, o.y, o.x + cx * T.len, o.y + cy * T.len, T.w, T.k); if (hit) w.ccPlayer({ stun: 0.4 }); w.emit({ t: 'sdTailHit', x: o.x, y: o.y, a, len: T.len }); w.emit({ t: 'shake', v: 6 });
          for (let j = 1; j <= T.wave; j++) { const x = o.x + cx * (T.len + j * T.step), y = o.y + cy * (T.len + j * T.step); if (w.wallAt?.(x, y) || dist(src, x, y) < 34) break; w.k2Later(src, j * 0.06, () => { if (!hit && w.k2Circle(src, x, y, 13, T.wk, 'bleed')) hit = true; w.emit({ t: 'sdSpike', x, y, j }); }); } } }); }); return T.wind; }, dur: 0.5 },
  pearl: { cd: 20, cd0: 5, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'sdPearl') ? 0 : 2, // 여의주: 떠다니며 물바늘을 쏟는다 · 내가 다가가 건드리면 깨지고 용이 비틀거린다
    start(w, e, p, mv, ph) { const P = C.pearl, src = e; w.emit({ t: 'sdGather', id: e.id, dur: P.wind });
      w.k2Later(e, P.wind, () => { const A = arena(w), m = mouth(src), a0 = k2ang(p, A), q = w.k2Spot(p.x + Math.cos(a0) * 96, p.y + Math.sin(a0) * 62, 8) || m; w.k2Obj({ kind: 'sdPearl', src, x: m.x, y: src.y, tx: q.x, ty: q.y, t: P.life, cd: 1.3, sp: 0,
        tick(w, o) { const pl = w.player; if (o.el < 0.7) { const u = o.el / 0.7; o.x = m.x + (o.tx - m.x) * u; o.y = src.y + (o.ty - src.y) * u; return; } const b = k2ang(pl, o), d = dist(pl, o.x, o.y); if (d < 90) { const nx = o.x + Math.cos(b) * P.flee * DT, ny = o.y + Math.sin(b) * P.flee * DT; if (!w.blocked(nx, ny, 8)) { o.x = nx; o.y = ny; } }
          if (d < 15) { w.emit({ t: 'sdShatter', x: o.x, y: o.y, id: src.id }); w.emit({ t: 'shake', v: 5 }); if (!src.kGone) { src.takeK = 1; w.k2Start(src, pl, 'drg', 'dazed'); } return false; }
          if ((o.cd -= DT) <= 0) { o.cd = P.every; const n = P.shots[ph]; o.sp += 0.23; for (let i = 0; i < n; i++) w.k2Shot(src, o.x, o.y - 10, o.sp + (i / n) * Math.PI * 2, P.spd, { k: P.k, life: 2.1, rad: 4, hand: 'sdNeedle' }); w.emit({ t: 'sdPulse', x: o.x, y: o.y }); } } }); }); return P.wind; }, dur: 0.5 },
  mist: { cd: 22, cd0: 3, ph: 1, when: () => 2.6, // 안개: 용이 가라앉고 짙은 안개 속에 눈 세 쌍 · 푸른 눈만 진짜로 달려든다
    start(w, e, p, mv) { mv.t = 16; mv.st = 'sink'; const M = C.mist; w.k2Obj({ kind: 'sdMist', src: e, x: e.x, y: e.y, t: M.wind + M.sink + M.rounds * (M.look + M.gap) + 1.1 }); w.emit({ t: 'sdMistOut', id: e.id, dur: M.wind + M.sink }); mv.left = M.rounds; return M.wind; },
    tick(w, e, p, mv, el) { const M = C.mist, pl = w.player, u = el - (mv.at || 0);
      if (mv.st === 'sink') { if (el < M.wind + M.sink) return; mv.st = 'wait'; mv.at = el; hide(w, e, true); return; }
      if (mv.st === 'up') return u > 0.7 ? false : undefined; hide(w, e, true);
      if (mv.st === 'wait' && u > M.gap) { if (mv.left-- <= 0) { const q = w.k2Spot(pl.x + (pl.x < arena(w).x ? 84 : -84), pl.y, 10) || e; mv.st = 'last'; mv.at = el; mv.tx = q.x; mv.ty = q.y; w.emit({ t: 'sdRiseTele', x: q.x, y: q.y, r: 34, dur: 0.6 }); return; }
        const a0 = w.rng.range(0, 6.28), real = Math.floor(w.rng.range(0, 3)) % 3; mv.eyes = [0, 1, 2].map((i) => { const a = a0 + i * 2.094; return { x: pl.x + Math.cos(a) * M.d, y: pl.y + Math.sin(a) * M.d * GROUND_RY * 1.15, real: i === real }; }); for (const o of mv.eyes) w.emit({ t: 'sdEyes', x: o.x, y: o.y, real: o.real, dir: pl.x >= o.x ? 1 : -1, dur: M.look }); mv.st = 'look'; mv.at = el; return; }
      if (mv.st === 'look' && u > M.look) { for (const o of mv.eyes) { const a = k2ang(o, pl), L = M.d * 1.5; if (o.real) { if (w.k2Seg(e, o.x, o.y, o.x + Math.cos(a) * L, o.y + Math.sin(a) * L, M.w, M.k, 'bleed')) w.knockPlayer(o.x, o.y, 120); e.x = o.x; e.y = o.y; if (w.blocked(e.x, e.y, 6)) { const q = w.k2Spot(pl.x, pl.y, 8); if (q) { e.x = q.x; e.y = q.y; } } w.emit({ t: 'shake', v: 5 }); } w.emit({ t: 'sdLunge', x: o.x, y: o.y, a, L, real: o.real }); } mv.st = 'wait'; mv.at = el; return; }
      if (mv.st === 'last' && u > 0.6) { surface(w, e, mv, mv.tx, mv.ty, 34, 1.2); mv.st = 'up'; mv.at = el; } } },
  scales: { cd: 9, cd0: 2, when: () => 1.6, // 비늘 나선: 도는 팔 사이로 걷는다 · 중간에 도는 쪽이 뒤집힌다
    start(w, e, p, mv, ph) { mv.t = C.scales.wind + C.scales.t; mv.cd = 0; mv.sp = w.rng.range(0, 6.28); mv.n = C.scales.arms[ph]; w.emit({ t: 'sdBristle', id: e.id, dur: C.scales.wind }); return C.scales.wind; },
    tick(w, e, p, mv, el) { const S = C.scales; if (e.windT > 0) return; const flip = el - S.wind > S.t * 0.52 ? -1 : 1; mv.sp += S.spin * flip * DT; if ((mv.cd -= DT) > 0) return; mv.cd = S.every; for (let i = 0; i < mv.n; i++) SCALE(w, e, e.x, e.y - 14, mv.sp + (i / mv.n) * Math.PI * 2, S.spd, S.k); w.emit({ t: 'sdScaleOut', x: e.x, y: e.y - 14 }); } },
  roar: { cd: 12, cd0: 3, when: (w, e, p, d) => d < 80 ? 2 : 1.4, // 포효: 가까우면 굳고 밀려난다 · 천장의 산호가 떨어져 박힌다
    start(w, e, p, mv, ph) { const O = C.roar, src = e; w.emit({ t: 'sdRoarTele', x: e.x, y: e.y, r: O.r, dur: O.wind });
      w.k2Later(e, O.wind, () => { if (w.k2Circle(src, src.x, src.y, O.r, O.k)) { w.knockPlayer(src.x, src.y, O.push); w.ccPlayer({ stun: O.stun }); } w.emit({ t: 'sdRoar', id: src.id, x: src.x, y: src.y }); w.emit({ t: 'shake', v: 9 });
        for (let i = 0; i < O.n[ph]; i++) w.k2Later(src, 0.15 + i * 0.12, () => { const a = w.rng.range(0, 6.28), d = i % 4 === 0 ? 0 : w.rng.range(24, 125), c = ahead(w, 0.4), q = w.k2Spot(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * GROUND_RY, 6); if (!q) return; w.emit({ t: 'sdCoralTele', x: q.x, y: q.y, r: O.rr, dur: O.tele }); w.k2Later(src, O.tele, () => { w.k2Circle(src, q.x, q.y, O.rr, O.rk, 'bleed'); w.emit({ t: 'sdCoral', x: q.x, y: q.y }); }); }); }); return O.wind; }, dur: 0.6 },
  bolts: { cd: 13, cd0: 4, when: () => 1.6, // 뿔 벼락: 벼락 줄이 방을 가로질러 걸어온다 · 줄마다 어긋나 있으니 사이로 비껴 선다
    start(w, e, p, mv, ph) { const B = C.bolts, src = e, A = arena(w), dir = p.x > e.x ? 1 : -1; w.emit({ t: 'sdHorn', id: e.id, dur: B.wind + 0.6 }); const go = (dir2, wait) => { const n = Math.ceil(A.rx * 2 / B.step), oy = w.rng.range(0, B.gapY);
        for (let i = 0; i <= n; i++) { const x = A.x - dir2 * A.rx + dir2 * i * B.step; w.k2Later(e, B.wind + wait + i * B.every, () => { for (let y = A.y - A.ry + ((oy + (i % 2) * B.gapY / 2) % B.gapY); y < A.y + A.ry; y += B.gapY) { if (w.wallAt?.(x, y)) continue; w.emit({ t: 'sdBoltTele', x, y, r: B.r, dur: B.tele }); w.k2Later(src, B.tele, () => { w.k2Circle(src, x, y, B.r, B.k, 'shock'); w.emit({ t: 'sdBolt', x, y, r: B.r, near: Math.abs(x - w.player.x) < 60 }); }); } }); } };
      go(dir, 0); if (ph >= 2) go(-dir, 1.5); return B.wind; }, dur: 0.7 },
  balls: { cd: 7, cd0: 1, when: (w, e, p, d) => d > 70 ? 2.2 : 0.8, // 튀는 물덩이: 떨어진 자리에서 두 번 더 튀어 온다
    start(w, e, p, mv, ph) { const B = C.balls, src = e, n = B.n[ph]; mv.t = B.wind + n * B.every + 0.3; for (let i = 0; i < n; i++) w.k2Later(e, B.wind + i * B.every, () => { if (src.mv !== mv) return; const m = mouth(src), q = ahead(w, 0.45), s = (i % 3 - 1) * 24, a = k2ang(m, q); if (i) show(w, mv, 'balls', 12); w.emit({ t: 'sdSpit', x: m.x, y: m.y, a });
        w.k2Obj({ kind: 'sdBall', src, sx: m.x, sy: src.y, x: m.x, y: src.y, z: 24, tx: q.x - Math.sin(a) * s, ty: q.y + Math.cos(a) * s, a, h: 46, z0: 24, j: 0, u: 0, t: 6,
          tick(w, o) { const D = o.j ? 0.45 : B.fly; o.u += DT / D; const u = Math.min(1, o.u); o.x = o.sx + (o.tx - o.sx) * u; o.y = o.sy + (o.ty - o.sy) * u; o.z = o.z0 * (1 - u) + Math.sin(u * Math.PI) * o.h; if (u < 1) return; w.k2Circle(src, o.x, o.y, B.r, B.k, 'chill'); w.emit({ t: 'sdSplat', x: o.x, y: o.y, r: B.r, j: o.j }); if (++o.j >= B.hops || w.wallAt?.(o.x + Math.cos(o.a) * B.hop, o.y + Math.sin(o.a) * B.hop * 0.8)) { if (ph >= 2) for (let k = 0; k < 6; k++) w.k2Shot(src, o.x, o.y - 6, k * 1.047, 100, { k: 0.45, life: 1.1, rad: 4, hand: 'sdNeedle' }); return false; }
            o.sx = o.x; o.sy = o.y; o.tx = o.x + Math.cos(o.a) * B.hop; o.ty = o.y + Math.sin(o.a) * B.hop * 0.8; o.u = 0; o.z0 = 0; o.h = 26; w.emit({ t: 'sdBallTele', x: o.tx, y: o.ty, r: B.r, dur: 0.45 }); } }); w.emit({ t: 'sdBallTele', x: q.x - Math.sin(a) * s, y: q.y + Math.cos(a) * s, r: B.r, dur: B.fly }); }); return B.wind; } },
  coil: { cd: 18, cd0: 7, when: (w, e, p, d) => d < 90 ? 2.2 : 1, // 똬리: 단단히 감아 버틴다(받는 피해 ↓) → 비늘이 사방으로 터진다 · 그동안 많이 때리면 풀리며 비틀거린다
    start(w, e, p, mv, ph) { const O = C.coil; mv.t = O.wind + O.t + 0.55; mv.hp0 = e.hp; mv.ph = ph; w.emit({ t: 'sdCoil', id: e.id, dur: O.wind + O.t }); w.emit({ t: 'sdCoilTele', x: e.x, y: e.y, r: O.r, dur: O.wind + O.t }); return O.wind; },
    tick(w, e, p, mv, el) { const O = C.coil; if (mv.done) return; if (el < O.wind + O.t) { e.takeK = O.take; if (mv.hp0 - e.hp > e.maxHp * O.brk) { e.takeK = 1; w.emit({ t: 'sdUncoil', x: e.x, y: e.y }); w.k2Start(e, p, 'drg', 'dazed'); return true; } return; }
      mv.done = true; e.takeK = 1; if (w.k2Circle(e, e.x, e.y, O.r, O.k, 'bleed')) w.knockPlayer(e.x, e.y, 190); const n = O.shots[mv.ph]; for (let i = 0; i < n; i++) SCALE(w, e, e.x, e.y - 12, (i / n) * Math.PI * 2, 120 + (i % 2) * 55, 0.55); w.emit({ t: 'sdCoilBoom', x: e.x, y: e.y, r: O.r }); w.emit({ t: 'shake', v: 8 }); } },
  sky: { cd: 28, cd0: 1.5, ph: 2, when: () => 3.4, // 승천: 하늘로 빠져나가 온몸으로 방을 가로지르고 → 머리부터 내리꽂힌다
    start(w, e, p, mv) { mv.t = 18; mv.st = 'up'; mv.i = 0; return C.sky.wind; },
    tick(w, e, p, mv, el) { const S = C.sky, pl = w.player, u = el - (mv.at || 0), A = arena(w), go = (s) => { mv.st = s; mv.at = el; };
      if (mv.st === 'up') { if (e.windT <= 0 && !mv.fx) { mv.fx = 1; w.emit({ t: 'sdAscend', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 6 }); } if (el < S.wind + S.up) return; hide(w, e, true); go('lane'); return; }
      if (mv.st === 'down') return u > 0.75 ? false : undefined; hide(w, e, true);
      if (mv.st === 'lane' && u > (mv.i ? 0.62 : 0.4)) { if (mv.i >= S.lanes) { const q = ahead(w, 0.4), s = w.k2Spot(q.x, q.y, 10) || q; mv.tx = s.x; mv.ty = s.y; w.emit({ t: 'sdPlungeTele', x: s.x, y: s.y, r: S.landR, dur: 1.0 }); go('fall'); return; }
        const dir = mv.i % 2 ? -1 : 1, y = Math.max(A.y - A.ry * 0.75, Math.min(A.y + A.ry * 0.75, ahead(w, 0.3).y)); mv.i++; w.emit({ t: 'sdLaneTele', cx: A.x, rx: A.rx + 20, y, dir, w: S.w, dur: S.tele }); go('lane');
        w.k2Later(e, S.tele, () => w.k2Obj({ kind: 'sdFly', src: e, x: A.x - dir * (A.rx + 150), y, dir, t: (A.rx * 2 + 300) / S.spd, hit: false, tick(w, o) { o.x += dir * S.spd * DT; const q = w.player; if ((o.fx = (o.fx || 0) - DT) <= 0) { o.fx = 0.05; w.emit({ t: 'sdGust', x: o.x - dir * 60, y: o.y, dir }); } if (!o.hit && Math.abs(q.x - o.x) < S.half && Math.abs(q.y - o.y) < S.w / 2) { o.hit = true; w.k2Hit(e, (z) => z === q, S.k, o.x, o.y); w.knockPlayer(q.x - dir * 10, q.y, 170, { ang: Math.atan2(q.y >= o.y ? 0.7 : -0.7, dir) }); w.emit({ t: 'shake', v: 6 }); } } })); return; }
      if (mv.st === 'fall' && u > 1.0) { surface(w, e, mv, mv.tx, mv.ty, S.landR, S.landK); w.emit({ t: 'sdPlunge', x: e.x, y: e.y, r: S.landR }); for (let i = 0; i < 18; i++) SCALE(w, e, e.x, e.y - 10, (i / 18) * Math.PI * 2, 120, 0.5); go('down'); } } },
  heads: { cd: 11, cd0: 3, when: (w, e, p, d) => d > 50 ? 1.8 : 1, // 물 용머리: 내 둘레에서 솟아 저마다 한입씩 달려든다
    start(w, e, p, mv, ph) { const H = C.heads, src = e; for (let s = 0; s < H.sets; s++) w.k2Later(e, H.wind + s * 0.5, () => { const n = H.n[ph] - s; w.emit({ t: 'sdCallHeads', id: src.id }); for (let i = 0; i < n; i++) w.k2Later(src, i * 0.22 + s * 0.4, () => { const pl = ahead(w, 0.4), dir = (i + s) % 2 ? -1 : 1, q = w.k2Spot(pl.x - dir * H.d, pl.y + (i > 1 ? (i % 2 ? 20 : -20) : 0), 6); if (!q) return; w.emit({ t: 'sdHeadTele', x: q.x, y: q.y, dir, r: H.reach, dur: H.up }); w.k2Obj({ kind: 'sdHead', src, x: q.x, y: q.y, dir, up: H.up, t: H.up + 0.5, tick(w, o) { if (o.done || o.el < H.up) return; o.done = true; w.k2Fan(src, o.x, o.y, dir > 0 ? 0 : Math.PI, 1.3, H.reach + 8, H.k, 'chill'); w.emit({ t: 'sdHeadBite', x: o.x + dir * 40, y: o.y, dir }); } }); }); }); return H.wind; }, dur: 0.6 },
  current: { cd: 17, cd0: 6, when: () => 1.3, // 물살: 띠마다 흐르는 쪽이 다르다 · 성게가 물살을 타고 굴러온다
    start(w, e, p, mv, ph) { const U = C.current, src = e, A = arena(w), s0 = w.rng.range(0, 1) < 0.5 ? 1 : -1; mv.t = U.wind + 2; w.emit({ t: 'sdCurTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, band: U.band, s0, dur: U.wind });
      w.k2Later(e, U.wind, () => w.k2Obj({ kind: 'sdCurrent', src, x: A.x, y: A.y, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, band: U.band, s0, t: U.t, L: [], cd: 0, h: 0,
        tick(w, o) { const pl = w.player, k = Math.min(1, o.el / 0.4, o.t / 0.4), row = Math.floor((pl.y - (o.cy - o.ry)) / U.band), dir = (row % 2 ? -1 : 1) * s0; if (Math.abs(pl.y - o.cy) < o.ry) shove(w, dir * U.push * k * DT, 0); o.h -= DT;
          if ((o.cd -= DT) <= 0 && o.t > 1) { o.cd = U.every / (1 + ph * 0.25); const n = Math.ceil(o.ry * 2 / U.band); for (let i = 0; i < n; i++) if ((i + (o.nn || 0)) % 2 === 0 || ph >= 2) { const d2 = (i % 2 ? -1 : 1) * s0; o.L.push({ x: o.cx - d2 * o.rx + d2 * w.rng.range(0, 30), y: o.cy - o.ry + (i + 0.5) * U.band, d: d2 }); } o.nn = (o.nn || 0) + 1; }
          for (const q of o.L) { q.x += q.d * U.spd * DT; if (o.h <= 0 && dist(pl, q.x, q.y) < U.r + 5) { o.h = 0.5; w.k2Hit(src, (z) => z === pl, U.k, q.x, q.y, 'bleed'); q.gone = true; w.emit({ t: 'sdUrchin', x: q.x, y: q.y }); } } o.L = o.L.filter((q) => !q.gone && Math.abs(q.x - o.cx) < o.rx + 20); } })); return U.wind; } },
};
const EXTRA = { dazed: { start(w, e, p, mv) { mv.t = C.pearl.daze; e.takeK = 1.4; hide(w, e, false); w.emit({ t: 'sdDazed', id: e.id, dur: C.pearl.daze }); return 0; } } };

export const DRG_KIT = { gap: [0.4, 0.75], melee: { r: 60, t: 1.8, use: ['whip', 'roar', 'coil', 'bite'] }, skills: SK, extra: EXTRA };
const kit = makeKit('drg', DRG_KIT);
export const SeaDragonMethods = {
  ...kit,
  drgTimers(e) { const S = kit.drgTimers.call(this, e); if (e.kGone && !['dive', 'mist', 'sky'].includes(e.mv?.k)) { e.kGone = false; e.invulnT = 0; } if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return S; }, // 끊겨도 숨은 채 · 단단한 채 남지 않게
};

// 65층 수호자 공장관리자 (shardQueen.ownKit = 'factory' · b_factoryBoss · 2026-12-22 사용자 · 아이디는 예전 깨진 거울의 여왕 그대로)
// 공장을 부리는 자: 렌치 주먹 · 연타 · 로켓 주먹 · 둘레 방전 · 레이저 줄 · 가시 바닥 줄무늬 · 도는 레이저 · 드론 셋 · 기름+불꽃
//   · 번갈아 전기 바닥 · 압착기 · 미사일 비 · 자석 기둥 · 셔터로 방 나누기 · 과부하(3단계)
// 그림 · 이펙트는 render/factoryfx.js ('fm…' 사건 · k2Objs 의 fm 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE, T_FLOOR, T_WALL } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const FM = {
  punch: { wind: 0.4, arc: 1.3, len: 56, k: 1.3, push: 100 },
  combo: { wind: 0.3, n: 3, gap: 0.24, step: 16, arc: 1.1, len: 50, k: 0.7 },
  rocket: { wind: 0.45, spd: 380, len: 240, back: 260, r: 11, k: 1.1 },
  zap: { wind: 0.6, r: 88, k: 1.2 },
  lasers: { wind: 0.65, n: [2, 3, 3], on: 0.45, w: 19, k: 1.1, sets: [1, 1, 2] },
  spikes: { wind: 0.75, up: 0.5, stripe: 2, k: 0.9 },
  spin: { wind: 0.7, t: 3.0, arms: [2, 3, 3], len: 230, w: 8, turn: 0.85, tick: 0.3, k: 0.5 },
  drones: { wind: 0.5, n: [3, 3, 4], t: 6.5, r: 92, every: 1.4, spd: 170, k: 0.45 },
  oil: { wind: 0.5, n: [3, 4, 5], r: 36, ign: 1.1, burn: 3.2, tick: 0.4, k: 0.4, slow: 0.6 },
  grid: { wind: 0.7, on: 0.6, cell: 3, rounds: [2, 3, 3], k: 1.0 },
  press: { n: [3, 4, 5], gap: 0.45, tele: 0.7, r: 24, k: 1.5, stun: 0.2 },
  missiles: { wind: 0.6, n: [6, 8, 10], gap: 0.16, tele: 0.55, r: 36, k: 0.9 },
  magnet: { wind: 0.5, t: 3.0, pull: 30, // 걸음(약 82)의 셋에 하나쯤 — 느려지지만 걸어서 빠져나온다 (2026-12-24 사용자: 움직임을 너무 막는다)
     reach: 240, every: 0.8, r: 58, k: 0.6 },
  shutter: { wind: 1.0, t: 4.5, gap: 5, wall: 5 }, // 토막 셔터: 다섯 칸 철판 · 다섯 칸 문이 번갈아
  overload: { wind: 1.0, t: 6, every: 0.32, tele: 0.48, r: 32, k: 0.8, endR: 120, endK: 1.4, takeK: 1.3 },
};
const C = FM;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const arena = (w) => { const c = w.climb?.center || w.map.climb?.center || { x: w.tw * TILE / 2, y: w.th * TILE / 2 }; return { x: c.x, y: c.y, rx: 15 * TILE, ry: 9 * TILE }; };
const hand = (e) => ({ x: e.x + e.dir * 16, y: e.y - 14 });
const onSeg = (pl, x1, y1, x2, y2, hw) => { const vx = x2 - x1, vy = y2 - y1, l2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((pl.x - x1) * vx + (pl.y - y1) * vy) / l2)); return Math.hypot(pl.x - x1 - vx * u, pl.y - y1 - vy * u) < hw + (pl.r || 5); };

const SK = {
  punch: { cd: 3, when: (w, e, p, d) => d < 70 ? 2.6 : 0,
    start(w, e, p, mv) { w.emit({ t: 'fmWindup', id: e.id, dur: C.punch.wind }); return C.punch.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; if (w.k2Fan(e, e.x, e.y, mv.ang, C.punch.arc, C.punch.len, C.punch.k)) w.knockPlayer(e.x, e.y, C.punch.push);
      w.emit({ t: 'fmSwing', x: e.x, y: e.y - 10, ang: mv.ang, r: C.punch.len, big: true }); w.emit({ t: 'shake', v: 3 }); } },
  combo: { cd: 5, when: (w, e, p, d) => d < 90 ? 2 : 0,
    start(w, e, p, mv) { mv.i = 0; mv.next = C.combo.wind; mv.t = C.combo.wind + C.combo.n * C.combo.gap + 0.3; return 0; },
    tick(w, e, p, mv, el) { if (mv.i >= C.combo.n || el < mv.next) return; mv.next += C.combo.gap; mv.ang = k2ang(e, p); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; // 한 대마다 한 걸음 파고든다
      w.k2Move(e, e.x + Math.cos(mv.ang) * C.combo.step, e.y + Math.sin(mv.ang) * C.combo.step);
      w.k2Fan(e, e.x, e.y, mv.ang, C.combo.arc, C.combo.len, C.combo.k); w.emit({ t: 'fmSwing', x: e.x, y: e.y - 10, ang: mv.ang + (mv.i % 2 ? 0.4 : -0.4), r: C.combo.len, i: mv.i }); mv.i++; } },
  rocket: { cd: 7, when: (w, e, p, d) => d > 70 ? 2 : 0.4,
    start(w, e, p, mv) { const src = e, h = hand(e), a = w.k2Lead(e, C.rocket.spd, 0.6, h), L = w.rayLen(h.x, h.y, a, C.rocket.len);
      w.emit({ t: 'lineTele', x1: h.x, y1: h.y, x2: h.x + Math.cos(a) * L, y2: h.y + Math.sin(a) * L, dur: C.rocket.wind, color: '#ff6a4a', w: 3 });
      w.k2Later(e, C.rocket.wind, () => { w.emit({ t: 'fmLaunch', x: h.x, y: h.y, a }); // 주먹이 날아갔다 사슬을 감아 돌아온다
        w.k2Obj({ kind: 'fmFist', src, x: h.x, y: h.y, a, L, go: 0, back: false, hitOut: false, hitBack: false,
          tick(w, o) { const pl = w.player; if (!o.back) { o.go += C.rocket.spd * DT; if (o.go >= o.L) { o.back = true; w.emit({ t: 'fmClank', x: o.x, y: o.y }); } o.x = h.x + Math.cos(a) * Math.min(o.go, o.L); o.y = h.y + Math.sin(a) * Math.min(o.go, o.L); }
            else { const b = k2ang(o, { x: src.x, y: src.y - 14 }); o.x += Math.cos(b) * C.rocket.back * DT; o.y += Math.sin(b) * C.rocket.back * DT; o.a = b + Math.PI; if (Math.hypot(o.x - src.x, o.y - src.y + 14) < 14) return false; }
            if (dist(pl, o.x, o.y) < C.rocket.r + (pl.r || 5)) { const key = o.back ? 'hitBack' : 'hitOut'; if (!o[key]) { o[key] = true; w.k2Hit(src, (q) => q === pl, C.rocket.k, o.x, o.y); w.emit({ t: 'fmClank', x: o.x, y: o.y }); } } } }); });
      w.emit({ t: 'fmWindup', id: e.id, dur: C.rocket.wind }); return C.rocket.wind; }, dur: 0.5 },
  zap: { cd: 6, when: (w, e, p, d) => d < C.zap.r ? 2.2 : 0,
    start(w, e) { w.emit({ t: 'fmZapTele', id: e.id, x: e.x, y: e.y, r: C.zap.r, dur: C.zap.wind }); return C.zap.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; w.k2Circle(e, e.x, e.y, C.zap.r, C.zap.k, 'shock'); w.emit({ t: 'fmZap', x: e.x, y: e.y, r: C.zap.r }); w.emit({ t: 'shake', v: 4 }); } },
  lasers: { cd: 10, when: () => 1.5,
    start(w, e, p, mv, ph) { const src = e, A = arena(w), n = C.lasers.n[ph], sets = C.lasers.sets[ph];
      for (let s = 0; s < sets; s++) { const horiz = (s + (w.rng.range(0, 1) < 0.5 ? 0 : 1)) % 2 === 0, lines = [];
        for (let i = 0; i < n; i++) lines.push((horiz ? p.y - A.y : p.x - A.x) * (i ? 0 : 1) + (i ? w.rng.range(-1, 1) * (horiz ? A.ry : A.rx) * 0.8 : 0)); // 첫 줄은 내 자리
        const at = s * (C.lasers.wind + C.lasers.on + 0.2);
        w.k2Later(e, at, () => w.emit({ t: 'fmLaserTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, lines, w: C.lasers.w, dur: C.lasers.wind }));
        w.k2Later(e, at + C.lasers.wind, () => w.k2Obj({ kind: 'fmLaser', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, lines, t: C.lasers.on, hit: false,
          tick(w, o) { if (o.hit) return; const pl = w.player; for (const l of o.lines) if (Math.abs(o.horiz ? pl.y - (o.cy + l) : pl.x - (o.cx + l)) < C.lasers.w / 2 + (pl.r || 5) * 0.6) { o.hit = true; w.k2Hit(src, (q) => q === pl, C.lasers.k, pl.x, pl.y, 'burn'); break; } } })); }
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.5; }, dur: 0.4 },
  spikes: { cd: 11, when: () => 1.4,
    start(w, e, p, mv, ph) { const src = e, A = arena(w), horiz = w.rng.range(0, 1) < 0.5, S = C.spikes, st = S.stripe * TILE; // 줄무늬 바닥: 짝수 줄 → 홀수 줄 차례로 가시가 솟는다
      const odd = Math.floor(((horiz ? p.y : p.x) - (horiz ? A.y - A.ry : A.x - A.rx)) / st) % 2; // 내가 선 줄부터
      for (let r = 0; r < (ph >= 1 ? 3 : 2); r++) { const par = (odd + r) % 2, at = r * (S.wind + S.up);
        w.k2Later(e, at, () => w.emit({ t: 'fmSpikeTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, st, par, dur: S.wind }));
        w.k2Later(e, at + S.wind, () => w.k2Obj({ kind: 'fmSpikes', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, st, par, t: S.up, hit: false,
          tick(w, o) { if (o.hit) return; const pl = w.player, v = (o.horiz ? pl.y - (o.cy - o.ry) : pl.x - (o.cx - o.rx)); if (v >= 0 && Math.floor(v / o.st) % 2 === o.par) { o.hit = true; w.k2Hit(src, (q) => q === pl, S.k, pl.x, pl.y, 'bleed'); } } })); }
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.5; }, dur: 0.4 },
  spin: { cd: 13, cd0: 5, when: (w, e, p, d) => d < 200 ? 1.4 : 0.5,
    start(w, e, p, mv, ph) { mv.arms = C.spin.arms[ph]; mv.a0 = k2ang(e, p) + Math.PI / mv.arms; mv.cd = 0; mv.t = C.spin.wind + C.spin.t; mv.dir = w.rng.range(0, 1) < 0.5 ? 1 : -1;
      for (let i = 0; i < mv.arms; i++) { const a = mv.a0 + (i / mv.arms) * 6.28; w.emit({ t: 'lineTele', x1: e.x, y1: e.y - 12, x2: e.x + Math.cos(a) * 120, y2: e.y - 12 + Math.sin(a) * 120, dur: C.spin.wind, color: '#ff4a4a', w: 2 }); }
      w.emit({ t: 'fmSpinUp', id: e.id, dur: C.spin.wind }); return C.spin.wind; },
    tick(w, e, p, mv, el) { if (e.windT > 0) return; const pl = w.player, t = el - C.spin.wind, beams = []; let on = false; // 몸에서 레이저 여러 줄이 뻗어 천천히 돈다
      for (let i = 0; i < mv.arms; i++) { const a = mv.a0 + (i / mv.arms) * 6.28 + mv.dir * C.spin.turn * t, L = w.rayLen(e.x, e.y - 12, a, C.spin.len), x2 = e.x + Math.cos(a) * L, y2 = e.y - 12 + Math.sin(a) * L; beams.push([x2, y2]); if (onSeg(pl, e.x, e.y, x2, y2 + 12, C.spin.w / 2)) on = true; }
      mv.beams = beams; e.fmBeams = beams; if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'fmSpin', id: e.id, beams }); }
      if (on && (mv.cd -= DT) <= 0) { mv.cd = C.spin.tick; w.k2Hit(e, (q) => q === pl, C.spin.k, pl.x, pl.y, 'burn'); }
      if (t >= C.spin.t - DT) e.fmBeams = null; } },
  drones: { cd: 15, cd0: 3, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, n = C.drones.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, C.drones.wind + i * 0.15, () => { const a0 = (i / n) * 6.28;
        w.emit({ t: 'fmDroneUp', x: src.x, y: src.y - 20 });
        w.k2Obj({ kind: 'fmDrone', src, x: src.x, y: src.y - 20, a0, t: C.drones.t, cd: 0.8 + i * (C.drones.every / n), seed: i,
          tick(w, o) { const pl = w.player, a = o.a0 + o.el * 0.9, tx = pl.x + Math.cos(a) * C.drones.r, ty = pl.y + Math.sin(a) * C.drones.r * 0.6; // 드론: 나를 둘러 돌며 번갈아 쏜다
            o.x += (tx - o.x) * Math.min(1, DT * 3); o.y += (ty - o.y) * Math.min(1, DT * 3);
            if ((o.cd -= DT) <= 0) { o.cd = C.drones.every; const b = k2ang(o, pl); w.emit({ t: 'fmDroneShot', x: o.x, y: o.y - 12, a: b }); w.k2Shot(src, o.x, o.y, b, C.drones.spd, { k: C.drones.k, life: 1.6, rad: 3, hand: 'fmBolt', status: 'shock' }); } } }); });
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return C.drones.wind; }, dur: 0.6 },
  oil: { cd: 12, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, n = C.oil.n[ph], O = C.oil, h = hand(e);
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + w.rng.range(0, 1), d = i ? w.rng.range(78, 118) : 0, q = w.k2Spot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * GROUND_RY, 6); if (!q) continue; // 웅덩이 사이로 나갈 길이 남는다
       
        w.emit({ t: 'fmOilThrow', x1: h.x, y1: h.y, x2: q.x, y2: q.y, dur: O.wind });
        w.k2Later(e, O.wind, () => w.k2Obj({ kind: 'fmOil', src, x: q.x, y: q.y, r: O.r, t: O.ign + O.burn, cd: 0, lit: false, seed: i,
          tick(w, o) { const pl = w.player, inn = dist(pl, o.x, o.y) < o.r; // 기름: 밟으면 미끄덩 느려지고 · 불꽃이 튀면 불바다
            if (!o.lit && o.el >= O.ign) { o.lit = true; w.emit({ t: 'fmIgnite', x: o.x, y: o.y, r: o.r }); }
            if (inn) { if (!o.lit) pl.oozeT = Math.max(pl.oozeT || 0, 0.2); else if ((o.cd -= DT) <= 0) { o.cd = O.tick; w.k2Hit(src, (q2) => q2 === pl, O.k, pl.x, pl.y, 'burn'); } } } })); }
      w.k2Later(e, O.wind + O.ign - 0.25, () => w.emit({ t: 'fmSpark', x: src.x + src.dir * 16, y: src.y - 14 }));
      w.emit({ t: 'fmWindup', id: e.id, dur: O.wind }); return O.wind; }, dur: 0.5 },
  grid: { cd: 13, cd0: 6, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, A = arena(w), G = C.grid, cs = G.cell * TILE, par0 = (Math.floor((p.x - A.x + A.rx) / cs) + Math.floor((p.y - A.y + A.ry) / cs)) % 2; // 바둑판 전기 바닥: 내가 선 칸부터 번갈아
      for (let r = 0; r < G.rounds[ph]; r++) { const par = (par0 + r) % 2, at = r * (G.wind + G.on);
        w.k2Later(e, at, () => w.emit({ t: 'fmGridTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, cs, par, dur: G.wind }));
        w.k2Later(e, at + G.wind, () => w.k2Obj({ kind: 'fmGrid', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, cs, par, t: G.on, hit: false,
          tick(w, o) { if (o.hit) return; const pl = w.player, gx = Math.floor((pl.x - o.cx + o.rx) / o.cs), gy = Math.floor((pl.y - o.cy + o.ry) / o.cs); if (gx >= 0 && gy >= 0 && (gx + gy) % 2 === o.par) { o.hit = true; w.k2Hit(src, (q) => q === pl, G.k, pl.x, pl.y, 'shock'); } } })); }
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.5; }, dur: 0.4 },
  press: { cd: 10, when: () => 1.4,
    start(w, e, p, mv, ph) { const src = e, P = C.press; // 천장 압착기: 내 자리에 차례로 쿵
      for (let i = 0; i < P.n[ph]; i++) w.k2Later(e, i * P.gap, () => { const pl = w.player, q = w.k2Spot(pl.x + (pl.walkVx || 0) * 0.3, pl.y + (pl.walkVy || 0) * 0.3, 6) || { x: pl.x, y: pl.y };
        w.emit({ t: 'fmPressTele', x: q.x, y: q.y, r: P.r, dur: P.tele });
        w.k2Later(src, P.tele, () => { if (w.k2Circle(src, q.x, q.y, P.r, P.k)) w.player.ccT = Math.max(w.player.ccT || 0, P.stun); w.emit({ t: 'fmPress', x: q.x, y: q.y, r: P.r }); w.emit({ t: 'shake', v: 5 }); }, true); });
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.4; }, dur: 0.4 },
  missiles: { cd: 12, cd0: 4, when: (w, e, p, d) => d > 80 ? 1.8 : 0.8,
    start(w, e, p, mv, ph) { const src = e, M = C.missiles, n = M.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, M.wind + i * M.gap, () => { const pl = w.player, a = w.rng.range(0, 6.28), d = i ? w.rng.range(20, 90) : 0, q = w.k2Spot(pl.x + Math.cos(a) * d, pl.y + Math.sin(a) * d * GROUND_RY, 6) || { x: pl.x, y: pl.y };
        w.emit({ t: 'fmMissileUp', x: src.x - src.dir * 10, y: src.y - 22 }); w.emit({ t: 'fmMissileTele', x: q.x, y: q.y, r: M.r, dur: M.tele, seed: i });
        w.k2Later(src, M.tele, () => { w.k2Circle(src, q.x, q.y, M.r, M.k, 'burn'); w.emit({ t: 'fmBoom', x: q.x, y: q.y, r: M.r }); }, true); });
      w.emit({ t: 'fmWindup', id: e.id, dur: M.wind }); return M.wind; }, dur: 0.6 },
  magnet: { cd: 15, cd0: 7, when: () => 1.1,
    start(w, e, p, mv) { const src = e, A = arena(w), G = C.magnet, a = k2ang(e, p) + Math.PI + w.rng.range(-0.8, 0.8), q = w.k2Spot(A.x + Math.cos(a) * A.rx * 0.6, A.y + Math.sin(a) * A.ry * 0.6, 8) || { x: A.x, y: A.y }; // 자석 기둥: 나를 끌어당기며 맥동마다 방전
      w.emit({ t: 'fmMagnetDrop', x: q.x, y: q.y, dur: G.wind });
      w.k2Later(e, G.wind, () => w.k2Obj({ kind: 'fmMagnet', src, x: q.x, y: q.y, t: G.t, cd: G.every,
        tick(w, o) { const pl = w.player, d = dist(pl, o.x, o.y); if (d < G.reach && d > 14 && !(pl.dashT > 0)) { const b = k2ang(pl, o), st = G.pull * DT; if (!w.blocked(pl.x + Math.cos(b) * st, pl.y + Math.sin(b) * st, pl.r || 5)) { pl.x += Math.cos(b) * st; pl.y += Math.sin(b) * st; } }
          if ((o.cd -= DT) <= 0) { o.cd = G.every; w.k2Circle(src, o.x, o.y, G.r, G.k, 'shock'); w.emit({ t: 'fmMagnetPulse', x: o.x, y: o.y, r: G.r }); } } }));
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return G.wind; }, dur: 0.4 },
  shutter: { cd: 24, cd0: 8, ph: 1, when: () => 1.3,
    start(w, e, p) { const A = arena(w), cx = Math.floor(A.x / TILE), cy = Math.floor(A.y / TILE), list = [], horiz = w.rng.range(0, 1) < 0.5, S = C.shutter, P = S.gap + S.wall, off = w.rng.int(0, P - 1); // 셔터가 토막토막 내려온다 (사이사이 다섯 칸 문 — 길을 막는 게 아니라 돌아가게 한다)
      const n = horiz ? w.tw : w.th; for (let v = 0; v < n; v++) { const i = horiz ? cy * w.tw + v : v * w.tw + cx; if (w.tiles[i] === T_FLOOR && (v + off) % P < S.wall) list.push(i); }
      if (list.length < 6) return false;
      w.emit({ t: 'fmShutterTele', tiles: list, tw: w.tw, dur: C.shutter.wind });
      w.fmShutT = w.t + C.shutter.wind + C.shutter.t; w.k2Later(e, C.shutter.wind, () => { for (const i of list) if (w.tiles[i] === T_FLOOR) w.tiles[i] = T_WALL; w.emit({ t: 'mapChanged' }); w.emit({ t: 'fmShutter', tiles: list, tw: w.tw }); w.emit({ t: 'shake', v: 4 });
        const pl = w.player; for (let k = 0; k < 4 && w.blocked(pl.x, pl.y, pl.r || 5); k++) { pl.x += horiz ? 0 : (pl.x < A.x ? -TILE : TILE); pl.y += horiz ? (pl.y < A.y ? -TILE : TILE) : 0; } // 셔터 밑에 서 있었으면 가까운 쪽으로 밀려난다
        for (const m of w.enemies) if (!m.dead && w.blocked(m.x, m.y, 2)) { m.x += horiz ? 0 : (m.x < A.x ? -TILE : TILE); m.y += horiz ? (m.y < A.y ? -TILE : TILE) : 0; } }, true);
      w.k2Later(e, C.shutter.wind + C.shutter.t, () => { for (const i of list) if (w.tiles[i] === T_WALL) w.tiles[i] = T_FLOOR; w.emit({ t: 'mapChanged' }); w.emit({ t: 'fmShutterUp', tiles: list, tw: w.tw }); }, true);
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.8 }); return 0.6; }, dur: 0.4 },
  overload: { cd: 26, cd0: 2, ph: 2, when: () => 3,
    start(w, e, p, mv) { const O = C.overload; mv.t = O.wind + O.t + 0.6; mv.cd = 0; w.emit({ t: 'fmOverTele', id: e.id, dur: O.wind }); w.emit({ t: 'shake', v: 3 }); return O.wind; },
    tick(w, e, p, mv, el) { const O = C.overload; if (e.windT > 0) return; const t = el - O.wind; e.takeK = O.takeK; e.fmHot = true; // 과부하: 몸이 달아올라 사방에 번개가 떨어진다 · 그동안 더 아프게 맞는다
      if (t < O.t) { if ((mv.cd -= DT) <= 0) { mv.cd = O.every; const pl = w.player, A = arena(w), near = w.rng.range(0, 1) < 0.45, q = w.k2Spot(near ? pl.x + w.rng.range(-30, 30) : A.x + w.rng.range(-1, 1) * A.rx, near ? pl.y + w.rng.range(-20, 20) : A.y + w.rng.range(-1, 1) * A.ry, 6); if (!q) return;
          w.emit({ t: 'fmStrikeTele', x: q.x, y: q.y, r: O.r, dur: O.tele }); w.k2Later(e, O.tele, () => { w.k2Circle(e, q.x, q.y, O.r, O.k, 'shock'); w.emit({ t: 'fmStrike', x: q.x, y: q.y, r: O.r }); }, true); } return; }
      if (!mv.fin) { mv.fin = true; e.takeK = 1; e.fmHot = false; w.k2Circle(e, e.x, e.y, O.endR, O.endK, 'shock'); w.emit({ t: 'fmBlast', x: e.x, y: e.y, r: O.endR }); w.emit({ t: 'shake', v: 9 }); } } },
};

// 움직임을 묶는 기술(셔터 · 자석 · 기름 · 도는 레이저 · 전기 바닥 · 가시 바닥)은 한 번에 하나만: 앞의 것이 남아 있으면 고르지 않는다
const HOLD = ['shutter', 'magnet', 'oil', 'spin', 'grid', 'spikes', 'lasers'], HELD = new Set(['fmMagnet', 'fmOil', 'fmGrid', 'fmSpikes', 'fmLaser']);
for (const k of HOLD) { const f = SK[k].when; SK[k].when = (w, e, p, d, ...a) => (w.fmShutT || 0) > w.t || (w.k2Objs || []).some((o) => HELD.has(o.kind)) ? 0 : f(w, e, p, d, ...a); }
export const FACTORY_KIT = { gap: [0.45, 0.8], melee: { r: 64, t: 1.8, use: ['zap', 'punch', 'combo'] }, skills: SK, extra: {} };
const kit = makeKit('factory', FACTORY_KIT), baseTimers = kit.factoryTimers;
export const FactoryMethods = {
  ...kit,
  factoryTimers(e) { const S = baseTimers.call(this, e); if (e.mv?.k !== 'overload' && e.fmHot) { e.fmHot = false; e.takeK = 1; } if (e.mv?.k !== 'spin') e.fmBeams = null; return S; }, // 끊겨도 달아오른 채 · 레이저가 남지 않게
};

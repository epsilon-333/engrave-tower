// 80층 주인 바다의 왕 (clockKeeper.ownKit = 'sea' · u_seaKing3 · 2026-12-22 사용자: 포세이돈 느낌 · 아이디는 예전 시계탑 뼈 용 그대로)
// 삼지창 찌르기 · 물결째 휘두르기 · 물기둥 타고 내려찍기 · 삼지창 던지기(되돌아온다) · 바닥에서 거대 아귀가 솟아 삼키고 잠긴다 · 날치 떼 · 해일(빈 틈)
//   · 소용돌이 · 상어 셋 · 크라켄 촉수 · 진주조개 · 창비 · 물줄기 행진 · 물의 말 · 전기뱀장어 · 방에 물 채우기(2단계~ · 공기방울 안에서 숨 쉰다) · 유령선(3단계)
// 그림 · 이펙트는 render/seafx.js ('sk…' 사건 · k2Objs 의 sk 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const SEA = {
  thrust: { wind: 0.5, len: 104, w: 24, side: 0.34, k: 1.3, push: 90 },
  sweep: { wind: 0.5, arc: 2.5, len: 84, k: 1.1, push: 170 },
  slam: { wind: 0.75, r: 40, k: 1.6, stun: 0.6, rings: 3, gap: 0.22, step: 26, ringK: 0.6 },
  javelin: { wind: 0.65, spd: 420, len: 300, w: 15, k: 1.4, stay: 0.7, boltR: 46, boltK: 0.9, back: 380, backK: 0.9 },
  maw: { wind: 0.5, lure: 0.7, rise: 0.75, r: 44, k: 2.4, hold: 0.75, spit: 150, n: [1, 1, 3], gap: 0.95 },
  school: { wind: 0.8, rows: [2, 3, 3], w: 34, spd: 260, every: 0.055, t: 1.3, k: 0.35 },
  tide: { wind: 1.1, spd: 135, gapW: [66, 58, 52], w: 22, k: 1.2, push: 190, n: [1, 1, 2], next: 1.5 },
  whirl: { wind: 0.7, t: 3.6, reach: 170, pull: 78, spin: 46, eye: 20, tick: 0.35, k: 0.45, endR: 62, endK: 1.2 },
  sharks: { wind: 0.6, n: [2, 3, 4], spd: 96, turn: 2.4, life: 5, near: 46, jump: 0.55, tele: 0.35, r: 20, k: 1.0 },
  kraken: { wind: 0.9, n: [2, 3, 4], gap: 0.5, up: 0.85, len: 104, w: 24, k: 1.3, stay: 0.5 },
  clams: { wind: 0.5, n: [2, 3, 3], life: 7, every: 1.7, spd: 120, k: 0.55, shots: [3, 3, 5] },
  rain: { wind: 0.7, n: [8, 11, 14], gap: 0.13, tele: 0.75, r: 17, k: 0.8 },
  geyser: { wind: 0.55, lines: [1, 3, 3], spread: 0.55, n: 9, step: 25, gap: 0.09, r: 19, k: 0.9 },
  horses: { wind: 0.95, n: [2, 3, 3], sets: [1, 1, 2], lane: 46, w: 30, spd: 300, k: 1.1, push: 120 },
  eel: { wind: 0.5, n: [1, 2, 3], spd: 170, amp: 1.15, freq: 5.2, life: 2.6, r: 11, k: 0.8 },
  flood: { wind: 1.2, t: 9, air: 4.2, pockets: [0, 3, 2], r: 34, dmg: 0.07 },
  ship: { wind: 1.4, spd: 190, w: 74, k: 1.9, push: 230, wake: 46 },
};
const C = SEA;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const arena = (w) => { const c = w.climb?.center || w.map?.climb?.center || { x: w.tw / 2, y: w.th / 2 }, k = c.x < 200 && w.tw * TILE > 400 ? TILE : 1; return { x: c.x * k, y: c.y * k, rx: 20 * TILE, ry: 12 * TILE }; };
const shove = (w, dx, dy) => { const pl = w.player; if (!w.blocked(pl.x + dx, pl.y, pl.r || 5)) pl.x += dx; if (!w.blocked(pl.x, pl.y + dy, pl.r || 5)) pl.y += dy; };
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const line = (w, x, y, a, L, dur, wd, color = '#7fe0f0') => w.emit({ t: 'lineTele', x1: x, y1: y, x2: x + Math.cos(a) * L, y2: y + Math.sin(a) * L, dur, color, w: wd });
const call = (w, e, dur, col) => w.emit({ t: 'skCall', id: e.id, dur, col });

const SK = {
  thrust: { cd: 3.2, when: (w, e, p, d) => d < 118 ? 2.6 : 0, // 삼지창 찌르기: 끝에서 물줄기 셋이 갈라져 나간다 (단계가 오르면 옆 줄기도 아프다)
    start(w, e, p, mv, ph) { mv.ang = w.k2Lead(e, 500); mv.ph = ph; for (const s of ph >= 1 ? [-1, 0, 1] : [0]) line(w, e.x, e.y, mv.ang + s * C.thrust.side, C.thrust.len, C.thrust.wind, s ? 10 : C.thrust.w); return C.thrust.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; let hit = false;
      for (const s of mv.ph >= 1 ? [0, -1, 1] : [0]) { if (hit) break; const a = mv.ang + s * C.thrust.side; hit = w.k2Seg(e, e.x, e.y, e.x + Math.cos(a) * C.thrust.len, e.y + Math.sin(a) * C.thrust.len, s ? 12 : C.thrust.w, C.thrust.k); }
      if (hit) w.knockPlayer(e.x, e.y, C.thrust.push); w.emit({ t: 'skThrust', id: e.id, x: e.x, y: e.y, ang: mv.ang, len: C.thrust.len, three: mv.ph >= 1, side: C.thrust.side }); w.emit({ t: 'shake', v: 3 }); } },
  sweep: { cd: 4, when: (w, e, p, d) => d < 88 ? 2.4 : 0,
    start(w, e, p, mv) { w.emit({ t: 'skFanTele', x: e.x, y: e.y, ang: mv.ang, arc: C.sweep.arc, r: C.sweep.len, dur: C.sweep.wind }); return C.sweep.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; if (w.k2Fan(e, e.x, e.y, mv.ang, C.sweep.arc, C.sweep.len, C.sweep.k)) w.knockPlayer(e.x, e.y, C.sweep.push);
      w.emit({ t: 'skSweep', x: e.x, y: e.y - 8, ang: mv.ang, arc: C.sweep.arc, r: C.sweep.len }); w.emit({ t: 'shake', v: 4 }); }, dur: 0.5 },
  slam: { cd: 7, when: (w, e, p, d) => d < 110 ? 1.9 : 0.5, // 물기둥을 타고 솟았다 꽂는다 → 물고리가 겹겹이 밖으로
    start(w, e, p, mv, ph) { mv.sx = e.x; mv.sy = e.y; const a = ahead(w, 0.35), q = w.k2Spot(a.x, a.y, 12) || { x: e.x, y: e.y }, D = Math.min(130, Math.hypot(q.x - e.x, q.y - e.y)), an = Math.atan2(q.y - e.y, q.x - e.x); mv.tx = e.x + Math.cos(an) * D; mv.ty = e.y + Math.sin(an) * D; if (w.blocked(mv.tx, mv.ty, e.r)) { mv.tx = e.x; mv.ty = e.y; }
      mv.n = C.slam.rings + (ph >= 2 ? 1 : 0); mv.t = C.slam.wind + 0.7; w.emit({ t: 'skColumn', id: e.id, dur: C.slam.wind }); w.emit({ t: 'skSlamTele', x: mv.tx, y: mv.ty, r: C.slam.r, dur: C.slam.wind }); return C.slam.wind; },
    tick(w, e, p, mv, el) { const W = C.slam.wind; if (el < W) { const u = el / W; e.jumpH = Math.sin(Math.min(1, u * 1.25) * Math.PI / 2) * 46 * (u > 0.86 ? (1 - u) / 0.14 : 1); const v = Math.max(0, Math.min(1, (u - 0.25) / 0.6)); e.x = mv.sx + (mv.tx - mv.sx) * v; e.y = mv.sy + (mv.ty - mv.sy) * v; return; }
      if (mv.done) return; mv.done = true; e.jumpH = 0; const src = e, x = e.x, y = e.y; if (w.k2Circle(e, x, y, C.slam.r, C.slam.k)) w.ccPlayer({ stun: C.slam.stun }); w.emit({ t: 'skSlam', x, y, r: C.slam.r }); w.emit({ t: 'shake', v: 8 });
      for (let i = 1; i <= mv.n; i++) w.k2Later(src, i * C.slam.gap, () => { const r1 = C.slam.r + i * C.slam.step; w.k2Ring(src, x, y, r1 - 14, r1, C.slam.ringK); w.emit({ t: 'skRing', x, y, r: r1, i }); }); } },
  javelin: { cd: 9, cd0: 1.5, when: (w, e, p, d) => d > 80 ? 2.2 : 0.4, // 던진 창이 꽂혀 번개 물기둥을 터뜨리고 → 손으로 되돌아온다 (가는 길 · 오는 길 모두)
    start(w, e, p, mv) { const J = C.javelin, src = e, a = w.k2Lead(e, J.spd); mv.ang = a; const L = w.rayLen(e.x, e.y, a, J.len); if (L < 60) return false; line(w, e.x, e.y, a, L, J.wind, J.w); mv.t = J.wind + L / J.spd + J.stay + L / J.back + 0.15;
      w.k2Later(e, J.wind, () => { const x0 = src.x, y0 = src.y; w.emit({ t: 'skHurl', id: src.id, a });
        w.k2Obj({ kind: 'skSpear', src, x: x0, y: y0, a, L, go: 0, ph: 0, st: 0, t: 6, hitO: false, hitB: false,
          tick(w, o) { const pl = w.player; if (o.ph === 0) { o.go += J.spd * DT; o.x = x0 + Math.cos(a) * Math.min(o.go, L); o.y = y0 + Math.sin(a) * Math.min(o.go, L); if (!o.hitO && dist(pl, o.x, o.y) < J.w) { o.hitO = true; w.k2Hit(src, (q) => q === pl, J.k, o.x, o.y); }
              if (o.go >= L) { o.ph = 1; o.st = J.stay; w.emit({ t: 'skStick', x: o.x, y: o.y, a, r: J.boltR, dur: J.stay }); w.emit({ t: 'shake', v: 4 }); } return; }
            if (o.ph === 1) { if ((o.st -= DT) <= 0) { o.ph = 2; w.k2Circle(src, o.x, o.y, J.boltR, J.boltK, 'shock'); w.emit({ t: 'skStickBoom', x: o.x, y: o.y, r: J.boltR }); w.emit({ t: 'shake', v: 6 }); } return; }
            const b = k2ang(o, src); o.a = b + Math.PI; o.x += Math.cos(b) * J.back * DT; o.y += Math.sin(b) * J.back * DT; if (!o.hitB && dist(pl, o.x, o.y) < J.w) { o.hitB = true; w.k2Hit(src, (q) => q === pl, J.backK, o.x, o.y); }
            if (Math.hypot(o.x - src.x, o.y - src.y) < 14) { w.emit({ t: 'skCatch', id: src.id }); return false; } } }); });
      return J.wind; } },
  maw: { cd: 12, cd0: 3, when: () => 2.0, // 발밑에 검은 물이 번지고 → 노란 미끼등이 떠오르고 → 거대 아귀가 솟아 쾅 다문다 → 뱉고 잠긴다
    start(w, e, p, mv, ph) { const M = C.maw, src = e; call(w, e, 0.9, 'sea');
      for (let i = 0; i < M.n[ph]; i++) w.k2Later(e, 0.35 + i * M.gap, () => { const a = ahead(w, 0.55), q = w.k2Spot(a.x, a.y, 8) || { x: w.player.x, y: w.player.y };
        w.emit({ t: 'skMawTele', x: q.x, y: q.y, r: M.r, dur: M.rise + 0.25 });
        w.k2Obj({ kind: 'skMaw', src, x: q.x, y: q.y, r: M.r, t: M.rise + 0.25 + 1.5, ate: false, bit: false, up: M.rise + 0.25, keep: true,
          tick(w, o) { const pl = w.player, v = o.el - o.up; if (v < 0) { if (o.el > o.up * 0.45) { const d = dist(pl, o.x, o.y); if (d < M.r * 1.5 && d > 6) { const b = k2ang(pl, o); shove(w, Math.cos(b) * 26 * DT, Math.sin(b) * 26 * DT); } } return; } // 솟기 직전 물이 안쪽으로 빨린다
            if (!o.bit) { o.bit = true; w.emit({ t: 'skMawUp', x: o.x, y: o.y, r: M.r }); w.emit({ t: 'shake', v: 10 }); if (dist(pl, o.x, o.y) < M.r + (pl.r || 5) && w.k2Hit(src, (q2) => q2 === pl, M.k * 0.6, o.x, o.y)) { o.ate = true; } }
            if (o.ate && v < M.hold) { pl.x = o.x; pl.y = o.y; pl.ccT = Math.max(pl.ccT || 0, 0.12); pl.eatenAt = w.t; }
            if (o.ate && v >= M.hold && !o.spat) { o.spat = true; w.k2Hit(src, (q2) => q2 === pl, M.k * 0.4, o.x, o.y); const b = k2ang(o, arena(w)); w.knockPlayer(o.x, o.y, M.spit, { ang: b }); w.emit({ t: 'skSpit', x: o.x, y: o.y, a: b }); w.emit({ t: 'shake', v: 5 }); }
            if (v > 1.0 && !o.dove) { o.dove = true; w.emit({ t: 'skMawDown', x: o.x, y: o.y, r: M.r }); } } }); });
      return 0.6; }, dur: 0.6 },
  school: { cd: 9, when: () => 1.4, // 날치 떼: 띠마다 떼 지어 뛰어넘어 간다 (띠 사이는 비어 있다)
    start(w, e, p, mv, ph) { const S = C.school, src = e, A = arena(w), dir = p.x > e.x ? 1 : -1, n = S.rows[ph], ys = [p.y]; for (let i = 1; i < n; i++) ys.push(p.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (S.w + 40));
      w.emit({ t: 'skSchoolTele', cx: A.x, rx: A.rx, ys, w: S.w, dir, dur: S.wind }); call(w, e, S.wind, 'sea');
      w.k2Later(e, S.wind, () => w.k2Obj({ kind: 'skSchool', src, cx: A.x, rx: A.rx, ys, w: S.w, dir, t: S.t + (A.rx * 2) / S.spd, cd: 0, run: S.t, spd: S.spd,
        tick(w, o) { const pl = w.player, head = o.el * S.spd, tail = Math.max(0, (o.el - o.run)) * S.spd, u = o.dir > 0 ? pl.x - (o.cx - o.rx) : o.cx + o.rx - pl.x; if ((o.cd -= DT) > 0) return; if (u > head || u < tail) return;
          if (o.ys.some((y) => Math.abs(pl.y - y) < S.w / 2 + 3)) { o.cd = 0.25; w.k2Hit(src, (q) => q === pl, S.k, pl.x - o.dir * 10, pl.y, 'bleed'); shove(w, o.dir * 5, 0); } } })); return S.wind; }, dur: 0.4 },
  tide: { cd: 14, cd0: 5, when: () => 1.5, // 해일: 벽만 한 파도가 방을 가로지른다 · 갈라진 틈 하나 (3단계는 반대쪽에서 한 번 더)
    start(w, e, p, mv, ph) { const T = C.tide, src = e, A = arena(w), first = w.rng.range(0, 1) < 0.5 ? 1 : -1; call(w, e, T.wind, 'storm'); let gap0 = p.y;
      for (let i = 0; i < T.n[ph]; i++) { const dir = i ? -first : first, gap = Math.max(A.y - A.ry * 0.62, Math.min(A.y + A.ry * 0.62, gap0 + (w.rng.range(0, 1) < 0.5 ? -1 : 1) * w.rng.range(50, 100))); gap0 = gap; const gw = T.gapW[ph];
        w.k2Later(e, i * T.next, () => w.emit({ t: 'skTideTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, dir, gap, gw, dur: T.wind }));
        w.k2Later(e, T.wind + i * T.next, () => { w.emit({ t: 'shake', v: 5 }); w.k2Obj({ kind: 'skTide', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, dir, gap, gw, seed: i * 7, t: (A.rx * 2 + 30) / T.spd, hit: false, keep: false,
          tick(w, o) { const pl = w.player; o.x = o.cx - o.dir * o.rx + o.dir * o.el * T.spd; if (!o.hit && Math.abs(pl.x - o.x) < T.w / 2 + 4 && Math.abs(pl.y - o.gap) > o.gw / 2 - 3 && Math.abs(pl.y - o.cy) < o.ry + 20) { o.hit = true; w.k2Hit(src, (q) => q === pl, T.k, o.x, pl.y, 'chill'); w.knockPlayer(pl.x - o.dir * 10, pl.y, T.push, { ang: o.dir > 0 ? 0 : Math.PI }); w.emit({ t: 'skDouse', x: pl.x, y: pl.y }); } } }); }); }
      return T.wind; }, dur: 0.6 },
  whirl: { cd: 15, cd0: 6, when: () => 1.3, // 소용돌이: 방 가운데가 뚫려 감아 돌며 빨아들이고 → 물기둥으로 터진다
    start(w, e, p, mv) { const W = C.whirl, src = e, mid = { x: (e.x + p.x * 2) / 3, y: (e.y + p.y * 2) / 3 }, q = w.k2Spot(mid.x, mid.y, 12) || { x: p.x, y: p.y }; mv.t = W.wind + W.t;
      w.emit({ t: 'skWhirlTele', x: q.x, y: q.y, r: W.reach * 0.6, dur: W.wind }); const dir = w.rng.range(0, 1) < 0.5 ? 1 : -1;
      w.k2Later(e, W.wind, () => w.k2Obj({ kind: 'skWhirl', src, x: q.x, y: q.y, dir, r: W.reach * 0.6, t: W.t, cd: 0,
        tick(w, o) { const pl = w.player, d = dist(pl, o.x, o.y), k = Math.min(1, o.el / 0.5, o.t / 0.3); if (d < W.reach && d > 5) { const b = k2ang(pl, o), s = k * (1 - d / W.reach * 0.55); shove(w, (Math.cos(b) * W.pull + Math.cos(b + o.dir * 1.57) * -W.spin) * s * DT, (Math.sin(b) * W.pull + Math.sin(b + o.dir * 1.57) * -W.spin) * s * DT); }
          if (d < W.eye + (pl.r || 5) && (o.cd -= DT) <= 0) { o.cd = W.tick; w.k2Hit(src, (q2) => q2 === pl, W.k, o.x, o.y); }
          if (o.t <= DT * 1.5 && !o.end) { o.end = true; if (w.k2Circle(src, o.x, o.y, W.endR, W.endK)) { w.knockPlayer(o.x, o.y, 120); w.player.flyT = 0.4; } w.emit({ t: 'skSpout', x: o.x, y: o.y, r: W.endR }); w.emit({ t: 'shake', v: 8 }); } } })); return W.wind; } },
  sharks: { cd: 13, when: () => 1.5, // 상어: 지느러미가 바닥을 가르며 쫓아와 → 가까워지면 튀어 올라 문다
    start(w, e, p, mv, ph) { const S = C.sharks, src = e, n = S.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, S.wind + i * 0.25, () => { const a0 = k2ang(e, w.player) + (i - (n - 1) / 2) * 0.9, x = src.x + Math.cos(a0) * 26, y = src.y + Math.sin(a0) * 20; w.emit({ t: 'skRipple', x, y, r: 16 });
        w.k2Obj({ kind: 'skShark', src, x, y, a: a0, ph: 0, jt: 0, t: S.life, seed: i, n: ph >= 2 ? 2 : 1,
          tick(w, o) { const pl = w.player; if (o.ph === 0) { const want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-S.turn * DT, Math.min(S.turn * DT, da)); const nx = o.x + Math.cos(o.a) * S.spd * DT, ny = o.y + Math.sin(o.a) * S.spd * DT; if (!w.blocked(nx, ny, 4)) { o.x = nx; o.y = ny; } else o.a += 2 * DT * 3;
              if (dist(pl, o.x, o.y) < S.near) { o.ph = 1; o.jt = 0; o.sx = o.x; o.sy = o.y; const q = ahead(w, 0.4); o.tx = q.x; o.ty = q.y; o.a = Math.atan2(o.ty - o.y, o.tx - o.x); w.emit({ t: 'skBiteTele', x: o.tx, y: o.ty, r: S.r, dur: S.tele + S.jump * 0.6 }); o.t = Math.max(o.t, 1.6); } return; }
            o.jt += DT; const u = (o.jt - S.tele) / S.jump; if (u < 0) return; if (!o.out) { o.out = true; w.emit({ t: 'skRipple', x: o.sx, y: o.sy, r: 20, big: true }); }
            o.u = Math.min(1, u); o.x = o.sx + (o.tx - o.sx) * Math.min(1, u / 0.6); o.y = o.sy + (o.ty - o.sy) * Math.min(1, u / 0.6); if (u >= 0.6 && !o.bit) { o.bit = true; w.k2Circle(src, o.tx, o.ty, S.r, S.k, 'bleed'); w.emit({ t: 'skBite', x: o.tx, y: o.ty }); }
            if (u >= 1) { w.emit({ t: 'skRipple', x: o.x, y: o.y, r: 20, big: true }); if (--o.n > 0 && o.t > 1) { o.ph = 0; o.out = o.bit = false; o.a += 2; o.x += Math.cos(o.a) * 20; o.y += Math.sin(o.a) * 14; return; } return false; } } }); });
      return S.wind; }, dur: 0.5 },
  kraken: { cd: 12, cd0: 4, when: () => 1.6, // 크라켄 촉수: 내 옆에서 솟아 휘청이다 옆으로 내려친다 (내려칠 길이 어둡게 깔린다)
    start(w, e, p, mv, ph) { const K = C.kraken, src = e; call(w, e, K.wind, 'deep');
      for (let i = 0; i < K.n[ph]; i++) w.k2Later(e, 0.45 + i * K.gap, () => { const side = i % 2 ? -1 : 1, q = ahead(w, 0.3), y = q.y + (i > 1 ? (i % 2 ? 26 : -26) : 0), at = w.k2Spot(q.x - side * 56, y, 6) || { x: q.x - side * 40, y }, dir = q.x >= at.x ? 1 : -1;
        w.emit({ t: 'skTentTele', x: at.x, y: at.y, dir, len: K.len, w: K.w, dur: K.up }); w.emit({ t: 'skRipple', x: at.x, y: at.y, r: 20 });
        w.k2Obj({ kind: 'skTent', src, x: at.x, y: at.y, dir, t: K.up + K.stay + 0.35, up: K.up, done: false,
          tick(w, o) { if (o.done || o.el < K.up) return; o.done = true; if (w.k2Seg(src, o.x, o.y, o.x + o.dir * K.len, o.y, K.w, K.k)) w.ccPlayer({ stun: 0.5 }); w.emit({ t: 'skTentHit', x: o.x, y: o.y, dir: o.dir, len: K.len }); w.emit({ t: 'shake', v: 6 }); } }); });
      return K.wind; }, dur: 0.5 },
  clams: { cd: 17, cd0: 5, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'skClam') ? 0 : 1.2, // 진주조개: 바닥에 붙어 입을 벌릴 때마다 진주를 쏜다 · 다가가면 다문다(그동안 안 쏜다)
    start(w, e, p, mv, ph) { const L = C.clams, src = e, n = L.n[ph], h = { x: e.x + e.dir * 16, y: e.y - 20 };
      for (let i = 0; i < n; i++) { const a = k2ang(e, p) + (i - (n - 1) / 2) * 1.5 + (i ? 0.2 : 0), q = w.k2Spot(p.x + Math.cos(a) * 88, p.y + Math.sin(a) * 58, 10); if (!q) continue; w.emit({ t: 'skClamThrow', x1: h.x, y1: h.y, x2: q.x, y2: q.y, dur: L.wind });
        w.k2Later(e, L.wind, () => { w.emit({ t: 'skRipple', x: q.x, y: q.y, r: 18 }); w.k2Obj({ kind: 'skClam', src, x: q.x, y: q.y, t: L.life, cd: 0.7 + i * 0.55, op: 0, seed: i,
          tick(w, o) { const pl = w.player; o.shut = dist(pl, o.x, o.y) < 26; if (o.shut) { o.op = 0; o.cd = Math.max(o.cd, 0.8); return; } o.cd -= DT; if (o.cd < 0.45) o.op = o.cd > 0.22 ? 1 : 2; else o.op = o.cd > L.every - 0.3 ? 3 : o.cd > L.every - 0.5 ? 4 : 0;
            if (o.cd <= 0) { o.cd = L.every; const m = L.shots[ph]; for (let j = 0; j < m; j++) w.k2Shot(src, o.x, o.y - 6, k2ang(o, pl) + (j - (m - 1) / 2) * 0.3, L.spd, { k: L.k, life: 2.2, rad: 5, hand: 'skPearl' }); w.emit({ t: 'skPearlOut', x: o.x, y: o.y - 8 }); } } }); }); }
      return L.wind; }, dur: 0.5 },
  rain: { cd: 11, cd0: 2.5, when: (w, e, p, d) => d > 60 ? 1.7 : 0.9, // 창비: 물로 빚은 삼지창이 하늘에서 줄지어 꽂힌다
    start(w, e, p, mv, ph) { const R = C.rain, src = e, n = R.n[ph]; w.emit({ t: 'skRaise', id: e.id, dur: R.wind });
      for (let i = 0; i < n; i++) w.k2Later(e, R.wind + i * R.gap, () => { const a = w.rng.range(0, 6.28), d = i % 3 === 0 ? 0 : w.rng.range(22, 90), c = ahead(w, 0.35), q = w.k2Spot(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * GROUND_RY, 6); if (!q) return;
        w.emit({ t: 'skRainTele', x: q.x, y: q.y, r: R.r, dur: R.tele }); w.k2Later(src, R.tele, () => { w.k2Circle(src, q.x, q.y, R.r, R.k); w.emit({ t: 'skRainHit', x: q.x, y: q.y, r: R.r }); if (i % 3 === 0) w.emit({ t: 'shake', v: 2 }); }); });
      return R.wind; }, dur: 0.6 },
  geyser: { cd: 7, cd0: 2, when: (w, e, p, d) => d > 50 ? 1.9 : 1, // 자루로 찧은 자리에서 물줄기가 나를 향해 줄지어 솟는다
    start(w, e, p, mv, ph) { const G = C.geyser, src = e, a0 = w.k2Lead(e, 280), n = G.lines[ph]; for (let j = 0; j < n; j++) line(w, e.x, e.y, a0 + (j - (n - 1) / 2) * G.spread, w.rayLen(e.x, e.y, a0 + (j - (n - 1) / 2) * G.spread, G.n * G.step + 14), G.wind, 12); const x0 = e.x, y0 = e.y;
      w.k2Later(e, G.wind, () => { w.emit({ t: 'skRipple', x: x0, y: y0, r: 30, big: true }); w.emit({ t: 'shake', v: 4 }); });
      for (let j = 0; j < n; j++) { const a = a0 + (j - (n - 1) / 2) * G.spread, L = w.rayLen(e.x, e.y, a, G.n * G.step + 14); let hit = false; for (let i = 1; i <= G.n; i++) { if (i * G.step > L) break; const x = x0 + Math.cos(a) * i * G.step, y = y0 + Math.sin(a) * i * G.step; w.k2Later(e, G.wind + i * G.gap, () => { if (!hit && w.k2Circle(src, x, y, G.r, G.k)) { hit = true; w.player.flyT = 0.45; w.ccPlayer({ stun: 0.4 }); } w.emit({ t: 'skGeyser', x, y, r: G.r, i }); }); } }
      return G.wind; }, dur: 0.6 },
  horses: { cd: 11, cd0: 3.5, when: (w, e, p, d) => d > 60 ? 1.8 : 0.8, // 물의 말 떼가 나란히 달려 지나간다 (사이로 비켜서라)
    start(w, e, p, mv, ph) { const H = C.horses, src = e, n = H.n[ph], A = arena(w); call(w, e, H.wind, 'storm');
      for (let s = 0; s < H.sets[ph]; s++) w.k2Later(e, s * 1.1, () => { const pl = w.player, dir = (s % 2 ? -1 : 1) * (pl.x > src.x ? 1 : -1), off = s % 2 ? H.lane / 2 : 0, x0 = pl.x - dir * 190, L = 400, ys = []; for (let i = 0; i < n; i++) ys.push(pl.y + (i - (n - 1) / 2) * H.lane + (n % 2 ? 0 : H.lane / 2) + off);
        for (const y of ys) w.emit({ t: 'skHoofTele', x: x0, y, dir, len: L, w: H.w, dur: H.wind });
        w.k2Later(src, H.wind, () => { for (const [i, y] of ys.entries()) w.k2Obj({ kind: 'skHorse', src, x: x0 - dir * i * 40, y, dir, t: (L + i * 40) / H.spd, seed: i, hit: false,
          tick(w, o) { o.x += o.dir * H.spd * DT; const q = w.player; if ((o.fx = (o.fx || 0) - DT) <= 0) { o.fx = 0.07; w.emit({ t: 'skHoof', x: o.x - o.dir * 16, y: o.y }); } if (!o.hit && Math.abs(q.x - o.x) < 22 && Math.abs(q.y - o.y) < H.w / 2 + 2) { o.hit = true; w.k2Hit(src, (z) => z === q, H.k, o.x, o.y); w.knockPlayer(o.x, o.y, H.push, { ang: o.dir > 0 ? 0 : Math.PI }); } if (o.t <= DT * 1.5) w.emit({ t: 'skBreak', x: o.x, y: o.y }); } }); }); });
      return H.wind; }, dur: 0.5 },
  eel: { cd: 9, when: () => 1.5, // 전기뱀장어: 구불구불 헤엄쳐 온다 · 지나간 물길에 전기가 잠깐 남는다
    start(w, e, p, mv, ph) { const E = C.eel, src = e, n = E.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, E.wind + i * 0.18, () => { const a = k2ang(src, w.player) + (i - (n - 1) / 2) * 0.5, s = i % 2 ? -1 : 1;
        w.emit({ t: 'skZap', x: src.x + Math.cos(a) * 20, y: src.y + Math.sin(a) * 14, r: 14 }); w.k2Obj({ kind: 'skEel', src, x: src.x, y: src.y, a0: a, trail: [], t: E.life, s, cd: 0, seed: i,
          tick(w, o) { const pl = w.player, b = o.a0 + Math.sin(o.el * E.freq) * E.amp * o.s; o.a = b; const nx = o.x + Math.cos(b) * E.spd * DT, ny = o.y + Math.sin(b) * E.spd * DT; if (w.blocked(nx, ny, 3)) { o.a0 += Math.PI * 0.75; } else { o.x = nx; o.y = ny; }
            if ((o.st = (o.st || 0) + 1) % 2 === 0) { o.trail.unshift([o.x, o.y]); if (o.trail.length > 30) o.trail.pop(); } o.cd -= DT; if (o.cd <= 0 && (dist(pl, o.x, o.y) < E.r + 5 || o.trail.some(([x, y], k) => k % 3 === 0 && Math.hypot(pl.x - x, pl.y - y) < E.r - k * 0.15))) { o.cd = 0.6; w.k2Hit(src, (q) => q === pl, E.k, o.x, o.y, 'shock'); w.emit({ t: 'skZap', x: pl.x, y: pl.y - 6, r: 18 }); } } }); });
      w.emit({ t: 'skCharge', id: e.id, dur: E.wind }); return E.wind; }, dur: 0.6 },
  flood: { cd: 34, cd0: 1.5, ph: 1, when: (w) => w.seaFlood ? 0 : 3.2, // 가라앉히기: 방에 물이 찬다 · 공기방울 안에서만 숨을 쉰다 · 방울은 하나씩 터지고 새로 뜬다
    start(w, e, p, mv, ph) { const F = C.flood, src = e, A = arena(w); w.emit({ t: 'skFloodTele', dur: F.wind }); w.emit({ t: 'shake', v: 4 }); mv.t = F.wind + 0.8;
      w.k2Later(e, F.wind, () => { const spots = [], put = () => { for (let k = 0; k < 40; k++) { const a = w.rng.range(0, 6.28), d = Math.sqrt(w.rng.range(0.05, 0.7)), q = w.k2Spot(A.x + Math.cos(a) * d * A.rx, A.y + Math.sin(a) * d * A.ry, 8); if (q && !spots.some((o) => o.t > 0 && Math.hypot(o.x - q.x, o.y - q.y) < 90)) return q; } return { x: A.x, y: A.y }; };
        const add = (i) => { const q = i === 0 ? (w.k2Spot(w.player.x + 60 * (w.player.x < A.x ? 1 : -1), w.player.y, 8) || put()) : put(), o = { x: q.x, y: q.y, r: F.r, t: 3.6 + i * 1.3, el: 0 }; spots.push(o); w.emit({ t: 'skBubbleUp', x: o.x, y: o.y, r: o.r }); }; for (let i = 0; i < F.pockets[ph]; i++) add(i);
        w.k2Obj({ kind: 'skFlood', src, x: A.x, y: A.y, t: F.t, spots, tick(w, o) { w.seaFlood = { t: 0.1, k: Math.min(1, o.el / 0.8, o.t / 0.8), spots, air: F.air, dmg: F.dmg }; for (const s of spots) { s.t -= DT; s.el += DT; if (s.t <= 0 && !s.gone) { s.gone = true; w.emit({ t: 'skBubblePop', x: s.x, y: s.y, r: s.r }); if (o.t > 2) add(0.5); } } if (o.t <= DT * 1.5) w.emit({ t: 'skDrain' }); } }); });
      return F.wind; } },
  ship: { cd: 26, cd0: 2, ph: 2, when: () => 2.8, // 유령선: 가라앉은 배가 떠올라 방을 가로질러 들이받는다 · 지나간 물길에 휩쓸린다
    start(w, e, p, mv) { const S = C.ship, src = e, A = arena(w), dir = p.x > A.x ? -1 : 1, y = Math.max(A.y - A.ry * 0.6, Math.min(A.y + A.ry * 0.6, p.y)); mv.t = S.wind + 1.0; call(w, e, S.wind, 'ghost'); w.emit({ t: 'skShipTele', cx: A.x, rx: A.rx + 60, y, dir, w: S.w, dur: S.wind });
      w.k2Later(e, S.wind, () => { w.emit({ t: 'shake', v: 6 }); w.k2Obj({ kind: 'skShip', src, x: A.x - dir * (A.rx + 90), y, dir, t: (A.rx * 2 + 220) / S.spd, hit: false,
        tick(w, o) { const pl = w.player; o.x += o.dir * S.spd * DT; if ((o.fx = (o.fx || 0) - DT) <= 0) { o.fx = 0.1; w.emit({ t: 'skWake', x: o.x - o.dir * 70, y: o.y, dir: o.dir }); if ((o.sh = (o.sh || 0) + 1) % 4 === 0) w.emit({ t: 'shake', v: 2 }); }
          if (!o.hit && Math.abs(pl.x - o.x) < 84 && Math.abs(pl.y - o.y) < S.w / 2) { o.hit = true; w.k2Hit(src, (q) => q === pl, S.k, o.x, o.y); w.knockPlayer(pl.x - o.dir * 10, pl.y, S.push, { ang: Math.atan2(pl.y >= o.y ? 0.8 : -0.8, o.dir) }); w.emit({ t: 'skDouse', x: pl.x, y: pl.y }); w.emit({ t: 'shake', v: 9 }); }
          if (Math.abs(pl.y - o.y) < S.w / 2 + 26 && (pl.x - o.x) * o.dir < -70 && (pl.x - o.x) * o.dir > -190) shove(w, o.dir * S.wake * DT, Math.sign(o.y - pl.y) * 18 * DT); } }); });
      return S.wind; } },
};

export const SEA_KIT = { gap: [0.4, 0.75], melee: { r: 62, t: 1.8, use: ['sweep', 'slam', 'thrust'] }, skills: SK, extra: {} };
const kit = makeKit('sea', SEA_KIT);
export const SeaMethods = {
  ...kit,
  seaTick(e, p, mv) { const r = kit.seaTick.call(this, e, p, mv); if (!e.mv && e.jumpH) e.jumpH = 0; return r; },
};

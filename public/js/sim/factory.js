// 65층 수호자 공장관리자 (shardQueen.ownKit = 'factory' · 아이디는 예전 깨진 거울의 여왕 그대로)
// 천재: 내가 선 자리를 읽고(fmRead) 거기에 맞는 기계를 켠다 — 기계끼리도 이어진다 (2026-12-24 사용자: 지형지물을 적재적소에)
//   벽 쪽 = 압착기가 벽을 따라 양 끝에서 나에게로 → 빠져나온 쪽에 로켓 주먹 · 가운데 = 가시 바닥 → 비어 있는 줄에 로켓 주먹 / 기름
//   멀리 = 셔터로 길을 좁히고 열린 문에 미사일(1단계는 갈 길에) · 기름 위 = 레이저로 불을 붙인다 · 붙음 = 기름 쪽으로 돌아서서 렌치로 민다
//   드론은 내 뒤(물러날 길)에 자리 잡는다 · 때리면 떨어진다
// 약점: 제 압착기 밑 · 불붙은 기름 위에 저도 서 있으면 크게 비틀거린다 (fmOops) · 과부하 뒤에는 김을 뿜으며 오래 쉰다
// 켜질 기계까지 바닥의 전선 불빛이 달려간다 (fmWire) · 그림은 render/factoryfx.js ('fm…' 사건 · k2Objs 의 fm 물건)
import { DT, GROUND_RY } from './world.js';
import { TILE, T_FLOOR, T_WALL } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const FM = {
  punch: { wind: 0.42, turn: 0.52, arc: 1.3, len: 58, k: 1.3, push: 125, side: 34, run: 210 }, // turn · side: 기름 반대편으로 돌아서서 민다
  combo: { wind: 0.3, n: 3, gap: 0.24, step: 16, arc: 1.1, len: 50, k: 0.7 },
  rocket: { wind: 0.45, spd: 400, len: 250, back: 280, r: 12, k: 1.1 },
  lasers: { wind: 0.62, n: [2, 3, 3], on: 0.45, w: 19, k: 1.1, sets: [1, 1, 2] },
  spikes: { wind: 0.68, up: 0.45, stripe: 3, k: 0.9, rounds: [2, 3, 3] },
  drones: { wind: 0.5, n: [2, 3, 3], t: 7.5, r: 92, every: 1.5, spd: 175, k: 0.45, hp: 2 },
  oil: { wind: 0.5, n: [3, 4, 4], r: 36, keep: 8.5, burn: 3, grace: 0.3, tick: 0.4, k: 0.42, spread: 0.3 },
  press: { n: [5, 6, 7], gap: 0.19, tele: 0.62, step: 46, r: 27, k: 1.5, stun: 0.2 },
  missiles: { wind: 0.55, n: [6, 8, 9], gap: 0.15, tele: 0.58, r: 36, k: 0.9 },
  shutter: { wind: 0.9, t: 5, gap: 5, wall: 5 }, // 토막 셔터: 다섯 칸 철판 · 다섯 칸 문이 번갈아
  overload: { wind: 1.0, t: 6, every: 0.3, tele: 0.46, r: 32, k: 0.8, endR: 120, endK: 1.4, takeK: 1.3 },
  oops: { t: 2.6, every: 11 },
  edge: 48, near: 72, far: 165,
  // 뺀 기술 (다른 보스와 겹친다 · sim/rites.js CUT)
  zap: { wind: 0.6, r: 88, k: 1.2 },
  spin: { wind: 0.7, t: 3.0, arms: [2, 3, 3], len: 230, w: 8, turn: 0.85, tick: 0.3, k: 0.5 },
  grid: { wind: 0.7, on: 0.6, cell: 3, rounds: [2, 3, 3], k: 1.0 },
  magnet: { wind: 0.5, t: 3.0, pull: 30, reach: 240, every: 0.8, r: 58, k: 0.6 },
};
const C = FM;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const arena = (w) => { const c = w.climb?.center || w.map.climb?.center || { x: w.tw * TILE / 2, y: w.th * TILE / 2 }; return { x: Math.round((c.x - 8) / TILE) * TILE, y: Math.round((c.y - 8) / TILE) * TILE, rx: 15 * TILE, ry: 9 * TILE }; }; // 공장 홀 30×18칸 (climbmap shardQueen)
const hand = (e) => ({ x: e.x + e.dir * 16, y: e.y - 14 });
const onSeg = (pl, x1, y1, x2, y2, hw) => { const vx = x2 - x1, vy = y2 - y1, l2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((pl.x - x1) * vx + (pl.y - y1) * vy) / l2)); return Math.hypot(pl.x - x1 - vx * u, pl.y - y1 - vy * u) < hw + (pl.r || 5); };
const oils = (w, lit) => (w.k2Objs || []).filter((o) => o.kind === 'fmOil' && o.t > 0 && o.landed && (lit == null || !!o.lit === lit));
const onOil = (w, p) => oils(w, false).find((o) => dist(p, o.x, o.y) < o.r + 3);
// 가장 가까운 벽 (너무 멀면 null): l r t b
const edge = (w, p) => { const A = arena(w), q = [[p.x - A.x + A.rx, 'l'], [A.x + A.rx - p.x, 'r'], [p.y - A.y + A.ry, 't'], [A.y + A.ry - p.y, 'b']].sort((a, b) => a[0] - b[0])[0]; return q[0] < C.edge ? q[1] : null; };
// 내 자리 읽기
export function fmRead(w, e, p, d) { return onOil(w, p) ? 'oil' : d < C.near ? 'near' : edge(w, p) ? 'wall' : d > C.far ? 'far' : 'mid'; }
const WT = { // 자리 → 기술마다 고를 무게
  punch: { near: 5, oil: 2 }, combo: { near: 3 }, rocket: { mid: 1, far: 1.4, wall: 0.8, oil: 0.6 }, press: { wall: 8, near: 0.3 }, spikes: { mid: 3.4 }, oil: { mid: 2.4, wall: 0.8, near: 0.8 },
  lasers: { oil: 10, mid: 0.8, far: 0.8 }, missiles: { far: 5, oil: 2, wall: 1.2, mid: 0.4 }, drones: { mid: 1.5, far: 1.5, near: 0.6 }, shutter: { far: 6, mid: 0.7 }, overload: { near: 3, mid: 3, far: 3, wall: 3, oil: 3 },
};
const pickW = (k) => (w, e, p, d) => WT[k][fmRead(w, e, p, d)] || 0;
// 뜨거운 것이 닿은 기름은 불이 붙고 · 곁의 기름으로 옮겨붙는다
const light = (w, o) => { if (o.lit) return; o.lit = true; o.litT = w.t; o.t = C.oil.burn; o.max = o.el + o.t; o.cd = C.oil.grace; w.emit({ t: 'fmIgnite', x: o.x, y: o.y, r: o.r }); };
const heat = (w, f) => { for (const o of oils(w, false)) if (f(o)) light(w, o); };
// 제 기계에 당했다: 크게 비틀 (받는 피해 ×1.4)
const oops = (w, e, why) => { if (w.t - (e.fmOopsT ?? -99) < C.oops.every || e.dead || ['woozy', 'overload'].includes(e.mv?.k)) return false; e.fmOopsT = w.t; e.mv = null; e.windT = 0; e.k2Next = null; e.kDaze = C.oops.t; w.k2Start(e, w.player, 'factory', 'woozy'); w.emit({ t: 'fmOops', id: e.id, x: e.x, y: e.y, why }); w.emit({ t: 'shake', v: 6 }); return true; };
// 바닥 전선: 관리자 발밑에서 켜질 기계까지 불빛이 달린다
const wire = (w, e, L, dur) => { for (const [x, y] of L) w.emit({ t: 'fmWire', x1: e.x + e.dir * 6, y1: e.y + 4, x2: x, y2: y, dur }); };

const SK = {
  // 붙음: 곁에 기름이 있으면 그 반대편으로 돌아서서 기름 쪽으로 민다
  punch: { cd: 2.6, when: pickW('punch'),
    start(w, e, p, mv) { const K = C.punch, z = oils(w).map((o) => [Math.hypot(o.x - p.x, o.y - p.y), o]).filter((q) => q[0] > 16 && q[0] < 150).sort((a, b) => a[0] - b[0])[0];
      if (z) { const b = k2ang(p, z[1]), x = p.x - Math.cos(b) * K.side, y = p.y - Math.sin(b) * K.side; if (!w.blocked(x, y, e.r) && !oils(w).some((o) => dist({ x, y }, o.x, o.y) < o.r + 6)) { mv.to = { x, y }; mv.goal = z[1]; } }
      const T = mv.to ? K.turn : K.wind; w.emit({ t: 'fmWindup', id: e.id, dur: T }); mv.turn = true; return T; },
    tick(w, e, p, mv) { const K = C.punch; if (mv.done) return; mv.ang = k2ang(e, p); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      if (e.windT > 0) { if (mv.to) { const d = Math.hypot(mv.to.x - e.x, mv.to.y - e.y), s = Math.min(d, K.run * DT), b = k2ang(e, mv.to); if (d > 2) w.k2Move(e, e.x + Math.cos(b) * s, e.y + Math.sin(b) * s); } return; }
      mv.done = true; if (w.k2Fan(e, e.x, e.y, mv.ang, K.arc, K.len, K.k)) { const z = mv.goal, d = z ? Math.hypot(z.x - p.x, z.y - p.y) : 0; z && d < 170 ? w.knockPlayer(e.x, e.y, Math.max(50, d + 4), { ang: k2ang(p, z) }) : w.knockPlayer(e.x, e.y, K.push); mv.hit = true; } // 곁에 기름이 있으면 딱 그 위로
      w.emit({ t: 'fmSwing', x: e.x, y: e.y - 10, ang: mv.ang, r: K.len, big: true }); w.emit({ t: 'shake', v: 3 }); }, dur: 0.45 },
  combo: { cd: 5, when: pickW('combo'),
    start(w, e, p, mv) { mv.i = 0; mv.next = C.combo.wind; mv.t = C.combo.wind + C.combo.n * C.combo.gap + 0.3; return 0; },
    tick(w, e, p, mv, el) { if (mv.i >= C.combo.n || el < mv.next) return; mv.next += C.combo.gap; mv.ang = k2ang(e, p); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; // 한 대마다 한 걸음 파고든다
      w.k2Move(e, e.x + Math.cos(mv.ang) * C.combo.step, e.y + Math.sin(mv.ang) * C.combo.step);
      w.k2Fan(e, e.x, e.y, mv.ang, C.combo.arc, C.combo.len, C.combo.k); w.emit({ t: 'fmSwing', x: e.x, y: e.y - 10, ang: mv.ang + (mv.i % 2 ? 0.4 : -0.4), r: C.combo.len, i: mv.i }); mv.i++; } },
  // 로켓 주먹: 가시 바닥이 켜져 있으면 다음에 비는 줄로 쏜다
  rocket: { cd: 5.5, when: pickW('rocket'),
    start(w, e, p, mv) { const src = e, F = e.fmFree && w.t < e.fmFree.till ? e.fmFree : null; let q = null;
      if (F) { const A = arena(w), v = F.horiz ? p.y - A.y + A.ry : p.x - A.x + A.rx, r0 = Math.floor(v / F.st), r = (r0 & 1) === F.par ? r0 : (v / F.st) % 1 < 0.5 ? r0 - 1 : r0 + 1, m = (r + 0.5) * F.st; q = F.horiz ? { x: p.x + (p.walkVx || 0) * 0.35, y: A.y - A.ry + m } : { x: A.x - A.rx + m, y: p.y + (p.walkVy || 0) * 0.35 }; }
      if (q) e.dir = q.x >= e.x ? 1 : -1; const h = hand(e), a = q ? k2ang(h, q) : w.k2Lead(e, C.rocket.spd, 0.6, h), L = w.rayLen(h.x, h.y, a, C.rocket.len); mv.ang = a;
      w.emit({ t: 'lineTele', x1: h.x, y1: h.y, x2: h.x + Math.cos(a) * L, y2: h.y + Math.sin(a) * L, dur: C.rocket.wind, color: '#ff6a4a', w: 3 });
      w.k2Later(e, C.rocket.wind, () => { if (src.mv?.k === 'woozy') return; w.emit({ t: 'fmLaunch', x: h.x, y: h.y, a }); // 주먹이 날아갔다 사슬을 감아 돌아온다
        w.k2Obj({ kind: 'fmFist', src, x: h.x, y: h.y, a, L, go: 0, back: false, hitOut: false, hitBack: false,
          tick(w, o) { const pl = w.player; if (!o.back) { o.go += C.rocket.spd * DT; if (o.go >= o.L) { o.back = true; w.emit({ t: 'fmClank', x: o.x, y: o.y }); } o.x = h.x + Math.cos(a) * Math.min(o.go, o.L); o.y = h.y + Math.sin(a) * Math.min(o.go, o.L); }
            else { const b = k2ang(o, { x: src.x, y: src.y - 14 }); o.x += Math.cos(b) * C.rocket.back * DT; o.y += Math.sin(b) * C.rocket.back * DT; o.a = b + Math.PI; if (Math.hypot(o.x - src.x, o.y - src.y + 14) < 14) return false; }
            if (dist(pl, o.x, o.y) < C.rocket.r + (pl.r || 5)) { const key = o.back ? 'hitBack' : 'hitOut'; if (!o[key]) { o[key] = true; w.k2Hit(src, (q2) => q2 === pl, C.rocket.k, o.x, o.y); w.emit({ t: 'fmClank', x: o.x, y: o.y }); } } } }); });
      w.emit({ t: 'fmWindup', id: e.id, dur: C.rocket.wind }); return C.rocket.wind; }, dur: 0.5 },
  // 레이저 줄: 첫 줄은 내 자리 · 나머지는 기름을 지난다 (불을 붙인다)
  lasers: { cd: 8, when: pickW('lasers'),
    start(w, e, p, mv, ph) { const src = e, A = arena(w), n = C.lasers.n[ph], sets = C.lasers.sets[ph], O = oils(w, false), cross = (hz) => O.filter((o) => Math.abs(hz ? o.y - p.y : o.x - p.x) < o.r * (hz ? 0.5 : 0.8)).length, hz0 = O.length ? cross(true) >= cross(false) : w.rng.range(0, 1) < 0.5;
      for (let s = 0; s < sets; s++) { const horiz = s % 2 ? !hz0 : hz0, lines = [horiz ? p.y - A.y : p.x - A.x], far = O.filter((o) => Math.abs((horiz ? o.y - A.y : o.x - A.x) - lines[0]) > 26);
        for (let i = 1; i < n; i++) { const o = far.splice(w.rng.int(0, Math.max(0, far.length - 1)), 1)[0]; lines.push(o ? (horiz ? o.y - A.y : o.x - A.x) : w.rng.range(-1, 1) * (horiz ? A.ry : A.rx) * 0.8); }
        const at = s * (C.lasers.wind + C.lasers.on + 0.2);
        w.k2Later(e, at, () => { w.emit({ t: 'fmLaserTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, lines, w: C.lasers.w, dur: C.lasers.wind }); wire(w, src, lines.map((l) => (horiz ? [src.x < A.x ? A.x - A.rx : A.x + A.rx, A.y + l] : [A.x + l, src.y < A.y ? A.y - A.ry : A.y + A.ry])), C.lasers.wind * 0.8); });
        w.k2Later(e, at + C.lasers.wind, () => w.k2Obj({ kind: 'fmLaser', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, lines, t: C.lasers.on, hit: false,
          tick(w, o) { heat(w, (z) => o.lines.some((l) => (o.horiz ? Math.abs(z.y - o.cy - l) < z.r * 0.5 : Math.abs(z.x - o.cx - l) < z.r * 0.85))); if (o.hit) return; const pl = w.player; for (const l of o.lines) if (Math.abs(o.horiz ? pl.y - (o.cy + l) : pl.x - (o.cx + l)) < C.lasers.w / 2 + (pl.r || 5) * 0.6) { o.hit = true; w.k2Hit(src, (q) => q === pl, C.lasers.k, pl.x, pl.y, 'burn'); break; } } })); }
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.5; }, dur: 0.4 },
  // 줄무늬 가시 바닥: 내가 선 줄부터 번갈아 솟는다
  spikes: { cd: 9, when: pickW('spikes'),
    start(w, e, p, mv, ph) { const src = e, A = arena(w), S = C.spikes, st = S.stripe * TILE, horiz = Math.abs(p.x - e.x) > Math.abs(p.y - e.y) * 1.2 ? w.rng.chance(0.75) : w.rng.chance(0.3), v = horiz ? p.y - A.y + A.ry : p.x - A.x + A.rx, odd = Math.floor(v / st) & 1;
      for (let r = 0; r < S.rounds[ph]; r++) { const par = (odd + r) & 1, at = r * (S.wind + S.up);
        w.k2Later(e, at, () => w.emit({ t: 'fmSpikeTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, st, par, dur: S.wind }));
        w.k2Later(e, at + S.wind, () => w.k2Obj({ kind: 'fmSpikes', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, horiz, st, par, t: S.up, hit: false,
          tick(w, o) { if (o.hit) return; const pl = w.player, u = (o.horiz ? pl.y - (o.cy - o.ry) : pl.x - (o.cx - o.rx)); if (u >= 0 && (Math.floor(u / o.st) & 1) === o.par) { o.hit = true; w.k2Hit(src, (q) => q === pl, S.k, pl.x, pl.y, 'bleed'); } } })); }
      e.fmFree = { horiz, st, par: odd, till: w.t + 2.1 }; // 둘째 가시가 솟는 동안 비는 줄 = 처음 내가 서 있던 줄 (로켓 주먹이 여기로 온다)
      const L = []; for (let r = 0; r * st < 2 * (horiz ? A.ry : A.rx); r++) if ((r & 1) === odd) { const m = (r + 0.5) * st; L.push(horiz ? [src.x < A.x ? A.x - A.rx : A.x + A.rx, A.y - A.ry + m] : [A.x - A.rx + m, src.y < A.y ? A.y - A.ry : A.y + A.ry]); } wire(w, e, L.slice(0, 5), S.wind * 0.75);
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.5; }, dur: 0.4 },
  // 드론: 내가 물러날 쪽(관리자 반대편)에 자리 잡고 번갈아 쏜다 · 때리면 떨어진다
  drones: { cd: 15, cd0: 4, when: (w, e, p, d) => (w.k2Objs || []).some((o) => o.kind === 'fmDrone') ? 0 : pickW('drones')(w, e, p, d),
    start(w, e, p, mv, ph) { const src = e, D = C.drones, n = D.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, D.wind + i * 0.15, () => { w.emit({ t: 'fmDroneUp', x: src.x, y: src.y - 20 });
        const o = w.k2Obj({ kind: 'fmDrone', src, x: src.x, y: src.y - 20, t: D.t, cd: 0.9 + i * (D.every / n), seed: i, r: 9, hp: D.hp,
          tick(w, o) { const pl = w.player, b0 = k2ang(src, pl), b = (o.b ??= b0), da = Math.atan2(Math.sin(b0 - b), Math.cos(b0 - b)); o.b += da * Math.min(1, DT * 1.8); const a = o.b + (i - (n - 1) / 2) * 0.72 + Math.sin(o.el * 1.6 + i * 2) * 0.12, tx = pl.x + Math.cos(a) * D.r, ty = pl.y + Math.sin(a) * D.r * 0.7;
            o.x += (tx - o.x) * Math.min(1, DT * 3); o.y += (ty - o.y) * Math.min(1, DT * 3);
            if ((o.cd -= DT) <= 0) { o.cd = D.every; const c = k2ang(o, pl); w.emit({ t: 'fmDroneShot', x: o.x, y: o.y - 12, a: c }); w.k2Shot(src, o.x, o.y, c, D.spd, { k: D.k, life: 1.6, rad: 3, hand: 'fmBolt', status: 'shock' }); } },
          onHit(w, o) { o.hitT = w.t; if (--o.hp > 0) { w.emit({ t: 'fmClank', x: o.x, y: o.y - 12 }); return; } o.t = 0; w.emit({ t: 'fmDroneDie', x: o.x, y: o.y }); } }); o.hits = [o]; });
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return D.wind; }, dur: 0.5 },
  // 기름: 밟으면 느려진다 · 저절로는 불붙지 않는다 — 레이저 · 미사일 · 번개 · 곁의 불이 붙인다
  oil: { cd: 11, when: (w, e, p, d) => oils(w).length ? 0 : pickW('oil')(w, e, p, d),
    start(w, e, p, mv, ph) { const src = e, O = C.oil, n = O.n[ph], h = hand(e), a0 = w.rng.range(0, 6.28);
      for (let i = 0; i < n; i++) { const a = a0 + (i / (n - 1)) * 6.28, d = i ? w.rng.range(74, 104) : 0, q = w.k2Spot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * GROUND_RY, 6); if (!q) continue; // 웅덩이 사이로 나갈 길이 남는다
        w.emit({ t: 'fmOilThrow', x1: h.x, y1: h.y, x2: q.x, y2: q.y, dur: O.wind + i * 0.06 });
        w.k2Later(e, O.wind + i * 0.06, () => { w.emit({ t: 'fmOilLand', x: q.x, y: q.y }); w.k2Obj({ kind: 'fmOil', src, x: q.x, y: q.y, r: O.r, t: O.keep, cd: 0, lit: false, seed: i, landed: true,
          tick(w, o) { const pl = w.player, inn = dist(pl, o.x, o.y) < o.r;
            if (!o.lit) { if (inn && !(pl.airT > 0)) pl.oozeT = Math.max(pl.oozeT || 0, 0.2); return; }
            if (w.t - o.litT > O.spread) for (const z of oils(w, false)) if (Math.hypot(z.x - o.x, (z.y - o.y) / GROUND_RY) < z.r + o.r + 8) light(w, z);
            if (w.t - o.litT > 0.15 && o.t > 0.4 && dist(src, o.x, o.y) < o.r * 0.85) oops(w, src, 'fire');
            if (inn && (o.cd -= DT) <= 0) { o.cd = O.tick; w.k2Hit(src, (q2) => q2 === pl, O.k, pl.x, pl.y, 'burn'); } } }); }); }
      w.emit({ t: 'fmWindup', id: e.id, dur: O.wind }); return O.wind; }, dur: 0.45 },
  // 압착기: 벽을 따라 양 끝에서 나에게로 차례로 쿵 — 마지막 하나는 지금 내 자리
  press: { cd: 7, when: pickW('press'),
    start(w, e, p, mv, ph) { const src = e, P = C.press, A = arena(w), g = edge(w, p), n = P.n[ph], horiz = g === 't' || g === 'b' || !g, hit = (q) => { if (w.k2Circle(src, q.x, q.y, P.r, P.k)) w.player.ccT = Math.max(w.player.ccT || 0, P.stun); w.emit({ t: 'fmPress', x: q.x, y: q.y, r: P.r }); w.emit({ t: 'shake', v: 4 }); if (dist(src, q.x, q.y) < P.r + 4) oops(w, src, 'press'); };
      const base = !g ? p.y : g === 't' ? A.y - A.ry + 20 : g === 'b' ? A.y + A.ry - 14 : g === 'l' ? A.x - A.rx + 24 : A.x + A.rx - 24, L = [];
      for (let i = 0; i < n; i++) { const m = Math.ceil((n - 1 - i) / 2), side = i % 2 ? 1 : -1, off = m * side * P.step, last = i === n - 1; // 먼 쪽부터 번갈아
        const spot = () => { const pl = w.player; if (last) return w.k2Spot(pl.x + (pl.walkVx || 0) * 0.25, pl.y + (pl.walkVy || 0) * 0.25, 6) || { x: pl.x, y: pl.y }; return horiz ? { x: p.x + off, y: base } : { x: base, y: p.y + off * 0.8 }; };
        if (!last) { const q = spot(); if (Math.abs(q.x - A.x) > A.rx - 6 || Math.abs(q.y - A.y) > A.ry - 4) continue; L.push([q.x, q.y]); }
        w.k2Later(e, i * P.gap, () => { const q = spot(); w.emit({ t: 'fmPressTele', x: q.x, y: q.y, r: P.r, dur: P.tele }); w.k2Later(src, P.tele, () => hit(q), true); }); }
      wire(w, e, L.slice(0, 4), 0.45); w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.4; }, dur: 0.4 },
  // 미사일: 셔터가 내려와 있으면 열린 문으로 · 아니면 내가 가는 길로
  missiles: { cd: 9, cd0: 3, when: pickW('missiles'),
    start(w, e, p, mv, ph) { const src = e, M = C.missiles, n = M.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, M.wind + i * M.gap, () => { const pl = w.player, G = (w.fmGates?.till > w.t ? w.fmGates.list : []).slice().sort((a, b) => Math.hypot(a.x - pl.x, a.y - pl.y) - Math.hypot(b.x - pl.x, b.y - pl.y)), gt = i % 2 ? G[(i >> 1) % Math.min(2, G.length || 1)] : null, v = Math.hypot(pl.walkVx || 0, pl.walkVy || 0), f = 0.25 + (i % 4) * 0.28, a = w.rng.range(0, 6.28), d = i % 4 === 0 ? 0 : w.rng.range(12, v > 20 ? 30 : 78);
        const q = gt ? w.k2Spot(gt.x + w.rng.range(-18, 18), gt.y + w.rng.range(-12, 12), 6) : w.k2Spot(pl.x + (pl.walkVx || 0) * f * 1.4 + Math.cos(a) * d, pl.y + (pl.walkVy || 0) * f * 1.4 + Math.sin(a) * d * GROUND_RY, 6), z = q || { x: pl.x, y: pl.y };
        w.emit({ t: 'fmMissileUp', x: src.x - src.dir * 10, y: src.y - 22 }); w.emit({ t: 'fmMissileTele', x: z.x, y: z.y, r: M.r, dur: M.tele, seed: i });
        w.k2Later(src, M.tele, () => { w.k2Circle(src, z.x, z.y, M.r, M.k, 'burn'); w.emit({ t: 'fmBoom', x: z.x, y: z.y, r: M.r }); heat(w, (o) => Math.hypot(o.x - z.x, (o.y - z.y) / GROUND_RY) < o.r * 0.7 + M.r * 0.7); }, true); });
      w.emit({ t: 'fmWindup', id: e.id, dur: M.wind }); return M.wind; }, dur: 0.6 },
  // 셔터: 나와 저 사이에 토막토막 내린다 (다섯 칸 철판 · 다섯 칸 문)
  shutter: { cd: 20, cd0: 5, ph: 1, when: pickW('shutter'),
    start(w, e, p) { const A = arena(w), S = C.shutter, P = S.gap + S.wall, x0 = (A.x - A.rx) / TILE, y0 = (A.y - A.ry) / TILE, horiz = Math.abs(p.y - e.y) * 1.5 > Math.abs(p.x - e.x), mid = (a, b, lo, n) => Math.max(lo + 3, Math.min(lo + n - 4, Math.floor((a + b) / 2 / TILE))), cx = mid(p.x, e.x, x0, 30), cy = mid(p.y, e.y, y0, 18), n = horiz ? 30 : 18, off = w.rng.int(0, P - 1), list = [], gates = [];
      for (let v = 0; v < n; v++) { const i = horiz ? cy * w.tw + x0 + v : (y0 + v) * w.tw + cx, u = (v + off) % P; if (w.tiles[i] === T_FLOOR && u < S.wall) list.push(i); else if (u === S.wall + 2) gates.push(horiz ? { x: (x0 + v) * TILE + 8, y: cy * TILE + 8 } : { x: cx * TILE + 8, y: (y0 + v) * TILE + 8 }); }
      if (list.length < 6 || !gates.length) return false;
      w.emit({ t: 'mapSoon', tiles: list, from: T_FLOOR, to: T_WALL }); w.emit({ t: 'fmShutterTele', tiles: list, tw: w.tw, dur: S.wind }); const mids = []; let run = []; for (const i of [...list, -1]) { if (run.length && i !== run[run.length - 1] + (horiz ? 1 : w.tw)) { const m = run[run.length >> 1]; mids.push([(m % w.tw) * TILE + 8, Math.floor(m / w.tw) * TILE + 8]); run = []; } run.push(i); } wire(w, e, mids.slice(0, 3), S.wind * 0.7);
      w.fmShutT = w.t + S.wind + S.t; w.fmGates = { list: gates, till: w.fmShutT }; const lx = cx * TILE + 8, ly = cy * TILE + 8;
      w.k2Later(e, S.wind, () => { for (const i of list) if (w.tiles[i] === T_FLOOR) w.tiles[i] = T_WALL; w.emit({ t: 'mapChanged' }); w.emit({ t: 'fmShutter', tiles: list, tw: w.tw, dur: S.t }); w.emit({ t: 'shake', v: 4 });
        const pl = w.player; for (let k = 0; k < 4 && w.blocked(pl.x, pl.y, pl.r || 5); k++) { pl.x += horiz ? 0 : (pl.x < lx ? -TILE : TILE); pl.y += horiz ? (pl.y < ly ? -TILE : TILE) : 0; } // 셔터 밑에 서 있었으면 가까운 쪽으로 밀려난다
        for (const m of w.enemies) for (let k = 0; k < 3 && !m.dead && w.blocked(m.x, m.y, m.r || 2); k++) { m.x += horiz ? 0 : (m.x < lx ? -8 : 8); m.y += horiz ? (m.y < ly ? -8 : 8) : 0; } }, true);
      w.k2Later(e, S.wind + S.t, () => { for (const i of list) if (w.tiles[i] === T_WALL) w.tiles[i] = T_FLOOR; w.emit({ t: 'mapChanged' }); w.emit({ t: 'fmShutterUp', tiles: list, tw: w.tw }); }, true);
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.8 }); return 0.6; }, dur: 0.35 },
  // 과부하(3단계): 온 공장에 번개 · 기름에 떨어지면 불이 붙는다 · 끝나면 김을 뿜으며 쉰다
  overload: { cd: 26, cd0: 2, ph: 2, when: pickW('overload'),
    start(w, e, p, mv) { const O = C.overload; mv.t = O.wind + O.t + 0.6; mv.cd = 0; w.emit({ t: 'fmOverTele', id: e.id, dur: O.wind }); w.emit({ t: 'shake', v: 3 }); return O.wind; },
    tick(w, e, p, mv, el) { const O = C.overload; if (e.windT > 0) return; const t = el - O.wind; e.takeK = O.takeK; e.fmHot = true;
      if (t < O.t) { if ((mv.cd -= DT) <= 0) { mv.cd = O.every; const pl = w.player, A = arena(w), near = w.rng.range(0, 1) < 0.5, q = w.k2Spot(near ? pl.x + (pl.walkVx || 0) * 0.4 + w.rng.range(-26, 26) : A.x + w.rng.range(-1, 1) * A.rx, near ? pl.y + (pl.walkVy || 0) * 0.4 + w.rng.range(-18, 18) : A.y + w.rng.range(-1, 1) * A.ry, 6); if (!q) return;
          w.emit({ t: 'fmStrikeTele', x: q.x, y: q.y, r: O.r, dur: O.tele }); w.k2Later(e, O.tele, () => { w.k2Circle(e, q.x, q.y, O.r, O.k, 'shock'); w.emit({ t: 'fmStrike', x: q.x, y: q.y, r: O.r }); heat(w, (o) => Math.hypot(o.x - q.x, (o.y - q.y) / GROUND_RY) < o.r * 0.7 + O.r * 0.6); }, true); } return; }
      if (!mv.fin) { mv.fin = true; e.takeK = 1; e.fmHot = false; w.k2Circle(e, e.x, e.y, O.endR, O.endK, 'shock'); w.emit({ t: 'fmBlast', x: e.x, y: e.y, r: O.endR }); w.emit({ t: 'shake', v: 9 }); } } },
  // ── 뺀 기술 (sim/rites.js CUT · 코드만 남긴다)
  zap: { cd: 6, when: (w, e, p, d) => d < C.zap.r ? 2.2 : 0,
    start(w, e) { w.emit({ t: 'fmZapTele', id: e.id, x: e.x, y: e.y, r: C.zap.r, dur: C.zap.wind }); return C.zap.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; w.k2Circle(e, e.x, e.y, C.zap.r, C.zap.k, 'shock'); w.emit({ t: 'fmZap', x: e.x, y: e.y, r: C.zap.r }); w.emit({ t: 'shake', v: 4 }); } },
  spin: { cd: 13, cd0: 5, when: (w, e, p, d) => d < 200 ? 1.4 : 0.5,
    start(w, e, p, mv, ph) { mv.arms = C.spin.arms[ph]; mv.a0 = k2ang(e, p) + Math.PI / mv.arms; mv.cd = 0; mv.t = C.spin.wind + C.spin.t; mv.dir = w.rng.range(0, 1) < 0.5 ? 1 : -1;
      for (let i = 0; i < mv.arms; i++) { const a = mv.a0 + (i / mv.arms) * 6.28; w.emit({ t: 'lineTele', x1: e.x, y1: e.y - 12, x2: e.x + Math.cos(a) * 120, y2: e.y - 12 + Math.sin(a) * 120, dur: C.spin.wind, color: '#ff4a4a', w: 2 }); }
      w.emit({ t: 'fmSpinUp', id: e.id, dur: C.spin.wind }); return C.spin.wind; },
    tick(w, e, p, mv, el) { if (e.windT > 0) return; const pl = w.player, t = el - C.spin.wind, beams = []; let on = false; // 몸에서 레이저 여러 줄이 뻗어 천천히 돈다
      for (let i = 0; i < mv.arms; i++) { const a = mv.a0 + (i / mv.arms) * 6.28 + mv.dir * C.spin.turn * t, L = w.rayLen(e.x, e.y - 12, a, C.spin.len), x2 = e.x + Math.cos(a) * L, y2 = e.y - 12 + Math.sin(a) * L; beams.push([x2, y2]); if (onSeg(pl, e.x, e.y, x2, y2 + 12, C.spin.w / 2)) on = true; }
      mv.beams = beams; e.fmBeams = beams; if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'fmSpin', id: e.id, beams }); }
      if (on && (mv.cd -= DT) <= 0) { mv.cd = C.spin.tick; w.k2Hit(e, (q) => q === pl, C.spin.k, pl.x, pl.y, 'burn'); }
      if (t >= C.spin.t - DT) e.fmBeams = null; } },
  grid: { cd: 13, cd0: 6, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, A = arena(w), G = C.grid, cs = G.cell * TILE, par0 = (Math.floor((p.x - A.x + A.rx) / cs) + Math.floor((p.y - A.y + A.ry) / cs)) % 2; // 바둑판 전기 바닥: 내가 선 칸부터 번갈아
      for (let r = 0; r < G.rounds[ph]; r++) { const par = (par0 + r) % 2, at = r * (G.wind + G.on);
        w.k2Later(e, at, () => w.emit({ t: 'fmGridTele', cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, cs, par, dur: G.wind }));
        w.k2Later(e, at + G.wind, () => w.k2Obj({ kind: 'fmGrid', src, cx: A.x, cy: A.y, rx: A.rx, ry: A.ry, cs, par, t: G.on, hit: false,
          tick(w, o) { if (o.hit) return; const pl = w.player, gx = Math.floor((pl.x - o.cx + o.rx) / o.cs), gy = Math.floor((pl.y - o.cy + o.ry) / o.cs); if (gx >= 0 && gy >= 0 && (gx + gy) % 2 === o.par) { o.hit = true; w.k2Hit(src, (q) => q === pl, G.k, pl.x, pl.y, 'shock'); } } })); }
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return 0.5; }, dur: 0.4 },
  magnet: { cd: 15, cd0: 7, when: () => 1.1,
    start(w, e, p, mv) { const src = e, A = arena(w), G = C.magnet, a = k2ang(e, p) + Math.PI + w.rng.range(-0.8, 0.8), q = w.k2Spot(A.x + Math.cos(a) * A.rx * 0.6, A.y + Math.sin(a) * A.ry * 0.6, 8) || { x: A.x, y: A.y }; // 자석 기둥: 나를 끌어당기며 맥동마다 방전
      w.emit({ t: 'fmMagnetDrop', x: q.x, y: q.y, dur: G.wind });
      w.k2Later(e, G.wind, () => w.k2Obj({ kind: 'fmMagnet', src, x: q.x, y: q.y, t: G.t, cd: G.every,
        tick(w, o) { const pl = w.player, d = dist(pl, o.x, o.y); if (d < G.reach && d > 14 && !(pl.dashT > 0)) { const b = k2ang(pl, o), st = G.pull * DT; if (!w.blocked(pl.x + Math.cos(b) * st, pl.y + Math.sin(b) * st, pl.r || 5)) { pl.x += Math.cos(b) * st; pl.y += Math.sin(b) * st; } }
          if ((o.cd -= DT) <= 0) { o.cd = G.every; w.k2Circle(src, o.x, o.y, G.r, G.k, 'shock'); w.emit({ t: 'fmMagnetPulse', x: o.x, y: o.y, r: G.r }); } } }));
      w.emit({ t: 'fmPanel', id: e.id, dur: 0.6 }); return G.wind; }, dur: 0.4 },
};

// 싸움이 시작되면 홀의 두 문을 셔터로 막는다 (기계가 닿지 않는 바깥 방으로 끌고 나갈 수 없게) · 쓰러지거나 내가 밖에 있으면 열린다
const sealDoors = (w, e) => { if (w.fmSeal || !w.climb || (e.state !== 'chase' && w._fmSoon)) return; const A = arena(w), p = w.player; if (w._fmSoon && (Math.abs(p.x - A.x) > A.rx - 24 || Math.abs(p.y - A.y) > A.ry - 20 || Math.abs(e.x - A.x) > A.rx || Math.abs(e.y - A.y) > A.ry)) return;
  const x0 = (A.x - A.rx) / TILE, y0 = (A.y - A.ry) / TILE, list = []; for (const y of [y0 - 1, y0 + 18]) for (let x = x0; x < x0 + 30; x++) if (w.tiles[y * w.tw + x] === T_FLOOR) list.push(y * w.tw + x); for (const x of [x0 - 1, x0 + 30]) for (let y = y0; y < y0 + 18; y++) if (w.tiles[y * w.tw + x] === T_FLOOR) list.push(y * w.tw + x);
  if (!list.length) return; if (!w._fmSoon) { w._fmSoon = 1; w.emit({ t: 'mapSoon', tiles: list, from: T_FLOOR, to: T_WALL }); return; } // 닫힌 홀은 미리 그려 둔다
  for (const i of list) w.tiles[i] = T_WALL; w.emit({ t: 'mapChanged' }); w.emit({ t: 'fmShutter', tiles: list, tw: w.tw, dur: 1e6 });
  w.fmSeal = w.k2Obj({ kind: 'fmSeal', src: e, keep: true, t: 1e9, tick(w, o) { const q = w.player, out = Math.abs(q.x - A.x) > A.rx + 4 || Math.abs(q.y - A.y) > A.ry + 4; if (!o.src.dead && !out && w.enemies.includes(o.src)) return; for (const i of list) if (w.tiles[i] === T_WALL) w.tiles[i] = T_FLOOR; w.emit({ t: 'mapChanged' }); w.emit({ t: 'fmShutterUp', tiles: list, tw: w.tw }); w.fmSeal = null; return false; } }); };

// 움직임을 묶는 기계는 한 번에 하나만 (2026-12-24 사용자): 앞의 것이 남아 있으면 고르지 않는다 · 레이저는 기름 위에서만 예외(불을 붙인다)
const HOLD = ['shutter', 'spikes', 'oil', 'lasers'], HELD = new Set(['fmOil', 'fmSpikes', 'fmLaser']);
for (const k of HOLD) { const f = SK[k].when; SK[k].when = (w, e, p, d, ...a) => (w.fmShutT || 0) > w.t || (k !== 'lasers' && (w.k2Objs || []).some((o) => HELD.has(o.kind))) ? 0 : f(w, e, p, d, ...a); }
export const FACTORY_KIT = { gap: [0.4, 0.7], melee: { r: 64, t: 1.6, use: ['punch', 'combo'] }, skills: SK, extra: {} };
const kit = makeKit('factory', FACTORY_KIT), baseTimers = kit.factoryTimers;
export const FactoryMethods = {
  ...kit,
  factoryTimers(e) { const S = baseTimers.call(this, e); sealDoors(this, e); if ((this.fmShutT || 0) <= this.t) this.fmGates = null; if (e.mv?.k !== 'overload' && e.fmHot) { e.fmHot = false; e.takeK = 1; } if (e.mv?.k !== 'spin') e.fmBeams = null; return S; }, // 끊겨도 달아오른 채 · 레이저가 남지 않게
};

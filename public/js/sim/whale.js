// 60층 주인 하늘 고래 (skyWhale.ownKit = 'whale' · 2026-12-24 다시 씀 · 아이디는 예전 하늘 고래 아에로 그대로): 섬 한가운데를 차지하고 나를 밖으로 밀어낸다 — 안쪽에 서라
//   이마로 밀고 간다(옆으로 구르면 빠져나온다 · 끝까지 실려 가면 머리로 쳐올려 가장자리에 떨군다) · 등을 돌려 꼬리로 내려친다 · 물줄기로 민다
//   숨구멍으로 뿜은 물이 고래 곁에서부터 바깥으로 한 줄씩 떨어진다(안으로 파고들면 산다) · 구름 강이 바깥으로 흐른다(실려 가면 하늘이다) · 새끼들이 통통 뛰어온다
//   바닥을 무너뜨린다(2단계~ · 가운데는 남는다) · 물마루가 양옆에서 · 위아래에서 가운데로 쓸어 모은다(3단계) → 꼬리
//   섬 밖으로 몸을 던졌다가 내게서 가까운 가장자리를 뚫고 솟아 배로 덮친다 → 배로 떨어지면 한참 파닥인다 (가장 큰 빈틈)
// 한 방에 맞아 밀리는 것은 가장자리에서 멈춘다 · 물줄기와 강에 계속 떠밀리면 떨어진다
// 이펙트는 render/whalefx.js ('sw…' 사건 · k2Objs 의 sw 물건) · 대표 기술(물결 구르기)은 sim/rites.js
import { DT, TILE, GROUND_RY } from './world.js';
import { T_FLOOR, T_LIQUID } from './mapgen.js';
import { makeKit, k2ang } from './kit2.js';

export const SW = {
  push: { wind: 0.5, spd: 265, len: 250, front: 30, w: 23, k: 1.15, k2: 0.5, toss: 66, fly: 0.44, h: 40 },
  tail: { wind: 0.5, again: 0.42, n: [1, 1, 2], r: 44, k: 1.25, push: 120 },
  spout: { wind: 0.5, t: [1.1, 1.3, 1.5], len: 240, w: 24, tick: 0.22, k: 0.4, push: 72, turn: 0.62 },
  fount: { wind: 0.5, first: 0.26, rows: [3, 4, 5], r0: 58, gap: 40, every: 0.3, tele: 0.6, arc: [1.5, 1.8, 2.1], sp: 45, r: 21, k: 0.85, push: 34 },
  breach: { spd: 350, sink: 0.36, under: [0.6, 0.5, 0.42], fly: 0.84, lock: 0.44, h: 112, r: 60, k: 1.5, push: 130 },
  belly: { t: [1.55, 1.4, 1.3], up: 0.3, takeK: 1.4 },
  collapse: { wind: 0.55, crack: 1.15, r: 3.7, t: 6, safe: 3 },
  calves: { wind: 0.5, n: [2, 3, 4], hops: [4, 4, 5], T: 0.46, rest: 0.13, step: 64, h: 28, r: 17, k: 0.7, push: 46 },
  river: { wind: 0.7, n: [1, 2, 3], spread: 1.3, w: 52, from: 26, len: 330, t: [3.2, 3.6, 4], v: 74, tick: 0.5, k: 0.25 },
  tide: { wind: 0.9, second: 1.35, spd: 112, gapW: 54, w: 18, k: 1.05, push: 80 },
};
const C = SW, PI2 = Math.PI * 2;
const only = (w) => (q) => q === w.player;
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const hide = (e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const face = (e, a) => { e.dir = Math.cos(a) >= 0 ? 1 : -1; };
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const mouth = (e) => ({ x: e.x + e.dir * 25, y: e.y - 20 });
const isSky = (w, x, y) => !!w.voidZone && w.tileAt(x, y + 3) === T_LIQUID;
const land = (w, x, y, r = 8) => !w.blocked(x, y, r) && !isSky(w, x, y);
const landNear = (w, x, y, far = 160) => { if (land(w, x, y)) return { x, y }; for (let d = 10; d <= far; d += 10) for (let i = 0; i < 16; i++) { const a = i / 16 * PI2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (land(w, X, Y)) return { x: X, y: Y }; } return null; };
// a 쪽으로 땅이 끝나는 곳까지의 거리 (d0 부터 잰다)
const shore = (w, x, y, a, d0, max) => { for (let d = d0; d < max; d += 6) if (!land(w, x + Math.cos(a) * d, y + Math.sin(a) * d, 4)) return d; return max; };
// 하늘이 보이는 자리 가운데 거리 want 에 가장 가까운 곳 (없으면 null)
const skyNear = (w, x, y, want, lo, hi) => { if (!w.voidZone) return null; let best = null, bs = 1e9; for (let d = lo; d <= hi; d += 14) for (let i = 0; i < 28; i++) { const a = i / 28 * PI2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (!isSky(w, X, Y) || !isSky(w, X - 9, Y) || !isSky(w, X + 9, Y) || w.blocked(X, Y, 6)) continue; const s = Math.abs(d - want); if (s < bs) { bs = s; best = { x: X, y: Y }; } } return best; };
const seize = (p) => { p.castT = 0; p.castSkill = null; p.channel = null; p.charging = null; p.rush = null; p.combo = null; p.dance = null; p.windupT = 0; p.bowDraw = null; p.dashT = 0; p.kb = null; p.motion = null; p.moving = false; p.shadowWalk = null; };
const free = (p) => !p.held && !p.flung && !p.down && !p.leap && !(p.airT > 0) && !(p.dashT > 0) && !p.kb && !p.skyFall;
// 계속 떠민다: 벽이면 멈추고 하늘이면 그대로 나간다 (떨어지는 건 towerzone 이 본다)
const shove = (w, dx, dy) => { const p = w.player; if (free(p) && !w.blocked(p.x + dx, p.y + dy, p.r || 5)) { p.x += dx; p.y += dy; } };
const turnTo = (w, e, k) => { e.mv = null; w.k2Start(e, w.player, 'whale', k); return true; };
const center = (w, e) => w.climb?.center || { x: e.x, y: e.y };
// 꼬리가 닿을 자리: 몸은 옆모습이라 꼬리는 옆으로 뻗는다 (내가 위아래에 있어도 옆으로 비껴 내려친다)
const tailAt = (e, p) => { const x = p.x + (p.walkVx || 0) * 0.22, y = p.y + (p.walkVy || 0) * 0.22, s = x >= e.x ? 1 : -1, dx = Math.min(54, Math.max(34, Math.abs(x - e.x))), dy = Math.max(-30, Math.min(30, y - e.y)); return { s, x: e.x + s * dx, y: e.y + dy }; };

const SK = {
  // 밀고 가기: 이마에 물마루를 세우고 곧장 민다 — 닿으면 이마에 실려 간다(옆으로 빠져나오거나 구른다) · 끝에서 머리로 쳐올린다
  push: { cd: 5.5, cd0: 0.7, when: (w, e, p, d) => d > 54 ? 2.6 : 0.9,
    start(w, e, p, mv) { const K = C.push, d = Math.hypot(p.x - e.x, p.y - e.y), a = d < 26 ? mv.ang : w.k2Lead(e, K.spd, 0.55), end = shore(w, e.x, e.y, a, Math.max(20, d - 8), K.len + K.front); // 땅이 끝나는 곳 바로 앞까지
      mv.ang = a; mv.L = Math.max(46, Math.min(w.k2Ray(e, a, K.len), end - K.front - 7)); mv.go = 0; mv.t = 30; face(e, a); w.emit({ t: 'swLane', id: e.id, x: e.x, y: e.y, a, len: mv.L + K.front, w: K.w * 2 + 6, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { const K = C.push, pl = w.player, c = Math.cos(mv.ang), s = Math.sin(mv.ang); if (e.windT > 0) return true;
      if (!mv.st) { mv.st = 'go'; show(w, mv, 'push', 13, [3, 7]); w.k2Obj({ kind: 'swBow', src: e, x: e.x, y: e.y, a: mv.ang, w: K.w, t: 30, tick: (_, o) => { if (e.mv !== mv || mv.st !== 'go') { o.t = Math.min(o.t, 0.22); o.end = true; } else { o.x = e.x; o.y = e.y; } } }); w.emit({ t: 'swGo', id: e.id, x: e.x, y: e.y, a: mv.ang }); }
      if (mv.st === 'go') { const v = Math.min(K.spd * DT, mv.L - mv.go), ok = w.k2Move(e, e.x + c * v, e.y + s * v); mv.go += K.spd * DT; const dx = pl.x - e.x, dy = pl.y - e.y, u = dx * c + dy * s, o = -dx * s + dy * c;
        if (!mv.hit && u > -4 && u < K.front + 7 && Math.abs(o) < K.w + (pl.r || 5)) { mv.hit = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y)) { mv.ride = true; w.emit({ t: 'swBump', x: pl.x, y: pl.y, a: mv.ang }); w.emit({ t: 'shake', v: 4 }); } }
        if (mv.ride) { if (pl.dashT > 0 || pl.down || pl.held || pl.flung || pl.shadowWalk || pl.leap || Math.abs(o) > K.w + 7) mv.ride = false; else { const q = o * (1 - 1.1 * DT), x = e.x + c * K.front - s * q, y = e.y + s * K.front + c * q; pl.kb = null; if (w.blocked(x, y, pl.r || 5) || isSky(w, x, y)) mv.ride = false; else { pl.x = x; pl.y = y; } } }
        if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'swWake', x: e.x, y: e.y, a: mv.ang }); }
        if (ok && mv.go < mv.L) return true; mv.st = 'end'; mv.q = 0;
        if (mv.ride) { mv.won = true; show(w, mv, 'push', 11, null, 7); w.k2Hit(e, only(w), K.k2, e.x, e.y); if (free(pl)) { let q = 0; while (q < K.toss && land(w, pl.x + c * (q + 6), pl.y + s * (q + 6), 6)) q += 6; seize(pl); pl.flung = { t: 0, T: K.fly, x1: pl.x, y1: pl.y, x2: pl.x + c * q, y2: pl.y + s * q, h: K.h, z0: 0, land: () => { w.emit({ t: 'swThud', x: pl.x, y: pl.y }); w.emit({ t: 'shake', v: 3 }); } }; } w.emit({ t: 'swToss', x: e.x + c * K.front, y: e.y + s * K.front, a: mv.ang }); w.emit({ t: 'shake', v: 6 }); } }
      return (mv.q += DT) < (mv.won ? 0.4 : 0.06); } },
  // 꼬리 내려치기: 등을 돌려 꼬리를 하늘까지 치켜들었다 땅을 친다 — 섬이 들썩이고 나는 밖으로 튕겨 나간다 (3단계 두 번)
  tail: { cd: 3.4, cd0: 0.4, when: (w, e, p) => { const T = tailAt(e, p); return dist(p, T.x, T.y) < C.tail.r ? 2.8 : 0; },
    start(w, e, p, mv, ph) { mv.t = 30; mv.n = C.tail.n[ph]; mv.i = 0; mv.turn = true; this.aim(w, e, mv, C.tail.wind); mv.ang = mv.T.s > 0 ? Math.PI : 0; return C.tail.wind; },
    aim(w, e, mv, dur) { mv.T = tailAt(e, w.player); e.dir = -mv.T.s; mv.sw = false; w.emit({ t: 'swTailTele', id: e.id, x: mv.T.x, y: mv.T.y, s: mv.T.s, r: C.tail.r, dur }); },
    tick(w, e, p, mv) { const K = C.tail; if (mv.st === 'end') return (mv.q += DT) < 0.36;
      if (!mv.sw && e.windT <= 0.085) { mv.sw = true; show(w, mv, 'tail', 12, null, 3); w.emit({ t: 'swSwing', id: e.id }); } if (e.windT > 0) return true;
      const T = mv.T; if (w.k2Circle(e, T.x, T.y, K.r, K.k)) { mv.won = true; w.knockPlayer(e.x, e.y, K.push); } w.emit({ t: 'swSlam', x: T.x, y: T.y, r: K.r }); w.emit({ t: 'shake', v: 7 }); mv.i++;
      if (mv.i < mv.n) { this.aim(w, e, mv, K.again); e.windT = e.windMax = K.again; mv.show = null; w.k2Later(e, 0.13, () => { if (e.mv === mv) show(w, mv, 'tail', 3 / (K.again - 0.2), null, 0); }); show(w, mv, 'tail', 12, null, 4); return true; }
      mv.st = 'end'; mv.q = 0; return true; } },
  // 물줄기: 목을 부풀려 머금었다 길게 뿜는다 — 줄기를 따라 밖으로 떠밀린다 · 나를 천천히 따라 돈다
  spout: { cd: 8, cd0: 2, when: (w, e, p, d) => d > 50 ? 2 : 0.5,
    start(w, e, p, mv, ph) { const K = C.spout; face(e, k2ang(e, p)); mv.T = K.t[ph]; mv.t = K.wind + mv.T + 0.12; mv.ang = w.k2Lead(e, 500, 0.4, mouth(e)); face(e, mv.ang); mv.cd = 0; mv.turn = true; w.emit({ t: 'swGulpTele', id: e.id, x: mouth(e).x, y: mouth(e).y, a: mv.ang, len: K.len, w: K.w, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el) { const K = C.spout, pl = w.player; if (e.windT > 0) return; const m = mouth(e), want = k2ang(m, pl), da = Math.atan2(Math.sin(want - mv.ang), Math.cos(want - mv.ang)); mv.ang += Math.max(-K.turn * DT, Math.min(K.turn * DT, da)); face(e, mv.ang);
      if (!mv.J) { show(w, mv, 'spout', 11, [3, 7]); mv.J = w.k2Obj({ kind: 'swJet', src: e, x: m.x, y: m.y, a: mv.ang, L: 0, t: mv.T + 0.2, tick: (_, o) => { if (e.mv !== mv) { o.off = true; o.t = Math.min(o.t, 0.2); } } }); w.emit({ t: 'swJetOn', id: e.id, x: m.x, y: m.y, dur: mv.T }); }
      if (el > K.wind + mv.T) { if (!mv.J.off) { mv.J.off = true; mv.J.t = 0.2; show(w, mv, 'spout', 11, null, 7); } return; }
      const L = Math.min(w.rayLen(m.x, m.y, mv.ang, K.len), K.len * Math.min(1, (mv.J.el || 0) / 0.14 + 0.1)), c = Math.cos(mv.ang), s = Math.sin(mv.ang); Object.assign(mv.J, { x: m.x, y: m.y, a: mv.ang, L });
      const dx = pl.x - m.x, dy = pl.y - m.y, u = Math.max(0, Math.min(L, dx * c + dy * s)); if (Math.hypot(dx - c * u, dy - s * u) > K.w / 2 + (pl.r || 5)) return;
      shove(w, c * K.push * DT, s * K.push * DT); if ((mv.cd -= DT) <= 0) { mv.cd = K.tick; if (w.k2Hit(e, only(w), K.k, m.x, m.y, 'chill')) mv.won = true; w.emit({ t: 'swJetHit', x: pl.x, y: pl.y, a: mv.ang }); } } },
  // 숨구멍 분수: 웅크려 숨을 모았다 등으로 솟구친다 → 솟은 물이 고래 곁에서부터 바깥으로 한 줄씩 떨어진다 (안으로 파고들면 산다)
  fount: { cd: 8.5, cd0: 2.5, when: (w, e, p, d) => d < 210 ? 1.9 : 0.4,
    start(w, e, p, mv, ph) { const K = C.fount, a0 = k2ang(e, p), sx = e.x, sy = e.y; mv.t = K.wind + 0.62; w.emit({ t: 'swBreath', id: e.id, dur: K.wind });
      w.k2Later(e, K.wind, () => { if (e.mv !== mv) return; w.emit({ t: 'swGeyser', id: e.id, x: e.x, y: e.y }); w.emit({ t: 'shake', v: 4 });
        for (let j = 0; j < K.rows[ph]; j++) { const R = K.r0 + j * K.gap, m = Math.max(2, Math.round(K.arc[ph] * R / K.sp)); w.k2Later(e, K.first + j * K.every, () => { let n = 0; for (let i = 0; i < m; i++) { const b = a0 + ((i + 0.5) / m - 0.5) * K.arc[ph], x = sx + Math.cos(b) * R, y = sy + Math.sin(b) * R * GROUND_RY * 1.25; if (!land(w, x, y, 3)) continue; n++; w.emit({ t: 'swDropTele', x, y, r: K.r, dur: K.tele, seed: j * 9 + i }); w.k2Later(e, K.tele, () => { if (w.k2Circle(e, x, y, K.r, K.k, 'chill')) w.knockPlayer(sx, sy, K.push); w.emit({ t: 'swDrop', x, y, r: K.r, seed: j * 9 + i }); }); } if (n) w.k2Later(e, K.tele, () => { w.emit({ t: 'swRow', j }); w.emit({ t: 'shake', v: 2 }); }); }); } }); return K.wind; } },
  // 섬 밖으로 몸을 던진다 → 구름 밑을 지나 → 내게서 가까운 가장자리를 뚫고 솟아 배로 덮친다 → 배로 떨어져 파닥인다
  breach: { cd: 12, cd0: 5, when: (w, e, p, d) => d > 70 ? 2.2 : 1.1,
    start(w, e, p, mv) { mv.t = 30; mv.st = 'swim'; mv.q = 0; mv.E = skyNear(w, e.x, e.y, 0, 14, 330) || { x: e.x, y: e.y }; mv.ang = k2ang(e, mv.E); show(w, mv, 'run', 15, 'all'); w.emit({ t: 'swCall', id: e.id, dur: 0.5 }); return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.breach, pl = w.player; mv.q += DT;
      if (mv.st === 'swim') { const d = Math.hypot(mv.E.x - e.x, mv.E.y - e.y), v = K.spd * Math.min(1, 0.25 + mv.q * 2.2) * DT; if (d > v && mv.q < 1.6) { e.x += (mv.E.x - e.x) / d * v; e.y += (mv.E.y - e.y) / d * v; e.moving = true; if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.06; w.emit({ t: 'swWake', x: e.x, y: e.y, a: mv.ang }); } return true; } mv.st = 'sink'; mv.q = 0; show(w, mv, 'sink', 5 / K.sink, null); w.emit({ t: 'swDive', x: e.x, y: e.y, dur: K.sink }); return true; }
      if (mv.st === 'sink') { if (mv.q < K.sink) return true; mv.st = 'under'; mv.q = 0; hide(e, true); const X = skyNear(w, pl.x, pl.y, 128, 84, 280), a = w.rng.range(0, PI2); mv.X = X || { x: pl.x + Math.cos(a) * 128, y: pl.y + Math.sin(a) * 90 }; w.emit({ t: 'swBulge', x: mv.X.x, y: mv.X.y, dur: K.under[ph] }); return true; }
      if (mv.st === 'under') { hide(e, true); if (mv.q < K.under[ph]) return true; hide(e, false); mv.st = 'fly'; mv.q = 0; e.x = mv.X.x; e.y = mv.X.y; mv.T = { x: pl.x, y: pl.y }; face(e, k2ang(e, pl)); mv.turn = true; w.emit({ t: 'swBurst', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 5 }); mv.sh = w.k2Obj({ kind: 'swShade', src: e, x: pl.x, y: pl.y, dir: e.dir, t: 30, u: 0, r: K.r, tick: () => e.mv === mv && mv.st === 'fly' }); }
      const u = Math.min(1, mv.q / K.fly), T = mv.T; if (u < K.lock) { const s = Math.min(1, DT * 9); T.x += (pl.x + (pl.walkVx || 0) * 0.2 - T.x) * s; T.y += (pl.y + (pl.walkVy || 0) * 0.2 - T.y) * s; } else if (!mv.lk) { mv.lk = true; const q = landNear(w, T.x, T.y); if (q) { T.x = q.x; T.y = q.y; } mv.sh.lock = true; }
      const g = u * (0.55 + 0.45 * u); e.x = mv.X.x + (T.x - mv.X.x) * g; e.y = mv.X.y + (T.y - mv.X.y) * g; e.jumpH = K.h * (u < 0.5 ? Math.sin(u * Math.PI) : Math.cos((u - 0.5) * Math.PI) ** 0.8); mv.sh.x = T.x; mv.sh.y = T.y; mv.sh.u = u; const fr = u < 0.16 ? 0 : u < 0.36 ? 1 : u < 0.56 ? 2 : u < 0.76 ? 3 : 4; mv.show = 'leap'; mv.showFps = 1; mv.showAt = w.t; mv.showLoop = [fr, fr + 1];
      if (u < 1) return true; mv.st = 'hit'; e.x = T.x; e.y = T.y; e.jumpH = 0; if (w.k2Circle(e, e.x, e.y, K.r, K.k)) w.knockPlayer(e.x, e.y, K.push); w.emit({ t: 'swFlop', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 10 }); w.emit({ t: 'hitstop', v: 0.06, id: e.id }); return turnTo(w, e, 'belly'); } },
  // 바닥 무너뜨리기: 온몸으로 섬을 누르면 금이 내 발밑까지 달려와 땅덩이가 떨어져 나간다 (가운데는 남는다 · 6초 뒤 돌아온다)
  collapse: { cd: 19, cd0: 3, ph: 1, when: (w) => w.voidZone ? 2 : 0,
    start(w, e, p, mv) { const K = C.collapse, px = p.x + (p.walkVx || 0) * 0.3, py = p.y + (p.walkVy || 0) * 0.3, cx = Math.floor(px / TILE), cy = Math.floor(py / TILE), cc = center(w, e), list = []; mv.t = K.wind + 0.55;
      for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 5; x <= cx + 5; x++) { if (x < 0 || y < 0 || x >= w.tw || y >= w.th) continue; const i = y * w.tw + x; if (w.tiles[i] !== T_FLOOR) continue; if (Math.hypot(x - cx, (y - cy) * 1.35) > K.r) continue; if (Math.hypot((x + 0.5) * TILE - cc.x, (y + 0.5) * TILE - cc.y) < K.safe * TILE) continue; list.push(i); }
      if (list.length < 8) return false; w.emit({ t: 'swHeave', id: e.id, dur: K.wind });
      w.k2Later(e, K.wind, () => { if (e.mv !== mv) return; w.emit({ t: 'swPress', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'swCrack', x: e.x, y: e.y, tx: px, ty: py, tiles: list, tw: w.tw, dur: K.crack }); w.emit({ t: 'mapSoon', tiles: list, from: T_FLOOR, to: T_LIQUID });
        w.k2Later(e, K.crack, () => { for (const i of list) if (w.tiles[i] === T_FLOOR) w.tiles[i] = T_LIQUID; w.emit({ t: 'swFall', tiles: list, tw: w.tw }); w.emit({ t: 'mapChanged' }); w.emit({ t: 'shake', v: 6 }); w.k2Later(e, K.t - 0.5, () => w.emit({ t: 'swLift', dur: 0.5 }), true); w.k2Later(e, K.t, () => { for (const i of list) if (w.tiles[i] === T_LIQUID) w.tiles[i] = T_FLOOR; w.emit({ t: 'swMend', tiles: list, tw: w.tw }); w.emit({ t: 'mapChanged' }); }, true); }, true); }); return K.wind; } },
  // 새끼들: 어미가 부르면 등 뒤에서 튀어나와 물수제비처럼 통통 뛰어온다 — 떨어지는 자리에서 들이받아 밀어낸다
  calves: { cd: 13, cd0: 3, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'swCalf') ? 0 : 1.5,
    start(w, e, p, mv, ph) { const K = C.calves, n = K.n[ph]; mv.t = K.wind + 0.4; w.emit({ t: 'swCall', id: e.id, dur: K.wind });
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * 0.22, () => { const a = k2ang(e, w.player) + (i - (n - 1) / 2) * 1.15;
        w.k2Obj({ kind: 'swCalf', src: e, x: e.x - e.dir * 10, y: e.y - 2, z: 26, x0: e.x - e.dir * 10, y0: e.y - 2, x1: e.x + Math.cos(a) * 46, y1: e.y + Math.sin(a) * 32, h0: 26, dir: Math.cos(a) >= 0 ? 1 : -1, q: 0, n: 0, seed: i, t: 30,
          tick(_, o) { const pl = w.player; o.q += DT; if (o.rest > 0) { if ((o.rest -= DT) > 0) return; o.q = 0; o.h0 = 0; o.x0 = o.x; o.y0 = o.y;
              if (o.n > K.hops[ph]) { o.out = true; const b = k2ang(e, o); o.x1 = o.x + Math.cos(b) * 90; o.y1 = o.y + Math.sin(b) * 60; o.dir = Math.cos(b) >= 0 ? 1 : -1; w.emit({ t: 'swSplat', x: o.x, y: o.y, small: true }); return; }
              const X = pl.x + (pl.walkVx || 0) * K.T * 0.6, Y = pl.y + (pl.walkVy || 0) * K.T * 0.6, d = Math.hypot(X - o.x, Y - o.y) || 1, s = Math.min(K.step, d), sp = d < 30 ? 0 : (o.seed - (n - 1) / 2) * 7, q = landNear(w, o.x + (X - o.x) / d * s - (Y - o.y) / d * sp, o.y + (Y - o.y) / d * s + (X - o.x) / d * sp, 60) || o; o.x1 = q.x; o.y1 = q.y; if (Math.abs(o.x1 - o.x) > 2) o.dir = o.x1 > o.x ? 1 : -1; w.emit({ t: 'swSplat', x: o.x, y: o.y, small: true }); }
            const T = o.out ? 0.6 : K.T, u = Math.min(1, o.q / T); o.u = u; o.x = o.x0 + (o.x1 - o.x0) * u; o.y = o.y0 + (o.y1 - o.y0) * u; o.z = o.out ? 170 * u ** 1.5 : o.h0 * (1 - u) + Math.sin(u * Math.PI) * K.h; if (u < 1) return; if (o.out) return false;
            o.n++; o.z = 0; o.rest = K.rest; w.emit({ t: 'swSplat', x: o.x, y: o.y }); if (w.k2Circle(e, o.x, o.y, K.r, K.k)) w.knockPlayer(e.x, e.y, K.push); } }); }); return K.wind; } },
  // 구름 강: 고래에게서 바깥으로 물이 흘러 섬 끝에서 폭포로 떨어진다 — 들어서면 떠밀려 간다 (단계마다 한 줄기씩 더)
  band: { cd: 12, cd0: 4, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'swRiver') ? 0 : 1.6,
    start(w, e, p, mv, ph) { const K = C.river, a0 = k2ang(e, p), n = K.n[ph], sd = w.rng.chance(0.5) ? 1 : -1; mv.t = K.wind + 0.35;
      for (let i = 0; i < n; i++) { const a = a0 + (i === 0 ? 0 : i === 1 ? sd : -sd) * K.spread, len = shore(w, e.x, e.y, a, 54, K.len); if (len < 60) continue;
        w.k2Obj({ kind: 'swRiver', src: e, x: e.x, y: e.y, a, from: K.from, len, w: K.w, t: K.wind + K.t[ph], cd: 0, tele: K.wind, seed: i, fall: isSky(w, e.x + Math.cos(a) * (len + 4), e.y + Math.sin(a) * (len + 4)),
          tick(_, o) { if (o.el < o.tele) { if (e.mv !== mv) return false; return; } if (!o.on) { o.on = true; if (!i) w.emit({ t: 'swRush', x: e.x, y: e.y, a, dur: K.t[ph] }); } if (o.t < 0.25) return; const pl = w.player, dx = pl.x - o.x, dy = pl.y - o.y, c = Math.cos(a), s = Math.sin(a), u = dx * c + dy * s; if (u < o.from || u > o.len + 8 || Math.abs(-dx * s + dy * c) > K.w / 2) return;
            const k = Math.min(1, (o.el - o.tele) / 0.25); shove(w, c * K.v * k * DT, s * K.v * k * DT); if ((o.cd -= DT) <= 0) { o.cd = K.tick; w.k2Hit(e, only(w), K.k, pl.x - c * 9, pl.y - s * 9, 'chill'); w.emit({ t: 'swJetHit', x: pl.x, y: pl.y, a }); } } }); }
      w.emit({ t: 'swStir', id: e.id, dur: K.wind }); return K.wind; } },
  // 물마루: 온 바다를 부른다 — 먼저 양옆에서 · 이어 위아래에서 물벽이 가운데로 쓸어 온다. 물벽마다 터진 틈이 하나 (3단계)
  tide: { cd: 23, cd0: 1.5, ph: 2, when: () => 3,
    start(w, e, p, mv) { const K = C.tide; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let i = 0; i < w.tiles.length; i++) if (w.tiles[i] === T_FLOOR) { const x = i % w.tw, y = Math.floor(i / w.tw); x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
      const cc = center(w, e), side = [], go = (axis, at) => { for (const d of [-1, 1]) { const v = axis ? { ax: 1, d, L: Math.min(230, d > 0 ? y1 * TILE - cc.y : cc.y - y0 * TILE), lo: Math.max(x0 * TILE, cc.x - 330) - cc.x, hi: Math.min(x1 * TILE, cc.x + 330) - cc.x } : { ax: 0, d, L: Math.min(330, d > 0 ? x1 * TILE - cc.x : cc.x - x0 * TILE), lo: Math.max(y0 * TILE, cc.y - 230) - cc.y, hi: Math.min(y1 * TILE, cc.y + 230) - cc.y };
        const pl = w.player, me = axis ? pl.x - cc.x : pl.y - cc.y, sg = w.rng.chance(0.5) ? 1 : -1, q = w.rng.range(50, 105) * sg, ok = (z) => [-14, 0, 14].every((k) => (axis ? land(w, cc.x + z + k, pl.y, 4) : land(w, pl.x, cc.y + z + k, 4))); v.gap = [me + q, me - q, me + 46 * sg, me - 46 * sg].find(ok) ?? me; v.at = at; side.push(v); } };
      go(0, K.wind); go(1, K.wind + K.second); mv.t = K.wind + K.second + 0.7; show(w, mv, 'tide', 3 / K.wind, null, 0); w.emit({ t: 'swHowl', id: e.id, dur: mv.t }); w.k2Later(e, K.wind - 0.05, () => { if (e.mv === mv) show(w, mv, 'tide', 7, [3, 7]); });
      side.forEach((v, i) => w.k2Obj({ kind: 'swTide', src: e, cx: cc.x, cy: cc.y, v, seed: i, f: 1, t: v.at + v.L / K.spd, gapW: K.gapW,
        tick(_, o) { const pl = w.player; if (o.el < v.at) { if (o.el < 0.4 && e.mv !== mv) return false; return; } if (!o.on) { o.on = true; w.emit({ t: 'swSurge', i }); w.emit({ t: 'shake', v: 3 }); } const D = v.L - (o.el - v.at) * K.spd; o.f = Math.max(0, D / v.L); if (o.hit) return; const al = v.ax ? pl.x - o.cx : pl.y - o.cy, ac = (v.ax ? pl.y - o.cy : pl.x - o.cx) * v.d;
          if (Math.abs(ac - D) < K.w / 2 + (pl.r || 5) && Math.abs(al - v.gap) > K.gapW / 2 - 2) { o.hit = true; if (w.k2Hit(e, only(w), K.k, pl.x + (v.ax ? 0 : v.d * 12), pl.y + (v.ax ? v.d * 12 : 0), 'chill')) w.knockPlayer(pl.x + (v.ax ? 0 : v.d * 20), pl.y + (v.ax ? v.d * 20 : 0), K.push); w.emit({ t: 'swJetHit', x: pl.x, y: pl.y, a: v.ax ? -v.d * Math.PI / 2 : v.d > 0 ? Math.PI : 0, big: true }); } } })); return 0; } },
};

const EXTRA = {
  // 배로 떨어졌다: 땅에 배를 붙인 채 꼬리만 파닥인다 → 지느러미로 밀고 떠오른다
  belly: {
    start(w, e, p, mv, ph) { mv.t = C.belly.t[ph]; e.takeK = C.belly.takeK; e.jumpH = 0; show(w, mv, 'belly', 9, [0, 6]); mv.turn = true; w.emit({ t: 'swBelly', id: e.id, dur: mv.t }); return 0; },
    tick(w, e, p, mv) { e.takeK = C.belly.takeK; if (mv.t < C.belly.up && !mv.up) { mv.up = true; e.takeK = 1; show(w, mv, 'belly', 7, null, 6); w.emit({ t: 'swRise', x: e.x, y: e.y }); } } },
};
export const WHALE_KIT = { gap: [0.45, 0.8], melee: { r: 66, t: 1.6, use: ['tail', 'push'] }, skills: SK, extra: EXTRA };
const kit = makeKit('whale', WHALE_KIT), baseTimers = kit.whaleTimers;
export const WhaleMethods = {
  ...kit,
  whaleTimers(e) { const S = baseTimers.call(this, e); if (e.kGone && e.mv?.k !== 'breach') hide(e, false); if (!e.mv) { if (e.jumpH > 0) e.jumpH = Math.max(0, e.jumpH - 260 * DT); if (e.takeK > 1) e.takeK = 1; } return S; }, // 끊겨도 숨은 채 · 뜬 채 남지 않게
};

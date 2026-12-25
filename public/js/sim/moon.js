// 95층 수호자 부서진 달의 기사 (highPriest.ownKit = 'moon' · u_moonKnight3 · 2026-12-24 다시 짬 · 사용자: 약간 느리지만 엄청 강력하게 · 동작이 절도 있게)
// 들고 · 멈추고 · 벤다 — 들어 올리는 빠르기는 언제나 같고 버티는 시간은 매번 다르다: 날이 번쩍하면 온다
// 벤 자리는 한 박자 뒤에 갈라진다 — 틈으로 밤하늘이 비쳤다가 깨진다 → 피했다고 그 자리에 서 있지 않는다
//   초승달 베기(한 번~세 번 · 셋째는 내려찍기) · 내려찍기(땅이 갈라져 달린다 → 도끼가 박혀 한참 뽑는다) · 자루 치기(붙으면 밀어내고 벤다)
//   달을 등지고 뛰기(하늘에서 멈췄다가 떨어진다 · 둘레가 뒤늦게 깨져 곁이 안전하다) · 달금(방을 가로지르는 금 → 도끼를 짚는 순간 세상이 어긋난다) · 도끼 던지기(내 등 뒤로 돌아 들어왔다가 부르면 돌아온다 · 그동안 맨손)
//   반달 심판(방의 절반씩 꺼진다) · 받아치기 자세(앞에서 치면 되받는다 · 등 뒤에서 치면 무너진다) · 그믐(2단계~ · 어둠 속 두 눈이 멈추면 벤다) · 달 떨어뜨리기(3단계 · 끝나면 무릎을 꿇는다)
// 그림 · 이펙트는 render/moonfx.js ('mk…' 사건 · k2Objs 의 mk 물건) · 싸움터는 render/moonground.js
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const MOON = {
  up: 0.34, hold: [[0.14, 0.42], [0.08, 0.32, 0.62], [0.05, 0.26, 0.56, 0.84]], scar: 0.72,
  cleave: { arc: 2.6, len: 104, k: 1.7, push: 120, step: 24, sk: 1.15, two: 0.5, gap: 0.3 },
  chop: { len: 88, w: 46, k: 2.3, stun: 0.55, run: 250, spd: 390, rk: 1.25, rw: 26, spread: 0.52, n: [1, 1, 3], stuck: [1.35, 1.2, 1.05] },
  haft: { wind: 0.27, len: 52, w: 36, k: 1.0, capK: 0.5, push: 84 },
  leap: { crouch: 0.42, rise: 0.3, h: 86, drop: 0.1, far: 130, r: 58, k: 2.3, ring: [58, 104], rk: 1.15, n: [1, 1, 2], stuck: [1.2, 1.1, 1] },
  cut: { w: 28, k: 1.7, every: 0.17, split: 0.56, n: [1, 2, 3], turn: [0, 1.35, -0.75] },
  throw: { out: 205, T: 0.5, hang: 0.5, turn: 1.0, back: 0.42, r: 25, k: 1.4, bk: 1.7, scar: 0.5, lw: 24 },
  judge: { wind: 0.5, lit: 0.86, gap: 0.98, r: 232, k: 2.0, n: [2, 2, 3], near: 58 },
  guard: { wind: 0.36, t: 1.9, take: 0.25, tele: 0.3, arc: 2.2, len: 112, k: 2.0, daze: 1.6 },
  night: { dim: 0.55, orbit: [0.5, 0.95], R: 104, w: 2.7, n: [3, 3, 4], len: 104, w2: 34, k: 1.6, dash: 0.13 },
  fall: { wind: 1.1, t: 1.8, r: 112, k: 3.0, boul: 8, spd: 125, br: 14, bk: 1.2, daze: 2.4 },
};
const C = MOON, TAU = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ga = (a, b) => Math.atan2((b.y - a.y) / GROUND_RY, b.x - a.x); // 땅의 각
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const pickOf = (w, L) => L[Math.min(L.length - 1, Math.floor(w.rng.range(0, L.length)))];
const hold = (w, ph) => pickOf(w, C.hold[ph]);
const hide = (e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const did = (e, k) => { (e.moonDid ||= {})[k] = true; };
const face = (w, e, mv) => { mv.ang = k2ang(e, w.player); mv.ga = ga(e, w.player); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; };
// 몸 장면: from 번째부터 fps 로 넘기다 to 번째에서 멈춘다
const pose = (w, mv, k, from = 0, fps = 11, to = 99, loop = null) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; mv.showTo = to; };
// 준비 장면 pre장을 up초에 넘기고 굳었다가 → 맞는 순간에 맞춰 사이 장면 n장으로 휘두르고 → 끝 자세에서 stay초 멈춰 선다
const swing = (w, e, mv, row, pre, wind, { up = C.up, n = 2, stay = 0.36, from = 0, end = 9 } = {}) => {
  const id = mv.sw = (mv.sw || 0) + 1, ok = () => e.mv === mv && mv.sw === id; mv.turn = true;
  pose(w, mv, row, from, (pre - from) / Math.min(up, wind - 0.06), pre - 1);
  w.k2Later(e, Math.max(0, wind - n / 36), () => { if (ok()) pose(w, mv, row, pre, 36, pre + n); });
  w.k2Later(e, wind + stay, () => { if (ok()) pose(w, mv, row, pre + n, end); });
};
// 벤 자리의 반너비: 가운데가 두껍고 끝으로 가늘어지는 초승달 (바깥 날 = r × 1.08 · 그림도 이것을 쓴다)
export const moonScar = (da, arc, r) => { const v = Math.abs(da) / arc; return v >= 0.5 ? 0 : r * 0.23 * Math.cos(Math.PI * v) ** 0.55; };
const inScar = (q, x, y, a, arc, r) => { const h = moonScar(wrap(ga({ x, y }, q) - a), arc, r), d = pd(q, x, y); return h > 1 && d < r * 1.08 + 4 && d > r * 1.08 - h * 2 - 4; };
// 내려앉은 자리 둘레의 벤 자국 다섯: 안에서 바깥으로 휘어 나가는 초승달 (사이로 빠져나갈 수 있다) → [가운데에서 벗어난 거리, 반너비]
export const moonWheel = (d, th, a0, r0, r1) => { let b = 99, bh = 0; for (let i = 0; i < 5; i++) { const v = ((((th - a0) / TAU - i / 5) % 1) + 1) % 1 / 0.235; if (v >= 1) continue; const h = (r1 - r0) * 0.30 * Math.sin(Math.PI * v) ** 0.6, q = Math.abs(d - (r0 + (r1 - r0) * (0.22 + 0.62 * v))); if (h > 1 && q / h < b) { b = q / h; bh = h; } } return bh ? [b, bh] : null; };
const track = (w, e, mv, until = 0.2) => { if (e.windT > until) face(w, e, mv); };
// 날에 비친 달빛이 닿을 땅을 밝힌다 (버티는 동안 나를 따라 돈다)
const glow = (w, e, mv, o) => w.k2Obj({ kind: 'mkGlow', src: e, x: e.x, y: e.y, a: o.shape === 'bar' ? mv.ang : mv.ga, t: o.T, ...o, tick(_, q) { if (e.mv !== mv) return false; q.x = e.x; q.y = e.y; q.a = o.shape === 'bar' ? mv.ang : mv.ga; } });
// 벤 자리: 열린 채 떨다가 T초 뒤에 깨진다
const scar = (w, e, o, test, k) => w.k2Obj({ kind: 'mkSlit', src: e, t: o.T + 0.46, ...o, tick(_, q) { if (q.done || q.el < q.T) return; q.done = true; w.k2Hit(e, test, k, q.x, q.y, null, { capK: 0.7 }); w.emit({ t: 'mkPop', x: q.x, y: q.y, o: q }); w.emit({ t: 'shake', v: q.shape === 'line' ? 5 : 6 }); } });
const slash = (w, e, mv, up) => { const K = C.cleave, x = e.x, y = e.y, a = mv.ga;
  if (w.k2Fan(e, x, y, a, K.arc, K.len, K.k)) { w.knockPlayer(x, y, K.push, { t: 0.2 }); mv.won = true; }
  w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'mkSwing', x, y, a, up, arc: K.arc, r: K.len });
  scar(w, e, { shape: 'arc', x, y, a, arc: K.arc, r: K.len, up, T: C.scar }, (q) => inScar(q, x, y, a, K.arc, K.len), K.sk); };
// 땅이 갈라지며 달려 나간다
const rift = (w, e, x, y, a) => { const K = C.chop, L = Math.max(30, w.rayLen(x, y, a, K.run)), c = Math.cos(a), s = Math.sin(a);
  w.k2Obj({ kind: 'mkRift', src: e, x, y, a, len: L, d: 0, t: L / K.spd + 1.5, tick(_, o) { const h = o.el * K.spd; o.d = Math.min(L, h); if (o.hit || h > L + 20) return; if (w.k2Hit(e, (q) => { const dx = q.x - x, dy = q.y - y, u = dx * c + dy * s; return u > h - 28 && u < h + 6 && Math.abs(-dx * s + dy * c) < K.rw / 2 + 5; }, K.rk, x + c * h, y + s * h, null, { capK: 0.7 })) { o.hit = true; w.player.flyT = 0.35; } } }); };
const chopHit = (w, e, mv, n) => { const K = C.chop, c = Math.cos(mv.ang), s = Math.sin(mv.ang);
  if (w.k2Seg(e, e.x, e.y, e.x + c * K.len, e.y + s * K.len, K.w, K.k)) { w.ccPlayer({ stun: K.stun }); mv.won = true; }
  const x = e.x + c * K.len * 0.45, y = e.y + s * K.len * 0.45; w.emit({ t: 'mkChop', x, y, a: mv.ang }); w.emit({ t: 'shake', v: 13 });
  for (let i = 0; i < n; i++) rift(w, e, x, y, mv.ang + (i - (n - 1) / 2) * K.spread); };
// 도끼가 땅에 박혔다: 뽑을 때까지가 빈틈
const stuck = (w, e, t) => { const d = e.dir; e.mv = null; e.kPluck = t; w.k2Start(e, w.player, 'moon', 'pluck'); e.dir = d; return true; };
// 달이 떨어진 순간 (기사가 맞아 기술이 끊겨도 달은 떨어진다)
function moonLand(w, e, o) { const K = C.fall; if (w.k2Circle(e, o.x, o.y, K.r, K.k)) { w.knockPlayer(o.x, o.y, 260); w.ccPlayer({ stun: 0.6 }); } w.emit({ t: 'mkMoonHit', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 18 });
  const a0 = w.rng.range(0, TAU); for (let i = 0; i < K.boul; i++) { const a = a0 + i / K.boul * TAU; w.k2Obj({ kind: 'mkBoul', src: e, i, x: o.x + Math.cos(a) * 24, y: o.y + Math.sin(a) * 16, a, t: 1.9, tick(_, q) { const X = q.x + Math.cos(a) * K.spd * DT, Y = q.y + Math.sin(a) * K.spd * DT * 0.8; if (w.wallAt?.(X, Y)) { w.emit({ t: 'mkRockHit', x: q.x, y: q.y }); return false; } q.x = X; q.y = Y; if (!q.hit && pd(w.player, X, Y) < K.br) { q.hit = true; if (w.k2Hit(e, (z) => z === w.player, K.bk, X, Y, null, { capK: 0.6 })) w.knockPlayer(X - Math.cos(a) * 9, Y - Math.sin(a) * 9, 120); } } }); } }

const SK = {
  // 초승달 베기: 한 걸음 내디디며 벤다 · 이어 벨 때마다 버티는 시간이 다르다 · 3단계의 셋째는 내려찍기
  cleave: { cd: 3, when: (w, e, p, d) => (d < 118 ? 3 : 0),
    start(w, e, p, mv, ph) { const K = C.cleave; mv.n = ph > 1 ? 3 : ph || w.rng.chance(K.two) ? 2 : 1; mv.i = 0; const T = C.up + hold(w, ph); mv.t = T + 1.4; face(w, e, mv); swing(w, e, mv, 'cleave', 4, T); glow(w, e, mv, { shape: 'arc', arc: K.arc, r: K.len, T }); return T; },
    tick(w, e, p, mv, el, ph) { const K = C.cleave; if (e.windT > 0) { track(w, e, mv); return; }
      if (!mv.hit) { mv.hit = true; mv.i++; mv.at = el; mv.t = 0.8; if (mv.i === 3) chopHit(w, e, mv, C.chop.n[ph]); else slash(w, e, mv, mv.i === 2); return; }
      if (mv.i < 3 && el < mv.at + 0.1 && pd(p, e.x, e.y) > 26) w.k2Move(e, e.x + Math.cos(mv.ang) * K.step / 0.1 * DT, e.y + Math.sin(mv.ang) * K.step / 0.1 * DT);
      if (mv.i >= mv.n) { if (mv.i === 3 && el > mv.at + 0.34) return stuck(w, e, C.chop.stuck[ph]); return; }
      if (el < mv.at + K.gap) return;
      const third = mv.i === 2, T = 0.3 + pickOf(w, C.hold[ph]); mv.hit = false; mv.t = T + 1.4; e.windT = e.windMax = T; face(w, e, mv); swing(w, e, mv, third ? 'chop' : 'back', third ? 4 : 3, T, { up: 0.28, from: third ? 1 : 0, stay: third ? 9 : 0.36 }); glow(w, e, mv, third ? { shape: 'bar', len: C.chop.len, w: C.chop.w, T } : { shape: 'arc', arc: K.arc, r: K.len, T }); } },
  // 내려찍기: 머리 위로 곧게 세워 버틴다 → 박히고 → 땅이 갈라져 달린다
  chop: { cd: 6.5, cd0: 0.8, when: (w, e, p, d) => (d < 160 ? 2.3 : 0.5) * (Math.abs(p.y - e.y) < Math.abs(p.x - e.x) * 1.1 + 20 ? 1 : 0.45),
    start(w, e, p, mv, ph) { const T = 0.4 + hold(w, ph) + 0.08; mv.t = T + 1; face(w, e, mv); swing(w, e, mv, 'chop', 4, T, { up: 0.4, stay: 9 }); glow(w, e, mv, { shape: 'bar', len: C.chop.len, w: C.chop.w, T }); return T; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0) { track(w, e, mv, 0.24); return; } if (!mv.hit) { mv.hit = true; mv.at = el; chopHit(w, e, mv, C.chop.n[ph]); return; } if (el > mv.at + 0.34) return stuck(w, e, C.chop.stuck[ph]); } },
  // 자루 치기: 붙어 있으면 자루 끝으로 가슴팍을 찔러 날 끝 거리로 밀어낸다 → 곧바로 벤다 (sim/flow.js)
  haft: { cd: 3.2, cd0: 0.5, when: (w, e, p, d) => (d < 56 ? 3 : 0),
    start(w, e, p, mv) { const T = C.haft.wind; mv.t = T + 0.34; face(w, e, mv); swing(w, e, mv, 'haft', 2, T, { up: 0.16, n: 1, stay: 0.24, end: 12 }); return T; },
    tick(w, e, p, mv) { const K = C.haft; if (e.windT > 0) { track(w, e, mv, 0.1); return; } if (mv.hit) return; mv.hit = true; const c = Math.cos(mv.ang), s = Math.sin(mv.ang); if (w.k2Seg(e, e.x, e.y, e.x + c * K.len, e.y + s * K.len, K.w, K.k, null, { capK: K.capK })) { mv.won = true; w.knockPlayer(e.x, e.y, K.push, { t: 0.22 }); } w.emit({ t: 'mkHaft', x: e.x + c * 34, y: e.y + s * 34, a: mv.ang, won: mv.won }); w.emit({ t: 'shake', v: mv.won ? 6 : 3 }); } },
  // 달을 등지고 뛰기: 솟구쳐 하늘에서 멈춘다 → 멈춘 순간의 내 자리로 떨어진다 → 둘레가 뒤늦게 깨진다 (곁은 안전하다)
  leap: { cd: 9, cd0: 2, when: (w, e, p, d) => (d > 90 ? 3 : 0.8),
    start(w, e, p, mv, ph) { mv.t = 14; mv.st = 'crouch'; mv.n = C.leap.n[ph]; mv.i = 0; mv.turn = true; pose(w, mv, 'leap', 0, 3 / (C.leap.crouch * 0.7), 2); w.emit({ t: 'mkCrouch', x: e.x, y: e.y, dur: C.leap.crouch }); mv.T = C.leap.crouch; return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.leap, u = el - (mv.at || 0);
      if (mv.st === 'crouch') { face(w, e, mv); if (u < mv.T) return; mv.st = 'rise'; mv.at = el; mv.x = e.x; mv.y = e.y; const L = Math.max(0, Math.min(K.far, Math.hypot(p.x - e.x, p.y - e.y) * 0.62)), R = L > 4 ? w.k2Ray(e, mv.ang, L) : 0; mv.tx = e.x + Math.cos(mv.ang) * R; mv.ty = e.y + Math.sin(mv.ang) * R; pose(w, mv, 'leap', 3, 11, 3); w.emit({ t: 'mkJump', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 6 }); return; }
      if (mv.st === 'rise') { const k = Math.min(1, u / K.rise), q = Math.sin(k * Math.PI / 2); e.jumpH = K.h * q; e.invulnT = 0.2; e.x = mv.x + (mv.tx - mv.x) * q; e.y = mv.y + (mv.ty - mv.y) * q; if (k < 1) return;
        mv.st = 'hang'; mv.at = el; const T = 0.34 + hold(w, ph), s = w.k2Spot(p.x, p.y, 14) || { x: e.x, y: e.y }; mv.lx = s.x; mv.ly = s.y; e.windT = e.windMax = T; pose(w, mv, 'leap', 4, 6, 99, [4, 7]); w.k2Obj({ kind: 'mkHang', src: e, x: e.x, y: e.y, h: K.h, tx: s.x, ty: s.y, r: K.r, T, t: T + K.drop, tick() { return e.mv === mv; } }); w.emit({ t: 'mkStill' }); return; }
      if (mv.st === 'hang') { e.jumpH = K.h; e.invulnT = 0.2; if (e.windT > 0) return; mv.st = 'drop'; mv.at = el; mv.x = e.x; mv.y = e.y; e.dir = mv.lx >= e.x ? 1 : -1; pose(w, mv, 'land', 0, 1, 0); return; }
      if (mv.st === 'drop') { const k = Math.min(1, u / K.drop); e.jumpH = K.h * (1 - k * k); e.x = mv.x + (mv.lx - mv.x) * k; e.y = mv.y + (mv.ly - mv.y) * k; if (k < 1) return; e.jumpH = 0; e.invulnT = 0; mv.st = 'land'; mv.at = el; pose(w, mv, 'land', 0, 12, 2);
        const x = e.x, y = e.y; if (w.k2Circle(e, x, y, K.r, K.k)) { w.knockPlayer(x, y, 150, { t: 0.2 }); p.flyT = 0.4; mv.won = true; } w.emit({ t: 'mkLand', x, y, r: K.r }); w.emit({ t: 'shake', v: 14 });
        const a0 = w.rng.range(0, TAU); scar(w, e, { shape: 'wheel', x, y, a: a0, r0: K.ring[0], r: K.ring[1], T: C.scar }, (q) => { const m = moonWheel(pd(q, x, y), ga({ x, y }, q), a0, K.ring[0], K.ring[1]); return m && m[0] * m[1] < m[1] + 4; }, K.rk); return; }
      if (u < 0.36) return; if (++mv.i < mv.n) { mv.st = 'crouch'; mv.at = el; mv.T = 0.26; pose(w, mv, 'leap', 0, 12, 2); return; } return stuck(w, e, K.stuck[ph]); } },
  // 달금: 낮게 도사렸다가 한 번 긋는다 → 방 끝에서 끝까지 금이 간다 (단계마다 하나 더) → 도끼를 짚는 순간 세상이 어긋난다
  cut: { cd: 9, cd0: 1.5, when: (w, e, p, d) => (d > 60 ? 2.3 : 0.9),
    start(w, e, p, mv, ph) { const T = C.up + hold(w, ph); mv.t = 14; mv.n = C.cut.n[ph]; mv.L = []; face(w, e, mv); swing(w, e, mv, 'cut', 4, T, { stay: 99 }); return T; },
    tick(w, e, p, mv, el) { const K = C.cut; if (e.windT > 0) { track(w, e, mv); return; } if (mv.at == null) { mv.at = el; mv.S = el + (mv.n - 1) * K.every + K.split; mv.a0 = mv.ang; w.emit({ t: 'mkSwing', x: e.x, y: e.y, a: mv.ga, arc: 2.9, r: 66 }); w.emit({ t: 'shake', v: 5 }); }
      if (mv.L.length < mv.n && el >= mv.at + mv.L.length * K.every) { const q = ahead(w, 0.06), a = mv.a0 + K.turn[mv.L.length], x = q.x, y = q.y, L1 = w.rayLen(x, y, a, 460), L0 = w.rayLen(x, y, a + Math.PI, 460), c = Math.cos(a), s = Math.sin(a), T = mv.S - el, A = [x - c * L0, y - s * L0], B = [x + c * L1, y + s * L1]; mv.L.push(a);
        w.k2Obj({ kind: 'mkLine', src: e, i: mv.L.length, x, y, a, x1: A[0], y1: A[1], x2: B[0], y2: B[1], w: K.w, T, t: T + 0.62, tick(_, o) { if (o.done || o.el < o.T) return; o.done = true; w.k2Seg(e, A[0], A[1], B[0], B[1], K.w, K.k, 'bleed'); } }); w.emit({ t: 'mkEtch', x, y }); }
      if (!mv.up && el > mv.S - 0.24) { mv.up = true; pose(w, mv, 'cut', 9, 12, 9); } if (el < mv.S) return; if (!mv.done) { mv.done = true; mv.dn = el; pose(w, mv, 'cut', 10, 12, 11); w.emit({ t: 'mkThud', x: e.x + e.dir * 14, y: e.y, n: mv.n }); w.emit({ t: 'shake', v: 10 }); } if (el > mv.dn + 0.5) return false; } },
  // 도끼 던지기: 날아가 허공에 걸린 채 내 등 뒤로 돌아 들어온다 → 부르면 곧장 돌아온다 (2단계부터 지나온 길이 갈라진다) · 돌아올 때까지 맨손
  throw: { cd: 11, cd0: 3, when: (w, e, p, d) => (d > 84 ? 2.4 : 0.3),
    start(w, e, p, mv, ph) { const T = C.up + hold(w, ph); mv.t = 14; face(w, e, mv); swing(w, e, mv, 'throw', 4, T, { n: 0, stay: 99 }); return T; },
    tick(w, e, p, mv, el, ph) { const K = C.throw; if (e.windT > 0) { track(w, e, mv); return; } if (mv.back) return;
      if (!mv.hit) { mv.hit = true; mv.at = el; e.takeK = 1.2; const x0 = e.x + e.dir * 12, y0 = e.y, a = mv.ang, L = Math.max(56, w.rayLen(x0, y0, a, K.out) - 8), H = K.hang + hold(w, ph) * 0.6; w.emit({ t: 'mkFling', x: x0, y: y0 - 26, a });
        const ax = w.k2Obj({ kind: 'mkAxe', src: e, x: x0, y: y0, a, st: 'out', t: 9, cd: 0, H, tick(_, o) { const pl = w.player; if (e.mv !== mv) { return false; } let k = K.k;
          if (o.st === 'out') { const u = Math.min(1, o.el / K.T), q = Math.sin(u * Math.PI / 2); o.x = x0 + Math.cos(a) * L * q; o.y = y0 + Math.sin(a) * L * q; if (u >= 1) { o.st = 'hang'; o.at = o.el; } }
          else if (o.st === 'hang') { const u = o.el - o.at; k = 0; if (u < H - 0.26) { const th = Math.atan2(o.y - e.y, o.x - e.x), wn = k2ang(e, pl), d = wrap(wn - th), R0 = Math.hypot(o.x - e.x, o.y - e.y), R1 = Math.min(K.out + 20, Math.max(90, Math.hypot(pl.x - e.x, pl.y - e.y) + 58)), nt = th + Math.sign(d) * Math.min(Math.abs(d), K.turn * Math.min(1, u * 4) * DT * 1.6), nr = R0 + Math.max(-90 * DT, Math.min(90 * DT, R1 - R0)), X = e.x + Math.cos(nt) * nr, Y = e.y + Math.sin(nt) * nr; if (!w.wallAt?.(X, Y)) { o.x = X; o.y = Y; } } else if (!o.gl) { o.gl = true; w.emit({ t: 'mkGlint', x: o.x, y: o.y - 14 }); } if (u >= H) { o.st = 'back'; o.at = o.el; o.bx = o.x; o.by = o.y; w.emit({ t: 'mkPull', x: o.x, y: o.y }); if (ph) { const X = o.x, Y = o.y, EX = e.x, EY = e.y; scar(w, e, { shape: 'line', x: (X + EX) / 2, y: (Y + EY) / 2, x1: X, y1: Y, x2: EX, y2: EY, w: K.lw, T: K.back + K.scar }, (q) => { const vx = EX - X, vy = EY - Y, v = Math.max(0, Math.min(1, ((q.x - X) * vx + (q.y - Y) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(q.x - X - vx * v, q.y - Y - vy * v) < K.lw / 2 + 5; }, 1.1); } } }
          else { const u = Math.min(1, (o.el - o.at) / K.back), q = u * u; k = K.bk; o.x = o.bx + (e.x + e.dir * 10 - o.bx) * q; o.y = o.by + (e.y - o.by) * q; if (u >= 1) { mv.back = true; mv.t = 0.42; e.takeK = 1; pose(w, mv, 'catch', 0, 11); w.emit({ t: 'mkCatch', x: e.x + e.dir * 14, y: e.y - 34 }); return false; } }
          o.cd -= DT; if (k && o.cd <= 0 && pd(pl, o.x, o.y) < K.r) { o.cd = 0.6; w.k2Hit(e, (q) => q === pl, k, o.x, o.y, 'bleed', { capK: o.st === 'back' ? 1 : 0.75 }); } } }); mv.ax = ax; return; }
      if (!mv.call && el > mv.at + 0.26) { mv.call = true; pose(w, mv, 'call', 0, 5, 99, 'all'); } } },
  // 반달 심판: 도끼 끝에 걸린 달이 차는 쪽 — 그 절반의 땅이 통째로 꺼진다. 경계는 언제나 내 가까이에 있다
  judge: { cd: 14, cd0: 5, when: () => 1.8,
    start(w, e, p, mv, ph) { const K = C.judge, d = Math.max(20, pd(p, e.x, e.y)), th = ga(e, p); mv.n = K.n[ph]; mv.i = 0; mv.t = 14; mv.x = e.x; mv.y = e.y; mv.turn = true; mv.a0 = th + (w.rng.chance(0.5) ? 1 : -1) * Math.acos(Math.min(1, K.near / d)); pose(w, mv, 'judge', 0, 4 / (K.wind * 0.8), 3); w.emit({ t: 'mkOrb', id: e.id, dur: K.wind + K.lit + (mv.n - 1) * K.gap + 0.4 }); mv.nx = K.wind; return 0; },
    tick(w, e, p, mv, el) { const K = C.judge; if (mv.i < mv.n && el >= mv.nx) { const i = mv.i++, a = mv.a0 + i * Math.PI + (i === 2 ? Math.PI / 2 : 0), T = i ? K.gap : K.lit, x = mv.x, y = mv.y; mv.nx = el + T; mv.sa = a; if (i) pose(w, mv, 'judge', 1, 9, 3);
          w.k2Obj({ kind: 'mkHalf', src: e, x, y, a, r: K.r, T, t: T + 0.55, tick(_, o) { if (o.done || o.el < T) return; o.done = true; w.k2Hit(e, (q) => { const dx = q.x - x, dy = (q.y - y) / GROUND_RY; return Math.hypot(dx, dy) < K.r && dx * Math.cos(a) + dy * Math.sin(a) > 1; }, K.k, x, y); w.emit({ t: 'mkHalfHit', x, y, a, r: K.r }); w.emit({ t: 'shake', v: 12 }); } });
          w.k2Later(e, T - 0.07, () => { if (e.mv !== mv) return; e.dir = Math.cos(a) >= 0 ? 1 : -1; pose(w, mv, 'judge', 4, 34, 6); }); return; }
      if (mv.i >= mv.n && el > mv.nx + 0.5) return false; } },
  // 받아치기 자세: 달 조각이 앞을 막아선다 — 앞에서 치면 되받아 벤다 · 등 뒤에서 치면 자세가 무너진다
  guard: { cd: 13, cd0: 4, when: (w, e, p, d) => (d < 96 ? 2 : 0),
    start(w, e, p, mv) { mv.t = 14; mv.turn = true; face(w, e, mv); pose(w, mv, 'guard', 0, 7, 99, null); w.emit({ t: 'mkGuard', x: e.x + e.dir * 22, y: e.y - 20 }); mv.T = C.guard.wind + C.guard.t; return 0; },
    tick(w, e, p, mv, el) { const K = C.guard; if (el < K.wind) { mv.hp = e.hp; return; } if (!mv.lp) { mv.lp = true; pose(w, mv, 'guard', 2, 7, 99, [2, 6]); }
      if (mv.ct != null) { if (mv.cd1) { return el < mv.ct + 0.5 ? undefined : false; } if (e.windT > 0) return; mv.cd1 = true; if (w.k2Fan(e, e.x, e.y, mv.ga, K.arc, K.len, K.k)) { w.knockPlayer(e.x, e.y, 200, { t: 0.24 }); p.flyT = 0.4; mv.won = true; } w.emit({ t: 'shake', v: 12 }); const x = e.x, y = e.y, a = mv.ga; w.emit({ t: 'mkSwing', x, y, a, up: true, arc: K.arc, r: K.len }); scar(w, e, { shape: 'arc', x, y, a, arc: K.arc, r: K.len, up: true, T: C.scar }, (q) => inScar(q, x, y, a, K.arc, K.len), 1.1); return; }
      e.takeK = K.take; if (e.hp < (mv.hp ?? e.hp)) { if ((p.x - e.x) * e.dir > -4) { e.takeK = 1; face(w, e, mv); mv.ct = el + K.tele; e.windT = e.windMax = K.tele; swing(w, e, mv, 'back', 3, K.tele, { up: 0.12, stay: 0.4 }); w.emit({ t: 'mkClang', x: e.x + e.dir * 24, y: e.y - 22 }); return; } e.takeK = 1; e.mv = null; w.emit({ t: 'mkBreak', x: e.x + e.dir * 22, y: e.y }); e.kDaze = K.daze; w.k2Start(e, p, 'moon', 'dazed'); return true; } mv.hp = e.hp; if (el > mv.T) return false; } },
  // 그믐: 몸의 빛을 끄면 방이 어두워진다 — 어둠 속 두 눈이 나를 감아 돌다 멈추면 벤다 · 다 베고 나면 도끼를 짚고 숨을 고른다
  night: { cd: 17, cd0: 1, ph: 1, when: () => 2.4,
    start(w, e, p, mv) { did(e, 'night'); mv.t = 14; mv.st = 'dim'; mv.i = 0; pose(w, mv, 'night', 0, 8, 3); w.emit({ t: 'mkDim', x: e.x, y: e.y }); return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.night, u = el - (mv.at || 0), n = K.n[ph];
      const turn = () => { mv.st = 'turn'; mv.at = el; mv.T = w.rng.range(K.orbit[0], K.orbit[1]); mv.w = (w.rng.chance(0.5) ? 1 : -1) * K.w; mv.th = ga(p, e); hide(e, true); };
      if (mv.st === 'dim') { if (el < K.dim) return; mv.N = w.k2Obj({ kind: 'mkNight', src: e, x: p.x, y: p.y, t: 30, tick(_, o) { o.x = w.player.x; o.y = w.player.y; if (e.mv !== mv || mv.st === 'out') o.t = Math.min(o.t, 0.5); } }); turn(); return; }
      if (mv.st === 'turn' || mv.st === 'wait') hide(e, true);
      if (mv.st === 'turn') { mv.th += mv.w * Math.min(1, u * 5) * DT; const X = p.x + Math.cos(mv.th) * K.R, Y = p.y + Math.sin(mv.th) * K.R * GROUND_RY, s = w.k2Spot(X, Y, 12); if (s && Math.hypot(s.x - X, s.y - Y) < 40) { const v = Math.min(1, 12 * DT); e.x += (s.x - e.x) * v; e.y += (s.y - e.y) * v; } else mv.w = -mv.w; e.dir = p.x >= e.x ? 1 : -1; if (u < mv.T) return; mv.st = 'wait'; mv.at = el; mv.T = 0.3 + hold(w, ph) * 0.8; mv.gl = false; w.emit({ t: 'mkHush' }); return; }
      if (mv.st === 'wait') { if (!mv.gl && u > mv.T - 0.24) { mv.gl = true; mv.q = ahead(w, 0.2); w.emit({ t: 'mkGlint', x: e.x + e.dir * 3, y: e.y - 40, eye: true }); } if (u < mv.T) return; const q = mv.q, a = k2ang(e, q), L = Math.max(40, Math.min(w.k2Ray(e, a, 300), Math.hypot(q.x - e.x, q.y - e.y) + K.len)); mv.ang = a; mv.ga = ga(e, q); mv.x0 = e.x; mv.y0 = e.y; mv.x1 = e.x + Math.cos(a) * L; mv.y1 = e.y + Math.sin(a) * L; e.dir = Math.cos(a) >= 0 ? 1 : -1; mv.turn = true; hide(e, false); e.invulnT = 0.2; pose(w, mv, 'dash', 0, 14, 1); mv.st = 'dash'; mv.at = el;
        if (w.k2Seg(e, mv.x0, mv.y0, mv.x1, mv.y1, K.w2, K.k, 'bleed', { capK: 0.85 })) mv.won = true; const [X1, Y1, X2, Y2] = [mv.x0, mv.y0, mv.x1, mv.y1]; scar(w, e, { shape: 'line', x: (X1 + X2) / 2, y: (Y1 + Y2) / 2, x1: X1, y1: Y1, x2: X2, y2: Y2, w: 26, T: C.scar, quick: true }, (q2) => { const vx = X2 - X1, vy = Y2 - Y1, v = Math.max(0, Math.min(1, ((q2.x - X1) * vx + (q2.y - Y1) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(q2.x - X1 - vx * v, q2.y - Y1 - vy * v) < 18; }, 1.05); w.emit({ t: 'mkDash', x: X1, y: Y1, a }); w.emit({ t: 'shake', v: 7 }); return; }
      if (mv.st === 'dash') { const k = Math.min(1, u / K.dash); e.x = mv.x0 + (mv.x1 - mv.x0) * k; e.y = mv.y0 + (mv.y1 - mv.y0) * k; if (u < K.dash + 0.2) return; if (++mv.i < n) return turn(); mv.st = 'out'; mv.at = el; hide(e, false); pose(w, mv, 'rest', 0, 7, 99, 'all'); return; }
      if (mv.st === 'out' && u > 0.3) return false; } },
  // 달 떨어뜨리기: 뒤에 떠 있던 반쪽 달을 끌어내린다 — 큰 그림자 밖으로 · 깨진 조각이 사방으로 구른다 · 끝나면 무릎을 꿇는다
  fall: { cd: 26, cd0: 1, ph: 2, when: () => 5,
    start(w, e, p, mv) { did(e, 'fall'); if ((e.bphase || 0) > 1) did(e, 'night'); const K = C.fall, A = w.k2Spot(p.x, p.y, 10) || p; mv.t = 14; mv.x = A.x; mv.y = A.y; mv.turn = true; pose(w, mv, 'sky', 0, 5 / (K.wind * 0.8), 4); w.k2Obj({ kind: 'mkMoon', src: e, x: A.x, y: A.y, r: K.r, fall: K.wind + K.t, t: K.wind + K.t + 0.12, tick(_, o) { if (o.done || o.el < o.fall) return; o.done = true; moonLand(w, e, o); } }); return 0; },
    tick(w, e, p, mv, el) { const K = C.fall, T = K.wind + K.t; if (!mv.s1 && el > K.wind) { mv.s1 = true; pose(w, mv, 'sky', 5, 6, 99, [5, 7]); } if (!mv.s2 && el > T - 0.3) { mv.s2 = true; pose(w, mv, 'sky', 7, 9, 8); } if (el > T + 0.4) { e.mv = null; e.kDaze = K.daze; w.k2Start(e, p, 'moon', 'dazed'); return true; } } },
};
const EXTRA = {
  // 박힌 도끼 뽑기 (받는 피해 ×1.25)
  pluck: { start(w, e, p, mv) { mv.t = e.kPluck || 1.2; mv.T = mv.t; e.takeK = 1.25; pose(w, mv, 'pluck', 0, 9.8 / mv.t); w.emit({ t: 'mkStuck', x: e.x + e.dir * 31, y: e.y + 9, dur: mv.t }); return 0; }, tick(w, e, p, mv, el) { e.takeK = 1.25; if (!mv.fr && el > mv.T * 0.8) { mv.fr = true; w.emit({ t: 'mkFree', x: e.x + e.dir * 31, y: e.y + 9 }); } } },
  dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 1.6; e.takeK = 1.4; pose(w, mv, 'dazed', 0, 7, 99, 'all'); w.emit({ t: 'rtDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } },
};
export const MOON_KIT = { gap: [0.36, 0.68], melee: { r: 60, t: 1.5, use: ['haft', 'cleave'] }, skills: SK, extra: EXTRA,
  idle(w, e, p) { const ph = Math.min(2, e.bphase || 0), D = e.moonDid || {}, k = ph >= 2 && !D.fall ? 'fall' : ph >= 1 && !D.night ? 'night' : null; if (!k || e.windT > 0 || e.k2Next || p.down) return false; return w.k2Start(e, p, 'moon', k); } }; // 단계가 바뀌면 그 단계의 큰 기술부터
const kit = makeKit('moon', MOON_KIT);
export const MoonMethods = {
  ...kit,
  moonTimers(e) { const S = kit.moonTimers.call(this, e); if (e.kGone && e.mv?.k !== 'night') { e.kGone = false; e.invulnT = 0; } if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; if (!e.mv && e.jumpH) e.jumpH = 0; return S; },
};

// 100층 마지막 주인 일식의 왕 (lastKing.ownKit = 'ecl' · u_eclipseKing3 · 2026-12-25 다시 짬 · 사용자: 마지막이니까 엄청나게 강력하고 위엄 있게)
// 빛이 타오르면 그늘로 · 어둠이 덮이면 빛으로 · 해를 잃으면 몰아쳐라
// 해는 왕의 등 뒤에 있는 하나뿐이다 — 부리면 등에서 떠나고(e.sunOff) 일이 끝나면 돌아온다 · 검은 해를 떨구면 잃는다(e.sunLost) → 무릎을 꿇었다가 새벽에 되찾는다
//   칼: 해 가르기(벤 자리에 불길이 남는다) · 꽂기(햇살 여덟 갈래가 번갈아 터지고 남은 불길도 함께 솟는다) · 물러서라(손바닥) · 꿰뚫기(2단계~ · 왕이 지나간 길을 해가 뒤따라 굴러 온다)
//   해: 홍염 다리(두 발이 솟고 → 다리가 무너진다) · 해와 달(나를 사이에 두고 겹친다) · 일식 걸음(해가 삼켰다 내 곁에서 뱉는다) · 타오르는 해(왕의 그림자 속만 멀쩡하다)
//   왕관의 칼날 다섯(나를 에워싸고 차례로 꿰뚫는다) · 개기일식(2단계~ · 빛 웅덩이가 옮겨 다닌다) · 왕의 그림자(2단계~ · 왕의 칼을 한 박자 늦게 맞은편에서 똑같이 따라 한다)
//   검은 해 강하(3단계 · 끌어당기다 터지며 검은 조각 셋이 꽂힌다) → 무릎 → 새벽(지평선에서 빛이 밀려온다 · 조각이나 왕의 그늘 뒤로)
// 그림 · 이펙트는 render/eclipsefx.js ('ek…' 사건 · k2Objs 의 ek 물건) · 싸움터는 render/sunground.js
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang, kPose as pose, kSwing as swing } from './kit2.js';

export const ECL = {
  up: 0.46, hold: [[0.1, 0.28], [0.06, 0.2, 0.34], [0.04, 0.16, 0.3]], sunZ: 48, sunR: 13,
  slash: { arc: 2.7, len: 116, k: 1.9, push: 100, step: 16, two: [0.45, 1, 1], gap: 0.24 },
  fire: { d: 104, t: 3.4, w: 12, k: 0.6, every: 0.6, pop: 0.42, pw: 27, pk: 1.2 },
  plunge: { off: 25, r: 46, k: 2.1, n: [1, 2, 3], rays: 8, len: 215, w: 17, lag: 0.54, rk: 1.4 },
  pulse: { wind: 0.28, r: 66, k: 1.0, push: 150 },
  arch: { n: [3, 4, 5], gap: [0.46, 0.4, 0.34], half: 58, r: 25, tele: 0.56, up: 0.4, k: 1.4, fk: 1.6, w: 26 },
  crown: { n: 5, R: 88, gather: 0.6, wait: 0.2, every: [0.36, 0.3, 0.25], lock: 0.16, spd: 640, w: 15, over: 70, k: 1.3, rounds: [1, 1, 2] },
  flare: { bow: 0.62, rise: 1.6, turn: 1.15, swing: 1.25, n: [1, 2, 3], hw: 27, grow: 0.06, len: 250, k: 2.3 },
  step: { eat: 0.4, spd: 340, max: 0.75, spit: 0.2, near: 60 },
  twins: { R: 118, fly: 0.36, hold: 0.46, rush: 0.16, r: 58, k: 2.0, n: [1, 2, 2], sparks: [0, 0, 8] },
  eclipse: { up: 0.7, dim: 0.45, r: 40, pools: 3, bite: 1.35, move: 1.4, rounds: [2, 2, 3], k: 2.4 },
  shades: { rise: 0.5, lag: 0.62, n: [2, 2, 3], life: 12 },
  thrust: { len: 190, w: 34, k: 1.8, dash: 0.16, lag: 0.4, roll: 0.36, sr: 19, sk: 1.3 },
  fall: { reach: 0.85, drop: 0.75, pull: 1.9, force: 48, r: 132, k: 3.0, shards: 3, sr: 92, daze: 3.2 },
  dawn: { rise: 1.0, spd: 235, h: 16, king: 22, len: 230, k: 2.2 },
};
const C = ECL, TAU = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ga = (a, b) => Math.atan2((b.y - a.y) / GROUND_RY, b.x - a.x); // 땅의 각
const ahead = (w, t) => { const pl = w.player; return { x: pl.x + (pl.walkVx || 0) * t, y: pl.y + (pl.walkVy || 0) * t }; };
const pick = (w, L) => L[Math.min(L.length - 1, Math.floor(w.rng.range(0, L.length)))], sgn = (w) => (w.rng.chance(0.5) ? 1 : -1);
const hold = (w, ph) => pick(w, C.hold[ph]), ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
const did = (e, k) => { (e.eclDid ||= {})[k] = true; };
const face = (w, e, mv, q = w.player) => { mv.ang = k2ang(e, q); mv.ga = ga(e, q); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; };
const track = (w, e, mv, until = 0.2) => { if (e.windT > until) face(w, e, mv); };
const hide = (e, on) => { e.kGone = on; e.invulnT = on ? 0.3 : 0; };
const objs = (w, k) => (w.k2Objs || []).filter((o) => o.kind === k && o.t > 0), shade = (w) => objs(w, 'ekShade').find((o) => o.st !== 'sink');
const seg = (q, x1, y1, x2, y2) => { const vx = x2 - x1, vy = y2 - y1, u = Math.max(0, Math.min(1, ((q.x - x1) * vx + (q.y - y1) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(q.x - x1 - vx * u, q.y - y1 - vy * u); };
// 싸움터 안쪽의 걸을 수 있는 자리
const spot = (w, x, y, m = 26) => { const c = w.climb?.center; if (c) { const d = pd({ x, y }, c.x, c.y), R = 320 - m; if (d > R) { x = c.x + (x - c.x) * R / d; y = c.y + (y - c.y) * R / d; } } return w.k2Spot(x, y, 10) || { x, y }; };
// ── 등에서 떠난 해: 자리(x, y) · 높이 z · 반지름 r · hot 하얗게 달아오른 정도 — 끝나면 등 뒤로 돌아온다
const sunOut = (w, e, mode, tick, o = {}) => { e.sunOff = true; return w.k2Obj({ kind: 'ekSun', src: e, mode, x: e.x, y: e.y, z: C.sunZ, r: C.sunR, hot: 0, t: 40, ...o, tick(_, q) { const r = tick(q); if (r === false) sunHome(w, e, q); return r; } }); };
const sunHome = (w, e, q) => { if (e.sunLost) return; e.sunOff = false; w.emit({ t: 'ekHome', id: e.id, x: q.x, y: q.y, z: q.z, r: q.r }); };
const glide = (q, x, y, z, r, k) => { q.x += (x - q.x) * k; q.y += (y - q.y) * k; q.z += (z - q.z) * k; q.r += (r - q.r) * k; };
// ── 왕의 그림자 속인가: 발치에서 th 쪽으로 길게 눕는다
export const inCast = (q, e, th) => { const K = C.flare, dx = q.x - e.x, dy = (q.y - e.y) / GROUND_RY, al = dx * Math.cos(th) + dy * Math.sin(th), sd = Math.abs(-dx * Math.sin(th) + dy * Math.cos(th)); return Math.hypot(dx, dy) < 26 || (al > -14 && al < K.len && sd < K.hw + Math.max(0, al) * K.grow + 3); };
// ── 벤 자리에 남는 불길: 칼끝이 지나간 활 모양으로 탄다 · 왕이 칼을 꽂으면 함께 솟는다
const onFire = (o, q, h) => { const d = pd(q, o.x, o.y), da = Math.abs(wrap(ga(o, q) - o.a)); return Math.abs(d - o.d) < h + 4 && da < o.arc * 0.46; };
const fire = (w, e, x, y, a, up) => { const K = C.fire; w.k2Obj({ kind: 'ekFire', src: e, x, y, a, arc: C.slash.arc, d: K.d, up, cd: 0.45, t: K.t, tick(_, o) {
  if (o.pop != null) { o.pop -= DT; if (o.pop <= 0 && !o.done) { o.done = true; o.t = 0.5; w.k2Hit(e, (q) => onFire(o, q, K.pw), K.pk, null, null, 'burn', { capK: 0.7 }); w.emit({ t: 'ekFirePop', x: o.x, y: o.y, a: o.a, arc: o.arc, d: o.d }); } return; }
  o.cd -= DT; if (o.cd <= 0 && o.t > 0.3 && w.k2Hit(e, (q) => onFire(o, q, K.w), K.k, null, null, 'burn', { capK: 0.4 })) o.cd = K.every; } }); };
// ── 칼 세 가지: 왕도 · 왕의 그림자도 이것으로 친다 (s = { x, y, ang, ga } · o = 덜 아프게)
const cutHit = (w, e, s, up, o = {}) => { const K = C.slash; let hit = false; if (w.k2Fan(e, s.x, s.y, s.ga, K.arc, K.len, K.k, null, o)) { w.knockPlayer(s.x, s.y, K.push, { t: 0.2 }); hit = true; } w.emit({ t: 'ekCut', x: s.x, y: s.y, a: s.ga, arc: K.arc, r: K.len, up, dark: !!o.capK }); w.emit({ t: 'shake', v: o.capK ? 4 : 8 }); return hit; };
const rays = (w, e, x, y, a0, n, o = {}) => { const K = C.plunge; for (let i = 0; i < n; i++) w.k2Later(e, i * K.lag, () => w.k2Obj({ kind: 'ekRays', src: e, x, y, a: a0 + (i % 2 ? Math.PI / K.rays : 0), n: K.rays, len: K.len, w: K.w, T: K.lag, dark: !!o.capK, t: K.lag + 0.5, tick(_, q) { if (q.done || q.el < K.lag) return; q.done = true; w.k2Hit(e, (z) => { const d = pd(z, x, y); if (d < 20 || d > K.len) return false; const v = (wrap(ga({ x, y }, z) - q.a) / TAU * K.rays + K.rays * 4) % 1, da = Math.min(v, 1 - v) * TAU / K.rays; return Math.sin(Math.min(1.4, da)) * d < K.w / 2 + 4; }, K.rk, x, y, 'burn', { capK: 0.75, ...o }); w.emit({ t: 'shake', v: 5 }); } })); };
const stabHit = (w, e, s, n, o = {}) => { const K = C.plunge, x = s.x + Math.cos(s.ang) * K.off, y = s.y + Math.sin(s.ang) * K.off; let hit = false; if (w.k2Circle(e, x, y, K.r, K.k, 'burn', o)) { w.knockPlayer(x, y, 80, { t: 0.18 }); if (!o.capK) w.player.flyT = 0.35; hit = true; } w.emit({ t: 'ekStab', x, y, r: K.r, dark: !!o.capK }); w.emit({ t: 'shake', v: o.capK ? 6 : 14 }); rays(w, e, x, y, s.ga + Math.PI / K.rays * (n % 2), n, o); if (!o.capK) for (const f of objs(w, 'ekFire')) if (f.pop == null && f.el > 0.3) { f.pop = C.fire.pop; f.t = Math.max(f.t, 1.2); } return hit; };
// ── 왕의 그림자에게 시킨다: 같은 칼을 한 박자 늦게
const order = (w, e, k, T, ph) => { const o = shade(w); if (o && o.n > 0) { o.n--; o.q.push({ k, at: w.t + C.shades.lag, T, ph }); } };

const SK = {
  // 해 가르기: 한 손으로 대검을 어깨 뒤까지 넘겼다가 땅을 쓸며 벤다 → 2단계부터 되가른다 → 3단계는 꽂기로 맺는다
  slash: { cd: 2.8, cd0: 0.6, when: (w, e, p, d) => (d < 122 ? 3 : 0) * (shade(w) ? 1.6 : 1),
    start(w, e, p, mv, ph) { const K = C.slash, T = (mv.quick = e.eclQuick) ? 0.36 : C.up + hold(w, ph); e.eclQuick = false; mv.n = ph > 1 && w.rng.chance(0.6) ? 3 : w.rng.chance(K.two[ph]) ? 2 : 1; mv.i = 0; mv.t = T + 1.4; face(w, e, mv); swing(w, e, mv, 'slash', 4, T, { up: Math.min(C.up, T - 0.08), end: 8 }); w.emit({ t: 'ekGlow', id: e.id, dur: T, arc: K.arc, r: K.len }); order(w, e, 'slash', T, ph); return T; },
    tick(w, e, p, mv, el, ph) { const K = C.slash; if (e.windT > 0) { track(w, e, mv); return; }
      if (!mv.hit) { mv.hit = true; mv.i++; mv.at = el; mv.t = 0.7; const s = { x: e.x, y: e.y, ang: mv.ang, ga: mv.ga }; if (mv.i === 3) { stabHit(w, e, s, 1); mv.t = 1.0; } else { mv.won = cutHit(w, e, s, mv.i === 2) || mv.won; fire(w, e, e.x, e.y, mv.ga, mv.i === 2); } return; }
      if (mv.i < 3 && el < mv.at + 0.1 && pd(p, e.x, e.y) > 34) w.k2Move(e, e.x + Math.cos(mv.ang) * K.step / 0.1 * DT, e.y + Math.sin(mv.ang) * K.step / 0.1 * DT);
      if (mv.i >= mv.n || el < mv.at + K.gap) return;
      const third = mv.i === 2, T = (third ? 0.5 : 0.36) + hold(w, ph); mv.hit = false; mv.t = T + 1.4; e.windT = e.windMax = T; face(w, e, mv); if (third) { swing(w, e, mv, 'plunge', 4, T, { up: 0.34, n: 1, stay: 9, end: 8 }); w.emit({ t: 'ekAim', id: e.id, dur: T, off: C.plunge.off, r: C.plunge.r }); } else { swing(w, e, mv, 'back', 4, T, { up: 0.3, end: 8 }); w.emit({ t: 'ekGlow', id: e.id, dur: T, arc: K.arc, r: K.len, up: true }); } } },
  // 꽂기: 대검을 거꾸로 치켜들었다 내리꽂는다 → 햇살이 갈라져 번갈아 터진다 · 바닥에 남은 불길도 함께 솟는다
  plunge: { cd: 6.5, cd0: 1.6, when: (w, e, p, d) => (d < 90 ? 2.4 : d < 160 ? 1.3 : 0) * (objs(w, 'ekFire').length ? 1.5 : 1),
    start(w, e, p, mv, ph) { const T = 0.56 + hold(w, ph); mv.t = 14; face(w, e, mv); swing(w, e, mv, 'plunge', 4, T, { up: 0.5, n: 1, stay: 9, end: 8 }); w.emit({ t: 'ekAim', id: e.id, dur: T, off: C.plunge.off, r: C.plunge.r }); order(w, e, 'plunge', T, ph); return T; },
    tick(w, e, p, mv, el, ph) { const K = C.plunge; if (e.windT > 0) { track(w, e, mv); return; } if (!mv.hit) { mv.hit = true; mv.at = el; mv.won = stabHit(w, e, { x: e.x, y: e.y, ang: mv.ang, ga: mv.ga }, K.n[ph]); return; } if (el > mv.at + K.n[ph] * K.lag + 0.12) return false; } },
  // 물러서라: 붙어 있으면 손바닥으로 밀어낸다 → 칼끝이 닿는 거리에서 벤다 (sim/flow.js)
  pulse: { cd: 4.6, cd0: 1, when: (w, e, p, d) => (d < 60 ? 2.6 : 0),
    start(w, e, p, mv) { const T = C.pulse.wind; mv.t = T + 0.3; face(w, e, mv); swing(w, e, mv, 'pulse', 2, T, { up: 0.14, n: 0, stay: 0.12, end: 4 }); w.emit({ t: 'ekPush', id: e.id, dur: T, r: C.pulse.r }); return T; },
    tick(w, e, p, mv) { const K = C.pulse; if (e.windT > 0) { track(w, e, mv, 0.08); return; } if (mv.hit) return; mv.hit = true; if (w.k2Circle(e, e.x, e.y, K.r, K.k, null, { capK: 0.5 })) { w.knockPlayer(e.x, e.y, K.push, { t: 0.24 }); mv.won = true; } w.emit({ t: 'ekPulse', x: e.x, y: e.y, r: K.r, a: mv.ang }); w.emit({ t: 'shake', v: 6 }); } },
  // 홍염 다리: 내 양옆에서 불기둥이 솟아 머리 위로 이어지고 → 다리가 통째로 무너져 내린다 (발치에 서면 덮치는 다리 밖이다)
  arch: { cd: 9, cd0: 3, when: (w, e, p, d) => (d > 70 ? 2 : 0.5),
    start(w, e, p, mv, ph) { mv.n = C.arch.n[ph]; mv.i = 0; mv.t = 14; mv.turn = true; face(w, e, mv); mv.s = sgn(w); pose(w, mv, 'arch', 0, 7, 2); w.emit({ t: 'ekScoop', id: e.id, dur: 0.42 }); mv.nx = 0.42; return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.arch; if (mv.i >= mv.n) return el < mv.nx + 0.45 ? undefined : false; if (el < mv.nx) return; mv.nx = el + K.gap[ph]; const q = ahead(w, mv.i ? 0.3 : 0), a = mv.s * [0.2, -0.55, 0.7, -0.12, 0.45][mv.i % 5], dx = Math.cos(a) * K.half, dy = Math.sin(a) * K.half * GROUND_RY, x = q.x, y = q.y; if (mv.i++ === 0) pose(w, mv, 'arch', 3, 12, 99, [4, 7]); e.dir = p.x >= e.x ? 1 : -1;
      w.k2Obj({ kind: 'ekArch', src: e, x, y, dx, dy, r: K.r, tele: K.tele, up: K.up, t: K.tele + K.up + 0.4, tick(_, o) {
        if (!o.a1 && o.el > K.tele) { o.a1 = true; w.k2Hit(e, (z) => pd(z, x + dx, y + dy) < K.r + 5 || pd(z, x - dx, y - dy) < K.r + 5, K.k, x, y, 'burn', { capK: 0.7 }); w.emit({ t: 'ekFoot', x: x + dx, y: y + dy }); w.emit({ t: 'ekFoot', x: x - dx, y: y - dy }); w.emit({ t: 'shake', v: 3 }); }
        if (!o.a2 && o.el > K.tele + K.up) { o.a2 = true; w.k2Seg(e, x - dx * 0.86, y - dy * 0.86, x + dx * 0.86, y + dy * 0.86, K.w, K.fk, 'burn', { capK: 0.85 }); w.emit({ t: 'ekArchFall', x, y, dx, dy }); w.emit({ t: 'shake', v: 4 }); } } }); } },
  // 왕관의 칼날: 왕관에 손을 얹었다 뻗으면 다섯 날이 날아와 나를 에워싼다 → 하나씩 번쩍하며 꿰뚫고 땅에 박힌다 → 왕관으로 돌아간다
  crown: { cd: 13, cd0: 4, when: (w) => (shade(w) ? 0.4 : 1.8),
    start(w, e, p, mv, ph) { mv.t = 14; mv.turn = true; face(w, e, mv); pose(w, mv, 'crown', 0, 8, 3); mv.st = 'reach'; mv.T = 0.55; mv.n = C.crown.rounds[ph]; mv.L = []; return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.crown, u = el - (mv.at || 0), gap = K.every[ph] * (mv.r2 ? 0.85 : 1);
      if (mv.st === 'reach') { if (u < mv.T) return; mv.st = 'ring'; mv.at = el; mv.cx = p.x; mv.cy = p.y; mv.a0 = w.rng.range(0, TAU); mv.d = sgn(w); pose(w, mv, 'crown', 4, 7, 99, [4, 7]); w.emit({ t: 'ekCast', x: e.x, y: e.y, id: e.id });
        for (let i = 0; i < K.n; i++) mv.L.push(w.k2Obj({ kind: 'ekBlade', src: e, i, x: e.x + (i - 2) * 5, y: e.y, z: 78 - Math.abs(i - 2) * 4, a: -Math.PI / 2, st: 'fly', at: 0, x0: e.x + (i - 2) * 5, y0: e.y, z0: 78, t: 20, tick(_, o) { blade(w, e, mv, o); if (o.gone) return false; } })); mv.S = K.gather + K.wait; return; }
      if (mv.st === 'ring') { const k = Math.min(1, 4 * DT); if (u < mv.S + K.n * gap) { mv.cx += (p.x - mv.cx) * k; mv.cy += (p.y - mv.cy) * k; } if (u < mv.S + K.n * gap + 0.42) return; if (--mv.n > 0) { mv.r2 = true; mv.at = el; mv.d = -mv.d; for (const o of mv.L) { o.st = 'fly'; o.at = o.el; o.x0 = o.x; o.y0 = o.y; o.z0 = o.z; } mv.S = 0.5; return; } mv.st = 'back'; mv.at = el; for (const o of mv.L) { o.st = 'back'; o.at = o.el; o.x0 = o.x; o.y0 = o.y; o.z0 = o.z; } w.emit({ t: 'ekCall', id: e.id }); return; }
      if (mv.st === 'back') { if (!mv.on && u > 0.4) { mv.on = true; pose(w, mv, 'crown', 7, 9, 9); w.emit({ t: 'ekCrown', id: e.id }); } if (u > 0.62) return false; } } },
  // 일식 걸음: 해가 앞으로 넘어와 왕을 삼키고 → 땅 위를 미끄러져 내 곁에서 뱉는다 → 곧바로 벤다 (물러설 때도 이 걸음)
  step: { cd: 7, cd0: 1.2, when: (w, e, p, d) => (d > 116 ? 3 : 0),
    start(w, e, p, mv) { mv.away = !!e.eclAway; e.eclAway = false; mv.t = 14; mv.st = 'eat'; mv.turn = true; pose(w, mv, 'step', 0, 2 / (C.step.eat * 0.8), 2); mv.sun = sunOut(w, e, 'step', (q) => { if (e.mv !== mv && mv.st !== 'done') { hide(e, false); return false; } if (mv.st === 'done') return q.el > mv.dn + 0.3 ? false : void glide(q, e.x, e.y, C.sunZ, C.sunR, 0.2); }, { front: true }); return 0; },
    tick(w, e, p, mv, el) { const K = C.step, u = el - (mv.at || 0), q = mv.sun;
      if (mv.st === 'eat') { const k = ease(u / K.eat); q.x = e.x; q.y = e.y; q.z = C.sunZ + (36 - C.sunZ) * k; q.r = C.sunR + 25 * k; if (u < K.eat) return; mv.st = 'roll'; mv.at = el; hide(e, true); w.emit({ t: 'ekGulp', x: e.x, y: e.y }); const s = mv.away ? k2ang(p, e) : k2ang(e, p) + sgn(w) * w.rng.range(0.5, 1.5), D = mv.away ? 165 : K.near, T = spot(w, p.x + Math.cos(s) * D, p.y + Math.sin(s) * D * 0.8, 40); mv.x0 = e.x; mv.y0 = e.y; mv.tx = T.x; mv.ty = T.y; mv.T = Math.min(K.max, Math.max(0.28, Math.hypot(T.x - e.x, T.y - e.y) / K.spd)); return; }
      if (mv.st === 'roll') { hide(e, true); const k = ease(u / mv.T); e.x = mv.x0 + (mv.tx - mv.x0) * k; e.y = mv.y0 + (mv.ty - mv.y0) * k; q.x = e.x; q.y = e.y; q.z = 30 + 6 * Math.sin(u * 14); q.r = 38 - 14 * Math.sin(Math.PI * k); if (u < mv.T) return; mv.st = 'spit'; mv.at = el; return; }
      if (mv.st === 'spit') { hide(e, u < K.spit * 0.6); q.r = 38 + 3 * Math.sin(u * 60); q.z = 36; if (u < K.spit) return; hide(e, false); mv.st = 'done'; mv.dn = q.el; face(w, e, mv); w.emit({ t: 'ekSpit', x: e.x, y: e.y }); w.emit({ t: 'shake', v: 5 }); if (mv.away) { pose(w, mv, 'idle', 0, 8, 99, 'all'); mv.at = el; return; } e.mv = null; e.eclQuick = true; w.k2Start(e, p, 'ecl', 'slash'); return true; }
      if (u > 0.3) return false; } },
  // 해와 달: 가슴에 모은 해를 갈라 던진다 — 밝은 해와 검은 달이 내 양옆에 떠 떨다가 나를 사이에 두고 겹친다 (2단계부터 엇갈려 한 번 더)
  twins: { cd: 11, cd0: 4.5, when: (w, e, p, d) => (shade(w) ? 0.3 : d > 60 ? 2 : 1),
    start(w, e, p, mv, ph) { mv.t = 14; mv.turn = true; face(w, e, mv); pose(w, mv, 'twins', 0, 8, 3); w.emit({ t: 'ekGather', id: e.id, dur: 0.6 }); mv.nx = 0.62; mv.i = 0; mv.n = C.twins.n[ph]; mv.a = w.rng.range(-0.5, 0.5); return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.twins; if (!mv.i && el > 0.3) { if (!mv.sun) mv.sun = sunOut(w, e, 'palm', (q) => { if (e.mv !== mv && !mv.i) return false; if (!mv.i) return void glide(q, e.x, e.y, 30, 7, 0.16); if (!objs(w, 'ekTwin').length && q.el > 1) { q.x = e.x; q.y = e.y; q.z = C.sunZ; q.r = 2; return false; } q.r = 0; }, { front: true }); }
      if (mv.i < mv.n) { if (el < mv.nx) return; const i = mv.i++, a = mv.a + i * Math.PI / 2; mv.nx = el + K.fly + K.hold + 0.06; if (!i) pose(w, mv, 'twins', 4, 14, 99, [5, 8]); const ci = { x: p.x, y: p.y, hit: false }; w.emit({ t: 'ekPart', id: e.id });
        for (const z of [1, -1]) w.k2Obj({ kind: 'ekTwin', src: e, z, a, c: ci, x: e.x + z * 26, y: e.y, h: 34, t: K.fly + K.hold + K.rush + 0.02, tick(_, o) { const T1 = K.fly + K.hold, wx = ci.x + Math.cos(a) * K.R * z, wy = ci.y + Math.sin(a) * K.R * z * GROUND_RY;
          if (o.el < T1 - 0.12) { ci.x += (p.x - ci.x) * Math.min(1, 9 * DT) * 0.5; ci.y += (p.y - ci.y) * Math.min(1, 9 * DT) * 0.5; } // 겹칠 자리는 떨기를 멈출 때 굳는다
          if (o.el < K.fly) { const k = ease(o.el / K.fly); o.x = (e.x + z * 26) * (1 - k) + wx * k; o.y = e.y * (1 - k) + wy * k; o.h = 34 - 16 * k + 22 * Math.sin(Math.PI * k); } else if (o.el < T1) { o.x = wx; o.y = wy; o.h = 18; o.ready = true; } else { const k = Math.min(1, (o.el - T1) / K.rush) ** 2; o.x = wx + (ci.x - wx) * k; o.y = wy + (ci.y - wy) * k; o.rush = true; if (k >= 1 && !ci.hit) { ci.hit = true; if (w.k2Circle(e, ci.x, ci.y, K.r, K.k, 'burn')) { w.knockPlayer(ci.x, ci.y, 90); p.flyT = 0.4; } w.emit({ t: 'ekTwinHit', x: ci.x, y: ci.y, r: K.r, a }); w.emit({ t: 'shake', v: 10 }); const n = K.sparks[ph]; for (let j = 0; j < n; j++) w.k2Shot(e, ci.x, ci.y, a + 0.39 + j / n * TAU, 118, { k: 0.8, rad: 6, life: 1.7, hand: 'ekSpark', shape: 'ember', color: '#ffb030', status: 'burn', capK: 0.5 }); } } } }); return; }
      if (el > mv.nx + 0.5) return false; } },
  // 타오르는 해: 왕이 두 팔을 벌리면 해가 하늘로 올라 하얗게 달아오른다 — 왕의 그림자 속만 멀쩡하다 (2단계부터 해가 돌아 그림자도 돈다)
  flare: { cd: 18, cd0: 7, when: (w, e, p, d) => (shade(w) || objs(w, 'ekFire').length > 2 ? 0 : d < 220 ? 1.9 : 0.6),
    start(w, e, p, mv, ph) { mv.t = 14; mv.st = 'bow'; mv.turn = true; pose(w, mv, 'flare', 0, 4 / (C.flare.bow * 0.8), 3); mv.n = C.flare.n[ph]; w.emit({ t: 'ekGather', id: e.id, dur: C.flare.bow }); return 0; },
    tick(w, e, p, mv, el) { const K = C.flare, u = el - (mv.at || 0);
      if (mv.st === 'bow') { if (u < K.bow) return; mv.st = 'burn'; mv.at = el; mv.i = 0; mv.T = K.rise; mv.s = sgn(w); mv.th = mv.th0 = ga(e, p) + mv.s * w.rng.range(0.6, 1.0); mv.lit = 0; pose(w, mv, 'flare', 4, 12, 99, [5, 9]);
        mv.sun = sunOut(w, e, 'flare', (q) => { if (e.mv !== mv || mv.st === 'out') return q.out ? (q.el > q.out + 0.36 ? false : void glide(q, e.x, e.y, C.sunZ, C.sunR, 0.16)) : void (q.out = q.el, q.hot = 0); const c = Math.cos(mv.th), s = Math.sin(mv.th); glide(q, e.x - c * 40, e.y - s * 40 * GROUND_RY + 1, 112, 15 + 12 * mv.lit, 0.1); q.hot = mv.lit; });
        w.k2Obj({ kind: 'ekShadow', src: e, x: e.x, y: e.y, th: mv.th, lit: 0, t: 30, tick(_, o) { if (e.mv !== mv || mv.st === 'out') return (o.fade = (o.fade ?? 1) - DT * 3.4) > 0; o.x = e.x; o.y = e.y; o.th = mv.th; o.lit = mv.lit; o.boom = mv.boom; } }); return; }
      if (mv.st === 'burn') { mv.lit = Math.min(1, u / mv.T); if (mv.i) mv.th = mv.th0 + mv.s * mv.tw * ease(u / (mv.T - 0.34)); if (u < mv.T) return; mv.boom = w.t; w.k2Hit(e, (q) => !inCast(q, e, mv.th), K.k, e.x, e.y, 'burn', { sure: true }); w.emit({ t: 'ekBlaze', x: e.x, y: e.y, th: mv.th }); w.emit({ t: 'shake', v: 12 }); if (++mv.i < mv.n) { mv.at = el; mv.T = K.swing; mv.th0 = mv.th; mv.s = sgn(w); mv.tw = Math.min(K.turn, 74 / Math.max(56, pd(p, e.x, e.y))); /* 멀리 있을수록 그늘은 덜 돈다 (걸어서 따라잡을 만큼) */ return; } mv.st = 'out'; mv.at = el; return; }
      if (u > 0.4) return false; } },
  // 개기일식: 손바닥으로 해를 가리면 어둠이 덮인다 — 빛 드는 웅덩이만 멀쩡하다 · 웅덩이는 미끄러져 옮겨 가고 3단계에는 하나씩 꺼진다
  eclipse: { cd: 22, cd0: 1, ph: 1, when: (w, e) => (shade(w) || e.sunOff ? 0 : 2.2),
    start(w, e, p, mv) { did(e, 'eclipse'); mv.t = 14; mv.st = 'palm'; mv.turn = true; pose(w, mv, 'eclipse', 0, 4 / (C.eclipse.up * 0.8), 3); w.emit({ t: 'ekPalm', id: e.id, dur: C.eclipse.up }); return 0; },
    tick(w, e, p, mv, el, ph) { const K = C.eclipse, u = el - (mv.at || 0);
      if (mv.st === 'palm') { if (u < K.up) return; mv.st = 'dark'; mv.at = el; pose(w, mv, 'eclipse', 4, 14, 99, [5, 8]); w.emit({ t: 'ekGrip', id: e.id });
        mv.sun = sunOut(w, e, 'sky', (q) => { if (e.mv !== mv || mv.st === 'out') { q.out ||= q.el; return q.el > q.out + 0.45 ? false : void glide(q, e.x, e.y, C.sunZ, C.sunR, 0.14); } glide(q, e.x, e.y - 2, 128, 30, 0.07); });
        const a = ga(e, p), d = pd(p, e.x, e.y), L = [spot(w, e.x + Math.cos(a) * 54, e.y + Math.sin(a) * 54 * GROUND_RY, 44)], b = a + sgn(w) * w.rng.range(1.0, 1.5); for (const s of d > 130 ? [0.2, 2.2] : [1, 2.5]) L.push(spot(w, p.x + Math.cos(b + s) * 112, p.y + Math.sin(b + s) * 112 * GROUND_RY, 44));
        mv.D = w.k2Obj({ kind: 'ekDark', src: e, x: p.x, y: p.y, r: K.r, u: 0, i: 0, T: K.dim + K.bite, P: L.map((q, i) => ({ x: q.x, y: q.y, tx: q.x, ty: q.y, r: 0, tr: K.r, i })), t: 30, tick(_, o) { o.x = p.x; o.y = p.y; if (e.mv !== mv || mv.st === 'out') return (o.fade = (o.fade ?? 1) - DT * 2.4) > 0; } }); return; }
      if (mv.st === 'dark') { const D = mv.D; D.u = Math.min(1, u / D.T); for (const q of D.P) { q.r += (q.tr - q.r) * Math.min(1, 5 * DT); if (D.i && u < D.T - 0.42) { const v = Math.min(1, u / (D.T - 0.42)), k = ease(v); q.x = q.sx + (q.tx - q.sx) * k; q.y = q.sy + (q.ty - q.sy) * k; } } if (u < D.T) return;
        const safe = (q) => D.P.some((z) => z.tr > 0 && pd(q, z.x, z.y) < z.r + 5); w.k2Hit(e, (q) => !safe(q), K.k, p.x, p.y, null, { sure: true }); w.emit({ t: 'ekBite', x: p.x, y: p.y, safe: safe(p) }); w.emit({ t: 'shake', v: 11 });
        if (++D.i < K.rounds[ph]) { mv.at = el; D.T = K.move; D.u = 0; if (ph > 1 && D.P.filter((q) => q.tr > 0).length > 1) { const far = D.P.filter((q) => q.tr > 0).sort((a, b) => pd(p, b.x, b.y) - pd(p, a.x, a.y))[0]; far.tr = 0; } for (const q of D.P) { q.sx = q.x; q.sy = q.y; const b = w.rng.range(0, TAU), T = spot(w, q.x + Math.cos(b) * 84, q.y + Math.sin(b) * 84 * GROUND_RY, 44); q.tx = T.x; q.ty = T.y; } return; } mv.st = 'out'; mv.at = el; return; }
      if (u > 0.45) return false; } },
  // 왕의 그림자: 칼끝으로 제 그림자를 도려내 일으킨다 — 왕이 벨 때마다 한 박자 늦게 내 맞은편에서 똑같이 벤다
  shades: { cd: 17, cd0: 5, ph: 1, when: (w, e) => (shade(w) || e.sunOff ? 0 : 2.2),
    start(w, e, p, mv) { const T = 0.62; mv.t = T + 0.9; face(w, e, mv); swing(w, e, mv, 'shades', 4, T, { up: 0.42, n: 2, stay: 0.24, end: 10 }); w.emit({ t: 'ekTrace', id: e.id, dur: T }); return T; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0) { track(w, e, mv, 0.3); return; } if (mv.hit) return; mv.hit = true; const K = C.shades; w.emit({ t: 'ekPeel', x: e.x, y: e.y });
      w.k2Obj({ kind: 'ekShade', src: e, x: e.x, y: e.y, dir: -e.dir, st: 'rise', at: 0, n: K.n[ph], q: [], t: K.life, tick(_, o) { return shadeTick(w, e, o); } }); e.mvCd = 0.3; } },
  // 꿰뚫기: 옆구리로 당겨 겨눴다가 온몸으로 내지른다 — 뒤에 남은 해가 그 길을 따라 굴러 온다
  thrust: { cd: 7.5, cd0: 2, ph: 1, when: (w, e, p, d) => (e.sunOff || d < 56 || d > 215 ? 0 : 2.6) * (shade(w) ? 1.5 : 1),
    start(w, e, p, mv, ph) { const T = C.up + hold(w, ph); mv.t = T + 1.2; face(w, e, mv); swing(w, e, mv, 'thrust', 4, T, { n: 1, stay: 0.3, end: 7 }); w.emit({ t: 'ekLane', id: e.id, dur: T, len: C.thrust.len, w: C.thrust.w }); order(w, e, 'thrust', T, ph); return T; },
    tick(w, e, p, mv, el) { const K = C.thrust; if (e.windT > 0) { track(w, e, mv); return; } if (!mv.hit) { mv.hit = true; mv.at = el; lunge(w, e, mv, e); const { x0, y0, x1, y1 } = mv; const T = K.lag + K.dash;
          sunOut(w, e, 'roll', (q) => { const u = (q.el - T) / K.roll; if (u < 0) { q.z += (17 - q.z) * 0.07; q.r = C.sunR + 5 * Math.min(1, q.el / T); return; } const k = Math.min(1, u) ** 1.6; q.x = x0 + (x1 - x0) * k; q.y = y0 + (y1 - y0) * k; q.z = 17; if (!q.hit && w.k2Circle(e, q.x, q.y, K.sr, K.sk, 'burn', { capK: 0.75 })) { q.hit = true; w.knockPlayer(x0, y0, 90); } if (u >= 1) { q.up = (q.up || 0) + DT; glide(q, e.x, e.y, C.sunZ, C.sunR, 0.2); if (q.up > 0.3) return false; } }, { front: true, y: e.y, x: e.x }); return; }
      const u = Math.min(1, (el - mv.at) / K.dash); if (u < 1 || !mv.end1) { e.x = mv.x0 + (mv.x1 - mv.x0) * u; e.y = mv.y0 + (mv.y1 - mv.y0) * u; if (u >= 1) mv.end1 = true; } if (el > mv.at + K.dash + 0.42) return false; } },
  // 검은 해 강하: 두 팔로 하늘의 해를 붙잡아 끌어내린다 → 모든 것을 끌어당기다 터진다 → 검은 조각 셋이 꽂히고 왕은 해를 잃는다
  fall: { cd: 27, cd0: 1, ph: 2, when: (w, e) => (shade(w) || e.sunOff ? 0 : 4),
    start(w, e, p, mv) { did(e, 'fall'); did(e, 'eclipse'); mv.t = 14; mv.turn = true; mv.st = 'reach'; pose(w, mv, 'fall', 0, 4 / (C.fall.reach * 0.7), 3); const c = w.climb?.center || p, A = spot(w, p.x * 0.7 + c.x * 0.3, p.y * 0.7 + c.y * 0.3, 90); w.emit({ t: 'ekReach', id: e.id, dur: C.fall.reach });
      sunOut(w, e, 'fall', (q) => blackSun(w, e, mv, q, A), { X: A.x, Y: A.y }); return 0; },
    tick(w, e, p, mv, el) { const K = C.fall; if (mv.st === 'reach' && el > K.reach) { mv.st = 'drag'; pose(w, mv, 'fall', 4, 5, 99, [4, 6]); } if (mv.st === 'drag' && el > K.reach + K.drop - 0.12) { mv.st = 'hold'; pose(w, mv, 'fall', 6, 14, 8); } if (el > K.reach + K.drop + K.pull + 0.12) { e.mv = null; w.k2Start(e, p, 'ecl', 'dazed'); return true; } } },
};
// 왕관의 칼날 하나: 날아와 에워싸고 → 제 차례에 번쩍 → 꿰뚫고 박힌다 → 돌아간다
function blade(w, e, mv, o) {
  const K = C.crown, p = w.player, u = o.el - o.at, ph = Math.min(2, e.bphase || 0), gap = K.every[ph] * (mv.r2 ? 0.85 : 1);
  if (e.mv !== mv && o.st !== 'back') { o.st = 'back'; o.at = o.el; o.x0 = o.x; o.y0 = o.y; o.z0 = o.z; return; }
  const th = mv.a0 + mv.d * o.i / K.n * TAU, X = mv.cx + Math.cos(th) * K.R, Y = mv.cy + Math.sin(th) * K.R * GROUND_RY;
  if (o.st === 'fly') { const T = mv.r2 ? 0.42 : K.gather, k = ease(u / T); o.x = o.x0 + (X - o.x0) * k; o.y = o.y0 + (Y - o.y0) * k; o.z = o.z0 + (24 - o.z0) * k + 30 * Math.sin(Math.PI * k); o.a = k2ang({ x: o.x, y: o.y - o.z }, { x: mv.cx, y: mv.cy - 10 }); if (k >= 1) { o.st = 'ring'; o.at = o.el; o.w = mv.S - T + o.i * gap; } return; }
  if (o.st === 'ring') { o.x += (X - o.x) * 0.3; o.y += (Y - o.y) * 0.3; o.z = 22 + 2 * Math.sin(o.el * 5 + o.i); const q = ahead(w, 0.1); if (!o.lk) { o.a = Math.atan2(q.y - o.y, q.x - o.x); if (u > o.w - K.lock) { o.lk = true; o.tx = o.x; o.ty = o.y; w.emit({ t: 'ekGlint', x: o.x, y: o.y - o.z }); } } else { o.x = o.tx - Math.cos(o.a) * 9 * Math.min(1, (u - o.w + K.lock) / K.lock); o.y = o.ty - Math.sin(o.a) * 9 * Math.min(1, (u - o.w + K.lock) / K.lock); } if (u >= o.w) { o.st = 'stab'; o.at = o.el; o.lk = false; o.hit = false; o.L = Math.max(60, Math.min(K.R * 1.6 + K.over, w.rayLen(o.x, o.y, o.a, K.R * 1.6 + K.over))); o.sx = o.x; o.sy = o.y; w.emit({ t: 'ekStabFly', x: o.x, y: o.y }); } return; }
  if (o.st === 'stab') { const d = Math.min(o.L, u * K.spd), x = o.sx + Math.cos(o.a) * d, y = o.sy + Math.sin(o.a) * d; if (!o.hit && w.k2Hit(e, (q) => q === p && seg(q, o.x, o.y, x, y) < K.w / 2 + 5, K.k, o.sx, o.sy, 'bleed', { capK: 0.6 })) o.hit = true; o.x = x; o.y = y; o.z = 22 * (1 - (d / o.L) ** 3); if (d >= o.L) { o.st = 'stuck'; o.at = o.el; o.z = 0; w.emit({ t: 'ekStick', x: o.x, y: o.y, a: o.a }); } return; }
  if (o.st === 'back') { const k = Math.min(1, u / 0.42) ** 1.7; o.x = o.x0 + (e.x + (o.i - 2) * 5 - o.x0) * k; o.y = o.y0 + (e.y - o.y0) * k; o.z = o.z0 + (78 - o.z0) * k + 26 * Math.sin(Math.PI * k); o.a = -Math.PI / 2 + (1 - k) * 2.4 * (o.x0 > e.x ? 1 : -1); if (k >= 1) o.gone = true; }
}
// 내지르기: s 는 왕 자신이거나 그림자
function lunge(w, e, mv, s, o = {}) { const K = C.thrust, L = Math.max(40, w.k2Ray(s === e ? e : { ...e, x: s.x, y: s.y }, mv.ang, K.len)); mv.x0 = s.x; mv.y0 = s.y; mv.x1 = s.x + Math.cos(mv.ang) * L; mv.y1 = s.y + Math.sin(mv.ang) * L; if (w.k2Seg(e, mv.x0, mv.y0, mv.x1 + Math.cos(mv.ang) * 26, mv.y1 + Math.sin(mv.ang) * 26, K.w, K.k, 'bleed', o)) { mv.won = true; w.knockPlayer(mv.x0, mv.y0, 70); } w.emit({ t: 'ekThrust', x: mv.x0, y: mv.y0, a: mv.ang, len: L + 26, dark: !!o.capK }); w.emit({ t: 'shake', v: 6 }); }
// 왕의 그림자: 나를 사이에 두고 왕의 맞은편에 선다 → 왕의 칼을 받아 적었다가 한 박자 늦게 그대로 친다 → 다 치면 땅으로 스민다
function shadeTick(w, e, o) {
  const p = w.player, u = o.el - o.at, K = C.shades, soft = { capK: 0.7 };
  if (o.st === 'rise') { if (u > K.rise) { o.st = 'idle'; o.at = o.el; } return; }
  if (o.st === 'sink') return u < 0.5;
  if (o.st === 'idle') { const q = o.q[0]; if (q && w.t >= q.at) { o.q.shift(); o.st = 'wind'; o.at = o.el; o.k = q.k; o.T = q.T; o.ph = q.ph; o.mv = {}; } else if (!q && (o.n <= 0 || o.t < 1)) { o.st = 'sink'; o.at = o.el; o.t = 0.6; w.emit({ t: 'ekSink', x: o.x, y: o.y }); return; }
    else { const a = Math.atan2(p.y - e.y, p.x - e.x), D = Math.max(62, Math.min(104, Math.hypot(p.x - e.x, p.y - e.y))), T = spot(w, p.x + Math.cos(a) * D, p.y + Math.sin(a) * D, 24), d = Math.hypot(T.x - o.x, T.y - o.y), v = Math.min(d, 190 * DT); if (d > 2) { o.x += (T.x - o.x) / d * v; o.y += (T.y - o.y) / d * v; } o.mx = d > 6; o.dir = p.x >= o.x ? 1 : -1; } return; }
  if (o.st === 'wind') { const m = o.mv; if (o.T - u > 0.2) { m.ang = Math.atan2(p.y - o.y, p.x - o.x); m.ga = ga(o, p); o.dir = Math.cos(m.ang) >= 0 ? 1 : -1; } else if (!m.gl) { m.gl = true; w.emit({ t: 'ekGlint', x: o.x + o.dir * 12, y: o.y - 46, dark: true }); } if (u < o.T) return;
    const s = { x: o.x, y: o.y, ang: m.ang, ga: m.ga }; if (o.k === 'slash') cutHit(w, e, s, false, soft); else if (o.k === 'plunge') stabHit(w, e, s, 1, soft); else lunge(w, e, m, o, soft); o.st = 'cut'; o.at = o.el; return; }
  if (o.st === 'cut') { if (o.k === 'thrust') { const v = Math.min(1, u / C.thrust.dash); o.x = o.mv.x0 + (o.mv.x1 - o.mv.x0) * v; o.y = o.mv.y0 + (o.mv.y1 - o.mv.y0) * v; } if (u > 0.5) { o.st = 'idle'; o.at = o.el; } }
}
// 끌어내린 검은 해 (왕이 맞아 기술이 끊겨도 해는 떨어진다)
function blackSun(w, e, mv, q, A) {
  const K = C.fall, t1 = K.reach, t2 = t1 + K.drop, t3 = t2 + K.pull, p = w.player;
  if (q.el < t1) { const k = ease(q.el / t1); q.x = e.x; q.y = e.y; q.z = C.sunZ + 60 * k; q.r = C.sunR + 6 * k; return; }
  if (q.el < t2) { const k = (q.el - t1) / K.drop; q.x = e.x + (A.x - e.x) * ease(k * 1.4); q.y = e.y + (A.y - e.y) * ease(k * 1.4); q.z = 108 + 60 * Math.sin(Math.min(1, k * 1.6) * Math.PI) * (1 - k) - 62 * k * k; q.r = 19 + 19 * ease(k); q.st = 'drop'; return; }
  if (q.el < t3) { if (q.st !== 'pull') { q.st = 'pull'; w.emit({ t: 'ekHang', x: A.x, y: A.y, dur: K.pull, r: K.r }); w.emit({ t: 'shake', v: 9 }); } q.x = A.x; q.y = A.y; const u = (q.el - t2) / K.pull; q.z = 46 + 2 * Math.sin(q.el * 3); q.r = 38 - 9 * Math.max(0, u - 0.72) / 0.28; q.u = u; const d = pd(p, A.x, A.y); if (d < 300 && d > 8 && !(p.ccT > 0)) { const v = K.force * (0.7 + 0.6 * u) * DT, a = Math.atan2(A.y - p.y, A.x - p.x), X = p.x + Math.cos(a) * v, Y = p.y + Math.sin(a) * v; if (!w.blocked(X, Y, p.r || 5)) { p.x = X; p.y = Y; } } return; }
  e.sunLost = true; if (w.k2Circle(e, A.x, A.y, K.r, K.k, 'burn')) { w.knockPlayer(A.x, A.y, 240); p.flyT = 0.6; } w.emit({ t: 'ekNova', x: A.x, y: A.y, r: K.r }); w.emit({ t: 'shake', v: 20 }); w.emit({ t: 'hitstop', v: 0.08 });
  const a0 = w.rng.range(0, TAU); for (let i = 0; i < K.shards; i++) { const a = a0 + i / K.shards * TAU, s = spot(w, A.x + Math.cos(a) * K.sr, A.y + Math.sin(a) * K.sr * GROUND_RY, 34); w.k2Obj({ kind: 'ekShard', src: e, i, x: s.x, y: s.y, x0: A.x, y0: A.y, t: 16 }); } return false;
}
const EXTRA = {
  // 해를 잃고 무릎을 꿇는다 — 이 보스의 가장 큰 빈틈 (받는 피해 ×1.45) → 새벽
  dazed: { start(w, e, p, mv) { mv.t = C.fall.daze; e.takeK = 1.45; pose(w, mv, 'dazed', 0, 5, 99, 'all'); w.emit({ t: 'ekKneel', id: e.id, dur: mv.t }); return 0; }, tick(w, e, p, mv) { e.takeK = 1.45; if (mv.t <= 0.02) { e.takeK = 1; e.mv = null; if (e.sunLost) w.k2Start(e, p, 'ecl', 'dawn'); return true; } } },
  // 새벽: 일어나 칼로 지평선을 가리키면 빛이 방을 훑고 지나간다 — 꽂힌 조각이나 왕의 그늘 뒤가 멀쩡하다 · 빛이 왕에게 닿으면 등 뒤에 해가 다시 뜬다
  dawn: { start(w, e, p, mv) { const c = w.climb?.center || p, K = C.dawn; if (!objs(w, 'ekShard').length) for (const s of [-1, 1]) { const q = spot(w, p.x + s * 70, p.y + s * 34, 34); w.k2Obj({ kind: 'ekShard', src: e, i: s > 0 ? 1 : 0, x: q.x, y: q.y, x0: q.x, y0: q.y, t: 12 }); } mv.t = 14; mv.turn = true; mv.s = p.x < c.x ? 1 : -1; e.dir = mv.s; pose(w, mv, 'dawn', 0, 4 / (K.rise * 0.7), 3);
      w.emit({ t: 'ekDawnTele', x: c.x, y: c.y, s: mv.s, dur: K.rise }); return 0; },
    tick(w, e, p, mv, el) { const K = C.dawn, c = w.climb?.center || p; e.dir = mv.s; if (!mv.W && el > K.rise) { pose(w, mv, 'dawn', 4, 6, 99, [4, 6]); const s = mv.s; mv.W = w.k2Obj({ kind: 'ekDawn', src: e, x: c.x + s * 336, y: c.y, s, half: 200, t: 4, tick(_, o) { const x0 = o.x; o.x -= s * K.spd * DT; o.sh = objs(w, 'ekShard'); if (!o.hit && (p.x - o.x) * s > 0 && (p.x - x0) * s <= 0) { o.hit = true; if (!dawnSafe(w, e, o, p)) w.k2Hit(e, (q) => q === p, K.k, o.x + s * 20, p.y, 'burn', { sure: true }); else w.emit({ t: 'ekShaded', x: p.x, y: p.y }); } if (!o.king && (e.x - o.x) * s > 0) { o.king = true; e.sunLost = false; e.sunOff = false; w.emit({ t: 'ekReborn', id: e.id }); if (e.mv === mv) pose(w, mv, 'dawn', 6, 9, 8); } if ((o.x - c.x) * s < -340) { for (const q of o.sh) q.t = Math.min(q.t, 0.6); return false; } } }); return; }
      if (mv.W && (mv.W.t <= 0 || (mv.W.king && (mv.W.x - e.x) * mv.s < -130))) return false; } },
};
// 새벽빛을 가려 주는 것: 꽂힌 검은 조각과 왕 — 그 뒤(빛이 오는 반대쪽)로 길게 그늘이 진다
export const dawnSafe = (w, e, o, q) => { const K = C.dawn, by = (b, h) => { const al = (b.x - q.x) * o.s; return al > -5 && al < K.len && Math.abs(q.y - b.y) < h + 3; }; return by(e, K.king) || (o.sh || []).some((b) => by(b, K.h)); };
export const ECL_KIT = { gap: [0.36, 0.7], melee: { r: 62, t: 1.5, use: ['pulse', 'slash'] }, skills: SK, extra: EXTRA,
  idle(w, e, p) { if (e.windT > 0 || e.k2Next || p.down) return false; if (e.sunLost) return w.k2Start(e, p, 'ecl', 'dawn'); const ph = Math.min(2, e.bphase || 0), D = e.eclDid || {}, k = shade(w) || e.sunOff ? null : ph >= 2 && !D.fall ? 'fall' : ph >= 1 && !D.eclipse ? 'eclipse' : null; return k ? w.k2Start(e, p, 'ecl', k) : false; } }; // 단계가 바뀌면 그 단계의 큰 기술부터 · 해를 잃은 채 일어나면 새벽부터
const kit = makeKit('ecl', ECL_KIT);
export const EclipseMethods = {
  ...kit,
  eclTimers(e) { const S = kit.eclTimers.call(this, e); if (e.kGone && e.mv?.k !== 'step') { e.kGone = false; e.invulnT = 0; } if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; if (e.sunOff && !e.sunLost && !objs(this, 'ekSun').length) e.sunOff = false; return S; },
  // 물러서기: 다른 보스처럼 뛰지 않고 해가 삼켜 저만치에서 뱉는다
  eclBackOff(e, p, dist) { e.boCd = (e.boCd ?? 8) - DT; e.boT = dist < 70 ? (e.boT || 0) + DT : Math.max(0, (e.boT || 0) - DT * 2); if (e.boT < 7 || e.boCd > 0 || e.windT > 0 || e.sunOff || e.sunLost) return false; e.boCd = 20; e.boT = 0; e.eclAway = true; return this.k2Start(e, p, 'ecl', 'step'); },
};

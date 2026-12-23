// 늪의 거인 = 슬라임 왕 (20층 주인 climbQueen.ownKit = 'slime' · u_slimeKing3 · 2026-12-22 새 동작 · 기술 열여섯)
//   내려치기 · 채찍 팔 · 슬라임공 · 거대 슬라임공(2단계~ · 터지면 슬라임 셋) · 하늘 슬라임공 · 땅으로 녹아 곁에서 솟기 · 부풀었다 터지기 · 삼켰다 뱉기(2단계~) · 통통 뛰기
//   · 왕관 던지기 · 젤리 물결(빈 틈 하나) · 움켜쥐는 손 · 웅덩이 모아 분수 · 팽이 방울 · 왕의 부름(2단계~ · 오래 두면 다시 먹고 회복) · 공이 되어 구르기(벽에 튕기다 끝에 퍼져 빈틈)
//   3단계가 되면 둘로 갈라진다: 남은 체력을 반씩 · 체력바는 원래 것 하나에 둘의 합 · 둘 다 쓰러뜨려야 끝 (2026-12-11 사용자) · 갈라진 몸은 몸으로 하는 기술만
// 지나간 길에 3초 남는 점액(밟으면 느려진다) · 이펙트는 render/slimefx.js ('kj…' 사건)
import { DT, GROUND_RY } from './world.js';
import { BOSS_ADDS_MAX } from './enemyai.js';
import { makeKit, k2ang } from './kit2.js';

export const SL = {
  slam: { wind: 0.5, r: 56, arc: 1.7, k: 1.35 },
  lash: { wind: 0.55, sweep: 0.5, after: 0.5, lag: 0.09, len: 118, from: -1.6, to: 1.0, k: 1.1, push: 60 },
  ball: { wind: 0.5, n: [3, 4, 5], spd: 140, dist: 150, fan: 0.35, k: 0.9, shards: 8, sSpd: 120, sK: 0.45 },
  big: { wind: 0.6, spd: 140, dist: 170, rad: 14, k: 1.3, shards: 10, slimes: 3 },
  rain: { wind: 0.55, fall: 0.65, n: [6, 8, 8], gap: 0.16, r: 32, k: 1.0 },
  sink: { down: 0.55, under: 0.25, up: 0.45, near: 34, r: 54, k: 1.1 },
  puff: { wind: 0.75, r: 84, k: 1.2, push: 95, spots: 10 },
  gulp: { wind: 0.45, t: 1.4, arc: 1.1, len: 165, pull: 76, mouth: 26, chew: 0.7, k: 1.2, spit: 170 },
  bounce: { n: [3, 4, 4], sq: 0.3, air: 0.5, h: 62, len: 105, r: 40, k: 1.05 },
  toss: { wind: 0.35, spd: 290, len: 185, r: 17, k: 1.0 },
  wave: { wind: 0.65, n: [1, 2, 2], every: 0.85, span: 170, gapW: 44, spd: 92, len: 250, w: 15, k: 1.0, push: 70 },
  grab: { wind: 0.4, n: [3, 4, 5], every: 0.32, tele: 0.5, r: 27, hold: 0.7, k: 1.0 },
  pools: { wind: 0.5, n: [3, 4, 5], d: 84, t: 0.95, r: 13, br: 50, k: 1.35 },
  spin: { wind: 0.35, t: 2.3, arms: [2, 3, 3], every: 0.15, turn: 0.27, spd: 150, k: 0.5, move: 34 },
  call: { wind: 0.5, n: [2, 2, 3], life: 7, heal: 0.03 },
  roll: { curl: 0.6, spd: 215, legs: [2, 3, 3], max: 2.6, k: 1.2, push: 95, daze: 2 },
  split: { hp: 1 / 6, gap: 26 },              // 3단계: 둘로 (단계를 건너뛰고 쓰러지면 각자 원래 체력 1/6)
  trail: { every: 0.15, life: 3, r: 10 },     // 지나간 길: 3초 · 밟으면 느려진다
};
const Z = (e) => e.isHalf ? 0.75 : 1; // 갈라진 몸은 넓이도 작다
const pin = (mv, k, i) => { mv.show = k; mv.showAt = 0; mv.showFps = 1; mv.showLoop = [i, i + 1]; }; // 그 줄의 한 장면에 멈춰 둔다
const play = (w, mv, k, fps = 11, loop = null) => { mv.show = k; mv.showAt = w.t; mv.showFps = fps; mv.showLoop = loop; };
const slow = (w, x, y, r) => { const p = w.player; if (Math.hypot(p.x - x, (p.y - y) / GROUND_RY) < r && !(p.airT > 0)) p.oozeT = 0.15; };
/** 휩쓰는 촉수의 각 (뒤에서 앞으로 · sd 바라보는 쪽 · tools/boss_slimelash.py와 같은 셈) */
export const armAt = (sd, u) => { const v = Math.max(0, Math.min(1, u)), a = SL.lash.from + (SL.lash.to - SL.lash.from) * v * v * (3 - 2 * v); return sd > 0 ? a : Math.PI - a; };
const goo = (w, x, y, r, t = SL.trail.life) => (w.slimeTrail ||= []).push({ x, y, t, max: t, r, s: Math.random() * 100 });
const daze = (w, e, t) => { e.mv = null; e.jumpH = 0; e.kDaze = t; w.k2Start(e, w.player, 'slime', 'dazed'); return true; };
const king = (f) => (w, e, ...a) => e.isHalf ? 0 : f(w, e, ...a); // 큰 몸만 쓰는 기술

const SK = {
  slam: { cd: 0.5, cd0: 0, when: (w, e, p, d) => d < 62 * Z(e) ? 3 : 0,
    start(w, e, p, mv) { const K = SL.slam; w.emit({ t: 'kjFanTele', x: e.x, y: e.y, ang: mv.ang, arc: K.arc, r: K.r * Z(e), dur: K.wind });
      w.k2Later(e, K.wind, () => { w.k2Fan(e, e.x, e.y, mv.ang, K.arc, K.r * Z(e), K.k); const x = e.x + Math.cos(mv.ang) * 30 * Z(e), y = e.y + Math.sin(mv.ang) * 24 * Z(e); w.emit({ t: 'kjSlam', x, y, a: mv.ang, r: K.r * Z(e) }); w.emit({ t: 'shake', v: 4 }); if (!w.blocked(x, y, 3)) goo(w, x, y, 13); }); return K.wind; }, dur: 0.35 },
  // 채찍 팔: 한 팔을 길게 뽑아 옆에서 옆으로 휩쓴다
  lash: { cd: 6, cd0: 2, when: (w, e, p, d) => d < 130 * Z(e) && Math.atan2((p.y - e.y) / 0.62, Math.abs(p.x - e.x)) < 1.15 ? 1.8 : 0, // 몸 살이 쏠려 늘어난 촉수가 땅을 훑는다: 언제나 뒤에서 앞으로 (그림은 몸째 한 장)
    start(w, e, p, mv) { const K = SL.lash; mv.sd = p.x >= e.x ? 1 : -1; mv.ang = armAt(mv.sd, 0.5); mv.t = K.wind + K.sweep + K.after; w.emit({ t: 'kjFanTele', x: e.x, y: e.y, ang: mv.ang, arc: K.to - K.from, r: K.len * Z(e), dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el) { const K = SL.lash, u = (el - K.wind) / K.sweep; if (u < 0) return; if (!mv.on) { mv.on = true; mv.g = 0; w.emit({ t: 'kjSwish', x: e.x, y: e.y }); }
      const v = u - K.lag / K.sweep, at = (q, d) => { const a = armAt(mv.sd, q); return [e.x + Math.cos(a) * d * Z(e), e.y + Math.sin(a) * d * Z(e) * GROUND_RY]; };
      if (mv.g < 6 && v > 0.22 + mv.g * 0.11) { const [x, y] = at(v, 58 + (mv.g % 3) * 24); mv.g++; w.emit({ t: 'kjSmear', x, y, a: armAt(mv.sd, v) + mv.sd * 1.57 }); if (!w.blocked(x, y, 3)) goo(w, x, y, 7 + mv.g % 3); } // 훑고 지나간 자리에 점액
      if (!mv.slap && v >= 1) { mv.slap = true; const [x, y] = at(1, K.len * 0.94); w.emit({ t: 'kjSlap', x, y, r: 13 * Z(e) }); w.emit({ t: 'shake', v: 3 }); }
      if (mv.hit || v < 0 || v > 1.05) return; const [x, y] = at(v, K.len); if (w.k2Seg(e, e.x, e.y, x, y, 15, K.k)) { mv.hit = true; w.knockPlayer(e.x, e.y, K.push); } } },
  ball: { cd: 5, cd0: 1, when: (w, e, p, d) => d > 58 ? 2 : 0.3,
    start(w, e, p, mv, ph) { const K = SL.ball, n = K.n[ph]; w.k2Later(e, K.wind, () => { const a0 = w.k2Lead(e, K.spd, 0.6, { x: e.x, y: e.y - 6 }); for (let i = 0; i < n; i++) w.k2Shot(e, e.x + e.dir * 14 * Z(e), e.y - 6, a0 + (i - (n - 1) / 2) * K.fan, K.spd, { k: K.k, rad: 6, life: K.dist / K.spd, status: 'poison', hand: 'kjBall', seed: i * 7, shatter: { n: K.shards, sp: K.sSpd, dmg: e.atk * K.sK } }); w.emit({ t: 'kjSpit', x: e.x + e.dir * 18 * Z(e), y: e.y - 12, a: a0 }); }); return K.wind; }, dur: 0.4 },
  big: { cd: 13, cd0: 4, ph: 1, when: king((w, e, p, d) => d > 60 ? 2 : 0.4),
    start(w, e, p, mv) { const K = SL.big; w.emit({ t: 'kjSwell', id: e.id, dur: K.wind }); w.k2Later(e, K.wind, () => { const a = w.k2Lead(e, K.spd, 0.6, { x: e.x, y: e.y - 6 }); w.k2Shot(e, e.x + Math.cos(a) * 18, e.y - 6 + Math.sin(a) * 12, a, K.spd, { k: K.k, rad: K.rad, life: K.dist / K.spd, status: 'poison', hand: 'kjBig', shatter: { n: K.shards, sp: 120, dmg: e.atk * 0.45, slimes: K.slimes, of: e.id } }); w.emit({ t: 'kjSpit', x: e.x + e.dir * 18, y: e.y - 20, a }); }); return K.wind; }, dur: 0.45 },
  rain: { cd: 10, cd0: 5, when: king(() => 1.5),
    start(w, e, p, mv, ph) { const K = SL.rain, n = K.n[ph]; w.k2Later(e, K.wind, () => w.emit({ t: 'kjSpout', id: e.id, x: e.x, y: e.y, dur: n * K.gap * 0.6 + 0.2 }));
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.gap, () => { const u = w.player, q = i ? w.floorNear(u.x + w.rng.range(-70, 70), u.y + w.rng.range(-50, 50), 6) || { x: u.x, y: u.y } : { x: u.x, y: u.y }; w.emit({ t: 'kjFall', x: q.x, y: q.y, r: K.r, dur: K.fall });
        w.k2Later(e, K.fall, () => { w.k2Circle(e, q.x, q.y, K.r, K.k, 'poison'); w.emit({ t: 'kjLand', x: q.x, y: q.y, r: K.r }); w.emit({ t: 'shake', v: 2 }); }); }); return K.wind; }, dur: 0.5 },
  // 녹아내려 땅속으로 → 내 곁에서 솟는다 (땅속에서는 맞지 않는다)
  sink: { cd: 8, cd0: 3, when: (w, e, p, d) => d > 120 ? 2.2 : 0.8,
    start(w, e, p, mv) { const K = SL.sink; mv.t = K.down + K.under + K.up + 0.3; w.emit({ t: 'kjMelt', x: e.x, y: e.y, dur: K.down + 0.5 }); return 0; },
    tick(w, e, p, mv, el) { const K = SL.sink, u = w.player; if (el < K.down) return;
      if (el < K.down + K.under) { e.kGone = true; e.invulnT = 0.1; if (!mv.moved) { mv.moved = true; let q = null; for (let i = 0; i < 10 && !q; i++) { const a = w.rng.range(0, 6.28); q = w.floorNear(u.x + Math.cos(a) * K.near, u.y + Math.sin(a) * K.near * 0.8, e.r); } q ||= { x: u.x, y: u.y }; w.emit({ t: 'kjCreep', x: e.x, y: e.y, tx: q.x, ty: q.y, dur: K.under }); e.x = q.x; e.y = q.y; w.emit({ t: 'kjRiseTele', x: q.x, y: q.y, r: K.r * Z(e), dur: K.under + K.up * 0.5 }); } return; }
      if (e.kGone) { e.kGone = false; play(w, mv, 'rise', 9); }
      if (!mv.done && el >= K.down + K.under + K.up * 0.5) { mv.done = true; w.k2Circle(e, e.x, e.y, K.r * Z(e), K.k); w.emit({ t: 'kjBurst', x: e.x, y: e.y, r: K.r * Z(e) }); w.emit({ t: 'shake', v: 4 }); } } },
  puff: { cd: 9, cd0: 3, when: (w, e, p, d) => d < 60 ? 0.6 : 0,
    start(w, e, p, mv) { const K = SL.puff; w.emit({ t: 'kjPuffTele', x: e.x, y: e.y, r: K.r * Z(e), dur: K.wind }); w.k2Later(e, K.wind, () => { if (w.k2Circle(e, e.x, e.y, K.r * Z(e), K.k)) w.knockPlayer(e.x, e.y, K.push); w.emit({ t: 'kjPop', x: e.x, y: e.y, r: K.r * Z(e) }); w.emit({ t: 'shake', v: 7 }); for (let i = 0; i < K.spots; i++) { const a = i / K.spots * 6.28 + w.rng.range(0, 0.4), d = K.r * Z(e) * w.rng.range(0.45, 0.95), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * GROUND_RY; if (!w.blocked(x, y, 3)) goo(w, x, y, 11, 4); } }); return K.wind; }, dur: 0.5 },
  // 삼키기: 입을 쩍 벌려 빨아들이고(거슬러 걸으면 버틴다) → 삼켜지면 우물거리다 멀리 뱉는다
  gulp: { cd: 13, cd0: 4, ph: 1, when: king((w, e, p, d) => d < 150 ? 1.8 : 0),
    start(w, e, p, mv) { const K = SL.gulp; mv.t = K.wind + K.t; w.emit({ t: 'kjGape', id: e.id, x: e.x, y: e.y, ang: mv.ang, arc: K.arc, r: K.len, dur: K.wind + K.t }); return K.wind; },
    tick(w, e, p, mv) { const K = SL.gulp, u = w.player; if (e.windT > 0) return;
      if (mv.ate) { mv.chew -= DT; if (mv.chew > 0) { u.x = e.x; u.y = e.y - 3; u.ccT = Math.max(u.ccT || 0, 0.1); return; } if (!mv.out) { mv.out = true; const L = w.rayLen(e.x, e.y, mv.ang, 60); u.x = e.x + Math.cos(mv.ang) * Math.min(22, L); u.y = e.y + Math.sin(mv.ang) * Math.min(18, L); w.k2Hit(e, (q) => q === u, K.k, e.x, e.y, 'poison'); w.knockPlayer(e.x, e.y, K.spit); w.emit({ t: 'kjSpit', x: e.x + e.dir * 20, y: e.y - 12, a: mv.ang, big: true }); w.emit({ t: 'shake', v: 6 }); mv.t = 0.5; } return; }
      const d = Math.hypot(u.x - e.x, (u.y - e.y) / GROUND_RY), a = Math.atan2((u.y - e.y) / GROUND_RY, u.x - e.x), da = Math.atan2(Math.sin(a - mv.ang), Math.cos(a - mv.ang));
      if (d < K.len && Math.abs(da) < K.arc / 2 + 0.15) { const b = k2ang(u, e), x = u.x + Math.cos(b) * K.pull * DT, y = u.y + Math.sin(b) * K.pull * DT; if (!w.blocked(x, y, u.r || 5)) { u.x = x; u.y = y; } if (d < K.mouth) { mv.ate = true; mv.chew = K.chew; mv.t = K.chew + 0.6; play(w, mv, 'spit', 6); w.emit({ t: 'kjGulp', x: e.x, y: e.y }); } } } },
  // 통통 뛰기: 납작해졌다 튀어 올라 내 자리로 떨어지기를 되풀이한다
  bounce: { cd: 10, cd0: 4, when: (w, e, p, d) => d > 40 ? 1.8 : 0.8,
    start(w, e, p, mv, ph) { mv.n = e.isHalf ? 3 : SL.bounce.n[ph]; mv.i = 0; mv.st = 'sq'; mv.u = 0; mv.t = 9.5; pin(mv, 'bounce', 0); return 0; },
    tick(w, e, p, mv) { const K = SL.bounce, u = w.player; mv.u += DT;
      if (mv.st === 'sq') { if (mv.u < (mv.i ? K.sq * 0.7 : K.sq + 0.2)) return; if (mv.i >= mv.n) return false; const a = k2ang(e, u), d = Math.min(K.len, Math.hypot(u.x - e.x, u.y - e.y)), q = w.floorNear(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, e.r) || { x: e.x, y: e.y }; Object.assign(mv, { st: 'air', u: 0, x0: e.x, y0: e.y, x1: q.x, y1: q.y }); e.dir = q.x >= e.x ? 1 : -1; w.emit({ t: 'kjRiseTele', x: q.x, y: q.y, r: K.r * Z(e), dur: K.air }); w.emit({ t: 'kjJump', x: e.x, y: e.y }); pin(mv, 'bounce', 1); return; }
      const v = Math.min(1, mv.u / K.air); e.x = mv.x0 + (mv.x1 - mv.x0) * v; e.y = mv.y0 + (mv.y1 - mv.y0) * v; e.jumpH = K.h * Z(e) * 4 * v * (1 - v); pin(mv, 'bounce', v < 0.25 ? 1 : v < 0.6 ? 2 : 3);
      if (v >= 1) { e.jumpH = 0; mv.i++; mv.st = 'sq'; mv.u = 0; pin(mv, 'bounce', 4); w.k2Circle(e, e.x, e.y, K.r * Z(e), K.k); w.emit({ t: 'kjBurst', x: e.x, y: e.y, r: K.r * Z(e), flat: true }); w.emit({ t: 'shake', v: 4 }); goo(w, e.x, e.y, 14); } } },
  // 왕관 던지기: 관이 날아갔다 되돌아온다 (갈 때 · 올 때 한 번씩) · 그동안 맨머리
  toss: { cd: 9, cd0: 3, when: king((w, e, p, d) => d > 50 ? 1.6 : 0.6),
    start(w, e, p, mv) { const K = SL.toss; mv.t = 9.5; w.emit({ t: 'kjLane', x: e.x, y: e.y, a: mv.ang, len: K.len, dur: K.wind, w: 22 });
      w.k2Later(e, K.wind, () => { mv.cr = w.k2Obj({ kind: 'kjCrown', src: e, x: e.x, y: e.y, a: mv.ang, t: 4, gone: 0, back: false, hit: false,
        tick(w, o) { const u = w.player; if (!o.back) { o.x += Math.cos(o.a) * K.spd * DT * (1.15 - 0.75 * o.gone / K.len); o.y += Math.sin(o.a) * K.spd * DT * (1.15 - 0.75 * o.gone / K.len); o.gone += K.spd * DT * (1.15 - 0.75 * o.gone / K.len); if (o.gone >= K.len * 0.97 || w.rayLen(o.x, o.y, o.a, 10) < 6) { o.back = true; o.hit = false; w.emit({ t: 'kjTurn', x: o.x, y: o.y }); } }
          else { const b = k2ang(o, e), v = Math.min(300, 90 + (o.bt = (o.bt || 0) + DT) * 420); o.x += Math.cos(b) * v * DT; o.y += Math.sin(b) * v * DT; if (Math.hypot(o.x - e.x, o.y - e.y) < 12) { mv.caught = true; w.emit({ t: 'kjCatch', x: e.x, y: e.y }); return false; } }
          if (!o.hit && Math.hypot(u.x - o.x, (u.y - o.y) / GROUND_RY) < K.r + (u.r || 5)) { o.hit = true; w.k2Hit(e, (q) => q === u, K.k, o.x, o.y, 'bleed'); } } }); }); return K.wind; },
    tick(w, e, p, mv, el) { if (el > SL.toss.wind + 0.4 && mv.show !== 'bald') play(w, mv, 'bald', 8, [0, 4]); if (mv.caught || el > 5) return false; } },
  // 젤리 물결: 옆으로 늘어선 물결이 밀려온다 · 한 곳만 비어 있다
  wave: { cd: 12, cd0: 5, when: king((w, e, p, d) => d > 60 ? 1.6 : 0.4),
    start(w, e, p, mv, ph) { const K = SL.wave, n = K.n[ph]; for (let i = 0; i < n; i++) w.k2Later(e, Math.max(0, K.wind + i * K.every - 0.05), () => { const a = i ? k2ang(e, w.player) : mv.ang, gap = w.rng.range(-0.34, 0.34) * K.span; w.emit({ t: 'kjHeave', x: e.x, y: e.y, a }); w.emit({ t: 'shake', v: 3 });
        w.k2Obj({ kind: 'kjWave', src: e, x: e.x + Math.cos(a) * 16, y: e.y + Math.sin(a) * 12, a, gap, span: K.span, gapW: K.gapW, t: K.len / K.spd, hit: false, tick(w, o) { o.x += Math.cos(a) * K.spd * DT; o.y += Math.sin(a) * K.spd * DT * 0.9; if (o.hit) return; const u = w.player, dx = u.x - o.x, dy = u.y - o.y, f = dx * Math.cos(a) + dy * Math.sin(a), s = -dx * Math.sin(a) + dy * Math.cos(a);
          if (Math.abs(f) < K.w / 2 + 5 && Math.abs(s) < K.span / 2 + 4 && Math.abs(s - gap) > K.gapW / 2 - 4) { o.hit = true; if (w.k2Hit(e, (q) => q === u, K.k, o.x, o.y, 'poison')) w.knockPlayer(u.x - Math.cos(a) * 20, u.y - Math.sin(a) * 20, K.push); } } }); });
      mv.t = K.wind + (n - 1) * K.every + 0.4; return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = SL.wave; if (K.n[ph] > 1 && el > K.wind + 0.45 && !mv.re) { mv.re = true; play(w, mv, 'wave', 7); } } },
  // 움켜쥐는 손: 내 발밑에서 젤리 손이 차례로 솟는다 · 잡히면 잠깐 묶인다
  grab: { cd: 9, cd0: 4, when: king((w, e, p, d) => d > 50 ? 1.7 : 0.5),
    start(w, e, p, mv, ph) { const K = SL.grab, n = K.n[ph]; mv.t = K.wind + n * K.every + 0.5;
      for (let i = 0; i < n; i++) w.k2Later(e, K.wind + i * K.every, () => { const u = w.player, x = u.x + (i % 2 ? (u.walkVx || 0) * 0.45 : 0), y = u.y + (i % 2 ? (u.walkVy || 0) * 0.45 : 0), q = w.k2Spot(x, y, 4) || { x: u.x, y: u.y }; w.emit({ t: 'kjRiseTele', x: q.x, y: q.y, r: K.r, dur: K.tele });
        w.k2Later(e, K.tele, () => { const got = w.k2Circle(e, q.x, q.y, K.r, K.k); if (got) u.ccT = Math.max(u.ccT || 0, K.hold); w.emit({ t: 'kjHand', x: q.x, y: q.y + 1, got }); }); }); return K.wind; } },
  // 웅덩이 모으기: 내 둘레의 웅덩이들이 한가운데로 기어 모여 분수로 솟는다
  pools: { cd: 13, cd0: 6, when: king(() => 1.4),
    start(w, e, p, mv, ph) { const K = SL.pools, n = K.n[ph]; w.k2Later(e, K.wind, () => { const u = w.player, cx = u.x, cy = u.y, a0 = w.rng.range(0, 6.28); w.emit({ t: 'kjRiseTele', x: cx, y: cy, r: K.br, dur: K.t });
        for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28; w.k2Obj({ kind: 'kjPool', src: e, x: cx + Math.cos(a) * K.d, y: cy + Math.sin(a) * K.d * GROUND_RY, t: K.t, seed: i * 3, tick(w, o) { const v = Math.min(1, o.el / K.t) ** 1.7, r = K.d * (1 - v), b = a + v * 1.6; o.x = cx + Math.cos(b) * r; o.y = cy + Math.sin(b) * r * GROUND_RY; slow(w, o.x, o.y, K.r + 4); } }); }
        w.k2Later(e, K.t, () => { if (w.k2Circle(e, cx, cy, K.br, K.k, 'poison')) w.knockPlayer(cx, cy, 60); w.emit({ t: 'kjGeyser', x: cx, y: cy, r: K.br }); w.emit({ t: 'shake', v: 6 }); goo(w, cx, cy, 18, 4); }); }); return K.wind; }, dur: 0.6 },
  // 팽이: 돌며 방울을 나선으로 뿌린다
  spin: { cd: 12, cd0: 5, when: () => 1.4,
    start(w, e, p, mv) { mv.t = SL.spin.wind + SL.spin.t; mv.a = mv.ang; mv.f = 0; return SL.spin.wind; },
    tick(w, e, p, mv, el, ph) { const K = SL.spin, u = w.player; if (e.windT > 0) return; if (!mv.on) { mv.on = true; play(w, mv, 'spin', 14, [1, 7]); } const b = k2ang(e, u); w.k2Move(e, e.x + Math.cos(b) * K.move * DT, e.y + Math.sin(b) * K.move * DT);
      if ((mv.f -= DT) <= 0) { mv.f = K.every * (e.isHalf ? 1.5 : 1); mv.a += K.turn; const n = K.arms[ph] - (e.isHalf ? 1 : 0); for (let i = 0; i < n; i++) w.k2Shot(e, e.x + Math.cos(mv.a + i / n * 6.28) * 16 * Z(e), e.y - 4 + Math.sin(mv.a + i / n * 6.28) * 10, mv.a + i / n * 6.28, K.spd, { k: K.k, rad: 4, life: 1.7, status: 'poison', hand: 'kjDrop' }); w.emit({ t: 'kjWhirl', id: e.id, x: e.x, y: e.y, a: mv.a }); } } },
  // 왕의 부름: 관 쓴 작은 슬라임들 · 오래 살려 두면 왕이 도로 먹고 회복한다
  call: { cd: 20, cd0: 6, ph: 1, when: king((w, e) => w.k2Minions(e).filter((m) => m.slimeOf === e.id).length < 2 ? 1.6 : 0),
    start(w, e, p, mv, ph) { const K = SL.call; w.k2Later(e, K.wind, () => { const had = new Set(w.enemies); w.slimeSpawnAt(e.x + e.dir * 20, e.y + 6, K.n[ph], e.id); w.emit({ t: 'kjCall', x: e.x, y: e.y });
        for (const m of w.enemies) if (!had.has(m)) w.k2Obj({ kind: 'kjSquire', src: e, m, x: m.x, y: m.y, t: K.life + 1.4, tick(w, o) { if (m.dead) return false; if (o.el > K.life) { const b = k2ang(m, e), l = Math.hypot(e.x - m.x, e.y - m.y); m.x += Math.cos(b) * 190 * DT; m.y += Math.sin(b) * 190 * DT; o.eat = true; if (l < 22) { m.dead = true; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * K.heal); w.emit({ t: 'kjEat', x: e.x, y: e.y }); w.emit({ t: 'text', x: e.x, y: e.y - 50, text: '+' + Math.round(e.maxHp * K.heal), color: '#7dff8a' }); return false; } } o.x = m.x; o.y = m.y; } }); }); return K.wind; }, dur: 0.7 },
  // 구르기: 공이 되어 굴러온다 · 벽에 튕기며 나를 다시 겨눈다 · 다 튕기면 퍼져서 빈틈
  roll: { cd: 14, cd0: 5, when: (w, e, p, d) => d > 80 ? 2 : 0.6,
    start(w, e, p, mv, ph) { const K = SL.roll; if (w.k2Ray(e, mv.ang, 90) < 60) return false; mv.t = 9.5; mv.legs = e.isHalf ? 2 : K.legs[ph]; play(w, mv, 'curl', 6); w.emit({ t: 'kjLane', x: e.x, y: e.y, a: mv.ang, len: w.k2Ray(e, mv.ang, 260), dur: K.curl, w: 34 * Z(e) }); return K.curl; },
    tick(w, e, p, mv, el) { const K = SL.roll, u = w.player; if (e.windT > 0) return; if (!mv.on) { mv.on = true; mv.lt = 0; play(w, mv, 'roll', 13, [0, 8]); } mv.lt += DT;
      const want = k2ang(e, u), da = Math.atan2(Math.sin(want - mv.ang), Math.cos(want - mv.ang)); mv.ang += Math.max(-0.7 * DT, Math.min(0.7 * DT, da)); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      if ((mv.g = (mv.g || 0) - DT) <= 0) { mv.g = 0.09; goo(w, e.x, e.y + 2, 9 * Z(e)); w.emit({ t: 'kjRut', x: e.x, y: e.y, a: mv.ang }); }
      if (!mv.hit && Math.hypot(u.x - e.x, (u.y - e.y) / GROUND_RY) < 19 * Z(e) + (u.r || 5)) { mv.hit = true; if (w.k2Hit(e, (q) => q === u, K.k, e.x, e.y)) w.knockPlayer(e.x, e.y, K.push); }
      const ok = w.k2Move(e, e.x + Math.cos(mv.ang) * K.spd * DT, e.y + Math.sin(mv.ang) * K.spd * DT * 0.9);
      if (!ok || mv.lt > K.max) { w.emit({ t: 'kjBump', x: e.x + Math.cos(mv.ang) * 16 * Z(e), y: e.y + Math.sin(mv.ang) * 10, a: mv.ang }); w.emit({ t: 'shake', v: 5 }); if (--mv.legs <= 0 || mv.lt > K.max) return daze(w, e, K.daze); mv.ang = k2ang(e, u); mv.hit = false; mv.lt = 0; } } },
};
const EXTRA = { dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 2; e.takeK = 1.4; w.emit({ t: 'kjDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } } };
export const SLIME_KIT = { gap: [0.6, 1.1], melee: { r: 60, t: 2, use: ['puff', 'lash'] }, skills: SK, extra: EXTRA };
const kit = makeKit('slime', SLIME_KIT), base = { ...kit };
export const SlimeMethods = {
  ...kit,
  slimeTimers(e) {
    const K = base.slimeTimers.call(this, e), T = SL.trail;
    if (e.kGone && e.mv?.k !== 'sink') e.kGone = false; if (e.jumpH > 0 && !e.mv) e.jumpH = 0; if (e.takeK > 1 && e.mv?.k !== 'dazed') e.takeK = 1; // 끊겨도 숨은 채 · 뜬 채 남지 않게
    if (!e.isHalf && (e.bphase || 0) >= 2 && !(e.morphT > 0) && !e.dead) { this.slimeSplit(e, true); return K; } // 3단계: 둘로 갈라진다
    if ((e.trailT = (e.trailT || 0) - DT) <= 0 && !e.kGone && !(e.jumpH > 0) && Math.hypot(e.x - (e.lx ?? e.x + 9), e.y - (e.ly ?? e.y)) > 3) { e.trailT = T.every; e.lx = e.x; e.ly = e.y; goo(this, e.x, e.y + 2, T.r * Z(e)); } // 움직였으면 점액 한 점
    return K;
  },
  slimeStart(e, p, k) { const r = base.slimeStart.call(this, e, p, k); if (r && e.isHalf) e.mvCd *= 1.7; return r; }, // 둘이 번갈아 쉬며 친다
  slimePick(e, p, dist) { const had = e.mv, r = base.slimePick.call(this, e, p, dist); if (r && e.isHalf && e.mv !== had) e.mvCd *= 1.7; return r; },
  // 거대 슬라임공이 터진 자리에서 작은 슬라임 (보스 부하 최대 4)
  slimeSpawnAt(x, y, n, boss) {
    const alive = this.enemies.filter((o) => !o.dead && o.summoned && o.slimeOf === boss).length;
    for (let i = 0; i < Math.min(n, BOSS_ADDS_MAX - alive); i++) {
      const a = (i / n) * Math.PI * 2 + this.rng.range(0, 1), q = this.floorNear(x + Math.cos(a) * 14, y + Math.sin(a) * 10, 6); if (!q) continue;
      const m = this.makeEnemy('slime', q.x, q.y, { summoned: true, noAffix: true }); m.summoned = true; m.slimeOf = boss; m.summoner = boss; m.state = 'chase'; m.home = { x: q.x, y: q.y };
      this.enemies.push(m); this.emit({ t: 'kjDrip', x, y: y - 6, tx: q.x, ty: q.y, dur: 0.35 });
    }
  },
  // 3단계가 되거나 (그 전에) 쓰러질 때: 둘로 갈라진다 (true면 죽지 않는다 — 큰 몸은 사라지고 작은 몸 둘이 남는다)
  slimeSplit(e, phase = false) {
    if (e.isHalf) { // 갈라진 하나가 쓰러졌다: 남은 하나가 이 층의 주인
      const other = this.enemies.find((o) => o !== e && !o.dead && o.isHalf && o.splitOf === e.splitOf);
      if (other && this.climb?.boss === e) { this.climb.boss = other; if (this.tower) this.tower.boss = other; }
      return false;
    }
    const hp = phase ? Math.max(1, e.hp / 2) : e.maxHp * SL.split.hp, halves = [];
    for (const sd of [-1, 1]) {
      const q = this.floorNear(e.x + sd * SL.split.gap, e.y, 8) || { x: e.x, y: e.y };
      const h = this.makeEnemy(e.defId, q.x, q.y, { noAffix: true });
      Object.assign(h, { isHalf: true, splitOf: e.id, hp, maxHp: hp, barMax: e.maxHp, champion: e.champion, bphase: 2, forms: e.forms, looks: e.looks, atk: e.atk, scale: e.scale, state: 'chase', climb: e.climb, lair: false, enraged: e.enraged, dir: sd }); // barMax: 체력바는 원래 몸의 것 (둘의 합)
      h.r = Math.round(e.r * 0.75); h.invulnT = 0.5; h.mvCd = 0.8 + (sd > 0 ? 0.6 : 0); this.enemies.push(h); this.aggro(h); halves.push(h);
    }
    if (this.climb?.boss === e) this.climb.boss = halves[0];
    if (this.tower?.boss === e) this.tower.boss = halves[0];
    this.emit({ t: 'kjSplit', x: e.x, y: e.y, ids: halves.map((h) => h.id) }); this.emit({ t: 'shake', v: 6 });
    e.dead = true; e.mv = null;
    this.emit({ t: 'text', x: e.x, y: e.y - 34, text: '둘로 갈라졌다!', color: '#9be15d' });
    return true;
  },
  // 지나간 길의 점액: 3초 · 밟으면 느려진다 (독액 웅덩이와 같은 끈적임 p.oozeT)
  updateSlimeTrail() {
    const L = this.slimeTrail; if (!L?.length) return;
    const p = this.player;
    for (const o of L) { o.t -= DT; if (o.t > 0 && Math.hypot(p.x - o.x, (p.y - o.y) / 0.6) < o.r && !(p.airT > 0)) p.oozeT = 0.15; }
    this.slimeTrail = L.filter((o) => o.t > 0);
  },
  // 슬라임공이 터진다: 사방으로 방울
  slimeShatter(pr) {
    const s = pr.shatter, off = this.rng.range(0, Math.PI);
    for (let i = 0; i < s.n; i++) { const a = off + (i / s.n) * Math.PI * 2; this.k2Shot(pr.src, pr.x + Math.cos(a) * 9, pr.y + Math.sin(a) * 9, a, s.sp, { life: 0.9, dmg: s.dmg, type: pr.type, rad: 4, status: 'poison', hand: 'kjDrop' }); }
    if (s.slimes) this.slimeSpawnAt(pr.x, pr.y, s.slimes, s.of);
    this.emit({ t: 'kjBallPop', x: pr.x, y: pr.y, big: !!s.slimes });
  },
};

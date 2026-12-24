// 45층 수호자 시체골렘 (wraithLord.ownKit = 'corpse' · 2026-12-24 다시 씀): 붙잡고 끈다 — 잡히지 마라
//   왼팔이 쭉 늘어나 나를 잡아끈다(헛치면 무덤 벽에 박혀 끙끙 뽑는다) · 두 팔을 벌리고 와락 달려든다(헛디디면 엎어진다) · 잡히면 치켜들어 메치거나 곁의 독 웅덩이에 던진다
//   땅이 썩어 들어간 자리 = 곧 치는 자리 · 핏줄이 기어 오는 쪽 = 곧 팔이 뻗는 쪽 · 커지는 그림자 = 던진 시체 (render/corpsefx.js 'cg…')
//   훅 · 올려치기(띄운다) · 땅 찍기 · 뻗는 팔 · 와락 · 시체 던지기(웅덩이 · 2단계부터 거기서 좀비) · 썩은 숨(안개가 남는다 · 2단계~) · 좀비 부르기 · 부하 먹기(2단계~ · 세게 맞으면 놓친다) · 발 구르기 셋(2단계~) · 몸 터뜨리기(3단계 · 살덩이가 기어 돌아올 때까지 텅 비어 있다)
// 문 장치: 처음엔 2단계까지 — 쓰러지면 문이 열린다(가짜) · 문에서 G → 문이 썩어 가라앉고 골렘이 일어나 3단계
//   · 진짜로 쓰러지면 문이 다시 솟으며 나를 묶는다 → 풀리자마자 머리가 들이받는다 (바로 굴러야 한다)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const CG = {
  hook: { wind: 0.4, arc: 1.5, len: 56, k: 1.3, push: 24 },
  upper: { wind: 0.42, len: 48, w: 30, k: 1.4, T: 0.62, h: 44, go: 18 },
  slam: { wind: 0.56, off: 38, r: 48, k: 1.55 },
  grab: { wind: 0.54, lock: 0.17, len: [170, 195, 220], spd: 760, w: 16, k: 0.5, pull: 0.3, back: 0.24, stuck: [1.7, 1.55, 1.4], takeK: 1.35 },
  rush: { wind: 0.52, dist: [240, 270, 300], spd: 330, turn: 0.9, r: 25, k: 0.4, trip: [1.3, 1.2, 1.1], crash: [1.6, 1.5, 1.4], takeK: 1.3 },
  hold: { lift: 0.36, up: 0.24, k: 1.5, far: [44, 175], fly: 0.46, pk: 1.2 },
  toss: { wind: 0.55, fly: 0.56, r: 40, k: 1.4, pool: 36, poolT: [7, 8, 9], pk: 0.22, crawl: 1.0 },
  breath: { wind: 0.5, arc: 1.15, len: 108, k: 1.0, fog: [3.4, 4, 4.6], tick: 0.5, fk: 0.22 },
  adds: { wind: 0.7, n: [2, 3, 3], max: 4, rise: 0.7 },
  eat: { wind: 0.34, reach: 190, drag: 0.42, chew: 0.62, heal: 0.06, cut: 0.04, lose: 0.95 },
  stomp: { wind: 0.42, rs: [46, 72, 100], gap: 0.4, k: 1.25 },
  burst: { wind: 0.7, r: 82, k: 1.6, n: 12, fly: 0.5, far: [70, 150], ck: 0.6, back: 2.05, crawl: 0.32, hollow: 2.2, takeK: 1.4 },
  ambush: { stir: 0.35, rise: 1.15, wind: 0.5, T: 0.5, free: 0.2, w: 42, k: 0.6, past: 44, buf: 0.25 },
};
const C = CG, PI2 = Math.PI * 2;
const pd = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const gA = (a) => Math.atan2(Math.sin(a) / GROUND_RY, Math.cos(a)); // 화면 각 → 눌린 땅의 각 (부채꼴 판정 · 그림)
const only = (w) => (q) => q === w.player;
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const pose = (mv, k, i) => { mv.show = k; mv.showAt = 0; mv.showFps = 1; mv.showLoop = [i, i + 1]; }; // 그 장면 하나
const seep = (w, o) => w.emit({ t: 'cgSeep', ...o });
const pools = (w) => (w.k2Objs || []).filter((o) => o.kind === 'cgPool' && o.t > 0.8);
const food = (w, e) => w.k2Minions(e).filter((m) => Math.hypot(m.x - e.x, m.y - e.y) < C.eat.reach).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
// 하던 것을 모두 놓친다
const seize = (p) => { p.castT = 0; p.castSkill = null; p.channel = null; p.charging = null; p.rush = null; p.combo = null; p.dance = null; p.windupT = 0; p.bowDraw = null; p.dashT = 0; p.kb = null; p.motion = null; p.moving = false; p.shadowWalk = null; p.combo = null; };
const land = (w, x, y, fx, fy) => (w.blocked(x, y, w.player.r || 5) ? w.k2Spot(x, y, 5) || { x: fx, y: fy } : { x, y });
// 독 웅덩이: 밟으면 느려지고 중독 (골렘이 나를 던져 넣기도 한다)
const pool = (w, e, x, y, T) => w.k2Obj({ kind: 'cgPool', src: e, keep: true, x, y, r: C.toss.pool, t: T, cd: 0.2, tick(_, z) { const pl = w.player; if (pl.flung || pd(pl, z.x, z.y) > z.r) return; pl.oozeT = 0.15; if ((z.cd -= DT) <= 0) { z.cd = 0.5; w.k2Hit(null, only(w), C.toss.pk, z.x, z.y, 'poison', { atk: e.atk, direct: true }); } } });
// ── 늘어나는 왼팔: st 'go' 뻗는 중 · 'pull' 끌어오는 중 · 'stuck' 벽에 박힘 · 'back' 거두는 중 (손은 mv.arm · 팔은 그림이 팔꿈치에서 잇는다) ──
const place = (e, mv) => { const o = mv.arm; o.x = e.x + Math.cos(mv.a) * mv.d; o.y = e.y + Math.sin(mv.a) * mv.d; o.a = mv.a; o.st = mv.st; };
const armOut = (w, e, mv, a) => { mv.a = a; mv.d = 20; mv.st = 'go'; mv.q = 0; mv.arm = w.k2Obj({ kind: 'cgArm', src: e, x: e.x, y: e.y, z: 15, a, t: 60, tick: () => e.mv === mv && !mv.off }); place(e, mv); show(w, mv, 'reach', 11, [0, 2]); w.emit({ t: 'cgShoot', id: e.id, x: e.x, y: e.y, a }); };
const step = (mv, st) => { mv.st = st; mv.q = 0; mv.d0 = mv.d; };
const toHold = (w, e) => { e.mv = null; e.takeK = 1; w.k2Start(e, w.player, 'corpse', 'hold'); return true; };

const SK = {
  hook: { cd: 2.2, cd0: 0.4, when: (w, e, p, d) => d < 66 ? 3 : 0, // 커다란 왼손으로 후려친다
    start(w, e, p, mv) { const K = C.hook; mv.g = gA(mv.ang); seep(w, { kind: 'fan', x: e.x, y: e.y, a: mv.g, arc: K.arc, r: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.hook; mv.won = w.k2Fan(e, e.x, e.y, mv.g, K.arc, K.len, K.k); if (mv.won) w.knockPlayer(e.x, e.y, K.push, { ang: mv.ang + 1.2 * e.dir });
      w.emit({ t: 'cgHook', x: e.x, y: e.y, a: mv.g, r: K.len, arc: K.arc, dir: e.dir }); w.emit({ t: 'shake', v: 3 }); } },
  upper: { cd: 4, cd0: 1.5, when: (w, e, p, d) => d < 58 ? 1.4 : 0, // 땅을 긁으며 올려쳐 띄운다 → 떨어질 자리를 내리찍는다
    start(w, e, p, mv) { const K = C.upper; seep(w, { kind: 'lane', x: e.x, y: e.y, a: mv.ang, r: K.len, w: K.w / 2, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.upper, ca = Math.cos(mv.ang), sa = Math.sin(mv.ang), pl = w.player;
      mv.won = w.k2Seg(e, e.x, e.y, e.x + ca * K.len, e.y + sa * K.len, K.w, K.k); w.emit({ t: 'cgUpper', x: e.x + ca * K.len * 0.72, y: e.y + sa * K.len * 0.72, a: mv.ang, dir: e.dir }); w.emit({ t: 'shake', v: 5 });
      if (mv.won) { const q = land(w, pl.x + ca * K.go, pl.y + sa * K.go, pl.x, pl.y); seize(pl); pl.flung = { t: 0, T: K.T, x1: pl.x, y1: pl.y, x2: q.x, y2: q.y, h: K.h }; } } },
  slam: { cd: 6, cd0: 1.5, when: (w, e, p, d) => d < 96 ? 2 : 0, // 두 손을 모아 내리찍는다
    start(w, e, p, mv) { const K = C.slam, F = w.player.flung, tx = F ? F.x2 : p.x, ty = F ? F.y2 : p.y; mv.ang = Math.atan2(ty - e.y, tx - e.x); const d = Math.min(K.off, Math.hypot(tx - e.x, ty - e.y)); mv.x = e.x + Math.cos(mv.ang) * d; mv.y = e.y + Math.sin(mv.ang) * d; seep(w, { kind: 'disc', x: mv.x, y: mv.y, r: K.r, dur: K.wind }); mv.t = K.wind + 0.36; return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.slam; w.k2Circle(e, mv.x, mv.y, K.r, K.k); w.emit({ t: 'cgSlam', x: mv.x, y: mv.y, r: K.r }); w.emit({ t: 'shake', v: 8 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id }); } },
  grab: { cd: 6, cd0: 1, when: (w, e, p, d) => d > 58 && d < 235 ? 2.8 : 0, // 왼팔이 늘어난다: 잡히면 끌려가고 · 헛치면 벽에 박힌다
    start(w, e, p, mv, ph) { const K = C.grab; mv.t = 30; mv.L = K.len[ph]; mv.vein = w.k2Obj({ kind: 'cgVein', src: e, x: e.x, y: e.y, a: mv.ang, len: K.len[ph], wind: K.wind, t: 30, tick(_, o) { if (e.mv !== mv) return false; o.a = mv.ang; o.lock = e.windT <= K.lock; if (!mv.st) o.len = w.rayLen(e.x, e.y, o.a, K.len[ph]) + 4; /* 무덤 앞에서 끊긴다: 그 뒤에 서면 팔이 박힌다 */ if (mv.st && !o.done) { o.done = true; o.t = 0.4; } } }); return K.wind; },
    tick(w, e, p, mv, el, ph) { const K = mv.K || C.grab, pl = w.player;
      if (e.windT > 0) { if (e.windT > K.lock) { mv.ang = Math.atan2(pl.y + (pl.walkVy || 0) * 0.12 - e.y, pl.x + (pl.walkVx || 0) * 0.12 - e.x); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; } return true; }
      if (!mv.st) { mv.L = w.rayLen(e.x, e.y, mv.ang, K.len[ph]); mv.wall = K.force || mv.L < K.len[ph] - 2; armOut(w, e, mv, mv.ang); }
      mv.q += DT;
      if (mv.st === 'go') { const d0 = mv.d; mv.d = Math.min(mv.L, mv.d + K.spd * DT); place(e, mv); const ca = Math.cos(mv.a), sa = Math.sin(mv.a), dx = pl.x - e.x, dy = pl.y - e.y, u = dx * ca + dy * sa;
        if (!mv.tried && Math.abs(-dx * sa + dy * ca) < K.w / 2 + (pl.r || 5) && u > d0 - 26 && u < mv.d + 9) { mv.tried = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y, null, { sure: true })) { mv.won = true; seize(pl); pl.held = { id: e.id, k: mv.k, o: mv.arm }; step(mv, 'pull'); show(w, mv, 'reach', 11, [2, 6]); w.emit({ t: 'cgCatch', x: mv.arm.x, y: mv.arm.y, a: mv.a }); w.emit({ t: 'shake', v: 4 }); return true; } }
        if (mv.d >= mv.L) { if (!mv.wall) { step(mv, 'back'); return true; } step(mv, 'stuck'); e.takeK = K.takeK; show(w, mv, 'reach', 9, [2, 6]); w.emit({ t: 'cgStuck', x: mv.arm.x, y: mv.arm.y, a: mv.a }); w.emit({ t: 'shake', v: 6 }); } place(e, mv); return true; }
      if (mv.st === 'pull') { const u = Math.min(1, mv.q / K.pull); mv.d = mv.d0 + (24 - mv.d0) * u * u; place(e, mv); pl.x = mv.arm.x; pl.y = mv.arm.y; pl.ccT = Math.max(pl.ccT || 0, 0.06); return u < 1 ? true : toHold(w, e); }
      if (mv.st === 'stuck') { mv.arm.jig = mv.q; if (mv.q < K.stuck[ph]) return true; step(mv, 'back'); e.takeK = 1; w.emit({ t: 'cgPop', x: mv.arm.x, y: mv.arm.y, a: mv.a }); return true; }
      const u = Math.min(1, mv.q / K.back); mv.d = mv.d0 + (18 - mv.d0) * u; place(e, mv); return u < 1; } },
  rush: { cd: 8, cd0: 2.5, when: (w, e, p, d) => d > 84 ? 2.2 : 0, // 두 팔을 벌리고 와락: 닿으면 붙잡힌다 · 헛디디면 앞으로 엎어진다
    start(w, e, p, mv) { mv.t = 30; mv.go = 0; w.emit({ t: 'cgRoar', id: e.id, x: e.x, y: e.y, dur: C.rush.wind }); return C.rush.wind; },
    tick(w, e, p, mv, el, ph) { const K = C.rush, pl = w.player, a0 = k2ang(e, pl);
      if (e.windT > 0) { mv.ang = a0; e.dir = Math.cos(a0) >= 0 ? 1 : -1; return true; }
      if (mv.st === 'trip') { mv.q += DT; const v = Math.max(0, 1 - mv.q / 0.34); if (v > 0 && !mv.crash) w.k2Move(e, e.x + Math.cos(mv.ang) * 170 * v * DT, e.y + Math.sin(mv.ang) * 170 * v * DT); if (!mv.thud && mv.q > 0.26) { mv.thud = true; w.emit({ t: 'cgFlop', x: e.x + e.dir * 16, y: e.y, dir: e.dir }); w.emit({ t: 'shake', v: 6 }); }
        const T = mv.T; if (mv.q > 0.5 && mv.q < T && mv.showLoop == null) show(w, mv, 'trip', 5, [5, 7]); if (mv.q > T && !mv.up) { mv.up = true; e.takeK = 1; show(w, mv, 'rise', 13, null, 2); } return mv.q < T + 0.36; }
      const da = wrap(a0 - mv.ang); if (!mv.hit) mv.ang += Math.max(-K.turn * DT, Math.min(K.turn * DT, da)); const s = K.spd * DT; mv.go += s; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      const fall = (T, crash) => { mv.st = 'trip'; mv.q = 0; mv.T = T; mv.crash = crash; e.takeK = K.takeK; show(w, mv, 'trip', 13, null, crash ? 1 : 0); return true; };
      if (!mv.hit && Math.hypot(pl.x - e.x, (pl.y - e.y) / 0.8) < K.r + (pl.r || 5)) { mv.hit = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y, null, { sure: true })) { mv.won = true; w.emit({ t: 'cgCatch', x: pl.x, y: pl.y, a: mv.ang }); w.emit({ t: 'shake', v: 5 }); seize(pl); return toHold(w, e); } }
      if (!w.k2Move(e, e.x + Math.cos(mv.ang) * s, e.y + Math.sin(mv.ang) * s)) { w.emit({ t: 'cgWall', x: e.x + Math.cos(mv.ang) * e.r, y: e.y + Math.sin(mv.ang) * e.r * 0.7, a: mv.ang }); w.emit({ t: 'shake', v: 10 }); return fall(K.crash[ph], true); } // 벽에 처박혔다
      if ((mv.tr = (mv.tr || 0) - DT) <= 0) { mv.tr = 0.09; w.emit({ t: 'cgTrail', x: e.x - Math.cos(mv.ang) * 8, y: e.y + 2, dir: e.dir }); }
      return mv.go > K.dist[ph] ? fall(K.trip[ph], false) : true; } },
  toss: { cd: 5.5, cd0: 1, when: (w, e, p, d) => d > 56 ? 2 : 0.2, // 시체를 던진다: 떨어진 자리가 독 웅덩이 · 2단계부터 거기서 좀비가 기어 나온다
    start(w, e, p, mv) { mv.t = C.toss.wind + 0.36; return C.toss.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.toss, pl = w.player, a = w.k2Lead(e, 260), d = Math.min(240, Math.hypot(pl.x - e.x, pl.y - e.y)), q = w.k2Spot(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d) || { x: pl.x, y: pl.y };
      w.emit({ t: 'cgHurl', id: e.id, x: e.x, y: e.y });
      w.k2Obj({ kind: 'cgCorpse', src: e, keep: true, x0: e.x + e.dir * 14, y0: e.y, x: q.x, y: q.y, r: K.r, t: K.fly, dir: q.x >= e.x ? 1 : -1, tick(_, o) { if (o.t > DT * 1.01) return; w.k2Circle(e, o.x, o.y, K.r, K.k, 'poison'); w.emit({ t: 'cgSplat', x: o.x, y: o.y, r: K.r }); w.emit({ t: 'shake', v: 5 }); pool(w, e, o.x, o.y, K.poolT[ph]);
        if (ph >= 1 && !e.dead && w.k2Minions(e).length < C.adds.max) w.k2Later(e, K.crawl, () => { if (w.k2Minions(e).length >= C.adds.max || e.cgDown) return; const m = w.k2Summon(e, 'ghoul', o.x, o.y, { atk: 0.35, hp: 0.03 }); m.cgZombie = true; w.emit({ t: 'cgRise', x: o.x, y: o.y, wet: true }); }); return false; } }); } },
  breath: { cd: 9, cd0: 1.5, ph: 1, when: (w, e, p, d) => d < 112 ? 2 : 0, // 훅 뱉은 독이 안개로 남는다 → 안개 속에서 팔이 튀어나온다
    start(w, e, p, mv) { const K = C.breath; mv.g = gA(mv.ang); mv.t = K.wind + 0.42; seep(w, { kind: 'fan', x: e.x, y: e.y, a: mv.g, arc: K.arc, r: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.breath, g = mv.g, inFan = (o, q) => { const X = q.x - o.x, Y = (q.y - o.y) / GROUND_RY, d = Math.hypot(X, Y); return d < K.len && Math.abs(wrap(Math.atan2(Y, X) - g)) < K.arc / 2 + 5 / Math.max(20, d); };
      w.k2Fan(e, e.x, e.y, g, K.arc, K.len, K.k, 'poison'); w.emit({ t: 'cgBelch', id: e.id, x: e.x, y: e.y, a: g, arc: K.arc, len: K.len }); w.emit({ t: 'shake', v: 4 });
      w.k2Obj({ kind: 'cgFog', src: e, x: e.x, y: e.y, a: g, arc: K.arc, len: K.len, t: K.fog[ph], cd: 0.7, tick(_, o) { if (o.t < 0.5) return; const pl = w.player; if ((o.cd -= DT) > 0 || !inFan(o, pl)) return; o.cd = K.tick; w.k2Hit(e, only(w), K.fk, o.x, o.y, 'poison', { direct: true }); } }); } },
  adds: { cd: 15, cd0: 4, when: (w, e) => w.k2Minions(e).length < C.adds.max - 1 ? 1.5 : 0, // 무덤에서 좀비가 기어 나온다
    start(w, e, p, mv, ph) { const K = C.adds, n = Math.min(K.n[ph], K.max - w.k2Minions(e).length); mv.t = K.wind + 0.5;
      for (let i = 0; i < n; i++) { const a = (i / n) * PI2 + w.rng.range(0, 1), q = w.k2Spot(e.x + Math.cos(a) * 52, e.y + Math.sin(a) * 38, 6); if (!q) continue; w.emit({ t: 'cgGrave', x: q.x, y: q.y, dur: K.wind + K.rise }); w.k2Later(e, K.wind + K.rise, () => { if (e.cgDown) return; const m = w.k2Summon(e, 'ghoul', q.x, q.y, { atk: 0.35, hp: 0.035 }); m.cgZombie = true; w.emit({ t: 'cgRise', x: q.x, y: q.y }); }); }
      w.emit({ t: 'cgRoar', id: e.id, x: e.x, y: e.y, dur: K.wind, call: true }); return K.wind; } },
  eat: { cd: 12, cd0: 3, ph: 1, when: (w, e) => food(w, e) && e.hp < e.maxHp * 0.92 ? 3 : 0, // 팔을 뻗어 제 부하를 잡아다 씹어 먹는다 · 그 사이 세게 맞으면 놓친다
    start(w, e, p, mv) { const m = food(w, e); if (!m) return false; mv.m = m; mv.hp0 = e.hp; mv.ang = k2ang(e, m); mv.t = 30; return C.eat.wind; },
    tick(w, e, p, mv) { const K = C.eat, m = mv.m; if (e.windT > 0) return true;
      if (mv.st !== 'chew' && mv.hp0 - e.hp > e.maxHp * K.cut) { w.emit({ t: 'cgEatCut', x: mv.arm?.x ?? e.x, y: mv.arm?.y ?? e.y }); m.ccT = 0; e.mv = null; e.kRest = K.lose; e.kRestRow = null; w.k2Start(e, w.player, 'corpse', 'rest'); return true; }
      if (!mv.st) armOut(w, e, mv, k2ang(e, m)); mv.q += DT; if (m.dead && mv.st !== 'chew' && mv.st !== 'back') step(mv, 'back');
      if (mv.st === 'go') { mv.a = k2ang(e, m); mv.d += C.grab.spd * DT; const d = Math.hypot(m.x - e.x, m.y - e.y); if (mv.d >= d - 4) { mv.d = d; step(mv, 'pull'); show(w, mv, 'reach', 11, [2, 6]); w.emit({ t: 'cgCatch', x: m.x, y: m.y, a: mv.a }); } place(e, mv); return true; }
      if (mv.st === 'pull') { const u = Math.min(1, mv.q / K.drag); mv.d = mv.d0 + (16 - mv.d0) * u * u; place(e, mv); m.x = mv.arm.x; m.y = mv.arm.y; m.ccT = 0.2; m.windT = 0; if (u >= 1) { step(mv, 'chew'); mv.off = true; m.dead = true; m.hp = 0; show(w, mv, 'eat', 9, [3, 6]); w.emit({ t: 'cgEat', id: e.id, x: e.x, y: e.y }); } return true; }
      if (mv.st === 'chew') { if (mv.q > K.chew * 0.6 && !mv.ate) { mv.ate = true; const h = e.maxHp * K.heal; e.hp = Math.min(e.maxHp, e.hp + h); w.emit({ t: 'cgGulp', id: e.id, x: e.x, y: e.y }); w.emit({ t: 'text', x: e.x, y: e.y - 50, text: `+${Math.round(h)}`, color: '#7be38a' }); } return mv.q < K.chew; }
      const u = Math.min(1, mv.q / 0.24); mv.d = mv.d0 + (18 - mv.d0) * u; place(e, mv); return u < 1; } },
  stomp: { cd: 8, cd0: 2, ph: 1, when: (w, e, p, d) => d < 100 ? 2 : 0, // 안 → 밖으로 세 번: 첫 발을 피하고 다시 품으로 들어온다
    start(w, e, p, mv) { const K = C.stomp, x = e.x, y = e.y; mv.t = K.wind + K.gap * 2 + 0.3;
      K.rs.forEach((r, i) => { const at = K.wind + i * K.gap, r0 = i ? K.rs[i - 1] : 0; w.k2Later(e, i ? at - K.gap - 0.08 : 0, () => seep(w, { kind: 'ring', x, y, r0, r, dur: i ? K.gap + 0.08 : at }));
        w.k2Later(e, at, () => { w.k2Ring(e, x, y, r0, r, K.k); w.emit({ t: 'cgStomp', x, y, r0, r, i }); w.emit({ t: 'shake', v: 5 + i * 2 }); if (i) show(w, mv, 'stomp', 11, null, 2.4); }); });
      return K.wind; } },
  burst: { cd: 15, cd0: 2, ph: 2, when: (w, e, p, d) => d < 150 ? 1.7 : 0.4, // 온몸을 터뜨린다 → 흩어진 살덩이가 기어 돌아올 때까지 갈비만 남은 채 무릎 꿇는다
    start(w, e, p, mv) { const K = C.burst; seep(w, { kind: 'disc', x: e.x, y: e.y, r: K.r, dur: K.wind }); w.emit({ t: 'cgSwell', id: e.id, x: e.x, y: e.y, dur: K.wind }); mv.t = 30; return K.wind; },
    tick(w, e, p, mv) { const K = C.burst; if (e.windT > 0) return true; mv.q = (mv.q || 0) + DT;
      if (!mv.on) { mv.on = true; e.takeK = K.takeK; w.k2Circle(e, e.x, e.y, K.r, K.k, 'bleed'); w.emit({ t: 'cgBurst', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 12 }); w.emit({ t: 'hitstop', v: 0.07, id: e.id });
        const a0 = w.rng.range(0, 1); for (let i = 0; i < K.n; i++) { const a = a0 + i * PI2 / K.n, d = K.far[i % 2] * w.rng.range(0.85, 1.1), q = w.k2Spot(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * GROUND_RY, 5) || { x: e.x, y: e.y };
          w.k2Obj({ kind: 'cgChunk', src: e, x: e.x, y: e.y, z: 24, i, x0: e.x, y0: e.y, tx: q.x, ty: q.y, dir: 1, t: 4, tick(_, o) { const pl = w.player, near = Math.hypot(pl.x - o.x, (pl.y - o.y) / 0.8) < 10; if (e.cgDown || e.mv !== mv) return false;
            if (o.el < K.fly) { const u = o.el / K.fly; o.x = o.x0 + (o.tx - o.x0) * u; o.y = o.y0 + (o.ty - o.y0) * u; o.z = 24 * (1 - u) + Math.sin(u * Math.PI) * 32; if (!o.hit && near && o.z < 24) { o.hit = true; w.k2Hit(e, only(w), K.ck, o.x, o.y, 'bleed'); } return; }
            if (!o.down) { o.down = true; o.z = 0; o.wait = 0.2 + (i % 4) * 0.07; w.emit({ t: 'cgPlop', x: o.x, y: o.y, i }); } if ((o.wait -= DT) > 0) return; const b = k2ang(o, e), D = Math.hypot(e.x - o.x, e.y - o.y); o.sp ??= Math.max(40, D / Math.max(0.3, K.back - o.el)); o.cr = true; o.dir = Math.cos(b) >= 0 ? 1 : -1; const v = o.sp * (0.35 + 1.02 * Math.abs(Math.sin(o.el * 7 + i))) * DT; o.x += Math.cos(b) * v; o.y += Math.sin(b) * v;
            if (near && !((o.cd = (o.cd || 0) - DT) > 0)) { o.cd = 0.8; w.k2Hit(e, only(w), K.crawl, o.x, o.y, 'bleed'); } if (D < 15) { w.emit({ t: 'cgSuck', id: e.id, x: o.x, y: o.y }); return false; } } }); } }
      if (mv.q > 0.26 && mv.show !== 'hollow' && !mv.up) show(w, mv, 'hollow', 7, 'all'); if (mv.q > K.hollow && !mv.up) { mv.up = true; e.takeK = 1; show(w, mv, 'rise', 12, null, 4); w.emit({ t: 'cgFill', id: e.id, x: e.x, y: e.y }); } return mv.q < K.hollow + 0.26; } },
};
const EXTRA = {
  // 붙잡았다: 머리 위로 치켜들었다가 메친다 · 곁에 독 웅덩이가 있으면 거기로 던진다
  hold: {
    start(w, e, p, mv) { const pl = w.player; mv.t = 30; seize(pl); pl.held = { id: e.id, k: 'hold' }; pl.air = 0; mv.P = pools(w).filter((o) => { const d = Math.hypot(o.x - e.x, o.y - e.y); return d > C.hold.far[0] && d < C.hold.far[1]; }).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (mv.P) { mv.ang = k2ang(e, mv.P); mv.turn = true; } pose(mv, 'lift', 0); w.emit({ t: 'cgLift', id: e.id, x: e.x, y: e.y }); return 0; },
    tick(w, e, p, mv, el) { const K = C.hold, pl = w.player, T = K.lift + K.up;
      if (el < T) { pose(mv, 'lift', el < 0.12 ? 0 : el < K.lift - 0.08 ? 1 : 2 + (Math.floor(el * 14) & 1)); pl.x = e.x; pl.y = e.y + 1; pl.ccT = Math.max(pl.ccT || 0, 0.06); pl.kb = null; return true; }
      if (!mv.on) { mv.on = true; pl.held = null; pl.air = 0; show(w, mv, 'lift', 10, null, 4); const x1 = e.x + e.dir * 10, y1 = e.y + 1, hit = (k, st) => { pl.invuln = 0; w.k2Hit(e, only(w), k, e.x, e.y, st, { sure: true }); pl.invuln = Math.max(pl.invuln, 0.35); };
        if (mv.P) { const P = mv.P; w.emit({ t: 'cgHurl', id: e.id, x: e.x, y: e.y }); pl.flung = { t: 0, T: K.fly, x1, y1, x2: P.x, y2: P.y, h: 22, z0: 58, land: () => { hit(K.pk, 'poison'); w.emit({ t: 'cgSplat', x: P.x, y: P.y, r: 30, mini: true }); w.emit({ t: 'shake', v: 6 }); } }; }
        else { const q = land(w, e.x + e.dir * 26, e.y + 8, e.x, e.y); pl.flung = { t: 0, T: 0.1, x1, y1, x2: q.x, y2: q.y, h: 0, z0: 58, land: () => { hit(K.k); w.emit({ t: 'cgSmash', x: q.x, y: q.y }); w.emit({ t: 'shake', v: 11 }); w.emit({ t: 'hitstop', v: 0.06, id: e.id }); const b = land(w, q.x + e.dir * 22, q.y + 4, q.x, q.y); pl.flung = { t: 0, T: 0.32, x1: q.x, y1: q.y, x2: b.x, y2: b.y, h: 13 }; } }; } mv.q = 0; }
      return (mv.q += DT) < 0.42; } },
  dazed: { tick(w, e) { if (Math.random() < 0.1) w.emit({ t: 'cgDaze', id: e.id, x: e.x, y: e.y - 40 }); } },
  down: { tick(w, e) { e.windT = 0; return true; } },
  // 다시 일어난다 → 3단계 → 묶여 있는 나에게 곧장 팔을 날린다
  rise: { tick(w, e, p, mv) { if (mv.t > 0) return true; e.cgDown = false; w.bossTransform(e, 2); e.windT = 0; w.k2Start(e, w.player, 'corpse', 'ambush'); return true; } },
  ambush: {
    start(w, e, p, mv, ph) { const A = C.ambush, len = Math.hypot(p.x - e.x, p.y - e.y) + A.past; mv.t = 30; mv.turn = true; mv.K = { ...C.grab, lock: 0, w: A.w, k: A.k, len: [len, len, len], force: true };
      mv.vein = w.k2Obj({ kind: 'cgVein', src: e, x: e.x, y: e.y, a: mv.ang, len, wind: A.wind, t: 30, tick(_, o) { if (e.mv !== mv) return false; o.a = mv.ang; o.lock = e.windT <= 0.15; if (mv.st && !o.done) { o.done = true; o.t = 0.4; } } }); return A.wind; },
    tick(w, e, p, mv, el, ph) { const A = C.ambush, pl = w.player; if (e.windT > 0) { mv.ang = k2ang(e, pl); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; return true; }
      if (!mv.st) mv.K.spd = Math.max(60, Math.hypot(pl.x - e.x, pl.y - e.y) - 29) / A.T; /* 멀든 가깝든 같은 때에 닿는다 */
      if (mv.st === 'go' && !mv.loose && mv.q >= A.T - A.free) { mv.loose = true; pl.ccT = 0; pl.bindT = 0; w.emit({ t: 'cgLoose', x: pl.x, y: pl.y }); if (w.t - (pl.dashTap ?? -9) < A.buf) pl.dashBuf = true; /* 풀리기 바로 앞에 누른 구르기도 받아 준다 */ }
      return SK.grab.tick(w, e, p, mv, el, ph); } },
};

export const CORPSE_KIT = { gap: [0.4, 0.75], melee: { r: 62, t: 2, use: ['stomp', 'burst', 'upper'] }, skills: SK, extra: EXTRA, idle: (w, e) => e.cgDown };

// 가짜 문이 열릴 자리: 진짜 문 자리 가운데 골렘과 사이가 훤히 트인 곳 · 없으면 골렘에게서 팔이 닿는 트인 땅
const doorSpot = (w, e, L) => { const ok = (q) => { const d = Math.hypot(q.x - e.x, q.y - e.y), a = Math.atan2(q.y - e.y, q.x - e.x), room = [-1, 1].every((s) => [24, 48].every((r) => !w.blocked(q.x - Math.sin(a) * r * s, q.y + 6 + Math.cos(a) * r * s, 6))); /* 옆으로 구를 자리 */ return d > 95 && d < 280 && room && w.rayLen(e.x, e.y, a, d + 6) >= d - 2; }, S = [1, 0, 2].map((i) => L?.[i]).filter((q) => q && ok(q)); if (S[0]) return S[0];
  for (const d of [165, 140, 120]) for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, q = w.k2Spot(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8, 14); if (q && ok(q)) return q; } return L?.[1] || { x: e.x, y: e.y - 80 }; };
export const CorpseMethods = {
  ...makeKit('corpse', CORPSE_KIT),
  // 처음 쓰러질 때: 진짜로 죽지 않고 쓰러진 채 · 가짜 문이 열린다 (killEnemy 앞)
  corpseDown(e) {
    const Cl = this.climb; if (e.cgRisen || !Cl) return false;
    e.hp = 1; e.cgDown = true; e.invulnT = 1e9; e.windT = 0; e.k2Next = null; e.mv = { k: 'down', own: 'corpse', t: 1e9, el: 0 };
    for (const m of this.k2Minions(e)) { m.dead = true; this.emit({ t: 'death', x: m.x, y: m.y, color: m.def.pal.a, defId: m.defId, dir: m.dir }); }
    if (this.k2Objs) this.k2Objs = this.k2Objs.filter((o) => o.src !== e);
    this.emit({ t: 'cgDown', id: e.id, x: e.x, y: e.y }); this.emit({ t: 'shake', v: 8 });
    this.emit({ t: 'banner', text: `${e.def.name} 처치!`, sub: '', color: '#ffcf5a' }); // 진짜처럼
    const sp = doorSpot(this, e, Cl.doorSpots);
    this.objects.push({ kind: 'climbDoor', next: 'fight', cgFake: true, x: sp.x, y: sp.y, label: `${Cl.f + 1}층`, reach: 22, reusable: true, born: this.t });
    this.emit({ t: 'doorsOpen', x: sp.x, y: sp.y });
    return true;
  },
  // 가짜 문에서 G (2026-12-24 사용자): 문이 썩으며 솟은 손들이 나를 붙든다 → 꼼짝 못 하는 동안 골렘이 일어나 3단계가 되고 → 왼팔을 날린다 → 닿기 직전 손들이 바스러진다 → 그때 바로 굴러야 산다
  corpseDoorRot(o) {
    const p = this.player, A = C.ambush, T = A.stir + A.rise + A.wind + A.T - A.free; this.objects = this.objects.filter((z) => z !== o);
    this.emit({ t: 'cgDoorRot', x: o.x, y: o.y }); this.emit({ t: 'shake', v: 5 });
    const e = this.enemies.find((z) => z.cgDown && !z.dead); if (!e) return;
    seize(p); p.ccT = p.bindT = T + 0.4; this.emit({ t: 'cgBind', x: p.x, y: p.y, dur: T });
    this.emit({ t: 'camLook', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 8, dur: A.stir + A.rise + A.wind });
    this.k2Later(e, A.stir, () => {
      e.cgRisen = true; e.invulnT = A.rise + A.wind + 0.1; e.hp = e.maxHp * 0.34; e.dir = p.x > e.x ? 1 : -1; e.mv = { k: 'rise', own: 'corpse', t: A.rise, el: 0 }; e.windT = 0;
      this.emit({ t: 'cgRiseBoss', id: e.id, x: e.x, y: e.y }); this.emit({ t: 'shake', v: 9 });
    }, true);
  },
};

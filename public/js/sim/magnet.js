// 70층 주인 뇌철 군주 (lodestorm.ownKit = 'lode' · 2026-12-24 다시 씀): 밀고 당긴다 — 빨간 손은 밀고 파란 손은 당긴다 · 금빛은 번개
//   땅의 쇳가루가 곤두서 누운 쪽으로 힘이 간다 (바깥으로 누우면 밀리고 안쪽으로 누우면 끌린다)
//   빨간 손바닥으로 밀쳐 날리고 → 파란 손으로 줄을 잡듯 되당겨 → 두 손을 맞부딪친다 (끌려오는 동안 구르면 줄이 끊겨 군주가 휘청인다)
//   두 손이 떨어져 날아와 내 양옆에서 짝 · 척력 · 인력 → 방전 · 던진 고철은 떠 있다가 되돌아온다 · 빨강 파랑 말굽자석 둘(2단계부터 서로 뒤바뀐다) · 피뢰침 사이로 번개 줄
//   전자기포(쇠기둥이 막아 준다) → 과열되어 축 늘어진다 · 내 뒤의 벽을 자석으로 삼아 제 몸을 날린다 → 벽에 철썩 들러붙는다 (가장 큰 빈틈 둘)
//   3단계: 고철 두 겹이 몸 둘레를 서로 반대로 돌다가 한꺼번에 튕겨 나간다
// 이펙트는 render/magnetfx.js ('ld…' 사건 · k2Objs 의 ld 물건) · 그림 tools/lodestorm.py · tools/fx_lode.py
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const LODE = {
  palm: { wind: 0.42, arc: 1.55, len: 62, k: 0.8, fly: 86, T: 0.34, h: 14, reach: 0.17, spd: 310, stop: 27, clapT: 0.2, r: 42, bk: 1, stun: 0.3, limp: 0.9 },
  clap: { wind: 0.4, out: 0.22, hang: 0.34, close: 0.17, lock: 0.36, gap: 62, w: 17, r: 32, k: 1.15, stun: 0.4, n: [1, 2, 2], again: 0.2 },
  push: { wind: 0.52, r: 96, k: 1, push: 130, wall: 0.8 },
  pull: { wind: 0.46, dur: 0.9, spd: 105, range: 260, r: 66, bw: 0.3, k: 1.5, stun: 0.4 },
  shards: { wind: 0.46, n: [5, 7, 9], arc: [1, 1.3, 1.65], len: 165, out: 0.38, hang: 0.95, back: 0.42, w: 9, k: 0.7 },
  poles: { wind: 0.6, rise: 0.3, t: [7, 8, 9], gap: 76, field: 150, force: 54, zr: 34, every: 0.7, k: 0.45, flip: [0, 2.6, 2.1], warn: 0.5 },
  rods: { wind: 0.5, n: [4, 6, 6], ring: 84, fall: 0.6, r: 17, k: 0.85, beats: [3, 3, 4], beat: 0.98, tele: 0.46, lines: [1, 2, 3], w: 14, zk: 1, stun: 0.3 },
  rail: { wind: 0.78, lock: 0.26, len: 440, w: 22, k: 2, n: [1, 1, 2], again: 0.6, over: 1.7, takeK: 1.4 },
  sling: { wind: 0.48, again: 0.34, lock: 0.18, spd: 680, len: 580, w: 20, k: 1.15, side: 46, n: [1, 2, 3], cling: 0.2, stuck: [1.45, 1.35, 1.25], up: 0.24, takeK: 1.25 },
  storm: { wind: 0.6, t: 8, rings: [{ r: 60, n: 5, v: 1.5, gap: 1.9 }, { r: 110, n: 8, v: -1, gap: 1.7 }], w: 9, k: 0.7, every: 0.6, warn: 0.5, fly: 0.45, far: 130, fk: 0.9 },
};
const C = LODE, TAU = Math.PI * 2;
const gA = (a) => Math.atan2(Math.sin(a) / GROUND_RY, Math.cos(a)); // 화면 각 → 눌린 땅의 각
const only = (w) => (q) => q === w.player;
const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) / GROUND_RY);
const show = (w, mv, k, fps = 11, loop = null, from = 0) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; };
const seize = (p) => { p.castT = 0; p.castSkill = null; p.channel = null; p.charging = null; p.rush = null; p.combo = null; p.dance = null; p.windupT = 0; p.bowDraw = null; p.dashT = 0; p.kb = null; p.motion = null; p.moving = false; p.shadowWalk = null; };
const free = (p) => !p.held && !p.flung && !p.down && !p.leap && !(p.airT > 0) && !(p.dashT > 0) && !p.kb;
const drag = (w, dx, dy) => { const p = w.player; if (free(p)) w.move(p, dx, dy); };
const has = (w, k) => (w.k2Objs || []).some((o) => o.kind === k && o.t > 0);
const segD = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - x1 - dx * t, py - y1 - dy * t); };
const shakeOff = (p, mv) => p.dashCharges < mv.dc || p.dashT > 0 || p.leap || p.rush || p.hop || p.shadowWalk; // 구르거나 몸 기술로 빠져나갔다
const stagger = (w, e, t) => { e.mv = null; e.takeK = 1; e.kDaze = t; w.k2Start(e, w.player, 'lode', 'woozy'); return true; };
const turnTo = (w, e, k) => { e.mv = null; e.takeK = 1; w.k2Start(e, w.player, 'lode', k); return true; };
const boom = (w, e, x, y, r, k, stun) => { w.emit({ t: 'ldBlast', x, y, r }); w.emit({ t: 'shake', v: 6 }); const hit = w.k2Circle(e, x, y, r, k); if (hit) w.ccPlayer({ stun }); return hit; };
// 폭풍 조각의 자리 (그림도 이것을 쓴다): 고리의 한쪽은 비어 있다
export const stormPieces = (o) => { const S = C.storm, out = [], grow = Math.min(1, (o.el || 0) / 0.6), fly = o.fly || 0;
  S.rings.forEach((R, j) => { for (let i = 0; i < R.n; i++) { const a = o.a0 + o.spin * R.v + (i / (R.n - 1)) * (TAU - R.gap), r = (R.r + Math.sin(o.spin * 1.3 + j * 2) * 8) * grow + fly * S.far; out.push({ x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r * GROUND_RY, a, i: i + j * 9, ring: j }); } }); return out; };
// 벽까지: 내 뒤쪽으로 몸이 날아갈 길 (벽이 너무 멀면 조금 비껴서 찾는다)
const lane = (w, e, a0) => { for (const o of [0, 0.09, -0.09]) { const a = a0 + o, L = w.bodyRay(e, a, C.sling.len); if (L < C.sling.len - 6 && L > 40) return { a, L }; } return null; };

const SK = {
  // 손바닥: 빨간 손으로 밀쳐 날린다 → 파란 손이 쇳가루 줄로 붙잡아 되당긴다 → 두 손을 맞부딪쳐 터뜨린다
  palm: { cd: 2.4, cd0: 0.4, when: (w, e, p, d) => d < 60 ? 3 : 0,
    start(w, e, p, mv) { const K = C.palm; mv.t = 30; mv.g = gA(mv.ang); w.emit({ t: 'ldFan', id: e.id, x: e.x, y: e.y, a: mv.g, arc: K.arc, r: K.len, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { const K = C.palm, pl = w.player; if (e.windT > 0) return true; mv.q = (mv.q || 0) + DT;
      if (!mv.st) { mv.st = 'hit'; mv.q = 0; show(w, mv, 'palm', 9, null, 2); mv.won = w.k2Fan(e, e.x, e.y, mv.g, K.arc, K.len, K.k); w.emit({ t: 'ldPalm', id: e.id, x: e.x, y: e.y, a: mv.g, arc: K.arc, r: K.len, won: mv.won }); w.emit({ t: 'shake', v: mv.won ? 5 : 2 });
        if (mv.won && !pl.down) { const c = Math.cos(mv.ang), s = Math.sin(mv.ang); let L = K.fly; while (L > 20 && w.blocked(pl.x + c * L, pl.y + s * L, pl.r || 5)) L -= 8; seize(pl); pl.flung = { t: 0, T: K.T, x1: pl.x, y1: pl.y, x2: pl.x + c * L, y2: pl.y + s * L, h: K.h }; mv.fl = true; }
        return true; }
      if (mv.st === 'hit') { if (!mv.fl) return mv.q < 0.34; if (mv.q > 0.2 && mv.show && !mv.up) { mv.up = true; mv.showLoop = [4, 5]; } if (pl.flung) return true; if (pl.down) return false;
        mv.st = 'yank'; mv.q = 0; mv.dc = pl.dashCharges; show(w, mv, 'palm', 9, [4, 5]); w.emit({ t: 'ldGrip', id: e.id, x: pl.x, y: pl.y }); w.k2Obj({ kind: 'ldTether', src: e, x: e.x, y: e.y, t: 30, reach: K.reach, tick: (_, o) => e.mv === mv && mv.st === 'yank' && (o.u = Math.min(1, mv.q / K.reach), true) }); return true; }
      if (mv.st === 'yank') { if (pl.down) return false; if (shakeOff(pl, mv)) { w.emit({ t: 'ldSnap', x: pl.x, y: pl.y, x2: e.x, y2: e.y }); w.emit({ t: 'shake', v: 3 }); return stagger(w, e, K.limp); }
        const d = Math.hypot(pl.x - e.x, pl.y - e.y); e.dir = pl.x >= e.x ? 1 : -1; if (mv.q < K.reach) return true; if (!mv.dr) { mv.dr = true; show(w, mv, 'palm', 7, [5, 7]); }
        if (d > K.stop && mv.q < 1.1) { const x0 = pl.x, y0 = pl.y; w.move(pl, (e.x - pl.x) / d * K.spd * DT, (e.y - pl.y) / d * K.spd * DT); if (Math.hypot(pl.x - x0, pl.y - y0) > 1) return true; }
        mv.st = 'crash'; mv.q = 0; mv.x = pl.x; mv.y = pl.y; show(w, mv, 'palm', 1, [6, 7]); w.emit({ t: 'ldSpark', id: e.id, dur: K.clapT }); w.emit({ t: 'ldCharge', x: pl.x, y: pl.y, r: K.r, dur: K.clapT }); return true; }
      if (mv.st === 'crash') { if (mv.q < K.clapT) return true; mv.st = 'end'; mv.q = 0; show(w, mv, 'palm', 7, null, 7); boom(w, e, mv.x, mv.y, K.r, K.bk, K.stun); return true; }
      return mv.q < 0.34; } },
  // 손뼉: 두 손이 몸을 떠나 내 양옆에 떠 있다가 서로 끌려 짝 — 두 번째는 위아래에서
  clap: { cd: 6, cd0: 1.2, when: (w, e, p, d) => d > 60 && d < 260 ? 2.4 : d <= 60 ? 0.6 : 0,
    start(w, e, p, mv, ph) { mv.t = 30; mv.turn = true; mv.n = C.clap.n[ph]; mv.i = 0; w.emit({ t: 'ldSpark', id: e.id, dur: C.clap.wind }); return C.clap.wind; },
    tick(w, e, p, mv) { const K = C.clap, pl = w.player; if (e.windT > 0) return true; mv.q = (mv.q || 0) + DT;
      if (!mv.o) { show(w, mv, 'clap', 10, null, 2); mv.q = 0; mv.o = w.k2Obj({ kind: 'ldHands', src: e, m: e.dir < 0 ? -1 : 1, x: pl.x, y: pl.y, sx: e.x, sy: e.y - 14, v: 0, st: 'out', u: 0, gap: K.gap, w: K.w, t: 60, tick: () => e.mv === mv || mv.st === 'home' }); mv.st = 'out'; w.emit({ t: 'ldThrow', id: e.id, x: e.x, y: e.y - 14 }); return true; }
      const o = mv.o; if (mv.q > 0.12 && mv.show === 'clap' && !mv.nh && mv.st !== 'home') { mv.nh = true; show(w, mv, 'clap', 5, [3, 5]); } // 손 없는 몸
      if (mv.st !== 'close' && mv.st !== 'home') { const left = (mv.st === 'out' ? K.out + K.hang : K.hang) - mv.q + K.close; if (left > K.lock) { o.x = pl.x + (pl.walkVx || 0) * 0.16; o.y = pl.y + (pl.walkVy || 0) * 0.16; } else o.lock = true; }
      if (mv.st === 'out') { o.u = Math.min(1, mv.q / K.out); if (mv.q >= K.out) { mv.st = 'hang'; mv.q = 0; o.st = 'hang'; o.u = 0; } return true; }
      if (mv.st === 'hang') { o.u = Math.min(1, mv.q / K.hang); if (mv.q >= K.hang) { mv.st = 'close'; mv.q = 0; o.st = 'close'; o.u = 0; show(w, mv, 'clap', 9, null, 5); w.emit({ t: 'ldClose', x: o.x, y: o.y }); } return true; }
      if (mv.st === 'close') { o.u = Math.min(1, mv.q / K.close); if (mv.q < K.close) return true; mv.i++;
        const g = K.gap, hx = o.v ? 0 : g, hy = o.v ? g * GROUND_RY : 0, mid = dist(pl, o.x, o.y) < K.r + 5, hit = mid ? w.k2Circle(e, o.x, o.y, K.r, K.k) : w.k2Seg(e, o.x - hx, o.y - hy, o.x + hx, o.y + hy, K.w * (o.v ? 1.5 : 1) * 2 * GROUND_RY, K.k * 0.7); // 한가운데가 가장 아프다 · 손이 쓸고 온 길도 맞는다
        if (hit) { mv.won = true; if (mid) w.ccPlayer({ stun: K.stun }); }
        w.emit({ t: 'ldClap', x: o.x, y: o.y, v: o.v, r: K.r, gap: g }); w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id });
        if (mv.i < mv.n) { mv.st = 'hang'; mv.q = -K.again; o.st = 'hang'; o.u = 0; o.v = o.v ? 0 : 1; o.lock = false; o.part = w.t; show(w, mv, 'clap', 5, [3, 5]); return true; }
        mv.st = 'home'; mv.q = 0; o.st = 'home'; o.u = 0; o.hx = o.x; o.hy = o.y; return true; }
      o.u = Math.min(1, mv.q / 0.24); o.sx = e.x; o.sy = e.y - 14; if (mv.q < 0.24) return true; o.t = 0; if (!mv.fin) { mv.fin = true; show(w, mv, 'clap', 9, null, 6); } return mv.q < 0.42; } },
  // 척력: 온몸의 조각을 움츠렸다가 한꺼번에 벌린다 (벽에 부딪히면 기절)
  push: { cd: 5.5, cd0: 2, when: (w, e, p, d) => d < 92 ? 1.6 : 0,
    start(w, e, p, mv) { const K = C.push; mv.t = K.wind + 0.36; w.emit({ t: 'ldRise', id: e.id, x: e.x, y: e.y, r: K.r, pol: 1, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.push; mv.won = w.k2Circle(e, e.x, e.y, K.r, K.k, null, { sure: true }); if (mv.won) w.knockPlayer(e.x, e.y, K.push, { t: 0.4, wallStun: K.wall }); w.emit({ t: 'ldPush', x: e.x, y: e.y, r: K.r }); w.emit({ t: 'shake', v: 6 }); } },
  // 인력: 줄을 감듯 번갈아 끌어당긴다 → 두 주먹을 가슴에 모아 방전
  pull: { cd: 9, cd0: 3, when: (w, e, p, d) => d > 50 && d < 240 ? 1.8 : 0,
    start(w, e, p, mv) { mv.t = 30; mv.turn = true; w.emit({ t: 'ldRise', id: e.id, x: e.x, y: e.y, r: 118, pol: -1, dur: C.pull.wind }); return C.pull.wind; },
    tick(w, e, p, mv) { const K = C.pull, pl = w.player; if (e.windT > 0) return true; mv.q = (mv.q || 0) + DT;
      if (!mv.st) { mv.st = 'pull'; mv.q = 0; show(w, mv, 'pull', 9, [2, 6]); w.emit({ t: 'ldPull', id: e.id, x: e.x, y: e.y, dur: K.dur }); return true; }
      if (mv.st === 'pull') { const d = Math.hypot(pl.x - e.x, pl.y - e.y); e.dir = pl.x >= e.x ? 1 : -1; if (d > e.r + 12 && d < K.range) drag(w, (e.x - pl.x) / d * K.spd * DT, (e.y - pl.y) / d * K.spd * DT); if (mv.q < K.dur) return true;
        mv.st = 'gather'; mv.q = 0; show(w, mv, 'pull', 1, [6, 7]); w.emit({ t: 'ldCharge', x: e.x, y: e.y, r: K.r, dur: K.bw }); w.emit({ t: 'ldSpark', id: e.id, dur: K.bw }); return true; }
      if (mv.st === 'gather') { if (mv.q < K.bw) return true; mv.st = 'end'; mv.q = 0; show(w, mv, 'pull', 8, null, 7); mv.won = boom(w, e, e.x, e.y, K.r, K.k, K.stun); return true; }
      return mv.q < 0.3; } },
  // 고철: 부채꼴로 내던진다 → 끝에서 떠서 떨다가 → 그때의 군주에게로 되돌아온다 (그 사이 군주는 다른 기술을 쓴다)
  shards: { cd: 6.5, cd0: 1, when: (w, e, p, d) => d < 210 && !has(w, 'ldScrap') && !has(w, 'ldStorm') ? 2.2 : 0,
    start(w, e, p, mv) { const K = C.shards; mv.ang = w.k2Lead(e, 400, 0.5); mv.t = K.wind + 0.32; w.emit({ t: 'ldLift', id: e.id, x: e.x, y: e.y, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.shards, n = K.n[ph], ps = [], x0 = e.x, y0 = e.y;
      for (let i = 0; i < n; i++) { const a = mv.ang + (i / (n - 1) - 0.5) * K.arc[ph], L = w.rayLen(x0, y0, a, K.len * (i % 2 ? 0.8 : 1)); ps.push({ x: x0, y: y0, tx: x0 + Math.cos(a) * L, ty: y0 + Math.sin(a) * L, i }); }
      w.emit({ t: 'ldThrow', id: e.id, x: x0, y: y0 - 12 }); w.emit({ t: 'shake', v: 3 });
      w.k2Obj({ kind: 'ldScrap', src: e, x: x0, y: y0, x0, y0, ps, st: 'out', q: 0, t: 30, tick(_, o) { o.q += DT; const pl = w.player, sw = o.st !== 'hang';
        if (o.st === 'out') { const u = Math.min(1, o.q / K.out), k = 1 - (1 - u) ** 2; for (const s of ps) { s.x = x0 + (s.tx - x0) * k; s.y = y0 + (s.ty - y0) * k; } if (u >= 1) { o.st = 'hang'; o.q = 0; w.emit({ t: 'ldHang', ps: ps.map((s) => ({ x: s.x, y: s.y })) }); } }
        else if (o.st === 'hang') { o.u = o.q / K.hang; if (o.q >= K.hang) { o.st = 'back'; o.q = 0; o.b = false; w.emit({ t: 'ldYank', id: e.id, x: e.x, y: e.y }); if (!e.mv || e.mv.k === 'rest') e.dir = p.x >= e.x ? 1 : -1; } }
        else { const u = Math.min(1, o.q / K.back), k = u * u; for (const s of ps) { s.x = s.tx + (e.x - s.tx) * k; s.y = s.ty + (e.y - s.ty) * k; } if (u >= 1) { w.emit({ t: 'ldCatch', x: e.x, y: e.y - 14 }); return false; } }
        if (sw && !o.b) for (const s of ps) if (Math.hypot(s.x - pl.x, s.y - pl.y) < K.w + (pl.r || 5)) { o.b = true; if (w.k2Hit(e, only(w), K.k, s.x, s.y)) w.emit({ t: 'ldCut', x: pl.x, y: pl.y - 8 }); break; } } }); } },
  // 두 자석: 내 양옆에 말굽자석이 솟는다 — 빨강은 밀고 파랑은 끌어당겨 지진다 (2단계부터 서로 뒤바뀐다)
  poles: { cd: 15, cd0: 4, when: (w) => has(w, 'ldPoles') || has(w, 'ldRods') ? 0 : 1.7,
    start(w, e, p, mv, ph) { const K = C.poles, up = Math.abs(Math.sin(mv.ang)) < 0.6 ? 1 : 0, P = []; mv.t = K.wind + 0.4;
      for (const s of [-1, 1]) { let q = null; for (let g = K.gap; g > 30 && !q; g -= 12) { const x = p.x + (up ? s * 10 : s * g), y = p.y + (up ? s * g * 0.78 : s * 8); if (!w.blocked(x, y, 9)) q = { x, y }; } if (!q) return false; P.push(q); } if (w.rng.chance(0.5)) P.reverse(); mv.P = P; for (const [i, q] of P.entries()) w.emit({ t: 'ldPoleTele', x: q.x, y: q.y, n: i ? 0 : 1, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.poles, [A, B] = mv.P; w.emit({ t: 'shake', v: 4 }); for (const q of mv.P) { w.emit({ t: 'ldPoleUp', x: q.x, y: q.y }); if (w.k2Circle(e, q.x, q.y, 18, 0.7)) w.knockPlayer(q.x, q.y, 36); }
      w.k2Obj({ kind: 'ldPoles', src: e, x: A.x, y: A.y, A: { ...A, n: 1 }, B: { ...B, n: 0 }, t: K.t[ph], cd: 0.6, ft: K.flip[ph], tick(_, o) { const pl = w.player; if (K.flip[ph]) { o.ft -= DT; if (o.ft <= 0) { o.ft = K.flip[ph]; o.A.n = 1 - o.A.n; o.B.n = 1 - o.B.n; w.emit({ t: 'ldFlip', A: o.A, B: o.B }); } o.warn = o.ft < K.warn; }
        if (o.el < K.rise || o.t < 0.3) return; for (const m of [o.A, o.B]) { const dx = pl.x - m.x, dy = pl.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < K.field && d > 11) { const f = K.force * (1 - d / K.field * 0.75) * (m.n ? 1 : -1) * DT; drag(w, dx / d * f, dy / d * f); } }
        if ((o.cd -= DT) <= 0) { const m = o.A.n ? o.B : o.A; if (dist(pl, m.x, m.y) < K.zr) { o.cd = K.every; w.emit({ t: 'ldZap', x: m.x, y: m.y, x2: pl.x, y2: pl.y }); w.k2Hit(e, only(w), K.k, m.x, m.y); } } } }); } },
  // 피뢰침: 하늘에서 내 둘레로 꽂힌다 → 박자마다 내게 가까운 막대끼리 번개 줄로 이어진다 (둘레 밖으로 나가면 산다)
  rods: { cd: 13, cd0: 2.4, when: (w, e, p, d) => has(w, 'ldRods') || has(w, 'ldPoles') ? 0 : 2,
    start(w, e, p, mv) { mv.t = C.rods.wind + 0.45; w.emit({ t: 'ldCall', id: e.id, dur: C.rods.wind }); return C.rods.wind; },
    tick(w, e, p, mv, el, ph) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.rods, pl = w.player, n = K.n[ph], a0 = w.rng.range(0, TAU), ps = [];
      for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, q = w.k2Spot(pl.x + Math.cos(a) * K.ring, pl.y + Math.sin(a) * K.ring * 0.8, 8); if (q && !ps.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 26)) ps.push({ x: q.x, y: q.y }); } if (ps.length < 2) return false;
      w.k2Obj({ kind: 'ldRods', src: e, x: pl.x, y: pl.y, ps, L: [], n: 0, q: -K.fall, t: K.fall + K.beats[ph] * K.beat + 0.5, tick(_, o) { o.q += DT; const P = w.player;
        if (!o.down && o.q >= 0) { o.down = true; w.emit({ t: 'shake', v: 5 }); for (const s of ps) { w.emit({ t: 'ldRodHit', x: s.x, y: s.y }); w.k2Circle(e, s.x, s.y, K.r, K.k); } }
        if (!o.down || o.n >= K.beats[ph]) return; const at = (o.n + 1) * K.beat; if (!o.L.length && o.q > at - K.tele) { const x = P.x + (P.walkVx || 0) * 0.25, y = P.y + (P.walkVy || 0) * 0.25, A = []; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) A.push([segD(x, y, ps[i].x, ps[i].y, ps[j].x, ps[j].y), i, j]); A.sort((a, b) => a[0] - b[0]); o.L = A.slice(0, K.lines[ph]).map((z) => [z[1], z[2]]); o.lt = w.t; w.emit({ t: 'ldLinkTele', x: P.x, y: P.y, dur: K.tele }); }
        if (o.q >= at) { o.n++; for (const [i, j] of o.L) { w.emit({ t: 'ldLink', x1: ps[i].x, y1: ps[i].y, x2: ps[j].x, y2: ps[j].y }); if (!o.hit && w.k2Seg(e, ps[i].x, ps[i].y, ps[j].x, ps[j].y, K.w, K.zk)) { o.hit = true; w.ccPlayer({ stun: K.stun }); } } o.hit = false; o.L = []; w.emit({ t: 'shake', v: 3 }); } } }); } },
  // 전자기포: 두 손을 레일처럼 앞으로 → 한 줄로 꿰뚫는다 (쇠기둥이 막아 준다) → 과열되어 축 늘어진다
  rail: { cd: 11, cd0: 5, when: (w, e, p, d) => d > 90 ? 2.6 : 0.4,
    start(w, e, p, mv, ph) { const K = C.rail; mv.t = 30; mv.n = K.n[ph]; mv.i = 0; mv.turn = true; mv.tl = w.k2Obj({ kind: 'ldRails', src: e, x: e.x, y: e.y, a: mv.ang, L: 100, t: 30, dur: K.wind, tick: (_, o) => { if (e.mv !== mv || mv.done) return false; } }); w.emit({ t: 'ldLoad', id: e.id, dur: K.wind }); return K.wind; },
    tick(w, e, p, mv) { const K = C.rail, o = mv.tl; if (e.windT > 0) { if (e.windT > K.lock) { const d = w.k2Lead(e, 900, 0.5) - mv.ang, da = Math.atan2(Math.sin(d), Math.cos(d)); mv.ang += Math.max(-3.4 * DT, Math.min(3.4 * DT, da)); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; } else o.lock = true; o.a = mv.ang; o.x = e.x; o.y = e.y; o.L = w.rayLen(e.x, e.y, mv.ang, K.len); o.u = 1 - e.windT / e.windMax; return true; }
      if (mv.st !== 'kick') { mv.st = 'kick'; mv.q = 0; mv.i++; const c = Math.cos(mv.ang), s = Math.sin(mv.ang), L = w.rayLen(e.x, e.y, mv.ang, K.len); show(w, mv, 'rail', 9, null, 4); if (w.k2Seg(e, e.x, e.y, e.x + c * L, e.y + s * L, K.w, K.k)) w.knockPlayer(e.x, e.y, 60, { ang: mv.ang }); w.emit({ t: 'ldRail', id: e.id, x: e.x, y: e.y, a: mv.ang, L, x2: e.x + c * L, y2: e.y + s * L }); w.emit({ t: 'shake', v: 9 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id }); return true; }
      if ((mv.q += DT) < 0.26) return true; if (mv.i < mv.n) { mv.st = null; mv.show = null; o.lock = false; e.windT = e.windMax = K.again; mv.ang = k2ang(e, w.player); show(w, mv, 'rail', 4 / K.again, null, 0); return true; } mv.done = true; return turnTo(w, e, 'over'); } },
  // 제 몸 튕기기: 내 뒤의 벽 · 기둥을 자석으로 삼아 제 몸을 날려 꿰뚫는다 → 벽에 철썩 들러붙는다
  sling: { cd: 9, cd0: 3.5, when: (w, e, p, d) => d > 56 && lane(w, e, k2ang(e, p)) ? 2.4 : 0,
    start(w, e, p, mv, ph) { mv.t = 30; mv.n = C.sling.n[ph]; mv.i = 0; mv.turn = true; return this.aim(w, e, mv, C.sling.wind) ? C.sling.wind : false; },
    aim(w, e, mv, dur) { const Q = lane(w, e, w.k2Lead(e, 560)); if (!Q) return false; mv.ang = Q.a; mv.L = Q.L; mv.go = 0; mv.b = false; e.dir = Math.cos(Q.a) >= 0 ? 1 : -1; const c = Math.cos(Q.a), s = Math.sin(Q.a); mv.st = 'wind'; mv.o = w.k2Obj({ kind: 'ldAnchor', src: e, x: e.x + c * (Q.L + e.r), y: e.y + s * (Q.L + e.r), a: Q.a, t: 30, dur, tick: (_, o) => { if (e.mv !== mv || o.off) return false; o.u = Math.min(1, (o.el || 0) / dur); } }); w.emit({ t: 'ldAnchorOn', x: mv.o.x, y: mv.o.y, dur }); return true; },
    tick(w, e, p, mv, el, ph) { const K = C.sling, pl = w.player; if (e.windT > 0) { if (e.windT > K.lock && mv.st === 'wind') { const Q = lane(w, e, w.k2Lead(e, 560)); if (Q) { mv.ang = Q.a; mv.L = Q.L; mv.o.a = Q.a; mv.o.x = e.x + Math.cos(Q.a) * (Q.L + e.r); mv.o.y = e.y + Math.sin(Q.a) * (Q.L + e.r); e.dir = Math.cos(Q.a) >= 0 ? 1 : -1; } } else mv.o.lock = true; return true; }
      const c = Math.cos(mv.ang), s = Math.sin(mv.ang); if (mv.st === 'wind') { mv.st = 'fly'; show(w, mv, 'sling', 10, [2, 4]); w.emit({ t: 'ldLeap', id: e.id, x: e.x, y: e.y, a: mv.ang }); }
      if (mv.st === 'fly') { const v = Math.min(K.spd * DT, mv.L - mv.go), ok = w.k2Move(e, e.x + c * v, e.y + s * v); mv.go += K.spd * DT; if (!mv.b && segD(pl.x, pl.y, e.x - c * 10, e.y - s * 10, e.x + c * 8, e.y + s * 8) < K.w + (pl.r || 5)) { mv.b = true; if (w.k2Hit(e, only(w), K.k, e.x, e.y)) { mv.won = true; const sd = (pl.x - e.x) * -s + (pl.y - e.y) * c >= 0 ? 1 : -1; w.knockPlayer(e.x, e.y, K.side, { ang: mv.ang + sd * 1.15 }); w.emit({ t: 'shake', v: 4 }); } }
        if (ok && mv.go < mv.L) return true; mv.st = 'cling'; mv.q = 0; mv.i++; mv.o.off = true; show(w, mv, 'sling', 1, [4, 5]); w.emit({ t: 'ldSplat', x: e.x + c * e.r, y: e.y + s * e.r, a: mv.ang }); w.emit({ t: 'shake', v: 7 }); return true; }
      if (mv.st === 'cling') { if ((mv.q += DT) < K.cling) return true; if (mv.i < mv.n && !pl.down) { if (this.aim(w, e, mv, K.again)) { e.windT = e.windMax = K.again; show(w, mv, 'sling', 2 / K.again, null, 0); return true; } } mv.st = 'stuck'; mv.q = 0; e.takeK = K.takeK; show(w, mv, 'sling', 5, [5, 7]); w.emit({ t: 'ldStuck', id: e.id, x: e.x + c * e.r, y: e.y + s * e.r, dur: K.stuck[ph] }); return true; }
      if (mv.st === 'stuck') { mv.q += DT; if (mv.q < K.stuck[ph]) return true; mv.st = 'off'; mv.q = 0; e.takeK = 1; show(w, mv, 'sling', 8, null, 7); w.emit({ t: 'ldPop', x: e.x, y: e.y }); return true; }
      if (mv.q < K.up) { w.k2Move(e, e.x - c * 70 * DT, e.y - s * 70 * DT); } return (mv.q += DT) < K.up; } },
  // 고철 폭풍 (3단계): 두 겹이 서로 반대로 돌다가 → 멈칫 떨고 → 한꺼번에 바깥으로 튕겨 나간다
  storm: { cd: 22, cd0: 0, ph: 2, when: (w) => has(w, 'ldStorm') ? 0 : 7,
    start(w, e, p, mv) { mv.t = C.storm.wind + 0.8; show(w, mv, 'storm', 13, 'all'); w.emit({ t: 'ldRise', id: e.id, x: e.x, y: e.y, r: 118, pol: -1, dur: C.storm.wind }); return C.storm.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.on) return; mv.on = true; const K = C.storm; w.emit({ t: 'ldStormOn', id: e.id, x: e.x, y: e.y });
      w.k2Obj({ kind: 'ldStorm', src: e, x: e.x, y: e.y, a0: w.rng.range(0, TAU), spin: 0, t: K.t, cd: 0, tick(_, o) { const pl = w.player, left = o.t - K.fly; o.x = e.x; o.y = e.y; if (left > K.warn) o.spin += DT; else if (left > 0) { o.warn = 1 - left / K.warn; if (!o.wn) { o.wn = true; w.emit({ t: 'ldStormWarn', x: e.x, y: e.y, dur: K.warn }); } } else { if (!o.fl) { o.fl = true; o.fx = e.x; o.fy = e.y; o.b = false; w.emit({ t: 'ldPush', x: e.x, y: e.y, r: 120, soft: true }); w.emit({ t: 'shake', v: 6 }); } o.x = o.fx; o.y = o.fy; o.fly = Math.min(1, 1 - o.t / K.fly) ** 0.8; }
        if (o.el < 0.35 || (o.cd -= DT) > 0) return; for (const s of stormPieces(o)) if (Math.hypot(s.x - pl.x, s.y - pl.y) < K.w + (pl.r || 5)) { o.cd = K.every; if (w.k2Hit(e, only(w), o.fl ? K.fk : K.k, s.x, s.y)) w.emit({ t: 'ldCut', x: pl.x, y: pl.y - 8 }); break; } } }); } },
};
const EXTRA = {
  over: { start(w, e, p, mv) { mv.t = C.rail.over; e.takeK = C.rail.takeK; w.emit({ t: 'ldOver', id: e.id, dur: mv.t }); return 0; }, tick(w, e, p, mv) { const T = C.rail.over, u = T - mv.t; e.takeK = mv.t > 0.3 ? C.rail.takeK : 1; mv.show = 'over'; mv.showAt = 0; mv.showFps = 1; const i = u < 0.12 ? 0 : mv.t > 0.36 ? 1 + Math.floor(u * 9) % 3 : mv.t > 0.18 ? 4 : 5; mv.showLoop = [i, i + 1]; } },
};
export const LODE_KIT = { skills: SK, extra: EXTRA, gap: [0.42, 0.8], melee: { r: 60, t: 2, use: ['push', 'palm'] } };
export const LodeMethods = makeKit('lode', LODE_KIT);

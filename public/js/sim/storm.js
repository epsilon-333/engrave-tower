// 55층 수호자 폭풍 새 (stormHarpy.ownKit = 'storm' · 2026-12-22 사용자 · 아이디는 예전 폭풍 하피 여왕 그대로)
// 날아다니며 돌진을 되풀이한다: 직선 돌진 · 연속 돌진(셋 · 3단계 넷) · 깃털 부채꼴 · 깃털 비 · 따라오는 회오리 · 날갯짓 돌풍 · 번개 떨구기
//   · 내 자리 급강하 · 사라졌다 화면 밖에서 돌진 · 바닥 깃털 덫 · 둘레 폭풍 고리 · 천둥 울음(짧은 기절) · 나를 돌며 쏘기 · 번개 사슬 · 폭풍의 눈(3단계)
// 새 몸 u_stormBird3 · 천둥 알(다 깨면 빈틈) · 융단 깃 더함 (2026-12-22) · 이펙트는 render/stormfx.js ('sb…' 사건 · k2Objs 의 sb 물건)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const SB = {
  dash: { wind: 0.6, spd: 430, len: 240, r: 16, k: 1.3, push: 90 },
  dash3: { wind: 0.5, n: [3, 3, 4], gap: 0.32, spd: 470, len: 200, k: 1.1 },
  fan: { wind: 0.45, n: [5, 7, 9], arc: 1.1, spd: 260, k: 0.8 },
  rain: { wind: 0.4, fall: 0.62, n: [6, 8, 10], r: 23, k: 0.9 },
  twister: { wind: 0.5, n: [1, 2, 2], spd: 74, life: 5.5, r: 23, tick: 0.45, k: 0.5, pull: 26 },
  gust: { wind: 0.5, arc: 1.3, len: 150, k: 0.5, push: 150 },
  bolt: { wind: 0.3, tele: 0.62, n: [3, 4, 5], r: 29, k: 1.1, gap: 0.18 },
  dive: { up: 0.36, fly: 0.42, down: 0.18, h: 72, r: 46, k: 1.5 },
  vanish: { gone: 0.7, tele: 0.5, spd: 520, k: 1.4 },
  trap: { wind: 0.5, n: [3, 4, 5], r: 17, life: 9, stun: 0.6, k: 0.6 },
  ring: { wind: 0.55, r1: 110, spd: 230, w: 18, k: 0.8, push: 120 },
  screech: { wind: 0.75, r: 96, stun: 0.5, k: 0.5 },
  circle: { wind: 0.4, t: 2.6, rad: 118, spd: 2.2, every: 0.28, k: 0.6 },
  egg: { wind: 0.7, n: [2, 3, 4], life: 4, r: 84, k: 1.5, daze: 2.4 }, // 다가가면 깨진다 · 다 깨면 새가 비틀거린다
  carpet: { wind: 0.5, spd: 250, r: 26, gap: 24, fall: 0.4, k: 0.9 },
  chain: { wind: 0.6, life: 1.7, len: 70, w: 10, tick: 0.3, k: 0.6 },
  eye: { wind: 1.1, t: 5.5, r0: 46, r1: 165, tick: 0.5, k: 0.5, pull: 40 },
};
const C = SB;
const line = (w, x, y, a, L, dur, wd = 3) => w.emit({ t: 'sbLane', x, y, a, len: L, dur, w: wd });
const feather = (w, e, a, spd, k, seed) => w.k2Shot(e, e.x + Math.cos(a) * 10, e.y - 10, a, spd, { k, life: 1.4, rad: 5, hand: 'sbFeather', seed, status: 'bleed' });
// 몸이 지나가며 닿으면 한 번: 돌진 · 급강하 · 화면 밖 돌진 모두
const sweep = (w, e, mv, k) => { const pl = w.player; if (mv.hit || Math.hypot(pl.x - e.x, (pl.y - e.y) / GROUND_RY) > C.dash.r + (pl.r || 5)) return; mv.hit = true; if (w.k2Hit(e, (q) => q === pl, k, e.x, e.y)) w.knockPlayer(e.x, e.y, C.dash.push); };
// 곧게 날아간다: 벽이면 멈춘다 · false면 끝
const fly = (w, e, mv, spd) => { const nx = e.x + Math.cos(mv.ang) * spd * DT, ny = e.y + Math.sin(mv.ang) * spd * DT; mv.left -= spd * DT; if (mv.left <= 0 || !w.k2Move(e, nx, ny)) { w.emit({ t: 'sbDashEnd', x: e.x, y: e.y, a: mv.ang }); return false; }
  if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.03; w.emit({ t: 'sbTrail', x: e.x, y: e.y, a: mv.ang }); } return true; };
const aimDash = (w, e, p, mv, len, lead) => { const a = lead ? w.k2Lead(e, C.dash.spd) : k2ang(e, p); mv.ang = a; mv.left = w.k2Ray(e, a, len); mv.hit = false; e.dir = Math.cos(a) >= 0 ? 1 : -1; return mv.left; };

const SK = {
  dash: { cd: 4, cd0: 1, when: (w, e, p, d) => d > 70 ? 2.6 : 0.8,
    start(w, e, p, mv) { const L = aimDash(w, e, p, mv, C.dash.len, true); if (L < 60) return false; line(w, e.x, e.y, mv.ang, L, C.dash.wind, 20); w.emit({ t: 'sbCrouch', id: e.id, dur: C.dash.wind }); mv.t = 3; return C.dash.wind; },
    tick(w, e, p, mv) { if (e.windT > 0) return; sweep(w, e, mv, C.dash.k); return fly(w, e, mv, C.dash.spd); } },
  dash3: { cd: 11, cd0: 5, ph: 1, when: (w, e, p, d) => d > 60 ? 2 : 0.6,
    start(w, e, p, mv, ph) { mv.n = C.dash3.n[ph]; mv.i = 0; mv.t = 8; mv.state = 'aim'; mv.wait = 0; return 0.2; },
    tick(w, e, p, mv) { if (e.windT > 0) return;
      if (mv.state === 'aim') { if (mv.i >= mv.n) return false; const L = aimDash(w, e, p, mv, C.dash3.len, true); if (L < 40) return false; line(w, e.x, e.y, mv.ang, L, C.dash3.wind * (mv.i ? 0.7 : 1), 16); w.emit({ t: 'sbCrouch', id: e.id, dur: C.dash3.wind }); mv.wait = C.dash3.wind * (mv.i ? 0.7 : 1); mv.state = 'wait'; mv.show = 'dash'; mv.showAt = w.t; mv.showLoop = [1, 3]; return; }
      if (mv.state === 'wait') { if ((mv.wait -= DT) <= 0) { mv.state = 'go'; mv.showAt = w.t; mv.showLoop = [3, 7]; } return; }
      sweep(w, e, mv, C.dash3.k); if (!fly(w, e, mv, C.dash3.spd)) { mv.i++; mv.state = 'aim'; } return; } },
  fan: { cd: 5, when: (w, e, p, d) => d > 60 ? 2 : 0.7,
    start(w, e, p, mv, ph) { const n = C.fan.n[ph], a0 = w.k2Lead(e, C.fan.spd, 0.6, { x: e.x, y: e.y - 10 }); w.emit({ t: 'sbWing', id: e.id, dur: C.fan.wind });
      w.k2Later(e, C.fan.wind, () => { for (let i = 0; i < n; i++) feather(w, e, a0 + (i / (n - 1) - 0.5) * C.fan.arc, C.fan.spd, C.fan.k, i); w.emit({ t: 'sbFlap', x: e.x, y: e.y - 14, a: a0 }); }); return C.fan.wind; }, dur: 0.4 },
  rain: { cd: 8, when: () => 1.6,
    start(w, e, p, mv, ph) { const src = e, n = C.rain.n[ph];
      for (let i = 0; i < n; i++) { const a = w.rng.range(0, 6.28), d = i ? w.rng.range(18, 70) : 0, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * GROUND_RY, at = C.rain.wind + C.rain.fall + i * 0.07;
        w.emit({ t: 'sbRainTele', x, y, r: C.rain.r, dur: at, seed: i });
        w.k2Later(e, at, () => { w.k2Circle(src, x, y, C.rain.r, C.rain.k, 'bleed'); w.emit({ t: 'sbRainHit', x, y, seed: i }); }); }
      w.emit({ t: 'sbWing', id: e.id, dur: C.rain.wind, up: true }); return C.rain.wind; }, dur: 0.4 },
  twister: { cd: 12, cd0: 4, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, n = C.twister.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, C.twister.wind, () => { const a = k2ang(src, w.player) + (i - (n - 1) / 2) * 0.9;
        w.k2Obj({ kind: 'sbTwister', src, x: src.x + Math.cos(a) * 26, y: src.y + Math.sin(a) * 18, t: C.twister.life, cd: 0, seed: (Math.random() * 99) | 0,
          tick(w, o) { const pl = w.player, a2 = k2ang(o, pl), d = Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY); const nx = o.x + Math.cos(a2) * C.twister.spd * DT, ny = o.y + Math.sin(a2) * C.twister.spd * DT; if (!w.blocked(nx, ny, 4)) { o.x = nx; o.y = ny; }
            if (d < 70 && d > 4 && !w.blocked(pl.x - Math.cos(a2) * C.twister.pull * DT, pl.y - Math.sin(a2) * C.twister.pull * DT, pl.r || 5)) { pl.x -= Math.cos(a2) * C.twister.pull * DT * (1 - d / 70); pl.y -= Math.sin(a2) * C.twister.pull * DT * (1 - d / 70); } // 가까우면 빨려 든다
            if ((o.cd -= DT) <= 0 && d < C.twister.r + (pl.r || 5)) { o.cd = C.twister.tick; w.k2Hit(src, (q) => q === pl, C.twister.k, o.x, o.y); } } }); });
      w.emit({ t: 'sbWing', id: e.id, dur: C.twister.wind }); return C.twister.wind; }, dur: 0.4 },
  gust: { cd: 6, when: (w, e, p, d) => d < 120 ? 2 : 0,
    start(w, e, p, mv) { w.emit({ t: 'sbGustTele', x: e.x, y: e.y, ang: mv.ang, arc: C.gust.arc, r: C.gust.len, dur: C.gust.wind }); w.emit({ t: 'sbWing', id: e.id, dur: C.gust.wind, big: true }); return C.gust.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; w.k2Fan(e, e.x, e.y, mv.ang, C.gust.arc, C.gust.len, C.gust.k);
      const pl = w.player, dx = pl.x - e.x, dy = (pl.y - e.y) / GROUND_RY, d = Math.hypot(dx, dy), da = Math.atan2(Math.sin(Math.atan2(dy, dx) - mv.ang), Math.cos(Math.atan2(dy, dx) - mv.ang));
      if (d < C.gust.len + 10 && Math.abs(da) < C.gust.arc / 2 + 0.2) w.knockPlayer(e.x, e.y, C.gust.push); w.emit({ t: 'sbGust', x: e.x, y: e.y, ang: mv.ang, r: C.gust.len, arc: C.gust.arc }); } },
  bolt: { cd: 7, when: () => 1.7,
    start(w, e, p, mv, ph) { const src = e, n = C.bolt.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, C.bolt.wind + i * C.bolt.gap, () => { const pl = w.player, q = i ? { x: pl.x + (pl.walkVx || 0) * 0.5 + w.rng.range(-24, 24), y: pl.y + (pl.walkVy || 0) * 0.5 + w.rng.range(-16, 16) } : { x: pl.x, y: pl.y };
        w.emit({ t: 'sbBoltTele', x: q.x, y: q.y, r: C.bolt.r, dur: C.bolt.tele });
        w.k2Later(src, C.bolt.tele, () => { w.k2Circle(src, q.x, q.y, C.bolt.r, C.bolt.k, 'shock'); w.emit({ t: 'sbBolt', x: q.x, y: q.y, r: C.bolt.r }); w.emit({ t: 'shake', v: 3 }); }); });
      w.emit({ t: 'sbCall', id: e.id, dur: C.bolt.wind + 0.3 }); return C.bolt.wind; }, dur: 0.5 },
  dive: { cd: 9, when: (w, e, p, d) => d > 50 ? 1.8 : 0.5,
    start(w, e, p, mv) { const q = w.k2Spot(p.x, p.y, 6); if (!q) return false; mv.tx = q.x; mv.ty = q.y; mv.sx = e.x; mv.sy = e.y; mv.t = C.dive.up + C.dive.fly + C.dive.down + 0.35;
      w.emit({ t: 'sbDiveTele', x: q.x, y: q.y, r: C.dive.r, dur: C.dive.up + C.dive.fly + C.dive.down }); w.emit({ t: 'sbLift', x: e.x, y: e.y }); return 0; },
    tick(w, e, p, mv, el) { const D = C.dive; if (el < D.up) { e.jumpH = D.h * (el / D.up); return; }
      if (el < D.up + D.fly) { const u = (el - D.up) / D.fly; e.x = mv.sx + (mv.tx - mv.sx) * u; e.y = mv.sy + (mv.ty - mv.sy) * u; e.jumpH = D.h; e.dir = mv.tx >= mv.sx ? 1 : -1; return; }
      if (el < D.up + D.fly + D.down) { e.x = mv.tx; e.y = mv.ty; e.jumpH = D.h * (1 - (el - D.up - D.fly) / D.down); return; }
      if (!mv.landed) { mv.landed = true; e.jumpH = 0; if (w.k2Circle(e, e.x, e.y, D.r, D.k)) w.knockPlayer(e.x, e.y, 80); w.emit({ t: 'sbDiveLand', x: e.x, y: e.y, r: D.r }); w.emit({ t: 'shake', v: 6 }); } return; } },
  vanish: { cd: 14, cd0: 6, ph: 1, when: () => 1.4,
    start(w, e, p, mv) { mv.t = 8; mv.state = 'gone'; e.sbGone = true; e.invulnT = C.vanish.gone + C.vanish.tele; w.emit({ t: 'sbVanish', x: e.x, y: e.y }); return 0; },
    tick(w, e, p, mv, el) { const pl = w.player;
      if (mv.state === 'gone') { e.sbGone = true; if (el < C.vanish.gone) return; // 내 둘레에서 가장 트인 쪽 멀리서 나타난다
        let best = null; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28, L = w.bodyRay({ x: pl.x, y: pl.y, r: e.r }, a, 230); if (!best || L > best.L) best = { a, L }; }
        const m = Math.max(20, best.L - 6), sx = pl.x + Math.cos(best.a) * m, sy = pl.y + Math.sin(best.a) * m; /* 몸이 벽에 끼면 달리지 못한다 */ e.x = sx; e.y = sy; e.sbGone = false;
        mv.ang = best.a + Math.PI; mv.left = w.k2Ray(e, mv.ang, 420); mv.hit = false; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
        line(w, sx, sy, mv.ang, mv.left, C.vanish.tele, 22); w.emit({ t: 'sbAppear', x: sx, y: sy, a: mv.ang }); mv.state = 'tele'; mv.wait = C.vanish.tele; return; }
      if (mv.state === 'tele') { if ((mv.wait -= DT) <= 0) mv.state = 'go'; return; }
      sweep(w, e, mv, C.vanish.k); return fly(w, e, mv, C.vanish.spd); } },
  trap: { cd: 13, cd0: 7, when: (w) => (w.k2Objs || []).filter((o) => o.kind === 'sbTrap').length < 4 ? 1.1 : 0,
    start(w, e, p, mv, ph) { const src = e, n = C.trap.n[ph];
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + w.rng.range(0, 1), d = i ? w.rng.range(34, 74) : 0, q = w.k2Spot(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * GROUND_RY, 4); if (!q) continue;
        w.emit({ t: 'sbTrapThrow', x: e.x, y: e.y - 12, tx: q.x, ty: q.y, dur: C.trap.wind });
        w.k2Later(e, C.trap.wind, () => w.k2Obj({ kind: 'sbTrap', src, x: q.x, y: q.y, t: C.trap.life, seed: i,
          tick(w, o) { const pl = w.player; if (o.el < 0.4 || Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY) > C.trap.r + (pl.r || 5)) return; // 밟으면 번개가 튀어 잠깐 굳는다
            w.k2Hit(src, (q2) => q2 === pl, C.trap.k, o.x, o.y, 'shock'); pl.ccT = Math.max(pl.ccT || 0, C.trap.stun); w.emit({ t: 'sbTrapSnap', x: o.x, y: o.y }); return false; } })); }
      w.emit({ t: 'sbWing', id: e.id, dur: C.trap.wind }); return C.trap.wind; }, dur: 0.4 },
  ring: { cd: 7, when: (w, e, p, d) => d < 90 ? 2.2 : 0,
    start(w, e, p, mv) { const src = e, x = e.x, y = e.y; w.emit({ t: 'sbRingTele', x, y, r: C.ring.r1, dur: C.ring.wind }); w.emit({ t: 'sbWing', id: e.id, dur: C.ring.wind, big: true });
      w.k2Later(e, C.ring.wind, () => w.k2Obj({ kind: 'sbRing', src, x, y, t: C.ring.r1 / C.ring.spd, r: 8, hit: false,
        tick(w, o) { o.r = 8 + o.el * C.ring.spd; if (o.hit) return; const pl = w.player, d = Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY);
          if (Math.abs(d - o.r) < C.ring.w / 2 + (pl.r || 5)) { o.hit = true; if (w.k2Hit(src, (q) => q === pl, C.ring.k, o.x, o.y)) w.knockPlayer(o.x, o.y, C.ring.push); } } }));
      return C.ring.wind; }, dur: 0.4 },
  screech: { cd: 10, when: (w, e, p, d) => d < C.screech.r ? 1.6 : 0,
    start(w, e, p) { const src = e; w.emit({ t: 'sbScreechTele', id: e.id, x: e.x, y: e.y, r: C.screech.r, dur: C.screech.wind });
      w.k2Later(e, C.screech.wind, () => { const pl = w.player; if (w.k2Circle(src, src.x, src.y, C.screech.r, C.screech.k, 'shock')) pl.ccT = Math.max(pl.ccT || 0, C.screech.stun); w.emit({ t: 'sbScreech', x: src.x, y: src.y, r: C.screech.r }); w.emit({ t: 'shake', v: 5 }); });
      return C.screech.wind; }, dur: 0.5 },
  circle: { cd: 13, cd0: 5, ph: 1, when: (w, e, p, d) => d < 200 ? 1.5 : 0,
    start(w, e, p, mv) { mv.a = Math.atan2((e.y - p.y) / 0.7, e.x - p.x); mv.sp = w.rng.range(0, 1) < 0.5 ? -1 : 1; mv.fire = C.circle.wind; mv.t = C.circle.t; mv.i = 0; w.emit({ t: 'sbWing', id: e.id, dur: 0.3 }); return 0; },
    tick(w, e, p, mv) { const pl = w.player; mv.a += mv.sp * C.circle.spd * DT; const tx = pl.x + Math.cos(mv.a) * C.circle.rad, ty = pl.y + Math.sin(mv.a) * C.circle.rad * 0.7; // 나를 크게 돌며 깃털을 쏜다
      const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), st = Math.min(d, 300 * DT); if (d > 1 && !w.k2Move(e, e.x + dx / d * st, e.y + dy / d * st)) mv.sp = -mv.sp;
      if (Math.abs(dx) > 1) e.dir = dx > 0 ? 1 : -1; if ((mv.fire -= DT) <= 0) { mv.fire = C.circle.every; feather(w, e, k2ang(e, pl), 240, C.circle.k, mv.i++); }
      if ((mv.fx = (mv.fx || 0) - DT) <= 0) { mv.fx = 0.05; w.emit({ t: 'sbTrail', x: e.x, y: e.y, a: Math.atan2(dy, dx) }); } return; } },
  chain: { cd: 11, cd0: 4, when: () => 1.3,
    start(w, e, p, mv) { const src = e, a0 = w.rng.range(0, 6.28), pts = [0, 1, 2].map((i) => { const a = a0 + (i / 3) * 6.28, q = { x: p.x + Math.cos(a) * C.chain.len * 0.58, y: p.y + Math.sin(a) * C.chain.len * 0.58 * GROUND_RY }; return w.k2Spot(q.x, q.y, 3) || q; });
      w.emit({ t: 'sbChainTele', pts, dur: C.chain.wind }); // 번개 구슬 셋이 내 둘레에 박히고 → 서로 번개로 이어진다 (선을 넘지 마라)
      w.k2Later(e, C.chain.wind, () => w.k2Obj({ kind: 'sbChain', src, pts, t: C.chain.life, cd: 0,
        tick(w, o) { if ((o.cd -= DT) > 0) return; o.cd = C.chain.tick; for (let i = 0; i < 3; i++) { const a = o.pts[i], b = o.pts[(i + 1) % 3]; if (w.k2Seg(src, a.x, a.y, b.x, b.y, C.chain.w, C.chain.k, 'shock')) break; } } }));
      w.emit({ t: 'sbCall', id: e.id, dur: C.chain.wind }); return 0.5; }, dur: 0.4 },
  eye: { cd: 26, cd0: 2, ph: 2, when: () => 3,
    start(w, e, p, mv) { const src = e; mv.t = C.eye.wind + 0.4; w.emit({ t: 'sbEyeTele', id: e.id, x: e.x, y: e.y, r0: C.eye.r0, r1: C.eye.r1, dur: C.eye.wind }); w.emit({ t: 'shake', v: 4 });
      w.k2Later(e, C.eye.wind, () => w.k2Obj({ kind: 'sbEye', src, x: src.x, y: src.y, t: C.eye.t, cd: 0,
        tick(w, o) { o.x = src.x; o.y = src.y; const pl = w.player, d = Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY), a = k2ang(o, pl); // 폭풍 띠 안이면 감겨 돌며 다친다 · 눈(가운데)은 잔잔하다
          if (d > C.eye.r0 && d < C.eye.r1) { const tx = -Math.sin(a) * C.eye.pull * DT, ty = Math.cos(a) * C.eye.pull * DT * GROUND_RY; if (!w.blocked(pl.x + tx, pl.y + ty, pl.r || 5)) { pl.x += tx; pl.y += ty; }
            if ((o.cd -= DT) <= 0) { o.cd = C.eye.tick; w.k2Hit(src, (q) => q === pl, C.eye.k, pl.x, pl.y, 'shock'); } } } }));
      return C.eye.wind; } },
  // 천둥 알: 둘레에 알을 놓는다 → 금이 가다 5초 뒤 터진다 · 다가가 밟으면 그냥 깨진다 · 하나도 안 터지게 다 깨면 새가 비틀거린다
  egg: { cd: 24, cd0: 9, ph: 1, when: (w) => (w.k2Objs || []).some((o) => o.kind === 'sbEgg') ? 0 : 2,
    start(w, e, p, mv, ph) { const src = e, nest = { left: 0, blown: 0 }, n = C.egg.n[ph], a0 = w.rng.range(0, 6.28); w.emit({ t: 'sbBrood', id: e.id, dur: C.egg.wind });
      w.k2Later(e, C.egg.wind, () => { const pl = w.player; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.28; let q = null; for (const d of [96, 74, 54, 36]) if ((q = w.k2Spot(pl.x + Math.cos(a) * d, pl.y + Math.sin(a) * d * GROUND_RY, 6))) break; if (!q) continue; nest.left++; w.emit({ t: 'sbEggLay', x: q.x, y: q.y });
        w.k2Obj({ kind: 'sbEgg', src, x: q.x, y: q.y, t: C.egg.life + 0.1, life: C.egg.life, r: C.egg.r, seed: i,
          tick(w, o) { const u = w.player, d = Math.hypot(u.x - o.x, (u.y - o.y) / GROUND_RY);
            if (o.el > 0.35 && d < 13 + (u.r || 5)) { nest.left--; w.emit({ t: 'sbEggBreak', x: o.x, y: o.y }); if (!nest.left && !nest.blown && !src.dead) { src.mv = null; src.kDaze = C.egg.daze; w.k2Start(src, u, 'storm', 'dazed'); } return false; }
            if (o.el >= C.egg.life) { nest.left--; nest.blown++; w.k2Circle(src, o.x, o.y, C.egg.r, C.egg.k, 'shock'); w.emit({ t: 'sbEggBlow', x: o.x, y: o.y, r: C.egg.r }); w.emit({ t: 'shake', v: 6 }); return false; } } }); } });
      return C.egg.wind; }, dur: 0.6 },
  // 융단 깃: 방 한쪽으로 물러났다가 나를 지나 곧게 날며 지나간 줄에 깃을 쏟는다 (줄에서 비켜서라)
  carpet: { cd: 13, cd0: 4, when: (w, e, p, d) => d > 80 ? 2.6 : 0.8,
    start(w, e, p, mv) { mv.ang = k2ang(e, p); mv.left = w.k2Ray(e, mv.ang, 340); if (mv.left < 80) return false; mv.t = 8; mv.drop = 0; mv.i = 0; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; line(w, e.x, e.y, mv.ang, mv.left, C.carpet.wind, 36); return C.carpet.wind; },
    tick(w, e, p, mv) { if (e.windT > 0) return; const src = e, D = C.carpet; e.jumpH = Math.min(22, (e.jumpH || 0) + 90 * DT); mv.drop -= D.spd * DT;
      if (mv.drop <= 0) { mv.drop = D.gap; const i = mv.i++, s = i % 2 ? 1 : -1, x = e.x - Math.sin(mv.ang) * 9 * s, y = e.y + Math.cos(mv.ang) * 9 * s; if (!w.blocked(x, y, 3)) { w.emit({ t: 'sbRainTele', x, y, r: D.r, dur: D.fall, seed: i }); w.k2Later(e, D.fall, () => { w.k2Circle(src, x, y, D.r, D.k, 'bleed'); w.emit({ t: 'sbRainHit', x, y, seed: i }); }); } }
      if (!fly(w, e, mv, D.spd)) { e.jumpH = 0; return false; } } },
};

const EXTRA = { dazed: { start(w, e, p, mv) { mv.t = e.kDaze || 2; e.takeK = 1.4; e.jumpH = 0; w.emit({ t: 'sbDaze', id: e.id, dur: mv.t }); return 0; }, tick(w, e) { e.takeK = 1.4; } } };
export const STORM_KIT = { gap: [0.4, 0.8], melee: { r: 60, t: 1.8, use: ['gust', 'ring', 'screech'] }, skills: SK, extra: EXTRA };
const kit = makeKit('storm', STORM_KIT), baseTimers = kit.stormTimers;
export const StormMethods = {
  ...kit,
  stormTimers(e) { const S = baseTimers.call(this, e); if (e.sbGone && e.mv?.k !== 'vanish') e.sbGone = false; if (e.takeK > 1 && e.mv?.k !== 'dazed') e.takeK = 1; if (e.jumpH > 0 && !e.mv) e.jumpH = 0; return S; }, // 끊겨도 숨은 채 남지 않게
};

// 45층 수호자 시체골렘 (wraithLord.ownKit = 'corpse' · b_corpseGolem · 2026-12-22 사용자)
// 기술 열다섯: 훅 · 올려치기 · 땅 찍기(빈 틈 둘 있는 충격파) · 돌진(벽 기절) · 시체 던지기(독 웅덩이) · 살점 떨구기 · 썩은 숨 · 뼈 가시 줄 · 팔 뻗어 끌어오기
//   · 좀비 부르기 · 부하 먹고 회복 · 따라오는 구더기 떼 · 발 구르기 세 번(점점 넓게) · 몸 터뜨리기 · 웅크렸다 굴러오기
// 문 장치: 처음엔 2단계까지 — 쓰러지면 문이 열린다(가짜) · 문에서 G → 문이 썩어 가라앉고 골렘이 일어나 3단계
//   · 진짜로 쓰러지면 문이 다시 솟으며 나를 묶는다 → 풀리자마자 머리가 들이받는다 (바로 굴러야 한다)
// 그림 · 이펙트는 render/corpsefx.js ('cg…' 사건 · k2Objs 의 cg 물건)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const CG = {
  hook: { wind: 0.42, arc: 1.4, len: 52, k: 1.3, push: 44 },
  upper: { wind: 0.5, len: 48, w: 26, k: 1.6, push: 130 },
  slam: { wind: 0.62, spd: 210, max: 125, th: 12, gap: 0.62, k: 1.4 },
  rush: { wind: 0.6, dist: 270, spd: 340, w: 22, k: 1.5, push: 110, stun: 1.5, takeK: 1.4 },
  toss: { wind: 0.55, fly: 0.58, r: 42, k: 1.4, pool: 36, poolT: 6, pk: 0.22 },
  drop: { wind: 0.45, n: [3, 3, 5], gap: 0.24, fall: 0.62, r: 32, k: 1.3, spread: 64 },
  breath: { wind: 0.5, arc: 1.0, len: 98, dur: 1.3, tick: 0.25, k: 0.32, turn: 0.55 },
  spikes: { wind: 0.5, n: 9, step: 21, gap: 0.055, r: 13, k: 1.2 },
  grab: { wind: 0.5, len: 175, out: 0.2, w: 16, k: 0.6, pull: 0.32 },
  adds: { wind: 0.75, n: [2, 3, 3], max: 4, rise: 0.8 },
  eat: { wind: 0.4, reach: 170, drag: 0.5, heal: 0.06, cut: 0.04 },
  maggot: { wind: 0.6, spd: 74, life: 7, r: 18, tick: 0.4, k: 0.28 },
  stomp: { wind: 0.4, rs: [46, 72, 100], gap: 0.36, k: 1.25 },
  burst: { wind: 0.72, r: 74, k: 1.6, n: 12, spd: 170, sk: 0.6 },
  roll: { wind: 0.55, spd: 165, turn: 1.6, dur: 2.4, w: 20, k: 1.35, push: 90, daze: 0.8 },
  head: { bind: 1.0, wind: 0.45, k: 2.2 },
};
const C = CG;
const mouth = (e) => ({ x: e.x + e.dir * 8, y: e.y - 26 });
const line = (w, x, y, a, L, dur, wd = 3, color = '#ff3a3a') => w.emit({ t: 'lineTele', x1: x, y1: y, x2: x + Math.cos(a) * L, y2: y + Math.sin(a) * L, dur, color, w: wd });

const SK = {
  hook: { cd: 2.2, when: (w, e, p, d) => d < 64 ? 3 : 0,
    start(w, e, p, mv) { w.emit({ t: 'hornFanTele', x: e.x, y: e.y, ang: mv.ang, arc: C.hook.arc, r: C.hook.len, dur: C.hook.wind }); return C.hook.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true;
      if (w.k2Fan(e, e.x, e.y, mv.ang, C.hook.arc, C.hook.len, C.hook.k)) w.knockPlayer(e.x, e.y, C.hook.push);
      w.emit({ t: 'cgHook', x: e.x, y: e.y - 14, ang: mv.ang, r: C.hook.len, dir: e.dir }); w.emit({ t: 'shake', v: 3 }); } },
  upper: { cd: 4, when: (w, e, p, d) => d < 58 ? 2 : 0,
    start(w, e, p, mv) { line(w, e.x, e.y, mv.ang, C.upper.len, C.upper.wind, C.upper.w); w.mobPose?.(e, 'crouch', C.upper.wind); return C.upper.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; const x2 = e.x + Math.cos(mv.ang) * C.upper.len, y2 = e.y + Math.sin(mv.ang) * C.upper.len;
      if (w.k2Seg(e, e.x, e.y, x2, y2, C.upper.w, C.upper.k)) { w.knockPlayer(e.x, e.y, C.upper.push, { t: 0.5 }); p.flyT = 0.5; }
      w.emit({ t: 'cgUpper', x: (e.x + x2) / 2, y: (e.y + y2) / 2, ang: mv.ang }); w.emit({ t: 'shake', v: 5 }); } },
  slam: { cd: 6, when: (w, e, p, d) => d < 120 ? 2 : 0.5,
    start(w, e, p, mv) { mv.gaps = [w.rng.range(0, 6.28)]; mv.gaps.push(mv.gaps[0] + Math.PI * w.rng.range(0.6, 1.4));
      w.emit({ t: 'cgSlamTele', id: e.id, x: e.x, y: e.y, r: C.slam.max, gaps: mv.gaps, gw: C.slam.gap, dur: C.slam.wind }); return C.slam.wind; },
    dur: 0.3,
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; const gaps = mv.gaps, x = e.x, y = e.y, src = e;
      w.emit({ t: 'cgSlam', x, y }); w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.05, id: e.id });
      w.k2Obj({ kind: 'cgWave', src, x, y, r: 8, t: C.slam.max / C.slam.spd, gaps, gw: C.slam.gap, hit: new Set(),
        tick(w, o) { o.r += C.slam.spd * DT;
          for (const q of w.coTargets()) { if (o.hit.has(q)) continue; const d = Math.hypot(q.x - o.x, (q.y - o.y) / GROUND_RY); if (Math.abs(d - o.r) > C.slam.th / 2 + (q.r || 5) * 0.6) continue;
            const a = Math.atan2((q.y - o.y) / GROUND_RY, q.x - o.x); if (o.gaps.some((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < o.gw / 2)) continue;
            o.hit.add(q); w.k2Hit(src, (z) => z === q, C.slam.k, o.x, o.y); } } }); } },
  rush: { cd: 7, when: (w, e, p, d) => d > 90 ? 2 : 0,
    start(w, e, p, mv) { mv.L = w.k2Ray(e, mv.ang, C.rush.dist + 40); line(w, e.x, e.y, mv.ang, Math.min(mv.L, C.rush.dist), C.rush.wind, C.rush.w); w.mobPose?.(e, 'crouch', C.rush.wind); mv.t = C.rush.wind + C.rush.dist / C.rush.spd + 0.15; return C.rush.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; const s = C.rush.spd * DT;
      if (Math.random() < 0.5) w.emit({ t: 'cgTrail', x: e.x, y: e.y });
      if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < C.rush.w + e.r * 0.5) { mv.hit = true; if (w.k2Hit(e, (q) => q === p, C.rush.k)) w.knockPlayer(e.x, e.y, C.rush.push, { t: 0.3, ang: mv.ang + Math.PI / 2 * (Math.sin(mv.ang - k2ang(e, p)) > 0 ? -1 : 1) }); }
      if ((mv.gone = (mv.gone || 0) + s) > C.rush.dist) { mv.done = true; return; }
      if (!w.k2Move(e, e.x + Math.cos(mv.ang) * s, e.y + Math.sin(mv.ang) * s)) { mv.done = true; // 벽에 처박혔다
        w.emit({ t: 'cgWall', x: e.x + Math.cos(mv.ang) * e.r, y: e.y - 6, ang: mv.ang }); w.emit({ t: 'shake', v: 9 });
        e.mv = { k: 'dazed', own: 'corpse', t: C.rush.stun, el: 0 }; e.takeK = C.rush.takeK; return true; } } },
  toss: { cd: 5, when: (w, e, p, d) => d > 60 ? 2 : 0,
    start(w, e, p, mv) { const a = w.k2Lead(e, 200), d = Math.min(220, Math.hypot(p.x - e.x, p.y - e.y)), q = w.k2Spot(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d) || { x: p.x, y: p.y };
      mv.tx = q.x; mv.ty = q.y; w.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: C.toss.r, dur: C.toss.wind + C.toss.fly }); return C.toss.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; const src = e, x0 = e.x + e.dir * 10, y0 = e.y - 30, tx = mv.tx, ty = mv.ty;
      w.k2Obj({ kind: 'cgCorpse', src, keep: true, x0, y0, x: x0, y: y0, tx, ty, t: C.toss.fly, spin: w.rng.range(0, 6),
        tick(w, o) { const u = 1 - o.t / o.max; o.x = o.x0 + (o.tx - o.x0) * u; o.y = o.y0 + (o.ty - o.y0) * u; o.z = Math.sin(u * Math.PI) * 60 + (1 - u) * 30; o.spin += DT * 9;
          if (o.t <= DT) { w.k2Circle(src, o.tx, o.ty, C.toss.r, C.toss.k, 'poison'); w.emit({ t: 'cgSplat', x: o.tx, y: o.ty, r: C.toss.r }); w.emit({ t: 'shake', v: 4 });
            w.k2Obj({ kind: 'cgPool', src, keep: true, x: o.tx, y: o.ty, r: C.toss.pool, t: C.toss.poolT, seed: (Math.random() * 99) | 0, cd: 0,
              tick(w, z) { const pl = w.player, inside = Math.hypot((pl.x - z.x) / z.r, (pl.y - z.y) / (z.r * 0.6)) < 1; if (inside) pl.oozeT = 0.15; if (inside && (z.cd -= DT) <= 0) { z.cd = 0.5; w.k2Hit(null, (q) => q === pl, C.toss.pk, z.x, z.y, 'poison', { atk: src.atk, direct: true }); } } }); } } }); } },
  drop: { cd: 6, when: (w, e, p, d) => 1.5,
    start(w, e, p, mv, ph) { const n = C.drop.n[ph], spots = [{ x: p.x, y: p.y }];
      for (let i = 0; i < n * 4 && spots.length < n; i++) { const q = w.k2Spot(p.x + w.rng.range(-C.drop.spread, C.drop.spread), p.y + w.rng.range(-C.drop.spread, C.drop.spread) * 0.8); if (q && spots.every((s) => Math.hypot(s.x - q.x, s.y - q.y) > 30)) spots.push(q); }
      const src = e; spots.forEach((s, i) => { const at = C.drop.wind + i * C.drop.gap;
        w.emit({ t: 'telegraphCircle', x: s.x, y: s.y, r: C.drop.r, dur: at + C.drop.fall });
        w.k2Later(e, at, () => w.k2Obj({ kind: 'cgMeat', src, x: s.x, y: s.y, t: C.drop.fall, seed: (Math.random() * 99) | 0,
          tick(w, o) { if (o.t <= DT) { w.k2Circle(src, o.x, o.y, C.drop.r, C.drop.k, 'bleed'); w.emit({ t: 'cgMeatHit', x: o.x, y: o.y, r: C.drop.r }); w.emit({ t: 'shake', v: 3 }); } } })); });
      w.emit({ t: 'cgHeave', id: e.id, dur: C.drop.wind }); return C.drop.wind; } },
  breath: { cd: 8, ph: 1, when: (w, e, p, d) => d < 110 ? 2 : 0,
    start(w, e, p, mv) { mv.ang = Math.atan2(Math.sin(mv.ang) / GROUND_RY, Math.cos(mv.ang)); w.emit({ t: 'hornFanTele', x: e.x, y: e.y, ang: mv.ang, arc: C.breath.arc, r: C.breath.len, dur: C.breath.wind }); mv.t = C.breath.wind + C.breath.dur; mv.cd = 0; return C.breath.wind; },
    tick(w, e, p, mv) { if (e.windT > 0) return; const want = Math.atan2((p.y - e.y) / GROUND_RY, p.x - e.x), da = Math.atan2(Math.sin(want - mv.ang), Math.cos(want - mv.ang));
      mv.ang += Math.max(-C.breath.turn * DT, Math.min(C.breath.turn * DT, da)); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      const m = mouth(e); if ((mv.puffT = (mv.puffT || 0) - DT) <= 0) { mv.puffT = 0.06; w.emit({ t: 'cgGas', x: m.x, y: m.y, gy: e.y, ang: mv.ang, len: C.breath.len, arc: C.breath.arc }); }
      if ((mv.cd -= DT) <= 0) { mv.cd = C.breath.tick; w.k2Fan(e, e.x, e.y, mv.ang, C.breath.arc, C.breath.len, C.breath.k, 'poison'); } } },
  spikes: { cd: 6, when: (w, e, p, d) => d > 50 ? 2 : 0.5,
    start(w, e, p, mv, ph) { const src = e, lines = ph >= 2 ? [-0.38, 0, 0.38] : [0];
      for (const off of lines) { const a = mv.ang + off;
        for (let i = 0; i < C.spikes.n; i++) { const d = 26 + i * C.spikes.step, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d; if (w.blocked(x, y, 3)) break;
          const at = C.spikes.wind + i * C.spikes.gap; w.emit({ t: 'cgBoneTele', x, y, r: C.spikes.r, dur: at });
          w.k2Later(e, at, () => { w.k2Circle(src, x, y, C.spikes.r, C.spikes.k, 'bleed'); w.emit({ t: 'cgBone', x, y, a, i }); }); } }
      w.emit({ t: 'cgFist', x: e.x + e.dir * 12, y: e.y }); return C.spikes.wind; } },
  grab: { cd: 7, when: (w, e, p, d) => d > 60 && d < C.grab.len ? 2 : 0,
    start(w, e, p, mv) { mv.L = Math.min(C.grab.len, w.rayLen(e.x, e.y - 10, mv.ang, C.grab.len)); line(w, e.x, e.y, mv.ang, mv.L, C.grab.wind, C.grab.w, '#ff5a3a'); mv.t = C.grab.wind + C.grab.out * 2 + C.grab.pull + 0.1; return C.grab.wind; },
    tick(w, e, p, mv, el) { if (e.windT > 0) return; const u = el - C.grab.wind, ext = mv.caught ? 0 : Math.min(1, u / C.grab.out) * (u > C.grab.out ? Math.max(0, 1 - (u - C.grab.out) / C.grab.out) : 1);
      mv.ext = mv.caught ? Math.max(0, 1 - (u - mv.cu) / C.grab.pull) * mv.ce : ext;
      const ca = Math.cos(mv.ang), sa = Math.sin(mv.ang), L = mv.L * mv.ext;
      w.emit({ t: 'cgArm', id: e.id, x: e.x + e.dir * 6, y: e.y - 18, ang: mv.ang, len: L, caught: !!mv.caught });
      if (!mv.caught && !mv.miss && ext > 0) { if (w.k2Seg(e, e.x, e.y, e.x + ca * L, e.y + sa * L, C.grab.w, C.grab.k)) { mv.caught = true; mv.cu = u; mv.ce = ext; p.ccT = Math.max(p.ccT || 0, C.grab.pull + 0.15); } else if (u > C.grab.out) mv.miss = true; }
      if (mv.caught) { const tx = e.x + ca * (e.r + 10), ty = e.y + sa * (e.r + 10) * GROUND_RY, k = Math.min(1, DT / Math.max(0.02, C.grab.pull - (u - mv.cu))); w.move(p, (tx - p.x) * k, (ty - p.y) * k);
        if (u - mv.cu >= C.grab.pull) { e.mv = null; e[`corpseK`].cd.hook = 0; w.k2Start(e, p, 'corpse', 'hook'); return true; } } } }, // 끌려오면 곧장 훅
  adds: { cd: 15, cd0: 4, when: (w, e) => w.k2Minions(e).length < C.adds.max ? 1.5 : 0,
    start(w, e, p, mv, ph) { const n = Math.min(C.adds.n[ph], C.adds.max - w.k2Minions(e).length), src = e;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + w.rng.range(0, 1), q = w.k2Spot(e.x + Math.cos(a) * 46, e.y + Math.sin(a) * 34, 6); if (!q) continue;
        w.emit({ t: 'cgGrave', x: q.x, y: q.y, dur: C.adds.wind + C.adds.rise });
        w.k2Later(e, C.adds.wind + C.adds.rise, () => { const m = w.k2Summon(src, 'ghoul', q.x, q.y, { atk: 0.35, hp: 0.035 }); m.cgZombie = true; w.emit({ t: 'cgRise', x: q.x, y: q.y }); }); }
      return C.adds.wind; }, dur: 0.6 },
  eat: { cd: 12, ph: 1, when: (w, e) => w.k2Minions(e).some((m) => Math.hypot(m.x - e.x, m.y - e.y) < C.eat.reach) && e.hp < e.maxHp * 0.9 ? 3 : 0,
    start(w, e, p, mv) { const m = w.k2Minions(e).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!m) return false;
      mv.mid = m.id; mv.hp0 = e.hp; mv.t = C.eat.wind + C.eat.drag + 0.5; mv.ang = k2ang(e, m); w.emit({ t: 'cgReach', id: e.id, mid: m.id, dur: C.eat.wind + C.eat.drag }); return C.eat.wind; },
    tick(w, e, p, mv, el) { const m = w.enemies.find((z) => z.id === mv.mid && !z.dead);
      if (mv.hp0 - e.hp > e.maxHp * C.eat.cut) { w.emit({ t: 'cgEatCut', x: e.x, y: e.y }); return false; } // 세게 맞으면 끊긴다
      if (!m) return mv.ate ? undefined : false; if (e.windT > 0 || mv.ate) return;
      const u = (el - C.eat.wind) / C.eat.drag, tx = e.x + e.dir * 10, ty = e.y; m.x += (tx - m.x) * Math.min(1, DT * 6); m.y += (ty - m.y) * Math.min(1, DT * 6); m.ccT = 0.3; m.flyT = 0.2;
      if (u >= 1) { mv.ate = true; m.dead = true; m.hp = 0; const h = e.maxHp * C.eat.heal; e.hp = Math.min(e.maxHp, e.hp + h);
        w.emit({ t: 'cgEat', x: m.x, y: m.y - 16, id: e.id }); w.emit({ t: 'text', x: e.x, y: e.y - 44, text: `+${Math.round(h)}`, color: '#7be38a' }); } } },
  maggot: { cd: 13, ph: 1, when: () => 1.2,
    start(w, e, p, mv, ph) { const src = e, n = ph >= 2 ? 2 : 1;
      for (let i = 0; i < n; i++) w.k2Later(e, C.maggot.wind + i * 0.5, () => { const a = w.rng.range(0, 6.28);
        w.k2Obj({ kind: 'cgMaggot', src, x: src.x + Math.cos(a) * 20, y: src.y + Math.sin(a) * 14, t: C.maggot.life, cd: 0, seed: (Math.random() * 99) | 0,
          tick(w, o) { const pl = w.player, a = k2ang(o, pl), sp = C.maggot.spd * (o.el < 0.5 ? o.el * 2 : 1); o.vx = Math.cos(a) * sp; o.vy = Math.sin(a) * sp; o.x += o.vx * DT; o.y += o.vy * DT;
            if (Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY) < C.maggot.r && (o.cd -= DT) <= 0) { o.cd = C.maggot.tick; w.k2Hit(src, (q) => q === pl, C.maggot.k, o.x, o.y, 'poison'); } } }); });
      w.emit({ t: 'cgHeave', id: e.id, dur: C.maggot.wind, belly: true }); return C.maggot.wind; } },
  stomp: { cd: 8, ph: 1, when: (w, e, p, d) => d < 100 ? 2 : 0,
    start(w, e, p, mv) { const src = e, x = e.x, y = e.y; mv.t = C.stomp.wind + C.stomp.gap * 2 + 0.3;
      C.stomp.rs.forEach((r, i) => { const at = C.stomp.wind + i * C.stomp.gap, r0 = i ? C.stomp.rs[i - 1] : 0;
        w.emit({ t: 'cgStompTele', x, y, r0, r, dur: at });
        w.k2Later(e, at, () => { w.k2Ring(src, x, y, r0, r, C.stomp.k); w.emit({ t: 'cgStomp', x, y, r0, r, i }); w.emit({ t: 'shake', v: 4 + i * 2 }); w.emit({ t: 'cgFoot', id: src.id }); }); });
      return C.stomp.wind; } },
  burst: { cd: 14, ph: 2, when: (w, e, p, d) => d < 140 ? 1.5 : 0.4,
    start(w, e, p, mv) { w.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: C.burst.r, dur: C.burst.wind }); w.emit({ t: 'cgSwell', id: e.id, dur: C.burst.wind }); e.blinkT = C.burst.wind; return C.burst.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true;
      w.k2Circle(e, e.x, e.y, C.burst.r, C.burst.k, 'bleed'); w.emit({ t: 'cgBurst', x: e.x, y: e.y - 18, r: C.burst.r }); w.emit({ t: 'shake', v: 10 }); w.emit({ t: 'hitstop', v: 0.07, id: e.id });
      const a0 = w.rng.range(0, 1); for (let i = 0; i < C.burst.n; i++) { const a = a0 + (i / C.burst.n) * 6.28; w.k2Shot(e, e.x, e.y - 16, a, C.burst.spd, { k: C.burst.sk, life: 0.95, status: 'bleed', rad: 5, hand: 'cgChunk', seed: i }); } } },
  roll: { cd: 9, ph: 1, when: (w, e, p, d) => d > 80 ? 2 : 0.3,
    start(w, e, p, mv) { w.mobPose?.(e, 'crouch', C.roll.wind); mv.t = C.roll.wind + C.roll.dur; w.emit({ t: 'cgCurl', id: e.id, dur: C.roll.wind }); return C.roll.wind; },
    tick(w, e, p, mv) { if (e.windT > 0) return; const want = k2ang(e, p), da = Math.atan2(Math.sin(want - mv.ang), Math.cos(want - mv.ang)); mv.ang += Math.max(-C.roll.turn * DT, Math.min(C.roll.turn * DT, da));
      const s = C.roll.spd * DT; e.rollA = (e.rollA || 0) + s / 12 * (Math.cos(mv.ang) >= 0 ? 1 : -1); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      if (Math.random() < 0.6) w.emit({ t: 'cgSmear', x: e.x, y: e.y + 2, ang: mv.ang });
      if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < C.roll.w + e.r * 0.5) { mv.hit = true; if (w.k2Hit(e, (q) => q === p, C.roll.k)) w.knockPlayer(e.x, e.y, C.roll.push, { t: 0.3 }); }
      if (!w.k2Move(e, e.x + Math.cos(mv.ang) * s, e.y + Math.sin(mv.ang) * s)) { w.emit({ t: 'cgWall', x: e.x + Math.cos(mv.ang) * e.r, y: e.y - 4, ang: mv.ang, small: true }); w.emit({ t: 'shake', v: 6 }); e.rollA = 0; e.mv = { k: 'dazed', own: 'corpse', t: C.roll.daze, el: 0 }; return true; }
      if (mv.t <= 0) e.rollA = 0; } },
};
const EXTRA = {
  dazed: { tick(w, e, p, mv) { if (Math.random() < 0.1) w.emit({ t: 'cgDaze', x: e.x, y: e.y - 40 }); } },
  down: { tick(w, e) { e.windT = 0; return true; } },
  rise: { tick(w, e, p, mv) { if (mv.t <= 0) { e.cgDown = false; return false; } } },
};

export const CORPSE_KIT = { gap: [0.45, 0.85], melee: { r: 62, t: 2, use: ['stomp', 'upper', 'burst'] }, skills: SK, extra: EXTRA, idle: (w, e) => e.cgDown };

export const CorpseMethods = {
  ...makeKit('corpse', CORPSE_KIT),
  // 처음 쓰러질 때: 진짜로 죽지 않고 쓰러진 채 · 가짜 문이 열린다 (killEnemy 앞)
  corpseDown(e) {
    const Cl = this.climb; if (e.cgRisen || !Cl) return false;
    e.hp = 1; e.cgDown = true; e.invulnT = 1e9; e.windT = 0; e.mv = { k: 'down', own: 'corpse', t: 1e9, el: 0 };
    for (const m of this.k2Minions(e)) { m.dead = true; this.emit({ t: 'death', x: m.x, y: m.y, color: m.def.pal.a, defId: m.defId, dir: m.dir }); }
    if (this.k2Objs) this.k2Objs = this.k2Objs.filter((o) => o.src !== e);
    this.emit({ t: 'cgDown', id: e.id, x: e.x, y: e.y }); this.emit({ t: 'shake', v: 8 });
    this.emit({ t: 'banner', text: `${e.def.name} 처치!`, sub: '', color: '#ffcf5a' }); // 진짜처럼
    const sp = Cl.doorSpots?.[1] || { x: e.x, y: e.y - 80 };
    this.objects.push({ kind: 'climbDoor', next: 'fight', cgFake: true, x: sp.x, y: sp.y, label: `${Cl.f + 1}층`, reach: 22, reusable: true, born: this.t });
    this.emit({ t: 'doorsOpen', x: sp.x, y: sp.y });
    return true;
  },
  // 가짜 문에서 G: 문이 썩어 가라앉고 골렘이 다시 일어난다 → 3단계
  corpseDoorRot(o) {
    this.objects = this.objects.filter((z) => z !== o);
    this.emit({ t: 'cgDoorRot', x: o.x, y: o.y }); this.emit({ t: 'shake', v: 5 });
    const e = this.enemies.find((z) => z.cgDown && !z.dead); if (!e) return;
    this.k2Later(e, 1.3, () => {
      e.cgRisen = true; e.invulnT = 1.4; e.hp = e.maxHp * 0.34; e.mv = { k: 'rise', own: 'corpse', t: 1.4, el: 0 }; e.windT = 0; e.mvCd = 1.6;
      this.emit({ t: 'cgRiseBoss', id: e.id, x: e.x, y: e.y }); this.emit({ t: 'shake', v: 9 });
      this.k2Later(e, 1.45, () => { e.cgDown = false; this.bossTransform(e, 2); });
    }, true);
  },
  // 진짜로 쓰러질 때: 문이 솟으며 나를 묶고 · 풀리자마자 머리가 들이받는다
  corpseLast(e) {
    if (!e.cgRisen) return; const p = this.player, x = e.x, y = e.y - 10, atk = e.atk;
    p.ccT = Math.max(p.ccT || 0, C.head.bind); p.bindT = C.head.bind;
    this.emit({ t: 'cgBind', x: p.x, y: p.y, dur: C.head.bind }); this.emit({ t: 'text', x: p.x, y: p.y - 24, text: '묶였다', color: '#c8a070' });
    this.k2Later(null, C.head.bind, () => { const tx = p.x, ty = p.y, a = Math.atan2(ty - y, tx - x), L = Math.min(260, Math.hypot(tx - x, ty - y) + 40);
      this.emit({ t: 'lineTele', x1: x, y1: y, x2: x + Math.cos(a) * L, y2: y + Math.sin(a) * L, dur: C.head.wind, color: '#ff3a3a', w: 22 });
      this.emit({ t: 'cgHeadWind', x, y, ang: a, dur: C.head.wind });
      this.k2Later(null, C.head.wind, () => { this.k2Seg(null, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, 22, C.head.k, null, { atk }); this.emit({ t: 'cgHead', x, y, ang: a, len: L }); this.emit({ t: 'shake', v: 8 }); }, true);
    }, true);
  },
};

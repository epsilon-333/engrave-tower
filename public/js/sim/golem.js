// 이끼 골렘 (10층 주인 mossLord): 거리와 상황에 맞춰 기술을 고르고, 가끔 연계한다 (data/monsters.js mossLord.ownKit = 'golem')
//   가까이: 때리기 · 돌뿌리기 · 발구르기 / 가운데: 점프 · 돌뿌리기 / 멀리: 돌던지기 · 돌떨구기 · 돌진 · 점프
//   자가수복: 체력이 줄었을 때 내가 멀거나 기절해 있으면 — 5초 동안 회복, 그동안 체력 5%만큼 맞으면 끊기고 빈틈
//   연계 (가끔 · 연계 기술은 피해 ×1.3): 돌진에 벽까지 밀려 기절 → 50% 자가수복 / 점프 착지 → 돌뿌리기 / 발구르기에 기절 → 때리기 / 돌던지기 → 돌떨구기
//   단계 (2026-12-11 사용자): 2단계부터 돌뿌리기 사이사이에 조금 큰 돌 · 돌던지기는 내 둘레에 셋 더
//   3단계: 돌떨구기 크기 1.5배 · 기다란 돌을 돌려 던진다(돌판 slab) · 점프 착지에 사방으로 돌 파편
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, GROUND_RY } from './world.js';

export const GOLEM = {
  dmgK: 1.75,
  near: 62, far: 150, gap: [0.75, 1.3], comboMul: 1.3, comboCd: 8,
  punch: { r: 56, arc: 1.25, k: 1.5, wind: 0.42, after: 0.2 },          // 때리기: 앞 반원 · 공격력 150% (준비 0.42초) · 맞든 빗나가든 주먹이 땅에 박힌다 (sim/flow.js)
  throw: { wind: 0.65, fly: 0.75, r: 30, k: 1.3, cd: 5, side: 3, side3: 6, fast3: 0.7, sideR: 58, sideK: 0.8, sideGap: 0.12 }, // 3단계: 옆 작은 돌 여섯 · 더 빠르게 (2026-12-13 사용자) // 돌던지기: 내 자리에 큰 돌 (포물선) · 2단계부터 내 둘레에 셋 더
  meteor: { n: 5, wind: 0.6, fall: 0.75, gap: 0.18, r: 36, k: 1.1, cd: 9, big3: 1.5, fast3: 0.7 }, // 3단계는 더 빠르게 // 돌떨구기: 하늘에서 돌 다섯 (첫 돌은 내 자리) · 3단계 크기 1.5배
  charge: { wind: 0.5, run: 0.75, k: 1.4, cd: 9, stun: 1.2, push: 320 },  // 돌진: 맞으면 벽까지 밀려나고 벽에 부딪히면 1.2초 기절 · 골렘이 벽을 들이받으면 천장에서 돌이 쏟아지고 한참 못 일어난다 (crash)
  crash: { n: [3, 4, 6], fall: 0.8, gap: 0.12, r: 30, k: 1.0, spread: 74 },
  jump: { t: 0.9, r: 55, k: 1.5, push: 55, cd: 8 },                      // 점프: 내 자리로 · 착지 땅울림(둘레 55) · 밀려남
  scatter: { n: 12, nCombo: 20, speed: 170, k: 0.6, wind: 0.6, cd: 12, bigK: 1.0, bigSpeed: 140 },  // 돌뿌리기: 사방으로 작은 돌 · 2단계부터 사이사이 조금 큰 돌
  slab: { wind: 0.5, speed: 270, life: 1.45, len: 40, rad: 16, wid: 11, k: 1.5, cd: 7 } /* 2026-12-13 사용자: 더 크게 · 더 빨리 (예전 26 · 11 · 175) */,  // 3단계 돌판: 기다란 돌이 빙글빙글 돌며 날아간다
  shards: { n: 10, speed: 150, k: 0.5 },                                        // 3단계 점프 착지: 사방으로 돌 파편
  stomp: { wind: 0.5, r: 84, k: 1.0, stun: 0.5, cd: 9 },                // 발구르기: 둘레 70 · 맞으면 0.5초 기절
  // 근접 대비 (2026-12-13 사용자): 내가 60 안에 3초 넘게 붙어 있으면 이것부터
  melee: { r: 60, t: 2 },
  butt: { wind: 0.35, run: 0.18, dist: 38, k: 1.2, push: 70, cd: 3.5 },       // 박치기: 짧게 들이받는다 · 쿨타임은 다른 기술보다 짧다
  shell: { t: 2.2, heal: 0.07, takeK: 0.5, burst: 0.03, n: 14, speed: 210, k: 0.7, cd: 12 }, // 돌껍질: 몸을 굳힌다 · 그동안 3% 맞거나 끝나면 사방으로 돌 파편
  repair: { t: 5, heal: 0.15, cut: 0.05, cd: 25, below: 0.75, chance: 0.5 }, // 자가수복: 5초 동안 15% · 5% 맞으면 끊김
};
const G = GOLEM;

export const GolemMethods = {
  golemTimers(e) {
    if (!e.gk) e.atk *= G.dmgK; // 10층 주인 피해 ×1.75 (2026-12-13 사용자)
    const K = (e.gk ||= { cd: { throw: 1, meteor: 4, charge: 2, jump: 2, scatter: 2, stomp: 3, repair: 8, slab: 1, butt: 1, shell: 5 }, comboCd: 0, closeT: 0, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    K.comboCd -= DT;
    // 걷다가 끼였나 (벽 모서리): 1.2초 넘으면 점프로 넘어온다
    if (!e.mv && !(e.windT > 0) && e.speedMul > 0.3 && Math.hypot(e.x - (K.lx ?? e.x + 1), e.y - (K.ly ?? e.y)) < 0.25 && Math.hypot(this.player.x - e.x, this.player.y - e.y) > G.near) K.stuckT = (K.stuckT || 0) + DT;
    else K.stuckT = Math.max(0, (K.stuckT || 0) - DT * 2);
    K.lx = e.x; K.ly = e.y;
    if (!e.mv) { e.jumpH = 0; e.takeK = 0; } // 기술이 끊겼을 때 (얼음 · 기절) 몸을 바로 세운다
    this.golemAfter(e);
    return K;
  },
  golemGap(e) { const [a, b] = G.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); },
  golemPick(e, p, dist) {
    const K = e.gk;
    K.meleeT = dist < G.melee.r ? K.meleeT + DT * 2 : 0;
    if (e.windT > 0) return false;
    if (K.meleeT > G.melee.t && !K.next && (K.cd.butt <= 0 || K.cd.shell <= 0)) { K.meleeT = 0; return this.golemStart(e, p, K.cd.butt <= 0 && (K.cd.shell > 0 || this.rng.chance(0.6)) ? 'butt' : 'shell'); } // 붙어서 치기만 하면 박치기 · 돌껍질
    if (K.next) { const nx = K.next; K.next = null; return this.golemStart(e, p, nx, true); } // 연계: 앞 기술이 끝나자마자 이어서
    if ((e.mvCd ??= 1.2) > 0) { e.mvCd -= DT; return false; }
    if (K.stuckT > 1.2) { K.stuckT = 0; return this.golemStart(e, p, 'jump'); }
    if (dist > 320) return false;
    const can = (k) => K.cd[k] <= 0 && (k !== 'slab' || (e.bphase || 0) >= 2); // 돌판은 3단계
    // 자가수복: 체력이 줄었고 내가 멀거나 기절해 있을 때 (가끔)
    if (can('repair') && e.hp < e.maxHp * G.repair.below && (dist > 140 || this.player.ccT > 0) && this.rng.chance(G.repair.chance)) return this.golemStart(e, p, 'repair');
    const aim = Math.atan2(p.y - e.y, p.x - e.x), pool = [];
    if (dist < G.near) { pool.push('punch', 'punch', 'punch'); if (can('butt')) pool.push('butt'); if (can('scatter')) pool.push('scatter'); if (can('stomp')) pool.push('stomp'); }
    else if (dist < G.far) { if (can('jump')) pool.push('jump'); if (can('scatter')) pool.push('scatter'); if (can('throw')) pool.push('throw', 'throw'); }
    else {
      if (can('throw')) pool.push('throw', 'throw'); if (can('jump')) pool.push('jump', 'jump');
      if (can('charge') && this.bodyRay(e, aim, Math.min(dist, 260)) >= Math.min(dist, 260) - 6) pool.push('charge', 'charge'); // 나까지 몸이 막히지 않을 때만
    }
    if (can('slab') && dist >= G.near && this.rayLen(e.x, e.y, aim, dist) >= dist - 8) pool.push('slab', 'slab'); // 3단계: 나까지 트였으면 돌판
    if (!pool.length) return false; // 걸어서 다가온다
    return this.golemStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  // 연계를 걸지: 연계 쿨타임이 끝났고 확률을 넘으면 next에 넣는다
  golemCombo(e, k, chance) {
    const K = e.gk; if (K.comboCd > 0 || !this.rng.chance(chance)) return false;
    K.comboCd = G.comboCd; K.next = k; e.mvCd = 0; return true;
  },
  golemStart(e, p, k, combo = false) {
    const K = e.gk, aim = Math.atan2(p.y - e.y, p.x - e.x), mul = combo ? G.comboMul : 1;
    this.golemGap(e); if (p.x !== e.x) e.dir = p.x > e.x ? 1 : -1; // 기술은 언제나 내 쪽을 보고 시작한다
    switch (k) {
      case 'punch':
        e.mv = { k, own: 'golem', t: G.punch.wind + G.punch.after, ang: aim, mul }; e.windT = G.punch.wind; e.windMax = G.punch.wind; this.emit({ t: 'windup', id: e.id }); return true;
      case 'throw': { K.cd.throw = G.throw.cd;
        const tw = G.throw.wind * ((e.bphase || 0) >= 2 ? G.throw.fast3 : 1);
        e.mv = { k, own: 'golem', t: tw + 0.25, mul }; e.windT = tw; e.windMax = tw; return true; }
      case 'meteor': K.cd.meteor = G.meteor.cd;
        { const mw = G.meteor.wind * ((e.bphase || 0) >= 2 ? G.meteor.fast3 : 1); e.mv = { k, own: 'golem', t: mw + 0.35, mul, n: combo ? 3 : G.meteor.n }; e.windT = mw; e.windMax = mw; } return true;
      case 'charge': { K.cd.charge = G.charge.cd;
        const run = Math.max(40, this.bodyRay(e, aim, 260));
        e.mv = { k, own: 'golem', t: G.charge.wind + G.charge.run, run: G.charge.run, ang: aim, dist: run, mul }; e.windT = G.charge.wind; e.windMax = G.charge.wind; this.mobPose(e, 'crouch', G.charge.wind);
        this.emit({ t: 'lineTele', x1: e.x, y1: e.y, x2: e.x + Math.cos(aim) * (run + e.r), y2: e.y + Math.sin(aim) * (run + e.r), dur: G.charge.wind, color: '#ff3a3a', w: e.r * 2 }); return true; }
      case 'jump': { K.cd.jump = G.jump.cd;
        const q = this.chiefLanding(e);
        e.mv = { k, own: 'golem', t: G.jump.t, max: G.jump.t, x0: e.x, y0: e.y, tx: q.x, ty: q.y, mul };
        this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: G.jump.r, dur: G.jump.t }); return true; }
      case 'scatter': K.cd.scatter = G.scatter.cd;
        e.mv = { k, own: 'golem', t: G.scatter.wind + 0.3, mul, n: combo ? G.scatter.nCombo : G.scatter.n }; e.windT = G.scatter.wind; e.windMax = G.scatter.wind; return true;
      case 'stomp': K.cd.stomp = G.stomp.cd;
        e.mv = { k, own: 'golem', t: G.stomp.wind + 0.35, mul }; e.windT = G.stomp.wind; e.windMax = G.stomp.wind; this.mobPose(e, 'rear', G.stomp.wind + 0.1);
        this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: G.stomp.r, dur: G.stomp.wind }); return true;
      case 'slab': K.cd.slab = G.slab.cd;
        const sa = this.bossLeadAng(e, G.slab.speed);
        e.mv = { k, own: 'golem', t: G.slab.wind + 0.25, ang: sa, mul }; e.windT = G.slab.wind; e.windMax = G.slab.wind;
        { const L = this.rayLen(e.x, e.y - 6, sa, G.slab.speed * G.slab.life); this.emit({ t: 'lineTele', x1: e.x, y1: e.y - 6, x2: e.x + Math.cos(sa) * L, y2: e.y - 6 + Math.sin(sa) * L, dur: G.slab.wind, color: '#ff3a3a', w: G.slab.rad * 2 }); } return true; // 예고선 = 돌판이 실제로 날아가는 길 (벽까지)
      case 'butt': K.cd.butt = G.butt.cd; // 박치기: 고개를 숙였다가 짧게 들이받는다
        e.mv = { k, own: 'golem', t: G.butt.wind + G.butt.run + 0.15, ang: aim, mul }; e.windT = G.butt.wind; e.windMax = G.butt.wind; this.mobPose(e, 'crouch', G.butt.wind);
        this.emit({ t: 'lineTele', x1: e.x, y1: e.y, x2: e.x + Math.cos(aim) * (G.butt.dist + e.r), y2: e.y + Math.sin(aim) * (G.butt.dist + e.r), dur: G.butt.wind, color: '#ff3a3a', w: e.r * 2 }); return true;
      case 'shell': K.cd.shell = G.shell.cd; // 돌껍질: 맞을수록 터질 힘이 모인다
        e.mv = { k, own: 'golem', t: G.shell.t, taken: 0 }; e.takeK = G.shell.takeK; this.emit({ t: 'golemShell', id: e.id, dur: G.shell.t }); return true;
      case 'repair': K.cd.repair = G.repair.cd;
        e.mv = { k, own: 'golem', t: G.repair.t, taken: 0, fx: 0, h0: e.hp }; this.emit({ t: 'golemRepairStart', id: e.id }); return true;
    }
    return false;
  },
  golemTick(e, p, mv) {
    const def = e.def, K = e.gk;
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const hitAll = (test, hit) => { const prev = this.coTgt; for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; hit(q); } this.coTgt = prev; };
    const dmg = (k) => e.atk * k * (mv.mul || 1);
    switch (mv.k) {
      case 'punch': {
        if (!mv.done && Math.hypot(p.x - e.x, p.y - e.y) > 40) this.k2Move(e, e.x + Math.cos(mv.ang) * 80 * DT, e.y + Math.sin(mv.ang) * 80 * DT); // 한 발 파고들며 때린다
        if (!mv.done && mv.t <= G.punch.after) {
          mv.done = true; const fx = e.x + Math.cos(mv.ang) * 26, fy = e.y + Math.sin(mv.ang) * 18;
          hitAll((q) => { const dx = q.x - e.x, dy = q.y - e.y; let da = Math.atan2(dy, dx) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.hypot(dx, dy) < G.punch.r + (q.r || 5) && Math.abs(da) < G.punch.arc; },
            () => this.hurtPlayer(dmg(G.punch.k), def.type, e, { fromX: e.x, fromY: e.y }));
          this.emit({ t: 'golemPunch', x: fx, y: fy, ang: mv.ang }); this.emit({ t: 'shake', v: 4 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'throw': {
        if (!mv.done && mv.t <= 0.25) { // 머리 위로 든 돌을 내 자리로
          const f3 = (e.bphase || 0) >= 2 ? G.throw.fast3 : 1, fly = G.throw.fly * f3, L0 = this.bossLead(e, fly, 1); // 갈 자리 그대로 (2026-12-13 사용자: 너무 못 맞춘다)
          mv.done = true; const q = this.floorNear(L0.x, L0.y, 6) || { x: p.x, y: p.y }, m = mv.mul || 1;
          this.emit({ t: 'golemThrow', id: e.id, x1: e.x + (e.dir || 1) * 6, y1: e.y - 30, x2: q.x, y2: q.y, dur: fly }); this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: G.throw.r, dur: fly });
          this.delayed.push({ t: fly, run: () => { if (e.dead) return; this.enemyArea(e, q.x, q.y, G.throw.r, e.atk * G.throw.k * m, def.type, null); this.emit({ t: 'golemRockLand', x: q.x, y: q.y, r: G.throw.r }); this.emit({ t: 'shake', v: 3 }); } });
          if ((e.bphase || 0) >= 1) { const T = G.throw, a0 = this.rng.range(0, Math.PI * 2); // 2단계부터: 바위가 깨지며 조각이 내 둘레 셋으로 튄다 (3단계 여섯 · 차례로)
            const ns = (e.bphase || 0) >= 2 ? T.side3 : T.side;
            for (let j = 0; j < ns; j++) { const a = a0 + (j / ns) * Math.PI * 2, s2 = this.floorNear(q.x + Math.cos(a) * T.sideR, q.y + Math.sin(a) * T.sideR * 0.75, 6); if (!s2) continue;
              const f2 = fly + (0.26 + j * T.sideGap * 0.7) * f3, r2 = T.r * 0.75;
              this.emit({ t: 'golemThrow', x1: q.x, y1: q.y, x2: s2.x, y2: s2.y, dur: f2 - fly, dl: fly, small: true }); this.emit({ t: 'telegraphCircle', x: s2.x, y: s2.y, r: r2, dur: f2 });
              this.delayed.push({ t: f2, run: () => { if (e.dead) return; this.enemyArea(e, s2.x, s2.y, r2, e.atk * T.sideK * m, def.type, null); this.emit({ t: 'golemRockLand', x: s2.x, y: s2.y, r: r2 }); } }); } }
          if (!mv.mul || mv.mul === 1) this.golemCombo(e, 'meteor', 0.25); // 돌던지기 → 돌떨구기
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'meteor': {
        if (!mv.done && mv.t <= 0.35) {
          mv.done = true; const m = mv.mul || 1, M = G.meteor, ph3 = (e.bphase || 0) >= 2, Mr = M.r * (ph3 ? M.big3 : 1), fall = M.fall * (ph3 ? M.fast3 : 1), gap = M.gap * (ph3 ? M.fast3 : 1); // 3단계: 1.5배 · 더 빠르게
          for (let i = 0; i < mv.n; i++) {
            const L = this.bossLead(e, fall + i * gap, 0.4), tq = i === 0 ? L : mv.n <= 3 ? { x: p.x, y: p.y } : this.floorNear(L.x + this.rng.range(-38, 38), L.y + this.rng.range(-30, 30), 6); // 2026-12-14 사용자: 앞지르기는 조금만(0.4) · 지금 자리에 가깝게 · 나머지 돌도 갈 길 둘레에
            if (!tq) continue; const q = { x: tq.x, y: tq.y }, dl = i * gap;
            this.delayed.push({ t: dl, run: () => { if (e.dead) return; if (mv.n <= 3) { const L2 = this.bossLead(e, fall, 0.4); q.x = L2.x; q.y = L2.y; } // 연계: 셋 모두 그때 내가 갈 자리
              this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: Mr, dur: fall }); this.emit({ t: 'golemMeteor', x: q.x, y: q.y, r: Mr, dur: fall });
              this.delayed.push({ t: fall, run: () => { if (e.dead) return; this.enemyArea(e, q.x, q.y, Mr, e.atk * M.k * m, def.type, null); this.emit({ t: 'golemMeteorHit', x: q.x, y: q.y, r: Mr }); this.emit({ t: 'shake', v: 4 }); } }); } });
          }
          this.emit({ t: 'golemRoar', id: e.id, x: e.x, y: e.y });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'charge': {
        if (mv.t > mv.run) return true; // 예고
        e.windT = 0;
        const u = 1 - mv.t / mv.run, ease = Math.max(0.25, Math.min(1, u / 0.2, (1 - u) / 0.25));
        const sp = (mv.dist / (mv.run * 0.775)) * ease * DT, nx = e.x + Math.cos(mv.ang) * sp, ny = e.y + Math.sin(mv.ang) * sp;
        if (this.blocked(nx, ny, e.r)) { mv.t = 0; if (!mv.hit) { mv.crash = true; this.golemCrash(e, mv); } this.emit({ t: 'collide', x: e.x + Math.cos(mv.ang) * e.r, y: e.y + Math.sin(mv.ang) * e.r, wall: true }); }
        else { e.x = nx; e.y = ny; e.moving = true; if ((mv.dt = (mv.dt || 0) - DT) <= 0) { mv.dt = 0.05; this.emit({ t: 'golemDust', x: e.x - Math.cos(mv.ang) * e.r, y: e.y, ang: mv.ang }); } }
        if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + (p.r || 5)) { // 예고선 굵기(몸 지름) 그대로 · 들이받았다: 벽까지 밀려나고 벽에 부딪히면 기절
          mv.hit = true; this.hurtPlayer(dmg(G.charge.k), def.type, e, { fromX: e.x, fromY: e.y });
          if (this.hurtLanded) { const L = this.rayLen(p.x, p.y, mv.ang, G.charge.push); this.knockPlayer(e.x, e.y, Math.min(G.charge.push, L + 14), { ang: mv.ang, wallStun: L < G.charge.push ? G.charge.stun : 0 }); mv.pushed = true; }
          this.emit({ t: 'golemImpact', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 6 }); this.emit({ t: 'shake', v: 5 });
        }
        if (mv.t > 0) return true;
        e.mv = null;
        if (mv.pushed) { mv.wait = true; e.gk.chargeCheck = 0.45; } // 밀려난 뒤 벽에 부딪혔는지 잠깐 뒤에 본다
        return true;
      }
      case 'jump': {
        const k = 1 - Math.max(0, mv.t) / mv.max, a = Math.max(0, (k - 0.25) / 0.75), ea = a * a * (3 - 2 * a);
        if (k >= 0.25) { e.x = mv.x0 + (mv.tx - mv.x0) * ea; e.y = mv.y0 + (mv.ty - mv.y0) * ea; e.moving = true; }
        e.jumpH = k < 0.25 ? 0 : Math.sin(a * Math.PI) * 46;
        if (mv.t > 0) return true;
        e.jumpH = 0; e.x = mv.tx; e.y = mv.ty;
        hitAll((q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < G.jump.r + (q.r || 5), (q) => { this.hurtPlayer(dmg(G.jump.k), def.type, e, { fromX: e.x, fromY: e.y }); if (q === this.player && this.hurtLanded) this.knockPlayer(e.x, e.y, G.jump.push); });
        this.emit({ t: 'golemLand', x: e.x, y: e.y, r: G.jump.r }); this.emit({ t: 'shake', v: 7 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id });
        if ((e.bphase || 0) >= 2) { const S2 = G.shards, off = this.rng.range(0, Math.PI); // 3단계: 착지하면 사방으로 돌 파편
          for (let i = 0; i < S2.n; i++) { const a = off + (i / S2.n) * Math.PI * 2, sp = S2.speed * (i % 2 ? 0.8 : 1);
            this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(a) * 14, y: e.y + Math.sin(a) * 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.1, dmg: dmg(S2.k), type: def.type, skind: 'pebble', hitFx: 'pebbleHit', spin: this.rng.range(0, 6), color: '#a89880', shard: true }); } }
        e.mv = null;
        if (!mv.mul || mv.mul === 1) this.golemCombo(e, 'scatter', 0.35); // 점프 → 돌뿌리기
        return true;
      }
      case 'scatter': {
        if (!mv.done && mv.t <= 0.3) {
          mv.done = true; const n = mv.n, off = this.rng.range(0, Math.PI * 2);
          for (let i = 0; i < n; i++) { const a = off + (i / n) * Math.PI * 2, sp = G.scatter.speed * (n > G.scatter.n && i % 2 ? 0.7 : 1);
            this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(a) * 10, y: e.y + Math.sin(a) * 8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.3, dmg: dmg(G.scatter.k), type: def.type, skind: 'pebble', hitFx: 'pebbleHit', spin: this.rng.range(0, 6), color: '#a89880' });
            if ((e.bphase || 0) >= 1) { const b = a + Math.PI / n, bs = G.scatter.bigSpeed; // 2단계부터: 사이사이 조금 큰 돌 (조금 느리게)
              this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(b) * 10, y: e.y + Math.sin(b) * 8, vx: Math.cos(b) * bs, vy: Math.sin(b) * bs, life: 1.5, dmg: dmg(G.scatter.bigK), type: def.type, skind: 'pebble', big: true, rad: 6, hitFx: 'pebbleHit', spin: this.rng.range(0, 6), color: '#a89880' }); } }
          this.emit({ t: 'golemSlam', x: e.x, y: e.y, r: 40 }); this.emit({ t: 'shake', v: 5 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'stomp': {
        if (!mv.done && e.windT <= 0) { // 발을 굴렀다: 둘레를 치고 맞으면 0.5초 기절
          mv.done = true;
          hitAll((q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < G.stomp.r + (q.r || 5), (q) => { this.hurtPlayer(dmg(G.stomp.k), def.type, e, { fromX: e.x, fromY: e.y }); if (q === this.player && this.hurtLanded) { this.ccPlayer({ stun: G.stomp.stun }); mv.stunned = true; } });
          this.emit({ t: 'golemLand', x: e.x, y: e.y, r: G.stomp.r }); this.emit({ t: 'shake', v: 6 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id });
        }
        if (mv.t > 0) return true;
        e.mv = null;
        if (mv.stunned && (!mv.mul || mv.mul === 1)) this.golemCombo(e, 'punch', 0.6); // 발구르기에 기절 → 때리기
        return true;
      }
      case 'slab': { // 3단계: 기다란 돌을 빙글빙글 돌려 던진다 (벽에 막힌다)
        if (!mv.done && e.windT <= 0) { mv.done = true; const S2 = G.slab, a = mv.ang;
          this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(a) * 16, y: e.y - 6 + Math.sin(a) * 10, vx: Math.cos(a) * S2.speed, vy: Math.sin(a) * S2.speed, life: S2.life, dmg: dmg(S2.k), type: def.type, skind: 'stoneSlab', len: S2.len, wid: S2.wid, rad: S2.rad, hitFx: 'pebbleHit', spin: this.rng.range(0, 6), color: '#a89880' });
          this.emit({ t: 'golemSlab', x: e.x, y: e.y - 20, ang: a }); this.emit({ t: 'shake', v: 3 }); }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'butt': {
        const B = G.butt;
        if (mv.t > B.run + 0.15) return true; // 예고
        e.windT = 0;
        if (mv.t > 0.15) { const sp = B.dist / B.run * DT, nx = e.x + Math.cos(mv.ang) * sp, ny = e.y + Math.sin(mv.ang) * sp; if (!this.blocked(nx, ny, e.r)) { e.x = nx; e.y = ny; e.moving = true; } }
        if (!mv.hit) hitAll((q) => Math.hypot(q.x - e.x, q.y - e.y) < e.r + (q.r || 5), (q) => { mv.hit = true; this.hurtPlayer(dmg(B.k), def.type, e, { fromX: e.x, fromY: e.y }); if (q === this.player && this.hurtLanded) this.knockPlayer(e.x, e.y, B.push, { ang: mv.ang }); this.emit({ t: 'golemImpact', x: (e.x + q.x) / 2, y: (e.y + q.y) / 2 - 6 }); this.emit({ t: 'shake', v: 4 }); });
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'shell': {
        const S = G.shell;
        if (e.hp < e.maxHp) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * S.heal / S.t * DT); if ((mv.fx = (mv.fx ?? 0) - DT) <= 0) { mv.fx = 0.25; this.emit({ t: 'golemRepair', id: e.id, x: e.x, y: e.y }); } } // 굳은 동안 자가수복도 함께 (2026-12-14 사용자)
        if (mv.taken < e.maxHp * S.burst && mv.t > 0) return true;
        e.takeK = 0; const off = this.rng.range(0, Math.PI * 2), n = mv.taken >= e.maxHp * S.burst ? S.n + 6 : S.n; // 많이 맞았으면 더 많이
        for (let i = 0; i < n; i++) { const a = off + (i / n) * Math.PI * 2, sp = S.speed * (i % 2 ? 0.8 : 1);
          this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(a) * 12, y: e.y + Math.sin(a) * 9, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.0, dmg: e.atk * S.k, type: def.type, skind: 'pebble', hitFx: 'pebbleHit', spin: this.rng.range(0, 6), color: '#a89880', shard: true }); }
        this.emit({ t: 'golemSlam', x: e.x, y: e.y, r: 44 }); this.emit({ t: 'shake', v: 5 });
        e.mv = null; return true;
      }
      case 'repair': {
        const R = G.repair;
        if (mv.taken >= e.maxHp * R.cut) { this.emit({ t: 'golemRepairBreak', x: e.x, y: e.y }); this.exposeBoss(e, 2.5, 1.5, '수복이 끊겼다'); return false; }
        const h0 = e.hp; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * R.heal / R.t * DT);
        if ((mv.fx -= DT) <= 0) { mv.fx = 0.25; this.emit({ t: 'golemRepair', id: e.id, x: e.x, y: e.y }); }
        mv.healed = (mv.healed || 0) + e.hp - h0;
        if (mv.t > 0) return true;
        this.emit({ t: 'bossHeal', id: e.id, x: e.x, y: e.y, from: mv.h0 / e.maxHp, to: e.hp / e.maxHp, big: true });
        e.mv = null; return false;
      }
    }
    e.mv = null; return false;
  },
  // 벽을 들이받았다: 천장이 울려 내 둘레와 골렘 둘레로 돌이 쏟아진다
  golemCrash(e, mv) {
    const C = G.crash, ph = Math.min(2, e.bphase || 0), p = this.player; this.emit({ t: 'shake', v: 9 }); this.emit({ t: 'golemRoar', id: e.id, x: e.x, y: e.y });
    for (let i = 0; i < C.n[ph]; i++) this.delayed.push({ t: 0.12 + i * C.gap, run: () => { if (e.dead) return; const c = i % 3 === 2 ? e : p, a = this.rng.range(0, 6.28), d = i === 0 ? 0 : this.rng.range(26, C.spread), q = this.floorNear(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.7, 6); if (!q) return;
      this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: C.r, dur: C.fall }); this.emit({ t: 'golemMeteor', x: q.x, y: q.y, r: C.r, dur: C.fall });
      this.delayed.push({ t: C.fall, run: () => { if (e.dead) return; this.enemyArea(e, q.x, q.y, C.r, e.atk * C.k, e.def.type, null); this.emit({ t: 'golemMeteorHit', x: q.x, y: q.y, r: C.r }); this.emit({ t: 'shake', v: 3 }); } }); } });
  },
  // 돌진에 밀려난 뒤: 벽에 부딪혀 기절했으면 50% 자가수복 연계
  golemAfter(e) {
    const K = e.gk; if (!(K?.chargeCheck > 0)) return;
    if ((K.chargeCheck -= DT) > 0) return;
    K.chargeCheck = 0;
    if (this.player.ccT > 0 && e.hp < e.maxHp) this.golemCombo(e, 'repair', 0.5);
  },
};

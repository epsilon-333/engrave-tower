// 가면 족장 (5층 수호자): 시간마다가 아니라 상황에 맞춰 기술을 고른다 (data/monsters.js climbChief.ownKit)
//   평타: 보라 불덩이 (멀리서 빠르게 · def.proj) — 몽둥이 평타 · 몸통 박치기는 하지 않는다
//   가까우면: 지팡이 휘두르기 · 포효(밀쳐내고 0.5초 경직) / 멀면: 족장의 세 번 뛰기 · 돌진 · 저주
//   일정 간격마다 고블린 다섯(3단계 열) 소환 → 5초 뒤에도 남은 고블린은 「제물 선택」: 2초 뒤 제물이 되어 죽고, 남은 수만큼 큰 폭발 (3단계는 제물 하나마다 더 넓게)
//   뛰기: 높이 솟았다가 빠르게 내리꽂는다 (chiefArc) · 1단계는 한 번 · 2단계부터 세 번 (2026-12-11 사용자)
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, GROUND_RY } from './world.js';
import { gaitDir, STEPPER } from './gait.js';

export const CHIEF = {
  near: 75, far: 130, gap: [0.8, 1.35],                    // 가까움 · 멂의 경계 · 기술 사이 쉬는 시간
  swing: { r: 54, arc: 1.4, k: 1.3, wind: 0.45 },           // 앞 반원(반각 1.4) · 공격력 130%
  roar: { r: 85, k: 0.6, push: 60, stun: 1.2, wind: 0.6, cd: 9 },
  jumps: { cd: 11 }, charge: { cd: 8 },
  curse: { r: 44, wind: 0.6, t: 6, k: 0.5, cd: 13 },       // 저주 = 받는 피해 +30% (p.markT · 보스 저주의 표식과 같은 규칙)
  summon: { n: 5, n3: 10, first: 7, every: 22, wind: 0.9, ring: 64 },        // 고블린 다섯 · 3단계 열 (사용자 확정 예외)
  sac: { after: 5, mark: 0.6, fly: 0.4, charge: 1.0, k: 0.9, r0: 70, rPer: 18, rPer3: 24, rMax: 280, empty: 2.5, heal: 0.02 }, // 제물 하나마다 족장 체력 2% 회복 // 「제물 선택」 2초 뒤 폭발 · 제물 하나마다 공격력 90% · 둘레 +18 (3단계 +24)
  jump: { h: 72, top: 0.6 },
  rest: { jumps: [0.7, 1.0, 1.0], wall: 1.7 }, // 큰 공격 뒤 빈틈: 마지막 착지 뒤 지팡이에 기대 숨을 고른다 · 돌진하다 벽에 박으면 비틀 (2026-12-24)
  hunt: { stake: 1.15, ambush: 1.5, curse: 0.25 }, // 사냥 연계 (이 보스만의 박자): 말뚝에 가두고 뛰어든다 · 매복이 쏘는 사이 돌진 · 저주에 걸리면 곧장 덮친다
  // 근접 대비 (2026-12-13 사용자): 내가 60 안에 3초 넘게 붙어 있으면 이것부터
  melee: { r: 60, t: 2 },
  ring: { cd: 10, wind: 0.6, sweep: 1.1, burn: 3, r1: 76, r2: 92, hit: 8, k: 0.7, flare: 0.9, burnK: 0.15, every: 0.5 }, // 불길 시계바늘 (2026-12-14 사용자): 내 자리를 가운데로 불막대가 시계처럼 한 바퀴 → 원 전체가 확 타오르고 3초 불장판(화상)
  move: { lo: 95, early: 30, panic: 55, backK: 1.35, room: 70, backAng: [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4], hi: 150, side: [1, 2.2], dodgeSee: 120, dodgeT: 0.45, dodgeCd: 1.6, dodgeK: 2.2 },
  back: { cd: 8, dist: 120, n: 3, spread: 0.28 },            // 뒤로 뛰어 물러나며 불덩이 셋                                 // 뛰기: 72까지 솟고(60%) 남은 40%에 내리꽂는다
};

const PRESS = { turtle: 1.5, horn: 1.4 };
export const ChiefMethods = {
  chiefTimers(e) {
    const K = (e.ck ||= { cd: { roar: 3, jumps: 1, charge: 0.5, curse: 2, ring: 4, back: 2 }, sumT: CHIEF.summon.first, sacT: null, closeT: 0, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    K.sumT -= DT; if (K.sacT != null) K.sacT -= DT;
    if (K.fire) { // 불길 시계바늘이 남긴 불장판: 안에 있으면 0.5초마다 화상
      const F = K.fire, R = CHIEF.ring; F.t -= DT;
      for (const [q, t] of F.hits) F.hits.set(q, t - DT);
      for (const q of this.coTargets()) if (!(F.hits.get(q) > 0) && Math.hypot(q.x - F.cx, (q.y - F.cy) / 0.75) < F.r + (q.r || 5) * 0.5) { this.coTgt = q === this.player ? null : q; this.hurtPlayer(e.atk * R.burnK, 'mag', e, { fromX: F.cx, fromY: F.cy, status: 'burn' }); this.coTgt = null; F.hits.set(q, R.every); }
      if (F.t <= 0) K.fire = null;
    }
    // 걷다가 끼였나: 기술 중이 아닌데 0.02초에 0.3px도 못 움직이면 쌓인다 (벽 모서리 · 울타리에 걸림)
    if (!e.mv && !(e.windT > 0) && e.speedMul > 0.3 && Math.hypot(e.x - (K.lx ?? e.x + 1), e.y - (K.ly ?? e.y)) < 0.3 && Math.hypot(this.player.x - e.x, this.player.y - e.y) > CHIEF.near) K.stuckT = (K.stuckT || 0) + DT;
    else K.stuckT = Math.max(0, (K.stuckT || 0) - DT * 2);
    K.lx = e.x; K.ly = e.y;
    return K;
  },
  // 몸(반지름 e.r)이 a 방향으로 벽에 닿지 않고 갈 수 있는 거리
  bodyRay(e, a, max) { const c = Math.cos(a), s = Math.sin(a); for (let d = 4; d <= max; d += 4) if (this.blocked(e.x + c * d, e.y + s * d, e.r)) return d - 4; return max; },
  // 걷는 방향: 몸이 곧장 갈 수 있으면 직진, 아니면 칸 단위 길찾기로 벽을 돌아온다
  chiefWalk(e) { // PRESS: 거리를 재지 않고 몰아치는 보스 → 멀 때 걸음 배율
    const p = this.player, dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1;
    if (PRESS[e.def.ownKit] && this.bodyRay(e, Math.atan2(dy, dx), l) >= l - 6) { e.path = null; e.speedBoost = l > 120 ? PRESS[e.def.ownKit] : 1; return l < e.r + 10 ? [0, 0] : [dx / l, dy / l]; } // 거북 · 뿔 기사는 물러서지 않고 곧장 밀고 들어온다 (2026-12-16 사용자: 몰아치게) · 멀면 더 빨리
    if (this.bodyRay(e, Math.atan2(dy, dx), l) >= l - 6) { e.path = null; return gaitDir(this, e, p, l, dx / l, dy / l) || this.chiefStrafe(e, dx / l, dy / l, l); } // 보스마다 제 걸음 (sim/gait.js · 2026-12-24) · 없으면 족장처럼 거리를 재며 옆으로 돈다
    e.forcePath = 1; e.speedBoost = 1; const d = this.pathDir(e, p.x, p.y), L = Math.hypot(d[0], d[1]); return L && STEPPER.has(e.def.ownKit) ? gaitDir(this, e, p, Math.max(l, 90), d[0] / L, d[1] / L) : d; // 돌아갈 때도 제 걸음으로
  },
  // 무빙 (2026-12-14 사용자: 근접에도 원거리에도 약했다): 곧장 걸어오지 않고 거리를 재며 옆으로 돈다
  //   가까우면 비스듬히 물러나고 · 멀면 비스듬히 다가오고 · 사이면 옆걸음 (1~2초마다 · 막히면 방향을 바꾼다)
  //   내 탄이 날아오면 옆으로 비킨다 (0.5초 · 쿨 1.6)
  chiefStrafe(e, ux, uy, l) {
    const K = e.ck ||= {}, M = CHIEF.move;
    K.sideT = (K.sideT ?? 0) - DT; K.dodgeCd = (K.dodgeCd ?? 0) - DT;
    if (K.sideT <= 0) { const r = e.def.ownKit === 'chief' ? () => this.rng.next() : () => ((K.sr = ((K.sr ?? (e.id * 2654435761 >>> 0)) * 1103515245 + 12345) >>> 0) / 4294967296); K.side = r() < 0.5 ? 1 : -1; K.sideT = M.side[0] + r() * (M.side[1] - M.side[0]); } // 세계의 rng를 쓰지 않는다 (다른 기술의 무작위가 흔들리지 않게)
    if (K.dodgeT > 0) K.dodgeT -= DT;
    else if (K.dodgeCd <= 0) for (const pr of this.projs) {
      if (pr.owner !== 'p') continue;
      const rx = e.x - pr.x, ry = e.y - pr.y, v = Math.hypot(pr.vx, pr.vy) || 1, along = (rx * pr.vx + ry * pr.vy) / v;
      if (along < 0 || along > M.dodgeSee) continue;
      const off = (rx * pr.vy - ry * pr.vx) / v; if (Math.abs(off) > e.r + 10) continue;
      K.dodgeT = M.dodgeT; K.dodgeCd = M.dodgeCd; K.dside = off >= 0 ? 1 : -1; K.dvx = pr.vx / v; K.dvy = pr.vy / v; break;
    }
    // 붙어 오면 사람처럼 물러선다: 다가오는 속도까지 보고 일찍 · 뒤쪽 여러 방향 중 가장 트인 쪽으로 뒷걸음 (구석이면 옆으로 빠져나간다)
    const p = this.player, close = l - (K.lastL ?? l); K.lastL = l;
    const backAt = M.lo + (close < -0.4 ? M.early : 0);
    if (!(K.dodgeT > 0) && l < backAt) {
      const away = Math.atan2(-uy, -ux); let best = null, room = -1;
      for (const o of M.backAng) { const a = away + o * K.side, r = this.bodyRay(e, a, M.room) - Math.abs(o) * 6; if (r > room) { room = r; best = a; } }
      if (room > 10) { e.speedBoost = l < M.panic ? M.backK * 1.25 : M.backK; return [Math.cos(best), Math.sin(best)]; }
    }
    let tx = -uy * K.side, ty = ux * K.side;
    if (K.dodgeT > 0) { tx = -K.dvy * K.dside; ty = K.dvx * K.dside; e.speedBoost = M.dodgeK; }
    else {
      e.speedBoost = 1;
      const k = l < M.lo ? -0.8 : l > M.hi ? 0.85 : 0; // 가까우면 물러나며 · 멀면 다가가며
      tx = tx * (1 - Math.abs(k) * 0.6) + ux * k; ty = ty * (1 - Math.abs(k) * 0.6) + uy * k;
    }
    const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
    if (this.bodyRay(e, Math.atan2(ty, tx), 20) < 16) { K.side = -K.side; K.sideT = M.side[0]; if (K.dodgeT > 0) K.dodgeT = 0; return [ux, uy]; }
    return [tx, ty];
  },
  // 뛰어 내릴 자리: 나에게서 stop만큼 앞 (벽 위면 가까운 땅)
  chiefLanding(e, stop = 0) {
    const p = this.player, dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1, k = Math.max(0, l - stop) / l;
    return this.floorNear(e.x + dx * k, e.y + dy * k, e.r) || this.floorNear(p.x, p.y, e.r) || { x: e.x, y: e.y };
  },
  chiefHop(e, then) { // 한 번 크게 뛴다 (벽 위로도 넘는다) · then: 내려앉은 뒤 할 일
    const q = this.chiefLanding(e, then === 'sac' ? 28 : 0);
    e.mv = { k: 'hop', own: 'chief', t: 0.8, max: 0.8, x0: e.x, y0: e.y, tx: q.x, ty: q.y, then };
    this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: 30, dur: 0.8 }); this.mobPose(e, 'crouch', 0.2);
    return true;
  },
  chiefRest(e, t) { e.mv = { k: 'rest', own: 'chief', t }; e.windT = 0; e.jumpH = 0; return true; },
  // 사냥 연계: 앞 기술이 나를 몰아넣은 때에 맞춰 바로 덮친다 (쉬는 시간을 기다리지 않는다)
  chiefHunt(e, k, after) { e.ck.next = { k, at: this.t + after }; },
  // 다음 기술 고르기 (기술 중이 아닐 때만 · true면 이번 틱은 기술)
  chiefPick(e, p, dist) {
    const K = e.ck, C = CHIEF;
    K.closeT = dist < C.near ? K.closeT + DT : 0;
    K.meleeT = dist < C.melee.r ? K.meleeT + DT * 1.4 : 0;
    if (e.windT > 0) return false;
    if (!e.mv && p.x !== e.x) e.dir = p.x > e.x ? 1 : -1; // 기술은 언제나 내 쪽을 보고 시작한다
    if (K.meleeT > C.melee.t && !e.mv && (K.cd.ring <= 0 || K.cd.back <= 0)) { // 붙어서 치기만 하면: 불길 고리 · 뒤로 뛰며 불덩이
      K.meleeT = 0; this.gap(e);
      const use = K.cd.ring <= 0 && (K.cd.back > 0 || this.rng.chance(0.55)) ? 'ring' : 'back';
      return use === 'ring' ? this.chiefRing(e) : this.chiefBack(e, p);
    }
    if (K.sacT != null && K.sacT <= 0) { // 소환 5초 뒤: 남은 고블린을 제물로 — 내가 폭발 안에 있으면 바로, 멀면 뛰어와서
      K.sacT = null;
      const n = this.enemies.filter((o) => o.sacOf === e.id && !o.dead).length, R = this.chiefSacR(e, n);
      if (!n || dist < R - 20) return this.chiefSacrifice(e);
      return this.chiefHop(e, 'sac');
    }
    if ((e.bphase || 0) >= 2 && !K.p3) { K.p3 = true; K.sumT = 0; e.mvCd = 0; this.gap(e); return this.chiefBack(e, p); } // 3단계가 되면: 뒤로 뛰어 거리를 벌리고 곧바로 대소환
    if (K.stuckT > 1.2) { K.stuckT = 0; return this.chiefHop(e, null); } // 벽에 끼여 못 오면 뛰어넘는다
    let pick = null;
    if (K.next && this.t >= K.next.at) { const n = K.next; K.next = null; if (this.t < n.at + 0.6) pick = n.k === 'charge' && this.bodyRay(e, Math.atan2(p.y - e.y, p.x - e.x), Math.min(dist, 260)) < Math.min(dist, 260) - 6 ? 'jumps' : n.k; if (pick && dist < 30) pick = 'swing'; if (dist > 300) pick = null; }
    if (!pick && (e.mvCd ??= 1.5) > 0) { e.mvCd -= DT; return false; }
    if (!pick && K.sumT <= 0) { K.sumT = C.summon.every; return this.gap(e), this.chiefSummon(e); }
    if (dist > 300) return false;
    const aim = Math.atan2(p.y - e.y, p.x - e.x);
    if (pick) { /* 연계로 정해졌다 */ }
    else if (dist < C.near) pick = K.cd.roar <= 0 && (K.closeT > 1.5 || this.rng.chance(0.4)) ? 'roar' : 'swing';
    else { // 가운데 · 멀리: 뛰기 · 돌진 · 저주 (2026-12-23: 가운데에서 불덩이만 쏘며 서성이지 않게)
      const can = [];
      if (K.cd.jumps <= 0) can.push('jumps');
      if (K.cd.charge <= 0 && dist > 90 && this.bodyRay(e, aim, Math.min(dist, 260)) >= Math.min(dist, 260) - 6) can.push('charge'); // 나까지 몸이 벽에 안 닿고 달려갈 수 있을 때만
      if (K.cd.curse <= 0 && !(p.markT > 0)) can.push('curse');
      if (can.length) pick = can[this.rng.int(0, can.length - 1)];
    }
    if (!pick) return false; // 쓸 것이 없으면 걸어오며 불덩이만
    this.gap(e);
    if (pick === 'swing') {
      e.mv = { k: 'swing', own: 'chief', t: C.swing.wind + 0.3, ang: aim }; e.windT = C.swing.wind; e.windMax = C.swing.wind; this.emit({ t: 'windup', id: e.id });
    } else if (pick === 'roar') {
      K.cd.roar = C.roar.cd;
      e.mv = { k: 'roar', own: 'chief', t: C.roar.wind + 0.45 }; e.windT = C.roar.wind; e.windMax = C.roar.wind; this.emit({ t: 'chiefRoarWind', id: e.id, dur: C.roar.wind });
    } else if (pick === 'jumps') {
      const jn = (e.bphase || 0) >= 1 ? 3 : 1; K.cd.jumps = C.jumps.cd; // 1단계 한 번 · 2단계부터 세 번
      const q = this.chiefLanding(e); e.mv = { k: 'jumps3', boss: true, t: 0.7, max: 0.7, n: 0, jn, x0: e.x, y0: e.y, tx: q.x, ty: q.y }; this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: 40, dur: 0.7 });
    } else if (pick === 'charge') { // 돌진: 예고선 0.8초 → 벽 앞까지 (벽에 부딪히면 기절 · enemyai 'charge')
      K.cd.charge = C.charge.cd;
      const run = Math.max(40, this.bodyRay(e, aim, 260)); e.mv = { k: 'charge', t: 1.5, ang: aim, run: 0.7, dist: run, wall: run < 250 }; this.mobPose(e, 'crouch', 0.8);
      this.emit({ t: 'lineTele', x1: e.x, y1: e.y, x2: e.x + Math.cos(aim) * (run + e.r), y2: e.y + Math.sin(aim) * (run + e.r), dur: 0.8, color: '#ff3a3a', w: e.r * 2 }); e.windT = 0.8; e.windMax = 0.8;
    } else if (pick === 'curse') { // 저주: 지금 내 자리에 마법진 → 다 그려질 때 안에 있으면 저주
      K.cd.curse = C.curse.cd;
      e.mv = { k: 'curse', own: 'chief', t: C.curse.wind + 0.3, x: p.x, y: p.y }; e.windT = C.curse.wind; e.windMax = C.curse.wind;
      this.emit({ t: 'chiefSigil', x: p.x, y: p.y, r: C.curse.r, dur: C.curse.wind, curse: true });
    }
    return true;
  },
  chiefRing(e) {
    const R = CHIEF.ring, p = this.player; e.ck.cd.ring = R.cd;
    const r = (e.bphase || 0) >= 1 ? R.r2 : R.r1, a0 = this.rng.range(0, Math.PI * 2);
    e.mv = { k: 'ring', own: 'chief', t: R.wind + R.sweep, cx: p.x, cy: p.y, r, a0 }; e.windT = R.wind; e.windMax = R.wind;
    this.emit({ t: 'telegraphCircle', x: p.x, y: p.y, r, dur: R.wind + R.sweep });
    this.emit({ t: 'chiefRing', id: e.id, wind: R.wind, sweep: R.sweep, burn: R.burn, cx: p.x, cy: p.y, r, a0 });
    return true;
  },
  // 막대 끝 각 (age: 돌기 시작한 뒤) — 화면에서 y가 아래로 커서 각이 늘면 시계 방향
  chiefRingAng(mv, age) { return mv.a0 + Math.min(1, age / CHIEF.ring.sweep) * Math.PI * 2; },
  chiefBack(e, p) {
    const B = CHIEF.back; e.ck.cd.back = B.cd;
    // 장애물 없는 쪽으로: 나에게서 먼 쪽부터 돌려 보며 가는 길 · 내릴 자리가 비어 있는 방향 (없으면 가장 멀리 갈 수 있는 쪽)
    const a0 = Math.atan2(e.y - p.y, e.x - p.x); let best = null;
    for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.2, -2.2]) {
      const a = a0 + da; let k = 0;
      for (let i = 1; i <= 8; i++) { if (this.blocked(e.x + Math.cos(a) * B.dist * i / 8, e.y + Math.sin(a) * B.dist * i / 8, e.r)) break; k = i; }
      if (!best || k > best.k) best = { a, k };
      if (k === 8) break;
    }
    const d = Math.max(20, B.dist * best.k / 8), q = this.floorNear(e.x + Math.cos(best.a) * d, e.y + Math.sin(best.a) * d, e.r) || { x: e.x, y: e.y };
    e.mv = { k: 'hop', own: 'chief', t: 0.7, max: 0.7, x0: e.x, y0: e.y, tx: q.x, ty: q.y, then: 'volley' };
    this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: 30, dur: 0.7 }); this.mobPose(e, 'crouch', 0.2);
    return true;
  },
  gap(e) { const [a, b] = CHIEF.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); },
  chiefSacR(e, n) { const S = CHIEF.sac; return Math.min(S.rMax, S.r0 + ((e.bphase || 0) >= 2 ? S.rPer3 : S.rPer) * n); }, // 폭발 둘레: 제물 수만큼 · 3단계는 더 넓게
  // 뛰기 궤적 (a: 웅크림 뒤 0 → 1): 솟을 때는 빠르게 올라 꼭대기에서 잠깐 · 내릴 때는 점점 빨라지며 내리꽂힌다
  chiefArc(a) {
    const J = CHIEF.jump, t = J.top;
    if (a < t) { const u = a / t; return { pos: 0.72 * (1 - (1 - u) * (1 - u)), h: J.h * Math.sin(u * Math.PI / 2) }; }
    const u = (a - t) / (1 - t); return { pos: 0.72 + 0.28 * u * u, h: J.h * (1 - u * u) };
  },
  chiefSummon(e) {
    const C = CHIEF.summon, spots = [], n = (e.bphase || 0) >= 2 ? C.n3 : C.n;
    for (let i = 0; i < n; i++) {
      const rg = n > C.n && i % 2 ? C.ring * 0.62 : C.ring; // 열이면 두 겹
      const a = (i / n) * Math.PI * 2 + this.rng.range(-0.2, 0.2); let x = e.x + Math.cos(a) * rg, y = e.y + Math.sin(a) * rg * 0.8;
      if (this.blocked(x, y, 7)) { x = e.x + Math.cos(a) * 26; y = e.y + Math.sin(a) * 22; if (this.blocked(x, y, 7)) { x = e.x; y = e.y; } }
      spots.push({ x, y });
    }
    e.mv = { k: 'summon', own: 'chief', t: C.wind, spots };
    for (const q of spots) this.emit({ t: 'chiefSigil', x: q.x, y: q.y, r: 13, dur: C.wind });
    return true;
  },
  chiefSacrifice(e) {
    const alive = this.enemies.filter((o) => o.sacOf === e.id && !o.dead);
    if (!alive.length) { this.exposeBoss(e, CHIEF.sac.empty, 1.5); return false; } // 고블린을 다 잡았으면 족장이 빈틈을 보인다
    for (const m of alive) { m.st.stun = Math.max(m.st.stun || 0, CHIEF.sac.mark + 0.2); m.sacMarked = true; this.emit({ t: 'chiefSacMark', id: m.id, from: e.id, dur: CHIEF.sac.mark }); }
    e.mv = { k: 'sacrifice', own: 'chief', t: CHIEF.sac.mark + CHIEF.sac.fly + CHIEF.sac.charge, stage: 0, ids: alive.map((m) => m.id) };
    return true;
  },
  // 기술 진행 (true면 걷지 않는다)
  chiefTick(e, p, mv) {
    const C = CHIEF, def = e.def;
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT); // 기술 중엔 몬스터 걷기 코드가 쉬어서 예고 시간을 여기서 줄인다 (끝난 뒤 몸통 박치기가 따라 나오지 않게)
    const hitAll = (fn) => { const prev = this.coTgt; for (const q of this.coTargets()) if (fn(q)) { this.coTgt = q === this.player ? null : q; fn.hit(q); } this.coTgt = prev; };
    switch (mv.k) {
      case 'rest': if (mv.t > 0) return true; e.mv = null; return true;
      case 'hop': { // 웅크렸다(25%) 포물선으로 날아 내려앉는다 · 공중에서는 벽 위도 지난다
        const k = 1 - Math.max(0, mv.t) / mv.max, a = Math.max(0, (k - 0.25) / 0.75), arc = this.chiefArc(a);
        if (k >= 0.25) { e.x = mv.x0 + (mv.tx - mv.x0) * arc.pos; e.y = mv.y0 + (mv.ty - mv.y0) * arc.pos; e.moving = true; }
        e.jumpH = k < 0.25 ? 0 : arc.h;
        if (mv.t > 0) return true;
        e.jumpH = 0; e.x = mv.tx; e.y = mv.ty;
        this.enemyArea(e, e.x, e.y, 30, e.atk * 0.8, def.type, null); this.emit({ t: 'land', x: e.x, y: e.y, big: true }); this.emit({ t: 'chiefLand', x: e.x, y: e.y, r: 30 }); this.emit({ t: 'shake', v: 6 });
        e.mv = null;
        if (mv.then === 'volley' && e.def.proj) { const B = CHIEF.back; this.enemyShot(e, Math.atan2(p.y - e.y, p.x - e.x), B.n, B.spread); this.emit({ t: 'voidCast', id: e.id, x: e.x, y: e.y, ang: Math.atan2(p.y - e.y, p.x - e.x) }); }
        if (mv.then === 'sac') return this.chiefSacrifice(e);
        return true;
      }
      case 'ring': { // 불길 시계바늘: 예고 → 막대가 한 바퀴(닿으면 피해 · 화상) → 원 전체가 확 타오름 → 불장판(안에 있으면 0.5초마다 화상)
        const R = C.ring, age = R.wind + R.sweep - mv.t - R.wind, H = (mv.hits ||= new Map());
        for (const [q, t] of H) H.set(q, t - DT);
        const inR = (q) => Math.hypot(q.x - mv.cx, (q.y - mv.cy) / 0.75) < mv.r + (q.r || 5) * 0.5;
        const hurt = (q, k) => { this.coTgt = q === p ? null : q; this.hurtPlayer(e.atk * k, 'mag', e, { fromX: mv.cx, fromY: mv.cy, status: 'burn' }); this.coTgt = null; };
        if (age >= 0 && age < R.sweep) {
          const a = this.chiefRingAng(mv, age), ux = Math.cos(a), uy = Math.sin(a) * 0.75;
          for (const q of this.coTargets()) {
            if (H.get(q) > 0) continue;
            const dx = q.x - mv.cx, dy = q.y - mv.cy, t = Math.max(0, Math.min(mv.r, (dx * ux + dy * uy) / (ux * ux + uy * uy)));
            if (Math.hypot(dx - ux * t, dy - uy * t) < R.hit + (q.r || 5)) { hurt(q, R.k); H.set(q, 0.4); }
          }
        }
        if (mv.t > 0) return true;
        // 원 전체가 확 타오르고 불장판이 남는다 (족장은 이제 다시 움직인다 · 장판은 chiefTimers가 태운다)
        H.clear(); for (const q of this.coTargets()) if (inR(q)) { hurt(q, R.flare); H.set(q, R.every); }
        e.ck.fire = { cx: mv.cx, cy: mv.cy, r: mv.r, t: R.burn, hits: H }; this.emit({ t: 'shake', v: 4 });
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'swing': {
        if (!mv.done && Math.hypot(p.x - e.x, p.y - e.y) > 40) this.k2Move(e, e.x + Math.cos(mv.ang) * 95 * DT, e.y + Math.sin(mv.ang) * 95 * DT); // 휘두르기 전에 한 발 파고든다 (헛치지 않게)
        if (!mv.done && mv.t <= 0.3) { // 예고가 끝났다: 앞 반원을 휩쓴다
          mv.done = true;
          const f = (q) => { const dx = q.x - e.x, dy = q.y - e.y; let da = Math.atan2(dy, dx) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.hypot(dx, dy) < C.swing.r + (q.r || 5) && Math.abs(da) < C.swing.arc; };
          f.hit = () => this.hurtPlayer(e.atk * C.swing.k, def.type, e, { fromX: e.x, fromY: e.y }); hitAll(f);
          this.emit({ t: 'chiefSwing', x: e.x, y: e.y, ang: mv.ang, r: C.swing.r, arc: C.swing.arc }); this.emit({ t: 'shake', v: 2.5 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'roar': {
        if (!mv.done && e.windT <= 0) {
          mv.done = true;
          const f = (q) => Math.hypot(q.x - e.x, q.y - e.y) < C.roar.r + (q.r || 5);
          f.hit = (q) => { this.hurtPlayer(e.atk * C.roar.k, def.type, e, { fromX: e.x, fromY: e.y, sure: true }); /* 포효는 회피로 못 피한다 (2026-12-14 사용자) */ if (q === this.player && this.hurtLanded) { this.knockPlayer(e.x, e.y, C.roar.push); this.ccPlayer({ stun: C.roar.stun }); } };
          hitAll(f);
          this.emit({ t: 'chiefRoar', x: e.x, y: e.y, r: C.roar.r, dir: e.dir || 1 }); this.emit({ t: 'shake', v: 7 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'curse': {
        if (!mv.done && mv.t <= 0.3) {
          mv.done = true;
          if (Math.hypot(p.x - mv.x, (p.y - mv.y) / GROUND_RY) < C.curse.r + (p.r || 5) && !(p.invuln > 0)) {
            this.hurtPlayer(e.atk * C.curse.k, 'mag', e, { fromX: mv.x, fromY: mv.y });
            if (this.hurtLanded) { p.markT = C.curse.t; this.emit({ t: 'chiefCursed', x: p.x, y: p.y }); this.chiefHunt(e, 'charge', C.hunt.curse); }
          }
          this.emit({ t: 'chiefSigilFire', x: mv.x, y: mv.y, r: C.curse.r });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'summon': {
        if (mv.t > 0) return true;
        for (const q of mv.spots) {
          const m = this.makeEnemy('goblin', q.x, q.y, { summoned: true });
          m.summoner = e.id; m.sacOf = e.id; m.noLoot = true; m.hp = m.maxHp = Math.max(1, m.maxHp * 0.3); /* 제물 고블린은 약하게 (2026-12-15 사용자) */ m.state = 'chase'; m.zigzag = true; m.home = { ...e.home };
          this.enemies.push(m); this.emit({ t: 'chiefRise', x: q.x, y: q.y });
        }
        e.ck.sacT = C.sac.after;
        e.mv = null; return true;
      }
      case 'sacrifice': {
        const S = C.sac, age = S.mark + S.fly + S.charge - mv.t;
        if (mv.stage === 0 && age >= S.mark) { // 표식이 다 찼다: 아직 살아 있는 제물은 보라 불에 타 죽고 넋이 족장에게
          mv.stage = 1; mv.n = 0;
          for (const id of mv.ids) { const m = this.enemies.find((o) => o.id === id && !o.dead); if (!m) continue; mv.n++; m.dead = true; m.hp = 0; this.emit({ t: 'chiefSacBurn', x: m.x, y: m.y, tx: e.x, ty: e.y, from: e.id, fly: S.fly }); }
          if (!mv.n) { this.exposeBoss(e, S.empty, 1.5); return false; } // 표식 동안 다 잡았다
          mv.r = this.chiefSacR(e, mv.n); mv.cx = e.x; mv.cy = e.y; // 예고를 그린 자리에서 터진다
          this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: mv.r, dur: S.fly + S.charge }); this.emit({ t: 'chiefSacCharge', id: e.id, x: e.x, y: e.y, r: mv.r, dur: S.fly + S.charge, n: mv.n });
          const hv = Math.round(e.maxHp * S.heal * mv.n); e.hp = Math.min(e.maxHp, e.hp + hv); this.emit({ t: 'text', x: e.x, y: e.y - 56, text: `+${hv}`, color: '#7ee08a' }); // 넋을 빨아들여 체력 회복
        }
        if (mv.t > 0) return true;
        this.enemyArea(e, mv.cx, mv.cy, mv.r - 8, e.atk * S.k * mv.n, 'mag', null); // 예고 원 밖이면 안 맞는다(몸 둘레를 빼 준다 · 2026-12-13)
        this.emit({ t: 'chiefSacBlast', x: mv.cx, y: mv.cy, r: mv.r, n: mv.n }); this.emit({ t: 'shake', v: 6 + mv.n }); this.emit({ t: 'hitstop', v: 0.12 });
        e.mv = null; return true;
      }
    }
    e.mv = null; return false;
  },
};

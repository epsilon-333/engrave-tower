// 용암 거북 (25층 수호자 lavaTurtle): 거리와 상황에 맞춰 기술을 고른다 (data/monsters.js lavaTurtle.ownKit = 'turtle')
//   (2026-12-24) 밀고 오는 벽 — 곧장 걸어와 몸으로 민다(sim/gait.js) · 검보라 돌 하나로 싸움이 엮인다: 내 발밑에서 돌이 솟고 → 거북이 굴러오고 → 돌 뒤로 꾀어 처박게 하면 뒤집혀 배를 드러낸다 · 열기를 뿜을 때는 그 돌 뒤에 숨는다
//   이어지는 것은 sim/flow.js (돌 → 구르기 · 몸통박치기 → 구르기 · 땅 내려치기 → 균열 · 껍질 분출 → 화산탄). 예고는 그림으로만: 달아오르는 땅 turtleCrust = 용암이 솟는다 · 그림자 turtleShade = 떨어진다 · 차갑게 갈라짐 turtleHeave = 돌이 솟는다
//   가까이: 땅 내려치기 · 몸통박치기 · 용암 브레스 / 가운데: 용암 브레스 · 화염구슬 · 용암 가시 / 멀리: 구르기 · 용암 가시 · 화염구슬
//   땅 내려치기 = 앞발을 들었다 내려찍어 앞쪽 둘레 / 몸통박치기 = 짧게 들이받아 둥지 너비의 절반만큼 쭉 밀어낸다 (3단계 ×1.3)
//   용암 브레스 = 입에서 앞쪽 부채꼴로 1.4초 뿜으며 바라보는 쪽 안에서 천천히 나를 따라 돈다 (3단계 크기 ×1.5)
//   화염구슬 = 몸에서 나와 거북을 가운데 두고 나선으로 돌며 벌어진다 (단계마다 둘 · 넷 · 여섯) / 구르기 = 몸을 말아 일직선으로 굴러온다 · 벽에 부딪히면 2초 빈틈
//   용암 가시 = 내 자리부터 차례로 땅이 붉게 갈라지고 붉은 가시가 솟았다가 터진다 (다섯 · 3단계 여덟 · 2단계부터 키 1.5배 · 터지며 용암 방울을 사방으로)
//   (2026-12-11 사용자) 구르다 벽 · 기둥 · 솟은 돌에 부딪히면 뒤집혀 3초 버둥거린다 (받는 피해 ×1.5) / 등딱지 날기 = 등딱지 속으로 들어가 벽 · 돌 · 용암 가장자리에 튕기며 날아다닌다 (받는 피해 -30%)
//   돌 솟기 = 내 발밑에서 큰 돌(2×2칸) 하나가 솟는다 · 그 자리에 있으면 피해 · 솟은 돌은 남아 벽이 된다 (world.rocks · solid · 네 칸이 같은 돌) · 다시 쓰면 먼저 솟은 돌은 땅속으로 · 용암에는 안 솟는다
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, GROUND_RY } from './world.js';
import { TILE, T_FLOOR, T_LIQUID } from './mapgen.js';
const BRY = 0.75; // 브레스 불꽃은 세로 ×0.75로 그린다 (render/turtlefx.js turtleBreath)
const clampSide = (a) => { a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-TURTLE.breath.side, Math.min(TURTLE.breath.side, a)); };

export const TURTLE = {
  near: 64, far: 150, gap: [0.45, 0.8], // 쉬지 않고 몰아친다 (2026-12-16 사용자: 긴박함이 없다 · 예전 1.3~2.1초)
  slam: { wind: 0.6, after: 0.3, r: 56, front: 18, k: 1.5 },                    // 땅 내려치기: 앞쪽 18에 둘레 56 · 공격력 150%
  bash: { wind: 0.45, run: 0.28, dist: 56, k: 1.3, push: 0.5, slide: 0.6, p3: 1.3 }, // 몸통박치기: 0.28초에 56 들이받고 둥지 너비의 절반을 0.6초 미끄러지게 밀어낸다 (3단계 ×1.3)
  breath: { wind: 0.55, dur: 1.4, len: 120, arc: 0.42, tick: 0.2, k: 0.4, turn: 0.8, cd: 6, side: 0.75, mx: 21, my: 9, p3: 1.5 }, // 용암 브레스: 입에서 앞 부채꼴 · 0.2초마다 40% · 화상 · 초당 0.8라디안 따라 돈다 (바라보는 쪽 ±0.75까지) · 3단계 크기 ×1.5
  orbs: { n: [2, 4, 6], wind: 0.5, life: 4.2, r0: 12, vr: 38, w: 3.2, rad: 7, k: 1.0, cd: 9, reach: 140 },  // 화염구슬: 단계마다 둘 · 넷 · 여섯 · 초당 2.4라디안 돌며 초당 30씩 벌어진다
  roll: { wind: 0.6, run: 1.2, speed: 270, k: 1.6, push: 90, cd: 6 },            // 구르기: 초속 250 · 벽 · 기둥 · 돌에 부딪히면 뒤집힌다 (flip)
  flip: { t: 1.5, up: 0.4, mul: 1.5 },                                             // 뒤집혀 버둥: 1.5초 (2026-12-16 사용자: 3초는 길다) · 진짜 벽 · 솟은 돌에 부딪혔을 때만                                               // 뒤집혀 버둥: 3초 · 받는 피해 ×1.5 · 몸 뒤집기 0.4초
  shell: { tin: 0.4, fly: 3.4, out: 0.4, speed: 270, skew: 0.12, k: 1.4, push: 70, again: 0.6, take: 0.7, cd: 8 }, // 등딱지 날기: 0.45초 들어가 3.4초 튕기며 날고(튕길 때마다 조금 비껴 사방으로) 0.4초 나온다 · 받는 피해 -30% · 같은 상대는 0.6초에 한 번
  rocks: { tele: 0.6, rise: 0.22, k: 1.4, push: 60, sink: 0.5, cd: 6 }, // 돌 솟기 (2026-12-16 사용자): 큰 돌(2×2칸) 하나가 내 발밑에서 · 먼저 솟은 돌은 가라앉는다
  // 근접 대비 (2026-12-13 사용자): 내가 60 안에 3초 넘게 붙어 있으면 이것부터
  melee: { r: 60, t: 2 },
  erupt: { wind: 0.6, r: 78, k: 1.3, push: 70, pools: 5, poolR: 22, poolD: 54, poolT: 5, lob: 0.34, cd: 10 }, // 껍질 분출: 등딱지에서 용암이 터져 둘레를 밀어내고 용암 웅덩이 다섯
  spikes: { n: [5, 5, 8], h: [1, 1.5, 1.5], gap: 0.22, tele: 0.55, r: 33, k: 1.3, burst: 0.45, drops: 8, dropK: 0.5, dropSpeed: 120, cd: 6 }, // 용암 가시: 다섯(3단계 여덟) · 0.85초 예고 · 솟고 0.45초 뒤 터진다 · 2단계부터 키 1.5배 · 터지며 방울 여덟 · 가시 크기 1.5배 (r 18 → 27 · 2026-12-16 사용자)
  lane: 90,                                                                      // 구르기: 몸이 막히지 않고 90 넘게 갈 수 있는 쪽으로만 (바로 앞 돌에 꼬라박지 않게 · 2026-12-16)
  // 새 기술 (2026-12-16 사용자: 기술이 적다)
  bombs: { n: [3, 5, 7], wind: 0.5, gap: 0.14, fly: 0.62, h: 90, r: 33, k: 1.3, spread: 60, poolR: 15, poolT: 3.5, cd: 7 }, // 화산탄: 등딱지 틈에서 용암 덩이를 하늘로 · 첫 덩이는 내 자리 · 떨어진 자리에 작은 용암 웅덩이
  crawl: { wind: 0.45, n: [1, 2, 2], speed: 170, turn: 2.2, life: 2.6, step: 0.033, r: 30, k: 1.6, cd: 7 },          // 기어오는 균열: 앞발로 땅을 찍으면 붉은 금 하나가 나를 쫓아 땅을 기어 와 닿으면 터진다 (3단계 둘)
  inhale: { suck: 0.8, pull: 84, range: 170, spit: 0.35, speed: 240, rad: 10, life: 1.4, burst: 54, k: 1.5, pools: 3, cd: 9 }, // 들이마시기: 1초 동안 앞의 나를 입으로 끌어당기고 큰 불덩이를 뱉는다 (터지면 둘레 44 · 용암 웅덩이 셋)
};
const T = TURTLE;

export const TurtleMethods = {
  turtleTimers(e) {
    const K = (e.tk ||= { cd: { breath: 3, orbs: 4, roll: 2, spikes: 2, shell: 5, rocks: 4, erupt: 3, bombs: 5, crawl: 3, inhale: 6 }, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    { const p = this.player; K.meleeT = Math.hypot(p.x - e.x, p.y - e.y) < T.melee.r ? (K.meleeT || 0) + DT : 0; } // 기술을 쓰는 동안에도 센다 (쉴 틈이 짧아져서)
    if (!e.mv) { e.jumpH = 0; e.takeK = 0; } // 기술이 끊기면(단계 바뀜 등) 등딱지 방어도 끝
    return K;
  },
  turtleGap(e, k = 1) { const [a, b] = T.gap; e.mvCd = this.rng.range(a, b) * k / (e.enraged ? 1.3 : 1); },
  turtleHard(x, y, r) { for (const [ox, oy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -r], [r, -r], [-r, r], [r, r]]) if (this.wallAt(x + ox, y + oy)) return true; return false; }, // 진짜 벽 · 솟은 돌 (용암 · 깊은 곳은 아니다)
  turtlePick(e, p, dist) {
    const K = e.tk;
    if (e.windT > 0) return false;
    if (K.meleeT > T.melee.t && K.cd.erupt <= 0) { K.meleeT = 0; return this.turtleStart(e, p, 'erupt'); } // 붙어서 치기만 하면
    if ((e.mvCd ??= 1.2) > 0) { e.mvCd -= DT; return false; }
    if (dist > 360) return false;
    const aim = Math.atan2(p.y - e.y, p.x - e.x), pool = [], add = (k, n = 1) => { for (let i = 0; i < n; i++) pool.push(k); };
    const can = (k) => K.cd[k] <= 0 && (k !== 'roll' || (K.rollAng = this.turtleLane(e, aim)) != null); // 구르기는 앞이 트인 쪽이 있을 때만
    // 맞지도 않을 기술은 안 쓴다 (2026-12-16 사용자): 입은 바라보는 쪽에만 있어 브레스 · 들이마시기는 내가 앞에 있고 닿는 거리일 때만
    const front = Math.abs(Math.atan2(Math.sin(aim - (e.dir > 0 ? 0 : Math.PI)), Math.cos(aim - (e.dir > 0 ? 0 : Math.PI)))) < T.breath.side + 0.25;
    const breathOk = can('breath') && front && dist < T.breath.len * ((e.bphase || 0) >= 2 ? T.breath.p3 : 1) - 6, inhaleOk = can('inhale') && front && dist < T.inhale.range && dist > T.near;
    // 나를 바로 노리는 기술(돌 · 화산탄 · 가시 · 균열 · 구르기 · 등딱지)을 먼저 · 자주
    if (can('rocks') && dist > e.r + TILE + 16) add('rocks', 2); // 발밑 돌은 거북 몸과 겹치지 않을 만큼 떨어져 있을 때
    if (dist < T.near) { add('slam', 2); add('bash', 2); if (breathOk) add('breath', 2); if (can('shell')) add('shell'); if (can('orbs')) add('orbs'); }
    else if (dist < T.far) { if (breathOk) add('breath', 2); if (inhaleOk) add('inhale', 2); if (can('orbs') && dist < T.orbs.reach) add('orbs', 2); if (can('spikes')) add('spikes', 2); if (can('shell')) add('shell', 2); if (dist < 100) add('bash', 2); else if (can('roll')) add('charge', 3); }
    else { if (can('spikes')) add('spikes', 2); if (inhaleOk) add('inhale'); if (can('bombs')) add('bombs', 2); if (can('crawl')) add('crawl', 2); if (can('shell')) add('shell'); if (can('roll')) add('charge', 3); }
    if (!pool.length) return false;
    return this.turtleStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  turtleLane(e, aim) { // 구를 쪽: 나를 향한 쪽부터 조금씩 비껴 보며 몸이 막히지 않고 lane 넘게 갈 수 있는 쪽 (없으면 null)
    for (const o of [0, 0.3, -0.3, 0.6, -0.6]) if (this.bodyRay(e, aim + o, T.lane) >= T.lane) return aim + o;
    return null;
  },
  turtleStart(e, p, k) {
    const K = e.tk || this.turtleTimers(e), aim = Math.atan2(p.y - e.y, p.x - e.x);
    this.turtleGap(e); e.dir = Math.cos(aim) >= 0 ? 1 : -1;
    switch (k) {
      case 'slam': { const fx = e.x + Math.cos(aim) * T.slam.front, fy = e.y + Math.sin(aim) * T.slam.front * 0.7;
        e.mv = { k, own: 'turtle', t: T.slam.wind + T.slam.after, ang: aim, fx, fy }; e.windT = e.windMax = T.slam.wind; this.emit({ t: 'turtleCrust', x: fx, y: fy, r: T.slam.r, dur: T.slam.wind }); return true; }
      case 'bash':
        e.mv = { k, own: 'turtle', t: T.bash.wind + T.bash.run, run: T.bash.run, ang: aim, dist: Math.max(10, Math.min(T.bash.dist, this.bodyRay(e, aim, T.bash.dist))) }; e.windT = e.windMax = T.bash.wind; this.mobPose(e, 'crouch', T.bash.wind); return true;
      case 'breath': { K.cd.breath = T.breath.cd; const face = e.dir, base = face > 0 ? 0 : Math.PI; // 브레스는 언제나 입에서 · 바라보는 쪽으로만 (돌아서지 않는다)
        e.mv = { k, own: 'turtle', t: T.breath.wind + T.breath.dur, face, ang: base + clampSide(Math.atan2((p.y - e.y) / BRY, p.x - (e.x + face * T.breath.mx)) - base), tick: 0, big: (e.bphase || 0) >= 2 ? T.breath.p3 : 1 }; e.windT = e.windMax = T.breath.wind;
        this.emit({ t: 'turtleRoar', id: e.id, x: e.x + face * T.breath.mx, y: e.y - T.breath.my, breath: true }); return true; }
      case 'orbs': K.cd.orbs = T.orbs.cd;
        e.mv = { k, own: 'turtle', t: T.orbs.wind + 0.3 }; e.windT = e.windMax = T.orbs.wind; this.emit({ t: 'turtleRoar', id: e.id, x: e.x, y: e.y, soft: true }); return true;
      case 'charge': { K.cd.roll = T.roll.cd; // 구르기 (이름이 charge라야 그림이 말린 몸 · 달리기로 넘어간다)
        const ang = K.rollAng ?? this.turtleLane(e, aim); K.rollAng = null; if (ang == null) return false; // 바로 앞이 막혔으면 구르지 않는다
        const run = this.bodyRay(e, ang, T.roll.speed * T.roll.run); e.dir = Math.cos(ang) >= 0 ? 1 : -1;
        e.mv = { k, own: 'turtle', t: T.roll.wind + T.roll.run, run: T.roll.run, ang, dist: run }; e.windT = e.windMax = T.roll.wind;
        this.emit({ t: 'turtleLane', x: e.x, y: e.y + 2, x2: e.x + Math.cos(ang) * (run + e.r), y2: e.y + 2 + Math.sin(ang) * (run + e.r), dur: T.roll.wind, w: e.r * 2 }); return true; } // 예고: 구를 길이 발치부터 갈라진다
      case 'spikes': K.cd.spikes = T.spikes.cd;
        e.mv = { k, own: 'turtle', t: 0.9 }; e.windT = e.windMax = 0.35; return true;
      case 'shell': { K.cd.shell = T.shell.cd; const H = T.shell; // 등딱지 속으로 → 나를 향해 날아간다
        e.mv = { k, own: 'turtle', t: H.tin + H.fly + H.out, T: H.tin + H.fly + H.out, tin: H.tin, out: H.out, ph: 'in', ang: aim, hitT: new Map() }; e.takeK = H.take; this.emit({ t: 'turtleShellIn', id: e.id, x: e.x, y: e.y }); return true; }
      case 'erupt': K.cd.erupt = T.erupt.cd;
        e.mv = { k, own: 'turtle', t: T.erupt.wind + 0.3 }; e.windT = e.windMax = T.erupt.wind; this.mobPose(e, 'crouch', T.erupt.wind);
        this.emit({ t: 'turtleCrust', x: e.x, y: e.y, r: T.erupt.r, dur: T.erupt.wind }); this.emit({ t: 'turtleRoar', id: e.id, x: e.x, y: e.y, soft: true }); return true;
      case 'rocks': K.cd.rocks = T.rocks.cd;
        e.mv = { k, own: 'turtle', t: 0.9 }; e.windT = e.windMax = 0.35; return true;
      case 'bombs': K.cd.bombs = T.bombs.cd;
        e.mv = { k, own: 'turtle', t: T.bombs.wind + 0.4 }; e.windT = e.windMax = T.bombs.wind; this.emit({ t: 'turtleRoar', id: e.id, x: e.x, y: e.y, soft: true }); return true;
      case 'crawl': K.cd.crawl = T.crawl.cd;
        e.mv = { k, own: 'turtle', t: T.crawl.wind + 0.3, ang: aim }; e.windT = e.windMax = T.crawl.wind; return true;
      case 'inhale': { K.cd.inhale = T.inhale.cd; const I = T.inhale, face = e.dir; // 입은 바라보는 쪽에만 (브레스와 같다)
        e.mv = { k, own: 'turtle', t: I.suck + I.spit, face, tick: 0 }; e.windT = e.windMax = I.suck;
        this.emit({ t: 'turtleInhale', id: e.id, x: e.x + face * T.breath.mx, y: e.y - T.breath.my, dur: I.suck }); return true; }
    }
    return false;
  },
  turtleTick(e, p, mv) {
    const def = e.def;
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const hitAll = (test, hit) => { const prev = this.coTgt; for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; hit(q); } this.coTgt = prev; };
    switch (mv.k) {
      case 'erupt': { // 등딱지에서 용암이 터진다: 둘레를 밀어내고 용암 웅덩이 (걸을 수 있는 땅에만)
        if (!mv.done && e.windT <= 0) { mv.done = true; const U = T.erupt;
          hitAll((q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < U.r + (q.r || 5), (q) => { this.hurtPlayer(e.atk * U.k, def.type, e, { fromX: e.x, fromY: e.y, status: 'burn' }); if (q === this.player && this.hurtLanded) this.knockPlayer(e.x, e.y, U.push); });
          const a0 = this.rng.range(0, Math.PI * 2);
          for (let i = 0; i < U.pools; i++) { const a = a0 + (i / U.pools) * Math.PI * 2, q = this.floorNear(e.x + Math.cos(a) * U.poolD, e.y + Math.sin(a) * U.poolD * 0.75, 6); if (!q) continue; this.emit({ t: 'turtleLob', x0: e.x, y0: e.y - 18, x1: q.x, y1: q.y, dur: U.lob, h: 46 }); this.delayed.push({ t: U.lob, run: () => { if (!e.dead) { (this.ooze ||= []).push({ x: q.x, y: q.y, r: U.poolR, t: U.poolT, max: U.poolT, tick: 0, atk: e.atk, lava: true }); this.emit({ t: 'turtlePop', x: q.x, y: q.y }); } } }); }
          this.emit({ t: 'turtleBoom', x: e.x, y: e.y, r: U.r }); this.emit({ t: 'shake', v: 6 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id }); }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'slam': {
        if (!mv.done && mv.t <= T.slam.after) {
          mv.done = true;
          hitAll((q) => Math.hypot(q.x - mv.fx, (q.y - mv.fy) / GROUND_RY) < T.slam.r + (q.r || 5), () => this.hurtPlayer(e.atk * T.slam.k, def.type, e, { fromX: e.x, fromY: e.y }));
          this.emit({ t: 'turtleBoom', x: mv.fx, y: mv.fy, r: T.slam.r }); this.emit({ t: 'shake', v: 6 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'bash': {
        if (mv.t > mv.run) return true;
        const sp = mv.dist / mv.run * DT, nx = e.x + Math.cos(mv.ang) * sp, ny = e.y + Math.sin(mv.ang) * sp;
        if (!this.blocked(nx, ny, e.r)) { e.x = nx; e.y = ny; e.moving = true; }
        if ((mv.dt = (mv.dt || 0) - DT) <= 0) { mv.dt = 0.045; this.emit({ t: 'turtleSkid', x: e.x - Math.cos(mv.ang) * e.r, y: e.y }); }
        if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + (p.r || 5) + 4) {
          mv.hit = true; this.hurtPlayer(e.atk * T.bash.k, def.type, e, { fromX: e.x, fromY: e.y });
          if (this.hurtLanded) this.knockPlayer(e.x, e.y, this.turtleArenaW() * T.bash.push * ((e.bphase || 0) >= 2 ? T.bash.p3 : 1), { ang: mv.ang, t: T.bash.slide }); // 쭉 밀려난다 (둥지 너비의 절반)
          this.emit({ t: 'turtleRam', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 6 }); this.emit({ t: 'shake', v: 5 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'breath': {
        if (e.windT > 0) return true;
        const B = T.breath, base = mv.face > 0 ? 0 : Math.PI; e.dir = mv.face;
        let da = Math.atan2((p.y - e.y) / BRY, p.x - (e.x + mv.face * B.mx)) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); // 그림의 납작한 부채 각으로 나를 따라 돈다
        mv.ang = base + clampSide(mv.ang + Math.max(-B.turn * DT, Math.min(B.turn * DT, da)) - base); // 바라보는 쪽 ±0.75 안에서만 따라 돈다
        const mx = e.x + mv.face * B.mx, my = e.y - B.my; // 입 (그림: 기술 장면의 입 끝 · tools/boss_cut.py lavaTurtle)
        const L = B.len * mv.big, len = Math.min(L, this.rayLen(mx, e.y, mv.ang, L));
        mv.len = len; mv.mx = mx; mv.my = my;
        if ((mv.tick -= DT) <= 0) {
          mv.tick = B.tick;
          hitAll((q) => { const dx = q.x - mx, dy = (q.y - e.y) / BRY, d = Math.hypot(dx, dy); if (d > len + (q.r || 5)) return false; let a = Math.atan2(dy, dx) - mv.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < B.arc * (mv.big > 1 ? 1.25 : 1) * 0.85 + ((q.r || 5) + 4) / Math.max(d, 20) || d < 10 * mv.big; }, // 그린 불꽃 부채(±0.85 arc · 세로 ×0.75, turtlefx turtleBreath)와 같게
            () => this.hurtPlayer(e.atk * B.k, def.type, e, { status: 'burn', fromX: e.x, fromY: e.y }));
        }
        this.emit({ t: 'turtleBreath', id: e.id, x: mx, y: my, ang: mv.ang, len, arc: B.arc * (mv.big > 1 ? 1.25 : 1), big: mv.big, dir: mv.face });
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'orbs': {
        if (!mv.done && e.windT <= 0) { // 몸에서 두 개가 반대쪽으로: 거북을 가운데 두고 나선으로 벌어진다
          mv.done = true; const O = T.orbs, n = O.n[Math.min(2, e.bphase || 0)], a0 = this.rng.range(0, Math.PI * 2), spin = this.rng.chance(0.5) ? 1 : -1;
          for (let i = 0; i < n; i++) {
            const a = a0 + (i / n) * Math.PI * 2;
            this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(a) * O.r0, y: e.y - 8 + Math.sin(a) * O.r0 * 0.7, vx: 0, vy: 0, life: O.life, dmg: e.atk * O.k, type: 'mag', status: 'burn', rad: O.rad, skind: 'lavaOrb', hitFx: 'lavaPop', color: '#ff7a1a', ghostWall: true,
              orbit: { a, r: O.r0, w: O.w * spin, vr: O.vr } });
          }
          this.emit({ t: 'turtleOrbs', x: e.x, y: e.y - 8 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'charge': {
        if (mv.t > mv.run) return true; // 몸을 만다
        e.windT = 0;
        const u = 1 - mv.t / mv.run, ease = Math.max(0.3, Math.min(1, u / 0.15));
        const sp = T.roll.speed * ease * DT, nx = e.x + Math.cos(mv.ang) * sp, ny = e.y + Math.sin(mv.ang) * sp;
        if (this.blocked(nx, ny, e.r) || (mv.went = (mv.went || 0) + sp) > mv.dist + 30) { // 벽에 부딪혔다: 몸이 풀리며 빈틈
          e.mv = null; const hard = this.turtleHard(nx, ny, e.r), rk = hard && this.rockNear(nx, ny, e.r); this.emit({ t: 'turtleCrash', x: e.x + Math.cos(mv.ang) * e.r, y: e.y + Math.sin(mv.ang) * e.r * 0.6, soft: !hard }); this.emit({ t: 'shake', v: hard ? 9 : 4 });
          if (rk) this.rockBreak(rk); if (hard) this.turtleFlip(e); else this.turtleGap(e, 0.4); // 진짜 벽 · 솟은 돌에 부딪혔을 때만 벌렁 뒤집힌다 (용암 도랑 · 몸끼리 막힌 것은 그냥 멈춘다 · 2026-12-16 사용자)
          return true;
        }
        e.x = nx; e.y = ny; e.moving = true;
        if (!mv.hit && u < 0.7) { let da = Math.atan2(p.y - e.y, p.x - e.x) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); mv.ang += Math.max(-0.9 * DT, Math.min(0.9 * DT, da)); } // 구르며 살짝 나를 따라 휜다
        if ((mv.dt = (mv.dt || 0) - DT) <= 0) { mv.dt = 0.045; this.emit({ t: 'turtleRoll', x: e.x - Math.cos(mv.ang) * e.r * 0.6, y: e.y, ang: mv.ang }); }
        if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + (p.r || 5) + 4) {
          mv.hit = true; this.hurtPlayer(e.atk * T.roll.k, def.type, e, { status: 'burn', fromX: e.x, fromY: e.y });
          if (this.hurtLanded) this.knockPlayer(e.x, e.y, T.roll.push, { ang: mv.ang + (Math.sin(Math.atan2(p.y - e.y, p.x - e.x) - mv.ang) >= 0 ? 0.9 : -0.9) }); // 옆으로 튕겨 낸다
          this.emit({ t: 'turtleRam', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 6 });
        }
        if (mv.t > 0) return true;
        e.mv = null; this.emit({ t: 'turtleCrash', x: e.x, y: e.y, soft: true }); return true;
      }
      case 'spikes': {
        if (!mv.done && e.windT <= 0) { // 앞발로 땅을 찍으면 내 자리부터 차례로 땅이 갈라진다
          mv.done = true; const S = T.spikes, ph = Math.min(2, e.bphase || 0), h = S.h[ph], drops = ph >= 1; // 2단계부터 키 1.5배 · 터지며 용암 방울
          this.emit({ t: 'turtleStomp', x: e.x, y: e.y }); this.emit({ t: 'shake', v: 3 });
          for (let i = 0; i < S.n[ph]; i++) {
            this.delayed.push({ t: i * S.gap, run: () => {
              if (e.dead) return;
              const q = i === 0 ? { x: this.player.x, y: this.player.y } : this.floorNear(this.player.x + this.rng.range(-70, 70), this.player.y + this.rng.range(-55, 55), 6);
              if (!q) return;
              this.emit({ t: 'turtleCrust', x: q.x, y: q.y, r: S.r, dur: S.tele });
              this.delayed.push({ t: S.tele, run: () => { // 붉은 가시가 솟는다
                if (e.dead) return;
                this.enemyArea(e, q.x, q.y, S.r, e.atk * S.k, 'mag', 'burn'); this.emit({ t: 'turtleSpike', x: q.x, y: q.y, r: S.r, dur: S.burst, h }); this.emit({ t: 'shake', v: 2 });
                this.delayed.push({ t: S.burst, run: () => { // 터지며 용암 방울을 사방으로
                  if (e.dead) return; const off = this.rng.range(0, Math.PI);
                  if (drops) for (let j = 0; j < S.drops; j++) { const a = off + (j / S.drops) * Math.PI * 2;
                    this.projs.push({ owner: 'e', src: e, x: q.x + Math.cos(a) * 4, y: q.y - 6 + Math.sin(a) * 3, vx: Math.cos(a) * S.dropSpeed, vy: Math.sin(a) * S.dropSpeed * 0.75, life: 0.7, dmg: e.atk * S.dropK, type: 'mag', status: 'burn', rad: 4, skind: 'lavaDrop', hitFx: 'lavaPop', color: '#ff5a1a' }); }
                  this.emit({ t: 'turtleBoom', x: q.x, y: q.y, r: S.r * 0.8, life: 1.4 });
                } });
              } });
            } });
          }
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'flip': { // 뒤집혀 버둥거린다 (마지막 0.4초는 몸을 뒤집어 일어선다)
        e.windT = 0;
        if (mv.t > 0) return true;
        e.mv = null; e.exposedT = 0; this.turtleGap(e); return true;
      }
      case 'shell': return this.turtleShell(e, p, mv);
      case 'rocks': {
        if (!mv.done && e.windT <= 0) { mv.done = true; this.turtleRocks(e); }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'bombs': {
        if (!mv.done && e.windT <= 0) { mv.done = true; this.turtleBombs(e); }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'crawl': {
        if (!mv.done && e.windT <= 0) { mv.done = true; const C = T.crawl, n = C.n[Math.min(2, e.bphase || 0)], a = Math.atan2(p.y - e.y, p.x - e.x);
          this.emit({ t: 'turtleStomp', x: e.x + e.dir * 18, y: e.y + 3 }); this.emit({ t: 'shake', v: 4 });
          for (let i = 0; i < n; i++) this.turtleCrawl(e, a + (n > 1 ? (i ? 0.7 : -0.7) : 0)); }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'inhale': {
        const I = T.inhale, mx = e.x + mv.face * T.breath.mx, my = e.y - T.breath.my; e.dir = mv.face;
        if (e.windT > 0) { // 빨아들인다: 앞쪽(바라보는 쪽)에 있으면 입으로 끌려온다 (거슬러 걸으면 버틸 수 있다)
          for (const q of this.coTargets()) { const dx = mx - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy) || 1;
            if (d > I.range || d < e.r + 4 || Math.sign(q.x - e.x) !== mv.face) continue;
            const k = I.pull * (1 - d / I.range * 0.5) * DT; if (!this.blocked(q.x + dx / d * k, q.y + dy / d * k, q.r || 4)) { q.x += dx / d * k; q.y += dy / d * k; } }
          return true;
        }
        if (!mv.done) { mv.done = true; // 뱉는다: 큰 불덩이 (바라보는 쪽 ±0.75 안에서 나를 겨눈다)
          const base = mv.face > 0 ? 0 : Math.PI, a = base + clampSide(Math.atan2(p.y - my, p.x - mx) - base);
          this.projs.push({ owner: 'e', src: e, x: mx, y: my, vx: Math.cos(a) * I.speed, vy: Math.sin(a) * I.speed, life: I.life, dmg: e.atk * I.k / 1.2, type: 'mag', status: 'burn', rad: I.rad, skind: 'lavaBall', color: '#ff7a1a',
            burstOnly: true, burst: I.burst, burstFx: 'turtleBoom', onEnd: (pr) => { for (let i = 0; i < I.pools; i++) { const b = i * 2.1 + this.rng.range(0, 1), q = this.floorNear(pr.x + Math.cos(b) * 22, pr.y + Math.sin(b) * 16, 6); if (q) (this.ooze ||= []).push({ x: q.x, y: q.y, r: 14, t: 3.5, max: 3.5, tick: 0, atk: e.atk, lava: true }); } } });
          this.emit({ t: 'turtleSpit', id: e.id, x: mx, y: my, ang: a }); this.emit({ t: 'shake', v: 3 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
    }
    e.mv = null; return false;
  },
  turtleFlip(e) {
    const F = T.flip; e.mv = { k: 'flip', own: 'turtle', t: F.t + F.up, up: F.up }; e.windT = 0; e.takeK = 0;
    e.exposedT = F.t; e.exposeMul = F.mul;
    this.emit({ t: 'turtleFlip', id: e.id, x: e.x, y: e.y }); this.emit({ t: 'shake', v: 6 });
  },
  // 등딱지 날기: 벽 · 기둥 · 솟은 돌 · 용암 가장자리에 부딪히면 튕긴다 (슈퍼마리오 등딱지처럼 곧게)
  turtleShell(e, p, mv) {
    const H = T.shell, def = e.def;
    if (mv.ph === 'in') { if (mv.t > H.fly + H.out) return true; mv.ph = 'fly'; this.emit({ t: 'shake', v: 3 }); }
    if (mv.ph === 'fly') {
      if (mv.t <= H.out) { mv.ph = 'out'; this.emit({ t: 'turtleShellOut', id: e.id, x: e.x, y: e.y }); return true; }
      const u = Math.min(1, (H.tin + H.fly + H.out - mv.t - H.tin) / 0.2), sp = H.speed * (0.4 + 0.6 * u) * DT;
      let vx = Math.cos(mv.ang) * sp, vy = Math.sin(mv.ang) * sp, bounced = false;
      const wall = (x, y) => this.blocked(x, y, e.r) || this.turtleLava(x, y, e.r);
      if (wall(e.x + vx, e.y)) { vx = -vx; bounced = true; } else e.x += vx;
      if (wall(e.x, e.y + vy)) { vy = -vy; bounced = true; } else e.y += vy;
      if (bounced) { const pl = this.player, toMe = Math.atan2(pl.y - e.y, pl.x - e.x) + this.rng.range(-H.skew, H.skew); // 튕기면 내 쪽으로 (2026-12-16 사용자) · 그쪽이 막혔으면 그냥 되튄다
        mv.ang = !wall(e.x + Math.cos(toMe) * (e.r + 4), e.y + Math.sin(toMe) * (e.r + 4)) ? toMe : Math.atan2(vy, vx); this.emit({ t: 'turtleBounce', x: e.x + Math.cos(mv.ang) * -e.r, y: e.y + Math.sin(mv.ang) * -e.r * 0.6 }); this.emit({ t: 'shake', v: 3 }); } // 조금 비껴 튕긴다 (같은 줄만 오가지 않게)
      e.moving = true; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      if ((mv.dt = (mv.dt || 0) - DT) <= 0) { mv.dt = 0.055; this.emit({ t: 'turtleRoll', x: e.x - Math.cos(mv.ang) * e.r * 0.6, y: e.y, ang: mv.ang }); }
      for (const q of this.coTargets()) {
        if (Math.hypot(q.x - e.x, q.y - e.y) > e.r + (q.r || 5) + 3 || this.t - (mv.hitT.get(q) ?? -9) < H.again) continue;
        mv.hitT.set(q, this.t); const prev = this.coTgt; this.coTgt = q === this.player ? null : q;
        this.hurtPlayer(e.atk * H.k, def.type, e, { status: 'burn', fromX: e.x, fromY: e.y });
        if (q === this.player && this.hurtLanded) this.knockPlayer(e.x, e.y, H.push, { ang: mv.ang + (Math.sin(Math.atan2(q.y - e.y, q.x - e.x) - mv.ang) >= 0 ? 1.1 : -1.1) }); // 옆으로 튕겨 낸다
        this.coTgt = prev; this.emit({ t: 'turtleRam', x: (e.x + q.x) / 2, y: (e.y + q.y) / 2 - 6 });
      }
      return true;
    }
    if (mv.t > 0) return true; // 나온다
    e.mv = null; e.takeK = 0; this.turtleGap(e, 0.5); return true;
  },
  turtleLava(x, y, r) { // 둘레에 용암이 있나 (등딱지는 용암 도랑으로 넘어가지 않고 튕긴다)
    for (const [ox, oy] of [[-r, 0], [r, 0], [0, -r], [0, r]]) { const t = this.tileAt(x + ox, y + oy); if (t === T_LIQUID) return true; }
    return false;
  },
  // 돌 솟기 (2026-12-16 사용자): 먼저 솟은 돌은 땅속으로 · 큰 돌(2×2칸) 하나가 내 발밑에서 솟는다 (흙빛 예고 0.8초) · 솟은 돌은 남아 벽
  turtleRocks(e) {
    const R = T.rocks, pl = this.player, tw = this.tw;
    this.rocksSink(); this.emit({ t: 'turtleStomp', x: e.x, y: e.y + 4 }); this.emit({ t: 'shake', v: 3 });
    const floor = (tx, ty) => tx >= 1 && ty >= 1 && tx < tw - 1 && ty < this.th - 1 && this.tiles[ty * tw + tx] === T_FLOOR;
    const spotAt = () => { // 내가 선 자리를 가장 많이 덮는 2×2 (네 칸 모두 땅 · 거북 몸과 겹치지 않게)
      const fx = pl.x / TILE - 0.5, fy = pl.y / TILE - 0.5, bx = Math.floor(fx), by = Math.floor(fy);
      const cands = [[bx, by], [bx - 1, by], [bx, by - 1], [bx - 1, by - 1], [bx + 1, by], [bx, by + 1]]
        .map(([tx, ty]) => ({ tx, ty, cx: (tx + 1) * TILE, cy: (ty + 1) * TILE })).sort((u, v) => Math.hypot(u.cx - pl.x, u.cy - pl.y) - Math.hypot(v.cx - pl.x, v.cy - pl.y));
      return cands.find((c) => floor(c.tx, c.ty) && floor(c.tx + 1, c.ty) && floor(c.tx, c.ty + 1) && floor(c.tx + 1, c.ty + 1) && Math.hypot(c.cx - e.x, c.cy - e.y) > e.r + TILE + 4) || null;
    };
    const spot = spotAt(); if (spot) this.rockRaise(e, spot, R.tele);
  },
  rocksSink() { for (const rk of new Set(this.rocks?.values() || [])) if (rk.st !== 'sink') { rk.st = 'sink'; rk.k = 0; this.emit({ t: 'turtleSink', x: rk.x, y: rk.y }); } }, // 먼저 솟은 돌은 땅속으로
  rockSpot(x, y, e) { // (x, y) 에 가장 가까운 2×2칸 땅 (거북 몸 · 먼저 정한 자리와 겹치지 않게)
    const tw = this.tw, ok = (tx, ty) => tx >= 1 && ty >= 1 && tx < tw - 1 && ty < this.th - 1 && this.tiles[ty * tw + tx] === T_FLOOR, bx = Math.round(x / TILE) - 1, by = Math.round(y / TILE) - 1; let best = null, bd = 1e9;
    for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) { const tx = bx + ox, ty = by + oy, cx = (tx + 1) * TILE, cy = (ty + 1) * TILE, d = Math.hypot(cx - x, cy - y); if (d < bd && ok(tx, ty) && ok(tx + 1, ty) && ok(tx, ty + 1) && ok(tx + 1, ty + 1) && Math.hypot(cx - e.x, cy - e.y) > e.r + TILE + 4) { bd = d; best = { tx, ty, cx, cy }; } }
    return best;
  },
  rockRaise(e, spot, tele) { // 땅이 차갑게 갈라지다가 검보라 돌이 솟는다 (그 자리에 있으면 피해 · 밀려난다)
    const R = T.rocks, tw = this.tw; this.emit({ t: 'turtleHeave', x: spot.cx, y: spot.cy, dur: tele });
    this.delayed.push({ t: tele, run: () => {
      if (e.dead || Math.hypot(spot.cx - e.x, spot.cy - e.y) < e.r + TILE) return; // 그새 거북이 그 자리로 왔으면 안 솟는다
      for (const q of this.coTargets()) if (Math.abs(q.x - spot.cx) < TILE + (q.r || 5) && Math.abs(q.y - spot.cy) < TILE + (q.r || 5)) {
        const prev = this.coTgt; this.coTgt = q === this.player ? null : q; this.hurtPlayer(e.atk * R.k, 'phys', e, { fromX: spot.cx, fromY: spot.cy + 6 }); this.coTgt = prev;
      }
      const keys = [0, 1].flatMap((oy) => [0, 1].map((ox) => (spot.ty + oy) * tw + spot.tx + ox));
      const rk = { i: keys[0], keys, x: spot.cx, y: spot.cy, st: 'rise', k: 0, big: true, seed: (keys[0] * 7919) % 997 };
      for (const k of keys) (this.rocks ||= new Map()).set(k, rk);
      this.turtleUnstick(spot.cx, spot.cy, TILE);
      this.emit({ t: 'turtleRise', x: spot.cx, y: spot.cy }); this.emit({ t: 'shake', v: 5 });
    } });
  },
  rockNear(x, y, r) { for (const rk of new Set(this.rocks?.values() || [])) if (rk.st !== 'sink' && Math.abs(rk.x - x) < TILE + r + 3 && Math.abs(rk.y - y) < TILE + r + 3) return rk; return null; },
  rockBreak(rk) { for (const k of rk.keys || [rk.i]) if (this.rocks.get(k) === rk) this.rocks.delete(k); this.emit({ t: 'turtleShatter', x: rk.x, y: rk.y }); }, // 거북이 처박혀 돌이 박살 난다
  // 화산탄: 등딱지 틈에서 용암 덩이가 하늘로 솟아 차례로 떨어진다 (첫 덩이는 내 자리 · 나머지는 내 둘레 땅)
  turtleBombs(e) {
    const B = T.bombs, ph = Math.min(2, e.bphase || 0);
    for (let i = 0; i < B.n[ph]; i++) this.delayed.push({ t: i * B.gap, run: () => {
      if (e.dead) return; const pl = this.player;
      const q = i === 0 ? { x: pl.x, y: pl.y } : this.floorNear(pl.x + this.rng.range(-B.spread, B.spread), pl.y + this.rng.range(-B.spread * 0.7, B.spread * 0.7), 6);
      if (!q) return;
      this.emit({ t: 'turtleShade', x: q.x, y: q.y, r: B.r, dur: B.fly }); this.emit({ t: 'turtleBomb', x0: e.x + this.rng.range(-8, 8), y0: e.y - 20, x1: q.x, y1: q.y, dur: B.fly, h: B.h });
      this.delayed.push({ t: B.fly, run: () => {
        if (e.dead) return;
        this.enemyArea(e, q.x, q.y, B.r, e.atk * B.k, 'mag', 'burn');
        if (this.tileAt(q.x, q.y) === T_FLOOR) (this.ooze ||= []).push({ x: q.x, y: q.y, r: B.poolR, t: B.poolT, max: B.poolT, tick: 0, atk: e.atk, lava: true });
        this.emit({ t: 'turtleBoom', x: q.x, y: q.y, r: B.r, life: 1.4 }); this.emit({ t: 'shake', v: 3 });
      } });
    } });
  },
  // 기어오는 균열: 붉은 금이 땅을 기어 나를 쫓는다 (천천히 돈다) · 나에게 닿거나 벽 · 용암에 막히거나 시간이 다하면 그 자리에서 터진다
  turtleCrawl(e, ang) {
    const C = T.crawl, id = (this.mtId = (this.mtId || 0) + 1), c = { x: e.x + Math.cos(ang) * (e.r + 6), y: e.y + 4 + Math.sin(ang) * (e.r + 6) * 0.7, ang, life: C.life };
    const boom = () => { this.enemyArea(e, c.x, c.y, C.r, e.atk * C.k, 'mag', 'burn'); this.emit({ t: 'turtleBoom', x: c.x, y: c.y, r: C.r }); this.emit({ t: 'shake', v: 4 }); };
    const step = () => {
      if (e.dead) return;
      const pl = this.player; let da = Math.atan2(pl.y - c.y, pl.x - c.x) - c.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      c.ang += Math.max(-C.turn * C.step, Math.min(C.turn * C.step, da));
      const nx = c.x + Math.cos(c.ang) * C.speed * C.step, ny = c.y + Math.sin(c.ang) * C.speed * C.step;
      c.life -= C.step;
      if (this.tileAt(nx, ny) !== T_FLOOR || this.rockAt(nx, ny) || c.life <= 0) { boom(); return; }
      this.emit({ t: 'turtleCrawl', id, x1: c.x, y1: c.y, x2: nx, y2: ny });
      c.x = nx; c.y = ny;
      if (this.coTargets().some((q) => Math.hypot(q.x - c.x, q.y - c.y) < 12 + (q.r || 5))) { boom(); return; }
      this.delayed.push({ t: C.step, run: step });
    };
    this.delayed.push({ t: C.step, run: step });
  },
  turtleUnstick(x, y, half = TILE / 2) { // 돌이 솟은 칸에 있던 것은 가장 가까운 빈 땅으로 밀려난다 (돌 속에 갇히지 않게)
    const list = [this.player, ...(this.allies || []), ...this.enemies.filter((q) => !q.dead)];
    for (const q of list) {
      if (!q || Math.abs(q.x - x) > half + (q.r || 5) || Math.abs(q.y - y) > half + (q.r || 5) || !this.blocked(q.x, q.y, Math.max(3, (q.r || 5) - 1))) continue;
      const a0 = Math.atan2(q.y - y, q.x - x);
      for (let d = 6; d <= 80; d += 4) { let ok = null; for (let k = 0; k < 16 && !ok; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, tx = q.x + Math.cos(a) * d, ty = q.y + Math.sin(a) * d; if (!this.blocked(tx, ty, Math.max(3, (q.r || 5) - 1)) && this.tileAt(tx, ty) !== T_LIQUID) ok = { x: tx, y: ty }; } if (ok) { q.x = ok.x; q.y = ok.y; break; } }
    }
  },
  // 솟은 돌: 솟는 중 · 서 있음 · 가라앉는 중 (가라앉기 시작하면 더는 막지 않는다) · 거북이 쓰러지면 모두 가라앉는다
  updateRocks() {
    const R = T.rocks, rocks = this.rocks; if (!rocks?.size) return;
    const owner = this.enemies.find((q) => q.def?.ownKit === 'turtle');
    for (const rk of new Set(rocks.values())) { // 큰 돌은 네 칸이 같은 돌 하나
      rk.k += DT; if (rk.hotT > 0) rk.hotT -= DT;
      if (rk.st === 'rise' && rk.k >= R.rise) { rk.st = 'up'; rk.k = 0; }
      if (rk.st !== 'sink' && (!owner || owner.dead)) { rk.st = 'sink'; rk.k = 0; }
      if (rk.st === 'sink' && rk.k >= R.sink) for (const k of rk.keys || [rk.i]) if (rocks.get(k) === rk) rocks.delete(k);
    }
  },
  rockAt(px, py) { const rk = this.rocks?.get(Math.floor(py / TILE) * this.tw + Math.floor(px / TILE)); return !!rk && rk.st !== 'sink'; },
  turtleArenaW() { return Math.max(160, Math.min(520, (this.tw - 12) * TILE)); }, // 둥지 바닥 너비 (용암 도랑 안 · sim/climbmap.js lavaTurtle · 들판에서는 520까지)
  // 화염구슬: 거북(살아 있으면 지금 자리)을 가운데 두고 나선으로 돈다 (world.js 탄 움직임에서 부른다)
  turtleOrbit(pr) {
    const O = pr.orbit, c = pr.src && !pr.src.dead ? pr.src : null;
    if (!c) { pr.life = 0; return; }
    O.a += O.w * DT; O.r += O.vr * DT;
    const nx = c.x + Math.cos(O.a) * O.r, ny = c.y - 8 + Math.sin(O.a) * O.r * 0.7;
    pr.vx = (nx - pr.x) / DT; pr.vy = (ny - pr.y) / DT; // 이번 틱의 움직임 (맞을 때 밀리는 쪽)
  },
};

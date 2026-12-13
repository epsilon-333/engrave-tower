// 용암 거북 (25층 수호자 lavaTurtle): 거리와 상황에 맞춰 기술을 고른다 (data/monsters.js lavaTurtle.ownKit = 'turtle')
//   가까이: 땅 내려치기 · 몸통박치기 · 용암 브레스 / 가운데: 용암 브레스 · 화염구슬 · 용암 가시 / 멀리: 구르기 · 용암 가시 · 화염구슬
//   땅 내려치기 = 앞발을 들었다 내려찍어 앞쪽 둘레 / 몸통박치기 = 짧게 들이받아 둥지 너비의 절반만큼 쭉 밀어낸다 (3단계 ×1.3)
//   용암 브레스 = 입에서 앞쪽 부채꼴로 1.4초 뿜으며 바라보는 쪽 안에서 천천히 나를 따라 돈다 (3단계 크기 ×1.5)
//   화염구슬 = 몸에서 나와 거북을 가운데 두고 나선으로 돌며 벌어진다 (단계마다 둘 · 넷 · 여섯) / 구르기 = 몸을 말아 일직선으로 굴러온다 · 벽에 부딪히면 2초 빈틈
//   용암 가시 = 내 자리부터 차례로 땅이 붉게 갈라지고 붉은 가시가 솟았다가 터진다 (다섯 · 3단계 여덟 · 2단계부터 키 1.5배 · 터지며 용암 방울을 사방으로)
//   (2026-12-11 사용자) 구르다 벽 · 기둥 · 솟은 돌에 부딪히면 뒤집혀 3초 버둥거린다 (받는 피해 ×1.5) / 등딱지 날기 = 등딱지 속으로 들어가 벽 · 돌 · 용암 가장자리에 튕기며 날아다닌다 (받는 피해 -30%)
//   돌 솟기 = 땅이 갈라진 자리에서 돌기둥이 솟는다 · 그 자리에 있으면 피해 · 솟은 돌은 남아 벽이 된다 (world.rocks · solid) · 다시 쓰면 먼저 솟은 돌은 땅속으로 · 용암에는 안 솟는다
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT } from './world.js';
import { TILE, T_FLOOR, T_LIQUID } from './mapgen.js';
const clampSide = (a) => { a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-TURTLE.breath.side, Math.min(TURTLE.breath.side, a)); };

export const TURTLE = {
  near: 64, far: 150, gap: [1.3, 2.1],
  slam: { wind: 0.6, after: 0.3, r: 56, front: 18, k: 1.5 },                    // 땅 내려치기: 앞쪽 18에 둘레 56 · 공격력 150%
  bash: { wind: 0.45, run: 0.28, dist: 56, k: 1.3, push: 0.5, slide: 0.6, p3: 1.3 }, // 몸통박치기: 0.28초에 56 들이받고 둥지 너비의 절반을 0.6초 미끄러지게 밀어낸다 (3단계 ×1.3)
  breath: { wind: 0.55, dur: 1.4, len: 120, arc: 0.42, tick: 0.2, k: 0.4, turn: 0.8, cd: 8, side: 0.75, mx: 21, my: 9, p3: 1.5 }, // 용암 브레스: 입에서 앞 부채꼴 · 0.2초마다 40% · 화상 · 초당 0.8라디안 따라 돈다 (바라보는 쪽 ±0.75까지) · 3단계 크기 ×1.5
  orbs: { n: [2, 4, 6], wind: 0.5, life: 4.2, r0: 12, vr: 30, w: 2.4, rad: 7, k: 1.0, cd: 9 },  // 화염구슬: 단계마다 둘 · 넷 · 여섯 · 초당 2.4라디안 돌며 초당 30씩 벌어진다
  roll: { wind: 0.7, run: 1.2, speed: 250, k: 1.6, push: 90, cd: 10 },            // 구르기: 초속 250 · 벽 · 기둥 · 돌에 부딪히면 뒤집힌다 (flip)
  flip: { t: 3, up: 0.4, mul: 1.5 },                                               // 뒤집혀 버둥: 3초 · 받는 피해 ×1.5 · 몸 뒤집기 0.4초
  shell: { tin: 0.45, fly: 3.4, out: 0.4, speed: 250, skew: 0.3, k: 1.4, push: 70, again: 0.6, take: 0.7, cd: 11 }, // 등딱지 날기: 0.45초 들어가 3.4초 튕기며 날고(튕길 때마다 조금 비껴 사방으로) 0.4초 나온다 · 받는 피해 -30% · 같은 상대는 0.6초에 한 번
  rocks: { n: [4, 5, 6], gap: 0.14, tele: 0.85, rise: 0.22, k: 1.2, spread: 80, sink: 0.5, cd: 12 }, // 돌 솟기: 넷 · 다섯 · 여섯 · 첫 돌은 내 자리 · 0.85초 예고 · 다시 쓰면 먼저 솟은 돌은 0.5초에 가라앉는다
  // 근접 대비 (2026-12-13 사용자): 내가 60 안에 3초 넘게 붙어 있으면 이것부터
  melee: { r: 60, t: 3 },
  erupt: { wind: 0.8, r: 64, k: 1.3, push: 70, pools: 5, poolR: 22, poolD: 54, poolT: 5, cd: 10 }, // 껍질 분출: 등딱지에서 용암이 터져 둘레를 밀어내고 용암 웅덩이 다섯
  spikes: { n: [5, 5, 8], h: [1, 1.5, 1.5], gap: 0.28, tele: 0.85, r: 18, k: 1.3, burst: 0.45, drops: 8, dropK: 0.5, dropSpeed: 120, cd: 9 }, // 용암 가시: 다섯(3단계 여덟) · 0.85초 예고 · 솟고 0.45초 뒤 터진다 · 2단계부터 키 1.5배 · 터지며 방울 여덟
};
const T = TURTLE;

export const TurtleMethods = {
  turtleTimers(e) {
    const K = (e.tk ||= { cd: { breath: 3, orbs: 4, roll: 2, spikes: 2, shell: 5, rocks: 4, erupt: 3 }, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    if (!e.mv) { e.jumpH = 0; e.takeK = 0; } // 기술이 끊기면(단계 바뀜 등) 등딱지 방어도 끝
    return K;
  },
  turtleGap(e) { const [a, b] = T.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); },
  turtlePick(e, p, dist) {
    const K = e.tk;
    K.meleeT = dist < T.melee.r ? (K.meleeT || 0) + DT : 0;
    if (e.windT > 0) return false;
    if (K.meleeT > T.melee.t && K.cd.erupt <= 0) { K.meleeT = 0; return this.turtleStart(e, p, 'erupt'); } // 붙어서 치기만 하면
    if ((e.mvCd ??= 1.2) > 0) { e.mvCd -= DT; return false; }
    if (dist > 320) return false;
    const can = (k) => K.cd[k] <= 0, aim = Math.atan2(p.y - e.y, p.x - e.x), pool = [];
    if (dist < T.near) { pool.push('slam', 'slam', 'bash'); if (can('breath')) pool.push('breath'); if (can('shell')) pool.push('shell'); }
    else if (dist < T.far) { if (can('breath')) pool.push('breath', 'breath'); if (can('orbs')) pool.push('orbs'); if (can('spikes')) pool.push('spikes'); if (can('shell')) pool.push('shell'); if (can('rocks')) pool.push('rocks'); if (dist < 110) pool.push('bash'); else if (can('roll')) pool.push('charge'); }
    else {
      if (can('spikes')) pool.push('spikes'); if (can('orbs')) pool.push('orbs'); if (can('rocks')) pool.push('rocks', 'rocks');
      if (can('roll')) pool.push('charge', 'charge', 'charge'); // 구르기: 멀면 가장 자주 (기둥 · 벽 · 솟은 돌에 막히면 부딪혀 뒤집힌다)
    }
    if (!pool.length) return false;
    return this.turtleStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  turtleStart(e, p, k) {
    const K = e.tk || this.turtleTimers(e), aim = Math.atan2(p.y - e.y, p.x - e.x);
    this.turtleGap(e); e.dir = Math.cos(aim) >= 0 ? 1 : -1;
    switch (k) {
      case 'slam': { const fx = e.x + Math.cos(aim) * T.slam.front, fy = e.y + Math.sin(aim) * T.slam.front * 0.7;
        e.mv = { k, own: 'turtle', t: T.slam.wind + T.slam.after, ang: aim, fx, fy }; e.windT = e.windMax = T.slam.wind; this.emit({ t: 'windup', id: e.id });
        this.emit({ t: 'telegraphCircle', x: fx, y: fy, r: T.slam.r, dur: T.slam.wind }); return true; }
      case 'bash':
        e.mv = { k, own: 'turtle', t: T.bash.wind + T.bash.run, run: T.bash.run, ang: aim, dist: Math.max(10, Math.min(T.bash.dist, this.bodyRay(e, aim, T.bash.dist))) }; e.windT = e.windMax = T.bash.wind; this.mobPose(e, 'crouch', T.bash.wind); return true;
      case 'breath': { K.cd.breath = T.breath.cd; const face = e.dir, base = face > 0 ? 0 : Math.PI; // 브레스는 언제나 입에서 · 바라보는 쪽으로만 (돌아서지 않는다)
        e.mv = { k, own: 'turtle', t: T.breath.wind + T.breath.dur, face, ang: base + clampSide(aim - base), tick: 0, big: (e.bphase || 0) >= 2 ? T.breath.p3 : 1 }; e.windT = e.windMax = T.breath.wind;
        this.emit({ t: 'turtleRoar', id: e.id, x: e.x + face * T.breath.mx, y: e.y - T.breath.my, breath: true }); return true; }
      case 'orbs': K.cd.orbs = T.orbs.cd;
        e.mv = { k, own: 'turtle', t: T.orbs.wind + 0.3 }; e.windT = e.windMax = T.orbs.wind; this.emit({ t: 'turtleRoar', id: e.id, x: e.x, y: e.y, soft: true }); return true;
      case 'charge': { K.cd.roll = T.roll.cd; // 구르기 (이름이 charge라야 그림이 말린 몸 · 달리기로 넘어간다)
        const run = Math.max(40, this.bodyRay(e, aim, T.roll.speed * T.roll.run));
        e.mv = { k, own: 'turtle', t: T.roll.wind + T.roll.run, run: T.roll.run, ang: aim, dist: run }; e.windT = e.windMax = T.roll.wind;
        this.emit({ t: 'turtleRollTele', x1: e.x, y1: e.y + 2, x2: e.x + Math.cos(aim) * (run + e.r), y2: e.y + 2 + Math.sin(aim) * (run + e.r), dur: T.roll.wind, w: e.r * 2 }); return true; } // 예고: 구를 길이 달아오른다 (render/turtlefx.js)
      case 'spikes': K.cd.spikes = T.spikes.cd;
        e.mv = { k, own: 'turtle', t: 0.9 }; e.windT = e.windMax = 0.35; return true;
      case 'shell': { K.cd.shell = T.shell.cd; const H = T.shell; // 등딱지 속으로 → 나를 향해 날아간다
        e.mv = { k, own: 'turtle', t: H.tin + H.fly + H.out, T: H.tin + H.fly + H.out, tin: H.tin, out: H.out, ph: 'in', ang: aim, hitT: new Map() }; e.takeK = H.take; this.emit({ t: 'turtleShellIn', id: e.id, x: e.x, y: e.y }); return true; }
      case 'erupt': K.cd.erupt = T.erupt.cd;
        e.mv = { k, own: 'turtle', t: T.erupt.wind + 0.3 }; e.windT = e.windMax = T.erupt.wind; this.mobPose(e, 'crouch', T.erupt.wind);
        this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: T.erupt.r, dur: T.erupt.wind }); this.emit({ t: 'turtleRoar', id: e.id, x: e.x, y: e.y, soft: true }); return true;
      case 'rocks': K.cd.rocks = T.rocks.cd;
        e.mv = { k, own: 'turtle', t: 0.9 }; e.windT = e.windMax = 0.35; return true;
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
          hitAll((q) => Math.hypot(q.x - e.x, q.y - e.y) < U.r + (q.r || 5), (q) => { this.hurtPlayer(e.atk * U.k, def.type, e, { fromX: e.x, fromY: e.y, status: 'burn' }); if (q === this.player && this.hurtLanded) this.knockPlayer(e.x, e.y, U.push); });
          const a0 = this.rng.range(0, Math.PI * 2);
          for (let i = 0; i < U.pools; i++) { const a = a0 + (i / U.pools) * Math.PI * 2, q = this.floorNear(e.x + Math.cos(a) * U.poolD, e.y + Math.sin(a) * U.poolD * 0.75, 6); if (q) (this.ooze ||= []).push({ x: q.x, y: q.y, r: U.poolR, t: U.poolT, max: U.poolT, tick: 0, atk: e.atk, lava: true }); }
          this.emit({ t: 'turtleSlam', x: e.x, y: e.y, r: U.r }); this.emit({ t: 'shake', v: 6 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id }); }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'slam': {
        if (!mv.done && mv.t <= T.slam.after) {
          mv.done = true;
          hitAll((q) => Math.hypot(q.x - mv.fx, q.y - mv.fy) < T.slam.r + (q.r || 5), () => this.hurtPlayer(e.atk * T.slam.k, def.type, e, { fromX: e.x, fromY: e.y }));
          this.emit({ t: 'turtleSlam', x: mv.fx, y: mv.fy, r: T.slam.r }); this.emit({ t: 'shake', v: 6 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'bash': {
        if (mv.t > mv.run) return true;
        const sp = mv.dist / mv.run * DT, nx = e.x + Math.cos(mv.ang) * sp, ny = e.y + Math.sin(mv.ang) * sp;
        if (!this.blocked(nx, ny, e.r)) { e.x = nx; e.y = ny; e.moving = true; }
        if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + (p.r || 5) + 4) {
          mv.hit = true; this.hurtPlayer(e.atk * T.bash.k, def.type, e, { fromX: e.x, fromY: e.y });
          if (this.hurtLanded) this.knockPlayer(e.x, e.y, this.turtleArenaW() * T.bash.push * ((e.bphase || 0) >= 2 ? T.bash.p3 : 1), { ang: mv.ang, t: T.bash.slide }); // 쭉 밀려난다 (둥지 너비의 절반)
          this.emit({ t: 'golemImpact', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 6 }); this.emit({ t: 'shake', v: 5 });
        }
        if (mv.t > 0) return true;
        e.mv = null; return true;
      }
      case 'breath': {
        if (e.windT > 0) return true;
        const B = T.breath, base = mv.face > 0 ? 0 : Math.PI; e.dir = mv.face;
        let da = Math.atan2(p.y - e.y, p.x - e.x) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        mv.ang = base + clampSide(mv.ang + Math.max(-B.turn * DT, Math.min(B.turn * DT, da)) - base); // 바라보는 쪽 ±0.75 안에서만 따라 돈다
        const mx = e.x + mv.face * B.mx, my = e.y - B.my; // 입 (그림: 기술 장면의 입 끝 · tools/boss_cut.py lavaTurtle)
        const L = B.len * mv.big, len = Math.min(L, this.rayLen(mx, e.y, mv.ang, L));
        mv.len = len; mv.mx = mx; mv.my = my;
        if ((mv.tick -= DT) <= 0) {
          mv.tick = B.tick;
          hitAll((q) => { const dx = q.x - mx, dy = q.y - e.y, d = Math.hypot(dx, dy); if (d > len + (q.r || 5)) return false; let a = Math.atan2(dy, dx) - mv.ang; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < B.arc * (mv.big > 1 ? 1.25 : 1) || d < 10 * mv.big; },
            () => this.hurtPlayer(e.atk * B.k, def.type, e, { status: 'burn', fromX: e.x, fromY: e.y }));
        }
        this.emit({ t: 'turtleBreath', x: mx, y: my, ang: mv.ang, len, arc: B.arc * (mv.big > 1 ? 1.25 : 1), big: mv.big, dir: mv.face });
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
          e.mv = null; this.emit({ t: 'collide', x: e.x + Math.cos(mv.ang) * e.r, y: e.y + Math.sin(mv.ang) * e.r, wall: true }); this.emit({ t: 'turtleCrash', x: e.x + Math.cos(mv.ang) * e.r, y: e.y }); this.emit({ t: 'shake', v: 6 });
          if (this.blocked(nx, ny, e.r)) this.turtleFlip(e); // 벽 · 기둥 · 솟은 돌에 부딪혔다: 벌렁 뒤집힌다
          return true;
        }
        e.x = nx; e.y = ny; e.moving = true;
        if ((mv.dt = (mv.dt || 0) - DT) <= 0) { mv.dt = 0.05; this.emit({ t: 'golemDust', x: e.x - Math.cos(mv.ang) * e.r, y: e.y, ang: mv.ang, roll: true }); this.emit({ t: 'turtleEmber', x: e.x, y: e.y }); }
        if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + (p.r || 5) + 4) {
          mv.hit = true; this.hurtPlayer(e.atk * T.roll.k, def.type, e, { status: 'burn', fromX: e.x, fromY: e.y });
          if (this.hurtLanded) this.knockPlayer(e.x, e.y, T.roll.push, { ang: mv.ang + (Math.sin(Math.atan2(p.y - e.y, p.x - e.x) - mv.ang) >= 0 ? 0.9 : -0.9) }); // 옆으로 튕겨 낸다
          this.emit({ t: 'golemImpact', x: (e.x + p.x) / 2, y: (e.y + p.y) / 2 - 6 });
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
              this.emit({ t: 'turtleSpikeTele', x: q.x, y: q.y, r: S.r, dur: S.tele }); this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: S.r, dur: S.tele });
              this.delayed.push({ t: S.tele, run: () => { // 붉은 가시가 솟는다
                if (e.dead) return;
                this.enemyArea(e, q.x, q.y, S.r, e.atk * S.k, 'mag', 'burn'); this.emit({ t: 'turtleSpike', x: q.x, y: q.y, r: S.r, dur: S.burst, h }); this.emit({ t: 'shake', v: 2 });
                this.delayed.push({ t: S.burst, run: () => { // 터지며 용암 방울을 사방으로
                  if (e.dead) return; const off = this.rng.range(0, Math.PI);
                  if (drops) for (let j = 0; j < S.drops; j++) { const a = off + (j / S.drops) * Math.PI * 2;
                    this.projs.push({ owner: 'e', src: e, x: q.x + Math.cos(a) * 4, y: q.y - 6 + Math.sin(a) * 3, vx: Math.cos(a) * S.dropSpeed, vy: Math.sin(a) * S.dropSpeed * 0.75, life: 0.7, dmg: e.atk * S.dropK, type: 'mag', status: 'burn', rad: 4, skind: 'lavaDrop', hitFx: 'lavaPop', color: '#ff5a1a' }); }
                  this.emit({ t: 'turtleSpikeBurst', x: q.x, y: q.y, r: S.r, h, drops });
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
    }
    e.mv = null; return false;
  },
  turtleFlip(e) {
    const F = T.flip; e.mv = { k: 'flip', own: 'turtle', t: F.t + F.up, up: F.up }; e.windT = 0; e.takeK = 0;
    e.exposedT = F.t; e.exposeMul = F.mul;
    this.emit({ t: 'text', x: e.x, y: e.y - 34, text: '약점!', color: '#ffe066' }); this.emit({ t: 'turtleFlip', id: e.id, x: e.x, y: e.y }); this.emit({ t: 'shake', v: 6 });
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
      if (bounced) { mv.ang = Math.atan2(vy, vx) + this.rng.range(-H.skew, H.skew); this.emit({ t: 'turtleShellBounce', x: e.x + Math.cos(mv.ang) * -e.r, y: e.y }); this.emit({ t: 'shake', v: 3 }); } // 조금 비껴 튕긴다 (같은 줄만 오가지 않게)
      e.moving = true; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
      if ((mv.dt = (mv.dt || 0) - DT) <= 0) { mv.dt = 0.06; this.emit({ t: 'golemDust', x: e.x - Math.cos(mv.ang) * e.r, y: e.y, ang: mv.ang, roll: true }); this.emit({ t: 'turtleEmber', x: e.x, y: e.y }); }
      for (const q of this.coTargets()) {
        if (Math.hypot(q.x - e.x, q.y - e.y) > e.r + (q.r || 5) + 3 || this.t - (mv.hitT.get(q) ?? -9) < H.again) continue;
        mv.hitT.set(q, this.t); const prev = this.coTgt; this.coTgt = q === this.player ? null : q;
        this.hurtPlayer(e.atk * H.k, def.type, e, { status: 'burn', fromX: e.x, fromY: e.y });
        if (q === this.player && this.hurtLanded) this.knockPlayer(e.x, e.y, H.push, { ang: mv.ang + (Math.sin(Math.atan2(q.y - e.y, q.x - e.x) - mv.ang) >= 0 ? 1.1 : -1.1) }); // 옆으로 튕겨 낸다
        this.coTgt = prev; this.emit({ t: 'golemImpact', x: (e.x + q.x) / 2, y: (e.y + q.y) / 2 - 6 });
      }
      return true;
    }
    if (mv.t > 0) return true; // 나온다
    e.mv = null; e.takeK = 0; this.turtleGap(e); return true;
  },
  turtleLava(x, y, r) { // 둘레에 용암이 있나 (등딱지는 용암 도랑으로 넘어가지 않고 튕긴다)
    for (const [ox, oy] of [[-r, 0], [r, 0], [0, -r], [0, r]]) { const t = this.tileAt(x + ox, y + oy); if (t === T_LIQUID) return true; }
    return false;
  },
  // 돌 솟기: 먼저 솟은 돌은 땅속으로 · 내 자리부터 차례로 돌기둥 (용암 · 벽 · 거북 몸 위에는 안 솟는다)
  turtleRocks(e) {
    const R = T.rocks, ph = Math.min(2, e.bphase || 0), rocks = (this.rocks ||= new Map());
    for (const rk of rocks.values()) if (rk.st !== 'sink') { rk.st = 'sink'; rk.k = 0; this.emit({ t: 'turtleRockSink', x: rk.x, y: rk.y }); }
    this.emit({ t: 'turtleStomp', x: e.x, y: e.y }); this.emit({ t: 'shake', v: 3 });
    const used = new Set(), tileOf = (x, y) => Math.floor(y / TILE) * this.tw + Math.floor(x / TILE);
    for (let i = 0; i < R.n[ph]; i++) this.delayed.push({ t: i * R.gap, run: () => {
      if (e.dead) return;
      const pl = this.player;
      let spot = null;
      for (let tries = 0; tries < 12 && !spot; tries++) {
        const x = i === 0 && tries === 0 ? pl.x : pl.x + this.rng.range(-R.spread, R.spread), y = i === 0 && tries === 0 ? pl.y : pl.y + this.rng.range(-R.spread * 0.7, R.spread * 0.7);
        const ti = tileOf(x, y), tx = (ti % this.tw) * TILE + TILE / 2, ty = Math.floor(ti / this.tw) * TILE + TILE / 2;
        if (used.has(ti) || this.tiles[ti] !== T_FLOOR || (rocks.get(ti)?.st && rocks.get(ti).st !== 'sink') || Math.hypot(tx - e.x, ty - e.y) < e.r + 16) continue;
        spot = { ti, x: tx, y: ty };
      }
      if (!spot) return;
      used.add(spot.ti);
      this.emit({ t: 'turtleRockTele', x: spot.x, y: spot.y, dur: R.tele });
      this.delayed.push({ t: R.tele, run: () => {
        if (e.dead || Math.hypot(spot.x - e.x, spot.y - e.y) < e.r + 12) return; // 그새 거북이 그 자리로 왔으면 안 솟는다
        const half = TILE / 2;
        for (const q of this.coTargets()) if (Math.abs(q.x - spot.x) < half + (q.r || 5) && Math.abs(q.y - spot.y) < half + (q.r || 5)) {
          const prev = this.coTgt; this.coTgt = q === this.player ? null : q; this.hurtPlayer(e.atk * R.k, 'phys', e, { fromX: spot.x, fromY: spot.y }); this.coTgt = prev;
        }
        rocks.set(spot.ti, { i: spot.ti, x: spot.x, y: spot.y, st: 'rise', k: 0, seed: (spot.ti * 7919) % 997 });
        this.turtleUnstick(spot.x, spot.y);
        this.emit({ t: 'turtleRockRise', x: spot.x, y: spot.y }); this.emit({ t: 'shake', v: 3 });
      } });
    } });
  },
  turtleUnstick(x, y) { // 돌이 솟은 칸에 있던 것은 가장 가까운 빈 땅으로 밀려난다 (돌 속에 갇히지 않게)
    const half = TILE / 2, list = [this.player, ...(this.allies || []), ...this.enemies.filter((q) => !q.dead)];
    for (const q of list) {
      if (!q || Math.abs(q.x - x) > half + (q.r || 5) || Math.abs(q.y - y) > half + (q.r || 5) || !this.blocked(q.x, q.y, Math.max(3, (q.r || 5) - 1))) continue;
      const a0 = Math.atan2(q.y - y, q.x - x);
      for (let d = 6; d <= 60; d += 4) { let ok = null; for (let k = 0; k < 16 && !ok; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, tx = q.x + Math.cos(a) * d, ty = q.y + Math.sin(a) * d; if (!this.blocked(tx, ty, Math.max(3, (q.r || 5) - 1)) && this.tileAt(tx, ty) !== T_LIQUID) ok = { x: tx, y: ty }; } if (ok) { q.x = ok.x; q.y = ok.y; break; } }
    }
  },
  // 솟은 돌: 솟는 중 · 서 있음 · 가라앉는 중 (가라앉기 시작하면 더는 막지 않는다) · 거북이 쓰러지면 모두 가라앉는다
  updateRocks() {
    const R = T.rocks, rocks = this.rocks; if (!rocks?.size) return;
    const owner = this.enemies.find((q) => q.def?.ownKit === 'turtle');
    for (const [i, rk] of rocks) {
      rk.k += DT;
      if (rk.st === 'rise' && rk.k >= R.rise) { rk.st = 'up'; rk.k = 0; }
      if (rk.st !== 'sink' && (!owner || owner.dead)) { rk.st = 'sink'; rk.k = 0; }
      if (rk.st === 'sink' && rk.k >= R.sink) rocks.delete(i);
    }
  },
  rockAt(px, py) { const rk = this.rocks.get(Math.floor(py / TILE) * this.tw + Math.floor(px / TILE)); return !!rk && rk.st !== 'sink'; },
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

// 용암 거북 (25층 수호자 lavaTurtle): 거리와 상황에 맞춰 기술을 고른다 (data/monsters.js lavaTurtle.ownKit = 'turtle')
//   가까이: 땅 내려치기 · 몸통박치기 · 용암 브레스 / 가운데: 용암 브레스 · 화염구슬 · 용암 가시 / 멀리: 구르기 · 용암 가시 · 화염구슬
//   땅 내려치기 = 앞발을 들었다 내려찍어 앞쪽 둘레 / 몸통박치기 = 짧게 들이받아 둥지 너비의 절반만큼 쭉 밀어낸다 (3단계 ×1.3)
//   용암 브레스 = 입에서 앞쪽 부채꼴로 1.4초 뿜으며 바라보는 쪽 안에서 천천히 나를 따라 돈다 (3단계 크기 ×1.5)
//   화염구슬 = 몸에서 나와 거북을 가운데 두고 나선으로 돌며 벌어진다 (단계마다 둘 · 넷 · 여섯) / 구르기 = 몸을 말아 일직선으로 굴러온다 · 벽에 부딪히면 2초 빈틈
//   용암 가시 = 내 자리부터 차례로 땅이 붉게 갈라지고 붉은 가시가 솟았다가 터진다 (다섯 · 3단계 여덟 · 2단계부터 키 1.5배 · 터지며 용암 방울을 사방으로)
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT } from './world.js';
import { TILE } from './mapgen.js';
const clampSide = (a) => { a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-TURTLE.breath.side, Math.min(TURTLE.breath.side, a)); };

export const TURTLE = {
  near: 64, far: 150, gap: [1.3, 2.1],
  slam: { wind: 0.6, after: 0.3, r: 56, front: 18, k: 1.5 },                    // 땅 내려치기: 앞쪽 18에 둘레 56 · 공격력 150%
  bash: { wind: 0.45, run: 0.28, dist: 56, k: 1.3, push: 0.5, slide: 0.6, p3: 1.3 }, // 몸통박치기: 0.28초에 56 들이받고 둥지 너비의 절반을 0.6초 미끄러지게 밀어낸다 (3단계 ×1.3)
  breath: { wind: 0.55, dur: 1.4, len: 120, arc: 0.42, tick: 0.2, k: 0.4, turn: 0.8, cd: 8, side: 0.75, mx: 21, my: 9, p3: 1.5 }, // 용암 브레스: 입에서 앞 부채꼴 · 0.2초마다 40% · 화상 · 초당 0.8라디안 따라 돈다 (바라보는 쪽 ±0.75까지) · 3단계 크기 ×1.5
  orbs: { n: [2, 4, 6], wind: 0.5, life: 4.2, r0: 12, vr: 30, w: 2.4, rad: 7, k: 1.0, cd: 9 },  // 화염구슬: 단계마다 둘 · 넷 · 여섯 · 초당 2.4라디안 돌며 초당 30씩 벌어진다
  roll: { wind: 0.7, run: 1.2, speed: 250, k: 1.6, push: 90, stun: 2, cd: 10 },    // 구르기: 초속 250 · 벽에 부딪히면 2초 빈틈
  spikes: { n: [5, 5, 8], h: [1, 1.5, 1.5], gap: 0.28, tele: 0.85, r: 18, k: 1.3, burst: 0.45, drops: 8, dropK: 0.5, dropSpeed: 120, cd: 9 }, // 용암 가시: 다섯(3단계 여덟) · 0.85초 예고 · 솟고 0.45초 뒤 터진다 · 2단계부터 키 1.5배 · 터지며 방울 여덟
};
const T = TURTLE;

export const TurtleMethods = {
  turtleTimers(e) {
    const K = (e.tk ||= { cd: { breath: 3, orbs: 4, roll: 2, spikes: 2 } });
    for (const k in K.cd) K.cd[k] -= DT;
    if (!e.mv) e.jumpH = 0;
    return K;
  },
  turtleGap(e) { const [a, b] = T.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); },
  turtlePick(e, p, dist) {
    const K = e.tk;
    if (e.windT > 0) return false;
    if ((e.mvCd ??= 1.2) > 0) { e.mvCd -= DT; return false; }
    if (dist > 320) return false;
    const can = (k) => K.cd[k] <= 0, aim = Math.atan2(p.y - e.y, p.x - e.x), pool = [];
    if (dist < T.near) { pool.push('slam', 'slam', 'bash'); if (can('breath')) pool.push('breath'); }
    else if (dist < T.far) { if (can('breath')) pool.push('breath', 'breath'); if (can('orbs')) pool.push('orbs'); if (can('spikes')) pool.push('spikes'); if (dist < 110) pool.push('bash'); else if (can('roll')) pool.push('charge'); }
    else {
      if (can('spikes')) pool.push('spikes'); if (can('orbs')) pool.push('orbs');
      if (can('roll')) pool.push('charge', 'charge', 'charge'); // 구르기: 멀면 가장 자주 (기둥 · 벽에 막히면 부딪혀 빈틈)
    }
    if (!pool.length) return false;
    return this.turtleStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  turtleStart(e, p, k) {
    const K = e.tk, aim = Math.atan2(p.y - e.y, p.x - e.x);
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
    }
    return false;
  },
  turtleTick(e, p, mv) {
    const def = e.def;
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const hitAll = (test, hit) => { const prev = this.coTgt; for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; hit(q); } this.coTgt = prev; };
    switch (mv.k) {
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
          if (this.blocked(nx, ny, e.r)) this.exposeBoss(e, T.roll.stun, 1.3, '벽에 부딪혔다');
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
    }
    e.mv = null; return false;
  },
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

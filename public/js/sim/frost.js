// 서리 회랑 보스 둘 (2026-12-16 사용자 시트 · tools/frost_cut.py)
//   35층 수호자 눈사람 (frostOgre.ownKit = 'snow' · u_snowman): 배치기 · 눈 내려찍기(얼음판) · 눈 뿜기 / 눈덩이 던지기 · 눈덩이 굴리기(구를수록 커진다) · 미니 눈골렘(근접만 · 통통 튄다)
//     / 멀리 눈덩이 셋 · 배 미끄러지기(벽에 부딪히면 기절) · 2단계 눈덩이가 터지며 작은 눈덩이 넷 · 3단계 하늘에서 눈덩이 · 내려찍기 두 번
//   40층 주인 얼음 여왕 (climbWitch.ownKit = 'queen' · u_iceQueen): 가까이 얼음벽 밀치기 · 얼음 가시(확 솟는다) / 얼음 창 셋 · 얼음 덩어리(터져 조각 · 3단계 조각이 한 번 더 터진다) · 얼음 혜성 · 눈가루 순간이동
//     2단계부터 얼음벽에 밀려난 자리에 고드름이 떨어진다 (밀려난 뒤 0.5초 · 바로 대시해야 한다)
//   얼음판(`frostIce`): 밟으면 미끄러진다 (world.js 걷기 · p.slipT)
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, GROUND_RY } from './world.js';

export const SNOW = {
  near: 62, far: 150, gap: [0.5, 0.9],
  butt: { wind: 0.4, dist: 56, dur: 0.18, w: 16, k: 1.3, push: 90, cd: 4 },                 // 배치기
  slam: { wind: 0.55, r: 70, k: 1.5, ice: 62, iceT: 7, again: 0.55, cd: 6 },               // 눈 내려찍기: 둘레 땅이 얼음판
  breath: { wind: 0.45, len: 84, arc: 0.9, k: 0.9, push: 70, cd: 5 },                      // 눈 뿜기: 앞 부채꼴 · 냉기 · 밀어낸다 (목도리 휘두르기를 바꿈 · 사용자)
  throw: { wind: 0.45, spd: 230, life: 1.4, rad: 7, k: 1.1, burst: 22, kids: 4, kspd: 150, kk: 0.5, cd: 3 }, // 눈덩이 던지기 · 2단계부터 터지며 작은 눈덩이 넷
  fan: { wind: 0.5, n: 3, arc: 0.32, cd: 5 },                                               // 멀리: 눈덩이 셋
  roll: { wind: 0.6, spd: 130, turn: 1.3, life: 4.5, r0: 7, r1: 22, grow: 3.2, k: 1.4, boom: 1.6, cd: 9 }, // 눈덩이 굴리기: 구를수록 커진다 · 벽이나 나에 닿으면 터진다
  adds: { wind: 0.8, n: [2, 3, 4], max: 4, cd: 16 },                                        // 미니 눈골렘
  slide: { wind: 0.55, dist: 230, dur: 0.75, w: 18, k: 1.2, push: 110, stun: 1.6, takeK: 1.4, cd: 8 }, // 배 미끄러지기: 벽에 부딪히면 기절 (받는 피해 ×1.4)
  rain: { wind: 0.7, n: 7, r: 36, fall: 0.62, gap: 0.14, spread: 80, k: 1.0, cd: 11 },      // 3단계: 하늘에서 눈덩이 (첫 덩이는 내 자리)
  melee: { r: 60, t: 2 },
};
export const QUEEN = {
  near: 70, far: 170, gap: [0.45, 0.85],
  wall: { wind: 0.4, off: 18, len: 46, k: 1.1, push: 120, kt: 0.35, ice: 0.5, ir: 26, ik: 1.6, cd: 5 },  // 얼음벽 밀치기 · 2단계부터 밀려난 자리에 고드름 (0.5초 뒤)
  spikes: { wind: 0.45, n: [7, 8, 10], step: 22, gap: 0.035, r: 16, k: 1.2, ring: 8, rr: 44, cd: 6 },   // 얼음 가시: 나를 향해 한 줄로 확 솟는다 · 3단계는 내 둘레에도 고리
  lance: { wind: 0.5, n: 3, arc: 0.26, spd: 330, life: 1.0, rad: 6, k: 1.0, cd: 4 },                    // 얼음 창 셋
  chunk: { wind: 0.6, spd: 210, life: 1.6, r: 11, boom: 52, k: 1.4, n: 8, sspd: 170, slife: 0.7, sk: 0.55, sboom: 20, sbk: 0.4, cd: 7 }, // 얼음 덩어리: 터지며 조각 여덟 · 3단계 조각이 한 번 더 터진다
  comet: { wind: 0.55, r: 54, fall: 0.62, k: 1.7, cd: 9 },                                                 // 얼음 혜성: 내 자리에
  blink: { wind: 0.45, back: 0.35, cd: 9 },                                                              // 눈가루 순간이동
  melee: { r: 62, t: 2 },
};
const S = SNOW, Q = QUEEN;
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

export const FrostMethods = {
  // ── 공통 ──
  frostHit(e, test, k, fx, fy, status = 'chill', opt = {}) {
    const prev = this.coTgt; let landed = false;
    for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; this.hurtPlayer(e.atk * k, e.def.type, e, { fromX: fx ?? e.x, fromY: fy ?? e.y, status, ...opt }); if (q === this.player && this.hurtLanded) landed = true; }
    this.coTgt = prev; return landed;
  },
  frostMove(e, x, y) { if (!this.blocked(x, y, e.r)) { e.x = x; e.y = y; e.moving = true; return true; } return false; },
  frostRay(e, a, len) { return this.bodyRay ? Math.min(len, this.bodyRay(e, a, len)) : Math.min(len, this.rayLen(e.x, e.y, a, len)); },
  frostIceAt(x, y, r, t) { (this.frostIce ||= []).push({ x, y, r, t, max: t }); this.emit({ t: 'frostIce', x, y, r, dur: t }); },
  // 얼음판 · 굴러가는 눈덩이 · 얼음 덩어리 · 미니 눈골렘 통통
  updateFrost() {
    const p = this.player;
    if (this.frostIce?.length) {
      for (const o of this.frostIce) o.t -= DT;
      this.frostIce = this.frostIce.filter((o) => o.t > 0);
      if (!(p.airT > 0) && this.frostIce.some((o) => Math.hypot(p.x - o.x, (p.y - o.y) * 1.3) < o.r)) p.slipT = 0.12;
    }
    const L = this.frostObjs;
    if (L?.length) {
      for (const o of L) {
        const e = o.src; o.t -= DT; if (!e || e.dead) { o.t = 0; this.emit({ t: 'frostPop', x: o.x, y: o.y, r: o.r || 10 }); continue; }
        if (o.k === 'roll') { const R = S.roll, want = ang(o, p); let da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-R.turn * DT, Math.min(R.turn * DT, da));
          o.r = Math.min(R.r1, o.r + R.grow * DT * 2); const nx = o.x + Math.cos(o.a) * R.spd * DT, ny = o.y + Math.sin(o.a) * R.spd * DT, hitMe = Math.hypot(p.x - o.x, p.y - o.y) < o.r + 6;
          if (this.blocked(nx, ny, o.r * 0.6) || hitMe || o.t <= 0) { o.t = 0; const br = o.r * R.boom;
            this.frostHit(e, (q) => Math.hypot(q.x - o.x, q.y - o.y) < br + (q.r || 5), R.k * (0.6 + 0.4 * o.r / R.r1), o.x, o.y);
            if (Math.hypot(p.x - o.x, p.y - o.y) < br + 6) this.knockPlayer(o.x, o.y, 60, { t: 0.3 });
            this.emit({ t: 'frostBoom', x: o.x, y: o.y, r: br, big: true }); this.emit({ t: 'shake', v: 5 }); }
          else { o.x = nx; o.y = ny; o.spin = (o.spin || 0) + R.spd * DT / Math.max(4, o.r); }
        } else if (o.k === 'chunk') { const C = Q.chunk, nx = o.x + o.vx * DT, ny = o.y + o.vy * DT, near = Math.hypot(p.x - o.x, p.y + 10 - o.y) < C.r + 6;
          o.spin = (o.spin || 0) + DT * 5;
          if (this.blocked(nx, ny + 10, 3) || near || o.t <= 0) { o.t = 0;
            this.frostHit(e, (q) => Math.hypot(q.x - o.x, q.y - o.y) < C.boom + (q.r || 5), C.k, o.x, o.y);
            this.emit({ t: 'frostBoom', x: o.x, y: o.y + 10, r: C.boom }); this.emit({ t: 'shake', v: 5 });
            const two = (e.bphase || 0) >= 2, a0 = Math.random() * 0.4;
            for (let i = 0; i < C.n; i++) { const b = a0 + (i / C.n) * Math.PI * 2; // 조각 여덟 · 3단계는 조각이 끝에서 한 번 더 터진다
              this.projs.push({ owner: 'e', src: e, x: o.x, y: o.y, vx: Math.cos(b) * C.sspd, vy: Math.sin(b) * C.sspd, life: C.slife, dmg: e.atk * C.sk, type: e.def.type, status: 'chill', rad: 5, skind: 'iceShard', color: '#bfe8ff', ...(two ? { burst: C.sboom, burstFx: 'frostPop' } : {}) }); }
          } else { o.x = nx; o.y = ny; } }
      }
      this.frostObjs = L.filter((o) => o.t > 0);
    }
    for (const m of this.enemies) if (m.def?.hop && !m.dead) { // 미니 눈골렘: 통통 튀며 다가온다 (떠 있을 때만 앞으로)
      m.hopU = ((m.hopU ?? Math.random()) + DT / 0.42) % 1; const air = Math.sin(m.hopU * Math.PI);
      m.jumpH = air * 9; m.speedMul = 0.15 + air * 1.9;
      if (m.hopU < m.hopPrev) this.emit({ t: 'frostHop', x: m.x, y: m.y }); m.hopPrev = m.hopU;
    }
  },

  // ── 35층 눈사람 ──
  snowTimers(e) {
    const K = (e.sk ||= { cd: { butt: 1, slam: 2, breath: 1, throw: 0.5, fan: 2, roll: 3, adds: 4, slide: 3, rain: 2 }, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    return K;
  },
  snowPick(e, p, dist) {
    const K = e.sk, ph = Math.min(2, e.bphase || 0);
    K.meleeT = dist < S.melee.r ? K.meleeT + DT * 2 : 0;
    if (e.windT > 0) return false;
    if (K.meleeT > S.melee.t && K.cd.breath <= 0) { K.meleeT = 0; return this.snowStart(e, p, 'breath'); } // 붙어서 치면 눈을 뿜어 밀어낸다
    if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
    if (dist > 340) return false;
    const pool = [], add = (k, n = 1) => { if (K.cd[k] <= 0) for (let i = 0; i < n; i++) pool.push(k); };
    const mini = this.enemies.filter((m) => !m.dead && m.summoner === e.id).length;
    if (mini < S.adds.max) add('adds', 2);
    if (ph >= 2) add('rain', 2);
    if (dist < S.near) { add('butt', 2); add('slam', 2); add('breath'); }
    else if (dist < S.far) { add('throw', 2); add('roll', 2); if (dist < S.breath.len) add('breath'); if (dist > 130) add('slide'); }
    else { add('fan', 2); add('slide', 2); add('roll'); add('throw'); }
    if (!pool.length) return false;
    return this.snowStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  snowStart(e, p, k) {
    const K = e.sk || this.snowTimers(e), aim = ang(e, p), wind = (t) => { e.windT = t; e.windMax = t; };
    const [a, b] = S.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); e.dir = Math.cos(aim) >= 0 ? 1 : -1;
    if (S[k]?.cd) K.cd[k] = S[k].cd;
    const line = (a, L, dur) => this.emit({ t: 'lineTele', x1: e.x, y1: e.y, x2: e.x + Math.cos(a) * L, y2: e.y + Math.sin(a) * L, dur, color: '#ff3a3a', w: 3 });
    switch (k) {
      case 'butt': { const L = this.frostRay(e, aim, S.butt.dist); line(aim, L, S.butt.wind); e.mv = { k, own: 'snow', t: S.butt.wind + S.butt.dur + 0.2, ang: aim, L, x0: e.x, y0: e.y }; wind(S.butt.wind); this.mobPose?.(e, 'crouch', S.butt.wind); return true; }
      case 'slam': e.mv = { k, own: 'snow', t: S.slam.wind + 0.35 + ((e.bphase || 0) >= 2 ? S.slam.again : 0), n: (e.bphase || 0) >= 2 ? 2 : 1, done: 0 }; wind(S.slam.wind);
        this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: S.slam.r, dur: S.slam.wind }); return true;
      case 'breath': { const fa = Math.atan2(Math.sin(aim) / 0.8, Math.cos(aim)); this.emit({ t: 'hornFanTele', x: e.x, y: e.y, ang: fa, arc: S.breath.arc, r: S.breath.len, dur: S.breath.wind }); // 납작한(×0.8) 부채 안에서 나를 향한 각
        e.mv = { k, own: 'snow', t: S.breath.wind + 0.35, ang: fa }; wind(S.breath.wind); return true; }
      case 'throw': e.mv = { k, own: 'snow', t: S.throw.wind + 0.25, ang: aim }; wind(S.throw.wind); return true;
      case 'fan': e.mv = { k, own: 'snow', t: S.fan.wind + 0.25, ang: Math.atan2(p.y - e.y + 12, p.x - e.x) }; wind(S.fan.wind); return true;
      case 'roll': e.mv = { k, own: 'snow', t: S.roll.wind + 0.25, ang: aim }; wind(S.roll.wind); this.emit({ t: 'frostGather', x: e.x + Math.cos(aim) * 12, y: e.y, dur: S.roll.wind }); return true;
      case 'adds': e.mv = { k, own: 'snow', t: S.adds.wind + 0.3 }; wind(S.adds.wind); this.emit({ t: 'frostGather', x: e.x, y: e.y, dur: S.adds.wind, big: true }); return true;
      case 'slide': { const L = this.frostRay(e, aim, S.slide.dist + 40); line(aim, Math.min(L, S.slide.dist), S.slide.wind);
        e.mv = { k, own: 'snow', t: S.slide.wind + S.slide.dur + 0.15, ang: aim, x0: e.x, y0: e.y }; wind(S.slide.wind); this.mobPose?.(e, 'crouch', S.slide.wind); return true; }
      case 'rain': { const R = S.rain, spots = [{ x: p.x, y: p.y }];
        for (let i = 1; i < R.n * 3 && spots.length < R.n; i++) { const q = this.floorNear?.(p.x + this.rng.range(-R.spread, R.spread), p.y + this.rng.range(-R.spread, R.spread), 4); if (q) spots.push(q); }
        spots.forEach((s, i) => { const at = R.wind + i * R.gap; this.emit({ t: 'telegraphCircle', x: s.x, y: s.y, r: R.r, dur: at + R.fall });
          this.delayed.push({ t: at, run: () => { if (!e.dead) this.emit({ t: 'frostFall', x: s.x, y: s.y, fall: R.fall, kind: 'snow' }); } });
          this.delayed.push({ t: at + R.fall, run: () => { if (e.dead) return; this.frostHit(e, (q) => Math.hypot(q.x - s.x, (q.y - s.y) / GROUND_RY) < R.r + (q.r || 5), R.k, s.x, s.y); this.emit({ t: 'frostBoom', x: s.x, y: s.y, r: R.r }); this.emit({ t: 'shake', v: 2 }); } }); });
        e.mv = { k, own: 'snow', t: R.wind + 0.3 }; wind(R.wind); this.emit({ t: 'frostGather', x: e.x, y: e.y - 20, dur: R.wind, big: true }); return true; }
    }
    return false;
  },
  snowBall(e, a, small, from) {
    const T = S.throw, two = !small && (e.bphase || 0) >= 1, x = from ? from.x : e.x + Math.cos(a) * 12, y = from ? from.y : e.y - 12 + Math.sin(a) * 6, sp = small ? T.kspd : T.spd;
    this.projs.push({ owner: 'e', src: e, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: small ? 0.8 : T.life, dmg: e.atk * (small ? T.kk : T.k), type: e.def.type, status: 'chill', rad: small ? 4 : T.rad, skind: 'snowball', color: '#eef4ff', hitFx: 'frostPop',
      ...(two ? { burst: T.burst, burstFx: 'frostPop', onBurst: (pr) => { for (let i = 0; i < T.kids; i++) this.snowBall(e, Math.PI / 4 + (i / T.kids) * Math.PI * 2, true, pr); } } : {}) });
  },
  snowTick(e, p, mv) {
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const fire = e.windT <= 0, el = (mv.el = (mv.el || 0) + DT);
    switch (mv.k) {
      case 'butt': { const B = S.butt;
        if (fire && !mv.done) { const s = Math.min(1, (el - B.wind) / B.dur); this.frostMove(e, mv.x0 + Math.cos(mv.ang) * mv.L * s, mv.y0 + Math.sin(mv.ang) * mv.L * s);
          if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < B.w + e.r * 0.5) { mv.hit = true; if (this.frostHit(e, (q) => q === p, B.k, e.x, e.y, null)) this.knockPlayer(e.x, e.y, B.push, { t: 0.3 }); this.emit({ t: 'frostBoom', x: e.x + Math.cos(mv.ang) * 12, y: e.y - 6, r: 14 }); this.emit({ t: 'shake', v: 4 }); }
          if (s >= 1) mv.done = true; }
        break; }
      case 'slam': { const L = S.slam;
        if (fire && mv.done < mv.n && el >= L.wind + mv.done * L.again) { mv.done++;
          this.frostHit(e, (q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < L.r + (q.r || 5), L.k);
          this.frostIceAt(e.x, e.y, L.ice, L.iceT); this.emit({ t: 'frostSlam', x: e.x, y: e.y, r: L.r }); this.emit({ t: 'shake', v: 7 }); this.emit({ t: 'hitstop', v: 0.05, id: e.id });
          if (mv.done < mv.n) this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: L.r, dur: L.again }); }
        break; }
      case 'breath':
        if (fire && !mv.done) { mv.done = true; const B = S.breath;
          const got = this.frostHit(e, (q) => { const dx = q.x - e.x, dy = (q.y - e.y) / 0.8, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); return d < B.len + (q.r || 5) && Math.abs(da) < B.arc / 2 + ((q.r || 5) + 2) / Math.max(d, 20); }, B.k); // 부채 예고 · 눈 그림처럼 세로 ×0.8
          if (got) this.knockPlayer(e.x, e.y, B.push, { t: 0.3 });
          this.emit({ t: 'frostBreath', x: e.x + Math.cos(mv.ang) * 10, y: e.y - 14, ang: mv.ang, arc: B.arc, len: B.len }); }
        break;
      case 'throw': if (fire && !mv.done) { mv.done = true; const a = this.bossLeadAng ? this.bossLeadAng(e, S.throw.spd, e.x, e.y - 12) /* 던지는 손 높이에서 겨눈다 (몸에서 겨누면 머리 위로 지나갔다) */ : mv.ang; this.snowBall(e, a); this.emit({ t: 'frostThrow', x: e.x, y: e.y - 12 }); } break;
      case 'fan': if (fire && !mv.done) { mv.done = true; for (let i = 0; i < S.fan.n; i++) this.snowBall(e, mv.ang + (i - (S.fan.n - 1) / 2) * S.fan.arc); this.emit({ t: 'frostThrow', x: e.x, y: e.y - 12 }); } break;
      case 'roll': if (fire && !mv.done) { mv.done = true; const R = S.roll; (this.frostObjs ||= []).push({ k: 'roll', x: e.x + Math.cos(mv.ang) * 16, y: e.y + 2, a: mv.ang, r: R.r0, t: R.life, src: e }); } break;
      case 'adds':
        if (fire && !mv.done) { mv.done = true; const n = Math.min(S.adds.n[Math.min(2, e.bphase || 0)], S.adds.max - this.enemies.filter((m) => !m.dead && m.summoner === e.id).length);
          for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n)) * Math.PI * 2 + this.rng.range(0, 1), q = this.floorNear?.(e.x + Math.cos(a) * 36, e.y + Math.sin(a) * 28, 6) || { x: e.x, y: e.y };
            const m = this.makeEnemy('miniSnowman', q.x, q.y, { summoned: true }); m.summoner = e.id; m.state = 'chase'; m.noLoot = true; m.home = { ...(e.home || { x: e.x, y: e.y }) }; m.atk = e.atk * 0.45; m.maxHp = m.hp = Math.max(m.maxHp, e.maxHp * 0.035); m.lv = e.lv;
            this.enemies.push(m); this.emit({ t: 'frostBoom', x: q.x, y: q.y, r: 14 }); } }
        break;
      case 'slide': { const D = S.slide;
        if (fire && !mv.done) { const s = Math.min(1, (el - D.wind) / D.dur), ea = s * (1.4 - 0.4 * s), L = (mv.L ??= D.dist * (this.frostIce?.some((o) => Math.hypot(e.x - o.x, e.y - o.y) < o.r) ? 1.3 : 1)); // 길이는 떠날 때 한 번만 정한다 (도중에 바뀌면 자리가 튄다)
          const nx = mv.x0 + Math.cos(mv.ang) * L * ea, ny = mv.y0 + Math.sin(mv.ang) * L * ea;
          if (Math.random() < 0.6) this.emit({ t: 'frostTrail', x: e.x, y: e.y });
          if (!mv.hit && Math.hypot(p.x - e.x, p.y - e.y) < D.w + e.r * 0.5) { mv.hit = true; if (this.frostHit(e, (q) => q === p, D.k, e.x, e.y, null)) this.knockPlayer(e.x, e.y, D.push, { t: 0.3, ang: mv.ang + Math.PI / 2 * (Math.sin(mv.ang - ang(e, p)) > 0 ? -1 : 1) }); }
          if (!this.frostMove(e, nx, ny)) { mv.done = true; e.mv = { k: 'dazed', own: 'snow', t: D.stun }; e.takeK = D.takeK; this.emit({ t: 'frostBoom', x: e.x + Math.cos(mv.ang) * e.r, y: e.y - 4, r: 22, big: true }); this.emit({ t: 'shake', v: 8 }); this.emit({ t: 'text', x: e.x, y: e.y - 40, text: '기절', color: '#ffd060' }); return true; } // 벽에 처박혔다
          if (s >= 1) mv.done = true; }
        break; }
      case 'dazed': if (mv.t <= 0) e.takeK = 1; break;
    }
    if (mv.t > 0) return true;
    e.mv = null; e.jumpH = 0; if (e.takeK) e.takeK = 1;
    return true;
  },

  // ── 40층 얼음 여왕 ──
  queenTimers(e) {
    const K = (e.qk ||= { cd: { wall: 1, spikes: 1, lance: 0.5, chunk: 2, comet: 3, blink: 4 }, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    return K;
  },
  queenPick(e, p, dist) {
    const K = e.qk;
    K.meleeT = dist < Q.melee.r ? K.meleeT + DT * 2 : 0;
    if (e.windT > 0) return false;
    if (dist < Q.near && K.cd.wall <= 0 && (K.meleeT > 0.6 || this.rng.chance(0.03))) { K.meleeT = 0; return this.queenStart(e, p, 'wall'); } // 가까이 오면 얼음벽으로 밀어낸다 (사용자)
    if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
    if (dist > 340) return false;
    const pool = [], add = (k, n = 1) => { if (K.cd[k] <= 0) for (let i = 0; i < n; i++) pool.push(k); };
    if (dist < Q.near) { add('wall', 2); add('spikes', 2); add('blink'); }
    else if (dist < Q.far) { add('spikes', 2); add('lance', 2); add('chunk', 2); add('comet'); }
    else { add('chunk', 2); add('lance', 2); add('comet', 2); add('blink'); }
    if (!pool.length) return false;
    return this.queenStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  queenStart(e, p, k) {
    const K = e.qk || this.queenTimers(e), aim = ang(e, p), wind = (t) => { e.windT = t; e.windMax = t; }, ph = Math.min(2, e.bphase || 0);
    const [a, b] = Q.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); e.dir = Math.cos(aim) >= 0 ? 1 : -1;
    if (Q[k]?.cd) K.cd[k] = Q[k].cd;
    switch (k) {
      case 'wall': { const W = Q.wall, wx = e.x + Math.cos(aim) * W.off, wy = e.y + Math.sin(aim) * W.off;
        this.emit({ t: 'frostWallTele', x: wx, y: wy, ang: aim, len: W.len, dur: W.wind });
        e.mv = { k, own: 'queen', t: W.wind + 0.3, ang: aim, wx, wy }; wind(W.wind); return true; }
      case 'spikes': { const P = Q.spikes, n = P.n[ph], spots = [];
        for (let i = 1; i <= n; i++) { const x = e.x + Math.cos(aim) * P.step * i, y = e.y + Math.sin(aim) * P.step * i; if (this.blocked(x, y, 2)) break; spots.push({ x, y }); }
        if (ph >= 2) for (let i = 0; i < P.ring; i++) { const a2 = (i / P.ring) * Math.PI * 2, x = p.x + Math.cos(a2) * P.rr, y = p.y + Math.sin(a2) * P.rr * 0.8; if (!this.blocked(x, y, 2)) spots.push({ x, y, ring: true }); }
        for (const s of spots) this.emit({ t: 'frostSpikeTele', x: s.x, y: s.y, r: P.r, dur: P.wind });
        spots.forEach((s, i) => this.delayed.push({ t: P.wind + (s.ring ? 0.12 : i * P.gap), run: () => { if (e.dead) return;
          this.frostHit(e, (q) => Math.hypot(q.x - s.x, (q.y - s.y) / GROUND_RY) < P.r + (q.r || 5), P.k, s.x, s.y); this.emit({ t: 'frostSpike', x: s.x, y: s.y, r: P.r }); if (i % 3 === 0) this.emit({ t: 'shake', v: 3 }); } }));
        e.mv = { k, own: 'queen', t: P.wind + 0.3 }; wind(P.wind); this.emit({ t: 'frostCast', id: e.id, x: e.x, y: e.y, dur: P.wind }); return true; }
      case 'lance': e.mv = { k, own: 'queen', t: Q.lance.wind + 0.25, ang: Math.atan2(p.y - e.y + 14, p.x - e.x) }; wind(Q.lance.wind); this.emit({ t: 'frostCast', id: e.id, x: e.x, y: e.y, dur: Q.lance.wind });
        for (let i = 0; i < Q.lance.n; i++) { const a2 = e.mv.ang + (i - 1) * Q.lance.arc, X = e.x + Math.cos(a2) * 14, Y = e.y - 14 + Math.sin(a2) * 8, L = this.rayLen(X, Y, a2, Q.lance.spd * Q.lance.life); this.emit({ t: 'lineTele', x1: X, y1: Y, x2: X + Math.cos(a2) * L, y2: Y + Math.sin(a2) * L, dur: Q.lance.wind, color: '#ff3a3a', w: 3 }); }
        return true;
      case 'chunk': e.mv = { k, own: 'queen', t: Q.chunk.wind + 0.3, ang: aim }; wind(Q.chunk.wind); this.emit({ t: 'frostGather', x: e.x + e.dir * 15, y: e.y - 40, dur: Q.chunk.wind, ice: true }); return true;
      case 'comet': { const C = Q.comet, s = { x: p.x, y: p.y };
        this.emit({ t: 'telegraphCircle', x: s.x, y: s.y, r: C.r, dur: C.wind + C.fall });
        this.delayed.push({ t: C.wind, run: () => { if (!e.dead) this.emit({ t: 'frostFall', x: s.x, y: s.y, fall: C.fall, kind: 'comet' }); } });
        this.delayed.push({ t: C.wind + C.fall, run: () => { if (e.dead) return; this.frostHit(e, (q) => Math.hypot(q.x - s.x, (q.y - s.y) / GROUND_RY) < C.r + (q.r || 5), C.k, s.x, s.y); this.emit({ t: 'frostBoom', x: s.x, y: s.y, r: C.r, big: true }); this.emit({ t: 'shake', v: 7 }); this.frostIceAt(s.x, s.y, C.r * 1.2, 5); } });
        e.mv = { k, own: 'queen', t: C.wind + 0.3 }; wind(C.wind); this.emit({ t: 'frostCast', id: e.id, x: e.x, y: e.y, dur: C.wind }); return true; }
      case 'blink': { // 눈가루가 되어 흩어졌다가 나와 떨어진 자리에 모인다
        let best = null; for (let i = 0; i < 10; i++) { const a2 = aim + Math.PI + this.rng.range(-1.4, 1.4), d = this.rng.range(120, 170), q = this.floorNear?.(p.x - Math.cos(aim) * 0 + Math.cos(a2) * d, p.y + Math.sin(a2) * d, e.r); if (q && !this.blocked(q.x, q.y, e.r)) { best = q; break; } }
        if (!best) return false;
        e.mv = { k, own: 'queen', t: Q.blink.wind + Q.blink.back + 0.1, to: best }; wind(Q.blink.wind); this.emit({ t: 'frostBlinkOut', x: e.x, y: e.y }); return true; }
    }
    return false;
  },
  queenTick(e, p, mv) {
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const fire = e.windT <= 0;
    switch (mv.k) {
      case 'wall':
        if (fire && !mv.done) { mv.done = true; const W = Q.wall, ca = Math.cos(mv.ang), sa = Math.sin(mv.ang);
          this.emit({ t: 'frostWall', x: mv.wx, y: mv.wy, ang: mv.ang, len: W.len }); this.emit({ t: 'shake', v: 6 });
          const inWall = (q) => { const dx = q.x - e.x, dy = q.y - e.y, along = dx * ca + dy * sa, side = -dx * sa + dy * ca; return along > -4 && along < W.off + 46 && Math.abs(side) < W.len / 2 + (q.r || 5); };
          if (inWall(p) && this.frostHit(e, (q) => q === p, W.k, e.x, e.y)) {
            const L = Math.max(10, this.rayLen(p.x, p.y, mv.ang, W.push)), land = { x: p.x + ca * (L - 6), y: p.y + sa * (L - 6) };
            this.knockPlayer(e.x, e.y, W.push, { t: W.kt, ang: mv.ang });
            if ((e.bphase || 0) >= 1) { const I = W.ice; // 2단계: 밀려난 자리에 고드름 (밀려난 뒤 0.5초 · 바로 대시해야 한다)
              this.emit({ t: 'telegraphCircle', x: land.x, y: land.y, r: W.ir, dur: W.kt + I });
              this.delayed.push({ t: W.kt + I - 0.35, run: () => { if (!e.dead) this.emit({ t: 'frostFall', x: land.x, y: land.y, fall: 0.35, kind: 'icicle' }); } });
              this.delayed.push({ t: W.kt + I, run: () => { if (e.dead) return; this.frostHit(e, (q) => Math.hypot(q.x - land.x, (q.y - land.y) / GROUND_RY) < W.ir + (q.r || 5), W.ik, land.x, land.y); this.emit({ t: 'frostBoom', x: land.x, y: land.y, r: W.ir }); this.emit({ t: 'shake', v: 5 }); } }); }
          } else for (const q of this.coTargets()) if (q !== p && inWall(q)) this.frostHit(e, (t) => t === q, W.k, e.x, e.y); }
        break;
      case 'lance':
        if (fire && !mv.done) { mv.done = true; const L = Q.lance;
          for (let i = 0; i < L.n; i++) { const a2 = mv.ang + (i - 1) * L.arc, x = e.x + Math.cos(a2) * 14, y = e.y - 14 + Math.sin(a2) * 8;
            this.projs.push({ owner: 'e', src: e, x, y, vx: Math.cos(a2) * L.spd, vy: Math.sin(a2) * L.spd, life: L.life, dmg: e.atk * L.k, type: e.def.type, status: 'chill', rad: L.rad, skind: 'iceLance', color: '#bfe8ff', hitFx: 'frostPop' }); }
          this.emit({ t: 'frostThrow', x: e.x, y: e.y - 14, ice: true }); }
        break;
      case 'chunk':
        if (fire && !mv.done) { mv.done = true; const C = Q.chunk, a2 = this.bossLeadAng ? this.bossLeadAng(e, C.spd, e.x, e.y - 14) : mv.ang;
          (this.frostObjs ||= []).push({ k: 'chunk', x: e.x + Math.cos(a2) * 16, y: e.y - 14 + Math.sin(a2) * 8, vx: Math.cos(a2) * C.spd, vy: Math.sin(a2) * C.spd, t: C.life, r: C.r, src: e }); }
        break;
      case 'blink':
        if (fire && !mv.moved) { mv.moved = true; e.x = mv.to.x; e.y = mv.to.y; e.invulnT = Math.max(e.invulnT || 0, 0.2); this.emit({ t: 'frostBlinkIn', x: e.x, y: e.y }); e.mvCd = Math.min(e.mvCd || 0, 0.25); }
        break;
    }
    if (mv.t > 0) return true;
    e.mv = null; return true;
  },
};

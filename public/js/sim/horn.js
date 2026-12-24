// 뿔 기사 (30층 주인 climbRift · 2026-12-14 사용자: 불채찍 악마를 바꿈): 거리와 상황에 맞춰 기술을 고른다 (data/monsters.js climbRift.ownKit = 'horn')
//   쉬지 않고 들이받는 황소 (2026-12-24): 고개를 숙이고 곧장 내달린다(sim/gait.js) · 불 고리로 가두고 뛰어들어 불벽에 처박는다 · 날려 보내면 돌아서 쫓는다 · 헛친 뿔은 땅에 박힌다(그때가 빈틈 · sim/flow.js)
//   그림 tools/boss_horn.py · 이펙트 render/steedfx.js ('hs…' 사건) · render/hornfx.js 는 스킬 핵 단계가 빌려 쓰는 옛 불
//   가까이: 뿔 박치기 · 회전 베기 · 연속 펀치(짧게 뒤로 뺐다가 돌진하며 네 번)
//   가운데: 도약 내려찍기 · 돌진 회전 · 화염 파동(앞으로 퍼진다) · 불꽃검기
//   멀리: 불꽃 세례(내 둘레에 불덩이가 떨어진다) · 불꽃검기 · 돌진 회전
//   불꽃화: 체력 70% 아래가 되면 한 번 · 20초 동안 모든 공격이 화염(화상 · 피해 ×1.15)
//   화염장막: 체력 40% 아래 · 내 둘레를 큰 불 고리로 가둔다 · 5초 · 지나가거나 고리 위에 있으면 피해와 화상
//   근접 대비: 60 안에 2초 넘게 붙어 있으면 회전 베기
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, distToSeg, GROUND_RY } from './world.js';

export const HORN = {
  near: 70, far: 170, gap: [0.45, 0.8], // 쉬지 않고 몰아친다 (2026-12-16 사용자 · 예전 1.0~1.7초)
  butt: { wind: 0.45, dist: 80, dur: 0.22, w: 16, k: 1.3, push: 420, fly: 0.7, stun: 0.8, cd: 4 }, // 뿔 박치기: 맞으면 벽 · 불벽에 부딪힐 때까지 날아간다 (부딪히면 기절)
  rush: { back: 0, backT: 0.12, wind: 0.36, dist: 120, dur: 0.45, hits: 4, r: 28, k: 0.45, cd: 7 }, // 연속 펀치: 제자리에서 웅크렸다 돌진하며 네 번 (뒤로 빼지 않는다 · 2026-12-23 사용자)
  spin: { wind: 0.4, dur: 0.7, every: 0.23, r: 62, k: 0.5, cd: 6 },                       // 회전 베기: 둘레 62 · 세 번
  leap: { wind: 0.35, air: 0.6, r: 46, k: 1.5, h: 46, cd: 6 },                             // 도약 내려찍기: 내 자리에 예고 원 → 내리꽂는다
  dash: { wind: 0.5, dist: 170, dur: 0.6, w: 22, k: 0.6, every: 0.15, cd: 8 },              // 돌진 회전: 돌며 일직선으로
  wave: { wind: 0.55, len: 160, spd: 260, arc: 1.1, band: 12, k: 1.2, cd: 7 },               // 화염 파동: 앞 부채꼴로 퍼진다
  rain: { wind: 0.6, n: [6, 8, 10], r: 34, fall: 0.65, gap: 0.12, spread: 75, k: 1.0, cd: 10 }, // 불꽃 세례: 첫 불덩이는 내 자리
  slash: { wind: 0.4, n: [1, 2, 3], gap: 0.22, spd: 345, life: 0.8, rad: 20, k: 1.1, cd: 4 },  // 불꽃검기: 크고 빠르게 (2026-12-14 사용자 ×2.5 · ×1.5) · 단계마다 하나씩 더
  pillars: { wind: 0.5, n: 7, step: 30, gap: 0.1, r: 16, k: 1.2, cd: 9 },                   // 불기둥 행진: 나를 향해 차례로 솟는다
  tornado: { wind: 0.6, life: 4, spd: 98, r: 24, tick: 0.4, k: 0.55, cd: 12 },              // 불꽃 회오리: 나를 천천히 쫓는다
  orb: { wind: 0.7, spd: 95, life: 2.4, r: 14, boom: 52, k: 1.6, n: 8, bspd: 160, bk: 0.6, cd: 11 }, // 폭염구: 느린 큰 불덩이 → 터지며 사방으로 불꽃
  ignite: { hp: 0.7, wind: 0.9, dur: 20, k: 1.15 },                                          // 불꽃화
  cage: { hp: 0.4, wind: 0.9, r: 95, band: 10, dur: 5, k: 0.5, tick: 0.4, cd: 22 },          // 화염장막
  flare: { wind: 0.5, r: 90, k: 1.0, push: 110, cd: 7 },                                    // 화염 분출: 사방으로 불을 확 내뿜으며 밀어낸다
  melee: { r: 60, t: 2 },
};
const H = HORN;

export const HornMethods = {
  hornTimers(e) {
    const K = (e.hk ||= { cd: { butt: 1, rush: 3, spin: 3, leap: 2, dash: 3, wave: 2, rain: 4, slash: 1, cage: 0, pillars: 3, tornado: 5, orb: 4, flare: 2 }, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    if (e.fireT > 0) e.fireT = Math.max(0, e.fireT - DT);
    return K;
  },
  hornPick(e, p, dist) {
    const K = e.hk, hp = e.hp / e.maxHp;
    K.meleeT = dist < H.melee.r ? K.meleeT + DT * 2 : 0;
    if (e.windT > 0) return false;
    if (!K.ignited && hp < H.ignite.hp) { K.ignited = true; return this.hornStart(e, p, 'ignite'); } // 체력 70% 아래: 불꽃화 한 번
    if (hp < H.cage.hp && K.cd.cage <= 0 && dist < 260) return this.hornStart(e, p, 'cage'); // 체력 40% 아래: 화염장막
    if (K.meleeT > H.melee.t && (K.cd.flare <= 0 || K.cd.spin <= 0)) { K.meleeT = 0; return this.hornStart(e, p, K.cd.flare <= 0 ? 'flare' : 'spin'); } // 붙어서 치면 불을 내뿜어 밀어낸다 // 붙어서 치기만 하면
    if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
    if (dist > 320) return false;
    const can = (k) => K.cd[k] <= 0, pool = [], add = (k, n = 1) => { if (can(k)) for (let i = 0; i < n; i++) pool.push(k); };
    // 맞지도 않을 기술은 안 쓴다 (2026-12-16 사용자): 닿는 거리 안에서만 · 몸으로 덤비는 것이 먼저 (2026-12-24)
    if (dist < H.near) { add('butt', 3); add('rush', 3); if (dist < H.spin.r) add('spin', 2); add('wave'); if (dist < H.flare.r - 10) add('flare'); add('leap'); }
    else if (dist < H.far) { if (dist < H.butt.dist + 8) add('butt', 2); add('leap', 3); if (dist < H.dash.dist) add('dash', 3); if (dist < H.wave.len - 10) add('wave', 2); add('slash'); if (dist < H.rush.dist + H.rush.back) add('rush', 2); if (dist > 105 && dist < H.pillars.n * H.pillars.step) add('pillars'); }
    else { add('rain', 2); add('slash', 2); if (dist < 230) add('leap', 3); if (dist < H.pillars.n * H.pillars.step) add('pillars'); }
    if (!pool.length) return false; // 걸어서 다가온다
    return this.hornStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  hornStart(e, p, k) {
    const K = e.hk || this.hornTimers(e), aim = Math.atan2(p.y - e.y, p.x - e.x), wind = (t) => { e.windT = t; e.windMax = t; }, ph = Math.min(2, e.bphase || 0);
    const [a, b] = H.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); e.dir = Math.cos(aim) >= 0 ? 1 : -1;
    const ray = (ang, len) => (this.bodyRay ? Math.min(len, this.bodyRay(e, ang, len)) : len);
    const line = (ang, len, w, dur) => this.emit({ t: 'hsGroove', x: e.x, y: e.y, ang, len, w, dur }), gather = (dur, big) => this.emit({ t: 'hsGather', id: e.id, x: e.x, y: e.y, dur, big }); // 들이받을 길: 땅에 두 줄 고랑이 달아오른다
    if (K.cd[k] != null && H[k]?.cd) K.cd[k] = H[k].cd;
    switch (k) {
      case 'butt': { const L = ray(aim, H.butt.dist); line(aim, L + 10, 9, H.butt.wind);
        e.mv = { k, own: 'horn', t: H.butt.wind + H.butt.dur + 0.2, ang: aim, L, x0: e.x, y0: e.y }; wind(H.butt.wind); return true; }
      case 'rush': { const R = H.rush, back = aim + Math.PI, B = ray(back, R.back);
        e.mv = { k, own: 'horn', t: R.backT + R.wind + R.dur + 0.2, ang: aim, ph: 'back', x0: e.x, y0: e.y, bx: e.x + Math.cos(back) * B, by: e.y + Math.sin(back) * B, n: 0 }; return true; }
      case 'spin':
        e.mv = { k, own: 'horn', t: H.spin.wind + H.spin.dur + 0.15, tick: 0 }; wind(H.spin.wind);
        this.emit({ t: 'hsWhirl', x: e.x, y: e.y, r: H.spin.r, dur: H.spin.wind }); return true;
      case 'leap': { const q = this.floorNear ? this.floorNear(p.x, p.y, e.r) || { x: p.x, y: p.y } : { x: p.x, y: p.y };
        e.mv = { k, own: 'horn', t: H.leap.wind + H.leap.air + 0.25, x0: e.x, y0: e.y, tx: q.x, ty: q.y }; wind(H.leap.wind);
        this.emit({ t: 'hsShade', x: q.x, y: q.y, r: H.leap.r, dur: H.leap.wind + H.leap.air, horn: true }); this.mobPose?.(e, 'crouch', H.leap.wind); return true; }
      case 'dash': { const L = ray(aim, H.dash.dist); line(aim, L + 8, 13, H.dash.wind);
        e.mv = { k, own: 'horn', t: H.dash.wind + H.dash.dur + 0.2, ang: aim, L, x0: e.x, y0: e.y, tick: 0 }; wind(H.dash.wind); return true; }
      case 'wave': { const W = H.wave, fa = Math.atan2(Math.sin(aim) / 0.8, Math.cos(aim)); // 납작한(×0.8) 부채 안에서 나를 향한 각
        this.emit({ t: 'hsFan', x: e.x, y: e.y, ang: fa, arc: W.arc, r: W.len, dur: W.wind }); // 부채꼴로 나가니 예고도 부채꼴
        e.mv = { k, own: 'horn', t: W.wind + W.len / W.spd + 0.2, ang: fa }; wind(W.wind); return true; }
      case 'rain': { const R = H.rain, n = R.n[ph], spots = [{ x: p.x, y: p.y }];
        for (let i = 1; i < n * 3 && spots.length < n; i++) { const q = this.floorNear?.(p.x + this.rng.range(-R.spread, R.spread), p.y + this.rng.range(-R.spread, R.spread), 4); if (q) spots.push(q); }
        spots.forEach((s, i) => { const at = R.wind + i * R.gap; this.delayed.push({ t: at, run: () => { if (e.dead) return; this.emit({ t: 'hsShade', x: s.x, y: s.y, r: R.r, dur: R.fall }); this.emit({ t: 'hsMeteor', x: s.x, y: s.y, fall: R.fall }); } });
          this.delayed.push({ t: at + R.fall, run: () => { if (e.dead) return; this.hornHit(e, (q) => Math.hypot(q.x - s.x, (q.y - s.y) / GROUND_RY) < R.r + (q.r || 5), R.k, s.x, s.y, true); this.emit({ t: 'hsBlast', x: s.x, y: s.y, r: R.r }); this.emit({ t: 'shake', v: 2 }); } }); });
        e.mv = { k, own: 'horn', t: R.wind + 0.3 }; wind(R.wind); gather(R.wind, true); return true; }
      case 'slash':
        e.mv = { k, own: 'horn', t: H.slash.wind + H.slash.gap * H.slash.n[ph] + 0.15, n: H.slash.n[ph], done: 0, ang: aim }; wind(H.slash.wind); gather(H.slash.wind); return true;
      case 'pillars': { const P = H.pillars, spots = [];
        for (let i = 1; i <= P.n; i++) { const x = e.x + Math.cos(aim) * P.step * i, y = e.y + Math.sin(aim) * P.step * i; if (this.blocked(x, y, 2)) break; spots.push({ x, y }); }
        spots.forEach((s, i) => { const at = P.wind + i * P.gap; this.emit({ t: 'hsPillarTele', x: s.x, y: s.y, r: P.r, dur: at });
          this.delayed.push({ t: at, run: () => { if (e.dead) return; this.hornHit(e, (q) => Math.hypot(q.x - s.x, (q.y - s.y) / GROUND_RY) < P.r + (q.r || 5), P.k, s.x, s.y, true); this.emit({ t: 'hsPillar', x: s.x, y: s.y }); if (i % 2 === 0) this.emit({ t: 'shake', v: 2 }); } }); });
        e.mv = { k, own: 'horn', t: P.wind + 0.3 }; wind(P.wind); gather(P.wind); return true; }
      case 'flare':
        e.mv = { k, own: 'horn', t: H.flare.wind + 0.4 }; wind(H.flare.wind); this.emit({ t: 'hsSwell', x: e.x, y: e.y, r: H.flare.r, dur: H.flare.wind }); return true;
      case 'tornado':
        e.mv = { k, own: 'horn', t: H.tornado.wind + 0.3, ang: aim }; wind(H.tornado.wind); gather(H.tornado.wind); return true;
      case 'orb':
        e.mv = { k, own: 'horn', t: H.orb.wind + 0.3, ang: aim }; wind(H.orb.wind); gather(H.orb.wind, true); return true;
      case 'ignite':
        e.mv = { k, own: 'horn', t: H.ignite.wind }; wind(H.ignite.wind); this.emit({ t: 'hsIgnite', id: e.id, x: e.x, y: e.y, dur: H.ignite.wind + 0.35 }); return true;
      case 'cage': { const C = H.cage;
        e.mv = { k, own: 'horn', t: C.wind + 0.2, x: p.x, y: p.y }; wind(C.wind); this.emit({ t: 'hsFuse', x: p.x, y: p.y, r: C.r, dur: C.wind }); return true; }
    }
    return false;
  },
  // 맞히기: 불꽃화 중이면 화상 · 피해 ×1.15 (원래 불인 기술은 늘 화상)
  hornHit(e, test, k, fx, fy, fire) {
    const lit = e.fireT > 0, prev = this.coTgt;
    for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; this.hurtPlayer(e.atk * k * (lit ? H.ignite.k : 1), lit || fire ? 'mag' : e.def.type, e, { fromX: fx ?? e.x, fromY: fy ?? e.y, status: lit || fire ? 'burn' : undefined }); if (lit && !fire && this.hurtLanded) this.emit({ t: 'hsTrail', x: q.x, y: q.y, lit: true }); }
    this.coTgt = prev;
  },
  // 뿔 기사가 남긴 것: 불꽃 회오리 · 폭염구
  updateHornObjs() {
    const L = this.hornObjs; if (!L?.length) return;
    const pl = this.player;
    for (const o of L) {
      o.t -= DT; const e = o.src; if (!e || e.dead) { o.t = 0; continue; }
      if (o.k === 'tornado') { const T = H.tornado, a = Math.atan2(pl.y - o.y, pl.x - o.x), nx = o.x + Math.cos(a) * T.spd * DT, ny = o.y + Math.sin(a) * T.spd * DT;
        if (!this.blocked(nx, ny, 4)) { o.x = nx; o.y = ny; }
        if ((o.tick -= DT) <= 0) { o.tick = T.tick; this.hornHit(e, (q) => Math.hypot(q.x - o.x, q.y - o.y) < T.r + (q.r || 5), T.k, o.x, o.y, true); }
      } else if (o.k === 'orb') { const O = H.orb, nx = o.x + o.vx * DT, ny = o.y + o.vy * DT, near = Math.hypot(pl.x - o.x, pl.y - o.y) < O.r + 6;
        if (this.blocked(nx, ny + 12, 3) || near || o.t <= 0) { o.t = 0; // 터진다: 큰 불 · 사방으로 불꽃
          this.hornHit(e, (q) => Math.hypot(q.x - o.x, q.y - o.y) < O.boom + (q.r || 5), O.k, o.x, o.y, true); this.emit({ t: 'hsBlast', x: o.x, y: o.y + 10, r: O.boom }); this.emit({ t: 'shake', v: 6 });
          for (let i = 0; i < O.n; i++) { const b = (i / O.n) * Math.PI * 2; this.projs.push({ owner: 'e', src: e, x: o.x, y: o.y, vx: Math.cos(b) * O.bspd, vy: Math.sin(b) * O.bspd, life: 0.9, dmg: e.atk * O.bk, type: 'mag', status: 'burn', rad: 6, color: '#ffb040', skind: 'hornSpark' }); }
        } else { o.x = nx; o.y = ny; } }
    }
    this.hornObjs = L.filter((o) => o.t > 0);
  },
  hornMove(e, x, y) { if (!this.blocked(x, y, e.r)) { e.x = x; e.y = y; e.moving = true; return true; } return false; },
  hornTick(e, p, mv) {
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const fire = e.windT <= 0, el = (mv.el = (mv.el || 0) + DT);
    switch (mv.k) {
      case 'butt': { const B = H.butt;
        if (fire && !mv.done) { const s = Math.min(1, (el - B.wind) / B.dur);
          this.hornMove(e, mv.x0 + Math.cos(mv.ang) * mv.L * s, mv.y0 + Math.sin(mv.ang) * mv.L * s);
          const pl = this.player; if (!mv.hit && Math.hypot(pl.x - e.x, pl.y - e.y) < B.w + e.r * 0.5) { mv.hit = true; this.hornHit(e, (q) => q === pl, B.k); this.emit({ t: 'hsRam', x: e.x + Math.cos(mv.ang) * 16, y: e.y + Math.sin(mv.ang) * 10, ang: mv.ang }); mv.won = this.hurtLanded; if (this.hurtLanded) { this.knockPlayer(e.x, e.y, B.push, { t: B.fly, wallStun: B.stun }); this.player.kb && (this.player.kb.horn = B.stun); } this.emit({ t: 'shake', v: 4 }); }
          if (this.t - (mv.trT ?? -9) > 0.05) { mv.trT = this.t; this.emit({ t: 'hsTrail', x: e.x, y: e.y, lit: e.fireT > 0 }); }
          if (s >= 1) { mv.done = true; if (!mv.hit) { this.hurtLanded = false; this.hornHit(e, (q) => Math.hypot(q.x - e.x, q.y - e.y) < B.w + (q.r || 5) + e.r * 0.5, B.k); mv.won = this.hurtLanded; if (!mv.won) { mv.stuck = true; e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; this.emit({ t: 'hsStick', id: e.id, x: e.x + e.dir * 16, y: e.y + 3, ang: mv.ang }); this.emit({ t: 'shake', v: 5 }); } } } }
        break; }
      case 'rush': { const R = H.rush;
        if (mv.ph === 'back') { const s = Math.min(1, el / R.backT), ea = 1 - (1 - s) * (1 - s); this.hornMove(e, mv.x0 + (mv.bx - mv.x0) * ea, mv.y0 + (mv.by - mv.y0) * ea);
          if (s >= 1) { mv.ph = 'wind'; mv.ang = Math.atan2(p.y - e.y, p.x - e.x); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; const dP = Math.hypot(p.x - e.x, p.y - e.y) + 8; mv.L = Math.min(R.dist, dP, this.bodyRay ? this.bodyRay(e, mv.ang, R.dist) : R.dist); /* 나를 지나치지 않게 */ mv.x0 = e.x; mv.y0 = e.y; mv.e0 = el;
            this.emit({ t: 'hsGroove', x: e.x, y: e.y, ang: mv.ang, len: mv.L + 12, w: 6, dur: R.wind }); this.emit({ t: 'hsGather', id: e.id, x: e.x, y: e.y, dur: R.wind }); } }
        else { const s = Math.min(1, (el - mv.e0 - R.wind) / R.dur);
          if (s > 0) { this.hornMove(e, mv.x0 + Math.cos(mv.ang) * mv.L * s, mv.y0 + Math.sin(mv.ang) * mv.L * s);
            if (s * R.hits >= mv.n + 0.5 && mv.n < R.hits) { mv.n++; const fx = e.x + Math.cos(mv.ang) * 14, fy = e.y + Math.sin(mv.ang) * 14; // 주먹 한 번
              this.hornHit(e, (q) => Math.hypot(q.x - fx, q.y - fy) < R.r + (q.r || 5), R.k, fx, fy); this.emit({ t: 'hsJab', x: fx, y: fy - 13 + (mv.n % 2) * 5, ang: mv.ang, lit: e.fireT > 0 }); } } }
        break; }
      case 'spin': { const S = H.spin;
        if (fire) { mv.tick -= DT; if (mv.tick <= 0 && el < S.wind + S.dur) { mv.tick = S.every; this.hornHit(e, (q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < S.r + (q.r || 5), S.k); this.emit({ t: 'hsSpin', id: e.id, x: e.x, y: e.y, r: S.r, lit: e.fireT > 0, n: mv.n = (mv.n || 0) + 1 }); } }
        break; }
      case 'leap': { const L = H.leap;
        if (fire && !mv.done) { const s = Math.min(1, (el - L.wind) / L.air), ea = s * s * (3 - 2 * s);
          e.x = mv.x0 + (mv.tx - mv.x0) * ea; e.y = mv.y0 + (mv.ty - mv.y0) * ea; e.jumpH = L.h * Math.sin(s * Math.PI); e.moving = true;
          if (s >= 1) { mv.done = true; e.jumpH = 0; this.hornHit(e, (q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < L.r + (q.r || 5), L.k);
            this.emit({ t: 'hsLand', x: e.x, y: e.y, r: L.r, lit: e.fireT > 0 }); this.emit({ t: 'shake', v: 7 }); this.emit({ t: 'hitstop', v: 0.05, id: e.id }); } }
        break; }
      case 'dash': { const D = H.dash;
        if (fire && !mv.done) { const s = Math.min(1, (el - D.wind) / D.dur); this.hornMove(e, mv.x0 + Math.cos(mv.ang) * mv.L * s, mv.y0 + Math.sin(mv.ang) * mv.L * s);
          mv.tick -= DT; if (mv.tick <= 0) { mv.tick = D.every; this.hornHit(e, (q) => Math.hypot(q.x - e.x, q.y - e.y) < D.w + (q.r || 5) + e.r * 0.4, D.k); this.emit({ t: 'hsSpin', id: e.id, x: e.x, y: e.y, r: D.w + 14, lit: e.fireT > 0, n: mv.n = (mv.n || 0) + 1 }); this.emit({ t: 'hsTrail', x: e.x, y: e.y, lit: e.fireT > 0 }); }
          if (s >= 1) mv.done = true; }
        break; }
      case 'wave': { const W = H.wave;
        if (fire) { const r = (el - W.wind) * W.spd;
          if (!mv.sent) { mv.sent = true; this.emit({ t: 'hsWave', x: e.x, y: e.y, ang: mv.ang, arc: W.arc, len: W.len, spd: W.spd }); this.emit({ t: 'shake', v: 3 }); }
          if (r <= W.len && !mv.hit) this.hornHit(e, (q) => { const dx = q.x - e.x, dy = (q.y - e.y) / 0.8, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); // 불벽 그림 · 부채 예고처럼 세로 ×0.8
            const ok = Math.abs(d - r) < W.band + (q.r || 5) && Math.abs(da) < W.arc / 2 + (q.r || 5) / Math.max(d, 20) && !(mv.got ||= new Set()).has(q); if (ok) mv.got.add(q); return ok; }, W.k, e.x, e.y, true); }
        break; }
      case 'slash': { const S = H.slash;
        if (fire && mv.done < mv.n && el >= S.wind + mv.done * S.gap) {
          const a = this.bossLeadAng ? this.bossLeadAng(e, S.spd, e.x, e.y - 10) : Math.atan2(p.y - e.y, p.x - e.x), x = e.x + Math.cos(a) * 12, y = e.y - 10 + Math.sin(a) * 6;
          this.projs.push({ owner: 'e', src: e, x, y, vx: Math.cos(a) * S.spd, vy: Math.sin(a) * S.spd, life: S.life, dmg: e.atk * S.k * (e.fireT > 0 ? H.ignite.k : 1), type: 'mag', status: 'burn', rad: S.rad, color: '#ffb040', skind: 'hornSlash', pierce: 9, hit: new Set() });
          mv.done++; this.emit({ t: 'hsSwing', id: e.id, x, y: y + 10, ang: a }); }
        break; }
      case 'flare':
        if (fire && !mv.done) { mv.done = true; const F = H.flare, pl = this.player;
          this.hornHit(e, (q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < F.r + (q.r || 5), F.k, e.x, e.y, true);
          if (Math.hypot(pl.x - e.x, (pl.y - e.y) / GROUND_RY) < F.r + 8) this.knockPlayer(e.x, e.y, F.push, { t: 0.4 });
          this.emit({ t: 'hsFlare', x: e.x, y: e.y, r: F.r }); this.emit({ t: 'shake', v: 8 }); this.emit({ t: 'hitstop', v: 0.06, id: e.id }); }
        break;
      case 'tornado':
        if (fire && !mv.done) { mv.done = true; const a = mv.ang; (this.hornObjs ||= []).push({ k: 'tornado', x: e.x + Math.cos(a) * 20, y: e.y + Math.sin(a) * 20, t: H.tornado.life, tick: 0, src: e }); }
        break;
      case 'orb':
        if (fire && !mv.done) { mv.done = true; const a = this.bossLeadAng ? this.bossLeadAng(e, H.orb.spd, e.x, e.y - 12) : mv.ang; (this.hornObjs ||= []).push({ k: 'orb', x: e.x + Math.cos(a) * 16, y: e.y - 12 + Math.sin(a) * 8, vx: Math.cos(a) * H.orb.spd, vy: Math.sin(a) * H.orb.spd, t: H.orb.life, src: e }); this.emit({ t: 'hsSwing', id: e.id, x: e.x, y: e.y, ang: a }); }
        break;
      case 'ignite':
        if (fire && !mv.done) { mv.done = true; e.fireT = H.ignite.dur; this.emit({ t: 'hsLit', x: e.x, y: e.y }); this.emit({ t: 'shake', v: 6 }); }
        break;
      case 'cage':
        if (fire && !mv.done) { mv.done = true; const C = H.cage; (this.hornCages ||= []).push({ x: mv.x, y: mv.y, r: C.r, t: C.dur, max: C.dur, tick: 0, src: e, ins: null }); this.emit({ t: 'hsCage', x: mv.x, y: mv.y, r: C.r, dur: C.dur }); this.emit({ t: 'shake', v: 5 }); }
        break;
    }
    if (mv.t > 0) return true;
    e.mv = null; e.jumpH = 0;
    return true;
  },
  // 화염장막: 고리 위에 있거나 고리를 넘으면 피해 · 화상 (0.4초마다 한 번 · 넘는 순간은 바로)
  updateHornCages() {
    const L = this.hornCages; if (!L?.length) return;
    for (const c of L) {
      c.t -= DT; c.tick -= DT; if (c.src?.dead) c.t = Math.min(c.t, 0);
      const pl = this.player, d = Math.hypot(pl.x - c.x, (pl.y - c.y) / 0.75), on = Math.abs(d - c.r) < H.cage.band + (pl.r || 5), inside = d < c.r;
      const crossed = c.ins != null && c.ins !== inside; c.ins = inside;
      if (crossed && pl.kb && c.t > 0) { const st = pl.kb.horn; pl.kb = null; const a = Math.atan2((pl.y - c.y) / 0.75, pl.x - c.x), rr = c.r + (inside ? 8 : -8); pl.x = c.x + Math.cos(a) * rr; pl.y = c.y + Math.sin(a) * rr * 0.75; c.ins = !inside; if (st) this.ccPlayer({ stun: st }); this.emit({ t: 'hsBlast', x: pl.x, y: pl.y, r: 18 }); } // 날아가다 불벽에 부딪혔다
      if ((on || crossed) && (c.tick <= 0 || crossed) && c.t > 0) { c.tick = H.cage.tick; this.hurtPlayer((c.src?.atk || 30) * H.cage.k, 'mag', c.src, { fromX: c.x, fromY: c.y, status: 'burn' }); }
    }
    this.hornCages = L.filter((c) => c.t > 0);
  },
};

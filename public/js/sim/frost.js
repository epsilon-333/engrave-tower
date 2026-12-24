// 서리 회랑 보스 둘 (2026-12-16 사용자 시트 · tools/frost_cut.py)
//   35층 수호자 눈사람 (frostOgre.ownKit = 'snow' · u_snowman): 배치기 · 눈 내려찍기(얼음판) · 눈 뿜기 / 눈덩이 던지기 · 눈덩이 굴리기(구를수록 커진다) · 미니 눈골렘(근접만 · 통통 튄다)
//     / 멀리 눈덩이 셋 · 배 미끄러지기(벽에 부딪히면 기절) · 2단계 눈덩이가 터지며 작은 눈덩이 넷 · 3단계 하늘에서 눈덩이 · 내려찍기 두 번
//   40층 주인 얼음 여왕 (climbWitch.ownKit = 'queen' · u_iceQueen): 가까이 얼음벽 밀치기 · 얼음 가시(확 솟는다) / 얼음 창 셋 · 얼음 덩어리(터져 조각 · 3단계 조각이 한 번 더 터진다) · 얼음 혜성 · 눈가루 순간이동
//     2단계부터 얼음벽에 밀려난 자리에 고드름이 떨어진다 (밀려난 뒤 0.5초 · 바로 대시해야 한다)
//   얼음판(`frostIce`): 밟으면 미끄러진다 (world.js 걷기 · p.slipT)
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, GROUND_RY } from './world.js';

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
const Q = QUEEN;
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

export const FrostMethods = {
  // 날아가는 얼음 덩어리
  updateQueenChunk() {
    const p = this.player, L = this.frostObjs; if (!L?.length) return;
    for (const o of L) {
      const e = o.src; o.t -= DT; if (!e || e.dead) { o.t = 0; this.emit({ t: 'frostPop', x: o.x, y: o.y, r: o.r || 10 }); continue; }
      if (o.k === 'chunk') { const C = Q.chunk, nx = o.x + o.vx * DT, ny = o.y + o.vy * DT, near = Math.hypot(p.x - o.x, p.y + 10 - o.y) < C.r + 6;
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

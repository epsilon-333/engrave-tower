// 65층 수호자 뇌철 군주 (lodestorm.ownKit = 'lode' · 2026-12-22 사용자: 전기력과 자기력을 자유자재로 다루는 보스 · tools/lodestorm.py)
//   자기력: 척력(밀쳐냄) · 인력(끌어당김 → 방전) · 쇳조각(부채로 날아가 멈췄다가 되당겨져 한 번 더 벤다) · 떨어져 날아가는 주먹 · 극성(내 발밑 자석: 빨강 = 밀려난다 · 파랑 = 끌려간다)
//   전기력: 낙뢰(내 갈 길에 차례로) · 피뢰침(쇠막대를 꽂고 그 사이에 번개 줄) · 전자기포(긴 예고선 → 쏘고 나면 과열 = 빈틈)
//   2단계: 극성 · 낙뢰 뒤 불똥 넷 · 피뢰침 넷 / 3단계: 자기 폭풍(쇳조각 두 겹이 서로 반대로 돈다 · 빈 틈이 있다) · 전자기포 두 번 · 피뢰침 다섯(대각선)
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, GROUND_RY } from './world.js';

export const LODE = {
  near: 74, far: 165, gap: [0.5, 0.85],
  fist: { wind: 0.5, len: 118, out: 0.2, back: 0.34, w: 13, k: 1.2, push: 60, cd: 3 },                         // 주먹이 떨어져 날아갔다 돌아온다
  push: { wind: 0.55, r: 92, k: 1.0, push: 135, wall: 0.8, cd: 6 },                                            // 척력 · 벽에 부딪히면 기절
  scrap: { wind: 0.5, n: [5, 7, 9], arc: [0.95, 1.25, 1.6], len: 165, out: 0.42, hang: 0.55, back: 0.5, rad: 9, k: 0.7, cd: 6 }, // 쇳조각: 나갈 때 한 번 · 되당길 때 한 번
  rods: { wind: 0.5, n: [3, 4, 5], ring: 84, fall: 0.75, r: 18, k: 0.9, beat: 1.05, tele: 0.55, beats: 3, w: 13, zk: 1.0, stun: 0.3, cd: 13 }, // 피뢰침: 꽂히고 → 사이에 번개 줄 세 번
  bolts: { wind: 0.45, n: [4, 6, 8], gap: 0.27, tele: 0.62, r: 23, k: 1.1, sparks: 4, sk: 0.4, cd: 6 },         // 낙뢰
  pull: { wind: 0.55, dur: 0.85, spd: 105, range: 250, boom: 66, bw: 0.34, k: 1.5, stun: 0.4, cd: 9 },           // 인력 → 방전 (멀어지면 버틴다)
  pole: { wind: 0.95, force: 165, wall: 0.8, range: 270, boom: 66, bw: 0.4, k: 1.4, cd: 9 },                    // 극성: 빨강 밀림 · 파랑 끌림 → 방전
  rail: { wind: 0.8, lock: 0.3, len: 420, w: 20, k: 2.0, again: 0.7, over: 1.7, takeK: 1.4, cd: 10 },          // 전자기포 · 과열
  storm: { wind: 0.7, dur: 8, rings: [{ r: 62, n: 5, v: 1.5, gap: 1.9 }, { r: 112, n: 8, v: -1.0, gap: 1.7 }], rad: 9, k: 0.75, cd: 24 }, // 자기 폭풍
  melee: { r: 62, t: 2 },
};
const L = LODE, TAU = Math.PI * 2;
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const segD = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - x1 - dx * t, py - y1 - dy * t); };
// 폭풍 조각의 자리 (그림도 같은 것을 쓴다): 고리의 한쪽은 비어 있다
export const stormPieces = (o) => { const out = [], grow = Math.min(1, (L.storm.dur - o.t) / 0.6);
  L.storm.rings.forEach((R, j) => { for (let i = 0; i < R.n; i++) { const a = o.a0 + o.age * R.v + (i / (R.n - 1)) * (TAU - R.gap), r = (R.r + Math.sin(o.age * 1.3 + j * 2) * 9) * grow; out.push({ x: o.x + Math.cos(a) * r, y: o.y + Math.sin(a) * r * GROUND_RY, a, i: i + j * 9, ring: j }); } }); return out; };

export const LodeMethods = {
  lodeTimers(e) {
    const K = (e.lk ||= { cd: { fist: 0.5, push: 2, scrap: 1, rods: 4, bolts: 1.5, pull: 3, pole: 2, rail: 5, storm: 0 }, meleeT: 0, pol: 1 });
    for (const k in K.cd) K.cd[k] -= DT;
    return K;
  },
  lodePick(e, p, dist) {
    const K = e.lk, ph = Math.min(2, e.bphase || 0);
    K.meleeT = dist < L.melee.r ? K.meleeT + DT * 2 : 0;
    if (e.windT > 0) return false;
    if (K.meleeT > L.melee.t && K.cd.push <= 0) { K.meleeT = 0; return this.lodeStart(e, p, 'push'); } // 붙어서 치면 척력
    if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
    if (dist > 360) return false;
    if (ph >= 2 && K.cd.storm <= 0) return this.lodeStart(e, p, 'storm'); // 3단계가 되면 바로 · 그 뒤 24초마다
    const pool = [], add = (k, n = 1) => { if (K.cd[k] <= 0) for (let i = 0; i < n; i++) pool.push(k); };
    const rods = this.lodeObjs?.some((o) => o.k === 'rods'), see = this.rayLen(e.x, e.y, ang(e, p), dist) >= dist - 8;
    if (dist < L.near) { add('fist', 3); add('push'); add('scrap'); }
    else if (dist < L.far) { if (dist < L.fist.len - 6) add('fist'); if (see && dist < 135) add('scrap', 3); add('bolts', 2); if (!rods) add('rods', 2); if (see && dist < 150) add('pull'); }
    else { if (see) { add('rail', 3);  } add('bolts', 2); if (!rods) add('rods'); }
    if (ph >= 1 && dist < 200 && see) add('pole', 3);
    if (!pool.length) return false;
    return this.lodeStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  lodeStart(e, p, k) {
    const K = e.lk || this.lodeTimers(e), ph = Math.min(2, e.bphase || 0), aim = ang(e, p), M = L[k];
    const [a, b] = L.gap; e.mvCd = this.rng.range(a, b); e.dir = Math.cos(aim) >= 0 ? 1 : -1; K.cd[k] = M.cd;
    const mv = e.mv = { k, own: 'lode', t: 9, el: 0, ph, ang: aim, pose: 0 }; e.windT = M.wind; e.windMax = M.wind;
    switch (k) {
      case 'fist': { mv.ang = this.bossLeadAng(e, 420); mv.L = this.rayLen(e.x, e.y, mv.ang, M.len); this.lodeLine(e.x, e.y, mv.ang, mv.L, M.wind); break; }
      case 'push': this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: M.r, dur: M.wind }); this.emit({ t: 'lodeGather', id: e.id, x: e.x, y: e.y, dur: M.wind, pol: 1, r: M.r }); break;
      case 'scrap': mv.ang = this.bossLeadAng(e, 380); this.emit({ t: 'hornFanTele', x: e.x, y: e.y, ang: mv.ang, arc: M.arc[ph], r: M.len, dur: M.wind }); this.emit({ t: 'lodeGather', id: e.id, x: e.x, y: e.y, dur: M.wind, pol: 0, r: 60 }); break;
      case 'pull': this.emit({ t: 'lodeGather', id: e.id, x: e.x, y: e.y, dur: M.wind, pol: -1, r: 90 }); break;
      case 'pole': K.pol = -K.pol; mv.pol = K.pol; this.emit({ t: 'lodePole', x: p.x, y: p.y, pol: mv.pol, dur: M.wind }); this.emit({ t: 'lodeGather', id: e.id, x: e.x, y: e.y, dur: M.wind, pol: mv.pol, r: 70 }); break;
      case 'rail': this.emit({ t: 'lodeCharge', id: e.id, dur: M.wind }); break;
      case 'storm': this.emit({ t: 'lodeGather', id: e.id, x: e.x, y: e.y, dur: M.wind, pol: 0, r: 130 }); break;
    }
    return true;
  },
  lodeLine(x, y, a, len, dur) { this.emit({ t: 'lineTele', x1: x, y1: y, x2: x + Math.cos(a) * len, y2: y + Math.sin(a) * len, dur, color: '#ff3a3a', w: 3 }); },
  // 방전: 끌려온 나를 노려 둘레가 터진다 (예고 원 → 터짐)
  lodeBlast(e, r, wind, k, stun) {
    this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r, dur: wind }); const x = e.x, y = e.y;
    this.delayed.push({ t: wind, run: () => { if (e.dead) return; this.emit({ t: 'lodeBlast', x, y, r }); this.emit({ t: 'shake', v: 6 });
      if (this.frostHit(e, (q) => Math.hypot(q.x - x, (q.y - y) / GROUND_RY) < r + (q.r || 5), k, x, y, null)) this.ccPlayer({ stun }); } });
  },
  lodeTick(e, p, mv) {
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const M = L[mv.k], ph = mv.ph, w0 = mv.el < (M?.wind || 0); mv.el += DT; mv.t = 9; const el = mv.el, fire = w0 && el >= M.wind, aft = el - (M?.wind || 0);
    const end = (T) => { if (aft >= T) { e.mv = null; e.windT = 0; } return true; };
    if (el > 0.02 && mv.k !== 'rail' && w0 && mv.k !== 'fist' && mv.k !== 'scrap') e.dir = p.x >= e.x ? 1 : -1;
    switch (mv.k) {
      case 'fist': { mv.pose = el < M.wind ? 0 : aft < M.out + 0.1 ? 1 : aft < M.out + M.back ? 2 : 3;
        if (fire) this.emit({ t: 'lodeFist', id: e.id, ang: mv.ang, len: mv.L, out: M.out, back: M.back });
        if (aft >= 0 && !mv.hit) { const u = aft < M.out ? aft / M.out : Math.max(0, 1 - (aft - M.out) / M.back), x = e.x + Math.cos(mv.ang) * mv.L * u, y = e.y + Math.sin(mv.ang) * mv.L * u;
          if (Math.hypot(p.x - x, p.y - y) < M.w + (p.r || 5) || (aft < M.out && segD(p.x, p.y, e.x, e.y, x, y) < M.w)) { mv.hit = true; if (this.frostHit(e, (q) => q === p, M.k, x, y, null)) this.knockPlayer(e.x, e.y, aft < M.out ? M.push : 20, { t: 0.25 }); this.emit({ t: 'lodeSpark', x: p.x, y: p.y - 8, n: 10 }); this.emit({ t: 'shake', v: 4 }); } }
        return end(M.out + M.back + 0.1); }
      case 'push': mv.pose = el < M.wind * 0.55 ? 0 : el < M.wind ? 1 : 3;
        if (fire) { this.emit({ t: 'lodePush', x: e.x, y: e.y, r: M.r }); this.emit({ t: 'shake', v: 6 });
          if (this.frostHit(e, (q) => Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) < M.r + (q.r || 5), M.k, e.x, e.y, null, { sure: true })) this.knockPlayer(e.x, e.y, M.push, { t: 0.4, wallStun: M.wall }); }
        return end(0.4);
      case 'scrap': mv.pose = el < M.wind * 0.6 ? 0 : el < M.wind ? 1 : aft < M.out + M.hang ? 3 : 1;
        if (fire) { const n = M.n[ph], arc = M.arc[ph], ps = [];
          for (let i = 0; i < n; i++) { const a = mv.ang + ((i / (n - 1)) - 0.5) * arc, d = this.rayLen(e.x, e.y, a, M.len * (i % 2 ? 0.8 : 1)); ps.push({ tx: e.x + Math.cos(a) * d, ty: e.y + Math.sin(a) * d, x: e.x, y: e.y, i }); }
          (this.lodeObjs ||= []).push({ k: 'scrap', src: e, x0: e.x, y0: e.y, ps, el: 0, t: M.out + M.hang + M.back, hitA: false, hitB: false }); this.emit({ t: 'lodeThrow', x: e.x, y: e.y }); }
        return end(M.out + M.hang + M.back * 0.7);
      case 'rods': mv.pose = el < M.wind * 0.5 ? 0 : el < M.wind ? 1 : 3;
        if (fire) { const n = M.n[ph], a0 = this.rng.range(0, TAU), ps = [];
          for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, q = this.floorNear(p.x + Math.cos(a) * M.ring, p.y + Math.sin(a) * M.ring * 0.85, 8); if (q && !ps.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 24)) ps.push(q); }
          ps.forEach((q) => this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r: M.r, dur: M.fall }));
          (this.lodeObjs ||= []).push({ k: 'rods', src: e, ps, el: 0, n: 0, star: ph >= 2, t: M.fall + M.beats * M.beat + 0.5 }); }
        return end(0.4);
      case 'bolts': mv.pose = el < M.wind * 0.5 ? 0 : el < M.wind ? 1 : 2 + (Math.floor(aft / M.gap) & 1); mv.n ||= 0;
        if (aft >= mv.n * M.gap && mv.n < M.n[ph]) { mv.n++; const s = mv.n % 3 === 0 ? { x: p.x, y: p.y } : this.bossLead(e, M.tele, 1), q = this.floorNear(s.x, s.y, 4) || p, x = q.x, y = q.y; // 둘은 갈 자리 · 하나는 지금 자리
          this.emit({ t: 'telegraphCircle', x, y, r: M.r, dur: M.tele }); this.emit({ t: 'lodeBoltTele', x, y, dur: M.tele });
          this.delayed.push({ t: M.tele, run: () => { if (e.dead) return; this.emit({ t: 'lodeBolt', x, y, r: M.r }); this.emit({ t: 'shake', v: 3 });
            this.frostHit(e, (o) => Math.hypot(o.x - x, (o.y - y) / GROUND_RY) < M.r + (o.r || 5), M.k, x, y, null);
            if (ph >= 1) for (let i = 0; i < M.sparks; i++) { const a = (i / M.sparks) * TAU + (ph >= 2 ? Math.PI / 4 * (mv.n & 1) : 0); this.projs.push({ owner: 'e', src: e, x, y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, life: 0.6, dmg: e.atk * M.sk, type: e.def.type, rad: 4, skind: 'lodeSpark', color: '#ffee90' }); } } }); }
        return end(M.n[ph] * M.gap + 0.35);
      case 'pull': mv.pose = el < M.wind ? 0 : aft < M.dur * 0.6 ? 1 : aft < M.dur ? 2 : 3;
        if (fire) this.emit({ t: 'lodePull', id: e.id, dur: M.dur });
        if (aft >= 0 && aft < M.dur) { const d = Math.hypot(p.x - e.x, p.y - e.y); // 발이 끌린다: 멀어지게 걸으면 거의 버틴다 · 대시하면 벗어난다
          if (d > e.r + 12 && d < M.range && !p.leap && !(p.airT > 0) && !p.down) this.move(p, (e.x - p.x) / d * M.spd * DT, (e.y - p.y) / d * M.spd * DT); }
        if (aft >= M.dur && !mv.done) { mv.done = true; this.lodeBlast(e, M.boom, M.bw, M.k, M.stun); }
        return end(M.dur + M.bw + 0.2);
      case 'pole': mv.pose = el < M.wind * 0.35 ? 0 : el < M.wind ? 1 : 3;
        if (fire) { this.emit({ t: 'lodeSnap', x: p.x, y: p.y, x2: e.x, y2: e.y, pol: mv.pol }); this.emit({ t: 'shake', v: 4 }); const d = Math.hypot(p.x - e.x, p.y - e.y);
          if (d < M.range + 40) { if (mv.pol > 0) this.knockPlayer(e.x, e.y, M.force, { t: 0.42, wallStun: M.wall }); else { this.knockPlayer(e.x, e.y, Math.max(0, Math.min(M.force, d - e.r - 14)), { t: 0.35, ang: Math.atan2(e.y - p.y, e.x - p.x) }); this.lodeBlast(e, M.boom, 0.35 + M.bw, M.k, 0.4); } } }
        return end(mv.pol > 0 ? 0.45 : 0.35 + M.bw + 0.15);
      case 'rail': { const shots = ph >= 2 ? 2 : 1, n = mv.n || 0, at = M.wind + n * M.again, lockAt = at - M.lock;
        mv.pose = n && el < M.wind + (n - 1) * M.again + 0.3 ? 3 : el < 0.35 ? 0 : 1 + (Math.floor(el * 10) & 1);
        if (n < shots && !mv.lock) { mv.ang = this.bossLeadAng(e, 700); e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1; mv.len = this.rayLen(e.x, e.y, mv.ang, M.len); if (el < lockAt) this.emitAim(e, mv); }
        if (n < shots && el >= lockAt && !mv.lock) { mv.lock = true; this.lodeLine(e.x, e.y, mv.ang, mv.len, M.lock); }
        if (n < shots && el >= at) { mv.n = n + 1; mv.lock = false; const x2 = e.x + Math.cos(mv.ang) * mv.len, y2 = e.y + Math.sin(mv.ang) * mv.len;
          this.emit({ t: 'lodeRail', id: e.id, x1: e.x + Math.cos(mv.ang) * 20, y1: e.y + Math.sin(mv.ang) * 20, x2, y2, w: M.w }); this.emit({ t: 'shake', v: 9 });
          if (this.frostHit(e, (q) => segD(q.x, q.y, e.x, e.y, x2, y2) < M.w + (q.r || 5) * 0.6, M.k, e.x, e.y, null)) this.knockPlayer(e.x, e.y, 70, { t: 0.3 }); }
        if (el >= M.wind + (shots - 1) * M.again + 0.35) { e.mv = { k: 'over', own: 'lode', t: 9, el: 0, pose: 0 }; e.windT = 0; e.exposedT = M.over; e.exposeMul = M.takeK; this.emit({ t: 'lodeOver', id: e.id, dur: M.over }); } // 과열: 자력이 풀려 조각이 늘어진다 = 빈틈
        return true; }
      case 'over': mv.pose = el < 0.15 || el > L.rail.over - 0.2 ? 0 : 1; if (el >= L.rail.over) { e.mv = null; e.exposedT = 0; } return true;
      case 'storm': mv.pose = el < M.wind * 0.4 ? 0 : el < M.wind * 0.7 ? 1 : 3;
        if (fire) { (this.lodeObjs ||= []).push({ k: 'storm', src: e, x: e.x, y: e.y, a0: ang(e, p) + 0.95 - 0.0, age: 0, t: M.dur, hits: new Map() }); this.emit({ t: 'lodePush', x: e.x, y: e.y, r: 60, soft: true }); this.emit({ t: 'shake', v: 7 }); }
        return end(0.4);
    }
    e.mv = null; return false;
  },
  emitAim(e, mv) { e.railAim = { a: mv.ang, len: mv.len, t: this.t }; }, // 겨누는 동안의 가는 점선 (render/magnetfx.js가 읽는다)
  updateLode() {
    const O = this.lodeObjs; if (!O?.length) return; const p = this.player;
    for (const o of O) {
      const e = o.src; o.t -= DT; o.el = (o.el || 0) + DT;
      if (!e || e.dead) { this.emit({ t: 'lodeDrop', o }); o.t = 0; continue; }
      if (o.k === 'scrap') { const M = L.scrap, back = o.el - M.out - M.hang, was = back - DT;
        if (back >= 0 && was < 0) { for (const q of o.ps) { q.sx = q.x; q.sy = q.y; } this.emit({ t: 'lodeYank', id: e.id }); }
        for (const q of o.ps) {
          if (o.el < M.out) { const u = 1 - (1 - o.el / M.out) ** 2; q.x = o.x0 + (q.tx - o.x0) * u; q.y = o.y0 + (q.ty - o.y0) * u; }
          else if (back >= 0) { const u = Math.min(1, (back / M.back) ** 2); q.x = q.sx + (e.x - q.sx) * u; q.y = q.sy + (e.y - q.sy) * u; }
          const f = o.el < M.out ? 'hitA' : back >= 0 ? 'hitB' : null;
          if (f && !o[f] && Math.hypot(p.x - q.x, p.y - q.y) < M.rad + (p.r || 5)) { o[f] = true; if (this.frostHit(e, (t) => t === p, M.k, q.x, q.y, 'bleed')) this.emit({ t: 'lodeSpark', x: p.x, y: p.y - 8, n: 6 }); }
        }
      } else if (o.k === 'rods') { const M = L.rods;
        if (!o.down && o.el >= M.fall) { o.down = true; for (const q of o.ps) { this.emit({ t: 'lodeRodHit', x: q.x, y: q.y, r: M.r }); this.frostHit(e, (t) => Math.hypot(t.x - q.x, (t.y - q.y) / GROUND_RY) < M.r + (t.r || 5), M.k, q.x, q.y, null); } this.emit({ t: 'shake', v: 5 }); }
        const b = o.el - M.fall - 0.25 - o.n * M.beat; // 박자마다 예고선 → 번개 줄
        if (o.down && o.n < M.beats && b >= 0 && !o.links) { const N = o.ps.length, st = o.star && o.n === 2 && N >= 4 ? 2 : 1; o.links = o.n === 1 || (o.n === 0 && !o.star) ? o.ps.map((q) => [q, { x: p.x * 2 - q.x, y: p.y * 2 - q.y }]) : o.ps.map((q, i) => [q, o.ps[(i + st) % N]]).filter(([a, c]) => a !== c); /* 내 자리를 꿰뚫는 별 모양 ↔ 둘레 (예전엔 둘레만 이어 가만히 있으면 안 맞았다) */
          for (const [a, c] of o.links) this.lodeLine(a.x, a.y, Math.atan2(c.y - a.y, c.x - a.x), Math.hypot(c.x - a.x, c.y - a.y), M.tele); }
        if (o.links && b >= M.tele) { let hit = false; for (const [a, c] of o.links) { this.emit({ t: 'lodeLink', x1: a.x, y1: a.y, x2: c.x, y2: c.y }); if (segD(p.x, p.y, a.x, a.y, c.x, c.y) < M.w + (p.r || 5) * 0.5) hit = true; }
          if (hit && this.frostHit(e, (t) => t === p, M.zk, p.x, p.y, null)) this.ccPlayer({ stun: M.stun }); o.links = null; o.n++; this.emit({ t: 'shake', v: 3 }); }
      } else if (o.k === 'storm') { const M = L.storm; o.age += DT; o.x = e.x; o.y = e.y; for (const [q, t] of o.hits) o.hits.set(q, t - DT);
        if (M.dur - o.t > 0.5) for (const s of stormPieces(o)) if (!(o.hits.get(p) > 0) && Math.hypot(p.x - s.x, p.y - s.y) < M.rad + (p.r || 5)) { o.hits.set(p, 0.6); if (this.frostHit(e, (t) => t === p, M.k, s.x, s.y, 'bleed')) this.emit({ t: 'lodeSpark', x: p.x, y: p.y - 8, n: 6 }); }
      }
    }
    this.lodeObjs = O.filter((o) => o.t > 0);
  },
};

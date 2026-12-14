// 불채찍 악마 = 균열 수호자 (30층 주인 climbRift · 2026-12-13 사용자 「30층(채찍) 만들어봐」): 거리와 상황에 맞춰 기술을 고른다 (data/monsters.js climbRift.ownKit = 'whip')
//   그림은 사용자 시트(tools/boss_cut.py climbRift): 공격 줄 = 채찍 휘두르기 · 기술 줄 = 채찍 돌리기
//   가까이: 채찍 후려치기(앞 부채꼴) · 채찍 돌리기(둘레 · 밀어낸다)
//   가운데: 불채찍(일직선 · 길게) · 휘감아 끌기(맞으면 끌려와 0.6초 기절 → 바로 후려치기)
//   멀리: 용암 균열(땅을 따라 갈라지며 불이 솟는다 · 셋/다섯) · 불티 뿌리기(부채꼴 불덩이)
//   근접 대비: 60 안에 3초 넘게 붙어 있으면 채찍 돌리기
//   단계: 2단계부터 불채찍을 두 번(두 번째는 내가 갈 자리) · 3단계 불채찍 자리에 용암이 3초 남고 균열 다섯 · 돌리기 둘레 ×1.3
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, distToSeg } from './world.js';

export const WHIP = {
  near: 72, far: 170, gap: [1.1, 1.8],
  swing: { wind: 0.45, r: 86, arc: 1.7, k: 1.3 },                                 // 후려치기: 앞 부채꼴 86 · 130%
  spin: { wind: 0.55, dur: 0.9, every: 0.3, r: 80, k: 0.6, push: 80, p3: 1.3, cd: 7 }, // 돌리기: 0.9초 동안 0.3초마다 60% · 끝에 밀어낸다
  lash: { wind: 0.6, len: 170, w: 10, k: 1.4, again: 0.45, lava: 3, cd: 3.5 },   // 불채찍: 일직선 170 · 140% · 2단계부터 두 번 · 3단계 용암 3초
  grab: { wind: 0.55, len: 210, w: 9, k: 0.7, stun: 0.6, near: 34, cd: 9 },      // 휘감아 끌기: 맞으면 보스 앞 34까지 끌려온다
  crack: { n: [3, 3, 5], wind: 0.85, len: 260, spread: 0.32, w: 14, k: 1.2, cd: 8 }, // 용암 균열: 나를 가운데 두고 부채꼴로
  embers: { n: 7, wind: 0.5, fan: 0.9, speed: 150, life: 1.6, k: 0.8, cd: 6 },  // 불티 뿌리기
  melee: { r: 60, t: 2 },
};
const W = WHIP;
const hand = (e, a) => ({ x: e.x + Math.cos(a) * 10, y: e.y - 14 + Math.sin(a) * 6 }); // 채찍을 쥔 손

export const WhipMethods = {
  whipTimers(e) {
    const K = (e.wk ||= { cd: { spin: 3, lash: 1, grab: 3, crack: 2, embers: 2 }, meleeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    return K;
  },
  whipPick(e, p, dist) {
    const K = e.wk;
    K.meleeT = dist < W.melee.r ? K.meleeT + DT : 0;
    if (e.windT > 0) return false;
    if (K.meleeT > W.melee.t && K.cd.spin <= 0) { K.meleeT = 0; return this.whipStart(e, p, 'spin'); } // 붙어서 치기만 하면
    if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
    if (dist > 320) return false;
    const can = (k) => K.cd[k] <= 0, pool = [];
    if (dist < W.near) { pool.push('swing', 'swing', 'swing'); if (can('spin')) pool.push('spin'); if (can('lash')) pool.push('lash'); }
    else if (dist < W.far) { if (can('lash')) pool.push('lash', 'lash'); if (can('grab')) pool.push('grab', 'grab'); if (can('embers')) pool.push('embers'); if (can('crack')) pool.push('crack'); }
    else { if (can('crack')) pool.push('crack', 'crack'); if (can('embers')) pool.push('embers'); if (can('grab') && dist < W.grab.len) pool.push('grab'); }
    if (!pool.length) return false; // 걸어서 다가온다
    return this.whipStart(e, p, pool[this.rng.int(0, pool.length - 1)]);
  },
  whipStart(e, p, k) {
    const K = e.wk || this.whipTimers(e), aim = Math.atan2(p.y - e.y, p.x - e.x), wind = (t) => { e.windT = t; e.windMax = t; }, ph = e.bphase || 0;
    const [a, b] = W.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); e.dir = Math.cos(aim) >= 0 ? 1 : -1;
    const tele = (ang, len, w, dur) => { const h = hand(e, ang), L = Math.min(len, this.rayLen ? this.rayLen(h.x, h.y, ang, len) : len); this.emit({ t: 'lineTele', x1: h.x, y1: h.y, x2: h.x + Math.cos(ang) * L, y2: h.y + Math.sin(ang) * L, dur, color: '#ff3a3a', w: w * 2 }); return L; };
    switch (k) {
      case 'swing':
        e.mv = { k, own: 'whip', t: W.swing.wind + 0.3, ang: aim }; wind(W.swing.wind); this.emit({ t: 'windup', id: e.id }); return true;
      case 'spin': { K.cd.spin = W.spin.cd; const r = W.spin.r * (ph >= 2 ? W.spin.p3 : 1);
        e.mv = { k, own: 'whip', t: W.spin.wind + W.spin.dur + 0.2, r, tick: 0 }; wind(W.spin.wind);
        this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r, dur: W.spin.wind }); this.emit({ t: 'whipSpin', id: e.id, r, wind: W.spin.wind, dur: W.spin.dur }); return true; }
      case 'lash': { K.cd.lash = W.lash.cd; const a1 = this.bossLeadAng ? this.bossLeadAng(e, 600) : aim, L = tele(a1, W.lash.len, W.lash.w, W.lash.wind);
        e.mv = { k, own: 'whip', t: W.lash.wind + (ph >= 1 ? W.lash.again + 0.3 : 0.3), ang: a1, len: L, n: ph >= 1 ? 2 : 1, done: 0 }; wind(W.lash.wind); return true; }
      case 'grab': { K.cd.grab = W.grab.cd; const L = tele(aim, W.grab.len, W.grab.w, W.grab.wind);
        e.mv = { k, own: 'whip', t: W.grab.wind + 0.5, ang: aim, len: L }; wind(W.grab.wind); return true; }
      case 'crack': { K.cd.crack = W.crack.cd; const C = W.crack, n = C.n[Math.min(2, ph)], h = { x: e.x, y: e.y + 4 }, angs = [];
        for (let i = 0; i < n; i++) { const ang = aim + (i - (n - 1) / 2) * C.spread, L = this.rayLen ? this.rayLen(h.x, h.y, ang, C.len) : C.len; angs.push({ ang, L }); this.emit({ t: 'lineTele', x1: h.x, y1: h.y, x2: h.x + Math.cos(ang) * L, y2: h.y + Math.sin(ang) * L, dur: C.wind, color: '#ff3a3a', w: C.w * 2 }); }
        e.mv = { k, own: 'whip', t: C.wind + 0.3, angs, x: h.x, y: h.y }; wind(C.wind); this.emit({ t: 'whipCrack', id: e.id, dur: C.wind }); return true; }
      case 'embers':
        e.mv = { k, own: 'whip', t: W.embers.wind + 0.3, ang: aim }; K.cd.embers = W.embers.cd; wind(W.embers.wind); this.emit({ t: 'windup', id: e.id }); return true;
    }
    return false;
  },
  whipTick(e, p, mv) {
    const def = e.def;
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const hitAll = (test, hit) => { const prev = this.coTgt; for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; hit(q); } this.coTgt = prev; };
    const fire = e.windT <= 0;
    const lineHit = (ang, len, w, k, then) => { const h = hand(e, ang), x2 = h.x + Math.cos(ang) * len, y2 = h.y + Math.sin(ang) * len;
      hitAll((q) => distToSeg(q.x, q.y, e.x, e.y, e.x + Math.cos(ang) * len, e.y + Math.sin(ang) * len) < w + (q.r || 5), /* 맞는 줄은 발밑 · 그림은 손에서 */ (q) => { this.hurtPlayer(e.atk * k, def.type, e, { fromX: e.x, fromY: e.y, status: 'burn' }); then?.(q); });
      this.emit({ t: 'whipLash', id: e.id, x1: h.x, y1: h.y, x2, y2 }); return { x2, y2 }; };
    switch (mv.k) {
      case 'swing':
        if (fire && !mv.done) { mv.done = true;
          hitAll((q) => { const dx = q.x - e.x, dy = q.y - e.y; let da = Math.atan2(dy, dx) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.hypot(dx, dy) < W.swing.r + (q.r || 5) && Math.abs(da) < W.swing.arc / 2; },
            () => this.hurtPlayer(e.atk * W.swing.k, def.type, e, { fromX: e.x, fromY: e.y, status: 'burn' }));
          this.emit({ t: 'whipSweep', id: e.id, x: e.x, y: e.y - 10, ang: mv.ang, r: W.swing.r, arc: W.swing.arc }); this.emit({ t: 'shake', v: 3 }); }
        break;
      case 'spin':
        if (fire) { mv.tick -= DT;
          if (mv.tick <= 0 && mv.t > 0.2) { mv.tick = W.spin.every; hitAll((q) => Math.hypot(q.x - e.x, q.y - e.y) < mv.r + (q.r || 5), () => this.hurtPlayer(e.atk * W.spin.k, def.type, e, { fromX: e.x, fromY: e.y, status: 'burn' })); }
          if (!mv.done && mv.t <= 0.2) { mv.done = true; hitAll((q) => q === this.player && Math.hypot(q.x - e.x, q.y - e.y) < mv.r + 8, () => this.knockPlayer(e.x, e.y, W.spin.push)); this.emit({ t: 'shake', v: 4 }); } }
        break;
      case 'lash':
        if (fire && mv.done < mv.n) {
          const el = W.lash.wind + (mv.n > 1 ? W.lash.again + 0.3 : 0.3) - mv.t - W.lash.wind; // 휘두른 뒤 지난 시간
          if (mv.done === 0 || el >= W.lash.again) {
            if (mv.done === 1) { mv.ang = this.bossLeadAng ? this.bossLeadAng(e, 300) : Math.atan2(p.y - e.y, p.x - e.x); mv.len = Math.min(W.lash.len, this.rayLen ? this.rayLen(e.x, e.y - 14, mv.ang, W.lash.len) : W.lash.len); }
            const end = lineHit(mv.ang, mv.len, W.lash.w, W.lash.k); mv.done++; this.emit({ t: 'shake', v: 4 });
            if ((e.bphase || 0) >= 2) { const h = hand(e, mv.ang); for (let i = 1; i <= 4; i++) { const x = h.x + (end.x2 - h.x) * i / 4, y = h.y + 14 + (end.y2 - h.y) * i / 4, q = this.floorNear ? this.floorNear(x, y, 4) : { x, y }; if (q) (this.ooze ||= []).push({ x: q.x, y: q.y, r: 14, t: W.lash.lava, max: W.lash.lava, tick: 0, atk: e.atk, lava: true }); } } // 3단계: 채찍 자리에 용암
            if (mv.done === 1 && mv.n > 1) this.emit({ t: 'lineTele', x1: e.x, y1: e.y - 14, x2: e.x + Math.cos(mv.ang) * mv.len, y2: e.y - 14 + Math.sin(mv.ang) * mv.len, dur: W.lash.again * 0.8, color: '#ff3a3a', w: W.lash.w * 2 });
          }
        }
        break;
      case 'grab':
        if (fire && !mv.done) { mv.done = true; let caught = false;
          lineHit(mv.ang, mv.len, W.grab.w, W.grab.k, (q) => { if (q === this.player && this.hurtLanded) caught = true; });
          if (caught) { const pl = this.player, d = Math.hypot(pl.x - e.x, pl.y - e.y);
            if (d > W.grab.near) this.knockPlayer(e.x, e.y, d - W.grab.near, { ang: Math.atan2(e.y - pl.y, e.x - pl.x) }); // 보스 앞으로 끌려온다
            this.ccPlayer({ stun: W.grab.stun }); this.emit({ t: 'whipPull', id: e.id });
            const K = e.wk; e.mvCd = 0; mv.t = 0.05; K.next = 'swing'; // 끌어오면 바로 후려친다
          } }
        break;
      case 'crack':
        if (fire && !mv.done) { mv.done = true; const C = W.crack;
          for (const { ang, L } of mv.angs) { const x2 = mv.x + Math.cos(ang) * L, y2 = mv.y + Math.sin(ang) * L;
            hitAll((q) => distToSeg(q.x, q.y, mv.x, mv.y, x2, y2) < C.w + (q.r || 5), () => this.hurtPlayer(e.atk * C.k, def.type, e, { fromX: mv.x, fromY: mv.y, status: 'burn' }));
            this.emit({ t: 'skillLine', x1: mv.x, y1: mv.y, x2, y2, w: C.w, elem: 'fire', fx: 'lava', foe: true }); }
          this.emit({ t: 'shake', v: 6 }); }
        break;
      case 'embers':
        if (fire && !mv.done) { mv.done = true; const B = W.embers, aim = this.bossLeadAng ? this.bossLeadAng(e, B.speed) : mv.ang, h = hand(e, aim);
          for (let i = 0; i < B.n; i++) { const a = aim + (i / (B.n - 1) - 0.5) * B.fan;
            this.projs.push({ owner: 'e', src: e, x: h.x, y: h.y, vx: Math.cos(a) * B.speed, vy: Math.sin(a) * B.speed, life: B.life, dmg: e.atk * B.k, type: def.type, status: 'burn', rad: 4, color: '#ffb040', skin: 'fire' }); }
          this.emit({ t: 'whipSweep', id: e.id, x: e.x, y: e.y - 10, ang: aim, r: 40, arc: B.fan }); }
        break;
    }
    if (mv.t > 0) return true;
    e.mv = null;
    if (e.wk?.next) { const n = e.wk.next; e.wk.next = null; return this.whipStart(e, p, n); }
    return true;
  },
};

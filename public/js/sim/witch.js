// 늪 마녀 수장 (15층 수호자 bogHag): 거리와 상황에 맞춰 기술을 고른다 (data/monsters.js bogHag.ownKit = 'witch')
//   가까이: 지팡이 휘두르기 · 늪의 파동 · 속박 / 가운데: 뿌리 조종 · 맹독 구슬(일렬 · 부채꼴) · 속박 · 늪의 파동 · 늪 바꾸기 / 멀리: 맹독 구슬 · 뿌리 조종 · 늪 바꾸기 · 속박
//   늪 바꾸기: 내 둘레의 물을 12초 동안 늪으로 — 늪에 들어가면 느려지고 중독(독은 쌓이지 않고 새로 걸릴 뿐)
//   단계 (2026-12-11 사용자): 뿌리 조종은 2단계부터 · 2단계부터 속박 범위 1.5배 · 3단계가 되는 순간 마녀에게 가까운 물부터 차례로 독늪(싸움이 끝날 때까지)
//   3단계: 늪의 파동이 50%로 두 번 · 보라초록 구슬 여덟이 사방으로 (ring)
// World.prototype 에 붙는다 (sim/world.js 끝). 메서드 안의 this 는 World
import { DT, T_LIQUID, GROUND_RY } from './world.js';
import { T_FLOOR } from './mapgen.js';

export const WITCH = {
  near: 58, far: 140, gap: [0.55, 1.0], // 기술 사이를 줄였다 (2026-12-15 사용자: 스킬을 너무 안 쓴다)
  melee: { r: 46, arc: 1.2, k: 1.3, wind: 0.38, after: 0.22 },               // 지팡이 휘두르기: 앞 반원 · 공격력 130%
  bind: { wind: 0.5, r: 40, stiff: 1.2, ticks: 4, k: 0.3, cd: 11 },          // 속박: 발밑에서 덩굴 (범위 2배 2026-12-13) · 1.2초 경직 · 그동안 4번 30%
  swamp: { wind: 0.7, r: 72, land: 44, t: 12, spread: 0.7, slow: 0.5, tick: 0.5, k: 0.2, cd: 13 }, // 늪 바꾸기: 둘레 72의 물 칸 · 12초 (2026-12-24 · 둘레 44는 땅도 질척한 늪)
  roots: { n: 3, wind: 0.45, gap: 0.5, rise: 0.45, aim: 0.25, whip: 0.22, len: 80, w: 8, k: 1.2, cd: 8 }, // 뿌리 조종: 내 자리에 줄기가 길게 솟고(0.45초) → 내 쪽으로 겨눠(0.25초) 내려친다 · 셋 차례로
  circle: { n: [4, 5, 6], wind: 0.6, r: 46, w: 2.4, life: 5, rad: 8, k: 1.0, cd: 12 }, // 구슬 맴돌기: 마녀 둘레를 5초 동안 빙빙 (2026-12-15 사용자)
  orbs: { n: 3, wind: 0.6, speed: 125, life: 2, rad: 8, burst: 42, k: 1.1, gapT: 0.28, fan: 0.42, cd: 5, bog: 22, bogT: 7 }, // 맹독 구슬: 내 몸의 1.5배 · 벽 · 시간 · 나에 닿으면 터진다 · 터진 자리는 7초 늪
  wave: { wind: 1.1, r: 144, t: 0.9, w: 18, k: 0.9, push: 90, stun: 0.5, cd: 5, close: 1, again: 0.5, gapT: 0.3 }, // 늪의 파동: 사방으로 확 퍼진다 · 밀려나고 1.5초 기절 · 중독 · 내가 붙고 1초면 쓴다 (2026-12-13 사용자) · 3단계 50%로 한 번 더
  spray: { wind: 0.5, n: 9, fan: 1.1, speed: 190, life: 0.75, rad: 4, k: 0.45, cd: 7 }, // 독 뿜기: 부채꼴로 독 방울 아홉 (2026-12-13 사용자)
  ring: { n: 8, wind: 0.7, speed: 105, life: 2.4, rad: 8, burst: 42, k: 1.0, cd: 10 }, // 3단계 보라초록 구슬: 여덟이 사방으로
  bog3: { r: 520, speed: 150, t: 600 },                                         // 3단계가 되는 순간: 가까운 물부터 초당 150씩 퍼지며 독늪 (싸움 끝까지)
};
const W = WITCH;

export const WitchMethods = {
  witchTimers(e) {
    const K = (e.wk ||= { cd: { bind: 2, swamp: 3, roots: 1, orbs: 0.5, circle: 3, wave: 2, ring: 1.5, spray: 1 }, closeT: 0 });
    for (const k in K.cd) K.cd[k] -= DT;
    if ((e.bphase || 0) >= 2 && !K.bog3 && !(e.morphT > 0)) { // 3단계가 되는 순간: 마녀에게 가까운 물부터 차례로 독늪
      K.bog3 = true; const B = W.bog3, bog = (this.bog ||= new Map()); this.bogAtk = e.atk; this.bogOwner = e;
      for (const [i, d] of this.witchWater(e.x, e.y, B.r)) { const dl = d / B.speed; bog.set(i, { t: B.t + dl, max: B.t + dl, d: dl, dl }); }
      this.emit({ t: 'witchSwamp', x: e.x, y: e.y, r: 90 }); this.emit({ t: 'shake', v: 4 });
    }
    return K;
  },
  witchGap(e) { const [a, b] = W.gap; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1); },
  // 늪으로 만든다: 둘레 r 의 물 · land 안의 땅이 가운데부터 차례로 (2026-12-24: 땅도 빼앗는다)
  bogAt(e, x, y, r, t, spread = 0.4, land = r) {
    const bog = (this.bog ||= new Map()); this.bogAtk = e.atk; this.bogOwner = e; let n = 0;
    for (let ty = Math.floor((y - r) / 16); ty <= Math.floor((y + r) / 16); ty++) for (let tx = Math.floor((x - r) / 16); tx <= Math.floor((x + r) / 16); tx++) {
      if (tx < 0 || ty < 0 || tx >= this.tw || ty >= this.th) continue; const i = ty * this.tw + tx, T = this.tiles[i], d = Math.hypot(tx * 16 + 8 - x, (ty * 16 + 8 - y) / 0.85); if (T !== T_LIQUID && T !== T_FLOOR || d > (T === T_FLOOR ? land : r)) continue;
      const o = bog.get(i), dl = d / r * spread; n++; if (o && o.d <= 0) { if (o.t < t) { o.max += t - o.t; o.t = t; } } else if (!o) bog.set(i, { t: t + dl, max: t + dl, d: dl, dl }); }
    return n;
  },
  soggyAt(x, y) { const i = Math.floor(y / 16) * this.tw + Math.floor(x / 16); return this.tiles[i] === T_LIQUID || this.bog?.get(i)?.d <= 0; }, // 물이거나 늪이다
  // 내 둘레(r)의 물 칸
  witchWater(x, y, r) {
    const out = [], tx0 = Math.max(0, Math.floor((x - r) / 16)), tx1 = Math.min(this.tw - 1, Math.floor((x + r) / 16)), ty0 = Math.max(0, Math.floor((y - r) / 16)), ty1 = Math.min(this.th - 1, Math.floor((y + r) / 16));
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const i = ty * this.tw + tx; if (this.tiles[i] !== T_LIQUID) continue; const d = Math.hypot(tx * 16 + 8 - x, ty * 16 + 8 - y); if (d <= r) out.push([i, d]); }
    return out;
  },
  witchPick(e, p, dist) {
    const K = e.wk;
    K.closeT = dist < W.near ? (K.closeT || 0) + DT : 0;
    if (e.windT > 0) return false;
    if (K.closeT > W.wave.close && K.cd.wave <= 0) { K.closeT = 0; return this.witchStart(e, p, 'wave'); } // 붙고 1초: 늪의 파동
    if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
    if (dist > 320) return false;
    const ph = e.bphase || 0, can = (k) => K.cd[k] <= 0 && (k !== 'roots' || ph >= 1) && (k !== 'ring' || ph >= 2), pool = []; // 뿌리는 2단계부터 · 구슬 고리는 3단계
    const water = can('swamp') && !this.bogUnder(p); // 내가 아직 마른 땅 · 맑은 물에 서 있을 때
    if (dist < W.near) { pool.push('melee', 'melee'); if (can('bind')) pool.push('bind'); if (can('spray')) pool.push('spray', 'spray'); if (can('orbs')) pool.push('orbFan', 'orbFan'); if (water) pool.push('swamp'); } // 가까이에서도 구슬 (2026-12-15 사용자)
    else if (dist < W.far) { if (can('roots')) pool.push('roots', 'roots'); if (can('orbs')) pool.push('orbs', 'orbFan'); if (can('spray') && dist < 120) pool.push('spray', 'spray'); if (can('bind')) pool.push('bind'); if (can('wave') && dist < 100) pool.push('wave'); if (water) pool.push('swamp', this.player.onLiquid ? 'swamp' : 'roots'); }
    else { if (can('orbs')) pool.push('orbs', 'orbFan', 'orbs'); if (can('roots')) pool.push('roots'); if (can('bind')) pool.push('bind'); if (water) pool.push('swamp', 'swamp'); }
    if (can('ring') && dist < 125) pool.push('ring', 'ring'); // 3단계: 구슬 고리
    const pick = pool.filter((k) => k === 'melee' || k === 'orbFan' ? true : can(k));
    if (!pick.length) return false; // 걸어서 다가온다
    return this.witchStart(e, p, pick[this.rng.int(0, pick.length - 1)]);
  },
  witchStart(e, p, k) {
    const K = e.wk, aim = Math.atan2(p.y - e.y, p.x - e.x), wind = (t) => { e.windT = t; e.windMax = t; };
    this.witchGap(e); if (Math.abs(p.x - e.x) > 2) e.dir = p.x > e.x ? 1 : -1; // 기술은 언제나 내 쪽을 보고 시작한다
    switch (k) {
      case 'melee':
        e.mv = { k, own: 'witch', t: W.melee.wind + W.melee.after, ang: aim }; wind(W.melee.wind); this.emit({ t: 'windup', id: e.id }); return true;
      case 'bind': { K.cd.bind = W.bind.cd;
        const q = { x: p.x, y: p.y }, r = W.bind.r * ((e.bphase || 0) >= 1 ? 1.5 : 1); // 2단계부터 범위 1.5배
        e.mv = { k, own: 'witch', t: W.bind.wind + 0.2, x: q.x, y: q.y, r }; wind(W.bind.wind);
        this.emit({ t: 'telegraphCircle', x: q.x, y: q.y, r, dur: W.bind.wind }); this.emit({ t: 'witchBindTele', x: q.x, y: q.y, dur: W.bind.wind, sc: r / W.bind.r }); this.emit({ t: 'witchCast', id: e.id, dur: W.bind.wind }); return true; }
      case 'swamp': K.cd.swamp = W.swamp.cd;
        e.mv = { k, own: 'witch', t: W.swamp.wind + 0.3, x: p.x, y: p.y }; wind(W.swamp.wind);
        this.emit({ t: 'witchCast', id: e.id, dur: W.swamp.wind, big: true }); this.emit({ t: 'witchSwampTele', x: p.x, y: p.y, r: W.swamp.r, dur: W.swamp.wind }); return true;
      case 'roots': K.cd.roots = W.roots.cd;
        e.mv = { k, own: 'witch', t: W.roots.wind + 0.3 }; wind(W.roots.wind); this.emit({ t: 'witchCast', id: e.id, dur: W.roots.wind }); return true;
      case 'spray': K.cd.spray = W.spray.cd;
        e.mv = { k, own: 'witch', t: W.spray.wind + 0.3, ang: aim }; wind(W.spray.wind); this.emit({ t: 'witchCast', id: e.id, dur: W.spray.wind, orb: true });
        this.emit({ t: 'hornFanTele', x: e.x, y: e.y, ang: aim, arc: W.spray.fan + 0.12, r: W.spray.speed * W.spray.life, ry: 1, dur: W.spray.wind }); return true; // 예고 = 방울이 날아갈 부채꼴
      case 'circle': K.cd.circle = W.circle.cd;
        e.mv = { k, own: 'witch', t: W.circle.wind + 0.3 }; wind(W.circle.wind); this.emit({ t: 'witchCast', id: e.id, dur: W.circle.wind, orb: true }); return true;
      case 'orbs': case 'orbFan': K.cd.orbs = W.orbs.cd;
        e.mv = { k, own: 'witch', t: W.orbs.wind + 0.3, ang: aim }; wind(W.orbs.wind); this.emit({ t: 'witchCast', id: e.id, dur: W.orbs.wind, orb: true }); return true;
      case 'ring': K.cd.ring = W.ring.cd;
        e.mv = { k, own: 'witch', t: W.ring.wind + 0.3 }; wind(W.ring.wind); this.emit({ t: 'witchCast', id: e.id, dur: W.ring.wind, big: true }); return true;
      case 'wave': { K.cd.wave = W.wave.cd; const again = (e.bphase || 0) >= 2 && this.rng.chance(W.wave.again); // 3단계: 50%로 한 번 더
        e.mv = { k, own: 'witch', t: W.wave.wind + W.wave.t + (again ? W.wave.gapT + W.wave.t : 0), u: 0, again }; wind(W.wave.wind); this.mobPose(e, 'crouch', W.wave.wind);
        this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: W.wave.r, dur: W.wave.wind }); this.emit({ t: 'witchCast', id: e.id, dur: W.wave.wind }); return true; }
    }
    return false;
  },
  witchTick(e, p, mv) {
    const def = e.def;
    if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
    const hitAll = (test, hit) => { const prev = this.coTgt; for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; hit(q); } this.coTgt = prev; };
    const fire = e.windT <= 0 && !mv.done;
    switch (mv.k) {
      case 'melee':
        if (fire) { mv.done = true;
          hitAll((q) => { const dx = q.x - e.x, dy = q.y - e.y; let da = Math.atan2(dy, dx) - mv.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.hypot(dx, dy) < W.melee.r + (q.r || 5) && Math.abs(da) < W.melee.arc; },
            () => this.hurtPlayer(e.atk * W.melee.k, def.type, e, { fromX: e.x, fromY: e.y }));
          this.emit({ t: 'witchSwing', x: e.x, y: e.y - 8, ang: mv.ang, r: W.melee.r }); }
        break;
      case 'bind': // 덩굴이 솟아 휘감는다: 맞으면 경직 · 묶인 동안 조금씩 피해
        if (fire) { mv.done = true; let caught = false;
          hitAll((q) => Math.hypot(q.x - mv.x, (q.y - mv.y) / GROUND_RY) < (mv.r || W.bind.r) + (q.r || 5), (q) => {
            this.hurtPlayer(e.atk * W.bind.k, def.type, e, { fromX: mv.x, fromY: mv.y });
            if (q !== this.player || !this.hurtLanded) return;
            caught = true; const res = 1 - (this.d.statusRes || 0) * 0.5, T = W.bind.stiff * res; q.ccT = Math.max(q.ccT || 0, T); q.bindT = T;
            this.emit({ t: 'witchBind', dur: T });
            for (let i = 1; i <= W.bind.ticks; i++) this.delayed.push({ t: (T / W.bind.ticks) * i, run: () => { if (e.dead || !(q.bindT > 0) || q.ccT <= 0) return; this.hurtPlayer(e.atk * W.bind.k, def.type, e, { direct: true }); } });
          });
          this.emit({ t: 'witchBindMiss', x: mv.x, y: mv.y, r: mv.r || W.bind.r }); }
        break;
      case 'swamp':
        if (fire) { mv.done = true; const S = W.swamp;
          this.bogAt(e, mv.x, mv.y, S.r, S.t, S.spread, S.land);
          this.emit({ t: 'witchSwamp', x: mv.x, y: mv.y, r: S.r }); }
        break;
      case 'roots': // 뿌리 셋: 차례로 그때의 내 자리에서
        if (fire) { mv.done = true; const R = W.roots;
          for (let i = 0; i < R.n; i++) this.delayed.push({ t: i * R.gap, run: () => { if (e.dead) return;
            const q = this.floorNear(this.player.x, this.player.y, 4) || { x: this.player.x, y: this.player.y }, id = (this.rootId = (this.rootId || 0) + 1);
            const gone = () => { if (!e.dead) return false; this.emit({ t: 'witchRootGone', id }); return true; }; // 마녀가 쓰러졌다: 솟은 줄기도 땅속으로
            this.emit({ t: 'witchRootRise', id, x: q.x, y: q.y, dur: R.rise });
            this.delayed.push({ t: R.rise, run: () => { if (gone()) return; // 솟은 줄기가 그때의 내 쪽을 겨눈다 (예고선)
              const ang = Math.atan2(this.player.y - q.y, this.player.x - q.x), L = Math.min(R.len, this.rayLen(q.x, q.y, ang, R.len) + 6);
              this.emit({ t: 'witchRootAim', id, ang, len: L, dur: R.aim }); this.emit({ t: 'lineTele', x1: q.x, y1: q.y, x2: q.x + Math.cos(ang) * L, y2: q.y + Math.sin(ang) * L, dur: R.aim, color: '#ff3a3a', w: R.w * 2 });
              this.delayed.push({ t: R.aim, run: () => { if (gone()) return; this.emit({ t: 'witchRootWhip', id }); // 채찍처럼: 밑동부터 내려오고 끝이 마지막에 닿는다
              this.delayed.push({ t: R.whip, run: () => { if (gone()) return; // 끝이 닿았다: 줄기가 닿는 길이 안
                const cx = Math.cos(ang), cy = Math.sin(ang);
                hitAll((t) => { const dx = t.x - q.x, dy = t.y - q.y, along = Math.max(0, Math.min(L, dx * cx + dy * cy)); return Math.hypot(dx - cx * along, dy - cy * along) < R.w + (t.r || 5); }, () => this.hurtPlayer(e.atk * R.k, def.type, e, { fromX: q.x, fromY: q.y }));
                this.emit({ t: 'witchRootSlam', id, x: q.x, y: q.y, ang, len: L }); this.emit({ t: 'shake', v: 4 }); } }); } }); } }); } }); }
        break;
      case 'orbs': case 'orbFan': // 맹독 구슬 셋: 일렬(차례로 나를 겨눈다) · 부채꼴(한꺼번에)
        if (fire) { mv.done = true; const O = W.orbs;
          const shoot = (a) => { if (e.dead) return; const sx = e.x + Math.cos(a) * 12, sy = e.y - 10 + Math.sin(a) * 8;
            this.projs.push({ owner: 'e', src: e, x: sx, y: sy, vx: Math.cos(a) * O.speed, vy: Math.sin(a) * O.speed, life: O.life, dmg: (e.atk * O.k) / 1.2, type: def.type, status: 'poison', burst: O.burst, burstOnly: true, burstFx: 'witchOrbPop', rad: O.rad, skind: 'venomOrb', hitFx: 'witchNone', color: '#9be15d', seed: this.rng.range(0, 6), onEnd: (pr) => this.bogAt(e, pr.x, pr.y + 8, O.bog, O.bogT, 0.2) });
            this.emit({ t: 'witchOrbShot', x: sx, y: sy, ang: a }); };
          if (mv.k === 'orbFan') for (let i = 0; i < O.n; i++) shoot(mv.ang + (i - (O.n - 1) / 2) * O.fan);
          else for (let i = 0; i < O.n; i++) this.delayed.push({ t: i * O.gapT, run: () => shoot(this.bossLeadAng(e, O.speed, e.x, e.y - 10)) }); } // 걷던 쪽을 조금 앞서 겨눈다 (2026-12-13)
        break;
      case 'circle': // 구슬 맴돌기: 마녀를 가운데 두고 돈다 (탄 움직임은 world.js의 orbit · 닿으면 터진다)
        if (fire) { mv.done = true; const C = W.circle, n = C.n[Math.min(2, e.bphase || 0)], a0 = this.rng.range(0, Math.PI * 2), spin = this.rng.chance(0.5) ? 1 : -1;
          for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2;
            this.projs.push({ owner: 'e', src: e, x: e.x + Math.cos(a) * C.r, y: e.y - 8 + Math.sin(a) * C.r * 0.7, vx: 0, vy: 0, life: C.life, dmg: (e.atk * C.k) / 1.2, type: def.type, status: 'poison', rad: C.rad, skind: 'venomOrb', hitFx: 'witchOrbPop', color: '#9be15d', ghostWall: true, seed: this.rng.range(0, 6), orbit: { a, r: C.r, w: C.w * spin, vr: 0 } }); } }
        break;
      case 'spray': // 독 뿜기: 부채꼴로 작은 독 방울
        if (fire) { mv.done = true; const S2 = W.spray;
          for (let i = 0; i < S2.n; i++) { const a = mv.ang + (i / (S2.n - 1) - 0.5) * S2.fan + this.rng.range(-0.05, 0.05), sp = S2.speed * this.rng.range(0.85, 1.1), sx = e.x + Math.cos(a) * 10, sy = e.y - 10 + Math.sin(a) * 6;
            this.projs.push({ owner: 'e', src: e, x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: S2.life, dmg: e.atk * S2.k, type: def.type, status: 'poison', rad: S2.rad, skind: 'venomOrb', hitFx: 'witchNone', color: '#9be15d', seed: this.rng.range(0, 6) }); }
          this.emit({ t: 'witchOrbShot', x: e.x + Math.cos(mv.ang) * 10, y: e.y - 10, ang: mv.ang }); }
        break;
      case 'ring': // 3단계: 보라초록 구슬 여덟이 사방으로
        if (fire) { mv.done = true; const O = W.ring, off = this.rng.range(0, Math.PI);
          for (let i = 0; i < O.n; i++) { const a = off + (i / O.n) * Math.PI * 2, sx = e.x + Math.cos(a) * 12, sy = e.y - 10 + Math.sin(a) * 8;
            this.projs.push({ owner: 'e', src: e, x: sx, y: sy, vx: Math.cos(a) * O.speed, vy: Math.sin(a) * O.speed, life: O.life, dmg: (e.atk * O.k) / 1.2, type: def.type, status: 'poison', burst: O.burst, burstOnly: true, burstFx: 'witchOrbPop', rad: O.rad, skind: 'venomOrb', pv: true, hitFx: 'witchNone', color: '#a86ad8', seed: this.rng.range(0, 6), onEnd: (pr) => this.bogAt(e, pr.x, pr.y + 8, W.orbs.bog, W.orbs.bogT, 0.2) }); }
          this.emit({ t: 'witchRing', x: e.x, y: e.y - 10 }); this.emit({ t: 'shake', v: 3 }); }
        break;
      case 'wave': { // 늪액이 사방으로 출렁이며 퍼진다: 물결 앞이 지나갈 때 한 번 맞는다
        if (e.windT > 0) break;
        if (mv.pause > 0) { mv.pause -= DT; break; }
        if (mv.u >= 1 && mv.again) { mv.again = false; mv.u = 0; mv.started = false; mv.hit = new Set(); mv.pause = W.wave.gapT; this.emit({ t: 'telegraphCircle', x: e.x, y: e.y, r: W.wave.r, dur: W.wave.gapT }); break; } // 3단계: 한 번 더
        if (!mv.started) { mv.started = true; this.emit({ t: 'witchWave', x: e.x, y: e.y, r: W.wave.r, dur: W.wave.t }); this.emit({ t: 'shake', v: 3 }); }
        mv.u = Math.min(1, mv.u + DT / W.wave.t); const rr = W.wave.r * (1 - Math.pow(1 - mv.u, 3)); // 확 퍼졌다가 끝에서 느려진다
        hitAll((q) => !(mv.hit ||= new Set()).has(q) && Math.abs(Math.hypot(q.x - e.x, (q.y - e.y) / GROUND_RY) - rr) < W.wave.w + (q.r || 5) && this.clearLine(e.x, e.y, q.x, q.y), (q) => {
          mv.hit.add(q); this.hurtPlayer(e.atk * W.wave.k, def.type, e, { fromX: e.x, fromY: e.y, status: 'poison', sure: true });
          if (q === this.player && !(q.airT > 0) && !q.dead) { q.dashT = 0; q.dvx = q.dvy = 0; q.shadowWalk = null; // 대시 중이어도 끊기고 실려 간다 (2026-12-15 사용자)
            mv.ride = Math.atan2((q.y - e.y) / GROUND_RY, q.x - e.x); this.ccPlayer({ stun: W.wave.stun + W.wave.t * (1 - mv.u) }); } }); // 물결에 실려 끝까지 떠밀려 간다 (저항 못 함 · 2026-12-14 사용자)
        if (mv.ride != null) { const P = this.player, tx = e.x + Math.cos(mv.ride) * rr, ty = e.y + Math.sin(mv.ride) * rr * GROUND_RY, d = Math.hypot(tx - P.x, ty - P.y);
          if (d > 0.5) for (let i = 0, n = Math.ceil(d / 2); i < n; i++) { const nx = P.x + (tx - P.x) / (n - i), ny = P.y + (ty - P.y) / (n - i); if (this.blocked(nx, ny, P.r || 5)) break; P.x = nx; P.y = ny; }
          if (mv.u >= 1) mv.ride = null; }
        break; }
    }
    if (mv.t > 0) return true;
    e.mv = null; return true;
  },
  // 늪이 된 물: 시간이 다 되면 물로 돌아간다 · 늪 위에 서 있으면 느려지고 중독 (독은 새로 걸릴 뿐 쌓이지 않는다)
  bogUnder(p) { const o = this.bog?.get(Math.floor((p.y + 3) / 16) * this.tw + Math.floor(p.x / 16)); return !!o && o.d <= 0 && o.t > 1.5; },
  updateBog() {
    const bog = this.bog; if (!bog?.size) return;
    if (this.bogOwner?.dead) { this.bogOwner = null; for (const o of bog.values()) { o.t = Math.min(o.t, 1.5); o.d = Math.min(o.d, 0); } } // 마녀가 쓰러지면 독늪이 걷힌다
    for (const [i, o] of bog) { if (o.d > 0) o.d -= DT; if ((o.t -= DT) <= 0) bog.delete(i); }
    const p = this.player, i = Math.floor((p.y + 3) / 16) * this.tw + Math.floor(p.x / 16), o = bog.get(i);
    if (!o || o.d > 0 || p.airT > 0 || p.leap) return;
    p.bogT = 0.15;
    if ((p.bogTick = (p.bogTick || 0) - DT) <= 0) { p.bogTick = W.swamp.tick; if (p.invuln <= 0) this.applyPlayerStatus('poison', (this.bogAtk || 10) * W.swamp.k * 4); }
  },
};

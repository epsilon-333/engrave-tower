// 41~70층 새 보스(시체골렘 · 사령술사 · 폭풍 새 · 하늘 고래 · 공장관리자)의 공용 틀 (2026-12-22 사용자: 보스마다 기술 열다섯)
// 보스마다 기술표 하나(makeKit) → `<kit>Timers` · `<kit>Pick` · `<kit>Tick` 를 만들어 World.prototype 에 붙인다 (sim/world.js 끝)
// 기술 = { cd, cd0, when(w, e, p, dist, ph) → 무게(0이면 안 씀), start(w, e, p, mv, ph) → 준비 시간 | false, tick?(w, e, p, mv, el, ph) → false면 끝 }
// 판정 · 남는 물건(k2Objs)만 여기 · 그림은 보스마다 따로 (render/<boss>fx.js · 같은 이펙트를 돌려쓰지 않는다)
import { DT, GROUND_RY } from './world.js';
import { NEAR_D, nearK, reachOk } from '../data/bossreach.js';

export const k2ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const near = (q, x, y, r) => Math.hypot(q.x - x, (q.y - y) / GROUND_RY) < r + (q.r || 5);

export function makeKit(name, K) {
  const ckey = name + 'K';
  return {
    [name + 'Timers'](e) {
      const S = (e[ckey] ||= { cd: Object.fromEntries(Object.entries(K.skills).map(([k, s]) => [k, s.cd0 ?? 1.5])), meleeT: 0 });
      for (const k in S.cd) S.cd[k] -= DT; if (e.blinkT > 0) e.blinkT -= DT;
      return S;
    },
    [name + 'Pick'](e, p, dist) {
      const S = e[ckey], ph = Math.min(2, e.bphase || 0);
      if (K.idle?.(this, e, p)) return true; // 쓰러져 있다 · 숨었다 같은 때
      S.meleeT = dist < (K.melee?.r || 60) ? S.meleeT + DT : 0;
      if (e.windT > 0) return false;
      if (K.melee && S.meleeT > K.melee.t * 0.7) { const m = K.melee.use.find((k) => S.cd[k] <= 0 && reachOk(name, k, dist) && (K.skills[k].ph || 0) <= ph && (K.skills[k].when?.(this, e, p, dist, ph) ?? 1) > 0); if (m) { S.meleeT = 0; return this.k2Start(e, p, name, m); } } // 붙어서 치면 밀어낸다
      if ((e.mvCd ??= 1.0) > 0) { e.mvCd -= DT; return false; }
      if (dist > 360) return false;
      let sum = 0; const pool = [];
      for (const [k, s] of Object.entries(K.skills)) { if (S.cd[k] > 0 || (s.ph || 0) > ph || !reachOk(name, k, dist)) continue; const w0 = s.when ? s.when(this, e, p, dist, ph) : 1, wgt = dist < NEAR_D && nearK(name, k, dist) > 1 && w0 > 0 ? Math.max(1.6, w0) * nearK(name, k, dist) : w0 * nearK(name, k, dist); /* 닿는 기술만 · 붙어 있으면 몸으로 치는 기술부터 (2026-12-23 사용자) */ if (wgt > 0) { pool.push([k, wgt]); sum += wgt; } }
      if (!pool.length) return false;
      let r = this.rng.range(0, sum), pick = pool[0][0];
      for (const [k, wgt] of pool) { if ((r -= wgt) <= 0) { pick = k; break; } }
      return this.k2Start(e, p, name, pick);
    },
    [name + 'Tick'](e, p, mv) {
      if (e.windT > 0) e.windT = Math.max(0, e.windT - DT);
      const el = (mv.el = (mv.el || 0) + DT), s = K.skills[mv.k] || K.extra?.[mv.k], ph = Math.min(2, e.bphase || 0);
      const go = s?.tick ? s.tick(this, e, p, mv, el, ph) : undefined;
      if (go === false || (go !== true && mv.t <= 0)) { e.mv = null; e.jumpH = 0; if (e.takeK) e.takeK = 1; mv.end?.(); }
      return true;
    },
    [name + 'Start'](e, p, k) { return this.k2Start(e, p, name, k); },
  };
}

// 제 손으로 고르던 옛 보스(old 메서드)에 kit2 기술을 더한다: 옛 기술과 새 기술을 섞어 고른다 (2026-12-22)
//   o = { cds(e) 옛 쿨타임 표, first?(w, e, p, dist) 옛 기술을 먼저 써야 할 때, share 새 기술을 볼 몫, hide 숨는 기술, takeK }
export function joinKit(name, K, old, o) {
  const kit = makeKit(name, K), has = (k) => K.skills[k] || K.extra?.[k];
  return {
    [name + 'Timers'](e) { const r = old[name + 'Timers'].call(this, e); kit[name + 'Timers'].call(this, e); if (e.kGone && !o.hide?.includes(e.mv?.k)) { e.kGone = false; e.invulnT = 0; } if (!e.mv && e.takeK && e.takeK !== 1) e.takeK = 1; return r; },
    [name + 'Pick'](e, p, dist) { const ready = !(e.windT > 0) && (e.mvCd ?? 1) <= 0 && dist <= 340 && !e.isHalf; if (ready && !o.first?.(this, e, p, dist) && this.rng.chance((o.share ?? 0.6) * (dist < NEAR_D ? 0.75 : 1)) && kit[name + 'Pick'].call(this, e, p, dist)) return true; return old[name + 'Pick'].call(this, e, p, dist); },
    [name + 'Start'](e, p, k, ...a) { if (!has(k)) return old[name + 'Start'].call(this, e, p, k, ...a); if (!e[name + 'K']) kit[name + 'Timers'].call(this, e); return kit[name + 'Start'].call(this, e, p, k); },
    [name + 'Tick'](e, p, mv, ...a) { return has(mv.k) ? kit[name + 'Tick'].call(this, e, p, mv) : old[name + 'Tick'].call(this, e, p, mv, ...a); },
  };
}

// 몸 장면: from 번째부터 fps 로 넘기다 to 번째에서 멈춘다 (loop = 되풀이할 범위)
export const kPose = (w, mv, k, from = 0, fps = 11, to = 99, loop = null) => { mv.show = k; mv.showAt = w.t - from / fps; mv.showFps = fps; mv.showLoop = loop; mv.showTo = to; };
// 준비 장면 pre장을 up초에 넘기고 굳었다가 → 맞는 순간에 맞춰 사이 장면 n장으로 휘두르고 → 끝 자세에서 stay초 멈춰 선다
export const kSwing = (w, e, mv, row, pre, wind, { up = 0.34, n = 2, stay = 0.36, from = 0, end = 9 } = {}) => {
  const id = mv.sw = (mv.sw || 0) + 1, ok = () => e.mv === mv && mv.sw === id; mv.turn = true;
  kPose(w, mv, row, from, (pre - from) / Math.min(up, wind - 0.06), pre - 1);
  w.k2Later(e, Math.max(0, wind - n / 36), () => { if (ok()) kPose(w, mv, row, pre, 36, pre + n); });
  w.k2Later(e, wind + stay, () => { if (ok()) kPose(w, mv, row, pre + n, end); });
};

export const Kit2Methods = {
  k2Kits: {},
  k2Start(e, p, name, k) {
    const K = this.k2Kits[name], s = K.skills[k] || K.extra?.[k], S = e[name + 'K'], ph = Math.min(2, e.bphase || 0);
    const mv = { k, own: name, t: 9, el: 0, ang: k2ang(e, p) };
    const wind = s.start(this, e, p, mv, ph);
    if (wind === false) { if (S) S.cd[k] = 0.6; return false; }
    if (S && s.cd != null) S.cd[k] = s.cd;
    e.mv = mv; e.windT = e.windMax = wind || 0; if (mv.t === 9) mv.t = (wind || 0) + (s.dur ?? 0.4); // 9 = 기본 길이 (제 길이를 둘 때는 9를 쓰지 않는다)
    const [a, b] = K.gap || [0.5, 0.9]; e.mvCd = this.rng.range(a, b) / (e.enraged ? 1.3 : 1);
    e.dir = Math.cos(mv.ang) >= 0 ? 1 : -1;
    return true;
  },
  // 판정: test(q) 인 모두에게 · 맞혔으면 true
  k2Hit(e, test, k, fx, fy, status = null, opt = {}) {
    const prev = this.coTgt; let landed = false;
    for (const q of this.coTargets()) if (test(q)) { this.coTgt = q === this.player ? null : q; this.hurtPlayer((e?.atk || opt.atk || 30) * k, e?.def?.type || 'mag', e, { fromX: fx ?? e?.x, fromY: fy ?? e?.y, status, ...opt }); if (q === this.player && this.hurtLanded) landed = true; }
    this.coTgt = prev; return landed;
  },
  k2Circle(e, x, y, r, k, status, opt) { return this.k2Hit(e, (q) => near(q, x, y, r), k, x, y, status, opt); },
  k2Ring(e, x, y, r0, r1, k, status, opt) { return this.k2Hit(e, (q) => { const d = Math.hypot(q.x - x, (q.y - y) / GROUND_RY); return d < r1 + (q.r || 5) && d > r0 - (q.r || 5); }, k, x, y, status, opt); },
  k2Seg(e, x1, y1, x2, y2, wd, k, status, opt) {
    return this.k2Hit(e, (q) => { const vx = x2 - x1, vy = y2 - y1, l2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((q.x - x1) * vx + (q.y - y1) * vy) / l2)); return Math.hypot(q.x - x1 - vx * u, q.y - y1 - vy * u) < wd / 2 + (q.r || 5); }, k, x1, y1, status, opt);
  },
  k2Fan(e, x, y, a, arc, len, k, status, opt) {
    return this.k2Hit(e, (q) => { const dx = q.x - x, dy = (q.y - y) / GROUND_RY, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); return d < len + (q.r || 5) && Math.abs(da) < arc / 2 + ((q.r || 5) + 2) / Math.max(d, 20); }, k, x, y, status, opt);
  },
  k2Later(e, t, fn, keep) { this.delayed.push({ t, run: () => { if (keep || !e?.dead) fn(); } }); },
  k2Move(e, x, y) { if (!this.blocked(x, y, e.r)) { e.x = x; e.y = y; e.moving = true; return true; } return false; },
  k2Ray(e, a, len) { return this.bodyRay ? Math.min(len, this.bodyRay(e, a, len)) : Math.min(len, this.rayLen(e.x, e.y, a, len)); },
  k2Spot(x, y, r = 4) { return this.floorNear?.(x, y, r) || (this.blocked(x, y, r) ? null : { x, y }); },
  k2Lead(e, spd, k = 0.6, from = e) { return this.bossLeadAng ? this.bossLeadAng(e, spd, from.x, from.y) : k2ang(from, this.player); },
  k2Minions(e) { return this.enemies.filter((m) => !m.dead && m.summoner === e.id); },
  k2Summon(e, id, x, y, opt = {}) {
    const q = this.k2Spot(x, y, 6) || { x: e.x, y: e.y }, m = this.makeEnemy(id, q.x, q.y, { summoned: true });
    m.summoner = e.id; m.state = 'chase'; m.noLoot = true; m.home = { ...(e.home || { x: e.x, y: e.y }) }; m.lv = e.lv;
    m.atk = e.atk * (opt.atk ?? 0.4); m.maxHp = m.hp = Math.max(1, e.maxHp * (opt.hp ?? 0.04));
    this.enemies.push(m); return m;
  },
  k2Shot(e, x, y, a, spd, o) { const pr = { owner: 'e', src: e, x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1.5, dmg: e.atk * (o.k ?? 1), type: e.def.type, rad: 5, ...o }; delete pr.k; this.projs.push(pr); return pr; },
  // 남는 물건: tick(w, o) 이 false 를 주거나 o.t 가 다하면 사라진다 (주인이 쓰러지면 o.keep 이 아니면 같이)
  k2Obj(o) { (this.k2Objs ||= []).push({ t: 5, max: o.t ?? 5, born: this.t, ...o }); return this.k2Objs[this.k2Objs.length - 1]; },
  updateKit2() {
    const L = this.k2Objs; if (!L?.length) return;
    for (const o of L) {
      if (o.src && o.src.dead && !o.keep) { o.t = 0; continue; }
      o.t -= DT; o.el = (o.el || 0) + DT;
      if (o.tick && o.tick(this, o) === false) o.t = 0;
    }
    this.k2Objs = L.filter((o) => o.t > 0);
  },
};

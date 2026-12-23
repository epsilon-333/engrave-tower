// 50층 주인 사령술사 (engraveKing.ownKit = 'necro' · b_necromancer · 2026-12-22 사용자 · 아이디는 예전 각인의 왕 그대로)
// 소환사: 부하는 넷까지 (해골 병사 · 해골 궁수 · 뼈 거인(3단계)) · 망령은 부하가 아니라 벽을 지나 떠도는 혼
// 기술 열다섯: 해골 병사 · 해골 궁수 · 벽 지나는 망령 · 뼈 거인 · 지팡이 휘두르기 · 따라오는 혼불 셋 · 뼈 창 일렬 · 저주 문양
//   · 쓰러진 부하 시체 폭발 · 영혼 사슬(부하가 살아 있으면 받는 피해 -50%) · 둘레 죽음의 고리 · 내 자리 무덤 손 · 부하 바쳐 회복 · 뼈 감옥 · 망자의 행진
// 그림 · 이펙트는 render/necrofx.js ('nm…' 사건 · k2Objs 의 nm 물건)
import { DT, GROUND_RY } from './world.js';
import { makeKit, k2ang } from './kit2.js';

export const NM = {
  raise: { wind: 0.7, n: [2, 2, 2], rise: 0.9 },
  archers: { wind: 0.7, n: [1, 2, 2], rise: 0.9 },
  giant: { wind: 1.1, rise: 1.2, hp: 0.12, atk: 0.7, scale: 2 },
  max: 4,
  wraith: { wind: 0.6, n: [2, 3, 4], spd: 62, life: 6.5, r: 12, k: 0.9 },
  swipe: { wind: 0.36, arc: 1.7, len: 50, k: 1.2, push: 70 },
  wisp: { wind: 0.55, n: 3, orbit: 0.9, spd: 120, turn: 2.6, life: 4.2, r: 9, k: 1.0 },
  lance: { wind: 0.45, n: [3, 3, 4], gap: 0.16, spd: 330, w: 12, k: 1.15, len: 300 },
  curse: { wind: 0.9, r: 40, k: 0.8, n: 3 },
  boom: { wind: 0.5, r: 46, k: 1.4 },
  chain: { wind: 0.5, t: 7, cut: 0.5 },
  ring: { wind: 0.5, r0: 42, r1: 82, dur: 2.4, spin: 1.4, gw: 1.1, tick: 0.3, k: 0.6 },
  hands: { wind: 0.85, r: 30, k: 1.0, bind: 1.2 },
  sac: { wind: 0.5, drag: 0.6, heal: 0.08, reach: 220 },
  cage: { wind: 0.7, r: 38, t: 1.4, k: 1.3, spear: 0.65 },
  march: { wind: 0.8, spd: 200, lanes: [2, 3, 3], lw: 26, span: 230, k: 1.3, gapW: 1 },
};
const C = NM;
const staff = (e) => ({ x: e.x + e.dir * 13, y: e.y - 32 }); // 지팡이 끝 해골 구슬
const line = (w, x, y, a, L, dur, wd = 3, color = '#c86aff') => w.emit({ t: 'lineTele', x1: x, y1: y, x2: x + Math.cos(a) * L, y2: y + Math.sin(a) * L, dur, color, w: wd });
const room = (w, e) => C.max - w.k2Minions(e).length;
const raise = (w, e, id, n, opt, tag) => {
  const src = e; let made = 0;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + w.rng.range(0, 1), q = w.k2Spot(e.x + Math.cos(a) * 52, e.y + Math.sin(a) * 38, 6); if (!q) continue; made++;
    w.emit({ t: 'nmRune', x: q.x, y: q.y, dur: C.raise.wind + C.raise.rise, big: tag === 'giant' });
    w.k2Later(e, C.raise.wind + C.raise.rise, () => { if (room(w, src) <= 0) return; const m = w.k2Summon(src, id, q.x, q.y, opt); if (opt.scale) { m.scale = opt.scale; m.r = (m.r || 6) * 1.8; m.nmGiant = true; } m.nmTag = tag; w.emit({ t: 'nmRise', x: q.x, y: q.y, big: tag === 'giant' }); }); }
  return made;
};

const SK = {
  raise: { cd: 12, cd0: 2, when: (w, e) => room(w, e) > 0 ? 2.2 : 0,
    start(w, e, p, mv, ph) { if (!raise(w, e, 'skeleton', Math.min(C.raise.n[ph], room(w, e)), { atk: 0.4, hp: 0.03 }, 'skel')) return false; w.emit({ t: 'nmCall', id: e.id, dur: C.raise.wind }); return C.raise.wind; }, dur: 0.5 },
  archers: { cd: 14, cd0: 6, when: (w, e) => room(w, e) > 0 ? 1.6 : 0,
    start(w, e, p, mv, ph) { if (!raise(w, e, 'boneArcher', Math.min(C.archers.n[ph], room(w, e)), { atk: 0.35, hp: 0.022 }, 'arch')) return false; w.emit({ t: 'nmCall', id: e.id, dur: C.archers.wind }); return C.archers.wind; }, dur: 0.5 },
  giant: { cd: 30, cd0: 3, ph: 2, when: (w, e) => room(w, e) > 0 && !w.k2Minions(e).some((m) => m.nmGiant) ? 4 : 0,
    start(w, e) { if (!raise(w, e, 'skeleton', 1, { atk: C.giant.atk, hp: C.giant.hp, scale: C.giant.scale }, 'giant')) return false; w.emit({ t: 'nmCall', id: e.id, dur: C.giant.wind, big: true }); w.emit({ t: 'shake', v: 4 }); return C.giant.wind; }, dur: 0.8 },
  wraith: { cd: 11, when: () => 1.4,
    start(w, e, p, mv, ph) { const src = e, n = C.wraith.n[ph];
      for (let i = 0; i < n; i++) w.k2Later(e, C.wraith.wind + i * 0.25, () => { const a = (i / n) * 6.28 + w.rng.range(0, 1), s = staff(src);
        w.emit({ t: 'nmWraithOut', x: s.x, y: s.y });
        w.k2Obj({ kind: 'nmWraith', src, x: s.x + Math.cos(a) * 10, y: s.y + 20 + Math.sin(a) * 8, a, t: C.wraith.life, seed: (Math.random() * 99) | 0,
          tick(w, o) { const pl = w.player, want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-2 * DT, Math.min(2 * DT, da)); // 벽을 지나 천천히 휘돌며 쫓는다
            const sp = C.wraith.spd * Math.min(1, o.el * 2); o.x += Math.cos(o.a) * sp * DT; o.y += Math.sin(o.a) * sp * DT * 0.8;
            if (Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY) < C.wraith.r) { w.k2Hit(src, (q) => q === pl, C.wraith.k, o.x, o.y, 'curse'); w.emit({ t: 'nmWraithPop', x: o.x, y: o.y }); return false; } } }); });
      w.emit({ t: 'nmCast', id: e.id, dur: C.wraith.wind, col: 'soul' }); return C.wraith.wind; }, dur: 0.6 },
  swipe: { cd: 2.4, when: (w, e, p, d) => d < 58 ? 3 : 0,
    start(w, e, p, mv) { w.emit({ t: 'hornFanTele', x: e.x, y: e.y, ang: mv.ang, arc: C.swipe.arc, r: C.swipe.len, dur: C.swipe.wind }); return C.swipe.wind; },
    tick(w, e, p, mv) { if (e.windT > 0 || mv.done) return; mv.done = true; if (w.k2Fan(e, e.x, e.y, mv.ang, C.swipe.arc, C.swipe.len, C.swipe.k, 'curse')) w.knockPlayer(e.x, e.y, C.swipe.push);
      w.emit({ t: 'nmSwipe', x: e.x, y: e.y - 16, ang: mv.ang, r: C.swipe.len, dir: e.dir }); } },
  wisp: { cd: 7, when: (w, e, p, d) => d > 50 ? 2 : 0.6,
    start(w, e, p, mv) { const src = e;
      for (let i = 0; i < C.wisp.n; i++) { const s = staff(e);
        w.k2Obj({ kind: 'nmWisp', src, x: s.x, y: s.y, i, a: 0, t: C.wisp.wind + C.wisp.orbit + C.wisp.life, seed: i,
          tick(w, o) { const pl = w.player, el = o.el - C.wisp.wind; if (el < 0) { const s2 = staff(src); o.x = s2.x; o.y = s2.y; return; }
            if (el < C.wisp.orbit) { const a = (o.i / C.wisp.n) * 6.28 + el * 7, rr = 8 + el / C.wisp.orbit * 18, s2 = staff(src); o.x = s2.x + Math.cos(a) * rr; o.y = s2.y + Math.sin(a) * rr * 0.6; o.a = k2ang(o, pl); return; } // 지팡이 끝을 돌다가
            const want = k2ang(o, pl), da = Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)); o.a += Math.max(-C.wisp.turn * DT, Math.min(C.wisp.turn * DT, da)); // 하나씩 쫓아간다
            o.x += Math.cos(o.a) * C.wisp.spd * DT; o.y += Math.sin(o.a) * C.wisp.spd * DT; if (w.blocked(o.x, o.y, 2)) { w.emit({ t: 'nmWispPop', x: o.x, y: o.y }); return false; }
            if (Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY) < C.wisp.r) { w.k2Hit(src, (q) => q === pl, C.wisp.k, o.x, o.y); w.emit({ t: 'nmWispPop', x: o.x, y: o.y }); return false; } } }); }
      w.emit({ t: 'nmCast', id: e.id, dur: C.wisp.wind, col: 'wisp' }); return C.wisp.wind; }, dur: 0.6 },
  lance: { cd: 6, when: (w, e, p, d) => d > 70 ? 2.2 : 0.5,
    start(w, e, p, mv, ph) { const n = C.lance.n[ph], a = w.k2Lead(e, C.lance.spd, 0.6, { x: e.x, y: e.y - 4 }), s = staff(e), L = w.rayLen(s.x, e.y, a, C.lance.len); mv.ang = a;
      line(w, e.x, e.y - 4, a, L, C.lance.wind + n * C.lance.gap, C.lance.w);
      for (let i = 0; i < n; i++) w.k2Later(e, C.lance.wind + i * C.lance.gap, () => { w.k2Shot(e, e.x + Math.cos(a) * 8, e.y - 4, a, C.lance.spd, { k: C.lance.k, life: L / C.lance.spd, rad: 6, hand: 'nmLance', seed: i }); w.emit({ t: 'nmLanceOut', x: e.x + Math.cos(a) * 10, y: e.y - 8, a }); });
      return C.lance.wind; }, dur: 0.6 },
  curse: { cd: 9, when: () => 1.6,
    start(w, e, p, mv) { const src = e, x = p.x, y = p.y; w.emit({ t: 'nmGlyph', x, y, r: C.curse.r, dur: C.curse.wind });
      w.k2Later(e, C.curse.wind, () => { w.k2Circle(src, x, y, C.curse.r, C.curse.k, 'curse'); w.emit({ t: 'nmGlyphHit', x, y, r: C.curse.r }); });
      w.emit({ t: 'nmCast', id: e.id, dur: 0.5, col: 'curse' }); return 0.45; }, dur: 0.4 },
  boom: { cd: 8, when: (w, e) => (e.nmBodies || []).length ? 3 : 0,
    start(w, e) { const src = e, B = (e.nmBodies ||= []).splice(0, 4);
      B.forEach((b, i) => { const at = C.boom.wind + i * 0.12; w.emit({ t: 'nmBoomTele', x: b.x, y: b.y, r: C.boom.r, dur: at, big: b.big });
        w.k2Later(e, at, () => { w.k2Circle(src, b.x, b.y, C.boom.r * (b.big ? 1.5 : 1), C.boom.k); w.emit({ t: 'nmBoom', x: b.x, y: b.y, r: C.boom.r * (b.big ? 1.5 : 1) }); w.emit({ t: 'shake', v: 4 }); }); });
      w.emit({ t: 'nmCast', id: e.id, dur: C.boom.wind, col: 'bone' }); return 0.5; }, dur: 0.5 },
  chain: { cd: 16, ph: 1, when: (w, e) => w.k2Minions(e).length >= 2 && !(e.nmChainT > 0) ? 2.5 : 0,
    start(w, e) { w.emit({ t: 'nmCast', id: e.id, dur: C.chain.wind, col: 'chain' }); w.k2Later(e, C.chain.wind, () => { e.nmChainT = C.chain.t; w.emit({ t: 'nmChainOn', id: e.id }); }); return C.chain.wind; } },
  ring: { cd: 10, when: (w, e, p, d) => d < 100 ? 2.4 : 0,
    start(w, e, p, mv) { const src = e, x = e.x, y = e.y, a0 = w.rng.range(0, 6.28), sp = (w.rng.range(0, 1) < 0.5 ? -1 : 1) * C.ring.spin;
      w.emit({ t: 'nmRingTele', x, y, r0: C.ring.r0, r1: C.ring.r1, a0, gw: C.ring.gw, sp, dur: C.ring.wind });
      w.k2Later(e, C.ring.wind, () => w.k2Obj({ kind: 'nmRing', src, x, y, a0, sp, t: C.ring.dur, cd: 0,
        tick(w, o) { const gap = o.a0 + o.sp * o.el; if ((o.cd -= DT) > 0) return; o.cd = C.ring.tick; // 사이 틈(혼이 빠진 자리)이 돌아간다: 틈을 따라 걸어야 한다
          w.k2Hit(src, (q) => { const d = Math.hypot(q.x - o.x, (q.y - o.y) / GROUND_RY); if (d < C.ring.r0 - 2 || d > C.ring.r1 + 3) return false; const a = Math.atan2((q.y - o.y) / GROUND_RY, q.x - o.x); return Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) > C.ring.gw / 2; }, C.ring.k, o.x, o.y, 'curse'); } }));
      w.emit({ t: 'nmCast', id: e.id, dur: C.ring.wind, col: 'soul' }); return C.ring.wind; }, dur: 0.5 },
  hands: { cd: 9, when: () => 1.5,
    start(w, e, p) { const src = e, x = p.x, y = p.y; w.emit({ t: 'nmHandsTele', x, y, r: C.hands.r, dur: C.hands.wind });
      w.k2Later(e, C.hands.wind, () => { const pl = w.player; w.emit({ t: 'nmHands', x, y, r: C.hands.r });
        if (w.k2Circle(src, x, y, C.hands.r, C.hands.k)) { pl.ccT = Math.max(pl.ccT || 0, C.hands.bind); pl.bindT = Math.max(pl.bindT || 0, C.hands.bind); w.emit({ t: 'nmGrip', x: pl.x, y: pl.y, dur: C.hands.bind }); } });
      w.emit({ t: 'nmCast', id: e.id, dur: 0.5, col: 'grave' }); return 0.5; }, dur: 0.4 },
  sac: { cd: 14, when: (w, e) => w.k2Minions(e).length && e.hp < e.maxHp * 0.85 ? 5 : 0,
    start(w, e, p, mv) { const m = w.k2Minions(e).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; if (!m || Math.hypot(m.x - e.x, m.y - e.y) > C.sac.reach) return false;
      mv.mid = m.id; mv.hp0 = e.hp; mv.t = C.sac.wind + C.sac.drag + 0.3; m.ccT = C.sac.wind + C.sac.drag; w.emit({ t: 'nmSacTele', id: e.id, mid: m.id, dur: C.sac.wind + C.sac.drag }); return C.sac.wind; },
    tick(w, e, p, mv, el) { const m = w.enemies.find((z) => z.id === mv.mid && !z.dead); if (!m) return mv.ate ? undefined : false; if (e.windT > 0 || mv.ate) return;
      if (mv.hp0 - e.hp > e.maxHp * 0.05) { w.emit({ t: 'nmSacCut', x: e.x, y: e.y }); return false; } // 세게 맞으면 끊긴다
      m.ccT = 0.2; if ((el - C.sac.wind) / C.sac.drag >= 1) { mv.ate = true; m.dead = true; m.hp = 0; m.nmEaten = true; const h = e.maxHp * C.sac.heal; e.hp = Math.min(e.maxHp, e.hp + h);
        w.emit({ t: 'nmSac', x: m.x, y: m.y, tx: e.x, ty: e.y - 24, id: e.id }); w.emit({ t: 'text', x: e.x, y: e.y - 44, text: `+${Math.round(h)}`, color: '#7be38a' }); } } },
  cage: { cd: 13, ph: 1, when: (w, e, p, d) => d > 60 ? 1.6 : 0.4,
    start(w, e, p) { const src = e, x = p.x, y = p.y; w.emit({ t: 'nmCageTele', x, y, r: C.cage.r, dur: C.cage.wind });
      w.k2Later(e, C.cage.wind, () => { w.emit({ t: 'nmCage', x, y, r: C.cage.r, dur: C.cage.t }); w.emit({ t: 'shake', v: 3 });
        w.k2Obj({ kind: 'nmCage', src, x, y, r: C.cage.r, t: C.cage.t,
          tick(w, o) { const pl = w.player, d = Math.hypot(pl.x - o.x, (pl.y - o.y) / GROUND_RY); // 갈비뼈 우리: 안에 있으면 못 나간다 · 밖이면 못 들어간다
            const inside = o.inside ??= d < o.r; if (inside && d > o.r - 6) { const a = Math.atan2((pl.y - o.y) / GROUND_RY, pl.x - o.x); pl.x = o.x + Math.cos(a) * (o.r - 6); pl.y = o.y + Math.sin(a) * (o.r - 6) * GROUND_RY; }
            if (!inside && d < o.r + 6) { const a = Math.atan2((pl.y - o.y) / GROUND_RY, pl.x - o.x); pl.x = o.x + Math.cos(a) * (o.r + 6); pl.y = o.y + Math.sin(a) * (o.r + 6) * GROUND_RY; }
            if (!o.speared && o.el > C.cage.spear) { o.speared = true; if (inside) { w.emit({ t: 'nmCageSpear', x: o.x, y: o.y }); w.k2Later(src, 0.35, () => { w.k2Circle(src, o.x, o.y, o.r * 0.7, C.cage.k); w.emit({ t: 'nmCageHit', x: o.x, y: o.y }); }); } } } }); });
      w.emit({ t: 'nmCast', id: e.id, dur: 0.5, col: 'bone' }); return 0.5; }, dur: 0.5 },
  march: { cd: 18, ph: 1, when: () => 1.3,
    start(w, e, p, mv, ph) { const src = e, n = C.march.lanes[ph], cx = w.climb?.center?.x ?? e.x, dir = p.x < cx ? 1 : -1, md = n >> 1, gap = w.rng.pick ? w.rng.pick([...Array(n + 1).keys()].filter((i) => i !== md)) : (md + 1) % (n + 1); // 가운데 줄은 언제나 내 자리 · 화면을 가로지르는 줄 · 한 줄은 비어 있다
      const lanes = []; for (let i = 0; i <= n; i++) { const y = p.y + (i - md) * C.march.lw; if (i !== gap) lanes.push(y); }
      const x0 = cx - dir * C.march.span, x1 = cx + dir * C.march.span;
      w.emit({ t: 'nmMarchTele', x0, x1, lanes, lw: C.march.lw, dur: C.march.wind });
      w.k2Later(e, C.march.wind, () => w.k2Obj({ kind: 'nmMarch', src, keep: true, x0, x1, dir, lanes, x: x0, t: Math.abs(x1 - x0) / C.march.spd + 0.6, hit: new Set(),
        tick(w, o) { o.x += o.dir * C.march.spd * DT; const pl = w.player; if (o.hit.has(pl)) return;
          for (const y of o.lanes) if (Math.abs(pl.y - y) < C.march.lw / 2 && Math.abs(pl.x - o.x) < 22) { o.hit.add(pl); if (w.k2Hit(src, (q) => q === pl, C.march.k, o.x, y)) w.knockPlayer(o.x - o.dir * 20, pl.y, 70); break; } } }));
      w.emit({ t: 'nmCast', id: e.id, dur: C.march.wind, col: 'soul', big: true }); return C.march.wind; }, dur: 0.6 },
};

const EXTRA = {};
export const NECRO_KIT = { gap: [0.5, 0.95], melee: { r: 58, t: 1.8, use: ['ring', 'swipe', 'hands'] }, skills: SK, extra: EXTRA };

const kit = makeKit('necro', NECRO_KIT), baseTimers = kit.necroTimers;
export const NecroMethods = {
  ...kit,
  necroTimers(e) {
    const S = baseTimers.call(this, e), mins = this.k2Minions(e);
    // 쓰러진 부하는 시체로 남는다 (시체 폭발 재료 · 바친 것은 빼고)
    const seen = (e.nmSeen ||= new Map()); for (const m of mins) seen.set(m.id, m);
    for (const [id, m] of seen) if (m.dead) { seen.delete(id); if (!m.nmEaten) (e.nmBodies ||= []).push({ x: m.x, y: m.y, big: !!m.nmGiant }); if (e.nmBodies?.length > 6) e.nmBodies.shift(); }
    // 영혼 사슬: 부하가 살아 있는 동안 받는 피해 -50%
    if (e.nmChainT > 0) { e.nmChainT -= DT; if (!mins.length || e.nmChainT <= 0) { e.nmChainT = 0; e.takeK = 1; this.emit({ t: 'nmChainOff', id: e.id, x: e.x, y: e.y }); } else e.takeK = C.chain.cut; }
    return S;
  },
};

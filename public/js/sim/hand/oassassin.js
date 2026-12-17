// 암살자 독창 스킬 핵 단계 (손으로 · 2026-12-18) — 원래 동작(sim/origrun.js)은 그대로 두고 단계마다 덧붙인다
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · 그림은 render/hand/oassassinfx.js (fin · 탄 이름은 모두 oas 접두)
// 재료: 씨앗 · 버섯 · 점액 · 가시 덩굴 · 전갈 꼬리 · 말벌 · 거미줄 · 금화 · 핏자국 · 유리 · 눈 · 꽃잎 · 거울 · 종이 · 먹 · 물 · 쇠 덫 · 그림자 (빛기둥 · 맨 고리 · 회오리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul, x) => ({ mul, oas: 1, ...x }); // oas: 내가 덧붙인 피해 (원래 동작의 맞힘만 따라가게)
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const seed = (w) => (w.t * 7.3) % 9;
const pullTo = (e, x, y, cap = 260, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const STATUS_KINDS = ['bleed', 'poison', 'burn', 'chill', 'shock', 'curse', 'stun', 'weak', 'slowZ', 'frozen'];
const kindsOf = (e) => STATUS_KINDS.filter((k) => { const v = e.st?.[k]; return typeof v === 'number' ? v > 0 : !!v; }).length;
const weaken = (e, t, k) => { e.st.weak = Math.max(e.st.weak || 0, t); e.st.weakK = Math.max(e.st.weakK || 0, k); };
let OID = 1;

// 원래 동작이 맞힐 때마다 ctx.oasHit(e, op) — World 하나에 한 번만 감싼다
function hook(w) {
  if (w._oasHook) return; w._oasHook = 1; const base = w.skillHit;
  w.skillHit = function (e, op, ctx, m) { const live = e && !e.dead, r = base.call(this, e, op, ctx, m); if (live && ctx?.oasHit && !op?.oas && (op?.mul || 0) > 0) ctx.oasHit(e, op); return r; };
}
const newProjs = (w, fn) => { const n0 = w.projs.length; fn(); return w.projs.slice(n0); };
const newZone = (w, fn) => { const b = new Set(w.zones); fn(); return w.zones.find((z) => !b.has(z)); };
// 내 탄 하나
function shoot(w, x, y, ang, sp, range, hand, hit, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'phys', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: o.color || '#d8dce8', kind: 'skill', skind: 'dart', hand, rot: ang, fast: 1, straight: true, skillHit: hit, ...(o.extra || {}) };
  w.projs.push(pr); return pr;
}
// 바닥에 남아 every 초마다 (그림은 따로 보낸다)
function ground(w, x, y, r, T, every, fn, slow = 0) {
  let cd = every * 0.5; w.handLive({ dur: T, tick: () => { if (slow) for (const e of w.enemiesNear(x, y, r)) e.st.slowZ = Math.max(e.st.slowZ || 0, slow); if ((cd -= 1 / 60) > 0) return; cd = every; for (const e of w.enemiesNear(x, y, r)) fn(e); } });
}
const once = (fn) => { let d = false; return (...a) => { if (d) return; d = true; fn(...a); }; };

export const HAND_OASSASSIN = {
  // 썩은 씨앗 화살: 뿌리내림 → 포자 날림 → 독버섯 셋 → 썩은 큰 버섯
  o_rotSeed: {
    cast(w, ctx, def, opt, st) {
      hook(w);
      ctx.handFire = () => {
        for (const pr of newProjs(w, () => fire(w, def, ctx))) { pr.hand = 'oasSeed'; pr.hst = st; }
        let got = false;
        ctx.oasHit = (e) => { if (got) return; got = true; const e0 = e;
          if (st >= 2 && AT(e)) { w.emit({ t: 'fin', s: 'oasSprout', id: e.id, x: e.x, y: e.y, dur: 3 }); e.rooted = Math.max(e.rooted || 0, 1); w.cpLater(0.35, () => { if (AT(e)) w.skillHit(e, H(0.3), ctx); }); }
          const burst = once(() => { const x = e0.x, y = e0.y;
            if (st >= 3) for (const o of w.enemies.filter((q) => AT(q) && q !== e0 && Math.hypot(q.x - x, q.y - y) < 130).slice(0, 2)) {
              w.emit({ t: 'fin', s: 'oasSpore', x, y: y - 8, id: o.id, x2: o.x, y2: o.y, ft: 0.5, dur: 2.2 });
              w.cpLater(2, () => { if (!AT(o)) return; w.emit({ t: 'fin', s: 'aPlague', x: o.x, y: o.y, r: 20, dur: 0.6 }); w.skillHit(o, H(0.4), ctx); w.applyStatus(o, 'poison', 2); }); }
            if (st >= 4) { const a0 = seed(w); for (let i = 0; i < 3; i++) { const an = a0 + i * TAU / 3, g = w.groundPoint(x + Math.cos(an) * 24, y + Math.sin(an) * 16);
              w.emit({ t: 'fin', s: 'oasShroom', x: g.x, y: g.y, i, dur: 3.3 });
              for (let k = 0; k < 3; k++) w.cpLater(0.6 + k * 1 + i * 0.12, () => { w.emit({ t: 'fin', s: 'oasPuff', x: g.x, y: g.y - 7, dur: 0.7 }); for (const o of w.enemiesNear(g.x, g.y, 26)) { w.skillHit(o, H(0.25), ctx); w.applyStatus(o, 'poison', 1); } }); } }
            if (st >= 5) { const g = w.groundPoint(x, y); w.emit({ t: 'fin', s: 'oasBigShroom', x: g.x, y: g.y, at: 0.7, dur: 1.9 });
              w.cpLater(0.7, () => { w.emit({ t: 'shake', v: 4 }); for (const o of w.enemiesNear(g.x, g.y, 56)) { w.skillHit(o, H(1.6), ctx); w.applyStatus(o, 'poison', 4); }
                w.emit({ t: 'fin', s: 'aPool', kind: 'venom', x: g.x, y: g.y, r: 40, seed: seed(w), dur: 3 }); ground(w, g.x, g.y, 40, 3, 0.5, (o) => { w.skillHit(o, H(0.1), ctx); w.applyStatus(o, 'poison', 1); }); }); }
          });
          w.handLive({ dur: 3, tick: () => { if (e0.dead) { burst(); return false; } } }); w.cpLater(3, burst);
        };
      };
    },
  },
  // 점액 덫: 끈적 발 → 튀는 점액 방울 → 점액 바닥 → 하늘에서 떨어지는 점액 덩이
  o_slimeTrap: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const z = newZone(w, () => fire(w, def, ctx)); if (!z) return;
        const boom = once(() => w.cpLater(0.2, () => { const x = z.x, y = z.y;
          if (st >= 2) for (const e of w.enemiesNear(x, y, 40)) { w.emit({ t: 'fin', s: 'oasGlue', id: e.id, x: e.x, y: e.y, dur: 1.2 }); e.rooted = Math.max(e.rooted || 0, 1); w.skillHit(e, H(0.3), ctx); }
          if (st >= 3) { const a0 = seed(w); for (let i = 0; i < 4; i++) { const an = a0 + i * TAU / 4, g = w.groundPoint(x + Math.cos(an) * 50, y + Math.sin(an) * 34);
            w.emit({ t: 'fin', s: 'oasGlob', x, y: y - 6, x2: g.x, y2: g.y, ft: 0.4, dur: 0.45 });
            w.cpLater(0.4, () => { w.emit({ t: 'fin', s: 'oasSlick', x: g.x, y: g.y, r: 16, seed: i * 3, dur: 2 }); for (const e of w.enemiesNear(g.x, g.y, 18)) w.skillHit(e, H(0.3), ctx); ground(w, g.x, g.y, 16, 2, 0.5, (e) => w.skillHit(e, H(0.08), ctx), 0.3); }); } }
          if (st >= 4) { w.emit({ t: 'fin', s: 'oasSlick', x, y, r: 50, seed: 7, dur: 3 }); ground(w, x, y, 50, 3, 0.5, (e) => w.skillHit(e, H(0.2), ctx), 0.35); }
          if (st >= 5) { const pts = w.enemiesNear(x, y, 90).slice(0, 6).map((e) => [e.x, e.y]); w.emit({ t: 'fin', s: 'oasSlimeDrop', x, y, pts, at: 1.2, dur: 2 });
            w.cpLater(1.2, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const e of w.enemiesNear(x, y, 50)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 0.6)); } }); }
        }));
        w.handLive({ dur: 4.2, tick: () => { if (z.t <= 0) { boom(); return false; } } });
      };
    },
  },
  // 튕기는 가시: 박혀 싹트는 가시 → 튈수록 굵은 가시 → 맞은 적을 잇는 덩굴 → 가시 덤불
  o_ricochet: {
    cast(w, ctx, def, opt, st) {
      hook(w);
      ctx.handFire = () => {
        const L = []; let last = 0;
        const finish = once(() => { const es = L.filter(AT);
          if (st >= 4 && es.length) { w.emit({ t: 'fin', s: 'oasVineLink', ids: es.map((e) => e.id), at: 0.3, dur: 1.4 });
            w.cpLater(0.3, () => { for (const e of es) if (AT(e)) { w.skillHit(e, H(0.4), ctx); e.rooted = Math.max(e.rooted || 0, 1); } }); }
          const z = L[L.length - 1];
          if (st >= 5 && z) { const x = z.x, y = z.y; w.emit({ t: 'fin', s: 'oasBramble', x, y, at: 0.25, dur: 1.6 });
            w.cpLater(0.25, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, 46)) { w.skillHit(e, H(1.5), ctx); w.applyStatus(e, 'bleed', 3); } }); }
        });
        ctx.oasHit = (e) => { L.push(e); last = w.t; const n = L.length;
          if (st >= 2) { w.emit({ t: 'fin', s: 'oasThornStuck', id: e.id, x: e.x, y: e.y, a: (w.t * 31 + e.id) % TAU, dur: 1.3 }); w.cpLater(1, () => { if (AT(e)) { w.skillHit(e, H(0.2), ctx); w.applyStatus(e, 'bleed', 1); } }); }
          if (st >= 3 && n > 1) { w.emit({ t: 'fin', s: 'oasThornPop', id: e.id, x: e.x, y: e.y, n, dur: 0.5 }); w.skillHit(e, H(0.15 * n), ctx); }
          if (n >= 5) finish(); };
        fire(w, def, ctx); last = w.t;
        w.handLive({ dur: 3, tick: () => { if (w.t - last > 0.4) { if (L.length) finish(); return false; } } });
      };
    },
  },
  // 전갈 꼬리 연타: 독샘 꼬리(둔화) → 모래 뿌리기(약화) — 걸린 상태가 늘어 연타가 는다 → 집게 → 사막의 큰 꼬리
  o_statusStab: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, t = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < 90 ? ctx.target : nearest(w, p.x, p.y, 60);
        if (t) {
          if (st >= 2) { w.emit({ t: 'fin', s: 'oasTail', id: t.id, x: t.x, y: t.y, face: t.x >= p.x ? 1 : -1, dur: 0.5 }); w.skillHit(t, H(0.25), ctx); t.st.slowZ = Math.max(t.st.slowZ || 0, 2); }
          if (st >= 3) { const an = Math.atan2(t.y - p.y, t.x - p.x); w.emit({ t: 'fin', s: 'oasSandKick', x: p.x, y: p.y, ang: an, dur: 0.7 });
            for (const e of w.enemiesNear(p.x, p.y, 80)) { let d = Math.atan2(e.y - p.y, e.x - p.x) - an; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) > 0.7) continue; w.skillHit(e, H(0.3), ctx); weaken(e, 2.5, 1.2); } }
        }
        fire(w, def, ctx); if (!AT(t)) return;
        const k0 = kindsOf(t);
        if (st >= 4) w.cpLater(0.6, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'oasPincer', id: t.id, x: t.x, y: t.y, dur: 0.7 }); w.cpLater(0.15, () => { if (!AT(t)) return; w.skillHit(t, H(0.5), ctx); w.stunE(t, stunK(t, 0.8)); }); });
        if (st >= 5) w.cpLater(1, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'oasBigTail', id: t.id, x: t.x, y: t.y, face: t.x >= p.x ? -1 : 1, at: 0.4, dur: 1.2 });
          w.cpLater(0.4, () => { if (!AT(t)) return; w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.06 }); w.skillHit(t, H(1.2 + 0.4 * Math.max(k0, kindsOf(t))), ctx); w.applyStatus(t, 'poison', 4); }); });
      };
    },
  },
  // 말벌 떼 풀기 (떼는 손으로 다시 짠다): 남는 벌침 → 벌집 → 여왕벌 → 한 점으로 덮쳐 터진다
  o_swarm: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const op = def.do[0] || {}, p = w.player, T = op.dur || 4, mul = op.mul || 0.18, stings = new Map(), hb = w.hobj ||= {};
        const swarm = (x0, y0, T, mul, o = {}) => { const id = OID++, s = { x: x0, y: y0, e: null }; let f = 0, q = 0;
          w.emit({ t: 'fin', s: 'oasWasps', oid: id, x: s.x, y: s.y, n: o.n || 7, queen: !!o.queen, dur: T });
          w.handLive({ dur: T, tick: (h) => { hb[id] = { x: s.x, y: s.y }; if (f++ % 6) return;
            const e = nearest(w, s.x, s.y, 220); if (!e) return; s.e = e; const dx = e.x - s.x, dy = e.y - 6 - s.y, l = Math.hypot(dx, dy) || 1, sp = Math.min(l, 15); s.x += dx / l * sp; s.y += dy / l * sp;
            if (l < 16 && (f / 6 | 0) % 3 === 0) { w.skillHit(e, H(mul, { stacks: 1 }), ctx); if (st >= 2 && !o.small) { const n = (stings.get(e) || 0) + 1; stings.set(e, n); w.emit({ t: 'fin', s: 'oasStinger', id: e.id, x: e.x, y: e.y, n, dur: Math.max(0.3, T - h.age) }); } }
            if (o.queen && l < 20 && (q += 0.1) >= 1) { q = 0; w.emit({ t: 'fin', s: 'oasQueenSting', id: e.id, x: e.x, y: e.y, dur: 0.45 }); w.skillHit(e, H(0.5), ctx); w.stunE(e, stunK(e, 0.3)); } } });
          return s; };
        const S = swarm(p.x + p.aimX * 14, p.y - 6, T, mul, { queen: st >= 4 });
        if (st >= 3) { const hx = p.x - p.aimX * 10, hy = p.y - 2; w.emit({ t: 'fin', s: 'oasHive', x: hx, y: hy, dur: T }); w.cpLater(0.6, () => swarm(hx, hy - 14, T - 0.6, mul * 0.55, { n: 4, small: true })); }
        w.cpLater(T, () => {
          if (st >= 2) for (const [e, n] of stings) if (AT(e)) { w.emit({ t: 'fin', s: 'aSpray', x: e.x, y: e.y, ang: -Math.PI / 2, n: Math.min(4, n), dur: 0.45 }); w.skillHit(e, H(0.12 * Math.min(6, n)), ctx); w.applyStatus(e, 'poison', Math.min(6, n)); }
          if (st >= 5) { const x = S.x, y = S.y + 6; w.emit({ t: 'fin', s: 'oasWaspDive', x, y, at: 0.3, dur: 1 });
            w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 4 }); for (const e of w.enemiesNear(x, y, 46)) { w.skillHit(e, H(1.5), ctx); w.applyStatus(e, 'poison', 4); } }); }
        });
      };
    },
  },
  // 거미줄 고치: 거미 이빨 → 고치로 감싼다 → 줄을 당겨 부딪힌다 → 거미 여왕이 내려온다
  o_web: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 150), list = w.enemiesNear(c.x, c.y, 46); fire(w, def, ctx);
        if (st >= 2) for (let k = 0; k < 3; k++) w.cpLater(0.25 + k * 0.5, () => { for (const e of list) if (AT(e)) { w.emit({ t: 'fin', s: 'oasFang', id: e.id, x: e.x, y: e.y, dur: 0.4 }); w.skillHit(e, H(0.1), ctx); w.applyStatus(e, 'poison', 1); } });
        if (st >= 3) for (const e of list) if (AT(e)) { w.emit({ t: 'fin', s: 'oasCocoon', id: e.id, x: e.x, y: e.y, dur: 2.5 }); e.rooted = Math.max(e.rooted || 0, 2.5); w.cpLater(2.5, () => { if (AT(e)) { w.emit({ t: 'fin', s: 'oasSilkTear', x: e.x, y: e.y, dur: 0.6 }); w.skillHit(e, H(0.35), ctx); } }); }
        if (st >= 4) w.cpLater(1.5, () => { const es = list.filter(AT); if (!es.length) return; w.emit({ t: 'fin', s: 'oasSilkPull', x: c.x, y: c.y, ids: es.map((e) => e.id), dur: 0.7 });
          for (const e of es) pullTo(e, c.x, c.y, 200, 6); w.cpLater(0.3, () => { for (const e of es) if (AT(e)) w.skillHit(e, H(0.5), ctx); w.emit({ t: 'shake', v: 2 }); }); });
        if (st >= 5) { w.emit({ t: 'fin', s: 'oasSpider', x: c.x, y: c.y, at: 0.8, dur: 2.2 });
          w.cpLater(0.8, () => { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.05 }); for (const e of w.enemiesNear(c.x, c.y, 60)) { w.skillHit(e, H(1.8), ctx); w.applyStatus(e, 'poison', 4); } }); }
      };
    },
  },
  // 반짝이는 금화: 금화 더미 → 미믹 상자 → 금화 소나기 → 금으로 굳힌다
  o_coinLure: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 120); fire(w, def, ctx);
        w.emit({ t: 'fin', s: 'oasCoin', x: c.x, y: c.y, at: 0.3, dur: 2.2 });
        if (st >= 2) { const a0 = seed(w); for (let i = 0; i < 3; i++) { const an = a0 + i * TAU / 3, g = w.groundPoint(c.x + Math.cos(an) * 30, c.y + Math.sin(an) * 20);
          w.emit({ t: 'fin', s: 'oasCoin', x: g.x, y: g.y, x0: c.x, y0: c.y, at: 0.3, small: true, dur: 2.2 });
          w.cpLater(2, () => { for (const e of w.enemiesNear(g.x, g.y, 24)) w.skillHit(e, H(0.3), ctx); }); } }
        if (st >= 3) { w.emit({ t: 'fin', s: 'oasMimic', x: c.x, y: c.y, at: 2, dur: 2.8 }); w.cpLater(2, () => { for (const e of w.enemiesNear(c.x, c.y, 32)) { w.skillHit(e, H(0.6), ctx); w.stunE(e, stunK(e, 1)); } }); }
        if (st >= 4) w.cpLater(2.05, () => { for (let i = 0; i < 8; i++) shoot(w, c.x, c.y - 6, i * TAU / 8 + seed(w), 260, 110, 'oasCoinShot', (e) => w.skillHit(e, H(0.25), ctx), { color: '#e8c040' }); });
        if (st >= 5) w.cpLater(2.25, () => { for (const e of w.enemiesNear(c.x, c.y, 60)) { if (!AT(e)) continue; w.emit({ t: 'fin', s: 'oasGild', id: e.id, x: e.x, y: e.y, at: 1.4, dur: 1.9 }); w.stunE(e, stunK(e, 1.5));
          w.cpLater(1.4, () => { if (AT(e)) { w.skillHit(e, H(1.6), ctx); w.emit({ t: 'shake', v: 2 }); } }); } });
      };
    },
  },
  // 스치는 칼자국: 핏자국 길 → 두 겹 칼자국 → 되돌아 긋는 잔상 → 피의 매듭
  o_passCuts: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y; fire(w, def, ctx);
        w.cpLater(0.24, () => { const x1 = p.x, y1 = p.y, ang = Math.atan2(y1 - y0, x1 - x0), L = []; hitSeg(w, x0, y0, x1, y1, 16, (e) => L.push(e));
          if (st >= 2) { w.emit({ t: 'fin', s: 'aBloodLine', x: x0, y: y0, x2: x1, y2: y1, dur: 2.4 });
            let cd = 0.3; w.handLive({ dur: 2.2, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, x0, y0, x1, y1, 10, (e) => { w.skillHit(e, H(0.1), ctx); w.applyStatus(e, 'bleed', 1); }); } }); }
          if (st >= 3) w.cpLater(1.1, () => { for (const e of L) if (AT(e)) { w.emit({ t: 'fin', s: 'aCut', id: e.id, x: e.x, y: e.y, ang: ang - 1.1, pal: 'blood', big: true, dur: 0.4 }); w.skillHit(e, H(0.5), ctx); } });
          if (st >= 4) w.cpLater(1.35, () => { w.emit({ t: 'fin', s: 'oasBackCut', x: x1, y: y1, x2: x0, y2: y0, dur: 0.5 }); w.cpLater(0.15, () => hitSeg(w, x0, y0, x1, y1, 16, (e) => { w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'bleed', 1); })); });
          if (st >= 5) w.cpLater(1.8, () => { const es = L.filter(AT); if (!es.length) return; const cx = es.reduce((s, e) => s + e.x, 0) / es.length, cy = es.reduce((s, e) => s + e.y, 0) / es.length;
            w.emit({ t: 'fin', s: 'oasBloodKnot', ids: es.map((e) => e.id), x: cx, y: cy, at: 0.45, dur: 1.1 }); for (const e of es) pullTo(e, cx, cy, 160, 4);
            w.cpLater(0.45, () => { w.emit({ t: 'shake', v: 4 }); for (const e of es) if (AT(e)) { w.skillHit(e, H(2), ctx); w.applyStatus(e, 'bleed', 3); w.emit({ t: 'fin', s: 'aBloodRip', id: e.id, x: e.x, y: e.y, n: 3, dur: 0.6 }); } }); });
        });
      };
    },
  },
  // 꿰뚫는 응시: 유리 금 → 둘째 눈 → 유리로 굳힌다 → 땅에서 뜨는 눈들
  o_gazeBeam: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, t = AT(ctx.target) && Math.hypot(ctx.target.x - p.x, ctx.target.y - p.y) < 190 ? ctx.target : nearest(w, p.x, p.y, 160); fire(w, def, ctx); if (!t) return;
        if (st >= 2) { w.emit({ t: 'fin', s: 'oasGlassCrack', id: t.id, x: t.x, y: t.y, at: 1.4, dur: 1.9 }); w.cpLater(1.4, () => { if (AT(t)) w.skillHit(t, H(0.9), ctx); }); }
        if (st >= 3) { const o = nearest(w, p.x, p.y, 170, new Set([t])); if (o) { const id = OID++; w.emit({ t: 'fin', s: 'oasEye', oid: id, id2: o.id, x: p.x, y: p.y, dur: 1.6 });
          for (let i = 0; i < 6; i++) w.cpLater(0.1 + i * 0.25, () => { if (AT(o)) w.skillHit(o, H(0.15 * (1 + i * 0.3)), ctx); }); } }
        if (st >= 4) w.cpLater(1.45, () => { if (!AT(t)) return; w.emit({ t: 'fin', s: 'oasGlassed', id: t.id, x: t.x, y: t.y, dur: 1.6 }); w.stunE(t, stunK(t, 1.5)); w.skillHit(t, H(0.5), ctx); });
        if (st >= 5) w.cpLater(1.6, () => { if (!AT(t)) return; const x = t.x, y = t.y; w.emit({ t: 'fin', s: 'oasEyes', x, y, at: 0.55, dur: 1.3 });
          w.cpLater(0.55, () => { w.emit({ t: 'shake', v: 3 }); for (const e of w.enemiesNear(x, y, 56)) { w.skillHit(e, H(2), ctx); weaken(e, 3, 1.35); } }); });
      };
    },
  },
  // 꽃잎 소용돌이: 가시 꽃잎(출혈) → 꽃봉오리가 피어 터진다 → 꽃가루 밭 → 꽃잎 칼이 내리꽂힌다
  o_vortex: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 150), R0 = (def.do[0]?.r) || 70; fire(w, def, ctx);
        if (st >= 2) for (let k = 1; k <= 8; k++) w.cpLater(k * 0.3, () => { w.enemiesNear(c.x, c.y, R0).slice(0, 4).forEach((e) => { if (k % 2) w.emit({ t: 'fin', s: 'oasPetalCut', id: e.id, x: e.x, y: e.y, a: (k * 1.7 + e.id) % TAU, dur: 0.35 }); w.skillHit(e, H(0.05), ctx); w.applyStatus(e, 'bleed', 1); }); });
        if (st >= 3) { w.emit({ t: 'fin', s: 'oasBud', x: c.x, y: c.y, at: 2.4, dur: 3 }); w.cpLater(2.45, () => { for (const e of w.enemiesNear(c.x, c.y, 40)) { w.skillHit(e, H(0.6), ctx); w.applyStatus(e, 'bleed', 2); } }); }
        if (st >= 4) w.cpLater(2.5, () => { w.emit({ t: 'fin', s: 'oasPollen', x: c.x, y: c.y, r: 60, dur: 3 }); ground(w, c.x, c.y, 60, 3, 0.5, (e) => w.skillHit(e, H(0.15), ctx), 0.4); });
        if (st >= 5) w.cpLater(2.6, () => { const L = w.enemiesNear(c.x, c.y, 90); if (!L.length) return;
          for (let i = 0; i < 12; i++) { const e = L[i % L.length]; w.cpLater(i * 0.06, () => { if (!AT(e)) return; const x2 = e.x, y2 = e.y, x = x2 + (i % 2 ? 26 : -26), y = y2 - 90;
            w.emit({ t: 'fin', s: 'oasPetalBlade', x, y, x2, y2, ft: 0.22, i, dur: 0.75 }); w.cpLater(0.22, () => { if (AT(e)) w.skillHit(e, H(0.35), ctx); }); }); } });
      };
    },
  },
  // 유리 깃 깨뜨리기: 갈라지는 조각 → 울리는 깃(기절) → 유리 조각 밭 → 조각이 모여 유리 새
  o_shardBurst: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const S = []; for (const pr of newProjs(w, () => fire(w, def, ctx))) { const s = { x: pr.x, y: pr.y, e: null, a: Math.atan2(pr.vy, pr.vx) }; S.push(s); const h0 = pr.skillHit, f0 = pr.onFly;
          pr.skillHit = (e, q) => { h0(e, q); s.e = e; s.x = e.x; s.y = e.y; }; pr.onFly = (q) => { f0?.(q); if (!s.e) { s.x = q.x; s.y = q.y; } }; }
        const at = (s) => (s.e && AT(s.e) ? { x: s.e.x, y: s.e.y } : { x: s.x, y: s.y });
        if (st >= 3) w.cpLater(0.4, () => { for (const s of S) { const q = at(s); w.emit({ t: 'fin', s: 'oasFeather', id: s.e?.id, x: q.x, y: q.y, a: s.a, dur: 0.6 }); } });
        w.cpLater(1.0, () => { const pts = S.map(at);
          if (st >= 2) pts.forEach((q, i) => { const e = nearest(w, q.x, q.y, 110); if (!e) return; const an = Math.atan2(e.y - q.y, e.x - q.x); for (const d of [-0.25, 0.25]) shoot(w, q.x, q.y - 6, an + d, 300, 110, 'oasShard', (t) => w.skillHit(t, H(0.2), ctx), { color: '#c8f0ff' }); });
          if (st >= 3) for (const q of pts) for (const e of w.enemiesNear(q.x, q.y, 26)) w.stunE(e, stunK(e, 0.4));
          if (st >= 4) pts.forEach((q, i) => { const g = w.groundPoint(q.x, q.y); w.emit({ t: 'fin', s: 'oasGlassField', x: g.x, y: g.y, r: 18, seed: i * 5, dur: 3 }); ground(w, g.x, g.y, 18, 3, 0.5, (e) => { w.skillHit(e, H(0.12), ctx); w.applyStatus(e, 'bleed', 1); }, 0.3); });
          if (st >= 5) { const p = w.player, path = [...pts].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); path.unshift({ x: p.x, y: p.y - 10 });
            w.emit({ t: 'fin', s: 'oasGlassBird', pts: path.map((q) => [q.x, q.y]), at: 0.3, ft: 0.7, dur: 1.3 }); const done = new Set();
            for (let i = 1; i < path.length; i++) w.cpLater(0.3 + 0.7 * i / (path.length - 1), () => hitSeg(w, path[i - 1].x, path[i - 1].y, path[i].x, path[i].y, 18, (e) => { if (done.has(e)) return; done.add(e); w.skillHit(e, H(1.5), ctx); w.applyStatus(e, 'bleed', 2); })); }
        });
      };
    },
  },
  // 거울 협공: 깨진 거울 조각 → 셋째 거울 → 거울 감옥 → 거울 속의 나 여섯
  o_mirrorPincer: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx);
        for (let k = 1; k <= 5; k++) w.cpLater(k * 0.5 + 0.02, () => { const t = nearest(w, p.x, p.y, 150); if (!t) return; const an = Math.atan2(t.y - p.y, t.x - p.x);
          if (st >= 2) { w.emit({ t: 'fin', s: 'oasMirrorShard', id: t.id, x: t.x, y: t.y, ang: an, dur: 0.5 }); for (const e of w.enemiesNear(t.x, t.y, 34)) if (e !== t) w.skillHit(e, H(0.2), ctx); }
          if (st >= 3) { const sd = k % 2 ? 1 : -1, x = t.x - Math.sin(an) * 24 * sd, y = t.y + Math.cos(an) * 16 * sd; w.emit({ t: 'fin', s: 'oasMirrorMe', x, y, x2: t.x, y2: t.y, dur: 0.45 }); w.skillHit(t, H(0.4), ctx); } });
        if (st >= 4) w.cpLater(2.6, () => { const t = nearest(w, p.x, p.y, 150); if (!t) return; w.emit({ t: 'fin', s: 'oasMirrorBox', id: t.id, x: t.x, y: t.y, at: 1.4, dur: 1.9 }); w.stunE(t, stunK(t, 1.5));
          w.cpLater(1.4, () => { if (AT(t)) w.skillHit(t, H(0.6), ctx); }); });
        if (st >= 5) w.cpLater(2.75, () => { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'oasMirrorSelves', x, y, r: 54, at: 0.35, dur: 1.1 });
          w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); for (const e of w.enemiesNear(x, y, 72)) w.skillHit(e, H(1.8), ctx); }); });
      };
    },
  },
  // 지워지는 이름들: 번지는 먹 → 빈칸 쪽지(약화) → 찢기는 쪽 → 줄 그어 지운 이름
  o_blankPage: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, ang = Math.atan2(p.aimY, p.aimX), Ln = w.rayLen(p.x, p.y, ang, 160), x2 = p.x + Math.cos(ang) * Ln, y2 = p.y + Math.sin(ang) * Ln, x1 = p.x, y1 = p.y, L = [];
        hitSeg(w, x1, y1, x2, y2, 12, (e) => L.push(e)); L.sort((a, b) => Math.hypot(a.x - x1, a.y - y1) - Math.hypot(b.x - x1, b.y - y1)); fire(w, def, ctx);
        L.forEach((e, i) => w.cpLater(0.62 + i * 0.15, () => { if (!AT(e)) return;
          if (st >= 2) { w.emit({ t: 'fin', s: 'aInkBurst', x: e.x, y: e.y, dur: 0.6 }); for (const o of w.enemiesNear(e.x, e.y, 30)) if (o !== e) w.skillHit(o, H(0.25), ctx); }
          if (st >= 3) { w.emit({ t: 'fin', s: 'oasBlank', id: e.id, x: e.x, y: e.y, dur: 3 }); weaken(e, 3, 1.35); } }));
        const tEnd = 0.62 + L.length * 0.15;
        if (st >= 4) w.cpLater(tEnd + 0.15, () => { w.emit({ t: 'fin', s: 'oasPageTear', x: x1, y: y1, x2, y2, dur: 1.1 }); w.cpLater(0.2, () => hitSeg(w, x1, y1, x2, y2, 12, (e) => w.skillHit(e, H(0.6), ctx))); });
        if (st >= 5 && L.length) w.cpLater(tEnd + 0.3, () => { const e = L.filter(AT).pop(); if (!e) return; w.emit({ t: 'fin', s: 'oasScratch', id: e.id, x: e.x, y: e.y, at: 0.35, dur: 1.1 });
          w.cpLater(0.35, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 4 }); w.skillHit(e, H(2.5), ctx); const g = w.groundPoint(e.x, e.y); w.emit({ t: 'fin', s: 'aPool', kind: 'ink', x: g.x, y: g.y, r: 30, seed: seed(w), dur: 3 }); ground(w, g.x, g.y, 30, 3, 0.5, (o) => w.skillHit(o, H(0.1), ctx)); }); });
      };
    },
  },
  // 빛 삼키고 토하기: 빛 구슬 → 어둠 장막(약화 · 둔화) → 타는 빛 자국 → 빛을 삼키는 아가리
  o_swallow: {
    cast(w, ctx, def, opt, st) {
      hook(w);
      ctx.handFire = () => {
        const p = w.player; let eaten = 0; ctx.oasHit = (e, op) => { if (op.mul === def.do[0]?.mul) eaten++; };
        if (st >= 3) { w.emit({ t: 'fin', s: 'oasDarkVeil', x: p.x, y: p.y, dur: 0.85 }); for (const e of w.enemiesNear(p.x, p.y, 90)) { weaken(e, 2, 1.2); e.st.slowZ = Math.max(e.st.slowZ || 0, 2); } }
        fire(w, def, ctx);
        w.cpLater(0.82, () => { const a = Math.atan2(p.aimY, p.aimX), L = w.rayLen(p.x, p.y, a, 160), x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L, x1 = p.x, y1 = p.y;
          if (st >= 2) { const n = Math.min(4, Math.max(1, eaten)); for (let i = 0; i < n; i++) w.cpLater(0.05 + i * 0.07, () => { const e = nearest(w, p.x, p.y, 160); const an = e ? Math.atan2(e.y - p.y, e.x - p.x) + (i - (n - 1) / 2) * 0.3 : a; shoot(w, p.x, p.y - 10, an, 300, 160, 'oasLightOrb', (t) => w.skillHit(t, H(0.3), ctx), { color: '#f0e0a0' }); }); }
          if (st >= 4) { w.emit({ t: 'fin', s: 'oasLightScorch', x: x1, y: y1 + 2, x2, y2: y2 + 2, dur: 2.2 }); let cd = 0.3; w.handLive({ dur: 2, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; hitSeg(w, x1, y1, x2, y2, 12, (e) => w.skillHit(e, H(0.15), ctx)); } }); }
          if (st >= 5) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; w.emit({ t: 'fin', s: 'oasMaw', x: mx, y: my, ang: a, len: L, at: 0.35, dur: 1 });
            w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 5 }); w.emit({ t: 'hitstop', v: 0.06 }); hitSeg(w, x1, y1, x2, y2, 22, (e) => w.skillHit(e, H(2), ctx)); }); }
        });
      };
    },
  },
  // 물 밑의 종: 솟는 물줄기 → 끌어 가라앉힌다 → 종이 떠올라 내리찍는다 → 물이 차오른다
  o_bellToll: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 130); fire(w, def, ctx);
        [0.3, 1.0, 1.7].forEach((t, i) => w.cpLater(t + 0.02, () => { const L = w.enemiesNear(c.x, c.y, 50 + i * 20);
          if (st >= 2) for (const e of L.slice(0, 4)) { w.emit({ t: 'fin', s: 'oasSpout', x: e.x, y: e.y, dur: 0.7 }); w.skillHit(e, H(0.2), ctx); }
          if (st >= 3) for (const e of L) { w.emit({ t: 'fin', s: 'oasSink', id: e.id, x: e.x, y: e.y, dur: 0.8 }); pullTo(e, c.x, c.y, 120, 2); e.st.slowZ = Math.max(e.st.slowZ || 0, 1); } }));
        if (st >= 4) { w.emit({ t: 'fin', s: 'oasBellSlam', x: c.x, y: c.y, t0: 1.9, at: 2.4, dur: 3 }); w.cpLater(2.4, () => { w.emit({ t: 'shake', v: 5 }); for (const e of w.enemiesNear(c.x, c.y, 44)) { w.skillHit(e, H(1.2), ctx); w.stunE(e, stunK(e, 0.8)); } }); }
        if (st >= 5) w.cpLater(2.5, () => { w.emit({ t: 'fin', s: 'oasFlood', x: c.x, y: c.y, r: 90, dur: 3.2 }); ground(w, c.x, c.y, 90, 3, 0.5, (e) => { w.skillHit(e, H(0.2), ctx); w.applyStatus(e, 'curse', 1); }, 0.3); });
      };
    },
  },
  // 튕겨 올리는 덫: 쇠 발판 → 공중에 박히는 침 → 내다꽂는 땅 → 떨어진 자리에 덫이 또
  o_launchTrap: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const z = newZone(w, () => fire(w, def, ctx)); if (!z) return;
        const launch = (x, y, r, mul, small) => { const L = w.enemiesNear(x, y, r);
          if (st >= 2) { w.emit({ t: 'fin', s: 'oasSpring', x, y, small, dur: 0.7 }); for (const e of L) { w.skillHit(e, H(small ? 0.1 : 0.2), ctx); w.applyStatus(e, 'bleed', 2); } }
          if (small) for (const e of L) { if (!AT(e)) continue; w.skillHit(e, H(mul), ctx); w.stunE(e, stunK(e, 0.6)); e.liftT = 0.6; w.cpLater(0.6, () => { if (AT(e)) for (const q of w.enemiesNear(e.x, e.y, 26)) w.skillHit(q, H(0.4), ctx); }); }
          return L; };
        const pop = once(() => { const x = z.x, y = z.y, L = launch(x, y, 34, 0, false);
          if (st >= 3) for (let k = 0; k < 3; k++) w.cpLater(0.25 + k * 0.25, () => { for (const e of L) if (AT(e)) { w.emit({ t: 'fin', s: 'oasDartUp', x: x + (k - 1) * 10, y, id: e.id, x2: e.x, y2: e.y - 20, ft: 0.12, dur: 0.2 }); w.cpLater(0.12, () => { if (AT(e)) w.skillHit(e, H(0.15), ctx); }); } });
          if (st >= 4) w.cpLater(1, () => { for (const e of L) if (AT(e)) { w.emit({ t: 'fin', s: 'oasLandCrack', x: e.x, y: e.y, seed: e.id % 9, dur: 1.2 }); for (const q of w.enemiesNear(e.x, e.y, 36)) { w.skillHit(q, H(0.6), ctx); w.stunE(q, stunK(q, 0.6)); } } w.emit({ t: 'shake', v: 3 }); });
          if (st >= 5) w.cpLater(1.05, () => { const a0 = seed(w); for (let i = 0; i < 2; i++) { const an = a0 + i * Math.PI, g = w.groundPoint(x + Math.cos(an) * 30, y + Math.sin(an) * 20);
            w.emit({ t: 'fin', s: 'oasMiniTrap', x: g.x, y: g.y, dur: 2.2 }); let age = 0;
            w.handLive({ dur: 2.2, tick: () => { age += 1 / 60; if (age > 0.3 && (w.enemiesNear(g.x, g.y, 16).length || age >= 2)) { launch(g.x, g.y, 30, 0.4, true); w.emit({ t: 'fin', s: 'oasSpring', x: g.x, y: g.y, small: true, dur: 0.7 }); return false; } } }); } });
        });
        w.handLive({ dur: 3.2, tick: () => { if (z.t <= 0) { pop(); return false; } } });
      };
    },
  },
  // 뒷걸음 산탄: 발밑 독 연기 → 갈고리 침(밀쳐 벽에 박는다) → 맞은 자리 독 터짐 → 굵은 독 탄환
  o_shotgun: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y;
        for (const pr of newProjs(w, () => fire(w, def, ctx))) { const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); const an = Math.atan2(q.vy, q.vx), ux = Math.cos(an), uy = Math.sin(an);
          if (st >= 3 && AT(e) && !e.def.boss) { if (w.solid(e.x + ux * (e.r + 12), e.y + uy * (e.r + 12))) { w.stunE(e, stunK(e, 0.8)); w.skillHit(e, H(0.3), ctx); w.emit({ t: 'fin', s: 'aSplat', x: e.x, y: e.y, ang: an, dur: 0.4 }); } else { const m = e.def.elite ? 0.4 : 1; e.kbx += ux * 90 * m; e.kby += uy * 90 * m; } }
          if (st >= 4) { w.emit({ t: 'fin', s: 'aPlague', x: e.x, y: e.y, r: 18, dur: 0.55 }); for (const o of w.enemiesNear(e.x, e.y, 22)) if (o !== e) { w.skillHit(o, H(0.25), ctx); w.applyStatus(o, 'poison', 1); } } }; }
        if (st >= 2) { const g = w.groundPoint(x0, y0); w.emit({ t: 'fin', s: 'aPool', kind: 'smoke', x: g.x, y: g.y, r: 28, seed: seed(w), dur: 2.5 }); ground(w, g.x, g.y, 28, 2.5, 0.5, (e) => { w.skillHit(e, H(0.1), ctx); w.applyStatus(e, 'poison', 1); }, 0.3); }
        if (st >= 5) w.cpLater(0.2, () => { const e = nearest(w, p.x, p.y, 220), an = e ? Math.atan2(e.y - p.y, e.x - p.x) : Math.atan2(p.aimY, p.aimX), mz = w.muzzle(an);
          const pr = shoot(w, mz.x, mz.y, an, 420, 200, 'bigNeedle', (t) => { w.skillHit(t, H(1.8), ctx); w.applyStatus(t, 'poison', 3); }, { pierce: 99, color: '#9ad040' }); w.emit({ t: 'shake', v: 3 });
          pr.onEnd = (q) => { w.emit({ t: 'fin', s: 'aPlague', x: q.x, y: q.y, r: 30, dur: 0.7 }); for (let i = 0; i < 8; i++) shoot(w, q.x, q.y, i * TAU / 8, 300, 80, 'pinDart', (t) => { w.skillHit(t, H(0.3), ctx); w.applyStatus(t, 'poison', 1); }); }; });
      };
    },
  },
  // 그림자 건너기: 그림자 가시 → 그림자 줄로 끌어온다 → 건넌 자리마다 그림자 웅덩이 → 그림자에서 솟는 큰 칼
  o_shadowRelay: {
    cast(w, ctx, def, opt, st) {
      hook(w);
      ctx.handFire = () => {
        const L = [], m1 = def.do[0]?.mul;
        ctx.oasHit = (e, op) => { if (op.mul !== m1 || L.includes(e)) return; L.push(e);
          if (st >= 2) { w.emit({ t: 'fin', s: 'aInkSpike', id: e.id, x: e.x, y: e.y, dur: 0.9 }); w.skillHit(e, H(0.25), ctx); }
          if (st >= 4) { const g = w.groundPoint(e.x, e.y); w.emit({ t: 'fin', s: 'aShadePool', x: g.x, y: g.y + 2, r: 20, dur: 2.2 }); ground(w, g.x, g.y, 20, 2, 0.5, (o) => w.skillHit(o, H(0.1), ctx), 0.4); } };
        fire(w, def, ctx); const p = w.player;
        if (st >= 3) w.cpLater(0.82, () => { for (const e of L) if (AT(e)) { w.emit({ t: 'fin', s: 'aTendril', x: p.x, y: p.y, id: e.id, x2: e.x, y2: e.y, dur: 0.7 }); w.cpLater(0.15, () => { if (!AT(e)) return; pullTo(e, p.x, p.y, 200, 4); w.skillHit(e, H(0.3), ctx); }); } });
        if (st >= 5) w.cpLater(1.1, () => { for (const e of L) if (AT(e)) { const side = e.x >= p.x ? 1 : -1; w.emit({ t: 'fin', s: 'aHugeCut', id: e.id, x: e.x, y: e.y, side, at: 0.25, dur: 0.9 });
          w.cpLater(0.25, () => { if (!AT(e)) return; w.emit({ t: 'shake', v: 3 }); w.skillHit(e, H(1.6), ctx); w.applyStatus(e, 'bleed', 2); }); } });
      };
    },
  },
  // 멀수록 굵은 화살: 덩굴 촉(묶음) → 멀리 가면 꿰뚫는다 → 맞은 자리 가시꽃 → 쓰러지는 가시 나무
  o_growArrow: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        for (const pr of newProjs(w, () => fire(w, def, ctx))) { pr.hand = 'oasGrow'; pr.hst = st; const h0 = pr.skillHit, f0 = pr.onFly;
          if (st >= 3) pr.onFly = (q) => { f0?.(q); if (!q.oasP && Math.hypot(q.x - q.ox, q.y - q.oy) > 120) { q.oasP = 1; q.pierce = Math.max(q.pierce || 0, 3); } };
          let first = true;
          pr.skillHit = (e, q) => { h0(e, q); const d = Math.hypot(e.x - q.ox, e.y - q.oy), k = Math.min(1, d / 240), an = Math.atan2(q.vy, q.vx);
            if (st >= 2 && AT(e)) { const T = 0.3 + 0.9 * k; w.emit({ t: 'fin', s: 'oasVineRoot', id: e.id, x: e.x, y: e.y, dur: T + 0.3 }); e.rooted = Math.max(e.rooted || 0, T); w.skillHit(e, H(0.2), ctx); }
            if (!first) return; first = false;
            if (st >= 4) { const g = w.groundPoint(e.x, e.y); w.emit({ t: 'fin', s: 'aBloom', x: g.x, y: g.y, ang: an, at: 0.5, big: k > 0.5, dur: 1.3 }); w.cpLater(0.5, () => { for (const o of w.enemiesNear(g.x, g.y, 30)) { w.skillHit(o, H(0.6 * (0.5 + k)), ctx); w.applyStatus(o, 'poison', 2); } }); }
            if (st >= 5) { const Ln = 34 + 60 * k, x1 = e.x - Math.cos(an) * Ln * 0.3, y1 = e.y - Math.sin(an) * Ln * 0.3, x2 = e.x + Math.cos(an) * Ln * 0.7, y2 = e.y + Math.sin(an) * Ln * 0.7;
              w.emit({ t: 'fin', s: 'oasTrunk', x: x1, y: y1, x2, y2, at: 0.4, dur: 1.5 });
              w.cpLater(0.4, () => { w.emit({ t: 'shake', v: 4 }); hitSeg(w, x1, y1, x2, y2, 14, (o) => { w.skillHit(o, H(1.4 + 1.2 * k), ctx); w.applyStatus(o, 'poison', 2); }); }); } }; }
      };
    },
  },
};

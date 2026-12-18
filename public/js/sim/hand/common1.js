// 누구나 쓰는 스킬 핵 단계 1 (common.js 의 1~15번째 · 손으로 · 2026-12-17 사용자: 스킬마다 그 스킬답게)
// 형식은 sim/handstage.js 의 HAND_RUN — cast(w, ctx, def, opt, st) · proj(w, pr, op, ctx, st) · 그림은 render/hand/common1fx.js (이름은 모두 cA…)
// 재료: 쇠사슬 · 갈고리 · 닻 · 깃털 · 까마귀 · 도끼날 · 쇠줄 · 칼 · 쇳덩이 · 흙 · 금 · 화살 · 쇠뇌살 · 활 · 종 · 들소 (빛기둥 · 맨 고리 · 회오리 없음)
import { TAU, AT, hitSeg, nearest, stunK } from '../handstage.js';

const H = (mul) => ({ mul });
const seed = (w) => (w.t * 7.3) % 9;
const pullTo = (e, x, y, cap = 300, k = 6) => { if (!AT(e) || e.def.boss) return; const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, m = e.def.elite ? 0.5 : 1; e.kbx += dx / l * Math.min(cap, l * k) * m; e.kby += dy / l * Math.min(cap, l * k) * m; };
const fire = (w, def, ctx) => { for (const op of def.do) w.runOp(op, ctx); };
const aimA = (w) => Math.atan2(w.player.aimY, w.player.aimX);
let OID = 1;
const oid = () => OID++;

function shoot(w, x, y, ang, sp, range, skind, hit, o = {}) {
  const pr = { owner: 'p', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: range / sp, maxLife: range / sp, dmg: 0, type: 'phys', pierce: o.pierce || 0, hit: new Set(), splash: 0,
    color: o.color || '#d8dce8', kind: 'skill', skind, big: !!o.big, rot: ang, fast: 1, straight: true, skillHit: hit, ...(o.extra || {}) };
  w.projs.push(pr); return pr;
}
// 한 줄 위의 적 (각자 한 번)
const lineHit = (w, x1, y1, x2, y2, wd, fn) => { const s = new Set(); hitSeg(w, x1, y1, x2, y2, wd, (e) => { if (!s.has(e)) { s.add(e); fn(e); } }); };
// 둘레 피해 (나를 빼고 싶으면 skip)
const ring = (w, x, y, r, mul, ctx, o = {}) => { for (const e of w.enemiesNear(x, y, r)) { if (o.skip === e) continue; w.skillHit(e, H(mul), ctx); if (o.stun) w.stunE(e, stunK(e, o.stun)); if (o.bleed) w.applyStatus(e, 'bleed', o.bleed); } };
// 날아가 갈아 대고 돌아오는 것 (톱날 · 쇳덩이): 바깥 D 까지 0.35초 · 머문다 · 돌아온다
function outAndBack(w, an, D, T, hold, every, fn, id) {
  const p = w.player, o = { x: p.x, y: p.y - 4 }, hb = w.hobj ||= {}; let tk = 0;
  let i = Math.ceil(D / 12); while (i > 0 && w.wallAt(p.x + Math.cos(an) * i * 12, p.y + Math.sin(an) * i * 12)) i--; const L = Math.max(30, i * 12);
  w.handLive({ dur: T, tick: (h) => { const a = h.age; let x, y;
    if (a < 0.35) { const k = 1 - (1 - a / 0.35) ** 2; x = o.x + Math.cos(an) * L * k; y = o.y + Math.sin(an) * L * k; }
    else if (a < 0.35 + hold) { x = o.x + Math.cos(an) * L; y = o.y + Math.sin(an) * L; }
    else { const k = Math.min(1, (a - 0.35 - hold) / (T - 0.35 - hold)), sx = o.x + Math.cos(an) * L, sy = o.y + Math.sin(an) * L; x = sx + (p.x - sx) * k * k; y = sy + (p.y - 4 - sy) * k * k; }
    hb[id] = { x, y }; if ((tk -= 1 / 60) > 0) return; tk = every; fn(x, y); } });
}

export const HAND_COMMON1 = {
  // 쇠사슬 낚기: 갈고리 가시가 문다 → 사슬이 몸을 감아 묶는다 → 끌려온 길을 사슬이 휩쓴다 → 끌어온 자리에 닻이 내리꽂혀 둘레를 사슬로 끌어모은다
  chainHook: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'cAHook'; let done = false;
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { const x0 = e.x, y0 = e.y; h0(e, q); if (done) return; done = true;
        w.emit({ t: 'fin', s: 'cAHookBite', id: e.id, x: e.x, y: e.y, ang: Math.atan2(q.vy, q.vx), dur: 0.6 }); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 2);
        if (st >= 3) w.cpLater(0.25, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'cACoil', id: e.id, x: e.x, y: e.y, dur: 1.3 }); e.rooted = Math.max(e.rooted || 0, 1.2); w.skillHit(e, H(0.4), ctx); });
        if (st >= 4) { const p = w.player; w.emit({ t: 'fin', s: 'cALash', x: x0, y: y0, x2: p.x, y2: p.y, dur: 0.55 });
          w.cpLater(0.12, () => lineHit(w, x0, y0, p.x, p.y, 14, (o) => { if (o === e) return; w.skillHit(o, H(0.5), ctx); pullTo(o, p.x, p.y, 120, 2); })); }
        if (st >= 5) w.cpLater(0.45, () => { const x = AT(e) ? e.x : x0, y = AT(e) ? e.y : y0, g = w.groundPoint(x, y);
          w.emit({ t: 'fin', s: 'cAAnchor', x: g.x, y: g.y, ids: w.enemiesNear(g.x, g.y, 110).map((o) => o.id), at: 0.4, dur: 1.8 });
          w.cpLater(0.4, () => { w.emit({ t: 'shake', v: 5 }); ring(w, g.x, g.y, 46, 2.2, ctx, { stun: 1 });
            for (const o of w.enemiesNear(g.x, g.y, 110)) { pullTo(o, g.x, g.y, 260, 5); if (Math.hypot(o.x - g.x, o.y - g.y) > 46) w.skillHit(o, H(0.4), ctx); } }); });
      };
    },
  },
  // 그림자 회피: 떠난 자리에 검은 깃털이 흩날려 벤다 → 그림자가 남아 적을 끈다 → 깃털이 나를 따라 날아온다 → 그림자가 까마귀 떼로 흩어져 적을 쫀다
  shadowEvade: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y; fire(w, def, ctx);
        w.emit({ t: 'fin', s: 'cAFeathers', x: x0, y: y0, r: 56, seed: seed(w), dur: 1.1 }); ring(w, x0, y0, 56, 0.4, ctx);
        if (st >= 3) { const face = p.aimX >= 0 ? -1 : 1, T = 2; w.emit({ t: 'fin', s: 'cAShade', x: x0, y: y0, face, dur: T });
          w.handLive({ dur: T, tick: () => { for (const e of w.enemiesNear(x0, y0, 120)) { if (e.def.ai === 'dummy' || e.def.boss) continue; e.lureT = 0.2; e.lureX = x0; e.lureY = y0; e.windT = 0; } } });
          if (st < 5) w.cpLater(T, () => { w.emit({ t: 'fin', s: 'cAFeathers', x: x0, y: y0, r: 46, seed: seed(w) + 3, dur: 0.9 }); ring(w, x0, y0, 46, 0.5, ctx); }); }
        if (st >= 4) w.cpLater(0.25, () => { const x1 = p.x, y1 = p.y; w.emit({ t: 'fin', s: 'cAFeatherFly', x: x0, y: y0, x2: x1, y2: y1, dur: 0.5 }); w.cpLater(0.15, () => lineHit(w, x0, y0, x1, y1, 14, (e) => w.skillHit(e, H(0.6), ctx))); });
        if (st >= 5) w.cpLater(0.9, () => { const L = w.enemiesNear(x0, y0, 200).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0)).slice(0, 4);
          w.emit({ t: 'fin', s: 'cAShadeBurst', x: x0, y: y0, dur: 0.6 }); ring(w, x0, y0, 46, 0.5, ctx);
          for (let i = 0; i < 8; i++) { const e = L[i % Math.max(1, L.length)]; if (!e) break; const d = Math.hypot(e.x - x0, e.y - y0), ft = 0.25 + d / 300 + i * 0.04;
            w.emit({ t: 'fin', s: 'cACrow', x: x0, y: y0 - 10, id: e.id, x2: e.x, y2: e.y, ft, side: i % 2 ? 1 : -1, dur: ft + 0.45 });
            w.cpLater(ft, () => { if (AT(e)) { w.skillHit(e, H(0.45), ctx); w.applyStatus(e, 'bleed', 1); } }); } });
      };
    },
  },
  // 돌아오는 쌍날: 갈 때 · 올 때 두 번 맞은 적에 X 자국 → 두 날 사이에 쇠줄 → 돌아온 날을 받아 한 바퀴 → 두 날이 맞물린 쌍날 톱이 나가 갈아 대고 돌아온다
  wThrowTwin: {
    cast(w, ctx, def, opt, st) {
      if (st < 5) return;
      ctx.handFire = () => { fire(w, def, ctx); const id = oid(), an = aimA(w);
        w.emit({ t: 'fin', s: 'cASaw', oid: id, dur: 2.0 });
        outAndBack(w, an, 150, 2.0, 1.0, 0.15, (x, y) => { for (const e of w.enemiesNear(x, y + 4, 26)) { w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); w.emit({ t: 'fin', s: 'cASawSpark', x: e.x, y: e.y, dur: 0.3 }); } }, id); };
    },
    proj(w, pr, op, ctx, st) {
      const T = ctx.cATwin ||= { L: [], hit: new Map(), ended: 0 }; T.L.push(pr);
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); const n = (T.hit.get(e) || 0) + 1; T.hit.set(e, n);
        if (n === 2) { w.emit({ t: 'fin', s: 'cAXNotch', id: e.id, x: e.x, y: e.y, dur: 0.6 }); w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); } };
      if (st >= 3 && T.L.length === 2) { const [a, b] = T.L, id = oid(), hb = w.hobj ||= {}; let tk = 0; const seen = new Map();
        w.emit({ t: 'fin', s: 'cAWire', oid: id, dur: 2 });
        w.handLive({ dur: 2, tick: () => { if (!w.projs.includes(a) || !w.projs.includes(b)) { delete hb[id]; return false; } hb[id] = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
          if ((tk -= 1 / 60) > 0) return; tk = 0.1; hitSeg(w, a.x, a.y, b.x, b.y, 5, (e) => { const k = seen.get(e) || 0; if (k >= 3) return; seen.set(e, k + 1); w.skillHit(e, H(0.15), ctx); }); } }); }
      if (st >= 4) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); if (++T.ended !== 2) return; const p = w.player;
        w.emit({ t: 'fin', s: 'cACatchSpin', x: p.x, y: p.y, dur: 0.5 }); ring(w, p.x, p.y, 56, 0.6, ctx); }; }
    },
  },
  // 발목 꿰기: 칼이 다리에 박힌다 → 뽑혀 길을 베며 손으로 돌아온다 → 곁의 적 둘에게도 칼이 꽂힌다 → 하늘에서 칼 여섯이 떨어져 우리가 되고 한꺼번에 찌른다
  wThrowPin: {
    proj(w, pr, op, ctx, st) {
      if (pr.cAKid) return; let done = false;
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); if (done) return; done = true; const an = Math.atan2(q.vy, q.vx);
        w.emit({ t: 'fin', s: 'cAStuck', id: e.id, x: e.x, y: e.y, ang: an, dur: st >= 3 ? 1.25 : 1.6 }); w.applyStatus(e, 'bleed', 2); w.skillHit(e, H(0.2), ctx);
        if (st >= 3) w.cpLater(1.2, () => { if (!AT(e)) return; const p = w.player; w.skillHit(e, H(0.4), ctx); w.applyStatus(e, 'bleed', 1); w.emit({ t: 'fin', s: 'cARip', x: e.x, y: e.y, dur: 0.4 });
          const d = Math.hypot(p.x - e.x, p.y - e.y); if (d > 20) shoot(w, e.x, e.y - 6, Math.atan2(p.y - 4 - e.y, p.x - e.x), 420, d, 'knife', (t) => { if (t !== e) w.skillHit(t, H(0.4), ctx); }, { pierce: 99, extra: { cAKid: true, ghostWall: true, hit: new Set([e.id]) } }); });
        if (st >= 4) { const p = w.player, used = new Set([e]); for (let k = 0; k < 2; k++) { const o = nearest(w, e.x, e.y, 150, used); if (!o) break; used.add(o);
          w.cpLater(0.1 + k * 0.08, () => { if (!AT(o)) return; shoot(w, p.x, p.y - 6, Math.atan2(o.y - p.y, o.x - p.x), 520, Math.hypot(o.x - p.x, o.y - p.y) + 30, 'knife', (t) => { w.skillHit(t, H(0.5), ctx); t.rooted = Math.max(t.rooted || 0, 0.8); w.emit({ t: 'fin', s: 'cAStuck', id: t.id, x: t.x, y: t.y, ang: Math.atan2(t.y - p.y, t.x - p.x), dur: 1.0 }); }, { extra: { cAKid: true } }); }); } }
        if (st >= 5) w.cpLater(0.3, () => { if (!AT(e)) return; const x = e.x, y = e.y; w.emit({ t: 'fin', s: 'cACage', x, y, at: 0.6, dur: 1.4 });
          w.handLive({ dur: 0.6, tick: () => { if (AT(e) && !e.def.boss) { e.x += (x - e.x) * 0.3; e.y += (y - e.y) * 0.3; } } });
          w.cpLater(0.6, () => { w.emit({ t: 'shake', v: 4 }); w.emit({ t: 'hitstop', v: 0.07 }); if (AT(e)) { w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 1.2)); w.applyStatus(e, 'bleed', 3); } ring(w, x, y, 40, 0.8, ctx, { skip: e }); }); });
      };
    },
  },
  // 흩뿌리는 칼날: 칼이 떨어진 자리에 박혀 남는다 → 셋 넘게 박힌 적에게서 칼이 터져 나온다 → 박힌 칼이 손으로 돌아온다 → 돌아오기 전에 박힌 칼끼리 쇠줄로 이어져 조인다
  wThrowFan: {
    proj(w, pr, op, ctx, st) {
      if (pr.cAKid) return; const F = ctx.cAFan ||= { pts: [], hit: new Map(), set: false };
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); const n = (F.hit.get(e) || 0) + 1; F.hit.set(e, n);
        if (st >= 3 && n === 3) w.cpLater(0.3, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'cAKnifeBurst', x: e.x, y: e.y, dur: 0.6 }); w.skillHit(e, H(0.6), ctx); ring(w, e.x, e.y, 30, 0.3, ctx, { skip: e }); }); };
      const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const g = w.groundPoint(q.x, q.y + 4), an = Math.atan2(q.vy, q.vx); F.pts.push(g);
        w.emit({ t: 'fin', s: 'cAGroundKnife', x: g.x, y: g.y, ang: an, dur: st >= 4 ? 2.05 : 3 });
        let cd = 0.2; w.handLive({ dur: st >= 4 ? 2 : 3, tick: () => { if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(g.x, g.y, 14)) { w.skillHit(e, H(st >= 4 ? 0.25 : 0.15), ctx); w.applyStatus(e, 'bleed', 1); } } });
        if (st >= 4 && !F.set) { F.set = true;
          if (st >= 5) w.cpLater(1.5, () => { const P = F.pts.slice(); if (P.length < 2) return; const cx = P.reduce((s, a) => s + a.x, 0) / P.length, cy = P.reduce((s, a) => s + a.y, 0) / P.length;
            P.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)); w.emit({ t: 'fin', s: 'cAKnifeWeb', pts: P.map((a) => [a.x, a.y]), at: 0.3, dur: 0.7 });
            w.cpLater(0.3, () => { const s = new Set(); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; hitSeg(w, a.x, a.y, b.x, b.y, 9, (e) => { if (!s.has(e)) { s.add(e); w.skillHit(e, H(1.6), ctx); w.applyStatus(e, 'bleed', 2); } }); }
              for (const e of w.enemiesNear(cx, cy, 30)) if (!s.has(e)) { s.add(e); w.skillHit(e, H(1.6), ctx); } w.emit({ t: 'shake', v: 3 }); }); });
          w.cpLater(2, () => { const p = w.player; for (const a of F.pts) { ring(w, a.x, a.y, 14, 0.5, ctx); const d = Math.hypot(p.x - a.x, p.y - a.y); if (d < 16) continue;
            shoot(w, a.x, a.y - 4, Math.atan2(p.y - 4 - a.y, p.x - a.x), 420, d, 'knife', (t) => w.skillHit(t, H(0.85), ctx), { pierce: 99, extra: { cAKid: true, ghostWall: true } }); } }); } };
    },
  },
  // 사슬 끌기: 끌어온 쇳덩이를 한 바퀴 휘두른다 → 끌려온 적을 땅에 내동댕이친다 → 끌려오며 길의 적을 쓰러뜨린다 → 사슬로 적을 붙잡아 빙빙 돌려 던진다
  wFlailPull: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'cAFlail'; let done = false;
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { const x0 = e.x, y0 = e.y; h0(e, q); if (done) return; done = true;
        w.cpLater(0.2, () => { const p = w.player; w.emit({ t: 'fin', s: 'cABallSwing', x: p.x, y: p.y, a0: Math.atan2(q.vy, q.vx) + Math.PI, dur: 0.45 }); ring(w, p.x, p.y, 56, 0.4, ctx); });
        if (st >= 3) w.cpLater(0.32, () => { if (!AT(e)) return; w.emit({ t: 'fin', s: 'cASlamDown', id: e.id, x: e.x, y: e.y, dur: 0.8 }); w.emit({ t: 'shake', v: 3 }); w.skillHit(e, H(0.6), ctx); w.stunE(e, stunK(e, 0.7)); });
        if (st >= 4) { const hitO = new Set([e]); w.handLive({ dur: 0.35, tick: () => { const x = AT(e) ? e.x : x0, y = AT(e) ? e.y : y0;
          for (const o of w.enemies) if (AT(o) && !hitO.has(o) && Math.hypot(o.x - x, o.y - y) < o.r + e.r + 8) { hitO.add(o); w.skillHit(o, H(0.5), ctx); w.emit({ t: 'fin', s: 'cABowl', x: o.x, y: o.y, ang: Math.atan2(o.y - y, o.x - x), dur: 0.45 }); if (!o.def.boss) { const a = Math.atan2(o.y - y, o.x - x); o.kbx += Math.cos(a) * 200; o.kby += Math.sin(a) * 200; } } } });
          w.cpLater(0.05, () => { const p = w.player; lineHit(w, x0, y0, p.x, p.y, 12, (o) => { if (!hitO.has(o)) { hitO.add(o); w.skillHit(o, H(0.5), ctx); w.emit({ t: 'fin', s: 'cABowl', x: o.x, y: o.y, ang: Math.atan2(o.y - y0, o.x - x0) + 1.2, dur: 0.45 }); } }); }); }
        if (st >= 5) w.cpLater(0.55, () => { if (!AT(e)) return; const p = w.player, a0 = Math.atan2(e.y - p.y, e.x - p.x), T = 0.7, Rr = 34, an = aimA(w), boss = e.def.boss;
          w.emit({ t: 'fin', s: 'cAHurl', id: e.id, a0, T, Rr, an, dur: T + 0.1 }); const hitO = new Set([e]);
          w.handLive({ dur: T, tick: (h) => { const k = h.age / T, a = a0 + k * k * TAU * 1.6; if (!AT(e)) return false; if (!boss) { e.x = p.x + Math.cos(a) * Rr; e.y = p.y + Math.sin(a) * Rr * 0.7; e.kbx = 0; e.kby = 0; }
            for (const o of w.enemiesNear(p.x + Math.cos(a) * Rr, p.y + Math.sin(a) * Rr * 0.7, 16)) if (!hitO.has(o)) { hitO.add(o); w.skillHit(o, H(0.4), ctx); } } });
          w.cpLater(T, () => { if (!AT(e)) return; let L = 110; while (L > 10 && w.solid(p.x + Math.cos(an) * L, p.y + Math.sin(an) * L)) L -= 10; const g = w.groundPoint(p.x + Math.cos(an) * L, p.y + Math.sin(an) * L);
            w.emit({ t: 'fin', s: 'cAHurlFly', id: e.id, x: p.x + Math.cos(an) * Rr, y: p.y, x2: g.x, y2: g.y, ft: 0.3, dur: 1.0 });
            w.handLive({ dur: 0.3, tick: (h) => { if (!AT(e) || boss) return; const k = h.age / 0.3; e.x = p.x + (g.x - p.x) * k; e.y = p.y + (g.y - p.y) * k; } });
            w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 5 }); if (AT(e)) { w.skillHit(e, H(2.4), ctx); w.stunE(e, stunK(e, 1)); } ring(w, g.x, g.y, 40, 1.0, ctx, { skip: e }); }); }); });
      };
    },
  },
  // 파쇄 원심: 맞은 갑옷이 쪼개져 튄다 → 쇳덩이가 땅을 긁어 고랑을 내며 둘레를 끌어들인다 → 손을 놓아 쇳덩이가 굴러간다 → 고랑이 한꺼번에 들고일어난다
  wFlailWreck: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, T = def.do[0].dur * (ctx.durK || 1); fire(w, def, ctx); let tk = 0.15;
        if (st >= 3) w.emit({ t: 'fin', s: 'cATrench', x: p.x, y: p.y, r: 58, seed: seed(w), burst: st >= 5 ? T + 0.05 : 0, dur: T + (st >= 5 ? 1.0 : 1.6) });
        w.handLive({ dur: T, tick: () => {
          if (st >= 3) for (const e of w.enemiesNear(p.x, p.y, 115)) if (Math.hypot(e.x - p.x, e.y - p.y) > 50) { pullTo(e, p.x, p.y, 60, 1); e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); }
          if ((tk -= 1 / 60) > 0) return; tk = 0.3;
          for (const e of w.enemiesNear(p.x, p.y, 60)) { w.emit({ t: 'fin', s: 'cAShards', id: e.id, x: e.x, y: e.y, ang: Math.atan2(e.y - p.y, e.x - p.x), dur: 0.5 }); for (const o of w.enemiesNear(e.x, e.y, 32)) if (o !== e) w.skillHit(o, H(0.2), ctx); w.skillHit(e, H(0.1), ctx); }
          if (st >= 3) for (const e of w.enemiesNear(p.x, p.y, 115)) if (Math.hypot(e.x - p.x, e.y - p.y) > 50) w.skillHit(e, H(0.1), ctx); } });
        if (st >= 4) w.cpLater(T + 0.05, () => { const an = aimA(w), id = oid();
          const pr = shoot(w, p.x, p.y - 4, an, 300, 170, 'rock', (e) => { w.skillHit(e, H(1.2), ctx); w.emit({ t: 'shake', v: 2 }); }, { pierce: 99, extra: { hand: 'cABall' } }); pr.oid = id;
          let lx = p.x, ly = p.y; const f0 = pr.onFly; pr.onFly = (q) => { f0?.(q); if (Math.hypot(q.x - lx, q.y - ly) < 14) return; w.emit({ t: 'fin', s: 'cARollMark', x: lx, y: ly + 3, x2: q.x, y2: q.y + 3, dur: 1.4 }); lx = q.x; ly = q.y; }; });
        if (st >= 5) w.cpLater(T + 0.05, () => { const x = p.x, y = p.y; w.emit({ t: 'shake', v: 6 }); ring(w, x, y, 78, 2.0, ctx, { stun: 0.8 }); });
      };
    },
  },
  // 쇳덩이 떨구기: 떨어진 자리가 움푹 꺼져 남는다 → 쇳덩이가 튀어 곁의 적을 한 번 더 → 사슬로 끌어 당겨 땅을 긁으며 돌아온다 → 머리 위로 돌려 하늘 높이 던진 쇳덩이가 운석처럼 떨어진다
  wFlailDrop: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, c = w.handAim(ctx, 200), op = def.do[0]; w.runOp(op, { ...ctx, auto: true, point: c, target: null });
        const t0 = op.delay || 0.4;
        w.cpLater(t0, () => { w.emit({ t: 'fin', s: 'cADent', x: c.x, y: c.y, r: 30, seed: seed(w), dur: 3.2 }); let cd = 0.2;
          w.handLive({ dur: 3, tick: () => { for (const e of w.enemiesNear(c.x, c.y, 34)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(c.x, c.y, 34)) w.skillHit(e, H(0.15), ctx); } }); });
        let bx = c.x, by = c.y;
        if (st >= 3) w.cpLater(t0 + 0.2, () => { const near = w.enemiesNear(c.x, c.y, 46), o = nearest(w, c.x, c.y, 140, new Set(near.length > 1 ? [] : near)) || near[0]; if (!o) return; const g = w.groundPoint(o.x, o.y);
          w.emit({ t: 'fin', s: 'cABounce', x: c.x, y: c.y, x2: g.x, y2: g.y, ft: 0.3, dur: 0.75 }); bx = g.x; by = g.y;
          w.cpLater(0.3, () => { ring(w, g.x, g.y, 28, 0.7, ctx, { stun: 0.4 }); w.emit({ t: 'shake', v: 2 }); }); });
        if (st >= 4) w.cpLater(t0 + 0.75, () => { const x1 = bx, y1 = by; w.emit({ t: 'fin', s: 'cAYank', x: x1, y: y1, dur: 0.6 });
          w.cpLater(0.1, () => lineHit(w, x1, y1, p.x, p.y, 14, (e) => { w.skillHit(e, H(0.6), ctx); pullTo(e, p.x, p.y, 160, 2); })); });
        if (st >= 5) w.cpLater(t0 + 1.45, () => { const g = w.groundPoint(c.x, c.y); w.emit({ t: 'fin', s: 'cAMeteorBall', x: g.x, y: g.y, at: 0.7, dur: 1.9 });
          w.cpLater(0.7, () => { w.emit({ t: 'shake', v: 7 }); w.emit({ t: 'hitstop', v: 0.06 }); ring(w, g.x, g.y, 62, 2.6, ctx, { stun: 1.2 }); }); });
      };
    },
  },
  // 세 갈래 쏘기: 두 발 넘게 맞은 적에게 깃이 터진다 → 가운데 화살이 셋으로 갈라진다 → 양쪽 화살이 시위 실로 이어져 사이를 벤다 → 화살 셋이 하늘에서 큰 화살로 되떨어진다
  wBowTriple: {
    cast(w, ctx, def, opt, st) {
      if (st < 5) return;
      ctx.handFire = () => { fire(w, def, ctx); const p = w.player, an = aimA(w);
        const L = w.enemies.filter((e) => AT(e) && Math.hypot(e.x - p.x, e.y - p.y) < 260).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3);
        for (let i = 0; i < 3; i++) { const e = L[i % Math.max(1, L.length)]; const tx = e ? e.x : p.x + Math.cos(an + (i - 1) * 0.3) * 120, ty = e ? e.y : p.y + Math.sin(an + (i - 1) * 0.3) * 120, g = w.groundPoint(tx, ty);
          w.cpLater(0.45 + i * 0.12, () => { w.emit({ t: 'fin', s: 'cASkyArrow', x: g.x, y: g.y, at: 0.35, dur: 1.3 });
            w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 3 }); ring(w, g.x, g.y, 26, 1.5, ctx, { stun: 0.5 }); }); }); } };
    },
    proj(w, pr, op, ctx, st) {
      if (pr.cAKid) return; const T = ctx.cATri ||= { L: [], hit: new Map() }, idx = T.L.length; T.L.push(pr);
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); const n = (T.hit.get(e) || 0) + 1; T.hit.set(e, n);
        if (n === 2) { w.emit({ t: 'fin', s: 'cAFletch', id: e.id, x: e.x, y: e.y, dur: 0.6 }); w.skillHit(e, H(0.5), ctx); } };
      if (st >= 3 && idx === 1) { const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const an = Math.atan2(q.vy, q.vx); w.emit({ t: 'fin', s: 'cASplitPuff', x: q.x, y: q.y, ang: an, dur: 0.35 });
        for (const s of [-0.35, 0, 0.35]) shoot(w, q.x, q.y, an + s, 420, 100, 'arrow', (t) => w.skillHit(t, H(0.35), ctx), { extra: { cAKid: true, hit: new Set(pr.hit) } }); }; }
      if (st >= 4 && idx === 2) { const a = T.L[0], b = pr, id = oid(), hb = w.hobj ||= {}; let tk = 0; const seen = new Map();
        w.emit({ t: 'fin', s: 'cAString', oid: id, dur: 1.2 });
        w.handLive({ dur: 1.2, tick: () => { if (!w.projs.includes(a) || !w.projs.includes(b)) { delete hb[id]; return false; } hb[id] = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
          if ((tk -= 1 / 60) > 0) return; tk = 0.08; hitSeg(w, a.x, a.y, b.x, b.y, 5, (e) => { const k = seen.get(e) || 0; if (k >= 2) return; seen.set(e, k + 1); w.skillHit(e, H(0.3), ctx); w.applyStatus(e, 'bleed', 1); }); } }); }
    },
  },
  // 꿰뚫는 장전: 지나간 자리에 바람 칼자국 → 꿰인 적을 화살이 끌고 간다 → 박힌 화살에 꿴 실이 적을 끌어당긴다 → 뒤따라 거대한 쇠뇌살이 같은 길을 뚫고 벽에 못박는다
  wBowPierce: {
    proj(w, pr, op, ctx, st) {
      pr.hand = 'cAHeavy'; pr.hst = st; const x1 = pr.x, y1 = pr.y, an = Math.atan2(pr.vy, pr.vx), got = [];
      const h0 = pr.skillHit; pr.skillHit = (e, q) => { h0(e, q); got.push(e);
        if (st >= 3) { w.emit({ t: 'fin', s: 'cASkewer', id: e.id, x: e.x, y: e.y, ang: an, dur: 0.5 }); if (!e.def.boss) { const m = e.def.elite ? 0.5 : 1; e.kbx += Math.cos(an) * 220 * m; e.kby += Math.sin(an) * 220 * m; } w.stunE(e, stunK(e, 0.5)); w.skillHit(e, H(0.2), ctx); } };
      const e0 = pr.onEnd; pr.onEnd = (q) => { e0?.(q); const x2 = q.x, y2 = q.y;
        w.emit({ t: 'fin', s: 'cAWake', x: x1, y: y1, x2, y2, at: 0.25, dur: 0.7 }); w.cpLater(0.25, () => lineHit(w, x1, y1, x2, y2, 12, (e) => w.skillHit(e, H(0.3), ctx)));
        if (st >= 4) { const g = { x: x2, y: y2 }; w.emit({ t: 'fin', s: 'cAPlanted', x: g.x, y: g.y, ang: an, ids: got.filter(AT).map((e) => e.id), at: 0.8, dur: 1.3 });
          w.cpLater(0.8, () => { for (const e of got) if (AT(e)) { w.skillHit(e, H(0.6), ctx); pullTo(e, g.x, g.y, 200, 3); } }); }
        if (st >= 5) w.cpLater(0.45, () => { w.emit({ t: 'fin', s: 'cABallista', x: x1, y: y1, x2, y2, ft: 0.18, dur: 1.4 });
          w.cpLater(0.18, () => { w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.06 }); lineHit(w, x1, y1, x2, y2, 16, (e) => { w.skillHit(e, H(2.5), ctx); w.stunE(e, stunK(e, 1.5)); }); }); }); };
    },
  },
  // 표적 화살비: 쏟아진 화살이 땅에 꽂혀 남는다 → 빛 화살이 센 적을 골라 꽂힌다 → 끝에 큰 금빛 화살 → 하늘에 큰 활이 떠 시위를 당겨 빛 화살을 줄지어 내리꽂는다
  wBowRain: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const c = w.handAim(ctx, 220), c2 = { ...ctx, auto: true, point: c, target: null }, R = 50, T = def.do[0].dur * (ctx.durK || 1); fire(w, def, c2);
        w.cpLater(T, () => { w.emit({ t: 'fin', s: 'cAArrowField', x: c.x, y: c.y, r: R - 6, seed: seed(w), dur: 3.2 }); let cd = 0.2;
          w.handLive({ dur: 3, tick: () => { for (const e of w.enemiesNear(c.x, c.y, R - 4)) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of w.enemiesNear(c.x, c.y, R - 4)) w.skillHit(e, H(0.15), ctx); } }); });
        if (st >= 3) for (let k = 0; k < 3; k++) w.cpLater(0.25 + k * 0.4, () => { const L = w.enemiesNear(c.x, c.y, 80); if (!L.length) return; const e = L.reduce((a, b) => (b.hp > a.hp ? b : a));
          w.emit({ t: 'fin', s: 'cALightShaft', id: e.id, x: e.x, y: e.y, at: 0.2, dur: 0.6 }); w.cpLater(0.2, () => { if (AT(e)) w.skillHit(e, H(0.4), ctx); }); });
        if (st >= 4) w.cpLater(T + 0.1, () => { w.emit({ t: 'fin', s: 'cAGreatArrow', x: c.x, y: c.y, at: 0.35, dur: 1.4 }); w.cpLater(0.35, () => { w.emit({ t: 'shake', v: 4 }); ring(w, c.x, c.y, 36, 1.2, ctx, { stun: 0.8 }); }); });
        if (st >= 5) { const an = aimA(w), nx = -Math.sin(an), ny = Math.cos(an);
          w.emit({ t: 'fin', s: 'cASkyBow', x: c.x, y: c.y, ang: an, at: 0.9, dur: 2.4 });
          for (let i = 0; i < 7; i++) { const q = (i - 3) / 3, g = w.groundPoint(c.x + nx * q * 70, c.y + ny * q * 50); w.cpLater(0.9 + i * 0.07, () => { w.emit({ t: 'fin', s: 'cALightShaft', x: g.x, y: g.y, at: 0.18, big: true, dur: 0.7 }); w.cpLater(0.18, () => ring(w, g.x, g.y, 22, 0.5, ctx)); }); }
          w.cpLater(1.6, () => { w.emit({ t: 'shake', v: 5 }); ring(w, c.x, c.y, 60, 1.0, ctx); }); }
      };
    },
  },
  // 땅 울림: 바깥으로 갈라진 땅이 한 번 더 → 기절한 몸이 떨리다 터진다 → 큰 종이 내려앉아 세 번 운다 → 종을 내리쳐 깨뜨리면 쇳조각이 사방으로 날아간다
  wHamRing: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x = p.x, y = p.y, before = new Set(w.enemiesNear(x, y, 70)); fire(w, def, ctx);
        w.cpLater(0.22, () => { w.emit({ t: 'fin', s: 'cAOuterCrack', x, y, r0: 64, r1: 112, seed: seed(w), dur: 1.4 }); for (const e of w.enemiesNear(x, y, 115)) if (Math.hypot(e.x - x, e.y - y) > 55) w.skillHit(e, H(0.4), ctx); });
        if (st >= 3) for (const e of before) { w.emit({ t: 'fin', s: 'cAHum', id: e.id, x: e.x, y: e.y, at: 0.8, dur: 1.15 }); w.cpLater(0.8, () => { if (!AT(e)) return; w.skillHit(e, H(0.35), ctx); for (const o of w.enemiesNear(e.x, e.y, 26)) if (o !== e) w.skillHit(o, H(0.2), ctx); }); }
        if (st >= 4) { w.emit({ t: 'fin', s: 'cABell', x, y, br: st >= 5 ? 1.55 : 0, dur: st >= 5 ? 2.2 : 1.7 });
          for (let k = 0; k < 3; k++) w.cpLater(0.4 + k * 0.38, () => { ring(w, x, y, 80, 0.35, ctx, { stun: 0.3 }); w.emit({ t: 'shake', v: 2 }); }); }
        if (st >= 5) w.cpLater(1.55, () => { w.emit({ t: 'fin', s: 'cABellBreak', x, y, seed: seed(w), dur: 0.9 }); w.emit({ t: 'shake', v: 6 }); w.emit({ t: 'hitstop', v: 0.07 }); ring(w, x, y, 100, 1.8, ctx);
          const s = new Set(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, L = w.rayLen(x, y, a, 160); lineHit(w, x, y, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.7, 8, (e) => { if (s.has(e) || Math.hypot(e.x - x, e.y - y) < 100) return; s.add(e); w.skillHit(e, H(0.8), ctx); }); } });
      };
    },
  },
  // 세 번 두들기기: 두들길 때마다 돌이 앞으로 튄다 → 마지막에 앞의 땅이 꺼진다 → 한 걸음 뛰어 한 번 더 내리찍는다 → 앞으로 땅이 길게 쪼개지며 바위가 차례로 솟는다
  wHamCombo: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player; fire(w, def, ctx); const an = aimA(w), fx = () => ({ x: p.x + Math.cos(an) * 26, y: p.y + Math.sin(an) * 26 });
        for (const t of [0, 0.25, 0.55]) w.cpLater(t + 0.05, () => { const f = fx(); for (const s of [-1, 1]) { const a = an + s * 0.35, L = Math.min(54, w.rayLen(f.x, f.y, a, 54)), g = w.groundPoint(f.x + Math.cos(a) * L, f.y + Math.sin(a) * L);
          w.emit({ t: 'fin', s: 'cARockHop', x: f.x, y: f.y, x2: g.x, y2: g.y, ft: 0.28, dur: 0.6 }); w.cpLater(0.28, () => ring(w, g.x, g.y, 16, 0.25, ctx)); } });
        if (st >= 3) w.cpLater(0.6, () => { const f = fx(), g = w.groundPoint(f.x + Math.cos(an) * 14, f.y + Math.sin(an) * 14); w.emit({ t: 'fin', s: 'cACaveIn', x: g.x, y: g.y, r: 40, seed: seed(w), dur: 1.6 }); ring(w, g.x, g.y, 44, 0.4, ctx, { stun: 0.6 }); });
        if (st >= 4) w.cpLater(0.95, () => { const L = Math.min(60, w.rayLen(p.x, p.y, an, 60)), g = w.groundPoint(p.x + Math.cos(an) * L, p.y + Math.sin(an) * L); w.emit({ t: 'fin', s: 'cALeapSlam', x: p.x, y: p.y, x2: g.x, y2: g.y, at: 0.3, dur: 1.0 });
          w.cpLater(0.3, () => { w.emit({ t: 'shake', v: 4 }); ring(w, g.x, g.y, 44, 1.0, ctx); }); });
        if (st >= 5) w.cpLater(1.35, () => { const L = w.rayLen(p.x, p.y, an, 190); w.emit({ t: 'fin', s: 'cAFissure', x: p.x, y: p.y + 2, ang: an, len: L, seed: seed(w), dur: 1.6 });
          const s = new Set(); for (let d = 20, k = 0; d <= L; d += 24, k++) { const x = p.x + Math.cos(an) * d, y = p.y + Math.sin(an) * d; w.cpLater(k * 0.05, () => { for (const e of w.enemiesNear(x, y, 22)) if (!s.has(e)) { s.add(e); w.skillHit(e, H(2.2), ctx); w.stunE(e, stunK(e, 0.8)); } if (k === 0) w.emit({ t: 'shake', v: 5 }); }); } });
      };
    },
  },
  // 어깨 들이받기: 들이받힌 몸이 날아가 다른 적과 벽에 부딪힌다 → 달린 길에 흙먼지가 일어 느려진다 → 내려찍은 땅이 여섯 갈래로 갈라진다 → 내 뒤에서 들소의 혼이 달려 나와 앞을 들이받는다
  wHamShoulder: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, x0 = p.x, y0 = p.y, an = aimA(w), ux = Math.cos(an), uy = Math.sin(an), op = def.do[0]; fire(w, def, ctx);
        w.cpLater(0.2, () => { const x1 = p.x, y1 = p.y; lineHit(w, x0, y0, x1 + ux * 20, y1 + uy * 20, 16, (e) => { w.skillHit(e, H(0.3), ctx); w.emit({ t: 'fin', s: 'cABowl', x: e.x, y: e.y, ang: an, dur: 0.45 }); if (!e.def.boss) { e.kbx += ux * 240; e.kby += uy * 240; } w.handFling(e, ux, uy, op, ctx, { wall: 0.8, bowl: 0.4 }); });
          if (st >= 3) { w.emit({ t: 'fin', s: 'cADustTrail', x: x0, y: y0, x2: x1, y2: y1, seed: seed(w), dur: 2.2 }); let cd = 0;
            w.handLive({ dur: 2, tick: () => { const L = []; hitSeg(w, x0, y0, x1, y1, 16, (e) => L.push(e)); for (const e of L) e.st.slowZ = Math.max(e.st.slowZ || 0, 0.3); if ((cd -= 1 / 60) > 0) return; cd = 0.5; for (const e of L) w.skillHit(e, H(0.12), ctx); } }); } });
        if (st >= 4) w.cpLater(0.24, () => { w.emit({ t: 'fin', s: 'cACracks', x: p.x, y: p.y + 2, n: 6, len: 60, seed: seed(w), dur: 1.3 }); ring(w, p.x, p.y, 62, 0.6, ctx); });
        if (st >= 5) w.cpLater(0.55, () => { const L = w.rayLen(p.x, p.y, an, 200), sx = p.x - ux * 30, sy = p.y - uy * 30; w.emit({ t: 'fin', s: 'cABison', x: sx, y: sy, ang: an, len: L + 30, ft: 0.45, dur: 0.9 });
          const s = new Set(); w.handLive({ dur: 0.45, tick: (h) => { const d = -30 + (L + 30) * h.age / 0.45, x = p.x + ux * d, y = p.y + uy * d;
            for (const e of w.enemiesNear(x, y, 22)) if (!s.has(e)) { s.add(e); w.skillHit(e, H(2.0), ctx); if (!e.def.boss) { e.kbx += ux * 260 - uy * 120; e.kby += uy * 260 + ux * 120; } w.emit({ t: 'shake', v: 3 }); } } }); });
      };
    },
  },
  // 횡베기: 칼바람이 앞으로 날아간다 → 반대로 되벤다 → 벤 자리 땅에 칼금이 남아 터진다 → 칼금을 따라 땅에서 칼이 줄지어 솟는다
  sweep: {
    cast(w, ctx, def, opt, st) {
      ctx.handFire = () => {
        const p = w.player, an = aimA(w), op = def.do[0], rg = op.range * (1 + (op.chargeRange || 0) * (ctx.charge || 0)) * (ctx.sizeK || 1); fire(w, def, ctx);
        const front = (r0, r1, half = op.angle / 2) => w.enemies.filter((e) => { if (!AT(e)) return false; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < r0 || d > r1 + e.r) return false; let da = Math.atan2(e.y - p.y, e.x - p.x) - an; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) < half; });
        w.cpLater(0.08, () => { const L = Math.min(130, w.rayLen(p.x, p.y, an, 130)); w.emit({ t: 'fin', s: 'cAWave', x: p.x, y: p.y - 6, ang: an, len: L, dur: 0.45 }); lineHit(w, p.x, p.y, p.x + Math.cos(an) * L, p.y + Math.sin(an) * L, 26, (e) => w.skillHit(e, H(0.4), ctx)); });
        if (st >= 3) w.cpLater(0.25, () => { w.emit({ t: 'fin', s: 'cABackCut', x: p.x, y: p.y, ang: an, r: rg, dur: 0.35 }); for (const e of front(0, rg)) w.skillHit(e, H(0.6), ctx); });
        if (st >= 4) { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'cAGash', x, y, ang: an, r: rg * 0.9, at: 0.55, seed: seed(w), dur: 1.3 }); w.cpLater(0.55, () => { for (const e of front(rg * 0.4, rg * 1.2)) w.skillHit(e, H(0.5), ctx); }); }
        if (st >= 5) w.cpLater(0.75, () => { const x = p.x, y = p.y; w.emit({ t: 'fin', s: 'cASwordFence', x, y, ang: an, r: rg * 1.05, dur: 1.5 }); w.emit({ t: 'shake', v: 5 });
          for (const e of w.enemies.filter((e) => AT(e) && Math.hypot(e.x - x, e.y - y) < rg * 1.5 + e.r)) { let da = Math.atan2(e.y - y, e.x - x) - an; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 1.7) continue; w.skillHit(e, H(2.0), ctx); w.stunE(e, stunK(e, 0.6)); } });
      };
    },
  },
};
